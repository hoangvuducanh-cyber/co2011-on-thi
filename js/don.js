/* Vẽ khung đòn (như trong sổ tay PDF) vào phần đáp án.
   DON.co(qid), DON.ve(q, x): x là câu đã xáo; DON.kinh(tid): kiến thức kinh điển của dạng */
(function () {
  var R = RENDER;
  function tach(x) { var o = [''], mo = 0; for (var z = 0; z < x.length; z++) { if (x[z] === '$' || x[z] === '`') mo ^= 1; if (x[z] === '|' && !mo) o.push(''); else o[o.length - 1] += x[z]; } return o; }
  function r(s) {
    return R.rich(String(s == null ? '' : s).replace(/`([^`]+)`/g, '⟦$1⟧').replace(/([Dd]ạng )?\[\[(\d+)\]\]/g, 'dạng $2').replace(/\[\[([^\]]+)\]\]/g, 'câu $1')).replace(/⟦/g, '<code>').replace(/⟧/g, '</code>');
  }
  function ve(q, x) {
    var m = {}, v = DAM[q.qid], h = '<h3>' + r(v[0]) + '</h3>', nh = [];
    // chữ gốc trong sổ -> chữ đang hiện trên màn (đáp án đã xáo): so theo nội dung
    q.lua_chon.map(R.letter).forEach(function (p) { x.op.forEach(function (y) { if (y[1] === p[1]) m[p[0]] = y[0]; }); });
    function d(s) { return s.replace(/‹([A-D])›/g, function (_, c) { return m[c] || c; }); }
    function xa() { if (nh.length) h += '<pre>' + nh.map(R.esc).join('\n') + '</pre>'; nh = []; }
    function chu(s) { return d(s).trim().split(' ').sort().map(function (a) { return '<i>' + a + '</i>'; }).join(''); }
    v.slice(1).forEach(function (l) {
      var k = l[1] === ' ' ? l[0] : '', s = k ? l.slice(2) : l, p;
      if (k === 'n') { nh.push(s); return; } xa();
      if (k === 'x' || k === 'v') { p = tach(s); h += '<p class="' + k + '">' + chu(p[0]) + (p[1] ? '<span>' + r(d(p[1])) + '</span>' : '') + '</p>'; }
      else if (k === 'b') h += CASIO.b(s);
      else if (k === 'k') h += CASIO.k(s);
      else if (k === '?') h += '<div class="sao"><b>Sao biết mà chọn?</b> ' + r(d(s)) + '</div>';
      else if (k === 'c') { p = tach(d(s)); h += '<p class="thl"><b>' + r(p[0]) + '</b><span>' + r(p[1]) + '</span></p>'; }
      else if (k === '@') h += '<h4 class="tdh">' + (v.slice(v.indexOf('@ ')).some(function (z) { return /^[bk] /.test(z); }) ? 'Casio và mẹo' : 'Mẹo') + ' tà đạo</h4>';
      else if (k === '*') h += '<p class="ta-d">' + r(d(s)) + '</p>';
      else h += '<p' + (k === '!' ? ' class="w"' : '') + '>' + r(d(s)) + '</p>';
    }); xa();
    return '<div class="dm">' + h + '</div>';
  }
  function kinh(tid) {
    var g = { '+': [], '≡': [], '≢': [], '%': [] }, dau = '', h, t = function (x) { return '<td class="m">' + r('$' + x + '$') + '</td>'; };
    if (!KINH[tid]) return '';
    KINH[tid].forEach(function (l) { if (l[0] === '=') dau = l.slice(2); else g[l[0]].push(tach(l.slice(2))); });
    function bang(ten, L, f) { return L.length ? (ten ? '<h4>' + ten + '</h4>' : '') + '<table>' + L.map(function (x) { return '<tr>' + f(x) + '</tr>'; }).join('') + '</table>' : ''; }
    h = '<p class="dn">' + r(dau) + '</p>' + bang('', g['+'], function (x) { return '<th>' + r(x[0]) + '</th><td>' + r(x[1]) + '</td>'; }) +
      bang('Hai cái này là MỘT', g['≡'], function (x) { return t(x[0]) + '<td class="d">=</td>' + t(x[1]) + '<td>' + r(x[2]) + '</td>'; }) +
      bang('Trông giống mà KHÁC', g['≢'], function (x) { return t(x[0]) + '<td class="d do">≠</td>' + t(x[1]) + '<td>' + (x[2] === 'ε' ? 'rỗng' : r('`' + x[2] + '`')) + ': ' + r(x[3]) + '</td>'; }) +
      bang('Nghe câu này, viết liền', g['%'], function (x) { return '<th>' + r(x[0]) + '</th>' + t(x[1]); });
    return '<details class="ki"><summary>Cúp học thì đọc: kiến thức kinh điển của dạng này</summary><div class="ki-t">' + h + '</div></details>';
  }
  function may(tid, qid) { // dòng nào câu này đã có ở trên thì thôi
    var co = DAM[qid] || [];
    if (!MAY[tid]) return '';
    return '<details class="ki bm" open><summary>Bấm máy và mẹo tà đạo của dạng này</summary><div class="ki-t">' + MAY[tid].filter(function (l) { return co.indexOf(l) < 0; }).map(function (l) {
      var x = l.slice(2), p;
      if (l[0] === '=') return '<p class="dn">' + r(x) + '</p>';
      if (l[0] === 'k') return CASIO.k(x);
      if (l[0] === 'b') return CASIO.b(x);
      if (l[0] === 'm') { p = x.split('|'); return '<p class="mau"><code>' + CASIO.phim(p[0]) + '</code><span>' + r(p[1]) + '</span></p>'; }
      return '<p class="ta-d">' + r(x) + '</p>';
    }).join('') + '</div></details>';
  }
  function volong(tid) {
    var so = +tid.slice(1); if (!VOLONG.co(so)) return '';
    return '<details class="ki" open><summary>Quên sạch rồi? Coi hình này</summary><div class="ki-t">' + VOLONG.ve(so, function (s) { return r(s.replace(/\*\*([^*]+)\*\*/g, '⟪$1⟫')).replace(/⟪/g, '<b>').replace(/⟫/g, '</b>'); }).join('') + '</div></details>';
  }
  function vt() { // bảng phải thuộc của mục Võ Tiến
    var h = '', mo = 0;
    VTB.forEach(function (l) {
      if (l[0] === '#') { h += (mo ? '</table></section>' : '') + '<section class="card ki vtb"><h2 class="muc">' + l.slice(1) + '</h2><table>'; mo = 1; return; }
      var m = /^(.*)\|(VT[\d VT]+)$/.exec(l), x = tach(m[1]);
      h += '<tr><th>' + r(x[0]) + '</th><td>' + r(x[1]) + '<span class="vtb-c">' + m[2].split(' ').map(function (c) { return '<a href="#vt/cau/' + c.slice(2) + '">' + c + '</a>'; }).join('') + '</span></td></tr>';
    });
    return h + '</table></section>';
  }
  window.DON = { vt: vt, volong: volong, may: may, co: function (id) { return !!DAM[id]; }, ve: ve, kinh: kinh };
})();
