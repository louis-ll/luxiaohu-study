// ============================================================================
// 國小國語生字學習站 — 完整互動邏輯 (app.js)
// ============================================================================

(function () {
  "use strict";

  const STORAGE_KEY = "kc_study_state_v1";
  const PROFILES_KEY = "kc_profiles_v1";
  const USER_AVATARS = ["🐯", "🐱", "🐰", "🐻", "🦊", "🐼", "🦄", "🦖"];

  function getProfileStorageKey(profileId) {
    return !profileId || profileId === "default" ? STORAGE_KEY : `${STORAGE_KEY}_${profileId}`;
  }

  function loadProfiles() {
    const fallback = { activeId: "default", list: [{ id: "default", name: "陸小虎", avatar: "🐯" }] };
    try {
      const raw = localStorage.getItem(PROFILES_KEY);
      if (!raw) return fallback;
      const parsed = JSON.parse(raw);
      if (!parsed || !Array.isArray(parsed.list) || !parsed.list.length) return fallback;
      const list = parsed.list
        .filter((u) => u && u.id && u.name)
        .map((u) => ({ id: String(u.id), name: String(u.name).slice(0, 12), avatar: u.avatar || "🐯" }));
      if (!list.length) return fallback;
      const activeId = list.some((u) => u.id === parsed.activeId) ? parsed.activeId : list[0].id;
      return { activeId, list };
    } catch (_) {
      return fallback;
    }
  }

  const profiles = loadProfiles();

  function saveProfiles() {
    try {
      localStorage.setItem(PROFILES_KEY, JSON.stringify(profiles));
    } catch (_) {}
  }

  function getActiveProfile() {
    return profiles.list.find((u) => u.id === profiles.activeId) || profiles.list[0];
  }

  // 預設狀態
  const defaultPersisted = {
    subject: "chinese", // 'chinese' | 'math'
    pub: "康軒版",
    grade: "三年級",
    selectedLessons: ["k3-1"],
    tab: "overview",
    showWordZy: false,
    ttsEnabled: true,
    strokeIncludeRead: true,
    strokeOnlyMistakes: false,
    strokeMode: "play", // 'play' | 'test'
    strokeGhost: true,
    strokeAutoPlay: true,
    strokeSfx: true,
    strokeBrushSfx: false,
    strokeStars: {},     // { char: 1..3 }
    strokeMistakes: {},  // { char: count }
    mathPub: "康軒版",
    mathGrade: "三年級",
    mathUnits: ["mk3-1"],
    mathTab: "practice", // 'summary' | 'practice' | 'quiz' | 'print'
    mathStars: 0,
    chineseQuizStars: 0,
    spentStars: 0,
    monsterCollection: {}, // { monsterId: count }
    monsterDraws: 0,
    buddyMonsterId: null,
    quizCount: 10,
    mathQuizCount: 10,
    mathWsCount: 10,
    savedWorksheets: [],
    savedSentences: []
  };

  const MATH_COUNT_OPTIONS = [10, 15, 20, 25, 30];
  function clampMathCount(n) {
    const v = Math.round(Number(n) || 10);
    return Math.min(30, Math.max(10, v));
  }

  function loadPersisted(profileId = profiles.activeId) {
    try {
      const raw = localStorage.getItem(getProfileStorageKey(profileId));
      if (!raw) return { ...defaultPersisted };
      const parsed = JSON.parse(raw);
      return {
        ...defaultPersisted,
        ...parsed,
        strokeStars: parsed.strokeStars || {},
        strokeMistakes: parsed.strokeMistakes || {},
        mathUnits: parsed.mathUnits || defaultPersisted.mathUnits,
        mathStars: Number(parsed.mathStars || 0),
        chineseQuizStars: Number(parsed.chineseQuizStars || 0),
        spentStars: Number(parsed.spentStars || 0),
        monsterCollection: parsed.monsterCollection && typeof parsed.monsterCollection === "object" ? parsed.monsterCollection : {},
        monsterDraws: Number(parsed.monsterDraws || 0),
        buddyMonsterId: parsed.buddyMonsterId || null,
        quizCount: clampMathCount(parsed.quizCount),
        mathQuizCount: clampMathCount(parsed.mathQuizCount),
        mathWsCount: clampMathCount(parsed.mathWsCount),
        savedWorksheets: parsed.savedWorksheets || [],
        savedSentences: parsed.savedSentences || []
      };
    } catch (_) {
      return { ...defaultPersisted };
    }
  }

  function savePersisted() {
    try {
      localStorage.setItem(getProfileStorageKey(profiles.activeId), JSON.stringify({
        subject: state.subject,
        pub: state.pub,
        grade: state.grade,
        selectedLessons: state.selectedLessons,
        tab: state.tab,
        showWordZy: state.showWordZy,
        ttsEnabled: state.ttsEnabled,
        strokeIncludeRead: state.strokeIncludeRead,
        strokeOnlyMistakes: state.strokeOnlyMistakes,
        strokeMode: state.strokeMode,
        strokeGhost: state.strokeGhost,
        strokeAutoPlay: state.strokeAutoPlay,
        strokeSfx: state.strokeSfx,
        strokeBrushSfx: state.strokeBrushSfx,
        strokeStars: state.strokeStars,
        strokeMistakes: state.strokeMistakes,
        mathPub: state.mathPub,
        mathGrade: state.mathGrade,
        mathUnits: state.mathUnits,
        mathTab: state.mathTab,
        mathStars: state.mathStars,
        chineseQuizStars: state.chineseQuizStars,
        spentStars: state.spentStars,
        monsterCollection: state.monsterCollection,
        monsterDraws: state.monsterDraws,
        buddyMonsterId: state.buddyMonsterId,
        quizCount: state.quizCount,
        mathQuizCount: state.mathQuizCount,
        mathWsCount: state.mathWsCount,
        savedWorksheets: state.savedWorksheets,
        savedSentences: state.savedSentences
      }));
    } catch (_) {}
  }

  const state = {
    ...loadPersisted(),
    panelOpen: true,
    searchQuery: "",
    activeCharIdx: 0,
    showDef: false,
    idiomModalKey: null,

    // Stroke Practice runtime
    strokeCustomChars: null, // array of chars when launched from custom editor
    strokeCharIdx: 0,
    strokeStep: 0,
    strokeErrorsOnChar: 0,
    strokeErrorsOnStep: 0,
    strokeShowHint: false,
    strokeCompleted: false,
    strokeMsg: "請跟著筆順在田字格裡寫寫看！",
    strokeMsgType: "", // '' | 'ok' | 'err'
    strokeUserStrokes: [], // for freehand mode
    strokeAnimTimer: null,
    strokeLessonPlaying: false,

    // Mandarin Dictation (看注音寫生字) runtime
    dictIdx: 0,
    dictShowWordHint: true,
    dictIncludeRead: false,
    dictRevealed: false,
    dictDataUrl: "",
    dictPassed: {}, // { char: true }

    // Quiz runtime
    quizSub: "radical", // 'radical' | 'handwrite' | 'idiom' | 'zhuyin'
    quizHideZy: false,
    quizQuestions: [],
    quizIdx: 0,
    quizScore: 0,
    quizAnswered: false,
    quizPicked: null,
    quizHwRevealed: false,
    quizHwDataUrl: "",

    // Print Worksheet runtime
    printType: "vocab", // 'vocab' | 'dictation' | 'radical' | 'stroke' | 'poly' | 'homo' | 'idiom'
    printBlankGrid: false,
    printStrokeFull: false,
    printIncludeAns: true,
    printAnsOnly: false,
    printIdiomZy: true,

    // Custom Worksheet Editor runtime
    editSub: "vocab", // 'vocab' | 'circle' | 'stroke' | 'poly' | 'homo'
    editTitle: "自編生字語詞練習卷",
    editInput: "希望 座位 課本 老師 故事 用力 微笑 快樂",
    editGridSize: "lg", // 'lg' (2cm) | 'sm' (1.5cm)
    editCellStates: {}, // key "wordIdx-charIdx" => 0:showAll, 1:blankChar, 2:blankZy, 3:blankAll

    // Custom Pattern Sentence Editor runtime
    sentTitle: "照樣寫短語與造句練習卷",
    sentShowZy: false,
    sentPhraseInput: "（閃閃發光）的（星星）\n（開開心心）地（去上學）\n在（操場上）（快樂地奔跑）",
    sentMakeInput: "一……就……\n不但……而且……\n自從（升上二年級），我就（每天自己整理書包）。",

    // Math Subject runtime
    mathPanelOpen: true,
    mathCurrentQ: null,
    mathAnswered: false,
    mathPicked: null,
    mathScratchColor: "#3d3131",
    mathQuizQs: [],
    mathQuizIdx: 0,
    mathQuizScore: 0,
    mathQuizAnswered: false,
    mathQuizPicked: null,
    mathWsQs: [],
    mathWsIncludeAns: true,
    mathWsAnsOnly: false,

    // Monster Gacha & Collection runtime
    monsterFilter: "all", // 'all' | 'owned' | 'missing'
    monsterDrawing: false,
    monsterReveal: null,
    monsterInspectId: null,

    // User Switcher Modal runtime
    userModalOpen: false,
    newUserAvatar: "🐱"
  };

  function getProfileStats(profileId) {
    if (profileId === profiles.activeId) {
      return { availStars: getAvailableStars(), ownedCount: getOwnedMonsterCount(), grade: state.grade };
    }
    const d = loadPersisted(profileId);
    const total = Object.values(d.strokeStars || {}).reduce((a, b) => a + b, 0) + (d.chineseQuizStars || 0) + (d.mathStars || 0);
    const availStars = Math.max(0, total - (d.spentStars || 0));
    const ownedCount = Object.keys(d.monsterCollection || {}).filter((k) => (d.monsterCollection[k] || 0) > 0).length;
    return { availStars, ownedCount, grade: d.grade || "三年級" };
  }

  function switchProfile(profileId) {
    if (!profiles.list.some((u) => u.id === profileId)) return;
    savePersisted();
    stopStrokeAnim();
    profiles.activeId = profileId;
    saveProfiles();
    const fresh = loadPersisted(profileId);
    Object.assign(state, fresh, {
      searchQuery: "",
      activeCharIdx: 0,
      showDef: false,
      idiomModalKey: null,
      strokeCustomChars: null,
      strokeCharIdx: 0,
      strokeStep: 0,
      strokeCompleted: false,
      dictIdx: 0,
      dictRevealed: false,
      dictDataUrl: "",
      quizQuestions: [],
      quizIdx: 0,
      quizScore: 0,
      quizAnswered: false,
      quizPicked: null,
      mathCurrentQ: null,
      mathAnswered: false,
      mathPicked: null,
      mathScratchDataUrl: "",
      mathQuizQs: [],
      mathQuizIdx: 0,
      mathQuizScore: 0,
      mathQuizAnswered: false,
      mathQuizPicked: null,
      mathWsQs: [],
      monsterDrawing: false,
      monsterReveal: null,
      monsterInspectId: null,
      userModalOpen: false
    });
    render();
  }

  // ==========================================================================
  // Utilities: HTML Escape, Zhuyin Vertical Rendering, TTS & Web Audio SFX
  // ==========================================================================
  function esc(str) {
    return String(str ?? "")
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;");
  }

  // 數學文字：把「w又a/b」與「a/b」顯示成直式分數（分子在上、分母在下）
  function mathText(str) {
    return esc(str)
      .replace(/(\d+)又(\d+)\/(\d+)/g, (_, w, n, d) =>
        `<span class="kc-mixed" role="math" aria-label="${w}又${d}分之${n}"><span class="kc-mixed-whole">${w}</span><span class="kc-frac"><span class="kc-frac-num">${n}</span><span class="kc-frac-den">${d}</span></span></span>`)
      .replace(/(\d+)\/(\d+)/g, (_, n, d) =>
        `<span class="kc-frac" role="math" aria-label="${d}分之${n}"><span class="kc-frac-num">${n}</span><span class="kc-frac-den">${d}</span></span>`);
  }
  // 朗讀用：把「a/b」唸成「b分之a」
  function mathSpeech(str) {
    return String(str ?? "").replace(/(\d+)\/(\d+)/g, (_, n, d) => `${d}分之${n}`);
  }

  function renderZhuyin(zy, size = "md") {
    if (!zy) return "";
    const trimmed = zy.trim();
    const isLight = trimmed.startsWith("˙");
    let body = isLight ? trimmed.slice(1) : trimmed;
    let tone = "";
    const last = body.slice(-1);
    if (last === "ˊ" || last === "ˇ" || last === "ˋ") {
      tone = last;
      body = body.slice(0, -1);
    }
    const chars = [...body].map((ch) => `<i>${esc(ch)}</i>`).join("");
    const dotHtml = isLight ? `<span class="kc-zv-dot">˙</span>` : "";
    const toneHtml = tone ? `<span class="kc-zv-tone">${esc(tone)}</span>` : "";
    return `<span class="kc-zv sz-${size}" aria-label="${esc(trimmed)}"><span class="kc-zv-col">${dotHtml}${chars}</span>${toneHtml}</span>`;
  }

  function renderWordWithZy(word, zyStr, showZy, size = "sm") {
    if (!showZy || !zyStr) return esc(word);
    const chars = [...word];
    const syls = zyStr.trim().split(/\s+/);
    return chars
      .map((ch, idx) => {
        const z = syls[idx] || "";
        return `<span class="kc-char-with-zy"><span>${esc(ch)}</span>${z ? renderZhuyin(z, size) : ""}</span>`;
      })
      .join("");
  }

  function getCharZhuyin(ch) {
    if (CHAR_DB[ch] && CHAR_DB[ch].z) return CHAR_DB[ch].z;
    if (typeof EXTRA_ZHUYIN !== "undefined" && EXTRA_ZHUYIN[ch]) return EXTRA_ZHUYIN[ch];
    return "";
  }

  function renderTextAutoZy(text, showZy, size = "sm") {
    if (!showZy) return esc(text);
    return [...text]
      .map((ch) => {
        const z = getCharZhuyin(ch);
        if (!z) return esc(ch);
        return `<span class="kc-char-with-zy"><span>${esc(ch)}</span>${renderZhuyin(z, size)}</span>`;
      })
      .join("");
  }

  // Web Speech API (zh-TW)
  function speakText(text) {
    if (!("speechSynthesis" in window)) return;
    try {
      window.speechSynthesis.cancel();
      const u = new SpeechSynthesisUtterance(text);
      u.lang = "zh-TW";
      u.rate = 0.86;
      u.pitch = 1.05;
      const voices = window.speechSynthesis.getVoices() || [];
      const tw = voices.find((v) => /zh[-_]TW/i.test(v.lang)) || voices.find((v) => /zh/i.test(v.lang));
      if (tw) u.voice = tw;
      window.speechSynthesis.speak(u);
    } catch (_) {}
  }

  // Web Audio API Chimes & Paper Brush Sound
  let audioCtx = null;
  function getAudioCtx() {
    if (!audioCtx) {
      const AC = window.AudioContext || window.webkitAudioContext;
      if (AC) audioCtx = new AC();
    }
    if (audioCtx && audioCtx.state === "suspended") {
      audioCtx.resume().catch(() => {});
    }
    return audioCtx;
  }

  function playChime(type) {
    if (!state.strokeSfx) return;
    const ctx = getAudioCtx();
    if (!ctx) return;
    const now = ctx.currentTime;
    const notes =
      type === "win" ? [523.25, 659.25, 783.99, 1046.5] :
      type === "ok"  ? [587.33, 880] :
      [260, 210];
    notes.forEach((freq, i) => {
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = type === "err" ? "triangle" : "sine";
      osc.frequency.setValueAtTime(freq, now + i * 0.08);
      gain.gain.setValueAtTime(0.001, now + i * 0.08);
      gain.gain.exponentialRampToValueAtTime(0.14, now + i * 0.08 + 0.02);
      gain.gain.exponentialRampToValueAtTime(0.001, now + i * 0.08 + (type === "win" ? 0.28 : 0.16));
      osc.connect(gain);
      gain.connect(ctx.destination);
      osc.start(now + i * 0.08);
      osc.stop(now + i * 0.08 + 0.3);
    });
  }

  let lastBrushTime = 0;
  function playBrushTick() {
    if (!state.strokeBrushSfx) return;
    const nowMs = performance.now();
    if (nowMs - lastBrushTime < 55) return;
    lastBrushTime = nowMs;
    const ctx = getAudioCtx();
    if (!ctx) return;
    const len = Math.floor(ctx.sampleRate * 0.045);
    const buf = ctx.createBuffer(1, len, ctx.sampleRate);
    const data = buf.getChannelData(0);
    for (let i = 0; i < len; i++) data[i] = (Math.random() * 2 - 1) * 0.22;
    const src = ctx.createBufferSource();
    src.buffer = buf;
    const filter = ctx.createBiquadFilter();
    filter.type = "bandpass";
    filter.frequency.value = 1800;
    filter.Q.value = 1.4;
    const gain = ctx.createGain();
    gain.gain.setValueAtTime(0.06, ctx.currentTime);
    gain.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + 0.045);
    src.connect(filter);
    filter.connect(gain);
    gain.connect(ctx.destination);
    src.start();
  }

  // ==========================================================================
  // Curriculum Helpers
  // ==========================================================================
  function getGradeLessons() {
    return (CURRICULUM[state.pub] && CURRICULUM[state.pub][state.grade]) || [];
  }

  function getSelectedLessonsList() {
    const all = getGradeLessons();
    const picked = all.filter((l) => state.selectedLessons.includes(l.id));
    return picked.length ? picked : all.slice(0, 1);
  }

  function getActiveCharEntries(includeRead = true) {
    const lessons = getSelectedLessonsList();
    const list = [];
    const seen = new Set();
    lessons.forEach((lesson) => {
      lesson.chars.forEach((ch) => {
        if (!seen.has(ch) && CHAR_DB[ch]) {
          seen.add(ch);
          list.push({ char: ch, isRead: false, lesson });
        }
      });
      if (includeRead) {
        lesson.read.forEach((ch) => {
          if (!seen.has(ch) && CHAR_DB[ch]) {
            seen.add(ch);
            list.push({ char: ch, isRead: true, lesson });
          }
        });
      }
    });
    return list;
  }

  function getStrokeQueue() {
    if (state.strokeCustomChars && state.strokeCustomChars.length) {
      return state.strokeCustomChars.map((ch) => ({
        char: ch,
        isRead: false,
        custom: true,
        info: CHAR_DB[ch] || { c: ch, z: "", r: "自訂", rz: "", s: (STROKE_DB[ch] || []).length || 0, w: [], homo: [], idioms: [], def: [] }
      }));
    }
    let list = getActiveCharEntries(state.strokeIncludeRead).map((item) => ({
      ...item,
      info: CHAR_DB[item.char]
    }));
    if (state.strokeOnlyMistakes) {
      const filtered = list.filter((it) => (state.strokeMistakes[it.char] || 0) > 0);
      if (filtered.length) list = filtered;
    }
    return list;
  }

  const MONSTER_DRAW_COST = 10;

  function getTotalStars() {
    return Object.values(state.strokeStars).reduce((a, b) => a + b, 0)
      + (state.chineseQuizStars || 0)
      + (state.mathStars || 0);
  }

  function getAvailableStars() {
    return Math.max(0, getTotalStars() - (state.spentStars || 0));
  }

  function getOwnedMonsterCount() {
    return Object.keys(state.monsterCollection || {}).filter((k) => (state.monsterCollection[k] || 0) > 0).length;
  }

  function getMonsterById(id) {
    if (typeof MONSTERS_DB === "undefined") return null;
    return MONSTERS_DB.find((m) => m.id === Number(id)) || null;
  }

  function getMonsterTier(lv) {
    if (typeof MONSTER_TIERS === "undefined") return { lv, title: `LV.${lv}`, badge: `LV.${lv}`, color: "#7b68ee", bg: "#f4f1ff", stars: lv };
    return MONSTER_TIERS.find((t) => t.lv === lv) || MONSTER_TIERS[0];
  }

  function getMonsterAtlasSrc() {
    return (typeof window !== "undefined" && window.LUXIAOHU_MONSTERS_ATLAS_SRC) || "./monsters-atlas.jpg";
  }

  function renderMonsterSprite(id, extraClass = "") {
    const idx = Math.max(0, Math.min(49, Number(id) - 1));
    const row = Math.floor(idx / 10);
    const col = idx % 10;
    const xPct = ((col / 9) * 100).toFixed(4);
    const yPct = ((row / 4) * 100).toFixed(4);
    return `<div class="kc-monster-art ${extraClass}" style="background-image:url('${getMonsterAtlasSrc()}'); background-position:${xPct}% ${yPct}%;"></div>`;
  }

  function rollRandomMonster() {
    if (typeof MONSTERS_DB === "undefined" || !MONSTERS_DB.length) return { monster: null, wasPity: false };
    const nextDraw = (state.monsterDraws || 0) + 1;
    const wasPity = nextDraw % 10 === 0;
    let pickedLv = 1;
    if (wasPity) {
      pickedLv = Math.random() < 0.30 ? 5 : 4;
    } else {
      const tiers = typeof MONSTER_TIERS !== "undefined" ? MONSTER_TIERS : [{ lv: 1, weight: 100 }];
      const sum = tiers.reduce((a, t) => a + t.weight, 0);
      let r = Math.random() * sum;
      for (const t of tiers) {
        r -= t.weight;
        if (r <= 0) { pickedLv = t.lv; break; }
      }
    }
    const pool = MONSTERS_DB.filter((m) => m.lv === pickedLv);
    const unowned = pool.filter((m) => !(state.monsterCollection && state.monsterCollection[m.id] > 0));
    const source = (unowned.length && Math.random() < 0.75) ? unowned : pool;
    const monster = source[Math.floor(Math.random() * source.length)];
    return { monster, wasPity };
  }

  let monsterDrawTimer = null;
  function performMonsterDraw() {
    if (state.monsterDrawing) return;
    if (getAvailableStars() < MONSTER_DRAW_COST) return;
    const { monster, wasPity } = rollRandomMonster();
    if (!monster) return;

    const prevCount = (state.monsterCollection && state.monsterCollection[monster.id]) || 0;
    state.spentStars = (state.spentStars || 0) + MONSTER_DRAW_COST;
    state.monsterDraws = (state.monsterDraws || 0) + 1;
    if (!state.monsterCollection) state.monsterCollection = {};
    state.monsterCollection[monster.id] = prevCount + 1;
    if (!state.buddyMonsterId) state.buddyMonsterId = monster.id;
    state.monsterInspectId = null;
    state.monsterReveal = null;
    state.monsterDrawing = true;
    savePersisted();
    playChime("ok");
    render();

    if (monsterDrawTimer) clearTimeout(monsterDrawTimer);
    monsterDrawTimer = setTimeout(() => {
      state.monsterDrawing = false;
      state.monsterReveal = {
        monster,
        isNew: prevCount === 0,
        count: prevCount + 1,
        drawNumber: state.monsterDraws,
        wasPity
      };
      playChime("win");
      render();
    }, 800);
  }

  function findCharAppearances(ch) {
    const hits = [];
    Object.entries(CURRICULUM).forEach(([pub, grades]) => {
      Object.entries(grades).forEach(([grade, lessons]) => {
        lessons.forEach((l) => {
          if (l.chars.includes(ch)) hits.push({ pub, grade, lesson: l, kind: "生字" });
          else if (l.read.includes(ch)) hits.push({ pub, grade, lesson: l, kind: "認讀字" });
        });
      });
    });
    return hits;
  }

  // ==========================================================================
  // 陸小虎專屬手繪老虎 Logo
  // ==========================================================================
  function getLogoHtml() {
    const src = (typeof window !== "undefined" && window.LUXIAOHU_LOGO_SRC) || "./luxiaohu-logo.png";
    return `<img src="${src}" alt="陸小虎手繪老虎 Logo" />`;
  }

  // ==========================================================================
  // Main Render Function
  // ==========================================================================
  function render() {
    const root = document.getElementById("kc-root");
    if (!root) return;

    const isMath = state.subject === "math";
    const isMonsters = state.subject === "monsters";
    const isChinese = !isMath && !isMonsters;
    const lessons = getGradeLessons();
    const selectedLessons = getSelectedLessonsList();
    const mistakeCount = Object.values(state.strokeMistakes).filter((n) => n > 0).length;
    const mathUnits = getMathGradeUnits();
    const selectedMathUnits = getSelectedMathUnits();

    root.innerHTML = `
      <div class="kc-app">
        <div class="kc-top-strip kc-no-print">
          <strong>陸小虎學習站</strong>・國小一～六年級國語生字聽寫、筆順描紅、數學圖解互動、集星抽 50 隻小妖怪
        </div>

        <div class="kc-wrap">
          ${renderHeader()}
          ${isChinese && state.searchQuery.trim() ? renderSearchPanel() : ""}
          ${isMonsters ? "" : (isMath ? renderMathSelectorPanel(mathUnits, selectedMathUnits) : renderSelectorPanel(lessons, selectedLessons))}
          ${isMonsters ? "" : (isMath ? renderMathTabsRow() : renderTabsRow())}

          <main id="kc-main-view">
            ${isMonsters ? renderMonstersPage() : isChinese ? `
              ${state.tab === "overview" ? renderOverviewTab(selectedLessons) : ""}
              ${state.tab === "stroke" ? renderStrokeTab(mistakeCount) : ""}
              ${state.tab === "dictation" ? renderDictationTab(selectedLessons) : ""}
              ${state.tab === "quiz" ? renderQuizTab() : ""}
              ${state.tab === "print" ? renderPrintTab(selectedLessons) : ""}
              ${state.tab === "edit" ? renderEditTab() : ""}
              ${state.tab === "sent" ? renderSentTab() : ""}
            ` : `
              ${state.mathTab === "summary" ? renderMathSummaryTab(selectedMathUnits) : ""}
              ${state.mathTab === "practice" ? renderMathPracticeTab(selectedMathUnits) : ""}
              ${state.mathTab === "quiz" ? renderMathQuizTab(selectedMathUnits) : ""}
              ${state.mathTab === "print" ? renderMathPrintTab(selectedMathUnits) : ""}
            `}
          </main>

          <footer class="kc-footer kc-no-print">
            陸小虎學習站・支援南一、康軒、翰林一至六年級 115 上學期完整國語課次與數學單元、看注音寫生字、筆順描紅、計算紙練習、A4 練習卷列印與 50 隻小妖怪集星抽卡圖鑑。練習紀錄自動儲存在此瀏覽器中。
          </footer>
        </div>

        ${isChinese && state.idiomModalKey ? renderIdiomModal(state.idiomModalKey) : ""}
        ${state.monsterDrawing ? renderMonsterDrawingOverlay() : ""}
        ${state.monsterReveal ? renderMonsterRevealModal(state.monsterReveal) : ""}
        ${state.monsterInspectId ? renderMonsterInspectModal(state.monsterInspectId) : ""}
        ${state.userModalOpen ? renderUserModal() : ""}
      </div>
    `;

    bindEvents();

    // Post-render canvas initialization
    if (isChinese) {
      if (state.tab === "stroke") {
        initStrokeCanvas();
      } else if (state.tab === "dictation" && !state.dictRevealed) {
        initDictationCanvas();
      } else if (state.tab === "quiz" && state.quizSub === "handwrite" && !state.quizHwRevealed) {
        initQuizHandwriteCanvas();
      }
    } else if (isMath && state.mathTab === "practice") {
      initMathScratchCanvas();
    }
  }

  function renderHeader() {
    const availStars = getAvailableStars();
    const totalStars = getTotalStars();
    const ownedCount = getOwnedMonsterCount();
    const drawsReady = Math.floor(availStars / MONSTER_DRAW_COST);
    const isMath = state.subject === "math";
    const isMonsters = state.subject === "monsters";
    const isChinese = !isMath && !isMonsters;
    const buddy = state.buddyMonsterId ? getMonsterById(state.buddyMonsterId) : null;
    return `
      <header class="kc-header kc-no-print">
        <div class="kc-brand" id="kc-brand-home" title="回到學習站首頁">
          <div class="kc-avatar">${getLogoHtml()}</div>
          <div>
            <h1 class="kc-brand-title">陸小虎學習站</h1>
            <div class="kc-brand-sub">陪陸小虎快樂打底・國語數學每天進步一點點</div>
            <div class="kc-brand-en">LU XIAO HU · E-LEARNING</div>
          </div>
        </div>

        <div class="kc-header-right">
          <div class="kc-subject-switch" role="tablist" aria-label="切換科目">
            <button type="button" data-subject="chinese" class="${isChinese ? "active" : ""}">📖 國語</button>
            <button type="button" data-subject="math" class="${isMath ? "active" : ""}">🔢 數學</button>
            <button type="button" data-subject="monsters" class="${isMonsters ? "active" : ""}">👾 小妖怪 <span class="kc-dex-mini">${ownedCount}/50</span></button>
          </div>
          ${isChinese ? `
            <button type="button" class="kc-dict-badge" id="kc-dict-focus" title="查國字">字</button>
            <div class="kc-search-box">
              <span class="kc-search-icon">
                <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2"><circle cx="11" cy="11" r="8"/><path d="m21 21-4.3-4.3"/></svg>
              </span>
              <input
                type="text"
                id="kc-search-input"
                class="kc-search-input"
                placeholder="查國字（例如：愛、年、為）"
                value="${esc(state.searchQuery)}"
                autocomplete="off"
              />
              <button type="button" id="kc-search-clear" class="kc-search-clear ${state.searchQuery ? "show" : ""}" aria-label="清除搜尋">✕</button>
            </div>
          ` : ""}
          <button type="button" class="kc-user-pill" id="kc-open-user-modal" title="切換或新增學習者（各自獨立保存星星與小妖怪）">
            <span class="kc-user-ava">${esc(getActiveProfile().avatar)}</span>
            <span class="kc-user-name">${esc(getActiveProfile().name)}</span>
            <span class="kc-user-caret">▾</span>
          </button>
          <button type="button" class="kc-star-pill kc-star-btn ${drawsReady > 0 ? "ready" : ""}" id="kc-open-monsters" title="累計獲得 ${totalStars} 顆星，目前可用 ${availStars} 顆星（每 10 顆可抽 1 隻小妖怪！）">
            ${buddy ? `<span class="kc-header-buddy" title="我的學習夥伴：${esc(buddy.name)}">${renderMonsterSprite(buddy.id, "buddy-thumb")}</span>` : ""}
            <span>★ ${availStars} 顆星</span>
            ${drawsReady > 0 ? `<span class="kc-draw-ready-dot">🎁 可抽 ${drawsReady} 次</span>` : ""}
          </button>
          <span class="kc-sem-pill">115上</span>
        </div>
      </header>
    `;
  }

  function renderSelectorPanel(lessons, selectedLessons) {
    if (!state.panelOpen) {
      const summary = selectedLessons.map((l) => l.title).join("、");
      return `
        <div class="kc-compact-bar kc-no-print">
          <div class="kc-compact-info">
            <span class="kc-step-num s1">1</span>
            <span>範圍：${esc(state.pub)}・${esc(state.grade)}（${esc(summary)}）</span>
          </div>
          <button type="button" class="kc-mini-btn" id="kc-toggle-panel">重選版本／課次 ▾</button>
        </div>
      `;
    }

    const pubs = ["南一版", "康軒版", "翰林版"];
    const grades = ["一年級", "二年級", "三年級", "四年級", "五年級", "六年級"];

    return `
      <section class="kc-panel kc-no-print" aria-label="課程選擇區">
        <div class="kc-panel-row">
          <div class="kc-step-label">
            <span class="kc-step-num s1">1</span>
            <span>選版本、年級</span>
          </div>
          <div class="kc-controls-wrap">
            <div class="kc-seg" role="group" aria-label="教科書版本">
              ${pubs.map((p) => `<button type="button" data-pub="${p}" class="${state.pub === p ? "active" : ""}">${p}</button>`).join("")}
            </div>
            <div class="kc-seg" role="group" aria-label="年級">
              ${grades.map((g) => `<button type="button" data-grade="${g}" class="${state.grade === g ? "active" : ""}">${g}</button>`).join("")}
            </div>
          </div>
        </div>

        <div class="kc-panel-row">
          <div class="kc-step-label">
            <span class="kc-step-num s2">2</span>
            <span>選課次</span>
          </div>
          <div class="kc-controls-wrap" style="flex-direction:column; align-items:flex-start;">
            <div class="kc-lesson-pills">
              ${lessons.map((l) => {
                const isSel = state.selectedLessons.includes(l.id);
                return `<button type="button" class="kc-lesson-btn ${isSel ? "selected" : ""}" data-lesson="${l.id}">${isSel ? "✓ " : ""}${esc(l.title)}</button>`;
              }).join("")}
            </div>
            <div class="kc-lesson-actions">
              <button type="button" class="kc-mini-btn" id="kc-lesson-all">全選</button>
              <button type="button" class="kc-mini-btn" id="kc-lesson-clear">清除</button>
              <button type="button" class="kc-mini-btn primary" id="kc-lesson-done">完成</button>
              <span class="kc-lesson-count">已選 ${selectedLessons.length} 課</span>
            </div>
          </div>
        </div>
      </section>
    `;
  }

  function renderTabsRow() {
    const tabs = [
      { id: "overview", label: "生字總覽" },
      { id: "stroke", label: "筆順練習" },
      { id: "dictation", label: "生字練習" },
      { id: "quiz", label: "小測驗" },
      { id: "print", label: "匯出練習卷" },
      { id: "edit", label: "自編生字語詞練習" },
      { id: "sent", label: "自編照樣造句" }
    ];
    return `
      <nav class="kc-tabs-row kc-no-print" aria-label="功能選單">
        <div class="kc-step-label" style="padding-top:0; min-width:auto;">
          <span class="kc-step-num s3">3</span>
          <span>選功能</span>
        </div>
        <div class="kc-tabs">
          ${tabs.map((t) => `<button type="button" class="kc-tab-btn ${state.tab === t.id ? "active" : ""}" data-tab="${t.id}">${t.label}</button>`).join("")}
        </div>
      </nav>
    `;
  }

  // ==========================================================================
  // Global Character Search Panel (查國字)
  // ==========================================================================
  function renderSearchPanel() {
    const q = state.searchQuery.trim();
    const chars = [...q].filter((c) => /[\u4e00-\u9fff]/.test(c));
    const target = chars[0] || "";
    const info = target ? CHAR_DB[target] : null;

    if (!target) {
      return `
        <section class="kc-search-panel kc-no-print">
          <div class="kc-search-head">
            <strong>查國字</strong>
            <button type="button" class="kc-mini-btn" id="kc-close-search">關閉</button>
          </div>
          <p style="margin:0; color:var(--kc-muted);">請輸入想要查詢的國字（例如：愛、年、為、望、書、樂）。</p>
        </section>
      `;
    }

    if (!info) {
      const quickSamples = ["愛", "年", "希", "望", "書", "為", "樂", "學"].map((ch) =>
        `<button type="button" class="kc-mini-btn" data-quick-search="${ch}">${ch}</button>`
      ).join(" ");
      return `
        <section class="kc-search-panel kc-no-print">
          <div class="kc-search-head">
            <strong>01 查「${esc(target)}」</strong>
            <button type="button" class="kc-mini-btn" id="kc-close-search">關閉</button>
          </div>
          <p style="margin:0 0 12px;">課本資料庫目前尚未收錄「${esc(target)}」，但你仍然可以立刻進筆順畫板描紅練習！</p>
          <div style="display:flex; gap:8px; flex-wrap:wrap; align-items:center;">
            <button type="button" class="kc-btn accent" data-jump-custom-stroke="${esc(target)}">✎ 用「${esc(target)}」練描紅筆順</button>
            <span style="color:var(--kc-muted); font-size:13px;">或試試查這些字：</span>
            ${quickSamples}
          </div>
        </section>
      `;
    }

    const appearances = findCharAppearances(target);
    const sameRadical = Object.values(CHAR_DB).filter((c) => c.r === info.r && c.c !== target);

    return `
      <section class="kc-search-panel kc-no-print">
        <div class="kc-search-head">
          <div style="display:flex; align-items:center; gap:10px;">
            <span class="kc-lesson-badge">01 查「${esc(target)}」</span>
            <span style="font-size:12px; color:var(--kc-muted); font-family:var(--kc-font-mono);">CHARACTER DICTIONARY</span>
          </div>
          <button type="button" class="kc-mini-btn" id="kc-close-search">關閉查詢</button>
        </div>

        <div class="kc-detail-top">
          <div class="kc-detail-hero">
            <div class="kc-tian sm"><span class="kc-tian-char">${esc(info.c)}</span></div>
            ${renderZhuyin(info.z, "xl")}
          </div>
          <div class="kc-detail-info">
            <div class="kc-meta-pills">
              <span class="kc-pill">部首 ${esc(info.r)} ${esc(info.rz)} 部</span>
              <span class="kc-pill">筆畫 ${info.s} 畫</span>
              <button type="button" class="kc-pill action-btn" data-speak="${esc(info.c)}">🔊 聽讀音</button>
              <button type="button" class="kc-pill stroke-jump" data-jump-custom-stroke="${esc(info.c)}">✎ 練筆順</button>
            </div>
            <div class="kc-words-list" style="margin-bottom:10px;">
              ${info.w.map(([w, z]) => `<button type="button" class="kc-word-chip" data-speak="${esc(w)}">${renderWordWithZy(w, z, true, "sm")}</button>`).join("")}
            </div>
            <div style="font-size:14px; color:var(--kc-ink);">${info.def.map((d, i) => `${i + 1}. ${esc(d)}`).join("　")}</div>
          </div>
        </div>

        <div class="kc-info-section">
          <div class="kc-sec-label">出現在這些課本（${appearances.length} 處）</div>
          <div style="display:flex; flex-wrap:wrap; gap:8px;">
            ${appearances.map((a) => `
              <button type="button" class="kc-mini-btn" data-jump-lesson="${esc(a.pub)}|${esc(a.grade)}|${esc(a.lesson.id)}|${esc(target)}">
                ${esc(a.pub)} ${esc(a.grade)}・${esc(a.lesson.title)}（${a.kind}）
              </button>
            `).join("")}
          </div>
        </div>

        ${sameRadical.length ? `
          <div class="kc-info-section">
            <div class="kc-sec-label">部首也是「${esc(info.r)}」的課本生字（${sameRadical.length} 個）</div>
            <div style="display:flex; flex-wrap:wrap; gap:8px;">
              ${sameRadical.map((c) => `
                <button type="button" class="kc-word-chip" data-quick-search="${esc(c.c)}">
                  <span>${esc(c.c)}</span>${renderZhuyin(c.z, "sm")}
                </button>
              `).join("")}
            </div>
          </div>
        ` : ""}
      </section>
    `;
  }

  // ==========================================================================
  // Tab 1: 生字總覽
  // ==========================================================================
  function renderOverviewTab(selectedLessons) {
    const entries = getActiveCharEntries(true);
    if (!entries.length) return `<p>請至少選擇一課開始學習。</p>`;
    if (state.activeCharIdx >= entries.length) state.activeCharIdx = 0;

    const current = entries[state.activeCharIdx];
    const info = CHAR_DB[current.char];
    const lesson = current.lesson;
    const totalReg = selectedLessons.reduce((acc, l) => acc + l.chars.length, 0);
    const totalRead = selectedLessons.reduce((acc, l) => acc + l.read.length, 0);
    const allLessonCharsText = entries.map((e) => e.char).join("、");

    return `
      <div class="kc-toolbar-right">
        <div class="kc-toggle-group">
          <span>造詞、成語注音</span>
          <div class="kc-seg">
            <button type="button" data-word-zy="on" class="${state.showWordZy ? "active" : ""}">開</button>
            <button type="button" data-word-zy="off" class="${!state.showWordZy ? "active" : ""}">關</button>
          </div>
        </div>
        <div class="kc-toggle-group">
          <span>朗讀</span>
          <div class="kc-seg">
            <button type="button" data-tts="on" class="${state.ttsEnabled ? "active" : ""}">開</button>
            <button type="button" data-tts="off" class="${!state.ttsEnabled ? "active" : ""}">關</button>
          </div>
        </div>
      </div>

      <section class="kc-lesson-card">
        <div class="kc-lesson-head">
          <div class="kc-lesson-title-wrap">
            <span class="kc-lesson-badge">${esc(selectedLessons.length === 1 ? lesson.tag : `${state.grade}・已選 ${selectedLessons.length} 課`)}</span>
            <h2 class="kc-lesson-h2">${esc(selectedLessons.length === 1 ? lesson.title.replace(/^[一二三四五六七八九十]+、/, "") : selectedLessons.map((l) => l.title).join(" / "))}</h2>
          </div>
          <div class="kc-lesson-meta">
            <span>生字 ${totalReg}・認讀字 ${totalRead}</span>
            ${state.ttsEnabled ? `<button type="button" class="kc-mini-btn primary" data-speak="${esc(allLessonCharsText)}">▶ 全課朗讀</button>` : ""}
          </div>
        </div>

        <div class="kc-char-strip" role="listbox" aria-label="生字列表">
          ${entries.map((entry, idx) => {
            const stars = state.strokeStars[entry.char] || 0;
            return `
              <button
                type="button"
                class="kc-char-tile ${entry.isRead ? "is-read" : ""} ${idx === state.activeCharIdx ? "active" : ""}"
                data-char-idx="${idx}"
                title="${esc(entry.char)}（${entry.isRead ? "認讀字" : "生字"}）"
              >
                ${esc(entry.char)}
                ${stars >= 3 ? `<span class="kc-tile-star" title="已獲得三顆星">★</span>` : ""}
              </button>
            `;
          }).join("")}
        </div>

        <div class="kc-pager" style="margin-top:6px; margin-bottom:16px;">
          <button type="button" class="kc-pager-btn" id="kc-prev-char-top" ${state.activeCharIdx === 0 ? "disabled" : ""}>‹ 上一字</button>
          <span class="kc-pager-num">${state.activeCharIdx + 1} / ${entries.length}</span>
          <button type="button" class="kc-pager-btn" id="kc-next-char-top" ${state.activeCharIdx >= entries.length - 1 ? "disabled" : ""}>下一字 ›</button>
        </div>

        <article class="kc-detail-card ${current.isRead ? "is-read" : ""}">
          <div class="kc-detail-top">
            <div class="kc-detail-hero">
              <div class="kc-tian ${current.isRead ? "is-read" : ""}">
                <span class="kc-tian-char">${esc(info.c)}</span>
              </div>
              ${renderZhuyin(info.z, "xl")}
            </div>

            <div class="kc-detail-info">
              <div class="kc-meta-pills">
                ${current.isRead ? `<span class="kc-pill read-badge">認讀字</span>` : `<span class="kc-pill">課本生字</span>`}
                <span class="kc-pill">部首 ${esc(info.r)} ${esc(info.rz)} 部</span>
                <span class="kc-pill">筆畫 ${info.s} 畫</span>
                ${state.ttsEnabled ? `<button type="button" class="kc-pill action-btn" data-speak="${esc(info.c)}，${esc(info.w[0] ? info.w[0][0] : "")}">🔊 聽這個字的讀音</button>` : ""}
                <button type="button" class="kc-pill stroke-jump" data-jump-stroke="${esc(info.c)}">✎ 練筆順</button>
                <button type="button" class="kc-pill action-btn" data-jump-dictation="${esc(info.c)}">📝 看注音寫寫看</button>
              </div>

              ${info.poly && info.poly.length ? `
                <div class="kc-info-section" style="margin-top:10px; padding-top:10px;">
                  <div class="kc-sec-label">多音字</div>
                  <div class="kc-poly-box">
                    ${info.poly.map((p) => `
                      <div class="kc-poly-row">
                        <span class="kc-poly-zy">${esc(p.z)}</span>
                        <strong>${p.words.map((w) => `<span style="cursor:pointer; text-decoration:underline dotted;" data-speak="${esc(w)}">${esc(w)}</span>`).join("、")}</strong>
                        <span style="color:var(--kc-muted);">${esc(p.mean)}</span>
                      </div>
                    `).join("")}
                  </div>
                </div>
              ` : ""}

              <div class="kc-info-section">
                <div class="kc-sec-label">造詞</div>
                <div class="kc-words-list">
                  ${info.w.map(([w, z]) => `
                    <button type="button" class="kc-word-chip" data-speak="${esc(w)}" title="點擊朗讀「${esc(w)}」">
                      ${renderWordWithZy(w, z, state.showWordZy, "sm")}
                    </button>
                  `).join("")}
                </div>
              </div>

              ${info.homo && info.homo.length ? `
                <div class="kc-info-section">
                  <div class="kc-sec-label">同音字</div>
                  <div class="kc-words-list">
                    ${info.homo.map(([h, ex]) => `
                      <span class="kc-homo-chip">
                        <strong>${esc(h)}</strong>
                        <span style="color:var(--kc-muted);">（${esc(ex)}）</span>
                      </span>
                    `).join("")}
                  </div>
                </div>
              ` : ""}

              ${info.idioms && info.idioms.length ? `
                <div class="kc-info-section">
                  <div class="kc-sec-label">成語（點擊看詳細意思與例句）</div>
                  <div class="kc-words-list">
                    ${info.idioms.map((idKey) => {
                      const idm = IDIOM_DB[idKey];
                      if (!idm) return "";
                      return `
                        <button type="button" class="kc-idiom-btn" data-open-idiom="${esc(idKey)}">
                          ${renderWordWithZy(idm.t, idm.z.join(" "), state.showWordZy, "sm")}
                        </button>
                      `;
                    }).join("")}
                  </div>
                </div>
              ` : ""}

              <div class="kc-info-section">
                <button type="button" class="kc-mini-btn" id="kc-toggle-def">
                  ${state.showDef ? "收起字義 ▴" : "看字義 ▾"}
                </button>
                ${state.showDef ? `
                  <div class="kc-def-box">
                    <ol>${info.def.map((d) => `<li>${esc(d)}</li>`).join("")}</ol>
                  </div>
                ` : ""}
              </div>
            </div>
          </div>
        </article>
      </section>
    `;
  }

  // ==========================================================================
  // Idiom Detail Modal
  // ==========================================================================
  function renderIdiomModal(key) {
    const idm = IDIOM_DB[key];
    if (!idm) return "";
    return `
      <div class="kc-modal-backdrop" id="kc-modal-backdrop">
        <div class="kc-modal" role="dialog" aria-modal="true" aria-label="${esc(idm.t)}">
          <div class="kc-modal-head">
            <div style="display:flex; align-items:center; gap:8px; font-family:var(--kc-font-kai); font-size:28px; font-weight:700;">
              ${renderWordWithZy(idm.t, idm.z.join(" "), true, "md")}
            </div>
            <button type="button" class="kc-modal-close" id="kc-modal-close" aria-label="關閉">✕</button>
          </div>
          <div class="kc-btn-row" style="margin-top:0;">
            <button type="button" class="kc-mini-btn primary" data-speak="${esc(idm.t)}">▶ 念成語</button>
            <button type="button" class="kc-mini-btn" data-speak="${esc(idm.t)}。意思是：${esc(idm.m)} 例句：${esc(idm.e)}">▶ 聽完整語音（意思、例句）</button>
          </div>
          <div style="display:flex; flex-direction:column; gap:12px; margin-top:14px;">
            <div>
              <div class="kc-sec-label">意思</div>
              <div>${esc(idm.m)}</div>
            </div>
            <div>
              <div class="kc-sec-label">詳細說明</div>
              <div style="color:var(--kc-ink);">${esc(idm.d)}</div>
            </div>
            <div>
              <div class="kc-sec-label">例句</div>
              <div style="background:var(--kc-paper); padding:10px 14px; border-radius:10px;">${esc(idm.e)}</div>
            </div>
            ${idm.syn && idm.syn.length ? `
              <div>
                <div class="kc-sec-label">意思相近</div>
                <div>${idm.syn.map((s) => `<span class="kc-pill" style="margin-right:6px;">${esc(s)}</span>`).join("")}</div>
              </div>
            ` : ""}
            ${idm.ant && idm.ant.length ? `
              <div>
                <div class="kc-sec-label">意思相反</div>
                <div>${idm.ant.map((s) => `<span class="kc-pill" style="margin-right:6px;">${esc(s)}</span>`).join("")}</div>
              </div>
            ` : ""}
          </div>
        </div>
      </div>
    `;
  }

  // ==========================================================================
  // Tab 2: 筆順練習 (Interactive Canvas Engine)
  // ==========================================================================
  function renderStrokeTab(mistakeCount) {
    const queue = getStrokeQueue();
    if (!queue.length) return `<p>目前沒有可練習的生字。</p>`;
    if (state.strokeCharIdx >= queue.length) state.strokeCharIdx = 0;

    const item = queue[state.strokeCharIdx];
    const ch = item.char;
    const info = item.info;
    const strokes = STROKE_DB[ch] || null;
    const totalStrokes = strokes ? strokes.length : (info.s || 0);
    const doneCount = queue.filter((q) => (state.strokeStars[q.char] || 0) > 0).length;
    const threeStarCount = queue.filter((q) => (state.strokeStars[q.char] || 0) >= 3).length;
    const currentStars = state.strokeStars[ch] || 0;

    return `
      <div class="kc-stroke-top">
        <div style="display:flex; align-items:center; gap:14px; flex-wrap:wrap;">
          <button type="button" class="kc-mini-btn" id="kc-stroke-back">← 返回總覽</button>
          ${state.strokeCustomChars ? `
            <span class="kc-pill read-badge">自訂筆順清單（${queue.length} 字）</span>
            <button type="button" class="kc-mini-btn" id="kc-stroke-exit-custom">切回課本生字</button>
          ` : `
            <label class="kc-check-label">
              <input type="checkbox" id="kc-chk-read" ${state.strokeIncludeRead ? "checked" : ""} />
              包含認讀字
            </label>
            <label class="kc-check-label">
              <input type="checkbox" id="kc-chk-mistakes" ${state.strokeOnlyMistakes ? "checked" : ""} ${mistakeCount === 0 ? "disabled" : ""} />
              只練常錯的字（${mistakeCount}）
            </label>
          `}
        </div>
        <button type="button" class="kc-mini-btn" id="kc-clear-stroke-records">清除練習紀錄</button>
      </div>

      <div class="kc-char-strip">
        ${queue.map((q, idx) => {
          const st = state.strokeStars[q.char] || 0;
          return `
            <button
              type="button"
              class="kc-char-tile ${q.isRead ? "is-read" : ""} ${idx === state.strokeCharIdx ? "active" : ""}"
              data-stroke-idx="${idx}"
            >
              ${esc(q.char)}
              ${st >= 3 ? `<span class="kc-tile-star">★</span>` : ""}
            </button>
          `;
        }).join("")}
      </div>

      <div class="kc-stroke-grid">
        <div class="kc-canvas-card">
          <div class="kc-canvas-shell">
            <canvas id="kc-stroke-canvas" width="340" height="340"></canvas>
          </div>
          <div style="margin-top:10px; font-size:12.5px; color:var(--kc-muted); text-align:center;">
            ${strokes ? "直接在田字格上用滑鼠、手指或觸控筆書寫" : "自由描紅臨摹模式：沿著淡淡的字形書寫練習"}
          </div>
        </div>

        <div class="kc-stroke-panel">
          <div class="kc-stroke-head">
            <div class="kc-stroke-char-title">
              <span class="kc-stroke-big">${esc(ch)}</span>
              ${info.z ? renderZhuyin(info.z, "lg") : ""}
              <div>
                <div style="font-weight:700; font-size:14px;">
                  ${strokes
                    ? `第 ${Math.min(state.strokeStep + 1, totalStrokes)} 畫 / 共 ${totalStrokes} 畫`
                    : `自由描紅練習（參考 ${totalStrokes || "—"} 畫）`}
                </div>
                <div class="kc-stars-inline" title="本字獲得星等">
                  ${[1, 2, 3].map((n) => (n <= currentStars ? "★" : "☆")).join("")}
                </div>
              </div>
            </div>

            <div class="kc-seg" role="group" aria-label="筆順模式">
              <button type="button" data-sk-mode="play" class="${state.strokeMode === "play" ? "active" : ""}">播放模式</button>
              <button type="button" data-sk-mode="test" class="${state.strokeMode === "test" ? "active" : ""}">測驗模式</button>
            </div>
          </div>

          <div class="kc-stroke-msg ${state.strokeMsgType}" id="kc-sk-msg">
            ${esc(state.strokeMsg)}
          </div>

          <div class="kc-btn-row">
            ${strokes && state.strokeMode === "play" ? `
              <button type="button" class="kc-btn primary" id="kc-sk-replay">▶ 這個字再播放一次</button>
              <button type="button" class="kc-btn" id="kc-sk-play-all">${state.strokeLessonPlaying ? "■ 停止連續播放" : "▶▶ 整課連續播放"}</button>
            ` : ""}
            ${strokes && state.strokeMode === "test" ? `
              <button type="button" class="kc-btn accent" id="kc-sk-hint">💡 看正確筆順</button>
            ` : ""}
            ${!strokes ? `
              <button type="button" class="kc-btn primary" id="kc-sk-free-done">✓ 我寫完了！領取星星</button>
            ` : ""}
            <button type="button" class="kc-btn" data-speak="${esc(ch)}">🔊 聽這個字的讀音</button>
          </div>

          <div class="kc-btn-row">
            <button type="button" class="kc-btn" id="kc-sk-prev" ${state.strokeCharIdx === 0 ? "disabled" : ""}>‹ 上一字</button>
            <button type="button" class="kc-btn" id="kc-sk-reset">↺ 重寫</button>
            <button type="button" class="kc-btn" id="kc-sk-next" ${state.strokeCharIdx >= queue.length - 1 ? "disabled" : ""}>下一字 ›</button>
          </div>

          <div class="kc-stroke-opts">
            <label class="kc-check-label">
              <input type="checkbox" id="kc-opt-ghost" ${state.strokeGhost ? "checked" : ""} />
              顯示淡淡的字（描紅）
            </label>
            <label class="kc-check-label">
              <input type="checkbox" id="kc-opt-autoplay" ${state.strokeAutoPlay ? "checked" : ""} />
              換字時先自動播放筆順
            </label>
            <label class="kc-check-label">
              <input type="checkbox" id="kc-opt-sfx" ${state.strokeSfx ? "checked" : ""} />
              音效（寫錯提示音、寫完整個字的音效）
            </label>
            <label class="kc-check-label">
              <input type="checkbox" id="kc-opt-brush" ${state.strokeBrushSfx ? "checked" : ""} />
              寫字時的沙沙聲
            </label>
          </div>

          <div class="kc-stroke-foot">
            <strong>完成 ${doneCount} / ${queue.length} 字・三顆星 ${threeStarCount} 字</strong>
            <span>支援觸控筆與手指書寫（自動防誤觸）</span>
          </div>
        </div>
      </div>
    `;
  }

  // Stroke Canvas Controller + Online Open-Source Stroke Order Loader (hanzi-writer-data)
  let skCanvas = null;
  let skCtx = null;
  let skDrawing = false;
  let skCurrentPts = [];
  let skAnimFrame = null;
  const STROKE_CACHE_KEY = "kc_stroke_cache_v1";
  const strokeFetchTried = new Set();

  (function loadCachedStrokes() {
    try {
      const raw = localStorage.getItem(STROKE_CACHE_KEY);
      if (!raw) return;
      const obj = JSON.parse(raw);
      Object.entries(obj).forEach(([k, v]) => {
        if (!STROKE_DB[k] && Array.isArray(v) && v.length) STROKE_DB[k] = v;
      });
    } catch (_) {}
  })();

  function saveCachedStroke(ch, strokes) {
    try {
      const raw = localStorage.getItem(STROKE_CACHE_KEY);
      const obj = raw ? JSON.parse(raw) : {};
      obj[ch] = strokes;
      const keys = Object.keys(obj);
      if (keys.length > 200) delete obj[keys[0]];
      localStorage.setItem(STROKE_CACHE_KEY, JSON.stringify(obj));
    } catch (_) {}
  }

  function fetchRemoteStrokes(ch) {
    if (!ch || STROKE_DB[ch] || strokeFetchTried.has(ch) || typeof fetch !== "function") return;
    strokeFetchTried.add(ch);
    const url = `https://cdn.jsdelivr.net/npm/hanzi-writer-data@2.0/${encodeURIComponent(ch)}.json`;
    fetch(url)
      .then((res) => (res.ok ? res.json() : null))
      .then((data) => {
        if (!data || !Array.isArray(data.medians) || !data.medians.length) return;
        const converted = data.medians.map((stroke) =>
          stroke.map(([x, y]) => [
            Math.round((8 + (x / 1024) * 84) * 10) / 10,
            Math.round((8 + ((900 - y) / 1024) * 84) * 10) / 10
          ])
        );
        STROKE_DB[ch] = converted;
        saveCachedStroke(ch, converted);
        if (state.tab === "stroke") {
          const q = getStrokeQueue();
          if (q[state.strokeCharIdx] && q[state.strokeCharIdx].char === ch) {
            render();
          }
        }
      })
      .catch(() => {});
  }

  function stopStrokeAnim() {
    if (skAnimFrame) {
      cancelAnimationFrame(skAnimFrame);
      skAnimFrame = null;
    }
    if (state.strokeAnimTimer) {
      clearTimeout(state.strokeAnimTimer);
      state.strokeAnimTimer = null;
    }
  }

  function initStrokeCanvas() {
    stopStrokeAnim();
    skCanvas = document.getElementById("kc-stroke-canvas");
    if (!skCanvas) return;

    const dpr = window.devicePixelRatio || 1;
    const size = 340;
    skCanvas.width = size * dpr;
    skCanvas.height = size * dpr;
    skCtx = skCanvas.getContext("2d");
    skCtx.scale(dpr, dpr);

    const queue = getStrokeQueue();
    const item = queue[state.strokeCharIdx];
    if (!item) return;
    const ch = item.char;
    const strokes = STROKE_DB[ch] || null;

    drawStrokeScene(ch, strokes);

    if (!strokes) {
      fetchRemoteStrokes(ch);
    } else if (state.strokeMode === "play" && state.strokeAutoPlay && state.strokeStep === 0 && !state.strokeCompleted) {
      animateStrokes(ch, strokes, 0);
    }

    const getPos = (e) => {
      const rect = skCanvas.getBoundingClientRect();
      return {
        x: ((e.clientX - rect.left) / rect.width) * 100,
        y: ((e.clientY - rect.top) / rect.height) * 100
      };
    };

    skCanvas.onpointerdown = (e) => {
      // Apple Pencil palm rejection heuristic
      if (e.pointerType === "touch" && e.width > 36 && e.height > 36) return;
      e.preventDefault();
      stopStrokeAnim();
      state.strokeLessonPlaying = false;
      skCanvas.setPointerCapture(e.pointerId);
      skDrawing = true;
      skCurrentPts = [getPos(e)];
      drawStrokeScene(ch, strokes);
    };

    skCanvas.onpointermove = (e) => {
      if (!skDrawing) return;
      e.preventDefault();
      const pt = getPos(e);
      const prev = skCurrentPts[skCurrentPts.length - 1];
      if (!prev || Math.hypot(pt.x - prev.x, pt.y - prev.y) > 0.8) {
        skCurrentPts.push(pt);
        playBrushTick();
        drawStrokeScene(ch, strokes, skCurrentPts);
      }
    };

    skCanvas.onpointerup = () => {
      if (!skDrawing) return;
      skDrawing = false;
      if (skCurrentPts.length < 2) {
        skCurrentPts = [];
        drawStrokeScene(ch, strokes);
        return;
      }

      if (!strokes) {
        // Freehand mode
        state.strokeUserStrokes.push([...skCurrentPts]);
        skCurrentPts = [];
        drawStrokeScene(ch, null);
        return;
      }

      if (state.strokeCompleted) {
        skCurrentPts = [];
        drawStrokeScene(ch, strokes);
        return;
      }

      const target = strokes[state.strokeStep];
      const ok = evaluateStroke(skCurrentPts, target);
      skCurrentPts = [];

      if (ok) {
        state.strokeStep += 1;
        state.strokeErrorsOnStep = 0;
        state.strokeShowHint = false;
        if (state.strokeStep >= strokes.length) {
          state.strokeCompleted = true;
          const stars = state.strokeErrorsOnChar === 0 ? 3 : state.strokeErrorsOnChar <= 2 ? 2 : 1;
          state.strokeStars[ch] = Math.max(state.strokeStars[ch] || 0, stars);
          savePersisted();
          state.strokeMsg = `太棒了！「${ch}」寫完了，獲得 ${"★".repeat(stars)}！`;
          state.strokeMsgType = "ok";
          playChime("win");
          render();
        } else {
          state.strokeMsg = `很好！請繼續寫第 ${state.strokeStep + 1} 畫。`;
          state.strokeMsgType = "ok";
          playChime("ok");
          updateStrokeStatusDom(ch, strokes);
          drawStrokeScene(ch, strokes);
        }
      } else {
        state.strokeErrorsOnChar += 1;
        state.strokeErrorsOnStep += 1;
        state.strokeMistakes[ch] = (state.strokeMistakes[ch] || 0) + 1;
        savePersisted();
        playChime("err");
        if (state.strokeErrorsOnStep >= 3) {
          state.strokeShowHint = true;
          state.strokeMsg = `提示出現囉！請沿著紅色虛線寫第 ${state.strokeStep + 1} 畫。`;
        } else {
          state.strokeMsg = `再想想，第 ${state.strokeStep + 1} 畫要從哪裡寫到哪裡呢？`;
        }
        state.strokeMsgType = "err";
        updateStrokeStatusDom(ch, strokes);
        drawStrokeScene(ch, strokes);
      }
    };
  }

  function updateStrokeStatusDom(ch, strokes) {
    const el = document.getElementById("kc-sk-msg");
    if (el) {
      el.className = `kc-stroke-msg ${state.strokeMsgType}`;
      el.textContent = state.strokeMsg;
    }
    const headerCount = document.querySelector(".kc-stroke-char-title > div > div");
    if (headerCount && strokes) {
      headerCount.textContent = `第 ${Math.min(state.strokeStep + 1, strokes.length)} 畫 / 共 ${strokes.length} 畫`;
    }
  }

  function evaluateStroke(userPts, targetPts) {
    const uStart = userPts[0];
    const uEnd = userPts[userPts.length - 1];
    const tStart = { x: targetPts[0][0], y: targetPts[0][1] };
    const tEnd = { x: targetPts[targetPts.length - 1][0], y: targetPts[targetPts.length - 1][1] };

    const tLen = Math.hypot(tEnd.x - tStart.x, tEnd.y - tStart.y);
    const uLen = Math.hypot(uEnd.x - uStart.x, uEnd.y - uStart.y);

    // Short dot stroke tolerance
    if (tLen < 16) {
      const midT = { x: (tStart.x + tEnd.x) / 2, y: (tStart.y + tEnd.y) / 2 };
      const midU = { x: (uStart.x + uEnd.x) / 2, y: (uStart.y + uEnd.y) / 2 };
      return Math.hypot(midT.x - midU.x, midT.y - midU.y) < 26 && uLen < 42;
    }

    const startDist = Math.hypot(uStart.x - tStart.x, uStart.y - tStart.y);
    const endDist = Math.hypot(uEnd.x - tEnd.x, uEnd.y - tEnd.y);

    // Check overall direction alignment
    const dot = ((uEnd.x - uStart.x) * (tEnd.x - tStart.x) + (uEnd.y - uStart.y) * (tEnd.y - tStart.y)) / ((uLen * tLen) || 1);

    // Kid-friendly generous threshold
    const tol = targetPts.length > 2 ? 30 : 25;
    return startDist < tol && endDist < tol && dot > 0.35;
  }

  function drawGrid(ctx, size) {
    ctx.clearRect(0, 0, size, size);
    ctx.fillStyle = "#ffffff";
    ctx.fillRect(0, 0, size, size);

    ctx.save();
    // Subtle diagonals
    ctx.strokeStyle = "rgba(213, 57, 47, 0.14)";
    ctx.lineWidth = 1;
    ctx.setLineDash([4, 6]);
    ctx.beginPath();
    ctx.moveTo(0, 0); ctx.lineTo(size, size);
    ctx.moveTo(size, 0); ctx.lineTo(0, size);
    ctx.stroke();

    // Red dashed crosshairs
    ctx.strokeStyle = "rgba(213, 57, 47, 0.42)";
    ctx.lineWidth = 1.4;
    ctx.setLineDash([7, 6]);
    ctx.beginPath();
    ctx.moveTo(size / 2, 0); ctx.lineTo(size / 2, size);
    ctx.moveTo(0, size / 2); ctx.lineTo(size, size / 2);
    ctx.stroke();
    ctx.restore();
  }

  function drawPolyline(ctx, pts, scale, color, width, dashed = false) {
    if (!pts || pts.length < 2) return;
    ctx.save();
    ctx.strokeStyle = color;
    ctx.lineWidth = width;
    ctx.lineCap = "round";
    ctx.lineJoin = "round";
    if (dashed) ctx.setLineDash([7, 6]);
    ctx.beginPath();
    ctx.moveTo(pts[0][0] * scale, pts[0][1] * scale);
    for (let i = 1; i < pts.length; i++) {
      ctx.lineTo(pts[i][0] * scale, pts[i][1] * scale);
    }
    ctx.stroke();
    ctx.restore();
  }

  function drawStrokeBadge(ctx, x, y, num, bg = "#d5392f") {
    ctx.save();
    ctx.fillStyle = bg;
    ctx.beginPath();
    ctx.arc(x, y, 11, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = "#ffffff";
    ctx.font = "bold 12px sans-serif";
    ctx.textAlign = "center";
    ctx.textBaseline = "middle";
    ctx.fillText(String(num), x, y + 0.5);
    ctx.restore();
  }

  function drawStrokeScene(ch, strokes, activeUserPts = null, animOverlay = null) {
    if (!skCtx) return;
    const size = 340;
    const scale = size / 100;
    drawGrid(skCtx, size);

    // Ghost Kai character (描紅)
    const showGhost = state.strokeGhost && (state.strokeMode === "play" || !strokes);
    if (showGhost) {
      skCtx.save();
      skCtx.font = '248px "BiauKai", "DFKai-SB", "標楷體", "Kaiti TC", serif';
      skCtx.textAlign = "center";
      skCtx.textBaseline = "middle";
      skCtx.fillStyle = "rgba(83, 69, 69, 0.13)";
      skCtx.fillText(ch, size / 2, size / 2 + 12);
      skCtx.restore();
    }

    if (strokes) {
      // Faint guide for remaining strokes in Play mode
      if (state.strokeMode === "play" && state.strokeGhost) {
        for (let i = state.strokeStep; i < strokes.length; i++) {
          drawPolyline(skCtx, strokes[i], scale, "rgba(213, 57, 47, 0.16)", 10, false);
        }
      }

      // Already completed strokes in solid espresso ink
      for (let i = 0; i < state.strokeStep; i++) {
        drawPolyline(skCtx, strokes[i], scale, "#3d3131", 13, false);
      }

      // Hint for current stroke (in Play mode or after 3 errors / hint button in Test mode)
      if (!state.strokeCompleted && state.strokeStep < strokes.length) {
        const shouldHint = state.strokeShowHint || (state.strokeMode === "play" && !animOverlay);
        if (shouldHint) {
          const cur = strokes[state.strokeStep];
          drawPolyline(skCtx, cur, scale, "rgba(213, 57, 47, 0.65)", 6, true);
          drawStrokeBadge(skCtx, cur[0][0] * scale, cur[0][1] * scale, state.strokeStep + 1);
        }
      }

      // Animation overlay if playing
      if (animOverlay) {
        for (let i = 0; i < animOverlay.doneCount; i++) {
          drawPolyline(skCtx, strokes[i], scale, "#534545", 13, false);
        }
        if (animOverlay.partialPts && animOverlay.partialPts.length >= 2) {
          drawPolyline(skCtx, animOverlay.partialPts, scale, "#d5392f", 14, false);
          const s0 = strokes[animOverlay.doneCount][0];
          drawStrokeBadge(skCtx, s0[0] * scale, s0[1] * scale, animOverlay.doneCount + 1);
        }
      }
    } else {
      // Freehand mode strokes
      state.strokeUserStrokes.forEach((pts) => {
        drawPolyline(skCtx, pts.map((p) => [p.x, p.y]), scale, "#3d3131", 12, false);
      });
    }

    // Active pointer stroke
    if (activeUserPts && activeUserPts.length >= 2) {
      drawPolyline(skCtx, activeUserPts.map((p) => [p.x, p.y]), scale, "#d5392f", 12, false);
    }
  }

  function animateStrokes(ch, strokes, idx) {
    stopStrokeAnim();
    if (!strokes || idx >= strokes.length) {
      drawStrokeScene(ch, strokes);
      if (state.strokeLessonPlaying) {
        state.strokeAnimTimer = setTimeout(() => {
          const q = getStrokeQueue();
          if (state.strokeCharIdx < q.length - 1) {
            selectStrokeChar(state.strokeCharIdx + 1, true);
          } else {
            state.strokeLessonPlaying = false;
            render();
          }
        }, 700);
      }
      return;
    }

    const pts = strokes[idx];
    const startMs = performance.now();
    const duration = 420;

    function tick(now) {
      const t = Math.min(1, (now - startMs) / duration);
      const partial = samplePolyline(pts, t);
      drawStrokeScene(ch, strokes, null, { doneCount: idx, partialPts: partial });
      if (t < 1) {
        skAnimFrame = requestAnimationFrame(tick);
      } else {
        state.strokeAnimTimer = setTimeout(() => animateStrokes(ch, strokes, idx + 1), 160);
      }
    }
    skAnimFrame = requestAnimationFrame(tick);
  }

  function samplePolyline(pts, progress) {
    if (pts.length < 2) return pts;
    const segs = [];
    let total = 0;
    for (let i = 1; i < pts.length; i++) {
      const d = Math.hypot(pts[i][0] - pts[i - 1][0], pts[i][1] - pts[i - 1][1]);
      segs.push(d);
      total += d;
    }
    let target = total * progress;
    const out = [pts[0]];
    for (let i = 0; i < segs.length; i++) {
      if (target >= segs[i]) {
        out.push(pts[i + 1]);
        target -= segs[i];
      } else {
        const r = segs[i] ? target / segs[i] : 0;
        out.push([
          pts[i][0] + (pts[i + 1][0] - pts[i][0]) * r,
          pts[i][1] + (pts[i + 1][1] - pts[i][1]) * r
        ]);
        break;
      }
    }
    return out;
  }

  function selectStrokeChar(idx, keepLessonPlay = false) {
    stopStrokeAnim();
    state.strokeCharIdx = idx;
    state.strokeStep = 0;
    state.strokeErrorsOnChar = 0;
    state.strokeErrorsOnStep = 0;
    state.strokeShowHint = false;
    state.strokeCompleted = false;
    state.strokeUserStrokes = [];
    state.strokeMsg = "請跟著筆順在田字格裡寫寫看！";
    state.strokeMsgType = "";
    if (!keepLessonPlay) state.strokeLessonPlaying = false;
    render();
    if (keepLessonPlay) {
      const q = getStrokeQueue();
      const it = q[state.strokeCharIdx];
      if (it && STROKE_DB[it.char]) animateStrokes(it.char, STROKE_DB[it.char], 0);
    }
  }

  // ==========================================================================
  // Tab 2.5: 生字練習（看注音寫國字・無底字聽寫模式）
  // ==========================================================================
  let dictCanvas = null;

  function renderDictationWordCue(ch, word) {
    if (!word) return "";
    return [...word]
      .map((c) => (c === ch ? `<span class="kc-dict-blank-box" title="請寫出這個國字">？</span>` : `<span>${esc(c)}</span>`))
      .join("");
  }

  function renderDictationTab(selectedLessons) {
    const entries = getActiveCharEntries(state.dictIncludeRead);
    if (!entries.length) return `<p>請至少選擇一課開始生字聽寫練習。</p>`;
    if (state.dictIdx >= entries.length) state.dictIdx = 0;

    const current = entries[state.dictIdx];
    const info = CHAR_DB[current.char];
    const wordPair = info.w && info.w[0] ? info.w[0] : null;
    const sampleWord = wordPair ? wordPair[0] : "";
    const passedCount = entries.filter((e) => state.dictPassed[e.char]).length;
    const speakCue = sampleWord ? `${info.c}，${sampleWord}的${info.c}` : info.c;

    return `
      <div class="kc-stroke-top">
        <div style="display:flex; align-items:center; gap:14px; flex-wrap:wrap;">
          <button type="button" class="kc-mini-btn" id="kc-dict-back">← 返回總覽</button>
          <span class="kc-lesson-badge">看注音寫國字</span>
          <label class="kc-check-label">
            <input type="checkbox" id="kc-dict-chk-read" ${state.dictIncludeRead ? "checked" : ""} />
            包含認讀字
          </label>
          <label class="kc-check-label">
            <input type="checkbox" id="kc-dict-chk-hint" ${state.dictShowWordHint ? "checked" : ""} />
            顯示語詞提示（例如：新□）
          </label>
        </div>
        <span class="kc-pill">本次已過關 ${passedCount} / ${entries.length} 字</span>
      </div>

      <div class="kc-char-strip" role="listbox" aria-label="生字聽寫題號">
        ${entries.map((entry, idx) => {
          const eInfo = CHAR_DB[entry.char];
          const isPassed = !!state.dictPassed[entry.char];
          return `
            <button
              type="button"
              class="kc-char-tile ${entry.isRead ? "is-read" : ""} ${idx === state.dictIdx ? "active" : ""}"
              data-dict-idx="${idx}"
              style="width:auto; min-width:54px; padding:0 10px; font-size:${isPassed ? "22px" : "13px"}; font-family:${isPassed ? "var(--kc-font-kai)" : "var(--kc-font-ui)"}; font-weight:700;"
              title="第 ${idx + 1} 題（${esc(eInfo.z)}）"
            >
              ${isPassed ? esc(entry.char) : `${idx + 1}. ${esc(eInfo.z)}`}
              ${isPassed ? `<span class="kc-tile-star">★</span>` : ""}
            </button>
          `;
        }).join("")}
      </div>

      <section class="kc-quiz-card" style="max-width:780px;">
        <div class="kc-quiz-progress">
          <span>第 ${state.dictIdx + 1} 題／共 ${entries.length} 題（${esc(current.lesson.title)}）</span>
          <span>不顯示淡字，靠注音與語詞記憶寫出來！</span>
        </div>

        <div class="kc-dict-cue-card">
          <div style="display:flex; align-items:center; gap:12px;">
            <span style="font-size:13px; color:var(--kc-muted); font-weight:700;">請看注音寫國字：</span>
            ${renderZhuyin(info.z, "xl")}
          </div>
          ${state.dictShowWordHint && sampleWord ? `
            <div class="kc-dict-word-blank" aria-label="語詞提示">
              ${renderDictationWordCue(info.c, sampleWord)}
            </div>
          ` : ""}
          <button type="button" class="kc-btn accent" data-speak="${esc(speakCue)}">🔊 唸出讀音與語詞</button>
        </div>

        ${!state.dictRevealed ? `
          <div class="kc-hw-wrap">
            <div class="kc-canvas-shell" style="width:320px;">
              <canvas id="kc-dict-canvas" width="320" height="320"></canvas>
            </div>
            <div style="font-size:12.5px; color:var(--kc-muted);">
              在空白紅色田字格中用手指、觸控筆或滑鼠寫出國字，寫好後按「對答案」自己比對！
            </div>
            <div class="kc-btn-row" style="justify-content:center;">
              <button type="button" class="kc-btn" id="kc-dict-prev" ${state.dictIdx === 0 ? "disabled" : ""}>‹ 上一題</button>
              <button type="button" class="kc-btn" id="kc-dict-clear">↺ 擦掉重寫</button>
              <button type="button" class="kc-btn primary" id="kc-dict-submit">✓ 寫好了，對答案</button>
              <button type="button" class="kc-btn" id="kc-dict-next" ${state.dictIdx >= entries.length - 1 ? "disabled" : ""}>下一題 ›</button>
            </div>
          </div>
        ` : `
          <div class="kc-hw-compare">
            <div style="text-align:center;">
              <div style="font-size:13px; color:var(--kc-muted); font-weight:700; margin-bottom:8px;">陸小虎寫的字</div>
              <img src="${state.dictDataUrl}" alt="手寫國字" style="width:168px; height:168px; border:2.5px solid var(--kc-grid); border-radius:12px; background:#fff;" />
            </div>
            <div style="font-size:24px; font-weight:800; color:var(--kc-muted);">VS</div>
            <div style="text-align:center;">
              <div style="font-size:13px; color:var(--kc-muted); font-weight:700; margin-bottom:8px;">標準楷體正解</div>
              <div style="display:flex; align-items:center; justify-content:center; gap:10px;">
                <div class="kc-tian" style="width:136px; height:136px; font-size:94px;">
                  <span class="kc-tian-char">${esc(info.c)}</span>
                </div>
                ${renderZhuyin(info.z, "xl")}
              </div>
              <div style="margin-top:8px; font-size:13.5px; color:var(--kc-ink);">
                部首：<strong>${esc(info.r)}部</strong>・<strong>${info.s} 畫</strong>
                ${sampleWord ? `・造詞：<strong>${esc(sampleWord)}</strong>` : ""}
              </div>
            </div>
          </div>

          <div class="kc-btn-row" style="justify-content:center; margin-top:18px;">
            <button type="button" class="kc-btn primary" id="kc-dict-mark-ok">✓ 我寫對了！（+1 顆星，下一題）</button>
            <button type="button" class="kc-btn" id="kc-dict-retry">↺ 再練一次</button>
            <button type="button" class="kc-btn accent" data-jump-stroke="${esc(info.c)}">✎ 去筆順練習學這個字</button>
            ${state.dictIdx < entries.length - 1 ? `<button type="button" class="kc-btn" id="kc-dict-next">跳過，下一題 ›</button>` : ""}
          </div>
        `}
      </section>
    `;
  }

  function initDictationCanvas() {
    dictCanvas = document.getElementById("kc-dict-canvas");
    if (!dictCanvas) return;
    const size = 320;
    const dpr = window.devicePixelRatio || 1;
    dictCanvas.width = size * dpr;
    dictCanvas.height = size * dpr;
    const ctx = dictCanvas.getContext("2d");
    ctx.scale(dpr, dpr);
    drawGrid(ctx, size);

    let drawing = false;
    const getP = (e) => {
      const r = dictCanvas.getBoundingClientRect();
      return { x: ((e.clientX - r.left) / r.width) * size, y: ((e.clientY - r.top) / r.height) * size };
    };
    dictCanvas.onpointerdown = (e) => {
      if (e.pointerType === "touch" && e.width > 36 && e.height > 36) return;
      e.preventDefault();
      dictCanvas.setPointerCapture(e.pointerId);
      drawing = true;
      const p = getP(e);
      ctx.beginPath();
      ctx.moveTo(p.x, p.y);
      ctx.strokeStyle = "#3d3131";
      ctx.lineWidth = 11;
      ctx.lineCap = "round";
      ctx.lineJoin = "round";
    };
    dictCanvas.onpointermove = (e) => {
      if (!drawing) return;
      e.preventDefault();
      const p = getP(e);
      ctx.lineTo(p.x, p.y);
      ctx.stroke();
      playBrushTick();
    };
    dictCanvas.onpointerup = () => { drawing = false; };
  }

  // ==========================================================================
  // Tab 3: 小測驗 (部首快速測驗 / 部首手寫題 / 成語知多少 / 注音大挑戰)
  // ==========================================================================
  function shuffle(arr) {
    const a = [...arr];
    for (let i = a.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      [a[i], a[j]] = [a[j], a[i]];
    }
    return a;
  }

  function getMandarinQuizPool(targetCount, filterFn) {
    const ok = (info) => info && (!filterFn || filterFn(info));
    const seen = new Set();
    const out = [];
    const pushInfo = (info) => {
      if (ok(info) && !seen.has(info.c)) {
        seen.add(info.c);
        out.push(info);
      }
    };
    // 優先：已選課次
    shuffle(getActiveCharEntries(true)).forEach((e) => pushInfo(CHAR_DB[e.char]));
    // 其次：同版本同年級其他課次
    if (out.length < targetCount) {
      const gradeChars = [];
      getGradeLessons().forEach((l) => {
        (l.chars || []).forEach((ch) => gradeChars.push(CHAR_DB[ch]));
        (l.read || []).forEach((ch) => gradeChars.push(CHAR_DB[ch]));
      });
      shuffle(gradeChars).forEach(pushInfo);
    }
    // 最後：全字庫補足
    if (out.length < targetCount) {
      shuffle(Object.values(CHAR_DB)).forEach(pushInfo);
    }
    return out.slice(0, targetCount);
  }

  function makeMandarinQuestion(kind, info, allZy, allRadicals, allChars) {
    if (kind === "zhuyin") {
      const distractors = shuffle(allZy.filter((z) => z !== info.z)).slice(0, 3);
      const options = shuffle([info.z, ...distractors]).map((z) => ({ label: z, correct: z === info.z }));
      return { kind: "zhuyin", badge: "注音大挑戰", info, options };
    }
    if (kind === "radical" || kind === "handwrite") {
      const distractors = shuffle(allRadicals.filter((r) => r !== info.r)).slice(0, 3);
      const options = shuffle([info.r, ...distractors]).map((r) => ({ label: `${r}部`, val: r, correct: r === info.r }));
      return { kind, badge: kind === "handwrite" ? "部首手寫題" : "部首快速測驗", info, options };
    }
    if (kind === "homo") {
      const words = (info.w || []).filter((w) => w[0] && w[0].length >= 2 && w[0].includes(info.c));
      const pickedWords = shuffle(words).slice(0, 2);
      const blanks = pickedWords.map((w) => w[0].replaceAll(info.c, "（　）"));
      const homoChars = (info.homo || []).map((h) => h[0]).filter((ch) => ch && ch !== info.c);
      const set = new Set([info.c]);
      shuffle(homoChars).forEach((ch) => { if (set.size < 4) set.add(ch); });
      const sameSound = shuffle(allChars.filter((c) => c.c !== info.c && c.z[0] === info.z[0]));
      sameSound.forEach((c) => { if (set.size < 4) set.add(c.c); });
      shuffle(allChars).forEach((c) => { if (set.size < 4) set.add(c.c); });
      const options = shuffle([...set]).map((ch) => ({ label: ch, correct: ch === info.c }));
      const homoNotes = (info.homo || []).map((h) => `${h[0]}（${h[1]}）`).join("、");
      return {
        kind: "homo",
        badge: "同音字辨析",
        info,
        blanks,
        options,
        explain: `正確國字是「${info.c}」（${info.z}），詞語如「${pickedWords.map((w) => w[0]).join("」、「")}」${homoNotes ? "；同音／音近字辨析：" + homoNotes : ""}。`
      };
    }
    if (kind === "poly") {
      const pEntry = info.poly[Math.floor(Math.random() * info.poly.length)];
      const word = pEntry.words[Math.floor(Math.random() * pEntry.words.length)];
      const set = new Set([pEntry.z]);
      info.poly.forEach((p) => { if (set.size < 4) set.add(p.z); });
      shuffle(allZy.filter((z) => !set.has(z))).forEach((z) => { if (set.size < 4) set.add(z); });
      const options = shuffle([...set]).map((z) => ({ label: z, correct: z === pEntry.z }));
      const detail = info.poly.map((p) => `${p.z}（${p.mean}如：${p.words.slice(0, 2).join("、")}）`).join("；");
      return {
        kind: "poly",
        badge: "多音字測驗",
        info,
        word,
        targetZy: pEntry.z,
        options,
        explain: `在「${word}」裡，「${info.c}」唸作 ${pEntry.z}。完整多音整理：${detail}`
      };
    }
    if (kind === "vocab") {
      const useDef = Math.random() < 0.5 && info.def && info.def.length;
      if (useDef) {
        const cleanDef = info.def[0].replaceAll(info.c, "□");
        const distractors = shuffle(allChars.filter((c) => c.c !== info.c)).slice(0, 3).map((c) => c.c);
        const options = shuffle([info.c, ...distractors]).map((ch) => ({ label: ch, correct: ch === info.c }));
        return {
          kind: "vocab",
          sub: "def",
          badge: "字義測驗",
          info,
          prompt: `下列哪一個字的意思是「${cleanDef}」？`,
          options,
          explain: `「${info.c}」（${info.z}，${info.r}部）：${info.def[0]}（詞語如：${(info.w || []).slice(0, 2).map((w) => w[0]).join("、")}）`
        };
      }
      const words = (info.w || []).filter((w) => w[0] && w[0].length >= 2 && w[0].includes(info.c));
      const wPick = words.length ? words[Math.floor(Math.random() * words.length)] : [info.c, info.z];
      const blankWord = wPick[0].replaceAll(info.c, "（　）");
      const distractors = [];
      const set = new Set([info.c]);
      (info.homo || []).forEach((h) => { if (set.size < 3 && h[0] && !set.has(h[0])) { set.add(h[0]); distractors.push(h[0]); } });
      shuffle(allChars.filter((c) => !set.has(c.c))).forEach((c) => { if (set.size < 4) { set.add(c.c); distractors.push(c.c); } });
      const options = shuffle([info.c, ...distractors]).slice(0, 4).map((ch) => ({ label: ch, correct: ch === info.c }));
      return {
        kind: "vocab",
        sub: "word",
        badge: "詞語填空",
        info,
        word: wPick[0],
        blankWord,
        prompt: `詞語「${blankWord}」的括弧裡，搭配注音「${info.z}」應該填哪一個字？`,
        options,
        explain: `完整詞語是「${wPick[0]}」（${wPick[1] || info.z}），「${info.c}」字義：${info.def && info.def[0] ? info.def[0] : info.r + "部"}`
      };
    }
    return null;
  }

  function makeIdiomQuestion(key, allKeys) {
    const target = IDIOM_DB[key];
    const distractors = shuffle(allKeys.filter((k) => k !== key)).slice(0, 3).map((k) => IDIOM_DB[k]);
    const mode = Math.floor(Math.random() * 3); // 0: 看成語選意思, 1: 例句填空, 2: 看意思選成語
    if (mode === 1 && target.e && target.e.includes(target.t)) {
      const blankSent = target.e.replaceAll(target.t, "＿＿＿＿");
      const options = shuffle([target, ...distractors]).map((o) => ({ label: o.t, correct: o.t === target.t }));
      return { kind: "idiom", sub: "cloze", badge: "成語填空", idiom: target, blankSent, options };
    }
    if (mode === 2) {
      const options = shuffle([target, ...distractors]).map((o) => ({ label: o.t, correct: o.t === target.t }));
      return { kind: "idiom", sub: "reverse", badge: "成語配對", idiom: target, options };
    }
    const options = shuffle([target, ...distractors]).map((o) => ({ label: o.m, correct: o.t === target.t }));
    return { kind: "idiom", sub: "meaning", badge: "成語知多少", idiom: target, options };
  }

  function buildQuizQuestions() {
    const targetCount = clampMathCount(state.quizCount);
    const allChars = Object.values(CHAR_DB);
    const allZy = [...new Set(allChars.map((c) => c.z))];
    const allRadicals = [...new Set(allChars.map((c) => c.r))];
    const allIdiomKeys = Object.keys(IDIOM_DB);

    if (state.quizSub === "idiom") {
      const lessonIdiomKeys = new Set();
      getActiveCharEntries(true).forEach((e) => {
        const c = CHAR_DB[e.char];
        if (c) (c.idioms || []).forEach((k) => { if (IDIOM_DB[k]) lessonIdiomKeys.add(k); });
      });
      const picked = [...lessonIdiomKeys];
      shuffle(allIdiomKeys).forEach((k) => {
        if (picked.length < targetCount && !picked.includes(k)) picked.push(k);
      });
      state.quizQuestions = shuffle(picked).slice(0, Math.min(targetCount, picked.length)).map((key) => makeIdiomQuestion(key, allIdiomKeys));
    } else if (state.quizSub === "homo") {
      const pool = getMandarinQuizPool(targetCount, (c) => c.homo && c.homo.length && (c.w || []).some((w) => w[0] && w[0].length >= 2 && w[0].includes(c.c)));
      state.quizQuestions = pool.map((info) => makeMandarinQuestion("homo", info, allZy, allRadicals, allChars));
    } else if (state.quizSub === "poly") {
      const polyChars = getMandarinQuizPool(36, (c) => c.poly && c.poly.length >= 2);
      const combos = [];
      polyChars.forEach((info) => {
        info.poly.forEach((p) => {
          (p.words || []).forEach((word) => combos.push({ info, p, word }));
        });
      });
      const chosen = shuffle(combos).slice(0, targetCount);
      state.quizQuestions = chosen.map(({ info, p, word }) => {
        const set = new Set([p.z]);
        info.poly.forEach((x) => { if (set.size < 4) set.add(x.z); });
        shuffle(allZy.filter((z) => !set.has(z))).forEach((z) => { if (set.size < 4) set.add(z); });
        const options = shuffle([...set]).map((z) => ({ label: z, correct: z === p.z }));
        const detail = info.poly.map((x) => `${x.z}（${x.mean}如：${x.words.slice(0, 2).join("、")}）`).join("；");
        return {
          kind: "poly",
          badge: "多音字測驗",
          info,
          word,
          targetZy: p.z,
          options,
          explain: `在「${word}」裡，「${info.c}」唸作 ${p.z}。完整多音整理：${detail}`
        };
      });
    } else if (state.quizSub === "vocab") {
      const pool = getMandarinQuizPool(targetCount, (c) => c.w && c.w.length && c.def && c.def.length);
      state.quizQuestions = pool.map((info) => makeMandarinQuestion("vocab", info, allZy, allRadicals, allChars));
    } else if (state.quizSub === "mixed") {
      const charPool = getMandarinQuizPool(targetCount * 2);
      const homoPool = getMandarinQuizPool(targetCount, (c) => c.homo && c.homo.length && (c.w || []).some((w) => w[0] && w[0].length >= 2 && w[0].includes(c.c)));
      const polyPool = getMandarinQuizPool(36, (c) => c.poly && c.poly.length >= 2);
      const idiomPool = shuffle(allIdiomKeys);
      const kinds = ["zhuyin", "radical", "homo", "vocab", "poly", "idiom"];
      const qs = [];
      let ci = 0, hi = 0, pi = 0, ii = 0;
      for (let i = 0; i < targetCount; i++) {
        const k = kinds[i % kinds.length];
        let q = null;
        if (k === "idiom" && ii < idiomPool.length) {
          q = makeIdiomQuestion(idiomPool[ii++], allIdiomKeys);
        } else if (k === "poly" && polyPool.length) {
          q = makeMandarinQuestion("poly", polyPool[pi++ % polyPool.length], allZy, allRadicals, allChars);
        } else if (k === "homo" && homoPool.length) {
          q = makeMandarinQuestion("homo", homoPool[hi++ % homoPool.length], allZy, allRadicals, allChars);
        } else if (charPool.length) {
          const info = charPool[ci++ % charPool.length];
          q = makeMandarinQuestion(k === "idiom" || k === "poly" || k === "homo" ? "zhuyin" : k, info, allZy, allRadicals, allChars);
        }
        if (q) qs.push(q);
      }
      state.quizQuestions = shuffle(qs);
    } else {
      const pool = getMandarinQuizPool(targetCount);
      state.quizQuestions = pool.map((info) => makeMandarinQuestion(state.quizSub, info, allZy, allRadicals, allChars));
    }

    state.quizIdx = 0;
    state.quizScore = 0;
    state.quizAnswered = false;
    state.quizPicked = null;
    state.quizHwRevealed = false;
    state.quizHwDataUrl = "";
  }

  function renderQuizTab() {
    if (!state.quizQuestions.length) buildQuizQuestions();

    const subTabs = [
      { id: "mixed", label: "🎯 綜合大挑戰" },
      { id: "zhuyin", label: "注音大挑戰" },
      { id: "radical", label: "部首測驗" },
      { id: "handwrite", label: "部首手寫" },
      { id: "homo", label: "同音字辨析" },
      { id: "poly", label: "多音字測驗" },
      { id: "vocab", label: "詞語與字義" },
      { id: "idiom", label: "成語知多少" }
    ];

    const finished = state.quizIdx >= state.quizQuestions.length;
    const q = state.quizQuestions[state.quizIdx];
    const curCount = clampMathCount(state.quizCount);

    return `
      <div class="kc-stroke-top">
        <div style="display:flex; align-items:center; gap:10px; flex-wrap:wrap;">
          <button type="button" class="kc-mini-btn" id="kc-quiz-back">← 返回總覽</button>
          <div class="kc-seg">
            ${subTabs.map((s) => `<button type="button" data-quiz-sub="${s.id}" class="${state.quizSub === s.id ? "active" : ""}">${s.label}</button>`).join("")}
          </div>
        </div>
        ${(state.quizSub === "radical" || state.quizSub === "handwrite") ? `
          <div class="kc-toggle-group">
            <span>注音</span>
            <div class="kc-seg">
              <button type="button" data-quiz-zy="show" class="${!state.quizHideZy ? "active" : ""}">顯示</button>
              <button type="button" data-quiz-zy="hide" class="${state.quizHideZy ? "active" : ""}">挖空</button>
            </div>
          </div>
        ` : ""}
      </div>

      <div class="kc-panel kc-no-print kc-count-bar">
        <div class="kc-count-picker" role="group" aria-label="國語測驗題數">
          <span class="kc-count-label">題數</span>
          <div class="kc-seg">
            ${MATH_COUNT_OPTIONS.map((n) => `<button type="button" data-quiz-count="${n}" class="${curCount === n ? "active" : ""}">${n} 題</button>`).join("")}
          </div>
        </div>
        <span class="kc-count-hint">優先從所選課次出題，不足時自動由同年級字庫補足</span>
      </div>

      <section class="kc-quiz-card">
        ${finished ? renderQuizSummary() : renderQuizQuestion(q)}
      </section>
    `;
  }

  function renderQuizSummary() {
    const total = state.quizQuestions.length;
    const pct = Math.round((state.quizScore / total) * 100);
    const cheer = pct === 100 ? "太厲害了！全部答對滿分過關！" : pct >= 70 ? "表現得很棒唷，繼續保持！" : "沒關係，多練習一次就會更熟悉！";
    return `
      <div style="text-align:center; padding:18px 0;">
        <div style="font-size:44px; margin-bottom:6px;">${pct === 100 ? "🏆" : pct >= 70 ? "🌟" : "💪"}</div>
        <h2 style="margin:0 0 8px; font-size:24px;">測驗完成！答對 ${state.quizScore} / ${total} 題（${pct} 分）</h2>
        <p style="color:var(--kc-muted); margin:0 0 20px;">${cheer}</p>
        <button type="button" class="kc-btn primary" id="kc-quiz-restart">↺ 再測驗一次（全新 ${total} 題）</button>
      </div>
    `;
  }

  function renderQuizQuestion(q) {
    const total = state.quizQuestions.length;
    const letters = ["A", "B", "C", "D"];
    const progressBar = `
      <div class="kc-quiz-progress">
        <span>第 ${state.quizIdx + 1} 題／共 ${total} 題${q.badge ? ` <span class="kc-quiz-badge">${esc(q.badge)}</span>` : ""}</span>
        <span>目前答對 ${state.quizScore} 題</span>
      </div>
    `;

    if (q.kind === "handwrite") {
      const showZy = !state.quizHideZy || state.quizHwRevealed;
      return `
        ${progressBar}
        <div class="kc-quiz-prompt">
          <div style="display:flex; align-items:center; gap:12px;">
            <div class="kc-tian"><span class="kc-tian-char">${esc(q.info.c)}</span></div>
            ${showZy ? renderZhuyin(q.info.z, "xl") : `<span class="kc-pill">先自己念念看，答完才出現注音</span>`}
          </div>
          <h3 class="kc-quiz-question">請寫出「${esc(q.info.c)}」的部首：</h3>
        </div>

        ${!state.quizHwRevealed ? `
          <div class="kc-hw-wrap">
            <div class="kc-hw-canvas-box">
              <canvas id="kc-quiz-hw-canvas" width="256" height="256"></canvas>
            </div>
            <div class="kc-btn-row">
              <button type="button" class="kc-btn" id="kc-hw-clear">↺ 擦掉重寫</button>
              <button type="button" class="kc-btn primary" id="kc-hw-submit">✓ 寫好了，對答案</button>
            </div>
          </div>
        ` : `
          <div class="kc-hw-compare">
            <div style="text-align:center;">
              <div style="font-size:13px; color:var(--kc-muted); margin-bottom:6px;">你寫的部首</div>
              <img src="${state.quizHwDataUrl}" alt="手寫部首" style="width:128px; height:128px; border:2px solid var(--kc-line); border-radius:10px; background:#fff;" />
            </div>
            <div style="font-size:24px; color:var(--kc-muted);">VS</div>
            <div style="text-align:center;">
              <div style="font-size:13px; color:var(--kc-muted); margin-bottom:6px;">正確答案：${esc(q.info.r)}部（${esc(q.info.rz)}）</div>
              <div class="kc-tian sm" style="margin:0 auto;"><span class="kc-tian-char">${esc(q.info.r)}</span></div>
            </div>
          </div>
          <div class="kc-btn-row" style="justify-content:center; margin-top:16px;">
            <button type="button" class="kc-btn" id="kc-hw-retry">再寫一次</button>
            <button type="button" class="kc-btn" id="kc-hw-mark-wrong">✕ 沒寫對，下一題</button>
            <button type="button" class="kc-btn primary" id="kc-hw-mark-ok">✓ 我寫對了！下一題</button>
          </div>
        `}
      `;
    }

    if (q.kind === "idiom") {
      const isMeaning = q.sub === "meaning" || !q.sub;
      return `
        ${progressBar}
        <div class="kc-quiz-prompt">
          ${isMeaning ? `
            <div style="font-family:var(--kc-font-kai); font-size:34px; font-weight:700; display:flex; align-items:center; gap:6px;">
              ${renderWordWithZy(q.idiom.t, q.idiom.z.join(" "), true, "md")}
            </div>
            <h3 class="kc-quiz-question">請問這個成語的意思是什麼？</h3>
          ` : q.sub === "cloze" ? `
            <div style="font-size:19px; line-height:1.7; max-width:600px; text-align:left; background:#fffaf0; border:1.5px solid #f0e3c8; border-radius:12px; padding:14px 18px;">
              ${esc(q.blankSent)}
            </div>
            <h3 class="kc-quiz-question">請選出最適合填入畫線處的成語：</h3>
          ` : `
            <div style="font-size:18px; line-height:1.65; max-width:600px; background:#fffaf0; border:1.5px solid #f0e3c8; border-radius:12px; padding:14px 18px;">
              「${esc(q.idiom.m)}」
            </div>
            <h3 class="kc-quiz-question">請問哪一個成語符合上面這段解釋？</h3>
          `}
        </div>
        <div class="kc-quiz-options ${isMeaning ? "single-col" : ""}">
          ${q.options.map((opt, i) => {
            let cls = "";
            if (state.quizAnswered) {
              if (opt.correct) cls = "correct";
              else if (state.quizPicked === i) cls = "wrong";
            }
            return `
              <button type="button" class="kc-opt-btn ${cls}" data-quiz-pick="${i}" ${state.quizAnswered ? "disabled" : ""}>
                <span class="kc-opt-key">${letters[i]}</span>
                <span style="${isMeaning ? "font-size:15.5px; line-height:1.5;" : "font-family:var(--kc-font-kai); font-size:22px;"}">${esc(opt.label)}</span>
              </button>
            `;
          }).join("")}
        </div>
        ${state.quizAnswered ? `
          <div class="kc-quiz-feedback ${q.options[state.quizPicked].correct ? "ok" : "err"}">
            ${q.options[state.quizPicked].correct ? "✓ 答對了！" : `✕ 答錯了！正確成語是「${esc(q.idiom.t)}」：${esc(q.idiom.m)}`}
            <div style="margin-top:6px; font-weight:400;">例句：${esc(q.idiom.e)}</div>
          </div>
          <div style="text-align:right; margin-top:14px;">
            <button type="button" class="kc-btn primary" id="kc-quiz-next">${state.quizIdx + 1 >= total ? "查看成績" : "下一題 ›"}</button>
          </div>
        ` : ""}
      `;
    }

    if (q.kind === "homo") {
      return `
        ${progressBar}
        <div class="kc-quiz-prompt">
          <div style="display:flex; align-items:center; gap:14px; flex-wrap:wrap; justify-content:center;">
            ${renderZhuyin(q.info.z, "xl")}
            <div style="font-family:var(--kc-font-kai); font-size:28px; font-weight:700;">
              ${q.blanks.map((b) => `「${esc(b)}」`).join("、")}
            </div>
          </div>
          <h3 class="kc-quiz-question">請問哪一個字可以填入上面的括弧中？</h3>
        </div>
        <div class="kc-quiz-options">
          ${q.options.map((opt, i) => {
            let cls = "";
            if (state.quizAnswered) {
              if (opt.correct) cls = "correct";
              else if (state.quizPicked === i) cls = "wrong";
            }
            return `
              <button type="button" class="kc-opt-btn ${cls}" data-quiz-pick="${i}" ${state.quizAnswered ? "disabled" : ""}>
                <span class="kc-opt-key">${letters[i]}</span>
                <span style="font-family:var(--kc-font-kai); font-size:28px;">${esc(opt.label)}</span>
              </button>
            `;
          }).join("")}
        </div>
        ${state.quizAnswered ? `
          <div class="kc-quiz-feedback ${q.options[state.quizPicked].correct ? "ok" : "err"}">
            ${q.options[state.quizPicked].correct ? "✓ 答對了！" : "✕ 答錯了，看看下面辨析就能記起來！"}
            <div style="margin-top:6px; font-weight:400;">${esc(q.explain)}</div>
          </div>
          <div style="text-align:right; margin-top:14px;">
            <button type="button" class="kc-btn primary" id="kc-quiz-next">${state.quizIdx + 1 >= total ? "查看成績" : "下一題 ›"}</button>
          </div>
        ` : ""}
      `;
    }

    if (q.kind === "poly") {
      const highlighted = [...q.word].map((ch) => ch === q.info.c ? `<span class="kc-highlight-char">${esc(ch)}</span>` : esc(ch)).join("");
      return `
        ${progressBar}
        <div class="kc-quiz-prompt">
          <div style="font-family:var(--kc-font-kai); font-size:38px; font-weight:700; letter-spacing:4px;">${highlighted}</div>
          <h3 class="kc-quiz-question">在「${esc(q.word)}」中，紅色的「${esc(q.info.c)}」應該唸作哪一個注音？</h3>
        </div>
        <div class="kc-quiz-options">
          ${q.options.map((opt, i) => {
            let cls = "";
            if (state.quizAnswered) {
              if (opt.correct) cls = "correct";
              else if (state.quizPicked === i) cls = "wrong";
            }
            return `
              <button type="button" class="kc-opt-btn ${cls}" data-quiz-pick="${i}" ${state.quizAnswered ? "disabled" : ""}>
                <span class="kc-opt-key">${letters[i]}</span>
                <span style="font-family:var(--kc-font-kai); font-size:24px;">${esc(opt.label)}</span>
              </button>
            `;
          }).join("")}
        </div>
        ${state.quizAnswered ? `
          <div class="kc-quiz-feedback ${q.options[state.quizPicked].correct ? "ok" : "err"}">
            ${q.options[state.quizPicked].correct ? "✓ 答對了！" : `✕ 答錯了！這裡要唸「${esc(q.targetZy)}」。`}
            <div style="margin-top:6px; font-weight:400;">${esc(q.explain)}</div>
          </div>
          <div style="text-align:right; margin-top:14px;">
            <button type="button" class="kc-btn primary" id="kc-quiz-next">${state.quizIdx + 1 >= total ? "查看成績" : "下一題 ›"}</button>
          </div>
        ` : ""}
      `;
    }

    if (q.kind === "vocab") {
      return `
        ${progressBar}
        <div class="kc-quiz-prompt">
          ${q.sub === "word" ? `
            <div style="display:flex; align-items:center; gap:14px; justify-content:center;">
              ${renderZhuyin(q.info.z, "xl")}
              <div style="font-family:var(--kc-font-kai); font-size:32px; font-weight:700;">${esc(q.blankWord)}</div>
            </div>
          ` : ""}
          <h3 class="kc-quiz-question" style="max-width:620px; line-height:1.55;">${esc(q.prompt)}</h3>
        </div>
        <div class="kc-quiz-options">
          ${q.options.map((opt, i) => {
            let cls = "";
            if (state.quizAnswered) {
              if (opt.correct) cls = "correct";
              else if (state.quizPicked === i) cls = "wrong";
            }
            return `
              <button type="button" class="kc-opt-btn ${cls}" data-quiz-pick="${i}" ${state.quizAnswered ? "disabled" : ""}>
                <span class="kc-opt-key">${letters[i]}</span>
                <span style="font-family:var(--kc-font-kai); font-size:28px;">${esc(opt.label)}</span>
              </button>
            `;
          }).join("")}
        </div>
        ${state.quizAnswered ? `
          <div class="kc-quiz-feedback ${q.options[state.quizPicked].correct ? "ok" : "err"}">
            ${q.options[state.quizPicked].correct ? "✓ 答對了！" : `✕ 答錯了！正確答案是「${esc(q.info.c)}」。`}
            <div style="margin-top:6px; font-weight:400;">${esc(q.explain)}</div>
          </div>
          <div style="text-align:right; margin-top:14px;">
            <button type="button" class="kc-btn primary" id="kc-quiz-next">${state.quizIdx + 1 >= total ? "查看成績" : "下一題 ›"}</button>
          </div>
        ` : ""}
      `;
    }

    // Radical or Zhuyin multiple choice
    const isZhuyin = q.kind === "zhuyin";
    const showZy = !isZhuyin && (!state.quizHideZy || state.quizAnswered);

    return `
      ${progressBar}
      <div class="kc-quiz-prompt">
        <div style="display:flex; align-items:center; gap:12px;">
          <div class="kc-tian"><span class="kc-tian-char">${esc(q.info.c)}</span></div>
          ${showZy ? renderZhuyin(q.info.z, "xl") : ""}
        </div>
        <h3 class="kc-quiz-question">
          ${isZhuyin ? `「${esc(q.info.c)}」的正確注音是哪一個？` : `「${esc(q.info.c)}」的部首是？`}
        </h3>
      </div>

      <div class="kc-quiz-options">
        ${q.options.map((opt, i) => {
          let cls = "";
          if (state.quizAnswered) {
            if (opt.correct) cls = "correct";
            else if (state.quizPicked === i) cls = "wrong";
          }
          return `
            <button type="button" class="kc-opt-btn ${cls}" data-quiz-pick="${i}" ${state.quizAnswered ? "disabled" : ""}>
              <span class="kc-opt-key">${letters[i]}</span>
              <span style="font-family:var(--kc-font-kai); font-size:24px;">${esc(opt.label)}</span>
            </button>
          `;
        }).join("")}
      </div>

      ${state.quizAnswered ? `
        <div class="kc-quiz-feedback ${q.options[state.quizPicked].correct ? "ok" : "err"}">
          ${q.options[state.quizPicked].correct ? "✓ 答對了！" : "✕ 答錯了，綠色的才是正確答案。"}
          （${esc(q.info.c)}：${esc(q.info.z)}，${esc(q.info.r)}部，造詞如「${esc(q.info.w[0] ? q.info.w[0][0] : "")}」）
        </div>
        <div style="text-align:right; margin-top:14px;">
          <button type="button" class="kc-btn primary" id="kc-quiz-next">${state.quizIdx + 1 >= total ? "查看成績" : "下一題 ›"}</button>
        </div>
      ` : ""}
    `;
  }

  let hwCanvas = null;
  function initQuizHandwriteCanvas() {
    hwCanvas = document.getElementById("kc-quiz-hw-canvas");
    if (!hwCanvas) return;
    const ctx = hwCanvas.getContext("2d");
    drawGrid(ctx, 256);

    let drawing = false;
    const getP = (e) => {
      const r = hwCanvas.getBoundingClientRect();
      return { x: ((e.clientX - r.left) / r.width) * 256, y: ((e.clientY - r.top) / r.height) * 256 };
    };
    hwCanvas.onpointerdown = (e) => {
      e.preventDefault();
      hwCanvas.setPointerCapture(e.pointerId);
      drawing = true;
      const p = getP(e);
      ctx.beginPath();
      ctx.moveTo(p.x, p.y);
      ctx.strokeStyle = "#3d3131";
      ctx.lineWidth = 8;
      ctx.lineCap = "round";
      ctx.lineJoin = "round";
    };
    hwCanvas.onpointermove = (e) => {
      if (!drawing) return;
      e.preventDefault();
      const p = getP(e);
      ctx.lineTo(p.x, p.y);
      ctx.stroke();
    };
    hwCanvas.onpointerup = () => { drawing = false; };
  }

  // ==========================================================================
  // Tab 4: 匯出練習卷 (Printable Taiwanese Vertical A4 Worksheets)
  // ==========================================================================
  function renderPrintTab(selectedLessons) {
    const types = [
      { id: "vocab", label: "公版生字語詞練習表" },
      { id: "dictation", label: "看注音寫國字聽寫卷" },
      { id: "radical", label: "部首測驗表" },
      { id: "stroke", label: "生字筆順練習紙" },
      { id: "poly", label: "多音字練習表" },
      { id: "homo", label: "同音字練習表" },
      { id: "idiom", label: "成語選擇題" }
    ];

    const entries = getActiveCharEntries(false);
    const lessonNames = selectedLessons.map((l) => l.title).join("、");

    return `
      <div class="kc-panel kc-no-print" style="margin-top:14px;">
        <div class="kc-panel-row">
          <div class="kc-step-label">
            <span class="kc-step-num s4">4</span>
            <span>選練習卷</span>
          </div>
          <div class="kc-controls-wrap">
            ${types.map((t) => `<button type="button" class="kc-lesson-btn ${state.printType === t.id ? "selected" : ""}" data-print-type="${t.id}">${t.label}</button>`).join("")}
          </div>
        </div>
        <div style="display:flex; align-items:center; justify-content:space-between; flex-wrap:wrap; gap:12px; padding-top:10px; border-top:1px solid var(--kc-line);">
          <div style="display:flex; align-items:center; gap:14px; flex-wrap:wrap;">
            ${state.printType === "vocab" ? `
              <div class="kc-seg">
                <button type="button" data-print-blank="0" class="${!state.printBlankGrid ? "active" : ""}">課本生字公版</button>
                <button type="button" data-print-blank="1" class="${state.printBlankGrid ? "active" : ""}">空白稿紙</button>
              </div>
            ` : ""}
            ${state.printType === "stroke" ? `
              <div class="kc-seg">
                <button type="button" data-print-sfull="0" class="${!state.printStrokeFull ? "active" : ""}">考前快速複習（描紅1、自寫1）</button>
                <button type="button" data-print-sfull="1" class="${state.printStrokeFull ? "active" : ""}">完整版（每字練 5 次）</button>
              </div>
            ` : ""}
            ${state.printType === "idiom" ? `
              <label class="kc-check-label">
                <input type="checkbox" id="kc-print-idm-zy" ${state.printIdiomZy ? "checked" : ""} />
                成語選擇題加注音
              </label>
            ` : ""}
            <label class="kc-check-label">
              <input type="checkbox" id="kc-print-ans" ${state.printIncludeAns ? "checked" : ""} />
              附解答頁
            </label>
            <label class="kc-check-label">
              <input type="checkbox" id="kc-print-ans-only" ${state.printAnsOnly ? "checked" : ""} />
              只印解答（考前複習）
            </label>
          </div>
          <button type="button" class="kc-btn primary" id="kc-do-print">🖨 列印／存成 PDF</button>
        </div>
      </div>

      <div class="kc-sheet-stage" style="margin-top:16px;">
        ${!state.printAnsOnly ? renderWorksheetPage(entries, lessonNames, false) : ""}
        ${(state.printIncludeAns || state.printAnsOnly) ? renderWorksheetPage(entries, lessonNames, true) : ""}
      </div>
    `;
  }

  function renderWorksheetPage(entries, lessonNames, isAnswer) {
    const badge = isAnswer ? "【解答頁】" : "";
    const headerHtml = (subtitle) => `
      <div class="kc-a4-head">
        <h3 class="kc-a4-title">${esc(state.pub)} ${esc(state.grade)}・${esc(subtitle)} ${badge}</h3>
        <div class="kc-a4-meta">
          <span>範圍：${esc(lessonNames)}</span>
          ${isAnswer ? "" : "<span>班級：＿＿＿　姓名：＿＿＿＿＿　日期：＿＿/＿＿</span>"}
        </div>
      </div>
    `;

    if (state.printType === "vocab") {
      const cols = state.printBlankGrid
        ? Array.from({ length: 10 }, () => ({ chars: ["", "", "", "", "", ""], zys: ["", "", "", "", "", ""] }))
        : entries.slice(0, 12).map((e) => {
            const info = CHAR_DB[e.char];
            const word = info.w[0] ? info.w[0][0] : info.c;
            const zyList = info.w[0] ? info.w[0][1].split(/\s+/) : [info.z];
            return {
              chars: [info.c, ...[...word]],
              zys: [info.z, ...zyList]
            };
          });

      return `
        <div class="kc-a4-page">
          ${headerHtml("生字語詞練習表")}
          <div class="kc-rtl-cols">
            ${cols.map((col) => `
              <div class="kc-ws-col">
                ${col.chars.map((ch, i) => `
                  <div class="kc-ws-cell ${!isAnswer && i > 0 ? "blank-char" : ""}">
                    <div class="kc-ws-box">
                      <span>${isAnswer || i === 0 ? esc(ch) : ""}</span>
                    </div>
                    <div class="kc-ws-zy">${col.zys[i] ? renderZhuyin(col.zys[i], "sm") : ""}</div>
                  </div>
                `).join("")}
              </div>
            `).join("")}
          </div>
        </div>
      `;
    }

    if (state.printType === "dictation") {
      const cols = entries.slice(0, 16).map((e) => {
        const info = CHAR_DB[e.char];
        const word = info.w && info.w[0] ? info.w[0][0] : info.c;
        const zyList = info.w && info.w[0] ? info.w[0][1].split(/\s+/) : [info.z];
        return { target: info.c, chars: [...word], zys: zyList };
      });
      return `
        <div class="kc-a4-page">
          ${headerHtml("看注音寫國字聽寫卷")}
          <div style="font-size:13px; color:#555; margin-bottom:12px;">
            說明：請根據黃色格旁邊的注音與上下文語詞，把正確的國字寫在空白田字格中。
          </div>
          <div class="kc-rtl-cols">
            ${cols.map((col) => `
              <div class="kc-ws-col">
                ${col.chars.map((ch, i) => {
                  const isTarget = ch === col.target;
                  const zy = col.zys[i] || getCharZhuyin(ch);
                  return `
                    <div class="kc-ws-cell ${isTarget && !isAnswer ? "blank-char" : ""}">
                      <div class="kc-ws-box">
                        <span style="${isTarget && isAnswer ? "color:#d5392f;" : ""}">${!isTarget || isAnswer ? esc(ch) : ""}</span>
                      </div>
                      <div class="kc-ws-zy">${zy ? renderZhuyin(zy, "sm") : ""}</div>
                    </div>
                  `;
                }).join("")}
              </div>
            `).join("")}
          </div>
        </div>
      `;
    }

    if (state.printType === "stroke") {
      const repeat = state.printStrokeFull ? 5 : 2;
      return `
        <div class="kc-a4-page">
          ${headerHtml("生字筆順描紅練習紙")}
          <div class="kc-rtl-cols">
            ${entries.slice(0, 10).map((e) => {
              const info = CHAR_DB[e.char];
              return `
                <div class="kc-ws-col">
                  <div class="kc-ws-cell">
                    <div class="kc-ws-box"><span>${esc(info.c)}</span></div>
                    <div class="kc-ws-zy">${renderZhuyin(info.z, "sm")}</div>
                  </div>
                  ${Array.from({ length: repeat }, (_, rIdx) => `
                    <div class="kc-ws-cell">
                      <div class="kc-ws-box ${rIdx === 0 || (state.printStrokeFull && rIdx < 2) ? "ghost" : ""}">
                        <span>${isAnswer || rIdx === 0 || (state.printStrokeFull && rIdx < 2) ? esc(info.c) : ""}</span>
                      </div>
                      <div class="kc-ws-zy"></div>
                    </div>
                  `).join("")}
                </div>
              `;
            }).join("")}
          </div>
        </div>
      `;
    }

    if (state.printType === "radical") {
      return `
        <div class="kc-a4-page">
          ${headerHtml("部首測驗表")}
          <div style="display:grid; grid-template-columns:repeat(3, 1fr); gap:14px;">
            ${entries.map((e, idx) => {
              const info = CHAR_DB[e.char];
              return `
                <div style="border:1.5px solid var(--kc-violet); border-radius:8px; padding:10px 12px; display:flex; align-items:center; justify-content:space-between;">
                  <div style="display:flex; align-items:center; gap:8px;">
                    <span style="font-size:12px; color:#666;">${idx + 1}.</span>
                    <span style="font-family:var(--kc-font-kai); font-size:30px;">${esc(info.c)}</span>
                    ${renderZhuyin(info.z, "sm")}
                  </div>
                  <div style="font-size:15px;">
                    部首：（ <strong style="color:${isAnswer ? "#d5392f" : "transparent"};">${esc(info.r)}</strong> ）部
                  </div>
                </div>
              `;
            }).join("")}
          </div>
        </div>
      `;
    }

    if (state.printType === "poly") {
      const polyChars = Object.values(CHAR_DB).filter((c) => c.poly && c.poly.length);
      return `
        <div class="kc-a4-page">
          ${headerHtml("多音字練習表")}
          <div style="display:flex; flex-direction:column; gap:12px;">
            ${polyChars.slice(0, 8).map((info, i) => `
              <div style="border:1.5px solid var(--kc-violet); border-radius:8px; padding:10px 14px;">
                <strong style="font-family:var(--kc-font-kai); font-size:24px; margin-right:10px;">${i + 1}. ${esc(info.c)}</strong>
                ${info.poly.map((p) => `
                  <span style="display:inline-block; margin-right:18px; font-size:15px;">
                    讀音：（ <strong style="color:${isAnswer ? "#d5392f" : "transparent"};">${esc(p.z)}</strong> ）→ ${esc(p.words.join("、"))}
                  </span>
                `).join("")}
              </div>
            `).join("")}
          </div>
        </div>
      `;
    }

    if (state.printType === "homo") {
      const homoChars = entries.map((e) => CHAR_DB[e.char]).filter((c) => c.homo && c.homo.length);
      const list = homoChars.length ? homoChars : Object.values(CHAR_DB).filter((c) => c.homo && c.homo.length).slice(0, 8);
      return `
        <div class="kc-a4-page">
          ${headerHtml("同音字辨析練習表")}
          <div style="display:grid; grid-template-columns:repeat(2, 1fr); gap:12px;">
            ${list.slice(0, 10).map((info, i) => `
              <div style="border:1.5px solid var(--kc-violet); border-radius:8px; padding:10px 14px; font-size:15px;">
                <div style="font-weight:700; margin-bottom:4px;">${i + 1}. 注音：${esc(info.z)}</div>
                <div>
                  （ <strong style="color:${isAnswer ? "#d5392f" : "transparent"};">${esc(info.c)}</strong> ）：${esc(info.w[0] ? info.w[0][0].replace(info.c, "□") : "")}
                  　／　
                  （ <strong style="color:${isAnswer ? "#d5392f" : "transparent"};">${esc(info.homo[0][0])}</strong> ）：${esc(info.homo[0][1].replace(info.homo[0][0], "□"))}
                </div>
              </div>
            `).join("")}
          </div>
        </div>
      `;
    }

    // Idiom quiz worksheet
    const idiomKeys = Object.keys(IDIOM_DB).slice(0, 6);
    return `
      <div class="kc-a4-page">
        ${headerHtml("成語選擇題練習卷")}
        <div style="display:flex; flex-direction:column; gap:14px;">
          ${idiomKeys.map((k, idx) => {
            const idm = IDIOM_DB[k];
            const others = Object.keys(IDIOM_DB).filter((x) => x !== k).slice(idx % 5, (idx % 5) + 3);
            const opts = [k, ...others];
            return `
              <div style="border-bottom:1px dashed #ccc; padding-bottom:10px; font-size:15px;">
                <div style="margin-bottom:6px;">
                  （ <strong style="color:${isAnswer ? "#d5392f" : "transparent"};">1</strong> ）${idx + 1}. ${esc(idm.e.replace(idm.t, "＿＿＿＿"))}
                </div>
                <div style="display:flex; flex-wrap:wrap; gap:14px; padding-left:18px;">
                  ${opts.map((ok, oi) => `<span>(${oi + 1}) ${renderWordWithZy(IDIOM_DB[ok].t, IDIOM_DB[ok].z.join(" "), state.printIdiomZy, "sm")}</span>`).join("")}
                </div>
              </div>
            `;
          }).join("")}
        </div>
      </div>
    `;
  }

  // ==========================================================================
  // Tab 5: 自編生字語詞練習 (WYSIWYG Studio)
  // ==========================================================================
  function renderEditTab() {
    const subs = [
      { id: "vocab", label: "生字語詞" },
      { id: "circle", label: "自編圈詞練習" },
      { id: "stroke", label: "筆順練習" },
      { id: "poly", label: "多音字" },
      { id: "homo", label: "同音字" }
    ];

    const words = state.editInput
      .split(/[\s,，、\n]+/)
      .map((s) => s.trim())
      .filter(Boolean);
    const uniqueChars = [...new Set([...words.join("")].filter((c) => /[\u4e00-\u9fff]/.test(c)))];

    return `
      <div class="kc-studio-layout">
        <aside class="kc-studio-side kc-no-print">
          <div>
            <h3>① 選擇題型</h3>
            <div style="display:flex; flex-wrap:wrap; gap:6px;">
              ${subs.map((s) => `<button type="button" class="kc-lesson-btn ${state.editSub === s.id ? "selected" : ""}" data-edit-sub="${s.id}" style="padding:5px 11px; font-size:12.5px;">${s.label}</button>`).join("")}
            </div>
          </div>

          <div>
            <h3>② 練習卷標題與內容</h3>
            <input type="text" id="kc-edit-title" class="kc-input" value="${esc(state.editTitle)}" style="margin-bottom:8px;" placeholder="輸入練習卷標題" />
            <textarea id="kc-edit-input" class="kc-textarea" placeholder="輸入想練習的生字、語詞或孩子的名字（用空白或換行分隔）">${esc(state.editInput)}</textarea>
            <div class="kc-btn-row" style="margin-top:8px;">
              <button type="button" class="kc-mini-btn" id="kc-edit-fill-lesson">套用目前課次生字</button>
              <button type="button" class="kc-mini-btn" id="kc-edit-clear-states">全部恢復顯示</button>
            </div>
          </div>

          <div>
            <h3>③ 格子大小與互動調整</h3>
            <div class="kc-seg" style="margin-bottom:8px;">
              <button type="button" data-grid-sz="lg" class="${state.editGridSize === "lg" ? "active" : ""}">低年級（2 公分）</button>
              <button type="button" data-grid-sz="sm" class="${state.editGridSize === "sm" ? "active" : ""}">中高年級（1.5 公分）</button>
            </div>
            <div style="font-size:12.5px; color:var(--kc-muted); line-height:1.5;">
              💡 直接點擊右側預覽中的任何一個字，可依序切換：<br/>
              <strong>都顯示 → 國字空格（黃底）→ 注音空格 → 都空白</strong>
            </div>
          </div>

          <div>
            <h3>④ 匯出與線上練習</h3>
            <div class="kc-btn-row">
              <button type="button" class="kc-btn primary" id="kc-edit-print">🖨 列印／存成 PDF</button>
              ${uniqueChars.length ? `<button type="button" class="kc-btn accent" id="kc-edit-online-stroke">✎ 線上照筆順寫（${uniqueChars.length} 字）</button>` : ""}
            </div>
          </div>

          <div>
            <h3>⑤ 儲存與備份練習卷</h3>
            <div class="kc-btn-row">
              <button type="button" class="kc-mini-btn primary" id="kc-edit-save">💾 儲存此份</button>
              <button type="button" class="kc-mini-btn" id="kc-edit-export-json">下載成檔案</button>
              <label class="kc-mini-btn" style="cursor:pointer;">
                開啟檔案
                <input type="file" id="kc-edit-import-json" accept=".json" style="display:none;" />
              </label>
            </div>
            ${state.savedWorksheets.length ? `
              <div style="margin-top:8px; display:flex; flex-direction:column; gap:6px;">
                ${state.savedWorksheets.map((sw, idx) => `
                  <div style="display:flex; align-items:center; justify-content:space-between; background:#fff; border:1px solid var(--kc-line); border-radius:8px; padding:5px 9px; font-size:12.5px;">
                    <span style="cursor:pointer; font-weight:600;" data-load-ws="${idx}">${esc(sw.title)}</span>
                    <button type="button" class="kc-mini-btn" data-del-ws="${idx}" style="padding:1px 7px;">刪</button>
                  </div>
                `).join("")}
              </div>
            ` : ""}
          </div>
        </aside>

        <div class="kc-sheet-stage">
          <div class="kc-a4-page">
            <div class="kc-a4-head">
              <h3 class="kc-a4-title">${esc(state.editTitle || "自編國語練習卷")}</h3>
              <div class="kc-a4-meta"><span>班級：＿＿＿　姓名：＿＿＿＿＿　日期：＿＿/＿＿</span></div>
            </div>
            ${state.editSub === "stroke" ? `
              <div class="kc-rtl-cols">
                ${uniqueChars.map((ch) => {
                  const zy = getCharZhuyin(ch);
                  return `
                    <div class="kc-ws-col">
                      <div class="kc-ws-cell">
                        <div class="kc-ws-box ${state.editGridSize === "sm" ? "sm-grid" : ""}"><span>${esc(ch)}</span></div>
                        <div class="kc-ws-zy">${zy ? renderZhuyin(zy, "sm") : ""}</div>
                      </div>
                      ${[0, 1, 2, 3].map((r) => `
                        <div class="kc-ws-cell">
                          <div class="kc-ws-box ${state.editGridSize === "sm" ? "sm-grid" : ""} ${r < 2 ? "ghost" : ""}"><span>${r < 2 ? esc(ch) : ""}</span></div>
                          <div class="kc-ws-zy"></div>
                        </div>
                      `).join("")}
                    </div>
                  `;
                }).join("")}
              </div>
            ` : `
              <div class="kc-rtl-cols">
                ${words.map((word, wIdx) => `
                  <div class="kc-ws-col">
                    ${[...word].map((ch, cIdx) => {
                      const key = `${wIdx}-${cIdx}`;
                      const mode = state.editCellStates[key] || 0; // 0:all, 1:blankChar, 2:blankZy, 3:blankAll
                      const zy = getCharZhuyin(ch);
                      const showChar = mode === 0 || mode === 2;
                      const showZy = mode === 0 || mode === 1;
                      return `
                        <div class="kc-ws-cell ${mode === 1 ? "blank-char" : ""}" data-cell-key="${key}" title="點擊切換空格狀態">
                          <div class="kc-ws-box ${state.editGridSize === "sm" ? "sm-grid" : ""}">
                            <span>${showChar ? esc(ch) : ""}</span>
                          </div>
                          <div class="kc-ws-zy">${showZy && zy ? renderZhuyin(zy, "sm") : ""}</div>
                        </div>
                      `;
                    }).join("")}
                  </div>
                `).join("")}
              </div>
            `}
          </div>
        </div>
      </div>
    `;
  }

  // ==========================================================================
  // Tab 6: 自編照樣造句 (Vertical-RL Worksheet Studio)
  // ==========================================================================
  function renderSentTab() {
    const phrases = state.sentPhraseInput.split("\n").map((s) => s.trim()).filter(Boolean);
    const sentences = state.sentMakeInput.split("\n").map((s) => s.trim()).filter(Boolean);

    const makeBlankPattern = (line) => {
      return line.replace(/[（(][^）)]+[）)]/g, "（　　　　　）");
    };

    return `
      <div class="kc-studio-layout">
        <aside class="kc-studio-side kc-no-print">
          <div>
            <h3>① 練習卷標題</h3>
            <input type="text" id="kc-sent-title" class="kc-input" value="${esc(state.sentTitle)}" />
          </div>
          <div>
            <h3>② 照樣寫短語練習（每行一題）</h3>
            <div style="font-size:12px; color:var(--kc-muted); margin-bottom:6px;">
              用全形括號 <strong>（ ）</strong> 把要替換的詞框起來，系統會自動產生 2 行填空練習！
            </div>
            <textarea id="kc-sent-phrase" class="kc-textarea">${esc(state.sentPhraseInput)}</textarea>
          </div>
          <div>
            <h3>③ 造句練習（每行一題）</h3>
            <div style="font-size:12px; color:var(--kc-muted); margin-bottom:6px;">
              可輸入句型關聯詞（如「一……就……」）或用 <strong>（ ）</strong> 標記仿寫處。
            </div>
            <textarea id="kc-sent-make" class="kc-textarea">${esc(state.sentMakeInput)}</textarea>
          </div>
          <div>
            <label class="kc-check-label">
              <input type="checkbox" id="kc-sent-zy" ${state.sentShowZy ? "checked" : ""} />
              國字旁邊加注音
            </label>
          </div>
          <div class="kc-btn-row">
            <button type="button" class="kc-btn primary" id="kc-sent-print">🖨 列印／存成 PDF</button>
            <button type="button" class="kc-mini-btn" id="kc-sent-preset-low">低年級範例</button>
            <button type="button" class="kc-mini-btn" id="kc-sent-preset-high">中高年級範例</button>
          </div>
        </aside>

        <div class="kc-sheet-stage">
          <div class="kc-a4-page">
            <div class="kc-a4-head">
              <h3 class="kc-a4-title">${esc(state.sentTitle)}</h3>
              <div class="kc-a4-meta"><span>班級：＿＿＿　姓名：＿＿＿＿＿　日期：＿＿/＿＿</span></div>
            </div>

            <div class="kc-vertical-paper-wrap">
              <div class="kc-vertical-paper">
                ${phrases.length ? `
                  <div class="kc-v-sec-title">一、照樣寫短語練習</div>
                  ${phrases.map((line, i) => `
                    <div>${i + 1}. 例：${renderTextAutoZy(line, state.sentShowZy, "sm")}</div>
                    <div>　① ${esc(makeBlankPattern(line))}</div>
                    <div>　② ${esc(makeBlankPattern(line))}</div>
                  `).join("")}
                ` : ""}

                ${sentences.length ? `
                  <div class="kc-v-sec-title" style="margin-right:14px;">二、造句練習</div>
                  ${sentences.map((line, i) => `
                    <div>${i + 1}. <strong>${renderTextAutoZy(line, state.sentShowZy, "sm")}</strong></div>
                    <div>　造句：</div>
                    <div>　</div>
                  `).join("")}
                ` : ""}
              </div>
            </div>
          </div>
        </div>
      </div>
    `;
  }

  // ==========================================================================
  // 數學科 (Elementary Math G1–G6: 康軒 / 南一 / 翰林 115上)
  // ==========================================================================
  function getMathGradeUnits() {
    if (typeof MATH_CURRICULUM === "undefined") return [];
    return (MATH_CURRICULUM[state.mathPub] && MATH_CURRICULUM[state.mathPub][state.mathGrade]) || [];
  }

  function getSelectedMathUnits() {
    const all = getMathGradeUnits();
    const picked = all.filter((u) => state.mathUnits.includes(u.id));
    return picked.length ? picked : all.slice(0, 1);
  }

  function generateUnitProblem(units) {
    const pool = units && units.length ? units : getSelectedMathUnits();
    const unit = pool[Math.floor(Math.random() * pool.length)];
    if (!unit || typeof generateMathProblem !== "function") return null;
    const p = generateMathProblem(unit.topic);
    return {
      ...p,
      unitId: unit.id,
      unitTag: unit.tag,
      unitTitle: unit.title,
      topic: unit.topic
    };
  }

  function ensureMathPracticeProblem() {
    if (!state.mathCurrentQ) {
      state.mathCurrentQ = generateUnitProblem(getSelectedMathUnits());
      state.mathAnswered = false;
      state.mathPicked = null;
    }
  }

  function buildMathQuiz() {
    const units = getSelectedMathUnits();
    state.mathQuizQs = Array.from({ length: clampMathCount(state.mathQuizCount) }, () => generateUnitProblem(units)).filter(Boolean);
    state.mathQuizIdx = 0;
    state.mathQuizScore = 0;
    state.mathQuizAnswered = false;
    state.mathQuizPicked = null;
  }

  function buildMathWorksheet() {
    const units = getSelectedMathUnits();
    state.mathWsQs = Array.from({ length: clampMathCount(state.mathWsCount) }, () => generateUnitProblem(units)).filter(Boolean);
  }

  function renderMathSelectorPanel(units, selectedUnits) {
    if (!state.mathPanelOpen) {
      const summary = selectedUnits.map((u) => u.title).join("、");
      return `
        <div class="kc-compact-bar kc-no-print">
          <div class="kc-compact-info">
            <span class="kc-step-num s1">1</span>
            <span>數學範圍：${esc(state.mathPub)}・${esc(state.mathGrade)}（${esc(summary)}）</span>
          </div>
          <button type="button" class="kc-mini-btn" id="kc-math-toggle-panel">重選版本／單元 ▾</button>
        </div>
      `;
    }

    const pubs = ["南一版", "康軒版", "翰林版"];
    const grades = ["一年級", "二年級", "三年級", "四年級", "五年級", "六年級"];

    return `
      <section class="kc-panel kc-no-print" aria-label="數學單元選擇區">
        <div class="kc-panel-row">
          <div class="kc-step-label">
            <span class="kc-step-num s1">1</span>
            <span>選版本、年級</span>
          </div>
          <div class="kc-controls-wrap">
            <div class="kc-seg" role="group" aria-label="數學版本">
              ${pubs.map((p) => `<button type="button" data-math-pub="${p}" class="${state.mathPub === p ? "active" : ""}">${p}</button>`).join("")}
            </div>
            <div class="kc-seg" role="group" aria-label="數學年級">
              ${grades.map((g) => `<button type="button" data-math-grade="${g}" class="${state.mathGrade === g ? "active" : ""}">${g}</button>`).join("")}
            </div>
          </div>
        </div>

        <div class="kc-panel-row">
          <div class="kc-step-label">
            <span class="kc-step-num s2">2</span>
            <span>選單元</span>
          </div>
          <div class="kc-controls-wrap" style="flex-direction:column; align-items:flex-start;">
            <div class="kc-lesson-pills">
              ${units.map((u) => {
                const isSel = state.mathUnits.includes(u.id);
                return `<button type="button" class="kc-lesson-btn ${isSel ? "selected" : ""}" data-math-unit="${u.id}">${isSel ? "✓ " : ""}${esc(u.title)}</button>`;
              }).join("")}
            </div>
            <div class="kc-lesson-actions">
              <button type="button" class="kc-mini-btn" id="kc-math-all">全選</button>
              <button type="button" class="kc-mini-btn" id="kc-math-clear">清除</button>
              <button type="button" class="kc-mini-btn primary" id="kc-math-done">完成</button>
              <span class="kc-lesson-count">已選 ${selectedUnits.length} 個單元</span>
            </div>
          </div>
        </div>
      </section>
    `;
  }

  function renderMathTabsRow() {
    const tabs = [
      { id: "summary", label: "單元重點" },
      { id: "practice", label: "互動練習（附計算紙）" },
      { id: "quiz", label: "數學小測驗" },
      { id: "print", label: "匯出數學卷" }
    ];
    return `
      <nav class="kc-tabs-row kc-no-print" aria-label="數學功能選單">
        <div class="kc-step-label" style="padding-top:0; min-width:auto;">
          <span class="kc-step-num s3">3</span>
          <span>選功能</span>
        </div>
        <div class="kc-tabs">
          ${tabs.map((t) => `<button type="button" class="kc-tab-btn ${state.mathTab === t.id ? "active" : ""}" data-math-tab="${t.id}">${t.label}</button>`).join("")}
        </div>
      </nav>
    `;
  }

  function renderMathCountPicker(kind) {
    const cur = clampMathCount(kind === "quiz" ? state.mathQuizCount : state.mathWsCount);
    return `
      <div class="kc-count-picker" role="group" aria-label="題數">
        <span class="kc-count-label">題數</span>
        <div class="kc-seg">
          ${MATH_COUNT_OPTIONS.map((n) => `<button type="button" data-math-count-${kind}="${n}" class="${cur === n ? "active" : ""}">${n} 題</button>`).join("")}
        </div>
      </div>
    `;
  }

  function renderMathSummaryTab(selectedUnits) {
    return `
      <div class="kc-math-summary-grid">
        ${selectedUnits.map((u) => {
          const info = (typeof MATH_TOPICS !== "undefined" && MATH_TOPICS[u.topic]) || { summary: [], example: "" };
          return `
            <article class="kc-math-card">
              <span class="kc-lesson-badge">${esc(u.tag)}</span>
              <h3>${esc(u.title)}</h3>
              <ul>
                ${(info.summary || []).map((line) => `<li>${mathText(line)}</li>`).join("")}
              </ul>
              ${info.example ? `<div class="kc-math-example"><strong>💡 例題示範：</strong>${mathText(info.example)}</div>` : ""}
              <div style="margin-top:14px; display:flex; justify-content:flex-end;">
                <button type="button" class="kc-mini-btn primary" data-math-jump-unit="${esc(u.id)}">▶ 馬上練習這個單元</button>
              </div>
            </article>
          `;
        }).join("")}
      </div>
    `;
  }

  function renderMathPracticeTab(selectedUnits) {
    ensureMathPracticeProblem();
    const q = state.mathCurrentQ;
    if (!q) return `<p>請選擇至少一個數學單元。</p>`;
    const letters = ["A", "B", "C", "D"];
    const pickedVal = state.mathPicked !== null ? q.choices[state.mathPicked] : null;
    const isCorrect = state.mathAnswered && String(pickedVal) === String(q.answer);

    return `
      <div class="kc-math-practice-grid">
        <section class="kc-math-qbox">
          <div style="display:flex; align-items:center; justify-content:space-between; flex-wrap:wrap; gap:8px;">
            <span class="kc-lesson-badge">${esc(q.unitTag)}・${esc(q.unitTitle)}</span>
            <button type="button" class="kc-mini-btn" data-speak="${esc(mathSpeech(q.prompt))}">🔊 唸題目</button>
          </div>

          <div class="kc-math-prompt">${mathText(q.prompt)}</div>

          ${q.svg ? `<div class="kc-math-svg-box">${q.svg}</div>` : ""}

          <div class="kc-quiz-options">
            ${q.choices.map((ch, i) => {
              let cls = "";
              if (state.mathAnswered) {
                if (String(ch) === String(q.answer)) cls = "correct";
                else if (state.mathPicked === i) cls = "wrong";
              }
              return `
                <button type="button" class="kc-opt-btn ${cls}" data-math-pick="${i}" ${state.mathAnswered ? "disabled" : ""}>
                  <span class="kc-opt-key">${letters[i]}</span>
                  <span>${mathText(ch)}</span>
                </button>
              `;
            }).join("")}
          </div>

          ${state.mathAnswered ? `
            <div class="kc-quiz-feedback ${isCorrect ? "ok" : "err"}">
              <div>${isCorrect ? "✓ 太棒了！答對獲得 ★ 1 顆星！" : `✕ 差一點點！正確答案是「${mathText(q.answer)}」。`}</div>
              <div style="margin-top:6px; font-weight:400;"><strong>解題小幫手：</strong>${mathText(q.explain)}</div>
            </div>
            <div style="display:flex; justify-content:flex-end; margin-top:14px;">
              <button type="button" class="kc-btn primary" id="kc-math-next">換下一題（無限出題） ›</button>
            </div>
          ` : `
            <div style="display:flex; justify-content:space-between; align-items:center; margin-top:14px; font-size:13px; color:var(--kc-muted);">
              <span>可以在右邊的「陸小虎計算紙」寫直式算完再選答案喔！</span>
              <button type="button" class="kc-mini-btn" id="kc-math-next">換一題 ↻</button>
            </div>
          `}
        </section>

        <aside class="kc-scratch-card">
          <div style="display:flex; align-items:center; justify-content:space-between; margin-bottom:10px; gap:8px; flex-wrap:wrap;">
            <strong style="font-size:15px;">✏️ 陸小虎計算紙</strong>
            <div style="display:flex; align-items:center; gap:6px;">
              ${[
                { c: "#3d3131", label: "深咖啡筆" },
                { c: "#d5392f", label: "紅筆" },
                { c: "#2563eb", label: "藍筆" }
              ].map((pen) => `
                <button
                  type="button"
                  data-scratch-color="${pen.c}"
                  title="${pen.label}"
                  style="width:22px; height:22px; border-radius:50%; background:${pen.c}; border:${state.mathScratchColor === pen.c ? "3px solid #eddf4a" : "2px solid #fff"}; box-shadow:0 0 0 1px rgba(0,0,0,0.25); cursor:pointer;"
                ></button>
              `).join("")}
              <button type="button" class="kc-mini-btn" id="kc-math-scratch-clear">↺ 清除</button>
            </div>
          </div>
          <div class="kc-scratch-shell">
            <canvas id="kc-math-scratch-canvas" width="340" height="340"></canvas>
          </div>
          <div style="margin-top:8px; font-size:12px; color:var(--kc-muted); text-align:center;">
            支援滑鼠、手指與觸控筆手寫直式計算
          </div>
        </aside>
      </div>
    `;
  }

  function renderMathQuizTab(selectedUnits) {
    if (!state.mathQuizQs.length) buildMathQuiz();
    const total = state.mathQuizQs.length;
    const finished = state.mathQuizIdx >= total;
    const letters = ["A", "B", "C", "D"];
    const pickerBar = `
      <div class="kc-panel kc-no-print kc-count-bar">
        ${renderMathCountPicker("quiz")}
        <span class="kc-count-hint">切換題數會重新出一份新的小測驗</span>
      </div>
    `;

    if (finished) {
      const pct = Math.round((state.mathQuizScore / total) * 100);
      const cheer = pct === 100 ? "太強了！數學全對滿分過關！" : pct >= 75 ? "表現很棒唷，計算超準確！" : "沒關係，用計算紙慢慢算再挑戰一次！";
      return pickerBar + `
        <section class="kc-quiz-card">
          <div style="text-align:center; padding:18px 0;">
            <div style="font-size:44px; margin-bottom:6px;">${pct === 100 ? "🏆" : pct >= 75 ? "🌟" : "💪"}</div>
            <h2 style="margin:0 0 8px; font-size:24px;">數學小測驗完成！答對 ${state.mathQuizScore} / ${total} 題（${pct} 分）</h2>
            <p style="color:var(--kc-muted); margin:0 0 20px;">${cheer}</p>
            <button type="button" class="kc-btn primary" id="kc-math-quiz-restart">↺ 再測驗一次（全新 ${total} 題）</button>
          </div>
        </section>
      `;
    }

    const q = state.mathQuizQs[state.mathQuizIdx];
    const pickedVal = state.mathQuizPicked !== null ? q.choices[state.mathQuizPicked] : null;
    const isCorrect = state.mathQuizAnswered && String(pickedVal) === String(q.answer);

    return pickerBar + `
      <section class="kc-quiz-card">
        <div class="kc-quiz-progress">
          <span>第 ${state.mathQuizIdx + 1} 題／共 ${total} 題（${esc(q.unitTitle)}）</span>
          <span>目前答對 ${state.mathQuizScore} 題</span>
        </div>

        <div class="kc-math-prompt" style="text-align:center;">${mathText(q.prompt)}</div>
        ${q.svg ? `<div class="kc-math-svg-box">${q.svg}</div>` : ""}

        <div class="kc-quiz-options">
          ${q.choices.map((ch, i) => {
            let cls = "";
            if (state.mathQuizAnswered) {
              if (String(ch) === String(q.answer)) cls = "correct";
              else if (state.mathQuizPicked === i) cls = "wrong";
            }
            return `
              <button type="button" class="kc-opt-btn ${cls}" data-math-quiz-pick="${i}" ${state.mathQuizAnswered ? "disabled" : ""}>
                <span class="kc-opt-key">${letters[i]}</span>
                <span>${mathText(ch)}</span>
              </button>
            `;
          }).join("")}
        </div>

        ${state.mathQuizAnswered ? `
          <div class="kc-quiz-feedback ${isCorrect ? "ok" : "err"}">
            <div>${isCorrect ? "✓ 答對了！" : `✕ 答錯了，正確答案是「${mathText(q.answer)}」。`}</div>
            <div style="margin-top:6px; font-weight:400;"><strong>解題說明：</strong>${mathText(q.explain)}</div>
          </div>
          <div style="text-align:right; margin-top:14px;">
            <button type="button" class="kc-btn primary" id="kc-math-quiz-next">${state.mathQuizIdx + 1 >= total ? "查看成績" : "下一題 ›"}</button>
          </div>
        ` : ""}
      </section>
    `;
  }

  function renderMathPrintTab(selectedUnits) {
    if (!state.mathWsQs.length) buildMathWorksheet();
    const unitNames = selectedUnits.map((u) => u.title).join("、");

    const renderPage = (isAnswer) => `
      <div class="kc-a4-page">
        <div class="kc-a4-head">
          <h3 class="kc-a4-title">${esc(state.mathPub)} ${esc(state.mathGrade)}・數學自主練習卷 ${isAnswer ? "【解答頁】" : ""}</h3>
          <div class="kc-a4-meta">
            <span>範圍：${esc(unitNames)}</span>
            ${isAnswer ? "" : "<span>班級：＿＿＿　姓名：＿＿＿＿＿　日期：＿＿/＿＿</span>"}
          </div>
        </div>
        <div class="kc-math-ws-grid">
          ${state.mathWsQs.map((q, idx) => `
            <div class="kc-math-ws-item">
              <div>
                <div style="font-weight:700; margin-bottom:6px;">${idx + 1}. ${mathText(q.prompt)}</div>
                ${q.svg ? `<div style="margin:6px 0; transform:scale(0.85); transform-origin:top center;">${q.svg}</div>` : ""}
              </div>
              <div style="margin-top:12px; border-top:1px dashed #ddd; padding-top:8px;">
                ${isAnswer
                  ? `<div style="color:#d5392f; font-weight:700;">答：${mathText(q.answer)}</div><div style="font-size:12.5px; color:#555; margin-top:2px;">${mathText(q.explain)}</div>`
                  : `<div style="text-align:right;">答：（　　　　　）</div>`}
              </div>
            </div>
          `).join("")}
        </div>
      </div>
    `;

    return `
      <div class="kc-panel kc-no-print" style="margin-top:14px;">
        <div style="display:flex; align-items:center; justify-content:space-between; flex-wrap:wrap; gap:12px;">
          <div style="display:flex; align-items:center; gap:14px; flex-wrap:wrap;">
            <button type="button" class="kc-btn accent" id="kc-math-ws-regen">🔄 重新隨機出 ${clampMathCount(state.mathWsCount)} 題</button>
            ${renderMathCountPicker("ws")}
            <label class="kc-check-label">
              <input type="checkbox" id="kc-math-ws-ans" ${state.mathWsIncludeAns ? "checked" : ""} />
              附解答頁（含算式說明）
            </label>
            <label class="kc-check-label">
              <input type="checkbox" id="kc-math-ws-ans-only" ${state.mathWsAnsOnly ? "checked" : ""} />
              只印解答頁
            </label>
          </div>
          <button type="button" class="kc-btn primary" id="kc-math-ws-print">🖨 列印／存成 PDF</button>
        </div>
      </div>

      <div class="kc-sheet-stage" style="margin-top:16px;">
        ${!state.mathWsAnsOnly ? renderPage(false) : ""}
        ${(state.mathWsIncludeAns || state.mathWsAnsOnly) ? renderPage(true) : ""}
      </div>
    `;
  }

  function initMathScratchCanvas() {
    const canvas = document.getElementById("kc-math-scratch-canvas");
    if (!canvas) return;
    const size = 340;
    const dpr = window.devicePixelRatio || 1;
    canvas.width = size * dpr;
    canvas.height = size * dpr;
    const ctx = canvas.getContext("2d");
    ctx.scale(dpr, dpr);

    if (state.mathScratchDataUrl) {
      const img = new Image();
      img.onload = () => ctx.drawImage(img, 0, 0, size, size);
      img.src = state.mathScratchDataUrl;
    }

    let drawing = false;
    const getP = (e) => {
      const r = canvas.getBoundingClientRect();
      return { x: ((e.clientX - r.left) / r.width) * size, y: ((e.clientY - r.top) / r.height) * size };
    };
    canvas.onpointerdown = (e) => {
      if (e.pointerType === "touch" && e.width > 36 && e.height > 36) return;
      e.preventDefault();
      canvas.setPointerCapture(e.pointerId);
      drawing = true;
      const p = getP(e);
      ctx.beginPath();
      ctx.moveTo(p.x, p.y);
      ctx.strokeStyle = state.mathScratchColor || "#3d3131";
      ctx.lineWidth = 3.2;
      ctx.lineCap = "round";
      ctx.lineJoin = "round";
    };
    canvas.onpointermove = (e) => {
      if (!drawing) return;
      e.preventDefault();
      const p = getP(e);
      ctx.lineTo(p.x, p.y);
      ctx.stroke();
    };
    canvas.onpointerup = () => {
      if (!drawing) return;
      drawing = false;
      try { state.mathScratchDataUrl = canvas.toDataURL("image/png"); } catch (_) {}
    };
  }


  // ==========================================================================
  // 小妖怪圖鑑 & 集星扭蛋屋 (50 隻可愛小妖怪收集大圖鑑)
  // ==========================================================================
  function renderMonstersPage() {
    const avail = getAvailableStars();
    const total = getTotalStars();
    const ownedCount = getOwnedMonsterCount();
    const totalCaught = Object.values(state.monsterCollection || {}).reduce((a, b) => a + b, 0);
    const drawsReady = Math.floor(avail / MONSTER_DRAW_COST);
    const need = Math.max(0, MONSTER_DRAW_COST - avail);
    const progressPct = Math.min(100, Math.round(((avail % MONSTER_DRAW_COST) / MONSTER_DRAW_COST) * 100));
    const displayPct = avail >= MONSTER_DRAW_COST ? 100 : progressPct;
    const toPity = 10 - ((state.monsterDraws || 0) % 10);
    const buddy = state.buddyMonsterId ? getMonsterById(state.buddyMonsterId) : null;
    const tiers = typeof MONSTER_TIERS !== "undefined" ? MONSTER_TIERS : [];
    const allMonsters = typeof MONSTERS_DB !== "undefined" ? MONSTERS_DB : [];

    return `
      <section class="kc-monster-hero">
        <div class="kc-monster-hero-top">
          <div>
            <div class="kc-monster-kicker">✨ 國語 & 數學通關獎勵 ✨</div>
            <h2 class="kc-monster-title">${esc(getActiveProfile().name)} 的 50 隻可愛小妖怪收集大圖鑑</h2>
            <p class="kc-monster-sub">完成國語聽寫、筆順、國語測驗或數學練習就能賺星星，<strong>每 10 顆星</strong>可以隨機抽 1 隻小妖怪！</p>
          </div>
          ${buddy ? `
            <div class="kc-buddy-showcase" data-monster-inspect="${buddy.id}" title="點擊查看夥伴">
              ${renderMonsterSprite(buddy.id, "buddy-card")}
              <div class="kc-buddy-meta">
                <span class="kc-buddy-tag">💖 我的學習夥伴</span>
                <strong>${esc(buddy.name)}</strong>
              </div>
            </div>
          ` : ""}
        </div>

        <div class="kc-monster-stats">
          <div class="kc-mstat">
            <span class="kc-mstat-lbl">目前可用星星</span>
            <strong class="kc-mstat-val gold">★ ${avail} 顆</strong>
            <span class="kc-mstat-sub">累計總星 ${total} 顆</span>
          </div>
          <div class="kc-mstat">
            <span class="kc-mstat-lbl">圖鑑收集進度</span>
            <strong class="kc-mstat-val">${ownedCount} / 50 隻</strong>
            <span class="kc-mstat-sub">總共抽到 ${totalCaught} 隻</span>
          </div>
          <div class="kc-mstat kc-mstat-cta">
            <div class="kc-mprogress-wrap">
              <div class="kc-mprogress-text">
                ${drawsReady > 0
                  ? `🎉 太棒了！目前可以抽 <strong>${drawsReady}</strong> 次小妖怪！`
                  : `距離下次抽妖怪還差 <strong>${need}</strong> 顆星（${avail} / 10）`}
              </div>
              <div class="kc-mprogress-bar"><div class="kc-mprogress-fill" style="width:${displayPct}%;"></div></div>
            </div>
            <button type="button" class="kc-gacha-btn ${drawsReady > 0 ? "ready" : ""}" id="kc-monster-draw" ${drawsReady <= 0 || state.monsterDrawing ? "disabled" : ""}>
              ${drawsReady > 0
                ? `🎁 花 10 顆星隨機抽 1 隻小妖怪！`
                : `🔒 再集 ${need} 顆星就能抽囉`}
            </button>
            <div class="kc-pity-note">
              ${toPity === 1 ? "🌟 下一抽觸發「10 抽大保底」：保證出現 LV.4 挑戰小妖怪或 LV.5 傳奇神獸！" : `再抽 ${toPity} 次必中 LV.4～LV.5 稀有小妖怪！`}
            </div>
          </div>
        </div>

        <div class="kc-tier-odds">
          ${tiers.map((t) => `<span class="kc-odd-pill" style="background:${t.bg}; color:${t.color}; border-color:${t.color}33;">LV.${t.lv} ${t.badge} ${t.weight}%</span>`).join("")}
        </div>
      </section>

      <div class="kc-monster-toolbar">
        <div class="kc-seg" role="group" aria-label="篩選小妖怪">
          <button type="button" data-monster-filter="all" class="${state.monsterFilter === "all" ? "active" : ""}">全部（50）</button>
          <button type="button" data-monster-filter="owned" class="${state.monsterFilter === "owned" ? "active" : ""}">已收集（${ownedCount}）</button>
          <button type="button" data-monster-filter="missing" class="${state.monsterFilter === "missing" ? "active" : ""}">尚未收集（${50 - ownedCount}）</button>
        </div>
        <div style="display:flex; gap:8px; flex-wrap:wrap;">
          <button type="button" class="kc-mini-btn" data-subject="chinese">📖 去國語賺星星</button>
          <button type="button" class="kc-mini-btn" data-subject="math">🔢 去數學賺星星</button>
        </div>
      </div>

      ${tiers.map((tier) => {
        const list = allMonsters.filter((m) => {
          if (m.lv !== tier.lv) return false;
          const cnt = (state.monsterCollection && state.monsterCollection[m.id]) || 0;
          if (state.monsterFilter === "owned") return cnt > 0;
          if (state.monsterFilter === "missing") return cnt === 0;
          return true;
        });
        if (!list.length) return "";
        const tierOwned = allMonsters.filter((m) => m.lv === tier.lv && (state.monsterCollection && state.monsterCollection[m.id] > 0)).length;
        return `
          <section class="kc-tier-section">
            <div class="kc-tier-head" style="background:${tier.bg}; border-left:5px solid ${tier.color};">
              <strong style="color:${tier.color};">${esc(tier.title)}</strong>
              <span class="kc-tier-prog">${tierOwned} / 10 隻</span>
            </div>
            <div class="kc-monster-grid">
              ${list.map((m) => {
                const cnt = (state.monsterCollection && state.monsterCollection[m.id]) || 0;
                const owned = cnt > 0;
                const isBuddy = Number(state.buddyMonsterId) === m.id;
                const noStr = `No.${String(m.id).padStart(2, "0")}`;
                return `
                  <button
                    type="button"
                    class="kc-mcard ${owned ? "owned" : "locked"} ${m.lv === 5 ? "legendary" : ""} ${isBuddy ? "is-buddy" : ""}"
                    ${owned ? `data-monster-inspect="${m.id}"` : "disabled"}
                    title="${owned ? `${m.name}（已收集 ${cnt} 隻，點擊查看）` : `${noStr} 尚未收集`}"
                  >
                    <div class="kc-mcard-frame">
                      ${renderMonsterSprite(m.id, owned ? "" : "silhouette")}
                      ${!owned ? `<div class="kc-mcard-lock"><span class="kc-mlock-no">${noStr}</span><span class="kc-mlock-q">？</span></div>` : ""}
                      ${owned && cnt > 1 ? `<span class="kc-mcard-cnt">×${cnt}</span>` : ""}
                      ${isBuddy ? `<span class="kc-mcard-buddy-tag">夥伴</span>` : ""}
                    </div>
                    <div class="kc-mcard-name">${owned ? esc(m.name) : `${noStr} ？？？`}</div>
                  </button>
                `;
              }).join("")}
            </div>
          </section>
        `;
      }).join("")}
    `;
  }

  function renderMonsterDrawingOverlay() {
    return `
      <div class="kc-modal-backdrop">
        <div class="kc-gacha-shaking">
          <div class="kc-gacha-egg">🥚</div>
          <div class="kc-gacha-text">✨ 星星能量發動中！正在召喚神秘小妖怪… ✨</div>
        </div>
      </div>
    `;
  }

  function renderMonsterRevealModal(rev) {
    const m = rev.monster;
    const tier = getMonsterTier(m.lv);
    const avail = getAvailableStars();
    const isBuddy = Number(state.buddyMonsterId) === m.id;
    return `
      <div class="kc-modal-backdrop" id="kc-monster-modal-bg">
        <div class="kc-monster-modal ${m.lv === 5 ? "legendary" : ""}" role="dialog" aria-label="抽到小妖怪">
          <div class="kc-reveal-top">
            ${rev.isNew ? `<span class="kc-reveal-new">✨ NEW 新發現！</span>` : `<span class="kc-reveal-dup">🌟 再次相遇（已收集 ×${rev.count}）</span>`}
            ${rev.wasPity ? `<span class="kc-reveal-pity">👑 10 抽大保底！</span>` : ""}
          </div>
          <div class="kc-reveal-card-wrap" style="--tier-color:${tier.color};">
            ${renderMonsterSprite(m.id, "reveal-card")}
          </div>
          <div class="kc-reveal-tier" style="background:${tier.bg}; color:${tier.color};">
            No.${String(m.id).padStart(2, "0")}・${esc(tier.title)}
          </div>
          <h3 class="kc-reveal-name">${esc(m.name)}</h3>
          <p class="kc-reveal-desc">${esc(m.desc)}</p>
          <div class="kc-btn-row" style="justify-content:center; margin-top:16px;">
            <button type="button" class="kc-btn ${isBuddy ? "" : "accent"}" data-set-buddy="${m.id}">
              ${isBuddy ? "💖 目前是你的學習夥伴" : "💖 設為學習夥伴"}
            </button>
            ${avail >= MONSTER_DRAW_COST ? `
              <button type="button" class="kc-btn primary" id="kc-monster-draw-again">🎁 再抽一次（剩 ★ ${avail}）</button>
            ` : ""}
            <button type="button" class="kc-btn ${avail < MONSTER_DRAW_COST ? "primary" : ""}" id="kc-monster-modal-close">收進圖鑑</button>
          </div>
        </div>
      </div>
    `;
  }

  function renderMonsterInspectModal(id) {
    const m = getMonsterById(id);
    if (!m) return "";
    const tier = getMonsterTier(m.lv);
    const cnt = (state.monsterCollection && state.monsterCollection[m.id]) || 0;
    const isBuddy = Number(state.buddyMonsterId) === m.id;
    return `
      <div class="kc-modal-backdrop" id="kc-monster-modal-bg">
        <div class="kc-monster-modal ${m.lv === 5 ? "legendary" : ""}" role="dialog" aria-label="${esc(m.name)}">
          <div class="kc-reveal-top">
            <span class="kc-reveal-dup">已收集 ×${cnt} 隻</span>
          </div>
          <div class="kc-reveal-card-wrap" style="--tier-color:${tier.color};">
            ${renderMonsterSprite(m.id, "reveal-card")}
          </div>
          <div class="kc-reveal-tier" style="background:${tier.bg}; color:${tier.color};">
            No.${String(m.id).padStart(2, "0")}・${esc(tier.title)}
          </div>
          <h3 class="kc-reveal-name">${esc(m.name)}</h3>
          <p class="kc-reveal-desc">${esc(m.desc)}</p>
          <div class="kc-btn-row" style="justify-content:center; margin-top:16px;">
            <button type="button" class="kc-btn ${isBuddy ? "" : "primary"}" data-set-buddy="${m.id}">
              ${isBuddy ? "💖 目前是你的學習夥伴" : "💖 設為學習夥伴"}
            </button>
            <button type="button" class="kc-btn" id="kc-monster-modal-close">關閉</button>
          </div>
        </div>
      </div>
    `;
  }

  function renderUserModal() {
    const active = getActiveProfile();
    return `
      <div class="kc-modal-backdrop" id="kc-user-modal-bg">
        <div class="kc-user-modal" role="dialog" aria-label="切換或新增使用者">
          <div class="kc-user-modal-head">
            <div>
              <h3>👤 切換／新增使用者</h3>
              <p>免密碼！每位小朋友的星星、小妖怪圖鑑和練習進度都會分開保存。</p>
            </div>
            <button type="button" class="kc-mini-btn" id="kc-user-modal-close">✕</button>
          </div>

          <div class="kc-user-list">
            ${profiles.list.map((u) => {
              const isAct = u.id === profiles.activeId;
              const st = getProfileStats(u.id);
              return `
                <div class="kc-user-row ${isAct ? "active" : ""}">
                  <button type="button" class="kc-user-pick" data-switch-user="${esc(u.id)}">
                    <span class="kc-user-row-ava">${esc(u.avatar)}</span>
                    <span class="kc-user-row-info">
                      <strong>${esc(u.name)} ${isAct ? `<span class="kc-user-now">使用中</span>` : ""}</strong>
                      <span>★ ${st.availStars} 顆星・👾 ${st.ownedCount}/50 隻</span>
                    </span>
                  </button>
                  ${profiles.list.length > 1 ? `<button type="button" class="kc-user-del" data-delete-user="${esc(u.id)}" title="刪除此使用者">🗑</button>` : ""}
                </div>
              `;
            }).join("")}
          </div>

          <div class="kc-user-section">
            <div class="kc-user-sec-title">✏️ 修改目前名字（${esc(active.avatar)} ${esc(active.name)}）</div>
            <form id="kc-rename-user-form" class="kc-user-form">
              <input type="text" id="kc-rename-user-input" class="kc-user-input" maxlength="12" value="${esc(active.name)}" placeholder="輸入新名字" />
              <button type="submit" class="kc-mini-btn primary">儲存名字</button>
            </form>
          </div>

          <div class="kc-user-section">
            <div class="kc-user-sec-title">➕ 新增一位使用者</div>
            <div class="kc-avatar-picker" role="group" aria-label="選擇頭像">
              ${USER_AVATARS.map((av) => `<button type="button" class="kc-ava-btn ${state.newUserAvatar === av ? "active" : ""}" data-pick-avatar="${av}">${av}</button>`).join("")}
            </div>
            <form id="kc-add-user-form" class="kc-user-form">
              <input type="text" id="kc-add-user-input" class="kc-user-input" maxlength="12" placeholder="輸入名字（例如：妹妹、小晴、哥哥）" autocomplete="off" />
              <button type="submit" class="kc-btn primary" style="padding:8px 14px; font-size:14px;">新增並切換</button>
            </form>
          </div>
        </div>
      </div>
    `;
  }

  // ==========================================================================
  // Event Binding
  // ==========================================================================
  function bindEvents() {
    // Subject Switcher (國語 / 數學)
    document.querySelectorAll("[data-subject]").forEach((btn) => {
      btn.onclick = () => {
        stopStrokeAnim();
        state.subject = btn.dataset.subject;
        state.searchQuery = "";
        if (state.subject === "math" && state.mathTab === "practice" && !state.mathCurrentQ) {
          ensureMathPracticeProblem();
        }
        savePersisted();
        render();
      };
    });

    // Brand Home
    const brand = document.getElementById("kc-brand-home");
    if (brand) {
      brand.onclick = () => {
        stopStrokeAnim();
        if (state.subject === "math") {
          state.mathTab = "practice";
        } else {
          state.tab = "overview";
          state.searchQuery = "";
        }
        savePersisted();
        render();
      };
    }

    // Search input
    const searchInput = document.getElementById("kc-search-input");
    if (searchInput) {
      searchInput.oninput = (e) => {
        state.searchQuery = e.target.value;
        render();
        const fresh = document.getElementById("kc-search-input");
        if (fresh) {
          fresh.focus();
          fresh.setSelectionRange(fresh.value.length, fresh.value.length);
        }
      };
    }
    const dictFocus = document.getElementById("kc-dict-focus");
    if (dictFocus && searchInput) dictFocus.onclick = () => searchInput.focus();

    const searchClear = document.getElementById("kc-search-clear");
    if (searchClear) searchClear.onclick = () => { state.searchQuery = ""; render(); };

    const closeSearch = document.getElementById("kc-close-search");
    if (closeSearch) closeSearch.onclick = () => { state.searchQuery = ""; render(); };

    document.querySelectorAll("[data-quick-search]").forEach((btn) => {
      btn.onclick = () => { state.searchQuery = btn.dataset.quickSearch; render(); };
    });

    document.querySelectorAll("[data-jump-lesson]").forEach((btn) => {
      btn.onclick = () => {
        const [pub, grade, lid, ch] = btn.dataset.jumpLesson.split("|");
        state.pub = pub;
        state.grade = grade;
        state.selectedLessons = [lid];
        state.tab = "overview";
        state.searchQuery = "";
        const entries = getActiveCharEntries(true);
        const found = entries.findIndex((e) => e.char === ch);
        state.activeCharIdx = found >= 0 ? found : 0;
        savePersisted();
        render();
      };
    });

    document.querySelectorAll("[data-jump-custom-stroke]").forEach((btn) => {
      btn.onclick = () => {
        const ch = btn.dataset.jumpCustomStroke;
        state.strokeCustomChars = [ch];
        state.strokeCharIdx = 0;
        state.strokeStep = 0;
        state.strokeCompleted = false;
        state.strokeErrorsOnChar = 0;
        state.strokeErrorsOnStep = 0;
        state.strokeUserStrokes = [];
        state.tab = "stroke";
        state.searchQuery = "";
        savePersisted();
        render();
      };
    });

    // Publisher / Grade / Lessons (Mandarin)
    document.querySelectorAll("[data-pub]").forEach((btn) => {
      btn.onclick = () => {
        state.pub = btn.dataset.pub;
        const first = getGradeLessons()[0];
        state.selectedLessons = first ? [first.id] : [];
        state.activeCharIdx = 0;
        state.strokeCustomChars = null;
        state.strokeCharIdx = 0;
        state.dictIdx = 0;
        state.dictRevealed = false;
        state.quizQuestions = [];
        savePersisted();
        render();
      };
    });

    document.querySelectorAll("[data-grade]").forEach((btn) => {
      btn.onclick = () => {
        state.grade = btn.dataset.grade;
        const first = getGradeLessons()[0];
        state.selectedLessons = first ? [first.id] : [];
        state.activeCharIdx = 0;
        state.strokeCustomChars = null;
        state.strokeCharIdx = 0;
        state.dictIdx = 0;
        state.dictRevealed = false;
        state.quizQuestions = [];
        savePersisted();
        render();
      };
    });

    document.querySelectorAll("[data-lesson]").forEach((btn) => {
      btn.onclick = () => {
        const lid = btn.dataset.lesson;
        if (state.selectedLessons.includes(lid)) {
          if (state.selectedLessons.length > 1) {
            state.selectedLessons = state.selectedLessons.filter((x) => x !== lid);
          }
        } else {
          state.selectedLessons = [...state.selectedLessons, lid];
        }
        state.activeCharIdx = 0;
        state.strokeCustomChars = null;
        state.strokeCharIdx = 0;
        state.dictIdx = 0;
        state.dictRevealed = false;
        state.quizQuestions = [];
        savePersisted();
        render();
      };
    });

    const btnAll = document.getElementById("kc-lesson-all");
    if (btnAll) {
      btnAll.onclick = () => {
        state.selectedLessons = getGradeLessons().map((l) => l.id);
        state.activeCharIdx = 0;
        state.dictIdx = 0;
        state.dictRevealed = false;
        state.quizQuestions = [];
        savePersisted();
        render();
      };
    }
    const btnClear = document.getElementById("kc-lesson-clear");
    if (btnClear) {
      btnClear.onclick = () => {
        const first = getGradeLessons()[0];
        state.selectedLessons = first ? [first.id] : [];
        state.activeCharIdx = 0;
        state.dictIdx = 0;
        state.dictRevealed = false;
        state.quizQuestions = [];
        savePersisted();
        render();
      };
    }
    const btnDone = document.getElementById("kc-lesson-done");
    if (btnDone) btnDone.onclick = () => { state.panelOpen = false; render(); };

    const btnTogglePanel = document.getElementById("kc-toggle-panel");
    if (btnTogglePanel) btnTogglePanel.onclick = () => { state.panelOpen = true; render(); };

    // Tabs (Mandarin)
    document.querySelectorAll("[data-tab]").forEach((btn) => {
      btn.onclick = () => {
        stopStrokeAnim();
        state.tab = btn.dataset.tab;
        if (state.tab === "quiz") buildQuizQuestions();
        if (state.tab === "dictation") { state.dictRevealed = false; }
        savePersisted();
        render();
      };
    });

    // Global speech buttons
    document.querySelectorAll("[data-speak]").forEach((el) => {
      el.onclick = () => speakText(el.dataset.speak);
    });

    // Overview Tab controls
    document.querySelectorAll("[data-word-zy]").forEach((btn) => {
      btn.onclick = () => { state.showWordZy = btn.dataset.wordZy === "on"; savePersisted(); render(); };
    });
    document.querySelectorAll("[data-tts]").forEach((btn) => {
      btn.onclick = () => { state.ttsEnabled = btn.dataset.tts === "on"; savePersisted(); render(); };
    });
    document.querySelectorAll("[data-char-idx]").forEach((btn) => {
      btn.onclick = () => { state.activeCharIdx = Number(btn.dataset.charIdx); render(); };
    });
    const prevTop = document.getElementById("kc-prev-char-top");
    if (prevTop) prevTop.onclick = () => { if (state.activeCharIdx > 0) { state.activeCharIdx--; render(); } };
    const nextTop = document.getElementById("kc-next-char-top");
    if (nextTop) nextTop.onclick = () => { state.activeCharIdx++; render(); };

    const toggleDef = document.getElementById("kc-toggle-def");
    if (toggleDef) toggleDef.onclick = () => { state.showDef = !state.showDef; render(); };

    document.querySelectorAll("[data-jump-stroke]").forEach((btn) => {
      btn.onclick = () => {
        const target = btn.dataset.jumpStroke;
        state.strokeCustomChars = null;
        state.strokeOnlyMistakes = false;
        state.strokeIncludeRead = true;
        const q = getStrokeQueue();
        const idx = q.findIndex((x) => x.char === target);
        state.tab = "stroke";
        savePersisted();
        selectStrokeChar(idx >= 0 ? idx : 0);
      };
    });

    // Idiom Modal
    document.querySelectorAll("[data-open-idiom]").forEach((btn) => {
      btn.onclick = () => { state.idiomModalKey = btn.dataset.openIdiom; render(); };
    });
    const modalClose = document.getElementById("kc-modal-close");
    if (modalClose) modalClose.onclick = () => { state.idiomModalKey = null; render(); };
    const modalBackdrop = document.getElementById("kc-modal-backdrop");
    if (modalBackdrop) {
      modalBackdrop.onclick = (e) => {
        if (e.target === modalBackdrop) { state.idiomModalKey = null; render(); }
      };
    }

    // Stroke Tab controls
    const skBack = document.getElementById("kc-stroke-back");
    if (skBack) skBack.onclick = () => { stopStrokeAnim(); state.tab = "overview"; render(); };
    const skExitCustom = document.getElementById("kc-stroke-exit-custom");
    if (skExitCustom) skExitCustom.onclick = () => { state.strokeCustomChars = null; selectStrokeChar(0); };

    const chkRead = document.getElementById("kc-chk-read");
    if (chkRead) chkRead.onchange = (e) => { state.strokeIncludeRead = e.target.checked; savePersisted(); selectStrokeChar(0); };
    const chkMistakes = document.getElementById("kc-chk-mistakes");
    if (chkMistakes) chkMistakes.onchange = (e) => { state.strokeOnlyMistakes = e.target.checked; savePersisted(); selectStrokeChar(0); };
    const btnClearRec = document.getElementById("kc-clear-stroke-records");
    if (btnClearRec) {
      btnClearRec.onclick = () => {
        state.strokeStars = {};
        state.strokeMistakes = {};
        state.strokeOnlyMistakes = false;
        savePersisted();
        selectStrokeChar(0);
      };
    }

    document.querySelectorAll("[data-stroke-idx]").forEach((btn) => {
      btn.onclick = () => selectStrokeChar(Number(btn.dataset.strokeIdx));
    });
    document.querySelectorAll("[data-sk-mode]").forEach((btn) => {
      btn.onclick = () => {
        state.strokeMode = btn.dataset.skMode;
        savePersisted();
        selectStrokeChar(state.strokeCharIdx);
      };
    });

    const skReplay = document.getElementById("kc-sk-replay");
    if (skReplay) {
      skReplay.onclick = () => {
        const q = getStrokeQueue();
        const ch = q[state.strokeCharIdx].char;
        if (STROKE_DB[ch]) animateStrokes(ch, STROKE_DB[ch], 0);
      };
    }
    const skPlayAll = document.getElementById("kc-sk-play-all");
    if (skPlayAll) {
      skPlayAll.onclick = () => {
        if (state.strokeLessonPlaying) {
          state.strokeLessonPlaying = false;
          stopStrokeAnim();
          render();
        } else {
          state.strokeLessonPlaying = true;
          const q = getStrokeQueue();
          const ch = q[state.strokeCharIdx].char;
          render();
          if (STROKE_DB[ch]) animateStrokes(ch, STROKE_DB[ch], 0);
        }
      };
    }
    const skHint = document.getElementById("kc-sk-hint");
    if (skHint) {
      skHint.onclick = () => {
        state.strokeShowHint = true;
        const q = getStrokeQueue();
        const ch = q[state.strokeCharIdx].char;
        if (STROKE_DB[ch]) animateStrokes(ch, STROKE_DB[ch], state.strokeStep);
      };
    }
    const skFreeDone = document.getElementById("kc-sk-free-done");
    if (skFreeDone) {
      skFreeDone.onclick = () => {
        const q = getStrokeQueue();
        const ch = q[state.strokeCharIdx].char;
        state.strokeStars[ch] = 3;
        state.strokeMsg = `好棒！完成「${ch}」的描紅練習，獲得 ★★★！`;
        state.strokeMsgType = "ok";
        savePersisted();
        playChime("win");
        render();
      };
    }
    const skPrev = document.getElementById("kc-sk-prev");
    if (skPrev) skPrev.onclick = () => { if (state.strokeCharIdx > 0) selectStrokeChar(state.strokeCharIdx - 1); };
    const skNext = document.getElementById("kc-sk-next");
    if (skNext) skNext.onclick = () => selectStrokeChar(state.strokeCharIdx + 1);
    const skReset = document.getElementById("kc-sk-reset");
    if (skReset) skReset.onclick = () => selectStrokeChar(state.strokeCharIdx);

    const optGhost = document.getElementById("kc-opt-ghost");
    if (optGhost) optGhost.onchange = (e) => { state.strokeGhost = e.target.checked; savePersisted(); render(); };
    const optAuto = document.getElementById("kc-opt-autoplay");
    if (optAuto) optAuto.onchange = (e) => { state.strokeAutoPlay = e.target.checked; savePersisted(); };
    const optSfx = document.getElementById("kc-opt-sfx");
    if (optSfx) optSfx.onchange = (e) => { state.strokeSfx = e.target.checked; savePersisted(); };
    const optBrush = document.getElementById("kc-opt-brush");
    if (optBrush) optBrush.onchange = (e) => { state.strokeBrushSfx = e.target.checked; savePersisted(); };

    // Quiz Tab controls
    const qBack = document.getElementById("kc-quiz-back");
    if (qBack) qBack.onclick = () => { state.tab = "overview"; render(); };

    document.querySelectorAll("[data-quiz-sub]").forEach((btn) => {
      btn.onclick = () => {
        state.quizSub = btn.dataset.quizSub;
        buildQuizQuestions();
        render();
      };
    });
    document.querySelectorAll("[data-quiz-count]").forEach((btn) => {
      btn.onclick = () => {
        state.quizCount = clampMathCount(btn.dataset.quizCount);
        savePersisted();
        buildQuizQuestions();
        render();
      };
    });
    document.querySelectorAll("[data-quiz-zy]").forEach((btn) => {
      btn.onclick = () => {
        state.quizHideZy = btn.dataset.quizZy === "hide";
        render();
      };
    });
    document.querySelectorAll("[data-quiz-pick]").forEach((btn) => {
      btn.onclick = () => {
        const idx = Number(btn.dataset.quizPick);
        const q = state.quizQuestions[state.quizIdx];
        state.quizAnswered = true;
        state.quizPicked = idx;
        if (q.options[idx].correct) {
          state.quizScore++;
          state.chineseQuizStars = (state.chineseQuizStars || 0) + 1;
          savePersisted();
          playChime("ok");
        } else {
          playChime("err");
        }
        render();
      };
    });
    const qNext = document.getElementById("kc-quiz-next");
    if (qNext) {
      qNext.onclick = () => {
        state.quizIdx++;
        state.quizAnswered = false;
        state.quizPicked = null;
        render();
      };
    }
    const qRestart = document.getElementById("kc-quiz-restart");
    if (qRestart) qRestart.onclick = () => { buildQuizQuestions(); render(); };

    const hwClear = document.getElementById("kc-hw-clear");
    if (hwClear) hwClear.onclick = () => initQuizHandwriteCanvas();
    const hwSubmit = document.getElementById("kc-hw-submit");
    if (hwSubmit && hwCanvas) {
      hwSubmit.onclick = () => {
        state.quizHwDataUrl = hwCanvas.toDataURL("image/png");
        state.quizHwRevealed = true;
        render();
      };
    }
    const hwRetry = document.getElementById("kc-hw-retry");
    if (hwRetry) hwRetry.onclick = () => { state.quizHwRevealed = false; render(); };
    const hwOk = document.getElementById("kc-hw-mark-ok");
    if (hwOk) {
      hwOk.onclick = () => {
        state.quizScore++;
        state.chineseQuizStars = (state.chineseQuizStars || 0) + 1;
        savePersisted();
        state.quizIdx++;
        state.quizHwRevealed = false;
        playChime("ok");
        render();
      };
    }
    const hwWrong = document.getElementById("kc-hw-mark-wrong");
    if (hwWrong) {
      hwWrong.onclick = () => {
        state.quizIdx++;
        state.quizHwRevealed = false;
        render();
      };
    }

    // Print Tab controls
    document.querySelectorAll("[data-print-type]").forEach((btn) => {
      btn.onclick = () => { state.printType = btn.dataset.printType; render(); };
    });
    document.querySelectorAll("[data-print-blank]").forEach((btn) => {
      btn.onclick = () => { state.printBlankGrid = btn.dataset.printBlank === "1"; render(); };
    });
    document.querySelectorAll("[data-print-sfull]").forEach((btn) => {
      btn.onclick = () => { state.printStrokeFull = btn.dataset.printSfull === "1"; render(); };
    });
    const printIdmZy = document.getElementById("kc-print-idm-zy");
    if (printIdmZy) printIdmZy.onchange = (e) => { state.printIdiomZy = e.target.checked; render(); };
    const printAns = document.getElementById("kc-print-ans");
    if (printAns) printAns.onchange = (e) => { state.printIncludeAns = e.target.checked; render(); };
    const printAnsOnly = document.getElementById("kc-print-ans-only");
    if (printAnsOnly) printAnsOnly.onchange = (e) => { state.printAnsOnly = e.target.checked; render(); };
    const doPrint = document.getElementById("kc-do-print");
    if (doPrint) doPrint.onclick = () => window.print();

    // Edit Custom Worksheet Tab controls
    document.querySelectorAll("[data-edit-sub]").forEach((btn) => {
      btn.onclick = () => { state.editSub = btn.dataset.editSub; render(); };
    });
    const editTitle = document.getElementById("kc-edit-title");
    if (editTitle) {
      editTitle.oninput = (e) => {
        state.editTitle = e.target.value;
        const h = document.querySelector(".kc-a4-title");
        if (h) h.textContent = state.editTitle || "自編國語練習卷";
      };
    }
    const editInput = document.getElementById("kc-edit-input");
    if (editInput) {
      editInput.oninput = (e) => {
        state.editInput = e.target.value;
        render();
        const el = document.getElementById("kc-edit-input");
        if (el) {
          el.focus();
          el.setSelectionRange(el.value.length, el.value.length);
        }
      };
    }
    const editFill = document.getElementById("kc-edit-fill-lesson");
    if (editFill) {
      editFill.onclick = () => {
        const entries = getActiveCharEntries(false);
        state.editInput = entries.map((e) => (CHAR_DB[e.char].w[0] ? CHAR_DB[e.char].w[0][0] : e.char)).join(" ");
        state.editCellStates = {};
        render();
      };
    }
    const editReset = document.getElementById("kc-edit-clear-states");
    if (editReset) editReset.onclick = () => { state.editCellStates = {}; render(); };

    document.querySelectorAll("[data-grid-sz]").forEach((btn) => {
      btn.onclick = () => { state.editGridSize = btn.dataset.gridSz; render(); };
    });
    document.querySelectorAll("[data-cell-key]").forEach((cell) => {
      cell.onclick = () => {
        const k = cell.dataset.cellKey;
        state.editCellStates[k] = ((state.editCellStates[k] || 0) + 1) % 4;
        render();
      };
    });
    const editPrint = document.getElementById("kc-edit-print");
    if (editPrint) editPrint.onclick = () => window.print();

    const editOnlineStroke = document.getElementById("kc-edit-online-stroke");
    if (editOnlineStroke) {
      editOnlineStroke.onclick = () => {
        const chars = [...new Set([...state.editInput].filter((c) => /[\u4e00-\u9fff]/.test(c)))];
        if (!chars.length) return;
        state.strokeCustomChars = chars;
        state.tab = "stroke";
        selectStrokeChar(0);
      };
    }
    const editSave = document.getElementById("kc-edit-save");
    if (editSave) {
      editSave.onclick = () => {
        state.savedWorksheets.unshift({
          title: state.editTitle || "自編練習卷",
          input: state.editInput,
          sub: state.editSub,
          cellStates: { ...state.editCellStates }
        });
        state.savedWorksheets = state.savedWorksheets.slice(0, 12);
        savePersisted();
        render();
      };
    }
    document.querySelectorAll("[data-load-ws]").forEach((el) => {
      el.onclick = () => {
        const sw = state.savedWorksheets[Number(el.dataset.loadWs)];
        if (!sw) return;
        state.editTitle = sw.title;
        state.editInput = sw.input;
        state.editSub = sw.sub || "vocab";
        state.editCellStates = { ...(sw.cellStates || {}) };
        render();
      };
    });
    document.querySelectorAll("[data-del-ws]").forEach((el) => {
      el.onclick = () => {
        state.savedWorksheets.splice(Number(el.dataset.delWs), 1);
        savePersisted();
        render();
      };
    });
    const editExport = document.getElementById("kc-edit-export-json");
    if (editExport) {
      editExport.onclick = () => {
        const blob = new Blob([JSON.stringify({
          title: state.editTitle,
          input: state.editInput,
          sub: state.editSub,
          cellStates: state.editCellStates
        }, null, 2)], { type: "application/json" });
        const a = document.createElement("a");
        a.href = URL.createObjectURL(blob);
        a.download = `${state.editTitle || "worksheet"}.json`;
        a.click();
      };
    }
    const editImport = document.getElementById("kc-edit-import-json");
    if (editImport) {
      editImport.onchange = (e) => {
        const file = e.target.files[0];
        if (!file) return;
        const reader = new FileReader();
        reader.onload = () => {
          try {
            const d = JSON.parse(reader.result);
            if (d.title) state.editTitle = d.title;
            if (d.input) state.editInput = d.input;
            if (d.sub) state.editSub = d.sub;
            if (d.cellStates) state.editCellStates = d.cellStates;
            render();
          } catch (_) {}
        };
        reader.readAsText(file);
      };
    }

    // Sentence Builder Tab controls
    const sentTitle = document.getElementById("kc-sent-title");
    if (sentTitle) {
      sentTitle.oninput = (e) => {
        state.sentTitle = e.target.value;
        const h = document.querySelector(".kc-a4-title");
        if (h) h.textContent = state.sentTitle;
      };
    }
    const sentPhrase = document.getElementById("kc-sent-phrase");
    if (sentPhrase) {
      sentPhrase.oninput = (e) => {
        state.sentPhraseInput = e.target.value;
        render();
        const el = document.getElementById("kc-sent-phrase");
        if (el) { el.focus(); el.setSelectionRange(el.value.length, el.value.length); }
      };
    }
    const sentMake = document.getElementById("kc-sent-make");
    if (sentMake) {
      sentMake.oninput = (e) => {
        state.sentMakeInput = e.target.value;
        render();
        const el = document.getElementById("kc-sent-make");
        if (el) { el.focus(); el.setSelectionRange(el.value.length, el.value.length); }
      };
    }
    const sentZy = document.getElementById("kc-sent-zy");
    if (sentZy) sentZy.onchange = (e) => { state.sentShowZy = e.target.checked; render(); };
    const sentPrint = document.getElementById("kc-sent-print");
    if (sentPrint) sentPrint.onclick = () => window.print();
    const sentLow = document.getElementById("kc-sent-preset-low");
    if (sentLow) {
      sentLow.onclick = () => {
        state.sentPhraseInput = "（白白胖胖）的（小雲朵）\n（開開心心）地（唱著歌）\n（又香又甜）的（水果）";
        state.sentMakeInput = "一起……\n只要……就……";
        render();
      };
    }
    const sentHigh = document.getElementById("kc-sent-preset-high");
    if (sentHigh) {
      sentHigh.onclick = () => {
        state.sentPhraseInput = "（引人入勝）的（冒險故事）\n（精益求精）地（打磨作品）";
        state.sentMakeInput = "不但……而且……\n即使……依然……\n自從（學會時間管理），我就（能更從容地完成功課）。";
        render();
      };
    }

    // Dictation Tab (生字練習・看注音寫國字) controls
    document.querySelectorAll("[data-jump-dictation]").forEach((btn) => {
      btn.onclick = () => {
        const target = btn.dataset.jumpDictation;
        const entries = getActiveCharEntries(true);
        const found = entries.findIndex((e) => e.char === target);
        if (found >= 0 && entries[found].isRead) state.dictIncludeRead = true;
        const list = getActiveCharEntries(state.dictIncludeRead);
        const idx = list.findIndex((e) => e.char === target);
        state.tab = "dictation";
        state.dictIdx = idx >= 0 ? idx : 0;
        state.dictRevealed = false;
        savePersisted();
        render();
      };
    });
    const dictBack = document.getElementById("kc-dict-back");
    if (dictBack) dictBack.onclick = () => { state.tab = "overview"; render(); };
    const dictChkRead = document.getElementById("kc-dict-chk-read");
    if (dictChkRead) {
      dictChkRead.onchange = (e) => {
        state.dictIncludeRead = e.target.checked;
        state.dictIdx = 0;
        state.dictRevealed = false;
        render();
      };
    }
    const dictChkHint = document.getElementById("kc-dict-chk-hint");
    if (dictChkHint) {
      dictChkHint.onchange = (e) => {
        state.dictShowWordHint = e.target.checked;
        render();
      };
    }
    document.querySelectorAll("[data-dict-idx]").forEach((btn) => {
      btn.onclick = () => {
        state.dictIdx = Number(btn.dataset.dictIdx);
        state.dictRevealed = false;
        render();
      };
    });
    const dictPrev = document.getElementById("kc-dict-prev");
    if (dictPrev) {
      dictPrev.onclick = () => {
        if (state.dictIdx > 0) {
          state.dictIdx--;
          state.dictRevealed = false;
          render();
        }
      };
    }
    const dictNext = document.getElementById("kc-dict-next");
    if (dictNext) {
      dictNext.onclick = () => {
        const list = getActiveCharEntries(state.dictIncludeRead);
        if (state.dictIdx < list.length - 1) {
          state.dictIdx++;
          state.dictRevealed = false;
          render();
        }
      };
    }
    const dictClear = document.getElementById("kc-dict-clear");
    if (dictClear) dictClear.onclick = () => initDictationCanvas();
    const dictSubmit = document.getElementById("kc-dict-submit");
    if (dictSubmit) {
      dictSubmit.onclick = () => {
        const c = document.getElementById("kc-dict-canvas");
        state.dictDataUrl = c ? c.toDataURL("image/png") : "";
        state.dictRevealed = true;
        render();
      };
    }
    const dictRetry = document.getElementById("kc-dict-retry");
    if (dictRetry) dictRetry.onclick = () => { state.dictRevealed = false; render(); };
    const dictOk = document.getElementById("kc-dict-mark-ok");
    if (dictOk) {
      dictOk.onclick = () => {
        const list = getActiveCharEntries(state.dictIncludeRead);
        const cur = list[state.dictIdx];
        if (cur) {
          state.dictPassed[cur.char] = true;
          state.strokeStars[cur.char] = Math.min(3, (state.strokeStars[cur.char] || 0) + 1);
          savePersisted();
        }
        playChime("win");
        if (state.dictIdx < list.length - 1) {
          state.dictIdx++;
        }
        state.dictRevealed = false;
        render();
      };
    }

    // Math Subject Controls
    document.querySelectorAll("[data-math-pub]").forEach((btn) => {
      btn.onclick = () => {
        state.mathPub = btn.dataset.mathPub;
        const first = getMathGradeUnits()[0];
        state.mathUnits = first ? [first.id] : [];
        state.mathCurrentQ = null;
        state.mathQuizQs = [];
        state.mathWsQs = [];
        savePersisted();
        render();
      };
    });
    document.querySelectorAll("[data-math-grade]").forEach((btn) => {
      btn.onclick = () => {
        state.mathGrade = btn.dataset.mathGrade;
        const first = getMathGradeUnits()[0];
        state.mathUnits = first ? [first.id] : [];
        state.mathCurrentQ = null;
        state.mathQuizQs = [];
        state.mathWsQs = [];
        savePersisted();
        render();
      };
    });
    document.querySelectorAll("[data-math-unit]").forEach((btn) => {
      btn.onclick = () => {
        const uid = btn.dataset.mathUnit;
        if (state.mathUnits.includes(uid)) {
          if (state.mathUnits.length > 1) {
            state.mathUnits = state.mathUnits.filter((x) => x !== uid);
          }
        } else {
          state.mathUnits = [...state.mathUnits, uid];
        }
        state.mathCurrentQ = null;
        state.mathQuizQs = [];
        state.mathWsQs = [];
        savePersisted();
        render();
      };
    });
    const mAll = document.getElementById("kc-math-all");
    if (mAll) {
      mAll.onclick = () => {
        state.mathUnits = getMathGradeUnits().map((u) => u.id);
        state.mathCurrentQ = null;
        state.mathQuizQs = [];
        state.mathWsQs = [];
        savePersisted();
        render();
      };
    }
    const mClear = document.getElementById("kc-math-clear");
    if (mClear) {
      mClear.onclick = () => {
        const first = getMathGradeUnits()[0];
        state.mathUnits = first ? [first.id] : [];
        state.mathCurrentQ = null;
        state.mathQuizQs = [];
        state.mathWsQs = [];
        savePersisted();
        render();
      };
    }
    const mDone = document.getElementById("kc-math-done");
    if (mDone) mDone.onclick = () => { state.mathPanelOpen = false; render(); };
    const mToggle = document.getElementById("kc-math-toggle-panel");
    if (mToggle) mToggle.onclick = () => { state.mathPanelOpen = true; render(); };

    document.querySelectorAll("[data-math-tab]").forEach((btn) => {
      btn.onclick = () => {
        state.mathTab = btn.dataset.mathTab;
        if (state.mathTab === "practice" && !state.mathCurrentQ) ensureMathPracticeProblem();
        if (state.mathTab === "quiz" && !state.mathQuizQs.length) buildMathQuiz();
        if (state.mathTab === "print" && !state.mathWsQs.length) buildMathWorksheet();
        savePersisted();
        render();
      };
    });

    document.querySelectorAll("[data-math-jump-unit]").forEach((btn) => {
      btn.onclick = () => {
        state.mathUnits = [btn.dataset.mathJumpUnit];
        state.mathTab = "practice";
        state.mathCurrentQ = null;
        ensureMathPracticeProblem();
        savePersisted();
        render();
      };
    });

    document.querySelectorAll("[data-math-pick]").forEach((btn) => {
      btn.onclick = () => {
        const idx = Number(btn.dataset.mathPick);
        const q = state.mathCurrentQ;
        if (!q || state.mathAnswered) return;
        state.mathAnswered = true;
        state.mathPicked = idx;
        if (String(q.choices[idx]) === String(q.answer)) {
          state.mathStars = (state.mathStars || 0) + 1;
          savePersisted();
          playChime("win");
        } else {
          playChime("err");
        }
        render();
      };
    });
    const mNext = document.getElementById("kc-math-next");
    if (mNext) {
      mNext.onclick = () => {
        state.mathCurrentQ = generateUnitProblem(getSelectedMathUnits());
        state.mathAnswered = false;
        state.mathPicked = null;
        state.mathScratchDataUrl = "";
        render();
      };
    }

    document.querySelectorAll("[data-scratch-color]").forEach((btn) => {
      btn.onclick = () => {
        state.mathScratchColor = btn.dataset.scratchColor;
        document.querySelectorAll("[data-scratch-color]").forEach((b) => {
          b.style.border = b.dataset.scratchColor === state.mathScratchColor ? "3px solid #eddf4a" : "2px solid #fff";
        });
      };
    });
    const mScratchClear = document.getElementById("kc-math-scratch-clear");
    if (mScratchClear) {
      mScratchClear.onclick = () => {
        state.mathScratchDataUrl = "";
        initMathScratchCanvas();
      };
    }

    document.querySelectorAll("[data-math-quiz-pick]").forEach((btn) => {
      btn.onclick = () => {
        const idx = Number(btn.dataset.mathQuizPick);
        const q = state.mathQuizQs[state.mathQuizIdx];
        if (!q || state.mathQuizAnswered) return;
        state.mathQuizAnswered = true;
        state.mathQuizPicked = idx;
        if (String(q.choices[idx]) === String(q.answer)) {
          state.mathQuizScore++;
          state.mathStars = (state.mathStars || 0) + 1;
          savePersisted();
          playChime("ok");
        } else {
          playChime("err");
        }
        render();
      };
    });
    const mqNext = document.getElementById("kc-math-quiz-next");
    if (mqNext) {
      mqNext.onclick = () => {
        state.mathQuizIdx++;
        state.mathQuizAnswered = false;
        state.mathQuizPicked = null;
        if (state.mathQuizIdx >= state.mathQuizQs.length) {
          const pct = state.mathQuizScore / state.mathQuizQs.length;
          const reward = pct === 1 ? 3 : pct >= 0.75 ? 2 : 1;
          state.mathStars = (state.mathStars || 0) + reward;
          savePersisted();
          playChime("win");
        }
        render();
      };
    }
    const mqRestart = document.getElementById("kc-math-quiz-restart");
    if (mqRestart) mqRestart.onclick = () => { buildMathQuiz(); render(); };

    document.querySelectorAll("[data-math-count-quiz]").forEach((btn) => {
      btn.onclick = () => {
        state.mathQuizCount = clampMathCount(btn.dataset.mathCountQuiz);
        savePersisted();
        buildMathQuiz();
        render();
      };
    });
    document.querySelectorAll("[data-math-count-ws]").forEach((btn) => {
      btn.onclick = () => {
        state.mathWsCount = clampMathCount(btn.dataset.mathCountWs);
        savePersisted();
        buildMathWorksheet();
        render();
      };
    });

    const mWsRegen = document.getElementById("kc-math-ws-regen");
    if (mWsRegen) mWsRegen.onclick = () => { buildMathWorksheet(); render(); };
    const mWsAns = document.getElementById("kc-math-ws-ans");
    if (mWsAns) mWsAns.onchange = (e) => { state.mathWsIncludeAns = e.target.checked; render(); };
    const mWsAnsOnly = document.getElementById("kc-math-ws-ans-only");
    if (mWsAnsOnly) mWsAnsOnly.onchange = (e) => { state.mathWsAnsOnly = e.target.checked; render(); };
    const mWsPrint = document.getElementById("kc-math-ws-print");
    if (mWsPrint) mWsPrint.onclick = () => window.print();

    // Monster Gacha & Collection events
    const openMonsters = document.getElementById("kc-open-monsters");
    if (openMonsters) {
      openMonsters.onclick = () => {
        stopStrokeAnim();
        state.subject = "monsters";
        savePersisted();
        render();
      };
    }
    const drawBtn = document.getElementById("kc-monster-draw");
    if (drawBtn) drawBtn.onclick = () => performMonsterDraw();
    const drawAgainBtn = document.getElementById("kc-monster-draw-again");
    if (drawAgainBtn) drawAgainBtn.onclick = () => performMonsterDraw();
    document.querySelectorAll("[data-monster-filter]").forEach((btn) => {
      btn.onclick = () => {
        state.monsterFilter = btn.dataset.monsterFilter;
        render();
      };
    });
    document.querySelectorAll("[data-monster-inspect]").forEach((el) => {
      el.onclick = () => {
        state.monsterInspectId = Number(el.dataset.monsterInspect);
        render();
      };
    });
    document.querySelectorAll("[data-set-buddy]").forEach((btn) => {
      btn.onclick = () => {
        state.buddyMonsterId = Number(btn.dataset.setBuddy);
        savePersisted();
        playChime("ok");
        render();
      };
    });
    const mClose = document.getElementById("kc-monster-modal-close");
    if (mClose) {
      mClose.onclick = () => {
        state.monsterReveal = null;
        state.monsterInspectId = null;
        render();
      };
    }
    const mBg = document.getElementById("kc-monster-modal-bg");
    if (mBg) {
      mBg.onclick = (e) => {
        if (e.target === mBg) {
          state.monsterReveal = null;
          state.monsterInspectId = null;
          render();
        }
      };
    }

    // User Switcher Modal events
    const openUserBtn = document.getElementById("kc-open-user-modal");
    if (openUserBtn) {
      openUserBtn.onclick = () => {
        state.userModalOpen = true;
        render();
      };
    }
    const closeUserBtn = document.getElementById("kc-user-modal-close");
    if (closeUserBtn) {
      closeUserBtn.onclick = () => {
        state.userModalOpen = false;
        render();
      };
    }
    const userBg = document.getElementById("kc-user-modal-bg");
    if (userBg) {
      userBg.onclick = (e) => {
        if (e.target === userBg) {
          state.userModalOpen = false;
          render();
        }
      };
    }
    document.querySelectorAll("[data-switch-user]").forEach((btn) => {
      btn.onclick = () => {
        const id = btn.dataset.switchUser;
        if (id === profiles.activeId) {
          state.userModalOpen = false;
          render();
        } else {
          switchProfile(id);
        }
      };
    });
    document.querySelectorAll("[data-delete-user]").forEach((btn) => {
      btn.onclick = () => {
        if (profiles.list.length <= 1) return;
        const id = btn.dataset.deleteUser;
        const target = profiles.list.find((u) => u.id === id);
        if (!target) return;
        if (!window.confirm(`確定要刪除使用者「${target.name}」與他的練習紀錄嗎？`)) return;
        profiles.list = profiles.list.filter((u) => u.id !== id);
        try { localStorage.removeItem(getProfileStorageKey(id)); } catch (_) {}
        if (profiles.activeId === id) {
          profiles.activeId = profiles.list[0].id;
          saveProfiles();
          switchProfile(profiles.activeId);
        } else {
          saveProfiles();
          render();
        }
      };
    });
    document.querySelectorAll("[data-pick-avatar]").forEach((btn) => {
      btn.onclick = () => {
        state.newUserAvatar = btn.dataset.pickAvatar;
        render();
      };
    });
    const renameForm = document.getElementById("kc-rename-user-form");
    if (renameForm) {
      renameForm.onsubmit = (e) => {
        e.preventDefault();
        const inp = document.getElementById("kc-rename-user-input");
        const val = inp ? inp.value.trim().slice(0, 12) : "";
        if (!val) return;
        const act = getActiveProfile();
        act.name = val;
        saveProfiles();
        playChime("ok");
        render();
      };
    }
    const addForm = document.getElementById("kc-add-user-form");
    if (addForm) {
      addForm.onsubmit = (e) => {
        e.preventDefault();
        const inp = document.getElementById("kc-add-user-input");
        const val = inp ? inp.value.trim().slice(0, 12) : "";
        if (!val) return;
        const newId = "u_" + Date.now();
        profiles.list.push({ id: newId, name: val, avatar: state.newUserAvatar || "🐱" });
        saveProfiles();
        playChime("ok");
        switchProfile(newId);
      };
    }
  }

  // Boot
  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", render);
  } else {
    render();
  }
})();
