import * as THREE from 'three';
import { BODIES, SCENE_UNITS_PER_AU, setPositionProvider } from './bodies.mjs?v=20261206-interplanetary';
import { MOONS } from './moons.mjs?v=20261206-interplanetary';
import { makeSky } from './sky.mjs?v=20261206-interplanetary';
import { createWorld } from './world.mjs?v=20261206-interplanetary';
import { makeDust } from './dust.mjs?v=20261206-interplanetary';
import { makePlanetMaps } from './planet-maps.mjs?v=20261206-interplanetary';
import {
  dateToJ2000Days, formatCalendarDate, formatIsoDate, realPositionAt,
} from './ephemeris.mjs?v=20261206-interplanetary';
import {
  TELESCOPE_TARGETS, computeMinimapLayout, computeTelescopeView, sampleGeocentricTrack,
} from './telescope-math.mjs?v=20261206-interplanetary';
import {
  easedTravel, observationDistance, orbitAngles, orbitDirection, orbitPitchBounds, overheadPose, satelliteTransferPoint, travelDistance,
} from './views.mjs?v=20261206-interplanetary';
import { comparisonBodyCaption, comparisonDistance, comparisonLayout } from './comparison-layout.mjs?v=20261206-interplanetary';
import { createEarthComparison } from './comparison.mjs?v=20261206-interplanetary';
import { approachStreak } from './dust-field.mjs?v=20261206-interplanetary';
import { CUT_HALF_ANGLE, computeCutYaw, hasInterior, interiorFor, wrapAngle } from './interior-data.mjs?v=20261206-interplanetary';
import { LIGHT_PULSE_MAX_AU, computeOverviewTiltPose, lightPulseRadiusAU } from './light-travel.mjs?v=20261206-interplanetary';
import { GEOCENTRIC_PRESETS, geocentricPresetFor } from './geocentric-orbits.mjs?v=20261206-interplanetary';
import { hasLandmarks } from './landmarks-data.mjs?v=20261206-interplanetary';
import { projectLandmarks } from './landmarks.mjs?v=20261206-interplanetary';
import { halleyPerihelionDays, SMALL_BODIES, smallBodyPositionAt } from './small-bodies-data.mjs?v=20261206-interplanetary';
import { composeSnapshotCanvas } from './snapshot.mjs?v=20261206-interplanetary';
import {
  GRAND_TOUR_DWELL_SEC, INTERPLANETARY_DURATION_SEC, computeInterplanetaryRoute,
  formatFlightTelemetry, formatFlightDistance, formatLightTravel, getTourStops,
  layoutSkyMarkers, nextDestinationFor, sampleInterplanetaryPose,
} from './interplanetary.mjs?v=20261206-interplanetary';

const up = new THREE.Vector3(0, 1, 0);
const sunView = new THREE.Vector3(-15, 8.7, 14).normalize();
const lookingDown = new THREE.Quaternion().setFromAxisAngle(new THREE.Vector3(1, 0, 0), -Math.PI / 2);
const qualityNames = ['軽量', '省電力', 'バランス', '高精細'];
const dayFormat = new Intl.NumberFormat('ja-JP', { maximumFractionDigits: 1 });
const ringExtents = { saturn: 2.34, uranus: 2.03 };
const bodyById = new Map([...BODIES, ...MOONS].map(body => [body.id, body]));
// 比較側に使う代表テクスチャ。用意の無い天体は色と陰影だけで表示する。
const COMPARISON_MAPS = {
  earth: './textures/earth-1024.webp',
  mercury: './textures/mercury-1024.webp',
  venus: './textures/venus-720.webp',
  mars: './textures/mars-1024.webp',
  jupiter: './textures/jupiter-1024.webp',
  saturn: './textures/saturn-720.webp',
  uranus: './textures/uranus-720.webp',
  neptune: './textures/neptune-720.webp',
};
const ringInnerRatios = { saturn: 1.21 / 2.34, uranus: 1.53 / 2.03 };
const ringColors = { saturn: '#e8d7ae', uranus: '#9fd6e0' };

