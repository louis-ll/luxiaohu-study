// ============================================================================
// 陸小虎學習站 — 國小一～六年級數學課程與動態題庫引擎 (math.js)
// 依據台灣 108 課綱 / 115 上學期 康軒版、南一版、翰林版單元編排
// ============================================================================

const MATH_TOPICS = {
  count10: {
    summary: ["數數時可以一個一個數，也可以兩個兩個數。", "比大小時，「>」表示大於，「<」表示小於，「=」表示等於。"],
    example: "陸小虎有 6 顆草莓，再多拿 3 顆，數數看合起來有 9 顆。"
  },
  split10: {
    summary: ["10 可以分成 1和9、2和8、3和7、4和6、5和5。", "熟記「湊十」好朋友，算加減法會變得超級快！"],
    example: "10 可以分成 7 和 3，所以 7 + 3 = 10。"
  },
  add10: {
    summary: ["把兩個數量「合起來」或「增加」要用加法（+）。", "可以先記住較大的數，再往後數幾下算出答案。"],
    example: "5 + 4 = 9（從 5 往後數 4 下：6、7、8、9）。"
  },
  sub10: {
    summary: ["「拿走」、「吃掉」或「比較多幾個」要用減法（−）。", "算完後可以用加法倒推檢查對不對！"],
    example: "9 − 4 = 5（檢查：5 + 4 = 9，答對了！）。"
  },
  clock_hour: {
    summary: ["時鐘上短短的是「時針」，長長的是「分針」。", "分針指著 12 是整點；分針指著 6 是「半」（30 分）。"],
    example: "短針指著 8、長針指著 12，現在是 8 點鐘。"
  },
  num200: {
    summary: ["10 個一是一十，10 個十是一百。", "比較三位數大小時，先比「百位」，再比「十位」，最後比「個位」。"],
    example: "1 個百、4 個十和 7 個一合起來是 147。"
  },
  addsub2: {
    summary: ["直式加減法要把「個位對個位、十位對十位」。", "個位相加滿 10 要進 1 到十位；不夠減時要向十位借 1 當 10。"],
    example: "48 + 27：個位 8+7=15（寫5進1），十位 4+2+1=7，答案 75。"
  },
  length_cm: {
    summary: ["測量長度時，物品的一端要對齊直尺的 0 刻度。", "1 公尺 = 100 公分；算總長用加法，算相差多少用減法。"],
    example: "鉛筆從刻度 2 量到刻度 15，長度是 15 − 2 = 13 公分。"
  },
  mul_basic: {
    summary: ["乘法就是「相同數字連加」的簡便寫法。", "「每盤 4 顆，有 6 盤」寫成 4 × 6 = 24（被乘數在前面）。"],
    example: "7 × 8 = 56，熟背九九乘法表，乘除法都難不倒！"
  },
  clock_hm: {
    summary: ["分針每走 1 大格是 5 分鐘，走一圈 12 大格是 60 分鐘（1 小時）。", "看時間先看短針剛走過哪個數字，再算長針走了幾分鐘。"],
    example: "短針過 3、長針指著 4（4 × 5 = 20），現在是 3 時 20 分。"
  },
  twostep_addsub: {
    summary: ["兩步驟應用題要照題目順序一步一步列式，不要跳太快。", "可以先算「買了多少」或「剩下多少」，再算第二步。"],
    example: "原本 52 張貼紙，送出 18 張又買 25 張：52 − 18 = 34，34 + 25 = 59。"
  },
  num10000: {
    summary: ["10 個百是一千，10 個千是一萬。", "讀四位數時，中間連續有 0 只讀一個零，末尾的 0 不讀。"],
    example: "3058 讀作「三千零五十八」，千位是 3、百位是 0。"
  },
  addsub4: {
    summary: ["四位數直式加減從「個位」開始算起，逐位進位或退位。", "遇到中間有 0 需要連續借位時，記得做小記號才不會算錯！"],
    example: "3405 − 1628 = 1777（可用 1777 + 1628 = 3405 驗算）。"
  },
  mul3x1: {
    summary: ["三位數乘以一位數，用乘數依序乘個位、十位、百位，滿十進位。", "十位是 0 時，記得加上前一位進來的數字。"],
    example: "245 × 3 = 735。"
  },
  div_rem: {
    summary: ["除法分裝時，「餘數一定要比除數小」！", "驗算公式：商 × 除數 + 餘數 = 被除數。"],
    example: "38 ÷ 5 = 7 … 3（驗算：7 × 5 + 3 = 38，餘數 3 < 5）。"
  },
  angle_type: {
    summary: ["比直角（90°）小的角叫「銳角」，等於 90° 叫「直角」，比 90° 大且小於 180° 叫「鈍角」。", "角的大小和邊的張開程度有關，和邊畫多長無關。"],
    example: "時鐘 3 點整時，時針與分針夾角剛好是 90° 直角。"
  },
  frac_visual: {
    summary: ["把一個披薩「平分」成幾份，分母就是總份數，分子就是拿到的份數。", "同分母分數相加減，分母不變，分子直接相加減。"],
    example: "把披薩平分成 8 片，吃掉 3 片，就是吃了 3/8 個披薩。"
  },
  perimeter_rect: {
    summary: ["「周長」是圖形外圍一圈的總長度。", "長方形周長 = (長 + 寬) × 2；正方形周長 = 邊長 × 4。"],
    example: "長 9 公分、寬 5 公分的長方形，周長 = (9 + 5) × 2 = 28 公分。"
  },
  mul_multi: {
    summary: ["多位數乘法要對齊位值，乘以十位數時結果要往左移一格（補 0）。", "算完後可用估算檢查位數合不合理。"],
    example: "36 × 24 = 36 × 20 + 36 × 4 = 720 + 144 = 864。"
  },
  div_multi: {
    summary: ["除數是二位數時，可以先把除數看成最接近的整十數來估商。", "每算完一步都要確認餘數比除數小。"],
    example: "432 ÷ 18 = 24。"
  },
  triangle_angle: {
    summary: ["任何三角形的三個內角加起來永遠等於 180°！", "正三角形三個角都是 60°；等腰三角形兩個底角一樣大。"],
    example: "三角形兩個角是 50° 和 65°，第三個角 = 180° − 50° − 65° = 65°。"
  },
  four_ops: {
    summary: ["四則運算口訣：「括號先算，先乘除、後加減，由左到右」。", "看到括號 ( ) 時，無論裡面是加減還是乘除都要優先算！"],
    example: "24 + 6 × 5 = 24 + 30 = 54（不能先算 24 + 6！）。"
  },
  dec_addsub: {
    summary: ["小數加減法最重要的規則是：「小數點要對齊」！", "若位數不同，可以在小數點末尾補 0 幫助對齊計算。"],
    example: "3.45 + 1.8 = 3.45 + 1.80 = 5.25。"
  },
  gcd_lcm: {
    summary: ["「最大公因數」是同時能整除兩個數的最大整數（短除法左邊相乘）。", "「最小公倍數」是兩個數共同倍數中最小的正整數（短除法 L 形全乘）。"],
    example: "12 和 18 的最大公因數是 6，最小公倍數是 36。"
  },
  frac_addsub: {
    summary: ["異分母分數加減，要先找分母的最小公倍數進行「通分」。", "計算結果如果是假分數或可約分，記得化成最簡分數！"],
    example: "1/2 + 1/3 = 3/6 + 2/6 = 5/6。"
  },
  area_poly: {
    summary: ["平行四邊形面積 = 底 × 高；三角形面積 = 底 × 高 ÷ 2。", "梯形面積 = (上底 + 下底) × 高 ÷ 2（記得底和高要互相垂直！）。"],
    example: "底 12 公分、高 7 公分的三角形面積 = 12 × 7 ÷ 2 = 42 平方公分。"
  },
  frac_div: {
    summary: ["分數除法口訣：「除以一個分數，等於乘以它的倒數」。", "先交叉約分再相乘，數字變小就不容易算錯！"],
    example: "3/4 ÷ 3/8 = 3/4 × 8/3 = 2。"
  },
  dec_div: {
    summary: ["小數除法先把除數變成整數（除數與被除數小數點同向右移相同位數）。", "商的小數點要和移動後的被除數小數點對齊。"],
    example: "4.8 ÷ 0.6 = 48 ÷ 6 = 8。"
  },
  ratio: {
    summary: ["「比」寫作 a : b，「比值」是前項除以後項（a ÷ b）。", "比的前項與後項同乘或同除以同一個不為 0 的數，比值不變。"],
    example: "12 : 18 化成最簡整數比是 2 : 3，比值是 2/3。"
  },
  circle_area: {
    summary: ["圓周長 = 直徑 × 3.14 = 半徑 × 2 × 3.14。", "圓面積 = 半徑 × 半徑 × 3.14（注意題目給的是半徑還是直徑！）。"],
    example: "半徑 5 公分的圓，圓周長 = 10 × 3.14 = 31.4 公分，面積 = 25 × 3.14 = 78.5 平方公分。"
  },
  speed: {
    summary: ["速率三大公式：距離 = 速率 × 時間；速率 = 距離 ÷ 時間；時間 = 距離 ÷ 速率。", "計算前務必確認時間與距離的單位是否一致（例如：公尺/分、公里/時）。"],
    example: "陸小虎騎單車時速 12 公里，騎 3 小時共騎了 12 × 3 = 36 公里。"
  }
};

