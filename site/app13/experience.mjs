// 「もしこの星に立ったら？」体感パネル用の純粋データ・計算モジュール。
// Three.js には依存せず、天体データ（bodies.mjs / moons.mjs）だけを参照する。
// 物性値は NASA Planetary Fact Sheet / JPL SSD に基づく代表値。
import { BODIES } from './bodies.mjs?v=20261206-interplanetary';
import { MOONS } from './moons.mjs?v=20261206-interplanetary';

// 地球の基準値。
export const EARTH_GRAVITY = 9.80665; // 地球の表面重力 [m/s²]
export const EARTH_JUMP_M = 0.45; // 地球での標準的な垂直跳びの高さ [m]
export const EARTH_YEAR_DAYS = 365.256; // 地球の公転周期 [日]
export const EARTH_SUN_ANGULAR_DEG = 0.533; // 地球から見た太陽の視直径 [度]

// 入力の既定値。
export const STAND_DEFAULTS = Object.freeze({ weightKg: 50, ageYears: 14 });

const INPUT_LIMITS = Object.freeze({
  weightKg: Object.freeze({ min: 10, max: 150 }),
  ageYears: Object.freeze({ min: 1, max: 100 }),
});

// 全30天体（太陽1＋惑星8＋衛星21）の体感用データ。
// g: 表面重力 [m/s²] / escapeKms: 脱出速度 [km/s]
// surfaceType: 'solid' | 'gas' | 'star'
// solarDayHours: 1日の長さ [hours]（太陽は null）
const RAW_STAND_DATA = {
  // 太陽
  sun: { g: 274.0, escapeKms: 617.7, surfaceType: 'star', solarDayHours: null,
    note: '光球での重力（実際には立てません）' },
  // 惑星
  mercury: { g: 3.70, escapeKms: 4.25, surfaceType: 'solid', solarDayHours: 4222.6,
    note: '昼は灼熱・夜は極寒の地表' },
  venus: { g: 8.87, escapeKms: 10.36, surfaceType: 'solid', solarDayHours: 2802.0,
    note: '硫酸の雲と厚い大気に覆われた地表' },
  earth: { g: 9.80665, escapeKms: 11.186, surfaceType: 'solid', solarDayHours: 24.0,
    note: '標準的な重力（1g）の基準' },
  mars: { g: 3.72, escapeKms: 5.03, surfaceType: 'solid', solarDayHours: 24.66,
    note: '地球の約38%の重力、薄い大気' },
  jupiter: { g: 24.79, escapeKms: 59.5, surfaceType: 'gas', solarDayHours: 9.93,
    note: '1気圧の雲頂での重力' },
  saturn: { g: 10.44, escapeKms: 35.5, surfaceType: 'gas', solarDayHours: 10.66,
    note: '1気圧の雲頂での重力。環の下に固体表面はない' },
  uranus: { g: 8.69, escapeKms: 21.3, surfaceType: 'gas', solarDayHours: 17.24,
    note: '1気圧の雲頂での重力。横倒しの自転軸' },
  neptune: { g: 11.15, escapeKms: 23.5, surfaceType: 'gas', solarDayHours: 16.11,
    note: '1気圧の雲頂での重力。太陽から最も遠い' },
  // 衛星
  moon: { g: 1.62, escapeKms: 2.38, surfaceType: 'solid', solarDayHours: 708.7,
    note: '地球の約1/6の重力、大気はほぼない' },
  phobos: { g: 0.0057, escapeKms: 0.011, surfaceType: 'solid', solarDayHours: 7.65,
    note: '脱出速度が非常に小さく、強く跳ぶと宇宙へ飛び出すレベル' },
  deimos: { g: 0.0030, escapeKms: 0.0056, surfaceType: 'solid', solarDayHours: 30.3,
    note: '脱出速度が非常に小さく、強く跳ぶと宇宙へ飛び出すレベル' },
  io: { g: 1.796, escapeKms: 2.558, surfaceType: 'solid', solarDayHours: 42.46,
    note: '太陽系で最も火山活動が活発な天体' },
  europa: { g: 1.315, escapeKms: 2.025, surfaceType: 'solid', solarDayHours: 84.6,
    note: '氷の殻の下に海があると考えられている' },
  ganymede: { g: 1.428, escapeKms: 2.741, surfaceType: 'solid', solarDayHours: 171.7,
    note: '太陽系最大の衛星、固有の磁場をもつ' },
  callisto: { g: 1.236, escapeKms: 2.440, surfaceType: 'solid', solarDayHours: 400.6,
    note: '古いクレーターに覆われた表面' },
  mimas: { g: 0.064, escapeKms: 0.159, surfaceType: 'solid', solarDayHours: 22.6,
    note: '巨大なクレーターをもつ小さな衛星' },
  enceladus: { g: 0.113, escapeKms: 0.239, surfaceType: 'solid', solarDayHours: 32.9,
    note: '南極から水蒸気を噴き出す' },
  tethys: { g: 0.146, escapeKms: 0.394, surfaceType: 'solid', solarDayHours: 45.3,
    note: 'ほぼ氷でできた明るい衛星' },
  dione: { g: 0.232, escapeKms: 0.510, surfaceType: 'solid', solarDayHours: 65.7,
    note: '氷の崖が走る表面' },
  rhea: { g: 0.264, escapeKms: 0.635, surfaceType: 'solid', solarDayHours: 108.4,
    note: '氷を主成分とするクレーターの多い衛星' },
  titan: { g: 1.352, escapeKms: 2.639, surfaceType: 'solid', solarDayHours: 382.7,
    note: '厚い大気と地表の液体メタンの湖' },
  iapetus: { g: 0.223, escapeKms: 0.573, surfaceType: 'solid', solarDayHours: 1903.9,
    note: '明暗がくっきり分かれた二色の表面' },
  miranda: { g: 0.079, escapeKms: 0.193, surfaceType: 'solid', solarDayHours: 33.9,
    note: '切り立った地形が並ぶ小さな衛星' },
  ariel: { g: 0.249, escapeKms: 0.559, surfaceType: 'solid', solarDayHours: 60.5,
    note: '明るく若い表面をもつ衛星' },
  umbriel: { g: 0.25, escapeKms: 0.520, surfaceType: 'solid', solarDayHours: 99.5,
    note: '暗く古いクレーターの表面' },
  titania: { g: 0.367, escapeKms: 0.774, surfaceType: 'solid', solarDayHours: 208.9,
    note: '天王星最大の衛星' },
  oberon: { g: 0.354, escapeKms: 0.734, surfaceType: 'solid', solarDayHours: 323.1,
    note: 'クレーターに富む古い表面' },
  triton: { g: 0.779, escapeKms: 1.455, surfaceType: 'solid', solarDayHours: 141.1,
    note: '公転と逆向きに回る捕獲された衛星' },
  nereid: { g: 0.071, escapeKms: 0.172, surfaceType: 'solid', solarDayHours: 8643.2,
    note: '非常に細長い軌道をもつ衛星' },
};

