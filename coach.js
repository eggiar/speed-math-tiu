// Mesin Coach Otomatis CPNS (Lokal, Gratis, Tanpa API Key)
// Memberi vonis tegas, deteksi pola kesalahan, trik perbaikan instan, & rekomendasi misi berikutnya.

const FRACTION_TRICKS = {
  "1/8": "12,5% = 1/8 → separuh dari 25%. Cukup total ÷ 8.",
  "3/8": "37,5% = 3/8 → bagi 8 dulu (ingat 80÷8 = 10), baru kali 3.",
  "5/8": "62,5% = 5/8 → patokan 50% (4/8) + 12,5% (1/8). Bagi 8, kali 5.",
  "7/8": "87,5% = 7/8 → JANGAN kali 7! Hitung total ÷ 8, lalu total − 1 kotak.",
  "1/3": "33,33% = 1/3 → tutup koma: angka depan 33. Cukup total ÷ 3.",
  "2/3": "66,67% = 2/3 → tutup koma: 66 = 2×33. Bagi 3, lalu kali 2.",
  "1/6": "16,67% = 1/6 → tutup koma: 16 (paling kecil). Cukup total ÷ 6.",
  "5/6": "83,33% = 5/6 → tutup koma: 83 (paling besar). JANGAN kali 5! Hitung total − (total ÷ 6).",
};

function getPairTip(key, mode) {
  if (!key) return null;
  const [aStr, bStr] = String(key).split("x");
  const a = Number(aStr);
  const b = Number(bStr);
  if (!Number.isFinite(a) || !Number.isFinite(b)) return null;
  const lo = Math.min(a, b);
  const hi = Math.max(a, b);

  if (mode === "div" && hi === 9) {
    return `÷9 (18–81): angka depan + 1 (contoh 36÷9 → 3+1 = 4, 54÷9 → 5+1 = 6, 72÷9 → 7+1 = 8). Selalu cek kali balik!`;
  }
  if (hi === 9) {
    return `${lo}×9 = ${(lo - 1) * 10 + (10 - lo)}: puluhan = ${lo} − 1 (${lo - 1}), satuan = 9 − ${lo - 1} (${10 - lo}).`;
  }
  if (lo === 6 && hi === 8) return "6×8 = 48 (trik 6×genap: separuh 8 = 4, tempel 8 → 48).";
  if (lo === 6 && hi === 6) return "6×6 = 36 (trik 6×genap: separuh 6 = 3, tempel 6 → 36).";
  if (lo === 6 && hi === 7) return "6×7 = 42 (36 + 6 = 42, atau 35 + 7 = 42).";
  if (lo === 7 && hi === 7) return "7×7 = 49 (1 di bawah 50: 35 + 14).";
  if (lo === 7 && hi === 8) return "7×8 = 56 (urutan sakti 5-6-7-8 → 56 = 7×8).";
  if (lo === 8 && hi === 8) return "8×8 = 64 (gandakan 3×: 8→16→32→64).";
  if (lo === 3 && hi === 6) return "3×6 = 18 (18 ÷ 3 = 6; ingat 6+6+6 = 18).";
  if (lo === 4 && hi === 8) return "4×8 = 32 (gandakan 2×: 8→16→32).";
  return `${lo}×${hi} = ${lo * hi}: pecah lewat ×5 atau gandakan dari angka yang kamu 100% yakin.`;
}

function getPaceLimit(payload) {
  if (payload.moduleId === "mod-00") {
    if (payload.mode === "recognize") return 5;
    if (payload.mode === "div") return 6;
    return 6;
  }
  if (payload.moduleId === "mod-01b") {
    return payload.mode === "classify" ? 5 : 12;
  }
  return payload.mode === "recognize" ? 6 : 10;
}

