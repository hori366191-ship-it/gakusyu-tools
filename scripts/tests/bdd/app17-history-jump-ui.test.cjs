'use strict';

/**
 * BDD 受け入れテスト: app17 Step 2 — 歴史ジャンプ UI（案 A: タイムライン連動型）・自動再生厳守・小 1 共通部首正本
 *
 * Red -> Green 検証用（親エージェント管理・サブエージェント改変禁止）
 * - 正本: docs/app17-字源品質基準と再設計.md
 * - 案 A（タイムライン連動型）を本番 site/app17/ へ統合する
 * - 本番モーダル起動時は prefers-reduced-motion でない限り必ず自動再生（p=1.0 から往復ピンポン）を開始する
 * - 小 1 で使う非単字の主要共通部首（止・言・爻）を site/app17/v2/radicals.js へ正本登録する
 */
const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const vm = require('node:vm');

const ROOT = path.resolve(__dirname, '../../..');
const APP_DIR = path.join(ROOT, 'site', 'app17');
const V2_DIR = path.join(APP_DIR, 'v2');

function loadApp17V2InVm() {
  const indexHtml = fs.readFileSync(path.join(APP_DIR, 'index.html'), 'utf8');
  const scriptRegex = /<script\s+src="\.\/((?:data\/[^"]+|kanji-data|morph|v2\/[^"]+)\.js)"><\/script>/g;
  const matched = [];
  let m;
  while ((m = scriptRegex.exec(indexHtml)) !== null) {
    matched.push(m[1]);
  }
  const ctx = {
    window: {},
    console,
    Math,
    Number,
    String,
    Array,
    Object,
    JSON,
    Set,
    Map,
    RegExp,
    parseFloat,
    parseInt,
    isNaN,
    isFinite,
  };
  ctx.globalThis = ctx;
  ctx.self = ctx.window;
  vm.createContext(ctx);
  for (const rel of matched) {
    const code = fs.readFileSync(path.join(APP_DIR, rel), 'utf8');
    vm.runInContext(code, ctx, { filename: rel });
  }
  return { indexHtml, matched, window: ctx.window };
}

test('Scenario 1: v2/history-jumps.js が本番読込順に組み込まれ、APP17V2Engine.getHistoryJump が代表 4 字の契約を返す', () => {
  const jumpsFile = path.join(V2_DIR, 'history-jumps.js');
  assert.ok(fs.existsSync(jumpsFile), 'site/app17/v2/history-jumps.js が存在すること');

  const { indexHtml, matched, window } = loadApp17V2InVm();
  const jumpsIdx = matched.indexOf('v2/history-jumps.js');
  const engineIdx = matched.indexOf('v2/engine.js');
  assert.ok(jumpsIdx >= 0, 'index.html が ./v2/history-jumps.js を読み込むこと');
  assert.ok(engineIdx > jumpsIdx, 'v2/history-jumps.js は v2/engine.js より前に読み込まれること');
  assert.ok(indexHtml.indexOf('./v2/history-jumps.js') < indexHtml.indexOf('./app.js'), 'app.js より前に読み込まれること');

  const engine = window.APP17V2Engine;
  assert.equal(typeof engine.getHistoryJump, 'function', 'APP17V2Engine.getHistoryJump が公開されていること');

  // ③ 別字への置き換わり（最重要・strong: true）
  const shi = engine.getHistoryJump('四');
  assert.ok(shi, '「四」に historyJump 定義があること');
  assert.equal(shi.kind, 'replace', '「四」は kind="replace" であること');
  assert.equal(shi.strong, true, '「四」は strong=true であること');
  assert.ok(typeof shi.pill === 'string' && shi.pill.length > 0, '「四」にトラックピル文言があること');
  assert.ok(typeof shi.label === 'string' && shi.label.includes('亖') && shi.label.includes('四'), '「四」の見出しに 亖 と 四 が含まれること');
  assert.ok(typeof shi.body === 'string' && shi.body.length > 10, '「四」に注記本文があること');

  // ① 隷変 / ② 旧字→新字体 / ④ 部品後付け（strong: false で階層差）
  const expectedQuiet = [
    ['年', 'erode'],
    ['学', 'simplify'],
    ['左', 'add'],
  ];
  for (const [ch, kind] of expectedQuiet) {
    const jump = engine.getHistoryJump(ch);
    assert.ok(jump, `「${ch}」に historyJump 定義があること`);
    assert.equal(jump.kind, kind, `「${ch}」は kind="${kind}" であること`);
    assert.equal(Boolean(jump.strong), false, `「${ch}」は strong=false で③と強弱差があること`);
    assert.ok(typeof jump.label === 'string' && jump.label.length > 0, `「${ch}」に注記ラベルがあること`);
    assert.ok(typeof jump.body === 'string' && jump.body.length > 5, `「${ch}」に注記本文があること`);
  }

  // 通常字は null
  assert.equal(engine.getHistoryJump('木'), null, '通常象形「木」は historyJump=null であること');
});

