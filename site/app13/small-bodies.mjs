// 準惑星（ケレス・冥王星）とハレー彗星の 3D 描画。
// 位置計算は small-bodies-data.mjs の純粋関数に任せ、ここでは Three.js の
// メッシュ・高精細テクスチャ・シェーダー・粒子へ変換する。
import * as THREE from 'three';
import { SCENE_UNITS_PER_AU, sceneRadius } from './bodies.mjs?v=20261206-interplanetary';
import {
  ASTEROID_BELT_COUNTS, SMALL_BODIES, computeCometTailState,
  generateAsteroidBeltSeeds, sampleSmallBodyOrbit, smallBodyPositionAt,
} from './small-bodies-data.mjs?v=20261206-interplanetary';

const up = new THREE.Vector3(0, 1, 0);
const TAU = Math.PI * 2;

// 小惑星帯の粒を GPU で公転させる。日数だけを毎フレーム渡す。
const beltVertex = /* glsl */`
  attribute float beltA;
  attribute float beltE;
  attribute float beltSpeed;
  attribute float beltAngle;
  attribute float beltInc;
  attribute float beltSize;
  attribute float beltShade;
  uniform float uDays;
  uniform float uUnits;
  uniform float uPixel;
  varying float vShade;
  void main() {
    float m = beltAngle + beltSpeed * uDays;
    // 低離心率向けの近似解。帯の見た目には十分な精度。
    float e = m + beltE * sin(m) * (1.0 + beltE * cos(m));
    float x = beltA * (cos(e) - beltE);
    float z = beltA * sqrt(max(0.0, 1.0 - beltE * beltE)) * sin(e);
    float ci = cos(beltInc);
    float si = sin(beltInc);
    vec3 p = vec3(x, z * si, z * ci) * uUnits;
    vec4 mv = modelViewMatrix * vec4(p, 1.0);
    gl_Position = projectionMatrix * mv;
    gl_PointSize = clamp(beltSize * uPixel * (260.0 / max(1.0, -mv.z)), 1.0, 7.0);
    vShade = beltShade;
  }`;

const beltFragment = /* glsl */`
  varying float vShade;
  void main() {
    vec2 c = gl_PointCoord - 0.5;
    float d = length(c);
    if (d > 0.5) discard;
    float a = smoothstep(0.5, 0.04, d);
    vec3 color = mix(vec3(0.46, 0.42, 0.36), vec3(0.86, 0.76, 0.57), vShade);
    gl_FragColor = vec4(color, a * 0.62);
  }`;