export function evaluateSprint(payload) {
  const acc = Number(payload.accuracyPct || 0);
  const avg = Number(payload.avgSecondsPerQ || 0);
  const paceLimit = getPaceLimit(payload);
  const isMod00 = payload.moduleId === "mod-00";
  const isMod01 = payload.moduleId === "mod-01a";
  const isMod01b = payload.moduleId === "mod-01b";

  let verdict = "fail";
  let badge = "ULANG";
  let headline = "";
  const critique = [];
  const tips = [];

  if (acc >= 90 && avg <= paceLimit) {
    verdict = "pass";
    badge = acc === 100 ? "LULUS 100%" : "LULUS";
    headline = acc === 100
      ? `Sapu bersih 100% di ${avg} dtk/soal! Standar CAT aman.`
      : `Lulus target (${acc}%, ${avg} dtk/soal). Siap naik tangga berikutnya!`;
  } else if (acc >= 90 && avg > paceLimit) {
    verdict = "warn";
    badge = "AKURASI OK · AGAK LAMBAT";
    headline = `Akurasi tajam (${acc}%), tapi tempo ${avg} dtk masih di atas target ${paceLimit} dtk.`;
    critique.push("Strategi sudah benar, tinggal ulang 1 sprint lagi biar makin otomatis di bawah batas waktu.");
  } else if (acc >= 75) {
    verdict = "warn";
    badge = "BELUM LULUS";
    headline = `Masih ${acc}% (target minimal 90%). Jangan loncat dulu sebelum titik bocor ditambal!`;
  } else {
    verdict = "fail";
    badge = "WAJIB ULANG";
    headline = `Baru ${acc}% — di CAT ini terlalu banyak bocor. Cek trik di bawah, jangan nekat ngebut.`;
  }

  // Deteksi speed-accuracy tradeoff
  if (acc < 90 && avg <= 2.3 && isMod00) {
    critique.push(
      `Terlalu ngebut (${avg} dtk/soal)! Sengaja melambat ke 3–4 dtk/soal supaya mata sempat cek jawaban sebelum tekan Enter.`
    );
  }

  // Deteksi soal sangat lambat
  if (isMod01 && Array.isArray(payload.weakFractions)) {
    const stuck = payload.weakFractions.find((w) => w.maxSec >= 18);
    if (stuck) {
      critique.push(
        `Satu soal (${stuck.pct} = ${stuck.fracId}) menyedot ${stuck.maxSec} dtk — di ujian asli itu hampir memakan jatah 1 nomor penuh!`
      );
    }
    for (const w of payload.weakFractions.slice(0, 3)) {
      if (FRACTION_TRICKS[w.fracId]) {
        tips.push(FRACTION_TRICKS[w.fracId]);
      }
    }
  }

  if (isMod00 && Array.isArray(payload.weakPairs)) {
    const seen = new Set();
    for (const w of payload.weakPairs.slice(0, 3)) {
      const tip = getPairTip(w.key, payload.mode);
      if (tip && !seen.has(tip)) {
        seen.add(tip);
        tips.push(tip);
      }
    }
    const slowNine = payload.weakPairs.find((w) => String(w.key || "").includes("9") && w.maxSec >= 6);
    if (slowNine) {
      critique.push("Keluarga ×9 / ÷9 masih bikin mikir lama — jangan hitung manual, pakai trik −1 (×9) atau +1 (÷9).");
    }
  }

  if (isMod01b && Array.isArray(payload.weakAreas)) {
    const seen = new Set();
    for (const w of payload.weakAreas.slice(0, 3)) {
      let tip = null;
      if (w.key === "ratio") tip = "Cari nilai 1 kotak dulu: Total ÷ (a+b) atau Selisih ÷ |b−a|.";
      else if (w.key === "direct") tip = "Senilai (↑↑): cari nilai 1 satuan dulu atau pakai kali silang.";
      else if (w.key === "inverse") tip = "Berbalik Nilai (↑↓): kalikan lurus data awal (A₁×B₁), baru bagi target.";
      if (tip && !seen.has(tip)) {
        seen.add(tip);
        tips.push(tip);
      }
    }
  }

  if (critique.length === 0 && verdict === "pass") {
    critique.push("Pacing & akurasi seimbang. Pertahankan disiplin ini di level berikutnya!");
  }

  // Rekomendasi langkah berikutnya yang tegas & spesifik
  let nextAction = "";
  if (verdict !== "pass") {
    nextAction = `Ulangi sprint yang sama 1× lagi sampai tembus ≥ 90% dan ≤ ${paceLimit} dtk/soal.`;
  } else if (isMod01) {
    if (payload.mode === "recognize" && payload.scope === "eighths") {
      nextAction = "Lanjut Tebak Pecahan → Keluarga 1/3 & 1/6 (8 soal).";
    } else if (payload.mode === "recognize" && payload.scope === "sixths") {
      nextAction = "Lanjut Tebak Pecahan → Campur 8 angka (16 soal).";
    } else if (payload.mode === "recognize") {
      nextAction = "Naik ke Mode 2 · Hitung Cepat → Keluarga 1/8 (10 soal).";
    } else if (payload.scope === "eighths") {
      nextAction = "Lanjut Mode 2 · Hitung Cepat → Keluarga 1/3 & 1/6 (10 soal).";
    } else if (payload.scope === "sixths") {
      nextAction = "Lanjut Mode 2 · Hitung Cepat → Campuran TIU + Fisika (10 soal).";
    } else {
      nextAction = "Masuk Tab 4: 🏆 Uji Cepat CAT untuk gerbang Mastery Gate!";
    }
  } else if (isMod01b) {
    if (payload.mode === "classify") {
      nextAction = "Naik ke Mode 2 · Hitung Cepat → Rasio 1 Kotak (8 soal).";
    } else if (payload.scope === "ratio") {
      nextAction = "Lanjut Mode 2 · Hitung Cepat → Senilai (8 soal).";
    } else if (payload.scope === "direct") {
      nextAction = "Lanjut Mode 2 · Hitung Cepat → Berbalik Nilai (8 soal).";
    } else if (payload.scope === "inverse") {
      nextAction = "Lanjut Mode 2 · Hitung Cepat → Campur TIU + Fisika (8 soal).";
    } else {
      nextAction = "Masuk Tab 4: Uji Cepat CAT untuk gerbang Mastery Gate Modul #1B!";
    }
  } else if (isMod00) {
    if (payload.mode === "recognize") nextAction = "Naik ke Mode 2 · Ketik Jawaban (15 Inti Tersulit, 15 soal).";
    else if (payload.mode === "calc") nextAction = "Naik ke Mode 3 · Pembagian Balik (15 Inti Tersulit, 15 soal).";
    else nextAction = "Fondasi kuat! Klik Modul #1 di sidebar untuk sikat Pecahan Istimewa Mode 2.";
  }

  return { verdict, badge, headline, critique, tips, nextAction, paceLimit };
}

