/* t11: Nghiệm dạng đóng u_n = 3u_{n-1} + 4, u_0 = 2. Cột = u_n - x*, thang log: mỗi bậc nhân 3. */
window.FIG = window.FIG || {};
window.FIG.t11 = (function () {
  var NS = 'http://www.w3.org/2000/svg';
  var R = 3, B = 4, U0 = 2, XS = B / (1 - R);            // x* = -2
  var S = null;

  function E(p, tag, a, txt) {
    var e = document.createElementNS(NS, tag);
    for (var k in a) e.setAttribute(k, a[k]);
    if (txt != null) e.textContent = txt;
    if (p) p.appendChild(e);
    return e;
  }
  function reg(n, from, to) {
    n.setAttribute('data-from', from);
    if (to != null) n.setAttribute('data-to', to);
    S.items.push(n); return n;
  }
  function T(p, x, y, a, txt) {
    var o = { x: x, y: y, 'font-size': 15, fill: 'currentColor' };
    for (var k in (a || {})) o[k] = a[k];
    return E(p, 'text', o, txt);
  }

  function mount(el, opts) {
    S = { items: [], reduced: !!(opts && opts.reduced) };
    el.innerHTML = '';
    var svg = E(null, 'svg', { viewBox: '0 0 360 416', width: '100%', role: 'img',
      'aria-label': 'Độ lệch của u_n so với x* nhân 3 mỗi bước' });
    svg.style.color = 'var(--c-text, currentColor)';
    S.svg = svg;
    E(svg, 'style', {}, '.is-hl{stroke-width:4px!important;font-weight:700}');

    var BASE = 250, bx = function (n) { return 40 + n * 62; };
    var hgt = function (d) { return (Math.log(d) / Math.log(3) - 0.26) * 38; };
    var u = [], d = [];
    for (var n = 0, x = U0; n <= 4; n++, x = R * x + B) { u.push(x); d.push(x - XS); }

    // dãy u_n (đề cho)
    T(svg, 4, 292, { 'font-weight': 700 }, 'u');
    T(svg, 4, 314, { 'data-sym': 'n' }, 'n');
    u.forEach(function (v, n) {
      T(svg, bx(n) + 20, 292, { 'text-anchor': 'middle' }, v);
      T(svg, bx(n) + 20, 314, { 'text-anchor': 'middle', 'data-sym': 'n' }, n);
    });

    // x*
    reg(E(svg, 'line', { x1: 36, y1: BASE, x2: 350, y2: BASE, stroke: 'var(--c-xs)', 'stroke-width': 3, 'data-sym': 'xs' }), 1);
    reg(T(svg, 36, 270, { fill: 'var(--c-xs)', 'font-weight': 700, 'data-sym': 'xs' }, 'đáy cột = x* = −2'), 1);

    // cột độ lệch d_n
    d.forEach(function (dv, n) {
      var h = hgt(dv);
      reg(E(svg, 'rect', { x: bx(n), y: BASE - h, width: 40, height: h, fill: 'var(--c-xs)', 'fill-opacity': .5, 'data-sym': 'xs' }), n === 0 ? 2 : 3);
      reg(T(svg, bx(n) + 20, BASE - h - 6, { 'text-anchor': 'middle', 'font-weight': 700 }, dv), n === 0 ? 2 : 3);
      if (n < 4) {
        var x1 = bx(n) + 20, x2 = bx(n + 1) + 20, y1 = BASE - h - 26, y2 = BASE - hgt(d[n + 1]) - 26;
        reg(E(svg, 'path', { d: 'M' + x1 + ',' + y1 + ' Q' + ((x1 + x2) / 2) + ',' + (y1 - 22) + ' ' + (x2 - 4) + ',' + (y2 - 2),
          fill: 'none', stroke: 'var(--c-r)', 'stroke-width': 2.5, 'data-sym': 'r' }), 3);
        reg(T(svg, (x1 + x2) / 2 + 2, y1 - 20, { 'text-anchor': 'middle', fill: 'var(--c-r)', 'font-weight': 700, 'data-sym': 'r' }, '×3'), 3);
      }
    });
    reg(T(svg, 36, 20, { 'data-sym': 'a0' }, 'd₀ = u₀ − x* = 2 + 2 = 4'), 2);
    // công thức
    reg(T(svg, 36, 44, { 'font-weight': 700 }, 'uₙ = −2 + 4·3ⁿ'), 4);
    reg(T(svg, 36, 66, {}, 'n = 100: u = 4·3¹⁰⁰ − 2'), 4);

    // thử đáp án
    var rows = [['A', '2·3ⁿ − 2', 'u₀ = 0', 0], ['B', '4·3ⁿ − 4', 'u₀ = 0', 0], ['D', '4·3ⁿ − 2', 'u₀ = 2, u₁ = 10', 1]];
    rows.forEach(function (r, i) {
      var y = 350 + i * 24, c = r[3] ? 'var(--c-ok)' : 'var(--c-bad)';
      reg(T(svg, 4, y, { 'font-weight': 700 }, r[0]), 5);
      reg(T(svg, 26, y, {}, r[1]), 5);
      reg(T(svg, 130, y, { fill: c }, r[2] + (r[3] ? '  ✓' : '  ✗')), 5);
    });
    reg(T(svg, 4, 336, { 'font-weight': 700 }, 'Thử n = 0 và n = 1 (u₁ = 10)'), 5);

    el.appendChild(svg);
    S.items.forEach(function (n) {
      n.style.transition = S.reduced ? 'none' : 'opacity .4s ease-out';
    });
    step(0);
  }

  function step(i) {
    if (!S) return;
    S.items.forEach(function (n) {
      var f = +n.getAttribute('data-from');
      var t = n.hasAttribute('data-to') ? +n.getAttribute('data-to') : 1e9;
      n.style.opacity = i >= f && i <= t ? 1 : 0;
    });
  }

  function hl(sym, on) {
    if (!S) return;
    S.svg.querySelectorAll('[data-sym="' + sym + '"]').forEach(function (n) { n.classList.toggle('is-hl', !!on); });
  }

  // bẫy: u_1 theo từng công thức sai so với u_1 thật = 10
  var TRAPS = [
    { t: 'Bỏ b: uₙ = 2·3ⁿ', sai: 6, dung: 10, sl: 'u₁ = 6', dl: 'u₁ = 10' },
    { t: 'x* sai dấu: +2', sai: 2, dung: 10, sl: 'u₁ = 2', dl: 'u₁ = 10' },
    { t: 'Nhân u₀ thay vì u₀ − x*', sai: 4, dung: 10, sl: 'u₁ = 4', dl: 'u₁ = 10' }
  ];
  function trap(el, k) {
    var D = TRAPS[k % TRAPS.length];
    el.innerHTML = '';
    var svg = E(null, 'svg', { viewBox: '0 0 360 150', width: '100%', role: 'img', 'aria-label': D.t });
    svg.style.color = 'var(--c-text, currentColor)';
    T(svg, 4, 18, { 'font-weight': 700 }, D.t);
    [['sai', D.sai, D.sl, 'var(--c-bad)', 36], ['dung', D.dung, D.dl, 'var(--c-ok)', 92]].forEach(function (c) {
      T(svg, 4, c[4] + 12, {}, c[2]);
      E(svg, 'rect', { x: 4, y: c[4] + 18, width: Math.max(3, c[1] * 22), height: 22, rx: 3, fill: c[3] });
    });
    el.appendChild(svg);
  }

  return { mount: mount, step: step, hl: hl, trap: trap };
})();
