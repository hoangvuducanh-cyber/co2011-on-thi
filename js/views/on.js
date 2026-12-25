/* Các trang ôn gấp: Võ Tiến, Quét dạng, Học vẹt, Bẫy, Lý thuyết, Làm đề, 45 dạng, Thêm. */
(function () {
  var R = RENDER, S = function () { return STORE.getState(); }, ON = function () { return S().on; };
  function xongHomNay(k) { ON().ngay[k] = STORE.todayStr(); STORE.save(); }
  function dungCuoi() { var D = {}; S().attempts.forEach(function (a) { D[a.qid] = a.correct; }); return D; } // lần làm gần nhất của từng câu
  function thanh(x, n) { return '<div class="tien"><i style="width:' + (n ? x / n * 100 : 0).toFixed(1) + '%"></i></div>'; }
  function them(n, html) { n.insertAdjacentHTML('beforeend', html); return n.lastElementChild; }
  function dau(ten, loi) { return '<h1>' + ten + '</h1>' + (loi ? '<p class="loi">' + loi + '</p>' : ''); }
  function hinhVao(el, spec, ds) { var v = VIZ.mount(el, spec); v.step(9, true); if (ds) ds.push(v); return v; }
  function ngauUu(L, diem) { return R.shuffle(L).map(function (x) { return [diem(x), x]; }).sort(function (a, b) { return a[0] - b[0]; }).map(function (x) { return x[1]; }); }
  function that() { return R.bank.filter(function (q) { return q.that; }); }
  function cauO(q, i, D, href) { return '<a href="' + href + '" class="cau-o' + (D[q.qid] === true ? ' is-ok' : D[q.qid] === false ? ' is-bad' : '') + '" aria-label="Câu ' + (i + 1) + '">' + (i + 1) + '</a>'; }

  /* ===== Võ Tiến ===== */
  var MAU = { rr: 'rr', lt: 'lt', au: 'au' };
  function vtNhom(n) { return VT.q.filter(function (q) { return n === 'het' || q.nhom === n; }); }
  VT.xong = function () { var D = dungCuoi(); return VT.q.filter(function (q) { return D[q.qid] !== undefined; }).length; };
  VIEWS.vt = {
    render: function (box, ctx) {
      var m = /^(lam|so)\/(rr|lt|au|het)$/.exec(ctx.sub || ''), c = /^cau\/(\d+)$/.exec(ctx.sub || ''), D = dungCuoi();
      function het(k, n) {
        var sau = VT.nhom.filter(function (z) { return vtNhom(z[0]).some(function (q) { return dungCuoi()[q.qid] === undefined; }); })[0];
        them(n, sau ? '<a class="btn btn-pri btn-to" href="#vt/lam/' + sau[0] + '">Tiếp: ' + sau[1] + ' ▶</a>' : '<a class="btn btn-pri btn-to" href="#home">Xong Võ Tiến, về lộ trình ▶</a>');
        them(n, '<a class="btn btn-ghost" href="#vt">Về mục Võ Tiến</a>');
      }
      if (c && VT.q[+c[1] - 1]) return PLAY.lam(box, { khoa: 'vt-c' + c[1], ve: '#vt', lai: true, ds: [VT.q[+c[1] - 1].qid], xong: function (k, n) { if (VT.q[+c[1]]) them(n, '<a class="btn btn-pri btn-to" href="#vt/cau/' + (+c[1] + 1) + '">Câu kế ▶</a>'); them(n, '<a class="btn btn-ghost" href="#vt">Về mục Võ Tiến</a>'); } });
      if (m && m[1] === 'lam') {
        var L = vtNhom(m[2]), con = L.filter(function (q) { return !D[q.qid]; });
        return PLAY.lam(box, { khoa: 'vt-' + m[2], ve: '#vt', ds: (con.length ? con : L).map(function (q) { return q.qid; }), xong: het });
      }
      if (m) { // số khác, cùng dạng với câu Võ Tiến
        var T = []; vtNhom(m[2]).forEach(function (q) { if (T.indexOf(q.tid) < 0) T.push(q.tid); });
        var ds = []; for (var v = 0; ds.length < 6 && v < 3; v++) R.shuffle(T).forEach(function (t) { if (ds.length < 6) { var q = SINH.loat(t, 1)[0]; if (ds.indexOf(q) < 0) ds.push(q); } });
        return PLAY.lam(box, { khoa: 'vt-so-' + m[2], ve: '#vt', ds: ds, lai: true, xong: het });
      }
      var x = VT.xong(), viz = [], b = 0;
      box.innerHTML = '<div class="trang trang-rong">' + dau('Võ Tiến HK251', 'Đủ ' + VT.q.length + ' câu trong file, có hình và giải từng bước. Làm mục này trước.') +
        '<div class="vt-tien">' + thanh(x, VT.q.length) + '<b>' + x + '/' + VT.q.length + '</b></div>' +
        '<div class="on-luoi">' + VT.nhom.map(function (z) {
          var L = vtNhom(z[0]), k = L.filter(function (q) { return D[q.qid] !== undefined; }).length;
          return '<section class="card is-' + MAU[z[0]] + ' vt-khoi"><h2 class="muc">' + z[1] + ' <span class="nho">' + k + '/' + L.length + '</span></h2><div class="cau-ds">' + L.map(function (q) { return cauO(q, q.so - 1, D, '#vt/cau/' + (VT.q.indexOf(q) + 1)); }).join('') + '</div><div class="nut-hang"><a class="btn btn-pri" href="#vt/lam/' + z[0] + '">' + (k === L.length ? 'Làm lại' : k ? 'Làm tiếp' : 'Làm từng câu') + ' ▶</a><button type="button" class="btn btn-sec" data-gio="' + z[0] + '">Bấm giờ</button><a class="btn btn-sec" href="#vt/so/' + z[0] + '">Số khác</a></div></section>';
        }).join('') + '</div>' +
        '<section class="card"><h2 class="muc">Võ Tiến bắt nhớ</h2><div class="hang" id="vt-tab">' + VT.bang.map(function (t, i) { return '<button type="button" class="chip-btn" data-b="' + i + '">' + t.ten + '</button>'; }).join('') + '</div><div class="hinh vt-hinh"></div></section>' +
        '<section class="card"><h2 class="muc">File gốc in sai ' + VT.loi.length + ' chỗ <span class="nho">đã sửa trong mục này</span></h2><div class="vt-loi">' + VT.loi.map(function (l) { var i = VT.q.findIndex(function (q) { return q.qid === l[3]; }); return '<div><b>' + (i >= 0 ? '<a href="#vt/cau/' + (i + 1) + '">' + l[0] + '</a>' : l[0]) + '</b><span class="is-s">✕ ' + R.rich(l[1]) + '</span><span class="is-d">✓ ' + R.rich(l[2]) + '</span></div>'; }).join('') + '</div></section>' +
        '<p class="nho">File thứ ba của Võ Tiến (Harmony: mạng Petri, BDD) là bài tập lớn HK251. Kế hoạch HK261 ghi cuối kỳ chỉ có Automata và Hệ động lực nên không đưa vào đây.</p></div>';
      function tab(i) { b = i; viz.forEach(function (v) { v.destroy(); }); viz = []; hinhVao(box.querySelector('.vt-hinh'), VT.bang[i].hinh, viz); box.querySelectorAll('[data-b]').forEach(function (e) { e.classList.toggle('is-on', +e.getAttribute('data-b') === i); }); }
      tab(b);
      box.querySelectorAll('[data-b]').forEach(function (e) { e.onclick = function () { tab(+e.getAttribute('data-b')); }; });
      box.querySelectorAll('[data-gio]').forEach(function (e) { e.onclick = function () { var n = e.getAttribute('data-gio'); THI.hoiVao(vtNhom(n).map(function (q) { return q.qid; }), { ten: 'Võ Tiến: ' + VT.nhom.filter(function (z) { return z[0] === n; })[0][1], ma: 'vt-' + n }); }; });
      return function () { viz.forEach(function (v) { v.destroy(); }); };
    }
  };

  /* ===== Quét dạng ===== */
  function cauQuet(t) { // câu gặp đầu tiên của dạng: Võ Tiến, rồi đề thật, rồi câu mẫu
    var v = VT.q.filter(function (q) { return q.tid === t; })[0], h = R.topic(t).qs.filter(function (q) { return q.that; })[0];
    return (v || h || R.topic(t).qs[0]).qid;
  }
  VIEWS.quet = {
    render: function (box, ctx) {
      var Q = ON().quet, T = PLAN.THU_TU, con = T.filter(function (t) { return !Q[t]; });
      if (ctx.sub === 'go' && con.length) return PLAY.quet(box, { ds: con.map(cauQuet), ve: '#quet', ghi: function (t, k) { Q[t] = k; STORE.save(); }, xong: function () { xongHomNay('quet'); if (location.hash === '#quet') VIEWS.quet.render(box, {}); else location.hash = '#quet'; } });
      var la = T.filter(function (t) { return Q[t] === 'l' && !PLAN.xong(t); }), quen = T.filter(function (t) { return Q[t] === 'q'; });
      box.innerHTML = '<div class="trang">' + dau('Quét dạng', 'Mỗi dạng gặp đúng một câu, hay ra thi đi trước. Khoảng 30 giây một dạng, lạ thì coi giải liền.') +
        '<section class="card"><div class="qt-so"><span class="is-d"><b>' + quen.length + '</b>quen</span><span class="is-s"><b>' + T.filter(function (t) { return Q[t] === 'l'; }).length + '</b>lạ</span><span><b>' + con.length + '</b>chưa gặp</span></div><div class="qt-thanh">' + T.map(function (t) { return '<i class="' + (Q[t] === 'q' ? 'is-d' : Q[t] ? 'is-s' : '') + '"></i>'; }).join('') + '</div><div class="nut-hang">' +
        (con.length ? '<a class="btn btn-pri btn-to" href="#quet/go">' + (con.length < T.length ? 'Quét tiếp' : 'Bắt đầu quét') + ' ▶</a>' : '<button type="button" class="btn btn-sec" id="lai">Quét lại từ đầu</button>') + '</div></section>' +
        (la.length ? '<section class="card"><h2 class="muc">Dạng lạ, học theo thứ tự này</h2><div class="viec-ds">' + la.map(function (t, i) { var o = R.topic(t); return '<a href="#' + t + '/mau" class="viec' + (i ? '' : ' is-ke') + '"><i class="viec-o">' + R.so(o) + '</i><span><b>' + R.esc(o.ten) + '</b><small>' + (o.n ? 'Đã ra thi ' + o.n + ' lần' : 'Chưa thấy ra thi') + '</small></span></a>'; }).join('') + '</div></section>' : '') + '</div>';
      var l = box.querySelector('#lai'); if (l) l.onclick = function () { ON().quet = {}; STORE.save(); VIEWS.quet.render(box, {}); };
    }
  };

  /* ===== Học vẹt ===== */
  function thuoc(id) { return (ON().vet[id] || 0) >= 2; }
  function an() { // câu đề thật mà mọi thẻ của dạng đó đã thuộc
    var co = {}; VET.forEach(function (v) { if (co[v[1]] === undefined) co[v[1]] = true; if (!thuoc(v[0])) co[v[1]] = false; });
    return that().map(function (q) { return !!co[q.tid]; });
  }
  function nhomVet(v) { return R.mauPhan(R.topic(v[1]).phan) === 'au'; }
  function ghiVet(id, ok) { var V = ON().vet; V[id] = ok ? Math.min(3, (V[id] || 0) + 1) : 0; }
  function banNhanh(box) {
    var L = ngauUu(VET, function (v) { return ON().vet[v[0]] || 0; }).slice(0, 20);
    return NHANH(box, {
      ve: '#vet', ten: 'Bắn nhanh', giay: 14, ep: true, tuDong: true,
      ds: R.shuffle(L).map(function (v) {
        var khac = R.shuffle(VET.filter(function (u) { return u[1] !== v[1] && nhomVet(u) === nhomVet(v); })).slice(0, 2);
        return { nhan: 'Thấy trong đề', h: v[2], op: [v[3], khac[0][3], khac[1][3]], da: 0, giai: v[4], link: '#' + v[1], khi: function (ok) { ghiVet(v[0], ok); } };
      }),
      xong: function (k, n) { xongHomNay('vet'); them(n, '<button type="button" class="btn btn-sec">Bắn 20 cặp nữa</button>').onclick = function () { banNhanh(box); }; }
    });
  }
  function nhinDe(box) {
    var L = R.shuffle(that().concat(VT.q)).slice(0, 10), T = PLAN.THU_TU;
    return NHANH(box, {
      ve: '#vet', ten: 'Nhìn đề bật dạng', giay: 40,
      ds: L.map(function (q) {
        var au = R.mauPhan(q.phan) === 'au', v = VET.filter(function (u) { return u[1] === q.tid; })[0];
        var khac = R.shuffle(T.filter(function (t) { return t !== q.tid && (R.mauPhan(R.topic(t).phan) === 'au') === au && R.topic(t).n; })).slice(0, 2);
        return { nhan: q.that ? 'Đề thật ' + q.that + ', dạng gì?' : 'Đề Võ Tiến, dạng gì?', h: q.text, op: [q.tid].concat(khac).map(function (t) { return R.topic(t).ten; }), da: 0, giai: v ? 'Câu phải bật ra: ' + v[3] : R.topic(q.tid).nhan_dang[0], link: '#' + q.tid + '/xem/' + q.qid.split(':')[1] };
      }),
      xong: function (k, n) { them(n, '<button type="button" class="btn btn-sec">10 đề khác</button>').onclick = function () { nhinDe(box); }; }
    });
  }
  function docThe(box, i) {
    i = Math.max(0, Math.min(VET.length - 1, i));
    var v = VET[i], t = R.topic(v[1]), k = 0, viz = null, iv = 0;
    document.body.classList.add('is-run');
    box.innerHTML = '<div class="run is-doc"><header class="run-top"><div class="run-row"><a class="ib" href="#vet" aria-label="Thoát">✕</a><div class="run-ten">' + R.esc(t.ten) + (t.n ? ' <span class="tag is-that">ra thi ' + t.n + ' lần</span>' : '') + '</div><div class="run-phai"><b>' + (i + 1) + '/' + VET.length + '</b></div></div></header>' +
      '<section class="card vet-the"><p class="nh-nhan">Thấy trong đề</p><p class="vet-thay">' + R.rich(v[2]) + '</p><p class="nh-nhan">Bật ra</p>' + (/^\$[^$]+\$$/.test(v[3]) ? R.toan(v[3]) : '<p class="vet-bat">' + R.rich(v[3]) + '</p>') + '<p class="vet-kem">' + R.rich(v[4]) + '</p>' + (v[5] ? R.casio(v[5]) : '') + '</section>' +
      '<section class="card vet-vd"><p class="nh-nhan">Ví dụ chạy</p><p class="nho">' + R.rich((R.cau(v[1] + ':de') || t.qs[0]).text) + '</p><div class="hinh"></div></section></div>' +
      '<footer class="run-bar"><button type="button" class="btn btn-ghost" data-l' + (i ? '' : ' disabled') + ' aria-label="Thẻ trước">◀</button><span class="gian"></span><button type="button" class="btn btn-sec btn-to" data-0>Chưa thuộc</button><button type="button" class="btn btn-pri btn-to" data-1>Thuộc rồi ▶</button></footer>';
    var el = box.querySelector('.hinh'), spec = (window.HINH && HINH[v[1] + ':de']) || (t.qs[0].hinh);
    if (spec) { viz = VIZ.mount(el, spec); viz.step(0, true); iv = setInterval(function () { k = (k + 1) % (t.qs[0].steps.length + 2); viz.step(Math.min(k, t.qs[0].steps.length)); }, 1500); } else box.querySelector('.vet-vd').hidden = true;
    R.vua(box); window.scrollTo(0, 0);
    function di(j) { if (j >= VET.length) { xongHomNay('vet'); location.hash = '#vet'; } else location.hash = '#vet/doc/' + (j + 1); }
    box.querySelector('[data-l]').onclick = function () { di(i - 1); };
    box.querySelector('[data-0]').onclick = function () { ON().vet[v[0]] = 0; STORE.save(); di(i + 1); };
    box.querySelector('[data-1]').onclick = function () { ON().vet[v[0]] = Math.max(2, ON().vet[v[0]] || 0); STORE.save(); di(i + 1); };
    return function () { clearInterval(iv); if (viz) viz.destroy(); document.body.classList.remove('is-run'); };
  }
  function bi(box) { // đếm trực tiếp từ đáp án của các câu đề thật đã gom
    var T = that(), d = { A: 0, B: 0, C: 0, D: 0 }, khac = [0, 0], gop = [0, 0], viz = [];
    T.forEach(function (q) {
      d[q.dap_an]++;
      q.lua_chon.forEach(function (o, i) { var ok = 'ABCD'[i] === q.dap_an, g = /(phương án|đáp án|đáp số) khác/i.test(o) ? khac : /đều sai|đều đúng|tất cả|^\W*[A-D]?\W*cả (ba|bốn)/i.test(o) ? gop : null; if (g) { g[1]++; if (ok) g[0]++; } });
    });
    var it = Object.keys(d).sort(function (a, b) { return d[a] - d[b]; })[0];
    box.innerHTML = '<div class="trang">' + dau('Bí thì khoanh', 'Đếm từ ' + T.length + ' câu đề thật trong web này. Chỉ dùng khi hết cách.') +
      '<section class="card"><h2 class="muc">Đáp án đúng rơi vào đâu</h2><div class="hinh"></div></section>' +
      '<section class="card"><ol class="dau bi-ds"><li><b>Không bỏ trống.</b> Khoanh đại cũng ăn $\\frac14$.</li><li>Gạch được <b>một</b> đáp án rồi mới đoán: từ 25% lên 33%.</li><li>Không có manh mối thì <b>tránh ' + it + '</b>: mới đúng ' + d[it] + '/' + T.length + ' lần.</li><li>"Phương án khác": đúng <b>' + khac[0] + '/' + khac[1] + '</b> lần gặp.</li><li>"Ba câu kia đều sai", "cả bốn": đúng <b>' + gop[0] + '/' + gop[1] + '</b> lần. Riêng Võ Tiến có một câu đúng là "tất cả" (Automata câu 2), nên thử được hai ý đúng rồi mới chọn.</li></ol></section>' +
      '<section class="card"><h2 class="muc">Thế ngược, nhanh hơn giải</h2><ol class="dau bi-ds"><li>Hỏi <b>công thức</b>: thế $t=0$ phải ra $P_0$, thế một nhịp phải ra đúng số lần gấp.</li><li>Hỏi <b>con số</b>: bấm từng đáp án vào đề, cái nào khớp thì chọn.</li><li>Hỏi <b>biểu thức, văn phạm</b>: thử $\\varepsilon$, $a$, $ab$, $ba$.</li><li>Hỏi <b>máy nhận chuỗi nào</b>: thử chuỗi ngắn nhất trước.</li></ol></section></div>';
    box.querySelectorAll('.bi-ds li').forEach(function (l) { l.innerHTML = l.innerHTML.replace(/\$([^$]+)\$/g, function (_, t) { return R.tex(t.replace(/&amp;/g, '&')); }); });
    hinhVao(box.querySelector('.hinh'), { k: 'bar', max: Math.max(d.A, d.B, d.C, d.D) * 1.15, r: Object.keys(d).map(function (k) { return [0, k, d[k], String(d[k]), k === it ? 'd' : 'g']; }) }, viz);
    return function () { viz.forEach(function (v) { v.destroy(); }); };
  }
  VIEWS.vet = {
    render: function (box, ctx) {
      var s = ctx.sub || '', m = /^doc(?:\/(\d+))?$/.exec(s);
      if (s === 'ban') return banNhanh(box);
      if (s === 'de') return nhinDe(box);
      if (s === 'bi') return bi(box);
      if (m) { var chua = VET.findIndex(function (v) { return !thuoc(v[0]); }); return docThe(box, m[1] ? +m[1] - 1 : Math.max(0, chua)); }
      var A = an(), n = A.filter(Boolean).length, tx = VET.filter(function (v) { return thuoc(v[0]); }).length;
      box.innerHTML = '<div class="trang trang-rong">' + dau('Học vẹt', 'Thấy chữ này trong đề thì bật ra câu kia. ' + VET.length + ' cặp là đủ nhận mặt mọi dạng từng ra thi.') +
        '<section class="card"><p class="vet-an"><b>' + n + '/' + A.length + '</b> câu đề thật có đủ câu thần chú <span class="nho">đã thuộc ' + tx + '/' + VET.length + ' cặp</span></p><div class="o-vuong" aria-hidden="true">' + A.map(function (x) { return '<i' + (x ? ' class="is-on"' : '') + '></i>'; }).join('') + '</div></section>' +
        '<div class="the-lon">' + [['#vet/doc', 'Đọc cả', 'Từng cặp một, có hình chạy', '1'], ['#vet/ban', 'Bắn nhanh', '20 cặp, 14 giây mỗi cặp', '2'], ['#vet/de', 'Nhìn đề bật dạng', '10 đề thật, đoán dạng', '3'], ['#nho', 'Lật thẻ công thức', 'Tự viết ra rồi lật', '4'], ['#vet/bi', 'Bí thì khoanh', 'Thống kê đáp án đề thật', '?']].map(function (z) { return '<a class="card" href="' + z[0] + '"><i>' + z[3] + '</i><span><b>' + z[1] + '</b><small>' + z[2] + '</small></span></a>'; }).join('') + '</div>' +
        '<section class="card"><h2 class="muc">Cả ' + VET.length + ' cặp <span class="nho">hay ra thi ở trên</span></h2><div class="vet-ds">' + VET.map(function (v, i) { return '<a href="#vet/doc/' + (i + 1) + '" class="' + (thuoc(v[0]) ? 'is-xong' : '') + '"><span>' + R.rich(v[2]) + '</span><b>' + R.rich(v[3]) + '</b></a>'; }).join('') + '</div></section></div>';
    }
  };

  /* ===== Bẫy ===== */
  function cauBay(L) {
    return L.map(function (z) {
      var b = BAY[z[0]], c = b.vd[z[1]], ma = z[0] + '.' + z[1];
      return { nhan: 'Bẫy: ' + b.ten, h: c[0], op: [c[2], c[1]], da: 0, giai: c[3], khi: function (ok) { ON().bay[ma] = ok ? 1 : 0; } };
    });
  }
  VIEWS.bay = {
    render: function (box, ctx) {
      var B = ON().bay, moi = [], m = /^(\d+)$/.exec(ctx.sub || ''), th = /^that\/(\d+)$/.exec(ctx.sub || ''), D = dungCuoi();
      BAY.forEach(function (b, i) { b.vd.forEach(function (_, j) { moi.push([i, j]); }); });
      function chay(L, ten) { return NHANH(box, { ve: '#bay', ten: ten, giay: 25, ds: cauBay(L), xong: function (k, n) { if (k.tong >= 10) xongHomNay('bay'); them(n, '<a class="btn btn-sec" href="#bay">Xem 12 kiểu gài</a>'); } }); }
      if (ctx.sub === 'don') return chay(ngauUu(moi, function (z) { var v = B[z.join('.')]; return v === 0 ? 0 : v ? 2 : 1; }).slice(0, 12), 'Luyện dồn');
      if (m && BAY[m[1]]) return chay(BAY[m[1]].vd.map(function (_, j) { return [+m[1], j]; }), BAY[m[1]].ten);
      if (th && BAY[th[1]]) {
        var L = []; BAY[th[1]].t.split(' ').forEach(function (t) { L = L.concat(R.topic(t).qs.filter(function (q) { return q.that; })); });
        return PLAY.lam(box, { khoa: 'bay-' + th[1], ve: '#bay', ds: ngauUu(L, function (q) { return D[q.qid] ? 2 : D[q.qid] === false ? 0 : 1; }).slice(0, 5).map(function (q) { return q.qid; }), xong: function (k, n) { them(n, '<a class="btn btn-pri btn-to" href="#bay">Về mục Bẫy ▶</a>'); } });
      }
      var qua = moi.filter(function (z) { return B[z.join('.')]; }).length;
      box.innerHTML = '<div class="trang trang-rong">' + dau('Bẫy', BAY.length + ' kiểu người ra đề hay gài. Biết mặt thì tự né.') +
        '<section class="card bay-dau"><div class="vt-tien">' + thanh(qua, moi.length) + '<b>' + qua + '/' + moi.length + '</b></div><a class="btn btn-pri btn-to" href="#bay/don">Luyện dồn 12 câu ▶</a></section>' +
        '<div class="on-luoi">' + BAY.map(function (b, i) {
          var k = b.vd.filter(function (_, j) { return B[i + '.' + j]; }).length;
          return '<section class="card bay-the"><h2 class="muc">' + (i + 1) + '. ' + b.ten + ' <span class="nho">' + k + '/' + b.vd.length + '</span></h2><p class="bay-s"><i>✕</i><span>' + R.rich(b.gai) + '</span></p><p class="bay-d"><i>✓</i><span>' + R.rich(b.ne) + '</span></p><div class="nut-hang"><a class="btn btn-sec" href="#bay/' + i + '">Luyện 3 câu</a><a class="btn btn-ghost" href="#bay/that/' + i + '">Câu đề thật</a></div></section>';
        }).join('') + '</div></div>';
      R.vua(box);
    }
  };

  /* ===== Lý thuyết ===== */
  function cauLy(L) {
    return L.map(function (z) {
      var g = LY[z[0]], c = g.c[z[1]], ma = g.id + z[1];
      return { nhan: g.ten, h: c[0], op: ['Đúng', 'Sai'], da: c[1] ? 0 : 1, giu: 1, giai: c[2], khi: function (ok) { ON().ly[ma] = ok ? 1 : 0; } };
    });
  }
  VIEWS.ly = {
    render: function (box, ctx) {
      var Y = ON().ly, het = [], viz = [], s = ctx.sub || '', m = /^([A-H])(\/go)?$/.exec(s);
      LY.forEach(function (g, i) { g.c.forEach(function (_, j) { het.push([i, j]); }); });
      function v(z) { return Y[LY[z[0]].id + z[1]]; }
      var sai = het.filter(function (z) { return v(z) === 0; }), qua = het.filter(v).length;
      function chay(L, ten, ve) { return NHANH(box, { ve: ve || '#ly', ten: ten, giay: 20, ds: cauLy(L), xong: function (k, n) { if (k.tong >= 10) xongHomNay('ly'); var con = het.length - het.filter(v).length; if (con) them(n, '<button type="button" class="btn btn-sec">Dồn tiếp ' + Math.min(20, con) + ' câu</button>').onclick = function () { chay(don(), 'Luyện dồn'); }; } }); }
      function don() { return ngauUu(het, function (z) { var x = v(z); return x === 0 ? 0 : x ? 2 : 1; }).slice(0, 20); }
      if (s === 'don') return chay(don(), 'Luyện dồn');
      if (s === 'sai' && sai.length) return chay(R.shuffle(sai), 'Câu từng trật');
      if (m) {
        var i = LY.findIndex(function (g) { return g.id === m[1]; }), g = LY[i], ke = LY[i + 1];
        if (m[2]) return chay(R.shuffle(g.c.map(function (_, j) { return [i, j]; })), g.ten, '#ly/' + g.id);
        box.innerHTML = '<div class="trang">' + dau(g.ten) + '<section class="card"><div class="hinh"></div></section><section class="card"><ol class="ly-y">' + g.y.map(function (y) { return '<li>' + R.rich(y) + '</li>'; }).join('') + '</ol><div class="nut-hang"><a class="btn btn-pri btn-to" href="#ly/' + g.id + '/go">Đúng hay sai, ' + g.c.length + ' câu ▶</a>' + (ke ? '<a class="btn btn-sec" href="#ly/' + ke.id + '">Sau: ' + ke.ten + '</a>' : '') + '<a class="btn btn-ghost" href="#ly">Về</a></div></section></div>';
        hinhVao(box.querySelector('.hinh'), g.hinh, viz); R.vua(box);
        return function () { viz.forEach(function (x) { x.destroy(); }); };
      }
      box.innerHTML = '<div class="trang trang-rong">' + dau('Lý thuyết', het.length + ' câu đúng sai, chia ' + LY.length + ' nhóm. Mỗi nhóm một hình và ba câu là đủ.') +
        '<section class="card bay-dau"><div class="vt-tien">' + thanh(qua, het.length) + '<b>' + qua + '/' + het.length + '</b></div><div class="hang"><a class="btn btn-pri btn-to" href="#ly/don">Luyện dồn 20 câu ▶</a>' + (sai.length ? '<a class="btn btn-sec" href="#ly/sai">Ôn ' + sai.length + ' câu trật</a>' : '') + '</div></section>' +
        '<div class="on-luoi">' + LY.map(function (g) { var k = g.c.filter(function (_, j) { return Y[g.id + j]; }).length; return '<a class="card ly-the" href="#ly/' + g.id + '"><h2 class="muc">' + g.ten + ' <span class="nho">' + k + '/' + g.c.length + '</span></h2><p>' + R.rich(g.y[0]) + '</p>' + thanh(k, g.c.length) + '</a>'; }).join('') + '</div></div>';
    }
  };

  /* ===== Làm đề ===== */
  function theoNam() {
    var M = {}; that().forEach(function (q) { (M[q.that] = M[q.that] || []).push(q); });
    function hang(k) { return (/giữa/.test(k) ? 0 : 1000) + +(/\d+/.exec(k) || [0])[0]; }
    return Object.keys(M).sort(function (a, b) { return hang(b) - hang(a); }).map(function (k) { return { ten: k, q: M[k] }; });
  }
  VIEWS.de = {
    render: function (box, ctx) {
      var N = theoNam(), m = /^nam\/(\d+)$/.exec(ctx.sub || ''), D = dungCuoi(), sai = STORE.activeMistakes().length, M = S().mocks || [];
      if (m && N[m[1]]) { var g = N[m[1]], con = g.q.filter(function (q) { return !D[q.qid]; }); return PLAY.lam(box, { khoa: 'nam-' + m[1], ve: '#de', an: true, ds: (con.length ? con : g.q).map(function (q) { return q.qid; }), xong: function (k, n) { them(n, '<a class="btn btn-pri btn-to" href="#de">Về mục Làm đề ▶</a>'); } }); }
      box.innerHTML = '<div class="trang trang-rong">' + dau('Làm đề') +
        '<div class="the-lon">' + [['#thithu', 'Thi thử 25 câu', '80 phút như thật, đề mới mỗi lần', '◷'], ['#vt', 'Võ Tiến', VT.xong() + '/' + VT.q.length + ' câu đã làm', 'V'], ['#luyen', 'Trộn đề', 'Vài câu lẫn lộn, không ghi tên dạng', '⇄'], ['#solo', 'Câu từng sai', sai ? sai + ' câu đang chờ' : 'Chưa có câu nào', '✕']].map(function (z) { return '<a class="card" href="' + z[0] + '"><i>' + z[3] + '</i><span><b>' + z[1] + '</b><small>' + z[2] + '</small></span></a>'; }).join('') + '</div>' +
        '<section class="card"><h2 class="muc">Đề thật theo năm <span class="nho">' + that().length + ' câu đã gom, mới nhất ở trên</span></h2><div class="nam-ds">' + N.map(function (g, i) {
          var d = g.q.filter(function (q) { return D[q.qid]; }).length;
          return '<div class="nam"><b>' + R.esc(g.ten.charAt(0).toUpperCase() + g.ten.slice(1)) + '</b><span class="nam-t">' + thanh(d, g.q.length) + '<small>đúng ' + d + '/' + g.q.length + '</small></span><a class="btn btn-sec" href="#de/nam/' + i + '">Từng câu</a><button type="button" class="btn btn-sec" data-n="' + i + '">Bấm giờ</button></div>';
        }).join('') + '</div></section>' +
        (M.length ? '<section class="card"><h2 class="muc">Điểm các lần bấm giờ</h2><div class="diem-cot">' + M.slice(0, 10).reverse().map(function (x) { var p = x.dung != null ? x.dung / x.tong * 10 : +x.score || 0; return '<a href="#thithu/kq/' + M.indexOf(x) + '"><b>' + p.toFixed(1).replace('.', ',') + '</b><i style="height:' + Math.max(4, p * 11).toFixed(0) + 'px"' + (p >= 9.5 ? ' class="is-d"' : '') + '></i><small>' + new Date(x.ts).toLocaleDateString('vi-VN', { day: 'numeric', month: 'numeric' }) + '</small></a>'; }).join('') + '</div></section>' : '') + '</div>';
      box.querySelectorAll('[data-n]').forEach(function (b) { b.onclick = function () { var g = N[+b.getAttribute('data-n')]; THI.hoiVao(g.q.map(function (q) { return q.qid; }), { ten: 'Đề ' + g.ten, ma: 'nam-' + g.ten }); }; });
    }
  };

  /* ===== 45 dạng ===== */
  VIEWS.dang = {
    render: function (box) {
      var x = S().goc || {};
      box.innerHTML = '<div class="trang trang-rong">' + dau(R.topics.length + ' dạng', 'Chạm vào dạng nào thì học dạng đó: nghịch, làm mẫu, điền bước, vào ải.') + '<div class="hang"><a class="btn btn-sec" href="#video">Kho video</a><a class="btn btn-sec" href="#nho">Thẻ công thức</a></div><section class="nha-map">' + ['rr', 'au', 'lt'].map(function (m) {
        var T = R.topics.filter(function (t) { return R.mauPhan(t.phan) === m; }).sort(function (a, b) { return b.n - a.n || a.so - b.so; });
        return '<div class="map-khoi is-' + m + '"><h2 class="muc">' + { rr: 'Hệ động lực rời rạc', au: 'Automata', lt: 'Hệ động lực liên tục' }[m] + ' <span class="nho">' + T.filter(function (t) { return PLAN.xong(t.id); }).length + '/' + T.length + '</span></h2><div class="map">' + T.map(function (t) {
          return '<a href="#' + t.id + '" class="o' + (STORE.topicStatus(t.id) === 'vung' ? ' is-vung' : PLAN.xong(t.id) ? ' is-xong' : '') + '"><b>' + R.so(t) + '</b><span>' + R.esc(t.ten) + '</span>' + (t.n ? '<em>thi ' + t.n + ' lần</em>' : '') + PLAN.pip(t.id) + '</a>';
        }).join('') + '</div></div>';
      }).join('') + '</section><section class="card"><h2 class="muc">Mất gốc thì bấm đây <span class="nho">mỗi mẩu 1 phút</span></h2><div class="hang">' + Object.keys(GOC).map(function (g) { return '<button type="button" class="chip-btn' + (x[g] ? ' is-xong' : '') + '" data-goc="' + g + '">' + R.rich(GOC[g].ten) + '</button>'; }).join('') + '</div></section></div>';
    }
  };

  /* ===== Thêm (điện thoại) ===== */
  VIEWS.them = {
    render: function (box) {
      box.innerHTML = '<div class="trang">' + dau('Còn lại') + '<div class="the-lon">' + [['#quet', 'Quét dạng', 'Gặp mỗi dạng một lần', '◎'], ['#bay', 'Bẫy', BAY.length + ' kiểu gài hay gặp', '✕'], ['#ly', 'Lý thuyết', 'Đúng sai, luyện dồn', '§'], ['#dang', R.topics.length + ' dạng', 'Học kỹ từng dạng', '▦'], ['#a4', 'Tờ A4', 'Chép tay mang vào phòng thi', '✎'], ['#nho', 'Thẻ công thức', 'Lật thẻ', 'ƒ'], ['#video', 'Video', 'Kho video giảng', '▶'], ['#solo', 'Câu từng sai', 'Làm lại cho hết', '↺']].map(function (z) { return '<a class="card" href="' + z[0] + '"><i>' + z[3] + '</i><span><b>' + z[1] + '</b><small>' + z[2] + '</small></span></a>'; }).join('') + '</div><button type="button" class="btn btn-sec" id="mau">◐ Đổi sáng tối</button></div>';
      box.querySelector('#mau').onclick = doiMau;
    }
  };
})();
