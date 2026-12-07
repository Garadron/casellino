# © 2026 Emmanuel Surace (Garadron). Uso gratuito non commerciale: vedi LICENSE e LICENZA.md.
"""The phone part of the acceptance test (World Rule «Prima di pubblicare, il collaudo», items 3 and 7), on the real site
and the real server, in Microsoft Edge as a phone on a slow 3G line.

The slow processor is not simulated: on this PC Edge without a window slowed down 4 times gave times from 5 to 65 seconds
for the same opening (7 December 2026). So the work of the processor is measured at the PC's speed and multiplied by 4,
as Google's tools count a slow phone; the phone in the hand stays the real check.

  1. the first opening from nothing, until the sign-in page is there;
  2. signing in with the test account of the stores, until the work is there;
  3. writing a line of the route, until the strips are drawn again;
  4. opening again (the files kept by the phone);
  5. without the line (airplane mode): the app opens, the work is there, a change is kept on the device;
  6. when the line comes back, the change is saved in the account.

The test account is read from dati/account-prova-store.txt (private, never on GitHub): without it the test stops.

    python tests/collaudo_telefono.py [address]    (default: the site online)
Needs Microsoft Edge and `pip install websocket-client`.
"""
import json
import os
import pathlib
import re
import shutil
import socket
import subprocess
import sys
import tempfile
import time
import urllib.request

import websocket

sys.stdout.reconfigure(encoding='utf-8')
ROOT = pathlib.Path(__file__).resolve().parent.parent
SITE = sys.argv[1] if len(sys.argv) > 1 else 'https://garadron.github.io/casellino/'
EDGE = next(p for p in (r'C:\Program Files (x86)\Microsoft\Edge\Application\msedge.exe',
                        r'C:\Program Files\Microsoft\Edge\Application\msedge.exe') if os.path.exists(p))
# the limits (seconds) on the slow phone
LIMITS = {'prima apertura': 8.0, 'entrata': 6.0, 'strisce dopo una riga': 1.5, 'riapertura': 3.0, 'apertura senza linea': 3.0}
SLOW_PHONE = 4   # a slow phone does the same work about 4 times slower than this PC
SLOW_3G = dict(offline=False, latency=300, downloadThroughput=750 * 1024 / 8, uploadThroughput=250 * 1024 / 8)
LINE = 'VIA DEL COLLAUDO: 1..9'


def credentials():
    f = ROOT / 'dati' / 'account-prova-store.txt'
    if not f.exists():
        sys.exit('Manca dati/account-prova-store.txt: il collaudo del telefono non si può fare.')
    text = f.read_text(encoding='utf-8')
    return re.search(r'^Nome utente:\s*(\S+)', text, re.M).group(1), re.search(r'^Password:\s*(\S+)', text, re.M).group(1)


def free_port():
    with socket.socket() as s:
        s.bind(('127.0.0.1', 0))
        return s.getsockname()[1]


class Phone:
    def __init__(self):
        self.work = tempfile.mkdtemp(prefix='casellario-collaudo-')
        port = free_port()
        self.proc = subprocess.Popen([EDGE, '--headless=new', '--disable-gpu', '--remote-debugging-port=%d' % port,
                                      '--user-data-dir=' + os.path.join(self.work, 'profilo'), 'about:blank'])
        for _ in range(80):
            try:
                page = next(t for t in json.load(urllib.request.urlopen('http://127.0.0.1:%d/json' % port)) if t['type'] == 'page')
                break
            except Exception:
                time.sleep(0.3)
        self.ws = websocket.create_connection(page['webSocketDebuggerUrl'], suppress_origin=True, timeout=60)
        self.n = 0
        for m in ('Page.enable', 'Network.enable', 'Runtime.enable', 'Performance.enable'):
            self.call(m)
        self.call('Emulation.setDeviceMetricsOverride', width=390, height=844, deviceScaleFactor=2, mobile=True)
        self.call('Network.emulateNetworkConditions', **SLOW_3G)
        self.call('Page.addScriptToEvaluateOnNewDocument', source="window.__errs = []; window.addEventListener('error', function (e) { window.__errs.push(e.message); });"
                  "window.__dialogs = []; window.confirm = function (m) { window.__dialogs.push(String(m)); return true; };"
                  "window.alert = function (m) { window.__dialogs.push(String(m)); };")

    def call(self, method, **params):
        self.n += 1
        self.ws.send(json.dumps({'id': self.n, 'method': method, 'params': params}))
        while True:
            m = json.loads(self.ws.recv())
            if m.get('id') == self.n:
                return m.get('result', {})

    def js(self, expr):
        return self.call('Runtime.evaluate', expression=expr, returnByValue=True, awaitPromise=True).get('result', {}).get('value')

    def until(self, expr, limit=60):
        start = time.time()
        while time.time() - start < limit:
            try:
                if self.js(expr):
                    return time.time() - start
            except Exception:
                pass
            time.sleep(0.05)
        return None

    def cpu(self):
        """Seconds of work of the page's processor so far (Chrome's own count)."""
        m = {x['name']: x['value'] for x in self.call('Performance.getMetrics')['metrics']}
        return m.get('TaskDuration', 0)

    def timed(self, expr, start_work, limit=60):
        """Waits for expr; the time is the line's wait plus the processor's work counted as on a slow phone."""
        t = self.until(expr, limit)
        if t is None:
            return None
        work = self.cpu() - start_work
        return t + work * (SLOW_PHONE - 1)

    def opened(self, expr, limit=60):
        """An opening of the page: the wait for the files on the line counts as it is; the rest of the time, which is the
        processor's work, counts 4 times (a new page starts its own count of work, so here it comes from the clock)."""
        t = self.until(expr, limit)
        if t is None:
            return None
        net = self.js("Math.max.apply(null, [performance.getEntriesByType('navigation')[0].responseEnd].concat("
                      "performance.getEntriesByType('resource').filter(function (e) { return e.initiatorType === 'script'; })"
                      ".map(function (e) { return e.responseEnd; }))) / 1000") or 0
        start = self.js("performance.timeOrigin") / 1000 - self.t_open
        net = max(0, net + max(0, start))
        return t + max(0, t - net) * (SLOW_PHONE - 1)

    def open(self, url):
        self.call('Page.navigate', url='about:blank')
        time.sleep(0.2)
        self.t_open = time.time()
        self.call('Page.navigate', url=url)

    def close(self):
        self.proc.kill()
        subprocess.run(['powershell', '-NoProfile', '-Command', "Get-CimInstance Win32_Process -Filter \"name='msedge.exe'\" | "
                        "Where-Object { $_.CommandLine -like '*%s*' } | ForEach-Object { Stop-Process -Id $_.ProcessId -Force }" % self.work],
                       capture_output=True)
        time.sleep(1)
        shutil.rmtree(self.work, ignore_errors=True)


