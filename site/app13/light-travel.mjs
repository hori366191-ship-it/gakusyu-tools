// 光速パルス・移動時間メーター・ケプラー第2法則・真上3Dチルトの純粋計算。
// Three.js に依存せず、天体データ（bodies.mjs）だけを参照する。
// 距離は軌道要素から求めた3Dユークリッド距離 [AU] を使う。
import { AU_KM, BODIES, positionAt, RAD } from './bodies.mjs?v=20261206-interplanetary';

// 光速 [km/s]（定義値）。
export const LIGHT_KM_PER_SEC = 299792.458;
// 光速 [AU/s]。約 0.002004 AU/s（1 AU を約 499 秒で進む）。
export const LIGHT_AU_PER_SEC = LIGHT_KM_PER_SEC / AU_KM;
// 光速パルスの表示上限 [AU]。外側の惑星まで届かせないための見た目の上限。
export const LIGHT_PULSE_MAX_AU = 32;
// パルスの進み方の倍率。60 倍で「1 秒＝1 分」、600 倍で「1 秒＝10 分」。
export const LIGHT_SPEED_SCALES = Object.freeze([1, 60, 600]);

// 移動時間メーターで比べる4つの移動手段。
export const TRAVEL_MODES = Object.freeze([
  Object.freeze({ id: 'light', name: '光', speedKmPerSec: 299792.458, note: '秒速 約30万 km' }),
  Object.freeze({ id: 'voyager', name: '探査機（ボイジャー級）', speedKmPerSec: 17.0, note: '秒速 17 km' }),
  Object.freeze({ id: 'jet', name: 'ジェット機', speedKmPerSec: 900 / 3600, note: '時速 900 km' }),
  Object.freeze({ id: 'shinkansen', name: '新幹線', speedKmPerSec: 300 / 3600, note: '時速 300 km' }),
]);

const byId = new Map(BODIES.map(body => [body.id, body]));

const clamp = (value, min, max) => Math.min(max, Math.max(min, value));

// 実時間から光速パルスが広がる半径 [AU] を返す。上限でクランプする。
export function lightPulseRadiusAU(elapsedRealSeconds, speedScale = 60) {
  const elapsed = Number.isFinite(elapsedRealSeconds) ? Math.max(0, elapsedRealSeconds) : 0;
  const scale = Number.isFinite(speedScale) ? Math.max(0, speedScale) : 0;
  return Math.min(LIGHT_PULSE_MAX_AU, elapsed * scale * LIGHT_AU_PER_SEC);
}

// 2天体の3Dユークリッド距離 [AU]。同一IDは0、不明IDは null。
export function distanceBetweenBodiesAU(fromId, toId, days = 0) {
  const from = byId.get(fromId);
  const to = byId.get(toId);
  if (!from || !to) return null;
  if (from.id === to.id) return 0;
  const a = positionAt(from, days);
  const b = positionAt(to, days);
  return Math.hypot(a[0] - b[0], a[1] - b[1], a[2] - b[2]);
}

const numberFormat = new Intl.NumberFormat('ja-JP', { maximumFractionDigits: 1 });

// 秒数を読みやすい日本語の所要時間へ整形する。
export function formatDurationSeconds(seconds) {
  const s = Number.isFinite(seconds) ? Math.max(0, seconds) : 0;
  if (s < 1) return '0秒';
  if (s < 60) return `${Math.round(s)}秒`;
  if (s < 3600) {
    const minutes = Math.floor(s / 60);
    const rest = Math.round(s - minutes * 60);
    if (rest >= 60) return `${minutes + 1}分`;
    return rest > 0 ? `${minutes}分${rest}秒` : `${minutes}分`;
  }
  if (s < 86400) {
    const hours = Math.floor(s / 3600);
    const minutes = Math.round((s - hours * 3600) / 60);
    if (minutes >= 60) return `${hours + 1}時間`;
    return minutes > 0 ? `${hours}時間${minutes}分` : `${hours}時間`;
  }
  const days = s / 86400;
  if (days < 60) return `約${Math.max(1, Math.round(days))}日`;
  if (days < 730) return `約${Math.max(1, Math.round(days / 30.44))}か月`;
  const years = days / 365.256;
  if (years < 10000) return `約${numberFormat.format(years)}年`;
  return `約${numberFormat.format(years / 10000)}万年`;
}

