/* Vẽ dòng bấm máy Casio. Web và sổ tay PDF dùng chung.
   CASIO.phim(s): biểu thức -> dễ đọc; CASIO.b(s): "gõ = ra"; CASIO.k(s): dãy lặp (L), ANS (A), CALC (C) */
(function () {
  function ham(s) { // S(e;a;b) tổng, I(e;a;b) tích phân, D(e;a) đạo hàm
    var m = /([SID])\(/.exec(s), i, n = 1, p; if (!m) return s;
    for (i = m.index + 2; n; i++) { if (s[i] === '(') n++; else if (s[i] === ')') n--; if (i > s.length) return s; }
    p = s.slice(m.index + 2, i - 1).split(';');
    return s.slice(0, m.index) + (m[1] === 'D' ? 'd/dx(' + p[0] + ')<sub>x=' + p[1] + '</sub>' : (m[1] === 'S' ? 'Σ' : '∫') + '<sub>' + (m[1] === 'S' ? 'x=' : '') + p[1] + '</sub><sup>' + p[2] + '</sup>(' + p[0] + ')' + (m[1] === 'I' ? 'dx' : '')) + ham(s.slice(i));
  }
  function phim(s) {
    return ham(s.replace(/abs\(([^()]*)\)/g, '|$1|').replace(/\*/g, '×').replace(/\//g, '÷').replace(/sqrt\(/g, '√(').replace(/√\((\d[\d.]*|x)\)/g, '√$1').replace(/pi/g, 'π').replace(/\^\(([^()]*(?:\([^()]*\))?[^()]*)\)/g, '<sup>$1</sup>').replace(/\^(-?[\d.xX]+)/g, '<sup>$1</sup>').replace(/(\d)\.(\d)/g, '$1,$2').replace(/-/g, '−'));
  }
  function b(s) { var p = s.split(' = '); return '<p class="b"><u>' + phim(p[0]) + '</u><s>' + phim(p[1]) + '</s></p>'; }
  function nut(s) { return '<kbd>' + s + '</kbd>'; }
  function k(s) {
    var p = s.slice(2).split(' @ '), v = p[2].split(' '), h, c;
    if (s[0] === 'A') return '<div class="cs"><div>' + nut(phim(p[0])) + nut('=') + '</div><code>' + phim(p[1]) + '</code><div>' + v.slice(0, 3).map(function () { return nut('='); }).join('') + '<span>' + v.map(phim).join(' → ') + '</span></div></div>';
    if (s[0] === 'C') { c = p[1].split(' '); return '<div class="cs"><code>' + phim(p[0]) + '</code><div>' + nut('CALC') + c.slice(1).map(function (x, i) { return '<span>' + c[0] + '=' + phim(x) + ' ra <b>' + phim(v[i]) + '</b></span>'; }).join('') + '</div></div>'; }
    c = p[0].split(':'); h = c.length; var o = 1 + c.map(function (x) { return x[0]; }).indexOf(v[0]);
    return '<div class="cs"><code>' + c.map(phim).join(' : ') + '</code><div>' + nut('CALC') + p[1].split(' ').map(function (x) { return nut(phim(x)); }).join('') + '<span>máy hỏi chữ khác thì bấm =</span></div><div>' + nut('=') + '<span>' + h + ' lần là một vòng. Ngó số thứ ' + o + ' (' + v[0] + '): <b>' + v.slice(1).map(phim).join(' → ') + '</b></span></div></div>';
  }
  window.CASIO = { phim: phim, b: b, k: k };
})();
