'use strict';

/**
 * BDD 受け入れテスト: app17 小 1 全 80 字プロシージャル造形 ＆ 全 8 画風選択 UI 統合
 *
 * Red -> Green 検証用（親エージェント管理・サブエージェント改変禁止）
 * - 現行 SVG に引きずられず、直後の Stage 1 古文字骨格（200×200 実測 BBox）と公式解説文から造形されていること
 * - 全 8 画風エンジンと画風設定ダイアログ UI が本番統合されていること
 * - 形声 composite 7 字（花, 空, 草, 校, 字, 村, 町）が semantic / phonetic 2 部品分離に対応すること
 */
const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const vm = require('node:vm');

const ROOT = path.resolve(__dirname, '../../..');
const APP_DIR = path.join(ROOT, 'site', 'app17');
const PROC_DIR = path.join(APP_DIR, 'procedural');

// Stage 1 古文字の 200×200 ステージ実測 BBox [x0, y0, x1, y1] と形声 composite 部品領域
const STAGE1_ORACLE = {
  nature: {
    '山': { bbox: [24.4, 38.4, 175.6, 161.6] },
    '雨': { bbox: [51.4, 26.6, 148.6, 173.4] },
    '火': { bbox: [21.5, 28.5, 178.5, 171.5] },
    '花': {
      bbox: [32.6, 23.1, 160.3, 177.7],
      phono: { semantic: [70.2, 23.1, 129.8, 82.0], phonetic: [32.6, 76.2, 160.3, 177.7] },
    },
    '空': {
      bbox: [45.5, 19.0, 155.2, 174.6],
      phono: { semantic: [45.5, 19.0, 153.1, 115.4], phonetic: [50.3, 118.5, 155.2, 174.6] },
    },
    '月': { bbox: [70.2, 24.4, 129.8, 175.6] },
    '森': { bbox: [58.4, 18.8, 141.6, 181.2] },
    '水': { bbox: [58.6, 24.4, 141.4, 175.6] },
    '生': { bbox: [37.5, 24.4, 162.5, 175.6] },
    '石': { bbox: [35.5, 29.1, 164.5, 170.9] },
    '川': { bbox: [68.1, 24.4, 131.9, 175.6] },
    '草': {
      bbox: [48.4, 20.8, 151.4, 181.0],
      phono: { semantic: [67.4, 20.8, 132.6, 85.2], phonetic: [48.4, 81.0, 151.4, 181.0] },
    },
    '竹': { bbox: [22.5, 24.4, 177.5, 175.6] },
    '田': { bbox: [20.9, 28.8, 179.1, 171.2] },
    '土': { bbox: [63.4, 24.4, 136.6, 175.6] },
    '天': { bbox: [61.9, 24.5, 138.1, 175.6] },
    '日': { bbox: [34.5, 44.9, 166.9, 156.1] },
    '木': { bbox: [64.3, 24.2, 135.7, 175.9] },
    '夕': { bbox: [59.0, 26.8, 141.0, 173.2] },
    '林': { bbox: [28.7, 23.1, 171.3, 177.0] },
  },
  living: {
    '休': { bbox: [54.5, 22.1, 145.5, 177.9] },
    '足': { bbox: [62.1, 25.5, 137.9, 176.8] },
    '犬': { bbox: [62.8, 24.4, 137.2, 175.6] },
    '王': { bbox: [45.8, 24.4, 154.2, 175.6] },
    '貝': { bbox: [48.8, 18.8, 151.2, 181.2] },
    '口': { bbox: [54.0, 24.4, 146.0, 175.6] },
    '子': { bbox: [65.0, 24.4, 135.0, 175.6] },
    '耳': { bbox: [65.7, 24.4, 134.3, 175.6] },
    '手': { bbox: [63.0, 24.4, 137.0, 175.6] },
    '女': { bbox: [69.5, 24.4, 130.5, 175.6] },
    '小': { bbox: [39.6, 24.4, 160.4, 175.6] },
    '人': { bbox: [81.2, 24.4, 118.8, 175.6] },
    '大': { bbox: [64.8, 24.4, 135.2, 175.6] },
    '男': { bbox: [60.8, 24.4, 139.2, 175.6] },
    '入': { bbox: [28.8, 55.3, 171.2, 144.7] },
    '見': { bbox: [63.0, 24.4, 137.0, 175.6] },
    '虫': { bbox: [61.4, 24.4, 138.6, 175.6] },
    '目': { bbox: [20.6, 56.8, 179.4, 143.2] },
    '立': { bbox: [51.8, 24.4, 148.2, 175.6] },
    '力': { bbox: [62.5, 24.4, 137.5, 175.6] },
  },
  numbers: {
    '一': { bbox: [20.7, 91.0, 179.2, 109.0], minShapes: 5 },
    '二': { bbox: [20.0, 60.2, 180.0, 139.8], minShapes: 6 },
    '三': { bbox: [22.0, 38.3, 178.0, 161.7], minShapes: 7 },
    '四': { bbox: [41.3, 45.2, 161.7, 165.7] },
    '五': { bbox: [48.0, 24.4, 152.0, 175.6] },
    '六': { bbox: [50.4, 24.4, 149.6, 175.6] },
    '七': { bbox: [26.9, 24.4, 173.1, 175.6], minShapes: 6 },
    '八': { bbox: [49.4, 24.4, 150.6, 175.6], minShapes: 6 },
    '九': { bbox: [34.1, 24.4, 166.0, 175.6] },
    '十': { bbox: [95.7, 24.4, 104.3, 175.6], minShapes: 5 },
    '百': { bbox: [49.6, 24.4, 150.4, 175.6] },
    '千': { bbox: [68.4, 24.4, 131.6, 175.6] },
    '円': { bbox: [43.7, 25.4, 156.3, 174.6] },
    '年': { bbox: [86.9, 24.4, 113.1, 175.6] },
    '上': { bbox: [20.9, 62.7, 179.1, 137.3], minShapes: 6 },
    '下': { bbox: [20.7, 74.6, 179.3, 125.4], minShapes: 6 },
    '中': { bbox: [57.3, 24.3, 142.8, 175.6] },
    '左': { bbox: [75.5, 24.4, 124.5, 175.6] },
    '右': { bbox: [72.0, 21.6, 128.0, 178.4] },
    '先': { bbox: [78.6, 26.4, 121.4, 173.6] },
  },
  life: {
    '音': { bbox: [43.1, 31.8, 152.1, 166.6] },
    '学': { bbox: [55.6, 24.4, 144.4, 175.6] },
    '気': { bbox: [55.1, 24.4, 144.9, 175.6] },
    '玉': { bbox: [59.5, 24.4, 140.5, 175.6] },
    '金': { bbox: [39.6, 24.4, 160.4, 175.6] },
    '校': {
      bbox: [6.0, 11.9, 196.2, 188.0],
      phono: { semantic: [6.0, 11.9, 106.0, 188.0], phonetic: [92.0, 12.0, 196.2, 188.0] },
    },
    '糸': { bbox: [72.4, 24.4, 127.6, 175.6] },
    '字': {
      bbox: [45.2, 6.0, 154.8, 196.1],
      phono: { semantic: [45.2, 6.0, 154.8, 94.0], phonetic: [49.1, 86.0, 150.9, 196.1] },
    },
    '車': { bbox: [20.4, 31.7, 179.6, 168.3] },
    '出': { bbox: [38.7, 24.7, 156.5, 173.9] },
    '正': { bbox: [60.8, 26.8, 139.2, 173.2] },
    '青': { bbox: [51.2, 24.4, 148.8, 175.6] },
    '赤': { bbox: [69.7, 24.4, 130.3, 175.6] },
    '早': { bbox: [61.1, 24.4, 138.9, 175.6] },
    '村': {
      bbox: [6.0, 10.0, 196.0, 194.0],
      phono: { semantic: [6.0, 11.9, 106.0, 188.0], phonetic: [92.0, 10.0, 196.0, 194.0] },
    },
    '町': {
      bbox: [7.9, 28.0, 192.1, 170.2],
      phono: { semantic: [7.9, 44.0, 102.0, 156.0], phonetic: [100.0, 28.0, 192.1, 170.2] },
    },
    '白': { bbox: [63.3, 43.6, 149.6, 176.3] },
    '文': { bbox: [61.3, 24.4, 138.8, 175.7] },
    '本': { bbox: [50.9, 24.6, 149.2, 175.4] },
    '名': { bbox: [51.2, 25.9, 154.6, 170.5] },
  },
};

