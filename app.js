import { mod00 } from "./modules/mod-00.js";
import { mod01a } from "./modules/mod-01a.js";
import { mod01b } from "./modules/mod-01b.js";
import {
  computeCoachSummary,
  evaluateSprint,
  formatActionName,
  CURATED_MEDIA,
} from "./coach.js";

const MODULE_REGISTRY = {
  "mod-00": mod00,
  "mod-01a": mod01a,
  "mod-01b": mod01b,
};

const ROADMAP_TO_MODULE = {
  0: "mod-00",
  1: "mod-01b",
};

const ROADMAP_SUBMODULES = {
  1: [
    { id: "mod-01a", label: "1A · Persen ↔ Pecahan" },
    { id: "mod-01b", label: "1B · Rasio & Perbandingan" },
  ],
};

const SPRINT_DURATION_SEC = 10 * 60;
const XP_PER_LEVEL = 250;

const appState = {
  activeModuleId: "mod-01a",
  activeFilter: "all",
  roadmap: [],
  history: [],
  network: null,
  targetDate: "2027-04-01",
  today: "2026-12-24",
  hyperfocus: false,
  soundEnabled: localStorage.getItem("studio_sound") !== "off",
  sprintSecLeft: SPRINT_DURATION_SEC,
  sprintRunning: false,
  xp: Math.max(0, Number(localStorage.getItem("studio_xp") || 0) || 0),
};

const els = {
  xpPill: document.getElementById("xp-pill"),
  countdownPill: document.getElementById("countdown-pill"),
  btnSprint: document.getElementById("btn-sprint"),
  btnSound: document.getElementById("btn-sound"),
  btnHyperfocus: document.getElementById("btn-hyperfocus"),
  btnCoach: document.getElementById("btn-coach"),
  coachModal: document.getElementById("coach-modal"),
  coachModalBody: document.getElementById("coach-modal-body"),
  btnCloseCoach: document.getElementById("btn-close-coach"),
  btnMobile: document.getElementById("btn-mobile"),
  btnTheme: document.getElementById("btn-theme"),
  btnSidebar: document.getElementById("btn-sidebar"),
  sidebar: document.getElementById("sidebar"),
  sidebarBackdrop: document.getElementById("sidebar-backdrop"),
  mobileModal: document.getElementById("mobile-modal"),
  mobileModalBody: document.getElementById("mobile-modal-body"),
  btnCloseMobile: document.getElementById("btn-close-mobile"),
  progressLabel: document.getElementById("progress-label"),
  progressFill: document.getElementById("progress-fill"),
  filterStrip: document.getElementById("filter-strip"),
  roadmapList: document.getElementById("roadmap-list"),
  moduleKicker: document.getElementById("module-kicker"),
  moduleTitle: document.getElementById("module-title"),
  moduleSubtitle: document.getElementById("module-subtitle"),
  moduleTabs: document.getElementById("module-tabs"),
  moduleRoot: document.getElementById("module-root"),
  btnSkip: document.getElementById("btn-skip"),
  toast: document.getElementById("toast"),
};

let toastTimer = null;
let sprintInterval = null;
let audioCtx = null;
let visibilityHook = null;
let hiddenAt = null;
let activeCleanup = null;

export function showToast(message) {
  els.toast.textContent = message;
  els.toast.classList.add("show");
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => els.toast.classList.remove("show"), 3400);
}

function ensureAudioContext() {
  if (!appState.soundEnabled) return null;
  try {
    if (!audioCtx) {
      const Ctx = window.AudioContext || window.webkitAudioContext;
      if (!Ctx) return null;
      audioCtx = new Ctx();
    }
    if (audioCtx.state === "suspended") {
      audioCtx.resume().catch(() => {});
    }
    return audioCtx;
  } catch {
    return null;
  }
}

function playChipNote(ctx, freq, startOffset, duration, type = "square", gainPeak = 0.06, slideTo = null) {
  const now = ctx.currentTime + startOffset;
  const osc = ctx.createOscillator();
  const gain = ctx.createGain();
  osc.type = type;
  osc.frequency.setValueAtTime(freq, now);
  if (slideTo) {
    osc.frequency.setValueAtTime(slideTo, now + duration * 0.45);
  }
  // NES envelope: instant attack, flat sustain, crisp cutoff
  gain.gain.setValueAtTime(0.0001, now);
  gain.gain.linearRampToValueAtTime(gainPeak, now + 0.003);
  gain.gain.setValueAtTime(gainPeak, now + Math.max(0.006, duration - 0.012));
  gain.gain.linearRampToValueAtTime(0.0001, now + duration);
  osc.connect(gain);
  gain.connect(ctx.destination);
  osc.start(now);
  osc.stop(now + duration + 0.01);
}

