#!/usr/bin/env python3
"""Generate per-colour product images for PhoneDam.

For every phone in scripts/phone-colors.json, create one SVG per colour in
public/images/phones/colors/<phone-id>--<colour-slug>.svg embedding a
resized copy of the phone's real product photo (public/images/phones/<id>.jpg)
with a colour swatch + colour name banner. SVG text keeps the files
pushable through the GitHub connector (UTF-8 snapshot limit).
"""
import base64
import html
import io
import json
import pathlib
import re
import sys

from PIL import Image

ROOT = pathlib.Path(__file__).resolve().parent.parent
COLORS_JSON = ROOT / "scripts" / "phone-colors.json"
PHOTO_DIR = ROOT / "public" / "images" / "phones"
OUT_DIR = PHOTO_DIR / "colors"


def slugify(name: str) -> str:
    slug = re.sub(r"[^a-z0-9]+", "-", name.lower()).strip("-")
    return slug or "standard"


def main() -> int:
    data = json.loads(COLORS_JSON.read_text())
    OUT_DIR.mkdir(parents=True, exist_ok=True)
    made = 0
    missing = []
    for phone_id, colours in sorted(data.items()):
        photo = PHOTO_DIR / f"{phone_id}.jpg"
        if not photo.exists():
            missing.append(phone_id)
            continue
        im = Image.open(photo).convert("RGB")
        im.thumbnail((480, 480))
        buf = io.BytesIO()
        im.save(buf, "JPEG", quality=70, optimize=True)
        b64 = base64.b64encode(buf.getvalue()).decode()
        w, h = im.size
        banner = 44
        for colour in colours:
            name = colour["name"]
            hexcol = colour.get("hex", "#3a3f47")
            if not re.fullmatch(r"#[0-9a-fA-F]{6}", hexcol or ""):
                hexcol = "#3a3f47"
            svg = (
                f'<svg xmlns="http://www.w3.org/2000/svg" width="{w}" height="{h + banner}" '
                f'viewBox="0 0 {w} {h + banner}">'
                f'<rect width="100%" height="100%" fill="#ffffff"/>'
                f'<image href="data:image/jpeg;base64,{b64}" width="{w}" height="{h}" '
                f'preserveAspectRatio="xMidYMid meet"/>'
                f'<rect x="0" y="{h}" width="{w}" height="{banner}" fill="#0B1F44"/>'
                f'<circle cx="28" cy="{h + banner // 2}" r="12" fill="{hexcol}" '
                f'stroke="#ffffff" stroke-width="3"/>'
                f'<text x="50" y="{h + 29}" font-family="Arial,sans-serif" font-size="20" '
                f'font-weight="700" fill="#ffffff">{html.escape(name)}</text></svg>'
            )
            out = OUT_DIR / f"{phone_id}--{slugify(name)}.svg"
            out.write_text(svg)
            made += 1
    print(f"generated {made} colour images for {len(data)} phones")
    if missing:
        print("missing base photo:", ", ".join(missing))
        return 1
    return 0


if __name__ == "__main__":
    sys.exit(main())
