// 接近ビューで名所を 3D 位置から画面座標へ投影する純粋寄りの描画補助。
// Three.js の行列とカメラを使うが、DOM には触れない。
import * as THREE from 'three';
import { latLonToUnitVector, landmarksFor } from './landmarks-data.mjs?v=20261206-interplanetary';
import { isInCutWedge } from './interior-data.mjs?v=20261206-interplanetary';

// 画面の端に寄りすぎたピンは操作しづらいので、UI 保護マージン内だけ返す。
const MARGIN = Object.freeze({ top: 56, bottom: 148, side: 28 });

const local = new THREE.Vector3();
const world = new THREE.Vector3();
const center = new THREE.Vector3();
const normal = new THREE.Vector3();
const toCamera = new THREE.Vector3();
const screen = new THREE.Vector3();
const axialRotated = new THREE.Vector3();

export function projectLandmarks({ model, bodyId, isMoon = false, camera, width, height, interior }) {
  const landmarks = landmarksFor(bodyId);
  if (!model || !landmarks.length || !(width > 0) || !(height > 0)) return [];
  model.surface.updateWorldMatrix(true, false);
  const surfaceMatrix = model.surface.matrixWorld;
  const axialMatrix = isMoon ? surfaceMatrix : model.axial.matrixWorld;
  center.setFromMatrixPosition(surfaceMatrix);
  const cutOpen = Boolean(interior) && interior.blend > 0.15 && interior.halfAngle > 0.0005;
  // 惑星の断面は surface の自転角で方位を回して判定する（シェーダーと同じ）。
  const spin = isMoon ? 0 : (model.surface.rotation?.y ?? 0);
  const cosSpin = Math.cos(spin);
  const sinSpin = Math.sin(spin);

  const pins = [];
  // 環の名所が惑星の奥へ回り込んだとき、球体の内側に浮いて見えないよう
  // スクリーン上の惑星半径を求めておく。
  screen.copy(center).project(camera);
  const centerX = (screen.x + 1) * width / 2;
  const centerY = (1 - screen.y) * height / 2;
  const camDistance = Math.max(1e-6, camera.position.distanceTo(center));
  const pxPerUnit = height / (2 * Math.tan((camera.fov ?? 45) * Math.PI / 360));
  const planetScreenRadius = (model.radius / camDistance) * pxPerUnit;
  for (const item of landmarks) {
    let ringPoint = false;
    if (item.ringRadius) {
      // 環は axial ローカルの赤道面（y=0）に敷かれている。半径は
      // 赤道半径 model.radius × ringRadius で、matrixWorld のスケールは 1。
      const ringRadius = item.ringRadius * model.radius;
      let lon = item.lon * Math.PI / 180;
      local.set(ringRadius * Math.cos(lon), 0, -ringRadius * Math.sin(lon));
      world.copy(local).applyMatrix4(axialMatrix);
      // 惑星の奥に回り込んで球体へ重なる場合は、同じ半径の環の手前側へ
      // 回して表示する（環の間隙は一周するので、見える側に出してよい）。
      screen.copy(world).project(camera);
      const px = (screen.x + 1) * width / 2;
      const py = (1 - screen.y) * height / 2;
      normal.copy(world).sub(center);
      toCamera.copy(camera.position).sub(world);
      const behind = normal.dot(toCamera) < 0;
      if (behind && Math.hypot(px - centerX, py - centerY) < planetScreenRadius) {
        lon += Math.PI;
        local.set(ringRadius * Math.cos(lon), 0, -ringRadius * Math.sin(lon));
        world.copy(local).applyMatrix4(axialMatrix);
      }
      ringPoint = true;
    } else {
      const unit = latLonToUnitVector(item.lat, item.lon);
      // 表面からわずかに浮かせて z-fighting を避ける。
      local.set(unit[0], unit[1], unit[2]).multiplyScalar(1.01);
      world.copy(local).applyMatrix4(surfaceMatrix);
      normal.copy(world).sub(center).normalize();
      toCamera.copy(camera.position).sub(world).normalize();
      if (!isFrontFacing(normal, toCamera)) continue;
      if (cutOpen) {
        axialRotated.set(
          cosSpin * unit[0] + sinSpin * unit[2],
          unit[1],
          -sinSpin * unit[0] + cosSpin * unit[2],
        );
        const azimuth = Math.atan2(axialRotated.z, axialRotated.x);
        if (isInCutWedge(azimuth, interior.yaw ?? 0, interior.halfAngle)) continue;
      }
    }

    screen.copy(world).project(camera);
    if (!(screen.z >= -1 && screen.z <= 1)) continue;
    const x = (screen.x + 1) * width / 2;
    const y = (1 - screen.y) * height / 2;
    if (x < MARGIN.side || x > width - MARGIN.side) continue;
    if (y < MARGIN.top || y > height - MARGIN.bottom) continue;
    // 環のピンが（手前側へ回してもなお）惑星のシルエット内に重なる場合だけ伏せる。
    if (ringPoint && Math.hypot(x - centerX, y - centerY) < planetScreenRadius * .98) continue;
    pins.push({
      id: item.id,
      bodyId: item.bodyId,
      name: item.name,
      kind: item.kind,
      summary: item.summary,
      note: item.note ?? '',
      lat: item.lat,
      lon: item.lon,
      ring: Boolean(item.ringRadius),
      x,
      y,
      depth: screen.z,
    });
  }
  pins.sort((a, b) => a.depth - b.depth);
  return pins;
}

// 表面の法線がカメラ側を向いているか（裏側カリング）。
export function isFrontFacing(worldNormal, toCameraDir, threshold = 0.08) {
  return worldNormal.x * toCameraDir.x
    + worldNormal.y * toCameraDir.y
    + worldNormal.z * toCameraDir.z > threshold;
}
