'use strict';

// app13 地球中心（天動説視点）の純粋計算・HTML 契約テスト。
// Three.js・ブラウザ・外部APIは使わない。
// 実行: node --test scripts/tests/app13-geocentric.test.cjs
const test = require('node:test');
const assert = require('node:assert/strict');
const { readFileSync, readdirSync } = require('node:fs');
const { join } = require('node:path');

const APP = join(__dirname, '..', '..', 'site', 'app13');
const read = name => readFileSync(join(APP, name), 'utf8');
const VERSION_QUERY = '?v=20261206-interplanetary';
const radius = point => Math.hypot(point[0], point[1], point[2]);

const geocentric = import('../../site/app13/geocentric-orbits.mjs');
const bodies = import('../../site/app13/bodies.mjs');
const ephemeris = import('../../site/app13/ephemeris.mjs');

test('geocentricPositionAt: 地球は原点、太陽は円軌道、任意天体は target−earth', async () => {
  const { geocentricPositionAt } = await geocentric;
  const { BODIES, positionAt } = await bodies;

  for (const days of [0, 137, 1000, 3652.5]) {
    assert.deepEqual(geocentricPositionAt('earth', days), [0, 0, 0], `地球 ${days}`);
    const sunRadius = radius(geocentricPositionAt('sun', days));
    assert.ok(sunRadius >= 0.98 && sunRadius <= 1.02, `太陽距離 ${sunRadius} (${days})`);
  }

  const earth = BODIES.find(body => body.id === 'earth');
  const mars = BODIES.find(body => body.id === 'mars');
  const days = 987.5;
  const e = positionAt(earth, days);
  const m = positionAt(mars, days);
  const geo = geocentricPositionAt('mars', days);
  for (let i = 0; i < 3; i++) {
    assert.ok(Math.abs(geo[i] - (m[i] - e[i])) < 1e-12, `火星の差 ${i}`);
  }
});

test('sampleGeocentricTrail: 末尾は現在位置と一致し、金星8年が5枚の花びらを描く', async () => {
  const { sampleGeocentricTrail, geocentricPositionAt } = await geocentric;

  const venus = sampleGeocentricTrail('venus', 2922, { spanDays: 2922 });
  assert.equal(venus.pointsAU.length, 721);
  assert.deepEqual(venus.pointsAU[venus.pointsAU.length - 1], geocentricPositionAt('venus', 2922));
  assert.ok(venus.minRadiusAU < 0.32, `金星の最小距離 ${venus.minRadiusAU}`);
  assert.ok(venus.maxRadiusAU > 1.65, `金星の最大距離 ${venus.maxRadiusAU}`);

  // 地球付近と遠方を複数回往復する（花びらのループ）。
  let nearLoops = 0, farLoops = 0;
  let inside = radius(venus.pointsAU[0]) < 0.32;
  let outside = radius(venus.pointsAU[0]) > 1.65;
  for (const point of venus.pointsAU) {
    const r = radius(point);
    if (!inside && r < 0.32) { nearLoops++; inside = true; }
    else if (inside && r > 0.37) inside = false;
    if (!outside && r > 1.65) { farLoops++; outside = true; }
    else if (outside && r < 1.60) outside = false;
  }
  assert.ok(nearLoops >= 4, `金星の接近回数 ${nearLoops}`);
  assert.ok(farLoops >= 4, `金星の遠方回数 ${farLoops}`);
});

test('sampleGeocentricTrail: 火星15年が接近と遠方を往復する', async () => {
  const { sampleGeocentricTrail } = await geocentric;
  const mars = sampleGeocentricTrail('mars', 5479, { spanDays: 5479 });
  assert.ok(mars.minRadiusAU < 0.65, `火星の最小距離 ${mars.minRadiusAU}`);
  assert.ok(mars.maxRadiusAU > 2.4, `火星の最大距離 ${mars.maxRadiusAU}`);

  let nearLoops = 0, farLoops = 0;
  let inside = radius(mars.pointsAU[0]) < 0.65;
  let outside = radius(mars.pointsAU[0]) > 2.4;
  for (const point of mars.pointsAU) {
    const r = radius(point);
    if (!inside && r < 0.65) { nearLoops++; inside = true; }
    else if (inside && r > 0.90) inside = false;
    if (!outside && r > 2.4) { farLoops++; outside = true; }
    else if (outside && r < 2.2) outside = false;
  }
  assert.ok(nearLoops >= 3, `火星の接近回数 ${nearLoops}`);
  assert.ok(farLoops >= 3, `火星の遠方回数 ${farLoops}`);
});

