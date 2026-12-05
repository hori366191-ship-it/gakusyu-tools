import { BODIES, readingsFor } from './bodies.mjs?v=20261205-phase1';
import { createOrbitChart } from './orbit-chart.mjs?v=20261205-phase1';
import { detailsFor } from './observations.mjs?v=20261205-phase1';
import { moonReadings, moonsOf } from './moons.mjs?v=20261205-phase1';
import { moonMemos } from './moon-observations.mjs?v=20261205-phase1';
import { moonMapNote } from './moon-maps.mjs?v=20261205-phase1';
import { GLOSSARY } from './glossary.mjs?v=20261205-phase1';
import { interiorFor, hasInterior } from './interior-data.mjs?v=20261205-phase1';
import {
  clampStandInput, computeStandMetrics, formatBrightnessRatio, formatJumpMeters,
  formatPlanetAge, formatSunRatio, formatWeightKg,
} from './experience.mjs?v=20261205-phase1';

const $ = id => document.getElementById(id);
const learn = $('learn-dialog'), help = $('help-dialog');
const moonDialog = $('moon-dialog'), moonList = $('moon-list');
const moonOpen = $('moon-open'), parentBack = $('parent-back');
const coverage = $('learn-coverage'), coverageImage = $('learn-coverage-map');
const planetById = new Map(BODIES.map(body => [body.id, body]));
const visited = new Set();
const destinations = new Map();
let flight;

const visualSources = {
  mercury: '観測地図：MESSENGERのモノクロ観測。表示色は調整しています。',
  venus: '「あかつき」が紫外線で捉えた雲頂{{cloudTop}}を着色しました。その観測画像を参照に、観測できなかった部分だけを画像生成AIで補っています。補完部分は実際の観測ではありません。',
  earth: '観測地図：NASAの2004年7月の合成画像。雲と大気はシミュレーションです。',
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

// ガイドの状態をボタンへ反映する（viewer から通知される）。
function syncGuides(state) {
  const supported = Boolean(state?.supported ?? flight?.guides?.supported);
  const on = supported && Boolean(state?.on);
  guideToggle.hidden = !supported;
  guideToggle.setAttribute('aria-pressed', String(on));
  guideToggle.textContent = on ? 'ガイドを閉じる' : '物理ガイド';
  standToggle.hidden = !supported;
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

function show(dialog) {
  if (dialog.open) return;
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

function openMemo(body, inRange) {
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
  if (moonDialog.open) moonDialog.close();
  const moons = moonsOf(body?.id);
  const parent = planetById.get(body?.parentId);
  moonOpen.hidden = moons.length === 0;
  parentBack.hidden = !parent;
  if (moons.length) {
    moonOpen.textContent = moons.length === 1 ? `${moons[0].name}を見る` : `衛星（${moons.length}）`;
    if (moons.length > 1) moonOpen.setAttribute('aria-haspopup', 'dialog');
    else moonOpen.removeAttribute('aria-haspopup');
  }
  if (parent) parentBack.textContent = `${parent.name}に戻る`;
  // 天体が切り替わったら内部観察・ガイドの表示も更新する。
  syncInterior(flight?.interior);
  syncGuides(flight?.guides);
  const mode = $('mission').dataset.mode;
  if (body) { if (standOpen) renderStand(); }
  else if (mode !== 'travel' && mode !== 'return') setStand(false);
}

for (const body of BODIES) {
  const button = document.createElement('button');
  button.type = 'button';
  button.disabled = true;
  button.dataset.body = body.id;
  const dot = document.createElement('span'), title = document.createElement('strong'), en = document.createElement('small');
  dot.className = 'planet-dot';
  dot.style.setProperty('--planet', body.color);
  dot.setAttribute('aria-hidden', 'true');
  title.textContent = body.name;
  en.textContent = body.en;
  en.setAttribute('aria-hidden', 'true');
  button.append(dot, title, en);
  button.addEventListener('click', () => {
    if (flight) flight.travelTo(body.id);
    else openMemo(body, true);
  });
  destinations.set(body.id, button);
  $('destination-list').append(button);
}

$('help-open').addEventListener('click', () => show(help));
interiorToggle.addEventListener('click', () => {
  if (!flight) return;
  const next = !flight.interior.on;
  if (next) setStand(false);
  flight?.setInterior?.(next);
  $('announce').textContent = next ? '天体の内部を表示します。' : '内部の表示を閉じました。';
});
guideToggle.addEventListener('click', () => {
  if (!flight) return;
  const next = !flight.guides?.on;
  flight?.toggleGuides?.();
  $('announce').textContent = next ? '物理ガイドを表示します。' : '物理ガイドを閉じました。';
});
standToggle.addEventListener('click', () => {
  if (!flight) return;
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
$('overview-back').addEventListener('click', () => flight?.overview());
moonOpen.addEventListener('click', () => {
  const planet = flight?.observation();
  const moons = moonsOf(planet?.id);
  if (moons.length === 1) { flight.travelTo(moons[0].id); return; }
  if (!moons.length) return;
  $('moon-title').textContent = `${planet.name}の衛星`;
  moonList.replaceChildren(...moons.map(moon => {
    const choice = document.createElement('button');
    choice.type = 'button';
    choice.className = 'chip';
    choice.textContent = moon.name;
    choice.dataset.moon = moon.id;
    choice.addEventListener('click', () => {
      moonDialog.close();
      flight?.travelTo(moon.id);
    });
    return choice;
  }));
  show(moonDialog);
});
parentBack.addEventListener('click', () => {
  const parent = flight?.observation()?.parentId;
  if (parent) flight.travelTo(parent);
});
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
  chart.useFallback();
  for (const id of ['pause', 'time-rate']) $(id).disabled = true;
  for (const card of destinations.values()) card.disabled = false;
}

try {
  const { createViewer } = await import('./viewer.mjs?v=20261205-phase1');
  flight = createViewer($, chart, fallback, showMoonControls, syncInterior, syncGuides, renderGuideLabels);
  $('load-status').hidden = true;
  for (const card of destinations.values()) card.disabled = false;
} catch (error) {
  console.warn('Solar Explorer: 3D unavailable', error);
  fallback();
}
