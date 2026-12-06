'use strict';

// app13 Phase 1: 体感パネル（experience.mjs）と3D物理ガイド（guide-math.mjs）の
// Three.js 非依存ユニットテスト。外部APIやブラウザは使わない。

const test = require('node:test');
const assert = require('node:assert/strict');

const bodies = import('../../site/app13/bodies.mjs');
const moonsModule = import('../../site/app13/moons.mjs');
const experience = import('../../site/app13/experience.mjs');
const guide = import('../../site/app13/guide-math.mjs');

const near = (actual, expected, tolerance, label) => {
  assert.ok(
    Math.abs(actual - expected) <= tolerance,
    `${label}: ${actual} と ${expected} の差が許容 ${tolerance} を超えています`
  );
};

test('全30天体（太陽1＋惑星8＋衛星21）が体感・ガイドに完全対応している', async () => {
  const { BODIES } = await bodies;
  const { MOONS } = await moonsModule;
  const { STAND_DATA, hasStandData, computeStandMetrics } = await experience;
  const { guideSpecFor } = await guide;

  assert.equal(BODIES.length, 9);
  assert.equal(MOONS.length, 21);
  const ids = [...BODIES, ...MOONS].map(body => body.id);
  assert.equal(new Set(ids).size, 30);
  assert.equal(Object.keys(STAND_DATA).length, 30);

  for (const id of ids) {
    assert.equal(hasStandData(id), true, id);
    const metrics = computeStandMetrics(id, { weightKg: 50, ageYears: 14 });
    assert.ok(metrics, `${id} のメトリクスがありません`);
    for (const key of [
      'id', 'name', 'surfaceType', 'isMoon', 'parentId', 'parentName',
      'weightKg', 'ageYears', 'g', 'gravityRatio', 'apparentWeightKg',
      'jumpMeters', 'jumpFlightSeconds', 'nearEscape', 'solarOrbitDays',
      'planetAge', 'moonOrbitDays', 'solarDayHours', 'dayLabel', 'au',
      'sunAngularRatio', 'sunAngularDeg', 'sunBrightnessRatio', 'note',
    ]) {
      assert.ok(Object.hasOwn(metrics, key), `${id}: ${key} がありません`);
    }
    for (const key of ['g', 'gravityRatio', 'apparentWeightKg', 'jumpMeters', 'jumpFlightSeconds', 'au']) {
      assert.ok(Number.isFinite(metrics[key]), `${id}: ${key} が数値ではありません`);
    }
    assert.ok(['solid', 'gas', 'star'].includes(metrics.surfaceType), id);
    assert.ok(metrics.note.length > 0, id);

    const spec = guideSpecFor(id);
    assert.ok(spec, `${id} のガイド仕様がありません`);
    assert.equal(spec.id, id);
    assert.ok(Number.isFinite(spec.tiltDeg), id);
    assert.ok(Number.isFinite(spec.visualTiltDeg), id);
    assert.ok([-1, 0, 1].includes(spec.spinSign), id);
    assert.ok(spec.axisLabel && spec.spinLabel, id);
    for (const key of ['axisHalf', 'equatorRadius', 'spinArcRadius', 'eclipticRadius']) {
      assert.ok(Number.isFinite(spec.guideRadii[key]) && spec.guideRadii[key] > 0, `${id}: ${key}`);
    }
  }

  assert.equal(hasStandData('not-a-body'), false);
  assert.equal(computeStandMetrics('not-a-body'), null);
  assert.equal(guideSpecFor('not-a-body'), null);
});

test('地球（50kg・14歳）が基準値と一致する', async () => {
  const { computeStandMetrics } = await experience;
  const earth = computeStandMetrics('earth', { weightKg: 50, ageYears: 14 });

  near(earth.gravityRatio, 1, 1e-9, 'gravityRatio');
  near(earth.apparentWeightKg, 50, 1e-6, 'apparentWeightKg');
  near(earth.jumpMeters, 0.45, 1e-9, 'jumpMeters');
  near(earth.planetAge, 14, 1e-6, 'planetAge');
  assert.equal(earth.sunAngularRatio, 1);
  assert.equal(earth.sunBrightnessRatio, 1);
  assert.equal(earth.surfaceType, 'solid');
  assert.equal(earth.isMoon, false);
  assert.equal(earth.planetAge != null, true);
  assert.equal(earth.solarDayHours, 24.0);
  assert.equal(earth.dayLabel, '24.0時間');
});

