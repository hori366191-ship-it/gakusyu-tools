'use strict';

// app13 Phase 4 第1段階: 探査ミッション帳・観測スナップショット・小天体データの純粋計算テスト。
// Three.js・ブラウザ・外部APIは使わない。
// 実行: node --test scripts/tests/app13-phase4.test.cjs

const test = require('node:test');
const assert = require('node:assert/strict');
const { readFileSync } = require('node:fs');
const { join } = require('node:path');

const missions = import('../../site/app13/missions.mjs');
const snapshot = import('../../site/app13/snapshot.mjs');
const smallBodies = import('../../site/app13/small-bodies-data.mjs');

const APP = join(__dirname, '..', '..', 'site', 'app13');
const TAU = 2 * Math.PI;

const near = (actual, expected, tolerance, label) => {
  assert.ok(
    Math.abs(actual - expected) <= tolerance,
    `${label}: ${actual} と ${expected} の差が許容 ${tolerance} を超えています`,
  );
};

// ---- missions.mjs -----------------------------------------------------------

test('ミッションは 10 件で、ID と必要な項目がそろっている', async () => {
  const { MISSIONS } = await missions;
  assert.equal(MISSIONS.length, 10);
  const ids = MISSIONS.map(mission => mission.id);
  assert.equal(new Set(ids).size, 10, 'ID が重複しています');
  for (const mission of MISSIONS) {
    assert.equal(typeof mission.title, 'string');
    assert.ok(mission.title.length > 0);
    assert.equal(typeof mission.description, 'string');
    assert.equal(typeof mission.hint, 'string');
    assert.equal(typeof mission.category, 'string');
    assert.ok(mission.action && typeof mission.action.type === 'string');
    assert.equal(typeof mission.action.label, 'string');
  }
  const actionTypes = new Set(MISSIONS.map(mission => mission.action.type));
  for (const type of ['travel', 'compare', 'interior', 'telescope', 'geocentric', 'kepler', 'comet', 'snapshot']) {
    assert.ok(actionTypes.has(type), `action type ${type} がありません`);
  }
});

test('イベントから各ミッションが自動達成される', async () => {
  const { createMissionTracker } = await missions;
  const tracker = createMissionTracker();
  const done = id => tracker.isCompleted(id);

  assert.deepEqual(tracker.record({ type: 'visit', bodyId: 'mars', kind: 'body' }).map(m => m.id), ['first-flight']);
  assert.ok(done('first-flight'));

  assert.deepEqual(tracker.record({ type: 'visit', bodyId: 'sun', kind: 'body' }), [], '太陽では達成しない');

  assert.deepEqual(tracker.record({ type: 'saturn-edge' }).map(m => m.id), ['saturn-edge']);

  assert.deepEqual(
    tracker.record({ type: 'visit', bodyId: 'triton', kind: 'moon' }).map(m => m.id),
    ['triton-visit'],
  );

  assert.deepEqual(tracker.record({ type: 'interior', on: true }).map(m => m.id), ['inside-earth']);
  assert.deepEqual(tracker.record({ type: 'interior', on: false }), [], 'オンでないと達成しない');

  assert.deepEqual(tracker.record({ type: 'telescope', targetId: 'venus' }).map(m => m.id), ['venus-phases']);
  assert.deepEqual(tracker.record({ type: 'telescope', targetId: 'mars' }), []);

  assert.deepEqual(
    tracker.record({ type: 'geocentric', on: true, targetId: 'venus' }).map(m => m.id),
    ['geocentric-flower'],
  );
  assert.deepEqual(tracker.record({ type: 'kepler', on: true }).map(m => m.id), ['kepler-law']);
  assert.deepEqual(tracker.record({ type: 'small-bodies-comet' }).map(m => m.id), ['small-bodies-comet']);
  assert.deepEqual(tracker.record({ type: 'snapshot' }).map(m => m.id), ['first-snapshot']);

  // ハレーへの接近でも彗星ミッションが付く。
  const cometTracker = createMissionTracker();
  assert.ok(cometTracker.record({ type: 'visit', bodyId: 'halley', kind: 'small' })
    .some(mission => mission.id === 'small-bodies-comet'));
});

