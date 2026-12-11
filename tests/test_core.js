// © 2026 Emmanuel Surace (Garadron). Uso gratuito non commerciale: vedi LICENSE e LICENZA.md.
// Run with: node tests/test_core.js
'use strict';
const assert = require('assert');
const Core = require('../app/src/core.js');
const Xlsx = require('../app/src/xlsx.js');
const EXAMPLE = require('../app/src/example.js');

let passed = 0;
function test(name, fn) {
  try { fn(); passed++; } catch (e) { console.error('FAIL ' + name + '\n  ' + e.message); process.exitCode = 1; }
}
const cellsOf = function (text) { return Core.parseRoute(text, 'Borgo').items.filter(function (i) { return i.kind === 'cell'; }); };
const tops = function (cells) { return cells.map(function (c) { return c.top + (c.second ? '/' + c.second : ''); }); };
// A sub-zone with the given modules and route.
const zone = function (route, modules) {
  const sz = Core.newSubzone('1A', 'Borgo');
  sz.modules = Object.assign({ alaA: false, casello: true, alaB: false }, modules || {});
  sz.route = route;
  return sz;
};
const where = function (c) { return [c.i + 1, c.m, c.start + 1].join(' '); };

test('single numbers and pairs', function () {
  const r = cellsOf('VIA DEI TIGLI: 1, 2/4, 5A, 10 A\\B');
  assert.deepStrictEqual(tops(r), ['1', '2/4', '5A', '10 A\\B']);
  assert.strictEqual(r[1].second, '4');
  assert.strictEqual(r[0].street, 'VIA DEI TIGLI');
  assert.strictEqual(r[0].town, 'Borgo');
  assert.deepStrictEqual(r.map(function (c) { return c.tok; }), [0, 1, 2, 3]);
});

test('ranges keep odd/even side', function () {
  assert.deepStrictEqual(tops(cellsOf('V: 1..9')), ['1', '3', '5', '7', '9']);
  assert.deepStrictEqual(tops(cellsOf('V: 14..8')), ['14', '12', '10', '8']);
  assert.deepStrictEqual(tops(cellsOf('V: 1..4')), ['1', '2', '3', '4']);
  assert.deepStrictEqual(tops(cellsOf('V: 2-9 dispari')), ['3', '5', '7', '9']);
  assert.deepStrictEqual(tops(cellsOf('V: 10-4 pari')), ['10', '8', '6', '4']);
  assert.deepStrictEqual(tops(cellsOf('V: 67-69')), ['67-69']);
});

test('letter ranges skip J and K', function () {
  assert.deepStrictEqual(tops(cellsOf('V: 20G..20M')), ['20G', '20H', '20I', '20L', '20M']);
  assert.deepStrictEqual(tops(cellsOf('V: 14A..C')), ['14A', '14B', '14C']);
});

test('width, empty pigeonholes, names alone', function () {
  const r = cellsOf('V: 35A (2), vuota, , 7\nCASCINA ALTA (2)\nvuote 3');
  assert.deepStrictEqual(r.map(function (c) { return c.span; }), [2, 1, 1, 1, 2, 1, 1, 1]);
  assert.strictEqual(r[4].street, 'CASCINA ALTA');
  assert.strictEqual(r[4].top, '');
  assert.strictEqual(r[5].key, '');
});

test('comments, town change, boundary, breaks', function () {
  const items = Core.parseRoute('# nota\nVIA A: 1\nCONFINE: 9B\nCOMUNE: Altrove\nVIA A: 2\nFINE STRISCIA\nfine fila\nStriscia vuota', 'Qui').items;
  assert.deepStrictEqual(items.map(function (i) { return i.kind + (i.mode ? ':' + i.mode : ''); }),
    ['cell', 'boundary', 'cell', 'break:strip', 'break:row', 'break:skip']);
  assert.strictEqual(items[0].town, 'Qui');
  assert.strictEqual(items[2].town, 'Altrove');
  assert.notStrictEqual(items[0].key, items[2].key);
});

test('too long range gives a warning, not a crash', function () {
  const r = Core.parseRoute('V: 1..5000');
  assert.strictEqual(r.items.length, 0);
  assert.strictEqual(r.warnings.length, 1);
});

test('reading order: row 1 of every module left to right, then row 2', function () {
  const a = Core.analyseSubzone(zone('V: 1..249', { alaA: true, alaB: true }));
  assert.deepStrictEqual(a.strips.slice(0, 4).map(function (s) { return s.i + ' ' + s.m; }),
    ['0 alaA', '0 casello', '0 alaB', '1 alaA']);
  const cells = Core.allCells(a);
  assert.strictEqual(where(cells[0]), '1 alaA 1');
  assert.strictEqual(where(cells[32]), '1 alaA 33');
  assert.strictEqual(where(cells[33]), '1 casello 1');
  assert.strictEqual(where(cells[123]), '1 casello 91');
  assert.strictEqual(where(cells[124]), '1 alaB 1');
  assert.strictEqual(where(cells[124]), '1 alaB 1');
  assert.strictEqual(cells[124].top, '249');
  assert.strictEqual(a.used, 125);
  assert.strictEqual(a.capacity, 4 * (33 + 91 + 33));
});

test('FINE STRISCIA, FINE FILA, STRISCIA VUOTA', function () {
  const a = Core.analyseSubzone(zone('V: 1\nFINE STRISCIA\nV: 3\nFINE FILA\nV: 5\nSTRISCIA VUOTA\nV: 7', { alaB: true }));
  assert.deepStrictEqual(Core.allCells(a).map(where), ['1 casello 1', '1 alaB 1', '2 casello 1', '3 casello 1']);
  // after a full strip, FINE STRISCIA does nothing (no empty strip by mistake)
  const b = Core.analyseSubzone(zone('V: 1..181\nFINE STRISCIA\nV: 2', { alaB: true }));
  assert.strictEqual(where(Core.allCells(b)[91]), '1 alaB 1');
  // FINE FILA at the very start of a row does nothing
  const c = Core.analyseSubzone(zone('FINE FILA\nV: 2', { alaB: true }));
  assert.strictEqual(where(Core.allCells(c)[0]), '1 casello 1');
});

test('a wide pigeonhole that does not fit moves whole to the next strip', function () {
  const a = Core.analyseSubzone(zone('V: 1..179, 200 (2)', { alaB: true }));
  const last = Core.allCells(a).pop();
  assert.strictEqual(where(last), '1 alaB 1');
  assert.strictEqual(last.span, 2);
  assert.ok(a.warnings.some(function (w) { return w.soft; }));
});

test('route longer than the frame: overflow is reported', function () {
  const a = Core.analyseSubzone(zone('V: 1..399, 2..400'));
  assert.strictEqual(a.overflow.length, 400 - 4 * 91);
  assert.ok(/più lungo/.test(a.warnings[0].text));
});

test('street runs are cut at page edges', function () {
  const a = Core.analyseSubzone(zone('VIA X: 1..61\nVIA Y: 2/4, 6', { casello: false, alaB: true }));
  const runs = a.strips[0].runs;
  assert.deepStrictEqual(runs.map(function (r) { return [r.street, r.start, r.end]; }),
    [['VIA X', 0, 21], ['VIA X', 22, 30], ['VIA Y', 31, 32]]);
});

test('old files with one text per strip keep every pigeonhole in place', function () {
  const rows = { alaA: ['', '', '', ''], casello: ['V: 1..179', 'W: 1', '', 'COMUNE: Altrove\nZ: 1'], alaB: ['V: 2..10', '', 'Y: 1', ''] };
  const route = Core.rowsToRoute(rows, { alaA: false, casello: true, alaB: true }, 'Borgo');
  const a = Core.analyseSubzone(Object.assign(zone(route, { alaB: true })));
  const cells = Core.allCells(a);
  const at = function (street, top) { return where(cells.find(function (c) { return c.street === street && c.top === top; })); };
  assert.strictEqual(at('V', '179'), '1 casello 90');
  assert.strictEqual(at('V', '2'), '1 alaB 1');
  assert.strictEqual(at('W', '1'), '2 casello 1');
  assert.strictEqual(at('Y', '1'), '3 alaB 1');
  assert.strictEqual(at('Z', '1'), '4 casello 1');
  assert.strictEqual(cells.find(function (c) { return c.street === 'Z'; }).town, 'Altrove');
  // and the same through a saved file of version 1
  const p = Core.sanitizeProject({ subzones: [{ name: '1A', town: 'Borgo', modules: { casello: true, alaB: true }, rows: rows }] });
  assert.strictEqual(p.subzones[0].route, route);
});

test('a sub-zone longer than its modules continues in the next one, on its last row', function () {
  const p = Core.newProject();
  const a = Core.newSubzone('1A', 'Borgo'); a.modules = { alaA: false, casello: true, alaB: true };
  const b = Core.newSubzone('1B', 'Villa'); b.modules = { alaA: false, casello: true, alaB: true };
  // 1A: 4 rows x (91 + 33) = 496 pigeonholes, then 3 more
  a.route = 'VIA A: 1..591, 2..400\nVIA LUNGA: 2, 4, 6';
  // 1B: row 1, row 2, row 3, then row 4 starts after the 3 pigeonholes of 1A
  b.route = 'VIA B: 1..181\nFINE FILA\nVIA C: 1..5\nFINE FILA\nVIA E: 1\nFINE FILA\nVIA D: 1, 3';
  p.subzones = [a, b];
  const all = Core.analyseProject(p);
  assert.strictEqual(all[0].overflow.length, 0, 'nothing left out');
  assert.strictEqual(all[0].spillUsed, 3);
  assert.deepStrictEqual(all[0].spill.map(function (s) { return s.target + ' ' + (s.i + 1) + ' ' + s.m + ' ' + s.used; }), ['1B 4 casello 3']);
  const bRow4 = all[1].casello[3].layout;
  assert.deepStrictEqual(bRow4.cells.map(function (c) { return (c.foreign ? '1A:' : '') + c.street + ' ' + c.top + ' @' + (c.start + 1); }),
    ['1A:VIA LUNGA 2 @1', '1A:VIA LUNGA 4 @2', '1A:VIA LUNGA 6 @3', 'VIA D 1 @4', 'VIA D 3 @5']);
  assert.deepStrictEqual(bRow4.boundaries.map(function (x) { return x.label + '@' + x.at; }), ['1B@3']);
  assert.ok(/continua nella sottozona 1B/.test(all[0].warnings[0].text));
  // each pigeonhole is counted once, in its own sub-zone
  assert.strictEqual(Core.allCells(all[1]).filter(function (c) { return c.street === 'VIA LUNGA'; }).length, 0);
  assert.strictEqual(Core.allCells(all[0]).filter(function (c) { return c.street === 'VIA LUNGA'; }).length, 3);
  // and the Excel of 1B prints them in its row 4
  const sheet2 = Xlsx.buildWorkbookFiles(p).find(function (f) { return f.name === 'xl/worksheets/sheet2.xml'; }).data;
  assert.ok(sheet2.indexOf('<c r="AL10" ') >= 0 && sheet2.indexOf('<c r="AN10" ') >= 0);
});

