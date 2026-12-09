/*
 * Casellino - account server (Cloudflare Worker + D1, free plan).
 * © 2026 Emmanuel Surace (Garadron). Uso gratuito non commerciale: vedi LICENSE e LICENZA.md.
 *
 * Accounts with user name and password, and the works ("lavori") saved in each account, so they are
 * not lost and can be opened from any device. The page stays on its own site and calls this server
 * with a session token (Authorization: Bearer ...): no cookies, so it works on every phone.
 *
 * Passwords, e-mail codes, session tokens and e-mails are stored only as HMAC fingerprints made with
 * the server secret SEGRETO: the database alone does not reveal them (of the e-mail it keeps only a
 * hidden form like m***@esempio.it, to show it to its owner). Fast fingerprints keep each request
 * inside the 10 ms of the free plan; guessing is stopped by the limit on attempts.
 *
 * Sign-up with user name, e-mail (one account per e-mail) and password; sign-in with the user name or the e-mail.
 * A forgotten password: the person writes the e-mail of the account and a 6-digit code goes there, through a small
 * Google program on a Gmail account (tools/posta-google.gs: free and without a domain, 100 e-mails a day). No
 * recovery code to keep (Garadron, 16 November 2026; the old column only gets a random fingerprint). Without
 * POSTA_INDIRIZZO and POSTA_SEGRETO the e-mails are off; with MODO_PROVA=si (only on the PC) nothing is sent and the
 * code is in the answer. The same Gmail carries the messages to the support (/api/supporto).
 */

const ENC = new TextEncoder();
// The conditions of use, accepted once (v0.51.0): the version the page shows. Only this one is stored as accepted.
const TERMS = '2026-11-28';
const MINUTE = 60 * 1000;
const DAY = 24 * 60 * MINUTE;
const LIMITS = {
  attemptsPerIp: 10,        // wrong logins / recoveries from one address, in 15 minutes
  attemptsPerAccount: 20,   // wrong logins on one account, then 15 minutes of lock
  registrationsPerIp: 10,   // new accounts from one address, in a day
  works: 100,               // works per account
  bytes: 1500000,           // size of one work
  sessionDays: 180,         // a device stays signed in this long without being used
  renameDays: 7,            // days between two changes of the user name
  reportsPerDay: 10,        // problems reported by one account in a day
  reportText: 3000,         // characters of the explanation
  reportImage: 1500000,     // characters of the screenshot (a small JPEG as data: address)
  supportPerIp: 5,          // support messages from one address in 24 hours
  emailsPerDay: 90,         // e-mails of the whole app in 24 hours (Gmail allows 100)
  emailsPerAccount: 3,      // codes for one account in 24 hours (the first may end in the spam)
  emailsPerIp: 10,          // codes asked from one address in 24 hours
  codeMinutes: 30,          // an e-mailed code works this long
  codeTries: 5,             // wrong tries of one code, then a new one is needed
};
// the site, the file opened on the PC (null), and the app from the stores (Capacitor: Android https://localhost, iOS capacitor://localhost)
const ORIGINS = ['https://garadron.github.io', 'null', 'https://localhost', 'capacitor://localhost'];

class UserError extends Error {
  constructor(status, message, reason) { super(message); this.status = status; this.reason = reason; }
}

// ---------------------------------------------------------------- helpers

function corsHeaders(request) {
  const origin = request.headers.get('Origin') || '';
  const ok = ORIGINS.indexOf(origin) >= 0 || /^http:\/\/(localhost|127\.0\.0\.1)(:\d+)?$/.test(origin);
  return ok ? {
    'Access-Control-Allow-Origin': origin,
    'Access-Control-Allow-Methods': 'GET, POST, PUT, DELETE, OPTIONS',
    'Access-Control-Allow-Headers': 'Authorization, Content-Type',
    'Access-Control-Max-Age': '86400',
    'Vary': 'Origin',
  } : { 'Vary': 'Origin' };
}

function json(request, data, status) {
  return new Response(JSON.stringify(data), {
    status: status || 200,
    headers: Object.assign({ 'Content-Type': 'application/json; charset=utf-8', 'Cache-Control': 'no-store' }, corsHeaders(request)),
  });
}

function b64url(bytes) {
  let s = '';
  new Uint8Array(bytes).forEach(function (b) { s += String.fromCharCode(b); });
  return btoa(s).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '');
}

function randomId(n) { return b64url(crypto.getRandomValues(new Uint8Array(n || 16))); }

async function fingerprint(env, text) {
  if (!env.SEGRETO) throw new Error('Manca SEGRETO');
  const key = await crypto.subtle.importKey('raw', ENC.encode(env.SEGRETO), { name: 'HMAC', hash: 'SHA-256' }, false, ['sign']);
  return b64url(await crypto.subtle.sign('HMAC', key, ENC.encode(text)));
}

function sameText(a, b) {
  const x = ENC.encode(String(a)), y = ENC.encode(String(b));
  if (x.length !== y.length) return false;
  return crypto.subtle.timingSafeEqual ? crypto.subtle.timingSafeEqual(x, y) : x.every(function (v, i) { return v === y[i]; });
}

async function body(request) {
  try { return await request.json(); } catch (e) { throw new UserError(400, 'Richiesta non valida.'); }
}

function userName(raw) {
  const u = String(raw || '').trim().toLowerCase();
  if (!/^[a-z0-9._-]{3,30}$/.test(u)) {
    throw new UserError(400, 'Il nome utente va da 3 a 30 caratteri: lettere, numeri, punto, trattino.');
  }
  return u;
}

// The passwords everybody tries first (Regola Mondiale "Gli account sono uguali in tutte le app", 16 November 2026):
// no symbols or capitals are required, but these are refused, like a password made of one character or a run of digits.
const COMMON_PASSWORDS = new Set(('12345678 123456789 1234567890 0123456789 87654321 987654321 12341234 11223344 12121212 ' +
  '123123123 147258369 159753456 password password1 password12 password123 passw0rd qwertyui qwertyuiop qwerty123 ' +
  'qwerty12 1q2w3e4r 1q2w3e4r5t 1qaz2wsx 1234qwer qwer1234 asdfghjk asdfghjkl zxcvbnm1 abcd1234 abc12345 abcdefgh ' +
  'iloveyou iloveyou1 sunshine princess football baseball superman starwars whatever trustno1 letmein1 welcome1 ' +
  'ciaociao ciao1234 amoremio tiamotanto juventus forzajuve forzanapoli forzainter forzamilan forzaroma napoli1926 ' +
  'casellino casellino1 password1234 benvenuto').split(' '));

function checkPassword(raw, user) {
  const p = String(raw || '');
  if (p.length < 8) throw new UserError(400, 'La password deve avere almeno 8 caratteri.');
  if (p.length > 200) throw new UserError(400, 'La password è troppo lunga.');
  if (p.toLowerCase() === user) throw new UserError(400, 'La password non può essere uguale al nome utente.');
  const low = p.toLowerCase();
  if (COMMON_PASSWORDS.has(low) || /^(.)\1+$/.test(p) || '01234567890123456789'.indexOf(p) >= 0 || '98765432109876543210'.indexOf(p) >= 0) {
    throw new UserError(400, 'Questa password è tra le più usate: chiunque la indovina. Scegline un\'altra, anche solo tre parole che ricordi.');
  }
  return p;
}