test('sampleGeocentricSunOrbit: 1年分の太陽軌道が半径1 AU 前後を回る', async () => {
  const { sampleGeocentricSunOrbit } = await geocentric;
  const orbit = sampleGeocentricSunOrbit(1234, { steps: 120 });
  assert.equal(orbit.pointsAU.length, 120);
  for (const point of orbit.pointsAU) {
    const r = radius(point);
    assert.ok(r >= 0.98 && r <= 1.02, `太陽軌道の半径 ${r}`);
  }
  // 1周して始点と終点が近い。
  const first = orbit.pointsAU[0];
  const last = orbit.pointsAU[orbit.pointsAU.length - 1];
  const gap = Math.hypot(first[0] - last[0], first[1] - last[1], first[2] - last[2]);
  assert.ok(gap < 0.06, `太陽軌道の閉じ残り ${gap}`);
});

test('実暦プロバイダと組み合わせると 2003-08-27 の火星地心距離が約0.373 AU', async () => {
  const { geocentricPositionAt } = await geocentric;
  const { dateToJ2000Days, realPositionAt } = await ephemeris;
  const days = dateToJ2000Days('2003-08-27');
  const point = geocentricPositionAt('mars', days, { positionFn: realPositionAt });
  const distance = radius(point);
  assert.ok(Math.abs(distance - 0.373) < 0.02, `火星地心距離 ${distance}`);
});

test('プリセットは5惑星で、指定IDの既定は金星', async () => {
  const { GEOCENTRIC_PRESETS, geocentricPresetFor } = await geocentric;
  assert.deepEqual(Object.keys(GEOCENTRIC_PRESETS), ['venus', 'mars', 'mercury', 'jupiter', 'saturn']);
  assert.equal(geocentricPresetFor('mars').bodyId, 'mars');
  assert.equal(geocentricPresetFor('unknown').id, 'venus');
  assert.equal(GEOCENTRIC_PRESETS.venus.spanDays, 2922);
});

test('index.html に地球中心のトグル・パネル・必須要素がある', () => {
  const html = read('index.html');
  assert.match(html, /id="geocentric-toggle"[^>]*aria-pressed="false"/);
  assert.match(html, /<section id="geocentric-panel"[^>]*hidden>/);
  for (const id of [
    'geocentric-speed-btn', 'geocentric-targets',
    'geocentric-trail-full', 'geocentric-trail-live', 'geocentric-live-reset', 'geocentric-note',
  ]) {
    assert.match(html, new RegExp(`id="${id}"`), `#${id} がありません`);
  }
  // 「太陽中心に戻す」ボタンは廃止（上部トグルとパネルの×で戻す）。
  assert.ok(!html.includes('geocentric-mode-btn'), '#geocentric-mode-btn が残っています');
  // 速度ボタンは未再生時の強調クラス付きで置く。
  assert.match(html, /id="geocentric-speed-btn"[^>]*class="[^"]*is-cta/);
  // 観測ツールは6チップのまま（地球中心は別の行）。
  const tools = /<div id="overview-tools"[^>]*>([\s\S]*?)<\/div>/.exec(html);
  assert.ok(tools, 'overview-tools がありません');
  assert.equal((tools[1].match(/class="chip"/g) ?? []).length, 6);
  assert.match(html, /<h3>地球中心（天動説視点）<\/h3>/);
  // 既定の軌跡チップは「今から描く」が押下状態。
  assert.match(html, /id="geocentric-trail-live"[^>]*aria-pressed="true"/);
  assert.match(html, /id="geocentric-trail-full"[^>]*aria-pressed="false"/);
});

