'use strict';

// app13 星間ダイレクトフライト: ツアー順序・距離整形・3 フェーズ軌道・夜空マーカーの純粋計算テスト。
// Three.js もブラウザも使わない。
// 実行: node --test scripts/tests/app13-interplanetary.test.cjs

const test = require('node:test');
const assert = require('node:assert/strict');
const { readFileSync } = require('node:fs');
const { join } = require('node:path');

const modulePath = '../../site/app13/interplanetary.mjs';
const interplanetary = import(modulePath);
const APP = join(__dirname, '..', '..', 'site', 'app13');

const near = (actual, expected, tolerance, label) => {
  assert.ok(
    Math.abs(actual - expected) <= tolerance,
    `${label}: ${actual} と ${expected} の差が許容 ${tolerance} を超えています`,
  );
};

const vecNear = (actual, expected, tolerance, label) => {
  for (let i = 0; i < 3; i++) near(actual[i], expected[i], tolerance, `${label}[${i}]`);
};

const dist = (a, b) => Math.hypot(a[0] - b[0], a[1] - b[1], a[2] - b[2]);

// ---- 定数とツアー順序 -------------------------------------------------------

test('光速時間とツアー定数が仕様どおり', async () => {
  const {
    LIGHT_SECONDS_PER_AU, GRAND_TOUR_BASE, GRAND_TOUR_EXTENDED,
    GRAND_TOUR_DWELL_SEC, INTERPLANETARY_DURATION_SEC,
  } = await interplanetary;
  near(LIGHT_SECONDS_PER_AU, 499.00478, 0.001, '光速秒');
  assert.deepEqual([...GRAND_TOUR_BASE], ['mercury', 'venus', 'earth', 'mars', 'jupiter', 'saturn', 'uranus', 'neptune']);
  assert.deepEqual([...GRAND_TOUR_EXTENDED], [...GRAND_TOUR_BASE, 'pluto', 'halley']);
  assert.equal(GRAND_TOUR_EXTENDED.length, 10);
  assert.equal(GRAND_TOUR_DWELL_SEC, 5.5);
  assert.equal(INTERPLANETARY_DURATION_SEC, 4.6);
  assert.ok(Object.isFrozen(GRAND_TOUR_BASE) && Object.isFrozen(GRAND_TOUR_EXTENDED));
});

test('getTourStops は小天体の有無で並びを切り替える', async () => {
  const { getTourStops, GRAND_TOUR_BASE, GRAND_TOUR_EXTENDED } = await interplanetary;
  assert.equal(getTourStops(), GRAND_TOUR_BASE);
  assert.equal(getTourStops(false), GRAND_TOUR_BASE);
  assert.equal(getTourStops(true), GRAND_TOUR_EXTENDED);
});

test('nextDestinationFor は太陽・惑星・衛星・末尾ループ・拡張を扱う', async () => {
  const { nextDestinationFor } = await interplanetary;
  assert.equal(nextDestinationFor('sun'), 'mercury');
  assert.equal(nextDestinationFor('mercury'), 'venus');
  assert.equal(nextDestinationFor('earth'), 'mars');
  assert.equal(nextDestinationFor('neptune'), 'mercury');
  assert.equal(nextDestinationFor('pluto', null, true), 'halley');
  assert.equal(nextDestinationFor('halley', null, true), 'mercury');
  // 衛星は主星の次の惑星へ進む。
  assert.equal(nextDestinationFor('moon', 'earth'), 'mars');
  assert.equal(nextDestinationFor('titan', 'saturn'), 'uranus');
  assert.equal(nextDestinationFor('io', 'jupiter'), 'saturn');
  // 主星が太陽なら水星から始まる。
  assert.equal(nextDestinationFor('unknown-moon', 'sun'), 'mercury');
  // 並びに無い ID は安全に水星へ戻す。
  assert.equal(nextDestinationFor('not-a-body'), 'mercury');
  // 小天体を含めない設定では冥王星も並び外なので水星へ。
  assert.equal(nextDestinationFor('pluto'), 'mercury');
});

// ---- 光速時間と距離整形 -----------------------------------------------------