test('without a next sub-zone the extra pigeonholes are reported', function () {
  const p = Core.newProject();
  p.subzones[0].route = 'VIA A: 1..591, 2..400\nVIA LUNGA: 2, 4, 6';
  const a = Core.analyseProject(p)[0];
  assert.strictEqual(a.overflow.length, 3);
  assert.ok(/più lungo/.test(a.warnings[0].text));
});

test('two streets in one pigeonhole: each keeps its colour, on screen, in the PDF and in the Excel', function () {
  const Pdf = require('../app/src/pdf.js');
  const p = Core.newProject();
  const a = Core.newSubzone('9A', 'Borgo'); a.modules = { alaA: false, casello: true, alaB: false };
  // VIA DEL PONTE is only the second street of its pigeonholes: it still gets a colour of its own
  a.route = 'VIA DEL MULINO: 1, 3\nVIA DEL MULINO/VIA DEL PONTE: 10|37 (2), 2/4, 8\nVIA DEI FIORI: 5';
  p.subzones = [a];
  Core.assignColors(p);
  const mulino = Core.streetKey('VIA DEL MULINO', 'Borgo'), ponte = Core.streetKey('VIA DEL PONTE', 'Borgo');
  assert.ok(p.streets[ponte] && p.streets[ponte].color !== p.streets[mulino].color, 'la seconda via ha il suo colore');
  const strip = Core.analyseProject(p)[0].casello[0].layout;
  const pair = strip.cells.find(function (c) { return c.top === '10|37'; });
  const t = Core.twoStreets(p, pair);
  assert.deepStrictEqual([t.side, t.left, t.right, t.color, t.color2], [true, '10', '37', p.streets[mulino].color, p.streets[ponte].color]);
  assert.strictEqual(Core.twoStreets(p, strip.cells.find(function (c) { return c.second === '4'; })).side, false, '2/4: i due triangoli');
  assert.strictEqual(Core.twoStreets(p, strip.cells.find(function (c) { return c.top === '1'; })), null, 'una via sola: niente da dividere');
  const run = strip.runs.find(function (r) { return r.street2; });
  assert.strictEqual(run.key2, ponte, 'la riga delle vie sa il colore della seconda');
  // Excel (it blends two colours in one cell): 10|37 over two slots becomes 10 and 37, each in its slot and colour
  const sheet = Xlsx.buildWorkbookFiles(p).find(function (f) { return f.name === 'xl/worksheets/sheet1.xml'; }).data;
  assert.ok(/<c r="[A-Z]+(\d+)" s="(\d+)"><v>10<\/v><\/c><c r="[A-Z]+\1" s="(?!\2")\d+"><v>37<\/v><\/c>/.test(sheet),
    'Excel: il 10 e il 37 in due caselle vicine, con due colori');
  // PDF: the lower half of the street line and the right half of 10|37 in the second street's colour
  const pdf = Buffer.from(Pdf.buildPdf(JSON.parse(JSON.stringify(p)), 'prova').bytes).toString('latin1');
  const hex = p.streets[ponte].color;
  const rgb = [0, 2, 4].map(function (i) { return (parseInt(hex.slice(i, i + 2), 16) / 255).toFixed(3); }).join(' ');
  assert.ok(pdf.indexOf(rgb + ' rg') >= 0 && / h f/.test(pdf), 'PDF: colore della seconda via e triangolo');
});

test('colours: strong contrast, never alike next to each other, light and dark alternate', function () {
  // every colour has readable writing on it
  const lum = function (hex) {
    const v = [0, 2, 4].map(function (i) { const c = parseInt(hex.slice(i, i + 2), 16) / 255; return c <= 0.04045 ? c / 12.92 : Math.pow((c + 0.055) / 1.055, 2.4); });
    return 0.2126 * v[0] + 0.7152 * v[1] + 0.0722 * v[2];
  };
  Core.PALETTE.forEach(function (c) {
    const a = lum(c.hex), b = lum(c.text);
    const ratio = (Math.max(a, b) + 0.05) / (Math.min(a, b) + 0.05);
    assert.ok(ratio >= 6.5, c.name + ' contrasto ' + ratio.toFixed(1));
  });
  assert.ok(Core.similarColors('FFE135', 'FF9A2E'), 'giallo e arancione sono simili');
  assert.ok(Core.similarColors('8ED16B', '17673A'), 'due verdi sono simili');
  assert.ok(!Core.similarColors('151515', 'FFFFFF'), 'nero e bianco no');
  const p = Core.newProject();
  p.subzones[0].route = 'VIA A: 1\nVIA B: 1\nVIA C: 1\nVIA D: 1\nVIA E: 1\nVIA F: 1\nVIA G: 1\nVIA H: 1';
  p.streets['OLD|'] = { color: 'F4B6C2' }; // a colour of an older version: given again
  Core.assignColors(p);
  assert.ok(!p.streets['OLD|'], 'old colour removed');
  const cells = Core.allCells(Core.analyseSubzone(p.subzones[0]));
  for (let i = 1; i < cells.length; i++) {
    const a = Core.colorOf(p, cells[i - 1].key), b = Core.colorOf(p, cells[i].key);
    assert.ok(!Core.similarColors(a, b), cells[i - 1].street + ' / ' + cells[i].street);
    assert.notStrictEqual(Core.paletteEntry(a).dark, Core.paletteEntry(b).dark, 'chiaro e scuro alternati');
  }
});

test('colours never repeat in the same sub-zone, even with many streets', function () {
  const p = Core.newProject();
  const lines = [];
  for (let i = 1; i <= 55; i++) lines.push('VIA NUMERO ' + i + ': 1, 3');
  lines.push('VIA NUMERO 1: 5'); // the same street again: same colour, no new one
  p.subzones[0].route = lines.join('\n');
  const b = Core.newSubzone('1B', '');
  b.route = 'VIA ALTRA: 1\nVIA SECONDA: 2';
  p.subzones.push(b);
  Core.assignColors(p);
  const groups = Core.subzoneStreets(p);
  groups.forEach(function (g) {
    const colors = g.map(function (k) { return Core.colorOf(p, k); });
    assert.strictEqual(new Set(colors).size, colors.length, 'colori ripetuti nella sottozona');
  });
  const cells = Core.allCells(Core.analyseProject(p)[0]);
  for (let i = 1; i < cells.length; i++) {
    if (cells[i].key === cells[i - 1].key) continue;
    assert.ok(!Core.similarColors(Core.colorOf(p, cells[i - 1].key), Core.colorOf(p, cells[i].key)), cells[i].street);
  }
  // an older file with a repeated colour gets fixed
  p.streets[groups[0][1]] = { color: Core.colorOf(p, groups[0][0]) };
  Core.assignColors(p);
  assert.notStrictEqual(Core.colorOf(p, groups[0][1]), Core.colorOf(p, groups[0][0]));
});

test('the stops of the round follow the frame, one per piece of street', function () {
  const p = Core.newProject();
  p.subzones[0].town = 'Borgo';
  p.subzones[0].route = 'VIA A: 1, 3, 5\nVIA B: 2\n? NOMI: X\nVIA A: 7\nC.NA ALTA (2)';
  const stops = Core.routeStops(p, 0);
  assert.deepStrictEqual(stops.map(function (s) { return s.queries[0]; }),
    ['VIA A 1, Borgo', 'VIA B 2, Borgo', 'VIA A 7, Borgo', 'Cascina ALTA, Borgo']);
  assert.deepStrictEqual(stops[0].queries, ['VIA A 1, Borgo', 'VIA A, Borgo', 'A, Borgo']);
  assert.strictEqual(stops[0].cells, 3);
  assert.ok(Math.abs(Core.airKm({ lat: 45, lon: 9 }, { lat: 45.01, lon: 9 }) - 1.112) < 0.01);
  // found points stay in the saved work
  const saved = Core.sanitizeProject(JSON.parse(JSON.stringify(Object.assign(p, { geo: { 'VIA A 1, Borgo': { lat: 45, lon: 9, found: 'civico' },
    'VIA B 2, Borgo': { lat: 45.1, lon: 9.1, found: 'mano' }, x: { lat: 'a' } }, depot: 'Ufficio' }))));
  assert.deepStrictEqual(saved.geo, { 'VIA A 1, Borgo': { lat: 45, lon: 9, found: 'civico' }, 'VIA B 2, Borgo': { lat: 45.1, lon: 9.1, found: 'mano' } },
    'a point moved by hand stays moved by hand');
  assert.strictEqual(saved.depot, 'Ufficio');
  // the office: its name and its point put by hand or with the position
  const office = Core.sanitizeProject({ subzones: [], depotName: 'Centro Esempio', depotPoint: { lat: 45.2, lon: 9.3, found: 'gps' } });
  assert.strictEqual(office.depotName, 'Centro Esempio');
  assert.deepStrictEqual(office.depotPoint, { lat: 45.2, lon: 9.3, found: 'gps' });
  assert.strictEqual(Core.sanitizeProject({ subzones: [], depotPoint: { lat: null, lon: 9 } }).depotPoint, null);
  assert.strictEqual(Core.newProject().depotPoint, null);
  // the office's address in three parts (comune, via, civico), also from a line written before, in any order
  const addr = function (via, civico, comune, provincia) { return { via: via, civico: civico, comune: comune, provincia: provincia || '' }; };
  assert.deepStrictEqual(Core.splitAddress('Via dei Tigli, 15, 00000 Borgo Esempio (Frazione)'), addr('Via dei Tigli', '15', 'Borgo Esempio'));
  assert.deepStrictEqual(Core.splitAddress('Borgo Esempio, Via dei Tigli, 15'), addr('Via dei Tigli', '15', 'Borgo Esempio'));
  assert.deepStrictEqual(Core.splitAddress('Piazza del Pozzo 1/A - Villa Esempio'), addr('Piazza del Pozzo', '1/A', 'Villa Esempio'));
  assert.deepStrictEqual(Core.splitAddress('Borgo Nuovo 3, Villa Esempio'), addr('Borgo Nuovo', '3', 'Villa Esempio'));
  assert.deepStrictEqual(Core.splitAddress('Via dei Tigli 15, 00000 Borgo Esempio (CR)'), addr('Via dei Tigli', '15', 'Borgo Esempio', 'CR'), 'the province in brackets');
  assert.deepStrictEqual(Core.splitAddress('Via dei Tigli 15, Borgo Esempio MI'), addr('Via dei Tigli', '15', 'Borgo Esempio', 'MI'));
  assert.strictEqual(Core.addressText(addr('Via dei Tigli', '15', 'Borgo Esempio')), 'Via dei Tigli 15, Borgo Esempio');
  assert.strictEqual(Core.addressText(addr('Via dei Tigli', '15', 'Borgo Esempio', 'CR')), 'Via dei Tigli 15, Borgo Esempio (CR)');
  assert.strictEqual(Core.provinceName('cr'), 'Cremona');
  assert.strictEqual(Core.provinceName('XX'), '');
  assert.deepStrictEqual(Core.sanitizeProject({ subzones: [], depot: 'Via Esempio 1, Borgo Esempio' }).depotAddr,
    { comune: 'Borgo Esempio', provincia: '', via: 'Via Esempio', civico: '1' }, 'works saved before keep their address');
  // coordinates pasted from a map, also as a Google Maps link
  assert.deepStrictEqual(Core.parseCoordinates('45.43212, 9.56789'), { lat: 45.43212, lon: 9.56789 });
  assert.deepStrictEqual(Core.parseCoordinates('45,4321 9,5678'), { lat: 45.4321, lon: 9.5678 });
  assert.deepStrictEqual(Core.parseCoordinates('https://www.google.com/maps/place/X/@45.40,9.50,17z/data=!3m1!4b1!4m6!3m5!8m2!3d45.4321!4d9.5678'),
    { lat: 45.4321, lon: 9.5678 }, 'the point of the place, not the centre of the map');
  assert.strictEqual(Core.parseCoordinates('Via dei Tigli 15'), null);
});

