# © 2026 Emmanuel Surace (Garadron). Uso gratuito non commerciale: vedi LICENSE e LICENZA.md.
"""Writes the tutorial (a comic: how to make the casello from photos) inside app/index.src.html,
between <!-- tutorial:start --> and <!-- tutorial:end -->. The drawings are made here, from a few
pieces (a casello, a sign, a strip), so they stay the same from page to page.
Only made-up zones (9A, 9B), streets and numbers: never the real ones.

Run it after changing a drawing or a text:   python tools/tutorial.py   then   python tools/build.py
"""
import re
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent
PAGE = ROOT / "app" / "index.src.html"

INK = "#2b1d12"
PANEL = "#fdf6e3"
RED, BLUE, GREEN = "#e0442f", "#2f7de0", "#2e9d4a"
COMIC = "font-family=\"'Comic Sans MS','Chalkboard SE','Comic Neue','Segoe Print',sans-serif\""


def defs():
    """The pieces used by every drawing: the postman who explains, the dividers, the colours of a strip."""
    return f"""<svg class="tut-defs" width="0" height="0" aria-hidden="true" focusable="false"><defs>
  <symbol id="tut-postino" viewBox="0 0 100 130">
    <path d="M30 128 L32 92 Q50 80 68 92 L70 128 Z" fill="#8ec5ff" stroke="{INK}" stroke-width="3" stroke-linejoin="round"/>
    <path d="M34 88 L72 122" stroke="#7a4a1f" stroke-width="5" stroke-linecap="round"/>
    <rect x="58" y="104" width="30" height="22" rx="5" fill="#c98b4a" stroke="{INK}" stroke-width="3"/>
    <path d="M58 110 Q73 118 88 110" fill="none" stroke="{INK}" stroke-width="2.5"/>
    <path d="M70 94 Q86 84 90 66" fill="none" stroke="{INK}" stroke-width="9" stroke-linecap="round"/>
    <path d="M70 94 Q86 84 90 66" fill="none" stroke="#8ec5ff" stroke-width="4" stroke-linecap="round"/>
    <circle cx="91" cy="60" r="8" fill="#ffd9b0" stroke="{INK}" stroke-width="3"/>
    <circle cx="50" cy="56" r="27" fill="#ffd9b0" stroke="{INK}" stroke-width="3"/>
    <path d="M22 50 Q24 18 50 16 Q76 18 78 50 Q50 40 22 50 Z" fill="#2c6db3" stroke="{INK}" stroke-width="3" stroke-linejoin="round"/>
    <path d="M58 46 Q80 42 92 50 Q76 56 60 52 Z" fill="#23558c" stroke="{INK}" stroke-width="3" stroke-linejoin="round"/>
    <circle cx="50" cy="31" r="7" fill="#ffd23f" stroke="{INK}" stroke-width="2"/>
    <text x="50" y="35" font-size="10" font-weight="700" text-anchor="middle" fill="{INK}" {COMIC}>C</text>
    <ellipse cx="41" cy="58" rx="4" ry="5.5" fill="{INK}"/><ellipse cx="60" cy="58" rx="4" ry="5.5" fill="{INK}"/>
    <circle cx="42.5" cy="56" r="1.6" fill="#fff"/><circle cx="61.5" cy="56" r="1.6" fill="#fff"/>
    <circle cx="33" cy="67" r="4.5" fill="#ff9e9e" opacity=".7"/><circle cx="68" cy="67" r="4.5" fill="#ff9e9e" opacity=".7"/>
    <path d="M41 68 Q50 79 60 68 Z" fill="#a33b2a" stroke="{INK}" stroke-width="2.5" stroke-linejoin="round"/>
  </symbol>
  <pattern id="tut-fins" width="24" height="22" patternUnits="userSpaceOnUse">
    <path d="M1 22 V8 a3 3 0 0 1 6 0 V22 Z M9 22 V8 a3 3 0 0 1 6 0 V22 Z" fill="#cfd3d6" stroke="#5c6368" stroke-width=".9"/>
    <path d="M17 22 V8 a3 3 0 0 1 6 0 V22 Z" fill="#f7c948" stroke="#5c6368" stroke-width=".9"/>
  </pattern>
  <pattern id="tut-strip" width="44" height="8" patternUnits="userSpaceOnUse">
    <rect width="11" height="8" fill="#8fd3ff"/><rect x="11" width="11" height="8" fill="#a6e28a"/>
    <rect x="22" width="11" height="8" fill="#ffe37a"/><rect x="33" width="11" height="8" fill="#ffb3b3"/>
    <path d="M11 0V8M22 0V8M33 0V8M44 0V8" stroke="{INK}" stroke-width=".6"/>
  </pattern>
</defs></svg>"""


def module(x, y, w, rows=4, rowh=34):
    """A casellario or an ala: a frame with 4 rows of dividers, each with its strip in front."""
    h = rows * rowh + 6
    out = [f'<rect x="{x}" y="{y}" width="{w}" height="{h}" rx="5" fill="#dfe3e6" stroke="{INK}" stroke-width="3"/>']
    for r in range(rows):
        ry = y + 3 + r * rowh
        out.append(f'<rect x="{x + 4}" y="{ry}" width="{w - 8}" height="{rowh - 9}" fill="#4b5560"/>')
        out.append(f'<rect x="{x + 4}" y="{ry + 4}" width="{w - 8}" height="{rowh - 13}" fill="url(#tut-fins)"/>')
        out.append(f'<rect x="{x + 3}" y="{ry + rowh - 10}" width="{w - 6}" height="8" fill="url(#tut-strip)" stroke="{INK}" stroke-width="1.6"/>')
        out.append(f'<rect x="{x + 1}" y="{ry + rowh - 12}" width="6" height="11" rx="2" fill="#3d7be0" stroke="{INK}" stroke-width="1.2"/>')
        out.append(f'<rect x="{x + w - 7}" y="{ry + rowh - 12}" width="6" height="11" rx="2" fill="#3d7be0" stroke="{INK}" stroke-width="1.2"/>')
    return "\n".join(out)