export function renderCoachCard(payload) {
  const result = evaluateSprint(payload);
  const box = document.createElement("div");
  box.className = `coach-card verdict-${result.verdict}`;

  const critiqueHtml = result.critique.map((c) => `<li>${c}</li>`).join("");
  const tipsHtml = result.tips.length
    ? `<div class="coach-subhead">Trik Perbaikan Langsung</div><ul class="coach-list">${result.tips
        .map((t) => `<li>${t}</li>`)
        .join("")}</ul>`
    : "";

  box.innerHTML = `
    <div class="coach-head">
      <span class="coach-label">🧑‍🏫 Vonis Pelatih Otomatis</span>
      <span class="coach-badge ${result.verdict}">${result.badge}</span>
    </div>
    <div class="coach-headline">${result.headline}</div>
    ${critiqueHtml ? `<ul class="coach-list">${critiqueHtml}</ul>` : ""}
    ${tipsHtml}
    <div class="coach-next"><strong>Langkah Berikutnya:</strong> ${result.nextAction}</div>
  `;
  return box;
}

export function formatActionName(record) {
  if (record.action === "skip") return "Skip Modul";
  if (record.action === "drill") return "Uji Cepat CAT";
  if (record.moduleId === "mod-00") {
    const m = record.mode === "recognize" ? "Pilihan" : record.mode === "div" ? "Bagi Balik" : "Ketik";
    const s = record.scope === "core15" ? "15 Inti" : record.scope === "t67" ? "×6&×7" : record.scope === "t89" ? "×8&×9" : record.scope === "t34" ? "×3&×4" : "Campur 2–9";
    return `#0 ${m} · ${s}`;
  }
  if (record.moduleId === "mod-01b") {
    if (record.mode === "classify") return "#1B Tebak Jenis";
    const s = record.scope === "ratio" ? "Rasio" : record.scope === "direct" ? "Senilai" : record.scope === "inverse" ? "Berbalik" : "Campur";
    return `#1B Hitung · ${s}`;
  }
  const m = record.mode === "recognize" ? "Tebak" : "Hitung";
  const s = record.scope === "eighths" ? "1/8" : record.scope === "sixths" ? "1/3 & 1/6" : "Campur";
  return `#1A ${m} · ${s}`;
}

