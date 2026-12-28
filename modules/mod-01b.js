// Modul #1B: Rasio, Perbandingan Senilai & Berbalik Nilai
// Senjata kembar buat soal cerita TIU Numerik & rumus proporsi Fisika SMA/SKB.
import { renderCoachCard } from "../coach.js";

const CLASSIFY_BANK = [
  { text: "Jarak tempuh kendaraan naik 2× lipat → bensin yang dibutuhkan?", type: "direct", why: "Makin jauh jarak, makin banyak bensin (↑↑ Senilai)." },
  { text: "Jumlah pekerja suatu proyek ditambah → lama hari selesai?", type: "inverse", why: "Makin banyak orang, pekerjaan makin cepat selesai (↑↓ Berbalik)." },
  { text: "Kecepatan kendaraan dinaikkan untuk jarak yang sama → waktu tempuh?", type: "inverse", why: "Makin cepat melaju, waktu tempuh makin singkat: s = v·t konstan (↑↓ Berbalik)." },
  { text: "Jumlah buku yang dibeli naik 3× lipat (harga satuan sama) → total biaya?", type: "direct", why: "Makin banyak barang, total bayar ikut naik (↑↑ Senilai)." },
  { text: "Pada hambatan R tetap (V = I·R), arus listrik I diperbesar → tegangan V?", type: "direct", why: "V sebanding dengan I jika R tetap (↑↑ Senilai)." },
  { text: "Pada gaya F tetap (F = m·a), massa benda m diperbesar → percepatan a?", type: "inverse", why: "Benda makin berat, makin lambat dipercepat: m·a konstan (↑↓ Berbalik)." },
  { text: "Banyak sapi/ayam di kandang bertambah (pakan total tetap) → berapa hari pakan habis?", type: "inverse", why: "Makin banyak yang makan, persediaan makin cepat habis (↑↓ Berbalik)." },
  { text: "Lama mesin pompa air menyala bertambah → volume air yang terkumpul?", type: "direct", why: "Makin lama nyala, makin banyak air terkumpul (↑↑ Senilai)." },
  { text: "Pada tegangan V tetap (V = I·R), hambatan R diperbesar → kuat arus I?", type: "inverse", why: "Hambatan makin besar, arus makin tercekik: I·R konstan (↑↓ Berbalik)." },
  { text: "Waktu tempuh mobil bertambah (kecepatan konstan) → jarak s yang ditempuh?", type: "direct", why: "s = v·t; v tetap, makin lama jalan makin jauh (↑↑ Senilai)." },
  { text: "Ukuran lubang pipa pengisian tandon diperbesar → waktu isi penuh?", type: "inverse", why: "Debit makin besar, waktu tunggu makin pendek (↑↓ Berbalik)." },
  { text: "Porsi gula dalam adonan kue (takaran per loyang tetap) → jumlah loyang?", type: "direct", why: "Loyang makin banyak, gula yang dipakai ikut naik (↑↑ Senilai)." },
];

// Soal Mastery Gate (Tab 4) — tidak boleh identik dengan generator Arena
const CAT_GATE_QUESTIONS = [
  {
    id: 1,
    tag: "TIU · Rasio Total",
    prompt: "Uang Ali dan Budi berbanding 3 : 5. Jika jumlah uang mereka Rp120 ribu, berapa ribu uang Budi?",
    expectedNum: 75,
    unitLabel: "ribu",
    hint: "Jumlah bagian = 3 + 5 = 8 kotak. Cari dulu 1 kotak = 120 ÷ 8, lalu kali porsi Budi (5).",
    solution: "Total 8 bagian = 120 → 1 bagian = 15 → Budi = 5 × 15 = 75 ribu.",
  },
  {
    id: 2,
    tag: "TIU · Rasio Selisih",
    prompt: "Perbandingan siswa laki-laki dan perempuan di kelas Fisika adalah 2 : 5. Jika selisihnya 18 siswa, berapa jumlah siswa laki-laki?",
    expectedNum: 12,
    unitLabel: "siswa",
    hint: "Ini yang diketahui SELISIH → selisih bagian = 5 − 2 = 3 kotak. Cari 1 kotak = 18 ÷ 3, lalu kali bagian laki-laki (2).",
    solution: "Selisih 3 bagian = 18 → 1 bagian = 6 → Laki-laki = 2 × 6 = 12 siswa.",
  },
  {
    id: 3,
    tag: "Senilai · Bensin & Jarak",
    prompt: "Sebuah mobil menghabiskan 6 liter bensin untuk menempuh jarak 72 km. Berapa km jarak yang dapat ditempuh dengan 10 liter bensin?",
    expectedNum: 120,
    unitLabel: "km",
    hint: "Senilai (↑↑): cari dulu 1 liter bisa berapa km (72 ÷ 6), lalu kalikan 10.",
    solution: "72 ÷ 6 = 12 km/liter → 10 × 12 = 120 km.",
  },
  {
    id: 4,
    tag: "Berbalik Nilai · Proyek Terhenti (CAT BKN)",
    prompt: "Suatu proyek direncanakan selesai dalam 20 hari oleh 12 pekerja. Setelah dikerjakan 5 hari, proyek terhenti 3 hari. Agar selesai tepat waktu, berapa pekerja TAMBAHAN yang dibutuhkan?",
    expectedNum: 3,
    unitLabel: "pekerja",
    hint: "Sisa kerja = 12 pekerja × (20 − 5) hari = 12 × 15. Sisa hari efektif = 15 − 3 = 12 hari. Cari total pekerja baru, lalu kurangi pekerja awal (12)!",
    solution: "Sisa beban = 12 × 15 = 180 orang-hari. Sisa waktu = 12 hari → butuh 180 ÷ 12 = 15 pekerja. Tambahan = 15 − 12 = 3 pekerja.",
  },
];

const PACE_CLASSIFY_SEC = 5;
const PACE_CALC_SEC = 12;
const ARENA_MAX_REQUEUES = 6;

function pick(arr) {
  return arr[Math.floor(Math.random() * arr.length)];
}

function normalizeNum(raw) {
  const cleaned = String(raw || "")
    .trim()
    .toLowerCase()
    .replace(/ribu|siswa|km|liter|hari|pekerja|orang|n|j|m\/s|m|kg|a|v/g, "")
    .replace(/\s+/g, "")
    .replace(/,/g, ".");
  if (!cleaned) return NaN;
  return Number(cleaned);
}

function generateRatioQuestion() {
  const isDiff = Math.random() < 0.45;
  const pairs = [
    [2, 3],
    [2, 5],
    [3, 4],
    [3, 5],
    [3, 7],
    [4, 5],
    [1, 4],
  ];
  const [a, b] = pick(pairs);
  const k = pick([4, 5, 6, 7, 8, 9, 10, 12, 15]);
  const askFirst = Math.random() < 0.5;
  const targetRatio = askFirst ? a : b;
  const targetName = askFirst ? "A" : "B";
  const ans = targetRatio * k;

  if (isDiff) {
    const diff = (b - a) * k;
    return {
      kind: "ratio",
      tag: "Rasio · Selisih",
      prompt: `A : B = ${a} : ${b}. Jika selisih (B − A) = ${diff}, nilai ${targetName}?`,
      answer: ans,
      hint: `Selisih kotak = ${b} − ${a} = ${b - a}. Cari 1 kotak = ${diff} ÷ ${b - a}, lalu × ${targetRatio}.`,
      solution: `1 kotak = ${diff} ÷ ${b - a} = ${k} → ${targetName} = ${targetRatio} × ${k} = ${ans}.`,
    };
  }
  const total = (a + b) * k;
  return {
    kind: "ratio",
    tag: "Rasio · Total",
    prompt: `A : B = ${a} : ${b}. Jika jumlah A + B = ${total}, nilai ${targetName}?`,
    answer: ans,
    hint: `Total kotak = ${a} + ${b} = ${a + b}. Cari 1 kotak = ${total} ÷ ${a + b}, lalu × ${targetRatio}.`,
    solution: `1 kotak = ${total} ÷ ${a + b} = ${k} → ${targetName} = ${targetRatio} × ${k} = ${ans}.`,
  };
}

