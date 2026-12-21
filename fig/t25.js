window.FIG = window.FIG || {};
(function () {
'use strict';
var FIG = window.FIG;
/* ---- bộ vẽ SVG nhỏ dùng chung (chép vào từng module) ---- */
var NS = 'http://www.w3.org/2000/svg';
var UID = 0;
function el(tag, at, par, txt) {
  var e = document.createElementNS(NS, tag);
  for (var k in at) e.setAttribute(k, at[k]);
  if (txt != null) e.textContent = txt;
  if (par) par.appendChild(e);
  return e;
}
function sty(e, s) { e.setAttribute('style', s); return e; }
function vis(e, on, red, ms) {
  e.style.transition = red ? 'none' : 'opacity ' + (ms || 320) + 'ms ease-out';
  e.style.opacity = on ? 1 : 0;
}
function T(par, x, y, s, o) {
  o = o || {};
  var t = el('text', { x: x, y: y, 'text-anchor': o.a || 'middle', 'dominant-baseline': 'central', 'font-size': o.fs || 15, 'font-weight': o.w || 400 }, par, s);
  sty(t, 'fill:' + (o.c || 'currentColor') + ';' + (o.css || ''));
  if (o.sym) t.setAttribute('data-sym', o.sym);
  return t;
}
function mkMarkers(svg, id) {
  var defs = el('defs', {}, svg);
  var cols = { n: 'currentColor', b: 'var(--c-b)', q: 'var(--c-q)', ok: 'var(--c-ok)', bad: 'var(--c-bad)', s: 'var(--c-s)' };
  Object.keys(cols).forEach(function (k) {
    var m = el('marker', { id: id + k, viewBox: '0 0 10 10', refX: 9, refY: 5, markerUnits: 'userSpaceOnUse', markerWidth: 10, markerHeight: 10, orient: 'auto' }, defs);
    sty(el('path', { d: 'M0,1 L10,5 L0,9 z' }, m), 'fill:' + cols[k]);
  });
  el('style', {}, svg, '[data-sym].is-hl{stroke-width:3.5px;paint-order:stroke;filter:drop-shadow(0 0 3px currentColor)}');
  return id;
}
function circ(par, x, y, r, label, o) {
  o = o || {};
  var g = el('g', {}, par);
  var c = el('circle', { cx: x, cy: y, r: r }, g);
  sty(c, 'fill:none;stroke:' + (o.c || 'var(--c-q)') + ';stroke-width:2');
  var c2 = null;
  if (o.acc) { c2 = el('circle', { cx: x, cy: y, r: r - 5 }, g); sty(c2, 'fill:none;stroke:' + (o.c || 'var(--c-q)') + ';stroke-width:2'); }
  var t = T(g, x, y, label, { fs: o.fs || 15, w: 600 });
  return { g: g, c: c, c2: c2, t: t, x: x, y: y, r: r };
}
function norm(dx, dy) { var l = Math.sqrt(dx * dx + dy * dy) || 1; return [dx / l, dy / l]; }
/* cạnh có mũi tên a->b; o.bend lệch cong, o.loop 'u'|'d'|'l'|'r', o.mk màu mũi tên, o.c màu nét */
function edge(par, mid, a, b, label, o) {
  o = o || {};
  var d, lx, ly, g = el('g', {}, par), r = a.r;
  if (a === b) {
    var dir = o.loop || 'u', k = { u: [0, -1], d: [0, 1], l: [-1, 0], r: [1, 0] }[dir], p = [-k[1], k[0]];
    var s0 = [a.x + k[0] * r * 0.9 + p[0] * r * 0.55, a.y + k[1] * r * 0.9 + p[1] * r * 0.55];
    var s1 = [a.x + k[0] * r * 0.9 - p[0] * r * 0.55, a.y + k[1] * r * 0.9 - p[1] * r * 0.55];
    var c0 = [a.x + k[0] * r * 2.5 + p[0] * r * 1.1, a.y + k[1] * r * 2.5 + p[1] * r * 1.1];
    var c1 = [a.x + k[0] * r * 2.5 - p[0] * r * 1.1, a.y + k[1] * r * 2.5 - p[1] * r * 1.1];
    d = 'M' + s0 + ' C' + c0 + ' ' + c1 + ' ' + s1;
    lx = a.x + k[0] * (r * 2.1 + 8); ly = a.y + k[1] * (r * 2.1 + 8);
  } else {
    var bend = o.bend || 0, n = norm(b.x - a.x, b.y - a.y), nn = [-n[1], n[0]];
    var C = [(a.x + b.x) / 2 + nn[0] * bend, (a.y + b.y) / 2 + nn[1] * bend];
    var d0 = norm(C[0] - a.x, C[1] - a.y), d1 = norm(C[0] - b.x, C[1] - b.y);
    var P0 = [a.x + d0[0] * r, a.y + d0[1] * r], P1 = [b.x + d1[0] * (b.r + 3), b.y + d1[1] * (b.r + 3)];
    d = bend ? 'M' + P0 + ' Q' + C + ' ' + P1 : 'M' + P0 + ' L' + P1;
    var M = bend ? [0.25 * P0[0] + 0.5 * C[0] + 0.25 * P1[0], 0.25 * P0[1] + 0.5 * C[1] + 0.25 * P1[1]] : [(P0[0] + P1[0]) / 2, (P0[1] + P1[1]) / 2];
    var off = o.lo != null ? o.lo : (bend ? (bend > 0 ? 11 : -11) : 11);
    lx = M[0] + nn[0] * off; ly = M[1] + nn[1] * off;
  }
  var path = el('path', { d: d, 'marker-end': 'url(#' + mid + (o.mk || 'n') + ')' }, g);
  sty(path, 'fill:none;stroke:' + (o.c || 'currentColor') + ';stroke-width:' + (o.sw || 1.8) + ';opacity:' + (o.op || 0.85));
  var t = label ? T(g, lx, ly, label, { fs: o.fs || 14, c: o.tc }) : null;
  return { g: g, path: path, t: t, a: a, b: b };
}
/* ký hiệu chạy dọc cạnh */
function slide(tok, path, red, ms, done) {
  if (tok._raf && window.cancelAnimationFrame) cancelAnimationFrame(tok._raf);
  var L = path && path.getTotalLength ? path.getTotalLength() : 0;
  function put(p) { tok.setAttribute('transform', 'translate(' + p.x + ',' + p.y + ')'); }
  if (red || !L || !window.requestAnimationFrame) { if (L) put(path.getPointAtLength(L)); if (done) done(); return; }
  var t0 = null;
  (function f(t) {
    if (t0 == null) t0 = t;
    var k = Math.min(1, (t - t0) / (ms || 450)), e = 1 - Math.pow(1 - k, 3);
    put(path.getPointAtLength(L * e));
    if (k < 1) tok._raf = requestAnimationFrame(f); else if (done) done();
  })(performance.now());
}
function putTok(tok, x, y) { if (tok._raf && window.cancelAnimationFrame) cancelAnimationFrame(tok._raf); tok.setAttribute('transform', 'translate(' + x + ',' + y + ')'); }
function hlAll(root, sym, on) {
  var l = root.querySelectorAll('[data-sym="' + sym + '"]');
  for (var i = 0; i < l.length; i++) l[i].classList.toggle('is-hl', !!on);
}
function mkSvg(el0, vb) {
  var svg = document.createElementNS(NS, 'svg');
  svg.setAttribute('viewBox', '0 0 ' + vb[0] + ' ' + vb[1]);
  svg.setAttribute('width', '100%');
  svg.setAttribute('role', 'img');
  svg.style.display = 'block'; svg.style.maxWidth = '100%'; svg.style.fontFamily = 'inherit';
  el0.textContent = '';
  el0.appendChild(svg);
  return svg;
}

FIG.t25 = {
  mount: function (host, opts) {
    var red = !!(opts && opts.reduced), svg = mkSvg(host, [360, 384]);
    var S = this._s = { red: red, svg: svg, i: 0, run: 0, timers: [] };
    var mid = mkMarkers(svg, 'm25' + (++UID)); S.mid = mid;
    this._buildA(svg); this._buildB(svg);
    this.step(0);
  },
  /* ---------- phần A: tích hai DFA ---------- */
  _buildA: function (svg) {
    var S = this._s, mid = S.mid, A = S.A = { g: el('g', {}, svg) }, g = A.g;
    T(g, 85, 12, 'M₁: độ dài mod 2', { fs: 14, w: 600 });
    T(g, 270, 12, 'M₂: độ dài mod 4', { fs: 14, w: 600 });
    var e = circ(g, 50, 56, 16, 'e', { acc: true }), o = circ(g, 120, 56, 16, 'o', {});
    var r = [circ(g, 225, 44, 16, 'r0', { acc: true }), circ(g, 315, 44, 16, 'r1', {}), circ(g, 315, 100, 16, 'r2', {}), circ(g, 225, 100, 16, 'r3', {})];
    [e, o].concat(r).forEach(function (c) { c.g.setAttribute('data-sym', 'q'); });
    el('path', { d: 'M18,56 H33', 'marker-end': 'url(#' + mid + 'n)', style: 'stroke:currentColor;stroke-width:1.8;fill:none' }, g);
    el('path', { d: 'M193,44 H208', 'marker-end': 'url(#' + mid + 'n)', style: 'stroke:currentColor;stroke-width:1.8;fill:none' }, g);
    A.m1 = [e, o]; A.m2 = r;
    A.e1 = [edge(g, mid, e, o, '0,1', { bend: 14, tc: 'var(--c-s)' }), edge(g, mid, o, e, '0,1', { bend: 14, tc: 'var(--c-s)' })];
    A.e2 = [edge(g, mid, r[0], r[1], '0,1', { lo: -12, tc: 'var(--c-s)' }), edge(g, mid, r[1], r[2], '0,1', { lo: -14, tc: 'var(--c-s)' }), edge(g, mid, r[2], r[3], '0,1', { lo: -12, tc: 'var(--c-s)' }), edge(g, mid, r[3], r[0], '0,1', { lo: -14, tc: 'var(--c-s)' })];
    A.hi = [];
    // lưới
    var X0 = 78, Y0 = 164, CW = 66, CH = 48, names = ['e', 'o'];
    A.cell = [];
    for (var c = 0; c < 4; c++) T(g, X0 + c * CW + CW / 2, Y0 - 12, 'r' + c, { fs: 14, w: 600, c: 'var(--c-q)', sym: 'q' });
    for (var rr = 0; rr < 2; rr++) {
      T(g, X0 - 20, Y0 + rr * (CH + 4) + CH / 2, names[rr], { fs: 14, w: 600, c: 'var(--c-q)', sym: 'q' });
      A.cell[rr] = [];
      for (c = 0; c < 4; c++) {
        var cg = el('g', {}, g), cx = X0 + c * CW + CW / 2, cy = Y0 + rr * (CH + 4) + CH / 2;
        var rect = el('rect', { x: X0 + c * CW + 2, y: Y0 + rr * (CH + 4), width: CW - 4, height: CH, rx: 7 }, cg);
        sty(rect, 'fill:none;stroke:currentColor;stroke-width:1.5;opacity:.55');
        var tx = T(cg, cx, cy, '(' + names[rr] + ',r' + c + ')', { fs: 14 });
        var bad = T(cg, cx + 22, cy - 15, '✗', { fs: 14, w: 700, c: 'var(--c-bad)', sym: 'rej' });
        var acc = el('rect', { x: X0 + c * CW + 6, y: Y0 + rr * (CH + 4) + 4, width: CW - 12, height: CH - 8, rx: 5 }, cg);
        sty(acc, 'fill:none;stroke:var(--c-ok);stroke-width:2.5'); acc.setAttribute('data-sym', 'acc');
        A.cell[rr][c] = { g: cg, rect: rect, tx: tx, bad: bad, acc: acc, x: cx, y: cy };
      }
    }
    // token
    A.tk = [0, 1, 2].map(function () {
      var t = el('circle', { r: 6 }, g); sty(t, 'fill:var(--c-s);stroke:currentColor;stroke-width:1.5'); t.setAttribute('data-sym', 'sym'); return t;
    });
    A.cap = T(g, 180, 288, '', { fs: 14 });
    A.tab = el('g', {}, g);
    T(A.tab, 14, 316, 'Giao ∩: 1 ô nhận', { fs: 14, a: 'start', c: 'var(--c-ok)', sym: 'acc' });
    T(A.tab, 190, 316, 'Hợp ∪: 2 ô nhận', { fs: 14, a: 'start', c: 'var(--c-ok)', sym: 'acc' });
    T(A.tab, 14, 346, 'M₁ ∖ M₂: 1 ô nhận', { fs: 14, a: 'start', c: 'var(--c-ok)', sym: 'acc' });
    T(A.tab, 190, 346, 'M₂ ∖ M₁: 0 ô (rỗng)', { fs: 14, a: 'start', c: 'var(--c-bad)', sym: 'rej' });
    T(A.tab, 180, 372, 'Lưới có 8 ô nhưng chỉ 4 ô tới được', { fs: 14, w: 700 });
    A.seq = [[0, 0], [1, 1], [0, 2], [1, 3]];
  },
  _cellFill: function (rr, c, mode) {
    var k = this._s.A.cell[rr][c];
    var f = mode === 'on' ? 'fill:var(--c-q);fill-opacity:.28;stroke:var(--c-q);stroke-width:2;opacity:1' : mode === 'dead' ? 'fill:currentColor;fill-opacity:.1;stroke:currentColor;stroke-width:1.5;opacity:.45' : 'fill:none;stroke:currentColor;stroke-width:1.5;opacity:.55';
    sty(k.rect, f);
    vis(k.bad, mode === 'dead', this._s.red, 200);
  },
  _stA: function (i) {
    var S = this._s, A = S.A, red = S.red, self = this;
    var m1 = [0, 1, 0, 1, 0], m2 = [0, 1, 2, 3, 0];
    function hiState(list, k) { list.forEach(function (c, j) { sty(c.c, 'fill:' + (j === k ? 'var(--c-q)' : 'none') + ';fill-opacity:.3;stroke:var(--c-q);stroke-width:2'); }); }
    var cap = ['8 ô trong lưới. Ô nào tới được?', 'Bắt đầu ở (e, r0): hai máy cùng ở ô đầu', 'Mỗi ký tự: cả hai máy nhích 1 ô, ô mới được tô', '4 ô còn lại không bao giờ tới', 'Chọn F rồi mới đếm ô nhận'];
    A.cap.textContent = cap[i];
    for (var r = 0; r < 2; r++) for (var c = 0; c < 4; c++) { this._cellFill(r, c, 'off'); vis(A.cell[r][c].acc, false, true); }
    A.cell.forEach(function (row) { row.forEach(function (k) { vis(k.bad, false, true); }); });
    var tick = i >= 2 ? 4 : (i >= 1 ? 0 : -1);
    A.tk.forEach(function (t) { vis(t, tick >= 0, true); });
    if (tick >= 0) {
      hiState(A.m1, m1[tick]); hiState(A.m2, m2[tick]);
      putTok(A.tk[0], A.m1[m1[tick]].x, A.m1[m1[tick]].y + 24);
      putTok(A.tk[1], A.m2[m2[tick]].x, A.m2[m2[tick]].y + 24);
      var s = A.seq[0]; putTok(A.tk[2], A.cell[s[0]][s[1]].x, A.cell[s[0]][s[1]].y + 16);
    } else { hiState(A.m1, -1); hiState(A.m2, -1); }
    if (i >= 1) this._cellFill(0, 0, 'on');
    if (i >= 2) A.seq.forEach(function (p) { self._cellFill(p[0], p[1], 'on'); });
    if (i >= 3) [[0, 1], [0, 3], [1, 0], [1, 2]].forEach(function (p) { self._cellFill(p[0], p[1], 'dead'); });
    if (i >= 4) vis(A.cell[0][0].acc, true, red);
    vis(A.tab, i >= 4, red);
    // chạy thật khi đi từ bước 1 sang 2
    if (i === 2 && S.prev === 1 && !red) {
      var id = ++S.run;
      for (var r2 = 0; r2 < 2; r2++) for (var c2 = 0; c2 < 4; c2++) this._cellFill(r2, c2, 'off');
      this._cellFill(0, 0, 'on'); hiState(A.m1, 0); hiState(A.m2, 0);
      for (var k = 1; k <= 4; k++) (function (k) {
        S.timers.push(setTimeout(function () {
          if (S.run !== id) return;
          var p = A.seq[k % 4], pe = A.seq[k - 1];
          self._cellFill(p[0], p[1], 'on'); hiState(A.m1, m1[k]); hiState(A.m2, m2[k]);
          var tk0 = A.tk[0], tk1 = A.tk[1], tk2 = A.tk[2];
          slide(tk0, A.e1[k % 2 === 1 ? 0 : 1].path, false, 110);
          slide(tk1, A.e2[(k - 1) % 4].path, false, 110);
          var from = A.cell[pe[0]][pe[1]], to = A.cell[p[0]][p[1]];
          var ln = el('path', { d: 'M' + from.x + ',' + (from.y + 16) + ' L' + to.x + ',' + (to.y + 16) }, A.g);
          slide(tk2, ln, false, 110, function () { if (ln.parentNode) ln.parentNode.removeChild(ln); });
        }, (k - 1) * 140));
      })(k);
    }
  },
  /* ---------- phần B: đồ thị phân tầng ---------- */
  _buildB: function (svg) {
    var S = this._s, mid = S.mid, B = S.B = { g: el('g', {}, svg) }, g = B.g;
    var Q = ['N', 'A', 'B', 'C', 'd'], D = { N: [1, 0], A: [2, 4], B: [3, 1], C: [4, 1], d: [4, 4] };
    // N,A,B,C,d = 0..4; delta[q][a]
    var delta = [[2, 1], [2, 4], [3, 1], [4, 1], [4, 4]], cost = [3, 5, 8, 4, 6], Tn = 5;
    var X = function (t) { return 62 + t * 50; }, Y = function (q) { return 80 + q * 50; };
    // cắt tỉa
    var fw = [], bw = [], t, q, a;
    for (t = 0; t <= Tn; t++) { fw[t] = []; bw[t] = []; for (q = 0; q < 5; q++) { fw[t][q] = false; bw[t][q] = false; } }
    fw[0][0] = true;
    for (t = 0; t < Tn; t++) for (q = 0; q < 5; q++) if (fw[t][q]) for (a = 0; a < 2; a++) fw[t + 1][delta[q][a]] = true;
    for (q = 0; q < 4; q++) bw[Tn][q] = true;
    for (t = Tn - 1; t >= 0; t--) for (q = 0; q < 5; q++) for (a = 0; a < 2; a++) if (bw[t + 1][delta[q][a]]) bw[t][q] = true;
    // đường ngắn nhất
    var INF = 1e9, dist = [], pre = [];
    for (t = 0; t <= Tn; t++) { dist[t] = [INF, INF, INF, INF, INF]; pre[t] = []; }
    dist[0][0] = 0;
    for (t = 0; t < Tn; t++) for (q = 0; q < 5; q++) if (dist[t][q] < INF && fw[t][q] && bw[t][q]) for (a = 0; a < 2; a++) {
      var q2 = delta[q][a]; if (!bw[t + 1][q2]) continue;
      var w = dist[t][q] + (a ? cost[t] : 0);
      if (w < dist[t + 1][q2]) { dist[t + 1][q2] = w; pre[t + 1][q2] = [q, a]; }
    }
    var best = 0; for (q = 1; q < 4; q++) if (dist[Tn][q] < dist[Tn][best]) best = q;
    var path = [], qq = best; for (t = Tn; t > 0; t--) { path.unshift([t - 1, pre[t][qq][0], pre[t][qq][1]]); qq = pre[t][qq][0]; }
    B.info = { fw: fw, bw: bw, dist: dist, best: dist[Tn][best], path: path, delta: delta };
    // nhãn
    for (t = 1; t <= Tn; t++) {
      T(g, (X(t - 1) + X(t)) / 2, 12, 'ngày ' + t, { fs: 14 });
      T(g, (X(t - 1) + X(t)) / 2, 32, String(cost[t - 1]), { fs: 15, w: 700, c: 'var(--c-b)', sym: 'b' });
    }
    T(g, 12, 32, 'c =', { fs: 14, a: 'start', c: 'var(--c-b)', sym: 'b' });
    for (t = 0; t <= Tn; t++) T(g, X(t), 296, 't=' + t, { fs: 14, c: 'var(--c-n)', sym: 'n' });
    for (q = 0; q < 5; q++) T(g, 20, Y(q), Q[q], { fs: 15, w: 700, c: 'var(--c-q)', sym: 'q' });
    // nút
    B.node = []; var pn = [];
    for (t = 0; t <= Tn; t++) { B.node[t] = []; pn[t] = []; for (q = 0; q < 5; q++) {
      var o = { x: X(t), y: Y(q), r: 7 };
      var c = el('circle', { cx: o.x, cy: o.y, r: 7 }, g); sty(c, 'fill:var(--c-q);fill-opacity:.25;stroke:var(--c-q);stroke-width:1.5');
      c.setAttribute('data-sym', 'q');
      B.node[t][q] = { o: o, c: c }; } }
    // cạnh
    B.edges = [];
    for (t = 0; t < Tn; t++) for (q = 0; q < 5; q++) for (a = 0; a < 2; a++) {
      var q2 = delta[q][a], dup = delta[q][0] === delta[q][1];
      var e = edge(g, mid, B.node[t][q].o, B.node[t + 1][q2].o, null, { bend: dup ? (a ? 7 : -7) : 0, mk: a ? 'b' : 'n', c: a ? 'var(--c-b)' : 'currentColor', sw: a ? 1.8 : 1.3, op: 0.45 });
      e.path.setAttribute('data-sym', a ? 'b' : 'q');
      B.edges.push({ e: e, t: t, q: q, a: a, q2: q2 });
    }
    B.dist = el('g', {}, g);
    for (t = 0; t <= Tn; t++) for (q = 0; q < 4; q++) if (dist[t][q] < INF) {
      var tt = T(B.dist, X(t) + 2, Y(q) - 14, String(dist[t][q]), { fs: 14, w: 700, c: 'var(--c-xs)', sym: 'xs' });
    }
    B.tk = el('circle', { r: 6 }, g); sty(B.tk, 'fill:var(--c-s);stroke:currentColor;stroke-width:1.5'); B.tk.setAttribute('data-sym', 'sym');
    B.cap = T(g, 180, 322, '', { fs: 14 });
    B.cap2 = T(g, 180, 346, '', { fs: 14, w: 700 });
    B.leg = T(g, 180, 370, 'N đầu · A vừa trực · B nghỉ 1 · C nghỉ 2 · d chết', { fs: 14 });
    B.cnt = { raw: 50, fw: 0, bw: 0 };
    B.edges.forEach(function (x) { if (fw[x.t][x.q]) { B.cnt.fw++; if (bw[x.t + 1][x.q2]) B.cnt.bw++; } });
    B.pathEdges = path.map(function (p) { return B.edges.filter(function (x) { return x.t === p[0] && x.q === p[1] && x.a === p[2]; })[0]; });
  },
  _stB: function (i) {
    var S = this._s, B = S.B, red = S.red, I = B.info, self = this;
    var j = i - 4; // 1..5
    var t, q;
    B.edges.forEach(function (x, n) {
      var gone = (j >= 3 && !I.fw[x.t][x.q]) || (j >= 4 && !I.bw[x.t + 1][x.q2]);
      var delay = red ? 0 : (j === 3 ? x.t * 70 : (j === 4 ? (4 - x.t) * 70 : 0));
      x.e.g.style.transitionDelay = delay + 'ms';
      vis(x.e.g, !gone, red, 300);
      var on = j === 2 && ((x.t === 1 && x.q2 === 2) || (x.t === 2 && x.q === 2));
      var onP = j >= 5 && I.path.some(function (p) { return p[0] === x.t && p[1] === x.q && p[2] === x.a; });
      x.e.path.style.strokeWidth = onP ? 4 : (on ? 3.5 : (x.a ? 1.8 : 1.3));
      x.e.path.style.opacity = onP ? 1 : (on ? 1 : (j >= 4 ? 0.8 : 0.45));
      sty2(x.e.path, 'stroke', onP ? 'var(--c-ok)' : (on ? 'var(--c-r)' : (x.a ? 'var(--c-b)' : 'currentColor')));
    });
    for (t = 0; t <= 5; t++) for (q = 0; q < 5; q++) {
      var gone = (j >= 3 && !I.fw[t][q]) || (j >= 4 && !I.bw[t][q]);
      B.node[t][q].c.style.transitionDelay = '0ms';
      vis(B.node[t][q].c, !gone, red, 300);
    }
    vis(B.dist, j >= 5, red);
    B.cap.textContent = ['', 'Thô: 5 trạng thái × 5 tầng × 2 ký tự = 50 cạnh', 'Nút (2,B): tổng bi vào = tổng bi ra', 'Cắt tiến (không tới từ N): còn ' + B.cnt.fw + ' cạnh', 'Cắt lùi (không tới đích): còn ' + B.cnt.bw + ' cạnh', 'Mỗi nút ghi chi phí nhỏ nhất để tới'][j] || '';
    B.cap2.textContent = j >= 5 ? 'Tối ưu: lịch 10010, 3 + 4 = ' + I.best : '';
    B.cap2.setAttribute('style', 'fill:var(--c-ok)');
    vis(B.tk, j >= 5, true);
    if (j >= 5) {
      var id = ++S.run, pe = B.pathEdges;
      var p0 = B.node[0][0].o; putTok(B.tk, p0.x, p0.y);
      if (red || S.prev !== 8) putTok(B.tk, B.pathEdges[4].e.b.x, B.pathEdges[4].e.b.y);
      else pe.forEach(function (x, n) {
        S.timers.push(setTimeout(function () { if (S.run === id) slide(B.tk, x.e.path, false, 100); }, n * 110));
      });
    }
  },
  step: function (i) {
    var S = this._s; S.run++;
    S.timers.forEach(clearTimeout); S.timers = [];
    var inA = i <= 4;
    S.A.g.style.display = inA ? '' : 'none';
    S.B.g.style.display = inA ? 'none' : '';
    if (inA) this._stA(i); else this._stB(i);
    S.prev = i;
  },
  hl: function (sym, on) { hlAll(this._s.svg, sym, on); },
  trap: function (host, k) {
    var svg = mkSvg(host, [360, 200]); mkMarkers(svg, 'm25t' + (++UID));
    k = k || 0;
    var P = [
      [['2 × 4 = 8 ô', 'ô nào cũng đếm', 'đáp án 8', 'sai'], ['BFS từ (e,r0)', 'chỉ 4 ô tới được', 'đáp án 4', 'đúng']],
      [['F₁×Q₂ = 2 ô', 'Q₁×F₂ = 3 ô', '2 + 3 = 5', 'sai'], ['2 + 3 − 1 ô chung', '(ô chung đếm 2 lần)', '= 4', 'đúng']],
      [['L = {ab}, thiếu cạnh', 'đảo F ngay: {0,1}', '"b" bị từ chối', 'sai'], ['thêm trạng thái chết d', 'rồi đảo: F′={0,1,d}', '"b" được nhận', 'đúng']],
      [['ít ngày trực nhất', '00100 tốn c₃ = 8', 'kết quả 8', 'sai'], ['đường ngắn nhất', '10010: c₁+c₄', '3 + 4 = 7', 'đúng']]
    ][k];
    [[6, 'sai', 'var(--c-bad)', P[0]], [186, 'đúng', 'var(--c-ok)', P[1]]].forEach(function (c, n) {
      var g = el('g', {}, svg), x = c[0] + 84;
      sty(el('rect', { x: c[0], y: 6, width: 168, height: 188, rx: 10 }, g), 'fill:none;stroke:' + c[2] + ';stroke-width:2.5');
      T(g, x, 26, c[1], { fs: 16, w: 700, c: c[2] });
      for (var j = 0; j < 4; j++) T(g, x, 62 + j * 28, c[3][j], { fs: 14, w: j === 3 ? 700 : 400, c: j === 3 ? c[2] : undefined });
      if (k < 2) {
        var rows = k === 0 ? 2 : 3, cols = k === 0 ? 4 : 2;
        for (var rr = 0; rr < rows; rr++) for (var cc = 0; cc < cols; cc++) {
          var on = k === 0 ? (n === 0 || rr === cc % 2) : (rr === 0 || cc === 1);
          var s = el('rect', { x: x - cols * 9 + cc * 18, y: 160 + rr * 11, width: 16, height: 9, rx: 2 }, g);
          sty(s, 'fill:' + (on ? c[2] : 'none') + ';fill-opacity:.45;stroke:currentColor;stroke-width:1;opacity:.8');
        }
      }
    });
  },
  vivon: function (host) {
    var svg = mkSvg(host, [360, 200]); mkMarkers(svg, 'm25v' + (++UID));
    [[90, 2, 1, 'đếm 2'], [270, 4, 3, 'đếm 4']].forEach(function (d) {
      var cx = d[0], cy = 90, R = 54;
      sty(el('circle', { cx: cx, cy: cy, r: R }, svg), 'fill:none;stroke:var(--c-q);stroke-width:3');
      for (var k = 0; k < d[1]; k++) {
        var a = -Math.PI / 2 + k * 2 * Math.PI / d[1];
        sty(el('line', { x1: cx + (R - 8) * Math.cos(a), y1: cy + (R - 8) * Math.sin(a), x2: cx + R * Math.cos(a), y2: cy + R * Math.sin(a) }, svg), 'stroke:var(--c-q);stroke-width:3');
        T(svg, cx + (R + 14) * Math.cos(a), cy + (R + 14) * Math.sin(a), String(k), { fs: 14, c: 'var(--c-q)', sym: 'q' });
      }
      var b = -Math.PI / 2 + d[2] * 2 * Math.PI / d[1];
      var h = sty(el('line', { x1: cx, y1: cy, x2: cx + (R - 12) * Math.cos(b), y2: cy + (R - 12) * Math.sin(b) }, svg), 'stroke:var(--c-s);stroke-width:4;stroke-linecap:round');
      h.setAttribute('data-sym', 'sym');
      T(svg, cx, 168, d[3], { fs: 14, w: 700 });
    });
    T(svg, 180, 192, 'mỗi ký tự: cả hai kim nhích 1 nấc', { fs: 14 });
  }
};
function sty2(e, prop, val) { e.style[prop] = val; }

})();
