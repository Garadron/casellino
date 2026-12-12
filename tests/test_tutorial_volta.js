// © 2026 Emmanuel Surace (Garadron). Uso gratuito non commerciale: vedi LICENSE e LICENZA.md.
// «Parte da solo una volta sola» (World Rule, 8 December 2026): the tutorial opens by itself the first time, after
// signing in, and never again: not at the second opening, not after Esci, not after an update (then the button says
// how many pages are new, and from there only those are shown). The account part (a new device, a browser that forgot)
// is in tests/test_account_pagina.js. Run:  node tests/test_tutorial_volta.js   (JSDOM_PATH as for test_pagina.js)
'use strict';
const fs = require('fs');
const path = require('path');
const assert = require('assert');
const { JSDOM } = require(process.env.JSDOM_PATH || 'jsdom');

const html = fs.readFileSync(path.join(__dirname, '..', 'Casellino.html'), 'utf8');
const VERSION = /window\.CASELLINO_VERSION = '([\d.]+)'/.exec(html)[1];
const wait = function (ms) { return new Promise(function (r) { setTimeout(r, ms); }); };

// One opening of the app, signed in, with what the device kept from before (`kept`). The server is not reachable.
async function opening(kept) {
  const dom = new JSDOM(html, {
    url: 'http://localhost/', runScripts: 'dangerously', pretendToBeVisual: true,
    beforeParse(win) {
      win.matchMedia = function () { return { matches: false, addEventListener() {} }; };
      win.TextEncoder = require('util').TextEncoder;
      win.HTMLDialogElement.prototype.showModal = function () { this.open = true; };
      win.HTMLDialogElement.prototype.close = function () { this.open = false; this.dispatchEvent(new win.Event('close')); };
      win.HTMLElement.prototype.scrollIntoView = function () {};
      win.CASELLINO_API = 'http://127.0.0.1:9';
      win.fetch = function () { return Promise.reject(new TypeError('Failed to fetch')); };
      win.localStorage.setItem('casellino.account', JSON.stringify({ token: 'prova', utente: 'prova' }));
      win.localStorage.setItem('casellino.condizioni', JSON.stringify({ prova: '2026-11-28' }));
      win.localStorage.setItem('casellino.novita', '99.0.0');
      Object.keys(kept || {}).forEach(function (k) { win.localStorage.setItem(k, kept[k]); });
    },
  });
  await wait(400);
  const win = dom.window, doc = win.document;
  return {
    win: win, doc: doc,
    open: function () { return doc.getElementById('dlg-tutorial').open; },
    count: function () { return doc.getElementById('tut-count').textContent; },
    badge: function () { const b = doc.getElementById('tut-new'); return b.hidden ? '' : b.textContent.trim(); },
    kept: function () { const out = {}; for (let i = 0; i < win.localStorage.length; i++) { const k = win.localStorage.key(i); out[k] = win.localStorage.getItem(k); } return out; },
    close: function () { dom.window.close(); },
  };
}

(async function () {
  // 1. the first time: it opens by itself, and counts as seen at once
  const one = await opening({});
  assert.ok(one.open(), 'la prima volta parte da solo');
  assert.strictEqual(one.count(), 'Passo 1 di 16');
  assert.strictEqual(one.kept()['casellino.tutorial'], VERSION, 'già segnato come visto, con la versione');
  one.doc.getElementById('tut-skip').dispatchEvent(new one.win.Event('click'));   // closed halfway with Esci
  assert.ok(!one.open(), 'Esci lo chiude');
  const kept = one.kept();
  one.close();

  // 2. the second opening, after Esci halfway: never again by itself, and no news on the button
  const two = await opening(kept);
  assert.ok(!two.open(), 'alla seconda apertura non parte');
  assert.strictEqual(two.badge(), '', 'niente novità sul tasto');
  two.doc.querySelector('.photo-btn').dispatchEvent(new two.win.Event('click'));
  assert.ok(!two.open(), 'nemmeno aprendo le foto');
  two.doc.getElementById('btn-tutorial').dispatchEvent(new two.win.Event('click'));
  assert.ok(two.open() && two.count() === 'Passo 1 di 16', 'dal tasto si riapre tutto');
  two.close();

  // 3. after an update (seen with v0.57.0): nothing opens; the button says how many pages are new
  const three = await opening({ 'casellino.tutorial': '0.57.0' });
  assert.ok(!three.open(), 'dopo un aggiornamento non si apre niente');
  assert.strictEqual(three.badge(), '· 4 novità', 'il tasto dice quante pagine sono nuove (cartello e zona baricentrica, la tastiera, alette, foto dei civici)');
  three.doc.getElementById('btn-tutorial').dispatchEvent(new three.win.Event('click'));
  assert.ok(three.open() && three.count() === 'Novità 1 di 4', 'dal tasto si vedono solo i passi nuovi');
  assert.ok(/cartello/i.test(three.doc.querySelector('#dlg-tutorial .tut-page:not([hidden])').textContent), 'la prima novità');
  three.doc.getElementById('tut-next').dispatchEvent(new three.win.Event('click'));
  assert.strictEqual(three.count(), 'Novità 2 di 4');
  three.doc.getElementById('tut-next').dispatchEvent(new three.win.Event('click'));
  assert.strictEqual(three.count(), 'Novità 3 di 4');
  three.doc.getElementById('tut-next').dispatchEvent(new three.win.Event('click'));
  assert.strictEqual(three.count(), 'Novità 4 di 4');
  three.doc.getElementById('tut-next').dispatchEvent(new three.win.Event('click'));   // «Ho capito»
  assert.ok(!three.open(), 'finite le novità si chiude');
  assert.strictEqual(three.badge(), '', 'guardate le novità, la scritta sparisce');
  three.doc.getElementById('btn-tutorial').dispatchEvent(new three.win.Event('click'));
  assert.strictEqual(three.count(), 'Passo 1 di 16', 'poi il tasto riapre tutto');
  three.close();

  // 4. a device of before v0.62.0 kept only «seen»: no opening, the pages since v0.52.0 count as new
  const four = await opening({ 'casellino.tutorial': '1' });
  assert.ok(!four.open(), 'chi l\'aveva già visto non lo rivede da solo');
  assert.strictEqual(four.badge(), '· 5 novità');
  four.close();

  console.log('Tutorial una volta sola: tutte le prove superate');
})().catch(function (e) { console.error(e); process.exit(1); });
