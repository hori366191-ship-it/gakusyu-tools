(function (root) {
  'use strict';

  // Blood 3D 共通ホスト基盤: 表示周期 EMA 推定・フレームキャップ・DRS ラダー・学習キャッシュ
  var FRAME_CAP_30FPS_MS = 28.0;
  var FRAME_CAP_60FPS_MS = 14.0;
  var HIGH_REFRESH_MAX_DISPLAY_MS = 13.5;
  var DISPLAY_MIN_MS = 6.5;
  var DISPLAY_MAX_MS = 22.0;
  var DISPLAY_ACCEPT_MIN_MS = 4.0;
  var DISPLAY_ACCEPT_MAX_MS = 20.0;
  var DEFAULT_SYNC_SIZE_DEBOUNCE_MS = 150;
  var DEFAULT_SYNC_SIZE_SMALL_HEIGHT_PX = 120;
  var DEFAULT_PERF_TTL_MS = 7 * 24 * 60 * 60 * 1000;
  var DEFAULT_PERF_TTL_STRONG_MS = 24 * 60 * 60 * 1000;
  var FUTURE_TS_SKEW_MS = 60000;
  var DEFAULT_RECOVER_BASE = 30;
  var DEFAULT_RECOVER_MAX = 600;
  var DEFAULT_IDLE_RESET_MS = 3000;
  var DEFAULT_IDLE_BACKOFF_MS = [3000, 6000, 12000];
  var DEFAULT_CAP30_RECOVER_FRAMES = 60;

  var DEFAULT_TIERS = [
    {
      tier: 2,
      scaleMin: 0.88,
      scaleMax: 1.00,
      entryScale: 1.00,
      scaleSteps: [1.00, 0.88],
      slowFloorMs: 38.0,
      fastMultiplier: 1.25,
      fastFloorMs: 28.0,
      want30: false,
      allowCap30: false,
      isStrongLimit: false,
    },
    {
      tier: 1,
      scaleMin: 0.78,
      scaleMax: 0.88,
      entryScale: 0.88,
      scaleSteps: [0.88, 0.78],
      slowFloorMs: 38.0,
      fastMultiplier: 1.25,
      fastFloorMs: 28.0,
      want30: false,
      allowCap30: false,
      isStrongLimit: false,
    },
    {
      tier: 0,
      scaleMin: 0.70,
      scaleMax: 0.70,
      entryScale: 0.70,
      scaleSteps: [0.70],
      slowFloorMs: 38.0,
      fastMultiplier: 1.25,
      fastFloorMs: 28.0,
      want30: false,
      allowCap30: true,
      isStrongLimit: true,
    },
  ];

  function roundScale(v) {
    return Math.round(v * 100) / 100;
  }

  function clamp(v, lo, hi) {
    return Math.max(lo, Math.min(hi, v));
  }

  function defaultPerfNow() {
    if (typeof performance !== 'undefined' && typeof performance.now === 'function') {
      return performance.now();
    }
    return Date.now();
  }

  function defaultUserAgent() {
    if (typeof navigator !== 'undefined' && typeof navigator.userAgent === 'string') {
      return navigator.userAgent;
    }
    return '';
  }

  // rAF 実間隔からディスプレイ更新周期を EMA 平滑化で推定する（4.0〜20.0ms のみ受理、範囲 [6.5, 22.0]）
  function updateDisplayInterval(prevMs, rawRafMs) {
    var prevNum = Number(prevMs);
    var prev = (Number.isFinite(prevNum) && prevNum > 0)
      ? clamp(prevNum, DISPLAY_MIN_MS, DISPLAY_MAX_MS)
      : 16.67;
    var raw = Number(rawRafMs);
    if (!(Number.isFinite(raw) && raw >= DISPLAY_ACCEPT_MIN_MS && raw <= DISPLAY_ACCEPT_MAX_MS)) {
      return prev;
    }
    return clamp(prev * 0.88 + raw * 0.12, DISPLAY_MIN_MS, DISPLAY_MAX_MS);
  }

  // ディスプレイ更新周期と 30fps 要求から理論期待フレーム間隔（ms）を算出する
  function computeExpectedFrameMs(displayIntervalMs, want30) {
    var dNum = Number(displayIntervalMs);
    var d = (Number.isFinite(dNum) && dNum > 0) ? dNum : 16.67;
    if (want30) {
      return Math.max(33.33, Math.ceil(FRAME_CAP_30FPS_MS / d) * d);
    }
    return Math.max(16.67, Math.ceil(15.5 / d) * d);
  }

  // rAF 自前間引き間隔（ms）。0 はブラウザ VSync 委譲（60Hz の 60fps 時、30Hz 以下の 30fps 時）
  function computeFrameCapIntervalMs(displayIntervalMs, want30) {
    var d = Number(displayIntervalMs);
    if (want30) {
      if (Number.isFinite(d) && d > FRAME_CAP_30FPS_MS) return 0;
      return FRAME_CAP_30FPS_MS;
    }
    if (Number.isFinite(d) && d > 0 && d <= HIGH_REFRESH_MAX_DISPLAY_MS) {
      return FRAME_CAP_60FPS_MS;
    }
    return 0;
  }

  // 実経過時間（0.5〜500ms）から瞬間 FPS を算出する（低 FPS も正確に保持）
  function computeInstantFps(rawRafMs, displayIntervalMs) {
    var raw = Number(rawRafMs);
    var fallbackNum = Number(displayIntervalMs);
    var fallback = (Number.isFinite(fallbackNum) && fallbackNum > 0) ? fallbackNum : 16.67;
    var ms = (Number.isFinite(raw) && raw > 0) ? clamp(raw, 0.5, 500) : clamp(fallback, 0.5, 500);
    return 1000 / ms;
  }

  // 幅不変かつ高さ差分が閾値未満（URL バー伸縮等）のときのみリサイズをデバウンスする
  function shouldDebounceSyncSize(prevW, prevH, nextW, nextH, minSmallHeightPx) {
    var pw = Number(prevW);
    var ph = Number(prevH);
    var nw = Number(nextW);
    var nh = Number(nextH);
    if (!Number.isFinite(pw) || !Number.isFinite(ph) || !Number.isFinite(nw) || !Number.isFinite(nh)) {
      return false;
    }
    if (pw <= 0 || ph <= 0 || nw <= 0 || nh <= 0) return false;
    if (nw !== pw) return false;
    var limit = (typeof minSmallHeightPx === 'number' && Number.isFinite(minSmallHeightPx) && minSmallHeightPx > 0)
      ? minSmallHeightPx
      : DEFAULT_SYNC_SIZE_SMALL_HEIGHT_PX;
    var dh = Math.abs(nh - ph);
    return dh > 0 && dh < limit;
  }

  function removeLegacyKeys(storage, legacyKeys) {
    if (!storage || !Array.isArray(legacyKeys)) return;
    for (var i = 0; i < legacyKeys.length; i++) {
      var k = legacyKeys[i];
      if (typeof k === 'string' && k) {
        try { storage.removeItem(k); } catch (_) {}
      }
    }
  }

  function isTierValid(tier, opts) {
    if (!Number.isInteger(tier)) return false;
    if (Array.isArray(opts.validTiers)) {
      return opts.validTiers.indexOf(tier) >= 0;
    }
    if (Array.isArray(opts.tiers) && opts.tiers.length > 0) {
      for (var i = 0; i < opts.tiers.length; i++) {
        if ((opts.tiers[i].tier | 0) === tier) return true;
      }
      return false;
    }
    if (Number.isFinite(opts.minTier) && tier < opts.minTier) return false;
    if (Number.isFinite(opts.maxTier) && tier > opts.maxTier) return false;
    return true;
  }

  function findTierEntry(tiers, tier) {
    if (!Array.isArray(tiers)) return null;
    for (var i = 0; i < tiers.length; i++) {
      if ((tiers[i].tier | 0) === (tier | 0)) return tiers[i];
    }
    return null;
  }

  function isStrongLimitProfile(profile, opts) {
    if (typeof opts.isStrongLimit === 'function') {
      return !!opts.isStrongLimit(profile);
    }
    if (profile.cap30) return true;
    var entry = findTierEntry(opts.tiers, profile.tier);
    if (entry && entry.isStrongLimit) {
      var strongCeiling = Number.isFinite(entry.strongScaleMax) ? entry.strongScaleMax : 0.72;
      if (profile.scale <= strongCeiling + 1e-6) return true;
    }
    return false;
  }

  // 学習キャッシュ読み出し（storageEnabled === false 時は storage へ一切アクセスしない）
  function loadPerfProfile(storage, opts) {
    var o = opts || {};
    if (o.storageEnabled === false) return null;
    if (!storage || typeof storage.getItem !== 'function') return null;
    if (typeof o.key !== 'string' || !o.key) return null;

    // 世代更新後の旧キーを自動掃除する
    removeLegacyKeys(storage, o.legacyKeys);

    var version = Number.isFinite(o.version) ? (o.version | 0) : 1;
    var currentUa = (typeof o.ua === 'string') ? o.ua : defaultUserAgent();
    var now = Number.isFinite(o.now) ? o.now : Date.now();
    var ttlMs = (Number.isFinite(o.ttlMs) && o.ttlMs > 0) ? o.ttlMs : DEFAULT_PERF_TTL_MS;
    var strongTtlMs = (Number.isFinite(o.strongTtlMs) && o.strongTtlMs > 0) ? o.strongTtlMs : DEFAULT_PERF_TTL_STRONG_MS;
    var minScale = Number.isFinite(o.minScale) ? o.minScale : 0.5;
    var maxScale = Number.isFinite(o.maxScale) ? o.maxScale : 1.0;

    function dropKey() {
      try { storage.removeItem(o.key); } catch (_) {}
    }

    try {
      var raw = storage.getItem(o.key);
      if (!raw) return null;
      var parsed = JSON.parse(raw);
      if (!parsed || typeof parsed !== 'object') {
        dropKey();
        return null;
      }
      if ((parsed.v | 0) !== version) {
        dropKey();
        return null;
      }
      if (typeof parsed.ua !== 'string' || parsed.ua !== currentUa) {
        dropKey();
        return null;
      }
      if (typeof parsed.ts !== 'number' || !Number.isFinite(parsed.ts) || parsed.ts <= 0) {
        dropKey();
        return null;
      }
      // 未来タイムスタンプ（now + 60000ms 超）は端末時計異常として拒否する
      if (parsed.ts > now + FUTURE_TS_SKEW_MS) {
        dropKey();
        return null;
      }
      var tierNum = Number(parsed.tier);
      var scaleNum = Number(parsed.scale);
      var cap30 = !!parsed.cap30;
      if (!Number.isInteger(tierNum) || !isTierValid(tierNum, o)) {
        dropKey();
        return null;
      }
      if (!Number.isFinite(scaleNum) || scaleNum < minScale - 1e-6 || scaleNum > maxScale + 1e-6) {
        dropKey();
        return null;
      }
      var roundedScale = clamp(roundScale(scaleNum), minScale, maxScale);
      var profile = { tier: tierNum, scale: roundedScale, cap30: cap30 };
      var ttl = isStrongLimitProfile(profile, o) ? strongTtlMs : ttlMs;
      var age = Math.max(0, now - parsed.ts);
      if (age > ttl) {
        dropKey();
        return null;
      }
      return profile;
    } catch (_) {
      dropKey();
      return null;
    }
  }

  // 学習キャッシュ保存（storageEnabled === false 時は storage へ一切アクセスしない）
  function savePerfProfile(storage, opts, profile) {
    var o = opts || {};
    if (o.storageEnabled === false) return false;
    if (!storage || typeof storage.setItem !== 'function') return false;
    if (typeof o.key !== 'string' || !o.key || !profile) return false;

    removeLegacyKeys(storage, o.legacyKeys);

    var version = Number.isFinite(o.version) ? (o.version | 0) : 1;
    var currentUa = (typeof o.ua === 'string') ? o.ua : defaultUserAgent();
    var now = Number.isFinite(o.now) ? o.now : Date.now();
    var payload = {
      v: version,
      tier: profile.tier | 0,
      scale: roundScale(Number(profile.scale) || 1.0),
      cap30: !!profile.cap30,
      ua: currentUa,
      ts: now,
    };
    try {
      storage.setItem(o.key, JSON.stringify(payload));
      return true;
    } catch (_) {
      return false;
    }
  }

  // 学習キャッシュ削除（現行キーと legacyKeys をまとめて掃除する）
  function clearPerfProfile(storage, opts) {
    var o = opts || {};
    if (o.storageEnabled === false) return false;
    if (!storage || typeof storage.removeItem !== 'function') return false;
    if (typeof o.key === 'string' && o.key) {
      try { storage.removeItem(o.key); } catch (_) {}
    }
    removeLegacyKeys(storage, o.legacyKeys);
    return true;
  }

  function normalizeTiers(rawTiers) {
    var src = (Array.isArray(rawTiers) && rawTiers.length > 0) ? rawTiers : DEFAULT_TIERS;
    var out = [];
    for (var i = 0; i < src.length; i++) {
      var t = src[i] || {};
      var sMin = Number.isFinite(t.scaleMin) ? t.scaleMin : 0.65;
      var sMax = Number.isFinite(t.scaleMax) ? t.scaleMax : 1.0;
      if (sMin > sMax) {
        var tmp = sMin;
        sMin = sMax;
        sMax = tmp;
      }
      var entry = Number.isFinite(t.entryScale) ? clamp(roundScale(t.entryScale), sMin, sMax) : roundScale(sMax);
      var steps = null;
      if (Array.isArray(t.scaleSteps) && t.scaleSteps.length > 0) {
        steps = t.scaleSteps
          .map(function (v) { return clamp(roundScale(Number(v)), sMin, sMax); })
          .filter(function (v, idx, arr) { return Number.isFinite(v) && arr.indexOf(v) === idx; })
          .sort(function (a, b) { return b - a; });
      }
      out.push({
        tier: Number.isFinite(t.tier) ? (t.tier | 0) : i,
        scaleMin: roundScale(sMin),
        scaleMax: roundScale(sMax),
        entryScale: entry,
        scaleSteps: steps,
        slowFloorMs: Number.isFinite(t.slowFloorMs) ? t.slowFloorMs : 0,
        slowMultiplier: Number.isFinite(t.slowMultiplier) ? t.slowMultiplier : 1.35,
        severeMs: Number.isFinite(t.severeMs) ? t.severeMs : 0,
        heavyMs: Number.isFinite(t.heavyMs) ? t.heavyMs : 0,
        fastMultiplier: Number.isFinite(t.fastMultiplier) ? t.fastMultiplier : 1.25,
        fastFloorMs: Number.isFinite(t.fastFloorMs) ? t.fastFloorMs : 0,
        want30: !!t.want30,
        allowCap30: !!t.allowCap30,
        isStrongLimit: !!t.isStrongLimit,
        strongScaleMax: Number.isFinite(t.strongScaleMax) ? t.strongScaleMax : 0.72,
        desktopOnly: !!t.desktopOnly,
      });
    }
    return out;
  }

  function computeIdleStepUpDelayMs(recentDropCount, backoffTable) {
    var table = (Array.isArray(backoffTable) && backoffTable.length > 0) ? backoffTable : DEFAULT_IDLE_BACKOFF_MS;
    var n = Math.max(0, Math.floor(Number(recentDropCount) || 0));
    if (n <= 1) return table[0];
    if (n === 2) return table[Math.min(1, table.length - 1)];
    return table[table.length - 1];
  }

  // 適応品質・DRS・待機昇格・学習キャッシュ統合コントローラ
  function createDrsController(config) {
    var cfg = config || {};
    var tiers = normalizeTiers(cfg.tiers);
    var isMobile = !!cfg.isMobile;
    var storageEnabled = cfg.storageEnabled !== false;
    var allowCacheOnDesktop = !!cfg.allowCacheOnDesktop;
    var allowCap30OnDesktop = !!cfg.allowCap30OnDesktop;
    var canUseCap30 = isMobile || allowCap30OnDesktop;
    var storage = (cfg.storage !== undefined)
      ? cfg.storage
      : (typeof localStorage !== 'undefined' ? localStorage : null);
    var getNow = (typeof cfg.now === 'function') ? cfg.now : defaultPerfNow;
    var getClockNow = (typeof cfg.clockNow === 'function') ? cfg.clockNow : function () { return Date.now(); };
    var onStateChange = (typeof cfg.onStateChange === 'function') ? cfg.onStateChange : null;

    var globalMinScale = Number.isFinite(cfg.globalMinScale) ? cfg.globalMinScale : 0.50;
    var globalMaxScale = Number.isFinite(cfg.globalMaxScale) ? cfg.globalMaxScale : 1.00;
    var scaleStep = (Number.isFinite(cfg.scaleStep) && cfg.scaleStep > 0) ? cfg.scaleStep : 0.10;
    var recoverScaleStep = (Number.isFinite(cfg.recoverScaleStep) && cfg.recoverScaleStep > 0) ? cfg.recoverScaleStep : 0.10;
    var slowBudget = (Number.isFinite(cfg.slowBudget) && cfg.slowBudget > 0) ? cfg.slowBudget : 24;
    var slowWeightMild = Number.isFinite(cfg.slowWeightMild) ? cfg.slowWeightMild : 1;
    var slowWeightHeavy = Number.isFinite(cfg.slowWeightHeavy) ? cfg.slowWeightHeavy : 3;
    var slowWeightSevere = Number.isFinite(cfg.slowWeightSevere) ? cfg.slowWeightSevere : 4;
    var severeStreakLimit = Number.isFinite(cfg.severeStreakLimit) ? cfg.severeStreakLimit : 6;
    var superSevereSkipTier = cfg.superSevereSkipTier !== undefined ? !!cfg.superSevereSkipTier : true;
    var fastStreakLimit = (Number.isFinite(cfg.fastStreak) && cfg.fastStreak > 0) ? cfg.fastStreak : 25;
    var fastSlowPenalty = Number.isFinite(cfg.fastSlowPenalty) ? cfg.fastSlowPenalty : 6;
    var recoverBase = (Number.isFinite(cfg.recoverBase) && cfg.recoverBase > 0) ? cfg.recoverBase : DEFAULT_RECOVER_BASE;
    var recoverMax = (Number.isFinite(cfg.recoverMax) && cfg.recoverMax >= recoverBase) ? cfg.recoverMax : DEFAULT_RECOVER_MAX;
    var idleResetMs = (Number.isFinite(cfg.idleResetMs) && cfg.idleResetMs > 0) ? cfg.idleResetMs : DEFAULT_IDLE_RESET_MS;
    var idleStepUpBackoffMs = Array.isArray(cfg.idleStepUpBackoffMs) ? cfg.idleStepUpBackoffMs : DEFAULT_IDLE_BACKOFF_MS;
    var cap30RecoverFrames = (Number.isFinite(cfg.cap30RecoverFrames) && cfg.cap30RecoverFrames > 0)
      ? cfg.cap30RecoverFrames
      : DEFAULT_CAP30_RECOVER_FRAMES;
    var cap30GoodElapsedMs = Number.isFinite(cfg.cap30GoodElapsedMs) ? cfg.cap30GoodElapsedMs : 37.5;
    var cap30GoodWorkMs = Number.isFinite(cfg.cap30GoodWorkMs) ? cfg.cap30GoodWorkMs : 16.0;
    var initialSkipFrames = Number.isFinite(cfg.initialSkipFrames) ? cfg.initialSkipFrames : 8;
    var resizeSkipFrames = Number.isFinite(cfg.resizeSkipFrames) ? cfg.resizeSkipFrames : 6;
    var wakeSkipFrames = Number.isFinite(cfg.wakeSkipFrames) ? cfg.wakeSkipFrames : 4;
    var perfSaveStableFrames = (Number.isFinite(cfg.perfSaveStableFrames) && cfg.perfSaveStableFrames > 0)
      ? cfg.perfSaveStableFrames
      : 30;
    var desktopTierDemote = !!cfg.desktopTierDemote;

    // 初期・昇格上限・降格下限ティアインデックスを解決する
    function findIndexByTier(tierVal) {
      for (var i = 0; i < tiers.length; i++) {
        if (tiers[i].tier === (tierVal | 0)) return i;
      }
      return -1;
    }

    function resolveDefaultTopIndex() {
      if (isMobile) {
        for (var i = 0; i < tiers.length; i++) {
          if (!tiers[i].desktopOnly) return i;
        }
      }
      return 0;
    }

    function resolveMaxTierIndex(defaultTop) {
      if (!Number.isFinite(cfg.maxTier)) return defaultTop;
      var exact = findIndexByTier(cfg.maxTier);
      if (exact >= 0) return Math.max(defaultTop, exact);
      // 降順ティア定義（例: [2, 1, 0]）で maxTier 以下の最上位ティアを選ぶ
      if (tiers.length > 0 && tiers[0].tier >= tiers[tiers.length - 1].tier) {
        for (var i = defaultTop; i < tiers.length; i++) {
          if (tiers[i].tier <= cfg.maxTier) return i;
        }
        return tiers.length - 1;
      }
      return defaultTop;
    }

    var defaultTopIndex = resolveDefaultTopIndex();
    var maxTierIndex = resolveMaxTierIndex(defaultTopIndex);

    function resolveDefaultInitialIndex() {
      if (Number.isFinite(cfg.initialTier)) {
        var idx = findIndexByTier(cfg.initialTier);
        if (idx >= 0) return Math.max(maxTierIndex, idx);
      }
      return maxTierIndex;
    }

    var minAutoTierIndex = Number.isFinite(cfg.minAutoTierIndex)
      ? clamp(cfg.minAutoTierIndex | 0, 0, tiers.length - 1)
      : maxTierIndex;
    var maxAutoTierIndex = Number.isFinite(cfg.maxAutoTierIndex)
      ? clamp(cfg.maxAutoTierIndex | 0, minAutoTierIndex, tiers.length - 1)
      : (tiers.length - 1);
    var initialTierIndex = clamp(resolveDefaultInitialIndex(), minAutoTierIndex, maxAutoTierIndex);

    // 内部状態
    var tierIndex = initialTierIndex;
    var renderScale = tiers[tierIndex].scaleMax;
    var perfCap30 = false;
    var tierLocked = false;
    var scaleLocked = false;
    var manualPreset = null;
    var cacheActive = storageEnabled;
    var displayIntervalMs = 16.67;
    var expectedMs = computeExpectedFrameMs(displayIntervalMs, tiers[tierIndex].want30);
    var slowScore = 0;
    var severeFrames = 0;
    var fastFrames = 0;
    var recoverCooldown = 0;
    var recoverBackoff = recoverBase;
    var adaptiveSkipFrames = initialSkipFrames;
    var cap30GoodFrames = 0;
    var cap30RetryCount = 0;
    var idleStepUpArmed = false;
    var recentDropCount = 0;
    var loopSleeping = false;
    var loopSleepStartPerf = 0;
    var resting = false;
    var restingSincePerf = 0;
    var qualityDirty = false;
    var sizeDirty = false;
    var perfSavePending = false;
    var perfStableFrames = 0;
    var lastInputPerf = getNow();
    var lastSlowPerf = 0;
    var lastStepUpPerf = 0;
    var lastDropPerf = 0;

    function buildStorageOpts() {
      var validTiers = [];
      for (var i = minAutoTierIndex; i <= maxAutoTierIndex; i++) {
        validTiers.push(tiers[i].tier);
      }
      return {
        storageEnabled: storageEnabled && cacheActive,
        key: cfg.storageKey || '',
        version: Number.isFinite(cfg.storageVersion) ? (cfg.storageVersion | 0) : 1,
        ua: (typeof cfg.ua === 'string') ? cfg.ua : defaultUserAgent(),
        now: getClockNow(),
        ttlMs: cfg.ttlMs,
        strongTtlMs: cfg.strongTtlMs,
        legacyKeys: cfg.legacyKeys,
        tiers: tiers,
        validTiers: Array.isArray(cfg.validTiers) ? cfg.validTiers : validTiers,
        minScale: Number.isFinite(cfg.cacheMinScale) ? cfg.cacheMinScale : globalMinScale,
        maxScale: Number.isFinite(cfg.cacheMaxScale) ? cfg.cacheMaxScale : globalMaxScale,
        isStrongLimit: cfg.isStrongLimit,
      };
    }

    function currentTierDesc() {
      return tiers[tierIndex];
    }

    function clampScaleToCurrentTier() {
      var td = currentTierDesc();
      renderScale = clamp(roundScale(renderScale), td.scaleMin, td.scaleMax);
    }

    function isManualLocked() {
      return !!(manualPreset && manualPreset.locked);
    }

    function getManualPreset() {
      if (!manualPreset) return null;
      return Object.assign({}, manualPreset);
    }

    function schedulePerfSave() {
      if (!storageEnabled || !cacheActive) return;
      if (!isMobile && !allowCacheOnDesktop) return;
      if (isManualLocked()) return;
      perfSavePending = true;
      perfStableFrames = 0;
    }

    function notifyChange(reason) {
      if (onStateChange) {
        onStateChange(getState(), reason);
      }
    }

    function nextLowerScaleInTier(td, cur) {
      if (td.scaleSteps) {
        for (var i = 0; i < td.scaleSteps.length; i++) {
          if (td.scaleSteps[i] < cur - 1e-6) return td.scaleSteps[i];
        }
        return null;
      }
      if (cur > td.scaleMin + 1e-6) {
        return Math.max(td.scaleMin, roundScale(cur - scaleStep));
      }
      return null;
    }

    function nextHigherScaleInTier(td, cur) {
      if (td.scaleSteps) {
        for (var i = td.scaleSteps.length - 1; i >= 0; i--) {
          if (td.scaleSteps[i] > cur + 1e-6) return td.scaleSteps[i];
        }
        return null;
      }
      if (cur < td.scaleMax - 1e-6) {
        return Math.min(td.scaleMax, roundScale(cur + recoverScaleStep));
      }
      return null;
    }

    function applyTierIndex(nextIdx, nextScale, reason) {
      var clampedIdx = clamp(nextIdx | 0, 0, tiers.length - 1);
      var td = tiers[clampedIdx];
      var prevIdx = tierIndex;
      var prevScale = renderScale;
      tierIndex = clampedIdx;
      if (typeof nextScale === 'number' && Number.isFinite(nextScale)) {
        renderScale = clamp(roundScale(nextScale), globalMinScale, globalMaxScale);
      } else if (!scaleLocked) {
        clampScaleToCurrentTier();
      }
      if (tierIndex !== prevIdx) qualityDirty = true;
      if (tierIndex !== prevIdx || renderScale !== prevScale) {
        sizeDirty = true;
        expectedMs = computeExpectedFrameMs(displayIntervalMs, perfCap30 || td.want30);
        schedulePerfSave();
        notifyChange(reason || 'tier');
      }
    }

    function applyScaleValue(nextScale, reason) {
      var clamped = clamp(roundScale(nextScale), globalMinScale, globalMaxScale);
      if (clamped !== renderScale) {
        renderScale = clamped;
        sizeDirty = true;
        schedulePerfSave();
        notifyChange(reason || 'scale');
      }
    }

    function resetBackoffState() {
      recoverCooldown = 0;
      recoverBackoff = recoverBase;
      slowScore = 0;
      severeFrames = 0;
    }

    function getState() {
      var td = currentTierDesc();
      return {
        tierIndex: tierIndex,
        tier: td.tier,
        renderScale: renderScale,
        perfCap30: perfCap30,
        want30: perfCap30 || td.want30,
        tierLocked: tierLocked,
        scaleLocked: scaleLocked,
        manualLocked: isManualLocked(),
        manualPreset: getManualPreset(),
        displayIntervalMs: displayIntervalMs,
        expectedMs: expectedMs,
        slowScore: slowScore,
        severeFrames: severeFrames,
        fastFrames: fastFrames,
        recoverCooldown: recoverCooldown,
        recoverBackoff: recoverBackoff,
        adaptiveSkipFrames: adaptiveSkipFrames,
        cap30GoodFrames: cap30GoodFrames,
        cap30RetryCount: cap30RetryCount,
        idleStepUpArmed: idleStepUpArmed,
        recentDropCount: recentDropCount,
        loopSleeping: loopSleeping,
        resting: resting,
        dirty: qualityDirty || sizeDirty,
        qualityDirty: qualityDirty,
        sizeDirty: sizeDirty,
        storageEnabled: storageEnabled && cacheActive,
        perfSavePending: perfSavePending,
        perfStableFrames: perfStableFrames,
        lastInputPerf: lastInputPerf,
        lastSlowPerf: lastSlowPerf,
        lastStepUpPerf: lastStepUpPerf,
        lastDropPerf: lastDropPerf,
      };
    }

    function initFromCache(urlOverrides) {
      var ov = urlOverrides || {};
      var hasUrlTier = ov.tier !== null && ov.tier !== undefined && ov.tier !== '';
      var hasUrlScale = ov.scale !== null && ov.scale !== undefined && ov.scale !== '';
      var hasUrlMobile = ov.mobile !== null && ov.mobile !== undefined && ov.mobile !== '';
      cacheActive = storageEnabled && !ov.forceDisableCache && !hasUrlTier && !hasUrlScale && !hasUrlMobile;

      tierIndex = initialTierIndex;
      renderScale = tiers[tierIndex].scaleMax;
      perfCap30 = false;
      tierLocked = false;
      scaleLocked = false;
      manualPreset = null;

      if (cacheActive && (isMobile || allowCacheOnDesktop)) {
        var cached = loadPerfProfile(storage, buildStorageOpts());
        if (cached) {
          var cIdx = findIndexByTier(cached.tier);
          if (cIdx >= minAutoTierIndex && cIdx <= maxAutoTierIndex) {
            tierIndex = cIdx;
            renderScale = cached.scale;
            perfCap30 = canUseCap30 ? !!cached.cap30 : false;
          }
        }
      }

      if (hasUrlTier) {
        var parsedTier = parseInt(String(ov.tier), 10);
        if (Number.isFinite(parsedTier)) {
          var tIdx = findIndexByTier(parsedTier);
          if (tIdx >= 0) {
            tierIndex = tIdx;
            tierLocked = true;
          }
        }
      }
      if (hasUrlScale) {
        var parsedScale = Number(ov.scale);
        if (Number.isFinite(parsedScale)) {
          renderScale = clamp(roundScale(parsedScale), globalMinScale, globalMaxScale);
          scaleLocked = true;
        }
      }
      if (!scaleLocked) clampScaleToCurrentTier();
      expectedMs = computeExpectedFrameMs(displayIntervalMs, perfCap30 || currentTierDesc().want30);
      adaptiveSkipFrames = initialSkipFrames;
      return getState();
    }

    function saveCache() {
      if (!storageEnabled || !cacheActive) return false;
      if (!isMobile && !allowCacheOnDesktop) return false;
      if (isManualLocked()) return false;
      return savePerfProfile(storage, buildStorageOpts(), {
        tier: currentTierDesc().tier,
        scale: renderScale,
        cap30: perfCap30,
      });
    }

    function tickPerfSave() {
      if (!perfSavePending || isManualLocked()) return false;
      if (resting) return false;
      if (adaptiveSkipFrames > 0 || slowScore !== 0 || severeFrames !== 0) {
        perfStableFrames = 0;
        return false;
      }
      perfStableFrames++;
      if (perfStableFrames >= perfSaveStableFrames) {
        perfSavePending = false;
        perfStableFrames = 0;
        return saveCache();
      }
      return false;
    }

    function resetPerfProfile() {
      if (storageEnabled) {
        clearPerfProfile(storage, {
          storageEnabled: true,
          key: cfg.storageKey || '',
          legacyKeys: cfg.legacyKeys,
        });
      }
      perfCap30 = false;
      tierLocked = false;
      scaleLocked = false;
      manualPreset = null;
      cacheActive = storageEnabled;
      recoverCooldown = 0;
      recoverBackoff = recoverBase;
      idleStepUpArmed = false;
      recentDropCount = 0;
      cap30RetryCount = 0;
      cap30GoodFrames = 0;
      slowScore = 0;
      severeFrames = 0;
      fastFrames = 0;
      perfSavePending = false;
      perfStableFrames = 0;
      tierIndex = initialTierIndex;
      renderScale = tiers[tierIndex].scaleMax;
      expectedMs = computeExpectedFrameMs(displayIntervalMs, tiers[tierIndex].want30);
      qualityDirty = true;
      sizeDirty = true;
      adaptiveSkipFrames = initialSkipFrames;
      notifyChange('reset');
      return getState();
    }

    function setScale(scale, lock) {
      var num = Number(scale);
      if (lock !== undefined) scaleLocked = !!lock;
      if (Number.isFinite(num)) {
        var next = clamp(roundScale(num), globalMinScale, globalMaxScale);
        if (next !== renderScale) {
          renderScale = next;
          sizeDirty = true;
          if (!scaleLocked) schedulePerfSave();
          notifyChange('setScale');
        }
      }
      return renderScale;
    }

    function setQualityTier(tier, lock, nextScale) {
      var idx = findIndexByTier(tier);
      if (lock !== undefined) tierLocked = !!lock;
      if (idx < 0) return currentTierDesc().tier;
      applyTierIndex(idx, nextScale, 'setQualityTier');
      return currentTierDesc().tier;
    }

    // 手動画質プリセットの適用・解除（preset=null で自動 DRS 再開、locked: true 中は自動降格・昇格・キャッシュ上書きを抑止）
    function setManualPreset(preset) {
      var prevIdx = tierIndex;
      var prevScale = renderScale;
      var prevCap30 = perfCap30;
      var prevLocked = isManualLocked();

      if (preset === null || preset === undefined) {
        var hadManualCap30 = !!(manualPreset && manualPreset.cap30);
        manualPreset = null;
        tierLocked = false;
        scaleLocked = false;
        if (tierIndex < minAutoTierIndex) {
          tierIndex = minAutoTierIndex;
          clampScaleToCurrentTier();
        } else if (tierIndex > maxAutoTierIndex) {
          tierIndex = maxAutoTierIndex;
          clampScaleToCurrentTier();
        }
        if ((hadManualCap30 || !canUseCap30) && perfCap30) {
          perfCap30 = false;
        }
        slowScore = 0;
        severeFrames = 0;
        fastFrames = 0;
        cap30GoodFrames = 0;
        recoverCooldown = 0;
        recoverBackoff = recoverBase;
        expectedMs = computeExpectedFrameMs(displayIntervalMs, perfCap30 || currentTierDesc().want30);
        if (tierIndex !== prevIdx) qualityDirty = true;
        if (tierIndex !== prevIdx || renderScale !== prevScale) {
          sizeDirty = true;
          adaptiveSkipFrames = Math.max(adaptiveSkipFrames, resizeSkipFrames);
        }
        if (prevLocked || tierIndex !== prevIdx || renderScale !== prevScale || perfCap30 !== prevCap30) {
          notifyChange('manual_preset_clear');
        }
        return getState();
      }

      var p = preset || {};
      var locked = p.locked !== undefined ? !!p.locked : true;
      var hasTier = p.tier !== undefined && p.tier !== null && p.tier !== '' && Number.isFinite(Number(p.tier));
      var hasScale = p.scale !== undefined && p.scale !== null && p.scale !== '' && Number.isFinite(Number(p.scale));

      if (hasTier) {
        var nextIdx = findIndexByTier(Number(p.tier));
        if (nextIdx >= 0) {
          tierIndex = nextIdx;
          if (!hasScale) {
            renderScale = tiers[tierIndex].scaleMax;
          }
        }
      }
      if (hasScale) {
        renderScale = clamp(roundScale(Number(p.scale)), globalMinScale, globalMaxScale);
      }
      if (p.cap30 !== undefined) {
        perfCap30 = !!p.cap30;
      } else if (hasTier) {
        perfCap30 = false;
      }

      if (locked) {
        tierLocked = true;
        scaleLocked = true;
        perfSavePending = false;
        perfStableFrames = 0;
        var saved = {
          tier: currentTierDesc().tier,
          scale: renderScale,
          cap30: perfCap30,
          locked: true,
        };
        if (p.id !== undefined) saved.id = p.id;
        if (p.name !== undefined) saved.name = p.name;
        manualPreset = saved;
      } else {
        manualPreset = null;
        tierLocked = false;
        scaleLocked = false;
      }

      slowScore = 0;
      severeFrames = 0;
      fastFrames = 0;
      cap30GoodFrames = 0;
      expectedMs = computeExpectedFrameMs(displayIntervalMs, perfCap30 || currentTierDesc().want30);
      if (tierIndex !== prevIdx) qualityDirty = true;
      if (tierIndex !== prevIdx || renderScale !== prevScale) {
        sizeDirty = true;
        adaptiveSkipFrames = Math.max(adaptiveSkipFrames, resizeSkipFrames);
      }
      notifyChange(locked ? 'manual_preset' : 'manual_preset_clear');
      return getState();
    }

    function updateDisplay(rawRafMs, want30) {
      displayIntervalMs = updateDisplayInterval(displayIntervalMs, rawRafMs);
      var effectiveWant30 = (want30 !== undefined) ? !!want30 : (perfCap30 || currentTierDesc().want30);
      expectedMs = computeExpectedFrameMs(displayIntervalMs, effectiveWant30);
      return { displayIntervalMs: displayIntervalMs, expectedMs: expectedMs };
    }

    function demoteOneStep(superSevere) {
      var td = currentTierDesc();
      if (superSevere && superSevereSkipTier && isMobile && !tierLocked && tierIndex < maxAutoTierIndex) {
        applyTierIndex(tierIndex + 1, tiers[tierIndex + 1].entryScale, 'demote_super_severe');
        return;
      }
      if (scaleLocked) return;

      var lowerScale = nextLowerScaleInTier(td, renderScale);
      if (lowerScale !== null) {
        applyScaleValue(lowerScale, 'demote_scale');
        return;
      }
      // 現在ティアの下限スケールに到達済み
      var canDemoteTier = !tierLocked && tierIndex < maxAutoTierIndex
        && (isMobile || desktopTierDemote || superSevere);
      if (canDemoteTier) {
        applyTierIndex(tierIndex + 1, tiers[tierIndex + 1].entryScale, 'demote_tier');
        return;
      }
      if (td.allowCap30 && !perfCap30 && canUseCap30) {
        perfCap30 = true;
        expectedMs = computeExpectedFrameMs(displayIntervalMs, true);
        schedulePerfSave();
        notifyChange('perfCap30');
      }
    }

    function promoteOneStep(reason) {
      var td = currentTierDesc();
      if (!scaleLocked) {
        var higherScale = nextHigherScaleInTier(td, renderScale);
        if (higherScale !== null) {
          applyScaleValue(higherScale, reason || 'recover_scale');
          return true;
        }
      }
      if (!tierLocked && tierIndex > minAutoTierIndex) {
        var upIdx = tierIndex - 1;
        applyTierIndex(upIdx, tiers[upIdx].scaleMax, reason || 'recover_tier');
        return true;
      }
      return false;
    }

    function updateAdaptive(measuredMs, ctx) {
      var o = ctx || {};
      var nowMs = Number.isFinite(o.nowMs) ? o.nowMs : getNow();
      // クールダウンは resting・スキップ・ロック中も含め毎フレーム消化する
      if (recoverCooldown > 0) recoverCooldown--;
      var isResting = (o.resting !== undefined) ? !!o.resting : resting;
      if (o.benchActive) {
        return { changed: false, dropped: false, recovered: false, tier: currentTierDesc().tier, renderScale: renderScale, perfCap30: perfCap30 };
      }
      if (isResting || o.sheetOpen) {
        fastFrames = 0;
        slowScore = 0;
        severeFrames = 0;
        return { changed: false, dropped: false, recovered: false, tier: currentTierDesc().tier, renderScale: renderScale, perfCap30: perfCap30 };
      }
      if (adaptiveSkipFrames > 0) {
        adaptiveSkipFrames--;
        slowScore = 0;
        severeFrames = 0;
        return { changed: false, dropped: false, recovered: false, tier: currentTierDesc().tier, renderScale: renderScale, perfCap30: perfCap30 };
      }
      if ((o.targetFps !== undefined && o.targetFps !== 60) || o.interacted === false) {
        return { changed: false, dropped: false, recovered: false, tier: currentTierDesc().tier, renderScale: renderScale, perfCap30: perfCap30 };
      }
      if (isManualLocked()) {
        slowScore = 0;
        severeFrames = 0;
        fastFrames = 0;
        return { changed: false, dropped: false, recovered: false, tier: currentTierDesc().tier, renderScale: renderScale, perfCap30: perfCap30 };
      }
      if (scaleLocked && tierLocked) {
        tickPerfSave();
        return { changed: false, dropped: false, recovered: false, tier: currentTierDesc().tier, renderScale: renderScale, perfCap30: perfCap30 };
      }

      var ms = Number(measuredMs);
      if (!Number.isFinite(ms)) {
        return { changed: false, dropped: false, recovered: false, tier: currentTierDesc().tier, renderScale: renderScale, perfCap30: perfCap30 };
      }

      var td = currentTierDesc();
      var exp = computeExpectedFrameMs(displayIntervalMs, false);
      var fastTh = Math.max(exp * td.fastMultiplier, td.fastFloorMs);
      var slowFloor = td.slowFloorMs;
      var severeTh = td.severeMs > 0 ? td.severeMs : (slowFloor >= 37.0 ? 52.0 : 48.0);
      var heavyTh = td.heavyMs > 0 ? td.heavyMs : (slowFloor > 0 ? slowFloor : 30.0);
      var mildTh = Math.max(exp * td.slowMultiplier, slowFloor);

      if (ms > severeTh) {
        severeFrames++;
        slowScore += slowWeightSevere;
        fastFrames = 0;
        lastSlowPerf = nowMs;
      } else if (ms > heavyTh) {
        severeFrames = 0;
        slowScore += slowWeightHeavy;
        fastFrames = Math.max(0, fastFrames - fastSlowPenalty);
        lastSlowPerf = nowMs;
      } else if (slowFloor <= 0 && ms > mildTh) {
        severeFrames = 0;
        slowScore += slowWeightMild;
        fastFrames = Math.max(0, fastFrames - fastSlowPenalty);
        lastSlowPerf = nowMs;
      } else if (ms < fastTh) {
        severeFrames = 0;
        slowScore = Math.max(0, slowScore - 1);
        fastFrames++;
      } else {
        // 中間帯（30fps 安定帯等）は降格もピンポン昇格もさせず自然減衰させる
        severeFrames = 0;
        slowScore = Math.max(0, slowScore - 1);
        fastFrames = Math.max(0, fastFrames - 1);
      }

      if (slowScore >= slowBudget || (severeStreakLimit > 0 && severeFrames >= severeStreakLimit)) {
        var superSevere = severeStreakLimit > 0 && severeFrames >= severeStreakLimit;
        slowScore = 0;
        severeFrames = 0;
        var prevIdx = tierIndex;
        var prevScale = renderScale;
        var prevCap30 = perfCap30;
        demoteOneStep(superSevere);
        var dropped = (tierIndex !== prevIdx || renderScale !== prevScale || perfCap30 !== prevCap30);
        if (dropped) {
          recoverCooldown = recoverBackoff;
          recoverBackoff = Math.min(recoverMax, recoverBackoff * 2);
          idleStepUpArmed = true;
          recentDropCount++;
          lastDropPerf = nowMs;
          fastFrames = 0;
          adaptiveSkipFrames = Math.max(adaptiveSkipFrames, resizeSkipFrames);
        }
        return {
          changed: dropped,
          dropped: dropped,
          recovered: false,
          tier: currentTierDesc().tier,
          renderScale: renderScale,
          perfCap30: perfCap30,
        };
      }

      // 回数制限なしの昇格（25F 安定 + クールダウン消化 + 指数バックオフ半減）
      if (fastFrames >= fastStreakLimit && recoverCooldown === 0) {
        var recovered = promoteOneStep('recover');
        if (recovered) {
          fastFrames = 0;
          slowScore = 0;
          recoverCooldown = recoverBase;
          recoverBackoff = Math.max(recoverBase, Math.floor(recoverBackoff / 2));
          recentDropCount = Math.max(0, recentDropCount - 1);
          lastStepUpPerf = nowMs;
          adaptiveSkipFrames = Math.max(adaptiveSkipFrames, resizeSkipFrames);
          return {
            changed: true,
            dropped: false,
            recovered: true,
            tier: currentTierDesc().tier,
            renderScale: renderScale,
            perfCap30: perfCap30,
          };
        }
      }

      tickPerfSave();
      return {
        changed: false,
        dropped: false,
        recovered: false,
        tier: currentTierDesc().tier,
        renderScale: renderScale,
        perfCap30: perfCap30,
      };
    }

    // 待機自動昇格（armed による 1 段試し戻し・waitingMode による連続待機放置昇格の両方に対応）
    function tryIdleStepUp(nowMs, ctx) {
      var o = ctx || {};
      if (isManualLocked() || o.benchActive || o.hidden || o.isPracticing || o.sheetOpen) return false;
      var t = Number.isFinite(nowMs) ? nowMs : getNow();

      if (o.waitingMode) {
        var delayMs = computeIdleStepUpDelayMs(recentDropCount, idleStepUpBackoffMs);
        var origins = [
          lastInputPerf,
          lastSlowPerf,
          lastStepUpPerf,
          lastDropPerf,
          o.lastSheetClosePerf,
          o.lastPracticeStopPerf,
          o.lastVisiblePerf,
        ];
        var latestOrigin = 0;
        for (var i = 0; i < origins.length; i++) {
          var v = Number(origins[i]);
          if (Number.isFinite(v) && v > latestOrigin) latestOrigin = v;
        }
        if ((t - latestOrigin) < delayMs) return false;
      } else if (!idleStepUpArmed && !o.force) {
        return false;
      }

      if (perfCap30 && !scaleLocked && !tierLocked) {
        perfCap30 = false;
        cap30GoodFrames = 0;
        cap30RetryCount++;
        expectedMs = computeExpectedFrameMs(displayIntervalMs, currentTierDesc().want30);
        adaptiveSkipFrames = Math.max(adaptiveSkipFrames, resizeSkipFrames);
        idleStepUpArmed = false;
        lastStepUpPerf = t;
        schedulePerfSave();
        notifyChange('idle_step_up_cap30');
        return true;
      }
      if (promoteOneStep('idle_step_up')) {
        idleStepUpArmed = false;
        lastStepUpPerf = t;
        adaptiveSkipFrames = Math.max(adaptiveSkipFrames, resizeSkipFrames);
        return true;
      }
      return false;
    }

    // 静止継続時間を計測し、idleResetMs 以上でバックオフ初期化＋1 段試し戻しを実行する
    function trackRestingIdle(isResting, nowMs, ctx) {
      resting = !!isResting;
      if (!resting) {
        restingSincePerf = 0;
        return false;
      }
      var t = Number.isFinite(nowMs) ? nowMs : getNow();
      if (!restingSincePerf) {
        restingSincePerf = t;
        return false;
      }
      if ((t - restingSincePerf) >= idleResetMs) {
        resetBackoffState();
        return tryIdleStepUp(t, ctx);
      }
      return false;
    }

    // perfCap30 固定中に連続 60 良フレームで 60fps 計測モードへ復帰する
    function updateCap30Recovery(measuredMs, ctx) {
      var o = ctx || {};
      if (!perfCap30) {
        cap30GoodFrames = 0;
        return false;
      }
      var isResting = (o.resting !== undefined) ? !!o.resting : resting;
      if (!canUseCap30 || isResting || isManualLocked() || scaleLocked || tierLocked || adaptiveSkipFrames > 0) {
        cap30GoodFrames = 0;
        return false;
      }
      var ms = Number(measuredMs);
      var drawWorkMs = Number.isFinite(o.drawWorkMs) ? o.drawWorkMs : 0;
      var goodElapsed = Number.isFinite(o.goodElapsedMs) ? o.goodElapsedMs : cap30GoodElapsedMs;
      var goodWork = Number.isFinite(o.goodWorkMs) ? o.goodWorkMs : cap30GoodWorkMs;
      if (Number.isFinite(ms) && ms <= goodElapsed && drawWorkMs <= goodWork) {
        cap30GoodFrames++;
      } else {
        cap30GoodFrames = 0;
      }
      if (cap30GoodFrames >= cap30RecoverFrames) {
        perfCap30 = false;
        cap30GoodFrames = 0;
        cap30RetryCount++;
        slowScore = 0;
        severeFrames = 0;
        fastFrames = 0;
        recoverCooldown = recoverBase;
        recoverBackoff = Math.max(recoverBase, Math.floor(recoverBackoff / 2));
        adaptiveSkipFrames = Math.max(adaptiveSkipFrames, resizeSkipFrames);
        expectedMs = computeExpectedFrameMs(displayIntervalMs, currentTierDesc().want30);
        schedulePerfSave();
        notifyChange('cap30_recover');
        return true;
      }
      return false;
    }

    function enterSleep(nowMs) {
      loopSleeping = true;
      loopSleepStartPerf = Number.isFinite(nowMs) ? nowMs : getNow();
      return true;
    }

    function wakeLoop(fromUser, nowMs) {
      var t = Number.isFinite(nowMs) ? nowMs : getNow();
      var wasSleeping = loopSleeping;
      var wakingFromRest = resting || wasSleeping;
      var sleepIdleMs = 0;
      if (loopSleeping) {
        loopSleeping = false;
        sleepIdleMs = loopSleepStartPerf ? Math.max(0, t - loopSleepStartPerf) : 0;
        loopSleepStartPerf = 0;
      }
      if (wakingFromRest) {
        adaptiveSkipFrames = Math.max(adaptiveSkipFrames, wakeSkipFrames);
        slowScore = 0;
        severeFrames = 0;
        cap30GoodFrames = 0;
        fastFrames = 0;
        restingSincePerf = 0;
        resting = false;
      }
      var steppedUp = false;
      if (wasSleeping && sleepIdleMs >= idleResetMs) {
        resetBackoffState();
        if (!fromUser) {
          steppedUp = tryIdleStepUp(t);
        }
      }
      return { wasSleeping: wasSleeping, sleepIdleMs: sleepIdleMs, steppedUp: steppedUp };
    }

    function markUserInput(nowMs) {
      var t = Number.isFinite(nowMs) ? nowMs : getNow();
      lastInputPerf = t;
      var res = wakeLoop(true, t);
      idleStepUpArmed = true;
      return res;
    }

    function markSkipFrames(count) {
      var n = Math.round(Number(count));
      if (Number.isFinite(n) && n > 0) {
        adaptiveSkipFrames = Math.max(adaptiveSkipFrames, n);
      }
    }

    function consumeDirty() {
      var snap = {
        dirty: qualityDirty || sizeDirty,
        qualityDirty: qualityDirty,
        sizeDirty: sizeDirty,
      };
      qualityDirty = false;
      sizeDirty = false;
      return snap;
    }

    return {
      getState: getState,
      initFromCache: initFromCache,
      saveCache: saveCache,
      resetPerfProfile: resetPerfProfile,
      setScale: setScale,
      setQualityTier: setQualityTier,
      setManualPreset: setManualPreset,
      getManualPreset: getManualPreset,
      updateDisplay: updateDisplay,
      updateAdaptive: updateAdaptive,
      trackRestingIdle: trackRestingIdle,
      tryIdleStepUp: tryIdleStepUp,
      updateCap30Recovery: updateCap30Recovery,
      enterSleep: enterSleep,
      wakeLoop: wakeLoop,
      markUserInput: markUserInput,
      markSkipFrames: markSkipFrames,
      tickPerfSave: tickPerfSave,
      consumeDirty: consumeDirty,
    };
  }

  var api = {
    FRAME_CAP_30FPS_MS: FRAME_CAP_30FPS_MS,
    FRAME_CAP_60FPS_MS: FRAME_CAP_60FPS_MS,
    HIGH_REFRESH_MAX_DISPLAY_MS: HIGH_REFRESH_MAX_DISPLAY_MS,
    DEFAULT_SYNC_SIZE_DEBOUNCE_MS: DEFAULT_SYNC_SIZE_DEBOUNCE_MS,
    DEFAULT_SYNC_SIZE_SMALL_HEIGHT_PX: DEFAULT_SYNC_SIZE_SMALL_HEIGHT_PX,
    DEFAULT_PERF_TTL_MS: DEFAULT_PERF_TTL_MS,
    DEFAULT_PERF_TTL_STRONG_MS: DEFAULT_PERF_TTL_STRONG_MS,
    DEFAULT_RECOVER_BASE: DEFAULT_RECOVER_BASE,
    DEFAULT_RECOVER_MAX: DEFAULT_RECOVER_MAX,
    DEFAULT_IDLE_RESET_MS: DEFAULT_IDLE_RESET_MS,
    DEFAULT_CAP30_RECOVER_FRAMES: DEFAULT_CAP30_RECOVER_FRAMES,
    updateDisplayInterval: updateDisplayInterval,
    computeExpectedFrameMs: computeExpectedFrameMs,
    computeFrameCapIntervalMs: computeFrameCapIntervalMs,
    computeInstantFps: computeInstantFps,
    shouldDebounceSyncSize: shouldDebounceSyncSize,
    computeIdleStepUpDelayMs: computeIdleStepUpDelayMs,
    loadPerfProfile: loadPerfProfile,
    savePerfProfile: savePerfProfile,
    clearPerfProfile: clearPerfProfile,
    createDrsController: createDrsController,
  };

  if (root) {
    root.Blood3DHost = root.Blood3DHost || {};
    root.Blood3DHost.drs = api;
  }
  if (typeof module !== 'undefined' && module.exports) {
    module.exports = api;
  }
})(typeof globalThis !== 'undefined' ? globalThis : (typeof window !== 'undefined' ? window : this));