export const STAND_DATA = Object.freeze(
  Object.fromEntries(Object.entries(RAW_STAND_DATA).map(([id, data]) => [id, Object.freeze({ ...data })]))
);

// 天体の索引（惑星・太陽・衛星をひとつにまとめる）。
const BODY_BY_ID = new Map(BODIES.map(body => [body.id, body]));
const MOON_BY_ID = new Map(MOONS.map(moon => [moon.id, moon]));

// 脱出速度の 20% を超えると「宇宙へ飛び出す」とみなす。
const NEAR_ESCAPE_FRACTION = 0.2;
// 地球で 0.45m 跳ぶときの初速 [m/s]。全天体で同じ初速を使う。
const JUMP_INITIAL_SPEED = Math.sqrt(2 * EARTH_JUMP_M * EARTH_GRAVITY);

// 入力を所定の範囲へ丸める。NaN・非数は既定値に戻す。
function clampOne(value, { min, max }, fallback) {
  const number = Number(value);
  if (!Number.isFinite(number)) return fallback;
  return Math.min(max, Math.max(min, number));
}

export function clampStandInput({ weightKg, ageYears } = {}) {
  return Object.freeze({
    weightKg: clampOne(weightKg, INPUT_LIMITS.weightKg, STAND_DEFAULTS.weightKg),
    ageYears: clampOne(ageYears, INPUT_LIMITS.ageYears, STAND_DEFAULTS.ageYears),
  });
}

