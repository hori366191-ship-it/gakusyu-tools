// 星間ダイレクトフライト（天体から天体への直接移動）の純粋計算。
// Three.js に依存せず、距離の換算に必要な AU 定義だけを bodies.mjs から借りる。
// 座標はすべて [x, y, z] の AU 単位。描画側で 1000 倍してシーン座標へ変換する。
import { AU_KM } from './bodies.mjs?v=20261206-interplanetary';

// 光が 1 AU を進むのに要する秒数（約 499.00478 秒）。
export const LIGHT_SECONDS_PER_AU = AU_KM / 299792.458;

// 自動グランドツアーの基本順序（太陽を出発し、内側から外側へ）。
export const GRAND_TOUR_BASE = Object.freeze([
  'mercury', 'venus', 'earth', 'mars', 'jupiter', 'saturn', 'uranus', 'neptune',
]);

// 小天体まで含めた拡張順序。末尾のハレー彗星から水星へ戻ってループする。
export const GRAND_TOUR_EXTENDED = Object.freeze([...GRAND_TOUR_BASE, 'pluto', 'halley']);

// 各天体で立ち止まる秒数。
export const GRAND_TOUR_DWELL_SEC = 5.5;
// 星間フライトの標準所要秒数。
export const INTERPLANETARY_DURATION_SEC = 4.6;

// 3 フェーズの区切り（離脱 / 星間航行 / 減速接近）。
const DEPART_END = 0.28;
const CRUISE_END = 0.72;

// 視線の切り替え区間（出発天体 → 目的天体）。viewer 側のクォータニオン補間に渡す。
const LOOK_SWITCH_START = 0.14;
const LOOK_SWITCH_END = 0.32;

// 進行段階の日本語ラベル。
const PHASE_LABELS = Object.freeze({
  depart: '離脱中',
  cruise: '星間航行中',
  approach: '減速・接近中',
});

// ---- 小さなベクトル演算（内部専用） ---------------------------------------

const clamp = (value, min, max) => Math.min(max, Math.max(min, value));
const add = (a, b) => [a[0] + b[0], a[1] + b[1], a[2] + b[2]];
const sub = (a, b) => [a[0] - b[0], a[1] - b[1], a[2] - b[2]];
const scale = (a, s) => [a[0] * s, a[1] * s, a[2] * s];
const dot = (a, b) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2];
const length = a => Math.hypot(a[0], a[1], a[2]);
const cross = (a, b) => [
  a[1] * b[2] - a[2] * b[1],
  a[2] * b[0] - a[0] * b[2],
  a[0] * b[1] - a[1] * b[0],
];
const lerp3 = (a, b, t) => [
  a[0] + (b[0] - a[0]) * t,
  a[1] + (b[1] - a[1]) * t,
  a[2] + (b[2] - a[2]) * t,
];

// 長さ 1 に正規化する。長さが極端に小さいときは fallback を返す。
function normalize(a, fallback = [0, 0, 1]) {
  const len = length(a);
  if (!Number.isFinite(len) || len < 1e-9) return fallback.slice();
  return [a[0] / len, a[1] / len, a[2] / len];
}

const smoothstep = t => {
  const x = clamp(t, 0, 1);
  return x * x * (3 - 2 * x);
};
const easeInCubic = t => clamp(t, 0, 1) ** 3;
const easeOutCubic = t => 1 - (1 - clamp(t, 0, 1)) ** 3;

// 数値でない入力は 0 扱いにして [x, y, z] へ揃える。
function toVec(value) {
  if (!Array.isArray(value) || value.length < 3) return [0, 0, 0];
  return [
    Number.isFinite(value[0]) ? value[0] : 0,
    Number.isFinite(value[1]) ? value[1] : 0,
    Number.isFinite(value[2]) ? value[2] : 0,
  ];
}

// 2 次ベジェ曲線上の点。
function quadraticPoint(p0, p1, p2, t) {
  const k = 1 - t;
  return [
    k * k * p0[0] + 2 * k * t * p1[0] + t * t * p2[0],
    k * k * p0[1] + 2 * k * t * p1[1] + t * t * p2[1],
    k * k * p0[2] + 2 * k * t * p1[2] + t * t * p2[2],
  ];
}

