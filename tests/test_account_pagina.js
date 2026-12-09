// © 2026 Emmanuel Surace (Garadron). Uso gratuito non commerciale: vedi LICENSE e LICENZA.md.
// The account in the page, against a running copy of the server (simulated browser, jsdom).
// Run:  (cd server && npx wrangler dev --local --port 8813)  then
//       JSDOM_PATH=<folder>/node_modules/jsdom node tests/test_account_pagina.js [http://127.0.0.1:8813]
'use strict';
const fs = require('fs');
const path = require('path');
const assert = require('assert');
const { JSDOM } = require(process.env.JSDOM_PATH || 'jsdom');
const API = process.argv[2] || 'http://127.0.0.1:8813';
const html = fs.readFileSync(path.join(__dirname, '..', 'Casellino.html'), 'utf8')
  .replace('<head>', '<head><script>window.CASELLINO_API = ' + JSON.stringify(API) + ';</script>');
const wait = function (ms) { return new Promise(function (r) { setTimeout(r, ms); }); };

// One "device": a page with its own storage. confirm() answers with `answers.confirm`.
function device(answers) {
  const dom = new JSDOM(html, {
    url: 'http://127.0.0.1:5500/', runScripts: 'dangerously', pretendToBeVisual: true,
    beforeParse(win) {
      win.matchMedia = function () { return { matches: false, addEventListener() {} }; };
      win.TextEncoder = require('util').TextEncoder;
      win.fetch = fetch;
      win.crypto.getRandomValues = function (a) { return require('crypto').getRandomValues(a); };
      win.HTMLDialogElement.prototype.showModal = function () { this.open = true; };
      win.HTMLDialogElement.prototype.close = function () { this.open = false; };
      win.HTMLElement.prototype.scrollIntoView = function () {};
      win.confirm = function () { answers.asked = (answers.asked || 0) + 1; return answers.confirm; };
      win.localStorage.setItem('casellino.novita', '99.0.0');   // no news window in the way
    },
  });
  return dom;
}

async function until(fn, ms, label) {
  const end = Date.now() + (ms || 8000);
  while (Date.now() < end) { const v = fn(); if (v) return v; await wait(100); }
  throw new Error('tempo scaduto: ' + (label || fn.toString().slice(0, 90)));
}

