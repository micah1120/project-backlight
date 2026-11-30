#!/usr/bin/env python3
"""Hero frames drawn from scratch: a site on desktop and phone, and a CMS on a laptop."""

from __future__ import annotations

from pathlib import Path

from PIL import Image, ImageDraw, ImageFilter, ImageFont

ROOT = Path(__file__).resolve().parents[1]
PUBLIC = ROOT / "public"
HERO = PUBLIC / "hero"
PORTFOLIO = PUBLIC / "portfolio"

BEZEL = (18, 18, 18)
FONT = "/System/Library/Fonts/Supplemental/Arial.ttf"
FONT_B = "/System/Library/Fonts/Supplemental/Arial Bold.ttf"


def cover_top(img: Image.Image, size: tuple[int, int]) -> Image.Image:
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


def shadow(canvas: Image.Image, box: tuple[int, int, int, int], radius: int, alpha: int = 80) -> None:
    x0, y0, x1, y1 = box
    w, h = x1 - x0, y1 - y0
    blur = 42
    pad = blur * 2
    layer = Image.new("RGBA", (w + pad, h + pad), (0, 0, 0, 0))
    ImageDraw.Draw(layer).rounded_rectangle(
        (blur, blur, w + blur, h + blur),
        radius=radius,
        fill=(0, 0, 0, alpha),
    )
    layer = layer.filter(ImageFilter.GaussianBlur(blur))
    base = canvas.convert("RGBA")
    base.alpha_composite(layer, (x0 - blur, y0 - blur + 22))
    canvas.paste(base.convert("RGB"))