function loadProceduralRegistry() {
  const corePath = path.join(PROC_DIR, 'rig-core.js');
  const files = ['g1-nature.js', 'g1-living.js', 'g1-numbers.js', 'g1-life.js'];
  delete require.cache[require.resolve(corePath)];
  for (const f of files) {
    const p = path.join(PROC_DIR, f);
    if (fs.existsSync(p)) delete require.cache[require.resolve(p)];
  }
  const proc = require(corePath);
  for (const f of files) {
    const p = path.join(PROC_DIR, f);
    if (fs.existsSync(p)) require(p);
  }
  return proc;
}

function rectMetrics(arr) {
  const [x0, y0, x1, y1] = arr;
  return {
    x0,
    y0,
    x1,
    y1,
    w: x1 - x0,
    h: y1 - y0,
    cx: (x0 + x1) / 2,
    cy: (y0 + y1) / 2,
  };
}

function verifyCategoryChars(proc, categoryMap, categoryLabel) {
  const errors = [];
  for (const [ch, spec] of Object.entries(categoryMap)) {
    if (!proc.hasChar(ch)) {
      errors.push(`[${categoryLabel}] '${ch}' が未登録です`);
      continue;
    }
    try {
      proc.validateChar(ch);
    } catch (err) {
      errors.push(`[${categoryLabel}] '${ch}' のスキーマ検証失敗: ${err.message}`);
      continue;
    }

    const scene = proc.buildScene(ch);
    const minShapes = spec.minShapes || 8;
    if (!scene || !Array.isArray(scene.shapes) || scene.shapes.length < minShapes) {
      errors.push(
        `[${categoryLabel}] '${ch}' の造形密度が不足しています (shapes=${scene && scene.shapes ? scene.shapes.length : 0}, min=${minShapes})`
      );
      continue;
    }

    // 背景ベタ塗り矩形（全体を覆う紙色ポリゴン）の禁止チェック
    for (const sh of scene.shapes) {
      if (sh.kind === 'polygon' && Array.isArray(sh.points)) {
        let sx0 = Infinity;
        let sy0 = Infinity;
        let sx1 = -Infinity;
        let sy1 = -Infinity;
        for (const [x, y] of sh.points) {
          if (x < sx0) sx0 = x;
          if (y < sy0) sy0 = y;
          if (x > sx1) sx1 = x;
          if (y > sy1) sy1 = y;
        }
        if (sx1 - sx0 > 192 && sy1 - sy0 > 192) {
          errors.push(`[${categoryLabel}] '${ch}' にステージ全面を覆う背景ポリゴンが含まれています (${sh.id})`);
        }
      }
    }

    const ib = proc.geom.computeSceneInkBBox(scene);
    const b0 = ib.x;
    const t0 = ib.y;
    const b1 = ib.x + ib.w;
    const t1 = ib.y + ib.h;
    const icx = ib.x + ib.w / 2;
    const icy = ib.y + ib.h / 2;

    if (b0 < -3 || t0 < -3 || b1 > 203 || t1 > 203) {
      errors.push(
        `[${categoryLabel}] '${ch}' の inkBBox が 200x200 ステージ外にはみ出しています: [${b0.toFixed(1)}..${b1.toFixed(1)}, ${t0.toFixed(1)}..${t1.toFixed(1)}]`
      );
    }

    const target = rectMetrics(spec.bbox);
    const centerDist = Math.hypot(icx - target.cx, icy - target.cy);
    const wDiff = Math.abs(ib.w - target.w);
    const hDiff = Math.abs(ib.h - target.h);

    if (centerDist > 22) {
      errors.push(
        `[${categoryLabel}] '${ch}' の中心位置が Stage 1 古文字とズレています: dist=${centerDist.toFixed(1)}px (proc=(${icx.toFixed(1)},${icy.toFixed(1)}), stage1=(${target.cx.toFixed(1)},${target.cy.toFixed(1)}))`
      );
    }
    if (wDiff > 48 || hDiff > 48) {
      errors.push(
        `[${categoryLabel}] '${ch}' のサイズ比率が Stage 1 古文字と乖離しています: proc=${ib.w.toFixed(1)}x${ib.h.toFixed(1)}, stage1=${target.w.toFixed(1)}x${target.h.toFixed(1)}`
      );
    }

    // 形声 composite 部品分離の検証
    const phonoParts = proc.buildPhonoPartScenes(ch);
    if (spec.phono) {
      if (!Array.isArray(phonoParts) || phonoParts.length !== 2) {
        errors.push(`[${categoryLabel}] '${ch}' は形声 composite 字のため semantic / phonetic の 2 部品 phonoParts 登録が必須です`);
      } else {
        const semPart = phonoParts.find((p) => p.role === 'semantic');
        const phoPart = phonoParts.find((p) => p.role === 'phonetic');
        if (!semPart || !phoPart) {
          errors.push(`[${categoryLabel}] '${ch}' の phonoParts に semantic または phonetic が欠けています`);
        } else {
          const semBox = proc.geom.computeSceneInkBBox(semPart.scene);
          const phoBox = proc.geom.computeSceneInkBBox(phoPart.scene);
          const semTarget = rectMetrics(spec.phono.semantic);
          const phoTarget = rectMetrics(spec.phono.phonetic);
          const semDist = Math.hypot(semBox.x + semBox.w / 2 - semTarget.cx, semBox.y + semBox.h / 2 - semTarget.cy);
          const phoDist = Math.hypot(phoBox.x + phoBox.w / 2 - phoTarget.cx, phoBox.y + phoBox.h / 2 - phoTarget.cy);
          if (semDist > 26) {
            errors.push(
              `[${categoryLabel}] '${ch}' の意符(semantic)中心が Stage 1 部品位置とズレています: dist=${semDist.toFixed(1)}px`
            );
          }
          if (phoDist > 26) {
            errors.push(
              `[${categoryLabel}] '${ch}' の音符(phonetic)中心が Stage 1 部品位置とズレています: dist=${phoDist.toFixed(1)}px`
            );
          }
        }
      }
    } else if (phonoParts !== null) {
      errors.push(`[${categoryLabel}] '${ch}' は Stage 1 単体古文字のため phonoParts ではなく単一シーンとして登録してください`);
    }
  }
  assert.deepEqual(errors, [], errors.join('\n'));
}

