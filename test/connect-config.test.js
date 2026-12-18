const test = require('node:test');
const assert = require('node:assert/strict');
const config = require('../content/connect-config');
const content = require('../content/app-content');
const fs = require('node:fs');
const path = require('node:path');

// Every key the payload built in index.html (buildConnectPayload) can supply.
// Config may map any subset of these; unknown keys would be silently dropped
// at submit time, so they fail the test instead.
const ALLOWED_FIELDS = [
  'name', 'studentId', 'studentid', 'email', 'role', 'lang',
  'placement', 'level_cumulative',
  'l1', 'l2', 'l3', 'score_skill',
  'partnershipComposite', 'score_partnership',
  'verify', 'restraint', 'humanLead', 'direction', 'learning', 'privacy', 'score_subtrait',
  'quadrant', 'weakTags', 'rawAnswers', 'date', 'receipt', 'version', 'discipline', 'fieldScore',
  'styleScore', 'styleBand'
];

test('connect config has a valid shape', () => {
  assert.equal(typeof config.enabled, 'boolean');
  assert.ok(['lti', 'form'].includes(config.mode), 'mode must be lti or form');
  assert.equal(typeof config.formUrl, 'string');
  assert.ok(config.fields && typeof config.fields === 'object');
});

test('every mapped field is a known payload key with a valid entry ID', () => {
  for (const [field, entryId] of Object.entries(config.fields)) {
    assert.ok(ALLOWED_FIELDS.includes(field),
      `unknown field "${field}" — it would be silently dropped; use one of: ${ALLOWED_FIELDS.join(', ')}`);
    assert.equal(typeof entryId, 'string', `${field} mapping must be a string`);
    if (entryId) assert.match(entryId, /^entry\.\d+$/, `${field} must look like entry.123456`);
  }
});

test('connectHosts, when present, is a non-empty list of hostnames', () => {
  if (config.connectHosts === undefined) return;
  assert.ok(Array.isArray(config.connectHosts) && config.connectHosts.length > 0);
  for (const host of config.connectHosts) {
    assert.equal(typeof host, 'string');
    assert.ok(host.trim() && !host.includes('/') && !host.includes(':'),
      `connectHosts entry "${host}" must be a bare hostname (no scheme/path/port)`);
  }
});

test('copyOverrides only override existing string keys, in both languages', () => {
  if (config.copyOverrides === undefined) return;
  for (const lang of ['th', 'en']) {
    const overrides = config.copyOverrides[lang] || {};
    for (const [key, value] of Object.entries(overrides)) {
      assert.equal(typeof value, 'string', `copyOverrides.${lang}.${key} must be a string`);
      assert.equal(typeof content.lang[lang][key], 'string',
        `copyOverrides.${lang}.${key} has no matching string in app-content lang.${lang}`);
    }
  }
  const thKeys = Object.keys(config.copyOverrides.th || {}).sort();
  const enKeys = Object.keys(config.copyOverrides.en || {}).sort();
  assert.deepEqual(thKeys, enKeys, 'copyOverrides th/en must override the same keys');
});

test('feedback block, when present, is a valid prefillable form link', () => {
  if (!config.feedback) return;
  if (config.feedback.url === '') return; // empty url = the big survey is switched off
  assert.match(config.feedback.url, /^https:\/\/docs\.google\.com\/forms\/.+\/viewform$/,
    'feedback.url must be the /viewform URL of a Google Form');
  for (const [field, entryId] of Object.entries(config.feedback.params || {})) {
    assert.ok(ALLOWED_FIELDS.includes(field),
      `unknown feedback prefill field "${field}" — use one of: ${ALLOWED_FIELDS.join(', ')}`);
    assert.match(entryId, /^entry\.\d+$/, `${field} must look like entry.123456`);
  }
});

test('enabled config points at a real Google Form response endpoint', () => {
  if (!config.enabled) return;
  assert.match(config.formUrl, /^https:\/\/docs\.google\.com\/forms\/.+\/formResponse$/,
    'formUrl must be the /formResponse URL of a Google Form');
  const mapped = Object.values(config.fields).filter(Boolean);
  assert.ok(mapped.length > 0, 'enabled config must map at least one field');
});

const MICRO_FB_FIELDS = ['rating', 'fit', 'useful', 'note', 'quadrant', 'lang', 'version', 'aud'];

test('microFeedback block is well-formed', () => {
  const m = config.microFeedback;
  assert.ok(m && typeof m === 'object', 'microFeedback block missing');
  assert.equal(typeof m.formUrl, 'string');
  for (const [key, value] of Object.entries(m.fields || {})) {
    assert.ok(MICRO_FB_FIELDS.includes(key), `unknown microFeedback field "${key}"`);
    assert.ok(value === '' || /^entry\.\d+$/.test(value), `bad entry id for "${key}"`);
  }
});

test('courseCopy only overrides existing string keys, in both languages', () => {
  if (config.courseCopy === undefined) return;
  for (const [course, own] of Object.entries(config.courseCopy)) {
    for (const lang of ['th', 'en']) {
      for (const [key, value] of Object.entries(own[lang] || {})) {
        assert.equal(typeof value, 'string', `courseCopy.${course}.${lang}.${key} must be a string`);
        assert.equal(typeof content.lang[lang][key], 'string',
          `courseCopy.${course}.${lang}.${key} has no matching string in app-content lang.${lang}`);
      }
    }
    assert.deepEqual(Object.keys(own.th || {}).sort(), Object.keys(own.en || {}).sort(),
      `courseCopy.${course} th/en must override the same keys`);
    if (own.disciplineHintPrefix) {
      assert.equal(typeof own.disciplineHintPrefix.th, 'string');
      assert.equal(typeof own.disciplineHintPrefix.en, 'string');
    }
  }
});

test('reflect block, when present, is a link with prefill ids', () => {
  if (!config.reflect) return;
  assert.equal(typeof config.reflect.url, 'string');
  // an empty url simply hides the button; a real one must be a link
  if (config.reflect.url) assert.match(config.reflect.url, /^https:\/\//);
  const ALLOWED = ['receipt', 'quadrant', 'placement', 'discipline', 'promptKeys', 'lang', 'email'];
  const blocks = [config.reflect, ...Object.values(config.reflect.byCourse || {})];
  for (const block of blocks) {
    if (block.url) assert.match(block.url, /^https:\/\//);
    for (const [field, id] of Object.entries(block.params || {})) {
      assert.ok(ALLOWED.includes(field), `unknown reflect prefill field "${field}"`);
      assert.equal(typeof id, 'string');
    }
  }
  // The list above is only true if buildReflectUrl can actually produce each
  // one: a field it does not build is dropped without a word at prefill time.
  const page = fs.readFileSync(path.join(__dirname, '..', 'index.html'), 'utf8');
  const values = page.match(/function buildReflectUrl\(\)\{[\s\S]*?\n  \};/);
  assert.ok(values, 'buildReflectUrl not found in index.html');
  for (const field of ALLOWED) {
    assert.match(values[0], new RegExp(`\\n\\s*${field}:`),
      `buildReflectUrl does not build "${field}"`);
  }
});
