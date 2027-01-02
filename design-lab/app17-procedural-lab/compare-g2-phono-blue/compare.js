/* ============================================================================
 * 小2形声46字 青古文字試作 比較ビューア（compare.js）
 * ----------------------------------------------------------------------------
 * - 対象: 小2・Stage 1 に青色音部分が定義されている形声文字 全46字（完全一律 A）
 *   - split 36字 + composite 10字 = 46字（重複 0 を起動時に検証）
 * - 各カード 3枠横並び（同一 200x200 ステージ座標系）:
 *   1. 直前古文字（Stage 1: 赤＝意味部分 #b83a2b / 青＝音部分 #285987）
 *   2. 現行（音もイラスト: App17Procedural で意味＋音の両方を描画）
 *   3. 試作（音＝青古文字: 意味部分のみ選択画風イラスト＋青色音符は Stage 1 古文字 SVG をそのまま配置）
 * ============================================================================ */
(function () {
  'use strict';

  var NS = 'http://www.w3.org/2000/svg';
  var P = window.App17Procedural;
  var V2 = window.APP17V2Engine;
  var DATA = window.KANJI_ORIGIN_DATA;

  if (!P || !V2 || !DATA) return;

  /* ==========================================================================
   * 対象全 46 字の定義（split 36字 + composite 10字 = 46字・完全一律 A）
   * ========================================================================== */
  var CATEGORY_DEFS = [
    { id: 'all', label: 'すべて' },
    { id: 'nature', label: '自然' },
    { id: 'living', label: '生き物・人' },
    { id: 'body', label: 'からだ・ことば' },
    { id: 'life', label: 'くらし・道具' },
    { id: 'motion', label: 'うごき・つくる' },
    { id: 'state', label: 'ようす・こと' }
  ];

  var CATEGORY_LABEL = Object.create(null);
  var VALID_CATS = Object.create(null);
  for (var ci = 0; ci < CATEGORY_DEFS.length; ci++) {
    CATEGORY_LABEL[CATEGORY_DEFS[ci].id] = CATEGORY_DEFS[ci].label;
    VALID_CATS[CATEGORY_DEFS[ci].id] = true;
  }

  var TYPE_DEFS = [
    { id: 'all', label: '全形声' },
    { id: 'pure', label: '純粋音符' },
    { id: 'origin', label: '原字・会意系' }
  ];

  var TYPE_LABEL = Object.create(null);
  var VALID_TYPES = Object.create(null);
  for (var ti = 0; ti < TYPE_DEFS.length; ti++) {
    TYPE_LABEL[TYPE_DEFS[ti].id] = TYPE_DEFS[ti].label;
    VALID_TYPES[TYPE_DEFS[ti].id] = true;
  }

  /* 方式区分（split 36字 / composite 10字）と音符タイプ（原字・会意系 12字 / 純粋音符 34字） */
  var SPLIT_CHARS = '当池妹歌海絵顔形語汽強切広答紙社書線組地茶点頭道読活細記新親船近話雲寺電'.split('');
  var COMPOSITE_CHARS = '姉聞場数晴店通野曜理'.split('');
  var ORIGIN_TYPE_CHARS = '雲電汽歌社晴妹道通新切強'.split('');

  var SPLIT_SET = Object.create(null);
  for (var si0 = 0; si0 < SPLIT_CHARS.length; si0++) SPLIT_SET[SPLIT_CHARS[si0]] = true;
  var COMPOSITE_SET = Object.create(null);
  for (var co0 = 0; co0 < COMPOSITE_CHARS.length; co0++) COMPOSITE_SET[COMPOSITE_CHARS[co0]] = true;
  var ORIGIN_TYPE_SET = Object.create(null);
  for (var ot0 = 0; ot0 < ORIGIN_TYPE_CHARS.length; ot0++) ORIGIN_TYPE_SET[ORIGIN_TYPE_CHARS[ot0]] = true;

  /* 小2・6カテゴリ別（site/app17/procedural/g2-*.js の実データ区分と完全一致） */
  var RAW_GROUPS = [
    { cat: 'nature', chars: '池海地雲電晴曜' },
    { cat: 'living', chars: '妹茶姉野' },
    { cat: 'body', chars: '顔形語答読記話聞' },
    { cat: 'life', chars: '絵広紙社線組細船寺場店' },
    { cat: 'motion', chars: '当切道活近通' },
    { cat: 'state', chars: '歌汽強書点頭新親数理' }
  ];

  var EXPECTED_TOTAL = 46;
  var EXPECTED_SPLIT = 36;
  var EXPECTED_COMPOSITE = 10;
  var EXPECTED_PURE = 34;
  var EXPECTED_ORIGIN = 12;

  var ALL_ENTRIES = [];
  var SEEN_CHARS = Object.create(null);
  var DUPLICATE_CHARS = [];
  var UNKNOWN_MODE_CHARS = [];
  var splitCount = 0;
  var compositeCount = 0;
  var pureCount = 0;
  var originCount = 0;

  for (var gi = 0; gi < RAW_GROUPS.length; gi++) {
    var grp = RAW_GROUPS[gi];
    var list = grp.chars.split('');
    for (var li = 0; li < list.length; li++) {
      var ch = list[li];
      if (SEEN_CHARS[ch]) {
        DUPLICATE_CHARS.push(ch);
        continue;
      }
      SEEN_CHARS[ch] = true;

      var phonoMode = SPLIT_SET[ch] ? 'split' : (COMPOSITE_SET[ch] ? 'composite' : 'unknown');
      if (phonoMode === 'split') splitCount += 1;
      else if (phonoMode === 'composite') compositeCount += 1;
      else UNKNOWN_MODE_CHARS.push(ch);

      var phonoType = ORIGIN_TYPE_SET[ch] ? 'origin' : 'pure';
      if (phonoType === 'origin') originCount += 1;
      else pureCount += 1;

      ALL_ENTRIES.push({
        char: ch,
        cat: grp.cat,
        phonoMode: phonoMode,
        phonoType: phonoType
      });
    }
  }

  /* 収録対象 46 字（split 36 / composite 10 / pure 34 / origin 12 / 重複 0）の起動時検証 */
  var INTEGRITY = {
    expectedTotal: EXPECTED_TOTAL,
    actualTotal: ALL_ENTRIES.length,
    splitCount: splitCount,
    compositeCount: compositeCount,
    pureCount: pureCount,
    originCount: originCount,
    duplicates: DUPLICATE_CHARS,
    unknownMode: UNKNOWN_MODE_CHARS,
    ok: ALL_ENTRIES.length === EXPECTED_TOTAL &&
      DUPLICATE_CHARS.length === 0 &&
      UNKNOWN_MODE_CHARS.length === 0 &&
      splitCount === EXPECTED_SPLIT &&
      compositeCount === EXPECTED_COMPOSITE &&
      pureCount === EXPECTED_PURE &&
      originCount === EXPECTED_ORIGIN
  };

  if (!INTEGRITY.ok && typeof console !== 'undefined' && typeof console.error === 'function') {
    console.error('[compare-g2-phono-blue] 収録対象46字の構成に不整合があります:', INTEGRITY);
  }

  window.__COMPARE_G2_PHONO_BLUE__ = {
    integrity: INTEGRITY,
    entries: ALL_ENTRIES
  };

  var RENDER_SIZE = 320;
  var SYNC_BATCH = 12;
  var ASYNC_BATCH = 10;

  /* v1 漢字データ索引 */
  var v1ByChar = Object.create(null);
  var items = Array.isArray(DATA.items) ? DATA.items : [];
  for (var ii = 0; ii < items.length; ii++) {
    var it = items[ii];
    if (it && typeof it.char === 'string') {
      v1ByChar[it.char] = it;
    }
  }

  /* 画風一覧（rig-core.js の正本 STYLES を使用） */
  var STYLES = Array.isArray(P.STYLES) && P.STYLES.length
    ? P.STYLES.slice()
    : [{ id: 'watercolor', label: '水彩・毛筆' }];

  var STYLE_SET = Object.create(null);
  for (var st = 0; st < STYLES.length; st++) {
    STYLE_SET[STYLES[st].id] = true;
  }

  /* URL クエリ向けの短縮エイリアス対応 */
  var STYLE_ALIASES = {
    pencil: 'colored_pencil',
    botanical: 'botanical_pen',
    mural: 'ancient_mural'
  };

  function normalizeStyleId(raw) {
    if (!raw || typeof raw !== 'string') return null;
    if (STYLE_SET[raw]) return raw;
    if (STYLE_ALIASES[raw] && STYLE_SET[STYLE_ALIASES[raw]]) {
      return STYLE_ALIASES[raw];
    }
    return null;
  }

  /* DOM 要素 */
  var catSegEl = document.getElementById('catSeg');
  var typeSegEl = document.getElementById('typeSeg');
  var overlayToggleWrapEl = document.getElementById('overlayToggleWrap');
  var overlayToggleEl = document.getElementById('overlayToggle');
  var statusCountsEl = document.getElementById('statusCounts');
  var styleBarEl = document.getElementById('styleBar');
  var gridEl = document.getElementById('compareGrid');
  var emptyStateEl = document.getElementById('emptyState');
  var noteModalEl = document.getElementById('cmpNoteModal');
  var noteDialogEl = noteModalEl ? noteModalEl.querySelector('.cmp-note-dialog') : null;
  var noteTitleEl = document.getElementById('cmpNoteTitle');
  var noteBodyEl = document.getElementById('cmpNoteBody');
  var noteCloseBtn = document.getElementById('cmpNoteCloseBtn');

  /* 状態 */
  var state = {
    cat: 'all',
    type: 'all',
    styleId: P.DEFAULT_STYLE_ID || 'watercolor',
    overlay: false,
    renderJobId: 0,
    rafId: 0,
    lastNoteTriggerEl: null
  };

  /* カード参照・描画キャッシュ（styleId:char -> { full, semanticUrls }） */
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

  function matchesFilter(entry) {
    if (state.cat !== 'all' && entry.cat !== state.cat) return false;
    if (state.type !== 'all' && entry.phonoType !== state.type) return false;
    return true;
  }

  function readInitialQuery() {
    try {
      var params = new URLSearchParams(window.location.search);
      var qCat = params.get('cat');
      if (qCat && VALID_CATS[qCat]) {
        state.cat = qCat;
      }
      var qType = params.get('type');
      if (qType && VALID_TYPES[qType]) {
        state.type = qType;
      }
      var qStyle = normalizeStyleId(params.get('style'));
      if (qStyle) {
        state.styleId = qStyle;
      }
      var qOverlay = params.get('overlay');
      var qGhost = params.get('ghost');
      if (qOverlay === '1' || qOverlay === 'true' || qGhost === '1' || qGhost === 'true') {
        state.overlay = true;
      }
    } catch (e) { /* クエリ解析失敗時は既定値を使用 */ }
  }

  function syncUrl() {
    try {
      var params = new URLSearchParams(window.location.search);
      if (state.cat === 'all') params.delete('cat');
      else params.set('cat', state.cat);

      if (state.type === 'all') params.delete('type');
      else params.set('type', state.type);

      if (state.styleId === (P.DEFAULT_STYLE_ID || 'watercolor')) params.delete('style');
      else params.set('style', state.styleId);

      params.delete('ghost');
      if (state.overlay) params.set('overlay', '1');
      else params.delete('overlay');

      var qs = params.toString();
      var nextUrl = window.location.pathname + (qs ? '?' + qs : '') + window.location.hash;
      window.history.replaceState(null, '', nextUrl);
    } catch (e) { /* 無視 */ }
  }

  /* ヘッダの各ボタン件数を実データ配列から動的に同期 */
  function syncFilterButtonLabels() {
    var catCounts = Object.create(null);
    var typeCounts = Object.create(null);
    catCounts.all = ALL_ENTRIES.length;
    typeCounts.all = ALL_ENTRIES.length;

    for (var i = 0; i < ALL_ENTRIES.length; i++) {
      var e = ALL_ENTRIES[i];
      catCounts[e.cat] = (catCounts[e.cat] || 0) + 1;
      typeCounts[e.phonoType] = (typeCounts[e.phonoType] || 0) + 1;
    }

    var catBtns = catSegEl.querySelectorAll('[data-cat]');
    for (var c = 0; c < catBtns.length; c++) {
      var cid = catBtns[c].getAttribute('data-cat');
      var clabel = CATEGORY_LABEL[cid] || cid;
      catBtns[c].textContent = clabel + ' (' + (catCounts[cid] || 0) + ')';
    }

    var typeBtns = typeSegEl.querySelectorAll('[data-type]');
    for (var t = 0; t < typeBtns.length; t++) {
      var tid = typeBtns[t].getAttribute('data-type');
      var tlabel = TYPE_LABEL[tid] || tid;
      typeBtns[t].textContent = tlabel + ' (' + (typeCounts[tid] || 0) + ')';
    }
  }

  /* ==========================================================================
   * Stage 1 古文字 SVG クローン共通ヘルパー（clipPath / mask ID 衝突回避リネーム）
   * ========================================================================== */
  function cloneDefsWithRenamedIds(targetSvg, sourceSvg, defsAttrName, uidSuffix) {
    var idMap = Object.create(null);
    var srcDefs = sourceSvg ? sourceSvg.querySelector('defs[data-v2-defs]') : null;
    var existing = targetSvg.querySelector('defs[' + defsAttrName + ']');
    if (existing) existing.remove();
    if (!srcDefs) return idMap;

    var nodes = srcDefs.querySelectorAll('clipPath[id], mask[id]');
    if (!nodes || nodes.length === 0) return idMap;

    var defsAttrs = {};
    defsAttrs[defsAttrName] = '1';
    var targetDefs = svgNode('defs', defsAttrs, targetSvg);
    for (var i = 0; i < nodes.length; i++) {
      var oldId = nodes[i].getAttribute('id');
      if (!oldId) continue;
      var newId = oldId + '-' + uidSuffix;
      idMap[oldId] = newId;
      var clonedDef = nodes[i].cloneNode(true);
      clonedDef.setAttribute('id', newId);
      targetDefs.appendChild(clonedDef);
    }
    return idMap;
  }

  function rewriteUrlRefs(rootEl, idMap) {
    if (!rootEl) return;
    var attrs = ['clip-path', 'mask'];
    function rewriteOnElement(el) {
      for (var a = 0; a < attrs.length; a++) {
        var name = attrs[a];
        var val = el.getAttribute(name);
        if (!val) continue;
        var m = val.match(/^url\(#([^)]+)\)$/);
        if (m && idMap[m[1]]) {
          el.setAttribute(name, 'url(#' + idMap[m[1]] + ')');
        }
      }
    }
    rewriteOnElement(rootEl);
    var descendants = rootEl.querySelectorAll('[clip-path], [mask]');
    for (var i = 0; i < descendants.length; i++) {
      rewriteOnElement(descendants[i]);
    }
  }

  /* 試作枠（音＝青古文字）の青色音部分レイヤーを Stage 1 の blueCells[1] から複製配置 */
  function buildBluePhoneticLayerIntoSvg(targetSvg, sourceStage1Svg, uidSuffix) {
    if (!targetSvg || !sourceStage1Svg) return null;
    var blueCells = sourceStage1Svg.querySelectorAll('[data-entity="phonetic"] [data-cell="1"]');
    if (!blueCells || blueCells.length === 0) return null;

    var idMap = cloneDefsWithRenamedIds(targetSvg, sourceStage1Svg, 'data-cmp-blue-defs', uidSuffix);
    var blueLayer = svgNode('g', {
      class: 'cmp-blue-ancient-layer',
      'pointer-events': 'none'
    }, targetSvg);

    for (var i = 0; i < blueCells.length; i++) {
      var cloned = blueCells[i].cloneNode(true);
      cloned.removeAttribute('data-cell');
      cloned.removeAttribute('data-stage');
      cloned.removeAttribute('data-kind');
      cloned.removeAttribute('transform');
      cloned.setAttribute('opacity', '1');
      rewriteUrlRefs(cloned, idMap);
      blueLayer.appendChild(cloned);
    }
    return blueLayer;
  }

  /* 古文字半透明オーバーレイ層（現行枠・試作枠に Stage 1 赤青古文字を重ねて位置整合確認） */
  function buildGhostOverlayIntoSvg(targetSvg, sourceStage1Svg, isPhonoColor, uidSuffix) {
    if (!targetSvg || !sourceStage1Svg) return null;
    var stage1Cells = sourceStage1Svg.querySelectorAll('[data-cell="1"]');
    if (!stage1Cells || stage1Cells.length === 0) return null;

    var idMap = cloneDefsWithRenamedIds(targetSvg, sourceStage1Svg, 'data-cmp-ghost-defs', uidSuffix);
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
      rewriteUrlRefs(cloned, idMap);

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
   * 描画結果の取得（現行＝全パート / 試作＝semantic パートのみ抽出）
   * ========================================================================== */
  function renderSemanticFallback(ch, styleId) {
    if (typeof P.buildPhonoPartScenes !== 'function') return [];
    var partScenes = null;
    try {
      partScenes = P.buildPhonoPartScenes(ch);
    } catch (err) {
      return [];
    }
    if (!Array.isArray(partScenes) || partScenes.length === 0) return [];

    var urls = [];
    for (var i = 0; i < partScenes.length; i++) {
      var p = partScenes[i];
      if (!p || p.role !== 'semantic' || !p.scene) continue;
      var tempKey = '__cmp_sem_' + ch + '_' + i + '__';
      P.registerChar(tempKey, (function (scene) {
        return function () { return scene; };
      })(p.scene));
      var out = null;
      try {
        out = P.renderStage0(tempKey, { styleId: styleId, size: RENDER_SIZE });
      } catch (err2) {
        out = null;
      }
      if (out && out.colorDataUrl) {
        urls.push(out.colorDataUrl);
      }
    }
    return urls;
  }

  function renderCharPair(ch, styleId) {
    var key = styleId + ':' + ch;
    if (Object.prototype.hasOwnProperty.call(renderCache, key)) {
      return renderCache[key];
    }

    var full = null;
    try {
      full = P.renderStage0(ch, { styleId: styleId, size: RENDER_SIZE });
    } catch (err) {
      full = null;
    }

    /* rig-core.js の renderStage0 は phonoParts を各パート独立に選択画風エンジンで
     * 200x200 論理ステージ透過 PNG 描画するため、role === 'semantic' を抽出すれば
     * buildPhonoPartScenes(ch) の semantic シーン単体描画と完全一致する。 */
    var semanticUrls = [];
    if (full && full.isPhonoParts && Array.isArray(full.parts)) {
      for (var i = 0; i < full.parts.length; i++) {
        var part = full.parts[i];
        if (part && part.role === 'semantic' && part.colorDataUrl) {
          semanticUrls.push(part.colorDataUrl);
        }
      }
    }
    if (semanticUrls.length === 0) {
      semanticUrls = renderSemanticFallback(ch, styleId);
    }

    var pack = { full: full, semanticUrls: semanticUrls };
    renderCache[key] = pack;
    return pack;
  }

  function applyFullToArtGroup(artGroup, placeholderEl, rendered) {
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

  function applySemanticToArtGroup(artGroup, placeholderEl, semanticUrls, hasBlueLayer) {
    while (artGroup.firstChild) {
      artGroup.removeChild(artGroup.firstChild);
    }
    if (!semanticUrls || semanticUrls.length === 0) {
      if (placeholderEl) placeholderEl.hidden = Boolean(hasBlueLayer);
      return;
    }
    if (placeholderEl) placeholderEl.hidden = true;

    for (var i = 0; i < semanticUrls.length; i++) {
      svgNode('image', {
        x: '0',
        y: '0',
        width: '200',
        height: '200',
        preserveAspectRatio: 'none',
        href: semanticUrls[i]
      }, artGroup);
    }
  }

  /* ==========================================================================
   * 補足データ解決・補足ダイアログ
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
   * 歴史ジャンプ注記・公式解説メモ・形声パーツ説明描画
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
   * 初期 DOM 構築（全46字カード ＆ Stage 1 古文字実描画 ＆ 青古文字レイヤー複製）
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

  function createSlotBox(captionText, withPlaceholder, extraClass) {
    var slot = document.createElement('div');
    slot.className = 'cmp-slot' + (extraClass ? ' ' + extraClass : '');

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
      lbl.textContent = '未登録';
      placeholder.appendChild(lbl);
      stage.appendChild(placeholder);
    }

    slot.appendChild(stage);
    return { slot: slot, svg: svg, placeholder: placeholder };
  }

  function buildAllCards() {
    gridEl.innerHTML = '';
    var frag = document.createDocumentFragment();
    var missingBlue = [];

    for (var i = 0; i < ALL_ENTRIES.length; i++) {
      var item = ALL_ENTRIES[i];
      var ch = item.char;
      var v1Item = v1ByChar[ch] || null;
      var v2Entry = V2.getV2Entry(ch);

      var card = document.createElement('article');
      card.className = 'cmp-card';
      card.setAttribute('data-char', ch);
      card.setAttribute('data-cat', item.cat);
      card.setAttribute('data-type', item.phonoType);
      card.setAttribute('data-mode', item.phonoMode);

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

      var catTag = document.createElement('span');
      catTag.className = 'cmp-tag';
      catTag.textContent = CATEGORY_LABEL[item.cat] || item.cat;
      metaWrap.appendChild(catTag);

      var typeTag = document.createElement('span');
      typeTag.className = 'cmp-tag ' + (item.phonoType === 'origin' ? 'cmp-tag--type-origin' : 'cmp-tag--type-pure');
      typeTag.textContent = TYPE_LABEL[item.phonoType] || item.phonoType;
      metaWrap.appendChild(typeTag);

      /* Stage 1 の書体ラベル・形声色分け判定 */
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

      /* 三者横並び枠（直前古文字｜現行｜試作） */
      var trio = document.createElement('div');
      trio.className = 'cmp-trio';

      var stage1Caption = stage1Label ? ('直前古文字・' + stage1Label) : '直前古文字';
      var boxStage1 = createSlotBox(stage1Caption, false, 'cmp-slot--ancient');
      var boxCurrent = createSlotBox('現行（音もイラスト）', true, 'cmp-slot--current');
      var boxProto = createSlotBox('試作（音＝青古文字）', true, 'cmp-slot--proto');

      /* 枠①: 本番 v2 エンジンで Stage 1 古文字を実描画（赤＝意符 / 青＝音符） */
      if (v2Entry && v1Item) {
        var renderer = V2.createStageRenderer(boxStage1.svg, v2Entry, v1Item);
        if (renderer && renderer.plan && Array.isArray(renderer.plan.stops) && renderer.plan.stops.length >= 2) {
          renderer.draw(renderer.plan.stops[1]);
        }
      }

      /* 枠②: 現行（音もイラスト）＋ 古文字重ねオーバーレイ層 */
      var currentArtGroup = svgNode('g', { class: 'cmp-art-layer' }, boxCurrent.svg);
      var currentGhost = buildGhostOverlayIntoSvg(boxCurrent.svg, boxStage1.svg, isPhonoColor, 'ov-cur-' + i);

      /* 枠③: 試作（背面＝意味イラスト層、前面＝Stage 1 青古文字層、最前面＝古文字重ねオーバーレイ層） */
      var protoArtGroup = svgNode('g', { class: 'cmp-art-layer' }, boxProto.svg);
      var protoBlueLayer = buildBluePhoneticLayerIntoSvg(boxProto.svg, boxStage1.svg, 'pb-' + i);
      if (!protoBlueLayer) {
        missingBlue.push(ch);
      }
      var protoGhost = buildGhostOverlayIntoSvg(boxProto.svg, boxStage1.svg, isPhonoColor, 'ov-pro-' + i);

      trio.appendChild(boxStage1.slot);
      trio.appendChild(boxCurrent.slot);
      trio.appendChild(boxProto.slot);
      card.appendChild(trio);

      /* 下部: 歴史ジャンプ注記（該当時）＋ 公式解説・形声パーツ説明 */
      var jumpNoteEl = buildHistoryJumpNote(ch);
      if (jumpNoteEl) {
        card.appendChild(jumpNoteEl);
      }
      card.appendChild(buildMemoBlock(v1Item, ch));

      frag.appendChild(card);
      cardByChar[ch] = {
        char: ch,
        entry: item,
        el: card,
        isPhonoColor: isPhonoColor,
        currentArtGroup: currentArtGroup,
        currentPlaceholder: boxCurrent.placeholder,
        currentGhost: currentGhost,
        protoArtGroup: protoArtGroup,
        protoPlaceholder: boxProto.placeholder,
        protoBlueLayer: protoBlueLayer,
        protoGhost: protoGhost,
        renderedStyle: ''
      };
    }

    if (missingBlue.length > 0 && typeof console !== 'undefined' && typeof console.error === 'function') {
      console.error('[compare-g2-phono-blue] Stage 1 青古文字を抽出できない漢字があります:', missingBlue);
    }
    window.__COMPARE_G2_PHONO_BLUE__.missingBlue = missingBlue;

    gridEl.appendChild(frag);
  }

  /* ==========================================================================
   * 表示同期・古文字オーバーレイ・チャンク描画
   * ========================================================================== */
  function updateCounts() {
    var visibleTotal = 0;
    var pureVis = 0;
    var originVis = 0;
    for (var i = 0; i < ALL_ENTRIES.length; i++) {
      var e = ALL_ENTRIES[i];
      if (!matchesFilter(e)) continue;
      visibleTotal += 1;
      if (e.phonoType === 'origin') originVis += 1;
      else pureVis += 1;
    }
    statusCountsEl.innerHTML =
      '<span class="cmp-count-chip">表示 ' + visibleTotal + '/' + ALL_ENTRIES.length + '</span>' +
      '<span class="cmp-count-chip cmp-count-chip--proto">純粋 ' + pureVis + '</span>' +
      '<span class="cmp-count-chip">原字系 ' + originVis + '</span>';

    if (emptyStateEl) {
      emptyStateEl.hidden = visibleTotal > 0;
    }
  }

  function applyOverlayVisibility() {
    for (var i = 0; i < ALL_ENTRIES.length; i++) {
      var ref = cardByChar[ALL_ENTRIES[i].char];
      if (!ref) continue;
      var op = state.overlay ? (ref.isPhonoColor ? '0.42' : '0.34') : '0';
      if (ref.currentGhost) ref.currentGhost.setAttribute('opacity', op);
      if (ref.protoGhost) ref.protoGhost.setAttribute('opacity', op);
    }
  }

  function applyFilterVisibility() {
    for (var i = 0; i < ALL_ENTRIES.length; i++) {
      var e = ALL_ENTRIES[i];
      var ref = cardByChar[e.char];
      if (!ref) continue;
      ref.el.hidden = !matchesFilter(e);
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

    var typeBtns = typeSegEl.querySelectorAll('[data-type]');
    for (var t = 0; t < typeBtns.length; t++) {
      var tActive = typeBtns[t].getAttribute('data-type') === state.type;
      typeBtns[t].classList.toggle('is-active', tActive);
      typeBtns[t].setAttribute('aria-pressed', tActive ? 'true' : 'false');
    }

    var styleBtns = styleBarEl.querySelectorAll('[data-style]');
    for (var s = 0; s < styleBtns.length; s++) {
      var sActive = styleBtns[s].getAttribute('data-style') === state.styleId;
      styleBtns[s].classList.toggle('is-active', sActive);
      styleBtns[s].setAttribute('aria-pressed', sActive ? 'true' : 'false');
    }

    if (overlayToggleEl) {
      overlayToggleEl.checked = state.overlay;
    }
    if (overlayToggleWrapEl) {
      overlayToggleWrapEl.classList.toggle('is-active', state.overlay);
    }
  }

  function renderCard(ch, styleId) {
    var ref = cardByChar[ch];
    if (!ref || ref.renderedStyle === styleId) return;
    var pack = renderCharPair(ch, styleId);
    applyFullToArtGroup(ref.currentArtGroup, ref.currentPlaceholder, pack.full);
    applySemanticToArtGroup(ref.protoArtGroup, ref.protoPlaceholder, pack.semanticUrls, Boolean(ref.protoBlueLayer));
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
      if (!matchesFilter(e)) continue;
      var ref = cardByChar[e.char];
      if (ref && ref.renderedStyle !== styleId) {
        queue.push(e.char);
      }
    }

    if (queue.length === 0) return;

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
    applyFilterVisibility();
    syncUrl();
    scheduleRenderVisibleCards();
  });

  typeSegEl.addEventListener('click', function (ev) {
    var btn = ev.target && ev.target.closest ? ev.target.closest('[data-type]') : null;
    if (!btn) return;
    var next = btn.getAttribute('data-type');
    if (!next || next === state.type) return;
    state.type = next;
    syncControls();
    applyFilterVisibility();
    syncUrl();
    scheduleRenderVisibleCards();
  });

  if (overlayToggleEl) {
    overlayToggleEl.addEventListener('change', function () {
      state.overlay = Boolean(overlayToggleEl.checked);
      syncControls();
      applyOverlayVisibility();
      syncUrl();
    });
  }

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
  syncFilterButtonLabels();
  buildStyleBar();
  buildAllCards();
  syncControls();
  applyFilterVisibility();
  applyOverlayVisibility();
  scheduleRenderVisibleCards();
})();