test('optimizing the round: shortest order from the office and back', function () {
  const xs = [0, 5, 2, 9, 1, 7, 3, 8, 4, 6];               // the office at 0, stops on a straight road
  const d = xs.map(function (a) { return xs.map(function (b) { return Math.abs(a - b); }); });
  const order = Core.optimizeOrder(d);
  assert.strictEqual(Core.tourCost(d, order), 18, 'out to 9 and back');
  assert.deepStrictEqual(order.slice().sort(function (a, b) { return a - b; }), [1, 2, 3, 4, 5, 6, 7, 8, 9], 'every stop once');
  // one-way streets: the matrix is not symmetric
  const one = [[0, 1, 9], [9, 0, 1], [1, 9, 0]];
  assert.deepStrictEqual(Core.optimizeOrder(one), [1, 2]);
  // never longer than the order of now
  for (let seed = 1; seed <= 20; seed++) {
    let x = seed;
    const rnd = function () { x = (x * 16807) % 2147483647; return x / 2147483647; };
    const pts = []; for (let i = 0; i < 25; i++) pts.push([rnd() * 10, rnd() * 10]);
    const m = pts.map(function (a) { return pts.map(function (b) { return Math.hypot(a[0] - b[0], a[1] - b[1]); }); });
    const now = []; for (let i = 1; i < 25; i++) now.push(i);
    assert.ok(Core.tourCost(m, Core.optimizeOrder(m)) <= Core.tourCost(m, now) + 1e-9, 'mai più lungo di adesso');
  }
});

test('the black outline only where light writing stands out too little', function () {
  Core.PALETTE.forEach(function (c) {
    assert.ok(!Core.needsOutline(c.text, c.hex), c.name + ': la sua scritta si legge già, niente contorno');
  });
  assert.ok(Core.needsOutline('FFFFFF', 'A8D61F'), 'scritta bianca su un verde chiaro: contorno');
  assert.ok(!Core.needsOutline('111111', 'A8D61F'), 'la scritta nera non ha mai il contorno');
  assert.ok(!Core.needsOutline('FFFFFF', '1F4E9E'), 'sul blu la scritta bianca si legge già');
});

test('the segnacasella is kept in the file, for each sub-zone', function () {
  const p = Core.sanitizeProject({ subzones: [{ name: 'A', route: 'VIA A: 1\nVIA B: 2', mark: { line: 1, at: 5 } }, { name: 'B', route: 'VIA C: 3' }] });
  assert.deepStrictEqual(p.subzones[0].mark, { line: 1, at: 5 });
  assert.strictEqual(p.subzones[1].mark, undefined, 'senza segnacasella');
  assert.strictEqual(Core.sanitizeProject({ subzones: [{ route: 'X', mark: { line: -3 } }] }).subzones[0].mark, undefined, 'una riga che non esiste');
  assert.deepStrictEqual(Core.sanitizeProject({ subzones: [{ route: 'VIA A: 1, 3', mark: { line: 0, tok: 1, at: 5 } }] }).subzones[0].mark,
    { line: 0, tok: 1, at: 5 }, 'resta anche il civico scritto per ultimo');
  assert.strictEqual(Core.sanitizeProject({ subzones: [{ route: 'VIA A', mark: { line: 0, tok: null } }] }).subzones[0].mark.tok, undefined, 'senza civico');
});

test('points put right by hand stay: by street and number, however they are written', function () {
  const p = Core.newProject();
  const sz = p.subzones[0];
  sz.town = 'Borgo';
  sz.route = 'VIA DEI GELSI: 12, 14\nVIA DEI TIGLI: 3';
  let stops = Core.routeStops(p, 0);
  // the map put VIA DEI GELSI 12 in another town; it is put right by hand
  p.geo[stops[0].queries[0]] = { lat: 46.0, lon: 10.0, found: 'civico' };
  p.pins[stops[0].pin] = { lat: 45.40, lon: 9.50 };
  assert.deepStrictEqual(Core.stopPoint(p, stops[0]), { lat: 45.40, lon: 9.50, found: 'mano' });
  // the street written another way, the town with capitals: the same point
  sz.route = 'V. DEI GELSI: 12, 14\nVIA DEI TIGLI: 3';
  sz.town = 'BORGO';
  stops = Core.routeStops(p, 0);
  assert.deepStrictEqual(Core.stopPoint(p, stops[0]), { lat: 45.40, lon: 9.50, found: 'mano' }, 'scritta in un altro modo');
  // the line now starts with another number, which the map puts far away again: the point by hand of the street wins
  sz.route = 'VIA DEI GELSI: 10, 12, 14\nVIA DEI TIGLI: 3';
  stops = Core.routeStops(p, 0);
  p.geo[stops[0].queries[0]] = { lat: 46.0, lon: 10.0, found: 'civico' };
  assert.strictEqual(Core.stopPoint(p, stops[0]).lat, 45.40, 'il civico 10 vicino al 12 messo a mano');
  // a street found well by the map stays where it is
  p.geo[stops[1].queries[0]] = { lat: 45.41, lon: 9.51, found: 'civico' };
  assert.strictEqual(Core.stopPoint(p, stops[1]).found, 'civico');
  // kept in the file
  assert.deepStrictEqual(Core.sanitizeProject(JSON.parse(JSON.stringify(p))).pins, p.pins);
});

test('one street, written in different ways, is one street', function () {
  assert.strictEqual(Core.streetKey('C.NA ALTA', 'Borgo'), Core.streetKey('CASCINA ALTA', 'borgo'));
  assert.strictEqual(Core.streetKey('V. DEI TIGLI?', 'Borgo'), Core.streetKey('VIA DEI TIGLI', 'Borgo'));
  assert.notStrictEqual(Core.streetKey('VIA DEI TIGLI', 'Borgo'), Core.streetKey('VIA DEI TIGLI', 'Villa'));
  // a street split in several pieces of the route keeps one colour
  const p = Core.newProject();
  p.subzones[0].route = 'VIA A: 1, 3\nVIA B: 2\nV. A: 5';
  Core.assignColors(p);
  const cells = Core.allCells(Core.analyseSubzone(p.subzones[0]));
  assert.strictEqual(Core.colorOf(p, cells[0].key), Core.colorOf(p, cells[3].key));
  assert.strictEqual(Object.keys(p.streets).length, 2);
});

test('a drawn frame: three modules for A and one for B (like a zone with two alas)', function () {
  const p = Core.newProject();
  const a = p.subzones[0]; a.name = '3A';
  const b = Core.newSubzone('3B', ''); p.subzones.push(b);
  p.wall = { modules: [{ type: 'ala', owner: a.id }, { type: 'casello', owner: a.id }, { type: 'ala', owner: a.id }, { type: 'casello', owner: b.id }], marks: [] };
  a.route = 'VIA A: 1..313\nVIA A2: 2';  // 157 = 33 + 91 + 33 fill row 1, then row 2
  b.route = 'VIA B: 1, 3';
  const all = Core.analyseProject(p);
  const cells = Core.allCells(all[0]);
  const at = function (c) { return (c.i + 1) + ' ' + c.m + '#' + c.wi + ' ' + (c.start + 1); };
  assert.strictEqual(at(cells[0]), '1 ala#0 1');
  assert.strictEqual(at(cells[33]), '1 casello#1 1');
  assert.strictEqual(at(cells[124]), '1 ala#2 1');
  assert.strictEqual(at(cells[157]), '2 ala#0 1');
  assert.strictEqual(all[0].capacity, 4 * 157);
  assert.strictEqual(at(Core.allCells(all[1])[0]), '1 casello#3 1');
  // Excel: A gets Ala A + Casellario + Ala B on one sheet, B its casello
  const files = Xlsx.buildWorkbookFiles(p);
  const wb = files.find(function (f) { return f.name === 'xl/workbook.xml'; }).data;
  assert.ok(wb.indexOf("'3A'!$B$4:$AH$11,'3A'!$AL$4:$DX$11,'3A'!$EB$4:$FH$11") >= 0, wb);
  assert.ok(wb.indexOf("'3B'!$AL$4:$DX$11") >= 0);
});

test('a drawn frame: B takes the last row of A from the middle (pencil mark)', function () {
  const p = Core.newProject();
  const a = p.subzones[0]; a.name = '5A';
  const b = Core.newSubzone('5B', ''); p.subzones.push(b);
  p.wall = { modules: [{ type: 'casello', owner: a.id }, { type: 'ala', owner: a.id }, { type: 'casello', owner: b.id }, { type: 'ala', owner: b.id }], marks: [] };
  Core.setWallMark(p.wall, 3, 0, 45, b.id); // row 4 of A's casello, from slot 46, is B's
  assert.deepStrictEqual(p.wall.marks, [{ row: 3, module: 0, slot: 45, owner: b.id }]);
  a.route = 'VIA A: 1..991'.replace('1..991', '1..591, 2..334'); // 296 + 167 = 463 = 3 x 124 + 45 + 46... fills A
  b.route = 'VIA B: 1..181\nFINE FILA\nVIA C: 1\nFINE FILA\nVIA D: 1\nFINE FILA\nVIA E: 1, 3';
  const all = Core.analyseProject(p);
  const e = Core.allCells(all[1]).filter(function (c) { return c.street === 'VIA E'; });
  // in reading order, row 4 of B starts in A's casello at slot 46 (left), then B's own modules
  assert.deepStrictEqual(e.map(function (c) { return c.wi + ':' + (c.start + 1); }), ['0:46', '0:47']);
  const aRow4 = Core.allCells(all[0]).filter(function (c) { return c.i === 3; });
  assert.ok(aRow4.every(function (c) { return c.wi === 1 || c.start < 45; }), 'A in row 4 stops at slot 45 of its casello');
  // the eraser gives the slots back
  Core.removeWallMark(p.wall, 3, 0, 60);
  assert.deepStrictEqual(p.wall.marks, []);
});

test('drawing the frame of a project keeps every pigeonhole in place', function () {
  const p = Core.newProject();
  const a = p.subzones[0]; a.name = '1A';
  const b = Core.newSubzone('1B', ''); b.modules = { alaA: false, casello: true, alaB: true }; p.subzones.push(b);
  a.route = 'VIA A: 1..591, 2..400\nVIA LUNGA: 2, 4, 6';
  b.route = 'VIA B: 1..181\nFINE FILA\nVIA C: 1..5\nFINE FILA\nVIA E: 1\nFINE FILA\nVIA D: 1, 3';
  const key = function (all) { return all.map(function (x) { return Core.allCells(x).map(function (c) { return c.street + c.top + '@' + c.i + c.m + c.start; }).join(','); }).join('|'); };
  const before = key(Core.analyseProject(p));
  p.wall = Core.wallFromSubzones(p);
  assert.strictEqual(p.wall.marks.length, 2);
  const after = Core.analyseProject(p);
  assert.strictEqual(key(after).replace(/alaB/g, 'ala'), before.replace(/alaB/g, 'ala'));
  // saved and opened again
  const again = Core.sanitizeProject(JSON.parse(JSON.stringify(p)));
  assert.deepStrictEqual(again.wall, p.wall);
});

