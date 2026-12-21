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
    var R = 16;
    var C = 2 * Math.PI * R;

    container.innerHTML =
      '<div class="timer-wrap" aria-live="off">' +
      '<svg class="timer-ring" viewBox="0 0 42 42" aria-hidden="true">' +
      '<circle class="track" cx="21" cy="21" r="' + R + '"></circle>' +
      '<circle class="prog" cx="21" cy="21" r="' + R + '" stroke-dasharray="' + C.toFixed(2) + '" stroke-dashoffset="0"></circle>' +
      '</svg>' +
      '<div><div class="timer-num"></div><div class="muted" style="font-size:12px;line-height:1.1">' +
      (opts.label || ('Nhịp ' + fmtSec(limitSec))) + '</div></div></div>';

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
      if (rem >= 0) {
        wrap.classList.remove('is-overtime');
        num.textContent = fmtSec(Math.ceil(rem));
        var ratio = Math.min(1, el / limitSec);
        prog.style.strokeDashoffset = (C * ratio).toFixed(2);
      } else {
        wrap.classList.add('is-overtime');
        num.textContent = '+' + fmtSec(Math.floor(-rem));
        prog.style.strokeDashoffset = '0';
      }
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

  window.TIMER = {
    fmtSec: fmtSec,
    createRingTimer: createRingTimer,
    createCountdown: createCountdown
  };
})();
