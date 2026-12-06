// 「地球から見る望遠鏡」モードの純粋計算。Three.js に依存しない。
// 地球の位置と対象惑星の位置から、実距離・視直径・満ち欠け・離角・見かけの動きを求める。
import { BODIES, AU_KM, positionAt, sceneRadius } from './bodies.mjs?v=20261206-interplanetary';
import { dateToJ2000Days, realPositionAt } from './ephemeris.mjs?v=20261206-interplanetary';

const DEG = 180 / Math.PI;
const RAD = Math.PI / 180;
const BODY_BY_ID = Object.freeze(Object.fromEntries(BODIES.map((body) => [body.id, body])));
const EARTH = BODY_BY_ID.earth;

// 地球から望遠鏡で観察できる7惑星。
export const TELESCOPE_TARGETS = Object.freeze(['venus', 'mars', 'mercury', 'jupiter', 'saturn', 'uranus', 'neptune']);

// 天体別の基準倍率と基準距離。倍率は観察中に固定し、視直径は実距離で変化させる。
// 係数は、最接近時でもカメラの手前クリップ（近平面）に収まる光学等価距離になるよう調整。
export const TELESCOPE_MAGNIFICATION = Object.freeze({
  venus: Object.freeze({ magnification: 24.0, referenceAU: 0.72 }),
  mars: Object.freeze({ magnification: 30.9, referenceAU: 0.52 }),
  mercury: Object.freeze({ magnification: 74.5, referenceAU: 0.9 }),
  jupiter: Object.freeze({ magnification: 15.0, referenceAU: 5.2 }),
  saturn: Object.freeze({ magnification: 33.0, referenceAU: 9.5 }),
  uranus: Object.freeze({ magnification: 152.0, referenceAU: 19.2 }),
  neptune: Object.freeze({ magnification: 246.0, referenceAU: 30.1 }),
});

// 観察プリセット。日付から時間を進めて動きを確かめる。
export const TELESCOPE_PRESETS = Object.freeze([
  Object.freeze({ id: 'venus-phases', name: '金星の満ち欠け', bodyId: 'venus', date: '2025-01-10', speedDaysPerSec: 12, note: '近づくと大きく三日月型に、遠ざかると小さく丸くなる' }),
  Object.freeze({ id: 'mars-loop', name: '火星の折り返し', bodyId: 'mars', date: '2018-06-05', speedDaysPerSec: 6, note: '内側の地球が火星を追い越すとき、見かけ上うしろへ戻る' }),
]);

const clamp = (value, lo, hi) => Math.min(hi, Math.max(lo, value));
const norm360 = (deg) => ((deg % 360) + 360) % 360;

// -180..180 へ折り返す。
function wrap180(deg) {
  let value = ((deg % 360) + 360) % 360;
  if (value > 180) value -= 360;
  return value;
}

function sub(a, b) {
  return [a[0] - b[0], a[1] - b[1], a[2] - b[2]];
}

function len(v) {
  return Math.hypot(v[0], v[1], v[2]);
}

function dot(a, b) {
  return a[0] * b[0] + a[1] * b[1] + a[2] * b[2];
}

function crossY(a, b) {
  return a[2] * b[0] - a[0] * b[2];
}

function angleBetweenDeg(a, b) {
  const denom = len(a) * len(b);
  if (denom === 0) return 0;
  return Math.acos(clamp(dot(a, b) / denom, -1, 1)) * DEG;
}

// 黄道座標（x, y, z）での黄経 [0..360)。-z 軸が黄経 90°。
export function geocentricLonLatDeg(earthAU, targetAU) {
  const d = sub(targetAU, earthAU);
  const r = len(d);
  const lonDeg = norm360(Math.atan2(-d[2], d[0]) * DEG);
  const latDeg = r === 0 ? 0 : Math.asin(clamp(d[1] / r, -1, 1)) * DEG;
  return { lonDeg, latDeg, distanceAU: r };
}

// 見かけの動きの向きを日本語ラベルへ。
function innerLabel(elongationDeg, side, distanceAU) {
  if (elongationDeg < 8) return distanceAU < 0.9 ? '内合付近' : '外合付近';
  return side === 'east' ? '宵の明星（夕方）' : '明けの明星（明け方）';
}

function outerLabel(elongationDeg, side) {
  if (elongationDeg > 165) return '衝（最も見やすい）';
  if (elongationDeg < 8) return '合付近';
  return side === 'east' ? '夕方〜夜の空' : '明け方の空';
}

