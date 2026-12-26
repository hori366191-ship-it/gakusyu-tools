'use strict';

const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');

const ROOT = path.join(__dirname, '..', '..');
const APP = path.join(ROOT, 'site', 'app13');
const read = rel => fs.readFileSync(path.join(APP, rel), 'utf8');

test('大型刷新で追加した実測テクスチャと星表データが存在する', () => {
  const required = [
    'stars-data.mjs',
    'textures/milky-way-2048.webp',
    'textures/milky-way-4096.webp',
    'textures/earth-day-1024.webp',
    'textures/earth-day-2048.webp',
    'textures/earth-day-4096.webp',
    'textures/earth-night-2048.webp',
    'textures/earth-clouds-2048.webp',
    'textures/earth-specular-2048.webp',
    'textures/earth-normal-2048.webp',
    'textures/mars-normal-2048.webp',
    'textures/mercury-normal-1024.webp',
    'textures/mercury-normal-2048.webp',
    'textures/moons/moon-normal-1024.webp',
    'textures/moons/moon-normal.webp',
    'textures/sun-2048.webp',
    'textures/sun-4096.webp',
    'textures/small-bodies/pluto.webp',
    'textures/small-bodies/pluto-normal.webp',
    'textures/small-bodies/ceres.webp',
    'textures/small-bodies/ceres-normal.webp',
    'textures/small-bodies/halley.webp',
    'textures/small-bodies/halley-normal.webp',
  ];
  for (const rel of required) {
    const full = path.join(APP, rel);
    assert.ok(fs.existsSync(full), `${rel} が見つかりません`);
    assert.ok(fs.statSync(full).size > 1024, `${rel} が空または破損しています`);
  }
});

test('フラグメントシェーダー内で頂点専用の normalMatrix を参照していない', () => {
  for (const file of ['world.mjs', 'moon-models.mjs', 'small-bodies.mjs']) {
    const src = read(file);
    const fragMatches = [...src.matchAll(/const\s+\w*[Ff]ragment\s*=\s*\/\* glsl \*\/`([\s\S]*?)`;/g)];
    assert.ok(fragMatches.length > 0, `${file} にフラグメントシェーダーが見つかりません`);
    for (const m of fragMatches) {
      assert.equal(m[1].includes('normalMatrix'), false, `${file} のフラグメントシェーダーに normalMatrix が混入しています`);
    }
  }
});

