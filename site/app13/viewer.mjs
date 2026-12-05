import * as THREE from 'three';
import { SCENE_UNITS_PER_AU } from './bodies.mjs?v=20261205-phase1';
import { makeSky } from './sky.mjs?v=20261205-phase1';
import { createWorld } from './world.mjs?v=20261205-phase1';
import { makeDust } from './dust.mjs?v=20261205-phase1';
import { makePlanetMaps } from './planet-maps.mjs?v=20261205-phase1';
import {
  easedTravel, observationDistance, orbitAngles, orbitDirection, orbitPitchBounds, overheadPose, satelliteTransferPoint, travelDistance,
} from './views.mjs?v=20261205-phase1';
import { comparisonCaption, comparisonDistance, comparisonLayout } from './comparison-layout.mjs?v=20261205-phase1';
import { createEarthComparison } from './comparison.mjs?v=20261205-phase1';
import { approachStreak } from './dust-field.mjs?v=20261205-phase1';
import { CUT_HALF_ANGLE, computeCutYaw, hasInterior, interiorFor, wrapAngle } from './interior-data.mjs?v=20261205-phase1';

const up = new THREE.Vector3(0, 1, 0);
const sunView = new THREE.Vector3(-15, 8.7, 14).normalize();
const lookingDown = new THREE.Quaternion().setFromAxisAngle(new THREE.Vector3(1, 0, 0), -Math.PI / 2);
const qualityNames = ['軽量', '省電力', 'バランス', '高精細'];
const dayFormat = new Intl.NumberFormat('ja-JP', { maximumFractionDigits: 1 });
const ringExtents = { saturn: 2.34, uranus: 2.03 };

