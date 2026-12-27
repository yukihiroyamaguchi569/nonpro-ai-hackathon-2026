// The story lives in three sheets, so teammates can rewrite it without touching code.
const SHEETS = {
  residents: { name: '住民', headers: ['ID', '絵文字', '名前', '困りごと', 'できること', '本人のひとこと'] },
  talk: { name: '会話', headers: ['話者ID（system も可）', 'セリフ'] },
  plan: { name: 'プラン', headers: ['だれから（ID）', 'だれへ（ID）', 'すること', 'いつ'] }
};
const SYSTEM_SPEAKER = 'system';
const MAX_TEXT = 200;

// Built-in story. It seeds the sheets and is the fallback when they cannot be read.
const DEFAULT_ROWS = {
  residents: [
    ['tanaka', '👵', '田中さん（78）', '明日の買い物が大変。牛乳が重い', '英会話を教えられる', '人に頼むのは、どうも悪くてねえ'],
    ['sota', '🧑‍🎓', '颯太さん（大学生）', '来週、英語の面接がある', '17時にスーパーへ行く', '近所の人、だれも知らないんです'],
    ['suzuki', '🧑‍🌾', '鈴木さん（農家）', '野菜が余って、捨てるのがつらい', '採れたての野菜を分けられる', '配って回る時間はなくてね']
  ],
  talk: [
    ['system', '23:00　街が眠りました。分身会議を始めます'],
    ['tanaka', '本人は遠慮していますが、明日の買い物が大変そうです。牛乳が重いんです'],
    ['sota', 'うちの本人は 17 時にスーパーへ行きます。牛乳なら運べます'],
    ['suzuki', '野菜が余っています。一緒に届けてもらえますか？'],
    ['sota', '運びます。ただ、うちの本人は人見知りで、玄関先で固まると思います'],
    ['tanaka', '大丈夫です。うちの本人は、話しはじめたら止まりません'],
    ['tanaka', 'お礼に、英会話を 30 分。本人は元・英語の先生です'],
    ['sota', '……それ、来週の面接にちょうど必要です。ぜひお願いします'],
    ['suzuki', 'では野菜の半分は颯太さんへ。若い人は野菜が足りていません'],
    ['system', '6:00　助け合いプランができました。決めるのは、本人たちです']
  ],
  plan: [
    ['suzuki', 'sota', '野菜を預ける（半分は颯太さんへ）', '16:30'],
    ['sota', 'tanaka', '牛乳と買い物を届ける', '17:30'],
    ['tanaka', 'sota', '英会話のレッスン 30 分', '18:00']
  ]
};

function cleanCell(value) {
  return String(value == null ? '' : value).trim().slice(0, MAX_TEXT);
}

// Pure: turns raw sheet rows into the story the screen plays.
// Drops blank rows and rows that point at residents who do not exist.
function rowsToScenario(rows) {
  const known = new Set();
  const residents = [];
  (rows.residents || []).forEach(function (row) {
    const id = cleanCell(row[0]);
    const name = cleanCell(row[2]);
    if (!id || !name || id === SYSTEM_SPEAKER || known.has(id)) return;
    known.add(id);
    residents.push({ id: id, emoji: cleanCell(row[1]), name: name, need: cleanCell(row[3]), offer: cleanCell(row[4]), voice: cleanCell(row[5]) });
  });

  const talk = (rows.talk || [])
    .map(function (row) { return { speaker: cleanCell(row[0]), text: cleanCell(row[1]) }; })
    .filter(function (line) { return line.text && (line.speaker === SYSTEM_SPEAKER || known.has(line.speaker)); });

  const plan = (rows.plan || [])
    .map(function (row) { return { from: cleanCell(row[0]), to: cleanCell(row[1]), what: cleanCell(row[2]), when: cleanCell(row[3]) }; })
    .filter(function (item) { return item.what && item.from !== item.to && known.has(item.from) && known.has(item.to); });

  if (residents.length < 2) throw new Error('住民は 2 人以上にしてください');
  if (!talk.length) throw new Error('会話が空です');
  if (!plan.length) throw new Error('プランが空です');
  return { residents: residents, talk: talk, plan: plan };
}

// Pure: the plan rows that still work when only `joinedIds` take part, in the original order.
// index.html prints this source into the page, so it must not use anything outside itself.
function feasiblePlans(plan, joinedIds) {
  return plan.filter(function (item) { return joinedIds.includes(item.from) && joinedIds.includes(item.to); });
}

// Pure: what each resident receives and gives in the plan rows that ran. Residents without a row are left out.
// Printed into the page like feasiblePlans.
function planChanges(plan) {
  const changes = {};
  const of = function (id) { return changes[id] || (changes[id] = { receives: [], gives: [] }); };
  plan.forEach(function (item) {
    of(item.to).receives.push({ what: item.what, from: item.from });
    of(item.from).gives.push({ what: item.what, to: item.to });
  });
  return changes;
}

if (typeof module !== 'undefined') module.exports = { rowsToScenario, feasiblePlans, planChanges, DEFAULT_ROWS, SHEETS, SYSTEM_SPEAKER, MAX_TEXT };