// 115上 台灣國小一～六年級 數學單元架構（康軒版、南一版、翰林版）
const MATH_CURRICULUM = {
  "康軒版": {
    "一年級": [
      { id: "mk1-1", tag: "一上・第 1 單元", title: "一、10以內的數", topic: "count10" },
      { id: "mk1-2", tag: "一上・第 2 單元", title: "二、比長短", topic: "length_cm" },
      { id: "mk1-3", tag: "一上・第 3 單元", title: "三、排順序、比多少", topic: "count10" },
      { id: "mk1-4", tag: "一上・第 4 單元", title: "四、分與合", topic: "split10" },
      { id: "mk1-5", tag: "一上・第 5 單元", title: "五、10以內的加法", topic: "add10" },
      { id: "mk1-6", tag: "一上・第 6 單元", title: "六、10以內的減法", topic: "sub10" },
      { id: "mk1-7", tag: "一上・第 7 單元", title: "七、30以內的數", topic: "num200" },
      { id: "mk1-8", tag: "一上・第 8 單元", title: "八、幾點鐘", topic: "clock_hour" }
    ],
    "二年級": [
      { id: "mk2-1", tag: "二上・第 1 單元", title: "一、200以內的數", topic: "num200" },
      { id: "mk2-2", tag: "二上・第 2 單元", title: "二、二位數的直式加減", topic: "addsub2" },
      { id: "mk2-3", tag: "二上・第 3 單元", title: "三、量長度", topic: "length_cm" },
      { id: "mk2-4", tag: "二上・第 4 單元", title: "四、加減關係與應用", topic: "addsub2" },
      { id: "mk2-5", tag: "二上・第 5 單元", title: "五、兩步驟的加減", topic: "twostep_addsub" },
      { id: "mk2-6", tag: "二上・第 6 單元", title: "六、2、5、4、8的乘法", topic: "mul_basic" },
      { id: "mk2-7", tag: "二上・第 7 單元", title: "七、幾時幾分", topic: "clock_hm" },
      { id: "mk2-8", tag: "二上・第 8 單元", title: "八、3、6、9、7的乘法", topic: "mul_basic" }
    ],
    "三年級": [
      { id: "mk3-1", tag: "三上・第 1 單元", title: "一、10000以內的數", topic: "num10000" },
      { id: "mk3-2", tag: "三上・第 2 單元", title: "二、四位數的加減", topic: "addsub4" },
      { id: "mk3-3", tag: "三上・第 3 單元", title: "三、公升和毫升／長度", topic: "length_cm" },
      { id: "mk3-4", tag: "三上・第 4 單元", title: "四、乘法", topic: "mul3x1" },
      { id: "mk3-5", tag: "三上・第 5 單元", title: "五、角與圓", topic: "angle_type" },
      { id: "mk3-6", tag: "三上・第 6 單元", title: "六、除法", topic: "div_rem" },
      { id: "mk3-7", tag: "三上・第 7 單元", title: "七、兩步驟加減估算", topic: "twostep_addsub" },
      { id: "mk3-8", tag: "三上・第 8 單元", title: "八、分數", topic: "frac_visual" },
      { id: "mk3-9", tag: "三上・第 9 單元", title: "九、周長", topic: "perimeter_rect" }
    ],
    "四年級": [
      { id: "mk4-1", tag: "四上・第 1 單元", title: "一、一億以內的數", topic: "num10000" },
      { id: "mk4-2", tag: "四上・第 2 單元", title: "二、整數的乘法", topic: "mul_multi" },
      { id: "mk4-3", tag: "四上・第 3 單元", title: "三、角度", topic: "angle_type" },
      { id: "mk4-4", tag: "四上・第 4 單元", title: "四、整數的除法", topic: "div_multi" },
      { id: "mk4-5", tag: "四上・第 5 單元", title: "五、三角形", topic: "triangle_angle" },
      { id: "mk4-6", tag: "四上・第 6 單元", title: "六、分數", topic: "frac_visual" },
      { id: "mk4-7", tag: "四上・第 7 單元", title: "七、整數四則運算", topic: "four_ops" },
      { id: "mk4-8", tag: "四上・第 8 單元", title: "八、小數", topic: "dec_addsub" },
      { id: "mk4-9", tag: "四上・第 9 單元", title: "九、周長與面積", topic: "perimeter_rect" }
    ],
    "五年級": [
      { id: "mk5-1", tag: "五上・第 1 單元", title: "一、多位小數與加減", topic: "dec_addsub" },
      { id: "mk5-2", tag: "五上・第 2 單元", title: "二、因數與公因數", topic: "gcd_lcm" },
      { id: "mk5-3", tag: "五上・第 3 單元", title: "三、倍數與公倍數", topic: "gcd_lcm" },
      { id: "mk5-4", tag: "五上・第 4 單元", title: "四、擴分、約分和通分", topic: "frac_addsub" },
      { id: "mk5-5", tag: "五上・第 5 單元", title: "五、多邊形與扇形", topic: "triangle_angle" },
      { id: "mk5-6", tag: "五上・第 6 單元", title: "六、異分母分數的加減", topic: "frac_addsub" },
      { id: "mk5-7", tag: "五上・第 7 單元", title: "七、整數四則運算", topic: "four_ops" },
      { id: "mk5-8", tag: "五上・第 8 單元", title: "八、面積", topic: "area_poly" }
    ],
    "六年級": [
      { id: "mk6-1", tag: "六上・第 1 單元", title: "一、最大公因數與最小公倍數", topic: "gcd_lcm" },
      { id: "mk6-2", tag: "六上・第 2 單元", title: "二、分數除法", topic: "frac_div" },
      { id: "mk6-3", tag: "六上・第 3 單元", title: "三、數量關係", topic: "four_ops" },
      { id: "mk6-4", tag: "六上・第 4 單元", title: "四、小數除法", topic: "dec_div" },
      { id: "mk6-5", tag: "六上・第 5 單元", title: "五、比、比值與成正比", topic: "ratio" },
      { id: "mk6-6", tag: "六上・第 6 單元", title: "六、圓周長與扇形周長", topic: "circle_area" },
      { id: "mk6-7", tag: "六上・第 7 單元", title: "七、圓面積與扇形面積", topic: "circle_area" },
      { id: "mk6-8", tag: "六上・第 8 單元", title: "八、認識速率", topic: "speed" }
    ]
  },
  "南一版": {
    "一年級": [
      { id: "mn1-1", tag: "一上・第 1 單元", title: "一、數到10", topic: "count10" },
      { id: "mn1-2", tag: "一上・第 2 單元", title: "二、比長短", topic: "length_cm" },
      { id: "mn1-3", tag: "一上・第 3 單元", title: "三、分與合", topic: "split10" },
      { id: "mn1-4", tag: "一上・第 4 單元", title: "四、10以內的加法", topic: "add10" },
      { id: "mn1-5", tag: "一上・第 5 單元", title: "五、10以內的減法", topic: "sub10" },
      { id: "mn1-6", tag: "一上・第 6 單元", title: "六、數到30", topic: "num200" },
      { id: "mn1-7", tag: "一上・第 7 單元", title: "七、認識時鐘", topic: "clock_hour" }
    ],
    "二年級": [
      { id: "mn2-1", tag: "二上・第 1 單元", title: "一、數到300", topic: "num200" },
      { id: "mn2-2", tag: "二上・第 2 單元", title: "二、二位數的加減", topic: "addsub2" },
      { id: "mn2-3", tag: "二上・第 3 單元", title: "三、幾公分", topic: "length_cm" },
      { id: "mn2-4", tag: "二上・第 4 單元", title: "四、加減的應用", topic: "twostep_addsub" },
      { id: "mn2-5", tag: "二上・第 5 單元", title: "五、幾點幾分", topic: "clock_hm" },
      { id: "mn2-6", tag: "二上・第 6 單元", title: "六、乘法(一)", topic: "mul_basic" },
      { id: "mn2-7", tag: "二上・第 7 單元", title: "七、乘法(二)", topic: "mul_basic" }
    ],
    "三年級": [
      { id: "mn3-1", tag: "三上・第 1 單元", title: "一、數到10000", topic: "num10000" },
      { id: "mn3-2", tag: "三上・第 2 單元", title: "二、四位數的加減", topic: "addsub4" },
      { id: "mn3-3", tag: "三上・第 3 單元", title: "三、乘法", topic: "mul3x1" },
      { id: "mn3-4", tag: "三上・第 4 單元", title: "四、幾毫米", topic: "length_cm" },
      { id: "mn3-5", tag: "三上・第 5 單元", title: "五、角、正方形和長方形", topic: "angle_type" },
      { id: "mn3-6", tag: "三上・第 6 單元", title: "六、除法", topic: "div_rem" },
      { id: "mn3-7", tag: "三上・第 7 單元", title: "七、分數", topic: "frac_visual" },
      { id: "mn3-8", tag: "三上・第 8 單元", title: "八、周界和周長", topic: "perimeter_rect" }
    ],
    "四年級": [
      { id: "mn4-1", tag: "四上・第 1 單元", title: "一、一億以內的數", topic: "num10000" },
      { id: "mn4-2", tag: "四上・第 2 單元", title: "二、乘法", topic: "mul_multi" },
      { id: "mn4-3", tag: "四上・第 3 單元", title: "三、角度", topic: "angle_type" },
      { id: "mn4-4", tag: "四上・第 4 單元", title: "四、除法", topic: "div_multi" },
      { id: "mn4-5", tag: "四上・第 5 單元", title: "五、三角形", topic: "triangle_angle" },
      { id: "mn4-6", tag: "四上・第 6 單元", title: "六、分數", topic: "frac_visual" },
      { id: "mn4-7", tag: "四上・第 7 單元", title: "七、兩步驟問題與併式", topic: "four_ops" },
      { id: "mn4-8", tag: "四上・第 8 單元", title: "八、二位小數", topic: "dec_addsub" }
    ],
    "五年級": [
      { id: "mn5-1", tag: "五上・第 1 單元", title: "一、多位小數", topic: "dec_addsub" },
      { id: "mn5-2", tag: "五上・第 2 單元", title: "二、因數和倍數", topic: "gcd_lcm" },
      { id: "mn5-3", tag: "五上・第 3 單元", title: "三、多邊形", topic: "triangle_angle" },
      { id: "mn5-4", tag: "五上・第 4 單元", title: "四、擴分、約分和通分", topic: "frac_addsub" },
      { id: "mn5-5", tag: "五上・第 5 單元", title: "五、異分母分數的加減", topic: "frac_addsub" },
      { id: "mn5-6", tag: "五上・第 6 單元", title: "六、整數四則計算", topic: "four_ops" },
      { id: "mn5-7", tag: "五上・第 7 單元", title: "七、面積", topic: "area_poly" }
    ],
    "六年級": [
      { id: "mn6-1", tag: "六上・第 1 單元", title: "一、質因數分解和短除法", topic: "gcd_lcm" },
      { id: "mn6-2", tag: "六上・第 2 單元", title: "二、分數的除法", topic: "frac_div" },
      { id: "mn6-3", tag: "六上・第 3 單元", title: "三、小數的除法", topic: "dec_div" },
      { id: "mn6-4", tag: "六上・第 4 單元", title: "四、比和比值", topic: "ratio" },
      { id: "mn6-5", tag: "六上・第 5 單元", title: "五、圓周率和圓面積", topic: "circle_area" },
      { id: "mn6-6", tag: "六上・第 6 單元", title: "六、速率", topic: "speed" }
    ]
  },
  "翰林版": {
    "一年級": [
      { id: "mh1-1", tag: "一上・第 1 單元", title: "一、10以內的數", topic: "count10" },
      { id: "mh1-2", tag: "一上・第 2 單元", title: "二、比長短", topic: "length_cm" },
      { id: "mh1-3", tag: "一上・第 3 單元", title: "三、分與合", topic: "split10" },
      { id: "mh1-4", tag: "一上・第 4 單元", title: "四、10以內的加法", topic: "add10" },
      { id: "mh1-5", tag: "一上・第 5 單元", title: "五、10以內的減法", topic: "sub10" },
      { id: "mh1-6", tag: "一上・第 6 單元", title: "六、30以內的數", topic: "num200" },
      { id: "mh1-7", tag: "一上・第 7 單元", title: "七、幾點鐘", topic: "clock_hour" }
    ],
    "二年級": [
      { id: "mh2-1", tag: "二上・第 1 單元", title: "一、200以內的數", topic: "num200" },
      { id: "mh2-2", tag: "二上・第 2 單元", title: "二、二位數的加減法", topic: "addsub2" },
      { id: "mh2-3", tag: "二上・第 3 單元", title: "三、認識公分", topic: "length_cm" },
      { id: "mh2-4", tag: "二上・第 4 單元", title: "四、加減應用", topic: "twostep_addsub" },
      { id: "mh2-5", tag: "二上・第 5 單元", title: "五、乘法(一)", topic: "mul_basic" },
      { id: "mh2-6", tag: "二上・第 6 單元", title: "六、幾點幾分", topic: "clock_hm" },
      { id: "mh2-7", tag: "二上・第 7 單元", title: "七、乘法(二)", topic: "mul_basic" }
    ],
    "三年級": [
      { id: "mh3-1", tag: "三上・第 1 單元", title: "一、10000以內的數", topic: "num10000" },
      { id: "mh3-2", tag: "三上・第 2 單元", title: "二、角與形狀", topic: "angle_type" },
      { id: "mh3-3", tag: "三上・第 3 單元", title: "三、10000以內的加減", topic: "addsub4" },
      { id: "mh3-4", tag: "三上・第 4 單元", title: "四、乘法", topic: "mul3x1" },
      { id: "mh3-5", tag: "三上・第 5 單元", title: "五、毫米與數線", topic: "length_cm" },
      { id: "mh3-6", tag: "三上・第 6 單元", title: "六、除法", topic: "div_rem" },
      { id: "mh3-7", tag: "三上・第 7 單元", title: "七、分數", topic: "frac_visual" },
      { id: "mh3-8", tag: "三上・第 8 單元", title: "八、圓與周長", topic: "perimeter_rect" }
    ],
    "四年級": [
      { id: "mh4-1", tag: "四上・第 1 單元", title: "一、一億以內的數", topic: "num10000" },
      { id: "mh4-2", tag: "四上・第 2 單元", title: "二、乘法", topic: "mul_multi" },
      { id: "mh4-3", tag: "四上・第 3 單元", title: "三、角度", topic: "angle_type" },
      { id: "mh4-4", tag: "四上・第 4 單元", title: "四、假分數與帶分數", topic: "frac_visual" },
      { id: "mh4-5", tag: "四上・第 5 單元", title: "五、除法", topic: "div_multi" },
      { id: "mh4-6", tag: "四上・第 6 單元", title: "六、三角形與全等", topic: "triangle_angle" },
      { id: "mh4-7", tag: "四上・第 7 單元", title: "七、整數四則", topic: "four_ops" },
      { id: "mh4-8", tag: "四上・第 8 單元", title: "八、小數", topic: "dec_addsub" }
    ],
    "五年級": [
      { id: "mh5-1", tag: "五上・第 1 單元", title: "一、倍數與因數", topic: "gcd_lcm" },
      { id: "mh5-2", tag: "五上・第 2 單元", title: "二、平面圖形", topic: "triangle_angle" },
      { id: "mh5-3", tag: "五上・第 3 單元", title: "三、公倍數與公因數", topic: "gcd_lcm" },
      { id: "mh5-4", tag: "五上・第 4 單元", title: "四、擴分、約分與加減", topic: "frac_addsub" },
      { id: "mh5-5", tag: "五上・第 5 單元", title: "五、整數四則運算", topic: "four_ops" },
      { id: "mh5-6", tag: "五上・第 6 單元", title: "六、面積", topic: "area_poly" },
      { id: "mh5-7", tag: "五上・第 7 單元", title: "七、多位小數加減", topic: "dec_addsub" }
    ],
    "六年級": [
      { id: "mh6-1", tag: "六上・第 1 單元", title: "一、最大公因數與最小公倍數", topic: "gcd_lcm" },
      { id: "mh6-2", tag: "六上・第 2 單元", title: "二、分數除法", topic: "frac_div" },
      { id: "mh6-3", tag: "六上・第 3 單元", title: "三、小數除法", topic: "dec_div" },
      { id: "mh6-4", tag: "六上・第 4 單元", title: "四、比與比值", topic: "ratio" },
      { id: "mh6-5", tag: "六上・第 5 單元", title: "五、圓周長與圓面積", topic: "circle_area" },
      { id: "mh6-6", tag: "六上・第 6 單元", title: "六、速率", topic: "speed" }
    ]
  }
};

