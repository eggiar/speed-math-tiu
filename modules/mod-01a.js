import { renderCoachCard } from "../coach.js";

const FAMILY_EIGHTHS = [
  { num: 1, den: 8, label: "1/8", pct: "12,5%", dec: "0,125", note: "Kunci Emas! Didapat dari 25% ÷ 2. Wajib refleks di kepala." },
  { num: 2, den: 8, label: "1/4", pct: "25%", dec: "0,25", note: "Sama dengan 2/8. Seperempat bagian — 50% dibagi dua." },
  { num: 3, den: 8, label: "3/8", pct: "37,5%", dec: "0,375", note: "Langganan TIU! 3 × 12,5% = 37,5% (atau 25% + 12,5%)." },
  { num: 4, den: 8, label: "1/2", pct: "50%", dec: "0,5", note: "Setengah utuh (4/8). Patokan paling gampang buat cek kewajaran jawaban." },
  { num: 5, den: 8, label: "5/8", pct: "62,5%", dec: "0,625", note: "Sering muncul di soal efisiensi & TIU! 50% + 12,5% = 62,5%." },
  { num: 6, den: 8, label: "3/4", pct: "75%", dec: "0,75", note: "Sama dengan 6/8. Tiga perempat bagian — 100% dikurang 25%." },
  { num: 7, den: 8, label: "7/8", pct: "87,5%", dec: "0,875", note: "Trik cepat: jangan kali 7! Anggap saja 100% − 12,5% = 87,5%." },
  { num: 8, den: 8, label: "1", pct: "100%", dec: "1,0", note: "Satu utuh penuh." },
];

const FAMILY_SIXTHS = [
  { num: 1, den: 6, label: "1/6", pct: "16,67%", dec: "0,1667", note: "Separuh dari 1/3 (33,33% ÷ 2). Koma panjangnya cuma penyamaran!" },
  { num: 2, den: 6, label: "1/3", pct: "33,33%", dec: "0,3333", note: "100% dibagi 3 rata. Sering dipakai di soal bagian & perbandingan." },
  { num: 3, den: 6, label: "1/2", pct: "50%", dec: "0,5", note: "3/6 sama persis dengan 1/2 — setengah bagian." },
  { num: 4, den: 6, label: "2/3", pct: "66,67%", dec: "0,6667", note: "Dua potong dari 3 bagian sama rata (2 × 33,33%)." },
  { num: 5, den: 6, label: "5/6", pct: "83,33%", dec: "0,8333", note: "Trik cepat: 100% − 16,67% = 83,33%." },
  { num: 6, den: 6, label: "1", pct: "100%", dec: "1,0", note: "Satu utuh penuh." },
];

const SIM_FRACTIONS = [
  { id: "1/8", num: 1, den: 8, pct: "12,5%", group: "eighths", anchor: "25% ÷ 2 = 12,5% → 1/8" },
  { id: "3/8", num: 3, den: 8, pct: "37,5%", group: "eighths", anchor: "25% + 12,5% = 2/8 + 1/8 = 3/8" },
  { id: "5/8", num: 5, den: 8, pct: "62,5%", group: "eighths", anchor: "50% + 12,5% = 4/8 + 1/8 = 5/8" },
  { id: "7/8", num: 7, den: 8, pct: "87,5%", group: "eighths", anchor: "100% − 12,5% = 8/8 − 1/8 = 7/8" },
  { id: "1/3", num: 1, den: 3, pct: "33,33%", group: "sixths", anchor: "100% ÷ 3 = 33,33% → 1/3" },
  { id: "2/3", num: 2, den: 3, pct: "66,67%", group: "sixths", anchor: "2 × 33,33% = 66,67% → 2/3" },
  { id: "1/6", num: 1, den: 6, pct: "16,67%", group: "sixths", anchor: "33,33% ÷ 2 = 16,67% → 1/6" },
  { id: "5/6", num: 5, den: 6, pct: "83,33%", group: "sixths", anchor: "100% − 16,67% = 6/6 − 1/6 = 5/6" },
];

// Preset TIDAK memakai 16,67% x 180 agar Soal Uji #3 tetap segar!
const SIM_PRESETS = [
  { label: "TIU: 37,5% × 48", fracId: "3/8", k: 6, unit: "", context: "Contoh klasik TIU — beres 3 detik tanpa bersusun." },
  { label: "Fisika: Efisiensi 62,5% × 800 J", fracId: "5/8", k: 100, unit: " J", context: "Energi berguna mesin kalor dari energi masuk 800 J." },
  { label: "TIU: 87,5% × 64", fracId: "7/8", k: 8, unit: "", context: "Sekali bagi 64 ÷ 8, lalu ambil 7 kotak (atau 64 − 8)." },
  { label: "Fisika: 33,33% × 270 N", fracId: "1/3", k: 90, unit: " N", context: "Sepertiga gaya total 270 N bekerja pada benda." },
];

// Soal Mastery Gate (Tab 4) — tidak boleh muncul persis di generator Drilling Tab 3
const FORBIDDEN_ARENA_KEYS = new Set(["1/8:64", "5/8:72", "1/6:180"]);

const PHYSICS_TEMPLATES = [
  (f, total) => ({
    prompt: `Mesin kalor menerima energi ${total} J, efisiensi ${f.pct}. Energi bergunanya (J)?`,
    unit: "J",
    tag: "Mini Fisika · Efisiensi",
  }),
  (f, total) => ({
    prompt: `Sebuah mobil punya energi ${total} kJ; ${f.pct} hilang jadi panas. Energi hilang (kJ)?`,
    unit: "kJ",
    tag: "Mini Fisika · Energi",
  }),
  (f, total) => ({
    prompt: `Gaya total ${total} N; sebesar ${f.pct} bekerja mendatar. Besar gaya mendatar (N)?`,
    unit: "N",
    tag: "Mini Fisika · Gaya",
  }),
  (f, total) => ({
    prompt: `Baterai lab fisika menyimpan ${total} Wh; ${f.pct} sudah terpakai. Daya terpakai (Wh)?`,
    unit: "Wh",
    tag: "Mini Fisika · Daya",
  }),
];

const DRILL_QUESTIONS = [
  {
    id: 1,
    tag: "TIU Numerik · Dasar",
    prompt: "Hitung cepat: 12,5% × 64 = ?",
    expectedFrac: "1/8",
    expectedNum: 8,
    unitLabel: "",
    fracHint: "Cek lagi Tangga Bagi Dua (Tab 1): 25% itu 1/4, kalau dibagi 2 lagi jadi 12,5% = ...?",
    numHint: "Pecahanmu sudah tepat! Sekarang pakai aturan: BAGI DULU (64 ÷ 8), baru kali pembilangnya.",
    solutionText: "12,5% = 1/8 → 64 ÷ 8 = 8.",
  },
  {
    id: 2,
    tag: "TIU Numerik · Menengah",
    prompt: "Hitung cepat: 62,5% × 72 = ?",
    expectedFrac: "5/8",
    expectedNum: 45,
    unitLabel: "",
    fracHint: "62,5% itu 50% + 12,5%. Kalau 12,5% = 1/8, berarti 62,5% = berapa per 8?",
    numHint: "Pecahanmu sudah tepat! BAGI DULU: 72 ÷ 8 dapat berapa, lalu kali 5.",
    solutionText: "62,5% = 5/8 → (72 ÷ 8) × 5 = 9 × 5 = 45.",
  },
  {
    id: 3,
    tag: "Mini Fisika · Energi",
    prompt: "Sebuah mobil melaju dengan energi awal 180 kJ. Sebanyak 16,67% energinya hilang jadi panas gesekan. Berapa kJ energi yang hilang?",
    expectedFrac: "1/6",
    expectedNum: 30,
    unitLabel: "kJ",
    fracHint: "Cek Tangga Bagi Tiga: 16,67% itu separuh dari 33,33% (1/3). Pecahan berapa itu?",
    numHint: "Pecahanmu sudah tepat! Bagi dulu 180 dengan penyebutnya, baru kali pembilangnya.",
    solutionText: "16,67% = 1/6 → 180 ÷ 6 = 30 kJ.",
  },
];

const CALC_PACE_SEC = 12;
const RECOG_PACE_SEC = 8;
const ARENA_MAX_REQUEUES = 6;

function normalizeFrac(str) {
  return String(str || "").trim().replace(/\s+/g, "").replace(/\\/g, "/");
}

function normalizeNumber(str) {
  const cleaned = String(str || "")
    .trim()
    .toLowerCase()
    .replace(/kj|wh|j|n|%/g, "")
    .replace(/\s+/g, "")
    .replace(/,/g, ".");
  if (!cleaned) return NaN;
  const val = Number(cleaned);
  return Number.isFinite(val) ? val : NaN;
}

function formatTime(ms) {
  const totalSec = Math.floor(ms / 1000);
  const min = String(Math.floor(totalSec / 60)).padStart(2, "0");
  const sec = String(totalSec % 60).padStart(2, "0");
  const tenths = Math.floor((ms % 1000) / 100);
  return `${min}:${sec}.${tenths}`;
}

function pickRandom(arr) {
  return arr[Math.floor(Math.random() * arr.length)];
}

function shuffle(arr) {
  const copy = [...arr];
  for (let i = copy.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [copy[i], copy[j]] = [copy[j], copy[i]];
  }
  return copy;
}

function getPoolByScope(scope) {
  if (scope === "eighths") return SIM_FRACTIONS.filter((f) => f.group === "eighths");
  if (scope === "sixths") return SIM_FRACTIONS.filter((f) => f.group === "sixths");
  return SIM_FRACTIONS;
}

