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

FIG.t37 = {
  mount: function (host, opts) {
    var red = !!(opts && opts.reduced), svg = mkSvg(host, [360, 330]);
    var S = this._s = { red: red, svg: svg, timers: [] }, mid = mkMarkers(svg, 'm37' + (++UID));
    var rules = ['S → aS | bS | aA', 'A → bB', 'B → ε'];
    S.rows = rules.map(function (r, k) {
      var g = el('g', {}, svg);
      sty(el('rect', { x: 70, y: 8 + k * 30, width: 220, height: 26, rx: 6 }, g), 'fill:none;stroke:var(--c-q);stroke-width:2');
      T(g, 180, 21 + k * 30, r, { fs: 16, w: 600 });
      return g;
    });
    var s = circ(svg, 60, 190, 24, 'S', {}), a = circ(svg, 180, 190, 24, 'A', {}), b = circ(svg, 300, 190, 24, 'B', { acc: true });
    S.n = [s, a, b];
    S.st = [s.g, a.g, b.g]; S.st.forEach(function (g) { g.setAttribute('data-sym', 'q'); });
    el('path', { d: 'M18,190 H34', 'marker-end': 'url(#' + mid + 'n)', style: 'stroke:currentColor;stroke-width:1.8;fill:none' }, svg);
    S.ed = [edge(svg, mid, s, s, 'a,b', { loop: 'u', tc: 'var(--c-s)' }), edge(svg, mid, s, a, 'a', { lo: -13, tc: 'var(--c-s)' }), edge(svg, mid, a, b, 'b', { lo: -13, tc: 'var(--c-s)' })];
    S.ed.forEach(function (e) { e.g.setAttribute('data-sym', 'sym'); });
    S.ring = b.c2;
    S.der = T(svg, 180, 262, '', { fs: 15, w: 600, c: 'var(--c-s)', sym: 'sym' });
    S.cap = T(svg, 180, 296, '', { fs: 15 });
    S.tk = el('circle', { r: 6 }, svg); sty(S.tk, 'fill:var(--c-s);stroke:currentColor;stroke-width:1.5');
    this.step(0);
  },
  step: function (i) {
    var S = this._s, red = S.red;
    S.timers.forEach(clearTimeout); S.timers = [];
    S.st.forEach(function (g) { vis(g, i >= 1, red); });
    S.ed.forEach(function (e, k) { vis(e.g, i >= 2, red); });
    vis(S.ring, i >= 3, red);
    S.rows.forEach(function (r, k) { vis(r, true, true); r.style.opacity = (i === 2 && k !== 2 && k < 2) || (i === 3 && k === 2) || (i === 1) || i === 0 || i >= 4 ? 1 : 0.35; });
    S.rows.forEach(function (r, k) { r.firstChild.style.strokeWidth = ((i === 2 && k < 2) || (i === 3 && k === 2)) ? 4 : 2; });
    var steps = ['aab', 'a', 'a', 'b'];
    var seq = [[0, 0], [0, 0], [0, 1], [1, 2]];
    var der = ['S', 'S ⇒ aS', 'S ⇒ aS ⇒ aaA', 'S ⇒ aS ⇒ aaA ⇒ aabB ⇒ aab'];
    var k = i >= 4 ? 3 : -1;
    vis(S.tk, i >= 4, true);
    S.der.textContent = i >= 4 ? der[3] : '';
    if (i >= 4) {
      var e = S.ed[2], p = S.n[2]; putTok(S.tk, p.x, p.y + 32);
      if (!red && S._p === 3) { putTok(S.tk, S.n[0].x, S.n[0].y + 32); [0, 1, 2].forEach(function (n) { S.timers.push(setTimeout(function () { slide(S.tk, S.ed[n].path, false, 130); }, n * 170)); }); }
    }
    S.cap.textContent = ['Văn phạm tuyến tính phải: mỗi luật có 1 biến ở cuối', 'Mỗi biến là một trạng thái, S là trạng thái đầu', 'A → aB thành cạnh A —a→ B', 'B → ε làm B thành trạng thái nhận', 'Chạy aab: token đi S, S, A, B', 'L(G) = (a+b)*ab: kết thúc bằng ab'][Math.min(i, 5)];
    S._p = i;
  },
  hl: function (sym, on) { hlAll(this._s.svg, sym, on); },
  trap: function (host, k) {
    trapPanels(host, [
      [['S → Sa | b (trái)', 'đọc như phải: S—a→S', 'S—b→F: nhận a*b', 'sai'], ['đảo vế phải trước', 'L = ba*', '"ba" nhận, "ab" không', 'đúng']],
      [['quên B → ε', 'B không nhận', 'L = ∅', 'sai'], ['B → ε: B nhận', '"ab" dừng ở B', '"ab" ∈ L', 'đúng']],
      [['S → aS | b', 'b trỏ về S', 'không có chỗ dừng', 'sai'], ['thêm trạng thái V_f', 'S —b→ V_f nhận', 'L = a*b', 'đúng']],
      [['S → aA | ε, A → Sb', 'mỗi luật 1 biến', 'vẽ được NFA? sai', 'sai'], ['biến lúc phải, lúc trái', 'sinh aⁿbⁿ', 'không chính quy', 'đúng']]
    ][k || 0], 'm37t');
  }
};

})();
