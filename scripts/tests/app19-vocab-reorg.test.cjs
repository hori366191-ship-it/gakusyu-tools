/**
 * app19 v3 語彙データ再編成（複数級共有・Tier A 引き下げ・端数許容）回帰テスト
 * 実行: node --test scripts/tests/app19-vocab-reorg.test.cjs
 *
 * 検証対象:
 *   - site-src/app19/data/（v3 正本ソースデータ）
 *   - site/app19/data/（build_single.sh で同期された配信用ミニファイデータ）
 *   - site-src/app19/api/word_id_migration.json（API 側移行マップ）
 */
'use strict';

const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');

const ROOT = path.join(__dirname, '..', '..');
const DATA_DIR = path.join(ROOT, 'site-src', 'app19', 'data');
const BUILT_DATA_DIR = path.join(ROOT, 'site', 'app19', 'data');
const API_MIGRATION_PATH = path.join(ROOT, 'site-src', 'app19', 'api', 'word_id_migration.json');

const GRADES = [
  { grade: '5', prefix: 'e5', file: 'eiken5.json', expectedOwn: 700, expectedCum: 700 },
  { grade: '4', prefix: 'e4', file: 'eiken4.json', expectedOwn: 579, expectedCum: 1279 },
  { grade: '3', prefix: 'e3', file: 'eiken3.json', expectedOwn: 965, expectedCum: 2244 },
  { grade: 'pre2', prefix: 'ep2', file: 'eiken_pre2.json', expectedOwn: 894, expectedCum: 3138 },
  { grade: '2', prefix: 'e2', file: 'eiken2.json', expectedOwn: 1850, expectedCum: 4988 },
  { grade: 'pre1', prefix: 'ep1', file: 'eiken_pre1.json', expectedOwn: 2799, expectedCum: 7787 },
];
const GRADE_INDEX = Object.fromEntries(GRADES.map((g, i) => [g.grade, i]));
const PREFIX_TO_GRADE = Object.fromEntries(GRADES.map((g) => [g.prefix, g.grade]));

function readJson(file) {
  return JSON.parse(fs.readFileSync(file, 'utf8'));
}

const wordsObj = readJson(path.join(DATA_DIR, 'words.json'));
const manifest = readJson(path.join(DATA_DIR, 'manifest.json'));
const migration = readJson(path.join(DATA_DIR, 'word_id_migration.json'));
const audit = readJson(path.join(DATA_DIR, 'audit_report.json'));
const builtManifest = readJson(path.join(BUILT_DATA_DIR, 'manifest.json'));

const words = wordsObj.words;
const wordsById = new Map(words.map((w) => [w.id, w]));
const wordsByEn = new Map();
for (const w of words) {
  const k = w.en.toLowerCase();
  if (!wordsByEn.has(k)) wordsByEn.set(k, []);
  wordsByEn.get(k).push(w);
}
const gradeFiles = {};
const builtGradeFiles = {};
for (const g of GRADES) {
  gradeFiles[g.grade] = readJson(path.join(DATA_DIR, g.file));
  builtGradeFiles[g.grade] = readJson(path.join(BUILT_DATA_DIR, g.file));
}

