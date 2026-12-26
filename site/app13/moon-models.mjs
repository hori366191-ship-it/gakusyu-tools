import * as THREE from 'three';
import { SCENE_UNITS_PER_AU, positionAt, sceneRadius } from './bodies.mjs?v=20261206-interplanetary';
import { MOONS, moonOffsetAt, moonOrbitNormal } from './moons.mjs?v=20261206-interplanetary';
import { MOON_MAPS } from './moon-maps.mjs?v=20261206-interplanetary';
import { createCutawayCap } from './interiors.mjs?v=20261206-interplanetary';

const up = new THREE.Vector3(0, 1, 0);
const vertex = /* glsl */`
varying vec3 viewNormal, worldPoint, terrain, poleView, vView;
varying vec2 mapUV;
void main() {
  mapUV = uv;
  terrain = position;
  viewNormal = normalize(normalMatrix * normal);
  poleView = normalize(normalMatrix * vec3(0.0, 1.0, 0.0));
  worldPoint = (modelMatrix * vec4(position, 1.)).xyz;
  vec4 viewPos = modelViewMatrix * vec4(position, 1.);
  vView = -viewPos.xyz;
  gl_Position = projectionMatrix * viewPos;
}`;

const fragment = /* glsl */`
varying vec3 viewNormal, worldPoint, terrain, poleView, vView;
varying vec2 mapUV;
uniform vec3 tint, sunlight, airColor;
uniform float airPower;
uniform sampler2D surfaceMap;
uniform bool hasSurfaceMap;
uniform sampler2D normalMap;
uniform bool hasNormalMap;
uniform float cutHalfAngle, cutYaw;
vec3 perturbMoonNormal(vec3 localP, vec3 viewN, vec2 uv) {
  vec3 mapN = texture2D(normalMap, uv).xyz * 2.0 - 1.0;
  mapN.xy *= 1.05;
  vec3 viewT = cross(viewN, normalize(poleView));
  float tLen = length(viewT);
  if (tLen < 0.002) return viewN;
  viewT /= tLen;
  vec3 viewB = normalize(cross(viewN, viewT));
  float polarFade = smoothstep(0.995, 0.92, abs(localP.y));
  return normalize(viewN + (viewT * mapN.x + viewB * mapN.y) * polarFade);
}
void main() {
  vec3 lp = normalize(terrain);
  // 衛星ローカル位置の水平方位角でくさび内を切り取る。
  if (cutHalfAngle > .0005) {
    float delta = atan(lp.z, lp.x) - cutYaw;
    delta = atan(sin(delta), cos(delta));
    if (abs(delta) < cutHalfAngle) discard;
  }
  vec3 nGeo = normalize(viewNormal);
  vec3 normal = hasNormalMap ? perturbMoonNormal(lp, nGeo, mapUV) : nGeo;
  if (airPower > 0.01) normal = normalize(mix(nGeo, normal, 0.25));
  vec3 view = normalize(vView);
  vec3 light = normalize(mat3(viewMatrix) * (sunlight - worldPoint));
  float dayGeo = dot(nGeo, light);
  float day = max(0., mix(dayGeo, dot(normal, light), smoothstep(-.06, .16, dayGeo)));
  vec3 albedo = hasSurfaceMap ? texture2D(surfaceMap, mapUV).rgb : tint * .76;
  vec3 color;
  if (airPower > 0.01) {
    // タイタンのような厚いヘイズ大気：柔らかな昼夜境界と琥珀色のリム散乱
    float soft = smoothstep(-.24, .28, dayGeo);
    float facing = clamp(dot(nGeo, view), 0., 1.);
    color = albedo * (.022 + .98 * pow(day, .66) + .16 * soft);
    color += airColor * pow(1. - facing, 2.3) * (.10 + .50 * soft) * airPower;
  } else {
    color = albedo * (.010 + 1.05 * pow(day, .78));
  }
  gl_FragColor = vec4(color, 1.);
  #include <tonemapping_fragment>
  #include <colorspace_fragment>
}`;

const moonAirFragment = /* glsl */`
varying vec3 worldPoint, terrain;
uniform vec3 airColor, sunlight, moonCenter;
uniform float airPower, moonRadius, shellScale, cutHalfAngle, cutYaw;
void main() {
  vec3 lp = normalize(terrain);
  if (cutHalfAngle > .0005) {
    float delta = atan(lp.z, lp.x) - cutYaw;
    delta = atan(sin(delta), cos(delta));
    if (abs(delta) < cutHalfAngle) discard;
  }
  vec3 D = normalize(worldPoint - cameraPosition);
  vec3 oc = moonCenter - cameraPosition;
  float tca = dot(oc, D);
  vec3 Q = cameraPosition + D * tca - moonCenter;
  float b = length(Q) / max(moonRadius, 1e-5);
  float h = clamp((b - 1.0) / max(shellScale - 1.0, 0.005), 0.0, 1.0);
  float glow = exp(-h * 4.2) * (1.0 - smoothstep(0.68, 1.0, h));
  vec3 sunDir = normalize(sunlight - moonCenter);
  float lit = 0.12 + 0.88 * smoothstep(-0.30, 0.48, dot(normalize(Q), sunDir));
  gl_FragColor = vec4(airColor, glow * lit * airPower);
  #include <tonemapping_fragment>
  #include <colorspace_fragment>
}`;