def screen(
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
    glass = cover_top(shot, (iw, ih)).convert("RGBA")
    glass.putalpha(rounded_mask((iw, ih), max(6, radius - bezel)))
    canvas.paste(glass, (inner[0], inner[1]), glass)


def showcase() -> None:
    desktop = Image.open(PORTFOLIO / "acf-sf" / "desktop.jpg").convert("RGB")
    mobile = Image.open(PORTFOLIO / "acf-sf" / "mobile.jpg").convert("RGB")
    canvas = Image.new("RGB", (2400, 1500), (198, 210, 220))
    # Landscape desktop and a phone, similar height, on a cool tint.
    screen(canvas, desktop, (120, 560, 1680, 1320), bezel=16, radius=28)
    screen(canvas, mobile, (1780, 500, 2260, 1380), bezel=18, radius=54)
    HERO.mkdir(parents=True, exist_ok=True)
    canvas.save(HERO / "showcase.jpg", "JPEG", quality=92, optimize=True, subsampling=0)


def cms_ui(size: tuple[int, int]) -> Image.Image:
    w, h = size
    img = Image.new("RGB", size, (244, 245, 247))
    d = ImageDraw.Draw(img)
    label = ImageFont.truetype(FONT_B, 15)
    title = ImageFont.truetype(FONT_B, 22)
    body = ImageFont.truetype(FONT, 20)
    small = ImageFont.truetype(FONT, 16)
    nav = ImageFont.truetype(FONT, 20)
    nav_b = ImageFont.truetype(FONT_B, 20)

    d.rectangle((0, 0, w, 64), fill=(255, 255, 255))
    d.line((0, 64, w, 64), fill=(226, 228, 232), width=2)
    d.text((28, 20), "SITE EDITOR", font=title, fill=(17, 17, 17))
    d.rounded_rectangle((w - 148, 14, w - 24, 50), radius=8, fill=(17, 17, 17))
    d.text((w - 122, 22), "Publish", font=body, fill=(255, 255, 255))

    side = 250
    d.rectangle((0, 64, side, h), fill=(250, 250, 251))
    d.line((side, 64, side, h), fill=(226, 228, 232), width=2)
    d.text((22, 88), "PAGES", font=label, fill=(154, 154, 154))
    y = 124
    for name, active in (("Home", True), ("About", False), ("Services", False), ("Contact", False)):
        if active:
            d.rounded_rectangle((14, y, side - 14, y + 44), radius=8, fill=(255, 255, 255))
            d.text((28, y + 10), name, font=nav_b, fill=(17, 17, 17))
        else:
            d.text((28, y + 10), name, font=nav, fill=(90, 90, 90))
        y += 54

    d.text((side + 28, 88), "HOME   ·   HERO", font=label, fill=(154, 154, 154))
    d.rounded_rectangle((side + 28, 124, w - 28, 184), radius=8, fill=(255, 255, 255), outline=(226, 228, 232), width=2)
    d.text((side + 46, 142), "Welcome to our studio", font=body, fill=(34, 34, 34))
    d.rounded_rectangle((side + 28, 204, w - 28, 310), radius=8, fill=(255, 255, 255), outline=(226, 228, 232), width=2)
    d.text((side + 46, 228), "A short line about what you do", font=small, fill=(90, 90, 90))
    d.text((side + 46, 256), "and who you help.", font=small, fill=(90, 90, 90))
    d.rounded_rectangle((side + 28, 332, side + 520, 470), radius=8, outline=(208, 210, 214), width=2)
    d.text((side + 46, 386), "Photo", font=small, fill=(176, 176, 176))
    d.rounded_rectangle((side + 540, 332, w - 28, 470), radius=8, fill=(228, 229, 232))
    return img


def laptop(canvas: Image.Image, ui: Image.Image) -> None:
    """Open laptop, front view: black glass, aluminum deck, keys, trackpad."""
    cx = canvas.width // 2
    screen_w, screen_h = 1280, 700
    top = 620
    bezel_x, bezel_top, bezel_bottom = 18, 28, 22
    outer = (cx - screen_w // 2, top, cx + screen_w // 2, top + screen_h)
    x0, y0, x1, y1 = outer

    base_top = y1 - 6
    base_bottom = base_top + 250
    flare = 70
    deck = [
        (x0 - 8, base_top),
        (x1 + 8, base_top),
        (x1 + flare, base_bottom),
        (x0 - flare, base_bottom),
    ]
    shadow(canvas, (x0 - flare, y0, x1 + flare, base_bottom), 24, alpha=90)

    draw = ImageDraw.Draw(canvas)
    draw.polygon(deck, fill=(214, 216, 220))
    # Front lip, slightly darker.
    draw.polygon(
        [
            (x0 - flare + 8, base_bottom - 18),
            (x1 + flare - 8, base_bottom - 18),
            (x1 + flare, base_bottom),
            (x0 - flare, base_bottom),
        ],
        fill=(186, 188, 194),
    )
    draw.rounded_rectangle(outer, radius=16, fill=BEZEL)
    # Camera.
    draw.ellipse((cx - 4, y0 + 10, cx + 4, y0 + 18), fill=(70, 70, 74))

    inner = (x0 + bezel_x, y0 + bezel_top, x1 - bezel_x, y1 - bezel_bottom)
    iw, ih = inner[2] - inner[0], inner[3] - inner[1]
    glass = cover_top(ui, (iw, ih)).convert("RGBA")
    glass.putalpha(rounded_mask((iw, ih), 6))
    canvas.paste(glass, (inner[0], inner[1]), glass)

    # Keyboard well.
    well = [
        (x0 + 70, base_top + 28),
        (x1 - 70, base_top + 28),
        (x1 - 70 + 28, base_bottom - 78),
        (x0 + 70 - 28, base_bottom - 78),
    ]
    draw.polygon(well, fill=(46, 48, 52))
    key_top = base_top + 40
    key_bottom = base_bottom - 92
    rows, cols = 5, 15
    span_h = key_bottom - key_top
    for row in range(rows):
        y = key_top + int(span_h * row / rows)
        h = max(8, int(span_h / rows) - 7)
        inset = 78 + row * 6
        span_w = (x1 - inset) - (x0 + inset)
        for col in range(cols):
            if row == rows - 1 and 4 <= col <= 10:
                continue
            x = x0 + inset + int(span_w * col / cols)
            w = max(10, int(span_w / cols) - 6)
            draw.rounded_rectangle((x, y, x + w, y + h), radius=2, fill=(28, 29, 32))
    # Space bar.
    space_y = key_top + int(span_h * (rows - 1) / rows)
    space_h = max(8, int(span_h / rows) - 7)
    draw.rounded_rectangle(
        (cx - 150, space_y, cx + 150, space_y + space_h),
        radius=3,
        fill=(28, 29, 32),
    )
    # Trackpad.
    draw.rounded_rectangle(
        (cx - 90, base_bottom - 64, cx + 90, base_bottom - 22),
        radius=6,
        fill=(198, 200, 206),
        outline=(176, 178, 184),
        width=2,
    )


def cms_laptop() -> None:
    canvas = Image.new("RGB", (2400, 1500), (232, 226, 218))
    laptop(canvas, cms_ui((1440, 900)))
    HERO.mkdir(parents=True, exist_ok=True)
    canvas.save(HERO / "cms-screen.jpg", "JPEG", quality=92, optimize=True, subsampling=0)


def main() -> None:
    showcase()
    cms_laptop()


if __name__ == "__main__":
    main()
