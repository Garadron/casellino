// © 2026 Emmanuel Surace (Garadron). Uso gratuito non commerciale: vedi LICENSE e LICENZA.md.
// Tests the centre (director, team leader, postman, codes, caselli and corrections) against a running server.
// Run:  (cd server && npx wrangler dev --local --port 8813 --ip 127.0.0.1)  then  node tests/test_centro.js [http://127.0.0.1:8813]
'use strict';
const assert = require('assert');
const BASE = process.argv[2] || 'http://127.0.0.1:8813';
const ADMIN = process.env.CASELLINO_ADMIN || 'prova-locale-segnalazioni-1234567890';

async function call(method, path, body, token) {
  const headers = { Origin: 'http://127.0.0.1:5500' };
  if (body !== undefined) headers['Content-Type'] = 'application/json';
  if (token) headers.Authorization = 'Bearer ' + token;
  const res = await fetch(BASE + path, { method: method, headers: headers, body: body === undefined ? undefined : JSON.stringify(body) });
  return { status: res.status, data: await res.json() };
}

async function account(name) {
  const user = name + Date.now().toString(36);
  const r = await call('POST', '/api/registrati', { utente: user, password: 'una password lunga', email: user + '@esempio.it', condizioni: '2026-11-28' });
  assert.strictEqual(r.status, 200, 'account ' + name + ': ' + JSON.stringify(r.data));
  return { token: r.data.token, user: user };
}

const work = function (route) { return JSON.stringify({ zone: '9', subzones: [{ name: 'A', route: route }] }); };

