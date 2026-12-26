/* Cất tiến độ và nét nháp vào kho của artifact (claude.use('db')), vì iPad bỏ localStorage mỗi lần artifact cập nhật.
   Kho: tiendo/chinh = mọi thứ trừ lượt làm; lam/<ngày>_<số> = lượt làm; nhap/<câu> = nét nháp từng câu. Mở bằng web thường thì không có kho, mọi hàm im lặng. */
(function () {
  var db = null, xong = false, tt = 'cho', ban = false, hen = 0, daGui = {}, nhapCho = {};
  var LAM = 500; // mỗi tờ lượt làm khoảng 90 KB, giới hạn một tờ là 256 KB

  function bao(t) { tt = t; document.querySelectorAll('[data-luu]').forEach(ve); }
  function ve(el) {
    el.textContent = { cho: 'Đang nối kho lưu…', ok: '✓ Đã cất vào tài khoản Claude, cập nhật trang không mất.', dang: 'Đang cất…', loi: '⚠ Chưa cất được vào tài khoản. Bấm "Chép mã" cho chắc.', khong: 'Chỉ lưu trên máy này. Bấm "Chép mã" để giữ một bản.' }[tt];
  }
  function han(p, ms) { return Promise.race([p, new Promise(function (_, k) { setTimeout(function () { k({ code: 'cham' }); }, ms); })]); }
  function khoa(q) { return String(q).replace(/[^A-Za-z0-9_\-.:@+]/g, '~').slice(0, 150); }

  /* ---- gửi lên ---- */
  function viec() {
    var S = STORE.getState(), o = {}, r = {}, ngay = {};
    Object.keys(S).forEach(function (k) { if (k !== 'attempts' && k !== 'session') o[k] = S[k]; });
    r['tiendo/chinh'] = JSON.stringify(o);
    S.attempts.forEach(function (a) { (ngay[a.date] = ngay[a.date] || []).push(a); });
    Object.keys(ngay).forEach(function (d) { for (var i = 0; i * LAM < ngay[d].length; i++) r['lam/' + d + '_' + i] = JSON.stringify(ngay[d].slice(i * LAM, (i + 1) * LAM)); });
    Object.keys(nhapCho).forEach(function (q) { r['nhap/' + khoa(q)] = JSON.stringify({ q: q, i: nhapCho[q] }); });
    return r;
  }
  function gui() {
    clearTimeout(hen); hen = 0;
    if (!db || !xong || ban) return;
    ban = true;
    var r = viec(), loi = false;
    var ds = Object.keys(r).filter(function (k) { return daGui[k] !== so(k, r[k]); });
    nhapCho = {};
    if (ds.length) bao('dang');
    ds.reduce(function (p, k) {
      return p.then(function () {
        return han(db.doc(k).set({ s: r[k], t: Date.now() }), 15000).then(function () { daGui[k] = so(k, r[k]); }, function (e) {
          if (/^nhap/.test(k)) { if (e.code !== 'invalid_argument') { var n = JSON.parse(r[k]); if (!nhapCho[n.q]) nhapCho[n.q] = n.i; loi = true; } } // tờ nháp quá to thì chỉ còn bản trên máy
          else loi = true;
        });
      });
    }, Promise.resolve()).then(function () { ban = false; bao(loi ? 'loi' : 'ok'); if (loi) dat(20000); else if (con) { con = false; dat(1500); } });
  }
  var con = false;
  function dat(ms) { if (ban) { con = true; return; } if (hen) return; hen = setTimeout(gui, ms || 1500); }
  function so(k, s) { return /^tiendo/.test(k) ? s.replace(/"capNhat":\d+/, '') : s; } // giờ lưu đổi thôi thì khỏi gửi

  /* ---- kéo về lúc mở trang ---- */
  function tai() {
    return Promise.all(['tiendo', 'lam', 'nhap'].map(function (c) {
      return han(new Promise(function (ok, k) { // chờ bản kho đã xác nhận, không dùng bản nhớ tạm
        var bo = db.collection(c).limit(1000).onSnapshot(function (s) { if (!s.metadata.fromCache) { setTimeout(function () { bo(); }); ok(s.docs); } }, k);
      }), 60000);
    })).then(function (r) {
      var xa = null, lam = [], nhap = {};
      r[0].forEach(function (d) { if (d.id === 'chinh') { daGui['tiendo/chinh'] = so('tiendo', d.data().s); xa = JSON.parse(d.data().s); } });
      r[1].forEach(function (d) { daGui['lam/' + d.id] = d.data().s; lam = lam.concat(JSON.parse(d.data().s)); });
      r[2].forEach(function (d) { daGui['nhap/' + d.id] = d.data().s; var n = JSON.parse(d.data().s); nhap[n.q] = n.i; });
      var doi = STORE.gop(xa, lam);
      if (window.SCRATCH) nhapCho = SCRATCH.gop(nhap);
      xong = true; bao('ok'); gui();
      if (doi && !document.body.classList.contains('is-run')) window.dispatchEvent(new Event('hashchange'));
    });
  }
  function noi(lan) {
    tai().catch(function () { bao('loi'); if (lan < 6) setTimeout(function () { noi(lan + 1); }, 15000); }); // chưa đọc được kho thì tuyệt đối không ghi, kẻo đè bản cũ
  }

  window.LUU = {
    hen: function () { if (db) dat(); },
    nhap: function (q, item) { if (db && q && item) { nhapCho[q] = JSON.parse(JSON.stringify(item)); dat(); } },
    ve: ve
  };
  document.addEventListener('visibilitychange', function () { if (document.hidden) gui(); });
  window.addEventListener('pagehide', gui);
  var c = window.claude;
  if (!c || typeof c.use !== 'function') { bao('khong'); return; }
  Promise.resolve(c.use('db')).then(function (d) { if (!d) return bao('khong'); db = d; noi(0); }, function () { bao('khong'); });
})();
