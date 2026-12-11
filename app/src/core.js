/*
 * Casellino - core logic (no DOM).
 * © 2026 Emmanuel Surace (Garadron). Uso gratuito non commerciale: vedi LICENSE e LICENZA.md.
 *
 * A sub-zone is written as one "route" text, from the first pigeonhole to the last.
 * The sorting frame is always read like a page of a book: left to right, top to bottom.
 * So the route fills row 1 of every module from left to right (Ala A, Casello, Ala B),
 * then row 2, and so on. Each (row, module) pair is one printed paper strip.
 *
 * Works in the browser (window.CasellinoCore) and in Node (module.exports).
 */
(function (root, factory) {
  const api = factory();
  if (typeof module === 'object' && module.exports) module.exports = api;
  else root.CasellinoCore = api;
})(typeof self !== 'undefined' ? self : this, function () {
  'use strict';

  // Modules of a sorting frame, left to right, with their number of slots.
  // The numbers come from the official blank template and must not change.
  const MODULES = ['alaA', 'casello', 'alaB'];
  const MODULE_SLOTS = { alaA: 33, casello: 91, alaB: 33 };
  const MODULE_NAMES = { alaA: 'Ala A', casello: 'Casellario', alaB: 'Ala B', ala: 'Ala' };
  const ROWS_PER_MODULE = 4;
  // Landscape A4 holds 23 slot columns of 1.244 cm on paper, but printers keep a small
  // margin and Excel then fits 22 (seen in a real export). The workbook sets a page break
  // every 22 slots, so the cut is always in the same place.
  const SLOTS_PER_PAGE = 22;
  const MAX_RANGE_ITEMS = 300;
  // Italian house-number letters skip J, K, W, X, Y (e.g. 20I, 20L, 20M).
  const IT_LETTERS = 'ABCDEFGHILMNOPQRSTUVZ';
  const ALL_LETTERS = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ';

  // Colours for the strips: 71, the most different ones first (so a small zone gets very
  // distinct colours). Each one has the writing that reads best on it (contrast at least 7:1).
  // No colour is used twice in the same sub-zone; streets next to each other never get colours
  // that look alike (see similarColors).
  const PALETTE = [
    { name: 'giallo', hex: 'FFE135', text: '111111', dark: false },
    { name: 'blu', hex: '1F4E9E', text: 'FFFFFF', dark: true },
    { name: 'verde chiaro', hex: '8ED16B', text: '111111', dark: false },
    { name: 'rosso scuro', hex: '8B1A1A', text: 'FFF6C2', dark: true },
    { name: 'azzurro', hex: '6CCFF6', text: '111111', dark: false },
    { name: 'viola', hex: '5B2A94', text: 'FFFFFF', dark: true },
    { name: 'arancione', hex: 'FF9A2E', text: '111111', dark: false },
    { name: 'verde scuro', hex: '166136', text: 'FFFFFF', dark: true },
    { name: 'rosa', hex: 'F7A1CF', text: '111111', dark: false },
    { name: 'nero', hex: '151515', text: 'FFFFFF', dark: true },
    { name: 'grigio', hex: 'CFCFCF', text: '111111', dark: false },
    { name: 'marrone', hex: '6A3F22', text: 'FFFFFF', dark: true },
    { name: 'bianco', hex: 'FFFFFF', text: '111111', dark: false },
    { name: 'fucsia', hex: 'A11773', text: 'FFFFFF', dark: true },
    { name: 'indaco', hex: '1F1FD6', text: 'FFFFFF', dark: true },
    { name: 'verde', hex: '1FD61F', text: '111111', dark: false },
    { name: 'verde acqua chiaro', hex: '75F0D1', text: '111111', dark: false },
    { name: 'corallo chiaro', hex: 'F08E75', text: '111111', dark: false },
    { name: 'magenta', hex: '9517A1', text: 'FFFFFF', dark: true },
    { name: 'fucsia scuro', hex: '791558', text: 'FFFFFF', dark: true },
    { name: 'celeste scuro', hex: '155B79', text: 'FFFFFF', dark: true },
    { name: 'ambra chiaro', hex: 'F0C775', text: '111111', dark: false },
    { name: 'lampone', hex: 'A71848', text: 'FFFFFF', dark: true },
    { name: 'lime scuro', hex: '4B5F10', text: 'FFFFFF', dark: true },
    { name: 'blu chiaro', hex: '759EF0', text: '111111', dark: false },
    { name: 'rosso', hex: 'AE1919', text: 'FFFFFF', dark: true },
    { name: 'lime', hex: 'A8D61F', text: '111111', dark: false },
    { name: 'indaco chiaro', hex: '9898F4', text: '111111', dark: false },
    { name: 'magenta chiaro', hex: 'E575F0', text: '111111', dark: false },
    { name: 'blu notte', hex: '0F2350', text: 'FFFFFF', dark: true },
    { name: 'smeraldo', hex: '1FD66B', text: '111111', dark: false },
    { name: 'grigio scuro', hex: '555555', text: 'FFFFFF', dark: true },
    { name: 'indaco pastello', hex: 'C1C1F6', text: '111111', dark: false },
    { name: 'verde bosco', hex: '126512', text: 'FFFFFF', dark: true },
    { name: 'oro pastello', hex: 'F6EDC1', text: '111111', dark: false },
    { name: 'nocciola', hex: 'C2956E', text: '111111', dark: false },
    { name: 'fucsia chiaro', hex: 'F075C7', text: '111111', dark: false },
    { name: 'turchese', hex: '1FD0D6', text: '111111', dark: false },
    { name: 'verde pastello', hex: 'C1F6C1', text: '111111', dark: false },
    { name: 'turchese scuro', hex: '126365', text: 'FFFFFF', dark: true },
    { name: 'smeraldo chiaro', hex: '75F0A8', text: '111111', dark: false },
    { name: 'lime chiaro', hex: 'D1F075', text: '111111', dark: false },
    { name: 'rosa scuro', hex: '791537', text: 'FFFFFF', dark: true },
    { name: 'verde acqua pastello', hex: 'C1F6E9', text: '111111', dark: false },
    { name: 'rosa chiaro', hex: 'F0759E', text: '111111', dark: false },
    { name: 'rosso pastello', hex: 'F6C1C1', text: '111111', dark: false },
    { name: 'celeste', hex: '2CAAE0', text: '111111', dark: false },
    { name: 'ambra scuro', hex: '725314', text: 'FFFFFF', dark: true },
    { name: 'ambra', hex: 'D6991F', text: '111111', dark: false },
    { name: 'grigio medio', hex: '9E9E9E', text: '111111', dark: false },
    { name: 'marrone scuro', hex: '3E2414', text: 'FFFFFF', dark: true },
    { name: 'magenta pastello', hex: 'F2C1F6', text: '111111', dark: false },
    { name: 'verde acqua', hex: '1FD6A8', text: '111111', dark: false },
    { name: 'oro', hex: 'D6B81F', text: '111111', dark: false },
    { name: 'arancio', hex: 'E28839', text: '111111', dark: false },
    { name: 'arancio chiaro', hex: 'F0AE75', text: '111111', dark: false },
    { name: 'indaco scuro', hex: '151579', text: 'FFFFFF', dark: true },
    { name: 'magenta scuro', hex: '711579', text: 'FFFFFF', dark: true },
    { name: 'celeste pastello', hex: 'C1E6F6', text: '111111', dark: false },
    { name: 'rosso chiaro', hex: 'F17C7C', text: '111111', dark: false },
    { name: 'blu intenso', hex: '1B51BB', text: 'FFFFFF', dark: true },
    { name: 'verde menta', hex: '75F075', text: '111111', dark: false },
    { name: 'verde acqua scuro', hex: '105F4B', text: 'FFFFFF', dark: true },
    { name: 'viola chiaro', hex: 'B58AF2', text: '111111', dark: false },
    { name: 'viola intenso', hex: '6B1FD6', text: 'FFFFFF', dark: true },
    { name: 'oro chiaro', hex: 'F0DB75', text: '111111', dark: false },
    { name: 'arancio pastello', hex: 'F6DAC1', text: '111111', dark: false },
    { name: 'turchese chiaro', hex: '75ECF0', text: '111111', dark: false },
    { name: 'corallo scuro', hex: '792915', text: 'FFFFFF', dark: true },
    { name: 'blu pastello', hex: 'C1D2F6', text: '111111', dark: false },
    { name: 'blu scuro', hex: '153779', text: 'FFFFFF', dark: true },
  ];

  function norm(text) {
    return String(text || '').normalize('NFC').replace(/\s+/g, ' ').trim().toUpperCase();
  }

  // The same street written as "C.NA ALTA" or "CASCINA ALTA", or with a "?", is one street
  // (one colour, one line in the list of streets).
  const KEY_WORDS = [
    [/^C\.?\s*NA\b\.?\s*/, 'CASCINA '], [/^CNA\b\.?\s*/, 'CASCINA '], [/^V\.\s*LE\b\.?\s*/, 'VIALE '],
    [/^P\.\s*Z?ZA\b\.?\s*/, 'PIAZZA '], [/^V\.\s*/, 'VIA '], [/^LOC\.\s*/, 'LOCALITA '], [/\bF\.\s*LLI\b\.?/, 'FRATELLI'],
  ];
  function streetName(street) {
    let k = norm(street).replace(/\?/g, '');
    KEY_WORDS.forEach(function (w) { k = k.replace(w[0], w[1]); });
    return k.replace(/\s+/g, ' ').trim();
  }

  /*
   * An address written in one line, in any order ("Via Esempio 1, 00000 Borgo (Frazione)" or
   * "Borgo, Via Esempio, 1"), split into { via, civico, comune }: the street is the part that starts
   * like a street, the town the last other part (without postcode and brackets).
   */
  const STREET_START = /^(via|viale|v\.\s?le|piazza|p\.?\s?zza|piazzale|corso|c\.\s?so|largo|vicolo|strada|str\.|localit[aà]|loc\.|cascina|c\.?\s?na|contrada)(\s|$)/i;
  const MAYBE_STREET = /^(borgo|frazione|fraz\.)(\s|$)/i;   // also the start of many town names
  const HOUSE_NUMBER = /^\d{1,4}\s?[a-z]?(\/\w{1,3})?$/i;
  function splitAddress(text) {
    let provincia = '';
    const parts = String(text || '').split(/,|\s+-\s+/).map(function (x) {
      const p = /\(([A-Za-z]{2})\)|\s([A-Z]{2})$/.exec(x.trim());   // "(CR)" or "Borgo CR"
      if (p && PROVINCES[(p[1] || p[2]).toUpperCase()]) { provincia = (p[1] || p[2]).toUpperCase(); x = x.trim().slice(0, p.index); }
      return x.replace(/\([^)]*\)/g, ' ').replace(/\b\d{5}\b/g, ' ').replace(/\s+/g, ' ').trim();
    }).filter(Boolean);
    let civico = '';
    const words = parts.filter(function (x) {
      if (HOUSE_NUMBER.test(x)) { civico = civico || x; return false; }
      return true;
    });
    let via = words.find(function (x) { return STREET_START.test(x); }) || words.find(function (x) { return MAYBE_STREET.test(x); }) || words[0] || '';
    const others = words.filter(function (x) { return x !== via; });
    const m = /^(.*\D)\s+(\d{1,4}\s?[a-z]?(\/\w{1,3})?)$/i.exec(via);
    if (m && !civico) { via = m[1].trim(); civico = m[2]; }
    return { via: via, civico: civico, comune: others.length ? others[others.length - 1] : '', provincia: provincia };
  }
  // The same address in one line, to show it: "Via Esempio 1, Borgo Esempio (CR)".
  function addressText(a) {
    const street = [a.via, a.civico].map(function (x) { return String(x || '').trim(); }).filter(Boolean).join(' ');
    const town = String(a.comune || '').trim();
    return [street, town && a.provincia ? town + ' (' + a.provincia + ')' : town].filter(Boolean).join(', ');
  }

  // The Italian provinces: the two letters and the name (the map search understands the name).
  const PROVINCES = {};
  ('AG Agrigento|AL Alessandria|AN Ancona|AO Aosta|AP Ascoli Piceno|AQ L\'Aquila|AR Arezzo|AT Asti|AV Avellino|BA Bari|' +
   'BG Bergamo|BI Biella|BL Belluno|BN Benevento|BO Bologna|BR Brindisi|BS Brescia|BT Barletta-Andria-Trani|BZ Bolzano|' +
   'CA Cagliari|CB Campobasso|CE Caserta|CH Chieti|CL Caltanissetta|CN Cuneo|CO Como|CR Cremona|CS Cosenza|CT Catania|' +
   'CZ Catanzaro|EN Enna|FC Forlì-Cesena|FE Ferrara|FG Foggia|FI Firenze|FM Fermo|FR Frosinone|GE Genova|GO Gorizia|' +
   'GR Grosseto|IM Imperia|IS Isernia|KR Crotone|LC Lecco|LE Lecce|LI Livorno|LO Lodi|LT Latina|LU Lucca|' +
   'MB Monza e Brianza|MC Macerata|ME Messina|MI Milano|MN Mantova|MO Modena|MS Massa-Carrara|MT Matera|NA Napoli|' +
   'NO Novara|NU Nuoro|OR Oristano|PA Palermo|PC Piacenza|PD Padova|PE Pescara|PG Perugia|PI Pisa|PN Pordenone|PO Prato|' +
   'PR Parma|PT Pistoia|PU Pesaro e Urbino|PV Pavia|PZ Potenza|RA Ravenna|RC Reggio Calabria|RE Reggio Emilia|RG Ragusa|' +
   'RI Rieti|RM Roma|RN Rimini|RO Rovigo|SA Salerno|SI Siena|SO Sondrio|SP La Spezia|SR Siracusa|SS Sassari|' +
   'SU Sud Sardegna|SV Savona|TA Taranto|TE Teramo|TN Trento|TO Torino|TP Trapani|TR Terni|TS Trieste|TV Treviso|' +
   'UD Udine|VA Varese|VB Verbano-Cusio-Ossola|VC Vercelli|VE Venezia|VI Vicenza|VR Verona|VT Viterbo|VV Vibo Valentia')
    .split('|').forEach(function (x) { PROVINCES[x.slice(0, 2)] = x.slice(3); });
  function provinceCode(text) {
    const c = String(text || '').trim().toUpperCase().replace(/[^A-Z]/g, '').slice(0, 2);
    return c.length === 2 ? c : '';
  }
  const provinceName = function (code) { return PROVINCES[provinceCode(code)] || ''; };

  // Coordinates pasted from a map ("45.4321, 9.5678", "45,4321 9,5678" or a Google Maps link): { lat, lon } or null.
  function parseCoordinates(text) {
    const s = String(text || '');
    const m = /!3d(-?\d{1,2}\.\d+)!4d(-?\d{1,3}\.\d+)/.exec(s) || /@(-?\d{1,2}\.\d+),(-?\d{1,3}\.\d+)/.exec(s) ||
      /(-?\d{1,2}\.\d{3,})\s*[,;\s]\s*(-?\d{1,3}\.\d{3,})/.exec(s) || /(-?\d{1,2},\d{3,})[;\s]+(-?\d{1,3},\d{3,})/.exec(s);
    if (!m) return null;
    const lat = parseFloat(m[1].replace(',', '.')), lon = parseFloat(m[2].replace(',', '.'));
    return Math.abs(lat) <= 90 && Math.abs(lon) <= 180 ? { lat: lat, lon: lon } : null;
  }

  function streetKey(street, town) {
    return streetName(street) + '|' + norm(town);
  }

  function newSubzone(name, town) {
    return {
      id: 'sz' + Math.random().toString(36).slice(2, 9),
      name: name || '',
      town: town || '',
      modules: { alaA: false, casello: true, alaB: true },
      route: '',
      locked: 0,   // when the route was checked and locked (time), 0 = not locked
    };
  }

  function newProject() {
    return {
      app: 'casellino',
      version: 2,
      zone: '',
      owner: '',
      subzones: [newSubzone('', '')],
      streets: {},      // streetKey -> { color: 'RRGGBB' }
      streetLists: {},  // norm(town) -> [street names] (official list, optional)
      geo: {},          // map query -> { lat, lon, found: 'civico' | 'via' } or { found: 'no' }
      pins: {},         // points put right by hand: pinKey (street + number) -> { lat, lon }
      depot: '',        // address of the office where the round starts and ends, optional (written from depotAddr)
      depotAddr: { comune: '', provincia: '', via: '', civico: '' },
      depotName: '',    // its name, optional
      depotPoint: null, // its point when put on the map by hand or with the device position: { lat, lon, found: 'mano' | 'gps' }
      wall: null,       // the frame drawn by the user (modules left to right, pencil marks), optional
      cloud: null,      // where it is saved in the account: { id, versione, aggiornato_il }, optional
      linkPrint: 'strisce', // the link symbols: printed in the strips ('strisce') or on a sheet of stickers ('adesivi')
      baricentrica: null, // this zone is split among the others of its group when one is missing: { modo, colori }
    };
  }

  /*
   * The sign over the frame (official rules for the frame, 4 December 2026): what kind of line the sub-zone is, and
   * what its sign says. kind: 'A' | 'B' (sub-zone A or B) | 'LM' (market line) | 'LB' (business line) | '' (from the
   * name); area: the group of zones; mezzo, targa: the vehicle and its plate; tipologia: R/NR; cassette: the post
   * boxes to empty; altro: anything else (for a market line: feeding, pick-ups); colore: the colour of this zone in the
   * zone that is split among the group (one of PART_COLORS), on the sign.
   */
  const SIGN_FIELDS = ['kind', 'area', 'mezzo', 'targa', 'tipologia', 'cassette', 'altro', 'colore'];
  function sanitizeSign(s) {
    const out = {};
    SIGN_FIELDS.forEach(function (k) { out[k] = String(s && s[k] || '').slice(0, k === 'altro' || k === 'cassette' ? 300 : 60); });
    if (['A', 'B', 'LM', 'LB'].indexOf(out.kind) < 0) out.kind = '';
    if (out.colore && PART_COLORS.indexOf(out.colore) < 0) out.colore = '';
    return out;
  }
  // The official colours of the lines: sub-zone A blue, B yellow, market line green, business line red.
  const KIND_COLORS = { A: '1F5FBF', B: 'F2C200', LM: '2E9E4F', LB: 'D7262E' };
  const KIND_NAMES = { A: 'Sottozona A', B: 'Sottozona B', LM: 'Linea mercato', LB: 'Linea business' };
  function signKind(sz) {
    const k = sz && sz.sign && sz.sign.kind;
    if (k) return k;
    const m = /([AB])\s*$/i.exec(String(sz && sz.name || ''));
    return m ? m[1].toUpperCase() : '';
  }
  // The towns of a sub-zone, in the order they come in its route: its own, then every «COMUNE:» line.
  function subzoneTowns(sz) {
    const out = [];
    const add = function (t) { t = String(t || '').trim(); if (t && !out.some(function (x) { return norm(x) === norm(t); })) out.push(t); };
    add(sz.town);
    String(sz.route || '').split(/\r?\n/).forEach(function (l) { const m = /^\s*comune\s*:(.*)$/i.exec(l); if (m) add(m[1]); });
    return out;
  }

  // Files written before v0.5.0 used an older word for the big module: any key starting
  // with "casell" means "casello".
  function renameBigModule(obj) {
    const out = {};
    if (!obj || typeof obj !== 'object') return out;
    Object.keys(obj).forEach(function (k) { out[/^casell/i.test(k) ? 'casello' : k] = obj[k]; });
    return out;
  }

  // Makes an object loaded from a file safe to use (missing fields, wrong types).
  // Files of version 1 had one text per strip ("rows"): they become one route.
  function sanitizeProject(p) {
    const out = newProject();
    if (!p || typeof p !== 'object') return out;
    out.zone = String(p.zone || '');
    out.owner = String(p.owner || '');
    if (p.linkPrint === 'adesivi') out.linkPrint = 'adesivi';
    if (p.baricentrica && typeof p.baricentrica === 'object') out.baricentrica = sanitizeSplit(p.baricentrica);
    if (Array.isArray(p.subzones) && p.subzones.length) {
      out.subzones = p.subzones.map(function (s) {
        const sz = newSubzone(String(s && s.name || ''), String(s && s.town || ''));
        if (s && s.id) sz.id = String(s.id);
        const mods = renameBigModule(s && s.modules);
        MODULES.forEach(function (m) {
          if (typeof mods[m] === 'boolean') sz.modules[m] = mods[m];
        });
        if (s && typeof s.route === 'string') sz.route = s.route;
        else if (s && s.rows) sz.route = rowsToRoute(renameBigModule(s.rows), sz.modules, sz.town);
        sz.locked = s && Number(s.locked) > 0 ? Number(s.locked) : 0;
        if (s && typeof s.routeBefore === 'string' && s.routeBefore) sz.routeBefore = s.routeBefore; // before the last optimization
        // the segnacasella: the line of the route changed last (Garadron, 25 November 2026)
        if (s && s.mark && Number(s.mark.line) >= 0) {
          sz.mark = { line: Math.floor(Number(s.mark.line)), at: Number(s.mark.at) || 0 };
          if (Number(s.mark.tok) >= 0 && s.mark.tok !== null) sz.mark.tok = Math.floor(Number(s.mark.tok));   // the number written last
        }
        if (s && s.sign && typeof s.sign === 'object') sz.sign = sanitizeSign(s.sign);
        return sz;
      });
    }
    if (p.streets && typeof p.streets === 'object') {
      Object.keys(p.streets).forEach(function (k) {
        const c = p.streets[k] && String(p.streets[k].color || '').replace('#', '').toUpperCase();
        if (/^[0-9A-F]{6}$/.test(c)) out.streets[k] = { color: c };
      });
    }
    if (p.pins && typeof p.pins === 'object') {
      Object.keys(p.pins).forEach(function (k) {
        const g = p.pins[k];
        if (g && isFinite(g.lat) && isFinite(g.lon)) out.pins[k] = { lat: +g.lat, lon: +g.lon };
      });
    }
    if (p.geo && typeof p.geo === 'object') {
      Object.keys(p.geo).forEach(function (q) {
        const g = p.geo[q];
        if (g && g.found === 'no') out.geo[q] = { found: 'no' };
        else if (g && isFinite(g.lat) && isFinite(g.lon)) out.geo[q] = { lat: +g.lat, lon: +g.lon, found: g.found === 'via' || g.found === 'mano' ? g.found : 'civico' }; // 'mano' = moved by hand
      });
    }
    out.depot = String(p.depot || '');
    const da = p.depotAddr || splitAddress(out.depot);   // works saved before v0.20.0 have the address in one line
    out.depotAddr = { comune: String(da.comune || ''), provincia: provinceCode(da.provincia), via: String(da.via || ''), civico: String(da.civico || '') };
    out.depotName = String(p.depotName || '');
    const d = p.depotPoint;
    out.depotPoint = d && isFinite(d.lat) && isFinite(d.lon) && d.lat !== null && d.lon !== null
      ? { lat: +d.lat, lon: +d.lon, found: d.found === 'gps' ? 'gps' : 'mano' } : null;
    out.wall = sanitizeWall(p.wall, out.subzones);
    if (p.cloud && /^[A-Za-z0-9_-]{8,40}$/.test(String(p.cloud.id || ''))) {
      out.cloud = { id: String(p.cloud.id), versione: Number(p.cloud.versione) || 0, aggiornato_il: Number(p.cloud.aggiornato_il) || 0 };
      if (p.cloud.pending) out.cloud.pending = true;   // changed on this device and not yet in the account
      // fingerprints of what this device sent and got no answer for (the app closed): see cloudSave in ui.js
      if (Array.isArray(p.cloud.inviati)) out.cloud.inviati = p.cloud.inviati.filter(function (x) { return /^[a-z0-9.]{3,30}$/.test(String(x)); }).slice(-8);
    }
    if (p.streetLists && typeof p.streetLists === 'object') {
      Object.keys(p.streetLists).forEach(function (k) {
        if (Array.isArray(p.streetLists[k])) out.streetLists[norm(k)] = p.streetLists[k].map(String);
      });
    }
    return out;
  }

  // ---------------------------------------------------------------- parsing

  function expandNumberRange(a, b, step) {
    const out = [];
    const dir = a <= b ? 1 : -1;
    for (let n = a; dir > 0 ? n <= b : n >= b; n += dir * step) {
      out.push(String(n));
      if (out.length > MAX_RANGE_ITEMS) return null;
    }
    return out;
  }

  function expandLetters(num, from, to) {
    const f = from.toUpperCase(), t = to.toUpperCase();
    const alphabet = IT_LETTERS.indexOf(f) >= 0 && IT_LETTERS.indexOf(t) >= 0 ? IT_LETTERS : ALL_LETTERS;
    const i = alphabet.indexOf(f), j = alphabet.indexOf(t);
    if (i < 0 || j < 0) return null;
    const out = [];
    const dir = i <= j ? 1 : -1;
    for (let k = i; dir > 0 ? k <= j : k >= j; k += dir) out.push(num + alphabet[k]);
    return out;
  }

  // One comma-separated token -> list of pigeonholes, or { error }.
  // "17*": the mail of that pigeonhole goes to another line (it is underlined on the strip). Returns [text, marked].
  function otherLine(text) {
    const m = /\s*\*\s*$/.exec(text);
    return m ? [text.slice(0, m.index), true] : [text, false];
  }

  /*
   * "38@1": a link symbol (Garadron, 25 November 2026). Pigeonholes with the same number get the same symbol, even in
   * different streets: the mail of the people of one goes to the other (the owners of a bar get it at the bar).
   * Returns [text without it, number or 0].
   */
  function linkMark(text) {
    const m = /\s*@\s*(\d{1,2})(?!\d)/.exec(text);
    return m ? [text.slice(0, m.index) + text.slice(m.index + m[0].length), parseInt(m[1], 10) || 0] : [text, 0];
  }

  /*
   * The tabs (alette) of the official rules for the frame (4 December 2026): «15!» a red tab (a job of the postman on
   * that spot, or a danger: a dog, a box to empty…), «15+» a blue tab (something to look at: mail to forward, a firm
   * closed down, two families with the same surname). Returns [text without it, 'r' | 'b' | ''].
   */
  function tabMark(text) {
    let tab = '';
    const out = String(text).replace(/\s*([!+])/g, function (all, ch) { tab = ch === '!' ? 'r' : 'b'; return ''; });
    return [out, tab];
  }

  // The marks written after a number, in the order the parser reads them back: collega, tab, link.
  function marksTail(m) {
    return (m.other ? '*' : '') + (m.tab === 'r' ? '!' : m.tab === 'b' ? '+' : '') + (m.link ? '@' + m.link : '');
  }

  function parseToken(token) {
    const lm = linkMark(token);
    const tm = tabMark(lm[0]);
    let t = tm[0].trim();
    const link = lm[1], tab = tm[1];
    let span = 1;
    // a "*" anywhere ("17*", "13A* (2)", "9C*/9B*"): the pigeonhole's mail goes to another line
    const other = /\*/.test(t);
    if (other) t = t.replace(/\s*\*\s*/g, ' ').trim();
    const spanMatch = /\(\s*(\d{1,2})\s*\)\s*$/.exec(t);
    if (spanMatch) {
      span = parseInt(spanMatch[1], 10);
      if (span < 1) return { error: 'una casella non può essere larga 0' };
      t = t.slice(0, spanMatch.index).trim();
    }
    // second: a second number in the same pigeonhole, split by a diagonal line ("2/4")
    const cell = function (top, second) { return { top: top, second: second || '', span: span, other: other, link: link, tab: tab }; };

    if (t === '' || /^(vuota|vuoto|_)$/i.test(t)) return { cells: [cell('')] };

    let m = /^(\d+)\s*\.\.\s*(\d+)$/.exec(t);
    if (m) {
      const a = +m[1], b = +m[2];
      const list = expandNumberRange(a, b, a % 2 === b % 2 ? 2 : 1);
      if (!list) return { error: '«' + t + '» fa troppi numeri' };
      return { cells: list.map(function (n) { return cell(n); }) };
    }
    m = /^(\d+)\s*-\s*(\d+)\s+(pari|dispari|tutti)$/i.exec(t);
    if (m) {
      let a = +m[1];
      const b = +m[2], kind = m[3].toLowerCase();
      const dir = a <= b ? 1 : -1;
      if (kind === 'pari' && a % 2 !== 0) a += dir;
      if (kind === 'dispari' && a % 2 === 0) a += dir;
      const list = expandNumberRange(a, b, kind === 'tutti' ? 1 : 2);
      if (!list) return { error: '«' + t + '» fa troppi numeri' };
      return { cells: list.map(function (n) { return cell(n); }) };
    }
    m = /^(\d+)\s*([A-Za-z])\s*\.\.\s*(\d+)?\s*([A-Za-z])$/.exec(t);
    if (m && (!m[3] || m[3] === m[1])) {
      const list = expandLetters(m[1], m[2], m[4]);
      if (list) return { cells: list.map(function (n) { return cell(n); }) };
    }

    const parts = t.split('/');
    if (parts.length === 2 && parts[0].trim() && parts[1].trim()) {
      return { cells: [cell(parts[0].trim(), parts[1].trim())] };
    }
    return { cells: [cell(t)] };
  }

  // «2», «zona 2», «Z2» -> «2»; «fine», «nessuno», empty -> '' (no piece)
  function partLabel(text) {
    const t = String(text || '').trim();
    if (!t || /^(fine|nessun[oa]|-+)$/i.test(t)) return '';
    const m = /(\d{1,3}\s*[a-z]?)\s*$/i.exec(t);
    return (m ? m[1].replace(/\s+/g, '') : t).toUpperCase();
  }

  const BREAKS = [
    [/^fine\s+striscia\.?$/i, 'strip'],
    [/^fine\s+fila\.?$/i, 'row'],
    [/^striscia\s+vuota\.?$/i, 'skip'],
  ];

  /*
   * Parses a route text. Returns { items, warnings }; items are, in order:
   *   { kind:'cell', street, town, key, top, second, span, line, tok }
   *   { kind:'boundary', label, line }          (CONFINE: 2B, not printed)
   *   { kind:'break', mode:'strip'|'row'|'skip', line }
   */
  function parseRoute(text, baseTown) {
    const items = [];
    const warnings = [];
    let town = baseTown || '', part = '';
    const lines = String(text || '').split(/\r?\n/);
    lines.forEach(function (raw, lineIndex) {
      const line = raw.trim();
      if (!line || line[0] === '#') return;
      let m = /^comune\s*:(.*)$/i.exec(line);
      if (m) { town = m[1].trim() || baseTown || ''; return; }
      m = /^confine\s*:?(.*)$/i.exec(line);
      if (m) { items.push({ kind: 'boundary', label: m[1].trim(), line: lineIndex }); return; }
      // «TRATTO: 2» (the split zones, 4 December 2026): the pigeonholes after it are the piece of zone 2 when this zone
      // is split among the others of its group; «TRATTO: fine» ends it
      m = /^tratto\s*:(.*)$/i.exec(line);
      if (m) { part = partLabel(m[1]); return; }
      const br = BREAKS.find(function (b) { return b[0].test(line); });
      if (br) { items.push({ kind: 'break', mode: br[1], line: lineIndex }); return; }
      m = /^vuot[ae](?:\s+(\d{1,3}))?$/i.exec(line);
      if (m) {
        const n = m[1] ? parseInt(m[1], 10) : 1;
        for (let i = 0; i < n; i++) {
          items.push({ kind: 'cell', street: '', town: town, key: '', top: '', second: '', span: 1, line: lineIndex, tok: 0, part: part });
        }
        return;
      }
      const colon = line.indexOf(':');
      if (colon < 0) {
        // A name alone takes one pigeonhole with the name on the street line (e.g. a farmhouse).
        const [plain0, link] = linkMark(line);
        const [plain, tab] = tabMark(plain0);
        let [name, other] = otherLine(plain), span = 1;
        const sm = /\(\s*(\d{1,2})\s*\)\s*$/.exec(name);
        if (sm) { span = Math.max(1, parseInt(sm[1], 10)); name = name.slice(0, sm.index).trim(); }
        if (!other) [name, other] = otherLine(name);
        name = name.trim();
        // "C.NA ALTA / C.NA BASSA": two names in the same pigeonhole, one above the other (the colour is the first one's)
        const two = name.split('/').map(function (x) { return x.trim(); });
        const item = { kind: 'cell', street: name, town: town, key: streetKey(name, town), top: '', second: '', span: span, line: lineIndex, tok: 0, other: other, link: link, tab: tab, part: part };
        if (two.length === 2 && two[0] && two[1]) Object.assign(item, { street: two[0], key: streetKey(two[0], town), street2: two[1], key2: streetKey(two[1], town) });
        items.push(item);
        return;
      }
      let street = line.slice(0, colon).trim(), street2 = '';
      const names = street.split('/').map(function (x) { return x.trim(); });
      if (names.length === 2 && names[0] && names[1]) { street = names[0]; street2 = names[1]; }   // two names, one above the other
      const rest = line.slice(colon + 1);
      if (!street) warnings.push({ line: lineIndex, text: 'Riga ' + (lineIndex + 1) + ': manca il nome della via prima dei due punti.' });
      const tokens = rest.split(',');
      if (tokens.length > 1 && tokens[tokens.length - 1].trim() === '') tokens.pop();
      tokens.forEach(function (tok, tokIndex) {
        const r = parseToken(tok);
        if (r.error) {
          warnings.push({ line: lineIndex, text: 'Riga ' + (lineIndex + 1) + ': ' + r.error + '.' });
          return;
        }
        r.cells.forEach(function (c) {
          const item = { kind: 'cell', street: street, town: town, key: street ? streetKey(street, town) : '', top: c.top, second: c.second, span: c.span, line: lineIndex, tok: tokIndex, other: c.other, link: c.link, tab: c.tab, part: part };
          if (street2) Object.assign(item, { street2: street2, key2: streetKey(street2, town) });
          items.push(item);
        });
      });
    });
    return { items: items, warnings: warnings };
  }

  /*
   * Writes a street (all the lines with that key, in every sub-zone, "C.NA X" and "CASCINA X" alike)
   * with a new name; the numbers stay as they are, and the colour goes with the street.
   * Returns { lines, zones } (lines changed, indexes of the sub-zones touched).
   */
  function renameStreet(project, key, newName) {
    const name = String(newName || '').replace(/[:\r\n]/g, ' ').replace(/^#+/, '').replace(/\s+/g, ' ').trim();
    const out = { lines: 0, zones: [] };
    if (!name) return out;
    const rewrite = function (text, baseTown) {
      let town = baseTown || '', n = 0;
      const lines = String(text || '').split('\n').map(function (raw) {
        const line = raw.trim();
        if (!line || line[0] === '#' || /^confine\s*:?/i.test(line) || /^vuot[ae](?:\s+\d{1,3})?$/i.test(line) ||
          BREAKS.some(function (b) { return b[0].test(line); })) return raw;
        const m = /^comune\s*:(.*)$/i.exec(line);
        if (m) { town = m[1].trim() || baseTown || ''; return raw; }
        const colon = line.indexOf(':');
        const whole = (colon < 0 ? otherLine(otherLine(linkMark(line)[0])[0].replace(/\(\s*\d{1,2}\s*\)\s*$/, ''))[0] : line.slice(0, colon)).trim();
        // a pigeonhole with two names ("C.NA ALTA / C.NA BASSA"): each name is its own street
        const names = whole.split('/').length === 2 ? whole.split('/').map(function (x) { return x.trim(); }) : [whole];
        const street = names.find(function (x) { return x && streetKey(x, town) === key; });
        if (!street) return raw;
        const at = raw.indexOf(street);
        n++;
        return raw.slice(0, at) + name + raw.slice(at + street.length);
      });
      return { text: lines.join('\n'), n: n };
    };
    project.subzones.forEach(function (sz, i) {
      const r = rewrite(sz.route, sz.town);
      if (r.n) { sz.route = r.text; out.lines += r.n; out.zones.push(i); }
      if (sz.routeBefore) sz.routeBefore = rewrite(sz.routeBefore, sz.town).text; // "back to the round before" keeps the new name
    });
    const newKey = streetName(name) + key.slice(key.indexOf('|'));
    if (newKey !== key && project.streets[key]) {
      if (!project.streets[newKey]) project.streets[newKey] = project.streets[key];
      delete project.streets[key];
    }
    return out;
  }

  // The number of a house number, to compare them: "12" -> 12, "12B" -> 12.02, "12B/1" -> 12.02; null if none.
  function houseValue(text) {
    const m = /^\s*(\d{1,4})\s*([A-Za-z](?![A-Za-z]))?/.exec(String(text || ''));
    return m ? +m[1] + (m[2] ? (m[2].toUpperCase().charCodeAt(0) - 64) / 100 : 0) : null;
  }

  /*
   * Pigeonholes with two numbers written against the way the street goes ("1, 3, 4, 7/5, 6": it is 5/7).
   * The way comes from the numbers just before and after on the same line, so a street that turns
   * back (even numbers up, odd numbers down) is understood. Returns [{ line, tok, from, to, cell }].
   */
  function pairOrderFixes(text, baseTown) {
    const byLine = {};
    parseRoute(text, baseTown).items.forEach(function (it) {
      if (it.kind === 'cell' && it.top) (byLine[it.line] = byLine[it.line] || []).push(it);
    });
    const fixes = [];
    Object.keys(byLine).forEach(function (ln) {
      const cells = byLine[ln];
      const value = cells.map(function (c) {
        const a = houseValue(c.top), b = c.second ? houseValue(c.second) : null;
        return a === null ? null : (b === null ? a : (a + b) / 2);
      });
      cells.forEach(function (c, i) {
        const a = houseValue(c.top), b = houseValue(c.second);
        // only different numbers: with the same number (9C/9B) the numbers around do not tell the order of the letters
        if (!c.second || a === null || b === null || Math.floor(a) === Math.floor(b)) return;
        let before = null, after = null;
        for (let j = i - 1; j >= 0 && before === null; j--) before = value[j];
        for (let j = i + 1; j < cells.length && after === null; j++) after = value[j];
        const here = (a + b) / 2;
        let way = before !== null && after !== null ? Math.sign(after - before) : 0;
        if (!way && after !== null) way = Math.sign(after - here);
        if (!way && before !== null) way = Math.sign(here - before);
        if (way && Math.sign(b - a) !== way) fixes.push({ line: +ln, tok: c.tok, from: c.top + '/' + c.second, to: c.second + '/' + c.top, cell: c });
      });
    });
    return fixes;
  }

  // The same text with those pigeonholes the right way round: { text, fixes }.
  function fixPairOrder(text, baseTown) {
    const fixes = pairOrderFixes(text, baseTown);
    const lines = String(text || '').split('\n');
    fixes.forEach(function (f) {
      const line = lines[f.line];
      const colon = line.indexOf(':');
      const toks = line.slice(colon + 1).split(',');
      const tok = toks[f.tok];
      const c = f.cell;
      toks[f.tok] = /^\s*/.exec(tok)[0] + c.second + '/' + c.top + (c.span > 1 ? ' (' + c.span + ')' : '') + marksTail(c) + /\s*$/.exec(tok)[0];
      lines[f.line] = line.slice(0, colon + 1) + toks.join(',');
    });
    return { text: lines.join('\n'), fixes: fixes };
  }

  /*
   * «Completa il casello» (Garadron, 1 December 2026). The pigeonholes holding two numbers ("1/3"), one wide, that
   * could become two: [{ line, tok, street, key, text, cell }], in the order of the route.
   */
  function sharedCells(text, baseTown) {
    return parseRoute(text, baseTown).items.filter(function (it) {
      return it.kind === 'cell' && it.key && it.top && it.second && it.span === 1;
    }).map(function (c) { return { line: c.line, tok: c.tok, street: c.street, key: c.key, text: c.top + '/' + c.second, cell: c }; });
  }

  // The same text with the chosen pigeonholes (from sharedCells) split in two: "1/3" -> "1, 3", marks on both.
  function splitShared(text, chosen) {
    const lines = String(text || '').split('\n');
    const byLine = {};
    chosen.forEach(function (x) { (byLine[x.line] = byLine[x.line] || []).push(x); });
    Object.keys(byLine).forEach(function (ln) {
      const line = lines[ln], colon = line.indexOf(':');
      const toks = line.slice(colon + 1).split(',');
      byLine[ln].forEach(function (x) {
        const tok = toks[x.tok], c = x.cell;
        const mark = marksTail(c);
        toks[x.tok] = /^\s*/.exec(tok)[0] + c.top + mark + ', ' + c.second + mark + /\s*$/.exec(tok)[0];
      });
      lines[ln] = line.slice(0, colon + 1) + toks.join(',');
    });
    return lines.join('\n');
  }

  /*
   * How many pigeonholes are free in the modules of sub-zone k, with its route (or with `text` in its place):
   * { free, fits }. Free = its pigeonholes with nothing written, at the end of the strips («FINE STRISCIA») and at the
   * end of the route; fits = false when that text goes out of its modules more than the route does now.
   */
  function freeCells(project, k, text) {
    const sub = project.subzones[k];
    const look = function (route) {
      const subs = project.subzones.slice();
      subs[k] = Object.assign({}, sub, { route: route });
      return analyseProject(Object.assign({}, project, { subzones: subs }))[k];
    };
    const now = text === undefined ? null : look(sub.route);
    const a = look(text === undefined ? sub.route : text);
    if (a.overflow.length || (now && a.spillUsed > now.spillUsed)) return { free: 0, fits: false };
    return { free: Math.max(0, a.capacity - (a.used - a.spillUsed)), fits: true };
  }

  /*
   * The route with pigeonhole c changed: marks ={ other: true|false, link: number|0 } (what is not given stays).
   * A series like "7..15" is written out ("7, 9, 11*, 13, 15") so that only that pigeonhole changes.
   */
  function setCellMarks(route, c, marks) {
    const lines = String(route).split('\n');
    const line = lines[c.line];
    if (line === undefined) return String(route);
    const want = { other: 'other' in marks ? !!marks.other : !!c.other, link: 'link' in marks ? marks.link || 0 : c.link || 0,
      tab: 'tab' in marks ? marks.tab || '' : c.tab || '' };
    const tail = marksTail;
    const clean = function (t) { return tabMark(linkMark(t)[0])[0].replace(/\s*\*/g, '').replace(/\s+$/, ''); };
    const colon = line.indexOf(':');
    if (colon < 0) {
      lines[c.line] = clean(line) + tail(want);
      return lines.join('\n');
    }
    const toks = line.slice(colon + 1).split(',');
    const tok = toks[c.tok];
    if (tok === undefined) return String(route);
    const lead = /^\s*/.exec(tok)[0], end = /\s*$/.exec(tok)[0];
    const many = parseRoute('X:' + tok, '').items;
    if (many.length > 1) {
      toks[c.tok] = lead + many.map(function (x) {
        const mine = x.top === c.top && x.second === c.second;
        return x.top + (x.second ? '/' + x.second : '') + (x.span > 1 ? ' (' + x.span + ')' : '') + tail(mine ? want : x);
      }).join(', ') + end;
    } else toks[c.tok] = lead + clean(tok.trim()) + tail(want) + end;
    lines[c.line] = line.slice(0, colon + 1) + toks.join(',');
    return lines.join('\n');
  }

  /*
   * The anomaly check (Garadron, 26 November 2026): only looks, never changes the route. On every line of a street:
   * - a street (via, viale, vicolo…): the odd numbers go one way (up or down) and the even numbers one way; they may
   *   be mixed (1, 2, 4, 3, 5), one side after the other (1, 3, 5, 2, 4, 6), one side up and the other down;
   * - a square (piazza, piazzale): all the numbers one after the other, up or down.
   * A number that breaks its order ("1, 3, 5, 9, 7") is an anomaly: it may be wanted, the postman decides.
   * Returns [{ line, street, square, parity: 'dispari'|'pari'|'', way: 'in salita'|'in discesa', bad: [{ text, tok,
   * before, after }], seq: [{ text, bad }] }].
   */
  function orderAnomalies(text, baseTown) {
    const byLine = {};
    parseRoute(text, baseTown).items.forEach(function (it) {
      if (it.kind === 'cell' && it.top && it.street) (byLine[it.line] = byLine[it.line] || []).push(it);
    });
    const out = [];
    // the longest run that keeps the order, going up or down (the longer one; up when the same): the rest is out of place
    const keep = function (vals) {
      const best = function (up) {
        const len = [], prev = [];
        vals.forEach(function (v, i) {
          len[i] = 1; prev[i] = -1;
          for (let j = 0; j < i; j++) {
            if ((up ? vals[j] < v : vals[j] > v) && len[j] + 1 >= len[i] && len[j] + 1 > 1) { len[i] = len[j] + 1; prev[i] = j; }
          }
        });
        let end = 0;
        len.forEach(function (l, i) { if (l >= len[end]) end = i; });   // when the same, the nearest numbers stay
        const kept = {};
        for (let i = end; i >= 0; i = prev[i]) kept[i] = true;
        return { up: up, n: len[end], kept: kept };
      };
      const a = best(true), b = best(false);
      return b.n > a.n ? b : a;
    };
    Object.keys(byLine).forEach(function (ln) {
      const cells = byLine[ln];
      const square = /^(P\.?\s*Z?ZA|PIAZZ)/.test(norm(cells[0].street));
      // each pigeonhole gives its number; two numbers of the same side in one pigeonhole (5/7) count as one
      const entries = [];
      cells.forEach(function (c) {
        const nums = [c.top, c.second].filter(Boolean).map(function (t) { return { t: t, v: houseValue(t) }; })
          .filter(function (x) { return x.v !== null; });
        const groups = {};
        nums.forEach(function (x) { const k = square ? 'all' : (Math.floor(x.v) % 2 ? 'dispari' : 'pari'); (groups[k] = groups[k] || []).push(x); });
        Object.keys(groups).forEach(function (k) {
          const g = groups[k];
          entries.push({ group: k, v: g.reduce(function (s, x) { return s + x.v; }, 0) / g.length,
            text: c.second && g.length === 2 ? c.top + '/' + c.second : g[0].t, tok: c.tok });
        });
      });
      ['all', 'dispari', 'pari'].forEach(function (k) {
        // a number written twice is told apart, as repeated (findDuplicates), not as out of place
        const once = {};
        const list = entries.filter(function (e) { return e.group === k && !once[e.v] && (once[e.v] = true); });
        if (list.length < 3) return;
        const r = keep(list.map(function (e) { return e.v; }));
        if (r.n === list.length) return;
        const bad = [];
        list.forEach(function (e, i) {
          if (r.kept[i]) return;
          let before = null, after = null;
          for (let j = i - 1; j >= 0 && !before; j--) if (r.kept[j]) before = list[j].text;
          for (let j = i + 1; j < list.length && !after; j++) if (r.kept[j]) after = list[j].text;
          bad.push({ text: e.text, tok: e.tok, before: before, after: after });
        });
        out.push({ line: +ln, street: cells[0].street, square: square, parity: k === 'all' ? '' : k,
          way: r.up ? 'in salita' : 'in discesa', bad: bad,
          seq: list.map(function (e, i) { return { text: e.text, bad: !r.kept[i] }; }) });
      });
    });
    return out.sort(function (a, b) { return a.line - b.line; });
  }

  // The strips of a sub-zone in reading order: row 1 left to right, then row 2...
  function stripOrder(sz) {
    const out = [];
    for (let i = 0; i < ROWS_PER_MODULE; i++) {
      MODULES.forEach(function (m) {
        if (sz.modules[m]) out.push({ m: m, i: i, capacity: MODULE_SLOTS[m], cells: [], boundaries: [], used: 0 });
      });
    }
    return out;
  }

  /*
   * Fills the strips with the route items, in reading order.
   * A pigeonhole that does not fit at the end of a strip moves whole to the next one.
   * Returns { strips, overflow, notes }.
   */
  function layoutRoute(items, strips) {
    // a strip may start with slots already taken ("reserved") by the end of the previous sub-zone;
    // a piece of a drawn frame goes from slot `from` to slot `to`
    const first = function (k) {
      if (k >= strips.length) return 0;
      return strips[k].from !== undefined ? strips[k].from : (strips[k].reserved || 0);
    };
    const limit = function (k) { return strips[k].to !== undefined ? strips[k].to + 1 : strips[k].capacity; };
    let p = 0, pos = first(0);
    const overflow = [];
    const notes = [];
    function next() { p++; pos = first(p); }
    function rowStart() { return pos === first(p) && (p === 0 || p >= strips.length || strips[p].i !== strips[p - 1].i); }
    items.forEach(function (it) {
      if (it.kind === 'boundary') {
        if (p < strips.length) strips[p].boundaries.push({ label: it.label, at: pos, line: it.line });
        return;
      }
      if (it.kind === 'break') {
        if (it.mode === 'strip') { if (pos > first(p)) next(); }
        else if (it.mode === 'row') {
          if (!rowStart() && p < strips.length) {
            const row = strips[p].i;
            while (p < strips.length && strips[p].i === row) p++;
            pos = first(p);
          }
        } else if (it.mode === 'skip') { if (pos > first(p)) next(); next(); }
        return;
      }
      if (p >= strips.length) { overflow.push(it); return; }
      if (it.span > limit(p) - first(p) && !strips.slice(p).some(function (x, j) { return it.span <= limit(p + j) - first(p + j); })) {
        notes.push({ line: it.line, text: 'Riga ' + (it.line + 1) + ': una casella larga ' + it.span + ' non entra in nessuna striscia.' });
        return;
      }
      if (pos + it.span > limit(p)) {
        notes.push({ line: it.line, soft: true, text: 'Riga ' + (it.line + 1) + ': «' + (it.top || it.street) + '» non entrava alla fine della striscia ed è passata alla striscia dopo.' });
        next();
        while (p < strips.length && pos + it.span > limit(p)) next();
        if (p >= strips.length) { overflow.push(it); return; }
      }
      const s = strips[p];
      s.cells.push(Object.assign({}, it, { m: s.m, i: s.i, wi: s.wi, start: pos, end: pos + it.span - 1 }));
      pos += it.span;
      s.used = pos;
      if (pos === limit(p)) next();
    });
    strips.forEach(function (s) { s.runs = streetRuns(s.cells, s.capacity); });
    return { strips: strips, overflow: overflow, notes: notes };
  }

  /*
   * Street-name runs on the lower line: consecutive pigeonholes of the same street.
   * The lower line only ever holds street names; numbers stay in the pigeonholes above. Runs are cut at page edges so that every
   * printed piece of strip still shows the street name.
   */
  function streetRuns(cells, capacity) {
    const runs = [];
    let cur = null;
    cells.forEach(function (c) {
      if (c.start >= capacity) { cur = null; return; }
      const free = !!c.key;
      const sameRun = cur && free && cur.key === c.key && cur.street2 === c.street2 && cur.end + 1 === c.start &&
        Math.floor(c.start / SLOTS_PER_PAGE) === Math.floor(cur.start / SLOTS_PER_PAGE) &&
        Math.floor(c.end / SLOTS_PER_PAGE) === Math.floor(cur.start / SLOTS_PER_PAGE);
      if (sameRun) { cur.end = c.end; return; }
      if (free) {
        cur = { key: c.key, street: c.street, street2: c.street2, key2: c.key2, town: c.town, start: c.start, end: Math.min(c.end, capacity - 1) };
        runs.push(cur);
      } else cur = null;
    });
    return runs;
  }

  function emptyLayout(m) {
    return { m: m, cells: [], boundaries: [], runs: [], used: 0, capacity: MODULE_SLOTS[m] };
  }

  /*
   * Lays out every sub-zone of a project, in order. When the route of a sub-zone is longer than
   * its own modules, the rest continues in the next sub-zone, on the same (last) row, from its
   * first module: in a real frame the row goes on to the right. The next sub-zone then starts
   * that row after those pigeonholes.
   * Returns one analysis per sub-zone:
   *   { strips, spill, overflow, warnings, used, capacity, spillUsed, [module][row] = { layout } }
   * strips: its own strips (cells coming from the previous sub-zone have c.foreign = its name);
   * spill: pieces of the next sub-zone's strips holding this sub-zone's continuation.
   */
  function analyseLegacy(project) {
    const subzones = project.subzones;
    const list = [];
    let incoming = null;
    subzones.forEach(function (sz, k) {
      const name = sz.name || 'sottozona ' + (k + 1);
      const parsed = parseRoute(sz.route, sz.town);
      const strips = stripOrder(sz);
      if (incoming) {
        const rowStrips = strips.filter(function (s) { return s.i === incoming.row; });
        const tmp = rowStrips.map(function (s) {
          return { m: s.m, i: s.i, capacity: s.capacity, cells: [], boundaries: [], used: 0, target: name, targetIndex: k };
        });
        const r = layoutRoute(incoming.items, tmp);
        tmp.forEach(function (t, j) {
          rowStrips[j].reserved = t.used;
          rowStrips[j].used = t.used;
          t.cells.forEach(function (c) {
            c.place = name;
            rowStrips[j].cells.push(Object.assign({}, c, { foreign: incoming.name, fromIndex: incoming.index }));
          });
          if (t.used > 0 && t.used < t.capacity) {
            rowStrips[j].boundaries.push({ label: name, at: t.used, line: -1 });
            t.boundaries.push({ label: name, at: t.used, line: -1 });
          }
        });
        list[incoming.index].spill = tmp.filter(function (t) { return t.cells.length; });
        list[incoming.index].overflow = r.overflow;
      }
      const res = layoutRoute(parsed.items, strips);
      list.push({ strips: res.strips, spill: [], overflow: res.overflow, warnings: parsed.warnings.concat(res.notes), name: name });
      incoming = res.overflow.length && k + 1 < subzones.length && strips.length
        ? { items: res.overflow, row: strips[strips.length - 1].i, index: k, name: name } : null;
    });
    list.forEach(function (out) {
      const own = function (s) { return s.used - (s.reserved || 0); };
      out.capacity = out.strips.reduce(function (a, s) { return a + s.capacity - (s.reserved || 0); }, 0);
      out.spillUsed = out.spill.reduce(function (a, s) { return a + s.used; }, 0);
      out.used = out.strips.reduce(function (a, s) { return a + own(s); }, 0) + out.spillUsed +
        out.overflow.reduce(function (a, c) { return a + c.span; }, 0);
      if (out.spill.length) {
        out.warnings.unshift({ line: -1, soft: true, text: 'Il giro continua nella sottozona ' + out.spill[0].target + ': ' +
          out.spillUsed + ' caselle nella fila ' + (out.spill[0].i + 1) + '.' });
      }
      if (out.overflow.length) {
        out.warnings.unshift({ line: out.overflow[0].line, text: 'Il giro è più lungo dei moduli: ' + out.overflow.length +
          (out.overflow.length === 1 ? ' casella non entra' : ' caselle non entrano') + ' (dalla riga ' + (out.overflow[0].line + 1) + ').' });
      }
      MODULES.forEach(function (m) {
        out[m] = [];
        for (let i = 0; i < ROWS_PER_MODULE; i++) {
          const s = out.strips.find(function (x) { return x.m === m && x.i === i; });
          out[m].push({ layout: s || emptyLayout(m) });
        }
      });
    });
    return list;
  }

  function analyseProject(project) {
    if (project.wall && project.wall.modules && project.wall.modules.length) return analyseWall(project);
    const list = analyseLegacy(project);
    list.forEach(function (out, k) {
      const rows = {};
      MODULES.forEach(function (m) { rows[m] = out[m].map(function (x) { return x.layout; }); });
      out.sheets = [{ name: out.name, modules: project.subzones[k].modules, rows: rows }];
    });
    return list;
  }

  // One sub-zone on its own (no continuation into other sub-zones).
  function analyseSubzone(sz) {
    return analyseProject({ subzones: [sz] })[0];
  }

  // The pigeonholes written in this sub-zone's route, wherever they ended up.
  function allCells(a) {
    const cells = [];
    a.strips.forEach(function (s) { s.cells.forEach(function (c) { if (!c.foreign) cells.push(c); }); });
    (a.spill || []).forEach(function (s) { s.cells.forEach(function (c) { cells.push(c); }); });
    return cells.concat(a.overflow);
  }

  function placeName(sz, c) {
    const who = sz.name ? sz.name + ', ' : '';
    if (c.m === undefined) return who + 'fuori dai moduli';
    return who + (c.place ? 'nella ' + c.place + ' ' : '') + 'fila ' + (c.i + 1) + ' ' + MODULE_NAMES[c.m] + ' casella ' + (c.start + 1);
  }

  // Same house number of the same street written more than once in the project.
  function findDuplicates(project) {
    const seen = {};
    const dups = [];
    const all = analyseProject(project);
    project.subzones.forEach(function (sz, k) {
      allCells(all[k]).forEach(function (c) {
        [c.top, c.second].forEach(function (n) {
          if (!c.key || !/^\d+\s*[A-Z]?$/i.test(n)) return;
          const key = c.key + '|' + norm(n).replace(/\s/g, '');
          (seen[key] = seen[key] || []).push({ text: placeName(sz, c), zone: k, line: c.line, street: c.street, number: n });
        });
      });
    });
    Object.keys(seen).forEach(function (k) {
      if (seen[k].length > 1) {
        const parts = k.split('|');
        // where: the places in words; places: sub-zone and line of each one (to go there)
        dups.push({ street: parts[0], number: parts[2], town: parts[1], where: seen[k].map(function (x) { return x.text; }), places: seen[k] });
      }
    });
    return dups;
  }

  // ---------------------------------------------------------------- the frame drawn by the user

  /*
   * A drawn frame ("mobile") lists the modules of the whole zone from left to right, each one a
   * casello (91 slots) or an ala (33 slots) belonging to a sub-zone, plus pencil marks: a mark at
   * (row, module, slot) gives that row of that module, from that slot to the right, to another
   * sub-zone. Each sub-zone's route then fills only its own slots, in reading order: row 1 from
   * left to right across the whole frame, then row 2, and so on. This covers every shape: a route
   * that ends in the next sub-zone's casello, a sub-zone with two alas, one that takes half of the
   * last row of the other...
   */
  const WALL_SLOTS = { casello: 91, ala: 33 };

  function sanitizeWall(w, subzones) {
    if (!w || typeof w !== 'object' || !Array.isArray(w.modules) || !w.modules.length) return null;
    const ids = subzones.map(function (s) { return s.id; });
    const modules = w.modules.map(function (m) {
      return { type: m && m.type === 'casello' ? 'casello' : 'ala', owner: ids.indexOf(m && m.owner) >= 0 ? m.owner : ids[0] };
    });
    const marks = (Array.isArray(w.marks) ? w.marks : []).filter(function (k) {
      return k && k.row >= 0 && k.row < ROWS_PER_MODULE && k.module >= 0 && k.module < modules.length &&
        k.slot >= 0 && k.slot < WALL_SLOTS[modules[k.module].type] && ids.indexOf(k.owner) >= 0;
    }).map(function (k) { return { row: +k.row, module: +k.module, slot: +k.slot, owner: k.owner }; });
    return { modules: modules, marks: marks };
  }

  // Which sub-zone owns each slot of one row of one module (array of sub-zone ids).
  function wallOwners(wall, row, wi) {
    const mod = wall.modules[wi];
    const owners = [];
    for (let s = 0; s < WALL_SLOTS[mod.type]; s++) owners.push(mod.owner);
    wall.marks.filter(function (k) { return k.row === row && k.module === wi; })
      .sort(function (a, b) { return a.slot - b.slot; })
      .forEach(function (k) { for (let s = k.slot; s < owners.length; s++) owners[s] = k.owner; });
    return owners;
  }

  // The pencil: from this slot to the right (until the next mark) the row belongs to `owner`.
  function setWallMark(wall, row, wi, slot, owner) {
    wall.marks = wall.marks.filter(function (k) { return !(k.row === row && k.module === wi && k.slot === slot); });
    wall.marks.push({ row: row, module: wi, slot: slot, owner: owner });
    tidyWallMarks(wall);
  }

  // The eraser: removes the mark that decides this slot.
  function removeWallMark(wall, row, wi, slot) {
    let best = null;
    wall.marks.forEach(function (k) {
      if (k.row === row && k.module === wi && k.slot <= slot && (!best || k.slot > best.slot)) best = k;
    });
    if (best) wall.marks.splice(wall.marks.indexOf(best), 1);
    tidyWallMarks(wall);
  }

  // Drops marks that change nothing (same owner as the slot before them).
  function tidyWallMarks(wall) {
    const keep = [];
    wall.marks.slice().sort(function (a, b) { return a.row - b.row || a.module - b.module || a.slot - b.slot; }).forEach(function (k) {
      const before = k.slot === 0 ? wall.modules[k.module].owner : wallOwners({ modules: wall.modules, marks: keep }, k.row, k.module)[k.slot - 1];
      if (before !== k.owner || (k.slot === 0 && k.owner !== wall.modules[k.module].owner)) keep.push(k);
    });
    wall.marks = keep.filter(function (k) { return !(k.slot === 0 && k.owner === wall.modules[k.module].owner); });
  }

  // The drawn frame that matches the sub-zones as they are now (their modules, left to right),
  // with marks where a route continues into the next sub-zone: nothing moves when it is drawn.
  function wallFromSubzones(project) {
    const all = analyseLegacy(project);
    const modules = [];
    const where = {};
    project.subzones.forEach(function (sz) {
      MODULES.forEach(function (m) {
        if (!sz.modules[m]) return;
        where[sz.id + '|' + m] = modules.length;
        modules.push({ type: m === 'casello' ? 'casello' : 'ala', owner: sz.id });
      });
    });
    const wall = { modules: modules, marks: [] };
    all.forEach(function (a, k) {
      (a.spill || []).forEach(function (s) {
        const target = project.subzones[s.targetIndex];
        const wi = where[target.id + '|' + s.m];
        if (wi === undefined) return;
        wall.marks.push({ row: s.i, module: wi, slot: 0, owner: project.subzones[k].id });
        if (s.used < s.capacity) wall.marks.push({ row: s.i, module: wi, slot: s.used, owner: target.id });
      });
    });
    return wall;
  }

  // The same layout as analyseLegacy, for a drawn frame.
  function analyseWall(project) {
    const wall = project.wall;
    const subs = project.subzones;
    const index = {};
    subs.forEach(function (s, k) { index[s.id] = k; });
    const nameOf = function (k) { return subs[k].name || 'sottozona ' + (k + 1); };
    const pieces = subs.map(function () { return []; });
    const phys = {};
    for (let i = 0; i < ROWS_PER_MODULE; i++) {
      wall.modules.forEach(function (mod, wi) {
        const owners = wallOwners(wall, i, wi);
        const st = { m: mod.type, wi: wi, i: i, capacity: owners.length, cells: [], boundaries: [], used: 0, owners: owners };
        phys[i + ':' + wi] = st;
        let s = 0;
        while (s < owners.length) {
          let e = s;
          while (e + 1 < owners.length && owners[e + 1] === owners[s]) e++;
          const k = index[owners[s]];
          if (k !== undefined) pieces[k].push({ m: mod.type, wi: wi, i: i, capacity: owners.length, from: s, to: e, cells: [], boundaries: [], used: 0 });
          if (s > 0) st.boundaries.push({ label: k !== undefined ? nameOf(k) : '', at: s, line: -1 });
          s = e + 1;
        }
      });
    }
    const results = subs.map(function (sz, k) {
      const parsed = parseRoute(sz.route, sz.town);
      const res = layoutRoute(parsed.items, pieces[k]);
      res.strips.forEach(function (pc) {
        pc.cells.forEach(function (c) { phys[pc.i + ':' + pc.wi].cells.push(Object.assign({}, c, { owner: k })); });
      });
      return { parsed: parsed, res: res };
    });
    Object.keys(phys).forEach(function (key) {
      const st = phys[key];
      st.cells.sort(function (a, b) { return a.start - b.start; });
      st.runs = streetRuns(st.cells, st.capacity);
      st.used = st.cells.reduce(function (a, c) { return Math.max(a, c.end + 1); }, 0);
    });
    return subs.map(function (sz, k) {
      const own = wall.modules.map(function (mod, wi) { return { mod: mod, wi: wi }; }).filter(function (x) { return x.mod.owner === sz.id; });
      const strips = [];
      for (let i = 0; i < ROWS_PER_MODULE; i++) {
        own.forEach(function (x) {
          const st = phys[i + ':' + x.wi];
          strips.push(Object.assign({}, st, {
            cells: st.cells.map(function (c) { return c.owner === k ? c : Object.assign({}, c, { foreign: nameOf(c.owner), fromIndex: c.owner }); }),
          }));
        });
      }
      const spill = [];
      Object.keys(phys).forEach(function (key) {
        const st = phys[key];
        if (wall.modules[st.wi].owner === sz.id) return;
        const mine = st.cells.filter(function (c) { return c.owner === k; });
        if (!mine.length) return;
        const target = index[wall.modules[st.wi].owner];
        mine.forEach(function (c) { c.place = nameOf(target); });
        spill.push(Object.assign({}, st, { cells: mine, runs: streetRuns(mine, st.capacity), target: nameOf(target), targetIndex: target }));
      });
      spill.sort(function (a, b) { return a.i - b.i || a.wi - b.wi; });
      const r = results[k];
      const out = { strips: strips, spill: spill, overflow: r.res.overflow, warnings: r.parsed.warnings.concat(r.res.notes), name: nameOf(k), wall: true };
      // slots of its own modules (the ones in another sub-zone's module are shown apart, like a continuation)
      out.capacity = pieces[k].filter(function (pc) { return wall.modules[pc.wi].owner === sz.id; })
        .reduce(function (a, pc) { return a + pc.to - pc.from + 1; }, 0);
      const ownCells = strips.reduce(function (a, st) { return a.concat(st.cells.filter(function (c) { return !c.foreign; })); }, []);
      out.spillUsed = spill.reduce(function (a, st) { return a + st.cells.reduce(function (b, c) { return b + c.span; }, 0); }, 0);
      out.used = ownCells.reduce(function (a, c) { return a + c.span; }, 0) + out.spillUsed +
        out.overflow.reduce(function (a, c) { return a + c.span; }, 0);
      if (out.overflow.length) {
        out.warnings.unshift({ line: out.overflow[0].line, text: 'Il giro è più lungo delle caselle della sottozona: ' + out.overflow.length +
          (out.overflow.length === 1 ? ' casella non entra' : ' caselle non entrano') + ' (dalla riga ' + (out.overflow[0].line + 1) +
          '). Nel disegno del mobile segna con la matita dove continua.' });
      }
      out.sheets = wallSheets(sz, own, phys, nameOf(k));
      MODULES.forEach(function (m) {
        out[m] = [];
        for (let i = 0; i < ROWS_PER_MODULE; i++) out[m].push({ layout: emptyLayout(m) });
      });
      return out;
    });
  }

  // The printed sheets of a sub-zone: its modules go on the template's places (Ala A, Casello,
  // Ala B) from left to right; what does not fit goes on another sheet.
  function wallSheets(sz, own, phys, name) {
    const sheets = [];
    let cur = null;
    const fresh = function () {
      cur = { name: name + (sheets.length ? ' (' + (sheets.length + 1) + ')' : ''), modules: { alaA: false, casello: false, alaB: false }, rows: {} };
      sheets.push(cur);
    };
    own.forEach(function (x) {
      let place;
      if (!cur) fresh();
      if (x.mod.type === 'casello') {
        if (cur.modules.casello || cur.modules.alaB) fresh();
        place = 'casello';
      } else if (!cur.modules.casello && !cur.modules.alaA) place = 'alaA';
      else if (!cur.modules.alaB) place = 'alaB';
      else { fresh(); place = 'alaA'; }
      cur.modules[place] = true;
      cur.rows[place] = [];
      for (let i = 0; i < ROWS_PER_MODULE; i++) cur.rows[place].push(phys[i + ':' + x.wi]);
    });
    return sheets;
  }

  // ---------------------------------------------------------------- old files (one text per strip)

  // Joins the texts of the strips in reading order. A strip that was not full ends with
  // FINE STRISCIA, an empty one becomes STRISCIA VUOTA, so every pigeonhole keeps its place.
  function rowsToRoute(rows, modules, baseTown) {
    const out = [];
    let town = baseTown || '';
    let pendingEmpty = 0;
    for (let i = 0; i < ROWS_PER_MODULE; i++) {
      MODULES.forEach(function (m) {
        if (!modules[m]) return;
        const text = String(rows && rows[m] && rows[m][i] || '').replace(/^\s+|\s+$/g, '');
        const hasCells = parseRoute(text, town).items.some(function (it) { return it.kind === 'cell'; });
        if (!hasCells) {
          pendingEmpty++;
          if (text) { out.push(text); }
          return;
        }
        for (; pendingEmpty > 0; pendingEmpty--) out.push('STRISCIA VUOTA');
        if (norm(town) !== norm(baseTown)) out.push('COMUNE: ' + baseTown);
        town = baseTown;
        out.push('# ---- fila ' + (i + 1) + ', ' + MODULE_NAMES[m] + ' ----');
        out.push(text);
        text.split(/\r?\n/).forEach(function (l) {
          const mm = /^\s*comune\s*:(.*)$/i.exec(l);
          if (mm) town = mm[1].trim() || baseTown;
        });
        const strip = [{ m: m, i: i, capacity: MODULE_SLOTS[m], cells: [], boundaries: [], used: 0 }];
        const lay = layoutRoute(parseRoute(text, baseTown).items, strip);
        if (lay.strips[0].used < MODULE_SLOTS[m] && !lay.overflow.length) out.push('FINE STRISCIA');
      });
    }
    return out.join('\n');
  }

  // ---------------------------------------------------------------- colours

  function paletteEntry(hex) {
    return PALETTE.find(function (c) { return c.hex === String(hex || '').toUpperCase(); }) || null;
  }

  function paletteName(hex) {
    const p = paletteEntry(hex);
    return p ? p.name : '#' + hex;
  }

  function toLab(hex) {
    const v = [0, 2, 4].map(function (i) {
      const c = parseInt(String(hex).slice(i, i + 2), 16) / 255;
      return c <= 0.04045 ? c / 12.92 : Math.pow((c + 0.055) / 1.055, 2.4);
    });
    const x = (0.4124 * v[0] + 0.3576 * v[1] + 0.1805 * v[2]) / 0.95047;
    const y = 0.2126 * v[0] + 0.7152 * v[1] + 0.0722 * v[2];
    const z = (0.0193 * v[0] + 0.1192 * v[1] + 0.9505 * v[2]) / 1.08883;
    const f = function (t) { return t > 0.008856 ? Math.cbrt(t) : 7.787 * t + 16 / 116; };
    return [116 * f(y) - 16, 500 * (f(x) - f(y)), 200 * (f(y) - f(z))];
  }

  // True when two colours must not be used for streets next to each other: they look alike
  // (CIELAB distance under 45) or they are two shades of the same hue (two greens, two blues).
  function similarColors(hexA, hexB) {
    if (String(hexA).toUpperCase() === String(hexB).toUpperCase()) return true;
    const a = toLab(hexA), b = toLab(hexB);
    if (Math.hypot(a[0] - b[0], a[1] - b[1], a[2] - b[2]) < 45) return true;
    const ca = Math.hypot(a[1], a[2]), cb = Math.hypot(b[1], b[2]);
    if (ca < 20 || cb < 20) return false; // greys, black, white: only the distance counts
    let d = Math.abs(Math.atan2(a[2], a[1]) - Math.atan2(b[2], b[1])) * 180 / Math.PI;
    if (d > 180) d = 360 - d;
    return d < 25;
  }

  // Streets that touch each other somewhere on the strips: key -> { otherKey: true }.
  function streetNeighbours(project) {
    const neighbours = {};
    const order = [];
    analyseProject(project).forEach(function (a) {
      a.strips.concat([{ cells: a.overflow }]).forEach(function (s) {
        let prev = null;
        s.cells.forEach(function (c) {
          if (!c.key) { prev = null; return; }
          if (!neighbours[c.key]) { neighbours[c.key] = {}; order.push(c.key); }
          if (prev && prev !== c.key) { neighbours[c.key][prev] = true; neighbours[prev][c.key] = true; }
          prev = c.key;
        });
      });
    });
    return { map: neighbours, order: order };
  }

  // The streets of each sub-zone's route (wherever its pigeonholes ended up): no colour may
  // repeat inside one of these groups.
  function subzoneStreets(project) {
    return analyseProject(project).map(function (a) {
      const keys = [];
      allCells(a).forEach(function (c) {
        [c.key, c.key2].forEach(function (k) { if (k && keys.indexOf(k) < 0) keys.push(k); });   // the second street has its own colour too
      });
      return keys;
    });
  }

  // The streets standing in each sub-zone's frame, including pigeonholes of the previous
  // sub-zone that continue there: colours are kept different there too, when possible.
  function frameStreets(project) {
    return analyseProject(project).map(function (a) {
      const keys = [];
      a.strips.forEach(function (s) { s.cells.forEach(function (c) { if (c.key && keys.indexOf(c.key) < 0) keys.push(c.key); }); });
      return keys;
    });
  }

  // For one street: the streets that must not share its colour (same sub-zone) -> { key: true }.
  function sameZoneStreets(groups, key) {
    const out = {};
    groups.forEach(function (g) {
      if (g.indexOf(key) < 0) return;
      g.forEach(function (k) { if (k !== key) out[k] = true; });
    });
    return out;
  }

  /*
   * Gives every street without a colour one that is not used by another street of the same
   * sub-zone and not similar to any street next to it, alternating light and dark colours.
   * Colours are stored in project.streets, so they never change by themselves; a colour that is
   * not in the palette any more, or that repeats in a sub-zone (older files), is given again.
   * Returns true if something was assigned.
   */
  function assignColors(project) {
    let changed = false;
    Object.keys(project.streets).forEach(function (k) {
      if (!paletteEntry(project.streets[k].color)) { delete project.streets[k]; changed = true; }
    });
    const groups = subzoneStreets(project);
    groups.forEach(function (g) {
      const taken = {};
      g.forEach(function (k) {
        const col = project.streets[k] && project.streets[k].color;
        if (!col) return;
        if (taken[col]) { delete project.streets[k]; changed = true; } else taken[col] = true;
      });
    });
    const frames = frameStreets(project);
    const nb = streetNeighbours(project);
    const usage = {};
    Object.keys(project.streets).forEach(function (k) {
      const col = project.streets[k].color;
      usage[col] = (usage[col] || 0) + 1;
    });
    const choices = PALETTE.filter(function (c) { return c.name !== 'bianco'; });
    // in the order of the routes, sub-zone after sub-zone: the end of a route that continues in
    // the next frame gets its colours before the streets of that frame, which then avoid them
    const order = [];
    groups.forEach(function (g) { g.forEach(function (k) { if (order.indexOf(k) < 0) order.push(k); }); });
    nb.order.forEach(function (k) { if (order.indexOf(k) < 0) order.push(k); });
    order.forEach(function (key) {
      if (project.streets[key]) return;
      const near = Object.keys(nb.map[key] || {}).filter(function (n) { return project.streets[n]; })
        .map(function (n) { return project.streets[n].color; });
      const zone = sameZoneStreets(groups, key);
      const used = {};
      Object.keys(zone).forEach(function (k) { if (project.streets[k]) used[project.streets[k].color] = true; });
      const inFrame = {};
      Object.keys(sameZoneStreets(frames, key)).forEach(function (k) { if (project.streets[k]) inFrame[project.streets[k].color] = true; });
      const darkNear = near.filter(function (hx) { return paletteEntry(hx).dark; }).length;
      const wantDark = near.length ? darkNear * 2 < near.length : false;
      const notNear = function (c) { return !near.some(function (hx) { return similarColors(hx, c.hex); }); };
      let pool = choices.filter(function (c) { return !used[c.hex] && notNear(c); });
      if (!pool.length) pool = choices.filter(function (c) { return !used[c.hex]; });
      if (!pool.length) pool = choices.filter(notNear);
      if (!pool.length) pool = choices;
      const score = function (c) {
        return (inFrame[c.hex] ? 5000 : 0) + (near.length && c.dark !== wantDark ? 1000 : 0) + (usage[c.hex] || 0) * 100 + choices.indexOf(c);
      };
      pool.sort(function (x, y) { return score(x) - score(y); });
      project.streets[key] = { color: pool[0].hex };
      usage[pool[0].hex] = (usage[pool[0].hex] || 0) + 1;
      changed = true;
    });
    return changed;
  }

  /*
   * A pigeonhole with two streets (Garadron, 21 November 2026: "VIA A/VIA B: 10|37", the same people or the same
   * workplace at two addresses): each street keeps its colour. The street line is split in two, the first street
   * above and the second below; the house numbers follow the same order: two side by side ("10|37", "61\59",
   * "67-69") split the pigeonhole in a left and a right half, two split by "/" in the two triangles; a single
   * number stays in the colour of the first street. Returns null for an ordinary pigeonhole, otherwise
   * { left, right } for side-by-side numbers (or null) and the two colours with their writing.
   */
  function twoStreets(project, c) {
    if (!c.key2) return null;
    const m = c.second ? null : /^\s*([^|\\-]+?)\s*(?:[|\\]|-)\s*([^|\\-]+?)\s*$/.exec(String(c.top || ''));
    return { left: m ? m[1] : '', right: m ? m[2] : '', side: !!m,
      color: colorOf(project, c.key), ink: textColorOf(project, c.key),
      color2: colorOf(project, c.key2), ink2: textColorOf(project, c.key2) };
  }

  function colorOf(project, key) {
    return key && project.streets[key] ? project.streets[key].color : 'FFFFFF';
  }

  // The colour of the writing on a street's colour.
  // Contrast of two colours (WCAG, 1 to 21).
  function contrast(a, b) {
    const lum = function (hex) {
      const v = [0, 2, 4].map(function (i) {
        const c = parseInt(String(hex).replace('#', '').slice(i, i + 2), 16) / 255;
        return c <= 0.03928 ? c / 12.92 : Math.pow((c + 0.055) / 1.055, 2.4);
      });
      return 0.2126 * v[0] + 0.7152 * v[1] + 0.0722 * v[2];
    };
    const x = lum(a), y = lum(b);
    return (Math.max(x, y) + 0.05) / (Math.min(x, y) + 0.05);
  }
  // Light writing needs a black outline only when it stands out too little on its colour (Garadron, 25 November 2026).
  function needsOutline(ink, bg) {
    const v = parseInt(String(ink || '111111').replace('#', ''), 16);
    const light = ((v >> 16 & 255) * 299 + (v >> 8 & 255) * 587 + (v & 255) * 114) / 1000 > 140;
    return light && !!bg && contrast(ink, bg) < 4.5;
  }

  /*
   * The link symbols. Each number has a shape (circle, star, square, triangle, diamond, moon) and a colour chosen
   * to stand out on the colours of all its pigeonholes, with an edge in black or white around it.
   */
  const LINK_SHAPES = [
    { id: 'cerchio', ch: '●' }, { id: 'stella', ch: '★' }, { id: 'quadrato', ch: '■' },
    { id: 'triangolo', ch: '▲' }, { id: 'rombo', ch: '◆' }, { id: 'luna', ch: '☾' },
  ];
  const LINK_COLORS = [
    { hex: 'E53935', name: 'rosso' }, { hex: 'FFD600', name: 'giallo' }, { hex: '00C853', name: 'verde' },
    { hex: '2962FF', name: 'blu' }, { hex: 'AA00FF', name: 'viola' }, { hex: 'FF6D00', name: 'arancione' },
    { hex: '00B8D4', name: 'azzurro' }, { hex: 'F50057', name: 'fucsia' }, { hex: '111111', name: 'nero' },
    { hex: 'FFFFFF', name: 'bianco' },
  ];
  function lightHex(hex) {
    const v = parseInt(String(hex).replace('#', ''), 16);
    return ((v >> 16 & 255) * 299 + (v >> 8 & 255) * 587 + (v & 255) * 114) / 1000 > 140;
  }

  // number -> { n, shape, color, colorName, edge, cells: [{ cell, zone, m, i, target }] }, for every sub-zone.
  function linkGroups(project) {
    assignColors(project);
    const groups = {};
    analyseProject(project).forEach(function (a, zone) {
      a.strips.concat(a.spill || []).forEach(function (s) {
        s.cells.forEach(function (c) {
          if (!c.link || c.foreign) return;
          const g = groups[c.link] = groups[c.link] || { n: c.link, cells: [] };
          g.cells.push({ cell: c, zone: zone, m: s.m, i: s.i, target: s.target || '' });
        });
      });
    });
    const used = {};
    Object.keys(groups).map(Number).sort(function (a, b) { return a - b; }).forEach(function (n) {
      const g = groups[n];
      g.shape = LINK_SHAPES[(n - 1) % LINK_SHAPES.length].id;
      const under = [];
      g.cells.forEach(function (x) {
        under.push(colorOf(project, x.cell.key));
        if (x.cell.key2) under.push(colorOf(project, x.cell.key2));
      });
      // a real colour not used by another symbol, the one that stands out most on all its pigeonholes; black or white
      // (or a colour used already) only when no other one stands out enough
      const pick = function (list) {
        let best = null;
        list.forEach(function (col) {
          const score = Math.min.apply(null, under.map(function (b) { return contrast(col.hex, b); }));
          if (!best || score > best.score) best = { col: col, score: score };
        });
        return best;
      };
      let best = pick(LINK_COLORS.filter(function (col) { return !used[col.hex] && col.hex !== '111111' && col.hex !== 'FFFFFF'; }));
      if (!best || best.score < 2.5) best = pick(LINK_COLORS);
      g.color = best.col.hex;
      g.colorName = best.col.name;
      g.edge = lightHex(g.color) ? '111111' : 'FFFFFF';
      used[g.color] = true;
    });
    return groups;
  }

  // The first symbol number not used in any sub-zone.
  function nextLink(project) {
    let max = 0;
    project.subzones.forEach(function (sz) {
      parseRoute(sz.route, sz.town).items.forEach(function (it) { if (it.link > max) max = it.link; });
    });
    return max + 1;
  }

  // The outline of a symbol as points [[x, y], ...] around (cx, cy), radius r, y going down (screen and PDF alike).
  function linkShapePoints(shape, cx, cy, r) {
    const pts = [];
    const ring = function (n, rad, turn) {
      for (let k = 0; k < n; k++) {
        const a = turn + k * 2 * Math.PI / n;
        pts.push([cx + rad * Math.cos(a), cy + rad * Math.sin(a)]);
      }
    };
    if (shape === 'stella') {
      for (let k = 0; k < 10; k++) {
        const a = -Math.PI / 2 + k * Math.PI / 5, rad = k % 2 ? r * 0.45 : r;
        pts.push([cx + rad * Math.cos(a), cy + rad * Math.sin(a)]);
      }
    } else if (shape === 'quadrato') ring(4, r * 1.05, Math.PI / 4);
    else if (shape === 'triangolo') { ring(3, r * 1.1, -Math.PI / 2); pts.forEach(function (p) { p[1] += r * 0.15; }); }
    else if (shape === 'rombo') ring(4, r * 1.1, -Math.PI / 2);
    else if (shape === 'luna') {
      // a crescent: the outer circle on the left, cut by a second circle a little to the right
      const ox = cx + r * 0.55, R = Math.hypot(r * 0.05, r * 0.866);
      for (let k = 0; k <= 16; k++) {
        const a = Math.PI / 3 + k * (4 * Math.PI / 3) / 16;
        pts.push([cx + r * Math.cos(a), cy + r * Math.sin(a)]);
      }
      const a0 = Math.atan2(-r * 0.866, cx + r * 0.5 - ox), a1 = Math.atan2(r * 0.866, cx + r * 0.5 - ox);
      const from = a0 + 2 * Math.PI, to = a1;   // from the lower end back to the upper one, through the left
      for (let k = 1; k < 16; k++) {
        const a = from - k * (from - to) / 16;
        pts.push([ox + R * Math.cos(a), cy + R * Math.sin(a)]);
      }
    } else ring(20, r, 0);
    return pts;
  }

  function textColorOf(project, key) {
    const p = paletteEntry(colorOf(project, key));
    return p ? p.text : '111111';
  }

  // ---------------------------------------------------------------- map

  const ABBREVIATIONS = [
    [/^C\.?\s*NA\b\.?/i, 'Cascina'], [/^CNA\b\.?/i, 'Cascina'], [/^V\.\s*LE\b/i, 'Viale'],
    [/^P\.\s*Z?ZA\b/i, 'Piazza'], [/^V\.\s+/i, 'Via '], [/^LOC\.\s*/i, 'Località '],
    [/\bF\.\s*LLI\b/i, 'Fratelli'],
  ];

  // Only street, number and town go to the map: never names of people or companies.
  function mapQuery(street, top, town) {
    let s = String(street || '').replace(/\?/g, '').replace(/\(.*?\)/g, '').trim();
    if (!s) return '';
    ABBREVIATIONS.forEach(function (a) { s = s.replace(a[0], a[1]); });
    const m = /^(\d+)(\s*[A-Z](?![A-Z]))?/i.exec(String(top || '').trim());
    const number = m ? (m[1] + (m[2] ? m[2].trim() : '')) : '';
    return (s + (number ? ' ' + number : '') + (town ? ', ' + town : '')).replace(/\s+/g, ' ').trim();
  }

  // ---------------------------------------------------------------- the round on the map

  /*
   * The stops of a sub-zone's round, in the order of its pigeonholes (the order of the frame):
   * one stop for each piece of street written on a line of the route. Names that are not a
   * street ("?") are left out. Each stop has the map queries to try: with the first house number,
   * then the street alone.
   */
  function routeStops(project, k) {
    const a = analyseProject(project)[k];
    if (!a) return [];
    const stops = [];
    let last = null;
    allCells(a).forEach(function (c) {
      if (!c.key || /^\?/.test(String(c.street).trim()) || !streetName(c.street)) { last = null; return; }
      if (last && last.line === c.line && last.key === c.key) { last.cells++; return; }
      const number = /^\d+\s*[A-Z]?$/i.test(String(c.top).trim()) ? c.top : '';
      last = { line: c.line, key: c.key, street: c.street, town: c.town, cells: 1, pin: pinKey(c.street, number, c.town),
        queries: [mapQuery(c.street, number, c.town), mapQuery(c.street, '', c.town), mapQuery(bareName(c.street), '', c.town)]
          .filter(function (q, i, arr) { return q && arr.indexOf(q) === i; }) };
      stops.push(last);
    });
    return stops;
  }

  /*
   * A point put right by hand belongs to the street and the house number, however they are written ("V. DEI GELSI 12",
   * "VIA DEI GELSI 12", capitals, town): it stays when the route is changed or the program updated (Garadron, 23 November
   * 2026: the points corrected on the map came back to the wrong places, because they were kept under the exact text
   * asked to the map).
   */
  function pinKey(street, top, town) {
    const m = /^(\d+)\s*([A-Z])?/i.exec(String(top || '').trim());
    return streetKey(street, town) + '#' + (m ? m[1] + (m[2] || '').toUpperCase() : '');
  }

  /*
   * The point of a stop: the one put by hand for that street and number first; then the one found on the map. When the
   * map found only the street, or found it far away (over 2 km: another town), a point put by hand for another number
   * of the same street wins, the nearest number first.
   */
  function stopPoint(project, stop) {
    const pins = project.pins || {};
    if (pins[stop.pin]) return { lat: pins[stop.pin].lat, lon: pins[stop.pin].lon, found: 'mano' };
    let found = null;
    for (let i = 0; i < stop.queries.length && !found; i++) {
      const g = project.geo[stop.queries[i]];
      if (g && g.found !== 'no') found = g;
    }
    if (found && found.found === 'mano') return found;   // corrected before the points by street and number
    const street = stop.pin.slice(0, stop.pin.lastIndexOf('#'));
    const number = parseInt(stop.pin.slice(stop.pin.lastIndexOf('#') + 1), 10);
    let near = null, gap = Infinity;
    Object.keys(pins).forEach(function (k) {
      if (k.slice(0, k.lastIndexOf('#')) !== street) return;
      const n = parseInt(k.slice(k.lastIndexOf('#') + 1), 10);
      const d = isFinite(n) && isFinite(number) ? Math.abs(n - number) : 1e6;
      if (d < gap) { gap = d; near = pins[k]; }
    });
    if (near && (!found || found.found === 'via' || airKm(found, near) > 2)) return { lat: near.lat, lon: near.lon, found: 'mano' };
    return found;
  }

  // The name without the word for the kind of street ("VIA DEI TIGLI" -> "DEI TIGLI"): a last try on
  // the map, when the street is written there with another word or with the full first name.
  function bareName(street) {
    const words = norm(street).split(' ');
    return words.length > 1 && streetType(street) !== 'altro' && streetType(street) !== 'cascina' ? words.slice(1).join(' ') : '';
  }

  // Distance in km between two points (straight line), used when the road route is not available.
  function airKm(a, b) {
    const R = 6371, toRad = Math.PI / 180;
    const dLat = (b.lat - a.lat) * toRad, dLon = (b.lon - a.lon) * toRad;
    const x = Math.sin(dLat / 2) * Math.sin(dLat / 2) + Math.cos(a.lat * toRad) * Math.cos(b.lat * toRad) * Math.sin(dLon / 2) * Math.sin(dLon / 2);
    return 2 * R * Math.asin(Math.sqrt(x));
  }

  // ---------------------------------------------------------------- optimizing the round ("gita")

  // Length of a round: from the office (index 0) through the stops in `order`, back to the office.
  function tourCost(dist, order) {
    let cost = 0, at = 0;
    order.forEach(function (k) { cost += dist[at][k]; at = k; });
    return cost + dist[at][0];
  }

  /*
   * The order of the stops 1..n with the shortest round from the office (0) and back, on a matrix of
   * road distances (not symmetric: one-way streets). Nearest neighbour, then moving pieces of 1-3
   * stops and reversing stretches while the round gets shorter. Good, not guaranteed best.
   */
  // The order with the fewest kilometres: improved from the nearest stop each time and from the order of now (the round
  // of the frame), the shorter of the two, so it is never longer than the round of now.
  function optimizeOrder(dist) {
    const n = dist.length - 1;
    const left = [], now = [];
    for (let k = 1; k <= n; k++) { left.push(k); now.push(k); }
    let order = [], at = 0;
    while (left.length) {
      let best = 0;
      for (let j = 1; j < left.length; j++) if (dist[at][left[j]] < dist[at][left[best]]) best = j;
      at = left.splice(best, 1)[0];
      order.push(at);
    }
    const a = improveOrder(dist, order), b = improveOrder(dist, now);
    return tourCost(dist, b) < tourCost(dist, a) ? b : a;
  }
  // Better and better orders: a piece turned round (2-opt), one to three stops moved elsewhere (or-opt).
  function improveOrder(dist, order) {
    const n = order.length;
    let cost = tourCost(dist, order), better = true;
    while (better) {
      better = false;
      for (let i = 0; i < n - 1; i++) {
        for (let j = i + 1; j < n; j++) {
          const tryOrder = order.slice(0, i).concat(order.slice(i, j + 1).reverse(), order.slice(j + 1));
          const c = tourCost(dist, tryOrder);
          if (c < cost - 1e-9) { order = tryOrder; cost = c; better = true; }
        }
      }
      for (let len = 1; len <= 3; len++) {
        for (let i = 0; i + len <= n; i++) {
          const piece = order.slice(i, i + len), rest = order.slice(0, i).concat(order.slice(i + len));
          for (let p = 0; p <= rest.length; p++) {
            if (p === i) continue;
            const tryOrder = rest.slice(0, p).concat(piece, rest.slice(p));
            const c = tourCost(dist, tryOrder);
            if (c < cost - 1e-9) { order = tryOrder; cost = c; better = true; break; }
          }
        }
      }
    }
    return order;
  }

  // Lines that only say where pigeonholes stay empty or where a row ends: after a new order they mean nothing.
  const LAYOUT_LINE = /^\s*(fine\s+striscia|fine\s+fila|striscia\s+vuota|vuot[ae](\s+\d+)?|confine\b.*|tratto\s*:.*)\s*$/i;

  /*
   * The colours of the pieces of a split zone (official rules for the frame, 4 December 2026): one colour per zone of
   * the group, in the order of the zone numbers. The rules give yellow, red, blue, orange, green for zones 2 to 6;
   * more zones take the colours after. Returns { label: 'RRGGBB' } for the pieces written in the whole project.
   */
  const PART_COLORS = ['F2C200', 'D7262E', '1F5FBF', 'F28C28', '2E9E4F', '8E44AD', '8B5A2B', 'E75480', '29ABE2', '5F6B73'];
  /*
   * The same hues, light (Garadron, 11 December 2026): when the numbers of a piece are coloured, as in his office, and
   * not only a band over them as in the rules. Light, so the black numbers stay clear (contrast over 10:1), and far
   * enough from each other to tell the pieces apart.
   */
  const PART_LIGHT = ['FFEE99', 'F7B9B9', 'B5D0F2', 'FFD3A1', 'C6E8B4', 'DCC8F2', 'E8D2B6', 'F7C4DD', 'B3E8F3', 'D8DCE0'];
  const PART_NAMES = { F2C200: 'giallo', D7262E: 'rosso', '1F5FBF': 'blu', F28C28: 'arancione', '2E9E4F': 'verde',
    '8E44AD': 'viola', '8B5A2B': 'marrone', E75480: 'rosa', '29ABE2': 'azzurro', '5F6B73': 'grigio',
    FFEE99: 'giallo chiaro', F7B9B9: 'rosso chiaro', B5D0F2: 'blu chiaro', FFD3A1: 'arancione chiaro', C6E8B4: 'verde chiaro',
    DCC8F2: 'lilla', E8D2B6: 'nocciola', F7C4DD: 'rosa chiaro', B3E8F3: 'celeste', D8DCE0: 'grigio chiaro' };
  // The split zone's setting: how its pieces are marked ('banda': a band over them, as in the rules; 'civici': the
  // numbers coloured, as in Garadron's office) and the colour chosen by the office for each zone.
  function sanitizeSplit(b) {
    const out = { modo: b.modo === 'civici' ? 'civici' : 'banda', colori: {} };
    const ok = PART_COLORS.concat(PART_LIGHT);
    Object.keys(b.colori || {}).slice(0, 30).forEach(function (k) {
      const label = partLabel(k), hex = String(b.colori[k] || '').toUpperCase();
      if (label && label.length <= 6 && ok.indexOf(hex) >= 0) out.colori[label] = hex;
    });
    return out;
  }
  const splitMode = function (project) { return project && project.baricentrica && project.baricentrica.modo === 'civici' ? 'civici' : 'banda'; };
  // The pieces written in the project, in the order of the zones: ['2', '4', '13'].
  function partLabels(project) {
    const seen = {};
    (project && project.subzones || []).forEach(function (sz) {
      parseRoute(sz.route, sz.town).items.forEach(function (it) { if (it.part) seen[it.part] = true; });
    });
    return Object.keys(seen).sort(function (a, b) { return (parseInt(a, 10) - parseInt(b, 10)) || (a < b ? -1 : a > b ? 1 : 0); });
  }
  function partColors(project) {
    const palette = splitMode(project) === 'civici' ? PART_LIGHT : PART_COLORS;
    const chosen = project && project.baricentrica && project.baricentrica.colori || {};
    const out = {};
    partLabels(project).forEach(function (label, i) {
      const own = chosen[label];
      // a colour chosen for the other way (strong for the band, light for the numbers) is taken in its matching tone
      const k = own ? Math.max(PART_COLORS.indexOf(own), PART_LIGHT.indexOf(own)) : -1;
      out[label] = k >= 0 ? palette[k] : palette[i % palette.length];
    });
    return out;
  }
  // Consecutive pigeonholes of the same piece in a strip: [{ part, start, end }], for the coloured band above them.
  function partRuns(cells) {
    const runs = [];
    cells.forEach(function (c) {
      const last = runs[runs.length - 1];
      if (!c.part) return;
      if (last && last.part === c.part && last.end + 1 === c.start) last.end = c.end;
      else runs.push({ part: c.part, start: c.start, end: c.end });
    });
    return runs;
  }

  // ---------------------------------------------------------------- printing: strips packed on A4 sheets

  /*
   * The pieces to print: every row of every module, cut into pieces of SLOTS_PER_PAGE slots (the
   * same cuts as before, so the street names are already repeated on every piece). Each piece:
   * { group, i, from, to, width, cells, runs, label: [lines] }. Cells keep their slot numbers.
   */
  function printPieces(project) {
    const out = [];
    analyseProject(project).forEach(function (a) {
      a.sheets.forEach(function (sh) {
        // row by row, so the pieces of one row stay together on the sheets
        for (let i = 0; i < ROWS_PER_MODULE; i++) {
          MODULES.forEach(function (m) {
            if (!sh.modules[m]) return;
            const strip = sh.rows[m][i] || emptyLayout(m);
            const cap = strip.capacity || MODULE_SLOTS[m];
            const word = strip.m === 'ala' ? 'Ala' : MODULE_NAMES[m];
            for (let from = 0; from < cap; from += SLOTS_PER_PAGE) {
              const to = Math.min(cap, from + SLOTS_PER_PAGE) - 1;
              const cells = strip.cells.filter(function (c) { return c.start <= to && c.end >= from; });
              out.push({
                group: sh.name + '|' + i, i: i, from: from, to: to, width: to - from + 1,
                cells: cells,
                runs: (strip.runs || []).filter(function (r) { return r.start <= to && r.end >= from; }),
                label: [sh.name, 'Fila ' + (i + 1), word, (from + 1) + '-' + (to + 1)],
              });
            }
          });
        }
      });
    });
    return out;
  }

  /*
   * The blocks to print "like the template": the 4 rows of a module one under the other (as on the
   * frame), cut in pieces of SLOTS_PER_PAGE slots. Each block: { group, word, from, to, width,
   * floors: [{ from, to, cells, runs }] x 4, label }.
   */
  function printBlocks(project) {
    const out = [];
    analyseProject(project).forEach(function (a) {
      a.sheets.forEach(function (sh) {
        MODULES.forEach(function (m) {
          if (!sh.modules[m]) return;
          const strips = [];
          for (let i = 0; i < ROWS_PER_MODULE; i++) strips.push(sh.rows[m][i] || emptyLayout(m));
          const cap = strips[0].capacity || MODULE_SLOTS[m];
          const word = strips[0].m === 'ala' ? 'Ala' : MODULE_NAMES[m];
          for (let from = 0; from < cap; from += SLOTS_PER_PAGE) {
            const to = Math.min(cap, from + SLOTS_PER_PAGE) - 1;
            const within = function (x) { return x.start <= to && x.end >= from; };
            out.push({
              group: sh.name, word: word, from: from, to: to, width: to - from + 1,
              floors: strips.map(function (st) { return { from: from, to: to, cells: st.cells.filter(within), runs: (st.runs || []).filter(within) }; }),
              label: [sh.name, word, (from + 1) + '-' + (to + 1)],
            });
          }
        });
      });
    });
    return out;
  }

  /*
   * Puts the pieces on lines as wide as SLOTS_PER_PAGE slots (the label of each piece goes in a thin
   * line above it), keeping their order: a piece goes on the first line of the same shelf row with
   * room, one empty slot after the piece before it (for cutting). Then lines are grouped in pages of
   * `perPage` lines. Returns [[{ pieces: [{ piece, start }], used }]] (pages of lines).
   */
  function packPages(pieces, perPage) {
    const lines = [];
    pieces.forEach(function (p) {
      const startOn = function (l) { return l.used ? l.used + 1 : 0; };
      // only with pieces of the same group (same sheet, and same shelf row when printing by rows)
      let line = lines.find(function (l) { return l.pieces[0].piece.group === p.group && startOn(l) + p.width <= SLOTS_PER_PAGE; });
      if (!line) { line = { pieces: [], used: 0 }; lines.push(line); }
      const start = startOn(line);
      line.pieces.push({ piece: p, start: start });
      line.used = start + p.width;
    });
    const pages = [];
    for (let k = 0; k < lines.length; k += perPage) pages.push(lines.slice(k, k + perPage));
    return pages;
  }

  // ---------------------------------------------------------------- text format

  const MODULE_WORDS = { alaA: 'ala A', casello: 'casellario', alaB: 'ala B' };

  function projectToText(project) {
    const out = [];
    out.push('# Casellario Digitale: file di testo. Si riapre con il programma (Apri, oppure Altro → Importa testo).');
    out.push('ZONA: ' + project.zone);
    out.push('TITOLARE: ' + project.owner);
    project.subzones.forEach(function (sz) {
      out.push('');
      out.push('== SOTTOZONA ' + sz.name + ' ==');
      out.push('COMUNE: ' + sz.town);
      out.push('MODULI: ' + MODULES.filter(function (m) { return sz.modules[m]; }).map(function (m) { return MODULE_WORDS[m]; }).join(', '));
      out.push('-- GIRO --');
      const t = sz.route.replace(/\s+$/, '');
      if (t) out.push(t);
    });
    const keys = Object.keys(project.streets);
    if (keys.length) {
      out.push('');
      out.push('== COLORI ==');
      keys.forEach(function (k) {
        const p = k.split('|');
        out.push(p[0] + ' (' + p[1] + '): ' + paletteName(project.streets[k].color));
      });
    }
    return out.join('\n') + '\n';
  }

  /*
   * Reads the text format. Accepts the route ("-- GIRO --" followed by the lines) and the
   * old format with one section per strip ("-- CASELLO · FILA 1 --"), which is converted.
   */
  function textToProject(text) {
    const p = newProject();
    p.subzones = [];
    let sz = null, mode = 'settings', inColors = false, townSet = false;
    let oldRows = null, oldMod = null, oldRow = -1;
    function finish() {
      if (!sz) return;
      if (oldRows) {
        const conv = rowsToRoute(oldRows, sz.modules, sz.town);
        sz.route = sz.route ? sz.route + '\n' + conv : conv;
      }
      sz.route = sz.route.replace(/^\n+|\n+$/g, '');
      if (!MODULES.some(function (m) { return sz.modules[m]; })) sz.modules.casello = true;
    }
    String(text || '').split(/\r?\n/).forEach(function (raw) {
      const line = raw.replace(/\s+$/, '');
      const t = line.trim();
      let m = /^==\s*(.*?)\s*==$/.exec(t);
      if (m) {
        finish();
        if (/^colori$/i.test(m[1])) { inColors = true; sz = null; return; }
        inColors = false;
        sz = newSubzone(m[1].replace(/^sottozona\s*/i, '').trim(), '');
        sz.modules = { alaA: false, casello: false, alaB: false };
        mode = 'settings'; townSet = false; oldRows = null; oldMod = null;
        p.subzones.push(sz);
        return;
      }
      if (inColors) {
        m = /^(.*?)\s*\((.*)\)\s*:\s*(.+)$/.exec(t);
        if (m) {
          const name = m[3].trim().toLowerCase();
          const pal = PALETTE.find(function (c) { return c.name === name; });
          const hex = pal ? pal.hex : name.replace('#', '').toUpperCase();
          if (/^[0-9A-F]{6}$/.test(hex)) p.streets[streetKey(m[1], m[2])] = { color: hex };
        }
        return;
      }
      if (!sz) {
        m = /^zona\s*:(.*)$/i.exec(t); if (m) { p.zone = m[1].trim(); return; }
        m = /^titolare\s*:(.*)$/i.exec(t); if (m) { p.owner = m[1].trim(); return; }
        return;
      }
      if (/^--\s*giro\s*-*$/i.test(t)) { mode = 'route'; return; }
      m = /^--\s*(ALA\s*A|ALETTA\s*A|ALA\s*B|ALETTA\s*B|CASELL\w*)\s*[·,.\-]?\s*FILA\s*(\d)\s*-*$/i.exec(t);
      if (m) {
        const w = m[1].toUpperCase().replace(/\s+/g, '');
        oldMod = /^CASELL/.test(w) ? 'casello' : (/A$/.test(w) ? 'alaA' : 'alaB');
        oldRow = Math.min(ROWS_PER_MODULE, Math.max(1, parseInt(m[2], 10))) - 1;
        sz.modules[oldMod] = true;
        if (!oldRows) oldRows = { alaA: ['', '', '', ''], casello: ['', '', '', ''], alaB: ['', '', '', ''] };
        mode = 'old';
        return;
      }
      if (mode === 'old') {
        oldRows[oldMod][oldRow] += (oldRows[oldMod][oldRow] ? '\n' : '') + line;
        return;
      }
      if (mode === 'settings') {
        m = /^comune\s*:(.*)$/i.exec(t); if (m && !townSet) { sz.town = m[1].trim(); townSet = true; return; }
        m = /^moduli\s*:(.*)$/i.exec(t);
        if (m) {
          const w = m[1].toLowerCase();
          sz.modules.alaA = /\b(?:ala|aletta)\s*a\b/.test(w);
          sz.modules.alaB = /\b(?:ala|aletta)\s*b\b/.test(w);
          sz.modules.casello = /casell/.test(w);
          return;
        }
        if (!t) return;
        mode = 'route';
      }
      sz.route += (sz.route ? '\n' : '') + line;
    });
    finish();
    if (!p.subzones.length) p.subzones.push(newSubzone('', ''));
    return p;
  }

  // Classifies a street name by its first word (via, vicolo, piazza, cascina...).
  const STREET_TYPES = [
    ['VIA', 'via'], ['V.', 'via'], ['VIALE', 'viale'], ['V.LE', 'viale'], ['VICOLO', 'vicolo'], ['VIC.', 'vicolo'],
    ['PIAZZA', 'piazza'], ['P.ZA', 'piazza'], ['P.ZZA', 'piazza'], ['PIAZZALE', 'piazzale'], ['LARGO', 'largo'],
    ['CORSO', 'corso'], ['STRADA', 'strada'], ['CASCINA', 'cascina'], ['C.NA', 'cascina'], ['CNA', 'cascina'],
    ['CONTRADA', 'contrada'], ['LOCALITA', 'località'], ['LOCALITÀ', 'località'], ['LOC.', 'località'],
    ['FRAZIONE', 'frazione'], ['BORGO', 'borgo'], ['SALITA', 'salita'], ['RIONE', 'rione'],
    ['VIALETTO', 'vialetto'], ['TRAVERSA', 'traversa'], ['CALLE', 'calle'], ['BORGATA', 'borgata'],
  ];

  function streetType(name) {
    const first = norm(name).split(' ')[0];
    const t = STREET_TYPES.find(function (x) { return x[0] === first; });
    return t ? t[1] : 'altro';
  }

  return {
    MODULES: MODULES,
    MODULE_SLOTS: MODULE_SLOTS,
    MODULE_NAMES: MODULE_NAMES,
    ROWS_PER_MODULE: ROWS_PER_MODULE,
    SLOTS_PER_PAGE: SLOTS_PER_PAGE,
    PALETTE: PALETTE,
    contrast: contrast, needsOutline: needsOutline,
    orderAnomalies: orderAnomalies,
    LINK_SHAPES: LINK_SHAPES, linkMark: linkMark, setCellMarks: setCellMarks, linkGroups: linkGroups, nextLink: nextLink,
    tabMark: tabMark, partLabel: partLabel, partColors: partColors, partRuns: partRuns, PART_NAMES: PART_NAMES, PART_COLORS: PART_COLORS,
    PART_LIGHT: PART_LIGHT, partLabels: partLabels, splitMode: splitMode, sanitizeSplit: sanitizeSplit,
    sanitizeSign: sanitizeSign, signKind: signKind, subzoneTowns: subzoneTowns, KIND_COLORS: KIND_COLORS, KIND_NAMES: KIND_NAMES,
    linkShapePoints: linkShapePoints,
    norm: norm,
    streetKey: streetKey, renameStreet: renameStreet, splitAddress: splitAddress, addressText: addressText,
    provinceName: provinceName, parseCoordinates: parseCoordinates, pairOrderFixes: pairOrderFixes, fixPairOrder: fixPairOrder,
    sharedCells: sharedCells, splitShared: splitShared, freeCells: freeCells,
    newProject: newProject,
    newSubzone: newSubzone,
    sanitizeProject: sanitizeProject,
    parseToken: parseToken,
    parseRoute: parseRoute,
    stripOrder: stripOrder,
    layoutRoute: layoutRoute,
    streetRuns: streetRuns,
    analyseSubzone: analyseSubzone,
    analyseProject: analyseProject,
    WALL_SLOTS: WALL_SLOTS,
    wallOwners: wallOwners,
    setWallMark: setWallMark,
    removeWallMark: removeWallMark,
    wallFromSubzones: wallFromSubzones,
    sanitizeWall: sanitizeWall,
    allCells: allCells,
    findDuplicates: findDuplicates,
    rowsToRoute: rowsToRoute,
    assignColors: assignColors,
    colorOf: colorOf,
    twoStreets: twoStreets,
    textColorOf: textColorOf,
    similarColors: similarColors,
    subzoneStreets: subzoneStreets,
    frameStreets: frameStreets,
    sameZoneStreets: sameZoneStreets,
    streetNeighbours: streetNeighbours,
    paletteEntry: paletteEntry,
    streetName: streetName,
    paletteName: paletteName,
    mapQuery: mapQuery,
    routeStops: routeStops,
    tourCost: tourCost,
    optimizeOrder: optimizeOrder,
    pinKey: pinKey,
    stopPoint: stopPoint,
    printPieces: printPieces,
    printBlocks: printBlocks,
    packPages: packPages,
    airKm: airKm,
    projectToText: projectToText,
    textToProject: textToProject,
    streetType: streetType,
  };
});