// A recovery code: 12 letters and digits that are not easy to confuse, as XXXX-XXXX-XXXX.
function newRecoveryCode() {
  const alphabet = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789';
  const bytes = crypto.getRandomValues(new Uint8Array(12));
  let s = '';
  bytes.forEach(function (b, i) { s += (i && i % 4 === 0 ? '-' : '') + alphabet[b % alphabet.length]; });
  return s;
}
// The e-mail: lower case, checked; stored as a fingerprint and in a hidden form.
function emailOf(raw) {
  const e = String(raw || '').trim().toLowerCase();
  if (e.length > 200 || !/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(e)) {
    throw new UserError(400, "Scrivi un'email valida, per esempio nome@gmail.com.");
  }
  return e;
}

const emailShown = function (e) { const at = e.indexOf('@'); return e[0] + '***' + e.slice(at); };
const emailText = function (e) { return 'email:' + e; };
const recoveryText = function (id, code) { return 'recupero:' + id + ':' + String(code || '').toUpperCase().replace(/[^A-Z0-9]/g, ''); };
const passwordText = function (id, password) { return 'password:' + id + ':' + password; };
const mailCodeText = function (id, code) { return 'codice:' + id + ':' + String(code || '').replace(/\D/g, ''); };

// ---------------------------------------------------------------- limits on attempts

async function checkAttempts(env, key, max, windowMs) {
  const row = await env.DB.prepare('SELECT errori, dal FROM tentativi WHERE chiave = ?').bind(key).first();
  if (row && Date.now() - row.dal < windowMs && row.errori >= max) {
    throw new UserError(429, 'Troppi tentativi. Riprova tra un quarto d\'ora.');
  }
}

async function countAttempt(env, key, windowMs) {
  const now = Date.now();
  await env.DB.prepare(
    `INSERT INTO tentativi (chiave, errori, dal) VALUES (?1, 1, ?2)
     ON CONFLICT(chiave) DO UPDATE SET
       errori = CASE WHEN ?2 - dal > ?3 THEN 1 ELSE errori + 1 END,
       dal = CASE WHEN ?2 - dal > ?3 THEN ?2 ELSE dal END`,
  ).bind(key, now, windowMs).run();
}

const clearAttempts = function (env, key) { return env.DB.prepare('DELETE FROM tentativi WHERE chiave = ?').bind(key).run(); };
const ipOf = function (request) { return request.headers.get('CF-Connecting-IP') || 'locale'; };

// ---------------------------------------------------------------- sessions

async function newSession(env, accountId) {
  const token = randomId(32);
  const now = Date.now();
  await env.DB.prepare('DELETE FROM sessioni WHERE account_id = ? AND usata_il < ?').bind(accountId, now - LIMITS.sessionDays * DAY).run();
  await env.DB.prepare('INSERT INTO sessioni (impronta, account_id, creata_il, usata_il) VALUES (?, ?, ?, ?)')
    .bind(await fingerprint(env, 'sessione:' + token), accountId, now, now).run();
  return token;
}

async function signedIn(request, env) {
  const m = /^Bearer\s+([A-Za-z0-9_-]{20,})$/.exec(request.headers.get('Authorization') || '');
  if (!m) throw new UserError(401, 'Devi accedere al tuo account.');
  const print = await fingerprint(env, 'sessione:' + m[1]);
  const row = await env.DB.prepare(
    `SELECT s.impronta, s.usata_il, a.id, a.utente FROM sessioni s JOIN account a ON a.id = s.account_id WHERE s.impronta = ?`,
  ).bind(print).first();
  const now = Date.now();
  if (!row || now - row.usata_il > LIMITS.sessionDays * DAY) throw new UserError(401, 'Sei uscito dal tuo account: accedi di nuovo.');
  if (now - row.usata_il > DAY) await env.DB.prepare('UPDATE sessioni SET usata_il = ? WHERE impronta = ?').bind(now, print).run();
  return { id: row.id, utente: row.utente, session: print };
}

// ---------------------------------------------------------------- account

async function register(request, env) {
  const ip = 'registrazione:' + ipOf(request);
  await checkAttempts(env, ip, LIMITS.registrationsPerIp, DAY);
  const b = await body(request);
  const user = userName(b.utente);
  const password = checkPassword(b.password, user);
  if (!String(b.email || '').trim()) throw new UserError(400, 'Scrivi la tua email: serve se dimentichi la password e per le risposte del supporto.');
  const email = emailOf(b.email);
  const exists = await env.DB.prepare('SELECT 1 FROM account WHERE utente = ?').bind(user).first();
  if (exists) throw new UserError(409, 'Questo nome utente è già preso: scegline un altro.');
  await emailFree(env, email, '');
  const id = randomId(12);
  const terms = b.condizioni === TERMS ? TERMS : '';   // ticked at the first step of the sign-up
  const code = newRecoveryCode();   // never shown (Garadron, 16 November 2026: no recovery code to keep): fills the old column
  await env.DB.prepare(
    `INSERT INTO account (id, utente, password_impronta, recupero_impronta, errori, bloccato_fino, creato_il, email_impronta, email_vista)
     VALUES (?, ?, ?, ?, 0, 0, ?, ?, ?)`,
  ).bind(id, user, await fingerprint(env, passwordText(id, password)), await fingerprint(env, recoveryText(id, code)), Date.now(),
    await fingerprint(env, emailText(email)), emailShown(email)).run();
  if (terms) await env.DB.prepare('UPDATE account SET condizioni_versione = ?, condizioni_il = ? WHERE id = ?').bind(terms, Date.now(), id).run();
  await countAttempt(env, ip, DAY);
  return json(request, { token: await newSession(env, id), utente: user, condizioni: terms });
}

// The account from what the person wrote: the user name, or the e-mail of the account (with an "@").
async function findAccount(env, who) {
  const w = String(who || '').trim().toLowerCase();
  if (w.indexOf('@') < 0) return env.DB.prepare('SELECT * FROM account WHERE utente = ?').bind(w).first();
  if (w.length > 200) return null;
  return env.DB.prepare('SELECT * FROM account WHERE email_impronta = ?').bind(await fingerprint(env, emailText(w))).first();
}

// One e-mail, one account: so one can sign in and get the code with the e-mail alone.
async function emailFree(env, email, myId) {
  const other = await env.DB.prepare('SELECT id FROM account WHERE email_impronta = ?').bind(await fingerprint(env, emailText(email))).first();
  if (other && other.id !== myId) throw new UserError(409, 'Questa email è già di un altro account: se è tuo, entra con quello.');
}

async function login(request, env) {
  const ip = 'accesso:' + ipOf(request);
  await checkAttempts(env, ip, LIMITS.attemptsPerIp, 15 * MINUTE);
  const b = await body(request);
  const row = await findAccount(env, b.utente);
  const wrong = new UserError(401, 'Nome utente (o email) o password sbagliati.');
  if (!row) { await countAttempt(env, ip, 15 * MINUTE); throw wrong; }
  if (row.bloccato_fino > Date.now()) throw new UserError(429, 'Troppi tentativi. Riprova tra un quarto d\'ora.');
  const ok = sameText(await fingerprint(env, passwordText(row.id, String(b.password || ''))), row.password_impronta);
  if (!ok) {
    await countAttempt(env, ip, 15 * MINUTE);
    const errors = row.errori + 1;
    await env.DB.prepare('UPDATE account SET errori = ?, bloccato_fino = ? WHERE id = ?')
      .bind(errors >= LIMITS.attemptsPerAccount ? 0 : errors, errors >= LIMITS.attemptsPerAccount ? Date.now() + 15 * MINUTE : 0, row.id).run();
    throw wrong;
  }
  if (row.errori) await env.DB.prepare('UPDATE account SET errori = 0, bloccato_fino = 0 WHERE id = ?').bind(row.id).run();
  await clearAttempts(env, ip);
  return json(request, { token: await newSession(env, row.id), utente: row.utente, condizioni: row.condizioni_versione || '' });
}

