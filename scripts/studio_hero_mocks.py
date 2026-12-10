"""Realistic matched desktop + mobile mocks (same site, two breakpoints)."""

from __future__ import annotations

from dataclasses import dataclass

from PIL import Image, ImageDraw, ImageFilter, ImageFont

SANS = "/System/Library/Fonts/Supplemental/Arial.ttf"
SANS_B = "/System/Library/Fonts/Supplemental/Arial Bold.ttf"
SERIF = "/System/Library/Fonts/Supplemental/Georgia Bold.ttf"
INK = (17, 17, 17)
MUTED = (88, 88, 88)
SOFT = (130, 130, 130)
LINE = (230, 228, 224)
CREAM = (252, 250, 246)


@dataclass(frozen=True)
class SiteCopy:
    name: str
    nav: tuple[str, ...]
    nav_cta: str
    eyebrow: str
    headline: str
    sub: str
    hero_cta: str
    hero_secondary: str
    cards: tuple[str, ...]


SITE = SiteCopy(
    name="Harbor Room",
    nav=("Home", "Menus", "Events", "Private dining"),
    nav_cta="Reservations",
    eyebrow="Waterfront · Sonoma County",
    headline="Gather at the harbor",
    sub="Seasonal plates, patio fire pits, and private dining for groups up to 40.",
    hero_cta="Reserve a table",
    hero_secondary="View menus",
    cards=("Dinner service", "Wine & tastings", "Private events"),
)


def _fonts(scale: float) -> dict:
    return {
        "eyebrow": ImageFont.truetype(SANS_B, max(9, round(10 * scale))),
        "headline": ImageFont.truetype(SERIF, max(20, round(36 * scale))),
        "sub": ImageFont.truetype(SANS, max(11, round(14 * scale))),
        "nav": ImageFont.truetype(SANS, max(10, round(12 * scale))),
        "nav_b": ImageFont.truetype(SANS_B, max(10, round(12 * scale))),
        "brand": ImageFont.truetype(SERIF, max(14, round(17 * scale))),
        "btn": ImageFont.truetype(SANS_B, max(9, round(11 * scale))),
        "card_t": ImageFont.truetype(SANS_B, max(8, round(10 * scale))),
        "card_b": ImageFont.truetype(SANS, max(8, round(9 * scale))),
        "section": ImageFont.truetype(SERIF, max(12, round(16 * scale))),
    }


def _rounded_rect(
    d: ImageDraw.ImageDraw,
    box: tuple[int, int, int, int],
    radius: int,
    fill,
    outline=None,
    width: int = 1,
) -> None:
    d.rounded_rectangle(box, radius=radius, fill=fill, outline=outline, width=width)