def main():
    user, password = credentials()
    times, problems = {}, []
    ph = Phone()
    try:
        # 1. the first opening, from nothing
        ph.open(SITE + '?collaudo=' + str(int(time.time())))
        times['prima apertura'] = ph.opened("!!document.querySelector('#gate:not([hidden]) input[autocomplete=username]')")
        # 2. signing in
        ph.js("(function(){var u=document.querySelector('#gate input[autocomplete=username]'), p=document.querySelector('#gate input[type=password]');"
              "u.value=%s; u.dispatchEvent(new Event('input',{bubbles:true})); p.value=%s;"
              "u.closest('form').requestSubmit(); return true;})()" % (json.dumps(user), json.dumps(password)))
        w = ph.cpu()
        times['entrata'] = ph.timed("document.getElementById('gate').hidden && !!document.querySelector('textarea.route-text')", w)
        ph.js("document.querySelectorAll('dialog[open]').forEach(function(d){d.close()}); true")
        # 3. a line of the route, until the strips are drawn again
        w = ph.cpu()
        ph.js("(function(){var t=document.querySelector('textarea.route-text'); window.__before=document.querySelectorAll('.cell.top').length;"
              "t.value=%s; window.__t0=performance.now(); t.dispatchEvent(new Event('input',{bubbles:true})); return true;})()" % json.dumps(LINE))
        times['strisce dopo una riga'] = ph.timed("document.querySelectorAll('.cell.top').length === 5", w)
        saved = ph.until("/Salvato nel tuo account/.test(document.getElementById('saved').textContent)", 30)
        if saved is None:
            problems.append('il lavoro non si salva nell\'account (scritta: «%s»)' % ph.js("document.getElementById('saved').textContent"))
        # 4. opening again: the files are kept by the phone
        ph.open(SITE)
        times['riapertura'] = ph.opened("!!document.querySelector('textarea.route-text') && document.getElementById('gate').hidden")
        # 5. without the line
        ph.call('Network.emulateNetworkConditions', offline=True, latency=0, downloadThroughput=-1, uploadThroughput=-1)
        ph.open(SITE)
        times['apertura senza linea'] = ph.opened("!!document.querySelector('textarea.route-text') && document.getElementById('gate').hidden")
        if times['apertura senza linea'] is not None:
            if ph.js("document.querySelector('textarea.route-text').value") != LINE:
                problems.append('senza linea il lavoro non c\'è')
            ph.js("(function(){var t=document.querySelector('textarea.route-text'); t.value=%s; t.dispatchEvent(new Event('input',{bubbles:true})); return true;})()"
                  % json.dumps(LINE + '\nVIA DEL RITORNO: 2'))
            if ph.until("/Senza internet/.test(document.getElementById('saved').textContent)", 20) is None:
                problems.append('senza linea non dice che il lavoro resta sul dispositivo (scritta: «%s»)' % ph.js("document.getElementById('saved').textContent"))
            # 6. the line comes back: the change goes to the account
            ph.call('Network.emulateNetworkConditions', **SLOW_3G)
            ph.js("window.dispatchEvent(new Event('online')); true")
            if ph.until("/Salvato nel tuo account/.test(document.getElementById('saved').textContent)", 45) is None:
                problems.append('quando la linea torna il lavoro non si salva (scritta: «%s»)' % ph.js("document.getElementById('saved').textContent"))
        dialogs = ph.js("JSON.stringify(window.__dialogs || [])")
        if dialogs not in ('[]', None):
            print('  finestre di conferma comparse:', dialogs)
        errs = ph.js("JSON.stringify(window.__errs || [])")
        if errs not in ('[]', None):
            problems.append('errori nella pagina: ' + errs)
        # leave the test account as it was found: an empty route
        ph.js("(function(){var t=document.querySelector('textarea.route-text'); if(t){t.value=''; t.dispatchEvent(new Event('input',{bubbles:true}));} return true;})()")
        ph.until("/Salvato nel tuo account/.test(document.getElementById('saved').textContent)", 30)
    finally:
        ph.close()
    for name, limit in LIMITS.items():
        t = times.get(name)
        if t is None:
            problems.append(name + ': non è arrivata')
            print('  %-24s  non arrivata' % name)
        else:
            print('  %-24s %5.1f s  (al massimo %.1f, su un telefono lento)' % (name, t, limit))
            if t > limit:
                problems.append('%s: %.1f s, troppo lenta' % (name, t))
    for p in problems:
        print('  -', p)
    print('Collaudo del telefono: ' + ('tutto bene' if not problems else '%d problemi' % len(problems)))
    sys.exit(1 if problems else 0)


if __name__ == '__main__':
    main()