(async function () {
  try { await fetch(API + '/api'); } catch (e) { console.log('Server non acceso: prova saltata.'); return; }
  const user = 'pagina' + Date.now().toString(36);
  const pass = 'password di prova';
  const mail = user + '@esempio.it';   // one e-mail, one account: a new one for every run

  // device 1: write something, create the account
  const answers1 = { confirm: false };
  const one = device(answers1);
  const w1 = one.window, d1 = w1.document;
  await wait(300);
  assert.strictEqual(d1.getElementById('btn-account').textContent, 'Accedi');
  const ta = d1.querySelector('textarea.route-text');
  ta.value = 'VIA DEI TIGLI: 1..9';
  ta.dispatchEvent(new w1.Event('input'));
  d1.getElementById('zone').value = '9';
  d1.getElementById('zone').dispatchEvent(new w1.Event('input'));
  assert.ok(d1.body.classList.contains('gated'), 'senza account solo la pagina d\'accesso');
  [...d1.querySelectorAll('#gate-body .tabs button')].find(function (b) { return b.textContent === 'Registrati'; }).dispatchEvent(new w1.Event('click'));
  // first the conditions, with the age and the links, the tick not already there
  const tick = d1.getElementById('terms-tick');
  assert.ok(tick && !tick.checked && d1.getElementById('terms-ok').disabled && /18 anni/.test(d1.getElementById('gate-body').textContent), 'prima le condizioni');
  assert.ok(d1.querySelector('#gate-body a[href$="privacy.html"]') && d1.querySelector('#gate-body a[href$="condizioni.html"]'), 'informativa e condizioni');
  tick.checked = true;
  tick.dispatchEvent(new w1.Event('change'));
  d1.getElementById('terms-ok').dispatchEvent(new w1.Event('click'));
  assert.ok(/palmare/.test(d1.getElementById('gate-body').textContent), 'il consiglio sul nome utente');
  const inputs = d1.querySelectorAll('#gate-body input');
  inputs[0].value = user; inputs[1].value = mail.toUpperCase(); inputs[2].value = pass;
  assert.strictEqual(inputs[1].type, 'email');
  d1.querySelector('#gate-body form').dispatchEvent(new w1.Event('submit', { cancelable: true }));
  await until(function () { return d1.getElementById('btn-account').textContent === '👤 ' + user; }, 8000, 'account creato');
  assert.ok(!d1.body.classList.contains('gated'), 'dentro, senza chiedere di nuovo le condizioni');
  // the tutorial opens after the work is saved in the new account: wait for it, the server may be slow
  await until(function () { return d1.getElementById('dlg-tutorial').open; }, 15000, 'il tutorial dopo l\'iscrizione');
  d1.getElementById('dlg-tutorial').open = false;
  d1.getElementById('btn-account').dispatchEvent(new w1.Event('click'));
  assert.ok(!/codice di recupero/i.test(d1.getElementById('account-body').textContent), 'niente codice di recupero da conservare');
  await until(function () { return /Zona 9/.test(d1.querySelector('.works').textContent); });
  await until(function () { return /p\*\*\*@esempio\.it/.test(d1.querySelector('.account-details').textContent); }, 8000, 'email nascosta');
  d1.getElementById('dlg-account').open = false;

  // a change is saved by itself
  ta.value = 'VIA DEI TIGLI: 1..9\nVIA DELLE ROSE: 2, 4';
  d1.getElementById('saved').textContent = '';
  ta.dispatchEvent(new w1.Event('input'));
  // saved by itself about 2.5 seconds after the last change; at once when the app is left
  Object.defineProperty(d1, 'visibilityState', { value: 'hidden', configurable: true });
  d1.dispatchEvent(new w1.Event('visibilitychange'));
  await until(function () { return /Salvato nel tuo account/.test(d1.getElementById('saved').textContent); }, 1800, 'salvato subito uscendo');
  Object.defineProperty(d1, 'visibilityState', { value: 'visible', configurable: true });

  // the app closes right after an edit: the account gets the save, the answer is lost (collaudo of 7 December 2026).
  // The next save must not take this device's own save for another device's change.
  let lose = true;
  w1.fetch = function (url, opts) {
    const r = fetch(url, opts);
    if (lose && opts && opts.method === 'PUT' && /\/api\/lavori\//.test(url)) { lose = false; return r.then(function () { throw new TypeError('Failed to fetch'); }); }
    return r;
  };
  ta.value = ta.value + '\nVIA PERSA: 3';
  d1.getElementById('saved').textContent = '';
  ta.dispatchEvent(new w1.Event('input'));
  await until(function () { return !lose && /Senza internet/.test(d1.getElementById('saved').textContent); }, 8000, 'la risposta persa');
  ta.value = ta.value + '\nVIA DOPO: 5';
  ta.dispatchEvent(new w1.Event('input'));
  await until(function () { return /Salvato nel tuo account/.test(d1.getElementById('saved').textContent); }, 10000, 'salvato dopo la risposta persa');
  assert.ok(!answers1.asked, 'nessuna domanda «cambiato da un altro dispositivo» per il suo stesso salvataggio');
  assert.ok(/VIA DOPO/.test(ta.value), 'il lavoro resta quello del dispositivo');

  // device 2 (office computer): sign in, the work is there
  const two = device({ confirm: true });
  const w2 = two.window, d2 = w2.document;
  await wait(300);
  const in2 = d2.querySelectorAll('#gate-body input');
  in2[0].value = mail.toUpperCase(); in2[1].value = pass;  // with the e-mail instead of the name, capitals or not
  d2.querySelector('#gate-body form').dispatchEvent(new w2.Event('submit', { cancelable: true }));
  const openBtn = await until(function () {
    return [...d2.querySelectorAll('.works button')].find(function (b) { return b.textContent === 'Apri'; });
  }, 15000, 'i lavori dell\'account sul secondo dispositivo');
  assert.ok(!d2.getElementById('terms-tick'), 'condizioni accettate alla registrazione: non si chiedono sul secondo dispositivo');
  // the tutorial opened by itself on the first device: the account remembers it, so here it does not open
  // (World Rule «Parte da solo una volta sola», 8 December 2026: also in a browser that forgot)
  await wait(800);
  assert.ok(!d2.getElementById('dlg-tutorial').open, 'il tutorial già visto con l\'account non riparte su un dispositivo nuovo');
  assert.ok(w2.localStorage.getItem('casellino.tutorial'), 'il dispositivo nuovo prende dall\'account la versione vista');
  // the account only goes up: an older device cannot make the newer pages look unseen
  const token2 = JSON.parse(w2.localStorage.getItem('casellino.account')).token;
  const older = await (await fetch(API + '/api/tutorial', { method: 'POST', headers: { 'Content-Type': 'application/json', Authorization: 'Bearer ' + token2 },
    body: JSON.stringify({ versione: '0.1.0' }) })).json();
  assert.strictEqual(older.tutorial, w2.localStorage.getItem('casellino.tutorial'), 'l\'account tiene la versione più alta');
  openBtn.dispatchEvent(new w2.Event('click'));
  await until(function () { return /VIA DELLE ROSE/.test(d2.querySelector('textarea.route-text').value); });
  assert.strictEqual(d2.getElementById('zone').value, '9');

  // the phone goes on writing; the office computer, coming back on screen, opens the newer copy by itself
  ta.value = ta.value + '\nVIA DEL TELEFONO: 1';
  d1.getElementById('saved').textContent = '';
  ta.dispatchEvent(new w1.Event('input'));
  await until(function () { return /Salvato nel tuo account/.test(d1.getElementById('saved').textContent); }, 10000, 'salvato dal primo');
  d2.dispatchEvent(new w2.Event('visibilitychange'));
  await until(function () { return /VIA DEL TELEFONO/.test(d2.querySelector('textarea.route-text').value); }, 8000, 'il secondo prende la versione nuova');
  assert.ok(/Aggiornato dall'account/.test(d2.getElementById('saved').textContent));

  // a new user name: a wrong password does not sign out; then the name changes everywhere on this device
  const renamed = user + 'n';
  [...d2.querySelectorAll('.account-details button')].find(function (b) { return b.textContent === 'Cambia'; }).dispatchEvent(new w2.Event('click'));
  let fields = d2.querySelectorAll('.account-details input');
  fields[0].value = renamed; fields[1].value = 'sbagliata!!';
  d2.querySelector('.account-details form').dispatchEvent(new w2.Event('submit', { cancelable: true }));
  await until(function () { return /Password sbagliata/.test(d2.querySelector('.account-details').textContent); });
  assert.strictEqual(d2.getElementById('btn-account').textContent, '👤 ' + user, 'ancora dentro');
  fields[1].value = pass;
  d2.querySelector('.account-details form').dispatchEvent(new w2.Event('submit', { cancelable: true }));
  await until(function () { return d2.getElementById('btn-account').textContent === '👤 ' + renamed; });
  await until(function () { return /cambiare di nuovo dal/.test(d2.querySelector('.account-details').textContent); }, 8000, 'prossimo cambio');

  // sign out on the office computer, removing the work from it
  d2.getElementById('btn-account').dispatchEvent(new w2.Event('click'));
  [...d2.querySelectorAll('#account-body button')].find(function (b) { return b.textContent === 'Esci'; }).dispatchEvent(new w2.Event('click'));
  await until(function () { return d2.getElementById('btn-account').textContent === 'Accedi'; });
  assert.strictEqual(d2.querySelector('textarea.route-text').value, '', 'niente resta in ufficio');
  assert.strictEqual(w2.localStorage.getItem('casellino.progetto'), null);
  assert.strictEqual(w2.localStorage.getItem('casellino.account'), null);

  // a problem reported from the page: system written by itself, sent to the server
  d1.getElementById('btn-bug').dispatchEvent(new w1.Event('click'));
  await until(function () { return d1.getElementById('dlg-bug').open; }, 3000, 'finestra della segnalazione');
  d1.getElementById('bug-text').value = 'prova di segnalazione';
  d1.getElementById('bug-send').dispatchEvent(new w1.Event('click'));
  await until(function () { return !d1.getElementById('dlg-bug').open; }, 8000, 'segnalazione inviata');
  assert.ok(/Segnalazione inviata/.test(d1.querySelector('.toast').textContent));

  // the support, without an account (the office computer has just signed out)
  d2.getElementById('btn-support').dispatchEvent(new w2.Event('click'));
  assert.ok(d2.getElementById('dlg-support').open && /supporto\.casellino@gmail\.com/.test(d2.getElementById('dlg-support').textContent), 'il supporto con la sua email');
  d2.getElementById('support-email').value = mail;
  d2.getElementById('support-text').value = 'Come si mette una cascina?';
  d2.getElementById('support-send').dispatchEvent(new w2.Event('click'));
  await until(function () { return !d2.getElementById('dlg-support').open; }, 8000, 'messaggio al supporto');
  assert.ok(/Messaggio mandato/.test(d2.querySelector('.toast').textContent));

  // forgotten password on the office computer: a code by e-mail (on the PC the server gives it back and the page writes it)
  [...d2.querySelectorAll('#gate-body .tabs button')].find(function (b) { return b.textContent === 'Password dimenticata'; }).dispatchEvent(new w2.Event('click'));
  let form2 = d2.querySelector('#gate-body form');
  assert.strictEqual(form2.querySelector('button[type=submit]').textContent, 'Mandami il codice');
  fields = form2.querySelectorAll('input');
  assert.strictEqual(fields.length, 1, "basta l'email dell'account");
  fields[0].value = mail;
  form2.dispatchEvent(new w2.Event('submit', { cancelable: true }));
  await until(function () { return /Ti ho mandato un codice di 6 cifre a p\*\*\*@esempio\.it/.test(d2.getElementById('gate-body').textContent); }, 8000, 'codice mandato');
  form2 = d2.querySelector('#gate-body form');
  assert.ok(/^\d{6}$/.test(form2.querySelector('input[autocomplete=one-time-code]').value), 'il codice di prova è scritto');
  form2.querySelector('input[type=password]').value = pass;
  form2.dispatchEvent(new w2.Event('submit', { cancelable: true }));
  await until(function () { const t = d2.querySelector('.toast'); return t && /Password cambiata/.test(t.textContent); }, 8000, 'password cambiata');
  assert.strictEqual(d2.getElementById('btn-account').textContent, '👤 ' + renamed);

  // clean up: delete the test account
  await fetch(API + '/api/accedi', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ utente: renamed, password: pass }) })
    .then(function (r) { return r.json(); })
    .then(function (r) {
      return fetch(API + '/api/elimina-account', { method: 'POST', headers: { 'Content-Type': 'application/json', Authorization: 'Bearer ' + r.token }, body: JSON.stringify({ password: pass }) });
    });
  one.window.close(); two.window.close();
  console.log('Account nella pagina: tutte le prove superate');
})().catch(function (e) { console.error('FAIL ' + e.message); process.exitCode = 1; });
