// © 2026 Emmanuel Surace (Garadron). Uso gratuito non commerciale: vedi LICENSE e LICENZA.md.
// «Il centro» in the page, against a running copy of the server (simulated browser, jsdom): a postman joins with a
// code and sends his casello, a team leader corrects it, the postman sees what changes and takes it.
// Run:  (cd server && npx wrangler dev --local --port 8813 --ip 127.0.0.1)  then
//       JSDOM_PATH=<folder>/node_modules/jsdom node tests/test_centro_pagina.js [http://127.0.0.1:8813]
'use strict';
const fs = require('fs');
const path = require('path');
const assert = require('assert');
const { JSDOM } = require(process.env.JSDOM_PATH || 'jsdom');
const API = process.argv[2] || 'http://127.0.0.1:8813';
const ADMIN = process.env.CASELLINO_ADMIN || 'prova-locale-segnalazioni-1234567890';
const html = fs.readFileSync(path.join(__dirname, '..', 'Casellino.html'), 'utf8')
  .replace('<head>', '<head><script>window.CASELLINO_API = ' + JSON.stringify(API) + ';</script>');
const wait = function (ms) { return new Promise(function (r) { setTimeout(r, ms); }); };
const PASS = 'una password lunga';

async function call(method, p, body, token) {
  const headers = { Origin: 'http://127.0.0.1:5500' };
  if (body !== undefined) headers['Content-Type'] = 'application/json';
  if (token) headers.Authorization = 'Bearer ' + token;
  const res = await fetch(API + p, { method: method, headers: headers, body: body === undefined ? undefined : JSON.stringify(body) });
  return res.json();
}

async function account(name) {
  const user = name + Date.now().toString(36);
  const r = await call('POST', '/api/registrati', { utente: user, password: PASS, email: user + '@esempio.it', condizioni: '2026-11-28' });
  assert.ok(r.token, JSON.stringify(r));
  return { token: r.token, user: user };
}

// A device already signed in (conditions accepted, tutorial and news already seen).
function device(acc, answers) {
  return new JSDOM(html, {
    url: 'http://127.0.0.1:5500/', runScripts: 'dangerously', pretendToBeVisual: true,
    beforeParse(win) {
      win.matchMedia = function () { return { matches: false, addEventListener() {} }; };
      win.TextEncoder = require('util').TextEncoder;
      win.fetch = fetch;
      win.crypto.getRandomValues = function (a) { return require('crypto').getRandomValues(a); };
      win.HTMLDialogElement.prototype.showModal = function () { this.open = true; };
      win.HTMLDialogElement.prototype.close = function () { this.open = false; };
      win.HTMLElement.prototype.scrollIntoView = function () {};
      win.confirm = function () { return true; };
      win.prompt = function () { return answers.prompt; };
      const ls = win.localStorage;
      ls.setItem('casellino.novita', '99.0.0');
      ls.setItem('casellino.tutorial', '99.0.0');
      ls.setItem('casellino.account', JSON.stringify({ token: acc.token, utente: acc.user }));
      const terms = {}; terms[acc.user] = '2026-11-28';
      ls.setItem('casellino.condizioni', JSON.stringify(terms));
    },
  }).window;
}

async function until(fn, ms, label) {
  const end = Date.now() + (ms || 10000);
  while (Date.now() < end) { const v = fn(); if (v) return v; await wait(100); }
  throw new Error('tempo scaduto: ' + label);
}
const button = function (doc, re) { return [...doc.querySelectorAll('#centre-body button, #centre-band button')].find(function (b) { return re.test(b.textContent); }); };
const click = function (win, el) { el.dispatchEvent(new win.Event('click', { bubbles: true })); };