test('Scenario 2: buildStagePlan が「四」の甲骨文（亖）・小篆（四）ラベルを生成し、全ジャンプの from/to が stops 範囲内である', () => {
  const { window } = loadApp17V2InVm();
  const engine = window.APP17V2Engine;
  const jumpsMap = window.APP17_V2_HISTORY_JUMPS || {};

  const shiEntry = engine.getV2Entry('四');
  assert.ok(shiEntry, '「四」の v2 エントリが存在すること');
  const shiPlan = engine.buildStagePlan(shiEntry);
  const shiLabels = shiPlan.items.map((it) => it.label);
  assert.ok(
    shiLabels.some((lb) => lb.includes('甲骨文') && lb.includes('亖')),
    `「四」のステージラベルに「甲骨文（亖）」相当が含まれること（実際: ${shiLabels.join(' / ')}）`
  );
  assert.ok(
    shiLabels.some((lb) => lb.includes('小篆') && lb.includes('四')),
    `「四」のステージラベルに「小篆（四）」相当が含まれること（実際: ${shiLabels.join(' / ')}）`
  );

  // 登録済み全ジャンプの区間インデックスが妥当であること
  const keys = Object.keys(jumpsMap);
  assert.ok(keys.length >= 4, 'history-jumps.js に最低 4 字以上登録されていること');
  for (const ch of keys) {
    const jump = engine.getHistoryJump(ch);
    const entry = engine.getV2Entry(ch);
    assert.ok(entry, `historyJump 登録字「${ch}」の v2 エントリが存在すること`);
    const plan = engine.buildStagePlan(entry);
    assert.ok(
      Number.isInteger(jump.from) && Number.isInteger(jump.to) &&
      jump.from >= 0 && jump.to > jump.from && jump.to < plan.stops.length,
      `「${ch}」のジャンプ区間 (${jump.from}..${jump.to}) が stops (length=${plan.stops.length}) の範囲内であること`
    );
  }
});

test('Scenario 3: 本番 site/app17/ の HTML / CSS / JS に案 A（タイムライン連動型）と自動再生厳守が実装されている', () => {
  const html = fs.readFileSync(path.join(APP_DIR, 'index.html'), 'utf8');
  const css = fs.readFileSync(path.join(APP_DIR, 'app.css'), 'utf8');
  const js = fs.readFileSync(path.join(APP_DIR, 'app.js'), 'utf8');

  // DOM 要素（案 A: トラック上オーバーレイ＋解説先頭注記枠）
  assert.ok(html.includes('id="trackJumpFx"'), 'index.html のスクラバー内に #trackJumpFx があること');
  assert.ok(html.includes('id="dialogJumpNote"'), 'index.html の解説直前に #dialogJumpNote があること');
  assert.ok(
    html.indexOf('id="dialogJumpNote"') < html.indexOf('id="dialogMemo"'),
    '#dialogJumpNote は #dialogMemo の直前に配置されていること'
  );

  // CSS（案 A の強弱クラス・通過中連動・3 テーマ対応）
  for (const selector of [
    '.k17-track-fx',
    '.k17-jump-band',
    '.k17-jump-pill',
    '.k17-jump-dot',
    '.k17-jump-note',
    '.k17-jump-note--strong',
    '.k17-jump-note--quiet',
    '.is-jump-passing',
  ]) {
    assert.ok(css.includes(selector), `app.css に案 A スタイル ${selector} が定義されていること`);
  }

  // JS（getHistoryJump 参照・通過中ハイライト・data-jump-kind 管理）
  assert.ok(js.includes('getHistoryJump'), 'app.js が V2.getHistoryJump を参照していること');
  assert.ok(js.includes('is-jump-passing'), 'app.js が再生位置に応じて is-jump-passing を切り替えること');
  assert.ok(js.includes('data-jump-kind'), 'app.js がモーダルに data-jump-kind 属性を設定・クリアすること');

  // 自動再生の厳守: モーダル起動（openDialog）で autoPlay 未指定時は !REDUCED_MOTION を既定とし、
  // タイルクリック・前後送り・初期 ?kanji=（p 未指定時）で startAnimation が呼ばれること
  assert.ok(
    /openDialog\s*\([^)]*\)\s*\{[\s\S]*?autoPlay[\s\S]*?startAnimation\s*\(\s*true\s*\)/.test(js),
    'openDialog 内で autoPlay が有効な場合に startAnimation(true) が必ず呼ばれること'
  );
  assert.ok(
    !/openDialog\s*\([^)]*autoPlay\s*:\s*false[\s\S]{0,80}tile/i.test(js),
    'タイルクリック時の openDialog が autoPlay: false に書き換えられていないこと'
  );
  assert.ok(
    /const\s+shouldAutoPlay\s*=|opts\.autoPlay\s*!==\s*undefined|autoPlay\s*:\s*!REDUCED_MOTION/.test(js),
    'openDialog が !REDUCED_MOTION による自動再生契約を維持していること'
  );
});

test('Scenario 4: 小 1 で使う非単字の主要共通部首（止・言・爻）が radicals.js に正本登録され、禁止モチーフを含まない', () => {
  const radicalsSrc = fs.readFileSync(path.join(V2_DIR, 'radicals.js'), 'utf8');
  const { window } = loadApp17V2InVm();
  const radicals = window.APP17_V2_RADICALS || {};

  const requiredNewRadicals = ['止', '言', '爻'];
  const bannedPatterns = ['吹き出し', 'ふきだし', '眼鏡', 'メガネ', '雑誌', 'リボン', 'ハート', '看板', '交差した筆', '二本の筆', '筆', '札'];

  for (const key of requiredNewRadicals) {
    const svg = radicals[key];
    assert.ok(typeof svg === 'string' && svg.trim().length > 40, `radicals.js に共通部首「${key}」の正本 SVG が登録されていること`);
    assert.ok(/<(?:path|circle|ellipse|rect|polygon|line|g)\b/.test(svg), `共通部首「${key}」に SVG 描画要素が含まれること`);
    for (const word of bannedPatterns) {
      assert.ok(!svg.includes(word), `共通部首「${key}」の SVG に禁止語「${word}」が含まれないこと`);
    }
  }

  // radicals.js 全体にも時代錯誤コメントが混入していないこと
  assert.ok(!radicalsSrc.includes('交差した筆'), 'radicals.js に「交差した筆」が含まれないこと');
  assert.ok(!radicalsSrc.includes('吹き出し'), 'radicals.js に「吹き出し」が含まれないこと');
});