// ============================================================================
// SVG Visual Helpers (時鐘、分數圓餅圖、角、長方形周長、三角形/梯形面積)
// ============================================================================
function svgClock(hour, min) {
  const hAngle = ((hour % 12) + min / 60) * 30 - 90;
  const mAngle = min * 6 - 90;
  const hx = 60 + 26 * Math.cos((hAngle * Math.PI) / 180);
  const hy = 60 + 26 * Math.sin((hAngle * Math.PI) / 180);
  const mx = 60 + 40 * Math.cos((mAngle * Math.PI) / 180);
  const my = 60 + 40 * Math.sin((mAngle * Math.PI) / 180);
  let ticks = "";
  for (let i = 1; i <= 12; i++) {
    const a = (i * 30 - 90) * (Math.PI / 180);
    const tx = 60 + 45 * Math.cos(a);
    const ty = 60 + 45 * Math.sin(a);
    ticks += `<text x="${tx.toFixed(1)}" y="${(ty + 4).toFixed(1)}" text-anchor="middle" font-size="11" font-weight="700" fill="#534545">${i}</text>`;
  }
  return `<svg viewBox="0 0 120 120" width="136" height="136" style="display:block;margin:0 auto;">
    <circle cx="60" cy="60" r="56" fill="#fffcf8" stroke="#534545" stroke-width="3"/>
    ${ticks}
    <line x1="60" y1="60" x2="${hx.toFixed(1)}" y2="${hy.toFixed(1)}" stroke="#d5392f" stroke-width="4.5" stroke-linecap="round"/>
    <line x1="60" y1="60" x2="${mx.toFixed(1)}" y2="${my.toFixed(1)}" stroke="#3155a2" stroke-width="3" stroke-linecap="round"/>
    <circle cx="60" cy="60" r="4" fill="#534545"/>
  </svg>`;
}

