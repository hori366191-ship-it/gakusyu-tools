'use strict';

// app18（機械仕掛けの九九計算）Tier 1.5：DRS / 学習キャッシュ契約のオフライン Node 回帰テスト。
// 共通ホスト基盤 Blood3DHost.drs（site-src/_shared/blood3d-host/drs.js）を直接 require し、
// app18 の 3 ティア構成（FFI 契約 v1: T2 標準 -> T1 軽量 -> T0 30FPS防衛＋PC/Mobile 別軸）・
// gakusyu-app18-perf-v5・旧キー v4/v3/v2/v1 掃除・ビルド済み HTML との整合を検証する。

const test = require('node:test');
const assert = require('node:assert');
const fs = require('node:fs');
const path = require('node:path');

const ROOT = path.resolve(__dirname, '..', '..');
const DRS_PATH = path.join(ROOT, 'site-src', '_shared', 'blood3d-host', 'drs.js');
const WEBGL_PATH = path.join(ROOT, 'site-src', '_shared', 'blood3d-host', 'webgl-bridge.js');
const TEMPLATE_PATH = path.join(ROOT, 'site-src', 'app18', 'web', 'template.html');
const BUILT_PATH = path.join(ROOT, 'site', 'app18', 'index.html');

const drsMod = require(DRS_PATH);
const webglMod = require(WEBGL_PATH);
const TEMPLATE = fs.readFileSync(TEMPLATE_PATH, 'utf8');
const BUILT = fs.readFileSync(BUILT_PATH, 'utf8');

const PERF_STORAGE_KEY = 'gakusyu-app18-perf-v5';
const PERF_LEGACY_KEYS = ['gakusyu-app18-perf-v4', 'gakusyu-app18-perf-v3', 'gakusyu-app18-perf-v2', 'gakusyu-app18-perf-v1'];

// site-src/app18/web/template.html と同一の 3 ティア定義（2=標準 -> 1=軽量 -> 0=30FPS防衛最軽量）
const APP18_DRS_TIERS = [
  {
    tier: 2,
    scaleMin: 0.90,
    scaleMax: 1.00,
    entryScale: 1.00,
    scaleSteps: [1.00, 0.90],
    slowFloorMs: 0,
    heavyMs: 30.0,
    severeMs: 48.0,
    slowMultiplier: 1.35,
    fastMultiplier: 1.25,
    want30: false,
    allowCap30: false,
    isStrongLimit: false,
  },
  {
    tier: 1,
    scaleMin: 0.88,
    scaleMax: 1.00,
    entryScale: 1.00,
    scaleSteps: [1.00, 0.88],
    slowFloorMs: 0,
    heavyMs: 30.0,
    severeMs: 48.0,
    slowMultiplier: 1.35,
    fastMultiplier: 1.25,
    want30: false,
    allowCap30: false,
    isStrongLimit: false,
  },
  {
    tier: 0,
    scaleMin: 0.65,
    scaleMax: 1.00,
    entryScale: 1.00,
    scaleSteps: [1.00, 0.85, 0.72, 0.65],
    slowFloorMs: 37.5,
    heavyMs: 37.5,
    severeMs: 52.0,
    slowMultiplier: 1.35,
    fastMultiplier: 1.25,
    want30: false,
    allowCap30: true,
    isStrongLimit: true,
    strongScaleMax: 0.72,
  },
];

function createMemoryStorage(initial) {
  const map = new Map(Object.entries(initial || {}));
  return {
    map,
    getItem(k) { return map.has(k) ? map.get(k) : null; },
    setItem(k, v) { map.set(k, String(v)); },
    removeItem(k) { map.delete(k); },
  };
}

