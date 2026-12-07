# © 2026 Emmanuel Surace (Garadron). Uso gratuito non commerciale: vedi LICENSE e LICENZA.md.
"""The day mode does not dazzle (World Rule, 7 December 2026: day modes «bruciano la vista»): the big surfaces stay soft
and every text stays readable. Copied from Archivista's checker and given the colours of the Casellario Digitale.

    python -I tests/prova_colori_giorno.py

It reads the day colours from the style (the first «:root {...}», the yellow-and-blue palette of the company preview),
from the privacy and terms pages and from the tutorial, and measures them with the WCAG formula: page background at most
0.70 of white's brightness, cards and the paper of the strips at most 0.78, every text at least 4.5:1 on its surface.
"""
import re
import sys

sys.stdout.reconfigure(encoding="utf-8")
from pathlib import Path

ROOT = Path(__file__).resolve().parents[1]
MAX_BACKGROUND, MAX_CARD, MIN_TEXT = 0.70, 0.78, 4.5
PAIRS = [("text", "bg"), ("text", "panel"), ("muted", "bg"), ("muted", "panel"), ("accent", "bg"), ("accent", "panel"),
         ("accent-ink", "accent"), ("accent", "accent-soft"), ("text", "accent-soft"), ("warn", "warn-soft"),
         ("warn", "panel"), ("bad", "panel"), ("bad", "bg"), ("ok", "panel"), ("ok", "bg"), ("text", "paper"),
         ("brand-ink", "brand")]


def luminance(color):
    h = color.lstrip("#")
    if len(h) == 3:
        h = "".join(c * 2 for c in h)
    linear = []
    for i in (0, 2, 4):
        c = int(h[i:i + 2], 16) / 255
        linear.append(c / 12.92 if c <= 0.04045 else ((c + 0.055) / 1.055) ** 2.4)
    return 0.2126 * linear[0] + 0.7152 * linear[1] + 0.0722 * linear[2]


def contrast(a, b):
    high, low = sorted((luminance(a), luminance(b)), reverse=True)
    return (high + 0.05) / (low + 0.05)


def colors_of(block):
    return dict(re.findall(r"--([\w-]+):\s*(#[0-9a-fA-F]{3,6})\b", block))


def check(where, colors, big=("panel", "paper"), pairs=PAIRS):
    problems = []
    if luminance(colors["bg"]) > MAX_BACKGROUND:
        problems.append(f"{where}: il fondo è troppo luminoso: {luminance(colors['bg']):.2f} (al massimo {MAX_BACKGROUND})")
    for name in big:
        if name in colors and luminance(colors[name]) > MAX_CARD:
            problems.append(f"{where}: «{name}» è troppo luminoso: {luminance(colors[name]):.2f} (al massimo {MAX_CARD})")
    for text, surface in pairs:
        if text in colors and surface in colors and contrast(colors[text], colors[surface]) < MIN_TEXT:
            problems.append(f"{where}: «{text}» su «{surface}» si legge poco: {contrast(colors[text], colors[surface]):.2f}")
    return problems


def main():
    css = (ROOT / "app" / "src" / "style.css").read_text(encoding="utf-8")
    problems = check("app, giorno", colors_of(re.search(r"^:root \{(.*?)\}", css, re.S | re.M).group(1)))
    problems += check("anteprima, giorno", colors_of(re.search(r':root\[data-palette="gialloblu"\] \{(.*?)\}', css, re.S).group(1)))
    for page in ("privacy.html", "condizioni.html"):
        block = re.search(r":root \{(.*?)\}", (ROOT / "app" / page).read_text(encoding="utf-8"), re.S).group(1)
        problems += check(page, colors_of(block))
    # the tutorial, drawn like a comic on paper: the same for day and night
    tut = {"bg": re.search(r"\.tut \{.*?radial-gradient\([^,]*,\s*(#[0-9a-fA-F]{6})", css, re.S).group(1),
           "panel": re.search(r"\.tut-bubble \{[^}]*background:\s*(#[0-9a-fA-F]{6})", css).group(1),
           "paper": re.search(r"\.tut-pic \{[^}]*background:\s*(#[0-9a-fA-F]{6})", css).group(1),
           "text": "#2b1d12",
           "accent": re.search(r"\.tut-title \{[^}]*color:\s*(#[0-9a-fA-F]{6})", css).group(1)}
    problems += check("tutorial", tut, pairs=[("text", "bg"), ("text", "panel"), ("text", "paper"), ("accent", "panel")])
    # nothing else left pure white on a big surface
    for line in css.split("\n"):
        if re.search(r"background:\s*(#fff\b|#ffffff\b|white\b)", line) and ".share-qr" not in line:
            problems.append("bianco pieno rimasto: " + line.strip()[:90])
    html = (ROOT / "app" / "index.src.html").read_text(encoding="utf-8")
    day = re.search(r'<meta name="theme-color" media="\(prefers-color-scheme: light\)" content="(#[0-9a-fA-F]{6})"', html)
    if not day or luminance(day.group(1)) > MAX_BACKGROUND:
        problems.append("la barra del telefono (theme-color) di giorno non è il fondo morbido")
    for p in problems:
        print("  -", p)
    print("prova_colori_giorno: " + ("tutto bene" if not problems else f"{len(problems)} problemi"))
    sys.exit(1 if problems else 0)


if __name__ == "__main__":
    main()