test('ガニメデと水星の比較は順不同で達成できる', async () => {
  const { createMissionTracker } = await missions;
  const forward = createMissionTracker();
  assert.deepEqual(
    forward.record({ type: 'compare', primaryId: 'ganymede', secondaryId: 'mercury' }).map(m => m.id),
    ['ganymede-mercury'],
  );
  const reverse = createMissionTracker();
  assert.deepEqual(
    reverse.record({ type: 'compare', primaryId: 'mercury', secondaryId: 'ganymede' }).map(m => m.id),
    ['ganymede-mercury'],
  );
  assert.deepEqual(
    reverse.record({ type: 'compare', primaryId: 'mercury', secondaryId: 'ganymede' }),
    [],
    '一度達成したミッションは再送で増えない',
  );
  const other = createMissionTracker();
  assert.deepEqual(other.record({ type: 'compare', primaryId: 'mercury', secondaryId: 'venus' }), []);
  assert.deepEqual(other.record({ type: 'compare', primaryId: 'mars', secondaryId: 'earth' }), []);
});

test('同じイベントを繰り返しても新規達成は空になる', async () => {
  const { createMissionTracker } = await missions;
  const tracker = createMissionTracker();
  assert.equal(tracker.record({ type: 'snapshot' }).length, 1);
  assert.deepEqual(tracker.record({ type: 'snapshot' }), []);
  assert.equal(tracker.snapshot().completedCount, 1);
  assert.equal(tracker.snapshot().visitedBodyCount, 0);
});

test('スナップショットが UI 用の集計を返す', async () => {
  const { createMissionTracker, MISSIONS } = await missions;
  const tracker = createMissionTracker();
  tracker.record({ type: 'visit', bodyId: 'mars', kind: 'body' });
  tracker.record({ type: 'visit', bodyId: 'earth', kind: 'body' });
  tracker.record({ type: 'visit', bodyId: 'triton', kind: 'moon' });
  tracker.record({ type: 'visit', bodyId: 'halley', kind: 'small' });
  tracker.record({ type: 'kepler', on: true });

  const summary = tracker.snapshot();
  assert.equal(summary.total, MISSIONS.length);
  assert.equal(summary.completedCount, summary.completedIds.length);
  assert.equal(summary.visitedBodyCount, 2);
  assert.equal(summary.visitedMoonCount, 1);
  assert.equal(summary.visitedSmallCount, 1);
  assert.equal(summary.items.length, MISSIONS.length);
  for (const item of summary.items) {
    assert.equal(typeof item.completed, 'boolean');
    assert.ok('completedAt' in item);
  }
  assert.equal(typeof summary.rank.title, 'string');
  assert.equal(
    summary.completedIds.length >= 3 ? summary.rank.title : summary.rank.title,
    summary.rank.title,
  );
});

test('rankForCount が全段階で称号を返す', async () => {
  const { rankForCount } = await missions;
  assert.deepEqual(rankForCount(0), { title: '見習い観測員', nextThreshold: 3 });
  assert.deepEqual(rankForCount(2), { title: '見習い観測員', nextThreshold: 3 });
  assert.deepEqual(rankForCount(3), { title: '軌道航法士', nextThreshold: 6 });
  assert.deepEqual(rankForCount(5), { title: '軌道航法士', nextThreshold: 6 });
  assert.deepEqual(rankForCount(6), { title: '太陽系探査官', nextThreshold: 9 });
  assert.deepEqual(rankForCount(8), { title: '太陽系探査官', nextThreshold: 9 });
  assert.deepEqual(rankForCount(9), { title: '外縁開拓者', nextThreshold: 10 });
  assert.deepEqual(rankForCount(10), { title: '太陽系グランドマスター', nextThreshold: null });
  assert.equal(rankForCount(99).title, '太陽系グランドマスター');
  assert.equal(rankForCount(-3).title, '見習い観測員');
  assert.equal(rankForCount(Number.NaN).title, '見習い観測員');
});