def board(x, y, w, h, name):
    """The sign of a sub-zone: a white board with a yellow border and the name written big."""
    fs = round(h * 0.5)
    return f"""<rect x="{x}" y="{y}" width="{w}" height="{h}" rx="4" fill="#fffdf2" stroke="{INK}" stroke-width="3"/>
<rect x="{x + 4}" y="{y + 4}" width="{w - 8}" height="{h - 8}" rx="2" fill="none" stroke="#f2c230" stroke-width="3"/>
<path d="M{x + 9} {y + h * 0.3:.0f}h{w * 0.3:.0f}M{x + 9} {y + h * 0.45:.0f}h{w * 0.25:.0f}M{x + 9} {y + h * 0.6:.0f}h{w * 0.3:.0f}" stroke="#9a8f80" stroke-width="2" stroke-linecap="round"/>
<text x="{x + w * 0.7:.0f}" y="{y + h * 0.66:.0f}" font-size="{fs}" font-weight="900" text-anchor="middle" fill="#f7c948" stroke="{INK}" stroke-width="{max(1, fs / 18):.1f}" paint-order="stroke" {COMIC}>{name}</text>"""


def sheet(x, y, w, h, name, streets=()):
    """The itinerary: a sheet with the name of the sub-zone on top and the list of the streets."""
    out = [f'<rect x="{x}" y="{y}" width="{w}" height="{h}" rx="2" fill="#fff" stroke="{INK}" stroke-width="2.5"/>',
           f'<rect x="{x + 2}" y="{y + 2}" width="{w - 4}" height="{h * 0.16:.0f}" fill="#ffe37a"/>',
           f'<text x="{x + w / 2:.0f}" y="{y + h * 0.13:.0f}" font-size="{min(h * 0.1, (w - 6) / (len(name) * 0.6)):.1f}" font-weight="700" text-anchor="middle" fill="{INK}" {COMIC}>{name}</text>']
    top = y + h * 0.26
    step = (h * 0.7) / max(6, len(streets) or 6)
    if streets:
        size = min(step * 0.62, (w - 8) / (max(len(s) for s in streets) * 0.6))
        for k, s in enumerate(streets):
            out.append(f'<text x="{x + 4}" y="{top + k * step + step * 0.6:.0f}" font-size="{size:.1f}" fill="{INK}" {COMIC}>{s}</text>')
    else:
        for k in range(6):
            out.append(f'<path d="M{x + 4} {top + k * step:.0f}h{w * (0.7 if k % 2 else 0.85):.0f}" stroke="#9a8f80" stroke-width="1.6" stroke-linecap="round"/>')
    return "\n".join(out)


def frame(x, y, w, h, color, number, dim=False):
    """The photo: a dashed frame with its number in a circle."""
    op = ' opacity=".35"' if dim else ''
    return f"""<g{op}><rect x="{x}" y="{y}" width="{w}" height="{h}" rx="9" fill="none" stroke="{color}" stroke-width="4" stroke-dasharray="10 6"/>
<circle cx="{x + 12}" cy="{y + 12}" r="11" fill="{color}" stroke="{INK}" stroke-width="2"/>
<text x="{x + 12}" y="{y + 16.5}" font-size="13" font-weight="900" text-anchor="middle" fill="#fff" {COMIC}>{number}</text></g>"""


def label(x, y, text, size=12, color=INK, anchor="middle", weight=700):
    return f'<text x="{x}" y="{y}" font-size="{size}" font-weight="{weight}" text-anchor="{anchor}" fill="{color}" {COMIC}>{text}</text>'


def svg(height, body, alt):
    return f'<svg class="tut-pic" viewBox="0 0 360 {height}" role="img" aria-label="{alt}">\n<rect width="360" height="{height}" fill="{PANEL}"/>\n{body}\n</svg>'


# ---------------------------------------------------------------- the strip of the example
CELL, LEFT = 25, 5
CELLS = [("VIA DEI TIGLI", n) for n in (1, 3, 5, 7, 9, 11, 13, 15)] + [("VIA DELLE ROSE", n) for n in (2, 4, 6, 8, 10, 12)]
COLOURS = {"VIA DEI TIGLI": "#bfe6ff", "VIA DELLE ROSE": "#c9f0b4"}