test('formatLightTravel は秒・分・時間を日本語で整形する', async () => {
  const { formatLightTravel } = await interplanetary;
  assert.equal(formatLightTravel(1), '光で 8.3 分');
  assert.equal(formatLightTravel(0.5), '光で 4.2 分');
  assert.equal(formatLightTravel(0.003), '光で 1.5 秒');
  assert.equal(formatLightTravel(0.0001), '光で 1 秒未満');
  assert.equal(formatLightTravel(30), '光で 4.16 時間');
  assert.equal(formatLightTravel(0), '');
  assert.equal(formatLightTravel(-1), '');
  assert.equal(formatLightTravel(Number.NaN), '');
  assert.equal(formatLightTravel('1'), '');
});

test('formatFlightDistance は AU・億 km・万 km・km を切り替える', async () => {
  const { formatFlightDistance } = await interplanetary;
  assert.equal(formatFlightDistance(1), '約 1.00 AU（1.50 億 km）');
  assert.equal(formatFlightDistance(0.05), '約 0.05 AU（0.07 億 km）');
  assert.equal(formatFlightDistance(0.008), '約 120 万 km');
  assert.equal(formatFlightDistance(0.005), '約 74.8 万 km');
  assert.equal(formatFlightDistance(0.0001), '約 1.5 万 km');
  assert.equal(formatFlightDistance(0.000001), '約 150 km');
  assert.equal(formatFlightDistance(0), '約 1 km');
  assert.equal(formatFlightDistance(-1), '');
  assert.equal(formatFlightDistance(Number.NaN), '');
});

test('formatFlightTelemetry は 3 進行段階と到着間近を整形する', async () => {
  const { formatFlightTelemetry } = await interplanetary;
  const cruise = formatFlightTelemetry({ fromName: '地球', toName: '火星', remainingAU: 0.5, totalAU: 0.78, phase: 'cruise' });
  assert.equal(cruise.routeText, '地球 → 火星');
  assert.equal(cruise.distanceText, '約 0.50 AU（0.75 億 km）');
  assert.equal(cruise.lightTimeText, '光で 4.2 分');
  assert.equal(cruise.phaseLabel, '星間航行中');

  assert.equal(formatFlightTelemetry({ fromName: 'a', toName: 'b', remainingAU: 0.2, totalAU: 1, phase: 'depart' }).phaseLabel, '離脱中');
  assert.equal(formatFlightTelemetry({ fromName: 'a', toName: 'b', remainingAU: 0.2, totalAU: 1, phase: 'approach' }).phaseLabel, '減速・接近中');
  assert.equal(formatFlightTelemetry({ fromName: 'a', toName: 'b', remainingAU: 0.2, totalAU: 1, phase: 'zzz' }).phaseLabel, '');

  const arrival = formatFlightTelemetry({ fromName: 'a', toName: 'b', remainingAU: 0.0001, totalAU: 1, phase: 'approach' });
  assert.equal(arrival.distanceText, '到着間近');
  assert.ok(!arrival.distanceText.includes('NaN'));
});

// ---- 3 フェーズの星間軌道 ---------------------------------------------------

const makeRoute = async (overrides = {}) => {
  const { computeInterplanetaryRoute } = await interplanetary;
  return computeInterplanetaryRoute({
    fromAU: [0.1, 0, 0],
    startCamAU: [0.13, 0.03, 0.02],
    fromClearanceAU: 0.02,
    toAU: [1.5, 0.2, 0],
    arrivalOffsetAU: [0.02, 0.02, 0.02],
    toClearanceAU: 0.02,
    ...overrides,
  });
};

test('computeInterplanetaryRoute は制御点と距離を返す', async () => {
  const route = await makeRoute();
  for (const key of [
    'fromAU', 'startCamAU', 'toAU', 'arrivalOffsetAU', 'departAU', 'midControlAU', 'approachAU',
    'departDir', 'approachDir', 'totalAU', 'startDist', 'departDist', 'arrivalDist', 'approachDist',
  ]) {
    assert.ok(route[key] !== undefined, `${key} がありません`);
  }
  near(route.totalAU, dist([0.1, 0, 0], [1.5, 0.2, 0]), 1e-9, '全体距離');
  assert.ok(route.departDist > route.startDist, '離脱距離は開始距離より大きい');
  assert.ok(route.approachDist > route.arrivalDist, '進入距離は到着距離より大きい');
  // 制御点は出発点と到着点の中間付近で、上方へ持ち上がっている。
  assert.ok(route.midControlAU[1] > 0.1);
});

