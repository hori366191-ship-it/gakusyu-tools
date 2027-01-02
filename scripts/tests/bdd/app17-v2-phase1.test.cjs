'use strict';

/**
 * BDD 受け入れテスト: app17 v2 フェーズ 1（本番ハイブリッド基盤統合＋代表 9 字）
 *
 * Red -> Green 検証用（親エージェント管理・サブエージェント改変禁止）
 * - 一覧画面は現行のコンパクトなカード構成を維持し、拡大モーダルと ?inspect を v2 表現へ刷新する
 * - 代表 9 字（雨・魚・足・休・集・寒・湖・暗・姉）は v2 表現、未移行 431 字は現行 v1 へ自動フォールバック
 * - 速度切替ボタン・文字隠しテストは本番へ追加しない
 * - 3 テーマ（標準 / ポップ / フォレスト）対応、site/credits.html への出典追記、
 *   scripts/app17/generate-ancient-glyphs.cjs の恒久化を検証する
 */
const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const os = require('node:os');
const path = require('node:path');
const vm = require('node:vm');
const { execFileSync } = require('node:child_process');

const ROOT = path.resolve(__dirname, '../../..');
const APP_DIR = path.join(ROOT, 'site', 'app17');
const V2_DIR = path.join(APP_DIR, 'v2');
const CREDITS_PATH = path.join(ROOT, 'site', 'credits.html');
const GEN_SCRIPT = path.join(ROOT, 'scripts', 'app17', 'generate-ancient-glyphs.cjs');
const ANCIENT_SRC_DIR = path.join(ROOT, 'scripts', 'app17', 'ancient-svgs');

const PILOT_CHARS = ['雨', '魚', '足', '休', '集', '寒', '湖', '暗', '姉'];
const RADICAL_KEYS = ['氵', '日', '女'];
const ALL_GLYPH_KEYS = [...PILOT_CHARS, ...RADICAL_KEYS];

const V2_SCRIPTS_IN_ORDER = [
  'v2/radicals.js',
  'v2/ancient-glyphs.js',
  'v2/pictograph.js',
  'v2/ideograph.js',
  'v2/phono.js',
  'v2/engine.js',
];

function loadV2InVm() {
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
  return { matched, window: ctx.window };
}

