from http.server import SimpleHTTPRequestHandler, HTTPServer
from urllib.error import URLError
from urllib.parse import urlparse, parse_qs, unquote, urlencode
from urllib.request import urlopen
from pathlib import Path
from functools import lru_cache
from zipfile import BadZipFile, ZipFile
from xml.etree import ElementTree
import json
import re

ROOT_DIR = Path(__file__).resolve().parent
PORT = 3000
DRIVE_MANIFEST_PATH = ROOT_DIR / "drive_manifest.json"
SURVEY_FOLDER_PATTERN = re.compile(r"^Survey_(?P<taluka>.+)_(?P<batch>\d+)$")
SPREADSHEET_NS = "{http://schemas.openxmlformats.org/spreadsheetml/2006/main}"
ALLOWED_GEOJSON_FILES = {
    "data/boundaries/Beat_Boundary.geojson",
    "data/boundaries/Comparment_Modify1.geojson",
    "data/boundaries/Distric_boundary.geojson",
    "data/boundaries/Division_outer.geojson",
    "data/boundaries/godiya_division_Village.geojson",
    "data/boundaries/godiya_taluka.geojson",
    "data/boundaries/Range_Json.geojson",
    "data/boundaries/Round_File.geojson",
    "data/coupes/AWC_Coupe.geojson",
    "data/coupes/IWC_Coupe.geojson",
    "data/coupes/MISC_Coupe.geojson",
    "data/coupes/PWC_Coupe.geojson",
    "data/coupes/SCI_Coupe.geojson",
    "data/facilities/Beat_gurd_quoters.geojson",
    "data/facilities/Rest_House.geojson",
    "data/facilities/RFO_Office.geojson",
    "data/facilities/RO_Office.geojson",
    "data/forest_management/FDCM.geojson",
    "data/forest_management/Godiya_Division_Zudpi.geojson",
    "data/forest_management/Tendu_unit.geojson",
    "data/soil/Soil_Depth.geojson",
    "data/soil/Soil_Erosion.geojson",
    "data/soil/Soil_Productivity.geojson",
    "data/soil/Soil_Slope.geojson",
    "data/soil/Soil_Texture.geojson",
    "Depth.geojson",
    "Drainage.geojson",
    "Erosion.geojson",
    "Soil Taxonomy.geojson",
    "Texture.geojson",
    "Road_Network/Road_Network.geojson",
    "Transport_Location/Airport.geojson",
    "Transport_Location/Bus_Stand.geojson",
    "Transport_Location/Railway_Line.geojson",
    "Transport_Location/Railway_Station.geojson",
}
GEOJSON_FILE_ALIASES = {
    Path(file_name).name: file_name for file_name in ALLOWED_GEOJSON_FILES
}
GEOJSON_FILE_PATHS = {
    "data/boundaries/Beat_Boundary.geojson": "Boundray/Beat_Boundary.geojson",
    "data/boundaries/Comparment_Modify1.geojson": "Boundray/Comparment_Modify1.geojson",
    "data/boundaries/Distric_boundary.geojson": "Distric_Boundry/Distric_boundary.geojson",
    "data/boundaries/Division_outer.geojson": "Boundray/Division_outer.geojson",
    "data/boundaries/godiya_division_Village.geojson": "Distric_Boundry/godiya_division_Village.geojson",
    "data/boundaries/godiya_taluka.geojson": "Distric_Boundry/godiya_taluka.geojson",
    "data/boundaries/Range_Json.geojson": "Boundray/Range_Json.geojson",
    "data/boundaries/Round_File.geojson": "Boundray/Round_File.geojson",
    "data/coupes/AWC_Coupe.geojson": "coupes/AWC_Coupe.geojson",
    "data/coupes/IWC_Coupe.geojson": "coupes/IWC_Coupe.geojson",
    "data/coupes/MISC_Coupe.geojson": "coupes/MISC_Coupe.geojson",
    "data/coupes/PWC_Coupe.geojson": "coupes/PWC_Coupe.geojson",
    "data/coupes/SCI_Coupe.geojson": "coupes/SCI_Coupe.geojson",
    "data/facilities/Beat_gurd_quoters.geojson": "facilities/Beat_gurd_quoters.geojson",
    "data/facilities/Rest_House.geojson": "facilities/Rest_House.geojson",
    "data/facilities/RFO_Office.geojson": "facilities/RFO_Office.geojson",
    "data/facilities/RO_Office.geojson": "facilities/RO_Office.geojson",
    "data/forest_management/FDCM.geojson": "forest_management/FDCM.geojson",
    "data/forest_management/Godiya_Division_Zudpi.geojson": "forest_management/Godiya_Division_Zudpi.geojson",
    "data/forest_management/Tendu_unit.geojson": "forest_management/Tendu_unit.geojson",
    "data/soil/Soil_Depth.geojson": "soil/Soil_Depth.geojson",
    "data/soil/Soil_Erosion.geojson": "soil/Soil_Erosion.geojson",
    "data/soil/Soil_Productivity.geojson": "soil/Soil_Productivity.geojson",
    "data/soil/Soil_Slope.geojson": "soil/Soil_Slope.geojson",
    "data/soil/Soil_Texture.geojson": "soil/Soil_Texture.geojson",
    "Road_Network/Road_Network.geojson": "Road_Network/Road_Network.geojson",
    "Transport_Location/Airport.geojson": "Transport_Location/Airport.geojson",
    "Transport_Location/Bus_Stand.geojson": "Transport_Location/Bus_Stand.geojson",
    "Transport_Location/Railway_Line.geojson": "Transport_Location/Railway_Line.geojson",
    "Transport_Location/Railway_Station.geojson": "Transport_Location/Railway_Station.geojson",
}
HIDDEN_FILES = {"server.py", "package.json", "package-lock.json"}
HIDDEN_FILES.update({
    "credentials.json",
    "drive_manifest.json",
    "requirements-drive.txt",
    "token.json",
    "upload_to_drive.py",
})

