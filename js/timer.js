(function () {
  function fmtSec(sec) {
    var abs = Math.abs(Math.round(sec));
    var m = Math.floor(abs / 60);
    var s = abs % 60;
    return m + ':' + String(s).padStart(2, '0');
  }

  function createRingTimer(container, limitSec, initialStartTs, opts) {
    opts = opts || {};
    var startTs = typeof initialStartTs === 'number' && initialStartTs > 0 ? initialStartTs : Date.now();
    var stopped = false;
    var stopElapsed = 0;
    var rafId = null;
    var ivId = null;

    container.innerHTML =
      '<div class="timer-wrap" aria-live="off">' +
      '<div class="timer-top"><b class="timer-num"></b><span class="muted">' +
      (opts.label || ('Nhịp ' + fmtSec(limitSec))) + '</span></div>' +
      '<div class="tbar"><i class="prog"></i></div></div>';

    var wrap = container.querySelector('.timer-wrap');
    var prog = container.querySelector('.prog');
    var num = container.querySelector('.timer-num');

    function getElapsed() {
      if (stopped) return stopElapsed;
      return Math.max(0, (Date.now() - startTs) / 1000);
    }

    function update() {
      var el = getElapsed();
      var rem = limitSec - el;
      var left = Math.max(0, Math.min(1, rem / limitSec));
      prog.style.width = (left * 100).toFixed(1) + '%';
      wrap.classList.toggle('is-overtime', rem < 0);
      wrap.classList.toggle('is-warn', rem >= 0 && left < 0.35 && left >= 0.15);
      wrap.classList.toggle('is-danger', rem >= 0 && left < 0.15);
      num.textContent = rem >= 0 ? fmtSec(Math.ceil(rem)) : '+' + fmtSec(Math.floor(-rem));
      if (opts.onTick) opts.onTick(el, rem >= 0);
    }

    function onVis() {
      if (!document.hidden && !stopped) update();
    }
    document.addEventListener('visibilitychange', onVis);

    update();
    ivId = setInterval(update, 250);

    function destroy() {
      stopped = true;
      if (ivId) clearInterval(ivId);
      if (rafId) cancelAnimationFrame(rafId);
      document.removeEventListener('visibilitychange', onVis);
    }

    function stop() {
      if (!stopped) {
        stopElapsed = getElapsed();
      }
      destroy();
      update();
      return {
        elapsedSec: stopElapsed,
        onTime: stopElapsed <= limitSec
      };
    }

    return {
      update: update,
      stop: stop,
      destroy: destroy,
      getElapsed: getElapsed,
      getStartTs: function () { return startTs; }
    };
  }

  function createCountdown(limitSec, initialStartTs, onTick) {
    var startTs = typeof initialStartTs === 'number' && initialStartTs > 0 ? initialStartTs : Date.now();
    var stopped = false;
    var stopElapsed = 0;

    function getElapsed() {
      if (stopped) return stopElapsed;
      return Math.max(0, (Date.now() - startTs) / 1000);
    }

    function tick() {
      var el = getElapsed();
      var rem = limitSec - el;
      if (onTick) onTick({ elapsedSec: el, remainSec: rem, onTime: rem >= 0 });
    }

    function onVis() {
      if (!document.hidden && !stopped) tick();
    }
    document.addEventListener('visibilitychange', onVis);
    tick();
    var iv = setInterval(tick, 250);

    return {
      tick: tick,
      getElapsed: getElapsed,
      getStartTs: function () { return startTs; },
      stop: function () {
        if (!stopped) stopElapsed = getElapsed();
        stopped = true;
        clearInterval(iv);
        document.removeEventListener('visibilitychange', onVis);
        tick();
        return { elapsedSec: stopElapsed, onTime: stopElapsed <= limitSec };
      },
      destroy: function () {
        stopped = true;
        clearInterval(iv);
        document.removeEventListener('visibilitychange', onVis);
      }
    };
  }

  function barClass(remSec, limitSec) {
    var f = remSec / limitSec;
    return f < 0 ? 'is-overtime' : f < 0.15 ? 'is-danger' : f < 0.35 ? 'is-warn' : '';
  }

  window.TIMER = {
    barClass: barClass,
    fmtSec: fmtSec,
    createRingTimer: createRingTimer,
    createCountdown: createCountdown
  };
})();
