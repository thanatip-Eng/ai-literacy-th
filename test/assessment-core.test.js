const test = require('node:test');
const assert = require('node:assert/strict');
const core = require('../js/assessment-core');
const content = require('../content/app-content');

test('builds one flat question entry for every level item', () => {
  const questions = core.buildQuestionList(content.levels);
  const expected = content.levels.reduce((total, level) => total + level.items.length, 0);
  assert.equal(questions.length, expected);
  assert.deepEqual(questions[0], {levelIndex: 0, itemIndex: 0});
});

test('calculates percentages without assuming four questions per level', () => {
  const levels = [{items: [{}, {}]}, {items: [{}, {}, {}]}];
  assert.deepEqual(core.levelPercentages(levels, [4, 2, 4, 3, 2]), [75, 75]);
});

test('uses stored answer values from zero to four', () => {
  const levels = [{items: [{}, {}, {}, {}, {}]}];
  assert.deepEqual(core.levelPercentages(levels, [0, 1, 2, 3, 4]), [50]);
  assert.deepEqual(core.levelPercentages(levels, [4, 4, 4, 4, 4]), [100]);
});

// These are tests of the arithmetic, so they state the cut every time. Leaning
// on the default made them tests of the policy too, and they broke the day the
// policy moved.
test('placement stops at the first level below threshold', () => {
  assert.equal(core.cumulativePlacement([80, 75, 65, 100, 100], 70), 2);
  assert.equal(core.cumulativePlacement([65, 100, 100], 70), 0);
  assert.equal(core.cumulativePlacement([65, 65, 70, 50, 75], 70), 0);
  assert.equal(core.cumulativePlacement([70, 70, 70], 70), 3);
  // the same percentages, read against a lower cut
  assert.equal(core.cumulativePlacement([80, 75, 65, 100, 100], 65), 5);
  assert.equal(core.cumulativePlacement([65, 100, 100], 65), 3);
});

test('highest passing level ignores gaps', () => {
  assert.equal(core.highestPassingLevel([80, 75, 65, 90, 100], 70), 5);
  assert.equal(core.highestPassingLevel([50, 60, 65], 70), 0);
  assert.equal(core.highestPassingLevel([70, 60, 70], 70), 3);
  assert.equal(core.highestPassingLevel([50, 60, 65], 65), 3);
});

// A level is 4 items scored 0-4, so only 17 percentages exist and nothing sits
// between 69 and 75. The cut is a choice of raw score, not of percent: these
// are the three answer shapes that choice actually decides between.
test('the live cut forgives one weak answer in four, not two', () => {
  const pct = sum => Math.round((sum / 16) * 100);
  const cut = content.skillThreshold;
  assert.equal(core.cumulativePlacement([pct(12)], cut), 1, 'four strong answers pass');
  assert.equal(core.cumulativePlacement([pct(11)], cut), 1, 'three strong and one weak pass');
  assert.equal(core.cumulativePlacement([pct(10)], cut), 0, 'two weak answers do not');
  assert.equal(core.cumulativePlacement([pct(8)], cut), 0, 'answering down the middle does not');
});

// Two copies of a policy number drift. The module keeps a default so it can be
// used on its own; this holds that default to what the app actually runs.
test('the core default matches the threshold the app reads from content', () => {
  assert.equal(core.cumulativePlacement([content.skillThreshold]), 1);
  assert.equal(core.cumulativePlacement([content.skillThreshold - 1]), 0);
});

test('role verdict reports agnostic when no role given', () => {
  assert.deepEqual(core.roleVerdict([90, 90, 90, 90, 90], null), {kind: 'agnostic'});
  assert.deepEqual(core.roleVerdict([0, 0, 0, 0, 0], undefined), {kind: 'agnostic'});
});

test('role verdict flags below_floor when cumulative under role floor', () => {
  const role = {floor: 2, ceiling: 3};
  const v = core.roleVerdict([60, 60, 0, 0, 0], role);
  assert.equal(v.kind, 'below_floor');
  assert.equal(v.placement, 0);
  assert.equal(v.gap, 2);
});

