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
      return 'Còn ' + Math.max(0, days) + ' ngày → hôm nay làm: Chỉ ôn dạng hay ra có đề thật, dọn Sổ lỗi (' + mistakeCount + ' câu), rà Tờ A4 rồi nghỉ sớm.';
    }
    if (days <= 6) {
      return 'Còn ' + days + ' ngày → hôm nay làm: Làm các dạng còn lung lay/chưa làm + 1 đề Thi thử 25 câu + dọn Sổ lỗi.';
    }
    return 'Còn ' + days + ' ngày → hôm nay làm: Học dạng mới theo thứ tự, luyện trộn dạng mỗi tối, xen 2 lần Thi thử.';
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

    var html =
      '<div class="hero-home">' +
      '<div class="panel countdown-box">' +
      '<div>' +
      '<div class="badge real">Cuối kỳ CO2011 · 25 câu · 80 phút</div>' +
      '<div class="countdown-num" style="margin-top:8px">' + RENDER.esc(cdLabel) + '</div>' +
      '<div class="muted">Ngày thi: <b>' + RENDER.esc(cd.target.toLocaleString('vi-VN', { dateStyle: 'medium', timeStyle: 'short' })) + '</b></div>' +
      '</div>' +
      '<div class="panel-soft" style="font-size:14px;font-weight:700">' + RENDER.esc(dailyPlanText(cd.days, mistakes.length)) + '</div>' +
      '<div class="btn-row">' +
      '<button type="button" class="pill-btn" id="btn-edit-exam">Đổi ngày thi</button>' +
      '<a class="pill-btn" href="#a4">Tờ A4 tóm tắt</a>' +
      '<a class="pill-btn" href="#video">Kho Video</a>' +
      '</div>' +
      '</div>' +
      '<div class="panel" style="display:flex;flex-direction:column;justify-content:space-between;gap:12px">' +
      '<div>' +
      '<h2 class="section-title" style="margin-bottom:6px">Tiến độ ' + idx.length + ' dạng (' + availCount + ' dạng đã sẵn sàng)</h2>' +
      '<div class="btn-row">' +
      '<span class="badge ok">Vững: ' + counts.vung + '</span>' +
      '<span class="badge warn">Lung lay: ' + counts.lunglay + '</span>' +
      '<span class="badge">Chưa làm: ' + counts.chua + '</span>' +
      '</div>' +
      '<p class="muted" style="margin:8px 0 0">Vững = đúng 2 lần ở 2 ngày khác nhau và đúng giờ (≤ 3:12/câu). Ô có viền xanh là vững, vàng là lung lay.</p>' +
      '</div>' +
      '<div class="cta-grid">' +
      '<a class="cta-big pri" href="#thithu">Thi thử 25 câu · 80 phút<small>60% Hệ ĐL · 40% Automata</small></a>' +
      '<a class="cta-big" href="#luyen">Luyện tốc độ<small>Nhận dạng nhanh + bấm đáp án</small></a>' +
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

        html +=
          '<a class="' + cls + '" href="#' + RENDER.esc(item.id) + '">' +
          '<div class="tile-top"><span class="tile-num">#' + String(item.so).padStart(2, '0') + '</span>' + tagHtml + '</div>' +
          '<div class="tile-name">' + RENDER.esc(item.ten) + '</div>' +
          '</a>';
      });
      html += '</div>';
    });

    container.innerHTML = html;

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
