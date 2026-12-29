/**
 * app19 語彙データ再編成（フェーズ13）回帰テスト
 * 実行: node --test scripts/tests/app19-vocab-reorg.test.cjs
 *
 * 検証対象: site-src/app19/data/（フェーズ13で本適用済みの正本データ）
 */
'use strict';

const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');

const ROOT = path.join(__dirname, '..', '..');
const DATA_DIR = path.join(ROOT, 'site-src', 'app19', 'data');
const API_MIGRATION_PATH = path.join(ROOT, 'site-src', 'app19', 'api', 'word_id_migration.json');

const GRADES = [
  { grade: '5', prefix: 'e5', file: 'eiken5.json', coreRange: [250, 300] },
  { grade: '4', prefix: 'e4', file: 'eiken4.json', coreRange: [350, 450] },
  { grade: '3', prefix: 'e3', file: 'eiken3.json', coreRange: [450, 600] },
  { grade: 'pre2', prefix: 'ep2', file: 'eiken_pre2.json', coreRange: [600, 800] },
  { grade: '2', prefix: 'e2', file: 'eiken2.json', coreRange: [800, 1100] },
  { grade: 'pre1', prefix: 'ep1', file: 'eiken_pre1.json', coreRange: [1000, 1400] },
];

function readJson(file) {
  return JSON.parse(fs.readFileSync(file, 'utf8'));
}

const wordsObj = readJson(path.join(DATA_DIR, 'words.json'));
const manifest = readJson(path.join(DATA_DIR, 'manifest.json'));
const migration = readJson(path.join(DATA_DIR, 'word_id_migration.json'));
const audit = readJson(path.join(DATA_DIR, 'audit_report.json'));
const words = wordsObj.words;
const byGrade = {};
for (const g of GRADES) byGrade[g.grade] = words.filter((w) => w.grade === g.grade);
const gradeFiles = {};
for (const g of GRADES) gradeFiles[g.grade] = readJson(path.join(DATA_DIR, g.file));

test('本適用データ: 6級合計 7,787語・core 4,020 / extra 3,767、data-next ディレクトリは削除済み', () => {
  assert.equal(wordsObj.total, 7787);
  assert.equal(words.length, 7787);
  assert.equal(manifest.total, 7787);
  assert.deepEqual(manifest.tierCounts, { core: 4020, extra: 3767 });
  const core = words.filter((w) => w.tier === 'core').length;
  const extra = words.filter((w) => w.tier === 'extra').length;
  assert.equal(core, 4020);
  assert.equal(extra, 3767);
  assert.equal(fs.existsSync(path.join(ROOT, 'site-src', 'app19', 'data-next')), false, 'data-next が残っています');
});

test('監査レポート: ok / errorCount 0 / exactJaCollisions 0', () => {
  for (const name of [
    'words.json',
    'manifest.json',
    'word_id_migration.json',
    'audit_report.json',
    ...GRADES.map((g) => g.file),
  ]) {
    assert.ok(fs.existsSync(path.join(DATA_DIR, name)), name + ' がありません');
  }
});

test('word_id_migration.json は API 側と内容一致', () => {
  const apiMigration = readJson(API_MIGRATION_PATH);
  assert.deepEqual(migration, apiMigration);
  assert.equal(fs.existsSync(path.join(ROOT, 'site', 'app19', 'data', 'word_id_migration.json')), true);
  const builtMigration = readJson(path.join(ROOT, 'site', 'app19', 'data', 'word_id_migration.json'));
  assert.deepEqual(builtMigration, migration);
});

test('監査レポート: ok / errorCount 0 / exactJaCollisions 0', () => {
  assert.equal(audit.ok, true);
  assert.equal(audit.errorCount, 0);
  assert.equal(audit.errors.length, 0);
  assert.equal(audit.summary.exactJaCollisions, 0);
  assert.equal(audit.summary.mapMissingValues, 0);
  assert.equal(audit.summary.mapSelfLoops, 0);
  assert.equal(audit.summary.mapChains, 0);
});

test('全語に tier が付与され、core/extra のみ', () => {
  for (const w of words) {
    assert.ok(w.tier === 'core' || w.tier === 'extra', w.id + ' の tier が不正: ' + w.tier);
  }
});

