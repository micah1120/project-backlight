#!/usr/bin/env python3
"""Export header wordmark + PB mark as transparent PNGs (public/brand/)."""

from __future__ import annotations

import base64
import urllib.request
from pathlib import Path

ROOT = Path(__file__).resolve().parents[1]
BRAND = ROOT / "public" / "brand"
FONT_URL = "https://github.com/google/fonts/raw/main/ofl/josefinsans/JosefinSans%5Bwght%5D.ttf"

MARK_SVG = BRAND / "logo-mark.svg"
WORDMARK_SVG = BRAND / "wordmark.svg"
MARK_PNG = BRAND / "project-backlight-logo-mark.png"
WORDMARK_PNG = BRAND / "project-backlight-wordmark.png"


def ensure_font() -> Path:
    BRAND.mkdir(parents=True, exist_ok=True)
    font_path = BRAND / "JosefinSans-wght.ttf"
    if not font_path.exists():
        print("Downloading Josefin Sans Medium…")
        urllib.request.urlretrieve(FONT_URL, font_path)
    return font_path


def font_data_uri(font_path: Path) -> str:
    raw = font_path.read_bytes()
    b64 = base64.standard_b64encode(raw).decode("ascii")
    return f"data:font/ttf;base64,{b64}"


def write_wordmark_svg(font_uri: str) -> None:
    # Matches site header: PROJECT + phone + BACKLIGHT (Josefin, uppercase, ~0.12em tracking)
    WORDMARK_SVG.write_text(
        f"""<svg xmlns="http://www.w3.org/2000/svg" width="420" height="48" viewBox="0 0 420 48" fill="none">
  <defs>
    <style>
      @font-face {{
        font-family: 'Josefin Sans';
        font-weight: 500;
        src: url('{font_uri}') format('truetype');
      }}
      .wm {{
        font-family: 'Josefin Sans', sans-serif;
        font-size: 23px;
        font-weight: 500;
        fill: #111111;
        letter-spacing: 0.12em;
        text-transform: uppercase;
      }}
    </style>
  </defs>
  <text class="wm" x="0" y="32">Project</text>
  <g transform="translate(118 8)" stroke="#111111" stroke-width="1.5" fill="none" stroke-linecap="round" stroke-linejoin="round">
    <rect x="5" y="2" width="14" height="20" rx="2" ry="2"/>
    <path d="M12 18h.01"/>
  </g>
  <text class="wm" x="152" y="32">Backlight</text>
</svg>
""",
        encoding="utf-8",
    )


def rasterize(svg_path: Path, png_path: Path, width: int, font_path: Path | None) -> None:
    import shutil
    import subprocess

    resvg_bin = shutil.which("resvg-js")
    cmd: list[str] = (
        [resvg_bin]
        if resvg_bin
        else ["npx", "--yes", "@resvg/resvg-js-cli"]
    )
    if font_path and font_path.exists():
        cmd.extend(
            [
                "--no-system-font",
                f"--font-file={font_path}",
                "--font-default-family=Josefin Sans",
            ],
        )
    cmd.extend(
        [
            f"--fit-width={width}",
            str(svg_path),
            str(png_path),
        ],
    )

    subprocess.run(cmd, check=True, cwd=ROOT)


def main() -> None:
    font_path = ensure_font()
    font_uri = font_data_uri(font_path)
    write_wordmark_svg(font_uri)

    print(f"Writing {MARK_PNG.name}…")
    rasterize(MARK_SVG, MARK_PNG, width=512, font_path=None)

    print(f"Writing {WORDMARK_PNG.name}…")
    rasterize(WORDMARK_SVG, WORDMARK_PNG, width=1680, font_path=font_path)

    print("Done.")
    print(f"  {MARK_PNG.relative_to(ROOT)}")
    print(f"  {WORDMARK_PNG.relative_to(ROOT)}")


if __name__ == "__main__":
    main()