// Forgotten password: user name + recovery code + new password. All the other devices are signed out
// and a new recovery code is given (the old one is used up).
async function recover(request, env) {
  const ip = 'accesso:' + ipOf(request);
  await checkAttempts(env, ip, LIMITS.attemptsPerIp, 15 * MINUTE);
  const b = await body(request);
  const row = await findAccount(env, b.utente);
  if (b.codice === undefined) throw new UserError(400, 'Serve il codice di 6 cifre arrivato per email.');
  await checkMailCode(env, ip, row, b.codice);
  const password = checkPassword(b.password, row.utente);
  await env.DB.batch([
    env.DB.prepare(`UPDATE account SET password_impronta = ?, errori = 0, bloccato_fino = 0,
      codice_impronta = '', codice_scade = 0, codice_errori = 0 WHERE id = ?`)
      .bind(await fingerprint(env, passwordText(row.id, password)), row.id),
    env.DB.prepare('DELETE FROM sessioni WHERE account_id = ?').bind(row.id),
  ]);
  await clearAttempts(env, ip);
  return json(request, { token: await newSession(env, row.id), utente: row.utente, condizioni: row.condizioni_versione || '' });
}

// The code from the e-mail: right, not expired, at most LIMITS.codeTries wrong tries.
async function checkMailCode(env, ip, row, typed) {
  if (!row || !row.codice_impronta || row.codice_scade < Date.now()) {
    if (!row) await countAttempt(env, ip, 15 * MINUTE);
    throw new UserError(401, 'Il codice è scaduto o non c\'è: chiedine uno nuovo.');
  }
  const used = 'Hai sbagliato il codice ' + LIMITS.codeTries + ' volte: chiedine uno nuovo.';
  if (row.codice_errori >= LIMITS.codeTries) throw new UserError(401, used);
  if (!sameText(await fingerprint(env, mailCodeText(row.id, typed)), row.codice_impronta)) {
    await countAttempt(env, ip, 15 * MINUTE);
    await env.DB.prepare('UPDATE account SET codice_errori = codice_errori + 1 WHERE id = ?').bind(row.id).run();
    throw new UserError(401, row.codice_errori + 1 < LIMITS.codeTries ? 'Codice sbagliato: controlla l\'ultima email che ti è arrivata.' : used);
  }
}

// Forgotten password, first step: user name + e-mail of the account, and a code goes to that e-mail.
const SUPPORT_MAIL = 'supporto.casellino@gmail.com';
const mailTesting = function (env) { return env.MODO_PROVA === 'si'; };
const mailOn = function (env) { return mailTesting(env) || Boolean(env.POSTA_INDIRIZZO && env.POSTA_SEGRETO); };

async function mailCode(request, env) {
  if (!mailOn(env)) throw new UserError(503, 'Le email non sono ancora attive: per ora la password dimenticata non si può recuperare.', 'posta_spenta');
  const ip = 'accesso:' + ipOf(request);
  await checkAttempts(env, ip, LIMITS.attemptsPerIp, 15 * MINUTE);
  const b = await body(request);
  const email = emailOf(b.email);
  const row = await findAccount(env, email);
  const user = String(b.utente || '').trim().toLowerCase();
  if (!row || (user && user !== row.utente)) {
    await countAttempt(env, ip, 15 * MINUTE);
    throw new UserError(403, 'Questa email non è di nessun account: scrivi quella che hai dato al tuo account.');
  }
  const now = Date.now();
  const sent = await env.DB.prepare(
    'SELECT COUNT(*) AS tutte, SUM(account_id = ?1) AS tue, SUM(ip = ?2) AS da_qui FROM email_inviate WHERE quando > ?3',
  ).bind(row.id, ip, now - DAY).first();
  if ((sent.tue || 0) >= LIMITS.emailsPerAccount) {
    throw new UserError(429, 'Oggi ti ho già mandato ' + LIMITS.emailsPerAccount + ' codici: usa l\'ultimo arrivato (guarda anche nella posta indesiderata) o riprova domani.');
  }
  if (!mailTesting(env) && ((sent.da_qui || 0) >= LIMITS.emailsPerIp || sent.tutte >= LIMITS.emailsPerDay)) {  // on the PC all tests come from one place
    throw new UserError(429, 'Oggi sono partite già tante email: riprova domani.');
  }
  const code = String(crypto.getRandomValues(new Uint32Array(1))[0] % 1000000).padStart(6, '0');
  await env.DB.batch([
    env.DB.prepare('UPDATE account SET codice_impronta = ?, codice_scade = ?, codice_errori = 0 WHERE id = ?')
      .bind(await fingerprint(env, mailCodeText(row.id, code)), now + LIMITS.codeMinutes * MINUTE, row.id),
    env.DB.prepare('INSERT INTO email_inviate (account_id, ip, quando) VALUES (?, ?, ?)').bind(row.id, ip, now),
    env.DB.prepare('DELETE FROM email_inviate WHERE quando < ?').bind(now - 2 * DAY),
  ]);
  if (mailTesting(env)) return json(request, { ok: true, email: row.email_vista, prova: code });
  const res = await fetch(env.POSTA_INDIRIZZO, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({
      segreto: env.POSTA_SEGRETO, a: email,
      oggetto: 'Casellario Digitale: il codice per la password è ' + code,
      testo: 'Ciao ' + row.utente + ',\n\nil codice per cambiare la password del Casellario Digitale è:\n\n' + code +
        '\n\nVale ' + LIMITS.codeMinutes + ' minuti. Scrivilo nella pagina del Casellario Digitale, sotto «Password dimenticata».\n\n' +
        'Se non l\'hai chiesto tu, non fare niente: la tua password resta quella di prima.\n\n' +
        'Casellario Digitale\nhttps://garadron.github.io/casellino/',
    }),
  }).catch(function () { return null; });
  const done = res ? await res.json().catch(function () { return null; }) : null;
  if (!done || !done.ok) throw new UserError(502, 'L\'email non è partita. Riprova tra poco.', 'posta_ferma');
  return json(request, { ok: true, email: row.email_vista });
}

async function logout(request, env, me) {
  await env.DB.prepare('DELETE FROM sessioni WHERE impronta = ?').bind(me.session).run();
  return json(request, { ok: true });
}

// The password again, for the changes to the account (wrong ones count like wrong logins).
async function checkMine(request, env, me, password) {
  const ip = 'accesso:' + ipOf(request);
  await checkAttempts(env, ip, LIMITS.attemptsPerIp, 15 * MINUTE);
  const row = await env.DB.prepare('SELECT * FROM account WHERE id = ?').bind(me.id).first();
  if (!sameText(await fingerprint(env, passwordText(row.id, String(password || ''))), row.password_impronta)) {
    await countAttempt(env, ip, 15 * MINUTE);
    throw new UserError(403, 'Password sbagliata.'); // not 401: the device stays signed in
  }
  return row;
}

async function aboutMe(request, env, me) {
  const row = await env.DB.prepare('SELECT email_vista, nome_cambiato_il, condizioni_versione, tutorial_visto FROM account WHERE id = ?').bind(me.id).first();
  const next = row.nome_cambiato_il ? row.nome_cambiato_il + LIMITS.renameDays * DAY : 0;
  return json(request, { utente: me.utente, email: row.email_vista, prossimoCambioNome: next > Date.now() ? next : 0,
    condizioni: row.condizioni_versione || '', tutorial: row.tutorial_visto || '' });
}