// 曲線を粗く標本化したときの原点からの最短距離。
function minimumCurveDistance(p0, p1, p2) {
  let min = Infinity;
  for (let i = 0; i <= 40; i++) {
    min = Math.min(min, length(quadraticPoint(p0, p1, p2, i / 40)));
  }
  return min;
}

// 線分（a→b）と原点の最短距離。
function segmentDistanceToOrigin(a, b) {
  const ab = sub(b, a);
  const denom = dot(ab, ab);
  if (denom < 1e-12) return length(a);
  const t = clamp(-dot(a, ab) / denom, 0, 1);
  return length(add(a, scale(ab, t)));
}

// ---- ツアー順序 -----------------------------------------------------------

// ツアーで訪れる天体 ID の並び。小天体を含めるかを切り替えられる。
export function getTourStops(includeSmallBodies = false) {
  return includeSmallBodies ? GRAND_TOUR_EXTENDED : GRAND_TOUR_BASE;
}

// 現在見ている天体から「次の星へ飛ぶ」候補を返す。
// 衛星（parentId あり）は主星を基準に次の惑星へ進む。太陽は水星へ、
// 並びの末尾は水星へ戻ってループする。
export function nextDestinationFor(currentId, parentId = null, includeSmallBodies = false) {
  const stops = getTourStops(includeSmallBodies);
  const baseId = typeof parentId === 'string' && parentId.length > 0 ? parentId : currentId;
  if (baseId === 'sun') return 'mercury';
  const index = stops.indexOf(baseId);
  if (index === -1) return 'mercury';
  return stops[(index + 1) % stops.length];
}

// ---- 光速時間・距離の整形 -------------------------------------------------

// 光が進む時間を日本語で表す。無効値や 0 以下は空文字。
export function formatLightTravel(distanceAU) {
  if (!Number.isFinite(distanceAU) || distanceAU <= 0) return '';
  const sec = distanceAU * LIGHT_SECONDS_PER_AU;
  if (sec < 1) return '光で 1 秒未満';
  if (sec < 60) return `光で ${sec.toFixed(1)} 秒`;
  if (sec < 3600) return `光で ${(sec / 60).toFixed(1)} 分`;
  return `光で ${(sec / 3600).toFixed(2)} 時間`;
}

// 距離を AU・億 km・万 km・km から読みやすい単位で表す。
export function formatFlightDistance(distanceAU) {
  if (!Number.isFinite(distanceAU) || distanceAU < 0) return '';
  const au = distanceAU;
  const km = au * AU_KM;
  if (au >= 0.05) return `約 ${au.toFixed(2)} AU（${(km / 1e8).toFixed(2)} 億 km）`;
  if (km >= 1e6) return `約 ${Math.round(km / 1e4).toLocaleString('en-US')} 万 km`;
  if (km >= 1e4) return `約 ${(km / 1e4).toFixed(1)} 万 km`;
  return `約 ${Math.max(1, Math.round(km)).toLocaleString('en-US')} km`;
}

// マーカー用の短い距離表記。
function formatDistanceShort(distanceAU) {
  if (!Number.isFinite(distanceAU) || distanceAU < 0) return '';
  if (distanceAU >= 0.05) return `${distanceAU.toFixed(2)} AU`;
  const km = distanceAU * AU_KM;
  if (km >= 1e6) return `${Math.round(km / 1e4).toLocaleString('en-US')} 万 km`;
  if (km >= 1e4) return `${(km / 1e4).toFixed(1)} 万 km`;
  return `${Math.max(1, Math.round(km)).toLocaleString('en-US')} km`;
}

// 飛行テレメトリの文字列一式。到着間近は専用の短い文言にする。
export function formatFlightTelemetry({ fromName = '', toName = '', remainingAU = 0, totalAU = 0, phase = '' } = {}) {
  const remaining = Number.isFinite(remainingAU) ? Math.max(0, remainingAU) : 0;
  const total = Number.isFinite(totalAU) ? Math.max(0, totalAU) : 0;
  const nearArrival = total > 0 && remaining < Math.min(0.0005, total * 0.002);
  return {
    routeText: `${fromName} → ${toName}`,
    distanceText: nearArrival ? '到着間近' : formatFlightDistance(remaining),
    lightTimeText: formatLightTravel(remaining),
    phaseLabel: PHASE_LABELS[phase] ?? '',
  };
}