function createApp18Drs(opts) {
  const o = opts || {};
  let perfNow = o.perfNow !== undefined ? o.perfNow : 1000;
  let clockNow = o.clockNow !== undefined ? o.clockNow : 1_800_000_000_000;
  const storage = o.storage || createMemoryStorage(o.initialStorage);
  const ctrl = drsMod.createDrsController({
    tiers: APP18_DRS_TIERS,
    isMobile: o.isMobile !== undefined ? !!o.isMobile : true,
    desktopTierDemote: true,
    storage,
    storageKey: PERF_STORAGE_KEY,
    storageVersion: 2,
    legacyKeys: PERF_LEGACY_KEYS,
    ua: o.ua !== undefined ? o.ua : 'UA-CURRENT',
    now: () => perfNow,
    clockNow: () => clockNow,
    globalMinScale: 0.50,
    globalMaxScale: 1.00,
    cacheMinScale: 0.65,
    cacheMaxScale: 1.00,
    superSevereSkipTier: true,
    fastStreak: 25,
    fastSlowPenalty: 6,
    recoverBase: 30,
    recoverMax: 600,
    idleResetMs: 3000,
    cap30RecoverFrames: 60,
    cap30GoodElapsedMs: 37.5,
    cap30GoodWorkMs: 16.0,
    initialSkipFrames: o.initialSkipFrames !== undefined ? o.initialSkipFrames : 0,
    resizeSkipFrames: o.resizeSkipFrames !== undefined ? o.resizeSkipFrames : 0,
    wakeSkipFrames: o.wakeSkipFrames !== undefined ? o.wakeSkipFrames : 0,
    perfSaveStableFrames: 30,
  });
  return {
    ctrl,
    storage,
    setPerfNow(t) { perfNow = t; },
    setClockNow(t) { clockNow = t; },
    getPerfNow() { return perfNow; },
  };
}

test('app18 テンプレートとビルド済み HTML が共通 DRS・v5 キー・旧キー v4/v3/v2/v1 掃除・3 ティア設定で整合している', () => {
  const extractTiers = (src) => {
    const start = src.indexOf('const APP18_DRS_TIERS = [');
    const end = src.indexOf('\n  ];', start);
    assert.ok(start >= 0 && end > start, 'APP18_DRS_TIERS block found');
    return src.slice(start, end + 5);
  };
  for (const [label, html] of [['template.html', TEMPLATE], ['site/app18/index.html', BUILT]]) {
    assert.ok(html.includes("const PERF_STORAGE_KEY = 'gakusyu-app18-perf-v5';"), label + ': perf-v5 key');
    assert.ok(
      html.includes("const PERF_LEGACY_KEYS = ['gakusyu-app18-perf-v4', 'gakusyu-app18-perf-v3', 'gakusyu-app18-perf-v2', 'gakusyu-app18-perf-v1'];"),
      label + ': legacy v4/v3/v2/v1 keys'
    );
    assert.ok(html.includes('const APP18_DRS_TIERS = ['), label + ': APP18_DRS_TIERS defined');
    assert.ok(html.includes('desktopTierDemote: true,'), label + ': desktopTierDemote enabled');
    assert.ok(!extractTiers(html).includes('desktopOnly'), label + ': APP18_DRS_TIERS has no desktopOnly');
    assert.ok(html.includes('hostDrs.createDrsController({'), label + ': uses Blood3DHost.drs');
    assert.ok(html.includes('hostDrs.computeFrameCapIntervalMs('), label + ': uses shared frame cap');
    assert.ok(!html.includes('function updateAdaptiveScale('), label + ': legacy standalone updateAdaptiveScale removed');
  }
  assert.ok(!TEMPLATE.includes('desktopOnly:'), 'template.html: desktopOnly removed');
  assert.ok(BUILT.includes('/* --- blood3d-host: drs.js --- */'), 'built html bundles shared drs.js');
  // テンプレートとビルド済み HTML で APP18_DRS_TIERS ブロックが完全一致すること
  assert.strictEqual(extractTiers(BUILT), extractTiers(TEMPLATE), 'APP18_DRS_TIERS in sync between template and built');
});