(async function () {
  try { await fetch(API + '/api'); } catch (e) { console.log('Server non acceso: prova saltata.'); return; }
  const capo = await account('capo'), post = await account('post');
  // the centre, made by a director through the server; the team leader joins
  const dir = await account('dir');
  const dc = await call('POST', '/api/codice-direttore', { persona: 'Anna Direttrice' }, ADMIN);
  const made = await call('POST', '/api/centri/entra', { codice: dc.codice, nome: 'Centro di prova' }, dir.token);
  const cc = await call('POST', '/api/centri/' + made.centro.id + '/codici', { ruolo: 'caposquadra', persona: 'Carlo Capo' }, dir.token);
  await call('POST', '/api/centri/entra', { codice: cc.codice }, capo.token);
  const pc = await call('POST', '/api/centri/' + made.centro.id + '/codici', { ruolo: 'postino', persona: 'Paolo Postino' }, capo.token);

  // 1. the postman: his casello, then the code in the page, then he sends it
  const w1 = device(post, {}), d1 = w1.document;
  await until(function () { return !d1.body.classList.contains('gated') && d1.querySelector('textarea.route-text'); }, 8000, 'dentro');
  const ta = d1.querySelector('textarea.route-text');
  ta.value = 'VIA DEI TIGLI: 1..9';
  ta.dispatchEvent(new w1.Event('input'));
  d1.getElementById('zone').value = '9';
  d1.getElementById('zone').dispatchEvent(new w1.Event('input'));
  click(w1, d1.getElementById('btn-centre'));
  await until(function () { return d1.querySelector('#centre-body .centre-join'); }, 8000, 'il codice per entrare');
  assert.ok(/direttore o il caposquadra/.test(d1.getElementById('centre-body').textContent), 'spiega da dove arriva il codice');
  d1.querySelector('#centre-body input').value = pc.codice.toLowerCase();
  d1.querySelector('#centre-body form').dispatchEvent(new w1.Event('submit', { cancelable: true }));
  await until(function () { return /come postino/.test(d1.getElementById('centre-body').textContent); }, 10000, 'entrato come postino');
  await until(function () { return button(d1, /Manda al centro/); }, 10000, 'il tasto per mandarlo');   // after «Carico…»
  click(w1, button(d1, /Manda al centro/));
  await until(function () { return /Mandato al centro/.test(d1.getElementById('centre-body').textContent); }, 10000, 'mandato');
  await until(function () { return /Rimanda al centro/.test(d1.getElementById('centre-body').textContent); }, 10000, 'il tasto per rimandarlo');
  assert.ok(/Rimanda al centro/.test(d1.getElementById('centre-body').textContent), 'la prossima volta si rimanda');
  d1.getElementById('dlg-centre').open = false;

  // 2. the team leader: who sent and who did not, he opens it and corrects it; his own work comes back
  const w2 = device(capo, { prompt: 'manca l\'11' }), d2 = w2.document;
  await until(function () { return d2.querySelector('textarea.route-text'); }, 8000, 'dentro il caposquadra');
  const ta2 = d2.querySelector('textarea.route-text');
  ta2.value = 'VIA DEL CAPO: 2, 4';
  ta2.dispatchEvent(new w2.Event('input'));
  click(w2, d2.getElementById('btn-centre'));
  await until(function () { return /Le persone del centro/.test(d2.getElementById('centre-body').textContent); }, 10000, 'le persone');
  const body2 = d2.getElementById('centre-body').textContent;
  assert.ok(/Paolo Postino/.test(body2) && /Zona 9/.test(body2) && /1 casellario mandato/.test(body2), 'vede chi ha mandato: ' + body2.slice(0, 300));
  assert.ok(button(d2, /Chiedi una modifica/), 'prima di tutto si chiede');
  click(w2, button(d2, /Correggi tu, per aiutarlo/));
  await until(function () { return d2.getElementById('centre-band'); }, 10000, 'la fascia della correzione');
  assert.ok(/1\.\.9/.test(d2.querySelector('textarea.route-text').value), 'si apre il casellario del postino');
  const t2 = d2.querySelector('textarea.route-text');
  t2.value = 'VIA DEI TIGLI: 1..11';
  t2.dispatchEvent(new w2.Event('input'));
  await wait(600);
  click(w2, button(d2, /Manda la correzione/));
  await until(function () { return !d2.getElementById('centre-band'); }, 10000, 'mandata');
  assert.ok(/VIA DEL CAPO/.test(d2.querySelector('textarea.route-text').value), 'torna il suo lavoro');
  const own = JSON.parse(w2.localStorage.getItem('casellino.progetto.v1') || w2.localStorage.getItem(Object.keys(w2.localStorage).find(function (k) { return /progetto/.test(k); })));
  assert.ok(/VIA DEL CAPO/.test(JSON.stringify(own)), 'sul dispositivo resta il suo, non quello corretto');

  // 3. the postman: what changes, and he takes it
  click(w1, d1.getElementById('btn-centre'));
  await until(function () { return button(d1, /Guarda che cosa cambia/); }, 10000, 'la correzione arriva');
  assert.ok(/Carlo Capo/.test(d1.getElementById('centre-body').textContent) && /manca l'11/.test(d1.getElementById('centre-body').textContent), 'chi e perché');
  click(w1, button(d1, /Guarda che cosa cambia/));
  await until(function () { return d1.querySelector('.centre-diff li.add'); }, 10000, 'le differenze');
  assert.ok(/1\.\.11/.test(d1.querySelector('.centre-diff li.add').textContent) && /1\.\.9/.test(d1.querySelector('.centre-diff li.del').textContent), 'aggiunge e toglie');
  click(w1, button(d1, /Prendi la correzione/));
  await until(function () { return /Correzione presa/.test(d1.getElementById('centre-body').textContent); }, 10000, 'presa');
  assert.ok(/1\.\.11/.test(d1.querySelector('textarea.route-text').value), 'è il casellario aperto');
  const back = await call('GET', '/api/centri/' + made.centro.id, undefined, capo.token);
  assert.ok(back.caselli[0].versione === 2 && !back.caselli[0].corretto, 'nel centro c\'è quello corretto, senza correzioni in attesa');

  // 3b. usually the boss asks, in words; the postman sees it and decides
  click(w2, d2.getElementById('btn-centre'));
  await until(function () { return button(d2, /Chiedi una modifica/); }, 10000, 'il tasto per chiedere');
  click(w2, button(d2, /Chiedi una modifica/));
  await until(function () { return /Richiesta mandata a Paolo Postino/.test(d2.getElementById('centre-body').textContent); }, 10000, 'richiesta mandata');
  click(w1, d1.getElementById('btn-centre'));
  await until(function () { return d1.querySelector('.centre-ask'); }, 10000, 'la richiesta arriva');
  assert.ok(/Carlo Capo ti chiede/.test(d1.querySelector('.centre-ask').textContent) && /Decidi tu/.test(d1.querySelector('.centre-ask').textContent), 'decide il postino');
  click(w1, button(d1, /Non serve/));
  await until(function () { return /Richiesta chiusa/.test(d1.getElementById('centre-body').textContent); }, 10000, 'chiusa');

  // 3c. a zone without a postman: the team leader prepares it, the postman takes it
  click(w2, d2.getElementById('btn-centre'));
  await until(function () { return button(d2, /zona da assegnare/); }, 10000, 'manda come zona da assegnare');
  click(w2, button(d2, /zona da assegnare/));
  await until(function () { return /Zone senza postino/.test(d2.getElementById('centre-body').textContent); }, 10000, 'la zona preparata');
  click(w1, d1.getElementById('btn-centre'));
  await until(function () { return button(d1, /Prendi questa zona/); }, 10000, 'il postino la vede');
  click(w1, button(d1, /Prendi questa zona/));
  await until(function () { return /ora è tua/.test(d1.getElementById('centre-body').textContent); }, 15000, 'presa');
  assert.ok(/VIA DEL CAPO/.test(d1.querySelector('textarea.route-text').value), 'è il lavoro aperto');
  assert.ok(!/Zone senza postino/.test(d1.getElementById('centre-body').textContent), 'non è più da assegnare');

  // 4. the team leader gives a code, only to postmen
  click(w2, d2.getElementById('btn-centre'));
  await until(function () { return d2.querySelector('.centre-code'); }, 10000, 'dai un codice');
  assert.deepStrictEqual([...d2.querySelectorAll('.centre-code select option')].map(function (o) { return o.value; }), ['postino'], 'il caposquadra solo ai postini');
  d2.querySelector('.centre-code input').value = 'Nuovo Postino';
  d2.querySelector('.centre-code').dispatchEvent(new w2.Event('submit', { cancelable: true }));
  await until(function () { return d2.querySelector('.centre-newcode'); }, 10000, 'il codice nuovo');
  assert.ok(/^[A-Z2-9]{4}-[A-Z2-9]{4}$/.test(d2.querySelector('.centre-newcode').textContent), 'il codice in grande');

  for (const a of [dir, capo, post]) await call('POST', '/api/elimina-account', { password: PASS }, a.token);
  console.log('Centro nella pagina: tutte le prove superate');
  process.exit(0);
})().catch(function (e) { console.error('FAIL', e.message); process.exit(1); });
