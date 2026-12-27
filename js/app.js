/* Định tuyến theo #, giao diện sáng tối, khởi động. */
(function () {
  var app = document.getElementById('app'), don = null, HE = window.matchMedia('(prefers-color-scheme: dark)');

  function mau() {
    var t = STORE.getState().theme || (HE.matches ? 'dark' : 'light');
    document.documentElement.setAttribute('data-theme', t);
    var m = document.querySelector('meta[name="theme-color"]'); if (m) m.content = t === 'dark' ? '#16261d' : '#fbfaf5';
  }
  if (HE.addEventListener) HE.addEventListener('change', mau);

  function duong(h) {
    h = String(h || '').replace(/^#/, '').trim();
    var m = /^(t\d{2})(?:\/(nghich|mau|dien|ai|moi|tat|(?:cau|xem)\/\w+))?/.exec(h) || /^(home|vt|vet|bay|ly|de|dang|them|luyen|solo|nho|thithu|a4|video|gio)(?:\/([\w\/]+))?$/.exec(h);
    return m ? { v: m[1], sub: m[2] || '', r: m[1] + (m[2] ? '/' + m[2] : '') } : { v: 'home', sub: '', r: 'home' };
  }

  function di() {
    var d = duong(location.hash);
    if (don) { try { don(); } catch (e) { console.error(e); } don = null; }
    document.body.classList.remove('is-run');
    document.getElementById('modal-root').innerHTML = '';
    if (window.SCRATCH) SCRATCH.attach(null);
    STORE.setSessionHot(d.r, {});
    var muc = /^t\d/.test(d.v) ? 'dang' : { thithu: 'de', luyen: 'de', solo: 'de', nho: 'vet', video: 'dang' }[d.v] || d.v;
    document.querySelectorAll('[data-nav]').forEach(function (a) { if (a.getAttribute('data-nav') === muc || (a.classList.contains('chi-dt') && /^(bay|ly|dang|a4|them|gio)$/.test(muc))) a.setAttribute('aria-current', 'page'); else a.removeAttribute('aria-current'); });
    var w = (/^t\d/.test(d.v) ? VIEWS.topic : VIEWS[d.v]) || VIEWS.home;
    don = w.render(app, { tid: d.v, sub: d.sub }) || null;
    if (!/^(ai|cau|mau|dien|moi|tat)/.test(d.sub)) window.scrollTo(0, 0);
    baoMoi(d.v);
    var n = document.querySelector('.nav [aria-current]:not(.chi-dt)'); if (n && n.parentNode.scrollWidth > n.parentNode.clientWidth) n.parentNode.scrollLeft = n.offsetLeft - n.parentNode.clientWidth / 2;
  }

  window.doiMau = document.getElementById('btn-theme').onclick = function () { STORE.setTheme(document.documentElement.getAttribute('data-theme') === 'dark' ? 'light' : 'dark'); mau(); };

  // nút nổi mở sổ tay: có mã câu thì tới câu đó, ở trong dạng thì tới bài giảng; kéo lên xuống nếu vướng
  (function () {
    var b = document.createElement('a'), y0 = null, t0, keo = false;
    b.className = 'nut-so'; b.target = '_blank'; b.rel = 'noopener'; b.draggable = false; b.setAttribute('aria-label', 'Mở sổ tay PDF');
    b.innerHTML = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 6.5C10 5 7 4.6 3.5 4.8v13.4c3.5-.2 6.5.2 8.5 1.8 2-1.6 5-2 8.5-1.8V4.8C17 4.6 14 5 12 6.5zM12 6.5V20"/></svg><small></small>';
    document.body.appendChild(b);
    function dat(y) { b.style.top = Math.max(70, Math.min(innerHeight - 150, y)) + 'px'; }
    function dich() { var c = document.querySelector('#app .q-nhan .is-so'), x = SOTAY.o[duong(location.hash).v]; b.href = c ? c.href : SOTAY.url + (x ? '#page=' + x[1] : ''); b.lastChild.textContent = c ? c.textContent.replace(/^Mã | ·.*/g, '') : x ? (/^\d/.test(x[0]) ? 'D.' : '') + x[0] : 'Sổ tay'; }
    var luu = STORE.getState().on.soY; if (luu) dat(luu * innerHeight);
    addEventListener('resize', function () { if (b.style.top) dat(parseFloat(b.style.top)); });
    b.onpointerdown = function (e) { dich(); y0 = e.clientY; t0 = b.getBoundingClientRect().top; keo = false; try { b.setPointerCapture(e.pointerId); } catch (_) {} };
    b.onpointermove = function (e) { if (y0 === null) return; if (Math.abs(e.clientY - y0) > 8) keo = true; if (keo) dat(t0 + e.clientY - y0); };
    b.onpointerup = b.onpointercancel = function () { y0 = null; if (keo) { STORE.getState().on.soY = parseFloat(b.style.top) / innerHeight; STORE.save(); } };
    b.onclick = function (e) { if (keo) { e.preventDefault(); keo = false; } else dich(); };
    new MutationObserver(dich).observe(app, { childList: true, subtree: true }); dich();
  })();

  // dải "Mới thêm": hiện ở đầu các trang chính cho tới khi bấm tắt
  var MOI = '2712b', dai = document.getElementById('moi');
  function baoMoi(v) {
    dai.hidden = STORE.getState().on.moi === MOI || !/^(home|vet|bay|ly|de|dang|a4)$/.test(v || '');
    if (dai.hidden) return;
    dai.innerHTML = '<div class="moi-dau"><b>Mới thêm</b><button type="button" class="ib" aria-label="Tắt dải này">✕</button></div>' + [['#gio', '1 tiếng cuối', 'dạng chưa học, dễ ra trước'], ['#a4', 'Tờ phao mới', 'một công thức chung, SHIFT SOLVE'], ['#vt', 'Võ Tiến', 'đã làm ' + VT.xong() + '/' + VT.q.length + ' câu']].map(function (z) { return '<a' + (/^http/.test(z[0]) ? ' target="_blank" rel="noopener"' : '') + ' href="' + z[0] + '"><b>' + z[1] + '</b><span>' + z[2] + '</span></a>'; }).join('');
    dai.querySelector('button').onclick = function () { STORE.getState().on.moi = MOI; STORE.save(); dai.hidden = true; };
  }

  var daChay = false;
  function batDau(hot) {
    if (daChay) return; daChay = true;
    if (hot && typeof hot === 'object' && Object.keys(hot).length) STORE.replaceFromHot(hot);
    mau();
    // iPad hay tự tải lại trang khi hết bộ nhớ: đang làm dở trong 30 phút thì vào lại đúng chỗ
    var s = STORE.getState().session || {};
    if (!location.hash && s.route && s.route !== 'home' && s.ts && Date.now() - s.ts < 18e5) history.replaceState(null, '', '#' + s.route);
    di();
  }
  window.addEventListener('hashchange', di);

  var hot = window.claude && window.claude.hot;
  if (hot && typeof hot.snapshot === 'function') hot.snapshot(function () { var s = STORE.getState().session || {}; return { route: duong(location.hash).r, session: s, hotData: {} }; });
  if (hot && typeof hot.ready === 'function') { hot.ready(batDau); setTimeout(function () { batDau({}); }, 4000); } else batDau((hot && hot.data) || {});
})();

// báo lỗi ngay trên màn hình để biết chỗ nào hỏng (không cần mở console, tiện trên iPad)
(function () {
  function show(msg) {
    if (/ResizeObserver loop/.test(msg)) return; // trình duyệt nhắc vặt, không phải hỏng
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
  window.addEventListener('unhandledrejection', function (e) {
    var r = e.reason || {}, m = String(r.message || r);
    // video bị dừng lúc đang tải (đổi đoạn, đổi trang) hoặc máy chưa cho tự phát: chuyện thường, không phải hỏng
    if (/^(AbortError|NotAllowedError)$/.test(r.name || '') || /abort|interrupted by|play\(\)/i.test(m)) { e.preventDefault(); return; }
    show('Promise: ' + m);
  });
})();

// iPad: Safari đôi khi nuốt sự kiện click của nút (khi trang đang có thứ chạy như thanh thời gian).
// Chạm/bút nhấc lên đúng chỗ thì tự bấm nút luôn, rồi bỏ qua click thật đến sau để không bấm 2 lần.
(function () {
  var down = null;
  var lastFire = { el: null, ts: 0 };
  var NUT = 'button, a[href^="#"]';
  document.addEventListener('pointerdown', function (e) {
    lastFire = { el: null, ts: 0 }; // lần chạm mới: click sau đây là của nó, không phải click thừa của lần trước
    if (e.pointerType === 'mouse') { down = null; return; }
    var b = e.target.closest && e.target.closest(NUT);
    if (!b || b.closest('.ink-stage, canvas')) { down = null; return; }
    down = { el: b, x: e.clientX, y: e.clientY, t: performance.now(), id: e.pointerId };
  }, true);
  document.addEventListener('pointercancel', function () { down = null; }, true);
  document.addEventListener('pointerup', function (e) {
    var d = down; down = null;
    if (!d || e.pointerId !== d.id || d.el.disabled) return;
    var b = e.target.closest && e.target.closest(NUT);
    if (b !== d.el || Math.hypot(e.clientX - d.x, e.clientY - d.y) > 12 || performance.now() - d.t > 800) return;
    lastFire = { el: b, ts: performance.now(), x: e.clientX, y: e.clientY };
    b.click();
  }, true);
  document.addEventListener('click', function (e) {
    if (!e.isTrusted) return;
    // mỗi lần chạm mới đã xóa lastFire, nên click thật nào tới lúc này cũng là click thừa của cú chạm vừa xử lý
    // (kể cả khi nó rơi trúng bảng nổi vừa mở ra ngay dưới ngón tay)
    if (lastFire.el && performance.now() - lastFire.ts < 900) {
      e.stopImmediatePropagation();
      e.preventDefault();
    }
  }, true);
})();