test('v3 スキーマ契約: ユニーク 7,787 語・延べ配置数・uniqueTierCounts・uniqueCumulative・data-next 不在', () => {
  assert.equal(wordsObj.version, 3);
  assert.equal(manifest.version, 3);
  assert.equal(builtManifest.version, 3);

  assert.equal(wordsObj.total, 7787);
  assert.equal(wordsObj.uniqueTotal, 7787);
  assert.equal(words.length, 7787);
  assert.equal(manifest.total, 7787);
  assert.equal(manifest.uniqueTotal, 7787);

  const sharedCount = Object.keys(manifest.sharedPlacements).length;
  const relocatedCount = Object.keys(manifest.relocatedPlacements).length;
  assert.equal(wordsObj.sharedCount, sharedCount);
  assert.equal(wordsObj.relocatedCount, relocatedCount);
  assert.ok(sharedCount > 0, '共有語が 0 件です');
  assert.ok(relocatedCount > 0, '単一配置リロケート語が 0 件です');

  const expectedPlacementTotal = 7787 + sharedCount;
  assert.equal(wordsObj.placementTotal, expectedPlacementTotal);
  assert.equal(manifest.placementTotal, expectedPlacementTotal);

  const uCore = words.filter((w) => w.core_grade !== null).length;
  const uExtraOnly = words.filter((w) => w.core_grade === null).length;
  assert.equal(uCore + uExtraOnly, 7787);
  assert.deepEqual(manifest.uniqueTierCounts, { core: uCore, extraOnly: uExtraOnly });
  assert.deepEqual(manifest.tierCounts, { core: uCore, extra: uExtraOnly });
  assert.deepEqual(wordsObj.uniqueTierCounts, manifest.uniqueTierCounts);
  assert.deepEqual(wordsObj.tierCounts, manifest.tierCounts);

  const pCore = GRADES.reduce((sum, g) => sum + gradeFiles[g.grade].coreCount, 0);
  const pExtra = GRADES.reduce((sum, g) => sum + gradeFiles[g.grade].extraCount, 0);
  assert.equal(pCore + pExtra, expectedPlacementTotal);
  assert.deepEqual(manifest.placementTierCounts, { core: pCore, extra: pExtra });
  assert.deepEqual(wordsObj.placementTierCounts, { core: pCore, extra: pExtra });

  const mBy = Object.fromEntries(manifest.grades.map((x) => [x.grade, x]));
  for (const g of GRADES) {
    assert.equal(mBy[g.grade].uniqueSourceCount, g.expectedOwn, `${g.grade}.uniqueSourceCount`);
    assert.equal(mBy[g.grade].uniqueCumulative, g.expectedCum, `${g.grade}.uniqueCumulative`);
    assert.equal(gradeFiles[g.grade].uniqueSourceCount, g.expectedOwn);
    assert.equal(gradeFiles[g.grade].uniqueCumulative, g.expectedCum);
  }

  assert.equal(fs.existsSync(path.join(ROOT, 'site-src', 'app19', 'data-next')), false, 'data-next が残っています');
});

test('必須 10 ファイルと配信用 8 ファイルがすべて存在する', () => {
  for (const name of [
    'words.json',
    'manifest.json',
    'word_id_migration.json',
    'audit_report.json',
    ...GRADES.map((g) => g.file),
  ]) {
    assert.ok(fs.existsSync(path.join(DATA_DIR, name)), 'site-src 欠落: ' + name);
  }
  for (const name of [
    'manifest.json',
    'word_id_migration.json',
    ...GRADES.map((g) => g.file),
  ]) {
    assert.ok(fs.existsSync(path.join(BUILT_DATA_DIR, name)), 'site 欠落: ' + name);
  }
});

test('word_id_migration.json は version:1 / 230 map / 14 removed を無改変維持し API・配信先と完全一致', () => {
  assert.equal(migration.version, 1);
  assert.equal(Object.keys(migration.map).length, 230);
  assert.equal(migration.removed.length, 14);
  const apiMigration = readJson(API_MIGRATION_PATH);
  assert.deepEqual(migration, apiMigration);
  const builtMigration = readJson(path.join(BUILT_DATA_DIR, 'word_id_migration.json'));
  assert.deepEqual(builtMigration, migration);
});

test('監査レポート: version:3 / ok / errorCount 0 / 衝突すべて 0', () => {
  assert.equal(audit.version, 3);
  assert.equal(audit.ok, true);
  assert.equal(audit.errorCount, 0);
  assert.equal(audit.errors.length, 0);
  assert.equal(audit.exactJaCollisions, 0);
  assert.equal(audit.enPosCollisions, 0);
  assert.equal(audit.idDuplicatesInGrade, 0);
  assert.equal(audit.uniqueTotal, 7787);
  assert.equal(audit.placementTotal, manifest.placementTotal);
  assert.equal(audit.summary.exactJaCollisions, 0);
  assert.equal(audit.summary.mapMissingValues, 0);
  assert.equal(audit.summary.mapSelfLoops, 0);
  assert.equal(audit.summary.mapChains, 0);
  assert.equal(audit.summary.removedStillInOutput, 0);
});

