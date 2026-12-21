(function () {
  window.VIEWS = window.VIEWS || {};

  function daysUntil(isoStr) {
    var target = new Date(isoStr);
    if (isNaN(target.getTime())) target = new Date('2026-12-28T08:00');
    var diffMs = target.getTime() - Date.now();
    var days = Math.ceil(diffMs / 86400000);
    return { target: target, diffMs: diffMs, days: days };
  }

  function dailyPlanText(days, mistakeCount) {
    if (days <= 1) {
      return 'Ôn dạng có đề thật → dọn Sổ lỗi (' + mistakeCount + ' câu) → rà Tờ A4.';
    }
    if (days <= 6) {
      return 'Dọn dạng lung lay/chưa làm + 1 đề Thi thử 25 câu + Sổ lỗi.';
    }
    return 'Học dạng mới theo thứ tự → luyện trộn dạng mỗi tối + Thi thử.';
  }

  function render(container, ctx) {
    container.setAttribute('data-skin', 'card');
    var st = STORE.getState();
    var idx = ctx.index || [];
    var mistakes = STORE.activeMistakes();
    var cd = daysUntil(st.examDate);

    var counts = { vung: 0, lunglay: 0, chua: 0 };
    var availCount = 0;
    idx.forEach(function (item) {
      var hasContent = ctx.availableIds && ctx.availableIds[item.id];
      if (!hasContent) return;
      availCount += 1;
      counts[STORE.topicStatus(item.id)] += 1;
    });

    var phanOrder = [
      'Hệ động lực rời rạc',
      'Hệ động lực liên tục',
      'Dựng mô hình',
      'Automata và ngôn ngữ hình thức'
    ];
    var groups = {};
    idx.forEach(function (item) {
      var p = item.phan || 'Khác';
      if (!groups[p]) groups[p] = [];
      groups[p].push(item);
    });
    Object.keys(groups).forEach(function (p) {
      groups[p].sort(function (a, b) {
        if ((b.so_lan_n || 0) !== (a.so_lan_n || 0)) return (b.so_lan_n || 0) - (a.so_lan_n || 0);
        return a.so - b.so;
      });
    });

    var orderedPhans = phanOrder.filter(function (p) { return groups[p] && groups[p].length; });
    Object.keys(groups).forEach(function (p) {
      if (orderedPhans.indexOf(p) < 0) orderedPhans.push(p);
    });

    var cdLabel = cd.diffMs <= 0
      ? 'Đã tới ngày thi'
      : (cd.days <= 1 ? Math.max(1, Math.ceil(cd.diffMs / 3600000)) + ' giờ nữa' : 'Còn ' + cd.days + ' ngày');

    var totalAvail = Math.max(1, availCount);
    var pctVung = Math.round((counts.vung * 100) / totalAvail);
    var pctLung = Math.round((counts.lunglay * 100) / totalAvail);
    var pctChua = Math.max(0, 100 - pctVung - pctLung);

    var html =
      '<div class="hero-home">' +
      '<div class="panel countdown-box">' +
      '<div>' +
      '<div class="badge real">Cuối kỳ CO2011 · 25 câu · 80 phút</div>' +
      '<div class="countdown-num" style="margin-top:8px">' + RENDER.esc(cdLabel) + '</div>' +
      '<div class="muted">Ngày thi: <b>' + RENDER.esc(cd.target.toLocaleString('vi-VN', { dateStyle: 'medium', timeStyle: 'short' })) + '</b></div>' +
      '</div>' +
      '<div class="essence-card is-detect">' +
      '<div class="essence-head">' +
      '<span class="essence-ico" aria-hidden="true">🎯</span>' +
      '<div class="prose-limit"><b>Hôm nay:</b> ' + RENDER.rich(dailyPlanText(cd.days, mistakes.length)) + '</div>' +
      '</div>' +
      '</div>' +
      '<div class="btn-row">' +
      '<button type="button" class="pill-btn" id="btn-edit-exam">Đổi ngày thi</button>' +
      '<a class="pill-btn" href="#a4">Tờ A4 tóm tắt</a>' +
      '<a class="pill-btn" href="#video">Kho Video</a>' +
      '</div>' +
      '</div>' +
      '<div class="panel" style="display:flex;flex-direction:column;justify-content:space-between;gap:12px">' +
      '<div>' +
      '<h2 class="section-title" style="margin-bottom:6px">Tiến độ ' + idx.length + ' dạng (' + availCount + ' sẵn sàng)</h2>' +
      '<div class="btn-row">' +
      '<span class="badge ok">Vững: ' + counts.vung + '</span>' +
      '<span class="badge warn">Lung lay: ' + counts.lunglay + '</span>' +
      '<span class="badge">Chưa làm: ' + counts.chua + '</span>' +
      '</div>' +
      '<div class="progress-bar-multi" role="img" aria-label="Vững ' + counts.vung + ', Lung lay ' + counts.lunglay + ', Chưa làm ' + counts.chua + '">' +
      '<span class="progress-seg ok" style="width:' + pctVung + '%"></span>' +
      '<span class="progress-seg warn" style="width:' + pctLung + '%"></span>' +
      '<span class="progress-seg idle" style="width:' + pctChua + '%"></span>' +
      '</div>' +
      '<details class="why-fold" data-fold-key="home:vungrule">' +
      '<summary>Quy tắc lên "Vững" \u25BE</summary>' +
      '<div class="fold-body">Đúng 2 lần ở 2 ngày khác nhau và đúng nhịp ≤ 3:12/câu. Ô viền xanh: vững · viền vàng: lung lay.</div>' +
      '</details>' +
      '</div>' +
      '<div class="cta-grid">' +
      '<a class="cta-big pri" href="#thithu">Thi thử 25 câu · 80 phút<small>60% Hệ ĐL · 40% Automata</small></a>' +
      '<a class="cta-big" href="#luyen">Luyện tốc độ<small>Nhận dạng nhanh + bấm đáp án</small></a>' +
      '<a class="cta-big" href="#nho" id="home-nho-cta">🧠 Thẻ nhớ: <span id="home-nho-count">…</span><small>Lật thẻ công thức phải nhớ</small></a>' +
      '<a class="cta-big" href="#solo">Ôn lỗi (' + mistakes.length + ' câu)<small>Chỉ làm lại câu hay sai</small></a>' +
      '</div>' +
      '</div>' +
      '</div>';

    orderedPhans.forEach(function (phan) {
      var list = groups[phan];
      html += '<div class="group-head"><span>' + RENDER.esc(phan) + ' (' + list.length + ' dạng)</span><span class="muted">Ưu tiên hay ra lên đầu</span></div>';
      html += '<div class="map-grid">';
      list.forEach(function (item) {
        var avail = !ctx.availableIds || ctx.availableIds[item.id];
        var status = avail ? STORE.topicStatus(item.id) : 'missing';
        var cls = 'topic-tile';
        if (status === 'vung') cls += ' status-vung';
        else if (status === 'lunglay') cls += ' status-lunglay';
        else if (!avail) cls += ' is-missing';

        var tagHtml = '';
        if (!avail) {
          tagHtml = '<span class="badge">Đang làm</span>';
        } else if (item.co_de_that) {
          tagHtml = '<span class="badge real">Đề thật' + (item.so_lan_n ? ' · ' + item.so_lan_n + ' câu' : '') + '</span>';
        } else if (status === 'vung') {
          tagHtml = '<span class="badge ok">Vững</span>';
        } else if (status === 'lunglay') {
          tagHtml = '<span class="badge warn">Lung lay</span>';
        }

        var stStars = avail ? STORE.getTopicStars(item.id) : 0;
        var starsHtml = stStars > 0
          ? '<div class="tile-stars" aria-label="Đạt ' + stStars + ' trên 3 sao">' + '★'.repeat(stStars) + '☆'.repeat(3 - stStars) + '</div>'
          : '';

        html +=
          '<a class="' + cls + '" href="#' + RENDER.esc(item.id) + '">' +
          '<div class="tile-top"><span class="tile-num">#' + String(item.so).padStart(2, '0') + '</span>' + tagHtml + '</div>' +
          '<div class="tile-name">' + RENDER.esc(item.ten) + '</div>' +
          starsHtml +
          '</a>';
      });
      html += '</div>';
    });

    container.innerHTML = html;
    RENDER.wireFolds(container);

    RENDER.loadAllTopics().then(function (allData) {
      if (ctx.isCancelled && ctx.isCancelled()) return;
      var cntEl = container.querySelector('#home-nho-count');
      if (!cntEl) return;
      var cardIds = [];
      (allData.topics || []).forEach(function (t) {
        var list = t && t.de_hieu && Array.isArray(t.de_hieu.phai_nho) ? t.de_hieu.phai_nho : [];
        list.forEach(function (item, idx) {
          if (item && item.ct) cardIds.push(RENDER.formulaCardId(t.id, idx));
        });
      });
      var mastered = STORE.countNhoMastered(cardIds);
      cntEl.textContent = mastered + '/' + cardIds.length + ' đã thuộc';
    });

    var btnExam = container.querySelector('#btn-edit-exam');
    if (btnExam) {
      btnExam.onclick = function () {
        var cur = STORE.getState().examDate || '2026-12-28T08:00';
        RENDER.showModal({
          title: 'Đặt lại ngày giờ thi',
          bodyHTML:
            '<label for="inp-exam-date" style="display:block;font-weight:700;margin-bottom:8px">Ngày giờ thi cuối kỳ CO2011</label>' +
            '<input id="inp-exam-date" type="datetime-local" value="' + RENDER.esc(cur.slice(0, 16)) + '" style="width:100%">',
          actions: [
            { label: 'Hủy', cls: '' },
            {
              label: 'Lưu ngày thi',
              cls: 'pri',
              onClick: function (close, root) {
                var val = root.querySelector('#inp-exam-date').value;
                if (val) {
                  STORE.setExamDate(val);
                  close();
                  render(container, ctx);
                }
              }
            }
          ]
        });
      };
    }

    return function () {};
  }

  window.VIEWS.home = { render: render };
})();
