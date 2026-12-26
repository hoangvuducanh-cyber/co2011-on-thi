/* Máy hỏi nhanh: một câu một trang, bấm là biết liền. Dùng cho Học vẹt, Bẫy, Lý thuyết.
   NHANH(box, o)  o = { ve, ten, giay, ep (hết giờ là tính sai), tuDong (đúng thì tự qua câu),
     ds: [{ nhan, h (đề), op: [..], da: vị trí đúng, giu (không xáo), giai, khi(ok) }], xong(kq, chỗ đặt nút) } */
(function () {
  var R = RENDER;
  window.NHANH = function (box, o) {
    var i = 0, kq = [], iv = 0, tm = 0, huy = false, chon = null;
    function phim(e) {
      if (e.target.closest && e.target.closest('input,textarea,.mo')) return;
      if (chon && /^[1-4]$/.test(e.key)) chon(+e.key - 1);
      else if (e.key === 'Enter' || e.key === 'ArrowRight') { var b = box.querySelector('[data-t]'); if (b) { e.preventDefault(); b.click(); } }
    }
    document.addEventListener('keydown', phim);
    function don() { clearInterval(iv); clearTimeout(tm); chon = null; }
    function cau() {
      don(); if (huy) return;
      if (i >= o.ds.length) return ket();
      var c = o.ds[i], tt = c.giu ? c.op.map(function (_, k) { return k; }) : R.shuffle(c.op.map(function (_, k) { return k; })), bd = Date.now(), xong = false;
      var GIO = o.giay && Math.max(o.giay, Math.min(90, Math.round(o.giay * 0.5 + 0.6 * R.chu(c.h + ' ' + c.op.join(' '))))); // câu dài thì thêm giờ đọc
      document.body.classList.add('is-run');
      box.innerHTML = '<div class="run is-nhanh"><header class="run-top"><div class="run-row"><a class="ib" href="' + o.ve + '" aria-label="Thoát">✕</a><div class="run-ten">' +
        (o.ds.length <= 24 ? '<div class="doan">' + o.ds.map(function (_, k) { return '<i class="' + (kq[k] ? (kq[k].bo ? 'is-bo' : kq[k].ok ? 'is-ok' : 'is-bad') : k === i ? 'is-day' : '') + '"></i>'; }).join('') + '</div>' : '<b>' + o.ten + '</b>') +
        '</div><div class="run-phai"><b>' + (i + 1) + '/' + o.ds.length + '</b></div></div>' + (o.giay ? '<div class="tbar" role="timer"><i></i></div>' : '') + '</header>' +
        '<section class="card nh-de"><p class="nh-nhan">' + (c.nhan || o.ten) + '</p><div class="nh-h">' + R.para(c.h) + '</div></section>' +
        '<div class="nh-op' + (c.giu ? ' is-hai' : '') + '">' + tt.map(function (k, n) { return '<button type="button" class="choice-btn" data-k="' + k + '"><b>' + (c.giu ? (k ? '✕' : '✓') : n + 1) + '</b><span>' + R.rich(c.op[k]) + '</span></button>'; }).join('') + '</div><div class="nh-giai card" hidden></div></div><footer class="run-bar"><span class="gian"></span><span class="nhac">Chạm 1 đáp án</span><button type="button" class="btn btn-sec" data-bo>Bỏ qua ▸</button></footer>';
      box.querySelector('[data-bo]').onclick = function () { if (xong) return; xong = true; don(); kq.push({ c: c, bo: 1 }); i++; cau(); }; // bỏ qua: không tính sai
      R.vua(box); window.scrollTo(0, 0);
      var run = box.firstChild, thanh = box.querySelector('.tbar i'), nut = box.querySelectorAll('.choice-btn');
      if (o.giay) iv = setInterval(function () {
        var f = Math.max(0, 1 - (Date.now() - bd) / 1000 / GIO);
        thanh.style.transform = 'scaleX(' + f.toFixed(3) + ')'; run.setAttribute('data-gio', f < 0.2 ? 'nguy' : f < 0.45 ? 'gap' : 'on');
        if (!f && o.ep) tra(-1);
      }, 100);
      function tra(k) {
        if (xong) return; xong = true; don();
        var ok = k === c.da;
        kq.push({ c: c, ok: ok, k: k }); if (c.khi) c.khi(ok);
        run.classList.add('is-xong');
        nut.forEach(function (b) { var z = +b.getAttribute('data-k'); b.disabled = true; if (z === c.da) b.classList.add('is-correct'); else if (z === k) b.classList.add('is-wrong'); });
        var d = box.querySelectorAll('.doan i')[i]; if (d) d.className = ok ? 'is-ok' : 'is-bad';
        var g = box.querySelector('.nh-giai');
        if (!ok || c.giai) { g.hidden = false; g.className = 'nh-giai card ' + (ok ? 'is-ok' : 'is-bad'); g.innerHTML = '<b>' + (ok ? 'Đúng.' : k < 0 ? 'Hết giờ.' : 'Chưa đúng.') + '</b> ' + R.rich(c.giai || '') + (c.link ? ' <a class="nh-link" href="' + c.link + '">Xem dạng này</a>' : ''); }
        box.querySelector('.run-bar').innerHTML = '<span class="gian"></span><button type="button" class="btn btn-pri btn-to" data-t>' + (i + 1 < o.ds.length ? 'Tiếp ▶' : 'Xem kết quả ▶') + '</button>';
        box.querySelector('[data-t]').onclick = function () { i++; cau(); };
        if (ok && o.tuDong) tm = setTimeout(function () { i++; cau(); }, 700);
        else if (g.getBoundingClientRect().bottom > innerHeight - 90) g.scrollIntoView({ block: 'end', behavior: 'smooth' });
      }
      chon = function (n) { if (tt[n] !== undefined) tra(tt[n]); };
      nut.forEach(function (b) { b.onclick = function () { tra(+b.getAttribute('data-k')); }; });
    }
    function ket() {
      don(); document.body.classList.remove('is-run'); window.scrollTo(0, 0);
      var dung = kq.filter(function (x) { return x.ok; }).length, sai = kq.filter(function (x) { return !x.ok && !x.bo; }), tongL = kq.filter(function (x) { return !x.bo; }).length;
      box.innerHTML = '<div class="ketqua"><div class="card kq-to"><p class="kq-so">' + dung + '<small>/' + tongL + '</small></p><p class="kq-chu">' + (!tongL ? 'Bỏ qua hết, chưa làm câu nào' : sai.length ? 'Nhìn lại mấy câu trật rồi làm thêm lượt nữa' : 'Sạch bách') + '</p><div class="kq-nut"></div></div>' +
        (sai.length ? '<section class="card"><h2 class="muc">Câu trật</h2><div class="nh-sai">' + sai.map(function (x) { return '<div><div class="nh-h">' + R.rich(x.c.h) + '</div><p class="nh-dung"><b>✓</b> ' + R.rich(x.c.op[x.c.da]) + '</p>' + (x.c.giai ? '<p class="nho">' + R.rich(x.c.giai) + '</p>' : '') + '</div>'; }).join('') + '</div></section>' : '') + '</div>';
      R.vua(box);
      STORE.save();
      var n = box.querySelector('.kq-nut');
      if (sai.length) { n.innerHTML = '<button type="button" class="btn btn-pri btn-to" data-lai>Làm lại ' + sai.length + ' câu trật ▶</button>'; n.firstChild.onclick = function () { o.ds = sai.map(function (x) { return x.c; }); i = 0; kq = []; cau(); }; }
      if (o.xong) o.xong({ dung: dung, tong: tongL }, n);
      n.insertAdjacentHTML('beforeend', '<a class="btn btn-ghost" href="' + o.ve + '">Về</a>');
    }
    cau();
    return function () { huy = true; don(); document.removeEventListener('keydown', phim); document.body.classList.remove('is-run'); };
  };
})();