function generateDirectQuestion() {
  const templates = [
    () => {
      const rate = pick([8, 9, 10, 12, 14, 15]);
      const x1 = pick([3, 4, 5, 6]);
      const x2 = pick([5, 6, 7, 8, 9, 10].filter((v) => v !== x1));
      return {
        kind: "direct",
        tag: "Senilai · Bensin & Jarak",
        prompt: `${x1} liter bensin cukup untuk ${x1 * rate} km. Untuk ${x2} liter, berapa km?`,
        answer: x2 * rate,
        hint: `Senilai (↑↑): cari 1 liter = ${x1 * rate} ÷ ${x1}, lalu × ${x2}.`,
        solution: `1 liter = ${rate} km → ${x2} × ${rate} = ${x2 * rate} km.`,
      };
    },
    () => {
      const unit = pick([4, 5, 6, 8, 12]);
      const x1 = pick([2, 3, 4, 5]);
      const mult = pick([2, 3, 4]);
      const x2 = x1 * mult;
      return {
        kind: "direct",
        tag: "Senilai · Fisika (V = I·R)",
        prompt: `Pada hambatan tetap, arus ${x1} A menghasilkan tegangan ${x1 * unit} V. Jika arus jadi ${x2} A, berapa V?`,
        answer: x2 * unit,
        hint: `V ∝ I (senilai!): arus naik ×${mult}, maka tegangan juga ikut ×${mult}.`,
        solution: `Arus ×${mult} → V = ${x1 * unit} × ${mult} = ${x2 * unit} V.`,
      };
    },
    () => {
      const speed = pick([40, 50, 60, 80]);
      const t1 = pick([2, 3]);
      const t2 = pick([4, 5, 6].filter((v) => v !== t1));
      return {
        kind: "direct",
        tag: "Senilai · Kinematika (s = v·t)",
        prompt: `Sebuah bus menempuh ${speed * t1} km dalam ${t1} jam (laju tetap). Dalam ${t2} jam, berapa km?`,
        answer: speed * t2,
        hint: `Laju v = ${speed * t1} ÷ ${t1} km/jam. Lalu kalikan ${t2} jam.`,
        solution: `v = ${speed} km/jam → s = ${speed} × ${t2} = ${speed * t2} km.`,
      };
    },
  ];
  return pick(templates)();
}

function generateInverseQuestion() {
  const configs = [
    [120, [4, 5, 6, 8, 10, 12, 15, 20]],
    [90, [3, 5, 6, 9, 10, 15, 18]],
    [72, [4, 6, 8, 9, 12, 18]],
    [60, [3, 4, 5, 6, 10, 12, 15]],
    [180, [6, 9, 10, 12, 15, 18, 20]],
  ];
  const [total, divisors] = pick(configs);
  const a1 = pick(divisors);
  const a2 = pick(divisors.filter((d) => d !== a1));
  const b1 = total / a1;
  const b2 = total / a2;

  const isPhysics = Math.random() < 0.45;
  if (isPhysics) {
    return {
      kind: "inverse",
      tag: "Berbalik · Fisika (s = v·t)",
      prompt: `Jarak sama. Dengan laju ${a1} km/jam sampai dalam ${b1} jam. Jika laju jadi ${a2} km/jam, berapa jam?`,
      answer: b2,
      hint: `Berbalik nilai (↑↓): jarak tetap = ${a1} × ${b1}. Bagi dengan laju baru (${a2}).`,
      solution: `s = ${a1} × ${b1} = ${total} → t = ${total} ÷ ${a2} = ${b2} jam.`,
    };
  }
  return {
    kind: "inverse",
    tag: "Berbalik · Pekerja–Hari",
    prompt: `${a1} pekerja menyelesaikan proyek dalam ${b1} hari. Jika ada ${a2} pekerja, selesai berapa hari?`,
    answer: b2,
    hint: `Berbalik nilai (↑↓): kali lurus! Total beban = ${a1} × ${b1}, lalu bagi ${a2}.`,
    solution: `${a1} × ${b1} = ${total} orang-hari → ${total} ÷ ${a2} = ${b2} hari.`,
  };
}

function generateCalcQuestion(scope) {
  if (scope === "ratio") return generateRatioQuestion();
  if (scope === "direct") return generateDirectQuestion();
  if (scope === "inverse") return generateInverseQuestion();
  const r = Math.random();
  if (r < 0.34) return generateRatioQuestion();
  if (r < 0.67) return generateDirectQuestion();
  return generateInverseQuestion();
}

