const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const os = require('node:os');
const path = require('node:path');
const {execFileSync, spawnSync} = require('node:child_process');
const content = require('../content/app-content');
const {serializeContent, validateContent} = require('../tools/content-lib');

test('canonical content is complete and bilingual', () => {
  assert.deepEqual(validateContent(content), []);
  assert.equal(content.levels.length, 5);
  assert.equal(content.levels.reduce((sum, level) => sum + level.items.length, 0), 17);
  assert.deepEqual(content.levels.map(level => level.items.length), [4, 4, 4, 3, 2]);
  assert.deepEqual(content.scale.map(choice => choice.v), [0, 1, 2, 3, 4]);
  assert.deepEqual(content.scale.map(choice => choice.display), [1, 2, 3, 4, 5]);
});

test('partnership block has nine subtraits with two items each', () => {
  const p = content.partnership;
  assert.ok(p, 'partnership block is required');
  assert.equal(p.subtraits.length, 9);
  // self_reliance and effort are the two that ask what is left when AI is off —
  // they are why a student who outsources everything cannot score well here
  assert.deepEqual(p.subtraits.map(sub => sub.key),
    ['verify', 'restraint', 'human_lead', 'direction', 'learning', 'privacy',
     'self_reliance', 'effort', 'self_trust']);
  for (const sub of p.subtraits) {
    assert.equal(sub.items.length, 2, `subtrait ${sub.key} must have exactly 2 items`);
  }
  const totalItems = p.subtraits.reduce((sum, sub) => sum + sub.items.length, 0);
  assert.equal(totalItems, 18);
  assert.deepEqual(Object.keys(p.quadrants), ['novice', 'coach', 'autopilot', 'director']);
});

test('every partnership subtrait has exactly one reverse-scored item, in second position', () => {
  for (const sub of content.partnership.subtraits) {
    const reversed = sub.items.filter(item => item.reverse);
    assert.equal(reversed.length, 1, `subtrait ${sub.key} must have exactly 1 reverse item`);
    assert.equal(!!sub.items[1].reverse, true, `subtrait ${sub.key} reverse item must be the second item`);
  }
});

test('content module serialization round-trips', () => {
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'ai-literacy-content-'));
  const file = path.join(dir, 'app-content.js');
  fs.writeFileSync(file, serializeContent(content));
  assert.deepEqual(require(file), content);
});

test('text export and apply round-trip without semantic changes', () => {
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'ai-literacy-tools-'));
  fs.cpSync(path.resolve(__dirname, '..', 'tools'), path.join(dir, 'tools'), {recursive: true});
  fs.mkdirSync(path.join(dir, 'content'));
  fs.copyFileSync(
    path.resolve(__dirname, '..', 'content', 'app-content.js'),
    path.join(dir, 'content', 'app-content.js')
  );

  execFileSync(process.execPath, [path.join(dir, 'tools', 'export-content.js')], {cwd: dir});
  execFileSync(process.execPath, [path.join(dir, 'tools', 'apply-content.js')], {cwd: dir});
  assert.deepEqual(require(path.join(dir, 'content', 'app-content.js')), content);
});

test('text export includes editable answer scale labels', () => {
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'ai-literacy-scale-export-'));
  fs.cpSync(path.resolve(__dirname, '..', 'tools'), path.join(dir, 'tools'), {recursive: true});
  fs.mkdirSync(path.join(dir, 'content'));
  fs.copyFileSync(
    path.resolve(__dirname, '..', 'content', 'app-content.js'),
    path.join(dir, 'content', 'app-content.js')
  );

  execFileSync(process.execPath, [path.join(dir, 'tools', 'export-content.js')], {cwd: dir});
  const exported = fs.readFileSync(path.join(dir, 'content.txt'), 'utf8');
  assert.match(exported, /=== ANSWER SCALE ===/);
  assert.match(exported, /opt1\.th: ไม่ตรงกับฉันเลย/);
  assert.match(exported, /opt5sub\.en: I can do this consistently/);
});

test('malformed text is rejected without changing content', () => {
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'ai-literacy-invalid-'));
  fs.cpSync(path.resolve(__dirname, '..', 'tools'), path.join(dir, 'tools'), {recursive: true});
  fs.mkdirSync(path.join(dir, 'content'));
  const contentPath = path.join(dir, 'content', 'app-content.js');
  fs.copyFileSync(path.resolve(__dirname, '..', 'content', 'app-content.js'), contentPath);
  fs.writeFileSync(path.join(dir, 'content.txt'), '=== LEVEL 1 ===\nunknown.th: bad\n');
  const before = fs.readFileSync(contentPath, 'utf8');

  const result = spawnSync(process.execPath, [path.join(dir, 'tools', 'apply-content.js')], {
    cwd: dir,
    encoding: 'utf8'
  });
  assert.notEqual(result.status, 0);
  assert.equal(fs.readFileSync(contentPath, 'utf8'), before);
});