// Up to which version of the app the tutorial was seen (World Rule «Parte da solo una volta sola», 8 December 2026):
// only ever goes up, so an older device cannot make the newer steps look unseen. Answers with the account's value.
const versionNumber = function (v) { return String(v || '').split('.').reduce(function (a, n) { return a * 1000 + (+n || 0); }, 0); };
async function tutorialSeen(request, env, me) {
  const b = await body(request);
  const v = String(b.versione || '');
  if (!/^\d{1,3}\.\d{1,3}\.\d{1,3}$/.test(v)) throw new UserError(400, 'Versione non valida.');
  const row = await env.DB.prepare('SELECT tutorial_visto FROM account WHERE id = ?').bind(me.id).first();
  const now = row && row.tutorial_visto || '';
  if (versionNumber(v) > versionNumber(now)) {
    await env.DB.prepare('UPDATE account SET tutorial_visto = ? WHERE id = ?').bind(v, me.id).run();
    return json(request, { tutorial: v });
  }
  return json(request, { tutorial: now });
}

// The conditions accepted by who was already signed in (or accepted on the device without internet): version and when.
async function acceptTerms(request, env, me) {
  const b = await body(request);
  if (b.versione !== TERMS) throw new UserError(400, 'Queste condizioni non sono più quelle di adesso: ricarica la pagina.');
  await env.DB.prepare('UPDATE account SET condizioni_versione = ?, condizioni_il = ? WHERE id = ? AND condizioni_versione <> ?')
    .bind(TERMS, Date.now(), me.id, TERMS).run();
  return json(request, { condizioni: TERMS });
}

// A new user name, at most once every 7 days (the first change can be done at once).
async function rename(request, env, me) {
  const b = await body(request);
  const user = userName(b.utente);
  const row = await checkMine(request, env, me, b.password);
  if (user === row.utente) throw new UserError(400, 'È già il tuo nome utente.');
  const next = row.nome_cambiato_il + LIMITS.renameDays * DAY;
  if (row.nome_cambiato_il && next > Date.now()) {
    throw new UserError(429, 'Il nome utente si cambia una volta a settimana: il prossimo cambio dal ' +
      new Date(next).toLocaleDateString('it-IT', { day: 'numeric', month: 'long', timeZone: 'Europe/Rome' }) + '.');
  }
  if (String(b.password || '').toLowerCase() === user) throw new UserError(400, 'Il nome utente non può essere uguale alla password.');
  const taken = await env.DB.prepare('SELECT 1 FROM account WHERE utente = ?').bind(user).first();
  if (taken) throw new UserError(409, 'Questo nome utente è già preso: scegline un altro.');
  await env.DB.prepare('UPDATE account SET utente = ?, nome_cambiato_il = ? WHERE id = ?').bind(user, Date.now(), me.id).run();
  return json(request, { utente: user });
}

async function changeEmail(request, env, me) {
  const b = await body(request);
  const email = emailOf(b.email);
  await checkMine(request, env, me, b.password);
  await emailFree(env, email, me.id);
  await env.DB.prepare('UPDATE account SET email_impronta = ?, email_vista = ? WHERE id = ?')
    .bind(await fingerprint(env, emailText(email)), emailShown(email), me.id).run();
  return json(request, { email: emailShown(email) });
}

async function deleteAccount(request, env, me) {
  const b = await body(request);
  await checkMine(request, env, me, b.password);
  await env.DB.batch([
    env.DB.prepare('DELETE FROM lavori WHERE account_id = ?').bind(me.id),
    env.DB.prepare('DELETE FROM sessioni WHERE account_id = ?').bind(me.id),
    env.DB.prepare('DELETE FROM email_inviate WHERE account_id = ?').bind(me.id),
    // the caselli sent to a centre stay there (they are the file of the zone), without the account
    env.DB.prepare('UPDATE caselli SET account_id = NULL WHERE account_id = ?').bind(me.id),
    env.DB.prepare('DELETE FROM membri WHERE account_id = ?').bind(me.id),
    env.DB.prepare('DELETE FROM codici WHERE creato_da = ?').bind(me.id),
    env.DB.prepare('DELETE FROM account WHERE id = ?').bind(me.id),
  ]);
  return json(request, { ok: true });
}

// ---------------------------------------------------------------- works

function workId(raw) {
  const id = String(raw || '');
  if (!/^[A-Za-z0-9_-]{8,40}$/.test(id)) throw new UserError(400, 'Lavoro non valido.');
  return id;
}

async function listWorks(request, env, me) {
  const { results } = await env.DB.prepare(
    'SELECT id, nome, versione, aggiornato_il, length(dati) AS dimensione FROM lavori WHERE account_id = ? ORDER BY aggiornato_il DESC',
  ).bind(me.id).all();
  return json(request, { lavori: results });
}

async function getWork(request, env, me, id) {
  const row = await env.DB.prepare('SELECT id, nome, dati, versione, aggiornato_il FROM lavori WHERE id = ? AND account_id = ?')
    .bind(workId(id), me.id).first();
  if (!row) throw new UserError(404, 'Questo lavoro non c\'è più nel tuo account.');
  return json(request, row);
}

// Saves a work. `versione` is the version the device started from: if somebody saved it in the
// meantime from another device, the answer is 409 with the newer version, unless `forza` is true.
async function putWork(request, env, me, rawId) {
  const id = workId(rawId);
  const b = await body(request);
  const name = String(b.nome || 'Senza nome').slice(0, 120);
  const data = typeof b.dati === 'string' ? b.dati : JSON.stringify(b.dati);
  if (ENC.encode(data).length > LIMITS.bytes) throw new UserError(413, 'Il lavoro è troppo grande per essere salvato nell\'account.');
  try { JSON.parse(data); } catch (e) { throw new UserError(400, 'Il lavoro non è valido.'); }
  const now = Date.now();
  const row = await env.DB.prepare('SELECT account_id, versione, aggiornato_il FROM lavori WHERE id = ?').bind(id).first();
  if (row && row.account_id !== me.id) throw new UserError(404, 'Lavoro non trovato.');
  if (row) {
    if (!b.forza && Number(b.versione) !== row.versione) {
      return json(request, { errore: 'Questo lavoro è stato cambiato da un altro dispositivo.', versione: row.versione, aggiornato_il: row.aggiornato_il }, 409);
    }
    const version = row.versione + 1;
    await env.DB.prepare('UPDATE lavori SET nome = ?, dati = ?, versione = ?, aggiornato_il = ? WHERE id = ?').bind(name, data, version, now, id).run();
    return json(request, { id: id, versione: version, aggiornato_il: now });
  }
  const count = await env.DB.prepare('SELECT count(*) AS n FROM lavori WHERE account_id = ?').bind(me.id).first();
  if (count.n >= LIMITS.works) throw new UserError(409, 'Nel tuo account ci sono già ' + LIMITS.works + ' lavori: eliminane qualcuno.');
  await env.DB.prepare('INSERT INTO lavori (id, account_id, nome, dati, versione, aggiornato_il) VALUES (?, ?, ?, ?, 1, ?)')
    .bind(id, me.id, name, data, now).run();
  return json(request, { id: id, versione: 1, aggiornato_il: now });
}

