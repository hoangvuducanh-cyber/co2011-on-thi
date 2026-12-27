/* Tờ A4 chép tay: chỉ công thức phải thuộc, chép dòng nào tích dòng đó. */
(function () {
  var R = RENDER;
  // dựng iPad cạnh tờ giấy: mỗi trang một ô chữ to, chép xong thì qua ô sau
  function tung(box, S, L, i) {
    if (i < 0 || i >= L.length) { location.hash = '#a4'; return; }
    var t = R.topic(L[i]), P = t.phai_nho.filter(function (p) { return p.muc === 'thuoc'; }), v = VET.filter(function (z) { return z[1] === t.id; })[0];
    document.body.classList.add('is-run');
    box.innerHTML = '<div class="run is-chep"><header class="run-top"><div class="run-row"><a class="ib" href="#a4" aria-label="Thoát">✕</a><div class="run-ten">Chép vào giấy, ô ' + (i + 1) + '/' + L.length + '</div><div class="run-phai"><b>' + L.filter(function (x) { return S.chep[x]; }).length + ' ô đã chép</b></div></div></header><section class="card chep"><h1>' + R.esc(t.ten) + '</h1>' + P.map(function (p) { return R.toan(p.ct); }).join('') + (v ? '<p class="chep-n">' + R.rich(v[4]) + '</p>' : '') + '</section></div><footer class="run-bar"><button type="button" class="btn btn-ghost" data-l' + (i ? '' : ' disabled') + ' aria-label="Ô trước">◀</button><span class="gian"></span><button type="button" class="btn btn-sec btn-to" data-b>Bỏ qua</button><button type="button" class="btn btn-pri btn-to" data-x>Chép xong ▶</button></footer>';
    R.vua(box); window.scrollTo(0, 0);
    function di(j) { location.hash = j < L.length ? '#a4/chep/' + (j + 1) : '#a4'; }
    box.querySelector('[data-l]').onclick = function () { di(i - 1); };
    box.querySelector('[data-b]').onclick = function () { di(i + 1); };
    box.querySelector('[data-x]').onclick = function () { S.chep[t.id] = 1; STORE.save(); di(i + 1); };
    return function () { document.body.classList.remove('is-run'); };
  }
  VIEWS.a4 = {
    render: function (box, ctx) {
      var S = STORE.getState(), L = PLAN.THU_TU.filter(function (t) { return R.topic(t).phai_nho.some(function (p) { return p.muc === 'thuoc'; }); }), m = /^chep(?:\/(\d+))?$/.exec(ctx.sub || '');
      if (m) return tung(box, S, L, m[1] ? +m[1] - 1 : L.findIndex(function (t) { return !S.chep[t]; }));
      box.innerHTML = '<div class="trang trang-rong"><h1>Tờ phao 2 mặt, đúng cỡ iPad</h1><p class="loi">Đặt tờ giấy cạnh iPad, chép y chỗ y dòng. Ô số 1 tới 9 là automata, 10 tới 22 là động lực và Casio. Mặt 2 đã viết lại: ô 11, 12, 13, 15, 18, 21, 22 chỉ còn công thức chung, thiếu gì đặt X rồi SHIFT SOLVE.</p><div class="hang"><a class="btn btn-sec" href="https://hoangvuducanh-cyber.github.io/co2011-on-thi/phao.pdf" target="_blank" rel="noopener">Mở PDF để in</a></div><div class="phao"><img src="phao-1.png" width="820" height="1180" alt="Mặt 1: automata"><img src="phao-2.png" width="820" height="1180" alt="Mặt 2: động lực và Casio"></div><h2>Chép từng công thức</h2><p class="loi">Chép tay từ trên xuống, hết giấy thì dừng: dạng hay ra nằm trên. Chép xong dòng nào chạm dòng đó. <b id="dem"></b></p><div class="hang"><a class="btn btn-pri btn-to" href="#a4/chep">Chép từng ô, chữ to ▶</a></div><div class="a4">' + ['rr', 'au', 'lt'].map(function (m) {
        return '<section class="card a4-k is-' + m + '"><h2 class="muc">' + { rr: 'Hệ động lực rời rạc', au: 'Automata', lt: 'Hệ động lực liên tục' }[m] + '</h2>' + L.filter(function (t) { return R.mauPhan(R.topic(t).phan) === m; }).map(function (id) {
          var t = R.topic(id);
          return '<button type="button" class="a4-d' + (S.chep[id] ? ' is-xong' : '') + '" data-t="' + id + '"><b>' + R.esc(t.ten) + '</b>' + t.phai_nho.filter(function (p) { return p.muc === 'thuoc'; }).map(function (p) { return R.toan(p.ct); }).join('') + '</button>';
        }).join('') + '</section>';
      }).join('') + '</div></div>';
      function dem() { box.querySelector('#dem').textContent = 'Đã chép ' + L.filter(function (t) { return S.chep[t]; }).length + '/' + L.length + '.'; }
      dem(); R.vua(box);
      box.querySelectorAll('.a4-d').forEach(function (b) { b.onclick = function () { var t = b.getAttribute('data-t'); if (S.chep[t]) delete S.chep[t]; else S.chep[t] = 1; b.classList.toggle('is-xong', !!S.chep[t]); STORE.save(); dem(); }; });
    }
  };
})();
