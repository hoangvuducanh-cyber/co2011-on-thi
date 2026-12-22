/* Tờ A4 chép tay: chỉ công thức phải thuộc, chép dòng nào tích dòng đó. */
(function () {
  var R = RENDER;
  VIEWS.a4 = {
    render: function (box) {
      var S = STORE.getState(), L = PLAN.THU_TU.filter(function (t) { return R.topic(t).phai_nho.some(function (p) { return p.muc === 'thuoc'; }); });
      box.innerHTML = '<div class="trang trang-rong"><h1>Tờ A4 mang vào phòng thi</h1><p class="loi">Chép tay từ trên xuống, hết giấy thì dừng: dạng hay ra nằm trên. Chép xong dòng nào chạm dòng đó. <b id="dem"></b></p><div class="a4">' + ['rr', 'au', 'lt'].map(function (m) {
        return '<section class="card a4-k is-' + m + '"><h2 class="muc">' + { rr: 'Rời rạc', au: 'Automata', lt: 'Liên tục' }[m] + '</h2>' + L.filter(function (t) { return R.mauPhan(R.topic(t).phan) === m; }).map(function (id) {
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