test('複数配置の不変条件: 全 6 級で id / (en.lower, pos) / (pos, ja) 衝突 0・1〜2 配置・下位 extra + 上位 core', () => {
  const observed = new Map();

  for (const g of GRADES) {
    const gf = gradeFiles[g.grade];
    assert.equal(gf.version, 3);
    const seenId = new Set();
    const seenEp = new Set();
    const seenJa = new Set();

    for (const w of gf.words) {
      assert.equal(w.grade, g.grade, `${w.id}: grade 不一致`);
      assert.ok(w.tier === 'core' || w.tier === 'extra', `${w.id}: 不正 tier`);
      assert.ok(!seenId.has(w.id), `${g.grade} 内で ID 重複: ${w.id}`);
      seenId.add(w.id);

      const epKey = `${w.en.toLowerCase()}|${w.pos}`;
      assert.ok(!seenEp.has(epKey), `${g.grade} 内で同スペル・同品詞重複: ${epKey}`);
      seenEp.add(epKey);

      const jaKey = `${w.pos}|${w.ja}`;
      assert.ok(!seenJa.has(jaKey), `${g.grade} 内で訳語衝突: ${jaKey}`);
      seenJa.add(jaKey);

      if (!observed.has(w.id)) observed.set(w.id, []);
      observed.get(w.id).push([g.grade, w.tier, w.part]);
    }
  }

  assert.equal(observed.size, 7787, '全 6 級延べのユニーク語数が 7787 ではない');

  const expectedShared = {};
  const expectedRelocated = {};
  for (const wid of [...observed.keys()].sort()) {
    const pl = observed.get(wid);
    assert.ok(pl.length === 1 || pl.length === 2, `${wid}: 配置数異常 (${pl.length})`);
    if (pl.length === 2) {
      assert.ok(
        GRADE_INDEX[pl[0][0]] < GRADE_INDEX[pl[1][0]],
        `${wid}: 配置が級昇順ではない`
      );
      assert.equal(pl[0][1], 'extra', `${wid}: 2 配置の下位級は extra 必須`);
      assert.equal(pl[1][1], 'core', `${wid}: 2 配置の上位級は core 必須`);
      expectedShared[wid] = pl;
    } else {
      const prefix = wid.split(':')[0];
      if (PREFIX_TO_GRADE[prefix] !== pl[0][0]) {
        expectedRelocated[wid] = pl;
      }
    }

    // words.json 側の placements / source_grade / core_grade との完全一致
    const masterWord = wordsById.get(wid);
    assert.ok(masterWord, `words.json に未存在: ${wid}`);
    assert.deepEqual(
      masterWord.placements.map((p) => [p.grade, p.tier, p.part]),
      pl,
      `${wid}: words.json の placements が 6 級 JSON 実態と不一致`
    );
    assert.equal(masterWord.source_grade, pl[0][0], `${wid}: source_grade 不一致`);
    const corePl = pl.find((p) => p[1] === 'core');
    assert.equal(masterWord.core_grade, corePl ? corePl[0] : null, `${wid}: core_grade 不一致`);
  }

  // sharedPlacements / relocatedPlacements の 100% 完全一致と未掲載語の不変条件検証
  assert.deepEqual(manifest.sharedPlacements, expectedShared);
  assert.deepEqual(manifest.relocatedPlacements, expectedRelocated);

  for (const wid of observed.keys()) {
    const inShared = wid in manifest.sharedPlacements;
    const inReloc = wid in manifest.relocatedPlacements;
    assert.ok(!(inShared && inReloc), `${wid}: sharedPlacements と relocatedPlacements の両方に存在`);
    if (!inShared && !inReloc) {
      const pl = observed.get(wid);
      assert.equal(pl.length, 1, `${wid}: 未掲載なのに複数配置`);
      assert.equal(
        PREFIX_TO_GRADE[wid.split(':')[0]],
        pl[0][0],
        `${wid}: 未掲載なのにプレフィックス級と不一致`
      );
    }
  }
});

