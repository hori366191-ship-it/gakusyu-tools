// 縦90°くさび型カットアウェイの断面キャップ（three.js）。
// データと純粋関数は interior-data.mjs に分離している。
//
// 座標系の約束:
// - CircleGeometry の半円はローカル XY 平面にあり、X が半径方向・Y が縦方向になる。
// - three で (r, y, 0) を rotation.y = α だけ回すと (r cosα, y, -r sinα) になり、
//   その水平方位角 atan2(z, x) は -α になる。
// - したがって、方位角 β の半円を置くには rotation.y = -β とする。
//   2枚の半円は β = yaw ± halfAngle の位置に置き、切り口の両側の面を塞ぐ。
// - 立体3D中心核は同じ group 内に置き、くさび角の内側だけを描く。

import * as THREE from 'three';
// 内部層データは呼び出し側から渡されるが、モジュールの対応関係を明示するため参照する。
import { INTERIOR_MATERIALS, interiorFor } from './interior-data.mjs?v=20261206-interplanetary';

const MAX_LAYERS = 6;
const CAP_RADIUS = 0.9985;

const materialIndex = layer => {
  const i = INTERIOR_MATERIALS.indexOf(layer?.material);
  return i >= 0 ? i : 0;
};

const capVertex = /* glsl */`
varying vec3 vLocal;
varying vec3 vViewNormal;
varying vec3 vViewDir;
void main() {
  vLocal = position;
  vec4 mv = modelViewMatrix * vec4(position, 1.);
  vViewDir = normalize(-mv.xyz);
  vViewNormal = normalize(normalMatrix * normal);
  gl_Position = projectionMatrix * mv;
}`;

