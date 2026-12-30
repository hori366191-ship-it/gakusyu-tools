'use strict';

// app18（機械仕掛けの九九計算）Tier 1.5：DRS / パフォーマンスキャッシュ契約のオフライン Node 回帰テスト。
// site-src/app18/web/template.html の実コード（updateDisplayInterval / updateAdaptiveScale /
// loadPerfProfile 等）を抽出して vm 上で実行し、仕様乖離を検知する（ブラウザ・ネットワーク不要）。

const test = require('node:test');
const assert = require('node:assert');
const fs = require('node:fs');
const path = require('node:path');
const vm = require('node:vm');

const ROOT = path.resolve(__dirname, '..', '..');
const TEMPLATE_PATH = path.join(ROOT, 'site-src', 'app18', 'web', 'template.html');
const HTML = fs.readFileSync(TEMPLATE_PATH, 'utf8');

function extractFunction(html, signature) {
  const idx = html.indexOf(signature);
  assert.ok(idx >= 0, '関数が見つかる: ' + signature);
  const endMarker = '\n  }';
  const end = html.indexOf(endMarker, idx);
  assert.ok(end > idx, '関数終端が見つかる: ' + signature);
  return html.slice(idx, end + endMarker.length);
}

function extractConstExpr(html, name) {
  const re = new RegExp('const\\s+' + name + '\\s*=\\s*([^;\\n]+);');
  const m = re.exec(html);
  assert.ok(m, '定数が見つかる: ' + name);
  return m[1].trim();
}

const CONST_NAMES = [
  'PERF_STORAGE_KEY',
  'PERF_STORAGE_KEY_LEGACY',
  'PERF_TTL_MS',
  'PERF_TTL_STRONG_MS',
  'TIER_SCALE_MIN',
  'TIER_SCALE_MAX',
  'ADAPTIVE_FAST_STREAK',
  'ADAPTIVE_FAST_SLOW_PENALTY',
  'ADAPTIVE_RECOVER_BASE',
  'ADAPTIVE_RECOVER_MAX',
  'ADAPTIVE_IDLE_RESET_MS',
  'CAP30_RECOVER_FRAMES',
  'ADAPTIVE_FRAME_CAP_30FPS_MS',
  'ADAPTIVE_FRAME_CAP_60FPS_MS',
  'ADAPTIVE_HIGH_REFRESH_MAX_DISPLAY_MS',
];
const constDefs = CONST_NAMES.map((n) => 'const ' + n + ' = ' + extractConstExpr(HTML, n) + ';').join('\n');

const FN_SIGNATURES = [
  'function clampScaleToTier() {',
  'function tierEntryScale(t) {',
  'function loadPerfProfile() {',
  'function setRenderScaleValue(s) {',
  'function applyQualityTier(tier, nextScale) {',
  'function demoteMobile() {',
  'function demoteDesktop(superSevere) {',
  'function recoverPerfStep() {',
  'function resetAdaptiveBackoffState() {',
  'function tryIdleStepUp() {',
  'function trackRestingIdle() {',
  'function updateCap30Recovery(elapsedMs, drawWorkMs) {',
  'function enterLoopSleep() {',
  'function wakeLoop() {',
  'function markUserInput() {',
  'function computeFrameCapIntervalMs(displayMs, want30) {',
  'function updateDisplayInterval(rawRafMs) {',
  'function updateAdaptiveScale(ms) {',
];
const fnSources = FN_SIGNATURES.map((sig) => extractFunction(HTML, sig)).join('\n\n');

