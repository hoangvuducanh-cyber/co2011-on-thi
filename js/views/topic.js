/* Sảnh của 1 dạng + cửa vào 4 nấc. */
(function () {
  var R = RENDER, TOI_DA = 6;
  function kieu(tid) { try { return (window.SINH && SINH.kieu && SINH.kieu(tid)) || []; } catch (e) { return []; } }
  function mot(tid, id) { try { return SINH.mot(tid, id); } catch (e) { return null; } }
  function ds(t) { // câu của ải: đề mẫu và câu điền bước chỉ quay lại khi dạng có ít câu
    var id = function (q) { return q.qid; }, le = t.qs.filter(function (q) { return !/:(de|bt0)$/.test(q.qid); });
    if (le.length > TOI_DA) { // dạng nhiều câu: mỗi lượt vài câu, câu chưa làm và câu đề thật đi trước. Phần còn lại gặp ở lượt sau, ở Trộn đề và Thi thử
      var A = {}; STORE.getState().attempts.forEach(function (a) { A[a.qid] = a.correct ? 2 : 1; });
      var diem = function (q) { return (A[q.qid] || 0) * 2 + (q.that || q.nhan ? 0 : 1); };
      le = le.map(function (q, i) { return [diem(q), i, q]; }).sort(function (a, b) { return a[0] - b[0] || a[1] - b[1]; }).slice(0, TOI_DA).map(function (x) { return x[2]; });
    }
    // câu lần trước đã đúng thì đổi sang số mới, dạng ít câu thì thêm số mới cho đủ 4: làm được chứ không phải nhớ đáp án
    var D = {}; STORE.getState().attempts.forEach(function (a) { D[a.qid] = a.correct; });
    le = le.map(id).filter(function (q) { return !D[q]; });
    var dich = Math.min(TOI_DA, Math.max(4, t.qs.length - 2));
    var K = kieu(t.id).map(function (k) { return mot(t.id, k.id); }).filter(function (q) { return q && R.cau(q); }); // mỗi kiểu hỏi ít nhất 1 câu
    if (K.length) { le = le.concat(K); return le.concat(SINH.loat(t.id, Math.max(0, 4 - le.length))); }
    return le.concat(SINH.loat(t.id, Math.max(0, dich - le.length)));
  }
  function nutTiep(duoi) { // dạng kế trong việc hôm nay
    var ke = PLAN.homNay().ds.filter(function (x) { return !PLAN.xong(x); })[0];
    return ke ? '<a class="btn btn-pri btn-to" href="#' + ke + '/' + (duoi || PLAN.cua(ke)) + '">Dạng tiếp: ' + R.esc(R.topic(ke).ten) + ' ▶</a>' : '<a class="btn btn-pri btn-to" href="#home">Xong phần dạng, về lộ trình ▶</a>';
  }
  var VE = function (t) { return '<a class="btn btn-ghost" href="#' + t.id + '">Về sảnh</a>'; };
  function moi(box, t) { // luyện số mới, làm bao nhiêu lượt cũng được
    var huy;
    (function chay() {
      huy = PLAY.lam(box, {
        khoa: t.id + '-moi', ve: '#' + t.id, ds: SINH.loat(t.id, 5), lai: true,
        xong: function (k, nut) { nut.innerHTML = '<button type="button" class="btn btn-pri btn-to" data-them>Thêm 5 câu nữa ▶</button>' + (k.dung < k.tong ? '<a class="btn btn-sec" href="#' + t.id + '/mau">Coi lại làm mẫu</a>' : '') + VE(t); nut.querySelector('[data-them]').onclick = chay; }
      });
    })();
    return function () { huy(); };
  }
  function tat(box, t) { // đi tắt: 2 câu số mới, đúng cả hai, kịp giờ, không đoán thì khỏi học lại
    return PLAY.lam(box, {
      khoa: t.id + '-tat', ve: '#' + t.id, ds: SINH.loat(t.id, 2),
      xong: function (k, nut) {
        var qua = k.kq.length > 0 && !k.bo && k.kq.every(function (x) { return x.ok && x.kip && x.conf === 'chac'; });
        if (qua) { STORE.xongNac(t.id, 'v'); STORE.setTopicStars(t.id, 2); }
        nut.innerHTML = qua ? '<p class="kq-loi">Dạng này biết rồi, qua luôn.</p>' + nutTiep('tat') + VE(t) :
          '<p class="kq-loi">' + (k.dung === k.tong ? 'Đúng nhưng còn đoán hoặc chậm. Học qua một lượt cho chắc.' : 'Chưa chắc. Học qua một lượt là được.') + '</p><a class="btn btn-pri btn-to" href="#' + t.id + '/mau">Học dạng này ▶</a>' + VE(t);
      }
    });
  }
  function ai(box, t) {
    return PLAY.lam(box, {
      khoa: t.id, ve: '#' + t.id, ds: ds(t), lai: true,
      xong: function (k, nut) {
        STORE.xongNac(t.id, 'v');
        STORE.setTopicStars(t.id, !k.tong ? 0 : k.dung === k.tong && k.kq.every(function (x) { return x.kip; }) ? 3 : k.dung / k.tong >= 0.6 ? 2 : 1);
        nut.innerHTML = nutTiep() + '<a class="btn btn-sec" href="#' + t.id + '/moi">Thêm 5 câu số mới</a>' +
          (k.dung < k.tong ? '<a class="btn btn-sec" href="#' + t.id + '/mau">Coi lại làm mẫu</a>' : '') + VE(t);
      }
    });
  }
  function kieuHTML(t) { // dạng này hỏi mấy kiểu: chạm là làm 1 câu kiểu đó, làm đúng rồi thì có dấu tick
    var A = STORE.getState().attempts, L = kieu(t.id).map(function (k) { return [k, mot(t.id, k.id)]; }).filter(function (x) { return x[1]; });
    if (!L.length) return '';
    return '<section class="card"><h2 class="muc">Dạng này hỏi ' + L.length + ' kiểu <span class="nho">chạm để làm 1 câu</span></h2><div class="kieu-ds">' + L.map(function (x) {
      var d = x[1].replace(/_\d+$/, '_'), ok = A.some(function (a) { return a.correct && a.qid.indexOf(d) === 0; });
      return '<a class="chip-btn' + (ok ? ' is-xong' : '') + '" href="#' + x[1].replace(':', '/cau/') + '">' + R.rich(x[0].ten) + '</a>';
    }).join('') + '</div></section>';
  }
  function render(box, ctx) {
    var t = R.topic(ctx.tid), sub = ctx.sub;
    if (!t) { location.hash = '#home'; return; }
    STORE.setLastTopic(t.id);
    if (sub === 'nghich') return PLAY.nghich(box, t.id);
    if (sub === 'mau') return PLAY.mau(box, t.id);
    if (sub === 'dien') return PLAY.dien(box, t.id);
    if (sub === 'ai') return ai(box, t);
    if (sub === 'moi') return moi(box, t);
    if (sub === 'tat') return tat(box, t);
    var c = /^cau\/(\w+)$/.exec(sub || '');
    if (c && R.cau(t.id + ':' + c[1])) return PLAY.lam(box, { khoa: t.id + '-' + c[1], ve: '#' + t.id, ds: [t.id + ':' + c[1]], xong: function (k, nut) { nut.innerHTML = (/^g\d+_\d+$/.test(c[1]) ? '<a class="btn btn-sec" href="#' + SINH.anhEm(t.id + ':' + c[1]).replace(':', '/cau/') + '">Thêm 1 câu kiểu này</a>' : '') + '<a class="btn btn-pri btn-to" href="#' + t.id + '">Về sảnh ▶</a>'; } });

    var v = /^xem\/(\w+)$/.exec(sub || '');
    if (v && R.cau(t.id + ':' + v[1])) return PLAY.mau(box, t.id, R.cau(t.id + ':' + v[1]));

    var n = STORE.nac(t.id), ke = PLAN.tiep(t.id), dodang = PLAY.dangDo(t.id), A = {};
    STORE.getState().attempts.forEach(function (a) { A[a.qid] = a.correct; });
    var so = ds(t).length, thuoc = t.phai_nho.filter(function (p) { return p.muc === 'thuoc'; }), hieu = t.phai_nho.filter(function (p) { return p.muc !== 'thuoc'; });
    box.innerHTML = '<div class="sanh is-' + R.mauPhan(t.phan) + '">' +
      '<header class="sanh-dau"><p class="sanh-phan">Dạng ' + R.so(t) + ' · ' + R.esc(t.phan) + (t.n ? ' <span class="tag is-that">đã ra thi ' + t.n + ' lần</span>' : '') + '</p><h1>' + R.esc(t.ten) + '</h1><p class="sanh-hd">' + R.rich(t.hinh_dung) + '</p></header>' +
      '<div class="sanh-2"><div class="sanh-trai"><nav class="card duong" aria-label="Các bước học">' + '<div class="sanh-nut">' + (n.v ? nutTiep() + '<button type="button" class="btn btn-sec" data-bd>✓ Đã xong. Bỏ đánh dấu</button>' : '<a class="btn btn-pri btn-to" href="#' + t.id + '/ai">Biết rồi, vào ải luôn ▶</a><button type="button" class="btn btn-sec btn-to" data-bq>Bỏ qua dạng này</button>') + '</div>' + (n.v ? '' : '<a href="#' + t.id + '/tat" class="nac is-tat"><i>⚡</i><span><b>Biết rồi? Đi tắt</b><small>Đúng 2 câu số mới là qua luôn</small></span><em>Thử ▶</em></a>') + PLAN.NAC.map(function (z, i) {
        var x = n[z[0]] || n.v, k = ke === z;
        return '<a href="#' + t.id + '/' + z[1] + '" class="nac' + (x ? ' is-xong' : '') + (k ? ' is-ke' : '') + '"><i>' + (x ? '✓' : i + 1) + '</i><span><b>' + z[2] + '</b><small>' + (z[0] === 'v' ? so + ' câu, có đồng hồ' : z[3]) + '</small></span><em>' + (k ? (dodang && z[0] === 'v' ? 'Làm tiếp ▶' : 'Vào ▶') : '') + '</em></a>';
      }).join('') + (n.v ? '<a href="#' + t.id + '/moi" class="nac is-ke"><i>∞</i><span><b>Luyện số mới</b><small>5 câu, số khác mỗi lần</small></span><em>Vào ▶</em></a>' : '') + '</nav>' +
      kieuHTML(t) + '<section class="card"><h2 class="muc">Từng câu <span class="nho">chạm để làm riêng</span> ' + SOTAY.the(t.id) + '</h2><div class="cau-ds">' + t.qs.map(function (q, i) { var k = q.qid.split(':')[1]; return '<a href="#' + t.id + '/cau/' + k + '" class="cau-o' + (A[q.qid] === true ? ' is-ok' : A[q.qid] === false ? ' is-bad' : '') + '" aria-label="Câu ' + (i + 1) + (q.that ? ', đề thật ' + q.that : '') + '">' + (i + 1) + (q.that ? '<small>' + q.that + '</small>' : '') + '</a>'; }).join('') + VT.q.filter(function (q) { return q.tid === t.id; }).map(function (q) { return '<a href="#' + t.id + '/cau/' + q.qid.split(':')[1] + '" class="cau-o' + (A[q.qid] === true ? ' is-ok' : A[q.qid] === false ? ' is-bad' : '') + '" aria-label="' + q.nhan + '">VT<small>câu ' + q.so + '</small></a>'; }).join('') + '</div>' + (n.v ? '' : '<div class="nut-hang"><a class="btn btn-sec" href="#' + t.id + '/moi">Luyện 5 câu số mới</a></div>') + '</section></div>' +
      '<div class="sanh-phai"><section class="card"><h2 class="muc">' + (thuoc.length ? 'Phải thuộc' : 'Chỉ cần hiểu') + '</h2><div class="ct-ds">' + (thuoc.length ? thuoc : hieu).map(function (p) { return R.theCT(p, { tran: 1 }); }).join('') + '</div></section>' +
      '<section class="card"><h2 class="muc">Thấy gì trong đề thì biết là dạng này</h2><ul class="dau">' + t.nhan_dang.slice(0, 3).map(function (d) { return '<li>' + R.rich(d) + '</li>'; }).join('') + '</ul></section>' +
      '<section class="card"><h2 class="muc">Cần gốc gì <span class="nho">quên thì bấm, 1 phút là nhớ</span></h2><div class="hang">' + R.chipGoc(t.id) + '</div></section>' +
      '<section class="card sanh-vid"></section>' +
      (t.meo.length ? '<details class="card gap"><summary>Mẹo tà đạo (' + t.meo.length + ')</summary><div class="gap-trong">' + t.meo.map(function (m) { return '<div class="meo"><p><b>' + R.rich(m.meo) + '</b></p><ol>' + (m.lam || []).map(function (l) { return '<li>' + R.rich(l) + '</li>'; }).join('') + '</ol>' + (m.khi_sai ? '<p class="meo-can">Đừng dùng khi: ' + R.rich(m.khi_sai) + '</p>' : '') + '</div>'; }).join('') + '</div></details>' : '') +
      (t.bay.length ? '<details class="card gap"><summary>Bẫy hay dính (' + t.bay.length + ')</summary><div class="gap-trong">' + t.bay.map(function (b) { return '<div class="bay"><p class="bay-s"><i>✕</i><span>' + R.rich(b.sai) + '</span></p><p class="bay-d"><i>✓</i><span>' + R.rich(b.dung) + '</span></p></div>'; }).join('') + '</div></details>' : '') +
      (thuoc.length && hieu.length || t.khoi_nho.length ? '<details class="card gap"><summary>Khỏi học thuộc, hiểu là đủ</summary><div class="gap-trong">' + (thuoc.length ? hieu.map(function (p) { return R.theCT(p); }).join('') : '') + '<ul class="dau">' + t.khoi_nho.map(function (d) { return '<li>' + R.rich(d) + '</li>'; }).join('') + '</ul></div></details>' : '') +
      '</div></div></div>';
    var bq = box.querySelector('[data-bq]'), bd = box.querySelector('[data-bd]');
    if (bq) bq.onclick = function () { STORE.xongNac(t.id, 'v'); render(box, ctx); }; // đánh dấu xong trong kế hoạch
    if (bd) bd.onclick = function () { var N = STORE.getState().nac; delete N[t.id].v; if (!Object.keys(N[t.id]).length) delete N[t.id]; STORE.save(); render(box, ctx); };
    R.video(box.querySelector('.sanh-vid'), t.id);
    R.vua(box);
    box.querySelectorAll('details').forEach(function (d) { d.addEventListener('toggle', function () { R.vua(d); }); });
  }
  VIEWS.topic = { render: render };
})();
