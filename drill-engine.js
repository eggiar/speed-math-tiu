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

  global.DrillEngine = { createEngine };
})(window);
