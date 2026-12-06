// 真上ビュー用の 3D 演出。太陽を中心に広がる光速パルスと、
// ケプラー第2法則（面積速度一定）の扇形を描く。Three.js に依存する描画層。
import * as THREE from 'three';
import { SCENE_UNITS_PER_AU } from './bodies.mjs?v=20261206-interplanetary';
import {
  LIGHT_PULSE_MAX_AU, computeKeplerSectors, computeLiveKeplerSector,
} from './light-travel.mjs?v=20261206-interplanetary';
import {
  geocentricPresetFor, sampleGeocentricSunOrbit, sampleGeocentricTrail,
} from './geocentric-orbits.mjs?v=20261206-interplanetary';

const PULSE_SEGMENTS = 128;
// 地球中心の軌跡バッファ。GC を避けるため最大点数を固定して再利用する。
const GEOCENTRIC_TRAIL_MAX = 960;
// 固定基準の2扇形。近日点はゴールド、遠日点はシアンで淡く敷く。
const REFERENCE_STYLE = Object.freeze({
  perihelion: { color: '#ffbe6b', fill: 0.14, line: 0.52 },
  aphelion: { color: '#6ce5ff', fill: 0.14, line: 0.52 },
});
// 「今の扇形」は惑星に追従して毎フレーム伸縮する主役。明るいホワイトゴールド。
const LIVE_STEPS = 28;
const LIVE_COLOR = '#ffe29a';
const LIVE_FILL = 0.44;
const LIVE_LINE = 0.98;

