'use strict';

/**
 * BDD 共通検証ハーネス: app17 第2段階（小学2年生 教育漢字 6分割バッチ検証用）
 *
 * 各バッチファイルを VM 隔離実行し、以下を一括検証する:
 * 1. 指定字数の過不足・重複ゼロ、`grade: 2`、小学校標準画数（KanjiVG画数）一致
 * 2. 読み（音または訓）・`sortKana`・`gyo`・`memo`・`memoParts` の整合性
 * 3. 形声文字の `semanticPart` / `phoneticPart`・`componentOrigins`（8文字以上）・ストローク＆文言の色分けロール
 * 4. 可変段階（3段階または4段階）の28点座標有効性・段階間の実質的モーフィング変化量
 * 5. バッチごとの必須4段階モーフィング漢字（`stageLabels` 長さ4・各段階間距離 > 1.2）
 * 6. 最終段階（p=1.0）の現代日本標準漢字（KanjiVG基準: chamfer<=2.5, fwd<=3.0, 角度差<=15°）完全一致
 * 7. 全段階遷移におけるストローク始終点反転（モーフィング途中の裏返り）0件
 * 8. バッチごとの必須 `originNotes`（？アイコン言語学的補足）登録
 */
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const vm = require('node:vm');

const ROOT = path.resolve(__dirname, '../../../..');
const APP_DIR = path.join(ROOT, 'site', 'app17');
const KVG_FIXTURE_PATH = path.join(__dirname, 'app17-kanjivg-ref.json');
const MORPH = require(path.join(APP_DIR, 'morph.js'));
const KVG_CHARS = JSON.parse(fs.readFileSync(KVG_FIXTURE_PATH, 'utf8')).chars;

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

function meanDist(ptsA, ptsB) {
  assert.equal(ptsA.length, ptsB.length, '点列数が一致すること');
  let sum = 0;
  for (let i = 0; i < ptsA.length; i++) {
    sum += Math.hypot(ptsA[i][0] - ptsB[i][0], ptsA[i][1] - ptsB[i][1]);
  }
  return sum / ptsA.length;
}

function reverseMeanDist(ptsA, ptsB) {
  const n = ptsA.length;
  let sum = 0;
  for (let i = 0; i < n; i++) {
    sum += Math.hypot(ptsA[i][0] - ptsB[n - 1 - i][0], ptsA[i][1] - ptsB[n - 1 - i][1]);
  }
  return sum / n;
}

function pointToCurveMean(ptsA, ptsB) {
  let sum = 0;
  for (let i = 0; i < ptsA.length; i++) {
    let best = Infinity;
    for (let j = 0; j < ptsB.length; j++) {
      const d = Math.hypot(ptsA[i][0] - ptsB[j][0], ptsA[i][1] - ptsB[j][1]);
      if (d < best) best = d;
    }
    sum += best;
  }
  return sum / ptsA.length;
}

function bidirectionalChamfer(ptsA, ptsB) {
  return Math.max(pointToCurveMean(ptsA, ptsB), pointToCurveMean(ptsB, ptsA));
}

function getStagesOfStroke(st) {
  if (Array.isArray(st.stages) && st.stages.length >= 3) {
    return st.stages;
  }
  return [st.s0, st.s1, st.s2];
}

/**
 * 文字全体の2つの段階 (idxA -> idxB) 間で、最小二乗アフィン変換
 * (平行移動・一様/非一様スケール・回転・せん断) を除去した後の平均形状残差を算出する。
 * 現代字形 (KanjiVG) を単純に縮小・拡大・引き伸ばしただけの偽モーフィングでは ~0 になる。
 */
