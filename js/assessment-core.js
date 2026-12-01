(function(root, factory) {
  const api = factory();
  if (typeof module === 'object' && module.exports) module.exports = api;
  root.AI_LITERACY_CORE = api;
})(typeof globalThis !== 'undefined' ? globalThis : this, function() {
  // The skill cut is policy, not arithmetic: content/app-content.js ->
  // skillThreshold is the source of truth, and callers pass it in. These
  // defaults only keep the module usable on its own; a test holds them equal.
  function buildQuestionList(levels) {
    return levels.flatMap((level, levelIndex) =>
      level.items.map((_, itemIndex) => ({levelIndex, itemIndex}))
    );
  }

  function levelPercentages(levels, answers, maxScore = 4) {
    let offset = 0;
    return levels.map(level => {
      const count = level.items.length;
      const sum = answers
        .slice(offset, offset + count)
        .reduce((total, answer) => total + (answer || 0), 0);
      offset += count;
      return Math.round((sum / (count * maxScore)) * 100);
    });
  }

  function cumulativePlacement(percentages, threshold = 65) {
    let placement = 0;
    for (let index = 0; index < percentages.length; index++) {
      if (percentages[index] < threshold) break;
      placement = index + 1;
    }
    return placement;
  }

  function highestPassingLevel(percentages, threshold = 65) {
    let highest = 0;
    for (let index = 0; index < percentages.length; index++) {
      if (percentages[index] >= threshold) highest = index + 1;
    }
    return highest;
  }

  function roleVerdict(percentages, role, threshold = 65) {
    if (!role) return {kind: 'agnostic'};
    const placement = cumulativePlacement(percentages, threshold);
    const practiceMax = highestPassingLevel(percentages, threshold);
    const maxLevel = percentages.length;
    const {floor, ceiling} = role;
    if (ceiling > maxLevel && placement >= maxLevel) {
      return {
        kind: 'at_cap',
        placement,
        practiceMax,
        targetCeiling: ceiling,
        capLevel: maxLevel
      };
    }
    const effectiveCeiling = Math.min(ceiling, maxLevel);
    if (placement > effectiveCeiling || practiceMax > effectiveCeiling) {
      return {
        kind: 'above_ceiling',
        placement,
        practiceMax,
        over: Math.max(placement, practiceMax) - effectiveCeiling
      };
    }
    if (placement < floor) {
      return {kind: 'below_floor', placement, practiceMax, gap: floor - placement};
    }
    if (placement === effectiveCeiling) {
      return {kind: 'role_fit', placement, practiceMax};
    }
    return {kind: 'on_track', placement, practiceMax, toGo: effectiveCeiling - placement};
  }

  function buildPartnershipQuestionList(partnership) {
    if (!partnership || !Array.isArray(partnership.subtraits)) return [];
    return partnership.subtraits.flatMap((sub, subtraitIndex) =>
      sub.items.map((item, itemIndex) => ({
        subtraitIndex,
        itemIndex,
        reverse: !!item.reverse
      }))
    );
  }

  function partnershipSubtraitScores(partnership, answers, maxScore = 4) {
    if (!partnership || !Array.isArray(partnership.subtraits)) return [];
    let offset = 0;
    return partnership.subtraits.map(sub => {
      const count = sub.items.length;
      const slice = answers.slice(offset, offset + count);
      offset += count;
      const sum = sub.items.reduce((total, item, i) => {
        const v = slice[i] || 0;
        return total + (item.reverse ? maxScore - v : v);
      }, 0);
      return Math.round((sum / (count * maxScore)) * 100);
    });
  }

  function partnershipComposite(subtraitScores) {
    if (!subtraitScores || !subtraitScores.length) return 0;
    const sum = subtraitScores.reduce((a, b) => a + b, 0);
    return Math.round(sum / subtraitScores.length);
  }

  function quadrantPlacement(skillLevel, partnershipPct, options = {}) {
    const skillCut = options.skillCut != null ? options.skillCut : 2;
    const partnershipCut = options.partnershipCut != null ? options.partnershipCut : 60;
    const highSkill = skillLevel >= skillCut;
    const highPartnership = partnershipPct >= partnershipCut;
    if (highSkill && highPartnership) return 'director';
    if (highSkill && !highPartnership) return 'autopilot';
    if (!highSkill && highPartnership) return 'coach';
    return 'novice';
  }

  // Style axis ("what you use AI for"). Bipolar: neither end is better, so this
  // never feeds placement, the quadrant or the composite. Task-pole items are
  // inverted so a high score always means the idea end; 50 means balanced.
  // Unanswered items are skipped, like the field block, so a partial run still
  // reads rather than silently scoring 0.
  function styleScore(items, answers, maxScore = 4) {
    if (!Array.isArray(items) || !items.length) return null;
    const given = items
      .map((item, i) => {
        const v = answers ? answers[i] : null;
        if (v === null || v === undefined) return null;
        return item.pole === 'task' ? maxScore - v : v;
      })
      .filter(v => v !== null);
    if (!given.length) return null;
    const mean = given.reduce((sum, v) => sum + v, 0) / given.length;
    return Math.round((mean / maxScore) * 100);
  }

  // The two cuts are provisional and live in content (styleAxis.cut), to be
  // retuned once from real responses; callers pass them in.
  function styleBand(score, cut = {}) {
    if (score === null || score === undefined) return null;
    const low = cut.low != null ? cut.low : 40;
    const high = cut.high != null ? cut.high : 60;
    if (score <= low) return 'task';
    if (score >= high) return 'idea';
    return 'mixed';
  }

  // A two-item sub-dimension lands on one of nine values. These two turn that
  // into something honest to show: which of the nine steps, and which third of
  // the range it falls in. The raw percentage is still what gets stored.
  function subtraitStep(pct, steps = 8) {
    if (pct === null || pct === undefined) return null;
    const clamped = Math.min(100, Math.max(0, pct));
    return Math.round((clamped / 100) * steps);
  }

  function subtraitBand(pct, cut = {}) {
    if (pct === null || pct === undefined) return null;
    const low = cut.low != null ? cut.low : 33;
    const high = cut.high != null ? cut.high : 67;
    if (pct <= low) return 'low';
    if (pct >= high) return 'high';
    return 'mid';
  }

  function styleCellKey(quadrant, band) {
    if (!quadrant || !band) return null;
    return quadrant + '_' + band;
  }

  return {
    buildQuestionList,
    levelPercentages,
    cumulativePlacement,
    highestPassingLevel,
    roleVerdict,
    buildPartnershipQuestionList,
    partnershipSubtraitScores,
    partnershipComposite,
    quadrantPlacement,
    styleScore,
    styleBand,
    styleCellKey,
    subtraitStep,
    subtraitBand
  };
});
