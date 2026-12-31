// Blood 3D 共通ホスト: 診断 HUD・ベンチ計測・自動テスト契約モジュール
// ブラウザへインライン展開時は globalThis.Blood3DHost.diag へ自己登録し、
// Node.js から require() した場合は公開 API オブジェクトをそのまま返す。
(function (root) {
  'use strict';

  const DEFAULT_READONLY_TEST_KEYS = Object.freeze([
    'stats',
    'errors',
    'getPowerState',
    'getGyroState',
    'getBgmState',
    'getSyncState',
    'getStoreSnapshot',
    'getRawPcm',
    'soundSummary',
    'sfxHistory',
  ]);

  // ---------------------------------------------------------------------------
  // 純粋関数（Node 単体テストから直接検証可能）
  // ---------------------------------------------------------------------------

  // URL オブジェクトがローカル / RFC1918 プライベート LAN の http(s) か判定する
  function isLocalOrLanHttpUrl(u) {
    if (!u) return false;
    if (u.protocol !== 'http:' && u.protocol !== 'https:') return false;
    if (u.username || u.password) return false;
    const host = String(u.hostname || '').toLowerCase();
    if (host === 'localhost' || host === '::1' || host === '[::1]') return true;
    const m = /^(\d{1,3})\.(\d{1,3})\.(\d{1,3})\.(\d{1,3})$/.exec(host);
    if (!m) return false;
    const o0 = Number(m[1]);
    const o1 = Number(m[2]);
    const o2 = Number(m[3]);
    const o3 = Number(m[4]);
    if (o0 > 255 || o1 > 255 || o2 > 255 || o3 > 255) return false;
    if (o0 === 127 && o1 === 0 && o2 === 0 && o3 === 1) return true;
    if (o0 === 192 && o1 === 168) return true;
    if (o0 === 10) return true;
    if (o0 === 172 && o1 >= 16 && o1 <= 31) return true;
    return false;
  }

  // 自動計測レポートの POST 先可否判定（ローカル / LAN の http(s) のみ許可）
  function canPostAutotestReport(rawEndpoint, currentOrigin) {
    try {
      if (typeof rawEndpoint !== 'string') return false;
      const trimmed = rawEndpoint.trim();
      if (!trimmed) return false;

      let baseOrigin = undefined;
      if (currentOrigin !== undefined && currentOrigin !== null && String(currentOrigin).trim() !== '') {
        const origUrl = new URL(String(currentOrigin).trim());
        if (!isLocalOrLanHttpUrl(origUrl)) return false;
        baseOrigin = origUrl.origin;
      }

      const targetUrl = baseOrigin ? new URL(trimmed, baseOrigin) : new URL(trimmed);
      return isLocalOrLanHttpUrl(targetUrl);
    } catch (_) {
      return false;
    }
  }

  // ベンチ計測サンプル（ms 配列、または { elapsedMs/frameMs, cpuMs } 配列）を集計する
  function summarizeBenchSamples(samples, cpuSamples) {
    const list = Array.isArray(samples) ? samples : [];
    const nums = [];
    const cpus = [];

    for (let i = 0; i < list.length; i++) {
      const item = list[i];
      if (item && typeof item === 'object') {
        const v = Number(item.frameMs !== undefined ? item.frameMs : item.elapsedMs);
        if (Number.isFinite(v) && v >= 0) nums.push(v);
        if (item.cpuMs !== undefined) {
          const c = Number(item.cpuMs);
          if (Number.isFinite(c) && c >= 0) cpus.push(c);
        }
      } else {
        const v = Number(item);
        if (Number.isFinite(v) && v >= 0) nums.push(v);
      }
    }

    if (Array.isArray(cpuSamples)) {
      for (let i = 0; i < cpuSamples.length; i++) {
        const c = Number(cpuSamples[i]);
        if (Number.isFinite(c) && c >= 0) cpus.push(c);
      }
    }

    const sorted = nums.slice().sort((a, b) => a - b);
    const n = sorted.length;
    let sum = 0;
    const hist = { le18: 0, b19_24: 0, b25_30: 0, b31_36: 0, gt36: 0 };
    for (let i = 0; i < n; i++) {
      const v = sorted[i];
      sum += v;
      if (v <= 18) hist.le18++;
      else if (v <= 24) hist.b19_24++;
      else if (v <= 30) hist.b25_30++;
      else if (v <= 36) hist.b31_36++;
      else hist.gt36++;
    }

    const pick = (p) => (n ? sorted[Math.min(n - 1, Math.max(0, Math.ceil(n * p) - 1))] : 0);
    const avgRaw = n ? (sum / n) : 0;
    const maxRaw = n ? sorted[n - 1] : 0;

    let cpuSum = 0;
    let cpuMax = 0;
    for (let i = 0; i < cpus.length; i++) {
      cpuSum += cpus[i];
      if (cpus[i] > cpuMax) cpuMax = cpus[i];
    }

    const p50 = +pick(0.5).toFixed(2);
    return {
      count: n,
      frames: n,
      minMs: n ? +sorted[0].toFixed(2) : 0,
      avgMs: n ? +avgRaw.toFixed(2) : 0,
      medianMs: p50,
      p50Ms: p50,
      p95Ms: +pick(0.95).toFixed(2),
      maxMs: n ? +maxRaw.toFixed(2) : 0,
      fpsAvg: (n > 0 && avgRaw > 0) ? +(1000 / avgRaw).toFixed(1) : 0,
      fpsMin: (n > 0 && maxRaw > 0) ? +(1000 / maxRaw).toFixed(1) : 0,
      cpuAvgMs: cpus.length ? +(cpuSum / cpus.length).toFixed(2) : 0,
      cpuMaxMs: cpus.length ? +cpuMax.toFixed(2) : 0,
      hist,
    };
  }

  // 診断 HUD 用の標準テキスト行配列を生成する
  function formatStandardDiagLines(snapshot, extraLines) {
    const s = snapshot || {};
    const num = (v, fb) => {
      const n = Number(v);
      return Number.isFinite(n) ? n : fb;
    };

    const fps = num(s.fps, 0).toFixed(1);
    const worstMs = num(s.worstMs !== undefined ? s.worstMs : s.worstFrameMs, 0).toFixed(1);
    const cpuMs = num(s.cpuMs, 0).toFixed(2);
    const renW = Math.round(num(s.renW, 0));
    const renH = Math.round(num(s.renH, 0));
    const outW = Math.round(num(s.outW, 0));
    const outH = Math.round(num(s.outH, 0));
    const scale = num(s.renderScale !== undefined ? s.renderScale : s.scale, 1).toFixed(2);

    const tierRaw = s.qualityTier !== undefined ? s.qualityTier : s.tier;
    const tierTag = (typeof s.tierLabel === 'string' && s.tierLabel)
      ? s.tierLabel
      : (tierRaw !== undefined && tierRaw !== null ? ('T' + tierRaw) : 'T-');
    const lockTag = s.tierLocked ? ' (lock)' : '';
    const modeTag = s.isMobile ? 'mobile' : 'desktop';

    const targetFps = Math.round(num(s.targetFps, 60));
    const capTag = targetFps + 'fps' + (s.perfCap30 ? '(perf)' : '');
    const expectPart = Number.isFinite(Number(s.expectedMs))
      ? (' | Expect: ' + Number(s.expectedMs).toFixed(1) + 'ms')
      : '';
    const hdrFmt = s.activeHdrFmt !== undefined ? s.activeHdrFmt : s.hdrFmt;
    const samplesPart = Number.isFinite(Number(s.activeSamples)) ? (' ' + Math.round(Number(s.activeSamples)) + 'x') : '';
    const fboPart = hdrFmt ? (' | FBO: ' + hdrFmt + samplesPart) : '';
    const drawCalls = Math.round(num(s.drawCalls, 0));

    const dprPart = (Number.isFinite(Number(s.appliedDpr)) && Number.isFinite(Number(s.baseDpr)))
      ? (' DPR ' + Number(s.appliedDpr).toFixed(2) + '/' + Number(s.baseDpr).toFixed(2))
      : '';

    const restTag = s.resting ? 'YES' : 'NO';
    const sleepPart = s.loopSleeping ? ' (sleep)' : '';
    const audioReady = Math.round(num(s.audioReady, 0));
    const audioTotal = Math.round(num(s.audioTotal, 0));
    const audioState = s.audioState ? String(s.audioState) : 'idle';
    const audioPeak = num(s.audioPeak, 0).toFixed(3);
    const errPart = Number.isFinite(Number(s.errorCount)) ? (' | ERR:' + Math.round(Number(s.errorCount))) : '';

    const lines = [
      'FPS: ' + fps + ' | ' + tierTag + lockTag + ' | ' + modeTag + ' | Worst: ' + worstMs + 'ms | CPU: ' + cpuMs + 'ms',
      'Res: ' + renW + 'x' + renH + ' / Out: ' + outW + 'x' + outH + ' (scale ' + scale + ')' + dprPart,
      'Cap: ' + capTag + expectPart + fboPart + ' | DC: ' + drawCalls,
      'Rest: ' + restTag + sleepPart + ' | Audio: ' + audioReady + '/' + audioTotal + ' (' + audioState + ') Peak: ' + audioPeak + errPart,
    ];

    if (typeof extraLines === 'string' && extraLines.length > 0) {
      lines.push(extraLines);
    } else if (Array.isArray(extraLines)) {
      for (let i = 0; i < extraLines.length; i++) {
        const line = extraLines[i];
        if (typeof line === 'string' && line.length > 0) lines.push(line);
      }
    }

    return lines;
  }

  // ---------------------------------------------------------------------------
  // window.__appTest 共通ラッパー（操作系メソッド呼び出し前に rAF スリープ解除）
  // ---------------------------------------------------------------------------

  function wrapAppTestMethods(target, onWake, excludeKeys) {
    if (!target || typeof target !== 'object' || typeof onWake !== 'function') return target;
    let excluded;
    if (excludeKeys instanceof Set) {
      excluded = excludeKeys;
    } else if (Array.isArray(excludeKeys)) {
      excluded = new Set(excludeKeys);
    } else {
      excluded = new Set();
    }

    const keys = Object.keys(target);
    for (let i = 0; i < keys.length; i++) {
      const key = keys[i];
      if (excluded.has(key)) continue;
      const desc = Object.getOwnPropertyDescriptor(target, key);
      // getter / setter や書き込み不可プロパティは評価・上書きしない
      if (!desc || !('value' in desc) || typeof desc.value !== 'function' || desc.writable === false) {
        continue;
      }
      const orig = desc.value;
      target[key] = function wrappedAppTestMethod() {
        onWake(key);
        return orig.apply(this, arguments);
      };
    }
    return target;
  }

  // ---------------------------------------------------------------------------
  // ランタイム: createDiagHud(config)
  // ---------------------------------------------------------------------------

  function createDiagHud(config) {
    const cfg = config || {};
    const panelEl = cfg.panelEl || null;
    const textEl = cfg.textEl || null;
    const toggleBtn = cfg.toggleBtn || null;
    const openClass = typeof cfg.openClass === 'string' && cfg.openClass ? cfg.openClass : 'open';
    const updateEvery = Number.isFinite(Number(cfg.updateEvery)) ? Math.max(1, Math.round(Number(cfg.updateEvery))) : 6;
    const getSnapshot = typeof cfg.getSnapshot === 'function' ? cfg.getSnapshot : null;
    const getExtraLines = typeof cfg.getExtraLines === 'function' ? cfg.getExtraLines : null;
    const onToggle = typeof cfg.onToggle === 'function' ? cfg.onToggle : null;
    const fetchImpl = typeof cfg.fetchImpl === 'function'
      ? cfg.fetchImpl
      : (typeof fetch === 'function' ? fetch.bind(root) : null);
    const getCurrentOrigin = typeof cfg.getCurrentOrigin === 'function'
      ? cfg.getCurrentOrigin
      : () => (typeof location !== 'undefined' && location && typeof location.origin === 'string' ? location.origin : '');
    const rafImpl = typeof cfg.requestAnimationFrameImpl === 'function'
      ? cfg.requestAnimationFrameImpl
      : (typeof requestAnimationFrame === 'function'
        ? requestAnimationFrame.bind(root)
        : (cb) => setTimeout(() => cb(nowFn()), 16));
    const nowFn = typeof cfg.now === 'function'
      ? cfg.now
      : () => (typeof performance !== 'undefined' && typeof performance.now === 'function'
        ? performance.now()
        : Date.now());

    let open = !!cfg.initialOpen;
    let immediate = open;
    let frameTick = 0;
    let lastText = '';
    let benchRunning = false;
    let lastBenchResult = null;

    function syncDomOpenState() {
      if (panelEl && panelEl.classList && typeof panelEl.classList.toggle === 'function') {
        panelEl.classList.toggle(openClass, open);
      }
      if (toggleBtn && typeof toggleBtn.setAttribute === 'function') {
        toggleBtn.setAttribute('aria-pressed', open ? 'true' : 'false');
      }
    }

    function isOpen() {
      return open;
    }

    function render(snapshotOverride, extraLinesOverride, force) {
      frameTick++;
      const doForce = !!force;
      if (!open && !doForce) return '';
      if (!doForce && !immediate && updateEvery > 1 && (frameTick % updateEvery) !== 0) {
        return lastText;
      }
      immediate = false;
      const snap = snapshotOverride !== undefined && snapshotOverride !== null
        ? snapshotOverride
        : (getSnapshot ? getSnapshot() : {});
      const extra = extraLinesOverride !== undefined
        ? extraLinesOverride
        : (getExtraLines ? getExtraLines() : null);
      const text = formatStandardDiagLines(snap, extra).join('\n');
      lastText = text;
      if (textEl) textEl.textContent = text;
      return text;
    }

    function setOpen(nextOpen, opts) {
      const o = opts || {};
      const next = !!nextOpen;
      const changed = next !== open;
      open = next;
      if (open) immediate = true;
      syncDomOpenState();
      if (changed && !o.silent && onToggle) {
        try { onToggle(open); } catch (_) {}
      }
      if (open && !o.skipRender && getSnapshot) {
        render(null, null, true);
      }
      return open;
    }

    function toggle(opts) {
      return setOpen(!open, opts);
    }

    async function postReport(rawEndpoint, payload, opts) {
      const o = opts || {};
      const origin = o.currentOrigin !== undefined ? String(o.currentOrigin || '') : getCurrentOrigin();
      const endpointStr = typeof rawEndpoint === 'string' ? rawEndpoint.trim() : '';
      const allowed = canPostAutotestReport(endpointStr, origin);
      if (!allowed) {
        return {
          endpoint: endpointStr,
          origin,
          allowed: false,
          sent: false,
          status: 'skipped(origin)',
        };
      }
      let resolvedUrl = endpointStr;
      try {
        resolvedUrl = origin ? new URL(endpointStr, origin).href : new URL(endpointStr).href;
      } catch (_) {}

      if (!fetchImpl) {
        return {
          endpoint: resolvedUrl,
          origin,
          allowed: true,
          sent: false,
          status: 'no-fetch',
        };
      }

      try {
        const body = typeof payload === 'string' ? payload : JSON.stringify(payload);
        const res = await fetchImpl(resolvedUrl, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body,
        });
        const ok = !!(res && res.ok);
        return {
          endpoint: resolvedUrl,
          origin,
          allowed: true,
          sent: ok,
          status: ok ? 'sent' : ('http ' + (res ? res.status : 0)),
        };
      } catch (_) {
        return {
          endpoint: resolvedUrl,
          origin,
          allowed: true,
          sent: false,
          status: 'failed',
        };
      }
    }

    function nextRaf() {
      return new Promise((resolve) => rafImpl(resolve));
    }

    function formatBenchSummaryText(result, totalStages) {
      const stages = result.stages || [];
      const base = stages[0] || null;
      const lines = [
        'BENCH ' + stages.length + '/' + totalStages + ' stages (' + result.meta.frames + 'f, warm ' + result.meta.warmup + ')',
      ];
      for (let i = 0; i < stages.length; i++) {
        const s = stages[i];
        const delta = base ? (s.avgFrameMs - base.avgFrameMs) : 0;
        const deltaStr = base ? (' ' + (delta >= 0 ? '+' : '') + delta.toFixed(2) + 'ms') : '';
        const resPart = (s.renW && s.renH) ? (' ' + s.renW + 'x' + s.renH) : '';
        const tierPart = (s.qualityTier !== undefined && s.qualityTier !== null) ? (' T' + s.qualityTier) : '';
        lines.push(
          String(s.name).padEnd(16)
          + ' avg=' + s.avgFrameMs.toFixed(2)
          + ' med=' + s.medianFrameMs.toFixed(2)
          + ' p95=' + s.p95FrameMs.toFixed(2)
          + ' cpu=' + s.avgCpuMs.toFixed(2)
          + resPart + tierPart + deltaStr
        );
      }
      return lines.join('\n');
    }

    async function runBench(benchConfig) {
      const bc = benchConfig || {};
      if (benchRunning) return lastBenchResult;
      const stages = Array.isArray(bc.stages) ? bc.stages : [];
      const frames = Math.max(1, Math.min(600, Math.floor(Number(bc.frames) || 30)));
      const warmup = Math.max(0, Math.min(frames, Math.floor(bc.warmup !== undefined ? Number(bc.warmup) : Math.max(2, Math.min(10, Math.floor(frames / 3))))));
      const minMs = Math.max(0, Number(bc.minMs) || 0);
      const maxMs = Math.max(minMs, Number(bc.maxMs) || (minMs > 0 ? Math.max(minMs, 2500) : 0));

      benchRunning = true;
      const result = {
        done: false,
        meta: {},
        stages: [],
        baselineAvgMs: 0,
        baselineP50: 0,
      };
      lastBenchResult = result;

      try {
        for (let idx = 0; idx < stages.length; idx++) {
          const st = stages[idx];
          if (typeof bc.onStageStart === 'function') bc.onStageStart(st, idx, stages.length);
          if (typeof bc.applyStage === 'function') await bc.applyStage(st, idx);

          let prevTs = await nextRaf();
          const samples = [];
          const cpus = [];
          let lastStepInfo = null;
          let measureStart = 0;

          for (let w = 0; w < warmup; w++) {
            const ts = await nextRaf();
            const rawDt = ts - prevTs;
            prevTs = ts;
            const dtMs = (rawDt > 0 && rawDt < 1000) ? rawDt : 16.67;
            if (typeof bc.stepFrame === 'function') {
              lastStepInfo = bc.stepFrame(Math.max(0.001, Math.min(0.25, dtMs * 0.001)), st, true) || lastStepInfo;
            }
          }

          measureStart = nowFn();
          while (true) {
            const ts = await nextRaf();
            const rawDt = ts - prevTs;
            prevTs = ts;
            const dtMs = (rawDt > 0 && rawDt < 1000) ? rawDt : 16.67;
            let stepInfo = null;
            if (typeof bc.stepFrame === 'function') {
              stepInfo = bc.stepFrame(Math.max(0.001, Math.min(0.25, dtMs * 0.001)), st, false) || null;
              if (stepInfo) lastStepInfo = stepInfo;
            }
            samples.push(dtMs);
            if (stepInfo && Number.isFinite(Number(stepInfo.cpuMs))) {
              cpus.push(Number(stepInfo.cpuMs));
            }
            const wall = nowFn() - measureStart;
            if (minMs > 0) {
              if ((wall >= minMs && samples.length >= frames) || (maxMs > 0 && wall >= maxMs)) break;
            } else if (samples.length >= frames) {
              break;
            }
          }

          const stats = summarizeBenchSamples(samples, cpus);
          const extra = (lastStepInfo && typeof lastStepInfo === 'object') ? lastStepInfo : {};
          const stageRecord = Object.assign({}, extra, {
            name: st.name || ('stage_' + idx),
            frames: stats.frames,
            avgFrameMs: stats.avgMs,
            medianFrameMs: stats.medianMs,
            p95FrameMs: stats.p95Ms,
            maxFrameMs: stats.maxMs,
            fpsAvg: stats.fpsAvg,
            avgCpuMs: stats.cpuAvgMs,
            maxCpuMs: stats.cpuMaxMs,
            hist: stats.hist,
          });
          result.stages.push(stageRecord);
          if (typeof bc.onStageEnd === 'function') bc.onStageEnd(stageRecord, idx, stages.length);
        }
      } catch (err) {
        result.error = String(err && err.stack ? err.stack : err);
      } finally {
        if (typeof bc.restore === 'function') {
          try { await bc.restore(); } catch (_) {}
        }
        benchRunning = false;
      }

      const base = result.stages[0] || null;
      result.baselineAvgMs = base ? base.avgFrameMs : 0;
      result.baselineP50 = base ? base.medianFrameMs : 0;
      result.meta = Object.assign(
        {
          timestamp: new Date().toISOString(),
          frames,
          warmup,
          stageNames: stages.map((s, i) => s.name || ('stage_' + i)),
        },
        typeof bc.getMeta === 'function' ? (bc.getMeta() || {}) : {}
      );
      result.done = true;

      if (bc.showInHud !== false && textEl) {
        setOpen(true, { skipRender: true });
        const summaryText = formatBenchSummaryText(result, stages.length);
        lastText = summaryText;
        textEl.textContent = summaryText;
      }

      const postUrl = typeof bc.postUrl === 'string' ? bc.postUrl.trim() : '';
      if (postUrl) {
        result.delivery = await postReport(postUrl, result, { currentOrigin: bc.currentOrigin });
        result.meta.posted = !!(result.delivery && result.delivery.sent);
      }

      lastBenchResult = result;
      return result;
    }

    // 初期状態が open の場合のみ DOM へ反映
    if (open) syncDomOpenState();

    return {
      isOpen,
      setOpen,
      toggle,
      render,
      runBench,
      postReport,
    };
  }

  const api = {
    DEFAULT_READONLY_TEST_KEYS,
    canPostAutotestReport,
    summarizeBenchSamples,
    formatStandardDiagLines,
    wrapAppTestMethods,
    createDiagHud,
  };

  if (root) {
    root.Blood3DHost = root.Blood3DHost || {};
    root.Blood3DHost.diag = api;
  }
  if (typeof module !== 'undefined' && module.exports) {
    module.exports = api;
  }
})(typeof globalThis !== 'undefined' ? globalThis : (typeof window !== 'undefined' ? window : this));
