'use strict';

// app13 Phase 2 第1段階: 光速パルス・移動時間・ケプラー第2法則・3Dチルト・名所データの
// Three.js 非依存ユニットテスト。外部APIやブラウザは使わない。
// 実行: node --test scripts/tests/app13-phase2.test.cjs

const test = require('node:test');
const assert = require('node:assert/strict');
const { readFileSync, readdirSync } = require('node:fs');
const { join } = require('node:path');

const light = import('../../site/app13/light-travel.mjs');
const landmarks = import('../../site/app13/landmarks-data.mjs');
const bodies = import('../../site/app13/bodies.mjs');
const moons = import('../../site/app13/moons.mjs');

const APP = join(__dirname, '..', '..', 'site', 'app13');
const near = (actual, expected, tolerance, label) => {
  assert.ok(
    Math.abs(actual - expected) <= tolerance,
    `${label}: ${actual} と ${expected} の差が許容 ${tolerance} を超えています`
  );
};

test('光速の定数とパルス半径が物理値に合う', async () => {
  const {
    LIGHT_KM_PER_SEC, LIGHT_AU_PER_SEC, LIGHT_PULSE_MAX_AU, LIGHT_SPEED_SCALES,
    lightPulseRadiusAU,
  } = await light;

  near(LIGHT_KM_PER_SEC, 299792.458, 1e-9, 'LIGHT_KM_PER_SEC');
  assert.deepEqual([...LIGHT_SPEED_SCALES], [1, 60, 600]);
  assert.equal(LIGHT_PULSE_MAX_AU, 32);

  // 1 AU を光が進む時間は約 499 秒（8分19秒）。
  near(1 / LIGHT_AU_PER_SEC, 499, 2, '1AU秒');
  near(lightPulseRadiusAU(499, 1), 1, 0.005, '499秒で1AU');
  // 60 倍速で 1 秒進めると約 0.12 AU。
  near(lightPulseRadiusAU(1, 60), 0.12, 0.005, '60倍で1秒');
  near(lightPulseRadiusAU(10, 600), 12, 0.05, '600倍で10秒');
  // 負の経過時間は 0、上限はクランプ。
  assert.equal(lightPulseRadiusAU(-5, 60), 0);
  assert.equal(lightPulseRadiusAU(1e9, 600), LIGHT_PULSE_MAX_AU);
});

test('移動時間メーターが4手段を厳密な単調増加で返す', async () => {
  const { computeTravelTimes, TRAVEL_MODES, formatDistanceAU } = await light;

  assert.equal(TRAVEL_MODES.length, 4);
  assert.deepEqual(TRAVEL_MODES.map(mode => mode.id), ['light', 'voyager', 'jet', 'shinkansen']);

  const earth = computeTravelTimes('sun', 'earth', 0);
  assert.ok(earth, '太陽〜地球が null');
  assert.ok(earth.distanceAU >= 0.98 && earth.distanceAU <= 1.02, `距離 ${earth.distanceAU}`);
  assert.match(formatDistanceAU(1), /^1\.00 AU（約1\.5億 km）$/);

  for (const row of earth.rows) {
    assert.ok(row.seconds > 0, `${row.id} の所要時間が正でない`);
    assert.ok(row.label.length > 0, `${row.id} のラベルが空`);
  }
  for (let i = 1; i < earth.rows.length; i++) {
    assert.ok(
      earth.rows[i - 1].seconds < earth.rows[i].seconds,
      `${earth.rows[i - 1].id} < ${earth.rows[i].id} になっていない`
    );
  }

  // 同一天体は距離 0、不明IDは null。
  assert.equal(computeTravelTimes('mars', 'mars', 0).distanceAU, 0);
  assert.equal(computeTravelTimes('mars', 'nope', 0), null);
  assert.equal(computeTravelTimes('nope', 'mars', 0), null);
});

test('光の到達時間が海王星で約4時間10分になる', async () => {
  const { computeTravelTimes, formatDurationSeconds, lightWaveEvents } = await light;

  assert.equal(formatDurationSeconds(0), '0秒');
  assert.equal(formatDurationSeconds(499), '8分19秒');
  assert.equal(formatDurationSeconds(15000), '4時間10分');

  const neptune = computeTravelTimes('sun', 'neptune', 0);
  assert.ok(neptune.distanceAU > 29.8 && neptune.distanceAU < 30.4, `距離 ${neptune.distanceAU}`);
  assert.match(neptune.rows[0].label, /^4時間1[01]分$/, neptune.rows[0].label);

  const events = lightWaveEvents(0);
  assert.equal(events.length, 8);
  for (let i = 1; i < events.length; i++) {
    assert.ok(events[i - 1].distanceAU <= events[i].distanceAU, '距離の昇順になっていない');
  }
  assert.equal(events[0].id, 'mercury');
  assert.equal(events.at(-1).id, 'neptune');
  for (const event of events) {
    assert.ok(event.seconds > 0 && event.label.length > 0, event.id);
  }
});

