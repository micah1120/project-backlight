#!/usr/bin/env python3
"""Draw desktop and phone frames and fill them with project screenshots."""

from __future__ import annotations

from pathlib import Path

from PIL import Image, ImageDraw, ImageFilter

ROOT = Path(__file__).resolve().parents[1]
PUBLIC = ROOT / "public" / "portfolio"

OUT_W, OUT_H = 3200, 2000
BEZEL = (22, 22, 22)

WHITE = (255, 255, 255)
BACKGROUNDS = {
    "acf-sf": WHITE,
    "chef-abbie": WHITE,
    "sk-window-cleaning": WHITE,
    "sonoma-window-cleaning": WHITE,
    "marlowe": WHITE,
    "moss-goods": WHITE,
    "wick-house": WHITE,
    "dan-serbin": WHITE,
}

SCALES = {
    "chef-abbie": 3840 / 3200,
}


def trim_blank_bottom(img: Image.Image) -> Image.Image:
    w, h = img.size
    px = img.load()
    last = h - 1
    for y in range(h - 1, -1, -3):
        colored = 0
        for x in range(0, w, 10):
            r, g, b = px[x, y]
            if r < 246 or g < 246 or b < 246:
                colored += 1
        if colored > 6:
            last = min(h - 1, y + 8)
            break
    if last < h - 12:
        return img.crop((0, 0, w, last + 1))
    return img


def cover_top(img: Image.Image, size: tuple[int, int]) -> Image.Image:
    """Fill the frame. Keep the top of the page and crop the extra height."""
    tw, th = size
    iw, ih = img.size
    scale = max(tw / iw, th / ih)
    nw, nh = max(tw, round(iw * scale)), max(th, round(ih * scale))
    resized = img.resize((nw, nh), Image.Resampling.LANCZOS)
    left = max(0, (nw - tw) // 2)
    return resized.crop((left, 0, left + tw, th))


def rounded_mask(size: tuple[int, int], radius: int) -> Image.Image:
    mask = Image.new("L", size, 0)
    ImageDraw.Draw(mask).rounded_rectangle(
        (0, 0, size[0] - 1, size[1] - 1),
        radius=radius,
        fill=255,
    )
    return mask


def shadow(canvas: Image.Image, box: tuple[int, int, int, int], radius: int) -> None:
    x0, y0, x1, y1 = box
    w, h = x1 - x0, y1 - y0
    blur = 36
    pad = blur * 2
    layer = Image.new("RGBA", (w + pad, h + pad), (0, 0, 0, 0))
    ImageDraw.Draw(layer).rounded_rectangle(
        (blur, blur, w + blur, h + blur),
        radius=radius,
        fill=(0, 0, 0, 70),
    )
    layer = layer.filter(ImageFilter.GaussianBlur(blur))
    canvas.paste(layer, (x0 - blur, y0 - blur + 18), layer)


def device(
    canvas: Image.Image,
    shot: Image.Image,
    outer: tuple[int, int, int, int],
    bezel: int,
    radius: int,
) -> None:
    shadow(canvas, outer, radius)
    draw = ImageDraw.Draw(canvas)
    draw.rounded_rectangle(outer, radius=radius, fill=BEZEL)

    x0, y0, x1, y1 = outer
    inner = (x0 + bezel, y0 + bezel, x1 - bezel, y1 - bezel)
    iw, ih = inner[2] - inner[0], inner[3] - inner[1]
    screen = cover_top(shot, (iw, ih))
    inner_radius = max(8, radius - bezel)
    clipped = Image.new("RGBA", (iw, ih))
    clipped.paste(screen, (0, 0))
    clipped.putalpha(rounded_mask((iw, ih), inner_radius))
    canvas.paste(clipped, (inner[0], inner[1]), clipped)


def shot(folder: Path, name: str) -> Image.Image:
    png = folder / f"{name}.png"
    jpg = folder / f"{name}.jpg"
    return Image.open(png if png.exists() else jpg).convert("RGB")


def compose(slug: str, scale: float = 1.0) -> Path:
    folder = PUBLIC / slug
    desktop = trim_blank_bottom(shot(folder, "desktop"))
    mobile = shot(folder, "mobile")

    def s(value: int) -> int:
        return max(1, round(value * scale))

    canvas = Image.new("RGB", (s(OUT_W), s(OUT_H)), BACKGROUNDS[slug])
    # Landscape browser and a phone, same visual height, screenshots flush to the glass.
    device(canvas, desktop, (s(150), s(310), s(2280), s(1630)), bezel=s(14), radius=s(36))
    device(canvas, mobile, (s(2380), s(250), s(3050), s(1690)), bezel=s(16), radius=s(58))

    out = folder / "mockup.jpg"
    canvas.save(out, "JPEG", quality=95, optimize=True, subsampling=0)
    return out


def main() -> None:
    for slug in (
        "acf-sf",
        "chef-abbie",
        "sk-window-cleaning",
        "sonoma-window-cleaning",
        "marlowe",
        "moss-goods",
        "wick-house",
        "dan-serbin",
    ):
        print(f"Wrote {compose(slug, scale=SCALES.get(slug, 1))}")


if __name__ == "__main__":
    main()
