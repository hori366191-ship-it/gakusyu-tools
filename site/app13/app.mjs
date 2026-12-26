import { BODIES, readingsFor } from './bodies.mjs?v=20261206-interplanetary';
import { createOrbitChart } from './orbit-chart.mjs?v=20261206-interplanetary';
import { detailsFor } from './observations.mjs?v=20261206-interplanetary';
import { moonReadings, moonsOf, MOONS } from './moons.mjs?v=20261206-interplanetary';
import { moonMemos } from './moon-observations.mjs?v=20261206-interplanetary';
import { moonMapNote } from './moon-maps.mjs?v=20261206-interplanetary';
import { GLOSSARY } from './glossary.mjs?v=20261206-interplanetary';
import { interiorFor, hasInterior } from './interior-data.mjs?v=20261206-interplanetary';
import {
  clampStandInput, computeStandMetrics, formatBrightnessRatio, formatJumpMeters,
  formatPlanetAge, formatSunRatio, formatWeightKg,
} from './experience.mjs?v=20261206-interplanetary';
import {
  KEPLER_PRESETS, KEPLER_VIEW_SPEEDS, computeKeplerSectors, computeLiveKeplerSector,
  computeTravelTimes, formatDistanceAU, lightWaveEvents,
} from './light-travel.mjs?v=20261206-interplanetary';
import { EPHEMERIS_EVENTS, formatIsoDate } from './ephemeris.mjs?v=20261206-interplanetary';
import { GEOCENTRIC_PRESETS, GEOCENTRIC_TARGET_IDS, geocentricPresetFor } from './geocentric-orbits.mjs?v=20261206-interplanetary';
import { TELESCOPE_PRESETS, TELESCOPE_TARGETS } from './telescope-math.mjs?v=20261206-interplanetary';
import { createMissionTracker } from './missions.mjs?v=20261206-interplanetary';
import {
  SMALL_BODY_BY_ID, smallBodyPositionAt, smallBodyReadings,
} from './small-bodies-data.mjs?v=20261206-interplanetary';
import { buildSnapshotFilename, downloadSnapshotCanvas } from './snapshot.mjs?v=20261206-interplanetary';

const $ = id => document.getElementById(id);
const learn = $('learn-dialog'), help = $('help-dialog');
const coverage = $('learn-coverage'), coverageImage = $('learn-coverage-map');
const planetById = new Map(BODIES.map(body => [body.id, body]));
const visited = new Set();
const destinations = new Map();
let flight;

const visualSources = {
  sun: '光球{{photosphere}}：Solar System Scope（NASA観測由来）の高解像度表面地図に、対流する粒状斑・周辺減光・コロナを重ねて描画しています。',
  mercury: '観測地図：MESSENGER探査機の観測をもとにした高解像度地図（Solar System Scope 8K由来・法線マップ付）。',
  venus: '大気雲頂{{cloudTop}}：NASA観測をもとに制作された高解像度雲頂地図（Solar System Scope 4K由来）。厚い大気散乱と雲の流れは観察用の描画です。',
  earth: '観測地図：NASA・Solar System Scope の合成画像（昼・夜間都市光・実測雲）。大気散乱とオーロラは観察用の描画です。',
  mars: '観測地図：Viking探査機の画像をつないで着色した天体全体の地図です。',
  jupiter: '観測地図：Cassiniが2000年に撮影した雲頂{{cloudTop}}。見た目の色に近づけた合成画像です。',
  saturn: '観測地図：ハッブル宇宙望遠鏡が捉えた雲頂{{cloudTop}}。環に隠れた部分などは生成描画で補っています。',
  uranus: '観測地図：ハッブル宇宙望遠鏡が捉えた雲頂{{cloudTop}}。観測範囲外は生成描画で補っています。',
  neptune: '観測地図：ハッブル宇宙望遠鏡が捉えた雲頂{{cloudTop}}。観測範囲外は生成描画で補っています。',
};
const chart = createOrbitChart($('orbit-chart'), $('chart-frame'), $('inner-zoom'));
const interiorToggle = $('interior-toggle'), interiorPanel = $('interior-panel');
const interiorLayers = $('interior-layers'), interiorDetail = $('interior-detail');
const interiorNote = $('interior-note');
// パネルのチップを作り直した天体を覚えておき、毎回の再生成を避ける。
let interiorBodyId = '';

// 体感パネルと物理ガイドの UI 状態。スライダー値はセッション中だけ保持する。
const standToggle = $('stand-toggle'), standPanel = $('stand-panel');
const guideToggle = $('guide-toggle'), guideLabelHost = $('guide-labels');
let standOpen = false, standWeight = 50, standAge = 14, standBodyId = '';
const guideLabelPool = [];

// 真上ビュー Phase 2（光速パルス・移動時間・3D斜め・面積速度）の UI 状態。
const pulseToggle = $('pulse-toggle'), travelToggle = $('travel-toggle');
const tiltToggle = $('tilt-toggle'), keplerToggle = $('kepler-toggle');
const ephemerisToggle = $('ephemeris-toggle'), telescopeToggle = $('telescope-toggle');
const overviewTools = $('overview-tools');
const overviewRoot = $('overview');
const geocentricToggle = $('geocentric-toggle'), geocentricPanel = $('geocentric-panel');
const geocentricTargets = $('geocentric-targets');
const chartCaption = document.querySelector('.chart-caption');
const chartCaptionDefault = chartCaption?.innerHTML ?? '';
const overviewPanels = {
  pulse: $('pulse-panel'), travel: $('travel-panel'),
  tilt: $('tilt-panel'), kepler: $('kepler-panel'),
  ephemeris: $('ephemeris-panel'), geocentric: $('geocentric-panel'),
};
let overviewState = {
  tiltDeg: 0,
  pulse: { active: false, elapsedSec: 0, speedScale: 60, radiusAU: 0 },
  kepler: { enabled: false, bodyId: 'mercury' },
  days: 0,
};
let pulseSpeed = 60;
let openPanel = '';
const INNER_KEPLER_BODIES = ['mercury', 'venus', 'earth', 'mars'];

// 小天体レイヤーと探査ミッション帳の UI 状態。
const smallBodiesToggle = $('small-bodies-toggle');
const smallBodiesPanel = $('small-bodies-panel');
const sbBeltToggle = $('sb-belt-toggle'), sbOrbitsToggle = $('sb-orbits-toggle');
const sbOuterToggle = $('sb-outer-toggle');
const snapshotBtn = $('snapshot-btn'), snapshotFlash = $('snapshot-flash');
const missionDialog = $('mission-dialog'), missionList = $('mission-list');
const missionBadge = $('mission-badge'), missionToast = $('mission-toast');
const missionTracker = createMissionTracker();
let missionToastTimer = 0;
let smallBodiesState = { on: false, belt: true, orbits: true, outerZoom: true, halley: null };
overviewPanels.smallBodies = smallBodiesPanel;

// 地球中心（天動説視点）の UI 状態。
// 既定の軌跡は「今から描く（live）」。pending は2段階遷移の第1段階を表す。
let geocentricState = {
  enabled: false, pending: false, bodyId: 'venus', trailMode: 'live', trailStartDays: 0,
  days: 0, preset: geocentricPresetFor('venus'),
};
// 地球中心ONへの遷移を検知してパネルを開くための直前状態。
let geocentricWasOn = false;
let geocentricSpeedRestore = null;

// 接近ビューの名所ピンと比較相手セレクタ。
const landmarkPinsHost = $('landmark-pins');
const landmarkToggle = $('landmark-toggle');
const landmarkCard = $('landmark-card');
const compareBar = $('compare-bar'), compareSelect = $('compare-select');
const KIND_LABELS = {
  spot: '黒点・渦', basin: '盆地', mountain: '山', region: '地域', trench: '海溝',
  island: '島', desert: '砂漠', valley: '峡谷', cap: '極冠', band: '帯',
  cloud: '雲', ring: '環', sea: '海', crater: 'クレーター', volcano: '火山',
  ridge: '稜線', plume: '噴出',
};
let landmarkPinData = new Map();

// 星間ダイレクトフライト・夜空の星・自動グランドツアーの UI。
const skyMarkersToggle = $('sky-markers-toggle');
const skyMarkerHost = $('sky-markers');
const flightHud = $('flight-hud');
const tourBanner = $('tour-banner');
const skyMarkerPool = [];
let grandTourActive = false;

const TERM_TOKEN = /\{\{([a-zA-Z][\w-]*)\}\}/g;

// 二重中括弧の用語キーを本文と用語ボタンに分けて描く。未定義のキーは語だけ残す（fail-open）。
export function renderRich(host, text) {
  host.replaceChildren();
  const source = String(text ?? '');
  let cursor = 0;
  for (const match of source.matchAll(TERM_TOKEN)) {
    host.append(source.slice(cursor, match.index));
    cursor = match.index + match[0].length;
    const entry = GLOSSARY[match[1]];
    if (!entry) {
      console.warn(`Solar Explorer: 未定義の用語キー ${match[1]}`);
      continue;
    }
    const button = document.createElement('button');
    button.type = 'button';
    button.className = 'term';
    button.dataset.term = match[1];
    button.setAttribute('aria-label', `用語の説明: ${entry.term}`);
    button.setAttribute('aria-haspopup', 'dialog');
    button.textContent = '?';
    host.append(button);
  }
  host.append(source.slice(cursor));
  return host;
}

// 選択中の層（-1 は未選択）に応じて詳細欄を描き直す。
function renderInteriorDetail(data, index) {
  interiorDetail.replaceChildren();
  const layer = index >= 0 ? data.layers[index] : undefined;
  if (!layer) {
    renderRich(interiorDetail, data.summary);
    return;
  }
  const head = document.createElement('div');
  head.className = 'interior-detail-head';
  const name = document.createElement('h4');
  name.textContent = layer.name;
  const state = document.createElement('span');
  state.className = 'interior-state';
  renderRich(state, layer.state);
  head.append(name, state);
  const values = document.createElement('dl');
  for (const [term, value] of [['深さ', layer.depthText], ['温度', layer.tempText], ['組成', layer.composition]]) {
    const dt = document.createElement('dt'), dd = document.createElement('dd');
    dt.textContent = term;
    renderRich(dd, value);
    values.append(dt, dd);
  }
  const text = document.createElement('p');
  renderRich(text, layer.text);
  interiorDetail.append(head, values, text);
}

// 表面から中心へ掘り下げる順（layers は内側→外側なので逆順）にチップを作る。
function buildInteriorChips(data) {
  const chips = data.layers.map((layer, index) => ({ layer, index })).reverse().map(({ layer, index }) => {
    const chip = document.createElement('button');
    chip.type = 'button';
    chip.className = 'interior-layer';
    chip.dataset.layerIndex = String(index);
    chip.style.setProperty('--layer-color', layer.color);
    chip.setAttribute('aria-pressed', 'false');
    const dot = document.createElement('span');
    dot.className = 'layer-dot';
    dot.setAttribute('aria-hidden', 'true');
    const label = document.createElement('span');
    label.textContent = layer.name;
    chip.append(dot, label);
    chip.addEventListener('click', () => {
      if (!flight) return;
      const current = flight.interiorLayer;
      flight.selectInteriorLayer(index === current ? -1 : index);
    });
    return chip;
  });
  interiorLayers.replaceChildren(...chips);
}

