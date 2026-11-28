(() => {
  "use strict";

  /* =====================================================================
     SHARED "SMART PRACTICE" ENGINE (v1)
     Shared across all multiplication games via localStorage: edu_mult_mastery_v1
     - Tracks 64 facts (2x2 to 9x9)
     - Mastery = N consecutive correct answers (default 5)
     - Response time is NOT considered
     ===================================================================== */
  const STORAGE_KEY = "edu_mult_mastery_v1";

  function createInitialFacts() {
    const facts = {};
    for (let a = 2; a <= 9; a++) {
      for (let b = 2; b <= 9; b++) {
        facts[`${a}x${b}`] = {
          a,
          b,
          streak: 0,
          correct: 0,
          wrong: 0,
          seen: 0,
          lastAskedTurn: -1,
          lastWrongTurn: -1
        };
      }
    }
    return facts;
  }

  function createDefaultState() {
    return {
      version: 1,
      turn: 0,
      settings: {
        masteryThreshold: 5,
        showNumpad: false,
        soundOn: true,
        roundLength: 15,
        mode: "smart"
      },
      facts: createInitialFacts()
    };
  }

  function mergeParsedState(parsed) {
    const base = createDefaultState();
    if (!parsed || typeof parsed !== "object") return base;
    const mergedFacts = base.facts;
    if (parsed.facts && typeof parsed.facts === "object") {
      for (const key of Object.keys(mergedFacts)) {
        if (parsed.facts[key] && typeof parsed.facts[key] === "object") {
          mergedFacts[key] = { ...mergedFacts[key], ...parsed.facts[key] };
        }
      }
    }
    return {
      ...base,
      turn: typeof parsed.turn === "number" ? parsed.turn : 0,
      settings: { ...base.settings, ...(parsed.settings || {}) },
      facts: mergedFacts
    };
  }

  function loadState() {
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      if (!raw) return createDefaultState();
      return mergeParsedState(JSON.parse(raw));
    } catch {
      return createDefaultState();
    }
  }

  function saveState(state) {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
    } catch {
      // Ignore storage quota issues gracefully
    }
  }

  function importStateJson(jsonString) {
    const parsed = JSON.parse(jsonString);
    if (!parsed || !parsed.facts) {
      throw new Error("Invalid progress file.");
    }
    const merged = mergeParsedState(parsed);
    saveState(merged);
    return merged;
  }

  const SmartEngine = {
    classify(fact, threshold) {
      if (fact.streak >= threshold) return "mastered";
      if (fact.seen === 0) return "unseen";
      if (fact.streak === 0 && fact.wrong > 0) return "weak";
      return "learning";
    },

    pickFromUnseen(unseenList) {
      return unseenList[Math.floor(Math.random() * unseenList.length)];
    },

    getSummary(state) {
      const t = state.settings.masteryThreshold;
      let mastered = 0;
      let learning = 0;
      let weak = 0;
      let unseen = 0;
      const allFacts = Object.values(state.facts);

      for (const f of allFacts) {
        const c = this.classify(f, t);
        if (c === "mastered") mastered++;
        else if (c === "weak") weak++;
        else if (c === "learning") learning++;
        else unseen++;
      }

      return {
        total: allFacts.length,
        mastered,
        learningAndWeak: learning + weak,
        learning,
        weak,
        unseen
      };
    },

    getWeakestFacts(state, limit = 10) {
      const t = state.settings.masteryThreshold;
      const candidates = Object.values(state.facts).filter(
        (f) => f.wrong > 0 && f.streak < t
      );

      candidates.sort((x, y) => {
        const xScore = (x.wrong * 3 - x.streak * 2) + (x.wrong / Math.max(1, x.seen)) * 4;
        const yScore = (y.wrong * 3 - y.streak * 2) + (y.wrong / Math.max(1, y.seen)) * 4;
        if (yScore !== xScore) return yScore - xScore;
        return x.streak - y.streak;
      });

      return candidates.slice(0, limit);
    },

    pickNextFact(state, recentKeys = [], sessionForcedQueue = []) {
      const t = state.settings.masteryThreshold;
      const allFacts = Object.values(state.facts);
      const lastKey = recentKeys[recentKeys.length - 1] || null;
      const recentSet = new Set(recentKeys.slice(-4));

      const isImmediateMirror = (f) => {
        if (!lastKey) return false;
        const prev = state.facts[lastKey];
        if (!prev) return false;
        return prev.a === f.b && prev.b === f.a;
      };

      const filterStrict = (arr) =>
        arr.filter((f) => {
          const key = `${f.a}x${f.b}`;
          if (key === lastKey) return false;
          if (recentSet.has(key)) return false;
          if (isImmediateMirror(f)) return false;
          return true;
        });

      const filterNotLast = (arr) =>
        arr.filter((f) => `${f.a}x${f.b}` !== lastKey && !isImmediateMirror(f));

      // 1. Check in-round re-queued missed facts
      for (let i = 0; i < sessionForcedQueue.length; i++) {
        const item = sessionForcedQueue[i];
        const fact = state.facts[item.key];
        if (state.turn >= item.dueAtTurn && item.key !== lastKey && !isImmediateMirror(fact)) {
          sessionForcedQueue.splice(i, 1);
          return fact;
        }
      }

      const weak = [];
      const learning = [];
      const unseen = [];
      const mastered = [];

      for (const f of allFacts) {
        const cls = this.classify(f, t);
        if (cls === "weak") weak.push(f);
        else if (cls === "learning") learning.push(f);
        else if (cls === "unseen") unseen.push(f);
        else mastered.push(f);
      }

      const weakReady = filterStrict(weak);
      const learningReady = filterStrict(learning);
      const unseenReady = filterStrict(unseen);
      const masteredReady = filterStrict(mastered);

      // Mode: Weak Spots Only
      if (state.settings.mode === "weak") {
        const nonMasteredReady = [...weakReady, ...learningReady];
        if (nonMasteredReady.length > 0) {
          return this.weightedPick(nonMasteredReady, state, t);
        }
        const nonMasteredNotLast = filterNotLast([...weak, ...learning]);
        if (nonMasteredNotLast.length > 0) {
          return this.weightedPick(nonMasteredNotLast, state, t);
        }
        if (unseenReady.length > 0) return this.pickFromUnseen(unseenReady);
        if (masteredReady.length > 0) return this.pickOldestMastered(masteredReady);
        return this.pickOldestMastered(filterNotLast(mastered).length ? filterNotLast(mastered) : allFacts);
      }

      // Mode: Smart Mix
      const activeCount = weak.length + learning.length;
      const TARGET_ACTIVE_POOL = 10;

      if (masteredReady.length >= 5 && activeCount > 0 && Math.random() < 0.18) {
        return this.pickOldestMastered(masteredReady);
      }

      const activeReadyCount = weakReady.length + learningReady.length;
      const introChance = activeCount < 5 ? 0.65 : activeCount < TARGET_ACTIVE_POOL ? 0.4 : 0.15;
      if (unseenReady.length > 0 && (activeReadyCount === 0 || Math.random() < introChance)) {
        return this.pickFromUnseen(unseenReady);
      }

      if (weakReady.length > 0 && (learningReady.length === 0 || Math.random() < 0.65)) {
        return this.weightedPick(weakReady, state, t);
      }

      if (learningReady.length > 0) {
        return this.weightedPick(learningReady, state, t);
      }

      if (unseenReady.length > 0) {
        return this.pickFromUnseen(unseenReady);
      }

      if (masteredReady.length > 0) {
        return this.pickOldestMastered(masteredReady);
      }

      const fallbackNotLast = filterNotLast([...weak, ...learning, ...unseen, ...mastered]);
      if (fallbackNotLast.length > 0) {
        return fallbackNotLast[Math.floor(Math.random() * fallbackNotLast.length)];
      }
      return allFacts[Math.floor(Math.random() * allFacts.length)];
    },

    pickOldestMastered(masteredList) {
      const sorted = [...masteredList].sort((x, y) => x.lastAskedTurn - y.lastAskedTurn);
      const topSlice = sorted.slice(0, Math.min(6, sorted.length));
      return topSlice[Math.floor(Math.random() * topSlice.length)];
    },

    weightedPick(pool, state, threshold) {
      const weights = pool.map((f) => {
        const gap = Math.max(1, state.turn - f.lastAskedTurn);
        const recencyBoost = Math.min(gap, 12);
        const errorBoost = 1 + f.wrong * 2.5;
        const needBoost = f.streak === 0 ? 4 : Math.max(1, threshold - f.streak + 1);
        return needBoost * errorBoost * (0.6 + recencyBoost * 0.15);
      });

      const total = weights.reduce((acc, w) => acc + w, 0);
      let r = Math.random() * total;
      for (let i = 0; i < pool.length; i++) {
        r -= weights[i];
        if (r <= 0) return pool[i];
      }
      return pool[pool.length - 1];
    },

    recordAnswer(state, fact, isCorrect) {
      const t = state.settings.masteryThreshold;
      const wasMastered = fact.streak >= t;
      state.turn += 1;
      fact.seen += 1;
      fact.lastAskedTurn = state.turn;

      if (isCorrect) {
        fact.correct += 1;
        fact.streak += 1;
      } else {
        fact.wrong += 1;
        fact.streak = 0;
        fact.lastWrongTurn = state.turn;
      }

      const isNowMastered = fact.streak >= t;
      saveState(state);

      return {
        newlyMastered: !wasMastered && isNowMastered,
        lostMastery: wasMastered && !isNowMastered
      };
    }
  };

  function buildHint(a, b) {
    const ans = a * b;
    if (a === 1 || b === 1) return `Anything × 1 stays the same number (${ans}).`;
    if (a === 10 || b === 10) return `Multiply by 10 by putting a 0 at the end (${ans}).`;
    if (a === 9 || b === 9) {
      const other = a === 9 ? b : a;
      return `9s trick: (10 × ${other}) − ${other} = ${10 * other} − ${other} = ${ans}.`;
    }
    if (a === 5 || b === 5) {
      const other = a === 5 ? b : a;
      return `5s trick: half of (10 × ${other}) = ${10 * other} ÷ 2 = ${ans}.`;
    }
    if (a === 2 || b === 2) {
      const other = a === 2 ? b : a;
      return `Doubling: ${other} + ${other} = ${ans}.`;
    }
    if (a % 2 === 0 || b % 2 === 0) {
      const even = a % 2 === 0 ? a : b;
      const other = a % 2 === 0 ? b : a;
      const half = even / 2;
      return `Break apart: (${half} × ${other}) × 2 = ${half * other} × 2 = ${ans}.`;
    }
    return `Think of ${a} groups of ${b}: (${a - 1} × ${b}) + ${b} = ${(a - 1) * b} + ${b} = ${ans}.`;
  }

  window.MultEngine = {
    STORAGE_KEY,
    createDefaultState,
    loadState,
    saveState,
    importStateJson,
    SmartEngine,
    buildHint
  };
})();
