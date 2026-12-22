/**
 * BDD 受け入れテスト: app17 小1バッチ3（数・単位・位置・時間 20字: grade1-numbers.js）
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
const MORPH = require(path.join(APP_DIR, 'morph.js'));

// 小1 数・単位・位置・時間 20字と小学校標準画数
const EXPECTED_STROKES = {
  一: 1,
  二: 2,
  三: 3,
  四: 5,
  五: 4,
  六: 4,
  七: 2,
  八: 2,
  九: 2,
  十: 2,
  百: 6,
  千: 3,
  円: 4,
  年: 6,
  上: 3,
  下: 3,
  中: 4,
  左: 5,
  右: 5,
  先: 6,
};

const VALID_FILL_ROLES = new Set([
  'main',
  'semantic',
  'phonetic',
  'foliage',
  'mountain',
  'horse',
  'water',
  'sun',
  'gold',
  'earth',
  'sky',
]);

function kanaToGyo(kana) {
  const ch = String(kana || '').charAt(0);
  if ('あいうえおぁぃぅぇぉ'.includes(ch)) return 'あ';
  if ('かきくけこがぎぐげご'.includes(ch)) return 'か';
  if ('さしすせそざじずぜぞ'.includes(ch)) return 'さ';
  if ('たちつてとだぢづでどっ'.includes(ch)) return 'た';
  if ('なにぬねの'.includes(ch)) return 'な';
  if ('はひふへほばびぶべぼぱぴぷぺぽ'.includes(ch)) return 'は';
  if ('まみむめも'.includes(ch)) return 'ま';
  if ('やゆよゃゅょ'.includes(ch)) return 'や';
  if ('らりるれろ'.includes(ch)) return 'ら';
  if ('わゐゑをん'.includes(ch)) return 'わ';
  return null;
}

function meanDist(a, b) {
  let sum = 0;
  for (let i = 0; i < a.length; i++) {
    sum += Math.hypot(a[i][0] - b[i][0], a[i][1] - b[i][1]);
  }
  return sum / a.length;
}

function loadIsolatedNumbersBundle() {
  const sandbox = { window: {} };
  sandbox.globalThis = sandbox.window;
  sandbox.self = sandbox.window;
  vm.createContext(sandbox);

  const preScripts = [
    'data/core.js',
    'data/primitives.js',
    'data/grade1-nature.js',
    'data/grade1-living.js',
  ];
  for (const rel of preScripts) {
    const code = fs.readFileSync(path.join(APP_DIR, rel), 'utf8');
    vm.runInContext(code, sandbox, { filename: rel });
  }
  const beforeData = sandbox.window.KanjiOriginCore.finalize();
  const beforeChars = new Set(beforeData.items.map((it) => it.char));
  const beforeNotes = new Set(Object.keys(beforeData.originNotes));

  const targetCode = fs.readFileSync(path.join(APP_DIR, 'data/grade1-numbers.js'), 'utf8');
  vm.runInContext(targetCode, sandbox, { filename: 'data/grade1-numbers.js' });

  const afterData = sandbox.window.KanjiOriginCore.finalize();
  const addedItems = afterData.items.filter((it) => !beforeChars.has(it.char));
  const addedNoteKeys = Object.keys(afterData.originNotes).filter((k) => !beforeNotes.has(k));

  return {
    core: sandbox.window.KanjiOriginCore,
    data: afterData,
    addedItems,
    addedNoteKeys,
  };
}

test('Scenario: grade1-numbers.js が小1の数・単位・位置・時間20字を正確な画数・読み・3段階造形で収録する', () => {
  const { core, data, addedItems, addedNoteKeys } = loadIsolatedNumbersBundle();
  const expectedChars = Object.keys(EXPECTED_STROKES);
  const actualChars = addedItems.map((it) => it.char);

  assert.equal(addedItems.length, 20, `grade1-numbers.js は20字ちょうど登録すること（現在 ${addedItems.length} 字）`);
  for (const ch of expectedChars) {
    assert.ok(actualChars.includes(ch), `「${ch}」が grade1-numbers.js に収録されていること`);
  }

  for (const item of addedItems) {
    assert.equal(item.grade, 1, `「${item.char}」の grade が 1 であること`);
    assert.ok(EXPECTED_STROKES[item.char], `「${item.char}」がこのバッチの対象漢字であること`);

    const expectedGyo = kanaToGyo(item.sortKana);
    assert.ok(expectedGyo, `「${item.char}」の sortKana (${item.sortKana}) がひらがなで始まること`);
    assert.equal(item.gyo, expectedGyo, `「${item.char}」の gyo (${item.gyo}) が sortKana (${item.sortKana}) の行 (${expectedGyo}) と一致すること`);

    const hasReading = (Array.isArray(item.on) && item.on.length > 0) || (Array.isArray(item.kun) && item.kun.length > 0);
    assert.ok(hasReading, `「${item.char}」に音読みまたは訓読みがあること`);
    assert.ok(['象形', '指事', '会意', '形声'].includes(item.category), `「${item.char}」の category が有効であること`);
    assert.ok(typeof item.memo === 'string' && item.memo.trim().length >= 8, `「${item.char}」の memo が8文字以上あること`);
    assert.ok(Array.isArray(item.memoParts) && item.memoParts.length > 0, `「${item.char}」の memoParts が非空配列であること`);
    assert.equal(
      item.memoParts.map((p) => p.text).join(''),
      item.memo,
      `「${item.char}」の memoParts 連結文字列が memo と一致すること`
    );

    assert.equal(
      item.strokes.length,
      EXPECTED_STROKES[item.char],
      `「${item.char}」の画数が小学校標準画数（${EXPECTED_STROKES[item.char]}画）と一致すること`
    );

    let d21 = 0;
    let d10 = 0;
    let d20 = 0;
    for (const st of item.strokes) {
      assert.ok(['main', 'semantic', 'phonetic'].includes(st.role), `「${item.char}」の stroke role が有効であること`);
      assert.equal(st.s0.length, 28, `「${item.char}」の s0 が28点であること`);
      assert.equal(st.s1.length, 28, `「${item.char}」の s1 が28点であること`);
      assert.equal(st.s2.length, 28, `「${item.char}」の s2 が28点であること`);
      for (const stage of [st.s0, st.s1, st.s2]) {
        for (const [x, y] of stage) {
          assert.ok(Number.isFinite(x) && Number.isFinite(y), `「${item.char}」に NaN 座標がないこと`);
          assert.ok(x >= -15 && x <= 115 && y >= -15 && y <= 115, `「${item.char}」の座標 (${x},${y}) が範囲内であること`);
        }
      }
      for (const p of [0, 0.25, 0.5, 0.75, 1.0]) {
        const interp = MORPH.interpolateStroke(st, p);
        const pathD = MORPH.pointsToSvgPath(interp.points);
        assert.ok(pathD.startsWith('M') && !/NaN|undefined|Infinity/.test(pathD), `「${item.char}」p=${p} の補間パスが有効であること`);
      }
      d21 += meanDist(st.s2, st.s1);
      d10 += meanDist(st.s1, st.s0);
      d20 += meanDist(st.s2, st.s0);
    }
    d21 /= item.strokes.length;
    d10 /= item.strokes.length;
    d20 /= item.strokes.length;
    assert.ok(d21 > 1.2, `「${item.char}」の現代漢字→古文字に実質的な形状変化があること (${d21.toFixed(2)})`);
    assert.ok(d10 > 1.2, `「${item.char}」の古文字→原形に実質的な形状変化があること (${d10.toFixed(2)})`);
    assert.ok(d20 > 4.0, `「${item.char}」の現代漢字→原形に十分な造形変化があること (${d20.toFixed(2)})`);

    if (Array.isArray(item.fills)) {
      for (const f of item.fills) {
        assert.ok(VALID_FILL_ROLES.has(f.role), `「${item.char}」の fill.role (${f.role}) が定義済みCSSパレットに含まれること`);
        assert.ok(typeof f.d === 'string' && f.d.trim().startsWith('M'), `「${item.char}」の fill.d が有効なパスであること`);
      }
    }

    if (item.category === '形声') {
      assert.ok(item.semanticPart && data.componentOrigins[item.semanticPart]?.length >= 8, `形声字「${item.char}」の semanticPart が componentOrigins に登録されていること`);
      assert.ok(item.phoneticPart && data.componentOrigins[item.phoneticPart]?.length >= 8, `形声字「${item.char}」の phoneticPart が componentOrigins に登録されていること`);
      const roles = new Set(item.strokes.map((s) => s.role));
      assert.ok(roles.has('semantic') && roles.has('phonetic'), `形声字「${item.char}」の strokes に semantic / phonetic 両方があること`);
      const memoRoles = new Set(item.memoParts.map((p) => p.role).filter(Boolean));
      assert.ok(memoRoles.has('semantic') && memoRoles.has('phonetic'), `形声字「${item.char}」の memoParts に semantic / phonetic 両色分けがあること`);
    } else {
      assert.equal(item.semanticPart, undefined, `非形声字「${item.char}」は semanticPart を持たないこと`);
      assert.equal(item.phoneticPart, undefined, `非形声字「${item.char}」は phoneticPart を持たないこと`);
    }
  }

  // 後続バッチ・他学年で再利用する数・位置系プリミティブが登録されていること
  for (const key of ['一', '十', '八', '九', '千', '中', '上', '下']) {
    const prim = core.getPrimitive(key);
    assert.ok(prim && Array.isArray(prim.strokes) && prim.strokes.length > 0, `再利用プリミティブ「${key}」が登録されていること`);
  }

  // 四・六・七・年など、なぜこの形なのか疑問が生まれやすい字の補足辞書 originNotes が3件以上追加されていること
  assert.ok(addedNoteKeys.length >= 3, `数・位置バッチで3件以上の補足解説 originNotes が追加されていること（現在: ${addedNoteKeys.join(', ')}）`);
  for (const k of addedNoteKeys) {
    const note = data.originNotes[k];
    assert.ok(typeof note.title === 'string' && note.title.length >= 4, `originNotes["${k}"].title があること`);
    assert.ok(Array.isArray(note.sections) && note.sections.length >= 2, `originNotes["${k}"].sections が2段以上あること`);
  }
});