test('progress=0 は出発カメラ、progress=1 は到着点に一致する', async () => {
  const { sampleInterplanetaryPose } = await interplanetary;
  const route = await makeRoute();
  const start = sampleInterplanetaryPose(route, 0);
  vecNear(start.cameraAU, route.startCamAU, 1e-9, '出発位置');
  assert.equal(start.phase, 'depart');
  assert.equal(start.streak, 0);

  const end = sampleInterplanetaryPose(route, 1);
  vecNear(end.cameraAU, [1.52, 0.22, 0.02], 1e-12, '到着位置');
  vecNear(end.targetAU, route.toAU, 1e-12, '到着注視点');
  assert.equal(end.streak, 0);
  assert.equal(end.fovBoostDeg, 0);
  assert.equal(end.orbitOpacity, 0);
});

test('フェーズ境界 0.28 / 0.72 で位置が跳ばない', async () => {
  const { sampleInterplanetaryPose } = await interplanetary;
  const route = await makeRoute();
  const eps = 1e-9;
  for (const boundary of [0.28, 0.72]) {
    const before = sampleInterplanetaryPose(route, boundary - eps).cameraAU;
    const after = sampleInterplanetaryPose(route, boundary + eps).cameraAU;
    assert.ok(dist(before, after) < 1e-6, `境界 ${boundary} で位置が跳んでいます: ${dist(before, after)}`);
    const wide = sampleInterplanetaryPose(route, boundary + 0.001).cameraAU;
    assert.ok(dist(before, wide) < 0.05, `境界 ${boundary} 付近の移動量が過大です: ${dist(before, wide)}`);
  }
  // 境界の前後で段階名が切り替わる。
  assert.equal(sampleInterplanetaryPose(route, 0.2).phase, 'depart');
  assert.equal(sampleInterplanetaryPose(route, 0.5).phase, 'cruise');
  assert.equal(sampleInterplanetaryPose(route, 0.9).phase, 'approach');
});

test('太陽を挟んだ反対側でも全サンプルが太陽から 0.10 AU 以上離れる', async () => {
  const { sampleInterplanetaryPose } = await interplanetary;
  const route = await makeRoute({
    fromAU: [-1, 0, 0],
    startCamAU: [-1.01, 0, 0.005],
    fromClearanceAU: 0.02,
    toAU: [1, 0, 0],
    arrivalOffsetAU: [0.01, 0, 0.005],
    toClearanceAU: 0.02,
  });
  let closest = Infinity;
  let closestAt = 0;
  for (let i = 0; i <= 100; i++) {
    const progress = i / 100;
    const camera = sampleInterplanetaryPose(route, progress).cameraAU;
    const radius = Math.hypot(camera[0], camera[1], camera[2]);
    if (radius < closest) { closest = radius; closestAt = progress; }
  }
  assert.ok(closest >= 0.10, `太陽に近づきすぎています: ${closest} (progress=${closestAt})`);
});

test('出発天体の真裏に目的地があってもフェーズ 1 で貫通しない', async () => {
  const { sampleInterplanetaryPose } = await interplanetary;
  const fromAU = [1, 0, 0];
  const clearance = 0.02;
  const route = await makeRoute({
    fromAU,
    startCamAU: [1.05, 0, 0],
    fromClearanceAU: clearance,
    toAU: [0.9, 0, 0],
    arrivalOffsetAU: [0.02, 0.01, 0],
    toClearanceAU: clearance,
  });
  for (let i = 0; i <= 28; i++) {
    const camera = sampleInterplanetaryPose(route, i / 100).cameraAU;
    assert.ok(dist(camera, fromAU) >= clearance, `フェーズ 1 で出発天体にめり込んでいます (progress=${i / 100})`);
  }
  // 真裏のときは上方へ回り込む離脱方向になる。
  assert.ok(route.departDir[1] > 0.2, '真裏では上方へ迂回する');
});