function stagePairAffineResidual(item, idxA, idxB) {
  const pts0 = [];
  const pts1 = [];
  for (const st of item.strokes) {
    const stages = getStagesOfStroke(st);
    const a = stages[idxA];
    const b = stages[idxB < 0 ? stages.length - 1 : idxB];
    for (let i = 0; i < a.length; i++) {
      pts0.push(a[i]);
      pts1.push(b[i]);
    }
  }
  const n = pts0.length;
  if (n === 0) return 0;
  let cx0 = 0;
  let cy0 = 0;
  let cx1 = 0;
  let cy1 = 0;
  for (let i = 0; i < n; i++) {
    cx0 += pts0[i][0];
    cy0 += pts0[i][1];
    cx1 += pts1[i][0];
    cy1 += pts1[i][1];
  }
  cx0 /= n;
  cy0 /= n;
  cx1 /= n;
  cy1 /= n;

  let sxx = 0;
  let sxy = 0;
  let syy = 0;
  let sxX = 0;
  let syX = 0;
  let sxY = 0;
  let syY = 0;
  for (let i = 0; i < n; i++) {
    const u = pts0[i][0] - cx0;
    const v = pts0[i][1] - cy0;
    const X = pts1[i][0] - cx1;
    const Y = pts1[i][1] - cy1;
    sxx += u * u;
    sxy += u * v;
    syy += v * v;
    sxX += u * X;
    syX += v * X;
    sxY += u * Y;
    syY += v * Y;
  }
  const det = sxx * syy - sxy * sxy;
  let a = 1;
  let b = 0;
  let c = 0;
  let d = 1;
  if (Math.abs(det) > 1e-6) {
    a = (syy * sxX - sxy * syX) / det;
    b = (-sxy * sxX + sxx * syX) / det;
    c = (syy * sxY - sxy * syY) / det;
    d = (-sxy * sxY + sxx * syY) / det;
  }
  let sum = 0;
  for (let i = 0; i < n; i++) {
    const u = pts0[i][0] - cx0;
    const v = pts0[i][1] - cy0;
    const px = a * u + b * v + cx1;
    const py = c * u + d * v + cy1;
    sum += Math.hypot(px - pts1[i][0], py - pts1[i][1]);
  }
  return sum / n;
}

function loadIsolatedGradeBatch(batchScriptRel, grade = 2) {
  const sandbox = { window: {} };
  sandbox.globalThis = sandbox.window;
  sandbox.self = sandbox.window;
  vm.createContext(sandbox);

  const preScripts = [
    'data/core.js',
    'data/primitives.js',
    'data/grade1-nature.js',
    'data/grade1-living.js',
    'data/grade1-numbers.js',
    'data/grade1-life.js',
    'data/grade2.js',
  ];
  if (grade >= 3) {
    preScripts.push(
      'data/grade2-nature.js',
      'data/grade2-living.js',
      'data/grade2-body.js',
      'data/grade2-life.js',
      'data/grade2-motion.js',
      'data/grade2-state.js',
      'data/kvg-grade3.js'
    );
  }
  for (const rel of preScripts) {
    const code = fs.readFileSync(path.join(APP_DIR, rel), 'utf8');
    vm.runInContext(code, sandbox, { filename: rel });
  }
  const beforeData = sandbox.window.KanjiOriginCore.finalize();
  const beforeChars = new Set(beforeData.items.map((it) => it.char));

  const targetPath = path.join(APP_DIR, batchScriptRel);
  assert.ok(fs.existsSync(targetPath), `バッチファイル site/app17/${batchScriptRel} が存在すること`);
  const targetCode = fs.readFileSync(targetPath, 'utf8');
  vm.runInContext(targetCode, sandbox, { filename: batchScriptRel });

  const afterData = sandbox.window.KanjiOriginCore.finalize();
  const addedItems = afterData.items.filter((it) => !beforeChars.has(it.char));

  return {
    core: sandbox.window.KanjiOriginCore,
    data: afterData,
    addedItems,
  };
}

