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

FIG.t24 = {
  mount: function (host, opts) {
    var red = !!(opts && opts.reduced), svg = mkSvg(host, [360, 372]);
    var S = this._s = { red: red, svg: svg, i: 0 };
    mkMarkers(svg, 'm24' + (++UID));
    S.title = T(svg, 180, 14, 'L = { aⁿbⁿ },  p = 3', { fs: 16, w: 600 });
    // băng chính
    var CW = 40, X0 = 20, TY = 52;
    S.cells = [];
    for (var i = 0; i < 8; i++) {
      var g = el('g', {}, svg);
      var r = el('rect', { x: X0 + i * CW + 2, y: TY, width: CW - 4, height: 40, rx: 6 }, g);
      sty(r, 'fill:none;stroke:currentColor;stroke-width:1.5;opacity:.5');
      var t = T(g, X0 + i * CW + CW / 2, TY + 21, '', { fs: 20, w: 700 });
      S.cells.push({ g: g, r: r, t: t });
    }
    // dấu ngoặc p
    S.br = el('g', {}, svg);
    var bp = el('path', { d: 'M' + (X0 + 2) + ',44 v-8 H' + (X0 + 3 * CW - 2) + ' v8' }, S.br);
    sty(bp, 'fill:none;stroke:var(--c-n);stroke-width:2.5');
    bp.setAttribute('data-sym', 'n');
    var bt = T(S.br, X0 + 1.5 * CW, 27, 'p = 3', { fs: 15, w: 700, c: 'var(--c-n)', sym: 'n' });
    S.cap = T(svg, 180, 112, '', { fs: 15 });
    // 6 cách cắt
    S.cuts = [[0, 1], [0, 2], [0, 3], [1, 1], [1, 2], [2, 1]];
    S.rows = [];
    var RY = 142, RH = 36;
    S.cuts.forEach(function (c, k) {
      var g = el('g', {}, svg), y = RY + k * RH;
      for (var j = 0; j < 6; j++) {
        var isY = j >= c[0] && j < c[0] + c[1];
        var r = el('rect', { x: 14 + j * 22, y: y - 11, width: 20, height: 22, rx: 3 }, g);
        sty(r, 'fill:' + (isY ? 'var(--c-q)' : 'none') + ';fill-opacity:.3;stroke:' + (isY ? 'var(--c-q)' : 'currentColor') + ';stroke-width:1.5;opacity:' + (isY ? 1 : 0.5));
        if (isY) r.setAttribute('data-sym', 'q');
        T(g, 14 + j * 22 + 10, y, j < 3 ? 'a' : 'b', { fs: 14, w: 700 });
      }
      T(g, 156, y, 'k=' + c[1], { fs: 14, w: 700, c: 'var(--c-b)', a: 'start', sym: 'b' });
      var res = el('g', {}, g);
      T(res, 200, y, 'i=2: a=' + (3 + c[1]) + ', b=3', { fs: 14, a: 'start', c: 'var(--c-r)', sym: 'r' });
      T(res, 340, y, '∉ L', { fs: 14, w: 700, a: 'end', c: 'var(--c-bad)', sym: 'rej' });
      S.rows.push({ g: g, res: res });
    });
    S.stamp = el('g', {}, svg);
    T(S.stamp, 180, 360, 'p + k > p  ⇒  L không chính quy', { fs: 16, w: 700, c: 'var(--c-bad)', sym: 'rej' });
    this.step(0);
  },
  _tape: function (str, mark, pump) {
    var S = this._s;
    for (var i = 0; i < 8; i++) {
      var c = S.cells[i], ch = str[i] || '', on = i < str.length || str === '';
      c.t.textContent = ch;
      var isY = mark && i >= mark[0] && i < mark[0] + mark[1], isP = pump && i >= pump[0] && i < pump[1];
      sty(c.r, 'fill:' + (isY ? 'var(--c-q)' : 'none') + ';fill-opacity:.3;stroke:' + (isP ? 'var(--c-r)' : (isY ? 'var(--c-q)' : 'currentColor')) + ';stroke-width:' + (isP ? 3 : 1.5) + ';opacity:' + (isY || isP ? 1 : 0.5));
      c.r.setAttribute('data-sym', isY ? 'q' : (isP ? 'r' : ''));
      sty(c.t, 'fill:var(--c-s)');
      c.g.style.display = (i < 6 || ch) ? '' : 'none';
    }
  },
  step: function (i) {
    var S = this._s, red = S.red; S.i = i;
    vis(S.br, i >= 1, red);
    if (i === 0) { this._tape('', null); S.cap.textContent = 'Địch chọn p, mình chọn s, địch cắt, mình bơm'; }
    if (i === 1) { this._tape('', null); S.cap.textContent = 'Bước 1: địch chọn p (ở đây p = 3)'; }
    if (i === 2) { this._tape('aaabbb', null); S.cap.textContent = 'Bước 2: mình chọn s = aᵖbᵖ'; }
    if (i === 3) { this._tape('aaabbb', [1, 1]); S.cap.textContent = 'Bước 3: địch cắt, y nằm trong p chữ a đầu'; }
    if (i >= 4) { this._tape('aaaabbb', [1, 1], [2, 3]); S.cap.textContent = 'Bước 4: mình bơm i = 2, thêm k chữ a'; }
    if (i >= 5) S.cap.textContent = 'Mọi cách cắt đều thua: số a ≠ số b';
    S.cap.setAttribute('data-sym', '');
    S.rows.forEach(function (r) { vis(r.g, i >= 3, red); vis(r.res, i >= 4, red); });
    vis(S.stamp, i >= 5, red);
  },
  hl: function (sym, on) { hlAll(this._s.svg, sym, on); },
  trap: function (host, k) {
    var svg = mkSvg(host, [360, 190]); mkMarkers(svg, 'm24t' + (++UID));
    var L = [
      [['s = a⁶, p = 3', 'y = aa, i = 2', 'a⁸ = (a⁴)(a⁴) ∈ L', 'thất bại'], ['s = aaabaaab', 'y = a, i = 2', 'aaaabaaab ∉ L', 'thắng']],
      [['s = a⁴b³, i = 2', 'y = a → a⁵b³', '5 > 3 vẫn ∈ L', 'thất bại'], ['s = a⁴b³, i = 0', 'y = a → a³b³', '3 > 3 sai: ∉ L', 'thắng']],
      [['p = 1, w = cab', 'i=0 → ab ∈ L', 'i=2 → ccab ∈ L', 'vậy chính quy? SAI'], ['L ∩ ca*b* = caⁿbⁿ', 'không chính quy', 'nên L không chính quy', 'bơm được ⇏ chính quy']],
      [['p=4, s=a⁷, y=aaaa', 'i = 2 → a¹¹', '11 nguyên tố ∈ L', 'thất bại'], ['cùng s và y', 'i = q+1 = 8', 'a³⁵, 35 = 5·7', 'hợp số: ∉ L']]
    ][k || 0];
    [[6, 'sai', 'var(--c-bad)', L[0]], [186, 'đúng', 'var(--c-ok)', L[1]]].forEach(function (c) {
      var g = el('g', {}, svg), x = c[0] + 84;
      var r = el('rect', { x: c[0], y: 6, width: 168, height: 178, rx: 10 }, g);
      sty(r, 'fill:none;stroke:' + c[2] + ';stroke-width:2.5');
      T(g, x, 26, c[1], { fs: 16, w: 700, c: c[2] });
      for (var j = 0; j < 4; j++) T(g, x, 62 + j * 33, c[3][j], { fs: 14, w: j === 3 ? 700 : 400, c: j === 3 ? c[2] : undefined });
    });
  },
  vivon: function (host) {
    var svg = mkSvg(host, [360, 200]); mkMarkers(svg, 'm24v' + (++UID));
    var cx = 180, cy = 100, pts = [], n = 4;
    var ring = el('circle', { cx: cx, cy: cy, r: 62 }, svg);
    sty(ring, 'fill:none;stroke:var(--c-q);stroke-width:3;stroke-dasharray:4 4');
    for (var i = 0; i < n; i++) {
      var a = -Math.PI / 2 + i * 2 * Math.PI / n, x = cx + 62 * Math.cos(a), y = cy + 62 * Math.sin(a);
      var c = circ(svg, x, y, 17, 'G' + (i + 1), {});
      c.c.setAttribute('data-sym', 'q');
    }
    T(svg, cx, cy - 6, 'y', { fs: 18, w: 700, c: 'var(--c-q)', sym: 'q' });
    T(svg, cx, cy + 14, 'vòng lặp', { fs: 14 });
    T(svg, 70, 190, 'ga = trạng thái', { fs: 14, a: 'middle' });
    T(svg, 290, 190, 'p ga, đi p+1 bước → lặp ga', { fs: 14, a: 'middle' });
  }
};

})();
