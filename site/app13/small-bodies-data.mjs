// 準惑星・小惑星帯・ハレー彗星の純粋データと軌道計算。
// 座標系とスケールは bodies.mjs に合わせ、描画側から同じ変換で扱えるようにする。
import {
  TAU, RAD, AU_KM, SCENE_UNITS_PER_AU, orbitalPoint,
} from './bodies.mjs?v=20261206-interplanetary';

const SMALL_BODY_LIST = [
  {
    id: 'ceres',
    kind: '準惑星',
    name: 'ケレス',
    en: 'CERES',
    km: 469.7,
    oblateness: 0.074,
    shape: [1.12, 1.0, 0.94],
    a: 2.7675,
    e: 0.0758,
    inc: 10.59,
    node: 80.3,
    arg: 73.6,
    period: 1681.6,
    phase: 0.85,
    perihelionJ2000Days: -120,
    spinHours: 9.074,
    tilt: 4.0,
    color: '#a89f94',
    accent: '#d9d3c7',
    intro: '火星と木星の間の小惑星帯で最大の天体。ほぼ丸い形をしており、準惑星に分類されています。',
    task: '太陽から約 2.8 AU の軌道を回るケレスを小天体レイヤーで探し、明るいクレーターの模様を観察しよう。',
    why: 'ケレスの内部は氷と岩石が混ざった層でできていると考えられています。表面の白い点は塩の層が露出した場所です。軌道の傾きは約 10.6° で、多くの小惑星より少し傾いています。',
    facts: ['小惑星帯で最大の天体', '直径は約 940 km', '1 公転は約 4.6 年'],
    sourceNote: '半径・軌道要素は JPL Small-Body Database の値を丸めたものです。',
  },
  {
    id: 'pluto',
    kind: '準惑星',
    name: '冥王星',
    en: 'PLUTO',
    km: 1188.3,
    oblateness: 0,
    shape: [1.0, 1.0, 1.0],
    a: 39.482,
    e: 0.2488,
    inc: 17.16,
    node: 110.3,
    arg: 113.8,
    period: 90560,
    phase: 5.55,
    perihelionJ2000Days: -3765,
    spinHours: -153.29,
    tilt: 122.5,
    color: '#c9b39d',
    accent: '#eadbc8',
    intro: '太陽系の外縁を回る準惑星。軌道は大きく傾き、つぶれた楕円を描きます。',
    task: '冥王星の軌道がほかの惑星の面から大きく傾いていることと、太陽に近づく時期を確かめよう。',
    why: '冥王星の軌道は約 17° 傾き、離心率も大きいため、太陽からの距離が大きく変わります。1989 年に近日点を通過し、しばらくは海王星より太陽に近い位置にありました。自転は公転と逆向きで、1 日は地球時間で約 6.4 日です。',
    facts: ['公転周期は約 248 年', '軌道の傾きは約 17°', '大きな衛星カロンを伴う'],
    sourceNote: '半径・軌道要素は JPL Small-Body Database と NASA の公開値を丸めたものです。',
  },
  {
    id: 'halley',
    kind: '周期彗星',
    name: 'ハレー彗星',
    en: '1P/HALLEY',
    km: 5.5,
    oblateness: 0,
    shape: [1.45, 0.82, 0.78],
    a: 17.834,
    e: 0.9671,
    inc: 162.26,
    node: 58.4,
    arg: 111.3,
    period: 27510,
    phase: 0.0052,
    perihelionJ2000Days: -5074,
    spinHours: 52.8,
    tilt: 0,
    color: '#6d7785',
    accent: '#9be7ff',
    intro: '約 76 年ごとに太陽へ戻ってくる周期彗星。太陽に近づくと氷が昇華し、長い尾が伸びます。',
    task: '近日点の前後で尾の長さと向きがどう変わるか観察しよう。尾は太陽と反対側へ伸びます。',
    why: '彗星の核は氷とちりが混ざった小さな天体です。太陽に近づくと氷がガスになってコマを作り、太陽風と光の圧力で尾が太陽と反対側へ押し流されます。軌道は非常に細長く、傾きは約 162° で、惑星の公転とは逆向きに回っています。',
    facts: ['前回の近日点は 1986 年', '公転周期は約 76 年', '尾は太陽と反対側へ伸びる'],
    sourceNote: '半径・軌道要素は JPL Small-Body Database の値を丸めたものです。',
  },
];

export const SMALL_BODIES = Object.freeze(SMALL_BODY_LIST.map(body => Object.freeze({
  ...body,
  shape: Object.freeze([...body.shape]),
  facts: Object.freeze([...body.facts]),
})));

