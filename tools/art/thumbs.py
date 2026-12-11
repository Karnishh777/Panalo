#!/usr/bin/env python3
"""Small copies of the guardian portraits for small screens.

The landing shows the guardians about 125 CSS px wide on a phone, but the
paintings are 720 px: about 1.3 MB more than a phone needs (Lighthouse,
launch check, 11 Dec 2026). This writes `<name>-360.webp` beside each
guardian and lists the widths under "variants" in manifest.json, so
art.js can offer them in a srcset. Run it again after new art is added:

    python3 tools/art/thumbs.py
"""
import json
import pathlib
import sys

from PIL import Image

ART = pathlib.Path(__file__).resolve().parents[2] / "students" / "assets" / "art"
WIDTH = 360
QUALITY = 80


def main() -> int:
    manifest_path = ART / "manifest.json"
    manifest = json.loads(manifest_path.read_text())
    variants = {}
    for name in manifest.get("files", []):
        if not name.startswith("guardian-"):
            continue
        src = ART / f"{name}.webp"
        if not src.exists():
            print(f"missing {src.name}, skipped", file=sys.stderr)
            continue
        with Image.open(src) as im:
            if im.width <= WIDTH:
                continue
            height = round(im.height * WIDTH / im.width)
            small = im.resize((WIDTH, height), Image.LANCZOS)
            out = ART / f"{name}-{WIDTH}.webp"
            small.save(out, "WEBP", quality=QUALITY, method=6)
            print(f"{out.name}: {src.stat().st_size // 1024} kB -> {out.stat().st_size // 1024} kB")
        variants[name] = [WIDTH]
    manifest["variants"] = variants
    manifest_path.write_text(json.dumps(manifest, indent=2) + "\n")
    return 0


if __name__ == "__main__":
    sys.exit(main())
