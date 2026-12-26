import * as THREE from 'three';
import { MAP_LEVELS, preferredMapSize } from './texture-policy.mjs?v=20261206-interplanetary';

// 地球の多層マップ・地球型惑星の法線マップ・太陽表面マップを補助ロードする定義。
const EXTRA_MAPS = {
  sun: [
    { file: 'sun-2048.webp', hiFile: 'sun-4096.webp', target: 'surface', uniform: 'observationMap', flag: 'observationMix', srgb: true },
  ],
  earth: [
    { file: 'earth-night-2048.webp', target: 'surface', uniform: 'nightMap', flag: 'hasNightMap', srgb: true },
    { file: 'earth-clouds-2048.webp', hiFile: 'earth-clouds-4096.webp', target: 'both', uniform: 'cloudMap', flag: 'hasCloudMap', srgb: false },
    { file: 'earth-specular-2048.webp', target: 'surface', uniform: 'specularMap', flag: 'hasSpecularMap', srgb: false },
    { file: 'earth-normal-2048.webp', target: 'surface', uniform: 'normalMap', flag: 'hasNormalMap', srgb: false },
  ],
  mercury: [
    { file: 'mercury-normal-1024.webp', hiFile: 'mercury-normal-2048.webp', target: 'surface', uniform: 'normalMap', flag: 'hasNormalMap', srgb: false },
  ],
  mars: [
    { file: 'mars-normal-2048.webp', target: 'surface', uniform: 'normalMap', flag: 'hasNormalMap', srgb: false },
  ],
};

export function makePlanetMaps(models, maxTextureSize, anisotropy) {
  const loader = new THREE.TextureLoader();
  const eye = new THREE.Vector3(), projected = new THREE.Vector3(), offset = new THREE.Vector3();
  const entries = models.filter(model => MAP_LEVELS[model.body.id]).map(model => ({
    model, previewSize: MAP_LEVELS[model.body.id][0], requestedPreview: false, angular: 0, size: 0, blend: 0,
  }));
  const modelById = new Map(models.map(model => [model.body.id, model]));
  const failed = new Set();
  const extraLoaded = new Set();
  const extraTextures = [];
  let detail, pending, desired, stopped = false;
  let nextSurvey = 0;

  function load(entry, size, ready) {
    const prefix = entry.model.body.id === 'earth' ? 'earth-day' : entry.model.body.id;
    const key = `${prefix}-${size}`;
    loader.load(new URL(`./textures/${key}.webp`, import.meta.url).href, texture => {
      if (stopped) { texture.dispose(); return; }
      texture.colorSpace = THREE.SRGBColorSpace;
      texture.wrapS = THREE.RepeatWrapping;
      texture.anisotropy = Math.min(4, anisotropy);
      texture.needsUpdate = true;
      ready(texture);
    }, undefined, () => {
      failed.add(key);
      if (!stopped) ready(null);
    });
  }

  function requestExtras(bodyId) {
    if (extraLoaded.has(bodyId) || !EXTRA_MAPS[bodyId]) return;
    const model = modelById.get(bodyId);
    if (!model) return;
    extraLoaded.add(bodyId);
    const preferHiRes = maxTextureSize >= 4096 && !(typeof matchMedia === 'function' && matchMedia('(pointer: coarse)').matches);
    for (const spec of EXTRA_MAPS[bodyId]) {
      const file = (spec.hiFile && preferHiRes) ? spec.hiFile : spec.file;
      loader.load(new URL(`./textures/${file}`, import.meta.url).href, texture => {
        if (stopped) { texture.dispose(); return; }
        texture.colorSpace = spec.srgb ? THREE.SRGBColorSpace : THREE.NoColorSpace;
        texture.wrapS = THREE.RepeatWrapping;
        texture.anisotropy = Math.min(4, anisotropy);
        texture.needsUpdate = true;
        extraTextures.push(texture);
        const surfU = model.surface.material.uniforms;
        if (surfU[spec.uniform]) surfU[spec.uniform].value = texture;
        if (surfU[spec.flag]) surfU[spec.flag].value = 1;
        if (spec.target === 'both' && model.clouds) {
          const cloudU = model.clouds.material.uniforms;
          if (cloudU[spec.uniform]) cloudU[spec.uniform].value = texture;
          if (cloudU[spec.flag]) cloudU[spec.flag].value = 1;
        }
      });
    }
  }

  function assign(entry, texture) {
    entry.model.surface.material.uniforms.observationMap.value = texture || null;
    if (!texture) entry.blend = 0;
  }

  function requestPreview(entry) {
    if (entry.requestedPreview || entry.previewSize > maxTextureSize) return;
    entry.requestedPreview = true;
    load(entry, entry.previewSize, texture => {
      entry.preview = texture;
      entry.previewFinished = true;
      if (detail?.entry !== entry) assign(entry, texture);
    });
  }

  // 起動直後の主役となる地球と太陽は初期表示から高品位マップを準備する。
  const earthEntry = entries.find(e => e.model.body.id === 'earth');
  if (earthEntry) {
    requestPreview(earthEntry);
    requestExtras('earth');
  }
  requestExtras('sun');

  function survey(camera, quality, coarse, focus) {
    camera.getWorldDirection(eye);
    if (focus?.body?.id) requestExtras(focus.body.id);
    for (const entry of entries) {
      const { model } = entry;
      if (model !== focus) { entry.angular = entry.size = 0; continue; }
      offset.subVectors(model.position, camera.position);
      const ratio = model.radius / offset.length();
      projected.copy(model.position).project(camera);
      const extent = Math.min(.7, ratio * 2.8);
      const visible = offset.dot(eye) > 0 && Math.abs(projected.y) < 1 + extent
        && Math.abs(projected.x) < 1 + extent / camera.aspect;
      entry.angular = visible ? ratio : 0;
      const held = detail?.entry === entry || desired?.entry === entry;
      entry.size = preferredMapSize(model.body.id, entry.angular * (held ? 1.12 : 1), quality, coarse, maxTextureSize);
      if (entry.size) requestPreview(entry);
    }
    const eligible = entries.filter(entry => entry.size > entry.previewSize
      && !failed.has(`${entry.model.body.id}-${entry.size}`));
    const best = eligible.sort((a, b) => b.angular - a.angular)[0];
    desired = best && { entry: best, size: best.size };
    if (detail && (!desired || detail.entry !== desired.entry || detail.size !== desired.size)) {
      assign(detail.entry, detail.entry.preview);
      detail.texture.dispose();
      detail = undefined;
    }
    if (!desired || detail || pending || !desired.entry.previewFinished) return;
    pending = desired;
    const request = pending;
    load(request.entry, request.size, texture => {
      pending = undefined;
      if (!texture) return;
      if (desired?.entry !== request.entry || desired.size !== request.size) { texture.dispose(); return; }
      detail = { ...request, texture };
      assign(request.entry, texture);
    });
  }

  return {
    update(time, dt, camera, quality, coarse, focus) {
      if (time >= nextSurvey) {
        nextSurvey = time + 190;
        survey(camera, quality, coarse, focus);
      }
      for (const entry of entries) {
        const { uniforms } = entry.model.surface.material;
        if (uniforms.observationMap.value) entry.blend = Math.min(1, entry.blend + dt * 3.7);
        uniforms.observationMix.value = entry.blend;
      }
    },
    dispose() {
      stopped = true;
      detail?.texture.dispose();
      for (const entry of entries) entry.preview?.dispose();
      for (const tex of extraTextures) tex.dispose();
    },
  };
}
