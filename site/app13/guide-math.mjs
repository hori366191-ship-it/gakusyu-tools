// 3D物理ガイドレイヤー用の純粋データ・幾何計算モジュール。
// Three.js には依存せず、天体データ（bodies.mjs / moons.mjs）と幾何計算だけを扱う。
import { BODIES, RAD, TAU } from './bodies.mjs?v=20261206-interplanetary';
import { MOONS, moonOffsetAt } from './moons.mjs?v=20261206-interplanetary';

// 視覚的なガイドの基準半径（天体半径比）。標準値。
const DEFAULT_RADII = Object.freeze({
  axisHalf: 1.65,
  equatorRadius: 1.22,
  spinArcRadius: 1.36,
  eclipticRadius: 1.48,
});

// 環や扁平率で見え方が変わる天体は比率を広げる。
const RADII_OVERRIDES = Object.freeze({
  sun: Object.freeze({ axisHalf: 2.2, equatorRadius: 1.5, spinArcRadius: 1.6, eclipticRadius: 1.7 }),
  jupiter: Object.freeze({ axisHalf: 1.78, equatorRadius: 1.32, spinArcRadius: 1.44, eclipticRadius: 1.56 }),
  saturn: Object.freeze({ axisHalf: 1.9, equatorRadius: 2.55, spinArcRadius: 1.5, eclipticRadius: 2.6 }),
  uranus: Object.freeze({ axisHalf: 1.8, equatorRadius: 2.2, spinArcRadius: 1.45, eclipticRadius: 2.3 }),
  neptune: Object.freeze({ axisHalf: 1.7, equatorRadius: 1.27, spinArcRadius: 1.4, eclipticRadius: 1.52 }),
  // 衛星は小さいので控えめな比率にする。
  moon: Object.freeze({ axisHalf: 1.4, equatorRadius: 1.1, spinArcRadius: 1.25, eclipticRadius: 1.3 }),
  triton: Object.freeze({ axisHalf: 1.4, equatorRadius: 1.1, spinArcRadius: 1.25, eclipticRadius: 1.3 }),
});

const BODY_BY_ID = new Map(BODIES.map(body => [body.id, body]));
const MOON_BY_ID = new Map(MOONS.map(moon => [moon.id, moon]));

function guideRadiiFor(id) {
  const override = RADII_OVERRIDES[id];
  if (override) return { ...DEFAULT_RADII, ...override };
  if (MOON_BY_ID.has(id)) return { ...DEFAULT_RADII, ...RADII_OVERRIDES.moon };
  return { ...DEFAULT_RADII };
}

// 衛星の自転軸傾き。同期自転衛星はほぼ0、イアペトゥス等は軌道面の傾きを使う。
function moonTiltDeg(moon) {
  return moon.planeTilt ?? 0;
}

function axisLabelFor(body, isSun, isMoon, tiltDeg, spinSign) {
  if (isSun) return `自転軸 ${tiltDeg.toFixed(1)}°`;
  if (isMoon) {
    return body.synchronous ? '自転軸（同期自転）' : `自転軸 ${tiltDeg.toFixed(1)}°`;
  }
  // 天王星のように約90°寝ている場合は「横倒し」、
  // 金星のように180°近くまで回っている場合は「逆自転」と表記する。
  if (tiltDeg > 135) return `地軸 ${tiltDeg.toFixed(1)}°（逆自転）`;
  if (tiltDeg > 90) return `地軸 ${tiltDeg.toFixed(1)}°（横倒し）`;
  if (spinSign < 0) return `地軸 ${tiltDeg.toFixed(1)}°（逆自転）`;
  return `地軸 ${tiltDeg.toFixed(1)}°`;
}

function spinLabelFor(isMoon, isSynchronous, spinSign) {
  if (isMoon && isSynchronous) return '潮汐ロック（常に主星向き）';
  if (spinSign < 0) return '自転：西向き（逆向き）';
  return '自転：東向き（順行）';
}

// 太陽・全8惑星・全21衛星のガイド仕様。未登録IDは null。
export function guideSpecFor(bodyId) {
  const planet = BODY_BY_ID.get(bodyId);
  const moon = MOON_BY_ID.get(bodyId);
  if (!planet && !moon) return null;

  const isSun = bodyId === 'sun';
  const isMoon = Boolean(moon);
  const tiltDeg = isMoon ? moonTiltDeg(moon) : planet.tilt;
  // world.mjs と同じく、180°を超える傾きは折り返して視覚化する。
  const visualTiltDeg = Math.min(tiltDeg, 180 - tiltDeg);

  const isSynchronous = isMoon ? Boolean(moon.synchronous) : false;
  let spinSign;
  if (isSynchronous) spinSign = 0;
  else if (isMoon) spinSign = moon.i > 90 ? -1 : 1;
  else spinSign = planet.spin < 0 ? -1 : 1;

  const isRetrogradeSpin = !isMoon && spinSign < 0;

  return {
    id: bodyId,
    name: (planet || moon).name,
    isSun,
    isMoon,
    parentId: isMoon ? moon.parentId : null,
    tiltDeg,
    visualTiltDeg,
    spinSign,
    isRetrogradeSpin,
    isSynchronous,
    axisLabel: axisLabelFor(moon || planet, isSun, isMoon, tiltDeg, spinSign),
    spinLabel: spinLabelFor(isMoon, isSynchronous, spinSign),
    guideRadii: guideRadiiFor(bodyId),
  };
}

// 赤道面（XZ平面）上の約240°の自転弧をサンプリングする。
// 返り値: { points: [[x,y,z], ...], tip: [x,y,z], tangent: [x,y,z] }
export function sampleSpinArcPoints(radius, spinSign, segments = 40) {
  const count = Math.max(2, Math.floor(segments));
  const direction = spinSign < 0 ? -1 : 1;
  const sweep = (TAU / 3) * 2 * direction; // 240°
  const points = [];
  for (let i = 0; i <= count; i++) {
    const angle = (sweep * i) / count;
    points.push([radius * Math.cos(angle), 0, radius * Math.sin(angle)]);
  }
  const endAngle = sweep;
  const tip = points[points.length - 1];
  // 進行方向の接線（正規化）。
  const tangent = [
    -Math.sin(endAngle) * direction,
    0,
    Math.cos(endAngle) * direction,
  ];
  return { points, tip, tangent };
}

// 衛星の1周分のオフセット点列（AU単位、閉ループ）。
export function sampleMoonOrbitLoop(moon, segments = 96) {
  const count = Math.max(8, Math.floor(segments));
  const points = [];
  for (let i = 0; i <= count; i++) {
    const days = (moon.period * i) / count;
    points.push(moonOffsetAt(moon, days));
  }
  return points;
}

// 軌道傾斜が90°を超える衛星は逆向き（トリトンなど）。
export function isRetrogradeMoon(moon) {
  return moon.i > 90;
}

export { RAD, TAU };
