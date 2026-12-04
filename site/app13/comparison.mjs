import * as THREE from 'three';
import { COMPARISON_NAME } from './comparison-layout.mjs?v=20261204-interior2';
import { createCutawayCap } from './interiors.mjs?v=20261204-interior2';
import { interiorFor } from './interior-data.mjs?v=20261204-interior2';

// A display-only Earth for size comparison. It lives in its own group, is
// never added to the world's body/moon arrays, and never feeds orbits, time,
// visits or the chart markers. The caller positions it on the camera's right
// at the target's depth, so both spheres share one scale.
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
uniform float opacity;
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
      opacity: { value: 0 },
      cutHalfAngle: { value: 0 }, cutYaw: { value: 0 }, cutSpin: { value: 0 },
    },
    vertexShader, fragmentShader,
  }));
  // Display-only overlay: never let a foreground planet or ring swallow it.
  // World bodies keep their normal occlusion because only this mesh opts out.
  mesh.material.depthTest = false;
  mesh.scale.set(radius, polarRadius > 0 ? polarRadius : radius, radius);
  mesh.name = COMPARISON_NAME;
  // 球殻はキャップの上（11）に描き、断面キャップは 10 で下に置く。
  mesh.renderOrder = 11;
  group.add(mesh);

  // 比較用地球の断面キャップ。depthTest を切って常に内部が見えるようにする。
  const cap = createCutawayCap({ depthTest: false, transparent: true, renderOrder: 10 });
  group.add(cap.group);
  const earthLayers = interiorFor('earth')?.layers;

  let texture, requested = false, disposed = false;
  function loadMap() {
    if (requested) return;
    requested = true;
    // The 1024 map is the smallest shipped Earth texture; it is only fetched
    // the first time the comparison is shown, then cached for the session.
    new THREE.TextureLoader().load(new URL('./textures/earth-1024.webp', import.meta.url).href, loaded => {
      if (disposed) { loaded.dispose(); return; }
      loaded.colorSpace = THREE.SRGBColorSpace;
      loaded.wrapS = THREE.RepeatWrapping;
      loaded.anisotropy = Math.min(4, anisotropy);
      texture = loaded;
      mesh.material.uniforms.surfaceMap.value = loaded;
      mesh.material.uniforms.hasSurfaceMap.value = true;
    });
  }

  const right = new THREE.Vector3();
  return {
    group, mesh,
    prepare: loadMap,
    // targetPosition is a camera-relative scene point; camera is at the origin.
    // interior は { halfAngle, yaw, highlightLayer, detailLevel, clock }。
    place(targetPosition, camera, offset, opacity, interior) {
      loadMap();
      right.setFromMatrixColumn(camera.matrixWorld, 0).normalize();
      group.position.copy(targetPosition).addScaledVector(right, offset);
      mesh.quaternion.copy(axis);
      const spinAngle = spin ? spin() : 0;
      if (spinAngle) mesh.rotateY(spinAngle);
      const uniforms = mesh.material.uniforms;
      uniforms.opacity.value = opacity;
      const halfAngle = interior?.halfAngle ?? 0;
      uniforms.cutHalfAngle.value = halfAngle;
      uniforms.cutYaw.value = interior?.yaw ?? 0;
      uniforms.cutSpin.value = spinAngle;
      group.visible = opacity > .004;
      if (halfAngle > .0005) {
        // キャップは球殻と同じ中心・スケールに置く（回転は axial 基準）。
        cap.group.position.set(0, 0, 0);
        cap.group.quaternion.copy(axis);
        cap.group.scale.copy(mesh.scale);
        cap?.apply?.({
          yaw: interior.yaw ?? 0, halfAngle, layers: earthLayers,
          highlightLayer: interior.highlightLayer ?? -1,
          detailLevel: interior.detailLevel ?? 2,
          opacity, clock: interior.clock ?? 0,
        });
      } else cap?.hide?.();
    },
    hide() { group.visible = false; cap?.hide?.(); },
    dispose() {
      disposed = true;
      cap?.dispose?.();
      texture?.dispose();
      mesh.geometry.dispose();
      mesh.material.dispose();
      group.removeFromParent();
    },
  };
}