test('月・木星・水星・海王星・太陽・フォボス／ダイモスの代表値', async () => {
  const { computeStandMetrics } = await experience;

  const moon = computeStandMetrics('moon', { weightKg: 50, ageYears: 14 });
  assert.equal(moon.isMoon, true);
  assert.equal(moon.parentName, '地球');
  assert.ok(moon.jumpMeters > 2.6 && moon.jumpMeters < 2.8, `月のジャンプ: ${moon.jumpMeters}`);
  assert.equal(moon.nearEscape, false);

  const jupiter = computeStandMetrics('jupiter', { weightKg: 50, ageYears: 14 });
  assert.equal(jupiter.surfaceType, 'gas');
  assert.ok(jupiter.gravityRatio > 2.5 && jupiter.gravityRatio < 2.55, `木星の重力比: ${jupiter.gravityRatio}`);
  assert.ok(jupiter.jumpMeters < 0.2, `木星のジャンプ: ${jupiter.jumpMeters}`);
  assert.equal(jupiter.planetAge != null, true);

  const mercury = computeStandMetrics('mercury', { weightKg: 50, ageYears: 14 });
  assert.ok(mercury.sunAngularRatio > 2.55 && mercury.sunAngularRatio < 2.6, `水星の視直径比: ${mercury.sunAngularRatio}`);
  assert.ok(mercury.sunBrightnessRatio > 6.5 && mercury.sunBrightnessRatio < 6.8, `水星の明るさ比: ${mercury.sunBrightnessRatio}`);
  assert.ok(mercury.planetAge > 57 && mercury.planetAge < 59, `水星の公転年齢: ${mercury.planetAge}`);

  const neptune = computeStandMetrics('neptune', { weightKg: 50, ageYears: 14 });
  assert.ok(neptune.sunAngularRatio > 0.03 && neptune.sunAngularRatio < 0.034, `海王星の視直径比: ${neptune.sunAngularRatio}`);
  assert.ok(neptune.sunBrightnessRatio > 0.001 && neptune.sunBrightnessRatio < 0.0012, `海王星の明るさ比: ${neptune.sunBrightnessRatio}`);

  const sun = computeStandMetrics('sun', { weightKg: 50, ageYears: 14 });
  assert.equal(sun.surfaceType, 'star');
  assert.equal(sun.sunAngularRatio, null);
  assert.equal(sun.sunAngularDeg, null);
  assert.equal(sun.sunBrightnessRatio, null);
  assert.equal(sun.solarOrbitDays, null);
  assert.equal(sun.planetAge, null);
  assert.equal(sun.solarDayHours, null);
  assert.equal(sun.au, 0);

  for (const id of ['phobos', 'deimos']) {
    const tiny = computeStandMetrics(id, { weightKg: 50, ageYears: 14 });
    assert.equal(tiny.nearEscape, true, `${id}: nearEscape`);
    assert.ok(tiny.g < 0.01, `${id}: g`);
    assert.ok(tiny.jumpMeters > 100, `${id}: jumpMeters`);
  }
});

test('入力クランプ（異常値・NaN・境界値）', async () => {
  const { clampStandInput, STAND_DEFAULTS } = await experience;

  assert.deepEqual({ ...clampStandInput({ weightKg: 5, ageYears: 0 }) }, { weightKg: 10, ageYears: 1 });
  assert.deepEqual({ ...clampStandInput({ weightKg: 500, ageYears: 200 }) }, { weightKg: 150, ageYears: 100 });
  assert.deepEqual({ ...clampStandInput({ weightKg: 10, ageYears: 1 }) }, { weightKg: 10, ageYears: 1 });
  assert.deepEqual({ ...clampStandInput({ weightKg: 150, ageYears: 100 }) }, { weightKg: 150, ageYears: 100 });
  assert.deepEqual({ ...clampStandInput({ weightKg: NaN, ageYears: NaN }) }, { ...STAND_DEFAULTS });
  assert.deepEqual({ ...clampStandInput({}) }, { ...STAND_DEFAULTS });
  assert.deepEqual({ ...clampStandInput() }, { ...STAND_DEFAULTS });
  assert.deepEqual({ ...clampStandInput({ weightKg: 'abc', ageYears: Infinity }) }, { ...STAND_DEFAULTS });

  // 75.5 など範囲内の小数はそのまま保持される。
  const mid = clampStandInput({ weightKg: 75.5, ageYears: 20.25 });
  assert.equal(mid.weightKg, 75.5);
  assert.equal(mid.ageYears, 20.25);
});