// ---- 3 フェーズの星間軌道 -------------------------------------------------

// 出発側・到着側の離脱距離・進入距離を決める共通の規則。
// 近距離のときは全体距離の 1/4 を上限にして行き過ぎを防ぐ。
function clearanceDistance(baseDist, clearance, totalAU) {
  const lower = baseDist * 1.8;
  let upper = Math.max(baseDist * 2.2, totalAU * 0.16);
  const nearCap = totalAU * 0.25;
  if (totalAU > 0 && nearCap < upper) upper = nearCap;
  if (upper < lower) upper = lower;
  return clamp(Math.max(baseDist * 6, clearance * 8), lower, upper);
}

// 出発天体・到着天体・太陽を貫通しない 3 フェーズ軌道の制御点を求める。
export function computeInterplanetaryRoute({
  fromAU,
  startCamAU,
  fromClearanceAU = 0,
  toAU,
  arrivalOffsetAU,
  toClearanceAU = 0,
} = {}) {
  const from = toVec(fromAU);
  const startCam = toVec(startCamAU);
  const to = toVec(toAU);
  const offset = toVec(arrivalOffsetAU);
  const fromClearance = Number.isFinite(fromClearanceAU) ? Math.max(0, fromClearanceAU) : 0;
  const toClearance = Number.isFinite(toClearanceAU) ? Math.max(0, toClearanceAU) : 0;

  const span = sub(to, from);
  const totalAU = length(span);
  const spanDir = normalize(span, [0, 0, 1]);

  // --- 出発側: 天体の貫通を避けながら離脱する ---
  const startRel = sub(startCam, from);
  const startRadius = length(startRel);
  const startDir = normalize(startRel, spanDir);
  const startDist = Math.max(startRadius, fromClearance * 1.2);
  const departDist = clearanceDistance(startDist, fromClearance, totalAU);

  // カメラが天体の真後ろにいる（目的地とほぼ逆向き）ときは、
  // 上方と横方向へ回り込む安全な離脱方向を作る。
  let departDir;
  if (dot(startDir, spanDir) < -0.2) {
    let lateral = cross([0, 1, 0], startDir);
    if (length(lateral) < 1e-6) lateral = cross([1, 0, 0], startDir);
    const lateralDir = normalize(lateral, [1, 0, 0]);
    departDir = normalize(add(add(scale(startDir, 0.35), scale(lateralDir, 0.8)), [0, 0.55, 0]), spanDir);
  } else {
    // 通常は現在のカメラ方向から目的地の方向へ寄せて自然に離脱する。
    departDir = normalize(add(scale(startDir, 0.65), scale(spanDir, 0.35)), spanDir);
  }
  const departAU = add(from, scale(departDir, departDist));

  // --- 到着側: 目的地の貫通を避けながら進入する ---
  const arrivalRadius = length(offset);
  const arrivalDir = normalize(offset, normalize(sub(from, to), [0, 0, 1]));
  const arrivalDist = Math.max(arrivalRadius, toClearance * 1.2);
  const approachDist = clearanceDistance(arrivalDist, toClearance, totalAU);
  // 到着方向は出発方向と目的地の位置関係の中間へ開いて、急な折り返しを和らげる。
  const approachDir = normalize(add(scale(arrivalDir, 0.7), scale(spanDir, -0.3)), arrivalDir);
  const approachAU = add(to, scale(approachDir, approachDist));

  // --- 中間制御点: 公転面上方へ弧を描き、太陽を貫通しない ---
  const mid = scale(add(departAU, approachAU), 0.5);
  const arcLift = Math.min(2.2, Math.max(0.04, totalAU * 0.09));
  let midControlAU = add(mid, [0, arcLift, 0]);

  // 太陽そのものへ発着する場合は回避を持ち込まず、自然な直線に任せる。
  const solarEnds = length(from) < 0.02 || length(to) < 0.02;
  if (!solarEnds) {
    if (segmentDistanceToOrigin(departAU, approachAU) < 0.16) {
      const away = length(midControlAU) > 1e-6 ? normalize(midControlAU, [0, 1, 0]) : [0, 1, 0];
      let lateral = cross([0, 1, 0], spanDir);
      if (length(lateral) < 1e-6) lateral = [1, 0, 0];
      const pushDir = normalize(add(add(scale(away, 0.6), scale(normalize(lateral, [1, 0, 0]), 0.5)), [0, 0.75, 0]), [0, 1, 0]);
      // 曲線の全標本が太陽から十分離れるまで制御点を押し出す。
      for (let iter = 0; iter < 12; iter++) {
        if (minimumCurveDistance(departAU, midControlAU, approachAU) >= 0.14) break;
        midControlAU = add(midControlAU, scale(pushDir, 0.05 + iter * 0.03));
      }
    }
  }

  return {
    fromAU: from,
    startCamAU: startCam,
    toAU: to,
    arrivalOffsetAU: offset,
    departAU,
    midControlAU,
    approachAU,
    totalAU,
    startDist,
    departDist,
    arrivalDist,
    approachDist,
    departDir,
    approachDir,
    startDir,
    arrivalDir,
    startRadius,
    arrivalRadius,
    fromClearanceAU: fromClearance,
    toClearanceAU: toClearance,
  };
}

