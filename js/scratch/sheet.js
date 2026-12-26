/* ===== Bảng nháp đa năng: dock phải (iPad ngang) / đáy (điện thoại & iPad dọc) + tab công cụ ===== */
(function () {
  var STORAGE_KEY = 'co2011_c_nhap_v1';
  var MAX_CHARS = 1500000; // ~3MB UTF-16 limit

  var db = loadDb();
  var saveTimer = null;

  function defaultDb() {
    return {
      v: 1,
      prefs: {
        tabByPhan: {},
        paper: 'dot',
        splitPct: 46,
        sheetVh: 60
      },
      items: {}
    };
  }

  function loadDb() {
    try {
      var raw = localStorage.getItem(STORAGE_KEY);
      if (!raw) return defaultDb();
      var parsed = JSON.parse(raw);
      if (!parsed || typeof parsed !== 'object') return defaultDb();
      parsed.prefs = Object.assign(defaultDb().prefs, parsed.prefs || {});
      parsed.items = parsed.items && typeof parsed.items === 'object' ? parsed.items : {};
      return parsed;
    } catch (e) {
      return defaultDb();
    }
  }

  function enforceLimit(activeQid) {
    var json = JSON.stringify(db);
    if (json.length <= MAX_CHARS) return json;
    var keys = Object.keys(db.items).filter(function (k) { return k !== activeQid; });
    keys.sort(function (a, b) {
      return (db.items[a].ts || 0) - (db.items[b].ts || 0);
    });
    for (var i = 0; i < keys.length && json.length > MAX_CHARS; i++) {
      delete db.items[keys[i]];
      json = JSON.stringify(db);
    }
    return json;
  }

  function flushSave(activeQid) {
    clearTimeout(saveTimer);
    saveTimer = null;
    if (window.LUU && activeQid && db.items[activeQid]) LUU.nhap(activeQid, db.items[activeQid]);
    try {
      var json = enforceLimit(activeQid);
      localStorage.setItem(STORAGE_KEY, json);
    } catch (e) {
      // QuotaExceeded fallback: evict oldest items and retry
      var keys = Object.keys(db.items).filter(function (k) { return k !== activeQid; });
      keys.sort(function (a, b) { return (db.items[a].ts || 0) - (db.items[b].ts || 0); });
      while (keys.length) {
        delete db.items[keys.shift()];
        try {
          localStorage.setItem(STORAGE_KEY, JSON.stringify(db));
          return;
        } catch (err) {}
      }
    }
  }

  function scheduleSave(activeQid) {
    clearTimeout(saveTimer);
    saveTimer = setTimeout(function () {
      flushSave(activeQid);
    }, 800);
  }

  function ensureItem(qid) {
    if (!db.items[qid]) {
      db.items[qid] = { ts: Date.now(), ink: { paper: db.prefs.paper || 'dot', strokes: [] }, tools: {} };
    }
    db.items[qid].ts = Date.now();
    if (!db.items[qid].tools) db.items[qid].tools = {};
    return db.items[qid];
  }

  // Create DOM elements
  var fab = document.createElement('button');
  fab.type = 'button';
  fab.className = 'scratch-fab';
  fab.id = 'scratch-fab';
  fab.setAttribute('aria-label', 'Mở giấy nháp');
  fab.innerHTML = '✎ Nháp';
  fab.hidden = true;

  var sheet = document.createElement('section');
  sheet.className = 'scratch-sheet';
  sheet.id = 'scratch-sheet';
  sheet.setAttribute('aria-label', 'Bảng nháp');
  sheet.setAttribute('data-skin', 'card');
  sheet.innerHTML =
    '<div class="scratch-handle" id="scratch-handle" title="Kéo để đổi chiều cao hoặc vuốt xuống để cất"></div>' +
    '<div class="scratch-splitter" id="scratch-splitter" title="Kéo để chỉnh độ rộng bảng nháp"></div>' +
    '<div class="scratch-head">' +
    '<div class="scratch-tabs" id="scratch-tabs" role="tablist"></div>' +
    '<div class="scratch-actions">' +
    '<button type="button" class="scratch-ico-btn" id="scratch-pin-btn" title="Ghim đề lên giấy nháp" aria-pressed="false">📌</button>' +
    '<button type="button" class="scratch-ico-btn" id="scratch-clear-btn" title="Xóa nháp câu này">🗑</button>' +
    '<button type="button" class="scratch-ico-btn scratch-de-btn" id="scratch-de-btn" hidden>Ẩn hình</button>' +
    '<button type="button" class="scratch-ico-btn" id="scratch-full-btn" title="Toàn màn hình" aria-pressed="false">⛶</button>' +
    '<button type="button" class="scratch-ico-btn" id="scratch-close-btn" title="Cất bảng nháp">▾</button>' +
    '</div>' +
    '</div>' +
    '<div class="scratch-body" id="scratch-body">' +
    '<div class="scratch-pin-card" id="scratch-pin-card" hidden>' +
    '<div class="scratch-pin-head" id="scratch-pin-head">' +
    '<span>📌 Đề bài đang làm</span>' +
    '<button type="button" class="scratch-pin-close" id="scratch-pin-close" aria-label="Bỏ ghim đề">✕</button>' +
    '</div>' +
    '<div class="scratch-pin-body" id="scratch-pin-body"></div>' +
    '</div>' +
    '<div class="scratch-pane" id="scratch-ink-pane"></div>' +
    '<div class="scratch-pane scratch-tool-host" id="scratch-tool-pane" hidden></div>' +
    '</div>';

  document.body.appendChild(sheet);
  document.body.appendChild(fab);

  var tabsEl = sheet.querySelector('#scratch-tabs');
  var bodyEl = sheet.querySelector('#scratch-body');
  var inkPane = sheet.querySelector('#scratch-ink-pane');
  var toolPane = sheet.querySelector('#scratch-tool-pane');
  var pinBtn = sheet.querySelector('#scratch-pin-btn');
  var pinCard = sheet.querySelector('#scratch-pin-card');
  var pinHead = sheet.querySelector('#scratch-pin-head');
  var pinBody = sheet.querySelector('#scratch-pin-body');
  var pinClose = sheet.querySelector('#scratch-pin-close');
  var clearBtn = sheet.querySelector('#scratch-clear-btn');
  var fullBtn = sheet.querySelector('#scratch-full-btn');
  var deBtn = sheet.querySelector('#scratch-de-btn'), deCua = '', deHinh = null;
  var closeBtn = sheet.querySelector('#scratch-close-btn');
  var handleEl = sheet.querySelector('#scratch-handle');
  var splitterEl = sheet.querySelector('#scratch-splitter');

  var currentCtx = null;
  var wantOpen = false;
  var isOpen = false;
  var isFull = false;
  var activeTab = 'ink';
  var inkInstance = null;
  var activeToolHandle = null;
  var clearArmed = false;
  var clearTimer = null;

  function syncSkin() {
    var app = document.getElementById('app');
    if (app) {
      sheet.setAttribute('data-skin', app.getAttribute('data-skin') || 'card');
    }
  }

  var appEl = document.getElementById('app');
  if (appEl && window.MutationObserver) {
    new MutationObserver(syncSkin).observe(appEl, { attributes: true, attributeFilter: ['data-skin'] });
  }

  function applySizeVars() {
    var w = Math.max(28, Math.min(72, db.prefs.splitPct || 46));
    var h = Math.max(35, Math.min(90, db.prefs.sheetVh || 60));
    document.documentElement.style.setProperty('--scratch-w', w + 'vw');
    document.documentElement.style.setProperty('--scratch-h', Math.round(innerHeight * h / 100) + 'px');
  }
  applySizeVars();
  function vuaDe() { // hạ giấy xuống vừa đủ để đáp án cuối không bị thanh nút đè
    applySizeVars();
    if (!isOpen || isFull || innerWidth >= 1000) return;
    var c = document.querySelectorAll('#app .choice-btn, #app .op3'), bar = document.querySelector('.run-bar');
    if (!c.length) return;
    var lu = document.querySelector('#app .run:not(.is-xong):not(.is-mau):not(.is-dien) .q-grid'), de = lu && lu.querySelector('.q-de'), hh = lu && lu.querySelector('.q-hinh');
    if (lu) lu.classList.toggle('chon-phai', innerWidth >= 700 && de.offsetHeight > Math.max(220, hh ? hh.offsetHeight : 0)); // đề dài: đáp án sang cột phải cho khỏi phải cuộn
    var hi = document.querySelector('#app .q-hinh'), hb = hi && hi.offsetHeight ? hi.getBoundingClientRect().bottom : 0;
    var kh = document.querySelector('#app > .run'), day = Math.max(hb, c[c.length - 1].getBoundingClientRect().bottom) + (kh ? kh.scrollTop : 0) + (bar ? bar.offsetHeight : 0) + 12;
    var h = Math.max(innerHeight * 0.42, Math.min(innerHeight - day, innerHeight * Math.max(35, Math.min(90, db.prefs.sheetVh || 60)) / 100));
    document.documentElement.style.setProperty('--scratch-h', Math.round(h) + 'px');
  }
  var xoayT = 0, rong = innerWidth;
  function sauXoay() { // Safari trên iPad: xoay xong vùng chạm của thanh cố định còn nằm chỗ cũ, cuộn nhích 1px là nó tính lại
    if (innerWidth === rong) return;
    rong = innerWidth; clearTimeout(xoayT);
    xoayT = setTimeout(function () { vuaDe(); updateLayoutOffsets(); var y = scrollY; if (innerWidth >= 1000) { scrollTo(0, y + 1); requestAnimationFrame(function () { scrollTo(0, y); }); } if (inkInstance && isOpen) inkInstance.resize(); }, 320);
  }

  function updateLayoutOffsets() {
    var topbar = document.getElementById('topbar');
    var tbBottom = topbar ? Math.max(0, Math.round(topbar.getBoundingClientRect().bottom)) : 0;
    var timerStick = document.querySelector('#app .timer-stick');
    var tsBottom = 0;
    if (timerStick && timerStick.offsetParent !== null) {
      tsBottom = Math.max(0, Math.round(timerStick.getBoundingClientRect().bottom));
    }
    var dockTop = Math.max(tbBottom, tsBottom); // thanh giờ luôn nhìn thấy
    var safeTop = Math.max(tbBottom, tsBottom);
    document.documentElement.style.setProperty('--scratch-top', dockTop + 'px');
    document.documentElement.style.setProperty('--scratch-safe-top', safeTop + 'px');
    document.documentElement.style.setProperty('--scratch-full-top', safeTop + 'px');
  }

  window.addEventListener('resize', function () {
    updateLayoutOffsets(); vuaDe(); sauXoay();
    if (inkInstance && isOpen && activeTab === 'ink') {
      requestAnimationFrame(function () { inkInstance && inkInstance.resize(); });
    }
  });
  window.addEventListener('scroll', function () {
    if (isOpen) updateLayoutOffsets();
  }, { passive: true });

  window.addEventListener('beforeunload', function () {
    flushSave(currentCtx && currentCtx.qid);
  });
  document.addEventListener('visibilitychange', function () {
    if (document.hidden) flushSave(currentCtx && currentCtx.qid);
  });

  function getMatchingTools(phan) {
    var list = Array.isArray(window.SCRATCH_TOOLS) ? window.SCRATCH_TOOLS : [];
    return list.filter(function (tool) {
      if (!tool || !tool.id || typeof tool.mount !== 'function') return false;
      var p = tool.phan;
      if (!Array.isArray(p)) return true;
      return p.indexOf('*') >= 0 || (phan && p.indexOf(phan) >= 0);
    });
  }

  function destroyActiveTool() {
    if (activeToolHandle && typeof activeToolHandle.destroy === 'function') {
      try { activeToolHandle.destroy(); } catch (e) {}
    }
    activeToolHandle = null;
    toolPane.innerHTML = '';
  }

  function destroyInk() {
    if (inkInstance && typeof inkInstance.destroy === 'function') {
      try { inkInstance.destroy(); } catch (e) {}
    }
    inkInstance = null;
    inkPane.innerHTML = '';
  }

  function renderTabs(tools) {
    var tabs = [{ id: 'ink', name: 'Viết', icon: '✍️' }].concat(tools.map(function (t) {
      return { id: t.id, name: t.name || t.id, icon: t.icon || '⚙️' };
    }));
    tabsEl.innerHTML = tabs.map(function (tb) {
      var on = tb.id === activeTab;
      return '<button type="button" class="scratch-tab' + (on ? ' is-active' : '') + '" role="tab" aria-selected="' + on + '" data-scratch-tab="' + tb.id + '">' +
        '<span>' + tb.icon + '</span><span>' + tb.name + '</span></button>';
    }).join('');

    tabsEl.querySelectorAll('[data-scratch-tab]').forEach(function (btn) {
      btn.onclick = function () {
        var nextId = btn.getAttribute('data-scratch-tab');
        if (nextId === activeTab) return;
        selectTab(nextId, true);
      };
    });
  }

  function mountInk() {
    if (!currentCtx || !window.SCRATCH_INK) return;
    var qid = currentCtx.qid;
    var item = ensureItem(qid);
    if (!inkInstance) {
      inkInstance = window.SCRATCH_INK.create(inkPane, {
        state: item.ink,
        // chưa chọn bao giờ: máy cảm ứng cỡ máy tính bảng thì bật, điện thoại thì tắt (không có bút)
        chiBut: db.prefs.chiBut != null ? db.prefs.chiBut : (navigator.maxTouchPoints > 0 || 'ontouchstart' in window) && Math.min(screen.width, screen.height) >= 700,
        onChiBut: function (v) { db.prefs.chiBut = v; scheduleSave(currentCtx && currentCtx.qid); },
        onChange: function (inkState) {
          if (!currentCtx || currentCtx.qid !== qid) return;
          var target = ensureItem(qid);
          target.ink = inkState;
          if (inkState && inkState.paper) db.prefs.paper = inkState.paper;
          scheduleSave(qid);
        }
      });
    } else {
      inkInstance.loadState(item.ink);
    }
    requestAnimationFrame(function () {
      if (inkInstance) inkInstance.resize();
    });
  }

  function mountTool(tool) {
    destroyActiveTool();
    if (!currentCtx || !tool) return;
    var qid = currentCtx.qid;
    var item = ensureItem(qid);
    var savedState = item.tools[tool.id] != null ? item.tools[tool.id] : null;
    var mountEl = document.createElement('div');
    mountEl.style.width = '100%';
    mountEl.style.minHeight = '260px';
    toolPane.appendChild(mountEl);
    try {
      activeToolHandle = tool.mount(mountEl, {
        qid: currentCtx.qid,
        topicId: currentCtx.topicId || '',
        phan: currentCtx.phan || '',
        text: currentCtx.text || '',
        state: savedState,
        save: function (st) {
          if (!currentCtx || currentCtx.qid !== qid) return;
          var it = ensureItem(qid);
          it.tools[tool.id] = st;
          scheduleSave(qid);
        }
      }) || null;
    } catch (e) {
      toolPane.innerHTML = '<div class="muted" style="padding:12px">Không khởi chạy được công cụ này.</div>';
    }
  }

  function selectTab(tabId, remember) {
    var tools = currentCtx ? getMatchingTools(currentCtx.phan) : [];
    var matchedTool = tools.find(function (t) { return t.id === tabId; });
    if (tabId !== 'ink' && !matchedTool) tabId = 'ink';

    activeTab = tabId;
    if (remember && currentCtx && currentCtx.phan) {
      db.prefs.tabByPhan[currentCtx.phan] = tabId;
      scheduleSave(currentCtx.qid);
    }

    renderTabs(tools);

    if (tabId === 'ink') {
      destroyActiveTool();
      toolPane.hidden = true;
      inkPane.hidden = false;
      mountInk();
    } else {
      inkPane.hidden = true;
      toolPane.hidden = false;
      mountTool(matchedTool);
    }
  }

  // các nút A-D thật đang hiện trên trang (của câu hiện tại)
  function realChoiceBtns() {
    var qid = (currentCtx && currentCtx.qid) || '';
    if (qid) {
      var byQid = document.querySelector('.choice-list[data-qid="' + qid.replace(/"/g, '\\"') + '"]');
      if (byQid) return byQid.querySelectorAll('.choice-btn');
    }
    var m = /:bt:(\d+)$/.exec(qid);
    if (m) return document.querySelectorAll('.choice-btn[data-bt="' + m[1] + '"]');
    var list = document.querySelector('.choice-list');
    return list ? list.querySelectorAll('.choice-btn') : [];
  }

  var pinSel = '';
  // sơ đồ, bảng của đề: chép y hình đang có ở câu hỏi (chỉ phần đề đã cho, không lộ lời giải)
  function pinHinh() {
    var h = document.querySelector('#app .q-hinh');
    if (!h || h.hidden || h.querySelector('.vz-rong')) return null;
    var d = h.cloneNode(true), lg = d.querySelector('.lg');
    if (lg) lg.remove();
    if (!d.querySelector('svg, table, .vz-panel')) return null;
    d.className = 'pin-hinh'; d.removeAttribute('style');
    return d;
  }
  // in hình của đề xuống giấy, nút Ẩn hình / Hiện hình như bên DSA
  function inHinh() {
    var q = (currentCtx && currentCtx.qid) || '';
    if (q !== deCua || !document.querySelector('#app .is-xong')) { deCua = q; deHinh = q ? pinHinh() : null; } // trả lời rồi thì giữ hình lúc ra đề, không chép hình lời giải
    veHinh();
  }
  function veHinh() {
    deBtn.hidden = !deHinh || activeTab !== 'ink';
    deBtn.textContent = db.prefs.anHinh ? 'Hiện hình' : 'Ẩn hình';
    pinCard.classList.toggle('ben-phai', !!deHinh && !db.prefs.anHinh);
    document.body.classList.toggle('in-hinh', !!deHinh && !db.prefs.anHinh && activeTab === 'ink');
    if (inkInstance) inkInstance.setDe(deHinh && !db.prefs.anHinh ? deHinh.cloneNode(true) : null);
  }
  deBtn.onclick = function () { db.prefs.anHinh = !db.prefs.anHinh; veHinh(); if (!pinCard.hidden) renderPinCardContent(); scheduleSave(currentCtx && currentCtx.qid); };
  function pinChoicesHTML() {
    var out = '';
    Array.prototype.forEach.call(realChoiceBtns(), function (b) {
      var k = b.querySelector('b');
      var v = b.querySelector('span');
      if (!k || !v) return;
      var opt = b.getAttribute('data-opt') || k.textContent.trim();
      var done = b.classList.contains('is-correct') || b.classList.contains('is-wrong');
      out += '<button type="button" class="pin-choice' + (b.classList.contains('is-picked') ? ' is-sel' : '') + '" data-pin-opt="' + opt + '"' + (done ? ' disabled' : '') + '><b>' + k.innerHTML + '</b><span>' + v.innerHTML + '</span></button>';
    });
    return out ? '<div class="pin-choices">' + out + '</div><div class="pin-commit" hidden><button type="button" class="pin-commit-btn" data-pin-commit>Chốt đáp án</button></div>' : '';
  }

  function pinPick(opt) {
    pinSel = opt;
    pinBody.querySelectorAll('.pin-choice').forEach(function (b) {
      b.classList.toggle('is-sel', b.getAttribute('data-pin-opt') === opt);
    });
    var cm = pinBody.querySelector('.pin-commit');
    if (!cm) return;
    var real = null;
    Array.prototype.forEach.call(realChoiceBtns(), function (b) { if (b.getAttribute('data-opt') === opt) real = b; });
    if (real) real.click(); // ngoài trang cũng chọn theo
    if (!window.PLAY || !PLAY.commit) { cm.hidden = true; return; } // thi thử: chỉ chọn, nộp mới chấm
    cm.hidden = false;
    cm.querySelector('button').textContent = 'Chốt đáp án ' + opt;
  }

  pinBody.addEventListener('click', function (e) {
    var c = e.target.closest && e.target.closest('[data-pin-opt]');
    if (c && !c.disabled) { pinPick(c.getAttribute('data-pin-opt')); return; }
    var k = e.target.closest && e.target.closest('[data-pin-commit]');
    if (k && pinSel) {
      var c2 = pinSel;
      pinSel = '';
      if (window.PLAY && PLAY.commit) PLAY.commit(c2);
    }
  });

  function renderPinCardContent() {
    if (!currentCtx) {
      pinBody.innerHTML = '';
      return;
    }
    pinSel = '';
    var txt = currentCtx.text || '';
    var head = (window.RENDER && typeof window.RENDER.para === 'function') ? window.RENDER.para(txt) : '';
    if (!head) pinBody.textContent = txt;
    else {
      pinBody.innerHTML = head + pinChoicesHTML();
      var hi = deHinh && !db.prefs.anHinh ? null : pinHinh(); pinCard.classList.toggle('co-hinh', !!hi);
      if (hi) pinBody.insertBefore(hi, pinBody.querySelector('.pin-choices'));
    }
  }

  function setPinVisible(show) {
    if (show) {
      renderPinCardContent();
      var bar = inkPane && !inkPane.hidden ? inkPane.querySelector('.ink-bar') : null;
      var minTop = bar ? Math.max(10, Math.round(bar.offsetHeight + 8)) : 10;
      if (!pinCard.style.top || parseFloat(pinCard.style.top) < minTop) {
        pinCard.style.top = minTop + 'px';
      }
    }
    pinCard.hidden = !show;
    pinBtn.classList.toggle('is-active', show);
    pinBtn.setAttribute('aria-pressed', String(show));
  }

  function setFullscreen(full) {
    isFull = !!full;
    sheet.classList.toggle('is-full', isFull);
    document.body.classList.toggle('scratch-full', isFull && isOpen);
    fullBtn.classList.toggle('is-active', isFull);
    fullBtn.setAttribute('aria-pressed', String(isFull));
    updateLayoutOffsets();
    setPinVisible(isFull && isOpen); // toàn màn hình thì đề luôn nổi trên giấy
    if (inkInstance && isOpen && activeTab === 'ink') {
      setTimeout(function () { inkInstance && inkInstance.resize(); }, 240);
      requestAnimationFrame(function () { inkInstance && inkInstance.resize(); });
    }
  }

  function showSheet(openNow) {
    isOpen = !!openNow;
    syncSkin();
    updateLayoutOffsets();
    sheet.classList.toggle('is-open', isOpen);
    document.body.classList.toggle('scratch-open', isOpen);
    document.body.classList.toggle('scratch-full', isOpen && isFull);
    fab.hidden = !currentCtx || isOpen;
    if (isFull && currentCtx) setPinVisible(isOpen);
    requestAnimationFrame(vuaDe);
    setTimeout(vuaDe, 280);
    inHinh();
    if (isOpen && activeTab === 'ink') {
      if (!inkInstance) mountInk();
      requestAnimationFrame(function () { inkInstance && inkInstance.resize(); });
      setTimeout(function () { inkInstance && inkInstance.resize(); }, 240);
    }
  }

  // Controls
  fab.onclick = function () {
    if (!currentCtx) return;
    wantOpen = true;
    showSheet(true);
  };

  closeBtn.onclick = function () {
    wantOpen = false;
    showSheet(false);
    flushSave(currentCtx && currentCtx.qid);
  };

  fullBtn.onclick = function () {
    setFullscreen(!isFull);
  };

  pinBtn.onclick = function () {
    setPinVisible(pinCard.hidden);
  };
  pinHead.addEventListener('dblclick', function () { pinCard.classList.toggle('is-min'); });
  pinClose.onclick = function () {
    setPinVisible(false);
  };

  clearBtn.onclick = function () {
    if (!currentCtx) return;
    if (!clearArmed) {
      clearArmed = true;
      clearBtn.classList.add('is-danger');
      clearBtn.textContent = 'Xóa?';
      clearTimeout(clearTimer);
      clearTimer = setTimeout(function () {
        clearArmed = false;
        clearBtn.classList.remove('is-danger');
        clearBtn.textContent = '🗑';
      }, 2200);
      return;
    }
    clearArmed = false;
    clearTimeout(clearTimer);
    clearBtn.classList.remove('is-danger');
    clearBtn.textContent = '🗑';

    var qid = currentCtx.qid;
    if (inkInstance) inkInstance.reset();
    if (activeToolHandle && typeof activeToolHandle.reset === 'function') {
      try { activeToolHandle.reset(); } catch (e) {}
    }
    delete db.items[qid];
    if (window.LUU) LUU.nhap(qid, { ts: Date.now(), ink: { strokes: [] }, tools: {} });
    flushSave(qid);
  };

  // Draggable Pin Card inside .scratch-body
  (function wirePinDrag() {
    var drag = null;
    pinHead.addEventListener('pointerdown', function (e) {
      if (e.target.closest('button')) return;
      e.preventDefault();
      var bRect = bodyEl.getBoundingClientRect();
      var cRect = pinCard.getBoundingClientRect();
      drag = {
        id: e.pointerId,
        sx: e.clientX,
        sy: e.clientY,
        left: cRect.left - bRect.left,
        top: cRect.top - bRect.top,
        maxL: Math.max(0, bRect.width - cRect.width),
        maxT: Math.max(0, bRect.height - cRect.height)
      };
      try { pinHead.setPointerCapture(e.pointerId); } catch (_) {}
    });
    pinHead.addEventListener('pointermove', function (e) {
      if (!drag || drag.id !== e.pointerId) return;
      var nl = Math.max(0, Math.min(drag.maxL, drag.left + (e.clientX - drag.sx)));
      var nt = Math.max(0, Math.min(drag.maxT, drag.top + (e.clientY - drag.sy)));
      pinCard.style.left = nl + 'px';
      pinCard.style.top = nt + 'px';
    });
    var endPin = function (e) {
      if (drag && drag.id === e.pointerId) drag = null;
    };
    pinHead.addEventListener('pointerup', endPin);
    pinHead.addEventListener('pointercancel', endPin);
  })();

  // Desktop left-edge splitter resize
  (function wireSplitter() {
    var drag = null;
    splitterEl.addEventListener('pointerdown', function (e) {
      e.preventDefault();
      drag = { id: e.pointerId };
      sheet.classList.add('is-dragging');
      try { splitterEl.setPointerCapture(e.pointerId); } catch (_) {}
    });
    splitterEl.addEventListener('pointermove', function (e) {
      if (!drag || drag.id !== e.pointerId) return;
      var vw = window.innerWidth || 1000;
      var pct = Math.max(28, Math.min(72, ((vw - e.clientX) / vw) * 100));
      db.prefs.splitPct = Math.round(pct * 10) / 10;
      applySizeVars();
      if (inkInstance && activeTab === 'ink') inkInstance.resize();
    });
    var endSplit = function (e) {
      if (!drag || drag.id !== e.pointerId) return;
      drag = null;
      sheet.classList.remove('is-dragging');
      scheduleSave(currentCtx && currentCtx.qid);
      if (inkInstance && activeTab === 'ink') inkInstance.resize();
    };
    splitterEl.addEventListener('pointerup', endSplit);
    splitterEl.addEventListener('pointercancel', endSplit);
  })();

  // Mobile / iPad portrait top-handle vertical resize & swipe down to close
  (function wireHandle() {
    var drag = null;
    handleEl.addEventListener('pointerdown', function (e) {
      e.preventDefault();
      drag = {
        id: e.pointerId,
        sy: e.clientY,
        sh: sheet.getBoundingClientRect().height,
        t0: performance.now()
      };
      sheet.classList.add('is-dragging');
      try { handleEl.setPointerCapture(e.pointerId); } catch (_) {}
    });
    handleEl.addEventListener('pointermove', function (e) {
      if (!drag || drag.id !== e.pointerId) return;
      var vh = window.innerHeight || 800;
      var nextPx = Math.max(120, Math.min(vh * 0.9, drag.sh + (drag.sy - e.clientY)));
      var pct = Math.round((nextPx / vh) * 1000) / 10;
      db.prefs.sheetVh = pct;
      document.documentElement.style.setProperty('--scratch-h', Math.round(nextPx) + 'px');
      if (inkInstance && activeTab === 'ink') inkInstance.resize();
    });
    var endHandle = function (e) {
      if (!drag || drag.id !== e.pointerId) return;
      var dy = e.clientY - drag.sy;
      var dt = performance.now() - drag.t0;
      drag = null;
      sheet.classList.remove('is-dragging');
      if ((dy > 90 && dt < 320) || db.prefs.sheetVh < 26) {
        db.prefs.sheetVh = Math.max(45, db.prefs.sheetVh);
        applySizeVars();
        wantOpen = false;
        showSheet(false);
        return;
      }
      db.prefs.sheetVh = Math.max(35, Math.min(90, db.prefs.sheetVh));
      applySizeVars();
      scheduleSave(currentCtx && currentCtx.qid);
      if (inkInstance && activeTab === 'ink') inkInstance.resize();
    };
    handleEl.addEventListener('pointerup', endHandle);
    handleEl.addEventListener('pointercancel', endHandle);
  })();

  function attach(ctx) {
    // chạm vào đề gọi attach lại cùng câu: không dựng lại giấy (dựng lại làm mất nét vừa viết và đổi DOM giữa lúc chạm)
    if (ctx && ctx.qid && currentCtx && String(ctx.qid) === currentCtx.qid) {
      if (ctx.text) currentCtx.text = ctx.text;
      return;
    }
    if (currentCtx) flushSave(currentCtx.qid);
    destroyActiveTool();

    if (!ctx || !ctx.qid) {
      currentCtx = null;
      destroyInk();
      setPinVisible(false);
      showSheet(false);
      fab.hidden = true;
      return;
    }

    currentCtx = {
      qid: String(ctx.qid),
      topicId: ctx.topicId || '',
      phan: ctx.phan || '',
      text: ctx.text || '',
      isMock: !!ctx.isMock
    };

    ensureItem(currentCtx.qid);
    syncSkin();
    updateLayoutOffsets();

    setTimeout(function () { inHinh(); vuaDe(); if (!pinCard.hidden) renderPinCardContent(); }, 80); // hình dựng sau đề một nhịp
    if (!pinCard.hidden) renderPinCardContent();
    else if (isFull && wantOpen) setPinVisible(true);

    var preferredTab = (currentCtx.phan && db.prefs.tabByPhan[currentCtx.phan]) || 'ink';
    selectTab(preferredTab, false);
    showSheet(wantOpen);
  }

  function open(ctx) {
    if (ctx && ctx.qid) attach(ctx);
    if (!currentCtx) return;
    wantOpen = true;
    showSheet(true);
  }

  function close() {
    wantOpen = false;
    showSheet(false);
    flushSave(currentCtx && currentCtx.qid);
  }

  function onAnswered() {
    // Cất bảng nháp để xem lời giải, nhưng giữ wantOpen để tự mở ở câu tiếp theo
    showSheet(false);
    flushSave(currentCtx && currentCtx.qid);
  }

  // gộp nét nháp trong kho với bản trên máy, trả về các tờ cần gửi lên
  function coNet(it) { return !!it && ((it.ink && it.ink.strokes && it.ink.strokes.length > 0) || (it.tools && Object.keys(it.tools).length > 0)); }
  function gop(xa) {
    var gui = {}, q0 = currentCtx && currentCtx.qid, veLai = false;
    Object.keys(xa).forEach(function (q) {
      var m = db.items[q];
      if (!coNet(m) || (coNet(xa[q]) && (xa[q].ts || 0) > (m.ts || 0))) { db.items[q] = xa[q]; if (q === q0) veLai = true; }
    });
    Object.keys(db.items).forEach(function (q) { if (coNet(db.items[q]) && JSON.stringify(xa[q]) !== JSON.stringify(db.items[q])) gui[q] = db.items[q]; });
    if (veLai && inkInstance) inkInstance.loadState(db.items[q0].ink);
    flushSave(null);
    return JSON.parse(JSON.stringify(gui));
  }

  window.SCRATCH = {
    open: open,
    close: close,
    attach: attach,
    onAnswered: onAnswered,
    gop: gop
  };
})();
