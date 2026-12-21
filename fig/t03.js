/* t03: Khớp mô hình với số liệu (tổng sai số tuyệt đối). SVG thuần, không thư viện. */
window.FIG = window.FIG || {};
window.FIG.t03 = (function () {
  var NS = 'http://www.w3.org/2000/svg';
  var Y = [125, 150, 180, 220, 260];
  var M = [
    { k: 'A', f: function (t) { return 100 * Math.pow(1.22, t); }, base: '1,2200', dash: '' },
    { k: 'B', f: function (t) { return 100 * Math.pow(1.21, t); }, base: '1,2100', dash: '7 4' },
    { k: 'C', f: function (t) { return 100 * Math.exp(0.21 * t); }, base: '1,2337', dash: '2 4' },
    { k: 'D', f: function (t) { return 100 * Math.exp(0.2 * t); }, base: '1,2214', dash: '10 3 2 3' }
  ];
  var S = null;

  function E(p, tag, a, txt) {
    var e = document.createElementNS(NS, tag);
    for (var k in a) e.setAttribute(k, a[k]);
    if (txt != null) e.textContent = txt;
    if (p) p.appendChild(e);
    return e;
  }
  function vn(x, d) { return x.toFixed(d).replace('.', ','); }
  function reg(n, from) { n.setAttribute('data-from', from); S.items.push(n); return n; }
  function T(p, x, y, s, a, txt) {
    var o = { x: x, y: y, 'font-size': s || 15, fill: 'currentColor' };
    for (var k in (a || {})) o[k] = a[k];
    return E(p, 'text', o, txt);
  }
  function errs(m) { return Y.map(function (y, i) { return m.f(i + 1) - y; }); }
  function sumAbs(m) { return errs(m).reduce(function (s, d) { return s + Math.abs(d); }, 0); }

  function mount(el, opts) {
    S = { items: [], reduced: !!(opts && opts.reduced), groups: {}, cur: 0 };
    el.innerHTML = '';
    var svg = E(null, 'svg', { viewBox: '0 0 360 408', width: '100%', role: 'img',
      'aria-label': 'Bốn công thức so với số liệu hoa Lumina' });
    svg.style.color = 'var(--c-text, currentColor)';
    S.svg = svg;
    E(svg, 'style', {}, '.is-hl{stroke-width:4.5px!important;font-weight:700}');
    var tx = function (t) { return 36 + t * 58; };
    var ty = function (v) { return 160 - (v - 90) * 0.695; };
    // trục
    E(svg, 'line', { x1: 36, y1: 160, x2: 346, y2: 160, stroke: 'currentColor', 'stroke-opacity': .5 });
    E(svg, 'line', { x1: 36, y1: 12, x2: 36, y2: 160, stroke: 'currentColor', 'stroke-opacity': .5 });
    [100, 200, 300].forEach(function (v) {
      E(svg, 'line', { x1: 33, y1: ty(v), x2: 346, y2: ty(v), stroke: 'currentColor', 'stroke-opacity': .12 });
      T(svg, 30, ty(v) + 5, 15, { 'text-anchor': 'end' }, v);
    });
    [1, 2, 3, 4, 5].forEach(function (t) { T(svg, tx(t), 178, 15, { 'text-anchor': 'middle' }, t); });
    T(svg, 346, 178, 15, { 'text-anchor': 'end' }, 'năm t');
    // dữ liệu
    Y.forEach(function (y, i) {
      E(svg, 'circle', { cx: tx(i + 1), cy: ty(y), r: 5, fill: 'var(--c-a0)', 'data-sym': 'a0' });
    });
    // nhãn cuối đường, tách để không chồng
    var ends = M.map(function (m, i) { return { i: i, y: ty(m.f(5)) }; }).sort(function (a, b) { return a.y - b.y; });
    for (var j = 1; j < ends.length; j++) if (ends[j].y - ends[j - 1].y < 16) ends[j].y = ends[j - 1].y + 16;
    var ly = {}; ends.forEach(function (e) { ly[e.i] = e.y; });

    M.forEach(function (m, i) {
      var g = E(svg, 'g', {}); S.groups[m.k] = g;
      g.style.transition = S.reduced ? 'none' : 'opacity .4s ease-out';
      var pts = [];
      for (var t = 0; t <= 5.001; t += 0.25) pts.push(tx(t).toFixed(1) + ',' + ty(m.f(t)).toFixed(1));
      reg(E(g, 'polyline', { points: pts.join(' '), fill: 'none', stroke: 'var(--c-r)', 'stroke-width': 2.5,
        'stroke-dasharray': m.dash, 'data-sym': 'r', 'stroke-linecap': 'round' }), 1);
      reg(T(g, 338, ly[i] + 5, 15, { 'font-weight': 700 }, m.k), 1);
      // ô nhỏ: phần dư
      var cx = i % 2 ? 185 : 5, cy = i < 2 ? 196 : 302;
      reg(E(g, 'rect', { x: cx, y: cy, width: 170, height: 100, rx: 8, fill: 'none', stroke: 'currentColor',
        'stroke-opacity': .35, 'data-frame': 1 }), 1);
      reg(T(g, cx + 8, cy + 18, 15, { 'font-weight': 700 }, m.k + '  r = ' + m.base), 1);
      E(g, 'line', { x1: cx + 8, y1: cy + 64, x2: cx + 162, y2: cy + 64, stroke: 'currentColor', 'stroke-opacity': .4 });
      var d = errs(m);
      d.forEach(function (v, t) {
        var h = Math.abs(v) * 1.4, x = cx + 22 + t * 29;
        reg(E(g, 'rect', { x: x, y: v >= 0 ? cy + 64 - h : cy + 64, width: 15, height: Math.max(h, 1.5),
          fill: 'var(--c-bad)', 'data-sym': 'rej' }), 2);
      });
      reg(T(g, cx + 162, cy + 92, 15, { 'text-anchor': 'end', 'font-weight': 700 },
        'Σ = ' + vn(sumAbs(m), 2)), 3);
    });
    el.appendChild(svg);
    S.items.forEach(function (n) {
      n.style.transition = S.reduced ? 'none' : 'opacity .4s ease-out';
    });
    step(0);
  }

  function step(i) {
    if (!S) return;
    S.cur = i;
    S.items.forEach(function (n) { n.style.opacity = i >= +n.getAttribute('data-from') ? 1 : 0; });
    M.forEach(function (m) {
      var g = S.groups[m.k];
      g.style.opacity = i >= 4 && m.k !== 'B' ? 0.3 : 1;
      var fr = g.querySelector('[data-frame]');
      if (fr) {
        fr.setAttribute('stroke', i >= 4 && m.k === 'B' ? 'var(--c-ok)' : 'currentColor');
        fr.setAttribute('stroke-width', i >= 4 && m.k === 'B' ? 3.5 : 1);
        fr.setAttribute('stroke-opacity', i >= 4 && m.k === 'B' ? 1 : .35);
      }
    });
  }

  function hl(sym, on) {
    if (!S) return;
    S.svg.querySelectorAll('[data-sym="' + sym + '"]').forEach(function (n) { n.classList.toggle('is-hl', !!on); });
  }

  // hình sai | đúng cho bẫy k: hai cột thanh ngang
  var TRAPS = [
    { st: 'Cộng có dấu', dt: 'Cộng |sai số|', sai: [9.23, -16.70, 45.73, 12.92], dung: [17.55, 16.70, 48.99, 20.27], bad: 0, ok: 1 },
    { st: 'Làm tròn e^0,2 = 1,2', dt: 'Giữ 1,2214', sai: [17.55, 16.70, 48.99, 42.01], dung: [17.55, 16.70, 48.99, 20.27], bad: 3, ok: 3 },
    { st: 'Chỉ xét năm 1', dt: 'Cộng cả 5 năm', sai: [3.00, 4.00, 1.63, 2.86], dung: [17.55, 16.70, 48.99, 20.27], bad: 2, ok: 1 }
  ];
  function trap(el, k) {
    var D = TRAPS[k % TRAPS.length];
    el.innerHTML = '';
    var svg = E(null, 'svg', { viewBox: '0 0 360 160', width: '100%', role: 'img', 'aria-label': 'Bẫy ' + (k + 1) });
    svg.style.color = 'var(--c-text, currentColor)';
    [['sai', D.sai, D.st, 0, 'var(--c-bad)', D.bad], ['dung', D.dung, D.dt, 185, 'var(--c-ok)', D.ok]].forEach(function (c) {
      T(svg, c[3] + 4, 18, 15, { 'font-weight': 700 }, c[2]);
      c[1].forEach(function (v, i) {
        var y = 34 + i * 30, w = Math.abs(v) * 1.9;
        T(svg, c[3] + 4, y + 17, 15, {}, 'ABCD'[i]);
        E(svg, 'rect', { x: c[3] + 24, y: y, width: Math.max(w, 2), height: 22, rx: 3,
          fill: i === c[5] ? c[4] : 'currentColor', 'fill-opacity': i === c[5] ? 1 : .22 });
        T(svg, c[3] + 28 + Math.max(w, 2), y + 17, 15, {}, vn(v, 2));
      });
    });
    el.appendChild(svg);
  }

  return { mount: mount, step: step, hl: hl, trap: trap };
})();
