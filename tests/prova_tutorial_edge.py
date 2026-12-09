# © 2026 Emmanuel Surace (Garadron). Uso gratuito non commerciale: vedi LICENSE e LICENZA.md.
"""The tutorial in a real browser (Edge, headless), on a phone and on a computer (World Rule «Il tutorial tiene la
persona con sé», 30 November 2026): the app behind is dimmed and cannot be touched, the button each page talks
about is lit, the window is always whole on the screen and never covers that button, Esc closes it.
The simulated browser of the other tests has no layout, so this is checked here.

Needs Microsoft Edge and `pip install websocket-client`.  Run:  python tests/prova_tutorial_edge.py
Optional: a folder as first argument to keep a screenshot of every lit page.
"""
import base64
import json
import os
import pathlib
import socket
import shutil
import subprocess
import sys
import tempfile
import time
import urllib.request

import websocket

ROOT = pathlib.Path(__file__).resolve().parent.parent
EDGE = next(p for p in (r'C:\Program Files (x86)\Microsoft\Edge\Application\msedge.exe',
                        r'C:\Program Files\Microsoft\Edge\Application\msedge.exe') if os.path.exists(p))
SEED = """localStorage.setItem('casellino.tutorial', '99.0.0'); localStorage.setItem('casellino.novita', '99.0.0');
localStorage.setItem('casellino.account', JSON.stringify({token: 'gettone-di-prova-lungo-abbastanza', utente: 'mario'}));
localStorage.setItem('casellino.condizioni', JSON.stringify({mario: '2026-11-28'}));
window.CASELLINO_API = 'http://127.0.0.1:9'; window.__errs = [];
window.addEventListener('error', function (e) { window.__errs.push(e.message); });"""

CHECK = r"""(function () {
  var dlg = document.getElementById('dlg-tutorial'), page = [...dlg.querySelectorAll('.tut-page')].find(p => !p.hidden);
  var card = dlg.querySelector('.tut').getBoundingClientRect(), vw = document.documentElement.clientWidth, vh = innerHeight;
  var out = {count: document.getElementById('tut-count').textContent, open: dlg.open, lit: dlg.classList.contains('spot'),
    whole: card.left >= 0 && card.top >= 0 && card.right <= vw + 0.5 && card.bottom <= vh + 0.5, sel: page.dataset.tasto || ''};
  var r = null;
  if (out.sel) {
    var el = [...document.querySelectorAll(out.sel)].find(e => e.getBoundingClientRect().width > 0 && !e.closest('dialog'));
    if (el) r = el.getBoundingClientRect();
  }
  out.found = !!r;
  if (r) {
    var s = document.getElementById('tut-spot').getBoundingClientRect();
    out.ring = s.left <= r.left && s.top <= r.top && s.right >= r.right && s.bottom >= r.bottom;
    out.covers = !(card.right <= r.left || card.left >= r.right || card.bottom <= r.top || card.top >= r.bottom);
    out.onScreen = r.top >= 0 && r.bottom <= vh;
    // the app cannot be touched: what is under the middle of the lit button is the tutorial, not the button
    var hit = document.elementFromPoint(r.left + r.width / 2, r.top + r.height / 2);
    out.blocked = !!(hit && hit.closest('#dlg-tutorial'));
  }
  return JSON.stringify(out);
})()"""


def free_port():
    with socket.socket() as s:
        s.bind(('127.0.0.1', 0))
        return s.getsockname()[1]


