/* Kế hoạch từng ngày + trang chủ. */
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
  function homNay() {
    var S = STORE.getState(), d = STORE.todayStr();
    if (!S.plan || S.plan.d !== d) {
      var cl = conLai(), n = conNgay();
      S.plan = { d: d, ds: n <= 1 ? [] : cl.slice(0, Math.ceil(cl.length / Math.max(1, n - 1))), tron: 0 };
      STORE.save();
    }
    return S.plan;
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
  window.PLAN = { THU_TU: THU_TU, NAC: NAC, xong: xong, tiep: tiep, conNgay: conNgay, homNay: homNay, daHoc: daHoc, theHan: theHan, tron: tron, duKien: duKien };

  function pip(tid) { var n = STORE.nac(tid); return '<span class="pip">' + NAC.map(function (z) { return '<i class="' + (n[z[0]] || n.v ? 'is-on' : '') + '"></i>'; }).join('') + '</span>'; }

  function render(box) {
    var P = homNay(), S = STORE.getState(), ng = conNgay(), hoc = daHoc(), sai = STORE.activeMistakes(), the = theHan();
    var gio = Math.max(0, (new Date(S.examDate) - Date.now()) / 36e5);
    var truoc = hoc.filter(function (t) { return STORE.nac(t).v !== P.d; }).length >= 3;
    var viec = [];
    if (truoc) viec.push({ x: P.tron > 0, ten: 'Khởi động: 8 câu trộn dạng cũ', phu: 'Nhớ lại dạng hôm trước', h: '#luyen/go' });
    P.ds.forEach(function (t) { var o = R.topic(t), k = tiep(t), n = STORE.nac(t); viec.push({ x: xong(t), t: t, ten: o.ten, phu: k ? (Object.keys(n).length ? 'Tiếp: ' + k[2] : (o.n ? 'Đã ra thi ' + o.n + ' lần' : 'Mới')) : 'Xong', h: '#' + t + (k ? '/' + k[1] : '') }); });
    if (ng <= 3) viec.push({ x: (S.mocks || []).some(function (m) { return new Date(m.ts).toDateString() === new Date().toDateString(); }), ten: 'Thi thử 25 câu', phu: '80 phút như thật', h: '#thithu' });
    if (ng <= 2) viec.push({ x: Object.keys(S.chep).length > 25, ten: 'Chép tờ A4 mang vào phòng thi', phu: 'Chỉ công thức phải thuộc', h: '#a4' });
    if (the.length) viec.push({ x: false, ten: 'Lật ' + the.length + ' thẻ công thức', phu: 'Khoảng 10 giây một thẻ', h: '#nho' });
    if (sai.length) viec.push({ x: false, ten: 'Làm lại ' + sai.length + ' câu từng sai', phu: 'Đúng 2 buổi khác nhau thì tự biến mất', h: '#solo' });
    var ke = viec.filter(function (v) { return !v.x; })[0], het = P.ds.length && P.ds.every(xong), cl = conLai();
    var dau = !hoc.length && !Object.keys(S.nac).length, dk = duKien(), keTat = P.ds.filter(function (t) { return !xong(t); })[0];
    function so1(x) { return x.toFixed(1).replace('.', ','); }

    box.innerHTML = '<div class="nha">' +
      '<section class="card nha-dau"><div class="nha-so"><b>' + (ng > 0 ? ng : Math.round(gio)) + '</b><span>' + (ng > 0 ? 'ngày' : 'giờ') + ' nữa thi</span></div>' +
      '<div class="nha-tien"><div class="nha-thanh"><i style="width:' + (hoc.length / THU_TU.length * 100).toFixed(1) + '%"></i></div><p><b>' + hoc.length + '/' + THU_TU.length + '</b> dạng xong ải · ' + S.xp + ' XP</p></div>' +
      (ke ? '<a class="btn btn-pri btn-lon" href="' + ke.h + '"><span>' + (dau ? 'Bắt đầu' : 'Học tiếp') + ' ▶</span><small>' + R.esc(ke.ten) + '</small></a>' : '<a class="btn btn-pri btn-lon" href="#luyen"><span>Trộn đề ▶</span><small>Hôm nay xong hết rồi</small></a>') + '</section>' +
      '<section class="card nha-diem"><div class="dk-so"><b>' + so1(dk.diem) + '</b><span>điểm dự kiến<small>' + (dk.so ? 'tính từ ' + dk.so + ' lượt đã làm' : 'chưa làm gì, khoanh đại cũng cỡ này') + '</small></span></div><div class="dk-thanh" aria-hidden="true"><i style="width:' + Math.min(100, dk.diem * 10).toFixed(1) + '%"></i><u><em>9,5</em></u></div>' +
      '<p class="nho">Làm mấy dạng này lên điểm nhanh nhất:</p><div class="hang">' + dk.va.map(function (x) { return '<a class="chip-btn" href="#' + x.t.id + (xong(x.t.id) ? '/moi' : '') + '">' + R.esc(x.t.ten) + '<b>+' + x.them.toFixed(2).replace('.', ',') + '</b></a>'; }).join('') + '</div></section>' +
      '<section class="card nha-viec"><h2 class="muc">Hôm nay <span class="nho">' + (P.ds.length ? P.ds.length + ' dạng, hay ra thi học trước' : 'ngày tổng dượt') + '</span></h2><ol>' + viec.map(function (v) {
        return '<li><a href="' + v.h + '" class="viec' + (v.x ? ' is-xong' : '') + (v === ke ? ' is-ke' : '') + '"><i class="viec-o">' + (v.x ? '✓' : v.t ? R.so(R.topic(v.t)) : '') + '</i><span><b>' + R.esc(v.ten) + '</b><small>' + v.phu + '</small></span>' + (v.t ? pip(v.t) : '') + '</a></li>';
      }).join('') + '</ol>' + (keTat ? '<a class="btn btn-sec" href="#' + keTat + '/tat">⚡ Dò nhanh dạng đã biết</a>' : '') + (het && cl.length ? '<button type="button" class="btn btn-sec" id="them">Còn sức: lấy thêm 2 dạng</button>' : '') + '</section>' +
      '<section class="nha-map">' + ['rr', 'au', 'lt'].map(function (m) {
        var T = R.topics.filter(function (t) { return R.mauPhan(t.phan) === m; });
        var ten = { rr: 'Hệ động lực rời rạc', au: 'Automata', lt: 'Hệ động lực liên tục' }[m];
        return '<div class="map-khoi is-' + m + '"><h2 class="muc">' + ten + ' <span class="nho">' + T.filter(function (t) { return xong(t.id); }).length + '/' + T.length + '</span></h2><div class="map">' + T.map(function (t) {
          return '<a href="#' + t.id + '" class="o' + (STORE.topicStatus(t.id) === 'vung' ? ' is-vung' : xong(t.id) ? ' is-xong' : '') + '"><b>' + R.so(t) + '</b><span>' + R.esc(t.ten) + '</span>' + (t.n ? '<em>thi ' + t.n + ' lần</em>' : '') + pip(t.id) + '</a>';
        }).join('') + '</div></div>';
      }).join('') + '</section>' +
      '<details class="card gap"><summary>Ngày thi, sao lưu tiến độ</summary><div class="gap-trong"><label>Giờ thi <input type="datetime-local" id="ngay" value="' + S.examDate + '"></label><p class="nho">Điện thoại và iPad lưu riêng. Muốn chuyển qua lại: chép mã ở máy này, dán vào máy kia.</p><div class="hang"><button type="button" class="btn btn-sec" id="xuat">Chép mã</button><button type="button" class="btn btn-sec" id="nhapma">Dán mã</button></div><textarea id="ma" rows="3" aria-label="Mã sao lưu" placeholder="Mã sao lưu"></textarea><p class="nho" id="ma-kq"></p></div></details></div>';

    var them = box.querySelector('#them');
    if (them) them.onclick = function () { P.ds = P.ds.concat(cl.slice(0, 2)); STORE.save(); render(box); };
    box.querySelector('#ngay').onchange = function () { if (this.value) { STORE.setExamDate(this.value); S.plan = null; render(box); } };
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