export const SMALL_BODY_BY_ID = Object.freeze(
  Object.fromEntries(SMALL_BODIES.map(body => [body.id, body])),
);

// 高離心率でも収束するケプラー方程式の解（E − e sin E = M）。
// M は [-π, π] に正規化し、初期値を工夫したうえでニュートン法を 14 回反復する。
export function solveHighEccentricAnomaly(mean, eccentricity) {
  const e = Math.min(Math.max(eccentricity, 0), 0.999999);
  let m = ((mean % TAU) + TAU) % TAU;
  if (m > Math.PI) m -= TAU;

  // 高離心率の近日点付近でも発散しない初期値（Danby の近似）。
  let E = m + e * Math.sin(m) * (1 + e * Math.cos(m));
  for (let n = 0; n < 14; n++) {
    const f = E - e * Math.sin(E) - m;
    const df = 1 - e * Math.cos(E);
    if (Math.abs(df) < 1e-12) break;
    E -= f / df;
  }
  return E;
}

// 離心近点角 E から軌道面上の座標を求め、arg / inc / node で回転させる。
// bodies.mjs の orbitalPoint と同じ回転式を使う。
function pointFromEccentric(body, E) {
  const a = body.a;
  const e = body.e;
  const x = a * (Math.cos(E) - e);
  const z = a * Math.sqrt(1 - e * e) * Math.sin(E);
  const w = body.arg * RAD;
  const i = body.inc * RAD;
  const n = body.node * RAD;
  const u = x * Math.cos(w) - z * Math.sin(w);
  const v = x * Math.sin(w) + z * Math.cos(w);
  return [
    u * Math.cos(n) - v * Math.cos(i) * Math.sin(n),
    v * Math.sin(i),
    -u * Math.sin(n) - v * Math.cos(i) * Math.cos(n),
  ];
}

// 平均近点角から [x, y, z] AU を返す。離心率が小さい天体は既存ソルバーに任せる。
function pointAtMean(body, mean) {
  if (body.e < 0.3) {
    return orbitalPoint({ a: body.a, e: body.e, peri: body.arg, i: body.inc, node: body.node }, mean);
  }
  return pointFromEccentric(body, solveHighEccentricAnomaly(mean, body.e));
}

export function smallBodyPositionAt(body, days, ephemerisOn = false) {
  if (!body) return [0, 0, 0];
  const mean = ephemerisOn
    ? TAU * ((days - body.perihelionJ2000Days) / body.period)
    : body.phase + TAU * (days / body.period);
  return pointAtMean(body, mean);
}

// 描画用のシーン座標（AU を画面単位へ換算）。
export function smallBodyScenePosition(positionAU) {
  return [
    positionAU[0] * SCENE_UNITS_PER_AU,
    positionAU[1] * SCENE_UNITS_PER_AU,
    positionAU[2] * SCENE_UNITS_PER_AU,
  ];
}

function heliocentricDistance(positionAU) {
  return Math.hypot(positionAU[0], positionAU[1], positionAU[2]);
}

// ハレー彗星が太陽から 0.68〜0.72 AU の見ごろに入る時刻を返す。
// 近日点から前方へ走査するので、モデル時刻でも実暦でも同じ手順で求まる。
export function halleyPerihelionDays(ephemerisOn = false) {
  const halley = SMALL_BODY_BY_ID.halley;
  const perihelionDay = ephemerisOn
    ? halley.perihelionJ2000Days
    : (-halley.phase / TAU) * halley.period;
  const step = 0.5;
  const limit = perihelionDay + halley.period * 0.4;
  for (let day = perihelionDay; day <= limit; day += step) {
    const r = heliocentricDistance(smallBodyPositionAt(halley, day, ephemerisOn));
    if (r >= 0.68) return day;
  }
  return perihelionDay;
}

// 離心近点角を等間隔に取ることで、近日点付近のカーブも滑らかになる。
export function sampleSmallBodyOrbit(body, steps = 240) {
  if (!body) return [];
  const total = Math.max(8, Math.floor(steps));
  const points = [];
  for (let index = 0; index < total; index++) {
    const E = (TAU * index) / total;
    const mean = E - body.e * Math.sin(E);
    points.push(pointAtMean(body, mean));
  }
  return points;
}

const clamp01 = value => Math.min(1, Math.max(0, value));
const normalize = vector => {
  const length = Math.hypot(vector[0], vector[1], vector[2]);
  if (length < 1e-12) return [0, 0, 0];
  return [vector[0] / length, vector[1] / length, vector[2] / length];
};

