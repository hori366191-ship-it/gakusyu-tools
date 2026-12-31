// Blood 3D 共通ホスト: Web Audio ＋ オフスレッド Blood PCM 音声合成モジュール
// ブラウザへインライン展開時は globalThis.Blood3DHost.audio へ自己登録し、
// Node.js から require() した場合は公開 API オブジェクトをそのまま返す。
(function (root) {
  'use strict';

  const DEFAULT_SAMPLE_RATE = 48000;
  const DEFAULT_AUDIO_IDLE_MS = 25000;
  const DEFAULT_AUDIO_IDLE_MIN_MS = 500;
  const DEFAULT_AUDIO_IDLE_MAX_MS = 120000;
  const DEFAULT_IDLE_FADE_MS = 220;
  const DEFAULT_REVERB_GATE_MS = 600;
  const DEFAULT_MUTE_SUSPEND_DELAY_MS = 60;
  const DEFAULT_PENDING_TTL_MS = 350;
  const DEFAULT_PENDING_MAX = 16;
  const DEFAULT_WORKER_TIMEOUT_MS = 4500;
  const DEFAULT_STALL_CHECK_MS = 1500;
  const DEFAULT_STALL_THRESHOLD = 2;
  const DEFAULT_SFX_HISTORY_MAX = 400;

  // Safari / iPadOS 無音スイッチ回避用の極小無音 WAV（44 バイト＋2 サンプル）
  const SILENT_WAV_URI = 'data:audio/wav;base64,UklGRigAAABXQVZFZm10IBIAAAABAAEARKwAAIhYAQACABAAAABkYXRhAgAAAAEA';

  // FFI 契約 v1 で WASM 側が参照し得る全 GL / Host インポート名（Worker 内 noop スタブ用）
  const WORKER_ENV_STUB_NAMES = Object.freeze([
    'gl_program',
    'gl_use',
    'gl_floats',
    'gl_bind',
    'gl_mesh',
    'gl_draw',
    'gl_draw_range',
    'gl_image',
    'gl_table',
    'gl_target',
    'gl_bake_target',
    'gl_free',
    'gl_into',
    'gl_resolve',
    'gl_bake_mips',
    'gl_state',
    'gl_full',
    'host_sfx',
    'host_layer',
    'host_status',
  ]);

  // ---------------------------------------------------------------------------
  // 純粋関数（Node 単体テストから直接検証可能）
  // ---------------------------------------------------------------------------

  // URL パラメータ等の生値から無音自動 suspend 時間（ms）を安全に解決する
  function resolveAudioIdleMs(rawVal, defaultMs, minMs, maxMs) {
    const loRaw = (minMs === undefined || minMs === null) ? DEFAULT_AUDIO_IDLE_MIN_MS : Number(minMs);
    const hiRaw = (maxMs === undefined || maxMs === null) ? DEFAULT_AUDIO_IDLE_MAX_MS : Number(maxMs);
    const lo = Number.isFinite(loRaw) ? Math.round(loRaw) : DEFAULT_AUDIO_IDLE_MIN_MS;
    const hi = Number.isFinite(hiRaw) ? Math.max(lo, Math.round(hiRaw)) : Math.max(lo, DEFAULT_AUDIO_IDLE_MAX_MS);
    const defRaw = (defaultMs === undefined || defaultMs === null) ? DEFAULT_AUDIO_IDLE_MS : Number(defaultMs);
    const def = Number.isFinite(defRaw)
      ? Math.max(lo, Math.min(hi, Math.round(defRaw)))
      : Math.max(lo, Math.min(hi, DEFAULT_AUDIO_IDLE_MS));

    if (rawVal === null || rawVal === undefined || typeof rawVal === 'boolean') return def;
    if (typeof rawVal === 'string' && rawVal.trim() === '') return def;
    const n = Number(rawVal);
    if (!Number.isFinite(n)) return def;
    return Math.max(lo, Math.min(hi, Math.round(n)));
  }

  // AudioContext の無音自動 suspend 可否を判定する純粋関数
  function shouldIdleSuspendAudio(params) {
    const s = params || {};
    if (s.muted) return false;
    if (s.acState !== 'running') return false;
    if (s.bgmPlaying || s.externalAudioActive) return false;
    if (s.diagOpen) return false;
    if (s.hidden) return false;
    if (s.alreadySuspended || s.idleSuspended || s.idleSuspending) return false;
    if (s.appBusy) return false;

    const nowMs = Number(s.nowMs !== undefined ? s.nowMs : s.now);
    const idleMs = Number(s.idleMs);
    if (Number.isFinite(nowMs) && Number.isFinite(idleMs) && idleMs > 0) {
      if (s.lastActivityTs !== undefined && s.lastActivityTs !== null) {
        const lastAct = Number(s.lastActivityTs);
        if (Number.isFinite(lastAct) && (nowMs - lastAct) < idleMs) return false;
      }
      if (s.lastInputTs !== undefined && s.lastInputTs !== null) {
        const lastIn = Number(s.lastInputTs);
        if (Number.isFinite(lastIn) && (nowMs - lastIn) < idleMs) return false;
      }
    }
    return true;
  }

  // ---------------------------------------------------------------------------
  // ランタイム: createAudioBridge(config)
  // ---------------------------------------------------------------------------

  function createAudioBridge(config) {
    const cfg = config || {};
    const win = cfg.window || (typeof window !== 'undefined' ? window : root);
    const nav = cfg.navigator || (typeof navigator !== 'undefined' ? navigator : (win && win.navigator) || null);
    const doc = cfg.document || (typeof document !== 'undefined' ? document : (win && win.document) || null);
    const nowFn = typeof cfg.now === 'function'
      ? cfg.now
      : () => (typeof performance !== 'undefined' && typeof performance.now === 'function'
        ? performance.now()
        : Date.now());

    const sampleRate = Number(cfg.sampleRate) > 0 ? Math.round(Number(cfg.sampleRate)) : DEFAULT_SAMPLE_RATE;
    const reverbIrId = Number.isInteger(cfg.reverbIrId) ? cfg.reverbIrId : -1;
    const masterGainValue = Number.isFinite(Number(cfg.masterGain)) ? Number(cfg.masterGain) : 0.92;
    const reverbWetGain = Number.isFinite(Number(cfg.reverbWetGain)) ? Number(cfg.reverbWetGain) : 0.16;
    const bgmGainValue = Number.isFinite(Number(cfg.bgmGain)) ? Number(cfg.bgmGain) : 0.45;
    const compCfg = Object.assign(
      { threshold: -8, knee: 12, ratio: 3.5, attack: 0.003, release: 0.12 },
      cfg.compressor || {}
    );
    const analyserFftSize = Number(cfg.analyserFftSize) >= 32 ? (Number(cfg.analyserFftSize) | 0) : 256;
    const reverbGateMs = Number.isFinite(Number(cfg.reverbGateMs)) ? Math.max(0, Number(cfg.reverbGateMs)) : DEFAULT_REVERB_GATE_MS;
    const idleSuspendMs = Number.isFinite(Number(cfg.idleSuspendMs))
      ? Math.max(DEFAULT_AUDIO_IDLE_MIN_MS, Math.round(Number(cfg.idleSuspendMs)))
      : DEFAULT_AUDIO_IDLE_MS;
    const idleFadeMs = Number.isFinite(Number(cfg.idleFadeMs))
      ? Math.max(0, Math.round(Number(cfg.idleFadeMs)))
      : DEFAULT_IDLE_FADE_MS;
    const muteSuspendDelayMs = Number.isFinite(Number(cfg.muteSuspendDelayMs))
      ? Math.max(0, Math.round(Number(cfg.muteSuspendDelayMs)))
      : DEFAULT_MUTE_SUSPEND_DELAY_MS;
    const pendingTtlMs = Number.isFinite(Number(cfg.pendingTtlMs)) ? Math.max(0, Number(cfg.pendingTtlMs)) : DEFAULT_PENDING_TTL_MS;
    const pendingMax = Number.isFinite(Number(cfg.pendingMax)) ? Math.max(1, Math.round(Number(cfg.pendingMax))) : DEFAULT_PENDING_MAX;
    const workerTimeoutMs = Number.isFinite(Number(cfg.workerTimeoutMs))
      ? Math.max(500, Math.round(Number(cfg.workerTimeoutMs)))
      : DEFAULT_WORKER_TIMEOUT_MS;
    const stallCheckIntervalMs = Number.isFinite(Number(cfg.stallCheckIntervalMs))
      ? Math.max(100, Number(cfg.stallCheckIntervalMs))
      : DEFAULT_STALL_CHECK_MS;
    const stallThresholdCount = Number.isFinite(Number(cfg.stallThresholdCount))
      ? Math.max(1, Math.round(Number(cfg.stallThresholdCount)))
      : DEFAULT_STALL_THRESHOLD;
    const sfxHistoryMax = Number.isFinite(Number(cfg.sfxHistoryMax))
      ? Math.max(0, Math.round(Number(cfg.sfxHistoryMax)))
      : DEFAULT_SFX_HISTORY_MAX;
    const testToneSoundId = Number.isInteger(cfg.testToneSoundId) ? cfg.testToneSoundId : -1;
    const extraWorkerEnvImports = Array.isArray(cfg.extraWorkerEnvImports)
      ? cfg.extraWorkerEnvImports.map((s) => String(s || '').trim()).filter(Boolean)
      : [];

    const getWasmExports = typeof cfg.getWasmExports === 'function' ? cfg.getWasmExports : () => null;
    const getMemory = typeof cfg.getMemory === 'function'
      ? cfg.getMemory
      : () => {
        const ex = getWasmExports();
        return ex ? ex.memory : null;
      };
    const isBusyFn = typeof cfg.isBusy === 'function' ? cfg.isBusy : () => false;
    const isDiagOpenFn = typeof cfg.isDiagOpen === 'function' ? cfg.isDiagOpen : () => false;
    const isHiddenFn = typeof cfg.isHidden === 'function'
      ? cfg.isHidden
      : () => !!(doc && doc.hidden);
    const isInteractedFn = typeof cfg.isInteracted === 'function' ? cfg.isInteracted : null;
    const getLastInputTs = typeof cfg.getLastInputTs === 'function' ? cfg.getLastInputTs : null;
    const isExternalAudioActive = typeof cfg.isExternalAudioActive === 'function'
      ? cfg.isExternalAudioActive
      : () => false;
    const onBeforeRebuild = typeof cfg.onBeforeRebuild === 'function' ? cfg.onBeforeRebuild : null;
    const onAfterRebuild = typeof cfg.onAfterRebuild === 'function' ? cfg.onAfterRebuild : null;
    const onMuteChange = typeof cfg.onMuteChange === 'function' ? cfg.onMuteChange : null;
    const onVisibilityPause = typeof cfg.onVisibilityPause === 'function' ? cfg.onVisibilityPause : null;
    const onVisibilityResume = typeof cfg.onVisibilityResume === 'function' ? cfg.onVisibilityResume : null;
    const onPcmReady = typeof cfg.onPcmReady === 'function' ? cfg.onPcmReady : null;
    const onSfx = typeof cfg.onSfx === 'function' ? cfg.onSfx : null;

    // 常駐ループ音レイヤー定義（例: app18 の歯車駆動音）を正規化
    const layers = Object.create(null);
    const layerList = [];
    if (Array.isArray(cfg.loopLayers)) {
      for (let i = 0; i < cfg.loopLayers.length; i++) {
        const raw = cfg.loopLayers[i];
        if (!raw || typeof raw !== 'object') continue;
        const id = raw.id >>> 0;
        const entry = {
          id,
          soundId: raw.soundId >>> 0,
          target: Number.isFinite(Number(raw.initialGain)) ? Number(raw.initialGain) : 0.0,
          maxGain: Number.isFinite(Number(raw.maxGain)) ? Math.max(0, Number(raw.maxGain)) : 1.0,
          activeThreshold: Number.isFinite(Number(raw.activeThreshold)) ? Math.max(0, Number(raw.activeThreshold)) : 0.03,
          smoothingSec: Number.isFinite(Number(raw.smoothingSec)) ? Math.max(0.001, Number(raw.smoothingSec)) : 0.08,
          node: null,
          gainNode: null,
        };
        layers[id] = entry;
        layerList.push(entry);
      }
    }

    const state = {
      ac: null,
      master: null,
      sfxBus: null,
      bgmBus: null,
      dryGain: null,
      convolver: null,
      wetGain: null,
      comp: null,
      analyser: null,
      analyserBuf: new Float32Array(analyserFftSize),
      layers,
      muted: !!cfg.initialMuted,
      peak: 0,
      ready: 0,
      total: Number(cfg.totalSounds) > 0 ? Math.round(Number(cfg.totalSounds)) : 14,
      lastSfx: -1,
      rawPcm: [],
      buffers: [],
      pending: [],
      sfxHistory: [],
      safariUnlocked: false,
      reverbConnected: false,
      analyserConnected: false,
      idleSuspended: false,
      idleSuspending: false,
      lastActivityTs: nowFn(),
      lastCheckTime: -1,
      lastCheckPerf: 0,
      stuckCount: 0,
      lastAcTime: -1,
    };

    // wakeSafariAudio() の同時多重起動のみ抑止する実行中ガード
    let safariUnlocking = false;
    let safariUnlockSeq = 0;
    // 非ジェスチャ経路での ac.resume() 多重発火を防ぐ inFlight ガード（ユーザージェスチャ時はバイパス可）
    let resumeInFlight = null;
    let resumeInFlightAc = null;
    let interacted = false;
    let idleCheckTimer = 0;
    let idleFadeTimer = 0;
    let reverbGateTimer = 0;
    let muteSuspendTimer = 0;
    let activeWorker = null;
    let activeWorkerUrl = '';
    let activeWorkerTimeout = 0;

    function getInteracted() {
      return isInteractedFn ? !!isInteractedFn() : interacted;
    }

    function setGainTarget(gainParam, value, ac, timeConstant) {
      if (!gainParam) return;
      try {
        if (typeof gainParam.setTargetAtTime === 'function' && ac) {
          gainParam.setTargetAtTime(value, ac.currentTime, timeConstant);
        } else {
          gainParam.value = value;
        }
      } catch (_) {
        try { gainParam.value = value; } catch (_) {}
      }
    }

    // Safari / iPadOS 無音バグ回避用の極小無音 WAV を再生する（resolve 時のみ解禁確定、失敗時は再試行可）
    function wakeSafariAudio() {
      if (state.safariUnlocked || safariUnlocking) return;
      const AudioCtor = cfg.AudioCtor || (win && win.Audio);
      if (typeof AudioCtor !== 'function') return;
      safariUnlocking = true;
      const seq = ++safariUnlockSeq;
      try {
        const a = new AudioCtor(SILENT_WAV_URI);
        a.volume = 0.001;
        a.playsInline = true;
        const p = a.play();
        if (p && typeof p.then === 'function') {
          p.then(
            () => {
              if (safariUnlockSeq === seq) safariUnlocking = false;
              state.safariUnlocked = true;
            },
            () => {
              if (safariUnlockSeq === seq) safariUnlocking = false;
            }
          );
        } else {
          if (safariUnlockSeq === seq) safariUnlocking = false;
          state.safariUnlocked = true;
        }
      } catch (_) {
        if (safariUnlockSeq === seq) safariUnlocking = false;
      }
    }

    function pcmToAudioBuffer(ac, f32) {
      const frames = Math.max(1, f32.length >> 1);
      const ab = ac.createBuffer(2, frames, sampleRate);
      const chL = ab.getChannelData(0);
      const chR = ab.getChannelData(1);
      for (let i = 0; i < frames; i++) {
        chL[i] = f32[i * 2];
        chR[i] = f32[i * 2 + 1];
      }
      return ab;
    }

    function bindReverbIfReady() {
      if (reverbIrId < 0 || !state.ac || !state.convolver) return;
      const irBuf = state.buffers[reverbIrId];
      if (irBuf && state.convolver.buffer !== irBuf) {
        try { state.convolver.buffer = irBuf; } catch (_) {}
      }
    }

    function startLoopLayersIfReady() {
      const ac = state.ac;
      if (!ac || layerList.length === 0) return;
      for (let i = 0; i < layerList.length; i++) {
        const layer = layerList[i];
        if (layer.node || !layer.gainNode) continue;
        const buf = state.buffers[layer.soundId];
        if (!buf) continue;
        try {
          const src = ac.createBufferSource();
          src.buffer = buf;
          src.loop = true;
          src.connect(layer.gainNode);
          src.start();
          layer.node = src;
        } catch (_) {}
      }
    }

    function stopAllLoopLayers() {
      for (let i = 0; i < layerList.length; i++) {
        const layer = layerList[i];
        if (layer.node) {
          try { layer.node.stop(); } catch (_) {}
          try { layer.node.disconnect(); } catch (_) {}
          layer.node = null;
        }
        layer.gainNode = null;
      }
    }

    // -------------------------------------------------------------------------
    // 省電力ゲート（Convolver 入力切断・Analyser オンデマンド接続・無音 suspend）
    // -------------------------------------------------------------------------

    function closeReverbGate() {
      if (reverbGateTimer) {
        clearTimeout(reverbGateTimer);
        reverbGateTimer = 0;
      }
      if (state.reverbConnected && state.sfxBus && state.convolver) {
        try {
          state.sfxBus.disconnect(state.convolver);
        } catch (_) {
          // 引数付き disconnect 非対応環境向けのフォールバック
          try {
            state.sfxBus.disconnect();
            if (state.dryGain) state.sfxBus.connect(state.dryGain);
          } catch (_) {}
        }
      }
      state.reverbConnected = false;
    }

    function openReverbGate() {
      const ac = state.ac;
      if (!ac || !state.sfxBus || !state.convolver) return;
      if (!state.reverbConnected) {
        try {
          state.sfxBus.connect(state.convolver);
          state.reverbConnected = true;
        } catch (_) {}
      }
      if (state.reverbConnected && reverbGateMs > 0) {
        if (reverbGateTimer) clearTimeout(reverbGateTimer);
        reverbGateTimer = setTimeout(() => {
          reverbGateTimer = 0;
          closeReverbGate();
        }, reverbGateMs);
      }
    }

    // 診断 HUD 表示時のみ AnalyserNode を接続する（通常時は comp -> destination 直結）
    function syncAnalyser(enable) {
      const ac = state.ac;
      const comp = state.comp;
      const analyser = state.analyser;
      if (!ac || !comp) return false;
      const want = !!(enable && analyser);
      if (want === state.analyserConnected) return state.analyserConnected;
      try { comp.disconnect(); } catch (_) {}
      if (analyser) {
        try { analyser.disconnect(); } catch (_) {}
      }
      try {
        if (want) {
          comp.connect(analyser);
          analyser.connect(ac.destination);
          state.analyserConnected = true;
        } else {
          comp.connect(ac.destination);
          state.analyserConnected = false;
          state.peak = 0;
        }
      } catch (_) {
        state.analyserConnected = false;
        state.peak = 0;
        try { comp.connect(ac.destination); } catch (_) {}
      }
      return state.analyserConnected;
    }

    function restoreMasterGain() {
      if (!state.ac || !state.master) return;
      setGainTarget(state.master.gain, state.muted ? 0.0 : masterGainValue, state.ac, 0.015);
    }

    function clearIdleSuspendTimer() {
      if (idleCheckTimer) {
        clearTimeout(idleCheckTimer);
        idleCheckTimer = 0;
      }
      if (idleFadeTimer) {
        clearTimeout(idleFadeTimer);
        idleFadeTimer = 0;
      }
      state.idleSuspending = false;
    }

    function scheduleIdleSuspend() {
      if (idleCheckTimer) {
        clearTimeout(idleCheckTimer);
        idleCheckTimer = 0;
      }
      if (state.muted || !state.ac || state.idleSuspended || state.idleSuspending) return;
      let wait = idleSuspendMs;
      if (getLastInputTs) {
        const now = nowFn();
        const remainAct = idleSuspendMs - (now - state.lastActivityTs);
        const remainIn = idleSuspendMs - (now - getLastInputTs());
        wait = Math.max(250, Math.min(idleSuspendMs, Math.max(remainAct, remainIn)));
      }
      idleCheckTimer = setTimeout(() => {
        idleCheckTimer = 0;
        const suspended = tryIdleSuspend();
        if (!suspended && !state.muted && state.ac && state.ac.state === 'running' && !state.idleSuspended && !state.idleSuspending) {
          if (isBusyFn()) {
            idleCheckTimer = setTimeout(() => {
              idleCheckTimer = 0;
              tryIdleSuspend();
            }, 1000);
          } else if (getLastInputTs) {
            scheduleIdleSuspend();
          }
        }
      }, wait);
    }

    function buildIdleSuspendParams(overrides) {
      const now = nowFn();
      const base = {
        muted: state.muted,
        acState: state.ac ? state.ac.state : 'idle',
        bgmPlaying: !!isExternalAudioActive(),
        externalAudioActive: !!isExternalAudioActive(),
        diagOpen: !!isDiagOpenFn(),
        hidden: !!isHiddenFn(),
        alreadySuspended: state.idleSuspended,
        idleSuspended: state.idleSuspended,
        idleSuspending: state.idleSuspending,
        appBusy: !!isBusyFn(),
      };
      if (getLastInputTs) {
        base.nowMs = now;
        base.idleMs = idleSuspendMs;
        base.lastActivityTs = state.lastActivityTs;
        base.lastInputTs = getLastInputTs();
      }
      return overrides ? Object.assign(base, overrides) : base;
    }

    function executeContextSuspend(ac) {
      state.idleSuspended = true;
      state.stuckCount = 0;
      try {
        const p = ac.suspend();
        if (p && typeof p.catch === 'function') {
          p.catch(() => {
            state.idleSuspended = false;
            restoreMasterGain();
          });
        }
      } catch (_) {
        state.idleSuspended = false;
        restoreMasterGain();
      }
    }

    function tryIdleSuspend() {
      if (!shouldIdleSuspendAudio(buildIdleSuspendParams())) return false;
      const ac = state.ac;
      if (!ac) return false;
      closeReverbGate();
      if (idleFadeMs <= 0) {
        executeContextSuspend(ac);
        return true;
      }
      state.idleSuspending = true;
      if (state.master) {
        setGainTarget(state.master.gain, 0.0, ac, 0.06);
      }
      if (idleFadeTimer) clearTimeout(idleFadeTimer);
      idleFadeTimer = setTimeout(() => {
        idleFadeTimer = 0;
        state.idleSuspending = false;
        const ac2 = state.ac;
        if (!ac2 || ac2.state !== 'running') return;
        if (!shouldIdleSuspendAudio(buildIdleSuspendParams({ idleSuspending: false }))) {
          restoreMasterGain();
          scheduleIdleSuspend();
          return;
        }
        executeContextSuspend(ac2);
      }, idleFadeMs);
      return true;
    }

    function touchActivity() {
      state.lastActivityTs = nowFn();
      if (state.idleSuspending) {
        state.idleSuspending = false;
        if (idleFadeTimer) {
          clearTimeout(idleFadeTimer);
          idleFadeTimer = 0;
        }
        restoreMasterGain();
      }
      if (state.ac && state.ac.state === 'running') {
        state.idleSuspended = false;
      }
      if (state.ac && !state.muted) {
        scheduleIdleSuspend();
      }
    }

    function resumeFromIdle() {
      if (state.idleSuspending) {
        state.idleSuspending = false;
        if (idleFadeTimer) {
          clearTimeout(idleFadeTimer);
          idleFadeTimer = 0;
        }
      }
      state.idleSuspended = false;
      restoreMasterGain();
      state.lastActivityTs = nowFn();
      scheduleIdleSuspend();
    }

    // ac.resume() を実行する
    // 非ジェスチャ経路では同一 AC で進行中の多重発火を抑止し、
    // ユーザージェスチャ経路では永久 pending の既存 Promise にブロックされず必ず同期で新規発行する
    function resumeAudioContext(ac, fromUserGesture) {
      if (!ac || ac.state === 'closed') return Promise.resolve();
      if (ac.state === 'running') return Promise.resolve();
      if (!fromUserGesture && resumeInFlight && resumeInFlightAc === ac) return resumeInFlight;
      state.lastAcTime = -1;
      state.stuckCount = 0;
      let tracked = null;
      try {
        const p = ac.resume();
        if (p && typeof p.then === 'function') {
          tracked = p.then(
            () => {
              if (resumeInFlight === tracked) {
                resumeInFlight = null;
                resumeInFlightAc = null;
              }
              if (state.ac === ac && !state.muted) restoreMasterGain();
            },
            () => {
              if (resumeInFlight === tracked) {
                resumeInFlight = null;
                resumeInFlightAc = null;
              }
            }
          );
          resumeInFlight = tracked;
          resumeInFlightAc = ac;
          return tracked;
        }
        if (resumeInFlightAc === ac) {
          resumeInFlight = null;
          resumeInFlightAc = null;
        }
      } catch (_) {
        resumeInFlight = null;
        resumeInFlightAc = null;
      }
      return Promise.resolve();
    }

    // -------------------------------------------------------------------------
    // オーディオグラフ構築・再生成（外部 BGM フック統合）
    // -------------------------------------------------------------------------

    function syncBuffersToContext() {
      const ac = state.ac;
      if (!ac) return;
      for (let i = 0; i < state.rawPcm.length; i++) {
        if (state.rawPcm[i] && !state.buffers[i]) {
          state.buffers[i] = pcmToAudioBuffer(ac, state.rawPcm[i]);
        }
      }
      bindReverbIfReady();
      startLoopLayersIfReady();
      consumePendingSfx();
    }

    function buildAudioGraph(forceRebuild) {
      const oldAc = state.ac;
      const isRebuild = !!(oldAc && (forceRebuild || oldAc.state === 'closed'));
      if (isRebuild) {
        closeReverbGate();
        clearIdleSuspendTimer();
        if (muteSuspendTimer) {
          clearTimeout(muteSuspendTimer);
          muteSuspendTimer = 0;
        }
        resumeInFlight = null;
        resumeInFlightAc = null;
        safariUnlocking = false;
        safariUnlockSeq++;
        state.idleSuspended = false;
        state.idleSuspending = false;
        state.analyserConnected = false;
        if (onBeforeRebuild) {
          try { onBeforeRebuild(oldAc, state); } catch (_) {}
        }
        stopAllLoopLayers();
        try { oldAc.close(); } catch (_) {}
        state.ac = null;
        state.buffers = [];
      }

      if (!state.ac) {
        const AC = cfg.AudioContextCtor || (win && (win.AudioContext || win.webkitAudioContext));
        if (typeof AC !== 'function') return null;
        let ac = null;
        try {
          ac = new AC({ sampleRate });
        } catch (_) {
          ac = new AC();
        }

        const master = ac.createGain();
        master.gain.value = state.muted ? 0.0 : masterGainValue;

        const sfxBus = ac.createGain();
        sfxBus.gain.value = 1.0;

        const bgmBus = ac.createGain();
        bgmBus.gain.value = bgmGainValue;

        const dryGain = ac.createGain();
        dryGain.gain.value = 1.0;

        const convolver = ac.createConvolver();
        const wetGain = ac.createGain();
        wetGain.gain.value = reverbWetGain;

        const comp = ac.createDynamicsCompressor();
        comp.threshold.value = compCfg.threshold;
        comp.knee.value = compCfg.knee;
        comp.ratio.value = compCfg.ratio;
        comp.attack.value = compCfg.attack;
        comp.release.value = compCfg.release;

        const analyser = typeof ac.createAnalyser === 'function' ? ac.createAnalyser() : null;
        if (analyser) analyser.fftSize = analyserFftSize;

        // SFX 乾声は常時接続、Convolver は無音時切断（SFX 発火時のみゲートを開く）
        sfxBus.connect(dryGain);
        dryGain.connect(master);
        convolver.connect(wetGain);
        wetGain.connect(master);
        // 外部 BGM バス（app19 ジムノペディ等）をマスターへ接続
        bgmBus.connect(master);

        // 常駐ループ音レイヤー用 GainNode を構築
        for (let i = 0; i < layerList.length; i++) {
          const layer = layerList[i];
          const lg = ac.createGain();
          lg.gain.value = layer.target;
          lg.connect(master);
          layer.gainNode = lg;
          layer.node = null;
        }

        master.connect(comp);

        state.ac = ac;
        state.master = master;
        state.sfxBus = sfxBus;
        state.bgmBus = bgmBus;
        state.dryGain = dryGain;
        state.convolver = convolver;
        state.wetGain = wetGain;
        state.comp = comp;
        state.analyser = analyser;
        state.reverbConnected = false;
        state.analyserConnected = false;
        state.idleSuspended = false;
        state.idleSuspending = false;
        state.lastCheckTime = ac.currentTime;
        state.lastAcTime = ac.currentTime;
        state.lastCheckPerf = nowFn();
        state.stuckCount = 0;
        state.lastActivityTs = nowFn();

        // 診断 HUD 表示時のみ Analyser を挿入、通常時は comp -> destination 直結
        if (isDiagOpenFn() && analyser) {
          try {
            comp.connect(analyser);
            analyser.connect(ac.destination);
            state.analyserConnected = true;
          } catch (_) {
            state.analyserConnected = false;
            try { comp.connect(ac.destination); } catch (_) {}
          }
        } else {
          try { comp.connect(ac.destination); } catch (_) {}
          state.analyserConnected = false;
        }

        syncBuffersToContext();

        if (isRebuild && onAfterRebuild) {
          try { onAfterRebuild(ac, bgmBus, state); } catch (_) {}
        }
        if (!state.muted) scheduleIdleSuspend();
      } else {
        syncBuffersToContext();
      }

      return state.ac;
    }

    function ensureAudio() {
      interacted = true;
      // すでに 'playback' なら連打時の不要な代入を避け、未設定や OS/タブ復帰で戻った場合のみ再設定する
      try {
        if (nav && nav.audioSession && nav.audioSession.type !== 'playback') {
          nav.audioSession.type = 'playback';
        }
      } catch (_) {}

      wakeSafariAudio();

      let ac = state.ac;
      let needRestoreGain = false;
      if (ac && ac.state === 'closed') {
        ac = buildAudioGraph(true);
        needRestoreGain = true;
      } else if (!ac) {
        ac = buildAudioGraph(false);
        needRestoreGain = true;
      }
      if (!ac) return null;

      let resumedFromIdle = false;
      if (state.idleSuspending || state.idleSuspended) {
        resumeFromIdle();
        resumedFromIdle = true;
        needRestoreGain = false;
      }

      if (!state.muted && (ac.state === 'suspended' || ac.state === 'interrupted')) {
        if (muteSuspendTimer) {
          clearTimeout(muteSuspendTimer);
          muteSuspendTimer = 0;
        }
        if (!resumedFromIdle) needRestoreGain = true;
        resumeAudioContext(ac, true);
      }

      // すでに running かつ非休止の通常タップでは不要な setTargetAtTime を呼ばない
      if (needRestoreGain) {
        restoreMasterGain();
      }
      touchActivity();
      return state.ac;
    }

    // -------------------------------------------------------------------------
    // SFX 発音・未到着 PCM キュー・レイヤー制御・ミュート・テスト音
    // -------------------------------------------------------------------------

    function consumePendingSfx(onlyId) {
      if (!state.pending.length) return;
      const now = nowFn();
      const keep = [];
      const play = [];
      for (let i = 0; i < state.pending.length; i++) {
        const p = state.pending[i];
        if (now - p.at > pendingTtlMs) continue;
        const ready = !!state.buffers[p.id];
        if (ready && (onlyId === undefined || p.id === onlyId)) play.push(p);
        else keep.push(p);
      }
      state.pending = keep;
      for (let i = 0; i < play.length; i++) {
        const p = play[i];
        fireSfxNow(p.id, p.gain, p.pan, p.pitch, p.delaySec);
      }
    }

    function fireSfxNow(id, gain, pan, pitch, delaySec) {
      const ac = state.ac;
      const idx = id >>> 0;
      if (state.muted || !ac || ac.state === 'closed') return;
      const buf = state.buffers[idx];
      if (!buf) {
        const now = nowFn();
        while (state.pending.length > 0 && now - state.pending[0].at > pendingTtlMs) {
          state.pending.shift();
        }
        if (state.pending.length >= pendingMax) state.pending.shift();
        state.pending.push({ id: idx, gain, pan, pitch, delaySec: delaySec || 0, at: now });
        return;
      }
      openReverbGate();
      touchActivity();
      try {
        const src = ac.createBufferSource();
        src.buffer = buf;
        src.playbackRate.value = Math.max(0.5, Math.min(2.0, pitch || 1.0));
        const g = ac.createGain();
        g.gain.value = Math.max(0.0, Math.min(1.5, gain !== undefined ? gain : 0.8));
        src.connect(g);
        if (typeof ac.createStereoPanner === 'function') {
          const p = ac.createStereoPanner();
          p.pan.value = Math.max(-1.0, Math.min(1.0, pan || 0.0));
          g.connect(p);
          p.connect(state.sfxBus);
        } else {
          g.connect(state.sfxBus);
        }
        const dSec = Number(delaySec) || 0;
        const when = dSec > 0 ? ac.currentTime + dSec : 0;
        src.start(when);
      } catch (_) {}
    }

    function playSfx(id, gain, pan, pitch, delaySec) {
      const idx = id >>> 0;
      state.lastSfx = idx;
      if (sfxHistoryMax > 0) {
        if (state.sfxHistory.length >= sfxHistoryMax) state.sfxHistory.shift();
        state.sfxHistory.push(idx);
      }
      if (onSfx) {
        try { onSfx(idx, gain, pan, pitch, delaySec || 0); } catch (_) {}
      }
      if (state.muted) return;
      if (!state.ac || state.ac.state === 'closed') ensureAudio();
      const ac = state.ac;
      if (!ac || ac.state === 'closed') return;
      openReverbGate();
      if (ac.state === 'suspended' || ac.state === 'interrupted') {
        resumeFromIdle();
        restoreMasterGain();
        resumeAudioContext(ac, false).then(() => {
          if (state.ac === ac && !state.muted) fireSfxNow(idx, gain, pan, pitch, delaySec || 0);
        });
        return;
      }
      if (ac.state === 'running') {
        fireSfxNow(idx, gain, pan, pitch, delaySec || 0);
        return;
      }
      ensureAudio();
      if (state.ac && state.ac.state === 'running') {
        fireSfxNow(idx, gain, pan, pitch, delaySec || 0);
      }
    }

    function setLayerGain(id, gain) {
      const layer = layers[id >>> 0];
      if (!layer) return;
      const g = Math.max(0.0, Math.min(layer.maxGain, Number(gain) || 0.0));
      layer.target = g;
      if (state.ac && layer.gainNode) {
        setGainTarget(layer.gainNode.gain, g, state.ac, layer.smoothingSec);
      }
      if (g > layer.activeThreshold) touchActivity();
    }

    function setMuted(nextMuted, opts) {
      const o = opts || {};
      state.muted = !!nextMuted;
      if (muteSuspendTimer) {
        clearTimeout(muteSuspendTimer);
        muteSuspendTimer = 0;
      }
      clearIdleSuspendTimer();
      state.idleSuspended = false;

      if (state.muted) {
        closeReverbGate();
        if (state.ac && state.master) {
          setGainTarget(state.master.gain, 0.0, state.ac, 0.015);
        }
        muteSuspendTimer = setTimeout(() => {
          muteSuspendTimer = 0;
          if (state.muted && state.ac && state.ac.state === 'running') {
            try {
              const p = state.ac.suspend();
              if (p && typeof p.catch === 'function') p.catch(() => {});
            } catch (_) {}
          }
        }, muteSuspendDelayMs);
      } else {
        if (o.userGesture || state.ac) {
          ensureAudio();
        }
        if (state.ac && state.master) {
          setGainTarget(state.master.gain, masterGainValue, state.ac, 0.015);
        }
      }

      if (onMuteChange) {
        try { onMuteChange(state.muted, o); } catch (_) {}
      }
      return state.muted;
    }

    function isMuted() {
      return !!state.muted;
    }

    function playTestTone() {
      interacted = true;
      const prevInFlight = resumeInFlight;
      ensureAudio();
      if (typeof cfg.onTestTone === 'function') {
        cfg.onTestTone(bridge);
        return;
      }
      const ac = state.ac;
      if (!ac) return;
      const fire = () => {
        if (testToneSoundId >= 0 && state.buffers[testToneSoundId]) {
          playSfx(testToneSoundId, 0.75, 0.0, 1.0, 0);
          return;
        }
        if (typeof ac.createOscillator !== 'function') return;
        try {
          const osc = ac.createOscillator();
          const g = ac.createGain();
          osc.type = 'sine';
          osc.frequency.value = 660;
          if (typeof g.gain.setValueAtTime === 'function' && typeof g.gain.exponentialRampToValueAtTime === 'function') {
            g.gain.setValueAtTime(0.001, ac.currentTime);
            g.gain.exponentialRampToValueAtTime(0.18, ac.currentTime + 0.015);
            g.gain.exponentialRampToValueAtTime(0.0001, ac.currentTime + 0.25);
          } else {
            g.gain.value = 0.18;
          }
          osc.connect(g);
          g.connect(state.master || ac.destination);
          osc.start();
          osc.stop(ac.currentTime + 0.26);
        } catch (_) {}
      };
      if (ac.state === 'suspended' || ac.state === 'interrupted') {
        const p = (resumeInFlight && resumeInFlight !== prevInFlight && resumeInFlightAc === ac)
          ? resumeInFlight
          : resumeAudioContext(ac, true);
        p.then(fire);
      } else {
        fire();
      }
    }

    // -------------------------------------------------------------------------
    // PCM 受信・Worker オフスレッド合成・メインスレッド分割フォールバック
    // -------------------------------------------------------------------------

    function storePcm(id, f32) {
      const idx = id >>> 0;
      if (state.rawPcm[idx]) return;
      if (idx >= state.total) state.total = idx + 1;
      state.rawPcm[idx] = f32;
      state.ready++;
      if (state.ac) {
        state.buffers[idx] = pcmToAudioBuffer(state.ac, f32);
        if (idx === reverbIrId) bindReverbIfReady();
        startLoopLayersIfReady();
        consumePendingSfx(idx);
      }
      if (onPcmReady) {
        try { onPcmReady(idx, state.ready, state.total); } catch (_) {}
      }
    }

    function cleanupWorker() {
      if (activeWorkerTimeout) {
        clearTimeout(activeWorkerTimeout);
        activeWorkerTimeout = 0;
      }
      if (activeWorker) {
        try { activeWorker.terminate(); } catch (_) {}
        activeWorker = null;
      }
      if (activeWorkerUrl) {
        try {
          if (typeof URL !== 'undefined' && typeof URL.revokeObjectURL === 'function') {
            URL.revokeObjectURL(activeWorkerUrl);
          }
        } catch (_) {}
        activeWorkerUrl = '';
      }
    }

    function startMainThreadPcmFallback() {
      let nextId = 0;
      function step() {
        const ex = getWasmExports();
        if (ex && typeof ex.app_sound_count === 'function') {
          const tot = ex.app_sound_count() >>> 0;
          if (tot > 0) state.total = tot;
        }
        while (nextId < state.total && state.rawPcm[nextId]) nextId++;
        if (nextId >= state.total) return;
        if (ex && typeof ex.app_sound === 'function') {
          try { ex.app_sound(nextId); } catch (_) {}
        }
        nextId++;
        if (nextId < state.total) setTimeout(step, 10);
      }
      setTimeout(step, 12);
    }

    function startSynth(wasmBytes) {
      cleanupWorker();
      const WorkerCtor = cfg.WorkerCtor || (win && win.Worker);
      const BlobCtor = cfg.BlobCtor || (win && win.Blob);
      const UrlObj = cfg.URL || (win && win.URL) || (typeof URL !== 'undefined' ? URL : null);
      if (
        !wasmBytes
        || typeof WorkerCtor !== 'function'
        || typeof BlobCtor !== 'function'
        || !UrlObj
        || typeof UrlObj.createObjectURL !== 'function'
      ) {
        startMainThreadPcmFallback();
        return;
      }

      const stubNames = WORKER_ENV_STUB_NAMES.concat(extraWorkerEnvImports);
      const workerSrc = [
        'self.onmessage = async (e) => {',
        '  try {',
        '    const data = e.data || {};',
        '    const bytes = data.bytes;',
        '    const stubs = Array.isArray(data.stubs) ? data.stubs : [];',
        '    const fallbackTotal = (data.fallbackTotal >>> 0) || 14;',
        '    let mem = null;',
        '    const noop = () => 0;',
        '    const env = {};',
        '    for (let i = 0; i < stubs.length; i++) {',
        '      const name = String(stubs[i] || "");',
        '      if (name) env[name] = noop;',
        '    }',
        '    env.host_pcm = (id, ptr, lenOrFrames, ch) => {',
        '      if (!mem) return;',
        '      const rawOff = ptr >>> 0;',
        '      const byteOff = rawOff - (rawOff & 3);',
        '      const n0 = lenOrFrames >>> 0;',
        '      const channels = (ch !== undefined && (ch >>> 0) > 0) ? (ch >>> 0) : 0;',
        '      const floatLen = channels > 0 ? (n0 * channels) : n0;',
        '      const view = new Float32Array(mem.buffer, byteOff, floatLen);',
        '      let copy;',
        '      if (channels === 1) {',
        '        copy = new Float32Array(n0 * 2);',
        '        for (let i = 0; i < n0; i++) {',
        '          copy[i * 2] = view[i];',
        '          copy[i * 2 + 1] = view[i];',
        '        }',
        '      } else {',
        '        copy = new Float32Array(view);',
        '      }',
        '      self.postMessage({ type: "pcm", id: id >>> 0, buf: copy.buffer }, [copy.buffer]);',
        '    };',
        '    const { instance } = await WebAssembly.instantiate(bytes, { env });',
        '    const ex = instance.exports;',
        '    mem = ex.memory;',
        '    if (typeof ex.__wasm_call_ctors === "function") ex.__wasm_call_ctors();',
        '    const total = typeof ex.app_sound_count === "function" ? (ex.app_sound_count() >>> 0) : fallbackTotal;',
        '    self.postMessage({ type: "meta", total });',
        '    for (let i = 0; i < total; i++) {',
        '      if (typeof ex.app_sound === "function") ex.app_sound(i);',
        '    }',
        '    self.postMessage({ type: "done" });',
        '  } catch (err) {',
        '    self.postMessage({ type: "err", msg: String(err) });',
        '  }',
        '};',
      ].join('\n');

      let settled = false;
      activeWorkerTimeout = setTimeout(() => {
        if (!settled && state.ready < state.total) {
          settled = true;
          cleanupWorker();
          startMainThreadPcmFallback();
        }
      }, workerTimeoutMs);

      try {
        const blob = new BlobCtor([workerSrc], { type: 'application/javascript' });
        activeWorkerUrl = UrlObj.createObjectURL(blob);
        const worker = new WorkerCtor(activeWorkerUrl);
        activeWorker = worker;
        worker.onmessage = (ev) => {
          const d = (ev && ev.data) || {};
          if (d.type === 'meta' && d.total > 0) {
            state.total = d.total >>> 0;
          } else if (d.type === 'pcm' && d.buf) {
            storePcm(d.id, new Float32Array(d.buf));
          } else if (d.type === 'done') {
            settled = true;
            cleanupWorker();
          } else if (d.type === 'err') {
            if (!settled) {
              settled = true;
              cleanupWorker();
              startMainThreadPcmFallback();
            }
          }
        };
        worker.onerror = () => {
          if (!settled) {
            settled = true;
            cleanupWorker();
            startMainThreadPcmFallback();
          }
        };
        const bytesCopy = wasmBytes instanceof Uint8Array
          ? wasmBytes.slice(0)
          : new Uint8Array(wasmBytes).slice(0);
        worker.postMessage(
          { bytes: bytesCopy, stubs: stubNames, fallbackTotal: state.total },
          [bytesCopy.buffer]
        );
      } catch (_) {
        settled = true;
        cleanupWorker();
        startMainThreadPcmFallback();
      }
    }

    // -------------------------------------------------------------------------
    // 可視切替・テレメトリ監視（ピーク計測＋currentTime 停滞再生成）
    // -------------------------------------------------------------------------

    function onVisibilityChange(hidden) {
      const isHidden = !!hidden;
      if (isHidden) {
        clearIdleSuspendTimer();
        closeReverbGate();
        if (muteSuspendTimer) {
          clearTimeout(muteSuspendTimer);
          muteSuspendTimer = 0;
        }
        if (onVisibilityPause) {
          try { onVisibilityPause(state); } catch (_) {}
        }
        if (state.ac && state.ac.state === 'running') {
          try {
            const p = state.ac.suspend();
            if (p && typeof p.catch === 'function') p.catch(() => {});
          } catch (_) {}
        }
      } else {
        if (
          !state.muted
          && state.ac
          && (state.ac.state === 'suspended' || state.ac.state === 'interrupted')
          && !state.idleSuspended
        ) {
          resumeAudioContext(state.ac, false);
        }
        if (onVisibilityResume) {
          try { onVisibilityResume(state); } catch (_) {}
        }
        if (!state.muted && state.ac) {
          scheduleIdleSuspend();
        }
      }
    }

    function pollTelemetry(nowPerf) {
      const ac = state.ac;
      if (!ac) return;
      const nowMs = Number.isFinite(Number(nowPerf)) ? Number(nowPerf) : nowFn();

      if (ac.state === 'running' && state.analyser && (state.analyserConnected || isDiagOpenFn())) {
        try {
          state.analyser.getFloatTimeDomainData(state.analyserBuf);
          let pk = 0;
          for (let i = 0; i < state.analyserBuf.length; i++) {
            const a = Math.abs(state.analyserBuf[i]);
            if (a > pk) pk = a;
          }
          state.peak = Math.max(pk, state.peak * 0.90);
        } catch (_) {}
      }

      // running のまま currentTime が進まないブラウザ停滞を検知して再生成する
      if (
        ac.state === 'running'
        && !state.idleSuspended
        && !state.idleSuspending
        && !state.muted
        && !isHiddenFn()
        && (nowMs - state.lastCheckPerf) >= stallCheckIntervalMs
      ) {
        if (ac.currentTime <= state.lastCheckTime + 0.001) {
          state.stuckCount++;
          if (state.stuckCount >= stallThresholdCount && getInteracted()) {
            const rebuilt = buildAudioGraph(true);
            if (rebuilt && !state.muted) resumeAudioContext(rebuilt, false);
            return;
          }
        } else {
          state.stuckCount = 0;
        }
        state.lastCheckTime = ac.currentTime;
        state.lastAcTime = ac.currentTime;
        state.lastCheckPerf = nowMs;
      }
    }

    function getTelemetry() {
      return {
        ready: state.ready,
        total: state.total,
        state: state.ac ? state.ac.state : 'idle',
        currentTime: state.ac ? state.ac.currentTime : 0,
        peak: state.peak,
        muted: state.muted,
        lastSfx: state.lastSfx,
        analyserConnected: !!state.analyserConnected,
        reverbConnected: !!state.reverbConnected,
        idleSuspended: !!state.idleSuspended,
        idleSuspending: !!state.idleSuspending,
        hasBgmBus: !!state.bgmBus,
        bgmBusGain: state.bgmBus ? state.bgmBus.gain.value : 0,
        externalAudioActive: !!isExternalAudioActive(),
      };
    }

    function dispose() {
      cleanupWorker();
      closeReverbGate();
      clearIdleSuspendTimer();
      if (muteSuspendTimer) {
        clearTimeout(muteSuspendTimer);
        muteSuspendTimer = 0;
      }
      resumeInFlight = null;
      resumeInFlightAc = null;
      safariUnlocking = false;
      safariUnlockSeq++;
      stopAllLoopLayers();
      if (state.ac) {
        try { state.ac.close(); } catch (_) {}
        state.ac = null;
      }
    }

    // WASM へ渡す音声ホストインポート（FFI 契約 v1）
    const imports = {
      host_pcm(id, ptr, lenOrFrames, ch) {
        const mem = getMemory();
        if (!mem || !mem.buffer) return;
        const rawOff = ptr >>> 0;
        const byteOff = rawOff - (rawOff & 3);
        const n0 = lenOrFrames >>> 0;
        const channels = (ch !== undefined && (ch >>> 0) > 0) ? (ch >>> 0) : 0;
        const floatLen = channels > 0 ? (n0 * channels) : n0;
        const view = new Float32Array(mem.buffer, byteOff, floatLen);
        let copy;
        if (channels === 1) {
          copy = new Float32Array(n0 * 2);
          for (let i = 0; i < n0; i++) {
            copy[i * 2] = view[i];
            copy[i * 2 + 1] = view[i];
          }
        } else {
          copy = new Float32Array(view);
        }
        storePcm(id >>> 0, copy);
      },
      host_sfx(id, gain, pan, pitch) {
        playSfx(id >>> 0, gain, pan, pitch, 0);
      },
      host_layer(id, gain) {
        setLayerGain(id >>> 0, gain);
      },
    };

    const bridge = {
      imports,
      state,
      startSynth,
      ensureAudio,
      rebuildAudioGraph: () => buildAudioGraph(true),
      storePcm,
      playSfx,
      setLayerGain,
      setMuted,
      isMuted,
      playTestTone,
      touchActivity,
      clearIdleSuspendTimer,
      scheduleIdleSuspend,
      tryIdleSuspend,
      syncAnalyser,
      onVisibilityChange,
      pollTelemetry,
      getTelemetry,
      dispose,
    };

    return bridge;
  }

  const api = {
    DEFAULT_SAMPLE_RATE,
    DEFAULT_AUDIO_IDLE_MS,
    DEFAULT_AUDIO_IDLE_MIN_MS,
    DEFAULT_AUDIO_IDLE_MAX_MS,
    DEFAULT_IDLE_FADE_MS,
    DEFAULT_REVERB_GATE_MS,
    SILENT_WAV_URI,
    WORKER_ENV_STUB_NAMES,
    resolveAudioIdleMs,
    shouldIdleSuspendAudio,
    createAudioBridge,
  };

  if (root) {
    root.Blood3DHost = root.Blood3DHost || {};
    root.Blood3DHost.audio = api;
  }
  if (typeof module !== 'undefined' && module.exports) {
    module.exports = api;
  }
})(typeof globalThis !== 'undefined' ? globalThis : (typeof window !== 'undefined' ? window : this));