// ---- snapshot.mjs ------------------------------------------------------------

test('formatDistanceLabel が距離の範囲ごとに整形する', async () => {
  const { formatDistanceLabel } = await snapshot;
  assert.equal(formatDistanceLabel(0.000028, 4200), '約 4,200 km');
  assert.equal(formatDistanceLabel(0.0026, 384000), '約 38.4 万 km');
  assert.equal(formatDistanceLabel(0.008, 1200000), '約 120 万 km');
  assert.equal(formatDistanceLabel(1.42, 212000000), '約 1.42 AU（2.12 億 km）');
  assert.equal(formatDistanceLabel(0.05, 7479893), '約 0.05 AU（0.07 億 km）');
  assert.equal(formatDistanceLabel(30.07, 4498440000), '約 30.1 AU（44.98 億 km）');
  assert.equal(formatDistanceLabel(Number.NaN, Number.NaN), '太陽系俯瞰');
  assert.equal(formatDistanceLabel(undefined, undefined), '太陽系俯瞰');
  assert.equal(formatDistanceLabel(-1, -1), '太陽系俯瞰');
});

test('formatSnapshotOverlay が実暦とモデル時刻を切り替える', async () => {
  const { formatSnapshotOverlay } = await snapshot;
  const now = new Date(2026, 11, 6, 14, 5, 0);

  const ephemeris = formatSnapshotOverlay({
    mode: 'telescope', title: '金星', subtitle: '望遠鏡ビュー',
    distanceAU: 1.42, distanceKm: 212000000,
    calendarLabel: '2026年12月6日', elapsedDays: 120, ephemerisOn: true,
  }, now);
  assert.equal(ephemeris.heading, '望遠鏡 — 金星');
  assert.equal(ephemeris.subheading, '望遠鏡ビュー');
  assert.equal(ephemeris.timeText, '実暦 2026年12月6日');
  assert.equal(ephemeris.distanceText, '約 1.42 AU（2.12 億 km）');
  assert.equal(ephemeris.capturedAtText, '2026年12月6日 14:05');
  assert.equal(ephemeris.creditText, '星巡り — 幻想太陽系');

  const modeled = formatSnapshotOverlay({
    mode: 'geocentric', title: '金星', calendarLabel: '2026年12月6日',
    elapsedDays: 365, ephemerisOn: false,
  }, now);
  assert.equal(modeled.heading, '地球中心（天動説視点）— 金星');
  assert.equal(modeled.timeText, 'モデル時刻 +365 日');

  // 負の経過日数では記号を重ねず、マイナス表記にする。
  const backward = formatSnapshotOverlay({
    mode: 'body', title: '地球', elapsedDays: -6, ephemerisOn: false,
  }, now);
  assert.equal(backward.timeText, 'モデル時刻 -6 日');
  assert.equal(
    formatSnapshotOverlay({ mode: 'body', elapsedDays: 0, ephemerisOn: false }, now).timeText,
    'モデル時刻 +0 日',
  );

  assert.equal(formatSnapshotOverlay({ mode: 'overview' }, now).heading, '太陽系（真上ビュー）');
  assert.equal(
    formatSnapshotOverlay({ mode: 'body', title: '土星', en: 'SATURN' }, now).heading,
    '土星  SATURN',
  );
  assert.equal(
    formatSnapshotOverlay({ mode: 'interior', title: '地球' }, now).heading,
    '地球 内部断面',
  );
});

