const test = require('node:test');
const assert = require('node:assert');
const { rowsToScenario, feasiblePlans, planChanges, DEFAULT_ROWS, MAX_TEXT } = require('../src/Scenario.js');

const residents = [
  ['a', '👵', 'Aさん', 'need', 'offer', 'voice'],
  ['b', '🧑', 'Bさん', 'need', 'offer', 'voice']
];
const talk = [['a', 'hello']];
const plan = [['a', 'b', 'help', 'tomorrow']];
const rows = (over) => Object.assign({ residents, talk, plan }, over);

test('the built-in story is valid and only refers to known residents', () => {
  const scenario = rowsToScenario(DEFAULT_ROWS);
  const ids = scenario.residents.map((r) => r.id);
  assert.strictEqual(scenario.residents.length, 3);
  assert.strictEqual(scenario.talk.length, DEFAULT_ROWS.talk.length);
  assert.strictEqual(scenario.plan.length, DEFAULT_ROWS.plan.length);
  scenario.talk.forEach((t) => assert.ok(t.speaker === 'system' || ids.includes(t.speaker)));
  scenario.plan.forEach((p) => assert.ok(ids.includes(p.from) && ids.includes(p.to)));
});

test('trims cells and drops blank rows', () => {
  const scenario = rowsToScenario(rows({
    residents: [[' a ', '👵', ' Aさん ', '', '', ''], ['', '', '', '', '', ''], ['b', '', 'Bさん', '', '', '']],
    talk: [['a', '  hello  '], ['a', '   '], ['', '']]
  }));
  assert.deepStrictEqual(scenario.residents.map((r) => [r.id, r.name]), [['a', 'Aさん'], ['b', 'Bさん']]);
  assert.deepStrictEqual(scenario.talk, [{ speaker: 'a', text: 'hello' }]);
});

test('keeps system lines and drops lines by unknown speakers', () => {
  const scenario = rowsToScenario(rows({ talk: [['system', 'night'], ['ghost', 'boo'], ['b', 'hi']] }));
  assert.deepStrictEqual(scenario.talk.map((t) => t.speaker), ['system', 'b']);
});

test('drops plan rows with unknown residents, self loops or no action', () => {
  const scenario = rowsToScenario(rows({
    plan: [['a', 'ghost', 'x', ''], ['ghost', 'a', 'x', ''], ['a', 'a', 'x', ''], ['a', 'b', '', ''], ['b', 'a', 'ok', '']]
  }));
  assert.deepStrictEqual(scenario.plan, [{ from: 'b', to: 'a', what: 'ok', when: '' }]);
});

test('keeps the first resident when an ID is repeated, and refuses the ID "system"', () => {
  const scenario = rowsToScenario(rows({
    residents: [['a', '', 'first', '', '', ''], ['a', '', 'second', '', '', ''], ['system', '', 'bot', '', '', ''], ['b', '', 'Bさん', '', '', '']]
  }));
  assert.deepStrictEqual(scenario.residents.map((r) => r.name), ['first', 'Bさん']);
});

test('cuts long text and turns numbers into text', () => {
  const scenario = rowsToScenario(rows({ talk: [['a', 'x'.repeat(MAX_TEXT + 50)], ['a', 1730]] }));
  assert.strictEqual(scenario.talk[0].text.length, MAX_TEXT);
  assert.strictEqual(scenario.talk[1].text, '1730');
});

test('throws when the story cannot be played', () => {
  assert.throws(() => rowsToScenario(rows({ residents: [residents[0]] })), /2 人以上/);
  assert.throws(() => rowsToScenario(rows({ talk: [] })), /会話が空/);
  assert.throws(() => rowsToScenario(rows({ plan: [['a', 'a', 'x', '']] })), /プランが空/);
  assert.throws(() => rowsToScenario({}), /2 人以上/);
});

test('feasiblePlans keeps only rows whose two residents both joined, in order', () => {
  const { plan: story } = rowsToScenario(DEFAULT_ROWS);
  assert.deepStrictEqual(feasiblePlans(story, ['tanaka', 'sota', 'suzuki']), story);
  assert.deepStrictEqual(feasiblePlans(story, ['sota', 'suzuki']), [story[0]]);
  assert.deepStrictEqual(feasiblePlans(story, ['tanaka', 'sota']), [story[1], story[2]]);
  assert.deepStrictEqual(feasiblePlans(story, ['tanaka', 'suzuki']), []);
  assert.deepStrictEqual(feasiblePlans(story, []), []);
  assert.deepStrictEqual(feasiblePlans(story, ['ghost', 'sota']), []);
});

test('planChanges lists what each resident receives and gives', () => {
  const { plan: story } = rowsToScenario(DEFAULT_ROWS);
  const changes = planChanges(story);
  assert.deepStrictEqual(changes.tanaka, { receives: [{ what: story[1].what, from: 'sota' }], gives: [{ what: story[2].what, to: 'sota' }] });
  assert.deepStrictEqual(changes.sota.receives.map((c) => c.from), ['suzuki', 'tanaka']);
  assert.deepStrictEqual(changes.suzuki, { receives: [], gives: [{ what: story[0].what, to: 'sota' }] });
  assert.deepStrictEqual(Object.keys(planChanges([story[0]])).sort(), ['sota', 'suzuki']);
  assert.deepStrictEqual(planChanges([]), {});
});

// index.html prints the source of these functions into the page, where nothing else from this file exists.
test('the functions shared with the page work from their source alone', () => {
  [feasiblePlans, planChanges].forEach((fn) => {
    const copy = new Function('return ' + fn.toString())();
    assert.deepStrictEqual(copy([{ from: 'a', to: 'b', what: 'x' }], ['a', 'b']), fn([{ from: 'a', to: 'b', what: 'x' }], ['a', 'b']));
    assert.ok(!fn.toString().includes('</script'));
  });
});
