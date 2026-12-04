// 縦90°くさび型カットアウェイの断面キャップ（three.js）。
// データと純粋関数は interior-data.mjs に分離している。
//
// 座標系の約束:
// - CircleGeometry の半円はローカル XY 平面にあり、X が半径方向・Y が縦方向になる。
// - three で (r, y, 0) を rotation.y = α だけ回すと (r cosα, y, -r sinα) になり、
//   その水平方位角 atan2(z, x) は -α になる。
// - したがって、方位角 β の半円を置くには rotation.y = -β とする。
//   2枚の半円は β = yaw ± halfAngle の位置に置き、切り口の両側の面を塞ぐ。

import * as THREE from 'three';
// 内部層データは呼び出し側から渡されるが、モジュールの対応関係を明示するため参照する。
import { interiorFor } from './interior-data.mjs?v=20261204-interior';

const MAX_LAYERS = 6;

const capVertex = /* glsl */`
varying vec3 vLocal;
void main() {
  vLocal = position;
  gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.);
}`;

const capFragment = /* glsl */`
varying vec3 vLocal;
// 球殻の輪郭よりわずかに内側に収め、断面が外へ突き出ないようにする。
const float CAP_RADIUS = 0.9985;
uniform float opacity;
uniform int layerCount;
uniform float outer[6];
uniform vec3 baseColor[6];
uniform vec3 accentColor[6];
uniform float glowAmount[6];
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

void main() {
  // 半径を 0..1 に正規化してから層判定する。
  float r = length(vLocal.xy) / CAP_RADIUS;
  if (r > 1.) discard;

  // 層の色・境界は動的インデックスを避け、固定ループの変数へ積み上げる。
  vec3 base = baseColor[0];
  vec3 accent = accentColor[0];
  float emissive = glowAmount[0];
  int idx = 0;
  float innerR = 0.;
  float outerEdge = outer[0];
  for (int i = 0; i < 6; i++) {
    if (float(i) < float(layerCount)) {
      if (r <= outer[i]) {
        base = baseColor[i];
        accent = accentColor[i];
        emissive = glowAmount[i];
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

  vec3 color = mix(base, accent, .22 * edge);
  color += accent * emissive * (.32 * edge + .10);

  // 各層の内側を明るく、外側へ向かってわずかに落とす放射グラデーション。
  float span = max(outerEdge - innerR, .0001);
  float depth = clamp((r - innerR) / span, 0., 1.);
  color *= mix(1.07, .92, depth);
  // 境界の直前に細い区切り線を入れ、層の重なりを読み取りやすくする。
  float seam = smoothstep(outerEdge - aa * 2.6, outerEdge - aa * 1.4, r)
    * (1. - smoothstep(outerEdge - aa * .7, outerEdge, r));
  color += accent * seam * .10;

  // 微細な対流・質感。軽量設定ではモザイクを避けて滑らかなフラットにする。
  float tex = .5;
  if (detailLevel > 0) {
    vec3 q = vec3(vLocal.xy * 4.2, clock * .11 + float(idx) * 1.7);
    tex = noise3(q) * .55 + noise3(q * 2.3) * .28;
  }
  color *= 1. + (tex - .5) * .13;

  // 選択層の強調と非選択層の抑制。
  if (highlightLayer >= 0) {
    if (idx == highlightLayer) {
      color = color * 1.22 + accent * (.09 + .10 * edge) + base * .07;
    } else {
      color *= .64;
    }
  }

  // 太陽の向きに依存しない内部視認ライティング。中心側をわずかに明るくする。
  float radial = mix(1.14, .90, smoothstep(0., 1., r));
  color *= radial * faceShade;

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
      highlightLayer: { value: -1 },
      detailLevel: { value: 2 },
      clock: { value: 0 },
      faceShade: { value: faceShade },
    },
    vertexShader: capVertex,
    fragmentShader: capFragment,
  });
}

/**
 * 球殻の切り口を塞ぐ2枚の半円メッシュを作る。
 * 返り値は { group, apply, hide, dispose }。group を対象の axial / surface に取り付ける。
 */
export function createCutawayCap({ depthTest = true, transparent = false, renderOrder = 0 } = {}) {
  const geometry = new THREE.CircleGeometry(0.9985, 64, -Math.PI / 2, Math.PI);
  const group = new THREE.Group();
  const materials = [makeMaterial(1.06, { depthTest, transparent, renderOrder }), makeMaterial(.86, { depthTest, transparent, renderOrder })];
  const meshes = materials.map((material) => {
    const mesh = new THREE.Mesh(geometry, material);
    mesh.renderOrder = renderOrder;
    mesh.matrixAutoUpdate = true;
    group.add(mesh);
    return mesh;
  });
  group.visible = false;
  let disposed = false;

  // 層データ（visualOuter / 色 / グロウ）を uniform へ流し込む。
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
      }
    }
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
    if (!open) return;
    for (const material of materials) {
      const u = material.uniforms;
      u.highlightLayer.value = highlightLayer;
      u.detailLevel.value = detailLevel;
      u.opacity.value = opacity;
      u.clock.value = clock;
    }
  };

  const hide = () => { group.visible = false; };

  const dispose = () => {
    if (disposed) return;
    disposed = true;
    group.removeFromParent();
    geometry.dispose();
    for (const material of materials) material.dispose();
    group.clear();
  };

  return { group, apply, hide, dispose };
}