function rockGeometry(body) {
  const geometry = new THREE.SphereGeometry(1, 30, 20);
  const position = geometry.attributes.position;
  const p = new THREE.Vector3();
  const seed = body.id === 'phobos' ? 2.4 : 5.1;
  for (let j = 0; j < position.count; j++) {
    p.fromBufferAttribute(position, j);
    const form = 1 + .063 * Math.sin(5*p.x + 3*p.y + seed) * Math.sin(5*p.z - 2*p.y)
      + .037 * Math.sin(8*p.y + 5*p.z + seed) * Math.cos(6*p.x - 3*p.z);
    position.setXYZ(j, p.x * form, p.y * form, p.z * form);
  }
  geometry.computeVertexNormals();
  return geometry;
}

export function createMoonModels(scene, planets, sunlight) {
  const sphere = new THREE.SphereGeometry(1, 56, 38);
  const lowSphere = new THREE.SphereGeometry(1, 26, 18);
  const byId = new Map(planets.map(model => [model.body.id, model]));
  const basisUp = new THREE.Vector3();
  const groups = new Map(), rockGeometries = [];
  const models = MOONS.map(body => {
    const parent = byId.get(body.parentId);
    const basis = new THREE.Quaternion();
    if (body.frame === 'equator') {
      // The planets render retrograde spin as a negative rate about the mesh
      // axis. Use the physical spin pole for prograde satellite orbits.
      basisUp.copy(parent.axis).multiplyScalar(parent.body.spin < 0 ? -1 : 1);
      basis.setFromUnitVectors(up, basisUp);
    }
    const axis = new THREE.Vector3().fromArray(moonOrbitNormal(body)).applyQuaternion(basis);
    const radius = sceneRadius(body);
    const shape = body.shape || [1, 1, 1];
    const shapeScale = radius / Math.cbrt(shape[0]*shape[1]*shape[2]);
    const custom = body.shape ? rockGeometry(body) : null;
    if (custom) rockGeometries.push(custom);
    const isTitan = body.id === 'titan';
    const surface = new THREE.Mesh(custom || lowSphere, new THREE.ShaderMaterial({
      vertexShader: vertex, fragmentShader: fragment,
      uniforms: {
        tint: { value: new THREE.Color(body.color) }, sunlight: { value: sunlight },
        airColor: { value: new THREE.Color(isTitan ? '#f2a84b' : '#000000') },
        airPower: { value: isTitan ? 0.78 : 0.0 },
        surfaceMap: { value: null }, hasSurfaceMap: { value: false },
        normalMap: { value: null }, hasNormalMap: { value: false },
        cutHalfAngle: { value: 0 }, cutYaw: { value: 0 },
      },
    }));
    surface.scale.fromArray(shape).multiplyScalar(shapeScale);
    surface.name = body.id;
    surface.visible = false;
    let haze = null;
    if (isTitan) {
      haze = new THREE.Mesh(sphere, new THREE.ShaderMaterial({
        vertexShader: vertex, fragmentShader: moonAirFragment,
        transparent: true, depthWrite: false, side: THREE.BackSide, blending: THREE.AdditiveBlending,
        uniforms: {
          airColor: { value: new THREE.Color('#f7b55c') },
          airPower: { value: 0.78 },
          moonCenter: { value: surface.position },
          moonRadius: { value: radius },
          shellScale: { value: 1.088 },
          sunlight: { value: sunlight },
          cutHalfAngle: { value: 0 }, cutYaw: { value: 0 },
        },
      }));
      haze.scale.setScalar(1.088);
      haze.renderOrder = 3;
      surface.add(haze);
    }
    scene.add(surface);
    const model = { body, parent, basis, axis, radius, custom, surface, haze, au: new THREE.Vector3(),
      viewingRadius: custom ? Math.max(...shape) * shapeScale * 1.04 : radius };
    if (!groups.has(body.parentId)) groups.set(body.parentId, []);
    groups.get(body.parentId).push(model);
    return model;
  });
  const offset = new THREE.Vector3();
  const towardParent = new THREE.Vector3(), across = new THREE.Vector3();
  const attitude = new THREE.Matrix4();
  let shown = [];
  let activeGroup, level = 0;
  // 衛星用の断面キャップは1つを共用し、対象の surface へ付け替える。
  const cap = createCutawayCap();
  let interiorState = null;
  const loader = new THREE.TextureLoader();
  let mapTarget, mapTexture, normalTexture, request = 0, disposed = false;

  function showMap(focus) {
    const target = focus?.parent && MOON_MAPS[focus.body.id] ? focus : undefined;
    if (target === mapTarget) return;
    if (mapTarget) {
      const { uniforms } = mapTarget.surface.material;
      uniforms.hasSurfaceMap.value = false;
      uniforms.surfaceMap.value = null;
      uniforms.hasNormalMap.value = false;
      uniforms.normalMap.value = null;
    }
    mapTexture?.dispose();
    mapTexture = undefined;
    normalTexture?.dispose();
    normalTexture = undefined;
    mapTarget = target;
    const token = ++request;
    if (!target) return;
    loader.load(new URL(`./textures/moons/${target.body.id}.webp`, import.meta.url).href, texture => {
      if (disposed || token !== request) { texture.dispose(); return; }
      texture.colorSpace = THREE.SRGBColorSpace;
      texture.wrapS = THREE.RepeatWrapping;
      mapTexture = texture;
      const { uniforms } = target.surface.material;
      uniforms.surfaceMap.value = texture;
      uniforms.hasSurfaceMap.value = true;
    });
    loader.load(new URL(`./textures/moons/${target.body.id}-normal.webp`, import.meta.url).href, texture => {
      if (disposed || token !== request) { texture.dispose(); return; }
      texture.colorSpace = THREE.NoColorSpace;
      texture.wrapS = THREE.RepeatWrapping;
      normalTexture = texture;
      const { uniforms } = target.surface.material;
      uniforms.normalMap.value = texture;
      uniforms.hasNormalMap.value = true;
    });
  }

  return {
    models,
    positionAt(model, days, out) {
      return out.fromArray(moonOffsetAt(model.body, days)).applyQuaternion(model.basis)
        .add(offset.fromArray(positionAt(model.parent.body, days)));
    },
    place(days, cameraAU, focus) {
      showMap(focus);
      const group = focus?.parent?.body.id ?? focus?.body.id;
      if (group !== activeGroup) {
        for (const { surface } of shown) surface.visible = false;
        activeGroup = group;
        shown = groups.get(group) ?? [];
      }
      const cut = interiorState && shown.includes(interiorState.model) ? interiorState : null;
      for (const model of shown) {
        const { body, parent, surface, axis, basis, custom, au, radius } = model;
        offset.fromArray(moonOffsetAt(body, days)).applyQuaternion(basis);
        au.copy(parent.au).add(offset);
        surface.position.copy(au).sub(cameraAU).multiplyScalar(SCENE_UNITS_PER_AU);
        surface.visible = true;
        const detail = model === focus || surface.position.lengthSq() < (radius * 80) ** 2;
        if (!custom) surface.geometry = detail && level >= 2 ? sphere : lowSphere;
        if (body.synchronous) {
          towardParent.copy(offset).normalize().negate();
          across.crossVectors(towardParent, axis).normalize();
          surface.quaternion.setFromRotationMatrix(attitude.makeBasis(towardParent, axis, across));
        }
        // 対象以外の衛星はくさびを閉じる。
        const active = cut && cut.model === model;
        const uniforms = surface.material.uniforms;
        uniforms.cutHalfAngle.value = active ? cut.halfAngle : 0;
        uniforms.cutYaw.value = active ? cut.yaw : 0;
        if (model.haze) {
          const hu = model.haze.material.uniforms;
          hu.cutHalfAngle.value = active ? cut.halfAngle : 0;
          hu.cutYaw.value = active ? cut.yaw : 0;
        }
      }
      if (cut) {
        // キャップは表面メッシュの子にして position / quaternion / scale を継承させる。
        if (cap.group.parent !== cut.model.surface) cut.model.surface.add(cap.group);
        cap.group.position.set(0, 0, 0);
        cap.group.quaternion.identity();
        cap.group.scale.set(1, 1, 1);
        cap?.apply?.({
          yaw: cut.yaw, halfAngle: cut.halfAngle, layers: cut.layers,
          highlightLayer: cut.highlightLayer ?? -1, detailLevel: cut.detailLevel ?? 2,
          opacity: 1, clock: cut.clock ?? 0,
        });
      } else if (cap.group.parent) {
        cap.group.removeFromParent();
        cap?.hide?.();
      }
    },
    setInterior(model, state) {
      if (!model || !state || state.halfAngle <= .0005) {
        interiorState = null;
        cap?.hide?.();
        if (cap.group.parent) cap.group.removeFromParent();
        return;
      }
      interiorState = { ...state, model };
    },
    setQuality(next) { level = next; },
    // ガイド描画用に、現在の衛星の位置・向き・主星方向をまとめて返す。
    getGuideData(parentId) {
      const list = groups.get(parentId) ?? [];
      return list.map(model => ({
        id: model.body.id,
        body: model.body,
        parentId: model.body.parentId,
        au: model.au.clone(),
        basis: model.basis.clone(),
        axis: model.axis.clone(),
        radius: model.radius,
        position: model.surface.position.clone(),
        quaternion: model.surface.quaternion.clone(),
        parentAu: model.parent.au.clone(),
      }));
    },
    dispose() {
      disposed = true;
      cap?.dispose?.();
      showMap();
      sphere.dispose();
      lowSphere.dispose();
      for (const geometry of rockGeometries) geometry.dispose();
      for (const { surface, haze } of models) {
        if (haze) haze.material.dispose();
        scene.remove(surface);
        surface.material.dispose();
      }
    },
  };
}