test('manifest / 級別 JSON の集計一致・core/extra パート完全分離・両最終パートのみ端数許容', () => {
  const mBy = Object.fromEntries(manifest.grades.map((x) => [x.grade, x]));
  for (const g of GRADES) {
    const m = mBy[g.grade];
    const gf = gradeFiles[g.grade];
    for (const field of [
      'coreCount',
      'coreParts',
      'extraCount',
      'extraParts',
      'total',
      'parts',
      'uniqueSourceCount',
      'uniqueCumulative',
    ]) {
      assert.equal(m[field], gf[field], `${g.grade}.${field}`);
    }
    assert.deepEqual(m.partSizes, gf.partSizes, `${g.grade}.partSizes`);

    const coreWords = gf.words.filter((w) => w.tier === 'core');
    const extraWords = gf.words.filter((w) => w.tier === 'extra');
    assert.equal(coreWords.length, gf.coreCount);
    assert.equal(extraWords.length, gf.extraCount);
    assert.equal(Math.ceil(coreWords.length / 20), gf.coreParts);
    assert.equal(Math.ceil(extraWords.length / 20), gf.extraParts);
    assert.equal(gf.coreParts + gf.extraParts, gf.parts);

    for (const w of coreWords) {
      assert.ok(w.part >= 1 && w.part <= gf.coreParts, `${w.id}: core が coreParts 外`);
    }
    for (const w of extraWords) {
      assert.ok(w.part > gf.coreParts && w.part <= gf.parts, `${w.id}: extra が coreParts 以前`);
    }

    const pc = {};
    for (const w of gf.words) pc[w.part] = (pc[w.part] || 0) + 1;
    for (let p = 1; p <= gf.parts; p++) {
      if (p === gf.coreParts || p === gf.parts) {
        assert.ok(pc[p] >= 1 && pc[p] <= 20, `${g.grade} 最終パート P${p}: ${pc[p]}語`);
      } else {
        assert.equal(pc[p], 20, `${g.grade} 通常パート P${p}: ${pc[p]}語`);
      }
      assert.equal(gf.partSizes[p - 1], pc[p], `${g.grade} partSizes[P${p}]`);
    }
  }
});

test('全 6 級の extra パート内が core_grade 若い順（共有先あり → 純 extra）に単調整列している', () => {
  for (const g of GRADES) {
    const gf = gradeFiles[g.grade];
    const extraWords = gf.words.filter((w) => w.tier === 'extra');
    let prevRank = -1;
    for (const w of extraWords) {
      const mw = wordsById.get(w.id);
      const rank = mw.core_grade === null ? 99 : GRADE_INDEX[mw.core_grade];
      assert.ok(
        rank >= prevRank,
        `${g.grade} extra の core_grade 順が逆転: ${w.id} (core_grade=${mw.core_grade})`
      );
      prevRank = rank;
    }
  }
});

