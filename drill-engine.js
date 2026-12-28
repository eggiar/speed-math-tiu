/**
 * Shared Duolingo-style Progression & Adaptive Mastery Engine
 * Zero dependencies · localStorage persistence · Reusable across all drills
 */
(function (global) {
  "use strict";

  const DAILY_KEY = "drill_engine_daily_v1";

  function safeRead(key, fallback) {
    try {
      const raw = localStorage.getItem(key);
      if (!raw) return fallback;
      return JSON.parse(raw);
    } catch {
      return fallback;
    }
  }

  function safeWrite(key, val) {
    try {
      localStorage.setItem(key, JSON.stringify(val));
    } catch {
      // Ignore storage quota errors
    }
  }

  function getTodayStr() {
    const d = new Date();
    const y = d.getFullYear();
    const m = String(d.getMonth() + 1).padStart(2, "0");
    const day = String(d.getDate()).padStart(2, "0");
    return `${y}-${m}-${day}`;
  }

  function getYesterdayStr() {
    const d = new Date();
    d.setDate(d.getDate() - 1);
    const y = d.getFullYear();
    const m = String(d.getMonth() + 1).padStart(2, "0");
    const day = String(d.getDate()).padStart(2, "0");
    return `${y}-${m}-${day}`;
  }

  function createEngine(drillId) {
    const progressKey = `drill_path_${drillId}_v1`;
    const weaknessKey = `drill_weak_${drillId}_v1`;
    const survivalKey = `drill_survival_${drillId}_v1`;

    function loadProgress() {
      const data = safeRead(progressKey, null);
      if (!data || typeof data !== "object") {
        return {
          unlockedLevel: 1,
          levels: {}, // { [id]: { roundsPassed: 0, bestStars: 0, bestAvgMs: null, attempts: 0 } }
        };
      }
      return {
        unlockedLevel: Math.max(1, Number(data.unlockedLevel) || 1),
        levels: data.levels && typeof data.levels === "object" ? data.levels : {},
      };
    }

    function saveProgress(prog) {
      safeWrite(progressKey, prog);
    }

    function getLevelState(levelId) {
      const prog = loadProgress();
      const raw = prog.levels[levelId] || {};
      return {
        unlocked: levelId <= prog.unlockedLevel,
        roundsPassed: Number(raw.roundsPassed) || 0,
        bestStars: Number(raw.bestStars) || 0,
        bestAvgMs: raw.bestAvgMs != null ? Number(raw.bestAvgMs) : null,
        attempts: Number(raw.attempts) || 0,
      };
    }

    /**
     * Evaluate a finished round against the 2-condition gate:
     * accuracy >= minAccuracy (default 0.90) AND avgMs <= targetMs
     */
    function evaluateRound({
      levelId,
      roundIndex, // 0 = Pemanasan, 1 = Uji Lulus
      totalQuestions,
      cleanCorrect,
      avgMs,
      targetMs,
      totalLevels,
      roundsPerLevel = 2,
      minAccuracy = 0.9,
    }) {
      const accuracy = totalQuestions > 0 ? cleanCorrect / totalQuestions : 0;
      const passedAcc = accuracy >= minAccuracy;
      const passedSpeed = avgMs > 0 && avgMs <= targetMs;
      const passed = passedAcc && passedSpeed;

      let stars = 0;
      if (passed) {
        if (accuracy >= 1 && avgMs <= targetMs * 0.78) {
          stars = 3;
        } else if (accuracy >= 1) {
          stars = 2;
        } else {
          stars = 1;
        }
      }

      const prog = loadProgress();
      const prev = prog.levels[levelId] || {
        roundsPassed: 0,
        bestStars: 0,
        bestAvgMs: null,
        attempts: 0,
      };

      const next = {
        roundsPassed: prev.roundsPassed,
        bestStars: Math.max(prev.bestStars || 0, stars),
        bestAvgMs: prev.bestAvgMs == null ? (avgMs || null) : (avgMs > 0 ? Math.min(prev.bestAvgMs, avgMs) : prev.bestAvgMs),
        attempts: (prev.attempts || 0) + 1,
      };

      let unlockedNewLevel = false;
      if (passed) {
        if (roundIndex >= next.roundsPassed) {
          next.roundsPassed = Math.min(roundsPerLevel, next.roundsPassed + 1);
        }
        if (next.roundsPassed >= roundsPerLevel && levelId === prog.unlockedLevel && levelId < totalLevels) {
          prog.unlockedLevel = levelId + 1;
          unlockedNewLevel = true;
        }
      }

      prog.levels[levelId] = next;
      saveProgress(prog);

      const daily = touchDailyStreak();

      return {
        passed,
        passedAcc,
        passedSpeed,
        accuracy,
        accuracyPct: Math.round(accuracy * 100),
        avgMs,
        targetMs,
        stars,
        roundsPassed: next.roundsPassed,
        levelMastered: next.roundsPassed >= roundsPerLevel,
        unlockedNewLevel,
        nextUnlockedLevel: prog.unlockedLevel,
        dailyStreak: daily.streak,
      };
    }

    // ---------- Weighted Weakness Tracker ----------
    function loadWeakMap() {
      return safeRead(weaknessKey, {});
    }

    function recordAnswerWeakness(key, label, answer, ms, wasSlowOrWrong) {
      const map = loadWeakMap();
      const prev = map[key];
      const penalty = wasSlowOrWrong ? 1.5 : 0;
      if (!prev) {
        map[key] = {
          key,
          label,
          answer,
          avgMs: ms,
          score: wasSlowOrWrong ? 2 : 0.3,
          count: 1,
          updatedAt: Date.now(),
        };
      } else {
        const nextAvg = Math.round(prev.avgMs * 0.65 + ms * 0.35);
        const nextScore = Math.max(0.1, Math.min(10, prev.score * 0.78 + penalty));
        map[key] = {
          ...prev,
          label,
          answer,
          avgMs: nextAvg,
          score: Number(nextScore.toFixed(2)),
          count: prev.count + 1,
          updatedAt: Date.now(),
        };
      }
      const sorted = Object.values(map)
        .sort((a, b) => b.score - a.score || b.avgMs - a.avgMs)
        .slice(0, 60);
      const compact = {};
      for (const item of sorted) compact[item.key] = item;
      safeWrite(weaknessKey, compact);
    }

    function getWeakItems(limit = 5) {
      return Object.values(loadWeakMap())
        .sort((a, b) => b.score - a.score || b.avgMs - a.avgMs)
        .slice(0, limit);
    }

    function pickWeightedWeakForLevel(filterFn) {
      const items = Object.values(loadWeakMap()).filter(
        (it) => it.score >= 1.2 && (!filterFn || filterFn(it))
      );
      if (items.length === 0) return null;
      const total = items.reduce((s, it) => s + it.score, 0);
      let r = Math.random() * total;
      for (const it of items) {
        r -= it.score;
        if (r <= 0) return it;
      }
      return items[0];
    }

    // ---------- Survival Mode Records ----------
    function loadSurvivalScores() {
      const list = safeRead(survivalKey, []);
      return Array.isArray(list) ? list : [];
    }

    function saveSurvivalScore(entry) {
      const list = loadSurvivalScores();
      list.push(entry);
      list.sort((a, b) => b.score - a.score || b.maxTier - a.maxTier || a.avgMs - b.avgMs);
      const top = list.slice(0, 10);
      safeWrite(survivalKey, top);
      touchDailyStreak();
      return top;
    }

    // ---------- Daily Streak ----------
    function loadDaily() {
      const raw = safeRead(DAILY_KEY, { streak: 0, lastDate: "", totalRounds: 0 });
      const today = getTodayStr();
      const yesterday = getYesterdayStr();
      if (raw.lastDate !== today && raw.lastDate !== yesterday) {
        return { streak: 0, lastDate: raw.lastDate || "", totalRounds: raw.totalRounds || 0 };
      }
      return raw;
    }

    function touchDailyStreak() {
      const raw = safeRead(DAILY_KEY, { streak: 0, lastDate: "", totalRounds: 0 });
      const today = getTodayStr();
      const yesterday = getYesterdayStr();
      let streak = Number(raw.streak) || 0;
      if (raw.lastDate === today) {
        // already counted today
      } else if (raw.lastDate === yesterday) {
        streak += 1;
      } else {
        streak = 1;
      }
      const next = {
        streak,
        lastDate: today,
        totalRounds: (Number(raw.totalRounds) || 0) + 1,
      };
      safeWrite(DAILY_KEY, next);
      return next;
    }

    function getSummary(totalLevels, roundsPerLevel = 2) {
      const prog = loadProgress();
      let masteredCount = 0;
      let totalStars = 0;
      for (const [id, st] of Object.entries(prog.levels)) {
        if (Number(id) <= totalLevels) {
          if ((st.roundsPassed || 0) >= roundsPerLevel) masteredCount++;
          totalStars += st.bestStars || 0;
        }
      }
      const surv = loadSurvivalScores();
      const daily = loadDaily();
      return {
        unlockedLevel: Math.min(prog.unlockedLevel, totalLevels),
        masteredCount,
        totalLevels,
        totalStars,
        maxStars: totalLevels * 3,
        bestSurvival: surv.length > 0 ? surv[0] : null,
        dailyStreak: daily.streak,
      };
    }

    return {
      loadProgress,
      getLevelState,
      evaluateRound,
      recordAnswerWeakness,
      getWeakItems,
      pickWeightedWeakForLevel,
      loadSurvivalScores,
      saveSurvivalScore,
      loadDaily,
      getSummary,
    };
  }

  /**
   * Generate a concise, ADHD-friendly copyable AI evaluation prompt
   * usable across ALL drills.
   */
  function buildAiEvalPrompt({
    drillName,
    modeLabel,
    statusLabel,
    scoreText,
    accuracyPct,
    avgMs,
    targetMs,
    weakItems = [],
  }) {
    const lines = [];
    lines.push(`Kamu adalah guru & pelatih CPNS TIU yang tegas, jujur, dan ramah ADHD (ringkas, bullet points, tidak bertele-tele).`);
    lines.push(``);
    lines.push(`Berikut hasil latihan ${drillName} saya:`);
    lines.push(`- Mode: ${modeLabel}`);
    lines.push(`- Status: ${statusLabel}`);
    lines.push(`- Skor/Progres: ${scoreText}`);
    if (accuracyPct != null) lines.push(`- Akurasi bersih: ${accuracyPct}%`);
    if (avgMs > 0) lines.push(`- Rata-rata waktu/soal: ${(avgMs / 1000).toFixed(2)} detik (${avgMs} ms)`);
    if (targetMs > 0) lines.push(`- Target waktu level: ≤ ${(targetMs / 1000).toFixed(2)} detik (${targetMs} ms)`);
    lines.push(``);
    if (weakItems.length > 0) {
      lines.push(`Top soal paling lambat / dilewati:`);
      weakItems.slice(0, 5).forEach((w, i) => {
        const tag = w.clean === false ? " [dilewati/terlalu lambat]" : "";
        lines.push(`${i + 1}. ${w.label} = ${w.answer} (${w.avgMs} ms)${tag}`);
      });
    } else {
      lines.push(`Tidak ada soal lambat tercatat.`);
    }
    lines.push(``);
    lines.push(`Tolong lakukan 3 hal ini secara singkat dan langsung ke inti:`);
    lines.push(`1. Evaluasi jujur penyebab utama saya belum maksimal / gagal di sesi ini.`);
    lines.push(`2. Beri 1 trik hitung cepat yang paling mudah diingat untuk setiap soal kelemahan di atas.`);
    lines.push(`3. Beri 3 soal latihan bertahap (tanpa kunci jawaban dulu) agar saya coba jawab dan kamu koreksi.`);
    return lines.join("\n");
  }

  /**
   * Generate 1-2 instant concrete mental math tips based on slowest items.
   */
  function getInstantMathTips(weakItems = [], passed = false, failedSpeed = false, failedAcc = false) {
    const tips = [];
    if (failedAcc) {
      tips.push("Fokus akurasi dulu: hindari panik di soal sulit, pecah jadi penjumlahan kecil daripada menebak cepat.");
    } else if (failedSpeed) {
      tips.push("Waktu masih di atas target: latih 2–3 soal paling lambat di bawah sampai jawabannya terasa refleks tanpa menghitung jari.");
    }

    for (const w of weakItems.slice(0, 3)) {
      if (tips.length >= 2 && (failedAcc || failedSpeed)) break;
      if (tips.length >= 2) break;
      const lbl = String(w.label || "");
      const m = lbl.match(/(\d+)\s*[×÷]\s*(\d+)/);
      if (!m) continue;
      const a = Number(m[1]);
      const b = Number(m[2]);

      if (lbl.includes("÷")) {
        tips.push(`${lbl}: balik jadi perkalian — "${b} kali berapa hasilnya ${a}?" jauh lebih cepat di kepala.`);
      } else if (a === b && a >= 11 && a <= 20) {
        const d = a - 10;
        tips.push(`${a}²: (${a}+${d})×10 + ${d}² = ${(a + d) * 10} + ${d * d} = ${a * a}.`);
      } else if (a === 11 || b === 11) {
        const x = a === 11 ? b : a;
        tips.push(`${lbl}: 11×${x} = (10×${x}) + ${x} = ${10 * x} + ${x} = ${11 * x}.`);
      } else if (a === 12 || b === 12) {
        const x = a === 12 ? b : a;
        tips.push(`${lbl}: 12×${x} = (10×${x}) + (2×${x}) = ${10 * x} + ${2 * x} = ${12 * x}.`);
      } else if (a === 15 || b === 15) {
        const x = a === 15 ? b : a;
        tips.push(`${lbl}: 15×${x} = (10×${x}) + setengahnya = ${10 * x} + ${5 * x} = ${15 * x}.`);
      } else if (a === 25 || b === 25) {
        const x = a === 25 ? b : a;
        tips.push(`${lbl}: 25×${x} = (100×${x}) ÷ 4 = ${25 * x}.`);
      } else if (a === 9 || b === 9) {
        const x = a === 9 ? b : a;
        tips.push(`${lbl}: 9×${x} = (10×${x}) − ${x} = ${10 * x} − ${x} = ${9 * x}.`);
      } else if (a === 8 || b === 8) {
        const x = a === 8 ? b : a;
        tips.push(`${lbl}: ×8 = gandakan 3 kali (${x} → ${x * 2} → ${x * 4} → ${x * 8}).`);
      } else if (a === 4 || b === 4) {
        const x = a === 4 ? b : a;
        tips.push(`${lbl}: ×4 = gandakan 2 kali (${x} → ${x * 2} → ${x * 4}).`);
      } else if (a === 6 || b === 6) {
        const x = a === 6 ? b : a;
        tips.push(`${lbl}: 6×${x} = (5×${x}) + ${x} = ${5 * x} + ${x} = ${6 * x}.`);
      } else if (a === 7 || b === 7) {
        const x = a === 7 ? b : a;
        tips.push(`${lbl}: 7×${x} = (5×${x}) + (2×${x}) = ${5 * x} + ${2 * x} = ${7 * x}.`);
      }
    }

    if (tips.length === 0) {
      tips.push(
        passed
          ? "Ritme bagus! Pertahankan mata fokus ke pola angka & jaga konsistensi sebelum naik tempo."
          : "Coba ucapkan hasil kali di kepala secara ritmis dan ulangi 1 ronde santai dulu untuk memanaskan refleks."
      );
    }
    return tips.slice(0, 2);
  }

  global.DrillEngine = { createEngine, buildAiEvalPrompt, getInstantMathTips };
})(window);