class ApiRequestHandler(SimpleHTTPRequestHandler):
    def __init__(self, *args, **kwargs):
        super().__init__(*args, directory=ROOT_DIR, **kwargs)

    def do_GET(self):
        parsed = urlparse(self.path)
        if parsed.path == "/":
            self.path = "/index_1.html"
            return super().do_GET()

        if parsed.path == "/api/surveys":
            return self.handle_surveys_api()

        if parsed.path == "/api/geojson":
            return self.handle_geojson_api(parsed)

        normalized_path = unquote(parsed.path.lstrip("/"))
        if normalized_path in HIDDEN_FILES:
            self.send_error(404, "Not found")
            return

        if normalized_path.endswith(".geojson"):
            file_name = GEOJSON_FILE_ALIASES.get(normalized_path, normalized_path)
            if file_name not in ALLOWED_GEOJSON_FILES and not is_survey_geojson(file_name):
                self.send_error(404, "GeoJSON file not found")
                return
            self.path = "/" + GEOJSON_FILE_PATHS.get(file_name, file_name)

        return super().do_GET()

    def handle_surveys_api(self):
        try:
            payload = json.dumps(load_survey_catalog(), ensure_ascii=False).encode("utf-8")
        except (OSError, ValueError, BadZipFile, ElementTree.ParseError, KeyError) as exc:
            print(f"Failed to load survey catalog: {exc}")
            self.send_error(500, "Failed to load survey catalog")
            return

        self.send_response(200)
        self.send_header("Content-Type", "application/json; charset=utf-8")
        self.send_header("Content-Length", str(len(payload)))
        self.end_headers()
        self.wfile.write(payload)

    def handle_geojson_api(self, parsed):
        query = parse_qs(parsed.query)
        file_name = query.get("file", [""])[0]
        file_name = unquote(file_name)
        file_name = GEOJSON_FILE_ALIASES.get(file_name, file_name)

        if file_name not in ALLOWED_GEOJSON_FILES and not is_survey_geojson(file_name):
            self.send_error(404, "GeoJSON file not found")
            return

        try:
            payload = self.read_geojson(file_name)
        except (OSError, URLError, ValueError) as exc:
            print(f"Failed to load {file_name}: {exc}")
            self.send_error(502, "Failed to load GeoJSON data")
            return

        self.send_response(200)
        self.send_header("Content-Type", "application/json")
        self.send_header("Content-Length", str(len(payload)))
        self.end_headers()
        self.wfile.write(payload)

    def read_geojson(self, file_name):
        if is_survey_geojson(file_name):
            file_path = ROOT_DIR.joinpath(*file_name.split("/"))
            payload = file_path.read_bytes()
            json.loads(payload)
            return payload

        if DRIVE_MANIFEST_PATH.exists():
            manifest = json.loads(DRIVE_MANIFEST_PATH.read_text(encoding="utf-8"))
            file_ids = manifest.get("files")
            if not isinstance(file_ids, dict):
                raise ValueError("Drive manifest must contain a 'files' object")
            file_id = file_ids.get(file_name)
            if not isinstance(file_id, str) or not file_id:
                raise ValueError(f"No public Drive file ID is configured for {file_name}")

            download_url = "https://drive.google.com/uc?" + urlencode({
                "export": "download",
                "id": file_id,
            })
            with urlopen(download_url, timeout=60) as response:
                payload = response.read()
        else:
            local_file_name = GEOJSON_FILE_PATHS.get(file_name, file_name)
            file_path = ROOT_DIR.joinpath(*local_file_name.split("/"))
            if not file_path.exists() or not file_path.is_file():
                raise FileNotFoundError(file_name)
            payload = file_path.read_bytes()

        json.loads(payload)
        return payload

    def translate_path(self, path):
        if path == "/":
            return str(ROOT_DIR / "index_1.html")
        return super().translate_path(path)


