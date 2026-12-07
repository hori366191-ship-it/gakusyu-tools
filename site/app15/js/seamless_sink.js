/**
 * seamless_sink.js — 一体成型ステンレスシンク（継ぎ目ゼロ）手続き生成モジュール
 *
 * ・既存の 4K/2K ライトマップは再ベイクしない
 * ・旧シンクの箱パーツを三角形単位で除去し、1 枚の連続トポロジーへ差し替える
 * ・陰影は「頂点カラー AO（解析的）」＋「手続きヘアライン Texture」＋「IBL 遮蔽（onBeforeCompile）」で付ける
 *
 * 座標系: 設計値はすべて Blender 座標（X, Y=奥行き, Z=高さ）。
 *         出力時に b2t(bx, by, bz) = (bx, bz, -by) で Three.js 座標へ変換する。
 */

import * as THREE from 'three';

/* ================================================================== */
/* 汎用ヘルパ                                                          */
/* ================================================================== */

const clamp01 = (v) => (v < 0 ? 0 : v > 1 ? 1 : v);
// quintic（C2 連続）。端点で 1 次・2 次微分がともに 0 になるため、
// バックガードの立ち上がり下端／上端で曲率ジャンプ（細い横筋のハイライト）が出ない。
const smootherstep = (e0, e1, x) => {
  const t = clamp01((x - e0) / (e1 - e0));
  return t * t * t * (t * (t * 6 - 15) + 10);
};
const lerp = (a, b, t) => a + (b - a) * t;
const b2t = (bx, by, bz) => [bx, bz, -by];