test('Scenario 1: 全8画風エンジン・共通造形コア・画風設定ダイアログUIが本番統合されている', () => {
  const proc = loadProceduralRegistry();
  const expectedStyles = [
    'watercolor',
    'sumie',
    'woodblock',
    'colored_pencil',
    'botanical_pen',
    'chigirie',
    'ancient_mural',
    'clay_25d',
  ];
  assert.equal(proc.DEFAULT_STYLE_ID, 'watercolor');
  assert.deepEqual(
    proc.STYLES.map((s) => s.id),
    expectedStyles
  );

  // 5本の画風エンジンが Node 環境でも読み込め、8画風すべて登録されること
  const ctx = { window: {}, console, Math, Number, String, Array, Object, JSON, Set, Map, Float32Array, Uint8Array, Uint8ClampedArray };
  ctx.globalThis = ctx;
  ctx.self = ctx.window;
  vm.createContext(ctx);
  const styleFiles = [
    'watercolor-engine.js',
    'styles-sumie-woodblock.js',
    'styles-pencil-botanical.js',
    'styles-chigirie-mural.js',
    'clay-webgl-engine.js',
  ];
  for (const sf of styleFiles) {
    const code = fs.readFileSync(path.join(PROC_DIR, 'styles', sf), 'utf8');
    vm.runInContext(code, ctx, { filename: sf });
  }
  for (const id of expectedStyles) {
    assert.ok(ctx.window.App17StyleEngines && ctx.window.App17StyleEngines[id], `画風エンジン '${id}' が未登録です`);
  }

  // index.html に画風設定 UI と procedural スクリプト群が適切な順序で組み込まれていること
  const html = fs.readFileSync(path.join(APP_DIR, 'index.html'), 'utf8');
  assert.match(html, /id="headerStyleBtn"/);
  assert.match(html, /id="dialogStyleBtn"/);
  assert.match(html, /id="styleModal"/);
  const idxRig = html.indexOf('./procedural/rig-core.js');
  const idxG1Life = html.indexOf('./procedural/g1-life.js');
  const idxEngine = html.indexOf('./v2/engine.js');
  assert.ok(idxRig > 0 && idxG1Life > idxRig && idxEngine > idxG1Life, 'procedural スクリプトの読込順が不正です');
});