async function deleteWork(request, env, me, id) {
  await env.DB.prepare('DELETE FROM lavori WHERE id = ? AND account_id = ?').bind(workId(id), me.id).run();
  return json(request, { ok: true });
}

// ---------------------------------------------------------------- the centre (Garadron, 3 December 2026)

/*
 * A centre collects the finished caselli of its zones. Three roles: the director creates it and gives codes to team
 * leaders and postmen; a team leader gives codes to postmen; both see who sent his casello and who did not, and can
 * correct one: the correction waits for the postman, who takes it or keeps his own (never overwritten by itself).
 * The role is never chosen: it comes with a code XXXX-XXXX tied to a person, used once, valid 7 days. The code to
 * create a centre comes from the author of Casellino (with the key ADMIN). A changed role or a removal is done by who
 * is above, and the old role does not stay with the account.
 */
const ROLES = ['direttore', 'caposquadra', 'postino'];
const CENTRE = { perAccount: 5, members: 500, codes: 200, caselli: 1000, codeDays: 7, triesPerIp: 5 };
const centreCodeText = function (c) { return 'centro:' + String(c || '').toUpperCase().replace(/[^A-Z0-9]/g, ''); };
const isBoss = function (m) { return m.ruolo === 'direttore' || m.ruolo === 'caposquadra'; };
const canGive = function (m, role) { return m.ruolo === 'direttore' ? ROLES.indexOf(role) >= 0 : m.ruolo === 'caposquadra' && role === 'postino'; };

// 8 letters and digits without the ones that look alike (no O/0, I/1/L), as XXXX-XXXX.
function newCentreCode() {
  const alphabet = 'ABCDEFGHJKMNPQRSTUVWXYZ23456789';
  const bytes = crypto.getRandomValues(new Uint8Array(8));
  let s = '';
  bytes.forEach(function (b, i) { s += (i === 4 ? '-' : '') + alphabet[b % alphabet.length]; });
  return s;
}

function centreId(raw) {
  const id = String(raw || '');
  if (!/^[A-Za-z0-9_-]{8,40}$/.test(id)) throw new UserError(400, 'Centro non valido.');
  return id;
}

function personName(raw) {
  const p = String(raw || '').replace(/\s+/g, ' ').trim();
  if (p.length < 2 || p.length > 60) throw new UserError(400, 'Scrivi il nome della persona (da 2 a 60 caratteri).');
  return p;
}

async function memberOf(env, cid, me) {
  const m = await env.DB.prepare('SELECT m.*, c.nome AS centro FROM membri m JOIN centri c ON c.id = m.centro_id WHERE m.centro_id = ? AND m.account_id = ?')
    .bind(centreId(cid), me.id).first();
  if (!m) throw new UserError(404, 'Non fai parte di questo centro.');
  return m;
}

async function storeCode(env, cid, role, person, by) {
  const code = newCentreCode();
  const now = Date.now();
  await env.DB.prepare('INSERT INTO codici (impronta, centro_id, ruolo, persona, creato_da, creato_il, scade_il) VALUES (?, ?, ?, ?, ?, ?, ?)')
    .bind(await fingerprint(env, centreCodeText(code)), cid, role, person, by, now, now + CENTRE.codeDays * DAY).run();
  return { codice: code, ruolo: role, persona: person, scade_il: now + CENTRE.codeDays * DAY };
}

// The author gives a director the code to create his centre (or to take over a centre left without a director).
async function directorCode(request, env) {
  const b = await body(request);
  const cid = b.centro ? centreId(b.centro) : null;
  if (cid && !(await env.DB.prepare('SELECT 1 FROM centri WHERE id = ?').bind(cid).first())) throw new UserError(404, 'Centro non trovato.');
  return json(request, await storeCode(env, cid, 'direttore', personName(b.persona), 'autore'));
}

async function myCentres(request, env, me) {
  const { results } = await env.DB.prepare(
    `SELECT c.id, c.nome, m.ruolo, m.persona,
       (SELECT COUNT(*) FROM caselli k WHERE k.centro_id = c.id AND k.account_id = ?1 AND k.libera = 0 AND (k.correzione IS NOT NULL OR k.richiesta IS NOT NULL)) AS correzioni
     FROM membri m JOIN centri c ON c.id = m.centro_id WHERE m.account_id = ?1 ORDER BY c.nome`,
  ).bind(me.id).all();
  return json(request, { centri: results });
}

// A code from who is above: the person joins the centre with that role (or gets the new role, if already in).
// A director's code without a centre creates one, with the name written.
async function joinCentre(request, env, me) {
  const ip = 'centro:' + ipOf(request);
  await checkAttempts(env, ip, CENTRE.triesPerIp, 15 * MINUTE);
  const b = await body(request);
  const print = await fingerprint(env, centreCodeText(b.codice));
  const code = await env.DB.prepare('SELECT * FROM codici WHERE impronta = ?').bind(print).first();
  if (!code || code.scade_il < Date.now()) {
    await countAttempt(env, ip, 15 * MINUTE);
    throw new UserError(404, 'Questo codice non va: è sbagliato, è già stato usato o è scaduto. Chiedine uno nuovo a chi te l\'ha dato.');
  }
  const now = Date.now();
  let cid = code.centro_id;
  const steps = [env.DB.prepare('DELETE FROM codici WHERE impronta = ?').bind(print)];
  if (!cid) {
    const name = String(b.nome || '').replace(/\s+/g, ' ').trim();
    if (name.length < 2 || name.length > 80) throw new UserError(400, 'Scrivi il nome del centro (da 2 a 80 caratteri).', 'serve_nome');
    const mine = await env.DB.prepare('SELECT COUNT(*) AS n FROM membri WHERE account_id = ?').bind(me.id).first();
    if (mine.n >= CENTRE.perAccount) throw new UserError(409, 'Fai già parte di ' + CENTRE.perAccount + ' centri: esci da uno prima.');
    cid = randomId(12);
    steps.push(env.DB.prepare('INSERT INTO centri (id, nome, creato_da, creato_il) VALUES (?, ?, ?, ?)').bind(cid, name, me.id, now));
  } else {
    const n = await env.DB.prepare('SELECT COUNT(*) AS n FROM membri WHERE centro_id = ?').bind(cid).first();
    if (n.n >= CENTRE.members) throw new UserError(409, 'Questo centro è pieno.');
  }
  steps.push(env.DB.prepare(
    `INSERT INTO membri (centro_id, account_id, ruolo, persona, dal) VALUES (?, ?, ?, ?, ?)
     ON CONFLICT(centro_id, account_id) DO UPDATE SET ruolo = excluded.ruolo, persona = excluded.persona`,
  ).bind(cid, me.id, code.ruolo, code.persona, now));
  await env.DB.batch(steps);
  await clearAttempts(env, ip);
  const c = await env.DB.prepare('SELECT nome FROM centri WHERE id = ?').bind(cid).first();
  return json(request, { centro: { id: cid, nome: c.nome }, ruolo: code.ruolo, persona: code.persona });
}