export function createOverviewEffects() {
  const group = new THREE.Group();
  group.name = 'overview-effects';

  // 光速パルス: XZ 平面のリング＋内側の淡いハロー帯。
  const pulseGroup = new THREE.Group();
  pulseGroup.visible = false;
  const ringPoints = [];
  for (let i = 0; i < PULSE_SEGMENTS; i++) {
    const angle = (i / PULSE_SEGMENTS) * Math.PI * 2;
    ringPoints.push(new THREE.Vector3(Math.cos(angle), 0, Math.sin(angle)));
  }
  const ringGeometry = new THREE.BufferGeometry().setFromPoints(ringPoints);
  const ringMaterial = new THREE.LineBasicMaterial({
    color: '#bdf4ff', transparent: true, opacity: 0.9,
    depthWrite: false, blending: THREE.AdditiveBlending,
  });
  const ring = new THREE.LineLoop(ringGeometry, ringMaterial);
  ring.renderOrder = 6;
  const haloGeometry = new THREE.RingGeometry(0.9, 1.06, PULSE_SEGMENTS, 1);
  const haloMaterial = new THREE.MeshBasicMaterial({
    color: '#ffe2ae', transparent: true, opacity: 0.22, depthWrite: false,
    side: THREE.DoubleSide, blending: THREE.AdditiveBlending,
  });
  const halo = new THREE.Mesh(haloGeometry, haloMaterial);
  halo.rotation.x = -Math.PI / 2;
  halo.renderOrder = 5;
  pulseGroup.add(halo, ring);
  group.add(pulseGroup);

  // ケプラー第2法則: 動かない固定基準（近日点・遠日点の2扇形）と、
  // 惑星にピッタリ追従して毎フレーム伸縮する「今の扇形」を重ねる。
  const keplerGroup = new THREE.Group();
  keplerGroup.visible = false;
  // world.mjs の軌道線の不透明度ループに巻き込まれないよう保護する。
  keplerGroup.userData.fixedOpacity = true;
  group.userData.fixedOpacity = true;
  const referenceGroup = new THREE.Group();
  referenceGroup.userData.fixedOpacity = true;
  const liveGroup = new THREE.Group();
  liveGroup.userData.fixedOpacity = true;
  keplerGroup.add(referenceGroup, liveGroup);
  group.add(keplerGroup);
  let keplerBody = '';
  let referenceReady = false;

  // 「今の扇形」: 頂点バッファを事前確保し、毎フレーム書き換える（GC なし）。
  const liveVertexCount = LIVE_STEPS + 2;
  const livePositions = new Float32Array(liveVertexCount * 3);
  const liveFillGeometry = new THREE.BufferGeometry();
  liveFillGeometry.setAttribute('position', new THREE.BufferAttribute(livePositions, 3));
  const liveIndices = [];
  for (let k = 1; k <= LIVE_STEPS; k++) liveIndices.push(0, k, k + 1);
  liveFillGeometry.setIndex(liveIndices);
  const liveLineGeometry = new THREE.BufferGeometry();
  liveLineGeometry.setAttribute('position', new THREE.BufferAttribute(livePositions, 3));
  const liveMaterial = new THREE.MeshBasicMaterial({
    color: LIVE_COLOR, transparent: true, opacity: LIVE_FILL,
    depthWrite: false, side: THREE.DoubleSide,
  });
  const liveFill = new THREE.Mesh(liveFillGeometry, liveMaterial);
  liveFill.renderOrder = 5;
  liveFill.frustumCulled = false;
  liveFill.userData.fixedOpacity = true;
  const liveLineMaterial = new THREE.LineBasicMaterial({
    color: LIVE_COLOR, transparent: true, opacity: LIVE_LINE, depthWrite: false,
  });
  const liveOutline = new THREE.LineLoop(liveLineGeometry, liveLineMaterial);
  liveOutline.renderOrder = 6;
  liveOutline.frustumCulled = false;
  liveOutline.userData.fixedOpacity = true;
  liveGroup.add(liveFill, liveOutline);

  // ---- 地球中心（天動説視点）の軌跡 ----
  // 専用グループは world.mjs が地球の現在位置へ配置する。中身は地球を原点とした
  // 座標 [AU] を SCENE_UNITS_PER_AU 倍したもの。
  const geocentricGroup = new THREE.Group();
  geocentricGroup.name = 'geocentric-orbits';
  geocentricGroup.visible = false;
  geocentricGroup.userData.fixedOpacity = true;

  // 地球マーカー: 中心を示す小さなシアンのリングと薄い十字。
  const earthMarker = new THREE.Group();
  const markerRadiusAU = 0.045;
  const markerRadius = markerRadiusAU * SCENE_UNITS_PER_AU;
  const markerRing = new THREE.Mesh(
    new THREE.RingGeometry(markerRadius * 0.82, markerRadius, 48, 1),
    new THREE.MeshBasicMaterial({
      color: '#6ce5ff', transparent: true, opacity: 0.52, depthWrite: false,
      side: THREE.DoubleSide, blending: THREE.AdditiveBlending,
    }),
  );
  markerRing.rotation.x = -Math.PI / 2;
  markerRing.renderOrder = 7;
  markerRing.userData.fixedOpacity = true;
  const crossGeometry = new THREE.BufferGeometry();
  crossGeometry.setAttribute('position', new THREE.Float32BufferAttribute([
    -markerRadius * 1.7, 0, 0, markerRadius * 1.7, 0, 0,
    0, 0, -markerRadius * 1.7, 0, 0, markerRadius * 1.7,
  ], 3));
  const markerCross = new THREE.LineSegments(crossGeometry, new THREE.LineBasicMaterial({
    color: '#8fecff', transparent: true, opacity: 0.30, depthWrite: false,
    blending: THREE.AdditiveBlending,
  }));
  markerCross.renderOrder = 7;
  markerCross.userData.fixedOpacity = true;
  earthMarker.add(markerRing, markerCross);
  geocentricGroup.add(earthMarker);

  // 太陽の 1 年円軌道（地球中心）。地球の公転の逆写像なので形は一定。
  const sunOrbitPositions = [];
  for (const point of sampleGeocentricSunOrbit(0).pointsAU) {
    sunOrbitPositions.push(new THREE.Vector3(
      point[0] * SCENE_UNITS_PER_AU, point[1] * SCENE_UNITS_PER_AU, point[2] * SCENE_UNITS_PER_AU,
    ));
  }
  const sunOrbit = new THREE.LineLoop(
    new THREE.BufferGeometry().setFromPoints(sunOrbitPositions),
    new THREE.LineBasicMaterial({
      color: '#ffd98a', transparent: true, opacity: 0.45, depthWrite: false,
      blending: THREE.AdditiveBlending,
    }),
  );
  sunOrbit.renderOrder = 4;
  sunOrbit.userData.fixedOpacity = true;
  geocentricGroup.add(sunOrbit);

  // 注目惑星の軌跡。頂点カラーで古い側を暗く、現在位置を明るく光らせる。
  const trailPositions = new Float32Array(GEOCENTRIC_TRAIL_MAX * 3);
  const trailColors = new Float32Array(GEOCENTRIC_TRAIL_MAX * 3);
  const trailGeometry = new THREE.BufferGeometry();
  const trailPositionAttr = new THREE.BufferAttribute(trailPositions, 3);
  const trailColorAttr = new THREE.BufferAttribute(trailColors, 3);
  trailPositionAttr.setUsage(THREE.DynamicDrawUsage);
  trailColorAttr.setUsage(THREE.DynamicDrawUsage);
  trailGeometry.setAttribute('position', trailPositionAttr);
  trailGeometry.setAttribute('color', trailColorAttr);
  trailGeometry.setDrawRange(0, 0);
  const trailLine = new THREE.Line(trailGeometry, new THREE.LineBasicMaterial({
    vertexColors: true, transparent: true, opacity: 0.96, depthWrite: false,
    blending: THREE.AdditiveBlending,
  }));
  trailLine.renderOrder = 6;
  trailLine.frustumCulled = false;
  trailLine.userData.fixedOpacity = true;
  geocentricGroup.add(trailLine);
  const trailColor = new THREE.Color();

  function updateGeocentricTrail(bodyId, currentDays, trailMode, trailStartDays) {
    const preset = geocentricPresetFor(bodyId);
    const endDays = Number.isFinite(currentDays) ? currentDays : 0;
    const live = trailMode === 'live';
    const startDays = Number.isFinite(trailStartDays) ? trailStartDays : endDays;
    const spanDays = live ? Math.max(0.5, endDays - startDays) : preset.spanDays;
    const steps = live ? 600 : 900;
    const trail = sampleGeocentricTrail(preset.bodyId, endDays, { spanDays, steps });
    const points = trail.pointsAU;
    const count = Math.min(points.length, GEOCENTRIC_TRAIL_MAX);
    const last = Math.max(1, count - 1);
    for (let i = 0; i < count; i++) {
      const point = points[i];
      const offset = i * 3;
      trailPositions[offset] = point[0] * SCENE_UNITS_PER_AU;
      trailPositions[offset + 1] = point[1] * SCENE_UNITS_PER_AU;
      trailPositions[offset + 2] = point[2] * SCENE_UNITS_PER_AU;
      // 始点は 25% の明るさ、終点（現在位置）へ向かって鮮やかに。
      const brightness = 0.25 + 0.75 * (i / last);
      trailColor.set(preset.color).multiplyScalar(brightness);
      trailColors[offset] = trailColor.r;
      trailColors[offset + 1] = trailColor.g;
      trailColors[offset + 2] = trailColor.b;
    }
    trailGeometry.setDrawRange(0, count);
    trailPositionAttr.needsUpdate = true;
    trailColorAttr.needsUpdate = true;
  }

  function setGeocentric({ enabled, bodyId = 'venus', currentDays = 0, trailMode = 'full', trailStartDays = 0 } = {}) {
    const on = Boolean(enabled) && Boolean(bodyId);
    geocentricGroup.visible = on;
    if (!on) return;
    // 中心マーカーはどの拡大率でも同じ見た目の大きさになるよう拡大縮小する。
    const preset = geocentricPresetFor(bodyId);
    earthMarker.scale.setScalar(Math.max(0.55, preset.viewSpanAU * 0.022 / markerRadiusAU));
    updateGeocentricTrail(bodyId, currentDays, trailMode, trailStartDays);
  }

  function clearReference() {
    for (const child of [...referenceGroup.children]) {
      referenceGroup.remove(child);
      child.geometry?.dispose?.();
      child.material?.dispose?.();
    }
    referenceReady = false;
  }

  function clearKepler() {
    clearReference();
    livePositions.fill(0);
    keplerBody = '';
  }

  function sectorPositions(pointsAU) {
    // 太陽中心（原点）を先頭頂点に置き、軌道点列を続けて閉じた扇形を作る。
    const positions = [0, 0, 0];
    for (const point of pointsAU) {
      positions.push(
        point[0] * SCENE_UNITS_PER_AU,
        point[1] * SCENE_UNITS_PER_AU,
        point[2] * SCENE_UNITS_PER_AU,
      );
    }
    return positions;
  }

  // 固定基準: 近日点と遠日点だけを淡く敷く。天体が変わるまで再構築しない。
  function buildReference(bodyId) {
    clearReference();
    const result = computeKeplerSectors(bodyId, 0, { count: 4 });
    keplerBody = bodyId;
    if (!result) return;
    for (const sector of result.sectors) {
      const style = REFERENCE_STYLE[sector.role];
      if (!style) continue;
      const positions = sectorPositions(sector.pointsAU);
      const geometry = new THREE.BufferGeometry();
      geometry.setAttribute('position', new THREE.Float32BufferAttribute(positions, 3));
      const indices = [];
      for (let k = 1; k < sector.pointsAU.length; k++) indices.push(0, k, k + 1);
      geometry.setIndex(indices);
      const mesh = new THREE.Mesh(geometry, new THREE.MeshBasicMaterial({
        color: style.color, transparent: true, opacity: style.fill,
        depthWrite: false, side: THREE.DoubleSide,
      }));
      mesh.renderOrder = 3;
      mesh.userData.fixedOpacity = true;
      referenceGroup.add(mesh);

      const outlineGeometry = new THREE.BufferGeometry();
      outlineGeometry.setAttribute('position', new THREE.Float32BufferAttribute(positions, 3));
      const outline = new THREE.LineLoop(outlineGeometry, new THREE.LineBasicMaterial({
        color: style.color, transparent: true, opacity: style.line, depthWrite: false,
      }));
      outline.renderOrder = 4;
      outline.userData.fixedOpacity = true;
      referenceGroup.add(outline);
    }
    referenceReady = true;
  }

  // 惑星が今まさに掃いている直近の扇形。頂点バッファを直接書き換える。
  function updateLive(bodyId, baseDays) {
    const sector = computeLiveKeplerSector(bodyId, baseDays, { steps: LIVE_STEPS });
    if (!sector) {
      liveGroup.visible = false;
      return;
    }
    liveGroup.visible = true;
    const count = Math.min(sector.pointsAU.length, LIVE_STEPS + 1);
    livePositions[0] = 0;
    livePositions[1] = 0;
    livePositions[2] = 0;
    for (let k = 0; k < count; k++) {
      const p = sector.pointsAU[k];
      const offset = (k + 1) * 3;
      livePositions[offset] = p[0] * SCENE_UNITS_PER_AU;
      livePositions[offset + 1] = p[1] * SCENE_UNITS_PER_AU;
      livePositions[offset + 2] = p[2] * SCENE_UNITS_PER_AU;
    }
    for (let k = count + 1; k < liveVertexCount; k++) {
      const offset = k * 3;
      livePositions[offset] = 0;
      livePositions[offset + 1] = 0;
      livePositions[offset + 2] = 0;
    }
    liveFillGeometry.attributes.position.needsUpdate = true;
    liveLineGeometry.attributes.position.needsUpdate = true;
  }

  function setPulse({ active, radiusAU } = {}) {
    const radius = Number.isFinite(radiusAU) ? Math.max(0, radiusAU) : 0;
    const show = Boolean(active) && radius > 0;
    pulseGroup.visible = show;
    if (!show) return;
    const scale = radius * SCENE_UNITS_PER_AU;
    ring.scale.setScalar(scale);
    halo.scale.setScalar(scale);
    // 遠くへ広がるほど淡く。上限付近で最小の明るさに落ち着かせる。
    const fade = Math.min(1, radius / LIGHT_PULSE_MAX_AU);
    ringMaterial.opacity = 0.92 - 0.42 * fade;
    haloMaterial.opacity = 0.24 - 0.13 * fade;
  }

  function setKepler({ enabled, bodyId = 'mercury', baseDays = 0 } = {}) {
    const on = Boolean(enabled) && Boolean(bodyId);
    keplerGroup.visible = on;
    if (!on) return;
    // 固定基準は天体が変わったときだけ作り直す（時間が経っても動かさない）。
    if (!referenceReady || keplerBody !== bodyId) buildReference(bodyId);
    updateLive(bodyId, Number.isFinite(baseDays) ? baseDays : 0);
  }

  function dispose() {
    clearKepler();
    trailGeometry.dispose();
    trailLine.material.dispose();
    sunOrbit.geometry.dispose();
    sunOrbit.material.dispose();
    markerRing.geometry.dispose();
    markerRing.material.dispose();
    crossGeometry.dispose();
    markerCross.material.dispose();
    liveFillGeometry.dispose();
    liveMaterial.dispose();
    liveLineGeometry.dispose();
    liveLineMaterial.dispose();
    ringGeometry.dispose();
    ringMaterial.dispose();
    haloGeometry.dispose();
    haloMaterial.dispose();
  }

  return { group, geocentricGroup, setPulse, setKepler, setGeocentric, dispose };
}