test('photo of a strip: printed lines removed, one group of ink per pigeonhole', function () {
  const F = require('../app/src/foto.js');
  // a white strip 300x60: border lines, a middle line at y=35, lines between pigeonholes at x=100 and 200,
  // and a "number" (two strokes close together) in each pigeonhole
  const W = 300, H = 60, data = new Uint8ClampedArray(W * H * 4).fill(255);
  const ink = function (x0, y0, x1, y1) {
    for (let y = y0; y < y1; y++) for (let x = x0; x < x1; x++) { const i = (y * W + x) * 4; data[i] = data[i + 1] = data[i + 2] = 0; }
  };
  ink(0, 0, W, 2); ink(0, 34, W, 36); ink(0, 58, W, 60);
  ink(99, 0, 102, 60); ink(199, 0, 202, 60);
  [40, 140, 240].forEach(function (x) { ink(x, 10, x + 4, 24); ink(x + 7, 10, x + 11, 24); });
  const img = { width: W, height: H, data: data };
  const seg = F.segmentStrip(img);
  assert.ok(Math.abs(seg.split - 35) <= 2, 'line between the two rows: ' + seg.split);
  const up = F.cleanBand(img, seg.top, seg.split, 1);
  assert.strictEqual(up.separators.length, 2);
  const clusters = F.inkClusters(up);
  assert.deepStrictEqual(clusters.map(function (c) { return [c.x0, c.x1]; }), [[40, 50], [140, 150], [240, 250]]);
  assert.strictEqual(F.cleanNumber(' |12| '), '12');
  assert.strictEqual(F.cleanNumber('2O'), '20');
  assert.strictEqual(F.cleanNumber('20 G'), '20G');
  assert.strictEqual(F.cleanNumber('61\\59'), '61\\59');
  assert.strictEqual(F.cleanNumber('ABC'), '');
  assert.strictEqual(F.cleanNumber('2U'), '20', 'U read for 0');
  assert.strictEqual(F.cleanNumber('2725'), '27/25?', 'two numbers whose small slash was not seen, to check');
  assert.strictEqual(F.cleanNumber('1234'), '1234', 'not two numbers of the same side');
  const lines = F.routeLines([{ x0: 0, x1: 10, top: '1', span: 1 }, { x0: 20, x1: 30, top: '3', unsure: true, span: 1 }, { x0: 200, x1: 210, top: '2', span: 1 }],
    [{ text: 'VIA DEI TIGLI', x0: 0, x1: 40 }, { text: 'VIA DELLE ROSE', x0: 190, x1: 260 }]);
  assert.deepStrictEqual(lines, ['VIA DEI TIGLI: 1, 3?', 'VIA DELLE ROSE: 2']);
});

test('photos one after the other: the pigeonholes they have in common are written once', function () {
  const F = require('../app/src/foto.js');
  const items = function (street, toks) { return toks.map(function (t) { return { street: street, tok: String(t) }; }); };
  const toks = function (list) { return list.map(function (it) { return it.tok; }); };
  const before = items('VIA DEI TIGLI', [1, 3, 5, 7, 9, 11]);
  // the same three pigeonholes
  assert.deepStrictEqual(toks(F.withoutOverlap(before, items('VIA DEI TIGLI', [7, 9, 11, 13, 15]))), ['13', '15']);
  // one read differently in the new photo (9 read as 8), the street a little differently
  assert.deepStrictEqual(toks(F.withoutOverlap(before, items('VIA DEI TIGU', [7, 8, 11, 13, 15]))), ['13', '15']);
  // one missed in the new photo
  assert.deepStrictEqual(toks(F.withoutOverlap(before, items('VIA DEI TIGLI', [7, 11, 13]))), ['13']);
  // the first pigeonhole of the new photo cut at the edge and not read
  assert.deepStrictEqual(toks(F.withoutOverlap(before, items('VIA DEI TIGLI', ['?', 9, 11, 13]))), ['13']);
  // the last pigeonhole of the old photo cut and read wrong
  assert.deepStrictEqual(toks(F.withoutOverlap(items('VIA DEI TIGLI', [1, 3, 5, 7, 9, '1?']), items('VIA DEI TIGLI', [7, 9, 11, 13]))), ['13']);
  // only one in common: still not written twice
  assert.deepStrictEqual(toks(F.withoutOverlap(before, items('VIA DEI TIGLI', [11, 13, 15]))), ['13', '15']);
  // two numbers in a pigeonhole, and a pigeonhole two wide
  assert.deepStrictEqual(toks(F.withoutOverlap(items('VIA ALTA', ['2/4', '6 (2)', 8]), items('VIA ALTA', ['2/4?', '6 (2)', 8, 10]))), ['10']);
  // a new row: nothing in common
  assert.deepStrictEqual(toks(F.withoutOverlap(before, items('VIA DELLE ROSE', [2, 4, 6]))), ['2', '4', '6']);
  // the same numbers in another street are other pigeonholes
  assert.deepStrictEqual(toks(F.withoutOverlap(before, items('VIA DELLE ROSE', [7, 9, 11]))), ['7', '9', '11']);
  // empty pigeonholes alone do not say it is the same piece
  assert.deepStrictEqual(toks(F.withoutOverlap(items('VIA DEI TIGLI', [1, 'vuota', 'vuota']), items('VIA DEI TIGLI', ['vuota', 'vuota', 40]))),
    ['vuota', 'vuota', '40']);
  // two photos read badly, full of "1?" and "7?": unsure numbers repeat by chance, the new photo is not removed
  assert.deepStrictEqual(toks(F.withoutOverlap(items('VIA DEI TIGLI', ['2777?', '7?', '7?', '4?', '1?', '1?', '7?']),
    items('VIA DEI TIGLI', ['1?', '7?', '4?', '1?', '7?', '3?', '9?']))), ['1?', '7?', '4?', '1?', '7?', '3?', '9?']);
  // unsure ones between sure ones in common still go with them
  assert.deepStrictEqual(toks(F.withoutOverlap(before, items('VIA DEI TIGLI', [7, '9?', 11, 13]))), ['13']);
  // the first photo: everything
  assert.deepStrictEqual(toks(F.withoutOverlap([], items('VIA DEI TIGLI', [1, 3]))), ['1', '3']);
  // the streets of the itinerary, from the words read on its photo (type and name in two columns, two streets a line)
  const word = function (t, x0, y, conf) { return { text: t, confidence: conf || 90, bbox: { x0: x0, x1: x0 + t.length * 10, y0: y, y1: y + 14 } }; };
  const sheet = [word('Itinerario', 100, 0), word('VIA', 10, 30), word('DEI', 60, 30), word('TIGLI', 100, 31), word('CASCINA', 300, 29), word('ALTA', 380, 30),
    word('VIA', 10, 60), word('DELLE', 60, 61), word('ROSE', 120, 60), word('x', 300, 60), word('VIA', 300, 60, 20)];
  assert.deepStrictEqual(F.sheetStreets(sheet).sort(), ['CASCINA ALTA', 'VIA DEI TIGLI', 'VIA DELLE ROSE']);
  // a street read a little wrong is put right with the known ones; a different one stays as read
  const known = ['VIA DEI TIGLI', 'VIA DELLE ROSE', 'CASCINA ALTA', 'VIA ROMA'];
  assert.strictEqual(F.snapStreet('VIA DEI TIGU', known), 'VIA DEI TIGLI');
  assert.strictEqual(F.snapStreet('VIA DELLE R0SE', known), 'VIA DELLE ROSE');
  assert.strictEqual(F.snapStreet('VIA DEL MULINO', known), 'VIA DEL MULINO');
  assert.strictEqual(F.snapStreet('VIA ROMA', known), 'VIA ROMA');
  assert.strictEqual(F.snapStreet('?', known), '?');
  // the name on a sign: a number and a letter; with big letters a last 8, 4, 1, 0 is B, A, A, D; small ones are house numbers
  assert.strictEqual(F.signText('2B\n'), '2B');
  assert.strictEqual(F.signText('28', true), '2B');
  assert.strictEqual(F.signText('21', true), '2A');
  assert.strictEqual(F.signText('124', true), '12A');
  assert.strictEqual(F.signText('14'), '', 'on a strip 14 is a house number');
  assert.strictEqual(F.signText('PANI', true), '');
  // a number read again further on is pointed out, not removed
  assert.deepStrictEqual(toks(F.repeatedItems(before, items('VIA DEI TIGLI', [21, 23, 5]).concat(items('VIA DELLE ROSE', [3])))), ['5']);
});

test('a whole route read from many photos: no pigeonhole twice, none lost', function () {
  const F = require('../app/src/foto.js');
  const items = function (street, toks) { return toks.map(function (t) { return { street: street, tok: String(t) }; }); };
  // the right route: three rows, each photographed in pieces
  // (the first row longer than the pieces compared one after the other, as in a casello of 91 pigeonholes)
  const odd = [];
  for (let n = 1; n <= 129; n += 2) odd.push(n === 21 ? '21/23' : n === 23 ? '' : n);
  const row1 = items('VIA DEI TIGLI', odd.filter(String));
  const row2 = items('VIA DELLE ROSE', [2, 4, 6, 8, 10, 12, 14]).concat(items('VIA ALTA', [1, 3, 5, '7A', '7B', 9]));
  const row3 = items('CASCINA BASSA', [2, 4, 6, 8, 10, 12]);
  const truth = row1.concat(row2, row3);
  const piece = function (list, a, b) { return list.slice(a, b).map(function (it) { return { street: it.street, tok: it.tok }; }); };
  const photos = [];
  for (let a = 0; a < row1.length; a += 8) photos.push(piece(row1, Math.max(0, a - 2), a + 8));   // 2 pigeonholes again in each photo
  photos.splice(3, 0, piece(row1, 0, 6));                    // the first strip again, soon after: all of it already there
  photos.push(piece(row1, 3, 11));                           // the start of the row again, at its end (more than 40 pigeonholes back)
  photos.push(piece(row1, 56, 64));                          // the same photo twice in a row
  photos.push(piece(row2, 0, 7));                            // a new row: the same numbers (2, 4...) are other pigeonholes
  photos.push(piece(row2, 5, 13));                           // 12 14 overlap, then another street
  photos.push(piece(row3, 0, 4));
  photos.push(piece(row3, 2, 6));                            // 6 8 overlap
  // the second time a number may be read a little differently, or unsure
  photos[1][0].tok = photos[1][0].tok + '?';
  photos[photos.length - 6][2].tok = '18';                   // 11 read as 18 in the repeated start of the row
  photos[photos.length - 3][1].tok = '14';
  let got = [];
  photos.forEach(function (p) { got = got.concat(F.withoutOverlap(got, p)); });
  const key = function (list) { return list.map(function (it) { return it.street + ' ' + it.tok.replace('?', ''); }); };
  assert.deepStrictEqual(key(got), key(truth));
  // no street and number twice
  const seen = {};
  key(got).forEach(function (k) { assert.ok(!seen[k], k + ' twice'); seen[k] = true; });
  // a photo that repeats an earlier strip but also goes on is not thrown away: only the new part is kept
  const more = F.withoutOverlap(piece(row1, 0, 12), piece(row1, 8, 12).concat(items('VIA DEI TIGLI', [27, 29])));
  assert.deepStrictEqual(more.map(function (it) { return it.tok; }), ['27', '29']);
  // a repeat is told only by numbers read for sure: unsure ones alone never remove a photo
  assert.strictEqual(F.repeatsEarlier(row1, items('VIA DEI TIGLI', ['1?', '3?', '5?', '7?'])), false);
  assert.strictEqual(F.repeatsEarlier(row1, items('VIA DEI TIGLI', [5, 7, 9, 11])), true);
  assert.strictEqual(F.repeatsEarlier(row1, items('VIA DEI TIGLI', [5, 7, 9, 31, 33, 35])), false);
});

