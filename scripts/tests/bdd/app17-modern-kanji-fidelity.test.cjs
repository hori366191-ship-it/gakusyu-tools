'use strict';

/**
 * BDD 受け入れテスト: app17 現代日本漢字（KanjiVG準拠）字形忠実度 ＆ 可変段階（3〜4段階）モーフィング検証
 *
 * Red -> Green 検証用（親エージェント管理・サブエージェント改変禁止）
 */
const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');

const ROOT = path.resolve(__dirname, '../../..');
const APP_DIR = path.join(ROOT, 'site', 'app17');
const CREDITS_HTML = path.join(ROOT, 'site', 'credits.html');
const KVG_FIXTURE_PATH = path.join(__dirname, 'fixtures', 'app17-kanjivg-ref.json');

const FOUR_STAGE_REQUIRED_CHARS = ['立', '出', '足', '天', '女', '子', '気', '赤'];

function loadFreshApp17() {
  for (const k of Object.keys(require.cache)) {
    if (k.includes(path.join('site', 'app17'))) {
      delete require.cache[k];
    }
  }
  const core = require(path.join(APP_DIR, 'data', 'core.js'));
  const data = require(path.join(APP_DIR, 'kanji-data.js'));
  const morph = require(path.join(APP_DIR, 'morph.js'));
  return { core, data, morph };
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

test('Scenario: 可変段階（3段階および4段階）モーフィング基盤と動的目盛りUI・KanjiVG出典表記が機能する', () => {
  const { core, morph } = loadFreshApp17();

  assert.equal(typeof core.multiStroke, 'function', 'Core.multiStroke が公開されていること');
  assert.equal(typeof core.multiSplitStroke, 'function', 'Core.multiSplitStroke が公開されていること');
  assert.equal(typeof morph.getStageCount, 'function', 'KanjiMorph.getStageCount が公開されていること');
  assert.equal(typeof morph.cycleDuration, 'function', 'KanjiMorph.cycleDuration が公開されていること');

  // 4段階ストローク生成と後方互換プロパティ（s0 / s1 / s1b / s2）の確認
  const st4 = core.multiStroke(
    'main',
    [
      'M 10 80 L 90 80',
      'M 20 60 L 80 60',
      'M 30 40 L 70 40',
      'M 15 20 L 85 20',
    ],
    { widths: [2.8, 3.6, 4.3, 5.0] }
  );

  assert.ok(Array.isArray(st4.stages) && st4.stages.length === 4, 'st4.stages が4段階配列であること');
  for (let idx = 0; idx < 4; idx++) {
    assert.equal(st4.stages[idx].length, 28, `st4.stages[${idx}] が28点であること`);
  }
  assert.deepEqual(st4.s0, st4.stages[0], '後方互換 st4.s0 が第0段階（原形）と一致すること');
  assert.deepEqual(st4.s1, st4.stages[1], '後方互換 st4.s1 が第1段階（古文字）と一致すること');
  assert.deepEqual(st4.s1b, st4.stages[2], 'st4.s1b が第2段階（中間字形）と一致すること');
  assert.deepEqual(st4.s2, st4.stages[3], '後方互換 st4.s2 が最終段階（現代漢字）と一致すること');
  assert.equal(morph.getStageCount(st4), 4, '4段階ストロークの getStageCount が 4 を返すこと');

  // 4段階補間のアンカー一致（p = 0, 1/3, 2/3, 1）
  const anchors = [0, 1 / 3, 2 / 3, 1];
  for (let idx = 0; idx < anchors.length; idx++) {
    const res = morph.interpolateStroke(st4, anchors[idx]);
    assert.ok(
      meanDist(res.points, st4.stages[idx]) < 1e-3,
      `4段階補間 p=${anchors[idx].toFixed(3)} が stages[${idx}] に一致すること`
    );
  }

  // 4段階時の原形補助線・淡塗りが第1古文字段階（p = 1/3）までに消えていること
  assert.ok(morph.fillReveal(0, 4) > 0.99, '4段階 p=0 で原形淡塗りが表示されること');
  assert.equal(morph.fillReveal(1 / 3, 4), 0, '4段階 p=1/3（古文字）で原形淡塗りが完全に消えていること');
  assert.ok(morph.auxStrokeReveal(0, 0, 4) > 0.99, '4段階 p=0 で原形補助ストロークが表示されること');
  assert.equal(morph.auxStrokeReveal(1 / 3, 0, 4), 0, '4段階 p=1/3（古文字）で原形補助ストロークが完全に消えていること');

  // 4段階タイムラインの往復確認
  const cycle4 = morph.cycleDuration(4);
  assert.ok(cycle4 >= 7200, `4段階の往復周期が十分な長さを持つこと (${cycle4}ms)`);
  assert.equal(morph.timelineProgress(0, 4), 1.0, '4段階タイムラインの開始(0ms)は現代漢字(p=1.0)であること');
  let minP = 1.0;
  let maxReturn = 0.0;
  for (let t = 0; t <= cycle4; t += 40) {
    const p = morph.timelineProgress(t, 4);
    assert.ok(p >= 0 && p <= 1, `t=${t} の p が [0,1] 範囲内であること`);
    if (p < minP) minP = p;
    if (t > cycle4 * 0.65 && p > maxReturn) maxReturn = p;
  }
  assert.ok(minP <= 0.001, '4段階タイムラインが原形(p=0.0)まで到達すること');
  assert.ok(maxReturn >= 0.999, '4段階タイムラインが再び現代漢字(p=1.0)へ戻ること');

  // app.js の動的目盛り対応と credits.html の KanjiVG 出典記載
  const appJs = fs.readFileSync(path.join(APP_DIR, 'app.js'), 'utf8');
  assert.match(appJs, /stageLabels/, 'app.js が漢字ごとの stageLabels を参照して目盛りを構築していること');

  const credits = fs.readFileSync(CREDITS_HTML, 'utf8');
  assert.match(credits, /KanjiVG/, 'site/credits.html に KanjiVG のクレジットが記載されていること');
  assert.match(credits, /CC BY-SA 3\.0/, 'site/credits.html に CC BY-SA 3.0 表記があること');
  assert.match(credits, /kanjivg\.tagaini\.net/, 'site/credits.html に KanjiVG 公式サイトへのリンクがあること');
});

test('Scenario: 歴史的変形の大きい漢字（立・出・足・天・女・子・気・赤）が4段階モーフィングとして収録されている', () => {
  const { data, morph } = loadFreshApp17();

  for (const ch of FOUR_STAGE_REQUIRED_CHARS) {
    const item = data.items.find((it) => it.char === ch);
    assert.ok(item, `「${ch}」が収録されていること`);
    assert.ok(
      Array.isArray(item.stageLabels) && item.stageLabels.length === 4,
      `「${ch}」が4段階ラベル stageLabels（長さ4）を持つこと`
    );
    assert.equal(item.stageLabels[0], '原形', `「${ch}」の最初の段階ラベルが「原形」であること`);
    assert.equal(item.stageLabels[3], '漢字', `「${ch}」の最後の段階ラベルが「漢字」であること`);
    assert.equal(morph.getStageCount(item), 4, `KanjiMorph.getStageCount(item) が「${ch}」に対して 4 を返すこと`);

    let d01 = 0;
    let d12 = 0;
    let d23 = 0;
    for (const [idx, st] of item.strokes.entries()) {
      assert.ok(
        Array.isArray(st.stages) && st.stages.length === 4,
        `「${ch}」stroke[${idx}] が長さ4の stages を持つこと`
      );
      for (let s = 0; s < 4; s++) {
        assert.equal(st.stages[s].length, 28, `「${ch}」stroke[${idx}].stages[${s}] が28点であること`);
      }
      assert.deepEqual(st.s2, st.stages[3], `「${ch}」stroke[${idx}].s2 が最終段階 stages[3] と一致すること`);
      d01 += meanDist(st.stages[0], st.stages[1]);
      d12 += meanDist(st.stages[1], st.stages[2]);
      d23 += meanDist(st.stages[2], st.stages[3]);
    }
    d01 /= item.strokes.length;
    d12 /= item.strokes.length;
    d23 /= item.strokes.length;
    assert.ok(d01 > 1.2, `「${ch}」の段階 0→1（原形→古文字）に実質的な形状変化があること (${d01.toFixed(2)})`);
    assert.ok(d12 > 1.2, `「${ch}」の段階 1→2（古文字→中間字形）に実質的な形状変化があること (${d12.toFixed(2)})`);
    assert.ok(d23 > 1.2, `「${ch}」の段階 2→3（中間字形→現代漢字）に実質的な形状変化があること (${d23.toFixed(2)})`);
  }
});

test('Scenario: 収録全83字および全単体漢字プリミティブの最終段階(p=1.0)が現代日本の標準漢字(KanjiVG基準)と正式筆順・形状ともに一致する', () => {
  const { data, morph } = loadFreshApp17();
  const kvgChars = JSON.parse(fs.readFileSync(KVG_FIXTURE_PATH, 'utf8')).chars;

  assert.ok(data.items.length >= 83, `収録漢字が83字以上あること（現在 ${data.items.length} 字）`);

  const failures = [];

  function verifyAgainstKvg(label, strokes, refEntry) {
    if (strokes.length !== refEntry.strokeCount) {
      failures.push(`${label}: 画数不一致 actual=${strokes.length} expected=${refEntry.strokeCount}`);
      return;
    }
    for (let i = 0; i < strokes.length; i++) {
      const actual = morph.interpolateStroke(strokes[i], 1.0).points;
      const target = refEntry.strokes28[i];

      const chamfer = bidirectionalChamfer(actual, target);
      const fwd = meanDist(actual, target);
      const isFolded = Math.hypot(actual[0][0] - actual[27][0], actual[0][1] - actual[27][1]) < 3.0;

      if (chamfer > 2.5) {
        failures.push(`${label} 第${i + 1}画: 現代日本字形からの乖離が大きい (chamfer=${chamfer.toFixed(2)} > 2.5)`);
        continue;
      }
      if (!isFolded && fwd > 3.0) {
        failures.push(`${label} 第${i + 1}画: 筆順・座標の乖離が大きい (fwd=${fwd.toFixed(2)} > 3.0)`);
        continue;
      }
      if (!isFolded) {
        const dxA = actual[27][0] - actual[0][0];
        const dyA = actual[27][1] - actual[0][1];
        const dxB = target[27][0] - target[0][0];
        const dyB = target[27][1] - target[0][1];
        const lenA = Math.hypot(dxA, dyA);
        const lenB = Math.hypot(dxB, dyB);
        if (lenA > 6.0 && lenB > 6.0) {
          const cos = (dxA * dxB + dyA * dyB) / (lenA * lenB);
          const deg = (Math.acos(Math.max(-1, Math.min(1, cos))) * 180) / Math.PI;
          if (deg > 15) {
            failures.push(`${label} 第${i + 1}画: 画の向きが現代日本字形と異なる (角度差=${deg.toFixed(1)}° > 15°)`);
          }
        }
      }
    }
  }

  for (const item of data.items) {
    const refEntry = kvgChars[item.char];
    assert.ok(refEntry, `KanjiVG 基準フィクスチャに「${item.char}」が存在すること`);
    verifyAgainstKvg(`item[${item.char}]`, item.strokes, refEntry);
  }

  for (const [primKey, prim] of Object.entries(data.primitives || {})) {
    const refEntry = kvgChars[primKey];
    if (!refEntry) continue; // 部首専用キー（艹・宀 等）はスキップ
    verifyAgainstKvg(`primitive[${primKey}]`, prim.strokes, refEntry);
  }

  assert.deepEqual(
    failures,
    [],
    `現代日本字形（KanjiVG基準）との不一致が ${failures.length} 件あります:\n` + failures.slice(0, 35).join('\n')
  );
});

test('Scenario: 全収録漢字の全段階遷移においてストロークの始終点反転（モーフィング途中の裏返り）が発生しない', () => {
  const { data } = loadFreshApp17();
  const inversions = [];

  for (const item of data.items) {
    for (let i = 0; i < item.strokes.length; i++) {
      const stages = getStagesOfStroke(item.strokes[i]);
      for (let s = 0; s < stages.length - 1; s++) {
        const a = stages[s];
        const b = stages[s + 1];
        const spanA = Math.hypot(a[27][0] - a[0][0], a[27][1] - a[0][1]);
        const spanB = Math.hypot(b[27][0] - b[0][0], b[27][1] - b[0][1]);
        // 閉ループや折り返し往復ストロークは除外し、開放ストローク同士の向き反転を検出
        if (spanA < 8.0 || spanB < 8.0) continue;

        const fwd = meanDist(a, b);
        const rev = reverseMeanDist(a, b);
        if (rev < fwd * 0.72 && fwd - rev > 4.0) {
          inversions.push(
            `「${item.char}」第${i + 1}画 stage[${s}→${s + 1}]: 始終点の向きが反転しています (fwd=${fwd.toFixed(1)}, rev=${rev.toFixed(1)})`
          );
        }
      }
    }
  }

  assert.deepEqual(
    inversions,
    [],
    `モーフィング中のストローク裏返りが ${inversions.length} 件検出されました:\n` + inversions.slice(0, 30).join('\n')
  );
});
