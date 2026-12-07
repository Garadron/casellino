# © 2026 Emmanuel Surace (Garadron). Uso gratuito non commerciale: vedi LICENSE e LICENZA.md.
"""Builds the program from app/:

- Casellino.html: one single file with the page, the style and the scripts inside. It works
  offline, opened with a double click, sent by e-mail or copied on a USB stick.
- sito/: the same page as index.html plus the files a phone needs to install it as an app
  (manifest, icons, offline support). This folder is what goes online, and into the app for the stores. Here the
  scripts are files of their own (sito/src/), not inside the page: the browser keeps them already translated between
  one opening and the next, which a script inside the page cannot do (on a slow phone it halves the opening, collaudo
  of 7 December 2026).

The version shown in the program comes from the first "## v..." line of CHANGELOG.md.
Run it after every change in app/:   python tools/build.py
The yellow-and-blue preview (private, in «Proposta per l'azienda/Anteprima/»):   python tools/build.py --anteprima
"""
import re
import shutil
import sys
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent
APP = ROOT / "app"
SITE = ROOT / "sito"


def read(rel):
    return (APP / rel).read_text(encoding="utf-8")


def version():
    m = re.search(r"^## v(\d+\.\d+\.\d+)", (ROOT / "CHANGELOG.md").read_text(encoding="utf-8"), re.M)
    return m.group(1) if m else "0.0.0"


def page(ver, inline_scripts=True):
    html = read("index.src.html")

    def inline_css(m):
        return "<style>\n" + read(m.group(1)) + "</style>"

    def inline_js(m):
        code = read(m.group(1))
        if "</script" in code.lower():
            sys.exit(f"{m.group(1)} contiene '</script': non si può mettere dentro la pagina")
        return "<script>\n" + code + "</script>"

    html = re.sub(r'<link rel="stylesheet" href="([^"]+)">', inline_css, html)
    if inline_scripts:
        html = re.sub(r'<script src="([^"]+)"></script>', inline_js, html)
    else:   # the site: the scripts stay files, with the version in their address so a new one is never taken from an old copy
        html = re.sub(r'<script src="(src/[^"]+)"></script>', lambda m: '<script src="%s?v=%s"></script>' % (m.group(1), ver), html)
        return html.replace("__VERSIONE__", ver)
    if 'src="src/' in html or 'href="src/' in html:
        sys.exit("È rimasto un file non incluso nella pagina")
    if re.search(r"[\x00-\x08\x0b\x0c\x0e-\x1f]", html):
        sys.exit("Nella pagina c'è un carattere di controllo (forse una barra rovesciata persa)")
    return html.replace("__VERSIONE__", ver)


def inline_icons(html):
    """The single file has no icon files next to it: the icons go inside it."""
    import base64

    def data(name):
        return "data:image/png;base64," + base64.b64encode((APP / "icons" / name).read_bytes()).decode()

    html = html.replace('<link rel="manifest" href="manifest.webmanifest">\n', '')  # it would only give an error from a file
    html = html.replace('href="favicon-64.png"', 'href="' + data("favicon-64.png") + '"')
    return html.replace('href="apple-touch-icon.png"', 'href="' + data("apple-touch-icon.png") + '"')


