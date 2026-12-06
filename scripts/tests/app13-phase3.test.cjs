'use strict';

// app13 Phase 3 第1段階: 実暦（J2000.0）と「地球から見る望遠鏡」の純粋計算テスト。
// Three.js・ブラウザ・外部APIは使わない。
// 実行: node --test scripts/tests/app13-phase3.test.cjs

const test = require('node:test');
const assert = require('node:assert/strict');
const { readFileSync } = require('node:fs');
const { join } = require('node:path');

const bodies = import('../../site/app13/bodies.mjs');
const ephemeris = import('../../site/app13/ephemeris.mjs');
const telescope = import('../../site/app13/telescope-math.mjs');

const APP = join(__dirname, '..', '..', 'site', 'app13');
const near = (actual, expected, tolerance, label) => {
  assert.ok(
    Math.abs(actual - expected) <= tolerance,
    `${label}: ${actual} と ${expected} の差が許容 ${tolerance} を超えています`
  );
};

function pearson(xs, ys) {
  const n = xs.length;
  const mx = xs.reduce((a, b) => a + b, 0) / n;
  const my = ys.reduce((a, b) => a + b, 0) / n;
  let num = 0, dx = 0, dy = 0;
  for (let i = 0; i < n; i++) {
    num += (xs[i] - mx) * (ys[i] - my);
    dx += (xs[i] - mx) ** 2;
    dy += (ys[i] - my) ** 2;
  }
  return num / Math.sqrt(dx * dy);
}

test('日付と J2000 経過日数の往復変換が正しい', async () => {
  const { dateToJ2000Days, j2000DaysToDate, formatCalendarDate, formatIsoDate, J2000_JD } = await ephemeris;

  assert.equal(J2000_JD, 2451545.0);
  near(dateToJ2000Days('2000-01-01'), 0, 1, '2000-01-01');
  near(dateToJ2000Days(new Date(Date.UTC(2000, 0, 1, 12))), 0, 1e-9, 'J2000 正午');

  const days = dateToJ2000Days('2026-12-06');
  const back = j2000DaysToDate(days);
  assert.equal(formatIsoDate(dateToJ2000Days(back)), '2026-12-06');
  near(dateToJ2000Days(formatIsoDate(days)), days, 1e-9, '往復');
  assert.equal(formatCalendarDate(days), '2026年12月6日');
  assert.equal(formatIsoDate(days), '2026-12-06');
  assert.equal(formatCalendarDate(dateToJ2000Days('2035-09-11')), '2035年9月11日');

  // 範囲外は 1800-01-01..2050-12-31 へ寄せる。
  assert.equal(formatIsoDate(dateToJ2000Days('1700-01-01')), '1800-01-01');
  assert.equal(formatIsoDate(dateToJ2000Days('2100-01-01')), '2050-12-31');
  assert.equal(formatIsoDate(dateToJ2000Days('2051-06-01')), '2050-12-31');
});

test('実暦が4つの天文イベントの実測値と整合する', async () => {
  const { dateToJ2000Days, realPositionAt } = await ephemeris;
  const { computeTelescopeView } = await telescope;

  const view = (id, iso) => computeTelescopeView(id, dateToJ2000Days(iso), { positionFn: realPositionAt });

  // 2003-08-27 火星大接近: 約0.37 AU・衝の近く。
  const m2003 = view('mars', '2003-08-27');
  assert.ok(m2003.distanceAU > 0.35 && m2003.distanceAU < 0.42, `2003 火星距離 ${m2003.distanceAU}`);
  assert.ok(m2003.elongationDeg > 165, `2003 火星離角 ${m2003.elongationDeg}`);

  // 2018-07-31 火星大接近: 約0.38 AU・衝の近く。
  const m2018 = view('mars', '2018-07-31');
  assert.ok(m2018.distanceAU > 0.36 && m2018.distanceAU < 0.43, `2018 火星距離 ${m2018.distanceAU}`);
  assert.ok(m2018.elongationDeg > 165, `2018 火星離角 ${m2018.elongationDeg}`);

  // 2012-06-06 金星太陽面通過: 太陽・金星・地球がほぼ一直線。
  const v2012 = view('venus', '2012-06-06');
  assert.ok(v2012.distanceAU < 0.32, `2012 金星距離 ${v2012.distanceAU}`);
  assert.ok(v2012.elongationDeg < 5, `2012 金星離角 ${v2012.elongationDeg}`);
  assert.equal(v2012.tooCloseToSun, true);

  // 2020-12-21 木星・土星 超大接近: 黄経差がごく小さい。
  const jup = view('jupiter', '2020-12-21');
  const sat = view('saturn', '2020-12-21');
  let diff = Math.abs(jup.lonDeg - sat.lonDeg);
  if (diff > 180) diff = 360 - diff;
  assert.ok(diff < 3, `2020 木星と土星の黄経差 ${diff}`);
});