/* ---------------- student version: field of study ---------------- */

const QUADRANT_KEYS = ['novice', 'coach', 'autopilot', 'director'];

test('the CMU field groups are defined bilingually', () => {
  const list = content.disciplines;
  assert.ok(Array.isArray(list), 'disciplines block is required');
  assert.deepEqual(list.map(d => d.code),
    ['health', 'engtech', 'scienat', 'bizpol', 'humsoc', 'artdes']);
  for (const d of list) {
    for (const lang of ['th', 'en']) {
      assert.equal(typeof d.label[lang], 'string', `${d.code} label.${lang}`);
      assert.ok(d.label[lang].trim(), `${d.code} label.${lang} must not be empty`);
      // the hint lists the faculties in that group — it is what makes the
      // choice answerable in one tap
      assert.ok(d.hint && d.hint[lang] && d.hint[lang].trim(), `${d.code} hint.${lang}`);
    }
  }
});

test('field guidance covers every field in every quadrant', () => {
  const advice = content.disciplineAdvice;
  assert.ok(advice, 'disciplineAdvice block is required');
  assert.deepEqual(Object.keys(advice), content.disciplines.map(d => d.code));
  for (const [code, byQuadrant] of Object.entries(advice)) {
    assert.deepEqual(Object.keys(byQuadrant), QUADRANT_KEYS,
      `${code} must cover all four quadrants — a student landing in a missing one would see nothing`);
    for (const [quadrant, block] of Object.entries(byQuadrant)) {
      const where = `${code}.${quadrant}`;
      for (const lang of ['th', 'en']) {
        assert.ok(block.focus && block.focus[lang] && block.focus[lang].trim(), `${where} focus.${lang}`);
      }
      assert.equal(block.steps.length, 2, `${where} must offer exactly 2 steps`);
      for (const step of block.steps) {
        for (const lang of ['th', 'en']) {
          assert.ok(step[lang] && step[lang].trim(), `${where} step.${lang}`);
        }
      }
    }
  }
});

test('field guidance is distinct per field, not one text reused', () => {
  // The whole point is that a tech student and a health student read something
  // different; identical copy would quietly defeat the feature.
  for (const quadrant of QUADRANT_KEYS) {
    const focuses = content.disciplines.map(d => content.disciplineAdvice[d.code][quadrant].focus.th);
    assert.equal(new Set(focuses).size, focuses.length,
      `quadrant ${quadrant} repeats the same focus line across fields`);
  }
});

// Every scored item carries a one-line example per field. The stems stay
// identical for everyone — only the example changes — so a half-filled set
// would leave some students staring at a blank line where others get context.
function scoredItems() {
  const out = [];
  content.levels.filter(level => level.assessable).forEach(level => {
    level.items.forEach((item, i) => out.push([`L${level.n} item ${i + 1}`, item]));
  });
  content.partnership.subtraits.forEach(sub => {
    sub.items.forEach((item, i) => out.push([`${sub.key} item ${i + 1}`, item]));
  });
  return out;
}

test('every scored item has a field example for all three field groups', () => {
  const codes = content.disciplines.map(d => d.code);
  for (const [where, item] of scoredItems()) {
    assert.ok(item.examples, `${where} has no examples block`);
    assert.deepEqual(Object.keys(item.examples), codes,
      `${where} must cover exactly the three field groups`);
    for (const code of codes) {
      for (const lang of ['th', 'en']) {
        const text = item.examples[code][lang];
        assert.ok(typeof text === 'string' && text.trim(), `${where} examples.${code}.${lang}`);
      }
    }
  }
});

test('field examples are distinct per field and never repeat the stem', () => {
  for (const [where, item] of scoredItems()) {
    const phrases = content.disciplines.map(d => item.examples[d.code].th);
    assert.equal(new Set(phrases).size, phrases.length,
      `${where} reuses the same example across fields`);
    for (const phrase of phrases) {
      assert.notEqual(phrase, item.th, `${where} example just repeats the question`);
    }
  }
});

test('each field group has its own scenario block, scored on its own', () => {
  const codes = content.disciplines.map(d => d.code);
  assert.deepEqual(Object.keys(content.fieldItems), codes,
    'every field group needs a scenario block — a student in a missing one would answer nothing');
  for (const code of codes) {
    const items = content.fieldItems[code];
    assert.equal(items.length, 6, `${code} must have exactly 6 scenario items`);
    for (const [i, item] of items.entries()) {
      for (const lang of ['th', 'en']) {
        assert.ok(item[lang] && item[lang].trim(), `${code} scenario ${i + 1}.${lang}`);
      }
    }
    // a block of only agree-shaped statements reads as a quiz you pass by nodding
    const reversed = items.filter(item => item.reverse).length;
    assert.equal(reversed, 2, `${code} must balance its scenarios with exactly 2 reverse items`);
  }
});