test('クルーズ中は演出量が立ち上がり、到着で 0 に戻る', async () => {
  const { sampleInterplanetaryPose } = await interplanetary;
  const route = await makeRoute();
  const mid = sampleInterplanetaryPose(route, 0.5);
  assert.ok(mid.streak > 0.8, `streak: ${mid.streak}`);
  assert.ok(mid.fovBoostDeg > 3, `fovBoostDeg: ${mid.fovBoostDeg}`);
  assert.ok(mid.orbitOpacity > 0.25, `orbitOpacity: ${mid.orbitOpacity}`);

  const approach = sampleInterplanetaryPose(route, 0.9);
  assert.equal(approach.fovBoostDeg, 0);
  assert.equal(approach.orbitOpacity, 0);
  assert.ok(approach.streak > 0 && approach.streak < 0.15);

  const arrival = sampleInterplanetaryPose(route, 1);
  assert.equal(arrival.streak, 0);
  assert.equal(arrival.fovBoostDeg, 0);
  assert.equal(arrival.orbitOpacity, 0);
});

test('reducedMotion は即時到着で演出量 0', async () => {
  const { sampleInterplanetaryPose } = await interplanetary;
  const route = await makeRoute();
  const pose = sampleInterplanetaryPose(route, 0.3, null, null, true);
  vecNear(pose.cameraAU, [1.52, 0.22, 0.02], 1e-12, '即時到着位置');
  assert.equal(pose.streak, 0);
  assert.equal(pose.fovBoostDeg, 0);
  assert.equal(pose.orbitOpacity, 0);
  assert.equal(pose.progress, 1);
});

test('動的ターゲット補正で progress=1 は新しい座標へ正確に着地する', async () => {
  const { sampleInterplanetaryPose } = await interplanetary;
  const route = await makeRoute();
  const movedTo = [1.52, 0.26, 0.01];
  const pose = sampleInterplanetaryPose(route, 1, movedTo);
  vecNear(pose.cameraAU, [1.54, 0.28, 0.03], 1e-12, '新座標への着地');
  vecNear(pose.targetAU, movedTo, 1e-12, '新しい注視点');

  // 到着直前でもほぼ新しい座標へ寄っている。
  const almost = sampleInterplanetaryPose(route, 0.999, movedTo);
  assert.ok(dist(almost.cameraAU, [1.54, 0.28, 0.03]) < 1e-3, '到着直前の座標が新しい位置に寄っていません');
});

// ---- 視線の直接ロックオン ---------------------------------------------------

test('lookBlend は離脱序盤で 0、32% 以降は常に 1 で目的天体を見る', async () => {
  const { sampleInterplanetaryPose } = await interplanetary;
  const route = await makeRoute();

  // 離脱序盤（〜14%）は出発天体をそのまま見る。
  for (const p of [0, 0.05, 0.12]) {
    const pose = sampleInterplanetaryPose(route, p);
    assert.equal(pose.lookBlend, 0, `progress=${p} の lookBlend は 0 のはずです`);
    vecNear(pose.lookAtAU, route.fromAU, 1e-12, `progress=${p} の注視点`);
  }

  // 32% 以降は到着まで全域で目的天体の中心をロックオンする（中間空間は見ない）。
  for (const p of [0.32, 0.5, 0.72, 0.9, 1.0]) {
    const pose = sampleInterplanetaryPose(route, p);
    assert.equal(pose.lookBlend, 1, `progress=${p} の lookBlend は 1 のはずです`);
    vecNear(pose.lookAtAU, route.toAU, 1e-12, `progress=${p} の注視点`);
    const midLook = route.fromAU.map((v, i) => (v + route.toAU[i]) / 2);
    assert.ok(dist(pose.lookAtAU, midLook) > 1e-6, `progress=${p} で中間空間を見ています`);
  }
});

test('lookBlend は 14〜32% で単調に増加する', async () => {
  const { sampleInterplanetaryPose } = await interplanetary;
  const route = await makeRoute();
  let previous = -1;
  for (let p = 0.14; p <= 0.32 + 1e-9; p += 0.02) {
    const blend = sampleInterplanetaryPose(route, p).lookBlend;
    assert.ok(blend >= previous, `progress=${p} で lookBlend が減少しています`);
    previous = blend;
  }
  assert.equal(sampleInterplanetaryPose(route, 0.14).lookBlend, 0);
  assert.equal(sampleInterplanetaryPose(route, 0.32).lookBlend, 1);
});

