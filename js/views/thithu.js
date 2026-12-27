/* Thi thử 25 câu / 80 phút: 13 hệ động lực + 12 Automata (như CK HK182), chấm khi nộp.
   THI.vao(ds, {ma, ten, phut}): bấm giờ một bộ câu bất kỳ (đề theo năm, Võ Tiến), cùng nhịp 3:12 mỗi câu. */
(function () {
  var R = RENDER;
  function de() {
    var A = {};
    STORE.getState().attempts.forEach(function (a) { A[a.qid] = 1; });
    // mỗi dạng tối đa 2 câu, dạng hay ra thi có cơ hội cao hơn; câu đề thật chưa gặp hoặc câu số mới, không lặp câu đã làm
    function lay(au, n) {
      var L = [];
      R.topics.forEach(function (t) {
        if ((R.mauPhan(t.phan) === 'au') !== au) return;
        var M = SINH.loat(t.id, 2), that = R.shuffle(t.qs.filter(function (q) { return q.that && !A[q.qid]; }));
        [0, 1].forEach(function (i) { L.push([Math.random() * 0.8 + Math.min(0.4, t.n * 0.05) - i * 0.3, that[i] && Math.random() < 0.5 ? that[i].qid : M[i]]); });
      });
      return L.sort(function (a, b) { return b[0] - a[0]; }).slice(0, n).map(function (x) { return x[1]; });
    }
    return R.shuffle(lay(false, 13).concat(lay(true, 12)));
  }
  function diem(m) { return (m.dung * 10 / m.tong).toFixed(1).replace('.', ','); }

  function vao(L, d) {
    STORE.getState().thi = { bd: Date.now(), i: 0, ma: d && d.ma, ten: d && d.ten, tong: d && L.length !== 25 ? L.reduce(function (s, q) { return s + R.giay(R.cau(q)); }, 0) : L.length * 192, c: L.map(function (q) { var x = R.xaoCau(R.cau(q)); return { q: q, op: x.op, da: x.da, p: '', co: 0, s: 0 }; }) };
    STORE.save(); location.hash = '#thithu/bai';
  }
  // hỏi trước khi bấm giờ, vì bài đang dở sẽ bị bỏ
  function hoiVao(L, d) {
    var m = R.modal('<h2 class="mo-ten">' + R.esc(d.ten) + '</h2><p>' + L.length + ' câu, ' + Math.round(L.length * 3.2) + ' phút.' + (STORE.getState().thi ? ' Bài đang làm dở sẽ bị bỏ.' : '') + '</p><div class="nut-hang"><button type="button" class="btn btn-sec" data-k>Để sau</button><button type="button" class="btn btn-pri btn-to" data-n>Bắt đầu ▶</button></div>');
    m.el.querySelector('[data-k]').onclick = m.dong;
    m.el.querySelector('[data-n]').onclick = function () { m.dong(); vao(L, d); };
  }
  window.THI = { vao: vao, hoiVao: hoiVao, diem: diem };

  function sanh(box) {
    var S = STORE.getState(), M = S.mocks || [];
    box.innerHTML = '<div class="trang"><h1>Thi thử</h1><p class="loi">25 câu, 80 phút: 13 câu hệ động lực, 12 câu Automata. Mỗi lần bấm là một đề khác, số khác. Không gợi ý, nộp mới chấm.</p><div class="nut-hang">' +
      (S.thi ? '<a class="btn btn-pri btn-to" href="#thithu/bai">Làm tiếp bài dở ▶</a><button type="button" class="btn btn-sec" id="moi">Bỏ, làm đề mới</button>' : '<button type="button" class="btn btn-pri btn-to" id="moi">Bắt đầu 80 phút ▶</button>') + '</div>' +
      '<section class="card"><h2 class="muc">Đề cố định <span class="nho">câu mới hết, chưa có trong các dạng</span></h2><div class="kq-ds">' + R.de.map(function (d, i) {
        if (d.quiz) return '';
        var L = M.filter(function (m) { return m.ma === d.ma; }), cao = L.length ? L.reduce(function (a, b) { return a.dung > b.dung ? a : b; }) : null;
        return '<a href="#thithu" data-de="' + i + '"><i' + (cao ? ' class="is-diem"' : '') + '>' + (cao ? diem(cao) : i + 1) + '</i><span><b>' + R.esc(d.ten) + '</b><small>' + R.esc(d.phu) + '</small></span><em>' + (cao ? 'Làm lại ▶' : 'Làm ▶') + '</em></a>';
      }).join('') + '</div></section>' +
      '<section class="card"><h2 class="muc">Cách ăn điểm</h2><ol class="dau"><li>Lượt 1: câu nào ra liền thì làm, bí quá 1 phút thì cắm cờ, đi tiếp.</li><li>Lượt 2: quay lại câu cắm cờ, thế ngược đáp án vào đề.</li><li>5 phút cuối: câu nào trống thì khoanh đại.</li></ol></section>' +
      (M.length ? '<section class="card"><h2 class="muc">Các lần trước</h2><div class="kq-ds">' + M.map(function (m, i) { return '<a href="#thithu/kq/' + i + '"><i class="is-diem">' + (m.score != null && m.dung == null ? String(m.score).replace('.', ',') : diem(m)) + '</i><span><b>' + new Date(m.ts).toLocaleDateString('vi-VN') + (m.ten ? ', ' + R.esc(m.ten) : '') + '</b><small>' + (m.dung != null ? m.dung : m.correctCount) + '/' + (m.tong || m.total) + ' câu, ' + Math.round((m.giay || m.elapsedSec || 0) / 60) + ' phút</small></span></a>'; }).join('') + '</div></section>' : '') + '</div>';
    box.querySelector('#moi').onclick = function () { vao(de()); };
    box.querySelectorAll('[data-de]').forEach(function (a) {
      a.onclick = function (e) {
        e.preventDefault();
        var d = R.de[+a.getAttribute('data-de')];
        hoiVao(d.cau.map(function (q) { return q.qid; }), d);
      };
    });
  }

  function bai(box) {
    var S = STORE.getState(), E = S.thi, iv, moc = Date.now(), nop = false, viz = null, N = E.c.length, TONG = E.tong || 4800;
    document.body.classList.add('is-run');
    function tinh() { var n = Date.now(); E.c[E.i].s += (n - moc) / 1000; moc = n; }
    function luu() { tinh(); STORE.save(); }
    box.innerHTML = '<div class="run is-thi"><header class="run-top timer-stick"><div class="run-row"><a class="ib" href="#thithu" aria-label="Thoát, bài vẫn lưu">✕</a><button type="button" class="btn btn-ghost" id="bang"></button><div class="run-ten"></div><b class="dh"></b><button type="button" class="btn btn-sec" id="nop">Nộp</button></div><div class="tbar" role="timer"><i></i><u></u></div></header><section class="q-de card"></section><section class="q-hinh card"><div class="hinh"></div></section><section class="q-chon"></section></div><footer class="run-bar"></footer>';
    var run = box.firstChild, i = box.querySelector('.tbar i'), u = box.querySelector('.tbar u'), dh = box.querySelector('.dh'), nhip = box.querySelector('.run-ten');
    function tick() {
      var qua = (Date.now() - E.bd) / 1000, con = TONG - qua;
      i.style.transform = 'scaleX(' + Math.max(0, con / TONG).toFixed(4) + ')';
      var lam = E.c.filter(function (c) { return c.p; }).length, tre = qua - lam * TONG / N;
      u.style.left = Math.max(0, 100 - lam * 100 / N) + '%';
      run.setAttribute('data-gio', con < TONG / 16 ? 'nguy' : tre > 300 ? 'gap' : 'on');
      dh.textContent = con > 0 ? R.gio(Math.ceil(con)) : '0:00';
      nhip.innerHTML = tre > 60 ? '<span class="t-bad">chậm ' + Math.round(tre / 60) + ' phút</span>' : '<span class="t-ok">kịp nhịp</span>';
      if (con <= 0) cham();
    }
    function cau() {
      var c = E.c[E.i], q = R.cau(c.q);
      box.querySelector('.q-de').innerHTML = '<div class="q-nhan"><b class="q-stt">Câu ' + (E.i + 1) + '<small>/' + N + '</small></b></div><div class="q-text">' + R.para(q.text) + '</div>' + (q.cho_them ? '<div class="q-them">' + R.para(q.cho_them) + '</div>' : '');
      if (viz) viz.destroy();
      viz = q.bang ? R.hinh(box.querySelector('.hinh'), c.q, 0) : null; // câu có máy vẽ sẵn trong đề thì phải thấy máy
      box.querySelector('.q-hinh').hidden = !viz; run.classList.toggle('co-may', !!viz);
      box.querySelector('.q-chon').innerHTML = '<div class="choice-list' + (c.op.some(function (p) { return p[1].length > 48; }) ? ' is-dai' : '') + '" data-qid="mock:' + E.bd + ':' + E.i + '">' + c.op.map(function (p) { return '<button type="button" class="choice-btn' + (c.p === p[0] ? ' is-picked' : '') + '" data-opt="' + p[0] + '"><b>' + p[0] + '</b><span>' + R.rich(p[1]) + '</span></button>'; }).join('') + '</div>';
      box.querySelectorAll('.choice-btn').forEach(function (b) { b.onclick = function () { c.p = b.getAttribute('data-opt'); box.querySelectorAll('.choice-btn').forEach(function (y) { y.classList.toggle('is-picked', y === b); }); luu(); thanh(); tick(); }; });
      if (window.SCRATCH) SCRATCH.attach({ qid: 'mock:' + E.bd + ':' + E.i, topicId: c.q.split(':')[0], phan: q.phan, text: q.text + (q.cho_them ? '\n\n' + q.cho_them : '') + (q.bang ? '\n\n' + q.bang : ''), isMock: true });
      R.vua(box); window.scrollTo(0, 0); run.scrollTop = 0; thanh();
    }
    function thanh() {
      var c = E.c[E.i], f = box.querySelector('.run-bar');
      box.querySelector('#bang').textContent = '▦ ' + E.c.filter(function (z) { return z.p; }).length + '/' + N;
      f.innerHTML = '<button type="button" class="btn btn-ghost" data-l' + (E.i ? '' : ' disabled') + ' aria-label="Câu trước">◀</button><button type="button" class="btn btn-ghost btn-ic' + (c.co ? ' is-on' : '') + '" data-co><i>⚑</i><span>' + (c.co ? 'Đã cắm cờ' : 'Cắm cờ') + '</span></button><button type="button" class="btn btn-ghost btn-ic" data-nhap><i>✎</i><span>Nháp</span></button><span class="gian"></span><button type="button" class="btn btn-pri btn-to" data-r>' + (E.i < N - 1 ? 'Câu tiếp ▶' : 'Nộp bài') + '</button>';
      f.querySelector('[data-l]').onclick = function () { di(E.i - 1); };
      f.querySelector('[data-r]').onclick = function () { if (E.i < N - 1) di(E.i + 1); else hoi(); };
      f.querySelector('[data-co]').onclick = function () { c.co = c.co ? 0 : 1; luu(); thanh(); };
      f.querySelector('[data-nhap]').onclick = function () { SCRATCH.open(); };
    }
    function di(k) { tinh(); E.i = Math.max(0, Math.min(N - 1, k)); STORE.save(); cau(); }
    box.querySelector('#bang').onclick = function () {
      var m = R.modal('<h2 class="mo-ten">' + N + ' câu</h2><div class="cau-ds">' + E.c.map(function (c, k) { return '<button type="button" data-k="' + k + '" class="cau-o' + (c.p ? ' is-co' : '') + (c.co ? ' is-flag' : '') + (k === E.i ? ' is-day' : '') + '">' + (k + 1) + (c.p ? '<small>' + c.p + '</small>' : '') + '</button>'; }).join('') + '</div><p class="nho">Tô vàng: đã chọn. Viền đỏ: cắm cờ.</p>');
      m.el.querySelectorAll('[data-k]').forEach(function (b) { b.onclick = function () { m.dong(); di(+b.getAttribute('data-k')); }; });
    };
    function hoi() {
      var tr = E.c.filter(function (c) { return !c.p; }).length;
      var m = R.modal('<h2 class="mo-ten">Nộp bài?</h2><p>' + (tr ? 'Còn ' + tr + ' câu trống. Khoanh đại vẫn hơn bỏ trống.' : 'Đủ ' + N + ' câu rồi.') + '</p><div class="nut-hang"><button type="button" class="btn btn-sec" data-k>Làm tiếp</button><button type="button" class="btn btn-pri btn-to" data-n>Nộp</button></div>');
      m.el.querySelector('[data-k]').onclick = m.dong;
      m.el.querySelector('[data-n]').onclick = function () { m.dong(); cham(); };
    }
    box.querySelector('#nop').onclick = hoi;
    function cham() {
      if (nop) return; nop = true; tinh(); clearInterval(iv);
      var it = E.c.map(function (c) {
        var ok = c.p === c.da, q = R.cau(c.q);
        if (c.p) STORE.recordAttempt({ qid: c.q, tid: q.tid, correct: ok, onTime: c.s <= R.giay(q), conf: c.co ? 'doan' : 'chac', sec: Math.round(c.s) });
        else STORE.recordAttempt({ qid: c.q, tid: q.tid, correct: false, onTime: false, conf: 'doan', cause: 'Không kịp giờ', sec: Math.round(c.s) });
        return { q: c.q, p: c.p, da: c.da, ok: ok, s: Math.round(c.s) };
      });
      STORE.saveMock({ ts: Date.now(), ma: E.ma, ten: E.ten, dung: it.filter(function (x) { return x.ok; }).length, tong: N, giay: Math.min(TONG, (Date.now() - E.bd) / 1000), it: it });
      S.thi = null; STORE.addXp(50);
      location.hash = '#thithu/kq/0';
    }
    cau(); tick(); iv = setInterval(tick, 500);
    return function () { clearInterval(iv); if (viz) viz.destroy(); if (!nop) luu(); document.body.classList.remove('is-run'); };
  }

  function ketqua(box, k) {
    var m = STORE.getState().mocks[k];
    if (!m) { location.hash = '#thithu'; return; }
    if (!m.it) { // bài lưu từ bản cũ
      m = { ts: m.ts, dung: m.correctCount, tong: m.total, giay: m.elapsedSec, it: (m.items || []).map(function (x) { return { q: x.qid, p: x.picked, da: x.ans, ok: x.correct, s: x.sec }; }) };
    }
    var it = m.it.filter(function (x) { return R.cau(x.q); }), ph = { dl: [0, 0], au: [0, 0] }, D = {};
    it.forEach(function (x) { var q = R.cau(x.q), g = ph[R.mauPhan(q.phan) === 'au' ? 'au' : 'dl']; g[1]++; if (x.ok) g[0]++; else D[q.tid] = (D[q.tid] || 0) + 1; });
    var yeu = Object.keys(D).sort(function (a, b) { return D[b] - D[a] || PLAN.THU_TU.indexOf(a) - PLAN.THU_TU.indexOf(b); }).slice(0, 4);
    function cot(t, g) { return !g[1] ? '' : '<div><span>' + t + '</span><i style="width:' + (g[1] ? g[0] / g[1] * 100 : 0) + '%"></i><b>' + g[0] + '/' + g[1] + '</b></div>'; }
    box.innerHTML = '<div class="ketqua"><div class="card kq-to"><p class="kq-so">' + diem(m) + '</p><p class="kq-chu">' + m.dung + '/' + m.tong + ' câu, ' + Math.round(m.giay / 60) + ' phút</p><div class="cot">' + cot('Hệ động lực', ph.dl) + cot('Automata', ph.au) + '</div><div class="kq-nut">' + (yeu.length ? '<a class="btn btn-pri btn-to" href="#solo/go">Làm lại câu sai ▶</a>' : '') + '<a class="btn btn-ghost" href="#thithu">Về thi thử</a></div></div>' +
      (yeu.length ? '<section class="card"><h2 class="muc">Lấy lại điểm nhanh nhất ở đây</h2><div class="hang">' + yeu.map(function (t) { return '<a class="chip-btn" href="#' + t + '/mau">' + R.esc(R.topic(t).ten) + '</a>'; }).join('') + '</div></section>' : '') +
      '<section class="card"><h2 class="muc">Từng câu <span class="nho">chạm để coi giải và video</span></h2><div class="kq-ds">' + it.map(function (x, n) { var q = R.cau(x.q); return '<a href="#' + q.tid + '/xem/' + x.q.split(':')[1] + '"><i class="' + (x.ok ? 'is-ok' : 'is-bad') + '">' + (x.ok ? '✓' : '✕') + '</i><span><b>' + (n + 1) + '. ' + R.esc(R.topic(q.tid).ten) + '</b><small>' + (x.ok ? '' : x.p ? 'chọn ' + x.p + ', đúng ' + x.da : 'bỏ trống, đúng ' + x.da) + '</small></span><b>' + R.gio(x.s) + '</b></a>'; }).join('') + '</div></section></div>';
    window.scrollTo(0, 0);
  }

  VIEWS.thithu = {
    render: function (box, ctx) {
      if (ctx.sub === 'bai' && STORE.getState().thi) return bai(box);
      var k = /^kq\/(\d+)$/.exec(ctx.sub || '');
      if (k) return ketqua(box, +k[1]);
      sanh(box);
    }
  };
})();