export function createViewer($, chart, onContextLost, onObservation, onInteriorChange, onGuidesChange, onGuideLabels, onOverviewState, onCompareChange, onLandmarksChange, onLandmarkPins, onEphemerisChange, onTelescopeState, onGeocentricChange, onSmallBodiesChange, onMissionEvent, onFlightTelemetry, onSkyMarkers, onGrandTourChange) {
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
  let compareTargetId = 'earth';
  let compareBodyModel = earthModel;
  let compareRadius = earthModel.viewingRadius ?? earthModel.radius;
  let compareSignature = '';
  const planetMaps = makePlanetMaps(world.models, renderer.capabilities.maxTextureSize, renderer.capabilities.getMaxAnisotropy());
  const aim = new THREE.Vector3(), direction = new THREE.Vector3();
  const sunward = new THREE.Vector3(), flank = new THREE.Vector3(), eye = new THREE.Vector3();
  const cameraAU = new THREE.Vector3(), bodyAU = new THREE.Vector3(), overviewAU = new THREE.Vector3();
  const earthAU = new THREE.Vector3(), geocentricTarget = new THREE.Vector3();
  const parentAU = new THREE.Vector3(), arrivalAU = new THREE.Vector3();
  const prevAU = new THREE.Vector3(), stepAU = new THREE.Vector3();
  const currentViewProjection = new THREE.Matrix4(), prevViewProjection = new THREE.Matrix4();
  const relative = new THREE.Vector3(), screen = new THREE.Vector3();
  const targetScene = new THREE.Vector3();
  const viewMatrix = new THREE.Matrix4();
  const aimQuaternion = new THREE.Quaternion();
  // 星間フライト用の作業ベクトル。
  const flightFromAU = new THREE.Vector3(), destinationAU = new THREE.Vector3(), scratchAU = new THREE.Vector3();
  // 星間フライトの視線補間用クォータニオン（出発天体→目的天体）。
  const flightFromQuaternion = new THREE.Quaternion(), flightLookQuaternion = new THREE.Quaternion();
  // 真上へ戻る帰還の注視点と、Parallel Transport（最小回転追尾）用の作業インスタンス。
  const lookAU = new THREE.Vector3();
  const returnWantForward = new THREE.Vector3(), returnDeltaQuat = new THREE.Quaternion();
  let mode = 'overview', visit, orbitOpacity = 1;
  let compareOn = false, compareBlend = 0, compareFade = 0;
  // 内部観察（1/4 カットアウェイ）の状態。blend は開閉のなめらかさ用。
  let interiorOn = false, interiorBlend = 0, interiorYaw = 0, interiorLayer = -1;
  // 3D物理ガイドの状態。
  let guidesOn = false, guideSignature = '';
  // 名所ピンの状態。
  let landmarksOn = false, landmarkSignature = '';
  // 真上ビューの Phase 2 演出（3Dチルト・光速パルス・ケプラー扇形）。
  let overviewTiltDeg = 0;
  const pulse = { active: false, elapsedSec: 0, speedScale: 60, radiusAU: 0 };
  const kepler = { enabled: false, bodyId: 'mercury' };
  // 地球中心（天動説視点）の状態。既定の軌跡は「今から描く（live）」。
  const geocentric = { enabled: false, bodyId: 'venus', trailMode: 'live', trailStartDays: 0 };
  // 全軌道から地球中心へ移るときの第1段階（内惑星へズームイン）の予約。
  // 値が入っている間はUI上「押下中」として扱い、再押下でキャンセルできる。
  let pendingGeocentric = null;
  let nextOverviewNotify = 0;
  const tiltEye = new THREE.Vector3(), tiltLook = new THREE.Vector3();
  const tiltMatrix = new THREE.Matrix4();
  const interiorLocal = new THREE.Vector3(), interiorInverse = new THREE.Quaternion();
  const comparePosition = new THREE.Vector3(), compareRight = new THREE.Vector3();
  // The fit only changes with the target, projection or base distance, so the
  // bisection result is cached instead of being solved every frame.
  const compareFit = { model: undefined, fov: 0, aspect: 0, base: 0, units: 0 };
  // Manual view offsets are measured from the arrival pose of the current
  // visit, so orbit growth and the sunlit side still drive the base view.
  let orbitYaw = 0, orbitPitch = 0, baseElevation = 0;
  const drag = { id: null, x: 0, y: 0 };
  let width = 1, height = 1, priorInner = chart.inner(), zoom;
  let level = coarse.matches ? 1 : 3, ceiling = coarse.matches ? 2 : 3;
  let days = 0, spinDays = 0, clock = 0, paused = false, rate = Number($('time-rate').value);
  let frame, previousTime, nextChart = 0, nextReadout = 0;
  let perfTime = 0, perfFrames = 0, fastWindows = 0, warmup = 1.4, active = true;
  let dustPrimed = false, dustSkipStreak = false;
  const modal = () => Boolean(document.querySelector('dialog[open]'));
  // 実暦モード（JPL 近似暦）の状態。ON のとき位置計算を実暦へ差し替える。
  let ephemerisOn = false;
  // 望遠鏡モードの状態。
  let telescopeTargetId = 'venus';
  let nextTelescopeNotify = 0;
  const telescopeTrackCache = { key: '', value: null };
  // 小天体レイヤーの状態。outerZoom は全軌道表示のときのカメラ高度の倍率。
  let smallBodiesOn = false;
  const smallBodyOptions = { belt: true, orbits: true, outerZoom: true };
  let smallBodySignature = '';
  let saturnEdgeNotified = false;
  let nextSmallBodiesNotify = 0;
  let pendingSnapshot = null;
  // 星間ダイレクトフライト（3 フェーズ曲線軌道）の表示状態。
  let flightTelemetryOn = false, nextTelemetryAt = 0;
  // 夜空に重ねる他の天体マーカーの表示状態。
  let skyMarkersOn = false, skyMarkerSignature = '', nextSkyMarkersAt = 0;
  // 自動グランドツアーの巡回状態。
  const grandTour = { active: false, index: -1, dwellElapsed: 0 };
  let grandTourSignature = '';
  let nextGrandTourNotify = 0;

  // 実暦モードの状態スナップショット。
  function ephemerisSnapshot() {
    return {
      on: ephemerisOn,
      days,
      dateLabel: formatCalendarDate(days),
      isoDate: formatIsoDate(days),
    };
  }

  function notifyEphemeris() {
    onEphemerisChange?.(ephemerisSnapshot());
  }

  // 経過日数の表示。実暦中は暦日、通常は経過日数。
  function updateElapsedReadout() {
    $('elapsed-days').textContent = ephemerisOn
      ? formatCalendarDate(days)
      : `経過 ${dayFormat.format(days)} 日`;
  }

  function setEphemerisMode(enabled, dateOrIso) {
    const want = Boolean(enabled);
    if (want) {
      setPositionProvider(realPositionAt);
      days = dateToJ2000Days(dateOrIso ?? new Date());
      ephemerisOn = true;
    } else {
      setPositionProvider(null);
      days = 0;
      ephemerisOn = false;
    }
    updateElapsedReadout();
    notifyEphemeris();
    return ephemerisSnapshot();
  }

  function setEphemerisDate(dateOrIso) {
    return setEphemerisMode(true, dateOrIso);
  }

  function getEphemerisState() {
    return ephemerisSnapshot();
  }

  // 望遠鏡ビューの状態スナップショット。HUD はこれだけを見て描き直す。
  function telescopeSnapshot() {
    const active = mode === 'telescope';
    if (!active) {
      return {
        active: false, on: ephemerisOn, targetId: telescopeTargetId,
        dateLabel: formatCalendarDate(days), info: null, minimap: null, track: null,
      };
    }
    const view = computeTelescopeView(telescopeTargetId, days);
    if (!view) {
      return {
        active: true, on: ephemerisOn, targetId: telescopeTargetId,
        dateLabel: formatCalendarDate(days), info: null, minimap: null, track: null,
      };
    }
    // 内惑星は見かけの折り返しが短いので、軌跡は火星と外惑星だけで作る。
    const outer = telescopeTargetId !== 'venus' && telescopeTargetId !== 'mercury';
    let track = null;
    if (outer) {
      const key = `${telescopeTargetId}:${Math.round(days)}`;
      if (telescopeTrackCache.key !== key) {
        telescopeTrackCache.key = key;
        telescopeTrackCache.value = sampleGeocentricTrack(telescopeTargetId, days);
      }
      track = telescopeTrackCache.value;
    }
    return {
      active: true,
      on: ephemerisOn,
      targetId: telescopeTargetId,
      dateLabel: ephemerisOn ? formatCalendarDate(days) : '',
      info: {
        name: view.name,
        distanceAU: view.distanceAU,
        angularDiameterArcsec: view.angularDiameterArcsec,
        illuminatedPercent: view.illuminatedPercent,
        elongationDeg: view.elongationDeg,
        side: view.side,
        configurationLabel: view.configurationLabel,
        motionLabel: view.motionLabel,
        isApparentReverse: view.isApparentReverse,
        tooCloseToSun: view.tooCloseToSun,
      },
      minimap: computeMinimapLayout(telescopeTargetId, days),
      track,
    };
  }

  function notifyTelescope() {
    onTelescopeState?.(telescopeSnapshot());
  }

  function enterTelescope(bodyId = 'venus', { date, speedDaysPerSec } = {}) {
    stopGrandTour();
    const id = TELESCOPE_TARGETS.includes(bodyId) ? bodyId : 'venus';
    telescopeTargetId = id;
    telescopeTrackCache.key = '';
    if (date != null) setEphemerisMode(true, date);
    if (Number.isFinite(speedDaysPerSec) && speedDaysPerSec > 0) {
      setTimeRate(speedDaysPerSec);
      setPaused(false);
    }
    resetOverviewEffects();
    setComparison(false);
    resetInterior();
    resetGuides();
    resetLandmarks();
    orbitYaw = orbitPitch = 0;
    showMode('telescope');
    world.setHiddenBody?.('earth');
    notifyOverview();
    $('announce').textContent = `${bodyById.get(id)?.name ?? '惑星'}を地球から見ます。`;
    notifyTelescope();
    return telescopeSnapshot();
  }

  function exitTelescope() {
    if (mode !== 'telescope') return false;
    world.setHiddenBody?.(null);
    cameraAU.copy(overviewAU);
    camera.quaternion.copy(lookingDown);
    camera.fov = camera.aspect < .82 ? 55 : 51;
    camera.updateProjectionMatrix();
    orbitOpacity = 1;
    showMode('overview');
    notifyOverview();
    $('announce').textContent = '太陽系を真上から表示しました。';
    notifyTelescope();
    return true;
  }

  function setTelescopeTarget(bodyId) {
    if (!TELESCOPE_TARGETS.includes(bodyId)) return false;
    telescopeTargetId = bodyId;
    telescopeTrackCache.key = '';
    if (mode === 'telescope') notifyTelescope();
    return true;
  }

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

  // 真上ビュー演出の状態スナップショット（app 側の HUD 更新用）。
  function overviewSnapshot() {
    return {
      tiltDeg: overviewTiltDeg,
      pulse: {
        active: pulse.active, elapsedSec: pulse.elapsedSec,
        speedScale: pulse.speedScale, radiusAU: pulse.radiusAU,
      },
      kepler: { enabled: kepler.enabled, bodyId: kepler.bodyId },
      geocentric: {
        enabled: geocentric.enabled, bodyId: geocentric.bodyId,
        trailMode: geocentric.trailMode, trailStartDays: geocentric.trailStartDays,
        pending: Boolean(pendingGeocentric),
      },
      days,
    };
  }

  function notifyOverview() {
    onOverviewState?.(overviewSnapshot());
  }

  // 地球中心モードの状態スナップショット。
  function geocentricSnapshot() {
    const preset = geocentricPresetFor(geocentric.bodyId);
    return {
      enabled: geocentric.enabled,
      pending: Boolean(pendingGeocentric),
      bodyId: geocentric.bodyId,
      trailMode: geocentric.trailMode,
      trailStartDays: geocentric.trailStartDays,
      days,
      preset: {
        id: preset.id, name: preset.name, shortName: preset.shortName,
        note: preset.note, color: preset.color, viewSpanAU: preset.viewSpanAU,
        spanDays: preset.spanDays, spanYears: preset.spanYears,
        recommendedSpeed: preset.recommendedSpeed,
      },
    };
  }

  function notifyGeocentric() {
    onGeocentricChange?.(geocentricSnapshot());
    notifyOverview();
  }

  // 公開 API: 真上ビュー演出の操作。
  function setOverviewTilt(deg) {
    const next = Math.min(72, Math.max(0, Number.isFinite(deg) ? deg : 0));
    if (next === overviewTiltDeg) return overviewTiltDeg;
    overviewTiltDeg = next;
    if (mode === 'overview' && next === 0) {
      cameraAU.copy(overviewAU);
      camera.quaternion.copy(lookingDown);
    }
    notifyOverview();
    return overviewTiltDeg;
  }

  function startLightPulse(speedScale = 60) {
    if (Number.isFinite(speedScale) && speedScale > 0) pulse.speedScale = speedScale;
    pulse.active = true;
    pulse.elapsedSec = 0;
    pulse.radiusAU = 0;
    notifyOverview();
    return overviewSnapshot().pulse;
  }

  function stopLightPulse() {
    pulse.active = false;
    pulse.radiusAU = 0;
    notifyOverview();
    return overviewSnapshot().pulse;
  }

  function setLightPulseSpeed(scale) {
    if (!Number.isFinite(scale) || scale <= 0) return pulse.speedScale;
    pulse.speedScale = scale;
    notifyOverview();
    return pulse.speedScale;
  }

  function setKeplerMode({ enabled = false, bodyId } = {}) {
    kepler.enabled = Boolean(enabled) && mode === 'overview';
    if (typeof bodyId === 'string' && bodyId) kepler.bodyId = bodyId;
    notifyOverview();
    return { ...overviewSnapshot().kepler };
  }

  // 地球中心モード用のカメラ高度。プリセットの viewSpanAU が枠に収まる距離を求める。
  // views.mjs の overheadPose はそのまま（太陽中心の契約を変えない）。
  function geocentricPoseBase() {
    const preset = geocentricPresetFor(geocentric.bodyId);
    const box = chart.frameBounds();
    const widthAU = Math.max(1, box.width);
    const heightAU = Math.max(1, box.height);
    const padding = Math.min(29, Math.min(widthAU, heightAU) * .085);
    const unit = Math.max(1, Math.min(widthAU, heightAU) / 2 - padding) / preset.viewSpanAU;
    const altitude = height / (2 * Math.tan(camera.fov * Math.PI / 360) * unit);
    return [
      (width / 2 - box.left - box.width / 2) / unit,
      altitude,
      (height / 2 - box.top - box.height / 2) / unit,
    ];
  }

  // 第1段階（内惑星へのズームイン）が終わった瞬間に地球中心モードを ON にし、
  // 太陽から地球の上空へ 1.6 秒かけてスライド移動を始める。
  function resumePendingGeocentric() {
    if (pendingGeocentric === null) return;
    pendingGeocentric = null;
    geocentric.enabled = mode === 'overview';
    if (!geocentric.enabled) {
      notifyGeocentric();
      return;
    }
    updateOverviewPoint(chart.inner());
    zoom = { from: cameraAU.clone(), elapsed: 0, duration: 1.6 };
    notifyGeocentric();
  }

  // 公開 API: 地球中心モードの切替。ON の間は地球が画面中央に静止する。
  function setGeocentricMode({ enabled = false, bodyId, trailMode, resetLive = false } = {}) {
    const previousBodyId = geocentric.bodyId;
    if (typeof bodyId === 'string' && GEOCENTRIC_PRESETS[bodyId]) geocentric.bodyId = bodyId;
    if (trailMode === 'full' || trailMode === 'live') geocentric.trailMode = trailMode;
    const was = geocentric.enabled;
    const on = Boolean(enabled) && mode === 'overview';
    const changedBody = geocentric.bodyId !== previousBodyId;
    if (!on) {
      // 太陽中心へ戻す要求では2段階演出の予約も破棄する。
      pendingGeocentric = null;
      geocentric.enabled = false;
      notifyGeocentric();
      return geocentricSnapshot();
    }
    // 新しく ON にするたび、既定は「今から描く（live）」でゼロから描き始める。
    if (!was) {
      if (trailMode !== 'full') geocentric.trailMode = 'live';
      geocentric.trailStartDays = days;
    } else if (resetLive || trailMode === 'live') {
      geocentric.trailStartDays = days;
    }
    if (!was && !chart.inner()) {
      // 第1段階: 全軌道から内惑星の拡大へ 2.2 秒かけて寄る（太陽中心のまま）。
      pendingGeocentric = geocentric.bodyId;
      geocentric.enabled = false;
      chart.setInner(true);
      priorInner = true;
      updateOverviewPoint(true);
      zoom = { from: cameraAU.clone(), elapsed: 0, duration: 2.2 };
      notifyGeocentric();
      return geocentricSnapshot();
    }
    if (!was) {
      // すでに内惑星の拡大中: 太陽から地球中心へ 1.6 秒で滑らかに移る。
      pendingGeocentric = null;
      updateOverviewPoint(chart.inner());
      zoom = { from: cameraAU.clone(), elapsed: 0, duration: 1.6 };
    } else if (changedBody) {
      // 地球中心内での注目惑星の切替は 1.8 秒でゆったり。
      updateOverviewPoint(chart.inner());
      zoom = { from: cameraAU.clone(), elapsed: 0, duration: 1.8 };
    }
    geocentric.enabled = true;
    notifyGeocentric();
    return geocentricSnapshot();
  }

  function getGeocentricState() {
    return geocentricSnapshot();
  }

  // ---- 小天体レイヤー ----
  function smallBodySnapshot() {
    const state = world?.getSmallBodiesState?.() ?? {};
    return {
      on: smallBodiesOn,
      belt: smallBodyOptions.belt,
      orbits: smallBodyOptions.orbits,
      outerZoom: smallBodyOptions.outerZoom,
      halley: state.halley ?? null,
      count: state.count ?? 0,
    };
  }

  function notifySmallBodies(force = false) {
    const state = smallBodySnapshot();
    const signature = JSON.stringify(state);
    if (!force && signature === smallBodySignature) return state;
    smallBodySignature = signature;
    onSmallBodiesChange?.(state);
    return state;
  }

  function smallBodiesNeedOuterZoom() {
    return smallBodiesOn && smallBodyOptions.outerZoom && !chart.inner() && !geocentric.enabled;
  }

  function setSmallBodies(on, opts = {}) {
    const next = Boolean(on);
    const beforeZoom = smallBodiesNeedOuterZoom();
    if (opts.belt !== undefined) smallBodyOptions.belt = Boolean(opts.belt);
    if (opts.orbits !== undefined) smallBodyOptions.orbits = Boolean(opts.orbits);
    if (opts.outerZoom !== undefined) smallBodyOptions.outerZoom = Boolean(opts.outerZoom);
    smallBodiesOn = next;
    const heightChanged = beforeZoom !== smallBodiesNeedOuterZoom();
    world?.setSmallBodies?.(smallBodiesOn, {
      belt: smallBodyOptions.belt, orbits: smallBodyOptions.orbits,
      geocentric: geocentric.enabled,
    });
    if (mode === 'overview') {
      updateOverviewPoint();
      if (heightChanged && !reduced.matches) {
        zoom = { from: cameraAU.clone(), elapsed: 0, duration: 1.2 };
      }
    }
    return notifySmallBodies(true);
  }

  function getSmallBodiesState() {
    return smallBodySnapshot();
  }

  // ハレー彗星の近日点へ。実暦では 1986 年 2 月 9 日を使う。
  function jumpHalleyPerihelion() {
    if (!active) return smallBodySnapshot();
    setSmallBodies(true, { belt: true, orbits: true });
    if (ephemerisOn) {
      setEphemerisDate('1986-02-09');
    } else {
      days = halleyPerihelionDays(false);
      updateElapsedReadout();
    }
    // 真上ビューのまま時刻を進め、次フレームの world.place で尾を伸ばす。
    notifySmallBodies(true);
    onMissionEvent?.({ type: 'small-bodies-comet' });
    return smallBodySnapshot();
  }

  // 接近へ移るときは真上ビュー用の演出を解除する。
  function resetOverviewEffects() {
    const changed = overviewTiltDeg !== 0 || pulse.active || kepler.enabled || geocentric.enabled;
    // 接近・望遠鏡へ移るときは地球中心への2段階演出も予約ごと破棄する。
    const hadPending = pendingGeocentric !== null;
    pendingGeocentric = null;
    overviewTiltDeg = 0;
    pulse.active = false;
    pulse.radiusAU = 0;
    kepler.enabled = false;
    if (geocentric.enabled) {
      geocentric.enabled = false;
      notifyGeocentric();
    } else if (hadPending) notifyGeocentric();
    if (changed && !geocentric.enabled) notifyOverview();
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

  // 名所ピンの状態。接近中で名所のある天体だけ有効。
  function landmarkSupported() {
    return mode === 'follow' && Boolean(visit) && hasLandmarks(visit.model.body.id);
  }

  function landmarkSnapshot() {
    return {
      on: landmarksOn && mode === 'follow' && Boolean(visit),
      supported: landmarkSupported(),
      bodyId: mode === 'follow' && visit ? visit.model.body.id : null,
    };
  }

  function publishLandmarks(pins) {
    const signature = pins.map(pin => `${pin.id}:${Math.round(pin.x)}:${Math.round(pin.y)}`).join('|');
    if (signature === landmarkSignature) return;
    landmarkSignature = signature;
    onLandmarkPins?.(pins);
  }

  function setLandmarks(next) {
    const want = Boolean(next) && landmarkSupported() && active;
    if (want === landmarksOn) {
      if (!want) publishLandmarks([]);
      return landmarksOn;
    }
    landmarksOn = want;
    if (!want) publishLandmarks([]);
    onLandmarksChange?.(landmarkSnapshot());
    return landmarksOn;
  }

  function toggleLandmarks() {
    return setLandmarks(!landmarksOn);
  }

  function resetLandmarks() {
    const changed = landmarksOn;
    landmarksOn = false;
    publishLandmarks([]);
    if (changed) onLandmarksChange?.(landmarkSnapshot());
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
    // 小天体 ON かつ全軌道表示では、外縁の軌道まで画面に収まる高さへ広げる。
    if (inner === false && smallBodiesOn && smallBodyOptions.outerZoom && !geocentric.enabled) {
      overviewAU.y *= 1.42;
    }
  }

  // 画面の縦横比から基準の画角を決める（望遠鏡の 28 度は別扱い）。
  function baseFov() {
    return width / height < .82 ? 55 : 51;
  }

  // 画角が変わったときだけ射影行列を更新する。
  function applyFov(next) {
    if (!Number.isFinite(next) || Math.abs(camera.fov - next) < .01) return;
    camera.fov = next;
    camera.updateProjectionMatrix();
  }

  // 天体を観察するときの到着方向と距離（AU 基準）。
  // 接近観察の基準姿勢と星間フライトの到着点で同じ計算を共有する。
  function arrivalView(model, rings, edgeOn, position = bodyAU) {
    if (model.body.a) sunward.copy(position).normalize().negate();
    else sunward.copy(sunView);
    flank.crossVectors(sunward, up).normalize();
    eye.copy(sunward).multiplyScalar(.74).addScaledVector(flank, .60);
    if (rings > 1) {
      eye.addScaledVector(model.axis, -eye.dot(model.axis)).normalize()
        .addScaledVector(model.axis, edgeOn ? .008 : .52);
    } else {
      eye.y += .27;
    }
    eye.normalize();
    const distance = model.isSmallBody && model.body.id === 'halley'
      ? model.viewingRadius * 10.5 / SCENE_UNITS_PER_AU
      : observationDistance(model.viewingRadius ?? model.radius, rings, camera.aspect, camera.fov) / SCENE_UNITS_PER_AU;
    return { eye, distance };
  }

  // 天体の実半径を AU へ換算した接近余裕（曲線軌道の貫通防止に使う）。
  function clearanceAU(model) {
    return Math.max(model.viewingRadius ?? model.radius, 1e-9) / SCENE_UNITS_PER_AU;
  }

  function setDepth(distance, satellite = false, smallBody = false) {    // Deimos has a mean radius of only ~0.00004 scene units. Halley's nucleus
    // is even smaller, so the near plane floor drops further for small bodies.
    const floor = smallBody ? 1e-7 : satellite ? 1e-6 : .0003;
    const near = THREE.MathUtils.clamp(distance * .03, floor, 2400);
    const far = Math.max(45000, cameraAU.length() * SCENE_UNITS_PER_AU + 36000);
    if (Math.abs(camera.near - near) > near * .001 || Math.abs(camera.far - far) > far * .001) {
      camera.near = near;
      camera.far = far;
      camera.updateProjectionMatrix();
    }
  }

  function comparisonExtent() {
    const ring = ringExtents[compareBodyModel.body.id] ?? 1;
    return compareRadius * ring;
  }

  function comparisonPair(model) {
    return comparisonLayout({
      targetRadius: model.viewingRadius ?? model.radius,
      earthRadius: comparisonExtent(),
      ringExtent: ringExtents[model.body.id] ?? 1,
    });
  }

  // 比較相手の表示仕様を world のモデルから組み立てる。
  function comparisonSpec(id) {
    const model = world.target(id);
    const body = model?.body ?? bodyById.get(id);
    if (!body) return null;
    const isSun = body.id === 'sun';
    const radius = model?.radius ?? 1;
    const shapeScale = model?.surface
      ? model.surface.scale.toArray().map(value => value / radius)
      : [1, 1, 1];
    return {
      id: body.id,
      radius,
      shapeScale,
      color: isSun ? '#ffd9a0' : body.color,
      isSun,
      textureUrl: isSun ? null
        : body.parentId ? `./textures/moons/${body.id}.webp`
          : COMPARISON_MAPS[body.id] ?? null,
      ringExtent: ringExtents[body.id] ?? 1,
      ringInner: ringInnerRatios[body.id] ?? .52,
      ringColor: ringColors[body.id] ?? '#e8dcc0',
      axis: model?.parent ? model.surface.quaternion : model?.axial?.quaternion,
      spin: model?.surface ? () => model.surface.rotation.y : undefined,
    };
  }

  function compareSnapshot() {
    const on = compareOn && mode === 'follow';
    const body = compareBodyModel?.body;
    return {
      on,
      compareId: compareTargetId,
      compareName: body?.name ?? '',
      compareKm: body?.km ?? 0,
      caption: on && visit ? comparisonBodyCaption(
        visit.model.body.name, visit.model.body.km, body?.name ?? '地球', body?.km ?? 0,
      ) : '',
    };
  }

  function notifyCompare() {
    const state = compareSnapshot();
    const signature = JSON.stringify(state);
    if (signature === compareSignature) return;
    compareSignature = signature;
    onCompareChange?.(state);
  }

  function setComparisonTarget(bodyId) {
    const model = world.target(bodyId);
    if (!model || !bodyById.has(bodyId)) return false;
    compareTargetId = model.body.id;
    compareBodyModel = model;
    compareRadius = model.viewingRadius ?? model.radius;
    const spec = comparisonSpec(compareTargetId);
    if (spec) comparison?.setBody?.(spec);
    compareFit.model = undefined;
    compareFit.other = undefined;
    if (compareOn) {
      const state = compareSnapshot();
      const note = $('compare-note');
      note.textContent = state.caption;
      note.hidden = false;
    }
    notifyCompare();
    return true;
  }

  function setComparison(next) {
    const wasOn = compareOn;
    compareOn = Boolean(next) && active && mode === 'follow' && Boolean(visit);
    // 比較を開くたびに前回の相手を引き継がず、必ず既定（地球・地球観察時は月）から始める。
    if (compareOn && !wasOn) {
      setComparisonTarget(visit.model.body.id === 'earth' ? 'moon' : 'earth');
    }
    $('compare-earth').setAttribute('aria-pressed', String(compareOn));
    const note = $('compare-note');
    if (compareOn) {
      note.textContent = compareSnapshot().caption;
      note.hidden = false;
      // Start fetching the map while the camera eases back, so the disc is
      // already textured when it becomes visible.
      comparison.prepare();
    } else note.hidden = true;
    notifyCompare();
    return compareOn;
  }

  function showMode(next) {
    mode = next;
    // 星間フライトから離れたら HUD を閉じ、画角を基準へ戻す。
    if (next !== 'travel' && flightTelemetryOn) notifyFlightTelemetry({ active: false });
    if (next !== 'travel' && next !== 'telescope') applyFov(baseFov());
    if (next !== 'follow') hideSkyMarkers();
    mission.dataset.mode = mode;
    // Touch dragging must not scroll or zoom the page while the arrival view
    // is in orbit mode; everywhere else the normal page gestures stay.
    stage.style.touchAction = mode === 'follow' ? 'none' : '';
    back.hidden = mode === 'overview' || mode === 'telescope';
    back.disabled = mode === 'return';
    radar.hidden = mode !== 'follow';
    // The comparison only makes sense for a settled arrival view. Moving to
    // another target, a parent or the overhead view resets it.
    if (mode !== 'follow') setComparison(false);
    // 真上・フォールバック・真上へ戻る移動では物理ガイドを閉じる。
    if (mode === 'overview' || mode === 'fallback' || mode === 'return') resetGuides();
    if (mode === 'overview' || mode === 'fallback' || mode === 'return') resetLandmarks();
    $('compare-earth').hidden = mode !== 'follow';
    const status = $('flight-status');
    if (mode === 'overview') status.textContent = '太陽系・真上';
    else if (mode === 'telescope') status.textContent = '地球から見る望遠鏡';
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
    onLandmarksChange?.(landmarkSnapshot());
    notifyCompare();
    notifyTelescope();
  }

  function resize() {
    width = stage.clientWidth; height = stage.clientHeight;
    if (!width || !height) return;
    camera.aspect = width / height;
    camera.fov = mode === 'telescope' ? 28 : camera.aspect < .82 ? 55 : 51;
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
    // 真上へ戻る移動は既定の内惑星拡大を目標にする。
    updateOverviewPoint(mode === 'return' ? true : chart.inner());
  }

  function toOverview() {
    if (!active || mode === 'overview' || mode === 'return') return;
    // 真上へ戻る操作も自動グランドツアーを止める。
    stopGrandTour();
    if (mode === 'telescope') {
      exitTelescope();
      return;
    }
    resetInterior();
    orbitYaw = orbitPitch = 0;
    visit.local = visit.model.parent ? localRoute(visit.model.parent, visit.model.axis) : undefined;
    visit.start = cameraAU.clone().sub(world.positionAt(visit.model, days, bodyAU));
    visit.startRotation = camera.quaternion.clone();
    // 帰還中の視線追尾（Parallel Transport）の起点姿勢を保存する。
    visit.returnQuat = camera.quaternion.clone();
    visit.returnForward = new THREE.Vector3(0, 0, -1).applyQuaternion(camera.quaternion).normalize();
    visit.initialOpacity = orbitOpacity;
    visit.elapsed = 0;
    visit.duration = reduced.matches ? 0 : 3.1;
    // 戻り先は既定の内惑星拡大。地球中心の予約が残っていれば破棄する。
    pendingGeocentric = null;
    chart.setInner(true);
    priorInner = true;
    updateOverviewPoint(true);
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

  // ---- 星間ダイレクトフライト ----

  function notifyFlightTelemetry(state) {
    flightTelemetryOn = Boolean(state?.active);
    if (!flightTelemetryOn) nextTelemetryAt = 0;
    onFlightTelemetry?.(state);
  }

  function travelTo(id, edgeOn = false, opts = {}) {
    const model = world.target(id);
    if (!model || !active) return;
    // 手動の移動指示は自動グランドツアーより優先し、巡回を止める。
    if (opts.fromTour !== true) stopGrandTour();
    // 小天体を選んだら、レイヤーを自動でオンにして接近観察へ移る。
    if (model.isSmallBody && !smallBodiesOn) setSmallBodies(true);
    saturnEdgeNotified = false;
    resetInterior();
    const same = mode === 'follow' && visit?.model === model;
    const from = mode === 'follow' || mode === 'travel' ? visit?.model : undefined;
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
    // 別の天体から別の天体へ移るときは、太陽を貫通しない 3 フェーズの
    // 曲線軌道で直接向かう（衛星や同一目的地の移動は従来どおり）。
    if (!same && !local && from) {
      world.positionAt(from, days, flightFromAU);
      world.positionAt(model, days, destinationAU);
      const arrival = arrivalView(model, rings, edgeOn, destinationAU);
      visit.arrivalOffset = arrival.eye.clone().multiplyScalar(arrival.distance);
      visit.interplanetary = {
        route: computeInterplanetaryRoute({
          fromAU: flightFromAU.toArray(),
          startCamAU: cameraAU.toArray(),
          fromClearanceAU: clearanceAU(from),
          toAU: destinationAU.toArray(),
          arrivalOffsetAU: visit.arrivalOffset.toArray(),
          toClearanceAU: clearanceAU(model),
        }),
        fromModel: from,
        fromName: from.body.name,
        toName: model.body.name,
        lastStreak: 0,
      };
      visit.duration = reduced.matches ? 0 : INTERPLANETARY_DURATION_SEC;
    }
    zoom = undefined;
    showMode('travel');
    resetOverviewEffects();
    if (visit.interplanetary) {
      const telemetry = formatFlightTelemetry({
        fromName: visit.interplanetary.fromName, toName: visit.interplanetary.toName,
        remainingAU: cameraAU.distanceTo(destinationAU),
        totalAU: visit.interplanetary.route.totalAU, phase: 'depart',
      });
      notifyFlightTelemetry({ active: true, progress: 0, ...telemetry });
    }
    $('announce').textContent = `${model.body.name}に接近します。`;
    back.focus({ preventScroll: true });
  }

  // ---- 夜空の他天体マーカー ----

  function notifySkyMarkers(list) {
    const signature = JSON.stringify(list.map(item => [item.id, Math.round(item.labelX), Math.round(item.labelY), item.dimmed]));
    if (signature === skyMarkerSignature) return;
    skyMarkerSignature = signature;
    onSkyMarkers?.(list);
  }

  function hideSkyMarkers() {
    if (skyMarkerSignature === '') return;
    skyMarkerSignature = '';
    onSkyMarkers?.([]);
  }

  function setSkyMarkers(next) {
    skyMarkersOn = Boolean(next);
    nextSkyMarkersAt = 0;
    if (!skyMarkersOn) hideSkyMarkers();
    return skyMarkersOn;
  }

  function toggleSkyMarkers() {
    return setSkyMarkers(!skyMarkersOn);
  }

  // 観察中の天体を除く全天体を投影し、画面内に収まるものだけを並べる。
  function updateSkyMarkers() {
    if (!(mode === 'follow' && visit && skyMarkersOn)) {
      hideSkyMarkers();
      return;
    }
    const currentId = visit.model.body.id;
    const candidates = [];
    let priority = 0;
    const push = (id, name, accent, au, position) => {
      const order = priority++;
      if (id === currentId) return;
      const distAU = cameraAU.distanceTo(au);
      if (distAU < .003) return;
      screen.copy(position).project(camera);
      if (!(screen.z >= -1 && screen.z <= 1)) return;
      candidates.push({
        id, name, accent, distanceAU: distAU,
        x: (screen.x + 1) * width / 2, y: (1 - screen.y) * height / 2, priority: order,
      });
    };
    for (const model of world.models) {
      push(model.body.id, model.body.name, model.body.color, model.au, model.position);
    }
    if (smallBodiesOn) {
      for (const item of world.getSmallBodyPositions?.() ?? []) {
        push(item.id, item.name, item.accent, scratchAU.fromArray(item.au), item.position);
      }
    }
    notifySkyMarkers(layoutSkyMarkers(candidates, width, height, Math.min(width, height) * .24));
  }

  // ---- 自動グランドツアー ----

  function grandTourSnapshot() {
    const stops = getTourStops(smallBodiesOn);
    const current = mode === 'follow' || mode === 'travel' ? visit?.model : undefined;
    const currentId = current?.body?.id ?? null;
    const stopId = grandTour.active ? stops[grandTour.index] ?? null : null;
    return {
      active: grandTour.active,
      index: grandTour.active ? grandTour.index + 1 : 0,
      total: stops.length,
      currentId,
      currentName: current?.body?.name ?? '',
      stopId,
      stopName: stopId ? (world.target(stopId)?.body?.name ?? bodyById.get(stopId)?.name ?? '') : '',
      nextId: stopId ? nextDestinationFor(stopId, null, smallBodiesOn) : null,
    };
  }

  function notifyGrandTour(force = false) {
    const state = grandTourSnapshot();
    const signature = JSON.stringify(state);
    if (!force && signature === grandTourSignature) return;
    grandTourSignature = signature;
    onGrandTourChange?.(state);
  }

  function startGrandTour() {
    const stops = getTourStops(smallBodiesOn);
    let index = 0;
    // いま観察している天体が巡回先なら、その次の星から始める。
    const found = mode === 'follow' && visit ? stops.indexOf(visit.model.parent?.body.id ?? visit.model.body.id) : -1;
    if (found !== -1) index = (found + 1) % stops.length;
    grandTour.active = true;
    grandTour.index = index;
    grandTour.dwellElapsed = 0;
    notifyGrandTour(true);
    travelTo(stops[index], false, { fromTour: true });
    return grandTourSnapshot();
  }

  function stopGrandTour() {
    if (!grandTour.active) return grandTourSnapshot();
    grandTour.active = false;
    grandTour.index = -1;
    grandTour.dwellElapsed = 0;
    notifyGrandTour(true);
    return grandTourSnapshot();
  }

  function nextGrandTourStop() {
    if (!grandTour.active) return startGrandTour();
    const stops = getTourStops(smallBodiesOn);
    grandTour.index = (grandTour.index + 1) % stops.length;
    grandTour.dwellElapsed = 0;
    notifyGrandTour(true);
    travelTo(stops[grandTour.index], false, { fromTour: true });
    return grandTourSnapshot();
  }

  // 滞在中はゆっくり周回しながら見せ、一定時間で次の星へ移る。
  function updateGrandTour(dt, dialogOpen) {
    if (!grandTour.active || mode !== 'follow' || !visit || dialogOpen) return;
    if (!reduced.matches) orbitYaw += dt * .22;
    grandTour.dwellElapsed += dt;
    if (grandTour.dwellElapsed >= GRAND_TOUR_DWELL_SEC) {
      const stops = getTourStops(smallBodiesOn);
      grandTour.index = (grandTour.index + 1) % stops.length;
      grandTour.dwellElapsed = 0;
      notifyGrandTour(true);
      travelTo(stops[grandTour.index], false, { fromTour: true });
    }
  }

  // ---- 星間フライトの行き先一覧 ----

  function getInterplanetaryDestinations() {
    const current = mode === 'follow' || mode === 'travel' ? visit?.model : undefined;
    const originAU = current ? world.positionAt(current, days, new THREE.Vector3()).clone() : cameraAU.clone();
    const originId = current?.body?.id ?? null;
    const make = (id, name, accent, au) => {
      const distAU = originAU.distanceTo(au);
      return {
        id, name, accent, distanceAU: distAU,
        distanceText: formatFlightDistance(distAU), lightText: formatLightTravel(distAU),
        current: id === originId,
      };
    };
    const bodies = world.models.map(model => make(model.body.id, model.body.name, model.body.color, model.au));
    // 小天体レイヤーが OFF でも行き先には常に 3 天体を出す。
    const liveSmall = world.getSmallBodyPositions?.() ?? [];
    const smallEntries = smallBodiesOn && liveSmall.length
      ? liveSmall.map(item => ({ id: item.id, name: item.name, accent: item.accent, au: new THREE.Vector3().fromArray(item.au) }))
      : SMALL_BODIES.map(body => ({
        id: body.id, name: body.name, accent: body.accent,
        au: new THREE.Vector3().fromArray(smallBodyPositionAt(body, days, ephemerisOn)),
      }));
    const smallBodies = smallEntries.map(entry => make(entry.id, entry.name, entry.accent, entry.au));
    const nextId = nextDestinationFor(originId ?? 'sun', current?.body?.parentId ?? null, smallBodiesOn);
    const nextEntry = [...bodies, ...smallBodies].find(entry => entry.id === nextId);
    return {
      originId,
      originName: current?.body?.name ?? '太陽系',
      nextId,
      nextName: bodyById.get(nextId)?.name ?? nextEntry?.name ?? '',
      nextDistanceText: nextEntry?.distanceText ?? '',
      bodies,
      smallBodies,
    };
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
    // 望遠鏡ビュー: 地球→対象惑星の方向に、実距離に比例した光学等価距離から眺める。
    if (mode === 'telescope') {
      const view = computeTelescopeView(telescopeTargetId, days);
      if (view) {
        direction.fromArray(view.targetAU).sub(targetScene.fromArray(view.earthAU)).normalize();
        cameraAU.fromArray(view.targetAU)
          .addScaledVector(direction, -view.virtualCameraDistanceScene / SCENE_UNITS_PER_AU);
        aim.copy(direction);
        viewMatrix.lookAt(camera.position, aim, up);
        camera.quaternion.setFromRotationMatrix(viewMatrix);
        if (camera.fov !== 28) {
          camera.fov = 28;
          camera.updateProjectionMatrix();
        }
        orbitOpacity = 0;
        setDepth(view.virtualCameraDistanceScene, false);
      }
      return;
    }

    if (mode === 'overview') {
      if (chart.inner() !== priorInner) {
        // 手動で「全軌道を表示」へ戻したら2段階演出の予約は破棄する。
        const hadPending = pendingGeocentric !== null;
        if (!chart.inner()) pendingGeocentric = null;
        priorInner = chart.inner();
        zoom = { from: cameraAU.clone(), elapsed: 0, duration: 2.2 };
        updateOverviewPoint();
        if (hadPending && pendingGeocentric === null) notifyGeocentric();
      }
      if (geocentric.enabled) {
        // 地球を原点に固定し、太陽と全惑星を地球の周りで回す。
        const base = geocentricPoseBase();
        world.positionAt(earthModel, days, earthAU);
        if (overviewTiltDeg > 0) {
          const tilted = computeOverviewTiltPose(base, overviewTiltDeg);
          tiltEye.fromArray(tilted.cameraAU).add(earthAU);
          tiltLook.fromArray(tilted.lookAtAU).add(earthAU);
          if (zoom) {
            zoom.elapsed += dt;
            const t = reduced.matches ? 1 : Math.min(1, zoom.elapsed / (zoom.duration ?? 2.2));
            const e = easedTravel(t);
            cameraAU.lerpVectors(zoom.from, tiltEye, e);
            cameraAU.y = travelDistance(zoom.from.y, tiltEye.y, e);
            if (t === 1) zoom = undefined;
          } else cameraAU.copy(tiltEye);
          tiltMatrix.lookAt(cameraAU, tiltLook, up);
          camera.quaternion.setFromRotationMatrix(tiltMatrix);
          orbitOpacity = 1;
          setDepth(cameraAU.distanceTo(tiltLook) * SCENE_UNITS_PER_AU);
          return;
        }
        geocentricTarget.set(base[0], base[1], base[2]).add(earthAU);
        if (zoom) {
          zoom.elapsed += dt;
          const t = reduced.matches ? 1 : Math.min(1, zoom.elapsed / (zoom.duration ?? 2.2));
          const e = easedTravel(t);
          cameraAU.lerpVectors(zoom.from, geocentricTarget, e);
          cameraAU.y = travelDistance(zoom.from.y, geocentricTarget.y, e);
          if (t === 1) zoom = undefined;
        } else cameraAU.copy(geocentricTarget);
        camera.quaternion.copy(lookingDown);
        orbitOpacity = 1;
        setDepth(base[1] * SCENE_UNITS_PER_AU);
        return;
      }
      if (overviewTiltDeg > 0) {
        // 注視点を同じにして、真上から +Z 側へ円弧上を傾ける。
        const tilted = computeOverviewTiltPose([overviewAU.x, overviewAU.y, overviewAU.z], overviewTiltDeg);
        tiltEye.fromArray(tilted.cameraAU);
        tiltLook.fromArray(tilted.lookAtAU);
        if (zoom) {
          zoom.elapsed += dt;
          const t = reduced.matches ? 1 : Math.min(1, zoom.elapsed / (zoom.duration ?? 2.2));
          const e = easedTravel(t);
          cameraAU.lerpVectors(zoom.from, tiltEye, e);
          cameraAU.y = travelDistance(zoom.from.y, tiltEye.y, e);
          if (t === 1) { zoom = undefined; resumePendingGeocentric(); }
        } else cameraAU.copy(tiltEye);
        tiltMatrix.lookAt(cameraAU, tiltLook, up);
        camera.quaternion.setFromRotationMatrix(tiltMatrix);
        orbitOpacity = 1;
        setDepth(cameraAU.distanceTo(tiltLook) * SCENE_UNITS_PER_AU);
        return;
      }
      if (zoom) {
        zoom.elapsed += dt;
        const t = reduced.matches ? 1 : Math.min(1, zoom.elapsed / (zoom.duration ?? 2.2));
        const e = easedTravel(t);
        cameraAU.lerpVectors(zoom.from, overviewAU, e);
        cameraAU.y = travelDistance(zoom.from.y, overviewAU.y, e);
        if (t === 1) {
          zoom = undefined;
          // 第1段階のズームが終わったら地球中心モードを開始する。
          resumePendingGeocentric();
        }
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
    // 星間ダイレクトフライト: 出発天体を離れ、星間を航行し、目的地へ減速接近する。
    if (mode === 'travel' && visit.interplanetary) {
      const flight = visit.interplanetary;
      world.positionAt(flight.fromModel, days, flightFromAU);
      const sample = sampleInterplanetaryPose(
        flight.route, progress, bodyAU.toArray(), visit.arrivalOffset.toArray(), reduced.matches,
      );
      cameraAU.fromArray(sample.cameraAU);
      // 目的天体の中心を狙うクォータニオン（targetLook が aimQuaternion に入れる）。
      targetLook(model, rings);
      // 現在のカメラ位置から出発天体を見るクォータニオン。
      aim.subVectors(flightFromAU, cameraAU).multiplyScalar(SCENE_UNITS_PER_AU);
      viewMatrix.lookAt(camera.position, aim, up);
      flightFromQuaternion.setFromRotationMatrix(viewMatrix);
      // 出発天体 → 目的天体を最短角度の球面補間で直接パンする。
      flightLookQuaternion.copy(flightFromQuaternion).slerp(aimQuaternion, sample.lookBlend);
      // 離脱開始直後の微小な段差だけ前の向きから滑らかに馴染ませる。
      camera.quaternion.copy(startRotation).slerp(flightLookQuaternion, easedTravel(Math.min(1, progress / .06)));
      applyFov(baseFov() + sample.fovBoostDeg);
      orbitOpacity = sample.orbitOpacity;
      flight.lastStreak = sample.streak;
      const nearest = Math.min(
        cameraAU.distanceTo(flightFromAU), cameraAU.distanceTo(bodyAU),
      ) * SCENE_UNITS_PER_AU;
      setDepth(Math.max(nearest, 1e-6), Boolean(model.parent || flight.fromModel.parent), Boolean(model.isSmallBody));
      const now = typeof performance !== 'undefined' ? performance.now() : 0;
      if (progress === 0 || now >= nextTelemetryAt) {
        nextTelemetryAt = now + 70;
        notifyFlightTelemetry({
          active: true, progress,
          ...formatFlightTelemetry({
            fromName: flight.fromName, toName: flight.toName,
            remainingAU: cameraAU.distanceTo(bodyAU),
            totalAU: flight.route.totalAU, phase: sample.phase,
          }),
        });
      }
      if (progress === 1) {
        notifyFlightTelemetry({ active: false });
        applyFov(baseFov());
        showMode('follow');
        $('announce').textContent = `${model.body.name}に到着しました。観察メモを開けます。`;
        if (model.parent && document.activeElement === back) $('inspect').focus({ preventScroll: true });
      }
      return;
    }
    if (mode === 'return') {
      relative.subVectors(overviewAU, bodyAU);
      const startLen = Math.max(start.length(), 1e-9);
      const relLen = Math.max(relative.length(), startLen + 1e-6);
      const dist = travelDistance(startLen, relLen, e);
      if (local) {
        world.positionAt(local.parent, days, parentAU);
        arrivalAU.copy(overviewAU).sub(parentAU);
        cameraAU.fromArray(satelliteTransferPoint(local.start, arrivalAU.toArray(), local.guide, progress, local.clearance)).add(parentAU);
      } else {
        // 離脱直後にいきなり横へ曲がらないよう、方向補間は12%から滑らかに始める。
        const dirT = easedTravel((progress - .12) / .78);
        direction.copy(start).normalize().lerp(relative.normalize(), dirT).normalize();
        cameraAU.copy(bodyAU).addScaledVector(direction, dist);
      }
      // 注視点は対数距離の割合（distFrac）に連動させる。カメラが天体のそばにいる間は
      // 天体を注視し続け、離れるにつれて太陽系中心へ寄るので視線が振られない。
      const curDist = local ? cameraAU.distanceTo(bodyAU) : dist;
      const distFrac = Math.min(1, Math.max(0, (curDist - startLen) / Math.max(relLen - startLen, 1e-6)));
      const tLook = easedTravel(distFrac);
      lookAU.copy(bodyAU).multiplyScalar(1 - tLook);
      // 未初期化（古い状態からの復帰など）でも落ちないよう起点を用意する。
      if (!visit.returnQuat) visit.returnQuat = startRotation.clone();
      if (!visit.returnForward) visit.returnForward = new THREE.Vector3(0, 0, -1).applyQuaternion(visit.returnQuat).normalize();
      // Parallel Transport: 前フレームの視線を最小回転で新しい注視方向へ運ぶ。
      // up ベクトルを使わないので、太陽の真上付近でもジンバルロックしない。
      returnWantForward.subVectors(lookAU, cameraAU);
      if (returnWantForward.lengthSq() > 1e-12) {
        returnWantForward.normalize();
        returnDeltaQuat.setFromUnitVectors(visit.returnForward, returnWantForward);
        visit.returnQuat.premultiply(returnDeltaQuat).normalize();
        visit.returnForward.copy(returnWantForward);
      }
      // 後半は真上ビューの向きへ静かに揃える（progress=1 で厳密一致）。
      const tDown = easedTravel((progress - .45) / .55);
      camera.quaternion.copy(visit.returnQuat).slerp(lookingDown, tDown);
      orbitOpacity = initialOpacity + (1 - initialOpacity) * easedTravel((progress - .24) / .60);
      setDepth((local ? cameraAU.distanceTo(bodyAU) : dist) * SCENE_UNITS_PER_AU, Boolean(model.parent), Boolean(model.isSmallBody));
      if (progress === 1) finishReturn();
      return;
    }
    if (model.body.a) sunward.copy(bodyAU).normalize().negate();
    else sunward.copy(sunView);
    const arrival = arrivalView(model, rings, edgeOn);
    let dist = arrival.distance;
    // Apply the manual orbit as an offset from this body's arrival pose.
    const angles = orbitAngles([eye.x, eye.y, eye.z]);
    baseElevation = angles.elevation;
    eye.fromArray(orbitDirection(angles, orbitYaw, orbitPitch));
    if (mode === 'travel' && local) {
      world.positionAt(local.parent, days, parentAU);
      arrivalAU.copy(bodyAU).addScaledVector(eye, arrival.distance).sub(parentAU);
      cameraAU.fromArray(satelliteTransferPoint(local.start, arrivalAU.toArray(), local.guide, progress, local.clearance)).add(parentAU);
      dist = cameraAU.distanceTo(bodyAU);
    } else if (mode === 'travel') {
      if (same) relative.copy(start);
      else relative.subVectors(start, bodyAU);
      dist = travelDistance(relative.length(), arrival.distance, e);
      direction.copy(relative).normalize().lerp(eye, easedTravel((progress - (same ? 0 : .27)) / (same ? 1 : .73))).normalize();
      cameraAU.copy(bodyAU).addScaledVector(direction, dist);
    } else {
      if (compareBlend > .0001) {
        const distance = arrival.distance;
        const baseUnits = distance * SCENE_UNITS_PER_AU;
        const otherExtent = comparisonExtent();
        if (compareFit.model !== model || compareFit.fov !== camera.fov
          || compareFit.aspect !== camera.aspect || compareFit.base !== baseUnits
          || compareFit.other !== otherExtent) {
          compareFit.model = model;
          compareFit.fov = camera.fov;
          compareFit.aspect = camera.aspect;
          compareFit.base = baseUnits;
          compareFit.other = otherExtent;
          compareFit.units = comparisonDistance({
            baseDistance: baseUnits, targetRadius: model.viewingRadius ?? model.radius,
            earthRadius: otherExtent, ringExtent: ringExtents[model.body.id] ?? 1,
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
    camera.quaternion.copy(startRotation).slerp(aimQuaternion, same ? e : easedTravel(progress / (local ? .30 : .52)));
    orbitOpacity = mode === 'follow' ? 0 : initialOpacity * (1 - easedTravel((progress - .15) / .57));
    setDepth(dist * SCENE_UNITS_PER_AU, Boolean(model.parent), Boolean(model.isSmallBody));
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
    const moving = Boolean(zoom) || !overview || overviewTiltDeg > 0
      || geocentric.enabled || pendingGeocentric !== null;
    // 小天体も 9 天体とまったく同じ 3D カメラ透視投影で画面座標へ落とす。
    // 手計算の縮尺補正では斜め視点やズーム中に実際の位置から離れてしまう。
    const smallBodyPositions = smallBodiesOn && !geocentric.enabled
      ? (world.getSmallBodyPositions?.() ?? []).map(item => {
        screen.copy(item.position).project(camera);
        const mark = screen.z >= -1 && screen.z <= 1
          ? [(screen.x + 1) * width / 2, (1 - screen.y) * height / 2]
          : null;
        return { ...item, screen: mark };
      })
      : null;
    chart.present(positions, { overview, opacity, moving, geocentric: geocentric.enabled,
      target: mode === 'travel' && progress > .19 ? visit.model.body.id : undefined,
      smallBodies: smallBodyPositions });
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
    // 光速パルスは時間停止中でも実時間で進め、光の到達を観察できるようにする。
    if (pulse.active) {
      pulse.elapsedSec += dt;
      pulse.radiusAU = lightPulseRadiusAU(pulse.elapsedSec, pulse.speedScale);
      if (pulse.radiusAU >= LIGHT_PULSE_MAX_AU) {
        pulse.radiusAU = LIGHT_PULSE_MAX_AU;
        pulse.active = false;
      }
    }
    prevAU.copy(cameraAU);
    pose(dialogOpen ? 0 : elapsed);
    // 自動グランドツアー: 到着後は一定時間滞在し、時間になれば次の星へ発進する。
    if (!dialogOpen) updateGrandTour(dt, dialogOpen);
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
    const overviewOn = mode === 'overview';
    world?.setOverviewEffects?.({
      pulse: { active: overviewOn && pulse.active, radiusAU: pulse.radiusAU },
      kepler: { enabled: overviewOn && kepler.enabled, bodyId: kepler.bodyId, baseDays: days },
      geocentric: {
        enabled: overviewOn && geocentric.enabled, bodyId: geocentric.bodyId,
        currentDays: days, trailMode: geocentric.trailMode, trailStartDays: geocentric.trailStartDays,
      },
    });
    world.place(days, spinDays, cameraAU, orbitOpacity, visit?.model, ephemerisOn, geocentric.enabled);
    // 土星の環がほぼ真横になった瞬間をミッション達成として一度だけ通知する。
    if (mode === 'follow' && visit?.model?.body?.id === 'saturn' && visit.edgeOn && !saturnEdgeNotified) {
      saturnEdgeNotified = true;
      onMissionEvent?.({ type: 'saturn-edge' });
    }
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
    // 名所ピンの投影。接近中でピン ON のときだけ更新する。
    if (mode === 'follow' && visit && landmarksOn && landmarkSupported()) {
      publishLandmarks(projectLandmarks({
        model: visit.model,
        bodyId: visit.model.body.id,
        isMoon: Boolean(visit.model.parent),
        camera, width, height,
        interior: cutOpen ? {
          blend: interiorBlend,
          halfAngle: CUT_HALF_ANGLE * easedTravel(interiorBlend),
          yaw: interiorYaw,
        } : null,
      }));
    } else publishLandmarks([]);
    // Same view-space depth as the target, offset along the camera's right:
    // both spheres then share one scale while dragging or orbiting.
    const compareVisibility = easedTravel(compareFade > 0
      ? (compareBlend - compareFade) / (1 - compareFade) : compareBlend);
    if (mode === 'follow' && visit && compareVisibility > .004) {
      targetScene.copy(bodyAU).sub(cameraAU).multiplyScalar(SCENE_UNITS_PER_AU);
      const pair = comparisonPair(visit.model);
      let interiorArg;
      if (compareOn && interiorBlend > .0005 && hasInterior(compareTargetId)) {
        // 比較用天体からカメラへの方向を、その天体の軸空間へ回して yaw を求める。
        compareRight.setFromMatrixColumn(camera.matrixWorld, 0).normalize();
        comparePosition.copy(targetScene).addScaledVector(compareRight, pair.offset);
        interiorLocal.copy(camera.position).sub(comparePosition);
        const base = compareBodyModel.parent
          ? compareBodyModel.surface.quaternion
          : compareBodyModel.axial.quaternion;
        interiorLocal.applyQuaternion(interiorInverse.copy(base).invert());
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
    // 星間フライト中はクルーズ量に応じたワープの流線を出す。
    const interplanetaryStreak = mode === 'travel' && visit?.interplanetary
      ? visit.interplanetary.lastStreak : 0;
    const streaking = dustPrimed && !dustSkipStreak;
    dustSkipStreak = false;
    dust.setEnabled?.(mode !== 'telescope');
    dust.update({
      shift: stepAU,
      prevViewProjection,
      streak: streaking ? Math.max(approach, interplanetaryStreak) : 0,
      reduced: reduced.matches, time, pixelRatio: renderer.getPixelRatio(),
    });
    dustPrimed = true;
    if (time >= nextReadout) {
      updateElapsedReadout();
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
    // 撮影予約は「描画直後の同一タスク」で 2D キャンバスへ合成する。
    // preserveDrawingBuffer に頼らず、必ず実画面を写せる。
    if (pendingSnapshot) {
      const request = pendingSnapshot;
      pendingSnapshot = null;
      const meta = getSnapshotMeta();
      let canvas = null;
      try {
        canvas = composeSnapshotCanvas(renderer.domElement, meta);
      } catch (error) {
        console.warn('Solar Explorer: スナップショットの合成に失敗しました', error);
      }
      request.resolve({ canvas, meta });
    }
    // Ready for next frame's streak comparison.
    prevViewProjection.copy(currentViewProjection);
    if (time >= nextChart) { updateMarkers(); nextChart = time + 25; }
    // 夜空の他天体マーカーは投影結果の変化時だけ通知する（約 6 回/秒）。
    if (skyMarkersOn && time >= nextSkyMarkersAt) {
      updateSkyMarkers();
      nextSkyMarkersAt = time + 160;
    } else if (!skyMarkersOn) hideSkyMarkers();
    if (time >= nextOverviewNotify) { notifyOverview(); nextOverviewNotify = time + 140; }
    if (smallBodiesOn && time >= nextSmallBodiesNotify) {
      notifySmallBodies();
      nextSmallBodiesNotify = time + 400;
    }
    if (mode === 'telescope' && time >= nextTelescopeNotify) {
      notifyTelescope();
      nextTelescopeNotify = time + 120;
    }
    // ツアー中は到着や滞在の変化を反映するため、低頻度で状態を通知する。
    if (grandTour.active && time >= nextGrandTourNotify) {
      notifyGrandTour();
      nextGrandTourNotify = time + 250;
    }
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
    // 手動で見回し始めたら自動グランドツアーの巡回を止める。
    stopGrandTour();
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
    setPaused(!paused);
  });
  function setPaused(next) {
    const value = Boolean(next);
    if (paused === value) return paused;
    paused = value;
    $('pause').setAttribute('aria-pressed', String(paused));
    $('pause').setAttribute('aria-label', paused ? '時間を再開' : '時間を一時停止');
    $('pause').firstElementChild.textContent = paused ? '▶' : 'Ⅱ';
    return paused;
  }

  // 再生速度を差し替える。選択肢にない速度は一時的な option を足して同期する。
  function setTimeRate(value) {
    if (!Number.isFinite(value) || value <= 0) return rate;
    const select = $('time-rate');
    for (const option of [...select.options]) {
      if (option.dataset.temporary !== undefined) option.remove();
    }
    rate = value;
    let option = [...select.options].find(item => Number(item.value) === rate);
    if (!option) {
      option = document.createElement('option');
      option.value = String(rate);
      option.textContent = `${rate} 日/秒`;
      option.dataset.temporary = '';
      select.append(option);
    }
    select.value = String(rate);
    return rate;
  }

  $('time-rate').addEventListener('change', event => { rate = Number(event.target.value); });

  // ---- 観測スナップショット ----
  function getSnapshotMeta() {
    const small = Boolean(mode === 'follow' && visit?.model?.isSmallBody);
    let bodyId = '', bodyName = '', bodyEn = '';
    if (mode === 'follow' && visit) {
      bodyId = visit.model.body.id;
      bodyName = visit.model.body.name;
      bodyEn = visit.model.body.en || '';
    } else if (mode === 'telescope') {
      bodyId = telescopeTargetId;
      bodyName = bodyById.get(telescopeTargetId)?.name || '';
      bodyEn = bodyById.get(telescopeTargetId)?.en || '';
    } else if (mode === 'overview' && geocentric.enabled) {
      bodyId = geocentric.bodyId;
      bodyName = geocentricPresetFor(geocentric.bodyId)?.name || '';
      bodyEn = bodyById.get(geocentric.bodyId)?.en || '';
    }
    const distanceAU = mode === 'follow' ? cameraAU.distanceTo(bodyAU) : null;
    const distanceKm = Number.isFinite(distanceAU) ? distanceAU * 149597870.7 : null;
    let shotMode = mode;
    if (small) shotMode = 'comet';
    if (mode === 'follow' && interiorOn) shotMode = 'interior';
    if (mode === 'overview' && geocentric.enabled) shotMode = 'geocentric';
    return {
      mode: shotMode,
      bodyId,
      bodyName,
      bodyEn,
      isSmallBody: small,
      distanceAU,
      distanceKm,
      calendarLabel: ephemerisOn ? formatCalendarDate(days) : '',
      elapsedDays: days,
      ephemerisOn,
      compareName: compareOn ? compareSnapshot().compareName : '',
      interiorOn: interiorOn && mode === 'follow',
      smallBodiesOn,
      geocentricTargetName: geocentric.enabled ? geocentricPresetFor(geocentric.bodyId)?.name || '' : '',
      telescopeTargetName: mode === 'telescope' ? bodyById.get(telescopeTargetId)?.name || '' : '',
      title: bodyName,
      en: bodyEn,
      subtitle: shotMode === 'comet' ? '小天体ビュー' : '',
    };
  }

  function captureSnapshot() {
    if (!active) return Promise.resolve({ canvas: null, meta: getSnapshotMeta() });
    return new Promise(resolve => { pendingSnapshot = { resolve }; });
  }

  chart.useScene();
  resize();
  // 初期カメラは既定の内惑星拡大に合わせて置く。
  priorInner = chart.inner();
  updateOverviewPoint(priorInner);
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
    setComparisonTarget,
    get comparisonState() { return compareSnapshot(); },
    setLandmarks,
    toggleLandmarks,
    get landmarks() { return landmarkSnapshot(); },
    setOverviewTilt,
    startLightPulse,
    stopLightPulse,
    setLightPulseSpeed,
    setKeplerMode,
    setGeocentricMode,
    getGeocentricState,
    setTimeRate,
    setPaused,
    setEphemerisMode,
    setEphemerisDate,
    getEphemerisState,
    enterTelescope,
    exitTelescope,
    setTelescopeTarget,
    setSmallBodies,
    getSmallBodiesState,
    jumpHalleyPerihelion,
    getInterplanetaryDestinations,
    setSkyMarkers,
    toggleSkyMarkers,
    get skyMarkers() { return skyMarkersOn; },
    startGrandTour,
    stopGrandTour,
    nextGrandTourStop,
    get grandTour() { return grandTourSnapshot(); },
    captureSnapshot,
    getSnapshotMeta,
    get telescopeState() { return telescopeSnapshot(); },
    get timeRate() { return rate; },
    get timePaused() { return paused; },
    getDays: () => days,
    get overviewState() { return overviewSnapshot(); },
  };
}
