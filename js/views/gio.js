/* 1 tiếng cuối: mỗi dạng chưa học một thẻ, xếp theo khả năng ra thi. Công thức chung, thiếu gì đặt X rồi SHIFT SOLVE.
   t: dạng; p: phút; thay: dấu hiệu; ct: công thức; ky: giải nghĩa từng chữ; mau: [việc, vì sao]; may: [gõ, phím, ra]; h: câu lấy hình; q: câu thử; sau: bấm máy riêng cho câu thử */
(function () {
  var R = RENDER, TONG = 60;
  var T = [
    { t: ['t18'], p: 7, ten: 'Dịch SIR: đỉnh dịch, sinh tử, vắc xin', thay: 'Đề có $S$, $I$, $R$, lây, khỏi, vắc xin. Hay ra nhất trong mấy dạng mày chưa học.',
      ct: ["S'=-\\alpha SI", "I'=\\alpha SI-\\beta I", "R'=\\beta I"],
      ky: [['$S,I,R$', 'chưa bệnh, đang bệnh, đã khỏi'], ['dấu phẩy', 'mỗi ngày tăng thêm bao nhiêu, âm là giảm'], ['$\\alpha$', 'tốc độ lây, là số đứng cạnh $SI$'], ['$\\beta$', 'tốc độ khỏi, là số đứng cạnh $I$. Có đề đổi thành $\\beta$ lây, $\\gamma$ khỏi']],
      mau: [['Người đi từ nhóm này qua nhóm kia: **chỗ mất ghi trừ, chỗ nhận ghi cộng**', 'Khỏi rồi nhiễm lại được: $\\beta I$ người quay về $S$, nên $S\'$ cộng thêm $\\beta I$. Chết vì bệnh: $D\'=\\mu I$.'],
        ['Đỉnh dịch: cho $I\'=0$, ra **$S=\\beta/\\alpha$** (khỏi chia lây)', 'Tới đỉnh thì $I$ ngừng tăng. $I(\\alpha S-\\beta)=0$ nên $\\alpha S=\\beta$.'],
        ['Đề hỏi $dI/dS$: **lấy dòng $I$ chia dòng $S$**', '$\\alpha SI$ chia $-\\alpha SI$ ra $-1$. $-\\beta I$ chia $-\\alpha SI$ ra $+\\beta/(\\alpha S)$.'],
        ['Có sinh, có chết, có tiêm: thêm **$\\mu N(1-p)$** vào và **$-\\mu S$** ra', '$\\mu$ là tỉ lệ sinh, cũng là tỉ lệ chết. $N$ là tổng dân. $p$ là phần trẻ đã tiêm, tụi nó vào thẳng $R$ nên $S$ chỉ nhận phần $1-p$.']],
      h: 't18:de', q: ['t18:bt0', 't18:bt1', 't18:th0'] },
    { t: ['t12'], p: 5, ten: 'Vay trả góp', thay: 'Vay một cục, mỗi tháng trả đều. Hỏi mỗi tháng trả bao nhiêu, hoặc tháng cuối còn bao nhiêu.',
      ct: ['\\text{Cuối}=Aq^N+k\\dfrac{q^N-1}{q-1}'],
      ky: [['$A$', 'tiền vay lúc đầu'], ['$q$', '1 + lãi một kỳ. 24%/năm gộp tháng: $q=1+0{,}24/12=1{,}02$'], ['$k$', 'tiền thêm vào mỗi kỳ. Trả nợ là lấy bớt nợ nên **$k$ âm**'], ['$N$', 'số kỳ']],
      mau: [['Vay 500, lãi 2% tháng, 18 tháng hết nợ. Đặt tiền trả là $X$, cho **Cuối = 0**', 'Trả xong thì nợ bằng 0.'],
        ['Hỏi **tháng cuối trả lẻ** thì khỏi công thức: bấm Ans tới khi nợ ít hơn một lần trả, lấy luôn số đó', 'Quiz của thầy chấm đúng số nợ còn lại, không nhân thêm lãi.']],
      may: [['500*1.02^18-X(1.02^18-1)/0.02=0', 'SHIFT SOLVE', '33,35']], q: ['t12:bt1', 't12:bt0'],
      sau: { 't12:bt1': ['2000*1.01^12-X(1.01^12-1)/0.01=0', 'SHIFT SOLVE', '177,70'], 't12:bt0': ['1.02Ans-50', 'gõ 1000 = trước, rồi bấm = tới khi dưới 50', '39,09'] } },
    { t: ['t13'], p: 4, ten: 'Logistic theo năm', thay: 'Hồ chứa tối đa, thả bao nhiêu con, sau năm đầu có bao nhiêu.',
      ct: ['P=\\dfrac{K}{1+Cq^t}', 'C=\\dfrac{K}{P_0}-1'],
      ky: [['$K$', 'sức chứa tối đa'], ['$P_0$', 'số lúc đầu'], ['$q$', 'số chưa biết, tìm bằng SOLVE từ số liệu năm đầu'], ['$t$', 'số năm']],
      mau: [['Tối đa 5000, thả 500, năm đầu thành 1500. **$C=5000/500-1=9$**', 'Thế $t=0$ phải ra đúng 500, nên $C$ bị ép bằng 9.'], ['Thế $t=1$, $P=1500$, SOLVE ra $q$', 'Lấy đúng mốc đề cho.'], ['Đáp án toàn công thức: **CALC $t=1$**, câu nào ra 1500 thì chọn', 'Khỏi biến đổi gì hết.']],
      may: [['1500=5000/(1+9X)', 'SHIFT SOLVE', '0,259 = 7/27']], h: 't13:de', q: ['t13:bt0', 't13:bt1'],
      sau: { 't13:bt0': ['250=1000/(1+9X)', 'SHIFT SOLVE ra 1/3, rồi gõ 1000÷(1+9×(1÷3)²)', '500'], 't13:bt1': ['900=1000/(1+9*(1/3)^X)', 'SHIFT SOLVE', '4'] } },
    { t: ['t15'], p: 3, ten: 'Ma trận Leslie', thay: 'Ma trận $2\\times2$, hai nhóm tuổi, hỏi lâu dài đàn tăng hay giảm.',
      ct: ['\\lambda^2-(a+d)\\lambda+(ad-bc)=0'],
      ky: [['$a,b,c,d$', 'bốn số trong ma trận, đọc trái qua phải, trên xuống dưới'], ['$\\lambda$', 'số nhân mỗi kỳ. Lấy nghiệm **to nhất**']],
      mau: [['$\\begin{pmatrix}1&4\\\\0{,}5&0\\end{pmatrix}$: $a+d=1$, $ad-bc=0-2=-2$', 'Bấm giải bậc hai $\\lambda^2-\\lambda-2=0$, ra $2$ và $-1$.'], ['To nhất là 2: mỗi kỳ **nhân 2**, tức tăng 100%', 'Nhỏ hơn 1 là chết dần, bằng 1 là giữ nguyên. Nhân 1,5 là tăng 50%, đừng đọc thành 150%.']],
      h: 't15:de', q: ['t15:bt0', 't15:bt1'] },
    { t: ['t14'], p: 2, ten: 'Sai phân bậc ba: ai thống trị', thay: '$x_{n+3}=\\dots$, hỏi đa thức đặc trưng hoặc số mũ nào chi phối.',
      ct: ['x_{n+3}\\to\\lambda^3,\\;x_{n+2}\\to\\lambda^2,\\;x_{n+1}\\to\\lambda,\\;x_n\\to1'],
      ky: [['$\\lambda$', 'cơ số: nghiệm của dãy là các $\\lambda^n$ cộng lại']],
      mau: [['$x_{n+3}=2x_{n+2}+x_{n+1}-2x_n$ thành $\\lambda^3-2\\lambda^2-\\lambda+2=0$', 'Thay từng số hạng rồi chuyển hết sang trái. Thiếu bậc nào thì hệ số bậc đó là 0.'], ['Bấm giải bậc ba: $2;\\,1;\\,-1$. Chọn **trị tuyệt đối to nhất**: $2^n$', '$(-3)^n$ vẫn thắng $2^n$ vì $|-3|=3$.']],
      q: ['t14:bt1', 't14:bt0'] },
    { t: ['t11', 't10'], p: 3, ten: 'Dãy u mới = r × u + b', thay: '$u_n=3u_{n-1}+4$, tìm $u_{100}$. Hoặc hỏi $r$ là bao nhiêu.',
      ct: ['u_n=x^*+r^n(u_0-x^*)', 'x^*=\\dfrac{b}{1-r}'],
      ky: [['$r$', 'số nhân mỗi kỳ. Tăng 7% là $1{,}07$, **mất 12% là $0{,}88$**'], ['$b$', 'phần cộng thêm mỗi kỳ, bớt đi thì âm'], ['$x^*$', 'chỗ đứng yên: vào đó là không đổi nữa'], ['$u_0$', 'số đầu tiên']],
      mau: [['$u_n=3u_{n-1}+4$, $u_0=2$: $x^*=4/(1-3)=-2$, vậy $u_n=-2+4\\cdot3^n$', 'Khoảng cách tới chỗ đứng yên cứ mỗi kỳ nhân $r$.'], ['Lười nữa: **thử $n=0$ và $n=1$** vào từng đáp án', '$n=0$ phải ra 2, $n=1$ phải ra $3\\cdot2+4=10$.']],
      h: 't11:de', q: ['t11:bt0', 't10:bt0'] },
    { t: ['t16'], p: 1, ten: "y' = ay + b lâu dài về đâu", thay: '$y\'=-3y+6$, hỏi khi $t\\to\\infty$.',
      ct: ['y^*=-\\dfrac{b}{a}'], ky: [['$y^*$', 'chỗ đứng yên, tìm bằng cách cho $y\'=0$'], ['$a$', 'số cạnh $y$. $a$ âm thì mọi đường đều về $y^*$']],
      mau: [['$y\'=-2y+8$: cho bằng 0, **$y=4$**. Bắt đầu ở đâu cũng về 4', 'Không có $b$ (như $y\'=-ky$) thì về 0.']], h: 't16:de', q: ['t16:bt0'] },
    { t: ['t17'], p: 3, ten: 'Mồi và thú (Lotka Volterra)', thay: 'Hai phương trình, cái nào cũng có $xy$.',
      ct: ["x'=ax-bxy,\\quad y'=-cy+dxy", 'x=\\dfrac{c}{d},\\quad y=\\dfrac{a}{b}'],
      ky: [['$x,y$', 'số con mồi, số thú săn'], ['$a$', 'mồi tự đẻ'], ['$b$', 'mồi bị ăn'], ['$c$', 'thú chết đói khi không có mồi'], ['$d$', 'thú đông lên nhờ ăn']],
      mau: [['Đứng yên: $x(a-by)=0$ nên $y=a/b$; $y(-c+dx)=0$ nên $x=c/d$', 'Nhớ là chéo: **$x$ lấy số của dòng $y$**.'], ['Hỏi mũi tên: thế $x,y$ vào hai dòng. $x\'$ âm là sang trái, $y\'$ dương là đi lên', 'Dòng nào ra 0 thì không nhích theo hướng đó.']],
      h: 't17:de', q: ['t17:bt0', 't17:bs0'] },
    { t: ['t25'], p: 5, ten: 'Chạy hai máy cùng lúc, đếm lịch hợp lệ', thay: 'DFA tích, hợp, giao. Hoặc xếp lịch trực thành chuỗi 0 và 1.',
      ct: ['\\text{số cặp tối đa}=m\\times n'],
      ky: [['$m,n$', 'số trạng thái máy 1, máy 2'], ['một cặp', 'máy 1 đang ở đâu, máy 2 đang ở đâu']],
      mau: [['Độ dài chia hết cho 2 và cho 4: đi từ $(e,r_0)$: $(o,r_1)$, $(e,r_2)$, $(o,r_3)$, quay về. **Đạt được 4**, không phải 8', 'Đề hỏi đạt được thì phải đi thật từ đầu rồi đếm.'],
        ['Giao: **cả hai** cùng nhận. Hợp: **ít nhất một** máy nhận', 'Hai máy mỗi máy 2 trạng thái, 1 nhận: giao có 1 cặp nhận, hợp có 3.'],
        ['Đếm chuỗi cấm $11$: $2,3,5,8,\\dots$ cộng 2 số trước. Cấm $111$: $2,4,7,\\dots$ **cộng 3 số trước**', 'Số thứ $n$ là số chuỗi dài $n$. Máy đầy đủ cấm $111$ nhớ đang có 0, 1, 2 số 1 liền nhau, cộng một ô bẫy.'],
        ['ILP: ngày 1 ra khỏi $q_0$, ở giữa **vào bằng ra**, ngày cuối đáp vào ô nhận', 'Lịch là một đường đi. Đi vào ô nào thì hôm sau phải đi ra từ ô đó.']],
      h: 't25:de', q: ['t25:th0', 't25:bt0'] },
    { t: ['t45'], p: 3, ten: 'Hàm sản xuất tăng nhanh cỡ nào', thay: '$Q=AK^{\\alpha}L^{\\beta}$, mỗi thứ tăng vài phần trăm.',
      ct: ["\\dfrac{Q'}{Q}=\\dfrac{A'}{A}+\\alpha\\dfrac{K'}{K}+\\beta\\dfrac{L'}{L}"],
      ky: [['$Q$', 'sản lượng'], ['$A,K,L$', 'công nghệ, vốn, lao động'], ["$K'/K$", 'vốn tăng bao nhiêu phần trăm'], ['$\\alpha,\\beta$', 'số mũ']],
      mau: [['$A$ tăng 2%, $K$ tăng 4% mũ 0,5, $L$ tăng 2% mũ 0,5: **$2+0{,}5\\cdot4+0{,}5\\cdot2=5\\%$**', 'Lấy phần trăm nhân số mũ rồi cộng lại. Thứ nào giảm thì trừ.'], ['Hỏi tăng bao nhiêu đơn vị: lấy phần trăm đó nhân $Q$ lúc này', '$K=100+4t$: tại $t=0$ là tăng $4/100=4\\%$.']],
      q: ['t45:bt1', 't45:bt0'] },
    { t: ['t39'], p: 4, ten: 'Mealy và Moore', thay: 'Máy đọc bit rồi nhả ra bit.',
      ct: ['\\text{Mealy: vào }n\\text{ ra }n', '\\text{Moore: vào }n\\text{ ra }n+1'],
      ky: [['Mealy', 'số nhả ra ghi **trên mũi tên**, kiểu đọc/nhả'], ['Moore', 'số nhả ra ghi **trong ô tròn**. Chưa đọc gì đã nhả số của ô đầu']],
      mau: [['Mealy bắt $101$, đưa vào $10101$: nhả 1 đúng lúc vừa thấy đủ $101$, ra $00101$', 'Đủ $101$ ở bit thứ 3 và thứ 5, được xài chồng số 1 ở giữa.'], ['**Đếm độ dài trước**: Moore mà đáp án không dài hơn 1 số là gạch', 'Thường loại được một nửa.']],
      h: 't39:de', q: ['t39:bt0', 't39:th0'] },
    { t: ['t03'], p: 3, ten: 'Mô hình nào khớp số liệu', thay: 'Bảng số theo năm và 4 công thức.',
      ct: ['e^{kt}=(e^k)^t'], ky: [['cơ số', 'số nhân mỗi năm. $e^{0{,}21}=1{,}234$ nghĩa là tăng 23,4%, **không phải 21%**'], ['sai số', '|tính ra trừ số thật|, cộng hết các năm, nhỏ nhất là khớp nhất']],
      mau: [['Đổi hết về $100X^t$ rồi gõ một lần, **CALC từng cơ số**', 'Bốn đáp án chỉ khác nhau mỗi cơ số.']],
      may: [['abs(100X-125)+abs(100X^2-150)+abs(100X^3-180)', 'CALC X = 1,22 rồi 1,21', 'số nhỏ hơn thắng']], q: ['t03:bt1', 't03:bt0'] },
    { t: ['t06'], p: 2, ten: 'Cho tốc độ, hỏi giá trị sau', thay: '$dK/dt=3\\sqrt t+2$: vế phải **chỉ có $t$**, không có $K$.',
      ct: ['K(\\text{sau})=K(\\text{trước})+\\displaystyle\\int f(t)\\,dt'], ky: [['$f(t)$', 'tốc độ đề cho'], ['cận', 'từ lúc trước tới lúc sau']],
      mau: [['$K(1)=25$, hỏi $K(4)$: 25 cộng tích phân từ 1 tới 4', 'Tích phân tốc độ là tổng phần tăng thêm. Nhớ cộng 25.']], may: [['25+I(3sqrt(X)+2;1;4)', 'phím ∫ rồi =', '45']], q: ['t06:bt0'] },
    { t: ['t19'], p: 2, ten: 'Ổn định của dãy x mới = f(x)', thay: 'Hỏi điểm cân bằng nào ổn định.',
      ct: ["|f'(x^*)|<1"], ky: [['$x^*$', 'chỗ đứng yên, giải $x=f(x)$'], ["$f'$", 'đạo hàm, bấm phím d/dx tại điểm đó']],
      mau: [['$f=(x^2+2)/3$: $x^*=1$ và $2$. $f\'=2x/3$ ra $0{,}67$ và $1{,}33$: **1 ổn, 2 không**', 'Lệch một chút, kỳ sau độ lệch nhân $f\'$. Nhỏ hơn 1 thì tắt dần.'], ['Đề dạng $y\'=f(y)$ thì khác: ổn khi **$f\'<0$**', 'Dãy so với 1, đạo hàm theo thời gian so với 0.']], h: 't19:de', q: ['t19:bt0'] },
    { t: ['t24'], p: 2, ten: 'Bổ đề bơm', thay: 'Chứng minh $L$ không chính quy.',
      ct: ['w=xyz,\\;|xy|\\le p,\\;|y|\\ge1,\\;xy^iz\\in L'], ky: [['$p$', 'độ dài bơm, không được tự chọn số'], ['$y$', 'khúc lặp lại $i$ lần, luôn nằm trong $p$ ký tự đầu']],
      mau: [['$a^nb^n$: chọn **$w=a^pb^p$**. $y$ toàn chữ $a$, bơm lên là $a$ nhiều hơn $b$', 'Chuỗi chọn phải nằm trong $L$ và có $p$.'], ['Dạng $a^{\\text{số}}$: bơm sao cho độ dài **rơi ra ngoài dãy số đó**', 'Số nguyên tố $q$: bơm $i=q+1$, độ dài thành $q(1+k)$, hết nguyên tố.']], q: ['t24:bt1'] },
    { t: ['t30'], p: 1, luot: 1, ten: 'Làm nguội', thay: 'Ly cà phê để trong phòng.', ct: ['y=y^*+(y_0-y^*)q^t'], ky: [['$y^*$', 'nhiệt độ phòng'], ['$q^t$', 'cứ mỗi khoảng thời gian bằng nhau, **độ chênh với phòng** nhân cùng một số']],
      mau: [['Phòng 44, chai 72 còn 61: chênh 28 còn 17. Thêm nửa giờ: $17\\cdot17/28=10{,}3$, vậy $54{,}3$', 'Nhân tỉ lệ lên độ chênh, đừng nhân lên nhiệt độ.']], h: 't30:de', q: ['t30:bt0'] },
    { t: ['t31'], p: 1, luot: 1, ten: 'Bể pha trộn', thay: 'Nước muối chảy vào, chảy ra cùng tốc độ.', ct: ['y=y^*+(y_0-y^*)e^{-\\frac{v}{V}t}'], ky: [['$y^*$', 'nồng độ vào nhân thể tích bể'], ['$v$', 'số lít chảy mỗi phút'], ['$V$', 'thể tích bể']],
      mau: [['Bể 5000 lít, vào 0,03 kg/lít: $y^*=150$. Đầu có 20 kg, 25 lít/phút, sau 30 phút', 'Nước trong bể thay dần cho tới khi mặn y như nước vào.']], may: [['150+(20-150)*e^(-25*30/5000)', '=', '38,1']], h: 't31:de', q: ['t31:bt0'] },
    { t: ['t26'], p: 1, luot: 1, ten: 'Logistic rời rạc', thay: '$x_{n+1}=rx_n(1-x_n)$.', ct: ['x^*=1-\\dfrac1r,\\quad f\'(x^*)=2-r'], ky: [['$r$', 'số đứng đầu']],
      mau: [['Ổn khi $|2-r|<1$. $r$ quá 3 một chút (như 3,2) thì **nhảy qua lại hai số**', 'Không chắc thì gõ rAns(1-Ans), bấm = 20 lần mà coi.']], h: 't26:de', q: ['t26:bt0'] },
    { t: ['t27'], p: 1, luot: 1, ten: 'Sai phân bậc hai', thay: '$a_n=5a_{n-1}-6a_{n-2}$, cho $a_0,a_1$.', ct: ['\\lambda^2=5\\lambda-6'], ky: [['$\\lambda$', 'cơ số. Hai nghiệm khác nhau: $c_1\\lambda_1^n+c_2\\lambda_2^n$. **Nghiệm kép: $(c_1+c_2n)\\lambda^n$**']],
      mau: [['Khỏi tìm $c$: tính $a_2=5\\cdot4-6\\cdot1=14$ rồi **CALC $n=0,1,2$** vào đáp án', 'Đáp án đúng phải khớp cả ba số.']], q: ['t27:bt0'] },
    { t: ['t28'], p: 1, luot: 1, ten: 'Hai nơi đổi qua đổi lại', thay: 'Xe thuê chạy giữa hai bãi.', ct: ['\\text{phần ở A}=\\dfrac{\\text{vào A}}{\\text{vào A}+\\text{ra A}}'], ky: [['vào A', 'tỉ lệ từ $B$ sang $A$'], ['ra A', 'tỉ lệ từ $A$ sang $B$']],
      mau: [['$A$ sang $B$ 10%, $B$ sang $A$ 40%: ở $A$ là $0{,}4/0{,}5=80\\%$', 'Lâu dài thì số xe vào bằng số xe ra.'], ['Ma trận bất kỳ: **$\\lambda$ to nhất** là số nhân mỗi kỳ', 'Như dạng Leslie.']], h: 't28:de', q: ['t28:bt0'] },
    { t: ['t29'], p: 1, luot: 1, ten: 'Uống thuốc đều', thay: 'Cứ vài giờ uống một liều, cơ thể thải bớt.', ct: ['\\text{mức ngay sau uống}=\\dfrac{\\text{liều}}{\\text{phần thải}}'], ky: [['phần thải', '40% thì ghi 0,4']],
      mau: [['Liều 100, thải 40%: $100/0{,}4=250$', 'Lâu dài lượng thải mỗi kỳ bằng đúng một liều.']], h: 't29:de', q: ['t29:bt0'] },
    { t: ['t32'], p: 1, luot: 1, ten: 'Euler', thay: 'Cho bước $h$, tính xấp xỉ.', ct: ['y_{\\text{mới}}=y+h\\,f(t,y)'], ky: [['$h$', 'độ dài một bước'], ['$f$', 'vế phải của $y\'$, thế **$t$ cũ, $y$ cũ**']],
      mau: [['$y\'=y-t$, $y(0)=2$, $h=0{,}5$: $2+0{,}5(2-0)=3$, rồi $3+0{,}5(3-0{,}5)=4{,}25$', 'Mỗi bước đi thẳng theo độ dốc lúc đó.']], h: 't32:de', q: ['t32:bt0'] },
    { t: ['t33'], p: 1, luot: 1, ten: 'Đường pha một chiều', thay: '$y\'=y(y-2)(4-y)$, hỏi về đâu.', ct: ["y'>0:\\text{ đi lên}\\qquad y'<0:\\text{ đi xuống}"], ky: [['mốc', 'chỗ $y\'=0$: ở đây là $0;2;4$']],
      mau: [['Bắt đầu ở 3: $3\\cdot1\\cdot1>0$ nên **đi lên tới mốc kế là 4**', 'Không bao giờ nhảy qua mốc. Hai bên cùng chảy vào thì mốc đó ổn.']], h: 't33:de', q: ['t33:bt0'] },
    { t: ['t34'], p: 1, luot: 1, ten: 'Hai loài cạnh tranh', thay: '$x\'=x(\\dots)$, $y\'=y(\\dots)$, số hạng $x$, $y$ trong ngoặc đều trừ.', ct: ['\\text{sống chung: hai ngoặc}=0'], ky: [['ngoặc', 'dương thì loài đó đông lên']],
      mau: [['$10-2x-y=0$ và $8-x-y=0$: bấm hệ, ra $(2;6)$', 'Cả hai dương mới sống chung được.'], ['Hỏi ai thắng: cho một loài sống một mình rồi **coi loài kia chen vào được không**', '$x\'=x(4-x-3y)$, $y\'=y(5-x-y)$: chỉ có $x$ thì $x=4$, ngoặc $y$ là $1>0$, $y$ chen được. Chỉ có $y$ thì $y=5$, ngoặc $x$ là $-11$, $x$ không chen được. $y$ thắng.']], h: 't34:de', q: ['t34:bt0'] },
    { t: ['t35'], p: 1, luot: 1, ten: 'Hai đạo quân', thay: '$x\'=-by$, $y\'=-ax$.', ct: ['ax^2-by^2=\\text{không đổi}'], ky: [['$a,b$', 'hỏa lực của $X$, của $Y$'], ['dấu', 'dương $X$ thắng, âm $Y$ thắng, 0 là hòa']],
      mau: [['$0{,}1\\cdot600^2-0{,}4\\cdot500^2=-64000$: $Y$ thắng, còn $\\sqrt{64000/0{,}4}=400$', 'Quân số được bình phương nên đông quan trọng hơn súng tốt.']], h: 't35:de', q: ['t35:bt0'] }
  ];

  function G() { var o = STORE.getState().on; return o.gio && typeof o.gio === 'object' ? o.gio : (o.gio = {}); }
  function ds() { var g = G(); return T.filter(function (c) { return c.t.some(function (t) { return g[t] || !PLAN.xong(t); }); }); }
  function xong(c) { var g = G(); return c.t.every(function (t) { return g[t]; }); }
  function ghi(k, v) { G()[k] = v; STORE.save(); }
  function phut(L) { return L.reduce(function (s, c) { return s + (xong(c) ? 0 : c.p); }, 0); }
  function con() { return TONG * 60 - (Date.now() - G().bd) / 1000; }
  function duong(c) { return '#gio/' + c.t[0]; }
  function ke(L, i) { for (var j = 1; j <= L.length; j++) { var c = L[(i + j) % L.length]; if (!xong(c)) return c; } return null; }
  function may(m) { return '<div class="gi-may"><code>' + CASIO.phim(m[0]).replace(/X/g, '<b>X</b>') + '</code><span><kbd>' + R.esc(m[1]) + '</kbd><strong>' + R.esc(m[2]) + '</strong></span></div>'; }
  var CACH = '<details class="gi-cach"><summary>Bấm SHIFT SOLVE sao?</summary><p>Gõ cả phương trình, chữ X bằng <kbd>ALPHA</kbd> <kbd>)</kbd>, dấu bằng <kbd>ALPHA</kbd> <kbd>CALC</kbd>. Rồi <kbd>SHIFT</kbd> <kbd>CALC</kbd>, máy hỏi X thì nhập một số cỡ đáp án, bấm <kbd>=</kbd>. Ra số lạ thì khỏi SOLVE, <kbd>CALC</kbd> từng đáp án vào.</p></details>';

  function dau(box) {
    var L = ds(), g = G(), n = L.filter(xong).length, k = ke(L, -1), chay = g.bd && con() > 0;
    function hang(M) { return '<ol class="gi-ds">' + M.map(function (c) { return '<li class="' + (xong(c) ? 'is-xong' : c === k ? 'is-ke' : '') + '"><a href="' + duong(c) + '"><i>' + (xong(c) ? '✓' : L.indexOf(c) + 1) + '</i><b>' + R.rich(c.ten) + '</b><em>' + c.p + ' phút</em></a></li>'; }).join('') + '</ol>'; }
    var A = L.filter(function (c) { return !c.luot; }), B = L.filter(function (c) { return c.luot; });
    box.innerHTML = '<div class="trang gi"><h1>1 tiếng cuối</h1><p class="loi">' + L.length + ' thẻ mày chưa học, thẻ trên dễ ra hơn thẻ dưới. Hết giờ giữa chừng thì bỏ phần dưới.</p>' +
      '<div class="card gi-dau"><div><b>' + n + '/' + L.length + '</b><span>' + (k ? 'còn ' + phut(L) + ' phút học' : 'xong hết rồi') + '</span></div>' + (k ? '<a class="btn btn-pri btn-to" data-bd href="' + duong(k) + '">' + (chay ? 'Học tiếp ▶' : 'Bắt đầu 60 phút ▶') + '</a>' : '<a class="btn btn-pri btn-to" href="#a4">Coi lại tờ phao ▶</a>') + '</div>' +
      (A.length ? '<h2 class="muc">Học kỹ</h2>' + hang(A) : '') + (B.length ? '<h2 class="muc">Lướt, mỗi thẻ 1 phút</h2>' + hang(B) : '') + '</div>';
    var b = box.querySelector('[data-bd]'); if (b) b.onclick = function () { if (!chay) ghi('bd', Date.now()); };
  }

  function the(box, c) {
    var L = ds(), i = L.indexOf(c), dung = {}, viz = [], iv, bd = Date.now();
    if (i < 0) { L = T; i = T.indexOf(c); }
    if (!G().bd || con() <= -3600) ghi('bd', Date.now());
    document.body.classList.add('is-run');
    box.innerHTML = '<div class="run is-gio"><header class="run-top"><div class="run-row"><a class="ib" href="#gio" aria-label="Thoát">✕</a><div class="run-ten">Thẻ ' + (i + 1) + '/' + L.length + ' <span class="nho" data-m></span></div><div class="run-phai"><b class="dh"></b></div></div><div class="tbar" role="timer"><i></i></div></header>' +
      '<section class="card gi-the"><h1>' + R.rich(c.ten) + '</h1><p class="gi-thay">' + R.rich(c.thay) + '</p><div class="gi-ct">' + c.ct.map(function (x) { return R.toan(x); }).join('') + '</div><dl class="gi-ky">' + c.ky.map(function (k) { return '<div><dt>' + R.rich(k[0]) + '</dt><dd>' + R.rich(k[1]) + '</dd></div>'; }).join('') + '</dl></section>' +
      '<section class="card gi-the"><h2 class="muc">Làm sao</h2><ol class="gi-mau">' + c.mau.map(function (m) { return '<li><p>' + R.rich(m[0]) + '</p><small>' + R.rich(m[1]) + '</small></li>'; }).join('') + '</ol>' + (c.may ? c.may.map(may).join('') + CACH : '') + '<div class="hinh" data-h></div></section>' +
      c.q.map(function (q) { return '<section class="card gi-q" data-q="' + q + '"></section>'; }).join('') + '</div>' +
      '<footer class="run-bar" id="run-bar"><button type="button" class="btn btn-ghost btn-lui" data-l aria-label="Thẻ trước"' + (i ? '' : ' disabled') + '>◀</button><button type="button" class="btn btn-ghost btn-ic" data-n><i>✎</i><span>Nháp</span></button><span class="gian"></span><button type="button" class="btn btn-ghost" data-s>Để sau</button><button type="button" class="btn btn-pri btn-to" data-ke>Xong, thẻ kế ▶</button></footer>';
    function $(s) { return box.querySelector(s); }
    if (c.h) viz.push(R.hinh($('[data-h]'), c.h, 99)); else $('[data-h]').hidden = true;
    function gan(q) { if (window.SCRATCH) SCRATCH.attach({ qid: R.khoaNhap(q.qid), topicId: q.tid, phan: q.phan, text: q.text + (q.cho_them ? '\n\n' + q.cho_them : '') + (q.bang ? '\n\n' + q.bang : '') }); }
    var dangQ = 0;
    c.q.forEach(function (id, n) {
      var q = R.cau(id), x = R.xaoCau(q), el = $('[data-q="' + id + '"]'), t0 = Date.now(), v, coHinh = !!q.bang || /trong hình/.test(q.text);
      el.innerHTML = '<div class="q-nhan"><b class="q-stt">Thử ' + (n + 1) + '<small>/' + c.q.length + '</small></b>' + (q.that ? '<span class="tag is-that">Đề thật ' + q.that + '</span>' : '') + SOTAY.the(q.qid) + '</div><div class="q-text">' + R.para(q.text) + '</div>' + (q.cho_them ? '<div class="q-them">' + R.para(q.cho_them) + '</div>' : '') + '<div class="hinh"></div>' +
        '<div class="choice-list' + (x.op.some(function (p) { return p[1].replace(/\\[a-z]+|[${}\\]/gi, '').length > 34; }) ? ' is-dai' : '') + '">' + x.op.map(function (p) { return '<button type="button" class="choice-btn" data-opt="' + p[0] + '"><b>' + p[0] + '</b><span>' + R.rich(p[1]) + '</span></button>'; }).join('') + '</div><div class="gi-giai" hidden></div>';
      var hEl = el.querySelector('.hinh');
      if (coHinh) viz.push(v = R.hinh(hEl, id, 0)); else hEl.hidden = true;
      el.querySelectorAll('.choice-btn').forEach(function (b) {
        b.onclick = function () {
          var k = b.getAttribute('data-opt'), ok = k === x.da, sec = Math.round((Date.now() - Math.max(t0, bdQ)) / 1000);
          el.classList.add('is-xong');
          el.querySelectorAll('.choice-btn').forEach(function (z) { var o = z.getAttribute('data-opt'); z.disabled = true; if (o === x.da) z.classList.add('is-correct'); else if (o === k) z.classList.add('is-wrong'); });
          STORE.recordAttempt({ qid: q.qid, tid: q.tid, correct: ok, onTime: sec <= R.giay(q), conf: 'chac', sec: sec });
          if (ok) { dung[q.tid] = 1; STORE.addXp(10); }
          if (window.SCRATCH) SCRATCH.onAnswered();
          var g = el.querySelector('.gi-giai'); g.hidden = false;
          g.innerHTML = '<p class="gi-kq ' + (ok ? 'is-ok' : 'is-bad') + '">' + (ok ? 'Đúng.' : 'Sai, đáp án ' + x.da + '.') + '</p>' + (c.sau && c.sau[id] ? may(c.sau[id]) : '') + '<p>' + R.rich(x.chot) + '</p>' + (DON.co(id) ? '<details' + (ok ? '' : ' open') + '><summary>Coi giải</summary>' + DON.ve(q, x) + '</details>' : '');
          if (v) v.step(99, true);
          R.vua(g); bdQ = Date.now(); dangQ = n + 1;
          var s = c.q[dangQ]; if (s) gan(R.cau(s));
        };
      });
    });
    var bdQ = bd; gan(R.cau(c.q[0]));
    R.vua(box); window.scrollTo(0, 0);
    function tick() {
      var s = con(), f = Math.max(0, s / (TONG * 60)), m = (Date.now() - bd) / 1000, r = $('.run'); if (!r) return;
      $('.tbar i').style.transform = 'scaleX(' + f.toFixed(4) + ')';
      r.setAttribute('data-gio', s < 0 ? 'het' : f < .1 ? 'nguy' : f < .25 ? 'gap' : 'on');
      $('.dh').textContent = s >= 0 ? R.gio(Math.ceil(s)) : '+' + R.gio(-s);
      var e = $('[data-m]'); e.textContent = 'thẻ này ' + R.gio(m) + ' / ' + c.p + ':00'; e.classList.toggle('t-bad', m > c.p * 60);
    }
    tick(); iv = setInterval(tick, 500);
    function qua() { var k = ke(ds(), ds().indexOf(c)); location.hash = k && k !== c ? duong(k) : '#gio'; }
    $('[data-n]').onclick = function () { if (window.SCRATCH) SCRATCH.open(); var e = $('[data-q="' + c.q[Math.min(dangQ, c.q.length - 1)] + '"]'); setTimeout(function () { var r = $('.run'); if (!r) return; var y = e.getBoundingClientRect().top - $('.run-top').offsetHeight - 10; if (getComputedStyle(r).overflowY === 'auto') r.scrollTop += y; else window.scrollBy(0, y); }, 120); };
    $('[data-l]').onclick = function () { location.hash = duong(L[i - 1]); };
    $('[data-s]').onclick = qua;
    $('[data-ke]').onclick = function () {
      c.t.forEach(function (t) { ghi(t, 1); if (dung[t]) STORE.xongNac(t, 'v'); }); // chỉ tô xanh dạng khi có làm đúng câu của dạng đó
      qua();
    };
    return function () { clearInterval(iv); viz.forEach(function (z) { z.destroy(); }); document.body.classList.remove('is-run'); if (window.SCRATCH) SCRATCH.attach(null); };
  }
  window.VIEWS.gio = {
    T: T,
    render: function (box, ctx) { var c = T.filter(function (z) { return z.t[0] === ctx.sub; })[0]; return c ? the(box, c) : dau(box); },
    tram: function () { var L = ds(), n = L.filter(xong).length; return ['gio', '1 tiếng cuối: ' + L.length + ' dạng chưa học', n ? 'xong ' + n + '/' + L.length : 'công thức chung, SHIFT SOLVE, dễ ra trước', phut(L), !L.length || n >= L.length, '#gio']; }
  };
})();