test('各級の core 語数が目標レンジ内', () => {
  for (const g of GRADES) {
    const gw = byGrade[g.grade];
    const core = gw.filter((w) => w.tier === 'core');
    const extra = gw.filter((w) => w.tier === 'extra');
    assert.ok(
      core.length >= g.coreRange[0] && core.length <= g.coreRange[1],
      `grade ${g.grade}: core ${core.length} が [${g.coreRange}] 外`
    );
    assert.equal(core.length + extra.length, gw.length);
  }
});

test('manifest / 級別JSON の coreCount・coreParts・extraCount・extraParts が整合', () => {
  const mBy = Object.fromEntries(manifest.grades.map((x) => [x.grade, x]));
  for (const g of GRADES) {
    const m = mBy[g.grade];
    assert.ok(m, 'manifest に級がありません: ' + g.grade);
    const gf = gradeFiles[g.grade];
    for (const field of ['coreCount', 'coreParts', 'extraCount', 'extraParts', 'total', 'parts']) {
      assert.equal(m[field], gf[field], `${g.grade}.${field}`);
    }
    const coreWords = gf.words.filter((w) => w.tier === 'core');
    const extraWords = gf.words.filter((w) => w.tier === 'extra');
    assert.equal(coreWords.length, gf.coreCount);
    assert.equal(extraWords.length, gf.extraCount);
    assert.equal(Math.ceil(coreWords.length / 20), gf.coreParts);
    assert.equal(Math.ceil(extraWords.length / 20), gf.extraParts);
    assert.equal(gf.coreParts + gf.extraParts, gf.parts);
  }
});

test('core / extra のパートが完全分離され、各パートは 20 語（最終のみ端数可）', () => {
  for (const g of GRADES) {
    const gf = gradeFiles[g.grade];
    for (const w of gf.words) {
      if (w.tier === 'core') {
        assert.ok(w.part >= 1 && w.part <= gf.coreParts, `${w.id}: core が coreParts 外 (part=${w.part})`);
      } else {
        assert.ok(
          w.part > gf.coreParts && w.part <= gf.parts,
          `${w.id}: extra が coreParts 以前 (part=${w.part})`
        );
      }
    }
    const pc = {};
    for (const w of gf.words) pc[w.part] = (pc[w.part] || 0) + 1;
    const last = gf.parts;
    for (let p = 1; p < last; p++) {
      assert.equal(pc[p], 20, `${g.grade} Part ${p}: ${pc[p]}語`);
    }
    assert.ok(pc[last] >= 1 && pc[last] <= 20, `${g.grade} 最終Part: ${pc[last]}語`);
  }
});

test('★1 (grade 5) に基本の数字・曜日・月・基本代名詞・機能語が戻っている', () => {
  const en5 = new Set(byGrade['5'].map((w) => w.en.toLowerCase()));
  const required = [
    'one', 'two', 'three', 'four', 'five', 'six', 'seven', 'eight', 'nine', 'ten',
    'eleven', 'twelve', 'thirteen', 'fourteen', 'fifteen', 'sixteen', 'seventeen',
    'eighteen', 'nineteen', 'twenty', 'thirty', 'forty', 'fifty', 'sixty', 'seventy',
    'eighty', 'ninety', 'hundred', 'thousand', 'first', 'second', 'third',
    'monday', 'tuesday', 'wednesday', 'thursday', 'friday', 'saturday', 'sunday',
    'january', 'february', 'march', 'april', 'may', 'june', 'july', 'august',
    'september', 'october', 'november', 'december',
    'today', 'tomorrow', 'yesterday', 'morning', 'afternoon', 'evening', 'night',
    'week', 'month', 'year', 'day', 'time', 'hour', 'minute',
    'i', 'you', 'he', 'she', 'it', 'we', 'they', 'me', 'him', 'her', 'us', 'them',
    'my', 'your', 'his', 'our', 'their', 'this', 'that', 'these', 'those',
    'what', 'who', 'which', 'where', 'when', 'why', 'how', 'all', 'some', 'many',
    'much', 'every', 'each', 'both', 'other', 'the', 'and', 'but', 'or', 'for',
    'from', 'to', 'in', 'on', 'at', 'with', 'of', 'by', 'about', 'into', 'under',
    'near', 'after', 'before',
    'head', 'body', 'face', 'eye', 'ear', 'nose', 'mouth', 'hand', 'arm', 'leg',
    'foot', 'hair', 'heart', 'back', 'neck',
    'red', 'blue', 'green', 'yellow', 'white', 'black', 'brown', 'pink', 'orange', 'purple',
    'sun', 'moon', 'star', 'sky', 'wind', 'rain', 'snow', 'cloud', 'fire', 'water',
    'tree', 'flower', 'river', 'sea', 'mountain', 'spring', 'summer', 'autumn', 'winter',
    'bird', 'bear', 'lion', 'tiger', 'horse', 'cow', 'pig', 'sheep', 'monkey', 'rabbit',
    'mouse', 'frog', 'animal', 'need', 'stand', 'wash', 'stop', 'like', 'look', 'walk',
    'start', 'open', 'close', 'clean', 'call', 'love', 'hold', 'grow', 'become',
    'catch', 'try', 'kick', 'hello', 'bye',
  ];
  const missing = required.filter((x) => !en5.has(x));
  assert.deepEqual(missing, [], '★1 に欠落している基本語: ' + missing.join(', '));
  for (const phrase of ['good morning', 'good afternoon', 'good night']) {
    assert.ok(en5.has(phrase), '★1 に ' + phrase + ' がありません');
  }
});

