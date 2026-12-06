import * as THREE from 'three';
import { COMPARISON_NAME } from './comparison-layout.mjs?v=20261206-interplanetary';
import { createCutawayCap } from './interiors.mjs?v=20261206-interplanetary';
import { interiorFor } from './interior-data.mjs?v=20261206-interplanetary';

// 大きさ比べ用の表示専用モデル。world の天体配列には加えず、
// 呼び出し側がカメラ右方向・対象と同じ奥行きに置く。
// 初期状態は従来どおり地球。setBody で任意の天体へ切り替える。
const vertexShader = /* glsl */`
varying vec2 mapUV;
varying vec3 viewNormal, worldPoint, localPos;
void main() {
  mapUV = uv;
  localPos = position;
  viewNormal = normalize(normalMatrix * normal);
  worldPoint = (modelMatrix * vec4(position, 1.)).xyz;
  gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.);
}`;

const fragmentShader = /* glsl */`
varying vec2 mapUV;
varying vec3 viewNormal, worldPoint, localPos;
uniform sampler2D surfaceMap;
uniform bool hasSurfaceMap;
uniform vec3 tint, sunPosition;
uniform float opacity, glow;
uniform float cutHalfAngle, cutYaw, cutSpin;
void main() {
  // 球殻と同じ角度定義でくさび内を切り取る。キャップが切り口を塞ぐ。
  if (cutHalfAngle > .0005) {
    vec3 lp = normalize(localPos);
    float ca = cos(cutSpin), sa = sin(cutSpin);
    vec3 axialPoint = vec3(ca*lp.x + sa*lp.z, lp.y, -sa*lp.x + ca*lp.z);
    float delta = atan(axialPoint.z, axialPoint.x) - cutYaw;
    delta = atan(sin(delta), cos(delta));
    if (abs(delta) < cutHalfAngle) discard;
  }
  vec3 normal = normalize(viewNormal);
  vec3 view = normalize(mat3(viewMatrix) * (-worldPoint));
  vec3 light = normalize(mat3(viewMatrix) * (sunPosition - worldPoint));
  float day = max(dot(normal, light), 0.);
  float rim = pow(1. - clamp(dot(normal, view), 0., 1.), 2.4);
  vec3 albedo = hasSurfaceMap ? texture2D(surfaceMap, mapUV).rgb : tint;
  vec3 color = albedo * (.10 + .92 * pow(day, .75)) + vec3(.18, .38, .85) * rim * (.16 + .42 * day);
  // 太陽は自ら光る表現として、面の向きに関係なく暖色を足す。
  color += tint * glow * (.45 + .55 * day);
  float alpha = opacity * (.38 + .34 * day + .38 * rim);
  gl_FragColor = vec4(color, clamp(alpha, 0., .94));
  #include <colorspace_fragment>
}`;

