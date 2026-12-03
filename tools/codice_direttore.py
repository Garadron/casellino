# © 2026 Emmanuel Surace (Garadron). Uso gratuito non commerciale: vedi LICENSE e LICENZA.md.
"""Makes the code that lets a director create his centre in Casellino (Altro -> Il centro), or take over a centre left
without a director (--centro and its id). The code is personal, used once, valid 7 days: give it to that person.

The key (ADMIN) is only on Cloudflare and in dati/admin-segnalazioni.txt (private, never on GitHub).

    python tools/codice_direttore.py "Nome Cognome" [--centro ID] [--server http://127.0.0.1:8813]
"""
import json
import os
import sys
import time
import urllib.error
import urllib.request
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent


def main():
    sys.stdout.reconfigure(encoding='utf-8')
    args = sys.argv[1:]
    server = 'https://casellino.ricettaio-mannisi.workers.dev'
    body = {}
    if '--server' in args:
        i = args.index('--server'); server = args[i + 1]; del args[i:i + 2]
    if '--centro' in args:
        i = args.index('--centro'); body['centro'] = args[i + 1]; del args[i:i + 2]
    if not args:
        sys.exit(__doc__)
    body['persona'] = ' '.join(args)
    key = os.environ.get('CASELLINO_ADMIN') or (ROOT / 'dati' / 'admin-segnalazioni.txt').read_text(encoding='utf-8').strip()
    req = urllib.request.Request(server + '/api/codice-direttore', method='POST', data=json.dumps(body).encode('utf-8'),
                                 headers={'Authorization': 'Bearer ' + key, 'Content-Type': 'application/json', 'User-Agent': 'Casellino-codici'})
    try:
        with urllib.request.urlopen(req, timeout=60) as r:
            got = json.loads(r.read().decode('utf-8'))
    except urllib.error.HTTPError as e:
        sys.exit('Il server ha detto di no: ' + e.read().decode('utf-8', 'replace'))
    print('Codice da direttore per %s: %s' % (got['persona'], got['codice']))
    print('Vale una volta sola, fino al %s.' % time.strftime('%d/%m/%Y %H:%M', time.localtime(got['scade_il'] / 1000)))
    print('Si usa nel Casellario Digitale: Altro -> Il centro -> scrivi il codice' + ('' if body.get('centro') else ', poi il nome del centro') + '.')


if __name__ == '__main__':
    main()
