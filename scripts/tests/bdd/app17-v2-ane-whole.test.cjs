'use strict';

/**
 * BDD 受け入れテスト: app17 v2 形声文字「姉」の共通パーツ合成＋部品古文字5段階（案A）
 *
 * Red -> Green 検証用（親エージェント管理・サブエージェント改変禁止）
 * - 共通パーツライブラリ（APP17_V2_RADICALS）の既存「女」（甲骨文ベース）と「𠂔」（金文ベース）を再利用し、
 *   illustrationParts で文字全体の原形イラストを合成する
 * - 「姉」は 5 段階構成：原形 -> 部品古文字（甲骨文「女」＋金文「姊」右パーツ「𠂔」）-> 金文（姊）-> 小篆（姊）-> 漢字
 * - 未改修の「湖」「暗」は既存挙動を維持する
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
const SELECTED_JSON = path.join(ROOT, 'scripts', 'app17', 'ancient-svgs', 'selected.json');
const GEN_SCRIPT = path.join(ROOT, 'scripts', 'app17', 'generate-ancient-glyphs.cjs');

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
  return ctx.window;
}

test('Scenario: 共通パーツ合成＋部品古文字ステージにより、「姉」が統一5段階プラン（原形→部品古文字→金文→小篆→漢字）を持つ', () => {
  const win = loadV2InVm();
  const engine = win.APP17V2Engine;
  const glyphs = win.APP17_V2_ANCIENT_GLYPHS;
  const radicals = win.APP17_V2_RADICALS;

  // 共通パーツライブラリに「女」と「𠂔」が独立パーツとして登録されていること
  assert.ok(radicals && typeof radicals === 'object', 'window.APP17_V2_RADICALS が存在すること');
  for (const partKey of ['女', '𠂔']) {
    assert.equal(typeof radicals[partKey], 'string', `共通パーツ「${partKey}」が文字列で登録されていること`);
    assert.ok(
      radicals[partKey].trim().length > 80 && /<(?:g|path|circle|ellipse|rect|polygon)\b/i.test(radicals[partKey]),
      `共通パーツ「${partKey}」に有効な SVG 描画要素が含まれること`
    );
  }

  // 「姉」が専用1枚絵ではなく、共通パーツ配列（illustrationParts）で定義されていること
  const ane = engine.getV2Entry('姉');
  assert.ok(ane, '「姉」の v2 エントリが存在すること');
  assert.equal(ane.mode, 'phono', '「姉」の種別は mode: "phono" を維持すること');
  assert.ok(!ane.illustrationSvg, '「姉」は専用1枚絵ではなく共通パーツ合成（illustrationParts）を使うこと');
  assert.ok(
    Array.isArray(ane.illustrationParts) && ane.illustrationParts.length === 2,
    '「姉」に 2 パーツ構成の illustrationParts 配列があること'
  );
  assert.deepEqual(
    ane.illustrationParts.map((p) => p.part),
    ['女', '𠂔'],
    '「姉」のイラストパーツ構成が ["女", "𠂔"] であること'
  );
  for (const spec of ane.illustrationParts) {
    assert.ok(spec.box && typeof spec.box === 'object', `パーツ「${spec.part}」に配置 box があること`);
    for (const k of ['x', 'y', 'w', 'h']) {
      assert.equal(typeof spec.box[k], 'number', `パーツ「${spec.part}」の box.${k} が数値であること`);
    }
    assert.ok(spec.box.w > 0 && spec.box.h > 0, `パーツ「${spec.part}」の box.w/h が正であること`);
  }

  // エンジンが illustrationParts の有無判定を行えること
  assert.equal(typeof engine.hasWholeIllustration, 'function', 'APP17V2Engine.hasWholeIllustration が公開されていること');
  assert.equal(engine.hasWholeIllustration(ane), true, '「姉」が全体イラストあり（パーツ合成）と判定されること');
  assert.equal(engine.hasWholeIllustration(engine.getV2Entry('魚')), true, '専用1枚絵の「魚」も全体イラストありと判定されること');
  assert.equal(engine.hasWholeIllustration({ char: '仮', mode: 'phono' }), false, '原形イラスト無しのエントリは全体イラストなしと判定されること');

  // 古文字データが 3 時代（部品古文字合成 -> 金文 -> 小篆）であること
  const aneGlyph = glyphs['姉'];
  assert.ok(aneGlyph && Array.isArray(aneGlyph.eras), '「姉」の古文字に eras 配列があること');
  assert.equal(aneGlyph.eras.length, 3, '「姉」の古文字 eras は 3 時代であること');
  for (const era of aneGlyph.eras) {
    assert.ok(!era.radicalRef, '「姉」の eras に単独部首参照（radicalRef）を使わないこと');
  }

  // 時代1：部品古文字（甲骨文「女」＋金文「姊」右パーツ）の合成定義
  const era0 = aneGlyph.eras[0];
  assert.equal(era0.script, 'composite', '時代1は部品古文字合成（script: "composite"）であること');
  assert.ok(Array.isArray(era0.parts) && era0.parts.length === 2, '時代1の parts に 2 部品（女＋𠂔）があること');
  assert.equal(era0.parts[0].glyphRef, '女', '時代1の左部品が甲骨文「女」を参照すること');
  assert.equal(era0.parts[1].glyphRef, '姉', '時代1の右部品が金文「姊」を参照すること');
  assert.ok(
    era0.parts[1].clipRect && typeof era0.parts[1].clipRect.x === 'number' && era0.parts[1].clipRect.x > 0.3,
    '時代1の右部品に右半分切り抜き用の clipRect が設定されていること'
  );
  for (const p of era0.parts) {
    assert.ok(p.box && p.box.w > 0 && p.box.h > 0, `古文字部品「${p.glyphRef}」に正の box があること`);
  }

  // 時代2・3：金文（姊）→ 小篆（姊）
  assert.equal(aneGlyph.eras[1].script, 'bronze', '時代2は金文（姊）であること');
  assert.equal(aneGlyph.eras[2].script, 'seal', '時代3は小篆（姊）であること');
  assert.ok(typeof aneGlyph.eras[1].markup === 'string' && aneGlyph.eras[1].markup.length > 0);
  assert.ok(typeof aneGlyph.eras[2].markup === 'string' && aneGlyph.eras[2].markup.length > 0);

  // ステージ計画が統一5段階（origin -> ancient -> ancient -> ancient -> kanji）になること
  const plan = engine.buildStagePlan(ane);
  assert.equal(plan.hasGlyph, true, 'plan.hasGlyph が true であること');
  assert.equal(plan.isPhono, false, '「姉」は吹き出し分割の形声経路ではなく統一全体経路で描画されること');
  assert.deepEqual(
    plan.items.map((it) => it.kind),
    ['origin', 'ancient', 'ancient', 'ancient', 'kanji'],
    '「姉」のステージ種別が origin -> ancient ×3 -> kanji の5段階であること'
  );
  assert.deepEqual(
    plan.items.map((it) => it.label),
    ['原形', '部品古文字', '金文（姊）', '小篆（姊）', '漢字'],
    '「姉」のステージラベルが 原形 / 部品古文字 / 金文（姊） / 小篆（姊） / 漢字 であること'
  );
  assert.ok(
    plan.items[1].glyph && Array.isArray(plan.items[1].glyph.compositeParts) && plan.items[1].glyph.compositeParts.length === 2,
    'ステージ1の解決済み glyph に compositeParts（2部品）が含まれること'
  );

  // 統一方式へ刷新済みの小3形声文字（湖・暗）は Stage 0 廃止後の 3 段階（古文字2時代＋現代漢字）統一赤青経路で描画されること
  for (const ch of ['湖', '暗']) {
    const otherPlan = engine.buildStagePlan(engine.getV2Entry(ch));
    assert.equal(otherPlan.isPhono, false, `刷新済みの「${ch}」は統一全体経路（isPhono=false）であること`);
    assert.equal(otherPlan.isPhonoColor, true, `刷新済みの「${ch}」は形声赤青色分け（isPhonoColor=true）であること`);
    assert.deepEqual(
      otherPlan.items.map((it) => it.kind),
      ['ancient', 'ancient', 'kanji'],
      `刷新済みの小3「${ch}」のステージ種別が Stage 0 廃止後の統一3段階（ancient×2 -> kanji）であること`
    );
  }
});

test('Scenario: selected.json の「姉」が部品古文字→金文→小篆の3時代で構成され、生成スクリプトで再現できる', () => {
  const selected = JSON.parse(fs.readFileSync(SELECTED_JSON, 'utf8'));
  const aneMeta = selected.find((x) => x.key === '姉');
  assert.ok(aneMeta, 'selected.json に「姉」のエントリがあること');
  assert.ok(Array.isArray(aneMeta.eras) && aneMeta.eras.length === 3, 'selected.json の「姉」に 3 時代の eras があること');
  assert.equal(aneMeta.eras[0].script, 'composite', '時代1に composite 部品古文字が定義されていること');
  assert.ok(Array.isArray(aneMeta.eras[0].parts) && aneMeta.eras[0].parts.length === 2);
  assert.equal(aneMeta.eras[1].file, 'u59c9-bronze.svg', '時代2に金文 u59c9-bronze.svg が指定されていること');
  assert.equal(aneMeta.eras[2].file, 'u59c9-seal.svg', '時代3に小篆 u59c9-seal.svg が指定されていること');

  const tmpOut = path.join(os.tmpdir(), `app17-ane-whole-${Date.now()}.js`);
  try {
    execFileSync(process.execPath, [GEN_SCRIPT, '--out', tmpOut], {
      cwd: ROOT,
      stdio: 'pipe',
    });
    const code = fs.readFileSync(tmpOut, 'utf8');
    const ctx = { window: {} };
    vm.createContext(ctx);
    vm.runInContext(code, ctx);
    const aneGlyph = ctx.window.APP17_V2_ANCIENT_GLYPHS['姉'];
    assert.ok(aneGlyph && Array.isArray(aneGlyph.eras) && aneGlyph.eras.length === 3);
    assert.equal(aneGlyph.eras[0].script, 'composite');
    assert.ok(Array.isArray(aneGlyph.eras[0].parts) && aneGlyph.eras[0].parts.length === 2);
    assert.equal(aneGlyph.eras[1].script, 'bronze');
    assert.equal(aneGlyph.eras[2].script, 'seal');
    assert.doesNotMatch(aneGlyph.eras[1].markup, /#000(?:000)?\b|inkscape:|<metadata/i);
    assert.doesNotMatch(aneGlyph.eras[2].markup, /#000(?:000)?\b|inkscape:|<metadata/i);
  } finally {
    if (fs.existsSync(tmpOut)) fs.unlinkSync(tmpOut);
  }
});