// What one sees of a centre: everybody his own caselli; the bosses also the people, their caselli and the codes.
async function centre(request, env, me, cid) {
  const m = await memberOf(env, cid, me);
  const out = { centro: { id: m.centro_id, nome: m.centro }, io: { ruolo: m.ruolo, persona: m.persona, account: me.id } };
  const fields = 'id, account_id, persona, nome, versione, inviato_il, correzione IS NOT NULL AS corretto, nota, corretto_da, corretto_il, ' +
    'richiesta, richiesto_da, richiesto_il, libera';
  if (isBoss(m)) {
    out.membri = (await env.DB.prepare(
      'SELECT m.account_id, a.utente, m.ruolo, m.persona, m.dal FROM membri m JOIN account a ON a.id = m.account_id WHERE m.centro_id = ? ORDER BY m.persona',
    ).bind(m.centro_id).all()).results;
    out.caselli = (await env.DB.prepare('SELECT ' + fields + ' FROM caselli WHERE centro_id = ? ORDER BY nome').bind(m.centro_id).all()).results;
    out.codici = (await env.DB.prepare(
      'SELECT substr(impronta, 1, 12) AS id, ruolo, persona, scade_il FROM codici WHERE centro_id = ? AND scade_il > ? AND (? OR creato_da = ?) ORDER BY persona',
    ).bind(m.centro_id, Date.now(), m.ruolo === 'direttore' ? 1 : 0, me.id).all()).results;
  } else {
    out.caselli = (await env.DB.prepare('SELECT ' + fields + ' FROM caselli WHERE centro_id = ? AND account_id = ? AND libera = 0 ORDER BY nome')
      .bind(m.centro_id, me.id).all()).results;
  }
  // the zones without a postman (prepared by a boss, or left by who is gone): everybody sees them, to take one
  out.libere = (await env.DB.prepare('SELECT id, persona, nome, inviato_il, account_id IS NULL AS lasciata FROM caselli WHERE centro_id = ? AND (libera = 1 OR account_id IS NULL) ORDER BY nome')
    .bind(m.centro_id).all()).results;
  return json(request, out);
}

async function giveCode(request, env, me, cid) {
  const m = await memberOf(env, cid, me);
  const b = await body(request);
  if (!canGive(m, b.ruolo)) throw new UserError(403, m.ruolo === 'caposquadra' ? 'Il caposquadra dà i codici solo ai postini.' : 'Solo il direttore e i capisquadra danno i codici.');
  const n = await env.DB.prepare('SELECT COUNT(*) AS n FROM codici WHERE centro_id = ? AND scade_il > ?').bind(m.centro_id, Date.now()).first();
  if (n.n >= CENTRE.codes) throw new UserError(409, 'Ci sono già tanti codici in attesa: annullane qualcuno.');
  const person = personName(b.persona);
  await env.DB.prepare('DELETE FROM codici WHERE centro_id = ? AND persona = ? AND ruolo = ?').bind(m.centro_id, person, b.ruolo).run();   // a new code replaces the old one
  return json(request, await storeCode(env, m.centro_id, b.ruolo, person, me.id));
}

async function cancelCode(request, env, me, cid, id) {
  const m = await memberOf(env, cid, me);
  if (!isBoss(m)) throw new UserError(403, 'Solo il direttore e i capisquadra annullano i codici.');
  await env.DB.prepare('DELETE FROM codici WHERE centro_id = ? AND substr(impronta, 1, 12) = ? AND (? OR creato_da = ?)')
    .bind(m.centro_id, String(id), m.ruolo === 'direttore' ? 1 : 0, me.id).run();
  return json(request, { ok: true });
}

async function directors(env, cid) {
  return (await env.DB.prepare("SELECT COUNT(*) AS n FROM membri WHERE centro_id = ? AND ruolo = 'direttore'").bind(cid).first()).n;
}

// Only the director changes a role. The last director cannot step down: first he gives the role to somebody else.
async function changeRole(request, env, me, cid, who) {
  const m = await memberOf(env, cid, me);
  if (m.ruolo !== 'direttore') throw new UserError(403, 'Solo il direttore cambia i ruoli.');
  const b = await body(request);
  if (ROLES.indexOf(b.ruolo) < 0) throw new UserError(400, 'Ruolo non valido.');
  const other = await env.DB.prepare('SELECT ruolo FROM membri WHERE centro_id = ? AND account_id = ?').bind(m.centro_id, String(who)).first();
  if (!other) throw new UserError(404, 'Questa persona non è più nel centro.');
  if (other.ruolo === 'direttore' && b.ruolo !== 'direttore' && (await directors(env, m.centro_id)) <= 1) {
    throw new UserError(409, 'È l\'unico direttore: prima dai il ruolo di direttore a un\'altra persona.');
  }
  await env.DB.prepare('UPDATE membri SET ruolo = ? WHERE centro_id = ? AND account_id = ?').bind(b.ruolo, m.centro_id, String(who)).run();
  return json(request, { ok: true });
}

// Removed by who is above (the team leader only postmen), or leaving by oneself. His caselli stay in the centre.
async function removeMember(request, env, me, cid, who) {
  const m = await memberOf(env, cid, me);
  const other = await env.DB.prepare('SELECT ruolo FROM membri WHERE centro_id = ? AND account_id = ?').bind(m.centro_id, String(who)).first();
  if (!other) return json(request, { ok: true });
  const self = String(who) === me.id;
  if (!self && !(m.ruolo === 'direttore' || (m.ruolo === 'caposquadra' && other.ruolo === 'postino'))) {
    throw new UserError(403, 'Non puoi togliere questa persona dal centro.');
  }
  if (other.ruolo === 'direttore' && (await directors(env, m.centro_id)) <= 1) {
    throw new UserError(409, 'È l\'unico direttore: prima dai il ruolo di direttore a un\'altra persona, o elimina il centro.');
  }
  await env.DB.prepare('DELETE FROM membri WHERE centro_id = ? AND account_id = ?').bind(m.centro_id, String(who)).run();
  return json(request, { ok: true });
}

async function deleteCentre(request, env, me, cid) {
  const m = await memberOf(env, cid, me);
  if (m.ruolo !== 'direttore') throw new UserError(403, 'Solo il direttore elimina il centro.');
  await env.DB.batch([
    env.DB.prepare('DELETE FROM caselli WHERE centro_id = ?').bind(m.centro_id),
    env.DB.prepare('DELETE FROM codici WHERE centro_id = ?').bind(m.centro_id),
    env.DB.prepare('DELETE FROM membri WHERE centro_id = ?').bind(m.centro_id),
    env.DB.prepare('DELETE FROM centri WHERE id = ?').bind(m.centro_id),
  ]);
  return json(request, { ok: true });
}

function workData(b) {
  const data = typeof b.dati === 'string' ? b.dati : JSON.stringify(b.dati);
  if (ENC.encode(data).length > LIMITS.bytes) throw new UserError(413, 'Il casellario è troppo grande.');
  try { JSON.parse(data); } catch (e) { throw new UserError(400, 'Il casellario non è valido.'); }
  return data;
}