// viewer から渡される内部観察の状態をボタン・パネルへ反映する。
function syncInterior(state) {
  const mode = $('mission').dataset.mode;
  const bodyId = state?.bodyId || flight?.observation()?.id;
  // 惑星だけでなく衛星も bodyId から直接判定する（planetById には衛星が無い）。
  const supported = mode === 'follow' && Boolean(bodyId) && hasInterior(bodyId);
  interiorToggle.hidden = !supported;
  const on = supported && Boolean(state?.on);
  interiorToggle.setAttribute('aria-pressed', String(on));
  interiorToggle.textContent = on ? '内部を閉じる' : '内部を見る';
  $('mission').dataset.interior = on ? 'on' : 'off';
  if (!supported) {
    interiorPanel.hidden = true;
    interiorBodyId = '';
    return;
  }
  const data = interiorFor(bodyId);
  if (!data) {
    interiorPanel.hidden = true;
    return;
  }
  if (interiorBodyId !== bodyId) {
    interiorBodyId = bodyId;
    buildInteriorChips(data);
    renderRich(interiorNote, data.note);
  }
  if (!on) {
    interiorPanel.hidden = true;
    return;
  }
  interiorPanel.hidden = false;
  const current = Number.isInteger(state?.layer) ? state.layer : -1;
  for (const chip of interiorLayers.children) {
    chip.setAttribute('aria-pressed', String(Number(chip.dataset.layerIndex) === current));
  }
  renderInteriorDetail(data, current);
}

// 体感パネルの開閉。内部観察とは相互排他。
function setStand(on) {
  const supported = Boolean(flight?.observation());
  standOpen = Boolean(on) && supported;
  $('mission').dataset.stand = standOpen ? 'on' : 'off';
  standToggle.setAttribute('aria-pressed', String(standOpen));
  standToggle.textContent = standOpen ? '体感を閉じる' : '立ったら体感';
  standPanel.hidden = !standOpen;
  if (standOpen) renderStand();
  else standBodyId = '';
}

// 現在の天体とスライダー値で指標カードを更新する。
function renderStand() {
  const body = flight?.observation();
  if (!body) { setStand(false); return; }
  const { weightKg, ageYears } = clampStandInput({ weightKg: standWeight, ageYears: standAge });
  const metrics = computeStandMetrics(body.id, { weightKg, ageYears });
  if (!metrics) { setStand(false); return; }
  standBodyId = metrics.id;
  $('stand-name').textContent = metrics.name;
  $('stand-weight-result').textContent = formatWeightKg(metrics.apparentWeightKg);
  $('stand-jump-result').textContent = formatJumpMeters(metrics.jumpMeters);
  $('stand-age-result').textContent = formatPlanetAge(metrics.planetAge);
  $('stand-day-result').textContent = metrics.dayLabel;
  const note = $('stand-note');
  note.textContent = metrics.note || '';
  note.hidden = !metrics.note;
  const target = $('stand-sun-target');
  const ratio = metrics.sunAngularRatio;
  const visual = $('stand-sun-visual'), readings = $('stand-sun-readings');
  if (ratio == null) {
    // 太陽自身は比較円・数値のエリアごと隠し、テキストだけ残す。
    visual.hidden = true;
    readings.hidden = true;
  } else {
    visual.hidden = false;
    readings.hidden = false;
    const earthPx = 26;
    const scale = Math.min(2.8, Math.max(0.07, ratio));
    target.hidden = false;
    target.style.width = `${(earthPx * scale).toFixed(1)}px`;
    target.style.height = `${(earthPx * scale).toFixed(1)}px`;
  }
  $('stand-sun-ratio').textContent = formatSunRatio(ratio);
  $('stand-sun-brightness').textContent = formatBrightnessRatio(metrics.sunBrightnessRatio);
  $('stand-sun-caption').textContent = ratio == null
    ? '太陽そのもの。光球に立つことはできません。'
    : '地球から見た太陽を基準にした見かけの大きさ';
}

// 小天体の観察中かどうか。惑星・衛星向けの操作を出さないための判定。
function observingSmallBody() {
  return Boolean(SMALL_BODY_BY_ID[flight?.observation()?.id]);
}

// ガイドの状態をボタンへ反映する（viewer から通知される）。
function syncGuides(state) {
  const supported = Boolean(state?.supported ?? flight?.guides?.supported);
  const on = supported && Boolean(state?.on);
  const small = observingSmallBody();
  guideToggle.hidden = small || !supported;
  guideToggle.setAttribute('aria-pressed', String(on));
  guideToggle.textContent = on ? 'ガイドを閉じる' : '物理ガイド';
  standToggle.hidden = small || !supported;
  if (!supported) renderGuideLabels([]);
}

// 3D→2D ラベルは DOM を再利用し、transform だけで位置を更新する。
function renderGuideLabels(labels) {
  const list = Array.isArray(labels) ? labels : [];
  while (guideLabelPool.length < list.length) {
    const node = document.createElement('span');
    node.className = 'guide-label';
    guideLabelHost.append(node);
    guideLabelPool.push(node);
  }
  for (let i = 0; i < guideLabelPool.length; i++) {
    const node = guideLabelPool[i], label = list[i];
    if (!label) { node.hidden = true; continue; }
    node.hidden = false;
    node.textContent = label.text;
    node.dataset.tone = label.tone;
    node.style.transform = `translate3d(${label.x.toFixed(1)}px, ${label.y.toFixed(1)}px, 0) translate(-50%, -50%)`;
  }
}

// 真上ビュー専用パネルは1つだけ開く。
function closeOverviewPanels() {
  openPanel = '';
  for (const panel of Object.values(overviewPanels)) panel.hidden = true;
  stopKeplerTicker();
  // スマホ配置用: パネルが閉じたら観察先リストを即座に戻す。
  delete overviewRoot.dataset.overviewPanel;
}

function showOverviewPanel(name) {
  if (!overviewPanels[name]) return;
  // 太陽中心専用の演出（光速パルス・面積速度）を開くときだけ地球中心を解除する。
  // 3D斜め・実暦・移動時間は地球中心のまま併用できる。
  if ((name === 'pulse' || name === 'kepler') && geocentricState.enabled) flight?.setGeocentricMode?.({ enabled: false });
  openPanel = name;
  for (const [key, panel] of Object.entries(overviewPanels)) panel.hidden = key !== name;
  // スマホでは開いている間だけリストを畳み、パネルを下端へ寄せる。
  overviewRoot.dataset.overviewPanel = 'open';
  if (name === 'pulse') renderPulse();
  else if (name === 'travel') renderTravel();
  else if (name === 'kepler') renderKepler();
  else if (name === 'ephemeris') renderEphemerisPanel();
  if (name === 'kepler') startKeplerTicker();
  else stopKeplerTicker();
}

function renderPulse() {
  const pulse = overviewState.pulse ?? {};
  const radius = pulse.radiusAU ?? 0;
  $('pulse-readout').textContent = `${(pulse.elapsedSec ?? 0).toFixed(1)} 秒 · ${radius.toFixed(2)} AU`;
  for (const button of overviewPanels.pulse.querySelectorAll('[data-speed]')) {
    button.setAttribute('aria-pressed', String(Number(button.dataset.speed) === (pulse.speedScale ?? pulseSpeed)));
  }
  const rows = lightWaveEvents(overviewState.days ?? 0).map(event => {
    const item = document.createElement('li');
    if (radius >= event.distanceAU) item.className = 'is-reached';
    const name = document.createElement('span');
    name.textContent = event.name;
    const time = document.createElement('span');
    time.textContent = `${event.distanceAU.toFixed(2)} AU · ${event.label}`;
    item.append(name, time);
    return item;
  });
  $('pulse-list').replaceChildren(...rows);
}

function renderTravel() {
  const result = computeTravelTimes($('travel-from').value, $('travel-to').value, overviewState.days ?? 0);
  if (!result) return;
  $('travel-distance').textContent = `現在距離 ${formatDistanceAU(result.distanceAU)}`;
  const rows = result.rows.map(row => {
    const wrap = document.createElement('div');
    const label = document.createElement('dt');
    label.textContent = row.name;
    const note = document.createElement('span');
    note.textContent = row.note;
    label.append(note);
    const value = document.createElement('dd');
    value.textContent = row.label;
    wrap.append(label, value);
    return wrap;
  });
  $('travel-rows').replaceChildren(...rows);
}

function renderKepler() {
  const bodyId = $('kepler-body').value;
  const spanDays = KEPLER_PRESETS[bodyId] ?? 30;
  $('kepler-span').textContent = String(spanDays);
  updateKeplerLive();
  updateKeplerSpeedButton();
  const result = computeKeplerSectors(bodyId, 0, { spanDays });
  if (!result) {
    $('kepler-compare').replaceChildren();
    return;
  }
  const cards = ['perihelion', 'aphelion'].map(role => {
    const sector = result.sectors.find(item => item.role === role);
    const card = document.createElement('article');
    card.className = 'kepler-card';
    card.dataset.role = role;
    const head = document.createElement('h4');
    head.textContent = role === 'perihelion' ? '近日点' : '遠日点';
    const values = document.createElement('dl');
    for (const [term, text] of [
      ['距離', `${sector.avgRadiusAU.toFixed(2)} AU`],
      ['移動幅', `${sector.arcLengthAU.toFixed(2)} AU`],
    ]) {
      const item = document.createElement('div');
      const dt = document.createElement('dt');
      dt.textContent = term;
      const dd = document.createElement('dd');
      dd.textContent = text;
      item.append(dt, dd);
      values.append(item);
    }
    card.append(head, values);
    return card;
  });
  $('kepler-compare').replaceChildren(...cards);
}

// 中段のリアルタイムカード。惑星が動くと距離・移動幅は変わるが、面積は同じまま。
function updateKeplerLive() {
  const bodyId = $('kepler-body').value;
  const spanDays = KEPLER_PRESETS[bodyId] ?? 30;
  const live = computeLiveKeplerSector(bodyId, flight?.getDays?.() ?? 0, { spanDays });
  if (!live) return;
  $('kepler-live-radius').textContent = `${live.currentRadiusAU.toFixed(2)} AU`;
  $('kepler-live-arc').textContent = `${live.arcLengthAU.toFixed(2)} AU`;
  $('kepler-live-area').textContent = `${live.areaAU2.toFixed(4)} AU²`;
}

function updateKeplerSpeedButton() {
  const button = $('kepler-speed-btn');
  const bodyId = $('kepler-body').value;
  const speed = KEPLER_VIEW_SPEEDS[bodyId] ?? 15;
  const playing = Boolean(flight) && flight.timeRate === speed && !flight.timePaused;
  button.dataset.speed = String(speed);
  button.textContent = playing ? '元の速度に戻す' : `${speed}日/秒で見る`;
  button.setAttribute('aria-pressed', String(playing));
}

let keplerTicker = 0;
function stopKeplerTicker() {
  if (!keplerTicker) return;
  clearInterval(keplerTicker);
  keplerTicker = 0;
}
function startKeplerTicker() {
  if (keplerTicker) return;
  keplerTicker = setInterval(() => {
    if (openPanel !== 'kepler' || $('mission').dataset.mode !== 'overview') {
      stopKeplerTicker();
      return;
    }
    updateKeplerLive();
    updateKeplerSpeedButton();
  }, 150);
}

