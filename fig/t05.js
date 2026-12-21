/* t05: Hệ 2 trạng thái (Markov). Ví dụ chạy: VNA giữ 80%, VietJet giữ 60% (HK231 câu 17). */
window.FIG = window.FIG || {};
window.FIG.t05 = (function () {
  var NS = 'http://www.w3.org/2000/svg';
  var A = 0.8, C = 0.6;                       // tỷ lệ ở lại của VNA, VJ
  var RR = A + C - 1, BB = 1 - C;             // v' = RR v + BB
  var VS = BB / (1 - RR);                     // 2/3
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

  function mount(el, opts) {
    S = { items: [], reduced: !!(opts && opts.reduced) };
    el.innerHTML = '';
    var svg = E(null, 'svg', { viewBox: '0 0 360 444', width: '100%', role: 'img',
      'aria-label': 'Hai hãng bay: khách đổi hãng mỗi tuần, tỷ lệ dài hạn' });
    svg.style.color = 'var(--c-text, currentColor)';
    S.svg = svg;
    E(svg, 'style', {}, '.is-hl{stroke-width:4px!important;font-weight:700}');
    var mk = E(E(svg, 'defs', {}), 'marker', { id: 't05ar', viewBox: '0 0 10 10', refX: 8, refY: 5,
      markerWidth: 7, markerHeight: 7, orient: 'auto-start-reverse' });
    E(mk, 'path', { d: 'M0,0 L10,5 L0,10 z', fill: 'currentColor' });

    // --- hai nút + mũi tên
    [[100, 'VNA'], [260, 'VJ']].forEach(function (n) {
      E(svg, 'circle', { cx: n[0], cy: 100, r: 30, fill: 'none', stroke: 'var(--c-q)', 'stroke-width': 3, 'data-sym': 'q' });
      T(svg, n[0], 106, { 'text-anchor': 'middle', 'font-weight': 700 }, n[1]);
    });
    E(svg, 'path', { d: 'M84,73 C70,28 130,28 116,73', fill: 'none', stroke: 'currentColor', 'stroke-width': 2.5, 'marker-end': 'url(#t05ar)' });
    T(svg, 100, 28, { 'text-anchor': 'middle' }, 'giữ 80%');
    E(svg, 'path', { d: 'M244,73 C230,28 290,28 276,73', fill: 'none', stroke: 'currentColor', 'stroke-width': 2.5, 'marker-end': 'url(#t05ar)' });
    T(svg, 260, 28, { 'text-anchor': 'middle' }, 'giữ 60%');
    E(svg, 'line', { x1: 134, y1: 90, x2: 224, y2: 90, stroke: 'currentColor', 'stroke-width': 2.5, 'marker-end': 'url(#t05ar)' });
    T(svg, 180, 80, { 'text-anchor': 'middle' }, '20%');
    E(svg, 'line', { x1: 226, y1: 112, x2: 136, y2: 112, stroke: 'var(--c-b)', 'stroke-width': 2.5, 'marker-end': 'url(#t05ar)', 'data-sym': 'b' });
    T(svg, 180, 134, { 'text-anchor': 'middle', 'data-sym': 'b' }, '40%');
    // người đổi hãng (di chuyển thật)
    var tk = function (x, y, dx, sym) {
      var c = reg(E(svg, 'circle', { cx: x, cy: y, r: 5, fill: sym === 'b' ? 'var(--c-b)' : 'var(--c-q)', 'data-sym': sym }), 1);
      c.setAttribute('data-mv', dx + ',0'); return c;
    };
    tk(140, 90, 76, 'q'); tk(150, 90, 66, 'q');
    tk(220, 112, -76, 'b'); tk(210, 112, -66, 'b'); tk(200, 112, -56, 'b');
    reg(T(svg, 100, 160, { 'text-anchor': 'middle' }, '80% + 20% = 100%'), 1);
    reg(T(svg, 260, 160, { 'text-anchor': 'middle' }, '60% + 40% = 100%'), 1);

    // --- ma trận: cột = hãng đi
    var br = function (x, y1, y2, side) {
      var s = side === 'l' ? 5 : -5;
      reg(E(svg, 'path', { d: 'M' + (x + s) + ',' + y1 + ' L' + x + ',' + y1 + ' L' + x + ',' + y2 + ' L' + (x + s) + ',' + y2,
        fill: 'none', stroke: 'currentColor', 'stroke-width': 2 }), 2);
    };
    reg(T(svg, 28, 200, { 'text-anchor': 'middle' }, "v′"), 2);
    reg(T(svg, 28, 224, { 'text-anchor': 'middle' }, "w′"), 2);
    br(12, 184, 232, 'l'); br(44, 184, 232, 'r');
    reg(T(svg, 62, 212, { 'text-anchor': 'middle' }, '='), 2);
    br(80, 184, 232, 'l'); br(186, 184, 232, 'r');
    reg(T(svg, 110, 200, { 'text-anchor': 'middle' }, '0,8'), 2);
    reg(T(svg, 110, 224, { 'text-anchor': 'middle' }, '0,2'), 2);
    reg(T(svg, 158, 200, { 'text-anchor': 'middle' }, '0,4'), 2);
    reg(T(svg, 158, 224, { 'text-anchor': 'middle' }, '0,6'), 2);
    br(200, 184, 232, 'l'); br(232, 184, 232, 'r');
    reg(T(svg, 216, 200, { 'text-anchor': 'middle' }, 'v'), 2);
    reg(T(svg, 216, 224, { 'text-anchor': 'middle' }, 'w'), 2);
    [110, 158].forEach(function (x) {
      reg(E(svg, 'rect', { x: x - 20, y: 183, width: 40, height: 50, rx: 6, fill: 'none', stroke: 'var(--c-ok)',
        'stroke-width': 2, 'stroke-dasharray': '4 3' }), 2);
      reg(T(svg, x, 252, { 'text-anchor': 'middle', fill: 'var(--c-ok)' }, 'Σ = 1'), 2);
    });
    reg(T(svg, 244, 200, { 'font-weight': 700 }, 'mỗi cột'), 2);
    reg(T(svg, 244, 222, {}, 'là một hãng đi'), 2);

    // --- rút về một chiều
    reg(T(svg, 12, 282, {}, "v′ = 0,8v + 0,4(1 − v)    (vì w = 1 − v)"), 3);
    var t2 = reg(T(svg, 12, 306, {}, "v′ = "), 3);
    E(t2, 'tspan', { fill: 'var(--c-r)', 'font-weight': 700, 'data-sym': 'r' }, '0,4');
    E(t2, 'tspan', {}, ' v + ');
    E(t2, 'tspan', { fill: 'var(--c-b)', 'font-weight': 700, 'data-sym': 'b' }, '0,4');

    // --- dãy v_n hội tụ về v*
    var px = function (n) { return 34 + n * 52; }, py = function (v) { return 424 - v * 96; };
    reg(E(svg, 'line', { x1: 30, y1: 424, x2: 350, y2: 424, stroke: 'currentColor', 'stroke-opacity': .5 }), 4);
    reg(E(svg, 'line', { x1: 30, y1: 326, x2: 30, y2: 424, stroke: 'currentColor', 'stroke-opacity': .5 }), 4);
    reg(T(svg, 26, 330, { 'text-anchor': 'end' }, '1'), 4);
    reg(T(svg, 26, 428, { 'text-anchor': 'end' }, '0'), 4);
    reg(E(svg, 'line', { x1: 30, y1: py(VS), x2: 350, y2: py(VS), stroke: 'var(--c-xs)', 'stroke-width': 2.5,
      'stroke-dasharray': '7 4', 'data-sym': 'xs' }), 4);
    reg(T(svg, 346, py(VS) - 6, { 'text-anchor': 'end', fill: 'var(--c-xs)', 'font-weight': 700, 'data-sym': 'xs' },
      'v* = 2/3 ≈ ' + vn(VS * 100, 2) + '%'), 4);
    var v = 0.2, pts = [];
    for (var n = 0; n <= 6; n++) { pts.push(v); v = RR * v + BB; }
    pts.forEach(function (val, n) {
      reg(E(svg, 'line', { x1: px(n), y1: py(val), x2: px(n), y2: py(VS), stroke: 'var(--c-r)', 'stroke-width': 3,
        'data-sym': 'r' }), 5);
      reg(E(svg, 'circle', { cx: px(n), cy: py(val), r: 5, fill: 'var(--c-q)', 'data-sym': 'q' }), 5);
      reg(T(svg, px(n), 441, { 'text-anchor': 'middle', 'data-sym': 'n' }, n), 5);
    });
    reg(T(svg, 346, 441, { 'text-anchor': 'end', 'data-sym': 'n' }, 'tuần n'), 5);
    reg(T(svg, 176, 346, { 'font-weight': 700, fill: 'var(--c-r)' }, 'độ lệch × 0,4 mỗi tuần'), 5);

    el.appendChild(svg);
    S.items.forEach(function (n) {
      n.style.transition = S.reduced ? 'none' : 'opacity .4s ease-out, transform .55s ease-out';
    });
    step(0);
  }

  function step(i) {
    if (!S) return;
    S.items.forEach(function (n) {
      var f = +n.getAttribute('data-from');
      var t = n.hasAttribute('data-to') ? +n.getAttribute('data-to') : 1e9;
      var on = i >= f && i <= t;
      n.style.opacity = on ? 1 : 0;
      var mv = n.getAttribute('data-mv');
      if (mv) { var p = mv.split(','); n.style.transform = on ? 'translate(' + p[0] + 'px,' + p[1] + 'px)' : 'none'; }
    });
  }

  function hl(sym, on) {
    if (!S) return;
    S.svg.querySelectorAll('[data-sym="' + sym + '"]').forEach(function (n) { n.classList.toggle('is-hl', !!on); });
  }

  var TRAPS = [
    { t: 'Hồi phục 25% ≠ ở lại 25%', sai: 21.05, dung: 44.44, sl: 'I′ = 0,25I + 0,2H', dl: 'I′ = 0,75I + 0,2H' },
    { t: 'Cộng hàng thay vì cột', sai: 50.00, dung: 66.67, sl: 'tổng hàng = 1', dl: 'tổng cột = 1' },
    { t: 'Đảo tử số', sai: 33.33, dung: 66.67, sl: 'ra / (vào + ra)', dl: 'vào / (vào + ra)' }
  ];
  function trap(el, k) {
    var D = TRAPS[k % TRAPS.length];
    el.innerHTML = '';
    var svg = E(null, 'svg', { viewBox: '0 0 360 150', width: '100%', role: 'img', 'aria-label': D.t });
    svg.style.color = 'var(--c-text, currentColor)';
    T(svg, 4, 18, { 'font-weight': 700 }, D.t);
    [['sai', D.sai, D.sl, 'var(--c-bad)', 36], ['dung', D.dung, D.dl, 'var(--c-ok)', 92]].forEach(function (c) {
      T(svg, 4, c[4] + 12, {}, c[2]);
      var w = c[1] / 100 * 220;
      E(svg, 'rect', { x: 4, y: c[4] + 18, width: w, height: 22, rx: 3, fill: c[3] });
      T(svg, 4 + w + 6, c[4] + 35, {}, vn(c[1], 2) + '%');
    });
    el.appendChild(svg);
  }

  return { mount: mount, step: step, hl: hl, trap: trap };
})();