const SANDBOX_SCRIPT = `
'use strict';
${constDefs}
let displayIntervalMs = 16.67;
let expectedMs = 16.67;
let renderScale = 1.0;
let qualityTier = 0;
let tierLocked = false;
let scaleLocked = false;
let perfCap30 = false;
let severeFrames = 0;
let slowScore = 0;
let fastFrames = 0;
let recoverCooldown = 0;
let recoverBackoff = ADAPTIVE_RECOVER_BASE;
let idleStepUpArmed = false;
let adaptiveSkipFrames = 0;
let resting = false;
let isMobile = false;
let qualityDirty = false;
let sizeDirty = false;
let perfSavePending = false;
let perfStableFrames = 0;
let perfCacheEnabled = true;
let cap30RetryCount = 0;
let cap30GoodFrames = 0;
let benchActive = false;
let loopSleeping = false;
let loopSleepStartPerf = 0;
let restingSincePerf = 0;
let lastTs = 0, lastDrawTs = 0, prevRafTs = 0;
let rafId = 0;
let lastInputTs = 0;
let targetFps = 60;
let bakePending = false;
let appHandle = 1;
let wasmExports = null;
let __now = 0;
let __perfNow = 0;
let __saveCalls = 0;
const __store = new Map();
function schedulePerfSave() { __saveCalls++; }
function touchAudioActivity() {}
function loop() {}
function requestAnimationFrame(fn) { return 1; }
function cancelAnimationFrame(id) {}
const document = { hidden: false };
const performance = { now() { return __perfNow; } };
const navigator = { userAgent: 'UA-CURRENT' };
const localStorage = {
  getItem(k) { return __store.has(k) ? __store.get(k) : null; },
  setItem(k, v) { __store.set(k, String(v)); },
  removeItem(k) { __store.delete(k); },
};
const Date = { now() { return __now; } };
${fnSources}

globalThis.__drs = {
  computeFrameCapIntervalMs,
  updateDisplayInterval,
  updateAdaptiveScale,
  loadPerfProfile,
  resetAdaptiveBackoffState,
  tryIdleStepUp,
  trackRestingIdle,
  updateCap30Recovery,
  enterLoopSleep,
  wakeLoop,
  markUserInput,
  set(o) {
    if (!o) return;
    if ('displayIntervalMs' in o) displayIntervalMs = o.displayIntervalMs;
    if ('expectedMs' in o) expectedMs = o.expectedMs;
    if ('renderScale' in o) renderScale = o.renderScale;
    if ('qualityTier' in o) qualityTier = o.qualityTier;
    if ('tierLocked' in o) tierLocked = o.tierLocked;
    if ('scaleLocked' in o) scaleLocked = o.scaleLocked;
    if ('perfCap30' in o) perfCap30 = o.perfCap30;
    if ('severeFrames' in o) severeFrames = o.severeFrames;
    if ('slowScore' in o) slowScore = o.slowScore;
    if ('fastFrames' in o) fastFrames = o.fastFrames;
    if ('recoverCooldown' in o) recoverCooldown = o.recoverCooldown;
    if ('recoverBackoff' in o) recoverBackoff = o.recoverBackoff;
    if ('idleStepUpArmed' in o) idleStepUpArmed = o.idleStepUpArmed;
    if ('adaptiveSkipFrames' in o) adaptiveSkipFrames = o.adaptiveSkipFrames;
    if ('resting' in o) resting = o.resting;
    if ('isMobile' in o) isMobile = o.isMobile;
    if ('perfCacheEnabled' in o) perfCacheEnabled = o.perfCacheEnabled;
    if ('cap30RetryCount' in o) cap30RetryCount = o.cap30RetryCount;
    if ('cap30GoodFrames' in o) cap30GoodFrames = o.cap30GoodFrames;
    if ('benchActive' in o) benchActive = o.benchActive;
    if ('loopSleeping' in o) loopSleeping = o.loopSleeping;
    if ('loopSleepStartPerf' in o) loopSleepStartPerf = o.loopSleepStartPerf;
    if ('restingSincePerf' in o) restingSincePerf = o.restingSincePerf;
    if ('rafId' in o) rafId = o.rafId;
    if ('lastInputTs' in o) lastInputTs = o.lastInputTs;
    if ('targetFps' in o) targetFps = o.targetFps;
    if ('qualityDirty' in o) qualityDirty = o.qualityDirty;
    if ('sizeDirty' in o) sizeDirty = o.sizeDirty;
  },
  get() {
    return {
      displayIntervalMs, expectedMs, renderScale, qualityTier, tierLocked, scaleLocked,
      perfCap30, severeFrames, slowScore,
      fastFrames, recoverCooldown, recoverBackoff, idleStepUpArmed, adaptiveSkipFrames, resting, isMobile,
      qualityDirty, sizeDirty, perfCacheEnabled, cap30RetryCount, cap30GoodFrames,
      benchActive, loopSleeping, loopSleepStartPerf, restingSincePerf, rafId, lastInputTs, targetFps,
    };
  },
  setUA(ua) { navigator.userAgent = ua; },
  setNow(t) { __now = t; },
  setPerfNow(t) { __perfNow = t; },
  saveCalls() { return __saveCalls; },
  resetSaveCalls() { __saveCalls = 0; },
  storeSet(k, v) { __store.set(k, String(v)); },
  storeGet(k) { return __store.has(k) ? __store.get(k) : null; },
  storeHas(k) { return __store.has(k); },
  storeClear() { __store.clear(); },
  keys: { PERF_STORAGE_KEY, PERF_STORAGE_KEY_LEGACY, PERF_TTL_MS, PERF_TTL_STRONG_MS, TIER_SCALE_MIN, TIER_SCALE_MAX, ADAPTIVE_FAST_STREAK, ADAPTIVE_FAST_SLOW_PENALTY, ADAPTIVE_RECOVER_BASE, ADAPTIVE_RECOVER_MAX, ADAPTIVE_IDLE_RESET_MS, CAP30_RECOVER_FRAMES, ADAPTIVE_FRAME_CAP_30FPS_MS, ADAPTIVE_FRAME_CAP_60FPS_MS, ADAPTIVE_HIGH_REFRESH_MAX_DISPLAY_MS },
};
`;

const ctx = vm.createContext({});
vm.runInContext(SANDBOX_SCRIPT, ctx);
const drs = ctx.__drs;

function resetDrs(overrides) {
  drs.set({
    displayIntervalMs: 16.67,
    expectedMs: 16.67,
    renderScale: 1.0,
    qualityTier: 0,
    tierLocked: false,
    scaleLocked: false,
    perfCap30: false,
    severeFrames: 0,
    slowScore: 0,
    fastFrames: 0,
    recoverCooldown: 0,
    recoverBackoff: 30,
    idleStepUpArmed: false,
    adaptiveSkipFrames: 0,
    resting: false,
    isMobile: false,
    perfCacheEnabled: true,
    cap30RetryCount: 0,
    cap30GoodFrames: 0,
    benchActive: false,
    loopSleeping: false,
    loopSleepStartPerf: 0,
    restingSincePerf: 0,
    rafId: 0,
    lastInputTs: 0,
    targetFps: 60,
    qualityDirty: false,
    sizeDirty: false,
    ...(overrides || {}),
  });
}

test('DRS 定数: キャッシュキーは gakusyu-app18-perf-v3、TTL は 7 日 / 強制限 24 時間、30fps キャップは 28.0ms', () => {
  assert.strictEqual(drs.keys.PERF_STORAGE_KEY, 'gakusyu-app18-perf-v3');
  assert.strictEqual(drs.keys.PERF_TTL_MS, 7 * 24 * 60 * 60 * 1000);
  assert.strictEqual(drs.keys.PERF_TTL_STRONG_MS, 24 * 60 * 60 * 1000);
  assert.strictEqual(drs.keys.ADAPTIVE_FAST_STREAK, 25);
  assert.strictEqual(drs.keys.ADAPTIVE_FAST_SLOW_PENALTY, 6);
  assert.strictEqual(drs.keys.ADAPTIVE_RECOVER_BASE, 30);
  assert.strictEqual(drs.keys.ADAPTIVE_RECOVER_MAX, 600);
  assert.strictEqual(drs.keys.ADAPTIVE_IDLE_RESET_MS, 3000);
  assert.strictEqual(drs.keys.CAP30_RECOVER_FRAMES, 60);
  assert.strictEqual(drs.keys.ADAPTIVE_FRAME_CAP_30FPS_MS, 28.0);
  assert.strictEqual(drs.keys.ADAPTIVE_FRAME_CAP_60FPS_MS, 14.0);
  assert.strictEqual(drs.keys.ADAPTIVE_HIGH_REFRESH_MAX_DISPLAY_MS, 13.5);
});

