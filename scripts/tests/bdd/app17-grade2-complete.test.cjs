'use strict';

/**
 * BDD 受け入れテスト: app17 第2段階統合 — 小学2年生 教育漢字 全160字 完全網羅検証
 * （小1全80字＋小2全160字＝合計240字統合検証）
 *
 * Red -> Green 検証用（親エージェント管理・サブエージェント改変禁止）
 */
const test = require('node:test');
const assert = require('node:assert/strict');
const path = require('node:path');
const { KVG_CHARS } = require('./fixtures/grade2-spec-helper.cjs');

const ROOT = path.resolve(__dirname, '../../..');
const APP_DIR = path.join(ROOT, 'site', 'app17');

// 文部科学省 学年別漢字配当表 第2学年（全160字）
const GRADE2_ALL_160 = [
  '引', '羽', '雲', '園', '遠', '何', '科', '夏', '家', '歌',
  '画', '回', '会', '海', '絵', '外', '角', '楽', '活', '間',
  '丸', '岩', '顔', '汽', '記', '帰', '弓', '牛', '魚', '京',
  '強', '教', '近', '兄', '形', '計', '元', '言', '原', '戸',
  '古', '午', '後', '語', '工', '公', '広', '交', '光', '考',
  '行', '高', '黄', '合', '谷', '国', '黒', '今', '才', '細',
  '作', '算', '止', '市', '矢', '姉', '思', '紙', '寺', '自',
  '時', '室', '社', '弱', '首', '秋', '週', '春', '書', '少',
  '場', '色', '食', '心', '新', '親', '図', '数', '西', '声',
  '星', '晴', '切', '雪', '船', '線', '前', '組', '走', '多',
  '太', '体', '台', '地', '池', '知', '茶', '昼', '長', '鳥',
  '朝', '直', '通', '弟', '店', '点', '電', '刀', '冬', '当',
  '東', '答', '頭', '同', '道', '読', '内', '南', '肉', '馬',
  '売', '買', '麦', '半', '番', '父', '風', '分', '聞', '米',
  '歩', '母', '方', '北', '毎', '妹', '万', '明', '鳴', '毛',
  '門', '夜', '野', '友', '用', '曜', '来', '里', '理', '話',
];

test('Scenario: 小学2年生の教育漢字全160字が過不足・重複なく正確な画数とあいうえお順で統合され小1と合わせ240字が揃う', () => {
  assert.equal(GRADE2_ALL_160.length, 160, '配当表定義自体が160字であること');
  assert.equal(new Set(GRADE2_ALL_160).size, 160, '配当表定義に重複がないこと');

  for (const k of Object.keys(require.cache)) {
    if (k.includes(path.join('site', 'app17'))) delete require.cache[k];
  }
  const data = require(path.join(APP_DIR, 'kanji-data.js'));
  const morph = require(path.join(APP_DIR, 'morph.js'));

  const g1Items = data.items.filter((it) => it.grade === 1);
  const g2Items = data.items.filter((it) => it.grade === 2);
  assert.equal(g1Items.length, 80, 'grade:1 が80字維持されていること');

  const g2Chars = g2Items.map((it) => it.char);
  const missing = GRADE2_ALL_160.filter((ch) => !g2Chars.includes(ch));
  const extra = g2Chars.filter((ch) => !GRADE2_ALL_160.includes(ch));

  assert.deepEqual(missing, [], `未収録の小2漢字がないこと（未収録 ${missing.length} 字: ${missing.slice(0, 30).join(', ')}）`);
  assert.deepEqual(extra, [], `小2以外の漢字が grade:2 に混入していないこと（混入: ${extra.join(', ')}）`);
  assert.equal(g2Items.length, 160, 'grade:2 の収録数がちょうど160字（重複なし）であること');
  assert.equal(g1Items.length + g2Items.length, 240, '小1(80字)＋小2(160字)で計240字が欠損なく維持されていること');
  assert.ok(data.items.length >= 240, '全体の収録字数が240字以上であること');

  for (let i = 0; i < g2Items.length; i++) {
    const it = g2Items[i];
    const ref = KVG_CHARS[it.char];
    assert.ok(ref, `KanjiVG フィクスチャに「${it.char}」が存在すること`);
    assert.equal(
      it.strokes.length,
      ref.strokeCount,
      `「${it.char}」の画数が標準画数 ${ref.strokeCount} 画であること`
    );
    if (i > 0) {
      assert.ok(
        g2Items[i - 1].sortKana.localeCompare(it.sortKana, 'ja') <= 0,
        `小2一覧があいうえお順であること: ${g2Items[i - 1].char}(${g2Items[i - 1].sortKana}) <= ${it.char}(${it.sortKana})`
      );
    }
  }

  // 小2の必須4段階モーフィング漢字6字の確認
  for (const ch of ['春', '魚', '心', '家', '走', '楽']) {
    const it = g2Items.find((x) => x.char === ch);
    assert.ok(it, `「${ch}」が収録されていること`);
    assert.equal(morph.getStageCount(it), 4, `「${ch}」が4段階モーフィングであること`);
  }

  // 共通部品辞書・補足解説辞書が第2段階を経て大きく拡充されていること
  assert.ok(
    Object.keys(data.componentOrigins).length >= 55,
    `共通部品辞書 componentOrigins が55件以上整備されていること（現在 ${Object.keys(data.componentOrigins).length} 件）`
  );
  assert.ok(
    Object.keys(data.originNotes).length >= 60,
    `言語学的補足 originNotes が60件以上整備されていること（現在 ${Object.keys(data.originNotes).length} 件）`
  );
});
