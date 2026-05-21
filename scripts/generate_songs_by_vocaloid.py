import json
import re
from pathlib import Path

import pandas as pd

SOURCE = Path(r"C:\Users\박수빈\Documents\카카오톡 받은 파일\vocadb_niconico_over_5million.xlsx")
OUTPUT = Path(r"C:\Users\박수빈\Documents\Codex\2026-05-20\create-a-react-vite-single-page\src\data\songsByVocaloid.js")

PATTERNS = {
    "miku": [r"初音ミク", r"Hatsune Miku", r"Miku Hatsune"],
    "rin": [r"鏡音リン", r"Kagamine Rin"],
    "len": [r"鏡音レン", r"Kagamine Len"],
    "luka": [r"巡音ルカ", r"Megurine Luka"],
    "gumi": [r"GUMI", r"Megpoid", r"メグッポイド"],
    "teto": [r"重音テト", r"Kasane Teto"],
    "ia": [r"(^|[^A-Za-z])IA([^A-Za-z]|$)", r"IA ROCKS"],
    "flower": [r"v ?flower", r"vflower", r"V ?flower", r"flower", r"Ci flower"],
}


def clean_value(value):
    if pd.isna(value):
        return ""
    if hasattr(value, "strftime"):
        return value.strftime("%Y-%m-%d")
    if isinstance(value, float) and value.is_integer():
        return int(value)
    return value


def matched_ids(artist):
    result = []
    for vocaloid_id, patterns in PATTERNS.items():
        for pattern in patterns:
            if re.search(pattern, artist, flags=re.IGNORECASE):
                result.append(vocaloid_id)
                break
    return result


def producer_from_artist(artist):
    split = re.split(r"\s+(?:feat\.|ft\.|featuring)\s+", artist.strip(), maxsplit=1, flags=re.IGNORECASE)
    return split[0].strip() if split and split[0].strip() else artist.strip()


def slugify(value):
    slug = re.sub(r"[^a-z0-9]+", "-", str(value).lower()).strip("-")
    return slug or "song"


def main():
    df = pd.read_excel(SOURCE)
    groups = {key: [] for key in PATTERNS}

    for index, row in df.iterrows():
        artist = str(clean_value(row.get("artistString", "")))
        vocaloid_ids = matched_ids(artist)
        if not vocaloid_ids:
            continue

        title = str(clean_value(row.get("name", "Untitled Song")))
        producer = producer_from_artist(artist)
        publish_date = str(clean_value(row.get("publishDate", "1970-01-01")))[:10] or "1970-01-01"
        views = int(float(clean_value(row.get("nico_view", 0)) or 0))
        raw_vocadb_id = clean_value(row.get("id", None))
        vocadb_id = int(raw_vocadb_id) if str(raw_vocadb_id).replace(".0", "").isdigit() else None

        song = {
            "id": f"vocadb-{vocadb_id or index}-{slugify(title)}",
            "title": title,
            "producer": producer,
            "artistString": artist,
            "vocaloids": vocaloid_ids,
            "preference": 0,
            "publishDate": publish_date,
            "views": views,
            "nicoUrl": str(clean_value(row.get("nico_url", ""))),
            "vocadbQuery": f"{title} {artist}",
            "coverUrl": "",
            "vocadbId": vocadb_id,
        }

        for vocaloid_id in vocaloid_ids:
            groups[vocaloid_id].append(dict(song))

    for vocaloid_id in groups:
        groups[vocaloid_id].sort(key=lambda item: item["views"], reverse=True)

    content = (
        "// Generated from vocadb_niconico_over_5million.xlsx.\n"
        "// Add preference scores later to enable personal ranking beyond the default 0 value.\n"
        "export const songsByVocaloid = "
        + json.dumps(groups, ensure_ascii=False, indent=2)
        + ";\n"
    )
    OUTPUT.write_text(content, encoding="utf-8")
    print(json.dumps({key: len(value) for key, value in groups.items()}, ensure_ascii=False, indent=2))


if __name__ == "__main__":
    main()