test('each field group has a high and a low verdict, in both languages', () => {
  for (const code of content.disciplines.map(d => d.code)) {
    const verdict = content.fieldVerdict[code];
    assert.ok(verdict, `${code} has no field verdict`);
    for (const side of ['high', 'low']) {
      for (const lang of ['th', 'en']) {
        assert.ok(verdict[side] && verdict[side][lang] && verdict[side][lang].trim(),
          `${code} verdict.${side}.${lang}`);
      }
    }
  }
});

test('field scenarios never become part of the scored core', () => {
  // the core is 12 skill + 16 partnership; the field block sits after it
  const skillItems = content.levels.filter(l => l.assessable).reduce((n, l) => n + l.items.length, 0);
  const partnershipItems = content.partnership.subtraits.reduce((n, s) => n + s.items.length, 0);
  assert.equal(skillItems + partnershipItems, 30);
  for (const items of Object.values(content.fieldItems)) {
    for (const item of items) {
      assert.equal(item.examples, undefined,
        'field scenarios are already field-specific — an examples block would mean they were copied from a core item');
    }
  }
});

test('the style axis has a balanced six-item block with both ends spelled out', () => {
  const axis = content.styleAxis;
  assert.ok(axis, 'styleAxis block is required');
  for (const key of ['name', 'short']) {
    for (const lang of ['th', 'en']) {
      assert.ok(axis[key] && axis[key][lang] && axis[key][lang].trim(), `styleAxis.${key}.${lang}`);
    }
  }
  for (const side of ['low', 'high']) {
    for (const lang of ['th', 'en']) {
      assert.ok(axis.poles[side][lang] && axis.poles[side][lang].trim(), `styleAxis.poles.${side}.${lang}`);
    }
  }
  assert.equal(axis.items.length, 6, 'the style block is 6 items');
  // three a side, or agreeing with everything would tip the score to one pole
  for (const pole of ['task', 'idea']) {
    assert.equal(axis.items.filter(i => i.pole === pole).length, 3,
      `the style block needs exactly 3 ${pole}-pole items to stay balanced`);
  }
  for (const [i, item] of axis.items.entries()) {
    for (const lang of ['th', 'en']) {
      assert.ok(item[lang] && item[lang].trim(), `styleAxis.items[${i}].${lang}`);
    }
    // the owner asked for these: a Likert item on a bipolar axis is unreadable
    // without knowing what answering 1 and answering 5 would actually look like
    for (const side of ['low', 'high']) {
      for (const lang of ['th', 'en']) {
        assert.ok(item.ends && item.ends[side] && item.ends[side][lang] && item.ends[side][lang].trim(),
          `styleAxis.items[${i}].ends.${side}.${lang}`);
      }
    }
    assert.equal(item.reverse, undefined,
      'the style block scores by pole, not by reverse — a reverse flag here would be scored twice');
    assert.equal(item.examples, undefined,
      'style items are the same for every field, so an examples block would mean they were copied from a core item');
  }
});

test('the style axis has three bands and cuts that leave room for all of them', () => {
  const axis = content.styleAxis;
  assert.deepEqual(axis.bands.map(b => b.key), ['task', 'mixed', 'idea']);
  for (const band of axis.bands) {
    for (const lang of ['th', 'en']) {
      assert.ok(band.label[lang] && band.label[lang].trim(), `band ${band.key}.label.${lang}`);
    }
  }
  const {low, high} = axis.cut;
  assert.ok(Number.isInteger(low) && Number.isInteger(high), 'both cuts are whole percentages');
  assert.ok(low > 0 && high < 100, 'a cut at 0 or 100 would empty one of the bands');
  assert.ok(high > low + 1, 'the middle band needs at least one score of its own');
});

test('all twelve quadrant x style cells are written in both languages', () => {
  const axis = content.styleAxis;
  const quadrants = Object.keys(content.partnership.quadrants);
  const expected = quadrants.flatMap(q => axis.bands.map(b => `${q}_${b.key}`));
  assert.deepEqual(Object.keys(axis.cells).sort(), expected.slice().sort(),
    'every quadrant needs all three style cells, and nothing else');
  const seen = new Set();
  for (const [key, cell] of Object.entries(axis.cells)) {
    assert.ok(cell.en && cell.en.trim(), `cell ${key} has no English name`);
    for (const lang of ['th', 'en']) {
      assert.ok(cell.text && cell.text[lang] && cell.text[lang].trim(), `cell ${key}.text.${lang}`);
    }
    // a nickname is optional (the two cells named after their own quadrant have
    // none) but when it is there it needs both languages, like every other string
    if (cell.nick) {
      for (const lang of ['th', 'en']) {
        assert.ok(cell.nick[lang] && cell.nick[lang].trim(), `cell ${key}.nick.${lang}`);
      }
    }
    assert.ok(!seen.has(cell.text.th), `cell ${key} repeats another cell's Thai description`);
    seen.add(cell.text.th);
  }
});