test('Scenario 2: 自然20字（g1-nature.js）がすべて登録され、スキーマとStage1古文字骨格整合を満たす', () => {
  const proc = loadProceduralRegistry();
  verifyCategoryChars(proc, STAGE1_ORACLE.nature, '自然20字');
});

test('Scenario 3: 生き物・人20字（g1-living.js）がすべて登録され、スキーマとStage1古文字骨格整合を満たす', () => {
  const proc = loadProceduralRegistry();
  verifyCategoryChars(proc, STAGE1_ORACLE.living, '生き物・人20字');

  // 要注意骨格の個別検査
  const boxJin = proc.geom.computeSceneInkBBox(proc.buildScene('人'));
  assert.ok(boxJin.w <= 75 && boxJin.h >= 110, `'人' はスリム縦長である必要があります (${boxJin.w}x${boxJin.h})`);
  const boxNyu = proc.geom.computeSceneInkBBox(proc.buildScene('入'));
  assert.ok(boxNyu.w > boxNyu.h, `'入' は横長三角屋根骨格である必要があります (${boxNyu.w}x${boxNyu.h})`);
  const boxMe = proc.geom.computeSceneInkBBox(proc.buildScene('目'));
  assert.ok(boxMe.w > boxMe.h, `'目' は横長の目の骨格である必要があります (${boxMe.w}x${boxMe.h})`);
  const boxDan = proc.geom.computeSceneInkBBox(proc.buildScene('男'));
  assert.ok(boxDan.h > boxDan.w, `'男' は甲骨文骨格に合わせた縦長構成である必要があります (${boxDan.w}x${boxDan.h})`);
});