// AU と km を並べた簡潔な距離表記。
export function formatDistanceAU(au) {
  const value = Number.isFinite(au) ? Math.max(0, au) : 0;
  const km = value * AU_KM;
  let kmLabel;
  if (km >= 1e8) kmLabel = `約${numberFormat.format(km / 1e8)}億 km`;
  else if (km >= 1e4) kmLabel = `約${numberFormat.format(km / 1e4)}万 km`;
  else kmLabel = `${numberFormat.format(km)} km`;
  return `${value.toFixed(2)} AU（${kmLabel}）`;
}

// 2天体間の移動時間を4つの移動手段で返す。
export function computeTravelTimes(fromId, toId, days = 0) {
  const from = byId.get(fromId);
  const to = byId.get(toId);
  if (!from || !to) return null;
  const distanceAU = distanceBetweenBodiesAU(fromId, toId, days);
  const distanceKm = distanceAU * AU_KM;
  const rows = TRAVEL_MODES.map(mode => {
    const seconds = distanceKm / mode.speedKmPerSec;
    return Object.freeze({
      id: mode.id,
      name: mode.name,
      note: mode.note,
      seconds,
      label: formatDurationSeconds(seconds),
    });
  });
  return Object.freeze({
    from: from.id,
    to: to.id,
    distanceAU,
    distanceKm,
    distanceLabel: formatDistanceAU(distanceAU),
    rows: Object.freeze(rows),
  });
}

// 全8惑星の太陽からの距離と光の到達時間を、近い順に返す。
export function lightWaveEvents(days = 0) {
  const events = BODIES.filter(body => body.a).map(body => {
    const distanceAU = distanceBetweenBodiesAU('sun', body.id, days);
    const seconds = (distanceAU * AU_KM) / LIGHT_KM_PER_SEC;
    return Object.freeze({
      id: body.id,
      name: body.name,
      distanceAU,
      seconds,
      label: formatDurationSeconds(seconds),
    });
  });
  events.sort((a, b) => a.distanceAU - b.distanceAU);
  return Object.freeze(events);
}

// ケプラー第2法則の代表的な対象と、比べる日数。
export const KEPLER_PRESETS = Object.freeze({
  mercury: 10,
  venus: 20,
  earth: 30,
  mars: 45,
  jupiter: 300,
  saturn: 700,
});

// 「今の扇形」を観察しやすい推奨の再生速度 [日/秒]。
// 内惑星はゆっくり、外惑星は速くしないと動きが見えない。
export const KEPLER_VIEW_SPEEDS = Object.freeze({
  mercury: 5,
  venus: 10,
  earth: 15,
  mars: 25,
  jupiter: 120,
  saturn: 250,
});

// 1公転上へ等間隔に置いた扇形を、同じ日数分だけ掃かせて面積を比べる。
// 索引0が近日点（平均近点角 M=0）を中央に挟む形、count=4 なら索引2が遠日点（M=π）。
// 時間では絶対に動かない固定基準として使うため baseDays は受け取っても無視する。
export function computeKeplerSectors(bodyId, _baseDays = 0, { spanDays, count = 4, steps = 24 } = {}) {
  const body = byId.get(bodyId);
  if (!body || !body.a) return null;
  const span = Number.isFinite(spanDays) && spanDays > 0
    ? spanDays
    : KEPLER_PRESETS[bodyId] ?? 30;
  const sectorCount = Math.max(1, Math.round(Number.isFinite(count) ? count : 4));
  const stepCount = Math.max(1, Math.round(Number.isFinite(steps) ? steps : 24));

  // 公転の開始位置のぶんだけずらし、索引0が近日点（M=0）を中央に挟む固定区間になるようにする。
  // 開始日を固定するので、時間が経っても座標は 1 ミリも変わらない。
  const perihelionOffset = -(body.phase / 360) * body.period;
  const minRadius = body.a * (1 - body.e);
  const maxRadius = body.a * (1 + body.e);
  const radiusSpan = maxRadius - minRadius;

  const sectors = [];
  for (let index = 0; index < sectorCount; index++) {
    const startDays = perihelionOffset - span / 2 + (index * body.period) / sectorCount;
    const endDays = startDays + span;
    const pointsAU = [];
    for (let k = 0; k <= stepCount; k++) {
      pointsAU.push(positionAt(body, startDays + (span * k) / stepCount));
    }

    let areaAU2 = 0;
    let arcLengthAU = 0;
    let radiusSum = 0;
    for (let k = 0; k < pointsAU.length; k++) {
      const p = pointsAU[k];
      radiusSum += Math.hypot(p[0], p[1], p[2]);
      if (k === 0) continue;
      const prev = pointsAU[k - 1];
      const cx = prev[1] * p[2] - prev[2] * p[1];
      const cy = prev[2] * p[0] - prev[0] * p[2];
      const cz = prev[0] * p[1] - prev[1] * p[0];
      areaAU2 += 0.5 * Math.hypot(cx, cy, cz);
      arcLengthAU += Math.hypot(p[0] - prev[0], p[1] - prev[1], p[2] - prev[2]);
    }
    const avgRadiusAU = radiusSum / pointsAU.length;
    const normalized = radiusSpan > 1e-9 ? (avgRadiusAU - minRadius) / radiusSpan : 0.5;
    const role = normalized <= 0.25 ? 'perihelion' : normalized >= 0.75 ? 'aphelion' : 'mid';

    sectors.push(Object.freeze({
      index,
      role,
      startDays,
      endDays,
      spanDays: span,
      pointsAU: Object.freeze(pointsAU),
      areaAU2,
      avgRadiusAU,
      arcLengthAU,
    }));
  }

  const areas = sectors.map(sector => sector.areaAU2);
  const maxArea = Math.max(...areas);
  const minArea = Math.min(...areas);
  const maxAreaDiffRatio = maxArea > 0 ? (maxArea - minArea) / maxArea : 0;

  return Object.freeze({
    body: body.id,
    spanDays: span,
    sectors: Object.freeze(sectors),
    maxAreaDiffRatio,
  });
}