test('guideSpecFor の逆自転・横倒し・同期自転の判定', async () => {
  const { guideSpecFor, isRetrogradeMoon } = await guide;
  const { MOONS } = await moonsModule;

  const venus = guideSpecFor('venus');
  assert.equal(venus.isRetrogradeSpin, true);
  assert.equal(venus.spinSign, -1);
  assert.match(venus.axisLabel, /逆自転/);

  const uranus = guideSpecFor('uranus');
  assert.equal(uranus.isRetrogradeSpin, true);
  assert.equal(uranus.spinSign, -1);
  near(uranus.visualTiltDeg, 180 - 97.77, 1e-9, 'uranus visualTiltDeg');
  assert.match(uranus.axisLabel, /横倒し/);

  const earth = guideSpecFor('earth');
  assert.equal(earth.tiltDeg, 23.44);
  assert.equal(earth.spinSign, 1);
  assert.equal(earth.isRetrogradeSpin, false);
  assert.equal(earth.isMoon, false);
  assert.equal(earth.isSun, false);

  const sun = guideSpecFor('sun');
  assert.equal(sun.isSun, true);
  assert.equal(sun.parentId, null);

  const moonSpec = guideSpecFor('moon');
  assert.equal(moonSpec.isSynchronous, true);
  assert.equal(moonSpec.spinSign, 0);
  assert.match(moonSpec.spinLabel, /潮汐ロック/);

  const nereid = guideSpecFor('nereid');
  assert.equal(nereid.isSynchronous, false);
  assert.equal(nereid.spinSign, 1);

  // トリトンだけが逆行衛星。
  const retro = MOONS.filter(moon => isRetrogradeMoon(moon)).map(moon => moon.id);
  assert.deepEqual(retro, ['triton']);
});

test('sampleSpinArcPoints は逆向きで方向が反転し、sampleMoonOrbitLoop は閉ループ', async () => {
  const { sampleSpinArcPoints, sampleMoonOrbitLoop } = await guide;
  const { MOONS } = await moonsModule;

  const prograde = sampleSpinArcPoints(1.36, 1, 40);
  const retrograde = sampleSpinArcPoints(1.36, -1, 40);
  assert.equal(prograde.points.length, 41);
  assert.equal(retrograde.points.length, 41);
  for (const point of [...prograde.points, ...retrograde.points]) {
    assert.equal(point.length, 3);
    assert.ok(point.every(Number.isFinite));
  }
  // 弧の中間点で Z の符号が逆になる。
  assert.ok(prograde.points[20][2] > 0);
  assert.ok(retrograde.points[20][2] < 0);
  // 接線の Z 成分も逆転する（積が負）。
  assert.ok(prograde.tangent[2] * retrograde.tangent[2] < 0);
  assert.ok(Math.hypot(...prograde.tangent) > 0);

  const moon = MOONS.find(body => body.id === 'moon');
  const loop = sampleMoonOrbitLoop(moon, 96);
  assert.equal(loop.length, 97);
  for (const point of loop) {
    assert.equal(point.length, 3);
    assert.ok(point.every(Number.isFinite));
  }
  // 閉ループ（始点と終点がほぼ一致）。
  near(loop[0][0], loop[96][0], 1e-12, 'loop x');
  near(loop[0][1], loop[96][1], 1e-12, 'loop y');
  near(loop[0][2], loop[96][2], 1e-12, 'loop z');
  // 大きさがゼロでない。
  assert.ok(Math.max(...loop.map(point => Math.hypot(...point))) > 0);
});

test('表示用フォーマッタが一貫した文字列を返す', async () => {
  const {
    formatWeightKg, formatJumpMeters, formatPlanetAge, formatSunRatio, formatBrightnessRatio,
  } = await experience;

  assert.equal(formatWeightKg(50), '50.0 kg');
  assert.equal(formatWeightKg(0.029), '29 g');
  assert.equal(formatJumpMeters(0.45), '45 cm');
  assert.equal(formatJumpMeters(2.73), '2.73 m');
  assert.equal(formatJumpMeters(774), '774.0 m');
  assert.equal(formatPlanetAge(14), '14.0 歳');
  assert.equal(formatPlanetAge(null), '—');
  assert.equal(formatSunRatio(2.583), '2.58 倍');
  assert.equal(formatSunRatio(null), '—');
  assert.equal(formatBrightnessRatio(6.67), '6.67 倍');
  assert.equal(formatBrightnessRatio(1 / 900), '約 1/900');
});

// ---- 第2段階: UI 統合・キャッシュ識別子・防御ガードの契約テスト ----

const fs = require('node:fs');
const path = require('node:path');
const { spawnSync } = require('node:child_process');

const APP_DIR = path.join(__dirname, '..', '..', 'site', 'app13');
const readApp = name => fs.readFileSync(path.join(APP_DIR, name), 'utf8');
const VERSION_QUERY = 'v=20261206-interplanetary';