test('ケプラー第2法則: 同じ日数の扇形面積が1%未満で一致する', async () => {
  const { computeKeplerSectors, KEPLER_PRESETS } = await light;
  assert.equal(KEPLER_PRESETS.mercury, 10);
  assert.equal(KEPLER_PRESETS.saturn, 700);

  for (const id of ['mercury', 'mars', 'earth']) {
    const result = computeKeplerSectors(id, 0);
    assert.ok(result, `${id} が null`);
    assert.equal(result.body, id);
    assert.equal(result.sectors.length, 4);
    assert.ok(result.maxAreaDiffRatio < 0.01, `${id} の面積誤差 ${result.maxAreaDiffRatio}`);
    const roles = result.sectors.map(sector => sector.role);
    assert.ok(roles.includes('perihelion'), `${id} に近日点の扇形がない`);
    assert.ok(roles.includes('aphelion'), `${id} に遠日点の扇形がない`);
    for (const sector of result.sectors) {
      assert.equal(sector.pointsAU.length, 25);
      assert.ok(sector.areaAU2 > 0 && sector.arcLengthAU > 0, `${id}:${sector.index}`);
      assert.ok(sector.endDays > sector.startDays, `${id}:${sector.index}`);
      for (const point of sector.pointsAU) {
        assert.equal(point.length, 3);
        assert.ok(point.every(Number.isFinite), `${id}:${sector.index} の点が数値でない`);
      }
    }
  }

  // 近日点の弧は遠日点の弧より 1.35 倍以上長い（近くで速く、遠くで遅い）。
  const mercury = computeKeplerSectors('mercury', 0);
  const peri = mercury.sectors.find(sector => sector.role === 'perihelion');
  const aphe = mercury.sectors.find(sector => sector.role === 'aphelion');
  assert.ok(
    peri.arcLengthAU >= aphe.arcLengthAU * 1.35,
    `近日点 ${peri.arcLengthAU} / 遠日点 ${aphe.arcLengthAU}`
  );
  assert.ok(peri.avgRadiusAU < aphe.avgRadiusAU, '近日点の平均距離が遠日点より遠い');

  assert.equal(computeKeplerSectors('sun', 0), null);
  assert.equal(computeKeplerSectors('nope', 0), null);
});

test('ケプラー固定基準: baseDays を変えても扇形の座標が動かない', async () => {
  const { computeKeplerSectors } = await light;
  for (const id of ['mercury', 'mars', 'earth', 'saturn']) {
    const reference = computeKeplerSectors(id, 0);
    assert.ok(reference, `${id} が null`);
    for (const days of [30, 137.5, 900]) {
      const moved = computeKeplerSectors(id, days);
      assert.equal(moved.sectors.length, reference.sectors.length);
      for (let index = 0; index < reference.sectors.length; index++) {
        const fixed = reference.sectors[index];
        const other = moved.sectors[index];
        assert.equal(other.startDays, fixed.startDays, `${id}:${index} の開始日がずれた`);
        assert.equal(other.endDays, fixed.endDays, `${id}:${index} の終了日がずれた`);
        assert.deepEqual(other.pointsAU, fixed.pointsAU, `${id}:${index} の座標がずれた`);
      }
    }
  }
});

