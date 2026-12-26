/* Máy ra đề số mới. qid = tNN:gK_HAT: cùng qid thì luôn ra đúng câu đó, nên tải lại trang, sổ câu sai, giấy nháp đều dùng được.
   SINH.them(tid, fn, ten, phan): ten = tên kiểu (chữ thường, không LaTeX, ngắn). Một fn ra nhiều kiểu hỏi thì ten là mảng, phan(q) trả số thứ tự trong mảng đó.
   SINH.kieu(tid) -> [{id, ten}] mọi kiểu của dạng; SINH.mot(tid, id) -> qid một câu mới đúng kiểu đó; SINH.kieuCua(qid) -> id kiểu của câu.
   Kiểu mới chỉ được THÊM VÀO CUỐI, đừng chèn giữa hay đổi thứ tự r.i(..) của kiểu cũ: qid người dùng đã lưu phải mở ra đúng câu cũ.
   fn(r) trả { text, so?:{d,sau,gan}, dung, sai:[[giá trị, vì sao sai]..], steps:[[làm, tex, vì sao]..], doc, chot, may?, hinh?, bang?, p }
   p = dữ kiện thô, để soan/kiem_sinh.cjs giải lại bằng cách khác. Trả null = số xấu, bốc lại. */
(function () {
  var T = String.raw, KHO = {}, NHO = {}, NHO_N = 0;

  function xs(hat) { // bốc số ngẫu nhiên theo hạt giống
    var s = (hat * 2654435761) >>> 0;
    function k() { s = (s + 0x6D2B79F5) >>> 0; var t = s; t = Math.imul(t ^ (t >>> 15), t | 1); t ^= t + Math.imul(t ^ (t >>> 7), t | 61); return ((t ^ (t >>> 14)) >>> 0) / 4294967296; }
    var r = {
      k: k, i: function (a, b) { return a + Math.floor(k() * (b - a + 1)); }, c: function (L) { return L[Math.floor(k() * L.length)]; },
      xao: function (L) { L = L.slice(); for (var i = L.length - 1; i > 0; i--) { var j = Math.floor(k() * (i + 1)), t = L[i]; L[i] = L[j]; L[j] = t; } return L; },
      lay: function (L, n) { return r.xao(L).slice(0, n); }
    };
    return r;
  }
  function tron(x, d) { var m = Math.pow(10, d); return Math.round((x + (x < 0 ? -1 : 1) * 1e-10) * m) / m; }
  function f(x, d) { // số để đưa vào công thức: 3{,}5
    var s = tron(x, d === undefined ? 4 : d).toFixed(d === undefined ? 4 : d);
    if (s.indexOf('.') >= 0) s = s.replace(/0+$/, '').replace(/\.$/, '');
    if (s === '-0') s = '0';
    return s.replace('.', '{,}');
  }
  function am(x, d) { return x < 0 ? '(' + f(x, d) + ')' : f(x, d); }
  function cong(x, d) { return (x < 0 ? '-' : '+') + f(Math.abs(x), d); } // "+3" / "-3"
  function he(a, bien, dau) { // hệ số trước biến: 1x -> x, -1x -> -x; dau: có ghi dấu + ở trước
    var s = Math.abs(a) === 1 ? bien : f(Math.abs(a)) + bien;
    return (a < 0 ? '-' : dau ? '+' : '') + s;
  }
  function luy(p, n) { return (p < 0 ? '(' + f(p) + ')' : f(p)) + '^{' + n + '}'; }
  function phanTram(x, d) { return f(x * 100, d === undefined ? 2 : d) + T`\%`; }

  // chữ trong hình và dòng bấm máy không qua KaTeX: 3{,}5 -> 3,5
  function thuong(x) { return typeof x === 'string' ? (x.indexOf('$') < 0 ? x.replace(/\{,\}/g, ',') : x) : Array.isArray(x) ? x.map(thuong) : x && typeof x === 'object' ? Object.keys(x).reduce(function (o, k) { o[k] = thuong(x[k]); return o; }, {}) : x; }
  function rap(tid, k, hat, o, r) {
    var L = [], S = o.so, i;
    function them(v, vi) {
      if (S) {
        if (typeof v !== 'number' || !isFinite(v) || (S.duong !== 0 && v <= 0)) return;
        var kc = Math.max(Math.abs(o.dung) * (S.gan === undefined ? 0.02 : S.gan), Math.pow(10, -S.d) * (S.d ? 2 : 0.9));
        if (L.some(function (z) { return Math.abs(z.v - v) < kc; })) return;
        L.push({ v: v, s: '$' + (S.truoc || '') + f(v, S.d) + '$' + (S.sau || ''), vi: vi });
      } else { if (v === null || v === undefined || L.some(function (z) { return z.s === v; })) return; L.push({ s: v, vi: vi }); }
    }
    them(o.dung);
    for (i = 0; i < o.sai.length && L.length < 4; i++) them(o.sai[i][0], o.sai[i][1]);
    if (L.length < 4) return null;
    var X = r.xao(L), C = 'ABCD', sai = {}, da = '';
    X.forEach(function (z, j) { if (z === L[0]) da = C[j]; else sai[C[j]] = z.vi; });
    var q = {
      qid: tid + ':g' + k + '_' + hat, tid: tid, text: o.text, lua_chon: X.map(function (z, j) { return C[j] + '. ' + z.s; }), dap_an: da, sai: sai, doc_de: o.doc, nhan: 'Số mới', moi: 1,
      steps: o.steps.map(function (s) { return { lam: s[0], tex: s[1] ? '$' + s[1] + '$' : '', vi_sao: s[2] || '' }; }), chot: o.chot, may: thuong(o.may || ''), p: o.p
    };
    if (o.bang) q.bang = o.bang;
    if (o.hinh) q.hinh = thuong(o.hinh);
    return q;
  }
  function lam(tid, k, hat) {
    var fn = KHO[tid] && KHO[tid][k];
    if (!fn) return null;
    for (var t = 0; t < 400; t++) { var r = xs(hat * 397 + t), o = fn(r), q = o && rap(tid, k, hat, o, r); if (q) return q; }
    throw new Error('không ra được câu: ' + tid + ' kiểu ' + k + ' hạt ' + hat);
  }
  function lay(qid) {
    var m = /^(t\d\d):g(\d+)_(\d+)$/.exec(qid || '');
    if (!m) return null;
    if (!NHO[qid]) { if (NHO_N > 400) { NHO = {}; NHO_N = 0; } NHO[qid] = lam(m[1], +m[2], +m[3]); NHO_N++; }
    return NHO[qid];
  }
  function hat() { return 1 + Math.floor(Math.random() * 999999); }

  // Tên của các kiểu trong sinh.js và sinh-au.js, theo đúng thứ tự đăng ký. Mảng con = một máy ra nhiều kiểu hỏi, phần tử cuối là hàm nhận mặt.
  function P1(k) { return function (q) { return q.p[k] ? 1 : 0; }; }
  var TEN = {
    t01: ['Về lâu dài dừng ở số nào', 'Về đích, nhảy qua lại hay chạy xa'],
    t02: ['Lập hệ thức từ % vào và % ra'],
    t03: ['Mô hình nào khớp số liệu nhất', ['Đổi e mũ kt sang r mũ t', 'Đổi r mũ t sang e mũ kt', function (q) { return 'q' in q.p ? 1 : 0; }]],
    t04: [['Gửi đều CUỐI tháng, có bao nhiêu', 'Gửi đều ĐẦU tháng, có bao nhiêu', P1('dau')], 'Gửi sẵn bao nhiêu để rút đều', 'Muốn có F thì nay gửi bao nhiêu'],
    t05: ['Tỉ lệ về lâu dài', 'Sau một, hai kỳ còn bao nhiêu %'],
    t06: ['Cho tốc độ theo t, tính lượng sau'],
    t07: [['Về lâu dài có bao nhiêu con', 'Đông cỡ nào thì tăng nhanh nhất', P1('hoi')], 'Bao lâu thì đạt mốc', 'Cho 2 mốc, tìm tốc độ tăng r'],
    t08: ['Cho 2 mốc, hỏi khi nào đạt', 'Cứ T năm gấp m, hỏi khi gấp q', ['Cho e mũ -kt, bao lâu còn p%', 'Cho chu kỳ bán rã, bao lâu còn p%', function (q) { return /bán rã/.test(q.text) ? 1 : 0; }], 'Hai quần thể, khi nào bằng nhau'],
    t09: ['Bắt theo tỉ lệ: điểm cân bằng', 'Bắt cố định: điểm ổn định', 'Bắt cố định nhiều nhất bao nhiêu'],
    t10: [['Mất p% mỗi bước, r bằng mấy', 'Tăng p% mỗi bước, r bằng mấy', 'Lãi năm gộp theo kỳ, r bằng mấy', function (q) { return q.p.C; }]],
    t11: ['Tính số hạng rất xa bằng công thức'],
    t12: ['Mỗi tháng trả bao nhiêu', 'Bao nhiêu tháng thì hết nợ'],
    t13: ['Cho 2 mốc, hỏi năm thứ n'],
    t14: [['Về lâu dài lớn theo số nào', 'Viết phương trình đặc trưng', P1('kieu')]],
    t15: ['Mỗi chu kỳ đàn nhân mấy lần'],
    t16: [['Về lâu dài y tới đâu', 'Bao lâu thì giảm tới mốc', P1('kieu')]],
    t17: ['Điểm cân bằng có cả hai loài', 'Lúc này thỏ, cáo tăng hay giảm'],
    t18: [['Số người khỏe lúc dịch đạt đỉnh', 'Tiêm ít nhất bao nhiêu %', P1('vx')], 'Đỉnh dịch có bao nhiêu người bệnh'],
    t19: ['Điểm cân bằng nào ổn định'],
    t20: ['NFA nhận chuỗi nào', 'DFA nhận chuỗi nào', 'Đọc xong đứng ở những ô nào'],
    t21: ['Đổi ra DFA có mấy trạng thái', 'Từ một tập, đọc một chữ tới đâu'],
    t22: ['Biểu thức nào đúng với máy'],
    t23: ['DFA nhỏ nhất có mấy trạng thái', 'Hai ô nào gộp được'],
    t24: ['Bơm i lần thì ra chuỗi nào', 'Bơm lên hay bỏ bớt mới phá được'],
    t25: [['Máy tích có mấy trạng thái', 'Máy tích có mấy ô nhận', P1('k')], 'Đếm chuỗi bit không có 11, 00', 'Xếp lịch trực rẻ nhất'],
    t26: ['Nhìn r đoán dãy đi kiểu nào', 'Dãy tiến về số nào'],
    t27: ['Hai nghiệm khác nhau: công thức', 'Nghiệm kép: công thức'],
    t28: ['Về lâu dài mỗi bước nhân mấy lần'],
    t29: [['Mức thuốc ngay SAU liều', 'Mức thuốc ngay TRƯỚC liều', 'Uống bao nhiêu để giữ đúng mức', function (q) { return q.p.kieu; }]],
    t30: [['Khi nào nguội tới mốc', 'Sau từng đó phút thì mấy độ', P1('kieu')]],
    t31: [['Sau t phút còn mấy kg muối', 'Khi nào đủ lượng muối', P1('hoi')]],
    t32: ['Đi hai bước Euler ra số nào'],
    t33: ['Bắt đầu ở đây thì đi về đâu', 'Điểm cân bằng nào ổn định'],
    t34: ['Điểm cân bằng có cả hai loài', 'Về lâu dài loài nào thắng'],
    t35: ['Ai thắng, còn bao nhiêu người'],
    t36: [['Chứa chuỗi con', 'KHÔNG chứa chuỗi con', 'Kết thúc bằng', 'Bắt đầu bằng', 'Số chữ a chia hết cho m', 'Hai điều kiện chia hết cùng lúc', 'Đúng m chữ, ít nhất m chữ', 'Chữ thứ m tính từ cuối', 'Số nhị phân chia hết cho m', function (q) { return [0, 1, 2, 3, 4, 5, 5, 6, 7, 8][q.p.t]; }]],
    t37: ['Văn phạm sinh ra chuỗi nào', 'Văn phạm sinh ra ngôn ngữ nào'],
    t38: ['Ngôn ngữ nào chính quy, nào không', 'Khẳng định nào đúng, câu nào sai'],
    t39: ['Máy Mealy nhả ra chuỗi gì'],
    t40: ['Chuỗi nào cắt được, thuộc L*', 'Ghép hai tập ra mấy chuỗi'],
    t41: ['So sánh hai biểu thức', 'Chuỗi nào khớp biểu thức'],
    t42: ['Quỹ đạo trông thế nào'],
    t43: [['Bao lâu thì cạn', 'Sau từng đó tuần còn bao nhiêu', P1('kieu')]],
    t44: ['Sau một, hai tuần mấy người bệnh', ['Đổi số ngày bệnh ra tỉ lệ khỏi', 'Khi nào số ca bắt đầu giảm', P1('kieu')]],
    t45: ['Sản lượng đổi bao nhiêu %']
  };
  var CAI = 'abcdefghijklmnopqrstuvwxyz';
  // {ten:[tên các kiểu con], phan: hàm nhận mặt hoặc null} của máy thứ k
  function tenK(tid, k) {
    var fn = KHO[tid][k], t = fn.ten || (TEN[tid] || [])[k] || 'Kiểu ' + (k + 1), p = fn.phan || null;
    if (!Array.isArray(t)) return { ten: [t], phan: null };
    if (typeof t[t.length - 1] === 'function') { p = t[t.length - 1]; t = t.slice(0, -1); }
    return { ten: t, phan: p };
  }
  function kieu(tid) {
    var o = [];
    (KHO[tid] || []).forEach(function (_, k) { var t = tenK(tid, k); t.ten.forEach(function (s, j) { o.push({ id: 'g' + k + (t.phan ? CAI[j] : ''), ten: s }); }); });
    return o;
  }
  function kieuCua(qid) {
    var m = /^(t\d\d):g(\d+)_(\d+)$/.exec(qid || '');
    if (!m || !KHO[m[1]] || !KHO[m[1]][+m[2]]) return null;
    var t = tenK(m[1], +m[2]);
    return 'g' + m[2] + (t.phan ? CAI[t.phan(lay(qid)) || 0] : '');
  }
  // một câu mới đúng kiểu id (id lấy từ SINH.kieu). id lạ thì bốc đại một kiểu của dạng
  function mot(tid, id) {
    var m = /^g(\d+)([a-z])?$/.exec(id || ''), L = KHO[tid] || [], k = m ? +m[1] : -1, i, qid;
    if (!L.length) return null;
    if (!L[k]) k = Math.floor(Math.random() * L.length);
    var t = tenK(tid, k), j = m && m[2] ? CAI.indexOf(m[2]) : -1;
    for (i = 0; i < 600; i++) { qid = tid + ':g' + k + '_' + hat(); if (j < 0 || !t.phan || j >= t.ten.length || t.phan(lay(qid)) === j) return qid; }
    return qid;
  }

  window.SINH = {
    KHO: KHO, lay: lay, xs: xs, f: f, am: am, cong: cong, he: he, luy: luy, pt: phanTram, tron: tron, kieu: kieu, mot: mot, kieuCua: kieuCua,
    them: function (tid, fn, ten, phan) { if (ten) fn.ten = ten; if (phan) fn.phan = phan; (KHO[tid] = KHO[tid] || []).push(fn); },
    // n câu của 1 dạng, xoay đủ các kiểu (kể cả kiểu con) trước khi lặp lại
    loat: function (tid, n) {
      var K = kieu(tid), out = [], v = [];
      if (!K.length) return out;
      while (out.length < n) { if (!v.length) v = K.slice().sort(function () { return Math.random() - 0.5; }); out.push(mot(tid, v.pop().id)); }
      return out;
    },
    // cùng kiểu, số khác
    anhEm: function (qid) { var id = kieuCua(qid); return id ? mot(qid.slice(0, 3), id) : qid.replace(/_\d+$/, '_' + hat()); }
  };

  /* ---------- hình dùng chung ---------- */
  function vach(a, b, n) { // vạch chia đẹp
    var th = (b - a) / (n || 4), m = Math.pow(10, Math.floor(Math.log10(th))), s = [1, 2, 2.5, 5, 10].map(function (z) { return z * m; }).filter(function (z) { return z >= th * 0.8; })[0], o = [];
    for (var v = Math.ceil(a / s - 1e-9) * s; v <= b + s * 1e-6; v += s) o.push(+v.toPrecision(10));
    return o;
  }
  // đường cong y=fn(x) trên [0,xm]; o.e = phần tử thêm; o.lo/o.hi ép khung
  function cong2(fn, xm, tx, ty, e, o) {
    o = o || {};
    var lo = o.lo === undefined ? 0 : o.lo, hi = o.hi || 0, i;
    if (fn) for (i = 0; i <= 60; i++) { var y = fn(xm * i / 60); if (isFinite(y)) hi = Math.max(hi, y); }
    e.forEach(function (z) { if (z[0] === 'p') hi = Math.max(hi, z[3]); if (z[0] === 'h') hi = Math.max(hi, z[2]); if (z[0] === 's') z[2].forEach(function (w) { hi = Math.max(hi, w[1]); }); });
    hi = lo + (hi - lo) * 1.14;
    return { k: 'plot', x: [0, xm, tx], y: [lo, hi, ty], xt: vach(0, xm, 5), yt: vach(lo, hi, 4), h: 220, e: (fn ? [['f', o.at === undefined ? 2 : o.at, fn, 'r', '']] : []).concat(e) };
  }
  SINH.vach = vach; SINH.cong2 = cong2;
})();

