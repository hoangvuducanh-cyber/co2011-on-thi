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
function trapPanels(host, P, tag) {
  var svg = mkSvg(host, [360, 190]); mkMarkers(svg, tag + (++UID));
  [[6, 'sai', 'var(--c-bad)', P[0]], [186, 'đúng', 'var(--c-ok)', P[1]]].forEach(function (c) {
    var g = el('g', {}, svg), x = c[0] + 84;
    sty(el('rect', { x: c[0], y: 6, width: 168, height: 178, rx: 10 }, g), 'fill:none;stroke:' + c[2] + ';stroke-width:2.5');
    T(g, x, 26, c[1], { fs: 16, w: 700, c: c[2] });
    for (var j = 0; j < 4; j++) T(g, x, 62 + j * 33, c[3][j], { fs: 14, w: j === 3 ? 700 : 400, c: j === 3 ? c[2] : undefined });
  });
}

FIG.t38 = {
  mount: function (host, opts) {
    var red = !!(opts && opts.reduced), svg = mkSvg(host, [360, 330]);
    var S = this._s = { red: red, svg: svg }; mkMarkers(svg, 'm38' + (++UID));
    var all = [''];
    for (var n = 1; n <= 4; n++) { var prev = all.filter(function (w) { return w.length === n - 1; }); prev.forEach(function (w) { all.push(w + 'a'); }); prev.forEach(function (w) { all.push(w + 'b'); }); }
    var rows = {}; all.forEach(function (w) { rows[w.length] = rows[w.length] || []; rows[w.length].push(w); });
    var lines = [rows[0], rows[1], rows[2], rows[3], rows[4].slice(0, 8), rows[4].slice(8)];
    S.cells = [];
    lines.forEach(function (ln, r) {
      var x0 = 180 - ln.length * 21;
      ln.forEach(function (w, c) {
        var g = el('g', {}, svg), x = x0 + c * 42, y = 8 + r * 32;
        var rc = el('rect', { x: x + 2, y: y, width: 38, height: 26, rx: 6 }, g);
        sty(rc, 'fill:none;stroke:currentColor;stroke-width:1.2;opacity:.5');
        T(g, x + 21, y + 14, w === '' ? 'ε' : w, { fs: 14 });
        var inL = (w.split('a').length - 1) === (w.split('b').length - 1), inR = /^a*b*$/.test(w);
        S.cells.push({ g: g, rc: rc, inL: inL, inR: inR });
      });
    });
    S.msg = T(svg, 180, 214, '', { fs: 15, w: 600 });
    S.msg2 = T(svg, 180, 238, '', { fs: 15, w: 700, c: 'var(--c-bad)', sym: 'rej' });
    S.chips = el('g', {}, svg);
    [['∪ ✓', 0, 0], ['∩ ✓', 1, 0], ['bù ✓', 2, 0], ['∖ ✓', 3, 0], ['nối ✓', 0, 1], ['* ✓', 1, 1], ['đảo ✓', 2, 1], ['∪ vô hạn ✗', 3, 1]].forEach(function (c) {
      var bad = c[0].indexOf('✗') > 0, x = c[1] * 88 + 8 + (c[2] && c[1] === 3 ? -6 : 0), w = bad && c[2] ? 96 : 80;
      var y = 262 + c[2] * 32, col = bad ? 'var(--c-bad)' : 'var(--c-ok)';
      sty(el('rect', { x: x, y: y, width: w, height: 26, rx: 13 }, S.chips), 'fill:none;stroke:' + col + ';stroke-width:2');
      T(S.chips, x + w / 2, y + 14, c[0], { fs: 14, w: 700, c: col, sym: bad ? 'rej' : 'acc' });
    });
    this.step(0);
  },
  step: function (i) {
    var S = this._s, red = S.red;
    S.cells.forEach(function (c) {
      var both = c.inL && c.inR, st = 'fill:none;stroke:currentColor;stroke-width:1.2;opacity:.5';
      var f = i >= 1 && c.inL ? 'var(--c-q)' : 'none', s = i >= 2 && c.inR ? 'var(--c-b)' : 'currentColor';
      var sw = i >= 2 && c.inR ? 3 : 1.2, op = 1;
      if (i >= 3) { if (both) { s = 'var(--c-ok)'; sw = 4; } else op = 0.25; }
      else if (i < 1) op = 0.7;
      sty(c.rc, 'fill:' + f + ';fill-opacity:.3;stroke:' + s + ';stroke-width:' + sw + ';opacity:' + op);
      c.g.style.opacity = i >= 3 && !both ? 0.35 : 1;
      c.g.style.transition = red ? 'none' : 'opacity .3s';
    });
    S.msg.textContent = ['Chuỗi dài ≤ 4 trên {a,b}', 'Tô L: số a bằng số b (giả sử chính quy)', 'Viền R = a*b*: chính quy', 'L ∩ R còn lại: ε, ab, aabb, ... = aⁿbⁿ', 'L ∩ R = aⁿbⁿ chính quy?', 'Hộp công cụ đóng'][Math.min(i, 5)];
    S.msg2.textContent = i >= 4 ? 'Mâu thuẫn: L không chính quy' : '';
    vis(S.msg2, i >= 4, red);
    vis(S.chips, i >= 5, red);
  },
  hl: function (sym, on) { hlAll(this._s.svg, sym, on); },
  trap: function (host, k) {
    trapPanels(host, [
      [['dùng hợp: L ∪ a*b*', '"a" thuộc hợp', '"a" ∉ aⁿbⁿ', 'sai: hợp ≠ L₀'], ['dùng giao: L ∩ a*b*', 'chỉ còn aⁿbⁿ', 'đã biết không chính quy', 'đúng']],
      [['aⁿbⁿ ⊂ a*b*', 'a*b* chính quy', 'nên aⁿbⁿ chính quy?', 'sai'], ['tập con của chính quy', 'có thể không chính quy', 'aⁿbⁿ ⊂ a*b* là ví dụ', 'đúng']],
      [['R = {ε}, L₀ ∩ R', '= {ε}, chính quy', 'nên kết luận gì?', 'không dùng được'], ['chỉ khi kết quả giao', 'là ngôn ngữ đã biết', 'không chính quy', 'mới mâu thuẫn']],
      [['L ∖ a*b* (cân bằng,', 'không dạng aⁿbⁿ)', 'ba, abab ∈ hiệu', '≠ L₀: sai'], ['L ∩ a*b*', '= {aⁿbⁿ} = L₀', 'ε, ab, aabb, ...', 'đúng']]
    ][k || 0], 'm38t');
  }
};

})();