test('viewer.mjs は ACES Filmic・地球初期表示・全モード自由回転・広域対数ズームを備える', () => {
  const viewer = read('viewer.mjs');
  assert.match(viewer, /ACESFilmicToneMapping/);
  assert.match(viewer, /enterBodyImmediate\('earth'/);
  assert.match(viewer, /const stepZoom =/);
  assert.match(viewer, /const pinchDistance =/);
  assert.match(viewer, /const onWheel =/);
  assert.match(viewer, /const overviewZoomBounds =/);
  assert.match(viewer, /let overviewYaw = 0/);
  assert.match(viewer, /mode === 'overview' \|\| mode === 'telescope'/);
  assert.match(viewer, /zoomBy:\s*stepZoom/);
});

test('すりガラスUI・ポップオーバー・天体ドロワー・非モーダル観察メモ・HUD非表示が統合されている', () => {
  const html = read('index.html');
  const css = read('app.css');
  const app = read('app.mjs');
  for (const id of ['tools-open', 'tools-popover', 'explore-open', 'hud-hide', 'hud-restore', 'dock-overview', 'zoom-in', 'zoom-out', 'hud-telemetry']) {
    assert.ok(html.includes(`id="${id}"`), `#${id} が index.html にありません`);
  }
  assert.match(css, /backdrop-filter:/);
  assert.match(css, /#learn-dialog\.dossier-panel/);
  assert.match(css, /\.mission\[data-hud="hidden"\]/);
  assert.match(app, /dialog === learn[\s\S]*?dialog\.show\(\)/);
  assert.match(app, /syncInterior\(flight\?\.interior\)/);
});

test('拡大率に応じた 天体UI ⇄ 内惑星UI ⇄ 太陽系UI の自動切替機構がある', () => {
  const viewer = read('viewer.mjs');
  const app = read('app.mjs');
  assert.match(viewer, /function syncOverviewScaleTier/);
  assert.match(viewer, /function exitFollowSeamless/);
  assert.match(viewer, /function enterBodySeamless/);
  assert.match(viewer, /scaleTier:/);
  assert.match(app, /root\.dataset\.scale = t\.scaleTier/);
  assert.match(app, /内惑星/);
  assert.match(app, /太陽系全体/);
});

test('デフォルト速度・天体タップ移動・太陽系上下ドラッグ符号・全景リセットが整っている', () => {
  const html = read('index.html');
  const viewer = read('viewer.mjs');
  const app = read('app.mjs');
  assert.match(html, /value="0\.002" selected/);
  assert.match(viewer, /const pickBodyAt =/);
  assert.match(viewer, /const dTilt = -dy \* \(180 \/ Math\.max\(240, height\)\)/);
  assert.match(viewer, /if \(mode === 'overview'\) \{[\s\S]*?chart\.setInner\(false\)/);
  assert.match(app, /dockOverviewBtn\.hidden = t\.mode === 'telescope'/);
});

test('星を選ぶボタンへ天体・別の星へ・衛星が統合され旧ボタンが整理されている', () => {
  const html = read('index.html');
  const app = read('app.mjs');
  assert.match(html, /id="explore-open"[\s\S]*?<span>星を選ぶ<\/span>/);
  for (const id of ['drawer-current', 'drawer-moons-sec', 'drawer-moon-list', 'drawer-small-list', 'drawer-next-btn', 'drawer-tour-btn']) {
    assert.ok(html.includes(`id="${id}"`), `#${id} がありません`);
  }
  for (const removed of ['id="moon-open"', 'id="parent-back"', 'id="warp-open"', 'id="dock-warp"', 'id="moon-dialog"', 'id="warp-dialog"']) {
    assert.equal(html.includes(removed), false, `廃止された ${removed} が残っています`);
  }
  assert.match(app, /function refreshExploreDrawer\(\)/);
});

test('credits.html に ESO 天の川・Solar System Scope・HYG 実星表の出典がある', () => {
  const credits = fs.readFileSync(path.join(ROOT, 'site', 'credits.html'), 'utf8');
  assert.match(credits, /ESO \/ S\. Brunier/);
  assert.match(credits, /Solar System Scope Textures/);
  assert.match(credits, /HYG Database v3\.8/);
});

test('起動直後は data-mode="boot" で旧俯瞰画面を一瞬も見せない', () => {
  const html = read('index.html');
  const css = read('app.css');
  const app = read('app.mjs');
  const viewer = read('viewer.mjs');
  // 初期マークアップは起動準備モードで始まり、旧俯瞰フッター表記も残さない。
  assert.match(html, /<main id="mission" class="mission" data-mode="boot">/);
  assert.equal(html.includes('data-mode="overview"'), false);
  assert.equal(html.includes('<span id="flight-status">太陽系・真上</span>'), false);
  // boot 中は俯瞰ビュー・2D オービットチャート・ヒント等を確実に非表示にする。
  const bootBlocks = css.match(/\.mission\[data-mode="boot"\][^{]*\{[^}]*\}/g) || [];
  assert.ok(bootBlocks.length > 0, 'data-mode="boot" の非表示ルールがありません');
  const bootCss = bootBlocks.join('\n');
  assert.match(bootCss, /#overview/);
  assert.match(bootCss, /#orbit-chart/);
  assert.match(bootCss, /#look-hint/);
  assert.match(bootCss, /display:\s*none|visibility:\s*hidden/);
  // 3D 初期化完了で follow、不可時は fallback へ遷移し boot に取り残さない。
  assert.match(viewer, /function enterBodyImmediate[\s\S]*?showMode\('follow'\)/);
  assert.match(viewer, /enterBodyImmediate\('earth'/);
  assert.match(app, /\$\('mission'\)\.dataset\.mode = 'fallback'/);
  assert.match(app, /dataset\.mode === 'boot'\) fallback\(\)/);
});