const capFragment = /* glsl */`
varying vec3 vLocal;
varying vec3 vViewNormal;
varying vec3 vViewDir;
// 球殻の輪郭よりわずかに内側に収め、断面が外へ突き出ないようにする。
const float CAP_RADIUS = 0.9985;
uniform float opacity;
uniform int layerCount;
uniform float outer[6];
uniform vec3 baseColor[6];
uniform vec3 accentColor[6];
uniform float glowAmount[6];
uniform int materialKind[6];
uniform int highlightLayer;
uniform int detailLevel;
uniform float clock;
uniform float faceShade;

float hash3(vec3 p) {
  p = fract(p * .3183099 + vec3(.11,.29,.47));
  p *= 17.;
  return fract(p.x * p.y * p.z * (p.x + p.y + p.z));
}
float noise3(vec3 p) {
  vec3 g = floor(p), f = fract(p);
  f = f*f*(3.-2.*f);
  return mix(mix(mix(hash3(g),hash3(g+vec3(1,0,0)),f.x),mix(hash3(g+vec3(0,1,0)),hash3(g+vec3(1,1,0)),f.x),f.y),
             mix(mix(hash3(g+vec3(0,0,1)),hash3(g+vec3(1,0,1)),f.x),mix(hash3(g+vec3(0,1,1)),hash3(g+vec3(1,1,1)),f.x),f.y),f.z);
}
// detailLevel に応じてオクターブを段階的に足す（動的ループを避ける）。
float detailNoise(vec3 p) {
  float n = noise3(p);
  if (detailLevel > 0) n = n * .68 + noise3(p * 2.13 + 7.1) * .32;
  if (detailLevel > 1) n = n * .76 + noise3(p * 4.31 + 3.7) * .24;
  return n;
}

void main() {
  // 半径を 0..1 に正規化してから層判定する。
  float r = length(vLocal.xy) / CAP_RADIUS;
  if (r > 1.) discard;

  // 立体3D中心核が顔を出す中心部はくり抜く（球との接合部をわずかに重ねる）。
  float coreOuter = outer[0];
  if (r < coreOuter - 0.002) discard;

  // 層の色・境界・物質は動的インデックスを避け、固定ループの変数へ積み上げる。
  vec3 base = baseColor[0];
  vec3 accent = accentColor[0];
  float emissive = glowAmount[0];
  int mat = 0;
  int idx = 0;
  float innerR = 0.;
  float outerEdge = outer[0];
  for (int i = 0; i < 6; i++) {
    if (float(i) < float(layerCount)) {
      if (r <= outer[i]) {
        base = baseColor[i];
        accent = accentColor[i];
        emissive = glowAmount[i];
        mat = materialKind[i];
        idx = i;
        outerEdge = outer[i];
        break;
      }
      innerR = outer[i];
    }
  }

  // 境界のアンチエイリアス。幅は画面のピクセルから求める。
  float aa = clamp(fwidth(r) * 1.35, .0015, .02);
  float edge = smoothstep(outerEdge - aa, outerEdge, r) * (1. - smoothstep(outerEdge, outerEdge + aa, r));

  vec2 p = vLocal.xy / CAP_RADIUS;
  float ang = atan(p.y, p.x);
  float rho = clamp(r, 0., 1.);
  float span = max(outerEdge - innerR, .0001);
  float depth = clamp((r - innerR) / span, 0., 1.);

  vec3 color = base;
  float specMask = 0.;
  float specSharp = 24.;
  float tex = .5;

  if (mat == 4) {
    // プラズマ: 放射層は繊細な放射光、対流層は粒状の対流セル。
    float pulse = .9 + .1 * sin(clock * 1.3 + rho * 4.);
    if (idx == 1) {
      // 中心からの放射光。cos を偶数倍にして極（ang=±π/2）で滑らかにつなぎ、
      // 極付近では放射筋を減衰させて段差を出さない。
      float pole = 1. - smoothstep(.6, 1., abs(p.y));
      float ray = .5 + .5 * cos(ang * 12. + rho * 1.5 - clock * .4);
      float soft = detailNoise(vec3(p * 2.4, clock * .12 + float(idx)));
      float m = mix(soft, ray, .45 * pole);
      tex = m;
      color = mix(base, accent, clamp(.22 + .48 * m, 0., 1.));
      color += accent * .09 * m * pulse;
    } else if (idx == 2) {
      // 沸き立つ炎のセル。暗い紅橙の縁取りと明るい橙黄のセルでコントラストを出す。
      float cell = detailNoise(vec3(p * 4.2, clock * .28 + float(idx)));
      float c2 = noise3(vec3(p * 9., clock * .3 + 1.7));
      float rim = smoothstep(.44, .56, cell) * (1. - smoothstep(.60, .78, cell));
      vec3 cellHot = mix(accent, vec3(1., .86, .45), .45);
      tex = cell;
      color = mix(base * .72, accent, clamp(cell, 0., 1.));
      color = mix(color, cellHot, smoothstep(.55, .84, cell) * .85);
      color = mix(color, base * .64, rim * .38);
      color += accent * .08 * c2 * pulse;
    } else {
      // 中心核・光球: 白熱の放射グラデーション。
      float flare = .5 + .5 * sin(ang * 6. + rho * 5. - clock * .6);
      float cells = detailNoise(vec3(p * 3.6, clock * .22 + float(idx) * 1.7));
      float m = flare * .5 + cells * .6;
      vec3 hot = mix(accent, vec3(1., .95, .78), .35);
      tex = m;
      color = mix(base, hot, clamp(.22 + .5 * m, 0., 1.));
      color += accent * .07 * m * pulse;
    }
    color = clamp(color, 0., 1.);
    specMask = .12;
  } else if (mat == 2) {
    // 溶融金属: 暗い谷と鮮やかな灼熱脈で渦をはっきり見せる。
    vec2 warp = vec2(
      noise3(vec3(p * 1.7, clock * .15)),
      noise3(vec3(p * 1.7 + 7.3, clock * .15 + 3.1))
    );
    float n = detailNoise(vec3(p * 3.2 + warp * .9, clock * .22 + float(idx)));
    float vein = smoothstep(.48, .78, n);
    vec3 hot = mix(accent, vec3(1., .95, .75), .45);
    tex = n;
    color = mix(base * .68, hot, vein);
    color = mix(color, accent, (1. - vein) * .10);
    color *= .92 + .14 * n;
    color += hot * vein * .08 * (0.4 + emissive);
    specMask = .8;
    specSharp = 46.;
  } else if (mat == 3) {
    // マントル: 放射状に湧き上がるプルーム。暗い岩盤の中を灼熱脈がうねる。
    float wob = noise3(vec3(ang * 1.8, rho * 2.2, float(idx) + clock * .05));
    float plume = detailNoise(vec3(ang * 3.0 + wob * 1.4, rho * 3.4, float(idx) * 1.7 + clock * .05));
    float ridge = 1. - abs(plume * 2. - 1.);
    float vein = smoothstep(.55, .92, ridge);
    float heat = 1. - depth;
    vec3 magma = accent * 1.15;
    tex = plume;
    color = mix(base * .56, magma, vein * (.55 + .45 * heat));
    color = mix(color, base * .60, (1. - heat) * .25 * (1. - vein));
    color += accent * vein * .10 * (.3 + heat);
    specMask = .1;
  } else if (mat == 1) {
    // 金属: ブラッシュドメタル＋結晶粒。
    float brush = noise3(vec3(p.x * 46., p.y * 5., float(idx) * 3.1));
    float grain = detailNoise(vec3(p * 34., 1.5));
    tex = brush;
    color *= .9 + .14 * brush + .08 * grain;
    color += accent * .06 * brush;
    specMask = 1.;
    specSharp = 96.;
  } else if (mat == 5) {
    // 金属水素: 青銀メタリック＋うねる電磁波紋。
    float band = .5 + .5 * sin(p.y * 34. + noise3(vec3(p * 3., clock * .2)) * 3.);
    float ripple = detailNoise(vec3(p * 6., clock * .3 + float(idx)));
    tex = ripple;
    color = mix(base, accent, band * .32 + ripple * .16);
    color += vec3(.15, .22, .30) * pow(1. - rho, 2.) * .45;
    specMask = 1.;
    specSharp = 66.;
  } else if (mat == 6) {
    // 気体: なめらかな同心円バンドと大気散乱。
    float bands = .5 + .5 * sin(rho * 22. + noise3(vec3(p * 1.6, float(idx))) * 2.5);
    float soft = detailNoise(vec3(p * 2.2, clock * .08 + float(idx)));
    tex = soft;
    color *= .9 + .12 * bands + .1 * soft;
    color = mix(color, accent, smoothstep(.25, 1., rho) * .18);
    specMask = .18;
    specSharp = 26.;
  } else if (mat == 7) {
    // 氷: リッジドノイズの結晶ファセット＋亀裂。
    float n1 = detailNoise(vec3(p * 5.5, float(idx) * 2. + clock * .02));
    float ridge = 1. - abs(n1 * 2. - 1.);
    float crack = smoothstep(.82, .99, ridge);
    tex = ridge;
    color = mix(base, accent, ridge * .24);
    color += vec3(.32, .62, .78) * crack * .24;
    color *= .92 + .14 * n1;
    specMask = .9;
    specSharp = 74.;
  } else if (mat == 8) {
    // 海: 深部グラデーション＋コースティクス＋濡れた艶。
    float caust = .5 + .5 * sin(p.x * 30. + noise3(vec3(p * 4., clock * .3)) * 6.)
      * sin(p.y * 28. - clock * .4 + 1.3);
    float wob = detailNoise(vec3(p * 3.5, clock * .25 + float(idx)));
    tex = wob;
    color *= .82 + .30 * wob;
    color += vec3(.16, .50, .68) * caust * .20;
    color = mix(color, accent, .12);
    specMask = .9;
    specSharp = 54.;
  } else {
    // 岩石: 鉱物の粒状ディテールと乾いた質感。
    float grain = detailNoise(vec3(p * 6.5, float(idx) * 2.3 + clock * .01));
    float specks = smoothstep(.72, .92, noise3(vec3(p * 26., float(idx) * 5. + 1.3)));
    tex = grain;
    color *= .88 + .2 * grain + .08 * specks;
    color += accent * .05 * specks;
    specMask = .16;
  }

  // 視線光沢: ビュー空間の視線と摂動法線から金属・液体・氷・海を艶めかせる。
  if (specMask > 0.) {
    float pert = detailLevel > 0 ? .55 : .25;
    float na = noise3(vec3(p * 13., clock * .18 + float(idx)));
    float nb = noise3(vec3(p * 13. + 5.1, clock * .18 + 2.4));
    vec3 N = normalize(vViewNormal + vec3(na - .5, nb - .5, 0.) * pert);
    vec3 L = normalize(vec3(-.35, .55, .78));
    vec3 H = normalize(L + normalize(vViewDir));
    float ndh = max(dot(N, H), 0.);
    float ndv = max(dot(N, normalize(vViewDir)), 0.);
    float fres = pow(1. - ndv, 3.);
    float spec = pow(ndh, specSharp) * specMask * (.35 + .65 * fres);
    color += vec3(1., .98, .92) * spec * .5;
  }

  // 層の内側を明るく、外側へ向かってわずかに落とす放射グラデーション。
  color *= mix(1.07, .92, depth);

  // 境界の直前に細い区切り線を入れ、層の重なりを読み取りやすくする。
  float seam = smoothstep(outerEdge - aa * 2.6, outerEdge - aa * 1.4, r)
    * (1. - smoothstep(outerEdge - aa * .7, outerEdge, r));
  color += accent * seam * .10;

  // 内側境界と外側境界の光のエッジ。
  color += accent * edge * (.10 + .16 * emissive);

  // 中心からの内部熱グロー（照り返し）を外側層へ落とす。
  float innerGlow = glowAmount[0] * .14 * exp(-3.4 * r);
  color += baseColor[0] * innerGlow + accentColor[0] * innerGlow * .5;

  // 2枚の半円が交わる中心軸（vLocal.x が小さい）の谷影と、立体コア際のAO。
  float axisAO = exp(-pow(vLocal.x / .05, 2.)) * (.09 + .10 * smoothstep(coreOuter, coreOuter + .05, r));
  float seamAO = exp(-pow((r - coreOuter) / .055, 2.)) * .16;
  color *= 1. - axisAO - seamAO;

  // 外殻と接する最外縁の極細ベベル陰影とエッジハイライト。
  float rimHi = smoothstep(.965, .995, r) * (1. - smoothstep(.995, 1., r));
  color *= 1. - .14 * smoothstep(.985, 1., r);
  color += accent * rimHi * .26;

  // 選択層の強調（明るさ・コントラスト・境界リング）と非選択層の抑制。
  if (highlightLayer >= 0) {
    if (idx == highlightLayer) {
      color = color * 1.24 + accent * (.10 + .10 * edge) + base * .06;
      float w = max(aa * 3., .004);
      float ringOuter = 1. - smoothstep(0., w, abs(r - outerEdge));
      float ringInner = 1. - smoothstep(0., w, abs(r - innerR));
      color += accent * (ringOuter + ringInner) * .55;
    } else {
      color *= .56;
    }
  }

  // 太陽の向きに依存しない内部視認ライティング。中心側をわずかに明るくする。
  // 自発光のプラズマは左右キャップの faceShade 差を弱め、中央の段差を抑える。
  float shadeLift = (mat == 4) ? .7 : 0.;
  float radial = mix(1.14, .90, smoothstep(0., 1., r));
  color *= radial * mix(faceShade, 1., shadeLift);

  gl_FragColor = vec4(color, opacity);
  #include <colorspace_fragment>
}`;