test('buildSnapshotFilename が ASCII 安全な名前を返す', async () => {
  const { buildSnapshotFilename } = await snapshot;
  const now = new Date(2026, 11, 6, 14, 5, 9);
  const name = buildSnapshotFilename({ bodyId: 'halley', mode: 'comet', title: 'ハレー彗星' }, now);
  assert.equal(name, 'hoshimeguri-halley-20261206-140509.png');
  assert.match(name, /^[a-z0-9.-]+$/);

  const fallback = buildSnapshotFilename({ bodyId: '', mode: '', title: '太陽系' }, now);
  assert.equal(fallback, 'hoshimeguri-solar-20261206-140509.png');

  const noisy = buildSnapshotFilename({ bodyId: '小惑星 帯#1', mode: 'overview' }, now);
  assert.match(noisy, /^[a-z0-9.-]+\.png$/);
});

// ---- small-bodies-data.mjs --------------------------------------------------

test('小天体データが 3 天体で妥当な値を持つ', async () => {
  const { SMALL_BODIES, SMALL_BODY_BY_ID, ASTEROID_BELT_COUNTS } = await smallBodies;
  assert.equal(SMALL_BODIES.length, 3);
  assert.deepEqual(SMALL_BODIES.map(body => body.id), ['ceres', 'pluto', 'halley']);
  assert.equal(SMALL_BODY_BY_ID.halley.name, 'ハレー彗星');

  for (const body of SMALL_BODIES) {
    assert.ok(body.km > 0);
    assert.ok(body.a > 1);
    assert.ok(body.e >= 0 && body.e < 1);
    assert.ok(body.period > 0);
    assert.equal(body.shape.length, 3);
    assert.ok(body.facts.length >= 3);
    assert.match(body.color, /^#[0-9a-f]{6}$/i);
  }
  assert.ok(Math.abs(SMALL_BODY_BY_ID.ceres.km - 469.7) < 1e-6);
  assert.ok(Math.abs(SMALL_BODY_BY_ID.pluto.km - 1188.3) < 1e-6);
  assert.ok(Math.abs(SMALL_BODY_BY_ID.halley.e - 0.9671) < 1e-6);

  assert.deepEqual({ ...ASTEROID_BELT_COUNTS }, { ultra: 2200, high: 1600, mid: 1000, lite: 450 });
});

test('高離心率ケプラー方程式の解が 1e-9 以内で一致する', async () => {
  const { solveHighEccentricAnomaly } = await smallBodies;
  const e = 0.9671;
  const normalize = mean => {
    let m = ((mean % TAU) + TAU) % TAU;
    if (m > Math.PI) m -= TAU;
    return m;
  };
  for (let index = 0; index <= 400; index++) {
    const mean = (TAU * index) / 400;
    const E = solveHighEccentricAnomaly(mean, e);
    const residual = Math.abs(E - e * Math.sin(E) - normalize(mean));
    assert.ok(residual < 1e-9, `M=${mean} で残差 ${residual}`);
  }
  // 近日点直後（M が小さい領域）を細かく確認する。
  for (let index = 1; index <= 200; index++) {
    const mean = index * 1e-4;
    const E = solveHighEccentricAnomaly(mean, e);
    assert.ok(Math.abs(E - e * Math.sin(E) - mean) < 1e-9, `近日点近傍 M=${mean}`);
  }
  // 低離心率でも同じ関数が使える。
  const lowE = 0.0758;
  const E = solveHighEccentricAnomaly(1.234, lowE);
  assert.ok(Math.abs(E - lowE * Math.sin(E) - 1.234) < 1e-12);
});

test('近日点・遠日点の距離が軌道要素と一致する', async () => {
  const { SMALL_BODY_BY_ID } = await smallBodies;
  const perihelion = body => body.a * (1 - body.e);
  const aphelion = body => body.a * (1 + body.e);
  near(perihelion(SMALL_BODY_BY_ID.ceres), 2.557, 0.01, 'ケレス近日点');
  near(aphelion(SMALL_BODY_BY_ID.ceres), 2.978, 0.01, 'ケレス遠日点');
  near(perihelion(SMALL_BODY_BY_ID.pluto), 29.66, 0.05, '冥王星近日点');
  near(aphelion(SMALL_BODY_BY_ID.pluto), 49.31, 0.05, '冥王星遠日点');
  near(perihelion(SMALL_BODY_BY_ID.halley), 0.586, 0.01, 'ハレー近日点');
  near(aphelion(SMALL_BODY_BY_ID.halley), 35.08, 0.05, 'ハレー遠日点');
});

test('軌道サンプルが配列で、距離が近日点から遠日点に収まる', async () => {
  const { sampleSmallBodyOrbit, SMALL_BODY_BY_ID } = await smallBodies;
  for (const id of ['ceres', 'pluto', 'halley']) {
    const body = SMALL_BODY_BY_ID[id];
    const points = sampleSmallBodyOrbit(body, 240);
    assert.equal(points.length, 240);
    const q = body.a * (1 - body.e);
    const Q = body.a * (1 + body.e);
    let minR = Infinity;
    let maxR = 0;
    for (const [x, y, z] of points) {
      const r = Math.hypot(x, y, z);
      minR = Math.min(minR, r);
      maxR = Math.max(maxR, r);
    }
    near(minR, q, 0.02, `${id} 最小距離`);
    near(maxR, Q, 0.02, `${id} 最大距離`);
  }
});

test('halleyPerihelionDays が尾の見ごろを返す', async () => {
  const { halleyPerihelionDays, smallBodyPositionAt, computeCometTailState, SMALL_BODY_BY_ID } = await smallBodies;
  const halley = SMALL_BODY_BY_ID.halley;
  for (const ephemerisOn of [false, true]) {
    const day = halleyPerihelionDays(ephemerisOn);
    assert.ok(Number.isFinite(day));
    const r = Math.hypot(...smallBodyPositionAt(halley, day, ephemerisOn));
    assert.ok(r >= 0.58 && r <= 0.85, `ephemerisOn=${ephemerisOn} の距離 ${r}`);
    const state = computeCometTailState(smallBodyPositionAt(halley, day, ephemerisOn));
    assert.ok(state.activity > 0.85, `activity ${state.activity}`);
    assert.ok(state.ionLengthAU > 0.5);
  }
});

test('computeCometTailState が反太陽方向と活動度を返す', async () => {
  const { computeCometTailState } = await smallBodies;
  const pos = [2, -1, 0.5];
  const r = Math.hypot(...pos);
  const state = computeCometTailState(pos);

  assert.ok(state.active);
  assert.equal(state.statusLabel, '太陽に近づき、氷が昇華して尾が伸びています');
  const dot = (pos[0] * state.antiSolarDir[0] + pos[1] * state.antiSolarDir[1] + pos[2] * state.antiSolarDir[2]) / r;
  assert.ok(dot > 0.9999, `反太陽方向の一致度 ${dot}`);
  near(Math.hypot(...state.antiSolarDir), 1, 1e-12, '反太陽方向の長さ');
  near(state.dustLengthAU, state.ionLengthAU * 0.68, 1e-9, 'ダストの尾の長さ');
  assert.deepEqual(state.dustDir, state.antiSolarDir, '前位置がなければ同じ向き');

  const tilted = computeCometTailState([2, -1, 0.5], [1.9, -1.02, 0.49]);
  near(Math.hypot(...tilted.dustDir), 1, 1e-9, 'ダスト方向の長さ');
  const dustDot = (tilted.dustDir[0] * state.antiSolarDir[0]
    + tilted.dustDir[1] * state.antiSolarDir[1]
    + tilted.dustDir[2] * state.antiSolarDir[2]);
  assert.ok(dustDot > 0.9 && dustDot < 1, `ダストの尾は少し傾く ${dustDot}`);

  const far = computeCometTailState([36, 0, 0]);
  assert.equal(far.active, false);
  assert.equal(far.activity, 0);
  assert.equal(far.ionLengthAU, 0);
  assert.equal(far.comaScale, 1);
  assert.equal(far.statusLabel, '太陽から遠く、凍った核のまま旅しています');
});

test('smallBodyReadings が観察メモを返す', async () => {
  const { smallBodyReadings, SMALL_BODY_BY_ID, smallBodyPositionAt } = await smallBodies;
  const ceres = SMALL_BODY_BY_ID.ceres;
  const readings = smallBodyReadings(ceres, smallBodyPositionAt(ceres, 0));
  assert.ok(Array.isArray(readings));
  const labels = readings.map(entry => entry[0]);
  for (const label of ['平均半径', '軌道長半径', '公転周期', '太陽からの現在距離']) {
    assert.ok(labels.includes(label), `${label} がありません`);
  }
  for (const entry of readings) {
    assert.equal(entry.length, 2);
    assert.equal(typeof entry[1], 'string');
    assert.ok(entry[1].length > 0);
  }
  assert.deepEqual(smallBodyReadings(null, [0, 0, 0]), []);
});

test('小惑星帯の種が決定論的で範囲内に収まる', async () => {
  const { generateAsteroidBeltSeeds } = await smallBodies;
  const first = generateAsteroidBeltSeeds(120, 12345);
  const second = generateAsteroidBeltSeeds(120, 12345);
  assert.deepEqual(first, second);
  assert.equal(first.length, 120);

  const other = generateAsteroidBeltSeeds(120, 999);
  assert.notDeepEqual(first, other);

  for (const seed of first) {
    assert.ok(seed.a >= 2.1 && seed.a <= 3.3, `a=${seed.a}`);
    assert.ok(seed.e >= 0 && seed.e <= 0.14);
    assert.ok(Math.abs(seed.incRad) <= (11 * Math.PI) / 180 + 1e-12);
    assert.ok(seed.angle0 >= 0 && seed.angle0 < TAU);
    assert.ok(seed.size > 0);
    assert.ok(seed.shade > 0 && seed.shade <= 1);
    near(seed.angularSpeed, TAU / (365.256 * seed.a ** 1.5), 1e-15, '公転の角速度');
  }
  assert.deepEqual(generateAsteroidBeltSeeds(0), []);
});

// ---- 禁止語の検査 -----------------------------------------------------------

const BANNED = [
  '岩石惑星', '天王星型惑星', '恒星自転周期', '親惑星', '逆行', '太陽日', '実密度',
  '粘り気', '流路', '位相', '画像モザイク', 'モザイク', '全球地図', 'カッシーニISS',
  'localStorage', '焦点',
];

test('新規 3 モジュールに禁止語と保存領域の語が含まれない', () => {
  const files = ['missions.mjs', 'snapshot.mjs', 'small-bodies-data.mjs'];
  for (const file of files) {
    const source = readFileSync(join(APP, file), 'utf8');
    for (const word of BANNED) {
      assert.ok(!source.includes(word), `${file} に禁止語「${word}」が含まれています`);
    }
  }
});

// ---- 第2段階: 3D 描画・ミッション帳・撮影の統合契約 ----

test('index.html に撮影・ミッション帳・小天体の UI がそろっている', () => {
  const html = readFileSync(join(APP, 'index.html'), 'utf8');
  for (const id of [
    'snapshot-btn', 'mission-open', 'mission-badge', 'mission-dialog', 'mission-toast',
    'snapshot-flash', 'mission-close', 'mission-list', 'mission-rank',
    'mission-progress-text', 'mission-progress-fill', 'mission-visit-summary',
    'small-bodies-toggle', 'small-bodies-panel', 'sb-belt-toggle', 'sb-orbits-toggle',
    'sb-outer-toggle', 'sb-go-ceres', 'sb-go-pluto', 'sb-go-halley',
    'sb-halley-perihelion', 'sb-halley-status', 'sb-off',
  ]) {
    assert.match(html, new RegExp(`id="${id}"`), `#${id} がありません`);
  }
  assert.match(html, /id="small-bodies-toggle"[^>]*aria-pressed="false"/);
  // 真上ツールの既存チップは 6 個ちょうど。小天体ボタンは外側に置く。
  const tools = /<div id="overview-tools"[^>]*>([\s\S]*?)<\/div>/.exec(html);
  assert.ok(tools, 'overview-tools がありません');
  const chips = tools[1].match(/class="chip"/g) ?? [];
  assert.equal(chips.length, 6, `真上ツールのチップ数が ${chips.length} です`);
  assert.equal((html.match(/id="small-bodies-toggle"/g) ?? []).length, 1);
  assert.match(html, /<h3>探査ミッション帳・撮影<\/h3>/);
  assert.match(html, /<h3>準惑星・小惑星帯・ハレー彗星<\/h3>/);
  assert.match(html, /このページを開いている間だけ保持されます/);
});

test('viewer が撮影・小天体の公開 API を持つ', () => {
  const viewer = readFileSync(join(APP, 'viewer.mjs'), 'utf8');
  for (const pattern of [
    /captureSnapshot/, /getSnapshotMeta/, /setSmallBodies/, /jumpHalleyPerihelion/,
    /onSmallBodiesChange/, /onMissionEvent/, /composeSnapshotCanvas/,
    /renderer\.render\(scene, camera\);\s*\n\s*\/\//,
  ]) {
    assert.match(viewer, pattern);
  }
});

test('world が小天体を統合し、比較の語を含まない', () => {
  const world = readFileSync(join(APP, 'world.mjs'), 'utf8');
  assert.match(world, /createSmallBodies/);
  assert.match(world, /getSmallBodyPositions/);
  assert.match(world, /setSmallBodies/);
  assert.equal(/comparison/i.test(world), false, 'world.mjs に比較の語が混ざっています');
});

test('credits.html に JPL Small-Body Database と既存の近似位置の出典が残る', () => {
  const credits = readFileSync(join(__dirname, '..', '..', 'site', 'credits.html'), 'utf8');
  assert.match(credits, /JPL Small-Body Database/);
  assert.match(credits, /JPL Approximate Positions of the Major Planets \(1800–2050\)/);
});

test('全 .mjs と index.html の版識別子が 20261206-interplanetary で統一され、禁止語がない', () => {
  const { readdirSync } = require('node:fs');
  const allBanned = [...BANNED, '焦点'];
  const files = readdirSync(APP);
  for (const file of files) {
    if (!(file.endsWith('.mjs') || file === 'index.html' || file === 'app.css')) continue;
    const source = readFileSync(join(APP, file), 'utf8');
    for (const word of allBanned) {
      assert.ok(!source.includes(word), `${file} に禁止語「${word}」が含まれています`);
    }
    assert.ok(!source.includes('localStorage'), `${file} が保存領域の語を含んでいます`);
  }
  for (const file of files.filter(name => name.endsWith('.mjs'))) {
    const source = readFileSync(join(APP, file), 'utf8');
    for (const match of source.matchAll(/from\s+'([^']+)'/g)) {
      const spec = match[1];
      if (!spec.startsWith('.')) continue;
      assert.equal(
        spec,
        `${spec.replace(/[?#].*$/, '')}?v=20261206-interplanetary`,
        `${file} の import 版指定が不一致: ${spec}`,
      );
    }
  }
  const html = readFileSync(join(APP, 'index.html'), 'utf8');
  assert.match(html, /href="\.\/app\.css\?v=20261206-interplanetary"/);
  assert.match(html, /src="\.\/app\.mjs\?v=20261206-interplanetary"/);
});

