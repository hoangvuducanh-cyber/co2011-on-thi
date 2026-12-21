/* t12: Trả góp. Ví dụ chạy: vay 500$, 24%/năm gộp tháng (r = 1,02), trả đều 18 tháng. */
window.FIG = window.FIG || {};
window.FIG.t12 = (function () {
  var NS = 'http://www.w3.org/2000/svg';
  var R = 1.02, P0 = 500, N = 18;
  var P = P0 * (R - 1) / (1 - Math.pow(R, -N));       // 33,351...
  var XS = P / (R - 1);                               // 50p
  var S = null;

  function E(p, tag, a, txt) {
    var e = document.createElementNS(NS, tag);
    for (var k in a) e.setAttribute(k, a[k]);
    if (txt != null) e.textContent = txt;
    if (p) p.appendChild(e);
    return e;
  }
  function vn(x, d) { return x.toFixed(d).replace('.', ','); }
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
  function bal(n) { return XS - Math.pow(R, n) * (XS - P0); }   // a_n = x* - r^n (x* - a_0)

  function mount(el, opts) {
    S = { items: [], reduced: !!(opts && opts.reduced) };
    el.innerHTML = '';
    var svg = E(null, 'svg', { viewBox: '0 0 360 420', width: '100%', role: 'img',
      'aria-label': 'Nợ giảm dần về 0 sau 18 tháng; khoảng cách tới x* nhân 1,02 mỗi tháng' });
    svg.style.color = 'var(--c-text, currentColor)';
    S.svg = svg;
    E(svg, 'style', {}, '.is-hl{stroke-width:4px!important;font-weight:700}');

    var BASE = 190, sc = 137 / XS, bx = function (n) { return 38 + n * 16.5; };
    E(svg, 'line', { x1: 34, y1: BASE, x2: 350, y2: BASE, stroke: 'currentColor', 'stroke-opacity': .5 });
    [0, 6, 12, 18].forEach(function (n) { T(svg, bx(n) + 6, 212, { 'text-anchor': 'middle', 'data-sym': 'n' }, n); });
    T(svg, 346, 230, { 'text-anchor': 'end', 'data-sym': 'n' }, 'tháng n');

    // trần x*
    reg(E(svg, 'line', { x1: 34, y1: BASE - XS * sc, x2: 350, y2: BASE - XS * sc, stroke: 'var(--c-xs)', 'stroke-width': 2.5,
      'stroke-dasharray': '7 4', 'data-sym': 'xs' }), 2);
    reg(T(svg, 36, BASE - XS * sc - 7, { fill: 'var(--c-xs)', 'font-weight': 700, 'data-sym': 'xs' }, 'x* = p/(r − 1) = 50p'), 2, 3);
    reg(T(svg, 36, BASE - XS * sc - 7, { fill: 'var(--c-xs)', 'font-weight': 700, 'data-sym': 'xs' }, 'x* = 50p = ' + vn(XS, 2)), 4);

    for (var n = 0; n <= N; n++) {
      var a = bal(n), h = Math.max(a, 0) * sc, from = n <= 3 ? 2 : 3;
      if (n === 0) {
        E(svg, 'rect', { x: bx(0), y: BASE - h, width: 12, height: h, fill: 'var(--c-a0)', 'data-sym': 'a0' });
        reg(E(svg, 'rect', { x: bx(0), y: BASE - XS * sc, width: 12, height: XS * sc - h, fill: 'var(--c-xs)', 'fill-opacity': .3, 'data-sym': 'xs' }), 2);
        T(svg, bx(0) + 6, BASE - h - 6, { 'text-anchor': 'middle', 'data-sym': 'a0' }, '500');
        continue;
      }
      reg(E(svg, 'rect', { x: bx(n), y: BASE - h, width: 12, height: h, fill: 'var(--c-a0)', 'data-sym': 'a0' }), from);
      reg(E(svg, 'rect', { x: bx(n), y: BASE - XS * sc, width: 12, height: XS * sc - h, fill: 'var(--c-xs)', 'fill-opacity': .3, 'data-sym': 'xs' }), from);
    }
    reg(T(svg, 190, 100, { 'text-anchor': 'middle', fill: 'var(--c-r)', 'font-weight': 700, 'data-sym': 'r' }, 'khoảng cách tới x* × 1,02 mỗi tháng'), 2);
    reg(E(svg, 'circle', { cx: bx(18) + 6, cy: BASE, r: 7, fill: 'none', stroke: 'var(--c-ok)', 'stroke-width': 3 }), 3);
    reg(T(svg, 346, 176, { 'text-anchor': 'end', fill: 'var(--c-ok)', 'font-weight': 700 }, 'a₁₈ = 0'), 3);

    // một tháng: 500 -> ×1,02 -> trả p
    var chip = function (x, w, txt, sym, from, to) {
      reg(E(svg, 'rect', { x: x, y: 246, width: w, height: 28, rx: 6, fill: 'none', stroke: 'var(--c-' + sym + ')', 'stroke-width': 2, 'data-sym': sym }), from, to);
      reg(T(svg, x + w / 2, 266, { 'text-anchor': 'middle' }, txt), from, to);
    };
    chip(8, 56, '500', 'a0', 1); reg(T(svg, 84, 266, { 'text-anchor': 'middle', fill: 'var(--c-r)', 'data-sym': 'r' }, '×1,02'), 1);
    chip(104, 56, '510', 'r', 1);
    reg(T(svg, 190, 266, { 'text-anchor': 'middle', fill: 'var(--c-b)', 'data-sym': 'b' }, '− p'), 1, 3);
    reg(T(svg, 190, 266, { 'text-anchor': 'middle', fill: 'var(--c-b)', 'data-sym': 'b' }, '− ' + vn(P, 2)), 4);
    chip(222, 60, 'a₁', 'a0', 1, 3); chip(222, 60, vn(bal(1), 2), 'a0', 4);
    reg(T(svg, 320, 266, { 'text-anchor': 'middle', 'font-size': 15 }, 'tháng 1'), 1);

    // chia khoản trả: lãi | gốc
    var splitRow = function (y, label, interest) {
      var wi = interest / P * 300;
      reg(T(svg, 8, y - 8, { 'font-weight': 700 }, label), 5);
      reg(E(svg, 'rect', { x: 20, y: y, width: wi, height: 26, fill: 'var(--c-bad)', 'data-sym': 'rej' }), 5);
      reg(E(svg, 'rect', { x: 20 + wi, y: y, width: 300 - wi, height: 26, fill: 'var(--c-ok)', 'fill-opacity': .8 }), 5);
      return wi;
    };
    var wi1 = splitRow(318, 'Tháng 1: trả ' + vn(P, 2), 10);
    reg(T(svg, 24, 337, { fill: 'var(--c-bg)', 'font-weight': 700 }, 'lãi 10,00'), 5);
    reg(T(svg, 20 + wi1 + 8, 337, { fill: 'var(--c-bg)', 'font-weight': 700 }, 'gốc ' + vn(P - 10, 2)), 5);
    var int18 = bal(17) * (R - 1) + 0;                     // lãi tháng 18 = 2% của nợ đầu tháng 18
    splitRow(380, 'Tháng 18: trả ' + vn(P, 2), int18);
    reg(T(svg, 20, 412, { fill: 'var(--c-bad)', 'font-weight': 700 }, 'lãi ' + vn(int18, 2)), 5);
    reg(T(svg, 320, 412, { 'text-anchor': 'end', fill: 'var(--c-ok)', 'font-weight': 700 }, 'gốc ' + vn(P - int18, 2)), 5);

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

  var TRAPS = [
    { t: 'Lãi 24% mỗi tháng', sai: 122.55, dung: 33.35, sl: 'r = 1,24', dl: 'r = 1,02' },
    { t: 'Lãi đơn rồi chia đều', sai: 37.78, dung: 33.35, sl: '(500 + 180)/18', dl: 'công thức PV' },
    { t: 'Kỳ cuối: lấy số dư', sai: 39.09, dung: 39.87, sl: 'số dư 39,09', dl: 'thêm lãi 1 tháng' }
  ];
  function trap(el, k) {
    var D = TRAPS[k % TRAPS.length];
    el.innerHTML = '';
    var svg = E(null, 'svg', { viewBox: '0 0 360 150', width: '100%', role: 'img', 'aria-label': D.t });
    svg.style.color = 'var(--c-text, currentColor)';
    T(svg, 4, 18, { 'font-weight': 700 }, D.t);
    var hi = Math.max(D.sai, D.dung);
    [['sai', D.sai, D.sl, 'var(--c-bad)', 36], ['dung', D.dung, D.dl, 'var(--c-ok)', 92]].forEach(function (c) {
      T(svg, 4, c[4] + 12, {}, c[2]);
      var w = c[1] / hi * 200;
      E(svg, 'rect', { x: 4, y: c[4] + 18, width: w, height: 22, rx: 3, fill: c[3] });
      T(svg, 4 + w + 6, c[4] + 35, {}, vn(c[1], 2) + '$');
    });
    el.appendChild(svg);
  }

  return { mount: mount, step: step, hl: hl, trap: trap };
})();