test('computeFrameCapIntervalMs: 30fps は 28.0ms（30Hz 以下は二重間引き防止で 0）、60fps は 60Hz で 0 / 高リフレッシュで 14.0ms', () => {
  // want30=true: 60Hz/90Hz/120Hz は 28.0ms を返す
  assert.strictEqual(drs.computeFrameCapIntervalMs(16.67, true), 28.0, '60Hz want30 -> 28.0');
  assert.strictEqual(drs.computeFrameCapIntervalMs(11.11, true), 28.0, '90Hz want30 -> 28.0');
  assert.strictEqual(drs.computeFrameCapIntervalMs(8.33, true), 28.0, '120Hz want30 -> 28.0');
  // want30=true かつすでに 30Hz 帯（displayMs > 28.0）では 0（間引きなし）
  assert.strictEqual(drs.computeFrameCapIntervalMs(33.3, true), 0, '30Hz want30 -> 0 (no double-throttling)');
  assert.strictEqual(drs.computeFrameCapIntervalMs(28.1, true), 0, 'just above 28.0 want30 -> 0');
  // want30=false: 60Hz は 0、90Hz/120Hz は 14.0ms
  assert.strictEqual(drs.computeFrameCapIntervalMs(16.67, false), 0, '60Hz want60 -> 0');
  assert.strictEqual(drs.computeFrameCapIntervalMs(13.6, false), 0, 'just above 13.5 want60 -> 0');
  assert.strictEqual(drs.computeFrameCapIntervalMs(11.11, false), 14.0, '90Hz want60 -> 14.0');
  assert.strictEqual(drs.computeFrameCapIntervalMs(8.33, false), 14.0, '120Hz want60 -> 14.0');
});

test('updateDisplayInterval: EMA 平滑化で単発ジッタ耐性を保ちつつ 60/90/120Hz へ収束し、異常値を拒否する', () => {
  resetDrs();
  // 30fps コマ落ち（33.3ms）・25ms・2ms は拒否され 16.67ms のまま
  for (const bad of [33.3, 25, 2, -5, 0, 20.01, 3.99, NaN]) {
    drs.updateDisplayInterval(bad);
    const s = drs.get();
    assert.ok(Math.abs(s.displayIntervalMs - 16.67) < 1e-9, 'rejected ' + bad + ' -> ' + s.displayIntervalMs);
    assert.ok(Math.abs(s.expectedMs - 16.67) < 1e-9, 'expectedMs unchanged for ' + bad);
  }
  // 60Hz 安定状態（16.67ms）に 1 回だけ 10.0ms や 12.0ms のジッタが混入しても 13.5ms を下回らない
  resetDrs({ displayIntervalMs: 16.67, expectedMs: 16.67 });
  drs.updateDisplayInterval(10.0);
  assert.ok(drs.get().displayIntervalMs > 13.5, 'single 10ms jitter stays > 13.5ms: ' + drs.get().displayIntervalMs);
  resetDrs({ displayIntervalMs: 16.67, expectedMs: 16.67 });
  drs.updateDisplayInterval(12.0);
  assert.ok(drs.get().displayIntervalMs > 13.5, 'single 12ms jitter stays > 13.5ms: ' + drs.get().displayIntervalMs);

  // 60Hz = 16.67ms を受理（据え置き）
  resetDrs();
  drs.updateDisplayInterval(16.67);
  assert.ok(Math.abs(drs.get().displayIntervalMs - 16.67) < 0.02);

  // 90Hz = 11.11ms が連続すれば EMA で十分収束し expectedMs が約 22.22ms になる
  for (let i = 0; i < 60; i++) drs.updateDisplayInterval(11.11);
  let s = drs.get();
  assert.ok(Math.abs(s.displayIntervalMs - 11.11) < 0.05, '90Hz converged: ' + s.displayIntervalMs);
  assert.ok(Math.abs(s.expectedMs - 22.22) < 0.1, '90Hz expectedMs: ' + s.expectedMs);

  // 120Hz = 8.33ms が連続すれば EMA で十分収束する
  resetDrs();
  for (let i = 0; i < 60; i++) drs.updateDisplayInterval(8.33);
  s = drs.get();
  assert.ok(Math.abs(s.displayIntervalMs - 8.33) < 0.05, '120Hz converged: ' + s.displayIntervalMs);
  // 受理後の 33.3ms（30fps コマ落ち）は基準周期を汚染しない
  const beforeBad = s.displayIntervalMs;
  drs.updateDisplayInterval(33.3);
  drs.updateDisplayInterval(25);
  s = drs.get();
  assert.ok(Math.abs(s.displayIntervalMs - beforeBad) < 1e-9, '33.3/25ms rejected after 120Hz learning: ' + s.displayIntervalMs);

  // 下限クランプ（4.0ms 連続受理でも 6.5ms 未満へは振り切らない）
  for (let i = 0; i < 60; i++) drs.updateDisplayInterval(4.0);
  s = drs.get();
  assert.ok(Math.abs(s.displayIntervalMs - 6.5) < 1e-6, 'lower clamp at 6.5ms: ' + s.displayIntervalMs);
});

