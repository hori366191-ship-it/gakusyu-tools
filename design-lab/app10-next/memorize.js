/*
 * 有機化学 暗記シート — site/app10/memorize.js
 *
 * 既存の data.js / draw.js / catalog.js をそのまま読み、
 * 構造式・名称・詳細を独立に隠して1項目ずつめくれるシートを作る。
 * 化合物データは複製しない（表示だけを担当する）。
 *
 * Node からは require() で純粋ロジックを検証できる UMD 構成。
 * ブラウザでは読み込み後面の .oc-app を自動で初期化する。
 */
(function (root, factory) {
  if (typeof module === 'object' && module.exports) {
    module.exports = factory(require('./data.js'), require('./draw.js'), require('./catalog.js'));
  } else {
    root.OCMemorize = factory(root.OCData, root.OCDraw, root.OCCatalog);
    root.OCMemorize.autoStart(root.document);
  }
})(typeof globalThis !== 'undefined' ? globalThis : this, function (D, R, C) {
  'use strict';

  if (!D || !R || !C) {
    throw new Error('OCMemorize: OCData / OCDraw / OCCatalog が必要です');
  }

  var BATCH_SIZE = 24;
  var MODES = ['structure', 'name', 'detail'];
  var REQUIRED_SET = null;

  function esc(s) {
    return String(s == null ? '' : s).replace(/[&<>"']/g, function (ch) {
      return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[ch];
    });
  }

  /* ------------------------------------------------------------------
   * データの絞り込み（純粋ロジック）
   * ------------------------------------------------------------------ */

  function requiredIdSet() {
    if (REQUIRED_SET) return REQUIRED_SET;
    REQUIRED_SET = Object.create(null);
    D.REQUIRED_CURRICULUM.forEach(function (id) { REQUIRED_SET[id] = true; });
    return REQUIRED_SET;
  }

  function requiredIds() {
    return D.REQUIRED_CURRICULUM.filter(function (id) { return !!D.COMPOUNDS[id]; });
  }

  function allIds() {
    return Object.keys(D.COMPOUNDS);
  }

  function scopeIds(scope) {
    var ids = scope === 'all' ? allIds() : requiredIds();
    return ids;
  }

  function categoryOptions(scope) {
    var counts = {};
    scopeIds(scope).forEach(function (id) {
      var c = D.COMPOUNDS[id];
      if (!c) return;
      counts[c.category] = (counts[c.category] || 0) + 1;
    });
    var out = [{ id: 'all', name: 'すべて（全分野）', count: scopeIds(scope).length }];
    D.CATEGORIES.forEach(function (cat) {
      out.push({ id: cat.id, name: cat.name, count: counts[cat.id] || 0 });
    });
    return out;
  }

  function searchMatches(id, query) {
    var q = D.normalizeName(query || '');
    if (!q) return true;
    var c = D.COMPOUNDS[id];
    if (!c) return false;
    var terms = [c.name, c.formula].concat(D.aliasesFor ? D.aliasesFor(id) : []);
    for (var i = 0; i < terms.length; i++) {
      var term = terms[i];
      if (term && D.normalizeName(term).indexOf(q) !== -1) return true;
    }
    return false;
  }

  function filterIds(opts) {
    opts = opts || {};
    var scope = opts.scope === 'all' ? 'all' : 'required';
    var ids = scopeIds(scope);
    if (opts.category && opts.category !== 'all') {
      ids = ids.filter(function (id) {
        var c = D.COMPOUNDS[id];
        return c && c.category === opts.category;
      });
    }
    if (opts.query) {
      ids = ids.filter(function (id) { return searchMatches(id, opts.query); });
    }
    return ids;
  }

  // 登録順を保つ標準順と、Fisher-Yates のランダム順を切り替える。
  function orderIds(ids, shuffle, rng) {
    if (!shuffle) return ids.slice();
    var random = rng || Math.random;
    var out = ids.slice();
    for (var i = out.length - 1; i > 0; i--) {
      var j = Math.floor(random() * (i + 1));
      var tmp = out[i];
      out[i] = out[j];
      out[j] = tmp;
    }
    return out;
  }

  /* ------------------------------------------------------------------
   * 暗記状態（モード × 個別トグル）
   * ------------------------------------------------------------------ */

  function createRevealStore() {
    return { revealed: Object.create(null) };
  }

  function targetKey(cardId, target, index) {
    return cardId + '|' + target + (index == null || index === '' ? '' : ':' + index);
  }

  function isRevealed(store, key) {
    return !!(store && store.revealed[key]);
  }

  function setRevealed(store, key, on) {
    if (!store) return false;
    if (on) store.revealed[key] = true;
    else delete store.revealed[key];
    return !!on;
  }

  function toggleRevealed(store, key) {
    return setRevealed(store, key, !isRevealed(store, key));
  }

  function resetReveals(store) {
    if (store) store.revealed = Object.create(null);
  }

  function isMasked(modes, store, key, target) {
    return !!(modes && modes[target]) && !isRevealed(store, key);
  }

  function modeClass(mode) {
    return 'mem-hide-' + mode;
  }

  /* ------------------------------------------------------------------
   * ネタバレ防止
   * ------------------------------------------------------------------ */

  function baseNameOf(name) {
    return String(name == null ? '' : name).split(/[（(]/)[0].trim();
  }

  function svgTextOf(inner) {
    return String(inner == null ? '' : inner).replace(/<[^>]*>/g, '');
  }

  // 名称隠し中に伏せるべき <text> の中身を返す（テスト用にも公開）。
  function spoilerSvgTexts(svgHtml, name) {
    var base = D.normalizeName(baseNameOf(name));
    var out = [];
    if (!base) return out;
    var re = /<text\b[^>]*>([\s\S]*?)<\/text>/g;
    var m;
    while ((m = re.exec(String(svgHtml || '')))) {
      var text = svgTextOf(m[1]);
      if (D.normalizeName(text).indexOf(base) !== -1) out.push(text);
    }
    return out;
  }

  // 該当する <text> に oc-mem-svg-spoiler を付ける。名称をめくると CSS で再表示する。
  function markSvgSpoilers(svgHtml, name) {
    var base = D.normalizeName(baseNameOf(name));
    if (!base) return svgHtml;
    return String(svgHtml || '').replace(/<text\b([^>]*)>([\s\S]*?)<\/text>/g, function (whole, attrs, inner) {
      var text = svgTextOf(inner);
      if (D.normalizeName(text).indexOf(base) === -1) return whole;
      var next = attrs;
      if (/class\s*=\s*"/.test(next)) {
        next = next.replace(/class\s*=\s*"([^"]*)"/, function (_, cls) {
          return 'class="' + cls + ' oc-mem-svg-spoiler"';
        });
      } else {
        next += ' class="oc-mem-svg-spoiler"';
      }
      return '<text' + next + '>' + inner + '</text>';
    });
  }

  /* ------------------------------------------------------------------
   * カード生成
   * ------------------------------------------------------------------ */

  function detailRows(c) {
    var rows = [
      { label: '性質', value: c.properties },
      { label: '主な用途', value: c.uses },
      { label: '自然界・由来', value: c.nature }
    ];
    var position = C.ringPositionText ? C.ringPositionText(c.id) : '';
    if (position) rows.push({ label: '置換位置', value: position });
    if (c.precursors) rows.push({ label: '主な前駆体・生成', value: c.precursors });
    if (c.reactions) rows.push({ label: '主な反応', value: c.reactions });
    if (c.hazards) rows.push({ label: '危険性', value: c.hazards, warn: true });
    if (c.notes) rows.push({ label: '補足メモ', value: c.notes });
    return rows;
  }

  function routeHref(id) {
    var r = C.routeFor(id);
    if (!r) return './index.html?focus=' + encodeURIComponent(id);
    var q = ['mode=' + encodeURIComponent(r.mode)];
    if (r.mode === 'chain') {
      q.push('family=' + encodeURIComponent(r.family));
      q.push('cpartial=' + encodeURIComponent(r.partialC));
      if (r.shape) q.push('shape=' + encodeURIComponent(r.shape));
    } else if (r.mode === 'ring') {
      q.push('system=' + encodeURIComponent(r.system));
      if (r.preset) q.push('preset=' + encodeURIComponent(r.preset));
      else if (r.group) q.push('preset=' + encodeURIComponent(r.group));
    } else {
      q.push('category=' + encodeURIComponent(r.category));
      if (r.family) q.push('family=' + encodeURIComponent(r.family));
    }
    q.push('focus=' + encodeURIComponent(id));
    return './index.html?' + q.join('&');
  }

  function condensedHtml(c) {
    if (!R.condensedTextFor) return '';
    var condensed = R.condensedTextFor(c);
    if (!condensed || (!condensed.text && !condensed.note)) return '';
    var text = condensed.text && R.wrapCondensedText
      ? R.wrapCondensedText(condensed.text, 20).join('\n')
      : condensed.text;
    return '<div class="oc-condensed-text" aria-label="簡略構造式"><strong>簡略構造式</strong>' +
      (text ? '<code>' + esc(text) + '</code>' : '') +
      (condensed.note ? '<span>' + esc(condensed.note) + '</span>' : '') +
      '</div>';
  }

  function detailTargetHtml(row, index) {
    var missing = !row.value || row.value === '情報未登録';
    var cls = 'oc-fact' + (missing ? ' oc-fact--missing' : '') + (row.warn ? ' oc-fact--warn' : '');
    return '<div class="' + cls + '"><strong>' + esc(row.label) + '</strong>' +
      '<span class="mem-target mem-target--detail" role="button" tabindex="0"' +
      ' data-mem-target="detail" data-mem-index="' + index + '"' +
      ' aria-expanded="false" aria-label="' + esc(row.label + 'を表示') + '">' +
      '<span class="mem-target__body">' +
      esc(missing ? '情報未登録' : row.value) +
      '</span></span></div>';
  }

  function cardHtml(id) {
    var c = D.COMPOUNDS[id];
    if (!c) return '';
    var cat = D.categoryById(c.category);
    var catLabel = cat ? cat.name : c.category;
    if (c.subcategory) catLabel += '・' + c.subcategory;
    var formulaText = c.formulaDisplay || R.formatFormula(c.formula);
    var formulaLabel = c.formulaVariable ? '組成・一般式' : '分子式';
    var figs = markSvgSpoilers(R.renderCompound(c), c.name);
    var rows = detailRows(c);
    return '<article class="oc-card oc-mem-card" data-mem-id="' + esc(id) + '">' +
      '<div class="oc-card__top">' +
        '<div class="oc-card__eyebrow"><span>' + esc(catLabel) + '</span></div>' +
        '<div class="mem-target mem-target--name" role="button" tabindex="0"' +
          ' data-mem-target="name" aria-expanded="false" aria-label="名称を表示">' +
          '<div class="mem-target__body">' +
            '<h3 class="oc-card__name">' + esc(c.name) + '</h3>' +
            '<div class="oc-card__formula">' + formulaLabel + '：' + esc(formulaText) + '</div>' +
          '</div>' +
          '<span class="mem-mask" aria-hidden="true">名称を表示</span>' +
        '</div>' +
      '</div>' +
      '<div class="mem-target mem-target--structure" role="button" tabindex="0"' +
        ' data-mem-target="structure" aria-expanded="false" aria-label="構造式を表示">' +
        '<div class="mem-target__body">' +
          condensedHtml(c) +
          (figs ? '<div class="oc-card__figs">' + figs + '</div>' : '') +
        '</div>' +
        '<span class="mem-mask" aria-hidden="true">構造式を表示</span>' +
      '</div>' +
      '<div class="oc-facts">' + rows.map(detailTargetHtml).join('') + '</div>' +
      '<div class="oc-card__foot">' +
        '<a href="' + esc(routeHref(id)) + '">ビルダーで開く →</a>' +
        '<a href="./ledger.html#c-' + encodeURIComponent(id) + '">収録台帳 →</a>' +
      '</div>' +
      '</article>';
  }

  /* ------------------------------------------------------------------
   * ブラウザ初期化
   * ------------------------------------------------------------------ */

  function autoStart(doc) {
    if (!doc) return null;
    if (doc.readyState === 'loading') {
      doc.addEventListener('DOMContentLoaded', function () { init(doc); });
      return null;
    }
    return init(doc);
  }

  function init(doc) {
    var els = {
      cards: doc.getElementById('mem-cards'),
      count: doc.getElementById('mem-count'),
      category: doc.getElementById('mem-category'),
      search: doc.getElementById('mem-search'),
      searchClear: doc.getElementById('mem-search-clear'),
      shuffle: doc.getElementById('mem-shuffle'),
      reset: doc.getElementById('mem-reset'),
      scopes: doc.querySelectorAll('[data-mem-scope]'),
      toggles: doc.querySelectorAll('[data-mem-toggle]'),
      dialog: doc.getElementById('fig-dialog'),
      dialogTitle: doc.getElementById('fig-dialog-title'),
      dialogBody: doc.getElementById('fig-dialog-body'),
      dialogClose: doc.getElementById('fig-dialog-close')
    };
    if (!els.cards) return null;

    var state = {
      category: 'alkane',
      scope: 'required',
      query: '',
      shuffle: false,
      ranks: Object.create(null),
      modes: { structure: false, name: false, detail: false },
      store: createRevealStore()
    };
    var renderToken = 0;
    var globalRoot = typeof globalThis !== 'undefined' ? globalThis : {};
    var raf = typeof globalRoot.requestAnimationFrame === 'function'
      ? globalRoot.requestAnimationFrame.bind(globalRoot)
      : function (fn) { return setTimeout(fn, 0); };

    function each(list, fn) {
      Array.prototype.forEach.call(list || [], fn);
    }

    function applyBodyMode(mode, on) {
      if (doc.body && doc.body.classList) doc.body.classList.toggle(modeClass(mode), on);
    }

    function durationMs() {
      var view = (doc && doc.defaultView) || null;
      if (!view || typeof view.getComputedStyle !== 'function') return 300;
      var raw = view.getComputedStyle(doc.documentElement).getPropertyValue('--mem-dur').trim();
      var num = parseFloat(raw);
      if (!isFinite(num)) return 300;
      return raw.indexOf('ms') >= 0 ? num : num * 1000;
    }

    // スキャンラインなどの一時演出はタップ時だけ走らせる。
    // 初期描画や絞り込みの再描画では is-animating を付けない。
    function pulse(target) {
      if (!target || !target.classList) return;
      target.classList.remove('is-animating');
      // 強制リフローで疑似要素の演出を毎回先頭から再生する。
      void target.offsetWidth;
      target.classList.add('is-animating');
      if (target._memPulseTimer) clearTimeout(target._memPulseTimer);
      target._memPulseTimer = setTimeout(function () {
        target.classList.remove('is-animating');
        target._memPulseTimer = null;
      }, durationMs() + 60);
    }

    function buildCategorySelect() {
      if (!els.category) return;
      var options = categoryOptions(state.scope);
      if (!options.some(function (o) { return o.id === state.category; })) state.category = 'alkane';
      els.category.innerHTML = options.map(function (o) {
        return '<option value="' + esc(o.id) + '"' + (o.id === state.category ? ' selected' : '') + '>' +
          esc(o.name + '（' + o.count + '件）') + '</option>';
      }).join('');
    }

    function applyOrder(ids) {
      if (!state.shuffle) return ids.slice();
      ids.forEach(function (id) {
        if (state.ranks[id] == null) state.ranks[id] = Math.random();
      });
      return ids.slice().sort(function (a, b) { return state.ranks[a] - state.ranks[b]; });
    }

    function syncCardSvgAria(card) {
      var hideName = state.modes.name && !card.classList.contains('is-name-revealed');
      each(card.querySelectorAll('svg[aria-label]'), function (svg) {
        if (!svg.hasAttribute('data-mem-aria')) {
          svg.setAttribute('data-mem-aria', svg.getAttribute('aria-label') || '構造式');
        }
        var original = svg.getAttribute('data-mem-aria') || '構造式';
        svg.setAttribute('aria-label', hideName ? '構造式' : original);
      });
    }

    function syncAllSvgAria() {
      each(els.cards.querySelectorAll('.oc-mem-card'), syncCardSvgAria);
    }

    function render() {
      var token = ++renderToken;
      var ids = applyOrder(filterIds({
        category: state.category,
        scope: state.scope,
        query: state.query
      }));
      if (els.count) els.count.textContent = ids.length + ' 件';
      els.cards.innerHTML = '';
      if (!ids.length) {
        els.cards.innerHTML = '<p class="oc-empty">該当する化合物がありません。</p>';
        return;
      }
      var next = 0;
      function step() {
        if (token !== renderToken) return;
        var end = Math.min(next + BATCH_SIZE, ids.length);
        var html = ids.slice(next, end).map(cardHtml).join('');
        els.cards.insertAdjacentHTML('beforeend', html);
        // 追加分だけ aria-label を同期する（全件走査を避ける）。
        each(els.cards.querySelectorAll('.oc-mem-card:not([data-mem-synced])'), function (card) {
          card.setAttribute('data-mem-synced', '1');
          syncCardSvgAria(card);
        });
        next = end;
        if (next < ids.length) raf(step);
      }
      step();
    }

    function setTargetRevealed(card, target, key, on) {
      setRevealed(state.store, key, on);
      target.classList.toggle('is-revealed', on);
      target.setAttribute('aria-expanded', String(on));
      if (target.getAttribute('data-mem-target') === 'name') {
        card.classList.toggle('is-name-revealed', on);
        syncCardSvgAria(card);
      }
    }

    function activateTarget(card, target) {
      var mode = target.getAttribute('data-mem-target');
      if (!mode || !state.modes[mode]) return false;
      var index = target.getAttribute('data-mem-index');
      var key = targetKey(card.getAttribute('data-mem-id'), mode, index);
      var on = !isRevealed(state.store, key);
      setTargetRevealed(card, target, key, on);
      pulse(target);
      return true;
    }

    function openZoom(card, zoomBtn) {
      if (!els.dialog || !els.dialogBody) return;
      var fig = zoomBtn.closest ? zoomBtn.closest('.oc-fig') : null;
      var svg = fig ? fig.querySelector('svg') : card.querySelector('svg');
      if (!svg) return;
      var name = D.COMPOUNDS[card.getAttribute('data-mem-id')];
      var hideName = state.modes.name && !card.classList.contains('is-name-revealed');
      els.dialogTitle.textContent = hideName || !name ? '構造式' : name.name + 'の構造式';
      els.dialogBody.innerHTML = '';
      var clone = svg.cloneNode(true);
      clone.setAttribute('class', 'oc-svg');
      els.dialogBody.appendChild(clone);
      if (typeof els.dialog.showModal === 'function') {
        els.dialog.showModal();
      } else {
        els.dialog.setAttribute('open', 'open');
      }
      if (els.dialogClose) els.dialogClose.focus();
    }

    function closeZoom() {
      if (!els.dialog) return;
      if (typeof els.dialog.close === 'function') els.dialog.close();
      else els.dialog.removeAttribute('open');
    }

    function onCardClick(event) {
      var card = event.target.closest ? event.target.closest('.oc-mem-card') : null;
      if (!card) return;
      var zoomBtn = event.target.closest ? event.target.closest('[data-zoom]') : null;
      var structureTarget = event.target.closest ? event.target.closest('.mem-target--structure') : null;

      // 構造式が隠れている間のタップは拡大せず、表示だけ行う。
      if (zoomBtn) {
        if (!structureTarget) return;
        if (state.modes.structure && !structureTarget.classList.contains('is-revealed')) {
          activateTarget(card, structureTarget);
          return;
        }
        openZoom(card, zoomBtn);
        return;
      }

      var target = event.target.closest ? event.target.closest('.mem-target') : null;
      if (!target) return;
      // 隠しモードOFF時は通常操作（拡大など）を邪魔しない。
      if (!state.modes[target.getAttribute('data-mem-target')]) return;
      activateTarget(card, target);
    }

    function onCardKey(event) {
      if (event.key !== 'Enter' && event.key !== ' ' && event.key !== 'Spacebar') return;
      var target = event.target.closest ? event.target.closest('.mem-target') : null;
      if (!target) return;
      event.preventDefault();
      var card = target.closest('.oc-mem-card');
      if (card) activateTarget(card, target);
    }

    function clearModeReveals(mode) {
      each(els.cards.querySelectorAll('.mem-target--' + mode + '.is-revealed'), function (target) {
        target.classList.remove('is-revealed');
        target.setAttribute('aria-expanded', 'false');
      });
      // 一括で戻すときは発光ラインを残さない（タップ時だけ演出する）。
      each(els.cards.querySelectorAll('.mem-target.is-animating'), function (target) {
        if (target._memPulseTimer) { clearTimeout(target._memPulseTimer); target._memPulseTimer = null; }
        target.classList.remove('is-animating');
      });
      if (mode === 'name') {
        each(els.cards.querySelectorAll('.is-name-revealed'), function (card) {
          card.classList.remove('is-name-revealed');
        });
        syncAllSvgAria();
      }
      Object.keys(state.store.revealed).forEach(function (key) {
        if (key.indexOf('|' + mode) !== -1) delete state.store.revealed[key];
      });
    }

    function resetAll() {
      resetReveals(state.store);
      each(els.cards.querySelectorAll('.mem-target.is-revealed'), function (target) {
        target.classList.remove('is-revealed');
        target.setAttribute('aria-expanded', 'false');
      });
      each(els.cards.querySelectorAll('.mem-target.is-animating'), function (target) {
        if (target._memPulseTimer) { clearTimeout(target._memPulseTimer); target._memPulseTimer = null; }
        target.classList.remove('is-animating');
      });
      each(els.cards.querySelectorAll('.is-name-revealed'), function (card) {
        card.classList.remove('is-name-revealed');
      });
      syncAllSvgAria();
    }

    function syncSearchClear() {
      if (els.searchClear && els.search) els.searchClear.hidden = !els.search.value;
    }

    function bind() {
      each(els.toggles, function (btn) {
        btn.addEventListener('click', function () {
          var mode = btn.getAttribute('data-mem-toggle');
          var on = !state.modes[mode];
          state.modes[mode] = on;
          btn.setAttribute('aria-pressed', String(on));
          applyBodyMode(mode, on);
          if (!on) clearModeReveals(mode);
        });
      });

      if (els.reset) els.reset.addEventListener('click', resetAll);

      if (els.category) {
        els.category.addEventListener('change', function () {
          state.category = els.category.value;
          render();
        });
      }

      each(els.scopes, function (btn) {
        btn.addEventListener('click', function () {
          var scope = btn.getAttribute('data-mem-scope');
          if (scope === state.scope) return;
          state.scope = scope === 'all' ? 'all' : 'required';
          each(els.scopes, function (other) {
            other.setAttribute('aria-pressed', String(other.getAttribute('data-mem-scope') === state.scope));
          });
          buildCategorySelect();
          render();
        });
      });

      if (els.shuffle) {
        els.shuffle.addEventListener('click', function () {
          state.shuffle = !state.shuffle;
          state.ranks = Object.create(null);
          els.shuffle.setAttribute('aria-pressed', String(state.shuffle));
          render();
        });
      }

      if (els.search) {
        var timer = null;
        els.search.addEventListener('input', function () {
          state.query = String(els.search.value || '');
          syncSearchClear();
          if (timer) clearTimeout(timer);
          timer = setTimeout(render, 120);
        });
      }

      if (els.searchClear) {
        els.searchClear.addEventListener('click', function () {
          if (!els.search) return;
          els.search.value = '';
          state.query = '';
          syncSearchClear();
          render();
          els.search.focus();
        });
      }

      els.cards.addEventListener('click', onCardClick);
      els.cards.addEventListener('keydown', onCardKey);

      if (els.dialogClose) els.dialogClose.addEventListener('click', closeZoom);
      if (els.dialog) {
        els.dialog.addEventListener('click', function (event) {
          if (event.target === els.dialog) closeZoom();
        });
      }
    }

    buildCategorySelect();
    bind();
    render();

    return {
      state: state,
      render: render,
      reset: resetAll,
      setMode: function (mode, on) {
        state.modes[mode] = !!on;
        applyBodyMode(mode, !!on);
        if (!on) clearModeReveals(mode);
      }
    };
  }

  return {
    BATCH_SIZE: BATCH_SIZE,
    MODES: MODES,
    autoStart: autoStart,
    init: init,
    requiredIds: requiredIds,
    allIds: allIds,
    scopeIds: scopeIds,
    categoryOptions: categoryOptions,
    searchMatches: searchMatches,
    filterIds: filterIds,
    orderIds: orderIds,
    createRevealStore: createRevealStore,
    targetKey: targetKey,
    isRevealed: isRevealed,
    setRevealed: setRevealed,
    toggleRevealed: toggleRevealed,
    resetReveals: resetReveals,
    isMasked: isMasked,
    modeClass: modeClass,
    baseNameOf: baseNameOf,
    spoilerSvgTexts: spoilerSvgTexts,
    markSvgSpoilers: markSvgSpoilers,
    detailRows: detailRows,
    routeHref: routeHref,
    cardHtml: cardHtml
  };
});
