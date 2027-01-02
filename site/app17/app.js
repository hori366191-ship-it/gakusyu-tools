/* 漢字の成り立ち（app17）— 一覧UI・検索・拡大モーフィングダイアログ制御 */
(function () {
  'use strict';

  const DATA = window.KANJI_ORIGIN_DATA;
  const MORPH = window.KanjiMorph;
  if (!DATA || !MORPH) return;

  // v2（多時代古文字・メタボール墨変身）は代表字のみ本番移行済み。未移行字は v1 へ自動フォールバック
  const V2 = window.APP17V2Engine || null;
  const PROC = window.App17Procedural || null;

  const SVG_NS = 'http://www.w3.org/2000/svg';
  const REDUCED_MOTION = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  // DOM 要素参照
  const gradeTabsEl = document.getElementById('gradeTabs');
  const gyoPillsEl = document.getElementById('gyoPills');
  const catalogEl = document.getElementById('catalog');
  const searchInputEl = document.getElementById('searchInput');
  const searchClearEl = document.getElementById('searchClear');

  const modalEl = document.getElementById('originModal');
  const dialogEl = modalEl.querySelector('.k17-dialog');
  const closeModalBtn = document.getElementById('closeModalBtn');
  const dialogReadingsEl = document.getElementById('dialogReadings');
  const dialogMemoEl = document.getElementById('dialogMemo');
  const prevKanjiBtn = document.getElementById('prevKanjiBtn');
  const nextKanjiBtn = document.getElementById('nextKanjiBtn');
  const playToggleBtn = document.getElementById('playToggleBtn');
  const morphSliderEl = document.getElementById('morphSlider');
  const rangeWrapEl = modalEl.querySelector('.k17-range-wrap');
  const ticksEl = modalEl.querySelector('.k17-ticks');
  const trackJumpFxEl = document.getElementById('trackJumpFx');
  const dialogJumpNoteEl = document.getElementById('dialogJumpNote');
  let tickBtns = [];

  const noteModalEl = document.getElementById('noteModal');
  const noteDialogEl = noteModalEl.querySelector('.k17-note-dialog');
  const noteDialogTitleEl = document.getElementById('noteDialogTitle');
  const noteDialogBodyEl = document.getElementById('noteDialogBody');
  const closeNoteModalBtn = document.getElementById('closeNoteModalBtn');

  const headerStyleBtn = document.getElementById('headerStyleBtn');
  const dialogStyleBtn = document.getElementById('dialogStyleBtn');
  const styleModalEl = document.getElementById('styleModal');
  const styleDialogEl = styleModalEl ? styleModalEl.querySelector('.k17-style-dialog') : null;
  const styleGridEl = document.getElementById('styleGrid');
  const closeStyleModalBtn = document.getElementById('closeStyleModalBtn');

  const morphStageEl = modalEl.querySelector('.k17-stage');
  const morphSvgEl = document.getElementById('morphSvg');
  const guideLayerEl = document.getElementById('guideLayer');
  const fillLayerEl = document.getElementById('fillLayer');
  const auxLayerEl = document.getElementById('auxLayer');
  const strokeLayerEl = document.getElementById('strokeLayer');

  // 公開済み学年（全6学年公開。未公開学年用「準備中」分岐は互換のため保持）
  const PUBLISHED_GRADES = [1, 2, 3, 4, 5, 6];
  function isPublishedGrade(grade) {
    return PUBLISHED_GRADES.indexOf(Number(grade)) >= 0;
  }

  // 原形イラスト・画風切替に対応するのは小1・小2のみ（小3〜6は古文字⇔現代漢字）
  function supportsArtStyle(grade) {
    return Number(grade) <= 2;
  }

  // 状態
  const state = {
    grade: 1,
    query: '',
    visibleList: [],
    currentItem: null,
    currentIndex: -1,
    p: 1.0,
    playing: false,
    noteSuspended: false,
    styleSuspended: false,
    rafId: 0,
    elapsedMs: 0,
    lastFrameTime: 0,
    lastTriggerEl: null,
    lastNoteTriggerEl: null,
    lastStyleTriggerEl: null,
    stylePreviewChar: null,
    renderMode: 'v1',
    v2Entry: null,
    v2Plan: null,
    v2Renderer: null,
    historyJump: null,
    stageCount: 3,
    lastDir: -1
  };

  // 隠し墨アニメ調整パネル（?tune=1 のときのみ有効化・表示。通常 URL では一切読み込まない）
  const inkTunePanelEl = document.getElementById('inkTunePanel');
  const inkTuneCopyBtn = document.getElementById('inkTuneCopyBtn');
  const inkTuneResetBtn = document.getElementById('inkTuneResetBtn');
  const INK_TUNE_STORAGE_KEY = 'app17-ink-tune-v1';
  const INK_TUNE_PRESETS = {
    delicate: {
      gooDisp: 12, gooBlur: 2.8, gooGain: 20, gooBias: -9.5,
      goo0Disp: 8, goo0Blur: 1.4, goo0Gain: 24, goo0Bias: -11,
      noiseFreq: 0.022, noiseOctaves: 2, wavePower: 1.2,
      overlapSpan: 0.26, pullPos: 0.36, pullScale: 0.3,
      lineArtEnd: 0.22, lineArtMaxWidth: 2.4, inkMixEnd: 0.24
    },
    light: {
      gooDisp: 18, gooBlur: 4.6, gooGain: 26, gooBias: -10.5,
      goo0Disp: 11, goo0Blur: 2, goo0Gain: 30, goo0Bias: -12.2,
      noiseFreq: 0.018, noiseOctaves: 2, wavePower: 1,
      overlapSpan: 0.34, pullPos: 0.42, pullScale: 0.38,
      lineArtEnd: 0.26, lineArtMaxWidth: 3.2, inkMixEnd: 0.28
    }
  };
  let inkTuneControls = [];
  let inkTunePresetBtns = [];
  let inkTuneEnabled = false;
  let inkTuneCopyResetTimer = 0;
  let inkTuneCopyLabel = 'コピー';

  function isInkTuneQueryEnabled() {
    try {
      if (window.location && typeof window.location.search === 'string') {
        const params = new URLSearchParams(window.location.search);
        return params.get('tune') === '1';
      }
    } catch (e) { /* ignore */ }
    return false;
  }

  function formatInkTuneValue(key, value) {
    if (key === 'easing') return String(value);
    if (key === 'noiseOctaves') return String(Math.round(Number(value) || 0));
    const num = Number(value);
    if (!Number.isFinite(num)) return '';
    return String(Math.round(num * 1000) / 1000);
  }

  function saveInkTuneConfig() {
    if (!inkTuneEnabled || !V2 || typeof V2.getInkTuneConfig !== 'function') return;
    try {
      window.localStorage.setItem(INK_TUNE_STORAGE_KEY, JSON.stringify(V2.getInkTuneConfig()));
    } catch (e) { /* ignore */ }
  }

  function resyncInkTunePlayback() {
    if (!inkTuneEnabled || !state.currentItem || state.renderMode !== 'v2' || !V2) return;
    if (state.playing && typeof V2.cycleTimeForP === 'function') {
      state.elapsedMs = V2.cycleTimeForP(state.p, state.stageCount || 3, state.lastDir === 1 ? 1 : -1);
    }
    drawFrame(state.p);
  }

  function syncInkTuneControls() {
    if (!V2 || typeof V2.getInkTuneConfig !== 'function') return;
    const cfg = V2.getInkTuneConfig();
    for (let i = 0; i < inkTuneControls.length; i++) {
      const el = inkTuneControls[i];
      const key = el.getAttribute('data-tune-key');
      if (!key || cfg[key] === undefined) continue;
      el.value = String(cfg[key]);
      const out = inkTunePanelEl.querySelector('[data-tune-val="' + key + '"]');
      if (out) out.textContent = formatInkTuneValue(key, cfg[key]);
    }
  }

  function syncInkTunePresetActive(presetName) {
    for (let i = 0; i < inkTunePresetBtns.length; i++) {
      const b = inkTunePresetBtns[i];
      b.classList.toggle('is-active', Boolean(presetName) && b.getAttribute('data-tune-preset') === presetName);
    }
  }

  function applyInkTuneChange(partial, presetName) {
    if (!inkTuneEnabled || !V2 || typeof V2.setInkTuneConfig !== 'function') return;
    V2.setInkTuneConfig(partial);
    saveInkTuneConfig();
    syncInkTuneControls();
    syncInkTunePresetActive(presetName || null);
    resyncInkTunePlayback();
  }

  function resetInkTuneAll() {
    if (!V2 || typeof V2.resetInkTuneConfig !== 'function') return;
    V2.resetInkTuneConfig();
    saveInkTuneConfig();
    syncInkTuneControls();
    syncInkTunePresetActive('standard');
    resyncInkTunePlayback();
  }

  function copyTextFallback(text) {
    try {
      const ta = document.createElement('textarea');
      ta.value = text;
      ta.setAttribute('readonly', '');
      ta.style.position = 'fixed';
      ta.style.top = '-1000px';
      ta.style.opacity = '0';
      document.body.appendChild(ta);
      ta.select();
      const ok = document.execCommand && document.execCommand('copy');
      document.body.removeChild(ta);
      return Boolean(ok);
    } catch (e) {
      return false;
    }
  }

  function copyInkTuneConfig() {
    if (!V2 || typeof V2.getInkTuneConfig !== 'function') return;
    const text = JSON.stringify(V2.getInkTuneConfig());
    let done;
    try {
      if (typeof navigator !== 'undefined' && navigator.clipboard && typeof navigator.clipboard.writeText === 'function') {
        done = navigator.clipboard.writeText(text).then(function () {
          return true;
        }).catch(function () {
          return copyTextFallback(text);
        });
      } else {
        done = Promise.resolve(copyTextFallback(text));
      }
    } catch (e) {
      done = Promise.resolve(copyTextFallback(text));
    }
    done.then(function (ok) {
      if (!ok || !inkTuneCopyBtn) return;
      if (inkTuneCopyResetTimer) clearTimeout(inkTuneCopyResetTimer);
      inkTuneCopyBtn.textContent = 'コピー済';
      inkTuneCopyResetTimer = setTimeout(function () {
        inkTuneCopyResetTimer = 0;
        if (inkTuneCopyBtn) inkTuneCopyBtn.textContent = inkTuneCopyLabel;
      }, 1200);
    });
  }

  function initInkTunePanel() {
    inkTuneEnabled = isInkTuneQueryEnabled();
    if (!inkTuneEnabled || !inkTunePanelEl || !V2) return;

    // ?tune=1 のときだけ保存済みチューニング値を読み込む
    try {
      const raw = window.localStorage.getItem(INK_TUNE_STORAGE_KEY);
      if (raw && typeof V2.setInkTuneConfig === 'function') {
        const parsed = JSON.parse(raw);
        if (parsed && typeof parsed === 'object') V2.setInkTuneConfig(parsed);
      }
    } catch (e) { /* ignore */ }

    inkTuneControls = Array.prototype.slice.call(inkTunePanelEl.querySelectorAll('[data-tune-key]'));
    inkTunePresetBtns = Array.prototype.slice.call(inkTunePanelEl.querySelectorAll('[data-tune-preset]'));

    for (let i = 0; i < inkTuneControls.length; i++) {
      (function (el) {
        const key = el.getAttribute('data-tune-key');
        if (!key) return;
        function handle() {
          if (key === 'easing') {
            applyInkTuneChange({ easing: el.value }, null);
            return;
          }
          const num = parseFloat(el.value);
          if (!Number.isFinite(num)) return;
          const partial = {};
          partial[key] = num;
          applyInkTuneChange(partial, null);
        }
        el.addEventListener('input', handle);
        if (el.tagName === 'SELECT') el.addEventListener('change', handle);
      })(inkTuneControls[i]);
    }

    for (let i = 0; i < inkTunePresetBtns.length; i++) {
      (function (btn) {
        btn.addEventListener('click', function () {
          const name = btn.getAttribute('data-tune-preset');
          if (name === 'standard') {
            resetInkTuneAll();
          } else if (name && INK_TUNE_PRESETS[name]) {
            applyInkTuneChange(INK_TUNE_PRESETS[name], name);
          }
        });
      })(inkTunePresetBtns[i]);
    }

    if (inkTuneResetBtn) {
      inkTuneResetBtn.addEventListener('click', resetInkTuneAll);
    }
    if (inkTuneCopyBtn) {
      inkTuneCopyLabel = inkTuneCopyBtn.textContent || 'コピー';
      inkTuneCopyBtn.addEventListener('click', copyInkTuneConfig);
    }

    inkTunePanelEl.hidden = false;
    document.body.classList.add('is-tune-open');
    syncInkTuneControls();
  }

  // v1 の SVG レイヤーを破壊せずに表示だけ切り替える（v2 描画時に隠す）
  function setV1LayersHidden(hidden) {
    const layers = [guideLayerEl, fillLayerEl, auxLayerEl, strokeLayerEl];
    for (let i = 0; i < layers.length; i++) {
      const el = layers[i];
      if (!el) continue;
      el.style.display = hidden ? 'none' : '';
    }
  }

  // 現在描画中の SVG 要素キャッシュ
  let renderedFills = [];
  let renderedAux = [];
  let renderedStrokes = [];

  // カタカナをひらがなへ正規化（検索・代表読み生成用）
  function kataToHira(str) {
    return String(str || '').replace(/[\u30a1-\u30f6]/g, function (ch) {
      return String.fromCharCode(ch.charCodeAt(0) - 0x60);
    });
  }

  // 検索用正規化（空白・中点・長音揺れに配慮しつつひらがな統一）
  function normalizeQuery(str) {
    return kataToHira(String(str || '').trim().toLowerCase()).replace(/[・\s　\-−]/g, '');
  }

  // タイル下部に表示する代表読み（ソート基準の音読みを先頭に置き、訓読みと併記）
  function representativeKana(item) {
    const parts = [];
    if (item.on && item.on.length > 0) {
      parts.push(item.on[0]);
    }
    if (item.kun && item.kun.length > 0) {
      parts.push(item.kun[0].replace(/・/g, ''));
    }
    return parts.join('・');
  }

  // 現在のフィルタ条件（検索中なら公開済み学年を横断、空なら選択学年）に一致する漢字リストを返す
  function getFilteredItems() {
    const q = normalizeQuery(state.query);
    if (q) {
      return DATA.items.filter(function (item) {
        if (!isPublishedGrade(item.grade)) return false;
        if (item.char.includes(state.query.trim())) return true;
        if (normalizeQuery(item.sortKana).includes(q)) return true;
        if ((item.on || []).some(function (r) { return normalizeQuery(r).includes(q); })) return true;
        if ((item.kun || []).some(function (r) { return normalizeQuery(r).includes(q); })) return true;
        return false;
      });
    }
    const grade = isPublishedGrade(state.grade) ? state.grade : PUBLISHED_GRADES[0];
    return DATA.items.filter(function (item) {
      return isPublishedGrade(item.grade) && item.grade === grade;
    });
  }

  // 学年タブの描画（未公開学年は disabled の「準備中」表示）
  function renderGradeTabs() {
    const q = normalizeQuery(state.query);
    gradeTabsEl.innerHTML = '';
    gradeTabsEl.style.setProperty('--k17-grade-count', String(DATA.grades.length));
    for (let i = 0; i < DATA.grades.length; i++) {
      const grade = DATA.grades[i];
      const hasItems = DATA.items.some(function (it) { return it.grade === grade; });
      const published = isPublishedGrade(grade);
      const btn = document.createElement('button');
      btn.type = 'button';
      btn.className = 'k17-grade-btn';
      btn.setAttribute('role', 'tab');
      const active = published && !q && state.grade === grade;
      btn.setAttribute('aria-selected', String(active));
      if (active) btn.classList.add('is-active');
      if (!hasItems) btn.classList.add('is-empty');
      const yearEl = document.createElement('span');
      yearEl.className = 'k17-grade-btn__year';
      yearEl.textContent = grade + '年';
      btn.appendChild(yearEl);
      if (!published) {
        btn.classList.add('is-locked');
        btn.disabled = true;
        btn.setAttribute('aria-disabled', 'true');
        btn.removeAttribute('role');
        const noteEl = document.createElement('span');
        noteEl.className = 'k17-grade-btn__note';
        noteEl.textContent = '準備中';
        btn.appendChild(noteEl);
      } else {
        btn.addEventListener('click', function () {
          state.grade = grade;
          if (state.query) {
            state.query = '';
            searchInputEl.value = '';
            searchClearEl.hidden = true;
          }
          renderCatalog();
        });
      }
      gradeTabsEl.appendChild(btn);
    }
  }

  // 五十音ジャンプピルの描画
  function renderGyoPills(items) {
    const available = new Set(items.map(function (it) { return it.gyo; }));
    gyoPillsEl.innerHTML = '';
    for (let i = 0; i < DATA.gyoOrder.length; i++) {
      const gyo = DATA.gyoOrder[i];
      const btn = document.createElement('button');
      btn.type = 'button';
      btn.className = 'k17-gyo-btn';
      btn.textContent = gyo;
      const enabled = available.has(gyo);
      btn.disabled = !enabled;
      if (enabled) {
        btn.addEventListener('click', function () {
          const target = document.getElementById('gyo-' + gyo);
          if (target) {
            target.scrollIntoView({ behavior: REDUCED_MOTION ? 'auto' : 'smooth', block: 'start' });
          }
        });
      }
      gyoPillsEl.appendChild(btn);
    }
  }

  // 一覧グリッドの描画
  function renderCatalog() {
    renderGradeTabs();
    const items = getFilteredItems();
    state.visibleList = items;
    renderGyoPills(items);
    syncHeaderStyleBtnVisibility();
    catalogEl.innerHTML = '';

    if (items.length === 0) {
      const empty = document.createElement('div');
      empty.className = 'k17-empty';
      empty.textContent = normalizeQuery(state.query) ? '見つかりませんでした' : '準備中';
      catalogEl.appendChild(empty);
      return;
    }

    // 行見出しごとにグループ化（あいうえお順を維持）
    const grouped = new Map();
    for (let i = 0; i < DATA.gyoOrder.length; i++) {
      grouped.set(DATA.gyoOrder[i], []);
    }
    for (let i = 0; i < items.length; i++) {
      const it = items[i];
      if (!grouped.has(it.gyo)) grouped.set(it.gyo, []);
      grouped.get(it.gyo).push(it);
    }

    grouped.forEach(function (list, gyo) {
      if (list.length === 0) return;
      list.sort(function (a, b) {
        return a.sortKana.localeCompare(b.sortKana, 'ja');
      });

      const section = document.createElement('section');
      section.className = 'k17-group';
      section.id = 'gyo-' + gyo;

      const head = document.createElement('div');
      head.className = 'k17-group__head';
      const kana = document.createElement('h2');
      kana.className = 'k17-group__kana';
      kana.style.margin = '0';
      kana.textContent = gyo;
      const line = document.createElement('span');
      line.className = 'k17-group__line';
      line.setAttribute('aria-hidden', 'true');
      head.appendChild(kana);
      head.appendChild(line);

      const grid = document.createElement('div');
      grid.className = 'k17-grid';

      for (let i = 0; i < list.length; i++) {
        const item = list[i];
        const btn = document.createElement('button');
        btn.type = 'button';
        btn.className = 'k17-tile';
        btn.setAttribute('aria-label', item.char);

        const ch = document.createElement('span');
        ch.className = 'k17-tile__char';
        ch.textContent = item.char;

        const rk = document.createElement('span');
        rk.className = 'k17-tile__kana';
        rk.textContent = representativeKana(item);

        btn.appendChild(ch);
        btn.appendChild(rk);
        btn.addEventListener('click', function () {
          state.lastTriggerEl = btn;
          openDialog(item, { autoPlay: !REDUCED_MOTION });
        });
        grid.appendChild(btn);
      }

      section.appendChild(head);
      section.appendChild(grid);
      catalogEl.appendChild(section);
    });
  }

  // SVG 要素生成ヘルパー
  function createSvgEl(tag) {
    return document.createElementNS(SVG_NS, tag);
  }

  // 現在の漢字用の SVG レイヤー要素を再構築
  function buildStageElements(item) {
    fillLayerEl.innerHTML = '';
    auxLayerEl.innerHTML = '';
    strokeLayerEl.innerHTML = '';

    renderedFills = (item.fills || []).map(function (f) {
      const path = createSvgEl('path');
      path.setAttribute('d', f.d);
      path.setAttribute('class', 'k17-fill--' + (f.role || 'main'));
      path.setAttribute('opacity', '0');
      fillLayerEl.appendChild(path);
      return { el: path, data: f };
    });

    renderedAux = (item.auxStrokes || []).map(function (a) {
      const path = createSvgEl('path');
      path.setAttribute('class', 'k17-stroke k17-stroke--' + (a.role || 'main'));
      path.setAttribute('stroke-width', String(a.width !== undefined ? a.width : 2.2));
      path.setAttribute('opacity', '0');
      auxLayerEl.appendChild(path);
      return { el: path, data: a };
    });

    renderedStrokes = (item.strokes || []).map(function (s) {
      const path = createSvgEl('path');
      path.setAttribute('class', 'k17-stroke k17-stroke--' + (s.role || 'main'));
      strokeLayerEl.appendChild(path);
      return { el: path, data: s };
    });
  }

  // アイテムの段階数に合わせて目盛りドット・目盛りボタンを動的再構築
  function getStageLabels(item) {
    if (item && Array.isArray(item.stageLabels) && item.stageLabels.length >= 3) {
      return item.stageLabels.slice();
    }
    return ['原形', '古文字', '漢字'];
  }

  function buildStageTicks(item) {
    const plan = (state.renderMode === 'v2' && state.v2Plan) ? state.v2Plan : null;
    const labels = plan
      ? plan.items.map(function (it) { return it.label; })
      : getStageLabels(item);
    const n = labels.length;
    function snapAt(i) {
      if (plan && Array.isArray(plan.stops) && plan.stops.length === n) return plan.stops[i];
      return n > 1 ? i / (n - 1) : 0;
    }

    if (rangeWrapEl) {
      const oldDots = Array.from(rangeWrapEl.querySelectorAll('.k17-tick-dot'));
      for (let i = 0; i < oldDots.length; i++) oldDots[i].remove();
      for (let i = 0; i < n; i++) {
        const dot = document.createElement('span');
        dot.className = 'k17-tick-dot';
        const pct = snapAt(i) * 100;
        dot.style.left = (Math.round(pct * 1000) / 1000) + '%';
        dot.setAttribute('aria-hidden', 'true');
        rangeWrapEl.appendChild(dot);
      }
    }

    tickBtns = [];
    if (ticksEl) {
      ticksEl.innerHTML = '';
      for (let i = 0; i < n; i++) {
        const p = snapAt(i);
        const btn = document.createElement('button');
        btn.type = 'button';
        btn.className = 'k17-tick-btn';
        btn.setAttribute('data-snap', String(p));
        btn.textContent = labels[i];
        btn.addEventListener('click', function () {
          if (!state.currentItem) return;
          stopAnimation();
          const targetP = parseFloat(btn.getAttribute('data-snap'));
          drawFrame(targetP);
        });
        ticksEl.appendChild(btn);
        tickBtns.push(btn);
      }
    }
  }

  // 進行度 p に対する描画更新
  function drawFrame(pRaw) {
    const p = MORPH.clamp01(pRaw);
    state.p = p;

    if (state.renderMode === 'v2' && state.v2Renderer) {
      // v2: 古文字一次資料＋強メタボール墨変身・線画化・形声（標準 1.0x 固定）
      state.v2Renderer.draw(p);
    } else {
    const stageCount = state.currentItem && MORPH.getStageCount
      ? MORPH.getStageCount(state.currentItem)
      : 3;

    // 淡い書道マス目ガイド（現代漢字側のみうっすら表示）
    const gOp = MORPH.guideOpacity(p, stageCount);
    guideLayerEl.setAttribute('opacity', String(Math.round(gOp * 1000) / 1000));

    // 原形シルエットの淡塗り（p: 0.46 -> 0.0 で浮かぶ）
    const fRev = MORPH.fillReveal(p, stageCount);
    for (let i = 0; i < renderedFills.length; i++) {
      const rf = renderedFills[i];
      const op = (rf.data.opacity !== undefined ? rf.data.opacity : 0.16) * fRev;
      rf.el.setAttribute('opacity', String(Math.round(op * 1000) / 1000));
    }

    // 収束補助ストローク（アンカーからスッと伸びる）
    for (let i = 0; i < renderedAux.length; i++) {
      const ra = renderedAux[i];
      const rev = MORPH.auxStrokeReveal(p, ra.data.delay || 0, stageCount);
      if (rev <= 0.01) {
        ra.el.setAttribute('d', '');
        ra.el.setAttribute('opacity', '0');
      } else {
        const sliced = MORPH.slicePointsByReveal(ra.data.points, rev, ra.data.anchor);
        ra.el.setAttribute('d', MORPH.pointsToSvgPath(sliced));
        const op = (ra.data.opacity !== undefined ? ra.data.opacity : 0.92) * Math.min(1, rev * 1.4);
        ra.el.setAttribute('opacity', String(Math.round(op * 1000) / 1000));
      }
    }

    // 主ストローク補間描画
    for (let i = 0; i < renderedStrokes.length; i++) {
      const rs = renderedStrokes[i];
      const interp = MORPH.interpolateStroke(rs.data, p);
      rs.el.setAttribute('d', MORPH.pointsToSvgPath(interp.points));
      rs.el.setAttribute('stroke-width', String(interp.width));
    }
    }

    // スライダーと目盛りの同期（最も近い data-snap を選択）
    const pct = Math.round(p * 1000) / 10;
    morphSliderEl.value = String(p);
    morphSliderEl.style.setProperty('--k17-progress', pct + '%');

    let nearestIdx = -1;
    let bestDiff = Infinity;
    for (let i = 0; i < tickBtns.length; i++) {
      const val = parseFloat(tickBtns[i].getAttribute('data-snap'));
      const diff = Math.abs(p - val);
      if (diff <= bestDiff) {
        bestDiff = diff;
        nearestIdx = i;
      }
    }
    for (let i = 0; i < tickBtns.length; i++) {
      tickBtns[i].classList.toggle('is-active', i === nearestIdx);
    }

    // 歴史ジャンプ区間の通過中は上品な強調（点滅は禁止）
    dialogEl.classList.toggle('is-jump-passing', isInHistoryJumpRange(p));
  }

  // 共通補足辞書から指定キーの補足オブジェクトを安全に取得
  function getOriginNote(key) {
    const notes = DATA.originNotes || {};
    if (typeof key !== 'string' || !Object.prototype.hasOwnProperty.call(notes, key)) {
      return null;
    }
    const note = notes[key];
    return note && typeof note === 'object' && Array.isArray(note.sections) && note.sections.length > 0
      ? note
      : null;
  }

  // 補足ダイアログを開く小さな丸形「?」アイコンボタンを生成
  function createNoteButton(noteKey, roleType) {
    const btn = document.createElement('button');
    btn.type = 'button';
    btn.className = 'k17-note-btn';
    btn.textContent = '?';
    const isMain = roleType === 'main';
    const label = isMain
      ? '「' + noteKey + '」の成り立ちの補足を見る'
      : '部品「' + noteKey + '」の補足を見る';
    btn.setAttribute('aria-label', label);
    btn.setAttribute('title', label);
    btn.setAttribute('aria-haspopup', 'dialog');
    btn.setAttribute('data-note-key', noteKey);
    btn.addEventListener('click', function () {
      openNoteDialog(noteKey, btn, roleType);
    });
    return btn;
  }

  // 補足小ダイアログを開く（親モーダルは背後に開いたまま維持）
  function openNoteDialog(noteKey, triggerEl, roleType) {
    const note = getOriginNote(noteKey);
    if (!note) return;

    state.lastNoteTriggerEl = triggerEl || null;
    suspendForNote(true);
    noteDialogEl.setAttribute('data-note-role', roleType || 'main');
    noteDialogTitleEl.textContent = note.title || ('「' + noteKey + '」の補足');
    noteDialogBodyEl.innerHTML = '';

    for (let i = 0; i < note.sections.length; i++) {
      const sec = note.sections[i];
      const sectionEl = document.createElement('section');
      sectionEl.className = 'k17-note-section';

      if (sec.heading) {
        const headingEl = document.createElement('h3');
        headingEl.className = 'k17-note-section__heading';
        headingEl.textContent = sec.heading;
        sectionEl.appendChild(headingEl);
      }

      if (sec.body) {
        const bodyEl = document.createElement('p');
        bodyEl.className = 'k17-note-section__body';
        bodyEl.textContent = sec.body;
        sectionEl.appendChild(bodyEl);
      }

      if (Array.isArray(sec.items) && sec.items.length > 0) {
        const listEl = document.createElement('ul');
        listEl.className = 'k17-note-section__list';
        for (let j = 0; j < sec.items.length; j++) {
          const li = document.createElement('li');
          li.textContent = sec.items[j];
          listEl.appendChild(li);
        }
        sectionEl.appendChild(listEl);
      }

      if (sec.figure && typeof sec.figure.markup === 'string' && sec.figure.markup.trim()) {
        const figureEl = document.createElement('figure');
        figureEl.className = 'k17-note-figure';

        const frameEl = document.createElement('div');
        frameEl.className = 'k17-note-figure__frame';

        const svgEl = document.createElementNS('http://www.w3.org/2000/svg', 'svg');
        svgEl.setAttribute('class', 'k17-note-figure__svg');
        svgEl.setAttribute('viewBox', sec.figure.viewBox || '0 0 100 100');
        svgEl.setAttribute('preserveAspectRatio', 'xMidYMid meet');
        svgEl.setAttribute('role', 'img');
        svgEl.setAttribute('aria-label', sec.figure.label || '古文字の図');
        svgEl.innerHTML = sec.figure.markup;
        frameEl.appendChild(svgEl);
        figureEl.appendChild(frameEl);

        if (sec.figure.caption) {
          const captionEl = document.createElement('figcaption');
          captionEl.className = 'k17-note-figure__caption';
          captionEl.textContent = sec.figure.caption;
          figureEl.appendChild(captionEl);
        }

        sectionEl.appendChild(figureEl);
      }

      noteDialogBodyEl.appendChild(sectionEl);
    }

    // v2 古文字一次資料に注記がある場合（例：姉＝本字「姊」）は末尾に自然に追記
    if (V2 && typeof V2.getAncientNote === 'function') {
      const ancient = V2.getAncientNote(noteKey);
      const existingText = noteDialogBodyEl.textContent || '';
      if (ancient && ancient.note && existingText.indexOf(ancient.note) < 0) {
        const ancientEl = document.createElement('section');
        ancientEl.className = 'k17-note-section';
        const ancientHeadingEl = document.createElement('h3');
        ancientHeadingEl.className = 'k17-note-section__heading';
        ancientHeadingEl.textContent = ancient.title;
        ancientEl.appendChild(ancientHeadingEl);
        const ancientBodyEl = document.createElement('p');
        ancientBodyEl.className = 'k17-note-section__body';
        ancientBodyEl.textContent = ancient.note;
        ancientEl.appendChild(ancientBodyEl);
        noteDialogBodyEl.appendChild(ancientEl);
      }
    }

    noteModalEl.hidden = false;
    noteDialogBodyEl.scrollTop = 0;
    requestAnimationFrame(function () {
      noteDialogEl.focus({ preventScroll: true });
    });
  }

  // 補足小ダイアログのみを閉じる（親モーダルは開いたまま維持）
  function closeNoteDialog(opts) {
    if (noteModalEl.hidden) return;
    const options = opts || {};
    noteModalEl.hidden = true;
    const trigger = state.lastNoteTriggerEl;
    state.lastNoteTriggerEl = null;
    if (options.resume === false) {
      state.noteSuspended = false;
    } else {
      suspendForNote(false);
    }
    if (options.restoreFocus !== false && trigger && typeof trigger.focus === 'function') {
      trigger.focus({ preventScroll: true });
    }
  }

  // 読み欄と由来メモ欄を組版のみで更新（冗長な見出しラベルは置かない）
  function renderDialogMeta(item) {
    dialogReadingsEl.innerHTML = '';

    const onList = item.on || [];
    const kunList = item.kun || [];

    if (onList.length > 0) {
      const onEl = document.createElement('span');
      onEl.className = 'k17-reading--on';
      onEl.textContent = onList.join('・');
      dialogReadingsEl.appendChild(onEl);
    }

    if (onList.length > 0 && kunList.length > 0) {
      const sep = document.createElement('span');
      sep.className = 'k17-reading-sep';
      sep.setAttribute('aria-hidden', 'true');
      dialogReadingsEl.appendChild(sep);
    }

    if (kunList.length > 0) {
      const kunEl = document.createElement('span');
      kunEl.className = 'k17-reading--kun';
      kunEl.textContent = kunList.join('　');
      dialogReadingsEl.appendChild(kunEl);
    }

    dialogMemoEl.innerHTML = '';
    const memoMainEl = document.createElement('p');
    memoMainEl.className = 'k17-memo__main';
    if (Array.isArray(item.memoParts) && item.memoParts.length > 0) {
      for (let i = 0; i < item.memoParts.length; i++) {
        const part = item.memoParts[i];
        if (part.role === 'semantic' || part.role === 'phonetic') {
          const span = document.createElement('span');
          span.className = part.role === 'semantic' ? 'is-semantic' : 'is-phonetic';
          span.textContent = part.text;
          memoMainEl.appendChild(span);
        } else {
          memoMainEl.appendChild(document.createTextNode(part.text));
        }
      }
    } else {
      memoMainEl.textContent = item.memo || '';
    }
    const mainNoteKey = item.noteKey || item.char;
    if (getOriginNote(mainNoteKey)) {
      memoMainEl.appendChild(createNoteButton(mainNoteKey, 'main'));
    }
    dialogMemoEl.appendChild(memoMainEl);

    // 形声文字の意味部分・音部分の成り立ちを共通部品辞書から参照して追記
    const origins = DATA.componentOrigins || {};
    const partDefs = [
      { key: item.semanticPart, label: '意味部分', roleClass: 'is-semantic', roleType: 'semantic' },
      { key: item.phoneticPart, label: '音部分', roleClass: 'is-phonetic', roleType: 'phonetic' }
    ];
    const partRows = [];
    for (let i = 0; i < partDefs.length; i++) {
      const def = partDefs[i];
      if (typeof def.key === 'string' && Object.prototype.hasOwnProperty.call(origins, def.key)) {
        const desc = origins[def.key];
        if (typeof desc === 'string' && desc.trim().length > 0) {
          partRows.push({
            label: def.label,
            key: def.key,
            roleClass: def.roleClass,
            roleType: def.roleType,
            desc: desc
          });
        }
      }
    }
    if (partRows.length > 0) {
      const partsWrapEl = document.createElement('div');
      partsWrapEl.className = 'k17-memo__parts';
      for (let i = 0; i < partRows.length; i++) {
        const row = partRows[i];
        const rowEl = document.createElement('p');
        rowEl.className = 'k17-memo__part ' + row.roleClass;

        const labelEl = document.createElement('span');
        labelEl.className = 'k17-memo__label';
        labelEl.textContent = row.label + '（' + row.key + '）：';

        const descEl = document.createElement('span');
        descEl.className = 'k17-memo__desc';
        descEl.textContent = row.desc;
        if (getOriginNote(row.key)) {
          descEl.appendChild(createNoteButton(row.key, row.roleType));
        }

        rowEl.appendChild(labelEl);
        rowEl.appendChild(descEl);
        partsWrapEl.appendChild(rowEl);
      }
      dialogMemoEl.appendChild(partsWrapEl);
    }

    morphSvgEl.setAttribute('aria-label', item.char + 'の成り立ちアニメーション');
  }

  // 重ね小ダイアログ（補足・画風設定）表示中かどうかを判定
  function isOverlaySuspended() {
    return Boolean(state.noteSuspended || state.styleSuspended);
  }

  // 補足小ダイアログ表示中のみ背後アニメーションを独立して停止・再開する（既存の再生状態・ボタン表示は変更しない）
  function suspendForNote(suspended) {
    state.noteSuspended = Boolean(suspended);
    if (isOverlaySuspended()) {
      if (state.rafId) {
        cancelAnimationFrame(state.rafId);
        state.rafId = 0;
      }
      return;
    }
    if (state.playing && state.currentItem && !state.rafId) {
      state.lastFrameTime = performance.now();
      state.rafId = requestAnimationFrame(tick);
    }
  }

  // 画風設定ダイアログ表示中のみ背後アニメーションを一時停止・再開する
  function suspendForStyle(suspended) {
    state.styleSuspended = Boolean(suspended);
    if (isOverlaySuspended()) {
      if (state.rafId) {
        cancelAnimationFrame(state.rafId);
        state.rafId = 0;
      }
      return;
    }
    if (state.playing && state.currentItem && !state.rafId) {
      state.lastFrameTime = performance.now();
      state.rafId = requestAnimationFrame(tick);
    }
  }

  function canShowHeaderStyleBtn() {
    if (!PROC || typeof PROC.getStyleMeta !== 'function') return false;
    if (normalizeQuery(state.query)) {
      return state.visibleList.some(function (it) { return supportsArtStyle(it.grade); });
    }
    return supportsArtStyle(state.grade);
  }

  function syncHeaderStyleBtnVisibility() {
    if (!headerStyleBtn) return;
    headerStyleBtn.hidden = !canShowHeaderStyleBtn();
  }

  function syncDialogStyleBtnVisibility() {
    if (!dialogStyleBtn) return;
    const hasProc = Boolean(PROC && typeof PROC.getStyleMeta === 'function');
    const canShow = hasProc && Boolean(state.currentItem && supportsArtStyle(state.currentItem.grade));
    dialogStyleBtn.hidden = !canShow;
  }

  // 画風トリガーボタンのラベルを現在の画風へ同期する（表示可否は学年別に制御）
  function syncStyleTriggerLabels() {
    const btns = [headerStyleBtn, dialogStyleBtn];
    if (!PROC || typeof PROC.getStyleMeta !== 'function') {
      for (let i = 0; i < btns.length; i++) {
        if (btns[i]) btns[i].hidden = true;
      }
      return;
    }
    const meta = PROC.getStyleMeta();
    const label = meta ? meta.label : '水彩・毛筆';
    for (let i = 0; i < btns.length; i++) {
      const btn = btns[i];
      if (!btn) continue;
      const lbl = btn.querySelector('.k17-style-btn__label');
      if (lbl) lbl.textContent = label;
      btn.setAttribute('aria-label', '画風: ' + label);
    }
    syncHeaderStyleBtnVisibility();
    syncDialogStyleBtnVisibility();
  }

  // 画風設定ダイアログの選択中状態を同期する
  function syncStyleCardsActive() {
    if (!styleGridEl || !PROC) return;
    const activeId = PROC.getActiveStyleId();
    const cards = styleGridEl.querySelectorAll('.k17-style-card');
    for (let i = 0; i < cards.length; i++) {
      const card = cards[i];
      const active = card.getAttribute('data-style-id') === activeId;
      card.classList.toggle('is-active', active);
      card.setAttribute('aria-pressed', String(active));
    }
  }

  // 画風切替を保存し、開いているモーダルを現在の進捗 p・再生状態のまま即再描画する
  function applySelectedArtStyle(styleId) {
    if (!PROC) return;
    PROC.setActiveStyleId(styleId);
    syncStyleTriggerLabels();
    syncStyleCardsActive();

    if (!modalEl.hidden && state.currentItem && state.renderMode === 'v2' && state.v2Entry && V2 && PROC.hasChar(state.currentItem.char)) {
      const savedP = state.p;
      state.v2Renderer = V2.createStageRenderer(morphSvgEl, state.v2Entry, state.currentItem);
      drawFrame(savedP);
    }
  }

  // 画風設定ダイアログの 8 画風カード（サムネイル＋画風名）を構築・更新する
  function ensureStyleModalCards(previewChar) {
    if (!styleGridEl || !PROC || !Array.isArray(PROC.STYLES)) return;
    const needBuild = styleGridEl.children.length !== PROC.STYLES.length;
    if (needBuild) {
      styleGridEl.innerHTML = '';
      for (let i = 0; i < PROC.STYLES.length; i++) {
        (function (st) {
          const btn = document.createElement('button');
          btn.type = 'button';
          btn.className = 'k17-style-card';
          btn.setAttribute('data-style-id', st.id);
          btn.setAttribute('aria-pressed', 'false');

          const thumb = document.createElement('span');
          thumb.className = 'k17-style-card__thumb';
          const canvas = document.createElement('canvas');
          canvas.className = 'k17-style-card__canvas';
          canvas.width = 128;
          canvas.height = 128;
          canvas.setAttribute('aria-hidden', 'true');
          thumb.appendChild(canvas);

          const label = document.createElement('span');
          label.className = 'k17-style-card__label';
          label.textContent = st.label;

          btn.appendChild(thumb);
          btn.appendChild(label);
          btn.addEventListener('click', function () {
            applySelectedArtStyle(st.id);
          });
          styleGridEl.appendChild(btn);
        })(PROC.STYLES[i]);
      }
      state.stylePreviewChar = null;
    }

    if (state.stylePreviewChar !== previewChar) {
      state.stylePreviewChar = previewChar;
      const cards = styleGridEl.querySelectorAll('.k17-style-card');
      for (let i = 0; i < cards.length; i++) {
        const card = cards[i];
        const sid = card.getAttribute('data-style-id');
        const dst = card.querySelector('.k17-style-card__canvas');
        if (!dst || !sid) continue;
        const ctx = dst.getContext && dst.getContext('2d');
        if (!ctx) continue;
        ctx.clearRect(0, 0, dst.width, dst.height);
        const src = PROC.renderThumbnailCanvas(previewChar, sid, 128);
        if (src) {
          ctx.drawImage(src, 0, 0, dst.width, dst.height);
        }
      }
    }

    syncStyleCardsActive();
  }

  function openStyleDialog(triggerEl) {
    if (!PROC || !styleModalEl || !styleDialogEl) return;
    if (!modalEl.hidden && state.currentItem && !supportsArtStyle(state.currentItem.grade)) return;
    if (modalEl.hidden && !canShowHeaderStyleBtn()) return;
    state.lastStyleTriggerEl = triggerEl || null;
    suspendForStyle(true);
    const previewChar = (!modalEl.hidden && state.currentItem && PROC.hasChar(state.currentItem.char))
      ? state.currentItem.char
      : '木';
    ensureStyleModalCards(previewChar);
    styleModalEl.hidden = false;
    requestAnimationFrame(function () {
      styleDialogEl.focus({ preventScroll: true });
    });
  }

  function closeStyleDialog(opts) {
    if (!styleModalEl || styleModalEl.hidden) return;
    const options = opts || {};
    styleModalEl.hidden = true;
    const trigger = state.lastStyleTriggerEl;
    state.lastStyleTriggerEl = null;
    if (options.resume === false) {
      state.styleSuspended = false;
    } else {
      suspendForStyle(false);
    }
    if (options.restoreFocus !== false && trigger && typeof trigger.focus === 'function') {
      trigger.focus({ preventScroll: true });
    }
  }

  // 再生ループ管理
  function stopAnimation() {
    state.playing = false;
    if (state.rafId) {
      cancelAnimationFrame(state.rafId);
      state.rafId = 0;
    }
    syncPlayButton();
  }

  function startAnimation(resetTimeline) {
    if (state.renderMode === 'v2' && V2) {
      const n = state.stageCount || 3;
      state.elapsedMs = resetTimeline ? 0 : V2.cycleTimeForP(state.p, n, state.lastDir === 1 ? 1 : -1);
    } else if (resetTimeline) {
      state.elapsedMs = 0;
    }
    state.playing = true;
    state.lastFrameTime = performance.now();
    syncPlayButton();
    if (!state.rafId && !isOverlaySuspended()) {
      state.rafId = requestAnimationFrame(tick);
    }
  }

  function tick(now) {
    if (!state.playing || isOverlaySuspended()) {
      state.rafId = 0;
      return;
    }
    const dt = Math.min(80, Math.max(0, now - state.lastFrameTime));
    state.lastFrameTime = now;
    if (state.renderMode === 'v2' && V2) {
      const v2StageCount = state.stageCount || 3;
      const v2Cycle = V2.cycleForStageCount(v2StageCount).total;
      state.elapsedMs = (state.elapsedMs + dt) % v2Cycle;
      if (typeof V2.sampleCycleInfo === 'function') {
        const sample = V2.sampleCycleInfo(state.elapsedMs, v2StageCount);
        state.lastDir = sample.dir;
        drawFrame(sample.p);
      } else {
        drawFrame(V2.sampleCycle(state.elapsedMs, v2StageCount));
      }
    } else {
      const stageCount = state.currentItem && MORPH.getStageCount
        ? MORPH.getStageCount(state.currentItem)
        : 3;
      const cycle = MORPH.cycleDuration ? MORPH.cycleDuration(stageCount) : MORPH.CYCLE_MS;
      state.elapsedMs = (state.elapsedMs + dt) % cycle;
      drawFrame(MORPH.timelineProgress(state.elapsedMs, stageCount));
    }
    state.rafId = requestAnimationFrame(tick);
  }

  function syncPlayButton() {
    playToggleBtn.setAttribute('aria-pressed', String(state.playing));
    playToggleBtn.setAttribute('aria-label', state.playing ? '一時停止' : '再生');
  }

  // 前後の漢字ナビゲーションリストを取得（表示リストが空なら全収録順）
  function getNavList() {
    return state.visibleList.length > 0 ? state.visibleList : DATA.items;
  }

  function updateNavButtons() {
    const list = getNavList();
    prevKanjiBtn.disabled = list.length <= 1 || state.currentIndex <= 0;
    nextKanjiBtn.disabled = list.length <= 1 || state.currentIndex >= list.length - 1;
  }

  // 歴史ジャンプ（案A: タイムライン連動型）: トラック上の区間マーカーを描画
  // strong=true は朱の破線帯＋中央ピル、strong=false は控えめな小ドットのみ
  function renderHistoryJumpFx(jump, plan) {
    if (trackJumpFxEl) trackJumpFxEl.innerHTML = '';
    if (!jump || !plan || !Array.isArray(plan.stops)) return;
    if (!trackJumpFxEl) return;
    const stops = plan.stops;
    const from = stops[jump.from];
    const to = stops[jump.to];
    if (typeof from !== 'number' || typeof to !== 'number') return;
    const leftPct = from * 100;
    const widthPct = (to - from) * 100;
    const centerPct = ((from + to) / 2) * 100;
    if (jump.strong) {
      const band = document.createElement('span');
      band.className = 'k17-jump-band';
      band.style.left = leftPct + '%';
      band.style.width = widthPct + '%';
      trackJumpFxEl.appendChild(band);
      const pill = document.createElement('span');
      pill.className = 'k17-jump-pill';
      pill.style.left = centerPct + '%';
      pill.textContent = (jump.symbol || '›') + ' ' + (jump.pill || jump.label || '');
      trackJumpFxEl.appendChild(pill);
    } else {
      const dot = document.createElement('span');
      dot.className = 'k17-jump-dot';
      dot.style.left = centerPct + '%';
      trackJumpFxEl.appendChild(dot);
    }
  }

  // 歴史ジャンプ注記（解説枠の先頭に 1 行）を描画 / 非表示化
  function renderHistoryJumpNote(jump) {
    if (!dialogJumpNoteEl) return;
    dialogJumpNoteEl.innerHTML = '';
    dialogJumpNoteEl.classList.remove('k17-jump-note--strong', 'k17-jump-note--quiet');
    if (!jump) {
      dialogJumpNoteEl.hidden = true;
      return;
    }
    dialogJumpNoteEl.hidden = false;
    dialogJumpNoteEl.classList.add(jump.strong ? 'k17-jump-note--strong' : 'k17-jump-note--quiet');
    const tag = document.createElement('span');
    tag.className = 'k17-jump-note__tag';
    if (jump.strong && jump.symbol) {
      const sym = document.createElement('span');
      sym.className = 'k17-jump-note__sym';
      sym.textContent = jump.symbol;
      tag.appendChild(sym);
    }
    tag.appendChild(document.createTextNode(jump.label || ''));
    const txt = document.createElement('span');
    txt.className = 'k17-jump-note__text';
    txt.textContent = jump.body || '';
    dialogJumpNoteEl.appendChild(tag);
    dialogJumpNoteEl.appendChild(txt);
  }

  // 歴史ジャンプ演出をすべて片付ける（通常字・v1・モーダルを閉じたとき）
  function clearHistoryJumpFx() {
    if (trackJumpFxEl) trackJumpFxEl.innerHTML = '';
    if (dialogJumpNoteEl) {
      dialogJumpNoteEl.innerHTML = '';
      dialogJumpNoteEl.hidden = true;
      dialogJumpNoteEl.classList.remove('k17-jump-note--strong', 'k17-jump-note--quiet');
    }
    if (dialogEl) {
      dialogEl.removeAttribute('data-jump-kind');
      dialogEl.classList.remove('is-jump-passing');
    }
  }

  // 再生位置 p がジャンプ区間（stops[from]..stops[to]）にあるかを判定
  function isInHistoryJumpRange(p) {
    const jump = state.historyJump;
    const plan = state.v2Plan;
    if (!jump || !plan || !Array.isArray(plan.stops)) return false;
    const a = plan.stops[jump.from];
    const b = plan.stops[jump.to];
    if (typeof a !== 'number' || typeof b !== 'number') return false;
    return p >= Math.min(a, b) - 1e-6 && p <= Math.max(a, b) + 1e-6;
  }

  // v2（代表9字）ステージへ切り替え: v1 レイヤーは破壊せず隠すだけ
  function enterV2Stage(item, entry) {
    state.renderMode = 'v2';
    state.v2Entry = entry;
    state.v2Plan = V2.buildStagePlan(entry);
    state.stageCount = state.v2Plan.N || 3;
    state.historyJump = (V2 && typeof V2.getHistoryJump === 'function') ? V2.getHistoryJump(item.char) : null;
    dialogEl.setAttribute('data-render-mode', 'v2');
    dialogEl.setAttribute('data-jump-kind', state.historyJump ? state.historyJump.kind : '');
    dialogEl.classList.remove('is-jump-passing');
    setV1LayersHidden(true);
    state.v2Renderer = V2.createStageRenderer(morphSvgEl, entry, item);
    buildStageTicks(item);
    renderHistoryJumpFx(state.historyJump, state.v2Plan);
    renderHistoryJumpNote(state.historyJump);
  }

  // 未移行字（v1）へフォールバック: v2 レイヤーを除去して 100x100 に戻す
  function enterV1Stage(item) {
    state.renderMode = 'v1';
    state.v2Entry = null;
    state.v2Plan = null;
    state.v2Renderer = null;
    state.historyJump = null;
    state.stageCount = MORPH.getStageCount ? MORPH.getStageCount(item) : 3;
    dialogEl.setAttribute('data-render-mode', 'v1');
    clearHistoryJumpFx();
    if (V2 && typeof V2.clearStageLayers === 'function') V2.clearStageLayers(morphSvgEl);
    morphSvgEl.setAttribute('viewBox', '0 0 100 100');
    setV1LayersHidden(false);
    buildStageElements(item);
    buildStageTicks(item);
  }

  // ダイアログを開く
  function openDialog(item, opts) {
    closeStyleDialog({ restoreFocus: false, resume: false });
    closeNoteDialog({ restoreFocus: false, resume: false });
    state.noteSuspended = false;
    state.styleSuspended = false;
    const options = opts || {};
    const list = getNavList();
    const idx = list.findIndex(function (it) { return it.char === item.char; });
    state.currentItem = item;
    state.currentIndex = idx >= 0 ? idx : 0;

    renderDialogMeta(item);
    syncDialogStyleBtnVisibility();

    // v2 データがある字は v2 表現、未移行字は現行 v1 へ自動フォールバック
    const v2Entry = V2 && typeof V2.getV2Entry === 'function' ? V2.getV2Entry(item.char) : null;
    if (v2Entry) {
      enterV2Stage(item, v2Entry);
    } else {
      enterV1Stage(item);
    }

    updateNavButtons();

    modalEl.hidden = false;
    document.body.classList.add('is-modal-open');

    // 自動再生の厳守: autoPlay 未指定時は prefers-reduced-motion でない限り必ず自動再生
    // （どの経路で開いても p=1.0 から往復ピンポン再生が始まる）
    const shouldAutoPlay = opts && opts.autoPlay !== undefined ? Boolean(opts.autoPlay) : !REDUCED_MOTION;
    const startP = typeof options.initialP === 'number' ? MORPH.clamp01(options.initialP) : 1.0;
    stopAnimation();
    state.elapsedMs = 0;
    state.lastDir = -1;
    drawFrame(startP);

    if (shouldAutoPlay) {
      startAnimation(true);
    }

    requestAnimationFrame(function () {
      dialogEl.focus({ preventScroll: true });
    });
  }

  // ダイアログを閉じる
  function closeDialog() {
    closeStyleDialog({ restoreFocus: false, resume: false });
    closeNoteDialog({ restoreFocus: false, resume: false });
    state.noteSuspended = false;
    state.styleSuspended = false;
    stopAnimation();
    clearHistoryJumpFx();
    state.historyJump = null;
    modalEl.hidden = true;
    document.body.classList.remove('is-modal-open');
    state.currentItem = null;
    if (state.lastTriggerEl && typeof state.lastTriggerEl.focus === 'function') {
      state.lastTriggerEl.focus({ preventScroll: true });
    }
  }

  // 前後の漢字へ移動
  function moveKanji(delta) {
    if (!state.currentItem) return;
    const list = getNavList();
    const nextIdx = state.currentIndex + delta;
    if (nextIdx < 0 || nextIdx >= list.length) return;
    openDialog(list[nextIdx], { autoPlay: !REDUCED_MOTION });
  }

  // イベント配線
  searchInputEl.addEventListener('input', function () {
    state.query = searchInputEl.value;
    searchClearEl.hidden = !state.query;
    renderCatalog();
  });

  searchClearEl.addEventListener('click', function () {
    state.query = '';
    searchInputEl.value = '';
    searchClearEl.hidden = true;
    renderCatalog();
    searchInputEl.focus();
  });

  closeModalBtn.addEventListener('click', closeDialog);

  modalEl.addEventListener('click', function (e) {
    if (e.target && e.target.getAttribute('data-close') === 'true') {
      closeDialog();
    }
  });

  closeNoteModalBtn.addEventListener('click', function () {
    closeNoteDialog();
  });

  noteModalEl.addEventListener('click', function (e) {
    if (e.target && e.target.getAttribute('data-note-close') === 'true') {
      closeNoteDialog();
    }
  });

  if (headerStyleBtn) {
    headerStyleBtn.addEventListener('click', function () {
      openStyleDialog(headerStyleBtn);
    });
  }
  if (dialogStyleBtn) {
    dialogStyleBtn.addEventListener('click', function () {
      openStyleDialog(dialogStyleBtn);
    });
  }
  if (closeStyleModalBtn) {
    closeStyleModalBtn.addEventListener('click', function () {
      closeStyleDialog();
    });
  }
  if (styleModalEl) {
    styleModalEl.addEventListener('click', function (e) {
      if (e.target && e.target.getAttribute('data-style-close') === 'true') {
        closeStyleDialog();
      }
    });
  }
  if (PROC && typeof PROC.onStyleChange === 'function') {
    PROC.onStyleChange(function () {
      syncStyleTriggerLabels();
      syncStyleCardsActive();
    });
  }

  prevKanjiBtn.addEventListener('click', function () { moveKanji(-1); });
  nextKanjiBtn.addEventListener('click', function () { moveKanji(1); });

  // 再生と一時停止を切り替える（ボタン・ステージ共通）
  function togglePlayback() {
    if (!state.currentItem) return;
    if (state.playing) {
      stopAnimation();
    } else {
      // 現在のスライダー位置から近いタイミングを探して再開すると自然
      startAnimation(state.p > 0.99);
    }
  }

  playToggleBtn.addEventListener('click', togglePlayback);

  if (morphStageEl) {
    morphStageEl.addEventListener('click', togglePlayback);
  }

  morphSliderEl.addEventListener('input', function () {
    if (!state.currentItem) return;
    stopAnimation();
    const p = parseFloat(morphSliderEl.value);
    drawFrame(p);
  });

  // キーボード操作（重ね小ダイアログ優先で Esc、← → Space は背後誤作動を防止）
  document.addEventListener('keydown', function (e) {
    if (styleModalEl && !styleModalEl.hidden) {
      if (e.key === 'Escape') {
        e.preventDefault();
        closeStyleDialog();
      } else if (e.key === 'ArrowLeft' || e.key === 'ArrowRight' || e.key === ' ') {
        e.preventDefault();
      }
      return;
    }
    if (!noteModalEl.hidden) {
      if (e.key === 'Escape') {
        e.preventDefault();
        closeNoteDialog();
      } else if (e.key === 'ArrowLeft' || e.key === 'ArrowRight' || e.key === ' ') {
        e.preventDefault();
      }
      return;
    }
    if (modalEl.hidden) return;
    if (e.key === 'Escape') {
      e.preventDefault();
      closeDialog();
    } else if (e.key === 'ArrowLeft') {
      e.preventDefault();
      moveKanji(-1);
    } else if (e.key === 'ArrowRight') {
      e.preventDefault();
      moveKanji(1);
    } else if (e.key === ' ') {
      const tag = document.activeElement ? document.activeElement.tagName : '';
      if (tag !== 'BUTTON' && tag !== 'INPUT') {
        e.preventDefault();
        playToggleBtn.click();
      }
    }
  });

  // ============================================================
  // 開発・検品用コンタクトシート（?inspect=...）
  // 通常アクセス時（inspect 未指定）は一切呼ばれない
  // ============================================================

  // 指定した進行度 p の状態を静的に描いたミニSVGを生成する
  function buildInspectSvg(item, pRaw, sizeKind) {
    const svg = createSvgEl('svg');
    svg.setAttribute('viewBox', '0 0 100 100');
    svg.setAttribute('class', 'k17-svg k17-inspect-svg k17-inspect-svg--' + sizeKind);
    svg.setAttribute('aria-hidden', 'true');

    const stageCount = MORPH.getStageCount ? MORPH.getStageCount(item) : 3;

    // 枠外はみ出し視認ガイド（0..100 の範囲を赤破線枠で示す）
    const guideLayer = createSvgEl('g');
    guideLayer.setAttribute('class', 'k17-guide');
    guideLayer.setAttribute('aria-hidden', 'true');
    const frameRect = createSvgEl('rect');
    frameRect.setAttribute('x', '0');
    frameRect.setAttribute('y', '0');
    frameRect.setAttribute('width', '100');
    frameRect.setAttribute('height', '100');
    frameRect.setAttribute('fill', 'none');
    frameRect.setAttribute('stroke', 'rgba(190,55,35,0.32)');
    frameRect.setAttribute('stroke-width', '0.9');
    frameRect.setAttribute('stroke-dasharray', '3 2');
    guideLayer.appendChild(frameRect);
    svg.appendChild(guideLayer);

    // 原形シルエットの淡塗り
    const fillLayer = createSvgEl('g');
    fillLayer.setAttribute('aria-hidden', 'true');
    const fRev = MORPH.fillReveal(pRaw, stageCount);
    const fills = item.fills || [];
    for (let i = 0; i < fills.length; i++) {
      const f = fills[i];
      const path = createSvgEl('path');
      path.setAttribute('d', f.d);
      path.setAttribute('class', 'k17-fill--' + (f.role || 'main'));
      const op = (f.opacity !== undefined ? f.opacity : 0.16) * fRev;
      path.setAttribute('opacity', String(Math.round(op * 1000) / 1000));
      fillLayer.appendChild(path);
    }
    svg.appendChild(fillLayer);

    // 収束補助ストローク
    const auxLayer = createSvgEl('g');
    auxLayer.setAttribute('aria-hidden', 'true');
    const auxStrokes = item.auxStrokes || [];
    for (let i = 0; i < auxStrokes.length; i++) {
      const a = auxStrokes[i];
      const rev = MORPH.auxStrokeReveal(pRaw, a.delay || 0, stageCount);
      if (rev <= 0.01) continue;
      const path = createSvgEl('path');
      path.setAttribute('class', 'k17-stroke k17-stroke--' + (a.role || 'main'));
      path.setAttribute('stroke-width', String(a.width !== undefined ? a.width : 2.2));
      const sliced = MORPH.slicePointsByReveal(a.points, rev, a.anchor);
      path.setAttribute('d', MORPH.pointsToSvgPath(sliced));
      const op = (a.opacity !== undefined ? a.opacity : 0.92) * Math.min(1, rev * 1.4);
      path.setAttribute('opacity', String(Math.round(op * 1000) / 1000));
      auxLayer.appendChild(path);
    }
    svg.appendChild(auxLayer);

    // 主ストロークの補間描画
    const strokeLayer = createSvgEl('g');
    const strokes = item.strokes || [];
    for (let i = 0; i < strokes.length; i++) {
      const s = strokes[i];
      const interp = MORPH.interpolateStroke(s, pRaw);
      const path = createSvgEl('path');
      path.setAttribute('class', 'k17-stroke k17-stroke--' + (s.role || 'main'));
      path.setAttribute('stroke-width', String(interp.width));
      path.setAttribute('d', MORPH.pointsToSvgPath(interp.points));
      strokeLayer.appendChild(path);
    }
    svg.appendChild(strokeLayer);

    return svg;
  }

  // v2 対象字の検品用ミニSVG（200x200 空間・各段階を静止描画）
  function buildInspectSvgV2(entry, item, pRaw, sizeKind) {
    const svg = createSvgEl('svg');
    svg.setAttribute('viewBox', '0 0 200 200');
    svg.setAttribute('class', 'k17-svg k17-inspect-svg k17-inspect-svg--v2 k17-inspect-svg--' + sizeKind);
    svg.setAttribute('aria-hidden', 'true');
    const renderer = V2.createStageRenderer(svg, entry, item);
    if (renderer) renderer.draw(MORPH.clamp01(pRaw));
    return svg;
  }

  // ?inspect= の指定から対象アイテム配列を組み立てる
  function resolveInspectItems(inspectParam) {
    let items = [];
    // g1〜g6 / grade1〜grade6 を汎用的に学年フィルタとして扱う
    const gradeMatch = /^(g|grade)([1-6])$/i.exec(inspectParam);
    if (gradeMatch) {
      const grade = parseInt(gradeMatch[2], 10);
      items = DATA.items.filter(function (it) { return it.grade === grade; });
    } else if (inspectParam === 'all') {
      items = DATA.items.slice();
    } else {
      const chars = inspectParam.split(',').map(function (s) { return s.trim(); }).filter(function (s) { return s.length > 0; });
      for (let i = 0; i < chars.length; i++) {
        const found = DATA.items.find(function (it) { return it.char === chars[i]; });
        if (found) items.push(found);
      }
    }
    return items;
  }

  // 検品シート（要約バー＋高密度タイルグリッド）を描画する
  function renderInspectSheet(params) {
    const inspectParam = params.get('inspect') || '';
    const allItems = resolveInspectItems(inspectParam);
    const offset = Math.max(0, parseInt(params.get('offset') || '0', 10) || 0);
    const limit = Math.max(0, parseInt(params.get('limit') || '0', 10) || 0);
    const items = limit > 0
      ? allItems.slice(offset, offset + limit)
      : allItems.slice(offset);

    document.body.classList.add('k17-inspect-mode');

    // 既存カタログを検品シートへ差し替え
    catalogEl.innerHTML = '';
    catalogEl.classList.add('k17-inspect-catalog');

    if (searchInputEl) searchInputEl.disabled = true;

    // 最上部の1行スリム要約バー
    const bar = document.createElement('div');
    bar.className = 'k17-inspect-bar';
    const rangeText = items.length > 0
      ? (offset + 1) + '-' + (offset + items.length) + ' / 全' + allItems.length + '件'
      : '0件 / 全' + allItems.length + '件';
    bar.textContent = '検品: ' + inspectParam + ' / ' + rangeText + ' / offset=' + offset + ' limit=' + limit;
    catalogEl.appendChild(bar);

    const grid = document.createElement('div');
    grid.className = 'k17-inspect-grid';

    for (let i = 0; i < items.length; i++) {
      const item = items[i];
      const card = document.createElement('article');
      card.className = 'k17-inspect-card';

      // 上段: 漢字・学年区分・由来メモ全文
      const head = document.createElement('div');
      head.className = 'k17-inspect-head';
      const charEl = document.createElement('span');
      charEl.className = 'k17-inspect-char';
      charEl.textContent = item.char;
      head.appendChild(charEl);
      const metaEl = document.createElement('span');
      metaEl.className = 'k17-inspect-meta';
      metaEl.textContent = '小' + item.grade + '・' + (item.category || '');
      head.appendChild(metaEl);
      card.appendChild(head);

      const memoEl = document.createElement('p');
      memoEl.className = 'k17-inspect-memo';
      memoEl.textContent = item.memo || '';
      card.appendChild(memoEl);

      // 下段: v2 対象字は plan.stops の全段階（3/4コマ）、未移行字は従来の3コマ
      const svgRow = document.createElement('div');
      svgRow.className = 'k17-inspect-svgs';
      const v2Entry = V2 && typeof V2.getV2Entry === 'function' ? V2.getV2Entry(item.char) : null;
      if (v2Entry) {
        card.setAttribute('data-render-mode', 'v2');
        const plan = V2.buildStagePlan(v2Entry);
        const total = plan.items.length;
        for (let k = 0; k < total; k++) {
          const itemKind = plan.items[k] && plan.items[k].kind;
          const kind = itemKind === 'origin' ? 'origin' : (k === total - 1 ? 'modern' : 'mid');
          const cell = document.createElement('div');
          cell.className = 'k17-inspect-cell k17-inspect-cell--' + kind;
          const cap = document.createElement('span');
          cap.className = 'k17-inspect-cap';
          cap.textContent = plan.items[k].label;
          cell.appendChild(cap);
          cell.appendChild(buildInspectSvgV2(v2Entry, item, plan.stops[k], kind));
          svgRow.appendChild(cell);
        }
      } else {
        card.setAttribute('data-render-mode', 'v1');
        const stageCount = MORPH.getStageCount ? MORPH.getStageCount(item) : 3;
        const midP = stageCount === 4 ? 1 / 3 : 0.5;
        const specs = [
          { p: 0, kind: 'origin', cap: '原形' },
          { p: midP, kind: 'mid', cap: '中間' },
          { p: 1, kind: 'modern', cap: '漢字' }
        ];
        for (let k = 0; k < specs.length; k++) {
          const spec = specs[k];
          const cell = document.createElement('div');
          cell.className = 'k17-inspect-cell k17-inspect-cell--' + spec.kind;
          const cap = document.createElement('span');
          cap.className = 'k17-inspect-cap';
          cap.textContent = spec.cap;
          cell.appendChild(cap);
          cell.appendChild(buildInspectSvg(item, spec.p, spec.kind));
          svgRow.appendChild(cell);
        }
      }
      card.appendChild(svgRow);

      grid.appendChild(card);
    }

    if (items.length === 0) {
      const empty = document.createElement('div');
      empty.className = 'k17-inspect-empty';
      empty.textContent = '該当する漢字がありません';
      grid.appendChild(empty);
    }

    catalogEl.appendChild(grid);
  }

  // 検証用URLクエリ（?grade=2&kanji=馬&p=0 / ?inspect=...）の反映
  function applyInitialQuery() {
    const params = new URLSearchParams(window.location.search);
    const inspectParam = params.get('inspect');
    if (inspectParam && inspectParam.trim() !== '') {
      renderInspectSheet(params);
      return;
    }
    const gradeParam = parseInt(params.get('grade'), 10);
    const kanjiParam = params.get('kanji');
    const pParamRaw = params.get('p');

    // 未公開学年は無視して公開済み学年（小 1）へフォールバック
    state.grade = PUBLISHED_GRADES[0];
    if (DATA.grades.includes(gradeParam) && isPublishedGrade(gradeParam)) {
      state.grade = gradeParam;
    }

    let targetItem = null;
    if (kanjiParam) {
      targetItem = DATA.items.find(function (it) { return it.char === kanjiParam; }) || null;
      // 未公開字はモーダルを開かず、公開済み字のみ対象にする
      if (targetItem && !isPublishedGrade(targetItem.grade)) targetItem = null;
      if (targetItem) state.grade = targetItem.grade;
    }

    renderCatalog();

    if (targetItem) {
      const hasP = pParamRaw !== null && pParamRaw !== '' && Number.isFinite(parseFloat(pParamRaw));
      if (hasP) {
        openDialog(targetItem, {
          autoPlay: false,
          initialP: parseFloat(pParamRaw)
        });
      } else {
        openDialog(targetItem, {
          autoPlay: !REDUCED_MOTION,
          initialP: 1.0
        });
      }
    }
  }

  syncStyleTriggerLabels();
  initInkTunePanel();
  applyInitialQuery();
})();