test('role verdict flags on_track between floor and ceiling', () => {
  const role = {floor: 2, ceiling: 4};
  const v = core.roleVerdict([80, 80, 60, 0, 0], role);
  assert.equal(v.kind, 'on_track');
  assert.equal(v.placement, 2);
  assert.equal(v.toGo, 2);
});

test('role verdict flags role_fit when cumulative equals ceiling', () => {
  const role = {floor: 2, ceiling: 3};
  const v = core.roleVerdict([80, 80, 80, 50, 0], role);
  assert.equal(v.kind, 'role_fit');
  assert.equal(v.placement, 3);
});

test('role verdict flags above_ceiling when cumulative exceeds ceiling', () => {
  const role = {floor: 1, ceiling: 2};
  const v = core.roleVerdict([90, 90, 90, 0, 0], role);
  assert.equal(v.kind, 'above_ceiling');
  assert.equal(v.placement, 3);
  assert.equal(v.over, 1);
});

test('role verdict flags above_ceiling when practiceMax exceeds ceiling even with gap', () => {
  const role = {floor: 1, ceiling: 2};
  const v = core.roleVerdict([90, 60, 90, 0, 0], role);
  assert.equal(v.kind, 'above_ceiling');
  assert.equal(v.practiceMax, 3);
  assert.equal(v.placement, 1);
  assert.equal(v.over, 1);
});

test('role verdict flags at_cap when role ceiling exceeds assessable range', () => {
  const role = {floor: 2, ceiling: 4};
  const v = core.roleVerdict([80, 80, 80], role);
  assert.equal(v.kind, 'at_cap');
  assert.equal(v.placement, 3);
  assert.equal(v.targetCeiling, 4);
  assert.equal(v.capLevel, 3);
});

test('role verdict clamps ceiling to assessable range for non-cap cases', () => {
  const role = {floor: 2, ceiling: 5};
  const v = core.roleVerdict([80, 80, 60], role);
  assert.equal(v.kind, 'on_track');
  assert.equal(v.placement, 2);
  assert.equal(v.toGo, 1);
});

test('buildPartnershipQuestionList flattens subtrait items with reverse flag', () => {
  const partnership = {
    subtraits: [
      {key: 'a', items: [{reverse: false}, {reverse: true}]},
      {key: 'b', items: [{reverse: false}]}
    ]
  };
  const qs = core.buildPartnershipQuestionList(partnership);
  assert.equal(qs.length, 3);
  assert.deepEqual(qs[0], {subtraitIndex: 0, itemIndex: 0, reverse: false});
  assert.deepEqual(qs[1], {subtraitIndex: 0, itemIndex: 1, reverse: true});
  assert.deepEqual(qs[2], {subtraitIndex: 1, itemIndex: 0, reverse: false});
});

test('partnershipSubtraitScores inverts reverse-scored answers', () => {
  const partnership = {
    subtraits: [
      {key: 'a', items: [{reverse: false}, {reverse: true}]},
      {key: 'b', items: [{reverse: false}, {reverse: false}]}
    ]
  };
  const scores = core.partnershipSubtraitScores(partnership, [4, 0, 4, 4]);
  assert.deepEqual(scores, [100, 100]);
  const mixed = core.partnershipSubtraitScores(partnership, [4, 4, 2, 2]);
  assert.deepEqual(mixed, [50, 50]);
});

test('partnershipComposite averages subtrait scores', () => {
  assert.equal(core.partnershipComposite([100, 50, 25, 25]), 50);
  assert.equal(core.partnershipComposite([60, 60, 60, 60]), 60);
  assert.equal(core.partnershipComposite([]), 0);
});

test('quadrantPlacement assigns four quadrants from skill and partnership', () => {
  assert.equal(core.quadrantPlacement(0, 30), 'novice');
  assert.equal(core.quadrantPlacement(1, 30), 'novice');
  assert.equal(core.quadrantPlacement(0, 80), 'coach');
  assert.equal(core.quadrantPlacement(1, 80), 'coach');
  assert.equal(core.quadrantPlacement(2, 30), 'autopilot');
  assert.equal(core.quadrantPlacement(3, 30), 'autopilot');
  assert.equal(core.quadrantPlacement(2, 80), 'director');
  assert.equal(core.quadrantPlacement(3, 80), 'director');
});