// 対象が内惑星なら拡大表示、外惑星なら全体表示へ寄せる。
function applyKeplerZoom(bodyId) {
  const inner = INNER_KEPLER_BODIES.includes(bodyId);
  if (inner && !chart.inner()) $('inner-zoom').click();
  else if (!inner) chart.reset();
}

// viewer から届く真上ビュー演出の状態をチップとパネルへ反映する。
function syncOverview(state) {
  if (state) {
    overviewState = {
      ...overviewState,
      ...state,
      pulse: state.pulse ?? overviewState.pulse,
      kepler: state.kepler ?? overviewState.kepler,
    };
  }
  if ($('mission').dataset.mode !== 'overview') {
    if (openPanel) closeOverviewPanels();
    return;
  }
  pulseToggle.setAttribute('aria-pressed', String(Boolean(overviewState.pulse?.active)));
  tiltToggle.setAttribute('aria-pressed', String(Math.abs(overviewState.tiltDeg) > 0.5));
  keplerToggle.setAttribute('aria-pressed', String(Boolean(overviewState.kepler?.enabled)));
  const slider = $('overview-tilt');
  if (document.activeElement !== slider) slider.value = String(Math.min(72, Math.round(Math.abs(overviewState.tiltDeg))));
  $('overview-tilt-value').textContent = `${Math.round(overviewState.tiltDeg)}°`;
  if (openPanel === 'pulse') renderPulse();
  else if (openPanel === 'travel') renderTravel();
  else if (openPanel === 'kepler') renderKepler();
}

// ---- 地球中心（天動説視点）の UI ----

function geocentricPreset() {
  return geocentricState.preset ?? geocentricPresetFor(geocentricState.bodyId);
}

function updateGeocentricSpeedButton() {
  const button = $('geocentric-speed-btn');
  if (!button) return;
  const speed = geocentricPreset().recommendedSpeed;
  const playing = Boolean(flight) && flight.timeRate === speed && !flight.timePaused;
  button.textContent = playing ? '元の速度に戻す' : `▶ ${speed}日/秒で見る`;
  // 未再生のときだけ主役ボタンとして金色に呼吸させる。
  button.classList.toggle('is-cta', !playing);
}

function syncGeocentric(state) {
  if (state) {
    geocentricState = {
      ...geocentricState,
      ...state,
      preset: state.preset ?? geocentricState.preset,
    };
  }
  const overviewMode = $('mission').dataset.mode === 'overview';
  // 第1段階（内惑星へのズーム）の予約中も押下状態にして、再押下でキャンセルできる。
  const pending = Boolean(geocentricState.pending);
  const on = (Boolean(geocentricState.enabled) || pending) && overviewMode;
  geocentricToggle.setAttribute('aria-pressed', String(on));
  overviewRoot.dataset.geocentric = on ? 'on' : 'off';
  // 第1段階が終わって地球中心が ON になった瞬間にパネルを開く。
  const enabled = Boolean(geocentricState.enabled) && overviewMode;
  if (enabled && !geocentricWasOn) showOverviewPanel('geocentric');
  geocentricWasOn = enabled;
  for (const button of geocentricTargets.children) {
    button.setAttribute('aria-pressed', String(button.dataset.target === geocentricState.bodyId));
  }
  const preset = geocentricPreset();
  $('geocentric-note').textContent = preset.note;
  $('geocentric-trail-full').setAttribute('aria-pressed', String(geocentricState.trailMode !== 'live'));
  $('geocentric-trail-live').setAttribute('aria-pressed', String(geocentricState.trailMode === 'live'));
  $('geocentric-live-reset').hidden = geocentricState.trailMode !== 'live';
  updateGeocentricSpeedButton();
  if (chartCaption) {
    const caption = on
      ? '<span aria-hidden="true">⊕</span> 地球を中心（天動説視点） <b>·</b> 軌道は実際の距離比、点は実寸ではありません'
      : chartCaptionDefault;
    if (chartCaption.innerHTML !== caption) chartCaption.innerHTML = caption;
  }
}

// ---- 実暦モードと望遠鏡モードの UI ----

const ephemerisDate = $('ephemeris-date');
const telescopeTarget = $('telescope-target');
const telescopeHud = $('telescope-hud');
const INNER_EVENT_BODIES = ['mercury', 'venus', 'earth', 'mars'];
let ephemerisState = { on: false, days: 0, dateLabel: '', isoDate: '' };
let telescopeState = { active: false, targetId: 'venus', info: null, minimap: null, track: null };

// 実暦プリセットは一度だけ生成する。
function buildEphemerisEvents() {
  const host = $('ephemeris-events');
  host.replaceChildren(...EPHEMERIS_EVENTS.map(event => {
    const button = document.createElement('button');
    button.type = 'button';
    button.className = 'chip ephemeris-event';
    button.dataset.event = event.id;
    button.title = event.note;
    button.textContent = event.name;
    button.addEventListener('click', () => {
      // 内側の惑星イベントは内惑星を拡大し、木星・土星は全軌道表示へ寄せる。
      if (INNER_EVENT_BODIES.includes(event.focus)) {
        if (!chart.inner()) $('inner-zoom').click();
      } else chart.reset();
      flight?.setEphemerisMode?.(true, event.date);
      $('announce').textContent = `${event.name}の配置を表示します。`;
    });
    return button;
  }));
}

function renderEphemerisPanel() {
  const button = $('ephemeris-active-btn');
  button.setAttribute('aria-pressed', String(ephemerisState.on));
  button.textContent = ephemerisState.on ? '実暦をやめる' : '実暦を使う';
  if (ephemerisState.on && document.activeElement !== ephemerisDate && ephemerisState.isoDate) {
    ephemerisDate.value = ephemerisState.isoDate;
  }
}

function syncEphemeris(state) {
  if (state) ephemerisState = state;
  ephemerisToggle.setAttribute('aria-pressed', String(Boolean(ephemerisState.on)));
  $('mission').dataset.ephemeris = ephemerisState.on ? 'on' : 'off';
  // 実暦 OFF のときは入力中の日付を保ち、ON のときだけ現在の暦日へ合わせる。
  if (ephemerisState.on && document.activeElement !== ephemerisDate && ephemerisState.isoDate) {
    ephemerisDate.value = ephemerisState.isoDate;
  }
  $('ephemeris-active-btn').textContent = ephemerisState.on ? '実暦をやめる' : '実暦を使う';
  $('ephemeris-active-btn').setAttribute('aria-pressed', String(Boolean(ephemerisState.on)));
  if (openPanel === 'ephemeris') renderEphemerisPanel();
}

// 真上ミニ図（正規化座標 -1..1 を ±100 に写す）。
function renderTelescopeMinimap(layout) {
  const svg = $('telescope-minimap');
  if (!layout) {
    svg.replaceChildren();
    return;
  }
  const [ex, ey] = layout.earth.map(value => value * 100);
  const [tx, ty] = layout.target.map(value => value * 100);
  const [sx, sy] = layout.sightPoint.map(value => value * 100);
  svg.innerHTML = `
    <circle class="mm-orbit" cx="0" cy="0" r="${(layout.earthOrbitRatio * 100).toFixed(1)}"/>
    <circle class="mm-orbit mm-target-orbit" cx="0" cy="0" r="${(layout.targetOrbitRatio * 100).toFixed(1)}"/>
    <line class="mm-light" x1="0" y1="0" x2="${tx.toFixed(1)}" y2="${ty.toFixed(1)}"/>
    <line class="mm-sight" x1="${ex.toFixed(1)}" y1="${ey.toFixed(1)}" x2="${sx.toFixed(1)}" y2="${sy.toFixed(1)}"/>
    <circle class="mm-sun" cx="0" cy="0" r="7"/>
    <circle class="mm-earth" cx="${ex.toFixed(1)}" cy="${ey.toFixed(1)}" r="4.2"/>
    <circle class="mm-target" cx="${tx.toFixed(1)}" cy="${ty.toFixed(1)}" r="4.6"/>`;
}

// ±90日の見かけの軌跡。順向きはシアン、折り返しはコーラルで分けて描く。
function renderTelescopeTrack(track) {
  const wrap = $('telescope-track-wrap');
  const svg = $('telescope-track');
  if (!track?.points?.length) {
    wrap.hidden = true;
    svg.replaceChildren();
    return;
  }
  wrap.hidden = false;
  const lons = track.points.map(point => point.relLonDeg);
  const lats = track.points.map(point => point.latDeg);
  const minX = Math.min(...lons), maxX = Math.max(...lons);
  const minY = Math.min(...lats), maxY = Math.max(...lats);
  const scale = Math.min(146 / Math.max(1e-3, maxX - minX), 68 / Math.max(1e-3, maxY - minY));
  const cx0 = (minX + maxX) / 2, cy0 = (minY + maxY) / 2;
  const map = (lon, lat) => [80 + (lon - cx0) * scale, 45 - (lat - cy0) * scale];

  const runs = [];
  let run = [], runReverse = null;
  const flush = () => {
    if (run.length > 1) runs.push({ reverse: runReverse, points: run.join(' ') });
    run = [];
  };
  for (const point of track.points) {
    const reverse = Boolean(point.isReverse);
    if (runReverse !== reverse) {
      flush();
      runReverse = reverse;
    }
    const [x, y] = map(point.relLonDeg, point.latDeg);
    run.push(`${x.toFixed(1)},${y.toFixed(1)}`);
  }
  flush();

  const current = track.points[track.centerIndex] ?? track.points[0];
  const [nowX, nowY] = map(current.relLonDeg, current.latDeg);
  svg.innerHTML = runs
    .map(part => `<polyline class="track-line${part.reverse ? ' is-reverse' : ''}" points="${part.points}"/>`)
    .join('')
    + `<circle class="track-now" cx="${nowX.toFixed(1)}" cy="${nowY.toFixed(1)}" r="3.4"/>`;
}

function syncTelescope(state) {
  if (!state) return;
  telescopeState = state;
  const active = Boolean(state.active);
  telescopeHud.hidden = !active;
  telescopeToggle.setAttribute('aria-pressed', String(active));
  if (!active) return;
  if (state.targetId) telescopeTarget.value = state.targetId;
  for (const preset of TELESCOPE_PRESETS) {
    $(`telescope-preset-${preset.bodyId}`)?.setAttribute('aria-pressed', String(state.targetId === preset.bodyId));
  }
  const info = state.info;
  $('telescope-distance').textContent = info ? `${info.distanceAU.toFixed(3)} AU` : '-';
  $('telescope-size').textContent = info ? `${info.angularDiameterArcsec.toFixed(1)}″` : '-';
  $('telescope-phase').textContent = info ? `${info.illuminatedPercent.toFixed(1)} %` : '-';
  $('telescope-elongation').textContent = info
    ? `${info.elongationDeg.toFixed(1)}°（${info.configurationLabel}）` : '-';
  const motion = $('telescope-motion');
  motion.textContent = info ? info.motionLabel : '-';
  motion.classList.toggle('is-reverse', Boolean(info?.isApparentReverse));
  $('telescope-sun-warn').hidden = !info?.tooCloseToSun;
  $('telescope-date').textContent = state.on
    ? (state.dateLabel ? `${state.dateLabel} の位置` : '')
    : 'デモ配置（実暦オフ）';
  renderTelescopeMinimap(state.minimap);
  renderTelescopeTrack(state.track);
}