test('updateAdaptiveScale: 90Hz Tier 2 の 30fps 安定帯（<=37.5ms）では誤降格しない', () => {
  resetDrs({
    isMobile: true,
    qualityTier: 3,
    renderScale: 1.0,
    displayIntervalMs: 11.11,
    expectedMs: 22.22,
    adaptiveSkipFrames: 0,
  });
  for (let i = 0; i < 120; i++) drs.updateAdaptiveScale(33.3);
  const s = drs.get();
  assert.strictEqual(s.qualityTier, 3, 'tier stays 2 (qualityTier===3)');
  assert.strictEqual(s.renderScale, 1.0, 'renderScale stays 1.0');
  assert.strictEqual(s.slowScore, 0, 'slowScore not accumulated');
  assert.strictEqual(s.severeFrames, 0, 'severeFrames stays 0');
  // 37.5ms ちょうども安定帯
  for (let i = 0; i < 40; i++) drs.updateAdaptiveScale(37.5);
  assert.strictEqual(drs.get().renderScale, 1.0);
  assert.strictEqual(drs.get().qualityTier, 3);
});

test('updateAdaptiveScale: 遅延蓄積で Tier 2 の解像度ラダーが段階降格し、最後は perfCap30 になる', () => {
  resetDrs({
    isMobile: true,
    qualityTier: 3,
    renderScale: 1.0,
    displayIntervalMs: 11.11,
    expectedMs: 22.22,
    adaptiveSkipFrames: 0,
  });
  // 45ms（30fps 明確割れ）は slowScore += 3、24 到達で 1 段降格（1.00 -> 0.85）
  for (let i = 0; i < 8; i++) drs.updateAdaptiveScale(45);
  assert.strictEqual(drs.get().renderScale, 0.85);
  assert.strictEqual(drs.get().qualityTier, 3);
  assert.strictEqual(drs.get().perfCap30, false);
  // 階層変更直後のスパイク除外（adaptiveSkipFrames）を消化済みとして次段の評価を進める
  const clearSkip = () => drs.set({ adaptiveSkipFrames: 0 });
  // 次の 8 フレームで 0.72、さらに 8 フレームで 0.65、さらに 8 フレームで perfCap30
  clearSkip();
  for (let i = 0; i < 8; i++) drs.updateAdaptiveScale(45);
  assert.strictEqual(drs.get().renderScale, 0.72);
  clearSkip();
  for (let i = 0; i < 8; i++) drs.updateAdaptiveScale(45);
  assert.strictEqual(drs.get().renderScale, 0.65);
  clearSkip();
  for (let i = 0; i < 8; i++) drs.updateAdaptiveScale(45);
  assert.strictEqual(drs.get().perfCap30, true);
  assert.strictEqual(drs.get().renderScale, 0.65);
  // 下限以下へは下がらない
  clearSkip();
  for (let i = 0; i < 32; i++) drs.updateAdaptiveScale(45);
  assert.strictEqual(drs.get().renderScale, 0.65);
});

test('updateAdaptiveScale: 高速フレーム 25F で段階回復し、resting 中も recoverCooldown を消化する', () => {
  resetDrs({
    isMobile: true,
    qualityTier: 3,
    renderScale: 0.65,
    perfCap30: true,
    displayIntervalMs: 11.11,
    expectedMs: 22.22,
    adaptiveSkipFrames: 0,
  });
  // 24F ではまだ回復せず、25F 目の高速フレームで 1 段回復（0.65 -> 0.75）、クールダウン 30 が入る
  for (let i = 0; i < 24; i++) drs.updateAdaptiveScale(10);
  assert.strictEqual(drs.get().renderScale, 0.65, 'no recovery before 25 fast frames');
  drs.updateAdaptiveScale(10);
  let s = drs.get();
  assert.strictEqual(s.renderScale, 0.75, 'recovered once at 25F: ' + s.renderScale);
  assert.strictEqual(s.recoverCooldown, 30, 'recoverCooldown armed at base 30');
  assert.strictEqual(s.fastFrames, 0);
  // スケール変更直後のスパイク除外フレームは消化済みとして評価を継続する
  drs.set({ adaptiveSkipFrames: 0 });
  // クールダウン消化中は連続回復しない（29F では未回復）
  const afterFirst = s.renderScale;
  for (let i = 0; i < 29; i++) drs.updateAdaptiveScale(10);
  assert.strictEqual(drs.get().renderScale, afterFirst, 'no recovery during cooldown');
  // 30F 目（クールダウン 0 + fast 蓄積）で次の段へ回復
  drs.updateAdaptiveScale(10);
  assert.ok(drs.get().renderScale > afterFirst, 'second recovery after cooldown: ' + drs.get().renderScale);

  // resting 中は評価しないが、復帰クールダウンは必ず消化される
  resetDrs({
    isMobile: true,
    qualityTier: 3,
    renderScale: 0.9,
    resting: true,
    recoverCooldown: 5,
    recoverBackoff: 120,
    fastFrames: 7,
    slowScore: 5,
    severeFrames: 2,
  });
  for (let i = 0; i < 5; i++) drs.updateAdaptiveScale(16.7);
  s = drs.get();
  assert.strictEqual(s.recoverCooldown, 0, 'recoverCooldown consumed while resting');
  assert.strictEqual(s.recoverBackoff, 120, 'backoff unchanged while resting');
  assert.strictEqual(s.fastFrames, 0);
  assert.strictEqual(s.slowScore, 0);
  assert.strictEqual(s.severeFrames, 0);
  assert.strictEqual(s.renderScale, 0.9, 'no scale change while resting');
});