/* =================== HỆ ĐỘNG LỰC =================== */
(function () {
  var T = String.raw, f = SINH.f, am = SINH.am, cong = SINH.cong, he = SINH.he, luy = SINH.luy, pt = SINH.pt, K = SINH.them, ve = SINH.cong2, ln = Math.log, E = Math.exp, P = Math.pow;
  function nguyen(x) { return Math.abs(x - Math.round(x)) < 1e-9; }
  function gon(x, d) { return nguyen(x * P(10, d)); } // viết gọn được trong d chữ số
  function day(fn, a0, n) { var L = [[0, a0]], x = a0; for (var i = 1; i <= n; i++) { x = fn(x); L.push([i, x]); } return L; }

  /* t01 điểm cân bằng tuyến tính */
  K('t01', function (r) {
    var q = r.c([0.2, 0.4, 0.5, 0.6, 0.7, 0.75, 0.8, 0.9]), x = r.i(2, 30) * 10, b = (1 - q) * x, a0 = r.i(1, 40) * 10, kieu = r.i(0, 2);
    if (Math.abs(a0 - x) < x * 0.2 || !gon(b, 1)) return null;
    var mat = 1 - q;
    var de = [T`Cho $a_{n+1}=${f(q)}a_n+${f(b)}$ và $a_0=${a0}$. Khi $n$ rất lớn thì $a_n$ tiến về`,
      T`Mỗi ngày bể mất $${pt(mat)}$ lượng nước đang có rồi được bơm thêm $${f(b)}$ m³. Lúc đầu có $${a0}$ m³. Về lâu dài bể có bao nhiêu m³?`,
      T`Mỗi tuần kho bán được $${pt(mat)}$ số hàng đang có rồi nhập thêm $${f(b)}$ thùng. Lúc đầu có $${a0}$ thùng. Về lâu dài kho còn khoảng bao nhiêu thùng?`][kieu];
    return {
      text: de, p: { q: q, b: b, a0: a0 }, so: { d: 1 }, dung: x,
      sai: [[b / q, T`Chia cho $r$. Phải chia cho $1-r$.`], [b / (1 + q), T`Nhầm dấu: mẫu là $1-r$, không phải $1+r$.`], [b, T`$${f(b)}$ mới chỉ là phần thêm vào mỗi bước.`], [a0, T`Đó là số lúc đầu. Số lúc đầu không ảnh hưởng tới đích.`]],
      doc: T`Đưa về $a_{n+1}=r\,a_n+b$. Đích là chỗ đứng yên: $x=rx+b$.`,
      steps: [[T`Lấy $r$ và $b$.`, T`r=${f(q)},\quad b=${f(b)}`, kieu ? T`Mất $${pt(mat)}$ thì còn lại $${pt(q)}$, nên $r=${f(q)}$.` : ''],
        [T`Tìm chỗ đứng yên.`, T`x=${f(q)}x+${f(b)}\;\Rightarrow\;x=\dfrac{${f(b)}}{1-${f(q)}}=${f(x)}`, ''],
        [T`Kiểm tra có bị hút về không.`, T`|r|=${f(q)}<1`, T`Nhỏ hơn $1$ nên từ đâu cũng về $${f(x)}$.`]],
      chot: T`$|r|<1$ thì đích luôn là $\dfrac{b}{1-r}$, khỏi quan tâm số lúc đầu.`, may: f(b) + ' ÷ (1 − ' + f(q) + ') = ' + f(x),
      hinh: ve(null, 14, 'n', 'a_n', [['p', 0, 0, a0, 'a_0 = ' + a0, 'a'], ['h', 2, x, 'x^* = ' + f(x).replace('{,}', ','), 'x'], ['s', 3, day(function (z) { return q * z + b; }, a0, 14), 'r', { line: 1 }]])
    };
  });
  K('t01', function (r) {
    var loai = r.i(0, 3), q, x = r.i(2, 9) * r.c([1, 2, 5]), a0 = r.i(1, 30), b;
    if (loai === 0) { q = r.c([0.5, 0.8, -0.5, -0.4, 0.2]); x = x * 2; } else if (loai === 1) q = -1; else q = r.c([2, 3, 1.5]);
    if (loai === 2) a0 = x + r.i(1, 12); if (loai === 3) a0 = Math.max(0, x - r.i(1, 12));
    b = (1 - q) * x;
    if (a0 === x || !gon(b, 1)) return null;
    var ve0 = T`Tiến về $${f(x)}$`, L = [ve0, 'Nhảy qua lại giữa hai số, không dừng', T`Tăng mãi, ra $+\infty$`, T`Giảm mãi, ra $-\infty$`];
    var a1 = q * a0 + b, a2 = q * a1 + b;
    var vi = [T`Chỉ đúng khi $|r|<1$. Ở đây $r=${f(q)}$.`, T`Chỉ xảy ra khi $r=-1$. Ở đây $r=${f(q)}$.`, loai === 3 ? T`$a_0=${a0}$ nằm DƯỚI chỗ đứng yên $${f(x)}$ nên bị đẩy xuống.` : T`Chỉ xảy ra khi $r>1$. Ở đây $r=${f(q)}$.`, loai === 2 ? T`$a_0=${a0}$ nằm TRÊN chỗ đứng yên $${f(x)}$ nên bị đẩy lên.` : T`Chỉ xảy ra khi $r>1$. Ở đây $r=${f(q)}$.`];
    return {
      text: T`Cho $a_{n+1}=${he(q, 'a_n')}${cong(b)}$ và $a_0=${a0}$. Khi $n\to\infty$ thì $a_n$`, p: { q: q, b: b, a0: a0, loai: loai }, dung: L[loai],
      sai: [0, 1, 2, 3].filter(function (i) { return i !== loai; }).map(function (i) { return [L[i], vi[i]]; }),
      doc: T`Nhìn $r$ (số nhân với $a_n$) trước: $|r|<1$ thì về đích, $r=-1$ thì nhảy qua lại, $r>1$ thì chạy xa mãi.`,
      steps: [[T`Đọc $r$ và tìm chỗ đứng yên.`, T`r=${f(q)},\quad x^*=\dfrac{${f(b)}}{1-${am(q)}}=${f(x)}`, ''],
        [T`Tính thử hai số đầu cho chắc.`, T`a_0=${a0},\; a_1=${f(a1)},\; a_2=${f(a2)}`, loai === 1 ? T`$a_2$ quay lại đúng $a_0$.` : ''],
        [[T`$|r|<1$: khoảng cách tới $${f(x)}$ nhỏ dần.`, T`$r=-1$: cứ hai bước là về chỗ cũ.`, T`$r>1$ và đứng trên $${f(x)}$: bị đẩy lên mãi.`, T`$r>1$ và đứng dưới $${f(x)}$: bị đẩy xuống mãi.`][loai], '', '']],
      chot: T`$r$ quyết định kiểu đi. Khi $r>1$ thì xem $a_0$ nằm trên hay dưới chỗ đứng yên.`,
      hinh: { k: 'tbl', h: ['$n$', '0', '1', '2', '3', '4'], r: [[0, '$a_n$', String(a0), '@2|' + '$' + f(a1) + '$', '@2|$' + f(a2) + '$', '@3|$' + f(q * a2 + b) + '$', '@3|$' + f(q * (q * a2 + b) + b) + '$']] }
    };
  });

  /* t02 lập sai phân từ hệ 2 nhóm */
  K('t02', function (r) {
    var p = r.i(1, 9) * 5, q = r.i(1, 9) * 5, g = 100 - p - q, C = r.i(0, 2);
    if (p === q || g <= 0 || g === p || g === q) return null;
    var de = [T`Mỗi tháng $${p}\%$ người nhiễm khỏi bệnh và $${q}\%$ người khỏe bị nhiễm. Dân số không đổi, $P_n$ là tỉ lệ người nhiễm ở tháng $n$.`,
      T`Mỗi tuần $${p}\%$ sinh viên học trực tuyến quay lại lớp, $${q}\%$ sinh viên ở lớp chuyển sang trực tuyến. Sĩ số không đổi, $P_n$ là tỉ lệ học trực tuyến ở tuần $n$.`,
      T`Mỗi quý $${p}\%$ khách của hãng $A$ bỏ sang hãng $B$, $${q}\%$ khách của $B$ chuyển sang $A$. Tổng khách không đổi, $P_n$ là tỉ lệ khách của $A$.`][C];
    function s(a, b) { return T`$P_{n+1}=${f(a / 100)}P_n+${f(b / 100)}$`; }
    return {
      text: de + ' Hệ thức nào đúng?', p: { p: p, q: q }, dung: s(g, q),
      sai: [[s(100 - p, q), T`Coi MỌI người đều có thể vào. Chỉ phần $1-P_n$ ở nhóm kia mới vào được.`], [s(g, p), T`Số cộng thêm phải là tỉ lệ ĐI VÀO $${q}\%$, không phải tỉ lệ đi ra.`], [T`$P_{n+1}=${f((100 - p + q) / 100)}P_n$`, T`Lấy $${q}\%$ của chính nhóm này. Người đi vào tới từ nhóm KIA.`], [s(100 - q, p), 'Đảo ngược hai nhóm.']],
      doc: T`Kỳ sau = phần Ở LẠI + phần nhóm kia CHUYỂN QUA.`,
      steps: [[T`Phần ở lại.`, T`(1-${f(p / 100)})P_n=${f(1 - p / 100)}P_n`, ''], [T`Phần chuyển qua: lấy từ nhóm kia.`, T`${f(q / 100)}(1-P_n)`, T`Nhóm kia chiếm $1-P_n$.`],
        ['Cộng lại rồi gom.', T`P_{n+1}=${f(1 - p / 100)}P_n+${f(q / 100)}-${f(q / 100)}P_n=${f(g / 100)}P_n+${f(q / 100)}`, '']],
      chot: T`Hệ số luôn là $1-\text{ra}-\text{vào}$, số cộng luôn là tỉ lệ VÀO.`,
      hinh: { k: 'flow', h: 190, box: [['a', 24, 98, 'Nhóm đang đếm', 'P_n', 'r', 0], ['b', 76, 98, 'Nhóm kia', '1 − P_n', 'x', 0]], arr: [['a', 'b', p + '%', 'd', 0, 26], ['b', 'a', q + '%', 'g', 0, 26]] }
    };
  });

  /* t03 khớp mô hình */
  K('t03', function (r) {
    var A = r.i(8, 20) * 10, B = r.i(8, 25), q = r.c([1.1, 1.12, 1.15, 1.2]), mu = r.i(0, 1), i, D = [];
    var M = [{ s: T`$P(t)=${A}+${B}t$`, g: function (t) { return A + B * t; } }, { s: T`$P(t)=${A}+${B + r.c([-6, 7, 9])}t$` }, { s: T`$P(t)=${A}\cdot${f(q)}^{t}$`, g: function (t) { return A * P(q, t); } }, { s: T`$P(t)=${A}\cdot${f(q + 0.07)}^{t}$`, g: function (t) { return A * P(q + 0.07, t); } }];
    var B2 = +/\+(\d+)t/.exec(M[1].s)[1]; M[1].g = function (t) { return A + B2 * t; };
    for (i = 1; i <= 3; i++) D.push(Math.round((mu ? M[2] : M[0]).g(i)) + r.i(-2, 2));
    var S = M.map(function (m) { return D.reduce(function (s, y, j) { return s + Math.abs(y - m.g(j + 1)); }, 0); });
    var tt = [0, 1, 2, 3].sort(function (a, b) { return S[a] - S[b]; });
    if (S[tt[1]] - S[tt[0]] < 4) return null;
    var X = r.xao([0, 1, 2, 3]);
    return {
      text: T`Số liệu: $t=1$ có $${D[0]}$; $t=2$ có $${D[1]}$; $t=3$ có $${D[2]}$. Mô hình nào có tổng sai số tuyệt đối bé nhất?`, p: { A: A, B: B, B2: B2, q: q, D: D, S: S }, dung: M[tt[0]].s,
      sai: tt.slice(1).map(function (j) { return [M[j].s, T`Tổng sai số là $${f(S[j], 1)}$, lớn hơn $${f(S[tt[0]], 1)}$.`]; }),
      doc: T`Thế $t=1,2,3$ vào từng mô hình, lấy khoảng lệch với số liệu, cộng lại. Nhỏ nhất thì chọn.`,
      steps: [[T`Thế $t=1,2,3$ vào từng mô hình.`, '', T`Dùng TABLE của Casio: nhập $f(x)$, chạy từ $1$ tới $3$.`], ['Lấy khoảng lệch, bỏ dấu, cộng lại.', T`\text{sai số}=|${D[0]}-P(1)|+|${D[1]}-P(2)|+|${D[2]}-P(3)|`, ''], ['Chọn tổng nhỏ nhất.', '', T`Nhỏ nhất là $${f(S[tt[0]], 1)}$.`]],
      chot: 'Không cần đoán dạng đường. Cứ thế số rồi cộng khoảng lệch là ra.',
      hinh: { k: 'tbl', h: ['Mô hình', '1', '2', '3', 'Tổng lệch'], r: [[0, '**Số liệu**'.replace(/\*/g, ''), String(D[0]), String(D[1]), String(D[2]), '']].concat(X.map(function (j) { return [1, M[j].s.replace('P(t)=', ''), '$' + f(M[j].g(1), 1) + '$', '$' + f(M[j].g(2), 1) + '$', '$' + f(M[j].g(3), 1) + '$', '@2|' + (j === tt[0] ? '*' : '') + '$' + f(S[j], 1) + '$']; })) }
    };
  });
  K('t03', function (r) {
    var nguoc = r.i(0, 1), k = r.i(4, 45) / 100, q = r.i(105, 160) / 100, A = r.i(1, 20) * 50;
    if (!nguoc) return {
      text: T`Viết $P(t)=${A}e^{${f(k)}t}$ thành dạng $${A}\cdot r^t$. Cơ số $r$ gần nhất là`, p: { k: k }, so: { d: 3, gan: 0.004 }, dung: E(k),
      sai: [[1 + k, T`$1+${f(k)}$ chỉ gần đúng khi số mũ rất bé. Phải bấm $e^{${f(k)}}$.`], [k, T`Đó là số mũ $k$, chưa phải cơ số.`], [E(-k), 'Nhầm dấu số mũ.'], [E(k) - 1, T`Đó là phần trăm tăng mỗi bước, quên cộng $1$.`]],
      doc: T`$e^{kt}=(e^k)^t$ nên $r=e^k$.`, steps: [['Tách số mũ.', T`e^{${f(k)}t}=\left(e^{${f(k)}}\right)^t`, ''], ['Bấm máy.', T`r=e^{${f(k)}}\approx${f(E(k), 3)}`, T`Mỗi bước tăng khoảng $${f((E(k) - 1) * 100, 1)}\%$.`]],
      chot: T`Từ $e^{kt}$ sang $r^t$: $r=e^k$. Đi ngược lại: $k=\ln r$.`, may: 'e^(' + f(k) + ') = ' + f(E(k), 3)
    };
    return {
      text: T`Viết $P(t)=${A}\cdot${f(q)}^t$ thành dạng $${A}e^{kt}$. Số $k$ gần nhất là`, p: { q: q }, so: { d: 3, gan: 0.01 }, dung: ln(q),
      sai: [[q - 1, T`$${f(q - 1)}$ là phần tăng mỗi bước. Muốn ra $k$ phải bấm $\ln$.`], [q, T`Đó là cơ số $r$.`], [Math.log10(q), T`Bấm nhầm $\log$. Phải là $\ln$.`], [E(q - 1) - 1, 'Đi ngược chiều.']],
      doc: T`Cần $e^k=${f(q)}$ nên $k=\ln${f(q)}$.`, steps: [['So hai cơ số.', T`e^{k}=${f(q)}`, ''], [T`Lấy $\ln$ hai vế.`, T`k=\ln ${f(q)}\approx${f(ln(q), 3)}`, '']],
      chot: T`$k=\ln r$. Thấy $r$ thì bấm $\ln$, đừng bấm $\log$.`, may: 'ln(' + f(q) + ') = ' + f(ln(q), 3)
    };
  });

  /* t04 lãi kép */
  K('t04', function (r) {
    var M = r.i(1, 20) * 50, j = r.c([6, 9, 12, 15, 18, 24]), N = r.c([6, 10, 12, 15, 18, 24, 36]), dau = r.i(0, 1), i = j / 1200, c = M * (P(1 + i, N) - 1) / i, d = c * (1 + i);
    var dung = dau ? d : c;
    return {
      text: T`Gửi $${M}$ USD vào ${dau ? 'ĐẦU' : 'CUỐI'} mỗi tháng, lãi $${j}\%$/năm gộp hằng tháng. Sau $${N}$ tháng có khoảng bao nhiêu USD?`, p: { M: M, j: j, N: N, dau: dau }, so: { d: 0, gan: 0.003 }, dung: dung,
      sai: [[dau ? c : d, dau ? T`Đó là gửi CUỐI tháng. Gửi đầu tháng thì mỗi khoản có thêm một tháng lãi: nhân $${f(1 + i)}$.` : T`Đó là gửi ĐẦU tháng. Gửi cuối tháng thì khoản cuối chưa có lãi.`], [M * N, 'Quên tính lãi.'], [M * N * (1 + j * N / 1200), 'Tính như mọi khoản đều gửi từ đầu.'], [M * P(1 + i, N), 'Chỉ tính một lần gửi.']],
      doc: T`Lãi mỗi tháng $i=${j}\%:12=${f(i * 100)}\%$. Gửi ${dau ? 'đầu tháng thì nhân thêm' : 'cuối tháng thì không nhân thêm'} một lần $(1+i)$.`,
      steps: [['Đổi lãi năm ra lãi tháng.', T`i=\dfrac{${j}\%}{12}=${f(i)}`, ''], ['Cộng dồn khi gửi cuối tháng.', T`S=${M}\cdot\dfrac{(1+${f(i)})^{${N}}-1}{${f(i)}}\approx${f(c, 0)}`, ''],
        dau ? ['Gửi đầu tháng: mọi khoản thêm một tháng lãi.', T`S\times${f(1 + i)}\approx${f(d, 0)}`, ''] : ['Gửi cuối tháng thì dừng ở đây.', T`S\approx${f(c, 0)}`, T`Đề mà ghi đầu tháng thì mới nhân thêm $${f(1 + i)}$.`]],
      chot: 'Khoanh chữ ĐẦU hay CUỐI trong đề trước khi bấm máy.', may: M + ' × ((1+' + f(i) + ')^' + N + ' − 1) ÷ ' + f(i) + (dau ? ' × ' + f(1 + i) : '') + ' = ' + f(dung, 0)
    };
  });
  K('t04', function (r) {
    var W = r.i(2, 30) * 100, j = r.c([6, 9, 12, 15]), Y = r.c([2, 3, 5, 10, 15, 20]), n = Y * 12, i = j / 1200, V = W * (1 - P(1 + i, -n)) / i;
    return {
      text: T`Mỗi tháng muốn rút $${W}$ USD (cuối tháng), lãi $${j}\%$/năm gộp hằng tháng. Cần gửi sẵn bao nhiêu để rút đúng $${Y}$ năm thì hết tiền?`, p: { W: W, j: j, n: n }, so: { d: 0 }, dung: V,
      sai: [[W * n, 'Cộng thẳng số tiền rút, quên là tiền còn lại vẫn sinh lãi.'], [W / i, 'Đó là số vốn để rút MÃI MÃI không hết.'], [W * (P(1 + i, n) - 1) / i, 'Đó là tiền gom được nếu GỬI đều, tính ở cuối kỳ.'], [V / (1 + i), 'Chia dư một tháng lãi.']],
      doc: T`$a_{n+1}=(1+i)a_n-${W}$, muốn $a_{${n}}=0$. Tìm $a_0$.`,
      steps: [['Lãi tháng và số lần rút.', T`i=${f(i)},\quad n=${Y}\times12=${n}`, ''], ['Kéo từng khoản rút về hôm nay rồi cộng.', T`a_0=${W}\cdot\dfrac{1-(1+${f(i)})^{-${n}}}{${f(i)}}`, 'Khoản rút càng xa thì hôm nay cần để dành càng ít.'], ['Bấm máy.', T`a_0\approx${f(V, 0)}`, '']],
      chot: T`Rút đều tới khi hết: nhớ số mũ ÂM $(1+i)^{-n}$.`, may: W + ' × (1 − (1+' + f(i) + ')^(−' + n + ')) ÷ ' + f(i) + ' = ' + f(V, 0)
    };
  });
  K('t04', function (r) {
    var F = r.i(2, 50) * 10, j = r.i(40, 120) / 10, n = r.i(5, 20), V = F * P(1 + j / 100, -n);
    return {
      text: T`Muốn có $${F}$ triệu sau $${n}$ năm, lãi $${f(j)}\%$/năm gộp hằng năm. Hôm nay phải gửi một lần bao nhiêu triệu?`, p: { F: F, j: j, n: n }, so: { d: 2 }, dung: V,
      sai: [[F / (1 + j * n / 100), 'Tính lãi đơn. Lãi kép thì phải lũy thừa.'], [F * P(1 - j / 100, n), T`Đi lùi là CHIA cho $${f(1 + j / 100)}$, không phải nhân $${f(1 - j / 100)}$.`], [F * P(1 + j / 100, -(n - 1)), 'Đếm thiếu một năm.'], [F * P(1 + j / 100, n), 'Đi tới thay vì đi lùi.']],
      doc: T`Đi tới thì nhân $${f(1 + j / 100)}$ mỗi năm. Đi lùi về hôm nay thì chia.`,
      steps: [['Viết chiều đi tới.', T`x\cdot${f(1 + j / 100)}^{${n}}=${F}`, ''], ['Chia ngược lại.', T`x=\dfrac{${F}}{${f(1 + j / 100)}^{${n}}}\approx${f(V, 2)}`, '']],
      chot: 'Tiền tương lai kéo về hôm nay thì chia, và lúc nào cũng nhỏ đi.', may: F + ' ÷ ' + f(1 + j / 100) + '^' + n + ' = ' + f(V, 2)
    };
  });

  /* t05 hai trạng thái */
  function haiNha(r) {
    var a = r.i(5, 19) * 5, b = r.i(5, 19) * 5, N = r.c([[T`hãng $A$`, T`hãng $B$`, 'khách', 'tuần'], [T`căn tin $A$`, T`căn tin $B$`, 'sinh viên', 'ngày'], [T`bãi xe $A$`, T`bãi xe $B$`, 'xe', 'tháng']]);
    return Math.abs(a - b) < 6 ? null : { a: a, b: b, N: N };
  }
  function hinhNha(a, b, e) { return { k: 'flow', h: 200, box: [['a', 22, 104, 'A', '', 'r', 0], ['b', 78, 104, 'B', '', 'b', 0]], arr: [['a', 'a', a + '%', 'r', 0], ['b', 'b', b + '%', 'b', 0], ['a', 'b', (100 - a) + '%', 'd', 1, 26], ['b', 'a', (100 - b) + '%', 'g', 1, 26]].concat(e || []) }; }
  K('t05', function (r) {
    var h = haiNha(r); if (!h) return null;
    var ra = 100 - h.a, vao = 100 - h.b, x = vao / (ra + vao) * 100, N = h.N;
    return {
      text: T`Mỗi ${N[3]}, $${h.a}\%$ ${N[2]} ở ${N[0]} ở lại, còn lại sang ${N[1]}. $${h.b}\%$ ${N[2]} ở ${N[1]} ở lại, còn lại sang ${N[0]}. Về lâu dài ${N[0]} giữ bao nhiêu phần trăm?`, p: { a: h.a, b: h.b }, so: { d: 1, sau: '', truoc: '' }, dung: x,
      sai: [[100 - x, T`Đó là phần của ${N[1]}. Tử số phải là tỉ lệ ĐI VÀO chỗ đang hỏi.`], [h.a / (h.a + h.b) * 100, 'Dùng tỉ lệ ở lại. Phải dùng tỉ lệ chuyển đi.'], [50, 'Chỉ đúng khi hai bên đổi nhau bằng nhau.'], [h.a, 'Đó là tỉ lệ ở lại sau một bước.'], [vao, 'Đó là tỉ lệ chuyển sang sau một bước.']],
      doc: 'Đứng yên khi số đi vào bằng số đi ra.',
      steps: [['Tìm tỉ lệ chuyển đi của mỗi bên.', T`A\to B:\;${ra}\%,\qquad B\to A:\;${vao}\%`, 'Lấy 100% trừ phần ở lại.'], ['Cân bằng: vào bằng ra.', T`${f(ra / 100)}x=${f(vao / 100)}(1-x)`, ''], ['Giải.', T`x=\dfrac{\text{vào}}{\text{vào}+\text{ra}}=\dfrac{${vao}}{${vao}+${ra}}\approx${f(x, 1)}\%`, '']],
      chot: T`Tỉ lệ dài hạn $=\dfrac{\text{vào}}{\text{vào}+\text{ra}}$, vào và ra tính cho chỗ đang hỏi.`, may: vao + ' ÷ (' + vao + ' + ' + ra + ') = ' + f(x / 100, 3), hinh: hinhNha(h.a, h.b)
    };
  });
  K('t05', function (r) {
    var h = haiNha(r), c = r.i(3, 16) * 5; if (!h) return null;
    var x1 = (c * h.a + (100 - c) * (100 - h.b)) / 100, N = h.N, hai = r.i(0, 1), x2 = (x1 * h.a + (100 - x1) * (100 - h.b)) / 100, D = hai ? x2 : x1;
    return {
      text: T`Mỗi ${N[3]}, $${h.a}\%$ ${N[2]} ở ${N[0]} ở lại, còn lại sang ${N[1]}; $${h.b}\%$ ${N[2]} ở ${N[1]} ở lại, còn lại sang ${N[0]}. Hiện ${N[0]} có $${c}\%$. Sau ${hai ? 'hai' : 'một'} ${N[3]} ${N[0]} có bao nhiêu phần trăm?`, p: { a: h.a, b: h.b, c: c, hai: hai }, so: { d: 2 }, dung: D,
      sai: [[hai ? x1 : c * h.a / 100, hai ? 'Mới tính một bước.' : 'Quên phần chuyển từ bên kia sang.'], [(c * h.a + (100 - c) * h.b) / 100, 'Lấy nhầm tỉ lệ ở lại của bên kia. Phải lấy tỉ lệ CHUYỂN SANG.'], [100 - D, T`Đó là phần của ${N[1]}.`], [(100 - h.b) / (200 - h.a - h.b) * 100, 'Đó là tỉ lệ về lâu dài.'], [c, 'Đó là tỉ lệ lúc đầu.']],
      doc: 'Bước sau = phần ở lại + phần bên kia chuyển sang.',
      steps: [['Bước 1: ở lại cộng chuyển sang.', T`${f(c / 100)}\cdot${f(h.a / 100)}+${f(1 - c / 100)}\cdot${f(1 - h.b / 100)}=${f(x1 / 100)}`, ''], hai ? ['Bước 2: làm y hệt với số mới.', T`${f(x1 / 100)}\cdot${f(h.a / 100)}+${f(1 - x1 / 100)}\cdot${f(1 - h.b / 100)}\approx${f(x2 / 100)}`, ''] : ['Đổi ra phần trăm.', T`${f(x1)}\%`, 'Đề hỏi một bước nên dừng ở đây.']],
      chot: 'Hỏi vài bước thì nhân từng bước. Hỏi về lâu dài thì mới dùng công thức cân bằng.', hinh: hinhNha(h.a, h.b)
    };
  });

  /* t06 tích phân thẳng */
  K('t06', function (r) {
    var can = r.i(0, 1), a = can ? r.i(1, 4) * 3 : r.i(1, 4) * 2, b = r.i(1, 9), t1 = can ? r.c([0, 1, 4]) : r.i(0, 3), t2 = can ? r.c([4, 9, 16]) : t1 + r.i(2, 5), p1 = r.i(2, 40) * 5;
    if (t2 <= t1) return null;
    var G = can ? function (t) { return 2 * a / 3 * P(t, 1.5) + b * t; } : function (t) { return a / 2 * t * t + b * t; }, g = can ? function (t) { return a * Math.sqrt(t) + b; } : function (t) { return a * t + b; };
    var D = p1 + G(t2) - G(t1), Gt = can ? T`${f(2 * a / 3)}t^{3/2}+${f(b)}t` : T`${he(a / 2, 't^2')}+${f(b)}t`, H = Math.max(t2 * 1.1, t2 + 1);
    return {
      text: T`Vốn $K$ (triệu) đổi theo $\dfrac{dK}{dt}=${can ? T`${a}\sqrt t` : a + 't'}+${b}$, biết $K=${p1}$ khi $t=${t1}$. Tính $K$ khi $t=${t2}$.`, p: { can: can, a: a, b: b, t1: t1, t2: t2, p1: p1 }, so: { d: 0 }, dung: D,
      sai: [[D - p1, T`Đó mới là phần TĂNG THÊM. Quên cộng $${p1}$ có sẵn.`], [p1 + G(t2), T`Tính từ $t=0$. Phải trừ phần trước $t=${t1}$.`], [p1 + g(t2) * (t2 - t1), 'Coi tốc độ không đổi suốt cả đoạn.'], [p1 + (can ? a * (P(t2, 1.5) - P(t1, 1.5)) : a * (t2 * t2 - t1 * t1)) + b * (t2 - t1), can ? T`Nguyên hàm $\sqrt t$ là $\tfrac23t^{3/2}$, quên $\tfrac23$.` : T`Nguyên hàm $t$ là $\tfrac12t^2$, quên $\tfrac12$.`], [p1 + g(t2), T`Thế thẳng $t=${t2}$ vào tốc độ, chưa lấy tích phân.`]],
      doc: T`Vế phải chỉ có $t$, không có $K$: lấy tích phân từ $${t1}$ tới $${t2}$ rồi cộng $${p1}$.`,
      steps: [['Lấy nguyên hàm.', Gt, ''], [T`Phần tăng thêm từ $t=${t1}$ tới $t=${t2}$.`, T`${f(G(t2))}-${f(G(t1))}=${f(G(t2) - G(t1))}`, 'Đây là diện tích dưới đường tốc độ.'], ['Cộng phần có sẵn.', T`K=${p1}+${f(G(t2) - G(t1))}=${f(D)}`, '']],
      chot: 'Lúc sau = lúc đầu + phần tăng thêm. Thiếu một trong hai là sai.', may: T`∫ từ ${t1} đến ${t2}, rồi + ${p1} = ${f(D)}`,
      hinh: { k: 'plot', x: [0, H, 't'], y: [0, g(H) * 1.12, 'tốc độ'], xt: SINH.vach(0, H, 5), yt: SINH.vach(0, g(H) * 1.12, 4), h: 220, e: [['f', 0, g, 'r', ''], ['area', 2, g, t1, t2, '+' + f(G(t2) - G(t1)).replace('{,}', ','), 'g']] }
    };
  });

  /* t07 logistic liên tục */
  function lg(k, p0, q) { return function (t) { return k / (1 + (k - p0) / p0 * E(-q * t)); }; }
  K('t07', function (r) {
    var a = r.i(2, 6), b = r.i(2, 30) * 100, KK = a * b, p0 = r.i(1, 9) * 50, hoi = r.i(0, 1);
    if (p0 >= KK / 2 || p0 === b) return null;
    return {
      text: T`Quần thể tăng theo $\dfrac{dP}{dt}=P\left(${a}-\dfrac{P}{${b}}\right)$, $P(0)=${p0}$. ${hoi ? 'Quần thể tăng nhanh nhất lúc $P$ bằng bao nhiêu?' : T`$\lim\limits_{t\to\infty}P(t)$ bằng bao nhiêu?`}`, p: { a: a, b: b, p0: p0, hoi: hoi }, so: { d: 0 }, dung: hoi ? KK / 2 : KK,
      sai: hoi ? [[KK, 'Tại đó tốc độ bằng 0, đứng yên rồi.'], [b, T`$${b}$ chưa phải sức chứa. Sức chứa là $${a}\times${b}$.`], [p0, 'Đó là số lúc đầu.'], [KK / 4, 'Chia dư một lần 2.']] : [[b, T`$${b}$ chưa phải sức chứa: ngoặc bằng $0$ khi $P=${a}\times${b}$.`], [KK / 2, 'Đó là chỗ tăng nhanh nhất, chưa phải đích.'], [b / a, 'Chia nhầm, phải nhân.'], [p0, 'Đó là số lúc đầu.']],
      doc: T`Sức chứa $K$ là chỗ ngoặc bằng $0$. ${hoi ? T`Tăng nhanh nhất ở $K/2$.` : T`Về lâu dài $P$ tới $K$.`}`,
      steps: [['Cho ngoặc bằng 0 để ra sức chứa.', T`${a}-\dfrac{P}{${b}}=0\;\Rightarrow\;K=${a}\times${b}=${KK}`, ''], hoi ? ['Tăng nhanh nhất ở nửa sức chứa.', T`P=\dfrac{K}{2}=${f(KK / 2)}`, 'Ít con quá thì đẻ ít, đông quá thì chật. Giữa chừng là nhanh nhất.'] : [T`Bắt đầu ở $${p0}>0$ thì cuối cùng tới $K$.`, T`\lim_{t\to\infty}P(t)=${KK}`, 'Số lúc đầu chỉ làm tới nhanh hay chậm.']],
      chot: T`Dạng $P\left(a-\dfrac Pb\right)$: sức chứa là $a\times b$. Tăng nhanh nhất ở nửa sức chứa.`,
      hinh: ve(lg(KK, p0, a), 6 / a * 1.6, 't', 'P', [['p', 0, 0, p0, String(p0), 'a'], ['h', 1, KK, 'K = ' + KK, 'x']].concat(hoi ? [['h', 2, KK / 2, 'K/2 = ' + KK / 2, 'g']] : []))
    };
  });
  K('t07', function (r) {
    var q = r.c([0.2, 0.25, 0.3, 0.4, 0.5, 0.8, 1]), KK = r.i(2, 20) * 100, p0 = KK * r.c([0.05, 0.1, 0.2]), p1 = KK * r.c([0.5, 0.6, 0.75, 0.8, 0.9]), t = ln(p1 * (KK - p0) / (p0 * (KK - p1))) / q;
    var A = (KK - p0) / p0, B = (KK - p1) / p1;
    return {
      text: T`$\dfrac{dN}{dt}=${he(q, 'N')}\left(1-\dfrac{N}{${KK}}\right)$, $N(0)=${f(p0)}$, $t$ tính bằng tháng. Sau khoảng bao lâu thì $N=${f(p1)}$?`, p: { q: q, K: KK, p0: p0, p1: p1 }, so: { d: 2, sau: ' tháng' }, dung: t,
      sai: [[ln(p1 / p0) / q, 'Tính như tăng mũ, quên là càng đông càng chậm lại.'], [t * q * q, T`Nhân với $r$. Phải CHIA cho $r$.`], [ln(A) / q, T`Đó là lúc $N=K/2$.`], [t * q, T`Quên chia cho $r=${f(q)}$.`], [ln((KK - p0) / (KK - p1)) / q, T`Thiếu phần $\dfrac{N}{N_0}$.`]],
      doc: T`Tính $\dfrac{K-N}{N}$ ở hai mốc. Tỉ số này giảm theo $e^{-rt}$.`,
      steps: [[T`Tính $\dfrac{K-N}{N}$ lúc đầu và lúc sau.`, T`\dfrac{${KK}-${f(p0)}}{${f(p0)}}=${f(A)},\qquad\dfrac{${KK}-${f(p1)}}{${f(p1)}}=${f(B)}`, ''], ['Tỉ số này giảm theo hàm mũ.', T`${f(B)}=${f(A)}\,e^{-${f(q)}t}`, ''], [T`Lấy $\ln$ rồi chia cho $r$.`, T`t=\dfrac{1}{${f(q)}}\ln\dfrac{${f(A)}}{${f(B)}}\approx${f(t, 2)}`, '']],
      chot: T`Logistic hỏi thời gian: $t=\dfrac1r\ln\dfrac{A_0}{A_1}$ với $A=\dfrac{K-N}{N}$.`, may: 'ln(' + f(A) + ' ÷ ' + f(B) + ') ÷ ' + f(q) + ' = ' + f(t, 2),
      hinh: ve(lg(KK, p0, q), t * 1.5, 't', 'N', [['p', 0, 0, p0, f(p0), 'a'], ['h', 0, p1, f(p1), 'x'], ['p', 3, t, p1, 't ≈ ' + f(t, 2).replace('{,}', ','), 'g']])
    };
  });
  K('t07', function (r) {
    var KK = r.i(2, 25) * 1000, p0 = KK * r.c([0.04, 0.05, 0.1, 0.2]), p1 = KK * r.c([0.25, 0.3, 0.4, 0.5]), n = r.i(2, 6), A = (KK - p0) / p0, B = (KK - p1) / p1, q = ln(A / B) / n;
    return {
      text: T`Quần thể tăng logistic, sức chứa $${KK}$ con. Lúc đầu có $${f(p0)}$ con, sau $${n}$ năm có $${f(p1)}$ con. Tốc độ tăng $r$ gần nhất là`, p: { K: KK, p0: p0, p1: p1, n: n }, so: { d: 3 }, dung: q,
      sai: [[ln(p1 / p0) / n, 'Tính như tăng mũ, bỏ quên sức chứa.'], [q * n, T`Quên chia cho $${n}$ năm.`], [(p1 - p0) / p0 / n, 'Tính như tăng đều.'], [ln(B / (A - B)) / n, 'Lập tỉ số sai.'], [q / 2, 'Chia dư một lần 2.']],
      doc: T`Tính $A=\dfrac{K-P}{P}$ ở hai mốc rồi $r=\dfrac{1}{${n}}\ln\dfrac{A_0}{A_1}$.`,
      steps: [[T`Tính $A=\dfrac{K-P}{P}$ ở hai mốc.`, T`A_0=${f(A)},\qquad A_1=${f(B)}`, ''], [T`Mỗi năm $A$ nhân $e^{-r}$, sau $${n}$ năm:`, T`${f(B)}=${f(A)}\,e^{-${n}r}`, ''], ['Giải ra.', T`r=\dfrac{1}{${n}}\ln\dfrac{${f(A)}}{${f(B)}}\approx${f(q, 3)}`, '']],
      chot: T`Có sức chứa thì đừng lấy $\ln\dfrac{P_1}{P_0}$. Lấy $\ln\dfrac{A_0}{A_1}$.`, may: 'ln(' + f(A) + ' ÷ ' + f(B) + ') ÷ ' + n + ' = ' + f(q, 3),
      hinh: ve(lg(KK, p0, q), n * 3, 't', 'P', [['p', 0, 0, p0, f(p0), 'a'], ['p', 0, n, p1, f(p1), 'a'], ['h', 0, KK, 'K = ' + KK, 'x']])
    };
  });

  /* t08 tăng và phân rã mũ */
  K('t08', function (r) {
    var p0 = r.i(1, 10) * 100, m = r.c([1.5, 1.8, 2, 2.5, 3, 4]), n = r.i(1, 8), M = r.c([5, 8, 10, 15, 20]), dv = r.c(['năm', 'giờ', 'tháng']), t = n * ln(M) / ln(m);
    return {
      text: T`Đàn cá tăng theo hàm mũ. Lúc đầu có $${p0}$ con, sau $${n}$ ${dv} có $${f(p0 * m)}$ con. Khi nào đạt $${p0 * M}$ con?`, p: { p0: p0, m: m, n: n, M: M }, so: { d: 2, sau: ' ' + dv }, dung: t,
      sai: [[(M - 1) / (m - 1) * n, 'Tính như tăng đều mỗi kỳ. Tăng mũ là NHÂN.'], [n * ln(M / m) / ln(m), T`Đó là tính từ mốc $${f(p0 * m)}$ con, không phải từ đầu.`], [ln(M) / ln(m), T`Quên nhân $${n}$ ${dv} cho mỗi lần.`], [n * M / m, T`Chia thẳng, quên $\ln$.`]],
      doc: T`Cứ $${n}$ ${dv} thì nhân $${f(m)}$. Cần nhân tổng cộng $${M}$ lần.`,
      steps: [[T`Mỗi $${n}$ ${dv} nhân mấy lần?`, T`\dfrac{${f(p0 * m)}}{${p0}}=${f(m)}`, ''], ['Cần nhân tổng cộng mấy lần?', T`\dfrac{${p0 * M}}{${p0}}=${M}`, ''], [T`Hỏi ${f(m)} mũ mấy thì ra ${M}.`, T`${f(m)}^{t/${n}}=${M}\;\Rightarrow\;t=${n}\cdot\dfrac{\ln ${M}}{\ln ${f(m)}}\approx${f(t, 2)}`, T`$\ln$ kéo số mũ xuống.`]],
      chot: T`$t=T\cdot\dfrac{\ln(\text{cần gấp mấy})}{\ln(\text{mỗi kỳ gấp mấy})}$.`, may: n + ' × ln(' + M + ') ÷ ln(' + f(m) + ') = ' + f(t, 2),
      hinh: ve(function (x) { return p0 * P(m, x / n); }, t * 1.15, 't', 'P', [['p', 0, 0, p0, String(p0), 'a'], ['p', 0, n, p0 * m, f(p0 * m), 'a'], ['h', 0, p0 * M, String(p0 * M), 'x'], ['p', 3, t, p0 * M, 't ≈ ' + f(t, 2).replace('{,}', ','), 'g']])
    };
  });
  K('t08', function (r) {
    var m = r.i(2, 5), q = r.i(2, 10), n = r.i(2, 30), chu = { 2: 'gấp đôi', 3: 'gấp ba', 4: 'gấp bốn', 5: 'gấp năm' }, t = n * ln(q) / ln(m);
    if (q === m) return null;
    return {
      text: T`Một quần thể tăng liên tục, cứ $${n}$ năm thì ${chu[m]}. Sau bao nhiêu năm thì nó ${q > 5 ? T`gấp $${q}$ lần` : chu[q]}?`, p: { m: m, q: q, n: n }, so: { d: 2, sau: ' năm' }, dung: t,
      sai: [[n * q / m, 'Dùng tam suất. Tăng mũ thì không chia thẳng được.'], [n * ln(m) / ln(q), T`Lộn tử với mẫu.`], [n * (q - 1) / (m - 1), 'Tính như tăng đều.'], [ln(q) / ln(m), T`Quên nhân $${n}$ năm.`]],
      doc: T`$${m}^{t/${n}}=${q}$.`, steps: [['Viết đúng câu chữ thành công thức.', T`P(t)=P_0\cdot${m}^{t/${n}}`, T`Cứ $${n}$ năm thì số mũ thêm $1$.`], ['Muốn gấp ' + q + ' lần.', T`${m}^{t/${n}}=${q}`, ''], [T`Lấy $\ln$.`, T`t=${n}\cdot\dfrac{\ln${q}}{\ln${m}}\approx${f(t, 2)}`, '']],
      chot: T`Không cần tìm $k$. Lấy thẳng $\ln$ của số cần chia $\ln$ của số đã biết.`, may: n + ' × ln(' + q + ') ÷ ln(' + m + ') = ' + f(t, 2),
      hinh: { k: 'bar', max: Math.max(m, q), r: [[0, 'Sau ' + n + ' năm', m, m + ' lần', 'a'], [0, 'Sau ? năm', q, q + ' lần', 'g']] }
    };
  });
  K('t08', function (r) {
    var ban = r.i(0, 1), p = r.c([10, 20, 25, 30, 40, 60, 65, 70, 80]), k = r.i(10, 90) / 1000, H = r.i(3, 40), t = ban ? H * ln(100 / p) / ln(2) : ln(100 / p) / k;
    var kk = ban ? ln(2) / H : k;
    return {
      text: ban ? T`Một chất phóng xạ có chu kỳ bán rã $${H}$ ngày. Sau bao nhiêu ngày thì còn $${p}\%$?` : T`Một chất phân rã theo $y=y_0e^{-${f(k)}t}$, $t$ tính bằng ngày. Sau bao nhiêu ngày thì còn $${p}\%$?`, p: { k: kk, p: p }, so: { d: 2, sau: ' ngày' }, dung: t,
      sai: [[ln(100 / (100 - p)) / kk, T`Đó là lúc MẤT $${p}\%$. Đề hỏi CÒN $${p}\%$.`], [(1 - p / 100) / kk, 'Tính như giảm đều.'], [ban ? H * 100 / p / 2 : ln(2) / k, ban ? 'Dùng tam suất.' : 'Đó là lúc còn một nửa.'], [Math.log10(100 / p) / kk, T`Bấm nhầm $\log$, phải là $\ln$.`], [2 * t, 'Nhân dư 2.']],
      doc: T`Còn $${p}\%$ nghĩa là $\dfrac{y}{y_0}=${f(p / 100)}$.`,
      steps: [['Viết điều đề hỏi.', ban ? T`\left(\tfrac12\right)^{t/${H}}=${f(p / 100)}` : T`e^{-${f(k)}t}=${f(p / 100)}`, ''], [T`Lấy $\ln$ hai vế.`, ban ? T`t=${H}\cdot\dfrac{\ln ${f(p / 100)}}{\ln 0{,}5}` : T`-${f(k)}t=\ln ${f(p / 100)}`, ''], ['Bấm máy.', T`t\approx${f(t, 2)}`, '']],
      chot: T`Gạch chân chữ CÒN hay MẤT. Còn $${p}\%$ thì lấy $\ln ${f(p / 100)}$.`, may: ban ? H + ' × ln(' + f(p / 100) + ') ÷ ln(0,5) = ' + f(t, 2) : '−ln(' + f(p / 100) + ') ÷ ' + f(k) + ' = ' + f(t, 2),
      hinh: ve(function (x) { return 100 * E(-kk * x); }, t * 1.7, 't', '% còn lại', [['p', 0, 0, 100, '100%', 'a'], ['h', 0, p, p + '%', 'x'], ['p', 3, t, p, 't ≈ ' + f(t, 2).replace('{,}', ','), 'g']])
    };
  });
  K('t08', function (r) {
    var C = r.c([[3, 2], [4, 2], [4, 3], [5, 4], [5, 2]]), n = r.i(2, 3), n0 = r.i(2, 6), x0 = 0, i, ti = C[0] / C[1];
    for (i = r.i(1, 12) * 100; i < 9000; i += 100) if (nguyen(i * P(ti, n))) { x0 = i; break; }
    if (!x0) return null;
    var y0 = Math.round(x0 * P(ti, n)), t = n * n0, chu = { 2: 'gấp đôi', 3: 'gấp ba', 4: 'gấp bốn', 5: 'gấp năm' };
    return {
      text: T`Quần thể $X$ có $${x0}$ con, cứ $${n0}$ giờ thì ${chu[C[0]]}. Quần thể $Y$ có $${y0}$ con, cứ $${n0}$ giờ thì ${chu[C[1]]}. Sau bao nhiêu giờ thì bằng nhau?`, p: { x0: x0, y0: y0, m1: C[0], m2: C[1], n0: n0 }, so: { d: 0, sau: ' giờ' }, dung: t,
      sai: [[n, T`Đó là số LẦN, mỗi lần $${n0}$ giờ.`], [t + n0, 'Đếm dư một lần.'], [t - n0, 'Đếm thiếu một lần.'], [2 * t, 'Nhân dư 2.'], [t + 1, 'Lệch một giờ.']],
      doc: T`Mỗi $${n0}$ giờ $X$ nhân $${C[0]}$, $Y$ nhân $${C[1]}$. Tức $X$ đuổi kịp thêm $\dfrac{${C[0]}}{${C[1]}}$ lần.`,
      steps: [['Cho hai bên bằng nhau.', T`${x0}\cdot${C[0]}^{n}=${y0}\cdot${C[1]}^{n}`, T`$n$ là số lần $${n0}$ giờ.`], ['Dồn lũy thừa về một bên.', T`\left(\dfrac{${C[0]}}{${C[1]}}\right)^{n}=\dfrac{${y0}}{${x0}}=${f(y0 / x0)}\;\Rightarrow\;n=${n}`, ''], ['Đổi ra giờ.', T`t=${n}\times${n0}=${t}`, '']],
      chot: T`Ra $n$ rồi nhớ nhân lại số giờ của mỗi lần.`,
      hinh: { k: 'tbl', h: ['Giờ'].concat([0, 1, 2, 3].map(function (z) { return String(z * n0); })), r: [['X', x0, C[0]], ['Y', y0, C[1]]].map(function (z) { return [0, '$' + z[0] + '$'].concat([0, 1, 2, 3].map(function (w) { return (w ? '@2|' : '') + (w === n ? '*' : '') + Math.round(z[1] * P(z[2], w)); })); }) }
    };
  });

  /* t09 logistic có thu hoạch */
  K('t09', function (r) {
    var q = r.i(2, 10) / 10, h = r.i(2, 60) / 100, KK = r.i(2, 30) * 100, x = KK * (1 - h / q);
    if (h >= q * 0.8 || !gon(x, 0)) return null;
    return {
      text: T`Quần thể theo $\dfrac{dP}{dt}=${he(q, 'P')}\left(1-\dfrac{P}{${KK}}\right)-${f(h)}P$. Điểm cân bằng dương là`, p: { q: q, h: h, K: KK }, so: { d: 0 }, dung: x,
      sai: [[KK, 'Đó là sức chứa khi KHÔNG có ai bị bắt đi.'], [KK * h / q, T`Đó là phần bị mất. Phải lấy $1$ trừ đi.`], [KK * (1 + h / q), 'Bị bắt đi thì phải ít hơn sức chứa, không thể nhiều hơn.'], [KK * (1 - h), T`Phải trừ $\dfrac{${f(h)}}{${f(q)}}$, không phải trừ thẳng $${f(h)}$.`], [KK / 2, 'Đó là chỗ tăng nhanh nhất.']],
      doc: T`Cho vế phải bằng $0$, chia bỏ $P$ (vì $P\ne0$).`,
      steps: [[T`Cho bằng $0$ rồi bỏ $P$.`, T`${f(q)}\left(1-\dfrac{P}{${KK}}\right)=${f(h)}`, ''], ['Chuyển vế.', T`1-\dfrac{P}{${KK}}=\dfrac{${f(h)}}{${f(q)}}=${f(h / q)}`, ''], ['Giải.', T`P=${KK}\,(1-${f(h / q)})=${f(x)}`, '']],
      chot: T`Bắt theo tỉ lệ $h$: cân bằng tụt từ $K$ xuống $K\left(1-\dfrac hr\right)$.`,
      hinh: { k: 'plot', x: [0, KK * 1.05, 'P'], y: [0, q * KK / 4 * 1.5, 'mỗi năm'], xt: SINH.vach(0, KK, 4), yt: SINH.vach(0, q * KK / 4 * 1.4, 3), h: 220, e: [['f', 0, function (z) { return q * z * (1 - z / KK); }, 'g', 'sinh thêm'], ['f', 1, function (z) { return h * z; }, 'd', 'bắt đi'], ['p', 3, x, h * x, f(x), 'r']] }
    };
  });
  K('t09', function (r) {
    var a = r.i(1, 8) * 10, b = a + r.i(2, 12) * 10, KK = a + b, q = r.i(1, 10) / 10, H = q * a * b / KK;
    if (!gon(H, 1)) return null;
    return {
      text: T`Hồ cá theo $\dfrac{dP}{dt}=${he(q, 'P')}\left(1-\dfrac{P}{${KK}}\right)-${f(H)}$ (mỗi năm bắt cố định $${f(H)}$ con). Điểm cân bằng ỔN ĐỊNH là`, p: { q: q, K: KK, H: H }, so: { d: 0 }, dung: b,
      sai: [[a, 'Đó là điểm KHÔNG ổn định: ít hơn mức này là đàn cá chết hết.'], [KK, 'Đó là sức chứa khi không bắt con nào.'], [KK / 2, 'Đó là chỗ sinh nhanh nhất, chưa phải cân bằng.'], [KK - H, 'Trừ thẳng số cá bắt, không đúng.']],
      doc: T`Cho vế phải bằng $0$ được phương trình bậc 2. Hai nghiệm thì nghiệm LỚN ổn định.`,
      steps: [[T`Cho bằng $0$ rồi nhân lên.`, T`P^2-${KK}P+${f(H * KK / q)}=0`, T`Nhân hai vế với $-\dfrac{${KK}}{${f(q)}}$.`], ['Giải bậc 2.', T`P=${a}\quad\text{hoặc}\quad P=${b}`, 'MENU, Equation, bậc 2.'], ['Chọn nghiệm lớn.', T`P^*=${b}`, 'Đông hơn thì chết bớt, ít hơn một chút thì sinh thêm, nên bị hút về đây.']],
      chot: 'Bắt cố định: hai nghiệm. Lớn là chỗ đậu, nhỏ là bờ vực.',
      hinh: { k: 'plot', x: [0, KK * 1.05, 'P'], y: [0, q * KK / 4 * 1.35, 'mỗi năm'], xt: SINH.vach(0, KK, 4), yt: SINH.vach(0, q * KK / 4 * 1.3, 3), h: 220, e: [['f', 0, function (z) { return q * z * (1 - z / KK); }, 'g', 'sinh thêm'], ['h', 1, H, 'bắt ' + f(H), 'd'], ['p', 2, a, H, String(a), 'd'], ['p', 2, b, H, String(b), 'r']] }
    };
  });
  K('t09', function (r) {
    var q = r.i(1, 12) / 10, KK = r.i(2, 40) * 100, H = q * KK / 4;
    return {
      text: T`Đàn cá theo $\dfrac{dP}{dt}=${he(q, 'P')}\left(1-\dfrac{P}{${KK}}\right)-H$, $H$ là số cá bắt cố định mỗi năm. $H$ lớn nhất mà đàn cá vẫn giữ được là`, p: { q: q, K: KK }, so: { d: 1 }, dung: H,
      sai: [[q * KK / 2, T`Quên bình phương một nửa: $\tfrac12\cdot\tfrac12=\tfrac14$.`], [KK / 2, 'Đó là SỐ CÁ lúc sinh nhanh nhất, chưa phải số cá bắt.'], [q * KK, 'Quá tay: đàn cá không sinh kịp.'], [KK / 4, T`Quên nhân $r=${f(q)}$.`]],
      doc: T`Bắt nhiều nhất bằng số cá sinh thêm nhiều nhất. Sinh nhiều nhất ở $P=K/2$.`,
      steps: [['Đỉnh nằm ở nửa sức chứa.', T`P=\dfrac{${KK}}{2}=${KK / 2}`, ''], ['Lúc đó mỗi năm sinh thêm.', T`${f(q)}\cdot${KK / 2}\cdot\left(1-\tfrac12\right)=${f(H)}`, ''], ['Bắt hơn số này thì không còn điểm cân bằng nào.', T`H_{\max}=\dfrac{rK}{4}=${f(H)}`, '']],
      chot: T`$H_{\max}=\dfrac{rK}{4}$.`, may: f(q) + ' × ' + KK + ' ÷ 4 = ' + f(H),
      hinh: { k: 'plot', x: [0, KK * 1.05, 'P'], y: [0, H * 1.35, 'mỗi năm'], xt: SINH.vach(0, KK, 4), yt: SINH.vach(0, H * 1.3, 3), h: 220, e: [['f', 0, function (z) { return q * z * (1 - z / KK); }, 'g', 'sinh thêm'], ['p', 2, KK / 2, H, 'đỉnh', 'r'], ['h', 3, H, 'H = ' + f(H).replace('{,}', ','), 'd']] }
    };
  });

  /* t10 xác định r */
  K('t10', function (r) {
    var C = r.i(0, 2), p = r.i(2, 45), b = r.i(2, 30) * 5, m = r.c([[12, 'hằng tháng', 'tháng'], [4, 'hằng quý', 'quý'], [2, 'nửa năm một lần', 'nửa năm']]), j = r.c([6, 8, 9, 12, 15, 18, 24]), D, de, sai, vi;
    if (C === 0) { D = 1 - p / 100; de = T`Hồ nước mất $${p}\%$ chất ô nhiễm mỗi giờ và nhận thêm $${b}$ kg mỗi giờ: $a_{n+1}=r\,a_n+${b}$. Hệ số $r$ bằng`; sai = [[p / 100, T`Đó là phần MẤT. $r$ là phần CÒN LẠI.`], [1 + p / 100, 'Mất đi thì phải trừ.'], [b / 100, T`$${b}$ là số cộng thêm $b$, không dính tới $r$.`], [p / 100 + 0.1, 'Tính nhầm.']]; vi = T`Mất $${p}\%$ thì còn $${100 - p}\%$.`; } else if (C === 1) { D = 1 + p / 100; de = T`Đàn thú tăng $${p}\%$ mỗi năm và bị bắt cố định $${b}$ con mỗi năm: $a_{n+1}=r\,a_n-${b}$. Hệ số $r$ bằng`; sai = [[p / 100, T`Quên cộng $1$: con cũ vẫn còn đó.`], [1 - p / 100, 'Tăng thì phải cộng.'], [b / 100, T`$${b}$ là số trừ đi, không dính tới $r$.`], [1 + p / 1000, 'Lệch dấu phẩy.']]; vi = T`Con cũ là $1$, thêm $${p}\%$.`; } else { D = 1 + j / 100 / m[0]; de = T`Gửi tiết kiệm lãi $${j}\%$/năm, gộp ${m[1]}. $a_n$ là số tiền sau $n$ ${m[2]}, không gửi thêm. $a_{n+1}=r\,a_n$ với $r$ bằng`; sai = [[1 + j / 100, T`Đó là hệ số cả năm. Mỗi ${m[2]} chỉ được $${j}\%:${m[0]}$.`], [j / 100 / m[0], T`Quên cộng $1$.`], [j / 100, T`Quên chia $${m[0]}$ và quên cộng $1$.`], [1 - j / 100 / m[0], 'Tiền gửi thì phải tăng.']]; vi = T`Một năm có $${m[0]}$ ${m[2]}.`; }
    return {
      text: de, p: { C: C, pc: p, j: j, m: m[0] }, so: { d: 4, gan: 0.004 }, dung: D, sai: sai, doc: T`$r$ trả lời câu: sau một bước, phần CŨ còn lại bằng mấy lần lúc trước?`,
      steps: [['Tìm phần thay đổi mỗi bước.', C === 2 ? T`${j}\%:${m[0]}=${f(j / m[0])}\%` : T`${p}\%=${f(p / 100)}`, ''], [C ? 'Tăng thì cộng vào 1.' : 'Mất thì lấy 1 trừ.', T`r=1${C ? '+' : '-'}${f(C === 2 ? j / 100 / m[0] : p / 100)}=${f(D)}`, vi]],
      chot: T`Tăng: $1+$. Mất: $1-$. Số cộng thêm cố định là $b$, đừng cho vào $r$.`,
      hinh: { k: 'bar', max: Math.max(1, D), r: [[0, 'Trước', 1, '1', 'x'], [2, 'Sau một bước', D, f(D).replace('{,}', ','), 'r']] }
    };
  });

  /* t11 nghiệm dạng đóng */
  K('t11', function (r) {
    var q = r.i(2, 5), s = r.i(1, 6), b = s * (q - 1), u0 = r.i(1, 7), N = r.c([10, 20, 30, 50, 100]), C = u0 + s;
    if (s === u0) return null;
    function w(c, n, d) { return '$' + (c === 1 ? '' : c + T`\cdot `) + q + '^{' + n + '}' + (d ? cong(d) : '') + '$'; }
    return {
      text: T`Cho $u_n=${q}u_{n-1}+${b}$ với $u_0=${u0}$. Tìm $u_{${N}}$.`, p: { q: q, b: b, u0: u0, N: N, C: C, s: s }, dung: w(C, N, -s),
      sai: [[w(C, N - 1, -s), T`Đếm từ $u_0$ tới $u_{${N}}$ là đủ $${N}$ bước, số mũ là $${N}$.`], [w(C, N, s), T`Nhầm dấu: thử $n=0$ phải ra $${u0}$.`], [w(u0, N, -s), T`Thử $n=0$ ra $${u0 - s}$, không phải $${u0}$.`], [w(u0, N, b), T`Cộng $b$ một lần thôi là thiếu, mỗi bước đều cộng.`]],
      doc: T`Tìm chỗ đứng yên $x^*$, rồi $u_n=(u_0-x^*)r^n+x^*$.`,
      steps: [['Chỗ đứng yên.', T`x=${q}x+${b}\;\Rightarrow\;x^*=-${s}`, ''], ['Khoảng cách tới đó lúc đầu.', T`u_0-x^*=${u0}-(-${s})=${C}`, ''], [T`Mỗi bước khoảng cách nhân $${q}$.`, T`u_{${N}}=${C}\cdot${q}^{${N}}-${s}`, T`Thử $n=0$: $${C}-${s}=${u0}$, đúng.`]],
      chot: T`Thử $n=0$ vào từng đáp án: loại ngay cái không ra $u_0$.`,
      hinh: { k: 'tbl', h: ['$n$', '0', '1', '2'], r: [[0, '$u_n$', String(u0), '@1|' + (q * u0 + b), '@1|' + (q * (q * u0 + b) + b)], [3, 'công thức'].concat([0, 1, 2].map(function (n) { return '*' + (C * P(q, n) - s); }))] }
    };
  });

  /* t12 trả góp */
  K('t12', function (r) {
    var V = r.i(1, 30) * 500, j = r.c([6, 9, 12, 15, 18, 24]), n = r.c([6, 10, 12, 18, 24, 36, 48]), i = j / 1200, x = V * i / (1 - P(1 + i, -n));
    return {
      text: T`Vay $${V}$ USD, lãi $${j}\%$/năm gộp hằng tháng, trả đều trong $${n}$ tháng. Mỗi tháng trả bao nhiêu USD?`, p: { V: V, j: j, n: n }, so: { d: 2, gan: 0.012 }, dung: x,
      sai: [[V / n, 'Chia đều tiền gốc, quên lãi.'], [V / n + V * i, 'Tính lãi trên cả số vay suốt kỳ. Trả bớt rồi thì nợ phải giảm.'], [V * P(1 + i, n) / n, 'Để lãi chồng tới cuối rồi mới chia.'], [V * i, 'Đó mới là tiền lãi tháng đầu.']],
      doc: T`$a_{k+1}=(1+i)a_k-x$, muốn $a_{${n}}=0$.`,
      steps: [['Lãi tháng.', T`i=\dfrac{${j}\%}{12}=${f(i)}`, ''], ['Công thức trả đều.', T`x=\dfrac{V\,i}{1-(1+i)^{-n}}=\dfrac{${V}\cdot${f(i)}}{1-${f(1 + i)}^{-${n}}}`, ''], ['Bấm máy.', T`x\approx${f(x, 2)}`, T`Kiểm nhanh: phải lớn hơn $${V}:${n}=${f(V / n, 2)}$.`]],
      chot: T`Đáp án đúng luôn lớn hơn gốc chia đều một chút.`, may: V + ' × ' + f(i) + ' ÷ (1 − ' + f(1 + i) + '^(−' + n + ')) = ' + f(x, 2)
    };
  });
  K('t12', function (r) {
    var V = r.i(2, 30) * 500, j = r.c([12, 18, 24]), i = j / 1200, X = Math.round(V / r.i(10, 40) / 10) * 10, L = V * i / X;
    if (X <= 0 || L >= 0.7) return null;
    var c = -ln(1 - L) / ln(1 + i), n = Math.ceil(c - 1e-9);
    if (n - c < 0.05 || n - c > 0.95) return null;
    return {
      text: T`Vay $${V}$ USD, lãi $${j}\%$/năm gộp hằng tháng, mỗi tháng trả $${X}$ USD (tháng cuối có thể trả ít hơn). Sau bao nhiêu tháng thì hết nợ?`, p: { V: V, j: j, X: X }, so: { d: 0, sau: ' tháng' }, dung: n,
      sai: [[Math.ceil(V / X), 'Chia thẳng, quên nợ còn sinh lãi.'], [n - 1, 'Tháng này vẫn còn nợ một ít.'], [n + 1, 'Trả xong từ tháng trước rồi.'], [Math.ceil(V / (X - V * i)), 'Coi tháng nào cũng chỉ trả được gốc như tháng đầu.'], [n + 3, 'Tính nhầm.']],
      doc: T`$a_{k+1}=${f(1 + i)}a_k-${X}$. Hỏi khi nào $a_k\le0$.`,
      steps: [[T`Cho $a_n=0$.`, T`${f(1 + i)}^{-n}=1-\dfrac{${V}\cdot${f(i)}}{${X}}=${f(1 - L)}`, ''], [T`Lấy $\ln$.`, T`n=\dfrac{-\ln ${f(1 - L)}}{\ln ${f(1 + i)}}\approx${f(c, 2)}`, ''], ['Làm tròn LÊN.', T`n=${n}`, 'Tháng lẻ vẫn phải trả một lần nữa.']],
      chot: 'Số tháng luôn làm tròn lên, kể cả khi lẻ một chút xíu.', may: '−ln(1 − ' + V + '×' + f(i) + '÷' + X + ') ÷ ln(' + f(1 + i) + ') = ' + f(c, 2)
    };
  });

  /* t13 logistic: có 2 mốc, hỏi mốc sau */
  K('t13', function (r) {
    var KK = r.i(2, 30) * 100, a = r.c([19, 9, 4]), b = r.c([4, 3, 2.5, 2, 1.5, 1]);
    if (b >= a * 0.7) return null;
    var p0 = KK / (1 + a), p1 = KK / (1 + b), n = r.i(2, 3), c = a * P(b / a, n), x = KK / (1 + c);
    if (!gon(p0, 0) || !gon(p1, 0)) return null;
    return {
      text: T`Hồ chứa tối đa $${KK}$ con cá. Thả $${f(p0)}$ con, sau một năm có $${f(p1)}$ con, tăng theo logistic. Năm thứ $${n}$ có khoảng bao nhiêu con?`, p: { K: KK, p0: p0, p1: p1, n: n }, so: { d: 0 }, dung: x,
      sai: [[p0 * P(p1 / p0, n), 'Tính như tăng mũ, vượt cả sức chứa hoặc nhanh quá.'], [p0 + n * (p1 - p0), 'Tính như tăng đều.'], [KK, 'Sắp đầy chứ chưa đầy.'], [KK / (1 + b), 'Đó là năm thứ nhất.'], [KK / (1 + a * P(b / a, n + 1)), 'Đếm dư một năm.']],
      doc: T`Tính $A=\dfrac{K-P}{P}$. Mỗi năm $A$ nhân cùng một số.`,
      steps: [[T`Tính $A=\dfrac{K-P}{P}$ ở hai mốc.`, T`A_0=${f(a)},\qquad A_1=${f(b)}`, ''], [T`Mỗi năm $A$ nhân $\dfrac{A_1}{A_0}$.`, T`A_{${n}}=${f(a)}\cdot\left(\dfrac{${f(b)}}{${f(a)}}\right)^{${n}}\approx${f(c)}`, ''], ['Đổi ngược về số cá.', T`P=\dfrac{K}{1+A_{${n}}}=\dfrac{${KK}}{1+${f(c)}}\approx${f(x, 0)}`, '']],
      chot: T`Đổi sang $A=\dfrac{K-P}{P}$ thì logistic thành phép nhân đều.`, may: KK + ' ÷ (1 + ' + f(c) + ') = ' + f(x, 0),
      hinh: ve(function (t) { return KK / (1 + a * P(b / a, t)); }, 6, 'năm', 'P', [['p', 0, 0, p0, f(p0), 'a'], ['p', 0, 1, p1, f(p1), 'a'], ['h', 0, KK, 'K = ' + KK, 'x'], ['p', 3, n, x, f(x, 0), 'g']])
    };
  });

  /* t14 bậc 3 */
  K('t14', function (r) {
    var R = r.lay([-4, -3, -2, -1, 1, 2, 3, 4], 3), m = R.slice().sort(function (a, b) { return Math.abs(b) - Math.abs(a); }), kieu = r.i(0, 1);
    if (Math.abs(m[0]) === Math.abs(m[1])) return null;
    var s1 = R[0] + R[1] + R[2], s2 = R[0] * R[1] + R[0] * R[2] + R[1] * R[2], s3 = R[0] * R[1] * R[2], c = [s1, -s2, s3];
    function vt(L, B) { var s = ''; L.forEach(function (a, i) { if (a) s += he(a, B[i], !!s); }); return s || '0'; }
    function dt(L) { return T`$\lambda^3${L.map(function (a, i) { return !a ? '' : i === 2 ? cong(a) : he(a, [T`\lambda^2`, T`\lambda`][i], 1); }).join('')}=0$`; }
    var de = T`Cho $x_{n+3}=${vt(c, ['x_{n+2}', 'x_{n+1}', 'x_n'])}$.`, da = dt([-c[0], -c[1], -c[2]]), sx = R.slice().sort(function (a, b) { return a - b; });
    if (kieu) return {
      text: de + ' Phương trình đặc trưng là', p: { c: c, R: R, kieu: 1 }, dung: da,
      sai: [[dt(c), 'Quên đổi dấu khi chuyển vế.'], [dt([-c[0], -c[1], c[2]]), 'Sai dấu số cuối.'], [dt([-c[1], -c[0], -c[2]]), T`Đặt nhầm chỗ: $x_{n+2}$ ứng với $\lambda^2$.`], [dt([-c[0], c[1], -c[2]]), T`Sai dấu ở $\lambda$.`]],
      doc: T`Thay $x_{n+3}\to\lambda^3$, $x_{n+2}\to\lambda^2$, $x_{n+1}\to\lambda$, $x_n\to1$ rồi chuyển hết về một vế.`,
      steps: [['Thay chỉ số bằng số mũ.', T`\lambda^3=${vt(c, [T`\lambda^2`, T`\lambda`, ''])}`, ''], ['Chuyển vế, đổi dấu.', da.slice(1, -1), T`Thiếu $x_{n+2}$ hay $x_{n+1}$ thì bỏ luôn bậc đó.`]],
      chot: 'Mọi số chuyển vế đều đổi dấu.'
    };
    return {
      text: de + T` Về lâu dài $x_n$ lớn theo thành phần nào?`, p: { c: c, R: R, kieu: 0 }, dung: '$' + luy(m[0], 'n') + '$',
      sai: [['$' + luy(m[1], 'n') + '$', T`$|${f(m[1])}|$ nhỏ hơn $|${f(m[0])}|$. So bằng trị tuyệt đối, không so dấu.`], ['$' + luy(m[2], 'n') + '$', T`$|${f(m[2])}|$ nhỏ hơn $|${f(m[0])}|$.`], ['$' + luy(Math.abs(m[0]) + 1, 'n') + '$', 'Không phải nghiệm của phương trình đặc trưng.']],
      doc: 'Giải phương trình đặc trưng bậc 3, lấy nghiệm có trị tuyệt đối lớn nhất.',
      steps: [['Phương trình đặc trưng.', da.slice(1, -1), ''], ['Giải bằng máy.', T`\lambda=${sx.map(function (z) { return f(z); }).join(T`,\;`)}`, 'MENU, Equation, bậc 3.'], ['Lấy trị tuyệt đối lớn nhất.', T`|${f(m[0])}|=${Math.abs(m[0])}`, 'Cái lớn nhất nuốt hết mấy cái kia.']],
      chot: T`So $|\lambda|$, đừng so $\lambda$: $-3$ thắng $2$.`,
      hinh: { k: 'bar', max: Math.abs(m[0]), r: m.map(function (z) { return [2, 'λ = ' + z, Math.abs(z), '|λ| = ' + Math.abs(z), z === m[0] ? 'g' : 'x']; }) }
    };
  });

  /* t15 Leslie */
  K('t15', function (r) {
    var l = r.c([0.8, 0.9, 1.2, 1.5, 2, 2.5, 3]), m = r.c([0.2, 0.3, 0.5, 1, 1.5]), c = r.c([0.4, 0.5, 0.6, 0.8, 1]), a = l - m, b = l * m / c;
    if (a <= 0 || !gon(a, 2) || !gon(b, 2) || Math.abs(a - l) < 0.05) return null;
    return {
      text: T`Đàn thú chia hai nhóm tuổi, ma trận Leslie $L=\begin{pmatrix}${f(a)}&${f(b)}\\${f(c)}&0\end{pmatrix}$. Về lâu dài mỗi chu kỳ tổng đàn nhân với bao nhiêu?`, p: { a: a, b: b, c: c }, so: { d: 2 }, dung: l,
      sai: [[a, 'Chỉ nhìn góc trên trái, bỏ quên nhóm trưởng thành.'], [a + b, 'Cộng hàng đầu lại không ra tốc độ tăng.'], [m, 'Đó là trị tuyệt đối của nghiệm nhỏ.'], [b * c, T`Đó là tích $b\cdot c$ trong phương trình, chưa giải.`], [l + 0.5, 'Giải bậc 2 nhầm.']],
      doc: T`Giải $\lambda^2-${f(a)}\lambda-${f(b)}\cdot${f(c)}=0$, lấy nghiệm dương.`,
      steps: [['Phương trình đặc trưng.', T`\lambda^2-${f(a)}\lambda-${f(b * c)}=0`, T`Góc dưới phải là $0$ nên chỉ còn $\lambda^2-a\lambda-bc$.`], ['Giải.', T`\lambda=${f(l)}\quad\text{hoặc}\quad\lambda=-${f(m)}`, ''], ['Lấy nghiệm lớn nhất.', T`\lambda=${f(l)}`, l > 1 ? T`Lớn hơn $1$: đàn tăng.` : T`Nhỏ hơn $1$: đàn teo dần.`]],
      chot: T`Leslie $2\times2$: $\lambda^2-a\lambda-bc=0$, lấy nghiệm dương. Trên $1$ là tăng, dưới $1$ là teo.`
    };
  });

  /* t16 y' = -ky + b */
  K('t16', function (r) {
    var k = r.c([0.2, 0.25, 0.4, 0.5, 2, 3, 4, 5]), x = r.i(1, 20), b = k * x, y0 = r.i(1, 30), kieu = r.i(0, 1);
    if (kieu) {
      var tl = r.c([2, 4, 5, 8, 10]), y1 = r.i(1, 6), t = ln(tl) / k; y0 = y1 * tl;
      return {
        text: T`Cho $\dfrac{dy}{dt}=-${f(k)}y$, $y(0)=${y0}$. Sau bao lâu thì $y=${y1}$?`, p: { k: k, y0: y0, y1: y1, kieu: 1 }, so: { d: 2 }, dung: t,
        sai: [[ln(tl) * k, T`Nhân với $k$. Phải chia.`], [(y0 - y1) / k, 'Tính như giảm đều.'], [ln(2) / k, 'Đó là lúc còn một nửa.'], [tl / k, T`Quên $\ln$.`], [Math.log10(tl) / k, T`Bấm nhầm $\log$.`]],
        doc: T`$y=${y0}e^{-${f(k)}t}$.`, steps: [['Viết nghiệm.', T`y=${y0}\,e^{-${f(k)}t}`, ''], [T`Cho bằng $${y1}$.`, T`e^{-${f(k)}t}=\dfrac{${y1}}{${y0}}=\dfrac1{${tl}}`, ''], [T`Lấy $\ln$.`, T`t=\dfrac{\ln ${tl}}{${f(k)}}\approx${f(t, 2)}`, '']],
        chot: T`$t=\dfrac{\ln(\text{đầu}/\text{sau})}{k}$.`, may: 'ln(' + tl + ') ÷ ' + f(k) + ' = ' + f(t, 2), hinh: ve(function (z) { return y0 * E(-k * z); }, t * 1.7, 't', 'y', [['p', 0, 0, y0, String(y0), 'a'], ['h', 0, y1, String(y1), 'x'], ['p', 3, t, y1, 't ≈ ' + f(t, 2).replace('{,}', ','), 'g']])
      };
    }
    if (y0 === x || !gon(b, 2) || b === x) return null;
    return {
      text: T`Cho $\dfrac{dy}{dt}=-${f(k)}y+${f(b)}$, $y(0)=${y0}$. Khi $t\to\infty$ thì $y(t)$ tiến về`, p: { k: k, b: b, y0: y0, kieu: 0 }, so: { d: 2, duong: 0 }, dung: x,
      sai: [[0, T`Chỉ đúng khi không có $+${f(b)}$.`], [b, T`Quên chia cho $${f(k)}$.`], [y0, 'Đó là giá trị lúc đầu.'], [k / b, 'Chia ngược.'], [b * k, 'Nhân thay vì chia.']],
      doc: T`Về lâu dài $y$ đứng yên, tức $\dfrac{dy}{dt}=0$.`, steps: [[T`Cho vế phải bằng $0$.`, T`-${f(k)}y+${f(b)}=0`, ''], ['Giải.', T`y=\dfrac{${f(b)}}{${f(k)}}=${f(x)}`, ''], [T`Trước $y$ là số âm nên bị hút về đó.`, T`\lim_{t\to\infty}y=${f(x)}`, 'Bắt đầu ở đâu cũng vậy.']],
      chot: T`$y'=-ky+b$ thì đích là $\dfrac bk$.`, hinh: ve(function (z) { return x + (y0 - x) * E(-k * z); }, 5 / k, 't', 'y', [['p', 0, 0, y0, String(y0), 'a'], ['h', 2, x, String(x), 'x']], { at: 3 })
    };
  });

  /* t17 Lotka-Volterra */
  function lv(r) {
    var a = r.i(1, 6), b = r.c([0.1, 0.2, 0.25, 0.5, 1]), c = r.i(1, 6), d = r.c([0.1, 0.2, 0.25, 0.5, 1]), x = c / d, y = a / b;
    if (!nguyen(x) || !nguyen(y) || x === y || x === a || y === c) return null;
    return { a: a, b: b, c: c, d: d, x: x, y: y, he: T`$x'=${he(a, 'x')}-${he(b, 'xy')}$, $y'=-${he(c, 'y')}+${he(d, 'xy')}$` };
  }
  K('t17', function (r) {
    var o = lv(r); if (!o) return null;
    function c2(x, y) { return T`$(${f(x)};\,${f(y)})$`; }
    return {
      text: T`Thỏ $x$ và cáo $y$ theo hệ ${o.he}. Điểm cân bằng có cả hai loài là $(x;y)=$`, p: { a: o.a, b: o.b, c: o.c, d: o.d }, dung: c2(o.x, o.y),
      sai: [[c2(o.y, o.x), T`Đảo chỗ: số thỏ lấy từ phương trình của CÁO.`], [c2(o.a, o.c), 'Quên chia cho hệ số gặp nhau.'], [c2(o.a / o.d, o.c / o.b), 'Lấy nhầm mẫu số của phương trình kia.'], [T`$(0;\,0)$`, 'Tại đó cả hai loài đều hết.']],
      doc: T`Cho từng vế phải bằng $0$ rồi bỏ $x$, bỏ $y$ ra ngoài.`,
      steps: [[T`Từ $x'=0$, bỏ $x$ ra ngoài.`, T`${o.a}-${he(o.b, 'y')}=0\;\Rightarrow\;y=${f(o.y)}`, ''], [T`Từ $y'=0$, bỏ $y$ ra ngoài.`, T`-${o.c}+${he(o.d, 'x')}=0\;\Rightarrow\;x=${f(o.x)}`, ''], ['Ghép đúng thứ tự.', T`(x;y)=(${f(o.x)};\,${f(o.y)})`, '']],
      chot: T`Chéo nhau: phương trình thỏ cho số CÁO, phương trình cáo cho số THỎ.`,
      hinh: { k: 'plot', x: [0, o.x * 2, 'thỏ x'], y: [0, o.y * 2, 'cáo y'], xt: SINH.vach(0, o.x * 2, 4), yt: SINH.vach(0, o.y * 2, 4), h: 220, e: [['h', 1, o.y, "x' = 0", 'b'], ['v', 2, o.x, "y' = 0", 'r'], ['p', 3, o.x, o.y, '(' + o.x + '; ' + o.y + ')', 'g']] }
    };
  });
  K('t17', function (r) {
    var o = lv(r); if (!o) return null;
    var x = Math.round(o.x * r.c([0.5, 0.6, 1.5, 2])), y = Math.round(o.y * r.c([0.5, 0.6, 1.5, 2])), dx = o.a * x - o.b * x * y, dy = -o.c * y + o.d * x * y;
    if (!dx || !dy || x === o.x || y === o.y || x < 1 || y < 1) return null;
    var L = ['Thỏ tăng, cáo tăng', 'Thỏ tăng, cáo giảm', 'Thỏ giảm, cáo tăng', 'Thỏ giảm, cáo giảm'], k = (dx > 0 ? 0 : 2) + (dy > 0 ? 0 : 1);
    return {
      text: T`Thỏ $x$ và cáo $y$ theo hệ ${o.he}. Lúc $x=${x}$, $y=${y}$ thì chuyện gì đang xảy ra?`, p: { a: o.a, b: o.b, c: o.c, d: o.d, x: x, y: y }, dung: L[k],
      sai: [0, 1, 2, 3].filter(function (i) { return i !== k; }).map(function (i) { return [L[i], ((i >= 2) !== (k >= 2) ? T`$x'=${f(dx)}$ nên thỏ ${dx > 0 ? 'tăng' : 'giảm'}. ` : '') + ((i % 2) !== (k % 2) ? T`$y'=${f(dy)}$ nên cáo ${dy > 0 ? 'tăng' : 'giảm'}.` : '')]; }),
      doc: T`Thế số vào $x'$ và $y'$. Dương là tăng, âm là giảm.`,
      steps: [[T`Thế vào $x'$.`, T`x'=${o.a}\cdot${x}-${f(o.b)}\cdot${x}\cdot${y}=${f(dx)}`, dx > 0 ? 'Dương: thỏ tăng.' : 'Âm: thỏ giảm.'], [T`Thế vào $y'$.`, T`y'=-${o.c}\cdot${y}+${f(o.d)}\cdot${x}\cdot${y}=${f(dy)}`, dy > 0 ? 'Dương: cáo tăng.' : 'Âm: cáo giảm.']],
      chot: T`Hỏi hướng đi thì chỉ cần thế số, nhìn dấu.`,
      hinh: { k: 'plot', x: [0, o.x * 2.4, 'thỏ x'], y: [0, o.y * 2.4, 'cáo y'], xt: SINH.vach(0, o.x * 2.4, 4), yt: SINH.vach(0, o.y * 2.4, 4), h: 220, e: [['p', 0, x, y, '(' + x + '; ' + y + ')', 'a'], ['g', 1, x, y, x + (dx > 0 ? 1 : -1) * o.x * 0.35, y, dx > 0 ? 'thỏ tăng' : 'thỏ giảm', 'r', { arrow: 1 }], ['g', 2, x, y, x, y + (dy > 0 ? 1 : -1) * o.y * 0.35, dy > 0 ? 'cáo tăng' : 'cáo giảm', 'b', { arrow: 1 }]] }
    };
  });

  /* t18 SIR liên tục */
  function sir(r) { var S = r.i(2, 16) * 50, a = r.c([0.0005, 0.001, 0.002, 0.004, 0.005]), b = S * a; return gon(b, 2) && b < 1.6 && b >= 0.05 ? { a: a, b: b, R: S } : null; }
  K('t18', function (r) {
    var o = sir(r); if (!o) return null;
    var N = Math.round(o.R * r.c([1.25, 1.5, 2, 2.5, 4]) / 10) * 10, vx = r.i(0, 1), pc = (1 - o.R / N) * 100;
    if (vx) return {
      text: T`Thị trấn $${N}$ người, dịch theo $\dfrac{dI}{dt}=${f(o.a)}SI-${f(o.b)}I$. Người đã tiêm thì không mắc. Cần tiêm trước ít nhất bao nhiêu phần trăm để dịch không bùng lên?`, p: { a: o.a, b: o.b, N: N, vx: 1 }, so: { d: 1 }, dung: pc,
      sai: [[o.R / N * 100, 'Đó là phần được phép KHÔNG tiêm.'], [o.b * 100, 'Đó là tỉ lệ khỏi bệnh.'], [50, 'Không có gì bảo là một nửa.'], [pc / 2, 'Chia dư 2.'], [(1 - o.R / N / 2) * 100, 'Tính ngưỡng sai.']],
      doc: T`Dịch không bùng khi $S\le\dfrac{${f(o.b)}}{${f(o.a)}}$.`,
      steps: [['Ngưỡng: số người khỏe tối đa.', T`S\le\dfrac{${f(o.b)}}{${f(o.a)}}=${f(o.R)}`, T`Lúc đó $\dfrac{dI}{dt}\le0$.`], ['Số người phải tiêm.', T`${N}-${f(o.R)}=${f(N - o.R)}`, ''], ['Đổi ra phần trăm.', T`\dfrac{${f(N - o.R)}}{${N}}=${f(pc, 1)}\%`, '']],
      chot: T`Tiêm sao cho số người còn mắc được không quá $\dfrac{\text{khỏi}}{\text{lây}}$.`, hinh: { k: 'bar', max: N, r: [[0, 'Cả thị trấn', N, String(N), 'x'], [1, 'Được để trống', o.R, f(o.R), 'g'], [2, 'Phải tiêm', N - o.R, f(N - o.R), 'r']] }
    };
    return {
      text: T`Dịch theo $\dfrac{dS}{dt}=-${f(o.a)}SI$, $\dfrac{dI}{dt}=${f(o.a)}SI-${f(o.b)}I$, dân số $${N}$. Số ca đang bệnh đạt đỉnh khi $S$ bằng bao nhiêu?`, p: { a: o.a, b: o.b, N: N, vx: 0 }, so: { d: 0 }, dung: o.R,
      sai: [[N / 2, 'Đỉnh dịch không dính gì tới một nửa dân số.'], [N - o.R, 'Đó là số người đã rời nhóm khỏe.'], [o.b * N, 'Nhân nhầm, phải chia hai hệ số.'], [2 * o.R, 'Nhân dư 2.'], [o.R / 2, 'Chia dư 2.']],
      doc: T`Đỉnh là lúc $\dfrac{dI}{dt}=0$.`,
      steps: [[T`Cho $\dfrac{dI}{dt}=0$ rồi bỏ $I$.`, T`${f(o.a)}S-${f(o.b)}=0`, ''], ['Giải.', T`S=\dfrac{${f(o.b)}}{${f(o.a)}}=${f(o.R)}`, T`Trên mức này ca tăng, dưới mức này ca giảm.`]],
      chot: T`Đỉnh dịch: $S=\dfrac{\text{khỏi}}{\text{lây}}$, khỏi cần biết $I$.`, hinh: { k: 'line', x: [0, Math.max(N, o.R * 1.6), 'S'], p: [[o.R, f(o.R), 's', 2, 'đỉnh', 'g']], ar: [[o.R * 0.92, o.R * 0.35, 2, 'g', 'ca giảm'], [o.R * 1.08, o.R * 1.5, 2, 'd', 'ca tăng']] }
    };
  });
  K('t18', function (r) {
    var o = sir(r); if (!o) return null;
    var S0 = Math.round(o.R * r.c([1.5, 1.8, 2, 2.5, 3]) / 10) * 10, I0 = r.i(1, 20) * 5, M = I0 + S0 - o.R + o.R * ln(o.R / S0);
    return {
      text: T`SIR liên tục với $\alpha=${f(o.a)}$ (lây), $\beta=${f(o.b)}$ (khỏi). Ban đầu $S=${S0}$, $I=${I0}$. Số người bệnh cùng lúc nhiều nhất gần nhất với`, p: { a: o.a, b: o.b, S0: S0, I0: I0 }, so: { d: 0 }, dung: M,
      sai: [[I0 + S0 - o.R, T`Quên phần $\ln$: trong lúc dịch chạy đã có người khỏi rồi.`], [o.R, T`Đó là $S$ ở đỉnh, không phải $I$.`], [S0 - o.R, T`Quên $I_0$ và quên phần $\ln$.`], [I0 + S0, 'Đó là coi như ai cũng bệnh cùng lúc.'], [M * 0.8, 'Tính nhầm.']],
      doc: T`Đỉnh ở $S=\rho=\beta/\alpha$. Công thức: $I_{\max}=I_0+S_0-\rho+\rho\ln\dfrac{\rho}{S_0}$.`,
      steps: [['Ngưỡng.', T`\rho=\dfrac{${f(o.b)}}{${f(o.a)}}=${f(o.R)}`, ''], ['Thế công thức đỉnh.', T`I_{\max}=${I0}+${S0}-${f(o.R)}+${f(o.R)}\ln\dfrac{${f(o.R)}}{${S0}}`, T`$\ln$ của số nhỏ hơn $1$ là số ÂM.`], ['Bấm máy.', T`I_{\max}\approx${f(M, 0)}`, '']],
      chot: T`Phần $\ln$ luôn âm, nên đáp án luôn nhỏ hơn $I_0+S_0-\rho$.`, may: I0 + ' + ' + S0 + ' − ' + f(o.R) + ' + ' + f(o.R) + ' × ln(' + f(o.R) + ' ÷ ' + S0 + ') = ' + f(M, 0),
      hinh: { k: 'plot', x: [0, S0 * 1.08, 'S'], y: [0, M * 1.35, 'I'], xt: SINH.vach(0, S0, 4), yt: SINH.vach(0, M * 1.3, 3), h: 220, e: [['p', 0, S0, I0, 'bắt đầu', 'a'], ['v', 1, o.R, 'S = ' + f(o.R), 'x'], ['f', 2, function (s) { return s > S0 || s <= 0 ? NaN : I0 + S0 - s + o.R * ln(s / S0); }, 'r', ''], ['p', 3, o.R, M, 'đỉnh ' + f(M, 0), 'g']] }
    };
  });

  /* t19 ổn định f' */
  K('t19', function (r) {
    var p = r.i(-2, 4), D = r.i(1, 4), q = p + D, m = r.c([0.1, 0.2, 0.25, 0.5, 1, -0.1, -0.2, -0.25, -0.5, -1]), s = Math.abs(m) * D;
    if (Math.abs(s - 2) < 0.05 || s < 0.2 || s > 4.1) return null;
    var B = 1 - m * (p + q), C = m * p * q, fp = 1 - m * D, fq = 1 + m * D, on = [Math.abs(fp) < 1, Math.abs(fq) < 1];
    if (!gon(B, 2) || !gon(C, 2)) return null;
    var L = [T`Chỉ $x=${p}$`, T`Chỉ $x=${q}$`, T`Cả hai: $x=${p}$ và $x=${q}$`, 'Không điểm nào'], k = on[0] ? 0 : on[1] ? 1 : 3;
    var fx = he(m, 'x^2') + (B ? he(B, 'x', 1) : '') + (C ? cong(C) : ''), ct = T`f'(${p})=${f(fp)}`, ct2 = T`f'(${q})=${f(fq)}`;
    return {
      text: T`Cho $x_{n+1}=${fx}$. Điểm cân bằng nào ổn định?`, p: { m: m, B: B, C: C, p: p, q: q }, dung: L[k],
      sai: [0, 1, 2, 3].filter(function (i) { return i !== k; }).map(function (i) { return [L[i], i === 3 ? T`$${on[0] ? ct : ct2}$ có trị tuyệt đối nhỏ hơn $1$ nên ổn định.` : i === 0 ? T`$${ct}$, trị tuyệt đối không nhỏ hơn $1$.` : T`$${on[1] ? ct : ct2}$, trị tuyệt đối không nhỏ hơn $1$.`]; }),
      doc: T`Giải $x=f(x)$ ra điểm cân bằng, rồi thế vào $f'(x)$. Ổn định khi $|f'|<1$.`,
      steps: [[T`Giải $x=f(x)$.`, T`${fx}=x\;\Rightarrow\;x=${p},\;x=${q}`, ''], ['Đạo hàm.', T`f'(x)=${he(2 * m, 'x')}${B ? cong(B) : ''}`, ''], ['Thế từng điểm.', T`${ct},\qquad ${ct2}`, k === 3 ? 'Cả hai đều bị đẩy ra.' : T`Chỉ $x=${k ? q : p}$ có $|f'|<1$.`]],
      chot: T`Rời rạc so $|f'|$ với $1$. Đừng nhầm với liên tục (so $f'$ với $0$).`,
      hinh: { k: 'tbl', h: ['Điểm', "$f'$", "$|f'|<1$?"], r: [[1, '$' + p + '$', '@3|$' + f(fp) + '$', '@3|' + (on[0] ? '*ổn định' : '!không')], [1, '$' + q + '$', '@3|$' + f(fq) + '$', '@3|' + (on[1] ? '*ổn định' : '!không')]] }
    };
  });

  /* t26 logistic rời rạc */
  K('t26', function (r) {
    var L = ['Tắt dần về $0$', 'Tiến về một số khác $0$', 'Nhảy qua lại giữa hai số', 'Chạy loạn, không lặp lại'], k = r.i(0, 3), q = [r.i(3, 9) / 10, r.i(13, 28) / 10, r.i(31, 34) / 10, r.c([3.8, 3.9])][k], x0 = r.i(2, 8) / 10, a = 1 - 1 / q;
    if (Math.abs(x0 - a) < 0.03) return null;
    var kh = [T`$r<1$`, T`$1<r<3$`, T`$3<r<3{,}45$`, T`$r$ gần $4$`], S = day(function (x) { return q * x * (1 - x); }, x0, 24);
    return {
      text: T`Cho $x_{n+1}=${f(q)}\,x_n(1-x_n)$, $x_0=${f(x0)}$. Về lâu dài dãy sẽ thế nào?`, p: { q: q, x0: x0 }, dung: L[k], sai: [0, 1, 2, 3].filter(function (i) { return i !== k; }).map(function (i) { return [L[i], T`Kiểu này cần ${kh[i]}. Ở đây $r=${f(q)}$.`]; }),
      doc: T`Chỉ cần nhìn $r=${f(q)}$ nằm ở khúc nào.`,
      steps: [[T`Đọc $r$.`, T`r=${f(q)}`, ''], ['Tra bốn khúc.', T`0\;\xrightarrow{\text{tắt}}\;1\;\xrightarrow{\text{về }1-\frac1r}\;3\;\xrightarrow{\text{nhảy 2 số}}\;3{,}45\;\cdots\;4`, ''], ['Rơi vào khúc ' + ['đầu', 'hai', 'ba', 'cuối'][k] + '.', k === 1 ? T`x^*=1-\dfrac1{${f(q)}}\approx${f(a, 3)}` : '', L[k] + '.']],
      chot: T`Thuộc ba mốc: $1$, $3$, $3{,}45$.`,
      hinh: { k: 'plot', x: [0, 24, 'n'], y: [0, 1.05, 'x_n'], xt: [0, 5, 10, 15, 20], yt: [0, 0.5, 1], h: 210, e: [['p', 0, 0, x0, 'x_0', 'a'], ['s', 3, S, 'r', { line: 1, r: 4 }]] }
    };
  });
  K('t26', function (r) {
    var q = r.i(12, 29) / 10, a = 1 - 1 / q, x0 = r.i(1, 9) / 10;
    return {
      text: T`Cho $x_{n+1}=${f(q)}\,x_n(1-x_n)$, $x_0=${f(x0)}$. $\lim\limits_{n\to\infty}x_n$ gần nhất với`, p: { q: q, x0: x0 }, so: { d: 3, duong: 0 }, dung: a,
      sai: [[1 / q, T`Quên lấy $1$ trừ.`], [0, T`Chỉ về $0$ khi $r\le1$.`], [1, T`Tại $1$ thì bước sau ra $0$ ngay.`], [q / 4, 'Đó là giá trị lớn nhất có thể đạt, không phải đích.'], [x0, 'Đó là số lúc đầu.']],
      doc: T`$1<r<3$ nên dãy về điểm cân bằng $x^*=1-\dfrac1r$.`, steps: [['Kiểm tra khúc.', T`1<${f(q)}<3`, 'Nằm giữa hai mốc thì về một số.'], [T`Giải $x=rx(1-x)$, bỏ $x$.`, T`1=${f(q)}(1-x)`, ''], ['Ra đích.', T`x^*=1-\dfrac{1}{${f(q)}}\approx${f(a, 3)}`, '']],
      chot: T`$x^*=1-\dfrac1r$, dùng khi $1<r<3$.`, may: '1 − 1 ÷ ' + f(q) + ' = ' + f(a, 3),
      hinh: { k: 'plot', x: [0, 16, 'n'], y: [0, 1.05, 'x_n'], xt: [0, 4, 8, 12, 16], yt: [0, 0.5, 1], h: 210, e: [['p', 0, 0, x0, 'x_0', 'a'], ['h', 3, a, f(a, 3).replace('{,}', ','), 'x'], ['s', 3, day(function (x) { return q * x * (1 - x); }, x0, 16), 'r', { line: 1, r: 4 }]] }
    };
  });

  /* t27 bậc 2 */
  function hang2(A, p, B, q) { function m(c, b, dau) { return (c < 0 ? '-' : dau ? '+' : '') + (Math.abs(c) === 1 ? '' : Math.abs(c) + T`\cdot `) + luy(b, 'n'); } return '$' + m(A, p) + m(B, q, 1) + '$'; }
  function dq2(s, t) { return T`a_n=${s ? he(s, 'a_{n-1}') : ''}${he(t, 'a_{n-2}', !!s)}`; }
  K('t27', function (r) {
    var R = r.lay([-3, -2, 2, 3, 4, 5], 2), p = Math.min(R[0], R[1]), q = Math.max(R[0], R[1]), A = r.c([-3, -2, -1, 1, 2, 3]), B = r.c([-3, -2, -1, 1, 2, 3]), a0 = A + B, a1 = A * p + B * q;
    if (A === B || p + q === 0) return null;
    return {
      text: T`Giải $${dq2(p + q, -p * q)}$ với $a_0=${a0}$, $a_1=${a1}$. Công thức của $a_n$ là`, p: { s: p + q, t: -p * q, a0: a0, a1: a1, A: A, B: B, r1: p, r2: q }, dung: hang2(A, p, B, q),
      sai: [[hang2(B, p, A, q), T`Đảo hai hệ số: thử $n=1$ ra $${B * p + A * q}$, không phải $${a1}$.`], [hang2(A, p, -B, q), T`Thử $n=0$ ra $${A - B}$, không phải $${a0}$.`], [hang2(-A, p, B, q), T`Thử $n=0$ ra $${B - A}$, không phải $${a0}$.`], [hang2(A, -p, B, -q), 'Sai dấu nghiệm đặc trưng.']],
      doc: T`Phương trình đặc trưng $\lambda^2=${he(p + q, T`\lambda`)}${cong(-p * q)}$. Hoặc thử $n=0$, $n=1$ vào từng đáp án.`,
      steps: [['Phương trình đặc trưng.', T`\lambda^2${he(-(p + q), T`\lambda`, 1)}${cong(p * q)}=0\;\Rightarrow\;\lambda=${p},\;${q}`, ''], [T`Đặt $a_n=A\cdot${luy(p, 'n')}+B\cdot${luy(q, 'n')}$, thế $n=0,1$.`, T`\begin{cases}A+B=${a0}\\${p}A${he(q, 'B', 1)}=${a1}\end{cases}`, ''], ['Giải.', T`A=${A},\quad B=${B}`, '']],
      chot: T`Tà đạo: thử $n=0$ rồi $n=1$ vào bốn đáp án, khỏi giải.`,
      hinh: { k: 'tbl', h: ['$n$', '0', '1', '2', '3'], r: [[0, '$a_n$', String(a0), String(a1), '@3|' + (A * p * p + B * q * q), '@3|' + (A * P(p, 3) + B * P(q, 3))]] }
    };
  });
  K('t27', function (r) {
    var p = r.c([-2, 2, 3, 4, 5]), A = r.i(1, 4), B = r.c([-2, -1, 1, 2, 3]), a0 = A, a1 = (A + B) * p;
    function w(a, b) { return T`$(${a}${he(b, 'n', 1)})\,${luy(p, 'n')}$`; }
    if (A === B || A + B === 0) return null;
    return {
      text: T`Giải $${dq2(2 * p, -p * p)}$ với $a_0=${a0}$, $a_1=${a1}$. Công thức của $a_n$ là`, p: { s: 2 * p, t: -p * p, a0: a0, a1: a1, A: A, B: B, r1: p, kep: 1 }, dung: w(A, B),
      sai: [[T`$${A + B}\cdot ${luy(p, 'n')}$`, T`Nghiệm kép thì phải có thêm $n$. Thử $n=0$ ra $${A + B}$, sai.`], [w(A, -B), T`Thử $n=1$ ra $${(A - B) * p}$, không phải $${a1}$.`], [B > 0 ? w(B, A) : w(A + 1, B), T`Thử $n=0$ không ra $${a0}$.`], [w(A, B + 1), T`Thử $n=1$ ra $${(A + B + 1) * p}$, không phải $${a1}$.`]],
      doc: T`Nghiệm kép $\lambda=${p}$ thì $a_n=(A+Bn)\lambda^n$.`,
      steps: [['Phương trình đặc trưng.', T`\lambda^2${he(-2 * p, T`\lambda`, 1)}+${p * p}=0\;\Rightarrow\;\lambda=${p}\text{ (kép)}`, ''], ['Nghiệm kép thì nhân thêm n.', T`a_n=(A+Bn)\,${luy(p, 'n')}`, ''], [T`Thế $n=0,1$.`, T`A=${A},\quad ${p < 0 ? '(' + p + ')' : p}(A+B)=${a1}\Rightarrow B=${B}`, '']],
      chot: T`Hai nghiệm trùng nhau thì phải có $n$ đi kèm.`
    };
  });

  /* t28 trị riêng trội */
  K('t28', function (r) {
    var l1 = r.i(7, 20) / 10, l2 = r.i(1, 9) / 10, D = l1 - l2, u;
    if (D < 0.3) return null;
    u = r.i(1, Math.round(D * 10) - 1) / 10;
    var a = l2 + u, d = l1 - u, b = u, c = D - u;
    if (Math.abs(l1 - 1) < 0.05) return null;
    var hd = r.i(0, 1), M = T`\begin{pmatrix}${f(a)}&${f(b)}\\${f(c)}&${f(d)}\end{pmatrix}`;
    if (r.i(0, 1)) { M = T`\begin{pmatrix}${f(a)}&${f(c)}\\${f(b)}&${f(d)}\end{pmatrix}`; var z = b; b = c; c = z; }
    return {
      text: T`Hệ $X_{n+1}=AX_n$ với $A=${M}$. Về lâu dài mỗi bước $X_n$ nhân khoảng bao nhiêu lần?`, p: { a: a, b: b, c: c, d: d, hd: hd }, so: { d: 2 }, dung: l1,
      sai: [[l2, 'Đó là trị riêng nhỏ, nó lép vế dần.'], [a + d, T`Đó là tổng hai số chéo $=\lambda_1+\lambda_2$.`], [Math.max(a, d), 'Số lớn trên đường chéo chưa phải trị riêng.'], [a * d - b * c, T`Đó là $\det A=\lambda_1\lambda_2$.`], [l1 + 0.3, 'Giải nhầm.']],
      doc: T`Giải $\lambda^2-(\text{tổng chéo})\lambda+\det=0$, lấy nghiệm lớn nhất.`,
      steps: [[T`Tổng chéo và $\det$.`, T`${f(a)}+${f(d)}=${f(a + d)},\qquad\det=${f(a)}\cdot${f(d)}-${f(b)}\cdot${f(c)}=${f(a * d - b * c)}`, ''], ['Giải bậc 2.', T`\lambda^2-${f(a + d)}\lambda${cong(a * d - b * c)}=0\;\Rightarrow\;\lambda=${f(l1)},\;${f(l2)}`, ''], ['Lấy cái lớn.', T`\lambda=${f(l1)}`, l1 > 1 ? T`Trên $1$: tăng mãi.` : T`Dưới $1$: tắt dần về $0$.`]],
      chot: T`Ma trận $2\times2$: tổng chéo và $\det$ là đủ ra $\lambda$.`
    };
  });

  /* t29 liều thuốc */
  K('t29', function (r) {
    var D = r.i(2, 40) * 10, q = r.c([20, 25, 40, 50, 60, 75, 80]), H = r.c([4, 6, 8, 12]), kieu = r.i(0, 2), sau = D * 100 / q;
    if (!gon(sau, 1)) return null;
    if (kieu === 2) return {
      text: T`Cứ $${H}$ giờ cơ thể thải $${q}\%$ lượng thuốc đang có. Muốn lượng thuốc ngay SAU mỗi liều ổn định ở $${f(sau)}$ mg thì mỗi $${H}$ giờ uống bao nhiêu mg?`, p: { q: q, sau: sau, kieu: 2 }, so: { d: 1 }, dung: D,
      sai: [[sau * (1 - q / 100), 'Đó là phần còn lại trước khi uống liều mới.'], [sau, 'Uống nguyên mức đích là dư, vì trong người vẫn còn thuốc cũ.'], [sau * 100 / q, T`Chia ngược. Liều bằng phần bị thải: $${q}\%$ của $${f(sau)}$.`], [sau / 2, 'Không có gì bảo là một nửa.'], [D * 1.2, 'Tính nhầm.']],
      doc: 'Ổn định nghĩa là uống vào đúng bằng phần bị thải ra.', steps: [['Phần bị thải giữa hai liều.', T`${f(q / 100)}\times${f(sau)}=${f(D)}`, ''], ['Uống bù đúng chừng đó.', T`D=${f(D)}\text{ mg}`, '']], chot: 'Liều duy trì = phần trăm thải × mức muốn giữ.'
    };
    var tr = sau - D, x = kieu ? tr : sau;
    return {
      text: T`Uống $${D}$ mg thuốc mỗi $${H}$ giờ. Giữa hai liều cơ thể thải $${q}\%$ lượng đang có. Về lâu dài, lượng thuốc ngay ${kieu ? 'TRƯỚC' : 'SAU'} mỗi liều là bao nhiêu mg?`, p: { D: D, q: q, kieu: kieu }, so: { d: 1 }, dung: x,
      sai: [[kieu ? sau : tr, kieu ? 'Đó là ngay SAU khi uống.' : 'Đó là ngay TRƯỚC khi uống.'], [D * 100 / (100 - q), T`Chia cho phần còn lại. Phải chia cho phần bị thải $${q}\%$.`], [D * (1 - q / 100), 'Đó mới chỉ là phần còn của liều đầu.'], [D, 'Đó là một liều, quên phần tồn từ các liều trước.'], [2 * D, 'Không phải cứ hai liều.']],
      doc: T`$a_{n+1}=${f(1 - q / 100)}a_n+${D}$. Tìm chỗ đứng yên.`,
      steps: [['Viết sai phân (đếm ngay sau khi uống).', T`a_{n+1}=${f(1 - q / 100)}a_n+${D}`, T`Thải $${q}\%$ thì còn $${100 - q}\%$.`], ['Chỗ đứng yên.', T`a^*=\dfrac{${D}}{1-${f(1 - q / 100)}}=\dfrac{${D}}{${f(q / 100)}}=${f(sau)}`, 'Đây là mức ngay SAU khi uống.'], kieu ? [T`Trước khi uống thì bớt đi một liều.`, T`${f(sau)}-${D}=${f(tr)}`, ''] : ['Đề hỏi ngay sau khi uống, dừng ở đây.', T`a^*=${f(sau)}`, '']],
      chot: 'Khoanh chữ TRƯỚC hay SAU liều. Hai mức chênh nhau đúng một liều.',
      hinh: ve(null, 8, 'lần uống', 'mg', [['h', 2, sau, 'sau liều ' + f(sau).replace('{,}', ','), 'x'], ['s', 1, day(function (z) { return z * (1 - q / 100) + D; }, D, 8), 'r', { line: 1 }]].concat(kieu ? [['h', 3, tr, 'trước liều ' + f(tr).replace('{,}', ','), 'g']] : []))
    };
  });

  /* t30 làm nguội */
  K('t30', function (r) {
    var m = r.i(15, 30), h0 = r.i(8, 16) * 5, q = r.c([0.5, 0.6, 0.7, 0.75, 0.8]), n = r.c([5, 10, 15, 20, 30]), h1 = h0 * q, T0 = m + h0, T1 = m + h1, kieu = r.i(0, 1);
    if (!gon(T1, 0)) return null;
    var de = T`Ly cà phê $${T0}^\circ$C để trong phòng $${m}^\circ$C. Sau $${n}$ phút còn $${f(T1)}^\circ$C.`;
    if (kieu) {
      var x = m + h1 * q;
      return {
        text: de + T` Sau $${2 * n}$ phút (tính từ đầu) thì còn bao nhiêu độ?`, p: { m: m, T0: T0, T1: T1, n: n, kieu: 1 }, so: { d: 1 }, dung: x,
        sai: [[2 * T1 - T0, 'Tính như mỗi lần giảm cùng số độ. Càng nguội thì càng giảm chậm.'], [T1 * T1 / T0, T`Quên trừ nhiệt độ phòng $${m}^\circ$ trước khi nhân.`], [m, 'Chưa kịp bằng phòng.'], [m + h1 / 2, 'Lấy nhầm tỉ lệ.'], [h1 * q, T`Quên cộng lại $${m}^\circ$ của phòng.`]],
        doc: T`Chỉ tính phần CHÊNH với phòng: từ $${h0}$ xuống $${f(h1)}$, tức nhân $${f(q)}$ mỗi $${n}$ phút.`,
        steps: [['Đổi sang độ chênh với phòng.', T`${T0}-${m}=${h0},\qquad ${f(T1)}-${m}=${f(h1)}`, ''], [T`Mỗi $${n}$ phút độ chênh nhân cùng một số.`, T`\dfrac{${f(h1)}}{${h0}}=${f(q)}\;\Rightarrow\;${f(h1)}\times${f(q)}=${f(h1 * q)}`, ''], ['Cộng lại nhiệt độ phòng.', T`${m}+${f(h1 * q)}=${f(x)}`, '']],
        chot: 'Trừ phòng, nhân, cộng phòng lại. Ba việc.', hinh: ve(function (t) { return m + h0 * P(q, t / n); }, 5 * n, 'phút', '°C', [['p', 0, 0, T0, String(T0), 'a'], ['p', 0, n, T1, f(T1), 'a'], ['h', 0, m, 'phòng ' + m, 'x'], ['p', 3, 2 * n, x, f(x, 1).replace('{,}', ','), 'g']])
      };
    }
    var h2 = r.i(2, 6) * 5, T2 = m + h2, t = n * ln(h2 / h0) / ln(q);
    if (h2 >= h1 * 0.9) return null;
    return {
      text: de + T` Sau bao nhiêu phút (tính từ đầu) thì còn $${T2}^\circ$C?`, p: { m: m, T0: T0, T1: T1, n: n, T2: T2, kieu: 0 }, so: { d: 1, sau: ' phút' }, dung: t,
      sai: [[n * (T0 - T2) / (T0 - T1), 'Tính như giảm đều.'], [n * ln(T2 / T0) / ln(T1 / T0), T`Quên trừ nhiệt độ phòng $${m}^\circ$.`], [t - n, T`Tính từ mốc $${n}$ phút, không phải từ đầu.`], [ln(h2 / h0) / ln(q), T`Quên nhân $${n}$ phút.`]],
      doc: T`Lấy độ chênh với phòng: $${h0}\to${f(h1)}$ sau $${n}$ phút, cần xuống $${h2}$.`,
      steps: [['Đổi sang độ chênh với phòng.', T`${h0}\to${f(h1)},\qquad\text{cần}\;${h2}`, T`Trừ hết cho $${m}$.`], [T`Mỗi $${n}$ phút nhân $${f(q)}$.`, T`${h0}\cdot${f(q)}^{t/${n}}=${h2}`, ''], [T`Lấy $\ln$.`, T`t=${n}\cdot\dfrac{\ln(${h2}/${h0})}{\ln ${f(q)}}\approx${f(t, 1)}`, '']],
      chot: 'Bài nguội: việc đầu tiên luôn là trừ nhiệt độ phòng.', may: n + ' × ln(' + h2 + '÷' + h0 + ') ÷ ln(' + f(q) + ') = ' + f(t, 1),
      hinh: ve(function (z) { return m + h0 * P(q, z / n); }, t * 1.5, 'phút', '°C', [['p', 0, 0, T0, String(T0), 'a'], ['p', 0, n, T1, f(T1), 'a'], ['h', 0, m, 'phòng ' + m, 'x'], ['p', 3, t, T2, 't ≈ ' + f(t, 1).replace('{,}', ','), 'g']])
    };
  });

  /* t31 bể trộn */
  K('t31', function (r) {
    var V = r.i(1, 20) * 100, q = r.c([2, 4, 5, 10, 20, 25]), c = r.c([0.02, 0.03, 0.05, 0.1, 0.2, 0.5]), M = c * V, A0 = r.c([0, 0, r.i(1, 8) * 5]), k = q / V;
    if (Math.abs(A0 - M) < M * 0.3 || M < 4) return null;
    var hoi = r.i(0, 1), t = Math.round(V / q * r.c([0.5, 0.8, 1, 1.5])), D = M + (A0 - M) * E(-k * t);
    var de = T`Bể $${V}$ L đang có ${A0 ? T`$${A0}$ kg muối` : 'nước ngọt'}. Nước muối $${f(c)}$ kg/L chảy vào $${q}$ L/phút, khuấy đều, chảy ra $${q}$ L/phút.`;
    if (hoi && A0 < M) {
      var A2 = Math.round((A0 + (M - A0) * r.c([0.4, 0.5, 0.6, 0.75])) * 10) / 10, t2 = V / q * ln((M - A0) / (M - A2));
      return {
        text: de + T` Sau bao nhiêu phút thì có $${f(A2)}$ kg muối?`, p: { V: V, q: q, c: c, A0: A0, A2: A2, hoi: 1 }, so: { d: 1, sau: ' phút' }, dung: t2,
        sai: [[(A2 - A0) / (c * q), 'Quên phần muối chảy RA theo nước.'], [ln((M - A0) / (M - A2)), T`Quên nhân $\dfrac Vq=${f(V / q)}$.`], [V / q, 'Đó là thời gian thay hết một bể nước.'], [V / q * ln(M / A2), 'Lấy sai độ chênh.'], [2 * t2, 'Nhân dư 2.']],
        doc: T`Đích là $${f(c)}\times${V}=${f(M)}$ kg. Độ chênh với đích giảm theo $e^{-${q}t/${V}}$.`,
        steps: [['Đích: cả bể đậm như nước chảy vào.', T`${f(c)}\times${V}=${f(M)}`, ''], ['Độ chênh với đích.', T`${f(M)}-${A0}=${f(M - A0)}\;\longrightarrow\;${f(M)}-${f(A2)}=${f(M - A2)}`, ''], [T`Giảm theo hàm mũ với $k=\dfrac{${q}}{${V}}$.`, T`t=\dfrac{${V}}{${q}}\ln\dfrac{${f(M - A0)}}{${f(M - A2)}}\approx${f(t2, 1)}`, '']],
        chot: 'Bể trộn giống bài nguội: tính độ chênh với đích.', may: V + ' ÷ ' + q + ' × ln(' + f(M - A0) + ' ÷ ' + f(M - A2) + ') = ' + f(t2, 1),
        hinh: ve(function (z) { return M + (A0 - M) * E(-k * z); }, t2 * 2, 'phút', 'kg muối', [['p', 0, 0, A0, String(A0), 'a'], ['h', 1, M, 'đích ' + f(M).replace('{,}', ','), 'x'], ['p', 3, t2, A2, 't ≈ ' + f(t2, 1).replace('{,}', ','), 'g']])
      };
    }
    return {
      text: de + T` Sau $${t}$ phút trong bể có bao nhiêu kg muối?`, p: { V: V, q: q, c: c, A0: A0, t: t, hoi: 0 }, so: { d: 2 }, dung: D,
      sai: [[A0 + c * q * t, 'Quên phần muối chảy RA theo nước.'], [M, 'Đó là về lâu dài, chưa phải lúc này.'], [A0 ? A0 * E(-k * t) : M * E(-k * t), A0 ? 'Quên muối mới chảy vào.' : 'Đó là phần còn THIẾU so với đích.'], [M * (1 - E(-k * t)), T`Quên $${A0}$ kg có sẵn.`], [M / 2, 'Không có gì bảo là một nửa.'], [D * 1.25, 'Tính nhầm.']],
      doc: T`Đích là $${f(c)}\times${V}=${f(M)}$ kg. $A(t)=\text{đích}+(A_0-\text{đích})e^{-${q}t/${V}}$.`,
      steps: [['Đích: cả bể đậm như nước chảy vào.', T`${f(c)}\times${V}=${f(M)}`, ''], ['Độ chênh với đích giảm theo hàm mũ.', T`A(t)=${f(M)}${cong(A0 - M)}\,e^{-${q}t/${V}}`, T`$k=\dfrac{${q}}{${V}}$: mỗi phút thay bao nhiêu phần bể.`], [T`Thế $t=${t}$.`, T`A(${t})\approx${f(D, 2)}`, '']],
      chot: T`$A(t)=\text{đích}+(\text{đầu}-\text{đích})\,e^{-kt}$. Bài nguội cũng y công thức này.`, may: f(M) + ' + (' + A0 + ' − ' + f(M) + ') × e^(−' + q + '×' + t + '÷' + V + ') = ' + f(D, 2),
      hinh: ve(function (z) { return M + (A0 - M) * E(-k * z); }, Math.max(t * 1.8, 3 * V / q), 'phút', 'kg muối', [['p', 0, 0, A0, String(A0), 'a'], ['h', 1, M, 'đích ' + f(M).replace('{,}', ','), 'x'], ['p', 3, t, D, f(D, 2).replace('{,}', ','), 'g']])
    };
  });

  /* t32 Euler */
  K('t32', function (r) {
    var a = r.c([-3, -2, -1, 1, 2, 3]), b = r.c([-2, -1, 0, 1, 2]), y0 = r.i(1, 5), h = r.c([0.1, 0.2, 0.5]), F = function (t, y) { return a * y + b * t; };
    var k1 = F(0, y0), y1 = y0 + h * k1, k2 = F(h, y1), y2 = y1 + h * k2, vt = he(a, 'y') + (b ? he(b, 't', 1) : '');
    if (y2 <= 0.05 || y1 <= 0.05) return null;
    return {
      text: T`$\dfrac{dy}{dt}=${vt}$, $y(0)=${y0}$. Euler với $h=${f(h)}$, giá trị gần đúng của $y(${f(2 * h)})$ là`, p: { a: a, b: b, y0: y0, h: h }, so: { d: 4, gan: 0.008 }, dung: y2,
      sai: [[y1, 'Mới đi một bước.'], [y0 + 2 * h * k1, T`Đi một bước dài $${f(2 * h)}$ thay vì hai bước.`], [y1 + h * F(0, y1), T`Bước hai quên đổi $t$ thành $${f(h)}$.`], [y1 + h * k1, 'Bước hai dùng lại độ dốc cũ.'], [y0 * E(2 * h * a), 'Đó là nghiệm đúng, đề hỏi Euler.'], [y2 + h, 'Tính nhầm.']],
      doc: T`$y_{\text{mới}}=y_{\text{cũ}}+h\cdot(\text{độ dốc tại chỗ cũ})$. Làm hai lần.`,
      steps: [[T`Bước 1, đứng ở $t=0$.`, T`\text{dốc}=${f(k1)},\quad y_1=${y0}+${f(h)}\cdot${am(k1)}=${f(y1)}`, ''], [T`Bước 2, đứng ở $t=${f(h)}$.`, T`\text{dốc}=${f(k2)},\quad y_2=${f(y1)}+${f(h)}\cdot${am(k2)}=${f(y2)}`, T`Nhớ tính lại dốc với $t$ và $y$ mới.`]],
      chot: 'Kẻ bảng t, y, dốc. Mỗi dòng một bước.',
      hinh: { k: 'tbl', h: ['$t$', '$y$', 'dốc', 'bước tới'], r: [[0, '0', String(y0), '@1|$' + f(k1) + '$', '@1|$' + f(h * k1) + '$'], [0, '$' + f(h) + '$', '@1|$' + f(y1) + '$', '@2|$' + f(k2) + '$', '@2|$' + f(h * k2) + '$'], [0, '$' + f(2 * h) + '$', '@2|*$' + f(y2) + '$', '', '']] }
    };
  });

  /* t33 đường pha */
  function nhan3(s, L) { return (s < 0 ? '-' : '') + L.map(function (a) { return a ? '(y' + cong(-a) + ')' : 'y'; }).join(''); }
  K('t33', function (r) {
    var a = r.i(0, 2), b = a + r.i(1, 3), c = b + r.i(1, 3), s = r.c([1, -1]), v = r.i(0, 3), y0 = [a - 0.5, (a + b) / 2, (b + c) / 2, c + 0.5][v], dau = s * [-1, 1, -1, 1][v], E3 = [-Infinity, a, b, c, Infinity], D = E3[dau > 0 ? v + 1 : v];
    function o(x) { return x === Infinity ? T`$+\infty$` : x === -Infinity ? T`$-\infty$` : '$' + x + '$'; }
    var F = s * (y0 - a) * (y0 - b) * (y0 - c), kho = [a, b, c, dau > 0 ? Infinity : -Infinity].filter(function (x) { return x !== D; });
    var ar = [[a - 1, a - 0.15, 0], [a + 0.15, b - 0.15, 1], [b + 0.15, c - 0.15, 2], [c + 0.15, c + 1, 3]].map(function (z) { var len = s * [-1, 1, -1, 1][z[2]] > 0; return [len ? z[0] : z[1], len ? z[1] : z[0], 2, len ? 'g' : 'r']; });
    return {
      text: T`Cho $\dfrac{dy}{dt}=${nhan3(s, [a, b, c])}$, $y(0)=${f(y0)}$. Khi $t\to\infty$ thì $y$ tiến về`, p: { s: s, a: a, b: b, c: c, y0: y0 }, dung: o(D),
      sai: kho.map(function (x) { return [o(x), Math.abs(x) === Infinity ? T`Đường đi bị chặn lại ở $${isFinite(D) ? D : ''}$.` : (dau > 0) === (x > y0) ? T`Phải dừng ở $${isFinite(D) ? D : x}$ trước, không nhảy qua được.` : T`Tại $y=${f(y0)}$ tốc độ ${dau > 0 ? 'dương nên đi lên' : 'âm nên đi xuống'}.`]; }),
      doc: T`Thế $y=${f(y0)}$ vào vế phải xem dương hay âm, rồi đi tới điểm cân bằng gần nhất phía đó.`,
      steps: [['Các điểm cân bằng.', T`y=${a},\;${b},\;${c}`, ''], [T`Xét dấu tại $y=${f(y0)}$.`, T`\dfrac{dy}{dt}=${f(F)}${F > 0 ? '>0' : '<0'}`, F > 0 ? 'Dương: đi lên.' : 'Âm: đi xuống.'], ['Đi tới khi đụng điểm cân bằng.', '', isFinite(D) ? T`Đụng $${D}$ là dừng.` : 'Phía đó không còn điểm nào chặn, chạy mãi.']],
      chot: 'Chỉ cần dấu tại chỗ đang đứng. Không bao giờ nhảy qua được điểm cân bằng.',
      hinh: { k: 'line', x: [a - 1.2, c + 1.2, 'y'], p: [a, b, c].map(function (z, i) { return [z, String(z), (s > 0) === (i === 1) ? 's' : 'u', 1]; }).concat([[y0, '', '.', 0, 'bắt đầu', 'a']]), ar: ar }
    };
  });
  K('t33', function (r) {
    var a = r.i(-2, 2), b = a + r.i(1, 4), s = r.c([1, -1]), v = r.i(0, 2), L = [T`Chỉ $y=${a}$`, T`Chỉ $y=${b}$`, 'Cả hai điểm', 'Không điểm nào'], de, k, vi, bang;
    function g(y) { return v === 0 ? s * (y - a) * (y - b) : v === 1 ? s * (y - a) * (y - b) * (y - b) : s * (y - a) * (y - a) * (y - b); }
    function ho(z) { return g(z - 0.1) > 0 && g(z + 0.1) < 0; }
    function n(z, m) { return (z ? '(y' + cong(-z) + ')' : 'y') + (m ? '^2' : ''); }
    de = (s < 0 ? '-' : '') + n(a, v === 2) + n(b, v === 1); k = ho(a) ? 0 : ho(b) ? 1 : 3;
    vi = function (z) { return T`Quanh $y=${z}$: bên trái ${g(z - 0.1) > 0 ? 'đi lên' : 'đi xuống'}, bên phải ${g(z + 0.1) > 0 ? 'đi lên' : 'đi xuống'}` + (ho(z) ? ', hai bên cùng chạy vào.' : ', không phải hai bên cùng chạy vào.'); };
    bang = [[a, b][0], b].map(function (z) { return [2, '$' + z + '$', g(z - 0.1) > 0 ? '→' : '←', g(z + 0.1) > 0 ? '→' : '←', '@3|' + (ho(z) ? '*ổn định' : '!không')]; });
    return {
      text: T`Cho $\dfrac{dy}{dt}=${de}$. Điểm cân bằng nào ổn định?`, p: { s: s, a: a, b: b, v: v }, dung: L[k],
      sai: [0, 1, 2, 3].filter(function (i) { return i !== k; }).map(function (i) { return [L[i], i === 3 ? vi(k === 0 ? a : b) : i === 0 ? vi(a) : i === 1 ? vi(b) : vi(k === 0 ? b : a)]; }),
      doc: 'Ổn định = hai bên đều chạy VÀO. Xét dấu bên trái và bên phải mỗi điểm.',
      steps: [['Các điểm cân bằng.', T`y=${a},\quad y=${b}`, ''], ['Xét dấu sát hai bên mỗi điểm.', '', 'Dương là mũi tên sang phải, âm là sang trái.'], ['Hai mũi tên chụm vào thì ổn định.', '', k === 3 ? 'Không điểm nào được chụm cả hai bên.' : T`Chỉ $y=${k ? b : a}$ được chụm vào.`]],
      chot: v ? 'Thừa số bình phương không đổi dấu: một bên vào, một bên ra, nên không ổn định.' : 'Mũi tên chụm vào là ổn định, tỏa ra là không.',
      hinh: { k: 'tbl', h: ['$y$', 'Bên trái', 'Bên phải', ''], r: bang }
    };
  });

  /* t34 hai loài cạnh tranh */
  function canh(r) {
    var b = r.i(1, 4), c = r.i(1, 4), e = r.i(1, 4), g = r.i(1, 4), a, d;
    return { b: b, c: c, e: e, g: g, vt: function (a, d) { return T`$x'=x(${a}-${he(b, 'x')}-${he(c, 'y')})$, $y'=y(${d}-${he(e, 'x')}-${he(g, 'y')})$`; } };
  }
  K('t34', function (r) {
    var o = canh(r), x = r.i(1, 6), y = r.i(1, 6), a = o.b * x + o.c * y, d = o.e * x + o.g * y;
    if (o.b * o.g === o.c * o.e || x === y) return null;
    function c2(u, v) { return T`$(${f(u, 2)};\,${f(v, 2)})$`; }
    return {
      text: T`Hai loài tranh nhau: ${o.vt(a, d)}. Điểm cân bằng có cả hai loài là`, p: { a: a, b: o.b, c: o.c, d: d, e: o.e, g: o.g }, dung: c2(x, y),
      sai: [[c2(y, x), T`Đảo chỗ $x$ với $y$.`], [c2(a / o.b, 0), T`Tại đó loài $Y$ đã hết.`], [c2(0, d / o.g), T`Tại đó loài $X$ đã hết.`], [c2(a / o.b, d / o.g), 'Ghép hai trường hợp mỗi loài sống một mình.']],
      doc: T`Cả hai khác $0$ thì cho hai NGOẶC bằng $0$, giải hệ hai ẩn.`,
      steps: [[T`Cho hai ngoặc bằng $0$.`, T`\begin{cases}${he(o.b, 'x')}+${he(o.c, 'y')}=${a}\\${he(o.e, 'x')}+${he(o.g, 'y')}=${d}\end{cases}`, ''], ['Bấm máy giải hệ.', T`x=${x},\quad y=${y}`, 'MENU, Equation, hệ 2 ẩn.']],
      chot: 'Có cả hai loài thì giải hệ hai ngoặc. Tà đạo: thế từng đáp án vào ngoặc.'
    };
  });
  K('t34', function (r) {
    var o = canh(r), a = r.i(4, 14), d = r.i(4, 14), X = a / o.b - d / o.e, Y = d / o.g - a / o.c; // X>0: X một mình thì Y không chen vào được; Y>0: ngược lại
    if (Math.abs(X) < 0.2 || Math.abs(Y) < 0.2) return null;
    var L = ['$X$ luôn thắng', '$Y$ luôn thắng', 'Hai loài sống chung ổn định', 'Một loài thắng, tùy lúc đầu'], k = X > 0 && Y < 0 ? 0 : X < 0 && Y > 0 ? 1 : X < 0 ? 2 : 3;
    var ux = X > 0 ? T`$X$ một mình thì $Y$ không chen vào được.` : T`$X$ một mình thì $Y$ vẫn chen vào được.`, uy = Y > 0 ? T`$Y$ một mình thì $X$ không chen vào được.` : T`$Y$ một mình thì $X$ vẫn chen vào được.`;
    var xm = Math.max(a / o.b, d / o.e) * 1.15, ym = Math.max(a / o.c, d / o.g) * 1.15;
    return {
      text: T`Hai loài tranh nhau: ${o.vt(a, d)}, lúc đầu có cả hai. Về lâu dài thì sao?`, p: { a: a, b: o.b, c: o.c, d: d, e: o.e, g: o.g }, dung: L[k],
      sai: [0, 1, 2, 3].filter(function (i) { return i !== k; }).map(function (i) { return [L[i], ux + ' ' + uy]; }),
      doc: T`Cho $X$ sống một mình ở $\dfrac{${a}}{${o.b}}$ rồi hỏi $Y$ có chen vào được không. Làm ngược lại với $Y$.`,
      steps: [[T`$X$ một mình: $x=\dfrac{${a}}{${o.b}}=${f(a / o.b, 2)}$. Tốc độ của $Y$ lúc đó:`, T`${d}-${o.e}\cdot${f(a / o.b, 2)}=${f(d - o.e * a / o.b, 2)}`, ux], [T`$Y$ một mình: $y=\dfrac{${d}}{${o.g}}=${f(d / o.g, 2)}$. Tốc độ của $X$ lúc đó:`, T`${a}-${o.c}\cdot${f(d / o.g, 2)}=${f(a - o.c * d / o.g, 2)}`, uy], ['Ghép hai kết quả.', '', ['Chỉ $X$ giữ được nhà.', 'Chỉ $Y$ giữ được nhà.', 'Không ai giữ được nhà nên phải sống chung.', 'Ai cũng giữ được nhà: ai đông trước thì thắng.'][k]]],
      chot: 'Dương là chen vào được, âm là không. Hai câu hỏi là đủ.',
      hinh: { k: 'plot', x: [0, xm, 'x'], y: [0, ym, 'y'], xt: SINH.vach(0, xm, 4), yt: SINH.vach(0, ym, 4), h: 230, e: [['g', 1, a / o.b, 0, 0, a / o.c, "x' = 0", 'r'], ['g', 1, d / o.e, 0, 0, d / o.g, "y' = 0", 'b'], ['p', 1, a / o.b, 0, '', 'r'], ['p', 2, 0, d / o.g, '', 'b']] }
    };
  });

  /* t35 Lanchester */
  K('t35', function (r) {
    var a = r.i(1, 8) / 10, b = r.i(1, 8) / 10, X = r.i(2, 20) * 50, Y = r.i(2, 20) * 50, x2 = X * X - b / a * Y * Y, y2 = Y * Y - a / b * X * X, xt = x2 > 0, D = Math.sqrt(xt ? x2 : y2), t0 = xt ? X : Y;
    if (D < t0 * 0.15 || D > t0 * 0.95 || a === b && r.k() < 0.7) return null;
    function o(ai, n) { return isFinite(n) && n > 0 ? T`$${ai}$ thắng, còn khoảng $${f(n, 0)}$` : null; }
    var W = xt ? 'X' : 'Y', Lo = xt ? 'Y' : 'X', ti = xt ? b / a : a / b, S = xt ? X : Y, s = xt ? Y : X;
    return {
      text: T`Đạo quân $X$ có $${X}$ người, $Y$ có $${Y}$ người: $\dfrac{dx}{dt}=-${f(b)}y$, $\dfrac{dy}{dt}=-${f(a)}x$. Đánh tới cùng thì ai thắng, còn bao nhiêu người?`, p: { a: a, b: b, X: X, Y: Y }, dung: o(W, D),
      sai: [[o(W, Math.sqrt(Math.abs(S * S - s * s)) + (a === b ? 40 : 0)), 'Quên hỏa lực hai bên khác nhau.'], [o(W, Math.abs(S - s)), 'Trừ thẳng quân số. Phải trừ BÌNH PHƯƠNG.'], [o(Lo, D), T`So lực: $${f(a)}\cdot${X}^2$ với $${f(b)}\cdot${Y}^2$, bên lớn hơn mới thắng.`], [o(W, D * D / S), 'Quên lấy căn.'], [o(Lo, D / 2), 'Sai bên thắng.']],
      doc: T`So $${f(a)}X^2$ với $${f(b)}Y^2$. Hiệu này không đổi suốt trận.`,
      steps: [['So lực hai bên.', T`${f(a)}\cdot${X}^2=${f(a * X * X, 0)}\quad\text{và}\quad ${f(b)}\cdot${Y}^2=${f(b * Y * Y, 0)}`, T`Bên lớn hơn thắng: $${W}$.`], [T`Lúc $${Lo}$ về $0$, hiệu vẫn y nguyên.`, T`${f(xt ? a : b)}\cdot ${W}^2=${f(Math.abs(a * X * X - b * Y * Y), 0)}`, ''], ['Chia rồi lấy căn.', T`${W}=\sqrt{${S}^2-${f(ti, 3)}\cdot${s}^2}\approx${f(D, 0)}`, '']],
      chot: T`Hỏa lực của $X$ là số trong phương trình của $Y$. Quân số tính theo bình phương.`,
      hinh: { k: 'bar', max: Math.max(a * X * X, b * Y * Y), r: [[1, 'Lực của X', a * X * X, f(a * X * X, 0), 'r'], [1, 'Lực của Y', b * Y * Y, f(b * Y * Y, 0), 'b']] }
    };
  });

  /* t42 hệ 2 phương trình */
  K('t42', function (r) {
    var L = ['Yên ngựa: hầu hết lao ra xa', 'Đi thẳng về $(0;0)$', 'Đi thẳng ra xa', 'Xoắn ốc đi vào $(0;0)$', 'Xoắn ốc đi ra xa', 'Đi vòng kín mãi'], k = r.i(0, 5), a, b, c, d, t, D, dl, i, loai;
    for (i = 0; i < 300; i++) {
      a = r.i(-4, 4); b = r.i(-4, 4); c = r.i(-4, 4); d = r.i(-4, 4); t = a + d; D = a * d - b * c; dl = t * t - 4 * D;
      if (!b && !c || !D || !dl) continue;
      loai = D < 0 ? 0 : dl > 0 ? (t < 0 ? 1 : 2) : t < 0 ? 3 : t > 0 ? 4 : 5;
      if (loai === k) break;
    }
    if (loai !== k) return null;
    var s = Math.sqrt(Math.abs(dl)) / 2, nghiem = dl > 0 ? T`\lambda=${f(t / 2 + s, 2)},\;${f(t / 2 - s, 2)}` : T`\lambda=${t ? f(t / 2, 2) : ''}\pm${f(s, 2)}i`;
    var vi = [T`Cần $\det<0$. Ở đây $\det=${D}$.`, T`Cần hai $\lambda$ thật cùng âm.`, T`Cần hai $\lambda$ thật cùng dương.`, T`Cần $\lambda$ có $i$ và phần thật âm.`, T`Cần $\lambda$ có $i$ và phần thật dương.`, T`Cần tổng chéo bằng $0$ và $\det>0$.`];
    var kho = r.xao([0, 1, 2, 3, 4, 5].filter(function (x) { return x !== k; }));
    return {
      text: T`Hệ $\begin{bmatrix}R'\\J'\end{bmatrix}=\begin{bmatrix}${a}&${b}\\${c}&${d}\end{bmatrix}\begin{bmatrix}R\\J\end{bmatrix}$. Quỹ đạo trông thế nào khi $t\to\infty$?`, p: { a: a, b: b, c: c, d: d }, dung: L[k], sai: kho.map(function (x) { return [L[x], vi[x] + (x && x < 5 ? T` Ở đây $${nghiem}$.` : '')]; }),
      doc: T`Tính tổng chéo và $\det$, giải $\lambda^2-(\text{tổng})\lambda+\det=0$.`,
      steps: [[T`Tổng chéo và $\det$.`, T`\text{tổng}=${t},\qquad\det=${am(a)}\cdot${am(d)}-${am(b)}\cdot${am(c)}=${D}`, ''], [T`Giải ra $\lambda$.`, T`\lambda^2${t ? he(-t, T`\lambda`, 1) : ''}${cong(D)}=0\;\Rightarrow\;${nghiem}`, ''], [T`Đọc $\lambda$.`, '', [T`Một âm một dương: yên ngựa.`, 'Hai số âm: đi thẳng về gốc.', 'Hai số dương: đi thẳng ra xa.', T`Có $i$ thì xoay, phần thật âm thì vào.`, T`Có $i$ thì xoay, phần thật dương thì ra.`, T`Chỉ có $i$, không có phần thật: vòng kín.`][k]]],
      chot: T`Có $i$ là xoay. Phần thật âm là vào, dương là ra, bằng $0$ là vòng kín.`,
      hinh: { k: 'tbl', h: ['$\\lambda$', 'Hình'], r: [['trái dấu', 'yên ngựa', 0], ['cùng âm', 'thẳng vào', 1], ['cùng dương', 'thẳng ra', 2], ['có $i$, thật âm', 'xoắn vào', 3], ['có $i$, thật dương', 'xoắn ra', 4], ['chỉ có $i$', 'vòng kín', 5]].map(function (z) { return [3, (z[2] === k ? '*' : '~') + z[0], (z[2] === k ? '*' : '~') + z[1]]; }) }
    };
  });

  /* t43 giảm theo căn */
  K('t43', function (r) {
    var s0 = r.i(6, 30), s1 = r.i(3, s0 - 2), n = r.i(2, 12), t = n * s0 / (s0 - s1), kieu = r.i(0, 1), k = r.i(1, 6), t1, x;
    if (kieu) {
      t1 = r.i(2, 10); x = s0 - k * t1 / 2;
      if (x <= 1) return null;
      return {
        text: T`$\dfrac{dP}{dt}=-${k === 1 ? '' : k}\sqrt P$, $P(0)=${s0 * s0}$, $t$ tính bằng tuần. Sau $${t1}$ tuần còn bao nhiêu?`, p: { k: k, P0: s0 * s0, t: t1, kieu: 1 }, so: { d: 2 }, dung: x * x,
        sai: [[P(s0 - k * t1, 2), T`Quên chia $2$: mỗi tuần $\sqrt P$ giảm $\dfrac{${k}}{2}$.`], [s0 * s0 - k * s0 * t1, 'Coi tốc độ giảm không đổi.'], [x, T`Đó là $\sqrt P$, quên bình phương lại.`], [s0 * s0 * E(-k * t1 / 10), 'Đây không phải giảm theo hàm mũ.'], [x * x / 2, 'Chia dư 2.'], [x * x * 1.3, 'Tính nhầm.']],
        doc: T`$\sqrt P$ giảm ĐỀU, mỗi tuần giảm $\dfrac{${k}}{2}$.`, steps: [['Lấy căn lúc đầu.', T`\sqrt{${s0 * s0}}=${s0}`, ''], [T`Căn giảm đều $\dfrac{k}{2}$ mỗi tuần.`, T`\sqrt P=${s0}-\dfrac{${k}}{2}\cdot${t1}=${f(x)}`, ''], ['Bình phương lại.', T`P=${f(x)}^2=${f(x * x)}`, '']],
        chot: T`$\sqrt{P(t)}=\sqrt{P_0}-\dfrac{k}{2}t$.`, hinh: ve(function (z) { var y = s0 - k * z / 2; return y > 0 ? y * y : 0; }, 2 * s0 / k, 'tuần', 'P', [['p', 0, 0, s0 * s0, String(s0 * s0), 'a'], ['p', 3, t1, x * x, f(x * x, 2).replace('{,}', ','), 'g']])
      };
    }
    return {
      text: T`Mực nước giảm theo $\dfrac{dh}{dt}=-k\sqrt h$. Ban đầu $${s0 * s0}$ cm, sau $${n}$ phút còn $${s1 * s1}$ cm. Bao lâu (tính từ đầu) thì cạn?`, p: { P0: s0 * s0, P1: s1 * s1, n: n, kieu: 0 }, so: { d: 1, sau: ' phút' }, dung: t,
      sai: [[n * s0 * s0 / (s0 * s0 - s1 * s1), 'Coi mực nước giảm đều. Căn của nó mới giảm đều.'], [t - n, T`Đó là tính thêm từ mốc $${n}$ phút.`], [n * s0 / s1, 'Chia nhầm cho căn lúc sau.'], [n / (s0 - s1) * s1 * s1, 'Quên lấy căn.'], [2 * t, 'Nhân dư 2.']],
      doc: T`Lấy căn hai mốc. Căn giảm ĐỀU theo thời gian.`,
      steps: [['Lấy căn hai mốc.', T`\sqrt{${s0 * s0}}=${s0},\qquad\sqrt{${s1 * s1}}=${s1}`, ''], [T`Trong $${n}$ phút căn giảm $${s0 - s1}$.`, T`\text{mỗi phút giảm }\dfrac{${s0 - s1}}{${n}}`, ''], [T`Giảm từ $${s0}$ về $0$.`, T`t=\dfrac{${s0}}{${s0 - s1}/${n}}=\dfrac{${s0}\cdot${n}}{${s0 - s1}}\approx${f(t, 1)}`, '']],
      chot: T`Thấy $\sqrt{\;}$ ở vế phải thì lấy căn, xong làm như tam suất.`, may: s0 + ' × ' + n + ' ÷ ' + (s0 - s1) + ' = ' + f(t, 1),
      hinh: ve(function (z) { var y = s0 - (s0 - s1) / n * z; return y > 0 ? y * y : 0; }, t * 1.1, 'phút', 'cm', [['p', 0, 0, s0 * s0, String(s0 * s0), 'a'], ['p', 0, n, s1 * s1, String(s1 * s1), 'a'], ['p', 3, t, 0, 'cạn', 'g']])
    };
  });

  /* t44 SIR theo tuần */
  K('t44', function (r) {
    var N = r.i(2, 20) * 50, I = r.i(1, 8) * 5, S = N - I, g = r.c([40, 50, 60, 70, 80]) / 100, b = r.i(1, 5) / 1000, m = b * S * I, I1 = I + m - g * I, S1 = S - m, m2 = b * S1 * I1, I2 = I1 + m2 - g * I1, hai = r.i(0, 1), D = hai ? I2 : I1;
    if (m > S * 0.5 || m < 1 || S1 < 10 || m2 > S1) return null;
    return {
      text: T`SIR theo tuần: dân số $${N}$, ban đầu $${I}$ người bệnh, chưa ai khỏi. Tỉ lệ khỏi $\gamma=${f(g * 100)}\%$, tỉ lệ lây $\beta=${f(b * 100)}\%$. Sau ${hai ? 'hai' : 'một'} tuần có khoảng bao nhiêu người đang bệnh?`, p: { N: N, I: I, g: g, b: b, hai: hai }, so: { d: 1 }, dung: D,
      sai: [[hai ? I1 : m, hai ? 'Mới tính một tuần.' : 'Đó mới là số ca MỚI, quên người bệnh cũ.'], [hai ? I1 + m2 : I + m, 'Quên trừ người đã khỏi.'], [hai ? I1 + b * S * I1 - g * I1 : I + b * N * I - g * I, hai ? T`Tuần hai phải dùng $S$ mới $=${f(S1, 1)}$.` : T`Dùng cả dân số thay cho số người khỏe $S=${S}$.`], [hai ? S1 : I * (1 - g), hai ? 'Đó là số người khỏe.' : 'Quên ca mới.'], [D * 1.3, 'Tính nhầm.']],
      doc: T`Ca mới $=\beta SI$, người khỏi $=\gamma I$, với $S=${N}-${I}=${S}$.`,
      steps: [[T`Tuần đầu: $S=${S}$, $I=${I}$.`, T`\text{mới}=${f(b)}\cdot${S}\cdot${I}=${f(m, 2)},\quad\text{khỏi}=${f(g)}\cdot${I}=${f(g * I)}`, ''], ['Cập nhật.', T`I=${I}+${f(m, 2)}-${f(g * I)}=${f(I1, 2)}`, hai ? T`Người khỏe còn $S=${S}-${f(m, 2)}=${f(S1, 2)}$.` : '']].concat(hai ? [['Tuần hai làm y hệt với số mới.', T`I=${f(I1, 2)}+${f(b)}\cdot${f(S1, 2)}\cdot${f(I1, 2)}-${f(g)}\cdot${f(I1, 2)}\approx${f(I2, 1)}`, '']] : []),
      chot: T`Bệnh tuần sau = bệnh cũ + ca mới − người khỏi. Nhớ trừ $S$ trước khi sang tuần tiếp.`,
      hinh: { k: 'tbl', h: ['Tuần', 'S khỏe', 'I bệnh', 'ca mới', 'khỏi'], r: [[0, '0', '@1|' + S, String(I), '@1|$' + f(m, 2) + '$', '@1|$' + f(g * I, 2) + '$'], [2, '1', '$' + f(S1, 2) + '$', (hai ? '' : '*') + '$' + f(I1, 2) + '$', '@3|$' + (hai ? f(m2, 2) : '') + '$', '@3|$' + (hai ? f(g * I1, 2) : '') + '$'].map(function (z) { return z === '@3|$$' ? '' : z; })].concat(hai ? [[3, '2', '', '*$' + f(I2, 1) + '$', '', '']] : []) }
    };
  });
  K('t44', function (r) {
    if (r.i(0, 1)) {
      var w = r.i(1, 3), d = r.i(0, 6), n = 7 * w + d, x = 700 / n;
      if (!d) return null;
      return {
        text: T`Bệnh kéo dài trung bình $${w}$ tuần $${d}$ ngày. Trong mô hình SIR theo tuần, mỗi tuần có bao nhiêu phần trăm người bệnh khỏi?`, p: { n: n, kieu: 0 }, so: { d: 1 }, dung: x,
        sai: [[100 / n, T`Đó là phần khỏi mỗi NGÀY. Đề tính theo tuần: nhân $7$.`], [100 / w, T`Bỏ quên $${d}$ ngày lẻ.`], [n / 7 * 10, 'Chia ngược.'], [100 - x, 'Đó là phần CHƯA khỏi.'], [100 / (w + 1), T`Làm tròn thành $${w + 1}$ tuần.`]],
        doc: T`Đổi ra tuần: $\dfrac{${n}}{7}$ tuần. Mỗi tuần khỏi $1$ chia cho số tuần đó.`, steps: [['Đổi hết ra ngày.', T`${w}\times7+${d}=${n}\text{ ngày}=\dfrac{${n}}{7}\text{ tuần}`, ''], ['Lấy nghịch đảo.', T`\gamma=\dfrac{7}{${n}}\approx${f(x, 1)}\%`, '']], chot: T`$\gamma=\dfrac{1}{\text{số tuần mắc bệnh}}$.`, may: '7 ÷ ' + n + ' = ' + f(x / 100, 3)
      };
    }
    var g = r.i(2, 9) / 10, b = r.i(1, 5) / 1000, s = g / b;
    if (!gon(s, 0)) return null;
    return {
      text: T`SIR theo tuần với $\beta=${f(b)}$ (lây), $\gamma=${f(g)}$ (khỏi). Số người đang bệnh bắt đầu giảm khi $S$ xuống dưới bao nhiêu?`, p: { g: g, b: b, kieu: 1 }, so: { d: 0 }, dung: s,
      sai: [[1 / b, T`Quên nhân $\gamma=${f(g)}$.`], [s / 2, 'Chia dư 2.'], [2 * s, 'Nhân dư 2.'], [(1 - g) / b, T`Lấy nhầm phần chưa khỏi $1-\gamma$.`], [g * 1000, T`Nhân với $1000$ thay vì chia cho $${f(b)}$.`]],
      doc: T`Giảm khi ca mới ít hơn người khỏi: $\beta SI<\gamma I$.`, steps: [['Viết điều kiện giảm.', T`${f(b)}\,S\,I<${f(g)}\,I`, ''], [T`Bỏ $I$ hai vế.`, T`S<\dfrac{${f(g)}}{${f(b)}}=${f(s)}`, '']], chot: T`Ngưỡng $S=\dfrac{\gamma}{\beta}$, giống hệt bản liên tục.`
    };
  });

  /* t45 hàm sản xuất */
  K('t45', function (r) {
    var a = r.i(2, 8) / 10, b = 1 - a, gA = r.i(0, 5), gK = r.i(-4, 12), gL = r.i(-6, 10), D = gA + a * gK + b * gL;
    if (Math.abs(gK - gL) < 2 || !gK || !gL || Math.abs(D) < 0.3 || a === b) return null;
    function td(x) { return x >= 0 ? T`tăng $${x}\%$` : T`GIẢM $${-x}\%$`; }
    function o(x) { return T`${x >= 0 ? 'Tăng' : 'Giảm'} khoảng $${f(Math.abs(x), 1)}\%$`; }
    if (Math.abs(D - (gA + b * gK + a * gL)) < 0.15) return null;
    return {
      text: T`$Q=A\,K^{${f(a)}}L^{${f(b)}}$. Mỗi năm $A$ ${gA ? td(gA) : 'không đổi'}, vốn $K$ ${td(gK)}, lao động $L$ ${td(gL)}. Sản lượng $Q$ thay đổi khoảng bao nhiêu mỗi năm?`, p: { a: a, b: b, gA: gA, gK: gK, gL: gL }, dung: o(D),
      sai: [[o(gA + b * gK + a * gL), T`Đảo hai số mũ của $K$ và $L$.`], [o(gA + gK + gL), 'Cộng thẳng, quên nhân số mũ.'], [gA ? o(D - gA) : null, T`Quên phần của $A$.`], [o(gA + a * Math.abs(gK) + b * Math.abs(gL)), 'Bỏ quên dấu trừ của phần giảm.'], [o((gA + gK + gL) / 3), 'Lấy trung bình cộng, không đúng.'], [o(D + 1.5), 'Tính nhầm.']],
      doc: T`$\%Q=\%A+${f(a)}\cdot\%K+${f(b)}\cdot\%L$.`,
      steps: [['Số mũ đem xuống làm hệ số nhân.', T`\%Q=\%A+${f(a)}\,\%K+${f(b)}\,\%L`, ''], ['Thế số, giảm thì ghi dấu trừ.', T`${gA}+${f(a)}\cdot${am(gK)}+${f(b)}\cdot${am(gL)}=${f(D, 2)}`, '']],
      chot: 'Phần trăm thì cộng, số mũ thì nhân vào phần trăm của chính nó.',
      hinh: { k: 'tbl', h: ['Thứ', 'đổi', 'số mũ', 'góp vào Q'], r: [[0, '$A$', '$' + gA + '\\%$', '1', '@2|$' + gA + '\\%$'], [0, '$K$', '$' + gK + '\\%$', '$' + f(a) + '$', '@2|$' + f(a * gK) + '\\%$'], [0, '$L$', '$' + gL + '\\%$', '$' + f(b) + '$', '@2|$' + f(b * gL) + '\\%$'], [2, '*Q', '', '', '*$' + f(D) + '\\%$']] }
    };
  });
})();