// 小天体表面のシェーダー。テクスチャと法線マップを優先し、読込前は手続き描画へフォールバックする。
const bodyFragment = /* glsl */`
  varying vec3 vWorld, vNormal, vLocal, vView, vPoleView;
  varying vec2 vUv;
  uniform int uBody;
  uniform vec3 uSunPosition, uTint;
  uniform sampler2D uMap, uNormalMap;
  uniform float uHasMap, uHasNormalMap, uNormalStrength;

  vec3 perturbSmallNormal(vec3 localP, vec3 viewN, vec2 uv, float strength) {
    vec3 mapN = texture2D(uNormalMap, uv).xyz * 2.0 - 1.0;
    mapN.xy *= strength;
    vec3 viewT = cross(viewN, normalize(vPoleView));
    float tLen = length(viewT);
    if (tLen < 0.002) return viewN;
    viewT /= tLen;
    vec3 viewB = normalize(cross(viewN, viewT));
    float polarFade = smoothstep(0.995, 0.92, abs(localP.y));
    return normalize(viewN + (viewT * mapN.x + viewB * mapN.y) * polarFade);
  }

  void main() {
    vec3 p = normalize(vLocal);
    vec3 nGeo = normalize(vNormal);
    vec3 n = uHasNormalMap > 0.5 ? perturbSmallNormal(p, nGeo, vUv, uNormalStrength) : nGeo;
    vec3 light = normalize(mat3(viewMatrix) * (uSunPosition - vWorld));
    float dayGeo = dot(nGeo, light);
    float day = max(0.0, mix(dayGeo, dot(n, light), smoothstep(-0.06, 0.16, dayGeo)));
    float fres = pow(1.0 - max(dot(nGeo, normalize(vView)), 0.0), 3.0);
    vec3 base;

    if (uHasMap > 0.5) {
      base = texture2D(uMap, vUv).rgb;
      if (uBody == 1) {
        // 冥王星：薄い窒素大気の青いリム散乱を重ねる
        base += vec3(0.20, 0.46, 0.92) * fres * 0.34 * smoothstep(-0.18, 0.45, dayGeo);
      } else if (uBody == 2) {
        // ハレー彗星：暗い炭質核の太陽側に淡い青白のガス噴出を重ねる
        base *= 0.42;
        vec3 jetDir = normalize(vec3(1.0, 0.12, 0.10));
        float jet = smoothstep(0.42, 0.02, distance(p, jetDir));
        base += vec3(0.50, 0.72, 0.95) * jet * (0.20 + 0.34 * day);
      }
    } else {
      float mottle = 0.5 * noise(p * 7.0) + 0.3 * noise(p * 19.0) + 0.2 * noise(p * 41.0);
      if (uBody == 0) {
        base = mix(vec3(0.16, 0.15, 0.14), vec3(0.44, 0.41, 0.35), mottle);
        float craters = smoothstep(0.62, 0.92, noise(p * 23.0));
        base *= 1.0 - 0.28 * craters;
        vec3 spotA = normalize(vec3(-0.24, 0.18, 0.95));
        vec3 spotB = normalize(vec3(0.30, -0.10, 0.95));
        float bright = smoothstep(0.17, 0.0, distance(p, spotA)) + 0.7 * smoothstep(0.09, 0.0, distance(p, spotB));
        base = mix(base, vec3(0.93, 0.91, 0.85), clamp(bright, 0.0, 1.0));
      } else if (uBody == 1) {
        base = mix(vec3(0.52, 0.33, 0.25), vec3(0.82, 0.72, 0.60), mottle);
        vec2 h = vec2(p.x * 1.55 + 0.02, p.y * 1.55 - 0.06);
        float heart = pow(h.x * h.x + h.y * h.y - 0.30, 3.0) - h.x * h.x * h.y * h.y * h.y * 0.85;
        float plain = smoothstep(0.0, -0.03, heart) * smoothstep(-0.25, 0.25, p.z);
        base = mix(base, vec3(0.94, 0.90, 0.82), plain);
        float dark = smoothstep(0.55, 0.95, mottle) * smoothstep(0.0, 0.4, -p.z);
        base = mix(base, vec3(0.20, 0.13, 0.12), dark * 0.75);
        base += vec3(0.22, 0.42, 0.78) * fres * 0.30 * smoothstep(-0.2, 0.4, dayGeo);
      } else {
        base = vec3(0.030, 0.028, 0.032) * (0.70 + 0.60 * mottle);
        vec3 jetDir = normalize(vec3(1.0, 0.12, 0.10));
        float jet = smoothstep(0.42, 0.02, distance(p, jetDir));
        base += vec3(0.55, 0.75, 0.95) * jet * (0.25 + 0.35 * day);
      }
    }

    float shade = 0.018 + 1.02 * pow(day, 0.78);
    gl_FragColor = vec4(base * shade, 1.0);
    #include <tonemapping_fragment>
    #include <colorspace_fragment>
  }`;

const bodyVertex = /* glsl */`
  varying vec3 vWorld, vNormal, vLocal, vView, vPoleView;
  varying vec2 vUv;
  void main() {
    vUv = uv;
    vLocal = position;
    vWorld = (modelMatrix * vec4(position, 1.0)).xyz;
    vNormal = normalize(normalMatrix * normal);
    vPoleView = normalize(normalMatrix * vec3(0.0, 1.0, 0.0));
    vec4 view = modelViewMatrix * vec4(position, 1.0);
    vView = -view.xyz;
    gl_Position = projectionMatrix * view;
  }`;

