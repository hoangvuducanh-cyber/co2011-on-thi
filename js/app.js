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
    if (!clean || !/^[a-z0-9-]+$/i.test(clean)) return 'home';
    return clean;
  }

  function updateNavHighlight(route) {
    var isTopic = /^t\d{2}$/.test(route);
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

      if (/^t\d{2}$/.test(r)) {
        ctx.tid = r;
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