test('updateAdaptiveScale: fast 閾値 expectedMs*1.25（60Hz 20.0ms が fast）とブレ耐性（中間 -1 / 軽度・重度 -6 / 超重度 0）', () => {
  resetDrs({ isMobile: true, qualityTier: 1, renderScale: 1.0, expectedMs: 16.67, displayIntervalMs: 16.67 });
  // 20.0ms < 16.67*1.25=20.8375 → fast（旧 1.15 閾値 19.17ms では fast 扱いにならない）
  drs.updateAdaptiveScale(20.0);
  assert.strictEqual(drs.get().fastFrames, 1, '20.0ms is fast at 60Hz (1.25 threshold)');
  // 21.5ms は中間帯 → fastFrames を緩やかに -1
  drs.updateAdaptiveScale(21.5);
  assert.strictEqual(drs.get().fastFrames, 0, 'middle band decays fastFrames by 1 only');
  // 軽度遅延 25ms (> 1.35*16.67=22.5) → -6
  resetDrs({ isMobile: true, qualityTier: 1, renderScale: 1.0, fastFrames: 10 });
  drs.updateAdaptiveScale(25.0);
  assert.strictEqual(drs.get().fastFrames, 4, 'light delay subtracts 6');
  drs.set({ fastFrames: 3 });
  drs.updateAdaptiveScale(25.0);
  assert.strictEqual(drs.get().fastFrames, 0, 'penalty clamps at 0');
  // 重度遅延 35ms (>30) → -6
  resetDrs({ qualityTier: 1, renderScale: 1.0, fastFrames: 10 });
  drs.updateAdaptiveScale(35.0);
  assert.strictEqual(drs.get().fastFrames, 4, 'heavy delay subtracts 6');
  // 超重度遅延 60ms (>48) → 0 リセット・severeFrames++
  resetDrs({ qualityTier: 1, renderScale: 1.0, fastFrames: 10 });
  drs.updateAdaptiveScale(60.0);
  let s = drs.get();
  assert.strictEqual(s.fastFrames, 0, 'super severe resets fastFrames');
  assert.strictEqual(s.severeFrames, 1);

  // Tier 2 (qualityTier===3): 20.0ms fast / 30ms 中間 -1 / 45ms (>37.5) -6 / 60ms (>52) 0
  resetDrs({ isMobile: true, qualityTier: 3, renderScale: 1.0, expectedMs: 16.67, fastFrames: 5 });
  drs.updateAdaptiveScale(20.0);
  assert.strictEqual(drs.get().fastFrames, 6, 'Tier 2 20.0ms is fast');
  drs.updateAdaptiveScale(30.0);
  assert.strictEqual(drs.get().fastFrames, 5, 'Tier 2 30ms middle band decays by 1');
  drs.set({ fastFrames: 10 });
  drs.updateAdaptiveScale(45.0);
  assert.strictEqual(drs.get().fastFrames, 4, 'Tier 2 45ms subtracts 6');
  drs.set({ fastFrames: 10 });
  drs.updateAdaptiveScale(60.0);
  s = drs.get();
  assert.strictEqual(s.fastFrames, 0, 'Tier 2 60ms resets fastFrames');
  assert.strictEqual(s.severeFrames, 1);
});

test('updateAdaptiveScale: 25F 安定で解像度回復・品質ティア再昇格し、回数制限なしで q=3→q=2→q=1 へ連続昇格する', () => {
  resetDrs({ isMobile: true, qualityTier: 3, renderScale: 0.65, expectedMs: 16.67, displayIntervalMs: 16.67, recoverBackoff: 30 });
  for (let i = 0; i < 24; i++) drs.updateAdaptiveScale(10.0);
  assert.strictEqual(drs.get().renderScale, 0.65, 'no recovery before 25 fast frames');
  assert.strictEqual(drs.get().fastFrames, 24);
  drs.updateAdaptiveScale(10.0);
  let s = drs.get();
  assert.strictEqual(s.renderScale, 0.75, 'scale recovers +0.10 at 25F');
  assert.strictEqual(s.fastFrames, 0);
  assert.strictEqual(s.recoverCooldown, 30);
  assert.strictEqual(s.recoverBackoff, 30);

  // スケール上限到達後は品質ティア再昇格（q=3 → q=2 → q=1）を回数制限なく繰り返せる
  resetDrs({ isMobile: true, qualityTier: 3, renderScale: 1.0, expectedMs: 16.67, displayIntervalMs: 16.67, recoverBackoff: 30 });
  for (let i = 0; i < 25; i++) drs.updateAdaptiveScale(10.0);
  s = drs.get();
  assert.strictEqual(s.qualityTier, 2, 'tier recovers 3 -> 2 at 25F');
  assert.strictEqual(s.renderScale, 1.0);
  assert.strictEqual(s.recoverCooldown, 30);
  // クールダウン 30F 消化後の 25F 安定でさらに q=2 → q=1 へ（セッション回数制限なし）
  drs.set({ adaptiveSkipFrames: 0 });
  for (let i = 0; i < 30; i++) drs.updateAdaptiveScale(10.0);
  s = drs.get();
  assert.strictEqual(s.qualityTier, 1, 'tier recovers 2 -> 1 without session limit');
  assert.strictEqual(s.recoverCooldown, 30);
  // q=1 ではそれ以上ティアが上がらない
  drs.set({ adaptiveSkipFrames: 0 });
  for (let i = 0; i < 120; i++) drs.updateAdaptiveScale(10.0);
  assert.strictEqual(drs.get().qualityTier, 1, 'tier stays 1');
});