test('今の扇形: 先端が現在位置に一致し、面積は時刻によらず1%未満', async () => {
  const { computeLiveKeplerSector, KEPLER_PRESETS } = await light;
  const { BODIES, positionAt } = await bodies;
  const byId = new Map(BODIES.map(body => [body.id, body]));

  for (const id of ['mercury', 'earth', 'mars']) {
    const body = byId.get(id);
    const spanDays = KEPLER_PRESETS[id];
    const perihelionOffset = -(body.phase / 360) * body.period;
    // 近日点・中間・遠日点を含む複数時刻で、先端と面積を確かめる。
    const moments = [
      perihelionOffset,
      perihelionOffset + spanDays / 2,
      perihelionOffset + body.period / 4,
      perihelionOffset + body.period / 2,
      perihelionOffset + body.period * 0.37,
    ];
    const areas = [];
    for (const days of moments) {
      const live = computeLiveKeplerSector(id, days, { spanDays });
      assert.ok(live, `${id} の扇形が null`);
      assert.equal(live.body, id);
      assert.equal(live.endDays, days);
      near(live.startDays, days - spanDays, 1e-9, `${id} の開始日`);
      assert.equal(live.spanDays, spanDays);
      assert.equal(live.pointsAU.length, 29);
      const current = positionAt(body, days);
      // 先端は positionAt(body, currentDays) と完全一致する。
      assert.deepEqual([...live.pointsAU.at(-1)], current, `${id} の先端が現在位置とずれた`);
      near(live.currentRadiusAU, Math.hypot(...current), 1e-12, `${id} の現在距離`);
      assert.ok(live.arcLengthAU > 0 && live.avgRadiusAU > 0, `${id} の移動幅`);
      areas.push(live.areaAU2);
    }
    const maxArea = Math.max(...areas);
    const minArea = Math.min(...areas);
    assert.ok((maxArea - minArea) / maxArea < 0.01, `${id} の面積誤差 ${(maxArea - minArea) / maxArea}`);
  }

  // 既定の span はプリセットと同じ。
  assert.equal(computeLiveKeplerSector('mercury', 12).spanDays, KEPLER_PRESETS.mercury);
  assert.equal(computeLiveKeplerSector('sun', 0), null);
  assert.equal(computeLiveKeplerSector('nope', 0), null);
});

test('真上3Dチルト: 0度は既存ビューと一致し、傾けても注視点距離が変わらない', async () => {
  const { computeOverviewTiltPose } = await light;
  const overhead = [12, 180, -7];

  const flat = computeOverviewTiltPose(overhead, 0);
  assert.deepEqual([...flat.cameraAU], overhead);
  assert.deepEqual([...flat.lookAtAU], [12, 0, -7]);
  assert.equal(flat.tiltDeg, 0);

  const tilted = computeOverviewTiltPose(overhead, 45);
  assert.equal(tilted.tiltDeg, 45);
  assert.deepEqual([...tilted.lookAtAU], [12, 0, -7]);
  const radius = Math.hypot(
    tilted.cameraAU[0] - tilted.lookAtAU[0],
    tilted.cameraAU[1] - tilted.lookAtAU[1],
    tilted.cameraAU[2] - tilted.lookAtAU[2]
  );
  near(radius, 180, 1e-6, '注視点からの距離');
  assert.ok(tilted.cameraAU[2] > overhead[2], '傾きで +Z 側へ動いていない');
  near(tilted.cameraAU[1], 180 * Math.cos(Math.PI / 4), 1e-6, 'y');

  // 範囲外は 0..72 にクランプされる。
  assert.equal(computeOverviewTiltPose(overhead, -10).tiltDeg, 0);
  assert.deepEqual([...computeOverviewTiltPose(overhead, -10).cameraAU], overhead);
  assert.equal(computeOverviewTiltPose(overhead, 90).tiltDeg, 72);
  const clamped = computeOverviewTiltPose(overhead, 90);
  assert.ok(clamped.tiltDeg <= 72);
});

test('球面座標変換が SphereGeometry 準拠になる', async () => {
  const { latLonToUnitVector } = await landmarks;
  for (const [lat, lon] of [[0, 0], [90, 0], [-45, 120], [33, -77], [-90, 45]]) {
    const v = latLonToUnitVector(lat, lon);
    near(Math.hypot(...v), 1, 1e-12, `単位長 lat=${lat} lon=${lon}`);
  }
  near(latLonToUnitVector(90, 0)[1], 1, 1e-12, '北極 y');
  near(latLonToUnitVector(0, 0)[0], 1, 1e-12, '赤道0度 x');
  near(latLonToUnitVector(0, -90)[2], 1, 1e-12, '赤道-90度 z');
});

test('isFrontFacing が表裏を判定する', async () => {
  const { isFrontFacing } = await landmarks;
  assert.equal(isFrontFacing([0, 0, 1], [0, 0, 1]), true);
  assert.equal(isFrontFacing([0, 0, 1], [0, 0, -1]), false);
  assert.equal(isFrontFacing([0, 0, 1], [0, 0, 0.05]), false);
  assert.equal(isFrontFacing([0, 0, 1], [0, 0, 0.09]), true);
  assert.equal(isFrontFacing([0, 0, 1], [0, 0, 0.05], 0.01), true);
});