test('初期ティアとフレームキャップ: PC・Mobile ともに tier=2 から開始し 28.0ms/14.0ms/0 キャップを守る', () => {
  const pc = createApp18Drs({ isMobile: false });
  pc.ctrl.initFromCache({});
  assert.strictEqual(pc.ctrl.getState().tier, 2);
  assert.strictEqual(pc.ctrl.getState().renderScale, 1.0);

  const mob = createApp18Drs({ isMobile: true });
  mob.ctrl.initFromCache({});
  assert.strictEqual(mob.ctrl.getState().tier, 2);
  assert.strictEqual(mob.ctrl.getState().renderScale, 1.0);

  assert.strictEqual(drsMod.computeFrameCapIntervalMs(16.67, true), 28.0);
  assert.strictEqual(drsMod.computeFrameCapIntervalMs(11.11, true), 28.0);
  assert.strictEqual(drsMod.computeFrameCapIntervalMs(33.3, true), 0);
  assert.strictEqual(drsMod.computeFrameCapIntervalMs(16.67, false), 0);
  assert.strictEqual(drsMod.computeFrameCapIntervalMs(11.11, false), 14.0);
});

test('Mobile 3 ティア降格ラダー: T2(1.00->0.90)->T1(1.00->0.88)->T0(1.00->0.85->0.72->0.65->perfCap30) と 30fps 安定帯非降格', () => {
  const { ctrl } = createApp18Drs({ isMobile: true });
  ctrl.initFromCache({});
  // 初期 skip フレームを明示的に 0 化済み
  assert.strictEqual(ctrl.getState().tier, 2);

  // Tier 2: 重度遅延 35ms (slowScore += 3) × 8 -> 0.90、さらに × 8 -> Tier 1 (1.00)
  for (let i = 0; i < 8; i++) ctrl.updateAdaptive(35.0, { targetFps: 60 });
  assert.strictEqual(ctrl.getState().tier, 2);
  assert.strictEqual(ctrl.getState().renderScale, 0.90);

  for (let i = 0; i < 8; i++) ctrl.updateAdaptive(35.0, { targetFps: 60 });
  assert.strictEqual(ctrl.getState().tier, 1);
  assert.strictEqual(ctrl.getState().renderScale, 1.00);

  // Tier 1: 1.00 -> 0.88 -> Tier 0 (1.00)
  for (let i = 0; i < 8; i++) ctrl.updateAdaptive(35.0, { targetFps: 60 });
  assert.strictEqual(ctrl.getState().tier, 1);
  assert.strictEqual(ctrl.getState().renderScale, 0.88);

  for (let i = 0; i < 8; i++) ctrl.updateAdaptive(35.0, { targetFps: 60 });
  assert.strictEqual(ctrl.getState().tier, 0);
  assert.strictEqual(ctrl.getState().renderScale, 1.00);

  // Tier 0 の 30fps 安定帯（33.3ms / 37.5ms）は 120 フレーム続けても降格しない
  for (let i = 0; i < 120; i++) ctrl.updateAdaptive(33.3, { targetFps: 60 });
  for (let i = 0; i < 40; i++) ctrl.updateAdaptive(37.5, { targetFps: 60 });
  assert.strictEqual(ctrl.getState().tier, 0);
  assert.strictEqual(ctrl.getState().renderScale, 1.00);
  assert.strictEqual(ctrl.getState().perfCap30, false);

  // Tier 0 の 30fps 明確割れ（45ms）: 1.00 -> 0.85 -> 0.72 -> 0.65 -> perfCap30
  for (let i = 0; i < 8; i++) ctrl.updateAdaptive(45.0, { targetFps: 60 });
  assert.strictEqual(ctrl.getState().renderScale, 0.85);
  for (let i = 0; i < 8; i++) ctrl.updateAdaptive(45.0, { targetFps: 60 });
  assert.strictEqual(ctrl.getState().renderScale, 0.72);
  for (let i = 0; i < 8; i++) ctrl.updateAdaptive(45.0, { targetFps: 60 });
  assert.strictEqual(ctrl.getState().renderScale, 0.65);
  assert.strictEqual(ctrl.getState().perfCap30, false);
  for (let i = 0; i < 8; i++) ctrl.updateAdaptive(45.0, { targetFps: 60 });
  assert.strictEqual(ctrl.getState().renderScale, 0.65);
  assert.strictEqual(ctrl.getState().perfCap30, true);
});

