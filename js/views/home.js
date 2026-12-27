/* Lộ trình theo số giờ còn lại + trang chủ. */
(function () {
  var R = RENDER;
  window.VIEWS = window.VIEWS || {};
  // hay ra thi trước, cần gốc trước; dừng giữa chừng thì vẫn đã học phần đáng điểm nhất
  var THU_TU = 't08 t20 t04 t40 t07 t23 t05 t41 t36 t01 t21 t38 t44 t22 t02 t09 t37 t43 t42 t45 t18 t25 t03 t06 t39 t24 t33 t32 t10 t11 t12 t13 t14 t15 t16 t17 t19 t26 t27 t28 t29 t30 t31 t34 t35'.split(' ');
  var NAC = [['n', 'nghich', 'Nghịch', 'Kéo thử cho thấy quy luật'], ['m', 'mau', 'Làm mẫu', 'Coi giải từng bước, có hình'], ['d', 'dien', 'Điền bước', 'Tự điền chỗ trống, sai sửa liền'], ['v', 'ai', 'Vào ải', 'Tự làm, có đồng hồ']];

  function xong(tid) { return !!STORE.nac(tid).v; }
  function tiep(tid) { var n = STORE.nac(tid); if (n.v) return null; for (var i = 0; i < 4; i++) if (!n[NAC[i][0]] && !NAC.slice(i + 1).some(function (z) { return n[z[0]]; })) return NAC[i]; return NAC[3]; }
  function conNgay() {
    var a = new Date(), b = new Date(STORE.getState().examDate);
    a.setHours(0, 0, 0, 0); b.setHours(0, 0, 0, 0);
    return Math.max(0, Math.round((b - a) / 864e5));
  }
  function conLai() { return THU_TU.filter(function (t) { return !xong(t); }); }
  // lộ trình theo số giờ còn lại: mỗi mức lấy đủ số dạng cho vừa giờ, dạng hay ra thi lấy trước
  var GIO = { 2: 4, 5: 9, 10: 25 };
  function homNay() {
    var S = STORE.getState(), d = STORE.todayStr();
    if (!S.plan || S.plan.d !== d || S.plan.v !== 2) datGio((S.plan && S.plan.gio) || 10);
    return S.plan;
  }
  function datGio(g) {
    var S = STORE.getState(), d = STORE.todayStr(), cu = S.plan && S.plan.d === d ? S.plan : { tron: 0 };
    // dạng đã xong luôn ở lại danh sách và tô xanh, kể cả xong từ hôm trước. Cả ngày: đúng 25 dạng đầu; ít giờ: dạng đã xong + vài dạng kế
    var n = 0, ds = g === 10 ? THU_TU.slice(0, GIO[g]) : THU_TU.filter(function (t) { return xong(t) || n++ < GIO[g]; });
    S.plan = { v: 2, d: d, gio: g, tron: cu.tron || 0, ds: ds };
    STORE.save();
  }
  function daHoc() { return THU_TU.filter(xong); }
  function theHan() { // thẻ công thức phải thuộc của dạng đã học, hôm nay chưa ôn
    var d = STORE.todayStr(), r = [];
    THU_TU.forEach(function (tid) {
      if (!STORE.nac(tid).m && !xong(tid)) return;
      R.topic(tid).phai_nho.forEach(function (p, i) { if (p.muc === 'thuoc') { var c = STORE.getNhoCard(tid + ':' + i); if (c.dates.length < 3 && c.dates.indexOf(d) < 0) r.push(tid + ':' + i); } });
    });
    return r;
  }
  // chọn câu trộn: mỗi dạng 1 câu, ưu tiên câu sai / chưa gặp / lâu chưa đụng
  function tron(n, tids) {
    var L = {}, A = STORE.getState().attempts;
    A.forEach(function (a) { L[a.qid] = a; });
    var pool = R.shuffle(tids.slice());
    function diem(q) { var a = L[q.qid]; return !a ? 1 : !a.correct ? 0 : 2 + a.ts / 1e13; }
    var hang = pool.map(function (t) { return R.shuffle(R.topic(t).qs).sort(function (x, y) { return diem(x) - diem(y); }); });
    hang.sort(function (x, y) { return diem(x[0]) - diem(y[0]); });
    var out = [], v = 0;
    while (out.length < n && hang.some(function (h) { return h[v]; })) { hang.forEach(function (h) { if (h[v] && out.length < n) out.push(h[v].qid); }); v++; }
    // câu lần trước đã đúng thì đổi sang số mới cùng dạng
    return R.shuffle(out).map(function (q) { return L[q] && L[q].correct ? SINH.loat(q.split(':')[0], 1)[0] : q; });
  }
  // ước lượng điểm: khả năng đúng của từng dạng (6 lần làm gần nhất, chưa làm thì coi như khoanh đại 1/4) nhân với số câu dạng đó thường chiếm trong đề 25 câu
  function duKien() {
    var A = {}, tong = { au: 0, dl: 0 }, diem = 0;
    STORE.getState().attempts.forEach(function (a) { (A[a.tid] = A[a.tid] || []).push(a); });
    var L = R.topics.map(function (t) { var p = R.mauPhan(t.phan) === 'au' ? 'au' : 'dl'; tong[p] += t.n + 1; return { t: t, p: p }; });
    L.forEach(function (x) {
      var B = (A[x.t.id] || []).slice(-6), s = 0.4, d = 0.1;
      B.forEach(function (a, i) { var w = 1 - 0.1 * (B.length - 1 - i); s += w; d += w * (!a.correct ? 0 : a.conf === 'doan' ? 0.5 : a.onTime ? 1 : 0.7); });
      var nang = 0.4 * (x.p === 'au' ? 12 : 13) * (x.t.n + 1) / tong[x.p];
      x.duoc = nang * d / s; x.them = nang * Math.max(0, 0.95 - d / s); diem += x.duoc;
    });
    return { diem: diem, va: L.sort(function (a, b) { return b.them - a.them; }).slice(0, 4), so: STORE.getState().attempts.length };
  }
  function pip(tid) { var n = STORE.nac(tid); return '<span class="pip">' + NAC.map(function (z) { return '<i class="' + (n[z[0]] || n.v ? 'is-on' : '') + '"></i>'; }).join('') + '</span>'; }
  // cửa vào nhanh nhất của 1 dạng khi còn ít giờ: quen thì thử 2 câu, lạ hoặc mới sai thì coi mẫu trước
  function cua(t) { var n = STORE.nac(t), k = tiep(t); if (!k) return ''; if (Object.keys(n).length) return k[1]; return STORE.getState().on.quet[t] === 'q' ? 'tat' : 'mau'; }
  window.PLAN = { THU_TU: THU_TU, NAC: NAC, xong: xong, tiep: tiep, cua: cua, pip: pip, conNgay: conNgay, homNay: homNay, datGio: datGio, daHoc: daHoc, theHan: theHan, tron: tron, duKien: duKien };

  // các trạm của hôm nay: [mã, tên, phụ, phút, xong chưa, đường vào]
  function tram() {
    var P = homNay(), S = STORE.getState(), O = S.on, g = P.gio, d = P.d, L = [VIEWS.gio.tram()], sai = STORE.activeMistakes().length;
    function ngay(k) { return O.ngay[k] === d; }
    var vt = VT.xong(), con = P.ds.filter(function (t) { return !xong(t); });
    var thi = (S.mocks || []).filter(function (m) { return new Date(m.ts).toDateString() === new Date().toDateString() && (m.tong || m.total) >= 25 && !/^vt/.test(m.ma || ''); }).length;
    var lam = {}; S.attempts.forEach(function (a) { lam[a.qid] = 1; });
    R.de.filter(function (x) { return x.quiz; }).forEach(function (x) { var n = x.cau.filter(function (q) { return lam[q.qid]; }).length; L.push([x.ma, x.ten + ' của thầy', 'đã làm ' + n + '/' + x.cau.length, x.cau.length + 5, n >= x.cau.length, '#de/quiz/' + x.ma]); });
    L.push(['vt', 'Võ Tiến, ' + VT.q.length + ' câu', vt ? 'đã làm ' + vt + '/' + VT.q.length : 'tài liệu ưu tiên số một', g > 2 ? 60 : 40, vt >= VT.q.length, '#vt']);
    L.push(['dang', P.ds.length + ' dạng hay ra nhất', con.length ? 'xong ' + (P.ds.length - con.length) + '/' + P.ds.length : 'xong hết', (con.length || P.ds.length) * 10, !con.length, con.length ? '#' + con[0] + '/' + cua(con[0]) : '#dang']);
    L.push(['vet', 'Học vẹt: bắn 20 cặp', 'thấy chữ gì bật ra câu gì', 15, ngay('vet'), '#vet/ban']);
    L.push(['bay', 'Luyện 12 cái bẫy', 'né mấy chỗ mất điểm oan', 10, ngay('bay'), '#bay/don']);
    if (g > 2) L.push(['ly', 'Lý thuyết 20 câu', 'đúng hay sai', 10, ngay('ly'), '#ly/don']);
    if (g > 2) L.push(['thi', 'Thi thử 25 câu', '80 phút, bấm giờ như thật', 80, thi >= 1, '#thithu']);
    if (g > 2) L.push(['solo', 'Làm lại câu sai', sai ? sai + ' câu đang chờ' : 'chưa có câu nào', 20, thi >= 1 && !sai, '#solo']);
    if (g > 5) L.push(['thi2', 'Thi thử lần hai', 'nhắm 24/25', 80, thi >= 2, '#thithu']);
    L.push(['a4', 'Chép tờ phao', 'đã chép ' + Object.keys(S.chep).length + ' dạng', g > 2 ? 30 : 20, Object.keys(S.chep).length >= (g > 5 ? 25 : g > 2 ? 15 : 8), '#a4/chep']);
    return L;
  }
  function render(box) {
    var P = homNay(), S = STORE.getState(), ng = conNgay(), hoc = daHoc(), T = tram(), ke = T.filter(function (t) { return !t[4]; })[0], dk = duKien();
    var gio = Math.max(0, (new Date(S.examDate) - Date.now()) / 36e5), phut = T.reduce(function (s, t) { return s + (t[4] ? 0 : t[3]); }, 0);
    // đi hết lộ trình thì chạm bao nhiêu câu đề thật đã gom
    var co = {}; P.ds.concat(hoc).forEach(function (t) { co[t] = 1; }); VT.q.forEach(function (q) { co[q.tid] = 1; });
    var th = R.bank.filter(function (q) { return q.that; }), cham = th.filter(function (q) { return co[q.tid]; }).length;
    function so1(x) { return x.toFixed(1).replace('.', ','); }
    box.innerHTML = '<div class="nha">' +
      '<section class="card nha-dau"><div class="nha-so"><b>' + (ng > 0 ? ng : Math.round(gio)) + '</b><span>' + (ng > 0 ? 'ngày' : 'giờ') + ' nữa thi</span></div>' +
      '<div class="nha-gio"><span>Hôm nay tao còn</span><div class="hang">' + [[2, '2 giờ'], [5, '5 giờ'], [10, 'Cả ngày']].map(function (z) { return '<button type="button" class="chip-btn' + (P.gio === z[0] ? ' is-on' : '') + '" data-gio="' + z[0] + '" aria-pressed="' + (P.gio === z[0]) + '">' + z[1] + '</button>'; }).join('') + '</div></div>' +
      (ke ? '<a class="btn btn-pri btn-lon" href="' + ke[5] + '"><span>' + (T[0] === ke && !hoc.length && !VT.xong() ? 'Bắt đầu' : 'Trạm kế') + ' ▶</span><small>' + ke[1] + '</small></a>' : '<a class="btn btn-pri btn-lon" href="#luyen"><span>Trộn đề ▶</span><small>Lộ trình hôm nay xong rồi</small></a>') + '</section>' +
      '<section class="card"><h2 class="muc">Lộ trình <span class="nho">' + (phut ? 'còn khoảng ' + (phut >= 60 ? Math.floor(phut / 60) + ' giờ ' + (phut % 60 ? phut % 60 + ' phút' : '') : phut + ' phút') : 'xong hết') + ', chạm dạng của ' + cham + '/' + th.length + ' câu đề thật</span></h2><ol class="lt">' + T.map(function (t, i) {
        return '<li class="' + (t[4] ? 'is-xong' : t === ke ? 'is-ke' : '') + '"><a href="' + t[5] + '"><i>' + (t[4] ? '✓' : i + 1) + '</i><span><b>' + t[1] + '</b><small>' + t[2] + '</small></span><em>' + t[3] + ' phút</em></a>' +
          (t[0] === 'dang' && P.ds.length ? '<div class="lt-dang">' + P.ds.map(function (d) { var o = R.topic(d), q = S.on.quet[d], x = xong(d); return '<a href="#' + d + (x ? '' : '/' + cua(d)) + '" class="' + (x ? 'is-xong' : q === 'l' ? 'is-la' : q === 'q' ? 'is-quen' : '') + '">' + R.esc(o.ten) + (o.n ? '<small>' + o.n + '</small>' : '') + '</a>'; }).join('') + '</div>' : '') + '</li>';
      }).join('') + '</ol></section>' +
      '<section class="card nha-diem"><div class="dk-so"><b>' + so1(dk.diem) + '</b><span>điểm dự kiến<small>' + (dk.so ? 'tính từ ' + dk.so + ' lượt đã làm' : 'chưa làm gì, khoanh đại cũng cỡ này') + '</small></span></div><div class="dk-thanh" aria-hidden="true"><i style="width:' + Math.min(100, dk.diem * 10).toFixed(1) + '%"></i><u><em>9,5</em></u></div>' +
      '<p class="nho">Làm mấy dạng này lên điểm nhanh nhất:</p><div class="hang">' + dk.va.map(function (x) { return '<a class="chip-btn" href="#' + x.t.id + (xong(x.t.id) ? '/moi' : '') + '">' + R.esc(x.t.ten) + '<b>+' + x.them.toFixed(2).replace('.', ',') + '</b></a>'; }).join('') + '</div></section>' +
      '<details class="card gap"><summary>Ngày thi, sao lưu tiến độ</summary><div class="gap-trong"><label>Giờ thi <input type="datetime-local" id="ngay" value="' + S.examDate + '"></label><p class="nho" data-luu></p><p class="nho">Web và artifact lưu riêng. Muốn chuyển qua lại: chép mã ở bên này, dán vào bên kia.</p><div class="hang"><button type="button" class="btn btn-sec" id="xuat">Chép mã</button><button type="button" class="btn btn-sec" id="nhapma">Dán mã</button></div><textarea id="ma" rows="3" aria-label="Mã sao lưu" placeholder="Mã sao lưu"></textarea><p class="nho" id="ma-kq"></p></div></details></div>';

    box.querySelectorAll('[data-gio]').forEach(function (b) { b.onclick = function () { datGio(+b.getAttribute('data-gio')); render(box); }; });
    box.querySelector('#ngay').onchange = function () { if (this.value) { STORE.setExamDate(this.value); render(box); } };
    if (window.LUU) LUU.ve(box.querySelector('[data-luu]'));
    var ma = box.querySelector('#ma'), kq = box.querySelector('#ma-kq');
    box.querySelector('#xuat').onclick = function () {
      ma.value = STORE.exportCode(); ma.select();
      if (navigator.clipboard) navigator.clipboard.writeText(ma.value).then(function () { kq.textContent = 'Đã chép.'; }, function () { kq.textContent = 'Bôi đen khung trên rồi chép tay.'; });
    };
    box.querySelector('#nhapma').onclick = function () {
      if (!ma.value.trim()) { kq.textContent = 'Dán mã vào khung trước đã.'; return; }
      try { STORE.importCode(ma.value); render(box); document.getElementById('ma-kq').textContent = 'Đã nạp tiến độ.'; } catch (e) { kq.textContent = 'Mã này không đọc được.'; }
    };
  }
  VIEWS.home = { render: render };
})();