function createRecogItem(scope, forcedFracId = null, lastFracId = null, isRequeue = false) {
  const pool = getPoolByScope(scope);
  let frac = forcedFracId
    ? SIM_FRACTIONS.find((f) => f.id === forcedFracId) || pickRandom(pool)
    : pickRandom(pool);

  let guard = 0;
  while (!forcedFracId && frac.id === lastFracId && pool.length > 1 && guard < 15) {
    frac = pickRandom(pool);
    guard += 1;
  }

  // Ambil 3 pengecoh unik dari keluarga yang sama dulu biar melatih mata, lalu sisanya
  const sameGroup = SIM_FRACTIONS.filter((f) => f.group === frac.group && f.id !== frac.id);
  const otherGroup = SIM_FRACTIONS.filter((f) => f.group !== frac.group && f.id !== frac.id);
  const distractors = [...shuffle(sameGroup).slice(0, 2), ...shuffle(otherGroup).slice(0, 1)];
  const choices = shuffle([frac.id, ...distractors.map((d) => d.id)]);

  return {
    mode: "recognize",
    key: frac.id,
    frac,
    choices,
    isRequeue,
    tag: frac.group === "eighths" ? "Tebak Ekor ,5% (Keluarga 1/8)" : "Tebak Ekor ,33% / ,67% (1/3 & 1/6)",
  };
}

function createCalcItem(scope, forcedFracId = null, lastKey = null, isRequeue = false) {
  const pool = getPoolByScope(scope);
  let frac = forcedFracId
    ? SIM_FRACTIONS.find((f) => f.id === forcedFracId) || pickRandom(pool)
    : pickRandom(pool);

  const kChoices = [2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12, 15, 20, 25];
  let k = pickRandom(kChoices);
  let key = `${frac.id}:${frac.den * k}`;
  let guard = 0;

  while ((FORBIDDEN_ARENA_KEYS.has(key) || key === lastKey) && guard < 25) {
    if (!forcedFracId) frac = pickRandom(pool);
    k = pickRandom(kChoices);
    key = `${frac.id}:${frac.den * k}`;
    guard += 1;
  }

  const total = frac.den * k;
  const answer = frac.num * k;
  const wantStory = scope === "mixed" && Math.random() < 0.35;

  if (wantStory) {
    const storyTotal = k <= 5 ? total * 10 : total;
    const storyAnswer = k <= 5 ? answer * 10 : answer;
    const storyKey = `${frac.id}:${storyTotal}`;
    if (!FORBIDDEN_ARENA_KEYS.has(storyKey)) {
      const tpl = pickRandom(PHYSICS_TEMPLATES)(frac, storyTotal);
      return {
        mode: "calc",
        key: storyKey,
        frac,
        total: storyTotal,
        k: storyTotal / frac.den,
        answer: storyAnswer,
        prompt: tpl.prompt,
        isStory: true,
        tag: tpl.tag,
        unit: tpl.unit,
        isRequeue,
      };
    }
  }

  return {
    mode: "calc",
    key,
    frac,
    total,
    k,
    answer,
    prompt: `${frac.pct} × ${total} = ?`,
    isStory: false,
    tag: frac.group === "eighths" ? "TIU · Keluarga 1/8" : "TIU · Keluarga 1/3 & 1/6",
    unit: "",
    isRequeue,
  };
}