test('真上ビューの初期状態は内惑星の拡大', () => {
  const html = read('index.html');
  assert.match(html, /id="inner-zoom"[^>]*aria-pressed="true"/);
  assert.match(html, /id="inner-zoom"[^>]*>全軌道を表示</);
  const chart = read('orbit-chart.mjs');
  // 初期化直後から内惑星の拡大を反映する。
  assert.match(chart, /let inner = true/);
  assert.match(chart, /syncInnerUi\(\);/);
  assert.match(chart, /inner: \(\) => inner, setInner/);
  // reset は従来どおり全軌道への明示切替。
  assert.match(chart, /reset: \(\) => setInner\(false\)/);
});

test('viewer.mjs の既定・ゆっくり移動・2段階遷移', () => {
  const viewer = read('viewer.mjs');
  // 地球中心の軌跡は既定で live。
  assert.match(viewer, /trailMode: 'live'/);
  // 用途別の移動時間（内惑星⇄全軌道2.2 / 太陽⇄地球1.6 / 注目惑星1.8）。
  assert.match(viewer, /duration: 2\.2/);
  assert.match(viewer, /duration: 1\.6/);
  assert.match(viewer, /duration: 1\.8/);
  assert.match(viewer, /zoom\.duration \?\? 2\.2/);
  // 全軌道→地球中心は内惑星ズームを挟む2段階。
  assert.match(viewer, /pendingGeocentric/);
  assert.match(viewer, /resumePendingGeocentric/);
  assert.match(viewer, /pending: Boolean\(pendingGeocentric\)/);
  // 初期カメラも内惑星の拡大に合わせる。
  assert.match(viewer, /priorInner = chart\.inner\(\)/);
  assert.match(viewer, /updateOverviewPoint\(priorInner\)/);
});

test('地球中心パネルの主役ボタンに強調アニメーションがある', () => {
  const css = read('app.css');
  assert.match(css, /\.geocentric-speed\.is-cta/);
  assert.match(css, /@keyframes geocentric-cta-pulse/);
  assert.match(css, /@keyframes geocentric-cta-shimmer/);
  assert.match(css, /\.geocentric-speed\.is-cta::after/);
  assert.match(css, /prefers-reduced-motion: reduce\)[\s\S]*?\.geocentric-speed\.is-cta/);
  const app = read('app.mjs');
  assert.match(app, /classList\.toggle\('is-cta'/);
  assert.ok(!app.includes('geocentric-mode-btn'), 'app.mjs に #geocentric-mode-btn が残っています');
});

test('world.mjs に comparison を含めず、地球中心グループを配置する', () => {
  const world = read('world.mjs');
  assert.doesNotMatch(world, /comparison/i);
  assert.match(world, /geocentricGroup/);
  assert.match(world, /setGeocentric/);
  const effects = read('overview-effects.mjs');
  assert.match(effects, /geocentricGroup/);
  assert.match(effects, /sampleGeocentricSunOrbit/);
  assert.match(effects, /sampleGeocentricTrail/);
});

test('禁止語・localStorage がなく、相対 import の版が統一されている', () => {
  const banned = [
    '岩石惑星', '天王星型惑星', '恒星自転周期', '親惑星', '逆行',
    '太陽日', '実密度', '粘り気', '流路', '位相', '画像モザイク', 'モザイク',
    '全球地図', 'カッシーニISS',
  ];
  for (const file of readdirSync(APP)) {
    if (!(file.endsWith('.mjs') || file === 'index.html' || file === 'app.css')) continue;
    const text = read(file);
    for (const word of banned) assert.ok(!text.includes(word), `${file} に「${word}」がある`);
    assert.ok(!text.includes('localStorage'), `${file} が localStorage を使っている`);
  }
  for (const file of readdirSync(APP).filter(name => name.endsWith('.mjs'))) {
    const text = read(file);
    for (const match of text.matchAll(/from\s+'([^']+)'/g)) {
      const spec = match[1];
      if (!spec.startsWith('.')) continue;
      assert.equal(spec, `${spec.replace(/[?#].*$/, '')}${VERSION_QUERY}`, `${file} の import 版が不一致: ${spec}`);
    }
  }
  const html = read('index.html');
  assert.match(html, /href="\.\/app\.css\?v=20261206-interplanetary"/);
  assert.match(html, /src="\.\/app\.mjs\?v=20261206-interplanetary"/);
});
