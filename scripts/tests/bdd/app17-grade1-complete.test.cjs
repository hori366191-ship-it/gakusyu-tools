/**
 * BDD 受け入れテスト: app17 第1段階統合 — 小学1年生 教育漢字 全80字 完全網羅検証
 *
 * Red -> Green 検証用（親エージェント管理・サブエージェント改変禁止）
 */
const test = require('node:test');
const assert = require('node:assert/strict');
const path = require('node:path');

const ROOT = path.resolve(__dirname, '../../..');
const APP_DIR = path.join(ROOT, 'site', 'app17');

// 文部科学省 学年別漢字配当表 第1学年（全80字）と小学校標準画数
const GRADE1_ALL_80 = {
  一: 1, 右: 5, 雨: 8, 円: 4, 王: 4, 音: 9, 下: 3, 火: 4, 花: 7, 貝: 7,
  学: 8, 気: 6, 九: 2, 休: 6, 玉: 5, 金: 8, 空: 8, 月: 4, 犬: 4, 見: 7,
  五: 4, 口: 3, 校: 10, 左: 5, 三: 3, 山: 3, 子: 3, 四: 5, 糸: 6, 字: 6,
  耳: 6, 七: 2, 車: 7, 手: 4, 十: 2, 出: 5, 女: 3, 小: 3, 上: 3, 森: 12,
  人: 2, 水: 4, 正: 5, 生: 5, 青: 8, 夕: 3, 石: 5, 赤: 7, 千: 3, 川: 3,
  先: 6, 早: 6, 草: 9, 足: 7, 村: 7, 大: 3, 男: 7, 竹: 6, 中: 4, 虫: 6,
  町: 7, 天: 4, 田: 5, 土: 3, 二: 2, 日: 4, 入: 2, 年: 6, 白: 5, 八: 2,
  百: 6, 文: 4, 木: 4, 本: 5, 名: 6, 目: 5, 立: 5, 力: 2, 林: 8, 六: 4,
};

test('Scenario: 小学1年生の教育漢字全80字が過不足・重複なく正確な画数とあいうえお順で統合されている', () => {
  const expectedList = Object.keys(GRADE1_ALL_80);
  assert.equal(expectedList.length, 80, '配当表定義自体が80字であること');

  // キャッシュをクリアして最新の統合バンドルを読み込む
  for (const k of Object.keys(require.cache)) {
    if (k.includes(path.join('site', 'app17'))) delete require.cache[k];
  }
  const data = require(path.join(APP_DIR, 'kanji-data.js'));

  const g1Items = data.items.filter((it) => it.grade === 1);
  const g1Chars = g1Items.map((it) => it.char);

  const missing = expectedList.filter((ch) => !g1Chars.includes(ch));
  const extra = g1Chars.filter((ch) => !GRADE1_ALL_80[ch]);

  assert.deepEqual(missing, [], `未収録の小1漢字がないこと（未収録: ${missing.join(', ')}）`);
  assert.deepEqual(extra, [], `小1以外の漢字が grade:1 に混入していないこと（混入: ${extra.join(', ')}）`);
  assert.equal(g1Items.length, 80, 'grade:1 の収録数がちょうど80字（重複なし）であること');

  // 学年内の sortKana あいうえお順と全字画数の一致
  for (let i = 0; i < g1Items.length; i++) {
    const it = g1Items[i];
    assert.equal(
      it.strokes.length,
      GRADE1_ALL_80[it.char],
      `「${it.char}」の画数が標準画数 ${GRADE1_ALL_80[it.char]} 画であること`
    );
    if (i > 0) {
      assert.ok(
        g1Items[i - 1].sortKana.localeCompare(it.sortKana, 'ja') <= 0,
        `小1一覧があいうえお順であること: ${g1Items[i - 1].char}(${g1Items[i - 1].sortKana}) <= ${it.char}(${it.sortKana})`
      );
    }
  }

  // 2年の試作3字（海・晴・馬）も損なわれず維持されていること
  const g2Chars = data.items.filter((it) => it.grade === 2).map((it) => it.char);
  for (const ch of ['海', '晴', '馬']) {
    assert.ok(g2Chars.includes(ch), `2年試作字「${ch}」が維持されていること`);
  }

  // 言語学的補足 originNotes が小1全体で充実していること
  assert.ok(
    Object.keys(data.originNotes).length >= 14,
    `言語学的補足 originNotes が充実していること（現在 ${Object.keys(data.originNotes).length} 件）`
  );
});
