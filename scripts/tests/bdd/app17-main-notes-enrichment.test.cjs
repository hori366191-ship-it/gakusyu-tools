'use strict';

/**
 * BDD 受け入れテスト: app17 メイン成り立ち文のクエスチョン解説（？ボタン）拡充と配線保証
 *
 * 1. 形声字を含む全収録字で、originNotes[漢字] が定義されていればメイン成り立ち文末尾に
 *    「？」ボタンが表示される仕組み（item.noteKey || item.char）が機能すること。
 * 2. grade2-living.js の「何」のような noteKey 転記漏れが解消され、originNotes に漢字単体キーを持つ
 *    全字がメイン側「？」で参照可能であること。
 * 3. 「理」をはじめ直感的に意味のつながりが分かりにくい小1・小2の厳選46字（＋復活「何」＝計47字）に
 *    分かりやすい構造化 originNotes が整備されていること。
 *
 * Red -> Green 検証用（親エージェント管理・サブエージェント改変禁止）
 */
const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');

const ROOT = path.resolve(__dirname, '../../..');
const APP_DIR = path.join(ROOT, 'site', 'app17');

// コース2（Sランク25字 + Aランク厳選21字 + 配線復活「何」1字 = 計47字）
const COURSE2_TARGET_CHARS = [
  // 小1（5字）
  '空', '花', '校', '町', '村',
  // 小2 grade2.js（1字）
  '海',
  // 小2 grade2-nature.js（7字）
  '秋', '電', '時', '原', '星', '雪', '曜',
  // 小2 grade2-living.js（4字: 新規3 + 既存配線復活「何」）
  '兄', '姉', '妹', '何',
  // 小2 grade2-body.js（7字）
  '形', '体', '考', '答', '記', '計', '読',
  // 小2 grade2-life.js（7字）
  '絵', '京', '広', '細', '紙', '線', '組',
  // 小2 grade2-motion.js（4字）
  '後', '活', '買', '週',
  // 小2 grade2-state.js（12字）
  '歌', '強', '元', '公', '弱', '新', '親', '数', '外', '点', '頭', '理',
];

function loadFreshData() {
  for (const k of Object.keys(require.cache)) {
    if (k.includes(path.join('site', 'app17'))) {
      delete require.cache[k];
    }
  }
  return require(path.join(APP_DIR, 'kanji-data.js'));
}

function getFullNoteText(note) {
  return (note.sections || [])
    .map((s) => [s.heading || '', s.body || '', ...(Array.isArray(s.items) ? s.items : [])].join(' '))
    .join('\n')
    .trim();
}

test('Scenario: 形声字でも originNotes[漢字] があればメイン成り立ち文末尾に？ボタンが表示され、ボタンラベルでメイン用と部品用を区別できる', () => {
  const appJs = fs.readFileSync(path.join(APP_DIR, 'app.js'), 'utf8');

  // 旧制限（形声字だけ item.char フォールバックを除外する実装）が廃止されていること
  assert.doesNotMatch(
    appJs,
    /item\.category\s*!==\s*['"]形声['"]\s*\?\s*item\.char\s*:\s*null/,
    'app.js で形声字のメイン文への item.char フォールバック制限が解除されていること'
  );
  // mainNoteKey が item.noteKey || item.char で解決されること
  assert.match(
    appJs,
    /const\s+mainNoteKey\s*=\s*item\.noteKey\s*\|\|\s*item\.char\s*;/,
    'app.js の mainNoteKey が item.noteKey || item.char で解決されること'
  );
  // ボタンの aria-label または title でメイン補足と部品補足を区別していること
  assert.match(
    appJs,
    /roleType\s*===\s*['"]main['"]/,
    'createNoteButton 等で roleType === "main" と部品側を区別して分かりやすいラベルを付けていること'
  );
});

test('Scenario: grade2-living.js の item() が noteKey を正しく転記し、何・科・麦・番などの既存 noteKey が欠落しない', () => {
  const data = loadFreshData();
  const nani = data.items.find((it) => it.char === '何');
  assert.ok(nani, '「何」が収録されていること');
  assert.equal(nani.noteKey, '何', '形声字「何」の noteKey が "何" として保持されていること');
  assert.ok(data.originNotes['何'], 'originNotes["何"] が存在すること');

  for (const ch of ['科', '麦', '番', '里', '弟', '父', '母', '自']) {
    const it = data.items.find((x) => x.char === ch);
    assert.ok(it, `「${ch}」が収録されていること`);
    assert.equal(it.noteKey, ch, `grade2-living.js の「${ch}」の noteKey が欠落せず保持されていること`);
  }
});

test('Scenario: 理をはじめ直感的に分かりにくい小1・小2の厳選47字すべてに構造化 originNotes が整備されている', () => {
  const data = loadFreshData();
  const itemMap = new Map(data.items.map((it) => [it.char, it]));

  assert.equal(COURSE2_TARGET_CHARS.length, 47, '対象字が重複なく47字であること');

  for (const ch of COURSE2_TARGET_CHARS) {
    const item = itemMap.get(ch);
    assert.ok(item, `対象字「${ch}」が収録されていること`);

    const noteKey = item.noteKey || item.char;
    const note = data.originNotes[noteKey];
    assert.ok(note && typeof note === 'object', `originNotes["${noteKey}"]（「${ch}」のメイン補足）が登録されていること`);
    assert.ok(
      typeof note.title === 'string' && note.title.trim().length >= 5,
      `originNotes["${noteKey}"].title が5文字以上であること`
    );
    assert.ok(
      Array.isArray(note.sections) && note.sections.length >= 2,
      `originNotes["${noteKey}"].sections が2段以上であること`
    );

    const fullText = getFullNoteText(note);
    assert.ok(
      fullText.length >= 45,
      `originNotes["${noteKey}"] の本文が45文字以上であること（現在 ${fullText.length} 文字）`
    );
  }

  // ユーザー指摘の代表例「理」に、玉（王）の筋目・模様から「すじみち・ことわり」への橋渡し説明が含まれること
  const riText = getFullNoteText(data.originNotes['理']);
  assert.match(riText, /玉|宝石|ひすい/, '「理」の補足に玉（宝石）への言及があること');
  assert.match(riText, /すじ|筋|もよう|模様|みが|磨/, '「理」の補足に玉の筋目・模様を磨き整える由来への言及があること');
  assert.match(riText, /ことわり|道理|理科|整理|すじみち|筋道/, '「理」の補足に現代の意味（すじみち・ことわり・理科等）への橋渡しがあること');

  // 一目瞭然な純象形・単純部品（氵・日）には不要な補足を追加しない設計が維持されていること
  for (const plainKey of ['氵', '日']) {
    assert.equal(data.originNotes[plainKey], undefined, `一目瞭然な「${plainKey}」には不要な補足が付かないこと`);
  }
});
