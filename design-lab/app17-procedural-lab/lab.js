/* ============================================================================
 * app17 画風ギャラリーラボ — 全8画風同期＆墨メタボール統合制御
 * ----------------------------------------------------------------------------
 * - 古文字骨格と公式解説文のみを原典に再設計された共通造形 DSL (App17RigDSL) を
 *   全 8 画風（標準水彩＋新規6画風＋2.5Dクレイ）で描画し、APP17V2Engine へ接続
 * - 単一 SceneDoc 字（木・火・休・鳥）と 2 部品形声字（曜：日＝赤／翟＝青）を
 *   等方比率 200x200 空間で歪みゼロのまま墨メタボール変身へ統合
 * - 全画風同時再生・スクラブ・墨骨格切替・古文字透かし・2枚拡大比較を提供
 * ============================================================================ */
(function () {
  'use strict';

  var NS = 'http://www.w3.org/2000/svg';
  var DATA = window.KANJI_ORIGIN_DATA;
  var V2 = window.APP17V2Engine;
  var DSL = window.App17RigDSL;
  var STYLE_ENGINES = window.App17StyleEngines || {};

  if (!DATA || !V2 || !DSL) return;

  var CHARS = ['木', '火', '休', '鳥', '曜'];
  var RENDER_SIZE = 512;
  var IDENTITY_MTX = '1 0 0 0 0  0 1 0 0 0  0 0 1 0 0  0 0 0 1 0';
  var PHONO_SEMANTIC_RGB = [184 / 255, 58 / 255, 43 / 255];
  var PHONO_PHONETIC_RGB = [40 / 255, 89 / 255, 135 / 255];

  /* 全 8 画風定義（指定順序・ラベル厳守） */
  var STYLE_DEFS = [
    {
      id: 'watercolor',
      label: '標準：水彩・毛筆',
      shortLabel: '標準水彩',
      kind: 'c2d',
      engine: window.App17WatercolorEngine || null
    },
    {
      id: 'sumie',
      label: '① 淡彩・墨絵巻',
      shortLabel: '① 墨絵巻',
      kind: 'c2d',
      engine: STYLE_ENGINES.sumie || window.App17StyleSumieEngine || null
    },
    {
      id: 'woodblock',
      label: '② 木版画・彫り摺り',
      shortLabel: '② 木版画',
      kind: 'c2d',
      engine: STYLE_ENGINES.woodblock || window.App17StyleWoodblockEngine || null
    },
    {
      id: 'colored_pencil',
      label: '③ 色鉛筆・クレパス',
      shortLabel: '③ 色鉛筆',
      kind: 'c2d',
      engine: STYLE_ENGINES.colored_pencil || window.App17StylePencilEngine || null
    },
    {
      id: 'botanical_pen',
      label: '④ 博物誌・細密ペン',
      shortLabel: '④ 博物誌ペン',
      kind: 'c2d',
      engine: STYLE_ENGINES.botanical_pen || window.App17StyleBotanicalEngine || null
    },
    {
      id: 'chigirie',
      label: '⑤ 和紙ちぎり絵',
      shortLabel: '⑤ ちぎり絵',
      kind: 'c2d',
      engine: STYLE_ENGINES.chigirie || window.App17StyleChigirieEngine || null
    },
    {
      id: 'ancient_mural',
      label: '⑥ 古代壁画・岩絵具',
      shortLabel: '⑥ 古代壁画',
      kind: 'c2d',
      engine: STYLE_ENGINES.ancient_mural || window.App17StyleMuralEngine || null
    },
    {
      id: 'clay',
      label: '参考：2.5D クレイ (WebGL2)',
      shortLabel: '2.5Dクレイ',
      kind: 'webgl',
      engine: window.App17ClayWebGLEngine || window.App17ClayEngine || null
    }
  ];

  var STYLE_BY_ID = Object.create(null);
  STYLE_DEFS.forEach(function (def) {
    STYLE_BY_ID[def.id] = def;
  });

  /* ---------- DOM 参照 ---------- */
  var kanjiSegEl = document.getElementById('kanjiSeg');
  var themeSegEl = document.getElementById('themeSeg');
  var memoStageTagEl = document.getElementById('memoStageTag');
  var memoTextEl = document.getElementById('memoText');

  var playBtn = document.getElementById('playBtn');
  var playBtnIcon = document.getElementById('playBtnIcon');
  var playBtnText = document.getElementById('playBtnText');
  var rangeWrapEl = document.getElementById('rangeWrap');
  var sliderEl = document.getElementById('timelineSlider');
  var ticksEl = document.getElementById('stageTicks');

  var layerSegEl = document.getElementById('layerSeg');
  var ghostToggleBtn = document.getElementById('ghostToggleBtn');
  var viewSegEl = document.getElementById('viewSeg');
  var compareBarEl = document.getElementById('compareBar');
  var compareLeftPillsEl = document.getElementById('compareLeftPills');
  var compareRightPillsEl = document.getElementById('compareRightPills');
  var galleryGridEl = document.getElementById('galleryGrid');

  var statC2dAvgEl = document.getElementById('statC2dAvg');
  var statClayAvgEl = document.getElementById('statClayAvg');
  var statCharLabelEl = document.getElementById('statCharLabel');
  var statDslLinesEl = document.getElementById('statDslLines');
  var statDslBytesEl = document.getElementById('statDslBytes');
  var benchEngineListEl = document.getElementById('benchEngineList');
  var rebenchBtn = document.getElementById('rebenchBtn');

  var codeCharLabelEl = document.getElementById('codeCharLabel');
  var codeSummaryMetaEl = document.getElementById('codeSummaryMeta');
  var codeDslBodyEl = document.getElementById('codeDslBody');

  /* ---------- v1 データ索引 ---------- */
  var v1ByChar = Object.create(null);
  (DATA.items || []).forEach(function (it) {
    if (it && it.char) v1ByChar[it.char] = it;
  });

  /* ---------- カード DOM 参照マップ ---------- */
  var cardsById = Object.create(null);

  /* ---------- 状態 ---------- */
  var state = {
    kanji: '木',
    theme: 'pop',
    layerMode: 'color',      // 'color' | 'ink'
    ghostOverlay: false,     // Stage 1 古文字透かし ON/OFF
    viewMode: 'grid',        // 'grid' | 'compare'
    comparePair: ['watercolor', 'sumie'],
    p: 0,
    playing: false,
    elapsedMs: 0,
    lastDir: 1,
    rafId: 0,
    lastFrameTime: 0,
    stageCount: 3,
    plan: null,
    tickBtns: [],
    renderers: Object.create(null),
    phonoFilters: Object.create(null),
    ghostLayers: Object.create(null),
    bench: {
      initMs: Object.create(null),
      available: Object.create(null),
      avgRenderMs: Object.create(null),
      avgTotalMs: Object.create(null),
      c2dAvgRenderMs: NaN,
      clayAvgRenderMs: NaN,
      perChar: Object.create(null)
    }
  };

  /* ---------- ユーティリティ ---------- */
  function clamp01(v) {
    if (!Number.isFinite(v)) return 0;
    return v < 0 ? 0 : v > 1 ? 1 : v;
  }

  function smooth01(t) {
    var x = clamp01(t);
    return x * x * (3 - 2 * x);
  }

  function round3(v) {
    return Math.round(v * 1000) / 1000;
  }

  function fmtBytes(n) {
    return Number(n || 0).toLocaleString('ja-JP') + ' B';
  }

  function fmtMs(ms) {
    if (!Number.isFinite(ms)) return 'N/A';
    return ms.toFixed(1) + ' ms';
  }

  function svgElNode(tag, attrs, parent) {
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

  function colorTintMatrix(mix, rgb) {
    var c = clamp01(mix);
    var k = round3(1 - c);
    return [
      k, 0, 0, round3(c * rgb[0]), 0,
      0, k, 0, round3(c * rgb[1]), 0,
      0, 0, k, round3(c * rgb[2]), 0,
      0, 0, 0, 1, 0
    ].join(' ');
  }

  /* ==========================================================================
   * 8画風ギャラリーカード＆2枚拡大比較ピル DOM 構築
   * ========================================================================== */
  function buildGalleryDom() {
    galleryGridEl.innerHTML = '';
    compareLeftPillsEl.innerHTML = '';
    compareRightPillsEl.innerHTML = '';

    STYLE_DEFS.forEach(function (def) {
      /* ギャラリーカード */
      var card = document.createElement('article');
      card.className = 'lab-card';
      card.setAttribute('data-style-id', def.id);

      var head = document.createElement('header');
      head.className = 'lab-card__head';

      var title = document.createElement('h2');
      title.className = 'lab-card__title';
      title.textContent = def.label;
      head.appendChild(title);

      var actions = document.createElement('div');
      actions.className = 'lab-card__actions';

      var badge = document.createElement('span');
      badge.className = 'lab-metric-badge';
      badge.textContent = '-- ms';
      actions.appendChild(badge);

      var zoomBtn = document.createElement('button');
      zoomBtn.type = 'button';
      zoomBtn.className = 'lab-zoom-btn';
      zoomBtn.setAttribute('data-zoom-style', def.id);
      zoomBtn.setAttribute('aria-label', def.label + 'を2枚拡大比較で表示');
      zoomBtn.title = '2枚拡大比較で表示';
      zoomBtn.textContent = '拡大';
      actions.appendChild(zoomBtn);

      head.appendChild(actions);
      card.appendChild(head);

      var stage = document.createElement('div');
      stage.className = 'lab-stage';
      stage.setAttribute('data-stage-box', def.id);

      var svg = svgElNode('svg', {
        class: 'lab-svg',
        viewBox: '0 0 200 200',
        role: 'img',
        'aria-label': def.label
      }, stage);

      var pill = document.createElement('span');
      pill.className = 'lab-stage-pill';
      pill.textContent = '原形';
      stage.appendChild(pill);

      var fallback = null;
      if (def.kind === 'webgl') {
        fallback = document.createElement('div');
        fallback.className = 'lab-stage-fallback';
        fallback.textContent = 'WebGL2 非対応';
        fallback.hidden = true;
        stage.appendChild(fallback);
      }

      card.appendChild(stage);
      galleryGridEl.appendChild(card);

      cardsById[def.id] = {
        def: def,
        card: card,
        badge: badge,
        svg: svg,
        pill: pill,
        fallback: fallback
      };

      /* 2枚拡大比較用ピル（左・右） */
      var leftBtn = document.createElement('button');
      leftBtn.type = 'button';
      leftBtn.className = 'lab-pair-pill';
      leftBtn.setAttribute('data-slot', 'left');
      leftBtn.setAttribute('data-style', def.id);
      leftBtn.textContent = def.shortLabel;
      compareLeftPillsEl.appendChild(leftBtn);

      var rightBtn = document.createElement('button');
      rightBtn.type = 'button';
      rightBtn.className = 'lab-pair-pill';
      rightBtn.setAttribute('data-slot', 'right');
      rightBtn.setAttribute('data-style', def.id);
      rightBtn.textContent = def.shortLabel;
      compareRightPillsEl.appendChild(rightBtn);
    });
  }

  /* ==========================================================================
   * Stage 0 用 2 層 <image> + 不可視 BBox アンカー SVG マークアップ生成
   * ========================================================================== */
  function buildProceduralStageMarkup(rendered, styleId, roleTag) {
    var bb = rendered && rendered.inkBBox
      ? rendered.inkBBox
      : { x: 18, y: 16, w: 164, h: 168 };
    var x1 = Math.round(bb.x * 100) / 100;
    var y1 = Math.round(bb.y * 100) / 100;
    var x2 = Math.round((bb.x + bb.w) * 100) / 100;
    var y2 = Math.round((bb.y + bb.h) * 100) / 100;
    var roleAttr = roleTag ? ' data-phono-role="' + roleTag + '"' : '';

    /* fill="none" stroke="none" のアンカー path は omEmitMarkupPoints に正確な inkBBox を渡しつつ、
       prepareLineArt ではスキップされるため四角枠は一切描画されない */
    return [
      '<g class="proc-origin" data-proc-engine="' + styleId + '"' + roleAttr + '>',
      '  <path class="proc-bbox-anchor" d="M ' + x1 + ' ' + y1 + ' L ' + x2 + ' ' + y1 + ' L ' + x2 + ' ' + y2 + ' L ' + x1 + ' ' + y2 + ' Z" fill="none" stroke="none"/>',
      '  <image class="proc-ink-layer" href="' + rendered.inkDataUrl + '" x="0" y="0" width="200" height="200" preserveAspectRatio="none" opacity="0"/>',
      '  <image class="proc-color-layer" href="' + rendered.colorDataUrl + '" x="0" y="0" width="200" height="200" preserveAspectRatio="none" opacity="1"/>',
      '</g>'
    ].join('\n');
  }

  /* ==========================================================================
   * 全 8 画風 × 5 字の初期化・描画・実測ベンチマーク
   * ========================================================================== */
  function renderEntryForStyle(def, ch, sceneDoc, phonoParts) {
    var eng = def.engine;
    if (!eng || !state.bench.available[def.id]) return null;

    /* 曜（2部品形声）は 日・翟 それぞれ 200x200 等倍でレンダリング */
    if (phonoParts && phonoParts.length === 2) {
      var renderedParts = [];
      var renderSum = 0;
      var totalSum = 0;
      for (var i = 0; i < phonoParts.length; i++) {
        var part = phonoParts[i];
        var r = eng.renderScene(part.scene, { size: RENDER_SIZE, exportDataUrl: true });
        renderSum += Number(r.renderMs) || 0;
        totalSum += Number(r.totalMs) || 0;
        renderedParts.push({
          radical: part.radical,
          role: part.role,
          box: part.box,
          rendered: r
        });
      }
      return {
        isPhonoParts: true,
        parts: renderedParts,
        renderMs: renderSum,
        totalMs: totalSum
      };
    }

    /* 単一 SceneDoc 字（木・火・休・鳥） */
    var single = eng.renderScene(sceneDoc, { size: RENDER_SIZE, exportDataUrl: true });
    return {
      isPhonoParts: false,
      rendered: single,
      renderMs: Number(single.renderMs) || 0,
      totalMs: Number(single.totalMs) || 0
    };
  }

  function runBenchmark(forceInit) {
    /* 1) 全 8 エンジンの初期化と計測 */
    STYLE_DEFS.forEach(function (def) {
      var eng = def.engine;
      if (!eng || typeof eng.init !== 'function' || typeof eng.renderScene !== 'function') {
        state.bench.available[def.id] = false;
        state.bench.initMs[def.id] = NaN;
        return;
      }
      try {
        var initOpts = def.kind === 'webgl'
          ? { force: Boolean(forceInit), size: RENDER_SIZE }
          : { force: Boolean(forceInit) };
        var res = eng.init(initOpts);
        var ok = res ? (res.ok !== false) : true;
        state.bench.available[def.id] = ok;
        state.bench.initMs[def.id] = res && Number.isFinite(res.initMs) ? res.initMs : 0;
      } catch (err) {
        state.bench.available[def.id] = false;
        state.bench.initMs[def.id] = NaN;
      }

      var cardRef = cardsById[def.id];
      if (cardRef && cardRef.fallback) {
        cardRef.fallback.hidden = Boolean(state.bench.available[def.id]);
      }
    });

    /* 2) 5 字の SceneDoc 構築と全 8 画風レンダリング */
    var renderSums = Object.create(null);
    var totalSums = Object.create(null);
    var counts = Object.create(null);
    STYLE_DEFS.forEach(function (def) {
      renderSums[def.id] = 0;
      totalSums[def.id] = 0;
      counts[def.id] = 0;
    });

    for (var ci = 0; ci < CHARS.length; ci++) {
      var ch = CHARS[ci];
      var meta = DSL.getMotifMeta(ch);
      var phonoParts = typeof DSL.buildPhonoPartScenes === 'function'
        ? DSL.buildPhonoPartScenes(ch)
        : null;
      var sceneDoc = phonoParts ? null : DSL.buildScene(ch);

      var stylesOut = Object.create(null);
      for (var si = 0; si < STYLE_DEFS.length; si++) {
        var def = STYLE_DEFS[si];
        if (!state.bench.available[def.id]) {
          stylesOut[def.id] = null;
          continue;
        }
        try {
          var out = renderEntryForStyle(def, ch, sceneDoc, phonoParts);
          stylesOut[def.id] = out;
          if (out) {
            renderSums[def.id] += out.renderMs;
            totalSums[def.id] += out.totalMs;
            counts[def.id] += 1;
          }
        } catch (err) {
          stylesOut[def.id] = null;
          if (def.kind === 'webgl') {
            state.bench.available[def.id] = false;
            var cRef = cardsById[def.id];
            if (cRef && cRef.fallback) cRef.fallback.hidden = false;
          }
        }
      }

      state.bench.perChar[ch] = {
        char: ch,
        meta: meta,
        styles: stylesOut
      };
    }

    /* 3) 画風別平均・Canvas 2D 7画風平均を算出 */
    var c2dSum = 0;
    var c2dCount = 0;
    STYLE_DEFS.forEach(function (def) {
      var cnt = counts[def.id];
      var avgR = cnt > 0 ? renderSums[def.id] / cnt : NaN;
      var avgT = cnt > 0 ? totalSums[def.id] / cnt : NaN;
      state.bench.avgRenderMs[def.id] = avgR;
      state.bench.avgTotalMs[def.id] = avgT;
      if (def.kind === 'c2d' && Number.isFinite(avgR)) {
        c2dSum += avgR;
        c2dCount += 1;
      }
    });

    state.bench.c2dAvgRenderMs = c2dCount > 0 ? c2dSum / c2dCount : NaN;
    state.bench.clayAvgRenderMs = state.bench.avgRenderMs.clay;

    renderBenchStats();
  }

  /* ==========================================================================
   * APP17V2Engine 接続・古文字透かし生成・曜の赤青ティントフィルター生成
   * ========================================================================== */
  function attachAncientGhostOverlay(svgEl, isPhonoColor) {
    if (!svgEl) return null;
    var oldGhost = svgEl.querySelector('.lab-ancient-ghost');
    if (oldGhost) oldGhost.remove();

    var stage1Cells = svgEl.querySelectorAll('[data-cell="1"]');
    if (!stage1Cells || stage1Cells.length === 0) return null;

    var ghostGroup = svgElNode('g', {
      class: 'lab-ancient-ghost',
      'data-ghost-layer': '1',
      'pointer-events': 'none',
      opacity: '0'
    }, svgEl);

    for (var i = 0; i < stage1Cells.length; i++) {
      var cloned = stage1Cells[i].cloneNode(true);
      cloned.removeAttribute('data-cell');
      cloned.removeAttribute('data-stage');
      cloned.removeAttribute('data-kind');
      cloned.removeAttribute('transform');
      cloned.setAttribute('opacity', '1');

      /* 単体古文字は朱墨色 #b83a2b で明確に識別、曜は元来の赤（日）・青（翟）を維持 */
      if (!isPhonoColor) {
        var nestedSvgs = cloned.querySelectorAll('svg');
        for (var j = 0; j < nestedSvgs.length; j++) {
          if (nestedSvgs[j].style) nestedSvgs[j].style.color = '#b83a2b';
          else nestedSvgs[j].setAttribute('color', '#b83a2b');
        }
      }
      ghostGroup.appendChild(cloned);
    }

    return ghostGroup;
  }

  function attachPhonoTintFilters(svgEl, styleId) {
    if (!svgEl) return null;
    var defs = svgEl.querySelector('defs[data-v2-defs]');
    if (!defs) return null;

    function makeTint(suffix) {
      var fid = 'lab-phono-tint-' + styleId + '-' + suffix;
      var old = defs.querySelector('#' + fid);
      if (old) old.remove();
      var flt = svgElNode('filter', {
        id: fid,
        filterUnits: 'userSpaceOnUse',
        x: '-34', y: '-34', width: '268', height: '268',
        'color-interpolation-filters': 'sRGB'
      }, defs);
      var cm = svgElNode('feColorMatrix', {
        in: 'SourceGraphic',
        type: 'matrix',
        values: IDENTITY_MTX,
        result: 'tinted'
      }, flt);
      return { id: fid, matrix: cm };
    }

    return {
      semantic: makeTint('sem'),
      phonetic: makeTint('pho')
    };
  }

  function createStyleStageRenderer(styleId, svgEl, origEntry, v1Item, styleOut) {
    state.phonoFilters[styleId] = null;
    state.ghostLayers[styleId] = null;

    if (!svgEl || !origEntry || !styleOut) {
      V2.clearStageLayers(svgEl);
      return null;
    }

    var renderer = null;
    var customEntry = Object.assign({}, origEntry);

    if (styleOut.isPhonoParts) {
      /* 曜: buildPhonoPartScenes('曜') の 200x200 等倍 2 部品（日・翟）で赤青 2 色メタボール接続 */
      delete customEntry.illustrationSvg;
      customEntry.illustrationParts = styleOut.parts.map(function (p) {
        return {
          part: p.radical,
          radical: p.radical,
          box: { x: 0, y: 0, w: 200, h: 200 },
          preserveAspectRatio: 'none'
        };
      });

      var radLib = window.APP17_V2_RADICALS = window.APP17_V2_RADICALS || {};
      var saved = [];
      for (var i = 0; i < styleOut.parts.length; i++) {
        var part = styleOut.parts[i];
        var key = part.radical;
        saved.push({
          key: key,
          had: Object.prototype.hasOwnProperty.call(radLib, key),
          prev: radLib[key]
        });
        radLib[key] = buildProceduralStageMarkup(part.rendered, styleId, part.role);
      }

      try {
        renderer = V2.createStageRenderer(svgEl, customEntry, v1Item);
      } finally {
        for (var j = 0; j < saved.length; j++) {
          if (saved[j].had) radLib[saved[j].key] = saved[j].prev;
          else delete radLib[saved[j].key];
        }
      }

      state.phonoFilters[styleId] = attachPhonoTintFilters(svgEl, styleId);
    } else {
      /* 木・火・休・鳥: 単一 SceneDoc を illustrationSvg として直接渡し、旧 illustrationParts を完全除外 */
      delete customEntry.illustrationParts;
      customEntry.illustrationSvg = buildProceduralStageMarkup(styleOut.rendered, styleId, null);
      renderer = V2.createStageRenderer(svgEl, customEntry, v1Item);
    }

    var isPhonoColor = Boolean(renderer && renderer.plan && renderer.plan.isPhonoColor);
    state.ghostLayers[styleId] = attachAncientGhostOverlay(svgEl, isPhonoColor);

    return renderer;
  }

  /* ==========================================================================
   * 同期描画・2層クロスフェード・曜の赤青墨化・古文字透かし制御
   * ========================================================================== */
  function computeStage0LocalU(p, stops) {
    if (!stops || stops.length < 2) return 0;
    if (p <= stops[0]) return 0;
    if (p >= stops[1]) return 1;
    return clamp01((p - stops[0]) / Math.max(1e-6, stops[1] - stops[0]));
  }

  /* プロシージャル 2 層 <image> のクロスフェード同期（曜の複数部品にも対応） */
  function syncProceduralLayers(svgEl, u, layerMode) {
    if (!svgEl) return;
    var colorImgs = svgEl.querySelectorAll('.proc-color-layer');
    var inkImgs = svgEl.querySelectorAll('.proc-ink-layer');
    if (!colorImgs.length || !inkImgs.length) return;

    var colorOp = '1';
    var inkOp = '0';
    if (layerMode === 'ink') {
      colorOp = '0';
      inkOp = '1';
    } else if (u <= 0.015) {
      colorOp = '1';
      inkOp = '0';
    } else if (u >= 0.35) {
      colorOp = '0';
      inkOp = '1';
    } else {
      var fade = smooth01((u - 0.02) / 0.33);
      colorOp = String(round3(1 - fade));
      inkOp = String(round3(fade));
    }

    for (var i = 0; i < colorImgs.length; i++) colorImgs[i].setAttribute('opacity', colorOp);
    for (var j = 0; j < inkImgs.length; j++) inkImgs[j].setAttribute('opacity', inkOp);
  }

  /* 曜（形声 2 部品）の Stage 0 -> Stage 1 変身中に 日 を赤墨・翟 を青墨へ独立ティント */
  function syncPhonoPartTint(styleId, svgEl, stage0U, isInStage0Seg) {
    var filters = state.phonoFilters[styleId];
    if (!filters || !svgEl) return;

    var inkGroup = svgEl.querySelector('[data-entity="ink"]');
    var semPart = svgEl.querySelector('[data-cell="0"] [data-part="日"]');
    var phoPart = svgEl.querySelector('[data-cell="0"] [data-part="翟"]');
    if (!semPart || !phoPart) return;

    var active = isInStage0Seg && stage0U > 0.015 && stage0U < 0.985;
    if (!active) {
      semPart.removeAttribute('filter');
      phoPart.removeAttribute('filter');
      return;
    }

    /* 親 inkGroup の黒墨ティントを解除し、日＝赤墨・翟＝青墨で Stage 1 へ融合させる */
    if (inkGroup) inkGroup.removeAttribute('filter');
    var tune = typeof V2.getInkTuneConfig === 'function' ? V2.getInkTuneConfig() : { inkMixEnd: 0.34 };
    var mix = clamp01(stage0U / Math.max(0.04, tune.inkMixEnd || 0.34));
    filters.semantic.matrix.setAttribute('values', colorTintMatrix(mix, PHONO_SEMANTIC_RGB));
    filters.phonetic.matrix.setAttribute('values', colorTintMatrix(mix, PHONO_PHONETIC_RGB));
    semPart.setAttribute('filter', 'url(#' + filters.semantic.id + ')');
    phoPart.setAttribute('filter', 'url(#' + filters.phonetic.id + ')');
  }

  function syncGhostLayer(styleId, stage0U, isInStage0Seg) {
    var ghost = state.ghostLayers[styleId];
    if (!ghost) return;

    if (!state.ghostOverlay || !isInStage0Seg) {
      ghost.setAttribute('opacity', '0');
      return;
    }

    /* 原形静止時はくっきり透かし表示、変身開始とともに自然フェードアウト */
    var baseOp = state.kanji === '曜' ? 0.36 : 0.30;
    if (stage0U <= 0.015) {
      ghost.setAttribute('opacity', String(baseOp));
    } else if (stage0U >= 0.22) {
      ghost.setAttribute('opacity', '0');
    } else {
      var k = 1 - smooth01((stage0U - 0.015) / 0.205);
      ghost.setAttribute('opacity', String(round3(baseOp * k)));
    }
  }

  function nearestStageIndex(p, stops) {
    var bestIdx = 0;
    var bestDiff = Infinity;
    for (var i = 0; i < stops.length; i++) {
      var diff = Math.abs(p - stops[i]);
      if (diff <= bestDiff) {
        bestDiff = diff;
        bestIdx = i;
      }
    }
    return bestIdx;
  }

  function drawAll(pRaw) {
    var p = clamp01(pRaw);
    state.p = p;

    var stops = state.plan ? state.plan.stops : [0, 0.5, 1];
    var stage0U = computeStage0LocalU(p, stops);
    var isInStage0Seg = stops.length >= 2 && p < stops[1] - 1e-6;

    for (var i = 0; i < STYLE_DEFS.length; i++) {
      var def = STYLE_DEFS[i];
      var renderer = state.renderers[def.id];
      var cardRef = cardsById[def.id];
      if (!cardRef) continue;
      if (renderer) {
        renderer.draw(p);
        syncProceduralLayers(cardRef.svg, stage0U, state.layerMode);
        syncPhonoPartTint(def.id, cardRef.svg, stage0U, isInStage0Seg);
        syncGhostLayer(def.id, stage0U, isInStage0Seg);
      }
    }

    /* スライダーと現在ステージ名チップを同期 */
    var pct = Math.round(p * 1000) / 10;
    sliderEl.value = String(p);
    sliderEl.style.setProperty('--k17-progress', pct + '%');

    var idx = nearestStageIndex(p, stops);
    for (var t = 0; t < state.tickBtns.length; t++) {
      state.tickBtns[t].classList.toggle('is-active', t === idx);
    }

    var currentLabel = state.tickBtns[idx] ? state.tickBtns[idx].getAttribute('data-label') : '原形';
    for (var s = 0; s < STYLE_DEFS.length; s++) {
      var ref = cardsById[STYLE_DEFS[s].id];
      if (ref && ref.pill) ref.pill.textContent = currentLabel;
    }
  }

  /* ==========================================================================
   * 段階ジャンプ・ベンチマーク表示・公式解説・DSL ソース更新
   * ========================================================================== */
  function buildStageTicks(plan) {
    var items = plan.items;
    var n = items.length;

    var oldDots = rangeWrapEl.querySelectorAll('.lab-tick-dot');
    for (var d = oldDots.length - 1; d >= 0; d--) oldDots[d].remove();
    for (var i = 0; i < n; i++) {
      var dot = document.createElement('span');
      dot.className = 'lab-tick-dot';
      dot.style.left = (Math.round(plan.stops[i] * 100000) / 1000) + '%';
      dot.setAttribute('aria-hidden', 'true');
      rangeWrapEl.appendChild(dot);
    }

    ticksEl.innerHTML = '';
    state.tickBtns = [];
    for (var k = 0; k < n; k++) {
      (function (idx) {
        var item = items[idx];
        var label = item.kind === 'kanji' ? '漢字' : item.label;
        var btn = document.createElement('button');
        btn.type = 'button';
        btn.className = 'lab-tick-btn';
        btn.setAttribute('data-snap', String(plan.stops[idx]));
        btn.setAttribute('data-label', label);
        btn.textContent = label;
        btn.addEventListener('click', function () {
          stopAnimation();
          drawAll(plan.stops[idx]);
          syncUrl();
        });
        ticksEl.appendChild(btn);
        state.tickBtns.push(btn);
      })(k);
    }
  }

  function renderBenchStats() {
    var b = state.bench;
    statC2dAvgEl.textContent = fmtMs(b.c2dAvgRenderMs);
    statClayAvgEl.textContent = b.available.clay ? fmtMs(b.clayAvgRenderMs) : 'N/A';

    benchEngineListEl.innerHTML = '';
    STYLE_DEFS.forEach(function (def) {
      var chip = document.createElement('span');
      chip.className = 'lab-engine-pill';
      var ok = b.available[def.id];
      var initStr = ok && Number.isFinite(b.initMs[def.id]) ? b.initMs[def.id].toFixed(1) : '--';
      var avgStr = ok && Number.isFinite(b.avgRenderMs[def.id]) ? b.avgRenderMs[def.id].toFixed(1) + 'ms' : 'N/A';
      chip.innerHTML = '<em>' + def.shortLabel + '</em><b>' + avgStr + '</b><small>init ' + initStr + 'ms</small>';
      benchEngineListEl.appendChild(chip);
    });

    renderSelectedCharMeta();
  }

  function renderSelectedCharMeta() {
    var info = state.bench.perChar[state.kanji];
    if (!info) return;

    /* 公式解説チップ更新 */
    var meta = info.meta;
    memoStageTagEl.textContent = meta.stage1Label || '甲骨文';
    memoTextEl.textContent = meta.officialMemo || '';
    memoTextEl.title = meta.officialMemo || '';

    /* 各画風カードの純描画時間バッジ更新 */
    STYLE_DEFS.forEach(function (def) {
      var ref = cardsById[def.id];
      if (!ref) return;
      var out = info.styles[def.id];
      ref.badge.textContent = out ? fmtMs(out.renderMs) : 'N/A';
    });

    /* DSL 記述量とコード更新 */
    statCharLabelEl.textContent = info.char;
    statDslLinesEl.textContent = meta.dslLines + ' 行';
    statDslBytesEl.textContent = fmtBytes(meta.dslBytes);

    codeCharLabelEl.textContent = info.char;
    codeSummaryMetaEl.textContent = meta.dslLines + ' 行 / ' + fmtBytes(meta.dslBytes);
    codeDslBodyEl.textContent = meta.dslSource;
  }

  /* ==========================================================================
   * 漢字切替・再生ループ・表示モード切替
   * ========================================================================== */
  function selectKanji(ch, opts) {
    if (CHARS.indexOf(ch) < 0) ch = CHARS[0];
    var options = opts || {};
    stopAnimation();

    state.kanji = ch;
    var origEntry = V2.getV2Entry(ch);
    var v1Item = v1ByChar[ch];
    var info = state.bench.perChar[ch];
    if (!origEntry || !v1Item || !info) return;

    var firstPlan = null;
    for (var i = 0; i < STYLE_DEFS.length; i++) {
      var def = STYLE_DEFS[i];
      var ref = cardsById[def.id];
      var styleOut = info.styles[def.id];
      var renderer = createStyleStageRenderer(def.id, ref.svg, origEntry, v1Item, styleOut);
      state.renderers[def.id] = renderer;
      ref.svg.setAttribute('aria-label', ch + '（' + def.label + '）');
      if (!firstPlan && renderer && renderer.plan) firstPlan = renderer.plan;
    }

    state.plan = firstPlan || V2.buildStagePlan(origEntry);
    state.stageCount = state.plan.N || 3;

    buildStageTicks(state.plan);
    renderSelectedCharMeta();
    syncControlButtons();

    var startP = typeof options.initialP === 'number' ? clamp01(options.initialP) : 0;
    state.elapsedMs = 0;
    state.lastDir = startP <= 0.5 ? 1 : -1;
    drawAll(startP);

    if (options.autoPlay) {
      startAnimation();
    }
    syncUrl();
  }

  function syncPlayButton() {
    playBtn.setAttribute('aria-pressed', String(state.playing));
    playBtnIcon.textContent = state.playing ? '⏸' : '▶';
    playBtnText.textContent = state.playing ? '一時停止' : '変身再生';
  }

  function tick(now) {
    if (!state.playing) {
      state.rafId = 0;
      return;
    }
    var dt = Math.min(80, Math.max(0, now - state.lastFrameTime));
    state.lastFrameTime = now;
    var n = state.stageCount || 3;
    var total = V2.cycleForStageCount(n).total;
    state.elapsedMs = (state.elapsedMs + dt) % total;
    var sample = V2.sampleCycleInfo(state.elapsedMs, n);
    state.lastDir = sample.dir;
    drawAll(sample.p);
    state.rafId = requestAnimationFrame(tick);
  }

  function startAnimation() {
    var n = state.stageCount || 3;
    if (state.p <= 0.005) {
      var cyc = V2.cycleForStageCount(n);
      var segs = cyc.segments;
      var resumeMs = 0;
      for (var i = 0; i < segs.length; i++) {
        if (segs[i].from === 0 && segs[i].to > 0) {
          resumeMs = segs[i].t0;
          break;
        }
      }
      state.elapsedMs = resumeMs;
      state.lastDir = 1;
    } else {
      state.elapsedMs = V2.cycleTimeForP(state.p, n, state.lastDir === 1 ? 1 : -1);
    }

    state.playing = true;
    state.lastFrameTime = performance.now();
    syncPlayButton();
    if (!state.rafId) {
      state.rafId = requestAnimationFrame(tick);
    }
  }

  function stopAnimation() {
    state.playing = false;
    if (state.rafId) {
      cancelAnimationFrame(state.rafId);
      state.rafId = 0;
    }
    syncPlayButton();
  }

  function setTheme(theme) {
    var norm = (theme === 'standard' || theme === 'default') ? 'standard'
      : theme === 'forest' ? 'forest' : 'pop';
    state.theme = norm;
    if (norm === 'standard') {
      document.documentElement.removeAttribute('data-theme');
    } else {
      document.documentElement.setAttribute('data-theme', norm);
    }
    syncControlButtons();
    syncUrl();
  }

  function setLayerMode(mode) {
    state.layerMode = mode === 'ink' ? 'ink' : 'color';
    syncControlButtons();
    drawAll(state.p);
    syncUrl();
  }

  function setGhostOverlay(enabled) {
    state.ghostOverlay = Boolean(enabled);
    syncControlButtons();
    drawAll(state.p);
    syncUrl();
  }

  function setViewMode(mode) {
    state.viewMode = mode === 'compare' ? 'compare' : 'grid';
    syncViewLayout();
    syncControlButtons();
    syncUrl();
  }

  function setCompareSlot(slot, styleId) {
    if (!STYLE_BY_ID[styleId]) return;
    var left = state.comparePair[0];
    var right = state.comparePair[1];
    if (slot === 'left') {
      if (styleId === right) right = left;
      left = styleId;
    } else {
      if (styleId === left) left = right;
      right = styleId;
    }
    state.comparePair = [left, right];
    syncViewLayout();
    syncControlButtons();
    syncUrl();
  }

  function openCompareWithStyle(styleId) {
    if (!STYLE_BY_ID[styleId]) return;
    if (styleId === 'watercolor') {
      var right = state.comparePair[1] !== 'watercolor' ? state.comparePair[1] : 'sumie';
      state.comparePair = ['watercolor', right];
    } else {
      state.comparePair = ['watercolor', styleId];
    }
    state.viewMode = 'compare';
    syncViewLayout();
    syncControlButtons();
    syncUrl();
  }

  function syncViewLayout() {
    var isCompare = state.viewMode === 'compare';
    galleryGridEl.setAttribute('data-view-mode', isCompare ? 'compare' : 'grid');
    compareBarEl.hidden = !isCompare;

    var leftId = state.comparePair[0];
    var rightId = state.comparePair[1];

    STYLE_DEFS.forEach(function (def) {
      var ref = cardsById[def.id];
      if (!ref) return;
      if (!isCompare) {
        ref.card.classList.remove('is-compare-hidden');
        ref.card.style.order = '';
      } else if (def.id === leftId) {
        ref.card.classList.remove('is-compare-hidden');
        ref.card.style.order = '1';
      } else if (def.id === rightId) {
        ref.card.classList.remove('is-compare-hidden');
        ref.card.style.order = '2';
      } else {
        ref.card.classList.add('is-compare-hidden');
        ref.card.style.order = '';
      }
    });
  }

  function syncControlButtons() {
    var kBtns = kanjiSegEl.querySelectorAll('[data-kanji]');
    for (var i = 0; i < kBtns.length; i++) {
      var activeK = kBtns[i].getAttribute('data-kanji') === state.kanji;
      kBtns[i].classList.toggle('is-active', activeK);
      kBtns[i].setAttribute('aria-pressed', String(activeK));
    }

    var tBtns = themeSegEl.querySelectorAll('[data-theme]');
    for (var j = 0; j < tBtns.length; j++) {
      var activeT = tBtns[j].getAttribute('data-theme') === state.theme;
      tBtns[j].classList.toggle('is-active', activeT);
      tBtns[j].setAttribute('aria-pressed', String(activeT));
    }

    var lBtns = layerSegEl.querySelectorAll('[data-layer]');
    for (var m = 0; m < lBtns.length; m++) {
      var activeL = lBtns[m].getAttribute('data-layer') === state.layerMode;
      lBtns[m].classList.toggle('is-active', activeL);
      lBtns[m].setAttribute('aria-pressed', String(activeL));
    }

    ghostToggleBtn.classList.toggle('is-active', state.ghostOverlay);
    ghostToggleBtn.setAttribute('aria-pressed', String(state.ghostOverlay));

    var vBtns = viewSegEl.querySelectorAll('[data-view]');
    for (var v = 0; v < vBtns.length; v++) {
      var activeV = vBtns[v].getAttribute('data-view') === state.viewMode;
      vBtns[v].classList.toggle('is-active', activeV);
      vBtns[v].setAttribute('aria-pressed', String(activeV));
    }

    var leftBtns = compareLeftPillsEl.querySelectorAll('[data-style]');
    for (var a = 0; a < leftBtns.length; a++) {
      var actL = leftBtns[a].getAttribute('data-style') === state.comparePair[0];
      leftBtns[a].classList.toggle('is-active', actL);
      leftBtns[a].setAttribute('aria-pressed', String(actL));
    }

    var rightBtns = compareRightPillsEl.querySelectorAll('[data-style]');
    for (var b = 0; b < rightBtns.length; b++) {
      var actR = rightBtns[b].getAttribute('data-style') === state.comparePair[1];
      rightBtns[b].classList.toggle('is-active', actR);
      rightBtns[b].setAttribute('aria-pressed', String(actR));
    }
  }

  function syncUrl() {
    try {
      var q = new URLSearchParams();
      q.set('kanji', state.kanji);
      q.set('theme', state.theme);
      q.set('p', String(round3(state.p)));
      if (state.layerMode !== 'color') q.set('layer', state.layerMode);
      if (state.ghostOverlay) q.set('ghost', '1');
      if (state.viewMode === 'compare') {
        q.set('view', 'compare');
        q.set('pair', state.comparePair[0] + ',' + state.comparePair[1]);
      }
      history.replaceState(null, '', location.pathname + '?' + q.toString());
    } catch (e) { /* 無視 */ }
  }

  /* ==========================================================================
   * イベント配線
   * ========================================================================== */
  kanjiSegEl.addEventListener('click', function (e) {
    var btn = e.target && e.target.closest ? e.target.closest('[data-kanji]') : null;
    if (!btn) return;
    selectKanji(btn.getAttribute('data-kanji'), { initialP: 0, autoPlay: false });
  });

  themeSegEl.addEventListener('click', function (e) {
    var btn = e.target && e.target.closest ? e.target.closest('[data-theme]') : null;
    if (!btn) return;
    setTheme(btn.getAttribute('data-theme'));
  });

  layerSegEl.addEventListener('click', function (e) {
    var btn = e.target && e.target.closest ? e.target.closest('[data-layer]') : null;
    if (!btn) return;
    setLayerMode(btn.getAttribute('data-layer'));
  });

  ghostToggleBtn.addEventListener('click', function () {
    setGhostOverlay(!state.ghostOverlay);
  });

  viewSegEl.addEventListener('click', function (e) {
    var btn = e.target && e.target.closest ? e.target.closest('[data-view]') : null;
    if (!btn) return;
    setViewMode(btn.getAttribute('data-view'));
  });

  compareBarEl.addEventListener('click', function (e) {
    var btn = e.target && e.target.closest ? e.target.closest('[data-slot][data-style]') : null;
    if (!btn) return;
    setCompareSlot(btn.getAttribute('data-slot'), btn.getAttribute('data-style'));
  });

  galleryGridEl.addEventListener('click', function (e) {
    var btn = e.target && e.target.closest ? e.target.closest('[data-zoom-style]') : null;
    if (!btn) return;
    openCompareWithStyle(btn.getAttribute('data-zoom-style'));
  });

  playBtn.addEventListener('click', function () {
    if (state.playing) stopAnimation();
    else startAnimation();
  });

  sliderEl.addEventListener('input', function () {
    stopAnimation();
    drawAll(parseFloat(sliderEl.value));
    syncUrl();
  });

  rebenchBtn.addEventListener('click', function () {
    var keepP = state.p;
    stopAnimation();
    runBenchmark(true);
    selectKanji(state.kanji, { initialP: keepP, autoPlay: false });
  });

  document.addEventListener('keydown', function (e) {
    var tag = document.activeElement ? document.activeElement.tagName : '';
    if (tag === 'INPUT' || tag === 'TEXTAREA') return;
    if (e.key === ' ') {
      e.preventDefault();
      if (state.playing) stopAnimation();
      else startAnimation();
    } else if (e.key === 'ArrowLeft' || e.key === 'ArrowRight') {
      e.preventDefault();
      var idx = CHARS.indexOf(state.kanji);
      var next = (idx + (e.key === 'ArrowRight' ? 1 : -1) + CHARS.length) % CHARS.length;
      selectKanji(CHARS[next], { initialP: 0, autoPlay: false });
    }
  });

  /* ==========================================================================
   * 初期化
   * ========================================================================== */
  function init() {
    var q = new URLSearchParams(location.search);
    var kq = q.get('kanji');
    var initialKanji = CHARS.indexOf(kq) >= 0 ? kq : '木';
    var tq = q.get('theme');
    var initialTheme = (tq === 'standard' || tq === 'default') ? 'standard'
      : tq === 'forest' ? 'forest' : 'pop';
    var lq = q.get('layer');
    var initialLayer = lq === 'ink' ? 'ink' : 'color';
    var gq = q.get('ghost');
    var initialGhost = gq === '1' || gq === 'true';
    var vq = q.get('view');
    var initialView = vq === 'compare' ? 'compare' : 'grid';
    var pq = parseFloat(q.get('p'));
    var initialP = Number.isFinite(pq) ? clamp01(pq) : 0;

    var pairQ = q.get('pair');
    if (pairQ) {
      var parts = pairQ.split(',');
      if (parts.length === 2 && STYLE_BY_ID[parts[0]] && STYLE_BY_ID[parts[1]] && parts[0] !== parts[1]) {
        state.comparePair = [parts[0], parts[1]];
      }
    }

    state.theme = initialTheme;
    state.layerMode = initialLayer;
    state.ghostOverlay = initialGhost;
    state.viewMode = initialView;

    if (initialTheme === 'standard') {
      document.documentElement.removeAttribute('data-theme');
    } else {
      document.documentElement.setAttribute('data-theme', initialTheme);
    }

    buildGalleryDom();
    syncViewLayout();
    runBenchmark(false);
    selectKanji(initialKanji, { initialP: initialP, autoPlay: false });

    /* 検品・計測確認用フック */
    window.__APP17_LAB__ = {
      state: state,
      styleDefs: STYLE_DEFS,
      selectKanji: selectKanji,
      drawAll: drawAll,
      setGhostOverlay: setGhostOverlay,
      setViewMode: setViewMode,
      setCompareSlot: setCompareSlot
    };
  }

  init();
})();