export function createViewer($, chart, onContextLost, onObservation, onInteriorChange, onGuidesChange, onGuideLabels) {
  const mission = $('mission'), stage = $('flight-view'), radar = $('radar'), back = $('overview-back');
  const coarse = matchMedia('(pointer: coarse)'), reduced = matchMedia('(prefers-reduced-motion: reduce)');
  const renderer = new THREE.WebGLRenderer({ alpha: false, antialias: true });
  const scene = new THREE.Scene(), skyScene = new THREE.Scene();
  const camera = new THREE.PerspectiveCamera(51, 1, 1, 190000);
  const skyCamera = new THREE.PerspectiveCamera(51, 1, .1, 5200);
  const sky = makeSky(new THREE.Vector3(.22, -.965, -.15).normalize());
  skyScene.add(sky.group);
  renderer.autoClear = false;
  const world = createWorld(scene);
  const dust = makeDust(scene);
  const earthModel = world.models.find(model => model.body.id === 'earth');
  const comparison = createEarthComparison({
    radius: earthModel.radius,
    polarRadius: earthModel.surface.scale.y,
    axis: earthModel.axial.quaternion,
    spin: () => earthModel.surface.rotation.y,
    sunPosition: world.sunPosition,
    anisotropy: renderer.capabilities.getMaxAnisotropy(),
  });
  scene.add(comparison.group);
  const planetMaps = makePlanetMaps(world.models, renderer.capabilities.maxTextureSize, renderer.capabilities.getMaxAnisotropy());
  const aim = new THREE.Vector3(), direction = new THREE.Vector3();
  const sunward = new THREE.Vector3(), flank = new THREE.Vector3(), eye = new THREE.Vector3();
  const cameraAU = new THREE.Vector3(), bodyAU = new THREE.Vector3(), overviewAU = new THREE.Vector3();
  const parentAU = new THREE.Vector3(), arrivalAU = new THREE.Vector3();
  const prevAU = new THREE.Vector3(), stepAU = new THREE.Vector3();
  const currentViewProjection = new THREE.Matrix4(), prevViewProjection = new THREE.Matrix4();
  const relative = new THREE.Vector3(), screen = new THREE.Vector3();
  const targetScene = new THREE.Vector3();
  const viewMatrix = new THREE.Matrix4();
  const aimQuaternion = new THREE.Quaternion();
  let mode = 'overview', visit, orbitOpacity = 1;
  let compareOn = false, compareBlend = 0, compareFade = 0;
  // 内部観察（1/4 カットアウェイ）の状態。blend は開閉のなめらかさ用。
  let interiorOn = false, interiorBlend = 0, interiorYaw = 0, interiorLayer = -1;
  // 3D物理ガイドの状態。
  let guidesOn = false, guideSignature = '';
  const interiorLocal = new THREE.Vector3(), interiorInverse = new THREE.Quaternion();
  const comparePosition = new THREE.Vector3(), compareRight = new THREE.Vector3();
  // The fit only changes with the target, projection or base distance, so the
  // bisection result is cached instead of being solved every frame.
  const compareFit = { model: undefined, fov: 0, aspect: 0, base: 0, units: 0 };
  // Manual view offsets are measured from the arrival pose of the current
  // visit, so orbit growth and the sunlit side still drive the base view.
  let orbitYaw = 0, orbitPitch = 0, baseElevation = 0;
  const drag = { id: null, x: 0, y: 0 };
  let width = 1, height = 1, priorInner = false, zoom;
  let level = coarse.matches ? 1 : 3, ceiling = coarse.matches ? 2 : 3;
  let days = 0, spinDays = 0, clock = 0, paused = false, rate = Number($('time-rate').value);
  let frame, previousTime, nextChart = 0, nextReadout = 0;
  let perfTime = 0, perfFrames = 0, fastWindows = 0, warmup = 1.4, active = true;
  let dustPrimed = false, dustSkipStreak = false;
  const modal = () => Boolean(document.querySelector('dialog[open]'));

  // 現在の対象天体が内部観察に対応しているか。
  function interiorSupported() {
    return mode === 'follow' && Boolean(visit) && hasInterior(visit.model.body.id);
  }

  function interiorSnapshot() {
    return {
      on: interiorOn && mode === 'follow',
      blend: interiorBlend,
      layer: interiorLayer,
      supported: interiorSupported(),
      bodyId: mode === 'follow' && visit ? visit.model.body.id : null,
    };
  }

  function notifyInterior() {
    onInteriorChange?.(interiorSnapshot());
  }

  // 物理ガイドの状態スナップショット。接近観察中だけ有効。
  function guideSnapshot() {
    return {
      on: guidesOn && mode === 'follow',
      supported: mode === 'follow' && Boolean(visit) && active,
      bodyId: mode === 'follow' && visit ? visit.model.body.id : null,
    };
  }

  function publishGuideLabels(labels) {
    const signature = labels.map(label => `${label.id}:${Math.round(label.x)}:${Math.round(label.y)}`).join('|');
    if (signature === guideSignature) return;
    guideSignature = signature;
    onGuideLabels?.(labels);
  }

  function setGuides(next) {
    const want = Boolean(next) && mode === 'follow' && Boolean(visit) && active;
    if (want === guidesOn) return guidesOn;
    guidesOn = want;
    world?.setGuides?.(guidesOn);
    if (!want) publishGuideLabels([]);
    onGuidesChange?.(guideSnapshot());
    return guidesOn;
  }

  function toggleGuides() {
    return setGuides(!guidesOn);
  }

  function resetGuides() {
    const changed = guidesOn;
    guidesOn = false;
    world?.setGuides?.(false);
    publishGuideLabels([]);
    if (changed) onGuidesChange?.(guideSnapshot());
  }

  // 別天体への移動や真上への復帰では内部観察を閉じる。
  function resetInterior() {
    const changed = interiorOn || interiorLayer !== -1 || interiorBlend > 0;
    interiorOn = false;
    interiorLayer = -1;
    interiorBlend = 0;
    if (changed) notifyInterior();
  }

  // 内部観察の ON / OFF。ON にする瞬間にカメラ方位を天体基準空間で固定する。
  function setInterior(next) {
    const want = Boolean(next);
    if (want) {
      if (!interiorSupported()) return false;
      if (!interiorOn) {
        world.positionAt(visit.model, days, bodyAU);
        interiorLocal.subVectors(cameraAU, bodyAU);
        const base = visit.model.parent ? visit.model.surface.quaternion : visit.model.axial.quaternion;
        interiorLocal.applyQuaternion(interiorInverse.copy(base).invert());
        // 表面を左に残し、断面を右へ立てるため約20°斜めから切る。
        interiorYaw = wrapAngle(computeCutYaw(interiorLocal.x, interiorLocal.z) + 0.34);
      }
      interiorOn = true;
    } else {
      interiorOn = false;
    }
    notifyInterior();
    return interiorOn;
  }

  // -1（未選択）または有効な層インデックスだけを受け付ける。
  function selectInteriorLayer(index) {
    let next = -1;
    if (interiorSupported() && Number.isInteger(index) && index >= 0) {
      const layers = interiorFor(visit.model.body.id)?.layers;
      if (layers && index < layers.length) next = index;
    }
    if (next === interiorLayer) return interiorLayer;
    interiorLayer = next;
    notifyInterior();
    return interiorLayer;
  }

  function updateOverviewPoint(inner = chart.inner()) {
    const box = chart.frameBounds();
    if (box.width < 1 || box.height < 1) return;
    overviewAU.fromArray(overheadPose(width, height, box, camera.fov, inner));
  }

  function setDepth(distance, satellite = false) {
    // Deimos has a mean radius of only ~0.00004 scene units.
    const near = THREE.MathUtils.clamp(distance * .03, satellite ? .000001 : .0003, 2400);
    const far = Math.max(45000, cameraAU.length() * SCENE_UNITS_PER_AU + 36000);
    if (Math.abs(camera.near - near) > near * .001 || Math.abs(camera.far - far) > far * .001) {
      camera.near = near;
      camera.far = far;
      camera.updateProjectionMatrix();
    }
  }

  function comparisonPair(model) {
    return comparisonLayout({
      targetRadius: model.viewingRadius ?? model.radius,
      earthRadius: earthModel.radius,
      ringExtent: ringExtents[model.body.id] ?? 1,
    });
  }

  function setComparison(next) {
    compareOn = Boolean(next) && active && mode === 'follow' && Boolean(visit);
    $('compare-earth').setAttribute('aria-pressed', String(compareOn));
    const note = $('compare-note');
    if (compareOn) {
      const { body } = visit.model;
      note.textContent = comparisonCaption(body.name, body.km);
      note.hidden = false;
      // Start fetching the map while the camera eases back, so the disc is
      // already textured when it becomes visible.
      comparison.prepare();
    } else note.hidden = true;
  }

  function showMode(next) {
    mode = next;
    mission.dataset.mode = mode;
    // Touch dragging must not scroll or zoom the page while the arrival view
    // is in orbit mode; everywhere else the normal page gestures stay.
    stage.style.touchAction = mode === 'follow' ? 'none' : '';
    back.hidden = mode === 'overview';
    back.disabled = mode === 'return';
    radar.hidden = mode !== 'follow';
    // The comparison only makes sense for a settled arrival view. Moving to
    // another target, a parent or the overhead view resets it.
    if (mode !== 'follow') setComparison(false);
    // 真上・フォールバック・真上へ戻る移動では物理ガイドを閉じる。
    if (mode === 'overview' || mode === 'fallback' || mode === 'return') resetGuides();
    $('compare-earth').hidden = mode !== 'follow';
    const status = $('flight-status');
    if (mode === 'overview') status.textContent = '太陽系・真上';
    else if (mode === 'travel') status.textContent = `接近中・${visit.model.body.name}`;
    else if (mode === 'return') status.textContent = '真上へ移動中';
    else {
      const { body } = visit.model;
      status.textContent = body.a ? `公転に追随・${body.name}` : `観察中・${body.name}`;
      $('radar-name').textContent = body.name;
      $('radar-task').textContent = body.parentId ? `${visit.model.parent.body.name}の衛星` : body.task;
    }
    // 到着時に内部観察の可否を UI へ知らせる。
    if (mode === 'follow') notifyInterior();
    onObservation?.(mode === 'follow' ? visit.model.body : undefined);
    onGuidesChange?.(guideSnapshot());
  }

  function resize() {
    width = stage.clientWidth; height = stage.clientHeight;
    if (!width || !height) return;
    camera.aspect = width / height;
    camera.fov = camera.aspect < .82 ? 55 : 51;
    camera.updateProjectionMatrix();
    skyCamera.aspect = camera.aspect;
    skyCamera.fov = camera.fov;
    skyCamera.updateProjectionMatrix();
    const maxRatio = [.6, 1, 1.2, 1.5][level];
    const ratio = Math.min(devicePixelRatio || 1, maxRatio, Math.sqrt(2050000 / (width * height)));
    renderer.setPixelRatio(ratio);
    renderer.setSize(width, height, false);
    sky.setQuality(level, ratio);
    world.setQuality(level);
    dust.setQuality(level);
    dust.setSize(width, height);
    // The projection just changed, so the previous frame's matrix is not a
    // fair comparison: skip one frame of streaks instead of drawing a jump.
    dustSkipStreak = true;
    $('quality-status').textContent = `自動品質・${qualityNames[level]}`;
    mission.dataset.quality = ['lite', 'eco', 'balanced', 'high'][level];
    updateOverviewPoint(mode === 'return' ? false : chart.inner());
  }

  function toOverview() {
    if (!active || mode === 'overview' || mode === 'return') return;
    resetInterior();
    orbitYaw = orbitPitch = 0;
    visit.local = visit.model.parent ? localRoute(visit.model.parent, visit.model.axis) : undefined;
    visit.start = cameraAU.clone().sub(world.positionAt(visit.model, days, bodyAU));
    visit.startRotation = camera.quaternion.clone();
    visit.initialOpacity = orbitOpacity;
    visit.elapsed = 0;
    visit.duration = reduced.matches ? 0 : 3.1;
    chart.reset();
    priorInner = false;
    updateOverviewPoint(false);
    showMode('return');
    $('announce').textContent = '真上の視点へ移動します。';
  }

  function finishReturn() {
    const visited = visit.model.parent?.body.id ?? visit.model.body.id;
    cameraAU.copy(overviewAU);
    camera.quaternion.copy(lookingDown);
    visit = undefined;
    showMode('overview');
    $('announce').textContent = '太陽系を真上から表示しました。';
    $('destination-list').querySelector(`[data-body="${visited}"]`)?.focus({ preventScroll: true });
  }

  function localRoute(parent, pole) {
    world.positionAt(parent, days, parentAU);
    const start = cameraAU.clone().sub(parentAU);
    const guide = pole.clone().multiplyScalar(start.dot(pole) < 0 ? -1 : 1);
    return {
      parent, start: start.toArray(), guide: guide.toArray(),
      // Keep a margin outside the outer edge of the modeled rings.
      clearance: parent.radius * ((ringExtents[parent.body.id] ?? 1) + .1) / SCENE_UNITS_PER_AU,
    };
  }

  function travelTo(id, edgeOn = false) {
    const model = world.target(id);
    if (!model || !active) return;
    resetInterior();
    const same = mode === 'follow' && visit?.model === model;
    const from = mode === 'follow' ? visit?.model : undefined;
    const local = model.parent && from === model.parent ? localRoute(model.parent, model.axis)
      : from?.parent === model ? localRoute(model, from.axis) : undefined;
    // A new pose always starts from the manual view that is on screen now;
    // the offsets themselves reset so arrival keeps the sunlit default.
    orbitYaw = orbitPitch = 0;
    const rings = ringExtents[id] ?? 1;
    visit = {
      model, rings, edgeOn, same, local,
      start: cameraAU.clone(), startRotation: camera.quaternion.clone(), initialOpacity: orbitOpacity,
      elapsed: 0, duration: reduced.matches ? 0 : same ? .72 : local ? 2.4 : 3.25,
    };
    if (same) visit.start.sub(world.positionAt(model, days, bodyAU));
    zoom = undefined;
    showMode('travel');
    $('announce').textContent = `${model.body.name}に接近します。`;
    back.focus({ preventScroll: true });
  }

  function targetLook(model, rings) {
    aim.subVectors(bodyAU, cameraAU).multiplyScalar(SCENE_UNITS_PER_AU);
    if (camera.aspect < .82) aim.y -= model.radius * (rings > 1 ? .57 : .28);
    viewMatrix.lookAt(camera.position, aim, up);
    aimQuaternion.setFromRotationMatrix(viewMatrix);
  }

  function pose(dt) {
    // The comparison pulls the camera back over a short transition and eases
    // it home again when switched off. Days and orbit offsets never change.
    const wantCompare = compareOn && mode === 'follow' ? 1 : 0;
    if (compareBlend !== wantCompare) {
      if (reduced.matches) compareBlend = wantCompare;
      else {
        const step = Math.min(.12, Math.max(0, dt)) / .5;
        compareBlend = wantCompare > compareBlend
          ? Math.min(wantCompare, compareBlend + step)
          : Math.max(wantCompare, compareBlend - step);
      }
    }
    // 内部観察の開閉。0.45s でイージングし、低モーション設定では即時。
    const wantInterior = interiorOn && mode === 'follow' && visit && hasInterior(visit.model.body.id) ? 1 : 0;
    if (interiorBlend !== wantInterior) {
      if (reduced.matches) interiorBlend = wantInterior;
      else {
        const step = Math.min(.06, Math.max(0, dt)) / .45;
        interiorBlend = wantInterior > interiorBlend
          ? Math.min(wantInterior, interiorBlend + step)
          : Math.max(wantInterior, interiorBlend - step);
      }
    }
    if (mode === 'overview') {
      if (chart.inner() !== priorInner) {
        priorInner = chart.inner();
        zoom = { from: cameraAU.clone(), elapsed: 0 };
        updateOverviewPoint();
      }
      if (zoom) {
        zoom.elapsed += dt;
        const t = reduced.matches ? 1 : Math.min(1, zoom.elapsed / .72);
        const e = easedTravel(t);
        cameraAU.lerpVectors(zoom.from, overviewAU, e);
        cameraAU.y = travelDistance(zoom.from.y, overviewAU.y, e);
        if (t === 1) zoom = undefined;
      } else cameraAU.copy(overviewAU);
      camera.quaternion.copy(lookingDown);
      orbitOpacity = 1;
      setDepth(cameraAU.y * SCENE_UNITS_PER_AU);
      return;
    }

    const { model, rings, edgeOn, start, startRotation, duration, same, initialOpacity, local } = visit;
    world.positionAt(model, days, bodyAU);
    visit.elapsed += Math.min(.15, dt);
    const progress = duration ? Math.min(1, visit.elapsed / duration) : 1;
    const e = easedTravel(progress);
    if (mode === 'return') {
      relative.subVectors(overviewAU, bodyAU);
      const dist = travelDistance(start.length(), relative.length(), e);
      if (local) {
        world.positionAt(local.parent, days, parentAU);
        arrivalAU.copy(overviewAU).sub(parentAU);
        cameraAU.fromArray(satelliteTransferPoint(local.start, arrivalAU.toArray(), local.guide, progress, local.clearance)).add(parentAU);
      } else {
        direction.copy(start).normalize().lerp(relative.normalize(), easedTravel(progress / .78)).normalize();
        cameraAU.copy(bodyAU).addScaledVector(direction, dist);
      }
      camera.quaternion.copy(startRotation).slerp(lookingDown, easedTravel((progress - .15) / .85));
      orbitOpacity = initialOpacity + (1 - initialOpacity) * easedTravel((progress - .24) / .60);
      setDepth((local ? cameraAU.distanceTo(bodyAU) : dist) * SCENE_UNITS_PER_AU, Boolean(model.parent));
      if (progress === 1) finishReturn();
      return;
    }
    if (model.body.a) sunward.copy(bodyAU).normalize().negate();
    else sunward.copy(sunView);
    flank.crossVectors(sunward, up).normalize();
    eye.copy(sunward).multiplyScalar(.74).addScaledVector(flank, .60);
    if (rings > 1) {
      eye.addScaledVector(model.axis, -eye.dot(model.axis)).normalize()
        .addScaledVector(model.axis, edgeOn ? .008 : .52);
    } else {
      eye.y += .27;
    }
    const distance = observationDistance(model.viewingRadius ?? model.radius, rings, camera.aspect, camera.fov) / SCENE_UNITS_PER_AU;
    let dist = distance;
    eye.normalize();
    // Apply the manual orbit as an offset from this body's arrival pose.
    const angles = orbitAngles([eye.x, eye.y, eye.z]);
    baseElevation = angles.elevation;
    eye.fromArray(orbitDirection(angles, orbitYaw, orbitPitch));
    if (mode === 'travel' && local) {
      world.positionAt(local.parent, days, parentAU);
      arrivalAU.copy(bodyAU).addScaledVector(eye, distance).sub(parentAU);
      cameraAU.fromArray(satelliteTransferPoint(local.start, arrivalAU.toArray(), local.guide, progress, local.clearance)).add(parentAU);
      dist = cameraAU.distanceTo(bodyAU);
    } else if (mode === 'travel') {
      if (same) relative.copy(start);
      else relative.subVectors(start, bodyAU);
      dist = travelDistance(relative.length(), distance, e);
      direction.copy(relative).normalize().lerp(eye, easedTravel((progress - (same ? 0 : .27)) / (same ? 1 : .73))).normalize();
      cameraAU.copy(bodyAU).addScaledVector(direction, dist);
    } else {
      if (compareBlend > .0001) {
        const baseUnits = distance * SCENE_UNITS_PER_AU;
        if (compareFit.model !== model || compareFit.fov !== camera.fov
          || compareFit.aspect !== camera.aspect || compareFit.base !== baseUnits) {
          compareFit.model = model;
          compareFit.fov = camera.fov;
          compareFit.aspect = camera.aspect;
          compareFit.base = baseUnits;
          compareFit.units = comparisonDistance({
            baseDistance: baseUnits, targetRadius: model.viewingRadius ?? model.radius,
            earthRadius: earthModel.radius, ringExtent: ringExtents[model.body.id] ?? 1,
            fov: camera.fov, aspect: camera.aspect,
          });
        }
        const fitUnits = compareFit.units;
        // While the pair does not fit yet the Earth is still growing into the
        // frame, so it fades in only for the last part of the pull-back.
        compareFade = fitUnits > baseUnits * 1.002 ? .92 : 0;
        dist = (baseUnits + (Math.max(baseUnits, fitUnits) - baseUnits) * easedTravel(compareBlend))
          / SCENE_UNITS_PER_AU;
      }
      cameraAU.copy(bodyAU).addScaledVector(eye, dist);
    }
    targetLook(model, rings);
    camera.quaternion.copy(startRotation).slerp(aimQuaternion, same ? e : easedTravel(progress / .52));
    orbitOpacity = mode === 'follow' ? 0 : initialOpacity * (1 - easedTravel((progress - .15) / .57));
    setDepth(dist * SCENE_UNITS_PER_AU, Boolean(model.parent));
    if (mode === 'travel' && progress === 1) {
      showMode('follow');
      $('announce').textContent = `${model.body.name}に到着しました。観察メモを開けます。`;
      if (model.parent && document.activeElement === back) $('inspect').focus({ preventScroll: true });
    }
  }

  function updateMarkers() {
    const progress = visit?.duration ? Math.min(1, visit.elapsed / visit.duration) : 1;
    const overview = mode === 'overview';
    const opacity = overview ? 1 : mode === 'travel' ? 1 - easedTravel((progress - .37) / .37)
      : mode === 'return' ? easedTravel((progress - .49) / .38) : 0;
    const positions = world.models.map(model => {
      screen.copy(model.position).project(camera);
      return screen.z >= -1 && screen.z <= 1 ? [(screen.x + 1) * width / 2, (1 - screen.y) * height / 2] : null;
    });
    chart.present(positions, { overview, opacity, moving: Boolean(zoom) || !overview,
      target: mode === 'travel' && progress > .19 ? visit.model.body.id : undefined });
  }

  function tuneQuality(elapsed) {
    if (warmup > 0) { warmup -= Math.min(elapsed, .1); return; }
    perfTime += Math.min(elapsed, .14);
    perfFrames++;
    if (perfTime < 2.15) return;
    const ms = perfTime * 1000 / perfFrames;
    perfTime = perfFrames = 0;
    let next = level;
    if (ms > 33) { next = Math.max(0, level - 1); fastWindows = 0; }
    else if (ms < 19 && level < ceiling) {
      if (++fastWindows >= 4) { next++; fastWindows = 0; }
    } else fastWindows = 0;
    if (next !== level) { level = next; resize(); warmup = .7; }
  }

  function draw(time) {
    try {
      renderFrame(time);
    } catch (error) {
      // 例外で無言のままフリーズしないよう、次フレームを止めて既存の
      // フォールバック経路（WebGL 喪失時と同じ）へ安全に遷移する。
      active = false;
      if (frame !== undefined) cancelAnimationFrame(frame);
      frame = undefined;
      console.error('Solar Explorer: 描画ループでエラーが発生しました', error);
      try {
        onContextLost();
      } catch (fallbackError) {
        console.error('Solar Explorer: フォールバックにも失敗しました', fallbackError);
      }
    }
  }

  function renderFrame(time) {
    if (!active) return;
    frame = requestAnimationFrame(draw);
    const elapsed = previousTime === undefined ? 1 / 60 : Math.max(.001, (time - previousTime) / 1000);
    previousTime = time;
    if (document.hidden) return;
    const dt = Math.min(.06, elapsed);
    const dialogOpen = modal();
    if (!paused && !dialogOpen) {
      const stepDays = Math.min(.25, elapsed) * rate;
      days += stepDays;
      spinDays += stepDays;
      if (!reduced.matches) clock += dt;
    }
    prevAU.copy(cameraAU);
    pose(dialogOpen ? 0 : elapsed);
    // 内部観察の状態を世界側へ渡す。対象外・閉じているときは null。
    const cutOpen = mode === 'follow' && visit && interiorBlend > .0005;
    world?.setInterior?.(cutOpen ? visit.model : null, {
      halfAngle: CUT_HALF_ANGLE * easedTravel(interiorBlend),
      yaw: interiorYaw,
      highlightLayer: interiorLayer,
      detailLevel: level >= 2 ? 2 : level,
      clock,
    });
    world?.setGuides?.(guidesOn && mode === 'follow');
    world.place(days, spinDays, cameraAU, orbitOpacity, visit?.model);
    // The dust field lives camera-relative: a +ΔAU camera step slides it the
    // other way. The previous frame is projected with last frame's view, so
    // orbit drags and body-follow motion do not need a rotation approximation.
    stepAU.subVectors(cameraAU, prevAU).multiplyScalar(-SCENE_UNITS_PER_AU);
    camera.updateMatrixWorld();
    // 物理ガイドのラベル投影。ON のときだけ更新し、OFF では空にする。
    if (mode === 'follow' && guidesOn) {
      publishGuideLabels(world?.updateGuides?.(dt, paused || dialogOpen, reduced.matches, camera, width, height) ?? []);
    } else {
      publishGuideLabels([]);
    }
    // Same view-space depth as the target, offset along the camera's right:
    // both spheres then share one scale while dragging or orbiting.
    const compareVisibility = easedTravel(compareFade > 0
      ? (compareBlend - compareFade) / (1 - compareFade) : compareBlend);
    if (mode === 'follow' && visit && compareVisibility > .004) {
      targetScene.copy(bodyAU).sub(cameraAU).multiplyScalar(SCENE_UNITS_PER_AU);
      const pair = comparisonPair(visit.model);
      let interiorArg;
      if (compareOn && interiorBlend > .0005) {
        // 比較用地球からカメラへの方向を地球の axial 空間へ回して yaw を求める。
        compareRight.setFromMatrixColumn(camera.matrixWorld, 0).normalize();
        comparePosition.copy(targetScene).addScaledVector(compareRight, pair.offset);
        interiorLocal.copy(camera.position).sub(comparePosition);
        interiorLocal.applyQuaternion(interiorInverse.copy(earthModel.axial.quaternion).invert());
        interiorArg = {
          halfAngle: CUT_HALF_ANGLE * easedTravel(interiorBlend),
          yaw: wrapAngle(computeCutYaw(interiorLocal.x, interiorLocal.z) + 0.34),
          highlightLayer: interiorLayer,
          detailLevel: level >= 2 ? 2 : level,
          clock,
        };
      }
      comparison?.place?.(targetScene, camera, pair.offset, compareVisibility, interiorArg);
    } else comparison?.hide?.();
    currentViewProjection.multiplyMatrices(camera.projectionMatrix, camera.matrixWorldInverse);
    const travelProgress = visit?.duration ? Math.min(1, visit.elapsed / visit.duration) : 1;
    const approach = mode === 'travel' && visit ? approachStreak(travelProgress, visit.same) : 0;
    const streaking = dustPrimed && !dustSkipStreak;
    dustSkipStreak = false;
    dust.update({
      shift: stepAU,
      prevViewProjection,
      streak: streaking ? approach : 0,
      reduced: reduced.matches, time, pixelRatio: renderer.getPixelRatio(),
    });
    dustPrimed = true;
    if (time >= nextReadout) {
      $('elapsed-days').textContent = `経過 ${dayFormat.format(days)} 日`;
      nextReadout = time + 180;
    }
    planetMaps.update(time, dt, camera, level, coarse.matches, visit?.model.parent ?? visit?.model);
    // Keep the decorative sky outside the physical depth/frustum budget.
    skyCamera.quaternion.copy(camera.quaternion);
    sky.update(skyCamera);
    world.updateEffects(clock, camera);
    renderer.clear();
    renderer.render(skyScene, skyCamera);
    renderer.clearDepth();
    renderer.render(scene, camera);
    // Ready for next frame's streak comparison.
    prevViewProjection.copy(currentViewProjection);
    if (time >= nextChart) { updateMarkers(); nextChart = time + 25; }
    if (!dialogOpen) tuneQuality(elapsed);
  }

  stage.append(renderer.domElement);
  stage.setAttribute('aria-hidden', 'true');
  const observer = new ResizeObserver(resize);
  observer.observe(stage);
  const pointerModeChanged = () => {
    ceiling = coarse.matches ? 2 : 3;
    level = Math.min(level, ceiling);
    resize();
  };
  const resetFrameTime = () => { previousTime = undefined; dustSkipStreak = true; };
  const orbiting = () => active && mode === 'follow' && !modal();
  const rotate = (dx, dy) => {
    const scale = Math.PI / Math.max(240, height);
    orbitYaw -= dx * scale;
    const [low, high] = orbitPitchBounds(baseElevation);
    orbitPitch = Math.min(high, Math.max(low, orbitPitch + dy * scale));
  };
  const endDrag = event => {
    if (event.pointerId !== drag.id) return;
    drag.id = null;
    if (stage.hasPointerCapture(event.pointerId)) stage.releasePointerCapture(event.pointerId);
  };
  const startDrag = event => {
    if (drag.id !== null || !event.isPrimary || !orbiting()) return;
    if (event.pointerType === 'mouse' && event.button !== 0) return;
    drag.id = event.pointerId;
    drag.x = event.clientX;
    drag.y = event.clientY;
    stage.setPointerCapture(event.pointerId);
    event.preventDefault();
  };
  const moveDrag = event => {
    if (event.pointerId !== drag.id) return;
    const dx = event.clientX - drag.x, dy = event.clientY - drag.y;
    if (!dx && !dy) return;
    drag.x = event.clientX;
    drag.y = event.clientY;
    rotate(dx, dy);
  };
  const keySteps = { ArrowLeft: [-1, 0], ArrowRight: [1, 0], ArrowUp: [0, -1], ArrowDown: [0, 1] };
  const keyOrbit = event => {
    const step = keySteps[event.key];
    if (!step || event.altKey || event.ctrlKey || event.metaKey || !orbiting()) return;
    if (event.target instanceof Element && event.target.closest('button, a, select, input, textarea, [contenteditable]')) return;
    event.preventDefault();
    rotate(step[0] * 36, step[1] * 36);
  };
  stage.addEventListener('pointerdown', startDrag);
  stage.addEventListener('pointermove', moveDrag);
  stage.addEventListener('pointerup', endDrag);
  stage.addEventListener('pointercancel', endDrag);
  stage.addEventListener('lostpointercapture', endDrag);
  window.addEventListener('keydown', keyOrbit);
  coarse.addEventListener('change', pointerModeChanged);
  document.addEventListener('visibilitychange', resetFrameTime);
  renderer.domElement.addEventListener('webglcontextlost', event => {
    event.preventDefault();
    active = false;
    cancelAnimationFrame(frame);
    planetMaps.dispose();
    dust.dispose();
    world.disposeMoons();
    comparison.dispose();
    setComparison(false);
    observer.disconnect();
    coarse.removeEventListener('change', pointerModeChanged);
    document.removeEventListener('visibilitychange', resetFrameTime);
    window.removeEventListener('keydown', keyOrbit);
    stage.removeEventListener('pointerdown', startDrag);
    stage.removeEventListener('pointermove', moveDrag);
    stage.removeEventListener('pointerup', endDrag);
    stage.removeEventListener('pointercancel', endDrag);
    stage.removeEventListener('lostpointercapture', endDrag);
    stage.style.touchAction = '';
    renderer.domElement.remove();
    onContextLost();
  });
  $('compare-earth').addEventListener('click', () => {
    if (mode !== 'follow') return;
    setComparison(!compareOn);
  });
  $('pause').addEventListener('click', () => {
    paused = !paused;
    $('pause').setAttribute('aria-pressed', String(paused));
    $('pause').setAttribute('aria-label', paused ? '時間を再開' : '時間を一時停止');
    $('pause').firstElementChild.textContent = paused ? '▶' : 'Ⅱ';
  });
  $('time-rate').addEventListener('change', event => { rate = Number(event.target.value); });
  chart.useScene();
  resize();
  cameraAU.copy(overviewAU);
  $('pause').disabled = $('time-rate').disabled = false;
  frame = requestAnimationFrame(draw);
  return {
    travelTo, overview: toOverview,
    observation: () => mode === 'follow' ? visit.model.body : undefined,
    ringEdgeOn: () => mode === 'follow' && visit.edgeOn,
    comparison: () => compareOn,
    setInterior,
    selectInteriorLayer,
    get interior() { return interiorSnapshot(); },
    get interiorLayer() { return interiorLayer; },
    get interiorSupported() { return interiorSupported(); },
    setGuides,
    toggleGuides,
    get guides() { return guideSnapshot(); },
  };
}
