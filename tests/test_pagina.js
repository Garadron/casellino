// © 2026 Emmanuel Surace (Garadron). Uso gratuito non commerciale: vedi LICENSE e LICENZA.md.
// Smoke test of the page in a simulated browser (jsdom).
// Needs jsdom, installed anywhere:  npm install jsdom   (then JSDOM_PATH=<that folder>/node_modules/jsdom)
// Run:  node tests/test_pagina.js
'use strict';
const fs = require('fs');
const path = require('path');
const assert = require('assert');
const { JSDOM } = require(process.env.JSDOM_PATH || 'jsdom');

const html = fs.readFileSync(path.join(__dirname, '..', 'Casellino.html'), 'utf8');
const blobs = [];
const fakeRec = { last: null, started: 0, stopped: 0 };
const swChange = [];
const dom = new JSDOM(html, {
  url: 'http://localhost/#esempio',
  runScripts: 'dangerously',
  pretendToBeVisual: true,
  beforeParse(win) {
    win.matchMedia = function () { return { matches: false, addEventListener() {} }; };
    win.TextEncoder = require('util').TextEncoder; // real browsers have it, jsdom does not
    win.HTMLDialogElement.prototype.showModal = function () { this.open = true; };
    win.HTMLDialogElement.prototype.close = function () { this.open = false; };
    win.URL.createObjectURL = function (b) { blobs.push(b); return 'blob:x'; };
    win.URL.revokeObjectURL = function () {};
    win.HTMLAnchorElement.prototype.click = function () {};
    win.HTMLElement.prototype.scrollIntoView = function () {};
    // already signed in, the news already seen (entering is tried in test_accesso.js)
    win.localStorage.setItem('casellino.account', JSON.stringify({ token: 'prova', utente: 'prova' }));
    win.localStorage.setItem('casellino.novita', '99.0.0');
    win.localStorage.setItem('casellino.tutorial', '99.0.0');   // already seen: it opens only from its button
    win.localStorage.setItem('casellino.condizioni', JSON.stringify({ prova: '2026-11-28' }));
    // the voice recognition of the phone, pretended: the test says the words
    win.webkitSpeechRecognition = function () {
      fakeRec.last = this;
      this.start = function () { fakeRec.started++; };
      this.stop = function () { fakeRec.stopped++; };
    };
    // a service worker that is already there, to try an update of the program
    Object.defineProperty(win.navigator, 'serviceWorker', { value: { controller: {}, register: function () { return Promise.resolve({ update: function () { return Promise.resolve(); } }); },
      addEventListener: function (type, fn) { if (type === 'controllerchange') swChange.push(fn); } } });
    // the device position, as a phone at the office would give it
    Object.defineProperty(win.navigator, 'geolocation', { value: { getCurrentPosition: function (ok) { ok({ coords: { latitude: 45.25, longitude: 9.35 } }); } } });
  },
});
const win = dom.window;
const doc = win.document;
const wait = function (ms) { return new Promise(function (r) { setTimeout(r, ms); }); };
const text = function (sel) { return doc.querySelector(sel).textContent; };

function caretAt(ta, needle, offset) {
  const pos = ta.value.indexOf(needle) + (offset || 0);
  assert.ok(pos >= 0, 'non trovo ' + needle);
  ta.setSelectionRange(pos, pos);
  ta.dispatchEvent(new win.Event('click'));
}

