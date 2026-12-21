(function () {
  window.VIEWS = window.VIEWS || {};

  function render(container, ctx) {
    container.setAttribute('data-skin', 'note');
    container.innerHTML = '<div class="panel">Đang gom tờ tóm tắt A4…</div>';

    RENDER.loadAllTopics().then(function (allData) {
      if (ctx.isCancelled && ctx.isCancelled()) return;
      var pinned = STORE.getState().a4Pinned || [];
      var topics = allData.topics.slice().sort(function (a, b) {
        var pa = pinned.indexOf(a.id) >= 0 ? 0 : 1;
        var pb = pinned.indexOf(b.id) >= 0 ? 0 : 1;
        if (pa !== pb) return pa - pb;
        return a.so - b.so;
      });

      var html =
        '<div class="panel" style="margin-bottom:14px">' +
        '<div style="display:flex;justify-content:space-between;align-items:center;gap:10px;flex-wrap:wrap">' +
        '<div>' +
        '<div class="badge real">1 tờ A4 viết tay mang vào phòng thi</div>' +
        '<h1 class="page-title" style="margin-top:6px">Tờ tóm tắt A4 (' + topics.length + ' dạng)</h1>' +
        '<div class="muted">Các dạng bạn bấm "Đưa vào tờ A4" được đẩy lên đầu. Ưu tiên: Hình dung → Công thức THUỘC → Quy trình.</div>' +
        '</div>' +
        '<a class="pill-btn" href="#home">Về bản đồ 39 dạng</a>' +
        '</div>' +
        '</div>' +
        '<div class="a4-cols">';

      topics.forEach(function (t) {
        var isPin = pinned.indexOf(t.id) >= 0;
        var dh = t.de_hieu && typeof t.de_hieu === 'object' ? t.de_hieu : null;

        if (dh) {
          var allNho = Array.isArray(dh.phai_nho) ? dh.phai_nho : [];
          var thuocOnly = allNho.filter(function (x) { return String(x.muc || '').toLowerCase() === 'thuoc'; });
          var fmsShow = thuocOnly.length ? thuocOnly : allNho;
          var stepsShow = Array.isArray(dh.quy_trinh) ? dh.quy_trinh : [];

          html +=
            '<div class="a4-item' + (isPin ? ' is-pinned' : '') + '">' +
            '<div style="display:flex;justify-content:space-between;align-items:center;gap:6px;margin-bottom:4px">' +
            '<a href="#' + RENDER.esc(t.id) + '" style="font-weight:800;color:var(--acc);text-decoration:none">#' + String(t.so).padStart(2, '0') + ' · ' + RENDER.esc(t.ten) + '</a>' +
            '<button type="button" class="pill-btn" style="min-height:36px;padding:4px 10px;font-size:13px" data-a4-pin="' + RENDER.esc(t.id) + '" aria-pressed="' + isPin + '">' + (isPin ? '★ Đã ghim' : '☆ Ghim') + '</button>' +
            '</div>' +
            (dh.hinh_dung ? '<div class="a4-row a4-hinhdung"><span aria-hidden="true">🖼️</span><div>' + RENDER.rich(dh.hinh_dung) + '</div></div>' : '') +
            (fmsShow.length ? '<div style="margin:6px 0">' + fmsShow.map(function (f) { return RENDER.renderMathBlock(f.ct, 'is-compact'); }).join('') + '</div>' : '') +
            (stepsShow.length ? '<div class="a4-quytrinh">' + stepsShow.map(function (s, idx) {
              var cleanStep = String(s || '').replace(/^Bước\s*\d+\s*[:.]\s*/i, '');
              return '<span class="a4-qstep"><b>' + (idx + 1) + '.</b> ' + RENDER.rich(cleanStep) + '</span>';
            }).join(' <span class="a4-qarrow" aria-hidden="true">→</span> ') + '</div>' : '') +
            '</div>';
          return;
        }

        var nd = (t.nhan_dang && t.nhan_dang[0]) ? t.nhan_dang[0] : '';
        var fms = (t.the_on && t.the_on.tex) ? t.the_on.tex : [];
        var trap = (t.bay && t.bay[0]) ? t.bay[0].lech : '';
        var tadao = (t.ta_dao && t.ta_dao[0]) ? t.ta_dao[0].meo : ((t.the_on && t.the_on.meo && t.the_on.meo[0]) || '');

        html +=
          '<div class="a4-item' + (isPin ? ' is-pinned' : '') + '">' +
          '<div style="display:flex;justify-content:space-between;align-items:center;gap:6px;margin-bottom:4px">' +
          '<a href="#' + RENDER.esc(t.id) + '" style="font-weight:800;color:var(--acc);text-decoration:none">#' + String(t.so).padStart(2, '0') + ' · ' + RENDER.esc(t.ten) + '</a>' +
          '<button type="button" class="pill-btn" style="min-height:36px;padding:4px 10px;font-size:13px" data-a4-pin="' + RENDER.esc(t.id) + '" aria-pressed="' + isPin + '">' + (isPin ? '★ Đã ghim' : '☆ Ghim') + '</button>' +
          '</div>' +
          (nd ? '<div class="a4-row"><span aria-hidden="true">🎯</span><div>' + RENDER.foldText(nd, { limit: 220, key: 'a4:nd:' + t.id }) + '</div></div>' : '') +
          (fms.length ? '<div style="margin:6px 0">' + fms.map(function (f) { return RENDER.formulaCard(f, true); }).join('') + '</div>' : '') +
          (trap ? '<div class="a4-pill is-trap"><b>⚠️ Bẫy:</b> ' + RENDER.foldText(trap, { limit: 220, key: 'a4:trap:' + t.id }) + '</div>' : '') +
          (tadao ? '<div class="a4-pill is-tip"><b>⚡ Mẹo:</b> ' + RENDER.foldText(tadao, { limit: 220, key: 'a4:tip:' + t.id }) + '</div>' : '') +
          '</div>';
      });

      html += '</div>';
      container.innerHTML = html;
      RENDER.wireFolds(container);

      container.querySelectorAll('[data-a4-pin]').forEach(function (b) {
        b.onclick = function () {
          STORE.toggleA4Pin(b.getAttribute('data-a4-pin'));
          render(container, ctx);
        };
      });
    });

    return function () {};
  }

  window.VIEWS.a4 = { render: render };
})();