test('超重度スキップと PC 共通降格ラダー: Mobile は解像度刻みを飛ばして次ティアへ、PC も T2->T1->T0 へ降格する', () => {
  const mob = createApp18Drs({ isMobile: true });
  mob.ctrl.initFromCache({});
  // 60ms (> 48ms) × 6 で Tier 2(1.00) -> Tier 1(1.00) へ即スキップ
  for (let i = 0; i < 6; i++) mob.ctrl.updateAdaptive(60.0, { targetFps: 60 });
  assert.strictEqual(mob.ctrl.getState().tier, 1);
  assert.strictEqual(mob.ctrl.getState().renderScale, 1.00);
  assert.strictEqual(mob.ctrl.getState().recoverBackoff, 60);
  // さらに 60ms × 6 で Tier 0(1.00) へ即スキップ
  for (let i = 0; i < 6; i++) mob.ctrl.updateAdaptive(60.0, { targetFps: 60 });
  assert.strictEqual(mob.ctrl.getState().tier, 0);
  assert.strictEqual(mob.ctrl.getState().renderScale, 1.00);
  assert.strictEqual(mob.ctrl.getState().recoverBackoff, 120);

  // PC (desktopTierDemote: true): T2(1.00->0.90) -> T1(1.00->0.88) -> T0(1.00->0.85->0.72->0.65)
  const pc = createApp18Drs({ isMobile: false });
  pc.ctrl.initFromCache({});
  for (let i = 0; i < 8; i++) pc.ctrl.updateAdaptive(35.0, { targetFps: 60 });
  assert.strictEqual(pc.ctrl.getState().tier, 2);
  assert.strictEqual(pc.ctrl.getState().renderScale, 0.90);
  for (let i = 0; i < 8; i++) pc.ctrl.updateAdaptive(35.0, { targetFps: 60 });
  assert.strictEqual(pc.ctrl.getState().tier, 1);
  assert.strictEqual(pc.ctrl.getState().renderScale, 1.00);
  for (let i = 0; i < 8; i++) pc.ctrl.updateAdaptive(35.0, { targetFps: 60 });
  assert.strictEqual(pc.ctrl.getState().tier, 1);
  assert.strictEqual(pc.ctrl.getState().renderScale, 0.88);
  for (let i = 0; i < 8; i++) pc.ctrl.updateAdaptive(35.0, { targetFps: 60 });
  assert.strictEqual(pc.ctrl.getState().tier, 0);
  assert.strictEqual(pc.ctrl.getState().renderScale, 1.00);
  // PC は T0 で 0.65 まで下がった後 perfCap30 には入らず 0.65 を維持
  for (let step = 0; step < 4; step++) {
    for (let i = 0; i < 8; i++) pc.ctrl.updateAdaptive(45.0, { targetFps: 60 });
  }
  assert.strictEqual(pc.ctrl.getState().tier, 0);
  assert.strictEqual(pc.ctrl.getState().renderScale, 0.65);
  assert.strictEqual(pc.ctrl.getState().perfCap30, false);
});