function getLevel(xp) {
  return Math.floor(xp / XP_PER_LEVEL) + 1;
}

function renderXpPill(bump = false) {
  if (!els.xpPill) return;
  const lvl = getLevel(appState.xp);
  els.xpPill.textContent = `⭐ Lv.${lvl} · ${appState.xp} XP`;
  if (bump) {
    els.xpPill.classList.remove("xp-bump");
    void els.xpPill.offsetWidth;
    els.xpPill.classList.add("xp-bump");
    setTimeout(() => els.xpPill.classList.remove("xp-bump"), 280);
  }
}

function spawnXpPop(text, variant = "") {
  const el = document.createElement("div");
  el.className = "xp-pop" + (variant ? ` ${variant}` : "");
  el.textContent = text;
  const x = window.innerWidth * (0.45 + Math.random() * 0.1);
  const y = Math.min(window.innerHeight * 0.32, 220);
  el.style.left = `${x}px`;
  el.style.top = `${y}px`;
  document.body.appendChild(el);
  setTimeout(() => el.remove(), 1000);
}

function spawnConfetti(count = 18) {
  const colors = ["#f59e0b", "#ea580c", "#10b981", "#0d9488", "#8b5cf6", "#ec4899", "#3b82f6"];
  const originX = window.innerWidth * 0.5;
  const originY = Math.min(window.innerHeight * 0.35, 240);
  for (let i = 0; i < count; i++) {
    const p = document.createElement("div");
    p.className = "confetti-piece";
    const angle = Math.random() * Math.PI * 2;
    const dist = 70 + Math.random() * 170;
    const dx = Math.cos(angle) * dist;
    const dy = Math.sin(angle) * dist + 90 + Math.random() * 110;
    const rot = (Math.random() - 0.5) * 720;
    const dur = 680 + Math.random() * 480;
    p.style.left = `${originX}px`;
    p.style.top = `${originY}px`;
    p.style.background = colors[i % colors.length];
    p.style.setProperty("--dx", `${dx.toFixed(0)}px`);
    p.style.setProperty("--dy", `${dy.toFixed(0)}px`);
    p.style.setProperty("--rot", `${rot.toFixed(0)}deg`);
    p.style.setProperty("--dur", `${dur.toFixed(0)}ms`);
    document.body.appendChild(p);
    setTimeout(() => p.remove(), dur + 60);
  }
}

export function awardXp(amount, label = "", variant = "") {
  if (!Number.isFinite(amount) || amount <= 0) return;
  const prevLvl = getLevel(appState.xp);
  appState.xp += Math.round(amount);
  localStorage.setItem("studio_xp", String(appState.xp));
  const nextLvl = getLevel(appState.xp);
  renderXpPill(true);
  spawnXpPop(label || `+${amount} XP`, variant);

  if (nextLvl > prevLvl) {
    spawnConfetti(32);
    setTimeout(() => spawnXpPop(`🎉 LEVEL ${nextLvl}!`, "levelup"), 260);
    showToast(`🎉 Naik ke Level ${nextLvl}! Total ${appState.xp} XP — konsisten banget!`);
    playSfx("levelup");
  }
}