// ---- 夜空マーカーの整列 -----------------------------------------------------

const W = 1280;
const H = 800;

test('layoutSkyMarkers は画面外を除外し中央を控えめにする', async () => {
  const { layoutSkyMarkers } = await interplanetary;
  const result = layoutSkyMarkers([
    { id: 'earth', name: '地球', accent: '#6cf', distanceAU: 0.5, x: 600, y: 400, priority: 1 },
    { id: 'left', name: '左', accent: '#fff', distanceAU: 1, x: 10, y: 400 },
    { id: 'right', name: '右', accent: '#fff', distanceAU: 1, x: 1270, y: 400 },
    { id: 'top', name: '上', accent: '#fff', distanceAU: 1, x: 300, y: 40 },
    { id: 'bottom', name: '下', accent: '#fff', distanceAU: 1, x: 300, y: 700 },
    { id: 'kept', name: '残る', accent: '#fff', distanceAU: 0.8, x: 300, y: 300 },
  ], W, H);

  const ids = result.map(item => item.id).sort();
  assert.deepEqual(ids, ['earth', 'kept']);
  const earth = result.find(item => item.id === 'earth');
  assert.equal(earth.dimmed, true, '中央付近は控えめ表示');
  assert.equal(earth.distanceShort, '0.50 AU');
  assert.equal(earth.labelY, 400);
  assert.equal(result.find(item => item.id === 'kept').dimmed, false);
});

test('layoutSkyMarkers は近接ラベルを上下にずらして重なりを避ける', async () => {
  const { layoutSkyMarkers } = await interplanetary;
  const result = layoutSkyMarkers([
    { id: 'priority', name: '優先', accent: '#fff', distanceAU: 0.9, x: 900, y: 300, priority: 1 },
    { id: 'later', name: '後', accent: '#fff', distanceAU: 0.2, x: 910, y: 310, priority: 5 },
  ], W, H);

  assert.equal(result.length, 2);
  const first = result.find(item => item.id === 'priority');
  assert.equal(first.labelY, 300, '優先度が高いものはその場に残る');
  const second = result.find(item => item.id === 'later');
  assert.notEqual(second.labelY, first.labelY);
  assert.ok(Math.abs(second.labelY - first.labelY) >= 26);
  assert.equal(second.labelX, 910);
});

test('layoutSkyMarkers は段が埋まると間引く', async () => {
  const { layoutSkyMarkers } = await interplanetary;
  const many = [];
  for (let i = 0; i < 14; i++) {
    many.push({ id: `m${i}`, name: `M${i}`, accent: '#fff', distanceAU: i * 0.1, x: 640, y: 300, priority: i });
  }
  const result = layoutSkyMarkers(many, W, H);
  assert.ok(result.length < many.length, '重なりすぎた候補は間引かれる');
  for (let i = 0; i < result.length; i++) {
    for (let j = i + 1; j < result.length; j++) {
      const clash = Math.abs(result[i].labelX - result[j].labelX) <= 78
        && Math.abs(result[i].labelY - result[j].labelY) <= 26;
      assert.equal(clash, false, `ラベル ${result[i].id} と ${result[j].id} が重なっています`);
    }
  }
});

test('layoutSkyMarkers は不正な入力を安全に処理する', async () => {
  const { layoutSkyMarkers } = await interplanetary;
  assert.deepEqual(layoutSkyMarkers(null, W, H), []);
  assert.deepEqual(layoutSkyMarkers([{ id: 'x', name: 'X', x: Number.NaN, y: 300 }], W, H), []);
});

// ---- 禁止語と保存領域の検査 -------------------------------------------------

const FORBIDDEN = [
  '岩石惑星', '天王星型惑星', '恒星自転周期', '親惑星', '逆行', '太陽日', '実密度',
  '粘り気', '流路', '位相', '画像モザイク', 'モザイク', '全球地図', 'カッシーニISS', '焦点',
];

