/*
 * Casellino - writes the strips as a PDF to print (no library, works offline).
 * © 2026 Emmanuel Surace (Garadron). Uso gratuito non commerciale: vedi LICENSE e LICENZA.md.
 *
 * Same layout as the compact Excel (Core.printPieces + Core.packPages) and the template's measures:
 * a slot is 35.25 pt wide (1.2435 cm), the house-number line 28.35 pt (1 cm), the street line 19.9 pt.
 * Text uses the standard PDF font Helvetica-Bold (same widths as Arial bold), so nothing is embedded.
 */
(function (root, factory) {
  const api = factory(root.CasellinoCore || (typeof require === 'function' ? require('./core.js') : null));
  if (typeof module === 'object' && module.exports) module.exports = api;
  else root.CasellinoPdf = api;
})(typeof self !== 'undefined' ? self : this, function (Core) {
  'use strict';

  const PAGE = { w: 841.89, h: 595.28 };          // A4 landscape
  const SLOT = 35.25, LABEL = 8, TOP = 28.35, BOTTOM = 19.9, PER_PAGE = 10;
  const THIN = 0.6, MEDIUM = 1.4;
  // Helvetica-Bold widths (1/1000 em) of the WinAnsi characters 32..255
  const WIDTHS = [278, 333, 474, 556, 556, 889, 722, 238, 333, 333, 389, 584, 278, 333, 278, 278, 556, 556, 556, 556, 556, 556, 556, 556, 556, 556, 333, 333, 584, 584, 584, 611, 975, 722, 722, 722, 722, 667, 611, 778, 722, 278, 556, 722, 611, 833, 722, 778, 667, 778, 722, 667, 611, 722, 667, 944, 667, 667, 611, 333, 278, 333, 584, 556, 333, 556, 611, 556, 611, 556, 333, 611, 611, 278, 278, 556, 278, 889, 611, 611, 611, 611, 389, 556, 333, 611, 556, 778, 556, 556, 500, 389, 280, 389, 584, 761, 556, 0, 278, 556, 500, 1000, 556, 556, 333, 1000, 667, 333, 1000, 0, 611, 0, 0, 278, 278, 500, 500, 350, 556, 1000, 333, 1000, 556, 333, 944, 0, 500, 667, 278, 333, 556, 556, 556, 556, 280, 556, 333, 737, 370, 556, 584, 333, 737, 333, 400, 584, 333, 333, 333, 611, 556, 278, 333, 333, 365, 556, 834, 834, 834, 611, 722, 722, 722, 722, 722, 722, 1000, 722, 667, 667, 667, 667, 278, 278, 278, 278, 722, 722, 778, 778, 778, 778, 778, 584, 778, 722, 722, 722, 722, 667, 667, 611, 556, 556, 556, 556, 556, 556, 889, 556, 556, 556, 556, 556, 278, 278, 278, 278, 611, 611, 611, 611, 611, 611, 611, 584, 611, 611, 611, 611, 611, 556, 611, 556];
  const WIN = { 0x20AC: 128, 0x201A: 130, 0x201E: 132, 0x2026: 133, 0x2018: 145, 0x2019: 146, 0x201C: 147, 0x201D: 148, 0x2013: 150, 0x2014: 151 };

  function code(ch) {
    const c = ch.charCodeAt(0);
    if (c >= 32 && c < 128) return c;
    if (c >= 160 && c < 256) return c;
    return WIN[c] || 63; // "?" for what the standard font cannot write
  }

  function textWidth(s, size) {
    let w = 0;
    for (const ch of String(s)) w += WIDTHS[code(ch) - 32] || 556;
    return w * size / 1000;
  }

  function pdfString(s) {
    let out = '';
    for (const ch of String(s)) {
      const c = code(ch);
      if (c === 40 || c === 41 || c === 92) out += '\\' + String.fromCharCode(c);
      else if (c < 128) out += String.fromCharCode(c);
      else out += '\\' + c.toString(8).padStart(3, '0');
    }
    return '(' + out + ')';
  }

  function rgb(hex) {
    const h = String(hex || 'FFFFFF');
    return [0, 2, 4].map(function (i) { return (parseInt(h.slice(i, i + 2), 16) / 255).toFixed(3); }).join(' ');
  }
  const n = function (v) { return Number(v).toFixed(2); };

  // Drawing commands, with y measured from the top of the page.
  function Canvas() { this.ops = []; this.h = PAGE.h; }
  Canvas.prototype.fill = function (x, y, w, h, hex) {
    this.ops.push(rgb(hex) + ' rg ' + n(x) + ' ' + n(this.h - y - h) + ' ' + n(w) + ' ' + n(h) + ' re f');
  };
  // A filled shape through the points [[x, y], ...] (the triangles of a pigeonhole with two streets).
  Canvas.prototype.poly = function (points, hex) {
    const H = this.h;
    this.ops.push(rgb(hex) + ' rg ' + points.map(function (p, i) { return n(p[0]) + ' ' + n(H - p[1]) + (i ? ' l' : ' m'); }).join(' ') + ' h f');
  };
  Canvas.prototype.line = function (x1, y1, x2, y2, width, hex) {
    this.ops.push(rgb(hex || '111111') + ' RG ' + n(width) + ' w ' + n(x1) + ' ' + n(this.h - y1) + ' m ' + n(x2) + ' ' + n(this.h - y2) + ' l S');
  };
  // A link symbol: filled with its colour, with a black or white edge so that it stands out on any colour.
  Canvas.prototype.symbol = function (g, cx, cy, r) {
    const pts = Core.linkShapePoints(g.shape, cx, cy, r), H = this.h;
    this.ops.push(rgb(g.color) + ' rg ' + rgb(g.edge) + ' RG ' + n(Math.max(0.6, r * 0.2)) + ' w 1 j ' +
      pts.map(function (p, i) { return n(p[0]) + ' ' + n(H - p[1]) + (i ? ' l' : ' m'); }).join(' ') + ' h B');
  };
  // A dashed rectangle: where to cut a sticker.
  Canvas.prototype.cut = function (x, y, w, h) {
    this.ops.push('0.55 0.55 0.55 RG 0.5 w [2 2] 0 d ' + n(x) + ' ' + n(this.h - y - h) + ' ' + n(w) + ' ' + n(h) + ' re S [] 0 d');
  };
  // Light writing gets a thin black outline only where it stands out too little on its colour (bg).
  Canvas.prototype.text = function (x, baseline, size, s, hex, bg) {
    const edge = Core.needsOutline(hex, bg) ? ' 0.07 0.07 0.07 RG ' + n(Math.max(0.4, size * 0.06)) + ' w 2 Tr' : ' 0 Tr';
    this.ops.push('BT /F1 ' + n(size) + ' Tf ' + rgb(hex) + ' rg' + edge + ' ' + n(x) + ' ' + n(this.h - baseline) + ' Td ' + pdfString(s) + ' Tj ET');
  };
  // Text turned 90 degrees (read from bottom to top), centred in a box: the "1 Fila" labels.
  Canvas.prototype.upText = function (x, y, w, h, s, size, hex) {
    const tw = textWidth(s, size);
    this.ops.push('BT /F1 ' + n(size) + ' Tf ' + rgb(hex) + ' rg 0 1 -1 0 ' + n(x + w / 2 + size * 0.36) + ' ' +
      n(this.h - (y + h / 2 + tw / 2)) + ' Tm ' + pdfString(s) + ' Tj ET');
  };
  // Text centred in a box, made smaller until it fits (never cut).
  Canvas.prototype.centered = function (x, y, w, h, s, max, hex, bg) {
    const size = Math.max(4, Math.min(max, (w - 4) / Math.max(1, textWidth(s, 1)), h * 0.8));
    this.text(x + (w - textWidth(s, size)) / 2, y + h / 2 + size * 0.36, size, s, hex, bg);
  };

  // The largest size that keeps two numbers clear of the "/" line (lower-left to upper-right corner).
  function diagonalSize(a, b, w, h) {
    const lineY = function (x) { return h - h / w * x; };
    for (let s = 12; s > 4; s -= 0.5) {
      const w1 = textWidth(a, s), w2 = textWidth(b, s), cap = 0.72 * s;
      if (2 + cap + 1 <= lineY(3 + w1) && h - 3 - cap - 1 >= lineY(w - 3 - w2)) return s;
    }
    return 4;
  }

  // A name in a pigeonhole: on two lines when that makes it bigger.
  function twoLines(text, w) {
    const words = String(text).split(/\s+/);
    let best = null;
    for (let k = 1; k < words.length; k++) {
      const l1 = words.slice(0, k).join(' '), l2 = words.slice(k).join(' ');
      const size = Math.min(11, (w - 4) / Math.max(textWidth(l1, 1), textWidth(l2, 1)), TOP * 0.4);
      if (!best || size > best.size) best = { lines: [l1, l2], size: size };
    }
    return best;
  }

  function drawPiece(cv, project, piece, x0, y0) {
    const yTop = y0 + LABEL, yBottom = yTop + TOP, right = x0 + piece.width * SLOT;
    const xOf = function (slot) { return x0 + (slot - piece.from) * SLOT; };
    if (piece.label) cv.text(x0, y0 + LABEL - 2, 6.5, piece.label.slice(0, -1).join(' · ') + ' · caselle ' + piece.label[piece.label.length - 1], '444444');
    const parts0 = cv.parts || (cv.parts = Core.partColors(project));
    const tinted = Core.splitMode(project) === 'civici';
    piece.cells.forEach(function (c) {
      const a = Math.max(c.start, piece.from), b = Math.min(c.end, piece.to);
      const x = xOf(a), w = (b - a + 1) * SLOT;
      // the numbers of a split zone's piece in the zone's light colour (Garadron's office), the street line as always
      const tint = tinted && c.part && parts0[c.part];
      const ink = tint ? '111111' : Core.textColorOf(project, c.key), bg = tint || Core.colorOf(project, c.key);
      const pair = tint ? null : Core.twoStreets(project, c);   // two streets: each number on its street's colour
      cv.fill(x, yTop, w, TOP, bg);
      if (pair && c.second) cv.poly([[x + w, yTop], [x + w, yTop + TOP], [x, yTop + TOP]], pair.color2);
      if (pair && pair.side) {
        cv.fill(x + w / 2, yTop, w / 2, TOP, pair.color2);
        cv.line(x + w / 2, yTop, x + w / 2, yTop + TOP, THIN);
        const s = Math.min(20, (w / 2 - 3) / Math.max(1, textWidth(pair.left, 1)), (w / 2 - 3) / Math.max(1, textWidth(pair.right, 1)), TOP * 0.8);
        cv.centered(x, yTop, w / 2, TOP, pair.left, s, pair.ink, pair.color);
        cv.centered(x + w / 2, yTop, w / 2, TOP, pair.right, s, pair.ink2, pair.color2);
        if (c.other) cv.line(x + 2.5, yBottom - 2.2, x + w - 2.5, yBottom - 2.2, 3, ink);
        return;
      }
      if (c.other) cv.line(x + 2.5, yBottom - 2.2, x + w - 2.5, yBottom - 2.2, 3, ink);  // for another line: underlined
      if (c.second) {
        const s = diagonalSize(c.top, c.second, w, TOP);
        cv.line(x, yTop + TOP, x + w, yTop, THIN, ink);
        cv.text(x + 3, yTop + 2 + 0.72 * s, s, c.top, ink, pair ? pair.color : bg);
        cv.text(x + w - 3 - textWidth(c.second, s), yTop + TOP - 3, s, c.second, pair ? pair.ink2 : ink, pair ? pair.color2 : bg);
        return;
      }
      const two = /\s/.test(c.top) && c.top.length > 6 ? twoLines(c.top, w) : null;
      if (two && two.size > Math.min(11, (w - 4) / textWidth(c.top, 1))) {
        two.lines.forEach(function (l, k) {
          cv.text(x + (w - textWidth(l, two.size)) / 2, yTop + TOP / 2 + (k ? two.size * 1.0 : -two.size * 0.15), two.size, l, ink, bg);
        });
      } else if (c.top) cv.centered(x, yTop, w - (cv.links && cv.links[c.link] ? 10 : 0), TOP, c.top, two ? 11 : 20, ink, bg);
    });
    // the tabs (alette) on the left side and the bands of a split zone's pieces on the top side, in their colours
    const parts = cv.parts || (cv.parts = Core.partColors(project));
    piece.cells.forEach(function (c) {
      const a = Math.max(c.start, piece.from), b = Math.min(c.end, piece.to);
      const x = xOf(a), w = (b - a + 1) * SLOT;
      if (c.part && parts[c.part] && !tinted) cv.fill(x, yTop, w, 3, parts[c.part]);
      if (c.tab && a === c.start) cv.fill(x, yTop, 3.5, TOP, c.tab === 'r' ? 'D7262E' : '1F5FBF');
    });
    // the link symbols, in the upper right corner of the pigeonhole (room is left for them by the number)
    if (cv.links) {
      piece.cells.forEach(function (c) {
        const g = c.link && cv.links[c.link];
        if (!g || c.end > piece.to) return;
        cv.symbol(g, xOf(c.end) + SLOT - 6.2, yTop + 6.2, 5);
      });
    }
    piece.runs.forEach(function (r) {
      const a = Math.max(r.start, piece.from), b = Math.min(r.end, piece.to);
      cv.fill(xOf(a), yBottom, (b - a + 1) * SLOT, BOTTOM, Core.colorOf(project, r.key));
      if (r.street2) {   // two names, one above the other; two streets: the lower half in the second one's colour
        if (r.key2) cv.fill(xOf(a), yBottom + BOTTOM / 2, (b - a + 1) * SLOT, BOTTOM / 2, Core.colorOf(project, r.key2));
        cv.centered(xOf(a), yBottom + 0.5, (b - a + 1) * SLOT, BOTTOM / 2, r.street, 9, Core.textColorOf(project, r.key), Core.colorOf(project, r.key));
        cv.centered(xOf(a), yBottom + BOTTOM / 2 - 0.5, (b - a + 1) * SLOT, BOTTOM / 2, r.street2, 9, Core.textColorOf(project, r.key2 || r.key), Core.colorOf(project, r.key2 || r.key));
      } else cv.centered(xOf(a), yBottom, (b - a + 1) * SLOT, BOTTOM, r.street, 16, Core.textColorOf(project, r.key), Core.colorOf(project, r.key));
    });
    // lines: between pigeonholes and between streets (thin), between the two rows (thin), around (medium)
    for (let k = piece.from + 1; k <= piece.to; k++) {
      if (!piece.cells.some(function (c) { return c.start < k && c.end >= k; })) cv.line(xOf(k), yTop, xOf(k), yBottom, THIN);
      if (piece.runs.some(function (r) { return r.start === k; }) || piece.runs.some(function (r) { return r.end === k - 1; })) {
        cv.line(xOf(k), yBottom, xOf(k), yBottom + BOTTOM, THIN);
      }
    }
    cv.line(x0, yBottom, right, yBottom, THIN);
    cv.line(x0, yTop, right, yTop, MEDIUM);
    cv.line(x0, yBottom + BOTTOM, right, yBottom + BOTTOM, MEDIUM);
    cv.line(x0, yTop, x0, yBottom + BOTTOM, MEDIUM);
    cv.line(right, yTop, right, yBottom + BOTTOM, MEDIUM);
  }

  // A block "like the template": the 4 rows of a module, with "1 Fila", "2 Fila"... on the left.
  const FLOOR_LABEL = 17, BLOCK_GAP = 14, BLOCKS_PER_PAGE = 2;
  function drawBlock(cv, project, block, x, y0) {
    const labelX = x - FLOOR_LABEL;
    cv.text(x, y0 + LABEL - 2, 6.5, block.label[0] + ' · ' + block.label[1] + ' · caselle ' + block.label[2], '444444');
    const word = block.word === 'Casellario' ? 'Fila' : 'Ala';
    block.floors.forEach(function (f, i) {
      const y = y0 + i * (TOP + BOTTOM);
      cv.fill(labelX, y + LABEL, FLOOR_LABEL, TOP + BOTTOM, '7F7F7F');
      cv.upText(labelX, y + LABEL, FLOOR_LABEL, TOP + BOTTOM, (i + 1) + ' ' + word, 8, 'FFFFFF');
      cv.line(labelX, y + LABEL + TOP + BOTTOM, labelX + FLOOR_LABEL, y + LABEL + TOP + BOTTOM, MEDIUM);
      drawPiece(cv, project, Object.assign({ width: block.width }, f), x, y);
    });
    cv.line(labelX, y0 + LABEL, labelX + FLOOR_LABEL, y0 + LABEL, MEDIUM);
    cv.line(labelX, y0 + LABEL, labelX, y0 + LABEL + 4 * (TOP + BOTTOM), MEDIUM);
  }

  /*
   * The PDF file (bytes). layout 'moduli' (default): blocks like the template, 2 per A4 landscape page;
   * 'piani': one shelf row per line, 10 lines per page.
   */
  function buildPdf(project, title, layout) {
    Core.assignColors(project);
    const links = project.linkPrint === 'adesivi' ? null : Core.linkGroups(project);
    const byFloor = layout === 'piani';
    const pages = byFloor ? Core.packPages(Core.printPieces(project), PER_PAGE) : Core.packPages(Core.printBlocks(project), BLOCKS_PER_PAGE);
    const lineH = byFloor ? LABEL + TOP + BOTTOM : LABEL + 4 * (TOP + BOTTOM) + BLOCK_GAP;
    const perPage = byFloor ? PER_PAGE : BLOCKS_PER_PAGE;
    const labelW = byFloor ? 0 : FLOOR_LABEL;
    const x0 = (PAGE.w - labelW - Core.SLOTS_PER_PAGE * SLOT) / 2 + labelW;   // where slot 0 starts
    const y0 = (PAGE.h - perPage * lineH + (byFloor ? 0 : BLOCK_GAP)) / 2;
    const streams = pages.map(function (page, k) {
      const cv = new Canvas();
      cv.links = links;
      page.forEach(function (line, j) {
        line.pieces.forEach(function (x) {
          const at = x0 + x.start * SLOT;
          if (byFloor) drawPiece(cv, project, x.piece, at, y0 + j * lineH);
          else drawBlock(cv, project, x.piece, at, y0 + j * lineH);
        });
      });
      cv.text(x0, PAGE.h - 5, 6, (title || 'Casellario Digitale') + ' · foglio ' + (k + 1) + ' di ' + pages.length +
        ' · stampa a dimensioni reali (100%), A4 orizzontale', '777777');
      return cv.ops.join('\n');
    });
    return { bytes: pdfFile(streams, PAGE.w, PAGE.h), pages: pages.length };
  }

  /*
   * The stickers of the link symbols (Garadron, 25 November 2026): one for every pigeonhole with a symbol, as wide as
   * its pigeonhole and as tall as the number line (1 cm), in its street's colour, with a dashed line where to cut it.
   * Under each one, outside the line, where it goes. A4 portrait, to print on sticky paper.
   * Returns { bytes, pages, stickers } or null when there is no symbol.
   */
  function buildStickers(project, title) {
    const groups = Core.linkGroups(project);
    const list = Object.keys(groups).map(Number).sort(function (a, b) { return a - b; }).map(function (k) { return groups[k]; });
    if (!list.length) return null;
    const W = PAGE.h, H = PAGE.w, M = 36, GAP = 14, NOTE = 20, HEAD = 14;
    const names = { casello: 'Casellario', ala: 'Ala' };
    const pages = [];
    let cv = null, y = 0, count = 0;
    const newPage = function () {
      cv = new Canvas();
      cv.h = H;
      pages.push(cv);
      cv.text(M, M - 12, 7, (title || 'Casellario Digitale') + ' · simbolini da ritagliare · foglio ' + pages.length + ' · stampa a dimensioni reali (100%)', '777777');
      y = M;
    };
    newPage();
    list.forEach(function (g) {
      const items = g.cells.map(function (x) {
        const c = x.cell, w = c.span * SLOT;
        const what = (c.street || '') + (c.top ? ' ' + c.top : '') + (c.second ? '/' + c.second : '');
        const where = (x.target ? x.target + ' · ' : '') + (Core.MODULE_NAMES[x.m] || names[x.m] || x.m) + ' · fila ' + (x.i + 1) +
          ' · casella ' + (c.start + 1) + (c.span > 1 ? '-' + (c.end + 1) : '');
        const room = Math.max(w, textWidth(what, 6), textWidth(where, 5.5));
        return { c: c, w: w, what: what, where: where, room: room };
      });
      // the rows of stickers of this symbol, as many as needed
      const rows = [[]];
      let used = 0;
      items.forEach(function (it) {
        if (used && used + it.room > W - 2 * M) { rows.push([]); used = 0; }
        rows[rows.length - 1].push(it);
        used += it.room + GAP;
      });
      const need = HEAD + rows.length * (TOP + NOTE + 6);
      if (y + need > H - M && y > M) newPage();
      const one = g.cells.length === 1 ? ' · è da solo: dagli lo stesso simbolo anche nell\'altra casella' : '';
      cv.text(M, y + 9, 8, 'Simbolino ' + g.n + ' · ' + g.shape + ', colore ' + g.colorName + one, '333333');
      y += HEAD;
      rows.forEach(function (row) {
        let x = M;
        row.forEach(function (it) {
          const c = it.c;
          cv.fill(x, y, it.w, TOP, Core.colorOf(project, c.key));
          cv.symbol(g, x + it.w / 2, y + TOP / 2, Math.min(9.5, TOP * 0.34));
          cv.cut(x, y, it.w, TOP);
          cv.text(x, y + TOP + 8, 6, it.what, '333333');
          cv.text(x, y + TOP + 15, 5.5, it.where, '777777');
          x += it.room + GAP;
          count++;
        });
        y += TOP + NOTE + 6;
      });
      y += 4;
    });
    return { bytes: pdfFile(pages.map(function (p) { return p.ops.join('\n'); }), W, H), pages: pages.length, stickers: count };
  }

  /*
   * The sign to put over the frame of a sub-zone (official rules for the frame, 4 December 2026): one A4 landscape
   * sheet, a big band in the official colour of the line (sub-zone A blue, B yellow, market line green, business line
   * red) with its name, then what the rules ask: the zone and its group, the vehicle and its plate, the towns served,
   * the post boxes to empty, the colour of this zone in the zone that is split, and the pieces when this is the split
   * zone. Returns { bytes } or null for a sub-zone without a name.
   */
  function buildSign(project, k, title) {
    const sz = project.subzones[k];
    if (!sz || !String(sz.name || '').trim()) return null;
    const sign = Core.sanitizeSign(sz.sign || {});
    const kind = Core.signKind(sz);
    const color = Core.KIND_COLORS[kind] || '5F6B73';
    const ink = kind === 'B' ? '1A1C1E' : 'FFFFFF';
    const W = PAGE.w, H = PAGE.h, M = 34;
    const cv = new Canvas();
    const head = (kind === 'LM' ? 'Linea mercato ' : kind === 'LB' ? 'Linea business ' : 'Sottozona ') + sz.name.trim();
    cv.fill(M, M, W - 2 * M, 150, color);
    cv.centered(M + 10, M + 8, W - 2 * M - 20, 134, head, 110, ink, color);
    // the lines of the sign, each «label: value», wrapped to the width of the sheet
    let y = M + 150 + 34;
    const line = function (label, value, size) {
      if (!String(value || '').trim()) return;
      size = size || 25;
      const words = String(value).replace(/\s+/g, ' ').trim().split(' ');
      const room = W - 2 * M - textWidth(label + ' ', size);
      const rows = [''];
      words.forEach(function (w) {
        const next = rows[rows.length - 1] ? rows[rows.length - 1] + ' ' + w : w;
        if (textWidth(next, size) > room && rows[rows.length - 1]) rows.push(w); else rows[rows.length - 1] = next;
      });
      cv.text(M, y, size, label, '555555');
      rows.forEach(function (r, i) { cv.text(M + textWidth(label + ' ', size), y + i * size * 1.25, size, r, '1A1C1E'); });
      y += rows.length * size * 1.25 + 8;
    };
    line('Zona:', [project.zone, sign.area ? 'area ' + sign.area : ''].filter(Boolean).join(' · '));
    line('Mezzo:', [sign.mezzo, sign.targa ? 'targa ' + sign.targa : ''].filter(Boolean).join(' · '));
    line('Comuni serviti:', Core.subzoneTowns(sz).join(', ') + (sign.tipologia ? ' (' + sign.tipologia + ')' : ''));
    line('Cassette da vuotare:', sign.cassette);
    line('Altro:', sign.altro);
    if (sign.colore) {
      cv.text(M, y + 4, 25, 'Colore nella zona che si divide:', '555555');
      const x = M + textWidth('Colore nella zona che si divide: ', 25);
      cv.fill(x, y - 14, 60, 24, sign.colore);
      cv.text(x + 70, y + 4, 25, Core.PART_NAMES[sign.colore] || '', '1A1C1E');
      y += 44;
    }
    // this is the zone that is split: the colour of every piece, in the order of the zones
    const parts = Core.partColors(project);
    const mine = {};
    Core.parseRoute(sz.route, sz.town).items.forEach(function (it) { if (it.part) mine[it.part] = true; });
    const labels = Object.keys(parts).filter(function (p) { return mine[p]; });
    if (labels.length) {
      cv.text(M, y + 4, 25, 'Zona che si divide, i pezzi:', '555555');
      let x = M + textWidth('Zona che si divide, i pezzi: ', 25);
      labels.forEach(function (p) {
        const label = 'Zona ' + p;
        if (x + 40 + textWidth(label, 22) > W - M) { x = M + 20; y += 34; }
        cv.fill(x, y - 14, 30, 24, parts[p]);
        cv.text(x + 36, y + 4, 22, label, '1A1C1E');
        x += 36 + textWidth(label, 22) + 24;
      });
      y += 44;
    }
    cv.text(M, H - M + 14, 7, (title || 'Casellario Digitale') + ' · cartello della ' + head + ' · stampa a dimensioni reali (100%)', '777777');
    return { bytes: pdfFile([cv.ops.join('\n')], W, H) };
  }

  // The PDF file from the drawing of each page (all pages of the same size).
  function pdfFile(streams, w, h) {
    // objects: 1 catalog, 2 pages, 3 font, then a page and its content for each sheet
    const objs = [];
    objs[1] = '<< /Type /Catalog /Pages 2 0 R >>';
    objs[2] = '<< /Type /Pages /Kids [' + streams.map(function (_, k) { return (4 + 2 * k) + ' 0 R'; }).join(' ') +
      '] /Count ' + streams.length + ' >>';
    objs[3] = '<< /Type /Font /Subtype /Type1 /BaseFont /Helvetica-Bold /Encoding /WinAnsiEncoding >>';
    streams.forEach(function (s, k) {
      objs[4 + 2 * k] = '<< /Type /Page /Parent 2 0 R /MediaBox [0 0 ' + w + ' ' + h + '] ' +
        '/Resources << /Font << /F1 3 0 R >> >> /Contents ' + (5 + 2 * k) + ' 0 R >>';
      objs[5 + 2 * k] = '<< /Length ' + s.length + ' >>\nstream\n' + s + '\nendstream';
    });
    let out = '%PDF-1.4\n';
    const offsets = [];
    for (let i = 1; i < objs.length; i++) {
      offsets[i] = out.length;
      out += i + ' 0 obj\n' + objs[i] + '\nendobj\n';
    }
    const xref = out.length;
    out += 'xref\n0 ' + objs.length + '\n0000000000 65535 f \n';
    for (let i = 1; i < objs.length; i++) out += String(offsets[i]).padStart(10, '0') + ' 00000 n \n';
    out += 'trailer\n<< /Size ' + objs.length + ' /Root 1 0 R >>\nstartxref\n' + xref + '\n%%EOF\n';
    // all ASCII (other characters are written as octal codes), so one byte per character
    const bytes = new Uint8Array(out.length);
    for (let i = 0; i < out.length; i++) bytes[i] = out.charCodeAt(i);
    return bytes;
  }

  return { buildPdf: buildPdf, buildStickers: buildStickers, buildSign: buildSign, textWidth: textWidth, diagonalSize: diagonalSize };
});
