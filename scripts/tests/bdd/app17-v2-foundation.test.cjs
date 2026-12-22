'use strict';

/**
 * BDD 受け入れテスト: app17 v2 全面展開基盤（単体漢字パーツ再利用・eraIndex・古文字取得基盤）
 *
 * Red -> Green 検証用（親エージェント管理・サブエージェント改変禁止）
 */
const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const vm = require('node:vm');

const ROOT = path.resolve(__dirname, '../../..');
const APP_DIR = path.join(ROOT, 'site', 'app17');
const FETCH_SCRIPT = path.join(ROOT, 'scripts', 'app17', 'fetch-ancient-svgs.cjs');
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

test('Scenario: engine.resolvePartMarkup が共通部首だけでなく単体漢字イラストもパーツとして再利用できる', () => {
  const win = loadV2InVm();
  const engine = win.APP17V2Engine;

  assert.equal(typeof engine.resolvePartMarkup, 'function', 'APP17V2Engine.resolvePartMarkup が公開されていること');

  // 既存の共通パーツ（APP17_V2_RADICALS）を引けること
  const onna = engine.resolvePartMarkup('女');
  assert.ok(typeof onna === 'string' && onna.length > 50, 'APP17_V2_RADICALS の「女」を解決できること');

  // 単体漢字の illustrationSvg（例: 魚・雨）も共通パーツとして自動再利用できること
  const uo = engine.resolvePartMarkup('魚');
  assert.ok(typeof uo === 'string' && uo.length > 50, '単体漢字「魚」の illustrationSvg をパーツとして解決できること');

  // 単体漢字を illustrationParts に指定した仮想合体字も hasWholeIllustration === true となること
  const synthetic = {
    char: '龤',
    mode: 'ideograph',
    illustrationParts: [
      { part: '魚', box: { x: 10, y: 20, w: 90, h: 160 } },
      { part: '雨', box: { x: 100, y: 20, w: 90, h: 160 } },
    ],
  };
  assert.equal(engine.hasWholeIllustration(synthetic), true, '単体漢字参照の illustrationParts も全体イラストありと判定されること');

  // 存在しないパーツは null / 空文字になり、hasWholeIllustration は false
  assert.ok(!engine.resolvePartMarkup('存在しない部品テスト'));
  assert.equal(
    engine.hasWholeIllustration({
      char: 'X',
      mode: 'ideograph',
      illustrationParts: [{ part: '存在しない部品テスト', box: { x: 0, y: 0, w: 100, h: 100 } }],
    }),
    false
  );
});

test('Scenario: composite 部品古文字で eraIndex 指定による特定時代の参照ができる', () => {
  const win = loadV2InVm();
  const engine = win.APP17V2Engine;

  assert.equal(typeof engine.resolveGlyphPartSource, 'function', 'APP17V2Engine.resolveGlyphPartSource が公開されていること');

  // 魚は top-level が bronze、eras[0] が oracle、eras[1] が seal
  const topGlyph = engine.resolveGlyphPartSource({ glyphRef: '魚' });
  const era0Glyph = engine.resolveGlyphPartSource({ glyphRef: '魚', eraIndex: 0 });
  const era1Glyph = engine.resolveGlyphPartSource({ glyphRef: '魚', eraIndex: 1 });
  assert.ok(topGlyph && topGlyph.script === 'bronze', 'eraIndex 省略時は top-level の字形を返すこと');
  assert.ok(era0Glyph && era0Glyph.script === 'oracle', 'eraIndex: 0 で甲骨文の字形を返すこと');
  assert.ok(era1Glyph && era1Glyph.script === 'seal', 'eraIndex: 1 で小篆の字形を返すこと');
});

test('Scenario: Wikimedia Commons 一次資料取得スクリプト fetch-ancient-svgs.cjs が存在し、本字辞書とPD判定を提供する', () => {
  assert.ok(fs.existsSync(FETCH_SCRIPT), 'scripts/app17/fetch-ancient-svgs.cjs が存在すること');
  const mod = require(FETCH_SCRIPT);
  assert.equal(typeof mod.isPublicDomainLicense, 'function', 'isPublicDomainLicense を公開していること');
  assert.equal(typeof mod.getQueryForms, 'function', 'getQueryForms を公開していること');
  assert.equal(typeof mod.extractTargetChars, 'function', 'extractTargetChars を公開していること');

  // Public domain / CC0 のみ許可、CC BY-SA 等は除外
  assert.equal(mod.isPublicDomainLicense('Public domain'), true);
  assert.equal(mod.isPublicDomainLicense('PD-old-100'), true);
  assert.equal(mod.isPublicDomainLicense('CC0'), true);
  assert.equal(mod.isPublicDomainLicense('CC BY-SA 4.0'), false);
  assert.equal(mod.isPublicDomainLicense(''), false);

  // 新字体 -> 旧字体・本字の候補解決（例: 姉->姊, 学->學, 気->氣, 国->國, 鉄->鐵, 歯->齒）
  assert.ok(mod.getQueryForms('姉').includes('姊'), '「姉」の候補に「姊」が含まれること');
  assert.ok(mod.getQueryForms('学').includes('學'), '「学」の候補に「學」が含まれること');
  assert.ok(mod.getQueryForms('気').includes('氣'), '「気」の候補に「氣」が含まれること');
  assert.ok(mod.getQueryForms('国').includes('國'), '「国」の候補に「國」が含まれること');
  assert.ok(mod.getQueryForms('鉄').includes('鐵'), '「鉄」の候補に「鐵」が含まれること');
  assert.ok(mod.getQueryForms('歯').includes('齒'), '「歯」の候補に「齒」が含まれること');

  // 440字抽出が全学年を網羅すること
  const targets = mod.extractTargetChars();
  assert.ok(targets.grade1.length === 80, '小1が80字抽出されること');
  assert.ok(targets.grade2.length === 160, '小2が160字抽出されること');
  assert.ok(targets.grade3.length === 200, '小3が200字抽出されること');
  assert.ok(targets.allKanji.length === 440, '全440字が抽出されること');
});

test('Scenario: generate-ancient-glyphs.cjs が SVG 座標軽量化とモジュール export を備える', () => {
  assert.ok(fs.existsSync(GEN_SCRIPT), 'scripts/app17/generate-ancient-glyphs.cjs が存在すること');
  const mod = require(GEN_SCRIPT);
  assert.equal(typeof mod.normalize, 'function', 'normalize 関数を公開していること');
  const sample = '<svg viewBox="0 0 300 300"><path fill="#000000" d="M 12.345678,98.765432 L 100.0000,200.5000 Z"/></svg>';
  const res = mod.normalize(sample);
  assert.equal(res.viewBox, '0 0 300 300');
  assert.doesNotMatch(res.markup, /#000000/, '固定黒色が currentColor 化されること');
  assert.doesNotMatch(res.markup, /\d\.\d{4,}/, '4桁以上の過剰な小数が丸められていること');
});