test('printing: pieces of 22 slots packed on full A4 sheets, one shelf row per line', function () {
  const p = Core.textToProject(EXAMPLE);
  const pieces = Core.printPieces(p);
  // casello 91 = 22+22+22+22+3, ala 33 = 22+11, 4 rows
  assert.strictEqual(pieces.length, 4 * (5 + 2));
  assert.deepStrictEqual(pieces.slice(0, 7).map(function (x) { return x.label.join(' '); }), [
    '9A Fila 1 Casellario 1-22', '9A Fila 1 Casellario 23-44', '9A Fila 1 Casellario 45-66', '9A Fila 1 Casellario 67-88',
    '9A Fila 1 Casellario 89-91', '9A Fila 1 Ala B 1-22', '9A Fila 1 Ala B 23-33']);
  const pages = Core.packPages(pieces, 10);
  const lines = [].concat.apply([], pages);
  assert.strictEqual(lines.length, 4 * 6, 'the end of the casello and the end of the ala share a line');
  lines.forEach(function (l) {
    assert.ok(l.used <= Core.SLOTS_PER_PAGE);
    assert.ok(l.pieces.every(function (x) { return x.piece.i === l.pieces[0].piece.i; }), 'one shelf row per line');
  });
  const shared = lines.find(function (l) { return l.pieces.length === 2; });
  assert.deepStrictEqual(shared.pieces.map(function (x) { return x.start; }), [0, 4], 'one free slot between the pieces');
  assert.deepStrictEqual(pages.map(function (pg) { return pg.length; }), [10, 10, 4]);
  // the slots of a piece are those of its strip
  const piece = pieces[1];
  assert.ok(piece.cells.every(function (c) { return c.end >= 22 && c.start <= 43; }));
});

test('numbers for another line ("17*"): underlined on the strip, in the PDF and in the Excel', function () {
  const r = Core.parseRoute('VIA DEI TIGLI: 1, 3*, 5 *, 13A* (2), 13B (2)*, 2/4*, 7..9*\nCASCINA ALTA (2)*\nCASCINA BASSA', 'Borgo');
  assert.deepStrictEqual(r.items.map(function (i) { return (i.top || i.street) + (i.second ? '/' + i.second : '') + (i.other ? '*' : ''); }),
    ['1', '3*', '5*', '13A*', '13B*', '2/4*', '7*', '9*', 'CASCINA ALTA*', 'CASCINA BASSA']);
  assert.deepStrictEqual(r.items.map(function (i) { return i.span; }), [1, 1, 1, 2, 2, 1, 1, 1, 2, 1], 'the width stays');
  assert.strictEqual(r.warnings.length, 0);
  const p = Core.sanitizeProject({ subzones: [{ name: 'A', town: 'Borgo', route: 'VIA DEI TIGLI: 1, 3*, 2/4*\nCASCINA ALTA (2)*' }] });
  const cells = Core.allCells(Core.analyseProject(p)[0]);
  assert.deepStrictEqual(cells.map(function (c) { return !!c.other; }), [false, true, true, true]);
  // renaming finds the farm also with the mark
  Core.renameStreet(p, Core.streetKey('CASCINA ALTA', 'Borgo'), 'CASCINA ALTA DI SOPRA');
  assert.ok(/\nCASCINA ALTA DI SOPRA \(2\)\*$/.test(p.subzones[0].route), p.subzones[0].route);
  // Excel: a thick bottom border in the colour of the writing; PDF: a thick line
  const sheet = Xlsx.buildCompactFiles(p).files.find(function (f) { return f.name === 'xl/styles.xml'; }).data;
  assert.ok(/<bottom style="thick"><color rgb="FF[0-9A-F]{6}"\/><\/bottom>/.test(sheet));
  const pdf = Buffer.from(require('../app/src/pdf.js').buildPdf(p, 'Prova').bytes).toString('latin1');
  assert.ok(/ RG 3\.00 w /.test(pdf), 'a 3 pt line under the number');
});

test('two names in one pigeonhole ("C.NA ALTA / C.NA BASSA"), one above the other', function () {
  const p = Core.sanitizeProject({ subzones: [{ name: 'A', town: 'Borgo', route: 'C.NA ALTA / C.NA BASSA (2)\nVIA DEI TIGLI: 1, 2' }] });
  const a = Core.analyseProject(p)[0];
  const c = Core.allCells(a)[0];
  assert.deepStrictEqual([c.street, c.street2, c.span, c.key2], ['C.NA ALTA', 'C.NA BASSA', 2, Core.streetKey('C.NA BASSA', 'Borgo')]);
  assert.deepStrictEqual(a.strips[0].runs.map(function (r) { return [r.street, r.street2 || '']; }), [['C.NA ALTA', 'C.NA BASSA'], ['VIA DEI TIGLI', '']]);
  // printed on two lines
  const strings = Xlsx.buildCompactFiles(p).files.find(function (f) { return f.name === 'xl/sharedStrings.xml'; }).data;
  assert.ok(strings.indexOf('C.NA ALTA\nC.NA BASSA') >= 0, 'Excel: two lines in the cell');
  const pdf = Buffer.from(require('../app/src/pdf.js').buildPdf(p, 'Prova').bytes).toString('latin1');
  assert.ok(pdf.indexOf('(C.NA ALTA) Tj') >= 0 && pdf.indexOf('(C.NA BASSA) Tj') >= 0, 'PDF: both names');
  // each name can be corrected on its own
  Core.renameStreet(p, Core.streetKey('C.NA BASSA', 'Borgo'), 'C.NA BASSA DI SOTTO');
  assert.strictEqual(p.subzones[0].route.split('\n')[0], 'C.NA ALTA / C.NA BASSA DI SOTTO (2)');
});

test('two numbers in one pigeonhole follow the way of the street', function () {
  const text = ['VIA DEI TIGLI: 1, 3, 2A, 4, 7/5, 6, 9, 8, 11', 'VIA DELLE ROSE: 52/50, 48/46, 44/42,',
    'VIA DEL CANALE: 2/4, 8/10, 12/14, 13, 11, 9/7, 5/3, 1A/1', 'VIA DEL BOSCO: 8, 6A, 9C/9B, 4', 'VIA DEI MULINI: 3, 9/7 (2)*, 11'].join('\n');
  const r = Core.fixPairOrder(text, 'Borgo');
  assert.deepStrictEqual(r.fixes.map(function (f) { return (f.line + 1) + ':' + f.from + '>' + f.to; }), ['1:7/5>5/7', '5:9/7>7/9']);
  assert.strictEqual(r.text.split('\n')[0], 'VIA DEI TIGLI: 1, 3, 2A, 4, 5/7, 6, 9, 8, 11');
  assert.strictEqual(r.text.split('\n')[1], 'VIA DELLE ROSE: 52/50, 48/46, 44/42,', 'a street that goes down stays down');
  assert.strictEqual(r.text.split('\n')[2], 'VIA DEL CANALE: 2/4, 8/10, 12/14, 13, 11, 9/7, 5/3, 1A/1', 'a street that turns back is understood');
  assert.strictEqual(r.text.split('\n')[3], 'VIA DEL BOSCO: 8, 6A, 9C/9B, 4', 'same number: the letters stay as written');
  assert.strictEqual(r.text.split('\n')[4], 'VIA DEI MULINI: 3, 7/9 (2)*, 11', 'width and mark stay');
  assert.strictEqual(Core.fixPairOrder(r.text, 'Borgo').fixes.length, 0, 'nothing more to fix');
  // a "*" on both numbers is one marked pigeonhole
  const it = Core.parseRoute('VIA DEL BOSCO: 9C*/9B*', 'Borgo').items[0];
  assert.deepStrictEqual([it.top, it.second, it.other], ['9C', '9B', true]);
});

test('completing the frame: pigeonholes with two numbers, free ones at the end, splitting', function () {
  const p = Core.newProject();
  const a = Core.newSubzone('9A', 'Borgo'); a.modules = { alaA: false, casello: true, alaB: false };
  a.route = 'VIA DEI TIGLI: 1/3, 5, 7/9 (2), 11*/13*\nCASCINA ALTA / CASCINA BASSA\nVIA DELLE ROSE: 2/4@1, 6\nVIA DEI TIGLI: 15/17';
  p.subzones = [a];
  const shared = Core.sharedCells(a.route, a.town);
  assert.deepStrictEqual(shared.map(function (x) { return x.street + ' ' + x.text; }),
    ['VIA DEI TIGLI 1/3', 'VIA DEI TIGLI 11/13', 'VIA DELLE ROSE 2/4', 'VIA DEI TIGLI 15/17'], 'only one-wide pigeonholes with two numbers');
  // 4 x 91 pigeonholes, 9 written (one is 2 wide)
  assert.deepStrictEqual(Core.freeCells(p, 0), { free: 364 - 9, fits: true });
  const text = Core.splitShared(a.route, [shared[0], shared[1], shared[2]]);
  assert.strictEqual(text, 'VIA DEI TIGLI: 1, 3, 5, 7/9 (2), 11*, 13*\nCASCINA ALTA / CASCINA BASSA\nVIA DELLE ROSE: 2@1, 4@1, 6\nVIA DEI TIGLI: 15/17');
  assert.deepStrictEqual(Core.freeCells(p, 0, text), { free: 364 - 12, fits: true });
  // with «FINE STRISCIA» the free pigeonholes at the end of the strip count too, and a split takes one of them
  a.route = 'VIA DEI TIGLI: 1/3, 5\nFINE STRISCIA\nVIA DELLE ROSE: 2';
  assert.deepStrictEqual(Core.freeCells(p, 0), { free: 364 - 3, fits: true });
  assert.deepStrictEqual(Core.freeCells(p, 0, Core.splitShared(a.route, Core.sharedCells(a.route, 'Borgo'))), { free: 364 - 4, fits: true });
  // a route that would go out of the frame does not fit
  const full = Core.newSubzone('9A', 'Borgo'); full.modules = { alaA: false, casello: true, alaB: false };
  full.route = 'VIA A: 1..181\nVIA C: 1..181\nVIA D: 1..181\nVIA E: 1..179\nVIA B: 1/3';   // 91 x 4 - 1, then one more
  p.subzones = [full];
  assert.deepStrictEqual(Core.freeCells(p, 0), { free: 0, fits: true }, 'full: nothing free');
  assert.strictEqual(Core.freeCells(p, 0, Core.splitShared(full.route, Core.sharedCells(full.route, 'Borgo'))).fits, false);
});