export function computeCoachSummary(history, roadmap, todayStr) {
  const drills = (Array.isArray(history) ? history : []).filter(
    (h) => h && typeof h.accuracyPct === "number"
  );
  const todayDrills = drills.filter((h) => String(h.savedAt || "").startsWith(todayStr));
  const totalQuestionsToday = todayDrills.reduce((sum, h) => sum + Number(h.totalAnswered || 0), 0);
  const avgAccToday = todayDrills.length
    ? Math.round(todayDrills.reduce((sum, h) => sum + h.accuracyPct, 0) / todayDrills.length)
    : 0;
  const passedCount = drills.filter((h) => evaluateSprint(h).verdict === "pass").length;

  const dueReviews = (Array.isArray(roadmap) ? roadmap : []).filter((r) => {
    if (!r.nextReview || r.nextReview === "—") return false;
    return r.nextReview <= todayStr;
  });

  // Tentukan 1 misi prioritas otomatis dari data riwayat terbaru
  const hasPass1ACalcEighths = drills.some(
    (h) => h.moduleId === "mod-01a" && h.mode === "calc" && h.scope === "eighths" && h.accuracyPct >= 90 && h.avgSecondsPerQ <= 10
  );
  const hasPass1ACalcSixths = drills.some(
    (h) => h.moduleId === "mod-01a" && h.mode === "calc" && h.scope === "sixths" && h.accuracyPct >= 90 && h.avgSecondsPerQ <= 10
  );
  const hasPass1ACalcMixed = drills.some(
    (h) => h.moduleId === "mod-01a" && h.mode === "calc" && h.scope === "mixed" && h.accuracyPct >= 90 && h.avgSecondsPerQ <= 10
  );

  let mission = {
    moduleId: "mod-01a",
    title: "Modul #1A · Mode 2 Hitung Cepat (Keluarga 1/8)",
    detail: "Tembus ≥ 90% dan ≤ 10 dtk/soal sebelum lanjut.",
  };

  if (hasPass1ACalcEighths && !hasPass1ACalcSixths) {
    mission = {
      moduleId: "mod-01a",
      title: "Modul #1A · Mode 2 Hitung Cepat (Keluarga 1/3 & 1/6)",
      detail: "1/8 sudah 100%! Sekarang sikat 1/3 & 1/6 sampai ≥ 90% (≤ 10 dtk).",
    };
  } else if (hasPass1ACalcSixths && !hasPass1ACalcMixed) {
    mission = {
      moduleId: "mod-01a",
      title: "Modul #1A · Mode 2 Campuran TIU + Fisika",
      detail: "Gabungkan 8 pecahan dalam soal hitung & mini Fisika sampai ≥ 90%.",
    };
  } else if (hasPass1ACalcMixed) {
    mission = {
      moduleId: "mod-01b",
      title: "Modul #1B · Rasio, Senilai & Berbalik Nilai",
      detail: "Modul #1A sudah lulus! Sekarang mulai dari Tab 1 Peta & Konsep → Mode 1 Tebak Jenis.",
    };
  }

  return {
    totalSprints: drills.length,
    todaySprints: todayDrills.length,
    totalQuestionsToday,
    avgAccToday,
    passedCount,
    dueReviews,
    mission,
    recent: [...drills].reverse().slice(0, 10),
  };
}

export const CURATED_MEDIA = [
  {
    category: "TIU Numerik",
    title: "Video YouTube · Trik Cepat Pecahan Istimewa CPNS",
    desc: "Cari & tonton contoh soal variasi konversi persen ↔ pecahan (12,5%, 37,5%, 16,67%, 66,67%).",
    url: "https://www.youtube.com/results?search_query=trik+cepat+pecahan+istimewa+TIU+CPNS",
    cta: "Cari Video →",
  },
  {
    category: "Fondasi #0",
    title: "Video YouTube · Jarimatika & Trik Perkalian 6–9",
    desc: "Alternatif visual pakai jari tangan kalau suatu saat lupa 6×7, 7×8, atau 8×9.",
    url: "https://www.youtube.com/results?search_query=trik+cepat+perkalian+6+7+8+9+jarimatika",
    cta: "Cari Video →",
  },
  {
    category: "Fisika SMA / SKB",
    title: "PhET Interactive Simulations (Colorado)",
    desc: "Lab simulasi Fisika gratis (Mekanika, Energi, Listrik, Gelombang, Optik) — siap dipakai saat masuk SKB.",
    url: "https://phet.colorado.edu/in/simulations/filter?subjects=physics",
    cta: "Buka Lab PhET →",
  },
  {
    category: "Matematika Visual",
    title: "Desmos Graphing Calculator",
    desc: "Grafik fungsi interaktif gratis untuk memahami kinematika (s-t, v-t), fungsi linear/kuadrat, & turunan.",
    url: "https://www.desmos.com/calculator?lang=id",
    cta: "Buka Desmos →",
  },
];
