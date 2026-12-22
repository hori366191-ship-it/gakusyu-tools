'use strict';

/**
 * BDD 受け入れテスト: app17 第3段階統合 — 小学3年生 教育漢字 全200字 完全網羅検証
 * （小1全80字＋小2全160字＋小3全200字＝合計440字統合検証）
 *
 * Red -> Green 検証用（親エージェント管理・サブエージェント改変禁止）
 */
const test = require('node:test');
const assert = require('node:assert/strict');
const path = require('node:path');
const { KVG_CHARS } = require('./fixtures/grade2-spec-helper.cjs');

const ROOT = path.resolve(__dirname, '../../..');
const APP_DIR = path.join(ROOT, 'site', 'app17');

// 文部科学省 学年別漢字配当表 第3学年（全200字）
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

const GRADE3_FOUR_STAGE_16 = [
  '寒', '島',
  '歯', '美',
  '祭', '族',
  '宿', '豆',
  '写', '筆',
  '乗', '旅',
  '受', '農',
  '昔', '有',
];

test('Scenario: 小学3年生の教育漢字全200字が過不足・重複なく正確な画数とあいうえお順で統合され小1〜小3計440字が揃う', () => {
  assert.equal(GRADE3_ALL_200.length, 200, '配当表定義自体が200字であること');
  assert.equal(new Set(GRADE3_ALL_200).size, 200, '配当表定義に重複がないこと');

  for (const k of Object.keys(require.cache)) {
    if (k.includes(path.join('site', 'app17'))) delete require.cache[k];
  }
  const data = require(path.join(APP_DIR, 'kanji-data.js'));
  const morph = require(path.join(APP_DIR, 'morph.js'));

  const g1Items = data.items.filter((it) => it.grade === 1);
  const g2Items = data.items.filter((it) => it.grade === 2);
  const g3Items = data.items.filter((it) => it.grade === 3);
  assert.equal(g1Items.length, 80, 'grade:1 が80字維持されていること');
  assert.equal(g2Items.length, 160, 'grade:2 が160字維持されていること');

  const g3Chars = g3Items.map((it) => it.char);
  const missing = GRADE3_ALL_200.filter((ch) => !g3Chars.includes(ch));
  const extra = g3Chars.filter((ch) => !GRADE3_ALL_200.includes(ch));

  assert.deepEqual(missing, [], `未収録の小3漢字がないこと（未収録 ${missing.length} 字: ${missing.slice(0, 30).join(', ')}）`);
  assert.deepEqual(extra, [], `小3以外の漢字が grade:3 に混入していないこと（混入: ${extra.join(', ')}）`);
  assert.equal(g3Items.length, 200, 'grade:3 の収録数がちょうど200字（重複なし）であること');
  assert.equal(g1Items.length + g2Items.length + g3Items.length, 440, '小1(80)＋小2(160)＋小3(200)で計440字が揃うこと');
  assert.ok(data.items.length >= 440, '全体の収録字数が440字以上であること');

  for (let i = 0; i < g3Items.length; i++) {
    const it = g3Items[i];
    const ref = KVG_CHARS[it.char];
    assert.ok(ref, `KanjiVG フィクスチャに「${it.char}」が存在すること`);
    assert.equal(
      it.strokes.length,
      ref.strokeCount,
      `「${it.char}」の画数が標準画数 ${ref.strokeCount} 画であること`
    );
    if (i > 0) {
      assert.ok(
        g3Items[i - 1].sortKana.localeCompare(it.sortKana, 'ja') <= 0,
        `小3一覧があいうえお順であること: ${g3Items[i - 1].char}(${g3Items[i - 1].sortKana}) <= ${it.char}(${it.sortKana})`
      );
    }
  }

  for (const ch of GRADE3_FOUR_STAGE_16) {
    const it = g3Items.find((x) => x.char === ch);
    assert.ok(it, `「${ch}」が収録されていること`);
    assert.equal(morph.getStageCount(it), 4, `「${ch}」が4段階モーフィングであること`);
  }

  assert.ok(
    Object.keys(data.componentOrigins).length >= 90,
    `共通部品辞書 componentOrigins が90件以上整備されていること（現在 ${Object.keys(data.componentOrigins).length} 件）`
  );
  assert.ok(
    Object.keys(data.originNotes).length >= 150,
    `言語学的補足 originNotes が150件以上整備されていること（現在 ${Object.keys(data.originNotes).length} 件）`
  );
});
