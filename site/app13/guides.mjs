// 3D物理ガイドレイヤー（自転軸・赤道面・自転方向・公転面・衛星軌道）の描画。
// 計算は guide-math.mjs に任せ、ここでは Three.js のオブジェクト生成と配置だけを行う。
import * as THREE from 'three';
import { SCENE_UNITS_PER_AU } from './bodies.mjs?v=20261206-interplanetary';
import { guideSpecFor, isRetrogradeMoon, sampleMoonOrbitLoop, sampleSpinArcPoints } from './guide-math.mjs?v=20261206-interplanetary';
import { moonsOf } from './moons.mjs?v=20261206-interplanetary';

const AXIS_COLOR = '#7de2ff';
const EQUATOR_COLOR = '#7de2ff';
const SPIN_PROGRADE = '#9ef0ff';
const SPIN_RETROGRADE = '#ff9b73';
const ECLIPTIC_COLOR = '#f6c978';
const ORBIT_COLOR = '#78c8ff';
const ORBIT_RETROGRADE = '#ff75b5';
const TIDAL_COLOR = '#ffd48a';
const UP = new THREE.Vector3(0, 1, 0);
const SPIN_SPEED = 0.32; // rad/s（演出用のゆっくりした回転）

// 半径 1 の XZ 平面リングの点列。
function ringPoints(radius, segments = 128) {
  const points = [];
  for (let i = 0; i < segments; i++) {
    const angle = (Math.PI * 2 * i) / segments;
    points.push(new THREE.Vector3(radius * Math.cos(angle), 0, radius * Math.sin(angle)));
  }
  return points;
}

function lineMaterial(color, opacity = .85) {
  return new THREE.LineBasicMaterial({
    color: new THREE.Color(color), transparent: true, opacity, depthWrite: false,
  });
}

// 共有ジオメトリの破棄をまとめて行うためのヘルパー。
function track(disposables, object) {
  if (object.geometry) disposables.push(object.geometry);
  if (object.material) disposables.push(object.material);
  return object;
}

function addAxis(group, spec, radius, disposables) {
  const half = spec.guideRadii.axisHalf * radius;
  const shaft = new THREE.Line(
    track(disposables, new THREE.BufferGeometry().setFromPoints([
      new THREE.Vector3(0, -half, 0), new THREE.Vector3(0, half, 0),
    ])),
    track(disposables, lineMaterial(AXIS_COLOR, .9)),
  );
  shaft.renderOrder = 6;
  group.add(shaft);
  const coneHeight = radius * .16;
  const cone = new THREE.Mesh(
    track(disposables, new THREE.ConeGeometry(radius * .06, coneHeight, 14)),
    track(disposables, new THREE.MeshBasicMaterial({
      color: new THREE.Color(AXIS_COLOR), transparent: true, opacity: .92, depthWrite: false,
    })),
  );
  cone.position.set(0, half + coneHeight * .5, 0);
  cone.renderOrder = 6;
  group.add(cone);
}

function addEquator(group, spec, radius, disposables) {
  const ring = new THREE.LineLoop(
    track(disposables, new THREE.BufferGeometry().setFromPoints(
      ringPoints(spec.guideRadii.equatorRadius * radius),
    )),
    track(disposables, lineMaterial(EQUATOR_COLOR, .52)),
  );
  ring.renderOrder = 6;
  group.add(ring);
}

function addSpinArc(group, spec, radius, disposables) {
  const color = spec.spinSign < 0 ? SPIN_RETROGRADE : SPIN_PROGRADE;
  const { points, tip, tangent } = sampleSpinArcPoints(spec.guideRadii.spinArcRadius * radius, spec.spinSign);
  const arc = new THREE.Line(
    track(disposables, new THREE.BufferGeometry().setFromPoints(
      points.map(point => new THREE.Vector3().fromArray(point)),
    )),
    track(disposables, lineMaterial(color, .95)),
  );
  arc.renderOrder = 6;
  // 先端の矢印。
  const cone = new THREE.Mesh(
    track(disposables, new THREE.ConeGeometry(radius * .048, radius * .132, 12)),
    track(disposables, new THREE.MeshBasicMaterial({
      color: new THREE.Color(color), transparent: true, opacity: .95, depthWrite: false,
    })),
  );
  const tangentVector = new THREE.Vector3().fromArray(tangent).normalize();
  cone.quaternion.setFromUnitVectors(UP, tangentVector);
  cone.position.fromArray(tip);
  cone.renderOrder = 6;
  group.add(arc, cone);
}

// 公転面の基準リング。root 直下に置き、Y 軸を orbitalNormal に合わせる。
function addEcliptic(root, spec, radius, orbitalNormal, disposables) {
  const group = new THREE.Group();
  group.quaternion.setFromUnitVectors(UP, orbitalNormal.clone().normalize());
  const ring = new THREE.LineLoop(
    track(disposables, new THREE.BufferGeometry().setFromPoints(
      ringPoints(spec.guideRadii.eclipticRadius * radius),
    )),
    track(disposables, lineMaterial(ECLIPTIC_COLOR, .5)),
  );
  ring.renderOrder = 6;
  group.add(ring);
  root.add(group);
  return group;
}

