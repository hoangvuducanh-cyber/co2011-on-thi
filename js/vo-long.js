/* Vỡ lòng cho các dạng ma trận (15, 28, 42): hình + chữ cho người quên sạch. Web và sổ tay PDF dùng chung.
   VOLONG.co(so); VOLONG.ve(so, r) -> mảng HTML, r là hàm đổi $..$ thành công thức */
(function () {
  var CAM = '#d9601a', XANH = '#3767ee', n = function (x) { return String(Math.round(x * 100) / 100).replace('.', ',').replace('-', '−'); };
  function svg(w, h, s, cl) { return '<svg class="vl-h ' + (cl || '') + '" viewBox="0 0 ' + w + ' ' + h + '" role="img">' + s + '</svg>'; }
  function chu(x, y, s, o) { o = o || {}; return '<text x="' + x + '" y="' + y + '" fill="' + (o.m || 'currentColor') + '" font-size="' + (o.c || 14) + '" font-weight="800" text-anchor="' + (o.a || 'middle') + '">' + s + '</text>'; }
  function vach(a, b, c, d, m, r, x) { return '<line x1="' + a + '" y1="' + b + '" x2="' + c + '" y2="' + d + '" stroke="' + (m || 'currentColor') + '" stroke-width="' + (r || 2) + '" stroke-linecap="round" ' + (x || '') + '/>'; }
  function cham(x, y, m, r) { return '<circle cx="' + x + '" cy="' + y + '" r="' + (r || 6) + '" fill="' + m + '"/>'; }
  function ten(x, y, dx, dy, m, k) { var l = Math.sqrt(dx * dx + dy * dy) || 1, u = dx / l, v = dy / l; k = k || 9; return '<polygon fill="' + m + '" points="' + [[x + u * k, y + v * k], [x - v * k * .6, y + u * k * .6], [x + v * k * .6, y - u * k * .6]].map(function (p) { return p[0].toFixed(1) + ',' + p[1].toFixed(1); }).join(' ') + '"/>'; }
  function khoi(so, dau, than) { return '<section class="vl"><h4><i>' + so + '</i>' + dau + '</h4>' + than + '</section>'; }

  /* nhân ma trận: hàng nào ra số đó, tô màu theo hàng */
  function nhan(M, v, ten2, kq) {
    function o(x, m) { return '<b style="background:' + m + '">' + n(x) + '</b>'; }
    function ng(x) { return x < 0 ? '(' + n(x) + ')' : n(x); }
    return '<div class="vl-n"><div class="vl-m">' + [0, 1].map(function (i) { return '<div>' + o(M[i][0], [CAM, XANH][i]) + o(M[i][1], [CAM, XANH][i]) + '</div>'; }).join('') + '</div><span>nhân</span><div class="vl-m c"><div><b>' + n(v[0]) + '</b><small>' + ten2[0] + '</small></div><div><b>' + n(v[1]) + '</b><small>' + ten2[1] + '</small></div></div><div class="vl-r">' + [0, 1].map(function (i) { return '<p style="color:' + [CAM, XANH][i] + '">' + kq[i] + ' = ' + ng(M[i][0]) + '×' + ng(v[0]) + ' + ' + ng(M[i][1]) + '×' + ng(v[1]) + ' = <b>' + n(M[i][0] * v[0] + M[i][1] * v[1]) + '</b></p>'; }).join('') + '</div></div>';
  }

  /* cột chồng qua từng kỳ */
  function cot(M, v, a, b, K) {
    var s = '', L = [v.slice()], i, m; for (i = 1; i < K; i++) { v = L[i - 1]; L.push([M[0][0] * v[0] + M[0][1] * v[1], M[1][0] * v[0] + M[1][1] * v[1]]); }
    m = Math.max.apply(0, L.map(function (x) { return x[0] + x[1]; }));
    L.forEach(function (x, i) { var X = 20 + i * 100, h1 = x[0] / m * 130, h2 = x[1] / m * 130; s += '<rect x="' + X + '" y="' + (160 - h1) + '" width="46" height="' + h1 + '" fill="' + CAM + '"/><rect x="' + X + '" y="' + (160 - h1 - h2) + '" width="46" height="' + h2 + '" fill="' + XANH + '"/>' + chu(X + 23, 178, i ? 'kỳ ' + i : 'lúc đầu', { c: 13 }) + chu(X + 23, 196, n(x[0]) + ' ; ' + n(x[1]), { c: 12.5 }); if (i) { var t = (x[0] + x[1]) / (L[i - 1][0] + L[i - 1][1]); s += chu(X - 27, 150, '×' + n(t), { c: 14, m: '#0a8a5f' }); } });
    s += '<rect x="20" y="4" width="12" height="12" fill="' + CAM + '"/>' + chu(38, 15, a, { a: 'start', c: 13 }) + '<rect x="130" y="4" width="12" height="12" fill="' + XANH + '"/>' + chu(148, 15, b, { a: 'start', c: 13 });
    return svg(20 + K * 100 - 20, 204, s);
  }

  /* thời gian: ngày 0 ở đâu trong đề */
  function truc() {
    var s = vach(30, 118, 560, 118) + ten(560, 118, 1, 0, 'currentColor'), i;
    for (i = 0; i < 5; i++) s += vach(60 + i * 115, 112, 60 + i * 115, 124) + chu(60 + i * 115, 142, 't = ' + i, { c: 15 });
    s += '<rect x="22" y="8" width="76" height="140" rx="10" fill="none" stroke="#0a8a5f" stroke-width="3"/>' + chu(60, 42, 'R = −4', { m: CAM, c: 16 }) + chu(60, 62, 'đang ghét', { m: CAM, c: 12.5 }) + chu(60, 86, 'J = 1', { m: XANH, c: 16 }) + chu(60, 104, 'hơi yêu', { m: XANH, c: 12.5 });
    s += chu(116, 52, 'Ngày 0. Đề viết là R(0) = −4, J(0) = 1', { a: 'start', c: 16, m: '#0a8a5f' }) + chu(116, 76, 'Mấy ngày sau ra sao thì đề hỏi', { a: 'start', c: 14 });
    return svg(590, 152, s);
  }

  /* hai đường sin cos, soi ngay t = 0 */
  function song() {
    function f(g) { var p = [], x; for (x = 0; x <= 126; x++) p.push((60 + x * 4).toFixed(1) + ',' + (100 - 62 * g(x / 10)).toFixed(1)); return p.join(' '); }
    var s = vach(40, 100, 575, 100, null, 1.5) + ten(575, 100, 1, 0, 'currentColor', 7) + chu(577, 122, 't') + vach(60, 20, 60, 180, '#0a8a5f', 2, 'stroke-dasharray="4 5"') + chu(60, 198, 't = 0', { m: '#0a8a5f' }) +
      '<polyline fill="none" stroke="' + CAM + '" stroke-width="4" points="' + f(Math.cos) + '"/><polyline fill="none" stroke="' + XANH + '" stroke-width="4" points="' + f(Math.sin) + '"/>' + cham(60, 38, CAM, 7) + cham(60, 100, XANH, 7) +
      chu(30, 43, '1', { c: 15 }) + chu(30, 105, '0', { c: 15 }) + chu(30, 167, '−1', { c: 15 }) + chu(74, 24, 'cos đứng ở 1, đang nằm ngang', { a: 'start', m: CAM }) + chu(150, 192, 'sin đứng ở 0, đang đi lên', { a: 'start', m: XANH });
    return svg(595, 204, s);
  }

  /* đường đi của (R;J) với từng kiểu ma trận */
  function pha(M, D, dt, N) {
    var s = vach(8, 70, 132, 70, null, 1, 'opacity=".45"') + vach(70, 8, 70, 132, null, 1, 'opacity=".45"') + chu(127, 64, 'R', { c: 11 }) + chu(79, 16, 'J', { c: 11 });
    D.forEach(function (v, j) {
      var p = [], x = v[0], y = v[1], i, m = j % 2 ? XANH : CAM, q; for (i = 0; i <= N; i++) { if (Math.abs(x) > 60 || Math.abs(y) > 60) break; p.push([70 + x, 70 - y]); var a = x + dt / 2 * (M[0][0] * x + M[0][1] * y), b = y + dt / 2 * (M[1][0] * x + M[1][1] * y); x += dt * (M[0][0] * a + M[0][1] * b); y += dt * (M[1][0] * a + M[1][1] * b); }
      s += '<polyline fill="none" stroke="' + m + '" stroke-width="2.6" points="' + p.map(function (z) { return z[0].toFixed(1) + ',' + z[1].toFixed(1); }).join(' ') + '"/>' + cham(p[0][0], p[0][1], m, 3.6);
      q = Math.floor(p.length * .55); s += ten(p[q][0], p[q][1], p[q + 1][0] - p[q][0], p[q + 1][1] - p[q][1], m, 7);
    });
    return svg(140, 140, s, 'vuong');
  }
  function mt(M) { return '<div class="vl-m nho">' + M.map(function (h) { return '<div><b>' + n(h[0]) + '</b><b>' + n(h[1]) + '</b></div>'; }).join('') + '</div>'; }

  var V = {
    42: function (r) {
      var K = [[[[0, 1], [-1, 0]], 'Chéo là 0, hai góc kia TRÁI dấu', 'Quay tròn hoài: yêu, ghét, yêu, ghét', [[45, 0], [0, 25]], .02, 330], [[[-1, 1], [-1, -1]], 'Chéo ÂM, hai góc kia trái dấu', 'Vừa quay vừa tắt: xoắn vào giữa', [[55, 0], [-55, 0]], .02, 220], [[[-2, 1], [1, -2]], 'Chéo ÂM và to hơn góc kia', 'Nguội dần, hết cảm xúc', [[50, 20], [-50, -10], [15, 52], [-20, -52]], .02, 160], [[[3, 1], [1, 3]], 'Toàn dương, chéo to hơn', 'Càng lúc càng mạnh, dạt ra xa', [[6, 5], [-6, -5], [6, -4], [-6, 4]], .005, 400], [[[0, -1], [-1, 0]], 'Chéo là 0, hai góc kia cùng ÂM', 'Một đứa càng yêu, một đứa càng ghét', [[50, 42], [-50, -42], [6, -2], [-6, 2]], .02, 400]];
      return [
        khoi(1, 'R, J, t là gì', '<p>' + r('$R$ là Romeo đang yêu Juliet cỡ nào, $J$ là Juliet yêu Romeo cỡ nào. Dương là yêu, âm là ghét, $0$ là dửng dưng. $t$ là thời gian, cứ coi là **ngày thứ mấy**.') + '</p>' + truc() + '<p>' + r('Đề không viết chữ "$t=0$". Nó giấu trong ngoặc: thấy $R(0)$ thì đọc là "Romeo lúc $t=0$". Tao nói "thế $t=0$" là thay chữ $t$ trong đáp án bằng số $0$.') + '</p>'),
        khoi(2, r('Ma trận đọc sao'), '<p>' + r('$R\'$ (có phẩy) là **tốc độ**: dương thì đang tăng, âm thì đang giảm. Hàng trên tính $R\'$, hàng dưới tính $J\'$. Mỗi hàng: số trái nhân $R$, số phải nhân $J$, cộng lại.') + '</p>' + nhan([[1, -1], [2, 4]], [-4, 1], ['R', 'J'], ['R′', 'J′']) + '<p>' + r('Đọc: ngày $0$ Romeo đang tụt với tốc độ $5$, Juliet đang tụt với tốc độ $4$.') + '</p>'),
        khoi(3, 'Nhìn ma trận đoán chuyện tình', '<p>' + r('Mỗi điểm là một cặp tình cảm: ngang là $R$, dọc là $J$. Chấm tròn là ngày $0$, mũi tên là đi về đâu. "Chéo" là số góc trên trái và góc dưới phải.') + '</p><div class="vl-5">' + K.map(function (k) { return '<div>' + pha(k[0], k[3], k[4], k[5]) + mt(k[0]) + '<b>' + k[1] + '</b><span>' + k[2] + '</span></div>'; }).join('') + '</div>'),
        khoi(4, 'sin, cos, e: chỉ cần biết lúc t = 0', song() + '<table class="vl-b"><tr><th>Lúc t = 0</th><th>cos t</th><th>sin t</th><th>' + r('$e^{2t}$') + '</th><th>' + r('$e^{3t}$') + '</th></tr><tr><td>giá trị</td><td>1</td><td>0</td><td>1</td><td>1</td></tr><tr><td>tốc độ</td><td>0</td><td>1</td><td>2</td><td>3</td></tr></table><p>' + r('$\\sin$, $\\cos$ là hai đường lên xuống hoài. Đáp án có chúng nghĩa là tình cảm lặp đi lặp lại. Số nào mũ $0$ cũng ra $1$, nên $e^{0}=1$.') + '</p>')
      ];
    },
    28: function (r) {
      var A = [[1.1, 0.4], [0.2, 0.9]];
      return [
        khoi(1, 'Đề đang nói gì', '<p>' + r('Có hai con số $x$ và $y$, thí dụ hai đàn thú. $n$ là **kỳ thứ mấy**. $X_0$ là lúc đầu: số trên là $x$, số dưới là $y$. Ma trận là máy biến kỳ này thành kỳ sau.') + '</p>' + nhan(A, [30, 0], ['x', 'y'], ['x mới', 'y mới']) + '<p>' + r('Hàng trên ra $x$ mới, hàng dưới ra $y$ mới. Lấy kết quả nhân tiếp là ra kỳ sau nữa.') + '</p>'),
        khoi(2, 'Chạy lâu thì sao', cot(A, [30, 0], 'x', 'y', 7) + '<p>' + r('Hai chuyện xảy ra: mỗi kỳ cả bọn nhân **cùng một số** (chữ xanh lá, $1{,}3$), và phần cam từ từ về đúng gấp **hai** phần xanh. Số nhân đó sách gọi là trị riêng trội $\\lambda$. Tỉ lệ $2:1$ sách gọi là vector riêng.') + '</p>'),
        khoi(3, 'Nên thử đáp án kiểu này', '<p>' + r('Đáp án nói lâu dài là $2:1$ thì lấy luôn $x=2$, $y=1$ nhân thử:') + '</p>' + nhan(A, [2, 1], ['x', 'y'], ['x mới', 'y mới']) + '<p>' + r('$2{,}6:1{,}3$ vẫn là $2:1$, và lớn gấp $1{,}3$. Vậy tỉ lệ đúng, mỗi kỳ tăng $30\\%$.') + '</p>')
      ];
    },
    15: function (r) {
      var L = [[1, 4], [0.5, 0]];
      return [
        khoi(1, 'Ma trận Leslie đọc sao', '<p>' + r('Đàn thú chia hai nhóm: **trẻ** và **lớn**. Hàng trên là đẻ: mỗi con trẻ đẻ $1$, mỗi con lớn đẻ $4$. Hàng dưới là sống sót: một nửa số trẻ lớn lên. Thí dụ đang có $4$ trẻ, $1$ lớn:') + '</p>' + nhan(L, [4, 1], ['trẻ', 'lớn'], ['trẻ mới', 'lớn mới']) + '<p>' + r('$(4;1)$ thành $(8;2)$: nhóm nào cũng gấp đôi. Đó là đáp án câu 15.1.') + '</p>'),
        khoi(2, 'Bắt đầu lộn xộn thì sao', cot(L, [10, 10], 'trẻ', 'lớn', 7) + '<p>' + r('Chữ xanh lá là cả đàn nhân mấy. Lúc đầu nhảy lung tung, về sau đứng quanh $2$. Đề hỏi "dài hạn" là hỏi đúng số đó. Sách gọi nó là $\\lambda$.') + '</p>')
      ];
    }
  };
  window.VOLONG = { co: function (so) { return !!V[so]; }, ve: function (so, r) { return V[so](r); } };
})();