export function hasStandData(bodyId) {
  return Object.hasOwn(STAND_DATA, bodyId);
}

// 1日の長さを読みやすい文字列にする（例: 「24.0時間」「約9時間56分」「約116.8地球日」）。
function formatDayLabel(hours) {
  if (hours == null) return '—';
  if (hours < 48) {
    const whole = Math.floor(hours + 1e-9);
    const minutes = Math.round((hours - whole) * 60);
    if (minutes === 0) return `${hours.toFixed(1)}時間`;
    if (minutes === 60) return `${(whole + 1).toFixed(1)}時間`;
    return `約${whole}時間${minutes}分`;
  }
  return `約${(hours / 24).toFixed(1)}地球日`;
}

export function formatWeightKg(kg) {
  if (kg == null || !Number.isFinite(kg)) return '—';
  if (kg < 1) return `${Math.round(kg * 1000)} g`;
  return `${kg.toFixed(1)} kg`;
}

export function formatJumpMeters(meters) {
  if (meters == null || !Number.isFinite(meters)) return '—';
  if (meters < 1) return `${Math.round(meters * 100)} cm`;
  if (meters < 10) return `${meters.toFixed(2)} m`;
  return `${meters.toFixed(1)} m`;
}

export function formatPlanetAge(years) {
  if (years == null || !Number.isFinite(years)) return '—';
  return `${years.toFixed(1)} 歳`;
}

export function formatSunRatio(ratio) {
  if (ratio == null || !Number.isFinite(ratio)) return '—';
  return `${ratio.toFixed(2)} 倍`;
}

export function formatBrightnessRatio(ratio) {
  if (ratio == null || !Number.isFinite(ratio)) return '—';
  if (ratio >= 0.01) return `${ratio.toFixed(2)} 倍`;
  return `約 1/${Math.round(1 / ratio)}`;
}

// 天体IDから体感用メトリクスを計算する。未登録のIDなら null。
export function computeStandMetrics(bodyId, input = {}) {
  const data = STAND_DATA[bodyId];
  const body = BODY_BY_ID.get(bodyId) || MOON_BY_ID.get(bodyId);
  if (!data || !body) return null;

  const { weightKg, ageYears } = clampStandInput(input);
  const isMoon = MOON_BY_ID.has(bodyId);
  const isSun = bodyId === 'sun';
  const parent = isMoon ? BODY_BY_ID.get(body.parentId) : null;

  const gravityRatio = data.g / EARTH_GRAVITY;
  const apparentWeightKg = weightKg * gravityRatio;
  const jumpMeters = EARTH_JUMP_M / gravityRatio;
  const jumpFlightSeconds = (2 * JUMP_INITIAL_SPEED) / data.g;
  const nearEscape = JUMP_INITIAL_SPEED >= data.escapeKms * 1000 * NEAR_ESCAPE_FRACTION;

  // 太陽の周りを1周する日数。衛星は主星の公転周期を使う。
  const solarOrbitDays = isSun ? null : (isMoon ? parent.period : body.period);
  const planetAge = solarOrbitDays == null ? null : (ageYears * EARTH_YEAR_DAYS) / solarOrbitDays;

  const au = isSun ? 0 : (isMoon ? parent.a : body.a);
  const hasSunView = !isSun;

  return {
    id: body.id,
    name: body.name,
    surfaceType: data.surfaceType,
    isMoon,
    parentId: isSun ? null : (isMoon ? body.parentId : 'sun'),
    parentName: isSun ? null : (isMoon ? parent.name : '太陽'),
    weightKg,
    ageYears,
    g: data.g,
    gravityRatio,
    apparentWeightKg,
    jumpMeters,
    jumpFlightSeconds,
    nearEscape,
    solarOrbitDays,
    planetAge,
    moonOrbitDays: isMoon ? body.period : null,
    solarDayHours: data.solarDayHours,
    dayLabel: formatDayLabel(data.solarDayHours),
    au,
    sunAngularRatio: hasSunView ? 1 / au : null,
    sunAngularDeg: hasSunView ? EARTH_SUN_ANGULAR_DEG / au : null,
    sunBrightnessRatio: hasSunView ? 1 / (au * au) : null,
    note: data.note,
  };
}