export const mod01a = {
  id: "mod-01a",
  shortLabel: "1A",
  kicker: "Modul #1A · Matematika Penunjang",
  title: "Senjata Hitung Cepat CAT & Fisika",
  subtitle: "Konversi Persen ↔ Pecahan Istimewa — visual, simulasi, drilling hyperfocus, dan uji CAT.",

  mount({
    tabsContainer,
    rootContainer,
    saveDrillResult,
    copyText,
    showToast,
    setHyperfocus,
    playSfx,
    registerVisibilityHook,
  }) {
    let activeTab = "visual";
    let selectedEighth = 3;
    let selectedSixth = 1;

    // Simulator state
    let simFracId = "3/8";
    let simK = 6;
    let simUnit = "";
    let simContext = SIM_PRESETS[0].context;
    let simStep = 0;
    let simTimer = null;

    // Arena Drilling (Tab 3) state — default Mode 1: Tebak Pecahan (Keluarga 1/8, 8 soal)
    let arenaMode = "recognize"; // recognize | calc
    let arenaPhase = "setup"; // setup | active | summary
    let arenaLength = 8;
    let arenaScope = "eighths"; // eighths | sixths | mixed
    let arenaAutoFocusMode = true;
    let arenaQueue = [];
    let arenaCurrent = null;
    let arenaLastKey = null;
    let arenaStreak = 0;
    let arenaMaxStreak = 0;
    let arenaRequeuedCount = 0;
    let arenaRecords = [];
    let arenaHintUsed = false;
    let arenaFeedback = null; // { ok, text, chosenChoice?, elapsedSec }
    let arenaQStartedAt = 0;
    let arenaQPausedAccumMs = 0;
    let arenaPauseStartedAt = null;
    let arenaPaceInterval = null;
    let arenaAutoNextTimer = null;
    let arenaNudgeText = "";
    let arenaSaveState = null;

    // Mastery Gate CAT (Tab 4) state
    let drillPhase = "gate"; // gate | running | finished
    let drillAttempts = 0;
    let drillElapsedMs = 0;
    let drillStartedAt = 0;
    let drillInterval = null;
    let drillInputs = DRILL_QUESTIONS.map(() => ({ frac: "", num: "" }));
    let drillEval = null;
    let drillSaveState = null;

    const TABS = [
      { id: "visual", num: "1", label: "Peta & Visual" },
      { id: "sim", num: "2", label: "Simulator" },
      { id: "arena", num: "3", label: "⚡ Arena Drilling" },
      { id: "drill", num: "4", label: "🏆 Uji Cepat CAT" },
    ];

    function stopSimAuto() {
      if (simTimer) {
        clearInterval(simTimer);
        simTimer = null;
      }
    }

    function stopDrillTimer() {
      if (drillInterval) {
        clearInterval(drillInterval);
        drillInterval = null;
      }
    }

    function stopArenaTimers() {
      if (arenaPaceInterval) {
        clearInterval(arenaPaceInterval);
        arenaPaceInterval = null;
      }
      if (arenaAutoNextTimer) {
        clearTimeout(arenaAutoNextTimer);
        arenaAutoNextTimer = null;
      }
    }

    function getPaceTarget() {
      return arenaMode === "recognize" ? RECOG_PACE_SEC : CALC_PACE_SEC;
    }

    function getArenaQElapsedMs() {
      if (!arenaQStartedAt) return 0;
      const pauseExtra = arenaPauseStartedAt ? Date.now() - arenaPauseStartedAt : 0;
      return Math.max(0, Date.now() - arenaQStartedAt - arenaQPausedAccumMs - pauseExtra);
    }

    // Keyboard handler khusus Mode 1: tombol 1-4 langsung jawab, Enter lanjut saat feedback salah
    function handleGlobalKeydown(e) {
      if (activeTab !== "arena" || arenaPhase !== "active" || arenaMode !== "recognize") return;
      const tag = (document.activeElement?.tagName || "").toLowerCase();
      if (tag === "input" || tag === "textarea" || tag === "select") return;

      if (arenaFeedback) {
        if (!arenaFeedback.ok && e.key === "Enter") {
          e.preventDefault();
          loadNextArenaQuestion();
        }
        return;
      }

      if (["1", "2", "3", "4"].includes(e.key) && arenaCurrent?.choices) {
        const idx = Number(e.key) - 1;
        const chosen = arenaCurrent.choices[idx];
        if (chosen) {
          e.preventDefault();
          submitRecogChoice(chosen);
        }
      }
    }
    document.addEventListener("keydown", handleGlobalKeydown);

    registerVisibilityHook(({ state, awayMs }) => {
      if (activeTab !== "arena" || arenaPhase !== "active" || arenaFeedback) return;
      if (state === "hidden") {
        arenaPauseStartedAt = Date.now();
      } else if (state === "visible") {
        if (arenaPauseStartedAt) {
          arenaQPausedAccumMs += Date.now() - arenaPauseStartedAt;
          arenaPauseStartedAt = null;
        }
        if (awayMs >= 3000) {
          arenaNudgeText =
            "Eh, barusan mampir ke tab sebelah ya? 😉 Timer saya jeda biar adil — kunci fokus lagi, streak-mu masih nunggu!";
          renderBody();
        }
      }
    });

    function switchTab(tabId) {
      stopSimAuto();
      stopArenaTimers();
      activeTab = tabId;
      renderTabs();
      renderBody();
      window.scrollTo({ top: 0, behavior: "smooth" });
    }

    function renderTabs() {
      tabsContainer.replaceChildren();
      for (const tab of TABS) {
        const btn = document.createElement("button");
        btn.type = "button";
        btn.className = "tab-btn" + (activeTab === tab.id ? " active" : "");
        btn.innerHTML = `<span class="tab-num">${tab.num}</span><span>${tab.label}</span>`;
        btn.addEventListener("click", () => switchTab(tab.id));
        tabsContainer.appendChild(btn);
      }
    }

    /* ==================== TAB 1: VISUAL ==================== */
    function renderVisualTab() {
      const wrap = document.createElement("div");
      wrap.className = "stack";

      const intro = document.createElement("div");
      intro.className = "card card-tint";
      intro.innerHTML = `
        <h2 class="card-title">🎯 Kenapa Kita Mulai Dari Sini?</h2>
        <p class="card-desc">
          Di tes CAT CPNS, jatah waktumu cuma sekitar <strong>50 detik per soal</strong>.
          Menghitung <strong>37,5% × 48</strong> pakai perkalian bersusun itu terlalu memakan waktu untuk tes CAT — ubah dulu ke pecahan istimewa supaya beres dalam hitungan detik.
        </p>
        <p class="card-desc" style="margin-top:8px;">
          Jangan dihafal mati! Cukup kenali <strong>Trik 2 Ekor</strong> di bawah ini, lalu klik kotak visualnya biar langsung nempel.
        </p>
      `;
      wrap.appendChild(intro);

      // TRIK 2 EKOR
      const trick = document.createElement("div");
      trick.className = "card";
      trick.innerHTML = `
        <h2 class="card-title">🔑 Trik 2 Ekor — Cara Tercepat Mengenali Pecahan</h2>
        <p class="card-desc">Lihat saja <strong>angka di belakang koma</strong>. Cuma ada dua keluarga besar:</p>
        <div class="trick-grid">
          <div class="trick-box eighths">
            <div class="trick-head" style="color:var(--primary);">Ekor <strong>,5%</strong> → PASTI per 8 (ganjil)</div>
            <ul class="trick-list">
              <li><strong>12,5%</strong> = <strong>1/8</strong> <span style="color:var(--muted)">(25% ÷ 2)</span></li>
              <li><strong>37,5%</strong> = <strong>3/8</strong> <span style="color:var(--muted)">(25% + 12,5%)</span></li>
              <li><strong>62,5%</strong> = <strong>5/8</strong> <span style="color:var(--muted)">(50% + 12,5%)</span></li>
              <li><strong>87,5%</strong> = <strong>7/8</strong> <span style="color:var(--muted)">(100% − 12,5%)</span></li>
            </ul>
          </div>
          <div class="trick-box sixths">
            <div class="trick-head" style="color:var(--teal);">Ekor <strong>,33% / ,67%</strong> → PASTI per 3 atau 6</div>
            <ul class="trick-list">
              <li><strong>16,67%</strong> = <strong>1/6</strong> <span style="color:var(--muted)">(separuh 1/3)</span></li>
              <li><strong>33,33%</strong> = <strong>1/3</strong> <span style="color:var(--muted)">(100% ÷ 3)</span></li>
              <li><strong>66,67%</strong> = <strong>2/3</strong> <span style="color:var(--muted)">(2 × 33,33%)</span></li>
              <li><strong>83,33%</strong> = <strong>5/6</strong> <span style="color:var(--muted)">(100% − 16,67%)</span></li>
            </ul>
          </div>
        </div>
        <div style="margin-top:12px;display:flex;justify-content:flex-end;">
          <button id="visual-jump-recog" class="btn btn-primary" type="button">
            🎯 Langsung Latih Mata (Tebak Pecahan 1 Menit) →
          </button>
        </div>
      `;
      trick.querySelector("#visual-jump-recog").addEventListener("click", () => {
        arenaMode = "recognize";
        arenaScope = "eighths";
        arenaLength = 8;
        arenaPhase = "setup";
        switchTab("arena");
      });
      wrap.appendChild(trick);

      const card8 = document.createElement("div");
      card8.className = "card";
      const cur8 = FAMILY_EIGHTHS[selectedEighth - 1];
      card8.innerHTML = `
        <h2 class="card-title">Visual 1 · Tangga Bagi Dua (Keluarga 1/8)</h2>
        <p class="card-desc">Klik salah satu kotak atau tombol di bawah. Perhatikan setiap 1 kotak = <strong>12,5%</strong>.</p>
        <div class="fraction-grid cols-8" id="grid-8"></div>
        <div class="pill-row" id="pills-8"></div>
        <div class="readout-grid">
          <div class="readout-tile">
            <div class="readout-label">Pecahan</div>
            <div class="readout-value tabular" style="color:var(--primary)">${cur8.label}</div>
          </div>
          <div class="readout-tile">
            <div class="readout-label">Persen</div>
            <div class="readout-value tabular">${cur8.pct}</div>
          </div>
          <div class="readout-tile">
            <div class="readout-label">Desimal</div>
            <div class="readout-value tabular">${cur8.dec}</div>
          </div>
        </div>
        <div class="note-line"><strong>Catatan Cepat:</strong> ${cur8.note}</div>
      `;

      const grid8 = card8.querySelector("#grid-8");
      const pills8 = card8.querySelector("#pills-8");
      for (let i = 1; i <= 8; i++) {
        const seg = document.createElement("button");
        seg.type = "button";
        seg.className = "frac-seg" + (i <= selectedEighth ? " filled" : "");
        seg.innerHTML = `<span>1/8</span><small>12,5%</small>`;
        seg.addEventListener("click", () => {
          selectedEighth = i;
          renderBody();
        });
        grid8.appendChild(seg);
      }
      FAMILY_EIGHTHS.forEach((item) => {
        const pill = document.createElement("button");
        pill.type = "button";
        pill.className = "pick-pill tabular" + (item.num === selectedEighth ? " active" : "");
        pill.textContent = `${item.label} = ${item.pct}`;
        pill.addEventListener("click", () => {
          selectedEighth = item.num;
          renderBody();
        });
        pills8.appendChild(pill);
      });
      wrap.appendChild(card8);

      const card6 = document.createElement("div");
      card6.className = "card";
      const cur6 = FAMILY_SIXTHS[selectedSixth - 1];
      card6.innerHTML = `
        <h2 class="card-title">Visual 2 · Tangga Bagi Tiga (Keluarga 1/3 &amp; 1/6)</h2>
        <p class="card-desc">Koma panjang seperti <strong>33,33%</strong> atau <strong>16,67%</strong> cuma penyamaran dari pecahan kecil. Klik untuk membuktikan!</p>
        <div class="fraction-grid cols-6" id="grid-6"></div>
        <div class="pill-row" id="pills-6"></div>
        <div class="readout-grid">
          <div class="readout-tile">
            <div class="readout-label">Pecahan</div>
            <div class="readout-value tabular" style="color:var(--teal)">${cur6.label}</div>
          </div>
          <div class="readout-tile">
            <div class="readout-label">Persen</div>
            <div class="readout-value tabular">${cur6.pct}</div>
          </div>
          <div class="readout-tile">
            <div class="readout-label">Desimal</div>
            <div class="readout-value tabular">${cur6.dec}</div>
          </div>
        </div>
        <div class="note-line teal"><strong>Catatan Cepat:</strong> ${cur6.note}</div>
      `;

      const grid6 = card6.querySelector("#grid-6");
      const pills6 = card6.querySelector("#pills-6");
      for (let i = 1; i <= 6; i++) {
        const seg = document.createElement("button");
        seg.type = "button";
        seg.className = "frac-seg" + (i <= selectedSixth ? " filled-teal" : "");
        seg.innerHTML = `<span>1/6</span><small>16,67%</small>`;
        seg.addEventListener("click", () => {
          selectedSixth = i;
          renderBody();
        });
        grid6.appendChild(seg);
      }
      FAMILY_SIXTHS.forEach((item) => {
        const pill = document.createElement("button");
        pill.type = "button";
        pill.className = "pick-pill tabular" + (item.num === selectedSixth ? " active-teal" : "");
        pill.textContent = `${item.label} = ${item.pct}`;
        pill.addEventListener("click", () => {
          selectedSixth = item.num;
          renderBody();
        });
        pills6.appendChild(pill);
      });
      wrap.appendChild(card6);

      const cta = document.createElement("div");
      cta.className = "cta-bar";
      const nextBtn = document.createElement("button");
      nextBtn.type = "button";
      nextBtn.className = "btn btn-primary";
      nextBtn.textContent = "Lanjut ke Tab 2: Simulator Bagi Dulu, Baru Kali →";
      nextBtn.addEventListener("click", () => switchTab("sim"));
      cta.appendChild(nextBtn);
      wrap.appendChild(cta);

      return wrap;
    }

    /* ==================== TAB 2: SIMULATOR ==================== */
    function renderSimTab() {
      const wrap = document.createElement("div");
      wrap.className = "stack";

      const fracObj = SIM_FRACTIONS.find((f) => f.id === simFracId) || SIM_FRACTIONS[1];
      const totalValue = fracObj.den * simK;
      const perBox = simK;
      const finalAnswer = fracObj.num * perBox;

      const card = document.createElement("div");
      card.className = "card";
      card.innerHTML = `
        <h2 class="card-title">⚙️ Simulator Aturan Emas: BAGI DULU, BARU KALI</h2>
        <p class="card-desc">Pilih contoh cepat atau geser slider sendiri. Jalankan langkah 1 → 2 → 3 untuk melihat kenapa cara pecahan jauh lebih enteng.</p>

        <div class="pill-row" id="sim-presets" style="margin-top:14px;"></div>

        <div class="sim-controls">
          <div class="control-group">
            <label class="control-label" for="sim-frac-select">Pilih Pecahan / Persen</label>
            <select id="sim-frac-select" class="control-select"></select>
          </div>
          <div class="control-group">
            <label class="control-label" for="sim-k-range">
              Nilai 1 kotak kecil (pengali): <strong class="tabular">${simK}</strong>
              → Total = <strong class="tabular">${totalValue}${simUnit}</strong>
            </label>
            <div class="range-row">
              <span class="tabular" style="font-size:12px;color:var(--muted)">2</span>
              <input id="sim-k-range" type="range" min="2" max="20" step="1" value="${simK}" />
              <span class="tabular" style="font-size:12px;color:var(--muted)">20</span>
            </div>
          </div>
        </div>

        <div class="equation-banner" style="margin-top:16px;">
          <div>
            <div style="font-size:12px;color:var(--muted);font-weight:700;">SOAL SIMULASI</div>
            <div class="equation-main tabular">${fracObj.pct} × ${totalValue}${simUnit} = ${simStep >= 3 ? `<span style="color:var(--primary)">${finalAnswer}${simUnit}</span>` : "?"}</div>
            <div style="font-size:12.5px;color:var(--muted);margin-top:2px;">${simContext}</div>
          </div>
          <div class="actions-row">
            <button id="sim-prev" class="btn btn-outline" type="button">← Mundur</button>
            <button id="sim-next" class="btn btn-primary" type="button">${simStep >= 3 ? "Ulangi" : "Langkah Berikutnya →"}</button>
            <button id="sim-auto" class="btn btn-teal" type="button">▶ Putar Otomatis</button>
          </div>
        </div>

        <div class="steps-grid" style="margin-top:16px;">
          <div class="step-card ${simStep === 1 ? "current" : simStep > 1 ? "unlocked" : ""}">
            <div class="step-badge">Langkah 1 · Ubah Bentuk</div>
            <div class="step-math tabular">${fracObj.pct} → ${fracObj.id}</div>
            <div class="step-explain">Buang tanda koma &amp; persen. Ubah ke pecahan istimewa dari Tab 1.</div>
          </div>
          <div class="step-card ${simStep === 2 ? "current" : simStep > 2 ? "unlocked" : ""}">
            <div class="step-badge">Langkah 2 · Bagi Dulu</div>
            <div class="step-math tabular">${totalValue} ÷ ${fracObj.den} = ${perBox}${simUnit}</div>
            <div class="step-explain">Pecah total jadi <strong>${fracObj.den} kotak sama rata</strong>. Angka langsung mengecil!</div>
          </div>
          <div class="step-card ${simStep === 3 ? "current" : ""}">
            <div class="step-badge">Langkah 3 · Baru Kali</div>
            <div class="step-math tabular">${fracObj.num} × ${perBox} = ${finalAnswer}${simUnit}</div>
            <div class="step-explain">Ambil <strong>${fracObj.num} kotak</strong> saja. Selesai di kepala dalam 3 detik!</div>
          </div>
        </div>

        <div style="margin-top:16px;">
          <div style="font-size:12px;font-weight:700;color:var(--muted);">
            VISUALISASI ${fracObj.den} KOTAK SAMA RATA ${simStep >= 3 ? `(${fracObj.num} kotak oranye diambil = ${finalAnswer}${simUnit})` : ""}
          </div>
          <div class="sim-boxes" id="sim-boxes" style="grid-template-columns: repeat(${fracObj.den}, minmax(0, 1fr));"></div>
        </div>
      `;

      const presetsWrap = card.querySelector("#sim-presets");
      SIM_PRESETS.forEach((p) => {
        const pill = document.createElement("button");
        pill.type = "button";
        const isCurrent = p.fracId === simFracId && p.k === simK && p.unit === simUnit;
        pill.className = "pick-pill" + (isCurrent ? " active" : "");
        pill.textContent = p.label;
        pill.addEventListener("click", () => {
          stopSimAuto();
          simFracId = p.fracId;
          simK = p.k;
          simUnit = p.unit;
          simContext = p.context;
          simStep = 3;
          renderBody();
        });
        presetsWrap.appendChild(pill);
      });

      const select = card.querySelector("#sim-frac-select");
      SIM_FRACTIONS.forEach((f) => {
        const opt = document.createElement("option");
        opt.value = f.id;
        opt.textContent = `${f.pct}  (= ${f.id})`;
        opt.selected = f.id === simFracId;
        select.appendChild(opt);
      });
      select.addEventListener("change", () => {
        stopSimAuto();
        simFracId = select.value;
        simUnit = "";
        simContext = "Simulasi bebas — coba jalankan langkah 1 sampai 3.";
        simStep = 1;
        renderBody();
      });

      const range = card.querySelector("#sim-k-range");
      range.addEventListener("input", () => {
        stopSimAuto();
        simK = Number(range.value);
        simUnit = "";
        simContext = "Simulasi bebas — perhatikan nilai tiap kotak kecil selalu bulat!";
        simStep = 2;
        renderBody();
      });

      card.querySelector("#sim-prev").addEventListener("click", () => {
        stopSimAuto();
        simStep = Math.max(0, simStep - 1);
        renderBody();
      });

      card.querySelector("#sim-next").addEventListener("click", () => {
        stopSimAuto();
        simStep = simStep >= 3 ? 0 : simStep + 1;
        renderBody();
      });

      card.querySelector("#sim-auto").addEventListener("click", () => {
        stopSimAuto();
        simStep = 1;
        renderBody();
        simTimer = setInterval(() => {
          simStep += 1;
          renderBody();
          if (simStep >= 3) stopSimAuto();
        }, 1050);
      });

      const boxesWrap = card.querySelector("#sim-boxes");
      for (let i = 1; i <= fracObj.den; i++) {
        const box = document.createElement("div");
        box.className = "sim-box tabular";
        if (simStep === 2) {
          box.classList.add("split");
          box.textContent = `${perBox}${simUnit}`;
        } else if (simStep >= 3) {
          box.classList.add(i <= fracObj.num ? "picked" : "split");
          box.textContent = `${perBox}${simUnit}`;
        } else {
          box.textContent = `?`;
        }
        boxesWrap.appendChild(box);
      }

      wrap.appendChild(card);

      const cmp = document.createElement("div");
      cmp.className = "compare-grid";
      cmp.innerHTML = `
        <div class="compare-card slow">
          <div style="font-weight:800;color:var(--danger);font-size:13px;">✕ CARA LAMA (Perkalian Bersusun)</div>
          <div style="font-size:14px;margin-top:4px;">~20–30 detik · rawan geser koma</div>
          <div style="font-size:12.5px;color:var(--muted);margin-top:4px;">Cara ini terlalu lambat dan rawan salah hitung di bawah tekanan timer CAT.</div>
        </div>
        <div class="compare-card fast">
          <div style="font-weight:800;color:var(--success);font-size:13px;">✓ CARA CAT (Pecahan Istimewa)</div>
          <div style="font-size:14px;margin-top:4px;">~3–5 detik · nol koma · mudah dicek ulang</div>
          <div style="font-size:12.5px;color:var(--muted);margin-top:4px;">Bagi dulu → kali → hemat 25 detik buat soal cerita yang lebih ribet!</div>
        </div>
      `;
      wrap.appendChild(cmp);

      const cta = document.createElement("div");
      cta.className = "cta-bar";
      const nextBtn = document.createElement("button");
      nextBtn.type = "button";
      nextBtn.className = "btn btn-primary";
      nextBtn.textContent = "Lanjut ke Tab 3: ⚡ Arena Drilling Hyperfocus →";
      nextBtn.addEventListener("click", () => switchTab("arena"));
      cta.appendChild(nextBtn);
      wrap.appendChild(cta);

      return wrap;
    }

    /* ==================== TAB 3: ARENA DRILLING HYPERFOCUS ==================== */
    function startArenaPaceTimer() {
      if (arenaPaceInterval) clearInterval(arenaPaceInterval);
      const paceTarget = getPaceTarget();
      arenaPaceInterval = setInterval(() => {
        if (activeTab !== "arena" || arenaPhase !== "active" || arenaFeedback) return;
        const elapsedMs = getArenaQElapsedMs();
        const elapsedSec = elapsedMs / 1000;
        const pct = Math.min(100, (elapsedSec / paceTarget) * 100);
        const fill = rootContainer.querySelector("#arena-pace-fill");
        const clock = rootContainer.querySelector("#arena-pace-clock");
        if (fill) {
          fill.style.width = `${pct.toFixed(1)}%`;
          fill.classList.toggle("pace-warn", elapsedSec > paceTarget * 0.65 && elapsedSec <= paceTarget);
          fill.classList.toggle("pace-over", elapsedSec > paceTarget);
        }
        if (clock) {
          clock.textContent = `${elapsedSec.toFixed(1)} dtk / target ${paceTarget} dtk`;
        }
      }, 100);
    }

    function loadNextArenaQuestion() {
      stopArenaTimers();
      if (arenaQueue.length === 0) {
        finishArenaSprint();
        return;
      }
      arenaCurrent = arenaQueue.shift();
      arenaLastKey = arenaCurrent.key;
      arenaHintUsed = false;
      arenaFeedback = null;
      arenaQStartedAt = Date.now();
      arenaQPausedAccumMs = 0;
      arenaPauseStartedAt = null;
      renderBody();
      startArenaPaceTimer();
      if (arenaMode === "calc") {
        requestAnimationFrame(() => {
          const inp = rootContainer.querySelector("#arena-answer");
          if (inp) inp.focus();
        });
      }
    }

    function startArenaSprint() {
      stopArenaTimers();
      arenaQueue = [];
      let prevKey = null;
      for (let i = 0; i < arenaLength; i++) {
        const item =
          arenaMode === "recognize"
            ? createRecogItem(arenaScope, null, prevKey, false)
            : createCalcItem(arenaScope, null, prevKey, false);
        arenaQueue.push(item);
        prevKey = item.key;
      }
      arenaStreak = 0;
      arenaMaxStreak = 0;
      arenaRequeuedCount = 0;
      arenaRecords = [];
      arenaNudgeText = "";
      arenaSaveState = null;
      arenaPhase = "active";

      if (arenaAutoFocusMode) {
        setHyperfocus(true);
      }
      loadNextArenaQuestion();
    }

    function submitRecogChoice(chosenFracId) {
      if (!arenaCurrent || arenaFeedback || arenaMode !== "recognize") return;
      stopArenaTimers();
      const elapsedSec = Number((getArenaQElapsedMs() / 1000).toFixed(1));
      const f = arenaCurrent.frac;
      const isCorrect = chosenFracId === f.id;

      arenaRecords.push({
        fracId: f.id,
        pct: f.pct,
        total: null,
        correct: isCorrect,
        hintUsed: false,
        cleanPass: isCorrect,
        elapsedSec,
        isRequeue: arenaCurrent.isRequeue,
      });

      if (isCorrect) {
        arenaStreak += 1;
        if (arenaStreak > arenaMaxStreak) arenaMaxStreak = arenaStreak;
        const isMilestone = arenaStreak > 0 && arenaStreak % 5 === 0;
        playSfx(isMilestone ? "combo" : "correct", arenaStreak);
        arenaFeedback = {
          ok: true,
          chosenChoice: chosenFracId,
          elapsedSec,
          text: isMilestone
            ? `🔥 COMBO ${arenaStreak}×! ${elapsedSec} dtk · ${f.pct} = ${f.id} (${f.anchor})`
            : `✓ TEPAT! ${elapsedSec} dtk · ${f.pct} = ${f.id} (${f.anchor})`,
        };
        renderBody();
        arenaAutoNextTimer = setTimeout(loadNextArenaQuestion, 600);
      } else {
        arenaStreak = 0;
        playSfx("wrong");
        let requeueNote = "";
        if (arenaRequeuedCount < ARENA_MAX_REQUEUES) {
          const twin = createRecogItem(arenaScope, f.id, null, true);
          const insertPos = Math.min(arenaQueue.length, 2);
          arenaQueue.splice(insertPos, 0, twin);
          arenaRequeuedCount += 1;
          requeueNote = " · Muncul lagi 2 kartu ke depan!";
        }
        arenaFeedback = {
          ok: false,
          chosenChoice: chosenFracId,
          elapsedSec,
          text: `✕ Belum tepat (${f.pct} bukan ${chosenFracId}). Kunci: ${f.id} — ${f.anchor}${requeueNote}`,
        };
        renderBody();
        requestAnimationFrame(() => {
          const btn = rootContainer.querySelector("#arena-next-btn");
          if (btn) btn.focus();
        });
      }
    }

    function revealArenaHint() {
      if (!arenaCurrent || arenaFeedback || arenaHintUsed) return;
      arenaHintUsed = true;
      renderBody();
      requestAnimationFrame(() => {
        const inp = rootContainer.querySelector("#arena-answer");
        if (inp) inp.focus();
      });
    }

    function submitCalcAnswer(rawVal) {
      if (!arenaCurrent || arenaFeedback || arenaMode !== "calc") return;
      const num = normalizeNumber(rawVal);
      if (!Number.isFinite(num)) {
        showToast("Ketik angka jawabannya dulu, lalu tekan Enter!");
        const inp = rootContainer.querySelector("#arena-answer");
        if (inp) inp.focus();
        return;
      }

      stopArenaTimers();
      const elapsedSec = Number((getArenaQElapsedMs() / 1000).toFixed(1));
      const isCorrect = Math.abs(num - arenaCurrent.answer) < 0.001;
      const cleanPass = isCorrect && !arenaHintUsed;
      const f = arenaCurrent.frac;
      const breakdown = `${f.pct} = ${f.id} → ${arenaCurrent.total} ÷ ${f.den} = ${arenaCurrent.k} → ${f.num} × ${arenaCurrent.k} = ${arenaCurrent.answer}${arenaCurrent.unit ? " " + arenaCurrent.unit : ""}`;

      arenaRecords.push({
        fracId: f.id,
        pct: f.pct,
        total: arenaCurrent.total,
        correct: isCorrect,
        hintUsed: arenaHintUsed,
        cleanPass,
        elapsedSec,
        isRequeue: arenaCurrent.isRequeue,
      });

      if (cleanPass) {
        arenaStreak += 1;
        if (arenaStreak > arenaMaxStreak) arenaMaxStreak = arenaStreak;
        const isMilestone = arenaStreak > 0 && arenaStreak % 5 === 0;
        playSfx(isMilestone ? "combo" : "correct", arenaStreak);
        arenaFeedback = {
          ok: true,
          assisted: false,
          elapsedSec,
          text: isMilestone
            ? `🔥 COMBO ${arenaStreak}×! ${elapsedSec} dtk · ${breakdown}`
            : `✓ MANTAP! ${elapsedSec} dtk · ${breakdown}`,
        };
        renderBody();
        arenaAutoNextTimer = setTimeout(loadNextArenaQuestion, 650);
      } else {
        arenaStreak = 0;
        playSfx("wrong");
        let requeueNote = "";
        if (arenaRequeuedCount < ARENA_MAX_REQUEUES) {
          const twin = createCalcItem(arenaScope, f.id, arenaCurrent.key, true);
          const insertPos = Math.min(arenaQueue.length, 2);
          arenaQueue.splice(insertPos, 0, twin);
          arenaRequeuedCount += 1;
          requeueNote = " · Akan diulang lagi sebentar lagi!";
        }
        arenaFeedback = {
          ok: false,
          assisted: isCorrect && arenaHintUsed,
          elapsedSec,
          text: isCorrect
            ? `⚠ Benar tapi pakai intipan (${elapsedSec} dtk). ${breakdown}${requeueNote}`
            : `✕ Meleset (kamu jawab ${num}). ${breakdown}${requeueNote}`,
        };
        renderBody();
        requestAnimationFrame(() => {
          const btn = rootContainer.querySelector("#arena-next-btn");
          if (btn) btn.focus();
        });
      }
    }

    async function finishArenaSprint() {
      stopArenaTimers();
      arenaPhase = "summary";
      playSfx("finish");

      const firstPass = arenaRecords.filter((r) => !r.isRequeue);
      const cleanCount = firstPass.filter((r) => r.cleanPass).length;
      const accuracyPct = firstPass.length > 0 ? Math.round((cleanCount / firstPass.length) * 100) : 0;
      const totalSeconds = Number(arenaRecords.reduce((s, r) => s + r.elapsedSec, 0).toFixed(1));
      const avgSeconds = arenaRecords.length > 0 ? Number((totalSeconds / arenaRecords.length).toFixed(1)) : 0;
      const slowThreshold = arenaMode === "recognize" ? 6 : 10;

      const weakMap = new Map();
      for (const r of arenaRecords) {
        const entry = weakMap.get(r.fracId) || { fracId: r.fracId, pct: r.pct, misses: 0, maxSec: 0 };
        if (!r.cleanPass) entry.misses += 1;
        if (r.elapsedSec > entry.maxSec) entry.maxSec = r.elapsedSec;
        weakMap.set(r.fracId, entry);
      }
      const weakFractions = Array.from(weakMap.values())
        .filter((e) => e.misses > 0 || e.maxSec > slowThreshold)
        .sort((a, b) => b.misses - a.misses || b.maxSec - a.maxSec);

      const payload = {
        moduleId: mod01a.id,
        moduleTitle: mod01a.title,
        action: arenaMode === "recognize" ? "drilling-recognition" : "drilling-sprint",
        mode: arenaMode,
        scope: arenaScope,
        targetCount: arenaLength,
        totalAnswered: arenaRecords.length,
        requeuedCount: arenaRequeuedCount,
        cleanFirstPass: cleanCount,
        accuracyPct,
        totalSeconds,
        avgSecondsPerQ: avgSeconds,
        maxStreak: arenaMaxStreak,
        weakFractions,
      };

      arenaSaveState = { saving: true };
      renderBody();
      const res = await saveDrillResult(payload);
      arenaSaveState = res.ok ? { saving: false, ok: true } : { saving: false, ok: false, error: res.error };
      renderBody();
      if (res.ok) showToast("Rekor sprint tersimpan ke memori/hasil-latihan.json!");
    }

    function renderArenaTab() {
      const wrap = document.createElement("div");
      wrap.className = "stack";

      // SETUP SCREEN
      if (arenaPhase === "setup") {
        const card = document.createElement("div");
        card.className = "card";
        const isRecog = arenaMode === "recognize";
        const lenOptions = isRecog ? [8, 12, 16] : [10, 15, 20];
        if (!lenOptions.includes(arenaLength)) arenaLength = lenOptions[0];

        card.innerHTML = `
          <h2 class="card-title" style="font-size:21px;">⚡ Arena Drilling Hyperfocus — 1 Soal Per Layar</h2>
          <p class="card-desc">
            Mulai dari <strong>Mode 1 (Tebak Pecahan tanpa hitung)</strong> dulu sampai refleks ≥ 90%, baru naik ke <strong>Mode 2 (Hitung Cepat)</strong>.
          </p>

          <div class="mode-cards">
            <button id="pick-mode-recog" type="button" class="mode-card ${isRecog ? "selected" : ""}">
              <span class="mode-card-title">🎯 Mode 1 · Tebak Pecahan (Tanpa Hitung)</span>
              <span class="mode-card-desc">Cuma pencet tombol <strong>1 / 2 / 3 / 4</strong>. Latih mata mengenali persen ↔ pecahan dalam ~1 menit!</span>
            </button>
            <button id="pick-mode-calc" type="button" class="mode-card ${!isRecog ? "selected" : ""}">
              <span class="mode-card-title">⚡ Mode 2 · Hitung Cepat (Bagi → Kali)</span>
              <span class="mode-card-desc">Ketik hasil akhir + <strong>Enter</strong>. Campuran soal TIU &amp; mini Fisika.</span>
            </button>
          </div>

          <div class="arena-setup-grid">
            <div class="control-group">
              <div class="control-label">Jumlah Soal Sprint</div>
              <div class="pill-row" id="arena-len-pills" style="margin-bottom:0;"></div>
            </div>
            <div class="control-group">
              <div class="control-label">Fokus Materi</div>
              <div class="pill-row" id="arena-scope-pills" style="margin-bottom:0;"></div>
            </div>
          </div>

          <div style="margin-top:16px;display:flex;flex-wrap:wrap;align-items:center;justify-content:space-between;gap:12px;">
            <label class="toggle-check">
              <input id="arena-auto-hf" type="checkbox" ${arenaAutoFocusMode ? "checked" : ""} />
              <span>Otomatis aktifkan Mode Hyperfocus (sembunyikan sidebar)</span>
            </label>
            <button id="arena-start-btn" class="btn btn-primary" type="button" style="padding:12px 22px;font-size:15px;">
              ${isRecog ? "⚡ Mulai Tebak Cepat →" : "⚡ Mulai Drilling Hyperfocus →"}
            </button>
          </div>
        `;

        card.querySelector("#pick-mode-recog").addEventListener("click", () => {
          arenaMode = "recognize";
          arenaScope = "eighths";
          arenaLength = 8;
          renderBody();
        });
        card.querySelector("#pick-mode-calc").addEventListener("click", () => {
          arenaMode = "calc";
          arenaScope = "mixed";
          arenaLength = 10;
          renderBody();
        });

        const lenWrap = card.querySelector("#arena-len-pills");
        lenOptions.forEach((len) => {
          const pill = document.createElement("button");
          pill.type = "button";
          pill.className = "pick-pill tabular" + (arenaLength === len ? " active" : "");
          pill.textContent = `${len} Soal`;
          pill.addEventListener("click", () => {
            arenaLength = len;
            renderBody();
          });
          lenWrap.appendChild(pill);
        });

        const scopeWrap = card.querySelector("#arena-scope-pills");
        const scopeList = isRecog
          ? [
              { id: "eighths", label: "Keluarga 1/8 (4 angka)" },
              { id: "sixths", label: "Keluarga 1/3 & 1/6 (4 angka)" },
              { id: "mixed", label: "Campur 8 angka" },
            ]
          : [
              { id: "eighths", label: "Keluarga 1/8" },
              { id: "sixths", label: "Keluarga 1/3 & 1/6" },
              { id: "mixed", label: "Campuran TIU + Fisika" },
            ];
        scopeList.forEach((sc) => {
          const pill = document.createElement("button");
          pill.type = "button";
          pill.className = "pick-pill" + (arenaScope === sc.id ? " active-teal" : "");
          pill.textContent = sc.label;
          pill.addEventListener("click", () => {
            arenaScope = sc.id;
            renderBody();
          });
          scopeWrap.appendChild(pill);
        });

        card.querySelector("#arena-auto-hf").addEventListener("change", (e) => {
          arenaAutoFocusMode = e.target.checked;
        });
        card.querySelector("#arena-start-btn").addEventListener("click", startArenaSprint);
        wrap.appendChild(card);
        return wrap;
      }

      // SUMMARY SCREEN
      if (arenaPhase === "summary") {
        const isRecog = arenaMode === "recognize";
        const firstPass = arenaRecords.filter((r) => !r.isRequeue);
        const cleanCount = firstPass.filter((r) => r.cleanPass).length;
        const accuracyPct = firstPass.length > 0 ? Math.round((cleanCount / firstPass.length) * 100) : 0;
        const totalSeconds = Number(arenaRecords.reduce((s, r) => s + r.elapsedSec, 0).toFixed(1));
        const avgSeconds = arenaRecords.length > 0 ? Number((totalSeconds / arenaRecords.length).toFixed(1)) : 0;
        const slowThreshold = isRecog ? 6 : 10;

        const weakMap = new Map();
        for (const r of arenaRecords) {
          const entry = weakMap.get(r.fracId) || { fracId: r.fracId, pct: r.pct, misses: 0, maxSec: 0 };
          if (!r.cleanPass) entry.misses += 1;
          if (r.elapsedSec > entry.maxSec) entry.maxSec = r.elapsedSec;
          weakMap.set(r.fracId, entry);
        }
        const weakList = Array.from(weakMap.values())
          .filter((e) => e.misses > 0 || e.maxSec > slowThreshold)
          .sort((a, b) => b.misses - a.misses || b.maxSec - a.maxSec);

        const summary = document.createElement("div");
        summary.className = "card";
        const saveLabel = arenaSaveState?.saving
          ? "⏳ Menyimpan ke memori/hasil-latihan.json..."
          : arenaSaveState?.ok
          ? "✅ Tersimpan otomatis ke memori/hasil-latihan.json"
          : `⚠️ Gagal auto-save (${arenaSaveState?.error || "offline"}).`;

        let nextStepBtnHtml = "";
        if (isRecog && arenaScope === "eighths") {
          nextStepBtnHtml = `<button id="arena-smart-next" class="btn btn-teal" type="button">Lanjut Tebak Keluarga 1/3 &amp; 1/6 →</button>`;
        } else if (isRecog && arenaScope === "sixths") {
          nextStepBtnHtml = `<button id="arena-smart-next" class="btn btn-teal" type="button">Lanjut Tebak Campur 8 Angka →</button>`;
        } else if (isRecog) {
          nextStepBtnHtml = `<button id="arena-smart-next" class="btn btn-teal" type="button">⚡ Naik ke Mode 2: Hitung Cepat →</button>`;
        } else if (arenaScope === "eighths") {
          nextStepBtnHtml = `<button id="arena-smart-next" class="btn btn-teal" type="button">Lanjut Hitung Keluarga 1/3 &amp; 1/6 →</button>`;
        } else if (arenaScope === "sixths") {
          nextStepBtnHtml = `<button id="arena-smart-next" class="btn btn-teal" type="button">Lanjut Campuran TIU + Fisika →</button>`;
        } else {
          nextStepBtnHtml = `<button id="arena-smart-next" class="btn btn-teal" type="button">🏆 Lanjut Tab 4: Uji Cepat CAT</button>`;
        }

        summary.innerHTML = `
          <h2 class="card-title" style="font-size:22px;">🏁 Sprint ${isRecog ? "Tebak Pecahan" : "Hitung Cepat"} Selesai!</h2>
          <p class="card-desc">
            ${accuracyPct >= 90 ? "🔥 Tajam! Refleks matamu sudah kebentuk. Siap naik satu tangga berikutnya." : accuracyPct >= 75 ? "👍 Lumayan! Lihat titik yang masih meleset di bawah, ulang sekali biar tembus ≥ 90%." : "💪 Awal yang bagus! Cek lagi Trik 2 Ekor di Tab 1, lalu ulangi 1 menit lagi sampai refleks."}
          </p>

          <div class="summary-grid" style="margin-top:16px;">
            <div class="summary-tile">
              <div class="readout-label">Akurasi Murni</div>
              <div class="summary-val tabular" style="color:${accuracyPct >= 90 ? "var(--success)" : accuracyPct >= 75 ? "var(--warn)" : "var(--danger)"}">${accuracyPct}%</div>
            </div>
            <div class="summary-tile">
              <div class="readout-label">Rata-rata / Soal</div>
              <div class="summary-val tabular">${avgSeconds} dtk</div>
            </div>
            <div class="summary-tile">
              <div class="readout-label">Streak Tertinggi</div>
              <div class="summary-val tabular" style="color:var(--primary)">${arenaMaxStreak}×</div>
            </div>
            <div class="summary-tile">
              <div class="readout-label">Total Dijawab</div>
              <div class="summary-val tabular">${arenaRecords.length}</div>
            </div>
          </div>

          <div style="margin-top:16px;">
            <div class="control-label">Titik Lemah Terdeteksi</div>
            <div id="weak-chips" class="weakness-list"></div>
          </div>

          <div id="m1a-coach-slot"></div>

          <div style="margin-top:14px;font-size:12.5px;font-weight:700;color:var(--muted);">${saveLabel}</div>

          <div class="actions-row" style="margin-top:16px;">
            <button id="arena-again-btn" class="btn btn-primary" type="button">↻ Ulangi Sprint Ini</button>
            ${nextStepBtnHtml}
            <button id="arena-copy-btn" class="btn btn-outline" type="button">📋 Salin Ringkasan</button>
          </div>
        `;

        const coachSlot = summary.querySelector("#m1a-coach-slot");
        if (coachSlot) {
          coachSlot.appendChild(
            renderCoachCard({
              moduleId: mod01a.id,
              mode: arenaMode,
              scope: arenaScope,
              accuracyPct,
              avgSecondsPerQ: avgSeconds,
              weakFractions: weakList,
            })
          );
        }

        const chips = summary.querySelector("#weak-chips");
        if (weakList.length === 0) {
          const ok = document.createElement("span");
          ok.className = "tag tag-done";
          ok.style.padding = "5px 12px";
          ok.style.fontSize = "12.5px";
          ok.textContent = "Nol titik lemah! Semua pecahan mulus & cepat.";
          chips.appendChild(ok);
        } else {
          weakList.forEach((w) => {
            const chip = document.createElement("span");
            chip.className = "weak-chip" + (w.misses === 0 ? " slow" : "");
            chip.textContent =
              w.misses > 0
                ? `${w.pct} (${w.fracId}) · meleset ${w.misses}×`
                : `${w.pct} (${w.fracId}) · agak lambat (${w.maxSec} dtk)`;
            chips.appendChild(chip);
          });
        }

        summary.querySelector("#arena-again-btn").addEventListener("click", () => {
          arenaPhase = "setup";
          renderBody();
        });
        summary.querySelector("#arena-smart-next").addEventListener("click", () => {
          if (isRecog && arenaScope === "eighths") {
            arenaScope = "sixths";
            arenaLength = 8;
            arenaPhase = "setup";
            renderBody();
          } else if (isRecog && arenaScope === "sixths") {
            arenaScope = "mixed";
            arenaLength = 16;
            arenaPhase = "setup";
            renderBody();
          } else if (isRecog) {
            arenaMode = "calc";
            arenaScope = "eighths";
            arenaLength = 10;
            arenaPhase = "setup";
            renderBody();
          } else if (arenaScope === "eighths") {
            arenaScope = "sixths";
            arenaLength = 10;
            arenaPhase = "setup";
            renderBody();
          } else if (arenaScope === "sixths") {
            arenaScope = "mixed";
            arenaLength = 10;
            arenaPhase = "setup";
            renderBody();
          } else {
            switchTab("drill");
          }
        });
        summary.querySelector("#arena-copy-btn").addEventListener("click", () => {
          const text = [
            `Hasil Arena Drilling Modul #1A — ${isRecog ? "Mode 1 Tebak Pecahan" : "Mode 2 Hitung Cepat"} (${arenaScope}, ${arenaLength} soal)`,
            `- Akurasi murni: ${accuracyPct}% (${cleanCount}/${firstPass.length})`,
            `- Rata-rata: ${avgSeconds} dtk/soal (total ${totalSeconds} dtk)`,
            `- Streak tertinggi: ${arenaMaxStreak}x`,
            `- Titik lemah: ${weakList.length ? weakList.map((w) => `${w.fracId} (${w.misses} miss, max ${w.maxSec}s)`).join(", ") : "tidak ada"}`,
          ].join("\n");
          copyText(text);
        });

        wrap.appendChild(summary);
        return wrap;
      }

      // ACTIVE 1-QUESTION-PER-SCREEN ARENA
      const doneTotal = arenaRecords.length;
      const goalTotal = doneTotal + arenaQueue.length + (arenaCurrent ? 1 : 0);
      const pctDone = goalTotal > 0 ? Math.round((doneTotal / goalTotal) * 100) : 0;
      const streakCls =
        arenaStreak >= 6 ? "streak-pill streak-fire" : arenaStreak >= 3 ? "streak-pill streak-hot" : "streak-pill";
      const paceTarget = getPaceTarget();

      const hud = document.createElement("div");
      hud.className = "arena-hud";
      hud.innerHTML = `
        <div class="hud-top">
          <div class="hud-stats tabular">
            <span>Soal ${doneTotal + 1} / ${goalTotal}</span>
            <span class="${streakCls}">🔥 Streak ${arenaStreak}</span>
            <span style="color:var(--muted);">Rekor ${arenaMaxStreak}</span>
          </div>
          <button id="arena-abort-btn" class="link-btn" type="button" style="color:var(--muted);">Berhenti</button>
        </div>
        <div class="arena-progress-track">
          <div class="arena-progress-fill" style="width:${pctDone}%"></div>
        </div>
      `;
      hud.querySelector("#arena-abort-btn").addEventListener("click", () => {
        stopArenaTimers();
        arenaPhase = "setup";
        renderBody();
      });
      wrap.appendChild(hud);

      if (arenaNudgeText) {
        const nudge = document.createElement("div");
        nudge.className = "distraction-banner";
        nudge.innerHTML = `<span>${arenaNudgeText}</span><button id="nudge-close" class="btn btn-outline" type="button" style="padding:4px 10px;font-size:12px;">Siap!</button>`;
        nudge.querySelector("#nudge-close").addEventListener("click", () => {
          arenaNudgeText = "";
          renderBody();
          if (arenaMode === "calc") {
            requestAnimationFrame(() => {
              const inp = rootContainer.querySelector("#arena-answer");
              if (inp) inp.focus();
            });
          }
        });
        wrap.appendChild(nudge);
      }

      const card = document.createElement("div");
      card.className = "arena-card";
      if (arenaFeedback) {
        card.classList.add(arenaFeedback.ok ? "flash-ok" : "flash-err");
      }

      const q = arenaCurrent;
      const elapsedSec = getArenaQElapsedMs() / 1000;
      const pacePct = Math.min(100, (elapsedSec / paceTarget) * 100);
      const paceCls = elapsedSec > paceTarget ? "pace-over" : elapsedSec > paceTarget * 0.65 ? "pace-warn" : "";

      if (arenaMode === "recognize") {
        // MODE 1: TEBAK PECAHAN (TOMBOL 1-4)
        card.innerHTML = `
          <div class="pace-wrap">
            <div class="pace-meta tabular">
              <span>PACE TARGET</span>
              <span id="arena-pace-clock">${elapsedSec.toFixed(1)} dtk / target ${paceTarget} dtk</span>
            </div>
            <div class="pace-track">
              <div id="arena-pace-fill" class="pace-fill ${paceCls}" style="width:${pacePct.toFixed(1)}%"></div>
            </div>
          </div>

          <div class="arena-q-badge ${q.isRequeue ? "requeue" : ""}">
            ${q.isRequeue ? "↻ ULANG KELEMAHAN · " : ""}${q.tag}
          </div>

          <div class="arena-prompt tabular" style="font-size:clamp(34px, 11vw, 52px);">${q.frac.pct}</div>
          <div style="font-size:13.5px;color:var(--muted);margin-top:-10px;">Setara dengan pecahan berapa? (Klik atau pencet tombol <strong>1–4</strong>)</div>

          <div class="choice-grid" id="recog-choices"></div>

          ${
            arenaFeedback
              ? `
                <div class="arena-feedback tabular">${arenaFeedback.text}</div>
                ${
                  arenaFeedback.ok
                    ? `<div style="font-size:12px;color:var(--muted);font-weight:700;">Lanjut otomatis...</div>`
                    : `<button id="arena-next-btn" class="btn btn-primary" type="button" style="padding:11px 22px;">Lanjut Kartu Berikutnya (Enter) →</button>`
                }
              `
              : ""
          }
        `;

        const grid = card.querySelector("#recog-choices");
        q.choices.forEach((choiceFrac, idx) => {
          const btn = document.createElement("button");
          btn.type = "button";
          btn.className = "choice-btn tabular";
          btn.innerHTML = `<span class="keycap">${idx + 1}</span><span>${choiceFrac}</span>`;

          if (arenaFeedback) {
            btn.disabled = true;
            if (choiceFrac === q.frac.id) {
              btn.classList.add("choice-correct");
            } else if (choiceFrac === arenaFeedback.chosenChoice && !arenaFeedback.ok) {
              btn.classList.add("choice-wrong");
            } else {
              btn.classList.add("choice-dim");
            }
          } else {
            btn.addEventListener("click", () => submitRecogChoice(choiceFrac));
          }

          grid.appendChild(btn);
        });

        const nextBtn = card.querySelector("#arena-next-btn");
        if (nextBtn) nextBtn.addEventListener("click", loadNextArenaQuestion);
      } else {
        // MODE 2: HITUNG CEPAT (TEXT INPUT + ENTER)
        card.innerHTML = `
          <div class="pace-wrap">
            <div class="pace-meta tabular">
              <span>PACE TARGET</span>
              <span id="arena-pace-clock">${elapsedSec.toFixed(1)} dtk / target ${paceTarget} dtk</span>
            </div>
            <div class="pace-track">
              <div id="arena-pace-fill" class="pace-fill ${paceCls}" style="width:${pacePct.toFixed(1)}%"></div>
            </div>
          </div>

          <div class="arena-q-badge ${q.isRequeue ? "requeue" : ""}">
            ${q.isRequeue ? "↻ ULANG KELEMAHAN · " : ""}${q.tag}
          </div>

          <div class="arena-prompt tabular ${q.isStory ? "story" : ""}">${q.prompt}</div>

          ${arenaHintUsed ? `<div class="arena-hint-chip tabular">💡 Pecahan: ${q.frac.pct} = ${q.frac.id} (bagi ${q.frac.den}, kali ${q.frac.num})</div>` : ""}

          ${
            arenaFeedback
              ? `
                <div class="arena-feedback tabular">${arenaFeedback.text}</div>
                ${
                  arenaFeedback.ok
                    ? `<div style="font-size:12px;color:var(--muted);font-weight:700;">Lanjut otomatis...</div>`
                    : `<button id="arena-next-btn" class="btn btn-primary" type="button" style="padding:11px 22px;">Lanjut Soal Berikutnya (Enter) →</button>`
                }
              `
              : `
                <div class="arena-input-row">
                  <input id="arena-answer" class="arena-input tabular" type="text" inputmode="decimal" enterkeyhint="done" placeholder="${q.unit ? `angka (${q.unit})` : "jawaban"}" autocomplete="off" />
                  <button id="arena-submit-btn" class="btn btn-primary" type="button" style="padding:13px 20px;font-size:15px;">Cek ↵</button>
                </div>
                <div class="arena-sub-actions">
                  <button id="arena-hint-btn" class="link-btn" type="button" ${arenaHintUsed ? "disabled" : ""}>
                    ${arenaHintUsed ? "Intipan sudah dibuka" : "Intip Pecahan [H]"}
                  </button>
                  <span>·</span>
                  <span>Tekan <strong>Enter</strong> untuk cek super cepat</span>
                </div>
              `
          }
        `;

        if (arenaFeedback) {
          const nextBtn = card.querySelector("#arena-next-btn");
          if (nextBtn) nextBtn.addEventListener("click", loadNextArenaQuestion);
        } else {
          const inp = card.querySelector("#arena-answer");
          const submitBtn = card.querySelector("#arena-submit-btn");
          const hintBtn = card.querySelector("#arena-hint-btn");

          submitBtn.addEventListener("click", () => submitCalcAnswer(inp.value));
          inp.addEventListener("keydown", (e) => {
            if (e.key === "Enter") {
              e.preventDefault();
              submitCalcAnswer(inp.value);
            } else if (e.key.toLowerCase() === "h" && inp.value.trim() === "") {
              e.preventDefault();
              revealArenaHint();
            }
          });
          hintBtn.addEventListener("click", revealArenaHint);
        }
      }

      wrap.appendChild(card);
      return wrap;
    }

    /* ==================== TAB 4: UJI CEPAT CAT (MASTERY GATE) ==================== */
    function evaluateAnswers() {
      return DRILL_QUESTIONS.map((q, idx) => {
        const userFrac = normalizeFrac(drillInputs[idx].frac);
        const userNum = normalizeNumber(drillInputs[idx].num);
        const fracOk = userFrac === q.expectedFrac;
        const numOk = Number.isFinite(userNum) && Math.abs(userNum - q.expectedNum) < 0.001;
        return {
          id: q.id,
          userFrac,
          userNumRaw: drillInputs[idx].num.trim(),
          expectedFrac: q.expectedFrac,
          expectedNum: q.expectedNum,
          fracOk,
          numOk,
          allOk: fracOk && numOk,
        };
      });
    }

    function getSpeedBadgeInfo(ms) {
      const sec = ms / 1000;
      if (sec <= 45) return { cls: "speed-fast", label: "⚡ Cepat CAT (≤ 45 dtk)" };
      if (sec <= 75) return { cls: "speed-ok", label: "⏱ Cukup (45–75 dtk)" };
      return { cls: "speed-slow", label: "🐢 Masih Terlalu Pelan (> 75 dtk)" };
    }

    function buildSummaryText(verdictLabel, score, totalSec) {
      const lines = [
        `Hasil Uji Cepat CAT Modul #1A (Persen ↔ Pecahan Istimewa)`,
        `- Skor: ${score}/3`,
        `- Waktu: ${totalSec} detik`,
        `- Percobaan: ${drillAttempts}`,
        `- Vonis: ${verdictLabel}`,
        ...drillEval.map(
          (r) =>
            `  Soal ${r.id}: pecahan="${r.userFrac || "-"}" (${r.fracOk ? "benar" : "salah"}), hasil="${r.userNumRaw || "-"}" (${r.numOk ? "benar" : "salah"})`
        ),
      ];
      return lines.join("\n");
    }

    async function finalizeDrill(forceFinal = false) {
      drillAttempts += 1;
      drillEval = evaluateAnswers();
      const score = drillEval.filter((r) => r.allOk).length;

      if (!forceFinal && drillAttempts === 1 && score < DRILL_QUESTIONS.length) {
        playSfx("wrong");
        renderBody();
        showToast("Ada yang meleset! Cek petunjuk pada soal merah, lalu perbaiki.");
        return;
      }

      stopDrillTimer();
      drillElapsedMs = Date.now() - drillStartedAt;
      drillPhase = "finished";

      const totalSec = Number((drillElapsedMs / 1000).toFixed(1));
      let verdictLabel = "BELUM LULUS — PERLU ULANG";
      if (score === 3 && totalSec <= 45) verdictLabel = "LULUS CEPAT & AKURAT";
      else if (score === 3 && totalSec <= 75) verdictLabel = "AKURAT, TINGKATKAN KECEPATAN";
      else if (score === 3) verdictLabel = "AKURAT, TAPI MASIH TERLALU PELAN";

      playSfx(score === 3 ? "finish" : "wrong");

      const payload = {
        moduleId: mod01a.id,
        moduleTitle: mod01a.title,
        action: "drill",
        score,
        maxScore: DRILL_QUESTIONS.length,
        elapsedSeconds: totalSec,
        attempts: drillAttempts,
        verdict: verdictLabel,
        answers: drillEval,
      };

      drillSaveState = { saving: true };
      renderBody();

      const res = await saveDrillResult(payload);
      drillSaveState = res.ok
        ? { saving: false, ok: true, savedAt: res.savedAt }
        : { saving: false, ok: false, error: res.error };
      renderBody();
      if (res.ok) showToast("Hasil tersimpan ke memori/hasil-latihan.json!");
    }

    function startDrill() {
      drillInputs = DRILL_QUESTIONS.map(() => ({ frac: "", num: "" }));
      drillAttempts = 0;
      drillEval = null;
      drillSaveState = null;
      drillElapsedMs = 0;
      drillStartedAt = Date.now();
      drillPhase = "running";
      stopDrillTimer();
      drillInterval = setInterval(() => {
        if (drillPhase !== "running") return;
        drillElapsedMs = Date.now() - drillStartedAt;
        const readout = rootContainer.querySelector("#live-timer");
        const badge = rootContainer.querySelector("#live-speed-badge");
        if (readout) readout.textContent = formatTime(drillElapsedMs);
        if (badge) {
          const info = getSpeedBadgeInfo(drillElapsedMs);
          badge.className = "speed-badge " + info.cls;
          badge.textContent = info.label;
        }
      }, 100);
      renderBody();
    }

    function renderDrillTab() {
      const wrap = document.createElement("div");
      wrap.className = "stack";

      if (drillPhase === "gate") {
        const gate = document.createElement("div");
        gate.className = "card drill-gate";
        gate.innerHTML = `
          <h2 class="card-title" style="justify-content:center;font-size:21px;">🏆 Uji Cepat CAT (Mastery Gate) — Modul #1A</h2>
          <p class="card-desc">Ini ujian pembuktian tegas setelah kamu latihan di Arena Drilling. Klik tombol di bawah <strong>saat kamu sudah siap</strong>.</p>
          <ul class="gate-rules">
            <li><strong>1. Tanpa kalkulator &amp; tanpa perkalian bersusun.</strong></li>
            <li><strong>2. Wajib isi dua kolom:</strong> pecahan yang dipakai (contoh: <code>5/8</code>) + jawaban akhir.</li>
            <li><strong>3. Target lolos tegas:</strong> 3/3 benar dalam <strong>≤ 45 detik</strong>.</li>
            <li><strong>4. Otomatis tersimpan</strong> ke <code>memori/hasil-latihan.json</code> untuk dievaluasi tutor di chat.</li>
          </ul>
          <button id="btn-start-drill" class="btn btn-primary" type="button" style="padding:12px 24px;font-size:15px;">
            Mulai Uji Cepat &amp; Jalankan Timer →
          </button>
        `;
        gate.querySelector("#btn-start-drill").addEventListener("click", startDrill);
        wrap.appendChild(gate);
        return wrap;
      }

      const speedInfo = getSpeedBadgeInfo(drillElapsedMs);
      const timerBar = document.createElement("div");
      timerBar.className = "timer-bar";
      timerBar.innerHTML = `
        <div>
          <div style="font-size:11px;font-weight:700;color:var(--muted);text-transform:uppercase;letter-spacing:0.04em;">
            ${drillPhase === "finished" ? "WAKTU AKHIR" : "TIMER BERJALAN"} · PERCOBAAN ${drillAttempts + (drillPhase === "running" ? 1 : 0)}
          </div>
          <div id="live-timer" class="timer-readout tabular">${formatTime(drillElapsedMs)}</div>
        </div>
        <div id="live-speed-badge" class="speed-badge ${speedInfo.cls}">${speedInfo.label}</div>
      `;
      wrap.appendChild(timerBar);

      if (drillPhase === "finished" && drillEval) {
        const score = drillEval.filter((r) => r.allOk).length;
        const totalSec = Number((drillElapsedMs / 1000).toFixed(1));
        let boxCls = "fail";
        let verdictTitle = "BELUM LULUS — PERLU ULANG";
        let coachNote = "Jangan berkecil hati, ini data emas. Cek kunci di bawah, gas 1 sprint di Arena Drilling, lalu ulangi tanpa melihat!";
        if (score === 3 && totalSec <= 45) {
          boxCls = "pass";
          verdictTitle = "🔥 LULUS CEPAT & AKURAT!";
          coachNote = "Mantap! Refleks CAT-mu sudah tajam. Lanjut balik ke chat & ketik 'cek hasilku' untuk naik ke Modul #1B.";
        } else if (score === 3) {
          boxCls = "warn";
          verdictTitle = "⚠️ AKURAT, TAPI MASIH PERLU LEBIH CEPAT";
          coachNote = `Skor 3/3 aman, tapi waktumu ${totalSec} detik (target ≤ 45 detik). Ulangi sekali lagi buat ngejar refleks!`;
        }

        const verdict = document.createElement("div");
        verdict.className = `verdict-box ${boxCls}`;
        const saveText =
          drillSaveState?.saving
            ? "⏳ Menyimpan ke memori/hasil-latihan.json..."
            : drillSaveState?.ok
            ? "✅ Tersimpan otomatis ke memori/hasil-latihan.json — ketik 'cek hasilku' di chat tutor!"
            : `⚠️ Gagal auto-save (${drillSaveState?.error || "offline"}). Klik Salin Ringkasan di bawah.`;

        verdict.innerHTML = `
          <div style="font-size:19px;font-weight:800;">${verdictTitle} · Skor ${score}/3 (${totalSec} dtk)</div>
          <div style="font-size:14px;">${coachNote}</div>
          <div style="font-size:12.5px;font-weight:700;opacity:0.9;">${saveText}</div>
          <div class="actions-row" style="margin-top:4px;">
            <button id="btn-copy-summary" class="btn btn-outline" type="button">📋 Salin Ringkasan ke Chat Tutor</button>
            <button id="btn-retry-drill" class="btn btn-primary" type="button">↻ Ulangi Uji Cepat (Kejar Rekor)</button>
          </div>
        `;
        verdict.querySelector("#btn-copy-summary").addEventListener("click", () => {
          copyText(buildSummaryText(verdictTitle, score, totalSec));
        });
        verdict.querySelector("#btn-retry-drill").addEventListener("click", startDrill);
        wrap.appendChild(verdict);
      }

      DRILL_QUESTIONS.forEach((q, idx) => {
        const res = drillEval ? drillEval[idx] : null;
        const qCard = document.createElement("div");
        qCard.className = "question-card";
        if (res) {
          qCard.classList.add(res.allOk ? "q-correct" : "q-wrong");
        }

        const numLabel = q.unitLabel ? `Jawaban Akhir (${q.unitLabel})` : "Jawaban Akhir";
        qCard.innerHTML = `
          <div class="q-head">Soal ${q.id} · ${q.tag}</div>
          <div class="q-prompt">${q.prompt}</div>
          <div class="q-inputs">
            <div class="input-field">
              <label for="q-${q.id}-frac">Pecahan yang dipakai (mis. 3/8)</label>
              <input id="q-${q.id}-frac" type="text" autocapitalize="off" spellcheck="false" placeholder="contoh: 1/8" value="${drillInputs[idx].frac.replace(/"/g, "&quot;")}" ${drillPhase === "finished" ? "disabled" : ""} autocomplete="off" />
            </div>
            <div class="input-field">
              <label for="q-${q.id}-num">${numLabel}</label>
              <input id="q-${q.id}-num" type="text" inputmode="decimal" enterkeyhint="done" placeholder="contoh: 18" value="${drillInputs[idx].num.replace(/"/g, "&quot;")}" ${drillPhase === "finished" ? "disabled" : ""} autocomplete="off" />
            </div>
          </div>
        `;

        const fracInput = qCard.querySelector(`#q-${q.id}-frac`);
        const numInput = qCard.querySelector(`#q-${q.id}-num`);
        fracInput.addEventListener("input", () => {
          drillInputs[idx].frac = fracInput.value;
        });
        numInput.addEventListener("input", () => {
          drillInputs[idx].num = numInput.value;
        });

        if (res) {
          const fb = document.createElement("div");
          fb.className = "q-feedback";
          if (res.allOk) {
            fb.textContent = `✓ Benar! ${q.solutionText}`;
          } else if (drillPhase === "running") {
            fb.textContent = !res.fracOk
              ? `Petunjuk pecahan: ${q.fracHint}`
              : `Petunjuk hitungan: ${q.numHint}`;
          } else {
            fb.textContent = `✕ Belum tepat. Kunci & alur: ${q.solutionText}`;
          }
          qCard.appendChild(fb);
        }

        wrap.appendChild(qCard);
      });

      if (drillPhase === "running") {
        const actions = document.createElement("div");
        actions.className = "actions-row";
        actions.style.justifyContent = "flex-end";

        if (drillAttempts >= 1) {
          const lockBtn = document.createElement("button");
          lockBtn.type = "button";
          lockBtn.className = "btn btn-outline";
          lockBtn.textContent = "Kunci & Lihat Kunci Jawaban";
          lockBtn.addEventListener("click", () => finalizeDrill(true));
          actions.appendChild(lockBtn);
        }

        const submitBtn = document.createElement("button");
        submitBtn.type = "button";
        submitBtn.className = "btn btn-primary";
        submitBtn.textContent = drillAttempts === 0 ? "Periksa Jawaban ✓" : "Periksa Ulang & Simpan ✓";
        submitBtn.addEventListener("click", () => finalizeDrill(false));
        actions.appendChild(submitBtn);

        wrap.appendChild(actions);
      }

      return wrap;
    }

    function renderBody() {
      rootContainer.replaceChildren();
      if (activeTab === "visual") {
        rootContainer.appendChild(renderVisualTab());
      } else if (activeTab === "sim") {
        rootContainer.appendChild(renderSimTab());
      } else if (activeTab === "arena") {
        rootContainer.appendChild(renderArenaTab());
      } else {
        rootContainer.appendChild(renderDrillTab());
      }
    }

    renderTabs();
    renderBody();

    return () => {
      document.removeEventListener("keydown", handleGlobalKeydown);
      stopSimAuto();
      stopArenaTimers();
      stopDrillTimer();
    };
  },
};
