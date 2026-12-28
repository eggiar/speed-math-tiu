// Modul #0: Refleks Perkalian & Pembagian Kilat (1–10)
// Fokus: Jangan hafal 100 kotak — kuasai 3 trik + 15 pasangan inti sampai otomatis.
import { renderCoachCard } from "../coach.js";

const CORE_NUMS = [3, 4, 6, 7, 8];

function getUniquePairs(predicate) {
  const list = [];
  for (let a = 2; a <= 9; a++) {
    for (let b = a; b <= 9; b++) {
      if (predicate(a, b)) list.push([a, b]);
    }
  }
  return list;
}

const CORE_15_PAIRS = getUniquePairs(
  (a, b) => CORE_NUMS.includes(a) && CORE_NUMS.includes(b)
);

const PAIR_SCOPES = {
  t34: {
    label: "×3 & ×4",
    pairs: getUniquePairs((a, b) => (a === 3 || b === 3 || a === 4 || b === 4) && a >= 2 && b <= 9),
  },
  t67: {
    label: "×6 & ×7",
    pairs: getUniquePairs((a, b) => (a === 6 || b === 6 || a === 7 || b === 7) && a >= 3 && b <= 9),
  },
  t89: {
    label: "×8 & ×9",
    pairs: getUniquePairs((a, b) => (a === 8 || b === 8 || a === 9 || b === 9) && a >= 3 && b <= 9),
  },
  core15: {
    label: "15 Inti Tersulit (3,4,6,7,8)",
    pairs: CORE_15_PAIRS,
  },
  mixed: {
    label: "Campur 2–9",
    pairs: getUniquePairs((a, b) => a >= 2 && b <= 9),
  },
};

function getCellCategory(a, b) {
  if (a === 1 || b === 1 || a === 2 || b === 2 || a === 5 || b === 5 || a === 10 || b === 10) {
    return "easy";
  }
  if (a === 9 || b === 9) return "nine";
  if (a === b) return "sq";
  if (CORE_NUMS.includes(a) && CORE_NUMS.includes(b)) return "core";
  return "easy";
}