def strip_page(shot):
    """The same row close up, with the photos taken so far: shot 1, 2 or 3."""
    spans = [(0, 5, RED), (4, 9, BLUE), (8, 13, GREEN)]
    out = ['<rect x="0" y="0" width="360" height="70" fill="#4b5560"/>',
           '<rect x="0" y="6" width="360" height="62" fill="url(#tut-fins)" transform="scale(1 1)"/>',
           f'<rect x="{LEFT}" y="70" width="{CELL * len(CELLS)}" height="62" fill="#fffdf2" stroke="{INK}" stroke-width="3"/>']
    a, b, _ = spans[shot - 1]
    for k, (street, n) in enumerate(CELLS):
        x = LEFT + k * CELL
        common = shot > 1 and a <= k < a + 2   # the pigeonholes this photo has in common with the one before
        out.append(f'<rect x="{x}" y="71.5" width="{CELL}" height="59" fill="{"#ffe066" if common else COLOURS[street]}"/>')
        out.append(label(x + CELL / 2, 94, str(n), 13, weight=900))
    out.append(f'<path d="M{LEFT} 101H{LEFT + CELL * len(CELLS)}" stroke="{INK}" stroke-width="2"/>')
    for k in range(1, len(CELLS)):
        bottom = 132 if k == 8 else 101   # under the numbers one name runs on: a line only where the street changes
        out.append(f'<path d="M{LEFT + k * CELL} 70V{bottom}" stroke="{INK}" stroke-width="1.6"/>')
    out.append(label(LEFT + 4 * CELL, 121, "VIA DEI TIGLI", 12))
    out.append(label(LEFT + 11 * CELL, 121, "VIA DELLE ROSE", 12))
    if shot > 1:
        out.append(f'<rect x="{LEFT + a * CELL}" y="70" width="{2 * CELL}" height="62" fill="none" stroke="{INK}" stroke-width="1.5" stroke-dasharray="3 3"/>')
        out.append(label(LEFT + (a + 1) * CELL, 146, "in tutte e due", 11, "#9a5200"))
    for k in range(shot):
        s, e, color = spans[k]
        out.append(frame(LEFT + s * CELL - 3, 3 + k * 2, (e - s + 1) * CELL + 6, 132 - k * 4, color, k + 1, dim=k < shot - 1))
    # where to go on
    x0, x1 = LEFT + a * CELL + 10, LEFT + (b + 1) * CELL - 10
    out.append(f'<path d="M{x0} 158H{x1}" stroke="{spans[shot - 1][2]}" stroke-width="4" stroke-linecap="round"/>')
    out.append(f'<path d="M{x1 - 8} 152L{x1} 158L{x1 - 8} 164" fill="none" stroke="{spans[shot - 1][2]}" stroke-width="4" stroke-linecap="round" stroke-linejoin="round"/>')
    return svg(172, "\n".join(out), "La striscia con la foto %d" % shot)


def whole_mobile():
    out = ['<rect x="0" y="50" width="360" height="16" fill="#b5d99c"/>',
           board(30, 6, 64, 46, "9A"), sheet(100, 8, 30, 42, "9A"),
           sheet(222, 8, 30, 42, "9B"), board(258, 6, 64, 46, "9B"),
           module(12, 72, 120), module(136, 72, 42), module(186, 72, 120), module(310, 72, 42),
           label(72, 232, "casellario 9A", 11), label(157, 232, "ala", 11), label(246, 232, "casellario 9B", 11), label(331, 232, "ala", 11),
           frame(4, 2, 352, 218, RED, 1)]
    return svg(238, "\n".join(out), "Tutto il mobile: due casellari e due ali, con i cartelli sopra")


def signs():
    streets = ("VIA DEI TIGLI", "VIA DELLE ROSE", "PIAZZA GRANDE", "CASCINA ALTA", "VICOLO STRETTO", "VIA NUOVA")
    out = [f'<rect x="4" y="4" width="172" height="150" rx="8" fill="#fbf0d2" stroke="{INK}" stroke-width="2"/>',
           f'<rect x="184" y="4" width="172" height="150" rx="8" fill="#fbf0d2" stroke="{INK}" stroke-width="2"/>',
           board(14, 40, 90, 66, "9A"), sheet(110, 28, 58, 90, "Itinerario 9A", streets),
           frame(9, 18, 163, 108, RED, 2),
           board(194, 40, 90, 66, "9A"), sheet(290, 28, 58, 90, "Itinerario 9A", streets),
           frame(189, 26, 100, 86, RED, 2), frame(286, 12, 66, 112, BLUE, 3),
           label(90, 145, "in una foto", 13), label(270, 145, "in due foto: meglio", 13, GREEN)]
    return svg(160, "\n".join(out), "Il cartello e l'itinerario: in una foto, o meglio in due")


def readable():
    blur = ''.join(label(x, 80, n, 15, weight=900) for x, n in ((180, "15"), (204, "17")))
    out = [f'<rect x="22" y="6" width="124" height="178" rx="18" fill="{INK}"/>',
           '<rect x="31" y="22" width="106" height="146" rx="6" fill="#fffdf2"/>',
           '<rect x="31" y="40" width="53" height="70" fill="#bfe6ff"/><rect x="84" y="40" width="53" height="70" fill="#bfe6ff"/>',
           f'<path d="M84 40V84M31 84H137" stroke="{INK}" stroke-width="2.5"/>',
           label(57, 76, "17", 30, weight=900), label(110, 76, "19", 30, weight=900),
           label(84, 102, "VIA DEI TIGLI", 11),
           f'<path d="M62 142 L44 124 M44 124 v9 M44 124 h9 M106 142 L124 124 M124 124 v9 M124 124 h-9" stroke="{GREEN}" stroke-width="4" stroke-linecap="round" fill="none"/>',
           label(84, 162, "allarga con due dita", 10.5, GREEN),
           # three photos: shaken, crooked, sharp
           f'<g opacity=".55" transform="translate(-2 0)">{blur}</g><g opacity=".55" transform="translate(3 2)">{blur}</g>',
           f'<rect x="166" y="54" width="56" height="40" rx="4" fill="none" stroke="{INK}" stroke-width="2"/>',
           f'<g transform="rotate(-14 270 74)"><rect x="244" y="62" width="52" height="24" fill="#bfe6ff" stroke="{INK}" stroke-width="2"/>{label(258, 79, "15", 13, weight=900)}{label(282, 79, "17", 13, weight=900)}</g>',
           f'<rect x="240" y="54" width="56" height="40" rx="4" fill="none" stroke="{INK}" stroke-width="2"/>',
           f'<rect x="314" y="62" width="40" height="24" fill="#bfe6ff" stroke="{INK}" stroke-width="2"/>',
           label(324, 79, "15", 13, weight=900), label(344, 79, "17", 13, weight=900),
           f'<rect x="306" y="54" width="52" height="40" rx="4" fill="none" stroke="{INK}" stroke-width="2"/>',
           f'<circle cx="194" cy="120" r="14" fill="{RED}" stroke="{INK}" stroke-width="2"/><path d="M188 114l12 12M200 114l-12 12" stroke="#fff" stroke-width="3.5" stroke-linecap="round"/>',
           f'<circle cx="268" cy="120" r="14" fill="{RED}" stroke="{INK}" stroke-width="2"/><path d="M262 114l12 12M274 114l-12 12" stroke="#fff" stroke-width="3.5" stroke-linecap="round"/>',
           f'<circle cx="332" cy="120" r="14" fill="{GREEN}" stroke="{INK}" stroke-width="2"/><path d="M325 120l5 5 9-10" stroke="#fff" stroke-width="3.5" stroke-linecap="round" stroke-linejoin="round" fill="none"/>',
           label(194, 152, "mossa", 13), label(268, 152, "storta", 13), label(332, 152, "chiara", 13, GREEN)]
    return svg(190, "\n".join(out), "Allarga la foto: deve leggersi bene, non mossa né storta")


