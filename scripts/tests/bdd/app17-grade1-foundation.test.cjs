/**
 * BDD 受け入れテスト: app17（漢字の成り立ち）第1段階 — 共通部品・学年分割データ基盤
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
const DATA_DIR = path.join(APP_DIR, 'data');

const DATA_SCRIPTS_IN_ORDER = [
  'data/core.js',
  'data/primitives.js',
  'data/grade1-nature.js',
  'data/grade1-living.js',
  'data/grade1-numbers.js',
  'data/grade1-life.js',
  'data/grade2.js',
  'data/grade2-nature.js',
  'data/grade2-living.js',
  'data/grade2-body.js',
  'data/grade2-life.js',
  'data/grade2-motion.js',
  'data/grade2-state.js',
  'data/kvg-grade3.js',
  'data/grade3-nature.js',
  'data/grade3-body.js',
  'data/grade3-people.js',
  'data/grade3-life.js',
  'data/grade3-learn.js',
  'data/grade3-motion.js',
  'data/grade3-action.js',
  'data/grade3-state.js',
  'kanji-data.js',
];

test('Scenario: 分割データファイル群が存在し index.html から順序どおり読み込まれる', () => {
  for (const rel of DATA_SCRIPTS_IN_ORDER) {
    const abs = path.join(APP_DIR, rel);
    assert.ok(fs.existsSync(abs), `site/app17/${rel} が存在すること`);
  }

  const html = fs.readFileSync(path.join(APP_DIR, 'index.html'), 'utf8');
  let lastIdx = -1;
  for (const rel of [...DATA_SCRIPTS_IN_ORDER, 'morph.js', 'app.js']) {
    const idx = html.indexOf(`./${rel}`);
    assert.ok(idx !== -1, `index.html が ./${rel} を読み込んでいること`);
    assert.ok(idx > lastIdx, `index.html で ./${rel} が正しい順序で読み込まれていること`);
    lastIdx = idx;
  }
});

test('Scenario: core.js がパス変換と共通プリミティブ展開APIを提供し非破壊で動作する', () => {
  const Core = require(path.join(DATA_DIR, 'core.js'));

  assert.equal(Core.SAMPLE_COUNT, 28, 'SAMPLE_COUNT が 28 であること');
  for (const fnName of [
    'resamplePath',
    'stroke',
    'splitStroke',
    'aux',
    'polar',
    'arcPath',
    'transformPoints',
    'transformPathD',
    'instantiatePrimitive',
    'registerPart',
    'getPrimitive',
    'finalize',
  ]) {
    assert.equal(typeof Core[fnName], 'function', `Core.${fnName} が関数として公開されていること`);
  }

  // transformPoints: 0..100 空間から左偏ボックス {x:8, y:10, w:36, h:80} への線形変換
  const pts = [
    [0, 0],
    [50, 50],
    [100, 100],
  ];
  const mappedPts = Core.transformPoints(pts, { x: 8, y: 10, w: 36, h: 80 });
  assert.deepEqual(mappedPts, [
    [8, 10],
    [26, 50],
    [44, 90],
  ]);
  assert.deepEqual(pts[0], [0, 0], '元の点列を破壊しないこと');

  // transformPathD: M/L/Q/C/Z を含むパスがボックス変換され有効なSVGパス文字列になること
  const origD = 'M 10 20 Q 50 0 90 20 L 90 80 C 70 95 30 95 10 80 Z';
  const mappedD = Core.transformPathD(origD, { x: 0, y: 50, w: 50, h: 50 });
  assert.ok(typeof mappedD === 'string' && mappedD.startsWith('M'), '変換後も M で始まるSVGパス文字列であること');
  assert.doesNotMatch(mappedD, /NaN|undefined|Infinity/, '変換後パスに不正値が含まれないこと');
  const resampled = Core.resamplePath(mappedD.replace(/Z/gi, ''), 28);
  assert.equal(resampled.length, 28, '変換後パスが28点にリサンプル可能であること');
  for (const [x, y] of resampled) {
    assert.ok(x >= -1 && x <= 51 && y >= 45 && y <= 101, `変換後座標 (${x}, ${y}) がターゲットボックス範囲に収まること`);
  }

  // instantiatePrimitive: ステージ別ボックス(box0/box1/box2)と role 上書きが非破壊で適用されること
  const samplePrim = {
    strokes: [Core.stroke('main', 'M 20 20 L 80 80', 'M 20 50 L 80 50', 'M 50 20 L 50 80')],
    auxStrokes: [Core.aux('M 30 30 L 70 30', 'main')],
    fills: [{ d: 'M 20 20 L 80 20 L 80 80 Z', role: 'foliage', opacity: 0.18 }],
  };
  const inst = Core.instantiatePrimitive(samplePrim, {
    role: 'semantic',
    fillRole: 'semantic',
    box0: { x: 4, y: 10, w: 40, h: 80 },
    box1: { x: 6, y: 12, w: 38, h: 76 },
    box2: { x: 8, y: 14, w: 34, h: 72 },
  });

  assert.equal(inst.strokes.length, 1);
  assert.equal(inst.strokes[0].role, 'semantic', 'strokes の role が semantic に上書きされること');
  assert.equal(inst.strokes[0].s0.length, 28);
  assert.equal(inst.strokes[0].s1.length, 28);
  assert.equal(inst.strokes[0].s2.length, 28);
  assert.ok(inst.strokes[0].s2[0][0] < 30, 'box2 へのスケーリングが適用されていること');
  assert.equal(samplePrim.strokes[0].role, 'main', '元のプリミティブ定義が破壊されていないこと');
  assert.equal(inst.auxStrokes[0].role, 'semantic', 'auxStrokes の role も上書きされること');
  assert.equal(inst.fills[0].role, 'semantic', 'fills の role も fillRole 指定で上書きされること');
});

test('Scenario: app.css に全テーマ対応の拡張淡塗りパレットが定義されている', () => {
  const css = fs.readFileSync(path.join(APP_DIR, 'app.css'), 'utf8');

  for (const role of [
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
  ]) {
    assert.match(css, new RegExp(`\\.k17-fill--${role}\\b`), `.k17-fill--${role} クラスが app.css に定義されていること`);
  }
  for (const token of ['water', 'sun', 'gold', 'earth', 'sky']) {
    assert.match(css, new RegExp(`--k17-fill-${token}\\s*:`), `--k17-fill-${token} トークンが定義されていること`);
  }
});

test('Scenario: Node require とブラウザ script 連鎖読み込みが完全一致し既存データと共通プリミティブを保持する', () => {
  const nodeData = require(path.join(APP_DIR, 'kanji-data.js'));
  const Core = require(path.join(DATA_DIR, 'core.js'));

  // 基本再利用プリミティブとして少なくとも「日」「木」が登録されていること
  for (const key of ['日', '木']) {
    const prim = Core.getPrimitive(key);
    assert.ok(prim && Array.isArray(prim.strokes) && prim.strokes.length > 0, `共通プリミティブ「${key}」が登録されていること`);
  }

  // ブラウザ環境を vm でエミュレートして index.html の実際の script 記述順に実行
  const html = fs.readFileSync(path.join(APP_DIR, 'index.html'), 'utf8');
  const htmlDataScripts = [...html.matchAll(/<script\s+src="\.\/((?:data\/[^"]+|kanji-data)\.js)"><\/script>/g)]
    .map((m) => m[1]);
  assert.ok(htmlDataScripts.length >= DATA_SCRIPTS_IN_ORDER.length, 'index.html に全データスクリプトが記述されていること');

  const sandbox = { window: {} };
  sandbox.globalThis = sandbox.window;
  sandbox.self = sandbox.window;
  vm.createContext(sandbox);

  for (const rel of htmlDataScripts) {
    const code = fs.readFileSync(path.join(APP_DIR, rel), 'utf8');
    vm.runInContext(code, sandbox, { filename: rel });
  }

  const browserData = sandbox.window.KANJI_ORIGIN_DATA;
  assert.ok(browserData, 'ブラウザ実行時に window.KANJI_ORIGIN_DATA が生成されること');
  assert.equal(browserData.items.length, nodeData.items.length, 'Node とブラウザで items 件数が一致すること');
  assert.deepEqual(
    browserData.items.map((it) => it.char),
    nodeData.items.map((it) => it.char),
    'Node とブラウザで items の並び順（学年昇順・sortKana昇順）が完全一致すること'
  );
  assert.deepEqual(
    Object.keys(browserData.componentOrigins).sort(),
    Object.keys(nodeData.componentOrigins).sort(),
    'Node とブラウザで componentOrigins キーが一致すること'
  );
  assert.deepEqual(
    Object.keys(browserData.originNotes).sort(),
    Object.keys(nodeData.originNotes).sort(),
    'Node とブラウザで originNotes キーが一致すること'
  );
});