def normalize_survey_name(value):
    return "".join(character.casefold() for character in value if character.isalnum())


def is_survey_geojson(file_name):
    parts = file_name.replace("\\", "/").split("/")
    if len(parts) != 2 or not SURVEY_FOLDER_PATTERN.fullmatch(parts[0]):
        return False
    if Path(parts[1]).suffix.casefold() != ".geojson" or Path(parts[1]).name != parts[1]:
        return False

    root = ROOT_DIR.resolve()
    file_path = ROOT_DIR.joinpath(*parts).resolve()
    return file_path.is_file() and file_path.parent.parent == root


@lru_cache(maxsize=1)
def load_survey_catalog():
    survey_files = {}
    for folder in ROOT_DIR.iterdir():
        match = SURVEY_FOLDER_PATTERN.fullmatch(folder.name)
        if not match or not folder.is_dir():
            continue

        taluka_key = normalize_survey_name(match.group("taluka"))
        for file_path in folder.glob("*.geojson"):
            village_key = normalize_survey_name(file_path.stem)
            key = (taluka_key, village_key)
            survey_files.setdefault(key, []).append(file_path.relative_to(ROOT_DIR).as_posix())

    spreadsheet_path = ROOT_DIR / "Taluka_Village_Names.xlsx"
    with ZipFile(spreadsheet_path) as workbook:
        shared_strings = []
        try:
            shared_xml = ElementTree.fromstring(workbook.read("xl/sharedStrings.xml"))
        except KeyError:
            shared_xml = None
        if shared_xml is not None:
            shared_strings = [
                "".join(node.itertext())
                for node in shared_xml.findall(f"{SPREADSHEET_NS}si")
            ]

        sheet = ElementTree.fromstring(workbook.read("xl/worksheets/sheet1.xml"))

    talukas = {}
    for row in sheet.findall(f".//{SPREADSHEET_NS}row"):
        values = {}
        for cell in row.findall(f"{SPREADSHEET_NS}c"):
            column_match = re.match(r"[A-Z]+", cell.attrib.get("r", ""))
            if not column_match:
                continue
            column = column_match.group(0)
            value_node = cell.find(f"{SPREADSHEET_NS}v")
            if cell.attrib.get("t") == "inlineStr":
                value = "".join(cell.itertext())
            elif value_node is not None:
                value = value_node.text or ""
                if cell.attrib.get("t") == "s":
                    value = shared_strings[int(value)]
            else:
                value = ""
            values[column] = value.strip()

        taluka = values.get("B", "")
        village = values.get("C", "")
        if (
            not taluka
            or not village
            or taluka.casefold() in {"taluka name", "unknown taluka"}
            or village.casefold() in {"village name", "unknown village"}
        ):
            continue

        taluka_key = normalize_survey_name(taluka)
        village_key = normalize_survey_name(village)
        villages = talukas.setdefault(taluka, {})
        villages.setdefault(village_key, {
            "name": village,
            "files": survey_files.get((taluka_key, village_key), []),
        })

    return {
        "talukas": [
            {
                "name": taluka,
                "villages": list(villages.values()),
            }
            for taluka, villages in talukas.items()
        ]
    }


def run(server_class=HTTPServer, handler_class=ApiRequestHandler):
    server_address = ("", PORT)
    httpd = server_class(server_address, handler_class)
    print(f"Serving at http://localhost:{PORT}")
    print("Open the page in a browser and use the API for GeoJSON data.")
    httpd.serve_forever()

if __name__ == "__main__":
    run()