function svgFractionPie(num, den) {
  let slices = "";
  for (let i = 0; i < den; i++) {
    const a1 = ((i / den) * 360 - 90) * (Math.PI / 180);
    const a2 = (((i + 1) / den) * 360 - 90) * (Math.PI / 180);
    const x1 = 60 + 50 * Math.cos(a1);
    const y1 = 60 + 50 * Math.sin(a1);
    const x2 = 60 + 50 * Math.cos(a2);
    const y2 = 60 + 50 * Math.sin(a2);
    const large = 1 / den > 0.5 ? 1 : 0;
    const fill = i < num ? "#eddf4a" : "#ffffff";
    slices += `<path d="M60,60 L${x1.toFixed(1)},${y1.toFixed(1)} A50,50 0 ${large},1 ${x2.toFixed(1)},${y2.toFixed(1)} Z" fill="${fill}" stroke="#534545" stroke-width="1.8"/>`;
  }
  return `<svg viewBox="0 0 120 120" width="128" height="128" style="display:block;margin:0 auto;">${slices}</svg>`;
}

function svgAngle(deg) {
  const rad = (deg * Math.PI) / 180;
  const x2 = 30 + 82 * Math.cos(rad);
  const y2 = 95 - 82 * Math.sin(rad);
  const arcX = 30 + 26 * Math.cos(rad);
  const arcY = 95 - 26 * Math.sin(rad);
  return `<svg viewBox="0 0 150 115" width="160" height="118" style="display:block;margin:0 auto;">
    <line x1="30" y1="95" x2="122" y2="95" stroke="#534545" stroke-width="3" stroke-linecap="round"/>
    <line x1="30" y1="95" x2="${x2.toFixed(1)}" y2="${y2.toFixed(1)}" stroke="#d5392f" stroke-width="3" stroke-linecap="round"/>
    ${deg === 90
      ? `<rect x="30" y="79" width="16" height="16" fill="none" stroke="#3155a2" stroke-width="2"/>`
      : `<path d="M56,95 A26,26 0 0,0 ${arcX.toFixed(1)},${arcY.toFixed(1)}" fill="none" stroke="#3155a2" stroke-width="2.2"/>`}
    <text x="72" y="88" font-size="13" font-weight="700" fill="#3155a2">${deg}°</text>
  </svg>`;
}