export function playSfx(kind, streak = 1) {
  if (kind === "correct") {
    awardXp(10, `+10 XP`, "");
  } else if (kind === "combo") {
    awardXp(25, `🔥 COMBO +25 XP!`, "combo");
    spawnConfetti(18);
  } else if (kind === "finish") {
    awardXp(50, `🏁 SELESAI +50 XP!`, "combo");
    spawnConfetti(28);
  }

  const ctx = ensureAudioContext();
  if (!ctx) return;
  try {
    if (kind === "click") {
      // NES menu cursor pip
      playChipNote(ctx, 880, 0, 0.032, "square", 0.035, 1320);
    } else if (kind === "correct") {
      // NES coin chime (steps up slightly with streak)
      const ratio = Math.pow(1.06, Math.min(Math.max(0, streak - 1), 6));
      playChipNote(ctx, 988 * ratio, 0, 0.075, "square", 0.055);
      playChipNote(ctx, 1319 * ratio, 0.065, 0.16, "square", 0.055);
    } else if (kind === "combo") {
      // NES power-up arpeggio
      playChipNote(ctx, 523, 0, 0.055, "square", 0.055);
      playChipNote(ctx, 659, 0.05, 0.055, "square", 0.055);
      playChipNote(ctx, 784, 0.1, 0.055, "square", 0.055);
      playChipNote(ctx, 1047, 0.15, 0.065, "square", 0.06);
      playChipNote(ctx, 1319, 0.21, 0.18, "square", 0.06);
    } else if (kind === "levelup") {
      // NES 1-UP fanfare (square lead + triangle bass)
      playChipNote(ctx, 659, 0, 0.08, "square", 0.06);
      playChipNote(ctx, 784, 0.08, 0.08, "square", 0.06);
      playChipNote(ctx, 1319, 0.16, 0.08, "square", 0.06);
      playChipNote(ctx, 1047, 0.24, 0.08, "square", 0.06);
      playChipNote(ctx, 1175, 0.32, 0.08, "square", 0.06);
      playChipNote(ctx, 1568, 0.4, 0.26, "square", 0.065);
      playChipNote(ctx, 262, 0, 0.24, "triangle", 0.09);
      playChipNote(ctx, 392, 0.24, 0.42, "triangle", 0.09);
    } else if (kind === "wrong") {
      // Classic 8-bit bonk/buzz
      playChipNote(ctx, 220, 0, 0.085, "square", 0.055, 165);
      playChipNote(ctx, 155, 0.08, 0.15, "square", 0.05, 110);
    } else if (kind === "finish") {
      // NES stage clear jingle
      playChipNote(ctx, 523, 0, 0.085, "square", 0.055);
      playChipNote(ctx, 659, 0.08, 0.085, "square", 0.055);
      playChipNote(ctx, 784, 0.16, 0.085, "square", 0.055);
      playChipNote(ctx, 1047, 0.24, 0.11, "square", 0.06);
      playChipNote(ctx, 784, 0.35, 0.09, "square", 0.055);
      playChipNote(ctx, 1047, 0.44, 0.28, "square", 0.065);
      playChipNote(ctx, 262, 0, 0.35, "triangle", 0.085);
      playChipNote(ctx, 392, 0.35, 0.37, "triangle", 0.085);
    }
  } catch {
    // Abaikan jika audio diblokir browser
  }
}

function setSidebarOpen(open) {
  const isOpen = Boolean(open);
  els.sidebar.classList.toggle("open", isOpen);
  if (els.sidebarBackdrop) {
    els.sidebarBackdrop.classList.toggle("open", isOpen);
  }
}

export function setHyperfocus(enabled) {
  appState.hyperfocus = Boolean(enabled);
  document.body.setAttribute("data-hyperfocus", appState.hyperfocus ? "true" : "false");
  els.btnHyperfocus.classList.toggle("active-focus", appState.hyperfocus);
  els.btnHyperfocus.textContent = appState.hyperfocus ? "✕ Keluar Fokus" : "⚡ Hyperfocus";
  if (appState.hyperfocus) {
    setSidebarOpen(false);
  }
}

export function isHyperfocus() {
  return appState.hyperfocus;
}

function registerVisibilityHook(fn) {
  visibilityHook = typeof fn === "function" ? fn : null;
}

function formatSprint(sec) {
  const m = String(Math.floor(sec / 60)).padStart(2, "0");
  const s = String(sec % 60).padStart(2, "0");
  return `${m}:${s}`;
}

function renderSprintBtn() {
  els.btnSprint.textContent = `${appState.sprintRunning ? "⏸" : "⏱"} ${formatSprint(appState.sprintSecLeft)}`;
  els.btnSprint.classList.toggle("sprint-running", appState.sprintRunning);
}

function toggleSprint() {
  if (appState.sprintRunning) {
    appState.sprintRunning = false;
    clearInterval(sprintInterval);
    sprintInterval = null;
    renderSprintBtn();
    showToast("Sprint fokus dijeda.");
    return;
  }
  if (appState.sprintSecLeft <= 0) {
    appState.sprintSecLeft = SPRINT_DURATION_SEC;
  }
  appState.sprintRunning = true;
  renderSprintBtn();
  showToast("⏱ Sprint 10 menit mulai! Satu fokus, abaikan tab lain.");
  sprintInterval = setInterval(() => {
    appState.sprintSecLeft -= 1;
    if (appState.sprintSecLeft <= 0) {
      appState.sprintSecLeft = SPRINT_DURATION_SEC;
      appState.sprintRunning = false;
      clearInterval(sprintInterval);
      sprintInterval = null;
      playSfx("finish");
      showToast("🎉 Sprint 10 menit selesai! Istirahat 2 menit, minum air dulu!");
    }
    renderSprintBtn();
  }, 1000);
}