test('昇格ラダー・指数バックオフ・perfCap30 60F 復帰・待機自動昇格（0 -> 1 -> 2）が app18 契約どおり動作する', () => {
  const env = createApp18Drs({ isMobile: true });
  const { ctrl } = env;
  ctrl.initFromCache({});
  ctrl.setQualityTier(0, false, 0.65);

  // 25F 高速フレームで 0.65 -> 0.72 へ昇格、クールダウン 30
  for (let i = 0; i < 24; i++) ctrl.updateAdaptive(10.0, { targetFps: 60 });
  assert.strictEqual(ctrl.getState().renderScale, 0.65);
  ctrl.updateAdaptive(10.0, { targetFps: 60 });
  assert.strictEqual(ctrl.getState().renderScale, 0.72);
  assert.strictEqual(ctrl.getState().recoverCooldown, 30);

  // Tier 0 (1.00) -> Tier 1 (1.00) -> Tier 2 (1.00) へ回数制限なく昇格し、上限 Tier 2 を超えない
  ctrl.setQualityTier(0, false, 1.00);
  for (let i = 0; i < 30; i++) ctrl.updateAdaptive(10.0, { targetFps: 60 });
  assert.strictEqual(ctrl.getState().tier, 1);
  for (let i = 0; i < 60; i++) ctrl.updateAdaptive(10.0, { targetFps: 60 });
  assert.strictEqual(ctrl.getState().tier, 2);
  for (let i = 0; i < 120; i++) ctrl.updateAdaptive(10.0, { targetFps: 60 });
  assert.strictEqual(ctrl.getState().tier, 2, 'never promotes above max tier 2');

  // perfCap30 の 60F 連続良フレーム復帰・静止 3 秒以上の待機自動昇格（perfCap30 解除最優先 -> 0 -> 1 -> 2）
  const envCap = createApp18Drs({ isMobile: true });
  envCap.ctrl.initFromCache({});
  envCap.ctrl.setQualityTier(0, false, 0.65);
  for (let i = 0; i < 8; i++) envCap.ctrl.updateAdaptive(45.0, { targetFps: 60 });
  assert.strictEqual(envCap.ctrl.getState().perfCap30, true);
  for (let i = 0; i < 59; i++) envCap.ctrl.updateCap30Recovery(33.3, { resting: false, drawWorkMs: 10.0 });
  assert.strictEqual(envCap.ctrl.getState().perfCap30, true);
  const recovered = envCap.ctrl.updateCap30Recovery(33.3, { resting: false, drawWorkMs: 10.0 });
  assert.strictEqual(recovered, true);
  assert.strictEqual(envCap.ctrl.getState().perfCap30, false);
  assert.strictEqual(envCap.ctrl.getState().cap30RetryCount, 1);

  for (let i = 0; i < 8; i++) envCap.ctrl.updateAdaptive(45.0, { targetFps: 60 });
  assert.strictEqual(envCap.ctrl.getState().perfCap30, true);
  assert.strictEqual(envCap.ctrl.getState().idleStepUpArmed, true);
  envCap.setPerfNow(5000);
  envCap.ctrl.trackRestingIdle(true, 5000);
  envCap.setPerfNow(7999);
  envCap.ctrl.trackRestingIdle(true, 7999);
  assert.strictEqual(envCap.ctrl.getState().perfCap30, true);
  envCap.setPerfNow(8000);
  const stepped = envCap.ctrl.trackRestingIdle(true, 8000);
  assert.strictEqual(stepped, true);
  assert.strictEqual(envCap.ctrl.getState().perfCap30, false);
  assert.strictEqual(envCap.ctrl.getState().idleStepUpArmed, false);

  // 待機自動昇格による 0(1.00) -> 1(1.00) -> 2(1.00) の段上げ
  const envIdle = createApp18Drs({ isMobile: true });
  envIdle.ctrl.initFromCache({});
  envIdle.ctrl.setQualityTier(0, false, 1.00);
  envIdle.ctrl.markUserInput(10000);
  envIdle.ctrl.trackRestingIdle(true, 10000);
  assert.strictEqual(envIdle.ctrl.trackRestingIdle(true, 13000), true);
  assert.strictEqual(envIdle.ctrl.getState().tier, 1);
  envIdle.ctrl.markUserInput(14000);
  envIdle.ctrl.trackRestingIdle(true, 14000);
  assert.strictEqual(envIdle.ctrl.trackRestingIdle(true, 17000), true);
  assert.strictEqual(envIdle.ctrl.getState().tier, 2);
});