// The postman sends (again) the casello of his zone: the copy in the centre is replaced, and a correction waiting is
// set aside (he has chosen).
async function sendCasello(request, env, me, cid, rawId) {
  const m = await memberOf(env, cid, me);
  const id = workId(rawId);
  const b = await body(request);
  const data = workData(b);
  const name = String(b.nome || 'Senza nome').slice(0, 120);
  const free = b.libera && isBoss(m) ? 1 : 0;   // a zone prepared by a boss for who arrives
  const row = await env.DB.prepare('SELECT account_id, versione, libera FROM caselli WHERE centro_id = ? AND id = ?').bind(m.centro_id, id).first();
  const now = Date.now();
  if (row) {
    const prepared = (row.libera || !row.account_id) && isBoss(m);   // a zone without a postman: any boss can update it
    if (row.account_id && row.account_id !== me.id && !prepared) throw new UserError(403, 'Questo casellario l\'ha mandato un\'altra persona.');
    await env.DB.prepare(`UPDATE caselli SET account_id = ?, persona = ?, nome = ?, dati = ?, versione = ?, inviato_il = ?, libera = ?,
      correzione = NULL, nota = NULL, corretto_da = NULL, corretto_il = NULL, richiesta = NULL, richiesto_da = NULL, richiesto_il = NULL
      WHERE centro_id = ? AND id = ?`)
      .bind(me.id, m.persona, name, data, row.versione + 1, now, free, m.centro_id, id).run();
    return json(request, { id: id, versione: row.versione + 1, inviato_il: now });
  }
  const n = await env.DB.prepare('SELECT COUNT(*) AS n FROM caselli WHERE centro_id = ?').bind(m.centro_id).first();
  if (n.n >= CENTRE.caselli) throw new UserError(409, 'Nel centro ci sono già ' + CENTRE.caselli + ' casellari.');
  await env.DB.prepare('INSERT INTO caselli (centro_id, id, account_id, persona, nome, dati, versione, inviato_il, libera) VALUES (?, ?, ?, ?, ?, ?, 1, ?, ?)')
    .bind(m.centro_id, id, me.id, m.persona, name, data, now, free).run();
  return json(request, { id: id, versione: 1, inviato_il: now });
}

async function caselloFor(env, me, cid, rawId) {
  const m = await memberOf(env, cid, me);
  const row = await env.DB.prepare('SELECT * FROM caselli WHERE centro_id = ? AND id = ?').bind(m.centro_id, workId(rawId)).first();
  if (!row || (!isBoss(m) && row.account_id !== me.id && !row.libera && row.account_id !== null)) throw new UserError(404, 'Questo casellario non c\'è più nel centro.');
  return { m: m, row: row };
}

async function getCasello(request, env, me, cid, id) {
  const r = (await caselloFor(env, me, cid, id)).row;
  return json(request, { id: r.id, persona: r.persona, nome: r.nome, dati: r.dati, versione: r.versione, inviato_il: r.inviato_il,
    mio: r.account_id === me.id, correzione: r.correzione, nota: r.nota, corretto_da: r.corretto_da, corretto_il: r.corretto_il,
    richiesta: r.richiesta, richiesto_da: r.richiesto_da, richiesto_il: r.richiesto_il, libera: !!r.libera, lasciata: r.account_id === null });
}

// A director or team leader corrects a casello: it waits for the postman, who sees what changed and chooses.
async function correctCasello(request, env, me, cid, id) {
  const { m, row } = await caselloFor(env, me, cid, id);
  if (!isBoss(m)) throw new UserError(403, 'Solo il direttore e i capisquadra correggono i casellari degli altri.');
  const b = await body(request);
  const data = workData(b);
  const now = Date.now();
  await env.DB.prepare('UPDATE caselli SET correzione = ?, nota = ?, corretto_da = ?, corretto_il = ? WHERE centro_id = ? AND id = ?')
    .bind(data, String(b.nota || '').trim().slice(0, 500), m.persona, now, m.centro_id, row.id).run();
  return json(request, { ok: true, corretto_il: now });
}

// The postman keeps his own, correction and request (or the boss takes them back).
async function dropCorrection(request, env, me, cid, id) {
  const { m, row } = await caselloFor(env, me, cid, id);
  if (row.account_id !== me.id && !isBoss(m)) throw new UserError(403, 'Non puoi farlo.');
  await env.DB.prepare(`UPDATE caselli SET correzione = NULL, nota = NULL, corretto_da = NULL, corretto_il = NULL,
    richiesta = NULL, richiesto_da = NULL, richiesto_il = NULL WHERE centro_id = ? AND id = ?`).bind(m.centro_id, row.id).run();
  return json(request, { ok: true });
}

// A boss asks the postman for a change, in words: the postman decides and makes it (or not). Empty text: asked no more.
async function askChange(request, env, me, cid, id) {
  const { m, row } = await caselloFor(env, me, cid, id);
  if (!isBoss(m)) throw new UserError(403, 'Solo il direttore e i capisquadra chiedono le modifiche.');
  const b = await body(request);
  const text = String(b.testo || '').trim().slice(0, 1000);
  await env.DB.prepare('UPDATE caselli SET richiesta = ?, richiesto_da = ?, richiesto_il = ? WHERE centro_id = ? AND id = ?')
    .bind(text || null, text ? m.persona : null, text ? Date.now() : null, m.centro_id, row.id).run();
  return json(request, { ok: true });
}

// The postman who arrives takes a zone without a postman: he has already sent it as his own (`nuovo`), and the old one goes.
async function takeZone(request, env, me, cid, id) {
  const { m, row } = await caselloFor(env, me, cid, id);
  if (!row.libera && row.account_id !== null) throw new UserError(409, 'Questa zona ha già il suo postino.');
  const b = await body(request);
  const mine = await env.DB.prepare('SELECT 1 FROM caselli WHERE centro_id = ? AND id = ? AND account_id = ?').bind(m.centro_id, workId(b.nuovo), me.id).first();
  if (!mine) throw new UserError(400, 'Prima manda al centro la tua copia della zona.');
  await env.DB.prepare('DELETE FROM caselli WHERE centro_id = ? AND id = ?').bind(m.centro_id, row.id).run();
  return json(request, { ok: true });
}

async function removeCasello(request, env, me, cid, id) {
  const { m, row } = await caselloFor(env, me, cid, id);
  if (row.account_id !== me.id && m.ruolo !== 'direttore') throw new UserError(403, 'Solo chi l\'ha mandato o il direttore lo tolgono dal centro.');
  await env.DB.prepare('DELETE FROM caselli WHERE centro_id = ? AND id = ?').bind(m.centro_id, row.id).run();
  return json(request, { ok: true });
}

async function centreRoutes(request, env, me, path, m) {
  if (path === '/api/centri' && m === 'GET') return myCentres(request, env, me);
  if (path === '/api/centri/entra' && m === 'POST') return joinCentre(request, env, me);
  const r = /^\/api\/centri\/([^/]+)(?:\/(codici|membri|caselli)(?:\/([^/]+)(?:\/(correzione|richiesta|prendi))?)?)?$/.exec(path);
  if (!r) return null;
  const [, cid, what, a, sub] = r;
  if (!what && m === 'GET') return centre(request, env, me, cid);
  if (!what && m === 'DELETE') return deleteCentre(request, env, me, cid);
  if (what === 'codici' && !a && m === 'POST') return giveCode(request, env, me, cid);
  if (what === 'codici' && a && m === 'DELETE') return cancelCode(request, env, me, cid, a);
  if (what === 'membri' && a && m === 'PUT') return changeRole(request, env, me, cid, a);
  if (what === 'membri' && a && m === 'DELETE') return removeMember(request, env, me, cid, a);
  if (what === 'caselli' && a && !sub && m === 'PUT') return sendCasello(request, env, me, cid, a);
  if (what === 'caselli' && a && !sub && m === 'GET') return getCasello(request, env, me, cid, a);
  if (what === 'caselli' && a && !sub && m === 'DELETE') return removeCasello(request, env, me, cid, a);
  if (sub === 'correzione' && m === 'PUT') return correctCasello(request, env, me, cid, a);
  if (sub === 'correzione' && m === 'DELETE') return dropCorrection(request, env, me, cid, a);
  if (sub === 'richiesta' && m === 'PUT') return askChange(request, env, me, cid, a);
  if (sub === 'prendi' && m === 'POST') return takeZone(request, env, me, cid, a);
  return null;
}