export function createEarthComparison({ radius, polarRadius, axis, spin, sunPosition, anisotropy = 4 }) {
  const group = new THREE.Group();
  group.name = COMPARISON_NAME;
  group.visible = false;
  const mesh = new THREE.Mesh(new THREE.SphereGeometry(1, 48, 32), new THREE.ShaderMaterial({
    transparent: true, depthWrite: false, side: THREE.FrontSide,
    uniforms: {
      surfaceMap: { value: null }, hasSurfaceMap: { value: false },
      tint: { value: new THREE.Color('#75b5ff') }, sunPosition: { value: sunPosition },
      opacity: { value: 0 }, glow: { value: 0 },
      cutHalfAngle: { value: 0 }, cutYaw: { value: 0 }, cutSpin: { value: 0 },
    },
    vertexShader, fragmentShader,
  }));
  // 表示専用の重ね表示。手前の惑星や環に隠れないよう深度テストを切る。
  mesh.material.depthTest = false;
  mesh.scale.set(radius, polarRadius > 0 ? polarRadius : radius, radius);
  mesh.name = COMPARISON_NAME;
  // 球殻はキャップの上（11）に描き、断面キャップは 10 で下に置く。
  mesh.renderOrder = 11;
  group.add(mesh);

  // 比較相手が土星・天王星のときだけ出す半透明の環。
  // 環は赤道面（axial ローカルの XZ 平面）へ寝かせ、赤道半径を基準に
  // ringExtent 倍まで広げる。扁平率の polarRadius は使わない。
  const ringPivot = new THREE.Group();
  // 本体の環に近い、淡いバンドと間隙を持つリングシェーダー。
  const ringMaterial = new THREE.ShaderMaterial({
    transparent: true, depthWrite: false, depthTest: false, side: THREE.DoubleSide,
    uniforms: { tint: { value: new THREE.Color('#e8d7ae') }, opacity: { value: .5 } },
    vertexShader: /* glsl */`
      varying vec2 ringUv;
      void main() {
        ringUv = uv;
        gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.);
      }`,
    fragmentShader: /* glsl */`
      varying vec2 ringUv;
      uniform vec3 tint;
      uniform float opacity;
      void main() {
        // RingGeometry の uv は外接正方形なので、中心からの距離が正規化半径になる。
        float r = length(ringUv * 2. - 1.);
        float bands = .52 + .28 * sin(r * 54. + 1.9 * sin(r * 15.)) + .12 * sin(r * 121.);
        float edge = smoothstep(0., .05, r) * (1. - smoothstep(.93, 1., r));
        float gap = 1. - .68 * (1. - smoothstep(0., .022, abs(r - .74)));
        float alpha = opacity * (.40 + .60 * bands) * edge * gap;
        gl_FragColor = vec4(tint * (.72 + .38 * bands), clamp(alpha, 0., .78));
        #include <colorspace_fragment>
      }`,
  });
  const ringMesh = new THREE.Mesh(new THREE.RingGeometry(.52, 1, 96, 1), ringMaterial);
  ringMesh.rotation.x = -Math.PI / 2;
  ringMesh.renderOrder = 10;
  ringMesh.visible = false;
  ringPivot.add(ringMesh);
  group.add(ringPivot);

  // 比較用の断面キャップ。depthTest を切って常に内部が見えるようにする。
  const cap = createCutawayCap({ depthTest: false, transparent: true, renderOrder: 10 });
  group.add(cap.group);
  let layers = interiorFor('earth')?.layers;

  let texture, requested = false, disposed = false;
  let activeMapUrl = null;
  let activeId = 'earth';
  let activeAxis = axis;
  let activeSpin = spin;
  let activeShape = [1, polarRadius > 0 ? polarRadius / radius : 1, 1];
  let activeRadius = radius;
  let ringShape = { inner: .52, extent: 1 };
  const textureCache = new Map();

  function loadMap() {
    if (requested) return;
    requested = true;
    // 1024 の地球地図は最初に表示したときだけ読み、以後は使い回す。
    new THREE.TextureLoader().load(new URL('./textures/earth-1024.webp', import.meta.url).href, loaded => {
      if (disposed) { loaded.dispose(); return; }
      loaded.colorSpace = THREE.SRGBColorSpace;
      loaded.wrapS = THREE.RepeatWrapping;
      loaded.anisotropy = Math.min(4, anisotropy);
      texture = loaded;
      textureCache.set('./textures/earth-1024.webp', loaded);
      if (activeMapUrl && activeMapUrl !== './textures/earth-1024.webp') return;
      mesh.material.uniforms.surfaceMap.value = loaded;
      mesh.material.uniforms.hasSurfaceMap.value = true;
    });
  }

  // 任意天体のテクスチャを遅延読込し、URL 単位でキャッシュする。
  function setMap(url) {
    activeMapUrl = url;
    const uniforms = mesh.material.uniforms;
    if (!url) {
      uniforms.surfaceMap.value = null;
      uniforms.hasSurfaceMap.value = false;
      return;
    }
    const cached = textureCache.get(url);
    if (cached) {
      uniforms.surfaceMap.value = cached;
      uniforms.hasSurfaceMap.value = true;
      return;
    }
    uniforms.hasSurfaceMap.value = false;
    new THREE.TextureLoader().load(new URL(url, import.meta.url).href, loaded => {
      if (disposed) { loaded.dispose(); return; }
      loaded.colorSpace = THREE.SRGBColorSpace;
      loaded.wrapS = THREE.RepeatWrapping;
      loaded.anisotropy = Math.min(4, anisotropy);
      textureCache.set(url, loaded);
      if (activeMapUrl !== url) return;
      uniforms.surfaceMap.value = loaded;
      uniforms.hasSurfaceMap.value = true;
    });
  }

  // 環を赤道面へ寝かせ、赤道半径（activeRadius）を基準に拡大する。
  // inner は外径に対する比率なので、外径 extent を掛けて実半径にする。
  function setRing({ extent = 1, inner = .52, color = '#e8dcc0' } = {}) {
    ringMesh.visible = extent > 1;
    if (!ringMesh.visible) return;
    const safeInner = inner > 0 && inner < 1 ? inner : .52;
    if (Math.abs(safeInner - ringShape.inner) > 0.001 || Math.abs(extent - ringShape.extent) > 0.001) {
      ringMesh.geometry.dispose();
      ringMesh.geometry = new THREE.RingGeometry(safeInner * extent, extent, 96, 1);
      ringShape = { inner: safeInner, extent };
    }
    ringMaterial.uniforms.tint.value.set(color);
    ringPivot.scale.setScalar(activeRadius);
  }

  // 比較相手を切り替える。radius は表示スケール（シーン単位）。
  function setBody(spec = {}) {
    const {
      id = 'earth', radius: nextRadius = radius, polarRadius: nextPolar,
      shapeScale, color, isSun = false, textureUrl, ringExtent = 1,
      ringInner = .52, ringColor = '#e8dcc0', axis: nextAxis, spin: nextSpin,
    } = spec;
    activeId = id;
    activeShape = shapeScale && shapeScale.length === 3
      ? shapeScale.map(value => (Number.isFinite(value) && value > 0 ? value : 1))
      : [1, nextPolar > 0 ? nextPolar / radius : polarRadius > 0 ? polarRadius / radius : 1, 1];
    const r = nextRadius > 0 ? nextRadius : radius;
    activeRadius = r;
    mesh.scale.set(r * activeShape[0], r * activeShape[1], r * activeShape[2]);
    activeAxis = nextAxis ?? axis;
    activeSpin = typeof nextSpin === 'function' ? nextSpin : null;
    mesh.material.uniforms.tint.value.set(isSun ? '#ffd9a0' : color || '#75b5ff');
    mesh.material.uniforms.glow.value = isSun ? .55 : 0;
    layers = interiorFor(id)?.layers ?? null;
    setRing({ extent: ringExtent, inner: ringInner, color: ringColor });
    if (textureUrl) setMap(textureUrl);
    else if (id === 'earth') loadMap();
    else setMap(null);
  }

  const right = new THREE.Vector3();
  return {
    group, mesh,
    prepare: loadMap,
    setBody,
    // targetPosition is a camera-relative scene point; camera is at the origin.
    // interior は { halfAngle, yaw, highlightLayer, detailLevel, clock }。
    place(targetPosition, camera, offset, opacity, interior) {
      loadMap();
      right.setFromMatrixColumn(camera.matrixWorld, 0).normalize();
      group.position.copy(targetPosition).addScaledVector(right, offset);
      mesh.quaternion.copy(activeAxis);
      const spinAngle = activeSpin ? activeSpin() : 0;
      if (spinAngle) mesh.rotateY(spinAngle);
      ringPivot.quaternion.copy(activeAxis);
      const uniforms = mesh.material.uniforms;
      uniforms.opacity.value = opacity;
      const halfAngle = interior?.halfAngle ?? 0;
      uniforms.cutHalfAngle.value = halfAngle;
      uniforms.cutYaw.value = interior?.yaw ?? 0;
      uniforms.cutSpin.value = spinAngle;
      group.visible = opacity > .004;
      if (halfAngle > .0005 && layers) {
        // キャップは球殻と同じ中心・スケールに置く（回転は axial 基準）。
        cap.group.position.set(0, 0, 0);
        cap.group.quaternion.copy(activeAxis);
        cap.group.scale.copy(mesh.scale);
        cap?.apply?.(
          {
            yaw: interior.yaw ?? 0, halfAngle, layers,
            highlightLayer: interior.highlightLayer ?? -1,
            detailLevel: interior.detailLevel ?? 2,
            opacity, clock: interior.clock ?? 0,
          },
        );
      } else cap?.hide?.();
    },
    hide() { group.visible = false; cap?.hide?.(); },
    get bodyId() { return activeId; },
    dispose() {
      disposed = true;
      cap?.dispose?.();
      for (const cached of textureCache.values()) cached.dispose();
      textureCache.clear();
      texture?.dispose();
      ringMesh.geometry.dispose();
      ringMaterial.dispose();
      mesh.geometry.dispose();
      mesh.material.dispose();
      group.removeFromParent();
    },
  };
}