test('実暦イベント一覧が5件で凍結されている', async () => {
  const { EPHEMERIS_EVENTS, dateToJ2000Days, formatIsoDate } = await ephemeris;
  assert.equal(EPHEMERIS_EVENTS.length, 5);
  assert.ok(Object.isFrozen(EPHEMERIS_EVENTS));
  assert.deepEqual(
    EPHEMERIS_EVENTS.map((e) => e.id),
    ['mars-2003', 'venus-2012', 'mars-2018', 'conjunction-2020', 'mars-2035']
  );
  for (const event of EPHEMERIS_EVENTS) {
    assert.match(event.date, /^\d{4}-\d{2}-\d{2}$/);
    assert.ok(event.name.length > 0 && event.note.length > 0);
    const days = dateToJ2000Days(event.date);
    assert.equal(formatIsoDate(days), event.date);
  }
  assert.equal(EPHEMERIS_EVENTS[4].focus, 'mars');
});

test('太陽は原点、惑星は太陽から離れた位置を返す', async () => {
  const { BODIES } = await bodies;
  const { realPositionAt, dateToJ2000Days } = await ephemeris;
  const sun = BODIES.find((b) => b.id === 'sun');
  assert.deepEqual(realPositionAt(sun, 0), [0, 0, 0]);
  for (const id of ['mercury', 'venus', 'earth', 'mars', 'jupiter', 'saturn', 'uranus', 'neptune']) {
    const body = BODIES.find((b) => b.id === id);
    const p = realPositionAt(body, dateToJ2000Days('2024-01-01'));
    const r = Math.hypot(p[0], p[1], p[2]);
    assert.ok(r >= body.a * (1 - body.e) - 1e-6 && r <= body.a * (1 + body.e) + 1e-6, `${id} の太陽距離 ${r}`);
  }
});

test('金星の満ち欠けと視直径が会合周期で大きく変化し相関する', async () => {
  const { computeTelescopeView } = await telescope;
  const { dateToJ2000Days, realPositionAt } = await ephemeris;

  const start = dateToJ2000Days('2025-01-01');
  const samples = [];
  for (let i = 0; i < 600; i++) {
    samples.push(computeTelescopeView('venus', start + i, { positionFn: realPositionAt }));
  }

  const diameters = samples.map((s) => s.angularDiameterArcsec);
  const fractions = samples.map((s) => s.illuminatedFraction);
  const distances = samples.map((s) => s.distanceAU);

  const ratio = Math.max(...diameters) / Math.min(...diameters);
  assert.ok(ratio >= 5.0, `視直径の最大/最小比 ${ratio}`);
  assert.ok(Math.min(...fractions) < 0.05, `最小輝面率 ${Math.min(...fractions)}`);
  assert.ok(Math.max(...fractions) > 0.95, `最大輝面率 ${Math.max(...fractions)}`);

  // 近いほど大きく暗く（欠け）、遠いほど小さく丸い。
  assert.ok(pearson(distances, diameters) < -0.8, '距離と視直径の相関');
  assert.ok(pearson(distances, fractions) > 0.8, '距離と輝面率の相関');

  const closest = samples.reduce((a, b) => (b.distanceAU < a.distanceAU ? b : a));
  const farthest = samples.reduce((a, b) => (b.distanceAU > a.distanceAU ? b : a));
  assert.ok(closest.angularDiameterArcsec > farthest.angularDiameterArcsec, '近いときの方が大きく見える');
  assert.ok(closest.illuminatedFraction < farthest.illuminatedFraction, '近いときの方が欠けて見える');
  assert.ok(closest.illuminatedPercent >= 0 && closest.illuminatedPercent <= 100);
});