// ---- 第5段階: 小天体ラベルの 3D 投影・地球中心モードの惑星ラベル ----

test('world.mjs の getSmallBodyPositions が 3D シーン座標も返す', () => {
  const world = readFileSync(join(APP, 'world.mjs'), 'utf8');
  const block = /getSmallBodyPositions\(\)\s*\{([\s\S]*?)\n\s{4}\},/.exec(world);
  assert.ok(block, 'getSmallBodyPositions が見つかりません');
  assert.match(block[1], /position:\s*model\.position/, 'position が返却に含まれていません');
  assert.match(block[1], /au:\s*\[model\.au\.x/, '2D フォールバック用の au が消えています');
  assert.match(block[1], /accent:/, 'accent が消えています');
});

test('viewer.mjs の updateMarkers が小天体にも 3D カメラ投影を適用する', () => {
  const viewer = readFileSync(join(APP, 'viewer.mjs'), 'utf8');
  const block = /function updateMarkers\(\)\s*\{([\s\S]*?)\n {2}\}/.exec(viewer);
  assert.ok(block, 'updateMarkers が見つかりません');
  const body = block[1];
  // 9 天体と小天体で同じ投影式を使う（.project(camera) が 2 回）。
  assert.equal((body.match(/\.project\(camera\)/g) ?? []).length, 2,
    '小天体側の投影が惑星と同じ式になっていません');
  assert.match(body, /screen\.copy\(item\.position\)\.project\(camera\)/);
  assert.match(body, /screen:\s*mark/, '投影結果が screen として渡されていません');
  assert.ok(!body.includes('outerScale'), '手計算の縮尺補正が残っています');
});

test('orbit-chart.mjs が地球中心モードで外惑星ラベルを出し、小天体は投影済み座標を使う', () => {
  const chart = readFileSync(join(APP, 'orbit-chart.mjs'), 'utf8');
  // 地球中心モードでは i <= 4 の制限を外し、木星（i=5）・土星（i=6）も表示する。
  assert.match(
    chart,
    /const show = opacity > \.015 && mark && \(!overview \|\| !inner \|\| geocentric \|\| i <= 4\)/,
  );
  const small = /function presentSmallBodies\(([\s\S]*?)\n {2}\}/.exec(chart);
  assert.ok(small, 'presentSmallBodies が見つかりません');
  const body = small[0];
  assert.match(body, /item\.screen/, '投影済みの screen 座標を使っていません');
  assert.match(body, /item\.screen === null/, 'カメラ背面のスキップがありません');
  assert.match(body, /projectFlat\(item\.au\)/, '2D フォールバックが残っていません');
  assert.match(body, /text-anchor/, '右端でラベルが見切れる対策がありません');
  assert.ok(!body.includes('outerScale'), '手計算の縮尺補正が残っています');
});

test('small-bodies.mjs が構文を通し、要求された API と要素を持つ', () => {
  const { spawnSync } = require('node:child_process');
  const result = spawnSync(process.execPath, ['--check', join(APP, 'small-bodies.mjs')], { encoding: 'utf8' });
  assert.equal(result.status, 0, result.stderr);
  const source = readFileSync(join(APP, 'small-bodies.mjs'), 'utf8');
  for (const pattern of [
    /export function createSmallBodies/, /ASTEROID_BELT_COUNTS/,
    /generateAsteroidBeltSeeds/, /setDrawRange/, /uDays/,
    /computeCometTailState/, /ionTail|ion\b/, /dustTail|dust\b/,
    /fixedOpacity/, /setQuality/, /getState/, /dispose/,
  ]) {
    assert.match(source, pattern);
  }
  for (const word of [...BANNED, '焦点']) {
    assert.ok(!source.includes(word), `small-bodies.mjs に禁止語「${word}」`);
  }
  assert.ok(!source.includes('localStorage'));
});

