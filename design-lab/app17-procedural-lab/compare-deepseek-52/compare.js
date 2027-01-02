/* ============================================================================
 * 小2後半52字 三者比較ビューア（compare.js）
 * ----------------------------------------------------------------------------
 * - 直前古文字（Stage 1：形声赤青色分け含む実描画）
 * - 旧版（DeepSeek 退避版 Stage 0）
 * - 新版（本番 site/app17/procedural/g2-*.js Stage 0・未登録時は未実装表示）
 * を全 8 画風・カテゴリ切替・古文字半透明オーバーレイ付きで一覧比較する。
 * ============================================================================ */
(function () {
  'use strict';

  var NS = 'http://www.w3.org/2000/svg';
  var P = window.App17Procedural;
  var V2 = window.APP17V2Engine;
  var DATA = window.KANJI_ORIGIN_DATA;
  var STORE = window.__COMPARE52_STORE__;

  if (!P || !V2 || !DATA || !STORE) return;

  /* 対象52字（順序固定） */
  var MOTION_CHARS = '行走歩止道通遠近週来帰後前引切分作用売買合会交回活当'.split('');
  var STATE_CHARS = '歌外楽汽強元古午公黄黒今才弱書新親数直点頭同内半万理'.split('');
  var ALL_ENTRIES = [];

  for (var mi = 0; mi < MOTION_CHARS.length; mi++) {
    ALL_ENTRIES.push({ char: MOTION_CHARS[mi], cat: 'motion' });
  }
  for (var si = 0; si < STATE_CHARS.length; si++) {
    ALL_ENTRIES.push({ char: STATE_CHARS[si], cat: 'state' });
  }

  var RENDER_SIZE = 320;
  var SYNC_BATCH = 16;
  var ASYNC_BATCH = 12;

  /* v1 漢字データ索引 */
  var v1ByChar = Object.create(null);
  var items = Array.isArray(DATA.items) ? DATA.items : [];
  for (var ii = 0; ii < items.length; ii++) {
    var it = items[ii];
    if (it && typeof it.char === 'string') {
      v1ByChar[it.char] = it;
    }
  }

  /* 画風一覧（rig-core.js の正本 STYELS を使用） */
  var STYLES = Array.isArray(P.STYLES) && P.STYLES.length
    ? P.STYLES.slice()
    : [{ id: 'watercolor', label: '水彩・毛筆' }];

  var STYLE_SET = Object.create(null);
  for (var st = 0; st < STYLES.length; st++) {
    STYLE_SET[STYLES[st].id] = true;
  }

  /* DOM 要素 */
  var catSegEl = document.getElementById('catSeg');
  var ghostToggleEl = document.getElementById('ghostToggle');
  var statusCountsEl = document.getElementById('statusCounts');
  var styleBarEl = document.getElementById('styleBar');
  var gridEl = document.getElementById('compareGrid');
  var noteModalEl = document.getElementById('cmpNoteModal');
  var noteDialogEl = noteModalEl ? noteModalEl.querySelector('.cmp-note-dialog') : null;
  var noteTitleEl = document.getElementById('cmpNoteTitle');
  var noteBodyEl = document.getElementById('cmpNoteBody');
  var noteCloseBtn = document.getElementById('cmpNoteCloseBtn');

  /* 状態 */
  var state = {
    cat: 'all',
    styleId: P.DEFAULT_STYLE_ID || 'watercolor',
    ghost: false,
    renderJobId: 0,
    rafId: 0,
    lastNoteTriggerEl: null
  };

  /* カード参照・描画結果キャッシュ（styleId:slot:char -> rendered） */
  var cardByChar = Object.create(null);
  var renderCache = Object.create(null);

  /* ==========================================================================
   * ユーティリティ
   * ========================================================================== */
  function svgNode(tag, attrs, parent) {
    var el = document.createElementNS(NS, tag);
    if (attrs) {
      for (var k in attrs) {
        if (Object.prototype.hasOwnProperty.call(attrs, k) && attrs[k] != null) {
          el.setAttribute(k, String(attrs[k]));
        }
      }
    }
    if (parent) parent.appendChild(el);
    return el;
  }

  function readInitialQuery() {
    try {
      var params = new URLSearchParams(window.location.search);
      var qCat = params.get('cat');
      if (qCat === 'all' || qCat === 'motion' || qCat === 'state') {
        state.cat = qCat;
      }
      var qStyle = params.get('style');
      if (qStyle && STYLE_SET[qStyle]) {
        state.styleId = qStyle;
      }
      var qGhost = params.get('ghost');
      if (qGhost === '1' || qGhost === 'true') {
        state.ghost = true;
      }
    } catch (e) { /* クエリ解析失敗時は既定値を使用 */ }
  }

  function syncUrl() {
    try {
      var params = new URLSearchParams(window.location.search);
      if (state.cat === 'all') params.delete('cat');
      else params.set('cat', state.cat);

      if (state.styleId === (P.DEFAULT_STYLE_ID || 'watercolor')) params.delete('style');
      else params.set('style', state.styleId);

      if (state.ghost) params.set('ghost', '1');
      else params.delete('ghost');

      var qs = params.toString();
      var nextUrl = window.location.pathname + (qs ? '?' + qs : '') + window.location.hash;
      window.history.replaceState(null, '', nextUrl);
    } catch (e) { /* 無視 */ }
  }

  /* ==========================================================================
   * Stage 1 古文字のオーバーレイ用クローン生成（clipPath ID を独立リネーム）
   * ========================================================================== */
  function buildGhostOverlayIntoSvg(targetSvg, sourceStage1Svg, isPhonoColor, uidSuffix) {
    if (!targetSvg || !sourceStage1Svg) return null;
    var stage1Cells = sourceStage1Svg.querySelectorAll('[data-cell="1"]');
    if (!stage1Cells || stage1Cells.length === 0) return null;

    var idMap = Object.create(null);
    var srcDefs = sourceStage1Svg.querySelector('defs[data-v2-defs]');
    var targetDefs = targetSvg.querySelector('defs[data-cmp-ghost-defs]');
    if (targetDefs) targetDefs.remove();

    if (srcDefs) {
      var clips = srcDefs.querySelectorAll('clipPath[id]');
      if (clips.length > 0) {
        targetDefs = svgNode('defs', { 'data-cmp-ghost-defs': '1' }, targetSvg);
        for (var c = 0; c < clips.length; c++) {
          var oldId = clips[c].getAttribute('id');
          if (!oldId) continue;
          var newId = oldId + '-' + uidSuffix;
          idMap[oldId] = newId;
          var clonedClip = clips[c].cloneNode(true);
          clonedClip.setAttribute('id', newId);
          targetDefs.appendChild(clonedClip);
        }
      }
    }

    var ghostGroup = svgNode('g', {
      class: 'cmp-ghost-layer',
      'pointer-events': 'none',
      opacity: '0'
    }, targetSvg);

    for (var i = 0; i < stage1Cells.length; i++) {
      var cloned = stage1Cells[i].cloneNode(true);
      cloned.removeAttribute('data-cell');
      cloned.removeAttribute('data-stage');
      cloned.removeAttribute('data-kind');
      cloned.removeAttribute('transform');
      cloned.setAttribute('opacity', '1');

      /* clip-path 参照を新 ID へ付け替え */
      var withClip = cloned.querySelectorAll('[clip-path]');
      for (var w = 0; w < withClip.length; w++) {
        var val = withClip[w].getAttribute('clip-path') || '';
        var m = val.match(/^url\(#([^)]+)\)$/);
        if (m && idMap[m[1]]) {
          withClip[w].setAttribute('clip-path', 'url(#' + idMap[m[1]] + ')');
        }
      }

      /* 単色古文字は朱色 #b83a2b で骨格ズレを視認しやすく表示、形声は赤青を維持 */
      if (!isPhonoColor) {
        var nestedSvgs = cloned.querySelectorAll('svg');
        for (var j = 0; j < nestedSvgs.length; j++) {
          nestedSvgs[j].style.color = '#b83a2b';
        }
      }
      ghostGroup.appendChild(cloned);
    }

    return ghostGroup;
  }

  /* ==========================================================================
   * 描画結果の取得（旧版 / 新版を rig-core.js へ一時切替＆clearCache で分離）
   * ========================================================================== */
  function renderProceduralSlot(ch, slot, styleId) {
    var dict = slot === 'old' ? STORE.old : STORE.current;
    var spec = dict && dict[ch];
    if (!spec) return null;

    var key = styleId + ':' + slot + ':' + ch;
    if (Object.prototype.hasOwnProperty.call(renderCache, key)) {
      return renderCache[key];
    }

    /* 衝突防止のため直前に該当スロットの spec を登録し、rig-core キャッシュをクリア */
    STORE.origRegisterChar.call(P, ch, spec);
    if (typeof P.clearCache === 'function') {
      P.clearCache();
    }

    var rendered = null;
    try {
      rendered = P.renderStage0(ch, { styleId: styleId, size: RENDER_SIZE });
    } catch (err) {
      rendered = null;
    }

    renderCache[key] = rendered;
    return rendered;
  }

  function applyRenderedToArtGroup(artGroup, placeholderEl, rendered) {
    while (artGroup.firstChild) {
      artGroup.removeChild(artGroup.firstChild);
    }
    if (!rendered) {
      if (placeholderEl) placeholderEl.hidden = false;
      return;
    }
    if (placeholderEl) placeholderEl.hidden = true;

    if (rendered.isPhonoParts && Array.isArray(rendered.parts) && rendered.parts.length > 0) {
      for (var i = 0; i < rendered.parts.length; i++) {
        var part = rendered.parts[i];
        if (!part || !part.colorDataUrl) continue;
        svgNode('image', {
          x: '0',
          y: '0',
          width: '200',
          height: '200',
          preserveAspectRatio: 'none',
          href: part.colorDataUrl
        }, artGroup);
      }
      return;
    }

    if (rendered.colorDataUrl) {
      svgNode('image', {
        x: '0',
        y: '0',
        width: '200',
        height: '200',
        preserveAspectRatio: 'none',
        href: rendered.colorDataUrl
      }, artGroup);
    }
  }

  /* ==========================================================================
   * 補足データ解決・補足ダイアログ（本番 site/app17/app.js 準拠）
   * ========================================================================== */
  function getOriginNote(key) {
    var notes = DATA.originNotes || {};
    if (typeof key !== 'string' || !Object.prototype.hasOwnProperty.call(notes, key)) {
      return null;
    }
    var note = notes[key];
    return note && typeof note === 'object' && Array.isArray(note.sections) && note.sections.length > 0
      ? note
      : null;
  }

  function createNoteButton(noteKey, roleType) {
    var btn = document.createElement('button');
    btn.type = 'button';
    btn.className = 'cmp-note-btn';
    btn.textContent = '?';
    var isMain = roleType === 'main';
    var label = isMain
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

  function openNoteDialog(noteKey, triggerEl, roleType) {
    if (!noteModalEl || !noteDialogEl || !noteTitleEl || !noteBodyEl) return;
    var note = getOriginNote(noteKey);
    if (!note) return;

    state.lastNoteTriggerEl = triggerEl || null;
    noteDialogEl.setAttribute('data-note-role', roleType || 'main');
    noteTitleEl.textContent = note.title || ('「' + noteKey + '」の補足');
    noteBodyEl.innerHTML = '';

    for (var i = 0; i < note.sections.length; i++) {
      var sec = note.sections[i];
      if (!sec) continue;
      var sectionEl = document.createElement('section');
      sectionEl.className = 'cmp-note-section';

      if (sec.heading) {
        var headingEl = document.createElement('h3');
        headingEl.className = 'cmp-note-section__heading';
        headingEl.textContent = sec.heading;
        sectionEl.appendChild(headingEl);
      }

      if (sec.body) {
        var bodyEl = document.createElement('p');
        bodyEl.className = 'cmp-note-section__body';
        bodyEl.textContent = sec.body;
        sectionEl.appendChild(bodyEl);
      }

      if (Array.isArray(sec.items) && sec.items.length > 0) {
        var listEl = document.createElement('ul');
        listEl.className = 'cmp-note-section__list';
        for (var j = 0; j < sec.items.length; j++) {
          var li = document.createElement('li');
          li.textContent = sec.items[j];
          listEl.appendChild(li);
        }
        sectionEl.appendChild(listEl);
      }

      if (sec.figure && typeof sec.figure.markup === 'string' && sec.figure.markup.trim()) {
        var figureEl = document.createElement('figure');
        figureEl.className = 'cmp-note-figure';

        var frameEl = document.createElement('div');
        frameEl.className = 'cmp-note-figure__frame';

        var svgEl = document.createElementNS(NS, 'svg');
        svgEl.setAttribute('class', 'cmp-note-figure__svg');
        svgEl.setAttribute('viewBox', sec.figure.viewBox || '0 0 100 100');
        svgEl.setAttribute('preserveAspectRatio', 'xMidYMid meet');
        svgEl.setAttribute('role', 'img');
        svgEl.setAttribute('aria-label', sec.figure.label || '古文字の図');
        svgEl.innerHTML = sec.figure.markup;
        frameEl.appendChild(svgEl);
        figureEl.appendChild(frameEl);

        if (sec.figure.caption) {
          var captionEl = document.createElement('figcaption');
          captionEl.className = 'cmp-note-figure__caption';
          captionEl.textContent = sec.figure.caption;
          figureEl.appendChild(captionEl);
        }

        sectionEl.appendChild(figureEl);
      }

      noteBodyEl.appendChild(sectionEl);
    }

    /* v2 古文字一次資料に注記がある場合は重複しないときに末尾へ追記 */
    if (V2 && typeof V2.getAncientNote === 'function') {
      var ancient = V2.getAncientNote(noteKey);
      var existingText = noteBodyEl.textContent || '';
      if (ancient && ancient.note && existingText.indexOf(ancient.note) < 0) {
        var ancientEl = document.createElement('section');
        ancientEl.className = 'cmp-note-section';
        var ancientHeadingEl = document.createElement('h3');
        ancientHeadingEl.className = 'cmp-note-section__heading';
        ancientHeadingEl.textContent = ancient.title;
        ancientEl.appendChild(ancientHeadingEl);
        var ancientBodyEl = document.createElement('p');
        ancientBodyEl.className = 'cmp-note-section__body';
        ancientBodyEl.textContent = ancient.note;
        ancientEl.appendChild(ancientBodyEl);
        noteBodyEl.appendChild(ancientEl);
      }
    }

    noteModalEl.hidden = false;
    document.body.classList.add('is-note-open');
    noteBodyEl.scrollTop = 0;
    window.requestAnimationFrame(function () {
      noteDialogEl.focus({ preventScroll: true });
    });
  }

  function closeNoteDialog(opts) {
    if (!noteModalEl || noteModalEl.hidden) return;
    var options = opts || {};
    noteModalEl.hidden = true;
    document.body.classList.remove('is-note-open');
    var trigger = state.lastNoteTriggerEl;
    state.lastNoteTriggerEl = null;
    if (options.restoreFocus !== false && trigger && typeof trigger.focus === 'function') {
      trigger.focus({ preventScroll: true });
    }
  }

  /* ==========================================================================
   * 歴史ジャンプ注記・公式解説メモ・各部パーツ説明描画（本番 app.js 準拠）
   * ========================================================================== */
  function resolveHistoryJump(ch) {
    if (V2 && typeof V2.getHistoryJump === 'function') {
      var j = V2.getHistoryJump(ch);
      if (j) return j;
    }
    var dict = window.APP17_V2_HISTORY_JUMPS;
    if (dict && Object.prototype.hasOwnProperty.call(dict, ch) && dict[ch]) {
      return dict[ch];
    }
    return null;
  }

  function buildHistoryJumpNote(ch) {
    var jump = resolveHistoryJump(ch);
    if (!jump) return null;

    var noteEl = document.createElement('div');
    noteEl.className = 'cmp-jump-note ' + (jump.strong ? 'cmp-jump-note--strong' : 'cmp-jump-note--quiet');

    var tagEl = document.createElement('span');
    tagEl.className = 'cmp-jump-note__tag';
    if (jump.strong && jump.symbol) {
      var symEl = document.createElement('span');
      symEl.className = 'cmp-jump-note__sym';
      symEl.textContent = jump.symbol;
      tagEl.appendChild(symEl);
    }
    tagEl.appendChild(document.createTextNode(jump.label || ''));

    var txtEl = document.createElement('span');
    txtEl.className = 'cmp-jump-note__text';
    txtEl.textContent = jump.body || '';

    noteEl.appendChild(tagEl);
    noteEl.appendChild(txtEl);
    return noteEl;
  }

  function buildMemoBlock(v1Item, ch) {
    var wrap = document.createElement('div');
    wrap.className = 'cmp-memo';

    /* 主解説（形声の意符・音符色分け＋末尾「?」補足ボタン） */
    var mainEl = document.createElement('p');
    mainEl.className = 'cmp-memo__main';
    if (v1Item) {
      if (Array.isArray(v1Item.memoParts) && v1Item.memoParts.length > 0) {
        for (var i = 0; i < v1Item.memoParts.length; i++) {
          var part = v1Item.memoParts[i];
          if (!part || typeof part.text !== 'string') continue;
          if (part.role === 'semantic' || part.role === 'phonetic') {
            var sp = document.createElement('span');
            sp.className = part.role === 'semantic' ? 'cmp-memo__sem' : 'cmp-memo__pho';
            sp.textContent = part.text;
            mainEl.appendChild(sp);
          } else {
            mainEl.appendChild(document.createTextNode(part.text));
          }
        }
      } else {
        mainEl.textContent = v1Item.memo || '';
      }

      var mainNoteKey = v1Item.noteKey || v1Item.char || ch;
      if (getOriginNote(mainNoteKey)) {
        mainEl.appendChild(createNoteButton(mainNoteKey, 'main'));
      }
    }
    wrap.appendChild(mainEl);

    /* 形声文字の意味部分・音部分の成り立ちを共通部品辞書から参照して追記 */
    if (v1Item) {
      var origins = DATA.componentOrigins || {};
      var partDefs = [
        { key: v1Item.semanticPart, label: '意味部分', roleClass: 'is-semantic', roleType: 'semantic' },
        { key: v1Item.phoneticPart, label: '音部分', roleClass: 'is-phonetic', roleType: 'phonetic' }
      ];
      var partRows = [];
      for (var pIdx = 0; pIdx < partDefs.length; pIdx++) {
        var def = partDefs[pIdx];
        if (typeof def.key === 'string' && Object.prototype.hasOwnProperty.call(origins, def.key)) {
          var desc = origins[def.key];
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
        var partsWrapEl = document.createElement('div');
        partsWrapEl.className = 'cmp-memo__parts';
        for (var rIdx = 0; rIdx < partRows.length; rIdx++) {
          var row = partRows[rIdx];
          var rowEl = document.createElement('p');
          rowEl.className = 'cmp-memo__part ' + row.roleClass;

          var labelEl = document.createElement('span');
          labelEl.className = 'cmp-memo__label';
          labelEl.textContent = row.label + '（' + row.key + '）：';

          var descEl = document.createElement('span');
          descEl.className = 'cmp-memo__desc';
          descEl.textContent = row.desc;
          if (getOriginNote(row.key)) {
            descEl.appendChild(createNoteButton(row.key, row.roleType));
          }

          rowEl.appendChild(labelEl);
          rowEl.appendChild(descEl);
          partsWrapEl.appendChild(rowEl);
        }
        wrap.appendChild(partsWrapEl);
      }
    }

    return wrap;
  }

  /* ==========================================================================
   * 初期 DOM 構築（全52字カード ＆ Stage 1 古文字実描画）
   * ========================================================================== */
  function buildStyleBar() {
    styleBarEl.innerHTML = '';
    for (var i = 0; i < STYLES.length; i++) {
      (function (st) {
        var btn = document.createElement('button');
        btn.type = 'button';
        btn.className = 'cmp-style-btn';
        btn.setAttribute('data-style', st.id);
        btn.textContent = st.label;
        btn.addEventListener('click', function () {
          if (state.styleId === st.id) return;
          state.styleId = st.id;
          syncControls();
          syncUrl();
          scheduleRenderVisibleCards();
        });
        styleBarEl.appendChild(btn);
      })(STYLES[i]);
    }
  }

  function createSlotBox(captionText, withPlaceholder) {
    var slot = document.createElement('div');
    slot.className = 'cmp-slot';

    var cap = document.createElement('div');
    cap.className = 'cmp-slot__cap';
    cap.textContent = captionText;
    slot.appendChild(cap);

    var stage = document.createElement('div');
    stage.className = 'cmp-stage';

    var svg = svgNode('svg', {
      class: 'cmp-svg',
      viewBox: '0 0 200 200',
      role: 'img',
      'aria-label': captionText
    }, stage);

    var placeholder = null;
    if (withPlaceholder) {
      placeholder = document.createElement('div');
      placeholder.className = 'cmp-placeholder';
      var lbl = document.createElement('span');
      lbl.className = 'cmp-placeholder__label';
      lbl.textContent = '未実装';
      placeholder.appendChild(lbl);
      stage.appendChild(placeholder);
    }

    slot.appendChild(stage);
    return { slot: slot, svg: svg, placeholder: placeholder };
  }

  function buildAllCards() {
    gridEl.innerHTML = '';
    var frag = document.createDocumentFragment();

    for (var i = 0; i < ALL_ENTRIES.length; i++) {
      var item = ALL_ENTRIES[i];
      var ch = item.char;
      var v1Item = v1ByChar[ch] || null;
      var v2Entry = V2.getV2Entry(ch);

      var card = document.createElement('article');
      card.className = 'cmp-card';
      card.setAttribute('data-char', ch);
      card.setAttribute('data-cat', item.cat);

      /* カードヘッダ */
      var head = document.createElement('header');
      head.className = 'cmp-card__head';

      var idWrap = document.createElement('div');
      idWrap.className = 'cmp-card__id';

      var charEl = document.createElement('span');
      charEl.className = 'cmp-card__char';
      charEl.textContent = ch;
      idWrap.appendChild(charEl);

      var metaWrap = document.createElement('div');
      metaWrap.className = 'cmp-card__meta';

      if (v1Item && v1Item.category) {
        var catTag = document.createElement('span');
        catTag.className = 'cmp-tag';
        catTag.textContent = v1Item.category;
        metaWrap.appendChild(catTag);
      }

      /* Stage 1 の古文字時代ラベル */
      var stage1Label = '';
      var isPhonoColor = false;
      if (v2Entry) {
        var planPreview = V2.buildStagePlan(v2Entry);
        if (planPreview) {
          isPhonoColor = Boolean(planPreview.isPhonoColor);
          if (planPreview.items && planPreview.items[1] && planPreview.items[1].label) {
            stage1Label = planPreview.items[1].label;
          }
        }
      }
      if (stage1Label) {
        var eraTag = document.createElement('span');
        eraTag.className = 'cmp-tag';
        eraTag.textContent = stage1Label;
        metaWrap.appendChild(eraTag);
      }

      /* 形声の意符・音符チップ */
      if (v1Item && v1Item.semanticPart) {
        var semTag = document.createElement('span');
        semTag.className = 'cmp-tag cmp-tag--sem';
        semTag.textContent = '意 ' + v1Item.semanticPart;
        metaWrap.appendChild(semTag);
      }
      if (v1Item && v1Item.phoneticPart) {
        var phoTag = document.createElement('span');
        phoTag.className = 'cmp-tag cmp-tag--pho';
        phoTag.textContent = '音 ' + v1Item.phoneticPart;
        metaWrap.appendChild(phoTag);
      }

      idWrap.appendChild(metaWrap);
      head.appendChild(idWrap);
      card.appendChild(head);

      /* 三者横並び枠 */
      var trio = document.createElement('div');
      trio.className = 'cmp-trio';

      var boxStage1 = createSlotBox('直前古文字', false);
      var boxOld = createSlotBox('旧版 DeepSeek', true);
      var boxNew = createSlotBox('新版 AGY', true);

      /* 枠①: 本番 v2 エンジンで Stage 1 古文字を実描画（赤青色分け含む） */
      if (v2Entry && v1Item) {
        var renderer = V2.createStageRenderer(boxStage1.svg, v2Entry, v1Item);
        if (renderer && renderer.plan && Array.isArray(renderer.plan.stops) && renderer.plan.stops.length >= 2) {
          renderer.draw(renderer.plan.stops[1]);
        }
      }

      /* 枠②・枠③: Stage 0 描画レイヤー ＆ 古文字オーバーレイ層 */
      var oldArtGroup = svgNode('g', { class: 'cmp-art-layer' }, boxOld.svg);
      var newArtGroup = svgNode('g', { class: 'cmp-art-layer' }, boxNew.svg);
      var oldGhost = buildGhostOverlayIntoSvg(boxOld.svg, boxStage1.svg, isPhonoColor, 'ov-old-' + i);
      var newGhost = buildGhostOverlayIntoSvg(boxNew.svg, boxStage1.svg, isPhonoColor, 'ov-new-' + i);

      trio.appendChild(boxStage1.slot);
      trio.appendChild(boxOld.slot);
      trio.appendChild(boxNew.slot);
      card.appendChild(trio);

      /* 下部: 歴史ジャンプ注記（該当時）＋ 公式解説・各部パーツ説明 */
      var jumpNoteEl = buildHistoryJumpNote(ch);
      if (jumpNoteEl) {
        card.appendChild(jumpNoteEl);
      }
      card.appendChild(buildMemoBlock(v1Item, ch));

      frag.appendChild(card);
      cardByChar[ch] = {
        char: ch,
        cat: item.cat,
        el: card,
        isPhonoColor: isPhonoColor,
        oldArtGroup: oldArtGroup,
        oldPlaceholder: boxOld.placeholder,
        oldGhost: oldGhost,
        newArtGroup: newArtGroup,
        newPlaceholder: boxNew.placeholder,
        newGhost: newGhost,
        renderedStyle: ''
      };
    }

    gridEl.appendChild(frag);
  }

  /* ==========================================================================
   * 表示同期・古文字オーバーレイ・チャンク描画
   * ========================================================================== */
  function updateCounts() {
    var total = 0;
    var oldCnt = 0;
    var newCnt = 0;
    for (var i = 0; i < ALL_ENTRIES.length; i++) {
      var e = ALL_ENTRIES[i];
      if (state.cat !== 'all' && e.cat !== state.cat) continue;
      total += 1;
      if (STORE.old[e.char]) oldCnt += 1;
      if (STORE.current[e.char]) newCnt += 1;
    }
    statusCountsEl.innerHTML =
      '<span class="cmp-count-chip">旧 ' + oldCnt + '/' + total + '</span>' +
      '<span class="cmp-count-chip cmp-count-chip--new">新 ' + newCnt + '/' + total + '</span>';
  }

  function applyGhostVisibility() {
    for (var i = 0; i < ALL_ENTRIES.length; i++) {
      var ref = cardByChar[ALL_ENTRIES[i].char];
      if (!ref) continue;
      var op = state.ghost ? (ref.isPhonoColor ? '0.42' : '0.34') : '0';
      if (ref.oldGhost) ref.oldGhost.setAttribute('opacity', op);
      if (ref.newGhost) ref.newGhost.setAttribute('opacity', op);
    }
  }

  function applyCategoryVisibility() {
    for (var i = 0; i < ALL_ENTRIES.length; i++) {
      var e = ALL_ENTRIES[i];
      var ref = cardByChar[e.char];
      if (!ref) continue;
      ref.el.hidden = state.cat !== 'all' && e.cat !== state.cat;
    }
    updateCounts();
  }

  function syncControls() {
    var catBtns = catSegEl.querySelectorAll('[data-cat]');
    for (var i = 0; i < catBtns.length; i++) {
      var active = catBtns[i].getAttribute('data-cat') === state.cat;
      catBtns[i].classList.toggle('is-active', active);
      catBtns[i].setAttribute('aria-pressed', active ? 'true' : 'false');
    }

    var styleBtns = styleBarEl.querySelectorAll('[data-style]');
    for (var s = 0; s < styleBtns.length; s++) {
      var sActive = styleBtns[s].getAttribute('data-style') === state.styleId;
      styleBtns[s].classList.toggle('is-active', sActive);
      styleBtns[s].setAttribute('aria-pressed', sActive ? 'true' : 'false');
    }

    ghostToggleEl.classList.toggle('is-active', state.ghost);
    ghostToggleEl.setAttribute('aria-pressed', state.ghost ? 'true' : 'false');
  }

  function renderCard(ch, styleId) {
    var ref = cardByChar[ch];
    if (!ref || ref.renderedStyle === styleId) return;
    var oldOut = renderProceduralSlot(ch, 'old', styleId);
    var newOut = renderProceduralSlot(ch, 'current', styleId);
    applyRenderedToArtGroup(ref.oldArtGroup, ref.oldPlaceholder, oldOut);
    applyRenderedToArtGroup(ref.newArtGroup, ref.newPlaceholder, newOut);
    ref.renderedStyle = styleId;
  }

  function scheduleRenderVisibleCards() {
    if (state.rafId) {
      window.cancelAnimationFrame(state.rafId);
      state.rafId = 0;
    }
    var jobId = ++state.renderJobId;
    var styleId = state.styleId;

    var queue = [];
    for (var i = 0; i < ALL_ENTRIES.length; i++) {
      var e = ALL_ENTRIES[i];
      if (state.cat !== 'all' && e.cat !== state.cat) continue;
      var ref = cardByChar[e.char];
      if (ref && ref.renderedStyle !== styleId) {
        queue.push(e.char);
      }
    }

    if (queue.length === 0) return;

    /* 先頭バッチを同期描画して初速を確保 */
    var idx = 0;
    var firstEnd = Math.min(queue.length, SYNC_BATCH);
    for (; idx < firstEnd; idx++) {
      renderCard(queue[idx], styleId);
    }

    if (idx >= queue.length) return;

    function step() {
      if (jobId !== state.renderJobId) return;
      var end = Math.min(queue.length, idx + ASYNC_BATCH);
      for (; idx < end; idx++) {
        renderCard(queue[idx], styleId);
      }
      if (idx < queue.length) {
        state.rafId = window.requestAnimationFrame(step);
      } else {
        state.rafId = 0;
      }
    }

    state.rafId = window.requestAnimationFrame(step);
  }

  /* ==========================================================================
   * イベントバインド ＆ 初期化
   * ========================================================================== */
  catSegEl.addEventListener('click', function (ev) {
    var btn = ev.target && ev.target.closest ? ev.target.closest('[data-cat]') : null;
    if (!btn) return;
    var next = btn.getAttribute('data-cat');
    if (!next || next === state.cat) return;
    state.cat = next;
    syncControls();
    applyCategoryVisibility();
    syncUrl();
    scheduleRenderVisibleCards();
  });

  ghostToggleEl.addEventListener('click', function () {
    state.ghost = !state.ghost;
    syncControls();
    applyGhostVisibility();
    syncUrl();
  });

  if (noteCloseBtn) {
    noteCloseBtn.addEventListener('click', function () {
      closeNoteDialog();
    });
  }

  if (noteModalEl) {
    noteModalEl.addEventListener('click', function (ev) {
      if (ev.target && ev.target.getAttribute('data-note-close') === 'true') {
        closeNoteDialog();
      }
    });
  }

  document.addEventListener('keydown', function (ev) {
    if (noteModalEl && !noteModalEl.hidden && ev.key === 'Escape') {
      ev.preventDefault();
      closeNoteDialog();
    }
  });

  readInitialQuery();
  buildStyleBar();
  buildAllCards();
  syncControls();
  applyCategoryVisibility();
  applyGhostVisibility();
  scheduleRenderVisibleCards();
})();