test('correcting a street name from the list: every line, every sub-zone, same colour', function () {
  const p = Core.sanitizeProject({ subzones: [
    { name: 'A', town: 'Borgo', route: 'VIA DEI TIGLLI: 1..5\nC.NA ALTA (2)\nVIA DELLE ROSE: 2\n  via dei tiglli?: 7, 9\nCOMUNE: Villa\nVIA DEI TIGLLI: 1' },
    { name: 'B', town: 'Borgo', route: 'VIA DEI TIGLLI: 11\nFINE FILA\nCASCINA ALTA: 4' },
  ] });
  const key = Core.streetKey('VIA DEI TIGLLI', 'Borgo');
  p.streets[key] = { color: '8ED16B' };
  const r = Core.renameStreet(p, key, 'VIA DEI TIGLI');
  assert.deepStrictEqual(r, { lines: 3, zones: [0, 1] });
  assert.strictEqual(p.subzones[0].route, 'VIA DEI TIGLI: 1..5\nC.NA ALTA (2)\nVIA DELLE ROSE: 2\n  VIA DEI TIGLI: 7, 9\nCOMUNE: Villa\nVIA DEI TIGLLI: 1',
    'the numbers stay; the street with the same name in another town does not change');
  assert.strictEqual(p.subzones[1].route, 'VIA DEI TIGLI: 11\nFINE FILA\nCASCINA ALTA: 4');
  assert.deepStrictEqual(p.streets[Core.streetKey('VIA DEI TIGLI', 'Borgo')], { color: '8ED16B' }, 'the colour goes with it');
  assert.strictEqual(p.streets[key], undefined);
  // "C.NA ALTA" and "CASCINA ALTA" are one street: both get the new name, the span stays
  Core.renameStreet(p, Core.streetKey('CASCINA ALTA', 'Borgo'), 'CASCINA ALTA DI SOPRA');
  assert.ok(/\nCASCINA ALTA DI SOPRA \(2\)\n/.test(p.subzones[0].route));
  assert.ok(/CASCINA ALTA DI SOPRA: 4$/.test(p.subzones[1].route));
  assert.deepStrictEqual(Core.renameStreet(p, key, '  '), { lines: 0, zones: [] }, 'an empty name changes nothing');
});

test('printing by modules: the 4 rows of a module together, like the template, 2 blocks per sheet', function () {
  const p = Core.textToProject(EXAMPLE);
  const blocks = Core.printBlocks(p);
  assert.deepStrictEqual(blocks.map(function (b) { return b.label.join(' '); }), ['9A Casellario 1-22', '9A Casellario 23-44',
    '9A Casellario 45-66', '9A Casellario 67-88', '9A Casellario 89-91', '9A Ala B 1-22', '9A Ala B 23-33']);
  blocks.forEach(function (b) {
    assert.strictEqual(b.floors.length, Core.ROWS_PER_MODULE);
    b.floors.forEach(function (f) { assert.ok(f.cells.every(function (c) { return c.end >= b.from && c.start <= b.to; })); });
  });
  const lines = [].concat.apply([], Core.packPages(blocks, 2));
  assert.deepStrictEqual(lines.map(function (l) { return l.pieces.map(function (x) { return x.piece.label[2] + '@' + x.start; }).join(' '); }),
    ['1-22@0', '23-44@0', '45-66@0', '67-88@0', '89-91@0 23-33@4', '1-22@0'], 'the end of the ala fills the line of the end of the casello');
});

test('printing: the compact Excel keeps the template measures; the PDF is a valid file', function () {
  const p = Core.textToProject(EXAMPLE);
  const r = Xlsx.buildCompactFiles(p);
  const sheet = r.files.find(function (f) { return f.name === 'xl/worksheets/sheet1.xml'; }).data;
  assert.ok(sheet.indexOf('<col min="2" max="23" width="' + Xlsx.GEOMETRY.defaultColWidth + '" customWidth="1"/>') >= 0, 'slot width of the template');
  assert.ok(sheet.indexOf('<row r="2" ht="28.35" customHeight="1">') >= 0 && sheet.indexOf('<row r="9" ht="19.9" customHeight="1">') >= 0, 'row heights of the template');
  assert.ok(sheet.indexOf('<printOptions horizontalCentered="1" verticalCentered="1"/>') >= 0);
  assert.ok(sheet.indexOf('<rowBreaks count="2"') >= 0, 'a page break every 2 blocks');
  assert.ok(sheet.indexOf('<mergeCell ref="A2:A3"/>') >= 0, '"1 Fila" beside the first row of the block');
  assert.strictEqual(r.pages, 3);
  const floors = Xlsx.buildCompactFiles(p, 'piani');
  const sheet2 = floors.files.find(function (f) { return f.name === 'xl/worksheets/sheet1.xml'; }).data;
  assert.ok(sheet2.indexOf('<col min="1" max="22" width="' + Xlsx.GEOMETRY.defaultColWidth + '" customWidth="1"/>') >= 0);
  assert.ok(sheet2.indexOf('<row r="2" ht="28.35" customHeight="1">') >= 0 && sheet2.indexOf('<row r="3" ht="19.9" customHeight="1">') >= 0);
  assert.strictEqual(floors.pages, 3);
  assert.strictEqual(floors.lines, 24);
  const Pdf = require('../app/src/pdf.js');
  assert.strictEqual(Pdf.buildPdf(p, 'Prova', 'piani').pages, 3);
  const pdf = Pdf.buildPdf(p, 'Prova');
  const text = Buffer.from(pdf.bytes).toString('latin1');
  assert.strictEqual(pdf.pages, 3);
  assert.ok(/^%PDF-1\.4/.test(text) && /%%EOF\n$/.test(text));
  assert.strictEqual((text.match(/\/Type \/Page /g) || []).length, 3);
  const xref = +/startxref\n(\d+)/.exec(text)[1];
  assert.strictEqual(text.slice(xref, xref + 4), 'xref', 'the table of contents is where it says');
  assert.ok(text.indexOf('(VIA DEI TIGLI) Tj') >= 0);
  assert.ok(Pdf.diagonalSize('5A', '5B', 35.25, 28.35) >= 8, 'two short numbers stay readable');
});

test('files of older versions with another word for the big module still open', function () {
  const p = Core.sanitizeProject({ subzones: [{ name: '1A', modules: { casellVecchio: false, alaB: true }, rows: { casellVecchio: ['V: 1', '', '', ''], alaB: ['W: 2', '', '', ''] } }] });
  assert.deepStrictEqual(p.subzones[0].modules, { alaA: false, casello: false, alaB: true });
  const cells = Core.allCells(Core.analyseSubzone(p.subzones[0]));
  assert.deepStrictEqual(cells.map(function (c) { return c.street; }), ['W']);
  const q = Core.textToProject('== SOTTOZONA 1A ==\nMODULI: casellone\n-- CASELLONE · FILA 2 --\nV: 1\n');
  assert.strictEqual(where(Core.allCells(Core.analyseSubzone(q.subzones[0]))[0]), '2 casello 1');
});

test('colours: neighbours differ and stay fixed', function () {
  const p = Core.textToProject(EXAMPLE);
  Core.assignColors(p);
  Core.analyseSubzone(p.subzones[0]).strips.forEach(function (s) {
    let prev = null;
    s.cells.forEach(function (c) {
      if (prev && c.key && prev.key && prev.key !== c.key) {
        assert.notStrictEqual(Core.colorOf(p, c.key), Core.colorOf(p, prev.key), c.street + ' / ' + prev.street);
      }
      prev = c;
    });
  });
  const before = JSON.stringify(p.streets);
  assert.strictEqual(Core.assignColors(p), false);
  assert.strictEqual(JSON.stringify(p.streets), before);
});

test('text format round trip', function () {
  const p = Core.textToProject(EXAMPLE);
  assert.strictEqual(p.zone, '9');
  assert.strictEqual(p.subzones.length, 1);
  const sz = p.subzones[0];
  assert.strictEqual(sz.town, 'Borgo Esempio');
  assert.deepStrictEqual(sz.modules, { alaA: false, casello: true, alaB: true });
  assert.ok(sz.route.indexOf('COMUNE: Villa Esempio') >= 0);
  Core.assignColors(p);
  const again = Core.textToProject(Core.projectToText(p));
  assert.strictEqual(again.subzones[0].route, sz.route);
  assert.deepStrictEqual(again.streets, p.streets);
});

test('old text format is converted on import', function () {
  const p = Core.textToProject('== SOTTOZONA 1A ==\nCOMUNE: Borgo\nMODULI: casello, ala B\n-- CASELLARIO · FILA 1 --\nV: 1, 3\n-- ALA B · FILA 1 --\nV: 2\n');
  const cells = Core.allCells(Core.analyseSubzone(p.subzones[0]));
  assert.deepStrictEqual(cells.map(where), ['1 casello 1', '1 casello 2', '1 alaB 1']);
});

test('duplicates are found', function () {
  const p = Core.newProject();
  p.subzones[0].name = '1A';
  p.subzones[0].route = 'VIA A: 1, 3, 5\nVIA B: 2\nVIA A: 3';
  const d = Core.findDuplicates(p);
  assert.strictEqual(d.length, 1);
  assert.strictEqual(d[0].number, '3');
  assert.deepStrictEqual(d[0].where, ['1A, fila 1 Casellario casella 2', '1A, fila 1 Casellario casella 5']);
});

test('map query sends only street, number, town', function () {
  assert.strictEqual(Core.mapQuery('VIA DEI TIGLI', '7', 'Borgo'), 'VIA DEI TIGLI 7, Borgo');
  assert.strictEqual(Core.mapQuery('C.NA ALTA', '', 'Borgo'), 'Cascina ALTA, Borgo');
  assert.strictEqual(Core.mapQuery('VIA X', 'ROSSI MARIO', 'Borgo'), 'VIA X, Borgo');
  assert.strictEqual(Core.mapQuery('VIA X', '12B', 'Borgo'), 'VIA X 12B, Borgo');
  assert.strictEqual(Core.mapQuery('', '12', 'Borgo'), '');
});

test('a locked route stays locked in the saved work', function () {
  const p = Core.newProject();
  p.subzones[0].locked = 1762560000000;
  assert.strictEqual(Core.sanitizeProject(JSON.parse(JSON.stringify(p))).subzones[0].locked, 1762560000000);
  assert.strictEqual(Core.sanitizeProject({ subzones: [{ name: 'x', locked: 'no' }] }).subzones[0].locked, 0);
});

test('sanitize keeps good data and drops bad colours', function () {
  const p = Core.sanitizeProject({ zone: 3, subzones: [{ name: 'X', route: 'a' }], streets: { k: { color: '#abcdef' }, z: { color: 'red' } } });
  assert.strictEqual(p.zone, '3');
  assert.strictEqual(p.subzones[0].route, 'a');
  assert.deepStrictEqual(p.streets, { k: { color: 'ABCDEF' } });
});