function verifyGradeBatch(opts) {
  const {
    grade = 2,
    batchScriptRel,
    expectedChars,
    requiredFourStageChars = [],
    requiredNoteKeys = [],
    requireFills = grade >= 3,
  } = opts;

  const { data, addedItems } = loadIsolatedGradeBatch(batchScriptRel, grade);
  const actualChars = addedItems.map((it) => it.char);

  const missing = expectedChars.filter((ch) => !actualChars.includes(ch));
  const extra = actualChars.filter((ch) => !expectedChars.includes(ch));

  assert.deepEqual(missing, [], `${batchScriptRel}: 未収録の対象漢字がないこと（未収録: ${missing.join(', ')}）`);
  assert.deepEqual(extra, [], `${batchScriptRel}: 担当外の漢字が混入していないこと（混入: ${extra.join(', ')}）`);
  assert.equal(
    addedItems.length,
    expectedChars.length,
    `${batchScriptRel} は ${expectedChars.length} 字ちょうど登録すること（現在 ${addedItems.length} 字）`
  );

  const targetPath = path.join(APP_DIR, batchScriptRel);
  const batchSource = fs.readFileSync(targetPath, 'utf8');
  // 現代字形 (KanjiVG) 全体を一括拡大縮小・放射膨張・正弦波ワープして原形を偽造する機械的ハックを禁止
  assert.ok(
    !/\b(expandStage|scalePathD|scalePt|s0ScaleOf)\b/.test(batchSource) && !/Math\.(sin|cos)\s*\(/.test(batchSource),
    `${batchScriptRel}: 現代字形を一括スケール・放射膨張・三角関数ワープして原形を自動生成する機械的ハックは禁止です（独自原形パスまたは Core.instantiatePrimitive で造形してください）`
  );

  const kvgFailures = [];
  const inversions = [];
  const shapeFailures = [];
  let batchAffineSum = 0;

  for (const item of addedItems) {
    const refEntry = KVG_CHARS[item.char];
    assert.ok(refEntry, `KanjiVG フィクスチャに「${item.char}」が存在すること`);

    assert.equal(item.grade, grade, `「${item.char}」の grade が ${grade} であること`);
    const expectedGyo = kanaToGyo(item.sortKana);
    assert.ok(expectedGyo, `「${item.char}」の sortKana (${item.sortKana}) がひらがなで始まること`);
    assert.equal(
      item.gyo,
      expectedGyo,
      `「${item.char}」の gyo (${item.gyo}) が sortKana (${item.sortKana}) の行 (${expectedGyo}) と一致すること`
    );

    const hasReading =
      (Array.isArray(item.on) && item.on.length > 0) ||
      (Array.isArray(item.kun) && item.kun.length > 0);
    assert.ok(hasReading, `「${item.char}」に音読みまたは訓読みがあること`);
    assert.ok(['象形', '指事', '会意', '形声'].includes(item.category), `「${item.char}」の category が有効であること`);
    assert.ok(typeof item.memo === 'string' && item.memo.trim().length >= 8, `「${item.char}」の memo が8文字以上あること`);
    assert.ok(Array.isArray(item.memoParts) && item.memoParts.length > 0, `「${item.char}」の memoParts が非空配列であること`);
    assert.equal(
      item.memoParts.map((p) => p.text).join(''),
      item.memo,
      `「${item.char}」の memoParts 連結文字列が memo と完全一致すること`
    );

    assert.equal(
      item.strokes.length,
      refEntry.strokeCount,
      `「${item.char}」の画数が小学校標準画数（${refEntry.strokeCount}画）と一致すること`
    );

    const stageCount = MORPH.getStageCount(item);
    assert.ok(stageCount === 3 || stageCount === 4, `「${item.char}」の段階数が3または4であること`);

    // 各隣接段階間の変化量集計
    const stageDiffSums = new Array(stageCount - 1).fill(0);
    let totalEndToEnd = 0;

    for (let i = 0; i < item.strokes.length; i++) {
      const st = item.strokes[i];
      assert.ok(['main', 'semantic', 'phonetic'].includes(st.role), `「${item.char}」第${i + 1}画の role が有効であること`);

      const stages = getStagesOfStroke(st);
      assert.equal(stages.length, stageCount, `「${item.char}」第${i + 1}画の段階数が ${stageCount} であること`);

      for (let s = 0; s < stages.length; s++) {
        assert.equal(stages[s].length, 28, `「${item.char}」第${i + 1}画 stage[${s}] が28点であること`);
        for (const [x, y] of stages[s]) {
          assert.ok(Number.isFinite(x) && Number.isFinite(y), `「${item.char}」に NaN/Infinity 座標がないこと`);
          assert.ok(x >= -15 && x <= 115 && y >= -15 && y <= 115, `「${item.char}」の座標 (${x},${y}) が範囲内であること`);
        }
      }

      for (const p of [0, 0.25, 1 / 3, 0.5, 2 / 3, 0.75, 1.0]) {
        const interp = MORPH.interpolateStroke(st, p);
        const pathD = MORPH.pointsToSvgPath(interp.points);
        assert.ok(pathD.startsWith('M') && !/NaN|undefined|Infinity/.test(pathD), `「${item.char}」p=${p} の補間パスが有効であること`);
      }

      for (let s = 0; s < stages.length - 1; s++) {
        stageDiffSums[s] += meanDist(stages[s], stages[s + 1]);

        // 裏返り（始終点反転）チェック
        const a = stages[s];
        const b = stages[s + 1];
        const spanA = Math.hypot(a[27][0] - a[0][0], a[27][1] - a[0][1]);
        const spanB = Math.hypot(b[27][0] - b[0][0], b[27][1] - b[0][1]);
        if (spanA >= 8.0 && spanB >= 8.0) {
          const fwd = meanDist(a, b);
          const rev = reverseMeanDist(a, b);
          if (rev < fwd * 0.72 && fwd - rev > 4.0) {
            inversions.push(
              `「${item.char}」第${i + 1}画 stage[${s}→${s + 1}]: 始終点反転 (fwd=${fwd.toFixed(1)}, rev=${rev.toFixed(1)})`
            );
          }
        }
      }
      totalEndToEnd += meanDist(stages[0], stages[stages.length - 1]);

      // 最終段階 (p=1.0) の KanjiVG 忠実度チェック
      const actualFinal = MORPH.interpolateStroke(st, 1.0).points;
      const targetFinal = refEntry.strokes28[i];
      const chamfer = bidirectionalChamfer(actualFinal, targetFinal);
      const fwdKvg = meanDist(actualFinal, targetFinal);
      const isFolded = Math.hypot(actualFinal[0][0] - actualFinal[27][0], actualFinal[0][1] - actualFinal[27][1]) < 3.0;

      if (chamfer > 2.5) {
        kvgFailures.push(`「${item.char}」第${i + 1}画: 現代字形乖離 (chamfer=${chamfer.toFixed(2)} > 2.5)`);
      } else if (!isFolded && fwdKvg > 3.0) {
        kvgFailures.push(`「${item.char}」第${i + 1}画: 筆順・座標乖離 (fwd=${fwdKvg.toFixed(2)} > 3.0)`);
      } else if (!isFolded) {
        const dxA = actualFinal[27][0] - actualFinal[0][0];
        const dyA = actualFinal[27][1] - actualFinal[0][1];
        const dxB = targetFinal[27][0] - targetFinal[0][0];
        const dyB = targetFinal[27][1] - targetFinal[0][1];
        const lenA = Math.hypot(dxA, dyA);
        const lenB = Math.hypot(dxB, dyB);
        if (lenA > 6.0 && lenB > 6.0) {
          const cos = (dxA * dxB + dyA * dyB) / (lenA * lenB);
          const deg = (Math.acos(Math.max(-1, Math.min(1, cos))) * 180) / Math.PI;
          if (deg > 15) {
            kvgFailures.push(`「${item.char}」第${i + 1}画: 向き不一致 (角度差=${deg.toFixed(1)}° > 15°)`);
          }
        }
      }
    }

    for (let s = 0; s < stageDiffSums.length; s++) {
      const avg = stageDiffSums[s] / item.strokes.length;
      assert.ok(
        avg > 1.2,
        `「${item.char}」stage[${s}→${s + 1}] に実質的な形状変化があること (${avg.toFixed(2)} > 1.2)`
      );
    }
    assert.ok(
      totalEndToEnd / item.strokes.length > 4.0,
      `「${item.char}」原形→現代漢字に十分な造形変化があること (${(totalEndToEnd / item.strokes.length).toFixed(2)} > 4.0)`
    );

    // 平行移動・一様/非一様スケール・回転・せん断を除いた真の原形イラスト形状偏差
    const affine0Final = stagePairAffineResidual(item, 0, -1);
    const affine01 = stagePairAffineResidual(item, 0, 1);
    batchAffineSum += affine0Final;
    if (affine0Final < 4.5) {
      shapeFailures.push(
        `「${item.char}」原形(p=0)が現代字形の単純スケール・微変形に近すぎます (affineResidual=${affine0Final.toFixed(2)} < 4.5) — 原形単体で絵・古文字象形に見える造形にしてください`
      );
    } else if (affine01 < 1.4) {
      shapeFailures.push(
        `「${item.char}」原形(stage0)と古文字(stage1)がほぼ相似形です (stage0→1 affineResidual=${affine01.toFixed(2)} < 1.4) — 原形と古文字で異なる造形段階を描いてください`
      );
    }

    if (requireFills) {
      assert.ok(
        Array.isArray(item.fills) && item.fills.length >= 1,
        `「${item.char}」は1つ以上の有効な原形シルエット fills を持つこと`
      );
    }
    if (Array.isArray(item.fills)) {
      for (const f of item.fills) {
        assert.ok(VALID_FILL_ROLES.has(f.role), `「${item.char}」の fill.role (${f.role}) が有効パレットに含まれること`);
        assert.ok(typeof f.d === 'string' && f.d.trim().startsWith('M'), `「${item.char}」の fill.d が有効なパスであること`);
      }
    }

    if (item.category === '形声') {
      assert.ok(
        item.semanticPart && data.componentOrigins[item.semanticPart]?.trim().length >= 8,
        `形声字「${item.char}」の semanticPart (${item.semanticPart}) が componentOrigins に8文字以上で登録されていること`
      );
      assert.ok(
        item.phoneticPart && data.componentOrigins[item.phoneticPart]?.trim().length >= 8,
        `形声字「${item.char}」の phoneticPart (${item.phoneticPart}) が componentOrigins に8文字以上で登録されていること`
      );
      const roles = new Set(item.strokes.map((s) => s.role));
      assert.ok(roles.has('semantic') && roles.has('phonetic'), `形声字「${item.char}」の strokes に semantic / phonetic 両方があること`);
      const memoRoles = new Set(item.memoParts.map((p) => p.role).filter(Boolean));
      assert.ok(memoRoles.has('semantic') && memoRoles.has('phonetic'), `形声字「${item.char}」の memoParts に semantic / phonetic 両色分けがあること`);
    } else {
      assert.equal(item.semanticPart, undefined, `非形声字「${item.char}」は semanticPart を持たないこと`);
      assert.equal(item.phoneticPart, undefined, `非形声字「${item.char}」は phoneticPart を持たないこと`);
    }
  }

  assert.deepEqual(
    kvgFailures,
    [],
    `${batchScriptRel}: 現代日本字形（KanjiVG基準）との不一致があります:\n` + kvgFailures.slice(0, 30).join('\n')
  );
  assert.deepEqual(
    inversions,
    [],
    `${batchScriptRel}: モーフィング途中のストローク裏返りがあります:\n` + inversions.slice(0, 30).join('\n')
  );
  assert.deepEqual(
    shapeFailures,
    [],
    `${batchScriptRel}: 原形イラストの造形変化不足（計 ${shapeFailures.length} 字）:\n` + shapeFailures.slice(0, 30).join('\n')
  );

  const batchMeanAffine = batchAffineSum / addedItems.length;
  assert.ok(
    batchMeanAffine >= 6.5,
    `${batchScriptRel}: バッチ全体の原形イラスト形状偏差平均が不足しています (${batchMeanAffine.toFixed(2)} < 6.5 — 先行の海・晴・馬=6.9、小1中央値=7.0 と同等の真正イラスト品質が必要です)`
  );

  // 必須4段階モーフィング字の検証
  for (const ch of requiredFourStageChars) {
    const item = addedItems.find((it) => it.char === ch);
    assert.ok(item, `4段階対象字「${ch}」が収録されていること`);
    assert.ok(
      Array.isArray(item.stageLabels) && item.stageLabels.length === 4,
      `「${ch}」が長さ4の stageLabels を持つこと`
    );
    assert.equal(item.stageLabels[0], '原形', `「${ch}」stageLabels[0] が「原形」であること`);
    assert.equal(item.stageLabels[3], '漢字', `「${ch}」stageLabels[3] が「漢字」であること`);
    assert.equal(MORPH.getStageCount(item), 4, `「${ch}」が4段階モーフィングであること`);
    const repAffine = stagePairAffineResidual(item, 0, -1);
    assert.ok(
      repAffine >= 6.5,
      `4段階代表字「${ch}」の原形(p=0)は一目でイラストと分かる造形であること (affineResidual=${repAffine.toFixed(2)} >= 6.5)`
    );
  }

  // 必須 originNotes（？アイコン補足）の検証
  for (const key of requiredNoteKeys) {
    const note = data.originNotes[key];
    assert.ok(note && typeof note === 'object', `${batchScriptRel}: originNotes["${key}"] が登録されていること`);
    assert.ok(typeof note.title === 'string' && note.title.trim().length >= 5, `originNotes["${key}"].title があること`);
    assert.ok(Array.isArray(note.sections) && note.sections.length >= 2, `originNotes["${key}"].sections が2段以上あること`);
    const text = note.sections
      .map((s) => [s.heading || '', s.body || '', ...(Array.isArray(s.items) ? s.items : [])].join(' '))
      .join('\n')
      .trim();
    assert.ok(text.length >= 40, `originNotes["${key}"] の解説本文が40文字以上あること`);

    // 該当バッチ内の漢字自身がキーである場合、メイン側？（item.noteKey || item.char）で直接参照できること
    // ※ app.js は mainNoteKey = item.noteKey || item.char なので、originNotes[key] があり
    //    item.noteKey が未指定または key と一致していれば必ずメイン側？が表示される
    const targetItem = addedItems.find((it) => it.char === key);
    if (targetItem && targetItem.noteKey !== undefined) {
      assert.equal(
        targetItem.noteKey,
        key,
        `「${key}」に noteKey を明示する場合は "${key}" と一致させること`
      );
    }
  }
}

function verifyGrade2Batch(opts) {
  return verifyGradeBatch({ ...opts, grade: 2, requireFills: false });
}

module.exports = {
  KVG_CHARS,
  verifyGrade2Batch,
  verifyGradeBatch,
};
