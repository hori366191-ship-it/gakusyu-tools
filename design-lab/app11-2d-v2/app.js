/* 統一 2D 有機反応マップ v2 — 描画・検索・仮想化・詳細カード・特別図・学術モード */
(function () {
  'use strict';

  /* MAP = 6 島マップの座標データ（RP2DV2_MAP）
   * DATA = 物質・反応の正本メタデータ（RPMapData） */
  var MAP = window.RP2DV2_MAP;
  // 既存コードとの互換のため D は 6 島マップの別名（件数はデータから生成する）。
  var D = MAP;
  var DATA = window.RPMapData || null;
  var A = window.RPMapAcademic || null;
  var Core = window.RPMapCore || null;
  var SD = window.RPStructure || null;
  var Groups = window.RPReactionGroups || null;
  var OS = window.GakusyuOrganicStructure && window.GakusyuOrganicStructure.canonical;
  var SVG_NS = 'http://www.w3.org/2000/svg';
  var LOD_SCALE = 0.34;
  var VIEW_MARGIN = 240;
  var MIN_K = 0.08, MAX_K = 2.4;
  var DRAG_THRESHOLD = 5;
  var FOCUS_PARAM_MAX = 256;
  var ACADEMIC_LAYOUT_VERSION = 2;

  var stage = document.getElementById('stage');
  var world = document.getElementById('world');
  var islandsEl = document.getElementById('islands');
  var wiresEl = document.getElementById('wires');
  var nodesEl = document.getElementById('nodes');
  var labelsEl = document.getElementById('labels');
  var chipsEl = document.getElementById('chips');
  var focusRoutesEl = document.getElementById('focus-routes');
  var focusLabelsEl = document.getElementById('focus-labels');
  var cardEl = document.getElementById('card');
  var drawerEl = document.getElementById('drawer');
  var searchEl = document.getElementById('search');
  var resultsEl = document.getElementById('results');
  var searchStatusEl = document.getElementById('search-status');
  var islandbarEl = document.getElementById('islandbar');
  var viewbadgeEl = document.getElementById('viewbadge');
  var specialSvg = document.getElementById('special-maps');
  var overlayEl = document.getElementById('academic-overlay');
  var aboutEl = document.getElementById('rp-about');
  var aboutButton = document.getElementById('rp-about-open');
  var aboutClose = document.getElementById('rp-about-close');
  var eqDialogEl = document.getElementById('rp-eq-dialog');
  var eqDialogTitle = document.getElementById('rp-eq-dialog-title');
  var eqDialogBody = document.getElementById('rp-eq-dialog-body');
  var eqDialogClose = document.getElementById('rp-eq-dialog-close');
  var positionEl = document.getElementById('rp-position');
  var positionTrigger = document.getElementById('rp-position-trigger');
  var positionPopover = document.getElementById('rp-position-popover');
  var positionFull = document.getElementById('rp-position-full');
  var positionFullNote = document.getElementById('rp-position-full-note');
  var positionLive = document.getElementById('rp-position-live');

  var reduceQuery = window.matchMedia ? window.matchMedia('(prefers-reduced-motion: reduce)') : null;
  var ISLAND_NO = '①②③④⑤⑥⑦⑧⑨';

  if (!MAP || !OS) {
    if (stage) stage.textContent = 'データまたは共有構造描画モジュールを読み込めませんでした。';
    return;
  }

  /* ------------------------------------------------------------------
   * インデックス
   * ------------------------------------------------------------------ */
  var PRIMARY_EXTRA = { 'ethyne': 1, 'oleic-acid': 1, 'sodium-oleate': 1, 'pva': 1 };
  var nodeById = new Map(MAP.nodes.map(function (n) { return [n.id, n]; }));
  var islandById = new Map(MAP.islands.map(function (i) { return [i.id, i]; }));
  var edgeById = new Map(MAP.edges.map(function (e) { return [e.id, e]; }));

  var fullById = Object.create(null);
  if (DATA && Array.isArray(DATA.compounds)) {
    DATA.compounds.forEach(function (c) { fullById[c.id] = c; });
  }
  var regionsById = Object.create(null);
  if (DATA && DATA.regions) DATA.regions.forEach(function (r) { regionsById[r.id] = r; });

  var compInfo = new Map();
  MAP.nodes.forEach(function (n) {
    compInfo.set(n.id, {
      id: n.id, name: n.name, label: n.label, formula: n.formula,
      full: fullById[n.id] || null, node: n, isolated: null
    });
  });
  MAP.isolated.forEach(function (c) {
    compInfo.set(c.id, {
      id: c.id, name: c.name, label: c.label, formula: c.formula,
      full: fullById[c.id] || null, node: null, isolated: c
    });
  });
  var allCompounds = Array.from(compInfo.values());

  var state = {
    mode: 'all',          // 6 島の表示量（all / primary）
    displayMode: 'normal', // 通常 / アカデミック
    theme: 'default',
    selectedKind: null,
    selectedId: null,
    selectedEdge: null,
    // フローティングボタンで全経路を表示中か（選択物質に戻るで解除）
    showingAllRoutes: false,
    k: 1, tx: 0, ty: 0
  };
  var svgCache = Object.create(null);
  var nodeEls = Object.create(null);
  var edgeEls = Object.create(null);
  var chipGroupEls = Object.create(null);
  var chipPillEls = Object.create(null);
  var chipsByOwner = Object.create(null);
  var labelEls = Object.create(null);
  var returnFocus = null;
  var eqDialogOpener = null;
  var previewReaction = null;

  /* 学術（アカデミック）モードの状態 */
  var academicEnabled = false;
  var academicDisabledReason = '';
  var academicReactions = [];
  var academicAll = [];
  var normalReactionById = Object.create(null);
  var academicReactionById = Object.create(null);
  var activeReactionById = Object.create(null);
  var normalIncoming = Object.create(null);
  var normalOutgoing = Object.create(null);
  var academicIncoming = Object.create(null);
  var academicOutgoing = Object.create(null);
  var academicNewlyConnectedIds = Object.create(null);
  var academicHasIds = Object.create(null);
  var normalGrouping = null;
  var academicGrouping = null;

  /* 特別図（一般図・芳香族）の状態 */
  var classNodeById = Object.create(null);
  var classEdgeById = Object.create(null);
  var aromaticNodeById = Object.create(null);
  var aromaticEdgeById = Object.create(null);
  var classNodeEls = Object.create(null);
  var classEdgeEls = Object.create(null);
  var aromaticNodeEls = Object.create(null);
  var aromaticEdgeEls = Object.create(null);
  var specialLayout = { class: null, aromatic: null };
  var bandTop = MAP.meta.worldH + 70;
  var extendedWorldH = MAP.meta.worldH;
  var extendedWorldW = MAP.meta.worldW;

  /* ドラッグ直後の 1 クリックだけを確実に抑止するガード（5px 未満のタップは通常のクリック） */
  var suppressTimer = null;
  var pendingClickGuard = null;
  /* タッチスワイプでは合成 click が来ないため、ガードは短命（80ms）にして
   * 人間が次に押す本物のタップを絶対に殺さないようにする。 */
  var SUPPRESS_CLICK_MS = 80;
  function clearClickGuard() {
    if (pendingClickGuard) {
      document.removeEventListener('click', pendingClickGuard, true);
      pendingClickGuard = null;
    }
    clearTimeout(suppressTimer);
    suppressTimer = null;
  }
  function suppressClick() {
    clearClickGuard();
    var handler = function (ev) {
      // 地図ステージ外（ツールバー・島バー・カード・ドロワー等）のクリックは絶対に握り潰さない
      if (!stage.contains(ev.target)) { clearClickGuard(); return; }
      clearClickGuard();
      ev.stopPropagation();
      ev.preventDefault();
    };
    pendingClickGuard = handler;
    document.addEventListener('click', handler, true);
    suppressTimer = setTimeout(clearClickGuard, SUPPRESS_CLICK_MS);
  }
  // 画面のどこでも新しい操作が始まった瞬間に、前回ドラッグの後始末ガードを解除する
  document.addEventListener('pointerdown', clearClickGuard, true);

  function islandNo(id) {
    var isl = islandById.get(id);
    return isl ? (ISLAND_NO.charAt(isl.colorIndex) || String(isl.colorIndex + 1)) : '';
  }
  function islandTitle(id) { var i = islandById.get(id); return i ? i.title : ''; }
  function regionName(id) { return regionsById[id] ? regionsById[id].name : id; }

  /* ------------------------------------------------------------------
   * 構造式 SVG
   * ------------------------------------------------------------------ */
  function structureOf(id) {
    var reg = window.RP2DV2_STRUCTURES || {};
    var entry = reg[id];
    if (!entry) return null;
    return entry.structure ? entry.structure : entry;
  }

  /* 高分子のダミー端点 C（label '' / 無電荷）だけを対象にする。
   * Na⁺ や Ag / Cu のような電荷・金属表記まで巻き込まないよう厳密に限定する。 */
  function isDummyEndpoint(spec, a) {
    return Boolean(spec && spec.polymerBracket) && a.el === 'C' &&
      a.skipValence === true && a.label === '' && !a.charge;
  }

  function bracketGeometry(spec) {
    if (!spec || !spec.polymerBracket) return null;
    var dummies = (spec.atoms || []).filter(function (a) {
      return isDummyEndpoint(spec, a);
    });
    var mids = [];
    dummies.forEach(function (a) {
      var idx = spec.atoms.indexOf(a);
      (spec.bonds || []).forEach(function (b) {
        if (b.a !== idx && b.b !== idx) return;
        if ((b.order || 1) !== 1) return;
        var o = spec.atoms[b.a === idx ? b.b : b.a];
        if (!o) return;
        mids.push((a.x + o.x) / 2);
      });
    });
    var pb = spec.polymerBracket;
    var left = mids.length ? Math.min.apply(null, mids) : pb.x1;
    var right = mids.length ? Math.max.apply(null, mids) : pb.x2;
    var ys = (spec.atoms || []).map(function (a) { return a.y; });
    var minY = Math.min.apply(null, ys), maxY = Math.max.apply(null, ys);
    var yTop = (typeof pb.yTop === 'number') ? pb.yTop : minY - 14;
    var yBottom = (typeof pb.yBottom === 'number') ? pb.yBottom : maxY + 14;
    if (yTop > yBottom) { var t = yTop; yTop = yBottom; yBottom = t; }
    return { left: left, right: right, yTop: yTop, yBottom: yBottom, sub: pb.sub || 'n' };
  }

  function bracketMarkup(b) {
    var hook = 8;
    var d = [
      'M', b.left + hook, b.yTop, 'H', b.left, 'V', b.yBottom, 'H', b.left + hook,
      'M', b.right - hook, b.yTop, 'H', b.right, 'V', b.yBottom, 'H', b.right - hook
    ].join(' ');
    return '<path class="poly-bracket" d="' + d + '" fill="none"/>' +
      '<text class="poly-bracket__n" x="' + (b.right + 6) + '" y="' + (b.yBottom + 4) + '">' + b.sub + '</text>';
  }

  function buildSvg(id, name) {
    var spec = structureOf(id);
    if (!spec) {
      return '<svg xmlns="' + SVG_NS + '" class="oc-svg" viewBox="0 0 180 98"><text x="90" y="54" text-anchor="middle" fill="currentColor" font-size="13">構造式なし</text></svg>';
    }
    var svg;
    try { svg = OS.renderStructure(spec, name || id); }
    catch (e) { svg = '<svg xmlns="' + SVG_NS + '" class="oc-svg" viewBox="0 0 180 98" data-error="1"></svg>'; }
    if (!/xmlns=/.test(svg)) svg = svg.replace('<svg ', '<svg xmlns="' + SVG_NS + '" ');
    svg = stripDummyLabels(svg, spec);
    var b = bracketGeometry(spec);
    if (b) {
      svg = expandViewBox(svg, b).replace('</svg>', '<g class="poly-bracket-layer">' + bracketMarkup(b) + '</g></svg>');
    }
    return svg;
  }

  function stripDummyLabels(svg, spec) {
    var dummies = (spec.atoms || []).filter(function (a) {
      return isDummyEndpoint(spec, a);
    });
    if (!dummies.length) return svg;
    return svg.replace(/<text\b[^>]*>[\s\S]*?<\/text>/g, function (tag) {
      var mx = tag.match(/\bx="([-\d.]+)"/);
      var my = tag.match(/\by="([-\d.]+)"/);
      if (!mx || !my) return tag;
      var x = parseFloat(mx[1]), y = parseFloat(my[1]);
      var hit = dummies.some(function (d) { return Math.abs(d.x - x) < 0.75 && Math.abs(d.y - y) < 0.75; });
      return hit ? '' : tag;
    });
  }

  function expandViewBox(svg, b) {
    var m = svg.match(/viewBox="([^"]+)"/);
    if (!m) return svg;
    var v = m[1].split(/[\s,]+/).map(Number);
    if (v.length !== 4 || v.some(function (x) { return !isFinite(x); })) return svg;
    var x0 = Math.min(v[0], b.left - 12);
    var x1 = Math.max(v[0] + v[2], b.right + 24);
    var y0 = Math.min(v[1], b.yTop - 10);
    var y1 = Math.max(v[1] + v[3], b.yBottom + 10);
    return svg.replace(m[0], 'viewBox="' + x0 + ' ' + y0 + ' ' + (x1 - x0) + ' ' + (y1 - y0) + '"');
  }

  function getSvg(id, name) {
    if (!svgCache[id]) svgCache[id] = buildSvg(id, name);
    return svgCache[id];
  }

  /* ------------------------------------------------------------------
   * マップ上の構造式を高解像度ビットマップへキャッシュする
   * （DOM 内の inline SVG をやめ、158 ノード分の paint-order: stroke と
   *   3,700 図形の再ペイント負荷をなくす。詳細カードと getSvg はベクターのまま）
   * ------------------------------------------------------------------ */
  var OC_BITMAP_MAX = 440;
  var OC_BITMAP_SCALE = 2.5;
  var ocBitmapCache = Object.create(null);
  var ocPending = Object.create(null);

  function bitmapTheme() {
    return document.documentElement.getAttribute('data-theme') || 'default';
  }
  function bitmapKey(id) { return bitmapTheme() + '|' + id; }
  var ocPaletteCache = null;
  function ocPalette() {
    var theme = bitmapTheme();
    if (ocPaletteCache && ocPaletteCache.theme === theme) return ocPaletteCache.value;
    var cs = getComputedStyle(document.documentElement);
    function val(name, fallback) {
      var v = cs.getPropertyValue(name);
      return (v && v.trim()) || fallback;
    }
    var value = {
      ink: val('--svg-ink', '#22303a'),
      muted: val('--svg-muted', '#5d6b76'),
      bg: val('--nd-bg', '#ffffff'),
      accent: val('--accent-ink', '#c2703a'),
      font: val('--font', 'sans-serif')
    };
    ocPaletteCache = { theme: theme, value: value };
    return value;
  }
  /* 外部 CSS に依存しない自己完結 SVG を作る（テーマ実色をインライン化） */
  function selfContainedSvg(svg, p) {
    var style = '<style>' + [
      '.oc-bond{stroke:' + p.ink + ';fill:none}',
      '.oc-bond--h{stroke:' + p.muted + '}',
      '.oc-bond--coordinate{stroke:' + p.ink + ';stroke-dasharray:5 4;opacity:.75}',
      '.oc-atom{fill:' + p.ink + ';stroke:' + p.bg + ';stroke-width:4.5;paint-order:stroke;font-family:' + p.font + ';font-weight:500}',
      '.oc-h{fill:' + p.muted + ';stroke:' + p.bg + ';stroke-width:4;paint-order:stroke;font-family:' + p.font + ';font-weight:500}',
      '.oc-charge{fill:' + p.accent + ';font-family:' + p.font + ';font-weight:800}',
      '.poly-bracket{stroke:' + p.accent + ';stroke-width:2.4;stroke-linecap:round}',
      '.poly-bracket__n{fill:' + p.accent + ';font-family:' + p.font + ';font-size:15px;font-weight:800}'
    ].join('') + '</style>';
    // viewBox から実寸の width/height を必ず与える（無いと 300x150 の既定サイズでアスペクトが崩れる）
    var vw = 180, vh = 98;
    var vb = /viewBox="([^"]+)"/.exec(svg);
    if (vb) {
      var parts = vb[1].trim().split(/\s+/).map(Number);
      if (parts.length === 4 && parts[2] > 0 && parts[3] > 0) { vw = parts[2]; vh = parts[3]; }
    }
    var open = /<svg([^>]*)>/.exec(svg);
    if (!open) return svg;
    var attrs = open[1];
    if (!/\bwidth=/.test(attrs)) attrs += ' width="' + vw + '"';
    if (!/\bheight=/.test(attrs)) attrs += ' height="' + vh + '"';
    return svg.replace(open[0], '<svg' + attrs + '>' + style);
  }
  /* ビットマップ差し替えは無閃光化する:
   * decode()（非対応環境は onload / complete）完了後に replaceChildren でアトミックに差し替え、
   * 先に空にしてから入れる 1 フレームの空表示を無くす。
   * is-lod-min の間は DOM 差し替えを行わず、メモリキャッシュ（ocBitmapCache）保持だけに留める
   * （ズームインして可視になった時点で updateLOD がキャッシュ済みビットマップを即描画する）。 */
  function applyNodeBitmap(ref, entry) {
    if (!ref || !entry || !ref.fig || ref.bitmapUrl === entry.url) return;
    if (world.classList.contains('is-lod-min')) {
      ref.bitmapPendingUrl = entry.url;
      return;
    }
    if (ref.bitmapApplyingUrl === entry.url) return;
    ref.bitmapApplyingUrl = entry.url;
    var img = document.createElement('img');
    img.className = 'oc-img';
    img.alt = '';
    img.draggable = false;
    img.decoding = 'async';
    img.src = entry.url;
    var swapped = false;
    function swap() {
      if (swapped) return;
      swapped = true;
      if (ref.bitmapApplyingUrl !== entry.url) return;
      ref.bitmapApplyingUrl = null;
      if (world.classList.contains('is-lod-min')) {
        ref.bitmapPendingUrl = entry.url;
        return;
      }
      ref.fig.replaceChildren(img);
      ref.bitmapUrl = entry.url;
      ref.bitmapPendingUrl = null;
      ref.svgMounted = false;
      ref.fig.classList.remove('is-empty');
      ref.emptyState = false;
    }
    img.onload = swap;
    if (typeof img.decode === 'function') {
      img.decode().then(swap, function () {
        if (img.complete && img.naturalWidth) swap();
        else if (ref.bitmapApplyingUrl === entry.url) ref.bitmapApplyingUrl = null;
      });
    } else if (img.complete) {
      swap();
    }
  }
  function applyBitmapsFor(id) {
    var entry = ocBitmapCache[bitmapKey(id)];
    var ref = nodeEls[id];
    /* is-lod-min の間は DOM を触らない（キャッシュ保持のみ）。判定は applyNodeBitmap 側でも行う。 */
    if (entry && ref && ref.inView && !world.classList.contains('is-lod-min')) applyNodeBitmap(ref, entry);
  }
  /* 自己完結 SVG → Blob → Image → Canvas → PNG。失敗時は SVG 表示のままフォールバック。 */
  function requestNodeBitmap(id) {
    var key = bitmapKey(id);
    if (ocBitmapCache[key] || ocPending[key]) return;
    if (typeof Blob !== 'function' || typeof Image !== 'function' || !URL || !URL.createObjectURL) return;
    ocPending[key] = true;
    var name = (nodeById.get(id) || {}).name || id;
    var markup = selfContainedSvg(getSvg(id, name), ocPalette());
    var objUrl = null;
    try {
      objUrl = URL.createObjectURL(new Blob([markup], { type: 'image/svg+xml;charset=utf-8' }));
    } catch (e) {
      ocPending[key] = false;
      return;
    }
    var img = new Image();
    img.onload = function () {
      try {
        var vb = /viewBox="([^"]+)"/.exec(getSvg(id, name));
        var vw = 180, vh = 98;
        if (vb) {
          var parts = vb[1].trim().split(/\s+/).map(Number);
          if (parts.length === 4 && parts[2] > 0 && parts[3] > 0) { vw = parts[2]; vh = parts[3]; }
        }
        var scale = Math.max(1, Math.min(OC_BITMAP_SCALE, OC_BITMAP_MAX / Math.max(vw, vh)));
        var cw = Math.max(1, Math.round(vw * scale));
        var ch = Math.max(1, Math.round(vh * scale));
        var canvas = document.createElement('canvas');
        canvas.width = cw; canvas.height = ch;
        var ctx = canvas.getContext('2d');
        if (!ctx) throw new Error('canvas 2d 非対応');
        ctx.drawImage(img, 0, 0, cw, ch);
        var data = canvas.toDataURL('image/png');
        if (ocPending[key]) ocBitmapCache[key] = { url: data, theme: bitmapTheme() };
      } catch (e) {
        /* 失敗時は SVG フォールバックを維持 */
      } finally {
        if (objUrl) { try { URL.revokeObjectURL(objUrl); } catch (e) { /* noop */ } }
        ocPending[key] = false;
      }
      applyBitmapsFor(id);
    };
    img.onerror = function () {
      if (objUrl) { try { URL.revokeObjectURL(objUrl); } catch (e) { /* noop */ } }
      ocPending[key] = false;
    };
    img.src = objUrl;
  }
  /* テーマ切替時はキャッシュを捨て、表示中ノードを新テーマ色で作り直す */
  function invalidateNodeBitmaps() {
    ocBitmapCache = Object.create(null);
    ocPending = Object.create(null);
    ocPaletteCache = null;
    Object.keys(nodeEls).forEach(function (id) {
      var ref = nodeEls[id];
      ref.bitmapUrl = null;
      ref.bitmapPendingUrl = null;
      ref.bitmapApplyingUrl = null;
      ref.svgMounted = false;
      ref.inView = false;
      if (ref.fig) ref.fig.innerHTML = '';
    });
    updateLOD();
  }
  /* 起動後はアイドル時間に 4〜6 物質ずつ裏でプリレンダする */
  function idleCallback(cb) {
    if (typeof window.requestIdleCallback === 'function') window.requestIdleCallback(cb, { timeout: 2000 });
    else setTimeout(cb, 200);
  }
  function prefetchNodeBitmaps() {
    var queue = MAP.nodes.map(function (n) { return n.id; });
    var index = 0;
    function chunk() {
      var end = Math.min(queue.length, index + 6);
      for (; index < end; index++) requestNodeBitmap(queue[index]);
      if (index < queue.length) idleCallback(chunk);
    }
    idleCallback(chunk);
  }

  /* ------------------------------------------------------------------
   * アカデミック（大学レベル）データの検証
   * ------------------------------------------------------------------ */
  // build-academic-data.cjs と同じ FNV-1a 32bit。通常ノードの座標・寸法だけで作る。
  function academicBaseHash(compounds) {
    var lines = compounds.map(function (c) {
      return c.id + ':' + c.x + ',' + c.y + ',' + (c.w == null ? '' : c.w) + ',' + (c.h == null ? '' : c.h);
    }).sort().join('\n');
    var hash = 0x811c9dc5;
    for (var i = 0; i < lines.length; i++) {
      hash ^= lines.charCodeAt(i);
      hash = Math.imul(hash, 0x01000193) >>> 0;
    }
    return ('0000000' + hash.toString(16)).slice(-8);
  }

  // fail-closed: どれか 1 つでも崩れたらアカデミックを無効にする。
  function academicProblem() {
    if (!A || !A.base || !A.layout || !Array.isArray(A.reactions)) return 'アカデミックデータが未収録です。';
    if (A.layout.version !== ACADEMIC_LAYOUT_VERSION) return 'アカデミック配置データの版が古いため、無効にしました。';
    if (!DATA || !DATA.meta) return '通常データが未収録です。';
    if (A.base.normalVersion !== DATA.meta.version) return '通常データとアカデミックデータの版が一致しないため、無効にしました。';
    if (A.base.compoundCount !== DATA.meta.compoundCount) return '物質数が通常データと一致しないため、無効にしました。';
    if (A.base.reactionCount !== DATA.meta.reactionCount) return '反応数が通常データと一致しないため、無効にしました。';
    if (A.base.heldReactionCount !== DATA.meta.heldReactionCount) return '保留反応数が通常データと一致しないため、無効にしました。';
    if (academicBaseHash(DATA.compounds) !== A.base.nodeHash) return '通常データの配置がアカデミックデータと整合しないため、無効にしました。';
    return null;
  }

  function initAcademicData() {
    var reason = academicProblem();
    academicEnabled = !reason;
    academicDisabledReason = reason || '';
    normalGrouping = buildGrouping(DATA ? DATA.reactions : []);

    (DATA ? DATA.reactions : []).forEach(function (r) {
      normalReactionById[r.id] = r;
    });
    (DATA && DATA.reactions ? DATA.reactions : []).forEach(function (r) {
      buildIncidence(normalIncoming, normalOutgoing, r);
    });

    if (!academicEnabled) {
      academicReactions = [];
      academicAll = DATA ? DATA.reactions.slice() : [];
      return;
    }
    academicReactions = A.reactions.slice();
    academicAll = academicReactions.concat(DATA.reactions);
    academicGrouping = buildGrouping(academicAll);
    academicReactions.forEach(function (r) {
      academicReactionById[r.id] = r;
      buildIncidence(academicIncoming, academicOutgoing, r);
      r.substrates.concat(r.products).forEach(function (id) {
        if (fullById[id]) academicHasIds[id] = true;
      });
    });
    // 通常は孤立していたが学術反応で新たに接続された物質
    (DATA ? DATA.compounds : []).forEach(function (c) {
      if (c.incoming + c.outgoing === 0 && academicHasIds[c.id]) academicNewlyConnectedIds[c.id] = true;
    });
  }

  function buildIncidence(incoming, outgoing, r) {
    (r.substrates || []).forEach(function (id) { (outgoing[id] || (outgoing[id] = [])).push(r); });
    (r.products || []).forEach(function (id) { (incoming[id] || (incoming[id] = [])).push(r); });
  }

  function buildGrouping(list) {
    if (!Groups || typeof Groups.build !== 'function' || !Array.isArray(list) || !list.length) return null;
    try { return Groups.build(list); } catch (e) { return null; }
  }

  function activeReactionList() {
    return state.displayMode === 'academic' ? academicAll : (DATA ? DATA.reactions : []);
  }
  function activeGrouping() {
    return state.displayMode === 'academic' ? academicGrouping : normalGrouping;
  }
  function activeIncoming(id) {
    var list = (normalIncoming[id] || []).slice();
    if (state.displayMode === 'academic') list = list.concat(academicIncoming[id] || []);
    return list;
  }
  function activeOutgoing(id) {
    var list = (normalOutgoing[id] || []).slice();
    if (state.displayMode === 'academic') list = list.concat(academicOutgoing[id] || []);
    return list;
  }
  function findReaction(id) {
    if (state.displayMode === 'academic' && academicReactionById[id]) return academicReactionById[id];
    if (normalReactionById[id]) return normalReactionById[id];
    if (academicReactionById[id]) return academicReactionById[id];
    return null;
  }
  function groupOfReaction(rid) {
    if (!Groups || !activeGrouping()) return null;
    return Groups.getGroup(activeGrouping(), rid);
  }
  function displayIdFor(rid) {
    var g = groupOfReaction(rid);
    return g ? g.representativeId : rid;
  }
  function hasAcademicFor(id) {
    return state.displayMode === 'academic' && !!academicHasIds[id];
  }

  /* ------------------------------------------------------------------
   * レイヤー生成（6 島）
   * ------------------------------------------------------------------ */
  world.style.width = MAP.meta.worldW + 'px';
  world.style.height = MAP.meta.worldH + 'px';
  wiresEl.setAttribute('width', MAP.meta.worldW);
  wiresEl.setAttribute('height', MAP.meta.worldH);
  wiresEl.setAttribute('viewBox', '0 0 ' + MAP.meta.worldW + ' ' + MAP.meta.worldH);

  var defs = document.createElementNS(SVG_NS, 'defs');
  ['primary', 'secondary'].forEach(function (tier) {
    var marker = document.createElementNS(SVG_NS, 'marker');
    marker.setAttribute('id', 'arrow-' + tier);
    marker.setAttribute('viewBox', '0 0 10 10');
    marker.setAttribute('refX', '9');
    marker.setAttribute('refY', '5');
    marker.setAttribute('markerWidth', '7');
    marker.setAttribute('markerHeight', '7');
    marker.setAttribute('orient', 'auto-start-reverse');
    var path = document.createElementNS(SVG_NS, 'path');
    path.setAttribute('d', 'M0,0 L10,5 L0,10 z');
    path.setAttribute('class', 'wire-arrow wire-arrow--' + tier);
    marker.appendChild(path);
    defs.appendChild(marker);
  });
  // ホバー中の経路線はアクセント色の専用マーカーに切り替える
  var hoverMarker = document.createElementNS(SVG_NS, 'marker');
  hoverMarker.setAttribute('id', 'arr-hover');
  hoverMarker.setAttribute('viewBox', '0 0 10 10');
  hoverMarker.setAttribute('refX', '9');
  hoverMarker.setAttribute('refY', '5');
  hoverMarker.setAttribute('markerWidth', '7');
  hoverMarker.setAttribute('markerHeight', '7');
  hoverMarker.setAttribute('orient', 'auto-start-reverse');
  var hoverPath = document.createElementNS(SVG_NS, 'path');
  hoverPath.setAttribute('d', 'M0,0 L10,5 L0,10 z');
  hoverPath.setAttribute('class', 'wire-arrow wire-arrow--hover');
  hoverMarker.appendChild(hoverPath);
  defs.appendChild(hoverMarker);
  wiresEl.appendChild(defs);

  MAP.islands.forEach(function (isl) {
    var el = document.createElement('section');
    el.className = 'island island--' + isl.id;
    el.style.left = isl.x + 'px';
    el.style.top = isl.y + 'px';
    el.style.width = isl.w + 'px';
    el.style.height = isl.h + 'px';
    el.setAttribute('data-island', isl.id);
    var head = document.createElement('div');
    head.className = 'island__head';
    var num = document.createElement('span');
    num.className = 'island__no';
    num.textContent = String(isl.colorIndex + 1);
    var title = document.createElement('h2');
    title.className = 'island__title';
    title.textContent = isl.title;
    var note = document.createElement('p');
    note.className = 'island__note';
    note.textContent = isl.note;
    head.appendChild(num); head.appendChild(title); head.appendChild(note);
    el.appendChild(head);
    islandsEl.appendChild(el);
  });

  MAP.nodes.forEach(function (n) {
    var el = document.createElement('div');
    el.className = 'node node--' + n.tier;
    el.style.left = n.x + 'px';
    el.style.top = n.y + 'px';
    el.style.width = n.w + 'px';
    el.style.height = n.h + 'px';
    el.setAttribute('data-id', n.id);
    if (academicHasIds[n.id]) el.setAttribute('data-has-academic', '1');
    el.setAttribute('role', 'button');
    el.setAttribute('tabindex', '0');
    el.setAttribute('aria-label', n.name + ' の詳細');
    var fig = document.createElement('div');
    fig.className = 'node__fig';
    var name = document.createElement('div');
    name.className = 'node__name';
    name.textContent = n.label || n.name;
    var formula = document.createElement('div');
    formula.className = 'node__formula';
    formula.textContent = formatFormula(n.formula);
    el.appendChild(fig); el.appendChild(name); el.appendChild(formula);
    el.addEventListener('click', function (ev) {
      ev.stopPropagation();
      returnFocus = el;
      // 別の物質を選択中なら、強調された関連ノードへの移動として履歴を積む
      if (state.selectedKind === 'compound' && state.selectedId && state.selectedId !== n.id &&
          nodeById.has(state.selectedId)) {
        jumpToNode(n.id, { fromId: state.selectedId });
      } else {
        selectNode(n.id);
      }
    });
    el.addEventListener('keydown', function (ev) {
      if (ev.key === 'Enter' || ev.key === ' ' || ev.key === 'Spacebar') {
        ev.preventDefault();
        returnFocus = el;
        if (state.selectedKind === 'compound' && state.selectedId && state.selectedId !== n.id &&
            nodeById.has(state.selectedId)) {
          jumpToNode(n.id, { fromId: state.selectedId });
        } else {
          selectNode(n.id);
        }
      }
    });
    nodesEl.appendChild(el);
    nodeEls[n.id] = { el: el, fig: fig, mounted: false };
  });

  MAP.edges.forEach(function (e) {
    var g = document.createElementNS(SVG_NS, 'g');
    g.setAttribute('class', 'wire wire--' + e.tier + ' wire--' + e.orientation);
    g.setAttribute('data-edge', e.id);
    g.setAttribute('role', 'button');
    g.setAttribute('tabindex', '0');
    g.setAttribute('aria-label', (compInfo.get(e.from) || {}).label + ' から ' + (compInfo.get(e.to) || {}).label + ' への反応');
    var hit = document.createElementNS(SVG_NS, 'line');
    hit.setAttribute('x1', e.points[0][0]); hit.setAttribute('y1', e.points[0][1]);
    hit.setAttribute('x2', e.points[1][0]); hit.setAttribute('y2', e.points[1][1]);
    hit.setAttribute('class', 'wire__hit');
    var line = document.createElementNS(SVG_NS, 'line');
    line.setAttribute('x1', e.points[0][0]); line.setAttribute('y1', e.points[0][1]);
    line.setAttribute('x2', e.points[1][0]); line.setAttribute('y2', e.points[1][1]);
    line.setAttribute('class', 'wire__line');
    line.setAttribute('marker-end', 'url(#arrow-' + e.tier + ')');
    g.appendChild(hit); g.appendChild(line);
    g.addEventListener('click', function (ev) {
      ev.stopPropagation();
      returnFocus = g;
      selectEdge(e);
    });
    g.addEventListener('keydown', function (ev) {
      if (ev.key === 'Enter' || ev.key === ' ' || ev.key === 'Spacebar') {
        ev.preventDefault();
        returnFocus = g;
        selectEdge(e);
      }
    });
    wiresEl.appendChild(g);
    edgeEls[e.id] = g;
    g.addEventListener('pointerenter', function (ev) { if (ev.pointerType === 'touch') return; setWireHover(e, true); });
    g.addEventListener('pointerleave', function (ev) { if (ev.pointerType === 'touch') return; setWireHover(e, false); });

    if (e.labelPos && e.label) {
      var lab = document.createElement('span');
      lab.className = 'elabel elabel--' + e.orientation + ' elabel--' + e.tier;
      lab.style.left = e.labelPos.x + 'px';
      lab.style.top = e.labelPos.y + 'px';
      lab.textContent = e.label;
      lab.setAttribute('data-elabel', e.id);
      lab.setAttribute('title', (compInfo.get(e.from) || {}).label + ' → ' + (compInfo.get(e.to) || {}).label + '：' + e.label);
      lab.addEventListener('click', function (ev) {
        ev.stopPropagation();
        var target = edgeById.get(e.id);
        if (target) { returnFocus = lab; selectEdge(target); }
      });
      labelsEl.appendChild(lab);
      labelEls[e.id] = lab;
      lab.addEventListener('pointerenter', function (ev) { if (ev.pointerType === 'touch') return; setWireHover(e, true); });
      lab.addEventListener('pointerleave', function (ev) { if (ev.pointerType === 'touch') return; setWireHover(e, false); });
    }
  });

  /* ---- 経路線の双方向ホバー連動（線 ⇔ 反応名ラベル ⇔ 両端ノード） ---- */
  function edgeMarkerUrl(e) {
    return 'url(#arrow-' + (e.tier === 'primary' ? 'primary' : 'secondary') + ')';
  }
  /* 現在のホバー状態を正確に追跡する（clearAllHover の完全ガード用） */
  var hoveredEdgeId = null;
  var hoveredFocusKey = null;
  var hoveredFocusGroup = null;
  var hoveredFocusPill = null;
  function setWireHover(e, on) {
    if (on && hoveredEdgeId && hoveredEdgeId !== e.id) {
      var prevEdge = edgeById.get(hoveredEdgeId);
      if (prevEdge) setWireHover(prevEdge, false);
    }
    hoveredEdgeId = on ? e.id : (hoveredEdgeId === e.id ? null : hoveredEdgeId);
    var g = edgeEls[e.id];
    if (g) {
      g.classList.toggle('is-hover', on);
      var line = g.querySelector('.wire__line');
      var nextMarker = on ? 'url(#arr-hover)' : edgeMarkerUrl(e);
      if (line && line.getAttribute('marker-end') !== nextMarker) line.setAttribute('marker-end', nextMarker);
    }
    var lab = labelEls[e.id];
    if (lab) lab.classList.toggle('is-hover', on);
    [e.from, e.to].forEach(function (nid) {
      var ref = nodeEls[nid];
      if (ref) ref.el.classList.toggle('is-edge-hover', on);
    });
  }
  function setFocusHover(group, on) {
    if (!group) return;
    var partner = group.getAttribute('data-focus-partner');
    var key = partner || 'focus-route';
    /* 別の経路線ホバーが残っていれば先に外す（追跡を正確に保つ） */
    if (on && hoveredFocusGroup && hoveredFocusGroup !== group) setFocusHover(hoveredFocusGroup, false);
    if (on && hoveredFocusKey) hoveredFocusKey = null;
    hoveredFocusKey = on ? key : (hoveredFocusKey === key ? null : hoveredFocusKey);
    hoveredFocusGroup = on ? group : (hoveredFocusGroup === group ? null : hoveredFocusGroup);
    group.classList.toggle('is-hover', on);
    if (focusLabelsEl) {
      Array.prototype.forEach.call(focusLabelsEl.querySelectorAll('.focus-pill'), function (p) {
        if (p.getAttribute('data-focus-partner') === partner) p.classList.toggle('is-hover', on);
      });
    }
    if (partner && nodeEls[partner]) nodeEls[partner].el.classList.toggle('is-edge-hover', on);
    if (state.selectedId && nodeEls[state.selectedId]) nodeEls[state.selectedId].el.classList.toggle('is-edge-hover', on);
  }
  function setPillHover(pill, on) {
    if (!pill) return;
    var partner = pill.getAttribute('data-focus-partner');
    var key = partner || 'focus-pill';
    if (on && hoveredFocusPill && hoveredFocusPill !== pill) setPillHover(hoveredFocusPill, false);
    hoveredFocusKey = on ? key : (hoveredFocusKey === key ? null : hoveredFocusKey);
    hoveredFocusPill = on ? pill : (hoveredFocusPill === pill ? null : hoveredFocusPill);
    pill.classList.toggle('is-hover', on);
    if (focusRoutesEl) {
      Array.prototype.forEach.call(focusRoutesEl.querySelectorAll('.focus-route-group'), function (g) {
        if (g.getAttribute('data-focus-partner') === partner) g.classList.toggle('is-hover', on);
      });
    }
    if (partner && nodeEls[partner]) nodeEls[partner].el.classList.toggle('is-edge-hover', on);
    if (state.selectedId && nodeEls[state.selectedId]) nodeEls[state.selectedId].el.classList.toggle('is-edge-hover', on);
  }
  /* ズーム・パン開始やホバー解除で状態を必ずリセットする。
   * ホバーが無ければ即リターンし、ある場合も実際にホバーしていた 1 本（と対応ラベル・両端ノード）だけを解除する。
   * これによりピンチ／パン中の毎フレーム呼び出しで全エッジの marker-end を書き換える全面再ペイントを無くす。 */
  function clearAllHover() {
    if (!hoveredEdgeId && !hoveredFocusKey) return;
    if (hoveredEdgeId) {
      var hoveredEdge = edgeById.get(hoveredEdgeId);
      if (hoveredEdge) setWireHover(hoveredEdge, false);
      hoveredEdgeId = null;
    }
    if (hoveredFocusKey) {
      var focusGroup = hoveredFocusGroup;
      var focusPill = hoveredFocusPill;
      hoveredFocusKey = null;
      hoveredFocusGroup = null;
      hoveredFocusPill = null;
      if (focusGroup) setFocusHover(focusGroup, false);
      if (focusPill) setPillHover(focusPill, false);
    }
  }

  /* ------------------------------------------------------------------
   * ジャンプチップ（ノード直下の方向付き接続サマリーピル）
   * 80 件のチップデータはそのまま保持し、描画だけを 1 ノード最大 2 個へ集約する。
   * - 入口ピル（direction === 'in'）: 青系破線
   * - 出口・他経路ピル（それ以外）: オレンジ系
   * 文字は省略せず、収まらない場合は件数表現＋ツールチップで全文を示す。
   * ------------------------------------------------------------------ */
  var reactionTypeById = Object.create(null);
  if (DATA && Array.isArray(DATA.reactions)) {
    DATA.reactions.forEach(function (r) { reactionTypeById[r.id] = r.typeLabel || r.type || ''; });
  }
  if (A && Array.isArray(A.reactions)) {
    A.reactions.forEach(function (r) { reactionTypeById[r.id] = r.typeLabel || r.type || ''; });
  }
  MAP.chips.forEach(function (c) {
    (chipsByOwner[c.from] || (chipsByOwner[c.from] = [])).push(c);
  });

  var CHIP_PILL_NAME_MAX = 10;

  function chipPartnerId(c) { return c.targetId || null; }
  function chipPartnerIsland(c) {
    var tgt = chipPartnerId(c) ? nodeById.get(c.targetId) : null;
    return (tgt && tgt.island) || c.targetIsland || null;
  }
  function chipPartnerLabel(c) {
    if (!c.targetId) return 'アミノ酸類';
    var ci = compInfo.get(c.targetId);
    return ci ? (ci.label || ci.name || c.targetId) : c.targetId;
  }
  function uniqueChipIslands(list) {
    var seen = Object.create(null), out = [];
    list.forEach(function (c) {
      var isl = chipPartnerIsland(c);
      if (!isl || seen[isl]) return;
      seen[isl] = true;
      out.push(isl);
    });
    return out;
  }
  function chipIslandDot(isl) {
    var dot = document.createElement('span');
    dot.className = 'chip__no chip__no--' + isl;
    dot.setAttribute('aria-hidden', 'true');
    dot.textContent = islandNo(isl);
    return dot;
  }

  /* ピル全体のツールチップ（相手・反応名を省略せずに列挙する） */
  function chipPillTitle(ownerId, dir, list) {
    var owner = compInfo.get(ownerId);
    var ownerLabel = owner ? (owner.name || owner.label) : ownerId;
    var detail = list.map(function (c) {
      var isl = chipPartnerIsland(c);
      var rx = (c.reactionIds || []).map(function (rid) { return reactionTypeById[rid]; }).filter(Boolean);
      return (dir === 'in' ? '← ' : '→ ') + (isl ? islandNo(isl) + ' ' : '') +
        chipPartnerLabel(c) + (rx.length ? '（' + rx.join('・') + '）' : '');
    });
    var head = dir === 'in'
      ? ownerLabel + 'への入口（' + list.length + '件）'
      : ownerLabel + 'から他への経路（' + list.length + '件）';
    return head + '：' + detail.join('／');
  }

  function buildChipPill(ownerId, dir, list) {
    var el = document.createElement('button');
    el.type = 'button';
    el.className = 'chip-pill chip-pill--' + dir;
    el.setAttribute('data-chip-owner', ownerId);
    el.setAttribute('data-chip-dir', dir);

    var arrow = document.createElement('span');
    arrow.className = 'chip-pill__arrow';
    arrow.setAttribute('aria-hidden', 'true');
    arrow.textContent = dir === 'in' ? '↙' : '↗';
    el.appendChild(arrow);

    var txt = document.createElement('span');
    txt.className = 'chip-pill__text';

    if (list.length === 1) {
      var c = list[0];
      var isl = chipPartnerIsland(c);
      var label = chipPartnerLabel(c);
      var no = isl ? islandNo(isl) : '';
      if (label.length > CHIP_PILL_NAME_MAX) {
        // 長い相手名はぶつ切りにせず、方向と件数で示してツールチップに全文を残す
        txt.textContent = dir === 'in' ? no + 'から 1件' : no + 'へ 1件';
      } else {
        txt.textContent = dir === 'in' ? no + label + 'から' : no + label;
      }
    } else {
      txt.textContent = dir === 'in' ? '入口 ' + list.length + '件' : '他経路 ' + list.length + '件';
    }
    el.appendChild(txt);

    if (list.length > 1) {
      uniqueChipIslands(list).forEach(function (i) { el.appendChild(chipIslandDot(i)); });
    }

    var title = chipPillTitle(ownerId, dir, list);
    el.title = title;
    el.setAttribute('aria-label', title);
    el.addEventListener('click', function (ev) {
      ev.stopPropagation();
      returnFocus = el;
      // まずつながり全体（隠れていた経路線と関連物質）を強調して俯瞰表示する
      selectNode(ownerId);
    });
    return el;
  }

  Object.keys(chipsByOwner).forEach(function (ownerId) {
    var n = nodeById.get(ownerId);
    if (!n) return;
    var list = chipsByOwner[ownerId];
    var group = document.createElement('div');
    group.className = 'chip-group';
    group.setAttribute('data-chip-group', ownerId);
    group.style.left = n.x + 'px';
    group.style.top = (n.y + n.h + 4) + 'px';
    group.style.width = n.w + 'px';
    [['in', function (c) { return c.direction === 'in'; }],
      ['out', function (c) { return c.direction !== 'in'; }]].forEach(function (pair) {
      var dir = pair[0];
      var members = list.filter(pair[1]);
      if (!members.length) return;
      var pill = buildChipPill(ownerId, dir, members);
      group.appendChild(pill);
      chipPillEls[ownerId + ':' + dir] = { el: pill, ownerId: ownerId, dir: dir, chips: members };
    });
    chipsEl.appendChild(group);
    chipGroupEls[ownerId] = group;
  });

  function chipTitle(c) {
    var tgt = c.targetId ? compInfo.get(c.targetId) : null;
    var name = tgt ? (tgt.name || tgt.label) : 'アミノ酸類';
    var rx = c.reactionIds.map(function (rid) {
      var r = normalReactionById[rid] || academicReactionById[rid];
      return r ? (r.typeLabel || r.type) : '';
    }).filter(Boolean);
    var rxText = rx.length ? '（' + rx.join('・') + '）' : '';
    if (!c.targetIsland) return name + rxText;
    var verb = c.direction === 'in' ? ' から移動：' : ' へ移動：';
    return islandNo(c.targetIsland) + ' ' + islandTitle(c.targetIsland) + verb + name + rxText;
  }

  function activateChip(c) {
    if (c.targetId && nodeById.has(c.targetId)) {
      jumpToNode(c.targetId, { fromId: c.from, viaChip: c });
    } else {
      selectChip(c);
    }
  }

  /* ------------------------------------------------------------------
   * 特別図（官能基変換の一般図 / 芳香族の反応経路(簡易版)）
   * ------------------------------------------------------------------ */
  function svgNode(tag, attrs) {
    var node = document.createElementNS(SVG_NS, tag);
    if (attrs) Object.keys(attrs).forEach(function (k) { node.setAttribute(k, attrs[k]); });
    return node;
  }

  function buildSpecialMaps() {
    if (!specialSvg) return;
    if (DATA && DATA.classMap) {
      DATA.classMap.nodes.forEach(function (n) { classNodeById[n.id] = n; });
      DATA.classMap.edges.forEach(function (e) { classEdgeById[e.id] = e; });
    }
    if (DATA && DATA.aromaticMap) {
      DATA.aromaticMap.nodes.forEach(function (n) { aromaticNodeById[n.id] = n; });
      DATA.aromaticMap.edges.forEach(function (e) { aromaticEdgeById[e.id] = e; });
    }
    var cm = DATA && DATA.classMap;
    var am = DATA && DATA.aromaticMap;
    if (!cm && !am) { specialSvg.style.display = 'none'; return; }

    var cmFrame = cm ? cm.frame : null;
    var amFrame = am ? am.frame : null;
    var gap = 60;
    var classX = 0;
    var aromX = cmFrame ? cmFrame.w + gap : 0;
    var bandW = aromX + (amFrame ? amFrame.w : 0);
    var classH = cmFrame ? cmFrame.h * CLASS_DISPLAY_SCALE_Y : 0;
    var bandH = Math.max(classH, amFrame ? amFrame.h : 0) + 24;
    specialSvg.setAttribute('width', bandW);
    specialSvg.setAttribute('height', bandH);
    specialSvg.style.width = bandW + 'px';
    specialSvg.style.height = bandH + 'px';
    specialSvg.style.top = bandTop + 'px';
    extendedWorldH = bandTop + bandH;
    // 一般図＋芳香族図の帯幅もワールド幅として追跡し、パンの境界計算に使う
    extendedWorldW = Math.max(MAP.meta.worldW, bandW);

    if (cm && cmFrame) {
      specialLayout['class'] = { x: classX, y: bandTop, w: cmFrame.w, h: classH };
      specialSvg.appendChild(buildClassMap(cm, classX, 0));
    }
    if (am && amFrame) {
      specialLayout.aromatic = { x: aromX, y: bandTop, w: amFrame.w, h: amFrame.h };
      specialSvg.appendChild(buildAromaticMap(am, aromX, 0));
    }
    renderAcademicOverlay(null);
  }

  function captionBox(frame, ox, oy, title, note, width) {
    var g = svgNode('g', { 'aria-hidden': 'true' });
    g.appendChild(svgNode('rect', {
      class: 'classmap__caption-box', x: frame.x + 28, y: frame.y + 24,
      width: width, height: 40, rx: 8
    }));
    var t = svgNode('text', { class: 'classmap__caption-title', x: frame.x + 36, y: frame.y + 40 });
    t.textContent = title;
    g.appendChild(t);
    var n = svgNode('text', { class: 'classmap__caption-note', x: frame.x + 36, y: frame.y + 56 });
    n.textContent = note;
    g.appendChild(n);
    return g;
  }

  /* 一般図は正本（class-map.json）の座標契約を変えず、表示時だけ縦方向へ拡張する。
   * ノードを 40px から 90px へ高くし、Y 座標・フレーム高・エッジ折れ点・ラベル Y を
   * 同じ倍率でスケーリングすることで、全ノード・エッジ・ラベルが重ならないまま
   * 一般構造式を描く余地を確保する。 */
  var CLASS_DISPLAY_SCALE_Y = 1.62;
  var CLASS_DISPLAY_NODE_H = 90;
  function classDisplayY(y, frame) { return frame.y + (y - frame.y) * CLASS_DISPLAY_SCALE_Y; }

  function buildClassMap(md, ox, oy) {
    var frame = md.frame;
    var viewFrame = { x: frame.x, y: frame.y, w: frame.w, h: frame.h * CLASS_DISPLAY_SCALE_Y };
    var viewNodes = Object.create(null);
    md.nodes.forEach(function (n) {
      viewNodes[n.id] = {
        id: n.id, name: n.name, structure: n.structure,
        x: n.x, y: classDisplayY(n.y, frame), w: n.w, h: CLASS_DISPLAY_NODE_H
      };
    });
    function viewEdge(e) {
      return {
        id: e.id, from: e.from, to: e.to,
        points: (e.points || []).map(function (p) { return [p[0], classDisplayY(p[1], frame)]; }),
        labelPos: {
          x: e.labelPos.x, y: classDisplayY(e.labelPos.y, frame), anchor: e.labelPos.anchor
        },
        label: e.label, conditions: e.conditions
      };
    }
    var layer = svgNode('g', {
      class: 'classmap',
      'aria-label': md.title,
      transform: 'translate(' + (ox - frame.x) + ',' + (oy - frame.y) + ')'
    });
    layer.appendChild(svgNode('rect', {
      class: 'classmap__frame', x: viewFrame.x, y: viewFrame.y,
      width: viewFrame.w, height: viewFrame.h, rx: 18, 'aria-hidden': 'true'
    }));
    layer.appendChild(captionBox(frame, ox, oy, md.title, md.note, 250));

    var edgeLayer = svgNode('g', { class: 'classmap__edges' });
    var connectors = md.edges.map(function (e) {
      var ve = viewEdge(e);
      return { e: e, ve: ve, cc: Core.classConnector(ve, { nodeById: viewNodes }) };
    });
    Core.enforcePaintClearance(connectors.map(function (item) { return item.cc; }));
    connectors.forEach(function (item) {
      var e = item.e;
      var ve = item.ve;
      var cc = item.cc;
      var d = Core.routePath(cc.shaft || cc.points, [], []);
      var group = svgNode('g', {
        class: 'classmap__edge-group',
        role: 'button', tabindex: '0',
        'aria-label': (classNodeById[e.from] || {}).name + ' から ' + (classNodeById[e.to] || {}).name +
          ' への' + e.label + '、条件 ' + e.conditions
      });
      group.appendChild(svgNode('path', { class: 'classmap__edge-hit', d: d }));
      group.appendChild(svgNode('path', { class: 'classmap__edge', d: d, 'data-from': e.from, 'data-to': e.to }));
      if (cc.arrowHead) group.appendChild(svgNode('path', { class: 'classmap__arrowhead', d: Core.arrowHeadPath(cc.arrowHead) }));
      var pos = ve.labelPos;
      var label = svgNode('text', { class: 'classmap__label', x: pos.x, y: pos.y, 'text-anchor': pos.anchor });
      var first = svgNode('tspan', { x: pos.x, y: pos.y });
      first.textContent = e.label;
      label.appendChild(first);
      if (e.conditions) {
        var second = svgNode('tspan', { x: pos.x, y: pos.y + 12 });
        second.textContent = e.conditions;
        label.appendChild(second);
      }
      group.appendChild(label);
      bindSpecialOpen(group, 'class-edge', e.id);
      edgeLayer.appendChild(group);
      classEdgeEls[e.id] = group;
    });

    var nodeLayer = svgNode('g', { class: 'classmap__nodes' });
    md.nodes.forEach(function (n) {
      var vn = viewNodes[n.id];
      var g = svgNode('g', {
        class: 'classmap__node-group', role: 'button', tabindex: '0',
        'aria-label': n.name + '。' + n.summary + '。' + n.scope
      });
      g.appendChild(svgNode('rect', {
        class: 'classmap__node-box', x: vn.x, y: vn.y, width: vn.w, height: vn.h, rx: 9
      }));
      // 上部に一般構造式、下部に分類名を置く
      g.appendChild(nestedStructureGroup(n.structure, n.name,
        'classmap__struct rp-classmap__struct rp-struct-svg',
        { x: vn.x + 6, y: vn.y + 4, w: vn.w - 12, h: vn.h - 24 }));
      var text = svgNode('text', {
        class: 'classmap__node-label', x: vn.x + vn.w / 2, y: vn.y + vn.h - 9, 'text-anchor': 'middle'
      });
      text.textContent = n.name;
      g.appendChild(text);
      // 低倍率では構造式を隠し、分類名を中央へ大きく出す
      var lodText = svgNode('text', {
        class: 'classmap__node-label classmap__node-label--lod',
        x: vn.x + vn.w / 2, y: vn.y + vn.h / 2 + 4, 'text-anchor': 'middle'
      });
      lodText.textContent = n.name;
      g.appendChild(lodText);
      bindSpecialOpen(g, 'class', n.id);
      nodeLayer.appendChild(g);
      classNodeEls[n.id] = g;
    });
    layer.appendChild(edgeLayer);
    layer.appendChild(nodeLayer);
    return layer;
  }

  function buildAromaticMap(md, ox, oy) {
    var frame = md.frame;
    var layer = svgNode('g', {
      class: 'aromap',
      'aria-label': md.title,
      transform: 'translate(' + (ox - frame.x) + ',' + (oy - frame.y) + ')'
    });
    layer.appendChild(svgNode('rect', {
      class: 'aromap__frame', x: frame.x, y: frame.y,
      width: frame.w, height: frame.h, rx: 18, 'aria-hidden': 'true'
    }));
    layer.appendChild(captionBox(frame, ox, oy, md.title, md.note, 330));

    var edgeLayer = svgNode('g', { class: 'aromap__edges' });
    var connectors = md.edges.map(function (e) {
      return {
        e: e,
        main: Core.classConnector(e, { nodeById: aromaticNodeById }),
        branch: e.branchPoints ? Core.aromaticBranchConnector(e, { nodeById: aromaticNodeById }) : null
      };
    });
    Core.enforcePaintClearance(connectors.map(function (item) { return item.main; })
      .concat(connectors.filter(function (item) { return item.branch; }).map(function (item) { return item.branch; })));
    connectors.forEach(function (item) {
      var e = item.e;
      var mainD = Core.routePath(item.main.shaft || item.main.points, [], []);
      var group = svgNode('g', {
        class: 'aromap__edge-group', role: 'button', tabindex: '0',
        'aria-label': '芳香族の変換 ' + (aromaticNodeById[e.from] || {}).name + ' から ' +
          (aromaticNodeById[e.to] || {}).name + '、' + e.label + '、条件 ' + e.conditions
      });
      group.appendChild(svgNode('path', { class: 'aromap__edge-hit', d: mainD }));
      group.appendChild(svgNode('path', { class: 'aromap__edge', d: mainD, 'data-from': e.from, 'data-to': e.to }));
      if (item.main.arrowHead) {
        group.appendChild(svgNode('path', { class: 'aromap__arrowhead', d: Core.arrowHeadPath(item.main.arrowHead) }));
      }
      if (item.branch) {
        var branchD = Core.routePath(item.branch.shaft || item.branch.points, [], []);
        group.appendChild(svgNode('path', { class: 'aromap__edge-hit', d: branchD }));
        group.appendChild(svgNode('path', { class: 'aromap__edge aromap__edge--branch', d: branchD, 'data-from': e.from, 'data-to': e.to }));
        if (e.junction) {
          group.appendChild(svgNode('circle', { class: 'aromap__junction', cx: e.junction[0], cy: e.junction[1], r: 3.4, 'aria-hidden': 'true' }));
        }
      }
      var pos = e.labelPos;
      var label = svgNode('text', { class: 'aromap__label', x: pos.x, y: pos.y, 'text-anchor': pos.anchor });
      var first = svgNode('tspan', { x: pos.x, y: pos.y });
      first.textContent = e.label;
      label.appendChild(first);
      if (e.conditions) {
        var second = svgNode('tspan', { x: pos.x, y: pos.y + 12 });
        second.textContent = e.conditions;
        label.appendChild(second);
      }
      group.appendChild(label);
      bindSpecialOpen(group, 'aromatic-edge', e.id);
      edgeLayer.appendChild(group);
      aromaticEdgeEls[e.id] = group;
    });

    var nodeLayer = svgNode('g', { class: 'aromap__nodes' });
    md.nodes.forEach(function (n) {
      var g = svgNode('g', {
        class: 'aromap__node-group', role: 'button', tabindex: '0',
        'aria-label': (n.label || n.name) + '。分子式 ' + n.formula + '。芳香族の反応経路(簡易版)の物質。'
      });
      g.appendChild(svgNode('rect', {
        class: 'aromap__node-box', x: n.x, y: n.y, width: n.w, height: n.h, rx: 9
      }));
      g.appendChild(aromaticStructureGroup(n));
      var nodeLabel = n.label || n.name;
      var fontSize = String(nodeLabel).length >= 12 ? 10 : 11;
      var text = svgNode('text', {
        class: 'aromap__node-label', x: n.x + n.w / 2, y: n.y + n.h - 10,
        'text-anchor': 'middle', 'font-size': fontSize
      });
      if (String(nodeLabel).length * fontSize > n.w - 12) {
        text.setAttribute('textLength', n.w - 12);
        text.setAttribute('lengthAdjust', 'spacingAndGlyphs');
      }
      text.textContent = nodeLabel;
      g.appendChild(text);
      // 低倍率では構造式を隠し、物質名を中央へ大きく出す
      var lodText = svgNode('text', {
        class: 'aromap__node-label aromap__node-label--lod',
        x: n.x + n.w / 2, y: n.y + n.h / 2 + 4, 'text-anchor': 'middle'
      });
      lodText.textContent = nodeLabel;
      g.appendChild(lodText);
      bindSpecialOpen(g, 'aromatic', n.id);
      nodeLayer.appendChild(g);
      aromaticNodeEls[n.id] = g;
    });
    layer.appendChild(edgeLayer);
    layer.appendChild(nodeLayer);
    return layer;
  }

  /* 特別図ノード用のネスト構造式（芳香族図・一般図で共用） */
  function nestedStructureGroup(structure, name, className, box) {
    var group = document.createElementNS(SVG_NS, 'svg');
    group.setAttribute('class', className);
    group.setAttribute('x', box.x);
    group.setAttribute('y', box.y);
    group.setAttribute('width', box.w);
    group.setAttribute('height', box.h);
    group.setAttribute('preserveAspectRatio', 'xMidYMid meet');
    group.setAttribute('aria-hidden', 'true');
    if (!SD || !structure) return group;
    var markup;
    try { markup = SD.renderStructure(structure, name); }
    catch (e) { return group; }
    var vb = /viewBox="([^"]+)"/.exec(markup);
    if (vb) group.setAttribute('viewBox', vb[1]);
    if (typeof DOMParser !== 'function') return group;
    if (!/xmlns\s*=/.test(markup)) markup = markup.replace(/<svg\b/, '<svg xmlns="' + SVG_NS + '"');
    try {
      var doc = new DOMParser().parseFromString(markup, 'image/svg+xml');
      var root = doc && doc.documentElement;
      if (!root || root.namespaceURI !== SVG_NS || root.getElementsByTagName('parsererror').length) return group;
      for (var i = 0; i < root.childNodes.length; i++) {
        group.appendChild(document.importNode(root.childNodes[i], true));
      }
      ensureSvgNamespace(group);
    } catch (e) { /* noop */ }
    return group;
  }

  function aromaticStructureGroup(n) {
    return nestedStructureGroup(n.structure, n.name,
      'aromap__struct rp-aromap__struct rp-struct-svg',
      { x: n.x + 6, y: n.y + 4, w: n.w - 12, h: n.h - 26 });
  }

  // 取り込んだ要素が SVG 名前空間でない場合は、同じ名前・属性・子要素で作り直す。
  function ensureSvgNamespace(root) {
    var items = root.querySelectorAll ? Array.prototype.slice.call(root.querySelectorAll('*')) : [];
    items.forEach(function (node) {
      if (node.namespaceURI === SVG_NS) return;
      var fixed = document.createElementNS(SVG_NS, node.nodeName);
      Array.prototype.slice.call(node.attributes || []).forEach(function (attr) {
        fixed.setAttribute(attr.name, attr.value);
      });
      while (node.firstChild) fixed.appendChild(node.firstChild);
      if (node.parentNode) node.parentNode.replaceChild(fixed, node);
    });
    return root;
  }

  function bindSpecialOpen(group, kind, id) {
    group.addEventListener('click', function (ev) {
      ev.stopPropagation();
      if (suppressTimer) return;
      returnFocus = group;
      selectSpecial(kind, id);
    });
    group.addEventListener('keydown', function (ev) {
      if (ev.key === 'Enter' || ev.key === ' ' || ev.key === 'Spacebar') {
        ev.preventDefault();
        returnFocus = group;
        selectSpecial(kind, id);
      }
    });
  }

  /* 特別図の選択強調（メイン 6 島と同じ is-selected / is-rel-in / is-rel-out / is-rel-both） */
  var specialPulseTimer = null;

  function specialNodeEls(kind) { return kind === 'class' || kind === 'class-edge' ? classNodeEls : aromaticNodeEls; }
  function specialEdgeEls(kind) { return kind === 'class' || kind === 'class-edge' ? classEdgeEls : aromaticEdgeEls; }
  function specialEdgeById(kind) { return kind === 'class' || kind === 'class-edge' ? classEdgeById : aromaticEdgeById; }

  function clearSpecialFocus() {
    if (specialSvg) {
      Array.prototype.forEach.call(specialSvg.querySelectorAll('.classmap, .aromap'), function (layer) {
        layer.classList.remove('has-focus');
      });
    }
    [classNodeEls, classEdgeEls, aromaticNodeEls, aromaticEdgeEls].forEach(function (map) {
      Object.keys(map).forEach(function (id) {
        map[id].classList.remove('is-active', 'is-selected', 'is-rel-in', 'is-rel-out', 'is-rel-both', 'is-arrived');
      });
    });
  }
  function clearSpecialSelection() { clearSpecialFocus(); }

  function pulseSpecialNode(el) {
    if (!el) return;
    el.classList.add('is-arrived');
    clearTimeout(specialPulseTimer);
    specialPulseTimer = setTimeout(function () { el.classList.remove('is-arrived'); }, 1400);
  }

  function selectSpecial(kind, id) {
    state.selectedKind = kind;
    state.selectedId = null;
    state.selectedEdge = id;
    state.showingAllRoutes = false;
    // メイン 6 島の選択・強調・フォーカスネットワーク・#routebar を必ずクリアする
    clearHighlight();
    clearFocusNetwork();
    clearSpecialFocus();
    var nodes = specialNodeEls(kind);
    var edges = specialEdgeEls(kind);
    var edgeById = specialEdgeById(kind);
    var layer = specialSvg ? specialSvg.querySelector(kind === 'class' || kind === 'class-edge' ? '.classmap' : '.aromap') : null;
    var inNodes = Object.create(null);
    var outNodes = Object.create(null);
    var markIn = function (nid) { if (nid) inNodes[nid] = true; };
    var markOut = function (nid) { if (nid) outNodes[nid] = true; };

    if (kind === 'class' || kind === 'aromatic') {
      if (nodes[id]) { nodes[id].classList.add('is-selected'); pulseSpecialNode(nodes[id]); }
      Object.keys(edges).forEach(function (eid) {
        var e = edgeById[eid];
        if (!e) return;
        var touchesCo = kind === 'aromatic' && e.coFrom === id;
        if (e.to === id || touchesCo) {
          edges[eid].classList.add('is-rel-in');
          markIn(e.from);
        } else if (e.from === id) {
          edges[eid].classList.add('is-rel-out');
          markOut(e.to);
        }
      });
    } else {
      if (edges[id]) edges[id].classList.add('is-selected');
      var se = edgeById[id];
      if (se) {
        markIn(se.from);
        if (se.coFrom) markIn(se.coFrom);
        markOut(se.to);
      }
    }

    Object.keys(nodes).forEach(function (nid) {
      if (inNodes[nid] && outNodes[nid]) nodes[nid].classList.add('is-rel-both');
      else if (inNodes[nid]) nodes[nid].classList.add('is-rel-in');
      else if (outNodes[nid]) nodes[nid].classList.add('is-rel-out');
    });
    if (layer) layer.classList.add('has-focus');
    openCard(kind, id);
  }

  function fitSpecialMap(kind) {
    var rect = specialLayout[kind === 'aromatic' ? 'aromatic' : 'class'];
    if (!rect) return;
    resetShowingAllRoutes();
    cancelAnim();
    animateTo(fitRect(rect.x - 12, rect.y - 12, rect.w + 24, rect.h + 24, 30), 340);
  }

  /* ------------------------------------------------------------------
   * アカデミックのオーバーレイ（紫の破線プレビュー）
   * ------------------------------------------------------------------ */
  function nodeCenter(id) {
    var n = nodeById.get(id);
    if (!n) return null;
    return { x: n.x + n.w / 2, y: n.y + n.h / 2 };
  }

  function renderAcademicOverlay(activeId) {
    if (!overlayEl) return;
    while (overlayEl.firstChild) overlayEl.removeChild(overlayEl.firstChild);
    if (state.displayMode !== 'academic' || !academicEnabled) return;
    overlayEl.setAttribute('width', MAP.meta.worldW);
    overlayEl.setAttribute('height', MAP.meta.worldH);
    overlayEl.setAttribute('viewBox', '0 0 ' + MAP.meta.worldW + ' ' + MAP.meta.worldH);
    academicReactions.forEach(function (r) {
      var pairs = [];
      (r.substrates || []).forEach(function (sid) {
        (r.products || []).forEach(function (pid) { pairs.push([sid, pid]); });
      });
      pairs.forEach(function (pair) {
        var a = nodeCenter(pair[0]);
        var b = nodeCenter(pair[1]);
        if (!a || !b) return;
        var line = document.createElementNS(SVG_NS, 'line');
        line.setAttribute('x1', a.x); line.setAttribute('y1', a.y);
        line.setAttribute('x2', b.x); line.setAttribute('y2', b.y);
        line.setAttribute('class', 'academic-line' + (activeId === r.id ? ' is-active' : ''));
        line.setAttribute('data-rid', r.id);
        overlayEl.appendChild(line);
      });
    });
  }

  /* ------------------------------------------------------------------
   * 表示モード / テーマ
   * ------------------------------------------------------------------ */
  function nodeVisible(n) { return state.mode === 'all' || n.tier === 'primary' || PRIMARY_EXTRA[n.id] === 1; }
  function applyModeVisibility() {
    var visible = new Set();
    MAP.nodes.forEach(function (n) {
      var ok = nodeVisible(n);
      nodeEls[n.id].el.classList.toggle('is-hidden', !ok);
      if (ok) visible.add(n.id);
    });
    MAP.edges.forEach(function (e) {
      var ok = visible.has(e.from) && visible.has(e.to);
      edgeEls[e.id].classList.toggle('is-hidden', !ok);
      if (labelEls[e.id]) labelEls[e.id].classList.toggle('is-hidden', !ok);
    });
    // 表示中ノードに紐づく接続ピルだけを表示する
    Object.keys(chipGroupEls).forEach(function (ownerId) {
      chipGroupEls[ownerId].classList.toggle('is-hidden', !visible.has(ownerId));
    });
    Array.prototype.forEach.call(document.querySelectorAll('[data-act^="mode-"]'), function (btn) {
      btn.classList.toggle('is-active', btn.dataset.act === 'mode-' + state.mode);
      btn.setAttribute('aria-pressed', String(btn.dataset.act === 'mode-' + state.mode));
    });
  }

  function setMode(mode, keepView) {
    state.mode = mode;
    resetShowingAllRoutes();
    applyModeVisibility();
    updateLOD();
    if (!keepView) fitAll();
  }

  function currentTheme() {
    if (typeof window.getGakusyuTheme === 'function') return window.getGakusyuTheme();
    var a = document.documentElement.getAttribute('data-theme');
    return a === 'pop' || a === 'forest' ? a : 'default';
  }
  function syncThemeButtons(t) {
    Array.prototype.forEach.call(document.querySelectorAll('[data-act^="theme-"]'), function (btn) {
      var on = btn.dataset.act === 'theme-' + t;
      btn.classList.toggle('is-active', on);
      btn.setAttribute('aria-pressed', String(on));
    });
  }
  function setTheme(t) {
    state.theme = t === 'pop' || t === 'forest' ? t : 'default';
    if (typeof window.setGakusyuTheme === 'function') window.setGakusyuTheme(state.theme);
    else document.documentElement.setAttribute('data-theme', state.theme);
    syncThemeButtons(state.theme);
  }

  /* ------------------------------------------------------------------
   * ビュー（パン・ズーム・仮想化）
   * ------------------------------------------------------------------ */
  /* transform の書き込みだけを行う（rAF 集約時にも使う）。
   * gesture 中は is-lod-min のトグルも行わず、DOM 変更をゼロにして 60fps を保つ。 */
  var lodMinState = null;
  var lastFocusInv = '';
  /* is-lod-min のヒステリシス: 縮小時は k < 0.32 で ON、拡大時は k > 0.36 で OFF（初期起動時は従来どおり 0.34 基準）。
   * LOD_SCALE 境界でのバタつきを防ぐ。 */
  function syncLodClass() {
    var isMin;
    if (lodMinState == null) {
      isMin = state.k < LOD_SCALE;
    } else if (lodMinState) {
      isMin = !(state.k > 0.36);
    } else {
      isMin = state.k < 0.32;
    }
    if (isMin !== lodMinState) {
      lodMinState = isMin;
      world.classList.toggle('is-lod-min', isMin);
    }
  }
  function writeTransform(isGesture) {
    /* tx / ty を整数丸めし、ズームアウト時の分数 px 振動（細線・枠のモアレ）を抑える */
    world.style.transform = 'translate(' + Math.round(state.tx) + 'px,' + Math.round(state.ty) + 'px) scale(' + state.k + ')';
    if (!isGesture) syncLodClass();
    /* 選択・フォーカス表示が無いときは --focus-inv / --focus-ui-inv の書込自体をスキップする */
    if (!world.classList.contains('has-focus')) return;
    // 反応名ピルは画面一定サイズ（俯瞰でも読める）。--focus-inv はラベル層だけに書く。
    var inv = String(Math.min(20, Math.max(1, 1 / (state.k || 1))));
    if (inv !== lastFocusInv && focusLabelsEl) {
      lastFocusInv = inv;
      focusLabelsEl.style.setProperty('--focus-inv', inv);
    }
    // 方向バッジは生成済みの要素にだけ、値が変わったときだけ書く。
    var uiInv = String(Math.min(2.2, Math.max(1, 0.42 / (state.k || 1))));
    for (var i = 0; i < focusDirEls.length; i++) {
      var badge = focusDirEls[i];
      if (!badge || badge.__uiInv === uiInv) continue;
      badge.__uiInv = uiInv;
      badge.style.setProperty('--focus-ui-inv', uiInv);
    }
  }

  /* stage の矩形は resize 時だけ測り直して使い回す */
  var stageRectCache = null;
  function measureStageRect() {
    stageRectCache = stage.getBoundingClientRect();
    return stageRectCache;
  }
  function cachedStageRect() {
    return stageRectCache || measureStageRect();
  }
  /* ピンチ／パン中に毎フレーム同期レイアウトを起こさないためのキャッシュ矩形 */
  function getStageRect() {
    return cachedStageRect();
  }

  var transformRaf = null;
  var zoomSettleTimer = null;

  /* 未完了の settle 確定を取り消す（ジェスチャー再開・新規操作開始時に必ず呼ぶ） */
  function cancelZoomSettle() {
    if (zoomSettleTimer) { clearTimeout(zoomSettleTimer); zoomSettleTimer = null; }
  }

  /* ズーム・パン停止後に LOD・バッジ・is-lod-min を 1 回だけ確定する */
  function scheduleZoomSettle() {
    if (zoomSettleTimer) clearTimeout(zoomSettleTimer);
    zoomSettleTimer = setTimeout(function () {
      zoomSettleTimer = null;
      world.classList.remove('is-moving');
      syncLodClass();
      updateLOD();
      scheduleViewBadge(true);
    }, 140);
  }

  function applyTransform(opts) {
    if (opts && opts.gesture) {
      /* 前のジェスチャーの settle 確定が割り込まないよう、開始時に必ずキャンセルする */
      cancelZoomSettle();
      // ジェスチャー中は transform を rAF 1 回に集約（毎 move の同期書き込みを避ける）
      /* is-moving の重複付与を避け、パン・ピンチ中の class 属性 Mutation を 0 にする */
      if (!world.classList.contains('is-moving')) world.classList.add('is-moving');
      clearAllHover();
      if (transformRaf == null) {
        transformRaf = requestAnimationFrame(function () {
          transformRaf = null;
          writeTransform(true);
        });
      }
      // ズーム中の updateLOD（DOM 書き換え）は行わず、停止後の確定に任せる
      scheduleViewBadge(!!opts.settle);
      return;
    }
    if (transformRaf != null) { cancelAnimationFrame(transformRaf); transformRaf = null; }
    if (zoomSettleTimer) { clearTimeout(zoomSettleTimer); zoomSettleTimer = null; }
    world.classList.remove('is-moving');
    writeTransform(false);
    syncLodClass();
    updateLOD();
    scheduleViewBadge(true);
  }

  var specialOffscreen = null;
  function updateLOD() {
    var rect = cachedStageRect();
    /* 構造式の表示可否は is-lod-min のヒステリシス状態に合わせ、境界での出没バタつきを防ぐ */
    var showSvg = lodMinState == null ? state.k >= LOD_SCALE : !lodMinState;
    var x0 = (-state.tx) / state.k - VIEW_MARGIN;
    var y0 = (-state.ty) / state.k - VIEW_MARGIN;
    var x1 = (rect.width - state.tx) / state.k + VIEW_MARGIN;
    var y1 = (rect.height - state.ty) / state.k + VIEW_MARGIN;
    /* 特別図のオフスクリーン判定は画面基準マージン（240px 相当をワールド座標へ換算）＋ヒステリシスで行う。
     * ズームアウト時は 240 ワールド単位では画面端近くで出没がバタつくため、表示中はさらに余裕を持たせる。 */
    var specialMargin = Math.max(VIEW_MARGIN, Math.round(240 / Math.max(state.k, MIN_K)));
    if (specialOffscreen === false) specialMargin = Math.round(specialMargin * 1.5);
    var sx0 = (-state.tx) / state.k - specialMargin;
    var sy0 = (-state.ty) / state.k - specialMargin;
    var sx1 = (rect.width - state.tx) / state.k + specialMargin;
    var sy1 = (rect.height - state.ty) / state.k + specialMargin;
    MAP.nodes.forEach(function (n) {
      var ref = nodeEls[n.id];
      if (!ref) return;
      var visible = nodeVisible(n);
      var inView = visible && showSvg && n.x + n.w >= x0 && n.x <= x1 && n.y + n.h >= y0 && n.y <= y1;
      ref.inView = inView;
      if (inView) {
        // 高解像度ビットマップが用意できていれば <img class="oc-img">、無ければ SVG で仮表示する
        var entry = ocBitmapCache[bitmapKey(n.id)];
        if (entry) {
          applyNodeBitmap(ref, entry);
        } else {
          if (!ref.svgMounted) {
            ref.fig.innerHTML = getSvg(n.id, n.name);
            ref.svgMounted = true;
            ref.bitmapUrl = null;
          }
          requestNodeBitmap(n.id);
        }
        if (ref.emptyState !== false) {
          ref.emptyState = false;
          ref.fig.classList.remove('is-empty');
        }
      } else if (ref.emptyState !== true) {
        ref.emptyState = true;
        ref.fig.classList.add('is-empty');
      }
    });
    // 画面外の特別図は描画をスキップする（1,032 要素の負荷を避ける）
    if (specialSvg) {
      var off = !(specialLayout['class'] || specialLayout.aromatic) ||
        (bandTop > sy1) ||
        (bandTop + (extendedWorldH - bandTop) < sy0) ||
        (extendedWorldW < sx0) || (0 > sx1);
      if (off !== specialOffscreen) {
        specialOffscreen = off;
        specialSvg.classList.toggle('is-offscreen', off);
      }
    }
  }

  /* 純粋な座標クランプ。
   * 地図が画面内に keep（最低 120px または地図の半分）だけ残っていれば、
   * ユーザーが置いた位置をそのまま保持する。全画面表示だからと中央へ引き戻さない。
   * rightPad はデスクトップの詳細カード（372 + 28 = 400px）を避けて右端を左へ寄せる余裕。 */
  function clampWithin(k, tx, ty, rect, worldW, worldH) {
    var w = worldW * k;
    var h = worldH * k;
    var keep = Math.min(120, w * 0.5);
    var keepH = Math.min(120, h * 0.5);
    var rightPad = (window.innerWidth > 760) ? 400 : 0;
    var minTx = Math.min(keep - w, (rect.width - rightPad) - w);
    var maxTx = rect.width - keep;
    var minTy = keepH - h;
    var maxTy = rect.height - keepH;
    if (minTx > maxTx) { var t = (minTx + maxTx) / 2; minTx = t; maxTx = t; }
    if (minTy > maxTy) { var u = (minTy + maxTy) / 2; minTy = u; maxTy = u; }
    return {
      k: k,
      tx: Math.max(minTx, Math.min(maxTx, tx)),
      ty: Math.max(minTy, Math.min(maxTy, ty))
    };
  }

  /* 現在のビューをワールド寸法（特別図の帯を含む）で丸める */
  function clampCoords(k, tx, ty, rectOverride) {
    var rect = rectOverride || cachedStageRect();
    var worldW = Math.max(MAP.meta.worldW, extendedWorldW);
    var worldH = Math.max(MAP.meta.worldH, extendedWorldH);
    return clampWithin(k, tx, ty, rect, worldW, worldH);
  }

  function clampView() {
    var c = clampCoords(state.k, state.tx, state.ty);
    state.k = c.k; state.tx = c.tx; state.ty = c.ty;
  }

  function fitRect(x, y, w, h, pad) {
    pad = pad || 48;
    var rect = cachedStageRect();
    var k = Math.min((rect.width - pad * 2) / w, (rect.height - pad * 2) / h);
    k = Math.max(MIN_K, Math.min(MAX_K, k));
    return { k: k, tx: rect.width / 2 - (x + w / 2) * k, ty: rect.height / 2 - (y + h / 2) * k };
  }

  var anim = null;
  function cancelAnim() {
    if (anim) { cancelAnimationFrame(anim); anim = null; }
  }
  function prefersReduce() {
    return !!(reduceQuery && reduceQuery.matches);
  }
  function animateTo(target, ms) {
    cancelAnim();
    cancelZoomSettle();
    // 補間の前に目標値を丸めておく（完了フレームでのガクッとした引き戻しを無くす）
    var dest = clampCoords(target.k, target.tx, target.ty);
    if (prefersReduce()) {
      state.k = dest.k; state.tx = dest.tx; state.ty = dest.ty;
      applyTransform();
      return;
    }
    var from = { k: state.k, tx: state.tx, ty: state.ty };
    var t0 = performance.now();
    ms = ms || 280;
    world.classList.add('is-moving');
    clearAllHover();
    function step(now) {
      var p = Math.min(1, (now - t0) / ms);
      var e = p < 0.5 ? 2 * p * p : -1 + (4 - 2 * p) * p;
      state.k = from.k + (dest.k - from.k) * e;
      state.tx = from.tx + (dest.tx - from.tx) * e;
      state.ty = from.ty + (dest.ty - from.ty) * e;
      // アニメ中の毎フレームは transform だけ書く（LOD は完了時に 1 回）
      writeTransform(true);
      if (p < 1) anim = requestAnimationFrame(step);
      else { anim = null; applyTransform(); }
    }
    anim = requestAnimationFrame(step);
  }

  function fitAll() {
    resetShowingAllRoutes();
    animateTo(fitRect(0, 0, MAP.meta.worldW, MAP.meta.worldH, 56));
  }
  function fitIsland(id) {
    var isl = islandById.get(id);
    if (!isl) return;
    resetShowingAllRoutes();
    animateTo(fitRect(isl.x - 20, isl.y - 20, isl.w + 40, isl.h + 40, 30));
  }

  /* カード幅（372px）に隠れないよう、デスクトップでは残り領域の中央へ寄せる。
   * モバイルでは下に開いているカードの高さを差し引き、上側の可視領域中央へ寄せる。 */
  function stageCenter(cardOpen) {
    var rect = cachedStageRect();
    var rightReserve = 0;
    var bottomReserve = 0;
    if (window.innerWidth > 760) rightReserve = 372 + 28;
    else if (cardOpen && cardEl && !cardEl.hidden) bottomReserve = cardEl.offsetHeight + 16;
    var cx = Math.max(120, (rect.width - rightReserve) / 2);
    var cy = Math.max(80, (rect.height - bottomReserve) / 2);
    return { cx: cx, cy: cy, width: rect.width, height: rect.height };
  }

  function focusNode(id, opts) {
    var n = nodeById.get(id);
    if (!n) return;
    if (state.mode === 'primary' && !nodeVisible(n)) setMode('all', true);
    opts = opts || {};
    // 物質を選ぶだけでは自動ズームアウトしない。
    // 移動を伴う操作（検索・他島ジャンプ・初期フォーカス）は現在の倍率のまま中央へ寄せる。
    if (opts.center) {
      var kc = Math.max(MIN_K, Math.min(MAX_K, state.k));
      var cc = stageCenter(true);
      animateTo({ k: kc, tx: cc.cx - (n.x + n.w / 2) * kc, ty: cc.cy - (n.y + n.h / 2) * kc }, 320);
    } else if (opts.fitNetwork === false) {
      // 「この物質へズーム」「選択物質に戻る」は、カードを避けた可視領域の中央でくっきり見せる。
      var k = Math.max(0.62, Math.min(1.1, state.k));
      var c = stageCenter(true);
      animateTo({ k: k, tx: c.cx - (n.x + n.w / 2) * k, ty: c.cy - (n.y + n.h / 2) * k }, 320);
    }
    selectNode(id, opts);
  }

  /* ------------------------------------------------------------------
   * 他島ジャンプ（対象へフォーカス移動して到着を強調する）
   * ------------------------------------------------------------------ */
  var pulseTimer = null;

  function pulseNode(id) {
    Object.keys(nodeEls).forEach(function (key) { nodeEls[key].el.classList.remove('is-arrived'); });
    var ref = nodeEls[id];
    if (!ref) return;
    ref.el.classList.add('is-arrived');
    clearTimeout(pulseTimer);
    pulseTimer = setTimeout(function () { ref.el.classList.remove('is-arrived'); }, 1400);
  }

  function jumpToNode(id, opts) {
    opts = opts || {};
    var n = nodeById.get(id);
    if (!n) return;
    if (state.mode === 'primary' && !nodeVisible(n)) setMode('all', true);
    // 別の島の物質へ移動する操作は、現在の倍率を保ったまま対象を中央へ寄せる（ズームアウトはしない）
    opts.center = true;
    focusNode(id, opts);
    pulseNode(id);
  }

  /* 右下の現在位置＋拡大率バッジ / 島チップのアクティブ同期 */
  var viewTick = null;
  var viewLiveWanted = false;
  var VIEW_BADGE_MS = 100;
  function scheduleViewBadge(live) {
    if (live) viewLiveWanted = true;
    if (viewTick) return;
    viewTick = setTimeout(function () {
      viewTick = null;
      var want = viewLiveWanted;
      viewLiveWanted = false;
      updateViewBadge(want);
    }, VIEW_BADGE_MS);
  }
  function updateViewBadge(live) {
    var rect = cachedStageRect();
    var wx = (rect.width / 2 - state.tx) / state.k;
    var wy = (rect.height / 2 - state.ty) / state.k;
    var found = null;
    for (var i = 0; i < MAP.islands.length; i++) {
      var isl = MAP.islands[i];
      if (wx >= isl.x && wx <= isl.x + isl.w && wy >= isl.y && wy <= isl.y + isl.h) { found = isl; break; }
    }
    var special = null;
    var specialKind = null;
    if (specialLayout['class'] && wy >= bandTop && wy <= bandTop + specialLayout['class'].h &&
        wx >= specialLayout['class'].x && wx <= specialLayout['class'].x + specialLayout['class'].w) {
      special = '官能基変換の一般図';
      specialKind = 'class';
    } else if (specialLayout.aromatic && wy >= bandTop && wy <= bandTop + specialLayout.aromatic.h &&
        wx >= specialLayout.aromatic.x && wx <= specialLayout.aromatic.x + specialLayout.aromatic.w) {
      special = '芳香族の反応経路(簡易版)';
      specialKind = 'aromatic';
    }
    var pct = Math.round(state.k * 100);
    var label = special ? special + '（' + pct + '%）'
      : found ? islandNo(found.id) + ' ' + found.title + '（' + pct + '%）'
        : '全体表示（' + pct + '%）';
    if (viewbadgeEl && viewbadgeEl.textContent !== label) viewbadgeEl.textContent = label;
    syncIslandActive(found ? found.id : null, specialKind);
    updatePositionInfo(label, special, found, pct, live);
  }

  function updatePositionInfo(label, special, found, pct, live) {
    if (!positionFull) return;
    var sel = null;
    if (state.selectedKind === 'compound' && state.selectedId) {
      var ci = compInfo.get(state.selectedId);
      if (ci) sel = '物質: ' + ci.name;
    } else if (state.selectedEdge) {
      var r = findReaction(state.selectedId || state.selectedEdge);
      if (r) sel = '反応: ' + (r.typeLabel || r.type);
    }
    if (!sel && state.selectedKind === 'class-edge') {
      var ce = classEdgeById[state.selectedEdge]; if (ce) sel = '一般図の変換: ' + ce.label;
    }
    if (!sel && state.selectedKind === 'aromatic') {
      var an = aromaticNodeById[state.selectedId]; if (an) sel = '芳香族: ' + (an.label || an.name);
    }
    var detail = pct >= 160 ? '詳細（構造式を表示）' : pct >= 34 ? '中程度' : '俯瞰（分野名中心）';
    var modeText = state.displayMode === 'academic' ? 'アカデミック（大学レベルを含む）' : '通常';
    var total = DATA ? DATA.meta.compoundCount : allCompounds.length;
    var iso = MAP.isolated.length;
    var isoText = state.displayMode === 'academic'
      ? (iso - Object.keys(academicNewlyConnectedIds).length) + ' 件（＋学術接続 ' + Object.keys(academicNewlyConnectedIds).length + '）'
      : iso + ' 件';
    var full = label + (sel ? ' ／ ' + sel : '');
    if (positionFull.textContent !== full) positionFull.textContent = full;
    var note = 'ズーム: ' + detail + ' ／ 表示モード: ' + modeText +
      ' ／ 収録: 物質 ' + total + '・反応 ' + (state.displayMode === 'academic' ? academicAll.length : (DATA ? DATA.meta.reactionCount : 0)) +
      '・未接続 ' + isoText + (special ? '。特別図を表示中。' : '。');
    if (positionFullNote && positionFullNote.textContent !== note) positionFullNote.textContent = note;
    // aria-live は操作が止まって確定したときだけ更新する
    if (live && positionLive && positionLive.textContent !== full) positionLive.textContent = full;
  }

  function syncIslandActive(id, specialKind) {
    if (!islandbarEl) return;
    Array.prototype.forEach.call(islandbarEl.querySelectorAll('[data-act="island"]'), function (b) {
      var on = b.getAttribute('data-island') === id;
      b.classList.toggle('is-active', on);
      b.setAttribute('aria-pressed', on ? 'true' : 'false');
    });
    // 特別図チップも現在位置に応じてアクティブ状態を同期する
    Array.prototype.forEach.call(islandbarEl.querySelectorAll('[data-act="classmap-jump"], [data-act="aromap-jump"]'), function (b) {
      var want = (b.getAttribute('data-act') === 'classmap-jump' && specialKind === 'class') ||
        (b.getAttribute('data-act') === 'aromap-jump' && specialKind === 'aromatic');
      b.classList.toggle('is-active', want);
      b.setAttribute('aria-pressed', want ? 'true' : 'false');
    });
  }

  function zoomBy(factor, cx, cy, opts) {
    resetShowingAllRoutes();
    var rect = cachedStageRect();
    if (cx == null) { cx = rect.width / 2; cy = rect.height / 2; }
    var k = Math.max(MIN_K, Math.min(MAX_K, state.k * factor));
    var wx = (cx - state.tx) / state.k;
    var wy = (cy - state.ty) / state.k;
    state.k = k;
    state.tx = cx - wx * k;
    state.ty = cy - wy * k;
    clampView();
    applyTransform(opts);
    // 連打しても同期の重い確定はせず、停止後にまとめて 1 回だけ行う
    if (opts && opts.gesture) scheduleZoomSettle();
  }

  /* ホイールは 1 フレーム 1 回にまとめ、停止後に LOD とバッジを 1 回だけ確定する */
  var wheelRaf = null;
  var wheelAccum = null;
  function flushWheel() {
    wheelRaf = null;
    var acc = wheelAccum;
    wheelAccum = null;
    if (!acc) return;
    zoomBy(acc.factor, acc.cx, acc.cy, { gesture: true });
  }
  stage.addEventListener('wheel', function (ev) {
    ev.preventDefault();
    cancelAnim();
    var rect = cachedStageRect();
    var factor = Math.exp(-ev.deltaY * 0.0016);
    if (!wheelAccum) wheelAccum = { factor: 1, cx: 0, cy: 0 };
    wheelAccum.factor *= factor;
    wheelAccum.cx = ev.clientX - rect.left;
    wheelAccum.cy = ev.clientY - rect.top;
    if (wheelRaf == null) wheelRaf = requestAnimationFrame(flushWheel);
    // 連続ホイールのたびにタイマーを張り直し、止まって 140ms 後に 1 回だけ確定する
    scheduleZoomSettle();
  }, { passive: false });

  /* ------------------------------------------------------------------
   * パン（ノード・チップ・ワイヤ・特別図・島背景のどこからでも）＋ 2 本指ピンチ
   *
   * タッチは pointerdown した子要素にブラウザが暗黙の Pointer Capture を張るため、
   * setPointerCapture を呼ぶと子要素がキャプチャを失って lostpointercapture（bubbles）が
   * stage までバブルし、パンが 5px で強制終了する。これを構造的に避けるため、
   * キャプチャには頼らず pointermove / pointerup / pointercancel を window で追跡する。
   * ------------------------------------------------------------------ */
  var pointers = new Map();
  var pan = null;
  var pinch = null;
  var STALE_POINTER_MS = 15000;

  function isUiTarget(target) {
    return !!(target && target.closest && target.closest('.card, .drawer, input, textarea, .routebar, .specialnav, .rp-position'));
  }

  function pinchStart() {
    var pts = Array.from(pointers.values());
    if (pts.length < 2) return null;
    var rect = getStageRect();
    var dx = pts[1].x - pts[0].x;
    var dy = pts[1].y - pts[0].y;
    return {
      dist: Math.max(1, Math.sqrt(dx * dx + dy * dy)),
      cx: (pts[0].x + pts[1].x) / 2 - rect.left,
      cy: (pts[0].y + pts[1].y) / 2 - rect.top,
      k: state.k, tx: state.tx, ty: state.ty
    };
  }

  /* 前回操作の取りこぼし（マウスのボタン離し・長時間前のタッチ）を掃除する */
  function pruneStalePointers(ev) {
    var now = Date.now();
    var drop = [];
    pointers.forEach(function (pt, id) {
      if (now - pt.t > STALE_POINTER_MS) { drop.push(id); return; }
      // マウスは pointerup を取りこぼしても「ボタン非押下」なら残骸と判断できる
      if (ev.pointerType === 'mouse' && pt.type === 'mouse' && ev.buttons === 0 && id !== ev.pointerId) {
        drop.push(id);
      }
    });
    drop.forEach(function (id) { pointers.delete(id); });
  }

  /* 残っている指の本数に合わせて pan / pinch を組み直す。
   * 2 本指ピンチから 1 本離したとき、残りの指でそのままパンを継続できるようにする。 */
  function rebasePointers() {
    if (pointers.size >= 2) {
      pan = null;
      pinch = pinchStart();
      stage.classList.add('is-dragging');
      return;
    }
    pinch = null;
    if (pointers.size === 1) {
      var remainId = null;
      pointers.forEach(function (pt, id) { remainId = id; });
      var pt = pointers.get(remainId);
      pan = { x: pt.x, y: pt.y, tx: state.tx, ty: state.ty, id: remainId, moved: true };
      stage.classList.add('is-dragging');
      return;
    }
    pan = null;
    stage.classList.remove('is-dragging');
  }

  stage.addEventListener('pointerdown', function (ev) {
    if (ev.pointerType === 'mouse' && ev.button !== 0) return;
    if (isUiTarget(ev.target)) return;
    clearClickGuard();
    cancelAnim();
    cancelZoomSettle();
    pruneStalePointers(ev);
    pointers.set(ev.pointerId, { x: ev.clientX, y: ev.clientY, t: Date.now(), type: ev.pointerType });
    if (pointers.size === 1) {
      pan = { x: ev.clientX, y: ev.clientY, tx: state.tx, ty: state.ty, id: ev.pointerId, moved: false };
      pinch = null;
    } else if (pointers.size >= 2) {
      pan = null;
      pinch = pinchStart();
      stage.classList.add('is-dragging');
    }
    /* 選択開始の抑止。クリック可能な要素では click を壊さないよう触らない */
    if (ev.cancelable && !(ev.target.closest && ev.target.closest(
      '.node, .chip, .chip-pill, .wire, .elabel, .focus-route-group, .focus-pill, .classmap__node-group, .classmap__edge-group, .aromap__node-group, .aromap__edge-group'))) {
      ev.preventDefault();
    }
  });

  /* window で追跡するため、stage の外へ指がはみ出しても追従・終了できる */
  window.addEventListener('pointermove', function (ev) {
    if (!pointers.has(ev.pointerId)) return;
    pointers.set(ev.pointerId, { x: ev.clientX, y: ev.clientY, t: Date.now(), type: ev.pointerType });

    if (pinch && pointers.size >= 2) {
      resetShowingAllRoutes();
      var pts = Array.from(pointers.values());
      /* ピンチ中の毎フレームは同期レイアウトを避け、キャッシュ矩形を使う */
      var rect = getStageRect();
      var dx = pts[1].x - pts[0].x;
      var dy = pts[1].y - pts[0].y;
      var dist = Math.max(1, Math.sqrt(dx * dx + dy * dy));
      var cx = (pts[0].x + pts[1].x) / 2 - rect.left;
      var cy = (pts[0].y + pts[1].y) / 2 - rect.top;
      var k = Math.max(MIN_K, Math.min(MAX_K, pinch.k * (dist / pinch.dist)));
      var wx = (pinch.cx - pinch.tx) / pinch.k;
      var wy = (pinch.cy - pinch.ty) / pinch.k;
      state.k = k;
      state.tx = cx - wx * k;
      state.ty = cy - wy * k;
      // ピンチ中も毎フレーム丸める（手を離した瞬間に位置が飛ばない）
      var cc = clampCoords(state.k, state.tx, state.ty);
      state.tx = cc.tx; state.ty = cc.ty;
      applyTransform({ gesture: true });
      return;
    }

    if (!pan || ev.pointerId !== pan.id) return;
    var mx = ev.clientX - pan.x;
    var my = ev.clientY - pan.y;
    if (!pan.moved) {
      if (Math.abs(mx) < DRAG_THRESHOLD && Math.abs(my) < DRAG_THRESHOLD) return;
      pan.moved = true;
      resetShowingAllRoutes();
      stage.classList.add('is-dragging');
      try { window.getSelection().removeAllRanges(); } catch (e) { /* noop */ }
    }
    state.tx = pan.tx + mx;
    state.ty = pan.ty + my;
    // パン中も毎フレーム丸める（pointerup で後から位置を飛ばさない）
    var pc = clampCoords(state.k, state.tx, state.ty);
    state.tx = pc.tx; state.ty = pc.ty;
    applyTransform({ gesture: true });
  });

  function endPointer(ev) {
    if (!pointers.has(ev.pointerId)) return;
    var wasPan = pan && pan.id === ev.pointerId ? pan : null;
    pointers.delete(ev.pointerId);
    if (wasPan && wasPan.moved) {
      // 位置は pointermove で既に丸めてあるため、ここでは動かさない（後出し引き戻しの撤廃）
      suppressClick();
    }
    rebasePointers();
    // 全指が離れたら transform・LOD・バッジを確定する（位置は変えない）
    if (!pointers.size) applyTransform();
  }

  /* タブ切替・通知割り込み等で pointerup を取りこぼしても固まらないよう全消しする */
  function resetPointers() {
    pointers.clear();
    pan = null;
    pinch = null;
    stage.classList.remove('is-dragging');
    applyTransform();
  }

  window.addEventListener('pointerup', endPointer);
  window.addEventListener('pointercancel', endPointer);
  window.addEventListener('blur', resetPointers);

  // 子要素（タッチの暗黙キャプチャ）からバブルしてくる lostpointercapture は無視する
  stage.addEventListener('lostpointercapture', function (ev) {
    if (ev.target !== stage) return;
    endPointer(ev);
  });

  // iOS Safari のページ全体ピンチズームが地図操作に割り込むのを防ぐ
  stage.addEventListener('gesturestart', function (ev) { ev.preventDefault(); }, { passive: false });
  stage.addEventListener('gesturechange', function (ev) { ev.preventDefault(); }, { passive: false });
  stage.addEventListener('dblclick', function (ev) {
    if (isUiTarget(ev.target)) return;
    if (ev.target.closest('.node, .chip, .chip-pill, .wire, .elabel, .classmap__node-group, .classmap__edge-group, .aromap__node-group, .aromap__edge-group, .focus-route-group, .focus-pill')) return;
    var r = stage.getBoundingClientRect();
    zoomBy(1.35, ev.clientX - r.left, ev.clientY - r.top, { gesture: true });
  });

  // ドラッグなしの空クリックで選択解除（フォーカス・方向バッジ・経路線もすべて消す）
  stage.addEventListener('click', function (ev) {
    if (isUiTarget(ev.target)) return;
    if (ev.target.closest('.node, .chip, .chip-pill, .wire, .elabel, .classmap__node-group, .classmap__edge-group, .aromap__node-group, .aromap__edge-group, .focus-route-group, .focus-pill, .special-maps, .academic-overlay')) return;
    if (cardEl && !cardEl.hidden) closeCard(true);
  });

  /* resize はデバウンス（100ms）＋ rAF 集約し、モバイルのアドレスバー伸縮による連続発火を防ぐ */
  var resizeTimer = null;
  var resizeRaf = null;
  window.addEventListener('resize', function () {
    if (resizeTimer) clearTimeout(resizeTimer);
    resizeTimer = setTimeout(function () {
      resizeTimer = null;
      if (resizeRaf != null) return;
      resizeRaf = requestAnimationFrame(function () {
        resizeRaf = null;
        measureStageRect();
        clampView();
        applyTransform();
      });
    }, 100);
  });

  /* ------------------------------------------------------------------
   * キーボード（Escape 優先順位 / ショートカット）
   * ------------------------------------------------------------------ */
  function isTypingTarget(t) {
    var tag = (t.tagName || '').toLowerCase();
    return tag === 'input' || tag === 'textarea' || tag === 'select' || t.isContentEditable;
  }
  function isOverlayTarget(t) {
    if (t.closest && t.closest('.card, .drawer')) return true;
    return !!(t.closest && t.closest('.rp-about, .rp-eq-dialog, .rp-position__popover'));
  }

  document.addEventListener('keydown', function (ev) {
    var target = ev.target;
    if (isTypingTarget(target)) {
      if (ev.key === 'Escape') target.blur();
      return;
    }
    if (ev.key === 'Escape') {
      // eq-dialog → about → position-popover → drawer → card の順で閉じる。
      if (eqDialogEl && eqDialogEl.open) return;
      if (aboutEl && aboutEl.open) return;
      if (positionPopover && !positionPopover.hidden) { ev.preventDefault(); closePositionPopover(true); return; }
      if (drawerEl && !drawerEl.hidden) { ev.preventDefault(); closeDrawer(); return; }
      if (cardEl && !cardEl.hidden) { ev.preventDefault(); closeCard(true); return; }
      return;
    }
    if (isOverlayTarget(target)) return;
    if (ev.key === '+' || ev.key === '=') { ev.preventDefault(); zoomBy(1.2, null, null, { gesture: true }); }
    else if (ev.key === '-' || ev.key === '_') { ev.preventDefault(); zoomBy(1 / 1.2, null, null, { gesture: true }); }
    else if (ev.key === '0' || ev.key === 'Home') { ev.preventDefault(); fitAll(); }
    else if (ev.key === 'ArrowLeft') { ev.preventDefault(); cancelAnim(); state.tx += 80; clampView(); applyTransform(); }
    else if (ev.key === 'ArrowRight') { ev.preventDefault(); cancelAnim(); state.tx -= 80; clampView(); applyTransform(); }
    else if (ev.key === 'ArrowUp') { ev.preventDefault(); cancelAnim(); state.ty += 80; clampView(); applyTransform(); }
    else if (ev.key === 'ArrowDown') { ev.preventDefault(); cancelAnim(); state.ty -= 80; clampView(); applyTransform(); }
    else if (ev.key === '/') { ev.preventDefault(); searchEl.focus(); }
  });

  /* ------------------------------------------------------------------
   * 共通ユーティリティ
   * ------------------------------------------------------------------ */
  function esc(s) {
    return String(s == null ? '' : s).replace(/[&<>"']/g, function (c) {
      return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c];
    });
  }
  function formatFormula(f) {
    return String(f || '').replace(/(\d+)/g, function (m) {
      return m.replace(/\d/g, function (d) { return '₀₁₂₃₄₅₆₇₈₉'[+d]; });
    });
  }
  function builderHref(href) {
    if (!href) return '';
    if (/^https?:/.test(href)) return href;
    return '../../site/app10/index.html' + href.replace(/^\.\.\/app10\/index\.html/, '');
  }
  function byTypeThenId(a, b) {
    if (a.typeLabel !== b.typeLabel) return a.typeLabel < b.typeLabel ? -1 : 1;
    return a.id < b.id ? -1 : 1;
  }

  /* ------------------------------------------------------------------
   * カード
   * ------------------------------------------------------------------ */
  function cardHead(eyebrow) {
    return '<div class="card__head"><p class="card__eyebrow">' + esc(eyebrow) +
      '</p><button type="button" class="card__expand" data-expand aria-expanded="false" aria-label="カードを広げる">広げる</button>' +
      '<button type="button" class="card__close" data-close aria-label="閉じる">×</button></div>';
  }

  /* モバイル専用の「広げる / たたむ」。カードの高さだけを切り替える。 */
  function setCardExpanded(expanded) {
    cardEl.classList.toggle('is-expanded', !!expanded);
    var btn = cardEl.querySelector('[data-expand]');
    if (!btn) return;
    btn.textContent = expanded ? 'たたむ' : '広げる';
    btn.setAttribute('aria-expanded', expanded ? 'true' : 'false');
    btn.setAttribute('aria-label', expanded ? 'カードをたたむ' : 'カードを広げる');
  }
  function resetCardExpand() { setCardExpanded(false); }

  function openCard(kind, id) {
    closeEquationDialog(false);
    var html = '';
    var eyebrow = '';
    if (kind === 'compound') { html = compoundCard(id); eyebrow = (nodeById.has(id) ? '物質 / ' + islandTitle(nodeById.get(id).island) : '未接続物質 / ' + regionName((fullById[id] || {}).region)); }
    else if (kind === 'class') { html = classCard(id); eyebrow = '官能基変換の一般図'; }
    else if (kind === 'class-edge') { html = classEdgeCard(id); eyebrow = '一般図の変換'; }
    else if (kind === 'aromatic') { html = aromaticCard(id); eyebrow = '芳香族の物質'; }
    else if (kind === 'aromatic-edge') { html = aromaticEdgeCard(id); eyebrow = '芳香族の変換'; }
    else { html = reactionCard(id); eyebrow = '反応'; }
    if (!html) return;
    closePositionPopover(false);
    cardEl.innerHTML = cardHead(eyebrow) + html;
    resetCardExpand();
    cardEl.hidden = false;
    cardEl.classList.add('is-open');
    document.body.classList.add('card-open');
    cardEl.scrollTop = 0;
    var heading = cardEl.querySelector('h2');
    if (heading) {
      heading.setAttribute('tabindex', '-1');
      try { heading.focus({ preventScroll: true }); } catch (e) { heading.focus(); }
    }
  }

  function closeCard(restore) {
    if (cardEl.hidden) return;
    closeEquationDialog(false);
    cardEl.hidden = true;
    cardEl.classList.remove('is-open');
    cardEl.classList.remove('is-expanded');
    document.body.classList.remove('card-open');
    cardEl.innerHTML = '';
    state.selectedId = null;
    state.selectedEdge = null;
    state.selectedKind = null;
    state.showingAllRoutes = false;
    previewReaction = null;
    clearHighlight();
    clearFocusNetwork();
    clearSpecialSelection();
    renderAcademicOverlay(null);
    if (restore !== false && returnFocus && document.contains(returnFocus) && returnFocus.focus) {
      try { returnFocus.focus({ preventScroll: true }); } catch (e) { returnFocus.focus(); }
    }
    returnFocus = null;
  }

  function highlight(nodeId, edgeId) {
    Object.keys(nodeEls).forEach(function (id) {
      nodeEls[id].el.classList.toggle('is-active', id === nodeId);
    });
    MAP.edges.forEach(function (e) {
      edgeEls[e.id].classList.toggle('is-active', e.id === edgeId || (nodeId && (e.from === nodeId || e.to === nodeId)));
    });
    Object.keys(chipPillEls).forEach(function (key) {
      var pill = chipPillEls[key];
      pill.el.classList.toggle('is-active', !!nodeId && pill.ownerId === nodeId);
    });
    Object.keys(chipGroupEls).forEach(function (ownerId) {
      chipGroupEls[ownerId].classList.toggle('is-active', ownerId === nodeId);
    });
  }
  function clearHighlight() { highlight(null, null); }

  /* ------------------------------------------------------------------
   * フォーカス（隠れていた経路線・関連物質の強調＋俯瞰フィット）
   * ------------------------------------------------------------------ */
  var focusInfo = null;
  /* 生成済みの方向バッジ（毎回 querySelectorAll で探さないための参照リスト） */
  var focusDirEls = [];
  /* 既に配置した反応名ピルの位置（並行経路のラベル衝突を避けるために保持） */
  var focusLabelPoints = [];
  var focusLabelRecords = [];
  var FOCUS_LABEL_MIN_GAP = 78; // スクリーン換算の最小間隔(px)
  var FOCUS_LABEL_CLEARANCE = 6; // ピル同士の最小すき間(px)
  var FOCUS_LABEL_T = [0.5, 0.38, 0.62, 0.3, 0.7, 0.44, 0.56];

  function quadraticPoint(p1, cp, p2, t) {
    var mt = 1 - t;
    return {
      x: mt * mt * p1.x + 2 * mt * t * cp.x + t * t * p2.x,
      y: mt * mt * p1.y + 2 * mt * t * cp.y + t * t * p2.y
    };
  }

  /* ベジェ上の t 候補を順に試し、既存ラベルから最も離れた位置を選ぶ。
   * 距離はスクリーン換算し、ピル幅の半分同士＋すき間を確保できる候補を優先する。 */
  function pickFocusLabelPoint(p1, cp, p2, kOverride, width) {
    var k = kOverride || state.k || 1;
    var half = (width || 60) / 2;
    var best = null, bestScore = -Infinity, bestT = FOCUS_LABEL_T[0];
    for (var i = 0; i < FOCUS_LABEL_T.length; i++) {
      var t = FOCUS_LABEL_T[i];
      var pt = quadraticPoint(p1, cp, p2, t);
      var score = Infinity;
      for (var j = 0; j < focusLabelPoints.length; j++) {
        var other = focusLabelPoints[j];
        var dx = pt.x - other.x;
        var dy = pt.y - other.y;
        var d = Math.sqrt(dx * dx + dy * dy) * k;
        var need = Math.max(FOCUS_LABEL_MIN_GAP, half + (other.w || 60) / 2);
        if (d - need < score) score = d - need;
      }
      if (score >= FOCUS_LABEL_CLEARANCE) { best = pt; bestScore = score; bestT = t; break; }
      if (score > bestScore) { bestScore = score; best = pt; bestT = t; }
    }
    focusLabelPoints.push({ x: best.x, y: best.y, w: width || 60 });
    return { x: best.x, y: best.y, t: bestT, score: bestScore, index: focusLabelPoints.length - 1 };
  }

  /* 最終的なズーム倍率でラベル位置を再計算する（パララックスのない正確な画面距離で判定） */
  function layoutFocusLabels(k) {
    focusLabelPoints = [];
    focusLabelRecords.forEach(function (rec, idx) {
      var box = rec.el.getBoundingClientRect ? rec.el.getBoundingClientRect() : null;
      var width = box && box.width ? box.width : rec.el.offsetWidth || 60;
      var spot = pickFocusLabelPoint(rec.p1, rec.cp, rec.p2, k, width);
      var x = spot.x, y = spot.y;
      // t 候補だけでは足りないときは、ベジェの法線方向へ少しずらして重なりを逃がす
      if (spot.score < FOCUS_LABEL_CLEARANCE && focusLabelRecords.length > 1) {
        var t = spot.t;
        var tx = 2 * (1 - t) * (rec.cp.x - rec.p1.x) + 2 * t * (rec.p2.x - rec.cp.x);
        var ty = 2 * (1 - t) * (rec.cp.y - rec.p1.y) + 2 * t * (rec.p2.y - rec.cp.y);
        var len = Math.sqrt(tx * tx + ty * ty) || 1;
        var shift = Math.min(40, FOCUS_LABEL_CLEARANCE - spot.score) / (k || 1);
        var sign = idx % 2 ? -1 : 1;
        x += (-ty / len) * shift * sign;
        y += (tx / len) * shift * sign;
        focusLabelPoints[spot.index] = { x: x, y: y, w: width };
      }
      rec.el.style.left = x + 'px';
      rec.el.style.top = y + 'px';
    });
  }

  function focusMarkerDefs() {
    if (!focusRoutesEl || focusRoutesEl.querySelector('defs')) return;
    var defs = document.createElementNS(SVG_NS, 'defs');
    [['focus-arrow-in', '#1f7ab8'], ['focus-arrow-out', '#d96b27'], ['focus-arrow-acad', '#7a4bb8']]
      .forEach(function (pair) {
        var marker = document.createElementNS(SVG_NS, 'marker');
        marker.setAttribute('id', pair[0]);
        marker.setAttribute('viewBox', '0 0 10 10');
        marker.setAttribute('refX', '9');
        marker.setAttribute('refY', '5');
        marker.setAttribute('markerWidth', '8');
        marker.setAttribute('markerHeight', '8');
        marker.setAttribute('orient', 'auto-start-reverse');
        var p = document.createElementNS(SVG_NS, 'path');
        p.setAttribute('d', 'M0,0 L10,5 L0,10 z');
        p.setAttribute('fill', pair[1]);
        marker.appendChild(p);
        defs.appendChild(marker);
      });
    focusRoutesEl.appendChild(defs);
  }

  /* ノードの中心から相手方向を見たときの、枠外周との交点 */
  function nodeBorderPoint(from, to) {
    var cx = from.x + from.w / 2, cy = from.y + from.h / 2;
    var tx = to.x + to.w / 2, ty = to.y + to.h / 2;
    var dx = tx - cx, dy = ty - cy;
    if (!dx && !dy) return { x: cx, y: cy };
    var sx = dx ? (from.w / 2) / Math.abs(dx) : Infinity;
    var sy = dy ? (from.h / 2) / Math.abs(dy) : Infinity;
    var s = Math.min(sx, sy);
    return { x: cx + dx * s, y: cy + dy * s };
  }

  function newBounds() { return { minX: Infinity, minY: Infinity, maxX: -Infinity, maxY: -Infinity }; }
  function expandBounds(b, x, y) {
    if (!b) return;
    if (x < b.minX) b.minX = x;
    if (y < b.minY) b.minY = y;
    if (x > b.maxX) b.maxX = x;
    if (y > b.maxY) b.maxY = y;
  }
  function expandBoundsWithNode(b, id) {
    var n = nodeById.get(id);
    if (!n) return;
    expandBounds(b, n.x, n.y);
    expandBounds(b, n.x + n.w, n.y + n.h);
  }

  function nodeDirBadge(dir) {
    var badge = document.createElement('span');
    badge.className = 'node__dir node__dir--' + dir;
    badge.setAttribute('aria-hidden', 'true');
    badge.textContent = dir === 'in' ? '← 原料' : dir === 'out' ? '生成 →' : '⇄ 原料・生成';
    return badge;
  }

  function markRelatedNode(id, dir) {
    var ref = nodeEls[id];
    if (!ref) return;
    ref.el.classList.remove('is-rel-in', 'is-rel-out', 'is-rel-both');
    ref.el.classList.add('is-rel-' + dir);
    var old = ref.dirEl;
    if (old && old.parentNode) old.parentNode.removeChild(old);
    var badge = nodeDirBadge(dir);
    ref.dirEl = badge;
    // 現在倍率を反映しておく（writeTransform は値が変わった要素にだけ書く）
    badge.__uiInv = String(Math.min(2.2, Math.max(1, 0.42 / (state.k || 1))));
    badge.style.setProperty('--focus-ui-inv', badge.__uiInv);
    ref.el.appendChild(badge);
    focusDirEls.push(badge);
  }

  /* 対象物質の関連反応を向き別に集約する（対向の相手ノード ID ごとに反応 ID を保持） */
  function collectFocusRelations(nodeId) {
    var rel = { in: Object.create(null), out: Object.create(null) };
    function add(bucket, partnerId, rid) {
      (bucket[partnerId] || (bucket[partnerId] = [])).push(rid);
    }
    activeIncoming(nodeId).forEach(function (r) {
      (r.substrates || []).forEach(function (sid) {
        if (sid === nodeId || !nodeById.has(sid)) return;
        add(rel.in, sid, r.id);
      });
    });
    activeOutgoing(nodeId).forEach(function (r) {
      (r.products || []).forEach(function (pid) {
        if (pid === nodeId || !nodeById.has(pid)) return;
        add(rel.out, pid, r.id);
      });
    });
    return rel;
  }

  function focusRouteReactionNames(rids) {
    var seen = Object.create(null), names = [];
    rids.forEach(function (rid) {
      var label = reactionTypeById[rid] || '';
      if (!label || seen[label]) return;
      seen[label] = true;
      names.push(label);
    });
    return names;
  }

  /* 実線エッジに存在しない経路を、外周交点から弓なりカーブで描く */
  function drawFocusRoute(selectedId, partnerId, dir, rids, bendIndex, both) {
    var a = nodeById.get(selectedId);
    var b = nodeById.get(partnerId);
    if (!a || !b || !focusRoutesEl) return null;
    var fromNode = dir === 'in' ? b : a;
    var toNode = dir === 'in' ? a : b;
    var p1 = nodeBorderPoint(fromNode, toNode);
    var p2 = nodeBorderPoint(toNode, fromNode);
    var mx = (p1.x + p2.x) / 2, my = (p1.y + p2.y) / 2;
    var nx = -(p2.y - p1.y), ny = (p2.x - p1.x);
    var len = Math.sqrt(nx * nx + ny * ny) || 1;
    nx /= len; ny /= len;
    var sign = dir === 'in' ? 1 : -1;
    if (both) sign *= 0.5;
    var bend = (34 + (bendIndex || 0) * 16) * sign;
    var cx = mx + nx * bend, cy = my + ny * bend;

    var names = focusRouteReactionNames(rids);
    var hasAcademicOnly = rids.length > 0 && rids.every(function (rid) {
      var r = findReaction(rid);
      return !!(r && r.academic);
    });
    var kind = hasAcademicOnly ? 'acad' : dir;

    var g = document.createElementNS(SVG_NS, 'g');
    g.setAttribute('class', 'focus-route-group focus-route-group--' + kind);
    g.setAttribute('data-focus-partner', partnerId);
    g.setAttribute('role', 'button');
    g.setAttribute('tabindex', '0');
    var label = names.length ? (names.length > 1 ? names[0] + ' ほか' + (names.length - 1) + '件' : names[0]) : '反応';
    var title = (dir === 'in' ? '入口の経路：' : '出口の経路：') + names.join('／');
    g.setAttribute('aria-label', title);
    g.setAttribute('title', title);

    var hit = document.createElementNS(SVG_NS, 'path');
    hit.setAttribute('class', 'focus-route__hit');
    hit.setAttribute('d', 'M ' + p1.x + ',' + p1.y + ' Q ' + cx + ',' + cy + ' ' + p2.x + ',' + p2.y);
    g.appendChild(hit);

    var path = document.createElementNS(SVG_NS, 'path');
    path.setAttribute('class', 'focus-route focus-route--' + kind);
    path.setAttribute('d', 'M ' + p1.x + ',' + p1.y + ' Q ' + cx + ',' + cy + ' ' + p2.x + ',' + p2.y);
    path.setAttribute('marker-end', 'url(#focus-arrow-' + kind + ')');
    g.appendChild(path);

    g.addEventListener('click', function (ev) {
      ev.stopPropagation();
      returnFocus = g;
      selectReactionById(rids[0], partnerId);
    });
    g.addEventListener('keydown', function (ev) {
      if (ev.key === 'Enter' || ev.key === ' ' || ev.key === 'Spacebar') {
        ev.preventDefault();
        selectReactionById(rids[0], partnerId);
      }
    });
    focusRoutesEl.appendChild(g);
    g.addEventListener('pointerenter', function (ev) { if (ev.pointerType === 'touch') return; setFocusHover(g, true); });
    g.addEventListener('pointerleave', function (ev) { if (ev.pointerType === 'touch') return; setFocusHover(g, false); });

    // 反応名ピルはベジェ上の空いている位置を選んで置く（並行経路のラベル同士の衝突を避ける）
    var spot = pickFocusLabelPoint(p1, { x: cx, y: cy }, p2, state.k, label.length * 7 + 14);
    if (focusLabelsEl) {
      var pill = document.createElement('button');
      pill.type = 'button';
      pill.className = 'focus-pill focus-pill--' + kind;
      pill.style.left = spot.x + 'px';
      pill.style.top = spot.y + 'px';
      pill.setAttribute('data-focus-partner', partnerId);
      pill.textContent = label;
      pill.title = title;
      pill.setAttribute('aria-label', title);
      pill.addEventListener('click', function (ev) {
        ev.stopPropagation();
        returnFocus = pill;
        selectReactionById(rids[0], partnerId);
      });
      focusLabelsEl.appendChild(pill);
      pill.addEventListener('pointerenter', function (ev) { if (ev.pointerType === 'touch') return; setPillHover(pill, true); });
      pill.addEventListener('pointerleave', function (ev) { if (ev.pointerType === 'touch') return; setPillHover(pill, false); });
      focusLabelRecords.push({ el: pill, p1: p1, cp: { x: cx, y: cy }, p2: p2 });
    }
    return { points: [p1, { x: cx, y: cy }, p2] };
  }

  function clearFocusNetwork() {
    if (!world) return;
    world.classList.remove('has-focus');
    Object.keys(nodeEls).forEach(function (id) {
      nodeEls[id].el.classList.remove('is-rel-in', 'is-rel-out', 'is-rel-both');
    });
    MAP.edges.forEach(function (e) {
      edgeEls[e.id].classList.remove('is-rel-in', 'is-rel-out');
      if (labelEls[e.id]) labelEls[e.id].classList.remove('is-rel-in', 'is-rel-out');
    });
    // 方向バッジ（.node__dir）は参照リストから外して DOM も消す
    focusDirEls.forEach(function (b) { if (b.parentNode) b.parentNode.removeChild(b); });
    focusDirEls = [];
    Object.keys(nodeEls).forEach(function (id) { nodeEls[id].dirEl = null; });
    if (focusRoutesEl) while (focusRoutesEl.firstChild) focusRoutesEl.removeChild(focusRoutesEl.firstChild);
    if (focusLabelsEl) focusLabelsEl.innerHTML = '';
    focusLabelPoints = [];
    focusLabelRecords = [];
    focusInfo = null;
    syncRoutebar();
  }

  function renderFocusNetwork(nodeId) {
    clearFocusNetwork();
    if (!nodeId || !nodeById.has(nodeId)) return null;
    var rel = collectFocusRelations(nodeId);
    var partners = Object.keys(rel.in).concat(Object.keys(rel.out));
    if (!partners.length) return null;

    // 主要表示モードで隠れている相手は、つながりが見えるよう全体表示へ切り替える
    if (state.mode === 'primary' && partners.some(function (pid) { return !nodeVisible(nodeById.get(pid)); })) {
      setMode('all', true);
    }

    world.classList.add('has-focus');
    var center = nodeEls[nodeId];
    if (center) center.el.classList.add('is-active');

    var both = Object.create(null);
    Object.keys(rel.in).forEach(function (pid) { if (rel.out[pid]) both[pid] = true; });
    partners.forEach(function (pid) {
      markRelatedNode(pid, both[pid] ? 'both' : (rel.out[pid] ? 'out' : 'in'));
    });

    // 既存の実線エッジ・エッジラベルを向き別に強調する
    MAP.edges.forEach(function (e) {
      var cls = null;
      if (e.to === nodeId) cls = 'is-rel-in';
      else if (e.from === nodeId) cls = 'is-rel-out';
      if (!cls) return;
      edgeEls[e.id].classList.add(cls);
      if (labelEls[e.id]) labelEls[e.id].classList.add(cls);
    });

    focusMarkerDefs();
    var bounds = newBounds();
    expandBoundsWithNode(bounds, nodeId);
    partners.forEach(function (pid) { expandBoundsWithNode(bounds, pid); });

    // 実線に無い経路だけをオーバーレイ曲線として追加する
    var routes = [];
    ['in', 'out'].forEach(function (dir) {
      Object.keys(rel[dir]).forEach(function (pid, i) {
        var covered = MAP.edges.some(function (e) {
          return dir === 'in' ? (e.from === pid && e.to === nodeId) : (e.from === nodeId && e.to === pid);
        });
        if (covered) return;
        var route = drawFocusRoute(nodeId, pid, dir, rel[dir][pid], i, !!both[pid]);
        if (!route) return;
        route.points.forEach(function (p) { expandBounds(bounds, p.x, p.y); });
        routes.push(route);
      });
    });

    // フィットしない場合でも、現在の倍率でラベルの衝突を避け直す
    layoutFocusLabels(state.k);
    focusInfo = { nodeId: nodeId, rel: rel, bounds: bounds, routes: routes };
    return focusInfo;
  }

  /* 選択物質と関連経路がカードを避けて画面に収まるまで自動ズームアウトする */
  function fitFocusedNetwork(nodeId, info) {
    info = info || focusInfo;
    if (!info || info.nodeId !== nodeId) return;
    var b = info.bounds;
    if (!isFinite(b.minX) || !isFinite(b.minY)) return;
    var rect = stage.getBoundingClientRect();
    var availW, availH;
    if (window.innerWidth > 760) {
      // 右の詳細カード（372 + 28 = 400px）を除いた可視領域
      availW = Math.max(200, rect.width - 400);
      availH = rect.height;
    } else {
      // モバイルは下側に開いているカードの実高さを差し引いた上側だけを使う
      var cardH = cardEl && !cardEl.hidden ? cardEl.offsetHeight + 16 : 0;
      availW = rect.width;
      availH = Math.max(160, rect.height - cardH);
    }
    var pad = 56;
    var w = Math.max(1, b.maxX - b.minX);
    var h = Math.max(1, b.maxY - b.minY);
    var k = Math.min((availW - pad * 2) / w, (availH - pad * 2) / h);
    // 狭い範囲でも寄りすぎないよう上限 0.85、複数島にまたがる経路は MIN_K まで引いて収める
    k = Math.max(MIN_K, Math.min(0.85, k));
    var cx = (b.minX + b.maxX) / 2;
    var cy = (b.minY + b.maxY) / 2;
    // 目標倍率でラベル位置を決め直してから移動する（画面距離での衝突回避）
    layoutFocusLabels(k);
    animateTo({ k: k, tx: availW / 2 - cx * k, ty: availH / 2 - cy * k }, 340);
  }

  /* ------------------------------------------------------------------
   * フローティングボタン（「全経路を表示」⇔「選択物質に戻る」）
   * 自動ズームアウトはせず、押したときだけ全経路／選択物質へ視点を動かす。
   * ------------------------------------------------------------------ */
  var routebarEl = document.getElementById('routebar');
  var routebarBtn = document.getElementById('routebar-btn');

  function focusedRouteCount(info) {
    info = info || focusInfo;
    if (!info || !info.rel) return 0;
    return Object.keys(info.rel.in).length + Object.keys(info.rel.out).length;
  }

  /* 関連物質を持つ物質を選択中だけボタンを出す。ラベルは現在の視点状態を表す。 */
  function syncRoutebar() {
    if (!routebarEl || !routebarBtn) return;
    var show = state.selectedKind === 'compound' && !!state.selectedId &&
      !!focusInfo && focusInfo.nodeId === state.selectedId && focusedRouteCount(focusInfo) > 0;
    routebarEl.hidden = !show;
    routebarBtn.textContent = state.showingAllRoutes ? '選択物質に戻る' : '全経路を表示';
    routebarBtn.setAttribute('aria-pressed', state.showingAllRoutes ? 'true' : 'false');
  }

  /* 手動パン・ズーム・別物質選択などで「全経路表示」を解除する。 */
  function resetShowingAllRoutes() {
    if (!state.showingAllRoutes) return;
    state.showingAllRoutes = false;
    syncRoutebar();
  }

  /* 選択物質・全関連物質・全隠れ経路線がカードを除いた可視領域に収まるまでズームアウトする */
  function showAllRoutes() {
    if (!state.selectedId || !focusInfo) return;
    state.showingAllRoutes = true;
    fitFocusedNetwork(state.selectedId, focusInfo);
    syncRoutebar();
  }

  /* 選択物質へズームインして戻す（カードを避けた可視領域の中央） */
  function returnToSelectedNode() {
    if (!state.selectedId) return;
    state.showingAllRoutes = false;
    focusNode(state.selectedId, { fitNetwork: false, noHistory: true });
    syncRoutebar();
  }

  if (routebarBtn) {
    routebarBtn.addEventListener('click', function (ev) {
      ev.preventDefault();
      ev.stopPropagation();
      if (state.showingAllRoutes) returnToSelectedNode();
      else showAllRoutes();
    });
  }

  /* 反応カード（実線・オーバーレイ線のクリック）を開く */
  function selectReactionById(rid, partnerId) {
    var r = findReaction(rid);
    if (!r) return;
    var disp = displayIdFor(rid);
    state.selectedKind = 'reaction';
    state.selectedId = disp;
    state.showingAllRoutes = false;
    syncRoutebar();
    state.selectedEdge = null;
    previewReaction = null;
    clearSpecialSelection();
    clearHighlight();
    renderFocusReaction(r, partnerId);
    openCard('reaction', disp);
    fitReactionEndpoints(rid);
  }

  /* 反応の端点（基質・生成物）だけを強調する */
  function renderFocusReaction(r, partnerId) {
    clearFocusNetwork();
    var subs = (r.substrates || []).filter(function (id) { return nodeById.has(id); });
    var prods = (r.products || []).filter(function (id) { return nodeById.has(id); });
    if (!subs.length && !prods.length) return;
    world.classList.add('has-focus');
    var both = Object.create(null);
    subs.forEach(function (id) { if (prods.indexOf(id) >= 0) both[id] = true; });
    subs.forEach(function (id) { markRelatedNode(id, both[id] ? 'both' : 'in'); });
    prods.forEach(function (id) { if (!both[id]) markRelatedNode(id, 'out'); });

    MAP.edges.forEach(function (e) {
      var hit = e.reactionIds.indexOf(r.id) >= 0;
      edgeEls[e.id].classList.toggle('is-rel-in', hit && prods.indexOf(e.to) >= 0);
      edgeEls[e.id].classList.toggle('is-rel-out', hit && prods.indexOf(e.to) < 0);
      if (labelEls[e.id]) {
        labelEls[e.id].classList.toggle('is-rel-in', hit && prods.indexOf(e.to) >= 0);
        labelEls[e.id].classList.toggle('is-rel-out', hit && prods.indexOf(e.to) < 0);
      }
    });

    // 実線に無い端点ペアはオーバーレイ曲線で補う
    subs.forEach(function (sid) {
      prods.forEach(function (pid, i) {
        if (sid === pid) return;
        var covered = MAP.edges.some(function (e) { return e.from === sid && e.to === pid; });
        if (covered) return;
        drawFocusRoute(sid, pid, 'out', [r.id], i, false);
      });
    });
  }

  /* ---- 物質カード ---- */
  function stateBadge(st) {
    var label = DATA && DATA.states && DATA.states[st] ? DATA.states[st].label : st;
    return '<span class="rp-status rp-status--' + esc(st) + '">' + esc(label) + '</span>';
  }
  function structureFigure(spec, ariaLabel, caption, note) {
    if (!SD || !spec) return '';
    var svg;
    try { svg = SD.renderStructure(spec, ariaLabel); }
    catch (e) {
      return '<figure class="rp-struct rp-struct--fallback"><figcaption class="rp-struct__caption">' +
        esc(caption) + '</figcaption><p class="rp-struct__note">構造図を表示できませんでした。</p></figure>';
    }
    var vb = /viewBox="([^"]+)"/.exec(svg);
    var width = vb ? parseFloat(String(vb[1]).trim().split(/\s+/)[2]) : 0;
    var wide = width > 460;
    var styleParts = [];
    // viewBox 由来の自然幅を上限にする（小さな分子をカード幅いっぱいに広げない）
    if (width > 0) styleParts.push('--rp-struct-natural:' + Math.ceil(width) + 'px');
    if (wide) styleParts.push('--rp-struct-width:' + Math.ceil(width) + 'px');
    var style = styleParts.length ? ' style="' + styleParts.join(';') + '"' : '';
    return '<figure class="rp-struct' + (wide ? ' rp-struct--wide' : '') + '">' +
      '<figcaption class="rp-struct__caption">' + esc(caption) + '</figcaption>' +
      '<div class="rp-struct__canvas"' + style + '>' + svg + '</div>' +
      (note ? '<p class="rp-struct__note">' + esc(note) + '</p>' : '') + '</figure>';
  }

  // isConnected=true は 6 島の完全構造式（4 モジュール）を主図にし、投影式があれば併記する。
  function structureFigureBlock(c, isConnected) {
    if (!SD) {
      return '<p class="rp-struct-missing">構造データを読み込めないため、構造図を表示していません。</p>';
    }
    var view = null;
    try { view = SD.structureView(c); } catch (e) { view = null; }
    if (isConnected) {
      var svgConnected = getSvg(c.id, c.name);
      var cvb = /viewBox="([^"]+)"/.exec(svgConnected);
      var cw = cvb ? parseFloat(String(cvb[1]).trim().split(/\s+/)[2]) : 0;
      var cstyle = cw > 0 ? ' style="--rp-struct-natural:' + Math.ceil(cw) + 'px"' : '';
      var html = '<figure class="rp-struct"><figcaption class="rp-struct__caption">構造式（完全構造）</figcaption>' +
        '<div class="rp-struct__canvas"' + cstyle + '>' + svgConnected + '</div>' +
        '<p class="rp-struct__note">水素原子まで明示した構造式です。</p></figure>';
      if (view && view.kind === 'projection' && view.figures && view.figures.length) {
        html += '<div class="rp-struct-group"><p class="rp-struct__heading">' + esc(view.caption) + '</p>' +
          view.figures.map(function (fig) {
            return structureFigure(fig.structure, c.name + 'の' + fig.label, fig.label, fig.note || '');
          }).join('') + '</div>';
      }
      return html;
    }
    // 孤立 269 物質も構造図・投影式を表示する
    if (!view || !view.figures || !view.figures.length) {
      return '<p class="rp-struct-missing">' + esc((view && view.caption) || '構造データ未整備') +
        ': ' + esc((view && view.note) || '構造データが未整備です。') + '</p>';
    }
    if (view.kind === 'projection' && view.figures.length > 1) {
      return '<div class="rp-struct-group"><p class="rp-struct__heading">' + esc(view.caption) + '</p>' +
        view.figures.map(function (fig) {
          return structureFigure(fig.structure, c.name + 'の' + fig.label, fig.label, fig.note || '');
        }).join('') + '</div>';
    }
    return view.figures.map(function (fig) {
      var caption = fig.label || view.caption;
      return structureFigure(fig.structure, c.name + 'の' + caption, caption, fig.note || view.note || '');
    }).join('');
  }

  function structureDetailState(c) {
    if (!SD) return 'missing';
    var view;
    try { view = SD.structureView(c); } catch (e) { return 'missing'; }
    if (!view) return 'missing';
    if (view.kind === 'fallback') return 'fallback';
    if (view.kind === 'missing') return 'missing';
    return 'full';
  }

  function compoundCard(id) {
    var c = fullById[id];
    if (!c) return '';
    var connected = nodeById.has(id);
    var ins = activeIncoming(id).slice().sort(byTypeThenId);
    var outs = activeOutgoing(id).slice().sort(byTypeThenId);
    var academicLinked = state.displayMode === 'academic' && ins.concat(outs).some(function (r) { return !!r.academic; });
    var region = regionsById[c.region];
    var detail = structureDetailState(c);
    var html = '';
    html += '<h2 id="rp-card-title">' + esc(c.name) + '</h2>';
    html += structureFigureBlock(c, connected);
    var stateNote;
    if (c.recordState !== 'confirmed') stateNote = '独立資料での確認が済んでいません。';
    else if (detail === 'fallback') stateNote = '物質データは確認済み。詳細構造は未収録です。';
    else if (detail === 'missing') stateNote = '物質データは確認済み。構造データは未整備です。';
    else stateNote = '構造データは確認済み。';
    html += '<p>' + stateBadge(c.recordState) + ' <span class="rp-card__note">' + stateNote + '</span></p>';
    html += '<p class="rp-card__note">示性式: <strong>' + esc(c.formulaDisplay || c.formula) +
      '</strong> ／ 分子式: <strong>' + esc(c.formula) + '</strong></p>';
    html += '<p class="rp-card__note">分野: ' + esc(regionName(c.region)) +
      (c.curriculum ? ' ／ 高校化学の必須物質リストに収録' : '') + '</p>';
    if (region && region.note) html += '<p class="rp-card__note">' + esc(region.note) + '</p>';
    html += '<dl class="rp-card__facts">' +
      '<div><dt>製法（入ってくる反応）</dt><dd>' + ins.length + ' 件</dd></div>' +
      '<div><dt>生成先（出ていく反応）</dt><dd>' + outs.length + ' 件</dd></div>' +
      '<div><dt>地図での分類</dt><dd>' + esc(regionName(c.region)) + '</dd></div>' +
      '</dl>';
    html += '<h3>ビルダーで開く</h3>';
    if (c.builder && c.builder.href) {
      html += '<a class="rp-build-link" href="' + esc(builderHref(c.builder.href)) + '" target="_blank" rel="noopener">' +
        '有機化学ビルダーで開く（focus=' + esc(c.id) + '）</a>';
    } else {
      html += '<p class="rp-empty">ビルダー収録外: この物質はビルダーの収録IDと対応していないため、リンクを表示しません。</p>';
    }
    if (connected) {
      html += '<div class="card__actions"><button type="button" class="btn" data-focus="' + esc(id) + '">この物質へズーム</button></div>';
    }
    html += '<h3>この物質の製法（' + ins.length + ' 件）</h3>' + compoundReactionList(ins, id, 'in');
    html += '<h3>この物質からの生成物（' + outs.length + ' 件）</h3>' + compoundReactionList(outs, id, 'out');
    if (c.pathState === 'covered' || (academicLinked && c.pathState !== 'out-of-scope')) {
      html += '<p class="rp-verification">反応経路: 製法 ' + ins.length + ' 件・生成先 ' + outs.length +
        ' 件を、収録した反応' + (academicLinked ? 'とアカデミック（大学レベル）の経路' : '') + 'から表示しています。</p>';
    } else {
      html += '<p class="rp-verification">反応経路の状態: ' +
        esc(DATA.states[c.pathState] ? DATA.states[c.pathState].label : c.pathState) + '。' +
        esc(DATA.states[c.pathState] ? DATA.states[c.pathState].note : '') + '</p>';
    }
    return html;
  }

  function compoundReactionList(list, nodeId, dir) {
    var c = fullById[nodeId];
    if (!list.length) {
      return '<p class="rp-empty">' + esc(Core.emptyReason(c ? c.pathState : 'unverified', dir, DATA.states)) + '</p>';
    }
    var selfNode = nodeById.get(nodeId);
    return '<ul class="rp-card__links">' + list.map(function (r) {
      var partners = r.substrates.concat(r.products).filter(function (p) { return p !== nodeId; });
      var partnerHtml = partners.map(function (pid) {
        var pc = compInfo.get(pid);
        if (!pc) return '';
        var badge = '';
        var pn = nodeById.get(pid);
        if (pn && selfNode && pn.island !== selfNode.island) {
          badge = '<span class="linkbtn__island" aria-hidden="true">' + islandNo(pn.island) + '</span>';
        }
        return '<button type="button" class="linkbtn" data-focus="' + esc(pid) + '" data-from="' + esc(nodeId) + '">' +
          badge + esc(pc.label || pc.name) + '</button>';
      }).join('・');
      return '<li><button type="button" class="rp-link" data-reaction="' + esc(r.id) + '">' + esc(reactionSummary(r)) + '</button>' +
        (r.academic ? ' <span class="rp-item__tag rp-item__tag--academic">アカデミック</span>' : '') +
        (partnerHtml ? '<div class="reactionrow__partners">相手: ' + partnerHtml + '</div>' : '') + '</li>';
    }).join('') + '</ul>';
  }

  /* ---- 反応カード ---- */
  function compoundName(id) { return fullById[id] ? fullById[id].label : id; }
  function compoundInline(id) {
    var c = fullById[id];
    if (!c) return esc(id);
    return '<button type="button" class="rp-link rp-link--inline" data-focus="' + esc(id) + '">' + esc(c.label) + '</button>';
  }
  function reactionSummary(r) {
    var subs = r.substrates.map(compoundName);
    var prods = r.products.length ? r.products.map(compoundName) : [r.productNote || '生成物の記載なし'];
    return r.typeLabel + ': ' + subs.join(' ＋ ') + ' → ' + prods.join(' ＋ ');
  }
  function regionSpan(r) {
    var set = {};
    r.substrates.concat(r.products).forEach(function (id) {
      var c = fullById[id];
      if (c) set[regionName(c.region)] = true;
    });
    var names = Object.keys(set);
    return names.length ? names.join(' → ') : '—';
  }
  function typeFor(type) {
    return (DATA && DATA.types && DATA.types[type]) || (A && A.types && A.types[type]) || null;
  }
  function typeCommon(type) {
    if (!type) return '';
    var html = '<div class="rp-common">';
    html += '<h3>共通の説明 — ' + esc(type.label) + '</h3>';
    html += '<p>' + esc(type.summary) + '</p>';
    if (type.schematic) {
      html += '<p class="rp-schematic">' + esc(type.schematic) + '</p>';
      html += '<span class="rp-figcap">模式図（原子団・結合の変化）。電子の動きを示す機構図は収録していません。</span>';
    }
    html += '</div>';
    return html;
  }
  function reactionEducationLabel(level) {
    if (level === 'high-school-standard') return '高校標準';
    if (level === 'high-school-extension') return '高校発展';
    return '';
  }
  function reactionEvidenceNote(r) {
    var note;
    if (r.evidenceKind === 'general-rule-application') {
      note = (r.academic ? '大学レベルの' : '高校化学の') + '一般則を既存の物質に適用した経路です。個別の実験で確認したものではありません。';
    } else if (r.evidenceKind === 'source-illustrated-transformation') {
      note = '資料が個別例として示す変換です。一般則を無条件に当てはめたものではありません。';
    } else {
      note = '独立資料の本文で確認済み。';
    }
    if (r.stepKind === 'multi-step') note += ' 多段階の総括として示し、中間体は物質として収録していません。';
    return note;
  }
  function reactionStateBadge(r) {
    if (!r.academic && r.state === 'confirmed' &&
        (r.evidenceKind === 'general-rule-application' || r.evidenceKind === 'source-illustrated-transformation')) {
      var states = DATA.states || {};
      var listed = states.listed || states.collected;
      var label = (listed && listed.label) || '収録済';
      return '<span class="rp-status">' + esc(label) + '</span>';
    }
    return stateBadge(r.state);
  }

  /* 反応式（構造式）SVG */
  var EQUATION_MODE_NOTES = {
    B: '係数・副生成物まで含む反応式です。元素収支は本ツールで計算しています。',
    N: '元素収支は合うが、塩の生成・中和・後処理などを省略した総括式です。',
    T: '反応物と生成物の構造だけを示す変換図です。試薬由来の生成物・プロトン源・保護基の脱着などは省略しており、完全な反応式ではありません。',
    P: '繰り返し単位 n で示す重合の模式式です。末端を省略しており、有限の鎖の完全な反応式ではありません。'
  };
  var REACTION_EQUATION_OPTS = { row: 200, maxWidth: 300, minScale: 0.55 };
  var REACTION_EQUATION_STACK_OPTS = { row: 200, maxWidth: 300, minScale: 0.55, stack: true };
  var EQUATION_STACK_MIN_WIDTH = 600;
  function svgViewBoxWidth(svg) {
    var vb = /viewBox="([^"]+)"/.exec(svg);
    if (!vb) return 0;
    var parts = String(vb[1]).trim().split(/\s+/);
    var width = parseFloat(parts[2]);
    return isFinite(width) ? width : 0;
  }
  function buildReactionEquationSvg(eq, ariaLabel) {
    return SD.renderEquation(eq, ariaLabel, REACTION_EQUATION_OPTS);
  }
  function buildCardEquationSvg(eq, ariaLabel) {
    var svg = buildReactionEquationSvg(eq, ariaLabel);
    if (svgViewBoxWidth(svg) > EQUATION_STACK_MIN_WIDTH) svg = SD.renderEquation(eq, ariaLabel, REACTION_EQUATION_STACK_OPTS);
    return svg;
  }
  function buildGeneralEquationSvg(eq, ariaLabel) {
    var svg = SD.renderEquation(eq, ariaLabel);
    if (svgViewBoxWidth(svg) > EQUATION_STACK_MIN_WIDTH) svg = SD.renderEquation(eq, ariaLabel, { stack: true });
    return svg;
  }
  function equationFigureMarkup(svg, caption, note, openLabel) {
    return '<figure class="rp-struct rp-eq-fig">' +
      (caption ? '<figcaption class="rp-struct__caption">' + esc(caption) + '</figcaption>' : '') +
      '<button type="button" class="rp-eq-open" data-eq-open="1" aria-haspopup="dialog" aria-label="' +
      esc(openLabel) + '"><span class="rp-struct__canvas">' + svg + '</span></button>' +
      (note ? '<p class="rp-struct__note">' + esc(note) + '</p>' : '') + '</figure>';
  }
  function compoundEquationItem(id, coef) {
    var c = fullById[id];
    if (!c) return { coef: coef, name: id, structure: null, fallback: true };
    var spec = c.structure || null;
    var fallback = !spec;
    try {
      var view = SD.structureView(c);
      var fig = view && view.figures && view.figures[0];
      if (fig && fig.structure) spec = fig.structure;
      if (view && (view.kind === 'fallback' || view.kind === 'missing')) fallback = true;
    } catch (e) { /* 登録 spec のまま */ }
    return { coef: coef, name: c.label || c.name || id, structure: spec, fallback: fallback };
  }
  function equationItemOf(item) {
    if (item.kind === 'species') {
      var sp = DATA.species && DATA.species[item.id];
      if (!sp) return { coef: item.coef, name: item.id, structure: null, fallback: true };
      return { coef: item.coef, name: sp.name || item.id, structure: sp.structure || null, fallback: !sp.structure };
    }
    if (item.kind === 'text') return { coef: item.coef, name: item.text, structure: null, fallback: true };
    return compoundEquationItem(item.id, item.coef);
  }
  function equationItems(list) { return (list || []).map(equationItemOf); }
  function derivedReactionEquation(r) {
    var left = r.substrates.map(function (id) { return compoundEquationItem(id, 1); });
    var right = r.products.length ? r.products.map(function (id) { return compoundEquationItem(id, 1); })
      : [{ coef: 1, name: r.productNote || '生成物の記載なし', structure: null, fallback: true }];
    return { arrow: 'to', above: '', below: '', left: left, right: right };
  }
  function itemsHaveFallback(items) { return (items || []).some(function (item) { return item.fallback; }); }
  function reactionEquationPlan(r) {
    var eq = r.equation;
    if (!eq) {
      return {
        caption: '主な物質の変換（係数・副生成物省略）',
        note: '係数・副生成物を省略し、反応物と主生成物の構造だけを示します。完全な反応式ではありません。',
        sources: [],
        equations: [{ label: '', eq: derivedReactionEquation(r) }]
      };
    }
    var caption = eq.title || (eq.mode === 'N' ? '正味の反応式（総括）'
      : eq.mode === 'B' ? '反応式（構造式）' : eq.mode === 'P' ? '重合反応の模式式' : '構造変換図');
    var note = [eq.explanation, EQUATION_MODE_NOTES[eq.mode]].filter(Boolean).join(' ');
    var equations;
    if (eq.variants && eq.variants.length) {
      equations = eq.variants.map(function (variant) {
        return {
          label: variant.label,
          eq: { arrow: variant.arrow, above: eq.above, below: eq.below, left: equationItems(variant.left), right: equationItems(variant.right) }
        };
      });
    } else {
      equations = [{ label: '', eq: { arrow: eq.arrow, above: eq.above, below: eq.below, left: equationItems(eq.left), right: equationItems(eq.right) } }];
    }
    return { caption: caption, note: note, sources: (eq.sources && eq.sources.length) ? eq.sources : (r.sources || []), equations: equations };
  }
  function equationFigureBlock(equation, caption, note, aria, openLabel) {
    var svg;
    try { svg = buildCardEquationSvg(equation, aria); } catch (e) { svg = ''; }
    if (!svg) {
      return '<figure class="rp-struct rp-struct--fallback"><figcaption class="rp-struct__caption">' +
        esc(caption) + '</figcaption><p class="rp-struct__note">反応式を表示できませんでした。根拠のない式を推定して表示することはありません。</p></figure>';
    }
    return equationFigureMarkup(svg, caption, note, openLabel || '反応式を拡大');
  }
  function reactionEquationFigure(r, ariaExtra) {
    if (!SD || !SD.renderEquation) {
      return '<p class="rp-struct-missing">構造データを読み込めないため、反応式を表示していません。</p>';
    }
    var plan = reactionEquationPlan(r);
    var note = plan.note;
    var anyFallback = plan.equations.some(function (entry) {
      return itemsHaveFallback(entry.eq.left) || itemsHaveFallback(entry.eq.right);
    });
    if (anyFallback) note += ' 示性式・名称で表示している項目があります（構造式ではありません）。';
    if (plan.sources && plan.sources.length) note += ' 式の根拠: ' + plan.sources.join('／');
    var ariaBase = '反応式（構造式）。' + r.substrates.map(compoundName).join('と') + 'から' +
      (r.products.length ? r.products.map(compoundName).join('と') : (r.productNote || '生成物')) + 'へ。' + (ariaExtra || '');
    return plan.equations.map(function (entry) {
      var caption = entry.label ? plan.caption + '（' + entry.label + '）' : plan.caption;
      var openLabel = ariaExtra ? '反応式を拡大。' + ariaBase + (entry.label || '') : '反応式を拡大';
      return equationFigureBlock(entry.eq, caption, note, ariaBase + (entry.label || ''), openLabel);
    }).join('');
  }

  function reactionTierMeta(r) {
    if (r.academic) {
      return '<p class="rp-card__tier rp-card__tier--academic">' +
        (r.educationLevel === 'high-school-standard' ? '高校標準（大学レベルから移行）' : '大学レベル（アカデミック）') +
        (r.stepKind === 'multi-step' ? '／多段階の総括' : '／一段階（direct）') + '</p>';
    }
    var eduLabel = reactionEducationLabel(r.educationLevel);
    return '<p class="rp-card__tier rp-card__tier--' + (r.tier === 'primary' ? 'primary' : 'secondary') + '">' +
      (r.tier === 'primary' ? '主要経路（太い実線）' : '補助経路（細い点線）') + (eduLabel ? '／' + eduLabel : '') + '</p>';
  }
  function reactionEvidenceRow(r) {
    if (r.academic) {
      return '<p><span class="rp-status rp-status--academic">アカデミック</span> <span class="rp-card__note">' + esc(reactionEvidenceNote(r)) + '</span></p>';
    }
    return '<p>' + reactionStateBadge(r) + ' <span class="rp-card__note">' + esc(reactionEvidenceNote(r)) + '</span></p>';
  }

  function reactionCard(id) {
    var g = groupOfReaction(id);
    if (!g || g.size <= 1) {
      var one = findReaction(id);
      return one ? reactionCardOne(one) : '';
    }
    return reactionCardGroup(g);
  }

  function reactionCardOne(r) {
    var type = typeFor(r.type) || { label: r.typeLabel, summary: '', schematic: '' };
    var subText = r.substrates.map(compoundName).join(' ＋ ');
    var prodText = r.products.length ? r.products.map(compoundName).join(' ＋ ') : (r.productNote || '生成物の記載なし');
    var subs = r.substrates.map(compoundInline).join(' ＋ ');
    var prods = r.products.length ? r.products.map(compoundInline).join(' ＋ ') : esc(r.productNote || '生成物の記載なし');
    var html = '';
    html += '<h2 id="rp-card-title">' + esc(type.label) + 'の反応</h2>';
    html += reactionTierMeta(r);
    html += '<p class="rp-card__formula">' + esc(subText) + ' → ' + esc(prodText) + '</p>';
    html += reactionEvidenceRow(r);
    if (r.scope) html += '<h3>適用範囲</h3><p>' + esc(r.scope) + '</p>';
    if (r.stepKind === 'multi-step' && r.steps && r.steps.length) {
      html += '<h3>段階（総括）</h3><ol class="rp-card__list rp-academic-steps">' +
        r.steps.map(function (step) { return '<li>' + esc(step) + '</li>'; }).join('') + '</ol>' +
        '<p class="rp-card__note">地図の線は総括した経路で、中間体は物質として収録していません。</p>';
    }
    if (r.academic && r.basedOnHeld) {
      html += '<p class="rp-card__note">保留反応 ' + esc(r.basedOnHeld) + ' と同じ組合せを含むが、新しい出典で確認した内容として別に記録している。</p>';
    }
    html += '<p class="card__actions"><button type="button" class="btn" data-action="fit-reaction" data-id="' +
      esc(r.id) + '">この反応の端点を表示</button></p>';
    html += typeCommon(type);
    html += '<h3>この反応の個別情報</h3>';
    html += reactionEquationFigure(r);
    html += '<dl class="rp-dl">';
    html += '<div><dt>基質</dt><dd>' + subs + '</dd></div>';
    html += '<div><dt>試薬</dt><dd>' + ((r.reagents && r.reagents.length) ? esc(r.reagents.join('・')) : '個別の記載なし') + '</dd></div>';
    html += '<div><dt>生成物</dt><dd>' + prods +
      (r.productNote && r.products.length ? '<br><span class="rp-card__note">' + esc(r.productNote) + '</span>' : '') + '</dd></div>';
    html += '<div><dt>条件</dt><dd>' + (r.conditions ? esc(r.conditions) : '個別の記載なし') + '</dd></div>';
    html += '<div><dt>例外・注意</dt><dd>' + (r.note ? esc(r.note) : '個別の記載なし') + '</dd></div>';
    html += '<div><dt>分野</dt><dd>' + esc(regionSpan(r)) + '</dd></div>';
    html += '</dl>';
    html += '<p class="rp-verification">検証記録: ' + ((r.sources && r.sources.length) ? esc(r.sources.join('／')) : '記録なし') + '。</p>';
    html += '<p class="rp-card__note">実験の実施手順・試薬量・濃度・装置の使い方は収録していません。</p>';
    return html;
  }

  function reactionMemberHeading(r) {
    var conditions = r.conditions ? String(r.conditions) : '';
    if (conditions && conditions.length <= 24) return conditions;
    if (r.reagents && r.reagents.length) return r.reagents[0];
    if (conditions) return conditions.slice(0, 22) + '…';
    return '条件の記載なし';
  }

  function reactionCardGroup(group) {
    var members = group.members || [];
    if (!members.length) return '';
    var rep = group.members && group.members.length ? group.members[0] : null;
    var commonType = members.every(function (m) { return m.type === members[0].type; }) ? typeFor(members[0].type) : null;
    var subText = rep ? rep.substrates.map(compoundName).join(' ＋ ') : '';
    var prodText = rep ? (rep.products.length ? rep.products.map(compoundName).join(' ＋ ') : (rep.productNote || '生成物の記載なし')) : '';
    var html = '';
    html += '<h2 id="rp-card-title">' + esc('条件別の反応 ' + members.length + '件') + '</h2>';
    html += '<p class="rp-card__tier rp-card__tier--group">' + esc(group.typeLabel) + '／同じ基質と生成物の反応を、条件ごとにまとめています。</p>';
    html += '<p class="rp-card__formula">' + esc(subText) + ' → ' + esc(prodText) + '</p>';
    html += '<p class="card__actions"><button type="button" class="btn" data-action="fit-reaction" data-id="' +
      esc(group.representativeId) + '">この反応の端点を表示</button></p>';
    if (commonType) html += typeCommon(commonType);
    members.forEach(function (r) {
      html += '<section class="rp-card__group-member" data-reaction-id="' + esc(r.id) + '">';
      html += '<h3 class="rp-card__group-heading">' + esc(reactionMemberHeading(r)) + '</h3>';
      html += reactionTierMeta(r);
      html += reactionEvidenceRow(r);
      if (r.scope) html += '<p class="rp-card__note">適用範囲: ' + esc(r.scope) + '</p>';
      if (r.stepKind === 'multi-step' && r.steps && r.steps.length) {
        html += '<ol class="rp-card__list rp-academic-steps">' + r.steps.map(function (step) { return '<li>' + esc(step) + '</li>'; }).join('') + '</ol>';
      }
      html += reactionEquationFigure(r, '、条件 ' + reactionMemberHeading(r));
      html += '<dl class="rp-dl">';
      html += '<div><dt>試薬</dt><dd>' + ((r.reagents && r.reagents.length) ? esc(r.reagents.join('・')) : '個別の記載なし') + '</dd></div>';
      html += '<div><dt>生成物</dt><dd>' + (r.products.length ? r.products.map(compoundInline).join(' ＋ ') : esc(r.productNote || '生成物の記載なし')) + '</dd></div>';
      html += '<div><dt>条件</dt><dd>' + (r.conditions ? esc(r.conditions) : '個別の記載なし') + '</dd></div>';
      html += '<div><dt>例外・注意</dt><dd>' + (r.note ? esc(r.note) : '個別の記載なし') + '</dd></div>';
      html += '<div><dt>分野</dt><dd>' + esc(regionSpan(r)) + '</dd></div>';
      html += '</dl>';
      html += '<p class="rp-verification">検証記録: ' + ((r.sources && r.sources.length) ? esc(r.sources.join('／')) : '記録なし') + '。</p>';
      html += '</section>';
    });
    html += '<p class="rp-card__note">実験の実施手順・試薬量・濃度・装置の使い方は収録していません。</p>';
    return html;
  }

  /* ---- 特別図のカード ---- */
  function rDefsList(defs) {
    if (!defs || !defs.length) return '';
    return '<ul class="rp-card__list rp-rdefs">' + defs.map(function (text) { return '<li>' + esc(text) + '</li>'; }).join('') + '</ul>';
  }
  function classStructureFigure(n) {
    if (!SD) return '<p class="rp-struct-missing">構造データを読み込めないため、一般構造を表示していません。</p>';
    var html = structureFigure(n.structure, n.name + 'の一般構造', '一般構造（分類の共通骨格）',
      '原子団と結合の変化を示す一般構造です。具体物質の構造ではありません。');
    if (!html) html = '<p class="rp-struct-missing">一般構造を表示できませんでした。</p>';
    html += '<h3>Rの定義</h3>' + rDefsList(n.rDefs);
    return html;
  }
  function classCard(id) {
    var n = classNodeById[id];
    if (!n || !DATA.classMap) return '';
    var ins = DATA.classMap.edges.filter(function (e) { return e.to === id; });
    var outs = DATA.classMap.edges.filter(function (e) { return e.from === id; });
    function edgeText(e) {
      return (classNodeById[e.from] || {}).name + ' → ' + (classNodeById[e.to] || {}).name + '（' + e.label + '／' + e.conditions + '）';
    }
    function edgeList(list) {
      if (!list.length) return '<p class="rp-empty">この図に該当する変換はありません。</p>';
      return '<ul class="rp-card__links">' + list.map(function (e) {
        return '<li><button type="button" class="rp-link" data-kind="class-edge" data-id="' + esc(e.id) + '">' + esc(edgeText(e)) + '</button></li>';
      }).join('') + '</ul>';
    }
    var html = '<h2 id="rp-card-title">' + esc(n.name) + '</h2>';
    html += '<p class="rp-card__note">官能基変換の一般図 — 分類の説明であり、個別物質の反応ではありません。</p>';
    html += '<p>' + stateBadge('confirmed') + ' <span class="rp-card__note">分類間の代表的な変換として、独立資料の各節で確認済み。個別反応 ' +
      DATA.meta.confirmedReactionCount + ' 件には加算しません。</span></p>';
    html += '<h3>この分類の一般構造</h3>' + classStructureFigure(n);
    html += '<h3>一般適用範囲</h3><p>' + esc(n.scope) + '</p>';
    html += '<h3>例外・注意</h3><ul class="rp-card__list">' + n.exceptions.map(function (t) { return '<li>' + esc(t) + '</li>'; }).join('') + '</ul>';
    html += '<h3>この分類へ進む変換（' + ins.length + ' 件）</h3>' + edgeList(ins);
    html += '<h3>この分類から進む変換（' + outs.length + ' 件）</h3>' + edgeList(outs);
    html += '<h3>資料</h3><p class="rp-card__note">' + n.sources.map(esc).join('／') + '</p>';
    return html;
  }
  function equationHasFormal(eq) {
    var found = false;
    ['left', 'right'].forEach(function (side) {
      (eq[side] || []).forEach(function (item) {
        (item.structure.atoms || []).forEach(function (a) {
          if (a.label === '[O]' || a.label === '[H]') found = true;
        });
      });
    });
    return found;
  }
  function classEdgeCard(id) {
    var e = classEdgeById[id];
    if (!e) return '';
    var from = classNodeById[e.from];
    var to = classNodeById[e.to];
    var type = DATA.types[e.type] || { label: e.label, summary: '', schematic: '' };
    var html = '<h2 id="rp-card-title">' + esc(e.label) + ': ' + esc(from ? from.name : e.from) + ' → ' + esc(to ? to.name : e.to) + '</h2>';
    html += '<p class="rp-card__note">官能基変換の一般図の1経路 — 分類間の一般化であり、個別物質の反応ではありません。</p>';
    html += '<p>' + stateBadge('confirmed') + ' <span class="rp-card__note">独立資料の各節で確認済み。個別反応 ' + DATA.meta.confirmedReactionCount + ' 件には加算しません。</span></p>';
    var eqSvg = '';
    try { eqSvg = buildGeneralEquationSvg(e.equation, '一般反応式（構造式）'); } catch (err) { eqSvg = ''; }
    html += '<h3>一般反応式（構造式）</h3>';
    if (eqSvg) html += equationFigureMarkup(eqSvg, '一般反応式（構造式）',
      '係数・副生成物・矢印を含む一般化した反応式です。具体物質の反応条件を示すものではありません。', '一般反応式を拡大');
    else html += '<p class="rp-empty">一般反応式を表示できませんでした。</p>';
    html += '<h3>Rの定義（この式）</h3>' + rDefsList(e.rDefs);
    if (equationHasFormal(e.equation)) {
      html += '<p class="rp-card__note">式の [O]・[H] は酸化・還元の形式当量で、試薬の単原子を意味しません。電子の移動を示す機構図ではなく、結合変化を示す模式反応式です。</p>';
    }
    html += typeCommon(type);
    html += '<p class="rp-card__note">共通説明は同じ反応種別に共通する模式です。この変換の反応物・生成物・係数は、上の一般反応式を正とします。</p>';
    html += '<h3>この一般変換</h3><dl class="rp-dl">';
    html += '<div><dt>向き</dt><dd>' + esc(from ? from.name : e.from) + ' → ' + esc(to ? to.name : e.to) + '</dd></div>';
    html += '<div><dt>条件</dt><dd>' + esc(e.conditions) + '</dd></div>';
    html += '<div><dt>適用</dt><dd>一般図ではこの向きの代表的な変換として扱う。分類内のすべての物質に無条件で当てはまる変換ではない。</dd></div>';
    html += '<div><dt>注意</dt><dd>' + esc(e.note) + '</dd></div></dl>';
    html += '<h3>資料</h3><p class="rp-card__note">' + e.sources.map(esc).join('／') + '</p>';
    return html;
  }
  function aromaticCard(id) {
    var n = aromaticNodeById[id];
    if (!n || !DATA.aromaticMap) return '';
    var c = fullById[id] || null;
    var formula = c ? c.formula : n.formula;
    var ins = DATA.aromaticMap.edges.filter(function (e) { return e.to === id; });
    var outs = DATA.aromaticMap.edges.filter(function (e) { return e.from === id || e.coFrom === id; });
    function edgeList(list) {
      if (!list.length) return '<p class="rp-empty">この図に該当する変換はありません。</p>';
      return '<ul class="rp-card__links">' + list.map(function (e) {
        var from = aromaticNodeById[e.from]; var to = aromaticNodeById[e.to];
        var co = e.coFrom ? aromaticNodeById[e.coFrom] : null;
        var title = (from ? (from.label || from.name) : e.from) + (co ? ' ＋ ' + (co.label || co.name) : '') + ' → ' + (to ? (to.label || to.name) : e.to);
        return '<li><button type="button" class="rp-link" data-kind="aromatic-edge" data-id="' + esc(e.id) + '">' + esc(title) + '（' + esc(e.label) + '／' + esc(e.conditions) + '）</button></li>';
      }).join('') + '</ul>';
    }
    var html = '<h2 id="rp-card-title">' + esc(n.name) + '</h2>';
    html += structureFigure(n.structure, n.name + 'の構造式', '構造式（完全構造）', '水素原子まで明示した構造式です。');
    html += '<p class="rp-card__note">分子式: <strong>' + esc(formula) + '</strong></p>';
    html += '<p class="rp-card__note">' + esc(DATA.aromaticMap.note) + '</p>';
    html += '<dl class="rp-card__facts">' +
      '<div><dt>この物質へ進む変換</dt><dd>' + ins.length + ' 件</dd></div>' +
      '<div><dt>この物質から進む変換</dt><dd>' + outs.length + ' 件</dd></div></dl>';
    html += '<h3>この物質へ進む変換（' + ins.length + ' 件）</h3>' + edgeList(ins);
    html += '<h3>この物質から進む変換（' + outs.length + ' 件）</h3>' + edgeList(outs);
    if (c && c.builder && c.builder.href) {
      html += '<h3>ビルダーで開く</h3><a class="rp-build-link" href="' + esc(builderHref(c.builder.href)) + '" target="_blank" rel="noopener">有機化学ビルダーで開く（focus=' + esc(c.id) + '）</a>';
    }
    if (nodeById.has(id)) {
      html += '<p class="card__actions"><button type="button" class="btn" data-focus="' + esc(id) + '">6 島マップでこの物質へ移動</button></p>';
    }
    html += '<h3>資料</h3><p class="rp-card__note">' + n.sources.map(esc).join('／') + '</p>';
    return html;
  }
  function aromaticEdgeCard(id) {
    var e = aromaticEdgeById[id];
    if (!e) return '';
    var from = aromaticNodeById[e.from];
    var to = aromaticNodeById[e.to];
    var co = e.coFrom ? aromaticNodeById[e.coFrom] : null;
    var type = DATA.types[e.type] || { label: e.label, summary: '', schematic: '' };
    var title = (from ? from.name : e.from) + (co ? ' ＋ ' + (co.name || e.coFrom) : '') + ' → ' + (to ? to.name : e.to);
    var html = '<h2 id="rp-card-title">' + esc(e.label) + ': ' + esc(title) + '</h2>';
    html += '<p class="rp-card__note">芳香族の反応経路(簡易版)の1変換（この図の収録物質・変換のみ）。</p>';
    html += typeCommon(type);
    html += '<dl class="rp-dl">';
    html += '<div><dt>向き</dt><dd>' + esc(title) + '</dd></div>';
    html += '<div><dt>条件</dt><dd>' + esc(e.conditions) + '</dd></div>';
    html += '<div><dt>要約</dt><dd>' + esc(e.summary) + '</dd></div>';
    html += '<div><dt>中間体・注意</dt><dd>' + esc(e.note) + '</dd></div></dl>';
    html += '<h3>資料</h3><p class="rp-card__note">' + e.sources.map(esc).join('／') + '</p>';
    return html;
  }

  /* ------------------------------------------------------------------
   * 物質・反応・チップの選択
   * ------------------------------------------------------------------ */
  function selectNode(id, opts) {
    var info = compInfo.get(id);
    if (!info) return;
    state.selectedKind = 'compound';
    state.selectedId = id;
    state.selectedEdge = null;
    previewReaction = null;
    clearSpecialSelection();
    highlight(id, null);
    renderAcademicOverlay(null);
    // 関連物質・隠れていた経路線を強調する（視点は動かさない＝自動ズームアウトしない）
    if (nodeById.has(id)) renderFocusNetwork(id);
    else clearFocusNetwork();
    openCard('compound', id);
    state.showingAllRoutes = false;
    syncRoutebar();
    if (!opts || !opts.noHistory) {
      try {
        var u = new URL(location.href);
        u.searchParams.set('focus', id);
        history.replaceState(null, '', u.pathname + u.search + u.hash);
      } catch (e) { /* noop */ }
    }
  }

  function selectEdge(e) {
    state.selectedKind = 'reaction';
    state.selectedId = e.reactionIds[0] || e.id;
    state.selectedEdge = e.id;
    state.showingAllRoutes = false;
    syncRoutebar();
    previewReaction = null;
    clearSpecialSelection();
    clearHighlight();
    highlight(null, e.id);
    renderAcademicOverlay(null);
    var r = e.reactionIds.length ? findReaction(e.reactionIds[0]) : null;
    if (r) renderFocusReaction(r, null);
    if (e.reactionIds.length) openCard('reaction', displayIdFor(e.reactionIds[0]));
  }

  function selectChip(c) {
    state.selectedKind = 'compound';
    state.selectedId = c.from;
    state.selectedEdge = null;
    state.showingAllRoutes = false;
    syncRoutebar();
    previewReaction = null;
    clearSpecialSelection();
    clearFocusNetwork();
    highlight(c.from, null);
    var from = compInfo.get(c.from);
    var target = c.targetId ? compInfo.get(c.targetId) : null;
    var where = target && c.targetIsland
      ? '（' + islandNo(c.targetIsland) + ' ' + islandTitle(c.targetIsland) + ' の ' + (target.label || target.name) + '）'
      : (target ? '（' + (target.label || target.name) + '）' : '（反応の行き先は分類：アミノ酸類）');
    var jumpBtn = (c.targetId && nodeById.has(c.targetId))
      ? '<div class="card__actions card__actions--tight"><button type="button" class="btn btn--primary" data-focus="' +
        esc(c.targetId) + '" data-from="' + esc(c.from) + '">' + islandNo(c.targetIsland) + ' ' +
        esc(target ? (target.label || target.name) : c.targetId) + ' へ移動</button></div>'
      : '';
    var html = '<div class="card__head"><div><p class="card__eyebrow">' +
      (c.direction === 'in' ? 'よそから受け取る反応' : '移動チップ / 相手試薬') + ' / ' + esc(islandTitle((nodeById.get(c.from) || {}).island)) + '</p>' +
      '<h2 id="rp-card-title">' + esc((from ? from.name : c.from) + ' の反応') + '</h2>' +
      '<p class="rp-card__formula">行き先: ' + esc(where) + '</p></div>' +
      '<button type="button" class="card__expand" data-expand aria-expanded="false" aria-label="カードを広げる">広げる</button>' +
      '<button type="button" class="card__close" data-close aria-label="閉じる">×</button></div>' + jumpBtn +
      '<ul class="rxlist">' + reactionRows(c.reactionIds) + '</ul>';
    cardEl.innerHTML = html;
    resetCardExpand();
    cardEl.hidden = false;
    cardEl.classList.add('is-open');
    document.body.classList.add('card-open');
    cardEl.scrollTop = 0;
  }

  function reactionRows(ids) {
    return ids.map(function (rid) {
      var r = findReaction(rid);
      if (!r) return '';
      var subs = r.substrates.map(function (s) { var c = compInfo.get(s); return c ? (c.label || c.name) : s; }).join(' + ');
      var prods = r.products.map(function (p) { var c = compInfo.get(p); return c ? (c.label || c.name) : p; }).join(' + ');
      return '<li class="rx"><div class="rx__top"><span class="rx__type">' + esc(r.typeLabel || r.type) + '</span>' +
        '<span class="rx__tier">' + (r.academic ? '大学' : (r.tier === 'primary' ? '主要' : '補助')) + '</span></div>' +
        '<p class="rx__eq">' + esc(subs || '—') + ' → ' + esc(prods || 'アミノ酸類') + '</p>' +
        '<p class="rx__cond">' + esc(r.conditions || '') + '</p>' +
        (r.note ? '<p class="rx__note">' + esc(r.note) + '</p>' : '') +
        (r.sources && r.sources.length ? '<p class="rx__src">資料: ' + esc(r.sources.join(' / ')) + '</p>' : '') + '</li>';
    }).join('');
  }

  function fitReactionEndpoints(id) {
    var r = findReaction(id);
    if (!r) return;
    var ids = [];
    r.substrates.concat(r.products).forEach(function (pid) {
      if (nodeById.has(pid) && ids.indexOf(pid) < 0) ids.push(pid);
    });
    if (!ids.length) return;
    var minX = Infinity, minY = Infinity, maxX = -Infinity, maxY = -Infinity;
    ids.forEach(function (pid) {
      var n = nodeById.get(pid);
      minX = Math.min(minX, n.x); minY = Math.min(minY, n.y);
      maxX = Math.max(maxX, n.x + n.w); maxY = Math.max(maxY, n.y + n.h);
    });
    var rect = stage.getBoundingClientRect();
    var availW, availH;
    if (window.innerWidth > 760) { availW = Math.max(200, rect.width - 400); availH = rect.height; }
    else { availW = rect.width; availH = Math.max(160, rect.height * 0.44); }
    var pad = 48;
    var w = Math.max(1, maxX - minX), h = Math.max(1, maxY - minY);
    var k = Math.min((availW - pad * 2) / w, (availH - pad * 2) / h);
    k = Math.max(MIN_K, Math.min(0.85, k));
    var cx = (minX + maxX) / 2, cy = (minY + maxY) / 2;
    animateTo({ k: k, tx: availW / 2 - cx * k, ty: availH / 2 - cy * k }, 340);
  }

  /* ------------------------------------------------------------------
   * カード内イベント
   * ------------------------------------------------------------------ */
  cardEl.addEventListener('click', function (ev) {
    if (ev.target.closest('[data-close]')) { closeCard(true); return; }
    if (ev.target.closest('[data-expand]')) { setCardExpanded(!cardEl.classList.contains('is-expanded')); return; }
    var eqBtn = ev.target.closest('[data-eq-open]');
    if (eqBtn) { ev.preventDefault(); openEquationDialog(eqBtn); return; }
    var action = ev.target.closest('[data-action="fit-reaction"]');
    if (action) { ev.preventDefault(); fitReactionEndpoints(action.getAttribute('data-id')); return; }
    var kindBtn = ev.target.closest('[data-kind]');
    if (kindBtn) {
      var k = kindBtn.getAttribute('data-kind');
      var kid = kindBtn.getAttribute('data-id');
      if (k === 'class' || k === 'class-edge' || k === 'aromatic' || k === 'aromatic-edge') {
        selectSpecial(k, kid);
      } else {
        openCard(k, kid);
      }
      return;
    }
    var f = ev.target.closest('[data-focus]');
    if (f) {
      var targetId = f.dataset.focus;
      if (nodeById.has(targetId)) {
        if (f.dataset.from) jumpToNode(targetId, { fromId: f.dataset.from });
        else focusNode(targetId, { fitNetwork: false });
      } else {
        selectNode(targetId);
      }
      return;
    }
    var r = ev.target.closest('[data-reaction]');
    if (r) {
      var rid = r.dataset.reaction;
      var rel = findReaction(rid);
      if (!rel) return;
      var cur = state.selectedId;
      var edges = MAP.edges.filter(function (x) { return x.reactionIds.indexOf(rid) >= 0; });
      var edge = null;
      if (cur) {
        edge = edges.filter(function (x) { return x.from === cur || x.to === cur; })[0] || null;
      }
      if (!edge) edge = edges[0] || null;
      if (edge) { selectEdge(edge); return; }
      var chips = MAP.chips.filter(function (x) { return x.reactionIds.indexOf(rid) >= 0; });
      var chip = null;
      if (cur) {
        chip = chips.filter(function (x) { return x.from === cur || x.targetId === cur; })[0] || null;
      }
      if (!chip) chip = chips[0] || null;
      if (chip) { selectChip(chip); return; }
      state.selectedKind = 'reaction';
      state.selectedId = displayIdFor(rid);
      state.selectedEdge = null;
      openCard('reaction', displayIdFor(rid));
    }
  });

  function previewReactionLine(rid) {
    previewReaction = rid;
    MAP.edges.forEach(function (e) {
      edgeEls[e.id].classList.toggle('is-active', e.reactionIds.indexOf(rid) >= 0);
    });
    renderAcademicOverlay(rid);
  }
  function clearReactionPreview() {
    if (!previewReaction) return;
    previewReaction = null;
    highlight(state.selectedKind === 'compound' ? state.selectedId : null, state.selectedEdge);
    renderAcademicOverlay(state.selectedKind === 'reaction' ? state.selectedId : null);
  }
  cardEl.addEventListener('pointerover', function (ev) {
    var b = ev.target.closest('[data-reaction]');
    if (b) previewReactionLine(b.getAttribute('data-reaction'));
  });
  cardEl.addEventListener('pointerout', function (ev) {
    if (ev.target.closest('[data-reaction]')) clearReactionPreview();
  });
  cardEl.addEventListener('focusin', function (ev) {
    var b = ev.target.closest('[data-reaction]');
    if (b) previewReactionLine(b.getAttribute('data-reaction'));
  });
  cardEl.addEventListener('focusout', function (ev) {
    if (ev.target.closest('[data-reaction]')) clearReactionPreview();
  });

  /* ------------------------------------------------------------------
   * 反応式の拡大ダイアログ
   * ------------------------------------------------------------------ */
  function clearEquationDialogBody() {
    if (!eqDialogBody) return;
    while (eqDialogBody.firstChild) eqDialogBody.removeChild(eqDialogBody.firstChild);
  }
  function prepareEquationDialogSvg(source) {
    var clone = source.cloneNode(true);
    if (clone.removeAttribute) clone.removeAttribute('id');
    var withId = clone.querySelectorAll ? clone.querySelectorAll('[id]') : [];
    Array.prototype.forEach.call(withId, function (node) { node.removeAttribute('id'); });
    var vb = clone.getAttribute ? clone.getAttribute('viewBox') : '';
    var parts = vb ? String(vb).trim().split(/[\s,]+/) : [];
    var width = parseFloat(parts[2]);
    var height = parseFloat(parts[3]);
    if (isFinite(width) && isFinite(height) && width > 0 && height > 0) {
      clone.setAttribute('width', String(Math.ceil(width)));
      clone.setAttribute('height', String(Math.ceil(height)));
      if (clone.style) { clone.style.width = Math.ceil(width) + 'px'; clone.style.height = Math.ceil(height) + 'px'; }
    }
    return clone;
  }
  function openEquationDialog(trigger) {
    if (!eqDialogEl || !eqDialogBody || !trigger) return;
    var source = trigger.querySelector ? trigger.querySelector('.rp-struct__canvas svg') : null;
    if (!source) return;
    clearEquationDialogBody();
    eqDialogBody.appendChild(prepareEquationDialogSvg(source));
    var fig = trigger.closest ? trigger.closest('.rp-eq-fig') : null;
    var cap = fig && fig.querySelector ? fig.querySelector('.rp-struct__caption') : null;
    if (eqDialogTitle) eqDialogTitle.textContent = (cap && cap.textContent ? String(cap.textContent).trim() : '') || '反応式';
    eqDialogOpener = trigger;
    closePositionPopover(false);
    if (typeof eqDialogEl.showModal === 'function') eqDialogEl.showModal();
    else eqDialogEl.setAttribute('open', '');
    if (eqDialogClose) eqDialogClose.focus();
  }
  function closeEquationDialog(restoreFocus) {
    var opener = eqDialogOpener;
    eqDialogOpener = null;
    if (eqDialogEl) {
      if (eqDialogEl.open && typeof eqDialogEl.close === 'function') eqDialogEl.close();
      else if (eqDialogEl.open) eqDialogEl.removeAttribute('open');
    }
    clearEquationDialogBody();
    if (restoreFocus !== false && opener && !cardEl.hidden && document.contains(opener) && opener.focus) opener.focus();
  }
  function onEquationDialogClose() {
    var opener = eqDialogOpener;
    eqDialogOpener = null;
    clearEquationDialogBody();
    if (opener && !cardEl.hidden && document.contains(opener) && opener.focus) opener.focus();
  }

  /* ------------------------------------------------------------------
   * このアプリについて（#rp-about）
   * ------------------------------------------------------------------ */
  function openAbout() {
    if (!aboutEl) return;
    closeEquationDialog(false);
    closeCard(false);
    closePositionPopover(false);
    // 収録一覧は初回表示のここで生成する（起動時の 3,500 要素生成を避ける）
    ensureLists();
    applyAboutSearch(searchEl ? searchEl.value : '');
    if (typeof aboutEl.showModal === 'function') aboutEl.showModal();
    else aboutEl.setAttribute('open', '');
  }
  function closeAbout() {
    if (aboutEl && aboutEl.open) aboutEl.close();
  }

  function activateListEntity(kind, id) {
    closeAbout();
    returnFocus = aboutButton || searchEl;
    if (kind === 'compound') {
      if (nodeById.has(id)) jumpToNode(id, { fromId: null });
      else selectNode(id);
    } else {
      var rid = displayIdFor(id);
      state.selectedKind = 'reaction';
      state.selectedId = rid;
      state.selectedEdge = null;
      openCard('reaction', rid);
      var r = findReaction(rid);
      if (r) fitReactionEndpoints(rid);
    }
  }

  function setSearchStatus(text) {
    if (searchStatusEl && searchStatusEl.textContent !== text) searchStatusEl.textContent = text;
  }

  function buildNotice() {
    if (!DATA) return;
    var breakdown = normalEvidenceBreakdown();
    var summary = '物質 ' + DATA.meta.compoundCount + ' 件（うち高校化学の必須 ' + DATA.meta.requiredCount +
      ' 件）を収録。反応に関与する ' + DATA.meta.connectedCount + ' 物質と収録反応 ' +
      DATA.meta.reactionCount + ' 件' + (breakdown ? '（' + breakdown + '）' : '') +
      'を1つのネットワークとして配置し、残り ' + DATA.meta.isolatedCount + ' 物質は外縁の棚に表示しています。';
    var note = '確認できなかった反応 ' + DATA.meta.heldReactionCount +
      ' 件は公開データに含めていません。孤立ノードは、確認済みの経路が見つかっていないことを示し、「生成しない」という意味ではありません。' +
      (DATA.classMap ? ' ' + DATA.meta.classMapNote : '');
    var summaryEl = document.getElementById('rp-data-summary');
    var noteEl = document.getElementById('rp-data-note');
    if (summaryEl) summaryEl.textContent = summary;
    if (noteEl) noteEl.textContent = note;
    var status = document.getElementById('rp-data-status');
    if (status) {
      status.textContent = 'データ版 ' + DATA.meta.version + ' ／ 物質 ' + DATA.meta.compoundCount +
        ' 件 ／ 収録反応 ' + DATA.meta.reactionCount + ' 件（非公開の保留 ' + DATA.meta.heldReactionCount + ' 件）';
    }
    var scopeEl = document.getElementById('rp-scope-note');
    if (scopeEl) scopeEl.textContent = DATA.meta.scopeNote;
    var classNoteEl = document.getElementById('rp-classmap-note');
    if (classNoteEl && DATA.classMap) {
      classNoteEl.textContent = DATA.meta.classMapNote + ' 資料: ' + DATA.classMap.sourceBook + ' の各節（' + DATA.classMap.verifiedAt + ' 確認）。';
    }
    var aromaticNoteEl = document.getElementById('rp-aromap-note');
    if (aromaticNoteEl && DATA.aromaticMap) {
      aromaticNoteEl.textContent = '「' + DATA.aromaticMap.title + '」は ' + DATA.aromaticMap.nodeCount + ' 物質・' +
        DATA.aromaticMap.edgeCount + ' 変換を、完全構造式（全原子・全結合）で示した独立の図です。' + DATA.aromaticMap.note +
        ' 資料: ' + DATA.aromaticMap.sourceBook + ' の各節（' + DATA.aromaticMap.verifiedAt + ' 確認）。';
    }
    var dataEl = document.getElementById('rp-data-note-long');
    if (dataEl) {
      dataEl.textContent = DATA.meta.dataNote + ' 反応の根拠は ' + DATA.meta.sourceBook +
        ' の各節本文などを用い、資料名と確認日（' + DATA.meta.verifiedAt + '）を各反応のカードに記録しています。';
    }
  }

  function buildStates() {
    var el = document.getElementById('rp-states');
    if (!el || !DATA) return;
    Object.keys(DATA.states).forEach(function (key) {
      var row = document.createElement('div');
      var dt = document.createElement('dt');
      dt.textContent = DATA.states[key].label;
      var dd = document.createElement('dd');
      dd.textContent = DATA.states[key].note;
      row.appendChild(dt); row.appendChild(dd);
      el.appendChild(row);
    });
  }

  function buildRegionLegend() {
    var el = document.getElementById('rp-region-legend');
    if (!el || !DATA) return;
    DATA.regions.forEach(function (region) {
      var li = document.createElement('li');
      var dot = document.createElement('span');
      dot.className = 'rp-region-legend__dot rp-c' + region.colorIndex;
      var name = document.createElement('span');
      name.textContent = region.name;
      var count = document.createElement('span');
      count.className = 'rp-region-legend__count';
      count.textContent = region.count;
      li.appendChild(dot); li.appendChild(name); li.appendChild(count);
      el.appendChild(li);
    });
  }

  var listsBuilt = false;
  function buildLists() {
    listsBuilt = true;
    var listAllEl = document.getElementById('rp-list-all');
    if (!listAllEl || !DATA) return;
    DATA.regions.forEach(function (region) {
      var members = DATA.compounds.filter(function (c) { return c.region === region.id; });
      if (!members.length) return;
      var group = document.createElement('section');
      group.className = 'rp-list__group';
      var h = document.createElement('h3');
      h.textContent = region.name;
      var count = document.createElement('span');
      count.textContent = members.length + ' 件';
      h.appendChild(count);
      group.appendChild(h);
      var ul = document.createElement('ul');
      ul.className = 'rp-list__items';
      members.forEach(function (c) { ul.appendChild(compoundListItem(c)); });
      group.appendChild(ul);
      listAllEl.appendChild(group);
    });
    var reactionGroup = document.createElement('section');
    reactionGroup.className = 'rp-list__group';
    var rh = document.createElement('h3');
    rh.textContent = '反応';
    var rcount = document.createElement('span');
    rcount.textContent = state.displayMode === 'academic'
      ? academicAll.length + ' 件（通常 ' + DATA.reactions.length + ' ＋ 大学レベル ' + academicReactions.length + '）'
      : normalReactionCountLabel();
    rh.appendChild(rcount);
    reactionGroup.appendChild(rh);
    var rul = document.createElement('ul');
    rul.className = 'rp-list__items';
    activeReactionList().slice().sort(byTypeThenId).forEach(function (r) {
      var li = document.createElement('li');
      var b = document.createElement('button');
      b.type = 'button';
      b.className = 'rp-item';
      b.setAttribute('data-list-kind', 'reaction');
      b.setAttribute('data-list-id', r.id);
      var name = document.createElement('span');
      name.className = 'rp-item__name';
      name.textContent = reactionSummary(r);
      var meta = document.createElement('span');
      meta.className = 'rp-item__meta';
      meta.textContent = r.conditions || '条件の記載なし';
      b.appendChild(name); b.appendChild(meta);
      b.addEventListener('click', function () { activateListEntity('reaction', r.id); });
      li.appendChild(b);
      rul.appendChild(li);
    });
    reactionGroup.appendChild(rul);
    listAllEl.appendChild(reactionGroup);
  }

  function compoundListItem(c) {
    var li = document.createElement('li');
    var b = document.createElement('button');
    b.type = 'button';
    b.className = 'rp-item';
    b.setAttribute('data-list-kind', 'compound');
    b.setAttribute('data-list-id', c.id);
    var name = document.createElement('span');
    name.className = 'rp-item__name';
    name.textContent = c.name;
    var ins = activeIncoming(c.id).length;
    var outs = activeOutgoing(c.id).length;
    var academicLinked = state.displayMode === 'academic' && c.incoming + c.outgoing === 0 && ins + outs > 0;
    if (academicLinked) {
      var acTag = document.createElement('span');
      acTag.className = 'rp-item__tag rp-item__tag--academic';
      acTag.textContent = '学術接続';
      name.appendChild(acTag);
    } else if (c.pathState !== 'covered' && c.pathState !== 'confirmed') {
      var tag = document.createElement('span');
      tag.className = 'rp-item__tag rp-item__tag--pending';
      tag.textContent = c.pathState === 'out-of-scope' ? '収録外' : '未確認';
      name.appendChild(tag);
    }
    var meta = document.createElement('span');
    meta.className = 'rp-item__meta';
    meta.innerHTML = esc(c.formula) + ' ／ 製法 <b>' + ins + '</b> ・ 生成先 <b>' + outs + '</b>';
    b.appendChild(name); b.appendChild(meta);
    b.addEventListener('click', function () { activateListEntity('compound', c.id); });
    li.appendChild(b);
    return li;
  }

  /* 一覧（3,500 要素）は起動時に作らず、#rp-about を初めて開いたときに 1 回だけ生成する */
  function ensureLists() {
    if (listsBuilt) return;
    buildLists();
  }

  function refreshLists() {
    if (!listsBuilt) return;
    var listAllEl = document.getElementById('rp-list-all');
    if (!listAllEl) return;
    while (listAllEl.firstChild) listAllEl.removeChild(listAllEl.firstChild);
    buildLists();
    applyAboutSearch(searchEl ? searchEl.value : '');
  }

  function normalReactionCounts() {
    var counts = { confirmed: 0, general: 0, illustrated: 0 };
    if (!DATA) return counts;
    DATA.reactions.forEach(function (r) {
      if (r.evidenceKind === 'general-rule-application') counts.general++;
      else if (r.evidenceKind === 'source-illustrated-transformation') counts.illustrated++;
      else counts.confirmed++;
    });
    return counts;
  }
  function normalEvidenceBreakdown(sep) {
    var counts = normalReactionCounts();
    if (!counts.general && !counts.illustrated) return '';
    var parts = [];
    if (counts.confirmed) parts.push('資料で確認 ' + counts.confirmed);
    if (counts.illustrated) parts.push('資料が示す変換 ' + counts.illustrated);
    if (counts.general) parts.push('一般則の適用 ' + counts.general);
    return parts.join(sep || '／');
  }
  function normalReactionCountLabel() {
    var breakdown = normalEvidenceBreakdown(' ＋ ');
    if (!breakdown) return DATA.reactions.length + ' 件（すべて独立資料で確認済み）';
    return DATA.reactions.length + ' 件（' + breakdown + '）';
  }

  /* ------------------------------------------------------------------
   * 検索（全 427）
   * ------------------------------------------------------------------ */
  var searchRows = [];
  function normalizeQuery(s) { return String(s || '').toLowerCase().replace(/\s+/g, ''); }
  function search(q) {
    q = normalizeQuery(q);
    if (!q) return [];
    var out = [];
    allCompounds.forEach(function (c) {
      var hay = normalizeQuery([c.name, c.label, c.formula, c.id].join(' '));
      if (hay.indexOf(q) >= 0) {
        var score = 0;
        if (normalizeQuery(c.name) === q || normalizeQuery(c.label) === q) score = 100;
        else if (normalizeQuery(c.name).indexOf(q) === 0 || normalizeQuery(c.label).indexOf(q) === 0) score = 60;
        else if (normalizeQuery(c.formula) === q) score = 50;
        else score = 20;
        out.push({ c: c, score: score });
      }
    });
    out.sort(function (a, b) { return b.score - a.score || a.c.name.localeCompare(b.c.name, 'ja'); });
    return out.slice(0, 14).map(function (x) { return x.c; });
  }

  function renderResults(list, q) {
    if (!q) { resultsEl.hidden = true; resultsEl.innerHTML = ''; searchRows = []; return; }
    searchRows = list;
    if (!list.length) {
      resultsEl.innerHTML = '<p class="results__empty">該当する物質がありません</p>';
      resultsEl.hidden = false;
      return;
    }
    resultsEl.innerHTML = list.map(function (c, i) {
      var where = c.node ? ('地図 / ' + islandTitle(c.node.island)) : ('未接続 / ' + regionName((fullById[c.id] || {}).region));
      var ac = state.displayMode === 'academic' && academicNewlyConnectedIds[c.id]
        ? ' <span class="rp-item__tag rp-item__tag--academic">学術接続</span>' : '';
      return '<button type="button" class="result" data-idx="' + i + '"><span class="result__name">' + esc(c.name) + ac +
        '</span><span class="result__meta">' + esc(formatFormula(c.formula)) + ' ・ ' + esc(where) + '</span></button>';
    }).join('');
    resultsEl.hidden = false;
  }

  function chooseSearch(c) {
    if (!c) return;
    resultsEl.hidden = true;
    searchEl.blur();
    returnFocus = searchEl;
    if (c.node) {
      if (state.mode === 'primary' && !nodeVisible(c.node)) setMode('all', true);
      focusNode(c.id, { center: true });
    } else {
      selectNode(c.id);
    }
  }

  // 検索ボックスと #rp-about の一覧を連動させる（件数ステータス・一致強調つき）
  function applyAboutSearch(query) {
    var q = normalizeQuery(query);
    var listAllEl = document.getElementById('rp-list-all');
    var listResultsEl = document.getElementById('rp-list-results');
    var listStatusEl = document.getElementById('rp-list-status');
    if (!listAllEl || !listResultsEl) return;
    Object.keys(nodeEls).forEach(function (id) { nodeEls[id].el.classList.remove('is-match'); });
    if (!q) {
      listResultsEl.hidden = true;
      listResultsEl.innerHTML = '';
      listAllEl.hidden = false;
      if (listStatusEl) listStatusEl.textContent = '';
      return;
    }
    var found = search(query).slice();
    found.forEach(function (c) { if (c.node && nodeEls[c.id]) nodeEls[c.id].el.classList.add('is-match'); });
    listAllEl.hidden = true;
    listResultsEl.hidden = false;
    listResultsEl.innerHTML = '';
    if (listStatusEl) listStatusEl.textContent = found.length + ' 件の物質が一致しました。';
    if (!found.length) {
      listResultsEl.innerHTML = '<p class="rp-empty">一致する物質がありません。名称・示性式・ID の一部で検索できます。</p>';
      return;
    }
    var group = document.createElement('section');
    group.className = 'rp-list__group';
    var h = document.createElement('h3');
    h.textContent = '検索結果';
    var count = document.createElement('span');
    count.textContent = found.length + ' 件';
    h.appendChild(count);
    group.appendChild(h);
    var ul = document.createElement('ul');
    ul.className = 'rp-list__items';
    found.forEach(function (c) { ul.appendChild(compoundListItem(fullById[c.id] || c.id)); });
    group.appendChild(ul);
    listResultsEl.appendChild(group);
  }

  var searchTimer = null;
  searchEl.addEventListener('input', function () {
    clearTimeout(searchTimer);
    var q = searchEl.value;
    var list = search(q);
    renderResults(list, q.trim());
    setSearchStatus(q.trim() ? (list.length ? list.length + ' 件' : '一致なし') : '');
    applyAboutSearch(q);
  });
  searchEl.addEventListener('keydown', function (ev) {
    if (ev.key === 'ArrowDown' && searchRows.length) {
      ev.preventDefault();
      var first = resultsEl.querySelector('.result');
      if (first) first.focus();
    } else if (ev.key === 'Enter') {
      ev.preventDefault();
      if (!normalizeQuery(searchEl.value)) return;
      var found = search(searchEl.value);
      if (!found.length) { setSearchStatus('一致なし'); return; }
      closeAbout();
      chooseSearch(found[0]);
    } else if (ev.key === 'Escape') {
      resultsEl.hidden = true;
      searchEl.value = '';
      setSearchStatus('');
      applyAboutSearch('');
      searchEl.blur();
    }
  });
  resultsEl.addEventListener('click', function (ev) {
    var b = ev.target.closest('[data-idx]');
    if (b) chooseSearch(searchRows[+b.dataset.idx]);
  });

  /* ------------------------------------------------------------------
   * 未接続 269 ドロワー
   * ------------------------------------------------------------------ */
  var drawerQuery = '';
  var drawerAcademicOnly = false;
  var drawerReturnFocus = null;
  function renderDrawer() {
    var groups = new Map();
    var q = normalizeQuery(drawerQuery);
    MAP.isolated.forEach(function (c) {
      if (q && normalizeQuery([c.name, c.label, c.formula, c.id].join(' ')).indexOf(q) < 0) return;
      if (state.displayMode === 'academic' && drawerAcademicOnly && !academicNewlyConnectedIds[c.id]) return;
      if (!groups.has(c.region)) groups.set(c.region, { name: regionName(c.region) || c.regionName, items: [] });
      groups.get(c.region).items.push(c);
    });
    var count = 0;
    var body = Array.from(groups.values()).sort(function (a, b) { return b.items.length - a.items.length; }).map(function (g) {
      count += g.items.length;
      return '<section class="drawer__group"><h3>' + esc(g.name) + ' <span>' + g.items.length + '</span></h3><div class="drawer__grid">' +
        g.items.map(function (c) {
          var tag = state.displayMode === 'academic' && academicNewlyConnectedIds[c.id]
            ? ' <span class="rp-item__tag rp-item__tag--academic">学術接続</span>' : '';
          return '<button type="button" class="drawer__item" data-id="' + esc(c.id) + '">' + esc(c.label || c.name) + tag +
            '<span>' + esc(formatFormula(c.formula)) + '</span></button>';
        }).join('') + '</div></section>';
    }).join('');
    drawerEl.querySelector('.drawer__body').innerHTML = body || '<p class="muted">該当なし</p>';
    drawerEl.querySelector('.drawer__count').textContent = count + ' 件';
  }
  function openDrawer() {
    drawerEl.hidden = false;
    drawerEl.classList.add('is-open');
    document.body.classList.add('drawer-open');
    if (state.displayMode !== 'academic') drawerAcademicOnly = false;
    renderDrawer();
    var i = drawerEl.querySelector('.drawer__search');
    if (i) { i.value = drawerQuery; i.focus(); }
  }
  function openDrawerFor(c) {
    drawerQuery = c ? String(c.label || c.name || '') : '';
    drawerEl.hidden = false;
    drawerEl.classList.add('is-open');
    document.body.classList.add('drawer-open');
    renderDrawer();
    var i = drawerEl.querySelector('.drawer__search');
    if (i) {
      i.value = drawerQuery;
      i.focus();
      if (i.select) i.select();
    }
  }
  function closeDrawer() {
    drawerEl.hidden = true;
    drawerEl.classList.remove('is-open');
    document.body.classList.remove('drawer-open');
    var origin = drawerReturnFocus;
    drawerReturnFocus = null;
    if (origin && document.contains(origin) && origin.focus) {
      try { origin.focus({ preventScroll: true }); } catch (e) { origin.focus(); }
    }
  }
  drawerEl.addEventListener('input', function (ev) {
    if (ev.target.classList.contains('drawer__search')) {
      drawerQuery = ev.target.value;
      renderDrawer();
    }
  });
  drawerEl.addEventListener('click', function (ev) {
    if (ev.target.closest('[data-drawer-close]')) { closeDrawer(); return; }
    var acad = ev.target.closest('[data-drawer-academic]');
    if (acad) { drawerAcademicOnly = !drawerAcademicOnly; acad.classList.toggle('is-active', drawerAcademicOnly); renderDrawer(); return; }
    var b = ev.target.closest('[data-id]');
    if (b) {
      selectNode(b.dataset.id);
      closeDrawer();
    }
  });

  /* ------------------------------------------------------------------
   * ツールバー・島バー
   * ------------------------------------------------------------------ */
  document.addEventListener('click', function (ev) {
    var b = ev.target.closest('[data-act]');
    if (!b) return;
    var act = b.dataset.act;
    if (act === 'zoom-in') zoomBy(1.22, null, null, { gesture: true });
    else if (act === 'zoom-out') zoomBy(1 / 1.22, null, null, { gesture: true });
    else if (act === 'fit') fitAll();
    else if (act === 'mode-primary') setMode('primary');
    else if (act === 'mode-all') setMode('all');
    else if (act === 'drawer') { drawerReturnFocus = b; openDrawer(); }
    else if (act.indexOf('theme-') === 0) setTheme(act.slice(6));
    else if (act === 'island') { fitIsland(b.dataset.island); }
    else if (act === 'classmap-jump') fitSpecialMap('class');
    else if (act === 'aromap-jump') fitSpecialMap('aromatic');
  });

  function buildIslandbar() {
    MAP.islands.slice().sort(function (a, b) { return a.colorIndex - b.colorIndex; }).forEach(function (isl) {
      var b = document.createElement('button');
      b.type = 'button';
      b.className = 'islandchip islandchip--' + isl.id;
      b.setAttribute('data-act', 'island');
      b.setAttribute('data-island', isl.id);
      b.setAttribute('aria-pressed', 'false');
      b.innerHTML = '<span class="islandchip__no">' + (isl.colorIndex + 1) + '</span>' + esc(isl.title);
      islandbarEl.appendChild(b);
    });
    // 区切り線の後ろに特別図へのジャンプチップを置く
    var sep = document.createElement('span');
    sep.className = 'islandbar__sep';
    sep.setAttribute('aria-hidden', 'true');
    islandbarEl.appendChild(sep);
    [['classmap-jump', '官能基変換の一般図'], ['aromap-jump', '芳香族の反応経路(簡易版)']].forEach(function (pair) {
      var b = document.createElement('button');
      b.type = 'button';
      b.className = 'islandchip islandchip--special';
      b.setAttribute('data-act', pair[0]);
      b.setAttribute('aria-pressed', 'false');
      b.textContent = pair[1];
      islandbarEl.appendChild(b);
    });
  }

  /* 件数はデータから動的生成（ハードコード禁止） */
  function syncCounts() {
    var total = (MAP.meta && MAP.meta.compoundCount) || (MAP.nodes.length + MAP.isolated.length);
    var connected = MAP.nodes.length;
    var isolated = D.isolated.length;
    var newly = Object.keys(academicNewlyConnectedIds).length;
    var display = (MAP.meta && MAP.meta.primaryDisplayCount) || connected;
    var primaryBtn = document.querySelector('[data-act="mode-primary"]');
    if (primaryBtn) primaryBtn.textContent = '主要 ' + display;
    var allBtn = document.querySelector('[data-act="mode-all"]');
    if (allBtn) allBtn.textContent = 'すべて ' + connected;
    var drawerBtn = document.querySelector('[data-act="drawer"]');
    if (drawerBtn) {
      drawerBtn.textContent = state.displayMode === 'academic' && academicEnabled
        ? '未接続 ' + (isolated - newly) + '（＋学術接続 ' + newly + '）'
        : '未接続 ' + isolated;
    }
    var sub = drawerEl.querySelector('.drawer__sub');
    if (sub) {
      sub.innerHTML = state.displayMode === 'academic' && academicEnabled
        ? '全 ' + total + ' 物質のうち地図に未接続の ' + (isolated - newly) + ' と、学術接続で新たにつながった ' + newly +
          '。 <span class="drawer__count">' + isolated + ' 件</span>'
        : '全 ' + total + ' 物質のうち地図に未接続の ' + isolated + '。 <span class="drawer__count">' + isolated + ' 件</span>';
    }
    if (searchEl) searchEl.placeholder = '物質名・示性式・分子式（全 ' + total + '）';
  }

  /* ------------------------------------------------------------------
   * 表示モード切替（通常 / アカデミック）
   * ------------------------------------------------------------------ */
  function updateModeButtons() {
    var normal = document.getElementById('rp-mode-normal');
    var acad = document.getElementById('rp-mode-academic');
    if (normal) {
      var on = state.displayMode === 'normal';
      normal.setAttribute('aria-pressed', on ? 'true' : 'false');
      normal.classList.toggle('is-active', on);
    }
    if (acad) {
      acad.setAttribute('aria-pressed', state.displayMode === 'academic' ? 'true' : 'false');
      if (acad.tagName === 'A') {
        // アカデミックは 3D マップへのリンク。無効化もクリック抑止もしない。
        acad.title = '通常の 2D マップを保ったまま、大学レベルの追加反応も扱う 3D マップへ移動します。';
      } else {
        acad.disabled = !academicEnabled;
        acad.setAttribute('aria-disabled', academicEnabled ? 'false' : 'true');
        acad.title = academicEnabled
          ? '通常 ' + MAP.meta.connectedCount + ' 物質の配置を保ったまま、大学レベルの追加 ' + academicReactions.length + ' 反応も表示します。'
          : (academicDisabledReason || 'アカデミックデータが未収録、または通常データと整合しません。');
      }
    }
  }

  function updateAcademicNotice() {
    var note = document.getElementById('rp-academic-note');
    var scope = document.getElementById('rp-academic-scope');
    if (!note) return;
    // アカデミックは 3D 画面（../3d/）へ移したため、2D では注記を出さない。
    // academic-data.js を読み込まない公開構成でもエラー注記を表示しない。
    if (!academicEnabled || state.displayMode !== 'academic') {
      note.hidden = true;
      note.textContent = '';
      if (scope) { scope.hidden = true; scope.textContent = ''; }
      return;
    }
    note.hidden = false;
    var newly = Object.keys(academicNewlyConnectedIds).length;
    note.textContent = 'アカデミック表示: 通常 ' + DATA.reactions.length + ' 反応に、大学レベルの追加反応 ' +
      academicReactions.length + ' 件を加えた全 ' + academicAll.length + ' 反応を扱います。通常は孤立していた物質のうち ' +
      newly + ' 件が学術反応で新たにつながっています（この配置自体は 6 島のまま変えません）。';
    if (scope) {
      scope.hidden = false;
      scope.textContent = 'アカデミック表示では、通常は孤立していた物質のうち学術反応でつながったものを「学術接続」として示します。' +
        '未接続のままの物質は「生成しない」という意味ではありません。';
    }
  }

  function modeHasEntity(kind, id) {
    if (!kind || !id) return false;
    if (kind === 'compound') return !!compInfo.get(id);
    if (kind === 'reaction') {
      // 学術専用反応は通常モードには存在しない（切替時にカードを閉じる）。
      if (state.displayMode === 'academic') return !!(normalReactionById[id] || academicReactionById[id]);
      return !!normalReactionById[id];
    }
    if (kind === 'class' || kind === 'class-edge') return !!classNodeById[id] || !!classEdgeById[id];
    if (kind === 'aromatic' || kind === 'aromatic-edge') return !!aromaticNodeById[id] || !!aromaticEdgeById[id];
    return false;
  }

  function setDisplayMode(next, opts) {
    opts = opts || {};
    if (next === 'academic' && !academicEnabled) return;
    if (next === state.displayMode) return;
    var logical = state.selectedKind ? { kind: state.selectedKind, id: state.selectedId || state.selectedEdge } : null;
    var cardOpen = !cardEl.hidden;
    closeEquationDialog(false);
    closePositionPopover(false);
    state.displayMode = next;
    document.body.classList.toggle('is-academic-mode', next === 'academic');
    if (next !== 'academic') drawerAcademicOnly = false;
    refreshLists();
    syncCounts();
    updateModeButtons();
    updateAcademicNotice();
    renderAcademicOverlay(null);
    applyAboutSearch(searchEl ? searchEl.value : '');
    var keep = logical && modeHasEntity(logical.kind, logical.id);
    if (keep) {
      if (logical.kind === 'compound') selectNode(logical.id, { noHistory: true });
      else if (logical.kind === 'reaction') openCard('reaction', displayIdFor(findReaction(logical.id).id));
      else selectSpecial(logical.kind, logical.id);
    } else if (cardOpen) {
      closeCard(false);
    }
    if (opts.fit !== false) scheduleViewBadge();
  }

  function readModeParam(search) {
    var raw = String(search == null ? '' : search);
    var value;
    try { value = new URLSearchParams(raw.charAt(0) === '?' ? raw.slice(1) : raw).get('mode'); }
    catch (e) { return null; }
    return value === 'academic' ? 'academic' : null;
  }

  /* ------------------------------------------------------------------
   * 現在位置ポップオーバー
   * ------------------------------------------------------------------ */
  function openPositionPopover() {
    if (!positionPopover) return;
    positionPopover.hidden = false;
    if (positionTrigger) positionTrigger.setAttribute('aria-expanded', 'true');
    try { positionPopover.focus({ preventScroll: true }); } catch (e) { positionPopover.focus(); }
  }
  function closePositionPopover(restore) {
    if (!positionPopover || positionPopover.hidden) return;
    positionPopover.hidden = true;
    if (positionTrigger) {
      positionTrigger.setAttribute('aria-expanded', 'false');
      if (restore) positionTrigger.focus({ preventScroll: true });
    }
  }

  /* ------------------------------------------------------------------
   * 初期フォーカス（?focus= の厳密検証）
   * ------------------------------------------------------------------ */
  function readFocusParam(search) {
    var raw = String(search == null ? '' : search);
    var focus;
    try { focus = new URLSearchParams(raw.charAt(0) === '?' ? raw.slice(1) : raw).get('focus'); }
    catch (e) { return null; }
    if (focus == null) return null;
    if (!focus.length || focus.length > FOCUS_PARAM_MAX) return null;
    return focus;
  }
  // 収録済みの物質 ID だけを受け付ける（__proto__ / constructor 等を除外）。
  function ownsCompoundId(id) {
    return typeof id === 'string' && Object.prototype.hasOwnProperty.call(fullById, id);
  }

  function applyInitialFocus() {
    var id = readFocusParam(window.location ? window.location.search : '');
    if (!id || !ownsCompoundId(id)) return false;
    if (nodeById.has(id)) {
      if (nodeById.get(id).tier !== 'primary') setMode('all', true);
      focusNode(id, { noHistory: true, center: true });
    } else {
      selectNode(id, { noHistory: true });
    }
    return true;
  }

  /* ------------------------------------------------------------------
   * 初期化
   * ------------------------------------------------------------------ */
  function init() {
    initAcademicData();
    // 学術反応をもつ 6 島ノードに控えめなマークを付ける（表示はモード時のみ）。
    MAP.nodes.forEach(function (n) {
      if (academicHasIds[n.id] && nodeEls[n.id]) nodeEls[n.id].el.setAttribute('data-has-academic', '1');
    });
    buildSpecialMaps();
    buildIslandbar();
    buildNotice();
    buildStates();
    buildRegionLegend();
    // buildLists() は初回 openAbout() まで遅延する

    state.displayMode = 'normal';
    document.body.classList.remove('is-academic-mode');
    state.theme = currentTheme();
    syncThemeButtons(state.theme);
    syncCounts();
    updateModeButtons();
    updateAcademicNotice();
    applyModeVisibility();

    // 表示モードのボタン（アカデミックは 3D への <a> なので遷移はブラウザに任せる）
    var normalBtn = document.getElementById('rp-mode-normal');
    var acadBtn = document.getElementById('rp-mode-academic');
    if (normalBtn) normalBtn.addEventListener('click', function () { setDisplayMode('normal'); });
    if (acadBtn && acadBtn.tagName !== 'A') {
      acadBtn.addEventListener('click', function () { setDisplayMode('academic'); });
    }

    // 特別図ジャンプ
    var classJump = document.getElementById('rp-classmap-jump');
    if (classJump) {
      if (!specialLayout['class']) classJump.hidden = true;
      else classJump.addEventListener('click', function () { fitSpecialMap('class'); });
    }
    var aromJump = document.getElementById('rp-aromap-jump');
    if (aromJump) {
      if (!specialLayout.aromatic) aromJump.hidden = true;
      else aromJump.addEventListener('click', function () { fitSpecialMap('aromatic'); });
    }

    // about / eq dialog / position
    if (aboutButton && aboutEl) aboutButton.addEventListener('click', openAbout);
    if (aboutClose && aboutEl) aboutClose.addEventListener('click', function () { closeAbout(); });
    if (eqDialogEl) {
      eqDialogEl.addEventListener('close', onEquationDialogClose);
      if (eqDialogClose) eqDialogClose.addEventListener('click', function () { closeEquationDialog(true); });
    }
    if (positionTrigger && positionPopover) {
      positionTrigger.addEventListener('click', function () {
        if (positionPopover.hidden) openPositionPopover();
        else closePositionPopover(true);
      });
    }

    // ドロワーのフィルタに学術接続トグルを追加
    var filterEl = drawerEl.querySelector('.drawer__filter');
    if (filterEl) {
      var toggle = document.createElement('button');
      toggle.type = 'button';
      toggle.className = 'drawer__acad';
      toggle.setAttribute('data-drawer-academic', '1');
      toggle.setAttribute('aria-pressed', 'false');
      toggle.textContent = '学術接続のみ';
      toggle.addEventListener('click', function () {
        drawerAcademicOnly = !drawerAcademicOnly;
        toggle.classList.toggle('is-active', drawerAcademicOnly);
        toggle.setAttribute('aria-pressed', drawerAcademicOnly ? 'true' : 'false');
        renderDrawer();
      });
      filterEl.appendChild(toggle);
    }

    // テーマ切替を監視し、ビットマップキャッシュを新テーマ色で作り直す
    if (typeof MutationObserver === 'function') {
      new MutationObserver(function () { invalidateNodeBitmaps(); })
        .observe(document.documentElement, { attributes: true, attributeFilter: ['data-theme'] });
    }

    requestAnimationFrame(function () {
      measureStageRect();
      fitAll();
      // ?mode=academic は 3D マップ（リンク先）へ引き継ぐ。2D は学術データを読み込まない。
      if (readModeParam(window.location ? window.location.search : '') === 'academic') {
        var acadLink = document.getElementById('rp-mode-academic');
        var acadHref = acadLink && acadLink.getAttribute && acadLink.getAttribute('href');
        if (acadHref) {
          window.location.replace(acadHref);
          return;
        }
      }
      setTimeout(applyInitialFocus, 120);
      // 初回ズームインの引っかかりを避けるため、アイドル時間に分散プリレンダする
      idleCallback(prefetchNodeBitmaps);
    });
  }

  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', init);
  else init();
})();