test('名所データが実在の天体・座標範囲・一意なIDになっている', async () => {
  const { LANDMARKS, LANDMARK_BODIES, landmarksFor, hasLandmarks } = await landmarks;
  const { BODIES } = await bodies;
  const { MOONS } = await moons;
  const known = new Set([...BODIES, ...MOONS].map(body => body.id));

  assert.ok(LANDMARKS.length >= 26 && LANDMARKS.length <= 32, `件数 ${LANDMARKS.length}`);
  const ids = new Set();
  for (const item of LANDMARKS) {
    assert.ok(!ids.has(item.id), `重複ID ${item.id}`);
    ids.add(item.id);
    assert.ok(known.has(item.bodyId), `${item.id} の bodyId ${item.bodyId} が実在しない`);
    assert.ok(item.name.length > 0 && item.summary.length > 0, item.id);
    assert.ok(item.kind.length > 0, item.id);
    assert.ok(item.lat >= -90 && item.lat <= 90, `${item.id} の lat`);
    assert.ok(item.lon >= -180 && item.lon <= 180, `${item.id} の lon`);
    if ('ringRadius' in item) assert.ok(item.ringRadius > 1, `${item.id} の ringRadius`);
  }

  // 指定の天体すべてに名所がある。
  for (const id of [
    'sun', 'mercury', 'venus', 'earth', 'mars', 'jupiter', 'saturn', 'uranus', 'neptune',
    'moon', 'phobos', 'io', 'europa', 'ganymede', 'callisto', 'mimas', 'enceladus',
    'tethys', 'titan', 'iapetus', 'triton',
  ]) {
    assert.equal(hasLandmarks(id), true, `${id} に名所がない`);
    assert.ok(landmarksFor(id).length > 0, id);
  }
  assert.equal(hasLandmarks('nope'), false);
  assert.deepEqual([...landmarksFor('nope')], []);
  assert.equal(LANDMARK_BODIES.length, new Set(LANDMARKS.map(item => item.bodyId)).size);

  // 環の名所は ringRadius を持つ。
  const ringGaps = LANDMARKS.filter(item => item.kind === 'ring');
  assert.ok(ringGaps.some(item => item.bodyId === 'saturn' && item.ringRadius === 1.98));
  assert.ok(ringGaps.some(item => item.bodyId === 'uranus' && item.ringRadius === 1.92));
});

test('新規モジュールに禁止語・localStorage が含まれない', () => {
  const banned = [
    '岩石惑星', '天王星型惑星', '恒星自転周期', '親惑星', '逆行',
    '太陽日', '実密度', '粘り気', '流路', '位相', '画像モザイク', 'モザイク',
    '全球地図', 'カッシーニISS',
  ];
  for (const name of ['light-travel.mjs', 'landmarks-data.mjs']) {
    const text = readFileSync(join(APP, name), 'utf8');
    for (const word of banned) assert.ok(!text.includes(word), `${name} に「${word}」が含まれています`);
    assert.ok(!text.includes('localStorage'), `${name} が localStorage を使っています`);
    assert.match(text, /\.mjs\?v=20261206-interplanetary/, `${name} の相対importに版識別子がない`);
  }
});

// ---- 第3段階: 名所ピン・任意2天体比較・統一バージョンの契約テスト ----

const { spawnSync } = require('node:child_process');

const appRead = name => readFileSync(join(APP, name), 'utf8');
const BANNED = [
  '岩石惑星', '天王星型惑星', '恒星自転周期', '親惑星', '逆行',
  '太陽日', '実密度', '粘り気', '流路', '位相', '画像モザイク', 'モザイク',
  '全球地図', 'カッシーニISS',
];

test('landmarks.mjs と overview-effects.mjs が構文を通し、投影・演出の入口を持つ', () => {
  for (const name of ['landmarks.mjs', 'overview-effects.mjs']) {
    const result = spawnSync(process.execPath, ['--check', join(APP, name)], { encoding: 'utf8' });
    assert.equal(result.status, 0, `${name}: ${result.stderr}`);
  }
  const landmarks = appRead('landmarks.mjs');
  assert.match(landmarks, /export function projectLandmarks/);
  assert.match(landmarks, /landmarksFor/);
  assert.match(landmarks, /isInCutWedge/);
  assert.match(landmarks, /ringRadius/);
  assert.match(landmarks, /import .*landmarks-data\.mjs\?v=20261206-interplanetary/);

  const effects = appRead('overview-effects.mjs');
  assert.match(effects, /export function createOverviewEffects/);
  assert.match(effects, /computeKeplerSectors/);
});