// 名所ピンと名所カード。ピンは投影結果をそのまま位置へ反映する。
function syncLandmarkActive() {
  const active = landmarkCard.hidden ? '' : landmarkCard.dataset.landmark;
  for (const pin of landmarkPinsHost.children) {
    pin.classList.toggle('is-active', Boolean(active) && pin.dataset.landmark === active);
  }
}

function closeLandmarkCard() {
  landmarkCard.hidden = true;
  delete landmarkCard.dataset.landmark;
  syncLandmarkActive();
}

function openLandmark(id) {
  const pin = landmarkPinData.get(id);
  if (!pin) return;
  landmarkCard.hidden = false;
  landmarkCard.dataset.landmark = id;
  $('landmark-kind').textContent = KIND_LABELS[pin.kind] ?? pin.kind;
  $('landmark-name').textContent = pin.name;
  $('landmark-coords').textContent = `緯度 ${pin.lat.toFixed(1)}° / 経度 ${pin.lon.toFixed(1)}°${pin.ring ? '（環）' : ''}`;
  $('landmark-summary').textContent = pin.summary;
  const note = $('landmark-note');
  note.textContent = pin.note || '';
  note.hidden = !pin.note;
  syncLandmarkActive();
}

function renderLandmarkPins(pins) {
  const list = Array.isArray(pins) ? pins : [];
  landmarkPinData = new Map(list.map(pin => [pin.id, pin]));
  landmarkPinsHost.replaceChildren(...list.map(pin => {
    const button = document.createElement('button');
    button.type = 'button';
    button.className = 'landmark-pin';
    button.dataset.landmark = pin.id;
    button.style.left = `${pin.x.toFixed(1)}px`;
    button.style.top = `${pin.y.toFixed(1)}px`;
    button.setAttribute('aria-label', `${pin.name}の解説を開く`);
    button.textContent = pin.ring ? '◌' : '●';
    button.addEventListener('click', () => openLandmark(pin.id));
    return button;
  }));
  if (landmarkCard.dataset.landmark && !landmarkPinData.has(landmarkCard.dataset.landmark)) {
    closeLandmarkCard();
  }
  syncLandmarkActive();
}

function syncLandmarks(state) {
  const supported = Boolean(state?.supported);
  const on = supported && Boolean(state?.on);
  landmarkToggle.hidden = !supported;
  landmarkToggle.setAttribute('aria-pressed', String(on));
  landmarkToggle.textContent = on ? '名所ピンを閉じる' : '名所ピン';
  if (!on) {
    renderLandmarkPins([]);
    closeLandmarkCard();
  }
}

// 比較相手セレクタ。観察中の天体と同じものは選べない。
function refreshCompareOptions() {
  const current = flight?.observation()?.id;
  for (const option of compareSelect.options) {
    option.disabled = Boolean(current) && option.value === current;
  }
}

function syncCompare(state) {
  const on = Boolean(state?.on) && $('mission').dataset.mode === 'follow';
  compareBar.hidden = !on;
  if (state?.compareId) compareSelect.value = state.compareId;
  refreshCompareOptions();
}

function show(dialog) {
  if (dialog.open) return;
  if (dialog === learn) {
    // 観察メモは非モーダルサイドパネルとして開き、背後の3D天体を操作しながら読めるようにする。
    setToolsPopover(false);
    setExploreDrawer(false);
    dialog.show();
    return;
  }
  setToolsPopover(false);
  setExploreDrawer(false);
  dialog.showModal();
}

function renderDetails(entry) {
  const host = $('learn-details');
  if (!host) return;
  host.replaceChildren();
  if (!entry) return;
  if (!host.hasAttribute('aria-labelledby')) host.setAttribute('aria-labelledby', 'learn-details-title');
  const heading = document.createElement('h3');
  heading.id = 'learn-details-title';
  heading.textContent = '詳しく見る';
  host.append(heading);
  for (const { title, text } of entry.items) {
    const section = document.createElement('section');
    section.className = 'learn-detail';
    const subheading = document.createElement('h4');
    renderRich(subheading, title);
    const copy = document.createElement('p');
    renderRich(copy, text);
    section.append(subheading, copy);
    host.append(section);
  }
  const note = document.createElement('p');
  note.className = 'learn-detail-source';
  note.append('出典：');
  entry.sources.forEach(({ label, href }, index) => {
    if (index) note.append('、');
    const link = document.createElement('a');
    link.href = href;
    link.textContent = label;
    link.target = '_blank';
    link.rel = 'noopener';
    note.append(link);
  });
  host.append(note);
}

// ---- 探査ミッション帳 ----
function showMissionToast(missions) {
  if (!missionToast || !missions.length) return;
  missionToast.textContent = `達成: ${missions.map(mission => mission.title).join(' / ')}`;
  missionToast.hidden = false;
  missionToast.classList.remove('is-open');
  void missionToast.offsetWidth;
  missionToast.classList.add('is-open');
  clearTimeout(missionToastTimer);
  missionToastTimer = setTimeout(() => {
    missionToast.hidden = true;
    missionToast.classList.remove('is-open');
  }, 3800);
}

function recordMission(event) {
  const newly = missionTracker.record(event);
  if (newly.length) {
    renderMission();
    showMissionToast(newly);
  }
  return newly;
}

function runMissionAction(action) {
  if (missionDialog.open) missionDialog.close();
  if (!action) return;
  switch (action.type) {
    case 'travel': flight?.travelTo(action.target); break;
    case 'compare':
      flight?.travelTo(action.target);
      flight?.setComparisonTarget?.(action.compareWith);
      break;
    case 'interior': flight?.travelTo(action.target); break;
    case 'telescope': flight?.enterTelescope?.(action.target); break;
    case 'geocentric':
      flight?.setGeocentricMode?.({ enabled: true, bodyId: action.target });
      showOverviewPanel('geocentric');
      break;
    case 'kepler':
      flight?.setKeplerMode?.({ enabled: true, bodyId: 'mercury' });
      showOverviewPanel('kepler');
      break;
    case 'comet':
      if (flight) flight.setSmallBodies(true);
      flight?.travelTo('halley');
      break;
    case 'snapshot': takeSnapshot(); break;
    default: break;
  }
}

function renderMission() {
  const summary = missionTracker.snapshot();
  missionBadge.textContent = `${summary.completedCount}/${summary.total}`;
  $('mission-rank').textContent = summary.rank.title;
  $('mission-progress-text').textContent = `${summary.completedCount} / ${summary.total} 達成`;
  $('mission-progress-fill').style.width = `${(summary.completedCount / summary.total) * 100}%`;
  $('mission-visit-summary').textContent =
    `訪問: 惑星 ${summary.visitedBodyCount}・衛星 ${summary.visitedMoonCount}・小天体 ${summary.visitedSmallCount}`;
  missionList.replaceChildren(...summary.items.map(mission => {
    const card = document.createElement('article');
    card.className = mission.completed ? 'mission-card is-done' : 'mission-card';
    const head = document.createElement('div');
    head.className = 'mission-card-head';
    const title = document.createElement('h3');
    title.textContent = mission.title;
    const tag = document.createElement('span');
    tag.className = mission.completed ? 'mission-stamp' : 'mission-cat';
    tag.textContent = mission.completed ? '達成' : mission.category;
    head.append(title, tag);
    const copy = document.createElement('p');
    copy.textContent = mission.description;
    card.append(head, copy);
    if (!mission.completed) {
      const hint = document.createElement('p');
      hint.className = 'mission-hint';
      hint.textContent = `ヒント: ${mission.hint}`;
      const button = document.createElement('button');
      button.type = 'button';
      button.className = 'chip mission-go';
      button.textContent = mission.action.label;
      button.addEventListener('click', () => runMissionAction(mission.action));
      card.append(hint, button);
    }
    return card;
  }));
}

// ---- 小天体レイヤー ----
function syncSmallBodies(state) {
  if (state) smallBodiesState = { ...smallBodiesState, ...state };
  const on = Boolean(smallBodiesState.on);
  smallBodiesToggle.setAttribute('aria-pressed', String(on));
  sbBeltToggle.setAttribute('aria-pressed', String(smallBodiesState.belt !== false));
  sbOrbitsToggle.setAttribute('aria-pressed', String(smallBodiesState.orbits !== false));
  sbOuterToggle.setAttribute('aria-pressed', String(smallBodiesState.outerZoom !== false));
  const halley = smallBodiesState.halley;
  $('sb-halley-status').textContent = halley && Number.isFinite(halley.distanceAU)
    ? `太陽からの距離 ${halley.distanceAU.toFixed(2)} AU — ${halley.statusLabel}`
    : '小天体レイヤーを表示すると尾の状態が出ます。';
}

function applySmallBodies(next, opts = {}) {
  const state = flight?.setSmallBodies?.(next, opts);
  syncSmallBodies(state ?? { ...smallBodiesState, on: Boolean(next), ...opts });
  return smallBodiesState;
}

const smallBodyVisualSources = {
  ceres: '描画：Solar System Scope（Dawn探査機観測ベース）の高解像度地図と法線マップで表面を再現しています。',
  pluto: '描画：ニュー・ホライズンズ探査機の観測特徴をもとに画像生成AI（Gemini Nano Banana 3）で作成した高解像度地図・法線マップに、薄い窒素大気の描画を重ねています。',
  halley: '描画：ジオット探査機の観測特徴をもとに画像生成AI（Gemini Nano Banana 3）で作成した炭質核の質感・法線マップに、太陽接近時のコマと尾を組み合わせています。',
};

function openSmallBodyMemo(body) {
  const days = flight?.getDays?.() ?? 0;
  const ephemerisOn = Boolean(flight?.getEphemerisState?.().on);
  const position = smallBodyPositionAt(body, days, ephemerisOn);
  $('learn-kind').textContent = `${body.kind} / ${body.en}`;
  $('learn-title').textContent = body.name;
  renderRich($('learn-intro'), body.intro);
  renderRich($('learn-visual'), smallBodyVisualSources[body.id] || '描画：小天体の見え方を高解像度地図とシェーダーで再現しています。');
  coverage.open = false;
  coverage.hidden = true;
  coverageImage.removeAttribute('src');
  coverage.dataset.moon = '';
  const values = smallBodyReadings(body, position).map(([term, value]) => {
    const item = document.createElement('div');
    const dt = document.createElement('dt'), dd = document.createElement('dd');
    renderRich(dt, term);
    dd.textContent = value;
    item.append(dt, dd);
    return item;
  });
  $('learn-values').replaceChildren(...values);
  renderRich($('learn-task'), body.task);
  renderRich($('learn-why'), body.why);
  $('edge-on').hidden = true;
  const detailCards = {
    ceres: {
      title: '白い塩の輝き（オッカトル・クレーター）',
      text: 'ケレスの表面にある明るい斑点は、地下から染み出した塩の層が太陽光を反射していると考えられています。暗い灰色の地表との強い明暗差が、この小さな準惑星の見どころです。',
    },
    pluto: {
      title: 'ハート形の氷原（トンボー地域）',
      text: '冥王星の正面に見える明るいハート形の領域はトンボー地域と呼ばれ、窒素の氷が広がる平原です。その周囲には暗い赤褐色の領域が広がり、二色のコントラストが印象的です。',
    },
    halley: {
      title: '太陽風と2本の尾',
      text: '彗星の核の氷が昇華すると、ガスとちりが太陽風と光の圧力で太陽と反対側へ押し流され、青白いイオンの尾と淡黄金色のダストの尾ができます。尾の向きは公転の向きではなく、常に太陽と反対側です。',
    },
  };
  const card = detailCards[body.id] ?? detailCards.halley;
  renderDetails({
    items: [{ title: card.title, text: card.text }],
    sources: [{ label: 'JPL Small-Body Database', href: 'https://ssd.jpl.nasa.gov/tools/sbdb_lookup.html' }],
  });
  const why = $('learn-why')?.closest('details');
  if (why) why.open = false;
  show(learn);
  const scroller = $('learn-scroll') || learn;
  scroller.scrollTop = 0;
  if (scroller !== learn) learn.scrollTop = 0;
}