test('interplanetary.mjs に禁止語と保存領域の語が含まれない', () => {
  const source = readFileSync(join(APP, 'interplanetary.mjs'), 'utf8');
  for (const word of FORBIDDEN) {
    assert.ok(!source.includes(word), `禁止語「${word}」が含まれています`);
  }
  assert.ok(!source.includes('localStorage'), 'localStorage が含まれています');
  assert.ok(source.includes('bodies.mjs?v=20261206-interplanetary'), '暫定の版指定で読み込んでいません');
});

// ---- 統合契約: UI・公開 API・キャッシュ識別子・禁止語 ----------------------

const read = name => readFileSync(join(APP, name), 'utf8');
const mjss = require('node:fs').readdirSync(APP).filter(name => name.endsWith('.mjs'));

test('index.html に星間フライト・夜空マーカー・グランドツアーの UI がある', () => {
  const html = read('index.html');
  for (const id of [
    'sky-markers-toggle', 'warp-open', 'sky-markers', 'flight-hud', 'flight-route',
    'flight-phase', 'flight-bar-fill', 'flight-distance', 'flight-light',
    'tour-banner', 'tour-next', 'tour-stop', 'warp-dialog', 'warp-from',
    'warp-next-btn', 'warp-tour-btn', 'warp-bodies', 'warp-small-bodies',
  ]) {
    assert.ok(html.includes(`id="${id}"`), `#${id} がありません`);
  }
  assert.match(html, /<dialog id="warp-dialog" class="dialog warp-dialog"/);
  assert.match(html, /id="sky-markers-toggle"[^>]*aria-pressed="false"[^>]*hidden/);
  assert.match(html, /id="warp-open"[^>]*hidden/);
  // 星間フライト系チップは「真上から見る」の直前にある。
  const backAt = html.indexOf('id="overview-back"');
  assert.ok(html.indexOf('id="sky-markers-toggle"') < backAt, '夜空の星が overview-back より前ではありません');
  assert.ok(html.indexOf('id="warp-open"') < backAt, '別の星へが overview-back より前ではありません');
  // 夜空マーカーは名所ピンの直後。
  assert.ok(html.indexOf('id="sky-markers"') > html.indexOf('id="landmark-pins"'));
  // 真上ビューの観測ツールは 6 チップのまま。
  const toolsStart = html.indexOf('id="overview-tools"');
  const toolsEnd = html.indexOf('</div>', toolsStart);
  const tools = html.slice(toolsStart, toolsEnd);
  assert.equal((tools.match(/<button /g) || []).length, 6, 'overview-tools は 6 チップのはずです');
});

test('help-dialog に星間フライト・夜空の星・グランドツアーの見出しがある', () => {
  assert.match(read('index.html'), /<h3>星間フライト・夜空の星・グランドツアー<\/h3>/);
});

test('viewer.mjs が新しい公開 API とコールバックを持つ', () => {
  const viewer = read('viewer.mjs');
  assert.match(viewer, /interplanetary\.mjs\?v=20261206-interplanetary/);
  for (const callback of ['onFlightTelemetry', 'onSkyMarkers', 'onGrandTourChange']) {
    assert.ok(viewer.includes(callback), `${callback} がありません`);
  }
  for (const api of [
    'getInterplanetaryDestinations', 'setSkyMarkers', 'toggleSkyMarkers',
    'skyMarkers', 'startGrandTour', 'stopGrandTour', 'nextGrandTourStop', 'grandTour',
  ]) {
    assert.ok(viewer.includes(api), `公開 API ${api} がありません`);
  }
  assert.match(viewer, /INTERPLANETARY_DURATION_SEC/);
  assert.match(viewer, /GRAND_TOUR_DWELL_SEC/);
  assert.match(viewer, /layoutSkyMarkers\(candidates, width, height, Math\.min\(width, height\) \* \.24\)/);
});