// 進行度からカメラ位置・注視点・演出量を求める。
// currentToAU を渡すと、移動中に目的地が動いた分を滑らかに足して着地を合わせる。
export function sampleInterplanetaryPose(
  route,
  progress,
  currentToAU = null,
  currentArrivalOffsetAU = null,
  reducedMotion = false,
) {
  const p = clamp(Number.isFinite(progress) ? progress : 0, 0, 1);
  const liveTo = currentToAU ? toVec(currentToAU) : route.toAU;
  const liveOffset = currentArrivalOffsetAU ? toVec(currentArrivalOffsetAU) : route.arrivalOffsetAU;
  const delta = sub(liveTo, route.toAU);
  const shiftWeight = smoothstep(clamp((p - DEPART_END) / (1 - DEPART_END), 0, 1));
  const effTo = add(route.toAU, scale(delta, shiftWeight));

  const arrived = () => ({
    cameraAU: add(effTo, liveOffset),
    lookAtAU: effTo.slice(),
    lookBlend: 1,
    targetAU: effTo.slice(),
    streak: 0,
    fovBoostDeg: 0,
    orbitOpacity: 0,
    progress: 1,
    phase: 'arrive',
  });

  // 動きを抑える設定、または到着済みなら最終姿勢をそのまま返す。
  if (reducedMotion || p >= 1) return arrived();

  // 視線は「出発天体 → 目的天体」へ直接ロックオンする。中間空間は見ない。
  const lookBlend = smoothstep(clamp((p - LOOK_SWITCH_START) / (LOOK_SWITCH_END - LOOK_SWITCH_START), 0, 1));
  const startRadius = route.startRadius;
  const arrivalRadius = route.arrivalRadius;

  // --- フェーズ 1: 出発天体から離脱（対数加速） ---
  if (p < DEPART_END) {
    const u = p / DEPART_END;
    const eased = easeInCubic(u);
    const radius = startRadius * Math.pow(route.departDist / Math.max(startRadius, 1e-9), eased);
    const dir = normalize(lerp3(route.startDir, route.departDir, smoothstep(u)), route.departDir);
    return {
      cameraAU: add(route.fromAU, scale(dir, radius)),
      lookAtAU: p <= LOOK_SWITCH_START ? route.fromAU.slice() : effTo.slice(),
      lookBlend,
      targetAU: route.toAU.slice(),
      streak: 0,
      fovBoostDeg: 0,
      orbitOpacity: 0,
      progress: p,
      phase: 'depart',
    };
  }

  // --- フェーズ 2: 星間航行（2 次ベジェ） ---
  if (p < CRUISE_END) {
    const u = (p - DEPART_END) / (CRUISE_END - DEPART_END);
    const shift = scale(delta, shiftWeight);
    const p0 = add(route.departAU, shift);
    const p1 = add(route.midControlAU, shift);
    const p2 = add(route.approachAU, shift);
    const wave = Math.sin(Math.PI * u);
    return {
      cameraAU: quadraticPoint(p0, p1, p2, smoothstep(u)),
      lookAtAU: effTo.slice(),
      lookBlend,
      targetAU: route.toAU.slice(),
      streak: wave ** 0.85,
      fovBoostDeg: wave ** 1.3 * 5.5,
      orbitOpacity: wave ** 1.2 * 0.42,
      progress: p,
      phase: 'cruise',
    };
  }

  // --- フェーズ 3: 目的地へ減速接近（対数減速） ---
  const u = (p - CRUISE_END) / (1 - CRUISE_END);
  const eased = easeOutCubic(u);
  const radius = route.approachDist * Math.pow(arrivalRadius / Math.max(route.approachDist, 1e-9), eased);
  const dir = normalize(lerp3(route.approachDir, route.arrivalDir, smoothstep(u)), route.arrivalDir);
  return {
    cameraAU: add(effTo, scale(dir, radius)),
    lookAtAU: effTo.slice(),
    lookBlend,
    targetAU: effTo.slice(),
    streak: 0.15 * (1 - u),
    fovBoostDeg: 0,
    orbitOpacity: 0,
    progress: p,
    phase: 'approach',
  };
}

