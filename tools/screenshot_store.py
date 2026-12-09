# © 2026 Emmanuel Surace (Garadron). Uso gratuito non commerciale: vedi LICENSE e LICENZA.md.
"""The phone screenshots for the store pages, day and night, from the real app (Casellino.html, the example, an
account made up only on the device): Google Play (800x1560, at most twice as tall as wide) and App Store 6.9" (1290x2796).

    python tools/screenshot_store.py   (after python tools/build.py)
"""
import base64
import json
import sys
import time
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent
sys.path.insert(0, str(ROOT / "Proposta per l'azienda" / "Strumenti"))
OUT = ROOT / "docs" / "store" / "screenshot"
PAGE = (ROOT / "Casellino.html").as_uri()
SIZES = {"play": (400, 780, 2), "apple": (430, 932, 3)}
SEED = ("localStorage.setItem('casellino.tutorial','99.0.0');localStorage.setItem('casellino.novita','99.0.0');"
        "localStorage.setItem('casellino.account', JSON.stringify({token:'x', utente:'mario.rossi'}));"
        "localStorage.setItem('casellino.condizioni', JSON.stringify({'mario.rossi':'2026-11-28'}));"
        "window.CASELLINO_API='http://127.0.0.1:9';")
PREP = r"""(function(){
  var ta=document.querySelector('textarea.route-text'), v=ta.value.split('\n');
  for (var i=0;i<v.length;i++){ if (/^VIA DEI TIGLI: 1\.\.15/.test(v[i])) { v[i]=v[i].replace('1..15','1, 3!, 5+, 7..15'); break; } }
  ta.value=v.join('\n'); ta.dispatchEvent(new Event('input',{bubbles:true}));
  document.querySelectorAll('.toast').forEach(function(t){t.remove()}); return true; })()"""
SHOTS = [
    ("1-strisce", "document.querySelector('.strip-wrap').scrollIntoView({block:'start'}); window.scrollBy(0,-110); true"),
    ("2-giro", "document.documentElement.style.scrollBehavior='auto'; var t=document.querySelector('textarea.route-text'); window.scrollTo(0, t.getBoundingClientRect().top + window.scrollY - 200); true"),
    ("3-casella", "document.documentElement.style.scrollBehavior='auto'; document.querySelector('.cell.top.tab-r').click(); setTimeout(function(){var c=document.getElementById('selection-card'); window.scrollTo(0, c.getBoundingClientRect().top + window.scrollY - 70);},400); true"),
    ("4-cartello", "var d=document.querySelector('.sign-box'); d.open=true; d.scrollIntoView({block:'start'}); window.scrollBy(0,-80); true"),
]


def main():
    from fai_corso import Edge
    OUT.mkdir(parents=True, exist_ok=True)
    port = 9701
    for store, (w, h, dpr) in SIZES.items():
        for theme in ("light", "dark"):
            e = Edge(port, w, h, True)
            port += 1
            try:
                e.cdp('Emulation.setDeviceMetricsOverride', width=w, height=h, deviceScaleFactor=dpr, mobile=True)
                e.cdp('Page.addScriptToEvaluateOnNewDocument', source=SEED + "localStorage.setItem('casellino.tema','%s');" % theme)
                for name, js in SHOTS:
                    e.cdp('Page.navigate', url='about:blank'); time.sleep(0.3)
                    e.cdp('Page.navigate', url=PAGE + '?s=' + name + '#esempio'); time.sleep(3)
                    e.js(PREP); time.sleep(1); e.js(js); time.sleep(2)
                    e.js("document.querySelectorAll('.toast').forEach(function(t){t.remove()}); true")
                    e.shot(OUT / ('%s-%s-%s.png' % (store, theme == 'light' and 'giorno' or 'notte', name)))
            finally:
                e.close()
    print('Screenshot pronti:', len(list(OUT.glob('*.png'))))


if __name__ == '__main__':
    main()