def build():
    ver = version()
    html = page(ver)
    single = ROOT / "Casellino.html"
    single.write_text(inline_icons(html), encoding="utf-8", newline="\n")
    if SITE.exists():
        shutil.rmtree(SITE)
    SITE.mkdir()
    site_html = page(ver, inline_scripts=False)
    (SITE / "index.html").write_text(site_html, encoding="utf-8", newline="\n")
    scripts = re.findall(r'<script src="(src/[^"?]+)\?v=', site_html)
    (SITE / "src").mkdir()
    for rel in scripts:
        (SITE / rel).write_text(read(rel).replace("__VERSIONE__", ver), encoding="utf-8", newline="\n")
    (SITE / "manifest.webmanifest").write_text(read("manifest.webmanifest"), encoding="utf-8", newline="\n")
    (SITE / "privacy.html").write_text(read("privacy.html"), encoding="utf-8", newline="\n")   # opens also without the app
    (SITE / "condizioni.html").write_text(read("condizioni.html"), encoding="utf-8", newline="\n")
    sw = read("sw.js").replace("__VERSIONE__", ver)
    sw = sw.replace("const FILES = [", "const FILES = [" + "".join("'./%s?v=%s', " % (rel, ver) for rel in scripts), 1)
    (SITE / "sw.js").write_text(sw, encoding="utf-8", newline="\n")
    for icon in list((APP / "icons").glob("*.png")) + list((APP / "icons").glob("*.ico")):
        shutil.copy(icon, SITE / icon.name)
    (SITE / ".nojekyll").write_text("", encoding="utf-8")
    print(f"Versione {ver}: creati {single.name} ({single.stat().st_size // 1024} KB) e la cartella sito/ "
          f"({len(list(SITE.iterdir()))} file)")


def preview():
    """A preview of the yellow-and-blue colours, in one file in «Proposta per l'azienda/Anteprima/» (private, never on GitHub: it carries what belongs to
    the company it is shown to). From that folder, when they are there: testo.txt (the note on top), logo-azienda.svg
    (the logo, cleaned: only shapes and colours), termini.txt (their words, "ours = theirs", one pair a line),
    esempio.txt (the example of the preview: the zone where the program was born, Garadron, 3 December 2026).
    The program does not change."""
    import json
    out_dir = ROOT / "Proposta per l'azienda" / "Anteprima"
    out_dir.mkdir(parents=True, exist_ok=True)

    def read(name):
        f = out_dir / name
        return f.read_text(encoding="utf-8").strip() if f.exists() else ""

    words = [[w.strip() for w in line.split("=", 1)] for line in read("termini.txt").splitlines()
             if "=" in line and not line.lstrip().startswith("#")]
    data = {"testo": read("testo.txt") or "Anteprima: Casellario Digitale in giallo e blu.", "logo": read("logo-azienda.svg"),
            "termini": [w for w in words if re.fullmatch(r"[a-zà-ù0-9]+( [a-zà-ù0-9]+)*", w[0]) and w[1]],
            "esempio": read("esempio.txt")}
    head = ("<head>\n<script>window.CASELLINO_ANTEPRIMA = " + json.dumps(data, ensure_ascii=False).replace("</", "<\\/") + ";\n"
            "(function () { var t = ''; try { t = localStorage.getItem('casellino.tema') || ''; } catch (e) {}\n"
            "  if (t !== 'light' && t !== 'dark') t = window.matchMedia && matchMedia('(pointer: coarse)').matches ? '' : 'light';\n"
            "  if (t) document.documentElement.setAttribute('data-theme', t); })();</script>\n"
            '<link rel="preconnect" href="https://fonts.googleapis.com">\n'
            '<link href="https://fonts.googleapis.com/css2?family=Inter:wght@400;600;700&display=swap" rel="stylesheet">')
    html = inline_icons(page(version()))
    html = html.replace('<html lang="it">', '<html lang="it" data-palette="gialloblu" data-anteprima>', 1)
    html = html.replace("<head>", head, 1)
    html = re.sub(r'<meta name="theme-color" content="[^"]*">',
                  '<meta name="theme-color" content="#eedc00" media="(prefers-color-scheme: light)">\n'
                  '<meta name="theme-color" content="#00297a" media="(prefers-color-scheme: dark)">', html, count=1)
    target = out_dir / "Casellino anteprima.html"
    target.write_text(html, encoding="utf-8", newline="\n")
    print(f"Anteprima giallo e blu: {target} ({target.stat().st_size // 1024} KB, logo: {'sì' if data['logo'] else 'no'}, "
          f"parole: {len(data['termini'])})")


if __name__ == "__main__":
    if "--anteprima" in sys.argv:
        preview()
    else:
        build()
