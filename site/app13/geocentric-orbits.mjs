// 地球中心（天動説視点）の軌跡計算。Three.js に依存しない純粋計算だけを置く。
// 太陽中心の座標（bodies.mjs の positionAt）から地球の位置を引くことで、
// 地球を原点に固定したときの見かけの動きを求める。
import { BODIES, positionAt } from './bodies.mjs?v=20261206-interplanetary';

const EARTH = BODIES.find(body => body.id === 'earth');
const BY_ID = new Map(BODIES.map(body => [body.id, body]));

// 観察対象のプリセット。spanDays は軌跡を描く過去日数、viewSpanAU は
// 画面に収める半径、recommendedSpeed はその軌跡がよく動いて見える再生速度。
export const GEOCENTRIC_PRESETS = Object.freeze({
  venus: Object.freeze({
    id: 'venus', name: '金星（5枚の花びら）', shortName: '金星', bodyId: 'venus',
    spanYears: 8, spanDays: 2922, viewSpanAU: 2.0, recommendedSpeed: 40,
    color: '#f5cf8d', note: '約8年で美しい5枚の花びら模様を描く',
  }),
  mars: Object.freeze({
    id: 'mars', name: '火星（折り返しループ）', shortName: '火星', bodyId: 'mars',
    spanYears: 15, spanDays: 5479, viewSpanAU: 3.1, recommendedSpeed: 60,
    color: '#f29a76', note: '接近ごとに地球のそばでループを描く',
  }),
  mercury: Object.freeze({
    id: 'mercury', name: '水星（細かい花飾り）', shortName: '水星', bodyId: 'mercury',
    spanYears: 2, spanDays: 730, viewSpanAU: 1.75, recommendedSpeed: 15,
    color: '#9ed8f2', note: '太陽のまわりを細かく巻きつきながら進む',
  }),
  jupiter: Object.freeze({
    id: 'jupiter', name: '木星（年次ループ）', shortName: '木星', bodyId: 'jupiter',
    spanYears: 12, spanDays: 4383, viewSpanAU: 7.2, recommendedSpeed: 120,
    color: '#ebb68c', note: '毎年1回ずつ外周に小さなループを連ねる',
  }),
  saturn: Object.freeze({
    id: 'saturn', name: '土星（フリル軌道）', shortName: '土星', bodyId: 'saturn',
    spanYears: 29, spanDays: 10592, viewSpanAU: 12.2, recommendedSpeed: 200,
    color: '#f4d99b', note: '大きな円の外周に29個のループが並ぶ',
  }),
});

export const GEOCENTRIC_TARGET_IDS = Object.freeze(Object.keys(GEOCENTRIC_PRESETS));

// 天体IDからプリセットを返す。未指定・対象外は金星へフォールバックする。
export function geocentricPresetFor(bodyId) {
  return GEOCENTRIC_PRESETS[bodyId] ?? GEOCENTRIC_PRESETS.venus;
}

const subtract = (a, b) => [a[0] - b[0], a[1] - b[1], a[2] - b[2]];
const radius = point => Math.hypot(point[0], point[1], point[2]);

// 地球を原点に固定したときの天体位置 [AU]。太陽は地球の反対側に来る。
export function geocentricPositionAt(bodyId, days, { positionFn = positionAt } = {}) {
  const target = BY_ID.get(bodyId);
  const earthAU = positionFn(EARTH, days);
  if (!target || target.id === EARTH.id) return [0, 0, 0];
  const targetAU = positionFn(target, days);
  return subtract(targetAU, earthAU);
}

// [endDays - spanDays, endDays] の地球中心軌跡を等間隔でサンプルする。
// 末尾の点は geocentricPositionAt(bodyId, endDays) と完全に一致させる。
export function sampleGeocentricTrail(bodyId, endDays, { spanDays, steps = 720, positionFn = positionAt } = {}) {
  const preset = geocentricPresetFor(bodyId);
  const span = Number.isFinite(spanDays) && spanDays > 0 ? spanDays : preset.spanDays;
  const stepCount = Math.max(2, Math.round(Number.isFinite(steps) ? steps : 720));
  const end = Number.isFinite(endDays) ? endDays : 0;
  const start = end - span;
  const pointsAU = [];
  for (let k = 0; k <= stepCount; k++) {
    pointsAU.push(geocentricPositionAt(bodyId, start + (span * k) / stepCount, { positionFn }));
  }
  pointsAU[pointsAU.length - 1] = geocentricPositionAt(bodyId, end, { positionFn });

  let minRadiusAU = Infinity;
  let maxRadiusAU = 0;
  for (const point of pointsAU) {
    const r = radius(point);
    if (r < minRadiusAU) minRadiusAU = r;
    if (r > maxRadiusAU) maxRadiusAU = r;
  }
  return Object.freeze({
    bodyId: preset.bodyId,
    startDays: start,
    endDays: end,
    spanDays: span,
    pointsAU: Object.freeze(pointsAU),
    minRadiusAU,
    maxRadiusAU,
  });
}

// 1 年分（365.256 日）の太陽の地球中心軌道。地球の公転の逆写像になる。
export function sampleGeocentricSunOrbit(endDays, { steps = 160, positionFn = positionAt } = {}) {
  const spanDays = 365.256;
  const stepCount = Math.max(8, Math.round(Number.isFinite(steps) ? steps : 160));
  const end = Number.isFinite(endDays) ? endDays : 0;
  const start = end - spanDays;
  const pointsAU = [];
  for (let k = 0; k < stepCount; k++) {
    pointsAU.push(geocentricPositionAt('sun', start + (spanDays * k) / stepCount, { positionFn }));
  }
  return Object.freeze({ pointsAU: Object.freeze(pointsAU), spanDays, steps: stepCount });
}