// ---- 星間フライト・夜空の星・自動グランドツアー ----

// 飛行中の航路・段階・進捗・残り距離を HUD に反映する。
function syncFlightTelemetry(state) {
  const active = Boolean(state?.active);
  flightHud.hidden = !active;
  if (!active) return;
  $('flight-route').textContent = state.routeText ?? '';
  $('flight-phase').textContent = state.phaseLabel ?? '';
  $('flight-distance').textContent = state.distanceText ?? '';
  $('flight-light').textContent = state.lightTimeText ?? '';
  const progress = Math.max(0, Math.min(1, Number(state.progress) || 0));
  $('flight-bar-fill').style.width = `${Math.round(progress * 100)}%`;
}

// 夜空マーカーは DOM を使い回し、位置は transform だけで更新する。
function renderSkyMarkers(list) {
  const items = Array.isArray(list) ? list : [];
  while (skyMarkerPool.length < items.length) {
    const marker = document.createElement('button');
    marker.type = 'button';
    marker.className = 'sky-marker';
    marker.hidden = true;
    const name = document.createElement('strong');
    const distance = document.createElement('span');
    marker.append(name, distance);
    marker.addEventListener('click', () => {
      const id = marker.dataset.body;
      if (!id) return;
      renderSkyMarkers([]);
      flight?.travelTo(id);
    });
    skyMarkerPool.push(marker);
    skyMarkerHost.append(marker);
  }
  skyMarkerPool.forEach((marker, index) => {
    const item = items[index];
    if (!item) { marker.hidden = true; return; }
    marker.hidden = false;
    marker.dataset.body = item.id;
    marker.style.transform = `translate3d(${item.labelX}px, ${item.labelY}px, 0)`;
    marker.style.setProperty('--marker-accent', item.accent || '#9fd6e0');
    marker.classList.toggle('is-dimmed', Boolean(item.dimmed));
    const [name, distance] = marker.children;
    name.textContent = item.name ?? '';
    distance.textContent = item.distanceShort ?? '';
    marker.setAttribute('aria-label', `${item.name ?? ''}へ飛ぶ（${item.distanceShort ?? ''}）`);
  });
}

// グランドツアーの進捗と開始/停止ボタンの表示を揃える。
function syncGrandTour(state) {
  grandTourActive = Boolean(state?.active);
  tourBanner.hidden = !grandTourActive;
  $('mission').classList.toggle('is-touring', grandTourActive);
  if (grandTourActive) {
    const index = Number(state.index) || 0;
    const total = Number(state.total) || 0;
    const current = state.currentName || state.stopName || '';
    $('tour-text').textContent = `グランドツアー ${index}/${total}${current ? ` · ${current}` : ''}`;
  }
  const tourBtn = $('drawer-tour-btn');
  if (tourBtn) {
    tourBtn.textContent = grandTourActive ? '■ ツアーを停止' : '▶ グランドツアー';
    tourBtn.setAttribute('aria-pressed', String(grandTourActive));
  }
}

// 統合「星を選ぶ」ドロワーの中身（選択中惑星の衛星・太陽と8惑星・小天体・現在地からの距離）を最新化する。
function refreshExploreDrawer() {
  const currentBody = flight?.observation?.() ?? null;
  const info = flight?.getInterplanetaryDestinations?.() ?? null;
  const currentEl = $('drawer-current');
  if (currentEl) currentEl.textContent = currentBody?.name || info?.originName || '太陽系';

  // 1. 選択中の惑星の衛星（または観察中の衛星の元の惑星＋兄弟衛星）を上部に表示する。
  const moonsSec = $('drawer-moons-sec');
  const moonsTitle = $('drawer-moons-title');
  const moonListEl = $('drawer-moon-list');
  if (moonsSec && moonsTitle && moonListEl) {
    const parentPlanet = currentBody?.parentId ? planetById.get(currentBody.parentId) : null;
    const hostPlanet = parentPlanet ?? (currentBody && !SMALL_BODY_BY_ID[currentBody.id] ? currentBody : null);
    const moons = hostPlanet ? moonsOf(hostPlanet.id) : [];
    if (moons.length) {
      moonsSec.hidden = false;
      moonsTitle.textContent = moons.length === 1 ? `${hostPlanet.name}の衛星` : `${hostPlanet.name}の衛星（${moons.length}）`;
      const nodes = [];
      if (parentPlanet) {
        const backBtn = document.createElement('button');
        backBtn.type = 'button';
        backBtn.className = 'drawer-moon-btn is-parent';
        backBtn.dataset.body = parentPlanet.id;
        backBtn.textContent = `← ${parentPlanet.name}へ戻る`;
        backBtn.addEventListener('click', () => {
          setExploreDrawer(false);
          flight?.travelTo(parentPlanet.id);
        });
        nodes.push(backBtn);
      }
      for (const moon of moons) {
        const btn = document.createElement('button');
        btn.type = 'button';
        btn.className = 'drawer-moon-btn';
        btn.dataset.moon = moon.id;
        const isCur = currentBody?.id === moon.id;
        if (isCur) {
          btn.classList.add('is-current');
          btn.disabled = true;
        }
        btn.textContent = moon.name;
        btn.addEventListener('click', () => {
          if (isCur) return;
          setExploreDrawer(false);
          flight?.travelTo(moon.id);
        });
        nodes.push(btn);
      }
      moonListEl.replaceChildren(...nodes);
    } else {
      moonsSec.hidden = true;
      moonListEl.replaceChildren();
    }
  }

  // 2. 太陽と8惑星カードの現在地ハイライトと実距離・光時間を更新する。
  const bodyEntryMap = new Map((info?.bodies ?? []).map(entry => [entry.id, entry]));
  for (const [id, button] of destinations.entries()) {
    const entry = bodyEntryMap.get(id);
    const isCur = Boolean(entry?.current || currentBody?.id === id);
    button.classList.toggle('is-current', isCur);
    const meta = button.querySelector('.dest-meta');
    const en = button.querySelector('small');
    if (meta) {
      if (currentBody && entry) {
        meta.textContent = isCur ? '現在地' : `${entry.distanceText} · ${entry.lightText}`;
        meta.hidden = false;
        if (en) en.hidden = true;
      } else {
        meta.textContent = '';
        meta.hidden = true;
        if (en) en.hidden = false;
      }
    }
  }

  // 3. 小天体（ケレス・冥王星・ハレー彗星）カードを最新化する。
  const smallListEl = $('drawer-small-list');
  if (smallListEl) {
    const smallEntries = info?.smallBodies ?? Object.values(SMALL_BODY_BY_ID).map(b => ({
      id: b.id, name: b.name, accent: b.accent || '#d8c8a8', current: currentBody?.id === b.id,
      distanceText: '', lightText: '',
    }));
    smallListEl.replaceChildren(...smallEntries.map(entry => {
      const card = document.createElement('button');
      card.type = 'button';
      card.dataset.body = entry.id;
      const isCur = Boolean(entry.current || currentBody?.id === entry.id);
      if (isCur) card.classList.add('is-current');
      card.disabled = !flight;
      const dot = document.createElement('span');
      dot.className = 'planet-dot';
      dot.style.setProperty('--planet', entry.accent || '#d8c8a8');
      dot.setAttribute('aria-hidden', 'true');
      const name = document.createElement('strong');
      name.textContent = entry.name;
      card.append(dot, name);
      if (currentBody && (entry.distanceText || isCur)) {
        const meta = document.createElement('span');
        meta.className = 'dest-meta';
        meta.textContent = isCur ? '現在地' : entry.distanceText;
        card.append(meta);
      }
      card.addEventListener('click', () => {
        if (isCur) return;
        setExploreDrawer(false);
        flight?.travelTo(entry.id);
      });
      return card;
    }));
  }

  // 4. 距離注記と「次の星へ」ボタンを更新する。
  const noteEl = $('drawer-flight-note');
  if (noteEl) noteEl.hidden = !currentBody;
  const nextBtn = $('drawer-next-btn');
  if (nextBtn) {
    nextBtn.textContent = info?.nextName ? `次の星へ（${info.nextName}）` : '次の星へ';
    nextBtn.disabled = !flight || !info?.nextId;
    nextBtn.dataset.body = info?.nextId ?? '';
  }
  syncGrandTour(flight?.grandTour ?? { active: false });
}

// 接近観察の開始をミッションへ記録する。
function handleObservation(body) {
  showMoonControls(body);
  if (!body) return;
  const kind = SMALL_BODY_BY_ID[body.id] ? 'small' : body.parentId ? 'moon' : 'body';
  recordMission({ type: 'visit', bodyId: body.id, kind });
}

async function takeSnapshot() {
  if (!flight?.captureSnapshot) return;
  if (snapshotFlash) {
    snapshotFlash.classList.remove('is-on');
    void snapshotFlash.offsetWidth;
    snapshotFlash.classList.add('is-on');
    setTimeout(() => snapshotFlash.classList.remove('is-on'), 460);
  }
  try {
    const { canvas, meta } = await flight.captureSnapshot();
    if (!canvas) throw new Error('canvas unavailable');
    await downloadSnapshotCanvas(canvas, buildSnapshotFilename(meta));
    recordMission({ type: 'snapshot' });
    $('announce').textContent = '観測スナップショットを保存しました。';
  } catch (error) {
    console.warn('Solar Explorer: スナップショットを保存できませんでした', error);
    $('announce').textContent = 'スナップショットを保存できませんでした。';
  }
}