test('quadrantPlacement respects custom cuts', () => {
  assert.equal(core.quadrantPlacement(1, 50, {skillCut: 1, partnershipCut: 50}), 'director');
  assert.equal(core.quadrantPlacement(1, 49, {skillCut: 1, partnershipCut: 50}), 'autopilot');
});

test('styleScore inverts the task pole so high always means the idea end', () => {
  const items = content.styleAxis.items;
  // agreeing with every statement must land in the middle, not at either pole —
  // that is the whole point of balancing three items per side
  assert.equal(core.styleScore(items, [4, 4, 4, 4, 4, 4]), 50);
  assert.equal(core.styleScore(items, [0, 0, 0, 0, 0, 0]), 50);
  assert.equal(core.styleScore(items, [2, 2, 2, 2, 2, 2]), 50);
  // all-in on task, all-out on idea → the task end
  assert.equal(core.styleScore(items, [4, 4, 4, 0, 0, 0]), 0);
  assert.equal(core.styleScore(items, [0, 0, 0, 4, 4, 4]), 100);
});

test('styleScore skips unanswered items instead of scoring them zero', () => {
  const items = content.styleAxis.items;
  assert.equal(core.styleScore(items, [null, null, null, 4, 4, 4]), 100);
  assert.equal(core.styleScore(items, [0, undefined, undefined, undefined, undefined, undefined]), 100);
  assert.equal(core.styleScore(items, [null, null, null, null, null, null]), null);
  assert.equal(core.styleScore([], [1, 2, 3]), null);
  assert.equal(core.styleScore(undefined, []), null);
});

test('styleBand reads the three bands off the content cuts, boundaries included', () => {
  const cut = content.styleAxis.cut;
  assert.equal(core.styleBand(0, cut), 'task');
  assert.equal(core.styleBand(cut.low, cut), 'task');
  assert.equal(core.styleBand(cut.low + 1, cut), 'mixed');
  assert.equal(core.styleBand(50, cut), 'mixed');
  assert.equal(core.styleBand(cut.high - 1, cut), 'mixed');
  assert.equal(core.styleBand(cut.high, cut), 'idea');
  assert.equal(core.styleBand(100, cut), 'idea');
  assert.equal(core.styleBand(null, cut), null);
});

test('every quadrant and band pair resolves to a cell that exists', () => {
  const quadrants = Object.keys(content.partnership.quadrants);
  const bands = content.styleAxis.bands.map(b => b.key);
  for (const quadrant of quadrants) {
    for (const band of bands) {
      const key = core.styleCellKey(quadrant, band);
      assert.ok(content.styleAxis.cells[key], `no cell for ${key}`);
    }
  }
  assert.equal(core.styleCellKey(null, 'task'), null);
  assert.equal(core.styleCellKey('novice', null), null);
});

test('subtraitStep maps a two-item score onto its nine steps', () => {
  // the only nine values a two-item dimension can produce
  const values = [0, 13, 25, 38, 50, 63, 75, 88, 100];
  assert.deepEqual(values.map(v => core.subtraitStep(v)), [0, 1, 2, 3, 4, 5, 6, 7, 8]);
  assert.equal(core.subtraitStep(null), null);
  assert.equal(core.subtraitStep(140), 8, 'clamps rather than overflowing the bar');
  assert.equal(core.subtraitStep(-5), 0);
});

test('subtraitBand splits the nine steps into three even groups', () => {
  const cut = content.partnership.subtraitBands.cut;
  const band = v => core.subtraitBand(v, cut);
  assert.deepEqual([0, 13, 25].map(band), ['low', 'low', 'low']);
  assert.deepEqual([38, 50, 63].map(band), ['mid', 'mid', 'mid']);
  assert.deepEqual([75, 88, 100].map(band), ['high', 'high', 'high']);
  assert.equal(band(null), null);
});

test('the band labels cover every band key, in both languages', () => {
  const bands = content.partnership.subtraitBands;
  assert.deepEqual(bands.labels.map(l => l.key), ['low', 'mid', 'high']);
  for (const l of bands.labels) {
    for (const lang of ['th', 'en']) {
      assert.ok(l[lang] && l[lang].trim(), `band ${l.key}.${lang}`);
    }
  }
  assert.ok(bands.cut.low < bands.cut.high, 'the low cut has to sit below the high one');
});
