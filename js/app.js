(function () {
  var appEl = document.getElementById('app');
  var currentCleanup = null;
  var activeRenderToken = 0;

  function applyTheme(theme) {
    var root = document.documentElement;
    if (theme === 'dark' || theme === 'light') {
      root.setAttribute('data-theme', theme);
    } else {
      root.removeAttribute('data-theme');
    }
    var btn = document.getElementById('btn-theme');
    if (btn) {
      btn.textContent = theme === 'dark' ? 'Tối' : (theme === 'light' ? 'Sáng' : 'Sáng/Tối');
    }
  }

  function parseRoute(hashStr) {
    var clean = String(hashStr || location.hash || '').replace(/^#/, '').trim();
    if (!clean) return 'home';
    var tm = /^(t\d{2})(?:\/(q\/\d+|ket-qua))?$/i.exec(clean);
    if (tm) {
      return tm[1].toLowerCase() + (tm[2] ? '/' + tm[2].toLowerCase() : '');
    }
    if (/^[a-z0-9-]+$/i.test(clean)) return clean.toLowerCase();
    return 'home';
  }

  function updateNavHighlight(route) {
    var isTopic = /^t\d{2}(\/|$)/.test(route);
    var navKey = isTopic ? 'topic' : route;
    var lastTopic = STORE.getState().lastTopic || 't07';

    ['nav-topic-d', 'nav-topic-m'].forEach(function (id) {
      var a = document.getElementById(id);
      if (a) a.setAttribute('href', '#' + lastTopic);
    });

    document.querySelectorAll('[data-nav]').forEach(function (a) {
      var k = a.getAttribute('data-nav');
      if (k === navKey) a.setAttribute('aria-current', 'page');
      else a.removeAttribute('aria-current');
    });
  }

  function navigate(route, hotData) {
    activeRenderToken += 1;
    var myToken = activeRenderToken;
    if (currentCleanup) {
      try { currentCleanup(); } catch (e) {}
      currentCleanup = null;
    }
    if (window.SCRATCH && typeof window.SCRATCH.attach === 'function') {
      try { window.SCRATCH.attach(null); } catch (e) {}
    }

    var r = parseRoute(route);
    updateNavHighlight(r);

    RENDER.loadIndex().then(function (index) {
      if (myToken !== activeRenderToken) return;
      var availableIds = {};
      index.forEach(function (item) {
        if (item.co_file !== false) availableIds[item.id] = true;
      });

      var ctx = {
        route: r,
        index: index,
        availableIds: availableIds,
        hotData: hotData || null,
        isCancelled: function () { return myToken !== activeRenderToken; }
      };

      var tm = /^(t\d{2})(?:\/(.*))?$/.exec(r);
      if (tm) {
        ctx.tid = tm[1];
        ctx.subRoute = tm[2] || '';
        currentCleanup = VIEWS.topic.render(appEl, ctx);
      } else if (VIEWS[r] && typeof VIEWS[r].render === 'function') {
        currentCleanup = VIEWS[r].render(appEl, ctx);
      } else {
        currentCleanup = VIEWS.home.render(appEl, ctx);
      }
    });
  }

  function wireThemeBtn() {
    var btn = document.getElementById('btn-theme');
    if (!btn) return;
    btn.onclick = function () {
      var cur = STORE.getState().theme;
      var sysDark = window.matchMedia && window.matchMedia('(prefers-color-scheme: dark)').matches;
      var next;
      if (!cur) next = sysDark ? 'light' : 'dark';
      else next = cur === 'dark' ? 'light' : 'dark';
      STORE.setTheme(next);
      applyTheme(next);
    };
  }

  function start(hotPayload) {
    if (hotPayload && typeof hotPayload === 'object' && Object.keys(hotPayload).length > 0) {
      STORE.replaceFromHot(hotPayload);
    }
    var st = STORE.getState();
    applyTheme(st.theme || '');
    wireThemeBtn();

    var initialHash = parseRoute(location.hash);
    var savedHot = st.session || {};
    var targetRoute = location.hash ? initialHash : (savedHot.route || 'home');
    if (!location.hash && targetRoute !== 'home') {
      history.replaceState(null, '', '#' + targetRoute);
    }
    var hotForRoute = (savedHot.route === targetRoute && savedHot.hotData) ? savedHot.hotData : null;
    navigate(targetRoute, hotForRoute);
  }

  window.addEventListener('hashchange', function () {
    navigate(parseRoute(location.hash), null);
  });

  if (window.claude && window.claude.hot && typeof window.claude.hot.snapshot === 'function') {
    window.claude.hot.snapshot(function () {
      var st = STORE.getState();
      return {
        route: parseRoute(location.hash),
        session: st.session || {},
        hotData: (st.session && st.session.hotData) || {}
      };
    });
  }

  if (window.claude && window.claude.hot && typeof window.claude.hot.ready === 'function') {
    window.claude.hot.ready(start);
  } else {
    start((window.claude && window.claude.hot && window.claude.hot.data) || {});
  }
})();

// báo lỗi ngay trên màn hình để biết chỗ nào hỏng (không cần mở console, tiện trên iPad)
(function () {
  function show(msg) {
    var b = document.getElementById('err-banner');
    if (!b) {
      b = document.createElement('div');
      b.id = 'err-banner';
      b.style.cssText = 'position:fixed;left:8px;right:8px;bottom:8px;z-index:9999;background:#e5484d;color:#fff;font:600 12px/1.4 monospace;padding:8px 36px 8px 10px;border-radius:12px;max-height:30vh;overflow:auto';
      b.onclick = function () { b.remove(); };
      document.body.appendChild(b);
    }
    b.textContent = '⚠ ' + String(msg).slice(0, 300) + '  (chạm để tắt)';
  }
  window.addEventListener('error', function (e) { show((e.message || 'lỗi') + ' @' + String(e.filename || '').split('/').pop() + ':' + (e.lineno || '')); });
  window.addEventListener('unhandledrejection', function (e) { show('Promise: ' + ((e.reason && e.reason.message) || e.reason)); });
})();

// iPad: Safari đôi khi nuốt sự kiện click của nút (khi trang đang có thứ chạy như thanh thời gian).
// Chạm/bút nhấc lên đúng chỗ thì tự bấm nút luôn, rồi bỏ qua click thật đến sau để không bấm 2 lần.
(function () {
  var down = null;
  var lastFire = { el: null, ts: 0 };
  document.addEventListener('pointerdown', function (e) {
    if (e.pointerType === 'mouse') { down = null; return; }
    var b = e.target.closest && e.target.closest('button');
    if (!b || b.closest('.ink-stage, canvas')) { down = null; return; }
    down = { el: b, x: e.clientX, y: e.clientY, t: performance.now(), id: e.pointerId };
  }, true);
  document.addEventListener('pointercancel', function () { down = null; }, true);
  document.addEventListener('pointerup', function (e) {
    var d = down; down = null;
    if (!d || e.pointerId !== d.id || d.el.disabled) return;
    var b = e.target.closest && e.target.closest('button');
    if (b !== d.el || Math.hypot(e.clientX - d.x, e.clientY - d.y) > 12 || performance.now() - d.t > 800) return;
    lastFire = { el: b, ts: performance.now(), x: e.clientX, y: e.clientY };
    b.click();
  }, true);
  document.addEventListener('click', function (e) {
    if (!e.isTrusted) return;
    var b = e.target.closest && e.target.closest('button');
    var sameBtn = b && b === lastFire.el;
    var removedAtSameSpot = !document.contains(lastFire.el) && Math.hypot((e.clientX || 0) - lastFire.x, (e.clientY || 0) - lastFire.y) <= 16;
    if ((sameBtn || removedAtSameSpot) && performance.now() - lastFire.ts < 900) {
      e.stopImmediatePropagation();
      e.preventDefault();
    }
  }, true);
})();