test('viewer.mjs は移動中の視線を出発天体→目的天体へ直接ロックオンする', () => {
  const viewer = read('viewer.mjs');
  // 星間フライトは lookBlend を使ったクォータニオン補間で目的天体を捉える。
  assert.match(viewer, /sample\.lookBlend/, '星間フライトが lookBlend を使っていません');
  assert.match(viewer, /flightFromQuaternion\.setFromRotationMatrix/, '出発天体を見るクォータニオンがありません');
  assert.match(viewer, /flightLookQuaternion\.copy\(flightFromQuaternion\)\.slerp\(aimQuaternion/,
    '出発天体→目的天体の球面補間がありません');
  // 帰還中は注視点を対数距離割合に連動させ、Parallel Transport で視線を追尾する。
  assert.match(viewer, /visit\.returnQuat = camera\.quaternion\.clone\(\)/,
    '帰還用の初期姿勢 returnQuat が保存されていません');
  assert.match(viewer, /visit\.returnForward = new THREE\.Vector3\(0, 0, -1\)\.applyQuaternion\(camera\.quaternion\)\.normalize\(\)/,
    '帰還用の初期前方向 returnForward が保存されていません');
  const returnStart = viewer.indexOf("if (mode === 'return') {");
  const returnBlock = viewer.slice(
    returnStart,
    viewer.indexOf('const arrival = arrivalView', returnStart),
  );
  assert.match(returnBlock, /returnWantForward\.subVectors\(lookAU, cameraAU\)/,
    '帰還中の注視方向（lookAU - cameraAU）がありません');
  assert.match(returnBlock, /setFromUnitVectors\(visit\.returnForward, returnWantForward\)/,
    '帰還中の Parallel Transport（最小回転追尾）がありません');
  assert.match(returnBlock, /visit\.returnQuat\.premultiply\(returnDeltaQuat\)\.normalize\(\)/,
    '帰還中のクォータニオン累積がありません');
  assert.match(returnBlock, /const tLook = easedTravel\(distFrac\)/,
    '帰還中の注視点が距離割合 distFrac に連動していません');
  assert.match(returnBlock, /const distFrac = Math\.min\(1, Math\.max\(0, \(curDist - startLen\)/,
    '帰還中の距離割合 distFrac の算出がありません');
  assert.match(returnBlock, /camera\.quaternion\.copy\(visit\.returnQuat\)\.slerp\(lookingDown, tDown\)/,
    '帰還後半で lookingDown へ補間していません');
  assert.match(returnBlock, /easedTravel\(\(progress - \.45\) \/ \.55\)/,
    '帰還後半の lookingDown 収束係数がありません');
  assert.ok(!returnBlock.includes('viewMatrix.lookAt'),
    '帰還ブロックで up 付き lookAt を使うとジンバルロックします');
  assert.ok(!returnBlock.includes('centerQuaternion'),
    '帰還ブロックに未使用の centerQuaternion が残っています');
});

test('viewer.mjs は衛星⇄主星の局所移動で視線収束を早める', () => {
  const viewer = read('viewer.mjs');
  assert.match(viewer, /easedTravel\(progress \/ \(local \? \.30 : \.52\)\)/,
    'local 移動時の視線収束が早まっていません');
});

test('全 .mjs と index.html が ?v=20261206-interplanetary で統一されている', () => {
  for (const name of mjss) {
    const source = read(name);
    for (const match of source.matchAll(/from\s+'\.\/([^']+)'/g)) {
      assert.ok(match[1].includes('?v=20261206-interplanetary'),
        `${name} の ${match[1]} に版識別子がありません`);
    }
  }
  const html = read('index.html');
  assert.match(html, /href="\.\/app\.css\?v=20261206-interplanetary"/);
  assert.match(html, /src="\.\/app\.mjs\?v=20261206-interplanetary"/);
  assert.ok(!html.includes('?v=20261206-phase4'), 'index.html に古い版識別子が残っています');
});

test('app13 の全ファイルに禁止語と localStorage がない', () => {
  const files = [...mjss, 'index.html', 'app.css'];
  for (const name of files) {
    const source = read(name);
    for (const word of FORBIDDEN) {
      assert.ok(!source.includes(word), `${name} に禁止語「${word}」が含まれています`);
    }
    assert.ok(!source.includes('localStorage'), `${name} に localStorage が含まれています`);
  }
});

test('world.mjs に comparison が含まれない', () => {
  assert.ok(!/comparison/i.test(read('world.mjs')), 'world.mjs に comparison が含まれています');
});