function openMemo(body, inRange) {
  const smallBody = SMALL_BODY_BY_ID[body?.id];
  if (smallBody) { openSmallBodyMemo(smallBody); return; }
  const parent = planetById.get(body.parentId);
  const memo = parent ? moonMemos[body.id] : body;
  if (inRange && !parent) {
    visited.add(body.id);
    destinations.get(body.id).classList.add('is-visited');
    destinations.get(body.id).setAttribute('aria-label', `${body.name}（観察済み）`);
    $('visited-count').textContent = `${String(visited.size).padStart(2, '0')} / 09`;
  }
  $('learn-kind').textContent = `${body.kind} / ${body.en}`;
  $('learn-title').textContent = body.name;
  renderRich($('learn-intro'), memo.intro);
  const visual = $('learn-visual');
  const moonSource = parent && moonMapNote(body.id);
  renderRich(visual, parent ? moonSource.note
    : visualSources[body.id] || '描画：天体の見え方をコードで再現したモデルです。');
  if (moonSource?.href || visualSources[body.id]) {
    const sourceLink = document.createElement('a');
    sourceLink.href = moonSource?.href || `../credits.html#solar-${body.id}`;
    sourceLink.textContent = moonSource?.label || '観測画像の出典';
    if (moonSource) {
      sourceLink.target = '_blank';
      sourceLink.rel = 'noopener';
    }
    visual.append(sourceLink);
  }
  coverage.open = false;
  coverage.hidden = !moonSource?.coverageMap;
  coverageImage.removeAttribute('src');
  coverage.dataset.moon = coverage.hidden ? '' : body.id;
  const values = (parent ? moonReadings(body, parent.name) : readingsFor(body)).map(([term, value]) => {
    const item = document.createElement('div');
    const dt = document.createElement('dt'), dd = document.createElement('dd');
    renderRich(dt, term);
    dd.textContent = value;
    item.append(dt, dd);
    return item;
  });
  $('learn-values').replaceChildren(...values);
  renderRich($('learn-task'), memo.task);
  renderRich($('learn-why'), memo.why);
  $('edge-on').hidden = !flight || body.id !== 'saturn';
  $('edge-on').textContent = flight?.ringEdgeOn() ? '環を斜めから見る →' : '環を横から見る →';
  renderDetails(parent ? memo : detailsFor(body.id));
  const why = $('learn-why')?.closest('details');
  if (why) why.open = false;
  show(learn);
  // showModal はフォーカス移動でスクロールすることがあるため、表示後に先頭へ戻す。
  const scroller = $('learn-scroll') || learn;
  scroller.scrollTop = 0;
  if (scroller !== learn) learn.scrollTop = 0;
}

function showMoonControls(body) {
  closeLandmarkCard();
  // 星間フライト系の操作は接近観察中だけ出す（小天体の観察時も含む）。
  skyMarkersToggle.hidden = !body;
  if (!body) {
    skyMarkersToggle.setAttribute('aria-pressed', 'false');
    flight?.setSkyMarkers?.(false);
    renderSkyMarkers([]);
    const mode = $('mission').dataset.mode;
    // 真上・望遠鏡・フォールバックへ移ったときだけツアーを止める。
    // 星間移動中（travel/return）は巡回を継続する。
    if (grandTourActive && (mode === 'overview' || mode === 'telescope' || mode === 'fallback')) {
      syncGrandTour(flight?.stopGrandTour?.() ?? { active: false });
    }
  }
  // 小天体の観察中は惑星・衛星向けの操作を隠す。
  if (body && SMALL_BODY_BY_ID[body.id]) {
    for (const id of ['guide-toggle', 'landmark-toggle', 'stand-toggle', 'interior-toggle', 'compare-earth']) {
      $(id).hidden = true;
    }
    syncInterior(flight?.interior);
    syncGuides(flight?.guides);
    setStand(false);
    if (exploreDrawerOpen) refreshExploreDrawer();
    return;
  }
  // 天体が切り替わったら内部観察・ガイドの表示も更新する。
  syncInterior(flight?.interior ?? (body ? { bodyId: body.id, on: false } : undefined));
  syncGuides(flight?.guides);
  const mode = $('mission').dataset.mode;
  if (body) { if (standOpen) renderStand(); }
  else if (mode !== 'travel' && mode !== 'return') setStand(false);
  if (exploreDrawerOpen) refreshExploreDrawer();
}

for (const body of BODIES) {
  const button = document.createElement('button');
  button.type = 'button';
  button.disabled = true;
  button.dataset.body = body.id;
  const dot = document.createElement('span'), title = document.createElement('strong'), en = document.createElement('small');
  const meta = document.createElement('span');
  dot.className = 'planet-dot';
  dot.style.setProperty('--planet', body.color);
  dot.setAttribute('aria-hidden', 'true');
  title.textContent = body.name;
  en.textContent = body.en;
  en.setAttribute('aria-hidden', 'true');
  meta.className = 'dest-meta';
  meta.hidden = true;
  button.append(dot, title, en, meta);
  button.addEventListener('click', () => {
    setExploreDrawer(false);
    if (flight) flight.travelTo(body.id);
    else openMemo(body, true);
  });
  destinations.set(body.id, button);
  $('destination-list').append(button);
}

// 移動時間パネルの出発・到着は太陽＋8惑星。既定は太陽→地球。
for (const select of [$('travel-from'), $('travel-to')]) {
  select.replaceChildren(...BODIES.map(body => {
    const option = document.createElement('option');
    option.value = body.id;
    option.textContent = body.name;
    return option;
  }));
}
$('travel-from').value = 'sun';
$('travel-to').value = 'earth';

// 地球中心パネルの注目惑星チップ（金星・火星・水星・木星・土星）。
for (const id of GEOCENTRIC_TARGET_IDS) {
  const preset = GEOCENTRIC_PRESETS[id];
  const button = document.createElement('button');
  button.type = 'button';
  button.className = 'chip';
  button.dataset.target = id;
  button.setAttribute('aria-pressed', 'false');
  button.textContent = preset.shortName;
  button.addEventListener('click', () => {
    if (!flight) return;
    flight.setGeocentricMode({
      enabled: true, bodyId: id,
      resetLive: geocentricState.trailMode === 'live',
    });
    recordMission({ type: 'geocentric', on: true, targetId: id });
    showOverviewPanel('geocentric');
  });
  geocentricTargets.append(button);
}

pulseToggle.addEventListener('click', () => {
  if (!flight) return;
  const next = !overviewState.pulse?.active;
  if (next) {
    flight.startLightPulse(pulseSpeed);
    showOverviewPanel('pulse');
  } else {
    flight.stopLightPulse();
    closeOverviewPanels();
  }
  $('announce').textContent = next ? '光速パルスを発射しました。' : '光速パルスを止めました。';
});
travelToggle.addEventListener('click', () => {
  if (openPanel === 'travel') closeOverviewPanels();
  else showOverviewPanel('travel');
});
tiltToggle.addEventListener('click', () => {
  if (!flight) return;
  const next = overviewState.tiltDeg > 0 ? 0 : 52;
  flight.setOverviewTilt(next);
  if (next > 0) showOverviewPanel('tilt');
  else closeOverviewPanels();
  $('announce').textContent = next > 0 ? '斜めから見た立体表示にしました。' : '真上からの表示に戻しました。';
});
keplerToggle.addEventListener('click', () => {
  if (!flight) return;
  const bodyId = $('kepler-body').value;
  const next = !overviewState.kepler?.enabled;
  if (next) {
    applyKeplerZoom(bodyId);
    flight.setKeplerMode({ enabled: true, bodyId });
    showOverviewPanel('kepler');
    recordMission({ type: 'kepler', on: true });
  } else {
    flight.setKeplerMode({ enabled: false, bodyId });
    closeOverviewPanels();
  }
  $('announce').textContent = next ? '面積速度の比較を表示します。' : '面積速度の表示を閉じました。';
});

// 地球中心（天動説視点）のトグルとパネル操作。
geocentricToggle.addEventListener('click', () => {
  if (!flight) return;
  // 予約中（第1段階）も押下状態なので、再押下でキャンセルできる。
  const pressed = geocentricToggle.getAttribute('aria-pressed') === 'true';
  if (!pressed) {
    flight.setGeocentricMode({ enabled: true, bodyId: geocentricState.bodyId });
    recordMission({ type: 'geocentric', on: true, targetId: geocentricState.bodyId });
    $('announce').textContent = '地球を中心にした視点へ切り替えます。';
  } else {
    flight.setGeocentricMode({ enabled: false });
    closeOverviewPanels();
    $('announce').textContent = '太陽中心の視点に戻しました。';
  }
});
$('geocentric-speed-btn').addEventListener('click', () => {
  if (!flight) return;
  const speed = geocentricPreset().recommendedSpeed;
  const playing = flight.timeRate === speed && !flight.timePaused;
  if (playing) {
    const restore = geocentricSpeedRestore;
    geocentricSpeedRestore = null;
    if (restore) {
      flight.setTimeRate(restore.rate);
      flight.setPaused(restore.paused);
    } else {
      flight.setPaused(false);
    }
    $('announce').textContent = '元の再生速度に戻しました。';
  } else {
    if (!geocentricSpeedRestore) geocentricSpeedRestore = { rate: flight.timeRate, paused: flight.timePaused };
    flight.setTimeRate(speed);
    flight.setPaused(false);
    $('announce').textContent = `${speed}日/秒で再生して、軌跡を描きます。`;
  }
  updateGeocentricSpeedButton();
});
$('geocentric-trail-full').addEventListener('click', () => {
  if (!flight) return;
  flight.setGeocentricMode({ enabled: true, bodyId: geocentricState.bodyId, trailMode: 'full' });
  showOverviewPanel('geocentric');
});
$('geocentric-trail-live').addEventListener('click', () => {
  if (!flight) return;
  flight.setGeocentricMode({ enabled: true, bodyId: geocentricState.bodyId, trailMode: 'live', resetLive: true });
  showOverviewPanel('geocentric');
});
$('geocentric-live-reset').addEventListener('click', () => {
  flight?.setGeocentricMode?.({ enabled: true, bodyId: geocentricState.bodyId, trailMode: 'live', resetLive: true });
});
for (const [name, panel] of Object.entries(overviewPanels)) {
  panel.querySelector('[data-close]')?.addEventListener('click', () => {
    if (name === 'geocentric') flight?.setGeocentricMode?.({ enabled: false });
    closeOverviewPanels();
    const toggle = name === 'pulse' ? pulseToggle : name === 'travel' ? travelToggle
      : name === 'tilt' ? tiltToggle : name === 'kepler' ? keplerToggle
        : name === 'geocentric' ? geocentricToggle
          : name === 'smallBodies' ? smallBodiesToggle : ephemerisToggle;
    toggle.focus({ preventScroll: true });
  });
}
for (const button of $('pulse-panel').querySelectorAll('[data-speed]')) {
  button.addEventListener('click', () => {
    pulseSpeed = Number(button.dataset.speed);
    flight?.setLightPulseSpeed?.(pulseSpeed);
    renderPulse();
  });
}
$('pulse-restart').addEventListener('click', () => {
  if (!flight) return;
  flight.startLightPulse(pulseSpeed);
  renderPulse();
});
$('overview-tilt').addEventListener('input', event => {
  const value = Number(event.target.value);
  $('overview-tilt-value').textContent = `${value}°`;
  flight?.setOverviewTilt?.(value);
});
$('tilt-reset').addEventListener('click', () => {
  flight?.setOverviewTilt?.(0);
  $('overview-tilt').value = '0';
  $('overview-tilt-value').textContent = '0°';
});
$('kepler-body').addEventListener('change', event => {
  const bodyId = event.target.value;
  applyKeplerZoom(bodyId);
  flight?.setKeplerMode?.({ enabled: true, bodyId });
  renderKepler();
});