def order():
    out = [module(14, 14, 236, rows=4, rowh=42), module(256, 14, 90, rows=4, rowh=42)]
    for r in range(4):
        y = 14 + 3 + r * 42 + 42 - 6
        op = "1" if r < 2 else ".35"
        out.append(f'<g opacity="{op}"><path d="M22 {y}H332" stroke="{GREEN}" stroke-width="5" stroke-linecap="round"/>'
                   f'<path d="M322 {y - 8}L334 {y}L322 {y + 8}" fill="none" stroke="{GREEN}" stroke-width="5" stroke-linecap="round" stroke-linejoin="round"/>'
                   f'<circle cx="8" cy="{y}" r="8" fill="{GREEN}" stroke="{INK}" stroke-width="2"/>{label(8, y + 4.5, str(r + 1), 11, "#fff")}</g>')
        if r < 3:
            out.append(f'<path d="M334 {y + 6}C320 {y + 30} 40 {y + 14} 22 {y + 36}" fill="none" stroke="{GREEN}" stroke-width="2.5" stroke-dasharray="5 5" opacity="{op}"/>')
    out.append(label(132, 200, "casellario", 12))
    out.append(label(301, 200, "ala", 12))
    return svg(208, "\n".join(out), "Fila 1 da sinistra a destra, casellario e ala, poi la fila 2")


def other_zone():
    out = ['<rect x="0" y="50" width="360" height="16" fill="#b5d99c"/>',
           '<g opacity=".45">', board(30, 6, 64, 46, "9A"), sheet(100, 8, 30, 42, "9A"), module(12, 72, 120), module(136, 72, 42), '</g>',
           f'<g transform="rotate(-12 95 140)"><rect x="40" y="118" width="110" height="40" rx="8" fill="#fff" stroke="{GREEN}" stroke-width="4"/>{label(95, 145, "FATTO ✓", 20, GREEN, weight=900)}</g>',
           sheet(222, 8, 30, 42, "9B"), board(258, 6, 64, 46, "9B"), module(186, 72, 120), module(310, 72, 42),
           frame(254, 2, 72, 54, RED, 1), frame(218, 4, 38, 50, BLUE, 2), frame(182, 66, 174, 152, GREEN, 3),
           label(250, 232, "cartello, itinerario, strisce", 12)]
    return svg(238, "\n".join(out), "Finita la 9A, la stessa cosa per la 9B")


def phone(x, w, inner):
    return f"""<rect x="{x}" y="6" width="{w}" height="214" rx="18" fill="{INK}"/>
<rect x="{x + 8}" y="20" width="{w - 16}" height="186" rx="6" fill="#fffdf2"/>
<rect x="{x + 8}" y="20" width="{w - 16}" height="20" rx="6" fill="#2c6db3"/>
{label(x + w / 2, 34, "Casellario Digitale", 11, "#fff")}
{inner}"""


