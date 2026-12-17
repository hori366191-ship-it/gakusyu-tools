  var REDUCED = !!(window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches);

  /* 拡張フック（空のまま安全に残す） */
  var ENH = {};
  function callENH(name, a, b, c) {
    var fn = ENH && ENH[name];
    if (typeof fn === 'function') {
      try { return fn(a, b, c); } catch (e) { /* noop */ }
    }
    return undefined;
  }

  function clamp(v, a, b) { return v < a ? a : (v > b ? b : v); }
  function lerp(a, b, t) { return a + (b - a) * t; }
  function easeOutCubic(t) { return 1 - Math.pow(1 - t, 3); }
  function easeInOutCubic(t) { return t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2; }
  function rnd(i) { var x = Math.sin(i * 127.1 + 311.7) * 43758.5453; return x - Math.floor(x); }

  /* ================================================================== */
  /* DOM                                                                 */
  /* ================================================================== */
  var appEl = document.querySelector('.app');
  var canvas = document.getElementById('stage');
  var stageBox = document.getElementById('stageBox');
  var ctx = canvas.getContext('2d');
  var subEl = document.getElementById('sub');
  if (document.body) document.body.classList.toggle('no-subtitles', !ENABLE_SUBTITLES);
  var sceneEl = document.getElementById('sceneLabel');
  var playBtn = document.getElementById('play');
  var stagePlay = document.getElementById('stagePlay');
  var stagePlayIcon = document.getElementById('stagePlayIcon');
  var stageFsBtn = document.getElementById('stageFsBtn');
  var stageFsIcon = document.getElementById('stageFsIcon');
  var lastFsBtnAt = 0;
  var prevBtn = document.getElementById('prev');
  var nextBtn = document.getElementById('next');
  var rewindBtn = document.getElementById('rewind5');
  var forwardBtn = document.getElementById('forward5');
  var rateBtn = document.getElementById('rateBtn');
  var fsBtn = document.getElementById('fsBtn');
  var fsSubBtn = document.getElementById('fsSubBtn');
  var backToUnitsBtn = document.getElementById('backToUnits');
  var seekRow = document.getElementById('seekRow');
  var seekRange = document.getElementById('seekRange');
  var seekTime = document.getElementById('seekTime');
  var seekTicks = document.getElementById('seekTicks');
  var seekTip = document.getElementById('seekTip');
  var seekTrack = document.getElementById('seekTrack');
  var startOverlay = document.getElementById('start');
  var endOverlay = document.getElementById('end');
  var endTitleEl = document.getElementById('endTitle');
  var endTextEl = document.getElementById('endText');
  var endSceneCountEl = document.getElementById('endSceneCount');
  var sceneJumpEl = document.getElementById('sceneJump');
  var againBtn = document.getElementById('again');
  var endUnitsBtn = document.getElementById('endUnits');
  var unitCardsEl = document.getElementById('unitCards');
  var fieldFilterEl = document.getElementById('fieldFilter');
  var emptyMsgEl = document.getElementById('emptyMsg');
  var unitTitleEl = document.getElementById('unitTitle');
  var unitShortEl = document.getElementById('unitShort');
  var voiceNote = document.getElementById('voiceNote');
  var promptEl = document.getElementById('prompt');
  var promptTitleEl = document.getElementById('promptTitle');
  var promptHintEl = document.getElementById('promptHint');
  var readoutEl = document.getElementById('readout');
  var continueBtn = document.getElementById('continue');
  var stageSlider = document.getElementById('stageSlider');
  var sliderLabel = document.getElementById('sliderLabel');
  var sliderRange = document.getElementById('sliderRange');
  var sliderValue = document.getElementById('sliderValue');
  var stageControls = document.getElementById('stageControls');
  var stageCenterHud = document.getElementById('stageCenterHud');
  var stageCenterPlay = document.getElementById('stageCenterPlay');
  var stageCenterPlayIcon = document.getElementById('stageCenterPlayIcon');
  var stagePrevBtn = document.getElementById('stagePrevBtn');
  var stageNextBtn = document.getElementById('stageNextBtn');
  var stageTapFb = document.getElementById('stageTapFb');
  var stageSkipFb = document.getElementById('stageSkipFb');
  var stageToast = document.getElementById('stageToast');
  var scriptToggleBtn = document.getElementById('scriptToggleBtn');
  var endScriptBtn = document.getElementById('endScriptBtn');
  var scriptView = document.getElementById('scriptView');

  var view = { w: 0, h: 0, dpr: 1, scale: 1, ox: 0, oy: 0 };
  var paperTex = null;
  var drawErr = null;

  /* ================================================================== */
  /* 状態                                                                */
  /* ================================================================== */
  var EPISODES = [];
  var UNIT = null;
  var EP = null;
  var STEPS = [];
  var SCENE_TOTAL = 1;
  var SCENE_TITLES = {};
  var AUDIO_MS = {};
  var TL = { start: [], total: 0 };
  var idx = 0;
  var elapsed = 0;
  var stepSlot = 6000;
  var stepLimit = 6000;
  var mode = 'idle';
  var waitingDone = false;
  var playRate = 1.0;
  var voiceOn = true;
  var S = { now: 0 };
  var activeField = 'all';
  var drawState = {
    p: 0, elapsed: 0, ms: 0, step: null, stepId: '', stepIndex: 0,
    episode: null, ep: null, total: 1, W: LOGICAL_W, H: LOGICAL_H,
    C: C, FONT: FONT, TITLE_FONT: TITLE_FONT, state: null,
    voiceScale: 1, mode: 'idle'
  };

  var seekDragging = false;

  /* クロスフェード */
  var xfadeCanvas = document.createElement('canvas');
  var xfadeCtx = xfadeCanvas.getContext('2d');
  var xfadeActive = false;
  var xfadeMs = 0;
  var xfadeDur = 360;

  /* ================================================================== */
  /* 音声エンジン（単一 HTMLAudioElement）                                */
  /* ================================================================== */
  var narrationAudio = new Audio();
  narrationAudio.preload = 'auto';
  var speechToken = 0;
  var speechDone = true;
  var speechStarted = false;
  var speechError = false;
  var narrationArmed = false;
  var blobCache = {};
  var blobFetching = {};
  var audioPending = false;
  var audioPendingFrom = 0;
  var AUDIO_PENDING_LIMIT = 2800;

  function nowMs() {
    if (typeof performance !== 'undefined' && performance.now) return performance.now();
    return Date.now();
  }
  function unitVoiceScale() {
    if (typeof APP_CONFIG.voiceScaleOf === 'function') {
      var custom = APP_CONFIG.voiceScaleOf(UNIT, EP);
      if (typeof custom === 'number' && custom > 0) return custom;
    }
    return (EP && typeof EP.voiceScale === 'number' && EP.voiceScale > 0) ? EP.voiceScale : 1;
  }
  function effectivePlayRate() {
    return clamp(playRate / unitVoiceScale(), 0.25, 4);
  }
  function syncNarrationRate() {
    if (!narrationAudio) return;
    try {
      var er = effectivePlayRate();
      if ('preservesPitch' in narrationAudio) narrationAudio.preservesPitch = true;
      if ('webkitPreservesPitch' in narrationAudio) narrationAudio.webkitPreservesPitch = true;
      try { narrationAudio.defaultPlaybackRate = er; } catch (e1) { /* noop */ }
      narrationAudio.playbackRate = er;
    } catch (e) { /* noop */ }
  }
  function narrationUrl(id) {
    var ms = AUDIO_MS[id] || 0;
    if (typeof APP_CONFIG.audioUrl === 'function') return APP_CONFIG.audioUrl(id, ms);
    return './audio/' + encodeURIComponent(id) + '.mp3?v=' + ms;
  }
  function seekableSrcFor(id) {
    return blobCache[id] || null;
  }
  function warmAudio(id) {
    if (!id || !AUDIO_MS[id] || blobCache[id] || blobFetching[id]) return;
    if (typeof fetch !== 'function') return;
    blobFetching[id] = true;
    fetch(narrationUrl(id)).then(function (r) {
      if (!r.ok) throw new Error('http');
      return r.blob();
    }).then(function (b) {
      try { blobCache[id] = URL.createObjectURL(b); } catch (e) { /* noop */ }
    }).catch(function () { /* fallback to direct URL */ }).then(function () {
      blobFetching[id] = false;
    });
  }
  function narrationSrc(st) {
    var id = st && st.id;
    if (!id || !AUDIO_MS[id]) return '';
    return seekableSrcFor(id) || narrationUrl(id);
  }
  function beginAudioPending() {
    audioPending = true;
    audioPendingFrom = nowMs();
  }
  function releaseAudioPending() {
    audioPending = false;
  }
  function stopNarrationAudio() {
    try { narrationAudio.pause(); } catch (e) { /* noop */ }
  }
  function cancelSpeech() {
    speechToken++;
    narrationArmed = false;
    speechDone = true;
    stopNarrationAudio();
    releaseAudioPending();
  }
  function playNarration(st, offsetMs) {
    var token = ++speechToken;
    var offset = Math.max(0, offsetMs || 0);
    speechDone = false;
    speechError = false;
    speechStarted = false;
    if (!voiceOn) { speechDone = true; releaseAudioPending(); return; }
    if (!st || !st.id) { speechError = true; speechDone = true; releaseAudioPending(); return; }
    if (!AUDIO_MS[st.id]) { speechDone = true; releaseAudioPending(); return; }
    var vs = unitVoiceScale() || 1;
    var src = narrationSrc(st);
    if (!src) { speechDone = true; releaseAudioPending(); return; }
    if (narrationAudio.getAttribute('data-src') !== src) {
      narrationAudio.setAttribute('data-src', src);
      narrationAudio.src = src;
    }
    syncNarrationRate();
    beginAudioPending();
    var started = false;
    var startedAt = 0;
    function startPlayback() {
      if (started || token !== speechToken) return;
      started = true;
      speechStarted = true;
      syncNarrationRate();
      try { narrationAudio.currentTime = Math.max(0, (offset / vs) / 1000); } catch (e) { /* noop */ }
      syncNarrationRate();
      var pr = narrationAudio.play();
      if (pr && pr.then) {
        pr.then(function () {
          if (token === speechToken) syncNarrationRate();
        }).catch(function () { /* rejected: handled below */ });
      }
      if (pr && pr.catch) {
        pr.catch(function () {
          if (token === speechToken) {
            speechError = true;
            speechDone = true;
            releaseAudioPending();
          }
        });
      }
    }
    if (narrationAudio.readyState >= 1) {
      startPlayback();
    } else {
      var onMeta = function () {
        narrationAudio.removeEventListener('loadedmetadata', onMeta);
        startPlayback();
      };
      narrationAudio.addEventListener('loadedmetadata', onMeta);
      try { narrationAudio.load(); } catch (e) { /* noop */ }
      window.setTimeout(function () {
        if (token === speechToken && !speechStarted) onMeta();
      }, 350);
    }
    window.setTimeout(function () {
      if (token === speechToken && audioPending) releaseAudioPending();
    }, AUDIO_PENDING_LIMIT);
  }
  narrationAudio.addEventListener('playing', function () { syncNarrationRate(); releaseAudioPending(); });
  narrationAudio.addEventListener('ended', function () { speechDone = true; releaseAudioPending(); });
  narrationAudio.addEventListener('error', function () {
    speechError = true;
    speechDone = true;
    releaseAudioPending();
  });

  function cueMs(st) { return (st && st.voiceAt) ? st.voiceAt * 1000 : 0; }
  function armNarration(st, localMs) {
    narrationArmed = false;
    if (!voiceOn) { releaseAudioPending(); return; }
    var cue = cueMs(st);
    if (localMs + 1 < cue) {
      narrationArmed = true;
      releaseAudioPending();
      return;
    }
    playNarration(st, localMs - cue);
  }
  function updateVoiceNote() {
    if (voiceNote) voiceNote.textContent = '';
  }

  /* ================================================================== */
  /* 字幕データ（ENABLE_SUBTITLES=false でも温存）                        */
  /* ================================================================== */
  var SUB_MAX = 42;
  function sentencesOf(text) {
    var out = [];
    var re = /[^。．.!?！？]+[。．.!?！？]?/g;
    var m;
    while ((m = re.exec(text))) {
      var s = m[0].trim();
      if (s) out.push(s);
    }
    return out.length ? out : [String(text || '').trim()];
  }
  function buildSubs(st, durationMs) {
    var text = (st && st.speech) ? String(st.speech) : '';
    var pieces = [];
    if (!text) return pieces;
    var sents = sentencesOf(text);
    var weightOf = function (s) { return Math.max(1, s.length); };
    var totalW = 0;
    for (var i = 0; i < sents.length; i++) totalW += weightOf(sents[i]);
    if (!(durationMs > 0)) durationMs = 6000;
    var cum = 0;
    for (var k = 0; k < sents.length; k++) {
      var from = Math.round((cum / totalW) * durationMs);
      cum += weightOf(sents[k]);
      var to = Math.round((cum / totalW) * durationMs);
      pieces.push({ from: from, to: to, text: sents[k] });
    }
    return pieces;
  }
  function subtitleFor(st, localMs) {
    if (!st || !st._subs || !st._subs.length) return '';
    var arr = st._subs;
    for (var i = 0; i < arr.length; i++) {
      if (localMs < arr[i].to || i === arr.length - 1) return arr[i].text;
    }
    return '';
  }
  function setSubtitle(str) {
    if (!ENABLE_SUBTITLES || !subEl) return;
    if (subEl.textContent !== str) subEl.textContent = str;
  }

  /* ================================================================== */
  /* Canvas 計測・共通サイズ関数                                           */
  /* ================================================================== */
  function fsAxis() { return 18; }
  function fsNote() { return 19; }
  function fsValue() { return 23; }
  function fsTitle() { return 27; }
  function pillScale() { return 1; }

  function makePaper() {
    if (typeof APP_CONFIG.makePaper === 'function') {
      try { var custom = APP_CONFIG.makePaper(); if (custom) return custom; } catch (e) { /* fall through */ }
    }
    var pc = document.createElement('canvas');
    pc.width = 180;
    pc.height = 180;
    var pctx = pc.getContext('2d');
    for (var i = 0; i < 200; i++) {
      var x = rnd(i * 3.1 + 1) * 180;
      var y = rnd(i * 7.7 + 5) * 180;
      var a = 0.012 + rnd(i * 1.9) * 0.022;
      pctx.fillStyle = (i % 7 === 0) ? 'rgba(217,180,100,' + a + ')' : 'rgba(226,232,240,' + a + ')';
      pctx.fillRect(x, y, 1 + (i % 2), 1);
    }
    for (var j = 0; j < 26; j++) {
      var ly = rnd(j * 5.3 + 9) * 180;
      pctx.strokeStyle = 'rgba(242,239,233,0.018)';
      pctx.beginPath();
      pctx.moveTo(0, ly);
      pctx.lineTo(180, ly + (rnd(j * 2.2) - 0.5) * 4);
      pctx.stroke();
    }
    try { return ctx.createPattern(pc, 'repeat'); } catch (e) { return null; }
  }

  function measure() {
    if (!canvas) return;
    var cssW = canvas.clientWidth || 1280;
    var cssH = canvas.clientHeight || 720;
    var dpr = Math.min(3, window.devicePixelRatio || 1);
    view.w = cssW;
    view.h = cssH;
    view.dpr = dpr;
    view.scale = Math.min(cssW / LOGICAL_W, cssH / LOGICAL_H) || 1;
    view.ox = (cssW - LOGICAL_W * view.scale) / 2;
    view.oy = (cssH - LOGICAL_H * view.scale) / 2;
    var bw = Math.max(1, Math.round(cssW * dpr));
    var bh = Math.max(1, Math.round(cssH * dpr));
    if (canvas.width !== bw) canvas.width = bw;
    if (canvas.height !== bh) canvas.height = bh;
    if (!paperTex) paperTex = makePaper();
  }
  var resizeQueued = false;
  function onResize() {
    if (resizeQueued) return;
    resizeQueued = true;
    window.requestAnimationFrame(function () {
      resizeQueued = false;
      measure();
    });
  }
  window.addEventListener('resize', onResize);
  window.addEventListener('orientationchange', onResize);

  /* ================================================================== */
  /* タイムライン・再生制御                                                */
  /* ================================================================== */
  function sceneTitleOf(sc) {
    var t = SCENE_TITLES;
    if (!t) return '';
    if (Array.isArray(t)) return t[sc - 1] || t[sc] || '';
    return t[sc] || t[String(sc)] || '';
  }
  function isSceneEndStep(st) {
    if (!st || !STEPS || !STEPS.length) return false;
    var k = STEPS.indexOf(st);
    if (k < 0) return false;
    if (k === STEPS.length - 1) return true;
    return !!(STEPS[k + 1] && STEPS[k + 1].scene !== st.scene);
  }
  function slotOf(st) {
    if (!st) return 0;
    var vs = unitVoiceScale();
    if (typeof APP_CONFIG.slotResolver === 'function') {
      var custom = APP_CONFIG.slotResolver(st, {
        audioMs: AUDIO_MS[st.id] || 0,
        voiceScale: vs,
        sceneTotal: SCENE_TOTAL,
        steps: STEPS,
        index: STEPS.indexOf(st),
        isSceneEnd: isSceneEndStep(st)
      });
      if (typeof custom === 'number' && custom > 0) return Math.round(custom);
    }
    var ms = AUDIO_MS[st.id] || (typeof st.ms === 'number' && st.ms > 0 ? st.ms : 6000);
    var padReal = st.interactive ? 360 : (isSceneEndStep(st) ? 1750 : 1050);
    return Math.round(ms * vs + padReal);
  }
  function buildTimeline() {
    TL.start = [];
    var t = 0;
    for (var i = 0; i < STEPS.length; i++) {
      TL.start[i] = t;
      t += slotOf(STEPS[i]);
    }
    TL.total = t;
    if (seekRange) {
      var vs = unitVoiceScale() || 1;
      seekRange.max = (TL.total / 1000 / vs).toFixed(1);
    }
    renderSeekTicks();
  }
  function stepIndexAt(ms) {
    if (!STEPS.length) return -1;
    var found = 0;
    for (var i = 0; i < STEPS.length; i++) {
      if (TL.start[i] <= ms) found = i; else break;
    }
    return found;
  }
  function currentTimelineMs() {
    return (TL.start[idx] || 0) + elapsed;
  }
  function fmtClock(sec) {
    if (!isFinite(sec) || sec < 0) sec = 0;
    var s = Math.floor(sec);
    var m = Math.floor(s / 60);
    var r = s % 60;
    return m + ':' + (r < 10 ? '0' : '') + r;
  }
  function updateSeekUI(ms, force) {
    var vs = unitVoiceScale() || 1;
    var totalMs = TL.total || 0;
    var maxSec = totalMs / 1000 / vs;
    var curSec = Math.max(0, ms) / 1000 / vs;
    if (seekRange) {
      var curMax = parseFloat(seekRange.max);
      if (!(Math.abs(curMax - maxSec) <= 0.06)) seekRange.max = maxSec.toFixed(1);
      if (!seekDragging) {
        if (force || Math.abs(parseFloat(seekRange.value) - curSec) > 0.051) {
          seekRange.value = curSec.toFixed(1);
        }
      }
    }
    var txt = fmtClock(curSec) + ' / ' + fmtClock(maxSec);
    if (seekTime && seekTime.textContent !== txt) seekTime.textContent = txt;
  }
  function renderSeekTicks() {
    if (!seekTicks) return;
    seekTicks.innerHTML = '';
    if (!TL || !TL.total || !STEPS || !STEPS.length) return;
    var prevSc = STEPS[0].scene;
    for (var i = 1; i < STEPS.length; i++) {
      var sc = STEPS[i].scene;
      if (sc === prevSc) continue;
      prevSc = sc;
      var pct = clamp((TL.start[i] / TL.total) * 100, 0.5, 99.5);
      var tick = document.createElement('span');
      tick.className = 'seek__tick';
      tick.style.left = pct.toFixed(2) + '%';
      seekTicks.appendChild(tick);
    }
  }
  function refreshStepTimers(st) {
    stepSlot = slotOf(st);
    stepLimit = stepSlot;
    if (st) st._subs = buildSubs(st, stepSlot);
  }


  /* ---- 再生 UI 同期 ---- */
  var ICON_PLAY = '<path d="M8 5v14l11-7z" fill="currentColor"/>';
  var ICON_PAUSE = '<path d="M6.5 5h4v14h-4zM13.5 5h4v14h-4z" fill="currentColor"/>';
  var ICON_FS_ENTER = '<path d="M5 5h5v2H7v3H5zM14 5h5v5h-2V7h-3zM5 14h2v3h3v2H5zM17 14h2v5h-5v-2h3z" fill="currentColor"/>';
  var ICON_FS_EXIT = '<path d="M7 5h2v4H5V7h2zM15 5h2v2h2v2h-4zM5 15h4v4H7v-2H5zM15 15h4v2h-2v2h-2z" fill="currentColor"/>';

  function syncPlayButtons() {
    if (playBtn) {
      var t = mode === 'playing' ? '一時停止' : (mode === 'paused' ? '再生' : (mode === 'waiting' ? '続ける' : 'はじめる'));
      if (playBtn.textContent !== t) playBtn.textContent = t;
      playBtn.setAttribute('aria-pressed', mode === 'playing' ? 'true' : 'false');
      if (mode === 'waiting') playBtn.setAttribute('aria-label', '解説を続ける');
      else if (playBtn.hasAttribute('aria-label')) playBtn.removeAttribute('aria-label');
    }
    if (stagePlay) {
      var show = (mode === 'playing' || mode === 'paused' || mode === 'waiting');
      if (APP_CONFIG.stagePlayMode === 'waiting-only') show = (mode === 'waiting');
      stagePlay.hidden = !show;
      stagePlay.classList.toggle('is-waiting', mode === 'waiting');
      if (stagePlayIcon) stagePlayIcon.innerHTML = (mode === 'playing') ? ICON_PAUSE : ICON_PLAY;
      var stageLbl = mode === 'playing' ? '一時停止' : (mode === 'waiting' ? '解説を続ける' : '再生');
      stagePlay.setAttribute('aria-label', stageLbl);
      if (mode === 'waiting') stagePlay.setAttribute('title', '解説を続ける');
      else stagePlay.removeAttribute('title');
    }
    if (stageCenterPlay && stageCenterPlayIcon) {
      stageCenterPlayIcon.innerHTML = (mode === 'playing') ? ICON_PAUSE : ICON_PLAY;
      stageCenterPlay.setAttribute('aria-label', mode === 'playing' ? '一時停止' : '再生');
    }
  }
  function syncStageOverlay() {
    if (!stageBox) return;
    var open = (startOverlay && !startOverlay.hidden) || (endOverlay && !endOverlay.hidden);
    stageBox.classList.toggle('overlay-open', !!open);
  }
  function syncFsButtons() {
    var active = isFsActive();
    if (fsBtn) {
      fsBtn.textContent = active ? '全画面終了' : '全画面';
      fsBtn.setAttribute('aria-pressed', active ? 'true' : 'false');
    }
    if (stageFsBtn) {
      stageFsBtn.setAttribute('aria-label', active ? '全画面を終了' : '全画面表示');
      stageFsBtn.hidden = (mode === 'idle' || mode === 'ended') && !active;
    }
    if (stageFsIcon) stageFsIcon.innerHTML = active ? ICON_FS_EXIT : ICON_FS_ENTER;
  }
  function setMode(m) {
    var prevMode = mode;
    mode = m;
    var idle = (m === 'idle');
    document.body.classList.toggle('is-unit-select', idle);
    if (startOverlay) startOverlay.hidden = !idle;
    if (backToUnitsBtn) backToUnitsBtn.hidden = idle;
    if (seekRow) seekRow.hidden = idle;
    var btns = [prevBtn, rewindBtn, playBtn, forwardBtn, nextBtn, rateBtn, fsBtn];
    for (var i = 0; i < btns.length; i++) {
      if (btns[i]) btns[i].hidden = idle;
    }
    if (fsSubBtn) fsSubBtn.hidden = idle || !ENABLE_SUBTITLES;
    if (sceneEl) sceneEl.hidden = idle;
    if (stageFsBtn) stageFsBtn.hidden = (idle || m === 'ended') && !isFsActive();
    if (idle && promptEl) promptEl.hidden = true;
    if (idle) hidePrompt();
    if (voiceNote) voiceNote.hidden = idle;
    syncPlayButtons();
    syncStageOverlay();
    syncTouchHudMode(m);
    syncFsButtons();
    updateScriptToggleUI();
    callENH('onSetMode', m);
    if (typeof syncFsHudOnMode === 'function') syncFsHudOnMode(m, prevMode);
  }
  function updateSceneLabel(st) {
    if (!sceneEl || !st) return;
    var title = sceneTitleOf(st.scene);
    sceneEl.textContent = 'Scene ' + st.scene + ' / ' + SCENE_TOTAL + (title ? ' ・ ' + title : '');
    sceneEl.hidden = (mode === 'idle');
  }

  /* ---- ステップ移行 ---- */
  function captureXfadeOld() {
    if (!canvas || !canvas.width || !canvas.height) return false;
    try {
      xfadeCanvas.width = canvas.width;
      xfadeCanvas.height = canvas.height;
      xfadeCtx.setTransform(1, 0, 0, 1, 0, 0);
      xfadeCtx.clearRect(0, 0, xfadeCanvas.width, xfadeCanvas.height);
      xfadeCtx.drawImage(canvas, 0, 0);
      return true;
    } catch (e) { return false; }
  }
  function startXfade(dur) {
    if (REDUCED) { xfadeActive = false; return; }
    xfadeActive = true;
    xfadeMs = 0;
    xfadeDur = dur || 360;
  }
  function cancelXfade() {
    xfadeActive = false;
    xfadeMs = 0;
  }

  function goStep(i) {
    cancelSpeech();
    if (!STEPS.length) return;
    if (i >= STEPS.length) { finish(); return; }
    if (i < 0) i = 0;
    var prevIdx = idx;
    var prevStep = STEPS[prevIdx];
    var canXfade = !REDUCED && (mode === 'playing' || mode === 'waiting') &&
      prevStep && prevIdx !== i && view.w > 0 && view.h > 0;
    var hadCapture = canXfade ? captureXfadeOld() : false;

    idx = i;
    var st = STEPS[idx];
    elapsed = 0;
    waitingDone = false;
    seekDragging = false;
    hidePrompt();
    if (startOverlay) startOverlay.hidden = true;
    if (endOverlay) endOverlay.hidden = true;
    if (EP && typeof EP.resetStep === 'function') EP.resetStep(st);
    if (st.enter) st.enter();
    if (st.tick) st.tick(0, 0);
    var sceneChanged = !!(prevStep && prevStep.scene !== st.scene);
    refreshStepTimers(st);
    if (hadCapture) {
      /* 差分プローブ：同一シーン内の切替で絵が変わらない場合はクロスフェードを省く */
      var doXfade = true;
      if (!sceneChanged && typeof APP_CONFIG.beforeXfadeCapture === 'function') {
        try {
          doXfade = APP_CONFIG.beforeXfadeCapture({
            prevIdx: prevIdx, nextIdx: idx, prevStep: prevStep, nextStep: st,
            oldCanvas: xfadeCanvas, sceneChanged: sceneChanged
          }) !== false;
        } catch (e) { doXfade = true; }
      }
      if (doXfade) startXfade(sceneChanged ? 420 : 360);
      else cancelXfade();
    } else cancelXfade();
    if (ENABLE_SUBTITLES) setSubtitle(subtitleFor(st, 0));
    refreshStepTimers(st);
    updateSceneLabel(st);
    updateSeekUI(TL.start[idx], true);
    warmAudio(st.id);
    var nextSt = STEPS[idx + 1];
    if (nextSt && nextSt.id) warmAudio(nextSt.id);
    setMode('playing');
    armNarration(st, 0);
    callENH('onGoStep', st, idx);
  }

  function finish() {
    cancelXfade();
    cancelSpeech();
    hidePrompt();
    if (EP) {
      if (endTitleEl) endTitleEl.textContent = EP.endTitle || '';
      if (endTextEl) endTextEl.textContent = EP.endText || '';
    }
    if (endSceneCountEl) endSceneCountEl.textContent = '全 ' + SCENE_TOTAL + ' シーン';
    if (endOverlay) endOverlay.hidden = false;
    buildSceneJumps();
    setMode('ended');
    updateSeekUI(TL.total || 0, true);
    if (stageCenterHud) stageCenterHud.classList.remove('is-show');
    callENH('onFinish');
  }
  function selectUnit(key) {
    var ep = null;
    for (var i = 0; i < EPISODES.length; i++) {
      if (EPISODES[i].key === key) { ep = EPISODES[i]; break; }
    }
    if (!ep) return;
    if (isScriptView()) setScriptView(false);
    cancelSpeech();
    cancelXfade();
    stopNarrationAudio();
    hidePrompt();
    hideTouchHud();
    UNIT = key;
    EP = ep;
    syncNarrationRate();
    drawErr = null;
    STEPS = ep.steps.slice();
    SCENE_TOTAL = (typeof ep.total === 'number' && ep.total > 0) ? ep.total : (function () {
      var max = 1;
      for (var k = 0; k < STEPS.length; k++) {
        if (typeof STEPS[k].scene === 'number' && STEPS[k].scene > max) max = STEPS[k].scene;
      }
      return max;
    })();
    SCENE_TITLES = ep.sceneTitles || {};
    AUDIO_MS = ep.audioMs || {};
    if (unitTitleEl) unitTitleEl.textContent = ep.title || ep.short || '';
    if (unitShortEl) unitShortEl.textContent = ep.short && ep.title && ep.short !== ep.title ? ('— ' + ep.short) : '';
    if (canvas && ep.canvasLabel) canvas.setAttribute('aria-label', ep.canvasLabel);
    idx = 0;
    elapsed = 0;
    waitingDone = false;
    if (EP && typeof EP.resetState === 'function') EP.resetState();
    buildTimeline();
    begin(true);
  }
  function begin(withVoice) {
    voiceOn = (withVoice !== false);
    if (endOverlay) endOverlay.hidden = true;
    if (startOverlay) startOverlay.hidden = true;
    if (!STEPS.length) { finish(); return; }
    goStep(0);
  }
  function restartAll() {
    if (!EP) return;
    cancelSpeech();
    cancelXfade();
    hidePrompt();
    endOverlay.hidden = true;
    idx = 0;
    elapsed = 0;
    waitingDone = false;
    if (typeof EP.resetState === 'function') EP.resetState();
    buildTimeline();
    begin(true);
  }
  function returnToUnits() {
    if (isFsActive()) exitFullScreen();
    setScriptView(false);
    cancelSpeech();
    cancelXfade();
    stopNarrationAudio();
    hidePrompt();
    hideTouchHud();
    cancelXfade();
    idx = 0;
    elapsed = 0;
    waitingDone = false;
    seekDragging = false;
    UNIT = null;
    EP = null;
    STEPS = [];
    SCENE_TOTAL = 1;
    SCENE_TITLES = {};
    AUDIO_MS = {};
    TL = { start: [], total: 0 };
    if (endOverlay) endOverlay.hidden = true;
    if (startOverlay) startOverlay.hidden = false;
    if (unitTitleEl) unitTitleEl.textContent = APP_CONFIG.defaultTitle || '';
    if (unitShortEl) unitShortEl.textContent = APP_CONFIG.defaultShort || '';
    if (canvas) canvas.setAttribute('aria-label', APP_CONFIG.canvasAriaLabel || '');
    setMode('idle');
    callENH('onReturnToUnits');
  }

  /* ---- 再生・一時停止・シーク ---- */
  function pausePlayback() {
    if (mode !== 'playing') return;
    cancelSpeech();
    mode = 'paused';
    syncPlayButtons();
  }
  function resumePlayback() {
    if (mode !== 'paused') return;
    mode = 'playing';
    setMode('playing');
    var st = STEPS[idx];
    if (st) armNarration(st, elapsed);
    syncPlayButtons();
  }
  function togglePlay() {
    if (mode === 'playing') pausePlayback();
    else if (mode === 'paused') resumePlayback();
    else if (mode === 'waiting') continuePrompt();
  }
  function seekTo(ms, resume) {
    if (!STEPS.length) return;
    var total = TL.total || 0;
    if (!(total > 0)) return;
    ms = clamp(ms, 0, total);
    if (ms >= total) { elapsed = slotOf(STEPS[STEPS.length - 1]); idx = STEPS.length - 1; finish(); return; }
    var i = stepIndexAt(ms);
    if (i < 0) i = 0;
    cancelSpeech();
    cancelXfade();
    hidePrompt();
    if (startOverlay) startOverlay.hidden = true;
    if (endOverlay) endOverlay.hidden = true;
    idx = i;
    var st = STEPS[i];
    elapsed = clamp(ms - TL.start[i], 0, slotOf(st));
    waitingDone = false;
    if (EP && typeof EP.resetState === 'function') EP.resetState();
    if (EP && typeof EP.resetStep === 'function') EP.resetStep(st);
    if (st.enter) st.enter();
    refreshStepTimers(st);
    var sl = stepSlot || slotOf(st);
    if (st.tick) st.tick(clamp(elapsed / sl, 0, 1), elapsed);
    if (typeof APP_CONFIG.seekRebuilder === 'function') {
      try {
        APP_CONFIG.seekRebuilder({ ms: ms, idx: idx, elapsed: elapsed, step: st, ep: EP, slot: sl });
      } catch (e) { /* noop */ }
    }
    if (ENABLE_SUBTITLES) setSubtitle(subtitleFor(st, elapsed));
    updateSceneLabel(st);
    updateSeekUI(ms, true);
    warmAudio(st.id);
    if (resume) {
      setMode('playing');
      armNarration(st, elapsed);
    } else {
      setMode('paused');
      cancelSpeech();
      syncPlayButtons();
    }
  }
  function skipSeconds(deltaSec, withFb) {
    if (mode === 'idle' || mode === 'waiting') return;
    if (deltaSec > 0 && mode === 'ended') return;
    var vs = unitVoiceScale();
    var cur = currentTimelineMs();
    var maxMs = TL.total || cur;
    var deltaMs = Math.round(deltaSec * 1000 * vs);
    var next = clamp(cur + deltaMs, 0, maxMs);
    if (withFb) showSkipFeedback(deltaSec);
    if (next === cur) return;
    if (next >= maxMs && deltaSec > 0) {
      var wasPlayingEnd = (mode === 'playing');
      seekTo(Math.max(0, maxMs - 1), wasPlayingEnd);
      return;
    }
    seekTo(next, mode === 'playing');
  }

  /* ---- シーン移動 ---- */
  function jumpToScene(sc) {
    if (!STEPS.length) return;
    for (var i = 0; i < STEPS.length; i++) {
      if (STEPS[i].scene === sc) {
        if (endOverlay) endOverlay.hidden = true;
        goStep(i);
        return;
      }
    }
  }
  function currentScene() {
    var st = STEPS[idx];
    return st ? st.scene : 1;
  }
  function sceneBoundary(dir) {
    if (!STEPS.length) return -1;
    var sc = currentScene();
    var i;
    if (dir > 0) {
      for (i = idx + 1; i < STEPS.length; i++) {
        if (STEPS[i].scene !== sc) {
          for (var j = i; j < STEPS.length; j++) {
            if (STEPS[j].scene === STEPS[i].scene) return j;
          }
          return i;
        }
      }
      return -1;
    }
    for (i = idx - 1; i >= 0; i--) {
      if (STEPS[i].scene !== sc) {
        var target = STEPS[i].scene;
        var k = i;
        while (k > 0 && STEPS[k - 1].scene === target) k--;
        return k;
      }
    }
    return -1;
  }
  function prevScene() {
    if (mode === 'idle' || !STEPS.length) return;
    var target = sceneBoundary(-1);
    if (target < 0) target = 0;
    if (endOverlay) endOverlay.hidden = true;
    goStep(target);
  }
  function nextScene() {
    if (mode === 'idle' || !STEPS.length) return;
    var target = sceneBoundary(1);
    if (target < 0) { finish(); return; }
    if (endOverlay) endOverlay.hidden = true;
    goStep(target);
  }
  function buildSceneJumps() {
    if (!sceneJumpEl) return;
    sceneJumpEl.innerHTML = '';
    if (!STEPS.length) return;
    var seen = {};
    var firsts = [];
    for (var i = 0; i < STEPS.length; i++) {
      var sc = STEPS[i].scene;
      if (seen[sc]) continue;
      seen[sc] = true;
      firsts.push(sc);
    }
    firsts.forEach(function (sc) {
      var b = document.createElement('button');
      b.type = 'button';
      b.className = 'btn';
      var title = sceneTitleOf(sc);
      b.textContent = (title || ('Scene ' + sc));
      b.addEventListener('click', function () { jumpToScene(sc); });
      sceneJumpEl.appendChild(b);
    });
  }

  /* ================================================================== */
  /* 再生速度（0.75 / 1.0 / 1.25 / 1.5 ＋ 長押し 380ms で一時 2.0x）      */
  /* ================================================================== */
  var RATES = [1.0, 1.25, 1.5, 0.75];
  var RATE_ORDER = [0.75, 1.0, 1.25, 1.5];
  var rateIdx = 0;
  var savedRateBeforeTemp = null;

  function formatRateLabel(r) {
    return r.toFixed(r % 0.25 === 0 && (r * 4) % 2 === 1 ? 2 : 1) + 'x';
  }
  function applyPlayRate(r, isTemp) {
    playRate = r;
    syncNarrationRate();
    if (!isTemp && rateBtn) {
      rateBtn.textContent = formatRateLabel(playRate);
      rateBtn.classList.toggle('ctrl--active', playRate !== 1.0);
      rateBtn.setAttribute('aria-label', '再生速度 ' + rateBtn.textContent + '（クリックで変更）');
    }
  }
  function stepRate(dir) {
    var base = (savedRateBeforeTemp !== null) ? savedRateBeforeTemp : playRate;
    var curOrder = RATE_ORDER.indexOf(base);
    if (curOrder < 0) curOrder = 1;
    var nextOrder = clamp(curOrder + (dir > 0 ? 1 : -1), 0, RATE_ORDER.length - 1);
    var nextR = RATE_ORDER[nextOrder];
    rateIdx = RATES.indexOf(nextR);
    if (rateIdx < 0) rateIdx = 0;
    savedRateBeforeTemp = null;
    applyPlayRate(nextR, false);
    showStageToast('速度 ' + formatRateLabel(nextR));
    return formatRateLabel(nextR);
  }
  function setTempRate(r) {
    if (savedRateBeforeTemp === null) savedRateBeforeTemp = playRate;
    applyPlayRate(r, true);
  }
  function clearTempRate() {
    if (savedRateBeforeTemp === null) return false;
    var orig = savedRateBeforeTemp;
    savedRateBeforeTemp = null;
    applyPlayRate(orig, false);
    return true;
  }


  /* ================================================================== */
  /* 描画ループ                                                            */
  /* ================================================================== */
  function logTag() {
    return APP_CONFIG.logTag || 'video-player';
  }
  function drawEpisode(targetCtx, snapshot) {
    if (typeof APP_CONFIG.drawAdapter === 'function') {
      APP_CONFIG.drawAdapter(targetCtx, snapshot, { EP: EP, UNIT: UNIT, STEPS: STEPS, idx: idx });
      return;
    }
    if (EP && typeof EP.draw === 'function') EP.draw(targetCtx, snapshot);
  }
  function drawIdleBackdrop() {
    if (typeof APP_CONFIG.drawIdleBackdrop === 'function') {
      try {
        APP_CONFIG.drawIdleBackdrop(ctx, { C: C, W: LOGICAL_W, H: LOGICAL_H, paperTex: paperTex });
        return;
      } catch (e) { /* fall through to generic */ }
    }
    ctx.save();
    ctx.fillStyle = C.bg;
    ctx.fillRect(0, 0, LOGICAL_W, LOGICAL_H);
    if (paperTex) {
      ctx.fillStyle = paperTex;
      ctx.fillRect(0, 0, LOGICAL_W, LOGICAL_H);
    }
    ctx.restore();
  }
  function drawFrame() {
    if (!ctx || !canvas) return;
    var dpr = view.dpr || 1;
    var sc = view.scale || 1;
    ctx.setTransform(1, 0, 0, 1, 0, 0);
    ctx.globalAlpha = 1;
    ctx.fillStyle = C.bg;
    ctx.fillRect(0, 0, canvas.width, canvas.height);
    ctx.setTransform(dpr * sc, 0, 0, dpr * sc, dpr * view.ox, dpr * view.oy);
    if (mode === 'idle' || !EP) {
      drawIdleBackdrop();
    } else {
      var st = STEPS[idx] || null;
      var sl = stepSlot || (st ? slotOf(st) : 1);
      var p = st ? clamp(elapsed / (sl || 1), 0, 1) : 0;
      drawState.p = p;
      drawState.elapsed = elapsed;
      drawState.ms = elapsed;
      drawState.step = st;
      drawState.stepId = st ? (st.id || '') : '';
      drawState.stepIndex = idx;
      drawState.episode = EP;
      drawState.ep = EP;
      drawState.total = SCENE_TOTAL;
      drawState.state = EP.alphas || null;
      drawState.voiceScale = unitVoiceScale();
      drawState.mode = mode;
      if (!paperTex) paperTex = makePaper();
      if (paperTex) {
        ctx.fillStyle = C.bg;
        ctx.fillRect(0, 0, LOGICAL_W, LOGICAL_H);
        ctx.fillStyle = paperTex;
        ctx.fillRect(0, 0, LOGICAL_W, LOGICAL_H);
      }
      if (typeof EP.draw === 'function' || typeof APP_CONFIG.drawAdapter === 'function') {
        try {
          drawEpisode(ctx, drawState);
        } catch (e) {
          if (!drawErr) {
            drawErr = e;
            if (window.console && console.error) console.error('[' + logTag() + '] draw error:', e);
          }
        }
      }
      callENH('onDrawOverlay', ctx, drawState);
      if (xfadeActive) {
        var k = clamp(xfadeMs / (xfadeDur || 360), 0, 1);
        if (k >= 1) {
          xfadeActive = false;
        } else if (xfadeCanvas.width > 0) {
          ctx.save();
          ctx.setTransform(1, 0, 0, 1, 0, 0);
          ctx.globalAlpha = 1 - k;
          try { ctx.drawImage(xfadeCanvas, 0, 0); } catch (e2) { /* noop */ }
          ctx.restore();
        }
      }
    }
  }

  var lastTs = 0;
  function frame(ts) {
    var now = ts || 0;
    var dt = lastTs ? now - lastTs : 16;
    lastTs = now;
    dt = clamp(dt, 0, 64);
    if (mode === 'playing' || mode === 'waiting') {
      S.now += dt;
    }
    if (audioPending && (nowMs() - audioPendingFrom) > AUDIO_PENDING_LIMIT) {
      releaseAudioPending();
    }
    var st = STEPS[idx];
    if (st) {
      var slot = stepSlot || slotOf(st);
      if (!(slot > 0)) slot = 1;
      if (mode === 'playing') {
        var syncedToAudio = false;
        if (voiceOn && !audioPending && !speechDone && !speechError &&
            narrationAudio && narrationAudio.readyState >= 2 && !narrationAudio.paused) {
          var audioNow = narrationAudio.currentTime;
          var vsNow = unitVoiceScale() || 1;
          var cueNow = cueMs(st);
          if (audioNow > 0 || elapsed <= cueNow + 60) {
            var audioElapsed = cueNow + audioNow * 1000 * vsNow;
            if (audioElapsed >= 0) {
              elapsed = audioElapsed;
              syncedToAudio = true;
            }
          }
        }
        if (!audioPending && !syncedToAudio) elapsed += dt * playRate;
        if (narrationArmed) {
          var cue = cueMs(st);
          if (elapsed + 1 >= cue) armNarration(st, elapsed);
        }
        if (elapsed >= slot) {
          elapsed = slot;
          if (isInteractiveStep(st) && !waitingDone) {
            enterWaiting(st);
          } else {
            goStep(idx + 1);
            st = STEPS[idx];
          }
        }
      }
      if (st && (mode === 'playing' || mode === 'waiting' || mode === 'paused')) {
        var sl2 = stepSlot || slotOf(st);
        if (!(sl2 > 0)) sl2 = 1;
        var pNow = clamp(elapsed / sl2, 0, 1);
        if (mode === 'playing' || mode === 'waiting') {
          if (typeof st.tick === 'function') {
            try { st.tick(mode === 'waiting' ? 1 : pNow, Math.min(elapsed, sl2)); } catch (e) { /* noop */ }
          }
          if (ENABLE_SUBTITLES && mode === 'playing') setSubtitle(subtitleFor(st, elapsed));
        }
        if (mode === 'waiting' && promptEl && !promptEl.hidden) updatePromptReadout();
      }
      if (mode === 'playing' || mode === 'waiting' || mode === 'paused') {
        updateSeekUI(currentTimelineMs());
      }
    }
    if (xfadeActive) xfadeMs += dt;
    drawFrame();
    callENH('onFrame', dt, now);
    window.requestAnimationFrame(frame);
  }
