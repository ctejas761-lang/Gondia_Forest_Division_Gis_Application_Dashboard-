import argparse
import json
import mimetypes
from pathlib import Path

from google.auth.transport.requests import Request
from google.oauth2.credentials import Credentials
from google_auth_oauthlib.flow import InstalledAppFlow
from googleapiclient.discovery import build
from googleapiclient.http import MediaFileUpload

import server

ROOT_DIR = Path(__file__).resolve().parent
CLIENT_SECRETS_PATH = ROOT_DIR / "credentials.json"
TOKEN_PATH = ROOT_DIR / "token.json"
MANIFEST_PATH = ROOT_DIR / "drive_manifest.json"
DRIVE_FOLDER_NAME = "Gondia_GIS_Website_Data"
DRIVE_FOLDER_MIME_TYPE = "application/vnd.google-apps.folder"
SCOPES = ["https://www.googleapis.com/auth/drive.file"]


def escape_query_value(value):
    return value.replace("\\", "\\\\").replace("'", "\\'")


def find_or_create_folder(service, name, parent_id=None):
    parent_query = f"'{parent_id}' in parents" if parent_id else "'root' in parents"
    query = (
        f"name='{escape_query_value(name)}' and "
        f"mimeType='{DRIVE_FOLDER_MIME_TYPE}' and "
        f"{parent_query} and trashed=false"
    )
    result = service.files().list(
        q=query,
        spaces="drive",
        pageSize=100,
        fields="files(id,name)",
        supportsAllDrives=True,
        includeItemsFromAllDrives=True,
    ).execute()
    folders = result.get("files", [])
    if len(folders) > 1:
        raise RuntimeError(f"Multiple Drive folders named {name!r} were found")
    if folders:
        return folders[0]["id"]

    metadata = {"name": name, "mimeType": DRIVE_FOLDER_MIME_TYPE}
    if parent_id:
        metadata["parents"] = [parent_id]
    folder = service.files().create(
        body=metadata,
        fields="id",
        supportsAllDrives=True,
    ).execute()
    return folder["id"]


def make_file_public(service, file_id):
    result = service.permissions().list(
        fileId=file_id,
        fields="permissions(id,type,role)",
        supportsAllDrives=True,
    ).execute()
    already_public = any(
        permission.get("type") == "anyone" and permission.get("role") == "reader"
        for permission in result.get("permissions", [])
    )
    if not already_public:
        service.permissions().create(
            fileId=file_id,
            body={"type": "anyone", "role": "reader"},
            fields="id",
            supportsAllDrives=True,
        ).execute()


def find_existing_file(service, name, parent_id):
    query = (
        f"name='{escape_query_value(name)}' and "
        f"'{parent_id}' in parents and trashed=false"
    )
    result = service.files().list(
        q=query,
        spaces="drive",
        pageSize=100,
        fields="files(id,name)",
        supportsAllDrives=True,
        includeItemsFromAllDrives=True,
    ).execute()
    files = result.get("files", [])
    if len(files) > 1:
        raise RuntimeError(f"Multiple Drive files named {name!r} were found")
    return files[0]["id"] if files else None


def upload_file(service, local_path, parent_id):
    mime_type = mimetypes.guess_type(local_path.name)[0] or "application/octet-stream"
    media = MediaFileUpload(str(local_path), mimetype=mime_type, resumable=True)
    existing_id = find_existing_file(service, local_path.name, parent_id)
    if existing_id:
        result = service.files().update(
            fileId=existing_id,
            media_body=media,
            fields="id",
            supportsAllDrives=True,
        ).execute()
    else:
        result = service.files().create(
            body={"name": local_path.name, "parents": [parent_id]},
            media_body=media,
            fields="id",
            supportsAllDrives=True,
        ).execute()
    return result["id"]


def authorize():
    if not CLIENT_SECRETS_PATH.is_file():
        raise FileNotFoundError(
            "Download an OAuth Desktop app client file and save it as credentials.json"
        )

    credentials = None
    if TOKEN_PATH.is_file():
        credentials = Credentials.from_authorized_user_file(str(TOKEN_PATH), SCOPES)
    if credentials and credentials.expired and credentials.refresh_token:
        credentials.refresh(Request())
    if not credentials or not credentials.valid:
        flow = InstalledAppFlow.from_client_secrets_file(
            str(CLIENT_SECRETS_PATH), SCOPES
        )
        credentials = flow.run_local_server(port=0)

    TOKEN_PATH.write_text(credentials.to_json(), encoding="utf-8")
    return build("drive", "v3", credentials=credentials, cache_discovery=False)


def upload_data(service):
    root_folder_id = find_or_create_folder(service, DRIVE_FOLDER_NAME)
    manifest = {"drive_folder_id": root_folder_id, "files": {}}
    category_folder_ids = {}
    source_directories = {}
    uploaded_count = 0

    for relative_path in sorted(server.ALLOWED_GEOJSON_FILES):
        local_relative_path = server.GEOJSON_FILE_PATHS.get(relative_path, relative_path)
        local_path = ROOT_DIR.joinpath(*local_relative_path.split("/"))
        if not local_path.is_file():
            raise FileNotFoundError(f"GeoJSON file not found: {local_path}")

        path_parts = Path(relative_path).parts
        category = path_parts[-2] if len(path_parts) > 1 else None
        if category and category not in category_folder_ids:
            category_folder_ids[category] = find_or_create_folder(
                service, category, root_folder_id
            )
        parent_id = category_folder_ids.get(category, root_folder_id)
        file_id = upload_file(service, local_path, parent_id)
        make_file_public(service, file_id)
        uploaded_count += 1
        manifest["files"][relative_path] = file_id
        source_directories[local_path.parent] = category
        print(f"Uploaded {relative_path}")

    for source_dir, category in sorted(source_directories.items(), key=lambda item: str(item[0])):
        if not category:
            continue
        parent_id = category_folder_ids[category]
        for local_path in sorted(source_dir.glob("*.qmd")):
            file_id = upload_file(service, local_path, parent_id)
            make_file_public(service, file_id)
            uploaded_count += 1
            print(f"Uploaded {local_path.relative_to(ROOT_DIR)}")

    if len(manifest["files"]) != len(server.ALLOWED_GEOJSON_FILES):
        raise RuntimeError(
            f"Expected {len(server.ALLOWED_GEOJSON_FILES)} GeoJSON datasets, "
            f"found {len(manifest['files'])}"
        )

    print("All GeoJSON and QMD files are shared as public readers.")
    temporary_manifest_path = MANIFEST_PATH.with_suffix(".tmp")
    temporary_manifest_path.write_text(
        json.dumps(manifest, indent=2) + "\n",
        encoding="utf-8",
    )
    temporary_manifest_path.replace(MANIFEST_PATH)
    print(f"Uploaded or updated {uploaded_count} files.")
    print(
        f"Drive folder (owner access): "
        f"https://drive.google.com/drive/folders/{root_folder_id}"
    )
    print(f"Manifest saved to {MANIFEST_PATH}")


def main():
    parser = argparse.ArgumentParser(
        description="Upload the categorized GIS files to a public Google Drive folder."
    )
    parser.add_argument(
        "--make-public",
        action="store_true",
        help="Allow anyone with the link to read the uploaded data.",
    )
    args = parser.parse_args()
    if not args.make_public:
        parser.error("Public Drive access requires the explicit --make-public flag")

    service = authorize()
    upload_data(service)


if __name__ == "__main__":
    main()
