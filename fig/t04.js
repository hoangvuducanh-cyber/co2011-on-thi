/* t04: Lãi kép, gửi/rút định kỳ. Ví dụ chạy: gửi 100$ ĐẦU mỗi tháng, r = 1,01, 12 tháng.
   Hình chứng minh nghiệm đóng: mỗi cột = a_n - x* (đáy cột là x*), mỗi kỳ cột cao gấp r lần. */
window.FIG = window.FIG || {};
window.FIG.t04 = (function () {
  var NS = 'http://www.w3.org/2000/svg';
  var R = 1.01, XS = -10100, N = 12;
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
  function a(n) { return XS + Math.pow(R, n) * (0 - XS); }   // a_n = x* + r^n (a_0 - x*)

  function mount(el, opts) {
    S = { items: [], reduced: !!(opts && opts.reduced) };
    el.innerHTML = '';
    var svg = E(null, 'svg', { viewBox: '0 0 360 444', width: '100%', role: 'img',
      'aria-label': 'Gửi 100 đô đầu mỗi tháng: độ lệch so với điểm cân bằng nhân r mỗi tháng' });
    svg.style.color = 'var(--c-text, currentColor)';
    S.svg = svg;
    E(svg, 'style', {}, '.is-hl{stroke-width:4px!important;font-weight:700}');

    // --- dòng thời gian
    var X = function (k) { return 22 + k * 27; };
    E(svg, 'line', { x1: 22, y1: 60, x2: 346, y2: 60, stroke: 'currentColor', 'stroke-opacity': .5 });
    for (var k = 0; k <= N; k++) {
      E(svg, 'line', { x1: X(k), y1: 56, x2: X(k), y2: 64, stroke: 'currentColor', 'stroke-opacity': .6 });
      if (k < N) {
        // mũi tên gửi đầu mỗi tháng
        var g = E(svg, 'g', { 'data-sym': 'b', stroke: 'var(--c-b)', fill: 'var(--c-b)', 'stroke-width': 2.5 });
        E(g, 'line', { x1: X(k), y1: 22, x2: X(k), y2: 50 });
        E(g, 'polygon', { points: (X(k) - 5) + ',48 ' + (X(k) + 5) + ',48 ' + X(k) + ',57', stroke: 'none' });
        // cung nhân r trong tháng k
        reg(E(svg, 'path', { d: 'M' + (X(k) + 3) + ',66 Q' + (X(k) + 13.5) + ',80 ' + (X(k + 1) - 3) + ',66',
          fill: 'none', stroke: 'var(--c-r)', 'stroke-width': 2, 'data-sym': 'r' }), 1);
      }
    }
    T(svg, X(0), 15, { 'text-anchor': 'start', 'data-sym': 'b' }, 'gửi 100$ đầu mỗi tháng');
    [0, 6, 12].forEach(function (k) { T(svg, X(k), 100, { 'text-anchor': 'middle', 'data-sym': 'n' }, k); });
    T(svg, 346, 100, { 'text-anchor': 'end', 'data-sym': 'n' }, 'tháng n');
    reg(T(svg, 184, 123, { 'text-anchor': 'middle', 'data-sym': 'r', 'font-weight': 700 }, 'mỗi tháng nhân r = 1,01'), 1);

    // --- ba ô: 0 + 100, x 1,01, = 101
    [[10, 96, '0 + 100', 'b'], [133, 96, '× 1,01', 'r'], [256, 96, '= 101 = b', 'b']].forEach(function (c, i) {
      reg(E(svg, 'rect', { x: c[0], y: 134, width: c[1], height: 28, rx: 6, fill: 'none',
        stroke: 'var(--c-' + c[3] + ')', 'stroke-width': 2, 'data-sym': c[3] }), 2);
      reg(T(svg, c[0] + c[1] / 2, 154, { 'text-anchor': 'middle' }, c[2]), 2);
      if (i < 2) reg(T(svg, c[0] + c[1] + 13, 154, { 'text-anchor': 'middle' }, '→'), 2);
    });

    // --- cột độ lệch d_n = a_n - x*
    var base = 410, sc = 150 / 10100, bx = function (n) { return 40 + n * 24; };
    var lvl = base - 10100 * sc;                       // mức a = 0$
    reg(E(svg, 'line', { x1: 36, y1: base, x2: 350, y2: base, stroke: 'var(--c-xs)', 'stroke-width': 2.5,
      'data-sym': 'xs' }), 3);
    reg(T(svg, 40, 442, { 'data-sym': 'xs', 'font-weight': 700 }, 'đáy cột = x* = −10100'), 3);
    reg(E(svg, 'line', { x1: 36, y1: lvl, x2: 350, y2: lvl, stroke: 'currentColor', 'stroke-dasharray': '5 4',
      'stroke-opacity': .7, 'data-sym': 'a0' }), 3);
    reg(T(svg, 32, lvl + 5, { 'text-anchor': 'end', 'data-sym': 'a0' }, '0$'), 3);
    for (var n = 0; n <= N; n++) {
      var d = a(n) - XS, h = d * sc;
      var col = E(svg, 'rect', { x: bx(n), y: base - h, width: 18, height: h, fill: 'var(--c-xs)',
        'fill-opacity': .55, 'data-sym': 'xs' });
      reg(col, n === 0 ? 3 : 4);
      // phần cột vượt mức 0$ = số tiền thật a_n
      var cap = a(n) * sc;
      if (cap > 0.3) reg(E(svg, 'rect', { x: bx(n), y: lvl - cap, width: 18, height: cap, fill: 'var(--c-b)',
        'data-sym': 'b' }), 5);
    }
    reg(T(svg, 40, lvl - 10, { "data-sym": "xs" }, "d₀ = 10100"), 3);
    reg(T(svg, 184, 212, { 'text-anchor': 'middle', 'data-sym': 'r', 'font-weight': 700 },
      'cột sau = cột trước × 1,01'), 4);
    reg(T(svg, 346, lvl - 28, { 'text-anchor': 'end', 'data-sym': 'b', 'font-weight': 700 },
      'a₁₂ = ' + vn(a(12), 2)), 5);
    [0, 6, 12].forEach(function (n) { T(svg, bx(n) + 9, 428, { 'text-anchor': 'middle', 'data-sym': 'n' }, n); });
    reg(T(svg, 346, 428, { 'text-anchor': 'end', 'data-sym': 'n' }, 'tháng n'), 4);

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

  // bẫy k: hai thanh ngang, sai | đúng (số lấy từ phần bẫy trong JSON)
  var TRAPS = [
    { t: 'Đầu kỳ hay cuối kỳ', sai: 1268.25, dung: 1280.93, min: 1200, sl: 'cuối kỳ (b = 100)', dl: 'đầu kỳ (b = 101)' },
    { t: 'Quên chia lãi năm cho 12', sai: 2702.91, dung: 1280.93, min: 0, sl: 'r = 1,12', dl: 'r = 1,01' },
    { t: 'Số kỳ khi rút 20 năm', sai: 18045.55, dung: 90819.42, min: 0, sl: 'n = 20', dl: 'n = 240' },
    { t: 'Lợi nhuận "đến hết 2025"', sai: 258.09, dung: 79.11, min: 0, sl: 'chỉ năm 2025', dl: 'cộng dồn 6 năm' }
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
      var w = Math.max(4, (c[1] - D.min) / (hi - D.min) * 150);
      E(svg, 'rect', { x: 4, y: c[4] + 18, width: w, height: 22, rx: 3, fill: c[3] });
      T(svg, 4 + w + 6, c[4] + 35, {}, vn(c[1], 2));
    });
    if (D.min) T(svg, 356, 18, { 'text-anchor': 'end' }, 'trục từ ' + D.min);
    el.appendChild(svg);
  }

  return { mount: mount, step: step, hl: hl, trap: trap };
})();
