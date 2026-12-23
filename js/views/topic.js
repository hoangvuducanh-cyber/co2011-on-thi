/* Sảnh của 1 dạng + cửa vào 4 nấc. */
(function () {
  var R = RENDER, TOI_DA = 6;
  function ds(t) { // câu của ải: đề mẫu và câu điền bước chỉ quay lại khi dạng có ít câu
    var id = function (q) { return q.qid; }, le = t.qs.filter(function (q) { return !/:(de|bt0)$/.test(q.qid); });
    if (le.length > TOI_DA) { // dạng nhiều câu: mỗi lượt vài câu, câu chưa làm và câu đề thật đi trước. Phần còn lại gặp ở lượt sau, ở Trộn đề và Thi thử
      var A = {}; STORE.getState().attempts.forEach(function (a) { A[a.qid] = a.correct ? 2 : 1; });
      var diem = function (q) { return (A[q.qid] || 0) * 2 + (q.that || q.nhan ? 0 : 1); };
      le = le.map(function (q, i) { return [diem(q), i, q]; }).sort(function (a, b) { return a[0] - b[0] || a[1] - b[1]; }).slice(0, TOI_DA).map(function (x) { return x[2]; });
    }
    le = le.map(id);
    return le.length >= 3 ? le : le.concat(t.qs.filter(function (q) { return /:(de|bt0)$/.test(q.qid); }).map(id));
  }
  function ai(box, t) {
    return PLAY.lam(box, {
      khoa: t.id, ve: '#' + t.id, ds: ds(t), lai: true,
      xong: function (k, nut) {
        STORE.xongNac(t.id, 'v');
        STORE.setTopicStars(t.id, k.dung === k.tong && k.tb <= PLAY.NHIP ? 3 : k.dung / k.tong >= 0.6 ? 2 : 1);
        var P = PLAN.homNay(), ke = P.ds.filter(function (x) { return !PLAN.xong(x); })[0];
        nut.innerHTML = (ke ? '<a class="btn btn-pri btn-to" href="#' + ke + '/' + PLAN.tiep(ke)[1] + '">Dạng tiếp: ' + R.esc(R.topic(ke).ten) + ' ▶</a>' : '<a class="btn btn-pri btn-to" href="#home">Xong phần hôm nay ▶</a>') +
          (k.dung < k.tong ? '<a class="btn btn-sec" href="#' + t.id + '/mau">Coi lại làm mẫu</a>' : '') + '<a class="btn btn-ghost" href="#' + t.id + '">Về sảnh</a>';
      }
    });
  }
  function render(box, ctx) {
    var t = R.topic(ctx.tid), sub = ctx.sub;
    if (!t) { location.hash = '#home'; return; }
    STORE.setLastTopic(t.id);
    if (sub === 'nghich') return PLAY.nghich(box, t.id);
    if (sub === 'mau') return PLAY.mau(box, t.id);
    if (sub === 'dien') return PLAY.dien(box, t.id);
    if (sub === 'ai') return ai(box, t);
    var c = /^cau\/(\w+)$/.exec(sub || '');
    if (c && R.cau(t.id + ':' + c[1])) return PLAY.lam(box, { khoa: t.id + '-' + c[1], ve: '#' + t.id, ds: [t.id + ':' + c[1]], xong: function (k, nut) { nut.innerHTML = '<a class="btn btn-pri btn-to" href="#' + t.id + '">Về sảnh ▶</a>'; } });

    var v = /^xem\/(\w+)$/.exec(sub || '');
    if (v && R.cau(t.id + ':' + v[1])) return PLAY.mau(box, t.id, R.cau(t.id + ':' + v[1]));

    var n = STORE.nac(t.id), ke = PLAN.tiep(t.id), dodang = PLAY.dangDo(t.id), A = {};
    STORE.getState().attempts.forEach(function (a) { A[a.qid] = a.correct; });
    var so = ds(t).length, thuoc = t.phai_nho.filter(function (p) { return p.muc === 'thuoc'; }), hieu = t.phai_nho.filter(function (p) { return p.muc !== 'thuoc'; });
    box.innerHTML = '<div class="sanh is-' + R.mauPhan(t.phan) + '">' +
      '<header class="sanh-dau"><p class="sanh-phan">Dạng ' + R.so(t) + ' · ' + R.esc(t.phan) + (t.n ? ' <span class="tag is-that">đã ra thi ' + t.n + ' lần</span>' : '') + '</p><h1>' + R.esc(t.ten) + '</h1><p class="sanh-hd">' + R.rich(t.hinh_dung) + '</p></header>' +
      '<div class="sanh-2"><div class="sanh-trai"><nav class="card duong" aria-label="Các bước học">' + PLAN.NAC.map(function (z, i) {
        var x = n[z[0]] || n.v, k = ke === z;
        return '<a href="#' + t.id + '/' + z[1] + '" class="nac' + (x ? ' is-xong' : '') + (k ? ' is-ke' : '') + '"><i>' + (x ? '✓' : i + 1) + '</i><span><b>' + z[2] + '</b><small>' + (z[0] === 'v' ? so + ' câu, mỗi câu 3:12' : z[3]) + '</small></span><em>' + (k ? (dodang && z[0] === 'v' ? 'Làm tiếp ▶' : 'Vào ▶') : '') + '</em></a>';
      }).join('') + '</nav>' +
      '<section class="card"><h2 class="muc">Từng câu <span class="nho">chạm để làm riêng</span></h2><div class="cau-ds">' + t.qs.map(function (q, i) { var k = q.qid.split(':')[1]; return '<a href="#' + t.id + '/cau/' + k + '" class="cau-o' + (A[q.qid] === true ? ' is-ok' : A[q.qid] === false ? ' is-bad' : '') + '" aria-label="Câu ' + (i + 1) + (q.that ? ', đề thật ' + q.that : '') + '">' + (i + 1) + (q.that ? '<small>' + q.that + '</small>' : '') + '</a>'; }).join('') + '</div></section></div>' +
      '<div class="sanh-phai"><section class="card"><h2 class="muc">' + (thuoc.length ? 'Phải thuộc' : 'Chỉ cần hiểu') + '</h2><div class="ct-ds">' + (thuoc.length ? thuoc : hieu).map(function (p) { return R.theCT(p, { tran: 1 }); }).join('') + '</div></section>' +
      '<section class="card"><h2 class="muc">Thấy gì trong đề thì biết là dạng này</h2><ul class="dau">' + t.nhan_dang.slice(0, 3).map(function (d) { return '<li>' + R.rich(d) + '</li>'; }).join('') + '</ul></section>' +
      '<section class="card"><h2 class="muc">Cần gốc gì <span class="nho">quên thì bấm, 1 phút là nhớ</span></h2><div class="hang">' + R.chipGoc(t.id) + '</div></section>' +
      '<section class="card sanh-vid"></section>' +
      (t.meo.length ? '<details class="card gap"><summary>Mẹo tà đạo (' + t.meo.length + ')</summary><div class="gap-trong">' + t.meo.map(function (m) { return '<div class="meo"><p><b>' + R.rich(m.meo) + '</b></p><ol>' + (m.lam || []).map(function (l) { return '<li>' + R.rich(l) + '</li>'; }).join('') + '</ol>' + (m.khi_sai ? '<p class="meo-can">Đừng dùng khi: ' + R.rich(m.khi_sai) + '</p>' : '') + '</div>'; }).join('') + '</div></details>' : '') +
      (t.bay.length ? '<details class="card gap"><summary>Bẫy hay dính (' + t.bay.length + ')</summary><div class="gap-trong">' + t.bay.map(function (b) { return '<div class="bay"><p class="bay-s"><i>✕</i><span>' + R.rich(b.sai) + '</span></p><p class="bay-d"><i>✓</i><span>' + R.rich(b.dung) + '</span></p></div>'; }).join('') + '</div></details>' : '') +
      (thuoc.length && hieu.length || t.khoi_nho.length ? '<details class="card gap"><summary>Khỏi học thuộc, hiểu là đủ</summary><div class="gap-trong">' + (thuoc.length ? hieu.map(function (p) { return R.theCT(p); }).join('') : '') + '<ul class="dau">' + t.khoi_nho.map(function (d) { return '<li>' + R.rich(d) + '</li>'; }).join('') + '</ul></div></details>' : '') +
      '</div></div></div>';
    R.video(box.querySelector('.sanh-vid'), t.id);
    R.vua(box);
    box.querySelectorAll('details').forEach(function (d) { d.addEventListener('toggle', function () { R.vua(d); }); });
  }
  VIEWS.topic = { render: render };
})();