function getTrickForPair(a, b) {
  const lo = Math.min(a, b);
  const hi = Math.max(a, b);
  const prod = a * b;

  if (lo === 1) {
    return {
      title: "Identitas ×1",
      steps: `Semua angka dikali 1 tetap dirinya sendiri → ${prod}.`,
      short: `Tetap ${hi}`,
    };
  }
  if (lo === 2) {
    return {
      title: "Cukup Gandakan (×2)",
      steps: `${hi} + ${hi} = ${prod}. Ini refleks harian!`,
      short: `${hi} + ${hi}`,
    };
  }
  if (hi === 10) {
    return {
      title: "Tempel Nol (×10)",
      steps: `Angka ${lo} tinggal ditempel 0 di belakang → ${prod}.`,
      short: `${lo}0`,
    };
  }
  if (lo === 5) {
    return {
      title: "Separuh dari ×10",
      steps: `${hi} × 10 = ${hi * 10}, bagi 2 → ${prod}. (Atau hitung kelipatan 5.)`,
      short: `(${hi}×10) ÷ 2`,
    };
  }
  if (hi === 9) {
    const tens = lo - 1;
    const ones = 9 - tens;
    return {
      title: "Trik Sakti ×9",
      steps: `Angka depannya (${lo} − 1) = ${tens}. Biar jumlah digit jadi 9, belakangnya (9 − ${tens}) = ${ones} → ${prod}. Atau: (${lo} × 10) − ${lo} = ${lo * 10} − ${lo} = ${prod}.`,
      short: `${lo}×10 − ${lo}`,
    };
  }
  if (lo === 7 && hi === 8) {
    return {
      title: "Trik Urutan 5-6-7-8!",
      steps: `Paling gampang sedunia: 56 = 7 × 8 (urutan 5, 6, 7, 8!). Cek lewat ×5: (5 × 8) + (2 × 8) = 40 + 16 = 56.`,
      short: `5-6-7-8 → 56 (40+16)`,
    };
  }
  if (lo === 6 && hi === 8) {
    return {
      title: "Trik Genap ×8 (atau ×5 + 1×)",
      steps: `(5 × 8) + 8 = 40 + 8 = 48. Atau ingat: 6 × 8 berakhiran sama dengan 8 (48).`,
      short: `5×8 + 8`,
    };
  }
  if (lo === 6 && hi === 7) {
    return {
      title: "Pecah lewat ×5",
      steps: `(5 × 7) + 7 = 35 + 7 = 42. Atau (6 × 6) + 6 = 36 + 6 = 42.`,
      short: `35 + 7`,
    };
  }
  if (lo === 7 && hi === 7) {
    return {
      title: "Kembar 7 × 7",
      steps: `Pecah: (5 × 7) + (2 × 7) = 35 + 14 = 49. (Langganan luas/kuadrat Fisika!)`,
      short: `35 + 14`,
    };
  }
  if (lo === 8 && hi === 8) {
    return {
      title: "Kembar 8 × 8 (Kunci Modul #1A!)",
      steps: `Gandakan 3 kali dari 8: 8 → 16 → 32 → 64. Wajib lengket karena 64 ÷ 8 = 8!`,
      short: `16 → 32 → 64`,
    };
  }
  if (lo === 6 && hi === 6) {
    return {
      title: "Kembar 6 × 6",
      steps: `Pecah: (5 × 6) + 6 = 30 + 6 = 36.`,
      short: `30 + 6`,
    };
  }
  if (lo === 4 && hi === 4) {
    return {
      title: "Kembar 4 × 4",
      steps: `Gandakan 2 kali dari 4: 4 → 8 → 16.`,
      short: `4 → 8 → 16`,
    };
  }
  if (lo === 3 && hi === 3) {
    return {
      title: "Kembar 3 × 3",
      steps: `3 + 3 + 3 = 9.`,
      short: `3 + 3 + 3`,
    };
  }
  if (lo === 4) {
    return {
      title: "Trik ×4 = Gandakan 2×",
      steps: `${hi} × 2 = ${hi * 2}, gandakan lagi → ${hi * 2} + ${hi * 2} = ${prod}.`,
      short: `${hi} → ${hi * 2} → ${prod}`,
    };
  }
  if (hi === 8) {
    return {
      title: "Trik ×8 = Gandakan 3×",
      steps: `${lo} → ${lo * 2} → ${lo * 4} → ${prod}.`,
      short: `${lo}→${lo * 2}→${lo * 4}→${prod}`,
    };
  }
  if (lo === 3) {
    return {
      title: "Trik ×3 = Gandakan + Tambah 1×",
      steps: `(${hi} × 2) + ${hi} = ${hi * 2} + ${hi} = ${prod}.`,
      short: `${hi * 2} + ${hi}`,
    };
  }

  return {
    title: "Pecah lewat ×5",
    steps: `(5 × ${hi}) + (${lo - 5} × ${hi}) = ${5 * hi} + ${(lo - 5) * hi} = ${prod}.`,
    short: `${5 * hi} + ${(lo - 5) * hi}`,
  };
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

function buildSmartDistractors(answer, a, b, isDiv) {
  const set = new Set();
  const candidates = isDiv
    ? [answer - 1, answer + 1, answer - 2, answer + 2, b, answer + 3]
    : [
        answer + a,
        answer - a,
        answer + b,
        answer - b,
        answer + 10,
        answer - 10,
        answer + 2,
        answer - 2,
        answer + 4,
        answer - 4,
      ];

  for (const c of shuffle(candidates)) {
    if (c > 0 && c !== answer && Number.isInteger(c)) {
      set.add(c);
    }
    if (set.size >= 3) break;
  }
  let fallback = 1;
  while (set.size < 3) {
    const cand = Math.max(1, answer + fallback * (isDiv ? 1 : 2));
    if (cand !== answer) set.add(cand);
    fallback += 1;
  }
  return shuffle([answer, ...Array.from(set).slice(0, 3)]);
}

function createDrillItem(mode, scope, forcedKey = null, lastKey = null, isRequeue = false) {
  const scopeInfo = PAIR_SCOPES[scope] || PAIR_SCOPES.core15;
  const pool = scopeInfo.pairs;
  let pair;

  if (forcedKey) {
    const [fa, fb] = forcedKey.split("x").map(Number);
    pair = Number.isFinite(fa) && Number.isFinite(fb) ? [fa, fb] : pickRandom(pool);
  } else {
    pair = pickRandom(pool);
    let guard = 0;
    while (`${pair[0]}x${pair[1]}` === lastKey && pool.length > 1 && guard < 20) {
      pair = pickRandom(pool);
      guard += 1;
    }
  }

  // Acak urutan tampilan agar 6×8 dan 8×6 sama-sama terlatih
  const flip = Math.random() < 0.5;
  const x = flip ? pair[1] : pair[0];
  const y = flip ? pair[0] : pair[1];
  const prod = x * y;
  const key = `${Math.min(x, y)}x${Math.max(x, y)}`;
  const trick = getTrickForPair(x, y);

  if (mode === "div") {
    return {
      mode,
      key,
      a: x,
      b: y,
      prod,
      answer: x,
      prompt: `${prod} ÷ ${y} = ?`,
      tag: `Pembagian Balik · Kebalikan ×${y}`,
      hintText: `Tanya diri sendiri: ${y} × berapa = ${prod}? (${trick.short})`,
      breakdown: `${prod} ÷ ${y} = ${x} (karena ${x} × ${y} = ${prod})`,
      isRequeue,
    };
  }

  return {
    mode,
    key,
    a: x,
    b: y,
    prod,
    answer: prod,
    prompt: `${x} × ${y} = ?`,
    tag: mode === "recognize" ? "Mode 1 · Tebak Pilihan (1–4)" : "Mode 2 · Ketik Jawaban",
    hintText: `Trik: ${trick.short}`,
    breakdown: `${x} × ${y} = ${prod} · (${trick.short})`,
    choices: mode === "recognize" ? buildSmartDistractors(prod, x, y, false) : null,
    isRequeue,
  };
}

export const mod00 = {
  id: "mod-00",
  shortLabel: "0",
  kicker: "Fondasi #0 · Senjata Dasar",
  title: "Refleks Perkalian & Pembagian 1–10",
  subtitle: "Nggak usah hafal 100 kotak — kuasai 3 trik & 15 pasangan inti sampai otomatis sebelum balik ke Pecahan Istimewa.",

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
    let activeTab = "visual"; // visual | arena
    let matrixFilter = "core"; // all | easy | nine | sq | core
    let selectedA = 7;
    let selectedB = 8;

    // Arena Drilling state
    let arenaMode = "recognize"; // recognize | calc | div
    let arenaScope = "core15"; // t34 | t67 | t89 | core15 | mixed
    let arenaLength = 12;
    let arenaPhase = "setup"; // setup | active | summary
    let arenaAutoFocusMode = true;
    let arenaQueue = [];
    let arenaCurrent = null;
    let arenaLastKey = null;
    let arenaStreak = 0;
    let arenaMaxStreak = 0;
    let arenaRequeuedCount = 0;
    let arenaRecords = [];
    let arenaHintUsed = false;
    let arenaFeedback = null;
    let arenaQStartedAt = 0;
    let arenaQPausedAccumMs = 0;
    let arenaPauseStartedAt = null;
    let arenaPaceInterval = null;
    let arenaAutoNextTimer = null;
    let arenaNudgeText = "";
    let arenaSaveState = null;

    const MAX_REQUEUES = 6;
    const TABS = [
      { id: "visual", num: "1", label: "Peta 15 Inti & Trik" },
      { id: "arena", num: "2", label: "⚡ Arena Drilling" },
    ];

    function stopTimers() {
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
      if (arenaMode === "recognize") return 5;
      if (arenaMode === "div") return 8;
      return 7;
    }

    function getQElapsedMs() {
      if (!arenaQStartedAt) return 0;
      const pauseExtra = arenaPauseStartedAt ? Date.now() - arenaPauseStartedAt : 0;
      return Math.max(0, Date.now() - arenaQStartedAt - arenaQPausedAccumMs - pauseExtra);
    }

    function handleGlobalKeydown(e) {
      if (activeTab !== "arena" || arenaPhase !== "active" || arenaMode !== "recognize") return;
      const tag = (document.activeElement?.tagName || "").toLowerCase();
      if (tag === "input" || tag === "textarea" || tag === "select") return;

      if (arenaFeedback) {
        if (!arenaFeedback.ok && e.key === "Enter") {
          e.preventDefault();
          loadNextQuestion();
        }
        return;
      }

      if (["1", "2", "3", "4"].includes(e.key) && arenaCurrent?.choices) {
        const chosen = arenaCurrent.choices[Number(e.key) - 1];
        if (chosen !== undefined) {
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
            "Eh, barusan mampir ke tab sebelah ya? Timer saya jeda biar adil — kunci fokus lagi, streak-mu masih aman!";
          renderBody();
        }
      }
    });

    function switchTab(tabId) {
      stopTimers();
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

    /* ==================== TAB 1: VISUAL & TRIK ==================== */
    function renderVisualTab() {
      const wrap = document.createElement("div");
      wrap.className = "stack";

      const intro = document.createElement("div");
      intro.className = "card card-tint";
      intro.innerHTML = `
        <h2 class="card-title">🎯 Berhenti Menghafal 100 Kotak!</h2>
        <p class="card-desc">
          Melihat tabel perkalian 1–10 itu rasanya memang bikin penuh di kepala — padahal yang perlu dihafal serius cuma sedikit!
          Padahal setelah dibuang yang gampang (<strong>×1, ×2, ×5, ×10</strong>), trik jari (<strong>×9</strong>), dan pasangan kembarannya (<code>7×8 = 8×7</code>), yang benar-benar bikin macet cuma <strong>15 kotak oranye</strong>.
        </p>
      `;
      wrap.appendChild(intro);

      // 3 TRIK SAKTI
      const tricks = document.createElement("div");
      tricks.className = "card";
      tricks.innerHTML = `
        <h2 class="card-title">🔑 3 Trik Sakti Biar Nggak Hafal Mati</h2>
        <div class="trick-grid-3">
          <div class="trick-box eighths">
            <div class="trick-head" style="color:var(--primary);">1. Trik ×4 &amp; ×8 (Gandakan!)</div>
            <ul class="trick-list">
              <li><strong>×4</strong> = kali 2 lalu kali 2 lagi.<br><span style="color:var(--muted)">Contoh: 4×7 → 7 → 14 → <strong>28</strong></span></li>
              <li><strong>×8</strong> = gandakan 3 kali.<br><span style="color:var(--muted)">Contoh: 8×8 → 8 → 16 → 32 → <strong>64</strong></span></li>
            </ul>
          </div>
          <div class="trick-box sixths">
            <div class="trick-head" style="color:var(--teal);">2. Trik ×9 (Kurang 1, Jumlah 9)</div>
            <ul class="trick-list">
              <li><strong>Depan</strong> = angka pengali − 1</li>
              <li><strong>Belakang</strong> = biar jumlahnya jadi 9</li>
              <li><span style="color:var(--muted)">Contoh: 9×7 → depan <strong>6</strong>, belakang <strong>3</strong> → <strong>63</strong></span></li>
            </ul>
          </div>
          <div class="trick-box">
            <div class="trick-head" style="color:var(--ink);">3. Pecah Lewat ×5</div>
            <ul class="trick-list">
              <li><strong>×6</strong> = (×5) + 1×<br><span style="color:var(--muted)">6×7 = 35 + 7 = <strong>42</strong></span></li>
              <li><strong>×7</strong> = (×5) + 2×<br><span style="color:var(--muted)">7×7 = 35 + 14 = <strong>49</strong></span></li>
              <li><strong>7×8</strong> = urutan <strong>5-6-7-8</strong> → <strong>56</strong>!</li>
            </ul>
          </div>
        </div>
      `;
      wrap.appendChild(tricks);

      // INTERACTIVE 10x10 MATRIX
      const matrixCard = document.createElement("div");
      matrixCard.className = "card";
      const curTrick = getTrickForPair(selectedA, selectedB);
      const curCat = getCellCategory(selectedA, selectedB);
      const catBadge =
        curCat === "core"
          ? `<span class="tag tag-sedang">15 Inti Wajib</span>`
          : curCat === "nine"
          ? `<span class="tag tag-live">Trik ×9</span>`
          : curCat === "sq"
          ? `<span class="tag tag-sedang">Kuadrat Kembar</span>`
          : `<span class="tag tag-done">Sudah Gampang</span>`;

      matrixCard.innerHTML = `
        <div style="display:flex;flex-wrap:wrap;justify-content:space-between;align-items:center;gap:10px;">
          <div>
            <h2 class="card-title" style="margin-bottom:4px;">🧩 Peta Perkalian Interaktif (Klik Kotaknya!)</h2>
            <p class="card-desc">Sorot kelompok tertentu lalu klik angka mana saja untuk melihat jalan pintasnya.</p>
          </div>
        </div>

        <div class="pill-row" id="mul-filter-row" style="margin-top:12px;"></div>

        <div class="mul-scroll">
          <div class="mul-matrix" id="mul-matrix"></div>
        </div>

        <div class="readout-box-mul">
          <div class="readout-tile" style="display:flex;align-items:center;justify-content:space-between;gap:12px;flex-wrap:wrap;">
            <div>
              <div class="readout-label" style="display:flex;align-items:center;gap:8px;">
                <span>Bedah Cepat</span>${catBadge}
              </div>
              <div class="readout-value tabular" style="color:var(--primary);font-size:30px;">
                ${selectedA} × ${selectedB} = ${selectedA * selectedB}
              </div>
            </div>
            <div style="text-align:right;font-size:13px;color:var(--muted);" class="tabular">
              <div>Kebalikannya (Modal Modul #1A):</div>
              <strong style="color:var(--teal);font-size:15px;">${selectedA * selectedB} ÷ ${selectedB} = ${selectedA}</strong>
            </div>
          </div>
          <div class="note-line">
            <strong>${curTrick.title}:</strong> ${curTrick.steps}
          </div>
        </div>

        <div style="margin-top:14px;display:flex;flex-wrap:wrap;justify-content:flex-end;gap:10px;">
          <button id="jump-core-drill" class="btn btn-primary" type="button">
            ⚡ Latih 15 Inti (Mode 1 · Pilihan 1–4) →
          </button>
        </div>
      `;

      const filterRow = matrixCard.querySelector("#mul-filter-row");
      const filters = [
        { id: "core", label: "Sorot 15 Inti (×3,4,6,7,8)" },
        { id: "sq", label: "Kembar (a×a)" },
        { id: "nine", label: "Trik ×9" },
        { id: "easy", label: "Sudah Gampang" },
        { id: "all", label: "Semua Warna" },
      ];
      filters.forEach((f) => {
        const pill = document.createElement("button");
        pill.type = "button";
        pill.className = "pick-pill" + (matrixFilter === f.id ? " active" : "");
        pill.textContent = f.label;
        pill.addEventListener("click", () => {
          matrixFilter = f.id;
          renderBody();
        });
        filterRow.appendChild(pill);
      });

      const grid = matrixCard.querySelector("#mul-matrix");
      // Header corner + 1..10
      const corner = document.createElement("div");
      corner.className = "mul-hdr";
      corner.textContent = "×";
      grid.appendChild(corner);
      for (let c = 1; c <= 10; c++) {
        const hdr = document.createElement("div");
        hdr.className = "mul-hdr tabular";
        hdr.textContent = String(c);
        grid.appendChild(hdr);
      }

      for (let r = 1; r <= 10; r++) {
        const rowHdr = document.createElement("div");
        rowHdr.className = "mul-hdr tabular";
        rowHdr.textContent = String(r);
        grid.appendChild(rowHdr);

        for (let c = 1; c <= 10; c++) {
          const btn = document.createElement("button");
          btn.type = "button";
          const cat = getCellCategory(r, c);
          const isMirroredDup = r > c && cat === "core";
          const isMatch =
            matrixFilter === "all" ||
            (matrixFilter === "core" && (cat === "core" || (cat === "sq" && CORE_NUMS.includes(r)))) ||
            matrixFilter === cat;
          const isSelected = r === selectedA && c === selectedB;

          btn.className = `mul-cell tabular cat-${cat}` + (isMatch ? "" : " dim") + (isMirroredDup && matrixFilter === "core" ? " mirror" : "") + (isSelected ? " active" : "");
          btn.textContent = String(r * c);
          btn.title = `${r} × ${c} = ${r * c}`;
          btn.addEventListener("click", () => {
            selectedA = r;
            selectedB = c;
            renderBody();
          });
          grid.appendChild(btn);
        }
      }

      matrixCard.querySelector("#jump-core-drill").addEventListener("click", () => {
        arenaMode = "recognize";
        arenaScope = "core15";
        arenaLength = 12;
        arenaPhase = "setup";
        switchTab("arena");
      });

      wrap.appendChild(matrixCard);
      return wrap;
    }

    /* ==================== TAB 2: ARENA DRILLING ==================== */
    function startPaceTimer() {
      if (arenaPaceInterval) clearInterval(arenaPaceInterval);
      const paceTarget = getPaceTarget();
      arenaPaceInterval = setInterval(() => {
        if (activeTab !== "arena" || arenaPhase !== "active" || arenaFeedback) return;
        const elapsedSec = getQElapsedMs() / 1000;
        const pct = Math.min(100, (elapsedSec / paceTarget) * 100);
        const fill = rootContainer.querySelector("#m0-pace-fill");
        const clock = rootContainer.querySelector("#m0-pace-clock");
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

    function loadNextQuestion() {
      stopTimers();
      if (arenaQueue.length === 0) {
        finishSprint();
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
      startPaceTimer();
      if (arenaMode !== "recognize") {
        requestAnimationFrame(() => {
          const inp = rootContainer.querySelector("#m0-answer");
          if (inp) inp.focus();
        });
      }
    }

    function startSprint() {
      stopTimers();
      arenaQueue = [];
      let prevKey = null;
      for (let i = 0; i < arenaLength; i++) {
        const item = createDrillItem(arenaMode, arenaScope, null, prevKey, false);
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

      if (arenaAutoFocusMode) setHyperfocus(true);
      loadNextQuestion();
    }

    function requeueCurrent() {
      if (arenaRequeuedCount >= MAX_REQUEUES) return "";
      const twin = createDrillItem(arenaMode, arenaScope, arenaCurrent.key, null, true);
      const insertPos = Math.min(arenaQueue.length, 2);
      arenaQueue.splice(insertPos, 0, twin);
      arenaRequeuedCount += 1;
      return " · Muncul lagi 2 kartu ke depan!";
    }

    function submitRecogChoice(chosen) {
      if (!arenaCurrent || arenaFeedback || arenaMode !== "recognize") return;
      stopTimers();
      const elapsedSec = Number((getQElapsedMs() / 1000).toFixed(1));
      const isCorrect = Number(chosen) === arenaCurrent.answer;

      arenaRecords.push({
        key: arenaCurrent.key,
        label: `${arenaCurrent.a}×${arenaCurrent.b}`,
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
          chosenChoice: chosen,
          elapsedSec,
          text: isMilestone
            ? `🔥 COMBO ${arenaStreak}×! ${elapsedSec} dtk · ${arenaCurrent.breakdown}`
            : `✓ TEPAT! ${elapsedSec} dtk · ${arenaCurrent.breakdown}`,
        };
        renderBody();
        arenaAutoNextTimer = setTimeout(loadNextQuestion, 580);
      } else {
        arenaStreak = 0;
        playSfx("wrong");
        const rq = requeueCurrent();
        arenaFeedback = {
          ok: false,
          chosenChoice: chosen,
          elapsedSec,
          text: `✕ Belum tepat (${chosen}). ${arenaCurrent.breakdown}${rq}`,
        };
        renderBody();
        requestAnimationFrame(() => {
          const btn = rootContainer.querySelector("#m0-next-btn");
          if (btn) btn.focus();
        });
      }
    }

    function revealHint() {
      if (!arenaCurrent || arenaFeedback || arenaHintUsed) return;
      arenaHintUsed = true;
      renderBody();
      requestAnimationFrame(() => {
        const inp = rootContainer.querySelector("#m0-answer");
        if (inp) inp.focus();
      });
    }

    function submitTypedAnswer(raw) {
      if (!arenaCurrent || arenaFeedback || arenaMode === "recognize") return;
      const cleaned = String(raw || "").trim();
      const num = Number(cleaned);
      if (!cleaned || !Number.isFinite(num)) {
        showToast("Ketik angka jawabannya dulu, lalu tekan Enter!");
        const inp = rootContainer.querySelector("#m0-answer");
        if (inp) inp.focus();
        return;
      }

      stopTimers();
      const elapsedSec = Number((getQElapsedMs() / 1000).toFixed(1));
      const isCorrect = Math.abs(num - arenaCurrent.answer) < 0.001;
      const cleanPass = isCorrect && !arenaHintUsed;

      arenaRecords.push({
        key: arenaCurrent.key,
        label: arenaMode === "div" ? `${arenaCurrent.prod}÷${arenaCurrent.b}` : `${arenaCurrent.a}×${arenaCurrent.b}`,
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
          elapsedSec,
          text: isMilestone
            ? `🔥 COMBO ${arenaStreak}×! ${elapsedSec} dtk · ${arenaCurrent.breakdown}`
            : `✓ MANTAP! ${elapsedSec} dtk · ${arenaCurrent.breakdown}`,
        };
        renderBody();
        arenaAutoNextTimer = setTimeout(loadNextQuestion, 600);
      } else {
        arenaStreak = 0;
        playSfx("wrong");
        const rq = requeueCurrent();
        arenaFeedback = {
          ok: false,
          elapsedSec,
          text: isCorrect
            ? `⚠ Benar tapi pakai intipan (${elapsedSec} dtk). ${arenaCurrent.breakdown}${rq}`
            : `✕ Meleset (kamu jawab ${num}). ${arenaCurrent.breakdown}${rq}`,
        };
        renderBody();
        requestAnimationFrame(() => {
          const btn = rootContainer.querySelector("#m0-next-btn");
          if (btn) btn.focus();
        });
      }
    }

    async function finishSprint() {
      stopTimers();
      arenaPhase = "summary";
      playSfx("finish");

      const firstPass = arenaRecords.filter((r) => !r.isRequeue);
      const cleanCount = firstPass.filter((r) => r.cleanPass).length;
      const accuracyPct = firstPass.length > 0 ? Math.round((cleanCount / firstPass.length) * 100) : 0;
      const totalSeconds = Number(arenaRecords.reduce((s, r) => s + r.elapsedSec, 0).toFixed(1));
      const avgSeconds = arenaRecords.length > 0 ? Number((totalSeconds / arenaRecords.length).toFixed(1)) : 0;
      const slowThreshold = getPaceTarget();

      const weakMap = new Map();
      for (const r of arenaRecords) {
        const entry = weakMap.get(r.key) || { pair: r.label, key: r.key, misses: 0, maxSec: 0 };
        if (!r.cleanPass) entry.misses += 1;
        if (r.elapsedSec > entry.maxSec) entry.maxSec = r.elapsedSec;
        weakMap.set(r.key, entry);
      }
      const weakPairs = Array.from(weakMap.values())
        .filter((e) => e.misses > 0 || e.maxSec > slowThreshold)
        .sort((a, b) => b.misses - a.misses || b.maxSec - a.maxSec);

      const payload = {
        moduleId: mod00.id,
        moduleTitle: mod00.title,
        action: `drilling-mul-${arenaMode}`,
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
        weakPairs,
      };

      arenaSaveState = { saving: true };
      renderBody();
      const res = await saveDrillResult(payload);
      arenaSaveState = res.ok ? { saving: false, ok: true } : { saving: false, ok: false, error: res.error };
      renderBody();
      if (res.ok) showToast("Rekor perkalian tersimpan ke memori/hasil-latihan.json!");
    }

    function renderArenaTab() {
      const wrap = document.createElement("div");
      wrap.className = "stack";

      // SETUP
      if (arenaPhase === "setup") {
        const card = document.createElement("div");
        card.className = "card";
        card.innerHTML = `
          <h2 class="card-title" style="font-size:21px;">⚡ Arena Drilling Perkalian &amp; Pembagian</h2>
          <p class="card-desc">
            Tangga aman buat otak: <strong>Mode 1 (Pilihan 1–4)</strong> → <strong>Mode 2 (Ketik, boleh [H])</strong> → <strong>Mode 3 (Pembagian Balik)</strong>.
          </p>

          <div class="mode-cards-3">
            <button id="m0-pick-recog" type="button" class="mode-card ${arenaMode === "recognize" ? "selected" : ""}">
              <span class="mode-card-title">🎯 Mode 1 · Pilihan (1–4)</span>
              <span class="mode-card-desc">Latih mata &amp; refleks cepat tanpa mengetik. Target ≤ 5 dtk/soal.</span>
            </button>
            <button id="m0-pick-calc" type="button" class="mode-card ${arenaMode === "calc" ? "selected" : ""}">
              <span class="mode-card-title">⚡ Mode 2 · Ketik Jawaban</span>
              <span class="mode-card-desc">Latih <em>free recall</em> tanpa pilihan. Blank? Pencet <strong>H</strong> buat intip trik!</span>
            </button>
            <button id="m0-pick-div" type="button" class="mode-card ${arenaMode === "div" ? "selected" : ""}">
              <span class="mode-card-title">➗ Mode 3 · Pembagian Balik</span>
              <span class="mode-card-desc">Soal <code>56 ÷ 8 = ?</code> — jembatan langsung ke Modul #1A!</span>
            </button>
          </div>

          <div class="arena-setup-grid">
            <div class="control-group">
              <div class="control-label">Jumlah Soal Sprint</div>
              <div class="pill-row" id="m0-len-pills" style="margin-bottom:0;"></div>
            </div>
            <div class="control-group">
              <div class="control-label">Fokus Tabel</div>
              <div class="pill-row" id="m0-scope-pills" style="margin-bottom:0;"></div>
            </div>
          </div>

          <div style="margin-top:16px;display:flex;flex-wrap:wrap;align-items:center;justify-content:space-between;gap:12px;">
            <label class="toggle-check">
              <input id="m0-auto-hf" type="checkbox" ${arenaAutoFocusMode ? "checked" : ""} />
              <span>Otomatis aktifkan Mode Hyperfocus</span>
            </label>
            <button id="m0-start-btn" class="btn btn-primary" type="button" style="padding:12px 22px;font-size:15px;">
              ⚡ Mulai Sprint Sekarang →
            </button>
          </div>
        `;

        card.querySelector("#m0-pick-recog").addEventListener("click", () => {
          arenaMode = "recognize";
          renderBody();
        });
        card.querySelector("#m0-pick-calc").addEventListener("click", () => {
          arenaMode = "calc";
          renderBody();
        });
        card.querySelector("#m0-pick-div").addEventListener("click", () => {
          arenaMode = "div";
          renderBody();
        });

        const lenWrap = card.querySelector("#m0-len-pills");
        [10, 12, 15, 20].forEach((len) => {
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

        const scopeWrap = card.querySelector("#m0-scope-pills");
        Object.entries(PAIR_SCOPES).forEach(([id, info]) => {
          const pill = document.createElement("button");
          pill.type = "button";
          pill.className = "pick-pill" + (arenaScope === id ? " active-teal" : "");
          pill.textContent = info.label;
          pill.addEventListener("click", () => {
            arenaScope = id;
            renderBody();
          });
          scopeWrap.appendChild(pill);
        });

        card.querySelector("#m0-auto-hf").addEventListener("change", (e) => {
          arenaAutoFocusMode = e.target.checked;
        });
        card.querySelector("#m0-start-btn").addEventListener("click", startSprint);

        wrap.appendChild(card);
        return wrap;
      }

      // SUMMARY
      if (arenaPhase === "summary") {
        const firstPass = arenaRecords.filter((r) => !r.isRequeue);
        const cleanCount = firstPass.filter((r) => r.cleanPass).length;
        const accuracyPct = firstPass.length > 0 ? Math.round((cleanCount / firstPass.length) * 100) : 0;
        const totalSeconds = Number(arenaRecords.reduce((s, r) => s + r.elapsedSec, 0).toFixed(1));
        const avgSeconds = arenaRecords.length > 0 ? Number((totalSeconds / arenaRecords.length).toFixed(1)) : 0;
        const slowThreshold = getPaceTarget();

        const weakMap = new Map();
        for (const r of arenaRecords) {
          const entry = weakMap.get(r.key) || { pair: r.label, key: r.key, misses: 0, maxSec: 0 };
          if (!r.cleanPass) entry.misses += 1;
          if (r.elapsedSec > entry.maxSec) entry.maxSec = r.elapsedSec;
          weakMap.set(r.key, entry);
        }
        const weakList = Array.from(weakMap.values())
          .filter((e) => e.misses > 0 || e.maxSec > slowThreshold)
          .sort((a, b) => b.misses - a.misses || b.maxSec - a.maxSec);

        const saveLabel = !arenaSaveState || arenaSaveState.saving
          ? "Menyimpan rekor ke memori..."
          : arenaSaveState.ok
          ? "✓ Tersimpan otomatis ke memori/hasil-latihan.json"
          : `⚠ Gagal simpan: ${arenaSaveState.error}`;

        const nextLabel =
          arenaMode === "recognize"
            ? "Naik ke Mode 2 · Ketik Jawaban →"
            : arenaMode === "calc"
            ? "Naik ke Mode 3 · Pembagian Balik →"
            : "Ulangi Campur 2–9 →";

        const summary = document.createElement("div");
        summary.className = "card";
        summary.innerHTML = `
          <h2 class="card-title" style="font-size:22px;">🏁 Sprint Selesai!</h2>
          <p class="card-desc">Target lulus pelatih: akurasi murni <strong>≥ 90%</strong> tanpa intipan <code>[H]</code>.</p>

          <div class="summary-grid" style="margin-top:14px;">
            <div class="summary-tile">
              <div class="readout-label">Akurasi Murni</div>
              <div class="summary-val tabular" style="color:${accuracyPct >= 90 ? "var(--success)" : accuracyPct >= 75 ? "var(--warn)" : "var(--danger)"};">${accuracyPct}%</div>
              <div style="font-size:12px;color:var(--muted);">${cleanCount}/${firstPass.length} bersih</div>
            </div>
            <div class="summary-tile">
              <div class="readout-label">Rata-rata / Soal</div>
              <div class="summary-val tabular">${avgSeconds} dtk</div>
              <div style="font-size:12px;color:var(--muted);">total ${totalSeconds} dtk</div>
            </div>
            <div class="summary-tile">
              <div class="readout-label">Streak Terbaik</div>
              <div class="summary-val tabular" style="color:var(--primary);">🔥 ${arenaMaxStreak}×</div>
              <div style="font-size:12px;color:var(--muted);">berturut-turut</div>
            </div>
            <div class="summary-tile">
              <div class="readout-label">Diulang (Re-queue)</div>
              <div class="summary-val tabular">${arenaRequeuedCount}</div>
              <div style="font-size:12px;color:var(--muted);">soal penguat</div>
            </div>
          </div>

          <div style="margin-top:14px;">
            <div class="readout-label">Pasangan yang Perlu Diperkuat</div>
            <div id="m0-weak-chips" class="weakness-list"></div>
          </div>

          <div id="m0-coach-slot"></div>

          <div style="margin-top:14px;font-size:12.5px;font-weight:700;color:var(--muted);">${saveLabel}</div>

          <div class="actions-row" style="margin-top:16px;">
            <button id="m0-again-btn" class="btn btn-primary" type="button">↻ Ulangi Sprint Ini</button>
            <button id="m0-smart-next" class="btn btn-teal" type="button">${nextLabel}</button>
            <button id="m0-copy-btn" class="btn btn-outline" type="button">📋 Salin Ringkasan</button>
          </div>
        `;

        const coachSlot = summary.querySelector("#m0-coach-slot");
        if (coachSlot) {
          coachSlot.appendChild(
            renderCoachCard({
              moduleId: mod00.id,
              mode: arenaMode,
              scope: arenaScope,
              accuracyPct,
              avgSecondsPerQ: avgSeconds,
              weakPairs: weakList,
            })
          );
        }

        const chips = summary.querySelector("#m0-weak-chips");
        if (weakList.length === 0) {
          const ok = document.createElement("span");
          ok.className = "tag tag-done";
          ok.style.padding = "5px 12px";
          ok.style.fontSize = "12.5px";
          ok.textContent = "Nol titik lemah! Semua angka mulus & cepat.";
          chips.appendChild(ok);
        } else {
          weakList.forEach((w) => {
            const chip = document.createElement("span");
            chip.className = "weak-chip" + (w.misses === 0 ? " slow" : "");
            chip.textContent =
              w.misses > 0
                ? `${w.pair} · meleset ${w.misses}×`
                : `${w.pair} · agak lambat (${w.maxSec} dtk)`;
            chips.appendChild(chip);
          });
        }

        summary.querySelector("#m0-again-btn").addEventListener("click", () => {
          arenaPhase = "setup";
          renderBody();
        });
        summary.querySelector("#m0-smart-next").addEventListener("click", () => {
          if (arenaMode === "recognize") {
            arenaMode = "calc";
          } else if (arenaMode === "calc") {
            arenaMode = "div";
          } else {
            arenaScope = "mixed";
          }
          arenaPhase = "setup";
          renderBody();
        });
        summary.querySelector("#m0-copy-btn").addEventListener("click", () => {
          const text = [
            `Hasil Drilling Fondasi #0 — ${arenaMode} (${arenaScope}, ${arenaLength} soal)`,
            `- Akurasi murni: ${accuracyPct}% (${cleanCount}/${firstPass.length})`,
            `- Rata-rata: ${avgSeconds} dtk/soal (total ${totalSeconds} dtk)`,
            `- Streak terbaik: ${arenaMaxStreak}x`,
            `- Titik lemah: ${weakList.length ? weakList.map((w) => `${w.pair} (${w.misses} miss, max ${w.maxSec}s)`).join(", ") : "tidak ada"}`,
          ].join("\n");
          copyText(text);
        });

        wrap.appendChild(summary);
        return wrap;
      }

      // ACTIVE SCREEN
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
          <button id="m0-abort-btn" class="link-btn" type="button" style="color:var(--muted);">Berhenti</button>
        </div>
        <div class="arena-progress-track">
          <div class="arena-progress-fill" style="width:${pctDone}%"></div>
        </div>
      `;
      hud.querySelector("#m0-abort-btn").addEventListener("click", () => {
        stopTimers();
        arenaPhase = "setup";
        renderBody();
      });
      wrap.appendChild(hud);

      if (arenaNudgeText) {
        const nudge = document.createElement("div");
        nudge.className = "distraction-banner";
        nudge.innerHTML = `<span>${arenaNudgeText}</span><button id="m0-nudge-close" class="btn btn-outline" type="button" style="padding:4px 10px;font-size:12px;">Siap!</button>`;
        nudge.querySelector("#m0-nudge-close").addEventListener("click", () => {
          arenaNudgeText = "";
          renderBody();
          if (arenaMode !== "recognize") {
            requestAnimationFrame(() => {
              const inp = rootContainer.querySelector("#m0-answer");
              if (inp) inp.focus();
            });
          }
        });
        wrap.appendChild(nudge);
      }

      const card = document.createElement("div");
      card.className = "arena-card";
      if (arenaFeedback) card.classList.add(arenaFeedback.ok ? "flash-ok" : "flash-err");

      const q = arenaCurrent;
      const elapsedSec = getQElapsedMs() / 1000;
      const pacePct = Math.min(100, (elapsedSec / paceTarget) * 100);
      const paceCls = elapsedSec > paceTarget ? "pace-over" : elapsedSec > paceTarget * 0.65 ? "pace-warn" : "";

      if (arenaMode === "recognize") {
        card.innerHTML = `
          <div class="pace-wrap">
            <div class="pace-meta tabular">
              <span>PACE TARGET</span>
              <span id="m0-pace-clock">${elapsedSec.toFixed(1)} dtk / target ${paceTarget} dtk</span>
            </div>
            <div class="pace-track">
              <div id="m0-pace-fill" class="pace-fill ${paceCls}" style="width:${pacePct.toFixed(1)}%"></div>
            </div>
          </div>

          <div class="arena-q-badge ${q.isRequeue ? "requeue" : ""}">
            ${q.isRequeue ? "↻ ULANG KELEMAHAN · " : ""}${q.tag}
          </div>

          <div class="arena-prompt tabular" style="font-size:52px;">${q.prompt}</div>
          <div class="choice-grid" id="m0-choices"></div>

          ${
            arenaFeedback
              ? `
                <div class="arena-feedback tabular">${arenaFeedback.text}</div>
                ${
                  arenaFeedback.ok
                    ? `<div style="font-size:12px;color:var(--muted);font-weight:700;">Lanjut otomatis...</div>`
                    : `<button id="m0-next-btn" class="btn btn-primary" type="button" style="padding:11px 22px;">Lanjut Kartu Berikutnya (Enter) →</button>`
                }
              `
              : ""
          }
        `;

        const grid = card.querySelector("#m0-choices");
        q.choices.forEach((choiceVal, idx) => {
          const btn = document.createElement("button");
          btn.type = "button";
          btn.className = "choice-btn tabular";
          btn.innerHTML = `<span class="keycap">${idx + 1}</span><span>${choiceVal}</span>`;

          if (arenaFeedback) {
            btn.disabled = true;
            if (choiceVal === q.answer) {
              btn.classList.add("choice-correct");
            } else if (choiceVal === arenaFeedback.chosenChoice && !arenaFeedback.ok) {
              btn.classList.add("choice-wrong");
            } else {
              btn.classList.add("choice-dim");
            }
          } else {
            btn.addEventListener("click", () => submitRecogChoice(choiceVal));
          }
          grid.appendChild(btn);
        });

        const nextBtn = card.querySelector("#m0-next-btn");
        if (nextBtn) nextBtn.addEventListener("click", loadNextQuestion);
      } else {
        card.innerHTML = `
          <div class="pace-wrap">
            <div class="pace-meta tabular">
              <span>PACE TARGET</span>
              <span id="m0-pace-clock">${elapsedSec.toFixed(1)} dtk / target ${paceTarget} dtk</span>
            </div>
            <div class="pace-track">
              <div id="m0-pace-fill" class="pace-fill ${paceCls}" style="width:${pacePct.toFixed(1)}%"></div>
            </div>
          </div>

          <div class="arena-q-badge ${q.isRequeue ? "requeue" : ""}">
            ${q.isRequeue ? "↻ ULANG KELEMAHAN · " : ""}${q.tag}
          </div>

          <div class="arena-prompt tabular" style="font-size:52px;">${q.prompt}</div>

          ${arenaHintUsed ? `<div class="arena-hint-chip tabular">💡 ${q.hintText}</div>` : ""}

          ${
            arenaFeedback
              ? `
                <div class="arena-feedback tabular">${arenaFeedback.text}</div>
                ${
                  arenaFeedback.ok
                    ? `<div style="font-size:12px;color:var(--muted);font-weight:700;">Lanjut otomatis...</div>`
                    : `<button id="m0-next-btn" class="btn btn-primary" type="button" style="padding:11px 22px;">Lanjut Soal Berikutnya (Enter) →</button>`
                }
              `
              : `
                <div class="arena-input-row">
                  <input id="m0-answer" class="arena-input tabular" type="text" inputmode="numeric" enterkeyhint="done" placeholder="ketik angka" autocomplete="off" />
                  <button id="m0-submit-btn" class="btn btn-primary" type="button" style="padding:13px 20px;font-size:15px;">Cek ↵</button>
                </div>
                <div class="arena-sub-actions">
                  <button id="m0-hint-btn" class="link-btn" type="button" ${arenaHintUsed ? "disabled" : ""}>
                    ${arenaHintUsed ? "Trik sudah dibuka" : "Intip Trik [H]"}
                  </button>
                  <span>·</span>
                  <span>Tekan <strong>Enter</strong> untuk cek super cepat</span>
                </div>
              `
          }
        `;

        if (arenaFeedback) {
          const nextBtn = card.querySelector("#m0-next-btn");
          if (nextBtn) nextBtn.addEventListener("click", loadNextQuestion);
        } else {
          const inp = card.querySelector("#m0-answer");
          const submitBtn = card.querySelector("#m0-submit-btn");
          const hintBtn = card.querySelector("#m0-hint-btn");
          submitBtn.addEventListener("click", () => submitTypedAnswer(inp.value));
          inp.addEventListener("keydown", (e) => {
            if (e.key === "Enter") {
              e.preventDefault();
              submitTypedAnswer(inp.value);
            } else if (e.key.toLowerCase() === "h" && inp.value.trim() === "") {
              e.preventDefault();
              revealHint();
            }
          });
          hintBtn.addEventListener("click", revealHint);
        }
      }

      wrap.appendChild(card);
      return wrap;
    }

    function renderBody() {
      rootContainer.replaceChildren();
      if (activeTab === "visual") {
        rootContainer.appendChild(renderVisualTab());
      } else {
        rootContainer.appendChild(renderArenaTab());
      }
    }

    renderTabs();
    renderBody();

    return () => {
      stopTimers();
      document.removeEventListener("keydown", handleGlobalKeydown);
    };
  },
};