test('★1 から trousers / pants / smith / nationality 等の不要語が排除されている', () => {
  const en5 = new Set(byGrade['5'].map((w) => w.en.toLowerCase()));
  const banned = [
    'trousers', 'pants', 'smith', 'nationality', 'paragraph', 'business',
    'collection', 'review', 'article', 'officer', 'reporter', 'scientist',
    'engineer', 'musician', 'sailor', 'waiter', 'waitress', 'palace', 'factory',
    'temple', 'opera', 'theater', 'drama', 'grammar', 'jewelry', 'headache',
    'due', 'vote', 'credit card', 'dining room', 'dictionary', 'olympics',
    'speech', 'partner', 'princess', 'activity', 'sentence', 'biscuit', 'flat',
  ];
  const leaked = banned.filter((x) => en5.has(x));
  assert.deepEqual(leaked, [], '★1 に残っている不要語: ' + leaked.join(', '));
});

test('pants は ★2 (grade 4) へ移動している', () => {
  const e = byGrade['4'].find((w) => w.en.toLowerCase() === 'pants' && w.pos === 'noun');
  assert.ok(e, 'grade 4 に pants がありません');
  assert.equal(e.id, 'e4:pants:noun');
});

test('除外語（smith, CD, DVD, cassette, fax, cheque 等）は全出力に存在しない', () => {
  const removedEn = [
    ['smith', 'noun'], ['cd', 'noun'], ['dvd', 'noun'], ['cd player', 'noun'],
    ['cd-rom', 'noun'], ['cassette', 'noun'], ['disc jockey', 'noun'],
    ['telegram', 'noun'], ['modem', 'noun'], ['fax', 'noun'], ['fax', 'verb'],
    ['cheque', 'noun'], ['tram', 'noun'], ['trolley', 'noun'],
  ];
  for (const [en, pos] of removedEn) {
    const found = words.find((w) => w.en.toLowerCase() === en && w.pos === pos);
    assert.equal(found, undefined, `${en}:${pos} が残っています`);
  }
  for (const id of migration.removed) {
    assert.ok(
      !words.some((w) => w.id === id),
      'removed ID が出力に存在: ' + id
    );
  }
  assert.equal(migration.removed.length, removedEn.length);
});