function svgRect(w, h) {
  return `<svg viewBox="0 0 180 110" width="180" height="110" style="display:block;margin:0 auto;">
    <rect x="35" y="20" width="110" height="62" fill="#e6f6f5" stroke="#534545" stroke-width="2.5" rx="3"/>
    <text x="90" y="15" text-anchor="middle" font-size="13" font-weight="700" fill="#534545">${w} 公分</text>
    <text x="152" y="55" font-size="13" font-weight="700" fill="#d5392f">${h} 公分</text>
  </svg>`;
}

function svgTriangleArea(base, height) {
  return `<svg viewBox="0 0 180 112" width="180" height="112" style="display:block;margin:0 auto;">
    <polygon points="30,88 150,88 85,18" fill="#fdeee4" stroke="#534545" stroke-width="2.5"/>
    <line x1="85" y1="18" x2="85" y2="88" stroke="#d5392f" stroke-width="2" stroke-dasharray="4,3"/>
    <text x="90" y="105" text-anchor="middle" font-size="13" font-weight="700" fill="#534545">底 ${base} 公分</text>
    <text x="92" y="60" font-size="13" font-weight="700" fill="#d5392f">高 ${height} 公分</text>
  </svg>`;
}

// ============================================================================
// Dynamic Infinite Problem Generator
// ============================================================================
function randInt(min, max) {
  return Math.floor(Math.random() * (max - min + 1)) + min;
}
function gcd(a, b) { return b === 0 ? a : gcd(b, a % b); }
function lcm(a, b) { return (a * b) / gcd(a, b); }