test('v3 代表語の配置検証（★2 基本 / ★3 基本 / 純発展 / 個別保護 / March 衝突防止）', () => {
  function assertEnCoreGrade(en, expectedCg) {
    const list = wordsByEn.get(en.toLowerCase()) || [];
    assert.ok(list.length > 0, `語が存在しません: ${en}`);
    assert.ok(
      list.some((w) => w.core_grade === expectedCg),
      `${en}: core_grade=${JSON.stringify(list.map((w) => w.core_grade))} (期待: ${expectedCg})`
    );
  }

  // ★2 基本 (core_grade === '4')
  for (const en of [
    'Internet', 'airplane', 'hometown', 'basketball', 'volleyball',
    'grandfather', 'grandmother', 'girlfriend',
    'T-shirt', 'living room', 'last name', 'high school',
  ]) {
    assertEnCoreGrade(en, '4');
  }

  // ★3 基本 (core_grade === '3')
  for (const en of [
    'grandparent', 'supermarket', 'dictionary', 'restaurant', 'strawberry',
    'elementary', 'everywhere', 'conversation', 'centimeter', 'environment',
    'communicate', 'impossible', 'international', 'introduction', 'disappointed',
    'traditional', 'comfortable', 'convenient', 'earthquake', 'blackboard',
    'graduation', 'friendship', 'toothbrush', 'wheelchair', 'playground',
    'sunglasses', 'sunlight', 'surprising', 'temperature', 'vocabulary',
    'mobile phone', 'swimming pool', 'dining room', 'post office', 'table tennis',
    'fire station', 'police officer', 'police station', 'alarm clock', 'bus station',
    'credit card', 'soft drink', 'board game', 'well-known', 'department store',
    'traffic light', 'digital camera', 'text message', 'capital letter',
    'primary school', 'ice cream', 'first floor',
    'first name', 'bus stop', 'fast food', 'video game', 'themselves',
  ]) {
    assertEnCoreGrade(en, '3');
  }
  assert.equal(wordsById.get('ep2:downstairs:adv').core_grade, '3');

  // 純発展 (core_grade === null)
  for (const en of [
    'apron', 'vase', 'pea', 'handbag', 'cupboard', 'lemonade', 'lunchtime',
    'spaceship', 'surname', 'cafeteria', 'headphone', 'fisherman', 'adjective',
    'tights', 'armchair', 'swimsuit',
  ]) {
    assertEnCoreGrade(en, null);
  }
  assert.equal(wordsById.get('e3:comb:noun').core_grade, null);
  assert.equal(wordsById.get('e5:fly:noun').core_grade, null);

  // 確定済み境界 2 語
  assert.equal(wordsById.get('ep2:haven:noun').core_grade, null);
  assert.equal(wordsById.get('ep1:means:noun').core_grade, 'pre1');

  // March (★1・3月) が ★5 へ飛ばないこと
  const marchMonth = wordsById.get('e5:march:noun');
  assert.equal(marchMonth.source_grade, '5');
  assert.notEqual(marchMonth.core_grade, '2');
});

test('配信用 site/app19/data/ の manifest.json と 6 級 12 要素配列 JSON が正本と 100% 整合', () => {
  // label のみ除外した manifest 一致
  const normalizedSrcManifest = {
    ...manifest,
    grades: manifest.grades.map(({ label: _label, ...rest }) => rest),
  };
  assert.deepEqual(builtManifest, normalizedSrcManifest);

  // 6 級 12 要素配列 [id, grade, part, pos, en, ja, accepts, ipa, example_en, example_ja, subpos, tier] の完全一致
  for (const g of GRADES) {
    const srcWords = gradeFiles[g.grade].words;
    const builtRows = builtGradeFiles[g.grade];
    assert.ok(Array.isArray(builtRows), `${g.file}: 配列形式ではない`);
    assert.equal(builtRows.length, srcWords.length, `${g.file}: 件数不一致`);
    for (let i = 0; i < srcWords.length; i++) {
      const w = srcWords[i];
      const r = builtRows[i];
      assert.equal(r.length, 12, `${g.file}[${i}]: 12 要素ではない`);
      assert.deepEqual(
        r,
        [w.id, w.grade, w.part, w.pos, w.en, w.ja, w.accepts, w.ipa, w.example_en, w.example_ja, w.subpos, w.tier],
        `${g.file}[${i}] (${w.id}) 内容不一致`
      );
    }
  }
});

test('★1 Part 1 は短い基本単一語で、core 全体は前半平均長 < 後半平均長を満たす', () => {
  const g5 = gradeFiles['5'];
  const core = g5.words.filter((w) => w.tier === 'core');
  const extra = g5.words.filter((w) => w.tier === 'extra');
  const p1 = core.filter((w) => w.part === 1);
  assert.equal(p1.length, 20);
  for (const w of p1) {
    assert.ok(!/[\s-]/.test(w.en), 'Part1 に複合語: ' + w.en);
    assert.ok(w.en.length <= 6, 'Part1 に長い語: ' + w.en);
  }
  const avgLen = (xs) => xs.reduce((a, w) => a + w.en.length, 0) / xs.length;
  assert.ok(avgLen(p1) <= avgLen(core), 'Part1 平均長 > core 平均長');
  assert.ok(avgLen(core) < avgLen(extra), 'core 平均長 >= extra 平均長');

  const firstHalf = core.filter((w) => w.part <= Math.ceil(g5.coreParts / 2));
  const secondHalf = core.filter((w) => w.part > Math.ceil(g5.coreParts / 2));
  assert.ok(avgLen(firstHalf) < avgLen(secondHalf), 'core 前半平均長 >= 後半平均長');

  // ★1 固有語に中学入門の基礎語が揃っていること
  const en5 = new Set(g5.words.map((w) => w.en.toLowerCase()));
  for (const basic of [
    'one', 'two', 'ten', 'twenty', 'hundred', 'thousand', 'first', 'second', 'third',
    'monday', 'wednesday', 'sunday', 'january', 'february', 'march', 'december',
    'today', 'tomorrow', 'yesterday', 'morning', 'night', 'i', 'you', 'we', 'they',
    'red', 'blue', 'purple', 'sun', 'water', 'elephant', 'peach', 'fox', 'gym',
    'good morning', 'good afternoon', 'good night',
  ]) {
    assert.ok(en5.has(basic), '★1 に基本語が欠落: ' + basic);
  }
});

