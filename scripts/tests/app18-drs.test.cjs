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
  'function updateDisplayInterval(rawRafMs) {',
  'function updateAdaptiveScale(ms) {',
];
const fnSources = FN_SIGNATURES.map((sig) => extractFunction(HTML, sig)).join('\n\n');

const SANDBOX_SCRIPT = `
'use strict';
let displayIntervalMs = 16.67;
let expectedMs = 16.67;
let renderScale = 1.0;
let qualityTier = 0;
let tierLocked = false;
let scaleLocked = false;
let perfCap30 = false;
let severeFrames = 0;
let slowScore = 0;
let tierRecoverCooldown = 0;
let tierRecoverCount = 0;
let fastFrames = 0;
let recoverCooldown = 0;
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
let __now = 0;
const __store = new Map();
function schedulePerfSave() {}
function wakeLoop() {}
const navigator = { userAgent: 'UA-CURRENT' };
const localStorage = {
  getItem(k) { return __store.has(k) ? __store.get(k) : null; },
  setItem(k, v) { __store.set(k, String(v)); },
  removeItem(k) { __store.delete(k); },
};
const Date = { now() { return __now; } };
${constDefs}
${fnSources}

globalThis.__drs = {
  updateDisplayInterval,
  updateAdaptiveScale,
  loadPerfProfile,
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
    if ('tierRecoverCooldown' in o) tierRecoverCooldown = o.tierRecoverCooldown;
    if ('tierRecoverCount' in o) tierRecoverCount = o.tierRecoverCount;
    if ('fastFrames' in o) fastFrames = o.fastFrames;
    if ('recoverCooldown' in o) recoverCooldown = o.recoverCooldown;
    if ('adaptiveSkipFrames' in o) adaptiveSkipFrames = o.adaptiveSkipFrames;
    if ('resting' in o) resting = o.resting;
    if ('isMobile' in o) isMobile = o.isMobile;
    if ('perfCacheEnabled' in o) perfCacheEnabled = o.perfCacheEnabled;
  },
  get() {
    return {
      displayIntervalMs, expectedMs, renderScale, qualityTier, tierLocked, scaleLocked,
      perfCap30, severeFrames, slowScore, tierRecoverCooldown, tierRecoverCount,
      fastFrames, recoverCooldown, adaptiveSkipFrames, resting, isMobile,
      qualityDirty, sizeDirty, perfCacheEnabled,
    };
  },
  setUA(ua) { navigator.userAgent = ua; },
  setNow(t) { __now = t; },
  storeSet(k, v) { __store.set(k, String(v)); },
  storeGet(k) { return __store.has(k) ? __store.get(k) : null; },
  storeHas(k) { return __store.has(k); },
  storeClear() { __store.clear(); },
  keys: { PERF_STORAGE_KEY, PERF_STORAGE_KEY_LEGACY, PERF_TTL_MS, PERF_TTL_STRONG_MS, TIER_SCALE_MIN, TIER_SCALE_MAX },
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
    tierRecoverCooldown: 0,
    tierRecoverCount: 0,
    fastFrames: 0,
    recoverCooldown: 0,
    adaptiveSkipFrames: 0,
    resting: false,
    isMobile: false,
    perfCacheEnabled: true,
    ...(overrides || {}),
  });
}

test('DRS 定数: キャッシュキーは gakusyu-app18-perf-v2、TTL は 7 日 / 強制限 24 時間', () => {
  assert.strictEqual(drs.keys.PERF_STORAGE_KEY, 'gakusyu-app18-perf-v2');
  assert.strictEqual(drs.keys.PERF_TTL_MS, 7 * 24 * 60 * 60 * 1000);
  assert.strictEqual(drs.keys.PERF_TTL_STRONG_MS, 24 * 60 * 60 * 1000);
});

test('updateDisplayInterval: 4.0〜20.0ms（60/90/120Hz）を受理し、33.3/25/2ms を拒否して基準周期を汚染しない', () => {
  resetDrs();
  // 30fps コマ落ち（33.3ms）・25ms・2ms は拒否され 16.67ms のまま
  for (const bad of [33.3, 25, 2, -5, 0, 20.01, 3.99, NaN]) {
    drs.updateDisplayInterval(bad);
    const s = drs.get();
    assert.ok(Math.abs(s.displayIntervalMs - 16.67) < 1e-9, 'rejected ' + bad + ' -> ' + s.displayIntervalMs);
    assert.ok(Math.abs(s.expectedMs - 16.67) < 1e-9, 'expectedMs unchanged for ' + bad);
  }
  // 60Hz = 16.67ms を受理（ほぼ据え置き）
  drs.updateDisplayInterval(16.67);
  assert.ok(Math.abs(drs.get().displayIntervalMs - 16.67) < 0.02);
  // 90Hz = 11.11ms を受理して即時追従（高リフレッシュ側へ）
  drs.updateDisplayInterval(11.11);
  let s = drs.get();
  assert.ok(Math.abs(s.displayIntervalMs - 11.11) < 1e-6, '90Hz accepted: ' + s.displayIntervalMs);
  // 60fps 上限での期待間隔: ceil(15.5 / 11.11) * 11.11 = 22.22ms
  assert.ok(Math.abs(s.expectedMs - 22.22) < 0.01, '90Hz expectedMs: ' + s.expectedMs);
  // 120Hz = 8.33ms を受理
  drs.updateDisplayInterval(8.33);
  s = drs.get();
  assert.ok(Math.abs(s.displayIntervalMs - 8.33) < 1e-6, '120Hz accepted: ' + s.displayIntervalMs);
  // 受理後の 33.3ms（30fps コマ落ち）は基準周期を汚染しない
  drs.updateDisplayInterval(33.3);
  drs.updateDisplayInterval(25);
  s = drs.get();
  assert.ok(Math.abs(s.displayIntervalMs - 8.33) < 1e-6, '33.3/25ms rejected after 120Hz learning: ' + s.displayIntervalMs);
  // 下限クランプ（4.0ms 受理、表示周期は 6.5ms 未満へは振り切らない）
  drs.updateDisplayInterval(4.0);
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
  // 次の 8 フレームで 0.72、さらに 8 フレームで 0.65、さらに 8 フレームで perfCap30
  for (let i = 0; i < 8; i++) drs.updateAdaptiveScale(45);
  assert.strictEqual(drs.get().renderScale, 0.72);
  for (let i = 0; i < 8; i++) drs.updateAdaptiveScale(45);
  assert.strictEqual(drs.get().renderScale, 0.65);
  for (let i = 0; i < 8; i++) drs.updateAdaptiveScale(45);
  assert.strictEqual(drs.get().perfCap30, true);
  assert.strictEqual(drs.get().renderScale, 0.65);
  // 下限以下へは下がらない
  for (let i = 0; i < 32; i++) drs.updateAdaptiveScale(45);
  assert.strictEqual(drs.get().renderScale, 0.65);
});

test('updateAdaptiveScale: 高速フレーム連続（>=90）で段階回復し、resting 中も recoverCooldown を消化する', () => {
  resetDrs({
    isMobile: true,
    qualityTier: 3,
    renderScale: 0.65,
    perfCap30: true,
    displayIntervalMs: 11.11,
    expectedMs: 22.22,
    adaptiveSkipFrames: 0,
  });
  // 90 フレームの高速フレームで 1 段回復（0.65 -> 0.75）、クールダウン 90 が入る
  for (let i = 0; i < 90; i++) drs.updateAdaptiveScale(10);
  let s = drs.get();
  assert.ok(s.renderScale > 0.65, 'recovered once: ' + s.renderScale);
  assert.ok(s.recoverCooldown > 0, 'recoverCooldown armed');
  assert.strictEqual(s.fastFrames, 0);
  // クールダウン消化中は連続回復しない
  const afterFirst = s.renderScale;
  for (let i = 0; i < 30; i++) drs.updateAdaptiveScale(10);
  assert.strictEqual(drs.get().renderScale, afterFirst, 'no recovery during cooldown');
  // さらに 60 フレーム（合計 90）で次の段へ回復
  for (let i = 0; i < 60; i++) drs.updateAdaptiveScale(10);
  assert.ok(drs.get().renderScale > afterFirst, 'second recovery after cooldown: ' + drs.get().renderScale);

  // resting 中は評価しないが、復帰クールダウンは必ず消化される
  resetDrs({
    isMobile: true,
    qualityTier: 3,
    renderScale: 0.9,
    resting: true,
    recoverCooldown: 5,
    tierRecoverCooldown: 3,
    fastFrames: 7,
    slowScore: 5,
    severeFrames: 2,
  });
  for (let i = 0; i < 5; i++) drs.updateAdaptiveScale(16.7);
  s = drs.get();
  assert.strictEqual(s.recoverCooldown, 0, 'recoverCooldown consumed while resting');
  assert.strictEqual(s.tierRecoverCooldown, 0, 'tierRecoverCooldown consumed while resting');
  assert.strictEqual(s.fastFrames, 0);
  assert.strictEqual(s.slowScore, 0);
  assert.strictEqual(s.severeFrames, 0);
  assert.strictEqual(s.renderScale, 0.9, 'no scale change while resting');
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
