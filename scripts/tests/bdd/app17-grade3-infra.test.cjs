'use strict';

/**
 * BDD 受け入れテスト: app17 第3段階インフラ — 小学3年生 KanjiVG 登録と ?inspect=g1..g6 汎用対応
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
const { KVG_CHARS } = require('./fixtures/grade2-spec-helper.cjs');

const GRADE3_ALL_200 = [
  '悪', '安', '暗', '医', '委', '意', '育', '員', '院', '飲',
  '運', '泳', '駅', '央', '横', '屋', '温', '化', '荷', '界',
  '開', '階', '寒', '感', '漢', '館', '岸', '起', '期', '客',
  '究', '急', '級', '宮', '球', '去', '橋', '業', '曲', '局',
  '銀', '区', '苦', '具', '君', '係', '軽', '血', '決', '研',
  '県', '庫', '湖', '向', '幸', '港', '号', '根', '祭', '皿',
  '仕', '死', '使', '始', '指', '歯', '詩', '次', '事', '持',
  '式', '実', '写', '者', '主', '守', '取', '酒', '受', '州',
  '拾', '終', '習', '集', '住', '重', '宿', '所', '暑', '助',
  '昭', '消', '商', '章', '勝', '乗', '植', '申', '身', '神',
  '真', '深', '進', '世', '整', '昔', '全', '相', '送', '想',
  '息', '速', '族', '他', '打', '対', '待', '代', '第', '題',
  '炭', '短', '談', '着', '注', '柱', '丁', '帳', '調', '追',
  '定', '庭', '笛', '鉄', '転', '都', '度', '投', '豆', '島',
  '湯', '登', '等', '動', '童', '農', '波', '配', '倍', '箱',
  '畑', '発', '反', '坂', '板', '皮', '悲', '美', '鼻', '筆',
  '氷', '表', '秒', '病', '品', '負', '部', '服', '福', '物',
  '平', '返', '勉', '放', '味', '命', '面', '問', '役', '薬',
  '由', '油', '有', '遊', '予', '羊', '洋', '葉', '陽', '様',
  '落', '流', '旅', '両', '緑', '礼', '列', '練', '路', '和',
];

test('Scenario: data/kvg-grade3.js が小3全200字のKanjiVGパスを登録し index.html と kanji-data.js から読み込まれる', () => {
  const kvgPath = path.join(APP_DIR, 'data', 'kvg-grade3.js');
  assert.ok(fs.existsSync(kvgPath), 'site/app17/data/kvg-grade3.js が存在すること');

  const html = fs.readFileSync(path.join(APP_DIR, 'index.html'), 'utf8');
  const loader = fs.readFileSync(path.join(APP_DIR, 'kanji-data.js'), 'utf8');
  assert.match(html, /data\/kvg-grade3\.js/, 'index.html が data/kvg-grade3.js を読み込むこと');
  assert.match(loader, /data\/kvg-grade3\.js/, 'kanji-data.js が data/kvg-grade3.js を読み込むこと');

  const sandbox = { window: {} };
  sandbox.globalThis = sandbox.window;
  sandbox.self = sandbox.window;
  vm.createContext(sandbox);
  for (const rel of ['data/core.js', 'data/primitives.js', 'data/kvg-grade3.js']) {
    vm.runInContext(fs.readFileSync(path.join(APP_DIR, rel), 'utf8'), sandbox, { filename: rel });
  }

  const Core = sandbox.window.KanjiOriginCore;
  assert.equal(GRADE3_ALL_200.length, 200);
  for (const ch of GRADE3_ALL_200) {
    const ref = KVG_CHARS[ch];
    assert.ok(ref, `フィクスチャに「${ch}」があること`);
    const dummyStrokes = Array.from({ length: ref.strokeCount }, () => ({
      role: 'main',
      s0: ref.strokes28[0],
      s1: ref.strokes28[0],
      s2: ref.strokes28[0],
    }));
    const converted = Core.withKvgModern({ char: ch, strokes: dummyStrokes }, ch);
    assert.equal(
      converted.strokes.length,
      ref.strokeCount,
      `Core.withKvgModern が小3「${ch}」(${ref.strokeCount}画) を変換できること`
    );
  }
});

test('Scenario: app.js の ?inspect モードが g3 / grade3（g1〜g6汎用）に対応する', () => {
  const appJs = fs.readFileSync(path.join(APP_DIR, 'app.js'), 'utf8');
  const supportsRegex = /\^g\(?\[1-6\]\)?\$|\^\(g\|grade\)\(\[1-6\]\)\$|\^g(?:rade)?\(\[1-6\]\)\$/i.test(appJs);
  const supportsG3Explicit = /['"]g3['"]/.test(appJs) && /['"]grade3['"]/.test(appJs);
  assert.ok(
    supportsRegex || supportsG3Explicit,
    'app.js の resolveInspectItems が g3 / grade3（または g1〜g6 正規表現）に対応していること'
  );
});