test('統合代表語が accepts に旧表記を含み、旧語は独立問題から外れている', () => {
  const expected = [
    ['pants', 'noun', ['trousers']],
    ['swimsuit', 'noun', ['swimming costume']],
    ['truck', 'noun', ['lorry']],
    ['afterward', 'adv', ['afterwards']],
    ['windshield', 'noun', ['windscreen']],
    ['apartment', 'noun', ['flat']],
    ['mom', 'noun', ['mum']],
    ['bookstore', 'noun', ['bookshop']],
    ['elevator', 'noun', ['lift']],
    ['sidewalk', 'noun', ['pavement']],
    ['taxi', 'noun', ['cab']],
    ['phone', 'noun', ['telephone']],
    ['tv', 'noun', ['television']],
    ['bike', 'noun', ['bicycle']],
    ['hamburger', 'noun', ['burger']],
    ['fridge', 'noun', ['refrigerator']],
    ['photo', 'noun', ['photograph']],
    ['cola', 'noun', ['coke']],
  ];
  for (const [en, pos, olds] of expected) {
    const rep = words.find((w) => w.en.toLowerCase() === en && w.pos === pos);
    assert.ok(rep, `代表語がありません: ${en}:${pos}`);
    const acc = rep.accepts.map((a) => a.toLowerCase());
    assert.ok(acc.includes(en.toLowerCase()), `${en}: accepts に自身が無い`);
    for (const old of olds) {
      assert.ok(acc.includes(old), `${en}: accepts に ${old} が無い`);
      const dangling = words.find((w) => w.en.toLowerCase() === old && w.pos === pos);
      assert.equal(dangling, undefined, `${old}:${pos} が独立して残っています`);
    }
  }
});