test('comparisonBodyCaption が任意の相手との倍率を返す', async () => {
  const { comparisonBodyCaption, comparisonCaption } = await import('../../site/app13/comparison-layout.mjs');
  assert.equal(comparisonBodyCaption('木星', 69911, '地球', 6371), comparisonCaption('木星', 69911));
  assert.equal(comparisonBodyCaption('太陽', 695700, '木星', 69911), '太陽の直径は木星の約10倍');
  assert.equal(comparisonBodyCaption('月', 1737.4, '火星', 3389.5), '月の直径は火星の約0.5倍');
  assert.equal(comparisonBodyCaption('月', 1737.4, '木星', 69911), '月の直径は木星の約1/40');
  assert.equal(comparisonBodyCaption('火星', 3389.5, '火星', 3389.5), '火星と火星はほぼ同じ大きさ');
  assert.match(comparisonBodyCaption('フォボス', 11.08, '地球', 6371), /^フォボスの直径は地球の約1\/\d+$/);
});

test('名所ピンと比較セレクタの HTML 要素がそろっている', () => {
  const html = appRead('index.html');
  assert.match(html, /<div id="landmark-pins" class="landmark-pins" aria-hidden="true"><\/div>/);
  assert.match(html, /id="landmark-toggle"[^>]*aria-pressed="false"[^>]*hidden/);
  assert.match(html, /id="landmark-card"[^>]*hidden/);
  for (const id of ['landmark-name', 'landmark-kind', 'landmark-coords', 'landmark-summary', 'landmark-note', 'landmark-close']) {
    assert.match(html, new RegExp(`id="${id}"`), `#${id} がありません`);
  }
  assert.match(html, /id="compare-bar"[^>]*hidden/);
  assert.match(html, /<select id="compare-select" aria-label="比較する天体"><\/select>/);
  // 真上ビューの既存 UI も残っている。
  for (const id of ['pulse-toggle', 'travel-toggle', 'tilt-toggle', 'kepler-toggle', 'pulse-panel', 'travel-panel', 'tilt-panel', 'kepler-panel']) {
    assert.match(html, new RegExp(`id="${id}"`), `#${id} がありません`);
  }
});

test('viewer が名所ピンと比較相手の公開 API を持つ', () => {
  const viewer = appRead('viewer.mjs');
  for (const pattern of [
    /setComparisonTarget\(/,
    /setLandmarks\(/,
    /toggleLandmarks/,
    /onLandmarksChange/,
    /onLandmarkPins/,
    /onCompareChange/,
    /projectLandmarks\(/,
    /comparisonBodyCaption/,
    /setBody\?\.\(/,
  ]) {
    assert.match(viewer, pattern);
  }
  // world には比較という語を一切入れない（既存契約）。
  assert.doesNotMatch(appRead('world.mjs'), /comparison/i);
});

test('地球と比較: 開くたびに既定の相手（地球・地球観察時は月）から始まる', () => {
  const viewer = appRead('viewer.mjs');
  // 開いた瞬間だけ既定へリセットし、ON のままの切替は邪魔しない。
  assert.match(viewer, /const wasOn = compareOn/);
  assert.match(viewer, /if \(compareOn && !wasOn\) \{/);
  assert.match(
    viewer,
    /setComparisonTarget\(visit\.model\.body\.id === 'earth' \? 'moon' : 'earth'\)/,
  );
  // 比較中の上部セレクタによる切り替えは従来どおり維持する。
  assert.match(appRead('app.mjs'), /setComparisonTarget\?\.\(compareSelect\.value\)/);
});

test('app.mjs / index.html / 名所モジュールに禁止語と localStorage がない', () => {
  for (const name of ['app.mjs', 'index.html', 'landmarks.mjs', 'landmarks-data.mjs']) {
    const text = appRead(name);
    for (const word of BANNED) assert.ok(!text.includes(word), `${name} に「${word}」が含まれています`);
    assert.ok(!text.includes('localStorage'), `${name} が localStorage を使っています`);
  }
});

test('全 .mjs の相対 import と index.html が ?v=20261206-interplanetary で揃う', () => {
  const spec = /(['"])(\.\/[A-Za-z0-9._-]+\.mjs)(\?[^'"]*)?\1/g;
  let count = 0;
  for (const name of readdirSync(APP).filter(file => file.endsWith('.mjs'))) {
    for (const match of appRead(name).matchAll(spec)) {
      count++;
      assert.equal(match[3], '?v=20261206-interplanetary', `${name} の ${match[2]} の版が古いままです`);
    }
  }
  assert.ok(count >= 40, `相対 import が少なすぎます (${count})`);
  const html = appRead('index.html');
  assert.match(html, /href="\.\/app\.css\?v=20261206-interplanetary"/);
  assert.match(html, /src="\.\/app\.mjs\?v=20261206-interplanetary"/);
});
