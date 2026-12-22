'use strict';

/**
 * BDD 受け入れテスト: app17 小1漢字 言語学的補足（？アイコン説明）の拡充検証
 *
 * 「九」のように原形の絵と現在の意味・数・字形が一見つながらない漢字・部品に
 * 構造化された originNotes が整備され、ダイアログ上で「？」アイコンが機能することを検証する。
 * Red -> Green 検証用（親エージェント管理・サブエージェント改変禁止）
 */
const test = require('node:test');
const assert = require('node:assert/strict');
const path = require('node:path');

const ROOT = path.resolve(__dirname, '../../..');
const APP_DIR = path.join(ROOT, 'site', 'app17');

// 原形の絵だけでは現在の数・意味・字形との結びつきが分かりにくい小1漢字・部品キー
const REQUIRED_GRADE1_NOTE_KEYS = [
  // 数・単位・位置系（grade1-numbers.js 等）
  '九', '五', '八', '十', '百', '千', '円', '中', '先',
  // 暮らし・学校・色・音符系（grade1-life.js 等）
  '白', '文', '正', '学', '早', '交', '寸', '丁', '字', '音', '赤', '本',
  // 身体・道具系（grade1-living.js 等）
  '足', '力',
];

function loadFreshData() {
  for (const k of Object.keys(require.cache)) {
    if (k.includes(path.join('site', 'app17'))) {
      delete require.cache[k];
    }
  }
  return require(path.join(APP_DIR, 'kanji-data.js'));
}

test('Scenario: 九をはじめ原形の絵と意味・字形の関係が分かりにくい小1漢字・部品に？アイコン補足が整備されている', () => {
  const data = loadFreshData();
  assert.ok(data && data.originNotes, 'KANJI_ORIGIN_DATA.originNotes が存在すること');

  for (const key of REQUIRED_GRADE1_NOTE_KEYS) {
    const note = data.originNotes[key];
    assert.ok(note && typeof note === 'object', `originNotes["${key}"] が登録されていること`);
    assert.ok(
      typeof note.title === 'string' && note.title.trim().length >= 5,
      `originNotes["${key}"].title に分かりやすい見出しがあること`
    );
    assert.ok(
      Array.isArray(note.sections) && note.sections.length >= 2,
      `originNotes["${key}"].sections が2段以上で構成されていること`
    );

    const fullText = note.sections
      .map((s) => [s.heading || '', s.body || '', ...(Array.isArray(s.items) ? s.items : [])].join(' '))
      .join('\n')
      .trim();
    assert.ok(
      fullText.length >= 45,
      `originNotes["${key}"] の解説本文が十分な情報量（45文字以上）を持つこと（現在 ${fullText.length} 文字）`
    );
  }

  // ユーザー明示の「九」に、腕（ひじ）の原形と数字「9」を結ぶ仮借（当て字）・音の由来が含まれること
  const kyuText = data.originNotes['九'].sections
    .map((s) => [s.heading || '', s.body || '', ...(Array.isArray(s.items) ? s.items : [])].join(' '))
    .join('\n');
  assert.match(kyuText, /ひじ|腕|曲が/, '「九」の補足に原形（ひじ・腕・曲がる形）への言及があること');
  assert.match(kyuText, /音|当て字|仮借|きわま/, '「九」の補足になぜ数「9」を表すようになったかの理由が含まれること');

  // 形声字「字」はメイン説明または部品説明で「なぜ屋根＋子で文字の意味になったか」の補足を参照できること
  const jiItem = data.items.find((it) => it.char === '字');
  assert.ok(jiItem, '「字」が収録されていること');
  assert.equal(jiItem.noteKey, '字', '形声字「字」に noteKey: "字" が設定され、メイン説明末尾にも？アイコンが表示されること');

  // 一目瞭然な純象形・指事（氵・日・山・一・二・三）には不要な補足を強制しない設計が維持されていること
  for (const plainKey of ['氵', '日']) {
    assert.equal(data.originNotes[plainKey], undefined, `一目瞭然な「${plainKey}」には不要な補足が付かないこと`);
  }
});