test('統合代表語の ja に（英）（米）（略語）（正式）等の注記が残らない', () => {
  const reps = [
    ['pants', 'noun', 'ズボン'],
    ['swimsuit', 'noun', '水着'],
    ['truck', 'noun', 'トラック'],
    ['windshield', 'noun', 'フロントガラス'],
    ['apartment', 'noun', 'アパート'],
  ];
  for (const [en, pos, ja] of reps) {
    const rep = words.find((w) => w.en.toLowerCase() === en && w.pos === pos);
    assert.ok(rep, en);
    assert.equal(rep.ja, ja, `${en}: ja が整理されていない`);
  }
  for (const en of ['truck', 'apartment', 'elevator', 'sidewalk', 'taxi', 'phone', 'tv', 'bike', 'hamburger', 'fridge', 'photo', 'cola', 'afterward', 'bookstore', 'mom']) {
    const rep = words.find((w) => w.en.toLowerCase() === en && w.pos !== 'verb');
    if (!rep) continue;
    assert.ok(!/[（(](英|米|略語|正式|口語)/.test(rep.ja), `${en}: ja に括弧注記が残る: ${rep.ja}`);
  }
});

test('ID 移行マップ: 旧IDは現行データに無く、値はすべて現行データに存在（自己ループ・連鎖なし）', () => {
  assert.equal(migration.version, 1);
  const outIds = new Set(words.map((w) => w.id));
  const map = migration.map;
  assert.ok(Object.keys(map).length > 0);
  for (const [oldId, newId] of Object.entries(map)) {
    assert.ok(!outIds.has(oldId), '旧IDが現行データに残っている: ' + oldId);
    assert.ok(outIds.has(newId), '新IDが現行データに無い: ' + newId);
    assert.notEqual(oldId, newId, '自己ループ: ' + oldId);
    assert.ok(!(newId in map), '連鎖あり: ' + oldId + ' -> ' + newId);
  }
  assert.equal(map['e4:one:other'], 'e5:one:other');
  assert.equal(map['e5:pants:noun'], 'e4:pants:noun');
  assert.equal(map['e5:trousers:noun'], 'e4:pants:noun');
  assert.equal(map['e5:telephone:noun'], 'e5:phone:noun');
  assert.equal(map['e5:bicycle:noun'], 'e5:bike:noun');
  assert.equal(map['e5:nationality:noun'], 'e4:nationality:noun');
  assert.equal(map['e5:flat:noun'], 'e3:apartment:noun');
  assert.equal(map['ep2:windscreen:noun'], 'ep1:windshield:noun');
});

test('removed 14 件は現行データに存在しない', () => {
  const outIds = new Set(words.map((w) => w.id));
  assert.equal(migration.removed.length, 14);
  for (const id of migration.removed) {
    assert.ok(!outIds.has(id), 'removed ID が現行データに存在: ' + id);
  }
});

test('同一 (grade, pos, ja) の訳語衝突が 0 件', () => {
  const seen = new Map();
  for (const w of words) {
    const key = `${w.grade}|${w.pos}|${w.ja}`;
    assert.ok(!seen.has(key), `衝突: ${key} (${seen.get(key)} と ${w.id})`);
    seen.set(key, w.id);
  }
});

test('全語の accepts に自身の en (小文字) が含まれる・ID重複なし', () => {
  const ids = new Set();
  for (const w of words) {
    assert.ok(!ids.has(w.id), 'ID 重複: ' + w.id);
    ids.add(w.id);
    assert.ok(
      w.accepts.map((a) => a.toLowerCase()).includes(w.en.toLowerCase()),
      'accepts に en が無い: ' + w.id
    );
  }
});

test('★1 の Part 1 はやさしい基本語（短い・multiword なし・機能語/基本語中心）', () => {
  const g5 = byGrade['5'];
  const p1 = g5.filter((w) => w.part === 1);
  assert.equal(p1.length, 20);
  for (const w of p1) {
    assert.equal(w.tier, 'core');
    assert.ok(!/[\s-]/.test(w.en), 'Part1 に複合語: ' + w.en);
    assert.ok(w.en.length <= 8, 'Part1 に長い語: ' + w.en);
  }
  const p2 = g5.filter((w) => w.part === 2);
  assert.equal(p2.length, 20);
  const avgLen = (xs) => xs.reduce((a, w) => a + w.en.length, 0) / xs.length;

  const core = g5.filter((w) => w.tier === 'core');
  const extra = g5.filter((w) => w.tier === 'extra');
  assert.ok(avgLen(p1) <= avgLen(core), 'Part1 の平均長が core 平均より長い');
  assert.ok(avgLen(p1) <= 6.5, 'Part1 の平均長が長すぎる: ' + avgLen(p1));

  const p1en = new Set(p1.map((w) => w.en.toLowerCase()));
  for (const basic of ['i', 'go', 'cat', 'dog', 'eat', 'big']) {
    assert.ok(p1en.has(basic), 'Part1 に基本語が無い: ' + basic);
  }

  // やさしい順: Part1 は core 全体より短く、extra より短い
  assert.ok(avgLen(p1) <= avgLen(extra), 'Part1 が extra 平均より長い');

  // 級全体: Part番号が進むにつれて後半パートは平均長が伸びる
  const coreParts = gradeFiles['5'].coreParts;
  const firstHalf = core.filter((w) => w.part <= Math.ceil(coreParts / 2));
  const secondHalf = core.filter((w) => w.part > Math.ceil(coreParts / 2));
  assert.ok(
    avgLen(firstHalf) < avgLen(secondHalf),
    'core がやさしい順に並んでいない'
  );
});

test('★1 サンプル Part 1〜3 が audit_report.tierSample に含まれる', () => {
  const s = audit.tierSample['5'];
  assert.equal(s.part1.length, 20);
  assert.equal(s.part2.length, 20);
  assert.equal(s.part3.length, 20);
  for (const w of s.part1) assert.ok(w.id && w.en && w.tier === 'core');
});

test('各級 JSON の words が words.json と一致', () => {
  for (const g of GRADES) {
    const gf = gradeFiles[g.grade];
    const fromMaster = byGrade[g.grade];
    assert.equal(gf.words.length, fromMaster.length);
    for (let i = 0; i < gf.words.length; i++) {
      assert.equal(gf.words[i].id, fromMaster[i].id, `${g.grade} 順序不一致 @${i}`);
    }
  }
});

test('全語が必須フィールドを持つ', () => {
  const fields = ['id', 'grade', 'pos', 'subpos', 'part', 'tier', 'ja', 'en', 'accepts', 'ipa', 'example_en', 'example_ja'];
  for (const w of words) {
    for (const f of fields) {
      assert.ok(f in w, `${w.id}: ${f} 欠落`);
    }
    assert.ok(Array.isArray(w.accepts) && w.accepts.length >= 1);
  }
});

test('★1 core に multiword / hyphen 語が混入しない', () => {
  for (const w of byGrade['5']) {
    if (w.tier === 'core') {
      assert.ok(!/[\s-]/.test(w.en), 'core に複合語: ' + w.en);
    }
  }
});

test('fly の名詞（ハエ）は extra に分類される', () => {
  const flyNoun = words.find((w) => w.en === 'fly' && w.pos === 'noun');
  assert.ok(flyNoun, 'fly:noun がありません');
  assert.equal(flyNoun.tier, 'extra');
});