test('updateAdaptiveScale: 降格ごとに指数バックオフ 30→60→120→240→480→600（上限）し、昇格で半減・下限 30', () => {
  resetDrs({ isMobile: true, qualityTier: 1, renderScale: 1.0, expectedMs: 16.67, displayIntervalMs: 16.67, recoverBackoff: 30 });
  // 60ms 超重度×6 で超重度スキップ（q=1 → q=2）
  for (let i = 0; i < 6; i++) drs.updateAdaptiveScale(60.0);
  let s = drs.get();
  assert.strictEqual(s.qualityTier, 2);
  assert.strictEqual(s.recoverBackoff, 60);
  assert.strictEqual(s.recoverCooldown, 30);
  assert.strictEqual(s.idleStepUpArmed, true);
  assert.strictEqual(s.fastFrames, 0);
  // 再び 6F 超重度 → q=3（スパイク除外フレームは消化済みとして評価）
  drs.set({ adaptiveSkipFrames: 0 });
  for (let i = 0; i < 6; i++) drs.updateAdaptiveScale(60.0);
  s = drs.get();
  assert.strictEqual(s.qualityTier, 3);
  assert.strictEqual(s.recoverBackoff, 120);
  assert.strictEqual(s.recoverCooldown, 60);
  // Tier 2: 1.00 → 0.85 → 0.72 → 0.65 → perfCap30 の各段階でバックオフ倍増・上限 600
  drs.set({ adaptiveSkipFrames: 0 });
  for (let i = 0; i < 6; i++) drs.updateAdaptiveScale(60.0);
  s = drs.get();
  assert.strictEqual(s.renderScale, 0.85);
  assert.strictEqual(s.recoverBackoff, 240);
  assert.strictEqual(s.recoverCooldown, 120);
  drs.set({ adaptiveSkipFrames: 0 });
  for (let i = 0; i < 6; i++) drs.updateAdaptiveScale(60.0);
  assert.strictEqual(drs.get().renderScale, 0.72);
  assert.strictEqual(drs.get().recoverBackoff, 480);
  drs.set({ adaptiveSkipFrames: 0 });
  for (let i = 0; i < 6; i++) drs.updateAdaptiveScale(60.0);
  assert.strictEqual(drs.get().renderScale, 0.65);
  assert.strictEqual(drs.get().recoverBackoff, 600);
  assert.strictEqual(drs.get().recoverCooldown, 480);
  drs.set({ adaptiveSkipFrames: 0 });
  for (let i = 0; i < 6; i++) drs.updateAdaptiveScale(60.0);
  s = drs.get();
  assert.strictEqual(s.perfCap30, true);
  assert.strictEqual(s.recoverBackoff, 600, 'backoff clamps at 600');
  assert.strictEqual(s.recoverCooldown, 600);
  // perfCap30 済みのまま追加遅延しても変化が無いためバックオフは再増加しない
  drs.set({ adaptiveSkipFrames: 0 });
  for (let i = 0; i < 12; i++) drs.updateAdaptiveScale(60.0);
  assert.strictEqual(drs.get().recoverBackoff, 600, 'no-op demotion does not grow backoff');

  // 昇格成功でバックオフ半減（600 -> 300）、クールダウン 30
  resetDrs({ isMobile: true, qualityTier: 3, renderScale: 0.65, expectedMs: 16.67, displayIntervalMs: 16.67, recoverBackoff: 600, recoverCooldown: 0 });
  for (let i = 0; i < 25; i++) drs.updateAdaptiveScale(10.0);
  s = drs.get();
  assert.ok(s.renderScale > 0.65);
  assert.strictEqual(s.recoverBackoff, 300, 'backoff halves on recovery');
  assert.strictEqual(s.recoverCooldown, 30);
  // 下限 30（30 -> max(30, 15) = 30）
  resetDrs({ isMobile: true, qualityTier: 3, renderScale: 0.65, expectedMs: 16.67, displayIntervalMs: 16.67, recoverBackoff: 30, recoverCooldown: 0 });
  for (let i = 0; i < 25; i++) drs.updateAdaptiveScale(10.0);
  assert.strictEqual(drs.get().recoverBackoff, 30, 'backoff floor is 30');
});

test('tryIdleStepUp / trackRestingIdle: 静止 3 秒以上でバックオフ初期化＋優先順に 1 段試し戻し、armed は消費される', () => {
  // 1) perfCap30 解除が最優先（解除のみでスケールは動かさない）
  resetDrs({ isMobile: true, qualityTier: 3, renderScale: 0.65, perfCap30: true, idleStepUpArmed: true,
    recoverCooldown: 400, recoverBackoff: 600, slowScore: 5, severeFrames: 2, resting: true, restingSincePerf: 0 });
  drs.setPerfNow(1000);
  drs.trackRestingIdle(); // 0ms
  drs.setPerfNow(3999);
  drs.trackRestingIdle(); // 2999ms
  assert.strictEqual(drs.get().perfCap30, true, 'no reset before 3000ms');
  assert.strictEqual(drs.get().recoverCooldown, 400);
  drs.setPerfNow(4000);
  drs.resetSaveCalls();
  drs.trackRestingIdle(); // 3000ms
  let s = drs.get();
  assert.strictEqual(s.perfCap30, false, 'perfCap30 cleared by idle step-up');
  assert.strictEqual(s.cap30RetryCount, 1);
  assert.strictEqual(s.cap30GoodFrames, 0);
  assert.ok(s.adaptiveSkipFrames >= 6);
  assert.strictEqual(s.recoverCooldown, 0, 'backoff reset');
  assert.strictEqual(s.recoverBackoff, 30, 'backoff reset to 30');
  assert.strictEqual(s.slowScore, 0);
  assert.strictEqual(s.severeFrames, 0);
  assert.strictEqual(s.renderScale, 0.65, 'only one step per idle (perfCap30 cleared)');
  assert.strictEqual(s.idleStepUpArmed, false, 'armed disarmed after one step');
  assert.ok(drs.saveCalls() >= 1, 'schedulePerfSave called');
  // armed が外れた後は再度 3 秒経過しても昇格しない
  drs.setPerfNow(7000);
  drs.trackRestingIdle();
  assert.strictEqual(drs.get().renderScale, 0.65, 'no further step-up while disarmed');

  // 2) perfCap30 なし → スケール +0.10
  resetDrs({ isMobile: true, qualityTier: 3, renderScale: 0.72, perfCap30: false, idleStepUpArmed: true,
    recoverCooldown: 120, recoverBackoff: 240, resting: true, restingSincePerf: 0 });
  drs.setPerfNow(1000); drs.trackRestingIdle();
  drs.setPerfNow(4000); drs.trackRestingIdle();
  s = drs.get();
  assert.strictEqual(s.renderScale, 0.82, 'scale +0.10');
  assert.strictEqual(s.qualityTier, 3);
  assert.strictEqual(s.idleStepUpArmed, false);
  assert.strictEqual(s.recoverBackoff, 30);
  assert.strictEqual(s.recoverCooldown, 0);

  // 3) スケール上限到達済み → 品質ティア昇格（q=3→q=2, scale=1.0）
  resetDrs({ isMobile: true, qualityTier: 3, renderScale: 1.0, idleStepUpArmed: true, resting: true, restingSincePerf: 0 });
  drs.setPerfNow(1000); drs.trackRestingIdle();
  drs.setPerfNow(4000); drs.trackRestingIdle();
  s = drs.get();
  assert.strictEqual(s.qualityTier, 2, 'tier step-up 3 -> 2');
  assert.strictEqual(s.renderScale, 1.0);
  assert.strictEqual(s.idleStepUpArmed, false);

  // 4) ロック中は試し戻さず armed も消費しない
  resetDrs({ isMobile: true, qualityTier: 3, renderScale: 1.0, tierLocked: true, idleStepUpArmed: true, resting: true, restingSincePerf: 0 });
  drs.setPerfNow(1000); drs.trackRestingIdle();
  drs.setPerfNow(4000); drs.trackRestingIdle();
  s = drs.get();
  assert.strictEqual(s.qualityTier, 3, 'locked: no tier step-up');
  assert.strictEqual(s.idleStepUpArmed, true, 'armed kept when no step applied');
});