test('金星の表示ラベルと東西の別が妥当', async () => {
  const { computeTelescopeView } = await telescope;
  const { dateToJ2000Days, realPositionAt } = await ephemeris;
  const view = computeTelescopeView('venus', dateToJ2000Days('2025-01-10'), { positionFn: realPositionAt });
  assert.ok(['east', 'west'].includes(view.side));
  assert.ok(view.configurationLabel.length > 0);
  assert.equal(view.tooCloseToSun, false);
  assert.ok(view.virtualCameraDistanceScene > 0 && Number.isFinite(view.virtualCameraDistanceScene));
  // 地球-金星ベクトルは内側を向くので、地心黄緯はごく小さい。
  assert.ok(Math.abs(view.latDeg) < 8, `地心黄緯 ${view.latDeg}`);
});

test('火星の折り返しが見かけの黄経移動で検出できる', async () => {
  const { computeTelescopeView, sampleGeocentricTrack } = await telescope;
  const { dateToJ2000Days, realPositionAt } = await ephemeris;

  const atClosest = computeTelescopeView('mars', dateToJ2000Days('2018-07-31'), { positionFn: realPositionAt });
  assert.equal(atClosest.isApparentReverse, true);
  assert.ok(atClosest.lonRateDegPerDay < 0, `大接近時の黄経速度 ${atClosest.lonRateDegPerDay}`);
  assert.match(atClosest.motionLabel, /折り返し/);

  const later = computeTelescopeView('mars', dateToJ2000Days('2019-01-31'), { positionFn: realPositionAt });
  assert.equal(later.isApparentReverse, false);
  assert.ok(later.lonRateDegPerDay > 0, `半年後の黄経速度 ${later.lonRateDegPerDay}`);
  assert.match(later.motionLabel, /順向き/);

  const track = sampleGeocentricTrack('mars', dateToJ2000Days('2018-07-31'), { positionFn: realPositionAt });
  assert.equal(track.points.length, 60);
  assert.equal(track.hasReverse, true, 'S字の折り返し区間がない');
  assert.equal(track.hasForward, true, '順向き区間がない');
  assert.equal(track.relLonDeg, 0);
  assert.ok(track.points.some((p) => p.relLonDeg > 0) && track.points.some((p) => p.relLonDeg < 0));
});

test('真上ミニ図の配置が正規化され視線情報を持つ', async () => {
  const { computeMinimapLayout } = await telescope;
  const { dateToJ2000Days, realPositionAt } = await ephemeris;

  const layout = computeMinimapLayout('mars', dateToJ2000Days('2018-07-31'), { positionFn: realPositionAt });
  assert.deepEqual(layout.sun, [0, 0]);
  assert.equal(layout.earth.length, 2);
  assert.equal(layout.target.length, 2);
  for (const point of [layout.earth, layout.target]) {
    assert.ok(Math.hypot(point[0], point[1]) <= 1.0001, '正規化半径が1を超えている');
  }
  assert.ok(layout.earthOrbitRatio > 0 && layout.earthOrbitRatio <= 1);
  assert.ok(layout.targetOrbitRatio >= layout.earthOrbitRatio - 1e-6, '火星の軌道半径比が地球より小さい');
  assert.ok(layout.elongationDeg > 165, `ミニ図の離角 ${layout.elongationDeg}`);
  assert.equal(layout.side, 'east');
  assert.ok(Math.hypot(layout.sightPoint[0], layout.sightPoint[1]) <= 1.1001);
});

