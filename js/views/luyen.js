/* Trộn đề + sổ câu sai. */
(function () {
  var R = RENDER;
  function nut(box, so, ve) { return function (k, n) { n.innerHTML = '<a class="btn btn-pri btn-to" href="' + ve + '">Về trang chủ ▶</a><a class="btn btn-sec" href="#solo">Câu từng sai</a>'; }; }
  var chonN = 8, chonP = 'hoc';
  function pool() {
    var h = PLAN.daHoc();
    if (chonP === 'hoc') return h.length >= 3 ? h : PLAN.THU_TU.slice(0, 8);
    return PLAN.THU_TU.filter(function (t) { return chonP === 'het' || R.mauPhan(R.topic(t).phan) === chonP; });
  }
  VIEWS.luyen = {
    render: function (box, ctx) {
      if (ctx.sub === 'go') return PLAY.lam(box, {
        khoa: 'luyen', ve: '#home', ds: PLAN.tron(chonN, pool()), lai: true, an: true,
        xong: function (k, n) { PLAN.homNay().tron++; STORE.save(); nut(box, 0, '#home')(k, n); }
      });
      function ve() {
        var h = PLAN.daHoc().length;
        box.innerHTML = '<div class="trang"><h1>Trộn đề</h1><p class="loi">Đi thi không ai ghi sẵn tên dạng. Trộn lên để tập nhận mặt đề. Câu nào đúng rồi thì lần sau đổi số mới.</p><section class="card"><h2 class="muc">Lấy câu từ đâu</h2><div class="hang">' +
          [['hoc', h >= 3 ? 'Dạng đã học (' + h + ')' : '8 dạng hay ra nhất'], ['rr', 'Động lực rời rạc'], ['au', 'Automata'], ['lt', 'Động lực liên tục'], ['het', 'Cả ' + PLAN.THU_TU.length + ' dạng']].map(function (z) { return '<button type="button" class="chip-btn' + (chonP === z[0] ? ' is-on' : '') + '" data-p="' + z[0] + '">' + z[1] + '</button>'; }).join('') +
          '</div><h2 class="muc">Mấy câu</h2><div class="hang">' + [5, 8, 15, 25].map(function (n) { return '<button type="button" class="chip-btn' + (chonN === n ? ' is-on' : '') + '" data-n="' + n + '">' + n + ' câu</button>'; }).join('') + '</div>' +
          (PLAY.dangDo('luyen') ? '<div class="nut-hang"><a class="btn btn-pri btn-to" href="#luyen/go">Làm tiếp lượt dở ▶</a><button type="button" class="btn btn-sec" id="moi">Trộn lượt mới</button></div>' : '<div class="nut-hang"><a class="btn btn-pri btn-to" href="#luyen/go">Trộn ▶</a></div>') + '</section></div>';
        box.querySelectorAll('[data-p]').forEach(function (b) { b.onclick = function () { chonP = b.getAttribute('data-p'); ve(); }; });
        box.querySelectorAll('[data-n]').forEach(function (b) { b.onclick = function () { chonN = +b.getAttribute('data-n'); ve(); }; });
        var m = box.querySelector('#moi'); if (m) m.onclick = function () { PLAY.xoaDo('luyen'); location.hash = '#luyen/go'; };
      }
      ve();
    }
  };

  VIEWS.solo = {
    render: function (box, ctx) {
      var L = STORE.activeMistakes().filter(function (m) { return R.cau(m.qid); });
      if (ctx.sub === 'go' && (L.length || PLAY.dangDo('solo'))) return PLAY.lam(box, { khoa: 'solo', ve: '#solo', ds: L.slice(0, 12).map(function (m) { return m.qid; }), an: true, xong: nut(box, 0, '#home') });
      var dem = {};
      STORE.getState().attempts.forEach(function (a) { if (!a.correct && a.cause) dem[a.cause] = (dem[a.cause] || 0) + 1; });
      var K = Object.keys(dem).sort(function (a, b) { return dem[b] - dem[a]; }).slice(0, 5);
      box.innerHTML = '<div class="trang"><h1>Câu từng sai</h1>' + (L.length ? '<p class="loi">Làm đúng ở 2 buổi khác nhau thì câu tự rời khỏi đây.</p><div class="nut-hang"><a class="btn btn-pri btn-to" href="#solo/go">Làm lại ' + Math.min(12, L.length) + ' câu ▶</a></div>' : '<section class="card trong"><p>Chưa có câu nào. Sai câu nào trong ải là câu đó tự vào đây.</p><a class="btn btn-pri" href="#home">Về học tiếp</a></section>') +
        (K.length ? '<section class="card"><h2 class="muc">Hay sai vì</h2><div class="cot">' + K.map(function (k) { return '<div><span>' + R.esc(k) + '</span><i style="width:' + (dem[k] / dem[K[0]] * 100) + '%"></i><b>' + dem[k] + '</b></div>'; }).join('') + '</div></section>' : '') +
        (L.length ? '<section class="card"><h2 class="muc">' + L.length + ' câu</h2><div class="kq-ds">' + L.map(function (m) { var q = R.cau(m.qid), t = R.topic(m.tid); return '<a href="#' + t.id + '/cau/' + m.qid.split(':')[1] + '"><i class="is-bad">' + (m.okAfter ? '1/2' : '✕') + '</i><span><b>' + R.esc(t.ten) + '</b><small>' + R.rich(q.text.length > 90 ? cat(q.text) : q.text) + '</small></span></a>'; }).join('') + '</div></section>' : '') + '</div>';
    }
  };
  function cat(s) { // cắt gọn mà không cắt giữa công thức
    var i = 90; while (i > 0 && (s[i] !== ' ' || (s.slice(0, i).split('$').length % 2 === 0))) i--;
    return s.slice(0, i) + '…';
  }
})();