// ---------------------------------------------------------------- problems reported from the page

const clip = function (v, n) { return String(v || '').slice(0, n); };

/*
 * The support (Garadron, 16 November 2026): a message to the Casellino Gmail, also without an account. It carries
 * the version and the kind of device, never the person's work; the answer goes to the e-mail written in the form
 * (reply-to). Same limits as the other e-mails.
 */
async function support(request, env) {
  if (!mailOn(env)) throw new UserError(503, 'I messaggi non partono ancora da qui: scrivi direttamente all\'email del supporto.', 'posta_spenta');
  const ip = 'supporto:' + ipOf(request);
  const b = await body(request);
  const email = emailOf(b.email);
  const text = String(b.testo || '').trim().slice(0, 3000);
  if (text.length < 5) throw new UserError(400, 'Scrivi il messaggio.');
  const now = Date.now();
  const sent = await env.DB.prepare('SELECT COUNT(*) AS tutte, SUM(ip = ?1) AS da_qui FROM email_inviate WHERE quando > ?2')
    .bind(ip, now - DAY).first();
  if (!mailTesting(env) && ((sent.da_qui || 0) >= LIMITS.supportPerIp || sent.tutte >= LIMITS.emailsPerDay)) {
    throw new UserError(429, 'Oggi sono partiti già tanti messaggi: riprova domani, o scrivi direttamente all\'email del supporto.');
  }
  await env.DB.prepare('INSERT INTO email_inviate (account_id, ip, quando) VALUES (?, ?, ?)').bind('supporto', ip, now).run();
  if (mailTesting(env)) return json(request, { ok: true, prova: true });
  const res = await fetch(env.POSTA_INDIRIZZO, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({
      segreto: env.POSTA_SEGRETO, a: env.POSTA_SUPPORTO || SUPPORT_MAIL, rispondiA: email,
      oggetto: 'Casellario Digitale: messaggio al supporto da ' + email,
      testo: text + '\n\n----\nDa: ' + email + ' (rispondi a questa email)\nVersione: ' + String(b.versione || '?').slice(0, 20) +
        '\nDispositivo: ' + String(b.dispositivo || '?').slice(0, 200),
    }),
  }).catch(function () { return null; });
  const done = res ? await res.json().catch(function () { return null; }) : null;
  if (!done || !done.ok) throw new UserError(502, 'Il messaggio non è partito. Riprova tra poco, o scrivi direttamente all\'email del supporto.', 'posta_ferma');
  return json(request, { ok: true });
}

async function report(request, env, me) {
  const b = await body(request);
  const day = Date.now() - DAY;
  const n = await env.DB.prepare('SELECT COUNT(*) AS n FROM segnalazioni WHERE account_id = ? AND creata_il > ?').bind(me.id, day).first();
  if (n && n.n >= LIMITS.reportsPerDay) throw new UserError(429, 'Oggi hai già mandato tante segnalazioni: riprova domani.');
  const image = String(b.immagine || '');
  if (image && (!/^data:image\/(jpeg|png|webp);base64,[A-Za-z0-9+/=]+$/.test(image) || image.length > LIMITS.reportImage)) {
    throw new UserError(400, 'Lo screenshot non va bene: prova con un\'altra immagine.');
  }
  if (!String(b.testo || '').trim() && !image) throw new UserError(400, 'Scrivi che cosa è successo o aggiungi lo screenshot.');
  const id = randomId(12);
  await env.DB.prepare(
    'INSERT INTO segnalazioni (id, account_id, utente, testo, sistema, telefono, dettagli, immagine, creata_il) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)',
  ).bind(id, me.id, me.utente, clip(b.testo, LIMITS.reportText), clip(b.sistema, 120), clip(b.telefono, 120), clip(b.dettagli, 8000), image, Date.now()).run();
  return json(request, { ok: true, id: id });
}

// The PC picks the reports up (with the key ADMIN, set only on Cloudflare and in the private folder) and removes them.
function isAdmin(request, env) {
  const m = /^Bearer\s+(\S+)$/.exec(request.headers.get('Authorization') || '');
  return !!(env.ADMIN && m && sameText(m[1], env.ADMIN));
}
async function listReports(request, env) {
  const { results } = await env.DB.prepare(
    'SELECT id, utente, testo, sistema, telefono, dettagli, immagine, creata_il FROM segnalazioni ORDER BY creata_il LIMIT 20',
  ).all();
  return json(request, { segnalazioni: results });
}

// ---------------------------------------------------------------- routes

async function route(request, env) {
  const url = new URL(request.url);
  const path = url.pathname.replace(/\/+$/, '');
  const m = request.method;
  if (m === 'OPTIONS') return new Response(null, { status: 204, headers: corsHeaders(request) });
  if (path === '' || path === '/api') return json(request, { casellino: true });
  if (path === '/api/registrati' && m === 'POST') return register(request, env);
  if (path === '/api/accedi' && m === 'POST') return login(request, env);
  if (path === '/api/recupera' && m === 'POST') return recover(request, env);
  if (path === '/api/codice-email' && m === 'POST') return mailCode(request, env);
  if (path === '/api/supporto' && m === 'POST') return support(request, env);
  if (path.indexOf('/api/segnalazioni') === 0 && isAdmin(request, env)) {
    if (path === '/api/segnalazioni' && m === 'GET') return listReports(request, env);
    const r = /^\/api\/segnalazioni\/([A-Za-z0-9_-]{8,40})$/.exec(path);
    if (r && m === 'DELETE') {
      await env.DB.prepare('DELETE FROM segnalazioni WHERE id = ?').bind(r[1]).run();
      return json(request, { ok: true });
    }
  }
  if (path === '/api/codice-direttore' && m === 'POST' && isAdmin(request, env)) return directorCode(request, env);
  const me = await signedIn(request, env);
  if (path === '/api/segnala' && m === 'POST') return report(request, env, me);
  if (path === '/api/io' && m === 'GET') return aboutMe(request, env, me);
  if (path === '/api/condizioni' && m === 'POST') return acceptTerms(request, env, me);
  if (path === '/api/tutorial' && m === 'POST') return tutorialSeen(request, env, me);
  if (path === '/api/cambia-nome' && m === 'POST') return rename(request, env, me);
  if (path === '/api/cambia-email' && m === 'POST') return changeEmail(request, env, me);
  if (path === '/api/esci' && m === 'POST') return logout(request, env, me);
  if (path === '/api/elimina-account' && m === 'POST') return deleteAccount(request, env, me);
  if (path === '/api/lavori' && m === 'GET') return listWorks(request, env, me);
  const w = /^\/api\/lavori\/([^/]+)$/.exec(path);
  if (w && m === 'GET') return getWork(request, env, me, w[1]);
  if (w && m === 'PUT') return putWork(request, env, me, w[1]);
  if (w && m === 'DELETE') return deleteWork(request, env, me, w[1]);
  if (path.indexOf('/api/centri') === 0) {
    const done = await centreRoutes(request, env, me, path, m);
    if (done) return done;
  }
  throw new UserError(404, 'Indirizzo sconosciuto.');
}

export default {
  async fetch(request, env) {
    try {
      return await route(request, env);
    } catch (e) {
      if (e instanceof UserError) return json(request, e.reason ? { errore: e.message, motivo: e.reason } : { errore: e.message }, e.status);
      console.error(e && e.stack || e);
      return json(request, { errore: 'Errore del server: riprova tra poco.' }, 500);
    }
  },
};