test('学習キャッシュ gakusyu-app18-perf-v5 の復元・TTL（7日/強制限24h）・UA/範囲検証・旧キー v4/v3/v2/v1 自動掃除', () => {
  const DAY = 24 * 60 * 60 * 1000;
  const now = 1_800_000_000_000;
  const entry = (over) => JSON.stringify({
    v: 2,
    tier: 1,
    scale: 0.88,
    cap30: false,
    ua: 'UA-CURRENT',
    ts: now - DAY,
    ...(over || {}),
  });

  // 1) 有効 v5 キャッシュ復元＋旧キー v4/v3/v2/v1 が同時に掃除されること
  const env1 = createApp18Drs({
    isMobile: true,
    clockNow: now,
    initialStorage: {
      'gakusyu-app18-perf-v5': entry({ tier: 1, scale: 0.88 }),
      'gakusyu-app18-perf-v4': '{"v":2,"tier":3}',
      'gakusyu-app18-perf-v3': '{"v":2,"tier":3}',
      'gakusyu-app18-perf-v2': '{"v":2,"tier":3}',
      'gakusyu-app18-perf-v1': '{"v":1,"tier":3}',
    },
  });
  const st1 = env1.ctrl.initFromCache({});
  assert.strictEqual(st1.tier, 1);
  assert.strictEqual(st1.renderScale, 0.88);
  assert.strictEqual(env1.storage.getItem('gakusyu-app18-perf-v4'), null, 'v4 cleaned');
  assert.strictEqual(env1.storage.getItem('gakusyu-app18-perf-v3'), null, 'v3 cleaned');
  assert.strictEqual(env1.storage.getItem('gakusyu-app18-perf-v2'), null, 'v2 cleaned');
  assert.strictEqual(env1.storage.getItem('gakusyu-app18-perf-v1'), null, 'v1 cleaned');

  // 2) UA 不一致・範囲外 tier(3/-1)・強制限 24h TTL（cap30=true / tier=0 && scale<=0.72）・7日 TTL
  for (const [desc, payload, expectTier] of [
    ['UA mismatch', entry({ ua: 'UA-OLD' }), 2],
    ['out-of-range tier 3 rejected', entry({ tier: 3, scale: 0.90 }), 2],
    ['out-of-range tier -1 rejected', entry({ tier: -1, scale: 0.90 }), 2],
    ['scale below cacheMinScale (0.65)', entry({ tier: 0, scale: 0.55 }), 2],
    ['normal 7d TTL expired', entry({ tier: 1, scale: 0.88, ts: now - (7 * DAY + 1000) }), 2],
    ['strong 24h TTL expired (cap30)', entry({ tier: 0, scale: 0.85, cap30: true, ts: now - (DAY + 1000) }), 2],
    ['strong 24h TTL expired (tier0 scale<=0.72)', entry({ tier: 0, scale: 0.72, cap30: false, ts: now - (DAY + 1000) }), 2],
    ['tier0 scale=0.85 uses normal 7d TTL', entry({ tier: 0, scale: 0.85, cap30: false, ts: now - (2 * DAY) }), 0],
    ['future clock skew (>60s) rejected', entry({ tier: 1, scale: 0.88, ts: now + 120_000 }), 2],
  ]) {
    const env = createApp18Drs({
      isMobile: true,
      clockNow: now,
      initialStorage: { 'gakusyu-app18-perf-v5': payload },
    });
    const st = env.ctrl.initFromCache({});
    assert.strictEqual(st.tier, expectTier, desc);
  }

  // 3) URL 強制指定（?tier= / ?scale= / ?mobile=）時はキャッシュ読み書きが無効化される
  const envUrl = createApp18Drs({
    isMobile: true,
    clockNow: now,
    initialStorage: { 'gakusyu-app18-perf-v5': entry({ tier: 0, scale: 0.72, cap30: true }) },
  });
  const stUrl = envUrl.ctrl.initFromCache({ tier: '1' });
  assert.strictEqual(stUrl.tier, 1);
  assert.strictEqual(stUrl.tierLocked, true);
  assert.strictEqual(stUrl.storageEnabled, false);
  assert.strictEqual(envUrl.ctrl.saveCache(), false);

  // 範囲外の ?tier=3 は無視され初期ティア 2・ロック解除のままキャッシュ無効
  const envUrlInvalid = createApp18Drs({
    isMobile: true,
    clockNow: now,
    initialStorage: { 'gakusyu-app18-perf-v5': entry({ tier: 0, scale: 0.72, cap30: true }) },
  });
  const stUrlInvalid = envUrlInvalid.ctrl.initFromCache({ tier: '3' });
  assert.strictEqual(stUrlInvalid.tier, 2);
  assert.strictEqual(stUrlInvalid.tierLocked, false);
  assert.strictEqual(stUrlInvalid.storageEnabled, false);

  // 4) resetPerfProfile で v5 と旧 v4/v3/v2/v1 がすべて削除され初期ティア 2 へ戻る
  const envReset = createApp18Drs({
    isMobile: true,
    clockNow: now,
    initialStorage: {
      'gakusyu-app18-perf-v5': entry({ tier: 0, scale: 0.65, cap30: true }),
      'gakusyu-app18-perf-v4': 'old4',
      'gakusyu-app18-perf-v3': 'old3',
      'gakusyu-app18-perf-v2': 'old2',
      'gakusyu-app18-perf-v1': 'old1',
    },
  });
  envReset.ctrl.initFromCache({});
  envReset.storage.setItem('gakusyu-app18-perf-v4', 'readded4');
  const stReset = envReset.ctrl.resetPerfProfile();
  assert.strictEqual(stReset.tier, 2);
  assert.strictEqual(stReset.renderScale, 1.0);
  assert.strictEqual(stReset.perfCap30, false);
  for (const k of [PERF_STORAGE_KEY, ...PERF_LEGACY_KEYS]) {
    assert.strictEqual(envReset.storage.getItem(k), null, 'reset removes ' + k);
  }
});