test('Scenario 4: 数・位置20字（g1-numbers.js）がすべて登録され、スキーマとStage1古文字骨格整合を満たす', () => {
  const proc = loadProceduralRegistry();
  verifyCategoryChars(proc, STAGE1_ORACLE.numbers, '数・位置20字');

  // 歴史ジャンプ・古文字骨格の個別検査
  const boxIchi = proc.geom.computeSceneInkBBox(proc.buildScene('一'));
  assert.ok(boxIchi.w >= 115 && boxIchi.h <= 48, `'一' は水平算木1本である必要があります (${boxIchi.w}x${boxIchi.h})`);
  const boxJu = proc.geom.computeSceneInkBBox(proc.buildScene('十'));
  assert.ok(boxJu.w <= 36 && boxJu.h >= 115, `'十' は甲骨文「｜」縦棒1本（横線なし）である必要があります (${boxJu.w}x${boxJu.h})`);
  const boxNen = proc.geom.computeSceneInkBBox(proc.buildScene('年'));
  assert.ok(boxNen.w <= 64 && boxNen.h >= 115, `'年' は甲骨文「禾＋人」縦長スリム骨格である必要があります (${boxNen.w}x${boxNen.h})`);
  const boxSa = proc.geom.computeSceneInkBBox(proc.buildScene('左'));
  const boxU = proc.geom.computeSceneInkBBox(proc.buildScene('右'));
  assert.ok(boxSa.w <= 85 && boxSa.h >= 115, `'左' は左手のみの縦長スリム骨格である必要があります (${boxSa.w}x${boxSa.h})`);
  assert.ok(boxU.w <= 85 && boxU.h >= 115, `'右' は右手のみの縦長スリム骨格である必要があります (${boxU.w}x${boxU.h})`);
});

test('Scenario 5: 生活・学び20字（g1-life.js）がすべて登録され、スキーマとStage1古文字骨格整合を満たす', () => {
  const proc = loadProceduralRegistry();
  verifyCategoryChars(proc, STAGE1_ORACLE.life, '生活・学び20字');
});

test('Scenario 6: 小1全80字（KANJI_ORIGIN_DATA grade===1）が欠落・重複なく完全網羅されている', () => {
  const proc = loadProceduralRegistry();
  const indexHtml = fs.readFileSync(path.join(APP_DIR, 'index.html'), 'utf8');
  const scriptRegex = /<script\s+src="\.\/((?:data\/[^"]+|kanji-data)\.js)"><\/script>/g;
  const relList = [];
  let m;
  while ((m = scriptRegex.exec(indexHtml)) !== null) {
    relList.push(m[1]);
  }
  const ctx = { window: {}, console, Math, Number, String, Array, Object, JSON, Set, Map, RegExp, parseFloat, parseInt, isNaN, isFinite };
  ctx.globalThis = ctx;
  ctx.self = ctx.window;
  vm.createContext(ctx);
  for (const rel of relList) {
    const code = fs.readFileSync(path.join(APP_DIR, rel), 'utf8');
    vm.runInContext(code, ctx, { filename: rel });
  }
  const g1Items = ctx.window.KANJI_ORIGIN_DATA.items.filter((it) => it.grade === 1);
  assert.equal(g1Items.length, 80);
  assert.equal(proc.listChars().length, 80, `登録字数が 80 字ではありません (${proc.listChars().length})`);
  const missing = Array.from(g1Items, (it) => String(it.char)).filter((ch) => !proc.hasChar(ch));
  assert.deepEqual(missing, [], `未登録の小1漢字があります: ${missing.join(', ')}`);
  proc.validateAll();
});