export function computeCometTailState(posAU, prevPosAU = null) {
  const r = heliocentricDistance(posAU);
  const antiSolarDir = r < 1e-9 ? [1, 0, 0] : [posAU[0] / r, posAU[1] / r, posAU[2] / r];

  const active = r < 5.5;
  const activity = clamp01((5.5 - r) / (5.5 - 0.586)) ** 1.5;

  let dustDir = antiSolarDir;
  if (prevPosAU) {
    const motion = [posAU[0] - prevPosAU[0], posAU[1] - prevPosAU[1], posAU[2] - prevPosAU[2]];
    const radialComponent = motion[0] * antiSolarDir[0] + motion[1] * antiSolarDir[1] + motion[2] * antiSolarDir[2];
    const tangent = [
      motion[0] - antiSolarDir[0] * radialComponent,
      motion[1] - antiSolarDir[1] * radialComponent,
      motion[2] - antiSolarDir[2] * radialComponent,
    ];
    const tangentLength = Math.hypot(tangent[0], tangent[1], tangent[2]);
    if (tangentLength > 1e-12) {
      const tilt = 18 * RAD;
      const tHat = [tangent[0] / tangentLength, tangent[1] / tangentLength, tangent[2] / tangentLength];
      dustDir = normalize([
        antiSolarDir[0] * Math.cos(tilt) - tHat[0] * Math.sin(tilt),
        antiSolarDir[1] * Math.cos(tilt) - tHat[1] * Math.sin(tilt),
        antiSolarDir[2] * Math.cos(tilt) - tHat[2] * Math.sin(tilt),
      ]);
    }
  }

  let statusLabel = '太陽から遠く、凍った核のまま旅しています';
  if (r < 1.2) statusLabel = '近日点付近 — 太陽風で尾が最大に伸びています';
  else if (r < 3.0) statusLabel = '太陽に近づき、氷が昇華して尾が伸びています';
  else if (r < 5.5) statusLabel = 'かすかにコマが輝きはじめています';

  return {
    r,
    active,
    activity,
    antiSolarDir,
    dustDir,
    ionLengthAU: activity > 0 ? 0.18 + activity * 1.45 : 0,
    dustLengthAU: (activity > 0 ? 0.18 + activity * 1.45 : 0) * 0.68,
    comaScale: 1 + activity * 6.5,
    statusLabel,
  };
}

function formatAu(value) {
  return `${value.toFixed(3)} AU`;
}

export function smallBodyReadings(body, posAU) {
  if (!body) return [];
  const r = heliocentricDistance(posAU);
  const perihelion = body.a * (1 - body.e);
  const aphelion = body.a * (1 + body.e);
  const spinDays = Math.abs(body.spinHours) / 24;
  return [
    ['平均半径', `${body.km.toLocaleString('en-US')} km`],
    ['軌道長半径', formatAu(body.a)],
    ['公転周期', `${(body.period / 365.256).toFixed(1)} 年`],
    ['太陽からの現在距離', formatAu(r)],
    ['近日点距離', formatAu(perihelion)],
    ['遠日点距離', formatAu(aphelion)],
    ['軌道の傾き', `${body.inc.toFixed(1)}°`],
    ['自転周期', `${spinDays.toFixed(2)} 日`],
    ['太陽からの距離（km）', `${Math.round(r * AU_KM).toLocaleString('en-US')} km`],
  ];
}

export const ASTEROID_BELT_COUNTS = Object.freeze({
  ultra: 2200,
  high: 1600,
  mid: 1000,
  lite: 450,
});

// 決定論的な線形合同法。同じ seed なら常に同じ小惑星帯になる。
export function generateAsteroidBeltSeeds(count, seed = 20261206) {
  const total = Math.max(0, Math.floor(count));
  let state = (Math.floor(seed) >>> 0) || 1;
  const next = () => {
    state = (state * 1664525 + 1013904223) >>> 0;
    return state / 4294967296;
  };

  const seeds = [];
  for (let index = 0; index < total; index++) {
    const a = 2.12 + next() * (3.28 - 2.12);
    const e = next() * 0.14;
    const incRad = (next() * 2 - 1) * 11 * RAD;
    const angle0 = next() * TAU;
    const angularSpeed = TAU / (365.256 * a ** 1.5);
    const size = 0.6 + next() * 2.4;
    const shade = 0.45 + next() * 0.5;
    seeds.push({ a, e, incRad, angle0, angularSpeed, size, shade });
  }
  return seeds;
}
