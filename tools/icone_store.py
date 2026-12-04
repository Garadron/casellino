# © 2026 Emmanuel Surace (Garadron). Uso gratuito non commerciale: vedi LICENSE e LICENZA.md.
"""The icons and pictures for the app in the stores (World Rules, 4 December 2026: the apps ready for Android and iOS),
drawn with the same icon as the site (tools/icone.py):
  - Android: the launcher icons of every density, the round one, the adaptive foreground and its blue background;
  - iOS: the 1024 icon (no transparency, as Apple wants);
  - the store pages (docs/store/): the 512 icon for Google Play, the 1024 one for the App Store, the 1024x500 banner;
  - the splash screens of Android: the icon on the blue background.

    python tools/icone_store.py   (after `npx cap add android` and `npx cap add ios` in mobile/)
"""
from pathlib import Path

from PIL import Image, ImageDraw, ImageFont

import icone

ROOT = Path(__file__).resolve().parent.parent
RES = ROOT / "mobile" / "android" / "app" / "src" / "main" / "res"
IOS = ROOT / "mobile" / "ios" / "App" / "App" / "Assets.xcassets"
STORE = ROOT / "docs" / "store"
BLUE = "#%02X%02X%02X" % icone.BACKGROUND

DENSITIES = {"mdpi": 1, "hdpi": 1.5, "xhdpi": 2, "xxhdpi": 3, "xxxhdpi": 4}


def round_icon(size):
    im = icone.draw(size).convert("RGBA")
    mask = Image.new("L", (size * 4, size * 4), 0)
    ImageDraw.Draw(mask).ellipse((0, 0, size * 4 - 1, size * 4 - 1), fill=255)
    im.putalpha(mask.resize((size, size), Image.LANCZOS))
    return im


def banner():
    """1024x500: the icon on the left, the name and one line on the right, on the blue of the icon."""
    im = Image.new("RGB", (1024, 500), icone.BACKGROUND)
    im.paste(icone.draw(340), (70, 80))
    d = ImageDraw.Draw(im)
    try:
        big = ImageFont.truetype("segoeuib.ttf", 68)
        small = ImageFont.truetype("segoeui.ttf", 32)
    except OSError:
        big = small = ImageFont.load_default()
    d.text((450, 150), "Casellario", font=big, fill="white")
    d.text((450, 225), "Digitale", font=big, fill="white")
    d.text((452, 320), "Il giro e le strisce del casellario,", font=small, fill=(220, 230, 245))
    d.text((452, 362), "pronte da stampare", font=small, fill=(220, 230, 245))
    return im


def main():
    if RES.exists():
        for name, k in DENSITIES.items():
            d = RES / ("mipmap-" + name)
            icone.draw(round(48 * k)).save(d / "ic_launcher.png", optimize=True)
            round_icon(round(48 * k)).save(d / "ic_launcher_round.png", optimize=True)
            # the adaptive foreground: 108 dp, the drawing inside the middle 66 dp that every launcher shows
            fg = Image.new("RGBA", (round(108 * k), round(108 * k)), icone.BACKGROUND + (255,))
            inner = icone.draw(round(72 * k))
            fg.paste(inner, ((fg.width - inner.width) // 2, (fg.height - inner.height) // 2))
            fg.save(d / "ic_launcher_foreground.png", optimize=True)
        (RES / "values" / "ic_launcher_background.xml").write_text(
            '<?xml version="1.0" encoding="utf-8"?>\n<resources>\n    <color name="ic_launcher_background">%s</color>\n</resources>\n' % BLUE,
            encoding="utf-8")
        # the splash screens: the icon in the middle of the blue
        for folder in RES.glob("drawable*"):
            f = folder / "splash.png"
            if f.exists():
                w, h = Image.open(f).size
                im = Image.new("RGB", (w, h), icone.BACKGROUND)
                side = min(w, h) // 3
                im.paste(icone.draw(side), ((w - side) // 2, (h - side) // 2))
                im.save(f, optimize=True)
    if IOS.exists():
        icone.draw(1024).convert("RGB").save(IOS / "AppIcon.appiconset" / "AppIcon-512@2x.png", optimize=True)
        for f in (IOS / "Splash.imageset").glob("*.png"):
            w, h = Image.open(f).size
            im = Image.new("RGB", (w, h), icone.BACKGROUND)
            side = min(w, h) // 3
            im.paste(icone.draw(side), ((w - side) // 2, (h - side) // 2))
            im.save(f, optimize=True)
    STORE.mkdir(parents=True, exist_ok=True)
    icone.draw(512).save(STORE / "icona-512.png", optimize=True)
    icone.draw(1024).convert("RGB").save(STORE / "icona-1024.png", optimize=True)
    banner().save(STORE / "immagine-in-evidenza-1024x500.png", optimize=True)
    print("Icone e immagini pronte.")


if __name__ == "__main__":
    main()
