/*
 * 有機反応マップ 2D 構造最適化プロトタイプ（脂肪族コア）
 *
 * ・data.js の固定座標（24 物質 / 25 変換）をそのまま描く
 * ・パン / ズーム / ピンチ、ビューポート仮想化 + LOD（scale < 0.38 で構造式を外す）
 * ・ノード・変換のクリックで詳細カード、相手試薬チップでノードへジャンプ
 * ・3 テーマ（標準 / ポップ / フォレスト）
 */
(function () {
  'use strict';

  var D = window.OrgMap2DData;
  var shared = window.GakusyuOrganicStructure && window.GakusyuOrganicStructure.canonical;
  var stage = document.getElementById('stage');
  var worldEl = document.getElementById('world');
  var wiresEl = document.getElementById('wires');
  var nodesEl = document.getElementById('nodes');
  var labelsEl = document.getElementById('labels');
  var islandsEl = document.getElementById('islands');
  var cardEl = document.getElementById('card');
  if (!D || !shared) {
    stage.textContent = '共有モジュール（organic-structure.js）または data.js を読み込めませんでした。';
    return;
  }

  var map = D.buildMap();
  var SVG_NS = 'http://www.w3.org/2000/svg';
  var LOD_SCALE = 0.38;      // これ未満は外枠・線・物質名のみ
  var VIEW_MARGIN = 180;     // 画面内 + 余白 180px のノードだけ構造式をマウント
  var MIN_K = 0.16;
  var MAX_K = 2.4;

  var figCache = Object.create(null);
  var nodeEls = Object.create(null);
  var selectedId = null;

  /* ------------------------------------------------------------------
   * テーマ
   * ------------------------------------------------------------------ */
  var THEME_KEY = 'gakusyu-theme';
  var THEMES = ['default', 'pop', 'forest'];

  function normalizeTheme(t) {
    return THEMES.indexOf(t) === -1 ? 'pop' : t;
  }
  function currentTheme() {
    if (typeof window.getGakusyuTheme === 'function') return normalizeTheme(window.getGakusyuTheme());
    var attr = document.documentElement.getAttribute('data-theme');
    return attr === 'pop' || attr === 'forest' ? attr : 'default';
  }
  function readTheme() {
    var fromUrl = null;
    try {
      var m = location.search.match(/[?&]theme=([^&]+)/);
      if (m) fromUrl = normalizeTheme(decodeURIComponent(m[1]));
    } catch (e) { /* noop */ }
    var stored = null;
    try { stored = localStorage.getItem(THEME_KEY); } catch (e) { stored = null; }
    return normalizeTheme(stored || fromUrl || currentTheme());
  }

  function syncThemeButtons(t) {
    Array.prototype.forEach.call(document.querySelectorAll('[data-act^="theme-"]'), function (btn) {
      var on = btn.dataset.act === 'theme-' + t;
      btn.setAttribute('aria-pressed', String(on));
      btn.classList.toggle('is-active', on);
    });
  }

  function applyTheme(theme) {
    var t = normalizeTheme(theme);
    // design-lab 標準のテーマ切替（themes/theme.js）があればそれに委譲する。
    // 無い場合だけ documentElement を直接更新する。
    if (typeof window.setGakusyuTheme === 'function') {
      t = normalizeTheme(window.setGakusyuTheme(t));
    } else {
      if (t === 'default') document.documentElement.removeAttribute('data-theme');
      else document.documentElement.setAttribute('data-theme', t);
      try { localStorage.setItem(THEME_KEY, t); } catch (e) { /* noop */ }
    }
    syncThemeButtons(t);
  }

  /* ------------------------------------------------------------------
   * ビュー（ワールド座標 → 画面座標）
   * ------------------------------------------------------------------ */
  var view = { k: 1, tx: 0, ty: 0 };
  var rafId = 0;

  function clamp(v, lo, hi) { return Math.max(lo, Math.min(hi, v)); }

  function applyView() {
    worldEl.style.transform = 'translate(' + view.tx.toFixed(2) + 'px,' + view.ty.toFixed(2) + 'px) scale(' + view.k.toFixed(4) + ')';
    scheduleLod();
  }

  function fitView(pad) {
    var p = pad == null ? 40 : pad;
    var vw = stage.clientWidth;
    var vh = stage.clientHeight;
    var k = Math.min((vw - p * 2) / map.world.w, (vh - p * 2) / map.world.h);
    k = clamp(k, MIN_K, MAX_K);
    view.k = k;
    view.tx = (vw - map.world.w * k) / 2;
    view.ty = (vh - map.world.h * k) / 2;
    applyView();
  }

  function zoomAt(factor, sx, sy) {
    var next = clamp(view.k * factor, MIN_K, MAX_K);
    var f = next / view.k;
    view.tx = sx - (sx - view.tx) * f;
    view.ty = sy - (sy - view.ty) * f;
    view.k = next;
    applyView();
  }

  var tween = null;
  function animateView(target, duration) {
    if (tween) cancelAnimationFrame(tween);
    var from = { k: view.k, tx: view.tx, ty: view.ty };
    var t0 = performance.now();
    var dur = duration || 320;
    function step(now) {
      var p = Math.min(1, (now - t0) / dur);
      var e = p < 0.5 ? 2 * p * p : 1 - Math.pow(-2 * p + 2, 2) / 2;
      view.k = from.k + (target.k - from.k) * e;
      view.tx = from.tx + (target.tx - from.tx) * e;
      view.ty = from.ty + (target.ty - from.ty) * e;
      applyView();
      if (p < 1) tween = requestAnimationFrame(step);
      else tween = null;
    }
    tween = requestAnimationFrame(step);
  }

  /* ------------------------------------------------------------------
   * 描画（ワールド）
   * ------------------------------------------------------------------ */
  function edgePath(points) {
    return points.map(function (p, i) { return (i ? 'L' : 'M') + p.x.toFixed(1) + ' ' + p.y.toFixed(1); }).join(' ');
  }

  function arrowPoints(points) {
    var a = points[points.length - 2];
    var b = points[points.length - 1];
    var len = Math.hypot(b.x - a.x, b.y - a.y) || 1;
    var ux = (b.x - a.x) / len;
    var uy = (b.y - a.y) / len;
    var tip = { x: b.x - ux * 1.5, y: b.y - uy * 1.5 };
    var base = { x: tip.x - ux * 11, y: tip.y - uy * 11 };
    var px = -uy * 4.6;
    var py = ux * 4.6;
    return [[tip.x, tip.y], [base.x + px, base.y + py], [base.x - px, base.y - py]]
      .map(function (p) { return p[0].toFixed(1) + ',' + p[1].toFixed(1); }).join(' ');
  }

  function svgEl(name, attrs) {
    var el = document.createElementNS(SVG_NS, name);
    Object.keys(attrs || {}).forEach(function (k) { el.setAttribute(k, attrs[k]); });
    return el;
  }

  function renderWires() {
    wiresEl.setAttribute('viewBox', '0 0 ' + map.world.w + ' ' + map.world.h);
    wiresEl.setAttribute('width', String(map.world.w));
    wiresEl.setAttribute('height', String(map.world.h));
    var frag = document.createDocumentFragment();
    map.edges.forEach(function (edge) {
      var g = svgEl('g', { class: 'wire' + (edge.secondary ? ' wire--secondary' : ''), 'data-edge': edge.id });
      g.appendChild(svgEl('path', { class: 'wire__line', d: edgePath(edge.points) }));
      g.appendChild(svgEl('polygon', { class: 'wire__head', points: arrowPoints(edge.points) }));
      var hit = svgEl('path', { class: 'wire__hit', d: edgePath(edge.points) });
      hit.addEventListener('click', function (ev) { ev.stopPropagation(); if (isSuppressed()) return; openEdge(edge.id); });
      g.appendChild(hit);
      frag.appendChild(g);
    });
    wiresEl.innerHTML = '';
    wiresEl.appendChild(frag);
  }

  function renderIslands() {
    islandsEl.innerHTML = map.islands.map(function (island) {
      return '<div class="island" style="left:' + island.x + 'px;top:' + island.y + 'px;width:' + island.w + 'px;height:' + island.h + 'px">' +
        '<span class="island__title">' + island.title + '</span></div>';
    }).join('');
  }

  function renderNodes() {
    var frag = document.createDocumentFragment();
    map.nodes.forEach(function (node) {
      var el = document.createElement('div');
      el.className = 'nd' + (node.tier === 'secondary' ? ' nd--secondary' : '');
      el.style.left = (node.x - node.w / 2) + 'px';
      el.style.top = (node.y - node.h / 2) + 'px';
      el.style.width = node.w + 'px';
      el.style.height = node.h + 'px';
      el.dataset.id = node.id;
      el.tabIndex = 0;
      el.setAttribute('role', 'button');
      el.setAttribute('aria-label', node.name + ' ' + node.display);
      el.innerHTML = '<div class="nd__fig"></div>' +
        '<div class="nd__meta"><span class="nd__name">' + node.name + '</span>' +
        '<span class="nd__formula">' + node.display + '</span></div>';
      el.addEventListener('click', function (ev) { ev.stopPropagation(); if (isSuppressed()) return; openNode(node.id); });
      el.addEventListener('keydown', function (ev) {
        if (ev.key === 'Enter' || ev.key === ' ') { ev.preventDefault(); openNode(node.id); }
      });
      nodeEls[node.id] = el;
      frag.appendChild(el);
    });
    nodesEl.innerHTML = '';
    nodesEl.appendChild(frag);
  }

  function renderLabels() {
    var frag = document.createDocumentFragment();
    map.edges.forEach(function (edge) {
      var lb = document.createElement('div');
      lb.className = 'lb lb--' + edge.label.side + (edge.secondary ? ' lb--secondary' : '');
      lb.style.left = edge.label.x + 'px';
      lb.style.top = edge.label.y + 'px';
      lb.innerHTML = edge.label.lines.map(function (line) {
        return '<span class="lb__line">' + line + '</span>';
      }).join('');
      lb.dataset.edge = edge.id;
      lb.addEventListener('click', function (ev) { ev.stopPropagation(); if (isSuppressed()) return; openEdge(edge.id); });
      frag.appendChild(lb);

      if (edge.chip) {
        var chip = document.createElement('button');
        chip.type = 'button';
        chip.className = 'chip' + (edge.secondary ? ' chip--secondary' : '');
        chip.style.left = edge.chip.x + 'px';
        chip.style.top = edge.chip.y + 'px';
        chip.textContent = edge.chip.label;
        chip.setAttribute('aria-label', edge.chip.label.replace('＋', '') + ' へ移動');
        chip.addEventListener('click', function (ev) {
          ev.stopPropagation();
          if (isSuppressed()) return;
          focusNode(edge.chip.id);
        });
        frag.appendChild(chip);
      }
    });
    labelsEl.innerHTML = '';
    labelsEl.appendChild(frag);
  }

  /* ------------------------------------------------------------------
   * LOD（ビューポート仮想化）
   * ------------------------------------------------------------------ */
  function structureSvg(node) {
    if (!figCache[node.id]) {
      figCache[node.id] = D.ensureXmlns(shared.renderStructure(node.spec, node.name + ' の構造式'));
    }
    return figCache[node.id];
  }

  function scheduleLod() {
    if (rafId) return;
    rafId = requestAnimationFrame(function () { rafId = 0; applyLod(); });
  }

  function applyLod() {
    var k = view.k;
    var detailed = k >= LOD_SCALE;
    worldEl.classList.toggle('is-far', !detailed);
    if (!detailed) {
      map.nodes.forEach(function (node) {
        var el = nodeEls[node.id];
        if (el && el.dataset.mounted === '1') {
          el.querySelector('.nd__fig').innerHTML = '';
          el.dataset.mounted = '0';
        }
      });
      return;
    }
    var vw = stage.clientWidth;
    var vh = stage.clientHeight;
    var x1 = (-view.tx - VIEW_MARGIN) / k;
    var y1 = (-view.ty - VIEW_MARGIN) / k;
    var x2 = (vw - view.tx + VIEW_MARGIN) / k;
    var y2 = (vh - view.ty + VIEW_MARGIN) / k;
    map.nodes.forEach(function (node) {
      var el = nodeEls[node.id];
      if (!el) return;
      var nx1 = node.x - node.w / 2;
      var ny1 = node.y - node.h / 2;
      var visible = nx1 < x2 && nx1 + node.w > x1 && ny1 < y2 && ny1 + node.h > y1;
      if (visible && el.dataset.mounted !== '1') {
        el.querySelector('.nd__fig').innerHTML = structureSvg(node);
        el.dataset.mounted = '1';
      } else if (!visible && el.dataset.mounted === '1') {
        el.querySelector('.nd__fig').innerHTML = '';
        el.dataset.mounted = '0';
      }
    });
  }

  /* ------------------------------------------------------------------
   * 詳細カード
   * ------------------------------------------------------------------ */
  function relatedEdges(ids) {
    return map.edges.filter(function (e) { return ids.indexOf(e.from) !== -1 || ids.indexOf(e.to) !== -1; });
  }

  function reactionRows(edges, direction) {
    return edges.filter(function (e) {
      return direction === 'out' ? e.from === selectedId : e.to === selectedId;
    }).map(function (e) {
      var other = map.byId[direction === 'out' ? e.to : e.from];
      return '<li><button type="button" class="link" data-open-node="' + other.id + '">' +
        '<span class="link__dir">' + (direction === 'out' ? '→' : '←') + '</span>' +
        '<span class="link__name">' + other.name + '</span>' +
        '<span class="link__cond">' + e.cond.join(' ') + '</span></button></li>';
    }).join('');
  }

  function openNode(id) {
    var node = map.byId[id];
    if (!node) return;
    selectedId = id;
    var outs = reactionRows(map.edges, 'out');
    var ins = reactionRows(map.edges, 'in');
    cardEl.innerHTML =
      '<div class="card__head">' +
        '<p class="card__kind">物質</p>' +
        '<h2 class="card__title">' + node.name + '</h2>' +
        '<p class="card__formula">' + node.display + '</p>' +
        '<button type="button" class="card__close" data-act="close" aria-label="閉じる">×</button>' +
      '</div>' +
      '<div class="card__fig">' + D.ensureXmlns(shared.renderStructure(node.spec, node.name + ' の構造式')) + '</div>' +
      '<div class="card__body">' +
        (outs ? '<div class="card__group"><p class="card__label">この物質から</p><ul class="links">' + outs + '</ul></div>' : '') +
        (ins ? '<div class="card__group"><p class="card__label">この物質へ</p><ul class="links">' + ins + '</ul></div>' : '') +
        (outs || ins ? '' : '<p class="card__empty">この物質に接続する変換はありません。</p>') +
      '</div>';
    showCard();
    Array.prototype.forEach.call(cardEl.querySelectorAll('[data-open-node]'), function (btn) {
      btn.addEventListener('click', function () { openNode(btn.dataset.openNode); });
    });
    highlight(id);
  }

  function openEdge(id) {
    var edge = map.edges.filter(function (e) { return e.id === id; })[0];
    if (!edge) return;
    var from = map.byId[edge.from];
    var to = map.byId[edge.to];
    selectedId = null;
    cardEl.innerHTML =
      '<div class="card__head">' +
        '<p class="card__kind">変換</p>' +
        '<h2 class="card__title">' + from.name + ' → ' + to.name + '</h2>' +
        '<p class="card__formula">' + edge.kind + '</p>' +
        '<button type="button" class="card__close" data-act="close" aria-label="閉じる">×</button>' +
      '</div>' +
      '<div class="card__cond">' + edge.cond.map(function (l) { return '<span>' + l + '</span>'; }).join('') + '</div>' +
      '<div class="card__pair">' +
        '<figure class="card__pairfig"><div class="card__fig">' + D.ensureXmlns(shared.renderStructure(from.spec, from.name)) + '</div>' +
        '<figcaption>' + from.name + '</figcaption></figure>' +
        '<figure class="card__pairfig"><div class="card__fig">' + D.ensureXmlns(shared.renderStructure(to.spec, to.name)) + '</div>' +
        '<figcaption>' + to.name + '</figcaption></figure>' +
      '</div>' +
      '<div class="card__body">' +
        (edge.chip ? '<p class="card__note">相手試薬：<button type="button" class="link link--inline" data-open-node="' + edge.chip.id + '">' + edge.chip.label.replace('＋', '') + '</button></p>' : '') +
        '<p class="card__row"><button type="button" class="link" data-open-node="' + from.id + '">' + from.name + ' の詳細</button>' +
        '<button type="button" class="link" data-open-node="' + to.id + '">' + to.name + ' の詳細</button></p>' +
      '</div>';
    showCard();
    Array.prototype.forEach.call(cardEl.querySelectorAll('[data-open-node]'), function (btn) {
      btn.addEventListener('click', function () { openNode(btn.dataset.openNode); });
    });
  }

  function showCard() {
    cardEl.hidden = false;
    cardEl.classList.add('card--open');
  }
  function closeCard() {
    cardEl.hidden = true;
    cardEl.classList.remove('card--open');
    selectedId = null;
    Array.prototype.forEach.call(document.querySelectorAll('.nd--focus'), function (el) {
      el.classList.remove('nd--focus');
    });
  }

  function highlight(id) {
    Array.prototype.forEach.call(document.querySelectorAll('.nd--focus'), function (el) {
      el.classList.remove('nd--focus');
    });
    var el = nodeEls[id];
    if (el) el.classList.add('nd--focus');
  }

  function focusNode(id) {
    var node = map.byId[id];
    if (!node) return;
    var k = Math.max(view.k, 0.62);
    var vw = stage.clientWidth;
    var vh = stage.clientHeight;
    animateView({ k: k, tx: vw / 2 - node.x * k, ty: vh / 2 - node.y * k }, 360);
    highlight(id);
    window.setTimeout(function () {
      var el = nodeEls[id];
      if (el) el.classList.add('nd--pulse');
      window.setTimeout(function () { if (el) el.classList.remove('nd--pulse'); }, 1200);
    }, 60);
  }

  /* ------------------------------------------------------------------
   * 入力（パン / ズーム / ピンチ）
   * ------------------------------------------------------------------ */
  var pointers = new Map();
  var drag = null;
  var pinch = null;
  var suppressClickUntil = 0;

  function isSuppressed() { return performance.now() < suppressClickUntil; }

  stage.addEventListener('pointerdown', function (ev) {
    if (ev.button !== undefined && ev.button !== 0 && ev.pointerType === 'mouse') return;
    pointers.set(ev.pointerId, { x: ev.clientX, y: ev.clientY });
    if (pointers.size === 1) {
      drag = { id: ev.pointerId, x: ev.clientX, y: ev.clientY, tx: view.tx, ty: view.ty, moved: 0 };
      stage.classList.add('is-grabbing');
    } else if (pointers.size === 2) {
      var list = Array.from(pointers.values());
      pinch = {
        dist: Math.hypot(list[0].x - list[1].x, list[0].y - list[1].y),
        k: view.k
      };
      drag = null;
    }
  });

  // ポインタキャプチャは使わない（setPointerCapture は click の対象を stage に
  // 付け替えてしまい、ノードやチップの click が届かなくなる）。
  window.addEventListener('pointermove', function (ev) {
    if (!pointers.has(ev.pointerId)) return;
    pointers.set(ev.pointerId, { x: ev.clientX, y: ev.clientY });
    if (pinch && pointers.size === 2) {
      var list = Array.from(pointers.values());
      var dist = Math.hypot(list[0].x - list[1].x, list[0].y - list[1].y);
      var rect = stage.getBoundingClientRect();
      var mx = (list[0].x + list[1].x) / 2 - rect.left;
      var my = (list[0].y + list[1].y) / 2 - rect.top;
      var factor = pinch.k * (dist / Math.max(1, pinch.dist)) / view.k;
      zoomAt(factor, mx, my);
      return;
    }
    if (!drag || drag.id !== ev.pointerId) return;
    var dx = ev.clientX - drag.x;
    var dy = ev.clientY - drag.y;
    drag.moved = Math.max(drag.moved, Math.hypot(dx, dy));
    view.tx = drag.tx + dx;
    view.ty = drag.ty + dy;
    applyView();
  });

  function endPointer(ev) {
    if (pointers.has(ev.pointerId)) pointers.delete(ev.pointerId);
    if (pointers.size < 2) pinch = null;
    if (drag && drag.id === ev.pointerId) {
      if (drag.moved >= 6) suppressClickUntil = performance.now() + 140;
      drag = null;
      stage.classList.remove('is-grabbing');
    }
  }
  window.addEventListener('pointerup', endPointer);
  window.addEventListener('pointercancel', endPointer);

  stage.addEventListener('wheel', function (ev) {
    ev.preventDefault();
    var rect = stage.getBoundingClientRect();
    var factor = Math.exp(-ev.deltaY * (ev.deltaMode === 1 ? 0.05 : 0.0016));
    zoomAt(factor, ev.clientX - rect.left, ev.clientY - rect.top);
  }, { passive: false });

  stage.addEventListener('click', function (ev) {
    if (isSuppressed()) return;
    if (ev.target === stage || ev.target === worldEl || ev.target === wiresEl) closeCard();
  });

  document.addEventListener('keydown', function (ev) {
    if (ev.key === 'Escape') { closeCard(); return; }
    if (ev.target && /^(INPUT|TEXTAREA)$/.test(ev.target.tagName)) return;
    if (ev.key === '+' || ev.key === '=') { zoomAt(1.2, stage.clientWidth / 2, stage.clientHeight / 2); }
    if (ev.key === '-') { zoomAt(1 / 1.2, stage.clientWidth / 2, stage.clientHeight / 2); }
    if (ev.key === '0') fitView();
  });

  /* ------------------------------------------------------------------
   * ツールバー
   * ------------------------------------------------------------------ */
  var mode = 'all';

  function setMode(next) {
    mode = next;
    worldEl.classList.toggle('mode-primary', next === 'primary');
    Array.prototype.forEach.call(document.querySelectorAll('[data-act^="mode-"]'), function (btn) {
      btn.setAttribute('aria-pressed', String(btn.dataset.act === 'mode-' + next));
      btn.classList.toggle('is-on', btn.dataset.act === 'mode-' + next);
    });
  }

  document.querySelector('.bar__tools').addEventListener('click', function (ev) {
    var btn = ev.target.closest('[data-act]');
    if (!btn) return;
    var act = btn.dataset.act;
    if (act === 'zoom-in') zoomAt(1.25, stage.clientWidth / 2, stage.clientHeight / 2);
    else if (act === 'zoom-out') zoomAt(1 / 1.25, stage.clientWidth / 2, stage.clientHeight / 2);
    else if (act === 'fit') fitView();
    else if (act === 'mode-all') setMode('all');
    else if (act === 'mode-primary') setMode('primary');
  });

  // テーマ切替は document 側で受ける（ヘッダーが差し替わっても効くように）。
  document.addEventListener('click', function (ev) {
    var btn = ev.target && ev.target.closest ? ev.target.closest('[data-act^="theme-"]') : null;
    if (!btn) return;
    applyTheme(btn.dataset.act.replace('theme-', ''));
  });

  cardEl.addEventListener('click', function (ev) {
    var btn = ev.target.closest('[data-act="close"]');
    if (btn) closeCard();
  });

  window.addEventListener('resize', function () { applyLod(); });

  /* ------------------------------------------------------------------
   * 初期化
   * ------------------------------------------------------------------ */
  var initialTheme = readTheme();
  syncThemeButtons(initialTheme);
  if (initialTheme !== currentTheme()) applyTheme(initialTheme);
  renderIslands();
  renderWires();
  renderNodes();
  renderLabels();
  setMode('all');
  fitView(36);
  // レイアウト確定後にもう一度フィット（モバイルの URL バー変動対策）
  window.addEventListener('load', function () { fitView(36); });
})();
