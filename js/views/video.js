/* Kho video: chạm chương nào nhảy tới chương đó. */
(function () {
  var R = RENDER;
  VIEWS.video = {
    render: function (box) {
      var V = DATA.video.videos;
      box.innerHTML = '<div class="trang trang-rong"><h1>Video</h1><p class="loi">' + V.length + ' video. Mỗi câu trong ải cũng có sẵn đoạn đúng chỗ, khỏi mò ở đây.</p><div class="vid-luoi">' + V.map(function (v, i) {
        return '<section class="card"><h2 class="muc">' + R.esc(v.ten) + ' <span class="nho">' + R.gio(v.dai) + '</span></h2><div class="vid-o" data-i="' + i + '"></div><details class="gap"><summary>' + (v.chuong || []).length + ' chương</summary><div class="chuong">' + (v.chuong || []).map(function (c) { return '<button type="button" data-v="' + i + '" data-s="' + c.t + '"><b>' + R.gio(c.t) + '</b> ' + R.esc(c.ten) + '</button>'; }).join('') + '</div></details></section>';
      }).join('') + '</div></div>';
      box.querySelectorAll('.vid-o').forEach(function (o) { o.appendChild(R.videoEl({ file: V[+o.getAttribute('data-i')].file, start: 0 })); });
      box.querySelectorAll('[data-s]').forEach(function (b) {
        b.onclick = function () {
          var o = box.querySelector('.vid-o[data-i="' + b.getAttribute('data-v') + '"]'), s = +b.getAttribute('data-s'), v = o.querySelector('video');
          function di() { v.currentTime = s; v.play().catch(function () {}); }
          if (v.readyState >= 1) di(); else { v.addEventListener('loadedmetadata', function f() { v.removeEventListener('loadedmetadata', f); setTimeout(di, 0); }); v.load(); }
          o.scrollIntoView({ block: 'center', behavior: 'smooth' });
        };
      });
    }
  };
})();