const coreVertex = /* glsl */`
varying vec3 vLocal;
varying vec3 vViewNormal;
varying vec3 vViewDir;
void main() {
  vLocal = position;
  vec4 mv = modelViewMatrix * vec4(position, 1.);
  vViewDir = normalize(-mv.xyz);
  vViewNormal = normalize(normalMatrix * normal);
  gl_Position = projectionMatrix * mv;
}`;

const coreFragment = /* glsl */`
varying vec3 vLocal;
varying vec3 vViewNormal;
varying vec3 vViewDir;
uniform vec3 baseColor;
uniform vec3 accentColor;
uniform float glow;
uniform int materialKind;
uniform int highlightLayer;
uniform int detailLevel;
uniform float clock;
uniform float opacity;
uniform float cutYaw;
uniform float cutHalfAngle;
uniform float faceShade;

float hash3(vec3 p) {
  p = fract(p * .3183099 + vec3(.11,.29,.47));
  p *= 17.;
  return fract(p.x * p.y * p.z * (p.x + p.y + p.z));
}
float noise3(vec3 p) {
  vec3 g = floor(p), f = fract(p);
  f = f*f*(3.-2.*f);
  return mix(mix(mix(hash3(g),hash3(g+vec3(1,0,0)),f.x),mix(hash3(g+vec3(0,1,0)),hash3(g+vec3(1,1,0)),f.x),f.y),
             mix(mix(hash3(g+vec3(0,0,1)),hash3(g+vec3(1,0,1)),f.x),mix(hash3(g+vec3(0,1,1)),hash3(g+vec3(1,1,1)),f.x),f.y),f.z);
}
float detailNoise(vec3 p) {
  float n = noise3(p);
  if (detailLevel > 0) n = n * .68 + noise3(p * 2.13 + 7.1) * .32;
  if (detailLevel > 1) n = n * .76 + noise3(p * 4.31 + 3.7) * .24;
  return n;
}

void main() {
  vec3 lp = normalize(vLocal);
  // くさび角の内側だけを残し、開閉途中や透視比較でも外殻を突き抜けない。
  float delta = atan(lp.z, lp.x) - cutYaw;
  delta = atan(sin(delta), cos(delta));
  if (abs(delta) > cutHalfAngle + 0.015) discard;

  vec3 N = normalize(vViewNormal);
  vec3 V = normalize(vViewDir);
  float n1 = detailNoise(lp * 4. + vec3(0., 0., clock * .05));
  float n2 = noise3(lp * 9. + 3.);
  float pat = n1;
  float emissive = glow;
  float specPow = 46.;
  float specAmt = .25;

  if (materialKind == 4) {
    float flare = .5 + .5 * sin(lp.y * 18. + n1 * 8. + clock * .9);
    float cell = detailNoise(lp * 6. + vec3(clock * .25));
    pat = flare * .5 + cell * .65;
    emissive = glow * (.9 + .5 * cell);
    specAmt = .06;
  } else if (materialKind == 2) {
    vec3 warp = vec3(noise3(lp * 3. + clock * .1), noise3(lp * 3. + 7.1 + clock * .1), noise3(lp * 3. + 3.7));
    float m = noise3(lp * 5. + warp * 1.4 + vec3(0., clock * .15, 0.));
    pat = m;
    emissive = glow * (.45 + .4 * m);
    specPow = 70.;
    specAmt = .5;
  } else if (materialKind == 1) {
    float brush = noise3(vec3(lp.x * 30., lp.y * 8., lp.z * 24.));
    float grain = noise3(lp * 60.);
    pat = brush * .6 + grain * .4;
    specPow = 110.;
    specAmt = .9;
  } else if (materialKind == 5) {
    float band = .5 + .5 * sin(lp.y * 22. + n1 * 6. + clock * .2);
    pat = band;
    specPow = 80.;
    specAmt = .85;
  } else if (materialKind == 7) {
    float rid = 1. - abs(n2 * 2. - 1.);
    pat = rid;
    specPow = 70.;
    specAmt = .6;
  } else if (materialKind == 8) {
    float caus = .5 + .5 * sin(lp.x * 20. + n1 * 7. + clock * .4) * sin(lp.z * 22. - clock * .3);
    pat = caus;
    specPow = 60.;
    specAmt = .7;
  } else if (materialKind == 6) {
    pat = .5 + .5 * sin(lp.y * 14. + n1 * 4.);
    specAmt = .2;
    specPow = 30.;
  } else {
    pat = .5 + .5 * n1;
    specAmt = .18;
    specPow = 24.;
  }

  vec3 albedo = mix(baseColor, accentColor, clamp(pat, 0., 1.) * .65);
  albedo += accentColor * emissive * (.28 + .35 * clamp(pat, 0., 1.));

  // 仮想スタジオキーライト＋視線スペキュラ＋リム/フレネル発光。
  vec3 L = normalize(vec3(-.4, .65, .7));
  vec3 H = normalize(L + V);
  float diff = max(dot(N, L), 0.);
  float spec = pow(max(dot(N, H), 0.), specPow) * specAmt;
  float fres = pow(1. - max(dot(N, V), 0.), 3.);
  vec3 color = albedo * (.32 + .82 * diff) + vec3(1., .97, .9) * spec + accentColor * fres * .35;

  if (highlightLayer == 0) {
    color *= 1.28;
    color += accentColor * .06;
  } else if (highlightLayer > 0) {
    color *= .82;
  }
  color *= faceShade;

  gl_FragColor = vec4(color, opacity);
  #include <colorspace_fragment>
}`;