function resetSprint() {
  clearInterval(sprintInterval);
  sprintInterval = null;
  appState.sprintRunning = false;
  appState.sprintSecLeft = SPRINT_DURATION_SEC;
  renderSprintBtn();
  showToast("Timer sprint di-reset ke 10:00.");
}

function renderSoundBtn() {
  els.btnSound.textContent = appState.soundEnabled ? "🔊 Suara" : "🔇 Bisu";
}

const LOCAL_HISTORY_KEY = "studio_drill_history_v1";

function readLocalHistory() {
  try {
    const raw = localStorage.getItem(LOCAL_HISTORY_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
}

function writeLocalHistory(records) {
  try {
    localStorage.setItem(LOCAL_HISTORY_KEY, JSON.stringify(records));
  } catch {
    // Abaikan jika penyimpanan penuh
  }
}

export async function saveDrillResult(payload) {
  try {
    const res = await fetch("/api/submit-drill", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(payload),
    });
    const contentType = res.headers.get("content-type") || "";
    if (!res.ok || !contentType.includes("application/json")) {
      throw new Error("Mode statis (GitHub Pages)");
    }
    const data = await res.json();
    if (!data.ok) {
      throw new Error(data.error || "Gagal menyimpan hasil.");
    }
    appState.history.push({ ...payload, savedAt: data.savedAt });
    return { ok: true, savedAt: data.savedAt, totalRecords: data.totalRecords };
  } catch {
    const savedAt = new Date().toISOString();
    const record = { ...payload, savedAt };
    const local = readLocalHistory();
    local.push(record);
    writeLocalHistory(local);
    appState.history.push(record);
    return { ok: true, savedAt, totalRecords: appState.history.length, localOnly: true };
  }
}

export async function copyText(text) {
  if (navigator.clipboard && window.isSecureContext) {
    try {
      await navigator.clipboard.writeText(text);
      showToast("Berhasil disalin!");
      return true;
    } catch {
      // Lanjut ke fallback execCommand di bawah
    }
  }
  try {
    const ta = document.createElement("textarea");
    ta.value = text;
    ta.setAttribute("readonly", "");
    ta.style.position = "fixed";
    ta.style.left = "-9999px";
    ta.style.top = "0";
    ta.style.opacity = "0";
    document.body.appendChild(ta);
    ta.focus();
    ta.select();
    ta.setSelectionRange(0, text.length);
    const ok = document.execCommand("copy");
    document.body.removeChild(ta);
    if (ok) {
      showToast("Berhasil disalin!");
      return true;
    }
  } catch {
    // Abaikan, tampilkan pesan manual
  }
  showToast("Gagal menyalin otomatis. Blok teks lalu salin manual.");
  return false;
}

function renderMobileModal() {
  if (!els.mobileModalBody) return;
  els.mobileModalBody.replaceChildren();

  const net = appState.network || { lan: [], tailscale: [], other: [] };
  const groups = [
    {
      title: "Wi-Fi yang sama (LAN)",
      desc: "Buka di browser HP saat terhubung ke Wi-Fi rumah yang sama.",
      items: Array.isArray(net.lan) ? net.lan : [],
    },
    {
      title: "Tailscale (Luar rumah / kuota HP)",
      desc: "Pastikan aplikasi Tailscale aktif di HP dengan akun yang sama.",
      items: Array.isArray(net.tailscale) ? net.tailscale : [],
    },
  ];

  let totalLinks = 0;
  for (const group of groups) {
    if (group.items.length === 0) continue;
    totalLinks += group.items.length;

    const section = document.createElement("div");
    section.className = "modal-section";

    const heading = document.createElement("div");
    heading.className = "modal-section-title";
    heading.textContent = group.title;
    section.appendChild(heading);

    const hint = document.createElement("div");
    hint.className = "modal-section-desc";
    hint.textContent = group.desc;
    section.appendChild(hint);

    for (const item of group.items) {
      const row = document.createElement("div");
      row.className = "url-row";

      const code = document.createElement("code");
      code.className = "url-code tabular";
      code.textContent = item.url;

      const btn = document.createElement("button");
      btn.type = "button";
      btn.className = "btn btn-outline";
      btn.textContent = "Salin";
      btn.addEventListener("click", () => copyText(item.url));

      row.appendChild(code);
      row.appendChild(btn);
      section.appendChild(row);
    }

    els.mobileModalBody.appendChild(section);
  }

  if (totalLinks === 0) {
    const empty = document.createElement("div");
    empty.className = "modal-section-desc";
    empty.textContent =
      "Alamat jaringan belum terdeteksi dari server. Pastikan Web Studio dijalankan melalui mulai-belajar.bat atau node web/server.mjs.";
    els.mobileModalBody.appendChild(empty);
  }

  const tip = document.createElement("div");
  tip.className = "modal-tip";
  tip.innerHTML =
    "<strong>Tip seperti aplikasi:</strong> di Chrome HP, buka link di atas lalu pilih menu <strong>⋮ → Tambahkan ke layar utama</strong>.";
  els.mobileModalBody.appendChild(tip);
}

function openMobileModal() {
  if (!els.mobileModal) return;
  renderMobileModal();
  els.mobileModal.hidden = false;
}

function closeMobileModal() {
  if (!els.mobileModal) return;
  els.mobileModal.hidden = true;
}

function renderCoachModal() {
  if (!els.coachModalBody) return;
  els.coachModalBody.replaceChildren();

  const stats = computeCoachSummary(appState.history, appState.roadmap, appState.today);

  // 1. Misi Prioritas (1-klik langsung lompat)
  const missionBox = document.createElement("div");
  missionBox.className = "coach-mission-box";
  missionBox.innerHTML = `
    <div style="flex:1 1 260px;">
      <div class="readout-label" style="color:var(--primary);">Misi Prioritas Sekarang</div>
      <div style="font-size:16px;font-weight:800;margin-top:2px;">${stats.mission.title}</div>
      <div style="font-size:13px;color:var(--muted);margin-top:2px;">${stats.mission.detail}</div>
    </div>
    <button id="coach-go-mission" class="btn btn-primary" type="button">Gas Misi Ini →</button>
  `;
  missionBox.querySelector("#coach-go-mission").addEventListener("click", () => {
    closeCoachModal();
    mountModule(stats.mission.moduleId);
    setHyperfocus(false);
  });
  els.coachModalBody.appendChild(missionBox);

  // 2. KPI Hari Ini
  const kpi = document.createElement("div");
  kpi.className = "coach-kpi-grid";
  kpi.innerHTML = `
    <div class="summary-tile">
      <div class="readout-label">Sprint Hari Ini</div>
      <div class="summary-val tabular">${stats.todaySprints}</div>
    </div>
    <div class="summary-tile">
      <div class="readout-label">Soal Hari Ini</div>
      <div class="summary-val tabular">${stats.totalQuestionsToday}</div>
    </div>
    <div class="summary-tile">
      <div class="readout-label">Rata² Akurasi</div>
      <div class="summary-val tabular" style="color:${stats.avgAccToday >= 90 ? "var(--success)" : stats.avgAccToday >= 75 ? "var(--warn)" : "var(--ink)"};">${stats.todaySprints ? stats.avgAccToday + "%" : "—"}</div>
    </div>
    <div class="summary-tile">
      <div class="readout-label">Total Lulus</div>
      <div class="summary-val tabular" style="color:var(--success);">${stats.passedCount}/${stats.totalSprints}</div>
    </div>
  `;
  els.coachModalBody.appendChild(kpi);

  // 3. Jadwal Review Jatuh Tempo
  if (stats.dueReviews.length > 0) {
    const rev = document.createElement("div");
    rev.className = "modal-section";
    rev.innerHTML = `<div class="modal-section-title">⏰ Review Spaced Repetition Jatuh Tempo</div>`;
    const list = document.createElement("div");
    list.className = "coach-history-list";
    for (const item of stats.dueReviews) {
      const row = document.createElement("div");
      row.className = "coach-history-row";
      row.innerHTML = `<strong>#${item.id} ${item.title}</strong><span class="tag tag-sedang">Review ${item.interval} (${item.nextReview})</span>`;
      list.appendChild(row);
    }
    rev.appendChild(list);
    els.coachModalBody.appendChild(rev);
  }

  // 4. Riwayat Sprint Terakhir + Vonis Otomatis
  const histSec = document.createElement("div");
  histSec.className = "modal-section";
  histSec.innerHTML = `<div class="modal-section-title">🏁 10 Sprint Terakhir</div>`;
  if (stats.recent.length === 0) {
    const empty = document.createElement("div");
    empty.className = "modal-section-desc";
    empty.textContent = "Belum ada rekor sprint tersimpan. Selesaikan 1 sprint drilling dulu!";
    histSec.appendChild(empty);
  } else {
    const list = document.createElement("div");
    list.className = "coach-history-list";
    for (const r of stats.recent) {
      const ev = evaluateSprint(r);
      const row = document.createElement("div");
      row.className = "coach-history-row tabular";
      row.innerHTML = `
        <span><strong>${formatActionName(r)}</strong></span>
        <span style="display:inline-flex;align-items:center;gap:8px;">
          <span>${r.accuracyPct}% · ${r.avgSecondsPerQ} dtk</span>
          <span class="coach-badge ${ev.verdict}">${ev.badge}</span>
        </span>
      `;
      list.appendChild(row);
    }
    histSec.appendChild(list);
  }
  els.coachModalBody.appendChild(histSec);

  // 5. Media Belajar Luar Terkurasi
  const mediaSec = document.createElement("div");
  mediaSec.className = "modal-section";
  mediaSec.innerHTML = `<div class="modal-section-title">🎬 Media Belajar Pilihan (Satu Atap)</div><div class="modal-section-desc">Sumber luar terkurasi untuk pendalaman visual, video, dan lab Fisika.</div>`;
  const mediaGrid = document.createElement("div");
  mediaGrid.className = "media-grid";
  for (const m of CURATED_MEDIA) {
    const card = document.createElement("div");
    card.className = "media-card";
    card.innerHTML = `
      <span class="tag tag-live" style="align-self:flex-start;">${m.category}</span>
      <strong style="font-size:13.5px;line-height:1.3;">${m.title}</strong>
      <span style="font-size:12.5px;color:var(--muted);line-height:1.4;">${m.desc}</span>
      <a href="${m.url}" target="_blank" rel="noopener noreferrer">${m.cta}</a>
    `;
    mediaGrid.appendChild(card);
  }
  mediaSec.appendChild(mediaGrid);
  els.coachModalBody.appendChild(mediaSec);
}

function openCoachModal() {
  if (!els.coachModal) return;
  renderCoachModal();
  els.coachModal.hidden = false;
}

function closeCoachModal() {
  if (!els.coachModal) return;
  els.coachModal.hidden = true;
}

function initTheme() {
  const saved = localStorage.getItem("studio_theme") || "light";
  applyTheme(saved);
  els.btnTheme.addEventListener("click", () => {
    const current = document.documentElement.getAttribute("data-theme") || "light";
    const next = current === "dark" ? "light" : "dark";
    applyTheme(next);
    localStorage.setItem("studio_theme", next);
  });
}

function applyTheme(theme) {
  document.documentElement.setAttribute("data-theme", theme);
  els.btnTheme.textContent = theme === "dark" ? "☀️ Terang" : "🌙 Gelap";
}

function renderCountdown() {
  const target = new Date(appState.targetDate + "T00:00:00");
  const now = new Date();
  const base = now > new Date("2026-01-01") ? now : new Date(appState.today + "T00:00:00");
  const diffDays = Math.max(0, Math.ceil((target - base) / (1000 * 60 * 60 * 24)));
  const weeks = Math.ceil(diffDays / 7);
  els.countdownPill.textContent = `🎯 ±${diffDays} hari (${weeks} mgg) → April 2027`;
}

function renderRoadmap() {
  const total = appState.roadmap.length || 18;
  const confirmed = appState.roadmap.filter((r) => r.status === "Terkonfirmasi").length;
  els.progressLabel.textContent = `${confirmed} / ${total}`;
  els.progressFill.style.width = `${Math.round((confirmed / total) * 100)}%`;

  els.roadmapList.replaceChildren();
  const filtered = appState.roadmap.filter((item) => {
    if (appState.activeFilter === "all") return true;
    return item.topic.toLowerCase().includes(appState.activeFilter.toLowerCase());
  });

  if (filtered.length === 0) {
    const empty = document.createElement("div");
    empty.style.fontSize = "12.5px";
    empty.style.color = "var(--muted)";
    empty.textContent = "Tidak ada modul di filter ini.";
    els.roadmapList.appendChild(empty);
    return;
  }

  for (const item of filtered) {
    const mappedId = ROADMAP_TO_MODULE[item.id];
    const isAvailable = Boolean(mappedId && MODULE_REGISTRY[mappedId]);
    const subs = ROADMAP_SUBMODULES[item.id];
    const isActive = subs
      ? subs.some((s) => s.id === appState.activeModuleId)
      : mappedId === appState.activeModuleId;

    const btn = document.createElement("button");
    btn.type = "button";
    btn.className = "roadmap-item";
    if (isActive) btn.classList.add("active");
    if (!isAvailable) {
      btn.classList.add("locked");
      btn.disabled = true;
    }

    const num = document.createElement("span");
    num.className = "roadmap-num tabular";
    num.textContent = String(item.id);

    const meta = document.createElement("div");
    meta.className = "roadmap-meta";

    const name = document.createElement("div");
    name.className = "roadmap-name";
    name.textContent = item.title;

    const tags = document.createElement("div");
    tags.className = "roadmap-tags";

    const topicTag = document.createElement("span");
    topicTag.className = "tag";
    topicTag.textContent = item.topic;
    tags.appendChild(topicTag);

    const stateTag = document.createElement("span");
    if (item.status === "Terkonfirmasi") {
      stateTag.className = "tag tag-done";
      stateTag.textContent = "Terkonfirmasi";
    } else if (isAvailable) {
      stateTag.className = "tag tag-live";
      stateTag.textContent = item.status === "Sedang" ? "Aktif · Tersedia" : "Tersedia";
    } else {
      stateTag.className = "tag";
      stateTag.textContent = "Menunggu Giliran";
    }
    tags.appendChild(stateTag);

    meta.appendChild(name);
    meta.appendChild(tags);
    btn.appendChild(num);
    btn.appendChild(meta);

    if (isAvailable) {
      btn.addEventListener("click", () => {
        mountModule(mappedId);
        setSidebarOpen(false);
      });
    }

    els.roadmapList.appendChild(btn);

    if (subs) {
      const subWrap = document.createElement("div");
      subWrap.style.display = "flex";
      subWrap.style.flexDirection = "column";
      subWrap.style.gap = "4px";
      subWrap.style.margin = "-2px 0 4px 28px";
      for (const s of subs) {
        const sb = document.createElement("button");
        sb.type = "button";
        sb.className = "filter-pill" + (appState.activeModuleId === s.id ? " active" : "");
        sb.style.textAlign = "left";
        sb.style.borderRadius = "8px";
        sb.style.padding = "5px 10px";
        sb.textContent = s.label;
        sb.addEventListener("click", () => {
          mountModule(s.id);
          setSidebarOpen(false);
        });
        subWrap.appendChild(sb);
      }
      els.roadmapList.appendChild(subWrap);
    }
  }
}

function mountModule(moduleId) {
  const mod = MODULE_REGISTRY[moduleId];
  if (!mod) return;

  if (typeof activeCleanup === "function") {
    activeCleanup();
    activeCleanup = null;
  }
  visibilityHook = null;

  appState.activeModuleId = moduleId;
  els.moduleKicker.textContent = mod.kicker;
  els.moduleTitle.textContent = mod.title;
  els.moduleSubtitle.textContent = mod.subtitle;

  const maybeCleanup = mod.mount({
    tabsContainer: els.moduleTabs,
    rootContainer: els.moduleRoot,
    saveDrillResult,
    copyText,
    showToast,
    setHyperfocus,
    isHyperfocus,
    playSfx,
    registerVisibilityHook,
    history: appState.history.filter((h) => h.moduleId === moduleId),
  });

  if (typeof maybeCleanup === "function") {
    activeCleanup = maybeCleanup;
  }

  renderRoadmap();
}

function wireEvents() {
  renderSoundBtn();
  renderSprintBtn();
  renderXpPill();

  // Tactile click sound untuk semua tombol/tab/pill (global)
  document.addEventListener("pointerdown", (e) => {
    const target = e.target.closest("button, .tab-btn, .filter-pill, .roadmap-item");
    if (!target || target.disabled) return;
    if (target.id === "btn-sound") return;
    playSfx("click");
  });

  els.btnSidebar.addEventListener("click", () => {
    setSidebarOpen(!els.sidebar.classList.contains("open"));
  });

  if (els.sidebarBackdrop) {
    els.sidebarBackdrop.addEventListener("click", () => setSidebarOpen(false));
  }

  if (els.btnCoach) {
    els.btnCoach.addEventListener("click", openCoachModal);
  }

  if (els.btnCloseCoach) {
    els.btnCloseCoach.addEventListener("click", closeCoachModal);
  }

  if (els.coachModal) {
    els.coachModal.addEventListener("click", (e) => {
      if (e.target === els.coachModal) closeCoachModal();
    });
  }

  if (els.btnMobile) {
    els.btnMobile.addEventListener("click", openMobileModal);
  }

  if (els.btnCloseMobile) {
    els.btnCloseMobile.addEventListener("click", closeMobileModal);
  }

  if (els.mobileModal) {
    els.mobileModal.addEventListener("click", (e) => {
      if (e.target === els.mobileModal) closeMobileModal();
    });
  }

  els.btnSprint.addEventListener("click", toggleSprint);
  els.btnSprint.addEventListener("dblclick", resetSprint);

  els.btnSound.addEventListener("click", () => {
    appState.soundEnabled = !appState.soundEnabled;
    localStorage.setItem("studio_sound", appState.soundEnabled ? "on" : "off");
    renderSoundBtn();
    if (appState.soundEnabled) playSfx("correct", 1);
    showToast(appState.soundEnabled ? "Efek suara aktif." : "Efek suara dibisukan.");
  });

  els.btnHyperfocus.addEventListener("click", () => {
    setHyperfocus(!appState.hyperfocus);
  });

  document.addEventListener("keydown", (e) => {
    if (e.key === "Escape") {
      if (els.coachModal && !els.coachModal.hidden) {
        closeCoachModal();
        return;
      }
      if (els.mobileModal && !els.mobileModal.hidden) {
        closeMobileModal();
        return;
      }
      if (els.sidebar.classList.contains("open")) {
        setSidebarOpen(false);
        return;
      }
      if (appState.hyperfocus) {
        const tag = (document.activeElement?.tagName || "").toLowerCase();
        if (tag !== "input" && tag !== "textarea" && tag !== "select") {
          setHyperfocus(false);
        }
      }
    }
  });

  document.addEventListener("visibilitychange", () => {
    if (document.hidden) {
      hiddenAt = Date.now();
      if (visibilityHook) visibilityHook({ state: "hidden", awayMs: 0 });
    } else {
      const awayMs = hiddenAt ? Date.now() - hiddenAt : 0;
      hiddenAt = null;
      if (visibilityHook) visibilityHook({ state: "visible", awayMs });
    }
  });

  els.filterStrip.addEventListener("click", (e) => {
    const pill = e.target.closest(".filter-pill");
    if (!pill) return;
    appState.activeFilter = pill.dataset.filter || "all";
    els.filterStrip.querySelectorAll(".filter-pill").forEach((el) => {
      el.classList.toggle("active", el === pill);
    });
    renderRoadmap();
  });

  els.btnSkip.addEventListener("click", async () => {
    const mod = MODULE_REGISTRY[appState.activeModuleId];
    if (!mod) return;
    const confirmed = window.confirm(
      `Yakin mau skip ${mod.title}? Keputusan ini akan dicatat agar tutor langsung loncat ke materi berikutnya.`
    );
    if (!confirmed) return;

    const result = await saveDrillResult({
      moduleId: mod.id,
      moduleTitle: mod.title,
      action: "skip",
      note: "User menekan tombol Skip Bagian Ini di Web Studio.",
    });

    if (result.ok) {
      showToast(`Tersimpan! Ketik "skip ${mod.shortLabel}, lanjut!" di chat tutor.`);
    } else {
      showToast(`Server belum merespons (${result.error}). Ketik "skip ${mod.shortLabel}" di chat.`);
    }
  });
}

async function boot() {
  initTheme();
  wireEvents();
  let loadedFromApi = false;
  try {
    const res = await fetch("/api/state", { cache: "no-store" });
    const contentType = res.headers.get("content-type") || "";
    if (res.ok && contentType.includes("application/json")) {
      const data = await res.json();
      appState.targetDate = data.targetDate || appState.targetDate;
      appState.today = data.today || appState.today;
      appState.roadmap = Array.isArray(data.roadmap) ? data.roadmap : [];
      appState.history = Array.isArray(data.history) ? data.history : [];
      appState.network = data.network || null;
      loadedFromApi = true;
    }
  } catch {
    // Fallback ke mode statis (GitHub Pages) di bawah
  }

  if (!loadedFromApi) {
    try {
      const res = await fetch("./data/state.json", { cache: "no-store" });
      if (res.ok) {
        const data = await res.json();
        appState.targetDate = data.targetDate || appState.targetDate;
        appState.roadmap = Array.isArray(data.roadmap) ? data.roadmap : [];
      }
    } catch {
      // Tetap lanjut dengan roadmap kosong jika file statis tidak ditemukan
    }
    appState.today = new Date().toISOString().slice(0, 10);
    appState.history = readLocalHistory();
  }

  renderCountdown();
  const initialStats = computeCoachSummary(appState.history, appState.roadmap, appState.today);
  mountModule(initialStats.mission.moduleId || "mod-01a");
}

boot();