test('wakeLoop / enterLoopSleep / markUserInput: スリープ 3 秒以上でバックオフ初期化＋1 段試し戻し、入力で idleStepUpArmed を立てる', () => {
  resetDrs({ isMobile: true, qualityTier: 3, renderScale: 0.72, perfCap30: false, idleStepUpArmed: false,
    recoverCooldown: 300, recoverBackoff: 600, slowScore: 4, severeFrames: 1, resting: true, rafId: 0, loopSleeping: false });
  drs.setPerfNow(5000);
  // 入力で idleStepUpArmed が立つ
  drs.markUserInput();
  let s = drs.get();
  assert.strictEqual(s.idleStepUpArmed, true, 'markUserInput arms idleStepUpArmed');
  assert.strictEqual(s.restingSincePerf, 0);
  // スリープ開始 → 3.5 秒後に復帰
  drs.enterLoopSleep();
  s = drs.get();
  assert.strictEqual(s.loopSleeping, true);
  assert.strictEqual(s.loopSleepStartPerf, 5000);
  drs.setPerfNow(8500);
  drs.resetSaveCalls();
  drs.wakeLoop();
  s = drs.get();
  assert.strictEqual(s.loopSleeping, false);
  assert.strictEqual(s.loopSleepStartPerf, 0);
  assert.strictEqual(s.renderScale, 0.82, 'sleep 3s+ performs one step-up (scale +0.10)');
  assert.strictEqual(s.idleStepUpArmed, false, 'armed consumed');
  assert.strictEqual(s.recoverCooldown, 0, 'backoff reset on sleep');
  assert.strictEqual(s.recoverBackoff, 30);
  assert.strictEqual(s.slowScore, 0);
  assert.strictEqual(s.severeFrames, 0);
  assert.ok(drs.saveCalls() >= 1, 'schedulePerfSave called');

  // 3 秒未満のスリープではバックオフ初期化・試し戻しをしない
  drs.set({ resting: true, loopSleeping: false, rafId: 0, idleStepUpArmed: true, renderScale: 0.72,
    recoverCooldown: 300, recoverBackoff: 600 });
  drs.setPerfNow(10000);
  drs.enterLoopSleep();
  drs.setPerfNow(12000); // 2 秒
  drs.wakeLoop();
  s = drs.get();
  assert.strictEqual(s.renderScale, 0.72, 'short sleep does not step up');
  assert.strictEqual(s.recoverBackoff, 600, 'short sleep keeps backoff');
  assert.strictEqual(s.idleStepUpArmed, true, 'armed kept on short sleep');

  // スリープ復帰でも perfCap30 解除が最優先
  drs.set({ resting: true, loopSleeping: false, rafId: 0, idleStepUpArmed: true, qualityTier: 3, renderScale: 0.65,
    perfCap30: true, recoverCooldown: 500, recoverBackoff: 600, cap30RetryCount: 0, cap30GoodFrames: 3 });
  drs.setPerfNow(20000);
  drs.enterLoopSleep();
  drs.setPerfNow(23500);
  drs.wakeLoop();
  s = drs.get();
  assert.strictEqual(s.perfCap30, false, 'sleep 3s+ clears perfCap30 first');
  assert.strictEqual(s.renderScale, 0.65);
  assert.strictEqual(s.cap30RetryCount, 1);
  assert.strictEqual(s.idleStepUpArmed, false);
});