const plutoAirFragment = /* glsl */`
  varying vec3 vWorld;
  uniform vec3 uSunPosition, uCenter;
  uniform float uRadius, uShellScale;
  void main() {
    vec3 D = normalize(vWorld - cameraPosition);
    vec3 oc = uCenter - cameraPosition;
    float tca = dot(oc, D);
    vec3 Q = cameraPosition + D * tca - uCenter;
    float b = length(Q) / max(uRadius, 1e-5);
    float h = clamp((b - 1.0) / max(uShellScale - 1.0, 0.005), 0.0, 1.0);
    float glow = exp(-h * 4.5) * (1.0 - smoothstep(0.66, 1.0, h));
    vec3 sunDir = normalize(uSunPosition - uCenter);
    float lit = 0.08 + 0.92 * smoothstep(-0.28, 0.48, dot(normalize(Q), sunDir));
    gl_FragColor = vec4(vec3(0.24, 0.58, 1.0), glow * lit * 0.56);
    #include <tonemapping_fragment>
    #include <colorspace_fragment>
  }`;

const noiseBlock = /* glsl */`
  float hash(vec3 p) {
    p = fract(p * 0.3183099 + vec3(0.11, 0.29, 0.47));
    p *= 17.0;
    return fract(p.x * p.y * p.z * (p.x + p.y + p.z));
  }
  float noise(vec3 p) {
    vec3 g = floor(p), f = fract(p);
    f = f * f * (3.0 - 2.0 * f);
    return mix(mix(mix(hash(g), hash(g + vec3(1,0,0)), f.x),
      mix(hash(g + vec3(0,1,0)), hash(g + vec3(1,1,0)), f.x), f.y),
      mix(mix(hash(g + vec3(0,0,1)), hash(g + vec3(1,0,1)), f.x),
      mix(hash(g + vec3(0,1,1)), hash(g + vec3(1,1,1)), f.x), f.y), f.z);
  }`;

// 尾のリボン。根元を滑らかに立ち上げ、先端で消す。
const tailVertex = /* glsl */`
  varying vec2 vUv;
  varying vec3 vNormal, vView;
  void main() {
    vUv = uv;
    vNormal = normalize(normalMatrix * normal);
    vView = -(modelViewMatrix * vec4(position, 1.0)).xyz;
    gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
  }`;

const tailFragment = /* glsl */`
  varying vec2 vUv;
  varying vec3 vNormal, vView;
  uniform vec3 uColor;
  uniform float uOpacity;
  void main() {
    float edge = pow(max(0.0, sin(vUv.x * 3.14159265)), 2.2);
    float fade = smoothstep(0.0, 0.14, vUv.y) * pow(1.0 - vUv.y, 1.85);
    float viewSoft = pow(abs(dot(normalize(vNormal), normalize(vView))), 0.85);
    gl_FragColor = vec4(uColor, edge * fade * viewSoft * uOpacity);
  }`;

const comaVertex = /* glsl */`
  varying vec3 vNormal, vView;
  void main() {
    vNormal = normalize(normalMatrix * normal);
    vec4 view = modelViewMatrix * vec4(position, 1.0);
    vView = -view.xyz;
    gl_Position = projectionMatrix * view;
  }`;

const comaFragment = /* glsl */`
  varying vec3 vNormal, vView;
  uniform vec3 uColor;
  uniform float uOpacity;
  void main() {
    float core = pow(max(0.0, dot(normalize(vNormal), normalize(vView))), 3.0);
    gl_FragColor = vec4(uColor, core * uOpacity);
  }`;

const smoothstep = (edge0, edge1, x) => {
  const t = Math.min(1, Math.max(0, (x - edge0) / (edge1 - edge0)));
  return t * t * (3 - 2 * t);
};