test('xlsx package has the parts Excel needs', function () {
  const p = Core.textToProject(EXAMPLE);
  const files = Xlsx.buildWorkbookFiles(p);
  const names = files.map(function (f) { return f.name; });
  ['[Content_Types].xml', '_rels/.rels', 'xl/workbook.xml', 'xl/styles.xml', 'xl/sharedStrings.xml', 'xl/worksheets/sheet1.xml']
    .forEach(function (n) { assert.ok(names.indexOf(n) >= 0, n); });
  const wb = files.find(function (f) { return f.name === 'xl/workbook.xml'; }).data;
  assert.ok(wb.indexOf("'9A'!$AL$4:$DX$11,'9A'!$EB$4:$FH$11") >= 0, 'print area');
  const sheet = files.find(function (f) { return f.name === 'xl/worksheets/sheet1.xml'; }).data;
  assert.ok(sheet.indexOf('<brk id="59"') >= 0, 'page break after 22 slots');
  const styles = files.find(function (f) { return f.name === 'xl/styles.xml'; }).data;
  assert.ok(styles.indexOf('diagonalUp="1"') >= 0, 'diagonal line for two numbers in one pigeonhole');
  const bytes = Xlsx.buildXlsx(p);
  assert.strictEqual(bytes[0], 0x50); assert.strictEqual(bytes[1], 0x4B);
  assert.strictEqual(Xlsx.crc32(new TextEncoder().encode('123456789')), 0xCBF43926);
});

// ---------------------------------------------------------------- tests that wait (reading Excel files)

// A zip compressed like the ones Excel writes (deflate), from a list of { name, data }.
function deflatedZip(files) {
  const zlib = require('zlib');
  const parts = [], central = [];
  let offset = 0;
  files.forEach(function (f) {
    const name = Buffer.from(f.name), data = Buffer.from(f.data), packed = zlib.deflateRawSync(data);
    const local = Buffer.alloc(30);
    local.writeUInt32LE(0x04034b50, 0); local.writeUInt16LE(20, 4); local.writeUInt16LE(8, 8);
    local.writeUInt32LE(Xlsx.crc32(data), 14); local.writeUInt32LE(packed.length, 18); local.writeUInt32LE(data.length, 22);
    local.writeUInt16LE(name.length, 26);
    const cd = Buffer.alloc(46);
    cd.writeUInt32LE(0x02014b50, 0); cd.writeUInt16LE(20, 4); cd.writeUInt16LE(20, 6); cd.writeUInt16LE(8, 10);
    cd.writeUInt32LE(Xlsx.crc32(data), 16); cd.writeUInt32LE(packed.length, 20); cd.writeUInt32LE(data.length, 24);
    cd.writeUInt16LE(name.length, 28); cd.writeUInt32LE(offset, 42);
    parts.push(local, name, packed); central.push(cd, name);
    offset += 30 + name.length + packed.length;
  });
  const size = central.reduce(function (a, b) { return a + b.length; }, 0);
  const end = Buffer.alloc(22);
  end.writeUInt32LE(0x06054b50, 0); end.writeUInt16LE(files.length, 8); end.writeUInt16LE(files.length, 10);
  end.writeUInt32LE(size, 12); end.writeUInt32LE(offset, 16);
  return new Uint8Array(Buffer.concat(parts.concat(central, [end])));
}

async function asyncTests() {
  const Importa = require('../app/src/importa.js');
  // street names without the town: the Excel does not say it
  const pigeonholes = function (project) {
    return Core.analyseProject(project).map(function (a) {
      return a.sheets.map(function (sh) {
        return Core.MODULES.filter(function (m) { return sh.modules[m]; }).map(function (m) {
          return sh.rows[m].map(function (st) {
            return st.cells.map(function (c) { return c.start + ':' + c.span + ':' + Core.streetName(c.street) + (c.street2 ? '+' + Core.streetName(c.street2) : '') + ':' + c.top + (c.second ? '/' + c.second : ''); }).join(',');
          }).join('|');
        }).join('#');
      }).join('&');
    });
  };
  try {
    const p = Core.textToProject(EXAMPLE);
    p.subzones[0].town = '';
    p.subzones[0].route = p.subzones[0].route.replace('CASCINA ALTA', 'CASCINA ALTA / CASCINA BASSA');   // two names in a pigeonhole
    // Excel like the template -> Casellino: every pigeonhole in its place, with its street
    const plain = await Importa.importExcel(Xlsx.buildXlsx(JSON.parse(JSON.stringify(p))));
    assert.deepStrictEqual(pigeonholes(plain.project), pigeonholes(p), 'stesse caselle dopo andata e ritorno');
    assert.strictEqual(plain.project.zone, '9');
    assert.strictEqual(plain.project.owner, 'Mario Esempio');
    assert.deepStrictEqual(plain.project.subzones[0].modules, { alaA: false, casello: true, alaB: true });
    // the same, compressed as Excel does
    const packed = await Importa.importExcel(deflatedZip(Xlsx.buildWorkbookFiles(JSON.parse(JSON.stringify(p)))));
    assert.deepStrictEqual(pigeonholes(packed.project), pigeonholes(p), 'anche compresso');
    // not an Excel
    await assert.rejects(Importa.importExcel(new Uint8Array([1, 2, 3, 4])), /non è un Excel/);
    passed++;
  } catch (e) { console.error('FAIL Excel import\n  ' + e.message); process.exitCode = 1; }
}

test('link symbols: written, changed, grouped, printed', function () {
  const Pdf = require('../app/src/pdf.js');
  const p = Core.newProject();
  p.subzones[0].modules = { alaA: false, casello: true, alaB: true };
  p.subzones[0].route = 'VIA ROSSI: 1, 3, 5..9@1, 11 (2)*@2\nBAR CENTRALE (2)@1\nVIA DEI PIOPPI: 2/4@2';
  const items = Core.parseRoute(p.subzones[0].route).items;
  assert.deepStrictEqual(items.map(function (i) { return i.link; }), [0, 0, 1, 1, 1, 2, 1, 2]);
  assert.strictEqual(items[5].other, true, 'collega e simbolino insieme');
  assert.strictEqual(items[6].street, 'BAR CENTRALE', 'il nome da solo senza il segno');
  assert.strictEqual(items[6].span, 2);
  // only that pigeonhole changes; a series is written out
  assert.strictEqual(Core.setCellMarks(p.subzones[0].route, items[3], { link: 0 }).split('\n')[0], 'VIA ROSSI: 1, 3, 5@1, 7, 9@1, 11 (2)*@2');
  assert.strictEqual(Core.setCellMarks(p.subzones[0].route, items[6], { link: 5 }).split('\n')[1], 'BAR CENTRALE (2)@5');
  assert.strictEqual(Core.setCellMarks(p.subzones[0].route, items[0], { other: true }).split('\n')[0], 'VIA ROSSI: 1*, 3, 5..9@1, 11 (2)*@2');
  assert.strictEqual(Core.nextLink(p), 3);
  const g = Core.linkGroups(p);
  assert.deepStrictEqual(Object.keys(g), ['1', '2']);
  assert.strictEqual(g[1].cells.length, 4);
  assert.notStrictEqual(g[1].shape, g[2].shape, 'forme diverse');
  assert.ok(Core.LINK_SHAPES.every(function (s) { return Core.linkShapePoints(s.id, 0, 0, 5).length >= 3; }));
  // the stickers: one per pigeonhole, as wide as it; none in the strips when they go apart
  const st = Pdf.buildStickers(p, 'Prova');
  assert.strictEqual(st.stickers, 6);
  const inStrips = Buffer.from(Pdf.buildPdf(p, 'Prova').bytes).toString('latin1');
  p.linkPrint = 'adesivi';
  const apart = Buffer.from(Pdf.buildPdf(p, 'Prova').bytes).toString('latin1');
  assert.ok(/ h B/.test(inStrips) && !/ h B/.test(apart), 'i simbolini nelle strisce solo se scelto');
  assert.strictEqual(Core.sanitizeProject(JSON.parse(JSON.stringify(p))).linkPrint, 'adesivi', 'la scelta resta nel file');
  p.linkPrint = 'strisce';
  // Excel: the symbol after the number, in its colour
  const shared = Xlsx.buildCompactFiles(p, 'moduli').files.find(function (f) { return f.name === 'xl/sharedStrings.xml'; }).data;
  assert.ok(/<rFont val="Segoe UI Symbol"\/><family val="2"\/><\/rPr><t xml:space="preserve">★<\/t>/.test(shared), "il simbolino nell'Excel");
  assert.strictEqual(Pdf.buildStickers(Core.newProject(), 'x'), null, 'senza simbolini niente adesivi');
});

test('anomaly check: streets and squares, nothing changed', function () {
  const bad = function (line) { return Core.orderAnomalies(line, '').map(function (a) { return a.bad.map(function (b) { return b.text; }).join(' '); }); };
  // streets: each side in its own way, mixed, one after the other, up and down: all right
  ['VIA B: 1, 2, 4, 3, 5, 6, 7, 9, 8', 'VIA C: 1, 3, 5, 7, 2, 4, 6', 'VIA D: 9, 7, 5, 3, 1, 2, 4, 6', 'VIA E: 15..1, 2..14',
    'VIA M: 20A..20E, 22/24, 26, 28', 'PIAZZA F: 1, 2, 3, 4, 5', 'PIAZZA G: 5, 4, 3, 2, 1', 'BAR X', 'VIA O: 1, 3*, 5@1, 7']
    .forEach(function (l) { assert.deepStrictEqual(bad(l), [], l); });
  assert.deepStrictEqual(bad('VIA A: 1, 3, 5, 9, 7, 11'), ['9']);
  assert.deepStrictEqual(bad('VIA N: 2, 4, 10, 6, 8, 12'), ['10']);
  assert.deepStrictEqual(bad('VIA L: 1/3, 5/7, 11, 9, 13'), ['11']);
  // squares: all the numbers one after the other
  assert.deepStrictEqual(bad('PIAZZA H: 1, 3, 2, 4, 5, 6'), ['3']);
  assert.deepStrictEqual(bad('P.ZA I: 6, 5, 4, 2, 3, 1'), ['2']);
  // a number written twice is not "out of place": it is told as repeated
  assert.deepStrictEqual(bad('VIA R: 1, 3, 3, 5, 7'), []);
  const rp = Core.newProject();
  rp.subzones[0].modules = { alaA: false, casello: true, alaB: true };
  rp.subzones[0].route = 'VIA R: 1, 3, 3, 5\nVIA S: 2\nVIA R: 7, 5';
  const dups = Core.findDuplicates(rp);
  assert.deepStrictEqual(dups.map(function (d) { return d.number + ':' + d.places.map(function (x) { return x.line; }).join(','); }), ['3:0,0', '5:0,2']);
  const a = Core.orderAnomalies('VIA A: 1, 3, 5, 9, 7, 11', '')[0];
  assert.strictEqual(a.parity, 'dispari');
  assert.strictEqual(a.way, 'in salita');
  assert.deepStrictEqual([a.bad[0].before, a.bad[0].after], ['5', '7']);
  // the example is in order
  const ex = Core.textToProject(EXAMPLE);
  assert.ok(ex.subzones.some(function (sz) { return sz.route.trim(); }));
  ex.subzones.forEach(function (sz) { assert.deepStrictEqual(Core.orderAnomalies(sz.route, sz.town), [], sz.name); });
});