test('多端末対応 DRS 配線: allowCacheOnDesktop / allowCap30OnDesktop / ?shared=1 / 4段階プロファイル / waitingMode', () => {
  // 1) テンプレートとビルド成果物の配線契約
  for (const [label, html] of [['template.html', TEMPLATE], ['site/app18/index.html', BUILT]]) {
    assert.ok(html.includes('allowCacheOnDesktop: true,'), label + ': allowCacheOnDesktop enabled');
    assert.ok(html.includes('allowCap30OnDesktop: true,'), label + ': allowCap30OnDesktop enabled');
    assert.ok(html.includes('storageEnabled: !isSharedDevice,'), label + ': shared device disables storage');
    assert.ok(html.includes('initialTier: recTier,'), label + ': initialTier wired to profile');
    assert.ok(html.includes('maxTier: hasUrlTier ? 2 : recTier,'), label + ': maxTier wired to profile');
    assert.ok(html.includes('want30: cap30Def'), label + ': cap30Default wired to tier 0 want30');
    assert.ok(html.includes('waitingMode: true'), label + ': idle waitingMode wired');
  }

  // 2) Desktop で allowCacheOnDesktop + allowCap30OnDesktop を有効化したときキャッシュ保存と 30fps 防衛が機能する
  const storage = createMemoryStorage();
  let perfNow = 1000;
  const clockNow = 1_800_000_000_000;
  const desk = drsMod.createDrsController({
    tiers: APP18_DRS_TIERS,
    isMobile: false,
    desktopTierDemote: true,
    allowCacheOnDesktop: true,
    allowCap30OnDesktop: true,
    storageEnabled: true,
    storage,
    storageKey: PERF_STORAGE_KEY,
    storageVersion: 2,
    legacyKeys: PERF_LEGACY_KEYS,
    ua: 'UA-DESK',
    now: () => perfNow,
    clockNow: () => clockNow,
    globalMinScale: 0.50,
    globalMaxScale: 1.00,
    cacheMinScale: 0.65,
    cacheMaxScale: 1.00,
    initialSkipFrames: 0,
    resizeSkipFrames: 0,
    wakeSkipFrames: 0,
    cap30RecoverFrames: 60,
    cap30GoodElapsedMs: 37.5,
    cap30GoodWorkMs: 16.0,
  });
  desk.initFromCache({});
  desk.setQualityTier(0, false, 0.65);
  for (let i = 0; i < 8; i++) desk.updateAdaptive(45.0, { targetFps: 60 });
  assert.strictEqual(desk.getState().perfCap30, true, 'desktop enters perfCap30 when allowCap30OnDesktop is true');
  assert.strictEqual(desk.saveCache(), true, 'desktop saves perf cache when allowCacheOnDesktop is true');
  assert.ok(storage.getItem(PERF_STORAGE_KEY), 'desktop cache written to storage');

  // 共有端末（storageEnabled: false / ?shared=1 相当）では読み書きともに抑止される
  const sharedStorage = createMemoryStorage({
    [PERF_STORAGE_KEY]: JSON.stringify({
      v: 2, tier: 0, scale: 0.72, cap30: true, ua: 'UA-DESK', ts: clockNow - 1000,
    }),
  });
  const sharedCtrl = drsMod.createDrsController({
    tiers: APP18_DRS_TIERS,
    isMobile: false,
    desktopTierDemote: true,
    allowCacheOnDesktop: true,
    allowCap30OnDesktop: true,
    storageEnabled: false,
    storage: sharedStorage,
    storageKey: PERF_STORAGE_KEY,
    storageVersion: 2,
    ua: 'UA-DESK',
    now: () => perfNow,
    clockNow: () => clockNow,
  });
  const stShared = sharedCtrl.initFromCache({});
  assert.strictEqual(stShared.tier, 2, 'shared device ignores cached tier');
  assert.strictEqual(stShared.storageEnabled, false, 'shared device disables storage');
  assert.strictEqual(sharedCtrl.saveCache(), false, 'shared device refuses cache write');

  // 3) ultra-low / low-desktop プロファイルと maxDesktopOutPixels の整合
  const profUltra = webglMod.detectDeviceProfile(null, { userAgent: 'Mozilla/5.0' }, null, {
    isMobile: false,
    urlQuality: 'ultra-low',
  });
  assert.strictEqual(profUltra.profile, 'ultra-low');
  assert.strictEqual(profUltra.recommendedTier, 0);
  assert.strictEqual(profUltra.cap30Default, true);
  assert.strictEqual(profUltra.preferDefaultPower, true);
  assert.strictEqual(profUltra.maxOutPixels, 650000);

  const profLowDesk = webglMod.detectDeviceProfile(null, { userAgent: 'Mozilla/5.0' }, null, {
    isMobile: false,
    urlQuality: 'low-desktop',
  });
  assert.strictEqual(profLowDesk.profile, 'low-desktop');
  assert.strictEqual(profLowDesk.recommendedTier, 1);
  assert.strictEqual(profLowDesk.maxOutPixels, 1600000);

  const profHighDesk = webglMod.detectDeviceProfile(null, { userAgent: 'Mozilla/5.0' }, null, {
    isMobile: false,
    urlQuality: 'high-desktop',
  });
  assert.strictEqual(profHighDesk.profile, 'high-desktop');
  assert.strictEqual(profHighDesk.recommendedTier, 2);
  assert.strictEqual(profHighDesk.preferDefaultPower, false);
  assert.strictEqual(profHighDesk.maxOutPixels, 2800000);

  // 4K 相当 Desktop 画面でも maxDesktopOutPixels で出力総画素が上限内に収まる
  const dims4k = webglMod.computeCanvasDimensions({
    cssW: 2560,
    cssH: 1440,
    dpr: 2.0,
    isMobile: false,
    desktopMaxDpr: profLowDesk.maxDpr,
    maxDesktopOutPixels: profLowDesk.maxOutPixels,
    renderScale: 1.0,
    outMatchesRender: true,
  });
  assert.ok(dims4k.outW * dims4k.outH <= profLowDesk.maxOutPixels, 'low-desktop pixel budget enforced');

  // waitingMode による待機昇格（idleStepUpArmed が false でも十分放置で昇格）
  const waitCtrl = drsMod.createDrsController({
    tiers: APP18_DRS_TIERS,
    isMobile: false,
    desktopTierDemote: true,
    allowCacheOnDesktop: true,
    allowCap30OnDesktop: true,
    initialTier: 1,
    maxTier: 2,
    storageEnabled: false,
    now: () => perfNow,
    initialSkipFrames: 0,
    resizeSkipFrames: 0,
  });
  waitCtrl.initFromCache({});
  assert.strictEqual(waitCtrl.getState().tier, 1);
  perfNow = 5000;
  assert.strictEqual(waitCtrl.tryIdleStepUp(5000, { waitingMode: true }), true, 'waitingMode promotes from T1 to T2');
  assert.strictEqual(waitCtrl.getState().tier, 2);
});