(async function () {
  await wait(300);
  const ta = doc.querySelector('textarea.route-text');
  assert.ok(ta.value.indexOf('VIA DEI TIGLI') >= 0, 'esempio caricato');
  assert.strictEqual(doc.querySelectorAll('#strips .fila').length, 4, 'quattro file');
  assert.deepStrictEqual([...doc.querySelectorAll('#strips .strip-head b')].slice(0, 2).map(function (b) { return b.textContent; }),
    ['Casellario', 'Ala B'], 'in ogni fila prima il casellario, poi l\'ala a destra');

  caretAt(ta, 'VIA DEL CANALE: 2/4, 6/8', 'VIA DEL CANALE: 2/4, '.length + 1);
  await wait(150);
  assert.ok(/Sei qui: Fila 1 · Casellario · casella 64 di 91/.test(text('.now-title')), text('.now-title'));
  // the pigeonhole "6/8": one cell split by a diagonal line, 6 upper-left and 8 lower-right
  assert.deepStrictEqual([...doc.querySelectorAll('.now .here-cell')].map(function (c) { return c.querySelector('.d1').textContent + '|' + c.querySelector('.d2').textContent; }), ['6|8'], 'casella segnata, divisa in obliquo');

  caretAt(ta, 'VIA DELLE ROSE: 13..21', 'VIA DELLE ROSE: 1'.length);
  await wait(150);
  assert.ok(/Sei qui: Fila 1 · Ala B · casella 1 di 33/.test(text('.now-title')), text('.now-title'));
  assert.ok(/VIA DELLE ROSE 13, Borgo Esempio/.test(text('.here')), text('.here'));

  doc.querySelector('#strips .cell.top').dispatchEvent(new win.Event('click'));
  await wait(50);
  assert.strictEqual(doc.getElementById('selection-card').hidden, false, 'scheda della casella');
  assert.ok(/VIA DEI TIGLI/.test(text('#selection')), text('#selection'));
  // who lives at the number: written by hand, kept only on this device, locked photos
  const res = doc.querySelector('#selection .resident');
  assert.ok(res && /Nessun nominativo/.test(res.textContent), 'i nominativi del civico');
  res.querySelector('input').value = '  Mario   Rossi ';
  res.querySelector('form').dispatchEvent(new win.Event('submit', { cancelable: true }));
  assert.ok(/Mario Rossi/.test(text('#selection .resident-names')) && /Ultimo controllo: .*\(oggi\)/.test(text('#selection .resident')), 'scritto, con la data');
  const residents = JSON.parse(win.localStorage.getItem(Object.keys(win.localStorage).find(function (k) { return /^casellino\.nominativi/.test(k); })));
  assert.ok(Object.keys(residents).some(function (k) { return /VIA DEI TIGLI.*#1$/.test(k) && residents[k].nomi[0] === 'Mario Rossi'; }), 'sul dispositivo: ' + JSON.stringify(residents));
  assert.ok(!/Mario Rossi/.test(win.localStorage.getItem('casellino.progetto')), 'non nel lavoro, che va nell\'account');
  // the photos of entry-phone and letter boxes, unlocked for the trial version (11 December 2026)
  const photoBtn = doc.querySelector('#selection .resident-photo');
  assert.ok(!/\bnull\b/.test(text('#selection .resident')), 'niente «null» scritto nella scheda (c\'era dalla v0.58.0)');
  assert.ok(photoBtn && !photoBtn.disabled && doc.querySelector('#selection .resident input[type=file][accept="image/*"]'), 'le foto si aggiungono');
  // the entry-phone: there and working, there but broken, not there
  const phone = doc.querySelector('#selection .resident select');
  assert.deepStrictEqual([...phone.options].map(function (o) { return o.value; }), ['', 'funziona', 'guasto', 'no'], 'il citofono funziona o no');
  phone.value = 'guasto';
  phone.dispatchEvent(new win.Event('change'));
  const residents2 = JSON.parse(win.localStorage.getItem(Object.keys(win.localStorage).find(function (k) { return /^casellino\.nominativi/.test(k); })));
  assert.ok(Object.keys(residents2).some(function (k) { return residents2[k].citofono === 'guasto'; }), 'citofono che non funziona, sul dispositivo');

  const before = text('.route .used');
  ta.value = 'VIA NUOVA: 1, 2, 3\n' + ta.value;
  ta.dispatchEvent(new win.Event('input'));
  await wait(900); // the route updates after 150 ms, the side panel after another 250 ms
  assert.notStrictEqual(text('.route .used'), before, 'il conto cambia scrivendo');
  assert.ok(/VIA NUOVA/.test(text('#streets')), 'la via nuova compare nell\'elenco');

  // lock the checked route: the text cannot change, then unlock
  win.confirm = function () { return true; };
  [...doc.querySelectorAll('.route-actions button')].find(function (b) { return /Blocca/.test(b.textContent); }).dispatchEvent(new win.Event('click'));
  assert.ok(doc.querySelector('textarea.route-text').readOnly, 'giro bloccato');
  assert.ok(/bloccato/.test(text('.locked-banner')));
  assert.strictEqual(doc.querySelector('.photo-btn'), null, 'niente foto sul giro bloccato');
  [...doc.querySelectorAll('.locked-banner button')][0].dispatchEvent(new win.Event('click'));
  assert.strictEqual(doc.querySelector('textarea.route-text').readOnly, false, 'sbloccato');

  // the three ways to print
  ['btn-pdf', 'btn-excel', 'btn-excel-model'].forEach(function (id) { doc.getElementById(id).dispatchEvent(new win.Event('click')); });
  const toastText = doc.querySelector('.toast') ? doc.querySelector('.toast').textContent : '';
  assert.strictEqual(blobs.length, 3, 'PDF, Excel e Excel come il modello: ' + toastText);
  assert.strictEqual(blobs[0].type, 'application/pdf');
  assert.ok(blobs.every(function (b) { return b.size > 5000; }), 'file non vuoti');
  // "per piani" instead of "per moduli": another PDF, and the choice is remembered
  const piani = doc.querySelector('input[name="print-layout"][value="piani"]');
  piani.checked = true;
  piani.dispatchEvent(new win.Event('change'));
  doc.getElementById('btn-pdf').dispatchEvent(new win.Event('click'));
  assert.strictEqual(blobs.length, 4);
  assert.notStrictEqual(blobs[3].size, blobs[0].size, 'per piani il PDF è diverso');
  assert.strictEqual(win.localStorage.getItem('casellino.stampa'), 'piani');

  // "Lo consegna un collega": the number at the cursor gets a "*" and its pigeonhole is underlined; pressed again, it goes
  const other = [...doc.querySelectorAll('.route-actions button')].find(function (b) { return /Lo consegna un collega/.test(b.textContent); });
  const rb = doc.querySelector('textarea.route-text');
  const at = rb.value.indexOf('VIA DELLE ROSE: 1/3') + 'VIA DELLE ROSE: 1'.length;
  rb.setSelectionRange(at, at);
  other.dispatchEvent(new win.Event('click'));
  assert.ok(/VIA DELLE ROSE: 1\/3\*, 5\/7/.test(rb.value), 'segnato con *');
  assert.ok(doc.querySelectorAll('.cell.top.other').length >= 1, 'casella sottolineata');
  const at2 = rb.value.indexOf('1/3*') + 1;
  rb.setSelectionRange(at2, at2);
  other.dispatchEvent(new win.Event('click'));
  assert.ok(/VIA DELLE ROSE: 1\/3, 5\/7/.test(rb.value), 'tolto');
  // a selection marks every number in it
  const from = rb.value.indexOf('VIA DELLE ROSE: ') + 'VIA DELLE ROSE: '.length;
  rb.setSelectionRange(from, from + '1/3, 5/7'.length);
  other.dispatchEvent(new win.Event('click'));
  assert.ok(/VIA DELLE ROSE: 1\/3\*, 5\/7\*, 9,/.test(rb.value), rb.value.split('\n').find(function (l) { return /ROSE: 1/.test(l); }));
  rb.setSelectionRange(from, from + '1/3*, 5/7*'.length);
  other.dispatchEvent(new win.Event('click'));
  assert.ok(/VIA DELLE ROSE: 1\/3, 5\/7, 9,/.test(rb.value));
  // from the phone: tap the pigeonhole on the strip, then the button; a series is written out, only that one marked
  const three = [...doc.querySelectorAll('.cell.top')].find(function (el) { return el.textContent === '3' && /VIA DEI TIGLI/.test(el.title); });
  three.dispatchEvent(new win.Event('click'));
  doc.querySelector('#selection .colleague-btn').dispatchEvent(new win.Event('click'));
  assert.ok(/^VIA DEI TIGLI: 1, 3\*, 5, 7, 9, 11, 13, 15, 14\.\.2$/m.test(rb.value), 'segnata solo la 3');
  assert.ok(/La consegna un collega/.test(text('#selection .colleague-btn')), 'il pulsante dice che è segnata');
  doc.querySelector('#selection .colleague-btn').dispatchEvent(new win.Event('click'));
  assert.ok(/^VIA DEI TIGLI: 1, 3, 5, 7, 9, 11, 13, 15, 14\.\.2$/m.test(rb.value), 'tolto');
  // the link symbols: tap a pigeonhole, «Lega», tap another one (another street): the same symbol on both
  const cellOf = function (num, street) {
    return [...doc.querySelectorAll('#strips .cell.top')].find(function (el) { return el.textContent === num && new RegExp(street).test(el.title); });
  };
  cellOf('5', 'VIA DEI TIGLI').dispatchEvent(new win.Event('click'));
  doc.querySelector('#selection .tie-btn').dispatchEvent(new win.Event('click'));
  assert.ok(doc.querySelector('.link-bar'), "la barra dice di toccare l'altra casella");
  cellOf('9', 'VIA DELLE ROSE').dispatchEvent(new win.Event('click'));
  assert.ok(/^VIA DEI TIGLI: 1, 3, 5@1, 7, 9, 11, 13, 15, 14\.\.2$/m.test(rb.value) && /VIA DELLE ROSE: 1\/3, 5\/7, 9@1,/.test(rb.value), 'stesso numero nel testo: ' + rb.value);
  assert.ok(!doc.querySelector('.link-bar'), 'la barra se ne va');
  assert.strictEqual(doc.querySelectorAll('#strips .cell.top.linked .link-sym').length, 2, 'il simbolino su tutte e due');
  assert.ok(/Simbolino 1 .*legata a VIA DEI TIGLI 5/.test(text('#selection')), text('#selection'));
  // the stickers: the choice in «Stampa» is kept in the work, and the PDF of the stickers is made
  const printMenu = doc.querySelector('.print-menu');
  printMenu.open = true;
  printMenu.dispatchEvent(new win.Event('toggle'));
  assert.ok(!doc.getElementById('link-print').hidden, 'in Stampa la scelta dei simbolini');
  const sticky = doc.querySelector('input[name="link-print"][value="adesivi"]');
  sticky.checked = true;
  sticky.dispatchEvent(new win.Event('change', { bubbles: true }));
  const blobsSticker = blobs.length;
  doc.getElementById('btn-stickers').dispatchEvent(new win.Event('click'));
  assert.ok(blobs.length === blobsSticker + 1 && blobs[blobsSticker].type === 'application/pdf', 'il PDF degli adesivi');
  doc.querySelector('input[name="link-print"][value="strisce"]').checked = true;
  doc.querySelector('input[name="link-print"][value="strisce"]').dispatchEvent(new win.Event('change', { bubbles: true }));
  doc.querySelector('#selection .unlink-btn').dispatchEvent(new win.Event('click'));
  assert.ok(!/@/.test(rb.value) && doc.querySelectorAll('#strips .link-sym').length === 0, 'tolto da tutte e due');
  // the anomaly check: shows the numbers out of order and changes nothing
  const routeBefore = rb.value;
  rb.value = rb.value.replace('VIA DEI TIGLI: 1, 3, 5, 7, 9,', 'VIA DEI TIGLI: 1, 3, 5, 9, 7,');
  rb.dispatchEvent(new win.Event('input'));
  const routeOdd = rb.value;
  doc.querySelector('.route-actions .anomalies-btn').dispatchEvent(new win.Event('click'));
  assert.ok(doc.getElementById('dlg-anomalies').open, 'si apre il controllo');
  assert.ok(/VIA DEI TIGLI/.test(text('#anomalies-list')) && /Il 9 è fuori posto: sta tra il 5 e il 7/.test(text('#anomalies-list')), text('#anomalies-list'));
  assert.strictEqual(doc.querySelectorAll('#anomalies-list mark').length, 1, 'un civico in giallo');
  assert.strictEqual(rb.value, routeOdd, 'non cambia niente');
  doc.getElementById('dlg-anomalies').close();
  rb.value = rb.value.replace('VIA DEI TIGLI: 1, 3, 5, 9, 7,', 'VIA DEI TIGLI: 1, 3, 3, 5, 7, 9,');
  rb.dispatchEvent(new win.Event('input'));
  doc.querySelector('.route-actions .anomalies-btn').dispatchEvent(new win.Event('click'));
  assert.ok(/Civici ripetuti/.test(text('#anomalies-list')) && /VIA DEI TIGLI 3 è scritto 2 volte/.test(text('#anomalies-list')) &&
    /1 civico ripetuto/.test(text('#anomalies-sum')), text('#anomalies-sum') + ' / ' + text('#anomalies-list'));
  doc.getElementById('dlg-anomalies').close();
  rb.value = routeBefore;
  rb.dispatchEvent(new win.Event('input'));
  doc.getElementById('btn-anomalies-menu').dispatchEvent(new win.Event('click'));
  assert.ok(/Nessuna anomalia/.test(text('#anomalies-sum')), 'l\'esempio è in ordine: ' + text('#anomalies-list'));
  doc.getElementById('dlg-anomalies').close();
  // the dictation: first the warning, then where to start, a draft until «Fatto»
  const routeVoice = rb.value;
  const closeWith = function (id, value) {
    const d = doc.getElementById(id);
    d.returnValue = value;
    d.close();
    d.dispatchEvent(new win.Event('close'));
  };
  doc.querySelector('.route-actions .voice-btn').dispatchEvent(new win.Event('click'));
  assert.ok(doc.getElementById('dlg-voice-warn').open && /in silenzio/.test(text('#voice-warn-text')), 'prima l\'avviso del silenzio');
  closeWith('dlg-voice-warn', 'ok');
  assert.ok(doc.getElementById('dlg-voice-start').open && /Di solito si continua dalla fine/.test(text('#voice-start-note')), 'da dove dettare');
  closeWith('dlg-voice-start', 'end');
  assert.ok(doc.getElementById('dlg-voice').open && /Continui dalla fine/.test(text('#voice-where')), 'si apre il dettato');
  assert.ok(doc.getElementById('dlg-voice-tut').open && text('#vt-count') === '2 di 12', 'la prima volta il tutorial del dettato: ' + text('#vt-count'));
  for (let k = 0; k < 10; k++) {
    assert.ok(text('#vt-pages').length > 40, 'pagina ' + text('#vt-count') + ' piena');
    if (/Guarda una prova/.test(text('#vt-pages'))) {
      await wait(3300);
      assert.ok(doc.querySelector('#vt-pages .vt-said') && doc.querySelectorAll('#vt-pages .cell.top').length >= 2, 'la prova dal vivo: la striscia cresce');
    }
    doc.getElementById('vt-next').dispatchEvent(new win.Event('click'));
  }
  assert.strictEqual(text('#vt-next'), 'Ho capito ✓', 'ultima pagina del tutorial del dettato');
  doc.getElementById('vt-back').dispatchEvent(new win.Event('click'));
  doc.getElementById('vt-exit').dispatchEvent(new win.Event('click'));
  closeWith('dlg-voice-tut', '');
  const rules = doc.querySelectorAll('#voice-rules .voice-rule');
  assert.ok(rules.length >= 18 && Array.prototype.every.call(rules, function (r) { return r.querySelector('.cell'); }), 'ogni regola ha la sua striscia');
  doc.getElementById('voice-mic').dispatchEvent(new win.Event('click'));
  assert.ok(fakeRec.last && fakeRec.started > 0 && /Pausa/.test(text('#voice-mic')), 'ascolta');
  const said = function (words) { fakeRec.last.onresult({ resultIndex: 0, results: [Object.assign([{ transcript: words }], { isFinal: true })] }); };
  said('via dei Tigli 41 due caselle lo do al collega 43 43');
  await wait(250);
  assert.ok(/2 caselle nuove/.test(text('#voice-info')) && /41 \(2\)\*, 43/.test(text('#voice-info')), text('#voice-info'));
  assert.strictEqual(doc.querySelectorAll('#voice-strip .cell.fresh').length, 2, 'le caselle nuove nell\'anteprima');
  assert.strictEqual(rb.value, routeVoice, 'finché non premi Fatto il giro non cambia');
  doc.getElementById('voice-mic').dispatchEvent(new win.Event('click'));
  assert.ok(/Ascolta/.test(text('#voice-mic')), 'pausa');
  const vt = doc.getElementById('voice-text');
  vt.value += ' 45 cancella 47 pippo';
  vt.dispatchEvent(new win.Event('input'));
  await wait(250);
  assert.ok(/3 caselle nuove/.test(text('#voice-info')) && /pippo/.test(text('#voice-notes')), text('#voice-info') + ' / ' + text('#voice-notes'));
  doc.getElementById('voice-undo').dispatchEvent(new win.Event('click'));
  assert.ok(!/47/.test(vt.value) && /2 caselle nuove/.test(text('#voice-info')), 'togli l\'ultima: ' + vt.value);
  doc.getElementById('voice-done').dispatchEvent(new win.Event('click'));
  assert.ok(!doc.getElementById('dlg-voice').open && /41 \(2\)\*, 43\s*$/.test(rb.value), 'Fatto: nel giro, alla fine');
  // a pigeonhole changed by voice: only that one
  const linesBefore = rb.value.split('\n').length;
  doc.querySelector('#strips .cell.top').dispatchEvent(new win.Event('click'));
  const changeBtn = Array.prototype.find.call(doc.querySelectorAll('#selection button'), function (b) { return /Cambiala a voce/.test(b.textContent); });
  changeBtn.dispatchEvent(new win.Event('click'));
  assert.ok(/Cambi:/.test(text('#voice-where')), 'cambia una casella');
  said('8 collega');
  await wait(250);
  doc.getElementById('voice-done').dispatchEvent(new win.Event('click'));
  assert.ok(rb.value.split('\n').length === linesBefore && /8\*/.test(rb.value), 'cambiata solo quella: ' + rb.value.split('\n')[0]);
  // from a point: the bar asks to touch the pigeonhole
  doc.getElementById('btn-voice-menu').dispatchEvent(new win.Event('click'));
  closeWith('dlg-voice-start', 'after');
  assert.ok(/Tocca nella striscia la casella dopo cui aggiungere/.test(text('.link-bar')), 'tocca la casella');
  doc.querySelector('#strips .cell.top').dispatchEvent(new win.Event('click'));
  assert.ok(doc.getElementById('dlg-voice').open && /Dopo:/.test(text('#voice-where')) && !doc.querySelector('.link-bar'), 'detta da qui');
  doc.getElementById('voice-cancel').dispatchEvent(new win.Event('click'));
  assert.ok(!doc.getElementById('dlg-voice').open, 'annulla senza niente detto');
  rb.value = routeVoice;
  rb.dispatchEvent(new win.Event('input'));
  // long press on a button: the little window that explains it, and the button is not pressed
  const pdfButton = doc.getElementById('btn-pdf');
  const blobsHold = blobs.length;
  pdfButton.dispatchEvent(new win.Event('pointerdown', { bubbles: true }));
  await wait(700);
  assert.ok(doc.getElementById('dlg-hint').open && /PDF/.test(text('#hint-title')) && /A che serve/.test(text('#hint-text')), 'tieni premuto: la spiegazione');
  pdfButton.dispatchEvent(new win.Event('pointerup', { bubbles: true }));
  pdfButton.dispatchEvent(new win.Event('click', { bubbles: true, cancelable: true }));
  assert.strictEqual(blobs.length, blobsHold, 'il tasto tenuto premuto non parte');
  doc.getElementById('dlg-hint').close();
  await wait(1000);
  rb.value = rb.value.replace('VIA DEI TIGLI: 1, 3, 5, 7, 9, 11, 13, 15, 14..2', 'VIA DEI TIGLI: 1..15, 14..2');
  rb.dispatchEvent(new win.Event('input'));

  // a pigeonhole with two numbers against the way of the street: one button puts it right
  rb.value = rb.value.replace('VIA DELLE ROSE: 1/3, 5/7,', 'VIA DELLE ROSE: 1/3, 7/5,');
  rb.dispatchEvent(new win.Event('input'));
  await wait(400);
  const turnedNote = [...doc.querySelectorAll('li.soft')].find(function (li) { return /al contrario del verso della via/.test(li.textContent); });
  assert.ok(turnedNote && /7\/5 → 5\/7/.test(turnedNote.textContent), 'avviso con l\'esempio');
  [...turnedNote.querySelectorAll('button')].find(function (b) { return /Mettile in ordine/.test(b.textContent); }).dispatchEvent(new win.Event('click'));
  assert.ok(/VIA DELLE ROSE: 1\/3, 5\/7,/.test(rb.value), 'rimessa in ordine');

  // leaving the app (another app, or closing it) saves at once, without waiting
  const routeBox = doc.querySelector('textarea.route-text');
  routeBox.value = routeBox.value + '\nVIA SALVATA SUBITO: 1';
  routeBox.dispatchEvent(new win.Event('input'));
  Object.defineProperty(doc, 'visibilityState', { value: 'hidden', configurable: true });
  doc.dispatchEvent(new win.Event('visibilitychange'));
  assert.ok(/VIA SALVATA SUBITO/.test(win.localStorage.getItem('casellino.progetto')), 'salvato appena si esce');
  Object.defineProperty(doc, 'visibilityState', { value: 'visible', configurable: true });
  routeBox.value = routeBox.value.replace('\nVIA SALVATA SUBITO: 1', '');
  routeBox.dispatchEvent(new win.Event('input'));

  // a street name corrected from the list of streets: the round changes, the numbers stay
  assert.ok(!/null|undefined/.test(text('#streets')), "niente parole del programma nell'elenco");
  const tigli = [...doc.querySelectorAll('#streets li')].find(function (li) { return /^VIA DEI TIGLI$/.test((li.querySelector('.nm') || {}).textContent || ''); });
  tigli.querySelector('.pen').dispatchEvent(new win.Event('click'));
  const box = tigli.querySelector('.rename-street input');
  assert.strictEqual(box.value, 'VIA DEI TIGLI');
  box.value = 'VIA DEI TIGLI ROSSI';
  tigli.querySelector('.rename-street').dispatchEvent(new win.Event('submit', { cancelable: true }));
  const route = doc.querySelector('textarea.route-text').value;
  assert.ok(/^VIA DEI TIGLI ROSSI: 1\.\.15, 14\.\.2$/m.test(route), 'il giro ha il nome nuovo, con gli stessi civici');
  assert.ok(!/^VIA DEI TIGLI:/m.test(route));
  assert.ok([...doc.querySelectorAll('#streets .nm')].some(function (b) { return b.textContent === 'VIA DEI TIGLI ROSSI'; }), 'e anche l\'elenco');
  assert.ok(/Nome corretto in \d+ righe/.test(doc.querySelector('.toast').textContent));

  // the office: name, address, and its point from the device position (the address is kept)
  doc.getElementById('depot-name').value = 'Centro di Borgo Esempio';
  doc.getElementById('depot-name').dispatchEvent(new win.Event('input'));
  [['depot-town', 'Borgo Esempio'], ['depot-street', 'Via Esempio'], ['depot-number', '1']].forEach(function (f) {
    doc.getElementById(f[0]).value = f[1];
    doc.getElementById(f[0]).dispatchEvent(new win.Event('input'));
  });
  assert.ok(/Non ancora sulla mappa/.test(text('#depot-status')));
  doc.getElementById('btn-depot-gps').dispatchEvent(new win.Event('click'));
  assert.ok(/dalla tua posizione/.test(text('#depot-status')), text('#depot-status'));
  assert.ok(/Cerca dall/.test(text('#btn-depot-find')));
  await wait(1200);  // saved on the device after a moment
  const kept = JSON.parse(win.localStorage.getItem('casellino.progetto'));
  assert.strictEqual(kept.depotName, 'Centro di Borgo Esempio');
  assert.deepStrictEqual(kept.depotPoint, { lat: 45.25, lon: 9.35, found: 'gps' });
  assert.strictEqual(kept.depot, 'Via Esempio 1, Borgo Esempio', 'the address written stays');
  assert.deepStrictEqual(kept.depotAddr, { comune: 'Borgo Esempio', provincia: '', via: 'Via Esempio', civico: '1' });
  // the point from coordinates pasted from Google Maps
  doc.getElementById('depot-coords-in').value = '45.4321, 9.5678';
  doc.getElementById('depot-coords-in').dispatchEvent(new win.Event('input'));
  assert.ok(/messo a mano/.test(text('#depot-status')), text('#depot-status'));
  await wait(600);
  assert.deepStrictEqual(JSON.parse(win.localStorage.getItem('casellino.progetto')).depotPoint, { lat: 45.4321, lon: 9.5678, found: 'mano' });
  // the province: capitals, two letters
  doc.getElementById('depot-prov').value = 'cr';
  doc.getElementById('depot-prov').dispatchEvent(new win.Event('input'));
  assert.strictEqual(doc.getElementById('depot-prov').value, 'CR');

  // the photo reader opens from the big button and from the menu; the tutorial no longer opens with it
  doc.querySelector('.photo-btn').dispatchEvent(new win.Event('click'));
  assert.ok(doc.getElementById('dlg-foto').open, 'finestra delle foto dal pulsante');
  const tut = doc.getElementById('dlg-tutorial');
  assert.ok(!tut.open, 'le foto non aprono il tutorial: parte da solo solo la prima volta, dopo l\'entrata');
  assert.ok(doc.getElementById('tut-new').hidden, 'tutto già visto: niente novità sul tasto');
  doc.getElementById('btn-tutorial').dispatchEvent(new win.Event('click'));
  assert.strictEqual(text('#tut-count'), 'Passo 1 di 16');
  assert.ok(doc.getElementById('tut-back').hidden, 'sulla prima pagina niente «indietro»');
  doc.getElementById('tut-next').dispatchEvent(new win.Event('click'));
  assert.strictEqual(text('#tut-count'), 'Passo 2 di 16', 'Avanti va avanti');
  assert.strictEqual(doc.querySelectorAll('#dlg-tutorial .tut-page:not([hidden])').length, 1, 'una pagina alla volta');
  doc.getElementById('tut-skip').dispatchEvent(new win.Event('click'));
  assert.ok(!tut.open, 'Esci lo chiude');
  doc.getElementById('btn-tutorial').dispatchEvent(new win.Event('click'));
  assert.ok(tut.open && text('#tut-count') === 'Passo 1 di 16', 'il tasto in alto lo riapre dall\'inizio');
  for (let k = 0; k < 15; k++) doc.getElementById('tut-next').dispatchEvent(new win.Event('click'));
  assert.strictEqual(text('#tut-next'), 'Ho capito ✓', 'sull\'ultima pagina');
  assert.ok(/Come si scrive/.test(text('#dlg-tutorial .tut-page:not([hidden])')), 'alla fine il rimando a «Come si scrive»');
  // every button the tutorial lights up is still in the page (the lighting itself: tests/prova_tutorial_edge.py)
  const lit = doc.querySelectorAll('#dlg-tutorial .tut-page[data-tasto]');
  assert.ok(lit.length >= 5, 'il tutorial illumina i tasti veri');
  lit.forEach(function (p) { assert.ok(doc.querySelector(p.dataset.tasto), 'il tasto del tutorial c\'è: ' + p.dataset.tasto); });
  doc.getElementById('tut-help').dispatchEvent(new win.Event('click'));
  assert.ok(!tut.open && doc.getElementById('dlg-help').open, 'apre «Come si scrive»');
  doc.getElementById('dlg-help').open = false;
  doc.getElementById('dlg-foto').open = false;
  doc.getElementById('btn-photos').dispatchEvent(new win.Event('click'));
  assert.ok(doc.getElementById('dlg-foto').open, 'finestra delle foto dal menu');
  assert.ok(doc.getElementById('foto-first').hidden, 'il riquadro della prima foto compare solo con le foto');
  assert.strictEqual(doc.getElementById('foto-target').value, '0', 'la sottozona aperta è già scelta');
  doc.getElementById('dlg-foto').open = false;

  // the drawing of the whole frame: two modules (casello, ala B), then one more casello
  const ov = doc.getElementById('overview-card');
  ov.open = true;
  ov.dispatchEvent(new win.Event('toggle'));
  await wait(50);
  assert.strictEqual(doc.querySelectorAll('.wall-chip').length, 2, 'due moduli nel disegno');
  assert.ok(doc.querySelector('#overview svg'), 'disegno fatto');
  [...doc.querySelectorAll('#wall-tools button')].find(function (b) { return b.textContent === '+ Casellario'; }).dispatchEvent(new win.Event('click'));
  await wait(50);
  assert.strictEqual(doc.querySelectorAll('.wall-chip').length, 3, 'tre moduli dopo + Casellario');
  assert.ok(/disegno del mobile/.test(text('#subzone')), 'i moduli ora si scelgono nel disegno');
  assert.ok([...doc.querySelectorAll('.pen')].length >= 2, 'matite e gomma');

  // the list of streets shows the open sub-zone only
  const names = function () { return [...doc.querySelectorAll('#streets .nm')].map(function (b) { return b.textContent; }); };
  assert.ok(names().indexOf('VIA DELLE ROSE') >= 0);
  [...doc.querySelectorAll('#tabs button')].find(function (b) { return b.textContent === '+ Sottozona'; }).dispatchEvent(new win.Event('click'));
  const routeB = doc.querySelector('textarea.route-text');
  routeB.value = 'VIA SOLO DELLA B: 1, 2\nC.NA UNO / C.NA DUE (2)';
  routeB.dispatchEvent(new win.Event('input'));
  await wait(900);
  assert.deepStrictEqual(names(), ['C.NA DUE (con C.NA UNO)', 'C.NA UNO', 'VIA SOLO DELLA B'], "nella sottozona nuova solo le sue vie, anche il secondo nome di una casella");
  [...doc.querySelectorAll('#tabs button')].find(function (b) { return /9A/.test(b.textContent); }).dispatchEvent(new win.Event('click'));
  await wait(900);
  assert.ok(names().indexOf('VIA SOLO DELLA B') < 0 && names().indexOf('VIA DELLE ROSE') >= 0, 'nella 9A le vie della 9A');
  assert.ok(/della 9A/.test(text('#streets-zone')));
  // in the strips: the two names one above the other
  const route9A = doc.querySelector('textarea.route-text');
  route9A.value = 'C.NA UNO / C.NA DUE (2)\n' + route9A.value;
  route9A.dispatchEvent(new win.Event('input'));
  await wait(900);
  assert.ok([...doc.querySelectorAll('.cell.run.two')].some(function (el) { return /C\.NA UNO/.test(el.textContent) && /C\.NA DUE/.test(el.textContent); }), 'due nomi nella stessa casella');

  // photos read: the lines go to the chosen sub-zone; after "# sottozona 9C" (a sign in the photos) to a new 9C
  doc.getElementById('btn-photos').dispatchEvent(new win.Event('click'));
  doc.getElementById('foto-result').value = 'VIA DA FOTO: 1, 3\n# sottozona 9C (cartello nella foto 3)\nVIA DELLA C: 2, 4\n' +
    '# sottozona 9D (cartello nella foto 5)\n# foto 6: itinerario della 9D (non è una striscia: non si legge)';
  const dlgFoto = doc.getElementById('dlg-foto');
  dlgFoto.open = false;
  dlgFoto.returnValue = 'ok';
  dlgFoto.dispatchEvent(new win.Event('close'));
  await wait(600);
  const afterPhotos = JSON.parse(win.localStorage.getItem('casellino.progetto'));
  assert.ok(/VIA DA FOTO: 1, 3\n$/.test(afterPhotos.subzones[0].route), 'nel giro della sottozona scelta');
  const c9 = afterPhotos.subzones.find(function (s) { return s.name === '9C'; });
  assert.ok(c9 && /^VIA DELLA C: 2, 4\n$/.test(c9.route), 'una 9C nuova con le sue vie');
  assert.ok([...doc.querySelectorAll('#tabs button')].some(function (b) { return /9C/.test(b.textContent); }), 'la linguetta della 9C');
  assert.ok(!afterPhotos.subzones.some(function (s) { return s.name === '9D'; }), 'un cartello seguito solo da note non crea una sottozona vuota');

  assert.ok(!doc.documentElement.dataset.palette, 'il programma resta con i suoi colori: il giallo e blu è solo nell\'anteprima');
  // day and night: the sun / moon button fixes the choice and keeps it
  const sw = doc.getElementById('btn-theme');
  const wasDark = sw.classList.contains('dark');
  sw.click();
  assert.ok(sw.classList.contains('dark') !== wasDark && doc.documentElement.dataset.theme === (wasDark ? 'light' : 'dark') &&
    win.localStorage.getItem('casellino.tema') === doc.documentElement.dataset.theme, 'il tasto sole e luna cambia e ricorda');
  sw.click();
  // Condividi: the link, copied, and its QR code
  doc.getElementById('btn-share').click();
  assert.ok(doc.getElementById('dlg-share').open && doc.getElementById('share-link').value === 'https://garadron.github.io/casellino/' &&
    doc.querySelector('#share-qr svg'), 'Condividi: il link e il codice QR');
  doc.getElementById('dlg-share').close();

  // the segnacasella: a change on a line moves it there, and the pigeonholes of that line are marked
  const taMark = doc.querySelector('textarea.route-text');
  const lineMark = taMark.value.split('\n').findIndex(function (l) { return /^VIA [A-Z ]+: \d/.test(l); });
  const atMark = taMark.value.split('\n').slice(0, lineMark + 1).join('\n').length;
  taMark.value = taMark.value.slice(0, atMark) + ', 99' + taMark.value.slice(atMark);
  taMark.setSelectionRange(atMark + 4, atMark + 4);
  taMark.dispatchEvent(new win.Event('input'));
  await wait(400);
  assert.ok(new RegExp('riga ' + (lineMark + 1) + '$').test(text('.mark-btn')) && doc.querySelectorAll('#strips .cell.marked').length > 0,
    'segnacasella sulla riga cambiata, nel testo e nelle strisce');
  // the phone keyboard: capitals at the start, one touch for lower case, and the choice stays
  const caps = doc.querySelector('.caps-btn');
  assert.ok(caps && taMark.getAttribute('autocapitalize') === 'characters' && /MAIUSCOLO/.test(caps.textContent), 'la tastiera all\'inizio in maiuscolo');
  caps.dispatchEvent(new win.Event('click'));
  assert.ok(taMark.getAttribute('autocapitalize') === 'sentences' && /minuscolo/.test(caps.textContent) &&
    win.localStorage.getItem('casellino.maiuscole') === '0', 'un tocco e la tastiera scrive in minuscolo, e resta la scelta');
  caps.dispatchEvent(new win.Event('click'));
  const finger = doc.querySelectorAll('#strips .mark-finger');
  assert.strictEqual(finger.length, 1, 'il 👇 sopra la casella del civico scritto per ultimo');
  const fingerCell = [].find.call(doc.querySelectorAll('#strips .cell.marked'), function (c) { return c.textContent === '99'; });
  assert.ok(fingerCell, 'la casella del 99 è nella riga segnata');
  taMark.value = taMark.value.slice(0, atMark) + taMark.value.slice(atMark + 4);
  taMark.dispatchEvent(new win.Event('input'));
  await wait(300);

  // the keyboard: Esc closes a menu, Ctrl+S saves the work as a file (not the page)
  const altro = doc.querySelector('.actions details:not(.print-menu)');
  altro.open = true;
  doc.dispatchEvent(new win.KeyboardEvent('keydown', { key: 'Escape' }));
  assert.ok(!altro.open, 'Esc chiude il menu');
  const blobsBefore = blobs.length;
  const ctrlS = new win.KeyboardEvent('keydown', { key: 's', ctrlKey: true, cancelable: true });
  doc.dispatchEvent(ctrlS);
  assert.ok(ctrlS.defaultPrevented && blobs.length === blobsBefore + 1, 'Ctrl+S salva il file del lavoro');

  // a new version while a window is open: a note with the button, no reload by itself
  doc.getElementById('dlg-help').showModal();
  swChange.forEach(function (fn) { fn(); });
  assert.ok(doc.getElementById('update-note') && /Ricarica ora/.test(doc.getElementById('update-note').textContent), 'avviso dell\'aggiornamento con il tasto');
  doc.getElementById('dlg-help').close();
  assert.ok(/Versione \d+\.\d+\.\d+/.test(text('#version')), 'versione nel menu');
  // «Completa il casello»: free pigeonholes at the end, the streets with two numbers in a pigeonhole, split, undo
  await wait(600);
  const fillNote = doc.querySelector('.fill .fill-note');
  assert.ok(fillNote && /Restano \d+ caselle libere nel casellario. \d+ vie hanno caselle con due civici/.test(fillNote.textContent), 'l\'avviso: ' + (fillNote && fillNote.textContent));
  doc.querySelector('.fill-btn').dispatchEvent(new win.Event('click'));
  assert.ok(doc.getElementById('dlg-fill').open, 'la finestra si apre');
  assert.ok(doc.getElementById('fill-ok').disabled && /Nessuna spuntata/.test(text('#fill-count')), 'niente spuntato da sé');
  const firstStreet = doc.querySelector('#fill-list .fill-street');
  const whole = firstStreet.querySelector('label.small input');
  whole.checked = true;
  whole.dispatchEvent(new win.Event('change'));
  const nSplit = firstStreet.querySelectorAll('.fill-cells input:checked').length;
  assert.ok(nSplit > 0 && /^Ne dividi \d+: restano \d+ caselle libere\.$/.test(text('#fill-count')), text('#fill-count'));
  const fillBefore = doc.querySelector('#route textarea').value;
  doc.getElementById('fill-ok').dispatchEvent(new win.Event('click'));
  const afterSplit = doc.querySelector('#route textarea').value;
  assert.ok(!doc.getElementById('dlg-fill').open && afterSplit !== fillBefore, 'il giro è cambiato');
  assert.strictEqual(win.CasellinoCore.sharedCells(fillBefore, '').length - win.CasellinoCore.sharedCells(afterSplit, '').length, nSplit);
  const undo = [...doc.querySelectorAll('.fill-note button')].find(function (b) { return /Rimetti/.test(b.textContent); });
  assert.ok(undo, 'si può tornare indietro');
  undo.dispatchEvent(new win.Event('click'));
  assert.strictEqual(doc.querySelector('#route textarea').value, fillBefore, 'com\'era');
  // «Non ora» hides the note for this sub-zone
  await wait(600);
  [...doc.querySelectorAll('.fill-note button')].find(function (b) { return b.textContent === 'Non ora'; }).dispatchEvent(new win.Event('click'));
  assert.ok(!doc.querySelector('.fill .fill-note'), 'Non ora');
  // the course is the company's: the tutorial names it once, only in the preview
  const course = doc.querySelector('#dlg-tutorial .solo-anteprima');
  assert.ok(course && /corso di formazione/.test(course.textContent) && win.getComputedStyle(course).display === 'none', 'nel il Casellario Digitale pubblico la frase sul corso non si vede');
  doc.documentElement.setAttribute('data-anteprima', '');
  assert.notStrictEqual(win.getComputedStyle(course).display, 'none', 'visibile nella proposta');
  doc.documentElement.removeAttribute('data-anteprima');
  console.log('Pagina: tutte le prove superate');
  win.close();
})().catch(function (e) { console.error('FAIL ' + e.message); process.exitCode = 1; win.close(); });