// 地球から見た望遠鏡ビューの全量を返す。
export function computeTelescopeView(bodyId, days, { positionFn = positionAt } = {}) {
  const target = BODY_BY_ID[bodyId];
  if (!target || !target.a) return null;

  const earthAU = positionFn(EARTH, days);
  const targetAU = positionFn(target, days);

  const rel = sub(targetAU, earthAU);
  const distanceAU = len(rel);
  const distanceKm = distanceAU * AU_KM;

  const angularDiameterArcsec = (2 * Math.atan(target.km / (distanceAU * AU_KM))) * DEG * 3600;

  // 太陽−対象惑星−地球のなす角（輝面率の元）。
  const targetToSun = [-targetAU[0], -targetAU[1], -targetAU[2]];
  const targetToEarth = sub(earthAU, targetAU);
  const phaseAngleDeg = angleBetweenDeg(targetToSun, targetToEarth);
  const phaseRad = phaseAngleDeg * RAD;
  const illuminatedFraction = clamp((1 + Math.cos(phaseRad)) / 2, 0, 1);

  // 太陽−地球−対象惑星のなす角と、東西の別。
  const earthToSun = [-earthAU[0], -earthAU[1], -earthAU[2]];
  const elongationDeg = angleBetweenDeg(earthToSun, rel);
  // 黄経が太陽より大きければ東（夕方の空）。
  const side = crossY(earthToSun, rel) > 0 ? 'east' : 'west';

  const { lonDeg, latDeg } = geocentricLonLatDeg(earthAU, targetAU);

  // 前後0.5日の黄経差から見かけの移動量を求める。
  const lonAhead = geocentricLonLatDeg(positionFn(EARTH, days + 0.5), positionFn(target, days + 0.5)).lonDeg;
  const lonBehind = geocentricLonLatDeg(positionFn(EARTH, days - 0.5), positionFn(target, days - 0.5)).lonDeg;
  const lonRateDegPerDay = wrap180(lonAhead - lonBehind);
  const isApparentReverse = lonRateDegPerDay < 0;

  const isInner = len(targetAU) < len(earthAU);
  const configurationLabel = isInner
    ? innerLabel(elongationDeg, side, distanceAU)
    : outerLabel(elongationDeg, side);

  const optics = TELESCOPE_MAGNIFICATION[bodyId];
  const virtualCameraDistanceScene = sceneRadius(target) * optics.magnification * (distanceAU / optics.referenceAU);

  return {
    bodyId,
    name: target.name,
    earthAU,
    targetAU,
    distanceAU,
    distanceKm,
    angularDiameterArcsec,
    phaseAngleDeg,
    illuminatedFraction,
    illuminatedPercent: Math.round(illuminatedFraction * 1000) / 10,
    elongationDeg,
    side,
    tooCloseToSun: elongationDeg < 8,
    configurationLabel,
    lonDeg,
    latDeg,
    lonRateDegPerDay,
    isApparentReverse,
    motionLabel: isApparentReverse ? '折り返し中（地球が追い越し中）' : '順向きに移動中',
    virtualCameraDistanceScene,
  };
}

// 地球から見た黄経・黄緯の軌跡（アンラップ済み）。S字やループの描画に使う。
export function sampleGeocentricTrack(bodyId, centerDays, { halfSpanDays = 90, steps = 60, positionFn = positionAt } = {}) {
  const target = BODY_BY_ID[bodyId];
  if (!target || !target.a) return null;

  const count = Math.max(2, Math.floor(steps));
  const from = centerDays - halfSpanDays;
  const to = centerDays + halfSpanDays;
  const raw = [];
  for (let i = 0; i < count; i++) {
    const t = from + ((to - from) * i) / (count - 1);
    const earthAU = positionFn(EARTH, t);
    const targetAU = positionFn(target, t);
    const { lonDeg, latDeg } = geocentricLonLatDeg(earthAU, targetAU);
    raw.push({ t, lonDeg, latDeg });
  }

  // 黄経を連続値へ（-180..180 の差分を積み上げる）。
  const unwrapped = [raw[0].lonDeg];
  for (let i = 1; i < raw.length; i++) unwrapped.push(unwrapped[i - 1] + wrap180(raw[i].lonDeg - raw[i - 1].lonDeg));

  const centerIndex = raw.reduce((best, point, i) =>
    Math.abs(point.t - centerDays) < Math.abs(raw[best].t - centerDays) ? i : best, 0);
  const centerLon = unwrapped[centerIndex];

  const points = raw.map((point, i) => {
    const prev = unwrapped[Math.max(0, i - 1)];
    const next = unwrapped[Math.min(raw.length - 1, i + 1)];
    return {
      t: point.t,
      relLonDeg: unwrapped[i] - centerLon,
      latDeg: point.latDeg,
      isReverse: next - prev < 0,
    };
  });

  return {
    bodyId,
    centerDays,
    centerIndex,
    relLonDeg: points[centerIndex].relLonDeg,
    latDeg: points[centerIndex].latDeg,
    points,
    hasReverse: points.some((point) => point.isReverse),
    hasForward: points.some((point) => !point.isReverse),
  };
}

// 真上ミニ図（正規化 -1..+1）用の配置を返す。
export function computeMinimapLayout(bodyId, days, { positionFn = positionAt } = {}) {
  const target = BODY_BY_ID[bodyId];
  if (!target || !target.a) return null;

  const earthAU = positionFn(EARTH, days);
  const targetAU = positionFn(target, days);
  const earthR = len(earthAU);
  const targetR = len(targetAU);
  const scale = Math.max(earthR, targetR, 1e-6);

  const project = (v) => [v[0] / scale, -v[2] / scale];

  // 視線を地球→対象の向きへ延長した点（ミニ図のガイド線）。
  const dir = sub(targetAU, earthAU);
  const dirLen = len(dir) || 1;
  const sightLen = clamp((earthR + targetR) / scale, 0.2, 1.35);
  const sightPoint = [
    earthAU[0] / scale + (dir[0] / dirLen) * sightLen,
    -(earthAU[2] / scale + (dir[2] / dirLen) * sightLen),
  ];
  const sightNorm = Math.hypot(sightPoint[0], sightPoint[1]);
  if (sightNorm > 1.1) {
    sightPoint[0] *= 1.1 / sightNorm;
    sightPoint[1] *= 1.1 / sightNorm;
  }

  const earthToSun = [-earthAU[0], -earthAU[1], -earthAU[2]];
  const elongationDeg = angleBetweenDeg(earthToSun, dir);
  const side = crossY(earthToSun, dir) > 0 ? 'east' : 'west';

  return {
    bodyId,
    sun: [0, 0],
    earth: project(earthAU),
    target: project(targetAU),
    earthOrbitRatio: earthR / scale,
    targetOrbitRatio: targetR / scale,
    sightPoint,
    elongationDeg,
    side,
    distanceAU: len(dir),
  };
}

export { dateToJ2000Days, realPositionAt };
