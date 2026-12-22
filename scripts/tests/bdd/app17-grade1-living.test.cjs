/**
 * BDD 受け入れテスト: app17 小1バッチ2（人・身体・動物 20字: grade1-living.js）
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

// 小1 人・身体・動物 20字と小学校標準画数
const EXPECTED_STROKES = {
  足: 7,
  犬: 4,
  王: 4,
  貝: 7,
  休: 6,
  口: 3,
  子: 3,
  耳: 6,
  手: 4,
  女: 3,
  小: 3,
  人: 2,
  大: 3,
  男: 7,
  入: 2,
  見: 7,
  虫: 6,
  目: 5,
  立: 5,
  力: 2,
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

function loadIsolatedLivingBundle() {
  const sandbox = { window: {} };
  sandbox.globalThis = sandbox.window;
  sandbox.self = sandbox.window;
  vm.createContext(sandbox);

  for (const rel of ['data/core.js', 'data/primitives.js', 'data/grade1-living.js']) {
    const code = fs.readFileSync(path.join(APP_DIR, rel), 'utf8');
    vm.runInContext(code, sandbox, { filename: rel });
  }
  return {
    core: sandbox.window.KanjiOriginCore,
    data: sandbox.window.KanjiOriginCore.finalize(),
  };
}

test('Scenario: grade1-living.js が小1の人・身体・動物20字を正確な画数・読み・3段階造形で収録する', () => {
  const { core, data } = loadIsolatedLivingBundle();
  const expectedChars = Object.keys(EXPECTED_STROKES);
  const actualChars = data.items.map((it) => it.char);

  assert.equal(data.items.length, 20, `grade1-living.js は20字ちょうど登録すること（現在 ${data.items.length} 字）`);
  for (const ch of expectedChars) {
    assert.ok(actualChars.includes(ch), `「${ch}」が grade1-living.js に収録されていること`);
  }

  for (const item of data.items) {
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

  // 後続バッチ・他学年で再利用する人体・生き物系プリミティブが登録されていること
  for (const key of ['人', '口', '目', '耳', '手', '足', '子', '女', '立', '力', '王', '貝', '虫']) {
    const prim = core.getPrimitive(key);
    assert.ok(prim && Array.isArray(prim.strokes) && prim.strokes.length > 0, `再利用プリミティブ「${key}」が登録されていること`);
  }

  // 王（斧の刃）・貝（貨幣の子安貝）など、一見由来が意外な字の補足辞書 originNotes が3件以上追加されていること
  const baseNotes = new Set(['毎', '青']);
  const addedNoteKeys = Object.keys(data.originNotes).filter((k) => !baseNotes.has(k));
  assert.ok(addedNoteKeys.length >= 3, `人・生き物バッチで3件以上の補足解説 originNotes が追加されていること（現在: ${addedNoteKeys.join(', ')}）`);
  for (const k of addedNoteKeys) {
    const note = data.originNotes[k];
    assert.ok(typeof note.title === 'string' && note.title.length >= 4, `originNotes["${k}"].title があること`);
    assert.ok(Array.isArray(note.sections) && note.sections.length >= 2, `originNotes["${k}"].sections が2段以上あること`);
  }
});