def run(width, height, mobile, tag, shots):
    work = tempfile.mkdtemp(prefix='casellino-tutorial-')
    port = free_port()
    edge = subprocess.Popen([EDGE, '--headless=new', '--disable-gpu', '--remote-debugging-port=%d' % port,
                             '--user-data-dir=' + os.path.join(work, 'profilo'), 'about:blank'])
    problems = []
    try:
        page = None
        for _ in range(60):
            try:
                page = next(t for t in json.load(urllib.request.urlopen('http://127.0.0.1:%d/json' % port)) if t['type'] == 'page')
                break
            except Exception:
                time.sleep(0.3)
        ws = websocket.create_connection(page['webSocketDebuggerUrl'], suppress_origin=True)
        n = [0]

        def call(method, **params):
            n[0] += 1
            ws.send(json.dumps({'id': n[0], 'method': method, 'params': params}))
            while True:
                m = json.loads(ws.recv())
                if m.get('id') == n[0]:
                    return m.get('result', {})

        def js(e):
            return call('Runtime.evaluate', expression=e, returnByValue=True).get('result', {}).get('value')

        call('Page.enable')
        call('Emulation.setDeviceMetricsOverride', width=width, height=height, deviceScaleFactor=1, mobile=mobile)
        call('Page.addScriptToEvaluateOnNewDocument', source=SEED)
        call('Page.navigate', url=(ROOT / 'Casellino.html').as_uri() + '#esempio')
        time.sleep(3)
        js("document.getElementById('btn-tutorial').click(); true")
        time.sleep(0.4)
        pages = js("document.querySelectorAll('#dlg-tutorial .tut-page').length")
        lit = 0
        for k in range(pages):
            c = json.loads(js(CHECK))
            where = '%s, %s' % (tag, c['count'])
            if not c['open']:
                problems.append(where + ': il tutorial si è chiuso')
                break
            if not c['whole']:
                problems.append(where + ': la finestrella esce dallo schermo')
            if c['sel'] and not c['found']:
                problems.append(where + ': il tasto %s non c\'è' % c['sel'])
            if c['found']:
                lit += 1
                for key, bad in (('lit', 'l\'app non è oscurata intorno al tasto'), ('ring', 'il tasto non è illuminato'),
                                 ('onScreen', 'il tasto non è sullo schermo'), ('blocked', 'il tasto si può toccare')):
                    if not c[key]:
                        problems.append(where + ': ' + bad)
                if c['covers']:
                    problems.append(where + ': la finestrella copre il tasto')
                if shots:
                    for mode in ('light', 'dark'):
                        js("document.documentElement.dataset.theme = '%s'; true" % mode)
                        time.sleep(0.3)
                        pathlib.Path(shots, '%s_passo%02d_%s.png' % (tag, k + 1, mode)).write_bytes(
                            base64.b64decode(call('Page.captureScreenshot', format='png')['data']))
            if k < pages - 1:
                js("document.getElementById('tut-next').click(); true")
                time.sleep(0.25)
        if lit < 5:
            problems.append('%s: illuminati solo %d tasti' % (tag, lit))
        call('Input.dispatchKeyEvent', type='keyDown', key='Escape', code='Escape', windowsVirtualKeyCode=27)
        call('Input.dispatchKeyEvent', type='keyUp', key='Escape', code='Escape', windowsVirtualKeyCode=27)
        time.sleep(0.3)
        if js("document.getElementById('dlg-tutorial').open"):
            problems.append(tag + ': Esc non chiude il tutorial')
        errs = js("JSON.stringify(window.__errs)")
        if errs != '[]':
            problems.append(tag + ': errori nella pagina ' + errs)
        print('%s: %d passi, %d tasti illuminati' % (tag, pages, lit))
    finally:
        # Edge relaunches itself as a new process tree: close every Edge using this profile, then drop the profile
        edge.kill()
        subprocess.run(['powershell', '-NoProfile', '-Command', "Get-CimInstance Win32_Process -Filter \"name='msedge.exe'\" | "
                        "Where-Object { $_.CommandLine -like '*%s*' } | ForEach-Object { Stop-Process -Id $_.ProcessId -Force }" % os.path.join(work, 'profilo')],
                       capture_output=True)
        time.sleep(1)
        shutil.rmtree(os.path.join(work, 'profilo'), ignore_errors=True)
    return problems


def main():
    sys.stdout.reconfigure(encoding='utf-8')
    shots = sys.argv[1] if len(sys.argv) > 1 else None
    problems = run(390, 844, True, 'telefono', shots) + run(1280, 800, False, 'computer', shots)
    for p in problems:
        print('FAIL ' + p)
    if not problems:
        print('Tutorial nel browser vero: tutte le prove superate')
    return 1 if problems else 0


if __name__ == '__main__':
    sys.exit(main())
