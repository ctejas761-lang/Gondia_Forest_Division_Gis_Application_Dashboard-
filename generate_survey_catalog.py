import json

import server


def main():
    catalog = server.load_survey_catalog()
    output_path = server.ROOT_DIR / "survey_catalog.json"
    output_path.write_text(
        json.dumps(catalog, ensure_ascii=False, indent=2) + "\n",
        encoding="utf-8",
    )
    village_count = sum(len(taluka["villages"]) for taluka in catalog["talukas"])
    print(
        f"Generated {output_path.name}: {len(catalog['talukas'])} talukas, "
        f"{village_count} villages."
    )


if __name__ == "__main__":
    main()