test('setPositionProvider が差し替えと復帰を正しく行う', async () => {
  const { BODIES, positionAt, setPositionProvider, orbitalPoint, readingsFor } = await bodies;
  const earth = BODIES.find((b) => b.id === 'earth');
  const days = 1000;

  const original = positionAt(earth, days);
  const expected = orbitalPoint(earth, earth.phase * (Math.PI / 180) + 2 * Math.PI * ((days % earth.period) / earth.period));
  assert.deepEqual(original, expected);

  try {
    setPositionProvider(() => [1, 2, 3]);
    assert.deepEqual(positionAt(earth, days), [1, 2, 3]);
    // 太陽は provider を通らず原点のまま。
    assert.deepEqual(positionAt(BODIES.find((b) => b.id === 'sun'), days), [0, 0, 0]);
    // 関数以外を渡すと null 扱いで元に戻る。
    setPositionProvider('not a function');
    assert.deepEqual(positionAt(earth, days), expected);
  } finally {
    setPositionProvider(null);
  }

  assert.deepEqual(positionAt(earth, days), expected);
  // 既存 export は健在。
  assert.equal(typeof readingsFor, 'function');
  assert.ok(BODIES.length >= 9);
});

const BANNED_WORDS = [
  '岩石惑星', '天王星型惑星', '恒星自転周期', '親惑星', '逆行', '太陽日', '実密度',
  '粘り気', '流路', '位相', '画像モザイク', 'モザイク', '全球地図', 'カッシーニISS',
];

test('app13 の全モジュールと index.html が禁止語・localStorage を含まず、版指定が統一されている', () => {
  const { readdirSync } = require('node:fs');
  for (const file of readdirSync(APP)) {
    if (!(file.endsWith('.mjs') || file === 'index.html' || file === 'app.css')) continue;
    const source = readFileSync(join(APP, file), 'utf8');
    for (const word of BANNED_WORDS) {
      assert.equal(source.includes(word), false, `${file} に禁止語「${word}」がある`);
    }
    assert.equal(/localStorage/.test(source), false, `${file} が localStorage を使っている`);
  }

  for (const file of readdirSync(APP).filter((name) => name.endsWith('.mjs'))) {
    const source = readFileSync(join(APP, file), 'utf8');
    for (const match of source.matchAll(/from\s+'([^']+)'/g)) {
      const spec = match[1];
      if (!spec.startsWith('.')) continue;
      assert.equal(spec, `${spec.replace(/[?#].*$/, '')}?v=20261206-interplanetary`, `${file} の import 版指定が不一致: ${spec}`);
    }
  }

  const html = readFileSync(join(APP, 'index.html'), 'utf8');
  assert.match(html, /href="\.\/app\.css\?v=20261206-interplanetary"/);
  assert.match(html, /src="\.\/app\.mjs\?v=20261206-interplanetary"/);
});

test('真上ビューに実暦・望遠鏡チップと実暦パネルがある', () => {
  const html = readFileSync(join(APP, 'index.html'), 'utf8');
  assert.match(html, /id="ephemeris-toggle"[^>]*aria-pressed="false"/);
  assert.match(html, /id="telescope-toggle"[^>]*aria-pressed="false"/);

  // 真上ツールは 6 チップ（光速・移動時間・3D斜め・面積速度・実暦・望遠鏡）。
  const tools = /<div id="overview-tools"[^>]*>([\s\S]*?)<\/div>/.exec(html);
  assert.ok(tools, 'overview-tools がありません');
  const chips = tools[1].match(/class="chip"/g) ?? [];
  assert.equal(chips.length, 6, `真上ツールのチップ数が ${chips.length} です`);

  assert.match(html, /<section id="ephemeris-panel"[^>]*hidden>/);
  for (const id of ['ephemeris-active-btn', 'ephemeris-date', 'ephemeris-today', 'ephemeris-events']) {
    assert.match(html, new RegExp(`id="${id}"`), `#${id} がありません`);
  }
  assert.match(html, /id="ephemeris-date"[^>]*type="date"[^>]*min="1800-01-01"[^>]*max="2050-12-31"/);
  assert.match(html, /NASA\/JPL 平均軌道要素（1800〜2050年）による近似位置/);
});

