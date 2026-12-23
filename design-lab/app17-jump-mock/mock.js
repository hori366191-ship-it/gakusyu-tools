/* 漢字の成り立ち 歴史ジャンプ型モック — 画面制御
 * 本番 site/app17/app.js と同じ手順で v2 エンジン（墨アニメーション・スクラバー・目盛りスナップ・再生/一時停止）を駆動し、
 * 歴史ジャンプ演出（案A / 案B / 案C）と検証コントロールバーを追加する。
 */
(function () {
  'use strict';

  var DATA = window.KANJI_ORIGIN_DATA;
  var MORPH = window.KanjiMorph;
  var V2 = window.APP17V2Engine;
  var MOCK = window.APP17_JUMP_MOCK;
  if (!DATA || !MORPH || !V2 || !MOCK) return;

  // ---------- DOM ----------
  var dialogEl = document.getElementById('mockDialog');
  var morphSvgEl = document.getElementById('morphSvg');
  var morphStageEl = document.getElementById('morphStage');
  var readingsEl = document.getElementById('dialogReadings');
  var memoEl = document.getElementById('dialogMemo');
  var jumpNoteEl = document.getElementById('jumpNote');
  var rangeWrapEl = document.getElementById('rangeWrap');
  var trackFxEl = document.getElementById('trackFx');
  var sliderEl = document.getElementById('morphSlider');
  var ticksEl = document.getElementById('ticksEl');
  var playBtn = document.getElementById('playToggleBtn');
  var prevBtn = document.getElementById('prevKanjiBtn');
  var nextBtn = document.getElementById('nextKanjiBtn');
  var noteModalEl = document.getElementById('noteModal');
  var noteDialogEl = noteModalEl.querySelector('.k17-note-dialog');
  var noteTitleEl = document.getElementById('noteDialogTitle');
  var noteBodyEl = document.getElementById('noteDialogBody');
  var closeNoteBtn = document.getElementById('closeNoteModalBtn');
  var kanjiSegEl = document.getElementById('kanjiSeg');
  var variantSegEl = document.getElementById('variantSeg');
  var themeSegEl = document.getElementById('themeSeg');

  // ---------- State ----------
  var state = {
    kanji: '四',
    variant: 'a',
    theme: 'default',
    p: 1,
    playing: false,
    noteSuspended: false,
    elapsedMs: 0,
    lastDir: -1,
    rafId: 0,
    lastFrameTime: 0,
    stageCount: 3,
    plan: null,
    renderer: null,
    item: null,
    jump: null,
    lastNoteTriggerEl: null
  };

  var tickBtns = [];
  var byChar = {};
  (DATA.items || []).forEach(function (it) { if (it && it.char) byChar[it.char] = it; });

  // ---------- Helpers ----------
  function clamp01(v) { return Math.max(0, Math.min(1, v)); }

  function getOriginNote(key) {
    var notes = DATA.originNotes || {};
    if (typeof key !== 'string' || !Object.prototype.hasOwnProperty.call(notes, key)) return null;
    var note = notes[key];
    return note && typeof note === 'object' && Array.isArray(note.sections) && note.sections.length > 0 ? note : null;
  }

  function syncPlayButton() {
    playBtn.setAttribute('aria-pressed', String(state.playing));
    playBtn.setAttribute('aria-label', state.playing ? '一時停止' : '再生');
  }

  // ---------- メタ（読み・解説・?ボタン） ----------
  function createNoteButton(noteKey) {
    var btn = document.createElement('button');
    btn.type = 'button';
    btn.className = 'k17-note-btn';
    btn.textContent = '?';
    var label = '「' + noteKey + '」の成り立ちの補足を見る';
    btn.setAttribute('aria-label', label);
    btn.setAttribute('title', label);
    btn.setAttribute('aria-haspopup', 'dialog');
    btn.setAttribute('data-note-key', noteKey);
    btn.addEventListener('click', function () {
      openNoteDialog(noteKey, btn, 'main');
    });
    return btn;
  }

  function renderMeta(item) {
    // 読み
    readingsEl.innerHTML = '';
    var onList = item.on || [];
    var kunList = item.kun || [];
    if (onList.length > 0) {
      var onEl = document.createElement('span');
      onEl.className = 'k17-reading--on';
      onEl.textContent = onList.join('・');
      readingsEl.appendChild(onEl);
    }
    if (onList.length > 0 && kunList.length > 0) {
      var sep = document.createElement('span');
      sep.className = 'k17-reading-sep';
      sep.setAttribute('aria-hidden', 'true');
      readingsEl.appendChild(sep);
    }
    if (kunList.length > 0) {
      var kunEl = document.createElement('span');
      kunEl.className = 'k17-reading--kun';
      kunEl.textContent = kunList.join('　');
      readingsEl.appendChild(kunEl);
    }

    // 解説文（モック側で上書きした memo を表示）
    memoEl.innerHTML = '';
    var mainEl = document.createElement('p');
    mainEl.className = 'k17-memo__main';
    mainEl.textContent = item.memo || '';
    var mainNoteKey = item.noteKey || item.char;
    if (getOriginNote(mainNoteKey)) {
      mainEl.appendChild(createNoteButton(mainNoteKey));
    }
    memoEl.appendChild(mainEl);

    morphSvgEl.setAttribute('aria-label', item.char + 'の成り立ちアニメーション');
  }

  // ---------- 目盛り（スナップ） ----------
  function buildTicks() {
    var plan = state.plan;
    var items = plan.items;
    var n = items.length;

    // ティックドット
    var oldDots = Array.prototype.slice.call(rangeWrapEl.querySelectorAll('.k17-tick-dot'));
    oldDots.forEach(function (d) { d.remove(); });
    for (var i = 0; i < n; i++) {
      var dot = document.createElement('span');
      dot.className = 'k17-tick-dot';
      dot.style.left = (Math.round(plan.stops[i] * 100000) / 1000) + '%';
      dot.setAttribute('aria-hidden', 'true');
      rangeWrapEl.appendChild(dot);
    }

    // 目盛りボタン
    tickBtns = [];
    ticksEl.innerHTML = '';
    for (var k = 0; k < n; k++) {
      (function (idx) {
        var btn = document.createElement('button');
        btn.type = 'button';
        btn.className = 'k17-tick-btn';
        btn.setAttribute('data-snap', String(plan.stops[idx]));
        btn.textContent = items[idx].label;
        btn.addEventListener('click', function () {
          stopAnimation();
          drawFrame(plan.stops[idx]);
        });
        ticksEl.appendChild(btn);
        tickBtns.push(btn);
      })(k);
    }
  }

  // ---------- 進行度 → 描画 ----------
  function inJumpRange(p) {
    var j = state.jump;
    if (!j || !state.plan) return false;
    var stops = state.plan.stops;
    var a = stops[j.from];
    var b = stops[j.to];
    if (typeof a !== 'number' || typeof b !== 'number') return false;
    return p >= a - 1e-6 && p <= b + 1e-6;
  }

  function drawFrame(pRaw) {
    var p = clamp01(pRaw);
    state.p = p;
    if (state.renderer && typeof state.renderer.draw === 'function') {
      state.renderer.draw(p);
    }

    var pct = Math.round(p * 1000) / 10;
    sliderEl.value = String(p);
    sliderEl.style.setProperty('--k17-progress', pct + '%');

    var nearestIdx = -1;
    var bestDiff = Infinity;
    for (var i = 0; i < tickBtns.length; i++) {
      var val = parseFloat(tickBtns[i].getAttribute('data-snap'));
      var diff = Math.abs(p - val);
      if (diff <= bestDiff) { bestDiff = diff; nearestIdx = i; }
    }
    for (var k = 0; k < tickBtns.length; k++) {
      tickBtns[k].classList.toggle('is-active', k === nearestIdx);
    }

    dialogEl.classList.toggle('is-passing', inJumpRange(p));
  }

  // ---------- 再生ループ（本番 app.js と同一） ----------
  function tick(now) {
    if (!state.playing || state.noteSuspended) { state.rafId = 0; return; }
    var dt = Math.min(80, Math.max(0, now - state.lastFrameTime));
    state.lastFrameTime = now;
    var n = state.stageCount || 3;
    var cycle = V2.cycleForStageCount(n).total;
    state.elapsedMs = (state.elapsedMs + dt) % cycle;
    var sample = V2.sampleCycleInfo(state.elapsedMs, n);
    state.lastDir = sample.dir;
    drawFrame(sample.p);
    state.rafId = requestAnimationFrame(tick);
  }

  function startAnimation(resetTimeline) {
    var n = state.stageCount || 3;
    state.elapsedMs = resetTimeline ? 0 : V2.cycleTimeForP(state.p, n, state.lastDir === 1 ? 1 : -1);
    state.playing = true;
    state.lastFrameTime = performance.now();
    syncPlayButton();
    if (!state.rafId && !state.noteSuspended) {
      state.rafId = requestAnimationFrame(tick);
    }
    syncUrl();
  }

  function stopAnimation() {
    state.playing = false;
    if (state.rafId) {
      cancelAnimationFrame(state.rafId);
      state.rafId = 0;
    }
    syncPlayButton();
  }

  function togglePlayback() {
    if (!state.item) return;
    if (state.playing) stopAnimation();
    else startAnimation(state.p > 0.99);
  }

  // ---------- トラック上の区間マーカー（案A / 案C） ----------
  function buildTrackFx() {
    trackFxEl.innerHTML = '';
    var j = state.jump;
    var plan = state.plan;
    if (!j || !plan) return;
    if (state.variant === 'b') return;

    var stops = plan.stops;
    var from = stops[j.from];
    var to = stops[j.to];
    var leftPct = from * 100;
    var widthPct = (to - from) * 100;
    var centerPct = ((from + to) / 2) * 100;

    if (state.variant === 'a') {
      if (j.strong) {
        var band = document.createElement('span');
        band.className = 'mock-seg-band';
        band.style.left = leftPct + '%';
        band.style.width = widthPct + '%';
        trackFxEl.appendChild(band);

        var pill = document.createElement('span');
        pill.className = 'mock-seg-pill';
        pill.style.left = centerPct + '%';
        pill.textContent = j.symbol + ' ' + j.pill;
        trackFxEl.appendChild(pill);
      } else {
        var dot = document.createElement('span');
        dot.className = 'mock-seg-dot';
        dot.style.left = centerPct + '%';
        trackFxEl.appendChild(dot);
      }
    } else if (state.variant === 'c') {
      var badge = document.createElement('span');
      badge.className = 'mock-seg-badge' + (j.strong ? ' mock-seg-badge--strong' : '');
      badge.style.left = centerPct + '%';
      badge.textContent = j.symbol;
      trackFxEl.appendChild(badge);
    }
  }

  // ---------- 解説エリア先頭のジャンプ注記（案A / 案B / 案C） ----------
  function renderJumpNote() {
    jumpNoteEl.innerHTML = '';
    var j = state.jump;
    if (!j) {
      jumpNoteEl.hidden = true;
      jumpNoteEl.removeAttribute('data-variant');
      return;
    }
    jumpNoteEl.hidden = false;
    jumpNoteEl.setAttribute('data-variant', state.variant);

    var el;
    if (state.variant === 'a') {
      // 案A: 1 行の短い注記ライン（③は朱系アクセント、①②④は落ち着いた無彩色）
      el = document.createElement('div');
      el.className = 'mock-note-line ' + (j.strong ? 'mock-note-line--strong' : 'mock-note-line--quiet');
      var tag = document.createElement('span');
      tag.className = 'mock-note-line__tag';
      if (j.strong) {
        var sym = document.createElement('span');
        sym.className = 'mock-note-line__sym';
        sym.textContent = j.symbol;
        tag.appendChild(sym);
      }
      tag.appendChild(document.createTextNode(j.label));
      var txt = document.createElement('span');
      txt.className = 'mock-note-line__text';
      txt.textContent = j.body;
      el.appendChild(tag);
      el.appendChild(txt);
    } else if (state.variant === 'b') {
      // 案B: 独立した注記ブロック（③は朱の強いコールアウト、①②④は極淡・控えめ）
      if (j.strong) {
        el = document.createElement('aside');
        el.className = 'mock-callout mock-callout--strong';
        var icon = document.createElement('span');
        icon.className = 'mock-callout__icon';
        icon.setAttribute('aria-hidden', 'true');
        icon.textContent = j.symbol;
        var wrap = document.createElement('div');
        wrap.className = 'mock-callout__content';
        var label = document.createElement('p');
        label.className = 'mock-callout__label';
        label.textContent = j.label;
        var body = document.createElement('p');
        body.className = 'mock-callout__body';
        body.textContent = j.body;
        wrap.appendChild(label);
        wrap.appendChild(body);
        el.appendChild(icon);
        el.appendChild(wrap);
      } else {
        el = document.createElement('aside');
        el.className = 'mock-callout mock-callout--quiet';
        var qtag = document.createElement('span');
        qtag.className = 'mock-callout__tag';
        qtag.textContent = j.tag;
        var qbody = document.createElement('span');
        qbody.className = 'mock-callout__text';
        qbody.textContent = j.body;
        el.appendChild(qtag);
        el.appendChild(qbody);
      }
    } else {
      // 案C: 1 行コンパクト帯（③は朱ピル、①②④はアウトライン小タグ）
      el = document.createElement('div');
      el.className = 'mock-band ' + (j.strong ? 'mock-band--strong' : 'mock-band--quiet');
      var t = document.createElement('span');
      t.className = j.strong ? 'mock-band__pill' : 'mock-band__tag';
      t.textContent = j.tag;
      var s = document.createElement('span');
      s.className = 'mock-band__text';
      s.textContent = j.short;
      el.appendChild(t);
      el.appendChild(s);
    }
    jumpNoteEl.appendChild(el);
  }

  // ---------- 補足ダイアログ ----------
  function openNoteDialog(noteKey, triggerEl) {
    var note = getOriginNote(noteKey);
    if (!note) return;
    state.lastNoteTriggerEl = triggerEl || null;
    state.noteSuspended = true;
    if (state.rafId) { cancelAnimationFrame(state.rafId); state.rafId = 0; }

    noteDialogEl.setAttribute('data-note-role', 'main');
    noteTitleEl.textContent = note.title || ('「' + noteKey + '」の補足');
    noteBodyEl.innerHTML = '';

    for (var i = 0; i < note.sections.length; i++) {
      var sec = note.sections[i];
      var secEl = document.createElement('section');
      secEl.className = 'k17-note-section';
      if (sec.heading) {
        var h = document.createElement('h3');
        h.className = 'k17-note-section__heading';
        h.textContent = sec.heading;
        secEl.appendChild(h);
      }
      if (sec.body) {
        var b = document.createElement('p');
        b.className = 'k17-note-section__body';
        b.textContent = sec.body;
        secEl.appendChild(b);
      }
      noteBodyEl.appendChild(secEl);
    }

    noteModalEl.hidden = false;
    noteBodyEl.scrollTop = 0;
    requestAnimationFrame(function () { noteDialogEl.focus({ preventScroll: true }); });
  }

  function closeNoteDialog(opts) {
    if (noteModalEl.hidden) return;
    var options = opts || {};
    noteModalEl.hidden = true;
    state.noteSuspended = false;
    var trigger = state.lastNoteTriggerEl;
    state.lastNoteTriggerEl = null;
    if (state.playing && !state.rafId) {
      state.lastFrameTime = performance.now();
      state.rafId = requestAnimationFrame(tick);
    }
    if (options.restoreFocus !== false && trigger && typeof trigger.focus === 'function') {
      trigger.focus({ preventScroll: true });
    }
  }

  // ---------- 漢字の切替 ----------
  function openKanji(ch, opts) {
    var item = byChar[ch];
    if (!item) return;
    var options = opts || {};
    closeNoteDialog({ restoreFocus: false });
    stopAnimation();

    state.kanji = ch;
    state.item = item;
    state.jump = Object.prototype.hasOwnProperty.call(MOCK.jumps, ch) ? MOCK.jumps[ch] : null;

    var entry = V2.getV2Entry(ch);
    if (!entry) return;

    state.plan = V2.buildStagePlan(entry);
    state.stageCount = state.plan.N || 3;
    state.renderer = V2.createStageRenderer(morphSvgEl, entry, item);

    dialogEl.setAttribute('data-render-mode', 'v2');
    dialogEl.setAttribute('data-jump-kind', state.jump ? state.jump.kind : 'none');

    buildTicks();
    renderMeta(item);
    buildTrackFx();
    renderJumpNote();
    syncBar();

    state.elapsedMs = 0;
    state.lastDir = -1;
    var startP = typeof options.initialP === 'number' ? clamp01(options.initialP) : 1;
    drawFrame(startP);
    if (options.autoPlay) startAnimation(true);
    syncUrl();
  }

  function moveKanji(delta) {
    var samples = MOCK.samples;
    var idx = 0;
    for (var i = 0; i < samples.length; i++) if (samples[i].char === state.kanji) idx = i;
    var next = (idx + delta + samples.length) % samples.length;
    openKanji(samples[next].char, { initialP: 1, autoPlay: false });
  }

  // ---------- コントロールバー ----------
  function buildKanjiChips() {
    kanjiSegEl.innerHTML = '';
    MOCK.samples.forEach(function (s) {
      var btn = document.createElement('button');
      btn.type = 'button';
      btn.className = 'mock-chip mock-chip--kanji';
      btn.setAttribute('data-kanji', s.char);
      var chEl = document.createElement('span');
      chEl.className = 'mock-chip__ch';
      chEl.textContent = s.char;
      var subEl = document.createElement('span');
      subEl.className = 'mock-chip__sub';
      subEl.textContent = s.short;
      btn.appendChild(chEl);
      btn.appendChild(subEl);
      btn.addEventListener('click', function () {
        openKanji(s.char, { initialP: 1, autoPlay: false });
      });
      kanjiSegEl.appendChild(btn);
    });
  }

  function syncBar() {
    var i;
    var kChips = kanjiSegEl.querySelectorAll('.mock-chip');
    for (i = 0; i < kChips.length; i++) {
      kChips[i].classList.toggle('is-active', kChips[i].getAttribute('data-kanji') === state.kanji);
    }
    var vChips = variantSegEl.querySelectorAll('.mock-chip');
    for (i = 0; i < vChips.length; i++) {
      vChips[i].classList.toggle('is-active', vChips[i].getAttribute('data-variant') === state.variant);
    }
    var tChips = themeSegEl.querySelectorAll('.mock-chip');
    for (i = 0; i < tChips.length; i++) {
      tChips[i].classList.toggle('is-active', tChips[i].getAttribute('data-theme') === state.theme);
    }
  }

  function setVariant(v) {
    if (v !== 'a' && v !== 'b' && v !== 'c') v = 'a';
    state.variant = v;
    dialogEl.setAttribute('data-variant', v);
    buildTrackFx();
    renderJumpNote();
    syncBar();
    syncUrl();
  }

  function setTheme(t) {
    if (t !== 'pop' && t !== 'forest') t = 'default';
    state.theme = t;
    if (t === 'default') document.documentElement.removeAttribute('data-theme');
    else document.documentElement.setAttribute('data-theme', t);
    syncBar();
    syncUrl();
  }

  // ---------- URL 同期（共有・視覚確認用） ----------
  function syncUrl() {
    if (!state.item) return;
    try {
      var q = new URLSearchParams();
      q.set('kanji', state.kanji);
      q.set('variant', state.variant);
      q.set('theme', state.theme);
      q.set('p', String(Math.round(state.p * 1000) / 1000));
      q.set('autoplay', state.playing ? '1' : '0');
      var url = location.pathname + '?' + q.toString();
      history.replaceState(null, '', url);
    } catch (e) { /* ignore */ }
  }

  // ---------- イベント配線 ----------
  playBtn.addEventListener('click', togglePlayback);
  if (morphStageEl) morphStageEl.addEventListener('click', togglePlayback);
  prevBtn.addEventListener('click', function () { moveKanji(-1); });
  nextBtn.addEventListener('click', function () { moveKanji(1); });

  sliderEl.addEventListener('input', function () {
    if (!state.item) return;
    stopAnimation();
    drawFrame(parseFloat(sliderEl.value));
    syncUrl();
  });

  variantSegEl.addEventListener('click', function (e) {
    var btn = e.target && e.target.closest ? e.target.closest('[data-variant]') : null;
    if (!btn) return;
    setVariant(btn.getAttribute('data-variant'));
  });

  themeSegEl.addEventListener('click', function (e) {
    var btn = e.target && e.target.closest ? e.target.closest('[data-theme]') : null;
    if (!btn) return;
    setTheme(btn.getAttribute('data-theme'));
  });

  closeNoteBtn.addEventListener('click', function () { closeNoteDialog(); });
  noteModalEl.addEventListener('click', function (e) {
    if (e.target && e.target.getAttribute('data-note-close') === 'true') closeNoteDialog();
  });

  document.addEventListener('keydown', function (e) {
    if (!noteModalEl.hidden) {
      if (e.key === 'Escape') { e.preventDefault(); closeNoteDialog(); }
      return;
    }
    var tag = document.activeElement ? document.activeElement.tagName : '';
    if (e.key === 'ArrowLeft' && tag !== 'INPUT') { e.preventDefault(); moveKanji(-1); }
    else if (e.key === 'ArrowRight' && tag !== 'INPUT') { e.preventDefault(); moveKanji(1); }
    else if (e.key === ' ') {
      if (tag !== 'BUTTON' && tag !== 'INPUT') { e.preventDefault(); togglePlayback(); }
    }
  });

  // ---------- 初期化 ----------
  function init() {
    var q = new URLSearchParams(location.search);
    var kq = q.get('kanji');
    var kanji = Object.prototype.hasOwnProperty.call(MOCK.jumps, kq) ? kq : '四';
    var vq = q.get('variant');
    var variant = (vq === 'b' || vq === 'c') ? vq : 'a';
    var tq = q.get('theme');
    var theme = (tq === 'pop' || tq === 'forest') ? tq : 'default';
    var pq = parseFloat(q.get('p'));
    var p0 = Number.isFinite(pq) ? clamp01(pq) : 1;
    var aq = q.get('autoplay');
    var autoplay = aq === '1' || aq === 'true';

    buildKanjiChips();
    state.variant = variant;
    dialogEl.setAttribute('data-variant', variant);
    setTheme(theme);

    openKanji(kanji, { initialP: p0, autoPlay: autoplay });
  }

  init();
})();