function makeNumericChoices(ans, step = 1, isFloat = false) {
  const set = new Set([String(ans)]);
  const offsets = [-3, -2, -1, 1, 2, 3, -10, 10, -5, 5];
  while (set.size < 4) {
    const off = offsets[Math.floor(Math.random() * offsets.length)] * step;
    let cand = isFloat ? Number((Number(ans) + off).toFixed(2)) : Number(ans) + off;
    if (cand > 0) set.add(String(cand));
    else set.add(String(Math.abs(cand) + randInt(1, 5)));
  }
  return [...set].sort(() => Math.random() - 0.5);
}

function generateMathProblem(topic) {
  switch (topic) {
    case "count10": {
      const a = randInt(2, 9), b = randInt(1, 9);
      if (a === b) return generateMathProblem("count10");
      const sym = a > b ? ">" : "<";
      return {
        prompt: `比一比大小：${a} □ ${b}，框框裡應該填入哪一個符號？`,
        answer: sym,
        choices: [">", "<", "="],
        explain: `${a} ${a > b ? "比" : "比"} ${b} ${a > b ? "大" : "小"}，所以填入「${sym}」。`
      };
    }
    case "split10": {
      const a = randInt(1, 9);
      const ans = 10 - a;
      return {
        prompt: `陸小虎要把 10 顆糖果分給兩個好朋友，左邊分了 ${a} 顆，右邊還有幾顆？`,
        answer: String(ans),
        choices: makeNumericChoices(ans, 1),
        explain: `10 可以分成 ${a} 和 ${ans}（${a} + ${ans} = 10）。`
      };
    }
    case "add10": {
      const a = randInt(2, 8), b = randInt(1, 10 - a);
      const ans = a + b;
      return {
        prompt: `算算看：${a} + ${b} = ？`,
        answer: String(ans),
        choices: makeNumericChoices(ans, 1),
        explain: `把 ${a} 和 ${b} 合起來，一共有 ${ans}。`
      };
    }
    case "sub10": {
      const a = randInt(5, 10), b = randInt(1, a - 1);
      const ans = a - b;
      return {
        prompt: `盤子裡有 ${a} 塊餅乾，陸小虎吃掉了 ${b} 塊，還剩下幾塊？`,
        answer: String(ans),
        choices: makeNumericChoices(ans, 1),
        explain: `${a} − ${b} = ${ans}（驗算：${ans} + ${b} = ${a}）。`
      };
    }
    case "clock_hour": {
      const h = randInt(1, 12);
      const half = Math.random() < 0.5;
      const ans = half ? `${h}點半` : `${h}點鐘`;
      const cSet = new Set([ans, `${(h % 12) + 1}點鐘`, `${(h % 12) + 1}點半`, `${((h + 1) % 12) + 1}點鐘`]);
      return {
        prompt: "看一看時鐘，現在是幾點？",
        svg: svgClock(h, half ? 30 : 0),
        answer: ans,
        choices: [...cSet].slice(0, 4).sort(() => Math.random() - 0.5),
        explain: `短針指著 ${h}${half ? " 和下一格之間，長針指著 6，所以是 " + ans : "，長針指著 12，所以是 " + ans}。`
      };
    }
    case "num200": {
      const h = randInt(1, 2), t = randInt(0, 9), o = randInt(1, 9);
      const ans = h * 100 + t * 10 + o;
      return {
        prompt: `${h} 個百、${t} 個十和 ${o} 個一合起來是多少？`,
        answer: String(ans),
        choices: makeNumericChoices(ans, 10),
        explain: `${h}00 + ${t}0 + ${o} = ${ans}。`
      };
    }
    case "addsub2": {
      const isAdd = Math.random() < 0.5;
      const a = randInt(28, 79), b = randInt(14, isAdd ? 95 - a + 20 : a - 12);
      const ans = isAdd ? a + b : a - b;
      return {
        prompt: `用直式算算看：${a} ${isAdd ? "+" : "−"} ${b} = ？`,
        answer: String(ans),
        choices: makeNumericChoices(ans, 1),
        explain: `${a} ${isAdd ? "+" : "−"} ${b} = ${ans}。記得個位對個位、十位對十位！`
      };
    }
    case "length_cm": {
      const start = randInt(2, 6), len = randInt(5, 14);
      const end = start + len;
      return {
        prompt: `陸小虎用斷掉的尺量彩色筆，筆尾對齊刻度 ${start} 公分，筆尖指著刻度 ${end} 公分，這枝筆長幾公分？`,
        answer: String(len),
        choices: makeNumericChoices(len, 1),
        explain: `從刻度 ${start} 到 ${end}，長度 = ${end} − ${start} = ${len} 公分。`
      };
    }
    case "mul_basic": {
      const a = randInt(2, 9), b = randInt(2, 9);
      const ans = a * b;
      return {
        prompt: `每盒彩色筆有 ${a} 枝，陸小虎買了 ${b} 盒，一共有幾枝彩色筆？`,
        answer: String(ans),
        choices: makeNumericChoices(ans, a),
        explain: `${a} × ${b} = ${ans} 枝。`
      };
    }
    case "clock_hm": {
      const h = randInt(1, 12), m = randInt(1, 11) * 5;
      const ans = `${h}時${m}分`;
      const set = new Set([ans, `${h}時${(m + 5) % 60 || 5}分`, `${(h % 12) + 1}時${m}分`, `${h}時${Math.max(5, m - 10)}分`]);
      return {
        prompt: "看時鐘寫出正確時刻：",
        svg: svgClock(h, m),
        answer: ans,
        choices: [...set].slice(0, 4).sort(() => Math.random() - 0.5),
        explain: `短針走過 ${h}，長針指著 ${m / 5}（${m / 5} × 5 = ${m} 分），所以是 ${ans}。`
      };
    }
    case "twostep_addsub": {
      const start = randInt(40, 85), lost = randInt(12, 28), gain = randInt(11, 32);
      const ans = start - lost + gain;
      return {
        prompt: `陸小虎原本有 ${start} 張貼紙，送給妹妹 ${lost} 張後，爸爸又獎勵他 ${gain} 張，現在有幾張？`,
        answer: String(ans),
        choices: makeNumericChoices(ans, 2),
        explain: `第一步：${start} − ${lost} = ${start - lost}；第二步：${start - lost} + ${gain} = ${ans} 張。`
      };
    }
    case "num10000": {
      const th = randInt(1, 8), hu = randInt(0, 9), te = randInt(1, 9), on = randInt(1, 9);
      const n = th * 1000 + hu * 100 + te * 10 + on;
      const add = randInt(1, 3) * 1000;
      const ans = n + add;
      return {
        prompt: `比 ${n} 多 ${add} 的數是多少？`,
        answer: String(ans),
        choices: makeNumericChoices(ans, 100),
        explain: `千位加上 ${add / 1000}，${n} + ${add} = ${ans}。`
      };
    }
    case "addsub4": {
      const isAdd = Math.random() < 0.5;
      const a = randInt(2300, 6800), b = randInt(1150, isAdd ? 2900 : a - 800);
      const ans = isAdd ? a + b : a - b;
      return {
        prompt: `四位數計算：${a} ${isAdd ? "+" : "−"} ${b} = ？`,
        answer: String(ans),
        choices: makeNumericChoices(ans, 10),
        explain: `從個位逐位計算，${a} ${isAdd ? "+" : "−"} ${b} = ${ans}。`
      };
    }
    case "mul3x1": {
      const a = randInt(125, 489), b = randInt(3, 9);
      const ans = a * b;
      return {
        prompt: `算算看：${a} × ${b} = ？`,
        answer: String(ans),
        choices: makeNumericChoices(ans, 10),
        explain: `${a} × ${b} = ${ans}（可在右側草稿板列直式計算！）。`
      };
    }
    case "div_rem": {
      // 三年級：商只出一位數（2～9），不出現商 ≥ 10 的題目
      const d = randInt(3, 9), q = randInt(2, 9), r = randInt(1, d - 1);
      const n = d * q + r;
      const ans = `${q}…${r}`;
      const set = new Set([ans]);
      const qAlt = q < 9 ? q + 1 : q - 1;
      const qAlt2 = q > 2 ? q - 1 : q + 1;
      const rAlt = (r % (d - 1)) + 1;
      const cands = [`${q}…${rAlt}`, `${qAlt}…${r}`, `${qAlt2}…${r}`, `${q}…${Math.min(9, r + 1)}`, `${qAlt}…${rAlt}`, `${qAlt2}…${rAlt}`];
      for (const c of cands) {
        if (set.size >= 4) break;
        set.add(c);
      }
      const choices = [...set].sort(() => Math.random() - 0.5);
      return {
        prompt: `把 ${n} 顆橘子每 ${d} 顆裝成一袋，最多裝幾袋、剩幾顆？（商…餘數）`,
        answer: ans,
        choices,
        explain: `${n} ÷ ${d} = ${q} 餘 ${r}（驗算：${d} × ${q} + ${r} = ${n}，餘數 ${r} < ${d}）。`
      };
    }
    case "angle_type": {
      const opts = [
        { deg: randInt(35, 70), ans: "銳角" },
        { deg: 90, ans: "直角" },
        { deg: randInt(110, 150), ans: "鈍角" }
      ];
      const pick = opts[Math.floor(Math.random() * opts.length)];
      return {
        prompt: "觀察下圖的角度，這是一個什麼角？",
        svg: svgAngle(pick.deg),
        answer: pick.ans,
        choices: ["銳角", "直角", "鈍角"],
        explain: `${pick.deg}° ${pick.deg < 90 ? "小於 90°，是銳角" : pick.deg === 90 ? "剛好等於 90°，是直角" : "大於 90° 且小於 180°，是鈍角"}。`
      };
    }
    case "frac_visual": {
      const den = [4, 5, 6, 8][Math.floor(Math.random() * 4)];
      const num = randInt(1, den - 1);
      const ans = `${num}/${den}`;
      const candidates = [
        `${den - num}/${den}`,
        `${num}/${den + 1}`,
        `${Math.max(1, num - 1)}/${den}`,
        `${Math.min(den - 1, num + 1)}/${den}`,
        `${num}/${den - 1}`,
        `1/${den}`
      ];
      const set = new Set([ans]);
      for (const c of candidates) {
        if (set.size >= 4) break;
        set.add(c);
      }
      return {
        prompt: "圖中黃色塗色部分，佔了整個圓的幾分之幾？",
        svg: svgFractionPie(num, den),
        answer: ans,
        choices: [...set].sort(() => Math.random() - 0.5),
        explain: `整個圓平分成 ${den} 份，塗色的有 ${num} 份，所以是 ${num}/${den}。`
      };
    }
    case "perimeter_rect": {
      const w = randInt(6, 18), h = randInt(4, 12);
      const ans = (w + h) * 2;
      return {
        prompt: `這個長方形的周長是多少公分？`,
        svg: svgRect(w, h),
        answer: String(ans),
        choices: makeNumericChoices(ans, 2),
        explain: `長方形周長 = (${w} + ${h}) × 2 = ${w + h} × 2 = ${ans} 公分。`
      };
    }
    case "mul_multi": {
      const a = randInt(18, 65), b = randInt(12, 38);
      const ans = a * b;
      return {
        prompt: `多位數乘法：${a} × ${b} = ？`,
        answer: String(ans),
        choices: makeNumericChoices(ans, 10),
        explain: `${a} × ${b} = ${ans}。`
      };
    }
    case "div_multi": {
      const d = randInt(12, 25), q = randInt(11, 29);
      const n = d * q;
      return {
        prompt: `整數除法：${n} ÷ ${d} = ？`,
        answer: String(q),
        choices: makeNumericChoices(q, 1),
        explain: `${n} ÷ ${d} = ${q}（驗算：${d} × ${q} = ${n}）。`
      };
    }
    case "triangle_angle": {
      const a = randInt(35, 75), b = randInt(35, 75);
      const ans = 180 - a - b;
      return {
        prompt: `一個三角形的其中兩個內角分別是 ${a}° 和 ${b}°，請問第三個角是幾度？`,
        answer: String(ans),
        choices: makeNumericChoices(ans, 5),
        explain: `三角形內角和是 180°，180 − ${a} − ${b} = ${ans}°。`
      };
    }
    case "four_ops": {
      const a = randInt(12, 35), b = randInt(4, 9), c = randInt(3, 8);
      const ans = a + b * c;
      return {
        prompt: `四則運算：${a} + ${b} × ${c} = ？`,
        answer: String(ans),
        choices: [...new Set([String(ans), String((a + b) * c), String(ans + b), String(Math.max(1, ans - c))])].sort(() => Math.random() - 0.5),
        explain: `先乘除、後加減！先算 ${b} × ${c} = ${b * c}，再算 ${a} + ${b * c} = ${ans}。`
      };
    }
    case "dec_addsub": {
      const a = Number((randInt(15, 85) / 10).toFixed(1));
      const b = Number((randInt(12, 48) / 100 + randInt(1, 3)).toFixed(2));
      const ans = Number((a + b).toFixed(2));
      return {
        prompt: `小數加法（注意對齊小數點）：${a} + ${b} = ？`,
        answer: String(ans),
        choices: makeNumericChoices(ans, 0.1, true),
        explain: `${a.toFixed(2)} + ${b.toFixed(2)} = ${ans}。`
      };
    }
    case "gcd_lcm": {
      const pairs = [[12, 18], [16, 24], [18, 27], [15, 25], [14, 21], [20, 30], [24, 36]];
      const [a, b] = pairs[Math.floor(Math.random() * pairs.length)];
      const askGcd = Math.random() < 0.5;
      const ans = askGcd ? gcd(a, b) : lcm(a, b);
      return {
        prompt: `請問 ${a} 和 ${b} 的「${askGcd ? "最大公因數" : "最小公倍數"}」是多少？`,
        answer: String(ans),
        choices: makeNumericChoices(ans, askGcd ? 2 : 6),
        explain: `${a} 和 ${b} 的最大公因數是 ${gcd(a, b)}，最小公倍數是 ${lcm(a, b)}。`
      };
    }
    case "frac_addsub": {
      const cases = [
        { p: "1/2 + 1/3", ans: "5/6", ex: "通分母為 6：3/6 + 2/6 = 5/6" },
        { p: "1/2 + 1/4", ans: "3/4", ex: "通分母為 4：2/4 + 1/4 = 3/4" },
        { p: "2/3 − 1/6", ans: "1/2", ex: "通分母為 6：4/6 − 1/6 = 3/6 = 1/2" },
        { p: "3/4 − 1/3", ans: "5/12", ex: "通分母為 12：9/12 − 4/12 = 5/12" },
        { p: "1/3 + 1/4", ans: "7/12", ex: "通分母為 12：4/12 + 3/12 = 7/12" },
        { p: "5/6 − 1/2", ans: "1/3", ex: "通分母為 6：5/6 − 3/6 = 2/6 = 1/3" }
      ];
      const pick = cases[Math.floor(Math.random() * cases.length)];
      const pool = ["5/6", "3/4", "1/2", "5/12", "7/12", "1/3", "2/3"];
      const choices = [...new Set([pick.ans, ...pool.filter((x) => x !== pick.ans).sort(() => Math.random() - 0.5).slice(0, 3)])].sort(() => Math.random() - 0.5);
      return {
        prompt: `異分母分數計算（請化為最簡分數）：${pick.p} = ？`,
        answer: pick.ans,
        choices,
        explain: pick.ex + "。"
      };
    }
    case "area_poly": {
      const b = randInt(6, 16) * 2, h = randInt(5, 13);
      const ans = (b * h) / 2;
      return {
        prompt: `計算下圖三角形的面積是多少平方公分？`,
        svg: svgTriangleArea(b, h),
        answer: String(ans),
        choices: makeNumericChoices(ans, 4),
        explain: `三角形面積 = 底 × 高 ÷ 2 = ${b} × ${h} ÷ 2 = ${ans} 平方公分。`
      };
    }
    case "frac_div": {
      const cases = [
        { p: "3/4 ÷ 3/8", ans: "2", ex: "3/4 × 8/3 = 2" },
        { p: "2/3 ÷ 1/6", ans: "4", ex: "2/3 × 6/1 = 4" },
        { p: "5/6 ÷ 5/12", ans: "2", ex: "5/6 × 12/5 = 2" },
        { p: "3/5 ÷ 1/5", ans: "3", ex: "3/5 × 5/1 = 3" },
        { p: "4/7 ÷ 2/7", ans: "2", ex: "4/7 × 7/2 = 2" }
      ];
      const pick = cases[Math.floor(Math.random() * cases.length)];
      return {
        prompt: `分數除法：${pick.p} = ？`,
        answer: pick.ans,
        choices: makeNumericChoices(Number(pick.ans), 1),
        explain: `除以分數等於乘以倒數：${pick.ex}。`
      };
    }
    case "dec_div": {
      const d = [0.4, 0.5, 0.6, 0.8][Math.floor(Math.random() * 4)];
      const q = randInt(4, 15);
      const n = Number((d * q).toFixed(1));
      return {
        prompt: `小數除法：${n} ÷ ${d} = ？`,
        answer: String(q),
        choices: makeNumericChoices(q, 1),
        explain: `同乘以 10 變成整數除法：${Math.round(n * 10)} ÷ ${Math.round(d * 10)} = ${q}。`
      };
    }
    case "ratio": {
      const k = randInt(2, 6);
      const a = 2 * k, b = 3 * k;
      return {
        prompt: `把 ${a} : ${b} 化成最簡整數比，結果是多少？`,
        answer: "2 : 3",
        choices: ["2 : 3", "3 : 2", "1 : 3", "2 : 5"].sort(() => Math.random() - 0.5),
        explain: `前項與後項同除以最大公因數 ${k}，${a} ÷ ${k} = 2、${b} ÷ ${k} = 3，得 2 : 3。`
      };
    }
    case "circle_area": {
      const r = randInt(2, 6);
      const askArea = Math.random() < 0.5;
      const ans = askArea ? Number((r * r * 3.14).toFixed(2)) : Number((r * 2 * 3.14).toFixed(2));
      return {
        prompt: `一個圓的半徑是 ${r} 公分，請問它的「${askArea ? "圓面積" : "圓周長"}」大約是多少？（圓周率取 3.14）`,
        answer: String(ans),
        choices: makeNumericChoices(ans, 3.14, true),
        explain: askArea
          ? `圓面積 = 半徑 × 半徑 × 3.14 = ${r} × ${r} × 3.14 = ${ans} 平方公分。`
          : `圓周長 = 直徑 × 3.14 = ${r * 2} × 3.14 = ${ans} 公分。`
      };
    }
    case "speed": {
      const spd = randInt(8, 16), hr = randInt(2, 5);
      const dist = spd * hr;
      return {
        prompt: `陸小虎騎單車的速率是每小時 ${spd} 公里，連續騎了 ${hr} 小時，一共騎了幾公里？`,
        answer: String(dist),
        choices: makeNumericChoices(dist, 4),
        explain: `距離 = 速率 × 時間 = ${spd} × ${hr} = ${dist} 公里。`
      };
    }
    default:
      return generateMathProblem("mul_basic");
  }
}