(async function () {
  const dir = await account('dir'), capo = await account('capo'), post = await account('post'), other = await account('altro');

  // 1. the code to create a centre comes only from the author
  let r = await call('POST', '/api/codice-direttore', { persona: 'Anna Direttrice' }, dir.token);
  assert.ok(r.status === 401 || r.status === 404, 'un account qualsiasi non si fa il codice da direttore');
  r = await call('POST', '/api/codice-direttore', { persona: 'Anna Direttrice' }, ADMIN);
  assert.strictEqual(r.status, 200, JSON.stringify(r.data));
  assert.ok(/^[A-HJKMNP-Z2-9]{4}-[A-HJKMNP-Z2-9]{4}$/.test(r.data.codice), 'codice XXXX-XXXX senza lettere che si confondono');
  const dirCode = r.data.codice;

  r = await call('POST', '/api/centri/entra', { codice: dirCode }, dir.token);
  assert.strictEqual(r.status, 400, 'serve il nome del centro');
  assert.strictEqual(r.data.motivo, 'serve_nome');
  r = await call('POST', '/api/centri/entra', { codice: dirCode.toLowerCase(), nome: 'Centro di prova' }, dir.token);
  assert.strictEqual(r.status, 200, JSON.stringify(r.data));
  assert.strictEqual(r.data.ruolo, 'direttore');
  const cid = r.data.centro.id;
  r = await call('POST', '/api/centri/entra', { codice: dirCode, nome: 'Altro' }, other.token);
  assert.strictEqual(r.status, 404, 'il codice vale una volta sola');

  // 2. codes from who is above: the director to a team leader, the team leader only to postmen
  r = await call('POST', '/api/centri/' + cid + '/codici', { ruolo: 'caposquadra', persona: 'Carlo Capo' }, dir.token);
  assert.strictEqual(r.status, 200);
  r = await call('POST', '/api/centri/entra', { codice: r.data.codice }, capo.token);
  assert.strictEqual(r.data.ruolo, 'caposquadra');
  r = await call('POST', '/api/centri/' + cid + '/codici', { ruolo: 'direttore', persona: 'Furbo' }, capo.token);
  assert.strictEqual(r.status, 403, 'il caposquadra non fa direttori');
  r = await call('POST', '/api/centri/' + cid + '/codici', { ruolo: 'postino', persona: 'Paolo Postino' }, capo.token);
  assert.strictEqual(r.status, 200);
  const postCode = r.data.codice;
  r = await call('GET', '/api/centri/' + cid, undefined, dir.token);
  assert.ok(r.data.codici.some(function (c) { return c.persona === 'Paolo Postino'; }), 'il direttore vede i codici in attesa');
  r = await call('POST', '/api/centri/entra', { codice: postCode }, post.token);
  assert.strictEqual(r.data.ruolo, 'postino');
  r = await call('POST', '/api/centri/' + cid + '/codici', { ruolo: 'postino', persona: 'Nessuno' }, post.token);
  assert.strictEqual(r.status, 403, 'il postino non dà codici');
  r = await call('GET', '/api/centri/' + cid, undefined, other.token);
  assert.strictEqual(r.status, 404, 'chi non è nel centro non vede niente');

  // 3. the postman sends his casello; the bosses see who sent and who did not
  r = await call('PUT', '/api/centri/' + cid + '/caselli/lavoro-di-paolo-1', { nome: 'Zona 9 (A)', dati: work('VIA DEI TIGLI: 1..9') }, post.token);
  assert.strictEqual(r.status, 200, JSON.stringify(r.data));
  r = await call('GET', '/api/centri/' + cid, undefined, post.token);
  assert.ok(!r.data.membri && r.data.caselli.length === 1, 'il postino vede solo i suoi');
  r = await call('GET', '/api/centri/' + cid, undefined, capo.token);
  assert.strictEqual(r.data.membri.length, 3, 'il caposquadra vede le persone');
  assert.strictEqual(r.data.caselli[0].persona, 'Paolo Postino');
  r = await call('PUT', '/api/centri/' + cid + '/caselli/lavoro-di-paolo-1', { nome: 'X', dati: work('') }, capo.token);
  assert.strictEqual(r.status, 403, 'il casellario di un altro non si sovrascrive');

  // 4. a correction waits for the postman, who takes it (sends again) or keeps his own
  r = await call('PUT', '/api/centri/' + cid + '/caselli/lavoro-di-paolo-1/correzione', { dati: work('VIA DEI TIGLI: 1..11'), nota: 'manca l\'11' }, capo.token);
  assert.strictEqual(r.status, 200);
  r = await call('PUT', '/api/centri/' + cid + '/caselli/lavoro-di-paolo-1/correzione', { dati: work('') }, post.token);
  assert.strictEqual(r.status, 403, 'il postino non corregge');
  r = await call('GET', '/api/centri', undefined, post.token);
  assert.strictEqual(r.data.centri[0].correzioni, 1, 'il postino sa che c\'è una correzione');
  r = await call('GET', '/api/centri/' + cid + '/caselli/lavoro-di-paolo-1', undefined, post.token);
  assert.ok(/1\.\.11/.test(r.data.correzione) && r.data.corretto_da === 'Carlo Capo' && r.data.nota === 'manca l\'11' && /1\.\.9/.test(r.data.dati), 'la sua e la correzione');
  r = await call('DELETE', '/api/centri/' + cid + '/caselli/lavoro-di-paolo-1/correzione', undefined, post.token);
  r = await call('GET', '/api/centri/' + cid + '/caselli/lavoro-di-paolo-1', undefined, dir.token);
  assert.ok(!r.data.correzione && /1\.\.9/.test(r.data.dati), 'tiene il suo');
  await call('PUT', '/api/centri/' + cid + '/caselli/lavoro-di-paolo-1/correzione', { dati: work('VIA DEI TIGLI: 1..11') }, dir.token);
  r = await call('PUT', '/api/centri/' + cid + '/caselli/lavoro-di-paolo-1', { nome: 'Zona 9 (A)', dati: work('VIA DEI TIGLI: 1..11') }, post.token);
  assert.strictEqual(r.data.versione, 2);
  r = await call('GET', '/api/centri/' + cid + '/caselli/lavoro-di-paolo-1', undefined, post.token);
  assert.ok(!r.data.correzione && /1\.\.11/.test(r.data.dati), 'la prende e la rimanda');

  // 4b. usually the boss asks, in words: the postman decides (and sends again, which clears the request)
  r = await call('PUT', '/api/centri/' + cid + '/caselli/lavoro-di-paolo-1/richiesta', { testo: 'in via dei Tigli c\'è il 13 nuovo' }, capo.token);
  assert.strictEqual(r.status, 200);
  r = await call('PUT', '/api/centri/' + cid + '/caselli/lavoro-di-paolo-1/richiesta', { testo: 'no' }, post.token);
  assert.strictEqual(r.status, 403, 'il postino non chiede a se stesso');
  r = await call('GET', '/api/centri', undefined, post.token);
  assert.strictEqual(r.data.centri[0].correzioni, 1, 'la richiesta si conta come avviso');
  r = await call('GET', '/api/centri/' + cid + '/caselli/lavoro-di-paolo-1', undefined, post.token);
  assert.ok(/13 nuovo/.test(r.data.richiesta) && r.data.richiesto_da === 'Carlo Capo', 'la richiesta, con chi la fa');
  await call('PUT', '/api/centri/' + cid + '/caselli/lavoro-di-paolo-1', { nome: 'Zona 9 (A)', dati: work('VIA DEI TIGLI: 1..13') }, post.token);
  r = await call('GET', '/api/centri/' + cid + '/caselli/lavoro-di-paolo-1', undefined, post.token);
  assert.ok(!r.data.richiesta && r.data.versione === 3, 'fatta: la richiesta si toglie');

  // 4c. a zone without a postman: the boss prepares it, the postman who arrives takes it
  r = await call('PUT', '/api/centri/' + cid + '/caselli/zona-vuota-0012', { nome: 'Zona 12', dati: work('VIA NUOVA: 1..5'), libera: true }, capo.token);
  assert.strictEqual(r.status, 200);
  r = await call('PUT', '/api/centri/' + cid + '/caselli/zona-furba-0001', { nome: 'X', dati: work(''), libera: true }, post.token);
  r = await call('GET', '/api/centri/' + cid, undefined, post.token);
  assert.deepStrictEqual(r.data.libere.map(function (z) { return z.nome; }), ['Zona 12'], 'il postino non fa zone da assegnare, le vede');
  r = await call('GET', '/api/centri/' + cid + '/caselli/zona-vuota-0012', undefined, post.token);
  assert.ok(/VIA NUOVA/.test(r.data.dati) && r.data.libera, 'la può aprire');
  r = await call('POST', '/api/centri/' + cid + '/caselli/zona-vuota-0012/prendi', { nuovo: 'lavoro-di-paolo-12' }, post.token);
  assert.strictEqual(r.status, 400, 'prima manda la sua copia');
  await call('PUT', '/api/centri/' + cid + '/caselli/lavoro-di-paolo-12', { nome: 'Zona 12', dati: r.data && work('VIA NUOVA: 1..5') }, post.token);
  r = await call('POST', '/api/centri/' + cid + '/caselli/zona-vuota-0012/prendi', { nuovo: 'lavoro-di-paolo-12' }, post.token);
  assert.strictEqual(r.status, 200);
  r = await call('GET', '/api/centri/' + cid, undefined, capo.token);
  assert.ok(!r.data.libere.length && r.data.caselli.some(function (c) { return c.id === 'lavoro-di-paolo-12' && c.persona === 'Paolo Postino'; }), 'ora è sua');
  await call('DELETE', '/api/centri/' + cid + '/caselli/zona-furba-0001', undefined, post.token);
  await call('DELETE', '/api/centri/' + cid + '/caselli/lavoro-di-paolo-12', undefined, post.token);

  // 5. roles change only from above; the last director cannot step down
  r = await call('GET', '/api/centri/' + cid, undefined, dir.token);
  const capoId = r.data.membri.find(function (x) { return x.persona === 'Carlo Capo'; }).account_id;
  const dirId = r.data.io.account;
  r = await call('PUT', '/api/centri/' + cid + '/membri/' + capoId, { ruolo: 'postino' }, capo.token);
  assert.strictEqual(r.status, 403, 'il ruolo non si cambia da soli');
  r = await call('PUT', '/api/centri/' + cid + '/membri/' + dirId, { ruolo: 'postino' }, dir.token);
  assert.strictEqual(r.status, 409, 'l\'unico direttore resta');
  r = await call('PUT', '/api/centri/' + cid + '/membri/' + capoId, { ruolo: 'postino' }, dir.token);
  assert.strictEqual(r.status, 200);
  r = await call('GET', '/api/centri/' + cid, undefined, capo.token);
  assert.ok(r.data.io.ruolo === 'postino' && !r.data.membri, 'tornato postino: non vede più gli altri');
  r = await call('POST', '/api/centri/' + cid + '/codici', { ruolo: 'postino', persona: 'Ancora' }, capo.token);
  assert.strictEqual(r.status, 403, 'e non dà più codici');

  // 6. who leaves: his caselli stay in the centre
  r = await call('DELETE', '/api/centri/' + cid + '/membri/' + dirId, undefined, dir.token);
  assert.strictEqual(r.status, 409, 'l\'unico direttore non esce');
  r = await call('POST', '/api/elimina-account', { password: 'una password lunga' }, post.token);
  assert.strictEqual(r.status, 200);
  r = await call('GET', '/api/centri/' + cid, undefined, dir.token);
  assert.ok(r.data.caselli.length === 1 && r.data.caselli[0].account_id === null && r.data.membri.length === 2, 'il casellario resta, la persona no');

  // 7. the director deletes the centre
  r = await call('DELETE', '/api/centri/' + cid, undefined, capo.token);
  assert.strictEqual(r.status, 403);
  r = await call('DELETE', '/api/centri/' + cid, undefined, dir.token);
  assert.strictEqual(r.status, 200);
  r = await call('GET', '/api/centri', undefined, dir.token);
  assert.strictEqual(r.data.centri.length, 0);

  for (const a of [dir, capo, other]) await call('POST', '/api/elimina-account', { password: 'una password lunga' }, a.token);
  console.log('Centro: tutte le prove superate');
})().catch(function (e) { console.error('FAIL', e.message); process.exit(1); });