// 実暦パネル: 開閉・有効化・日付・今日・プリセット。
ephemerisToggle.addEventListener('click', () => {
  if (openPanel === 'ephemeris') closeOverviewPanels();
  else showOverviewPanel('ephemeris');
  $('announce').textContent = openPanel === 'ephemeris' ? '実暦の設定を開きました。' : '実暦の設定を閉じました。';
});
$('ephemeris-active-btn').addEventListener('click', () => {
  if (!flight) return;
  flight.setEphemerisMode(!ephemerisState.on, ephemerisDate.value || undefined);
  $('announce').textContent = ephemerisState.on ? '実暦の位置に切り替えました。' : '実暦を解除しました。';
});
ephemerisDate.addEventListener('change', event => {
  if (!flight) return;
  flight.setEphemerisMode(true, event.target.value);
  $('announce').textContent = `${event.target.value} の配置を表示します。`;
});
$('ephemeris-today').addEventListener('click', () => {
  if (!flight) return;
  flight.setEphemerisMode(true, new Date());
  ephemerisDate.value = formatIsoDate(flight.getEphemerisState().days);
  $('announce').textContent = '今日の配置を表示します。';
});
buildEphemerisEvents();

// 望遠鏡モード: プリセット・対象切替・真上へ戻る。
telescopeToggle.addEventListener('click', () => {
  if (!flight) return;
  if (telescopeState.active) flight.exitTelescope();
  else {
    flight.enterTelescope(telescopeTarget.value || 'venus');
    recordMission({ type: 'telescope', targetId: telescopeTarget.value || 'venus' });
  }
  $('announce').textContent = telescopeState.active
    ? '望遠鏡ビューを閉じました。' : '地球から見る望遠鏡に切り替えました。';
});
for (const preset of TELESCOPE_PRESETS) {
  $(`telescope-preset-${preset.bodyId}`)?.addEventListener('click', () => {
    if (!flight) return;
    flight.enterTelescope(preset.bodyId, { date: preset.date, speedDaysPerSec: preset.speedDaysPerSec });
    recordMission({ type: 'telescope', targetId: preset.bodyId });
    $('announce').textContent = `${preset.name}を見ています。`;
  });
}
telescopeTarget.addEventListener('change', event => {
  flight?.setTelescopeTarget?.(event.target.value);
  recordMission({ type: 'telescope', targetId: event.target.value });
});
$('telescope-back').addEventListener('click', () => {
  flight?.exitTelescope?.();
});

// ワンタップで推奨速度の再生へ。すでに推奨速度で再生中なら元の速度へ戻す。let keplerSpeedRestore = null;
$('kepler-speed-btn').addEventListener('click', () => {
  if (!flight) return;
  const bodyId = $('kepler-body').value;
  const speed = KEPLER_VIEW_SPEEDS[bodyId] ?? 15;
  const playing = flight.timeRate === speed && !flight.timePaused;
  if (playing) {
    const restore = keplerSpeedRestore;
    keplerSpeedRestore = null;
    if (restore) {
      flight.setTimeRate(restore.rate);
      flight.setPaused(restore.paused);
    } else {
      flight.setPaused(false);
    }
    $('announce').textContent = '元の再生速度に戻しました。';
  } else {
    if (!keplerSpeedRestore) keplerSpeedRestore = { rate: flight.timeRate, paused: flight.timePaused };
    flight.setTimeRate(speed);
    flight.setPaused(false);
    $('announce').textContent = `${speed}日/秒で再生して、扇形の伸縮を見ます。`;
  }
  updateKeplerSpeedButton();
});
// 再生速度・一時停止が変わったら、ボタンの表示も追従させる。
$('time-rate').addEventListener('change', updateKeplerSpeedButton);
$('time-rate').addEventListener('change', updateGeocentricSpeedButton);
$('pause').addEventListener('click', updateKeplerSpeedButton);
$('pause').addEventListener('click', updateGeocentricSpeedButton);
for (const select of [$('travel-from'), $('travel-to')]) {
  select.addEventListener('change', renderTravel);
}

// 比較相手セレクタ（太陽・惑星9＋衛星21）。
function fillCompareGroup(label, bodies) {
  const group = document.createElement('optgroup');
  group.label = label;
  group.append(...bodies.map(body => {
    const option = document.createElement('option');
    option.value = body.id;
    option.textContent = body.name;
    return option;
  }));
  compareSelect.append(group);
}
fillCompareGroup('太陽・惑星', BODIES);
fillCompareGroup('衛星', MOONS);
compareSelect.value = 'earth';
// 望遠鏡の対象は7惑星のみ。
telescopeTarget.replaceChildren(...TELESCOPE_TARGETS.map(id => {
  const option = document.createElement('option');
  option.value = id;
  option.textContent = planetById.get(id)?.name ?? id;
  return option;
}));
landmarkToggle.addEventListener('click', () => {
  if (!flight) return;
  const next = !flight.landmarks?.on;
  flight.toggleLandmarks?.();
  $('announce').textContent = next ? '名所ピンを表示します。' : '名所ピンを閉じました。';
});
$('landmark-close').addEventListener('click', () => {
  closeLandmarkCard();
  landmarkToggle.focus({ preventScroll: true });
});
compareSelect.addEventListener('change', () => {
  if (!flight?.setComparisonTarget?.(compareSelect.value)) return;
  $('announce').textContent = `${compareSelect.selectedOptions[0]?.textContent ?? '比較相手'}と大きさを比べます。`;
  refreshCompareOptions();
  recordMission({ type: 'compare', primaryId: flight.observation()?.id, secondaryId: compareSelect.value });
});

// ---- 探査ミッション帳・撮影・小天体の操作 ----
$('mission-open').addEventListener('click', () => {
  renderMission();
  show(missionDialog);
});
snapshotBtn.addEventListener('click', takeSnapshot);
smallBodiesToggle.addEventListener('click', () => {
  const on = smallBodiesToggle.getAttribute('aria-pressed') === 'true';
  if (on) {
    applySmallBodies(false);
    closeOverviewPanels();
    $('announce').textContent = '小天体レイヤーを隠しました。';
  } else {
    applySmallBodies(true);
    showOverviewPanel('smallBodies');
    $('announce').textContent = '準惑星・小惑星帯・ハレー彗星を表示します。';
  }
});
sbBeltToggle.addEventListener('click', () => {
  applySmallBodies(true, { belt: sbBeltToggle.getAttribute('aria-pressed') !== 'true' });
});
sbOrbitsToggle.addEventListener('click', () => {
  applySmallBodies(true, { orbits: sbOrbitsToggle.getAttribute('aria-pressed') !== 'true' });
});
sbOuterToggle.addEventListener('click', () => {
  applySmallBodies(true, { outerZoom: sbOuterToggle.getAttribute('aria-pressed') !== 'true' });
});
$('sb-off').addEventListener('click', () => {
  applySmallBodies(false);
  closeOverviewPanels();
  $('announce').textContent = '小天体レイヤーを隠しました。';
});
for (const [id, bodyId] of [['sb-go-ceres', 'ceres'], ['sb-go-pluto', 'pluto'], ['sb-go-halley', 'halley']]) {
  $(id).addEventListener('click', () => {
    if (!flight) return;
    applySmallBodies(true);
    flight.travelTo(bodyId);
    closeOverviewPanels();
  });
}
$('sb-halley-perihelion').addEventListener('click', () => {
  if (!flight) return;
  const state = flight.jumpHalleyPerihelion?.();
  syncSmallBodies(state);
  $('announce').textContent = 'ハレー彗星の近日点へ移動します。';
});
renderMission();
syncSmallBodies();

$('help-open').addEventListener('click', () => show(help));
interiorToggle.addEventListener('click', () => {
  if (!flight) return;
  const next = !flight.interior.on;
  if (next) setStand(false);
  flight?.setInterior?.(next);
  if (next) recordMission({ type: 'interior', on: true, bodyId: flight.observation()?.id });
  $('announce').textContent = next ? '天体の内部を表示します。' : '内部の表示を閉じました。';
});
guideToggle.addEventListener('click', () => {
  if (!flight) return;
  const next = !flight.guides?.on;
  flight?.toggleGuides?.();
  $('announce').textContent = next ? '物理ガイドを表示します。' : '物理ガイドを閉じました。';
});
standToggle.addEventListener('click', () => {
  if (!flight || observingSmallBody()) return;
  const next = !standOpen;
  if (next) flight?.setInterior?.(false);
  setStand(next);
  $('announce').textContent = next ? '体感パネルを表示します。' : '体感パネルを閉じました。';
});
$('stand-close').addEventListener('click', () => {
  setStand(false);
  standToggle.focus({ preventScroll: true });
});
$('stand-weight').addEventListener('input', event => {
  standWeight = Number(event.target.value);
  $('stand-weight-value').textContent = `${standWeight} kg`;
  if (standOpen) renderStand();
});
$('stand-age').addEventListener('input', event => {
  standAge = Number(event.target.value);
  $('stand-age-value').textContent = `${standAge} 歳`;
  if (standOpen) renderStand();
});
const termDialog = $('term-dialog'), termTitle = $('term-title'), termText = $('term-text'), termSource = $('term-source');
let termOpener = null;
document.addEventListener('click', event => {
  if (!(event.target instanceof Element)) return;
  const trigger = event.target.closest('[data-term]');
  if (!trigger || termDialog.open) return;
  const entry = GLOSSARY[trigger.dataset.term];
  if (!entry) return;
  termOpener = trigger;
  termTitle.textContent = entry.term;
  termText.textContent = entry.text;
  if (entry.href) {
    termSource.href = entry.href;
    termSource.hidden = false;
  } else {
    termSource.removeAttribute('href');
    termSource.hidden = true;
  }
  termDialog.showModal();
});
termDialog.addEventListener('close', () => {
  const opener = termOpener;
  termOpener = null;
  if (opener?.isConnected) opener.focus();
});
termDialog.addEventListener('click', event => {
  if (event.target !== termDialog) return;
  const rect = termDialog.getBoundingClientRect();
  const outside = event.clientX < rect.left || event.clientX > rect.right
    || event.clientY < rect.top || event.clientY > rect.bottom;
  if (outside) termDialog.close();
});
coverage.addEventListener('toggle', () => {
  if (coverage.open && coverage.dataset.moon && !coverageImage.hasAttribute('src')) {
    coverageImage.src = new URL(`./textures/moons/${coverage.dataset.moon}-coverage.png`, import.meta.url).href;
  }
});
skyMarkersToggle.addEventListener('click', () => {
  if (!flight?.toggleSkyMarkers) return;
  const on = flight.toggleSkyMarkers();
  skyMarkersToggle.setAttribute('aria-pressed', String(on));
  if (!on) renderSkyMarkers([]);
  $('announce').textContent = on ? '夜空に他の天体の方角を表示します。' : '夜空の星を消しました。';
});
$('tour-next').addEventListener('click', () => {
  syncGrandTour(flight?.nextGrandTourStop?.() ?? { active: false });
});
$('tour-stop').addEventListener('click', () => {
  syncGrandTour(flight?.stopGrandTour?.() ?? { active: false });
});
$('overview-back').addEventListener('click', () => flight?.overview());
$('change-target').addEventListener('click', () => { learn.close(); flight?.overview(); });
$('inspect').addEventListener('click', () => {
  const target = flight?.observation();
  if (target) openMemo(target, true);
});
$('edge-on').addEventListener('click', () => {
  learn.close();
  flight?.travelTo('saturn', !flight.ringEdgeOn());
});