def in_the_app():
    thumbs = []
    for k in range(6):
        tx, ty = 26 + (k % 3) * 44, 92 + (k // 3) * 44
        thumbs.append(f'<rect x="{tx}" y="{ty}" width="38" height="34" rx="3" fill="#dfe3e6" stroke="{INK}" stroke-width="1.5"/>')
        if k == 0:
            thumbs.append(f'<rect x="{tx + 4}" y="{ty + 8}" width="30" height="20" fill="#4b5560"/><rect x="{tx + 4}" y="{ty + 13}" width="30" height="3" fill="url(#tut-strip)"/><rect x="{tx + 4}" y="{ty + 22}" width="30" height="3" fill="url(#tut-strip)"/>')
        elif k == 1:
            thumbs.append(f'<rect x="{tx + 5}" y="{ty + 6}" width="28" height="22" fill="#fffdf2" stroke="#f2c230" stroke-width="2"/>{label(tx + 19, ty + 23, "9A", 11, "#c99a10", weight=900)}')
        elif k == 2:
            thumbs.append(f'<rect x="{tx + 10}" y="{ty + 3}" width="18" height="28" fill="#fff" stroke="{INK}" stroke-width="1"/><path d="M{tx + 13} {ty + 12}h12M{tx + 13} {ty + 17}h10M{tx + 13} {ty + 22}h12" stroke="#9a8f80" stroke-width="1.5"/>')
        else:
            thumbs.append(f'<rect x="{tx + 3}" y="{ty + 12}" width="32" height="12" fill="#bfe6ff" stroke="{INK}" stroke-width="1"/>')
        thumbs.append(f'<circle cx="{tx + 36}" cy="{ty + 2}" r="7" fill="{RED}" stroke="{INK}" stroke-width="1.5"/>{label(tx + 36, ty + 5.5, str(k + 1), 9, "#fff")}')
    left = phone(14, 156, f"""<rect x="28" y="50" width="128" height="30" rx="8" fill="#2c6db3" stroke="{INK}" stroke-width="1.5"/>
{label(92, 69, "Carica e leggi le foto", 10.5, "#fff")}
{''.join(thumbs)}
{label(92, 196, "in ordine di scatto", 10.5, RED)}""")
    right = phone(190, 156, f"""<rect x="202" y="48" width="132" height="58" rx="6" fill="#e6eef8" stroke="#2c6db3" stroke-width="2"/>
{label(268, 64, "Il cartello: 9A", 11)}
<rect x="236" y="74" width="64" height="24" rx="12" fill="{GREEN}" stroke="{INK}" stroke-width="1.5"/>{label(268, 90, "Va bene", 11, "#fff")}
{label(206, 126, "VIA DEI TIGLI:", 10.5, anchor="start")}
<rect x="236" y="132" width="20" height="16" rx="3" fill="#ffe066"/>
{label(206, 144, "1, 3,", 10.5, anchor="start", weight=400)}{label(246, 144, "5?", 10.5)}{label(258, 144, ", 7, 9", 10.5, anchor="start", weight=400)}
<rect x="204" y="164" width="128" height="30" rx="15" fill="{GREEN}" stroke="{INK}" stroke-width="1.5"/>{label(268, 184, "Aggiungi al giro", 11, "#fff")}""")
    return svg(226, left + "\n" + right, "Nel Casellario Digitale: scegli le foto, conferma il cartello, controlla e aggiungi al giro")


def centre_pic():
    """The casellari of the zones go to the centre; the team leader's correction comes back to the postman."""
    out = [f'<rect x="230" y="30" width="120" height="120" rx="8" fill="#e6eef8" stroke="{INK}" stroke-width="3"/>',
           label(290, 60, "IL CENTRO", 13, weight=900),
           f'<path d="M250 80h80M250 100h80M250 120h60" stroke="#9fb6d4" stroke-width="6" stroke-linecap="round"/>']
    for k, (zone, colour) in enumerate([("Zona 9", "#ffe37a"), ("Zona 12", "#a6e28a"), ("Zona 15", "#8fd3ff")]):
        y = 28 + k * 46
        out += [f'<rect x="24" y="{y}" width="110" height="34" rx="5" fill="{colour}" stroke="{INK}" stroke-width="2.5"/>',
                label(79, y + 22, zone, 12),
                f'<path d="M140 {y + 17} L222 {60 + k * 30}" stroke="{INK}" stroke-width="2.5"/>']
    out.append(f'<path d="M300 150 L340 108 L350 118 L310 160 L296 164 Z" fill="#ffd23f" stroke="{INK}" stroke-width="2.5" stroke-linejoin="round"/>')
    return svg(176, "\n".join(out), "Le zone mandano il loro casellario al centro; il caposquadra corregge e la correzione torna al postino")


def the_end():
    out = [f'<use href="#tut-postino" x="26" y="14" width="120" height="156"/>',
           f'<rect x="170" y="26" width="164" height="128" rx="6" fill="#fffef6" stroke="{INK}" stroke-width="3" transform="rotate(4 252 90)"/>',
           f'<g transform="rotate(4 252 90)">{label(182, 54, "VIA DEI TIGLI: 1..15", 12, anchor="start")}'
           f'{label(182, 78, "VIA DELLE ROSE: 2..12", 12, anchor="start")}{label(182, 102, "CASCINA ALTA", 12, anchor="start")}'
           f'<path d="M180 116h120M180 136h90" stroke="#c9b27e" stroke-width="2"/></g>',
           f'<path d="M300 150 L340 108 L350 118 L310 160 L296 164 Z" fill="#ffd23f" stroke="{INK}" stroke-width="2.5" stroke-linejoin="round"/>',
           '<circle cx="160" cy="20" r="4" fill="#ff8a8a"/><circle cx="20" cy="40" r="5" fill="#8fd3ff"/><circle cx="150" cy="160" r="4" fill="#a6e28a"/><circle cx="345" cy="30" r="5" fill="#ffe37a"/>']
    return svg(176, "\n".join(out), "Il postino saluta: senza foto si scrive a mano, con «Come si scrive»")


# ---------------------------------------------------------------- after the photos: the marks on the strips
def mini_strip(x, y, street, numbers, colour, w=40, marks=None):
    """A short strip (numbers above, the street under them). marks: {index: 'under' | 'star'}."""
    marks = marks or {}
    n = len(numbers)
    out = [f'<rect x="{x}" y="{y}" width="{w * n}" height="56" fill="{colour}" stroke="{INK}" stroke-width="3"/>',
           f'<path d="M{x} {y + 32}H{x + w * n}" stroke="{INK}" stroke-width="2"/>']
    for k, num in enumerate(numbers):
        cx = x + k * w
        if k:
            out.append(f'<path d="M{cx} {y}V{y + 32}" stroke="{INK}" stroke-width="1.6"/>')
        out.append(label(cx + w / 2 - (5 if marks.get(k) == 'star' else 0), y + 23, str(num), 14 if len(str(num)) < 4 else 9, weight=900))
        if marks.get(k) == 'under':
            out.append(f'<path d="M{cx + 5} {y + 28}H{cx + w - 5}" stroke="{INK}" stroke-width="4"/>')
        if marks.get(k) == 'star':
            out.append(star(cx + w - 8, y + 8, 6.5))
    out.append(label(x + w * n / 2, y + 50, street, 11))
    return "\n".join(out)


def star(cx, cy, r):
    import math
    pts = []
    for k in range(10):
        a = -math.pi / 2 + k * math.pi / 5
        rad = r if k % 2 == 0 else r * 0.45
        pts.append(f"{cx + rad * math.cos(a):.1f},{cy + rad * math.sin(a):.1f}")
    return f'<polygon points="{" ".join(pts)}" fill="#aa00ff" stroke="#fff" stroke-width="1.6" stroke-linejoin="round"/>'


def colleague():
    out = [mini_strip(20, 30, "VIA DEI TIGLI", (1, 3, 5, 7, 9, 11, 13), "#bfe6ff", marks={3: "under"}),
           f'<path d="M160 112 C160 130 150 140 132 146" fill="none" stroke="{RED}" stroke-width="3" stroke-linecap="round"/>',
           f'<rect x="150" y="96" width="200" height="30" rx="15" fill="#fff" stroke="{INK}" stroke-width="1.5"/>',
           label(250, 116, "👥 Lo consegna un collega", 11.5),
           label(180, 166, "il 7 lo porta un collega: riga spessa sotto il numero", 11, "#9a5200")]
    return svg(180, "\n".join(out), "Una striscia con il 7 sottolineato: lo consegna un collega")


def linked():
    out = [mini_strip(14, 22, "VIA DEI TIGLI", (1, 3, 5, 7), "#bfe6ff", marks={2: "star"}),
           mini_strip(196, 22, "BAR DEL PONTE", ("BAR", ), "#c9f0b4", w=80, marks={0: "star"}),
           f'<path d="M108 82 C130 122 220 122 236 82" fill="none" stroke="#aa00ff" stroke-width="2.5" stroke-dasharray="5 4"/>',
           label(172, 136, "stessa stella: la posta del 5 la porti al bar", 11, "#6a00a0"),
           f'<rect x="60" y="150" width="40" height="20" fill="#bfe6ff" stroke="#999" stroke-dasharray="3 3"/>{star(80, 160, 7)}',
           f'<rect x="110" y="150" width="80" height="20" fill="#c9f0b4" stroke="#999" stroke-dasharray="3 3"/>{star(150, 160, 7)}',
           label(200, 166, "o da ritagliare, su carta adesiva", 10.5, INK, anchor="start", weight=400)]
    return svg(182, "\n".join(out), "Il 5 di via dei Tigli e il bar hanno la stessa stella; sotto, gli adesivi da ritagliare")


def anomalies():
    nums = ["1", "3", "5", "9", "7", "11"]
    out = [f'<rect x="20" y="20" width="320" height="34" rx="8" fill="#fff" stroke="{INK}" stroke-width="2"/>',
           label(180, 43, "🔎 Controllo anomalie", 14)]
    for k, n in enumerate(nums):
        x = 40 + k * 48
        if n == "9":
            out.append(f'<rect x="{x - 4}" y="78" width="40" height="34" rx="6" fill="#ffd54f" stroke="#e8a317" stroke-width="3"/>')
        out.append(label(x + 16, 102, n + ("," if k < len(nums) - 1 else ""), 18, weight=900))
    out.append(label(180, 140, "VIA DEI TIGLI · i dispari in salita", 12))
    out.append(label(180, 162, "⚠️ il 9 è fuori posto: sta tra il 5 e il 7", 12, "#9a5200"))
    return svg(178, "\n".join(out), "Il controllo anomalie mostra in giallo il 9 fuori posto in 1, 3, 5, 9, 7, 11")


def hold():
    out = [phone(20, 150, f"""<rect x="42" y="70" width="106" height="30" rx="8" fill="#2c6db3" stroke="{INK}" stroke-width="1.5"/>
{label(95, 89, "📄 PDF", 11, "#fff")}
<circle cx="112" cy="96" r="16" fill="none" stroke="{RED}" stroke-width="2.5" stroke-dasharray="4 3"/>
<path d="M110 100 l0 -6 q0 -5 5 -5 q5 0 5 5 l0 14 q8 -3 10 3 l-4 22 h-20 l-8 -18 q-2 -6 4 -6 z" fill="#f3c9a4" stroke="{INK}" stroke-width="1.5"/>
{label(95, 178, "tieni premuto…", 11, RED)}"""),
           f'<rect x="190" y="40" width="156" height="120" rx="10" fill="#fff" stroke="{INK}" stroke-width="2"/>',
           label(268, 62, "❓ Che cos'è", 12),
           label(200, 86, "Il PDF da stampare:", 10.5, anchor="start", weight=400),
           label(200, 104, "a che serve, come", 10.5, anchor="start", weight=400),
           label(200, 122, "funziona…", 10.5, anchor="start", weight=400),
           f'<rect x="236" y="132" width="64" height="20" rx="10" fill="{GREEN}"/>{label(268, 146, "Ho capito", 10, "#fff")}']
    return svg(226, "\n".join(out), "Tieni premuto un tasto: si apre la finestrina che lo spiega")


def dictation():
    out = [phone(20, 150, f"""<rect x="36" y="56" width="118" height="44" rx="8" fill="#fffaf0" stroke="{INK}" stroke-width="1.5"/>
{label(95, 74, "«via Rossi 1 3 5,", 10, INK, weight=400)}
{label(95, 90, "41 due caselle»", 10, INK, weight=400)}
<rect x="52" y="112" width="86" height="30" rx="15" fill="{RED}"/>{label(95, 132, "🎤 Ascolta", 11, "#fff")}
{label(95, 178, "🤫 in silenzio", 11, RED)}"""),
           mini_strip(186, 40, "VIA ROSSI", (1, 3, 5), "#bfe6ff", w=36),
           f'<rect x="294" y="40" width="72" height="56" fill="#bfe6ff" stroke="{INK}" stroke-width="3"/>',
           f'<path d="M294 72H366" stroke="{INK}" stroke-width="2"/>',
           label(330, 63, "41", 14, weight=900),
           label(276, 128, "la striscia cresce mentre parli", 11, "#9a5200"),
           label(276, 150, "«no», «anzi», «cancella»", 10.5, INK, weight=400),
           label(276, 166, "sbrogliano le impappinature", 10.5, INK, weight=400)]
    return svg(220, "\n".join(out), "Si detta il giro dal telefono: la striscia si costruisce mentre si parla")


# ---------------------------------------------------------------- the pages: drawing + what the postman says
PAGES = [
    (whole_mobile(), "1 · Tutto il mobile",
     # the course is the company's (only in the preview): the tutorial names it once, and never says how it is made
     "<span class=\"solo-anteprima\">Se hai fatto il corso di formazione sei già a metà dell'opera; se hai dimenticato "
     "qualcosa, qui trovi le risposte che cerchi. </span>"
     "Ti faccio vedere come il Casellario Digitale scrive il casellario dalle tue foto. <b>Prima foto: tutto il mobile</b>, da un po' "
     "lontano: i casellari e le ali di tutte e due le sottozone. Non dimenticarla."),
    (signs(), "2 · Il cartello e l'itinerario",
     "Poi <b>una sottozona alla volta</b>. Per primi il <b>cartello</b> con il nome (qui la 9A) e l'<b>itinerario</b>, il "
     "foglio con l'elenco delle vie. Meglio in due foto: prima il cartello, poi l'itinerario. Il cartello nuovo, se ti "
     "serve, lo stampa l'app: sotto il nome della sottozona apri <b>«🪧 Il cartello sopra il casellario»</b>. "
     "Se la tua è la <b>zona baricentrica</b>, che si divide tra le altre quando manca un collega, in alto apri "
     "<b>«⚖️ Zona baricentrica»</b>: ogni pezzo prende il colore della zona che lo fa."),
    (readable(), "3 · Si legge bene?",
     "Allarga la foto con due dita: scritte e numeri devono restare <b>chiari</b>. Mossa, storta o con un riflesso? Rifalla subito."),
    (strip_page(1), "4 · Le strisce: la prima foto",
     "Ora le strisce, <b>da vicino</b> (15-20 caselle per foto). La prima foto della fila <b>comincia dalla prima casella</b> a sinistra."),
    (strip_page(2), "5 · La seconda foto",
     "La seconda <b>riparte un po' prima</b> di dove è finita la prima: 2 o 3 caselle già fotografate. Così non si perde niente."),
    (strip_page(3), "6 · La terza foto",
     "E così via: la via <b>continua</b> da una foto all'altra, poi ne comincia un'altra. Le caselle che si vedono in due foto "
     "Il Casellario Digitale le scrive <b>una volta sola</b>."),
    (order(), "7 · Fila dopo fila",
     "Dall'inizio alla fine del casellario: la <b>fila 1 da sinistra a destra</b>, casellario e ala, poi la fila 2, e così via fino "
     "all'ultima."),
    (other_zone(), "8 · L'altra sottozona",
     "Finita la 9A? <b>La stessa cosa per la 9B</b>: il suo cartello, il suo itinerario, poi le sue strisce in ordine."),
    (in_the_app(), "9 · Nel Casellario Digitale",
     "Tocca <b>«📷 Carica e leggi le foto delle strisce»</b> e scegli le foto <b>nell'ordine in cui le hai scattate</b>. "
     "Conferma il cartello (spunta «tutto il mobile» e l'itinerario), poi <b>«📚 Leggi tutte le foto»</b>. Controlla i «?» "
     "e premi <b>«Aggiungi al giro»</b>. Sopra il giro, <b>«🔠 Tastiera in MAIUSCOLO»</b> passa al minuscolo, se ti serve."),
    (colleague(), "10 · Lo consegna un collega",
     "Una casella la porta <b>un collega</b> di un'altra linea? Toccala nella striscia e premi <b>«👥 Lo consegna un "
     "collega»</b>: sotto il numero compare una <b>riga spessa</b>, anche nella stampa. Così chi smista lo vede subito. "
     "Premi di nuovo per toglierla. Nella stessa scheda ci sono le <b>alette</b>, come nel casellario vero: "
     "<b>«🟥 Aletta rossa»</b> per un'attività o un pericolo (un cane, una cassetta da vuotare), <b>«🟦 Aletta blu»</b> "
     "per qualcosa da guardare (posta da inoltrare, una ditta chiusa)."),
    (linked(), "11 · I simbolini",
     "La posta di una casella la porti <b>in un altro posto</b>, anche in un'altra via? Per esempio i padroni di un bar: "
     "a casa loro no, la porti al bar. Tocca la casella, premi <b>«🔗 Lega a un'altra casella»</b> e poi tocca l'altra: "
     "tutte e due prendono <b>lo stesso simbolino</b> (stella, cerchio, luna…), di un colore che si vede bene. "
     "In «Stampa» scegli se averli <b>dentro le strisce</b> o <b>a parte, su carta adesiva</b>, da attaccare e staccare "
     "quando qualcuno cambia casa. Nella stessa casella scrivi anche <b>chi abita</b> a quel civico (nome e cognome), se "
     "c'è il citofono e <b>se funziona</b>, se c'è la cassetta, e aggiungi le <b>foto</b> di citofono e cassette: restano "
     "<b>solo sul tuo telefono</b>."),
    (anomalies(), "12 · Controllo anomalie",
     "Hai finito il giro? Premi <b>«🔎 Controllo anomalie»</b>: guarda l'ordine dei civici in ogni via e piazza e ti "
     "mostra <b>in giallo</b> quelli fuori posto, come il 9 in «1, 3, 5, 9, 7», e quelli <b>ripetuti</b>. <b>Non cambia niente</b>: se il "
     "disordine è voluto lo lasci, se no lo correggi tu. Restano caselle libere alla fine? <b>«➕ Completa il casellario»</b> "
     "ti mostra le caselle con due civici da dividere."),
    (dictation(), "13 · Il dettato",
     "🤫 <b>Prima un patto: si detta in silenzio</b>, non tra colleghi che scherzano o discutono, se no il Casellario Digitale scrive "
     "anche le loro battute. Poi premi <b>«🎤 Detta il giro»</b> e dì la via e i civici: «via Rossi 1 3 5, 41 due caselle "
     "collega». Se il giro c'è già, scegli se <b>continuare dalla fine</b>, <b>aggiungere da un punto</b> o <b>cambiare "
     "una casella</b>. Niente cambia finché non premi «✔ Fatto». Tutte le frasi sono nel tutorial del dettato."),
    (hold(), "14 · Tieni premuto",
     "Non sai a che serve un tasto o una casella? <b>Tienilo premuto</b>: si apre una finestrina che ti dice che cos'è, "
     "a che serve e come funziona."),
    (centre_pic(), "15 · Il centro",
     "Il casellario è pronto da stampare? In «Altro» c'è <b>«🏢 Il centro»</b>: con il codice che ti dà il direttore o il "
     "caposquadra entri nel centro e premi <b>«📤 Manda al centro»</b>. I capi vedono chi l'ha mandato e chi no, e ti "
     "<b>chiedono</b> le modifiche con un messaggio: <b>decidi tu</b>, perché la zona la conosci tu. Se ti aiutano "
     "correggendo, guardi che cosa cambia e scegli se prenderlo. Sei appena arrivato in una zona? «Prendi questa zona»."),
    (the_end(), "16 · Fatto",
     "Ora hai il giro: controllalo e stampa le strisce. <b>Parti da zero, senza foto?</b> In «Altro» c'è <b>«Come si scrive»</b>: "
     "ti spiega come scrivere il giro a mano. Dopo ogni aggiornamento, in alto, <b>«🆕 Novità»</b> ti dice che cosa "
     "c'è di nuovo. E <b>mettilo nella Home</b> del telefono: si apre come un'app, con la sua icona. Le <b>condizioni "
     "d'uso</b> e l'informativa sulla privacy sono in «Altro»: le accetti una volta sola, con la spunta."),
]


# The real button each page talks about (World Rule «Il tutorial tiene la persona con sé», 30 November 2026):
# while that page is open the app is dimmed and only this button is lit, with the window next to it.
TARGETS = {
    9: '.photo-btn',
    10: '.colleague-btn',
    11: '.cell.top',
    12: '.anomalies-btn',
    13: '.voice-btn',
    14: '.cell.top',
    15: '.menu:not(.print-menu) > summary',
    16: '.menu:not(.print-menu) > summary',
}


# The version in which each page was born or last changed (World Rule «Ogni app ha il suo tutorial»): after an update
# the button «Tutorial» says how many pages are new, and from there only those are shown. The tutorial as it was in
# v0.52.0 is the start; a page that changes gets the version of the change.
VERSIONS = {
    2: '0.63.0',    # the sign over the frame (0.59.0), the split zone
    9: '0.64.0',    # the keyboard in capitals or not
    10: '0.58.0',   # the tabs (alette)
    11: '0.63.0',   # who lives at the number (0.55.0), the photos and whether the entry-phone works
    15: '0.54.0',   # the centre
}
BASE_VERSION = '0.52.0'


def dialog():
    pages = []
    for k, (pic, title, say) in enumerate(PAGES):
        target = TARGETS.get(k + 1)
        lit = f' data-tasto="{target}"' if target else ''
        lit += f' data-v="{VERSIONS.get(k + 1, BASE_VERSION)}"'
        extra = ('\n      <p class="tut-more"><button type="button" id="tut-help">📝 Come si scrive</button>'
                 ' <button type="button" id="tut-home" class="home-btn">📲 Metti l\'app nella Home</button></p>'
                 if k == len(PAGES) - 1 else '')
        if title.endswith("Il dettato"):
            extra = '\n      <p class="tut-more"><button type="button" id="tut-voice">🎤 Il tutorial del dettato</button></p>'
        pages.append(f"""    <section class="tut-page"{lit}{' hidden' if k else ''}>
      {pic}
      <div class="tut-say"><svg viewBox="0 0 100 130" aria-hidden="true"><use href="#tut-postino"/></svg>
        <p class="tut-bubble"><b class="tut-title">{title}</b>{say}</p></div>{extra}
    </section>""")
    return f"""<!-- tutorial:start (written by tools/tutorial.py: change it there) -->
<dialog id="dlg-tutorial" class="tutorial" aria-label="Tutorial: il casellario dalle foto">
  <div class="tut-spot" id="tut-spot" hidden></div>
  <div class="tut">
    {defs()}
    <p class="tut-head"><span>Casellario Digitale · il casellario dalle foto</span><span class="small" id="tut-count"></span></p>
    <div class="tut-pages" id="tut-pages">
{chr(10).join(pages)}
    </div>
    <div class="tut-foot">
      <button type="button" class="tut-skip" id="tut-skip">Esci</button>
      <span class="tut-gap"></span>
      <button type="button" class="tut-back" id="tut-back">◀ Indietro</button>
      <button type="button" class="tut-next" id="tut-next">Avanti ▶</button>
    </div>
  </div>
</dialog>
<!-- tutorial:end -->"""


def main():
    html = PAGE.read_text(encoding="utf-8")
    new = dialog()
    if "<!-- tutorial:start" in html:
        html = re.sub(r"<!-- tutorial:start.*?<!-- tutorial:end -->", lambda m: new, html, flags=re.S)
    else:
        html = re.sub(r'<dialog id="dlg-guida-foto".*?</dialog>', lambda m: new, html, flags=re.S)
    PAGE.write_text(html, encoding="utf-8")
    print("Tutorial scritto in app/index.src.html (%d pagine)" % len(PAGES))


if __name__ == "__main__":
    main()
