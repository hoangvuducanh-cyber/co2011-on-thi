/* Máy làm bài: 1 câu 1 trang, đồng hồ riêng từng câu, lời giải chạy từng bước cùng hình.
   PLAY.lam(box, o)  làm bài thật (ải, trộn, sửa lỗi)
   PLAY.mau(box, tid) làm mẫu    PLAY.dien(box, tid) điền bước */
(function () {
  var R = RENDER, NHIP = 192, KEY = 'co2011_run_v1:';
  var PLAY = window.PLAY = { commit: null, NHIP: NHIP };
  var KHEN = ['Chuẩn', 'Ngon', 'Đỉnh', 'Quá ngọt', 'Gọn đẹp'];
  var DOI = ['Trượt rồi, coi hình là hiểu', 'Sai một nhịp thôi', 'Dính bẫy rồi, giờ biết để né', 'Không sao, sai lúc này là lãi'];
  function lay(k) { try { return JSON.parse(sessionStorage.getItem(KEY + k)); } catch (e) { return null; } }
  function cat(k, v) { try { if (v) sessionStorage.setItem(KEY + k, JSON.stringify(v)); else sessionStorage.removeItem(KEY + k); } catch (e) {} }
  PLAY.dangDo = function (k) { var s = lay(k); return !!(s && s.i < s.ds.length && (s.i > 0 || s.kq.length)); };
  PLAY.xoaDo = function (k) { cat(k, null); };
  function cuon(el, giua) {
    if (!el) return;
    var top = document.querySelector('.run-top'), h = top ? top.offsetHeight : 0;
    var kh = el.closest('#app > .run');
    if (kh && getComputedStyle(kh).overflowY === 'auto') { kh.scrollTo({ top: Math.max(0, el.getBoundingClientRect().top + kh.scrollTop - h - 10), behavior: 'smooth' }); return; }
    var y = el.getBoundingClientRect().top + window.scrollY - h - 10;
    window.scrollTo({ top: Math.max(0, y), behavior: 'smooth' });
  }

  /* ---------- khung chung ---------- */
  function khung(box, o) {
    document.body.classList.add('is-run');
    box.innerHTML = '<div class="run"><header class="run-top timer-stick"><div class="run-row"><a class="ib" href="' + o.ve + '" aria-label="Thoát">✕</a><div class="run-ten">' + o.ten + '</div><div class="run-phai">' + (o.phai || '') + '</div>' + (o.sau ? '<a class="btn btn-pri run-sau" href="' + o.sau + '">Qua nấc sau →</a>' : o.tiep ? '<button type="button" class="btn btn-pri run-sau" data-tiep>Tiếp →</button>' : '') + '</div>' +
      (o.gio ? '<div class="tbar" role="timer"><i></i></div>' : '') + '</header>' +
      '<div class="q-grid"><section class="q-de card"></section><section class="q-hinh card"><div class="lg" hidden></div><div class="hinh"></div></section><section class="q-chon"></section></div>' +
      '<section class="q-sau"></section></div><footer class="run-bar" id="run-bar"></footer>';
    var g = { el: box.firstChild, bar: box.querySelector('.run-bar') };
    ['q-grid', 'q-de', 'q-hinh', 'q-chon', 'q-sau', 'lg', 'hinh', 'run-ten', 'run-phai', 'tbar'].forEach(function (c) { g[c.replace(/-/g, '')] = box.querySelector('.' + c); });
    return g;
  }
  function deHTML(q, nhan) {
    return '<div class="q-nhan">' + (nhan || '') + (q.that ? '<span class="tag is-that">Đề thật ' + q.that + '</span>' : q.nhan ? '<span class="tag">' + R.esc(q.nhan) + '</span>' : '') + SOTAY.the(q.qid) + '</div><div class="q-text">' + R.para(q.text) + '</div>' + (q.cho_them ? '<div class="q-them">' + R.para(q.cho_them) + '</div>' : '');
  }
  function chonHTML(q, x, tat) {
    var dai = x.op.some(function (p) { return p[1].replace(/\\[a-z]+|[${}\\]/gi, '').length > 34; });
    return '<div class="choice-list' + (dai ? ' is-dai' : '') + '" data-qid="' + R.khoaNhap(q.qid) + '">' + x.op.map(function (p) {
      return '<button type="button" class="choice-btn" data-opt="' + p[0] + '"' + (tat ? ' disabled' : '') + '><b>' + p[0] + '</b><span>' + R.rich(p[1]) + '</span></button>';
    }).join('') + '</div>';
  }
  function nhap(q) { if (window.SCRATCH) SCRATCH.attach({ qid: R.khoaNhap(q.qid), topicId: q.tid, phan: q.phan, text: q.text + (q.cho_them ? '\n\n' + q.cho_them : '') + (q.bang ? '\n\n' + q.bang : '') }); }
  var NUT_NHAP = '<button type="button" class="btn btn-ghost btn-ic" data-nhap><i>✎</i><span>Nháp</span></button>';
  function noiNhap(root) { root.querySelectorAll('[data-nhap]').forEach(function (b) { b.onclick = function () { if (window.SCRATCH) SCRATCH.open(); }; }); }

  function coNhap(tid) { return !!(window.NHAPVE && NHAPVE.the && window.NHAP && NHAP[tid]); }
  function moNhap(tid) { var m = R.modal('<h2 class="mo-ten">Nháp pro</h2><div class="np-cho"></div>'); m.el.firstChild.classList.add('is-rong'); try { NHAPVE.the(m.el.querySelector('.np-cho'), tid); } catch (e) { console.error(e); } }

  /* ---------- máy chiếu lời giải ----------
     o.doc: có trang "đọc đề" mở đầu; o.tu: trang bắt đầu ('dau'|'cuoi'); o.xong(): bấm tiếp ở trang cuối; o.nhanXong: chữ nút; o.boqua: hiện nút nhảy câu */
  function mayChieu(g, q, x, viz, o) {
    var T = [];
    if (o.doc && x.doc) T.push({ k: 'doc' });
    x.steps.forEach(function (s, i) { T.push({ k: 'b', s: s, n: i + 1 }); });
    T.push({ k: 'chot' });
    var n = x.steps.length, cur = -1, t = R.topic(q.tid);
    g.lg.hidden = false;
    function trang(p) {
      if (p.k === 'doc') return '<div class="lg-dau"><span class="lg-so is-doc">?</span><p class="lg-lam">Đọc đề</p></div><p class="lg-to">' + R.rich(x.doc) + '</p>';
      if (p.k === 'b') return '<div class="lg-dau"><span class="lg-so">' + p.n + '</span><p class="lg-lam' + (p.s.tex ? '' : ' is-chu') + '">' + R.rich(p.s.lam) + '</p></div>' + (p.s.tex ? R.toan(p.s.tex) : '') + (p.s.vi ? '<p class="lg-vi">' + R.rich(p.s.vi) + '</p>' : '');
      var ct = t.phai_nho.filter(function (c) { return c.muc === 'thuoc'; }).slice(0, 2);
      return '<div class="lg-dau"><span class="lg-so is-chot">✓</span><p class="lg-lam">Đáp án <b class="da">' + x.da + '</b> ' + R.rich(x.op.filter(function (p2) { return p2[0] === x.da; })[0][1]) + '</p></div><p class="lg-to">' + R.rich(x.chot) + '</p>' +
        (ct.length ? '<div class="lg-ct"><span class="ct-nhan">Phải thuộc</span>' + ct.map(function (c) { return R.toan(c.ct); }).join('') + '</div>' : '') + (q.may ? R.casio(q.may) : '') + (q.luu ? '<p class="lg-luu"><b>File gốc:</b> ' + R.rich(q.luu) + '</p>' : '');
    }
    function cong(con) { // nút xem hết một lượt và nháp pro, luôn nằm dưới bước đang coi
      g.lg.insertAdjacentHTML('beforeend', '<div class="lg-cong">' + (con ? '<button type="button" class="chip-btn" data-h>Xem hết luôn</button>' : '<button type="button" class="chip-btn" data-h0>Đi từng bước</button>') + (coNhap(q.tid) ? '<button type="button" class="chip-btn" data-np>✎ Nháp pro</button>' : '') + (o.lamLai ? '<button type="button" class="chip-btn" data-lai>↻ Làm lại câu này</button>' : '') + '</div>');
      var ll = g.lg.querySelector('[data-lai]'); if (ll) ll.onclick = o.lamLai;
      var h = g.lg.querySelector('[data-h]'), h0 = g.lg.querySelector('[data-h0]'), np = g.lg.querySelector('[data-np]');
      if (h) h.onclick = moHet; if (h0) h0.onclick = function () { cur = -1; di(0); }; if (np) np.onclick = function () { moNhap(q.tid); };
    }
    function moHet() { // trải hết các bước trên 1 trang
      cur = T.length - 1;
      g.lg.innerHTML = '<div class="lg-het">' + T.map(function (p) { return '<div class="lg-the">' + trang(p) + '</div>'; }).join('') + '</div>';
      cong(false); R.vua(g.lg); viz.step(n, true); thanh();
      if (o.toiCuoi) { o.toiCuoi(); o.toiCuoi = null; }
      cuon(g.qhinh);
    }
    function di(i, im) {
      i = Math.max(0, Math.min(T.length - 1, i));
      if (i === cur) return;
      var lui = i < cur; cur = i;
      var p = T[i];
      g.lg.innerHTML = '<div class="lg-the' + (im ? '' : lui ? ' is-lui' : ' is-toi') + '">' + trang(p) + '</div>';
      cong(true); R.vua(g.lg);
      viz.step(p.k === 'doc' ? 0 : p.k === 'b' ? p.n : n, !!im);
      thanh();
      if (p.k === 'chot' && o.toiCuoi) { o.toiCuoi(); o.toiCuoi = null; }
      // thẻ bước phải nằm trong tầm mắt
      var r = g.lg.getBoundingClientRect(), dinh = document.querySelector('.run-top').offsetHeight;
      if (!im && (r.top < dinh - 4 || r.top > innerHeight * 0.55)) cuon(g.qhinh);
    }
    function thanh() {
      var cuoi = cur === T.length - 1;
      g.bar.innerHTML = '<button type="button" class="btn btn-ghost btn-lui" data-l aria-label="Bước trước"' + (cur ? '' : ' disabled') + '>◀</button>' +
        '<div class="cham" aria-label="Bước ' + (cur + 1) + ' trên ' + T.length + '">' + T.map(function (p, i) { return '<button type="button" data-t="' + i + '" class="' + (i < cur ? 'is-qua' : i === cur ? 'is-day' : '') + '" aria-label="' + (p.k === 'b' ? 'Bước ' + p.n : p.k === 'doc' ? 'Đọc đề' : 'Chốt') + '"></button>'; }).join('') + '</div>' +
        NUT_NHAP + (o.boqua && !cuoi ? '<button type="button" class="btn btn-ghost" data-x>' + o.boqua + '</button>' : '') +
        '<button type="button" class="btn btn-pri btn-to" data-r>' + (cuoi ? o.nhanXong : 'Bước tiếp ▶') + '</button>';
      g.bar.querySelector('[data-l]').onclick = function () { di(cur - 1); };
      g.bar.querySelector('[data-r]').onclick = function () { if (cur === T.length - 1) o.xong(); else di(cur + 1); };
      var b = g.bar.querySelector('[data-x]'); if (b) b.onclick = o.xong; noiNhap(g.bar);
      g.bar.querySelectorAll('[data-t]').forEach(function (c) { c.onclick = function () { di(+c.getAttribute('data-t')); }; });
    }
    function moDon() { // đòn nhanh nhất, y như sổ tay PDF; giải từng bước chỉ mở khi bấm
      cur = T.length - 1;
      g.lg.innerHTML = DON.ve(q, x) + (q.luu ? '<p class="lg-luu"><b>File gốc:</b> ' + R.rich(q.luu) + '</p>' : '') + DON.volong(q.tid) + DON.may(q.tid, q.qid) + DON.kinh(q.tid);
      cong(false); g.lg.querySelector('[data-h0]').textContent = 'Chưa hiểu, đi từng bước';
      R.vua(g.lg); viz.step(n, true); thanh();
      g.bar.querySelector('.cham').innerHTML = ''; g.bar.querySelector('[data-l]').hidden = true;
      if (o.toiCuoi) { o.toiCuoi(); o.toiCuoi = null; }
    }
    if (o.don && window.DON && DON.co(q.qid)) moDon(); else di(o.tu === 'cuoi' ? T.length - 1 : 0, true);
    return { di: di, tien: function (d) { di(cur + d); } };
  }

  function phim(f) { // mũi tên và A–D trên bàn phím
    function h(e) { if (e.target.closest && e.target.closest('input,textarea,.mo,.scratch-sheet')) return; f(e); }
    document.addEventListener('keydown', h);
    return function () { document.removeEventListener('keydown', h); };
  }
  function dongKhung() { document.body.classList.remove('is-run'); PLAY.commit = null; }

  /* ---------- LÀM BÀI ----------
     o = { khoa, ten, ve, ds:[qid], lai:true (câu sai quay lại cuối), an (giấu tên dạng), xong(kq, box) } */
  PLAY.lam = function (box, o) {
    var S = lay(o.khoa);
    if (!S || !S.ds || (S.i >= S.ds.length && !S.xem) || !S.ds.every(R.cau)) S = { ds: o.ds.slice(), i: 0, kq: [], xp: 0, chuoi: 0 };
    var g, viz, bo = [], iv = 0, mc = null;
    function don() { clearInterval(iv); if (viz) viz.destroy(); bo.forEach(function (f) { f(); }); bo = []; mc = null; PLAY.commit = null; }

    function cau(tap) { // tap: làm lại câu vừa xong, không ghi sổ, không cộng điểm
      don();
      // S.xem: đã chốt, đang coi giải. iPad tải lại trang (hay bị sau khi coi video) thì về đúng lời giải đó
      var V = tap ? null : S.xem, j = S.xem ? S.xem.i : S.i;
      if (j >= S.ds.length) return ket();
      var q = R.cau(S.ds[j]), t = R.topic(q.tid), x = S.xi === j && S.x ? S.x : R.xaoCau(q), lam2 = (S.lai || []).indexOf(j) >= 0;
      var sel = null, xong = false, goiY = false, bd = Date.now(), nghi = 0;
      S.x = x; S.xi = j;
      if (V) bd -= V.sec * 1000; else if (tap) ; else if (S.bd && S.bdi === j) bd = S.bd; else { S.bd = bd; S.bdi = j; }
      cat(o.khoa, S);
      g = khung(box, { ve: o.ve, gio: true, ten: '<div class="doan">' + S.ds.map(function (d, i) { var k = S.kq[i]; return '<i class="' + (k ? (k.bo ? 'is-bo' : k.ok ? 'is-ok' : 'is-bad') : i === j ? 'is-day' : '') + '"></i>'; }).join('') + '</div>', phai: '<b class="dh"></b>', tiep: true });
      var GIO = R.giay(q);
      g.el.querySelector('[data-tiep]').onclick = function () { if (S.xem) { delete S.xem; cat(o.khoa, S); cau(); } else boQua(); };
      function boQua() { if (xong) return; xong = true; if (tap) return cau(); S.kq.push({ q: q.qid, bo: 1, sec: 0 }); S.i++; delete S.bd; cat(o.khoa, S); cau(); } // bỏ qua: không ghi sổ, không tính sai
      var nhan = (tap ? '<span class="tag is-lai">Làm lại, không tính điểm</span>' : lam2 ? '<span class="tag is-lai">Làm lại câu sai</span>' : '') + (o.an ? '' : '<span class="tag">' + R.esc(t.ten) + '</span>');
      g.qde.innerHTML = deHTML(q, '<b class="q-stt">Câu ' + (j + 1) + '<small>/' + S.ds.length + '</small></b>' + nhan);
      g.qchon.innerHTML = chonHTML(q, x);
      g.el.classList.toggle('co-may', !!q.bang);
      viz = R.hinh(g.hinh, q.qid, 0);
      R.vua(box); nhap(q); window.scrollTo(0, 0);

      /* đồng hồ */
      var i = g.tbar.firstChild, dh = g.runphai.querySelector('.dh');
      function tick() {
        var con = GIO - (Date.now() - bd) / 1000, f = Math.max(0, con / GIO);
        i.style.transform = 'scaleX(' + f.toFixed(4) + ')';
        g.el.setAttribute('data-gio', con < 0 ? 'het' : f < 0.15 ? 'nguy' : f < 0.35 ? 'gap' : 'on');
        dh.textContent = con >= 0 ? R.gio(Math.ceil(con)) : '+' + R.gio(-con);
      }
      tick(); if (!V) iv = setInterval(tick, 250);
      function an() { if (xong) return; if (document.hidden) nghi = Date.now(); else if (nghi) { bd += Date.now() - nghi; if (!tap) { S.bd = bd; cat(o.khoa, S); } nghi = 0; tick(); } }
      document.addEventListener('visibilitychange', an);
      bo.push(function () { document.removeEventListener('visibilitychange', an); });

      /* chọn rồi mới chốt */
      function chon(c) {
        if (xong) return;
        sel = c;
        g.qchon.querySelectorAll('.choice-btn').forEach(function (b) { b.classList.toggle('is-picked', b.getAttribute('data-opt') === c); b.setAttribute('aria-pressed', b.getAttribute('data-opt') === c); });
        thanh();
      }
      g.qchon.querySelectorAll('.choice-btn').forEach(function (b) { b.onclick = function () { chon(b.getAttribute('data-opt')); }; });
      function thanh() {
        g.bar.innerHTML = (x.doc && !goiY ? '<button type="button" class="btn btn-ghost btn-ic" data-g><i>💡</i><span>Gợi ý</span></button>' : '') + '<button type="button" class="btn btn-ghost btn-ic" data-b><i>🏳</i><span>Bí</span></button>' + NUT_NHAP + '<span class="gian"></span><button type="button" class="btn btn-ghost" data-bo>' + (tap ? 'Xem giải ▸' : 'Bỏ qua ▸') + '</button>' +
          (sel ? '<button type="button" class="btn btn-sec" data-d>Chốt, đoán</button><button type="button" class="btn btn-pri btn-to" data-c>Chốt ' + sel + '</button>' : '<span class="nhac">Chạm 1 đáp án</span>');
        var n = g.bar.querySelector('[data-g]');
        if (n) n.onclick = function () { goiY = true; var p = document.createElement('div'); p.className = 'goi-y'; p.innerHTML = '<b>Gợi ý:</b> ' + R.rich(x.doc) + '<div class="hang">' + R.chipGoc(q.tid) + '</div>'; g.qde.appendChild(p); thanh(); };
        g.bar.querySelector('[data-bo]').onclick = boQua;
        g.bar.querySelector('[data-b]').onclick = function () { chot(null, 'doan'); };
        if (sel) { g.bar.querySelector('[data-d]').onclick = function () { chot(sel, 'doan'); }; g.bar.querySelector('[data-c]').onclick = function () { chot(sel, 'chac'); }; }
        noiNhap(g.bar);
      }
      thanh();
      PLAY.commit = function (c) { chon(c); chot(c, 'chac'); };

      function chot(c, conf) {
        if (xong) return; xong = true; PLAY.commit = null;
        clearInterval(iv); tick();
        var sec = Math.round((Date.now() - bd) / 1000), ok = c === x.da, kip = sec <= GIO;
        if (tap) { S.xem = { i: j, c: c, ok: ok, conf: conf, sec: sec, kip: kip, xp: 0, ts: S.xem.ts, tap: 1 }; cat(o.khoa, S); return hien(S.xem, true); }
        var a = STORE.recordAttempt({ qid: q.qid, tid: q.tid, correct: ok, onTime: kip, conf: conf, sec: sec });
        S.chuoi = ok ? S.chuoi + 1 : 0;
        var xp = ok ? (goiY ? 5 : 10) + (kip ? 5 : 0) + Math.min(5, S.chuoi - 1) : 1;
        S.xp += xp; STORE.addXp(xp);
        S.kq.push({ q: q.qid, ok: ok, sec: sec, kip: kip, conf: conf, l2: lam2 });
        if (!ok && o.lai && !lam2) { (S.lai = S.lai || []).push(S.ds.length); S.ds.push(q.moi ? SINH.anhEm(q.qid) : q.qid); } // câu máy ra thì quay lại với số khác, khỏi nhớ đáp án
        S.i++; delete S.bd; S.xem = { i: j, c: c, ok: ok, conf: conf, sec: sec, kip: kip, xp: xp, ts: a.ts }; cat(o.khoa, S);
        hien(S.xem, true);
      }
      function hien(v, moi) {
        var c = v.c, ok = v.ok;
        xong = true; PLAY.commit = null;
        g.el.classList.add('is-xong');
        g.runten.querySelectorAll('.doan i')[j].className = S.kq[j].ok ? 'is-ok' : 'is-bad';
        g.qchon.querySelectorAll('.choice-btn').forEach(function (b) {
          var k = b.getAttribute('data-opt'); b.disabled = true; b.classList.remove('is-picked');
          if (k === x.da) b.classList.add('is-correct'); else if (k === c) b.classList.add('is-wrong');
        });
        if (window.SCRATCH && moi) SCRATCH.onAnswered();
        var kqv = document.createElement('div');
        kqv.className = 'kq ' + (ok ? 'is-ok' : 'is-bad');
        kqv.innerHTML = '<b>' + (ok ? KHEN[S.i % KHEN.length] + (S.chuoi > 2 ? ', ' + S.chuoi + ' câu liền' : '') : c ? DOI[S.i % DOI.length] : 'Coi giải rồi làm lại') + '</b><span>' + R.gio(v.sec) + (v.kip ? '' : ', quá giờ') + (v.tap ? ' · làm lại, không tính điểm' : ' · +' + v.xp + ' XP') + '</span><button type="button" class="btn btn-sec kq-lai" data-lamlai>↻ Làm lại câu này</button>' + (!ok && c && x.sai[c] ? '<p><b>' + c + ':</b> ' + R.rich(x.sai[c]) + '</p>' : '') + (!ok && o.lai && !lam2 && !v.tap ? '<small>' + (q.moi ? 'Cuối lượt gặp lại kiểu này, số khác.' : 'Câu này quay lại ở cuối lượt.') + '</small>' : '');
        g.qhinh.insertBefore(kqv, g.lg);
        kqv.querySelector('[data-lamlai]').onclick = function () { cau(true); };
        /* phần sau: lý do sai, video, bẫy */
        g.qsau.innerHTML = (ok ? '' : '<div class="card"><h3 class="muc">Sai vì sao? <span class="nho">bấm 1 cái để sổ lỗi nhớ giùm</span></h3><div class="hang">' + STORE.CAUSES.map(function (z) { return '<button type="button" class="chip-btn" data-ng="' + z + '">' + z + '</button>'; }).join('') + '</div></div>') +
          '<div class="card q-vid"></div><div class="card"><h3 class="muc">Hổng chỗ nào thì bấm chỗ đó</h3><div class="hang">' + R.chipGoc(q.tid) + '<a class="chip-btn" href="#' + q.tid + '/mau">Coi làm mẫu dạng này</a></div></div>';
        R.video(g.qsau.querySelector('.q-vid'), q.tid);
        g.qsau.querySelectorAll('[data-ng]').forEach(function (b) { b.onclick = function () { STORE.setAttemptCause(v.ts, b.getAttribute('data-ng')); g.qsau.querySelectorAll('[data-ng]').forEach(function (y) { y.classList.toggle('is-on', y === b); }); }; });
        var chacDung = ok && v.conf === 'chac';
        mc = mayChieu(g, q, x, viz, { don: true, doc: !ok, tu: chacDung ? 'cuoi' : 'dau', nhanXong: S.i < S.ds.length ? 'Câu tiếp ▶' : 'Xem kết quả ▶', boqua: 'Bỏ qua ▸', xong: function () { delete S.xem; cat(o.khoa, S); cau(); } });
        cuon(g.qhinh);
      }
      if (V) hien(V, false);
      bo.push(phim(function (e) {
        var k = e.key.toUpperCase();
        if (!xong && 'ABCD'.indexOf(k) >= 0 && k.length === 1) chon(k);
        else if (!xong && e.key === 'Enter' && sel && !(e.target.closest && e.target.closest('button,a'))) chot(sel, 'chac');
        else if (xong && mc && e.key === 'ArrowRight') mc.tien(1);
        else if (xong && mc && e.key === 'ArrowLeft') mc.tien(-1);
      }));
    }

    function ket() {
      cat(o.khoa, null);
      if (window.SCRATCH) SCRATCH.attach(null);
      dongKhung();
      var lamR = S.kq.filter(function (k) { return !k.bo; }), bo = S.kq.length - lamR.length, d1 = lamR.filter(function (k) { return !k.l2; }), dung = d1.filter(function (k) { return k.ok; }).length;
      var tb = Math.round(lamR.reduce(function (s, k) { return s + k.sec; }, 0) / Math.max(1, lamR.length));
      window.scrollTo(0, 0);
      box.innerHTML = '<div class="ketqua"><div class="card kq-to"><p class="kq-so">' + dung + '<small>/' + d1.length + '</small></p><p class="kq-chu">' + (d1.length ? 'đúng ngay lần đầu' : 'chưa làm câu nào') + (bo ? ', bỏ qua ' + bo + ' câu' : '') + '</p>' +
        '<div class="kq-hang"><span><b>' + R.gio(tb) + '</b> mỗi câu <small>(thi: 3:12)</small></span><span><b>+' + S.xp + '</b> XP</span></div><div class="kq-nut"></div></div>' +
        '<div class="card"><h3 class="muc">Từng câu</h3><div class="kq-ds">' + lamR.map(function (k) { var q = R.cau(k.q), t = R.topic(q.tid); return '<a href="#' + (k.ok ? q.tid : k.q.replace(':', '/cau/')) + '"><i class="' + (k.ok ? 'is-ok' : 'is-bad') + '">' + (k.ok ? '✓' : '✕') + '</i><span>' + R.esc(t.ten) + (k.l2 ? ' <small>(làm lại)</small>' : '') + (k.ok ? '' : ' <small>chạm để làm lại</small>') + '</span><b>' + R.gio(k.sec) + '</b></a>'; }).join('') + '</div></div></div>';
      o.xong({ kq: lamR, dung: dung, tong: d1.length, tb: tb, bo: bo }, box.querySelector('.kq-nut'), box);
    }
    cau();
    return function () { don(); dongKhung(); };
  };

  /* ---------- QUÉT DẠNG: mỗi dạng gặp một câu, lạ hay quen ---------- o = {ds:[qid], ve, ghi(tid, 'q'|'l'), xong(box)} */

  /* ---------- LÀM MẪU ---------- */
  PLAY.mau = function (box, tid, xem) {
    var t = R.topic(tid), q = xem || t.qs[0], x = R.xaoCau(q, false);
    var g = khung(box, { ve: '#' + tid, ten: '<b>' + (xem ? 'Xem giải' : 'Làm mẫu') + '</b> · ' + R.esc(t.ten), sau: xem ? '' : '#' + tid + '/dien' });
    g.el.classList.add('is-mau');
    g.qde.innerHTML = deHTML(q);
    g.qchon.innerHTML = chonHTML(q, x, true);
    var viz = R.hinh(g.hinh, q.qid, 0);
    g.qsau.innerHTML = '<div class="card q-vid"></div>';
    R.video(g.qsau.querySelector('.q-vid'), tid);
    R.vua(box); nhap(q); window.scrollTo(0, 0);
    var mc = mayChieu(g, q, x, viz, {
      don: !!xem, doc: true, tu: 'dau', nhanXong: xem ? 'Xong ▶' : 'Tới lượt tao ▶', lamLai: xem ? function () { location.hash = '#' + tid + '/cau/' + q.qid.split(':').slice(1).join(':'); } : null,
      toiCuoi: function () { if (!xem) STORE.xongNac(tid, 'm'); g.qchon.querySelector('[data-opt="' + x.da + '"]').classList.add('is-correct'); },
      xong: function () { if (xem) history.back(); else location.hash = '#' + tid + '/dien'; }
    });
    var bo = phim(function (e) { if (e.key === 'ArrowRight') mc.tien(1); if (e.key === 'ArrowLeft') mc.tien(-1); });
    return function () { bo(); viz.destroy(); dongKhung(); };
  };

  /* ---------- ĐIỀN BƯỚC ---------- */
  PLAY.dien = function (box, tid) {
    var t = R.topic(tid), q = t.qs.filter(function (z) { return /:bt0$/.test(z.qid); })[0], x = R.xaoCau(q, false), D = t.dien, i = 0, dau = 0, roi = {};
    var g = khung(box, { ve: '#' + tid, ten: '<div class="doan">' + D.map(function () { return '<i></i>'; }).join('') + '</div>', phai: '<b>Điền bước</b>', sau: '#' + tid + '/ai' });
    g.el.classList.add('is-dien');
    g.qde.innerHTML = deHTML(q) + '<ol class="da-xong" hidden></ol>';
    var viz = R.hinh(g.hinh, q.qid, 0), ds = g.qde.querySelector('.da-xong');
    g.lg.hidden = false; nhap(q); window.scrollTo(0, 0);
    function xongBuoc(n) { // ghi các bước đã qua thành 1 dòng gọn dưới đề
      for (var k = 1; k <= n; k++) if (!roi[k]) { roi[k] = 1; ds.hidden = false; ds.insertAdjacentHTML('beforeend', '<li>' + R.toan(x.steps[k - 1].tex) + '</li>'); }
      R.vua(ds);
    }
    function hoi() {
      if (i >= D.length) return ket();
      var d = D[i], n = d[0], sai = false;
      xongBuoc(n - 1); viz.step(n - 1);
      g.runten.querySelectorAll('.doan i')[i].className = 'is-day';
      g.lg.innerHTML = '<div class="lg-the is-toi"><div class="lg-dau"><span class="lg-so">' + (i + 1) + '</span><p class="lg-lam">' + R.rich(d[1]) + '</p></div><div class="op3s"></div><p class="lg-vi" hidden></p></div><div class="lg-cong"><button type="button" class="chip-btn" data-o>Hiện đáp án ô này</button><button type="button" class="chip-btn" data-het>Hiện hết</button></div>';
      var dungNut = null;
      g.lg.querySelector('[data-o]').onclick = function () { if (dungNut && !dungNut.disabled) { sai = true; dungNut.onclick(); } };
      g.lg.querySelector('[data-het]').onclick = function () { i = D.length; ket(); };
      var ch = g.lg.querySelector('.op3s'), vi = g.lg.querySelector('.lg-vi');
      R.shuffle([0, 1, 2]).forEach(function (j) {
        var b = document.createElement('button');
        b.type = 'button'; b.className = 'op3'; b.innerHTML = R.rich(d[2][j]); if (!j) dungNut = b;
        b.onclick = function () {
          if (j) { sai = true; b.classList.add('is-wrong'); b.disabled = true; vi.hidden = false; vi.innerHTML = '<b>Chưa.</b> ' + R.rich(d[3]); return; }
          b.classList.add('is-correct');
          ch.querySelectorAll('button').forEach(function (z) { z.disabled = true; });
          vi.hidden = false; vi.innerHTML = R.rich(d[3]);
          if (!sai) { dau++; STORE.addXp(3); }
          g.runten.querySelectorAll('.doan i')[i].className = sai ? 'is-bad' : 'is-ok';
          if (!D[i + 1] || D[i + 1][0] > n) { viz.step(n); xongBuoc(n); }
          i++; thanh(true);
        };
        ch.appendChild(b);
      });
      thanh(false);
      var r = g.lg.getBoundingClientRect(), dinh = document.querySelector('.run-top').offsetHeight;
      if (i && (r.top < dinh - 4 || r.top > innerHeight * 0.55)) cuon(g.qhinh);
    }
    function thanh(roi2) {
      g.bar.innerHTML = '<a class="btn btn-ghost btn-ic" href="#' + tid + '/mau"><i>👀</i><span>Coi lại mẫu</span></a>' + NUT_NHAP + '<span class="gian"></span><button type="button" class="btn btn-pri btn-to" data-r>' + (!roi2 ? 'Bỏ qua ▸' : i >= D.length ? 'Xong ▶' : 'Tiếp ▶') + '</button>';
      g.bar.querySelector('[data-r]').onclick = function () { if (!roi2) { g.runten.querySelectorAll('.doan i')[i].className = 'is-bo'; i++; } hoi(); };
      noiNhap(g.bar);
    }
    function ket() {
      STORE.xongNac(tid, 'd');
      xongBuoc(x.steps.length); viz.step(x.steps.length);
      g.qchon.innerHTML = chonHTML(q, x, true);
      g.qchon.querySelector('[data-opt="' + x.da + '"]').classList.add('is-correct');
      g.lg.innerHTML = '<div class="lg-the is-toi"><div class="lg-dau"><span class="lg-so is-chot">✓</span><p class="lg-lam">Đúng ngay ' + dau + '/' + D.length + ' ô. Đáp án <b class="da">' + x.da + '</b></p></div><p class="lg-to">' + R.rich(x.chot) + '</p>' + (q.may ? R.casio(q.may) : '') + '</div>';
      R.vua(box);
      g.bar.innerHTML = '<button type="button" class="btn btn-ghost" data-lai>Điền lại</button><span class="gian"></span><a class="btn btn-pri btn-to" href="#' + tid + '/ai">Vào ải ▶</a>';
      g.bar.querySelector('[data-lai]').onclick = function () { viz.destroy(); huy = PLAY.dien(box, tid); };
      cuon(g.qhinh);
    }
    R.vua(box); hoi();
    var huy = null;
    return function () { if (huy) huy(); viz.destroy(); dongKhung(); };
  };

  /* ---------- NGHỊCH ---------- */
  PLAY.nghich = function (box, tid) {
    var t = R.topic(tid);
    document.body.classList.add('is-run');
    box.innerHTML = '<div class="run is-nghich"><header class="run-top"><div class="run-row"><a class="ib" href="#' + tid + '" aria-label="Thoát">✕</a><div class="run-ten"><b>Nghịch</b> · ' + R.esc(t.ten) + '</div><a class="btn btn-pri run-sau" href="#' + tid + '/mau">Qua nấc sau →</a></div></header><div class="card ng-the"></div></div><footer class="run-bar"><button type="button" class="btn btn-ghost" data-t>Xem luôn kết luận</button><span class="gian"></span><a class="btn btn-pri btn-to" href="#' + tid + '/mau">Bỏ qua ▸</a></footer>';
    window.scrollTo(0, 0);
    var m = NGHICH_MOUNT(box.querySelector('.ng-the'), tid, function () { STORE.xongNac(tid, 'n'); STORE.addXp(5); var b = box.querySelector('[data-t]'); if (b) b.hidden = true; });
    box.querySelector('[data-t]').onclick = function () { m.thay(); STORE.xongNac(tid, 'n'); this.hidden = true; };
    return function () { m.destroy(); dongKhung(); };
  };
})();
