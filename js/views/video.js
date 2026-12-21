(function () {
  window.VIEWS = window.VIEWS || {};

  function fmt(sec) {
    var m = Math.floor((sec || 0) / 60);
    var s = Math.floor((sec || 0) % 60);
    return m + ':' + String(s).padStart(2, '0');
  }

  function render(container, ctx) {
    container.setAttribute('data-skin', 'card');
    container.innerHTML = '<div class="panel">Đang tải thư viện video…</div>';

    RENDER.loadVideoMap().then(function (vmap) {
      if (ctx.isCancelled && ctx.isCancelled()) return;
      var videos = (vmap && vmap.videos) || [];

      if (!videos.length) {
        container.innerHTML =
          '<div class="panel">' +
          '<div class="badge real">Thư viện Video CO2011</div>' +
          '<h1 class="page-title" style="margin-top:8px">Chưa có video nào được gắn trong video-map.json</h1>' +
          '<p class="muted" style="margin-top:6px">Khi đặt file MP4 (H.264 + AAC) vào thư mục <code>videos/</code> và khai báo chương trong <code>video-map.json</code>, trang này sẽ hiện danh sách theo phần để bấm tua nhanh.</p>' +
          '<div class="btn-row" style="margin-top:12px"><a class="pill-btn pri" href="#home">Về Trang chủ</a></div>' +
          '</div>';
        return;
      }

      var groups = {};
      videos.forEach(function (v) {
        var p = v.phan || 'Khác';
        if (!groups[p]) groups[p] = [];
        groups[p].push(v);
      });

      var html =
        '<div class="panel" style="margin-bottom:14px">' +
        '<div class="badge real">Thư viện Video</div>' +
        '<h1 class="page-title" style="margin-top:6px">Video giảng theo phần &amp; chương</h1>' +
        '<p class="muted">Bấm vào mốc thời gian ở từng chương để tua video tới đúng đoạn cần xem.</p>' +
        '</div>';

      Object.keys(groups).forEach(function (phan) {
        html += '<div class="group-head"><span>' + RENDER.esc(phan) + '</span></div>';
        groups[phan].forEach(function (v, vi) {
          var vidId = 'vlib-' + phan.replace(/\W+/g, '') + '-' + vi;
          html +=
            '<div class="panel video-box" style="margin-bottom:12px">' +
            '<div style="display:flex;justify-content:space-between;align-items:center;gap:8px;flex-wrap:wrap;margin-bottom:8px">' +
            '<b>' + RENDER.esc(v.ten || v.file) + '</b>' +
            (v.dai ? '<span class="badge">' + fmt(v.dai) + '</span>' : '') +
            '</div>' +
            '<video id="' + vidId + '" controls playsinline preload="none" src="' + RENDER.esc(v.file) + '"></video>' +
            (Array.isArray(v.chuong) && v.chuong.length ? (
              '<div class="btn-row" style="margin-top:10px">' +
              v.chuong.map(function (c) {
                return '<button type="button" class="pill-btn" data-seek-vid="' + vidId + '" data-t="' + (c.t || 0) + '">' +
                  '<span class="mono">' + fmt(c.t || 0) + '</span> ' + RENDER.esc(c.ten || '') + '</button>';
              }).join('') +
              '</div>'
            ) : '') +
            '</div>';
        });
      });

      container.innerHTML = html;
      container.querySelectorAll('[data-seek-vid]').forEach(function (btn) {
        btn.onclick = function () {
          var el = document.getElementById(btn.getAttribute('data-seek-vid'));
          if (el) {
            try {
              el.currentTime = parseFloat(btn.getAttribute('data-t') || '0');
              el.play();
            } catch (e) {}
          }
        };
      });
    });

    return function () {};
  }

  window.VIEWS.video = { render: render };
})();