function fallback() {
  flight = undefined;
  showMoonControls();
  $('mission').dataset.mode = 'fallback';
  $('load-status').hidden = false;
  $('load-status').textContent = '3Dを開始できません。カードから観察メモを開けます。';
  $('quality-status').textContent = '軌道図・観察メモ';
  $('flight-status').textContent = '太陽系・真上';
  $('radar').hidden = true;
  $('edge-on').hidden = true;
  $('overview-back').hidden = true;
  $('compare-earth').hidden = true;
  $('compare-note').hidden = true;
  interiorToggle.hidden = true;
  interiorPanel.hidden = true;
  interiorBodyId = '';
  delete $('mission').dataset.interior;
  // 体感・ガイドも初期化する。
  setStand(false);
  delete $('mission').dataset.stand;
  guideToggle.hidden = true;
  standToggle.hidden = true;
  renderGuideLabels([]);
  guideLabelHost.replaceChildren();
  guideLabelPool.length = 0;
  // 真上ビュー専用の演出・パネルも閉じる（3D が無いと操作できない）。
  closeOverviewPanels();
  overviewTools.hidden = true;
  smallBodiesToggle.hidden = true;
  snapshotBtn.hidden = true;
  geocentricToggle.hidden = true;
  geocentricState.enabled = false;
  for (const toggle of [pulseToggle, travelToggle, tiltToggle, keplerToggle, ephemerisToggle, telescopeToggle, geocentricToggle]) {
    toggle.setAttribute('aria-pressed', 'false');
    toggle.hidden = true;
  }
  telescopeHud.hidden = true;
  // 名所ピン・名所カード・比較セレクタも隠す。
  landmarkToggle.hidden = true;
  landmarkToggle.setAttribute('aria-pressed', 'false');
  renderLandmarkPins([]);
  closeLandmarkCard();
  // 星間フライト系の UI も 3D が無いと使えないため片付ける。
  skyMarkersToggle.hidden = true;
  skyMarkersToggle.setAttribute('aria-pressed', 'false');
  renderSkyMarkers([]);
  flightHud.hidden = true;
  syncGrandTour({ active: false });
  compareBar.hidden = true;
  chart.useFallback();
  for (const id of ['pause', 'time-rate']) $(id).disabled = true;
  for (const card of destinations.values()) card.disabled = false;
  refreshExploreDrawer();
}

// ---- 大型刷新 HUD（観測ツールポップオーバー・星を選ぶ統合ドロワー・HUD非表示・ドック・テレメトリ） ----
const toolsOpenBtn = $('tools-open'), toolsPopover = $('tools-popover'), toolsDot = $('tools-dot');
const exploreOpenBtn = $('explore-open'), destinationsDrawer = $('destinations');
const hudHideBtn = $('hud-hide'), hudRestoreBtn = $('hud-restore');
const dockOverviewBtn = $('dock-overview');
const zoomInBtn = $('zoom-in'), zoomOutBtn = $('zoom-out');
let toolsPopoverOpen = false;
let exploreDrawerOpen = false;
let hudHidden = false;

function setToolsPopover(next) {
  toolsPopoverOpen = Boolean(next);
  if (toolsPopover) toolsPopover.hidden = !toolsPopoverOpen;
  if (toolsOpenBtn) toolsOpenBtn.setAttribute('aria-expanded', String(toolsPopoverOpen));
  if (toolsPopoverOpen) setExploreDrawer(false);
}

function setExploreDrawer(next) {
  exploreDrawerOpen = Boolean(next);
  if (exploreDrawerOpen) {
    refreshExploreDrawer();
    setToolsPopover(false);
  }
  if (destinationsDrawer) destinationsDrawer.dataset.open = String(exploreDrawerOpen);
  if (exploreOpenBtn) exploreOpenBtn.setAttribute('aria-expanded', String(exploreDrawerOpen));
}

function setHudHidden(next) {
  hudHidden = Boolean(next);
  const root = $('mission');
  if (hudHidden) {
    root.dataset.hud = 'hidden';
    setToolsPopover(false);
    setExploreDrawer(false);
    if (learn.open) learn.close();
  } else {
    delete root.dataset.hud;
  }
  if (hudRestoreBtn) hudRestoreBtn.hidden = !hudHidden;
}

function updateToolsDot() {
  if (!toolsDot || !toolsPopover) return;
  const active = Boolean(toolsPopover.querySelector('[aria-pressed="true"]:not(#inner-zoom)'));
  toolsDot.hidden = !active;
}

function formatKmShort(km) {
  if (!Number.isFinite(km) || km <= 0) return '—';
  if (km >= 1.496e8 * 0.5) return `${(km / 149597870.7).toFixed(2)} AU`;
  if (km >= 1e8) return `${(km / 1e8).toFixed(2)}億 km`;
  if (km >= 1e4) return `${(km / 1e4).toFixed(km >= 1e6 ? 0 : 1)}万 km`;
  return `${Math.round(km).toLocaleString('ja-JP')} km`;
}

function formatLightShort(sec) {
  if (!Number.isFinite(sec) || sec <= 0.05) return '0.0 秒';
  if (sec < 59.95) return `${sec.toFixed(1)} 秒`;
  const totalSec = Math.round(sec);
  const min = Math.floor(totalSec / 60);
  const rem = totalSec % 60;
  if (min < 60) return rem ? `${min}分${String(rem).padStart(2, '0')}秒` : `${min}分`;
  const hr = Math.floor(min / 60);
  const remM = min % 60;
  return `${hr}時間${String(remM).padStart(2, '0')}分`;
}

function renderTelemetry(t) {
  if (!t) return;
  const sunEl = $('telem-sun'), lightEl = $('telem-light'), camEl = $('telem-cam'), dateEl = $('telem-date');
  if (sunEl) sunEl.textContent = t.bodyId === 'sun' ? '0.00 AU' : `${t.sunDistanceAU.toFixed(2)} AU`;
  if (lightEl) lightEl.textContent = t.bodyId === 'sun' ? '—' : formatLightShort(t.lightSeconds);
  if (camEl) camEl.textContent = formatKmShort(t.cameraDistanceKm);
  if (dateEl) dateEl.textContent = t.dateText;
  const root = $('mission');
  if (root && t.scaleTier) root.dataset.scale = t.scaleTier;
  if (t.mode === 'overview') {
    const heroTitle = $('hero-title');
    const heroEyebrow = $('hero-eyebrow');
    if (t.geocentricOn) {
      if (heroEyebrow) heroEyebrow.textContent = '地球中心（天動説視点）';
      if (heroTitle) heroTitle.textContent = '地球から見た太陽系';
    } else if (t.scaleTier === 'inner') {
      if (heroEyebrow) heroEyebrow.textContent = '内惑星スケール · 水星〜火星';
      if (heroTitle) heroTitle.textContent = '内惑星';
    } else {
      if (heroEyebrow) heroEyebrow.textContent = '太陽系スケール · 太陽と8惑星';
      if (heroTitle) heroTitle.textContent = '太陽系全体';
    }
  }
  if (dockOverviewBtn) dockOverviewBtn.hidden = t.mode === 'telescope';
  updateToolsDot();
}

function handleStageTap() {
  if (toolsPopoverOpen) { setToolsPopover(false); return; }
  if (exploreDrawerOpen) { setExploreDrawer(false); return; }
  if (learn.open) { learn.close(); return; }
  if ($('mission').dataset.mode === 'follow' || $('mission').dataset.mode === 'overview') {
    setHudHidden(!hudHidden);
  }
}

toolsOpenBtn?.addEventListener('click', () => setToolsPopover(!toolsPopoverOpen));
exploreOpenBtn?.addEventListener('click', () => setExploreDrawer(!exploreDrawerOpen));
$('destinations-close')?.addEventListener('click', () => setExploreDrawer(false));
$('drawer-next-btn')?.addEventListener('click', () => {
  const id = $('drawer-next-btn')?.dataset.body;
  if (!id) return;
  setExploreDrawer(false);
  flight?.travelTo(id);
});
$('drawer-tour-btn')?.addEventListener('click', () => {
  setExploreDrawer(false);
  if (!flight) return;
  const state = grandTourActive ? flight.stopGrandTour?.() : flight.startGrandTour?.();
  syncGrandTour(state ?? { active: false });
});
hudHideBtn?.addEventListener('click', () => setHudHidden(true));
hudRestoreBtn?.addEventListener('click', () => setHudHidden(false));
dockOverviewBtn?.addEventListener('click', () => { setToolsPopover(false); setExploreDrawer(false); flight?.overview(); });
zoomInBtn?.addEventListener('click', () => flight?.zoomBy?.(-0.22));
zoomOutBtn?.addEventListener('click', () => flight?.zoomBy?.(0.22));

// 別パネルや遷移を伴うボタンを押したら、視界を譲るためポップオーバーを自動で閉じる。
for (const id of ['pulse-toggle', 'travel-toggle', 'tilt-toggle', 'kepler-toggle', 'ephemeris-toggle', 'telescope-toggle', 'geocentric-toggle', 'small-bodies-toggle', 'stand-toggle', 'interior-toggle', 'overview-back']) {
  $(id)?.addEventListener('click', () => setToolsPopover(false));
}

document.addEventListener('click', event => {
  if (!(event.target instanceof Element)) return;
  if (toolsPopoverOpen && !event.target.closest('.tools-anchor')) setToolsPopover(false);
  if (exploreDrawerOpen && !event.target.closest('#destinations, #explore-open')) setExploreDrawer(false);
});
window.addEventListener('keydown', event => {
  if (event.target instanceof Element && event.target.closest('input, textarea, select, [contenteditable]')) return;
  if (event.key === 'Escape') {
    if (termDialog.open) return;
    if (toolsPopoverOpen) { setToolsPopover(false); return; }
    if (exploreDrawerOpen) { setExploreDrawer(false); return; }
    if (learn.open) { learn.close(); return; }
  }
  if ((event.key === 'h' || event.key === 'H') && !event.ctrlKey && !event.metaKey && !event.altKey) {
    if (!document.querySelector('dialog[open]:not(#learn-dialog)')) {
      event.preventDefault();
      setHudHidden(!hudHidden);
    }
  }
});

try {
  const { createViewer } = await import('./viewer.mjs?v=20261206-interplanetary');
  flight = createViewer($, chart, fallback, handleObservation, syncInterior, syncGuides, renderGuideLabels, syncOverview, syncCompare, syncLandmarks, renderLandmarkPins, syncEphemeris, syncTelescope, syncGeocentric, syncSmallBodies, event => recordMission(event), syncFlightTelemetry, renderSkyMarkers, syncGrandTour, renderTelemetry, handleStageTap);
  $('load-status').hidden = true;
  syncInterior(flight?.interior);
  syncGuides(flight?.guides);
  syncOverview(flight?.overviewState);
  syncGeocentric(flight?.getGeocentricState?.());
  syncCompare(flight?.comparisonState);
  syncLandmarks(flight?.landmarks);
  syncEphemeris(flight?.getEphemerisState?.());
  syncTelescope(flight?.telescopeState);
  syncSmallBodies(flight?.getSmallBodiesState?.());
  syncGrandTour(flight?.grandTour ?? { active: false });
  renderSkyMarkers([]);
  for (const card of destinations.values()) card.disabled = false;
  refreshExploreDrawer();
  // 3D 初期化が完了してもモードが boot のままなら、取り残さず 2D フォールバックへ退避する。
  if ($('mission').dataset.mode === 'boot') fallback();
} catch (error) {
  console.warn('Solar Explorer: 3D unavailable', error);
  fallback();
}