def hero_interior_photo(size: tuple[int, int]) -> Image.Image:
    """Shared hero photography placeholder (warm dining room)."""
    w, h = size
    img = Image.new("RGB", size, (48, 40, 36))
    d = ImageDraw.Draw(img)

    # Window glow left
    d.rectangle((0, 0, w // 2, h), fill=(58, 52, 48))
    for i in range(0, h, 4):
        t = i / max(h, 1)
        r = int(72 + t * 12)
        g = int(58 + t * 10)
        b = int(48 + t * 8)
        d.line((0, i, w // 2, i), fill=(r, g, b), width=4)

    # Warm pendant light center-right
    d.ellipse((int(w * 0.38), int(h * 0.08), int(w * 0.92), int(h * 0.88)), fill=(118, 88, 68))
    d.ellipse((int(w * 0.48), int(h * 0.22), int(w * 0.98), int(h * 0.95)), fill=(88, 64, 50))
    d.ellipse((int(w * 0.55), int(h * 0.35), int(w * 0.85), int(h * 0.62)), fill=(168, 132, 98))

    # Tables hint — horizontal bands
    for y in (int(h * 0.62), int(h * 0.78)):
        d.rectangle((int(w * 0.12), y, int(w * 0.95), y + max(3, h // 40)), fill=(42, 36, 32))
        d.rectangle((int(w * 0.12), y - max(8, h // 25), int(w * 0.95), y), fill=(76, 58, 46))

    # Glass / bokeh dots
    for cx, cy, rad in (
        (int(w * 0.22), int(h * 0.28), 5),
        (int(w * 0.31), int(h * 0.42), 4),
        (int(w * 0.68), int(h * 0.52), 6),
        (int(w * 0.78), int(h * 0.33), 3),
    ):
        d.ellipse((cx - rad, cy - rad, cx + rad, cy + rad), fill=(210, 175, 130))

    return img.filter(ImageFilter.GaussianBlur(0.6))


def _nav_desktop(d: ImageDraw.ImageDraw, f: dict, w: int, nav_h: int, scale: float) -> None:
    d.rectangle((0, 0, w, nav_h), fill=(255, 255, 255))
    d.line((0, nav_h - 1, w, nav_h - 1), fill=LINE, width=1)

    d.text((round(28 * scale), nav_h // 2 - round(9 * scale)), SITE.name, font=f["brand"], fill=INK)

    lx = round(350 * scale)
    for i, label in enumerate(SITE.nav):
        color = INK if i == 0 else MUTED
        font = f["nav_b"] if i == 0 else f["nav"]
        d.text((lx, nav_h // 2 - round(6 * scale)), label, font=font, fill=color)
        lx += round(len(label) * 7.5 * scale + 28 * scale)

    bw = round(118 * scale)
    bx2 = w - round(24 * scale)
    bx1 = bx2 - bw
    by1, by2 = round(11 * scale), nav_h - round(11 * scale)
    _rounded_rect(d, (bx1, by1, bx2, by2), round(6 * scale), fill=INK)
    tw = d.textlength(SITE.nav_cta, font=f["btn"])
    d.text((bx1 + (bw - tw) / 2, by1 + round(9 * scale)), SITE.nav_cta, font=f["btn"], fill=(255, 255, 255))


def _hero_copy_block(
    d: ImageDraw.ImageDraw,
    f: dict,
    x: int,
    y: int,
    max_w: int,
    scale: float,
    *,
    center: bool = False,
    pair_buttons: bool = True,
) -> int:
    """Draw shared hero copy; return bottom y."""

    def tx(text: str, font, color, yy: int) -> int:
        if center:
            tw = d.textlength(text, font=font)
            px = x + (max_w - tw) // 2
        else:
            px = x
        d.text((px, yy), text, font=font, fill=color)
        return yy

    y = tx(SITE.eyebrow.upper(), f["eyebrow"], SOFT, y)
    y += round(22 * scale)
    y = tx(SITE.headline, f["headline"], INK, y)
    y += round(40 * scale)

    for line in _wrap(SITE.sub, 42 if scale > 0.5 else 28):
        y = tx(line, f["sub"], MUTED, y)
        y += round(18 * scale)
    y += round(8 * scale)

    btn_h = round(38 * scale)
    primary_w = round(148 * scale)
    if center:
        px = x + (max_w - primary_w) // 2
    else:
        px = x
    _rounded_rect(d, (px, y, px + primary_w, y + btn_h), round(6 * scale), fill=INK)
    tw = d.textlength(SITE.hero_cta, font=f["btn"])
    d.text((px + (primary_w - tw) / 2, y + round(11 * scale)), SITE.hero_cta, font=f["btn"], fill=(255, 255, 255))

    if pair_buttons and not center:
        sec_w = round(108 * scale)
        sx = px + primary_w + round(10 * scale)
        if sx + sec_w < x + max_w:
            _rounded_rect(
                d,
                (sx, y, sx + sec_w, y + btn_h),
                round(6 * scale),
                fill=(255, 255, 255),
                outline=LINE,
                width=1,
            )
            tw2 = d.textlength(SITE.hero_secondary, font=f["btn"])
            d.text(
                (sx + (sec_w - tw2) / 2, y + round(11 * scale)),
                SITE.hero_secondary,
                font=f["btn"],
                fill=INK,
            )

    return y + btn_h


def _wrap(text: str, width: int) -> list[str]:
    words = text.split()
    lines: list[str] = []
    line: list[str] = []
    for word in words:
        trial = " ".join([*line, word])
        if len(trial) > width and line:
            lines.append(" ".join(line))
            line = [word]
        else:
            line.append(word)
    if line:
        lines.append(" ".join(line))
    return lines


def _feature_cards(
    d: ImageDraw.ImageDraw,
    f: dict,
    y: int,
    x0: int,
    total_w: int,
    scale: float,
    *,
    columns: int = 3,
) -> None:
    gap = round(12 * scale)
    cw = (total_w - gap * (columns - 1)) // columns
    ch = round(64 * scale)
    for i, title in enumerate(SITE.cards[:columns]):
        x = x0 + i * (cw + gap)
        _rounded_rect(d, (x, y, x + cw, y + ch), round(8 * scale), fill=CREAM, outline=LINE, width=1)
        # Thumbnail strip
        d.rectangle(
            (x + 1, y + 1, x + cw - 1, y + round(22 * scale)),
            fill=(186, 168, 148),
        )
        d.text((x + round(10 * scale), y + round(30 * scale)), title, font=f["card_t"], fill=INK)
        d.text((x + round(10 * scale), y + round(46 * scale)), "Learn more →", font=f["card_b"], fill=SOFT)


def marketing_desktop(size: tuple[int, int] = (1600, 900)) -> Image.Image:
    w, h = size
    scale = w / 1600
    f = _fonts(scale)
    img = Image.new("RGB", size, CREAM)
    d = ImageDraw.Draw(img)

    nav_h = round(62 * scale)
    _nav_desktop(d, f, w, nav_h, scale)

    split_x = round(640 * scale)
    hero_bottom = nav_h + round(340 * scale)
    d.rectangle((0, nav_h, split_x, hero_bottom), fill=CREAM)

    copy_y = nav_h + round(48 * scale)
    _hero_copy_block(d, f, round(36 * scale), copy_y, split_x - round(48 * scale), scale)

    photo = hero_interior_photo((w - split_x, hero_bottom - nav_h))
    img.paste(photo, (split_x, nav_h))

    # Subtle edge between panes
    d.line((split_x, nav_h, split_x, hero_bottom), fill=(255, 255, 255), width=2)

    section_y = hero_bottom + round(20 * scale)
    d.text((round(36 * scale), section_y), "Plan your evening", font=f["section"], fill=INK)
    _feature_cards(
        d,
        f,
        section_y + round(28 * scale),
        round(36 * scale),
        w - round(72 * scale),
        scale,
        columns=3,
    )

    return img


def marketing_mobile(size: tuple[int, int] = (390, 844)) -> Image.Image:
    w, h = size
    scale = w / 390
    f = _fonts(scale)
    img = Image.new("RGB", size, (255, 255, 255))
    d = ImageDraw.Draw(img)

    nav_h = round(54 * scale)
    d.rectangle((0, 0, w, nav_h), fill=(255, 255, 255))
    d.line((0, nav_h - 1, w, nav_h - 1), fill=LINE, width=1)
    d.text((round(16 * scale), nav_h // 2 - round(8 * scale)), SITE.name, font=f["brand"], fill=INK)

    # Hamburger
    hx = w - round(34 * scale)
    for i in range(3):
        d.rounded_rectangle(
            (hx, round(17 * scale) + i * 6, hx + round(18 * scale), round(19 * scale) + i * 6),
            radius=2,
            fill=INK,
        )

    photo_h = round(200 * scale)
    photo = hero_interior_photo((w, photo_h))
    img.paste(photo, (0, nav_h))

    y = nav_h + photo_h + round(22 * scale)
    pad = round(18 * scale)
    btn_h = round(38 * scale)
    y = _hero_copy_block(
        d,
        f,
        pad,
        y,
        w - pad * 2,
        scale,
        center=False,
        pair_buttons=False,
    )
    y += round(10 * scale)
    _rounded_rect(
        d,
        (pad, y, w - pad, y + btn_h),
        round(6 * scale),
        fill=(255, 255, 255),
        outline=LINE,
        width=1,
    )
    tw = d.textlength(SITE.hero_secondary, font=f["btn"])
    d.text(((w - tw) / 2, y + round(11 * scale)), SITE.hero_secondary, font=f["btn"], fill=INK)
    y += btn_h + round(20 * scale)

    d.text((pad, y), "Plan your evening", font=f["section"], fill=INK)
    _feature_cards(d, f, y + round(26 * scale), pad, w - pad * 2, scale, columns=1)

    return img