test('index.html に物理ガイド・体感パネルの要素がそろっている', () => {
  const html = readApp('index.html');
  for (const id of [
    'guide-labels', 'guide-toggle', 'stand-toggle', 'stand-panel', 'stand-close',
    'stand-weight', 'stand-age', 'stand-note', 'stand-sun-target', 'compare-earth',
  ]) {
    assert.match(html, new RegExp(`id="${id}"`), `#${id} がありません`);
  }
  assert.match(html, /id="stand-panel"[^>]*aria-label="もしこの星に立ったら"/);
  assert.match(html, /id="guide-toggle"[^>]*aria-pressed="false"[^>]*hidden/);
  assert.match(html, /id="stand-toggle"[^>]*aria-pressed="false"[^>]*hidden/);
  // スライダーの範囲と既定値。
  assert.match(html, /id="stand-weight"[^>]*min="10"[^>]*max="150"[^>]*value="50"/);
  assert.match(html, /id="stand-age"[^>]*min="1"[^>]*max="100"[^>]*value="14"/);
  // 既存の地球比較契約を壊していない。
  assert.match(html, /id="compare-earth"/);
  // 「地球から見た太陽」と「この星から見た太陽」の対比ラベル。
  assert.match(html, /id="stand-sun-visual"/);
  assert.match(html, /地球から/);
  assert.match(html, /この星から/);
  assert.match(html, /href="\.\/app\.css\?v=20261206-interplanetary"/);
  assert.match(html, /src="\.\/app\.mjs\?v=20261206-interplanetary"/);
});

test('app13 の .mjs は localStorage を使わない', () => {
  for (const name of fs.readdirSync(APP_DIR).filter(file => file.endsWith('.mjs'))) {
    assert.ok(!readApp(name).includes('localStorage'), `${name} が localStorage を使っています`);
  }
});

test('viewer は新設 API をオプショナルチェーンで呼び、draw の try/catch を保つ', () => {
  const viewer = readApp('viewer.mjs');
  assert.match(viewer, /world\?\.setGuides\?\.\(/);
  assert.match(viewer, /world\?\.updateGuides\?\.\(/);
  assert.match(viewer, /onGuidesChange\?\.\(/);
  assert.match(viewer, /onGuideLabels\?\.\(/);
  assert.match(viewer, /try \{\s*renderFrame\(time\);/);
  assert.match(viewer, /onContextLost\(\)/);
  assert.match(viewer, /setGuides/);
  assert.match(viewer, /toggleGuides/);
});

test('app は体感と内部観察を相互排他にし、天体切替で再計算する', () => {
  const app = readApp('app.mjs');
  assert.match(app, /if \(next\) setStand\(false\);/);
  assert.match(app, /if \(next\) flight\?\.setInterior\?\.\(false\);/);
  assert.match(app, /dataset\.stand = standOpen \? 'on' : 'off'/);
  assert.match(app, /if \(standOpen\) renderStand\(\);/);
  assert.match(app, /renderGuideLabels/);
  assert.match(app, /visual\.hidden = true/);
});

test('guides.mjs は構文が通り、必要な構成要素を持つ', () => {
  const result = spawnSync(process.execPath, ['--check', path.join(APP_DIR, 'guides.mjs')], { encoding: 'utf8' });
  assert.equal(result.status, 0, result.stderr);
  const source = readApp('guides.mjs');
  assert.match(source, /export function createGuides/);
  assert.match(source, /from '\.\/guide-math\.mjs\?v=20261206-interplanetary'/);
  assert.match(source, /sampleSpinArcPoints/);
  assert.match(source, /sampleMoonOrbitLoop/);
  assert.match(source, /isRetrogradeMoon/);
  assert.match(source, /projectLabels/);
});

test('CSS にガイドラベルと体感パネルのスタイルがある', () => {
  const css = readApp('app.css');
  assert.match(css, /\.guide-labels \{[^}]*pointer-events: none/);
  assert.match(css, /\.stand-panel \{/);
  assert.match(css, /\.mission\[data-stand="on"\] \.radar \{ display: none; \}/);
  assert.match(css, /\.mission\[data-stand="on"\] \.view-actions \{/);
  // スマホでは体重・年齢スライダーを2列に並べる。
  assert.match(css, /@media \(max-width: 720px\)/);
  assert.match(css, /\.stand-sliders\s*\{\s*grid-template-columns: 1fr 1fr;/);
});

test('すべての .mjs の相対 import が同一バージョン識別子を使う', () => {
  const spec = /(['"])(\.\/[A-Za-z0-9._-]+\.mjs)(\?[^'"]*)?\1/g;
  for (const name of fs.readdirSync(APP_DIR).filter(file => file.endsWith('.mjs'))) {
    for (const match of readApp(name).matchAll(spec)) {
      assert.equal(match[3], `?${VERSION_QUERY}`, `${name} の ${match[2]} のバージョンが古いままです`);
    }
  }
});
