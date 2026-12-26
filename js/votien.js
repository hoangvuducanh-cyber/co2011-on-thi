/* Bộ Võ Tiến HK251 (Hệ động lực + Automata): 32 câu, viết lại lời, giữ số và đáp án của đề.
   Để riêng: không nằm trong DATA.topics nên không đụng số câu, ải và đề thi thử cũ. Chỗ file in sai ghi ở "luu".
   Mỗi câu: q(mã, nhóm, số trong file, đề, [4 đáp án], đúng, đọc đề, {sai}, [[làm, công thức, vì sao]], chốt, casio, hình, lưu ý) */
(function () {
  var Q = [], E = Math.exp, P = Math.pow;
  function q(ma, nhom, so, text, op, da, doc, sai, st, chot, may, hinh, luu, bang) {
    Q.push({
      qid: ma, nhom: nhom, so: so, text: text, lua_chon: op.map(function (x, i) { return 'ABCD'[i] + '. ' + x; }), dap_an: da, doc_de: doc, sai: sai, chot: chot, may: may, luu: luu,
      nhan: 'Võ Tiến, ' + { rr: 'hệ động lực rời rạc', lt: 'hệ động lực liên tục', au: 'Automata' }[nhom] + ' câu ' + so, hinh: hinh, bang: bang || '',
      steps: st.map(function (s) { return { lam: s[0], tex: s[1], vi_sao: s[2] }; })
    });
  }
  function cot(n, f) { var L = []; for (var i = 0; i <= n; i++) L.push([i, f(i)]); return L; }

  /* ---------- Hệ động lực rời rạc ---------- */
  q('t04:vt1', 'rr', 1, 'Gửi $1000$ đô, lãi $55\\%$ một năm, ghép lãi theo **quý**. Cuối năm thứ $3$ có bao nhiêu?',
    ['$4515$', '$4692$', '$4980$', '$5100$'], 'B', 'Ghép theo quý → chia lãi cho $4$, và $3$ năm là $12$ quý.', {},
    [['Lãi năm chia ra từng quý.', '$r=1+\\frac{0{,}55}{4}=1{,}1375$', 'Một năm có $4$ quý.'],
     ['Đếm số lần nhân.', '$n=3\\cdot4=12$', 'Mỗi quý nhân một lần.'],
     ['Bấm.', '$1000\\cdot1{,}1375^{12}\\approx4692$', 'Chỉ có gốc, không gửi thêm.']],
    'Lãi và số lần nhân phải **cùng đơn vị**: đã chia $4$ thì phải nhân $4$.', '1000 × 1,1375 $x^{\\square}$ 12 =',
    [{ k: 'chain', cap: 'Một năm lãi 55%, cắt làm 4 quý', n: [[0, '1000', 'đầu', 'a'], [1, '1137,5', 'quý 1', 'n'], [1, '1293,9', 'quý 2', 'n'], [3, '4692', 'quý 12', 'g']], op: ['×1,1375', '×1,1375', '... đủ 12 lần'] },
     { k: 'plot', h: 200, x: [-0.6, 12.8, 'quý'], y: [0, 5300, 'tiền'], xt: [0, 4, 8, 12], yt: [0, 2500, 5000], e: [['bar', 0, [[0, 1000, '1000']], 'a'], ['bar', 2, cot(12, function (i) { return 1000 * P(1.1375, i); }).slice(1, 12), 'b'], ['bar', 3, [[12, 1000 * P(1.1375, 12), '4692']], 'g']] }]);

  q('t04:vt2', 'rr', 2, 'Vẫn $1000$ đô, lãi $55\\%$ một năm nhưng ghép lãi theo **tháng**. Sau bao nhiêu năm thì có **từ $5000$ trở lên**?',
    ['$3$ năm', '$3{,}2$ năm', '$3{,}5$ năm', '$4$ năm'], 'A', 'Hỏi thời gian → ẩn nằm trên mũ → lấy $\\ln$.', { B: 'cũng trên $5000$ nhưng không phải lúc đầu tiên', D: '$4$ năm thì đã hơn $8500$' },
    [['Lãi mỗi tháng.', '$r=1+\\frac{0{,}55}{12}\\approx1{,}04583$', 'Ghép theo tháng thì chia $12$.'],
     ['Cần gấp $5$ lần, kéo $n$ xuống.', '$n=\\frac{\\ln5}{\\ln1{,}04583}\\approx35{,}9$', 'Lấy $\\ln$ hai vế.'],
     ['Tháng thứ $36$ mới đủ, đổi ra năm.', '$36:12=3$', 'Tháng $35$ mới có khoảng $4800$.']],
    '"Từ ... trở lên" thì làm tròn **lên** ở đơn vị ghép lãi, rồi mới đổi ra năm.', 'ln(5) ÷ ln(1 + 0,55 ÷ 12) =',
    { k: 'plot', x: [0, 48, 'tháng'], y: [0, 7000, 'tiền'], xt: [0, 12, 24, 36, 48], yt: [0, 2500, 5000], e: [['p', 0, 0, 1000, '1000', 'a'], ['h', 0, 5000, 'mốc 5000', 'g'], ['f', 1, function (t) { return 1000 * P(1 + 0.55 / 12, t); }, 'r', ''], ['v', 2, 35.91, '35,9', 'g', null, 5000], ['p', 3, 36, 1000 * P(1 + 0.55 / 12, 36), 'tháng 36', 'g']] });

  q('t04:vt3', 'rr', 3, 'Gửi $1000$ đô, lãi $55\\%$ một năm ghép theo quý. **Mỗi quý gửi thêm $100$**. Cuối năm thứ $3$ có bao nhiêu?',
    ['$5000$', '$6000$', '$7378$', '$8000$'], 'C', 'Có gửi thêm đều → $a_{n+1}=ra_n+b$, cộng thêm phần cấp số nhân.', { A: 'gần bằng lúc chưa gửi thêm đồng nào ($4692$)', B: 'cộng $12\\cdot100$ mà quên tiền gửi cũng đẻ lãi' },
    [['Gốc tự lớn như câu 1.', '$1000\\cdot1{,}1375^{12}\\approx4692{,}6$', 'Cứ tính riêng phần gốc trước.'],
     ['$12$ lần gửi $100$, mỗi lần đẻ lãi khác nhau.', '$100\\cdot\\frac{1{,}1375^{12}-1}{0{,}1375}\\approx2685{,}5$', 'Mẫu là $r-1$, đúng bằng lãi một quý.'],
     ['Cộng lại.', '$4692{,}6+2685{,}5\\approx7378$', '']],
    'Gốc nhân $r^n$, tiền gửi đều nhân $\\frac{r^n-1}{r-1}$, **cộng lại**.', 'A = 1,1375 $x^{\\square}$ 12 → 1000A + 100(A − 1) ÷ 0,1375 =',
    { k: 'bar', cap: 'Cuối năm 3 gồm hai cục', max: 7700, r: [[1, 'Gốc 1000', 4692.6, '4692,6', 'a'], [2, '12 lần gửi 100', 2685.5, '2685,5', 'b'], [3, 'Tổng', 7378.1, '7378', 'g']] });

  q('t04:vt4', 'rr', 4, 'Gửi $1000$ đô, lãi $10\\%$ một năm. Cứ **$2$ năm một lần** gửi thêm $200$ vào **đầu năm** (đầu năm $2$, $4$, $6$, $8$). Cuối năm thứ $8$ có bao nhiêu?',
    ['$2000$', '$2500$', '$3342$', '$3000$'], 'C', 'Gửi thưa hơn kỳ lãi → đếm mỗi món **ăn lãi mấy năm** rồi cộng.', { A: 'chưa bằng riêng tiền gốc đẻ ra ($2143{,}6$)', B: 'bỏ mất phần lớn tiền gửi thêm' },
    [['Tiền gốc ăn đủ $8$ năm.', '$1000\\cdot1{,}1^{8}\\approx2143{,}6$', ''],
     ['Gửi đầu năm $2$ thì ăn $7$ năm, các món sau ít dần.', '$200(1{,}1^7+1{,}1^5+1{,}1^3+1{,}1)\\approx1198{,}0$', 'Đầu năm $8$ gửi thì vẫn ăn $1$ năm.'],
     ['Cộng lại.', '$2143{,}6+1198{,}0\\approx3342$', '']],
    'Đừng cố nhét công thức. **Mỗi món tiền một dòng**, mũ là số năm nó nằm trong sổ.', '1000×1,1 $x^{\\square}$ 8 + 200×(1,1 $x^{\\square}$ 7 + 1,1 $x^{\\square}$ 5 + 1,1 $x^{\\square}$ 3 + 1,1) =',
    { k: 'tbl', h: ['Món tiền', 'Ăn lãi', 'Thành'], r: [[1, '1000 gốc', '8 năm', '2143,6'], [2, '200 đầu năm 2', '7 năm', '389,7'], [2, '200 đầu năm 4', '5 năm', '322,1'], [2, '200 đầu năm 6', '3 năm', '266,2'], [2, '200 đầu năm 8', '1 năm', '220,0'], [3, 'Tổng', '', '*3341,6']] });

  q('t04:vt5', 'rr', 5, 'Vốn đầu $a_0$, lãi năm $I$ ghép theo **tháng**. Cuối mỗi **quý** gửi thêm $k$. Cuối năm thứ $n$ có bao nhiêu tiền?',
    ['$a_0(1+I)^n+kn$', '$a_0\\left(1+\\frac{I}{12}\\right)^{12n}$', '$a_0\\left(1+\\frac{I}{12}\\right)^{12n}+k\\frac{(1+\\frac{I}{12})^{12n}-1}{(1+\\frac{I}{12})^{3}-1}$', '$a_0\\left(1+\\frac{I}{4}\\right)^{4n}+k\\frac{(1+\\frac{I}{4})^{4n}-1}{(1+\\frac{I}{4})-1}$'], 'C',
    'Lãi theo tháng mà gửi theo quý → hai nhịp khác nhau, một quý là nhân $3$ lần.', { A: 'ghép theo năm, và tiền gửi không có lãi', B: 'quên hẳn phần gửi thêm', D: 'ghép lãi theo quý, đề nói ghép theo tháng' },
    [['Gốc: nhân từng tháng, $n$ năm là $12n$ lần.', '$a_0\\left(1+\\frac{I}{12}\\right)^{12n}$', 'Loại ‹A› và ‹D› ngay ở đây.'],
     ['Từ lần gửi này tới lần sau là $3$ tháng.', '$r_{\\text{quý}}=\\left(1+\\frac{I}{12}\\right)^{3}$', 'Đây là "r" của dãy tiền gửi.'],
     ['Cộng $4n$ lần gửi với $r$ của quý.', '$k\\cdot\\frac{r_{\\text{quý}}^{4n}-1}{r_{\\text{quý}}-1}$', '$r_{\\text{quý}}^{4n}$ chính là $(1+\\frac{I}{12})^{12n}$.']],
    'Mẫu số phải là lãi của **một nhịp gửi**. Gửi theo quý mà lãi theo tháng thì mẫu có **mũ $3$**.', '',
    { k: 'chain', cap: 'Một quý trong sổ', n: [[0, 'có tiền', 'đầu quý', 'a'], [1, 'tháng 1', '', 'n'], [1, 'tháng 2', '', 'n'], [2, 'tháng 3', 'đủ 1 quý', 'n'], [3, '+ k', 'gửi thêm', 'g']], op: ['×(1+I/12)', '×(1+I/12)', '×(1+I/12)', '+k'] });

  q('t08:vt6', 'rr', 6, 'Lúc đầu có $N_0$ con vi khuẩn, cứ sau **$T$ giờ** thì **gấp $r$ lần**. Số vi khuẩn sau $t$ giờ là',
    ['$N_0r^{t}$', '$N_0r^{t/T}$', '$N_0T^{t/r}$', '$N_0(rT)^{t}$'], 'B', 'Gấp $r$ lần sau mỗi $T$ → đếm xem $t$ giờ có mấy lần $T$.', { A: 'chỉ đúng khi $T=1$ giờ', C: 'lộn vai $r$ và $T$' },
    [['Trong $t$ giờ có mấy nhịp?', '$\\frac{t}{T}$', 'Ví dụ $T=3$, $t=6$ thì có $2$ nhịp.'],
     ['Mỗi nhịp nhân $r$.', '$N=N_0\\,r^{t/T}$', ''],
     ['Thử lại ở $t=T$.', '$N_0r^{T/T}=N_0r$', 'Đúng một nhịp, đúng $r$ lần.']],
    '**Mũ là số nhịp** $\\frac{t}{T}$. Bí thì thế $t=T$, đáp án nào ra $N_0r$ thì chọn.', '',
    { k: 'chain', n: [[0, 'N₀', '0 giờ', 'a'], [2, 'N₀r', 'T giờ', 'n'], [2, 'N₀r²', '2T giờ', 'n'], [2, '$N_0r^{t/T}$', 't giờ', 'g']], op: ['×r', '×r', '... t/T lần'] },
    'File chỉ in đề, quên in đáp án câu này. Đáp án ở đây là tự giải ra rồi thế số kiểm lại.');

  q('t05:vt7', 'rr', 7, 'Mỗi năm **$25\\%$ người bệnh** khỏi, còn **$20\\%$ người khỏe** mắc bệnh. Về lâu dài bao nhiêu phần trăm đang bệnh?',
    ['$33{,}33\\%$', '$55{,}55\\%$', '$44{,}44\\%$', '$66{,}66\\%$'], 'C', 'Hai nhóm qua lại, hỏi lâu dài → **vào chia (vào cộng ra)**.', { B: 'đó là phần **khỏe**: $\\frac{0{,}25}{0{,}45}$' },
    [['Gọi $P_n$ là tỉ lệ bệnh. Còn bệnh $75\\%$, thêm $20\\%$ của phần khỏe.', '$P_{n+1}=0{,}75P_n+0{,}2(1-P_n)$', ''],
     ['Gom lại.', '$P_{n+1}=0{,}2+0{,}55P_n$', '$0{,}75-0{,}2=0{,}55$.'],
     ['Lâu dài thì đứng yên.', '$P^*=\\frac{0{,}2}{1-0{,}55}=\\frac{0{,}2}{0{,}45}\\approx44{,}44\\%$', 'Tắt: $\\frac{0{,}2}{0{,}2+0{,}25}$.']],
    'Tắt một dòng: **vào / (vào + ra)** của nhóm đang hỏi.', '0,2 ÷ (0,2 + 0,25) =',
    [{ k: 'flow', h: 150, box: [['B', 20, 92, 'Bệnh', '', 'd'], ['K', 80, 92, 'Khỏe', '', 'g']], arr: [['B', 'K', '25% khỏi', 'g', 0, -13], ['K', 'B', '20% mắc', 'd', 0, -13], ['B', 'B', '75%', 'n', 1], ['K', 'K', '80%', 'n', 1]] },
     { k: 'seg', full: 1, r: [[3, 'Lâu dài', [[0.4444, 'Bệnh 44,44%', 'd'], [0.5556, 'Khỏe 55,56%', 'g']], '']] }]);

  /* ---------- Hệ động lực liên tục ---------- */
  q('t08:vt8', 'lt', 1, 'Quần thể có số lượng đầu $P_0$, tăng với tốc độ $k$ (tỉ lệ thuận với số đang có, không bị chặn). Công thức $P(t)$ là',
    ['$P_0+kt$', '$P_0e^{kt}$', '$\\frac{P_0}{1+kP_0t}$', '$kP_0^{t}$'], 'B', 'Tăng tỉ lệ với chính nó → $\\frac{dP}{dt}=kP$ → hàm mũ.', { A: 'tăng đều mỗi năm một lượng như nhau', C: 'cái này giảm dần', D: 'thế $t=0$ ra $k$, không ra $P_0$' },
    [['Viết phương trình.', '$\\frac{dP}{dt}=kP$', 'Càng đông càng đẻ nhanh.'],
     ['Nghiệm luôn là mũ $e$.', '$P(t)=P_0e^{kt}$', ''],
     ['Thử lúc đầu.', '$P(0)=P_0e^{0}=P_0$', '‹D› rớt vì $t=0$ ra $k$.']],
    'Thấy **"tỉ lệ với chính nó"** là $e^{kt}$. Bí thì thế $t=0$, phải ra $P_0$.', '',
    { k: 'plot', h: 210, x: [0, 6, 't'], y: [0, 10, 'P'], xt: [0, 2, 4, 6], e: [['p', 0, 0, 1, 'P₀', 'a'], ['f', 2, function (t) { return E(0.36 * t); }, 'g', 'e^{kt}'], ['f', 2, function (t) { return 1 + 0.36 * t; }, 'd', 'P₀+kt', { dash: 1 }]] });

  q('t08:vt9', 'lt', 2, 'Trang trại có $200$ con thỏ, đẻ thêm $25\\%$ một năm. Mỗi năm phải bán (săn) bao nhiêu con để sau $3$ năm còn khoảng $250$ con?',
    ['$39$', '$40$', '$20$', '$10$'], 'A', 'Vừa tăng theo tỉ lệ vừa bớt đều → $P\'=0{,}25P-h$, thế $t=3$ tìm $h$.', { B: 'sát nhưng dư: bán $40$ thì còn khoảng $245$', C: 'bán $20$ thì còn khoảng $334$', D: 'bán $10$ thì còn khoảng $379$' },
    [['Viết phương trình, bán $h$ con mỗi năm.', '$P\'=0{,}25P-h$', ''],
     ['Nghiệm: phần tự lớn trừ phần đã bán.', '$P(3)=200e^{0{,}75}-\\frac{h}{0{,}25}\\left(e^{0{,}75}-1\\right)$', '$0{,}25\\cdot3=0{,}75$.'],
     ['Cho bằng $250$ rồi tìm $h$.', '$h=\\frac{0{,}25(423{,}4-250)}{1{,}117}\\approx38{,}8$', 'Gần $39$ nhất.']],
    'Có thể thế ngược: bấm từng đáp án vào $P(3)$, cái nào ra gần $250$ nhất.', '0,25 × (200e^0,75 − 250) ÷ (e^0,75 − 1) =',
    { k: 'plot', x: [0, 3.4, 'năm'], y: [150, 450, 'thỏ'], xt: [0, 1, 2, 3], yt: [200, 250, 300, 400], e: [['p', 0, 0, 200, '200', 'a'], ['h', 0, 250, 'muốn 250', 'g'], ['f', 1, function (t) { return 200 * E(0.25 * t); }, 'n', 'không bán', { to: 3, dash: 1 }], ['f', 3, function (t) { return 200 * E(0.25 * t) - 39 / 0.25 * (E(0.25 * t) - 1); }, 'g', 'bán 39', { to: 3 }]] },
    'Tính từng năm ($\\times1{,}25$ rồi trừ $h$) thì ra $36{,}9$. Trong 4 đáp án vẫn gần $39$ nhất.');

  q('t07:vt10', 'lt', 3, 'Logistic với sức chứa $25000$. Lúc đầu $1500$ con, sau $5$ năm có $5000$ con. Tốc độ $r$ gần nhất là',
    ['$0{,}2$', '$0{,}25$', '$0{,}273$', '$0{,}3$'], 'C', 'Logistic cho hai mốc → so $\\frac{K}{P}-1$ ở hai mốc.', { B: 'file khoanh đáp án này, nhưng thế vào thì năm $5$ chỉ có khoảng $4555$ con' },
    [['Tính $\\frac{K}{P}-1$ lúc đầu và năm $5$.', '$\\frac{25000}{1500}-1\\approx15{,}667,\\quad\\frac{25000}{5000}-1=4$', 'Số này giảm theo $e^{-rt}$.'],
     ['Chia hai số, bỏ hết ẩn khác.', '$e^{5r}=\\frac{15{,}667}{4}\\approx3{,}917$', ''],
     ['Lấy $\\ln$.', '$r=\\frac{\\ln3{,}917}{5}\\approx0{,}273$', '']],
    '$r=\\frac1t\\ln\\frac{K/P_0-1}{K/P_t-1}$. **File khoanh $0{,}25$ là sai.**', 'ln((25000÷1500 − 1) ÷ 4) ÷ 5 =',
    { k: 'plot', x: [0, 25, 'năm'], y: [0, 29000, 'số con'], xt: [0, 5, 10, 15, 20], yt: [0, 10000, 20000], h: 220, e: [['h', 0, 25000, 'trần 25000', 'x'], ['p', 0, 0, 1500, '1500', 'a'], ['p', 0, 5, 5000, '5000', 'a'], ['f', 3, function (t) { return 25000 / (1 + 15.6667 * E(-0.27306 * t)); }, 'g', 'r = 0,273'], ['f', 3, function (t) { return 25000 / (1 + 15.6667 * E(-0.2 * t)); }, 'd', 'r = 0,2', { dash: 1 }]] },
    'File khoanh **$0{,}25$** nhưng tính ra **$0{,}273$**.');

  q('t09:vt11', 'lt', 4, 'Cá trong hồ: $P\'=0{,}5P\\left(1-\\frac{P}{100}\\right)-10$ ($10$ là lượng đánh bắt). Các điểm cân bằng và loại của chúng là',
    ['$27{,}64$ không ổn định; $72{,}36$ ổn định', '$10{,}90$ không ổn định; $89{,}10$ ổn định', '$15{,}85$ không ổn định; $84{,}15$ ổn định', '$5{,}95$ không ổn định; $94{,}05$ ổn định'], 'A', 'Cân bằng là lúc **đẻ = bắt**. Cho $P\'=0$ rồi giải bậc hai.', {},
    [['Cho vế phải bằng $0$, nhân gọn.', '$P^2-100P+2000=0$', 'Nhân hai vế với $-200$.'],
     ['Giải bậc hai.', '$P=50\\pm\\sqrt{500}\\approx27{,}64;\\ 72{,}36$', 'Chỉ ‹A› trùng số.'],
     ['Xem dấu ở hai bên.', '$P\'(20)=-2,\\quad P\'(50)=2{,}5,\\quad P\'(80)=-2$', 'Bên trái $27{,}64$ tụt, bên phải tăng tới $72{,}36$.']],
    'Có đánh bắt: nghiệm **nhỏ là ngưỡng chết** (không ổn định), nghiệm **lớn thì ổn định**.', 'MENU → phương trình bậc 2: 1, −100, 2000',
    [{ k: 'plot', x: [0, 100, 'P'], y: [0, 15, 'con mỗi năm'], xt: [0, 50, 100], yt: [0, 10], h: 200, e: [['f', 0, function (p) { return 0.5 * p * (1 - p / 100); }, 'g', 'đẻ thêm'], ['h', 0, 10, 'bắt 10', 'd'], ['p', 2, 27.64, 10, '27,64', 'd'], ['p', 2, 72.36, 10, '72,36', 'g']] },
     { k: 'line', x: [0, 100, 'P'], at: 2, p: [[27.64, '27,64', 'u', 3, 'đẩy ra'], [72.36, '72,36', 's', 3, 'hút về']], ar: [[24, 6, 3, 'd'], [32, 66, 3, 'g'], [95, 78, 3, 'g']] }],
    'Ba đáp án sai trong file chỉ ghi một số, ở đây thêm số thứ hai cho đủ. Đáp án đúng giữ nguyên.');

  /* ---------- Automata ---------- */
  q('t40:vt12', 'au', 1, 'Cho $\\Sigma=\\{a,b\\}$. Tập nào **không** phải tập con của $\\Sigma^*$?',
    ['$\\{\\varepsilon,a,ab,bba\\}$', '$\\{a^nb^m\\mid n,m\\ge0\\}$', '$\\{ab,ba,abab\\}$', '$\\{a,b,c\\}$'], 'D', '$\\Sigma^*$ là mọi chuỗi chỉ gồm $a$ và $b$, kể cả $\\varepsilon$ → tìm chữ lạ.', { A: '$\\varepsilon$ luôn nằm trong $\\Sigma^*$', B: 'chuỗi nào cũng chỉ có $a$ và $b$' },
    [['Tìm chữ không có trong $\\Sigma$.', '$c\\notin\\{a,b\\}$', ''],
     ['Chuỗi có $c$ thì không thuộc $\\Sigma^*$.', '$c\\notin\\Sigma^*\\ \\Rightarrow\\ \\{a,b,c\\}\\not\\subseteq\\Sigma^*$', 'Dính một chuỗi lạ là cả tập rớt.']],
    '$\\varepsilon$ **luôn** thuộc $\\Sigma^*$. Chỉ cần tìm **chữ lạ**.', '',
    { k: 'str', r: [[0, 'Bảng chữ', [['a', 'g'], ['b', 'g']]], [1, 'Tập D', [['a', 'g'], ['b', 'g'], ['c', 'd', 'chữ lạ']]]] });

  q('t40:vt13', 'au', 2, 'Khi nào thì $uv=vu$ (nối hai chuỗi theo thứ tự nào cũng như nhau)?',
    ['$u=v$', '$u=\\varepsilon$', '$v=\\varepsilon$', 'Tất cả đều đúng'], 'D', 'Thử từng điều kiện, cái nào cũng làm $uv=vu$ thì chọn "tất cả".', {},
    [['Thử $u=v$.', '$uu=uu$', 'Đúng.'],
     ['Thử $u=\\varepsilon$, rồi $v=\\varepsilon$.', '$\\varepsilon v=v=v\\varepsilon$', 'Cả hai đều đúng.'],
     ['Ba ý đều đúng.', '$\\text{chọn "tất cả"}$', 'Còn trường hợp khác nữa, như $u=a$, $v=aa$.']],
    'Nối chuỗi thường **không** đổi chỗ được: $ab\\ne ba$. Chỉ các ca đặc biệt này mới được.', '',
    { k: 'str', r: [[1, 'u = v = ab', [['ab', 'a', 'u'], ['ab', 'b', 'v']], 'đổi chỗ vẫn vậy', 'g'], [2, 'u = ε', [['ba', 'b', 'v']], 'trước hay sau cũng vậy', 'g'], [3, 'thường thì', [['a', 'a', 'u'], ['b', 'b', 'v']], 'ab khác ba', 'd']] });

  var DE = 'Cho $\\Sigma=\\{a,b,c\\}$, $L_1=\\{ab,aa,b\\}$ và $L_2=\\{b,ca,bac\\}$. ';
  function tui(b, kq) { // lúc đọc đề chỉ thấy hai túi, tới bước b mới hiện kết quả
    function hang(at, ten, L, m) { return [at, ten, L.map(function (w) { return [w, m]; })]; }
    return { k: 'str', r: [hang(0, '$L_1$', ['ab', 'aa', 'b'], 'a'), hang(0, '$L_2$', ['b', 'ca', 'bac'], 'x'), hang(b, 'Kết quả', kq, 'g')] };
  }
  q('t40:vt14', 'au', 3, DE + '$L_1\\cup L_2$ bằng tập nào?',
    ['$\\{ab,aa,b\\}$', '$\\{b,ca,bac\\}$', '$\\{ab,aa,b,ca,bac\\}$', '$\\{ab,aa,ca,bac\\}$'], 'C', 'Hợp → gom hết, trùng thì ghi một lần.', { D: 'trùng $b$ thì ghi một lần, không phải bỏ luôn' },
    [['Gom cả hai túi, $b$ có ở cả hai thì ghi một lần.', '$\\{ab,aa,b\\}\\cup\\{b,ca,bac\\}=\\{ab,aa,b,ca,bac\\}$', '$3+3-1=5$ chuỗi.']],
    'Hợp: **đếm $3+3$ rồi trừ số chuỗi trùng**.', '', tui(1, ['ab', 'aa', 'b', 'ca', 'bac']));
  q('t40:vt15', 'au', 4, DE + '$L_1\\cap L_2$ bằng tập nào?',
    ['$\\varnothing$', '$\\{b\\}$', '$\\{ab\\}$', '$\\{aa,b\\}$'], 'B', 'Giao → chỉ giữ chuỗi có ở **cả hai** túi.', { C: '$ab$ không có trong $L_2$', D: '$aa$ không có trong $L_2$' },
    [['Soi từng chuỗi của $L_1$ xem có trong $L_2$ không.', '$ab:\\text{ không},\\ aa:\\text{ không},\\ b:\\text{ có}$', 'Nên giao chỉ còn $\\{b\\}$.']],
    'Giao: **có ở cả hai** mới lấy.', '', tui(1, ['b']));
  q('t40:vt16', 'au', 5, DE + '$L_1-L_2$ bằng tập nào?',
    ['$\\{b\\}$', '$\\{ca,bac\\}$', '$\\{ab,aa\\}$', '$\\{ab,aa,b\\}$'], 'C', 'Hiệu → lấy $L_1$, bỏ đi chuỗi nào cũng có trong $L_2$.', { A: 'đó là phần giao', B: 'đó là $L_2-L_1$, ngược chiều' },
    [['Bắt đầu từ $L_1$, gạch chuỗi chung.', '$\\{ab,aa,\\cancel{b}\\}=\\{ab,aa\\}$', 'Chuỗi riêng của $L_2$ không liên quan.']],
    'Hiệu **có chiều**: $L_1-L_2$ chỉ gồm chuỗi của $L_1$.', '', tui(1, ['ab', 'aa']));
  q('t38:vt17', 'au', 6, DE + 'Phần bù của $L_1$ trong $\\Sigma^*$ là',
    ['Mọi chuỗi chỉ gồm $a$ và $b$', '$\\Sigma^*\\setminus\\{ab,aa,b\\}$', '$\\{ca,bac\\}$', '$\\varnothing$'], 'B', 'Bù → **mọi** chuỗi còn lại của $\\Sigma^*$, vô hạn chuỗi.', { C: 'đó là $L_2-L_1$, chưa phải tất cả phần còn lại' },
    [['Lấy hết mọi chuỗi rồi bỏ đi $L_1$.', '$\\overline{L_1}=\\Sigma^*\\setminus L_1$', 'Có cả $\\varepsilon$, $a$, $c$, $abc$, ...'],
     ['Bù của tập hữu hạn thì vô hạn.', '$|\\overline{L_1}|=\\infty$', '‹C› và ‹D› hữu hạn nên rớt.']],
    'Bù so với $\\Sigma^*$, **không** so với tập kia. Nhớ là có cả $\\varepsilon$.', '',
    { k: 'seg', r: [[0, '$\\Sigma^*$: mọi chuỗi', [[1, '3 chuỗi L₁', 'd'], [4, 'a, c, ba, abc, ... vô hạn', 'g', 1]], '']] });
  q('t40:vt18', 'au', 7, DE + '$L_1L_2$ gồm những chuỗi nào?',
    ['$\\{abb$, $abca$, $abbac$, $aab$, $aaca$, $aabac$, $bb$, $bca$, $bbac\\}$', '$\\{ab,aa,b,ca,bac\\}$', '$\\{bab$, $baa$, $bb$, $caab$, $caaa$, $cab$, $bacab$, $bacaa$, $bacb\\}$', '$\\{bb,bca,bac\\}$'], 'A', 'Ghép $L_1L_2$ → chuỗi của $L_1$ đứng **trước**, $L_2$ đứng **sau**.', { B: 'đó là hợp', C: 'đó là $L_2L_1$, ngược thứ tự', D: 'mới ghép được mỗi chữ $b$' },
    [['Kẻ bảng $3\\times3$.', '$3\\times3=9\\text{ chuỗi}$', 'Tối đa $9$, trùng thì ít hơn.'],
     ['Hàng là $L_1$, cột là $L_2$, viết hàng trước.', '$ab\\cdot b=abb,\\quad ab\\cdot ca=abca,\\ \\dots$', ''],
     ['Dò nhanh bằng một chuỗi.', '$aa\\cdot ca=aaca$', 'Chỉ ‹A› có $aaca$.']],
    'Không cần ghép hết. Lấy **một chuỗi chỉ thứ tự này mới có** rồi dò đáp án.', '',
    { k: 'tbl', h: ['$L_1\\cdot L_2$', '…b', '…ca', '…bac'], r: [[0, 'ab…', '@2|abb', '@2|abca', '@2|abbac'], [0, 'aa…', '@2|aab', '@3|*aaca', '@2|aabac'], [0, 'b…', '@2|bb', '@2|bca', '@2|bbac']] },
    'File in thiếu chuỗi $aab$ ở đáp án đúng (chỉ có $8$ chuỗi). Đủ phải là $9$.');
  q('t40:vt19', 'au', 8, DE + '$L_2L_1$ gồm những chuỗi nào?',
    ['$\\{abb$, $abca$, $abbac$, $aab$, $aaca$, $aabac$, $bb$, $bca$, $bbac\\}$', '$\\{ab,aa,b,ca,bac\\}$', '$\\{bab$, $baa$, $bb$, $caab$, $caaa$, $cab$, $bacab$, $bacaa$, $bacb\\}$', '$\\{bb,bca,bac\\}$'], 'C', '$L_2$ đứng trước → chuỗi bắt đầu bằng $b$, $ca$ hoặc $bac$.', { A: 'đó là $L_1L_2$', B: 'đó là hợp' },
    [['Giờ $L_2$ đứng trước.', '$ca\\cdot aa=caaa$', 'Không chuỗi nào bắt đầu bằng $a$.'],
     ['Loại đáp án có chuỗi bắt đầu bằng $a$.', '$A,\\ B\\text{ rớt}$', ''],
     ['Dò $caaa$.', '$caaa\\in C$', '‹D› không có.']],
    '$L_1L_2\\ne L_2L_1$. Nhìn **chữ đầu** là loại được ngay.', '',
    { k: 'tbl', h: ['$L_2\\cdot L_1$', '…ab', '…aa', '…b'], r: [[0, 'b…', '@1|bab', '@1|baa', '@1|bb'], [0, 'ca…', '@1|caab', '@1|*caaa', '@1|cab'], [0, 'bac…', '@1|bacab', '@1|bacaa', '@1|bacb']] });
  q('t40:vt20', 'au', 9, DE + '$L_1^2$ gồm những chuỗi nào?',
    ['$\\{abab$, $abaa$, $abb$, $aaab$, $aaaa$, $aab$, $bab$, $baa$, $bb\\}$', '$\\{ab,aa,b\\}$', '$\\{\\varepsilon,ab,aa,b\\}$', '$\\{abb,aab,bb\\}$'], 'A', '$L_1^2=L_1L_1$ → ghép **đúng $2$** viên, viên nào cũng được.', { B: 'đó là $L_1^1$', C: 'đó là $L_1^0\\cup L_1^1$', D: 'chỉ ghép với $b$' },
    [['Lấy $L_1$ ghép với chính nó.', '$L_1^2=L_1\\cdot L_1$', 'Không phải bình phương từng chuỗi.'],
     ['$3\\times3=9$ chuỗi, dài từ $2$ tới $4$.', '$ab\\cdot ab=abab,\\ \\dots,\\ b\\cdot b=bb$', '‹B›, ‹C› có chuỗi dài $1$ nên rớt.']],
    '$L^n$ là **đúng $n$ viên**. Ngắn nhất ở đây là $bb$, dài nhất là $4$ chữ.', '',
    { k: 'tbl', h: ['$L_1\\cdot L_1$', '…ab', '…aa', '…b'], r: [[1, 'ab…', '@2|abab', '@2|abaa', '@2|abb'], [1, 'aa…', '@2|aaab', '@2|aaaa', '@2|aab'], [1, 'b…', '@2|bab', '@2|baa', '@2|bb']] });
  q('t40:vt21', 'au', 10, 'Cho $L_1=\\{ab,aa,b\\}$. Chuỗi nào **không** thuộc $L_1^*$?',
    ['$\\varepsilon$', '$ab$', '$bbbbabaab$', '$aba$'], 'D', 'Thuộc $L^*$ → cắt chuỗi thành các viên của $L_1$ được không.', { A: '$\\varepsilon$ luôn thuộc $L^*$ (lấy $0$ viên)', C: 'cắt được: $b|b|b|b|ab|aa|b$' },
    [['$\\varepsilon$ và $ab$ thuộc ngay.', '$0\\text{ viên},\\ 1\\text{ viên}$', ''],
     ['Cắt ‹C›.', '$b\\,|\\,b\\,|\\,b\\,|\\,b\\,|\\,ab\\,|\\,aa\\,|\\,b$', 'Hết chuỗi, thuộc.'],
     ['Cắt ‹D›: $ab$ xong thừa $a$ lẻ.', '$ab\\,|\\,a?$', 'Không viên nào là một chữ $a$.']],
    'Viên nào có $a$ cũng dài $2$. **Thừa $a$ lẻ ở cuối là rớt.**', '',
    { k: 'str', r: [[0, 'Viên có', [['ab', 'a'], ['aa', 'b'], ['b', 'x']]], [2, 'C', [['b', 'x'], ['b', 'x'], ['b', 'x'], ['b', 'x'], ['ab', 'a'], ['aa', 'b'], ['b', 'x']], 'cắt hết', 'g'], [3, 'D', [['ab', 'a'], ['a', 'd', 'lẻ']], 'kẹt', 'd']] });
  q('t40:vt22', 'au', 11, 'Cho $L=\\{a,abb,bba,ba,c\\}$. Chuỗi nào **thuộc** $L^*$?',
    ['$abaaacbb$', '$aaabbbbba$', '$aabacabba$', '$babacbbbaaa$'], 'C', 'Cắt từ trái, để ý chữ $b$ phải nằm trong $abb$, $bba$ hoặc $ba$.', { A: '$bb$ ở cuối đứng sau $c$, không viên nào kết thúc như vậy', B: '$5$ chữ $b$ liền nhau rồi tới $a$: cắt kiểu gì cũng thừa một $b$', D: '$bbba$ sau chữ $c$: cắt $bba$ thì thừa $b$ đầu' },
    [['Nhìn đuôi ‹A›: $cbb$.', '$\\dots c\\,|\\,bb\\,?$', '$bb$ chỉ có khi trước nó là $a$, hoặc sau nó là $a$.'],
     ['‹B› có $5$ chữ $b$ liền, ‹D› có $bbb$ sau $c$: đều thừa $b$.', '$abb\\,|\\,bba\\text{ chỉ ăn }4\\text{ chữ }b$', ''],
     ['‹C› cắt trọn.', '$a\\,|\\,a\\,|\\,ba\\,|\\,c\\,|\\,a\\,|\\,bba$', '$6$ viên.']],
    'Đếm **cụm chữ $b$**: mỗi viên chỉ gánh được $1$ hoặc $2$ chữ $b$ và phải kề chữ $a$.', '',
    { k: 'str', r: [[1, 'A', [['a', 'a'], ['ba', 'b'], ['a', 'a'], ['a', 'a'], ['c', 'x'], ['bb', 'd', 'kẹt']], '', 'd'], [2, 'B', [['a', 'a'], ['a', 'a'], ['abb', 'b'], ['b', 'd', 'thừa'], ['bba', 'b']], '', 'd'], [2, 'D', [['ba', 'b'], ['ba', 'b'], ['c', 'x'], ['b', 'd', 'thừa'], ['bba', 'b'], ['a', 'a'], ['a', 'a']], '', 'd'], [3, 'C', [['a', 'a'], ['a', 'a'], ['ba', 'b'], ['c', 'x'], ['a', 'a'], ['bba', 'b']], 'trọn', 'g']] });
  q('t40:vt23', 'au', 12, 'Cho $L=\\{a,aab,bbc,ba\\}$. Chuỗi nào **không** thuộc $L^4$?',
    ['$aababbc$', '$baaaaab$', '$abaaabba$', '$abbcaab$'], 'D', '$L^4$ → phải cắt thành **đúng $4$ viên**, không hơn không kém.', { A: '$a|a|ba|bbc$ đủ $4$ viên', B: '$ba|a|a|aab$ đủ $4$ viên', C: '$a|ba|aab|ba$ đủ $4$ viên' },
    [['Cắt ‹A›, ‹B›, ‹C› ra đúng $4$ viên.', '$a|a|ba|bbc,\\quad ba|a|a|aab,\\quad a|ba|aab|ba$', 'Một chuỗi có thể cắt nhiều kiểu, chỉ cần một kiểu đủ $4$.'],
     ['Cắt ‹D›.', '$a\\,|\\,bbc\\,|\\,aab$', 'Chỉ có $3$ viên, đuôi $aab$ không cắt nhỏ hơn được.']],
    '$L^*$ là cắt được là xong. $L^n$ thì phải **đếm đủ $n$ viên**.', '',
    { k: 'str', r: [[1, 'A', [['a', 'a'], ['a', 'a'], ['ba', 'b'], ['bbc', 'x']], '4 viên', 'g'], [1, 'B', [['ba', 'b'], ['a', 'a'], ['a', 'a'], ['aab', 'x']], '4 viên', 'g'], [1, 'C', [['a', 'a'], ['ba', 'b'], ['aab', 'x'], ['ba', 'b']], '4 viên', 'g'], [2, 'D', [['a', 'a'], ['bbc', 'x'], ['aab', 'b']], '3 viên', 'd']] });
  q('t41:vt24', 'au', 13, 'Cho $L_1=\\varnothing$ và $L_2=\\{a\\}$. Ngôn ngữ $L_1L_2^*\\cup L_1^*$ là',
    ['$\\varnothing$', '$\\{\\varepsilon\\}$', '$a^*$', '$\\{a,\\varepsilon\\}$'], 'B', '$\\varnothing$ là túi rỗng, $\\varepsilon$ là chuỗi rỗng. Hai thứ khác nhau.', { A: 'quên $\\varnothing^*=\\{\\varepsilon\\}$', C: 'chỉ đúng nếu $L_1=\\{\\varepsilon\\}$' },
    [['Ghép với túi rỗng thì không có gì để ghép.', '$\\varnothing\\cdot L_2^*=\\varnothing$', 'Như nhân với $0$.'],
     ['Sao của túi rỗng vẫn có chuỗi rỗng.', '$\\varnothing^*=\\{\\varepsilon\\}$', 'Lấy $0$ viên thì được $\\varepsilon$.'],
     ['Hợp lại.', '$\\varnothing\\cup\\{\\varepsilon\\}=\\{\\varepsilon\\}$', '']],
    '$\\varnothing$ như **số $0$**, $\\varepsilon$ như **số $1$**. Riêng $\\varnothing^*=\\{\\varepsilon\\}$.', '',
    { k: 'tbl', h: ['', '$\\varnothing$ như 0', '$\\varepsilon$ như 1'], r: [[1, 'ghép với $L$', '$\\varnothing L=\\varnothing$', '$\\varepsilon L=L$'], [2, 'lấy sao', '*$\\varnothing^*=\\{\\varepsilon\\}$', '$\\varepsilon^*=\\{\\varepsilon\\}$'], [3, 'hợp với $L$', '$\\varnothing\\cup L=L$', '$\\{\\varepsilon\\}\\cup L$']] },
    'File viết đáp án là $\\{a^*\\}$, ý là ngôn ngữ $a^*$.');
  q('t37:vt25', 'au', 14, 'Văn phạm $S\\to aSb\\mid\\varepsilon$. Chuỗi nào **không** sinh ra được?',
    ['$\\varepsilon$', '$ab$', '$aabb$', '$abab$'], 'D', '$aSb$ → thêm một $a$ bên trái thì phải thêm một $b$ bên phải.', {},
    [['Mỗi lần dùng luật là bọc thêm một lớp.', '$S\\Rightarrow aSb\\Rightarrow aaSbb\\Rightarrow aabb$', ''],
     ['Nên mọi chuỗi có dạng $a^nb^n$.', '$\\{\\varepsilon,\\ ab,\\ aabb,\\ \\dots\\}$', '$a$ hết rồi mới tới $b$.'],
     ['$abab$ quay lại $a$ sau khi đã có $b$.', '$abab\\ne a^nb^n$', '']],
    '$S\\to aSb$ là **bọc từ ngoài vào**: $a^nb^n$, không bao giờ xen kẽ.', '',
    { k: 'str', r: [[1, 'bọc 1 lớp', [['a', 'a'], ['b', 'b']]], [1, 'bọc 2 lớp', [['a', 'a'], ['a', 'x'], ['b', 'x'], ['b', 'b']]], [3, 'D', [['ab', 'n'], ['a', 'd', 'quay lại a'], ['b', 'n']], 'không bọc được', 'd']] });
  q('t41:vt26', 'au', 15, 'So $S=(a+b^*)^*$ với $T=(a+b)^*$. Câu nào **đúng**?',
    ['$S\\subsetneq T$', '$S=T$', '$T\\subsetneq S$', '$S\\cap T=\\varnothing$'], 'B', 'Ngoài đã có dấu $*$ thì dấu $*$ bên trong thành thừa.', { A: '$T$ lấy viên $a$, $b$ thì $S$ cũng có, nên $S$ không nhỏ hơn' },
    [['$T$ là mọi chuỗi trên $\\{a,b\\}$.', '$T=\\Sigma^*$', 'Nên $S$ không thể lớn hơn.'],
     ['Trong $b^*$ có sẵn viên $b$.', '$b\\in b^*\\ \\Rightarrow\\ T\\subseteq S$', 'Vậy bằng nhau.']],
    '$(a+b^*)^*=(a^*+b^*)^*=(a^*b^*)^*=(a+b)^*$: **đều là mọi chuỗi**.', '',
    { k: 'tbl', h: ['Biểu thức', 'Viên $a$', 'Viên $b$', 'Vậy là'], r: [[1, '$(a+b)^*$', 'có', 'có', 'mọi chuỗi'], [2, '$(a+b^*)^*$', 'có', '*có', '*mọi chuỗi'], [2, '$(a^*b^*)^*$', 'có', 'có', 'mọi chuỗi']] });
  q('t41:vt27', 'au', 16, 'Biểu thức nào **không** mô tả "chuỗi bit có **ít nhất ba** số $0$"?',
    ['$(0+1)^*0(0+1)^*0(0+1)^*0(0+1)^*$', '$1^*01^*01^*0(0+1)^*$', '$(0+1)^*000(0+1)^*$', '$(0+1)^*01^*01^*01^*$'], 'C', 'Ba số $0$ **không bắt buộc đứng liền**. Tìm biểu thức bắt chúng đứng liền.', { B: 'chọn ba số $0$ đầu tiên, vẫn đủ mọi chuỗi', D: 'chọn ba số $0$ cuối cùng, vẫn đủ' },
    [['Lấy chuỗi có ba số $0$ rời nhau.', '$10100$', 'Có đủ ba số $0$ nên phải được nhận.'],
     ['Thử vào ‹C›: cần $000$ liền nhau.', '$10100\\not\\ni000$', '‹C› bỏ sót, nên ‹C› sai.'],
     ['‹A›, ‹B›, ‹D› đều nhận $10100$.', '$1\\cdot0\\cdot1\\cdot0\\cdot0$', '']],
    'Thử bằng **một chuỗi rời rạc** như $10100$ là biết ai bắt đứng liền.', '',
    { k: 'str', r: [[1, 'chuỗi thử', [['1', 'n'], ['0', 'g'], ['1', 'n'], ['0', 'g'], ['0', 'g']], 'đủ ba số 0', 'g'], [2, 'C đòi', [['000', 'd', 'liền nhau']], 'không tìm thấy', 'd']] });
  q('t37:vt28', 'au', 17, 'Bộ luật nào sinh ra đúng $\\{a^nb^m\\mid n+m\\text{ chẵn}\\}$?',
    ['$S\\to S_1;\\ S_1\\to\\varepsilon\\mid aaS_1\\mid S_1bb$', '$S\\to S_2;\\ S_2\\to aS_1b;\\ S_1\\to\\varepsilon\\mid aaS_1\\mid S_1bb$', '$S\\to S_1\\mid S_2;\\ S_1\\to\\varepsilon\\mid aaS_1\\mid S_1bb;\\ S_2\\to aS_1b$', '$S\\to S_1\\mid S_2;\\ S_1\\to\\varepsilon\\mid aaS_1\\mid S_1bb;\\ S_2\\to bS_1a$'], 'C',
    'Tổng chẵn → **cùng chẵn** hoặc **cùng lẻ**. Cần đủ hai nhánh.', { A: 'chỉ có nhánh cùng chẵn, thiếu $ab$', B: 'chỉ có nhánh cùng lẻ, thiếu $\\varepsilon$', D: 'nhánh lẻ bọc ngược thành $b\\dots a$, sinh ra $ba$' },
    [['Tách hai trường hợp.', '$n,m\\text{ cùng chẵn}\\quad\\text{hoặc}\\quad n,m\\text{ cùng lẻ}$', ''],
     ['Cùng chẵn: thêm $a$ từng cặp, thêm $b$ từng cặp.', '$S_1\\to\\varepsilon\\mid aaS_1\\mid S_1bb$', ''],
     ['Cùng lẻ: bọc thêm một $a$ và một $b$.', '$S_2\\to aS_1b$', '$a$ phải ở bên trái.']],
    'Thử hai chuỗi: $\\varepsilon$ và $ab$. **Thiếu một trong hai, hoặc sinh ra $ba$, là rớt.**', '',
    { k: 'tbl', h: ['Thử', 'A', 'B', 'C', 'D'], r: [[1, '$\\varepsilon$ (phải có)', '*có', '!không', '*có', '*có'], [3, '$ab$ (phải có)', '!không', '*có', '*có', '!không'], [3, '$ba$ (cấm)', '*không', '*không', '*không', '!có']] },
    'File in luật $S_1\\to aaS_1bb$. Luật đó chỉ ra số $a$ bằng số $b$, không có $aa$ hay $bb$. Ở đây sửa thành $aaS_1$ và $S_1bb$ cho khớp đề.');
  q('t37:vt29', 'au', 18, 'Văn phạm $S\\to xSx\\mid xyx\\mid\\varepsilon$ sinh ra ngôn ngữ nào?',
    ['$\\{x^ny^{n+1}\\mid n\\ge1\\}$', '$\\{x^ny^n\\mid n>0\\}$', '$\\{x^nyx^n\\mid n\\ge1\\}\\cup\\{x^{2n}\\mid n\\ge0\\}$', '$\\{x^{n+1}y^n\\mid n>0\\}$'], 'C', 'Bọc $x$ hai bên, rồi kết thúc bằng $xyx$ hoặc $\\varepsilon$ → hai loại chuỗi.', {},
    [['Kết thúc bằng $\\varepsilon$: chỉ toàn $x$, mỗi lần thêm hai chữ.', '$x^{2n}$', ''],
     ['Kết thúc bằng $xyx$: có đúng một $y$ ở giữa.', '$x^nyx^n,\\ n\\ge1$', ''],
     ['Thử nhanh.', '$S\\Rightarrow\\varepsilon$', 'Chỉ ‹C› có chuỗi rỗng.']],
    'Mỗi luật **không còn $S$** là một kiểu kết thúc. Mấy kiểu kết thúc thì hợp mấy phần.', '',
    { k: 'str', r: [[1, 'kết bằng ε', [['x', 'a'], ['x', 'x'], ['x', 'x'], ['x', 'a']], 'x chẵn', 'g'], [2, 'kết bằng xyx', [['x', 'a'], ['x', 'x'], ['y', 'g', 'một y'], ['x', 'x'], ['x', 'a']], 'hai bên bằng nhau', 'g']] });

  function may(e10) { return { k: 'auto', h: 190, q: { q0: [22, 100], q1: [78, 100, 'b'] }, s: 'q0', f: ['q1'], e: [['q0', 'q0', 'b'], ['q0', 'q1', e10[0]], ['q1', 'q0', e10[1]], ['q1', 'q1', 'b']], on: e10[2], go: e10[3] }; }
  var LOAI = ['DFA', 'NFA', '$\\varepsilon$-NFA', 'Không xác định'];
  q('t20:vt30', 'au', 19, 'Máy trong hình thuộc loại nào? (gọi đúng loại hẹp nhất)', LOAI, 'B', 'Soi hai thứ: có mũi tên $\\varepsilon$ không, có ô nào **một chữ hai đường** không.', { A: '$q_0$ đọc $b$ có tới hai đường', C: 'không có mũi tên $\\varepsilon$ nào' },
    [['Tìm mũi tên $\\varepsilon$.', '$\\text{không có}$', 'Loại $\\varepsilon$-NFA.'],
     ['Tìm chỗ một chữ mà hai đường.', '$q_0\\xrightarrow{b}q_0,\\quad q_0\\xrightarrow{b}q_1$', 'Có rồi, nên là NFA.']],
    'Thứ tự soi: **$\\varepsilon$ trước, trùng chữ sau**.', '', may(['a, b', 'a', { 2: ['q0', 'q1'] }, { 2: ['q0>q0', 'q0>q1'] }]), undefined, '$q_0$ là ô đầu, $q_1$ là ô nhận. $q_0\\xrightarrow{b}q_0$; $q_0\\xrightarrow{a,b}q_1$; $q_1\\xrightarrow{a}q_0$; $q_1\\xrightarrow{b}q_1$');
  q('t20:vt31', 'au', 20, 'Máy trong hình thuộc loại nào? (gọi đúng loại hẹp nhất)', LOAI, 'C', 'Thấy chữ $\\varepsilon$ trên mũi tên là chốt được liền.', { B: 'NFA thường thì không được có $\\varepsilon$' },
    [['Tìm mũi tên $\\varepsilon$.', '$q_1\\xrightarrow{\\varepsilon}q_0$', 'Có một cái là đủ.']],
    'Có **một** mũi tên $\\varepsilon$ là $\\varepsilon$-NFA, khỏi soi tiếp.', '', may(['a, b', 'a, ε', { 1: ['q1', 'q0'] }, { 1: ['q1>q0'] }]), undefined, '$q_0$ là ô đầu, $q_1$ là ô nhận. $q_0\\xrightarrow{b}q_0$; $q_0\\xrightarrow{a,b}q_1$; $q_1\\xrightarrow{a,\\varepsilon}q_0$; $q_1\\xrightarrow{b}q_1$');
  q('t20:vt32', 'au', 21, 'Máy trong hình thuộc loại nào? (gọi đúng loại hẹp nhất)', LOAI, 'A', 'Mỗi ô, mỗi chữ có **đúng một** đường thì là DFA.', { B: 'không ô nào có một chữ hai đường' },
    [['Không có $\\varepsilon$.', '$\\text{loại }\\varepsilon\\text{-NFA}$', ''],
     ['Đếm đường ra của từng ô.', '$q_0:\\ a\\to q_1,\\ b\\to q_0\\qquad q_1:\\ a\\to q_0,\\ b\\to q_1$', 'Đủ $a$ đủ $b$, mỗi chữ một đường.']],
    'DFA: **đủ chữ và mỗi chữ đúng một đường**.', '', may(['a', 'a', { 2: ['q0', 'q1'] }, { 2: ['q0>q0', 'q0>q1', 'q1>q0', 'q1>q1'] }]), undefined, '$q_0$ là ô đầu, $q_1$ là ô nhận. $q_0\\xrightarrow{b}q_0$; $q_0\\xrightarrow{a}q_1$; $q_1\\xrightarrow{a}q_0$; $q_1\\xrightarrow{b}q_1$');

  window.VT = {
    q: Q,
    nhom: [['rr', 'Hệ động lực rời rạc'], ['lt', 'Hệ động lực liên tục'], ['au', 'Automata']],
    // ba bảng Võ Tiến bắt nhớ, gom lại cho gọn
    bang: [
      { ten: 'Hai công thức hệ động lực rời rạc', hinh: { k: 'tbl', h: ['Đề nói', 'Dãy', 'Sau $n$ kỳ'], r: [[0, 'chỉ có lãi', '$a_{n+1}=ra_n$', '$r^na_0$'], [0, 'lãi rồi thêm $b$', '$a_{n+1}=ra_n+b$', '$r^na_0+b\\frac{r^n-1}{r-1}$']] } },
      { ten: 'Ba kiểu tăng liên tục', hinh: { k: 'tbl', h: ['Kiểu', 'Phương trình', 'Nghiệm'], r: [[0, 'không trần', "$P'=kP$", '$P_0e^{kt}$'], [0, 'tiến về mức $M$', "$P'=r(M-P)$", '$M-(M-P_0)e^{-rt}$'], [0, 'logistic, trần $M$', "$P'=rP(1-\\frac PM)$", '$\\dfrac{M}{1+\\frac{M-P_0}{P_0}e^{-rt}}$']] } },
      { ten: 'Ba loại máy', hinh: { k: 'tbl', h: ['', 'DFA', 'NFA', '$\\varepsilon$-NFA'], r: [[0, 'mỗi chữ mấy đường', '*đúng 1', '0, 1, 2…', '0, 1, 2…'], [0, 'mũi tên $\\varepsilon$', 'không', 'không', '*có'], [0, 'nhận khi', 'dừng ở ô kép', 'có 1 đường tới ô kép', 'có 1 đường tới ô kép'], [0, 'sức mạnh', 'như nhau', 'như nhau', 'như nhau']] } },
      { ten: 'Biểu thức thành máy', hinh: [{ k: 'auto', cap: '$AB$: nối tiếp', h: 84, r: 19, q: { q0: [16, 48], q1: [50, 48], q2: [84, 48] }, s: 'q0', f: ['q2'], e: [['q0', 'q1', 'A'], ['q1', 'q2', 'B']] },
        { k: 'auto', cap: '$A+B$: hai đường song song', h: 110, r: 19, q: { q0: [20, 58], q1: [80, 58] }, s: 'q0', f: ['q1'], e: [['q0', 'q1', 'A', 0, undefined, 16], ['q0', 'q1', 'B', 0, undefined, -16]] },
        { k: 'auto', cap: '$AB^*$: vòng ở ô cuối', h: 110, r: 19, q: { q0: [20, 72], q1: [80, 72] }, s: 'q0', f: ['q1'], e: [['q0', 'q1', 'A'], ['q1', 'q1', 'B']] },
        { k: 'auto', cap: '$A^*B$: vòng ở ô đầu', h: 110, r: 19, q: { q0: [20, 72], q1: [80, 72] }, s: 'q0', f: ['q1'], e: [['q0', 'q0', 'A'], ['q0', 'q1', 'B']] }] },
      { ten: 'Máy thành biểu thức', hinh: [{ k: 'auto', cap: '1. Thêm S ở đầu, F ở cuối, nối bằng ε', h: 150, r: 19, q: { S: [8, 60], q0: [30, 60], q1: [53, 60], q2: [78, 60], F: [66, 124] }, s: 'S', f: ['F'], e: [['S', 'q0', 'ε'], ['q0', 'q1', 'a'], ['q1', 'q2', 'b'], ['q2', 'q2', 'b'], ['q1', 'F', 'ε'], ['q2', 'F', 'ε']] },
        { k: 'auto', cap: '2. Bỏ q2: đường qua nó thành bb*', h: 84, r: 19, q: { q0: [14, 48], q1: [42, 48], F: [86, 48] }, s: 'q0', f: ['F'], e: [['q0', 'q1', 'a'], ['q1', 'F', 'bb*+ε']] },
        { k: 'auto', cap: '3. Bỏ q1: còn một mũi tên là đáp án', h: 84, r: 19, q: { q0: [20, 48], F: [82, 48] }, s: 'q0', f: ['F'], e: [['q0', 'F', 'a(bb*+ε)']] }] }
    ],
    // chỗ file gốc in sai hoặc thiếu, đã tính lại bằng máy
    loi: [
      ['Hệ động lực liên tục, câu 3', 'khoanh B ($0{,}25$)', 'đúng là C ($0{,}273$)', 't07:vt10'],
      ['Bảng logistic', '$e^{-rM(t-t_0)}$ khi $P\'=rP(1-\\frac PM)$', 'phải là $e^{-r(t-t_0)}$, không có $M$', ''],
      ['Automata, câu 7', 'đáp án A chỉ có $8$ chuỗi', 'thiếu $aab$, đủ là $9$', 't40:vt18'],
      ['Automata, câu 17', 'luật $S_1\\to aaS_1bb$', 'phải là $aaS_1$ và $S_1bb$', 't37:vt28'],
      ['Hệ động lực rời rạc, câu 6', 'không in đáp án', 'đáp án B', 't08:vt6']
    ]
  };
})();