// ---- 夜空の他惑星マーカーの整列 -------------------------------------------

// 投影済みの候補を画面内に収め、中央の観察対象を避け、近接ラベルをずらす。
export function layoutSkyMarkers(candidates, width, height, centerAvoidRadius = 72) {
  const list = Array.isArray(candidates) ? candidates : [];
  const w = Number.isFinite(width) ? width : 0;
  const h = Number.isFinite(height) ? height : 0;
  const marginTop = 76;
  const marginBottom = 128;
  const marginX = 24;
  const centerX = w / 2;
  const centerY = h / 2;
  const labelGapX = 78;
  const labelGapY = 26;

  const visible = list.filter(candidate => candidate
    && Number.isFinite(candidate.x)
    && Number.isFinite(candidate.y)
    && candidate.x >= marginX
    && candidate.x <= w - marginX
    && candidate.y >= marginTop
    && candidate.y <= h - marginBottom);

  // 優先度が小さいもの、次に距離が近いものを上に残す。
  const ordered = visible.slice().sort((a, b) => {
    const pa = Number.isFinite(a.priority) ? a.priority : Number.MAX_SAFE_INTEGER;
    const pb = Number.isFinite(b.priority) ? b.priority : Number.MAX_SAFE_INTEGER;
    if (pa !== pb) return pa - pb;
    const da = Number.isFinite(a.distanceAU) ? a.distanceAU : Number.POSITIVE_INFINITY;
    const db = Number.isFinite(b.distanceAU) ? b.distanceAU : Number.POSITIVE_INFINITY;
    return da - db;
  });

  const placed = [];
  for (const candidate of ordered) {
    const dimmed = Math.hypot(candidate.x - centerX, candidate.y - centerY) <= centerAvoidRadius;
    let labelY = null;
    // 上下へ最大 3 段ずらし、空きが無ければ間引く。
    for (const offset of [0, -labelGapY, labelGapY, -labelGapY * 2, labelGapY * 2, -labelGapY * 3, labelGapY * 3]) {
      const y = clamp(candidate.y + offset, marginTop, h - marginBottom);
      const clash = placed.some(other => Math.abs(other.labelX - candidate.x) <= labelGapX
        && Math.abs(other.labelY - y) <= labelGapY);
      if (!clash) {
        labelY = y;
        break;
      }
    }
    if (labelY === null) continue;
    placed.push({
      id: candidate.id,
      name: candidate.name,
      accent: candidate.accent,
      distanceAU: candidate.distanceAU,
      distanceShort: formatDistanceShort(candidate.distanceAU),
      x: candidate.x,
      y: candidate.y,
      labelX: candidate.x,
      labelY,
      dimmed,
    });
  }
  return placed;
}
