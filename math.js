// ============================================================================
// 陸小虎學習站 — 國小一～六年級數學課程與動態多題型題庫引擎 (math.js)
// 依據台灣 108 課綱 / 115 上學期 康軒版、南一版、翰林版單元編排
// 每個單元皆內建 4～6 種變化題型，無限隨機出題
// ============================================================================

const MATH_TOPICS = {
  // ---- 一年級 ----
  count10: {
    summary: [
      "數數時可以一個一個數，也可以兩個兩個數。",
      "比大小時，「>」表示大於，「<」表示小於，「=」表示等於；排順序要注意是從左邊還是右邊數起。"
    ],
    example: "陸小虎有 6 顆草莓，再多拿 3 顆，合起來是 9 顆（9 > 6）。"
  },
  compare_len: {
    summary: [
      "比較兩條彩帶或物體的長短時，一端要先「對齊」再比較另一端。",
      "也可以用方格數一數長度，佔的格子越多就越長！"
    ],
    example: "紅筆長 7 格、藍筆長 5 格，紅筆比藍筆長 2 格。"
  },
  split10: {
    summary: [
      "10 可以分成 1和9、2和8、3和7、4和6、5和5。",
      "熟記「湊十」好朋友，算加減法會變得超級快！"
    ],
    example: "10 可以分成 7 和 3，所以 7 + 3 = 10。"
  },
  add10: {
    summary: [
      "把兩個數量「合起來」或「增加」要用加法（+）。",
      "可以先記住較大的數，再往後數幾下算出答案；連加由左到右依序相加。"
    ],
    example: "5 + 4 = 9（從 5 往後數 4 下：6、7、8、9）。"
  },
  sub10: {
    summary: [
      "「拿走」、「吃掉」或「比較多幾個」要用減法（−）。",
      "算完後可以用加法倒推檢查對不對！"
    ],
    example: "9 − 4 = 5（檢查：5 + 4 = 9，答對了！）。"
  },
  num30: {
    summary: [
      "10 個一是 1 個十，例如 2 個十和 6 個一合起來是 26。",
      "數數時可以練習 2 個一數（2、4、6…）或 5 個一數（5、10、15…）。"
    ],
    example: "2 個十和 4 個一合起來是 24，比 24 多 1 是 25。"
  },
  clock_hour: {
    summary: [
      "時鐘上短短的是「時針」，長長的是「分針」。",
      "分針指著 12 是整點；分針指著 6 是「半」（30 分）。"
    ],
    example: "短針指著 8、長針指著 12，現在是 8 點鐘；再過 1 小時是 9 點鐘。"
  },

  // ---- 二年級 ----
  num200: {
    summary: [
      "10 個一是一十，10 個十是一百。",
      "比較三位數大小時，先比「百位」，再比「十位」，最後比「個位」。"
    ],
    example: "1 個百、4 個十和 7 個一合起來是 147。"
  },
  addsub2: {
    summary: [
      "直式加減法要把「個位對個位、十位對十位」。",
      "個位相加滿 10 要進 1 到十位；不夠減時要向十位借 1 當 10。"
    ],
    example: "48 + 27：個位 8+7=15（寫5進1），十位 4+2+1=7，答案 75。"
  },
  length_cm: {
    summary: [
      "測量長度時，物品的一端要對齊直尺的 0 刻度；若從刻度 a 到 b，長度為 b − a。",
      "1 公尺 = 100 公分；算總長用加法，算相差多少用減法。"
    ],
    example: "鉛筆從刻度 2 量到刻度 15，長度是 15 − 2 = 13 公分。"
  },
  mul_basic: {
    summary: [
      "乘法就是「相同數字連加」的簡便寫法。",
      "「每盤 4 顆，有 6 盤」寫成 4 × 6 = 24（被乘數在前面）。"
    ],
    example: "7 × 8 = 56，熟背九九乘法表，乘除法都難不倒！"
  },
  clock_hm: {
    summary: [
      "分針每走 1 大格是 5 分鐘，走一圈 12 大格是 60 分鐘（1 小時）。",
      "看時間先看短針剛走過哪個數字，再算長針走了幾分鐘。"
    ],
    example: "短針過 3、長針指著 4（4 × 5 = 20），現在是 3 時 20 分。"
  },
  twostep_addsub: {
    summary: [
      "兩步驟應用題要照題目順序一步一步列式，不要跳太快。",
      "可以先算「買了多少」或「剩下多少」，再算第二步。"
    ],
    example: "原本 52 張貼紙，送出 18 張又買 25 張：52 − 18 = 34，34 + 25 = 59。"
  },

  // ---- 三年級 ----
  num10000: {
    summary: [
      "10 個百是一千，10 個千是一萬。",
      "讀四位數時，中間連續有 0 只讀一個零，末尾的 0 不讀。"
    ],
    example: "3058 讀作「三千零五十八」，千位是 3、百位是 0。"
  },
  addsub4: {
    summary: [
      "四位數直式加減從「個位」開始算起，逐位進位或退位。",
      "遇到中間有 0 需要連續借位時，記得做小記號，並用加減互逆驗算！"
    ],
    example: "3405 − 1628 = 1777（可用 1777 + 1628 = 3405 驗算）。"
  },
  unit_g3: {
    summary: [
      "容量換算：1 公升 = 1000 毫升（1 L = 1000 mL）。",
      "長度換算：1 公分 = 10 毫米（1 cm = 10 mm）；複名數計算要相同單位對齊。"
    ],
    example: "2 公升 350 毫升 = 2350 毫升；4 公分 6 毫米 = 46 毫米。"
  },
  mul3x1: {
    summary: [
      "三位數乘以一位數，用乘數依序乘個位、十位、百位，滿十進位。",
      "中間或末尾是 0 時，0 乘以任何數都是 0，別忘了加上進位！"
    ],
    example: "205 × 4 = 820；245 × 3 = 735。"
  },
  div_rem: {
    summary: [
      "除法分裝時，「餘數一定要比除數小」！驗算公式：商 × 除數 + 餘數 = 被除數。",
      "應用題要注意：問「至少需要幾個盒子」有餘數要多加 1 個；問「最多裝滿幾袋」餘數要捨去。"
    ],
    example: "38 ÷ 5 = 7 … 3（驗算：7 × 5 + 3 = 38，餘數 3 < 5）。"
  },
  angle_type: {
    summary: [
      "比直角（90°）小的角叫「銳角」，等於 90° 叫「直角」，比 90° 大且小於 180° 叫「鈍角」。",
      "圓的「直徑 = 半徑 × 2」；正方形與長方形的四個角都是直角。"
    ],
    example: "半徑 6 公分的圓，直徑是 6 × 2 = 12 公分；3 點整時針分針夾角是 90° 直角。"
  },
  twostep_g3: {
    summary: [
      "三位數兩步驟問題可先算總價或先減去已用掉的部分，再進行下一步。",
      "估算時可把數字看成最接近的整百數，快速判斷答案合不合理！"
    ],
    example: "398 + 503 大約是 400 + 500 = 900。"
  },
  frac_visual: {
    summary: [
      "把一個整體「平分」成幾份，分母就是總份數，分子就是拿到的份數。",
      "同分母分數比大小看分子；同分母分數相加減，分母不變，分子直接相加減；1 等於分子分母相同的分數。"
    ],
    example: "把披薩平分成 8 片，吃掉 3 片，就是吃了 3/8 個披薩，還剩 1 − 3/8 = 5/8 個。"
  },
  perimeter_rect: {
    summary: [
      "「周長」是圖形外圍一圈的總長度。",
      "長方形周長 = (長 + 寬) × 2；正方形周長 = 邊長 × 4（反求邊長 = 周長 ÷ 4）。"
    ],
    example: "長 9 公分、寬 5 公分的長方形，周長 = (9 + 5) × 2 = 28 公分。"
  },

  // ---- 四年級 ----
  num100m: {
    summary: [
      "四位一節：個、十、百、千之後是「萬、十萬、百萬、千萬、億」。",
      "10 個一萬是十萬，10 個一千萬是一億；大數加減可先對齊「萬」位。"
    ],
    example: "五百零三萬寫作 5030000；35 萬 + 48 萬 = 83 萬。"
  },
  mul_multi: {
    summary: [
      "多位數乘法要對齊位值，乘以十位數時結果要往左移一格（補 0）。",
      "末尾有 0 的乘法（如 240 × 30），可以先算 24 × 3 = 72，再補上兩個 0 得 7200。"
    ],
    example: "36 × 24 = 36 × 20 + 36 × 4 = 720 + 144 = 864。"
  },
  angle_g4: {
    summary: [
      "平角 = 180°（兩個直角），周角 = 360°（四個直角）。",
      "時鐘每一大格是 30°（360° ÷ 12 = 30°）；兩角拼在一起的角度用加法，重疊或剩下的角度用減法。"
    ],
    example: "一個平角（180°）減去 65°，剩下的角是 115°。"
  },
  div_multi: {
    summary: [
      "除數是二位數時，可以先把除數看成最接近的整十數來估商。",
      "被除數與除數末尾都有 0 時，可同時劃掉相同個數的 0 來簡化計算（注意餘數要補回 0）。"
    ],
    example: "432 ÷ 18 = 24；720 ÷ 60 = 72 ÷ 6 = 12。"
  },
  triangle_angle: {
    summary: [
      "任何三角形的三個內角加起來永遠等於 180°！",
      "正三角形三個角都是 60°；等腰三角形兩個底角一樣大；直角三角形另外兩個銳角和為 90°。"
    ],
    example: "三角形兩個角是 50° 和 65°，第三個角 = 180° − 50° − 65° = 65°。"
  },
  frac_g4: {
    summary: [
      "假分數化帶分數：分子 ÷ 分母，商當整數、餘數當新分子（分母不變）。",
      "帶分數化假分數：整數 × 分母 + 分子當新分子；分數乘以整數時，分母不變、分子乘整數。"
    ],
    example: "11/4 = 2又3/4；2/7 × 3 = 6/7。"
  },
  four_ops: {
    summary: [
      "四則運算口訣：「括號先算，先乘除、後加減，由左到右」。",
      "善用結合律與分配律（例如 25 × 4 = 100）能讓計算又快又準！"
    ],
    example: "24 + 6 × 5 = 24 + 30 = 54；(24 + 6) × 5 = 150。"
  },
  dec_addsub: {
    summary: [
      "小數加減法最重要的規則是：「小數點要對齊」！",
      "整數減小數時，要把整數看成帶小數點補 0（例如 5 = 5.00）再相減。"
    ],
    example: "3.45 + 1.8 = 3.45 + 1.80 = 5.25；5 − 1.35 = 3.65。"
  },
  area_rect: {
    summary: [
      "長方形面積 = 長 × 寬；正方形面積 = 邊長 × 邊長（注意區分「周長」與「面積」）。",
      "1 平方公尺 = 10000 平方公分（100 公分 × 100 公分）。"
    ],
    example: "長 12 公分、寬 8 公分的長方形，面積 = 12 × 8 = 96 平方公分。"
  },

  // ---- 五年級 ----
  gcd_lcm: {
    summary: [
      "「最大公因數」是同時能整除兩個數的最大整數；「最小公倍數」是共同倍數中最小的正整數。",
      "倍數判別：個位偶數是 2 的倍數；各位數字和是 3 的倍數就是 3 的倍數；個位 0 或 5 是 5 的倍數。"
    ],
    example: "12 和 18 的最大公因數是 6，最小公倍數是 36。"
  },
  frac_addsub: {
    summary: [
      "異分母分數加減或比大小，要先找分母的最小公倍數進行「通分」。",
      "分子與分母同乘一個數叫「擴分」，同除以公因數叫「約分」，結果記得化為最簡分數！"
    ],
    example: "1/2 + 1/3 = 3/6 + 2/6 = 5/6。"
  },
  poly_g5: {
    summary: [
      "n 邊形內角和 = (n − 2) × 180°（四邊形 360°、五邊形 540°、六邊形 720°）。",
      "三角形任意兩邊長的和一定要「大於」第三邊；扇形圓心角 = 360° × 佔圓的幾分之幾。"
    ],
    example: "1/4 圓的扇形圓心角 = 360° ÷ 4 = 90°；五邊形內角和 = 540°。"
  },
  area_poly: {
    summary: [
      "平行四邊形面積 = 底 × 高；三角形面積 = 底 × 高 ÷ 2。",
      "梯形面積 = (上底 + 下底) × 高 ÷ 2（記得底和高一定要互相垂直！）。"
    ],
    example: "底 12 公分、高 7 公分的三角形面積 = 12 × 7 ÷ 2 = 42 平方公分。"
  },

  // ---- 六年級 ----
  frac_div: {
    summary: [
      "分數除法口訣：「除以一個分數，等於乘以它的倒數」。",
      "先交叉約分再相乘，數字變小就不容易算錯！"
    ],
    example: "3/4 ÷ 3/8 = 3/4 × 8/3 = 2。"
  },
  pattern_g6: {
    summary: [
      "植樹間隔問題：兩端都種「棵數 = 間隔數 + 1」；兩端都不種「棵數 = 間隔數 − 1」；封閉圓形「棵數 = 間隔數」。",
      "遇到和差、基準量與比較量問題，畫線段圖最容易看出關係！"
    ],
    example: "長 60 公尺道路每 10 公尺種一棵樹（兩端都種），共有 60 ÷ 10 + 1 = 7 棵。"
  },
  dec_div: {
    summary: [
      "小數除法先把除數變成整數（除數與被除數小數點同向右移相同位數）。",
      "重要觀念：除以小於 1 的正數，商會「大於」被除數；除以大於 1 的數，商會「小於」被除數。"
    ],
    example: "4.8 ÷ 0.6 = 48 ÷ 6 = 8。"
  },
  ratio: {
    summary: [
      "「比」寫作 a : b，「比值」是前項除以後項（a/b）。",
      "比的前項與後項同乘或同除以同一個不為 0 的數，比值不變；成正比時兩量比值固定。"
    ],
    example: "12 : 18 化成最簡整數比是 2 : 3，比值是 2/3。"
  },
  circle_area: {
    summary: [
      "圓周長 = 直徑 × 3.14 = 半徑 × 2 × 3.14。",
      "圓面積 = 半徑 × 半徑 × 3.14（務必看清楚題目給的是半徑還是直徑！）。"
    ],
    example: "半徑 5 公分的圓，圓周長 = 31.4 公分，面積 = 78.5 平方公分。"
  },
  speed: {
    summary: [
      "速率三大公式：距離 = 速率 × 時間；速率 = 距離 ÷ 時間；時間 = 距離 ÷ 速率。",
      "單位換算：時速 ÷ 60 = 分速；1 公里 = 1000 公尺；計算前先統一單位！"
    ],
    example: "陸小虎騎單車時速 12 公里，騎 3 小時共騎了 12 × 3 = 36 公里。"
  }
};

