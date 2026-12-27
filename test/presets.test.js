const test = require('node:test');
const assert = require('node:assert');
const fs = require('node:fs');
const path = require('node:path');
const vm = require('node:vm');
const { rowsToScenario, SYSTEM_SPEAKER, MAX_TEXT } = require('../src/Scenario.js');
const { PRESETS, findPreset, presetToRows, presetChoices } = require('../src/Presets.js');

test('there are six presets with different keys and titles', () => {
  assert.strictEqual(PRESETS.length, 6);
  assert.strictEqual(new Set(PRESETS.map((p) => p.key)).size, 6);
  assert.strictEqual(new Set(PRESETS.map((p) => p.title)).size, 6);
  assert.deepStrictEqual(presetChoices()[0], { key: 'shopping2030', title: '2030年の買い物' });
});

PRESETS.forEach((preset) => {
  test(`preset ${preset.key} plays without losing a row`, () => {
    const rows = presetToRows(preset);
    const scenario = rowsToScenario(rows);
    const ids = scenario.residents.map((r) => r.id);
    assert.strictEqual(typeof preset.shop, 'boolean');
    assert.deepStrictEqual(ids, ['t', 's', 'z']);
    scenario.residents.forEach((r) => assert.ok(r.emoji && r.need && r.offer && r.voice));
    assert.strictEqual(scenario.talk.length, preset.talk.length);
    scenario.talk.forEach((t) => assert.ok(t.speaker === SYSTEM_SPEAKER || ids.includes(t.speaker)));
    assert.strictEqual(scenario.plan.length, 3);
    scenario.plan.forEach((p) => assert.ok(ids.includes(p.from) && ids.includes(p.to) && p.when));
    [...rows.residents, ...rows.talk, ...rows.plan].flat().forEach((text) => assert.ok(text.length <= MAX_TEXT));
  });
});

test('findPreset returns null for a missing or unknown key', () => {
  [undefined, null, '', 'nope', 'constructor'].forEach((key) => assert.strictEqual(findPreset(key), null));
});

// Runs the server files together, as Apps Script does, with a spreadsheet that only counts how often it is opened.
function server() {
  const calls = { opened: 0 };
  const context = vm.createContext({
    console: { error() {} },
    SpreadsheetApp: { getActiveSpreadsheet() { calls.opened += 1; throw new Error('no sheet in tests'); } }
  });
  ['Code.js', 'Presets.js', 'Scenario.js'].forEach((file) => {
    vm.runInContext(fs.readFileSync(path.join(__dirname, '../src', file), 'utf8'), context);
  });
  return { calls, getScenario: context.getScenario };
}

test('getScenario plays a preset without opening the spreadsheet', () => {
  const { calls, getScenario } = server();
  const result = getScenario('typhoon');
  assert.strictEqual(result.source, 'preset');
  assert.strictEqual(result.shop, false);
  assert.strictEqual(result.presets.length, 6);
  assert.strictEqual(calls.opened, 0);
});

test('getScenario goes to the spreadsheet when the key is missing or unknown', () => {
  [undefined, '', 'nope'].forEach((key) => {
    const { calls, getScenario } = server();
    const result = getScenario(key);
    assert.strictEqual(calls.opened, 1);
    assert.strictEqual(result.source, 'default');
    assert.strictEqual(result.shop, true);
  });
});
