  /* ================================================================== */
  /* エピソード登録・選択画面                                              */
  /* ================================================================== */
  function fieldKeyOf(ep) {
    return String(ep.fieldKey || ep.field || 'other');
  }
  function accentOf(ep) {
    var fk = fieldKeyOf(ep);
    return ep.accent || FIELD_COLORS[fk] || '#D9B464';
  }
  function fieldLabelOf(ep) {
    var fk = fieldKeyOf(ep);
    return ep.field || FIELD_LABELS[fk] || fk;
  }
  function sortedEpisodes() {
    return EPISODES.slice().sort(function (a, b) {
      var ao = (typeof a.order === 'number') ? a.order : 9999;
      var bo = (typeof b.order === 'number') ? b.order : 9999;
      if (ao !== bo) return ao - bo;
      return String(a.key).localeCompare(String(b.key));
    });
  }
  function renderFieldFilter() {
    if (!fieldFilterEl) return;
    var seen = {};
    var fields = [];
    sortedEpisodes().forEach(function (ep) {
      var fk = fieldKeyOf(ep);
      if (!seen[fk]) {
        seen[fk] = true;
        fields.push({ key: fk, label: fieldLabelOf(ep), accent: accentOf(ep) });
      }
    });
    if (fields.length <= 1) {
      fieldFilterEl.hidden = true;
      fieldFilterEl.innerHTML = '';
      activeField = 'all';
      return;
    }
    if (activeField !== 'all' && !seen[activeField]) activeField = 'all';
    fieldFilterEl.hidden = false;
    fieldFilterEl.innerHTML = '';
    var mk = function (key, label, accent) {
      var b = document.createElement('button');
      b.type = 'button';
      b.className = 'field-filter__btn' + (activeField === key ? ' is-active' : '');
      b.textContent = label;
      b.setAttribute('data-field', key);
      b.setAttribute('aria-pressed', activeField === key ? 'true' : 'false');
      if (accent) b.style.borderColor = (activeField === key) ? accent : '';
      b.addEventListener('click', function () {
        activeField = key;
        renderCards();
      });
      return b;
    };
    fieldFilterEl.appendChild(mk('all', 'すべて', ''));
    fields.forEach(function (f) {
      fieldFilterEl.appendChild(mk(f.key, f.label, f.accent));
    });
  }
  function renderCards() {
    if (!unitCardsEl) return;
    var eps = sortedEpisodes();
    if (emptyMsgEl) emptyMsgEl.hidden = eps.length > 0;
    renderFieldFilter();
    unitCardsEl.innerHTML = '';
    var list = eps.filter(function (ep) {
      return activeField === 'all' || fieldKeyOf(ep) === activeField;
    });
    list.forEach(function (ep) {
      var accent = accentOf(ep);
      var card = document.createElement('button');
      card.type = 'button';
      card.className = 'unit-card';
      card.setAttribute('data-unit', ep.key);
      card.setAttribute('data-field', fieldKeyOf(ep));
      card.style.setProperty('--accent', accent);

      var icon = document.createElement('span');
      icon.className = 'unit-card__icon';
      icon.setAttribute('aria-hidden', 'true');
      if (ep.cardSvg) icon.innerHTML = ep.cardSvg;
      card.appendChild(icon);

      var text = document.createElement('span');
      text.className = 'unit-card__text';

      var fieldTag = document.createElement('span');
      fieldTag.className = 'unit-card__field';
      fieldTag.textContent = fieldLabelOf(ep);
      text.appendChild(fieldTag);

      var name = document.createElement('span');
      name.className = 'unit-card__name';
      name.textContent = ep.cardTitle || ep.title || ep.short || ep.key;
      text.appendChild(name);

      var sub = document.createElement('span');
      sub.className = 'unit-card__sub';
      sub.textContent = ep.sub || '';
      text.appendChild(sub);

      var meta = document.createElement('span');
      meta.className = 'unit-card__meta';
      meta.textContent = ep.cardMeta || ep.durationLabel || '';
      text.appendChild(meta);

      card.appendChild(text);
      card.addEventListener('click', function () { selectUnit(ep.key); });
      unitCardsEl.appendChild(card);
    });
  }
  function registerEpisode(ep) {
    if (!ep || typeof ep !== 'object') {
      throw new Error('registerEpisode: episode object is required');
    }
    var key = String(ep.key || '');
    if (!key) throw new Error('registerEpisode: key is required');
    for (var i = 0; i < EPISODES.length; i++) {
      if (EPISODES[i].key === key) {
        throw new Error('registerEpisode: duplicate episode key "' + key + '"');
      }
    }
    var steps = Array.isArray(ep.steps) ? ep.steps : [];
    if (!steps.length) throw new Error('registerEpisode: steps are required');
    for (var k = 0; k < steps.length; k++) {
      var st = steps[k];
      if (!st || typeof st !== 'object') {
        throw new Error('registerEpisode: invalid step at index ' + k);
      }
    }
    ep.fieldKey = fieldKeyOf(ep);
    ep.accent = accentOf(ep);
    ep.audioMs = ep.audioMs || {};
    EPISODES.push(ep);
    renderCards();
  }
  /* 互換エイリアス */
  var registerExternalUnit = registerEpisode;
  window.registerEpisode = registerEpisode;
  window.registerExternalUnit = registerEpisode;


  /* ---- プロンプト／汎用コントロール ---- */
  var activeDrag = null;
  var promptEntry = null;
  var currentButtons = [];
  var activeSliderBox = null;
  var activeSliderRange = null;
  var activeSliderLabel = null;
  var activeSliderValue = null;

  function isInteractiveStep(st) {
    return !!(st && (st.interactive || st.prompt));
  }
  function hidePrompt() {
    if (promptEl && !promptEl.hidden) promptEl.hidden = true;
    if (stageSlider) stageSlider.hidden = true;
    if (activeSliderBox) {
      activeSliderBox.hidden = true;
    }
    activeSliderBox = null;
    activeSliderRange = null;
    activeSliderLabel = null;
    activeSliderValue = null;
    if (stageControls) {
      stageControls.hidden = true;
      stageControls.innerHTML = '';
    }
    activeDrag = null;
    promptEntry = null;
    currentButtons = [];
    if (readoutEl) readoutEl.textContent = '';
    callENH('hideOverlays');
  }
  /* 待機パネルの値表示が、スライダーの現在値と合っているか（単位付き表記を壊さない） */
  function promptValueMatches(text, v, fmt) {
    var s = String(text == null ? '' : text).replace(/\u2212/g, '-');
    if (fmt != null && s === String(fmt)) return true;
    var m = /[-+]?[0-9]*\.?[0-9]+/.exec(s);
    if (!m) return false;
    var n = parseFloat(m[0]);
    if (!isFinite(n) || !isFinite(v)) return false;
    return Math.abs(n - v) < 1e-6 || Math.abs(n - v * 100) < 1e-6;
  }
  function updatePromptReadout() {
    if (!promptEntry) return;
    var e = promptEntry;
    var txt = '';
    var sideEffect = false;
    try {
      if (typeof e.readout === 'function') {
        var rv = e.readout();
        if (rv === undefined || rv === null) sideEffect = true;
        else txt = String(rv);
      } else if (e.slider && typeof e.slider.valueText === 'function') {
        txt = String(e.slider.valueText());
      } else if (typeof e.valueText === 'function') {
        txt = String(e.valueText());
      }
    } catch (err) { txt = ''; }
    if (!sideEffect && readoutEl && readoutEl.textContent !== txt) readoutEl.textContent = txt;
    if (activeSliderBox && !activeSliderBox.hidden && activeSliderValue) {
      var sl = e.slider || {};
      var vTxt = '';
      var vNow = null;
      try {
        if (typeof sl.get === 'function') vNow = sl.get();
        if (typeof sl.valueNow === 'function') vTxt = String(sl.valueNow());
        else if (vNow !== null && typeof sl.format === 'function') vTxt = String(sl.format(vNow));
        else if (vNow !== null) vTxt = String(vNow);
        else if (typeof e.valueNow === 'function') vTxt = String(e.valueNow());
        else if (activeSliderRange) vTxt = activeSliderRange.value;
      } catch (err2) { vTxt = activeSliderRange ? activeSliderRange.value : ''; }
      if (vTxt !== '' && !promptValueMatches(activeSliderValue.textContent, vNow, vTxt)) {
        activeSliderValue.textContent = vTxt;
      }
    }
    for (var i = 0; i < currentButtons.length; i++) {
      var b = currentButtons[i];
      var on = false;
      try { on = !!(b.def && typeof b.def.active === 'function' && b.def.active()); } catch (err3) { on = false; }
      if (on !== b.on) {
        b.on = on;
        b.el.classList.toggle('is-active', on);
        b.el.setAttribute('aria-pressed', on ? 'true' : 'false');
      }
    }
  }
  function showPrompt(st) {
    if (!EP) return;
    hidePrompt();
    var kind = st ? (st.prompt || st.interactiveKind) : null;
    var entry = (kind && EP.prompts && EP.prompts[kind]) ? EP.prompts[kind] : null;
    promptEntry = entry;
    if (promptEl) promptEl.hidden = false;
    if (promptTitleEl) promptTitleEl.textContent = (entry && entry.title) || APP_CONFIG.defaultPromptTitle || '自分で動かしてみよう';
    if (promptHintEl) promptHintEl.textContent = (entry && entry.hint) || '';
    if (readoutEl) readoutEl.textContent = '';
    if (!entry) { updatePromptReadout(); return; }

    /* スライダー枠（既定は #stageSlider。entry.slider の box/range で個別指定も可） */
    if (entry.slider) {
      var sl = (typeof entry.slider === 'object') ? entry.slider : {};
      var boxEl = sl.box || stageSlider;
      var rangeEl = sl.range || sliderRange;
      var labelEl = sl.labelEl || sliderLabel;
      var valueEl = sl.valueEl || ((rangeEl === sliderRange) ? sliderValue : null);
      if (boxEl && rangeEl) {
        activeSliderBox = boxEl;
        activeSliderRange = rangeEl;
        activeSliderLabel = labelEl;
        activeSliderValue = valueEl;
        boxEl.hidden = false;
        if (labelEl) labelEl.textContent = sl.labelText || sl.label || (entry.title || '値');
        rangeEl.min = String((sl.min != null) ? sl.min : 0);
        rangeEl.max = String((sl.max != null) ? sl.max : 1);
        rangeEl.step = String((sl.step != null) ? sl.step : 0.01);
        var initial = 0;
        try {
          if (typeof sl.get === 'function') initial = sl.get();
          else if (typeof entry.get === 'function') initial = entry.get();
          else if (sl.value != null) initial = sl.value;
        } catch (e2) { initial = 0; }
        rangeEl.value = (typeof sl.format === 'function') ? sl.format(initial) : initial;
        rangeEl.oninput = function () {
          var v = parseFloat(rangeEl.value);
          if (!isFinite(v)) return;
          try {
            if (typeof sl.set === 'function') sl.set(v);
            else if (typeof entry.set === 'function') entry.set(v);
          } catch (e3) { /* noop */ }
          updatePromptReadout();
        };
      }
    }
    if (typeof entry.onShow === 'function') {
      try { entry.onShow(); } catch (eOn) { /* noop */ }
    }

    /* ボタン／トグル枠 */
    if (Array.isArray(entry.buttons) && stageControls) {
      stageControls.hidden = false;
      stageControls.innerHTML = '';
      entry.buttons.forEach(function (def) {
        if (!def) return;
        var b = document.createElement('button');
        b.type = 'button';
        b.className = 'stage-ctrl-btn';
        b.textContent = def.label || def.id || '';
        b.setAttribute('data-ctrl-id', def.id || '');
        if (typeof def.active === 'function') {
          b.setAttribute('aria-pressed', 'false');
        }
        b.addEventListener('click', function () {
          try { if (typeof def.onClick === 'function') def.onClick(); } catch (e4) { /* noop */ }
          updatePromptReadout();
        });
        stageControls.appendChild(b);
        currentButtons.push({ el: b, def: def, on: null });
      });
    }

    /* Canvas 直接ドラッグ */
    if (entry.drag && typeof entry.drag.onPointer === 'function') {
      activeDrag = entry.drag;
    }
    updatePromptReadout();
  }
  function continuePrompt() {
    if (mode !== 'waiting') return;
    waitingDone = true;
    hidePrompt();
    var next = idx + 1;
    if (next >= STEPS.length) finish();
    else goStep(next);
  }
  function enterWaiting(st) {
    if (mode === 'waiting') return;
    cancelSpeech();
    elapsed = stepSlot || slotOf(st);
    setMode('waiting');
    updateSeekUI(currentTimelineMs(), true);
    showPrompt(st);
    callENH('onEnterWaiting', st);
  }


  /* ================================================================== */
  /* フィードバック・トースト                                              */
  /* ================================================================== */
  var tapFbTimer = 0, skipFbTimer = 0, toastTimer = 0;
  function showTapFeedback(text) {
    if (!stageTapFb) return;
    stageTapFb.textContent = text;
    stageTapFb.classList.add('is-show');
    if (tapFbTimer) window.clearTimeout(tapFbTimer);
    tapFbTimer = window.setTimeout(function () {
      stageTapFb.classList.remove('is-show');
      tapFbTimer = 0;
    }, 650);
  }
  function showSkipFeedback(deltaSec) {
    if (!stageSkipFb) return;
    stageSkipFb.textContent = (deltaSec > 0 ? '+' : '') + Math.round(deltaSec) + '秒';
    stageSkipFb.classList.add('is-show');
    if (skipFbTimer) window.clearTimeout(skipFbTimer);
    skipFbTimer = window.setTimeout(function () {
      stageSkipFb.classList.remove('is-show');
      skipFbTimer = 0;
    }, 700);
  }
  function showStageToast(text) {
    if (!stageToast) return;
    stageToast.textContent = text;
    stageToast.classList.add('is-show');
    if (toastTimer) window.clearTimeout(toastTimer);
    toastTimer = window.setTimeout(function () {
      stageToast.classList.remove('is-show');
      toastTimer = 0;
    }, 1400);
  }

  /* ================================================================== */
  /* タッチ操作：中央 1 タップ 3 ボタン HUD／左右 35% ダブルタップ 5 秒   */
  /* ================================================================== */
  var touchLastTap = null;
  var touchChain = null;
  var touchHudTimer = 0;
  var touchTapTimer = 0;
  var hudShownAt = -1e9;

  function clearTouchHudTimer() {
    if (touchHudTimer) { window.clearTimeout(touchHudTimer); touchHudTimer = 0; }
  }
  function clearTouchTapTimer() {
    if (touchTapTimer) { window.clearTimeout(touchTapTimer); touchTapTimer = 0; }
  }
  function scheduleTouchHudHide() {
    clearTouchHudTimer();
    touchHudTimer = window.setTimeout(function () {
      hideTouchHud();
    }, 2800);
  }
  function showTouchHud(autoHide) {
    if (!stageCenterHud) return;
    stageCenterHud.classList.add('is-show');
    hudShownAt = nowMs();
    clearTouchHudTimer();
    if (autoHide !== false) scheduleTouchHudHide();
  }
  function hideTouchHud() {
    clearTouchHudTimer();
    clearTouchTapTimer();
    touchLastTap = null;
    if (stageCenterHud) stageCenterHud.classList.remove('is-show');
  }
  function syncTouchHudMode(m) {
    if (m === 'idle' || m === 'ended') hideTouchHud();
  }
  function touchSideOf(clientX) {
    var rect = canvas.getBoundingClientRect();
    if (!rect.width) return 0;
    var rel = (clientX - rect.left) / rect.width;
    if (rel < 0.35) return -1;
    if (rel > 0.65) return 1;
    return 0;
  }
  function toggleTouchHud() {
    if (stageCenterHud && stageCenterHud.classList.contains('is-show')) {
      hideTouchHud();
    } else {
      showTouchHud(true);
    }
  }
  function handleSingleTouchTap(ev) {
    if (mode === 'idle' || mode === 'waiting' || mode === 'ended') return;
    var side = touchSideOf(ev.clientX);
    var now = Date.now();
    if (side === 0) {
      /* 中央 30%：遅延なしで即座に HUD トグル */
      clearTouchTapTimer();
      touchLastTap = null;
      toggleTouchHud();
      return;
    }
    /* 左右 35%：260ms 待機し、同側の 2 回目タップなら ±5 秒スキップ */
    if (touchLastTap && touchLastTap.side === side && (now - touchLastTap.t) <= 260) {
      clearTouchTapTimer();
      touchLastTap = null;
      var accumulate = !!(touchChain && touchChain.side === side && (now - touchChain.t) < 750);
      skipSeconds(side * 5, true, accumulate);
      showTapFeedback(side < 0 ? '↺ 5秒' : '5秒 ↻');
      touchChain = { side: side, t: now };
      if (stageCenterHud && stageCenterHud.classList.contains('is-show')) scheduleTouchHudHide();
      return;
    }
    touchLastTap = { side: side, t: now };
    clearTouchTapTimer();
    touchTapTimer = window.setTimeout(function () {
      touchTapTimer = 0;
      touchLastTap = null;
      if (mode === 'idle' || mode === 'waiting' || mode === 'ended') return;
      toggleTouchHud();
    }, 260);
  }

  /* ================================================================== */
  /* 全画面（Native Fullscreen ＋ 疑似全画面フォールバック）               */
  /* ================================================================== */
  var fsWant = false;
  var fsPseudo = false;
  var fsSeq = 0;
  var FS_MOVE_THRESHOLD = 12;
  var FS_HUD_HIDE_MS = 2800;
  var fsHudTimer = 0;
  var fsHudHover = false;
  var fsHudInteracting = false;
  var fsMoveAnchorX = null;
  var fsMoveAnchorY = null;
  function fsUiEnabled() { return !!APP_CONFIG.fsWaitingPrompt; }
  function isNativeFs() {
    return !!(document.fullscreenElement || document.webkitFullscreenElement);
  }
  function isFsActive() {
    return !!fsWant;
  }
  function clearFsHudTimer() {
    if (fsHudTimer) { window.clearTimeout(fsHudTimer); fsHudTimer = 0; }
  }
  function hideFsHud() {
    clearFsHudTimer();
    document.body.classList.remove('is-fs-hud');
  }
  function scheduleFsHudHide() {
    clearFsHudTimer();
    if (!fsUiEnabled() || !isFsActive()) return;
    if (mode !== 'playing' || fsHudHover || fsHudInteracting) return;
    fsHudTimer = window.setTimeout(function () {
      fsHudTimer = 0;
      if (fsUiEnabled() && isFsActive() && mode === 'playing' && !fsHudHover && !fsHudInteracting) {
        document.body.classList.remove('is-fs-hud');
      }
    }, FS_HUD_HIDE_MS);
  }
  function showFsHud() {
    if (!fsUiEnabled() || !isFsActive() || mode === 'waiting') return;
    document.body.classList.add('is-fs-hud');
    scheduleFsHudHide();
  }
  function syncFsHudOnMode(m, prevMode) {
    if (!fsUiEnabled()) return;
    if (!isFsActive() && !document.body.classList.contains('is-fs')) {
      document.body.classList.remove('is-fs-hud', 'is-fs-waiting');
      return;
    }
    var wasWaiting = document.body.classList.contains('is-fs-waiting');
    var nowWaiting = (m === 'waiting');
    document.body.classList.toggle('is-fs-waiting', nowWaiting);
    if (nowWaiting) {
      hideFsHud();
    } else if (m === 'paused' || m === 'ended') {
      if (prevMode !== m) showFsHud();
    } else if (m === 'playing') {
      if (document.body.classList.contains('is-fs-hud')) scheduleFsHudHide();
    }
    if (wasWaiting !== nowWaiting && typeof onResize === 'function') onResize();
  }
  function applyFsEnterDom() {
    document.body.classList.add('is-fs');
    document.body.classList.toggle('is-fs-waiting', mode === 'waiting');
    document.body.classList.remove('is-fs-hud');
    fsHudHover = false;
    fsHudInteracting = false;
    fsMoveAnchorX = null;
    fsMoveAnchorY = null;
    syncFsButtons();
    if (fsUiEnabled() && mode !== 'waiting') showFsHud();
    onResize();
  }
  function applyFsExitDom() {
    clearFsHudTimer();
    document.body.classList.remove('is-fs', 'is-fs-hud', 'is-fs-waiting');
    fsHudHover = false;
    fsHudInteracting = false;
    fsMoveAnchorX = null;
    fsMoveAnchorY = null;
    syncFsButtons();
    onResize();
  }
  function callNativeExitFullscreen() {
    try {
      var ex = document.exitFullscreen || document.webkitExitFullscreen;
      if (typeof ex === 'function') {
        var pr = ex.call(document);
        if (pr && typeof pr.catch === 'function') pr.catch(function () {});
      }
    } catch (e) { /* noop */ }
  }
  function enterFullScreen() {
    if (mode === 'idle') return;
    if (fsWant) return;
    var seq = ++fsSeq;
    fsWant = true;
    fsPseudo = true;
    applyFsEnterDom();
    var el = document.documentElement;
    if (!el) return;
    var req = el.requestFullscreen || el.webkitRequestFullscreen;
    if (typeof req !== 'function') return;
    var pr = null;
    try {
      pr = req.call(el);
    } catch (e) {
      pr = null;
    }
    if (pr && typeof pr.then === 'function') {
      pr.then(function () {
        if (seq !== fsSeq) {
          /* すでに解除・再切替された後の遅延解決: Native に入ってしまった場合は即戻す */
          if (isNativeFs()) callNativeExitFullscreen();
          return;
        }
        if (isNativeFs()) {
          fsPseudo = false;
          document.body.classList.add('is-fs');
        }
        applyFsEnterDom();
      }, function () {
        if (seq !== fsSeq) return;
        /* Native 拒否: すでに立っている疑似全画面（fsWant/fsPseudo/body.is-fs）を維持 */
        fsPseudo = true;
        applyFsEnterDom();
      });
    }
  }
  function exitFullScreen() {
    ++fsSeq;
    fsWant = false;
    fsPseudo = false;
    applyFsExitDom();
    if (isNativeFs()) callNativeExitFullscreen();
  }
  function toggleFullScreen() {
    if (isFsActive()) exitFullScreen();
    else enterFullScreen();
  }
  function onNativeFsChange() {
    var native = isNativeFs();
    if (native) {
      if (!fsWant) {
        /* 遷移中にすでに解除されていた: Native も即戻す */
        callNativeExitFullscreen();
        return;
      }
      fsPseudo = false;
      applyFsEnterDom();
      return;
    }
    /* native === false */
    if (fsWant && !fsPseudo) {
      /* Native 全画面を Esc / ブラウザ UI で終了された: 論理状態も解除 */
      ++fsSeq;
      fsWant = false;
      applyFsExitDom();
      return;
    }
    if (!fsWant) {
      applyFsExitDom();
    }
    /* 最初から疑似全画面（fsPseudo === true）の場合はそのまま維持 */
  }
  document.addEventListener('fullscreenchange', onNativeFsChange);
  document.addEventListener('webkitfullscreenchange', onNativeFsChange);
  if (fsUiEnabled()) {
    if (appEl) {
      appEl.addEventListener('pointermove', function (ev) {
        if (!isFsActive() || mode === 'waiting') return;
        if ((ev.pointerType || 'mouse') !== 'mouse') return;
        if (fsMoveAnchorX === null || fsMoveAnchorY === null) {
          fsMoveAnchorX = ev.clientX;
          fsMoveAnchorY = ev.clientY;
          return;
        }
        var fdx = ev.clientX - fsMoveAnchorX;
        var fdy = ev.clientY - fsMoveAnchorY;
        if (fdx * fdx + fdy * fdy < FS_MOVE_THRESHOLD * FS_MOVE_THRESHOLD) return;
        fsMoveAnchorX = ev.clientX;
        fsMoveAnchorY = ev.clientY;
        showFsHud();
      });
    }
    document.documentElement.addEventListener('mouseleave', function () {
      fsHudHover = false;
      fsMoveAnchorX = null;
      fsMoveAnchorY = null;
      if (isFsActive() && mode === 'playing' && !fsHudInteracting) hideFsHud();
    });
    var fsHudEls = [document.querySelector('.top'), seekRow, document.querySelector('.controls'), stageFsBtn];
    for (var fhi = 0; fhi < fsHudEls.length; fhi++) {
      (function (el) {
        if (!el) return;
        el.addEventListener('pointerenter', function () {
          fsHudHover = true;
          if (isFsActive()) showFsHud();
        });
        el.addEventListener('pointerleave', function () {
          fsHudHover = false;
          if (isFsActive()) scheduleFsHudHide();
        });
        el.addEventListener('pointerdown', function () {
          fsHudInteracting = true;
          if (isFsActive()) showFsHud();
        });
      }(fsHudEls[fhi]));
    }
    window.addEventListener('pointerup', function () {
      if (!fsHudInteracting) return;
      fsHudInteracting = false;
      if (isFsActive()) scheduleFsHudHide();
    });
    window.addEventListener('pointercancel', function () {
      if (!fsHudInteracting) return;
      fsHudInteracting = false;
      if (isFsActive()) scheduleFsHudHide();
    });
  }

  /* ================================================================== */
  /* ポインター（ドラッグ・タップ・スワイプ・クリック）                     */
  /* ================================================================== */
  var ptr = null;
  var suppressClick = false;
  var lastTouchEndAt = -1e9;
  var mouseClickTimer = 0;
  var touchChainTimer = 0;

  function logicalFromPointer(clientX, clientY) {
    var rect = canvas.getBoundingClientRect();
    var lx = (clientX - rect.left - view.ox) / (view.scale || 1);
    var ly = (clientY - rect.top - view.oy) / (view.scale || 1);
    return { x: clamp(lx, 0, LOGICAL_W), y: clamp(ly, 0, LOGICAL_H) };
  }
  function callDrag(ev) {
    if (!activeDrag || typeof activeDrag.onPointer !== 'function') return;
    var pt = logicalFromPointer(ev.clientX, ev.clientY);
    try { activeDrag.onPointer(pt.x, pt.y); } catch (e) { /* noop */ }
    updatePromptReadout();
  }
  canvas.addEventListener('pointerdown', function (ev) {
    if (ev.button !== undefined && ev.button !== 0 && ev.pointerType === 'mouse') return;
    suppressClick = false;
    ptr = {
      id: ev.pointerId || 0,
      x: ev.clientX, y: ev.clientY,
      sx: ev.clientX, sy: ev.clientY,
      type: ev.pointerType || 'mouse',
      moved: false,
      drag: false,
      fsSwipe: false,
      t: Date.now()
    };
    if (mode === 'waiting' && activeDrag && typeof activeDrag.onPointer === 'function') {
      ptr.drag = true;
      try { canvas.setPointerCapture && canvas.setPointerCapture(ev.pointerId); } catch (e) { /* noop */ }
      callDrag(ev);
    } else if (isFsActive() && ptr.type !== 'mouse') {
      ptr.fsSwipe = true;
    }
  });
  canvas.addEventListener('pointermove', function (ev) {
    if (!ptr) return;
    var dx = ev.clientX - ptr.x;
    var dy = ev.clientY - ptr.y;
    if (Math.hypot(ev.clientX - ptr.sx, ev.clientY - ptr.sy) > 9) {
      ptr.moved = true;
      suppressClick = true;
    }
    if (ptr.drag) {
      callDrag(ev);
      ev.preventDefault();
      return;
    }
    if (ptr.fsSwipe && (Date.now() - ptr.t) < 900) {
      if (dy > 70 && Math.abs(ev.clientX - ptr.sx) < 90) {
        ptr.fsSwipe = false;
        ptr.moved = true;
        suppressClick = true;
        exitFullScreen();
        return;
      }
    }
  });
  function endPointer(ev) {
    if (!ptr) return;
    var p = ptr;
    if (ev && p.id && ev.pointerId && ev.pointerId !== p.id) return;
    ptr = null;
    if (p.type !== 'mouse') {
      suppressClick = true;
      lastTouchEndAt = nowMs();
    }
    if (p.drag) {
      suppressClick = true;
      return;
    }
    if (p.moved) { suppressClick = true; return; }
    if (p.type !== 'mouse') {
      if (mode === 'waiting' || mode === 'idle' || mode === 'ended') return;
      handleSingleTouchTap(ev && typeof ev.clientX === 'number' ? ev : { clientX: p.sx });
    }
  }
  canvas.addEventListener('pointerup', endPointer);
  window.addEventListener('pointerup', function (ev) {
    if (ptr && ev && ev.pointerId !== undefined && ptr.id && ev.pointerId !== ptr.id) return;
    if (ptr && ptr.type !== 'mouse') endPointer(ev);
    else if (ptr && ev && ev.target !== canvas) { ptr = null; }
  });
  window.addEventListener('pointercancel', function () { ptr = null; });

  canvas.addEventListener('click', function (ev) {
    if (suppressClick) { suppressClick = false; return; }
    if (nowMs() - lastTouchEndAt < 500) return;
    if (nowMs() - lastFsBtnAt < 350) return;
    if (mode !== 'playing' && mode !== 'paused') return;
    if (mouseClickTimer) {
      window.clearTimeout(mouseClickTimer);
      mouseClickTimer = 0;
      return;
    }
    mouseClickTimer = window.setTimeout(function () {
      mouseClickTimer = 0;
      togglePlay();
    }, 220);
  });
  canvas.addEventListener('dblclick', function (ev) {
    ev.preventDefault();
    if (mode === 'idle') return;
    if (nowMs() - lastTouchEndAt < 500) return;
    if (nowMs() - lastFsBtnAt < 350) return;
    if (mouseClickTimer) {
      window.clearTimeout(mouseClickTimer);
      mouseClickTimer = 0;
    }
    toggleFullScreen();
  });

  /* ================================================================== */
  /* キーボード操作（YouTube 準拠）                                        */
  /* ================================================================== */
  window.addEventListener('keydown', function (ev) {
    if (document.body && document.body.classList.contains('is-script-view')) return;
    if (typeof APP_CONFIG.isModalOpen === 'function') {
      var modalOpen = false;
      try { modalOpen = !!APP_CONFIG.isModalOpen(); } catch (eModal) { modalOpen = false; }
      if (modalOpen) {
        var mk = ev.key;
        if (mk === ' ' || mk === 'Spacebar' || mk === 'k' || mk === 'K' ||
            mk === 'ArrowLeft' || mk === 'ArrowRight' || mk === 'j' || mk === 'J' ||
            mk === 'l' || mk === 'L' || mk === 'f' || mk === 'F' || mk === 'Escape') {
          ev.preventDefault();
        }
        return;
      }
    }
    var t = ev.target;
    var inField = !!(t && t.matches && t.matches('input,button,select,textarea,a,summary,audio,[contenteditable="true"]'));
    if (ev.key === 'Escape') {
      if (isFsActive()) {
        ev.preventDefault();
        exitFullScreen();
      }
      return;
    }
    if (inField) return;
    if (mode === 'idle') return;
    var k = ev.key;
    if (k === ' ' || k === 'Spacebar' || k === 'k' || k === 'K') {
      ev.preventDefault();
      togglePlay();
      return;
    }
    if (k === 'ArrowLeft' || k === 'ArrowRight') {
      ev.preventDefault();
      if (ev.ctrlKey) {
        if (k === 'ArrowLeft') prevScene(); else nextScene();
      } else {
        var d = (k === 'ArrowLeft') ? -5 : 5;
        if (mode !== 'ended') skipSeconds(d, true);
      }
      return;
    }
    if (k === 'j' || k === 'J') {
      ev.preventDefault();
      if (mode !== 'ended') skipSeconds(-10, true);
      return;
    }
    if (k === 'l' || k === 'L') {
      ev.preventDefault();
      if (mode !== 'ended') skipSeconds(10, true);
      return;
    }
    if ((k === 'p' || k === 'P') && ev.shiftKey) {
      ev.preventDefault();
      prevScene();
      return;
    }
    if ((k === 'n' || k === 'N') && ev.shiftKey) {
      ev.preventDefault();
      nextScene();
      return;
    }
    if (k === '<' || k === '>' || ((k === ',' || k === '.') && ev.shiftKey)) {
      ev.preventDefault();
      stepRate(k === '<' || k === ',' ? -1 : 1);
      return;
    }
    if (k === 'f' || k === 'F') {
      ev.preventDefault();
      toggleFullScreen();
      return;
    }
  });
  document.addEventListener('visibilitychange', function () {
    if (!document.hidden) return;
    if (mode === 'playing') pausePlayback();
  });
  window.addEventListener('pagehide', function () {
    cancelSpeech();
    stopNarrationAudio();
  });

  /* ================================================================== */
  /* 絵付き脚本モード（解説ブログ風 1 カラム）                             */
  /* ================================================================== */
  var scriptGen = 0;
  var scriptPrevPlayback = null;
  var scriptBlobUrls = [];
  var scriptObserver = null;
  var scriptRenderQueue = [];
  var scriptRenderBusy = false;
  var scriptStillCanvas = document.createElement('canvas');
  scriptStillCanvas.width = LOGICAL_W;
  scriptStillCanvas.height = LOGICAL_H;
  var scriptStillCtx = scriptStillCanvas.getContext('2d');

  function isScriptView() {
    return !!(document.body && document.body.classList.contains('is-script-view'));
  }
  function updateScriptToggleUI() {
    var on = isScriptView();
    if (!scriptToggleBtn) return;
    scriptToggleBtn.textContent = on ? '動画で見る' : '脚本で読む';
    scriptToggleBtn.setAttribute('aria-pressed', on ? 'true' : 'false');
    scriptToggleBtn.hidden = on ? false : (mode === 'idle' || !STEPS.length);
  }
  function revokeScriptBlobs() {
    for (var i = 0; i < scriptBlobUrls.length; i++) {
      try { URL.revokeObjectURL(scriptBlobUrls[i]); } catch (e) { /* noop */ }
    }
    scriptBlobUrls = [];
  }
  function clearScriptView() {
    scriptGen++;
    scriptRenderQueue = [];
    scriptRenderBusy = false;
    if (scriptObserver) {
      try { scriptObserver.disconnect(); } catch (e) { /* noop */ }
      scriptObserver = null;
    }
    revokeScriptBlobs();
    if (scriptView) scriptView.innerHTML = '';
  }
  function framesOfStep(st) {
    var raw = (st && Array.isArray(st.scriptFrames)) ? st.scriptFrames : null;
    if (!raw || !raw.length) {
      var singleP = (st && typeof st.scriptP === 'number') ? st.scriptP : 0.88;
      return [{ p: clamp(singleP, 0, 1), label: '' }];
    }
    var out = [];
    for (var i = 0; i < raw.length; i++) {
      var f = raw[i];
      if (typeof f === 'number') {
        out.push({ p: clamp(f, 0, 1), label: '' });
      } else if (f && typeof f.p === 'number') {
        out.push({ p: clamp(f.p, 0, 1), label: (typeof f.label === 'string') ? f.label : '' });
      } else {
        out.push({ p: 0.88, label: '' });
      }
    }
    return out.length ? out : [{ p: 0.88, label: '' }];
  }
  function snapshotForScript(st, p) {
    var slot = slotOf(st) || 1;
    var ms = Math.round(slot * p);
    return {
      p: p, elapsed: ms, ms: ms,
      step: st, stepId: st.id || '', stepIndex: STEPS.indexOf(st),
      episode: EP, ep: EP, total: SCENE_TOTAL,
      W: LOGICAL_W, H: LOGICAL_H,
      C: C, FONT: FONT, TITLE_FONT: TITLE_FONT,
      state: (EP && EP.alphas) ? EP.alphas : null,
      voiceScale: unitVoiceScale(), mode: 'paused'
    };
  }
  function drawScriptStill(st, p) {
    if (!scriptStillCtx || !EP) return false;
    var prevReduced = REDUCED;
    REDUCED = true;
    try {
      if (scriptStillCanvas.width !== LOGICAL_W) scriptStillCanvas.width = LOGICAL_W;
      if (scriptStillCanvas.height !== LOGICAL_H) scriptStillCanvas.height = LOGICAL_H;
      scriptStillCtx.setTransform(1, 0, 0, 1, 0, 0);
      scriptStillCtx.globalAlpha = 1;
      scriptStillCtx.fillStyle = C.bg;
      scriptStillCtx.fillRect(0, 0, LOGICAL_W, LOGICAL_H);
      if (!paperTex) paperTex = makePaper();
      if (paperTex) {
        try {
          scriptStillCtx.fillStyle = paperTex;
          scriptStillCtx.fillRect(0, 0, LOGICAL_W, LOGICAL_H);
        } catch (e0) { /* noop */ }
      }
      drawEpisode(scriptStillCtx, snapshotForScript(st, p));
      return true;
    } catch (e) {
      if (window.console && console.error) console.error('[' + logTag() + '] script still error:', e);
      return false;
    } finally {
      REDUCED = prevReduced;
    }
  }
  function scriptCanvasToUrl(onDone, gen) {
    function finish(url) { onDone(url || null); }
    function fallbackDataUrl() {
      if (gen !== scriptGen) { finish(null); return; }
      var url = '';
      try { url = scriptStillCanvas.toDataURL('image/webp'); } catch (e) { url = ''; }
      if (!url) {
        try { url = scriptStillCanvas.toDataURL('image/png'); } catch (e2) { url = ''; }
      }
      finish(url);
    }
    if (gen !== scriptGen) { finish(null); return; }
    if (typeof scriptStillCanvas.toBlob === 'function') {
      try {
        scriptStillCanvas.toBlob(function (blob) {
          if (gen !== scriptGen) { finish(null); return; }
          if (blob) {
            var u = '';
            try { u = URL.createObjectURL(blob); } catch (e) { u = ''; }
            if (u) { scriptBlobUrls.push(u); finish(u); return; }
          }
          fallbackDataUrl();
        }, 'image/webp', 0.86);
        return;
      } catch (e) { /* fall through to dataURL */ }
    }
    fallbackDataUrl();
  }
  function pumpScriptQueue() {
    if (scriptRenderBusy) return;
    if (!scriptRenderQueue.length) return;
    var job = scriptRenderQueue.shift();
    scriptRenderBusy = true;
    var gen = scriptGen;
    if (!drawScriptStill(job.st, job.p)) {
      scriptRenderBusy = false;
      if (scriptRenderQueue.length) window.setTimeout(pumpScriptQueue, 0);
      return;
    }
    scriptCanvasToUrl(function (url) {
      scriptRenderBusy = false;
      if (gen === scriptGen && url && job.img) {
        job.img.src = url;
      }
      if (scriptRenderQueue.length) window.setTimeout(pumpScriptQueue, 0);
    }, gen);
  }
  function queueScriptFrame(job) {
    if (!job) return;
    scriptRenderQueue.push(job);
    pumpScriptQueue();
  }
  function buildScriptStep(index, observerSupported) {
    var st = STEPS[index];
    var art = document.createElement('article');
    art.className = 'script-step';
    art.id = 'script-step-' + index;

    var head = document.createElement('div');
    head.className = 'script-step__head';
    var no = document.createElement('span');
    no.className = 'script-step__no';
    no.textContent = '#' + (index + 1 < 10 ? '0' : '') + (index + 1);
    var play = document.createElement('button');
    play.type = 'button';
    play.className = 'script-step__play';
    play.textContent = '▶ ここから再生';
    play.addEventListener('click', function () {
      setScriptView(false);
      goStep(index);
    });
    head.appendChild(no);
    head.appendChild(play);
    art.appendChild(head);

    var frames = framesOfStep(st);
    var frameWrap = document.createElement('div');
    frameWrap.className = 'script-frames' + (frames.length > 1 ? ' is-multi' : '');
    for (var f = 0; f < frames.length; f++) {
      var fr = document.createElement('figure');
      fr.className = 'script-frame';
      var box = document.createElement('div');
      box.className = 'script-frame__box';
      var img = document.createElement('img');
      img.decoding = 'async';
      img.alt = frames[f].label || ('Scene ' + (st.scene || 1) + ' 挿絵');
      box.appendChild(img);
      fr.appendChild(box);
      if (frames[f].label) {
        var cap = document.createElement('figcaption');
        cap.className = 'script-frame__label';
        cap.textContent = frames[f].label;
        fr.appendChild(cap);
      }
      frameWrap.appendChild(fr);
      var job = { img: img, st: st, p: frames[f].p };
      if (observerSupported && scriptObserver) {
        box.__scriptJob = job;
        scriptObserver.observe(box);
      } else {
        queueScriptFrame(job);
      }
    }
    art.appendChild(frameWrap);

    var speech = document.createElement('p');
    speech.className = 'script-step__speech';
    speech.textContent = (typeof st.speech === 'string') ? st.speech : '';
    art.appendChild(speech);
    callENH('renderInlineGlossary', art, st);
    return art;
  }
  function buildScriptView() {
    if (!scriptView) return;
    clearScriptView();
    if (!EP || !STEPS.length) return;
    var gen = scriptGen;
    var frag = document.createDocumentFragment();

    var scenes = [];
    var seen = {};
    for (var i = 0; i < STEPS.length; i++) {
      var sc = STEPS[i].scene || 1;
      if (!seen[sc]) { seen[sc] = true; scenes.push(sc); }
    }
    scenes.sort(function (a, b) { return a - b; });

    var nav = document.createElement('nav');
    nav.className = 'script-nav';
    nav.setAttribute('aria-label', 'シーン目次');
    for (var n = 0; n < scenes.length; n++) {
      var link = document.createElement('a');
      link.href = '#script-scene-' + scenes[n];
      link.textContent = 'Scene ' + scenes[n];
      nav.appendChild(link);
    }
    frag.appendChild(nav);

    var observerSupported = (typeof IntersectionObserver === 'function');
    if (observerSupported) {
      scriptObserver = new IntersectionObserver(function (entries) {
        for (var e = 0; e < entries.length; e++) {
          var ent = entries[e];
          if (!ent.isIntersecting) continue;
          var el = ent.target;
          if (scriptObserver) {
            try { scriptObserver.unobserve(el); } catch (err) { /* noop */ }
          }
          var job = el.__scriptJob;
          if (gen === scriptGen && job) {
            el.__scriptJob = null;
            queueScriptFrame(job);
          }
        }
      }, { rootMargin: '400px 0px', threshold: 0.01 });
    }

    for (var s = 0; s < scenes.length; s++) {
      var sceneNo = scenes[s];
      var sec = document.createElement('section');
      sec.className = 'script-scene';
      sec.id = 'script-scene-' + sceneNo;
      var h = document.createElement('h2');
      h.className = 'script-scene__title';
      var noSpan = document.createElement('span');
      noSpan.className = 'script-scene__no';
      noSpan.textContent = 'Scene ' + sceneNo;
      h.appendChild(noSpan);
      var titleText = sceneTitleOf(sceneNo);
      if (titleText) {
        var titleSpan = document.createElement('span');
        titleSpan.textContent = titleText;
        h.appendChild(titleSpan);
      }
      sec.appendChild(h);
      for (var k = 0; k < STEPS.length; k++) {
        if ((STEPS[k].scene || 1) !== sceneNo) continue;
        sec.appendChild(buildScriptStep(k, observerSupported));
      }
      frag.appendChild(sec);
    }
    scriptView.appendChild(frag);
    if (typeof APP_CONFIG.onRenderScriptExtra === 'function') {
      try {
        APP_CONFIG.onRenderScriptExtra(scriptView, { EP: EP, UNIT: UNIT, STEPS: STEPS, scenes: scenes });
      } catch (eEx) { /* noop */ }
    }
  }
  function setScriptView(on) {
    if (on) {
      /* 脚本ビューを開く前の再生状態・位置を記憶（閉じたときに復帰） */
      if (APP_CONFIG.restoreOnScriptClose !== false && !isScriptView()) {
        scriptPrevPlayback = { mode: mode, idx: idx, elapsed: elapsed };
      }
      cancelSpeech();
      pausePlayback();
      if (isFsActive()) exitFullScreen();
      hideTouchHud();
      document.body.classList.add('is-script-view');
      if (scriptView) scriptView.hidden = false;
      buildScriptView();
      if (STEPS[idx]) {
        var block = document.getElementById('script-step-' + idx);
        if (block) {
          block.classList.add('is-current');
          try { block.scrollIntoView({ block: 'start' }); } catch (e) { try { block.scrollIntoView(); } catch (e2) { /* noop */ } }
        }
      }
      updateScriptToggleUI();
    } else {
      document.body.classList.remove('is-script-view');
      if (scriptView) scriptView.hidden = true;
      clearScriptView();
      updateScriptToggleUI();
      var snap = scriptPrevPlayback;
      scriptPrevPlayback = null;
      if (APP_CONFIG.restoreOnScriptClose !== false && snap && snap.mode === 'playing' &&
          STEPS.length && idx === snap.idx && mode !== 'playing') {
        elapsed = clamp(snap.elapsed, 0, slotOf(STEPS[idx]));
        setMode('playing');
        var rst = STEPS[idx];
        if (rst) armNarration(rst, elapsed);
        syncPlayButtons();
      }
    }
  }


  /* ================================================================== */
  /* イベント配線                                                          */
  /* ================================================================== */
  if (playBtn) playBtn.addEventListener('click', function () {
    if (mode === 'idle') return;
    if (mode === 'ended') { restartAll(); return; }
    togglePlay();
  });
  if (stagePlay) stagePlay.addEventListener('click', function (ev) {
    ev.stopPropagation();
    if (mode === 'ended') { restartAll(); return; }
    togglePlay();
  });
  if (stageCenterPlay) stageCenterPlay.addEventListener('click', function (ev) {
    ev.stopPropagation();
    if (nowMs() - hudShownAt < 280) return;
    if (mode === 'ended') { restartAll(); return; }
    togglePlay();
    scheduleTouchHudHide();
  });
  if (stagePrevBtn) stagePrevBtn.addEventListener('click', function (ev) {
    ev.stopPropagation();
    if (nowMs() - hudShownAt < 280) return;
    prevScene();
    scheduleTouchHudHide();
  });
  if (stageNextBtn) stageNextBtn.addEventListener('click', function (ev) {
    ev.stopPropagation();
    if (nowMs() - hudShownAt < 280) return;
    nextScene();
    scheduleTouchHudHide();
  });
  if (prevBtn) prevBtn.addEventListener('click', prevScene);
  if (nextBtn) nextBtn.addEventListener('click', nextScene);
  if (rewindBtn) rewindBtn.addEventListener('click', function () { skipSeconds(-5, true); });
  if (forwardBtn) forwardBtn.addEventListener('click', function () { skipSeconds(5, true); });
  if (stageFsBtn) {
    var fsBtnPtr = { down: false, id: null, x: 0, y: 0 };
    var fsBtnSuppressClickUntil = 0;
    stageFsBtn.addEventListener('pointerdown', function (ev) {
      ev.stopPropagation();
      var pt = ev.pointerType || 'mouse';
      if (pt === 'mouse') return;
      fsBtnPtr.down = true;
      fsBtnPtr.id = (ev.pointerId !== undefined) ? ev.pointerId : null;
      fsBtnPtr.x = ev.clientX || 0;
      fsBtnPtr.y = ev.clientY || 0;
    });
    function finishFsBtnPointer(ev) {
      if (!fsBtnPtr.down) return;
      if (ev && ev.pointerId !== undefined && fsBtnPtr.id !== null && ev.pointerId !== fsBtnPtr.id) return;
      fsBtnPtr.down = false;
      var dx = (ev.clientX || 0) - fsBtnPtr.x;
      var dy = (ev.clientY || 0) - fsBtnPtr.y;
      if (dx * dx + dy * dy > 18 * 18) return;
      var now = nowMs();
      fsBtnSuppressClickUntil = now + 450;
      lastFsBtnAt = now;
      toggleFullScreen();
    }
    stageFsBtn.addEventListener('pointerup', function (ev) {
      finishFsBtnPointer(ev);
    });
    stageFsBtn.addEventListener('pointercancel', function () {
      fsBtnPtr.down = false;
      fsBtnPtr.id = null;
    });
    stageFsBtn.addEventListener('click', function (ev) {
      ev.stopPropagation();
      var now = nowMs();
      if (now < fsBtnSuppressClickUntil) return;
      lastFsBtnAt = now;
      toggleFullScreen();
    });
  }
  if (fsBtn) fsBtn.addEventListener('click', toggleFullScreen);
  if (backToUnitsBtn) backToUnitsBtn.addEventListener('click', returnToUnits);
  if (scriptToggleBtn) scriptToggleBtn.addEventListener('click', function () {
    if (isScriptView()) setScriptView(false);
    else if (STEPS.length) setScriptView(true);
  });
  if (againBtn) againBtn.addEventListener('click', restartAll);
  if (endUnitsBtn) endUnitsBtn.addEventListener('click', returnToUnits);
  if (endScriptBtn) endScriptBtn.addEventListener('click', function () {
    if (STEPS.length) setScriptView(true);
  });
  if (continueBtn) continueBtn.addEventListener('click', continuePrompt);

  /* 速度ボタン：クリックでサイクル、長押し 380ms で一時 2.0x */
  if (rateBtn) {
    var holdTimer = 0;
    var holdFired = false;
    var suppressRateClick = false;
    var clearHoldTimer = function () {
      if (holdTimer) { window.clearTimeout(holdTimer); holdTimer = 0; }
    };
    var releaseHold = function () {
      clearHoldTimer();
      if (holdFired) {
        holdFired = false;
        suppressRateClick = true;
        clearTempRate();
      }
    };
    rateBtn.addEventListener('pointerdown', function (ev) {
      if (ev.button !== undefined && ev.button !== 0 && ev.pointerType === 'mouse') return;
      clearHoldTimer();
      holdFired = false;
      holdTimer = window.setTimeout(function () {
        holdTimer = 0;
        holdFired = true;
        setTempRate(2.0);
        showStageToast('一時 2.0x');
      }, 380);
    });
    rateBtn.addEventListener('pointerup', releaseHold);
    rateBtn.addEventListener('pointerleave', releaseHold);
    rateBtn.addEventListener('pointercancel', releaseHold);
    rateBtn.addEventListener('click', function () {
      if (suppressRateClick) { suppressRateClick = false; return; }
      savedRateBeforeTemp = null;
      rateIdx = (rateIdx + 1) % RATES.length;
      applyPlayRate(RATES[rateIdx], false);
      showStageToast('速度 ' + rateBtn.textContent);
    });
  }

  /* 字幕トグル（ENABLE_SUBTITLES=true でのみ表示） */
  if (fsSubBtn) {
    fsSubBtn.addEventListener('click', function () {
      if (!ENABLE_SUBTITLES) return;
      document.body.classList.toggle('no-subtitles');
      var off = document.body.classList.contains('no-subtitles');
      fsSubBtn.textContent = off ? '字幕 OFF' : '字幕 ON';
      fsSubBtn.classList.toggle('ctrl--active', !off);
      fsSubBtn.setAttribute('aria-pressed', off ? 'false' : 'true');
    });
  }

  /* シークバー */
  function seekValueToMs(val) {
    var vs = unitVoiceScale() || 1;
    return parseFloat(val) * 1000 * vs;
  }
  if (seekRange) {
    seekRange.addEventListener('input', function () {
      seekDragging = true;
      var ms = seekValueToMs(seekRange.value);
      var vs = unitVoiceScale() || 1;
      var maxSec = (TL.total || 0) / 1000 / vs;
      if (seekTime) seekTime.textContent = fmtClock(parseFloat(seekRange.value)) + ' / ' + fmtClock(maxSec);
    });
    seekRange.addEventListener('change', function () {
      seekDragging = false;
      seekTo(seekValueToMs(seekRange.value), mode === 'playing');
    });
    seekRange.addEventListener('pointerup', function () {
      if (seekDragging) {
        seekDragging = false;
      }
    });
  }
  if (seekTrack && seekTip) {
    seekTrack.addEventListener('mousemove', function (ev) {
      var rect = seekTrack.getBoundingClientRect();
      if (!rect.width) return;
      var frac = clamp((ev.clientX - rect.left) / rect.width, 0, 1);
      var vs = unitVoiceScale() || 1;
      var maxSec = (TL.total || 0) / 1000 / vs;
      seekTip.textContent = fmtClock(frac * maxSec);
      seekTip.style.left = (frac * 100).toFixed(2) + '%';
      seekTip.hidden = false;
    });
    seekTrack.addEventListener('mouseleave', function () {
      seekTip.hidden = true;
    });
  }

  /* ================================================================== */
  /* 初期化                                                                */
  /* ================================================================== */


  updateVoiceNote();
  syncFsButtons();
  setMode('idle');
  measure();
  applyPlayRate(1.0, false);
  buildTimeline();
  renderCards();
  window.addEventListener('load', onResize);
  window.requestAnimationFrame(frame);