function markerTexture() {
  if (typeof document === 'undefined') return null;
  const canvas = document.createElement('canvas');
  canvas.width = canvas.height = 64;
  const ctx = canvas.getContext('2d');
  if (!ctx) return null;
  const gradient = ctx.createRadialGradient(32, 32, 0, 32, 32, 32);
  gradient.addColorStop(0, 'rgba(255,255,255,1)');
  gradient.addColorStop(0.35, 'rgba(255,255,255,0.72)');
  gradient.addColorStop(1, 'rgba(255,255,255,0)');
  ctx.fillStyle = gradient;
  ctx.fillRect(0, 0, 64, 64);
  const texture = new THREE.CanvasTexture(canvas);
  texture.colorSpace = THREE.SRGBColorSpace;
  return texture;
}

// ハレーの核をいびつな形へ変形する。
function potatoGeometry(shape) {
  const geometry = new THREE.SphereGeometry(1, 40, 28);
  const position = geometry.attributes.position;
  const v = new THREE.Vector3();
  for (let index = 0; index < position.count; index++) {
    v.fromBufferAttribute(position, index);
    const form = 1
      + 0.17 * Math.sin(3.1 * v.x + 2.3 * v.y + 1.7)
        * Math.sin(2.7 * v.z - 1.4 * v.y)
      + 0.09 * Math.sin(5.3 * v.y + 4.1 * v.z);
    position.setXYZ(index, v.x * form * shape[0], v.y * form * shape[1], v.z * form * shape[2]);
  }
  geometry.computeVertexNormals();
  return geometry;
}

function createSurface(body, index, sunPosition, rootPosition) {
  const custom = body.id === 'halley' ? potatoGeometry(body.shape) : new THREE.SphereGeometry(1, 56, 38);
  const shape = body.shape;
  const material = new THREE.ShaderMaterial({
    vertexShader: bodyVertex,
    fragmentShader: `${noiseBlock}\n${bodyFragment}`,
    uniforms: {
      uBody: { value: index },
      uSunPosition: { value: sunPosition },
      uTint: { value: new THREE.Color(body.color) },
      uMap: { value: null },
      uHasMap: { value: 0 },
      uNormalMap: { value: null },
      uHasNormalMap: { value: 0 },
      uNormalStrength: { value: body.id === 'halley' ? 1.25 : 1.05 },
    },
  });
  const mesh = new THREE.Mesh(custom, material);
  const radius = sceneRadius(body);
  if (body.id === 'halley') mesh.scale.setScalar(radius);
  else mesh.scale.set(shape[0] * radius, shape[1] * radius * (1 - (body.oblateness || 0)), shape[2] * radius);
  let haze = null;
  if (body.id === 'pluto') {
    haze = new THREE.Mesh(custom, new THREE.ShaderMaterial({
      vertexShader: bodyVertex,
      fragmentShader: plutoAirFragment,
      transparent: true,
      depthWrite: false,
      side: THREE.BackSide,
      blending: THREE.AdditiveBlending,
      uniforms: {
        uSunPosition: { value: sunPosition },
        uCenter: { value: rootPosition },
        uRadius: { value: radius },
        uShellScale: { value: 1.062 },
      },
    }));
    haze.scale.copy(mesh.scale).multiplyScalar(1.062);
    haze.renderOrder = 3;
  }
  return { mesh, geometry: custom, haze };
}