// 115上 台灣國小一～六年級 數學單元架構（康軒版、南一版、翰林版）
const MATH_CURRICULUM = {
  "康軒版": {
    "一年級": [
      { id: "mk1-1", tag: "一上・第 1 單元", title: "一、10以內的數", topic: "count10" },
      { id: "mk1-2", tag: "一上・第 2 單元", title: "二、比長短", topic: "compare_len" },
      { id: "mk1-3", tag: "一上・第 3 單元", title: "三、排順序、比多少", topic: "count10" },
      { id: "mk1-4", tag: "一上・第 4 單元", title: "四、分與合", topic: "split10" },
      { id: "mk1-5", tag: "一上・第 5 單元", title: "五、10以內的加法", topic: "add10" },
      { id: "mk1-6", tag: "一上・第 6 單元", title: "六、10以內的減法", topic: "sub10" },
      { id: "mk1-7", tag: "一上・第 7 單元", title: "七、30以內的數", topic: "num30" },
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
      { id: "mk3-3", tag: "三上・第 3 單元", title: "三、公升和毫升／長度", topic: "unit_g3" },
      { id: "mk3-4", tag: "三上・第 4 單元", title: "四、乘法", topic: "mul3x1" },
      { id: "mk3-5", tag: "三上・第 5 單元", title: "五、角與圓", topic: "angle_type" },
      { id: "mk3-6", tag: "三上・第 6 單元", title: "六、除法", topic: "div_rem" },
      { id: "mk3-7", tag: "三上・第 7 單元", title: "七、兩步驟加減估算", topic: "twostep_g3" },
      { id: "mk3-8", tag: "三上・第 8 單元", title: "八、分數", topic: "frac_visual" },
      { id: "mk3-9", tag: "三上・第 9 單元", title: "九、周長", topic: "perimeter_rect" }
    ],
    "四年級": [
      { id: "mk4-1", tag: "四上・第 1 單元", title: "一、一億以內的數", topic: "num100m" },
      { id: "mk4-2", tag: "四上・第 2 單元", title: "二、整數的乘法", topic: "mul_multi" },
      { id: "mk4-3", tag: "四上・第 3 單元", title: "三、角度", topic: "angle_g4" },
      { id: "mk4-4", tag: "四上・第 4 單元", title: "四、整數的除法", topic: "div_multi" },
      { id: "mk4-5", tag: "四上・第 5 單元", title: "五、三角形", topic: "triangle_angle" },
      { id: "mk4-6", tag: "四上・第 6 單元", title: "六、分數", topic: "frac_g4" },
      { id: "mk4-7", tag: "四上・第 7 單元", title: "七、整數四則運算", topic: "four_ops" },
      { id: "mk4-8", tag: "四上・第 8 單元", title: "八、小數", topic: "dec_addsub" },
      { id: "mk4-9", tag: "四上・第 9 單元", title: "九、周長與面積", topic: "area_rect" }
    ],
    "五年級": [
      { id: "mk5-1", tag: "五上・第 1 單元", title: "一、多位小數與加減", topic: "dec_addsub" },
      { id: "mk5-2", tag: "五上・第 2 單元", title: "二、因數與公因數", topic: "gcd_lcm" },
      { id: "mk5-3", tag: "五上・第 3 單元", title: "三、倍數與公倍數", topic: "gcd_lcm" },
      { id: "mk5-4", tag: "五上・第 4 單元", title: "四、擴分、約分和通分", topic: "frac_addsub" },
      { id: "mk5-5", tag: "五上・第 5 單元", title: "五、多邊形與扇形", topic: "poly_g5" },
      { id: "mk5-6", tag: "五上・第 6 單元", title: "六、異分母分數的加減", topic: "frac_addsub" },
      { id: "mk5-7", tag: "五上・第 7 單元", title: "七、整數四則運算", topic: "four_ops" },
      { id: "mk5-8", tag: "五上・第 8 單元", title: "八、面積", topic: "area_poly" }
    ],
    "六年級": [
      { id: "mk6-1", tag: "六上・第 1 單元", title: "一、最大公因數與最小公倍數", topic: "gcd_lcm" },
      { id: "mk6-2", tag: "六上・第 2 單元", title: "二、分數除法", topic: "frac_div" },
      { id: "mk6-3", tag: "六上・第 3 單元", title: "三、數量關係", topic: "pattern_g6" },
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
      { id: "mn1-2", tag: "一上・第 2 單元", title: "二、比長短", topic: "compare_len" },
      { id: "mn1-3", tag: "一上・第 3 單元", title: "三、分與合", topic: "split10" },
      { id: "mn1-4", tag: "一上・第 4 單元", title: "四、10以內的加法", topic: "add10" },
      { id: "mn1-5", tag: "一上・第 5 單元", title: "五、10以內的減法", topic: "sub10" },
      { id: "mn1-6", tag: "一上・第 6 單元", title: "六、數到30", topic: "num30" },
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
      { id: "mn3-4", tag: "三上・第 4 單元", title: "四、幾毫米", topic: "unit_g3" },
      { id: "mn3-5", tag: "三上・第 5 單元", title: "五、角、正方形和長方形", topic: "angle_type" },
      { id: "mn3-6", tag: "三上・第 6 單元", title: "六、除法", topic: "div_rem" },
      { id: "mn3-7", tag: "三上・第 7 單元", title: "七、分數", topic: "frac_visual" },
      { id: "mn3-8", tag: "三上・第 8 單元", title: "八、周界和周長", topic: "perimeter_rect" }
    ],
    "四年級": [
      { id: "mn4-1", tag: "四上・第 1 單元", title: "一、一億以內的數", topic: "num100m" },
      { id: "mn4-2", tag: "四上・第 2 單元", title: "二、乘法", topic: "mul_multi" },
      { id: "mn4-3", tag: "四上・第 3 單元", title: "三、角度", topic: "angle_g4" },
      { id: "mn4-4", tag: "四上・第 4 單元", title: "四、除法", topic: "div_multi" },
      { id: "mn4-5", tag: "四上・第 5 單元", title: "五、三角形", topic: "triangle_angle" },
      { id: "mn4-6", tag: "四上・第 6 單元", title: "六、分數", topic: "frac_g4" },
      { id: "mn4-7", tag: "四上・第 7 單元", title: "七、兩步驟問題與併式", topic: "four_ops" },
      { id: "mn4-8", tag: "四上・第 8 單元", title: "八、二位小數", topic: "dec_addsub" }
    ],
    "五年級": [
      { id: "mn5-1", tag: "五上・第 1 單元", title: "一、多位小數", topic: "dec_addsub" },
      { id: "mn5-2", tag: "五上・第 2 單元", title: "二、因數和倍數", topic: "gcd_lcm" },
      { id: "mn5-3", tag: "五上・第 3 單元", title: "三、多邊形", topic: "poly_g5" },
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
      { id: "mh1-2", tag: "一上・第 2 單元", title: "二、比長短", topic: "compare_len" },
      { id: "mh1-3", tag: "一上・第 3 單元", title: "三、分與合", topic: "split10" },
      { id: "mh1-4", tag: "一上・第 4 單元", title: "四、10以內的加法", topic: "add10" },
      { id: "mh1-5", tag: "一上・第 5 單元", title: "五、10以內的減法", topic: "sub10" },
      { id: "mh1-6", tag: "一上・第 6 單元", title: "六、30以內的數", topic: "num30" },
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
      { id: "mh3-5", tag: "三上・第 5 單元", title: "五、毫米與數線", topic: "unit_g3" },
      { id: "mh3-6", tag: "三上・第 6 單元", title: "六、除法", topic: "div_rem" },
      { id: "mh3-7", tag: "三上・第 7 單元", title: "七、分數", topic: "frac_visual" },
      { id: "mh3-8", tag: "三上・第 8 單元", title: "八、圓與周長", topic: "perimeter_rect" }
    ],
    "四年級": [
      { id: "mh4-1", tag: "四上・第 1 單元", title: "一、一億以內的數", topic: "num100m" },
      { id: "mh4-2", tag: "四上・第 2 單元", title: "二、乘法", topic: "mul_multi" },
      { id: "mh4-3", tag: "四上・第 3 單元", title: "三、角度", topic: "angle_g4" },
      { id: "mh4-4", tag: "四上・第 4 單元", title: "四、假分數與帶分數", topic: "frac_g4" },
      { id: "mh4-5", tag: "四上・第 5 單元", title: "五、除法", topic: "div_multi" },
      { id: "mh4-6", tag: "四上・第 6 單元", title: "六、三角形與全等", topic: "triangle_angle" },
      { id: "mh4-7", tag: "四上・第 7 單元", title: "七、整數四則", topic: "four_ops" },
      { id: "mh4-8", tag: "四上・第 8 單元", title: "八、小數", topic: "dec_addsub" }
    ],
    "五年級": [
      { id: "mh5-1", tag: "五上・第 1 單元", title: "一、倍數與因數", topic: "gcd_lcm" },
      { id: "mh5-2", tag: "五上・第 2 單元", title: "二、平面圖形", topic: "poly_g5" },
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
// SVG Visual Helpers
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

function svgDotsCount(count, color = "#e76f51") {
  let circles = "";
  const cols = 5;
  for (let i = 0; i < count; i++) {
    const r = Math.floor(i / cols);
    const c = i % cols;
    const cx = 30 + c * 34;
    const cy = 28 + r * 36;
    circles += `<circle cx="${cx}" cy="${cy}" r="12" fill="${color}" stroke="#534545" stroke-width="2"/>`;
  }
  const h = count > 5 ? 88 : 54;
  return `<svg viewBox="0 0 196 ${h}" width="196" height="${h}" style="display:block;margin:0 auto;">${circles}</svg>`;
}

function svgLengthBars(lenA, lenB) {
  const unit = 18;
  const maxL = Math.max(lenA, lenB, 8);
  let grid = "";
  for (let i = 0; i <= maxL; i++) {
    const x = 36 + i * unit;
    grid += `<line x1="${x}" y1="12" x2="${x}" y2="86" stroke="#e4ddd7" stroke-width="1.2"/>`;
  }
  const w = 52 + maxL * unit;
  return `<svg viewBox="0 0 ${w} 98" width="${Math.min(260, w)}" height="94" style="display:block;margin:0 auto;">
    ${grid}
    <text x="16" y="34" font-size="13" font-weight="700" fill="#d5392f">甲</text>
    <rect x="36" y="20" width="${lenA * unit}" height="18" rx="4" fill="#f4a261" stroke="#534545" stroke-width="2"/>
    <text x="16" y="70" font-size="13" font-weight="700" fill="#3155a2">乙</text>
    <rect x="36" y="56" width="${lenB * unit}" height="18" rx="4" fill="#70c1b3" stroke="#534545" stroke-width="2"/>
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

function svgFractionBar(num, den) {
  const totalW = 200;
  const w = totalW / den;
  let cells = "";
  for (let i = 0; i < den; i++) {
    cells += `<rect x="${(10 + i * w).toFixed(1)}" y="14" width="${w.toFixed(1)}" height="36" fill="${i < num ? "#70c1b3" : "#ffffff"}" stroke="#534545" stroke-width="1.8"/>`;
  }
  return `<svg viewBox="0 0 220 64" width="220" height="64" style="display:block;margin:0 auto;">${cells}</svg>`;
}

function svgAngle(deg, hideLabel = false) {
  const rad = (deg * Math.PI) / 180;
  const x2 = 40 + 78 * Math.cos(rad);
  const y2 = 95 - 78 * Math.sin(rad);
  const arcX = 40 + 26 * Math.cos(rad);
  const arcY = 95 - 26 * Math.sin(rad);
  return `<svg viewBox="0 0 160 115" width="166" height="118" style="display:block;margin:0 auto;">
    <line x1="40" y1="95" x2="126" y2="95" stroke="#534545" stroke-width="3" stroke-linecap="round"/>
    <line x1="40" y1="95" x2="${x2.toFixed(1)}" y2="${y2.toFixed(1)}" stroke="#d5392f" stroke-width="3" stroke-linecap="round"/>
    ${deg === 90
      ? `<rect x="40" y="79" width="16" height="16" fill="none" stroke="#3155a2" stroke-width="2"/>`
      : `<path d="M66,95 A26,26 0 0,0 ${arcX.toFixed(1)},${arcY.toFixed(1)}" fill="none" stroke="#3155a2" stroke-width="2.2"/>`}
    ${hideLabel ? "" : `<text x="78" y="88" font-size="13" font-weight="700" fill="#3155a2">${deg}°</text>`}
  </svg>`;
}

function svgRect(w, h) {
  return `<svg viewBox="0 0 190 110" width="190" height="110" style="display:block;margin:0 auto;">
    <rect x="34" y="22" width="104" height="62" fill="#e6f6f5" stroke="#534545" stroke-width="2.5" rx="3"/>
    <text x="86" y="16" text-anchor="middle" font-size="13" font-weight="700" fill="#534545">${w} 公分</text>
    <text x="144" y="57" font-size="13" font-weight="700" fill="#d5392f">${h} 公分</text>
  </svg>`;
}

function svgSquare(s) {
  return `<svg viewBox="0 0 165 112" width="165" height="112" style="display:block;margin:0 auto;">
    <rect x="42" y="22" width="70" height="70" fill="#fff3d6" stroke="#534545" stroke-width="2.5" rx="3"/>
    <text x="77" y="16" text-anchor="middle" font-size="13" font-weight="700" fill="#534545">${s} 公分</text>
  </svg>`;
}

function svgTriangleArea(base, height) {
  return `<svg viewBox="0 0 184 114" width="184" height="114" style="display:block;margin:0 auto;">
    <polygon points="30,88 152,88 86,18" fill="#fdeee4" stroke="#534545" stroke-width="2.5"/>
    <line x1="86" y1="18" x2="86" y2="88" stroke="#d5392f" stroke-width="2" stroke-dasharray="4,3"/>
    <text x="91" y="106" text-anchor="middle" font-size="13" font-weight="700" fill="#534545">底 ${base} 公分</text>
    <text x="93" y="60" font-size="13" font-weight="700" fill="#d5392f">高 ${height} 公分</text>
  </svg>`;
}

function svgParallelogram(base, height) {
  return `<svg viewBox="0 0 196 112" width="196" height="112" style="display:block;margin:0 auto;">
    <polygon points="48,22 162,22 138,86 24,86" fill="#e8f3ff" stroke="#534545" stroke-width="2.5"/>
    <line x1="48" y1="22" x2="48" y2="86" stroke="#d5392f" stroke-width="2" stroke-dasharray="4,3"/>
    <text x="84" y="104" text-anchor="middle" font-size="13" font-weight="700" fill="#534545">底 ${base} 公分</text>
    <text x="54" y="58" font-size="13" font-weight="700" fill="#d5392f">高 ${height} 公分</text>
  </svg>`;
}

function svgTrapezoid(top, bot, height) {
  return `<svg viewBox="0 0 200 116" width="200" height="116" style="display:block;margin:0 auto;">
    <polygon points="56,24 142,24 170,88 28,88" fill="#f3ebff" stroke="#534545" stroke-width="2.5"/>
    <line x1="56" y1="24" x2="56" y2="88" stroke="#d5392f" stroke-width="2" stroke-dasharray="4,3"/>
    <text x="99" y="17" text-anchor="middle" font-size="12.5" font-weight="700" fill="#534545">上底 ${top} 公分</text>
    <text x="99" y="106" text-anchor="middle" font-size="12.5" font-weight="700" fill="#534545">下底 ${bot} 公分</text>
    <text x="62" y="60" font-size="12.5" font-weight="700" fill="#d5392f">高 ${height} 公分</text>
  </svg>`;
}

// ============================================================================
// Dynamic Multi-Variant Problem Generator Helpers
// ============================================================================
function randInt(min, max) {
  return Math.floor(Math.random() * (max - min + 1)) + min;
}
function pickOne(arr) {
  return arr[Math.floor(Math.random() * arr.length)];
}
function shuffleArr(arr) {
  const a = [...arr];
  for (let i = a.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [a[i], a[j]] = [a[j], a[i]];
  }
  return a;
}
function gcd(a, b) { return b === 0 ? a : gcd(b, a % b); }
function lcm(a, b) { return (a * b) / gcd(a, b); }

function makeUniqueChoices(ans, candidates, count = 4) {
  const set = new Set([String(ans)]);
  for (const c of candidates) {
    if (set.size >= count) break;
    if (c !== undefined && c !== null && String(c) !== "") set.add(String(c));
  }
  let guard = 1;
  while (set.size < count && guard < 40) {
    set.add(String(guard++));
  }
  return shuffleArr([...set]);
}

function makeNumericChoices(ans, step = 1, isFloat = false, minVal = 1) {
  const numAns = Number(ans);
  const fmt = (v) => (isFloat ? String(Number(v.toFixed(2))) : String(Math.round(v)));
  const set = new Set([fmt(numAns)]);
  const offsets = shuffleArr([-3, -2, -1, 1, 2, 3, -5, 5, -10, 10, 4, -4, 6, -6]);
  for (const o of offsets) {
    if (set.size >= 4) break;
    const cand = numAns + o * step;
    if (cand >= minVal) set.add(fmt(cand));
  }
  let extra = 1;
  while (set.size < 4) {
    set.add(fmt(numAns + extra * step));
    extra++;
  }
  return shuffleArr([...set]);
}

function formatZhNum(n) {
  const d = ["零", "一", "二", "三", "四", "五", "六", "七", "八", "九"];
  const u = ["", "十", "百", "千"];
  const s = String(n);
  let out = "";
  let zero = false;
  for (let i = 0; i < s.length; i++) {
    const v = Number(s[i]);
    const pos = s.length - 1 - i;
    if (v === 0) {
      zero = true;
    } else {
      if (zero) { out += "零"; zero = false; }
      out += d[v] + u[pos];
    }
  }
  return out || "零";
}

function simpFrac(n, d) {
  const g = gcd(n, d);
  const sn = n / g, sd = d / g;
  return sd === 1 ? String(sn) : `${sn}/${sd}`;
}

// ============================================================================
// Main Problem Generator (All Grades 1–6)
// ============================================================================
function generateMathProblem(topic) {
  switch (topic) {
    // ======================== 一年級 ========================
    case "count10": {
      const v = randInt(0, 4);
      if (v === 0) {
        const a = randInt(1, 9), b = randInt(1, 9);
        const sym = a > b ? ">" : a < b ? "<" : "=";
        return {
          prompt: `比一比大小：${a} □ ${b}，框框裡應該填入哪一個符號？`,
          answer: sym,
          choices: [">", "<", "="],
          explain: `${a} ${a > b ? "大於" : a < b ? "小於" : "等於"} ${b}，所以填入「${sym}」。`
        };
      }
      if (v === 1) {
        const n = randInt(3, 10);
        const item = pickOne(["草莓", "小蘋果", "橘子", "小星星"]);
        return {
          prompt: `數數看，圖中一共有幾顆${item}？`,
          svg: svgDotsCount(n, pickOne(["#e76f51", "#f4a261", "#2a9d8f", "#e9c46a"])),
          answer: String(n),
          choices: makeNumericChoices(n, 1, false, 1),
          explain: `一個一個數（上排最多 5 顆），一共有 ${n} 顆${item}。`
        };
      }
      if (v === 2) {
        const total = randInt(6, 10), pos = randInt(2, total - 1);
        const ans = pos - 1;
        return {
          prompt: `${total} 位小朋友排隊買冰淇淋，陸小虎排在第 ${pos} 個，他前面有幾位小朋友？`,
          answer: String(ans),
          choices: makeNumericChoices(ans, 1, false, 0),
          explain: `排在第 ${pos} 個，表示前面有 ${pos} − 1 = ${ans} 位小朋友。`
        };
      }
      if (v === 3) {
        const a = randInt(4, 10), b = randInt(1, a - 1);
        const diff = a - b;
        return {
          prompt: `陸小虎有 ${a} 顆糖果，妹妹有 ${b} 顆糖果，陸小虎比妹妹多幾顆？`,
          answer: String(diff),
          choices: makeNumericChoices(diff, 1, false, 1),
          explain: `比較多幾顆用減法：${a} − ${b} = ${diff} 顆。`
        };
      }
      const step = pickOne([1, 2]);
      const start = step === 1 ? randInt(1, 5) : randInt(2, 4);
      const seq = [start, start + step, start + 2 * step, start + 3 * step];
      const ans = seq[2];
      return {
        prompt: `找規律填數字：${seq[0]}、${seq[1]}、□、${seq[3]}，框框裡應該填多少？`,
        answer: String(ans),
        choices: makeNumericChoices(ans, 1, false, 1),
        explain: `每往後一個數就加 ${step}，${seq[1]} + ${step} = ${ans}。`
      };
    }

    case "compare_len": {
      const v = randInt(0, 2);
      if (v === 0) {
        const a = randInt(3, 9), b = randInt(3, 9);
        if (a === b) return generateMathProblem("compare_len");
        const askLong = Math.random() < 0.5;
        const ans = askLong ? (a > b ? "甲彩帶" : "乙彩帶") : (a < b ? "甲彩帶" : "乙彩帶");
        return {
          prompt: `看圖比一比，甲、乙兩條彩帶哪一條比較${askLong ? "長" : "短"}？`,
          svg: svgLengthBars(a, b),
          answer: ans,
          choices: ["甲彩帶", "乙彩帶", "一樣長"],
          explain: `甲彩帶長 ${a} 格、乙彩帶長 ${b} 格，所以${ans}比較${askLong ? "長" : "短"}。`
        };
      }
      if (v === 1) {
        const a = randInt(4, 9), b = randInt(2, a - 1);
        const diff = a - b;
        return {
          prompt: `看圖數格子：甲彩帶比乙彩帶長幾格？`,
          svg: svgLengthBars(a, b),
          answer: `${diff} 格`,
          choices: makeUniqueChoices(`${diff} 格`, [`${diff + 1} 格`, `${Math.max(1, diff - 1)} 格`, `${a} 格`, `${b} 格`]),
          explain: `甲彩帶佔 ${a} 格，乙彩帶佔 ${b} 格，相差 ${a} − ${b} = ${diff} 格。`
        };
      }
      const items = shuffleArr(["紅筆", "藍筆", "綠筆"]);
      const askMax = Math.random() < 0.5;
      return {
        prompt: `${items[0]}比${items[1]}長，${items[1]}比${items[2]}長，請問哪一枝筆最${askMax ? "長" : "短"}？`,
        answer: askMax ? items[0] : items[2],
        choices: shuffleArr([...items]),
        explain: `長度順序由長到短是：${items[0]} > ${items[1]} > ${items[2]}，所以最${askMax ? "長" : "短"}的是${askMax ? items[0] : items[2]}。`
      };
    }

    case "split10": {
      const v = randInt(0, 3);
      if (v === 0) {
        const a = randInt(1, 9), ans = 10 - a;
        return {
          prompt: `陸小虎要把 10 顆糖果分給兩個好朋友，左邊分了 ${a} 顆，右邊還有幾顆？`,
          answer: String(ans),
          choices: makeNumericChoices(ans, 1, false, 1),
          explain: `10 可以分成 ${a} 和 ${ans}（${a} + ${ans} = 10）。`
        };
      }
      if (v === 1) {
        const total = randInt(6, 9), a = randInt(1, total - 1), ans = total - a;
        return {
          prompt: `分與合：${total} 可以分成 ${a} 和 □，框框裡應該填多少？`,
          answer: String(ans),
          choices: makeNumericChoices(ans, 1, false, 1),
          explain: `${a} + ${ans} = ${total}，所以 ${total} 可以分成 ${a} 和 ${ans}。`
        };
      }
      if (v === 2) {
        const a = randInt(2, 8), ans = 10 - a;
        return {
          prompt: `湊十好朋友：${a} 再加上多少就會剛好等於 10？`,
          answer: String(ans),
          choices: makeNumericChoices(ans, 1, false, 1),
          explain: `${a} 和 ${ans} 是湊十好朋友（${a} + ${ans} = 10）。`
        };
      }
      const a = randInt(2, 6), b = randInt(2, 10 - a), ans = a + b;
      return {
        prompt: `左手有 ${a} 顆彈珠，右手有 ${b} 顆彈珠，合起來一共有幾顆？`,
        answer: String(ans),
        choices: makeNumericChoices(ans, 1, false, 1),
        explain: `${a} 和 ${b} 合起來是 ${ans}（${a} + ${b} = ${ans}）。`
      };
    }

    case "add10": {
      const v = randInt(0, 3);
      if (v === 0) {
        const a = randInt(2, 8), b = randInt(1, 10 - a), ans = a + b;
        return {
          prompt: `算算看：${a} + ${b} = ？`,
          answer: String(ans),
          choices: makeNumericChoices(ans, 1, false, 1),
          explain: `把 ${a} 和 ${b} 合起來，一共有 ${ans}。`
        };
      }
      if (v === 1) {
        const a = randInt(2, 7), b = randInt(2, 10 - a), ans = a + b;
        const thing = pickOne(["隻小鳥", "朵花", "顆氣球", "本繪本"]);
        return {
          prompt: `原本有 ${a} ${thing}，後來又增加了 ${b} ${thing}，現在一共有幾${thing[0]}？`,
          answer: String(ans),
          choices: makeNumericChoices(ans, 1, false, 1),
          explain: `增加要用加法：${a} + ${b} = ${ans}。`
        };
      }
      if (v === 2) {
        const a = randInt(1, 6), ans = randInt(2, 10 - a), sum = a + ans;
        return {
          prompt: `填填看：${a} + □ = ${sum}，框框裡要填幾？`,
          answer: String(ans),
          choices: makeNumericChoices(ans, 1, false, 1),
          explain: `${a} 往後數 ${ans} 下就到 ${sum}（${sum} − ${a} = ${ans}）。`
        };
      }
      const a = randInt(1, 4), b = randInt(1, 3), c = randInt(1, 10 - a - b), ans = a + b + c;
      return {
        prompt: `三個數連加：${a} + ${b} + ${c} = ？`,
        answer: String(ans),
        choices: makeNumericChoices(ans, 1, false, 1),
        explain: `先算 ${a} + ${b} = ${a + b}，再加 ${c} 得到 ${ans}。`
      };
    }

    case "sub10": {
      const v = randInt(0, 3);
      if (v === 0) {
        const a = randInt(5, 10), b = randInt(1, a - 1), ans = a - b;
        return {
          prompt: `盤子裡有 ${a} 塊餅乾，陸小虎吃掉了 ${b} 塊，還剩下幾塊？`,
          answer: String(ans),
          choices: makeNumericChoices(ans, 1, false, 0),
          explain: `${a} − ${b} = ${ans}（驗算：${ans} + ${b} = ${a}）。`
        };
      }
      if (v === 1) {
        const a = randInt(5, 10), b = randInt(1, a - 1), ans = a - b;
        return {
          prompt: `算算看：${a} − ${b} = ？`,
          answer: String(ans),
          choices: makeNumericChoices(ans, 1, false, 0),
          explain: `從 ${a} 倒數 ${b} 下，答案是 ${ans}。`
        };
      }
      if (v === 2) {
        const a = randInt(6, 10), b = randInt(2, a - 1), ans = a - b;
        return {
          prompt: `紅氣球有 ${a} 顆，藍氣球有 ${b} 顆，藍氣球比紅氣球少幾顆？`,
          answer: String(ans),
          choices: makeNumericChoices(ans, 1, false, 1),
          explain: `比多少用減法：${a} − ${b} = ${ans} 顆。`
        };
      }
      const a = randInt(6, 10), ans = randInt(1, a - 1), rem = a - ans;
      return {
        prompt: `填填看：${a} − □ = ${rem}，框框裡應該填多少？`,
        answer: String(ans),
        choices: makeNumericChoices(ans, 1, false, 1),
        explain: `${a} 減掉 ${ans} 剩下 ${rem}（${a} − ${rem} = ${ans}）。`
      };
    }

    case "num30": {
      const v = randInt(0, 3);
      if (v === 0) {
        const t = randInt(1, 2), o = randInt(1, 9), ans = t * 10 + o;
        return {
          prompt: `${t} 個十和 ${o} 個一合起來是多少？`,
          answer: String(ans),
          choices: makeNumericChoices(ans, 1, false, 10),
          explain: `${t} 個十是 ${t * 10}，加上 ${o} 個一是 ${ans}。`
        };
      }
      if (v === 1) {
        const step = pickOne([2, 5]);
        const start = step === 2 ? randInt(6, 12) * 2 : 5;
        const ans = start + 3 * step;
        return {
          prompt: `${step} 個一數：${start}、${start + step}、${start + 2 * step}、□，下一個數是多少？`,
          answer: String(ans),
          choices: makeNumericChoices(ans, step, false, 2),
          explain: `每次加 ${step}，${start + 2 * step} + ${step} = ${ans}。`
        };
      }
      if (v === 2) {
        const nums = shuffleArr([randInt(11, 15), randInt(16, 20), randInt(21, 25), randInt(26, 30)]);
        const askMax = Math.random() < 0.5;
        const ans = askMax ? Math.max(...nums) : Math.min(...nums);
        return {
          prompt: `下面四個數中，哪一個數最${askMax ? "大" : "小"}？`,
          answer: String(ans),
          choices: nums.map(String),
          explain: `先比十位再比個位，最${askMax ? "大" : "小"}的數是 ${ans}。`
        };
      }
      const n = randInt(12, 29), add = pickOne([-1, 1]), ans = n + add;
      return {
        prompt: `比 ${n} ${add > 0 ? "多" : "少"} 1 的數是多少？`,
        answer: String(ans),
        choices: makeNumericChoices(ans, 1, false, 10),
        explain: `${n} ${add > 0 ? "+ 1" : "− 1"} = ${ans}。`
      };
    }

    case "clock_hour": {
      const v = randInt(0, 3);
      if (v <= 1) {
        const h = randInt(1, 12), half = Math.random() < 0.5;
        const ans = half ? `${h}點半` : `${h}點鐘`;
        const h2 = (h % 12) + 1, h3 = ((h + 1) % 12) + 1;
        return {
          prompt: "看一看時鐘，現在是幾點？",
          svg: svgClock(h, half ? 30 : 0),
          answer: ans,
          choices: makeUniqueChoices(ans, [`${h}點鐘`, `${h}點半`, `${h2}點鐘`, `${h2}點半`, `${h3}點鐘`]),
          explain: `短針指著 ${h}${half ? " 和下一格之間，長針指著 6，所以是 " + ans : "，長針指著 12，所以是 " + ans}。`
        };
      }
      if (v === 2) {
        const h = randInt(1, 11), ans = `${h + 1}點鐘`;
        return {
          prompt: "時鐘現在是幾點？再過 1 小時後是幾點？",
          svg: svgClock(h, 0),
          answer: ans,
          choices: makeUniqueChoices(ans, [`${h}點鐘`, `${h}點半`, `${(h + 1) % 12 + 1}點鐘`, `${Math.max(1, h - 1)}點鐘`]),
          explain: `現在是 ${h} 點鐘，再過 1 小時就是 ${h + 1} 點鐘。`
        };
      }
      const isHalf = Math.random() < 0.5;
      const ans = isHalf ? "6" : "12";
      return {
        prompt: `當時間是「${isHalf ? "半點（例如 3 點半）" : "整點（例如 5 點鐘）"}」時，長長的分針會指著哪一個數字？`,
        answer: ans,
        choices: shuffleArr(["12", "6", "3", "9"]),
        explain: `分針指著 12 是整點，指著 6 是半點（30 分）。`
      };
    }

    // ======================== 二年級 ========================
    case "num200": {
      const v = randInt(0, 4);
      if (v === 0) {
        const h = randInt(1, 2), t = randInt(0, 9), o = randInt(1, 9), ans = h * 100 + t * 10 + o;
        return {
          prompt: `${h} 個百、${t} 個十和 ${o} 個一合起來是多少？`,
          answer: String(ans),
          choices: makeNumericChoices(ans, 10, false, 100),
          explain: `${h}00 + ${t}0 + ${o} = ${ans}。`
        };
      }
      if (v === 1) {
        const h = randInt(1, 2), t = randInt(1, 9), o = randInt(1, 9);
        const n = h * 100 + t * 10 + o;
        const askTen = Math.random() < 0.5;
        const ans = askTen ? t : o;
        return {
          prompt: `在三位數 ${n} 中，「${askTen ? "十位" : "個位"}」數字是多少？`,
          answer: String(ans),
          choices: makeUniqueChoices(String(ans), [String(h), String(t), String(o), String((ans + 2) % 10), String((ans + 4) % 10)]),
          explain: `${n} 的百位是 ${h}、十位是 ${t}、個位是 ${o}。`
        };
      }
      if (v === 2) {
        const base = randInt(1, 2) * 100;
        const nums = shuffleArr([base + randInt(10, 29), base + randInt(30, 49), base + randInt(50, 69), base + randInt(70, 98)]);
        const askMax = Math.random() < 0.5;
        const ans = askMax ? Math.max(...nums) : Math.min(...nums);
        return {
          prompt: `下面四個三位數中，哪一個最${askMax ? "大" : "小"}？`,
          answer: String(ans),
          choices: nums.map(String),
          explain: `先比百位，百位相同就比十位，最${askMax ? "大" : "小"}的是 ${ans}。`
        };
      }
      if (v === 3) {
        const step = pickOne([5, 10]);
        const start = randInt(12, 22) * 10;
        const ans = start + 3 * step;
        return {
          prompt: `${step} 個一數：${start}、${start + step}、${start + 2 * step}、□，框框裡要填多少？`,
          answer: String(ans),
          choices: makeNumericChoices(ans, step, false, 100),
          explain: `每次加 ${step}，${start + 2 * step} + ${step} = ${ans}。`
        };
      }
      const b100 = randInt(1, 2), c10 = randInt(2, 8), c1 = randInt(1, 9);
      const ans = b100 * 100 + c10 * 10 + c1;
      return {
        prompt: `陸小虎存錢筒裡有 ${b100} 張 100 元、${c10} 個 10 元和 ${c1} 個 1 元，一共有幾元？`,
        answer: String(ans),
        choices: makeNumericChoices(ans, 10, false, 100),
        explain: `${b100 * 100} + ${c10 * 10} + ${c1} = ${ans} 元。`
      };
    }

    case "addsub2": {
      const v = randInt(0, 4);
      if (v === 0) {
        const a = randInt(28, 79), b = randInt(15, 95 - a + 25), ans = a + b;
        return {
          prompt: `用直式算算看：${a} + ${b} = ？`,
          answer: String(ans),
          choices: makeNumericChoices(ans, 1),
          explain: `${a} + ${b} = ${ans}（個位滿 10 要進 1 到十位！）。`
        };
      }
      if (v === 1) {
        const a = randInt(42, 95), b = randInt(15, a - 12), ans = a - b;
        return {
          prompt: `用直式算算看：${a} − ${b} = ？`,
          answer: String(ans),
          choices: makeNumericChoices(ans, 1),
          explain: `${a} − ${b} = ${ans}（個位不夠減要向十位借 1 當 10！）。`
        };
      }
      if (v === 2) {
        const ans = randInt(18, 49), b = randInt(16, 45), sum = ans + b;
        return {
          prompt: `加減互逆填空：□ + ${b} = ${sum}，框框裡的數是多少？`,
          answer: String(ans),
          choices: makeNumericChoices(ans, 2),
          explain: `用減法反推：${sum} − ${b} = ${ans}。`
        };
      }
      if (v === 3) {
        const a = randInt(25, 58), b = randInt(18, 42), ans = a + b;
        return {
          prompt: `文具店裡，筆記本一本 ${a} 元，自動鉛筆一枝 ${b} 元，各買一個共要幾元？`,
          answer: String(ans),
          choices: makeNumericChoices(ans, 2),
          explain: `${a} + ${b} = ${ans} 元。`
        };
      }
      const a = randInt(48, 86), b = randInt(19, a - 14), ans = a - b;
      return {
        prompt: `二年甲班有 ${a} 本故事書，二年乙班比甲班少 ${b} 本，二年乙班有幾本？`,
        answer: String(ans),
        choices: makeNumericChoices(ans, 2),
        explain: `少 ${b} 本用減法：${a} − ${b} = ${ans} 本。`
      };
    }

    case "length_cm": {
      const v = randInt(0, 3);
      if (v === 0) {
        const start = randInt(2, 6), len = randInt(5, 14), end = start + len;
        return {
          prompt: `陸小虎用斷掉的尺量彩色筆，筆尾對齊刻度 ${start} 公分，筆尖指著刻度 ${end} 公分，這枝筆長幾公分？`,
          answer: String(len),
          choices: makeNumericChoices(len, 1),
          explain: `從刻度 ${start} 到 ${end}，長度 = ${end} − ${start} = ${len} 公分。`
        };
      }
      if (v === 1) {
        const m = randInt(1, 3), cm = randInt(12, 85), ans = m * 100 + cm;
        return {
          prompt: `單位換算：${m} 公尺 ${cm} 公分等於多少公分？`,
          answer: String(ans),
          choices: makeNumericChoices(ans, 10, false, 100),
          explain: `1 公尺 = 100 公分，${m} 公尺是 ${m * 100} 公分，加上 ${cm} 公分 = ${ans} 公分。`
        };
      }
      if (v === 2) {
        const a = randInt(24, 58), b = randInt(15, 38), isAdd = Math.random() < 0.5;
        const ans = isAdd ? a + b : Math.abs(a - b) || 12;
        const big = Math.max(a, b), sml = Math.min(a, b);
        if (big === sml) return generateMathProblem("length_cm");
        return {
          prompt: isAdd
            ? `紅繩長 ${a} 公分，藍繩長 ${b} 公分，兩條繩子接起來共長幾公分？`
            : `紅繩長 ${big} 公分，藍繩長 ${sml} 公分，紅繩比藍繩長幾公分？`,
          answer: String(isAdd ? a + b : big - sml),
          choices: makeNumericChoices(isAdd ? a + b : big - sml, 2),
          explain: isAdd ? `${a} + ${b} = ${a + b} 公分。` : `${big} − ${sml} = ${big - sml} 公分。`
        };
      }
      const pick = pickOne([
        { q: "國小教室的「黑板長度」大約是多少？", ans: "4 公尺", ch: ["4 公分", "4 公尺", "40 公分", "40 公尺"], ex: "教室黑板大約有 4 公尺長（約 400 公分）。" },
        { q: "一枝全新鉛筆的長度大約是多少？", ans: "18 公分", ch: ["18 公分", "18 公尺", "2 公分", "180 公分"], ex: "一般鉛筆大約長 18 公分。" },
        { q: "橡皮擦的長度大約是多少？", ans: "4 公分", ch: ["4 公分", "4 公尺", "40 公分", "1 公尺"], ex: "常見橡皮擦大約 4～5 公分長。" }
      ]);
      return { prompt: pick.q, answer: pick.ans, choices: shuffleArr(pick.ch), explain: pick.ex };
    }

    case "mul_basic": {
      const v = randInt(0, 4);
      const a = randInt(2, 9), b = randInt(2, 9), ans = a * b;
      if (v === 0) {
        return {
          prompt: `每盒彩色筆有 ${a} 枝，陸小虎買了 ${b} 盒，一共有幾枝彩色筆？`,
          answer: String(ans),
          choices: makeNumericChoices(ans, a),
          explain: `${a} × ${b} = ${ans} 枝。`
        };
      }
      if (v === 1) {
        return {
          prompt: `九九乘法算算看：${a} × ${b} = ？`,
          answer: String(ans),
          choices: makeNumericChoices(ans, Math.min(a, b)),
          explain: `背乘法口訣：${a} × ${b} = ${ans}。`
        };
      }
      if (v === 2) {
        const rep = randInt(3, 7);
        const expr = Array.from({ length: rep }, () => a).join(" + ");
        return {
          prompt: `連加改寫成乘法：「${expr}」可以寫成 ${a} × □，框框裡應該填多少？`,
          answer: String(rep),
          choices: makeNumericChoices(rep, 1, false, 1),
          explain: `一共有 ${rep} 個 ${a} 連加，所以寫成 ${a} × ${rep}。`
        };
      }
      if (v === 3) {
        return {
          prompt: `乘法填空：${a} × □ = ${ans}，框框裡應該填幾？`,
          answer: String(b),
          choices: makeNumericChoices(b, 1, false, 1),
          explain: `因為 ${a} × ${b} = ${ans}，所以框框裡填 ${b}。`
        };
      }
      return {
        prompt: `妹妹存了 ${a} 枚貼紙，姐姐的貼紙是妹妹的 ${b} 倍，姐姐有幾枚貼紙？`,
        answer: String(ans),
        choices: makeNumericChoices(ans, a),
        explain: `「幾倍」用乘法：${a} × ${b} = ${ans} 枚。`
      };
    }

    case "clock_hm": {
      const v = randInt(0, 3);
      if (v === 0) {
        const h = randInt(1, 12), m = randInt(1, 11) * 5;
        const ans = `${h}時${m}分`;
        return {
          prompt: "看時鐘寫出正確時刻：",
          svg: svgClock(h, m),
          answer: ans,
          choices: makeUniqueChoices(ans, [`${h}時${(m + 5) % 60 || 5}分`, `${(h % 12) + 1}時${m}分`, `${h}時${Math.max(5, m - 10)}分`, `${h}時${(m + 15) % 60 || 15}分`]),
          explain: `短針走過 ${h}，長針指著 ${m / 5}（${m / 5} × 5 = ${m} 分），所以是 ${ans}。`
        };
      }
      if (v === 1) {
        const h = randInt(1, 11), m = randInt(1, 6) * 5, add = randInt(2, 5) * 5;
        const ans = `${h}時${m + add}分`;
        return {
          prompt: `現在是 ${h} 時 ${m} 分，再經過 ${add} 分鐘後是幾時幾分？`,
          answer: ans,
          choices: makeUniqueChoices(ans, [`${h}時${m + add + 5}分`, `${h}時${Math.max(5, m + add - 5)}分`, `${h + 1}時${m}分`, `${h}時${m + add + 10}分`]),
          explain: `分鐘相加：${m} + ${add} = ${m + add} 分，所以是 ${ans}。`
        };
      }
      if (v === 2) {
        const h = randInt(2, 10), m1 = randInt(1, 5) * 5, diff = randInt(2, 6) * 5, m2 = m1 + diff;
        return {
          prompt: `陸小虎從 ${h} 時 ${m1} 分開始看書，看到 ${h} 時 ${m2} 分，一共看了幾分鐘？`,
          answer: `${diff} 分鐘`,
          choices: makeUniqueChoices(`${diff} 分鐘`, [`${diff + 5} 分鐘`, `${Math.max(5, diff - 5)} 分鐘`, `${diff + 10} 分鐘`, `${m2} 分鐘`]),
          explain: `${m2} − ${m1} = ${diff} 分鐘。`
        };
      }
      const n = randInt(2, 9), ans = n * 5;
      return {
        prompt: `時鐘上的分針從 12 走到數字 ${n}，一共走了幾分鐘？`,
        answer: `${ans} 分鐘`,
        choices: makeUniqueChoices(`${ans} 分鐘`, [`${n} 分鐘`, `${ans + 5} 分鐘`, `${Math.max(5, ans - 5)} 分鐘`, `${n * 10} 分鐘`]),
        explain: `分針每走 1 大格是 5 分鐘，走 ${n} 大格 = 5 × ${n} = ${ans} 分鐘。`
      };
    }

    case "twostep_addsub": {
      const v = randInt(0, 4);
      if (v === 0) {
        const start = randInt(40, 85), lost = randInt(12, 28), gain = randInt(11, 32), ans = start - lost + gain;
        return {
          prompt: `陸小虎原本有 ${start} 張貼紙，送給妹妹 ${lost} 張後，爸爸又獎勵他 ${gain} 張，現在有幾張？`,
          answer: String(ans),
          choices: makeNumericChoices(ans, 2),
          explain: `第一步：${start} − ${lost} = ${start - lost}；第二步：${start - lost} + ${gain} = ${ans} 張。`
        };
      }
      if (v === 1) {
        const start = randInt(25, 55), gain = randInt(15, 35), lost = randInt(12, 30), ans = start + gain - lost;
        return {
          prompt: `公車上原本有 ${start} 人，到站後上車 ${gain} 人、下車 ${lost} 人，現在車上有幾人？`,
          answer: String(ans),
          choices: makeNumericChoices(ans, 2),
          explain: `先算上車後：${start} + ${gain} = ${start + gain}；再減下車：${start + gain} − ${lost} = ${ans} 人。`
        };
      }
      if (v === 2) {
        const a = randInt(18, 35), b = randInt(15, 32), c = randInt(12, 28), ans = a + b + c;
        return {
          prompt: `買鉛筆盒 ${a} 元、尺 ${b} 元、橡皮擦 ${c} 元，一共要付多少元？`,
          answer: String(ans),
          choices: makeNumericChoices(ans, 2),
          explain: `${a} + ${b} = ${a + b}，${a + b} + ${c} = ${ans} 元。`
        };
      }
      if (v === 3) {
        const a = randInt(22, 42), b = randInt(15, 36), ans = 100 - a - b;
        return {
          prompt: `陸小虎帶 100 元去買麵包 ${a} 元和牛奶 ${b} 元，老闆應該找回幾元？`,
          answer: String(ans),
          choices: makeNumericChoices(ans, 2),
          explain: `一共花了 ${a} + ${b} = ${a + b} 元，找回 100 − ${a + b} = ${ans} 元。`
        };
      }
      const total = randInt(65, 95), a = randInt(16, 28), b = randInt(15, 29), ans = total - a - b;
      return {
        prompt: `一箱蘋果有 ${total} 顆，分給爺爺 ${a} 顆、阿姨 ${b} 顆，箱子裡還剩幾顆？`,
        answer: String(ans),
        choices: makeNumericChoices(ans, 2),
        explain: `${total} − ${a} = ${total - a}，${total - a} − ${b} = ${ans} 顆。`
      };
    }

    // ======================== 三年級 ========================
    case "num10000": {
      const v = randInt(0, 4);
      if (v === 0) {
        const th = randInt(1, 7), hu = randInt(0, 9), te = randInt(1, 9), on = randInt(1, 9);
        const n = th * 1000 + hu * 100 + te * 10 + on;
        const delta = randInt(1, 2) * 1000 + pickOne([0, 100, 200]);
        const isMore = Math.random() < 0.5 || n <= delta;
        const ans = isMore ? n + delta : n - delta;
        return {
          prompt: `比 ${n} ${isMore ? "多" : "少"} ${delta} 的數是多少？`,
          answer: String(ans),
          choices: makeNumericChoices(ans, 100),
          explain: `${n} ${isMore ? "+" : "−"} ${delta} = ${ans}。`
        };
      }
      if (v === 1) {
        const th = randInt(2, 9), hu = randInt(0, 9), te = randInt(0, 9), on = randInt(1, 9);
        const ans = th * 1000 + hu * 100 + te * 10 + on;
        return {
          prompt: `${th} 個千、${hu} 個百、${te} 個十和 ${on} 個一合起來是多少？`,
          answer: String(ans),
          choices: makeUniqueChoices(String(ans), [
            String(th * 1000 + te * 100 + hu * 10 + on),
            String(ans + 100),
            String(ans + 10),
            String(Math.max(1000, ans - 100))
          ]),
          explain: `${th * 1000} + ${hu * 100} + ${te * 10} + ${on} = ${ans}。`
        };
      }
      if (v === 2) {
        const th = randInt(1, 9), hu = pickOne([0, 0, randInt(1, 9)]), te = pickOne([0, randInt(1, 9)]), on = randInt(1, 9);
        const ans = th * 1000 + hu * 100 + te * 10 + on;
        const zh = formatZhNum(ans);
        return {
          prompt: `「${zh}」寫成阿拉伯數字是多少？`,
          answer: String(ans),
          choices: makeUniqueChoices(String(ans), [
            String(th * 1000 + te * 100 + on),
            String(th * 1000 + hu * 10 + on),
            String(ans + 100),
            String(ans + 10)
          ]),
          explain: `「${zh}」的千位是 ${th}、百位是 ${hu}、十位是 ${te}、個位是 ${on}，寫作 ${ans}。`
        };
      }
      if (v === 3) {
        const th = randInt(3, 8);
        const nums = shuffleArr([
          th * 1000 + randInt(100, 299),
          th * 1000 + randInt(300, 499),
          th * 1000 + randInt(500, 699),
          th * 1000 + randInt(700, 999)
        ]);
        const askMax = Math.random() < 0.5;
        const ans = askMax ? Math.max(...nums) : Math.min(...nums);
        return {
          prompt: `比較四位數的大小，下面哪一個數最${askMax ? "大" : "小"}？`,
          answer: String(ans),
          choices: nums.map(String),
          explain: `千位都是 ${th}，比較百位數字就能找出最${askMax ? "大" : "小"}的是 ${ans}。`
        };
      }
      const step = pickOne([100, 500, 1000]);
      const start = randInt(15, 55) * 100;
      const ans = start + 2 * step;
      return {
        prompt: `數線規律填空：${start} → ${start + step} → □ → ${start + 3 * step}，框框裡應該填多少？`,
        answer: String(ans),
        choices: makeNumericChoices(ans, step),
        explain: `每一格增加 ${step}，${start + step} + ${step} = ${ans}。`
      };
    }

    case "addsub4": {
      const v = randInt(0, 4);
      if (v === 0) {
        const a = randInt(2340, 6580), b = randInt(1250, 2980), ans = a + b;
        return {
          prompt: `四位數加法：${a} + ${b} = ？`,
          answer: String(ans),
          choices: makeNumericChoices(ans, 10),
          explain: `從個位逐位進位相加，${a} + ${b} = ${ans}。`
        };
      }
      if (v === 1) {
        const a = randInt(4, 8) * 1000 + randInt(1, 9) * 10 + randInt(1, 6);
        const b = randInt(1245, 3689), ans = a - b;
        return {
          prompt: `四位數減法（小心中間有 0 借位）：${a} − ${b} = ？`,
          answer: String(ans),
          choices: makeNumericChoices(ans, 10),
          explain: `${a} − ${b} = ${ans}（驗算：${ans} + ${b} = ${a}）。`
        };
      }
      if (v === 2) {
        const a = randInt(2400, 4800), b = randInt(1200, 2600), isAdd = Math.random() < 0.5;
        const ans = isAdd ? a + b : a - b;
        return {
          prompt: isAdd
            ? `動物園上午有 ${a} 人入園，下午有 ${b} 人入園，這一天共有幾人入園？`
            : `書局原有 ${a} 本故事書，這個月賣出 ${b} 本，還剩下幾本？`,
          answer: String(ans),
          choices: makeNumericChoices(ans, 10),
          explain: `${a} ${isAdd ? "+" : "−"} ${b} = ${ans}。`
        };
      }
      if (v === 3) {
        const ans = randInt(1250, 3850), b = randInt(1150, 2950), sum = ans + b;
        return {
          prompt: `加減互逆填空：□ + ${b} = ${sum}，框框裡應該填多少？`,
          answer: String(ans),
          choices: makeNumericChoices(ans, 10),
          explain: `反推算式：${sum} − ${b} = ${ans}。`
        };
      }
      const h1 = randInt(2, 6), h2 = randInt(2, 5);
      const a = h1 * 100 + pickOne([-3, -2, -1, 1, 2, 3]);
      const b = h2 * 100 + pickOne([-4, -2, 1, 2, 3]);
      const ans = (h1 + h2) * 100;
      return {
        prompt: `百位估算：${a} + ${b} 的結果「大約」是多少？`,
        answer: String(ans),
        choices: makeNumericChoices(ans, 100),
        explain: `${a} 大約是 ${h1 * 100}，${b} 大約是 ${h2 * 100}，合起來大約是 ${ans}。`
      };
    }

    case "unit_g3": {
      const v = randInt(0, 4);
      if (v === 0) {
        const L = randInt(1, 5), mL = randInt(1, 9) * 50 + pickOne([0, 25]);
        const ans = L * 1000 + mL;
        return {
          prompt: `容量換算：${L} 公升 ${mL} 毫升等於多少毫升？`,
          answer: `${ans} 毫升`,
          choices: makeUniqueChoices(`${ans} 毫升`, [`${L * 100 + mL} 毫升`, `${ans + 100} 毫升`, `${ans + 1000} 毫升`, `${Math.max(100, ans - 100)} 毫升`]),
          explain: `1 公升 = 1000 毫升，${L} 公升 = ${L * 1000} 毫升，加 ${mL} 毫升 = ${ans} 毫升。`
        };
      }
      if (v === 1) {
        const L = randInt(1, 4), mL = randInt(1, 9) * 100 + randInt(1, 9) * 10;
        const total = L * 1000 + mL;
        const ans = `${L} 公升 ${mL} 毫升`;
        return {
          prompt: `一桶紅茶有 ${total} 毫升，也可以記作幾公升幾毫升？`,
          answer: ans,
          choices: makeUniqueChoices(ans, [`${L + 1} 公升 ${mL} 毫升`, `${L} 公升 ${Math.max(10, mL - 100)} 毫升`, `${L} 公升 ${Math.floor(mL / 10)} 毫升`, `${Math.max(1, L - 1)} 公升 ${mL} 毫升`]),
          explain: `${total} 毫升 = ${L * 1000} 毫升 + ${mL} 毫升 = ${ans}。`
        };
      }
      if (v === 2) {
        const cm = randInt(2, 12), mm = randInt(1, 9), ans = cm * 10 + mm;
        return {
          prompt: `長度換算：${cm} 公分 ${mm} 毫米等於多少毫米？`,
          answer: `${ans} 毫米`,
          choices: makeUniqueChoices(`${ans} 毫米`, [`${cm + mm} 毫米`, `${cm * 100 + mm} 毫米`, `${ans + 10} 毫米`, `${Math.max(10, ans - 10)} 毫米`]),
          explain: `1 公分 = 10 毫米，${cm} 公分 = ${cm * 10} 毫米，加 ${mm} 毫米 = ${ans} 毫米。`
        };
      }
      if (v === 3) {
        const a = randInt(35, 78), b = randInt(14, 34), ans = a + b;
        return {
          prompt: `甲緞帶長 ${Math.floor(a / 10)} 公分 ${a % 10} 毫米，乙緞帶長 ${Math.floor(b / 10)} 公分 ${b % 10} 毫米，兩條共長幾毫米？`,
          answer: `${ans} 毫米`,
          choices: makeUniqueChoices(`${ans} 毫米`, [`${ans + 10} 毫米`, `${ans - 10} 毫米`, `${ans + 2} 毫米`, `${Math.abs(a - b) || 12} 毫米`]),
          explain: `先換成毫米：${a} 毫米 + ${b} 毫米 = ${ans} 毫米（也就是 ${Math.floor(ans / 10)} 公分 ${ans % 10} 毫米）。`
        };
      }
      const total = randInt(12, 25) * 100, drink = randInt(3, 9) * 100 + pickOne([0, 50]);
      const ans = total - drink;
      return {
        prompt: `水壺裡原本有 ${total} 毫升開水，陸小虎喝掉了 ${drink} 毫升，還剩下多少毫升？`,
        answer: `${ans} 毫升`,
        choices: makeUniqueChoices(`${ans} 毫升`, [`${ans + 100} 毫升`, `${Math.max(50, ans - 100)} 毫升`, `${ans + 50} 毫升`, `${total + drink} 毫升`]),
        explain: `${total} − ${drink} = ${ans} 毫升。`
      };
    }

    case "mul3x1": {
      const v = randInt(0, 4);
      if (v === 0) {
        const a = randInt(125, 489), b = randInt(3, 9), ans = a * b;
        return {
          prompt: `三位數乘法算算看：${a} × ${b} = ？`,
          answer: String(ans),
          choices: makeNumericChoices(ans, 10),
          explain: `${a} × ${b} = ${ans}（可在右側計算紙列直式計算！）。`
        };
      }
      if (v === 1) {
        const h = randInt(2, 7), o = randInt(2, 9), b = randInt(3, 8);
        const a = Math.random() < 0.5 ? h * 100 + o : h * 100 + o * 10;
        const ans = a * b;
        return {
          prompt: `小心數字 0 的乘法：${a} × ${b} = ？`,
          answer: String(ans),
          choices: makeNumericChoices(ans, 10),
          explain: `${a} × ${b} = ${ans}（0 乘任何數都是 0，但別忘了加上前一位的進位！）。`
        };
      }
      if (v === 2) {
        const a = randInt(34, 89), b = randInt(4, 9), ans = a * b;
        return {
          prompt: `二位數乘一位數：${a} × ${b} = ？`,
          answer: String(ans),
          choices: makeNumericChoices(ans, 10),
          explain: `${a} × ${b} = ${ans}。`
        };
      }
      if (v === 3) {
        const price = randInt(125, 390), qty = randInt(3, 7), ans = price * qty;
        const item = pickOne(["盒積木", "本百科全書", "件外套", "盒餅乾禮盒"]);
        return {
          prompt: `一${item}賣 ${price} 元，媽媽買了 ${qty} ${item[0]}，一共要付多少元？`,
          answer: String(ans),
          choices: makeNumericChoices(ans, 10),
          explain: `${price} × ${qty} = ${ans} 元。`
        };
      }
      const w = randInt(115, 280), times = randInt(3, 6), ans = w * times;
      return {
        prompt: `一顆小西瓜重 ${w} 公克，大西瓜的重量是小西瓜的 ${times} 倍，大西瓜重幾公克？`,
        answer: String(ans),
        choices: makeNumericChoices(ans, 10),
        explain: `${w} × ${times} = ${ans} 公克。`
      };
    }

    case "div_rem": {
      // 三年級除法：商嚴格限制為一位數（2～9），絕不出現商 >= 10（包含所有誘答選項）
      const v = randInt(0, 4);
      if (v === 0) {
        const d = randInt(3, 9), q = randInt(2, 9), r = randInt(1, d - 1);
        const n = d * q + r;
        const ans = `${q}…${r}`;
        const qAlt = q < 9 ? q + 1 : q - 1;
        const qAlt2 = q > 2 ? q - 1 : q + 1;
        const rAlt = (r % (d - 1)) + 1;
        const choices = makeUniqueChoices(ans, [`${q}…${rAlt}`, `${qAlt}…${r}`, `${qAlt2}…${r}`, `${qAlt}…${rAlt}`, `${qAlt2}…${rAlt}`]);
        return {
          prompt: `把 ${n} 顆橘子每 ${d} 顆裝成一袋，最多裝幾袋、剩幾顆？（商…餘數）`,
          answer: ans,
          choices,
          explain: `${n} ÷ ${d} = ${q} 餘 ${r}（驗算：${d} × ${q} + ${r} = ${n}，餘數 ${r} < ${d}）。`
        };
      }
      if (v === 1) {
        const d = randInt(3, 9), q = randInt(2, 9), n = d * q;
        const cands = [q + 1, q - 1, q + 2, q - 2, q + 3].filter((x) => x >= 1 && x <= 9).map(String);
        return {
          prompt: `整除算算看：${n} ÷ ${d} = ？`,
          answer: String(q),
          choices: makeUniqueChoices(String(q), cands),
          explain: `想九九乘法：${d} × ${q} = ${n}，所以 ${n} ÷ ${d} = ${q}。`
        };
      }
      if (v === 2) {
        // 至少需要幾個盒子（商加 1，仍維持 q + 1 <= 9）
        const d = randInt(4, 9), q = randInt(2, 8), r = randInt(1, d - 1);
        const n = d * q + r;
        const ans = q + 1;
        const cands = [q, Math.max(1, q - 1), Math.min(9, ans + 1), Math.max(1, ans - 2), r].filter((x) => x >= 1 && x <= 9).map(String);
        return {
          prompt: `有 ${n} 顆水蜜桃，每 ${d} 顆裝滿一盒，如果要「全部」裝進盒子裡，至少需要幾個盒子？`,
          answer: String(ans),
          choices: makeUniqueChoices(String(ans), cands),
          explain: `${n} ÷ ${d} = ${q} 盒餘 ${r} 顆，剩下的 ${r} 顆還需要多 1 個盒子，所以共要 ${q} + 1 = ${ans} 個盒子！`
        };
      }
      if (v === 3) {
        // 最多能裝滿幾包（餘數捨去，商 2~9）
        const d = randInt(4, 9), q = randInt(2, 9), r = randInt(1, d - 1);
        const n = d * q + r;
        const cands = [q < 9 ? q + 1 : q - 2, Math.max(1, q - 1), Math.max(1, q - 2), r].filter((x) => x >= 1 && x <= 9).map(String);
        return {
          prompt: `每 ${d} 顆餅乾裝成一包禮袋，${n} 顆餅乾「最多可以裝滿」幾包？`,
          answer: String(q),
          choices: makeUniqueChoices(String(q), cands),
          explain: `${n} ÷ ${d} = ${q} 餘 ${r}，剩下的 ${r} 顆不夠再裝滿一包，所以最多裝滿 ${q} 包。`
        };
      }
      // 驗算反推被除數 或 餘數最大多少
      if (Math.random() < 0.5) {
        const d = randInt(4, 9), q = randInt(2, 9), r = randInt(1, d - 1), n = d * q + r;
        return {
          prompt: `除法驗算：□ ÷ ${d} = ${q} … ${r}，請問被除數 □ 是多少？`,
          answer: String(n),
          choices: makeNumericChoices(n, 1),
          explain: `被除數 = 除數 × 商 + 餘數 = ${d} × ${q} + ${r} = ${n}。`
        };
      }
      const d = randInt(4, 9), ans = d - 1;
      const cands = [d, d - 2, Math.min(9, d + 1), 1, 2].filter((x) => x >= 1 && x <= 9).map(String);
      return {
        prompt: `一個數除以 ${d}，如果有餘數，餘數「最大」可能是多少？`,
        answer: String(ans),
        choices: makeUniqueChoices(String(ans), cands),
        explain: `除法中「餘數一定要比除數小」，比 ${d} 小的最大整數是 ${ans}。`
      };
    }

    case "angle_type": {
      const v = randInt(0, 4);
      if (v === 0) {
        const pick = pickOne([
          { deg: randInt(35, 70), ans: "銳角" },
          { deg: 90, ans: "直角" },
          { deg: randInt(110, 150), ans: "鈍角" }
        ]);
        return {
          prompt: "觀察下圖的角度，這是一個什麼角？",
          svg: svgAngle(pick.deg),
          answer: pick.ans,
          choices: ["銳角", "直角", "鈍角"],
          explain: `${pick.deg}° ${pick.deg < 90 ? "小於 90°，是銳角" : pick.deg === 90 ? "剛好等於 90°，是直角" : "大於 90° 且小於 180°，是鈍角"}。`
        };
      }
      if (v === 1) {
        const deg = pickOne([25, 45, 68, 90, 105, 135, 160]);
        const ans = deg < 90 ? "銳角" : deg === 90 ? "直角" : "鈍角";
        return {
          prompt: `一個角張開的大小是 ${deg}°，請問它是哪一種角？`,
          answer: ans,
          choices: ["銳角", "直角", "鈍角"],
          explain: `${deg}° ${deg < 90 ? "比直角（90°）小，是銳角" : deg === 90 ? "等於 90°，是直角" : "比直角（90°）大，是鈍角"}。`
        };
      }
      if (v === 2) {
        const askDiam = Math.random() < 0.5;
        const r = randInt(3, 14), d = r * 2;
        return {
          prompt: askDiam
            ? `一個圓的「半徑」是 ${r} 公分，請問它的「直徑」是多少公分？`
            : `一個圓的「直徑」是 ${d} 公分，請問它的「半徑」是多少公分？`,
          answer: `${askDiam ? d : r} 公分`,
          choices: makeUniqueChoices(`${askDiam ? d : r} 公分`, [`${askDiam ? r : d} 公分`, `${(askDiam ? d : r) + 2} 公分`, `${Math.max(1, (askDiam ? d : r) - 2)} 公分`, `${r * 4} 公分`]),
          explain: `圓的直徑是半徑的 2 倍：直徑 ${d} 公分 = 半徑 ${r} 公分 × 2。`
        };
      }
      if (v === 3) {
        const pick = pickOne([
          { h: 3, ans: "直角", ex: "3 點整時，時針指 3、分針指 12，夾角剛好是 90° 直角。" },
          { h: 9, ans: "直角", ex: "9 點整時，時針指 9、分針指 12，夾角剛好是 90° 直角。" },
          { h: 2, ans: "銳角", ex: "2 點整夾角是 60°，小於 90°，是銳角。" },
          { h: 4, ans: "鈍角", ex: "4 點整夾角是 120°，大於 90°，是鈍角。" },
          { h: 5, ans: "鈍角", ex: "5 點整夾角是 150°，大於 90°，是鈍角。" }
        ]);
        return {
          prompt: `時鐘在「${pick.h} 點整」時，時針和分針形成的較小夾角是什麼角？`,
          svg: svgClock(pick.h, 0),
          answer: pick.ans,
          choices: ["銳角", "直角", "鈍角"],
          explain: pick.ex
        };
      }
      const qPick = pickOne([
        { q: "正方形和長方形各有幾個「直角」？", ans: "4 個", ch: ["2 個", "3 個", "4 個", "1 個"], ex: "正方形和長方形的四個角都是 90° 直角。" },
        { q: "把一個角的兩條邊畫長一倍，這個角的大小會怎麼變化？", ans: "不變", ch: ["變大一倍", "變小一半", "不變", "變成直角"], ex: "角的大小只和兩條邊「張開的程度」有關，和邊的長短無關！" }
      ]);
      return { prompt: qPick.q, answer: qPick.ans, choices: shuffleArr(qPick.ch), explain: qPick.ex };
    }

    case "twostep_g3": {
      const v = randInt(0, 3);
      if (v === 0) {
        const a = randInt(120, 380), b = randInt(110, 290), pay = 1000;
        const ans = pay - a - b;
        return {
          prompt: `陸小虎帶 1000 元買書包 ${a} 元和鉛筆盒 ${b} 元，還剩下多少元？`,
          answer: String(ans),
          choices: makeNumericChoices(ans, 10),
          explain: `共花 ${a} + ${b} = ${a + b} 元，剩下 1000 − ${a + b} = ${ans} 元。`
        };
      }
      if (v === 1) {
        const h1 = randInt(2, 6), h2 = randInt(2, 5);
        const a = h1 * 100 + pickOne([-8, -5, -2, 3, 6]);
        const b = h2 * 100 + pickOne([-7, -3, 2, 5, 8]);
        const ans = (h1 + h2) * 100;
        return {
          prompt: `估算看看：一本繪本 ${a} 元，一盒彩色筆 ${b} 元，兩樣合起來「大約」是幾百元？`,
          answer: `${ans} 元`,
          choices: makeUniqueChoices(`${ans} 元`, [`${ans + 100} 元`, `${ans - 100} 元`, `${ans + 200} 元`]),
          explain: `${a} ≈ ${h1 * 100}，${b} ≈ ${h2 * 100}，合起來大約是 ${ans} 元。`
        };
      }
      if (v === 2) {
        const start = randInt(320, 680), sold = randInt(115, 240), add = randInt(125, 260);
        const ans = start - sold + add;
        return {
          prompt: `麵包店上午做了 ${start} 個麵包，賣出 ${sold} 個後，下午又烤了 ${add} 個，現在有幾個麵包？`,
          answer: String(ans),
          choices: makeNumericChoices(ans, 10),
          explain: `${start} − ${sold} = ${start - sold}，${start - sold} + ${add} = ${ans} 個。`
        };
      }
      const a = randInt(140, 290), b = randInt(130, 260), c = randInt(110, 220), ans = a + b + c;
      return {
        prompt: `三年級三個班參加義賣，甲班賣了 ${a} 元、乙班 ${b} 元、丙班 ${c} 元，一共賣了多少元？`,
        answer: String(ans),
        choices: makeNumericChoices(ans, 10),
        explain: `${a} + ${b} = ${a + b}，${a + b} + ${c} = ${ans} 元。`
      };
    }

    case "frac_visual": {
      const v = randInt(0, 5);
      if (v === 0) {
        const den = pickOne([4, 5, 6, 8, 10]);
        const num = randInt(1, den - 1);
        const ans = `${num}/${den}`;
        return {
          prompt: "圖中黃色塗色部分，佔了整個圓的幾分之幾？",
          svg: svgFractionPie(num, den),
          answer: ans,
          choices: makeUniqueChoices(ans, [`${den - num}/${den}`, `${num}/${den + 1}`, `${Math.max(1, num - 1)}/${den}`, `${Math.min(den - 1, num + 1)}/${den}`, `${num}/${den - 1}`, `1/${den}`]),
          explain: `整個圓平分成 ${den} 份，塗色的有 ${num} 份，所以是 ${num}/${den}。`
        };
      }
      if (v === 1) {
        const den = pickOne([5, 6, 7, 8, 9, 10]);
        const num = randInt(1, den - 1);
        const ans = `${num}/${den}`;
        return {
          prompt: "看長條圖，綠色塗色部分佔了整條緞帶的幾分之幾？",
          svg: svgFractionBar(num, den),
          answer: ans,
          choices: makeUniqueChoices(ans, [`${den - num}/${den}`, `${num}/${den + 1}`, `${Math.max(1, num - 1)}/${den}`, `${Math.min(den - 1, num + 1)}/${den}`, `${num}/${den - 1}`]),
          explain: `整條緞帶平分成 ${den} 格，塗綠色的有 ${num} 格，所以是 ${num}/${den}。`
        };
      }
      if (v === 2) {
        const den = pickOne([5, 6, 7, 8, 9, 10, 12]);
        const a = randInt(1, den - 2), b = randInt(1, den - a);
        const sum = a + b;
        const ans = sum === den ? `${den}/${den}` : `${sum}/${den}`;
        return {
          prompt: `同分母分數加法：${a}/${den} + ${b}/${den} = ？`,
          answer: ans,
          choices: makeUniqueChoices(ans, [`${sum}/${den * 2}`, `${Math.max(1, sum - 1)}/${den}`, `${Math.min(den, sum + 1)}/${den}`, `${Math.abs(a - b) || 1}/${den}`, `${sum}/${den + 1}`]),
          explain: `同分母相加，分母不變（都是 ${den}），分子相加：${a} + ${b} = ${sum}，答案是 ${ans}${sum === den ? "（也就是 1）" : ""}。`
        };
      }
      if (v === 3) {
        const den = pickOne([5, 6, 7, 8, 9, 10, 12]);
        const a = randInt(3, den - 1), b = randInt(1, a - 1), diff = a - b;
        const ans = `${diff}/${den}`;
        return {
          prompt: `同分母分數減法：${a}/${den} − ${b}/${den} = ？`,
          answer: ans,
          choices: makeUniqueChoices(ans, [`${diff + 1}/${den}`, `${Math.max(1, diff - 1)}/${den}`, `${Math.min(den, a + b)}/${den}`, `${diff}/${den - 1}`, `1/${den}`]),
          explain: `同分母相減，分母維持 ${den}，分子相減：${a} − ${b} = ${diff}，答案是 ${ans}。`
        };
      }
      if (v === 4) {
        const den = pickOne([4, 5, 6, 7, 8, 9, 10]);
        const eat = randInt(1, den - 1), rem = den - eat;
        const ans = `${rem}/${den}`;
        const food = pickOne(["披薩", "草莓蛋糕", "蔥油餅", "巧克力派"]);
        return {
          prompt: `一個${food}平分成 ${den} 塊，陸小虎吃了 ${eat}/${den} 個，還剩下幾個${food}？`,
          answer: ans,
          choices: makeUniqueChoices(ans, [`${eat}/${den}`, `${Math.max(1, rem - 1)}/${den}`, `${Math.min(den, rem + 1)}/${den}`, `${rem}/${den + 1}`, `1/${den}`]),
          explain: `1 個就是 ${den}/${den}，用 1 − ${eat}/${den} = ${den}/${den} − ${eat}/${den} = ${ans} 個。`
        };
      }
      const den = pickOne([5, 6, 7, 8, 9, 10]);
      const a = randInt(1, den - 1);
      let b = randInt(1, den - 1);
      if (b === a) b = (a % (den - 1)) + 1;
      const sym = a > b ? ">" : "<";
      return {
        prompt: `同分母分數比大小：${a}/${den} □ ${b}/${den}，框框裡應該填哪一個符號？`,
        answer: sym,
        choices: [">", "<", "="],
        explain: `分母都是 ${den}，只要比較分子：${a} ${sym} ${b}，所以 ${a}/${den} ${sym} ${b}/${den}。`
      };
    }

    case "perimeter_rect": {
      const v = randInt(0, 4);
      if (v === 0) {
        const w = randInt(6, 18), h = randInt(4, 12), ans = (w + h) * 2;
        return {
          prompt: "這個長方形的周長是多少公分？",
          svg: svgRect(w, h),
          answer: String(ans),
          choices: makeNumericChoices(ans, 2),
          explain: `長方形周長 = (${w} + ${h}) × 2 = ${w + h} × 2 = ${ans} 公分。`
        };
      }
      if (v === 1) {
        const s = randInt(5, 19), ans = s * 4;
        return {
          prompt: "這個正方形的周長是多少公分？",
          svg: svgSquare(s),
          answer: String(ans),
          choices: makeNumericChoices(ans, 4),
          explain: `正方形四條邊一樣長，周長 = ${s} × 4 = ${ans} 公分。`
        };
      }
      if (v === 2) {
        const a = randInt(6, 14), b = randInt(6, 14), c = randInt(Math.abs(a - b) + 2, a + b - 2);
        const ans = a + b + c;
        return {
          prompt: `一個三角形的三條邊分別長 ${a} 公分、${b} 公分和 ${c} 公分，它的周長是多少公分？`,
          answer: String(ans),
          choices: makeNumericChoices(ans, 2),
          explain: `三角形周長就是三條邊相加：${a} + ${b} + ${c} = ${ans} 公分。`
        };
      }
      if (v === 3) {
        const s = randInt(4, 15), p = s * 4;
        return {
          prompt: `一個正方形手帕的周長是 ${p} 公分，請問它的邊長是幾公分？`,
          answer: String(s),
          choices: makeNumericChoices(s, 1),
          explain: `正方形四邊等長，邊長 = 周長 ÷ 4 = ${p} ÷ 4 = ${s} 公分。`
        };
      }
      const w = randInt(9, 18), h = randInt(4, w - 2), p = (w + h) * 2;
      return {
        prompt: `一個長方形卡片的周長是 ${p} 公分，已知長是 ${w} 公分，寬是幾公分？`,
        answer: String(h),
        choices: makeNumericChoices(h, 1),
        explain: `長 + 寬 = 周長 ÷ 2 = ${p / 2} 公分，所以寬 = ${p / 2} − ${w} = ${h} 公分。`
      };
    }

    // ======================== 四年級 ========================
    case "num100m": {
      const v = randInt(0, 3);
      if (v === 0) {
        const w = randInt(12, 85), th = randInt(1, 9);
        const ans = w * 10000 + th * 1000;
        return {
          prompt: `${w} 個萬和 ${th} 個千合起來是多少？`,
          answer: String(ans),
          choices: makeUniqueChoices(String(ans), [String(w * 1000 + th * 100), String(ans + 10000), String(ans + 1000), String(Math.max(10000, ans - 10000))]),
          explain: `${w} 萬 = ${w * 10000}，加上 ${th} 千（${th * 1000}）= ${ans}。`
        };
      }
      if (v === 1) {
        const a = randInt(25, 68), b = randInt(14, 49), isAdd = Math.random() < 0.5;
        const ans = isAdd ? a + b : a - b;
        return {
          prompt: `大數加減：${a} 萬 ${isAdd ? "+" : "−"} ${b} 萬 = ？`,
          answer: `${ans} 萬`,
          choices: makeUniqueChoices(`${ans} 萬`, [`${ans + 10} 萬`, `${Math.max(1, ans - 10)} 萬`, `${ans + 1} 萬`, `${Math.max(1, ans - 2)} 萬`]),
          explain: `單位都是「萬」，直接計算 ${a} ${isAdd ? "+" : "−"} ${b} = ${ans} 萬。`
        };
      }
      if (v === 2) {
        const m = randInt(2, 9), t = randInt(1, 9);
        const ans = m * 1000000 + t * 10000;
        return {
          prompt: `「${formatZhNum(m)}百零${formatZhNum(t)}萬」寫成阿拉伯數字是多少？`,
          answer: String(ans),
          choices: makeUniqueChoices(String(ans), [String(m * 100000 + t * 10000), String(m * 1000000 + t * 1000), String(m * 10000000 + t * 10000), String(ans + 100000)]),
          explain: `百萬位是 ${m}、萬位是 ${t}，其餘補 0，寫作 ${ans}。`
        };
      }
      const nums = shuffleArr([randInt(12, 29) * 10000, randInt(31, 49) * 10000, randInt(51, 79) * 10000, randInt(81, 98) * 10000]);
      const askMax = Math.random() < 0.5;
      const ans = askMax ? Math.max(...nums) : Math.min(...nums);
      return {
        prompt: `下列四個大數中，哪一個最${askMax ? "大" : "小"}？`,
        answer: String(ans),
        choices: nums.map(String),
        explain: `從最高位（十萬位）比大小，最${askMax ? "大" : "小"}的是 ${ans}。`
      };
    }

    case "mul_multi": {
      const v = randInt(0, 3);
      if (v === 0) {
        const a = randInt(18, 68), b = randInt(12, 38), ans = a * b;
        return {
          prompt: `二位數乘二位數：${a} × ${b} = ？`,
          answer: String(ans),
          choices: makeNumericChoices(ans, 10),
          explain: `${a} × ${b} = ${ans}。`
        };
      }
      if (v === 1) {
        const a = randInt(112, 345), b = randInt(12, 28), ans = a * b;
        return {
          prompt: `三位數乘二位數：${a} × ${b} = ？`,
          answer: String(ans),
          choices: makeNumericChoices(ans, 20),
          explain: `${a} × ${b} = ${ans}。`
        };
      }
      if (v === 2) {
        const a = randInt(14, 48) * 10, b = randInt(2, 7) * 10, ans = a * b;
        return {
          prompt: `末尾有 0 的乘法：${a} × ${b} = ？`,
          answer: String(ans),
          choices: makeUniqueChoices(String(ans), [String(ans / 10), String(ans + 100), String(ans - 100), String(ans * 10)]),
          explain: `先算 ${a / 10} × ${b / 10} = ${(a / 10) * (b / 10)}，再補上兩個 0 得到 ${ans}。`
        };
      }
      const price = randInt(125, 285), qty = randInt(12, 24), ans = price * qty;
      return {
        prompt: `校外教學門票一張 ${price} 元，四年級有 ${qty} 位學生參加，共要付多少元？`,
        answer: String(ans),
        choices: makeNumericChoices(ans, 20),
        explain: `${price} × ${qty} = ${ans} 元。`
      };
    }

    case "angle_g4": {
      const v = randInt(0, 3);
      if (v === 0) {
        const a = randInt(28, 72), ans = 180 - a;
        return {
          prompt: `兩個角拼成一個平角（180°），其中一個角是 ${a}°，另一個角是幾度？`,
          answer: `${ans}°`,
          choices: makeUniqueChoices(`${ans}°`, [`${90 - a > 0 ? 90 - a : a + 10}°`, `${ans + 10}°`, `${ans - 10}°`, `${360 - a}°`]),
          explain: `平角是 180°，另一個角 = 180° − ${a}° = ${ans}°。`
        };
      }
      if (v === 1) {
        const a = randInt(18, 68), ans = 90 - a;
        return {
          prompt: `兩個角合起來剛好是一個直角（90°），已知甲角是 ${a}°，乙角是幾度？`,
          answer: `${ans}°`,
          choices: makeUniqueChoices(`${ans}°`, [`${ans + 10}°`, `${Math.max(5, ans - 10)}°`, `${180 - a}°`, `${ans + 5}°`]),
          explain: `直角是 90°，乙角 = 90° − ${a}° = ${ans}°。`
        };
      }
      if (v === 2) {
        const steps = randInt(2, 7), ans = steps * 30;
        return {
          prompt: `時鐘上的分針從 12 順時針走到數字 ${steps}，一共旋轉了幾度？`,
          answer: `${ans}°`,
          choices: makeUniqueChoices(`${ans}°`, [`${ans + 30}°`, `${ans - 30}°`, `${steps * 15}°`, `${steps * 5}°`]),
          explain: `時鐘每 1 大格是 360° ÷ 12 = 30°，走 ${steps} 大格 = ${steps} × 30° = ${ans}°。`
        };
      }
      const pick = pickOne([
        { q: "一個「周角」等於幾度？", ans: "360°", ch: ["90°", "180°", "270°", "360°"], ex: "旋轉完整一圈是周角 360°（等於 4 個直角）。" },
        { q: "轉動 2 個直角的角度，叫做什麼角？", ans: "平角（180°）", ch: ["銳角", "直角（90°）", "平角（180°）", "周角（360°）"], ex: "2 個直角 = 90° × 2 = 180°，稱為平角。" }
      ]);
      return { prompt: pick.q, answer: pick.ans, choices: shuffleArr(pick.ch), explain: pick.ex };
    }

    case "div_multi": {
      const v = randInt(0, 3);
      if (v === 0) {
        const d = randInt(12, 26), q = randInt(11, 29), n = d * q;
        return {
          prompt: `整數除法：${n} ÷ ${d} = ？`,
          answer: String(q),
          choices: makeNumericChoices(q, 1),
          explain: `${n} ÷ ${d} = ${q}（驗算：${d} × ${q} = ${n}）。`
        };
      }
      if (v === 1) {
        const d = randInt(12, 24), q = randInt(8, 22), r = randInt(2, d - 2), n = d * q + r;
        const ans = `${q}…${r}`;
        return {
          prompt: `求商與餘數：${n} ÷ ${d} = ？（格式：商…餘數）`,
          answer: ans,
          choices: makeUniqueChoices(ans, [`${q + 1}…${r}`, `${q - 1}…${r}`, `${q}…${r + 1}`, `${q}…${r - 1}`]),
          explain: `${d} × ${q} = ${d * q}，餘數 ${n} − ${d * q} = ${r}，所以是 ${ans}。`
        };
      }
      if (v === 2) {
        const d = randInt(3, 9) * 10, q = randInt(8, 24), n = d * q;
        return {
          prompt: `末尾有 0 的除法：${n} ÷ ${d} = ？`,
          answer: String(q),
          choices: makeNumericChoices(q, 1),
          explain: `同時去掉一個 0：${n / 10} ÷ ${d / 10} = ${q}。`
        };
      }
      const d = randInt(14, 25), q = randInt(12, 26), n = d * q;
      return {
        prompt: `工廠把 ${n} 瓶果汁每 ${d} 瓶裝成一箱，剛好可以裝成幾箱？`,
        answer: String(q),
        choices: makeNumericChoices(q, 2),
        explain: `${n} ÷ ${d} = ${q} 箱。`
      };
    }

    case "triangle_angle": {
      const v = randInt(0, 3);
      if (v === 0) {
        const a = randInt(35, 75), b = randInt(35, 75), ans = 180 - a - b;
        return {
          prompt: `一個三角形的其中兩個內角分別是 ${a}° 和 ${b}°，請問第三個角是幾度？`,
          answer: `${ans}°`,
          choices: makeUniqueChoices(`${ans}°`, [`${ans + 5}°`, `${ans - 5}°`, `${ans + 10}°`, `${Math.max(10, ans - 10)}°`]),
          explain: `三角形內角和是 180°，180 − ${a} − ${b} = ${ans}°。`
        };
      }
      if (v === 1) {
        const top = randInt(2, 6) * 20;
        const base = (180 - top) / 2;
        return {
          prompt: `一個「等腰三角形」的頂角是 ${top}°，請問它的一個底角是幾度？`,
          answer: `${base}°`,
          choices: makeUniqueChoices(`${base}°`, [`${180 - top}°`, `${base + 10}°`, `${base - 10}°`, `${top}°`]),
          explain: `等腰三角形兩底角相等：(180° − ${top}°) ÷ 2 = ${base}°。`
        };
      }
      if (v === 2) {
        const a = randInt(22, 68), ans = 90 - a;
        return {
          prompt: `一個「直角三角形」中，其中一個銳角是 ${a}°，另一個銳角是幾度？`,
          answer: `${ans}°`,
          choices: makeUniqueChoices(`${ans}°`, [`${180 - a}°`, `${ans + 10}°`, `${Math.max(5, ans - 10)}°`, `${a}°`]),
          explain: `直角三角形另外兩個角加起來等於 90°，90° − ${a}° = ${ans}°。`
        };
      }
      const pick = pickOne([
        { q: "正三角形的每一個內角都是幾度？", ans: "60°", ch: ["45°", "60°", "90°", "120°"], ex: "正三角形三個角一樣大，180° ÷ 3 = 60°。" },
        { q: "一個三角形的三個角分別是 110°、40°、30°，它是哪一種三角形？", ans: "鈍角三角形", ch: ["銳角三角形", "直角三角形", "鈍角三角形", "正三角形"], ex: "有一個角（110°）大於 90°，所以是鈍角三角形。" },
        { q: "一個三角形三條邊分別是 6 公分、6 公分、9 公分，它是哪一種三角形？", ans: "等腰三角形", ch: ["正三角形", "等腰三角形", "直角三角形", "不等邊三角形"], ex: "有兩條邊一樣長（都是 6 公分），是等腰三角形。" }
      ]);
      return { prompt: pick.q, answer: pick.ans, choices: shuffleArr(pick.ch), explain: pick.ex };
    }

    case "frac_g4": {
      const v = randInt(0, 4);
      if (v === 0) {
        const d = pickOne([3, 4, 5, 6, 7, 8]);
        const w = randInt(1, 4), r = randInt(1, d - 1);
        const n = w * d + r;
        const ans = `${w}又${r}/${d}`;
        return {
          prompt: `假分數化為帶分數：${n}/${d} = ？`,
          answer: ans,
          choices: makeUniqueChoices(ans, [`${w + 1}又${r}/${d}`, `${w}又${(r % (d - 1)) + 1}/${d}`, `${Math.max(1, w - 1)}又${r}/${d}`, `${r}又${w}/${d}`]),
          explain: `${n} ÷ ${d} = ${w} … ${r}，所以 ${n}/${d} = ${ans}。`
        };
      }
      if (v === 1) {
        const d = pickOne([3, 4, 5, 6, 7, 8]);
        const w = randInt(1, 4), r = randInt(1, d - 1);
        const n = w * d + r;
        const ans = `${n}/${d}`;
        return {
          prompt: `帶分數化為假分數：${w}又${r}/${d} = ？`,
          answer: ans,
          choices: makeUniqueChoices(ans, [`${n + 1}/${d}`, `${n - 1}/${d}`, `${w + r}/${d}`, `${n + d}/${d}`]),
          explain: `分子 = ${w} × ${d} + ${r} = ${n}，分母維持 ${d}，答案是 ${ans}。`
        };
      }
      if (v === 2) {
        const d = pickOne([5, 6, 7, 8, 9]);
        const w1 = randInt(1, 3), n1 = randInt(1, d - 2);
        const w2 = randInt(1, 3), n2 = randInt(1, d - 1 - n1);
        const ans = `${w1 + w2}又${n1 + n2}/${d}`;
        return {
          prompt: `同分母帶分數加法：${w1}又${n1}/${d} + ${w2}又${n2}/${d} = ？`,
          answer: ans,
          choices: makeUniqueChoices(ans, [`${w1 + w2 + 1}又${n1 + n2}/${d}`, `${w1 + w2}又${Math.max(1, n1 + n2 - 1)}/${d}`, `${w1 + w2}又${n1 + n2}/${d * 2}`, `${w1 + w2 - 1}又${n1 + n2}/${d}`]),
          explain: `整數加整數（${w1} + ${w2} = ${w1 + w2}），分子加分子（${n1} + ${n2} = ${n1 + n2}），得 ${ans}。`
        };
      }
      if (v === 3) {
        const d = pickOne([5, 7, 8, 9, 10]);
        const n = randInt(1, 3), k = randInt(2, 4), resN = n * k;
        const ans = resN >= d ? (resN % d === 0 ? String(resN / d) : `${Math.floor(resN / d)}又${resN % d}/${d}`) : `${resN}/${d}`;
        return {
          prompt: `分數的整數倍：${n}/${d} × ${k} = ？`,
          answer: ans,
          choices: makeUniqueChoices(ans, [`${n}/${d * k}`, `${resN + 1}/${d}`, `${Math.max(1, resN - 1)}/${d}`, `${n + k}/${d}`]),
          explain: `分母不變、分子乘整數：${n} × ${k} = ${resN}，得 ${resN}/${d}${resN >= d ? " = " + ans : ""}。`
        };
      }
      const base = pickOne([[1, 2], [1, 3], [2, 3], [3, 4], [2, 5], [3, 5]]);
      const k = randInt(2, 4);
      const ans = base[0] * k;
      return {
        prompt: `等值分數填空：${base[0]}/${base[1]} = □/${base[1] * k}，框框裡應該填多少？`,
        answer: String(ans),
        choices: makeNumericChoices(ans, 1),
        explain: `分母乘以 ${k}（${base[1]} × ${k} = ${base[1] * k}），分子也要乘以 ${k}：${base[0]} × ${k} = ${ans}。`
      };
    }

    case "four_ops": {
      const v = randInt(0, 4);
      if (v === 0) {
        const a = randInt(12, 38), b = randInt(4, 9), c = randInt(3, 8), ans = a + b * c;
        return {
          prompt: `四則運算：${a} + ${b} × ${c} = ？`,
          answer: String(ans),
          choices: makeUniqueChoices(String(ans), [String((a + b) * c), String(ans + b), String(Math.max(1, ans - c)), String(ans + 10)]),
          explain: `先乘除、後加減！先算 ${b} × ${c} = ${b * c}，再算 ${a} + ${b * c} = ${ans}。`
        };
      }
      if (v === 1) {
        const a = randInt(12, 28), b = randInt(6, 18), c = randInt(3, 7), ans = (a + b) * c;
        return {
          prompt: `有括號先算：(${a} + ${b}) × ${c} = ？`,
          answer: String(ans),
          choices: makeUniqueChoices(String(ans), [String(a + b * c), String(ans + c), String(ans - c), String(ans + 10)]),
          explain: `括號先算：${a} + ${b} = ${a + b}，再乘 ${c} 得 ${ans}。`
        };
      }
      if (v === 2) {
        const c = randInt(4, 9), q = randInt(5, 12), b = c * q, a = randInt(15, 45), ans = a + q;
        return {
          prompt: `四則運算：${a} + ${b} ÷ ${c} = ？`,
          answer: String(ans),
          choices: makeNumericChoices(ans, 2),
          explain: `先算除法 ${b} ÷ ${c} = ${q}，再算 ${a} + ${q} = ${ans}。`
        };
      }
      if (v === 3) {
        const pair = pickOne([[25, 4, 100], [125, 8, 1000], [20, 5, 100]]);
        const mid = randInt(3, 9), ans = pair[2] * mid;
        return {
          prompt: `巧算練習：${pair[0]} × ${mid} × ${pair[1]} = ？`,
          answer: String(ans),
          choices: makeNumericChoices(ans, pair[2] === 1000 ? 100 : 20),
          explain: `先算 ${pair[0]} × ${pair[1]} = ${pair[2]}，再乘 ${mid} = ${ans}，超快！`
        };
      }
      const price = randInt(25, 55), qty = randInt(3, 6), total = 500, ans = total - price * qty;
      return {
        prompt: `併式計算：帶 500 元買 ${qty} 盒每盒 ${price} 元的餅乾，找回 500 − ${price} × ${qty} = ？元`,
        answer: String(ans),
        choices: makeNumericChoices(ans, 10),
        explain: `先算買餅乾花了 ${price} × ${qty} = ${price * qty} 元，500 − ${price * qty} = ${ans} 元。`
      };
    }

    case "dec_addsub": {
      const v = randInt(0, 4);
      if (v === 0) {
        const a = Number((randInt(15, 85) / 10).toFixed(1));
        const b = Number((randInt(12, 48) / 100 + randInt(1, 3)).toFixed(2));
        const ans = Number((a + b).toFixed(2));
        return {
          prompt: `小數加法（注意對齊小數點）：${a} + ${b} = ？`,
          answer: String(ans),
          choices: makeNumericChoices(ans, 0.1, true, 0.1),
          explain: `${a.toFixed(2)} + ${b.toFixed(2)} = ${ans}。`
        };
      }
      if (v === 1) {
        const a = randInt(4, 9);
        const b = Number((randInt(125, 385) / 100).toFixed(2));
        const ans = Number((a - b).toFixed(2));
        return {
          prompt: `整數減小數：${a} − ${b} = ？`,
          answer: String(ans),
          choices: makeNumericChoices(ans, 0.1, true, 0.1),
          explain: `把 ${a} 寫成 ${a.toFixed(2)} 再減去 ${b.toFixed(2)}，答案是 ${ans}。`
        };
      }
      if (v === 2) {
        const whole = randInt(2, 7);
        const nums = shuffleArr([`${whole}.08`, `${whole}.8`, `${whole}.18`, `${whole}.81`]);
        const askMax = Math.random() < 0.5;
        const ans = askMax ? `${whole}.81` : `${whole}.08`;
        return {
          prompt: `小數比大小：下列哪一個數最${askMax ? "大" : "小"}？`,
          answer: ans,
          choices: nums,
          explain: `補 0 成兩位小數比較：${whole}.08 < ${whole}.18 < ${whole}.80 < ${whole}.81，所以最${askMax ? "大" : "小"}是 ${ans}。`
        };
      }
      if (v === 3) {
        const w = randInt(1, 9), t = randInt(1, 9), h = randInt(1, 9);
        const askH = Math.random() < 0.5;
        const ans = askH ? h : t;
        return {
          prompt: `在小數 ${w}.${t}${h} 中，「${askH ? "百分位" : "十分位"}」的數字是多少？`,
          answer: String(ans),
          choices: makeUniqueChoices(String(ans), [String(w), String(t), String(h), String((ans + 2) % 10), String((ans + 3) % 10)]),
          explain: `小數點後第一位是十分位（${t}），第二位是百分位（${h}）。`
        };
      }
      const a = Number((randInt(115, 145) / 100).toFixed(2));
      const diff = Number((randInt(8, 25) / 100).toFixed(2));
      const ans = Number((a + diff).toFixed(2));
      return {
        prompt: `妹妹身高 ${a} 公尺，姐姐比妹妹高 ${diff} 公尺，姐姐身高是幾公尺？`,
        answer: String(ans),
        choices: makeNumericChoices(ans, 0.05, true, 0.5),
        explain: `${a.toFixed(2)} + ${diff.toFixed(2)} = ${ans} 公尺。`
      };
    }

    case "area_rect": {
      const v = randInt(0, 3);
      if (v === 0) {
        const w = randInt(7, 18), h = randInt(4, 12), ans = w * h;
        return {
          prompt: "這個長方形的「面積」是多少平方公分？",
          svg: svgRect(w, h),
          answer: String(ans),
          choices: makeUniqueChoices(String(ans), [String((w + h) * 2), String(ans + w), String(Math.max(4, ans - h)), String(ans + 10)]),
          explain: `長方形面積 = 長 × 寬 = ${w} × ${h} = ${ans} 平方公分（小心別算成周長喔！）。`
        };
      }
      if (v === 1) {
        const s = randInt(5, 14), ans = s * s;
        return {
          prompt: "這個正方形的「面積」是多少平方公分？",
          svg: svgSquare(s),
          answer: String(ans),
          choices: makeUniqueChoices(String(ans), [String(s * 4), String(ans + s), String(Math.max(4, ans - s)), String(ans + 10)]),
          explain: `正方形面積 = 邊長 × 邊長 = ${s} × ${s} = ${ans} 平方公分。`
        };
      }
      if (v === 2) {
        const w = randInt(8, 16), h = randInt(4, 11), area = w * h;
        return {
          prompt: `一塊長方形桌墊的面積是 ${area} 平方公分，長是 ${w} 公分，寬是幾公分？`,
          answer: String(h),
          choices: makeNumericChoices(h, 1),
          explain: `寬 = 面積 ÷ 長 = ${area} ÷ ${w} = ${h} 公分。`
        };
      }
      const m2 = randInt(2, 8), ans = m2 * 10000;
      return {
        prompt: `面積單位換算：${m2} 平方公尺等於多少平方公分？`,
        answer: String(ans),
        choices: makeUniqueChoices(String(ans), [String(m2 * 100), String(m2 * 1000), String(m2 * 100000), String((m2 + 1) * 10000)]),
        explain: `1 平方公尺 = 100 公分 × 100 公分 = 10000 平方公分，所以 ${m2} 平方公尺 = ${ans} 平方公分。`
      };
    }

    // ======================== 五年級 ========================
    case "gcd_lcm": {
      const v = randInt(0, 4);
      const pairs = [[12, 18], [16, 24], [18, 27], [15, 25], [14, 21], [20, 30], [24, 36], [18, 30], [24, 40]];
      if (v === 0 || v === 1) {
        const [a, b] = pickOne(pairs);
        const askGcd = v === 0;
        const ans = askGcd ? gcd(a, b) : lcm(a, b);
        return {
          prompt: `請問 ${a} 和 ${b} 的「${askGcd ? "最大公因數" : "最小公倍數"}」是多少？`,
          answer: String(ans),
          choices: makeNumericChoices(ans, askGcd ? 2 : 6),
          explain: `${a} 和 ${b} 的最大公因數是 ${gcd(a, b)}，最小公倍數是 ${lcm(a, b)}。`
        };
      }
      if (v === 2) {
        const target = pickOne([24, 30, 36, 42, 48]);
        const divs = [];
        for (let i = 3; i < target; i++) if (target % i === 0) divs.push(i);
        const nonDivs = [];
        for (let i = 4; i < 20; i++) if (target % i !== 0) nonDivs.push(i);
        const ans = pickOne(divs);
        return {
          prompt: `下列哪一個數是 ${target} 的「因數」？`,
          answer: String(ans),
          choices: makeUniqueChoices(String(ans), shuffleArr(nonDivs).slice(0, 3).map(String)),
          explain: `${target} ÷ ${ans} = ${target / ans}，剛好整除沒有餘數，所以 ${ans} 是 ${target} 的因數。`
        };
      }
      if (v === 3) {
        const ans = pickOne([123, 234, 345, 417, 528, 639]);
        const bads = [124, 235, 347, 418, 529, 641];
        return {
          prompt: "利用「3 的倍數判別法」，下列哪一個數是 3 的倍數？",
          answer: String(ans),
          choices: makeUniqueChoices(String(ans), shuffleArr(bads).slice(0, 3).map(String)),
          explain: `把 ${ans} 各位數字相加 = ${String(ans).split("").reduce((s, c) => s + Number(c), 0)}，是 3 的倍數！`
        };
      }
      const [a, b] = pickOne([[4, 6], [6, 8], [6, 9], [8, 12], [5, 6]]);
      const ans = lcm(a, b);
      return {
        prompt: `公倍數應用：哥哥每 ${a} 天去游泳一次，妹妹每 ${b} 天去一次，兩人今天同時去，最快幾天後會再次同一天去？`,
        answer: `${ans} 天`,
        choices: makeUniqueChoices(`${ans} 天`, [`${a + b} 天`, `${a * b} 天`, `${ans + a} 天`, `${gcd(a, b)} 天`]),
        explain: `求 ${a} 和 ${b} 的最小公倍數，答案是 ${ans} 天後。`
      };
    }

    case "frac_addsub": {
      const v = randInt(0, 4);
      if (v === 0 || v === 1) {
        const cases = [
          { p: "1/2 + 1/3", ans: "5/6", ex: "通分母為 6：3/6 + 2/6 = 5/6" },
          { p: "1/2 + 1/4", ans: "3/4", ex: "通分母為 4：2/4 + 1/4 = 3/4" },
          { p: "2/3 − 1/6", ans: "1/2", ex: "通分母為 6：4/6 − 1/6 = 3/6 = 1/2" },
          { p: "3/4 − 1/3", ans: "5/12", ex: "通分母為 12：9/12 − 4/12 = 5/12" },
          { p: "1/3 + 1/4", ans: "7/12", ex: "通分母為 12：4/12 + 3/12 = 7/12" },
          { p: "5/6 − 1/2", ans: "1/3", ex: "通分母為 6：5/6 − 3/6 = 2/6 = 1/3" },
          { p: "2/5 + 1/2", ans: "9/10", ex: "通分母為 10：4/10 + 5/10 = 9/10" },
          { p: "5/8 − 1/4", ans: "3/8", ex: "通分母為 8：5/8 − 2/8 = 3/8" },
          { p: "3/5 − 1/2", ans: "1/10", ex: "通分母為 10：6/10 − 5/10 = 1/10" }
        ];
        const pick = pickOne(cases);
        const pool = ["5/6", "3/4", "1/2", "5/12", "7/12", "1/3", "2/3", "9/10", "3/8", "1/10"];
        return {
          prompt: `異分母分數計算（請化為最簡分數）：${pick.p} = ？`,
          answer: pick.ans,
          choices: makeUniqueChoices(pick.ans, shuffleArr(pool.filter((x) => x !== pick.ans))),
          explain: pick.ex + "。"
        };
      }
      if (v === 2) {
        const base = pickOne([[2, 3], [3, 4], [3, 5], [4, 5], [5, 6], [2, 7]]);
        const k = randInt(2, 5);
        const n = base[0] * k, d = base[1] * k;
        const ans = `${base[0]}/${base[1]}`;
        return {
          prompt: `約分練習：把 ${n}/${d} 約分成「最簡分數」是多少？`,
          answer: ans,
          choices: makeUniqueChoices(ans, [`${base[0]}/${base[1] + 1}`, `${Math.max(1, base[0] - 1)}/${base[1]}`, `${base[0] + 1}/${base[1] + 1}`, `${base[1]}/${base[0]}`]),
          explain: `分子與分母同除以最大公因數 ${k}，得到最簡分數 ${ans}。`
        };
      }
      if (v === 3) {
        const pairs = [["2/3", "3/4", "<", "8/12 < 9/12"], ["3/5", "1/2", ">", "6/10 > 5/10"], ["5/6", "7/8", "<", "20/24 < 21/24"], ["4/5", "3/4", ">", "16/20 > 15/20"], ["5/8", "2/3", "<", "15/24 < 16/24"]];
        const [f1, f2, sym, ex] = pickOne(pairs);
        return {
          prompt: `通分比大小：${f1} □ ${f2}，框框裡應該填入哪一個符號？`,
          answer: sym,
          choices: [">", "<", "="],
          explain: `通分後比較：${ex}，所以 ${f1} ${sym} ${f2}。`
        };
      }
      const cases = [
        { q: "一瓶果汁，哥哥喝了 1/3 瓶，妹妹喝了 1/4 瓶，兩人一共喝了幾瓶？", ans: "7/12", ex: "1/3 + 1/4 = 4/12 + 3/12 = 7/12 瓶。" },
        { q: "一條彩帶長 5/6 公尺，包裝禮盒用掉 1/3 公尺，還剩下幾公尺？", ans: "1/2", ex: "5/6 − 1/3 = 5/6 − 2/6 = 3/6 = 1/2 公尺。" },
        { q: "陸小虎上午走了 3/4 公里，下午比上午少走 1/6 公里，下午走了幾公里？", ans: "7/12", ex: "3/4 − 1/6 = 9/12 − 2/12 = 7/12 公里。" }
      ];
      const c = pickOne(cases);
      return {
        prompt: c.q,
        answer: c.ans,
        choices: makeUniqueChoices(c.ans, ["5/12", "7/12", "1/2", "2/3", "3/4", "5/6"]),
        explain: c.ex
      };
    }

    case "poly_g5": {
      const v = randInt(0, 3);
      if (v === 0) {
        const pick = pickOne([
          { name: "四邊形", n: 4, sum: 360 },
          { name: "五邊形", n: 5, sum: 540 },
          { name: "六邊形", n: 6, sum: 720 }
        ]);
        return {
          prompt: `一個「${pick.name}」的內角和一共是幾度？`,
          answer: `${pick.sum}°`,
          choices: shuffleArr(["180°", "360°", "540°", "720°"]),
          explain: `${pick.name}可以分成 ${pick.n - 2} 個三角形，內角和 = (${pick.n} − 2) × 180° = ${pick.sum}°。`
        };
      }
      if (v === 1) {
        const good = pickOne(["4、5、6 公分", "5、7、10 公分", "6、6、8 公分"]);
        const bads = ["2、3、6 公分", "3、4、7 公分", "2、5、9 公分", "4、4、9 公分"];
        return {
          prompt: "下列哪一組長度的吸管「可以」圍成一個三角形？",
          answer: good,
          choices: makeUniqueChoices(good, shuffleArr(bads).slice(0, 3)),
          explain: `三角形任意兩邊長的和必須大於第三邊，「${good}」符合條件！`
        };
      }
      if (v === 2) {
        const pick = pickOne([
          { f: "1/4", deg: 90 },
          { f: "1/6", deg: 60 },
          { f: "1/8", deg: 45 },
          { f: "1/3", deg: 120 },
          { f: "1/2", deg: 180 }
        ]);
        return {
          prompt: `一個「${pick.f} 圓」的扇形，它的圓心角是幾度？`,
          answer: `${pick.deg}°`,
          choices: makeUniqueChoices(`${pick.deg}°`, ["45°", "60°", "90°", "120°", "180°"]),
          explain: `整個圓是 360°，${pick.f} 圓的圓心角 = 360° × ${pick.f} = ${pick.deg}°。`
        };
      }
      const a = randInt(70, 110), b = randInt(70, 110), c = randInt(70, 100);
      const ans = 360 - a - b - c;
      return {
        prompt: `一個四邊形的三個內角分別是 ${a}°、${b}°、${c}°，請問第四個角是幾度？`,
        answer: `${ans}°`,
        choices: makeUniqueChoices(`${ans}°`, [`${ans + 10}°`, `${ans - 10}°`, `${ans + 20}°`, `${Math.max(20, ans - 20)}°`]),
        explain: `四邊形內角和是 360°，360 − ${a} − ${b} − ${c} = ${ans}°。`
      };
    }

    case "area_poly": {
      const v = randInt(0, 3);
      if (v === 0) {
        const b = randInt(6, 16) * 2, h = randInt(5, 13), ans = (b * h) / 2;
        return {
          prompt: "計算下圖三角形的面積是多少平方公分？",
          svg: svgTriangleArea(b, h),
          answer: String(ans),
          choices: makeUniqueChoices(String(ans), [String(b * h), String(ans + 6), String(Math.max(6, ans - 6)), String(ans + 12)]),
          explain: `三角形面積 = 底 × 高 ÷ 2 = ${b} × ${h} ÷ 2 = ${ans} 平方公分。`
        };
      }
      if (v === 1) {
        const b = randInt(8, 18), h = randInt(5, 12), ans = b * h;
        return {
          prompt: "計算下圖「平行四邊形」的面積是多少平方公分？",
          svg: svgParallelogram(b, h),
          answer: String(ans),
          choices: makeUniqueChoices(String(ans), [String((b * h) / 2), String((b + h) * 2), String(ans + b), String(Math.max(6, ans - h))]),
          explain: `平行四邊形面積 = 底 × 高 = ${b} × ${h} = ${ans} 平方公分。`
        };
      }
      if (v === 2) {
        const top = randInt(6, 12), bot = top + randInt(2, 6) * 2, h = randInt(5, 11);
        const ans = ((top + bot) * h) / 2;
        return {
          prompt: "計算下圖「梯形」的面積是多少平方公分？",
          svg: svgTrapezoid(top, bot, h),
          answer: String(ans),
          choices: makeUniqueChoices(String(ans), [String((top + bot) * h), String(ans + h), String(Math.max(6, ans - h)), String(bot * h)]),
          explain: `梯形面積 = (上底 + 下底) × 高 ÷ 2 = (${top} + ${bot}) × ${h} ÷ 2 = ${ans} 平方公分。`
        };
      }
      const b = randInt(8, 16) * 2, h = randInt(5, 12), area = (b * h) / 2;
      return {
        prompt: `一個三角形的面積是 ${area} 平方公分，底是 ${b} 公分，請問它的「高」是幾公分？`,
        answer: String(h),
        choices: makeNumericChoices(h, 1),
        explain: `高 = 面積 × 2 ÷ 底 = ${area} × 2 ÷ ${b} = ${h} 公分。`
      };
    }

    // ======================== 六年級 ========================
    case "frac_div": {
      const v = randInt(0, 4);
      if (v === 0) {
        const cases = [
          { p: "3/4 ÷ 3/8", ans: "2", ex: "3/4 × 8/3 = 2" },
          { p: "2/3 ÷ 1/6", ans: "4", ex: "2/3 × 6/1 = 4" },
          { p: "5/6 ÷ 5/12", ans: "2", ex: "5/6 × 12/5 = 2" },
          { p: "3/5 ÷ 1/5", ans: "3", ex: "3/5 × 5/1 = 3" },
          { p: "4/7 ÷ 2/7", ans: "2", ex: "4/7 × 7/2 = 2" },
          { p: "9/10 ÷ 3/10", ans: "3", ex: "9/10 × 10/3 = 3" }
        ];
        const pick = pickOne(cases);
        return {
          prompt: `分數除法：${pick.p} = ？`,
          answer: pick.ans,
          choices: makeNumericChoices(Number(pick.ans), 1),
          explain: `除以分數等於乘以倒數：${pick.ex}。`
        };
      }
      if (v === 1) {
        const cases = [
          { p: "2/3 ÷ 4/5", ans: "5/6", ex: "2/3 × 5/4 = 10/12 = 5/6" },
          { p: "3/5 ÷ 9/10", ans: "2/3", ex: "3/5 × 10/9 = 2/3" },
          { p: "1/2 ÷ 2/3", ans: "3/4", ex: "1/2 × 3/2 = 3/4" },
          { p: "4/9 ÷ 2/3", ans: "2/3", ex: "4/9 × 3/2 = 2/3" },
          { p: "3/8 ÷ 3/4", ans: "1/2", ex: "3/8 × 4/3 = 1/2" }
        ];
        const pick = pickOne(cases);
        return {
          prompt: `分數除法（最簡分數）：${pick.p} = ？`,
          answer: pick.ans,
          choices: makeUniqueChoices(pick.ans, ["5/6", "2/3", "3/4", "1/2", "4/5", "3/5"]),
          explain: `乘以倒數並約分：${pick.ex}。`
        };
      }
      if (v === 2) {
        const n = randInt(2, 5), d = randInt(n + 1, 9), k = randInt(2, 4);
        const ans = simpFrac(n, d * k);
        return {
          prompt: `分數除以整數（化最簡）：${n}/${d} ÷ ${k} = ？`,
          answer: ans,
          choices: makeUniqueChoices(ans, [simpFrac(n * k, d), `${n}/${d + k}`, `${n}/${d * k + 1}`, "1/2", "2/3"]),
          explain: `除以 ${k} 等於乘以 1/${k}：${n}/${d} × 1/${k} = ${ans}。`
        };
      }
      if (v === 3) {
        const base = pickOne([[6, 2, 3], [8, 4, 5], [9, 3, 4], [10, 5, 6], [12, 3, 5]]);
        const [whole, n, d] = base;
        const ans = (whole * d) / n;
        return {
          prompt: `整數除以分數：${whole} ÷ ${n}/${d} = ？`,
          answer: String(ans),
          choices: makeNumericChoices(ans, 2),
          explain: `${whole} × ${d}/${n} = ${ans}。`
        };
      }
      const cases = [
        { q: "一桶鮮奶有 3/2 公升，每 3/8 公升倒滿一杯，一共可以倒滿幾杯？", ans: "4", ex: "3/2 ÷ 3/8 = 3/2 × 8/3 = 4 杯。" },
        { q: "一條長 4/5 公尺的緞帶，每 2/15 公尺剪成一段，可以剪成幾段？", ans: "6", ex: "4/5 ÷ 2/15 = 4/5 × 15/2 = 6 段。" },
        { q: "把 5/4 公斤的砂糖，每 1/4 公斤裝一袋，可以裝成幾袋？", ans: "5", ex: "5/4 ÷ 1/4 = 5 袋。" }
      ];
      const pick = pickOne(cases);
      return {
        prompt: pick.q,
        answer: pick.ans,
        choices: makeNumericChoices(Number(pick.ans), 1),
        explain: pick.ex
      };
    }

    case "pattern_g6": {
      const v = randInt(0, 3);
      if (v === 0) {
        const gap = pickOne([5, 8, 10, 12]), intervals = randInt(6, 12), len = gap * intervals;
        const both = Math.random() < 0.5;
        const ans = both ? intervals + 1 : intervals - 1;
        return {
          prompt: `植樹問題：長 ${len} 公尺的道路一旁，每隔 ${gap} 公尺種一棵樹，如果「兩端都${both ? "種" : "不種"}」，一共要種幾棵樹？`,
          answer: String(ans),
          choices: makeUniqueChoices(String(ans), [String(intervals), String(intervals + 1), String(intervals - 1), String(intervals + 2)]),
          explain: `間隔數 = ${len} ÷ ${gap} = ${intervals}；兩端都${both ? "種要 + 1" : "不種要 − 1"}，所以是 ${ans} 棵。`
        };
      }
      if (v === 1) {
        const gap = pickOne([5, 6, 10]), ans = randInt(8, 15), perim = gap * ans;
        return {
          prompt: `圓形池塘周長 ${perim} 公尺，沿著池塘周圍每隔 ${gap} 公尺放一張長椅，一共放幾張長椅？`,
          answer: String(ans),
          choices: makeUniqueChoices(String(ans), [String(ans + 1), String(ans - 1), String(ans + 2)]),
          explain: `封閉圓形「個數 = 間隔數」，${perim} ÷ ${gap} = ${ans} 張。`
        };
      }
      if (v === 2) {
        const sml = randInt(12, 28), diff = randInt(6, 16), big = sml + diff, sum = big + sml;
        return {
          prompt: `和差問題：兄妹兩人共有 ${sum} 顆彈珠，哥哥比妹妹多 ${diff} 顆，請問哥哥有幾顆？`,
          answer: String(big),
          choices: makeUniqueChoices(String(big), [String(sml), String(big + 2), String(big - 2), String(Math.floor(sum / 2))]),
          explain: `大數 = (和 + 差) ÷ 2 = (${sum} + ${diff}) ÷ 2 = ${big} 顆。`
        };
      }
      const a = randInt(3, 8), d = randInt(3, 7), k = randInt(6, 10);
      const ans = a + (k - 1) * d;
      return {
        prompt: `找數列規律：${a}、${a + d}、${a + 2 * d}、${a + 3 * d}…，請問第 ${k} 個數是多少？`,
        answer: String(ans),
        choices: makeNumericChoices(ans, d),
        explain: `每次增加 ${d}，第 ${k} 個數 = ${a} + (${k} − 1) × ${d} = ${ans}。`
      };
    }

    case "dec_div": {
      const v = randInt(0, 4);
      if (v === 0) {
        const d = pickOne([0.4, 0.5, 0.6, 0.8]), q = randInt(4, 15), n = Number((d * q).toFixed(1));
        return {
          prompt: `小數除法：${n} ÷ ${d} = ？`,
          answer: String(q),
          choices: makeNumericChoices(q, 1),
          explain: `同乘以 10 變成整數除法：${Math.round(n * 10)} ÷ ${Math.round(d * 10)} = ${q}。`
        };
      }
      if (v === 1) {
        const d = pickOne([0.2, 0.25, 0.5, 0.4]), q = randInt(6, 20);
        const n = Number((d * q).toFixed(2));
        if (!Number.isInteger(n)) return generateMathProblem("dec_div");
        return {
          prompt: `整數除以小數：${n} ÷ ${d} = ？`,
          answer: String(q),
          choices: makeNumericChoices(q, 2),
          explain: `${n} ÷ ${d} = ${q}（驗算：${d} × ${q} = ${n}）。`
        };
      }
      if (v === 2) {
        const d = randInt(3, 8), q = Number((randInt(12, 48) / 10).toFixed(1));
        const n = Number((d * q).toFixed(1));
        return {
          prompt: `小數除以整數：${n} ÷ ${d} = ？`,
          answer: String(q),
          choices: makeNumericChoices(q, 0.1, true, 0.2),
          explain: `照整數除法算並對齊小數點：${n} ÷ ${d} = ${q}。`
        };
      }
      if (v === 3) {
        const a = Number((randInt(24, 86) / 10).toFixed(1));
        const small = Math.random() < 0.5;
        const d = small ? pickOne([0.3, 0.6, 0.8]) : pickOne([1.2, 1.5, 2.4]);
        const sym = small ? ">" : "<";
        return {
          prompt: `不計算，直接判斷商與被除數的大小：${a} ÷ ${d} □ ${a}`,
          answer: sym,
          choices: [">", "<", "="],
          explain: `除數 ${d} ${small ? "小於 1，所以商會大於被除數（>）" : "大於 1，所以商會小於被除數（<）"}！`
        };
      }
      const d = pickOne([0.3, 0.4, 0.6, 0.8]), q = randInt(5, 14), n = Number((d * q).toFixed(1));
      return {
        prompt: `一條長 ${n} 公尺的繩子，每 ${d} 公尺剪成一段，一共可以剪成幾段？`,
        answer: String(q),
        choices: makeNumericChoices(q, 1),
        explain: `${n} ÷ ${d} = ${Math.round(n * 10)} ÷ ${Math.round(d * 10)} = ${q} 段。`
      };
    }

    case "ratio": {
      const v = randInt(0, 4);
      const basePairs = [[2, 3], [3, 4], [2, 5], [3, 5], [4, 5], [3, 7], [5, 6]];
      const [p, q] = pickOne(basePairs);
      if (v === 0) {
        const k = randInt(2, 7), a = p * k, b = q * k;
        const ans = `${p} : ${q}`;
        return {
          prompt: `把 ${a} : ${b} 化成「最簡整數比」，結果是多少？`,
          answer: ans,
          choices: makeUniqueChoices(ans, [`${q} : ${p}`, `${p} : ${q + 1}`, `${Math.max(1, p - 1)} : ${q}`, `${p + 1} : ${q + 1}`]),
          explain: `前項與後項同除以最大公因數 ${k}，得 ${ans}。`
        };
      }
      if (v === 1) {
        const k = randInt(2, 6), a = p * k, b = q * k;
        const ans = `${p}/${q}`;
        return {
          prompt: `請問 ${a} : ${b} 的「比值」是多少？（以最簡分數表示）`,
          answer: ans,
          choices: makeUniqueChoices(ans, [`${q}/${p}`, `${p}/${q + 1}`, `${Math.max(1, p - 1)}/${q}`, `${p + 1}/${q}`]),
          explain: `比值 = 前項 ÷ 後項 = ${a} ÷ ${b} = ${a}/${b} = ${ans}。`
        };
      }
      if (v === 2) {
        const k = randInt(2, 6), ans = q * k;
        return {
          prompt: `相等的比填空：${p} : ${q} = ${p * k} : □，框框裡應該填多少？`,
          answer: String(ans),
          choices: makeNumericChoices(ans, 2),
          explain: `前項乘以 ${k}（${p} × ${k} = ${p * k}），後項也要乘以 ${k}：${q} × ${k} = ${ans}。`
        };
      }
      if (v === 3) {
        const unit = randInt(4, 10), total = (p + q) * unit, ans = p * unit;
        return {
          prompt: `按比例分配：把 ${total} 顆糖果依 ${p} : ${q} 分給甲、乙兩人，甲可以分到幾顆？`,
          answer: String(ans),
          choices: makeUniqueChoices(String(ans), [String(q * unit), String(ans + unit), String(Math.max(2, ans - unit))]),
          explain: `總共分成 ${p} + ${q} = ${p + q} 份，每份 ${unit} 顆，甲得 ${p} 份 = ${ans} 顆。`
        };
      }
      const n1 = randInt(2, 5), per = randInt(15, 45), n2 = n1 + randInt(2, 5), ans = per * n2;
      return {
        prompt: `成正比應用：買 ${n1} 本筆記本要 ${n1 * per} 元，同樣的筆記本買 ${n2} 本需要多少元？`,
        answer: String(ans),
        choices: makeNumericChoices(ans, 10),
        explain: `先算 1 本 ${per} 元（${n1 * per} ÷ ${n1}），買 ${n2} 本共 ${per} × ${n2} = ${ans} 元。`
      };
    }

    case "circle_area": {
      const v = randInt(0, 4);
      const r = randInt(2, 7);
      if (v === 0) {
        const ans = Number((r * 2 * 3.14).toFixed(2));
        return {
          prompt: `一個圓的「半徑」是 ${r} 公分，它的「圓周長」大約是多少公分？（圓周率取 3.14）`,
          answer: String(ans),
          choices: makeNumericChoices(ans, 3.14, true, 1),
          explain: `圓周長 = 半徑 × 2 × 3.14 = ${r * 2} × 3.14 = ${ans} 公分。`
        };
      }
      if (v === 1) {
        const d = r * 2, ans = Number((d * 3.14).toFixed(2));
        return {
          prompt: `一個圓的「直徑」是 ${d} 公分，它的「圓周長」大約是多少公分？（圓周率取 3.14）`,
          answer: String(ans),
          choices: makeNumericChoices(ans, 3.14, true, 1),
          explain: `圓周長 = 直徑 × 3.14 = ${d} × 3.14 = ${ans} 公分。`
        };
      }
      if (v === 2) {
        const ans = Number((r * r * 3.14).toFixed(2));
        return {
          prompt: `一個圓的「半徑」是 ${r} 公分，它的「圓面積」大約是多少平方公分？（圓周率取 3.14）`,
          answer: String(ans),
          choices: makeNumericChoices(ans, 3.14, true, 1),
          explain: `圓面積 = 半徑 × 半徑 × 3.14 = ${r} × ${r} × 3.14 = ${ans} 平方公分。`
        };
      }
      if (v === 3) {
        const d = r * 2, ans = Number((r * r * 3.14).toFixed(2));
        return {
          prompt: `小心直徑陷阱！一個圓的「直徑」是 ${d} 公分，請問它的「圓面積」大約是多少平方公分？（圓周率取 3.14）`,
          answer: String(ans),
          choices: makeUniqueChoices(String(ans), [String(Number((d * d * 3.14).toFixed(2))), String(Number((d * 3.14).toFixed(2))), String(Number((ans + 3.14).toFixed(2)))]),
          explain: `先求半徑 = ${d} ÷ 2 = ${r} 公分，圓面積 = ${r} × ${r} × 3.14 = ${ans} 平方公分。`
        };
      }
      const r2 = pickOne([4, 6, 8, 10]);
      const isHalf = Math.random() < 0.5;
      const ans = Number((r2 * r2 * 3.14 * (isHalf ? 0.5 : 0.25)).toFixed(2));
      return {
        prompt: `扇形面積：一個半徑 ${r2} 公分的「${isHalf ? "1/2 圓" : "1/4 圓"}」扇形，面積大約是多少平方公分？（圓周率取 3.14）`,
        answer: String(ans),
        choices: makeNumericChoices(ans, 3.14, true, 1),
        explain: `整圓面積 ${r2} × ${r2} × 3.14 = ${(r2 * r2 * 3.14).toFixed(2)}，再乘 ${isHalf ? "1/2" : "1/4"} = ${ans} 平方公分。`
      };
    }

    case "speed": {
      const v = randInt(0, 4);
      if (v === 0) {
        const spd = randInt(8, 18), hr = randInt(2, 5), dist = spd * hr;
        return {
          prompt: `陸小虎騎單車的速率是每小時 ${spd} 公里，連續騎了 ${hr} 小時，一共騎了幾公里？`,
          answer: String(dist),
          choices: makeNumericChoices(dist, 4),
          explain: `距離 = 速率 × 時間 = ${spd} × ${hr} = ${dist} 公里。`
        };
      }
      if (v === 1) {
        const spd = randInt(45, 85), hr = randInt(2, 5), dist = spd * hr;
        return {
          prompt: `汽車開了 ${hr} 小時，一共行駛 ${dist} 公里，請問汽車的平均時速是每小時幾公里？`,
          answer: String(spd),
          choices: makeNumericChoices(spd, 5),
          explain: `速率 = 距離 ÷ 時間 = ${dist} ÷ ${hr} = ${spd} 公里/時。`
        };
      }
      if (v === 2) {
        const spd = pickOne([50, 60, 75, 80, 120]), min = randInt(4, 15), dist = spd * min;
        return {
          prompt: `陸小虎走路的分速是每分鐘 ${spd} 公尺，從家裡走到公園共 ${dist} 公尺，需要走幾分鐘？`,
          answer: String(min),
          choices: makeNumericChoices(min, 1),
          explain: `時間 = 距離 ÷ 速率 = ${dist} ÷ ${spd} = ${min} 分鐘。`
        };
      }
      if (v === 3) {
        const kmh = pickOne([18, 24, 30, 36, 48, 60]), mpm = (kmh * 1000) / 60;
        return {
          prompt: `速率單位換算：時速 ${kmh} 公里等於分速多少公尺？`,
          answer: `${mpm} 公尺/分`,
          choices: makeUniqueChoices(`${mpm} 公尺/分`, [`${kmh * 10} 公尺/分`, `${mpm * 2} 公尺/分`, `${mpm / 2} 公尺/分`, `${kmh * 60} 公尺/分`]),
          explain: `${kmh} 公里 = ${kmh * 1000} 公尺，1 小時 = 60 分鐘，${kmh * 1000} ÷ 60 = ${mpm} 公尺/分。`
        };
      }
      const s1 = randInt(50, 70), s2 = randInt(40, 60), min = randInt(4, 10), dist = (s1 + s2) * min;
      return {
        prompt: `相遇問題：甲分速 ${s1} 公尺、乙分速 ${s2} 公尺，兩人同時面對面出發，${min} 分鐘後剛好相遇，原本兩人相距幾公尺？`,
        answer: String(dist),
        choices: makeNumericChoices(dist, 20),
        explain: `兩人每分鐘共靠近 ${s1} + ${s2} = ${s1 + s2} 公尺，${min} 分鐘共走 ${s1 + s2} × ${min} = ${dist} 公尺。`
      };
    }

    default:
      return generateMathProblem("mul_basic");
  }
}