test('望遠鏡 HUD の必須要素がそろっている', () => {
  const html = readFileSync(join(APP, 'index.html'), 'utf8');
  assert.match(html, /<section id="telescope-hud"[^>]*hidden>/);
  for (const id of [
    'telescope-panel', 'telescope-preset-venus', 'telescope-preset-mars', 'telescope-target',
    'telescope-distance', 'telescope-size', 'telescope-phase', 'telescope-elongation',
    'telescope-motion', 'telescope-sun-warn', 'telescope-back',
    'telescope-diagrams', 'telescope-minimap', 'telescope-track-wrap', 'telescope-track',
  ]) {
    assert.match(html, new RegExp(`id="${id}"`), `#${id} がありません`);
  }
  assert.match(html, /class="telescope-reticle"/);
  assert.match(html, /id="telescope-minimap"[^>]*viewBox="-110 -110 220 220"/);
  assert.match(html, /id="telescope-sun-warn"[^>]*hidden/);
  assert.match(html, /id="telescope-track-wrap"[^>]*hidden/);
});

test('ヘルプに実暦モードと望遠鏡の説明がある', () => {
  const html = readFileSync(join(APP, 'index.html'), 'utf8');
  assert.match(html, /<h3>実暦モード<\/h3>/);
  assert.match(html, /<h3>地球から見る望遠鏡<\/h3>/);
  assert.match(html, /平均軌道要素/);
});

test('viewer が実暦・望遠鏡の公開 API と光学等価カメラを持つ', () => {
  const viewer = readFileSync(join(APP, 'viewer.mjs'), 'utf8');
  for (const pattern of [
    /setEphemerisMode/,
    /setEphemerisDate/,
    /getEphemerisState/,
    /onEphemerisChange/,
    /enterTelescope/,
    /exitTelescope/,
    /setTelescopeTarget/,
    /onTelescopeState/,
    /computeTelescopeView\(/,
    /computeMinimapLayout\(/,
    /sampleGeocentricTrack\(/,
    /setHiddenBody\?\.\('earth'\)/,
    /camera\.fov = 28/,
    /formatCalendarDate\(days\)/,
  ]) {
    assert.match(viewer, pattern);
  }
  // 望遠鏡中は実距離に比例した光学等価距離を使う。
  assert.match(viewer, /virtualCameraDistanceScene \/ SCENE_UNITS_PER_AU/);
  assert.match(viewer, /setDepth\(view\.virtualCameraDistanceScene, false\)/);
});

test('app が実暦・望遠鏡の UI を viewer へ接続している', () => {
  const app = readFileSync(join(APP, 'app.mjs'), 'utf8');
  assert.match(app, /EPHEMERIS_EVENTS/);
  assert.match(app, /TELESCOPE_PRESETS/);
  assert.match(app, /TELESCOPE_TARGETS/);
  assert.match(app, /setEphemerisMode\(/);
  assert.match(app, /enterTelescope\(/);
  assert.match(app, /exitTelescope\?\.\(/);
  assert.match(app, /syncEphemeris/);
  assert.match(app, /syncTelescope/);
});

test('world.mjs に惑星を隠す API があり、比較という語を含まない', () => {
  const world = readFileSync(join(APP, 'world.mjs'), 'utf8');
  assert.match(world, /setHiddenBody\(/);
  assert.match(world, /model\.root\.visible/);
  assert.doesNotMatch(world, /comparison/i);
});

test('CSS にスマホ向け 6 チップのグリッドと望遠鏡 HUD の配置がある', () => {
  const css = readFileSync(join(APP, 'app.css'), 'utf8');
  assert.match(css, /\.telescope-hud \{[^}]*pointer-events: none/);
  assert.match(css, /\.telescope-reticle \{[^}]*pointer-events: none/);
  assert.match(css, /\.telescope-minimap \{[^}]*width/);
  assert.match(css, /\.mission\[data-mode="telescope"\] \.view-actions/);
  assert.match(css, /@media \(max-width: 760px\)[\s\S]*\.overview-tools \{ display: grid; grid-template-columns: repeat\(3/);
  assert.match(css, /@media \(max-width: 760px\)[\s\S]*#telescope-panel \{[\s\S]*bottom: calc\(94px \+ env\(safe-area-inset-bottom\)\)/);
});

test('credits.html に JPL の平均軌道要素の出典がある', () => {
  const credits = readFileSync(join(__dirname, '..', '..', 'site', 'credits.html'), 'utf8');
  assert.match(credits, /JPL Approximate Positions of the Major Planets \(1800–2050\)/);
});