// 現在時刻 [currentDays] を先端として、直近 spanDays 日間に掃いた「今の扇形」。
// 頂点の最後は positionAt(body, currentDays) と完全一致し、惑星にピッタリ追従する。
export function computeLiveKeplerSector(bodyId, currentDays = 0, { spanDays, steps = 28 } = {}) {
  const body = byId.get(bodyId);
  if (!body || !body.a) return null;
  const span = Number.isFinite(spanDays) && spanDays > 0
    ? spanDays
    : KEPLER_PRESETS[bodyId] ?? 30;
  const stepCount = Math.max(2, Math.round(Number.isFinite(steps) ? steps : 28));
  const endDays = Number.isFinite(currentDays) ? currentDays : 0;
  const startDays = endDays - span;

  const pointsAU = [];
  for (let k = 0; k <= stepCount; k++) {
    pointsAU.push(positionAt(body, startDays + (span * k) / stepCount));
  }
  // 先端は丸め誤差なしで現在位置に一致させる（惑星の見た目と扇形をずらさない）。
  const current = positionAt(body, endDays);
  pointsAU[pointsAU.length - 1] = current;

  let areaAU2 = 0;
  let arcLengthAU = 0;
  let radiusSum = 0;
  for (let k = 0; k < pointsAU.length; k++) {
    const p = pointsAU[k];
    radiusSum += Math.hypot(p[0], p[1], p[2]);
    if (k === 0) continue;
    const prev = pointsAU[k - 1];
    const cx = prev[1] * p[2] - prev[2] * p[1];
    const cy = prev[2] * p[0] - prev[0] * p[2];
    const cz = prev[0] * p[1] - prev[1] * p[0];
    areaAU2 += 0.5 * Math.hypot(cx, cy, cz);
    arcLengthAU += Math.hypot(p[0] - prev[0], p[1] - prev[1], p[2] - prev[2]);
  }

  return Object.freeze({
    body: body.id,
    startDays,
    endDays,
    spanDays: span,
    pointsAU: Object.freeze(pointsAU),
    areaAU2,
    avgRadiusAU: radiusSum / pointsAU.length,
    arcLengthAU,
    currentRadiusAU: Math.hypot(current[0], current[1], current[2]),
  });
}

// 真上ビューを注視点まわりに倒したカメラ姿勢。
// tiltDeg=0 は既存の真上ビューと完全に同じ位置を返す。
export function computeOverviewTiltPose(overheadAU, tiltDeg) {
  const x = overheadAU[0];
  const y = overheadAU[1];
  const z = overheadAU[2];
  const tilt = clamp(Number.isFinite(tiltDeg) ? tiltDeg : 0, 0, 72);
  const lookAtAU = Object.freeze([x, 0, z]);
  if (tilt === 0) return Object.freeze({ cameraAU: Object.freeze([x, y, z]), lookAtAU, tiltDeg: 0 });

  const tiltRad = tilt * RAD;
  const distance = y;
  const cameraAU = Object.freeze([
    x,
    distance * Math.cos(tiltRad),
    z + distance * Math.sin(tiltRad),
  ]);
  return Object.freeze({ cameraAU, lookAtAU, tiltDeg: tilt });
}