function createTail(color, widthRatio) {
  const group = new THREE.Group();
  const geometry = new THREE.PlaneGeometry(1, 1);
  const position = geometry.attributes.position;
  for (let index = 0; index < position.count; index++) {
    const y = position.getY(index);
    const x = position.getX(index);
    // 根元は細く、先端へ向かって広がる台形に整える。
    const scale = y > 0.5 ? 1.7 : y < 0.5 ? 0.28 : 1;
    position.setX(index, x * scale);
  }
  position.needsUpdate = true;
  geometry.computeVertexNormals();
  geometry.translate(0, 0.5, 0);
  const material = new THREE.ShaderMaterial({
    vertexShader: tailVertex,
    fragmentShader: tailFragment,
    transparent: true,
    depthWrite: false,
    side: THREE.DoubleSide,
    blending: THREE.AdditiveBlending,
    uniforms: {
      uColor: { value: new THREE.Color(color) },
      uOpacity: { value: 0 },
    },
  });
  // 60° 間隔の 3 枚で、どの方向からも紙の断面が見えにくい立体感を出す。
  for (let index = 0; index < 3; index++) {
    const mesh = new THREE.Mesh(geometry, material);
    mesh.rotation.y = (Math.PI / 3) * index;
    group.add(mesh);
  }
  return { group, geometry, material, widthRatio };
}

function createComa() {
  const geometry = new THREE.SphereGeometry(1, 24, 18);
  const material = new THREE.ShaderMaterial({
    vertexShader: comaVertex,
    fragmentShader: comaFragment,
    transparent: true,
    depthWrite: false,
    blending: THREE.AdditiveBlending,
    uniforms: {
      uColor: { value: new THREE.Color('#bfe9ff') },
      uOpacity: { value: 0 },
    },
  });
  return { mesh: new THREE.Mesh(geometry, material), geometry, material };
}

