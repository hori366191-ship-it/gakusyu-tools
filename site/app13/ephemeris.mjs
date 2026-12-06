// 実暦（J2000.0）計算モジュール。Three.js に依存しない純粋計算のみを扱う。
// 出典: NASA / JPL "Approximate Positions of the Major Planets"（Table 1: 1800–2050 AD,
// E. M. Standish 1992）。平均黄経 L0 / 近日点黄経 wBar0 とその世紀あたり変化率を用いる。
// 座標系は bodies.mjs の orbitalPoint と同一（黄道面、x = cos、-z = sin 側で黄経が増える）。
import { BODIES, orbitalPoint } from './bodies.mjs?v=20261206-interplanetary';

export const J2000_JD = 2451545.0;
export const J2000_MS = Date.UTC(2000, 0, 1, 12, 0, 0);
const MS_PER_DAY = 86400000;

export const EPHEMERIS_MIN_DATE = '1800-01-01';
export const EPHEMERIS_MAX_DATE = '2050-12-31';

// JPL Table 1（1800–2050 AD）の軌道要素。
// L0 [deg] / LRate [deg/century] / wBar0 [deg] / wBarRate [deg/century] / 追加調和項 b,c,s,f。
const ELEMENTS = Object.freeze({
  mercury: Object.freeze({ L0: 252.25032350, LRate: 149472.67411175, wBar0: 77.45779628, wBarRate: 0.16047689 }),
  venus: Object.freeze({ L0: 181.97909950, LRate: 58517.81538729, wBar0: 131.60246718, wBarRate: 0.00268329 }),
  earth: Object.freeze({ L0: 100.46457166, LRate: 35999.37244981, wBar0: 102.93768193, wBarRate: 0.32327364 }),
  mars: Object.freeze({ L0: -4.55343205, LRate: 19140.30268499, wBar0: -23.94362959, wBarRate: 0.44441088 }),
  jupiter: Object.freeze({ L0: 34.39644051, LRate: 3034.74612775, wBar0: 14.72847983, wBarRate: 0.21252668,
    b: -0.00012452, c: 0.06064060, s: -0.35635438, f: 38.35125000 }),
  saturn: Object.freeze({ L0: 49.95424423, LRate: 1222.49362201, wBar0: 92.59887831, wBarRate: -0.41897216,
    b: 0.00025899, c: -0.13434469, s: 0.87320147, f: 38.35125000 }),
  uranus: Object.freeze({ L0: 313.23810451, LRate: 428.48202785, wBar0: 170.95427630, wBarRate: 0.40805281,
    b: 0.00058331, c: -0.97731848, s: 0.17689245, f: 7.67025000 }),
  neptune: Object.freeze({ L0: -55.12002969, LRate: 218.45945325, wBar0: 44.96476227, wBarRate: -0.32241464,
    b: -0.00041348, c: 0.68346318, s: -0.10162547, f: 7.67025000 }),
});

const RAD = Math.PI / 180;
const DEG = 180 / Math.PI;
const BODY_BY_ID = Object.freeze(Object.fromEntries(BODIES.map((body) => [body.id, body])));

// 'YYYY-MM-DD' を UTC 0 時のミリ秒へ。日付以外の書式は Date として解釈する。
function parseToMs(dateOrIso) {
  if (dateOrIso instanceof Date) return dateOrIso.getTime();
  if (typeof dateOrIso === 'string') {
    const match = /^(\d{4})-(\d{2})-(\d{2})$/.exec(dateOrIso.trim());
    if (match) return Date.UTC(Number(match[1]), Number(match[2]) - 1, Number(match[3]));
    return Date.parse(dateOrIso);
  }
  if (typeof dateOrIso === 'number' && Number.isFinite(dateOrIso)) return dateOrIso;
  return NaN;
}

const MIN_DAYS = Math.round((Date.UTC(1800, 0, 1) - J2000_MS) / MS_PER_DAY);
const MAX_DAYS = Math.round((Date.UTC(2050, 11, 31) - J2000_MS) / MS_PER_DAY);

// J2000.0（2000-01-01 12:00 UTC）からの経過日数。範囲外は 1800-01-01..2050-12-31 へ寄せる。
export function dateToJ2000Days(dateOrIso) {
  const ms = parseToMs(dateOrIso);
  if (!Number.isFinite(ms)) return MIN_DAYS;
  const days = (ms - J2000_MS) / MS_PER_DAY;
  return Math.min(MAX_DAYS, Math.max(MIN_DAYS, days));
}

// J2000.0 からの経過日数を UTC の Date へ戻す。
export function j2000DaysToDate(j2000Days) {
  return new Date(J2000_MS + Number(j2000Days) * MS_PER_DAY);
}

function pad2(value) {
  return String(value).padStart(2, '0');
}

// '2026年12月6日' 形式。
export function formatCalendarDate(j2000Days) {
  const date = j2000DaysToDate(j2000Days);
  return `${date.getUTCFullYear()}年${date.getUTCMonth() + 1}月${date.getUTCDate()}日`;
}

// '2026-12-06' 形式（<input type="date"> 用）。
export function formatIsoDate(j2000Days) {
  const date = j2000DaysToDate(j2000Days);
  return `${date.getUTCFullYear()}-${pad2(date.getUTCMonth() + 1)}-${pad2(date.getUTCDate())}`;
}

// 天体の J2000.0 平均近点角 M [rad]。b,c,s,f の追加項は巨大惑星のみ有効。
function meanAnomalyRad(body, j2000Days) {
  const el = ELEMENTS[body.id];
  const T = j2000Days / 36525;
  const L = el.L0 + el.LRate * T;
  const wBar = el.wBar0 + el.wBarRate * T;
  let m = L - wBar;
  if (el.b) m += el.b * T * T + el.c * Math.cos(el.f * T * RAD) + el.s * Math.sin(el.f * T * RAD);
  return m * RAD;
}

// setPositionProvider にそのまま渡せる実暦版の位置関数。太陽は原点。
export function realPositionAt(body, j2000Days) {
  if (!body || !body.a) return [0, 0, 0];
  return orbitalPoint(body, meanAnomalyRad(body, j2000Days));
}

// 実暦の基準となる代表的な天文イベント（5件）。
export const EPHEMERIS_EVENTS = Object.freeze([
  Object.freeze({ id: 'mars-2003', name: '火星大接近（2003年）', date: '2003-08-27', focus: 'mars', note: '約6万年ぶりの大接近（約0.37 AU）' }),
  Object.freeze({ id: 'venus-2012', name: '金星の太陽面通過（2012年）', date: '2012-06-06', focus: 'venus', note: '太陽・金星・地球が一直線に並ぶ日' }),
  Object.freeze({ id: 'mars-2018', name: '火星大接近（2018年）', date: '2018-07-31', focus: 'mars', note: '近年最大級の接近（約0.39 AU）' }),
  Object.freeze({ id: 'conjunction-2020', name: '木星・土星 超大接近（2020年）', date: '2020-12-21', focus: 'jupiter', note: '地球から見て木星と土星がほぼ重なる日' }),
  Object.freeze({ id: 'mars-2035', name: '次の火星大接近（2035年）', date: '2035-09-11', focus: 'mars', note: '次に起こる大接近の配置' }),
]);

export { BODY_BY_ID, ELEMENTS, DEG, RAD };
