/**
 * app17（漢字の成り立ち）次世代プロシージャル描画ラボ
 * 【案 2】2.5D クレイ／立体レリーフ・シェーダエンジン（WebGL2 / GLSL ES 3.00）
 *
 * 特徴:
 * - 共有オフスクリーン WebGL2 コンテキストを 1 個だけ保持し全文字で再利用（webglcontextlost 防止）
 * - 拡張非依存の標準 WebGL2 RGBA8 MRT G-Buffer（Albedo / Normal+Height+Material / Meta）
 * - Exact 2D Polygon SDF + 適応 5 点平滑化による丸い楕円ドーム断面と滑らかな 3D 法線
 * - Tapered Capsule Chain SDF による彫刻溝（carve < 0）と立体粘土紐（carve >= 0）
 * - 10 材質プロシージャル表面質感 + 3 点スタジオ照明 + 16 サンプル段差 SSAO + 指向性落ち影
 * - 同一 G-Buffer からの高速 GPU 墨骨格レイヤー（inkCanvas）抽出
 */
(function (global) {
  'use strict';

  const MAX_POLY_POINTS = 96;
  const MAX_LINE_POINTS = 64;

  // 材質名から整数 ID（0..9）への対応表（RGBA8 へ (id + 0.5) / 16.0 で量子化）
  const MATERIAL_IDS = {
    wood: 0,
    foliage: 1,
    flame: 2,
    ember: 3,
    skin: 4,
    cloth: 5,
    hair: 6,
    feather: 7,
    gold: 8,
    beak: 9,
  };

  // inkRole から数値コードへの対応表
  const INK_ROLE_IDS = {
    main: 0,
    detail: 1,
    glow: 2,
  };

  // 共有 WebGL2 ランタイム状態（コンテキストは最大 1 個のみ生成）
  const state = {
    initialized: false,
    canvas: null,
    gl: null,
    backend: 'none',
    size: 512,
    // シェーダプログラム群
    progPoly: null,
    progLine: null,
    progGlowPoly: null,
    progGlowLine: null,
    progLight: null,
    // 共通フルスクリーン／BBox クワッド VAO/VBO
    quadVao: null,
    quadVbo: null,
    // G-Buffer FBO（書き込み用 3 MRT + 読み取りスナップショット用 3 テクスチャ + グロー用 FBO）
    fboDraw: null,
    fboSnap: null,
    fboGlow: null,
    drawTex: [null, null, null],
    snapTex: [null, null, null],
    glowTex: null,
    // Uniform ロケーションキャッシュ
    loc: {},
    // 型付き配列の一時バッファ（毎シェイプの GC 負荷を抑制）
    polyPointsBuf: new Float32Array(MAX_POLY_POINTS * 2),
    linePointsBuf: new Float32Array(MAX_LINE_POINTS * 3),
  };

  // 高精度タイマー（ブラウザ／Node 両対応）
  function nowMs() {
    if (typeof performance !== 'undefined' && typeof performance.now === 'function') {
      return performance.now();
    }
    return Date.now();
  }

  // 16 進カラー文字列（#rgb / #rrggbb）を [r, g, b]（0..1）へ変換
  function parseHexColor(hex, fallback) {
    if (typeof hex !== 'string') return fallback || [0.75, 0.72, 0.68];
    const clean = hex.trim().replace(/^#/, '');
    if (clean.length === 3) {
      const r = parseInt(clean[0] + clean[0], 16);
      const g = parseInt(clean[1] + clean[1], 16);
      const b = parseInt(clean[2] + clean[2], 16);
      if (!Number.isNaN(r) && !Number.isNaN(g) && !Number.isNaN(b)) {
        return [r / 255, g / 255, b / 255];
      }
    } else if (clean.length >= 6) {
      const r = parseInt(clean.slice(0, 2), 16);
      const g = parseInt(clean.slice(2, 4), 16);
      const b = parseInt(clean.slice(4, 6), 16);
      if (!Number.isNaN(r) && !Number.isNaN(g) && !Number.isNaN(b)) {
        return [r / 255, g / 255, b / 255];
      }
    }
    return fallback || [0.75, 0.72, 0.68];
  }

  // 材質名から量子化済みエンコード値 (id + 0.5) / 16.0 を返す
  function encodeMaterial(material) {
    const id = Object.prototype.hasOwnProperty.call(MATERIAL_IDS, material)
      ? MATERIAL_IDS[material]
      : MATERIAL_IDS.cloth;
    return (id + 0.5) / 16.0;
  }

  // ラジアン角度を [0, 1) に正規化エンコード
  function encodeAngle(rad) {
    const val = Number.isFinite(rad) ? rad : 0;
    const twoPi = Math.PI * 2;
    let norm = (val % twoPi) / twoPi;
    if (norm < 0) norm += 1;
    return norm;
  }

  // 閉じたポリゴン点列を安全ガード（重複末尾除去 + 最大 96 点への周長等間隔リサンプリング）
  function sanitizePolygonPoints(rawPoints) {
    if (!Array.isArray(rawPoints) || rawPoints.length < 3) return [];
    const pts = [];
    for (let i = 0; i < rawPoints.length; i++) {
      const p = rawPoints[i];
      if (!p || !Number.isFinite(p[0]) || !Number.isFinite(p[1])) continue;
      if (pts.length > 0) {
        const prev = pts[pts.length - 1];
        if (Math.hypot(p[0] - prev[0], p[1] - prev[1]) < 1e-4) continue;
      }
      pts.push([p[0], p[1]]);
    }
    if (pts.length >= 2) {
      const first = pts[0];
      const last = pts[pts.length - 1];
      if (Math.hypot(last[0] - first[0], last[1] - first[1]) < 1e-4) {
        pts.pop();
      }
    }
    if (pts.length < 3) return [];
    if (pts.length <= MAX_POLY_POINTS) return pts;

    // 96 点超過時は閉じた周長に沿って等間隔リサンプリング
    const cumLen = new Float64Array(pts.length + 1);
    let total = 0;
    for (let i = 0; i < pts.length; i++) {
      const a = pts[i];
      const b = pts[(i + 1) % pts.length];
      total += Math.hypot(b[0] - a[0], b[1] - a[1]);
      cumLen[i + 1] = total;
    }
    if (total < 1e-5) return pts.slice(0, MAX_POLY_POINTS);

    const out = [];
    let seg = 0;
    for (let k = 0; k < MAX_POLY_POINTS; k++) {
      const target = (k / MAX_POLY_POINTS) * total;
      while (seg < pts.length - 1 && cumLen[seg + 1] < target) {
        seg++;
      }
      const segStart = cumLen[seg];
      const segEnd = cumLen[seg + 1];
      const t = segEnd > segStart ? (target - segStart) / (segEnd - segStart) : 0;
      const a = pts[seg];
      const b = pts[(seg + 1) % pts.length];
      out.push([a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t]);
    }
    return out;
  }

  // 開いたポリライン点列の安全ガード（最大 64 点への弧長等間隔リサンプリング + 弧長割合 t 付与）
  function sanitizePolylinePoints(rawPoints) {
    if (!Array.isArray(rawPoints) || rawPoints.length < 2) return [];
    const pts = [];
    for (let i = 0; i < rawPoints.length; i++) {
      const p = rawPoints[i];
      if (!p || !Number.isFinite(p[0]) || !Number.isFinite(p[1])) continue;
      if (pts.length > 0) {
        const prev = pts[pts.length - 1];
        if (Math.hypot(p[0] - prev[0], p[1] - prev[1]) < 1e-4) continue;
      }
      pts.push([p[0], p[1]]);
    }
    if (pts.length < 2) return [];

    // 累積弧長を計算
    const cumLen = new Float64Array(pts.length);
    let total = 0;
    for (let i = 1; i < pts.length; i++) {
      total += Math.hypot(pts[i][0] - pts[i - 1][0], pts[i][1] - pts[i - 1][1]);
      cumLen[i] = total;
    }

    if (pts.length <= MAX_LINE_POINTS) {
      const out = [];
      for (let i = 0; i < pts.length; i++) {
        const t = total > 1e-5 ? cumLen[i] / total : (i / Math.max(1, pts.length - 1));
        out.push([pts[i][0], pts[i][1], t]);
      }
      return out;
    }

    // 64 点超過時は開いた弧長に沿って等間隔リサンプリング
    const out = [];
    let seg = 0;
    for (let k = 0; k < MAX_LINE_POINTS; k++) {
      const frac = k / (MAX_LINE_POINTS - 1);
      const target = frac * total;
      while (seg < pts.length - 2 && cumLen[seg + 1] < target) {
        seg++;
      }
      const segStart = cumLen[seg];
      const segEnd = cumLen[seg + 1];
      const localT = segEnd > segStart ? (target - segStart) / (segEnd - segStart) : 0;
      const a = pts[seg];
      const b = pts[seg + 1];
      out.push([
        a[0] + (b[0] - a[0]) * localT,
        a[1] + (b[1] - a[1]) * localT,
        frac,
      ]);
    }
    return out;
  }

  // 点列から論理空間 BBox [x0, y0, x1, y1] を算出
  function computeBBox(pts, margin, sceneW, sceneH) {
    let minX = Infinity;
    let minY = Infinity;
    let maxX = -Infinity;
    let maxY = -Infinity;
    for (let i = 0; i < pts.length; i++) {
      const x = pts[i][0];
      const y = pts[i][1];
      if (x < minX) minX = x;
      if (y < minY) minY = y;
      if (x > maxX) maxX = x;
      if (y > maxY) maxY = y;
    }
    const x0 = Math.max(0, minX - margin);
    const y0 = Math.max(0, minY - margin);
    const x1 = Math.min(sceneW, maxX + margin);
    const y1 = Math.min(sceneH, maxY + margin);
    return [x0, y0, x1, y1];
  }

  // =========================================================================
  // GLSL ES 3.00 シェーダソース群
  // =========================================================================

  // 共通頂点シェーダ:
  // 論理座標 (0,0)=左上 〜 (W,H)=右下 を WebGL NDC (-1,+1)=左上 〜 (+1,-1)=右下 へ厳密対応させる
  const VS_QUAD = `#version 300 es
precision highp float;

layout(location = 0) in vec2 aUnit;

uniform vec4 uRect;      // (x0, y0, x1, y1) 論理座標
uniform vec2 uSceneSize; // (width, height) 既定 (200, 200)

out vec2 vPos; // 論理座標 [0..W, 0..H]（左上原点）
out vec2 vUv;  // FBO テクスチャ UV（左下 (0,0) 〜 右上 (1,1)、y=1 が論理上端）

void main() {
  vPos = mix(uRect.xy, uRect.zw, aUnit);
  vUv = vec2(vPos.x / uSceneSize.x, 1.0 - vPos.y / uSceneSize.y);
  gl_Position = vec4(vUv * 2.0 - 1.0, 0.0, 1.0);
}
`;

  // Pass 1-A: Polygon Exact 2D SDF + 滑らか楕円ドーム + G-Buffer 合成シェーダ
  const FS_POLY = `#version 300 es
precision highp float;
precision highp int;

in vec2 vPos;
in vec2 vUv;

layout(location = 0) out vec4 outAlbedo;
layout(location = 1) out vec4 outGeom;
layout(location = 2) out vec4 outMeta;

uniform sampler2D uPrevAlbedo;
uniform sampler2D uPrevGeom;
uniform sampler2D uPrevMeta;

uniform vec2 uPoints[${MAX_POLY_POINTS}];
uniform int uPointCount;
uniform vec2 uSceneSize;
uniform float uCanvasSize;

uniform vec3 uFill1;
uniform vec3 uFill2;
uniform vec4 uGradAxis;   // (originX, originY, dirX, dirY)
uniform float uGradLen;
uniform vec3 uStrokeColor;
uniform float uHasStroke;
uniform float uStrokeWidth;

uniform float uOpacity;
uniform float uZ;
uniform float uInflate;
uniform float uMaxRadius;
uniform float uMatEncoded;
uniform float uAngleEncoded;
uniform float uPartId;
uniform float uInkRole; // 0=main, 1=detail

// Exact 2D ポリゴン符号付き距離（内部が負、外部が正・レジスタキャリー最適化）
float sdPolygon(vec2 p) {
  vec2 vj = uPoints[uPointCount - 1];
  float d = dot(p - vj, p - vj);
  float s = 1.0;
  for (int i = 0; i < ${MAX_POLY_POINTS}; i++) {
    if (i >= uPointCount) break;
    vec2 vi = uPoints[i];
    vec2 e = vj - vi;
    vec2 w = p - vi;
    float ee = max(dot(e, e), 1e-6);
    vec2 b = w - e * clamp(dot(w, e) / ee, 0.0, 1.0);
    d = min(d, dot(b, b));
    bvec3 cond = bvec3(p.y >= vi.y, p.y < vj.y, e.x * w.y > e.y * w.x);
    if (all(cond) || all(not(cond))) s *= -1.0;
    vj = vi;
  }
  return s * sqrt(d);
}

// 縁で丸く立ち上がり内側でふっくら飽和する楕円ドーム断面
float domeProfile(float inD, float maxR) {
  float t = clamp(inD / max(maxR, 1.0), 0.0, 1.0);
  float st = t * t * (3.0 - 2.0 * t);
  float powerCurve = pow(max(st, 1e-5), 0.52);
  float inv = 1.0 - t;
  float roundCap = sqrt(max(0.0, 1.0 - inv * inv * 0.96)) - 0.2 * (1.0 - t);
  return clamp(mix(powerCurve, clamp(roundCap, 0.0, 1.0), 0.42), 0.0, 1.0);
}

void main() {
  float pxUnit = uSceneSize.x / max(uCanvasSize, 1.0);
  float aaWidth = max(0.32, pxUnit * 1.15);

  // 中心点 1 回目の SDF を評価し、シェイプ外側なら即 discard（余白ピクセルのループ削減）
  float sd = sdPolygon(vPos);
  if (sd >= aaWidth) {
    discard;
  }

  float cov = smoothstep(aaWidth, -aaWidth, sd);
  float effAlpha = clamp(cov * uOpacity, 0.0, 1.0);
  if (effAlpha <= 0.002) {
    discard;
  }

  float inD = max(0.0, -sd);
  float domeC = domeProfile(inD, uMaxRadius);

  // 内側ほど差分ステップを緩やかに広げ、medial axis の折り目を抑える適応平滑化
  float eps = mix(max(0.50, pxUnit * 1.25), clamp(uMaxRadius * 0.18, 0.80, 2.0), domeC);

  float domeSmooth = 1.0;
  vec3 N = vec3(0.0, 0.0, 1.0);

  // ドーム勾配が存在するベベル帯域（inD <= uMaxRadius + eps）でのみ 3 点片側差分（中心＋右＋上）を実行し、
  // 内側飽和領域では追加のポリゴン SDF ループを完全スキップして高速化
  if (inD <= uMaxRadius + eps) {
    float dR = domeProfile(max(0.0, -sdPolygon(vPos + vec2(eps, 0.0))), uMaxRadius);
    // 論理座標は下向きが +y のため、画面上方向 (+Y) は vPos.y - eps
    float dU = domeProfile(max(0.0, -sdPolygon(vPos + vec2(0.0, -eps))), uMaxRadius);

    domeSmooth = (domeC * 2.0 + dR + dU) * 0.25;
    float dhRight = (dR - domeC) / eps;
    float dhUp    = (dU - domeC) / eps;

    // 粘土ドームの 3D 盛り上がり勾配から右手系法線（+X 右, +Y 上, +Z 手前）を生成
    float heightScale = max(2.4, uMaxRadius * 0.56) * (0.42 + 0.78 * uInflate);
    N = normalize(vec3(-dhRight * heightScale, -dhUp * heightScale, 1.0));
  }

  // 合成高さ Height（0..1）
  float height = clamp(0.12 + 0.62 * uZ + 0.24 * uInflate * domeSmooth, 0.0, 1.0);

  // ベース Albedo: fill1 -> fill2 の軸方向グラデーション + ドーム中心への柔らかな丸みトーン
  float gT = clamp(dot(vPos - uGradAxis.xy, uGradAxis.zw) / max(uGradLen, 1.0), 0.0, 1.0);
  float toneT = clamp(mix(gT, 1.0 - domeSmooth * 0.85, 0.24), 0.0, 1.0);
  vec3 shapeRgb = mix(uFill1, uFill2, toneT);

  // ストローク指定がある場合は外周内側に繊細な彩色輪郭を重ねる
  float strokeMask = 0.0;
  if (uHasStroke > 0.5 && uStrokeWidth > 0.05) {
    float sw = uStrokeWidth * 0.82;
    strokeMask = (1.0 - smoothstep(max(0.0, sw - aaWidth), sw + aaWidth, inD)) * cov;
    shapeRgb = mix(shapeRgb, uStrokeColor, strokeMask * 0.78);
  }

  // 既存 G-Buffer の読み取りと厳密合成
  vec4 prevAlbedo = texture(uPrevAlbedo, vUv);
  vec4 prevGeom   = texture(uPrevGeom, vUv);
  vec4 prevMeta   = texture(uPrevMeta, vUv);

  float outA = effAlpha + prevAlbedo.a * (1.0 - effAlpha);
  vec3 outRgb = (outA > 1e-4)
    ? ((shapeRgb * effAlpha + prevAlbedo.rgb * prevAlbedo.a * (1.0 - effAlpha)) / outA)
    : shapeRgb;

  // 新規メタデータ（インクディテール強度は外周ストローク + detail ロールの輪郭反映）
  float detailStrength = strokeMask * (uInkRole < 0.5 ? 0.82 : 0.62);
  vec4 newGeom = vec4(N.x * 0.5 + 0.5, N.y * 0.5 + 0.5, height, uMatEncoded);
  vec4 newMeta = vec4(uAngleEncoded, detailStrength, domeSmooth, uPartId);

  if (prevAlbedo.a < 0.01) {
    outAlbedo = vec4(clamp(outRgb, 0.0, 1.0), clamp(outA, 0.0, 1.0));
    outGeom = newGeom;
    outMeta = newMeta;
  } else {
    float w = (uOpacity > 0.94) ? smoothstep(0.18, 0.82, effAlpha) : effAlpha;
    vec2 prevNxy = prevGeom.rg * 2.0 - 1.0;
    vec3 prevN = vec3(prevNxy, sqrt(max(0.02, 1.0 - dot(prevNxy, prevNxy))));
    vec3 mixN = normalize(mix(prevN, N, w));
    float mixH = mix(prevGeom.b, height, w);
    float matOut = (effAlpha >= 0.48) ? uMatEncoded : prevGeom.a;

    float angleOut = (effAlpha >= 0.48) ? uAngleEncoded : prevMeta.r;
    float detailOut = mix(prevMeta.g * (1.0 - w * 0.65), detailStrength, w);
    detailOut = max(detailOut, detailStrength);
    float domeOut = mix(prevMeta.b, domeSmooth, w);
    float partOut = (effAlpha >= 0.48) ? uPartId : prevMeta.a;

    outAlbedo = vec4(clamp(outRgb, 0.0, 1.0), clamp(outA, 0.0, 1.0));
    outGeom = vec4(mixN.x * 0.5 + 0.5, mixN.y * 0.5 + 0.5, clamp(mixH, 0.0, 1.0), matOut);
    outMeta = vec4(angleOut, clamp(detailOut, 0.0, 1.0), clamp(domeOut, 0.0, 1.0), partOut);
  }
}
`;

  // Pass 1-B: Polyline Tapered Capsule Chain SDF（彫刻溝 carve < 0 / 立体粘土紐 carve >= 0）
  const FS_LINE = `#version 300 es
precision highp float;
precision highp int;

in vec2 vPos;
in vec2 vUv;

layout(location = 0) out vec4 outAlbedo;
layout(location = 1) out vec4 outGeom;
layout(location = 2) out vec4 outMeta;

uniform sampler2D uPrevAlbedo;
uniform sampler2D uPrevGeom;
uniform sampler2D uPrevMeta;

uniform vec3 uPoints[${MAX_LINE_POINTS}]; // (x, y, arcT)
uniform int uPointCount;
uniform vec2 uSceneSize;
uniform float uCanvasSize;

uniform vec2 uTaper;       // (startScale, endScale)
uniform float uStrokeWidth;
uniform vec3 uStrokeColor;
uniform float uOpacity;
uniform float uZ;
uniform float uCarve;      // -1.0 (彫刻溝) .. +1.0 (盛り上がり粘土紐)
uniform float uMatEncoded;
uniform float uPartId;
uniform float uInkRole;    // 0=main, 1=detail

// Tapered Capsule Chain SDF（最寄りセグメントの距離と半径・角度を算出・レジスタキャリー最適化）
float sdTaperedChain(vec2 p, out float outRadius, out float outAngle) {
  float minD = 1e6;
  float bestR = max(0.5, uStrokeWidth * 0.5);
  float bestAng = 0.0;
  float halfW = max(0.4, uStrokeWidth * 0.5);
  vec3 a = uPoints[0];

  for (int i = 1; i < ${MAX_LINE_POINTS}; i++) {
    if (i >= uPointCount) break;
    vec3 b = uPoints[i];
    vec2 pa = p - a.xy;
    vec2 ba = b.xy - a.xy;
    float denom = max(dot(ba, ba), 1e-6);
    float h = clamp(dot(pa, ba) / denom, 0.0, 1.0);
    float arcT = mix(a.z, b.z, h);
    float r = halfW * max(0.12, mix(uTaper.x, uTaper.y, arcT));
    float d = length(pa - ba * h) - r;
    if (d < minD) {
      minD = d;
      bestR = r;
      bestAng = atan(ba.y, ba.x);
    }
    a = b;
  }
  outRadius = bestR;
  outAngle = bestAng;
  return minD;
}

float sdTaperedChainDistOnly(vec2 p) {
  float minD = 1e6;
  float halfW = max(0.4, uStrokeWidth * 0.5);
  vec3 a = uPoints[0];
  for (int i = 1; i < ${MAX_LINE_POINTS}; i++) {
    if (i >= uPointCount) break;
    vec3 b = uPoints[i];
    vec2 pa = p - a.xy;
    vec2 ba = b.xy - a.xy;
    float denom = max(dot(ba, ba), 1e-6);
    float h = clamp(dot(pa, ba) / denom, 0.0, 1.0);
    float arcT = mix(a.z, b.z, h);
    float r = halfW * max(0.12, mix(uTaper.x, uTaper.y, arcT));
    float d = length(pa - ba * h) - r;
    minD = min(minD, d);
    a = b;
  }
  return minD;
}

float capsuleProfile(float inD, float localR) {
  float t = clamp(inD / max(localR, 0.45), 0.0, 1.0);
  float st = t * t * (3.0 - 2.0 * t);
  return pow(max(st, 1e-5), 0.55);
}

void main() {
  float pxUnit = uSceneSize.x / max(uCanvasSize, 1.0);
  float aaWidth = max(0.32, pxUnit * 1.15);

  float localR = 1.0;
  float segAngle = 0.0;
  // 中心点 1 回目の SDF を評価し、外側余白なら即 discard
  float sd = sdTaperedChain(vPos, localR, segAngle);
  if (sd >= aaWidth) {
    discard;
  }

  float cov = smoothstep(aaWidth, -aaWidth, sd);
  float effAlpha = clamp(cov * uOpacity, 0.0, 1.0);
  if (effAlpha <= 0.002) {
    discard;
  }

  float inD = max(0.0, -sd);
  float profC = capsuleProfile(inD, localR);

  float eps = clamp(localR * 0.30, max(0.40, pxUnit * 1.05), 1.5);
  float profSmooth = 1.0;
  float dpRight = 0.0;
  float dpUp = 0.0;

  // カプセル勾配が存在する帯域（inD <= localR + eps）でのみ 3 点片側差分を実行
  if (inD <= localR + eps) {
    float pR = capsuleProfile(max(0.0, -sdTaperedChainDistOnly(vPos + vec2(eps, 0.0))), localR);
    float pU = capsuleProfile(max(0.0, -sdTaperedChainDistOnly(vPos + vec2(0.0, -eps))), localR);

    profSmooth = (profC * 2.0 + pR + pU) * 0.25;
    dpRight = (pR - profC) / eps;
    dpUp    = (pU - profC) / eps;
  }

  vec4 prevAlbedo = texture(uPrevAlbedo, vUv);
  vec4 prevGeom   = texture(uPrevGeom, vUv);
  vec4 prevMeta   = texture(uPrevMeta, vUv);

  // ケース 1: 彫刻溝（carve < 0 かつ下地クレイが存在する領域）
  if (uCarve < -0.001 && prevAlbedo.a > 0.05) {
    float depth = clamp(-uCarve, 0.0, 1.0);
    float mask = profSmooth * effAlpha;

    // 既存法線をデコードし、溝の凹み斜面（+dp 方向）へ傾ける
    vec2 pn = prevGeom.rg * 2.0 - 1.0;
    vec3 baseN = vec3(pn, sqrt(max(0.04, 1.0 - dot(pn, pn))));
    float carveSlope = (0.7 + 1.35 * depth) * max(1.1, localR * 0.48);
    vec3 carvedN = normalize(baseN + vec3(dpRight * carveSlope, dpUp * carveSlope, 0.0) * effAlpha);

    // 溝の底はクレイ地色と彫り色をブレンドして自然な陰影を持たせる
    vec3 grooveTint = mix(prevAlbedo.rgb * 0.56, uStrokeColor, 0.52);
    vec3 outRgb = mix(prevAlbedo.rgb, grooveTint, clamp(mask * (0.48 + 0.42 * depth), 0.0, 0.92));

    // 高さを彫刻深さ分だけ凹ませる
    float outH = clamp(prevGeom.b - 0.075 * depth * mask, 0.02, 1.0);

    // 墨抽出用の彫刻ディテールマスクを強化
    float inkMark = clamp(cov * uOpacity * (0.55 + 0.45 * depth) * (0.5 + 0.5 * profSmooth), 0.0, 1.0);
    float outDetail = max(prevMeta.g, inkMark);

    outAlbedo = vec4(clamp(outRgb, 0.0, 1.0), prevAlbedo.a);
    outGeom = vec4(carvedN.x * 0.5 + 0.5, carvedN.y * 0.5 + 0.5, outH, prevGeom.a);
    outMeta = vec4(prevMeta.r, outDetail, max(0.0, prevMeta.b - 0.25 * depth * mask), prevMeta.a);
    return;
  }

  // ケース 2: ぷっくり盛り上がり筋・粘土紐（carve >= 0 または下地なし）
  float ridgeFactor = clamp(0.38 + 0.62 * max(0.0, uCarve), 0.35, 1.0);
  float heightScale = max(1.8, localR * 0.68) * (0.55 + 0.65 * ridgeFactor);
  vec3 N = normalize(vec3(-dpRight * heightScale, -dpUp * heightScale, 1.0));

  float baseH = clamp(0.12 + 0.62 * uZ + 0.20 * ridgeFactor * profSmooth, 0.0, 1.0);
  float height = (prevAlbedo.a > 0.02)
    ? max(baseH, min(0.99, prevGeom.b + 0.055 * ridgeFactor * profSmooth))
    : baseH;

  // 粘土紐の丸みに合わせた微細な色立体感
  vec3 lineRgb = mix(uStrokeColor * 0.90, min(vec3(1.0), uStrokeColor * 1.08), profSmooth);

  float outA = effAlpha + prevAlbedo.a * (1.0 - effAlpha);
  vec3 outRgb = (outA > 1e-4)
    ? ((lineRgb * effAlpha + prevAlbedo.rgb * prevAlbedo.a * (1.0 - effAlpha)) / outA)
    : lineRgb;

  float angleNorm = fract(segAngle / 6.28318530718);
  float inkMark = effAlpha * (uInkRole < 0.5 ? 0.95 : 0.72);

  if (prevAlbedo.a < 0.01) {
    outAlbedo = vec4(clamp(outRgb, 0.0, 1.0), clamp(outA, 0.0, 1.0));
    outGeom = vec4(N.x * 0.5 + 0.5, N.y * 0.5 + 0.5, height, uMatEncoded);
    outMeta = vec4(angleNorm, clamp(inkMark, 0.0, 1.0), profSmooth, uPartId);
  } else {
    float w = smoothstep(0.15, 0.85, effAlpha);
    vec2 pn = prevGeom.rg * 2.0 - 1.0;
    vec3 prevN = vec3(pn, sqrt(max(0.02, 1.0 - dot(pn, pn))));
    vec3 mixN = normalize(mix(prevN, N, w));
    float mixH = mix(prevGeom.b, height, w);
    float matOut = (effAlpha >= 0.48) ? uMatEncoded : prevGeom.a;
    float angOut = (effAlpha >= 0.48) ? angleNorm : prevMeta.r;
    float detailOut = max(prevMeta.g, inkMark);
    float domeOut = mix(prevMeta.b, profSmooth, w);
    float partOut = (effAlpha >= 0.48) ? uPartId : prevMeta.a;

    outAlbedo = vec4(clamp(outRgb, 0.0, 1.0), clamp(outA, 0.0, 1.0));
    outGeom = vec4(mixN.x * 0.5 + 0.5, mixN.y * 0.5 + 0.5, clamp(mixH, 0.0, 1.0), matOut);
    outMeta = vec4(angOut, clamp(detailOut, 0.0, 1.0), clamp(domeOut, 0.0, 1.0), partOut);
  }
}
`;

  // Pass 1-C: グロー層専用 Polygon ソフト発光オーラシェーダ（高さ・法線を書かない）
  const FS_GLOW_POLY = `#version 300 es
precision highp float;
precision highp int;

in vec2 vPos;
in vec2 vUv;

layout(location = 0) out vec4 outGlow;

uniform vec2 uPoints[${MAX_POLY_POINTS}];
uniform int uPointCount;
uniform vec3 uColor1;
uniform vec3 uColor2;
uniform float uOpacity;
uniform float uSpread;

float sdPolygon(vec2 p) {
  vec2 vj = uPoints[uPointCount - 1];
  float d = dot(p - vj, p - vj);
  float s = 1.0;
  for (int i = 0; i < ${MAX_POLY_POINTS}; i++) {
    if (i >= uPointCount) break;
    vec2 vi = uPoints[i];
    vec2 e = vj - vi;
    vec2 w = p - vi;
    float ee = max(dot(e, e), 1e-6);
    vec2 b = w - e * clamp(dot(w, e) / ee, 0.0, 1.0);
    d = min(d, dot(b, b));
    bvec3 cond = bvec3(p.y >= vi.y, p.y < vj.y, e.x * w.y > e.y * w.x);
    if (all(cond) || all(not(cond))) s *= -1.0;
    vj = vi;
  }
  return s * sqrt(d);
}

void main() {
  float sd = sdPolygon(vPos);
  float spread = max(6.0, uSpread);
  if (sd > spread * 1.6) {
    discard;
  }
  // 内部で温かく輝き、外側へガウシアン状に柔らかく減衰
  float outD = max(0.0, sd) / spread;
  float falloff = exp(-outD * outD * 3.2) * smoothstep(1.55, 0.0, outD);
  float coreBoost = smoothstep(spread * 0.45, -spread * 0.5, sd);
  vec3 rgb = mix(uColor2, uColor1, 0.4 + 0.6 * coreBoost);
  float alpha = clamp(falloff * uOpacity * 0.72, 0.0, 1.0);
  if (alpha <= 0.002) {
    discard;
  }
  outGlow = vec4(rgb, alpha);
}
`;

  // Pass 1-D: グロー層専用 Polyline ソフト発光オーラシェーダ
  const FS_GLOW_LINE = `#version 300 es
precision highp float;
precision highp int;

in vec2 vPos;
in vec2 vUv;

layout(location = 0) out vec4 outGlow;

uniform vec3 uPoints[${MAX_LINE_POINTS}];
uniform int uPointCount;
uniform vec2 uTaper;
uniform float uStrokeWidth;
uniform vec3 uColor;
uniform float uOpacity;
uniform float uSpread;

void main() {
  float minD = 1e6;
  float halfW = max(0.5, uStrokeWidth * 0.5);
  for (int i = 0; i < ${MAX_LINE_POINTS - 1}; i++) {
    if (i >= uPointCount - 1) break;
    vec3 a = uPoints[i];
    vec3 b = uPoints[i + 1];
    vec2 pa = vPos - a.xy;
    vec2 ba = b.xy - a.xy;
    float denom = max(dot(ba, ba), 1e-6);
    float h = clamp(dot(pa, ba) / denom, 0.0, 1.0);
    float arcT = mix(a.z, b.z, h);
    float r = halfW * max(0.15, mix(uTaper.x, uTaper.y, arcT));
    minD = min(minD, length(pa - ba * h) - r);
  }
  float spread = max(5.0, uSpread);
  if (minD > spread * 1.6) {
    discard;
  }
  float outD = max(0.0, minD) / spread;
  float falloff = exp(-outD * outD * 3.0) * smoothstep(1.55, 0.0, outD);
  float alpha = clamp(falloff * uOpacity * 0.68, 0.0, 1.0);
  if (alpha <= 0.002) {
    discard;
  }
  outGlow = vec4(uColor, alpha);
}
`;

  // Pass 2: クレイライティング・10 材質質感・16 サンプル段差 SSAO・落ち影・輪郭インク／墨骨格抽出シェーダ
  const FS_LIGHT = `#version 300 es
precision highp float;
precision highp int;

in vec2 vPos;
in vec2 vUv;

layout(location = 0) out vec4 outColor;

uniform sampler2D uAlbedoTex;
uniform sampler2D uGeomTex;
uniform sampler2D uMetaTex;
uniform sampler2D uGlowTex;

uniform vec2 uTexelSize; // (1 / size, 1 / size)
uniform int uInkOnlyMode; // 0: カラー彩色クレイ, 1: 墨骨格レイヤー (#1c1917)

// 軽量プロシージャルハッシュ＆2D バリューノイズ
float hash21(vec2 p) {
  p = fract(p * vec2(123.34, 456.21));
  p += dot(p, p + 45.32);
  return fract(p.x * p.y);
}

float noise2(vec2 p) {
  vec2 i = floor(p);
  vec2 f = fract(p);
  vec2 u = f * f * (3.0 - 2.0 * f);
  float a = hash21(i);
  float b = hash21(i + vec2(1.0, 0.0));
  float c = hash21(i + vec2(0.0, 1.0));
  float d = hash21(i + vec2(1.0, 1.0));
  return mix(mix(a, b, u.x), mix(c, d, u.x), u.y);
}

float fbm2(vec2 p) {
  float v = 0.0;
  float amp = 0.5;
  mat2 rot = mat2(0.80, -0.60, 0.60, 0.80);
  for (int i = 0; i < 3; i++) {
    v += amp * noise2(p);
    p = rot * p * 2.03 + vec2(17.1, 31.7);
    amp *= 0.5;
  }
  return v;
}

vec2 rotate2D(vec2 p, float rad) {
  float c = cos(rad);
  float s = sin(rad);
  return vec2(c * p.x - s * p.y, s * p.x + c * p.y);
}

void main() {
  vec4 albedoS = texture(uAlbedoTex, vUv);
  vec4 geomS   = texture(uGeomTex, vUv);
  vec4 metaS   = texture(uMetaTex, vUv);
  vec4 glowS   = texture(uGlowTex, vUv);

  float bodyA = albedoS.a;

  // =========================================================================
  // モード 1: 墨骨格レイヤー抽出（inkCanvas 用・グロー完全除外）
  // =========================================================================
  if (uInkOnlyMode == 1) {
    if (bodyA < 0.015) {
      outColor = vec4(0.0, 0.0, 0.0, 0.0);
      return;
    }

    float myH = geomS.b;
    float myPart = metaS.a;
    float myDome = metaS.b;
    float myDetail = metaS.g;
    vec2 nxy = geomS.rg * 2.0 - 1.0;

    // 8 近傍×3リングで外周シルエット・パーツ段差・パーツ ID 境界を墨メタボール耐性のある線幅で検出
    float r1 = 2.0;
    float r2 = 4.2;
    float r3 = 6.4;
    float minAlpha = bodyA;
    float maxHDiff = 0.0;
    float partEdge = 0.0;
    float maxNearDetail = myDetail;

    vec2 dirs[8];
    dirs[0] = vec2( 1.0,  0.0);
    dirs[1] = vec2(-1.0,  0.0);
    dirs[2] = vec2( 0.0,  1.0);
    dirs[3] = vec2( 0.0, -1.0);
    dirs[4] = vec2( 0.707,  0.707);
    dirs[5] = vec2(-0.707,  0.707);
    dirs[6] = vec2( 0.707, -0.707);
    dirs[7] = vec2(-0.707, -0.707);

    for (int i = 0; i < 8; i++) {
      vec2 uv1 = clamp(vUv + dirs[i] * uTexelSize * r1, vec2(0.0), vec2(1.0));
      vec2 uv2 = clamp(vUv + dirs[i] * uTexelSize * r2, vec2(0.0), vec2(1.0));
      vec2 uv3 = clamp(vUv + dirs[i] * uTexelSize * r3, vec2(0.0), vec2(1.0));
      float a1 = texture(uAlbedoTex, uv1).a;
      float a2 = texture(uAlbedoTex, uv2).a;
      float a3 = texture(uAlbedoTex, uv3).a;
      minAlpha = min(minAlpha, min(a1, min(a2, a3)));

      vec4 g1 = texture(uGeomTex, uv1);
      vec4 m1 = texture(uMetaTex, uv1);
      vec4 g2 = texture(uGeomTex, uv2);
      vec4 m2 = texture(uMetaTex, uv2);
      if (a1 > 0.2) {
        maxHDiff = max(maxHDiff, abs(g1.b - myH));
        maxNearDetail = max(maxNearDetail, m1.g * 0.92);
        if (abs(m1.a - myPart) > 0.035) {
          partEdge = 1.0;
        }
      }
      if (a2 > 0.2) {
        maxHDiff = max(maxHDiff, abs(g2.b - myH) * 0.9);
        maxNearDetail = max(maxNearDetail, m2.g * 0.75);
        if (abs(m2.a - myPart) > 0.035) {
          partEdge = max(partEdge, 0.92);
        }
      }
    }

    // 1) 外周シルエット輪郭（メタボールぼかし後も途切れない力強い墨線幅）
    float silhouette = smoothstep(0.68, 0.04, minAlpha) * smoothstep(0.06, 0.55, bodyA);
    // 2) パーツ間段差・境界エッジ
    float stepEdge = max(smoothstep(0.030, 0.085, maxHDiff), partEdge * 0.94);
    // 3) 彫刻線・ポリライン骨格（近傍拡張で細線の途切れを防止）
    float carvedLine = smoothstep(0.12, 0.55, maxNearDetail);

    // わずかな和紙筆かすれ揺らぎ（墨メタボール変身時の自然さ向上）
    float brushVar = 0.92 + 0.12 * noise2(vPos * 0.55);
    float inkMask = max(max(silhouette, stepEdge * 0.96), carvedLine * 0.96);
    float inkAlpha = clamp(inkMask * brushVar * smoothstep(0.02, 0.22, bodyA), 0.0, 1.0);

    // 濃墨 #1c1917
    vec3 sumi = vec3(0.1098, 0.0980, 0.0902);
    outColor = vec4(sumi, inkAlpha);
    return;
  }

  // =========================================================================
  // モード 0: カラー彩色 2.5D クレイシェーディング
  // =========================================================================

  // 背景領域（本体なし）: グローがある場所だけストレート RGB へ復元して柔らかく描き、何もない場所は完全透過 alpha=0
  if (bodyA < 0.008) {
    if (glowS.a > 0.004) {
      vec3 glowStraight = clamp(glowS.rgb / max(glowS.a, 1e-4), 0.0, 1.0);
      outColor = vec4(glowStraight, clamp(glowS.a, 0.0, 1.0));
    } else {
      outColor = vec4(0.0, 0.0, 0.0, 0.0);
    }
    return;
  }

  vec3 albedo = albedoS.rgb;
  vec2 nxy = geomS.rg * 2.0 - 1.0;
  float nz = sqrt(max(0.03, 1.0 - clamp(dot(nxy, nxy), 0.0, 0.97)));
  vec3 N = normalize(vec3(nxy, nz));
  float myH = geomS.b;
  int matId = int(floor(geomS.a * 16.0));
  float texAngle = metaS.r * 6.28318530718;
  float detailMask = metaS.g;
  float dome = metaS.b;
  float myPart = metaS.a;

  // -------------------------------------------------------------------------
  // 1) 材質別プロシージャル・マイクロバンプ＆質感パラメータ
  // -------------------------------------------------------------------------
  vec2 rotP = rotate2D(vPos, -texAngle);
  float wrap = 0.28;
  float specPow = 18.0;
  float specStr = 0.16;
  float rimStr = 0.26;
  vec3 rimTint = vec3(1.00, 0.97, 0.92);
  vec3 emissive = vec3(0.0);
  float sssStr = 0.0;
  vec3 sssColor = albedo;
  float metallic = 0.0;
  vec2 bumpGrad = vec2(0.0);

  if (matId == 0) {
    // wood: textureAngle 方向の立体木目マイクロバンプ + 温かみのあるマット木肌
    float warp = fbm2(vec2(rotP.x * 0.055, rotP.y * 0.24)) * 3.8;
    float grain1 = sin(rotP.y * 0.85 + warp);
    float grain2 = sin((rotP.y + 0.35) * 0.85 + warp);
    float fineFib = noise2(vec2(rotP.x * 0.22, rotP.y * 1.45)) - 0.5;
    float woodVal = grain1 * 0.5 + 0.5;
    albedo *= mix(0.89, 1.07, woodVal) + fineFib * 0.06;
    bumpGrad = rotate2D(vec2(fineFib * 0.10, (grain2 - grain1) * 0.22), texAngle);
    wrap = 0.26;
    specPow = 14.0;
    specStr = 0.12;
    rimStr = 0.22;
  } else if (matId == 1) {
    // foliage: 柔らかな SSS + 微細セル凹凸 + 葉脈の瑞々しさ
    float cell1 = fbm2(rotP * 0.28);
    float cell2 = fbm2((rotP + vec2(0.45, 0.0)) * 0.28);
    float cell3 = fbm2((rotP + vec2(0.0, 0.45)) * 0.28);
    float vein = abs(sin(rotP.x * 0.26 + rotP.y * 0.18 + cell1 * 2.2));
    albedo *= mix(0.93, 1.08, cell1) * (0.96 + 0.06 * smoothstep(0.0, 0.25, vein));
    bumpGrad = rotate2D(vec2(cell2 - cell1, cell3 - cell1) * 0.36, texAngle);
    wrap = 0.44;
    specPow = 24.0;
    specStr = 0.22;
    rimStr = 0.32;
    rimTint = vec3(0.92, 1.04, 0.78);
    sssStr = 0.42;
    sssColor = mix(albedo, vec3(0.68, 0.95, 0.32), 0.45);
  } else if (matId == 2) {
    // flame: 外炎（朱赤）〜中炎（橙）〜内炎（黄白）の色階層と 2.5D 立体陰影を保つ節度ある自己発光
    float flicker = fbm2(vPos * 0.14 + vec2(0.0, vPos.y * 0.06));
    float flameMod = 0.94 + 0.10 * flicker;
    albedo *= flameMod;
    float coreLift = smoothstep(0.45, 0.98, dome) * (0.65 + 0.35 * flicker);
    emissive = albedo * (0.12 + 0.15 * coreLift);
    wrap = 0.36;
    specPow = 26.0;
    specStr = 0.16;
    rimStr = 0.24;
    rimTint = mix(albedo, vec3(1.0, 0.88, 0.50), 0.50);
  } else if (matId == 3) {
    // ember: 熾火の深紅〜朱色の彩度を保った控えめな内側発光 + 粒状バンプ
    float spark = fbm2(vPos * 0.32);
    float core = clamp(dome * 0.65 + spark * 0.30, 0.0, 1.0);
    vec3 hotTint = mix(albedo, vec3(1.0, 0.60, 0.20), smoothstep(0.55, 0.98, core) * 0.32);
    emissive = hotTint * (0.10 + 0.16 * core);
    bumpGrad = vec2(noise2(vPos * 0.6) - 0.5, noise2(vPos * 0.6 + 19.3) - 0.5) * 0.14;
    wrap = 0.34;
    specPow = 20.0;
    specStr = 0.15;
    rimStr = 0.22;
    rimTint = vec3(1.0, 0.64, 0.28);
  } else if (matId == 4) {
    // skin: 手びねり粘土の微細マット肌 + 温かな SSS
    float g1 = noise2(vPos * 0.95);
    float g2 = noise2(vPos * 0.95 + vec2(0.5, 0.0));
    float g3 = noise2(vPos * 0.95 + vec2(0.0, 0.5));
    albedo *= 0.97 + 0.06 * g1;
    bumpGrad = vec2(g2 - g1, g3 - g1) * 0.14;
    wrap = 0.42;
    specPow = 16.0;
    specStr = 0.14;
    rimStr = 0.24;
    rimTint = vec3(1.04, 0.94, 0.88);
    sssStr = 0.24;
    sssColor = mix(albedo, vec3(0.98, 0.62, 0.52), 0.45);
  } else if (matId == 6) {
    // hair: 漆・黒陶調の上品な艶ハイライト + 涼やかなリム
    float strand = sin(rotP.y * 1.6 + fbm2(rotP * 0.22) * 2.4);
    float strand2 = sin((rotP.y + 0.25) * 1.6 + fbm2(rotP * 0.22) * 2.4);
    albedo *= 0.94 + 0.09 * (strand * 0.5 + 0.5);
    bumpGrad = rotate2D(vec2(0.0, (strand2 - strand) * 0.16), texAngle);
    wrap = 0.22;
    specPow = 40.0;
    specStr = 0.48;
    rimStr = 0.36;
    rimTint = vec3(0.84, 0.91, 1.04);
  } else if (matId == 7) {
    // feather: 細やかな羽枝マイクロバンプ + 有機ゆらぎでしっとり上品な羽毛クレイ質感
    float orgWarp = fbm2(rotP * 0.14) * 2.4 + noise2(rotP * 0.42) * 0.85;
    float barb1 = sin(rotP.y * 3.85 + orgWarp);
    float barb2 = sin((rotP.y + 0.16) * 3.85 + orgWarp);
    float softEnv = 0.55 + 0.45 * noise2(vec2(rotP.x * 0.18, rotP.y * 0.55));
    float clayGrain = noise2(vPos * 0.95);
    float clayGx = noise2(vPos * 0.95 + vec2(0.45, 0.0)) - clayGrain;
    float clayGy = noise2(vPos * 0.95 + vec2(0.0, 0.45)) - clayGrain;
    float sheen = 0.5 + 0.5 * barb1 * softEnv;
    albedo *= mix(0.972, 1.028, sheen) + (clayGrain - 0.5) * 0.032;
    vec2 barbBump = rotate2D(vec2(0.02 * (noise2(rotP * 0.5) - 0.5), (barb2 - barb1) * 0.082 * softEnv), texAngle);
    bumpGrad = barbBump + vec2(clayGx, clayGy) * 0.065;
    wrap = 0.36;
    specPow = 28.0;
    specStr = 0.24;
    rimStr = 0.34;
    rimTint = vec3(1.02, 1.00, 0.96);
  } else if (matId == 8) {
    // gold: 太陽・黄金の金属光沢 + 内側からの気品ある輝き
    float polish = fbm2(vPos * 0.16);
    albedo *= 0.95 + 0.10 * polish;
    bumpGrad = vec2(noise2(vPos * 0.5) - 0.5, noise2(vPos * 0.5 + 11.7) - 0.5) * 0.06;
    wrap = 0.30;
    specPow = 46.0;
    specStr = 0.68;
    metallic = 0.68;
    emissive = albedo * (0.18 + 0.22 * dome);
    rimStr = 0.42;
    rimTint = vec3(1.08, 0.98, 0.72);
  } else if (matId == 9) {
    // beak: セラミック・釉薬陶器のシャープなハイライト
    float glaze = noise2(vPos * 0.75);
    albedo *= 0.97 + 0.05 * glaze;
    bumpGrad = vec2(noise2(vPos * 0.75 + 3.1) - glaze, noise2(vPos * 0.75 + 7.7) - glaze) * 0.07;
    wrap = 0.24;
    specPow = 54.0;
    specStr = 0.58;
    rimStr = 0.34;
    rimTint = vec3(1.02, 1.00, 0.95);
  } else {
    // cloth (5) & 既定: 手びねりオーブンクレイの微細マット粒感 + 柔らかな Wrap Diffuse
    float g1 = noise2(vPos * 1.10);
    float g2 = noise2(vPos * 1.10 + vec2(0.45, 0.0));
    float g3 = noise2(vPos * 1.10 + vec2(0.0, 0.45));
    float weave = sin(rotP.x * 1.45) * sin(rotP.y * 1.45) * 0.025;
    albedo *= 0.96 + 0.07 * g1 + weave;
    bumpGrad = vec2(g2 - g1, g3 - g1) * 0.17;
    wrap = 0.34;
    specPow = 14.0;
    specStr = 0.13;
    rimStr = 0.24;
  }

  // マイクロバンプを法線へ統合（論理 +x 右 / +y 下 の勾配を右手系 +X 右 / +Y 上 法線へ変換）
  N = normalize(vec3(N.x - bumpGrad.x, N.y + bumpGrad.y, N.z));

  // -------------------------------------------------------------------------
  // 2) パーツ間段差 SSAO（16 サンプル黄金角スパイラル）＆ ソフト指向性落ち影
  // -------------------------------------------------------------------------
  float aoAccum = 0.0;
  float aoWeight = 0.0;
  float goldenAngle = 2.39996323;
  float maxAoPx = 12.5;

  for (int i = 0; i < 16; i++) {
    float fi = (float(i) + 0.5) / 16.0;
    float radiusPx = mix(1.4, maxAoPx, sqrt(fi));
    float theta = float(i) * goldenAngle;
    vec2 ofs = vec2(cos(theta), sin(theta)) * radiusPx * uTexelSize;
    vec2 suv = clamp(vUv + ofs, vec2(0.0), vec2(1.0));
    float sa = texture(uAlbedoTex, suv).a;
    if (sa > 0.18) {
      float sh = texture(uGeomTex, suv).b;
      float diff = sh - myH;
      float w = (1.0 - fi * 0.65) * sa;
      if (diff > 0.008) {
        float occ = smoothstep(0.008, 0.14, diff) * (1.0 / (1.0 + radiusPx * 0.12));
        aoAccum += occ * w;
      }
      aoWeight += w;
    }
  }
  float aoFactor = 1.0 - clamp((aoAccum / max(aoWeight, 1.0)) * 1.45, 0.0, 0.56);

  // 左上キーライト方向（UV 空間: 左=-x, 上=+y）へ 8 サンプルのソフト接触落ち影
  vec2 keyDir2D = normalize(vec2(-0.56, 0.66));
  float shadowOcc = 0.0;
  for (int i = 1; i <= 8; i++) {
    float t = float(i) / 8.0;
    float distPx = mix(1.8, 15.0, t * t);
    vec2 suv = clamp(vUv + keyDir2D * distPx * uTexelSize, vec2(0.0), vec2(1.0));
    float sa = texture(uAlbedoTex, suv).a;
    if (sa > 0.25) {
      float sh = texture(uGeomTex, suv).b;
      // 光源高度角に応じた遮蔽判定
      float threshold = myH + 0.014 + t * 0.055;
      if (sh > threshold) {
        float penumbra = smoothstep(threshold, threshold + 0.085, sh) * (1.0 - t * 0.52) * sa;
        shadowOcc = max(shadowOcc, penumbra);
      }
    }
  }
  float shadowFactor = 1.0 - clamp(shadowOcc * 0.52, 0.0, 0.52);

  // -------------------------------------------------------------------------
  // 3) 3 点スタジオ照明（キー + バウンス + 天球環境光 + Fresnel リム + SSS）
  // -------------------------------------------------------------------------
  vec3 L_key  = normalize(vec3(-0.56,  0.66, 0.82));
  vec3 L_fill = normalize(vec3( 0.62, -0.52, 0.58));
  vec3 V      = vec3(0.0, 0.0, 1.0);

  // キーライト（柔らかい Wrap Diffuse）
  float ndlKey = dot(N, L_key);
  float diffKey = clamp((ndlKey + wrap) / (1.0 + wrap), 0.0, 1.0);
  diffKey = pow(diffKey, 0.92);

  // 右下バウンス光
  float diffFill = clamp((dot(N, L_fill) + 0.35) / 1.35, 0.0, 1.0);

  // 天球アンビエント（上向きは涼白・下向きは暖土色）
  vec3 hemiAmb = mix(vec3(0.24, 0.21, 0.20), vec3(0.39, 0.39, 0.42), N.y * 0.5 + 0.5);

  // 影色は濁らない温かみのある焦げ紫茶ティント
  vec3 keyLightCol  = vec3(1.04, 0.99, 0.93);
  vec3 fillLightCol = vec3(0.30, 0.28, 0.27);
  vec3 shadowTint   = mix(vec3(0.58, 0.52, 0.56), vec3(1.0), shadowFactor);
  vec3 aoTint       = mix(vec3(0.54, 0.48, 0.50), vec3(1.0), aoFactor);

  vec3 diffuseTerm = albedo * (
    hemiAmb * aoTint +
    keyLightCol * diffKey * shadowTint * (0.76 + 0.24 * aoFactor) +
    fillLightCol * diffFill * aoTint
  );

  // Blinn-Phong スペキュラ（金属材質は Albedo 色を帯びる）
  vec3 H_key = normalize(L_key + V);
  float ndh = max(dot(N, H_key), 0.0);
  float spec = pow(ndh, specPow) * specStr * (0.35 + 0.65 * shadowFactor) * aoFactor;
  // 羽（feather）には異方性シルク光沢の柔らかなハイライトを添える
  if (matId == 7) {
    vec3 tangent = normalize(vec3(cos(texAngle), -sin(texAngle), 0.15));
    float tdh = dot(tangent, H_key);
    float aniso = pow(sqrt(max(0.0, 1.0 - tdh * tdh)), 18.0);
    spec += aniso * 0.11 * shadowFactor * aoFactor;
  }
  vec3 specCol = mix(vec3(1.00, 0.98, 0.94), albedo * 1.25, metallic);
  vec3 specTerm = specCol * spec;

  // 金属材質の簡易スタジオ環境反射
  if (metallic > 0.01) {
    float envGrad = smoothstep(-0.35, 0.75, N.y * 0.7 - N.x * 0.4);
    vec3 envRefl = mix(vec3(0.32, 0.25, 0.18), vec3(1.08, 1.02, 0.88), envGrad);
    diffuseTerm = mix(diffuseTerm, albedo * envRefl * (0.65 + 0.35 * aoFactor), metallic * 0.45);
  }

  // サブサーフェス・スキャタリング（葉・肌の瑞々しい透け感）
  vec3 sssTerm = vec3(0.0);
  if (sssStr > 0.001) {
    float backTrans = pow(clamp(dot(N, -L_key) * 0.5 + 0.5, 0.0, 1.0), 1.5);
    float thinEdge = 0.38 + 0.62 * (1.0 - dome);
    sssTerm = sssColor * sssStr * (0.45 * diffKey + 0.55 * backTrans) * thinEdge * (0.55 + 0.45 * shadowFactor);
  }

  // バック・リムライト（Fresnel 立体輪郭強調）
  float fresnel = pow(1.0 - clamp(N.z, 0.0, 1.0), 2.35);
  float rimBias = smoothstep(-0.35, 0.85, dot(N.xy, normalize(vec2(-0.32, 0.88))));
  vec3 rimTerm = rimTint * fresnel * rimStr * (0.38 + 0.62 * rimBias) * aoFactor;

  vec3 shadedRgb = diffuseTerm + specTerm + sssTerm + rimTerm + emissive;

  // -------------------------------------------------------------------------
  // 4) 彫刻輪郭インク線（外周・パーツ段差・彫刻溝を温かみのある焦げ墨で引き締め）
  // -------------------------------------------------------------------------
  float minNeighA = bodyA;
  float maxNeighHDiff = 0.0;
  float neighPartDiff = 0.0;

  vec2 eDirs[4];
  eDirs[0] = vec2( 1.25,  0.0);
  eDirs[1] = vec2(-1.25,  0.0);
  eDirs[2] = vec2( 0.0,  1.25);
  eDirs[3] = vec2( 0.0, -1.25);
  for (int i = 0; i < 4; i++) {
    vec2 euv = clamp(vUv + eDirs[i] * uTexelSize, vec2(0.0), vec2(1.0));
    float ea = texture(uAlbedoTex, euv).a;
    minNeighA = min(minNeighA, ea);
    if (ea > 0.25) {
      float eh = texture(uGeomTex, euv).b;
      float ep = texture(uMetaTex, euv).a;
      maxNeighHDiff = max(maxNeighHDiff, abs(eh - myH));
      if (abs(ep - myPart) > 0.035) {
        neighPartDiff = 1.0;
      }
    }
  }

  float outerInk = smoothstep(0.68, 0.08, minNeighA) * smoothstep(0.12, 0.68, bodyA);
  float seamInk = max(smoothstep(0.038, 0.11, maxNeighHDiff), neighPartDiff * 0.65);
  float grazeInk = smoothstep(0.76, 0.96, 1.0 - clamp(N.z, 0.0, 1.0)) * 0.28;
  float grooveInk = detailMask * 0.42;
  float totalInk = clamp(max(max(outerInk * 0.68, seamInk * 0.56), max(grazeInk, grooveInk)), 0.0, 0.72);

  // 炎・熾火は深紅寄りの温かい輪郭色で各炎層の段差を引き締め、金は輝きを保つ
  vec3 inkColor = vec3(0.14, 0.11, 0.10);
  if (matId == 2 || matId == 3) {
    totalInk *= 0.50;
    inkColor = vec3(0.42, 0.13, 0.06);
  } else if (matId == 8) {
    totalInk *= 0.42;
  }

  shadedRgb = mix(shadedRgb, inkColor, totalInk);

  // グロー層が重なっている場合は、本体表面にわずかな暖色照り返しを足し、背後のグローと Porter-Duff 合成
  vec3 glowStraight = (glowS.a > 1e-4) ? clamp(glowS.rgb / glowS.a, 0.0, 1.0) : vec3(0.0);
  if (glowS.a > 0.004) {
    float glowRefl = (matId == 2 || matId == 3) ? 0.05 : 0.16;
    shadedRgb += glowStraight * glowS.a * glowRefl;
  }

  // 色相と彩度を保つソフトハイライト・ロールオフ（炎の白飛び防止）
  float maxC = max(shadedRgb.r, max(shadedRgb.g, shadedRgb.b));
  if (maxC > 0.84) {
    float excess = maxC - 0.84;
    float compressed = 0.84 + 0.16 * (excess / (excess + 0.30));
    float scale = compressed / maxC;
    float desat = smoothstep(1.25, 2.40, maxC) * 0.14;
    shadedRgb = mix(shadedRgb * scale, vec3(compressed), desat);
  }
  shadedRgb = clamp(shadedRgb, 0.0, 1.0);

  // 背後グローと本体のストレートカラー合成（premultipliedAlpha: false 厳守）
  float finalA = bodyA + glowS.a * (1.0 - bodyA);
  vec3 finalRgb = (finalA > 1e-4)
    ? ((shadedRgb * bodyA + glowStraight * glowS.a * (1.0 - bodyA)) / finalA)
    : shadedRgb;

  outColor = vec4(clamp(finalRgb, 0.0, 1.0), clamp(finalA, 0.0, 1.0));
}
`;

  // =========================================================================
  // WebGL2 リソース構築・管理ヘルパ
  // =========================================================================

  function compileShader(gl, type, source, label) {
    const shader = gl.createShader(type);
    if (!shader) throw new Error('シェーダ生成失敗: ' + label);
    gl.shaderSource(shader, source);
    gl.compileShader(shader);
    if (!gl.getShaderParameter(shader, gl.COMPILE_STATUS)) {
      const log = gl.getShaderInfoLog(shader) || 'unknown compile error';
      gl.deleteShader(shader);
      throw new Error('GLSL コンパイルエラー (' + label + '): ' + log);
    }
    return shader;
  }

  function createProgram(gl, vsSrc, fsSrc, label) {
    const vs = compileShader(gl, gl.VERTEX_SHADER, vsSrc, label + ':VS');
    const fs = compileShader(gl, gl.FRAGMENT_SHADER, fsSrc, label + ':FS');
    const prog = gl.createProgram();
    if (!prog) {
      gl.deleteShader(vs);
      gl.deleteShader(fs);
      throw new Error('プログラム生成失敗: ' + label);
    }
    gl.attachShader(prog, vs);
    gl.attachShader(prog, fs);
    gl.linkProgram(prog);
    gl.deleteShader(vs);
    gl.deleteShader(fs);
    if (!gl.getProgramParameter(prog, gl.LINK_STATUS)) {
      const log = gl.getProgramInfoLog(prog) || 'unknown link error';
      gl.deleteProgram(prog);
      throw new Error('GLSL リンクエラー (' + label + '): ' + log);
    }
    return prog;
  }

  function createRGBA8Texture(gl, size, filter) {
    const tex = gl.createTexture();
    gl.bindTexture(gl.TEXTURE_2D, tex);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, filter);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, filter);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
    gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA8, size, size, 0, gl.RGBA, gl.UNSIGNED_BYTE, null);
    gl.bindTexture(gl.TEXTURE_2D, null);
    return tex;
  }

  function destroyFramebuffers(gl) {
    if (!gl) return;
    if (state.fboDraw) { gl.deleteFramebuffer(state.fboDraw); state.fboDraw = null; }
    if (state.fboSnap) { gl.deleteFramebuffer(state.fboSnap); state.fboSnap = null; }
    if (state.fboGlow) { gl.deleteFramebuffer(state.fboGlow); state.fboGlow = null; }
    for (let i = 0; i < 3; i++) {
      if (state.drawTex[i]) { gl.deleteTexture(state.drawTex[i]); state.drawTex[i] = null; }
      if (state.snapTex[i]) { gl.deleteTexture(state.snapTex[i]); state.snapTex[i] = null; }
    }
    if (state.glowTex) { gl.deleteTexture(state.glowTex); state.glowTex = null; }
  }

  function destroyProgramsAndBuffers(gl) {
    if (!gl) return;
    if (state.progPoly) { gl.deleteProgram(state.progPoly); state.progPoly = null; }
    if (state.progLine) { gl.deleteProgram(state.progLine); state.progLine = null; }
    if (state.progGlowPoly) { gl.deleteProgram(state.progGlowPoly); state.progGlowPoly = null; }
    if (state.progGlowLine) { gl.deleteProgram(state.progGlowLine); state.progGlowLine = null; }
    if (state.progLight) { gl.deleteProgram(state.progLight); state.progLight = null; }
    if (state.quadVao) { gl.deleteVertexArray(state.quadVao); state.quadVao = null; }
    if (state.quadVbo) { gl.deleteBuffer(state.quadVbo); state.quadVbo = null; }
    state.loc = {};
  }

  function allocateFramebuffers(gl, size) {
    destroyFramebuffers(gl);
    state.size = size;
    if (state.canvas.width !== size || state.canvas.height !== size) {
      state.canvas.width = size;
      state.canvas.height = size;
    }

    // Albedo は LINEAR、離散 ID を含む Geom / Meta は NEAREST で厳密保持
    const filters = [gl.LINEAR, gl.NEAREST, gl.NEAREST];
    for (let i = 0; i < 3; i++) {
      state.drawTex[i] = createRGBA8Texture(gl, size, filters[i]);
      state.snapTex[i] = createRGBA8Texture(gl, size, filters[i]);
    }
    state.glowTex = createRGBA8Texture(gl, size, gl.LINEAR);

    // 書き込み用 MRT FBO
    state.fboDraw = gl.createFramebuffer();
    gl.bindFramebuffer(gl.FRAMEBUFFER, state.fboDraw);
    gl.framebufferTexture2D(gl.FRAMEBUFFER, gl.COLOR_ATTACHMENT0, gl.TEXTURE_2D, state.drawTex[0], 0);
    gl.framebufferTexture2D(gl.FRAMEBUFFER, gl.COLOR_ATTACHMENT1, gl.TEXTURE_2D, state.drawTex[1], 0);
    gl.framebufferTexture2D(gl.FRAMEBUFFER, gl.COLOR_ATTACHMENT2, gl.TEXTURE_2D, state.drawTex[2], 0);
    gl.drawBuffers([gl.COLOR_ATTACHMENT0, gl.COLOR_ATTACHMENT1, gl.COLOR_ATTACHMENT2]);
    let status = gl.checkFramebufferStatus(gl.FRAMEBUFFER);
    if (status !== gl.FRAMEBUFFER_COMPLETE) {
      throw new Error('G-Buffer draw FBO 不完全: 0x' + status.toString(16));
    }

    // スナップショット初期化用 FBO
    state.fboSnap = gl.createFramebuffer();
    gl.bindFramebuffer(gl.FRAMEBUFFER, state.fboSnap);
    gl.framebufferTexture2D(gl.FRAMEBUFFER, gl.COLOR_ATTACHMENT0, gl.TEXTURE_2D, state.snapTex[0], 0);
    gl.framebufferTexture2D(gl.FRAMEBUFFER, gl.COLOR_ATTACHMENT1, gl.TEXTURE_2D, state.snapTex[1], 0);
    gl.framebufferTexture2D(gl.FRAMEBUFFER, gl.COLOR_ATTACHMENT2, gl.TEXTURE_2D, state.snapTex[2], 0);
    gl.drawBuffers([gl.COLOR_ATTACHMENT0, gl.COLOR_ATTACHMENT1, gl.COLOR_ATTACHMENT2]);
    status = gl.checkFramebufferStatus(gl.FRAMEBUFFER);
    if (status !== gl.FRAMEBUFFER_COMPLETE) {
      throw new Error('G-Buffer snap FBO 不完全: 0x' + status.toString(16));
    }

    // グロー専用 FBO
    state.fboGlow = gl.createFramebuffer();
    gl.bindFramebuffer(gl.FRAMEBUFFER, state.fboGlow);
    gl.framebufferTexture2D(gl.FRAMEBUFFER, gl.COLOR_ATTACHMENT0, gl.TEXTURE_2D, state.glowTex, 0);
    gl.drawBuffers([gl.COLOR_ATTACHMENT0]);
    status = gl.checkFramebufferStatus(gl.FRAMEBUFFER);
    if (status !== gl.FRAMEBUFFER_COMPLETE) {
      throw new Error('Glow FBO 不完全: 0x' + status.toString(16));
    }

    gl.bindFramebuffer(gl.FRAMEBUFFER, null);
  }

  function cacheUniformLocations(gl) {
    function mapLocs(prog, names) {
      const m = {};
      for (let i = 0; i < names.length; i++) {
        m[names[i]] = gl.getUniformLocation(prog, names[i]);
      }
      return m;
    }

    state.loc = {
      poly: mapLocs(state.progPoly, [
        'uRect', 'uSceneSize', 'uPrevAlbedo', 'uPrevGeom', 'uPrevMeta',
        'uPoints', 'uPointCount', 'uCanvasSize',
        'uFill1', 'uFill2', 'uGradAxis', 'uGradLen',
        'uStrokeColor', 'uHasStroke', 'uStrokeWidth',
        'uOpacity', 'uZ', 'uInflate', 'uMaxRadius',
        'uMatEncoded', 'uAngleEncoded', 'uPartId', 'uInkRole',
      ]),
      line: mapLocs(state.progLine, [
        'uRect', 'uSceneSize', 'uPrevAlbedo', 'uPrevGeom', 'uPrevMeta',
        'uPoints', 'uPointCount', 'uCanvasSize',
        'uTaper', 'uStrokeWidth', 'uStrokeColor',
        'uOpacity', 'uZ', 'uCarve', 'uMatEncoded', 'uPartId', 'uInkRole',
      ]),
      glowPoly: mapLocs(state.progGlowPoly, [
        'uRect', 'uSceneSize', 'uPoints', 'uPointCount',
        'uColor1', 'uColor2', 'uOpacity', 'uSpread',
      ]),
      glowLine: mapLocs(state.progGlowLine, [
        'uRect', 'uSceneSize', 'uPoints', 'uPointCount',
        'uTaper', 'uStrokeWidth', 'uColor', 'uOpacity', 'uSpread',
      ]),
      light: mapLocs(state.progLight, [
        'uRect', 'uSceneSize', 'uAlbedoTex', 'uGeomTex', 'uMetaTex', 'uGlowTex',
        'uTexelSize', 'uInkOnlyMode',
      ]),
    };
  }

  function buildPipeline(gl, size) {
    destroyProgramsAndBuffers(gl);

    state.progPoly = createProgram(gl, VS_QUAD, FS_POLY, 'Pass1-Poly');
    state.progLine = createProgram(gl, VS_QUAD, FS_LINE, 'Pass1-Line');
    state.progGlowPoly = createProgram(gl, VS_QUAD, FS_GLOW_POLY, 'Pass1-GlowPoly');
    state.progGlowLine = createProgram(gl, VS_QUAD, FS_GLOW_LINE, 'Pass1-GlowLine');
    state.progLight = createProgram(gl, VS_QUAD, FS_LIGHT, 'Pass2-Light');

    // 共通単位クワッド (0,0)-(1,1) の TRIANGLE_STRIP
    state.quadVao = gl.createVertexArray();
    state.quadVbo = gl.createBuffer();
    gl.bindVertexArray(state.quadVao);
    gl.bindBuffer(gl.ARRAY_BUFFER, state.quadVbo);
    gl.bufferData(
      gl.ARRAY_BUFFER,
      new Float32Array([0, 0, 1, 0, 0, 1, 1, 1]),
      gl.STATIC_DRAW
    );
    gl.enableVertexAttribArray(0);
    gl.vertexAttribPointer(0, 2, gl.FLOAT, false, 0, 0);
    gl.bindVertexArray(null);
    gl.bindBuffer(gl.ARRAY_BUFFER, null);

    cacheUniformLocations(gl);
    allocateFramebuffers(gl, size);

    // 固定のステート初期化
    gl.disable(gl.DEPTH_TEST);
    gl.disable(gl.CULL_FACE);
    gl.disable(gl.SCISSOR_TEST);
  }

  // =========================================================================
  // 公開 API: init(options)
  // =========================================================================

  function init(options) {
    const opts = options || {};
    const t0 = nowMs();
    const force = opts.force === true;
    const reqSize = Math.max(32, Math.min(2048, Math.round(opts.size || state.size || 512)));

    if (typeof document === 'undefined' || typeof document.createElement !== 'function') {
      return {
        ok: false,
        initMs: nowMs() - t0,
        backend: 'none',
        error: 'DOM 環境が存在しないため WebGL2 コンテキストを初期化できません',
      };
    }

    // 初期化済みかつ force 指定なしなら即座に再利用
    if (!force && state.initialized && state.gl && !state.gl.isContextLost()) {
      if (state.size !== reqSize) {
        allocateFramebuffers(state.gl, reqSize);
      }
      return {
        ok: true,
        initMs: 0,
        backend: state.backend,
      };
    }

    try {
      // 共有オフスクリーン Canvas と WebGL2 コンテキストは生涯 1 個だけ作成して使い回す
      if (!state.canvas) {
        state.canvas = document.createElement('canvas');
        state.canvas.width = reqSize;
        state.canvas.height = reqSize;
        state.canvas.addEventListener(
          'webglcontextlost',
          function (ev) {
            if (ev && typeof ev.preventDefault === 'function') ev.preventDefault();
            state.initialized = false;
          },
          false
        );
      }

      if (!state.gl || state.gl.isContextLost()) {
        const gl = state.canvas.getContext('webgl2', {
          alpha: true,
          premultipliedAlpha: false,
          antialias: false,
          depth: false,
          stencil: false,
          preserveDrawingBuffer: true,
        });
        if (!gl) {
          return {
            ok: false,
            initMs: nowMs() - t0,
            backend: 'none',
            error: 'WebGL2 コンテキストの取得に失敗しました',
          };
        }
        state.gl = gl;
        let rendererName = 'webgl2';
        try {
          const dbg = gl.getExtension('WEBGL_debug_renderer_info');
          if (dbg) {
            const unmasked = gl.getParameter(dbg.UNMASKED_RENDERER_WEBGL);
            if (unmasked) rendererName = 'webgl2 (' + String(unmasked) + ')';
          }
        } catch (_) {
          // 拡張非対応環境では標準名のまま続行
        }
        state.backend = rendererName;
      }

      buildPipeline(state.gl, reqSize);
      state.initialized = true;
      return {
        ok: true,
        initMs: nowMs() - t0,
        backend: state.backend,
      };
    } catch (err) {
      state.initialized = false;
      return {
        ok: false,
        initMs: nowMs() - t0,
        backend: state.backend || 'none',
        error: err && err.message ? err.message : String(err),
      };
    }
  }

  // =========================================================================
  // 描画補助（BBox 同期コピー & グラデーション軸算出）
  // =========================================================================

  // 書き込み済み FBO の BBox 領域のみを読み取り用 snapTex[0..2] へ GPU 内部コピー
  function syncBBoxToSnap(gl, bbox, sceneW, sceneH, size) {
    const x0 = Math.max(0, Math.floor((bbox[0] / sceneW) * size) - 2);
    const x1 = Math.min(size, Math.ceil((bbox[2] / sceneW) * size) + 2);
    // 論理 y=0 が WebGL y=size（上端）、論理 y=sceneH が WebGL y=0（下端）
    const yBot = Math.max(0, Math.floor((1 - bbox[3] / sceneH) * size) - 2);
    const yTop = Math.min(size, Math.ceil((1 - bbox[1] / sceneH) * size) + 2);
    const bw = x1 - x0;
    const bh = yTop - yBot;
    if (bw <= 0 || bh <= 0) return;

    gl.bindFramebuffer(gl.READ_FRAMEBUFFER, state.fboDraw);
    for (let i = 0; i < 3; i++) {
      gl.readBuffer(gl.COLOR_ATTACHMENT0 + i);
      gl.bindTexture(gl.TEXTURE_2D, state.snapTex[i]);
      gl.copyTexSubImage2D(gl.TEXTURE_2D, 0, x0, yBot, x0, yBot, bw, bh);
    }
    gl.bindTexture(gl.TEXTURE_2D, null);
    gl.readBuffer(gl.COLOR_ATTACHMENT0);
  }

  // ポリゴンのグラデーション軸（spine があれば優先、なければ textureAngle / 縦方向）を算出
  function computeGradAxis(shape, bbox) {
    if (Array.isArray(shape.spine) && shape.spine.length >= 2) {
      const a = shape.spine[0];
      const b = shape.spine[shape.spine.length - 1];
      if (a && b && Number.isFinite(a[0]) && Number.isFinite(b[0])) {
        const dx = b[0] - a[0];
        const dy = b[1] - a[1];
        const len = Math.hypot(dx, dy);
        if (len > 1.0) {
          return { ox: a[0], oy: a[1], dx: dx / len, dy: dy / len, len: len };
        }
      }
    }
    // 既定: 左上から右下へ少し傾けた自然な立体グラデーション軸
    const angle = Number.isFinite(shape.textureAngle) ? shape.textureAngle + Math.PI * 0.5 : Math.PI * 0.42;
    const dirX = Math.cos(angle);
    const dirY = Math.sin(angle);
    const cx = (bbox[0] + bbox[2]) * 0.5;
    const cy = (bbox[1] + bbox[3]) * 0.5;
    const halfSpan = Math.max(
      4.0,
      Math.abs(dirX) * (bbox[2] - bbox[0]) * 0.5 + Math.abs(dirY) * (bbox[3] - bbox[1]) * 0.5
    );
    return {
      ox: cx - dirX * halfSpan,
      oy: cy - dirY * halfSpan,
      dx: dirX,
      dy: dirY,
      len: halfSpan * 2.0,
    };
  }

  function bindSnapTextures(gl) {
    gl.activeTexture(gl.TEXTURE0);
    gl.bindTexture(gl.TEXTURE_2D, state.snapTex[0]);
    gl.activeTexture(gl.TEXTURE1);
    gl.bindTexture(gl.TEXTURE_2D, state.snapTex[1]);
    gl.activeTexture(gl.TEXTURE2);
    gl.bindTexture(gl.TEXTURE_2D, state.snapTex[2]);
  }

  // =========================================================================
  // 公開 API: renderScene(sceneDoc, options)
  // =========================================================================

  function renderScene(sceneDoc, options) {
    const opts = options || {};
    const size = Math.max(32, Math.min(2048, Math.round(opts.size || 512)));
    const exportDataUrl = opts.exportDataUrl !== false;

    if (!state.initialized || !state.gl || state.gl.isContextLost()) {
      const initRes = init({ size: size });
      if (!initRes.ok) {
        throw new Error(initRes.error || 'WebGL2 初期化失敗');
      }
    } else if (state.size !== size) {
      allocateFramebuffers(state.gl, size);
    }

    const t0 = nowMs();
    const gl = state.gl;
    const sceneW = (sceneDoc && Number.isFinite(sceneDoc.width) && sceneDoc.width > 0) ? sceneDoc.width : 200;
    const sceneH = (sceneDoc && Number.isFinite(sceneDoc.height) && sceneDoc.height > 0) ? sceneDoc.height : 200;
    const shapes = (sceneDoc && Array.isArray(sceneDoc.shapes)) ? sceneDoc.shapes : [];

    gl.viewport(0, 0, size, size);
    gl.clearColor(0, 0, 0, 0);

    // 1) 全 FBO（描画用 G-Buffer / スナップショット / グロー）を完全透過ゼロクリア
    gl.disable(gl.BLEND);
    gl.bindFramebuffer(gl.FRAMEBUFFER, state.fboDraw);
    gl.drawBuffers([gl.COLOR_ATTACHMENT0, gl.COLOR_ATTACHMENT1, gl.COLOR_ATTACHMENT2]);
    gl.clear(gl.COLOR_BUFFER_BIT);

    gl.bindFramebuffer(gl.FRAMEBUFFER, state.fboSnap);
    gl.drawBuffers([gl.COLOR_ATTACHMENT0, gl.COLOR_ATTACHMENT1, gl.COLOR_ATTACHMENT2]);
    gl.clear(gl.COLOR_BUFFER_BIT);

    gl.bindFramebuffer(gl.FRAMEBUFFER, state.fboGlow);
    gl.drawBuffers([gl.COLOR_ATTACHMENT0]);
    gl.clear(gl.COLOR_BUFFER_BIT);

    // シェイプを通常（G-Buffer）とグロー（別レイヤー）に分離（z 昇順を維持）
    const bodyShapes = [];
    const glowShapes = [];
    for (let i = 0; i < shapes.length; i++) {
      const sh = shapes[i];
      if (!sh) continue;
      if (sh.inkRole === 'glow') {
        glowShapes.push(sh);
      } else {
        bodyShapes.push(sh);
      }
    }

    gl.bindVertexArray(state.quadVao);

    // 2) Pass 1-Glow: グローシェイプを柔らかい発光オーラとして fboGlow へ描画
    if (glowShapes.length > 0) {
      gl.bindFramebuffer(gl.FRAMEBUFFER, state.fboGlow);
      gl.drawBuffers([gl.COLOR_ATTACHMENT0]);
      gl.enable(gl.BLEND);
      // 暖色発光オーラの自然な加算的スクリーン合成
      gl.blendFuncSeparate(gl.SRC_ALPHA, gl.ONE, gl.ONE, gl.ONE_MINUS_SRC_ALPHA);

      for (let i = 0; i < glowShapes.length; i++) {
        const sh = glowShapes[i];
        const opacity = Number.isFinite(sh.opacity) ? Math.max(0, Math.min(1, sh.opacity)) : 0.7;
        if (opacity <= 0.002) continue;

        if (sh.kind === 'polygon') {
          const pts = sanitizePolygonPoints(sh.points);
          if (pts.length < 3) continue;
          const spread = Math.max(12, Number.isFinite(sh.maxRadius) ? sh.maxRadius * 1.15 : 18);
          const bbox = computeBBox(pts, spread * 1.65, sceneW, sceneH);
          const buf = state.polyPointsBuf;
          for (let k = 0; k < pts.length; k++) {
            buf[k * 2] = pts[k][0];
            buf[k * 2 + 1] = pts[k][1];
          }
          const col1 = parseHexColor(sh.fill, [1.0, 0.82, 0.35]);
          const col2 = parseHexColor(sh.fill2 || sh.fill, col1);
          const L = state.loc.glowPoly;

          gl.useProgram(state.progGlowPoly);
          gl.uniform4f(L.uRect, bbox[0], bbox[1], bbox[2], bbox[3]);
          gl.uniform2f(L.uSceneSize, sceneW, sceneH);
          gl.uniform2fv(L.uPoints, buf.subarray(0, pts.length * 2));
          gl.uniform1i(L.uPointCount, pts.length);
          gl.uniform3f(L.uColor1, col1[0], col1[1], col1[2]);
          gl.uniform3f(L.uColor2, col2[0], col2[1], col2[2]);
          gl.uniform1f(L.uOpacity, opacity);
          gl.uniform1f(L.uSpread, spread);
          gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4);
        } else if (sh.kind === 'polyline') {
          const pts = sanitizePolylinePoints(sh.points);
          if (pts.length < 2) continue;
          const sw = Number.isFinite(sh.strokeWidth) ? Math.max(0.5, sh.strokeWidth) : 4;
          const taper = Array.isArray(sh.taper) && sh.taper.length >= 2 ? sh.taper : [1, 1];
          const maxR = sw * 0.5 * Math.max(taper[0], taper[1], 1);
          const spread = Math.max(10, maxR * 2.2);
          const bbox = computeBBox(pts, maxR + spread * 1.65, sceneW, sceneH);
          const buf = state.linePointsBuf;
          for (let k = 0; k < pts.length; k++) {
            buf[k * 3] = pts[k][0];
            buf[k * 3 + 1] = pts[k][1];
            buf[k * 3 + 2] = pts[k][2];
          }
          const col = parseHexColor(sh.stroke || sh.fill, [1.0, 0.80, 0.35]);
          const L = state.loc.glowLine;

          gl.useProgram(state.progGlowLine);
          gl.uniform4f(L.uRect, bbox[0], bbox[1], bbox[2], bbox[3]);
          gl.uniform2f(L.uSceneSize, sceneW, sceneH);
          gl.uniform3fv(L.uPoints, buf.subarray(0, pts.length * 3));
          gl.uniform1i(L.uPointCount, pts.length);
          gl.uniform2f(L.uTaper, taper[0], taper[1]);
          gl.uniform1f(L.uStrokeWidth, sw);
          gl.uniform3f(L.uColor, col[0], col[1], col[2]);
          gl.uniform1f(L.uOpacity, opacity);
          gl.uniform1f(L.uSpread, spread);
          gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4);
        }
      }
    }

    // 3) Pass 1-Body: クレイ本体シェイプを前処理し、後続和集合 BBox と交差する領域のみスナップ同期する
    gl.disable(gl.BLEND);
    gl.bindFramebuffer(gl.FRAMEBUFFER, state.fboDraw);
    gl.drawBuffers([gl.COLOR_ATTACHMENT0, gl.COLOR_ATTACHMENT1, gl.COLOR_ATTACHMENT2]);

    const prepared = [];
    for (let i = 0; i < bodyShapes.length; i++) {
      const sh = bodyShapes[i];
      const opacity = Number.isFinite(sh.opacity) ? Math.max(0, Math.min(1, sh.opacity)) : 1.0;
      if (opacity <= 0.002) continue;
      if (sh.kind === 'polygon') {
        const pts = sanitizePolygonPoints(sh.points);
        if (pts.length < 3) continue;
        const sw = Number.isFinite(sh.strokeWidth) ? Math.max(0, sh.strokeWidth) : 0;
        const margin = Math.max(4.5, sw + 3.0);
        const bbox = computeBBox(pts, margin, sceneW, sceneH);
        if (bbox[2] - bbox[0] <= 0.05 || bbox[3] - bbox[1] <= 0.05) continue;
        prepared.push({ sh: sh, idx: i, opacity: opacity, pts: pts, sw: sw, bbox: bbox });
      } else if (sh.kind === 'polyline') {
        const pts = sanitizePolylinePoints(sh.points);
        if (pts.length < 2) continue;
        const sw = Number.isFinite(sh.strokeWidth) ? Math.max(0.5, sh.strokeWidth) : 3.0;
        const taper = Array.isArray(sh.taper) && sh.taper.length >= 2
          ? [Math.max(0.05, sh.taper[0]), Math.max(0.05, sh.taper[1])]
          : [1.0, 1.0];
        const maxR = sw * 0.5 * Math.max(taper[0], taper[1], 1.0);
        const margin = Math.max(4.5, maxR + 3.5);
        const bbox = computeBBox(pts, margin, sceneW, sceneH);
        if (bbox[2] - bbox[0] <= 0.05 || bbox[3] - bbox[1] <= 0.05) continue;
        prepared.push({ sh: sh, idx: i, opacity: opacity, pts: pts, sw: sw, taper: taper, bbox: bbox });
      }
    }

    // 末尾から後続シェイプ全体の和集合 BBox を事前計算
    const futureUnion = new Array(prepared.length);
    for (let p = prepared.length - 1; p >= 0; p--) {
      if (p === prepared.length - 1) {
        futureUnion[p] = null;
      } else {
        const nb = prepared[p + 1].bbox;
        const fu = futureUnion[p + 1];
        futureUnion[p] = fu
          ? [Math.min(nb[0], fu[0]), Math.min(nb[1], fu[1]), Math.max(nb[2], fu[2]), Math.max(nb[3], fu[3])]
          : nb;
      }
    }

    for (let p = 0; p < prepared.length; p++) {
      const item = prepared[p];
      const sh = item.sh;
      const i = item.idx;
      const opacity = item.opacity;
      const pts = item.pts;
      const bbox = item.bbox;

      const zVal = Number.isFinite(sh.z) ? Math.max(0, Math.min(1, sh.z)) : (i / Math.max(1, bodyShapes.length));
      const matEncoded = encodeMaterial(sh.material);
      // 黄金比ハッシュで隣接シェイプ間の PartID 差を確実に確保
      const partId = (((i + 1) * 0.61803398875) % 1) * 0.90 + 0.05;
      const roleVal = Object.prototype.hasOwnProperty.call(INK_ROLE_IDS, sh.inkRole)
        ? INK_ROLE_IDS[sh.inkRole]
        : 0;

      if (sh.kind === 'polygon') {
        const sw = item.sw;
        const hasStroke = typeof sh.stroke === 'string' && sh.stroke.trim().length > 0 && sw > 0.05 ? 1.0 : 0.0;

        const buf = state.polyPointsBuf;
        for (let k = 0; k < pts.length; k++) {
          buf[k * 2] = pts[k][0];
          buf[k * 2 + 1] = pts[k][1];
        }

        const fill1 = parseHexColor(sh.fill, [0.76, 0.70, 0.64]);
        const fill2 = parseHexColor(sh.fill2 || sh.fill, fill1);
        const strokeCol = parseHexColor(sh.stroke, [0.18, 0.14, 0.12]);
        const grad = computeGradAxis(sh, bbox);
        const inflate = Number.isFinite(sh.inflate) ? Math.max(0.05, Math.min(1.5, sh.inflate)) : 0.65;
        const maxR = Number.isFinite(sh.maxRadius) ? Math.max(2.0, Math.min(48.0, sh.maxRadius)) : 14.0;
        const angleEncoded = encodeAngle(sh.textureAngle);

        const L = state.loc.poly;
        gl.useProgram(state.progPoly);
        bindSnapTextures(gl);
        gl.uniform1i(L.uPrevAlbedo, 0);
        gl.uniform1i(L.uPrevGeom, 1);
        gl.uniform1i(L.uPrevMeta, 2);

        gl.uniform4f(L.uRect, bbox[0], bbox[1], bbox[2], bbox[3]);
        gl.uniform2f(L.uSceneSize, sceneW, sceneH);
        gl.uniform2fv(L.uPoints, buf.subarray(0, pts.length * 2));
        gl.uniform1i(L.uPointCount, pts.length);
        gl.uniform1f(L.uCanvasSize, size);

        gl.uniform3f(L.uFill1, fill1[0], fill1[1], fill1[2]);
        gl.uniform3f(L.uFill2, fill2[0], fill2[1], fill2[2]);
        gl.uniform4f(L.uGradAxis, grad.ox, grad.oy, grad.dx, grad.dy);
        gl.uniform1f(L.uGradLen, grad.len);

        gl.uniform3f(L.uStrokeColor, strokeCol[0], strokeCol[1], strokeCol[2]);
        gl.uniform1f(L.uHasStroke, hasStroke);
        gl.uniform1f(L.uStrokeWidth, sw);

        gl.uniform1f(L.uOpacity, opacity);
        gl.uniform1f(L.uZ, zVal);
        gl.uniform1f(L.uInflate, inflate);
        gl.uniform1f(L.uMaxRadius, maxR);
        gl.uniform1f(L.uMatEncoded, matEncoded);
        gl.uniform1f(L.uAngleEncoded, angleEncoded);
        gl.uniform1f(L.uPartId, partId);
        gl.uniform1f(L.uInkRole, roleVal);

        gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4);
      } else if (sh.kind === 'polyline') {
        const sw = item.sw;
        const taper = item.taper;

        const buf = state.linePointsBuf;
        for (let k = 0; k < pts.length; k++) {
          buf[k * 3] = pts[k][0];
          buf[k * 3 + 1] = pts[k][1];
          buf[k * 3 + 2] = pts[k][2];
        }

        const strokeCol = parseHexColor(sh.stroke || sh.fill, [0.22, 0.17, 0.14]);
        const carve = Number.isFinite(sh.carve) ? Math.max(-1.0, Math.min(1.0, sh.carve)) : 0.3;

        const L = state.loc.line;
        gl.useProgram(state.progLine);
        bindSnapTextures(gl);
        gl.uniform1i(L.uPrevAlbedo, 0);
        gl.uniform1i(L.uPrevGeom, 1);
        gl.uniform1i(L.uPrevMeta, 2);

        gl.uniform4f(L.uRect, bbox[0], bbox[1], bbox[2], bbox[3]);
        gl.uniform2f(L.uSceneSize, sceneW, sceneH);
        gl.uniform3fv(L.uPoints, buf.subarray(0, pts.length * 3));
        gl.uniform1i(L.uPointCount, pts.length);
        gl.uniform1f(L.uCanvasSize, size);

        gl.uniform2f(L.uTaper, taper[0], taper[1]);
        gl.uniform1f(L.uStrokeWidth, sw);
        gl.uniform3f(L.uStrokeColor, strokeCol[0], strokeCol[1], strokeCol[2]);
        gl.uniform1f(L.uOpacity, opacity);
        gl.uniform1f(L.uZ, zVal);
        gl.uniform1f(L.uCarve, carve);
        gl.uniform1f(L.uMatEncoded, matEncoded);
        gl.uniform1f(L.uPartId, partId);
        gl.uniform1f(L.uInkRole, roleVal);

        gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4);
      }

      // 後続シェイプの和集合 BBox と交差する領域のみ snapTex へ同期コピー
      const fu = futureUnion[p];
      if (fu) {
        const ix0 = Math.max(bbox[0], fu[0]);
        const iy0 = Math.max(bbox[1], fu[1]);
        const ix1 = Math.min(bbox[2], fu[2]);
        const iy1 = Math.min(bbox[3], fu[3]);
        if (ix1 > ix0 && iy1 > iy0) {
          syncBBoxToSnap(gl, [ix0, iy0, ix1, iy1], sceneW, sceneH, size);
        }
      }
    }

    // 4) Pass 2-Color: 彩色クレイライティング + SSAO + 材質質感 -> デフォルト画面バッファ
    gl.bindFramebuffer(gl.FRAMEBUFFER, null);
    gl.viewport(0, 0, size, size);
    gl.disable(gl.BLEND);
    gl.clearColor(0, 0, 0, 0);
    gl.clear(gl.COLOR_BUFFER_BIT);

    const LL = state.loc.light;
    gl.useProgram(state.progLight);
    gl.activeTexture(gl.TEXTURE0);
    gl.bindTexture(gl.TEXTURE_2D, state.drawTex[0]);
    gl.activeTexture(gl.TEXTURE1);
    gl.bindTexture(gl.TEXTURE_2D, state.drawTex[1]);
    gl.activeTexture(gl.TEXTURE2);
    gl.bindTexture(gl.TEXTURE_2D, state.drawTex[2]);
    gl.activeTexture(gl.TEXTURE3);
    gl.bindTexture(gl.TEXTURE_2D, state.glowTex);

    gl.uniform1i(LL.uAlbedoTex, 0);
    gl.uniform1i(LL.uGeomTex, 1);
    gl.uniform1i(LL.uMetaTex, 2);
    gl.uniform1i(LL.uGlowTex, 3);
    gl.uniform4f(LL.uRect, 0, 0, sceneW, sceneH);
    gl.uniform2f(LL.uSceneSize, sceneW, sceneH);
    gl.uniform2f(LL.uTexelSize, 1.0 / size, 1.0 / size);
    gl.uniform1i(LL.uInkOnlyMode, 0);
    gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4);

    // 毎回新規の独立した 2D Canvas へカラー結果を転写
    const colorCanvas = document.createElement('canvas');
    colorCanvas.width = size;
    colorCanvas.height = size;
    const colorCtx = colorCanvas.getContext('2d');
    colorCtx.clearRect(0, 0, size, size);
    colorCtx.drawImage(state.canvas, 0, 0, size, size);

    // 5) Pass 2-Ink: 同一 G-Buffer から墨骨格レイヤーを高速抽出（グロー除外）
    gl.clear(gl.COLOR_BUFFER_BIT);
    gl.uniform1i(LL.uInkOnlyMode, 1);
    gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4);

    const inkCanvas = document.createElement('canvas');
    inkCanvas.width = size;
    inkCanvas.height = size;
    const inkCtx = inkCanvas.getContext('2d');
    inkCtx.clearRect(0, 0, size, size);
    inkCtx.drawImage(state.canvas, 0, 0, size, size);

    gl.bindVertexArray(null);

    const renderMs = nowMs() - t0;

    // 6) DataURL 出力（exportDataUrl !== false 時のみ）
    const colorDataUrl = exportDataUrl ? colorCanvas.toDataURL('image/png') : '';
    const inkDataUrl = exportDataUrl ? inkCanvas.toDataURL('image/png') : '';
    const totalMs = nowMs() - t0;

    return {
      renderMs: renderMs,
      totalMs: totalMs,
      size: size,
      colorCanvas: colorCanvas,
      inkCanvas: inkCanvas,
      colorDataUrl: colorDataUrl,
      inkDataUrl: inkDataUrl,
      inkBBox: sceneDoc ? sceneDoc.inkBBox : null,
    };
  }

  // デバッグ・テスト用（シェーダソース検証フック）
  function _getShadersForValidation() {
    return {
      VS_QUAD: VS_QUAD,
      FS_POLY: FS_POLY,
      FS_LINE: FS_LINE,
      FS_GLOW_POLY: FS_GLOW_POLY,
      FS_GLOW_LINE: FS_GLOW_LINE,
      FS_LIGHT: FS_LIGHT,
    };
  }

  const api = {
    id: 'clay_25d',
    name: 'clay25d',
    label: '2.5D クレイ (WebGL2)',
    init: init,
    renderScene: renderScene,
    _getShadersForValidation: _getShadersForValidation,
  };

  if (typeof module !== 'undefined' && module.exports) {
    module.exports = api;
  }
  if (global) {
    global.App17ClayEngine = api;
    global.App17ClayWebGLEngine = api;
    global.App17StyleEngines = global.App17StyleEngines || {};
    global.App17StyleEngines.clay_25d = api;
  }
})(typeof window !== 'undefined' ? window : (typeof globalThis !== 'undefined' ? globalThis : this));