export function createGuides(scene, models, moons) {
  const disposables = [];
  const planetGuides = new Map();
  const orbitGroups = new Map();

  // 惑星・太陽のガイドを組み立てる。
  for (const model of models) {
    const spec = guideSpecFor(model.body.id);
    if (!spec) continue;
    const { body, axial, root, radius, orbitalNormal } = model;
    const axialGuide = new THREE.Group();
    axialGuide.visible = false;
    axial.add(axialGuide);
    const rootGuide = new THREE.Group();
    rootGuide.visible = false;
    root.add(rootGuide);
    const spinGroup = new THREE.Group();
    axialGuide.add(spinGroup);
    addAxis(axialGuide, spec, radius, disposables);
    addEquator(axialGuide, spec, radius, disposables);
    addSpinArc(spinGroup, spec, radius, disposables);
    addEcliptic(rootGuide, spec, radius, orbitalNormal, disposables);
    planetGuides.set(body.id, {
      spec, model, axialGuide, rootGuide, spinGroup,
      axisHalf: spec.guideRadii.axisHalf * radius,
      spinTip: sampleSpinArcPoints(spec.guideRadii.spinArcRadius * radius, spec.spinSign).tip,
      eclipticPoint: new THREE.Vector3(
        spec.guideRadii.eclipticRadius * radius, 0, 0,
      ).applyQuaternion(rootGuide.quaternion),
    });
  }

  // 衛星接近中用の共用ガイド（自転軸・赤道面・潮汐ロック矢印）。
  const moonGuide = new THREE.Group();
  moonGuide.visible = false;
  scene.add(moonGuide);
  const moonAxis = new THREE.Group();
  moonGuide.add(moonAxis);
  const moonSpec = guideSpecFor('moon');
  // 単位半径で作り、天体ごとに scale を掛ける。
  addAxis(moonAxis, moonSpec, 1, disposables);
  addEquator(moonAxis, moonSpec, 1, disposables);
  const tidal = new THREE.Group();
  tidal.visible = false;
  const tidalLine = new THREE.Line(
    track(disposables, new THREE.BufferGeometry().setFromPoints([
      new THREE.Vector3(0, 0, 0), new THREE.Vector3(2.0, 0, 0),
    ])),
    track(disposables, lineMaterial(TIDAL_COLOR, .8)),
  );
  tidalLine.position.y = 0;
  tidal.add(tidalLine);
  const tidalCone = new THREE.Mesh(
    track(disposables, new THREE.ConeGeometry(.056, .16, 12)),
    track(disposables, new THREE.MeshBasicMaterial({
      color: new THREE.Color(TIDAL_COLOR), transparent: true, opacity: .9, depthWrite: false,
    })),
  );
  tidalCone.quaternion.setFromUnitVectors(UP, new THREE.Vector3(1, 0, 0));
  tidalCone.position.set(2.08, 0, 0);
  tidal.add(tidalCone);
  moonAxis.add(tidal);

  // 主星ごとの衛星軌道リングを事前に作る。
  const parentIds = [...new Set(moons.models.map(model => model.body.parentId))];
  for (const parentId of parentIds) {
    const moonsList = moonsOf(parentId)
      .map(body => moons.models.find(model => model.body.id === body.id))
      .filter(Boolean);
    const group = new THREE.Group();
    group.visible = false;
    for (const moonModel of moonsList) {
      const body = moonModel.body;
      const points = sampleMoonOrbitLoop(body).map(([x, y, z]) => new THREE.Vector3(x, y, z)
        .applyQuaternion(moonModel.basis).multiplyScalar(SCENE_UNITS_PER_AU));
      const color = isRetrogradeMoon(body) ? ORBIT_RETROGRADE : ORBIT_COLOR;
      const loop = new THREE.LineLoop(
        track(disposables, new THREE.BufferGeometry().setFromPoints(points)),
        track(disposables, lineMaterial(color, isRetrogradeMoon(body) ? .8 : .34)),
      );
      loop.renderOrder = 5;
      group.add(loop);
    }
    scene.add(group);
    orbitGroups.set(parentId, group);
  }

  let enabled = false;
  let focusModel = null;
  let moonSpecForFocus = null;
  let groupParent = null;

  function hideAll() {
    for (const guide of planetGuides.values()) {
      guide.axialGuide.visible = false;
      guide.rootGuide.visible = false;
    }
    for (const group of orbitGroups.values()) group.visible = false;
    moonGuide.visible = false;
  }

  function setEnabled(next) {
    enabled = Boolean(next);
    if (!enabled) hideAll();
  }

  // 対象天体とその主星から、表示するガイドを決めて位置を合わせる。
  function place(days, cameraAU, focus) {
    focusModel = focus ?? null;
    moonSpecForFocus = null;
    groupParent = null;
    if (!enabled || !focusModel) { hideAll(); return; }
    const model = focusModel;
    if (!model.parent) {
      const guide = planetGuides.get(model.body.id);
      if (guide) {
        guide.axialGuide.visible = true;
        guide.rootGuide.visible = true;
      }
      groupParent = model;
      const orbits = orbitGroups.get(model.body.id);
      if (orbits) {
        orbits.visible = true;
        orbits.position.copy(model.au).sub(cameraAU).multiplyScalar(SCENE_UNITS_PER_AU);
      }
      return;
    }
    // 衛星接近中: 現在位置・向きに共用ガイドを合わせる。
    moonSpecForFocus = guideSpecFor(model.body.id);
    groupParent = model.parent;
    moonGuide.visible = true;
    moonGuide.position.copy(model.surface.position);
    moonGuide.quaternion.copy(model.surface.quaternion);
    moonGuide.scale.setScalar(model.radius);
    tidal.visible = Boolean(moonSpecForFocus?.isSynchronous);
    const orbits = orbitGroups.get(model.body.parentId);
    if (orbits) {
      orbits.visible = true;
      orbits.position.copy(model.parent.au).sub(cameraAU).multiplyScalar(SCENE_UNITS_PER_AU);
    }
  }

  function forward(camera) {
    return camera.getWorldDirection(new THREE.Vector3());
  }

  // 画面内ラベルを投影し、近すぎるものは優先度で間引く。
  // ヘッダー（上）と操作ボタン（下）に重ならないよう保護マージンを取る。
  function projectLabels(camera, width, height) {
    if (!enabled || !focusModel || width < 1 || height < 1) return [];
    const MARGIN_TOP = 56, MARGIN_BOTTOM = 148, MARGIN_SIDE = 24;
    const forwardVector = forward(camera);
    const occupied = [];
    const labels = [];
    const place = (world, id, text, tone, priority) => {
      const clone = world.clone();
      const relative = clone.clone().sub(camera.position);
      if (relative.dot(forwardVector) <= 0) return;
      const projected = clone.project(camera);
      if (projected.z < -1 || projected.z > 1) return;
      const x = (projected.x + 1) * width * .5;
      const y = (1 - projected.y) * height * .5;
      if (x < MARGIN_SIDE || y < MARGIN_TOP || x > width - MARGIN_SIDE || y > height - MARGIN_BOTTOM) return;
      for (const point of occupied) {
        if (Math.hypot(point.x - x, point.y - y) < 46) return;
      }
      occupied.push({ x, y });
      labels.push({ id, text, x, y, tone, priority });
    };

    const model = focusModel;
    const spec = moonSpecForFocus ?? guideSpecFor(model.body.id);
    if (!model.parent) {
      const guide = planetGuides.get(model.body.id);
      if (!guide || !spec) return [];
      const north = new THREE.Vector3(0, guide.axisHalf * 1.02, 0)
        .applyQuaternion(model.axial.quaternion).add(model.position);
      place(north, `${model.body.id}-axis`, spec.axisLabel, 'axis', 0);
      const spinPoint = new THREE.Vector3().fromArray(guide.spinTip)
        .applyAxisAngle(UP, guide.spinGroup.rotation.y)
        .applyQuaternion(model.axial.quaternion).add(model.position);
      place(spinPoint, `${model.body.id}-spin`, spec.spinLabel,
        spec.spinSign < 0 ? 'retro' : 'axis', 0);
      if (!spec.isSun) {
        place(guide.eclipticPoint.clone().add(model.position), `${model.body.id}-plane`,
          '公転面', 'plane', 1);
      }
    } else if (spec) {
      const north = new THREE.Vector3(0, spec.guideRadii.axisHalf * model.radius * 1.02, 0)
        .applyQuaternion(model.surface.quaternion).add(model.surface.position);
      place(north, `${model.body.id}-axis`, spec.axisLabel, 'axis', 0);
    }

    // 兄弟衛星の名前（画面内にあるものだけ）。
    if (groupParent) {
      for (const moonModel of moons.models) {
        if (moonModel.parent !== groupParent) continue;
        const body = moonModel.body;
        const retro = isRetrogradeMoon(body);
        const text = retro ? `${body.name}（逆向き）` : body.name;
        const anchor = moonModel.surface.position.clone();
        place(anchor, `moon-${body.id}`, text, retro ? 'moon-retro' : 'moon', 2);
      }
    }
    labels.sort((a, b) => a.priority - b.priority);
    return labels.map(({ priority, ...label }) => label);
  }

  function update(dt, paused, reducedMotion) {
    if (!enabled) return;
    if (paused || reducedMotion) return;
    for (const guide of planetGuides.values()) {
      if (!guide.axialGuide.visible) continue;
      guide.spinGroup.rotation.y += (guide.spec.spinSign < 0 ? -1 : 1) * SPIN_SPEED * dt;
    }
  }

  function dispose() {
    for (const guide of planetGuides.values()) {
      guide.axialGuide.removeFromParent();
      guide.rootGuide.removeFromParent();
    }
    for (const group of orbitGroups.values()) group.removeFromParent();
    moonGuide.removeFromParent();
    for (const item of disposables) item.dispose?.();
    disposables.length = 0;
  }

  return { setEnabled, place, update, projectLabels, dispose };
}