function makeMaterial(faceShade, { depthTest, transparent, renderOrder }) {
  return new THREE.ShaderMaterial({
    side: THREE.DoubleSide,
    transparent,
    depthTest,
    depthWrite: !transparent,
    uniforms: {
      opacity: { value: 1 },
      layerCount: { value: 0 },
      outer: { value: new Array(MAX_LAYERS).fill(2) },
      baseColor: { value: Array.from({ length: MAX_LAYERS }, () => new THREE.Color(0)) },
      accentColor: { value: Array.from({ length: MAX_LAYERS }, () => new THREE.Color(0)) },
      glowAmount: { value: new Array(MAX_LAYERS).fill(0) },
      materialKind: { value: new Array(MAX_LAYERS).fill(0) },
      highlightLayer: { value: -1 },
      detailLevel: { value: 2 },
      clock: { value: 0 },
      faceShade: { value: faceShade },
    },
    vertexShader: capVertex,
    fragmentShader: capFragment,
  });
}

function makeCoreMaterial({ depthTest, transparent }) {
  return new THREE.ShaderMaterial({
    side: THREE.FrontSide,
    transparent,
    depthTest,
    depthWrite: !transparent,
    uniforms: {
      baseColor: { value: new THREE.Color(0) },
      accentColor: { value: new THREE.Color(0) },
      glow: { value: 0 },
      materialKind: { value: 0 },
      highlightLayer: { value: -1 },
      detailLevel: { value: 2 },
      clock: { value: 0 },
      opacity: { value: 1 },
      cutYaw: { value: 0 },
      cutHalfAngle: { value: 0 },
      faceShade: { value: 1 },
    },
    vertexShader: coreVertex,
    fragmentShader: coreFragment,
  });
}