function mulberry32(seed) {
  let a = seed >>> 0;
  return function rand() {
    a = (a + 0x6d2b79f5) >>> 0;
    let t = a;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

/* ================================================================== */
/* (A) 連続 SUS304 ヘアライン テクスチャ & マテリアル                   */
/* ================================================================== */

const HAIRLINE_SIZE = 512;
let _hairlineTex = null;

function makeHairlineCanvas(size = HAIRLINE_SIZE) {
  const canvas = document.createElement('canvas');
  canvas.width = size;
  canvas.height = size;
  const ctx = canvas.getContext('2d');
  const img = ctx.createImageData(size, size);
  const rnd = mulberry32(0x9e3779b9);

  // (1) 行ごとの明るさムラ（横一方向のブラシ筋）。巡回ブラーで完全シームレスに。
  let row = new Float32Array(size);
  for (let i = 0; i < size; i++) row[i] = rnd();
  for (const r of [1, 2, 4, 8, 16]) {
    const src = row;
    const out = new Float32Array(size);
    const inv = 1 / (2 * r + 1);
    for (let y = 0; y < size; y++) {
      let s = 0;
      for (let k = -r; k <= r; k++) s += src[(y + k + size) % size];
      out[y] = s * inv;
    }
    row = out;
  }

  // (2) 極細グレイン。x 方向のみブラーして「ヘアライン」化（y は wrap）。
  const grain = new Float32Array(size * size);
  for (let i = 0; i < grain.length; i++) grain[i] = rnd() - 0.5;
  const blurR = 3;
  const invB = 1 / (2 * blurR + 1);

  for (let y = 0; y < size; y++) {
    const o = y * size;
    const ry = row[y];
    for (let x = 0; x < size; x++) {
      let s = 0;
      for (let k = -blurR; k <= blurR; k++) s += grain[o + ((x + k + size) % size)];
      const g = s * invB;
      let v = 0.905 + (ry - 0.5) * 0.055 + g * 0.11;
      // 高コントラストにせず、自然な金属肌のレンジに収める
      if (v < 0.80) v = 0.80;
      else if (v > 1.0) v = 1.0;
      const c = Math.round(v * 255);
      const i = (o + x) * 4;
      img.data[i] = c;
      img.data[i + 1] = c;
      img.data[i + 2] = c;
      img.data[i + 3] = 255;
    }
  }

  ctx.putImageData(img, 0, 0);
  return canvas;
}

/** 512×512 のシームレス ヘアライン Texture（キャッシュ） */
export function createHairlineTexture(anisotropy = 4) {
  if (_hairlineTex) {
    if (anisotropy > _hairlineTex.anisotropy) _hairlineTex.anisotropy = anisotropy;
    return _hairlineTex;
  }
  const tex = new THREE.CanvasTexture(makeHairlineCanvas());
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.RepeatWrapping;
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = anisotropy;
  tex.generateMipmaps = true;
  tex.minFilter = THREE.LinearMipmapLinearFilter;
  tex.magFilter = THREE.LinearFilter;
  tex.needsUpdate = true;
  _hairlineTex = tex;
  return tex;
}

/**
 * 連続ヘアライン + 頂点カラー AO 連動 IBL 遮蔽の MeshStandardMaterial。
 * @param {{color?:number, metalness?:number, roughness?:number, envMapIntensity?:number, anisotropy?:number}} [options]
 */
export function createHairlineStainlessMaterial(options = {}) {
  const hairlineTex = createHairlineTexture(options.anisotropy ?? 4);

  const mat = new THREE.MeshStandardMaterial({
    color: new THREE.Color(options.color ?? 0xb8c2ca),
    metalness: options.metalness ?? 0.9,
    roughness: options.roughness ?? 0.22,
    map: hairlineTex,
    bumpMap: hairlineTex,
    bumpScale: 0.0007,
    vertexColors: true,
    envMapIntensity: options.envMapIntensity ?? 0.95,
    side: THREE.FrontSide,
    toneMapped: true,
  });

  // three r170: lights_fragment_maps.glsl.js の該当 2 行を差し替える
  mat.onBeforeCompile = (shader) => {
    // 拡散 IBL をほぼ殺し、金属らしい鏡面主体の陰影へ
    shader.fragmentShader = shader.fragmentShader.replace(
      'iblIrradiance += getIBLIrradiance( geometryNormal );',
      'iblIrradiance += getIBLIrradiance( geometryNormal ) * 0.08;'
    );
    // 鏡面 IBL を頂点カラー AO で連続的に遮蔽
    shader.fragmentShader = shader.fragmentShader.replace(
      'radiance += getIBLRadiance( geometryViewDir, geometryNormal, material.roughness );',
      [
        'radiance += getIBLRadiance( geometryViewDir, geometryNormal, material.roughness );',
        '#ifdef USE_COLOR',
        '	radiance *= mix( 0.20, 1.15, clamp( vColor.r, 0.0, 1.0 ) );',
        '#endif',
      ].join('\n')
    );
  };
  mat.customProgramCacheKey = () => 'seamless_hairline_stainless_ao_v1';

  return mat;
}

/* ================================================================== */
/* (B) 一体成型シンク ジオメトリ生成                                    */
/* ================================================================== */

const DEFAULT_THICKNESS = 0.012; // 板厚（シェル厚）
const GUARD_RISE = 0.014; // バックガード付け根の水平ラン（R + 立ち上がり）
const GUARD_BACK = 0.013; // バックガード背面の折り返しラン
const SKIRT_RUN = 0.010; // 天板外周の巻き込みラン（業務用プレス縁の自然な折り曲げ幅）
const SKIRT_CORNER_R = 0.004; // 折り返し基準線（内側へ引っ込めた矩形）の丸角 R
const SKIRT_ROLL_RUN = SKIRT_RUN + SKIRT_CORNER_R; // SDF ゼロ線が rr 分外へずれるため実ラン
const SKIRT_DIV = 7; // スカート帯の明示分割数
const GUARD_DIV = 10; // バックガード立ち上がり・背面の明示分割数
const BASIN_WALL_RUN = 0.003; // 槽内壁の「ほぼ垂直」区間の水平ラン
const BASIN_RIM_R = 0.008; // 槽上縁 R
const BASIN_BOTTOM_R = 0.016; // 槽底の立ち上がり R
const BASIN_CORNER_R = 0.022; // 槽の縦コーナー R（平面視）
const BASIN_PROFILE_RUN = BASIN_RIM_R + BASIN_WALL_RUN + BASIN_BOTTOM_R;

/**
 * 槽の押し下げプロファイル（距離 d に対する落ち込み量）。C1 連続。
 * 上縁 R → ほぼ垂直な内壁 → 槽底フィレット の 3 区間。
 */
function basinDrop(d, depth) {
  if (d <= 0) return 0;
  if (d >= BASIN_PROFILE_RUN) return depth;
  const r1 = BASIN_RIM_R;
  const r2 = BASIN_BOTTOM_R;
  if (d < r1) {
    const u = d / r1;
    return r1 * (1 - Math.sqrt(Math.max(0, 1 - u * u)));
  }
  const d2 = d - r1;
  if (d2 < BASIN_WALL_RUN) {
    const h = Math.max(0, depth - r1 - r2);
    return r1 + h * (d2 / BASIN_WALL_RUN);
  }
  const u = Math.min(1, (d2 - BASIN_WALL_RUN) / r2);
  return depth - r2 + r2 * Math.sqrt(Math.max(0, 1 - (1 - u) * (1 - u)));
}

function roundRectSDF(px, py, cx, cy, hx, hy, r) {
  const rr = Math.min(r, Math.min(hx, hy) * 0.9);
  const qx = Math.abs(px - cx) - (hx - rr);
  const qy = Math.abs(py - cy) - (hy - rr);
  const ax = Math.max(qx, 0);
  const ay = Math.max(qy, 0);
  return Math.min(Math.max(qx, qy), 0) + Math.hypot(ax, ay) - rr;
}

function normalizeSpec(spec) {
  const s = {
    name: spec.name || 'SeamlessSinkBody',
    x0: spec.x0,
    x1: spec.x1,
    y0: spec.y0,
    y1: spec.y1,
    topZ: spec.topZ,
    skirtH: spec.skirtH ?? 0.034,
    backEdge: spec.backEdge === 'W' ? 'W' : 'N',
    backH: spec.backH ?? 0.14,
    backT: spec.backT ?? 0.025,
    basins: (spec.basins || []).map((b) => ({
      x0: b.x0,
      x1: b.x1,
      y0: b.y0,
      y1: b.y1,
      depth: b.depth,
      drainX: b.drainX ?? (b.x0 + b.x1) / 2,
      drainY: b.drainY ?? (b.y0 + b.y1) / 2,
    })),
    hairlineAxis: spec.hairlineAxis === 'y' ? 'y' : 'x',
    thickness: spec.thickness ?? DEFAULT_THICKNESS,
  };
  // バックガード方向（外側向き）
  if (s.backEdge === 'N') {
    s.guardAxis = 'y';
    s.guardSign = 1;
    s.guardEdge = s.y1;
  } else {
    s.guardAxis = 'x';
    s.guardSign = -1;
    s.guardEdge = s.x0;
  }
  // 天板ドメイン（ガード側だけ外へ backT + 折り返し分だけ伸ばす）
  s.domX0 = s.guardAxis === 'x' ? s.x0 - GUARD_BACK : s.x0;
  s.domX1 = s.x1;
  s.domY0 = s.y0;
  s.domY1 = s.guardAxis === 'y' ? s.y1 + GUARD_BACK : s.y1;
  return s;
}

/** サーフェス（z = f(x, y)）のサンプラを構築 */
function makeSurfaceSampler(s) {
  const {
    topZ, skirtH, backH, backT, basins, guardAxis, guardSign, guardEdge, backEdge,
  } = s;

  // スカート（折り返し）を付ける 3 辺から SKIRT_RUN 内側へ引っ込めた矩形。
  // バックガード側は十分外へ延長して「距離 0 寄与」にし、外周コーナーでの
  // max 合成による 45° の尾根（ピンチ）を廃止する。
  let flatX0;
  let flatX1;
  let flatY0;
  let flatY1;
  if (backEdge === 'N') {
    flatX0 = s.x0 + SKIRT_RUN;
    flatX1 = s.x1 - SKIRT_RUN;
    flatY0 = s.y0 + SKIRT_RUN;
    flatY1 = s.y1 + 1.0;
  } else {
    flatX0 = s.x0 - 1.0;
    flatX1 = s.x1 - SKIRT_RUN;
    flatY0 = s.y0 + SKIRT_RUN;
    flatY1 = s.y1 - SKIRT_RUN;
  }
  const flatCx = 0.5 * (flatX0 + flatX1);
  const flatCy = 0.5 * (flatY0 + flatY1);
  const flatHx = 0.5 * (flatX1 - flatX0);
  const flatHy = 0.5 * (flatY1 - flatY0);

  const basinMeta = basins.map((b) => ({
    cx: (b.x0 + b.x1) / 2,
    cy: (b.y0 + b.y1) / 2,
    hx: (b.x1 - b.x0) / 2,
    hy: (b.y1 - b.y0) / 2,
    depth: b.depth,
    drainX: b.drainX,
    drainY: b.drainY,
  }));

  function sample(x, y) {
    // --- バックガード ---
    const a = guardAxis === 'y' ? y : x;
    const m = (a - guardEdge) * guardSign; // <0: 天板内, 0: 天板奥端, >0: 外
    let guardLift = 0;
    let guardDrop = 0;
    if (m > -backT) {
      if (m <= -backT + GUARD_RISE) {
        guardLift = backH * smootherstep(-backT, -backT + GUARD_RISE, m);
      } else if (m <= 0) {
        guardLift = backH;
      } else {
        guardLift = backH * (1 - smootherstep(0, GUARD_BACK, m));
        guardDrop = skirtH * smootherstep(0, GUARD_BACK, m);
      }
    }
    const guardBase = guardLift > 0 && m <= -backT + 0.05
      ? 1 - clamp01(Math.abs(m + backT) / 0.05)
      : 0;

    // --- 外周スカート（3 辺）---
    // バックガードの手前では巻き込みをフェードさせ、ガード端の「耳」を出さない
    const guardZone = smootherstep(-backT - 0.02, -backT, m);
    // 折り返し基準線（丸角矩形）からの外側距離 → 折り返し量。
    // u=0（基準線）で傾き 0、u=1（天板の縁）でも傾き 0 になる quintic を使うため、
    // 縁・コーナー・飽和域のいずれにも折れ（尾根／ピンチ）が残らない。
    const dOut = Math.max(0, roundRectSDF(x, y, flatCx, flatCy, flatHx, flatHy, SKIRT_CORNER_R));
    const u = clamp01(dOut / SKIRT_RUN);
    const roll = smootherstep(0, 1, u);
    const skirtF = roll * (1 - guardZone);

    // --- 槽（複数対応）---
    let dep = 0;
    let dIn = 1e9;
    let frac = 0;
    for (const b of basinMeta) {
      const sdf = roundRectSDF(x, y, b.cx, b.cy, b.hx, b.hy, BASIN_CORNER_R);
      const inside = -sdf;
      if (inside <= 0) continue;
      let local = basinDrop(inside, b.depth);
      // 槽底（平坦域）だけ、排水口へ 3mm の緩い水勾配
      const flat = clamp01((inside - BASIN_PROFILE_RUN * 0.9) / (BASIN_PROFILE_RUN * 0.5));
      const drainD = Math.hypot(x - b.drainX, y - b.drainY);
      local += flat * 0.003 * clamp01(1 - drainD / 0.14);
      if (local > dep) {
        dep = local;
        dIn = inside;
        frac = clamp01(local / b.depth);
      }
    }

    const z = topZ + guardLift - guardDrop - skirtH * skirtF - dep;
    return { z, dep, dIn, frac, guardBase };
  }

  const H = 0.0012;
  function normalAt(x, y) {
    const gx = (sample(x + H, y).z - sample(x - H, y).z) / (2 * H);
    const gy = (sample(x, y + H).z - sample(x, y - H).z) / (2 * H);
    const nx = -gx;
    const ny = -gy;
    const nz = 1;
    const len = Math.hypot(nx, ny, nz) || 1;
    return [nx / len, ny / len, nz / len];
  }

  return { sample, normalAt };
}

/** 解析的 AO（0.20〜1.00） */
function ambientOcclusion(s, meta, nz, bz) {
  let ao = 1.0;
  const inBasin = meta.frac > 0.002;

  if (inBasin) {
    const wall = clamp01(1 - meta.dIn / 0.09);
    const base = 0.95 - 0.53 * meta.frac; // 上縁 0.95 / 槽底中央 0.42
    ao = Math.min(ao, base - 0.18 * wall * meta.frac); // 槽底隅 ≒ 0.24
  }
  if (meta.guardBase > 0) {
    ao = Math.min(ao, 1 - 0.38 * meta.guardBase); // バックガード付け根 0.62
  }
  if (nz < -0.25) {
    ao = Math.min(ao, 0.4 + 0.16 * (nz + 1)); // 下向き面
  }
  if (!inBasin) {
    if (bz < s.topZ - 0.06) ao = Math.min(ao, 0.52);
    if (bz < s.topZ - 0.16) ao = Math.min(ao, 0.38);
  } else if (bz < s.topZ - 0.26) {
    ao = Math.min(ao, 0.3); // 深い槽の底
  }
  return Math.max(0.2, Math.min(1.0, ao));
}

/** 軸方向の非一様グリッド座標を作る（折れ点は必ず保持、極薄スリバーは排除） */
function buildAxis(min, max, denseRanges, denseStep, coarseStep, required = []) {
  const pts = [];
  const MERGE_EPS = 0.0008; // 折り返し帯の明示分割が潰れない閾値
  const push = (v, req) => {
    if (v < min - 1e-9 || v > max + 1e-9) return;
    pts.push({ v, req });
  };
  push(min, true);
  push(max, true);
  for (let v = min + coarseStep; v < max - 1e-6; v += coarseStep) push(v, false);
  for (const [ra, rb] of denseRanges) {
    const a = Math.max(min, ra);
    const b = Math.min(max, rb);
    for (let v = a; v <= b + 1e-9; v += denseStep) push(v, false);
  }
  for (const r of required) push(r, true);

  pts.sort((p, q) => p.v - q.v);
  const out = [];
  for (const p of pts) {
    const last = out[out.length - 1];
    if (last && p.v - last.v < MERGE_EPS) {
      // 折れ点（required）を優先して残す
      if (p.req && !last.req) out[out.length - 1] = p;
      continue;
    }
    out.push(p);
  }
  out[0].v = min;
  out[out.length - 1].v = max;
  return out.map((p) => p.v);
}

/**
 * 継ぎ目ゼロ・ベベル分割線ゼロの一体成型ステンレスシンクを生成する。
 * @returns {THREE.Mesh}
 */
export function buildSeamlessStainlessSink(specInput = {}) {
  const s = normalizeSpec(specInput);
  const { sample, normalAt } = makeSurfaceSampler(s);
  const th = s.thickness;

  const DENSE = 0.0032;
  const COARSE = 0.045;

  // --- 軸座標（槽の縁・ガード・外周を正確に分割）---
  const denseX = [];
  const denseY = [];
  const reqX = [];
  const reqY = [];
  for (const b of s.basins) {
    // 槽の縁から内側に 3 区間の折れ点（上縁 R / 垂直壁 / 底面 R）があるため、
    // その帯だけ細かく分割し、折れ点は必ずグリッドへ通す。
    const band = BASIN_PROFILE_RUN + 0.006;
    denseX.push([b.x0 - 0.004, b.x0 + band], [b.x1 - band, b.x1 + 0.004]);
    denseY.push([b.y0 - 0.004, b.y0 + band], [b.y1 - band, b.y1 + 0.004]);
    for (const off of [BASIN_RIM_R, BASIN_RIM_R + BASIN_WALL_RUN, BASIN_PROFILE_RUN]) {
      for (const e of [b.x0, b.x1]) reqX.push(e + off, e - off);
      for (const e of [b.y0, b.y1]) reqY.push(e + off, e - off);
    }
  }
  // バックガードの折れ点（付け根の R 開始 / R 終了 / 天端 / 背面）
  if (s.guardAxis === 'y') {
    reqY.push(s.y1 - s.backT, s.y1 - s.backT + GUARD_RISE, s.y1, s.y1 + GUARD_BACK);
  } else {
    reqX.push(s.x0 + s.backT, s.x0 + s.backT - GUARD_RISE, s.x0, s.x0 - GUARD_BACK);
  }
  // 折り返し帯は分割点を required で明示投入（SDF の折り返しが折れ線化しないように）
  // 曲率の高い両端ほど密にする（cos 分布）。R の入り際・抜け際の陰影段差を防ぐ。
  const spreadArc = (arr, from, to, n) => {
    for (let k = 0; k <= n; k++) {
      const t = 0.5 - 0.5 * Math.cos((Math.PI * k) / n);
      arr.push(from + (to - from) * t);
    }
  };
  // スカート（巻き込み）帯
  if (s.backEdge === 'N') {
    denseX.push([s.x0, s.x0 + SKIRT_ROLL_RUN], [s.x1 - SKIRT_ROLL_RUN, s.x1]);
    denseY.push([s.y0, s.y0 + SKIRT_ROLL_RUN]);
    denseY.push([s.y1 - s.backT - GUARD_RISE - 0.06, s.domY1]);
      spreadArc(reqX, s.x0, s.x0 + SKIRT_ROLL_RUN, SKIRT_DIV);
    spreadArc(reqX, s.x1 - SKIRT_ROLL_RUN, s.x1, SKIRT_DIV);
    spreadArc(reqY, s.y0, s.y0 + SKIRT_ROLL_RUN, SKIRT_DIV);
  } else {
    denseY.push([s.y0, s.y0 + SKIRT_ROLL_RUN], [s.y1 - SKIRT_ROLL_RUN, s.y1]);
    denseX.push([s.x1 - SKIRT_ROLL_RUN, s.x1]);
    denseX.push([s.domX0, s.x0 + s.backT + GUARD_RISE + 0.06]);
    spreadArc(reqY, s.y0, s.y0 + SKIRT_ROLL_RUN, SKIRT_DIV);
    spreadArc(reqY, s.y1 - SKIRT_ROLL_RUN, s.y1, SKIRT_DIV);
    spreadArc(reqX, s.x1 - SKIRT_ROLL_RUN, s.x1, SKIRT_DIV);
  }
  // バックガードの立ち上がり・背面も等分割点を通す（C2 の R を滑らかに再現）
  if (s.backEdge === 'N') {
    spreadArc(reqY, s.y1 - s.backT, s.y1 - s.backT + GUARD_RISE, GUARD_DIV);
    spreadArc(reqY, s.y1, s.y1 + GUARD_BACK, GUARD_DIV - 2);
  } else {
    spreadArc(reqX, s.x0 + s.backT, s.x0 + s.backT - GUARD_RISE, GUARD_DIV);
    spreadArc(reqX, s.x0, s.x0 - GUARD_BACK, GUARD_DIV - 2);
  }
  // バックガード付け根・上端・背面（全体の粗い補強）
  if (s.backEdge === 'N') {
    denseY.push([s.y1 - s.backT - 0.02, s.y1 - s.backT + 0.02], [s.y1 - 0.004, s.domY1]);
  } else {
    denseX.push([s.x0 + s.backT - 0.02, s.x0 + s.backT + 0.02], [s.domX0, s.x0 + 0.004]);
  }

  const xs = buildAxis(s.domX0, s.domX1, denseX, DENSE, COARSE, reqX);
  const ys = buildAxis(s.domY0, s.domY1, denseY, DENSE, COARSE, reqY);
  const nx = xs.length;
  const ny = ys.length;
  const nodeCount = nx * ny;

  const positions = [];
  const colors = [];
  const uvs = [];
  const indices = [];

  const alongIsX = s.hairlineAxis === 'x';
  const UV_SCALE = 1.4;

  // --- 天板＋槽（上面）---
  for (let j = 0; j < ny; j++) {
    for (let i = 0; i < nx; i++) {
      const x = xs[i];
      const y = ys[j];
      const smp = sample(x, y);
      const n = normalAt(x, y);
      const ao = ambientOcclusion(s, smp, n[2], smp.z);
      const [tx, ty, tz] = b2t(x, y, smp.z);
      positions.push(tx, ty, tz);
      colors.push(ao, ao, ao);
      const along = alongIsX ? x : y;
      const across = alongIsX ? y : x;
      uvs.push(along * UV_SCALE, (across + smp.z) * UV_SCALE);
    }
  }

  // --- 下面（シェルオフセット）---
  const bottomBase = nodeCount;
  for (let j = 0; j < ny; j++) {
    for (let i = 0; i < nx; i++) {
      const x = xs[i];
      const y = ys[j];
      const smp = sample(x, y);
      const n = normalAt(x, y);
      // バックガードは厚みを確保し、その他は板厚一定
      const a = s.guardAxis === 'y' ? y : x;
      const m = (a - s.guardEdge) * s.guardSign;
      const thick = m > -s.backT - 0.02 ? s.backT : th;
      const bx = x - n[0] * thick;
      const by = y - n[1] * thick;
      const bz = smp.z - n[2] * thick;
      const ao = ambientOcclusion(s, smp, -n[2], bz);
      const [tx, ty, tz] = b2t(bx, by, bz);
      positions.push(tx, ty, tz);
      colors.push(ao, ao, ao);
      const along = alongIsX ? bx : by;
      const across = alongIsX ? by : bx;
      uvs.push(along * UV_SCALE, (across + bz) * UV_SCALE);
    }
  }

  const atTop = (i, j) => j * nx + i;
  const atBot = (i, j) => nodeCount + j * nx + i;

  // 上面（+Z 向き）
  for (let j = 0; j < ny - 1; j++) {
    for (let i = 0; i < nx - 1; i++) {
      const a = atTop(i, j);
      const b = atTop(i + 1, j);
      const c = atTop(i + 1, j + 1);
      const d = atTop(i, j + 1);
      indices.push(a, b, c, a, c, d);
    }
  }
  // 下面（反転）
  for (let j = 0; j < ny - 1; j++) {
    for (let i = 0; i < nx - 1; i++) {
      const a = atBot(i, j);
      const b = atBot(i + 1, j);
      const c = atBot(i + 1, j + 1);
      const d = atBot(i, j + 1);
      indices.push(a, c, b, a, d, c);
    }
  }

  // --- 外周の閉じ帯（上面外周 → 下面外周）---
  const loop = [];
  for (let i = 0; i < nx; i++) loop.push([i, 0]);
  for (let j = 1; j < ny; j++) loop.push([nx - 1, j]);
  for (let i = nx - 2; i >= 0; i--) loop.push([i, ny - 1]);
  for (let j = ny - 2; j >= 1; j--) loop.push([0, j]);
  for (let k = 0; k < loop.length; k++) {
    const [i0, j0] = loop[k];
    const [i1, j1] = loop[(k + 1) % loop.length];
    const tA = atTop(i0, j0);
    const tB = atTop(i1, j1);
    const bA = atBot(i0, j0);
    const bB = atBot(i1, j1);
    indices.push(tA, tB, bB, tA, bB, bA);
  }

  // --- 排水口（円形目皿リング）---
  const SEG = 24;
  for (const b of s.basins) {
    const smp = sample(b.drainX, b.drainY);
    const zD = smp.z;
    const rIn = 0.028;
    const rOut = 0.05;
    const zRing = zD + 0.0018;
    const zHole = zD + 0.0009;

    const centerIdx = positions.length / 3;
    {
      const [tx, ty, tz] = b2t(b.drainX, b.drainY, zHole);
      positions.push(tx, ty, tz);
      colors.push(0.16, 0.16, 0.16);
      uvs.push((alongIsX ? b.drainX : b.drainY) * UV_SCALE, 0);
    }
    // 内側リング（穴の縁）
    const holeStart = positions.length / 3;
    for (let k = 0; k < SEG; k++) {
      const ang = (k / SEG) * Math.PI * 2;
      const px = b.drainX + Math.cos(ang) * rIn;
      const py = b.drainY + Math.sin(ang) * rIn;
      const [tx, ty, tz] = b2t(px, py, zHole + 0.0002);
      positions.push(tx, ty, tz);
      colors.push(0.2, 0.2, 0.2);
      uvs.push(px * UV_SCALE, 0);
    }
    // 外側リング（ステンレス縁）
    const ringStart = positions.length / 3;
    for (let k = 0; k < SEG; k++) {
      const ang = (k / SEG) * Math.PI * 2;
      const px = b.drainX + Math.cos(ang) * rOut;
      const py = b.drainY + Math.sin(ang) * rOut;
      const [tx, ty, tz] = b2t(px, py, zRing);
      positions.push(tx, ty, tz);
      colors.push(0.88, 0.88, 0.88);
      uvs.push(px * UV_SCALE, 0);
    }
    for (let k = 0; k < SEG; k++) {
      const k2 = (k + 1) % SEG;
      const iA = holeStart + k;
      const iB = holeStart + k2;
      const oA = ringStart + k;
      const oB = ringStart + k2;
      // 穴の底（暗い円板）
      indices.push(centerIdx, iA, iB);
      // 縁（リング）
      indices.push(iA, oA, oB, iA, oB, iB);
    }
  }

  // --- BufferGeometry 構築（共有頂点を 0.1mm 精度で統合済みの連続トポロジー）---
  const geo = new THREE.BufferGeometry();
  geo.setAttribute('position', new THREE.Float32BufferAttribute(positions, 3));
  geo.setAttribute('color', new THREE.Float32BufferAttribute(colors, 3));
  geo.setAttribute('uv', new THREE.Float32BufferAttribute(uvs, 2));
  geo.setIndex(indices);
  geo.computeVertexNormals();
  geo.computeBoundingBox();
  geo.computeBoundingSphere();

  const mesh = new THREE.Mesh(geo, specInput.material || new THREE.MeshStandardMaterial());
  mesh.name = s.name;
  mesh.castShadow = false;
  mesh.receiveShadow = false;
  mesh.frustumCulled = true;
  mesh.userData = { ...(mesh.userData || {}), seamlessSink: true };
  return mesh;
}

/* ================================================================== */
/* (C) 旧パーツ安全除去ヘルパー                                        */
/* ================================================================== */

/** 三角形単位でジオメトリを間引く（属性は共有、index のみ再構築） */
function filterTriangles(mesh, keepFn) {
  const geo = mesh.geometry;
  if (!geo || !geo.attributes || !geo.attributes.position) return;
  const posAttr = geo.attributes.position;
  const index = geo.index;
  const triCount = Math.floor((index ? index.count : posAttr.count) / 3);
  const mw = mesh.matrixWorld;
  const v = new THREE.Vector3();

  const keep = [];
  for (let t = 0; t < triCount; t++) {
    const ia = index ? index.getX(t * 3) : t * 3;
    const ib = index ? index.getX(t * 3 + 1) : t * 3 + 1;
    const ic = index ? index.getX(t * 3 + 2) : t * 3 + 2;

    v.set(0, 0, 0);
    for (const vi of [ia, ib, ic]) {
      v.x += posAttr.getX(vi);
      v.y += posAttr.getY(vi);
      v.z += posAttr.getZ(vi);
    }
    v.multiplyScalar(1 / 3).applyMatrix4(mw);
    // Three.js → Blender 座標
    const bx = v.x;
    const by = -v.z;
    const bz = v.y;
    if (keepFn(bx, by, bz)) keep.push(ia, ib, ic);
  }

  const newGeo = new THREE.BufferGeometry();
  for (const name of Object.keys(geo.attributes)) {
    newGeo.setAttribute(name, geo.attributes[name]);
  }
  newGeo.setIndex(keep);
  newGeo.computeBoundingBox();
  newGeo.computeBoundingSphere();
  mesh.geometry = newGeo;
  return keep.length / 3;
}

/**
 * 考古学実習室: 旧 WashingSink ステンレス箱パーツを除去し、2 槽一体成型へ差し替える。
 * @param {THREE.Object3D} root GLB ルート（updateMatrixWorld 済みであること）
 * @param {THREE.Material} mat 一体成型用マテリアル
 * @returns {THREE.Mesh|null}
 */
export function stripArchSinkOldStainless(root, mat) {
  if (!root) return null;

  const targets = [];
  root.traverse((o) => {
    if (!o.isMesh) return;
    if (!o.name || !o.name.startsWith('WashingSink_metal_bench_hero')) return;
    // 該当マテリアルのみ対象（グループ分けされている場合は全体を対象に判定）
    targets.push(o);
  });
  if (targets.length === 0) {
    root.traverse((o) => {
      if (!o.isMesh || !o.material) return;
      const mats = Array.isArray(o.material) ? o.material : [o.material];
      if (mats.some((mm) => mm && /Mat_Stainless_Sink/.test(mm.name || ''))) targets.push(o);
    });
  }

  for (const mesh of targets) {
    mesh.updateWorldMatrix(true, false);
    filterTriangles(mesh, (bx, by, bz) => {
      // 保護: 下段棚板
      if (bz < 0.3) return true;
      // 保護: グースネック水栓 2 本
      if (bz > 0.901 && by < 4.08) return true;
      // 保護: 水切りカゴワイヤー
      if (bz > 0.901 && bx > -1.93 && by < 3.68) return true;
      // それ以外（旧天板 5 箱・旧 2 槽 10 箱・旧バックガード 2 箱）は除去
      return false;
    });
  }

  const sink = buildSeamlessStainlessSink({
    name: 'WashingSink_SeamlessBody',
    x0: -3.02,
    x1: -1.72,
    y0: 3.1,
    y1: 4.12,
    topZ: 0.9,
    skirtH: 0.032,
    backEdge: 'N',
    backH: 0.195,
    backT: 0.028,
    hairlineAxis: 'x',
    basins: [
      { x0: -2.95, x1: -2.49, y0: 3.23, y1: 3.98, depth: 0.31, drainX: -2.72, drainY: 3.605 },
      { x0: -2.42, x1: -1.96, y0: 3.23, y1: 3.98, depth: 0.31, drainX: -2.19, drainY: 3.605 },
    ],
    material: mat,
  });
  root.add(sink);
  return sink;
}

/**
 * 有機化学研究室: 旧 LabSink ステンレスを隠し、キャビネット上面の重なりを除去して
 * 1 槽一体成型シンクへ差し替える。
 * @param {THREE.Object3D} root GLB ルート（updateMatrixWorld 済みであること）
 * @param {THREE.Material} mat 一体成型用マテリアル
 * @returns {THREE.Mesh|null}
 */
export function stripOrgchemSinkOldStainless(root, mat) {
  if (!root) return null;

  // 1) 旧ステンレス（Mat_StainlessSteel）は非表示。水栓（Mat_EquipChrome）は触らない。
  root.traverse((o) => {
    if (!o.isMesh) return;
    const nm = o.name || '';
    const isLabSinkMetal = nm.startsWith('LabSink_metal_furniture_large');
    const mats = o.material ? (Array.isArray(o.material) ? o.material : [o.material]) : [];
    const hitStainless = mats.some((mm) => mm && /Stainless/i.test(mm.name || ''));
    if (!isLabSinkMetal) return;

    if (Array.isArray(o.material)) {
      // マルチマテリアル: 該当プリミティブ（グループ）だけを除外
      const keepGroups = [];
      const groups = o.geometry && o.geometry.groups ? o.geometry.groups : [];
      groups.forEach((g, gi) => {
        const mm = o.material[g.materialIndex ?? gi];
        if (!mm || !/Stainless/i.test(mm.name || '')) keepGroups.push(g);
      });
      if (keepGroups.length > 0) {
        o.geometry = o.geometry.clone();
        o.geometry.clearGroups();
        for (const g of keepGroups) o.geometry.addGroup(g.start, g.count, g.materialIndex);
        o.material = o.material.filter((mm) => !/Stainless/i.test(mm.name || ''));
        o.geometry.groups.forEach((g, gi) => { g.materialIndex = gi; });
      } else {
        o.visible = false;
      }
      return;
    }

    // 単一マテリアル: ステンレスのみ非表示。Mat_EquipChrome（水栓 2 本）は残す。
    if (hitStainless) o.visible = false;
  });

  // 2) キャビネット上面（槽の下に重なる上向き三角形）を除去
  const cabinets = [];
  root.traverse((o) => {
    if (o.isMesh && o.name && o.name.startsWith('LabSink_opaque_furniture_large')) cabinets.push(o);
  });
  for (const mesh of cabinets) {
    mesh.updateWorldMatrix(true, false);
    filterTriangles(mesh, (bx, by, bz) => {
      const inBox = bz > 0.77 && bx > 0.145 && bx < 0.655 && by > 2.555 && by < 3.145;
      return !inBox;
    });
  }

  // 3) 一体成型 1 槽シンクを追加
  const sink = buildSeamlessStainlessSink({
    name: 'LabSink_SeamlessBody',
    x0: 0.02,
    x1: 0.76,
    y0: 2.15,
    y1: 3.55,
    topZ: 0.8325,
    skirtH: 0.045,
    backEdge: 'W',
    backH: 0.138,
    backT: 0.025,
    hairlineAxis: 'y',
    basins: [
      { x0: 0.16, x1: 0.64, y0: 2.57, y1: 3.13, depth: 0.2125, drainX: 0.4, drainY: 2.85 },
    ],
    material: mat,
  });
  root.add(sink);
  return sink;
}