test('the outside view reads the same result at three levels, for three audiences', () => {
  const view = content.outsideView;
  assert.ok(view, 'outsideView block is required');
  // "other people" is a teacher for a student, a manager for an employee and
  // a team for someone who leads or teaches — each audience gets its own set
  assert.deepEqual(Object.keys(view), ['student', 'work', 'lead']);
  const slots = ['solo', 'peers', 'market'];
  for (const [aud, set] of Object.entries(view)) {
    assert.deepEqual(Object.keys(set), ['labels', 'low', 'mid', 'high'],
      `${aud} needs its own lens labels and all three tiers`);
    for (const [group, rows] of Object.entries(set)) {
      assert.deepEqual(Object.keys(rows), slots,
        `outsideView.${aud}.${group} must cover all three lenses`);
      for (const [slot, text] of Object.entries(rows)) {
        for (const lang of ['th', 'en']) {
          assert.ok(text[lang] && text[lang].trim(),
            `outsideView.${aud}.${group}.${slot}.${lang}`);
        }
      }
    }
  }
});

test('no audience is left reading another audience\'s world', () => {
  const view = content.outsideView;
  // the words that gave the student version away when everyone shared it
  const schoolOnly = ['ห้องสอบ', 'เทอม', 'อาจารย์', 'หลักสูตร', 'นักศึกษา'];
  for (const aud of ['work', 'lead']) {
    for (const group of ['labels', 'low', 'mid', 'high']) {
      for (const [slot, text] of Object.entries(view[aud][group])) {
        for (const word of schoolOnly) {
          assert.ok(!text.th.includes(word),
            `outsideView.${aud}.${group}.${slot} still says "${word}"`);
        }
      }
    }
  }
});

test('reflection prompts cover every trigger the result page can pick', () => {
  const prompts = content.reflectPrompts;
  assert.ok(prompts, 'reflectPrompts block is required');
  assert.deepEqual(Object.keys(prompts), ['student', 'work', 'lead']);
  // the four weak-dimension triggers, the one for a strong result, and the
  // closing question everyone gets — the same shape for every audience, so
  // the result page can pick by key without knowing who is reading
  for (const [aud, set] of Object.entries(prompts)) {
    for (const key of ['selfReliance', 'selfTrust', 'verify', 'effort', 'strong', 'always']) {
      for (const lang of ['th', 'en']) {
        assert.ok(set[key] && set[key][lang] && set[key][lang].trim(),
          `reflectPrompts.${aud}.${key}.${lang}`);
      }
    }
  }
});

test('partnership groups cover every subtrait exactly once', () => {
  const groups = content.partnershipGroups;
  assert.ok(Array.isArray(groups) && groups.length, 'partnershipGroups block is required');
  const keys = content.partnership.subtraits.map(sub => sub.key);
  const grouped = groups.flatMap(group => group.subtraits);
  // a dimension in two groups would be double-counted; one in none would vanish
  assert.deepEqual([...grouped].sort(), [...keys].sort());
  for (const group of groups) {
    for (const lang of ['th', 'en']) {
      assert.ok(group.name[lang] && group.name[lang].trim(), `group ${group.key} name.${lang}`);
    }
  }
});

test('no group is named after one of its own dimensions', () => {
  // both show on the same screen; identical labels read as a duplicate bar
  const subNames = content.partnership.subtraits.map(sub => sub.name.th);
  for (const group of content.partnershipGroups) {
    assert.ok(!subNames.includes(group.name.th),
      `group "${group.name.th}" shares its name with a dimension`);
  }
});

test('every partnership item spells out what answering 1 and 5 look like', () => {
  // The owner asked for these after seeing them on the style axis: a Likert
  // item is hard to place without two described situations to sit between.
  // They read as "how true is this of me", so low is always the statement
  // being untrue — reverse scoring happens in the arithmetic, not the reading.
  for (const sub of content.partnership.subtraits) {
    for (const [i, item] of sub.items.entries()) {
      const where = `${sub.key} item ${i + 1}`;
      assert.ok(item.ends, `${where} has no 1/5 anchors`);
      for (const side of ['low', 'high']) {
        for (const lang of ['th', 'en']) {
          const text = item.ends[side] && item.ends[side][lang];
          assert.ok(text && text.trim(), `${where}.ends.${side}.${lang}`);
          assert.notEqual(text, item[lang],
            `${where}.ends.${side}.${lang} just repeats the question`);
        }
      }
      assert.notEqual(item.ends.low.th, item.ends.high.th,
        `${where} gives the same picture for both ends`);
    }
  }
});