test('updateCap30Recovery: 連続 60F の良フレームで perfCap30 から復帰し、回数制限なく再復帰できる', () => {
  resetDrs({ isMobile: true, qualityTier: 3, renderScale: 0.65, perfCap30: true, expectedMs: 16.67,
    displayIntervalMs: 16.67, recoverCooldown: 100, recoverBackoff: 600, cap30RetryCount: 0, cap30GoodFrames: 0 });
  drs.resetSaveCalls();
  for (let i = 0; i < 59; i++) drs.updateCap30Recovery(33.3, 10.0);
  let s = drs.get();
  assert.strictEqual(s.perfCap30, true, 'not recovered before 60 good frames');
  assert.strictEqual(s.cap30GoodFrames, 59);
  drs.updateCap30Recovery(33.3, 10.0);
  s = drs.get();
  assert.strictEqual(s.perfCap30, false, 'recovers at 60 good frames');
  assert.strictEqual(s.cap30RetryCount, 1);
  assert.strictEqual(s.cap30GoodFrames, 0);
  assert.strictEqual(s.recoverCooldown, 30);
  assert.strictEqual(s.recoverBackoff, 300, 'backoff halved on recovery');
  assert.strictEqual(s.slowScore, 0);
  assert.strictEqual(s.severeFrames, 0);
  assert.strictEqual(s.fastFrames, 0);
  assert.ok(s.adaptiveSkipFrames >= 6);
  assert.ok(drs.saveCalls() >= 1, 'schedulePerfSave called');

  // 悪フレームで連続カウントはリセットされ、2 回目以降の復帰も回数制限なしで可能
  resetDrs({ isMobile: true, qualityTier: 3, renderScale: 0.65, perfCap30: true, cap30RetryCount: 1, cap30GoodFrames: 0, expectedMs: 16.67 });
  for (let i = 0; i < 59; i++) drs.updateCap30Recovery(37.5, 16.0);
  assert.strictEqual(drs.get().cap30GoodFrames, 59);
  drs.updateCap30Recovery(37.6, 10.0); // 遅延 → リセット
  assert.strictEqual(drs.get().cap30GoodFrames, 0);
  for (let i = 0; i < 59; i++) drs.updateCap30Recovery(37.5, 16.0);
  assert.strictEqual(drs.get().perfCap30, true, 'still capped after 59 good frames');
  drs.updateCap30Recovery(37.5, 16.0);
  s = drs.get();
  assert.strictEqual(s.perfCap30, false, 'second recovery allowed (no session limit)');
  assert.strictEqual(s.cap30RetryCount, 2);

  // スキップ中・ロック中は良フレームを数えない
  resetDrs({ isMobile: true, qualityTier: 3, perfCap30: true, adaptiveSkipFrames: 1, cap30GoodFrames: 5 });
  drs.updateCap30Recovery(16.0, 5.0);
  assert.strictEqual(drs.get().cap30GoodFrames, 0, 'skip frames reset cap30 good counter');
  resetDrs({ isMobile: true, qualityTier: 3, perfCap30: true, tierLocked: true, cap30GoodFrames: 5 });
  drs.updateCap30Recovery(16.0, 5.0);
  assert.strictEqual(drs.get().cap30GoodFrames, 0, 'locked resets cap30 good counter');
});

test('loadPerfProfile: UA 不一致・7日 TTL・強制限 24h TTL・異常時計を破棄し有効キャッシュのみ復元する', () => {
  drs.storeClear();
  drs.setUA('UA-CURRENT');
  const KEY = drs.keys.PERF_STORAGE_KEY;
  const DAY = 24 * 60 * 60 * 1000;
  const now = 1_800_000_000_000;
  drs.setNow(now);

  const save = (obj) => drs.storeSet(KEY, JSON.stringify(obj));
  const base = (over) => ({ v: 2, tier: 2, scale: 0.9, cap30: false, ua: 'UA-CURRENT', ts: now - DAY, ...(over || {}) });

  // 有効キャッシュ（通常：7 日以内）
  save(base());
  let r = drs.loadPerfProfile();
  assert.deepStrictEqual(JSON.parse(JSON.stringify(r)), { tier: 2, scale: 0.9, cap30: false });

  // UA 不一致（OS / Safari 更新）は破棄して再計測
  save(base({ ua: 'UA-OLD' }));
  assert.strictEqual(drs.loadPerfProfile(), null);
  assert.strictEqual(drs.storeHas(KEY), false, 'UA mismatch removes cache');

  // 旧データ（ua 未記録）も破棄
  const noUa = base();
  delete noUa.ua;
  save(noUa);
  assert.strictEqual(drs.loadPerfProfile(), null);
  assert.strictEqual(drs.storeHas(KEY), false);

  // v1 など旧バージョンは無視
  save(base({ v: 1 }));
  assert.strictEqual(drs.loadPerfProfile(), null);

  // 通常 TTL: 7 日を超えたら破棄、7 日以内は有効
  save(base({ ts: now - (7 * DAY + 1) }));
  assert.strictEqual(drs.loadPerfProfile(), null);
  assert.strictEqual(drs.storeHas(KEY), false, 'expired cache removed');
  save(base({ ts: now - (7 * DAY - 1000) }));
  r = drs.loadPerfProfile();
  assert.ok(r && r.tier === 2 && r.scale === 0.9);

  // 強制限 24h TTL: cap30=true は 24 時間を超えたら破棄
  save(base({ tier: 3, scale: 0.85, cap30: true, ts: now - (DAY + 1) }));
  assert.strictEqual(drs.loadPerfProfile(), null);
  assert.strictEqual(drs.storeHas(KEY), false, 'cap30 strong-ttl cache removed');
  save(base({ tier: 3, scale: 0.85, cap30: true, ts: now - (DAY - 1000) }));
  r = drs.loadPerfProfile();
  assert.ok(r && r.cap30 === true && r.tier === 3);

  // 強制限 24h TTL: tier===3 && scale<=0.72 も 24 時間で失効（24h 以内は有効）
  save(base({ tier: 3, scale: 0.72, cap30: false, ts: now - (DAY + 1) }));
  assert.strictEqual(drs.loadPerfProfile(), null);
  save(base({ tier: 3, scale: 0.65, cap30: false, ts: now - (DAY - 1000) }));
  r = drs.loadPerfProfile();
  assert.ok(r && r.scale === 0.65 && r.tier === 3);
  // Tier 2 でも scale が 0.72 超なら通常 7 日 TTL が適用される
  save(base({ tier: 3, scale: 0.85, cap30: false, ts: now - (2 * DAY) }));
  r = drs.loadPerfProfile();
  assert.ok(r && r.scale === 0.85, 'tier3 scale 0.85 uses normal 7d TTL');

  // 時刻が巻き戻った（未来 ts）異常値は破棄
  save(base({ ts: now + 5000 }));
  assert.strictEqual(drs.loadPerfProfile(), null);
  assert.strictEqual(drs.storeHas(KEY), false, 'future timestamp removed');

  // 範囲外の tier / scale は破棄
  save(base({ tier: 0 }));
  assert.strictEqual(drs.loadPerfProfile(), null);
  save(base({ scale: 0.5 }));
  assert.strictEqual(drs.loadPerfProfile(), null);

  // URL 強制指定時など perfCacheEnabled=false はキャッシュを読まない
  save(base());
  drs.set({ perfCacheEnabled: false });
  assert.strictEqual(drs.loadPerfProfile(), null);
  drs.set({ perfCacheEnabled: true });
});