test('Phase 13 の除外 14 語・統合 18 語・移行マップ契約を維持している', () => {
  const removedEn = [
    ['smith', 'noun'], ['cd', 'noun'], ['dvd', 'noun'], ['cd player', 'noun'],
    ['cd-rom', 'noun'], ['cassette', 'noun'], ['disc jockey', 'noun'],
    ['telegram', 'noun'], ['modem', 'noun'], ['fax', 'noun'], ['fax', 'verb'],
    ['cheque', 'noun'], ['tram', 'noun'], ['trolley', 'noun'],
  ];
  for (const [en, pos] of removedEn) {
    assert.equal(
      words.find((w) => w.en.toLowerCase() === en && w.pos === pos),
      undefined,
      `除外語が残存: ${en}:${pos}`
    );
  }

  const mergedExpected = [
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
  for (const [en, pos, olds] of mergedExpected) {
    const rep = words.find((w) => w.en.toLowerCase() === en && w.pos === pos);
    assert.ok(rep, `統合代表語が欠落: ${en}:${pos}`);
    const acc = rep.accepts.map((a) => a.toLowerCase());
    assert.ok(acc.includes(en.toLowerCase()));
    for (const old of olds) {
      assert.ok(acc.includes(old), `${en}: accepts に ${old} なし`);
      assert.equal(words.find((w) => w.en.toLowerCase() === old && w.pos === pos), undefined);
    }
  }

  // migration 検証
  const outIds = new Set(wordsById.keys());
  for (const [oldId, newId] of Object.entries(migration.map)) {
    assert.ok(!outIds.has(oldId), '旧IDが残存: ' + oldId);
    assert.ok(outIds.has(newId), '新IDが未存在: ' + newId);
    assert.notEqual(oldId, newId);
    assert.ok(!(newId in migration.map));
  }
  for (const id of migration.removed) {
    assert.ok(!outIds.has(id), 'removed ID が残存: ' + id);
  }
  assert.equal(migration.map['e4:one:other'], 'e5:one:other');
  assert.equal(migration.map['e5:pants:noun'], 'e4:pants:noun');
  assert.equal(migration.map['e5:trousers:noun'], 'e4:pants:noun');
});

test('全語が必須 12 フィールド + v3 拡張 4 フィールドを持ち accepts に自身の en を含む', () => {
  const fields = [
    'id', 'grade', 'pos', 'subpos', 'part', 'tier',
    'ja', 'en', 'accepts', 'ipa', 'example_en', 'example_ja',
    'orig_grade', 'source_grade', 'core_grade', 'placements',
  ];
  for (const w of words) {
    for (const f of fields) {
      assert.ok(f in w, `${w.id}: ${f} 欠落`);
    }
    assert.ok(Array.isArray(w.accepts) && w.accepts.length >= 1);
    assert.ok(w.accepts.map((a) => a.toLowerCase()).includes(w.en.toLowerCase()), `${w.id}: accepts に en なし`);
    assert.ok(Array.isArray(w.placements) && (w.placements.length === 1 || w.placements.length === 2));
  }
});

test('audit_report.tierSample["5"] に Part 1〜3（各 20 語・core）が含まれる', () => {
  const s = audit.tierSample['5'];
  for (const k of ['part1', 'part2', 'part3']) {
    assert.equal(s[k].length, 20);
    for (const w of s[k]) assert.ok(w.id && w.en && w.tier === 'core');
  }
});