export function createSmallBodies(scene, tracks, sunPosition) {
  const group = new THREE.Group();
  scene.add(group);
  let visible = false;
  let beltOn = true;
  let orbitsOn = true;
  let lastEphemerisOn = false;
  const orbitGroup = new THREE.Group();
  orbitGroup.userData.fixedOpacity = true;
  tracks.add(orbitGroup);

  // ---- 小惑星帯 ----
  const seeds = generateAsteroidBeltSeeds(ASTEROID_BELT_COUNTS.ultra);
  const beltGeometry = new THREE.BufferGeometry();
  const count = seeds.length;
  const positions = new Float32Array(count * 3);
  const beltA = new Float32Array(count);
  const beltE = new Float32Array(count);
  const beltSpeed = new Float32Array(count);
  const beltAngle = new Float32Array(count);
  const beltInc = new Float32Array(count);
  const beltSize = new Float32Array(count);
  const beltShade = new Float32Array(count);
  seeds.forEach((seed, index) => {
    positions[index * 3] = seed.a * SCENE_UNITS_PER_AU;
    beltA[index] = seed.a;
    beltE[index] = seed.e;
    beltSpeed[index] = seed.angularSpeed;
    beltAngle[index] = seed.angle0;
    beltInc[index] = seed.incRad;
    beltSize[index] = seed.size;
    beltShade[index] = seed.shade;
  });
  beltGeometry.setAttribute('position', new THREE.BufferAttribute(positions, 3));
  beltGeometry.setAttribute('beltA', new THREE.BufferAttribute(beltA, 1));
  beltGeometry.setAttribute('beltE', new THREE.BufferAttribute(beltE, 1));
  beltGeometry.setAttribute('beltSpeed', new THREE.BufferAttribute(beltSpeed, 1));
  beltGeometry.setAttribute('beltAngle', new THREE.BufferAttribute(beltAngle, 1));
  beltGeometry.setAttribute('beltInc', new THREE.BufferAttribute(beltInc, 1));
  beltGeometry.setAttribute('beltSize', new THREE.BufferAttribute(beltSize, 1));
  beltGeometry.setAttribute('beltShade', new THREE.BufferAttribute(beltShade, 1));
  const beltMaterial = new THREE.ShaderMaterial({
    vertexShader: beltVertex,
    fragmentShader: beltFragment,
    transparent: true,
    depthWrite: false,
    uniforms: {
      uDays: { value: 0 },
      uUnits: { value: SCENE_UNITS_PER_AU },
      uPixel: { value: 1 },
    },
  });
  const beltPoints = new THREE.Points(beltGeometry, beltMaterial);
  beltPoints.userData.fixedOpacity = true;
  beltPoints.frustumCulled = false;
  tracks.add(beltPoints);

  function setQuality(level) {
    const requested = ASTEROID_BELT_COUNTS[level] ?? 1000;
    beltGeometry.setDrawRange(0, Math.min(count, requested));
  }
  setQuality(3);

  // ---- 軌道線 ----
  const orbitMaterials = [];
  const orbitLineByBody = new Map();
  for (const body of SMALL_BODIES) {
    const points = sampleSmallBodyOrbit(body, 280).map(([x, y, z]) => new THREE.Vector3(
      x * SCENE_UNITS_PER_AU, y * SCENE_UNITS_PER_AU, z * SCENE_UNITS_PER_AU,
    ));
    const material = new THREE.LineBasicMaterial({
      color: new THREE.Color(body.id === 'ceres' ? '#d8b98a' : body.id === 'pluto' ? '#b8a8e8' : '#6fdcff'),
      transparent: true,
      opacity: 0.42,
      depthWrite: false,
    });
    const line = new THREE.LineLoop(new THREE.BufferGeometry().setFromPoints(points), material);
    line.userData.fixedOpacity = true;
    orbitGroup.add(line);
    orbitMaterials.push(material);
    orbitLineByBody.set(body.id, line);
  }

  // ---- 3 天体のモデル ----
  const markers = markerTexture();
  const models = SMALL_BODIES.map((data, index) => {
    const body = { ...data, spin: data.spinHours / 24, flatten: data.oblateness || 0 };
    const root = new THREE.Group();
    const axial = new THREE.Group();
    const { mesh: surface, geometry, haze } = createSurface(body, index, sunPosition, root.position);
    axial.add(surface);
    if (haze) axial.add(haze);

    // 軌道面の向きを 2 点の外積から求める。
    const orbitalNormal = new THREE.Vector3(0, 1, 0);
    const p0 = new THREE.Vector3().fromArray(sampleSmallBodyOrbit(body, 8)[0]);
    const p1 = new THREE.Vector3().fromArray(sampleSmallBodyOrbit(body, 8)[2]);
    const cross = new THREE.Vector3().crossVectors(p0, p1);
    if (cross.lengthSq() > 1e-12) orbitalNormal.copy(cross).normalize();
    axial.quaternion.setFromUnitVectors(up, orbitalNormal);
    axial.rotateZ((body.tilt || 0) * Math.PI / 180);
    const axis = new THREE.Vector3(0, 1, 0).applyQuaternion(axial.quaternion);
    root.add(axial);

    const radius = sceneRadius(body);
    const shapeMax = Math.max(...body.shape);
    const viewingRadius = radius * shapeMax * 1.04;
    const model = {
      body, root, axial, surface, haze, radius, viewingRadius, axis, orbitalNormal,
      position: root.position, au: new THREE.Vector3(), isSmallBody: true,
      geometry, marker: null, comet: null,
    };

    if (markers) {
      const material = new THREE.SpriteMaterial({
        map: markers, color: new THREE.Color(body.accent || body.color),
        transparent: true, depthWrite: false, blending: THREE.AdditiveBlending,
        opacity: 0,
      });
      const sprite = new THREE.Sprite(material);
      sprite.scale.setScalar(1);
      root.add(sprite);
      model.marker = sprite;
    }

    if (body.id === 'halley') {
      const coma = createComa();
      root.add(coma.mesh);
      const ion = createTail('#a8e8ff', 0.05);
      const dust = createTail('#f6dfa0', 0.11);
      root.add(ion.group, dust.group);
      model.comet = {
        coma, ion, dust, prevAU: null,
        tailState: computeCometTailState([1, 0, 0]),
      };
    }

    group.add(root);
    return model;
  });

  group.visible = false;
  for (const model of models) model.root.visible = false;
  beltPoints.visible = false;

  const tmpDir = new THREE.Vector3();
  const clamp01 = value => Math.min(1, Math.max(0, value));

  const loader = new THREE.TextureLoader();
  const loadedTextures = [];
  let mapsRequested = false;
  let disposed = false;

  function requestMaps() {
    if (mapsRequested || disposed) return;
    mapsRequested = true;
    for (const model of models) {
      const id = model.body.id;
      loader.load(new URL(`./textures/small-bodies/${id}.webp`, import.meta.url).href, texture => {
        if (disposed) { texture.dispose(); return; }
        texture.colorSpace = THREE.SRGBColorSpace;
        texture.wrapS = THREE.RepeatWrapping;
        loadedTextures.push(texture);
        const u = model.surface.material.uniforms;
        u.uMap.value = texture;
        u.uHasMap.value = 1;
      });
      loader.load(new URL(`./textures/small-bodies/${id}-normal.webp`, import.meta.url).href, texture => {
        if (disposed) { texture.dispose(); return; }
        texture.colorSpace = THREE.NoColorSpace;
        texture.wrapS = THREE.RepeatWrapping;
        loadedTextures.push(texture);
        const u = model.surface.material.uniforms;
        u.uNormalMap.value = texture;
        u.uHasNormalMap.value = 1;
      });
    }
  }

  function setVisible(on, opts = {}) {
    visible = Boolean(on);
    if (visible) requestMaps();
    if (opts.belt !== undefined) beltOn = Boolean(opts.belt);
    if (opts.orbits !== undefined) orbitsOn = Boolean(opts.orbits);
    group.visible = visible;
    for (const model of models) model.root.visible = visible;
    beltPoints.visible = visible && beltOn;
    orbitGroup.visible = visible && orbitsOn && !opts.geocentric;
    return { visible, belt: beltOn, orbits: orbitsOn };
  }

  function place(days, spinDays, cameraAU, orbitOpacity, ephemerisOn = false, geocentricOn = false) {
    lastEphemerisOn = ephemerisOn;
    const opacity = clamp01(orbitOpacity);
    beltMaterial.uniforms.uDays.value = days;
    for (const material of orbitMaterials) material.opacity = 0.42 * (0.25 + 0.75 * opacity);
    orbitGroup.visible = visible && orbitsOn && !geocentricOn;
    beltPoints.visible = visible && beltOn;

    for (const model of models) {
      const { body } = model;
      const au = smallBodyPositionAt(body, days, ephemerisOn);
      model.au.fromArray(au);
      model.position.copy(model.au).sub(cameraAU).multiplyScalar(SCENE_UNITS_PER_AU);
      const spinTurns = (spinDays / Math.abs(body.spin || 1)) % 1;
      model.surface.rotation.y = (body.spinHours < 0 ? -1 : 1) * spinTurns * TAU;
      model.axis.set(0, 1, 0).applyQuaternion(model.axial.quaternion);
      if (model.comet) {
        const comet = model.comet;
        const prev = comet.prevAU;
        comet.tailState = computeCometTailState(au, prev ? [prev.x, prev.y, prev.z] : null);
        comet.prevAU = new THREE.Vector3(au[0], au[1], au[2]);
      }
    }
  }

  function updateEffects(time, camera) {
    const cameraScene = camera.position;
    for (const model of models) {
      const camDist = cameraScene.distanceTo(model.position);
      if (model.marker) {
        const far = camDist > model.viewingRadius * 600;
        const fade = smoothstep(model.viewingRadius * 600, model.viewingRadius * 2400, camDist);
        model.marker.material.opacity = visible && far ? 0.85 * fade : 0;
        model.marker.visible = model.marker.material.opacity > 0.01;
        model.marker.scale.setScalar(Math.max(1e-4, camDist * 0.006));
      }
      if (!model.comet) continue;
      const comet = model.comet;
      const state = comet.tailState;
      const active = state.active && visible;
      const activity = clamp01(state.activity);
      const ratio = camDist / Math.max(1e-9, model.viewingRadius);
      // 接近時は核のスケール、真上ビューでは AU スケールの尾へ滑らかに切り替える。
      const macro = smoothstep(14, 220, ratio);
      const ionMacro = state.ionLengthAU * SCENE_UNITS_PER_AU;
      const dustMacro = state.dustLengthAU * SCENE_UNITS_PER_AU;
      const ionNear = model.viewingRadius * THREE.MathUtils.lerp(80, 35, clamp01(1 - ratio / 14));
      const ionLength = THREE.MathUtils.lerp(ionNear, ionMacro, macro);
      const ionOpacity = active
        ? THREE.MathUtils.lerp(0.18 + 0.18 * activity, 0.62 + 0.32 * activity, macro)
        : 0;
      const ionDir = tmpDir.fromArray(state.antiSolarDir);
      if (ionDir.lengthSq() < 1e-12) ionDir.set(1, 0, 0);
      ionDir.normalize();
      comet.ion.group.quaternion.setFromUnitVectors(up, ionDir);
      comet.ion.group.scale.set(ionLength * comet.ion.widthRatio, ionLength, 1);
      comet.ion.material.uniforms.uOpacity.value = ionOpacity;

      const dustLength = THREE.MathUtils.lerp(ionNear * 0.78, dustMacro, macro);
      const dustDir = tmpDir.fromArray(state.dustDir);
      if (dustDir.lengthSq() < 1e-12) dustDir.set(1, 0, 0);
      dustDir.normalize();
      comet.dust.group.quaternion.setFromUnitVectors(up, dustDir);
      comet.dust.group.scale.set(dustLength * comet.dust.widthRatio, dustLength, 1);
      comet.dust.material.uniforms.uOpacity.value = active
        ? THREE.MathUtils.lerp(0.12 + 0.14 * activity, 0.32 + 0.28 * activity, macro)
        : 0;

      const comaScale = model.viewingRadius * (1.4 + 1.8 * activity) * (1 + 0.04 * Math.sin(time * 0.8));
      comet.coma.mesh.scale.setScalar(Math.max(model.viewingRadius * 1.05, comaScale));
      comet.coma.material.uniforms.uOpacity.value = active
        ? THREE.MathUtils.lerp(0.24 + 0.18 * activity, 0.32 + 0.25 * activity, macro)
        : 0;
      comet.coma.mesh.visible = active;
      comet.ion.group.visible = active;
      comet.dust.group.visible = active;
    }
  }

  function getState() {
    const halley = models.find(model => model.body.id === 'halley');
    const state = halley?.comet?.tailState;
    return {
      visible,
      belt: beltOn,
      orbits: orbitsOn,
      count: models.length,
      beltCount: beltGeometry.drawRange.count,
      halley: state ? {
        distanceAU: state.r,
        statusLabel: state.statusLabel,
        activity: state.activity,
        active: state.active,
      } : null,
    };
  }

  function dispose() {
    disposed = true;
    for (const texture of loadedTextures) texture.dispose();
    loadedTextures.length = 0;
    for (const model of models) {
      scene.remove(model.root);
      model.surface.material.dispose();
      if (model.haze) model.haze.material.dispose();
      model.geometry.dispose();
      if (model.marker) model.marker.material.dispose();
      if (model.comet) {
        model.comet.coma.geometry.dispose();
        model.comet.coma.material.dispose();
        for (const tail of [model.comet.ion, model.comet.dust]) {
          tail.geometry.dispose();
          tail.material.dispose();
        }
      }
    }
    markers?.dispose();
    tracks.remove(beltPoints);
    tracks.remove(orbitGroup);
    beltGeometry.dispose();
    beltMaterial.dispose();
    orbitGroup.children.forEach(line => {
      line.geometry.dispose();
      line.material.dispose();
    });
    scene.remove(group);
  }

  return {
    models,
    setVisible,
    place,
    updateEffects,
    setQuality,
    getState,
    dispose,
    positionAt(model, days, ephemerisOn, out) {
      return out.fromArray(smallBodyPositionAt(model.body, days, ephemerisOn));
    },
    get ephemerisOn() { return lastEphemerisOn; },
  };
}
