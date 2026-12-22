/* Thẻ công thức: nhìn dấu hiệu, tự viết ra, lật kiểm tra. */
(function () {
  var R = RENDER, het = false;
  VIEWS.nho = {
    render: function (box) {
      var hang = [], dau = 0, lat = false;
      function the(id) { var a = id.split(':'); return { id: id, t: R.topic(a[0]), p: R.topic(a[0]).phai_nho[+a[1]] }; }
      function nap() {
        hang = het ? [] : PLAN.theHan();
        if (het || !hang.length) hang = [];
        if (het) PLAN.THU_TU.forEach(function (tid) { R.topic(tid).phai_nho.forEach(function (p, i) { if (p.muc === 'thuoc') hang.push(tid + ':' + i); }); });
        dau = hang.length;
      }
      nap();
      function ve() {
        var tong = 0, ok = 0;
        R.topics.forEach(function (t) { t.phai_nho.forEach(function (p, i) { if (p.muc === 'thuoc') { tong++; if (STORE.isNhoMastered(t.id + ':' + i)) ok++; } }); });
        var h = '<div class="trang"><h1>Thẻ công thức</h1><p class="loi">Đã thuộc hẳn ' + ok + '/' + tong + ' (nhớ được ở 3 ngày khác nhau).</p><div class="hang"><button type="button" class="chip-btn' + (het ? '' : ' is-on') + '" data-h="0">Đến hạn hôm nay</button><button type="button" class="chip-btn' + (het ? ' is-on' : '') + '" data-h="1">Tất cả thẻ</button></div>';
        if (!hang.length) h += '<section class="card trong"><p>' + (dau ? 'Xong ' + dau + ' thẻ. Mai gặp lại để nhớ lâu.' : 'Chưa có thẻ đến hạn. Học một dạng tới "Làm mẫu" là công thức của nó vào đây.') + '</p><a class="btn btn-pri" href="#home">Về trang chủ</a></section>';
        else {
          var c = the(hang[0]);
          h += '<section class="card the' + (lat ? ' is-lat' : '') + '"><p class="the-n"><a href="#' + c.t.id + '">' + R.esc(c.t.ten) + '</a><span>còn ' + hang.length + '</span></p><p class="the-h">' + R.rich(c.p.khi_nao) + '</p><p class="the-hoi">Công thức gì? Viết ra nháp rồi lật.</p>' +
            (lat ? '<div class="the-sau">' + R.toan(c.p.ct) + '<p class="ct-meo">' + R.rich(c.p.meo_nho || '') + '</p><p class="ct-doc">' + R.rich(c.p.doc || '') + '</p></div>' : '') +
            '<div class="nut-hang">' + (lat ? '<button type="button" class="btn btn-xau btn-to" data-k="0">Quên</button><button type="button" class="btn btn-tot btn-to" data-k="1">Nhớ</button>' : '<button type="button" class="btn btn-sec" data-nhap>✎ Nháp</button><button type="button" class="btn btn-pri btn-to" data-lat>Lật</button>') + '</div></section>';
          if (window.SCRATCH) SCRATCH.attach({ qid: 'nho:' + c.id, topicId: c.t.id, phan: c.t.phan, text: 'Viết lại công thức: ' + c.p.khi_nao });
        }
        box.innerHTML = h + '</div>';
        R.vua(box);
        box.querySelectorAll('[data-h]').forEach(function (b) { b.onclick = function () { het = b.getAttribute('data-h') === '1'; lat = false; nap(); ve(); }; });
        var l = box.querySelector('[data-lat]'); if (l) l.onclick = function () { lat = true; if (window.SCRATCH) SCRATCH.onAnswered(); ve(); };
        var n = box.querySelector('[data-nhap]'); if (n) n.onclick = function () { SCRATCH.open(); };
        box.querySelectorAll('[data-k]').forEach(function (b) { b.onclick = function () { var id = hang.shift(), k = b.getAttribute('data-k') === '1'; STORE.markNhoResult(id, k); if (!k) hang.splice(Math.min(3, hang.length), 0, id); lat = false; ve(); }; });
      }
      ve();
    }
  };
})();