test('dictation: words to the route, stammers cleaned, put in its place', function () {
  const Voce = require('../app/src/voce.js');
  const tr = function (said, street) { return Voce.translate(said, { street: street, streets: ['VIA FRATELLI ROSSI', 'VIA DEI TIGLI'] }).lines.join(' | '); };
  assert.strictEqual(tr('via dei Tigli 1 3 5 7'), 'VIA DEI TIGLI: 1, 3, 5, 7');
  assert.strictEqual(tr('via Rossi 41 due caselle lo do al collega 43'), 'VIA FRATELLI ROSSI: 41 (2)*, 43', 'the known name, said in short');
  assert.strictEqual(tr('via dei Pioppi dal 9 al 21 dal 2 al 10 tutti dal 20 al 2'), 'VIA DEI PIOPPI: 9..21, 2-10 tutti, 20..2');
  assert.strictEqual(tr('via dei Pioppi 2 barra 4 35 A 35 b 12 bis'), 'VIA DEI PIOPPI: 2/4, 35A, 35B, 12BIS');
  assert.strictEqual(tr('via dei Gelsi 37 via dei Pioppi 9 11'), 'VIA DEI GELSI: 37 | VIA DEI PIOPPI: 9, 11');
  assert.strictEqual(tr('nome Bar del Ponte due caselle simbolino 1 via dei Pioppi 38 simbolino 1'), 'BAR DEL PONTE (2)@1 | VIA DEI PIOPPI: 38@1');
  assert.strictEqual(tr('via dei Pioppi 1 vuota tre vuote fine fila 5'), 'VIA DEI PIOPPI: 1, vuota, vuota, vuota, vuota | FINE FILA | VIA DEI PIOPPI: 5');
  assert.strictEqual(tr('via dei Pioppi 41 41 43 no 45 47 cancella 49 da controllare'), 'VIA DEI PIOPPI: 41, 45, 49?');
  assert.strictEqual(tr('via dei Pioppi 3 5 7 via dei Pioppi 3 5 9'), 'VIA DEI PIOPPI: 3, 5, 7, 9', 'said again: once');
  assert.strictEqual(tr('via 4 Novembre 9 11 e 13'), 'VIA 4 NOVEMBRE: 9, 11, 13', 'a number in the name');
  assert.strictEqual(tr('quarantuno quarantatré centotto', 'VIA DEI PIOPPI'), 'VIA DEI PIOPPI: 41, 43, 108', 'numbers in words, the street before');
  assert.strictEqual(tr('cascina Alta due caselle tre vuote'), 'CASCINA ALTA (2) | vuote 3');
  const r = Voce.translate('via dei Pioppi 1 pippo 3', {});
  assert.deepStrictEqual(r.unknown, ['pippo']);
  // what the dictation writes, the route reads the same
  const back = cellsOf(tr('via dei Pioppi 41 due caselle collega 5 da controllare simbolino 2'));
  assert.deepStrictEqual(back.map(function (c) { return [c.top, c.span, !!c.other, c.link]; }), [['41', 2, true, 0], ['5?', 1, false, 2]]);
  // put into the route: at the end, after a pigeonhole (a series written out), in its place
  const route = 'VIA A: 1, 3, 5..11, 13\nCASCINA X\nVIA B: 2, 4';
  assert.strictEqual(Voce.insertLines(route, null, ['VIA B: 6, 8']).text, 'VIA A: 1, 3, 5..11, 13\nCASCINA X\nVIA B: 2, 4, 6, 8');
  assert.strictEqual(Voce.insertLines(route, { line: 0, tok: 2, top: '7', second: '' }, ['VIA A: 8', 'VIA C: 1']).text,
    'VIA A: 1, 3, 5, 7, 8\nVIA C: 1\nVIA A: 9, 11, 13\nCASCINA X\nVIA B: 2, 4');
  assert.strictEqual(Voce.insertLines(route, { line: 0, tok: 2, top: '7', second: '', replace: true }, ['VIA A: 7 (2)*']).text,
    'VIA A: 1, 3, 5, 7 (2)*, 9, 11, 13\nCASCINA X\nVIA B: 2, 4');
  assert.strictEqual(Voce.insertLines(route, { line: 1, tok: 0, top: '', second: '' }, ['VIA D: 1']).text,
    'VIA A: 1, 3, 5..11, 13\nCASCINA X\nVIA D: 1\nVIA B: 2, 4');
});

test('tabs (alette) and the pieces of a split zone', function () {
  // «15!» red tab, «15+» blue tab, with the other marks in any order
  const items = Core.parseRoute('VIA A: 1, 3!, 5+, 7*!@2\nCASCINA X+', '').items;
  assert.deepStrictEqual(items.map(function (c) { return [c.top || c.street, c.tab, !!c.other, c.link]; }),
    [['1', '', false, 0], ['3', 'r', false, 0], ['5', 'b', false, 0], ['7', 'r', true, 2], ['CASCINA X', 'b', false, 0]]);
  // the tab is written back, changed and taken away without touching the other marks
  const c7 = items[3];
  assert.strictEqual(Core.setCellMarks('VIA A: 1, 3!, 5+, 7*!@2', c7, { tab: 'b' }), 'VIA A: 1, 3!, 5+, 7*+@2');
  assert.strictEqual(Core.setCellMarks('VIA A: 1, 3!, 5+, 7*!@2', c7, { tab: '' }), 'VIA A: 1, 3!, 5+, 7*@2');
  assert.strictEqual(Core.setCellMarks('VIA A: 1..5', Core.parseRoute('VIA A: 1..5', '').items[1], { tab: 'r' }), 'VIA A: 1, 3!, 5');
  // «TRATTO: 2» … «TRATTO: fine»: the pigeonholes in between are zone 2's piece
  const parts = Core.parseRoute('VIA A: 1\nTRATTO: zona 2\nVIA B: 2, 4\nvuota\nTRATTO: fine\nVIA C: 9', '').items;
  assert.deepStrictEqual(parts.map(function (c) { return c.part; }), ['', '2', '2', '2', '']);
  assert.strictEqual(Core.partLabel('Z13'), '13');
  // the colours of the official rules, in the order of the zones: 2 yellow, 3 red, 4 blue, 5 orange, 6 green
  const p = Core.newProject();
  p.subzones[0].route = 'TRATTO: 6\nVIA A: 1\nTRATTO: 2\nVIA B: 1\nTRATTO: 4\nVIA C: 1\nTRATTO: 3\nVIA D: 1\nTRATTO: 5\nVIA E: 1';
  const col = Core.partColors(p);
  assert.deepStrictEqual(['2', '3', '4', '5', '6'].map(function (z) { return Core.PART_NAMES[col[z]]; }), ['giallo', 'rosso', 'blu', 'arancione', 'verde']);
  // the band runs: consecutive pigeonholes of the same piece
  assert.deepStrictEqual(Core.partRuns([{ part: '2', start: 0, end: 0 }, { part: '2', start: 1, end: 2 }, { part: '', start: 3, end: 3 }, { part: '4', start: 4, end: 4 }]),
    [{ part: '2', start: 0, end: 2 }, { part: '4', start: 4, end: 4 }]);
});

test('the split zone: band or coloured numbers', function () {
  const p = Core.newProject();
  p.subzones[0].route = 'TRATTO: 4\nVIA A: 1\nTRATTO: 2\nVIA B: 1, 3\nTRATTO: fine\nVIA C: 5';
  // no setting: the band, in the strong colours of the rules
  assert.strictEqual(Core.splitMode(p), 'banda');
  assert.deepStrictEqual(Core.partColors(p), { 2: 'F2C200', 4: 'D7262E' });
  // the numbers coloured, as in the office: the same hues, light (black numbers over 10:1)
  p.baricentrica = Core.sanitizeSplit({ modo: 'civici' });
  assert.deepStrictEqual(Core.partColors(p), { 2: 'FFEE99', 4: 'F7B9B9' });
  // the office chooses a colour; one chosen for the band is taken in its light tone; anything else is dropped
  p.baricentrica = Core.sanitizeSplit({ modo: 'civici', colori: { 'zona 4': 'C6E8B4', 2: '1F5FBF', 9: '123456' } });
  assert.deepStrictEqual(p.baricentrica.colori, { 4: 'C6E8B4', 2: '1F5FBF' });
  assert.deepStrictEqual(Core.partColors(p), { 2: 'B5D0F2', 4: 'C6E8B4' });
  // kept in a saved work
  const back = Core.sanitizeProject(JSON.parse(JSON.stringify(p)));
  assert.strictEqual(back.baricentrica.modo, 'civici');
  // printed: the numbers of a piece take the light colour, the street line keeps its own; no band on top
  const Xlsx = require('../app/src/xlsx.js');
  const files = Xlsx.buildWorkbookFiles(back);
  const styles = files.find(function (f) { return f.name === 'xl/styles.xml'; }).data;
  assert.ok(/FFC6E8B4/.test(styles) && /FFB5D0F2/.test(styles), 'le caselle dei civici colorate');
  assert.ok(!/<top style="thick"><color rgb="FFC6E8B4"/.test(styles), 'niente banda sopra');
});

test('the sign over the frame', function () {
  // the kind comes from the name when it is not chosen; the official colours of the lines
  assert.strictEqual(Core.signKind({ name: '9A' }), 'A');
  assert.strictEqual(Core.signKind({ name: '9 b' }), 'B');
  assert.strictEqual(Core.signKind({ name: '14', sign: { kind: 'LM' } }), 'LM');
  assert.deepStrictEqual(['A', 'B', 'LM', 'LB'].map(function (k) { return Core.KIND_COLORS[k]; }), ['1F5FBF', 'F2C200', '2E9E4F', 'D7262E']);
  // only known fields, known kinds and the colours of the pieces
  const s = Core.sanitizeSign({ kind: 'X', mezzo: 'Motorino', colore: '123456', hack: 1 });
  assert.strictEqual(s.kind, '');
  assert.strictEqual(s.colore, '');
  assert.strictEqual(s.mezzo, 'Motorino');
  assert.ok(!('hack' in s));
  // the towns served: its own, then every «COMUNE:» of the route
  assert.deepStrictEqual(Core.subzoneTowns({ town: 'Borgo', route: 'VIA A: 1\nCOMUNE: Villa\nVIA B: 2\nCOMUNE: borgo' }), ['Borgo', 'Villa']);
  // kept in a saved work
  const p = Core.newProject();
  p.subzones[0].sign = { targa: 'AB 123 CD' };
  assert.strictEqual(Core.sanitizeProject(JSON.parse(JSON.stringify(p))).subzones[0].sign.targa, 'AB 123 CD');
  // the PDF: one sheet, only for a sub-zone with a name
  const Pdf = require('../app/src/pdf.js');
  p.subzones[0].name = '9A';
  p.subzones[0].route = 'TRATTO: 2\nVIA A: 1, 3';
  const r = Pdf.buildSign(p, 0, 'prova');
  assert.ok(r && r.bytes.length > 500 && /\/Count 1 /.test(Buffer.from(r.bytes).toString('latin1')));
  p.subzones[0].name = '';
  assert.strictEqual(Pdf.buildSign(p, 0, 'prova'), null);
});

asyncTests().then(function () {
  console.log(passed + ' prove superate' + (process.exitCode ? ', ALCUNE FALLITE' : ''));
});
