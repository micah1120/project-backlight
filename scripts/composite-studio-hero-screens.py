#!/usr/bin/env python3
"""Place matching desktop and mobile site shots into the iMac and iPhone glass."""

from __future__ import annotations

from pathlib import Path

from PIL import Image, ImageChops, ImageDraw, ImageEnhance

ROOT = Path(__file__).resolve().parents[1]
HERO_DIR = ROOT / "public" / "hero"
BASE = HERO_DIR / "studio-hero-base.jpg"
HERO = HERO_DIR / "studio-hero.jpg"
DESKTOP = HERO_DIR / "lumen-desktop.jpg"
MOBILE = HERO_DIR / "lumen-mobile.jpg"

# Inner glass on the 1920×1080 photo. TL, TR, BR, BL.
MONITOR_QUAD = [(1138, 258), (1796, 258), (1786, 590), (1122, 590)]
PHONE_QUAD = [(654, 616), (752, 616), (776, 816), (676, 816)]


def solve(matrix: list[list[float]], vector: list[float]) -> list[float]:
    n = len(vector)
    rows = [matrix[i][:] + [vector[i]] for i in range(n)]
    for col in range(n):
        pivot = max(range(col, n), key=lambda r: abs(rows[r][col]))
        rows[col], rows[pivot] = rows[pivot], rows[col]
        div = rows[col][col]
        for j in range(col, n + 1):
            rows[col][j] /= div
        for r in range(n):
            if r == col:
                continue
            factor = rows[r][col]
            for j in range(col, n + 1):
                rows[r][j] -= factor * rows[col][j]
    return [rows[i][n] for i in range(n)]


def perspective_coeffs(
    dest: list[tuple[int, int]],
    source: list[tuple[float, float]],
) -> list[float]:
    matrix: list[list[float]] = []
    vector: list[float] = []
    for (x, y), (u, v) in zip(dest, source):
        matrix.append([x, y, 1, 0, 0, 0, -u * x, -u * y])
        vector.append(u)
        matrix.append([0, 0, 0, x, y, 1, -v * x, -v * y])
        vector.append(v)
    return solve(matrix, vector)


def lighten(img: Image.Image) -> Image.Image:
    out = ImageEnhance.Brightness(img).enhance(1.12)
    out = ImageEnhance.Contrast(out).enhance(0.98)
    wash = Image.new("RGB", out.size, (255, 252, 248))
    return ImageChops.blend(out, wash, 0.06)


def paste_quad(
    base: Image.Image,
    shot: Image.Image,
    quad: list[tuple[int, int]],
    *,
    dim: float = 0.97,
) -> None:
    sw, sh = shot.size
    source = [(0, 0), (sw, 0), (sw, sh), (0, sh)]
    mapped = shot.convert("RGB")
    if dim < 1:
        mapped = ImageEnhance.Brightness(mapped).enhance(dim)
    layer = mapped.transform(
        base.size,
        Image.Transform.PERSPECTIVE,
        perspective_coeffs(quad, source),
        Image.Resampling.BICUBIC,
    )
    mask = Image.new("L", base.size, 0)
    ImageDraw.Draw(mask).polygon(quad, fill=255)
    out = base.convert("RGBA")
    out.paste(layer.convert("RGBA"), (0, 0), mask)
    base.paste(out.convert("RGB"))


def main() -> None:
    source = BASE if BASE.exists() else HERO
    base = Image.open(source).convert("RGB")
    if base.size != (1920, 1080):
        base = base.resize((1920, 1080), Image.Resampling.LANCZOS)
    base = lighten(base)

    desktop = Image.open(DESKTOP).convert("RGB")
    mobile = Image.open(MOBILE).convert("RGB")

    paste_quad(base, desktop, MONITOR_QUAD, dim=0.96)
    paste_quad(base, mobile, PHONE_QUAD, dim=0.95)

    base.save(HERO, "JPEG", quality=92, optimize=True, subsampling=0)
    print(f"Updated {HERO.relative_to(ROOT)}")


if __name__ == "__main__":
    main()