/**
 * 球殻の切り口を塞ぐ2枚の半円メッシュと、立体3D中心核を作る。
 * 返り値は { group, apply, hide, dispose }。group を対象の axial / surface に取り付ける。
 */
export function createCutawayCap({ depthTest = true, transparent = false, renderOrder = 0 } = {}) {
  const geometry = new THREE.CircleGeometry(CAP_RADIUS, 64, -Math.PI / 2, Math.PI);
  const group = new THREE.Group();
  const materials = [makeMaterial(1.06, { depthTest, transparent, renderOrder }), makeMaterial(.86, { depthTest, transparent, renderOrder })];
  const meshes = materials.map((material) => {
    const mesh = new THREE.Mesh(geometry, material);
    mesh.renderOrder = renderOrder;
    mesh.matrixAutoUpdate = true;
    group.add(mesh);
    return mesh;
  });

  // 立体3D中心核。くさび角の内側だけを描き、半円断面と接合させる。
  const coreGeometry = new THREE.SphereGeometry(1, 48, 32);
  const coreMaterial = makeCoreMaterial({ depthTest, transparent });
  const coreMesh = new THREE.Mesh(coreGeometry, coreMaterial);
  coreMesh.renderOrder = renderOrder;
  coreMesh.visible = false;
  group.add(coreMesh);

  group.visible = false;
  let disposed = false;

  // 層データ（visualOuter / 色 / グロウ / 物質）を uniform へ流し込む。
  const setLayers = layers => {
    const list = Array.isArray(layers) ? layers.slice(0, MAX_LAYERS) : [];
    for (const material of materials) {
      const u = material.uniforms;
      u.layerCount.value = list.length;
      for (let i = 0; i < MAX_LAYERS; i++) {
        const layer = list[i];
        u.outer.value[i] = layer ? layer.visualOuter : 2;
        u.baseColor.value[i].set(layer?.color ?? '#000000');
        u.accentColor.value[i].set(layer?.accentColor ?? '#000000');
        u.glowAmount.value[i] = layer?.glow ?? 0;
        u.materialKind.value[i] = materialIndex(layer);
      }
    }
    const cu = coreMaterial.uniforms;
    cu.baseColor.value.set(list[0]?.color ?? '#000000');
    cu.accentColor.value.set(list[0]?.accentColor ?? '#000000');
    cu.glow.value = list[0]?.glow ?? 0;
    cu.materialKind.value = materialIndex(list[0]);
    const coreScale = Math.max(list[0]?.visualOuter ?? .2, .001) * CAP_RADIUS;
    coreMesh.scale.setScalar(coreScale);
  };

  /**
   * 断面の角度・層・ハイライト・不透明度を反映する。
   * 半円は β = yaw ∓ halfAngle の位置に rotation.y = -β で置く。
   */
  const apply = ({
    yaw = 0, halfAngle = 0, layers, highlightLayer = -1, detailLevel = 2,
    opacity = 1, clock = 0,
  } = {}) => {
    if (disposed) return;
    if (layers) setLayers(layers);
    meshes[0].rotation.y = -(yaw - halfAngle);
    meshes[1].rotation.y = -(yaw + halfAngle);
    const open = halfAngle > .0005;
    group.visible = open;
    coreMesh.visible = open;
    if (!open) return;
    for (const material of materials) {
      const u = material.uniforms;
      u.highlightLayer.value = highlightLayer;
      u.detailLevel.value = detailLevel;
      u.opacity.value = opacity;
      u.clock.value = clock;
    }
    const cu = coreMaterial.uniforms;
    cu.cutYaw.value = yaw;
    cu.cutHalfAngle.value = halfAngle;
    cu.highlightLayer.value = highlightLayer;
    cu.detailLevel.value = detailLevel;
    cu.opacity.value = opacity;
    cu.clock.value = clock;
  };

  const hide = () => { group.visible = false; coreMesh.visible = false; };

  const dispose = () => {
    if (disposed) return;
    disposed = true;
    group.removeFromParent();
    geometry.dispose();
    coreGeometry.dispose();
    for (const material of materials) material.dispose();
    coreMaterial.dispose();
    group.clear();
  };

  return { group, apply, hide, dispose };
}