export const mod01b = {
  id: "mod-01b",
  shortLabel: "Modul #1B",
  kicker: "Modul #1B · Matematika Penunjang",
  title: "Rasio, Senilai & Berbalik Nilai",
  subtitle: "Trik 1 Kotak & Kali Lurus — senjata kembar TIU Numerik + proporsi rumus Fisika.",

  mount({
    tabsContainer,
    rootContainer,
    saveDrillResult,
    copyText,
    showToast,
    setHyperfocus,
    isHyperfocus,
    playSfx,
    registerVisibilityHook,
  }) {
    let activeTab = "konsep";

    // State Tab 2: Simulasi Interaktif (Lab Proyek / Balapan Mobil / PhET Resmi)
    const WORK_TOTAL = 120;
    const WORKER_DIVISORS = [4, 5, 6, 8, 10, 12, 15, 20];
    const PHET_SIMS = [
      {
        id: "proportion",
        label: "Arena Proporsi",
        url: "https://phet.colorado.edu/sims/html/proportion-playground/latest/proportion-playground_all.html?locale=in",
        prompt: "Coba ubah perbandingan warna cat atau kalung, lalu perhatikan bagaimana rasio tetap sama saat jumlahnya digandakan.",
      },
      {
        id: "unit-rates",
        label: "Tarif Satuan",
        url: "https://phet.colorado.edu/sims/html/unit-rates/latest/unit-rates_all.html?locale=in",
        prompt: "Coba timbang buah atau jalankan simulasi garis bilangan ganda untuk melihat nilai per 1 satuan secara langsung.",
      },
    ];

    let simSubMode = "project"; // project | race | phet
    // Sub-mode 1: Lab Proyek
    let projChallenge = false;
    let projWorkerIdx = 3; // 8 pekerja
    let projExtraWorkers = 0; // 0..6 for Tantangan Proyek Terhenti
    let projRunning = false;
    let projInterval = null;
    // Sub-mode 2: Balapan Mobil
    let raceMode = "direct"; // direct | inverse
    let raceMult = 2; // 1 | 2 | 3
    let raceRaf = null;
    let raceRunning = false;
    // Sub-mode 3: PhET
    let phetId = "proportion";

    function stopSimAnim() {
      if (projInterval) {
        clearInterval(projInterval);
        projInterval = null;
      }
      if (raceRaf) {
        cancelAnimationFrame(raceRaf);
        raceRaf = null;
      }
      projRunning = false;
      raceRunning = false;
    }

    // State Tab 3: Arena Drilling
    let arenaMode = "classify"; // classify | calc
    let arenaScope = "mixed"; // ratio | direct | inverse | mixed
    let arenaTarget = 10;
    let arenaPhase = "setup"; // setup | running | done
    let arenaQueue = [];
    let arenaTotalAnswered = 0;
    let arenaCleanFirst = 0;
    let arenaRequeued = 0;
    let arenaStreak = 0;
    let arenaMaxStreak = 0;
    let arenaStartAt = 0;
    let arenaQStartAt = 0;
    let arenaTotalSec = 0;
    let arenaPaceTimer = null;
    let arenaFeedback = null;
    let arenaHintShown = false;
    let arenaWeak = [];
    let arenaLastPayload = null;
    let arenaFocusBanner = "";
    let arenaLocked = false;
    let arenaNextTimeout = null;

    // State Tab 4: Uji Cepat CAT
    let drillPhase = "ready"; // ready | running | done
    let drillStartAt = 0;
    let drillElapsed = 0;
    let drillTimer = null;
    let drillAttempts = 0;
    let drillInputs = CAT_GATE_QUESTIONS.map(() => "");
    let drillResults = null;
    let drillSaveMsg = "";

    const TABS = [
      { id: "konsep", num: "1", label: "Peta & Konsep" },
      { id: "sim", num: "2", label: "Simulasi Visual" },
      { id: "arena", num: "3", label: "Arena Drilling" },
      { id: "drill", num: "4", label: "Uji Cepat CAT" },
    ];

    function stopArenaTimers() {
      if (arenaPaceTimer) {
        clearInterval(arenaPaceTimer);
        arenaPaceTimer = null;
      }
      if (arenaNextTimeout) {
        clearTimeout(arenaNextTimeout);
        arenaNextTimeout = null;
      }
    }

    function stopDrillTimer() {
      if (drillTimer) {
        clearInterval(drillTimer);
        drillTimer = null;
      }
    }

    function switchTab(nextId) {
      if (activeTab === nextId) return;
      if (activeTab === "arena") stopArenaTimers();
      if (activeTab === "sim") stopSimAnim();
      activeTab = nextId;
      renderTabs();
      renderBody();
    }

    function renderTabs() {
      tabsContainer.replaceChildren();
      for (const t of TABS) {
        const btn = document.createElement("button");
        btn.type = "button";
        btn.className = "tab-btn" + (t.id === activeTab ? " active" : "");
        btn.innerHTML = `<span class="tab-num">${t.num}</span> ${t.label}`;
        btn.addEventListener("click", () => switchTab(t.id));
        tabsContainer.appendChild(btn);
      }
    }

    if (typeof registerVisibilityHook === "function") {
      registerVisibilityHook(({ state, awayMs }) => {
        if (state === "visible" && activeTab === "arena" && arenaPhase === "running" && awayMs > 2500) {
          const sec = Math.round(awayMs / 1000);
          arenaFocusBanner = `Balik lagi! Tadi melenceng ${sec} detik — tarik napas, kunci layar lagi!`;
          renderBody();
        }
      });
    }

    function handleGlobalKeydown(e) {
      if (activeTab !== "arena" || arenaPhase !== "running") return;
      const tag = (document.activeElement?.tagName || "").toLowerCase();
      if (arenaMode === "classify" && !arenaLocked) {
        if (e.key === "1") {
          e.preventDefault();
          submitClassify("direct");
        } else if (e.key === "2") {
          e.preventDefault();
          submitClassify("inverse");
        }
      } else if (arenaMode === "calc" && tag !== "input") {
        if (e.key.toLowerCase() === "h") {
          e.preventDefault();
          arenaHintShown = true;
          renderBody();
        }
      }
    }
    document.addEventListener("keydown", handleGlobalKeydown);

    // ==================== TAB 1: KONSEP ====================
    function renderKonsepTab() {
      const wrap = document.createElement("div");
      wrap.style.display = "flex";
      wrap.style.flexDirection = "column";
      wrap.style.gap = "16px";

      const intro = document.createElement("div");
      intro.className = "card card-tint";
      intro.innerHTML = `
        <div class="card-title">🎯 Peta Besar: 1 Konsep, Tembak 2 Ujian</div>
        <p class="card-desc" style="margin-bottom:0;">
          Soal cerita <strong>TIU Numerik</strong> (pekerja–hari, bensin–jarak, bagi modal) dan trik cepat <strong>rumus Fisika SMA/SKB</strong>
          (<code>s = v·t</code>, <code>F = m·a</code>, <code>V = I·R</code>) sebenarnya pakai otak yang sama persis. Kuasai 3 senjata ini dari nol, tanpa perlu bikin persamaan <em>x</em> yang bikin pusing.
        </p>
      `;
      wrap.appendChild(intro);

      const grid = document.createElement("div");
      grid.className = "readout-grid";
      grid.style.gridTemplateColumns = "repeat(auto-fit, minmax(230px, 1fr))";
      grid.style.gap = "12px";

      const cards = [
        {
          title: "1. Rasio (Trik 1 Kotak)",
          badge: "A : B",
          color: "var(--primary)",
          body: `Jangan pakai <code>x</code>! Cari nilai <strong>1 kotak</strong> dulu:<br/>
            • Diketahui <strong>jumlah</strong> → <code>Total ÷ (a + b)</code><br/>
            • Diketahui <strong>selisih</strong> → <code>Selisih ÷ |b − a|</code><br/>
            <span style="color:var(--muted);font-size:12.5px;">Contoh: patungan 2 : 3 total Rp50 ribu → 5 kotak = 50 rb → 1 kotak = 10 rb.</span>`,
        },
        {
          title: "2. Senilai (↑↑)",
          badge: "Kali Silang / ×k",
          color: "var(--teal)",
          body: `<strong>A naik, B ikut naik.</strong><br/>
            Ciri: <code>A₁ / B₁ = A₂ / B₂</code> (rasio tetap).<br/>
            Trik kilat: cari nilai <strong>1 satuan</strong> atau langsung kali faktor <code>k</code>.<br/>
            <span style="color:var(--muted);font-size:12.5px;">Contoh: makin jauh jarak tempuh, makin banyak bensin yang dibutuhkan.</span>`,
        },
        {
          title: "3. Berbalik Nilai (↑↓)",
          badge: "Kali Lurus!",
          color: "var(--warn)",
          body: `<strong>A naik, B malah turun.</strong><br/>
            Ciri: <code>A₁ × B₁ = A₂ × B₂</code> (hasil kali tetap).<br/>
            Trik kilat: <strong>kalikan lurus</strong> data awal, baru bagi target.<br/>
            <span style="color:var(--muted);font-size:12.5px;">Contoh: makin tinggi kecepatan, waktu tempuh untuk jarak sama makin singkat.</span>`,
        },
      ];

      for (const c of cards) {
        const card = document.createElement("div");
        card.className = "card";
        card.style.padding = "16px";
        card.innerHTML = `
          <div style="display:flex;justify-content:space-between;align-items:center;gap:8px;margin-bottom:8px;">
            <strong style="font-size:14.5px;color:${c.color};">${c.title}</strong>
            <span class="tag tag-live">${c.badge}</span>
          </div>
          <div style="font-size:13.5px;line-height:1.55;">${c.body}</div>
        `;
        grid.appendChild(card);
      }
      wrap.appendChild(grid);

      const rule = document.createElement("div");
      rule.className = "card card-teal";
      rule.innerHTML = `
        <div class="card-title">⚡ Aturan Anti-Ketukar (Cek 2 Detik Sebelum Hitung!)</div>
        <p class="card-desc" style="margin-bottom:10px;">
          Tanya 1 kalimat saja ke dirimu sendiri: <strong>"Kalau X saya perbesar, Y ikut NAIK atau malah TURUN?"</strong>
        </p>
        <div style="display:flex;flex-wrap:wrap;gap:10px;font-size:13.5px;">
          <span class="tag tag-done" style="padding:5px 10px;font-size:12.5px;">Ikut NAIK (↑↑) → Bagi dulu / Kali silang</span>
          <span class="tag tag-sedang" style="padding:5px 10px;font-size:12.5px;">Malah TURUN (↑↓) → Kali lurus, baru bagi!</span>
        </div>
      `;
      wrap.appendChild(rule);

      const catVariants = document.createElement("div");
      catVariants.className = "card";
      catVariants.innerHTML = `
        <div class="card-title">📋 3 Pola Lanjutan yang Sering Keluar di SKD TIU (CAT BKN)</div>
        <ul style="margin:6px 0 0;padding-left:18px;font-size:13.5px;line-height:1.65;">
          <li><strong>Proyek terhenti di tengah jalan:</strong> hitung sisa beban kerja, bagi dengan <em>sisa hari efektif</em>, lalu kurangi pekerja awal untuk mencari <strong>tambahan pekerja</strong>.</li>
          <li><strong>Rasio bertingkat 3 pihak (<code>A:B</code> dan <code>B:C</code>):</strong> samakan nilai variabel perantara (<code>B</code>) menggunakan KPK.</li>
          <li><strong>Kerja gabungan (<em>Joint Work</em>):</strong> gunakan <code>1/T = 1/x + 1/y</code> (jangan dijumlah langsung!).</li>
        </ul>
      `;
      wrap.appendChild(catVariants);

      const ctaRow = document.createElement("div");
      ctaRow.style.display = "flex";
      ctaRow.style.flexWrap = "wrap";
      ctaRow.style.gap = "10px";
      ctaRow.style.alignItems = "center";

      const goSim = document.createElement("button");
      goSim.type = "button";
      goSim.className = "btn btn-outline";
      goSim.textContent = "Lihat Simulasi Visual →";
      goSim.addEventListener("click", () => switchTab("sim"));

      const goArena = document.createElement("button");
      goArena.type = "button";
      goArena.className = "btn btn-primary";
      goArena.textContent = "⚡ Langsung Arena Drilling";
      goArena.addEventListener("click", () => switchTab("arena"));

      const mediaLink = document.createElement("a");
      mediaLink.href = "https://www.youtube.com/results?search_query=trik+cepat+perbandingan+senilai+dan+berbalik+nilai+TIU+CPNS";
      mediaLink.target = "_blank";
      mediaLink.rel = "noopener noreferrer";
      mediaLink.className = "btn btn-outline";
      mediaLink.textContent = "🎬 Video YouTube (Kurasi)";

      ctaRow.append(goSim, goArena, mediaLink);
      wrap.appendChild(ctaRow);
      return wrap;
    }

    // ==================== TAB 2: SIMULASI VISUAL ====================
    function renderSimTab() {
      stopSimAnim();
      const wrap = document.createElement("div");
      wrap.style.display = "flex";
      wrap.style.flexDirection = "column";
      wrap.style.gap = "14px";

      const subTabs = document.createElement("div");
      subTabs.className = "sim-subtabs";
      const subItems = [
        { id: "project", label: "👷 Lab Proyek (Berbalik Nilai)" },
        { id: "race", label: "🏎️ Balapan Mobil (Senilai vs Berbalik)" },
        { id: "phet", label: "🧪 PhET Interaktif (Resmi)" },
      ];
      for (const s of subItems) {
        const b = document.createElement("button");
        b.type = "button";
        b.className = "btn " + (simSubMode === s.id ? "btn-primary" : "btn-outline");
        b.textContent = s.label;
        b.addEventListener("click", () => {
          stopSimAnim();
          simSubMode = s.id;
          renderBody();
        });
        subTabs.appendChild(b);
      }
      wrap.appendChild(subTabs);

      if (simSubMode === "project") {
        wrap.appendChild(renderProjectSim());
      } else if (simSubMode === "race") {
        wrap.appendChild(renderRaceSim());
      } else {
        wrap.appendChild(renderPhetSim());
      }

      return wrap;
    }

    function renderProjectSim() {
      const stage = document.createElement("div");
      stage.className = "sim-stage";

      // Mode toggle: Normal vs Tantangan Proyek Terhenti
      const topRow = document.createElement("div");
      topRow.style.display = "flex";
      topRow.style.flexWrap = "wrap";
      topRow.style.justifyContent = "space-between";
      topRow.style.alignItems = "center";
      topRow.style.gap = "8px";

      const modeToggle = document.createElement("div");
      modeToggle.style.display = "flex";
      modeToggle.style.flexWrap = "wrap";
      modeToggle.style.gap = "8px";

      const btnNormal = document.createElement("button");
      btnNormal.type = "button";
      btnNormal.className = "btn " + (!projChallenge ? "btn-teal" : "btn-outline");
      btnNormal.textContent = "Eksplorasi Pekerja–Hari";
      btnNormal.addEventListener("click", () => {
        stopSimAnim();
        projChallenge = false;
        renderBody();
      });

      const btnChall = document.createElement("button");
      btnChall.type = "button";
      btnChall.className = "btn " + (projChallenge ? "btn-teal" : "btn-outline");
      btnChall.textContent = "🚧 Tantangan Proyek Terhenti";
      btnChall.addEventListener("click", () => {
        stopSimAnim();
        projChallenge = true;
        renderBody();
      });

      modeToggle.append(btnNormal, btnChall);
      topRow.appendChild(modeToggle);
      stage.appendChild(topRow);

      // Control bar
      const ctrlBar = document.createElement("div");
      ctrlBar.className = "sim-ctrl-bar";

      const stepper = document.createElement("div");
      stepper.className = "sim-stepper";

      const btnMinus = document.createElement("button");
      btnMinus.type = "button";
      btnMinus.className = "btn btn-outline";
      btnMinus.textContent = "−";
      btnMinus.style.minWidth = "40px";

      const stepVal = document.createElement("span");
      stepVal.className = "sim-stepper-val tabular";

      const btnPlus = document.createElement("button");
      btnPlus.type = "button";
      btnPlus.className = "btn btn-outline";
      btnPlus.textContent = "+";
      btnPlus.style.minWidth = "40px";

      const workers = WORKER_DIVISORS[projWorkerIdx];
      const days = WORK_TOTAL / workers;

      if (!projChallenge) {
        stepVal.textContent = `${workers} pekerja`;
        btnMinus.disabled = projWorkerIdx <= 0;
        btnPlus.disabled = projWorkerIdx >= WORKER_DIVISORS.length - 1;
        btnMinus.addEventListener("click", () => {
          if (projWorkerIdx > 0) {
            stopSimAnim();
            projWorkerIdx -= 1;
            renderBody();
          }
        });
        btnPlus.addEventListener("click", () => {
          if (projWorkerIdx < WORKER_DIVISORS.length - 1) {
            stopSimAnim();
            projWorkerIdx += 1;
            renderBody();
          }
        });
      } else {
        stepVal.textContent = `+${projExtraWorkers} pekerja`;
        btnMinus.disabled = projExtraWorkers <= 0;
        btnPlus.disabled = projExtraWorkers >= 6;
        btnMinus.addEventListener("click", () => {
          if (projExtraWorkers > 0) {
            stopSimAnim();
            projExtraWorkers -= 1;
            renderBody();
          }
        });
        btnPlus.addEventListener("click", () => {
          if (projExtraWorkers < 6) {
            stopSimAnim();
            projExtraWorkers += 1;
            renderBody();
          }
        });
      }

      stepper.append(btnMinus, stepVal, btnPlus);

      const eqBadge = document.createElement("div");
      eqBadge.className = "tabular";
      eqBadge.style.fontWeight = "800";
      eqBadge.style.fontSize = "14px";
      eqBadge.style.color = "var(--primary)";
      eqBadge.textContent = !projChallenge
        ? `${workers} × ${days} = 120 blok (tetap!)`
        : `Total: 8 + ${projExtraWorkers} = ${8 + projExtraWorkers} pekerja · Target Hari 15`;

      const runBtn = document.createElement("button");
      runBtn.type = "button";
      runBtn.className = "btn btn-primary";
      runBtn.textContent = !projChallenge ? "▶ Jalankan Animasi" : "▶ Uji Selesai Tepat Waktu?";

      ctrlBar.append(stepper, eqBadge, runBtn);
      stage.appendChild(ctrlBar);

      if (projChallenge) {
        const brief = document.createElement("div");
        brief.className = "sim-status-banner";
        brief.innerHTML =
          "Skenario CAT BKN: <strong>8 pekerja</strong> harus menyelesaikan <strong>120 blok dalam 15 hari</strong>. Setelah <strong>5 hari</strong> (40 blok), proyek <strong>terhenti 2 hari</strong> (sisa 8 hari efektif). Berapa <strong>pekerja tambahan</strong> agar pas selesai di Hari 15?";
        stage.appendChild(brief);
      }

      // Live workers row
      const workersRow = document.createElement("div");
      workersRow.className = "sim-workers-row";
      const baseCount = projChallenge ? 8 : workers;
      const extraCount = projChallenge ? projExtraWorkers : 0;
      for (let i = 0; i < baseCount + extraCount; i++) {
        const badge = document.createElement("span");
        badge.className = "sim-worker-badge" + (i >= baseCount ? " extra" : "");
        badge.textContent = "👷";
        badge.title = i >= baseCount ? "Pekerja tambahan" : "Pekerja awal";
        workersRow.appendChild(badge);
      }
      stage.appendChild(workersRow);

      // 120-block wall grid (12 x 10)
      const wall = document.createElement("div");
      wall.className = "sim-wall-grid";
      const bricks = [];
      for (let i = 0; i < WORK_TOTAL; i++) {
        const br = document.createElement("div");
        br.className = "sim-brick";
        wall.appendChild(br);
        bricks.push(br);
      }
      stage.appendChild(wall);

      const statusBanner = document.createElement("div");
      statusBanner.className = "sim-status-banner tabular";
      statusBanner.textContent = !projChallenge
        ? `Hari 0 / ${days} · 0 / 120 blok selesai. Klik "▶ Jalankan Animasi" untuk melihat ${workers} pekerja mengisi ${workers} blok/hari.`
        : `Siap uji dengan +${projExtraWorkers} pekerja tambahan (total ${8 + projExtraWorkers} pekerja untuk sisa 80 blok).`;
      stage.appendChild(statusBanner);

      runBtn.addEventListener("click", () => {
        if (projRunning) {
          stopSimAnim();
          runBtn.textContent = !projChallenge ? "▶ Jalankan Animasi" : "▶ Uji Selesai Tepat Waktu?";
          return;
        }
        stopSimAnim();
        bricks.forEach((b) => (b.className = "sim-brick"));
        const workerEls = Array.from(workersRow.children);
        projRunning = true;
        runBtn.textContent = "⏹ Hentikan";

        if (!projChallenge) {
          let day = 0;
          let filled = 0;
          projInterval = setInterval(() => {
            day += 1;
            const target = Math.min(WORK_TOTAL, filled + workers);
            for (let i = filled; i < target; i++) {
              bricks[i].classList.add("filled");
            }
            filled = target;
            workerEls.forEach((el) => el.classList.toggle("working", day % 2 === 1));
            statusBanner.className = "sim-status-banner tabular";
            statusBanner.textContent = `Hari ${day} / ${days} · ${filled} / 120 blok selesai (+${workers} blok hari ini)`;
            if (filled >= WORK_TOTAL) {
              stopSimAnim();
              workerEls.forEach((el) => el.classList.remove("working"));
              runBtn.textContent = "▶ Jalankan Animasi";
              statusBanner.className = "sim-status-banner ok tabular";
              statusBanner.textContent = `Selesai tepat di Hari ${day}! ${workers} pekerja × ${days} hari = 120 blok (hasil kali selalu konstan).`;
              playSfx("correct", 1);
            } else {
              playSfx("click");
            }
          }, 180);
        } else {
          // Tantangan Proyek Terhenti: Phase 1 (5 hari x 8 = 40), Pause (2 hari), Phase 2 (8 + extra)
          const p2Workers = 8 + projExtraWorkers;
          let day = 0;
          let filled = 0;
          projInterval = setInterval(() => {
            day += 1;
            if (day <= 5) {
              const target = Math.min(40, filled + 8);
              for (let i = filled; i < target; i++) bricks[i].classList.add("phase1");
              filled = target;
              workerEls.slice(0, 8).forEach((el) => el.classList.toggle("working", day % 2 === 1));
              statusBanner.className = "sim-status-banner tabular";
              statusBanner.textContent = `Fase 1 · Hari ${day}: 8 pekerja membangun ${filled} / 120 blok.`;
              playSfx("click");
            } else if (day <= 7) {
              workerEls.forEach((el) => el.classList.remove("working"));
              for (let i = filled; i < Math.min(WORK_TOTAL, filled + 8); i++) {
                bricks[i].classList.toggle("stopped", day === 6);
              }
              statusBanner.className = "sim-status-banner err tabular";
              statusBanner.textContent = `⏸ Hari ${day}: Proyek terhenti! (0 blok dibangun — sisa 8 hari efektif sampai Hari 15.)`;
              playSfx("wrong");
            } else {
              for (let i = filled; i < WORK_TOTAL; i++) bricks[i].classList.remove("stopped");
              const target = Math.min(WORK_TOTAL, filled + p2Workers);
              const isLate = day > 15;
              for (let i = filled; i < target; i++) {
                bricks[i].classList.add(isLate ? "late" : "filled");
              }
              filled = target;
              workerEls.forEach((el) => el.classList.toggle("working", day % 2 === 1));
              statusBanner.className = "sim-status-banner tabular";
              statusBanner.textContent = `Fase 2 · Hari ${day}: ${p2Workers} pekerja → ${filled} / 120 blok.`;
              if (filled >= WORK_TOTAL) {
                stopSimAnim();
                workerEls.forEach((el) => el.classList.remove("working"));
                runBtn.textContent = "▶ Uji Selesai Tepat Waktu?";
                if (day === 15) {
                  statusBanner.className = "sim-status-banner ok tabular";
                  statusBanner.textContent = `🎉 TEPAT WAKTU di Hari 15! Sisa 80 blok ÷ 8 hari = 10 pekerja → tambahan tepat +2 pekerja.`;
                  playSfx("combo", 5);
                } else if (day > 15) {
                  statusBanner.className = "sim-status-banner err tabular";
                  statusBanner.textContent = `Telat ${day - 15} hari (selesai Hari ${day})! Tambah pekerja lagi lalu uji ulang.`;
                  playSfx("wrong");
                } else {
                  statusBanner.className = "sim-status-banner warn tabular";
                  statusBanner.textContent = `Selesai lebih cepat (Hari ${day}), tapi kelebihan pekerja — jumlah paling pas cukup +2 pekerja!`;
                  playSfx("correct", 1);
                }
              } else {
                playSfx("click");
              }
            }
          }, 220);
        }
      });

      return stage;
    }

    function renderRaceSim() {
      const stage = document.createElement("div");
      stage.className = "sim-stage";

      const ctrlBar = document.createElement("div");
      ctrlBar.className = "sim-ctrl-bar";

      const modeGroup = document.createElement("div");
      modeGroup.style.display = "flex";
      modeGroup.style.flexWrap = "wrap";
      modeGroup.style.gap = "8px";

      const bDirect = document.createElement("button");
      bDirect.type = "button";
      bDirect.className = "btn " + (raceMode === "direct" ? "btn-teal" : "btn-outline");
      bDirect.textContent = "↑↑ Senilai (Laju Sama)";
      bDirect.addEventListener("click", () => {
        stopSimAnim();
        raceMode = "direct";
        renderBody();
      });

      const bInv = document.createElement("button");
      bInv.type = "button";
      bInv.className = "btn " + (raceMode === "inverse" ? "btn-teal" : "btn-outline");
      bInv.textContent = "↑↓ Berbalik (Jarak Sama)";
      bInv.addEventListener("click", () => {
        stopSimAnim();
        raceMode = "inverse";
        renderBody();
      });
      modeGroup.append(bDirect, bInv);

      const multGroup = document.createElement("div");
      multGroup.style.display = "inline-flex";
      multGroup.style.alignItems = "center";
      multGroup.style.gap = "6px";
      const mLbl = document.createElement("span");
      mLbl.style.fontSize = "13px";
      mLbl.style.fontWeight = "700";
      mLbl.textContent = raceMode === "direct" ? "Waktu B:" : "Laju B:";
      multGroup.appendChild(mLbl);

      for (const k of [1, 2, 3]) {
        const mb = document.createElement("button");
        mb.type = "button";
        mb.className = "btn " + (raceMult === k ? "btn-primary" : "btn-outline");
        mb.textContent = `${k}×`;
        mb.style.padding = "6px 12px";
        mb.addEventListener("click", () => {
          stopSimAnim();
          raceMult = k;
          renderBody();
        });
        multGroup.appendChild(mb);
      }

      const startRaceBtn = document.createElement("button");
      startRaceBtn.type = "button";
      startRaceBtn.className = "btn btn-primary";
      startRaceBtn.textContent = "▶ Mulai Balapan";

      ctrlBar.append(modeGroup, multGroup, startRaceBtn);
      stage.appendChild(ctrlBar);

      // Build 2 lanes
      const makeLane = (id, label, subText, fillClass) => {
        const lane = document.createElement("div");
        lane.className = "sim-race-lane";
        lane.innerHTML = `
          <div class="sim-race-meta">
            <strong>${label}</strong>
            <span id="${id}-readout" class="tabular" style="font-weight:800;">${subText}</span>
          </div>
          <div class="sim-race-track">
            <div id="${id}-fill" class="sim-race-fill ${fillClass}"></div>
            <div class="sim-race-finish">🏁</div>
            <div id="${id}-car" class="sim-race-car" style="left:2%;">🏎️</div>
          </div>
        `;
        return lane;
      };

      const aText = raceMode === "direct" ? "1 jam · 60 km/jam → 0 km" : "40 km/jam · jarak 120 km → 0.0 jam";
      const bText =
        raceMode === "direct"
          ? `${raceMult} jam · 60 km/jam → 0 km`
          : `${40 * raceMult} km/jam · jarak 120 km → 0.0 jam`;

      const laneA = makeLane("race-a", "Mobil A (1×)", aText, "car-a");
      const laneB = makeLane("race-b", `Mobil B (${raceMult}×)`, bText, "car-b");
      stage.append(laneA, laneB);

      const statusBanner = document.createElement("div");
      statusBanner.className = "sim-status-banner";
      statusBanner.innerHTML =
        raceMode === "direct"
          ? `<strong>↑↑ Senilai:</strong> Laju sama (60 km/jam). Waktu jalan Mobil B <strong>${raceMult}×</strong> lebih lama → jarak tempuhnya ikut <strong>${raceMult}×</strong> lebih jauh (${60 * raceMult} km vs 60 km).`
          : `<strong>↑↓ Berbalik Nilai:</strong> Jarak finish sama (120 km). Laju Mobil B <strong>${raceMult}×</strong> lebih cepat → waktu sampainya jadi <strong>1/${raceMult}×</strong> lebih singkat (${(3 / raceMult).toFixed(raceMult === 2 ? 1 : 0)} jam vs 3 jam).`;
      stage.appendChild(statusBanner);

      startRaceBtn.addEventListener("click", () => {
        stopSimAnim();
        raceRunning = true;
        const durationMs = 2400;
        const t0 = performance.now();
        const carA = stage.querySelector("#race-a-car");
        const carB = stage.querySelector("#race-b-car");
        const fillA = stage.querySelector("#race-a-fill");
        const fillB = stage.querySelector("#race-b-fill");
        const readA = stage.querySelector("#race-a-readout");
        const readB = stage.querySelector("#race-b-readout");

        const step = (now) => {
          if (!raceRunning) return;
          const u = Math.min(1, (now - t0) / durationMs);

          if (raceMode === "direct") {
            // Mobil A menempuh 60 km (1/3 lintasan maks = 180 km), Mobil B menempuh 60*k km
            const maxDist = 180;
            const distA = 60 * u;
            const distB = 60 * raceMult * u;
            const pctA = Math.min(88, (distA / maxDist) * 88);
            const pctB = Math.min(88, (distB / maxDist) * 88);
            if (carA) carA.style.left = `${2 + pctA}%`;
            if (carB) carB.style.left = `${2 + pctB}%`;
            if (fillA) fillA.style.width = `${pctA + 4}%`;
            if (fillB) fillB.style.width = `${pctB + 4}%`;
            if (readA) readA.textContent = `1 jam · 60 km/jam → ${distA.toFixed(0)} km`;
            if (readB) readB.textContent = `${raceMult} jam · 60 km/jam → ${distB.toFixed(0)} km`;
          } else {
            // Jarak tetap 120 km; maxTime = 3 jam
            const timeElapsed = 3 * u;
            const distA = Math.min(120, 40 * timeElapsed);
            const distB = Math.min(120, 40 * raceMult * timeElapsed);
            const pctA = (distA / 120) * 88;
            const pctB = (distB / 120) * 88;
            const tA = Math.min(3, timeElapsed);
            const tB = Math.min(3 / raceMult, timeElapsed);
            if (carA) carA.style.left = `${2 + pctA}%`;
            if (carB) carB.style.left = `${2 + pctB}%`;
            if (fillA) fillA.style.width = `${pctA + 4}%`;
            if (fillB) fillB.style.width = `${pctB + 4}%`;
            if (readA) readA.textContent = `40 km/jam → ${distA.toFixed(0)} km (${tA.toFixed(1)} jam)`;
            if (readB) readB.textContent = `${40 * raceMult} km/jam → ${distB.toFixed(0)} km (${tB.toFixed(1)} jam)`;
          }

          if (u < 1) {
            raceRaf = requestAnimationFrame(step);
          } else {
            raceRunning = false;
            raceRaf = null;
            playSfx("correct", 1);
            statusBanner.className = "sim-status-banner ok tabular";
            statusBanner.innerHTML =
              raceMode === "direct"
                ? `Finish! Mobil A = <strong>60 km</strong> · Mobil B = <strong>${60 * raceMult} km</strong> (${raceMult}× lebih jauh — searah ↑↑).`
                : `Finish! Mobil A sampai di <strong>3 jam</strong> · Mobil B sampai di <strong>${(3 / raceMult).toFixed(raceMult === 2 ? 1 : 0)} jam</strong> (berlawanan ↑↓).`;
          }
        };

        raceRaf = requestAnimationFrame(step);
      });

      return stage;
    }

    function renderPhetSim() {
      const stage = document.createElement("div");
      stage.className = "sim-stage";

      const current = PHET_SIMS.find((s) => s.id === phetId) || PHET_SIMS[0];

      const topBar = document.createElement("div");
      topBar.className = "sim-ctrl-bar";

      const switcher = document.createElement("div");
      switcher.style.display = "flex";
      switcher.style.flexWrap = "wrap";
      switcher.style.gap = "8px";
      for (const s of PHET_SIMS) {
        const b = document.createElement("button");
        b.type = "button";
        b.className = "btn " + (phetId === s.id ? "btn-teal" : "btn-outline");
        b.textContent = s.label;
        b.addEventListener("click", () => {
          phetId = s.id;
          renderBody();
        });
        switcher.appendChild(b);
      }

      const extLink = document.createElement("a");
      extLink.href = current.url;
      extLink.target = "_blank";
      extLink.rel = "noopener noreferrer";
      extLink.className = "btn btn-outline";
      extLink.textContent = "Buka di Tab Baru ↗";

      topBar.append(switcher, extLink);
      stage.appendChild(topBar);

      const guide = document.createElement("div");
      guide.className = "sim-status-banner";
      guide.innerHTML = `<strong>Panduan singkat:</strong> ${current.prompt}`;
      stage.appendChild(guide);

      const frameWrap = document.createElement("div");
      frameWrap.className = "phet-frame-wrap";
      const iframe = document.createElement("iframe");
      iframe.className = "phet-iframe";
      iframe.src = current.url;
      iframe.title = `PhET — ${current.label}`;
      iframe.allowFullscreen = true;
      iframe.loading = "lazy";
      frameWrap.appendChild(iframe);
      stage.appendChild(frameWrap);

      return stage;
    }

    // ==================== TAB 3: ARENA DRILLING ====================
    function startArena() {
      stopArenaTimers();
      arenaPhase = "running";
      arenaTotalAnswered = 0;
      arenaCleanFirst = 0;
      arenaRequeued = 0;
      arenaStreak = 0;
      arenaMaxStreak = 0;
      arenaWeak = [];
      arenaFeedback = null;
      arenaHintShown = false;
      arenaFocusBanner = "";
      arenaLocked = false;
      arenaLastPayload = null;

      if (arenaMode === "classify") {
        const pool = [...CLASSIFY_BANK].sort(() => Math.random() - 0.5);
        arenaQueue = pool.slice(0, arenaTarget).map((item, i) => ({
          ...item,
          uid: i,
          isRequeue: false,
          misses: 0,
          maxSec: 0,
        }));
      } else {
        arenaQueue = [];
        for (let i = 0; i < arenaTarget; i++) {
          arenaQueue.push({
            ...generateCalcQuestion(arenaScope),
            uid: i,
            isRequeue: false,
            misses: 0,
            maxSec: 0,
          });
        }
      }

      arenaStartAt = Date.now();
      arenaQStartAt = Date.now();
      startPaceBar();
      renderBody();
    }

    function startPaceBar() {
      if (arenaPaceTimer) clearInterval(arenaPaceTimer);
      const limitSec = arenaMode === "classify" ? PACE_CLASSIFY_SEC : PACE_CALC_SEC;
      arenaPaceTimer = setInterval(() => {
        if (arenaPhase !== "running") return;
        const fill = rootContainer.querySelector("#pace-fill");
        const label = rootContainer.querySelector("#pace-sec");
        const elapsed = (Date.now() - arenaQStartAt) / 1000;
        const pct = Math.min(100, (elapsed / limitSec) * 100);
        if (fill) {
          fill.style.width = `${pct}%`;
          fill.style.background = pct >= 95 ? "var(--danger)" : pct >= 70 ? "var(--warn)" : "var(--teal)";
        }
        if (label) label.textContent = `${elapsed.toFixed(1)} dtk`;
      }, 100);
    }

    function recordWeak(q, sec, missed) {
      const key = arenaMode === "classify" ? q.type : q.kind;
      const existing = arenaWeak.find((w) => w.key === key);
      if (existing) {
        if (missed) existing.misses += 1;
        existing.maxSec = Math.max(existing.maxSec, sec);
      } else if (missed || sec >= (arenaMode === "classify" ? 6 : 16)) {
        arenaWeak.push({
          key,
          label: q.tag || (q.type === "direct" ? "Senilai" : "Berbalik"),
          misses: missed ? 1 : 0,
          maxSec: sec,
        });
      }
    }

    function finishArena() {
      stopArenaTimers();
      arenaPhase = "done";
      arenaTotalSec = Number(((Date.now() - arenaStartAt) / 1000).toFixed(1));
      const acc = arenaTarget ? Math.round((arenaCleanFirst / arenaTarget) * 100) : 0;
      const avg = arenaTotalAnswered ? Number((arenaTotalSec / arenaTotalAnswered).toFixed(1)) : 0;

      arenaLastPayload = {
        moduleId: "mod-01b",
        moduleTitle: mod01b.title,
        action: arenaMode === "classify" ? "drilling-classify" : "drilling-ratio-calc",
        mode: arenaMode,
        scope: arenaMode === "classify" ? "classify" : arenaScope,
        targetCount: arenaTarget,
        totalAnswered: arenaTotalAnswered,
        requeuedCount: arenaRequeued,
        cleanFirstPass: arenaCleanFirst,
        accuracyPct: acc,
        totalSeconds: arenaTotalSec,
        avgSecondsPerQ: avg,
        maxStreak: arenaMaxStreak,
        weakAreas: arenaWeak.slice(0, 4),
      };

      playSfx("finish");
      saveDrillResult(arenaLastPayload);
      renderBody();
    }

    function advanceAfterAnswer(ok, q, sec, feedbackMsg) {
      arenaTotalAnswered += 1;
      arenaFocusBanner = "";
      if (ok) {
        if (!q.isRequeue) arenaCleanFirst += 1;
        arenaStreak += 1;
        arenaMaxStreak = Math.max(arenaMaxStreak, arenaStreak);
        playSfx(arenaStreak > 0 && arenaStreak % 5 === 0 ? "combo" : "correct", arenaStreak);
        recordWeak(q, sec, false);
        arenaFeedback = { ok: true, text: feedbackMsg };
      } else {
        arenaStreak = 0;
        playSfx("wrong");
        recordWeak(q, sec, true);
        arenaFeedback = { ok: false, text: feedbackMsg };
        if (arenaRequeued < ARENA_MAX_REQUEUES) {
          arenaRequeued += 1;
          arenaQueue.push({
            ...q,
            isRequeue: true,
            misses: (q.misses || 0) + 1,
          });
        }
      }

      arenaLocked = true;
      renderBody();

      const delay = ok ? 550 : 1400;
      arenaNextTimeout = setTimeout(() => {
        arenaQueue.shift();
        arenaLocked = false;
        arenaFeedback = null;
        arenaHintShown = false;
        if (arenaQueue.length === 0) {
          finishArena();
        } else {
          arenaQStartAt = Date.now();
          renderBody();
          const inp = rootContainer.querySelector("#arena-num-input");
          if (inp) inp.focus();
        }
      }, delay);
    }

    function submitClassify(choice) {
      if (arenaPhase !== "running" || arenaLocked || arenaQueue.length === 0) return;
      const q = arenaQueue[0];
      const sec = Number(((Date.now() - arenaQStartAt) / 1000).toFixed(1));
      const ok = choice === q.type;
      const rightLabel = q.type === "direct" ? "Senilai (↑↑)" : "Berbalik Nilai (↑↓)";
      advanceAfterAnswer(ok, q, sec, ok ? `✓ Tepat! ${q.why}` : `✕ Harusnya ${rightLabel}. ${q.why}`);
    }

    function submitCalc() {
      if (arenaPhase !== "running" || arenaLocked || arenaQueue.length === 0) return;
      const inp = rootContainer.querySelector("#arena-num-input");
      const val = normalizeNum(inp ? inp.value : "");
      if (!Number.isFinite(val)) {
        showToast("Isi angka dulu sebelum tekan Enter!");
        return;
      }
      const q = arenaQueue[0];
      const sec = Number(((Date.now() - arenaQStartAt) / 1000).toFixed(1));
      const ok = Math.abs(val - q.answer) < 0.001;
      advanceAfterAnswer(ok, q, sec, ok ? `✓ Benar! ${q.solution}` : `✕ Salah. ${q.solution}`);
    }

    function renderArenaTab() {
      const wrap = document.createElement("div");
      wrap.style.display = "flex";
      wrap.style.flexDirection = "column";
      wrap.style.gap = "14px";

      if (arenaPhase === "setup") {
        const card = document.createElement("div");
        card.className = "card";
        card.innerHTML = `
          <div class="card-title">⚡ Arena Drilling Hyperfocus — Modul #1B</div>
          <p class="card-desc">1 soal per layar, umpan balik instan, soal salah otomatis balik lagi (*re-queue*). Tanpa kalkulator!</p>
        `;

        const modeRow = document.createElement("div");
        modeRow.className = "arena-setup-grid";
        modeRow.style.marginBottom = "12px";

        const modes = [
          { id: "classify", title: "Mode 1 · Tebak Jenis (1–2)", desc: "Latih refleks ↑↑ Senilai vs ↑↓ Berbalik (10 soal, ≤ 5 dtk)." },
          { id: "calc", title: "Mode 2 · Hitung Cepat", desc: "Ketik hasil bulat tanpa kalkulator + tombol hint [H] (8 soal)." },
        ];
        for (const m of modes) {
          const btn = document.createElement("button");
          btn.type = "button";
          btn.className = "card " + (arenaMode === m.id ? "card-tint" : "");
          btn.style.textAlign = "left";
          btn.style.cursor = "pointer";
          btn.style.borderColor = arenaMode === m.id ? "var(--primary)" : "var(--border)";
          btn.innerHTML = `<strong style="display:block;margin-bottom:4px;">${m.title}</strong><span style="font-size:12.5px;color:var(--muted);">${m.desc}</span>`;
          btn.addEventListener("click", () => {
            arenaMode = m.id;
            arenaTarget = m.id === "classify" ? 10 : 8;
            renderBody();
          });
          modeRow.appendChild(btn);
        }
        card.appendChild(modeRow);

        if (arenaMode === "calc") {
          const scopes = [
            { id: "ratio", label: "Rasio 1 Kotak" },
            { id: "direct", label: "Senilai (↑↑)" },
            { id: "inverse", label: "Berbalik (↑↓)" },
            { id: "mixed", label: "Campur TIU + Fisika" },
          ];
          const sRow = document.createElement("div");
          sRow.style.display = "flex";
          sRow.style.flexWrap = "wrap";
          sRow.style.gap = "8px";
          sRow.style.marginBottom = "14px";
          for (const s of scopes) {
            const b = document.createElement("button");
            b.type = "button";
            b.className = "btn " + (arenaScope === s.id ? "btn-teal" : "btn-outline");
            b.textContent = s.label;
            b.addEventListener("click", () => {
              arenaScope = s.id;
              renderBody();
            });
            sRow.appendChild(b);
          }
          card.appendChild(sRow);
        }

        const startBtn = document.createElement("button");
        startBtn.type = "button";
        startBtn.className = "btn btn-primary";
        startBtn.textContent = "🚀 Mulai Sprint Sekarang";
        startBtn.addEventListener("click", () => {
          setHyperfocus(true);
          startArena();
        });
        card.appendChild(startBtn);
        wrap.appendChild(card);
        return wrap;
      }

      if (arenaPhase === "done") {
        const card = document.createElement("div");
        card.className = "card";
        card.innerHTML = `
          <div class="card-title">🏁 Sprint Selesai!</div>
          <div class="summary-grid" style="margin-top:10px;">
            <div class="summary-tile"><div class="readout-label">Akurasi Bersih</div><div class="summary-val tabular">${arenaLastPayload.accuracyPct}%</div></div>
            <div class="summary-tile"><div class="readout-label">Rata² / Soal</div><div class="summary-val tabular">${arenaLastPayload.avgSecondsPerQ} dtk</div></div>
            <div class="summary-tile"><div class="readout-label">Streak Maks</div><div class="summary-val tabular">${arenaMaxStreak}</div></div>
            <div class="summary-tile"><div class="readout-label">Re-queue</div><div class="summary-val tabular">${arenaRequeued}</div></div>
          </div>
        `;
        if (arenaLastPayload) {
          card.appendChild(renderCoachCard(arenaLastPayload));
        }

        const row = document.createElement("div");
        row.style.display = "flex";
        row.style.flexWrap = "wrap";
        row.style.gap = "10px";
        row.style.marginTop = "14px";

        const again = document.createElement("button");
        again.type = "button";
        again.className = "btn btn-primary";
        again.textContent = "🔁 Ulang Sprint";
        again.addEventListener("click", startArena);

        const back = document.createElement("button");
        back.type = "button";
        back.className = "btn btn-outline";
        back.textContent = "Ganti Mode / Scope";
        back.addEventListener("click", () => {
          arenaPhase = "setup";
          setHyperfocus(false);
          renderBody();
        });

        const toCat = document.createElement("button");
        toCat.type = "button";
        toCat.className = "btn btn-teal";
        toCat.textContent = "Lanjut Uji Cepat CAT →";
        toCat.addEventListener("click", () => {
          setHyperfocus(false);
          switchTab("drill");
        });

        row.append(again, back, toCat);
        card.appendChild(row);
        wrap.appendChild(card);
        return wrap;
      }

      // Running phase
      const q = arenaQueue[0];
      if (!q) {
        finishArena();
        return wrap;
      }
      const hud = document.createElement("div");
      hud.className = "arena-hud tabular";
      hud.innerHTML = `
        <span>Sisa: <strong>${arenaQueue.length}</strong> soal</span>
        <span>Streak: <strong>🔥 ${arenaStreak}</strong></span>
        <span>Timer: <strong id="pace-sec">0.0 dtk</strong></span>
      `;
      wrap.appendChild(hud);

      const pTrack = document.createElement("div");
      pTrack.className = "arena-progress-track";
      pTrack.innerHTML = `<div id="pace-fill" class="arena-progress-fill" style="width:0%;background:var(--teal);"></div>`;
      wrap.appendChild(pTrack);

      if (arenaFocusBanner) {
        const fb = document.createElement("div");
        fb.className = "arena-hint-chip";
        fb.textContent = arenaFocusBanner;
        wrap.appendChild(fb);
      }

      const card = document.createElement("div");
      card.className = "arena-card" + (arenaFeedback ? (arenaFeedback.ok ? " flash-ok" : " flash-err") : "");

      const badge = document.createElement("div");
      badge.className = "arena-q-badge" + (q.isRequeue ? " requeue" : "");
      badge.textContent = q.isRequeue ? "↻ Ulang Soal Salah" : arenaMode === "classify" ? "Tebak Jenis · Tekan 1 / 2" : q.tag;
      card.appendChild(badge);

      const prompt = document.createElement("div");
      prompt.className = "arena-prompt story";
      prompt.textContent = arenaMode === "classify" ? q.text : q.prompt;
      card.appendChild(prompt);

      if (arenaMode === "classify") {
        const btns = document.createElement("div");
        btns.style.display = "grid";
        btns.style.gridTemplateColumns = "repeat(auto-fit, minmax(180px, 1fr))";
        btns.style.gap = "10px";
        btns.style.marginTop = "14px";

        const b1 = document.createElement("button");
        b1.type = "button";
        b1.className = "btn btn-teal";
        b1.textContent = "[1] ↑↑ Senilai (Ikut Naik)";
        b1.disabled = arenaLocked;
        b1.addEventListener("click", () => submitClassify("direct"));

        const b2 = document.createElement("button");
        b2.type = "button";
        b2.className = "btn btn-primary";
        b2.textContent = "[2] ↑↓ Berbalik Nilai (Turun)";
        b2.disabled = arenaLocked;
        b2.addEventListener("click", () => submitClassify("inverse"));

        btns.append(b1, b2);
        card.appendChild(btns);
      } else {
        const row = document.createElement("div");
        row.className = "arena-input-row";
        row.style.marginTop = "14px";

        const inp = document.createElement("input");
        inp.id = "arena-num-input";
        inp.type = "text";
        inp.inputMode = "decimal";
        inp.className = "arena-input tabular";
        inp.placeholder = "Ketik angka hasil...";
        inp.disabled = arenaLocked;
        inp.addEventListener("keydown", (e) => {
          if (e.key === "Enter") {
            e.preventDefault();
            submitCalc();
          }
        });

        const okBtn = document.createElement("button");
        okBtn.type = "button";
        okBtn.className = "btn btn-primary";
        okBtn.textContent = "Cek (Enter)";
        okBtn.disabled = arenaLocked;
        okBtn.addEventListener("click", submitCalc);

        row.append(inp, okBtn);
        card.appendChild(row);

        const sub = document.createElement("div");
        sub.className = "arena-sub-actions";
        const hintBtn = document.createElement("button");
        hintBtn.type = "button";
        hintBtn.className = "btn btn-outline";
        hintBtn.textContent = "Intip Pola [H]";
        hintBtn.addEventListener("click", () => {
          arenaHintShown = true;
          renderBody();
        });
        sub.appendChild(hintBtn);
        card.appendChild(sub);

        if (arenaHintShown) {
          const hintChip = document.createElement("div");
          hintChip.className = "arena-hint-chip";
          hintChip.textContent = `💡 ${q.hint}`;
          card.appendChild(hintChip);
        }
      }

      if (arenaFeedback) {
        const fb = document.createElement("div");
        fb.className = "arena-feedback";
        fb.style.color = arenaFeedback.ok ? "var(--success)" : "var(--danger)";
        fb.textContent = arenaFeedback.text;
        card.appendChild(fb);
      }

      wrap.appendChild(card);

      const quitBtn = document.createElement("button");
      quitBtn.type = "button";
      quitBtn.className = "btn btn-ghost-danger";
      quitBtn.style.alignSelf = "flex-start";
      quitBtn.textContent = "← Hentikan Sprint";
      quitBtn.addEventListener("click", () => {
        stopArenaTimers();
        arenaPhase = "setup";
        setHyperfocus(false);
        renderBody();
      });
      wrap.appendChild(quitBtn);

      if (arenaMode === "calc" && !arenaLocked) {
        setTimeout(() => {
          const inp = rootContainer.querySelector("#arena-num-input");
          if (inp) inp.focus();
        }, 0);
      }

      return wrap;
    }

    // ==================== TAB 4: UJI CEPAT CAT ====================
    function startDrill() {
      stopDrillTimer();
      drillPhase = "running";
      drillAttempts = 0;
      drillInputs = CAT_GATE_QUESTIONS.map(() => "");
      drillResults = null;
      drillSaveMsg = "";
      drillElapsed = 0;
      drillStartAt = Date.now();
      drillTimer = setInterval(() => {
        drillElapsed = (Date.now() - drillStartAt) / 1000;
        const lbl = rootContainer.querySelector("#drill-timer-lbl");
        if (lbl) lbl.textContent = `${drillElapsed.toFixed(1)} dtk`;
      }, 200);
      renderBody();
    }

    async function finalizeDrill(forceLock) {
      drillAttempts += 1;
      const results = CAT_GATE_QUESTIONS.map((q, i) => {
        const val = normalizeNum(drillInputs[i]);
        const ok = Number.isFinite(val) && Math.abs(val - q.expectedNum) < 0.001;
        return { id: q.id, userRaw: drillInputs[i], expected: q.expectedNum, ok };
      });
      drillResults = results;
      const score = results.filter((r) => r.ok).length;
      const allCorrect = score === CAT_GATE_QUESTIONS.length;

      if (!allCorrect && !forceLock && drillAttempts < 2) {
        playSfx("wrong");
        showToast(`${score}/${CAT_GATE_QUESTIONS.length} benar — cek petunjuk lalu perbaiki!`);
        renderBody();
        return;
      }

      stopDrillTimer();
      drillElapsed = Number(((Date.now() - drillStartAt) / 1000).toFixed(1));
      drillPhase = "done";

      let verdict = "BELUM LULUS — PERLU REVIEW";
      if (allCorrect && drillElapsed <= 90) {
        verdict = "LULUS CEPAT & AKURAT";
      } else if (allCorrect) {
        verdict = "AKURAT, TAPI MASIH TERLALU PELAN";
      }

      const payload = {
        moduleId: "mod-01b",
        moduleTitle: mod01b.title,
        action: "drill",
        score,
        maxScore: CAT_GATE_QUESTIONS.length,
        elapsedSeconds: drillElapsed,
        attempts: drillAttempts,
        verdict,
        answers: results,
      };
      playSfx(allCorrect ? "finish" : "wrong");
      const saved = await saveDrillResult(payload);
      drillSaveMsg = saved.ok
        ? "✓ Tersimpan otomatis ke memori/hasil-latihan.json"
        : "⚠ Gagal menyimpan otomatis — salin ringkasan di bawah.";
      renderBody();
    }

    function renderDrillTab() {
      const wrap = document.createElement("div");
      wrap.style.display = "flex";
      wrap.style.flexDirection = "column";
      wrap.style.gap = "14px";

      if (drillPhase === "ready") {
        const card = document.createElement("div");
        card.className = "card drill-gate";
        card.innerHTML = `
          <div class="card-title">🏁 Uji Cepat CAT — Gerbang Modul #1B</div>
          <p class="card-desc">4 soal sesuai kisi-kisi TIU Numerik SKD (Rasio Total, Rasio Selisih, Senilai Bensin–Jarak, &amp; Berbalik Nilai Proyek Terhenti). Tanpa kalkulator!</p>
          <p class="card-desc" style="font-weight:700;">Target Lulus: <strong>4/4 benar</strong> dalam <strong>≤ 90 detik</strong>.</p>
        `;
        const btn = document.createElement("button");
        btn.type = "button";
        btn.className = "btn btn-primary";
        btn.textContent = "Mulai Timer Uji CAT →";
        btn.addEventListener("click", startDrill);
        card.appendChild(btn);
        wrap.appendChild(card);
        return wrap;
      }

      const head = document.createElement("div");
      head.className = "card";
      head.style.display = "flex";
      head.style.justifyContent = "space-between";
      head.style.alignItems = "center";
      head.style.flexWrap = "wrap";
      head.style.gap = "10px";
      head.innerHTML = `
        <strong>Timer Uji Cepat CAT</strong>
        <span id="drill-timer-lbl" class="tabular" style="font-size:20px;font-weight:800;color:var(--primary);">${drillElapsed.toFixed(1)} dtk</span>
      `;
      wrap.appendChild(head);

      if (drillPhase === "done" && drillResults) {
        const score = drillResults.filter((r) => r.ok).length;
        const okSpeed = score === 4 && drillElapsed <= 90;
        const summary = document.createElement("div");
        summary.className = "card " + (okSpeed ? "card-teal" : "card-tint");
        summary.innerHTML = `
          <div class="card-title">${okSpeed ? "🎉 LULUS CEPAT & AKURAT!" : score === 4 ? "⚠️ AKURAT, TAPI MASIH PERLU LEBIH CEPAT" : "❌ BELUM LULUS"}</div>
          <p class="card-desc" style="margin-bottom:8px;">Skor: <strong>${score}/4</strong> · Waktu: <strong>${drillElapsed.toFixed(1)} detik</strong> · Percobaan: <strong>${drillAttempts}</strong></p>
          <p style="font-size:12.5px;color:var(--muted);margin:0;">${drillSaveMsg}</p>
        `;

        const act = document.createElement("div");
        act.style.display = "flex";
        act.style.flexWrap = "wrap";
        act.style.gap = "10px";
        act.style.marginTop = "12px";

        const copyBtn = document.createElement("button");
        copyBtn.type = "button";
        copyBtn.className = "btn btn-primary";
        copyBtn.textContent = "📋 Salin Ringkasan untuk Chat Tutor";
        copyBtn.addEventListener("click", () => {
          const lines = [
            `Hasil Uji Cepat CAT Modul #1B (Rasio, Senilai & Berbalik Nilai)`,
            `- Skor: ${score}/4`,
            `- Waktu: ${drillElapsed.toFixed(1)} detik`,
            `- Percobaan: ${drillAttempts}`,
            ...drillResults.map((r) => `  Soal ${r.id}: jawaban="${r.userRaw}" (${r.ok ? "benar" : "salah"})`),
          ];
          copyText(lines.join("\n"));
        });

        const retryBtn = document.createElement("button");
        retryBtn.type = "button";
        retryBtn.className = "btn btn-outline";
        retryBtn.textContent = "🔁 Ulangi Uji CAT";
        retryBtn.addEventListener("click", startDrill);

        act.append(copyBtn, retryBtn);
        summary.appendChild(act);
        wrap.appendChild(summary);
      }

      CAT_GATE_QUESTIONS.forEach((q, idx) => {
        const res = drillResults ? drillResults[idx] : null;
        const card = document.createElement("div");
        card.className = "card";
        card.innerHTML = `
          <div style="display:flex;justify-content:space-between;align-items:center;gap:8px;margin-bottom:6px;">
            <span class="tag tag-live">Soal ${q.id} · ${q.tag}</span>
            ${res ? `<span class="tag ${res.ok ? "tag-done" : "tag-sedang"}">${res.ok ? "Benar" : "Cek lagi"}</span>` : ""}
          </div>
          <p style="margin:0 0 10px;font-size:14.5px;line-height:1.5;">${q.prompt}</p>
        `;

        const row = document.createElement("div");
        row.style.display = "flex";
        row.style.alignItems = "center";
        row.style.gap = "8px";

        const inp = document.createElement("input");
        inp.type = "text";
        inp.inputMode = "decimal";
        inp.className = "arena-input tabular";
        inp.style.maxWidth = "200px";
        inp.placeholder = "Jawaban angka...";
        inp.value = drillInputs[idx];
        inp.disabled = drillPhase === "done";
        inp.addEventListener("input", () => {
          drillInputs[idx] = inp.value;
        });

        const unit = document.createElement("span");
        unit.style.color = "var(--muted)";
        unit.style.fontWeight = "600";
        unit.textContent = q.unitLabel;

        row.append(inp, unit);
        card.appendChild(row);

        if (res) {
          const fb = document.createElement("div");
          fb.style.marginTop = "8px";
          fb.style.fontSize = "13px";
          fb.style.color = res.ok ? "var(--success)" : "var(--warn)";
          fb.textContent = res.ok
            ? `✓ Benar! ${q.solution}`
            : drillPhase === "running"
              ? `Petunjuk: ${q.hint}`
              : `✕ Kunci: ${q.solution}`;
          card.appendChild(fb);
        }

        wrap.appendChild(card);
      });

      if (drillPhase === "running") {
        const actions = document.createElement("div");
        actions.style.display = "flex";
        actions.style.justifyContent = "flex-end";
        actions.style.gap = "10px";

        if (drillAttempts >= 1) {
          const lockBtn = document.createElement("button");
          lockBtn.type = "button";
          lockBtn.className = "btn btn-outline";
          lockBtn.textContent = "Kunci & Lihat Pembahasan";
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
      if (activeTab === "konsep") rootContainer.appendChild(renderKonsepTab());
      else if (activeTab === "sim") rootContainer.appendChild(renderSimTab());
      else if (activeTab === "arena") rootContainer.appendChild(renderArenaTab());
      else rootContainer.appendChild(renderDrillTab());
    }

    renderTabs();
    renderBody();

    return () => {
      document.removeEventListener("keydown", handleGlobalKeydown);
      stopSimAnim();
      stopArenaTimers();
      stopDrillTimer();
    };
  },
};
