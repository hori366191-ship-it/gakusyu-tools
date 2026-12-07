/* 統一 2D 有機反応マップ v2 — 描画・検索・仮想化・詳細カード */
(function () {
  'use strict';

  var D = window.RP2DV2_MAP;
  var OS = window.GakusyuOrganicStructure && window.GakusyuOrganicStructure.canonical;
  var SVG_NS = 'http://www.w3.org/2000/svg';
  var LOD_SCALE = 0.34;
  var VIEW_MARGIN = 240;
  var MIN_K = 0.1, MAX_K = 2.4;

  var stage = document.getElementById('stage');
  var world = document.getElementById('world');
  var islandsEl = document.getElementById('islands');
  var wiresEl = document.getElementById('wires');
  var nodesEl = document.getElementById('nodes');
  var labelsEl = document.getElementById('labels');
  var chipsEl = document.getElementById('chips');
  var cardEl = document.getElementById('card');
  var drawerEl = document.getElementById('drawer');
  var searchEl = document.getElementById('search');
  var resultsEl = document.getElementById('results');
  var islandbarEl = document.getElementById('islandbar');

  if (!D || !OS) {
    if (stage) stage.textContent = 'データまたは共有構造描画モジュールを読み込めませんでした。';
    return;
  }

  /* ------------------------------------------------------------------
   * インデックス
   * ------------------------------------------------------------------ */
  var PRIMARY_EXTRA = { 'ethyne': 1, 'oleic-acid': 1, 'sodium-oleate': 1, 'pva': 1 };
  var nodeById = new Map(D.nodes.map(function (n) { return [n.id, n]; }));
  var islandById = new Map(D.islands.map(function (i) { return [i.id, i]; }));
  var compInfo = new Map();
  D.nodes.forEach(function (n) { compInfo.set(n.id, { id: n.id, name: n.name, label: n.label, formula: n.formula, tier: n.tier, builder: n.builder, node: n }); });
  D.isolated.forEach(function (c) { compInfo.set(c.id, { id: c.id, name: c.name, label: c.label, formula: c.formula, tier: c.tier, builder: c.builder, isolated: c }); });
  var allCompounds = Array.from(compInfo.values());

  var state = {
    mode: 'all',
    theme: 'default',
    selectedId: null,
    selectedEdge: null,
    k: 1,
    tx: 0,
    ty: 0
  };
  var svgCache = Object.create(null);
  var nodeEls = Object.create(null);
  var edgeEls = Object.create(null);
  var chipEls = Object.create(null);
  var labelEls = Object.create(null);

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
   * レイヤー生成
   * ------------------------------------------------------------------ */
  world.style.width = D.meta.worldW + 'px';
  world.style.height = D.meta.worldH + 'px';
  wiresEl.setAttribute('width', D.meta.worldW);
  wiresEl.setAttribute('height', D.meta.worldH);
  wiresEl.setAttribute('viewBox', '0 0 ' + D.meta.worldW + ' ' + D.meta.worldH);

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
  wiresEl.appendChild(defs);

  D.islands.forEach(function (isl) {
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

  D.nodes.forEach(function (n) {
    var el = document.createElement('div');
    el.className = 'node node--' + n.tier;
    el.style.left = n.x + 'px';
    el.style.top = n.y + 'px';
    el.style.width = n.w + 'px';
    el.style.height = n.h + 'px';
    el.setAttribute('data-id', n.id);
    el.setAttribute('role', 'button');
    el.setAttribute('tabindex', '-1');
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
    el.addEventListener('click', function (ev) { ev.stopPropagation(); selectNode(n.id); });
    nodesEl.appendChild(el);
    nodeEls[n.id] = { el: el, fig: fig, mounted: false };
  });

  D.edges.forEach(function (e) {
    var g = document.createElementNS(SVG_NS, 'g');
    g.setAttribute('class', 'wire wire--' + e.tier + ' wire--' + e.orientation);
    g.setAttribute('data-edge', e.id);
    g.setAttribute('role', 'button');
    g.setAttribute('tabindex', '-1');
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
    g.addEventListener('click', function (ev) { ev.stopPropagation(); selectEdge(e); });
    wiresEl.appendChild(g);
    edgeEls[e.id] = g;

    if (e.labelPos && e.label) {
      var lab = document.createElement('span');
      lab.className = 'elabel elabel--' + e.orientation + ' elabel--' + e.tier;
      lab.style.left = e.labelPos.x + 'px';
      lab.style.top = e.labelPos.y + 'px';
      lab.textContent = e.label;
      labelsEl.appendChild(lab);
      labelEls[e.id] = lab;
    }
  });

  D.chips.forEach(function (c) {
    var el = document.createElement('button');
    el.type = 'button';
    el.className = 'chip chip--' + c.tier;
    el.style.left = c.x + 'px';
    el.style.top = c.y + 'px';
    el.style.width = c.w + 'px';
    el.style.height = c.h + 'px';
    el.textContent = c.label;
    el.title = c.label + '（' + c.reactionIds.length + ' 反応）';
    el.addEventListener('click', function (ev) {
      ev.stopPropagation();
      if (c.targetId && nodeById.has(c.targetId)) {
        if (state.mode === 'primary') setMode('all', true);
        selectNode(c.targetId);
      } else {
        selectChip(c);
      }
    });
    chipsEl.appendChild(el);
    chipEls[c.id] = el;
  });

  /* ------------------------------------------------------------------
   * 表示モード / テーマ
   * ------------------------------------------------------------------ */
  function nodeVisible(n) { return state.mode === 'all' || n.tier === 'primary' || PRIMARY_EXTRA[n.id] === 1; }
  function applyModeVisibility() {
    var visible = new Set();
    D.nodes.forEach(function (n) {
      var ok = nodeVisible(n);
      nodeEls[n.id].el.classList.toggle('is-hidden', !ok);
      if (ok) visible.add(n.id);
    });
    D.edges.forEach(function (e) {
      var ok = visible.has(e.from) && visible.has(e.to);
      edgeEls[e.id].classList.toggle('is-hidden', !ok);
      if (labelEls[e.id]) labelEls[e.id].classList.toggle('is-hidden', !ok);
    });
    D.chips.forEach(function (c) {
      var ok = visible.has(c.from) && (!c.targetId || visible.has(c.targetId) || state.mode === 'all');
      chipEls[c.id].classList.toggle('is-hidden', !ok);
    });
    Array.prototype.forEach.call(document.querySelectorAll('[data-act^="mode-"]'), function (btn) {
      btn.classList.toggle('is-active', btn.dataset.act === 'mode-' + state.mode);
      btn.setAttribute('aria-pressed', String(btn.dataset.act === 'mode-' + state.mode));
    });
  }

  function setMode(mode, keepView) {
    state.mode = mode;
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
  function applyTransform() {
    world.style.transform = 'translate(' + state.tx + 'px,' + state.ty + 'px) scale(' + state.k + ')';
    world.classList.toggle('is-lod-min', state.k < LOD_SCALE);
    updateLOD();
  }

  function updateLOD() {
    var rect = stage.getBoundingClientRect();
    var showSvg = state.k >= LOD_SCALE;
    var x0 = (-state.tx) / state.k - VIEW_MARGIN;
    var y0 = (-state.ty) / state.k - VIEW_MARGIN;
    var x1 = (rect.width - state.tx) / state.k + VIEW_MARGIN;
    var y1 = (rect.height - state.ty) / state.k + VIEW_MARGIN;
    D.nodes.forEach(function (n) {
      var ref = nodeEls[n.id];
      if (!ref) return;
      var visible = nodeVisible(n);
      var inView = visible && showSvg && n.x + n.w >= x0 && n.x <= x1 && n.y + n.h >= y0 && n.y <= y1;
      if (inView) {
        if (!ref.mounted) {
          ref.fig.innerHTML = getSvg(n.id, n.name);
          ref.mounted = true;
        }
        ref.fig.classList.remove('is-empty');
      } else if (ref.mounted) {
        ref.fig.innerHTML = '';
        ref.mounted = false;
        ref.fig.classList.add('is-empty');
      }
    });
  }

  function clampView() {
    var rect = stage.getBoundingClientRect();
    var w = D.meta.worldW * state.k;
    var h = D.meta.worldH * state.k;
    var margin = 160;
    if (w <= rect.width) state.tx = (rect.width - w) / 2;
    else state.tx = Math.min(margin, Math.max(rect.width - w - margin, state.tx));
    if (h <= rect.height) state.ty = (rect.height - h) / 2;
    else state.ty = Math.min(margin, Math.max(rect.height - h - margin, state.ty));
  }

  function fitRect(x, y, w, h, pad) {
    pad = pad || 48;
    var rect = stage.getBoundingClientRect();
    var k = Math.min((rect.width - pad * 2) / w, (rect.height - pad * 2) / h);
    k = Math.max(MIN_K, Math.min(MAX_K, k));
    return { k: k, tx: rect.width / 2 - (x + w / 2) * k, ty: rect.height / 2 - (y + h / 2) * k };
  }

  var anim = null;
  function animateTo(target, ms) {
    if (anim) cancelAnimationFrame(anim);
    var from = { k: state.k, tx: state.tx, ty: state.ty };
    var t0 = performance.now();
    ms = ms || 280;
    function step(now) {
      var p = Math.min(1, (now - t0) / ms);
      var e = p < 0.5 ? 2 * p * p : -1 + (4 - 2 * p) * p;
      state.k = from.k + (target.k - from.k) * e;
      state.tx = from.tx + (target.tx - from.tx) * e;
      state.ty = from.ty + (target.ty - from.ty) * e;
      applyTransform();
      if (p < 1) anim = requestAnimationFrame(step);
      else { anim = null; clampView(); applyTransform(); }
    }
    anim = requestAnimationFrame(step);
  }

  function fitAll() {
    animateTo(fitRect(0, 0, D.meta.worldW, D.meta.worldH, 56));
  }
  function fitIsland(id) {
    var isl = islandById.get(id);
    if (!isl) return;
    animateTo(fitRect(isl.x - 20, isl.y - 20, isl.w + 40, isl.h + 40, 30));
  }

  function focusNode(id, opts) {
    var n = nodeById.get(id);
    if (!n) return;
    if (state.mode === 'primary' && !nodeVisible(n)) setMode('all', true);
    var k = Math.max(0.52, Math.min(1.1, state.k));
    var rect = stage.getBoundingClientRect();
    animateTo({ k: k, tx: rect.width / 2 - (n.x + n.w / 2) * k, ty: rect.height / 2 - (n.y + n.h / 2) * k }, 320);
    selectNode(id, opts);
  }

  function zoomBy(factor, cx, cy) {
    var rect = stage.getBoundingClientRect();
    if (cx == null) { cx = rect.width / 2; cy = rect.height / 2; }
    var k = Math.max(MIN_K, Math.min(MAX_K, state.k * factor));
    var wx = (cx - state.tx) / state.k;
    var wy = (cy - state.ty) / state.k;
    state.k = k;
    state.tx = cx - wx * k;
    state.ty = cy - wy * k;
    clampView();
    applyTransform();
  }

  stage.addEventListener('wheel', function (ev) {
    ev.preventDefault();
    var rect = stage.getBoundingClientRect();
    var factor = Math.exp(-ev.deltaY * 0.0016);
    zoomBy(factor, ev.clientX - rect.left, ev.clientY - rect.top);
  }, { passive: false });

  var drag = null;
  stage.addEventListener('pointerdown', function (ev) {
    if (ev.button !== 0) return;
    if (ev.target.closest('.node, .chip, .wire')) return;
    drag = { x: ev.clientX, y: ev.clientY, tx: state.tx, ty: state.ty, id: ev.pointerId };
    stage.setPointerCapture(ev.pointerId);
    stage.classList.add('is-panning');
  });
  stage.addEventListener('pointermove', function (ev) {
    if (!drag || ev.pointerId !== drag.id) return;
    state.tx = drag.tx + ev.clientX - drag.x;
    state.ty = drag.ty + ev.clientY - drag.y;
    applyTransform();
  });
  function endDrag(ev) {
    if (!drag) return;
    try { stage.releasePointerCapture(drag.id); } catch (e) { /* noop */ }
    drag = null;
    stage.classList.remove('is-panning');
    clampView();
    applyTransform();
  }
  stage.addEventListener('pointerup', endDrag);
  stage.addEventListener('pointercancel', endDrag);
  stage.addEventListener('dblclick', function (ev) {
    if (ev.target.closest('.node, .chip, .wire')) return;
    zoomBy(1.35, ev.clientX - stage.getBoundingClientRect().left, ev.clientY - stage.getBoundingClientRect().top);
  });

  window.addEventListener('resize', function () { clampView(); applyTransform(); });

  document.addEventListener('keydown', function (ev) {
    var tag = (ev.target.tagName || '').toLowerCase();
    if (tag === 'input' || tag === 'textarea') {
      if (ev.key === 'Escape') ev.target.blur();
      return;
    }
    if (ev.key === '+' || ev.key === '=') { ev.preventDefault(); zoomBy(1.2); }
    else if (ev.key === '-' || ev.key === '_') { ev.preventDefault(); zoomBy(1 / 1.2); }
    else if (ev.key === '0') { ev.preventDefault(); fitAll(); }
    else if (ev.key === 'ArrowLeft') { state.tx += 80; clampView(); applyTransform(); }
    else if (ev.key === 'ArrowRight') { state.tx -= 80; clampView(); applyTransform(); }
    else if (ev.key === 'ArrowUp') { state.ty += 80; clampView(); applyTransform(); }
    else if (ev.key === 'ArrowDown') { state.ty -= 80; clampView(); applyTransform(); }
    else if (ev.key === 'Escape') { closeCard(); closeDrawer(); }
    else if (ev.key === '/') { ev.preventDefault(); searchEl.focus(); }
  });

  /* ------------------------------------------------------------------
   * カード
   * ------------------------------------------------------------------ */
  function esc(s) {
    return String(s == null ? '' : s).replace(/[&<>"]/g, function (c) {
      return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c];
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
  function islandTitle(id) { var i = islandById.get(id); return i ? i.title : ''; }

  function reactionsOfNode(id) {
    var map = new Map();
    function add(rid, partner, dir, via) {
      if (!map.has(rid)) map.set(rid, { id: rid, partners: [], dir: dir, via: via });
      var e = map.get(rid);
      if (partner && e.partners.indexOf(partner) < 0) e.partners.push(partner);
    }
    D.edges.forEach(function (e) {
      if (e.from === id) e.reactionIds.forEach(function (rid) { add(rid, e.to, 'out', 'edge'); });
      else if (e.to === id) e.reactionIds.forEach(function (rid) { add(rid, e.from, 'in', 'edge'); });
    });
    D.chips.forEach(function (c) {
      if (c.from === id) c.reactionIds.forEach(function (rid) { add(rid, c.targetId, 'out', 'chip'); });
      else if (c.targetId === id) c.reactionIds.forEach(function (rid) { add(rid, c.from, 'in', 'chip'); });
    });
    return Array.from(map.values());
  }

  function openCard(html) {
    cardEl.innerHTML = html;
    cardEl.hidden = false;
    cardEl.classList.add('is-open');
    cardEl.scrollTop = 0;
  }
  function closeCard() {
    cardEl.hidden = true;
    cardEl.classList.remove('is-open');
    state.selectedId = null;
    state.selectedEdge = null;
    highlight(null, null);
  }

  function highlight(nodeId, edgeId) {
    Object.keys(nodeEls).forEach(function (id) {
      nodeEls[id].el.classList.toggle('is-active', id === nodeId);
    });
    D.edges.forEach(function (e) {
      edgeEls[e.id].classList.toggle('is-active', e.id === edgeId || (nodeId && (e.from === nodeId || e.to === nodeId)));
    });
    D.chips.forEach(function (c) {
      chipEls[c.id].classList.toggle('is-active', nodeId && (c.from === nodeId || c.targetId === nodeId));
    });
  }

  function selectNode(id, opts) {
    var info = compInfo.get(id);
    if (!info) return;
    state.selectedId = id;
    state.selectedEdge = null;
    highlight(id, null);
    if (info.isolated) { renderIsolatedCard(info); return; }
    var n = nodeById.get(id);
    var rels = reactionsOfNode(id);
    var svg = getSvg(id, n.name);
    var relHtml = rels.length ? rels.map(function (r) {
      var rx = D.reactions[r.id] || {};
      var partners = r.partners.map(function (p) {
        var pc = compInfo.get(p);
        return pc ? '<button type="button" class="linkbtn" data-focus="' + esc(p) + '">' + esc(pc.label || pc.name) + '</button>' : '';
      }).join('・');
      return '<li><button type="button" class="reactionrow" data-reaction="' + esc(r.id) + '">' +
        '<span class="reactionrow__type">' + esc(rx.typeLabel || rx.type || '反応') + '</span>' +
        '<span class="reactionrow__cond">' + esc(rx.conditions || '') + '</span></button>' +
        (partners ? '<div class="reactionrow__partners">相手: ' + partners + '</div>' : '') + '</li>';
    }).join('') : '<li class="muted">この図に接続反応はありません。</li>';
    openCard(
      '<div class="card__head"><div><p class="card__eyebrow">' + esc(islandTitle(n.island)) + ' / ' + (n.tier === 'primary' ? '主要' : '補助') + '</p>' +
      '<h2 class="card__title">' + esc(n.name) + '</h2><p class="card__formula">' + esc(formatFormula(n.formula)) + '</p></div>' +
      '<button type="button" class="card__close" data-close aria-label="閉じる">×</button></div>' +
      '<div class="card__figure">' + svg + '</div>' +
      '<div class="card__actions">' +
      (n.builder ? '<a class="btn btn--primary" href="' + esc(builderHref(n.builder)) + '" target="_blank" rel="noopener">有機化学ビルダーで開く</a>' : '') +
      '<button type="button" class="btn" data-focus="' + esc(id) + '">この物質へズーム</button></div>' +
      '<h3 class="card__h3">この図での反応（' + rels.length + '）</h3><ul class="reactionlist">' + relHtml + '</ul>'
    );
    if (!opts || !opts.noHistory) {
      try {
        var u = new URL(location.href);
        u.searchParams.set('focus', id);
        history.replaceState(null, '', u.pathname + u.search + u.hash);
      } catch (e) { /* noop */ }
    }
  }

  function renderIsolatedCard(info) {
    var c = info.isolated;
    var svg = getSvg(c.id, c.name);
    openCard(
      '<div class="card__head"><div><p class="card__eyebrow">未接続物質 / ' + esc(c.regionName || '') + '</p>' +
      '<h2 class="card__title">' + esc(c.name) + '</h2><p class="card__formula">' + esc(formatFormula(c.formula)) + '</p></div>' +
      '<button type="button" class="card__close" data-close aria-label="閉じる">×</button></div>' +
      '<div class="card__figure">' + svg + '</div>' +
      '<p class="card__note">この物質は 2D 反応マップの 158 接続物質には含まれません（全 427 物質中）。' +
      '構造を確認し、ビルダーで反応経路を試せます。</p>' +
      '<div class="card__actions">' +
      (c.builder ? '<a class="btn btn--primary" href="' + esc(builderHref(c.builder)) + '" target="_blank" rel="noopener">有機化学ビルダーで開く</a>' : '') +
      '</div>'
    );
  }

  function selectEdge(e) {
    state.selectedEdge = e.id;
    state.selectedId = null;
    highlight(null, e.id);
    renderEdgeCard(e);
  }

  function reactionRows(ids) {
    return ids.map(function (rid) {
      var r = D.reactions[rid];
      if (!r) return '';
      var subs = r.substrates.map(function (s) { var c = compInfo.get(s); return c ? (c.label || c.name) : s; }).join(' + ');
      var prods = r.products.map(function (p) { var c = compInfo.get(p); return c ? (c.label || c.name) : p; }).join(' + ');
      return '<li class="rx"><div class="rx__top"><span class="rx__type">' + esc(r.typeLabel || r.type) + '</span>' +
        '<span class="rx__tier">' + (r.tier === 'primary' ? '主要' : '補助') + '</span></div>' +
        '<p class="rx__eq">' + esc(subs || '—') + ' → ' + esc(prods || 'アミノ酸類') + '</p>' +
        '<p class="rx__cond">' + esc(r.conditions || '') + '</p>' +
        (r.note ? '<p class="rx__note">' + esc(r.note) + '</p>' : '') +
        (r.sources && r.sources.length ? '<p class="rx__src">資料: ' + esc(r.sources.join(' / ')) + '</p>' : '') +
        '</li>';
    }).join('');
  }

  function renderEdgeCard(e) {
    var from = compInfo.get(e.from), to = compInfo.get(e.to);
    openCard(
      '<div class="card__head"><div><p class="card__eyebrow">反応 / ' + esc(islandTitle(e.island)) + '</p>' +
      '<h2 class="card__title">' + esc(from ? from.name : e.from) + ' → ' + esc(to ? to.name : e.to) + '</h2>' +
      '<p class="card__formula">' + e.reactionIds.length + ' 条件</p></div>' +
      '<button type="button" class="card__close" data-close aria-label="閉じる">×</button></div>' +
      '<div class="card__actions card__actions--tight">' +
      '<button type="button" class="btn" data-focus="' + esc(e.from) + '">' + esc(from ? from.label : e.from) + '</button>' +
      '<button type="button" class="btn" data-focus="' + esc(e.to) + '">' + esc(to ? to.label : e.to) + '</button></div>' +
      '<ul class="rxlist">' + reactionRows(e.reactionIds) + '</ul>'
    );
  }

  function selectChip(c) {
    var from = compInfo.get(c.from);
    openCard(
      '<div class="card__head"><div><p class="card__eyebrow">相手試薬 / 移動</p>' +
      '<h2 class="card__title">' + esc(from ? from.name : c.from) + ' の反応</h2></div>' +
      '<button type="button" class="card__close" data-close aria-label="閉じる">×</button></div>' +
      '<ul class="rxlist">' + reactionRows(c.reactionIds) + '</ul>'
    );
    highlight(c.from, null);
  }

  cardEl.addEventListener('click', function (ev) {
    if (ev.target.closest('[data-close]')) { closeCard(); return; }
    var f = ev.target.closest('[data-focus]');
    if (f) { focusNode(f.dataset.focus); return; }
    var r = ev.target.closest('[data-reaction]');
    if (r) {
      var rid = r.dataset.reaction;
      var rel = D.reactions[rid];
      if (rel) {
        var fromId = rel.substrates[0], toId = rel.products[0];
        var edge = D.edges.find(function (x) { return x.reactionIds.indexOf(rid) >= 0; });
        if (edge) selectEdge(edge);
        else {
          openCard('<div class="card__head"><div><p class="card__eyebrow">反応</p><h2 class="card__title">' +
            esc(rel.typeLabel || rel.type) + '</h2></div><button type="button" class="card__close" data-close aria-label="閉じる">×</button></div>' +
            '<ul class="rxlist">' + reactionRows([rid]) + '</ul>');
        }
      }
    }
  });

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
      var where = c.node ? ('地図 / ' + islandTitle(c.node.island)) : ('未接続 / ' + (c.isolated ? c.isolated.regionName : ''));
      return '<button type="button" class="result" data-idx="' + i + '"><span class="result__name">' + esc(c.name) +
        '</span><span class="result__meta">' + esc(formatFormula(c.formula)) + ' ・ ' + esc(where) + '</span></button>';
    }).join('');
    resultsEl.hidden = false;
  }

  function chooseSearch(c) {
    if (!c) return;
    resultsEl.hidden = true;
    searchEl.blur();
    if (c.node) {
      if (state.mode === 'primary' && !nodeVisible(c.node)) setMode('all', true);
      focusNode(c.id);
    } else {
      selectNode(c.id);
      openDrawerFor(c);
    }
  }

  var searchTimer = null;
  searchEl.addEventListener('input', function () {
    clearTimeout(searchTimer);
    var q = searchEl.value;
    searchTimer = setTimeout(function () { renderResults(search(q), q.trim()); }, 90);
  });
  searchEl.addEventListener('keydown', function (ev) {
    if (ev.key === 'ArrowDown' && searchRows.length) {
      ev.preventDefault();
      var first = resultsEl.querySelector('.result');
      if (first) first.focus();
    } else if (ev.key === 'Enter') {
      ev.preventDefault();
      chooseSearch(searchRows[0]);
    } else if (ev.key === 'Escape') {
      resultsEl.hidden = true; searchEl.blur();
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
  function renderDrawer() {
    var groups = new Map();
    var q = normalizeQuery(drawerQuery);
    D.isolated.forEach(function (c) {
      if (q && normalizeQuery([c.name, c.label, c.formula, c.id].join(' ')).indexOf(q) < 0) return;
      if (!groups.has(c.region)) groups.set(c.region, { name: c.regionName, items: [] });
      groups.get(c.region).items.push(c);
    });
    var count = 0;
    var body = Array.from(groups.values()).sort(function (a, b) { return b.items.length - a.items.length; }).map(function (g) {
      count += g.items.length;
      return '<section class="drawer__group"><h3>' + esc(g.name) + ' <span>' + g.items.length + '</span></h3><div class="drawer__grid">' +
        g.items.map(function (c) {
          return '<button type="button" class="drawer__item" data-id="' + esc(c.id) + '">' + esc(c.label || c.name) +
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
    renderDrawer();
    var i = drawerEl.querySelector('.drawer__search');
    if (i) { i.value = drawerQuery; i.focus(); }
  }
  function openDrawerFor(c) {
    drawerQuery = '';
    renderDrawer();
  }
  function closeDrawer() {
    drawerEl.hidden = true;
    drawerEl.classList.remove('is-open');
    document.body.classList.remove('drawer-open');
  }
  drawerEl.addEventListener('input', function (ev) {
    if (ev.target.classList.contains('drawer__search')) {
      drawerQuery = ev.target.value;
      renderDrawer();
    }
  });
  drawerEl.addEventListener('click', function (ev) {
    if (ev.target.closest('[data-drawer-close]')) { closeDrawer(); return; }
    var b = ev.target.closest('[data-id]');
    if (b) {
      selectNode(b.dataset.id);
      closeDrawer();
    }
  });

  /* ------------------------------------------------------------------
   * ツールバー
   * ------------------------------------------------------------------ */
  document.addEventListener('click', function (ev) {
    var b = ev.target.closest('[data-act]');
    if (!b) return;
    var act = b.dataset.act;
    if (act === 'zoom-in') zoomBy(1.22);
    else if (act === 'zoom-out') zoomBy(1 / 1.22);
    else if (act === 'fit') fitAll();
    else if (act === 'mode-primary') setMode('primary');
    else if (act === 'mode-all') setMode('all');
    else if (act === 'drawer') openDrawer();
    else if (act.indexOf('theme-') === 0) setTheme(act.slice(6));
    else if (act === 'island') { fitIsland(b.dataset.island); }
  });

  D.islands.slice().sort(function (a, b) { return a.colorIndex - b.colorIndex; }).forEach(function (isl) {
    var b = document.createElement('button');
    b.type = 'button';
    b.className = 'islandchip islandchip--' + isl.id;
    b.setAttribute('data-act', 'island');
    b.setAttribute('data-island', isl.id);
    b.innerHTML = '<span class="islandchip__no">' + (isl.colorIndex + 1) + '</span>' + esc(isl.title);
    islandbarEl.appendChild(b);
  });

  /* ------------------------------------------------------------------
   * 初期化
   * ------------------------------------------------------------------ */
  state.mode = 'all';
  state.theme = currentTheme();
  syncThemeButtons(state.theme);
  applyModeVisibility();
  requestAnimationFrame(function () {
    fitAll();
    var focus = null;
    try { focus = new URL(location.href).searchParams.get('focus'); } catch (e) { /* noop */ }
    if (focus && compInfo.has(focus)) {
      if (nodeById.has(focus)) {
        var n = nodeById.get(focus);
        if (n.tier !== 'primary') setMode('all', true);
        setTimeout(function () { focusNode(focus); }, 120);
      } else {
        setTimeout(function () { selectNode(focus); }, 120);
      }
    }
  });
})();