test('Scenario: site/app17/v2 のデータと純粋エンジンが読み込まれ、代表9字の多時代計画とタイムラインが動作する', () => {
  const indexHtml = fs.readFileSync(path.join(APP_DIR, 'index.html'), 'utf8');

  // v2 ファイル群がすべて存在し、index.html で morph.js の後・app.js の前に順序通り読み込まれること
  const morphPos = indexHtml.indexOf('./morph.js');
  const appPos = indexHtml.indexOf('./app.js');
  assert.ok(morphPos > 0 && appPos > morphPos, 'index.html に morph.js -> app.js の読込順があること');

  let prevPos = morphPos;
  for (const rel of V2_SCRIPTS_IN_ORDER) {
    assert.ok(fs.existsSync(path.join(APP_DIR, rel)), `${rel} が存在すること`);
    const pos = indexHtml.indexOf(`./${rel}`);
    assert.ok(pos > prevPos && pos < appPos, `index.html で ./${rel} が正しい順序で読み込まれること`);
    prevPos = pos;
  }

  // document 無しの vm 環境でクラッシュせずに読み込め、APP17V2Engine が公開されること
  const { window: win } = loadV2InVm();
  const engine = win.APP17V2Engine;
  assert.ok(engine, 'window.APP17V2Engine が公開されていること');
  for (const fn of [
    'hasV2Entry',
    'getV2Entry',
    'getAncientGlyph',
    'buildStagePlan',
    'createStageRenderer',
    'cycleForStageCount',
    'sampleCycle',
    'cycleTimeForP',
  ]) {
    assert.equal(typeof engine[fn], 'function', `APP17V2Engine.${fn} が関数として公開されていること`);
  }

  // 代表 9 字は v2 登録済み、未登録の仮字は false を返すこと
  for (const ch of PILOT_CHARS) {
    assert.equal(engine.hasV2Entry(ch), true, `代表字「${ch}」が v2 対象であること`);
    const entry = engine.getV2Entry(ch);
    assert.ok(entry && entry.char === ch, `getV2Entry('${ch}') が有効なエントリを返すこと`);
  }
  assert.equal(engine.hasV2Entry('未登録仮字'), false, '未登録文字は hasV2Entry が false を返すこと');

  // 古文字 SVG データ 12 キーの品質と出典メタデータ検証
  const glyphs = win.APP17_V2_ANCIENT_GLYPHS;
  assert.ok(glyphs, 'window.APP17_V2_ANCIENT_GLYPHS が存在すること');
  for (const key of ALL_GLYPH_KEYS) {
    const g = glyphs[key];
    assert.ok(g, `古文字キー「${key}」が存在すること`);
    assert.ok(typeof g.viewBox === 'string' && g.viewBox.length > 0, `「${key}」に viewBox があること`);
    assert.ok(typeof g.markup === 'string' && g.markup.length > 0, `「${key}」に markup があること`);
    assert.ok(typeof g.sourceTitle === 'string' && g.sourceTitle.length > 0, `「${key}」に sourceTitle があること`);
    assert.ok(typeof g.license === 'string' && /public\s+domain/i.test(g.license), `「${key}」の license が Public domain であること`);
    assert.doesNotMatch(g.markup, /#000(?:000)?\b|rgb\(\s*0\s*,\s*0\s*,\s*0\s*\)|inkscape:|<metadata/i, `「${key}」の SVG に固定黒色やメタデータが残っていないこと`);
  }

  // 多時代ステージ計画の検証（小1・小2はStage0あり、小3の集/寒/湖/暗はStage0廃止の古文字⇔現代漢字）
  const expectedStages = {
    雨: 3,
    足: 3,
    休: 3,
    集: 2,
    寒: 2,
    魚: 4,
    湖: 3,
    暗: 3,
    姉: 5,
  };
  for (const [ch, count] of Object.entries(expectedStages)) {
    const plan = engine.buildStagePlan(engine.getV2Entry(ch));
    assert.equal(plan.hasGlyph, true, `「${ch}」の plan.hasGlyph が true であること`);
    assert.equal(plan.items.length, count, `「${ch}」のステージ数が ${count} 段階であること`);
    assert.equal(plan.stops.length, count, `「${ch}」の stops 数が ${count} であること`);
    assert.equal(plan.stops[0], 0);
    assert.equal(plan.stops[plan.stops.length - 1], 1);
  }

  // 往復タイムライン（2段階・3段階・4段階・5段階）が現代漢字(1) -> 最古段階(0) -> 現代漢字(1) で範囲内に収まること
  for (const stageCount of [2, 3, 4, 5]) {
    const cycle = engine.cycleForStageCount(stageCount);
    assert.ok(cycle.total > 0, `${stageCount}段階の周期が正であること`);
    const pStart = engine.sampleCycle(0, stageCount);
    const pHalf = engine.sampleCycle(cycle.total / 2, stageCount);
    const pEnd = engine.sampleCycle(cycle.total, stageCount);
    assert.ok(Math.abs(pStart - 1) < 0.01, `${stageCount}段階の開始は現代漢字(p≈1)であること`);
    assert.ok(Math.abs(pHalf - 0) < 0.01, `${stageCount}段階の折り返しは最古段階(p≈0)であること`);
    assert.ok(Math.abs(pEnd - 1) < 0.01, `${stageCount}段階の終端は現代漢字(p≈1)であること`);
  }
});

test('Scenario: 本番 UI(index.html/app.js/app.css) が案Aハイブリッド・速度切替なし・文字隠しなし・3テーマ対応を満たす', () => {
  const indexHtml = fs.readFileSync(path.join(APP_DIR, 'index.html'), 'utf8');
  const appJs = fs.readFileSync(path.join(APP_DIR, 'app.js'), 'utf8');
  const appCss = fs.readFileSync(path.join(APP_DIR, 'app.css'), 'utf8');

  // 速度切替ボタン・文字隠しテストは追加しない（ユーザー確定要件）
  assert.doesNotMatch(indexHtml, /id=["']btnSpeed["']|0\.5x|ゆっくり/i, 'index.html に速度切替ボタンを追加していないこと');
  assert.doesNotMatch(indexHtml, /id=["']toggleHide["']|文字隠し/i, 'index.html に文字隠しテストUIを追加していないこと');

  // app.js が v2 エンジンをハイブリッド統合し、拡大モーダルと ?inspect の両方で v2/v1 を切り替えていること
  assert.match(appJs, /APP17V2Engine/, 'app.js が window.APP17V2Engine を参照していること');
  assert.match(appJs, /createStageRenderer/, 'app.js が v2 の createStageRenderer を呼び出していること');
  assert.match(appJs, /data-render-mode|renderMode/, 'app.js が v2 / v1 の描画モード切替を管理していること');

  // app.css が v2 図鑑パレットを body.k17-app 配下で定義し、3 テーマ（pop / forest）および v2 検品シートに対応していること
  assert.match(appCss, /--v2-water:/, 'app.css に v2 イラスト用パレット変数（--v2-water 等）が定義されていること');
  assert.match(appCss, /--v2-line:/, 'app.css に v2 線画色変数（--v2-line）が定義されていること');
  assert.doesNotMatch(appCss, /(?:^|\n)\s*#morphSlider\s*\{/, 'app.css が ID 直接指定の #morphSlider で既存 .k17-range を上書き破壊していないこと');
  assert.match(appCss, /data-theme=["']pop["']/, 'app.css の pop テーマ定義が維持されていること');
  assert.match(appCss, /data-theme=["']forest["']/, 'app.css の forest テーマ定義が維持されていること');
});

test('Scenario: site/credits.html に Wikimedia Commons(Public Domain) の古文字一次資料出典が追記されている', () => {
  const creditsHtml = fs.readFileSync(CREDITS_PATH, 'utf8');
  assert.match(creditsHtml, /KanjiVG/, '既存の KanjiVG クレジットが維持されていること');
  assert.match(creditsHtml, /CC BY-SA 3\.0/, '既存の CC BY-SA 3.0 表記が維持されていること');
  assert.match(creditsHtml, /kanjivg\.tagaini\.net/, '既存の KanjiVG URL が維持されていること');
  assert.match(creditsHtml, /Wikimedia Commons/i, 'Wikimedia Commons のクレジットが追記されていること');
  assert.match(creditsHtml, /Public Domain/i, 'Public Domain 表記が追記されていること');
  assert.match(creditsHtml, /commons\.wikimedia\.org/i, 'Wikimedia Commons へのリンクが含まれること');
});

test('Scenario: 古文字生成スクリプトが scripts/app17 に恒久化され、多時代 eras を含む ancient-glyphs.js を再現生成できる', () => {
  assert.ok(fs.existsSync(GEN_SCRIPT), 'scripts/app17/generate-ancient-glyphs.cjs が存在すること');
  assert.ok(fs.existsSync(path.join(ANCIENT_SRC_DIR, 'selected.json')), 'scripts/app17/ancient-svgs/selected.json が存在すること');

  const tmpOut = path.join(os.tmpdir(), `app17-ancient-test-${Date.now()}.js`);
  try {
    execFileSync(process.execPath, [GEN_SCRIPT, '--out', tmpOut], {
      cwd: ROOT,
      stdio: 'pipe',
    });
    assert.ok(fs.existsSync(tmpOut), '生成ファイルが出力されること');
    const generated = fs.readFileSync(tmpOut, 'utf8');
    const ctx = { window: {} };
    vm.createContext(ctx);
    vm.runInContext(generated, ctx);
    const glyphs = ctx.window.APP17_V2_ANCIENT_GLYPHS;
    assert.ok(glyphs, '生成ファイルが window.APP17_V2_ANCIENT_GLYPHS を定義すること');
    for (const key of ALL_GLYPH_KEYS) {
      assert.ok(glyphs[key] && glyphs[key].markup, `生成結果に「${key}」が含まれること`);
      assert.doesNotMatch(glyphs[key].markup, /#000(?:000)?\b|inkscape:|<metadata/i, `生成結果「${key}」が正規化されていること`);
    }
    for (const multiKey of ['魚', '湖', '暗', '姉']) {
      assert.ok(Array.isArray(glyphs[multiKey].eras) && glyphs[multiKey].eras.length >= 2, `生成結果「${multiKey}」に多時代 eras 配列が含まれること`);
    }
  } finally {
    if (fs.existsSync(tmpOut)) fs.unlinkSync(tmpOut);
  }
});
