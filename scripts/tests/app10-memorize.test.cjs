/**
 * 有機化学 暗記シート（site/app10/memorize.*）のオフライン回帰テスト
 *
 * 実行: node --test scripts/tests/app10-memorize.test.cjs
 *
 * 外部API・ブラウザ・CDNには接続しない。data.js / draw.js / catalog.js と
 * memorize.js の純粋ロジック、テーマCSSの値だけで検証する。
 * 実際のクリック操作と最終回帰は test サブエージェントが担当する。
 */
'use strict';

const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');

const ROOT = path.resolve(__dirname, '..', '..');
const APP = path.join(ROOT, 'site', 'app10');
const NEXT = path.join(ROOT, 'design-lab', 'app10-next');

const D = require(path.join(APP, 'data.js'));
const R = require(path.join(APP, 'draw.js'));
const C = require(path.join(APP, 'catalog.js'));
const M = require(path.join(APP, 'memorize.js'));

function read(rel) {
  return fs.readFileSync(path.join(ROOT, rel), 'utf8');
}

function readApp(name) {
  return fs.readFileSync(path.join(APP, name), 'utf8');
}

function hexOf(css, name) {
  const m = new RegExp('--' + name.replace(/[-/\\^$*+?.()|[\]{}]/g, '\\$&') + ':\\s*(#[0-9a-fA-F]{6})\\b').exec(css);
  assert.ok(m, 'トークンが見つかりません: ' + name);
  return m[1].toLowerCase();
}

function rgb(hex) {
  const h = hex.replace('#', '');
  return [0, 2, 4].map((i) => parseInt(h.slice(i, i + 2), 16));
}

function luminance(hex) {
  const [r, g, b] = rgb(hex).map((v) => {
    const c = v / 255;
    return c <= 0.04045 ? c / 12.92 : Math.pow((c + 0.055) / 1.055, 2.4);
  });
  return 0.2126 * r + 0.7152 * g + 0.0722 * b;
}

function contrast(fg, bg) {
  const a = luminance(fg);
  const b = luminance(bg);
  const hi = Math.max(a, b);
  const lo = Math.min(a, b);
  return (hi + 0.05) / (lo + 0.05);
}

function assertContrast(fg, bg, label) {
  const ratio = contrast(fg, bg);
  assert.ok(ratio >= 4.5, label + ': ' + fg + ' on ' + bg + ' = ' + ratio.toFixed(2) + ':1（4.5:1 未満）');
}

const appCss = readApp('app.css');
const memorizeHtml = readApp('memorize.html');
const memorizeJs = readApp('memorize.js');
const popTheme = read('site/themes/pop.css');
const forestTheme = read('site/themes/forest.css');
const popTokens = read('site/tokens/pop.css');
const forestTokens = read('site/tokens/forest.css');
const indexHtml = readApp('index.html');

test('[wiring] index.html から暗記シートへリンクし、memorize.html は同じhead構成を継承する', () => {
  assert.match(indexHtml, /<a class="oc-header__link" href="\.\/memorize\.html">暗記シート<\/a>/);
  assert.ok(memorizeHtml.includes('<body class="oc-app">'));
  for (const ref of ['../themes/theme.js', '../themes/pop.css', '../themes/forest.css', './app.css']) {
    assert.ok(memorizeHtml.includes(ref), 'head の読み込みがない: ' + ref);
  }
  assert.match(memorizeHtml, /<script src="\.\/data\.js"><\/script>[\s\S]*<script src="\.\/draw\.js"><\/script>[\s\S]*<script src="\.\/chain-descriptor\.js"><\/script>[\s\S]*<script src="\.\/catalog\.js"><\/script>[\s\S]*<script src="\.\/memorize\.js"><\/script>/);
  assert.ok(memorizeHtml.includes('href="./index.html"'));
  assert.ok(memorizeHtml.includes('href="./ledger.html"'));
  assert.ok(memorizeHtml.includes('id="fig-dialog"'), '拡大モーダルを用意する');
  // 絞り込みは通常フローの独立ボックス、スティッキーは暗記トグルのみ
  assert.ok(memorizeHtml.includes('class="mem-filter-bar"'), '絞り込みバーは独立ボックス');
  assert.equal(memorizeHtml.indexOf('class="mem-filter-bar"') < memorizeHtml.indexOf('class="mem-bar"'), true, '絞り込みが上');
  assert.ok(memorizeHtml.includes('class="mem-bar"'));
  for (const mode of ['structure', 'name', 'detail']) {
    assert.match(memorizeHtml, new RegExp('data-mem-toggle="' + mode + '" aria-pressed="false"'));
  }
  assert.ok(memorizeHtml.includes('id="mem-reset"'));
  assert.ok(memorizeHtml.includes('id="mem-category"'));
  assert.match(memorizeHtml, /data-mem-scope="required" aria-pressed="true"/);
  assert.match(memorizeHtml, /data-mem-scope="all" aria-pressed="false"/);
  assert.ok(memorizeHtml.includes('id="mem-shuffle"'));
  assert.ok(memorizeHtml.includes('id="mem-search"'));
  assert.ok(memorizeHtml.includes('id="mem-count"'));
  // 既定は最初の分野（alkane）
  assert.ok(memorizeJs.includes("category: 'alkane'"));
});

test('[data] 標準294件・全427件と19分野＋すべての件数', () => {
  assert.equal(M.requiredIds().length, 294, '標準の必須カリキュラムは294件');
  assert.equal(M.allIds().length, 427, '全件は427件');
  assert.ok(M.requiredIds().every((id) => M.allIds().includes(id)), '標準は全件の部分集合');

  const options = M.categoryOptions('required');
  assert.equal(options.length, 20, 'すべて＋19分野');
  assert.equal(options[0].id, 'all');
  assert.equal(options[0].count, 294);
  assert.equal(options.filter((o) => o.id !== 'all').length, D.CATEGORIES.length);
  const alkaneRequired = M.filterIds({ category: 'alkane', scope: 'required' });
  assert.ok(alkaneRequired.length > 0 && alkaneRequired.length < 294, '既定分野は標準の一部');
  assert.equal(options.find((o) => o.id === 'alkane').count, alkaneRequired.length);
  assert.equal(M.categoryOptions('all')[0].count, 427);
});

test('[data] 分野・収録範囲・検索の組み合わせで絞り込む', () => {
  const alkaneAll = M.filterIds({ category: 'alkane', scope: 'all' });
  assert.ok(alkaneAll.length >= 13);
  assert.ok(M.filterIds({ scope: 'all' }).length > M.filterIds({ scope: 'required' }).length);

  // 物質名・分子式・別名のいずれでも一致する
  assert.ok(M.searchMatches('glucose', 'グルコース'));
  assert.ok(M.searchMatches('glucose', 'C6H12O6'));
  const alias = D.aliasesFor('glucose')[0];
  assert.ok(alias, 'glucose に別名がある');
  assert.ok(M.searchMatches('glucose', alias));
  assert.equal(M.searchMatches('glucose', '該当しない語'), false);

  const searched = M.filterIds({ scope: 'all', query: 'グルコース' });
  assert.ok(searched.includes('glucose'));
  assert.ok(searched.length < M.filterIds({ scope: 'all' }).length);
});

test('[data] シャッフルは登録順とランダム順を切り替えられる', () => {
  const ids = ['a', 'b', 'c', 'd', 'e', 'f', 'g', 'h'];
  assert.deepEqual(M.orderIds(ids, false), ids, 'OFFは登録順');
  const shuffled = M.orderIds(ids, true, () => 0);
  assert.equal(shuffled.length, ids.length);
  assert.deepEqual(shuffled.slice().sort(), ids.slice().sort(), '要素を落とさない');
  assert.notDeepEqual(shuffled, ids, '乱数で順番が変わる');
});

test('[state] 構造式・名称・詳細は独立して隠れ、個別トグルとリセットが効く', () => {
  const modes = { structure: true, name: true, detail: true };
  const store = M.createRevealStore();
  const nameKey = M.targetKey('glucose', 'name');
  const structureKey = M.targetKey('glucose', 'structure');
  const detailKey = M.targetKey('glucose', 'detail', 0);

  assert.equal(M.isMasked(modes, store, nameKey, 'name'), true);
  assert.equal(M.isMasked(modes, store, structureKey, 'structure'), true);
  assert.equal(M.isMasked(modes, store, detailKey, 'detail'), true);

  // 名称だけをめくっても構造式・詳細は隠れたまま
  M.toggleRevealed(store, nameKey);
  assert.equal(M.isMasked(modes, store, nameKey, 'name'), false);
  assert.equal(M.isMasked(modes, store, structureKey, 'structure'), true);
  assert.equal(M.isMasked(modes, store, detailKey, 'detail'), true);

  // もう一度タップすると再び隠れる
  M.toggleRevealed(store, nameKey);
  assert.equal(M.isMasked(modes, store, nameKey, 'name'), true);

  // 詳細は項目ごとに独立（同じカードの別項目には影響しない）
  M.setRevealed(store, detailKey, true);
  assert.equal(M.isRevealed(store, M.targetKey('glucose', 'detail', 1)), false);

  // モードOFFなら個別状態にかかわらず表示扱い
  M.setRevealed(store, nameKey, true);
  assert.equal(M.isMasked({ structure: true, name: false, detail: true }, store, nameKey, 'name'), false);

  // リセットで全てのめくり状態を解除
  M.setRevealed(store, structureKey, true);
  M.resetReveals(store);
  assert.equal(M.isRevealed(store, nameKey), false);
  assert.equal(M.isRevealed(store, structureKey), false);
  assert.equal(M.isRevealed(store, detailKey), false);
});

test('[spoiler] 名称を隠すとキャプションとSVG内の名称テキストを伏せる', () => {
  // キャプション（glucose / fructose）はCSSで連動して隠す
  assert.match(appCss, /body\.mem-hide-name \.oc-mem-card:not\(\.is-name-revealed\) \.oc-fig__caption\s*\{\s*visibility:\s*hidden/);
  assert.match(appCss, /body\.mem-hide-name \.oc-mem-card:not\(\.is-name-revealed\) \.oc-mem-svg-spoiler\s*\{\s*visibility:\s*hidden/);
  const glucose = M.cardHtml('glucose');
  assert.ok(glucose.includes('oc-fig__caption'), '構造式のキャプションがある');
  assert.ok(/グルコース/.test(glucose.replace(/<[^>]*>/g, '')), 'キャプションに物質名が含まれる（名称隠しで伏せる対象）');
  assert.ok(/フルクトース/.test(M.cardHtml('fructose').replace(/<[^>]*>/g, '')));

  // schematic の SVG text に化合物名が入る28件をマスクする
  const expected = ['insulin', 'hemoglobin', 'cellulose-acetate', 'lactose'];
  let count = 0;
  for (const id of Object.keys(D.COMPOUNDS)) {
    const c = D.COMPOUNDS[id];
    const svg = R.renderCompound(c);
    const hits = M.spoilerSvgTexts(svg, c.name);
    if (!hits.length) continue;
    count++;
    const marked = M.markSvgSpoilers(svg, c.name);
    const targets = marked.match(/class="[^"]*oc-mem-svg-spoiler[^"]*"/g) || [];
    assert.ok(targets.length >= hits.length, id + ' のSVG textをマスクする');
    if (expected.includes(id)) {
      assert.ok(targets.length > 0, id + ' の名称textをマスクする');
    }
  }
  assert.equal(count, 28, '名称を含むschematic SVG textは28件');
  assert.equal(M.spoilerSvgTexts('<svg><text>名称なし</text></svg>', 'グルコース').length, 0);
  assert.equal(M.baseNameOf('グルコース（ブドウ糖）'), 'グルコース');
});

test('[card] カードは既存クラスを土台に名称・構造式・詳細のターゲットを持つ', () => {
  const html = M.cardHtml('glucose');
  assert.match(html, /class="oc-card oc-mem-card"[^>]*data-mem-id="glucose"/);
  assert.match(html, /class="mem-target mem-target--name"[^>]*data-mem-target="name"/);
  assert.match(html, /class="mem-target mem-target--structure"[^>]*data-mem-target="structure"/);
  assert.match(html, /class="mem-target mem-target--detail"[^>]*data-mem-target="detail"/);
  assert.ok(html.includes('名称を表示') && html.includes('構造式を表示'), 'マスクのラベル');
  assert.ok(html.includes('oc-card__figs'), '既存の図エリアを使う');
  // フッターはビルダー本体の該当化合物と台帳へ
  assert.match(html, /href="\.\/index\.html\?mode=/);
  assert.match(html, /focus=glucose/);
  assert.match(html, /href="\.\/ledger\.html#c-glucose"/);
  // 詳細の見出しは常時表示のstrong、値だけがターゲット
  assert.match(html, /<strong>性質<\/strong><span class="mem-target mem-target--detail"/);
  const rows = M.detailRows(D.COMPOUNDS.glucose).map((r) => r.label);
  assert.deepEqual(rows.slice(0, 3), ['性質', '主な用途', '自然界・由来']);
  assert.ok(rows.includes('補足メモ'));
});

test('[static] スティッキーは暗記トグルのみ・図の高さとマスク余白を抑える', () => {
  const bar = /\.mem-bar\s*\{([^}]*)\}/.exec(appCss)[1];
  assert.match(bar, /position:\s*sticky/);
  assert.match(bar, /top:\s*0/);
  const filters = /\.mem-filter-bar\s*\{([^}]*)\}/.exec(appCss)[1];
  assert.doesNotMatch(filters, /position:\s*sticky/, '絞り込みは通常フロー');
  assert.equal(memorizeHtml.includes('化合物をめくる'), false, '不要な見出しを残さない');
  assert.ok(memorizeHtml.indexOf('id="mem-cards"') > memorizeHtml.indexOf('class="mem-bar"'), '操作バーの直後に一覧');
  assert.match(appCss, /\.oc-mem-card \.oc-fig \.oc-svg\s*\{\s*max-height:\s*165px/);
  assert.match(appCss, /@media \(max-width: 760px\)[\s\S]*?\.oc-mem-card \.oc-fig \.oc-svg\s*\{\s*max-height:\s*145px/);
  assert.match(appCss, /body\.mem-hide-structure \.mem-target--structure > \.mem-mask\s*\{\s*inset:\s*0 13px/);
});

test('[static] 3テーマのトグル・マスク・文字が4.5:1以上', () => {
  const std = {
    panel: hexOf(appCss, 'oc-panel'),
    ink: hexOf(appCss, 'oc-ink'),
    accentBg: hexOf(appCss, 'oc-accent-bg'),
    accentInk: hexOf(appCss, 'oc-accent-ink')
  };
  assertContrast(std.ink, std.panel, '標準: トグル通常');
  assertContrast(std.accentInk, std.accentBg, '標準: トグルON');
  // マスクは暗記辞典にならった落ち着いたトーン（トグルONとは別色）
  assertContrast('#103c3a', '#e4eceb', '標準: マスク');
  assert.match(appCss, /\.mem-mask\s*\{[\s\S]{0,220}color:\s*#103c3a[\s\S]{0,80}background:\s*#e4eceb[\s\S]{0,80}border:\s*1px dashed #6a8f8c/);

  const pop = {
    white: hexOf(popTokens, 'color-frost-white'),
    ink: hexOf(popTokens, 'color-charcoal-ink'),
    sky: hexOf(popTokens, 'color-sky-crayon')
  };
  assertContrast(pop.ink, pop.white, 'ポップ: トグル通常');
  assertContrast(pop.ink, pop.sky, 'ポップ: トグルON');
  assertContrast(pop.ink, '#e8e4da', 'ポップ: マスク');
  assert.match(popTheme, /html\[data-theme="pop"\] \.mem-toggle\[aria-pressed="true"\][\s\S]{0,200}background:\s*var\(--color-sky-crayon\)/);
  assert.match(popTheme, /html\[data-theme="pop"\] \.mem-mask\s*\{[\s\S]{0,180}background:\s*#e8e4da[\s\S]{0,120}color:\s*var\(--color-charcoal-ink\)/);

  const forest = {
    cream: hexOf(forestTokens, 'color-cream-paper'),
    ink: hexOf(forestTokens, 'color-forest-ink'),
    mint: hexOf(forestTokens, 'color-mint-veil')
  };
  assertContrast(forest.ink, forest.cream, 'フォレスト: トグル通常');
  assertContrast(forest.ink, forest.mint, 'フォレスト: トグルON');
  assertContrast(forest.ink, '#dfeae2', 'フォレスト: マスク');
  assert.match(forestTheme, /html\[data-theme="forest"\] \.mem-toggle\[aria-pressed="true"\][\s\S]{0,200}background:\s*var\(--color-mint-veil\)/);
  assert.match(forestTheme, /html\[data-theme="forest"\] \.mem-mask\s*\{[\s\S]{0,220}background:\s*#dfeae2[\s\S]{0,120}color:\s*var\(--color-forest-ink\)/);
});

test('[static] スキャンワイプ: --mem-dur・斜め clip-path・発光スキャンライン・詳細帯', () => {
  const dur = /--mem-dur:\s*([0-9.]+)s/.exec(appCss);
  assert.ok(dur, '--mem-dur を定義する');
  const sec = parseFloat(dur[1]);
  assert.ok(sec >= 0.28 && sec <= 0.32, '再生時間は 0.28〜0.32s: ' + sec);
  assert.match(appCss, /--mem-ease:\s*cubic-bezier/);

  // 名称・構造式は常時マスクを配置し、clip-path の対角ワイプで開閉する
  assert.match(appCss, /\.mem-mask\s*\{[\s\S]{0,500}clip-path:\s*polygon\(0 0, 100% 0, 100% 100%, 0 100%\)/);
  assert.match(appCss, /\.mem-target--name\.is-revealed > \.mem-mask,[\s\S]{0,200}clip-path:\s*polygon\(100% 0, 100% 0, 109% 100%, 109% 100%\)/);
  // 隠すモードOFFではマスクを出さない
  assert.match(appCss, /\.mem-mask\s*\{\s*display:\s*none/);
  // 本文は高さを保ち、未表示は opacity 0 + scale、表示で戻す
  assert.match(appCss, /\.mem-target--name:not\(\.is-revealed\) > \.mem-target__body[\s\S]{0,120}opacity:\s*0[\s\S]{0,80}transform:\s*scale\(\.985\)/);
  assert.match(appCss, /\.mem-target--name\.is-revealed > \.mem-target__body[\s\S]{0,200}opacity:\s*1/);

  // 境界追従の発光スキャンライン
  assert.match(appCss, /body\.mem-hide-name \.mem-target--name::after,[\s\S]{0,140}body\.mem-hide-structure \.mem-target--structure::after\s*\{/);
  assert.match(appCss, /--mem-scan-edge/);
  // 非表示モードの opacity:0（詳細度 0,2,2）に負けないよう、body.mem-hide-* を前置した
  // 詳細度 0,3,2 のセレクタで発光ラインを出す（低詳細度の単独ルールが残っていないことも確認）
  assert.match(appCss, /body\.mem-hide-name \.mem-target--name\.is-animating::after,[\s\S]{0,160}body\.mem-hide-structure \.mem-target--structure\.is-animating::after\s*\{\s*opacity:\s*1/);
  assert.doesNotMatch(appCss, /(^|\n)\.mem-target\.is-animating::after\s*\{\s*opacity:\s*1/);
  assert.match(appCss, /\.mem-target--name\.is-revealed::after\s*\{\s*left:\s*100%/);

  // 詳細: 赤シート帯が右端支点で縮み、文字が左→右へ現れる
  assert.match(appCss, /body\.mem-hide-detail \.mem-target--detail::before[\s\S]{0,220}transform-origin:\s*right center[\s\S]{0,80}transform:\s*scaleX\(1\)/);
  assert.match(appCss, /body\.mem-hide-detail \.mem-target--detail\.is-revealed::before\s*\{\s*transform:\s*scaleX\(0\)/);
});

test('[static] is-animating はタップ時のみ付与し、初期描画・絞り込みでは走らせない', () => {
  assert.match(memorizeJs, /function pulse\(target\)/);
  assert.match(memorizeJs, /function activateTarget\(card, target\)[\s\S]{0,500}pulse\(target\)/);
  // render() 内では is-animating を付けない（一斉発光を防ぐ）
  const render = /function render\(\)[\s\S]*?\n    \}/.exec(memorizeJs);
  assert.ok(render, 'render() を検出できる');
  assert.doesNotMatch(render[0], /is-animating/);
  // 一括リセット・モードOFFでは発光ラインを消す
  assert.match(memorizeJs, /function clearModeReveals[\s\S]{0,700}classList\.remove\('is-animating'\)/);
  assert.match(memorizeJs, /function resetAll[\s\S]{0,600}classList\.remove\('is-animating'\)/);
});

test('[static] reduced-motion ではスキャンワイプを即時化し、発光ラインを抑止する', () => {
  const marker = '/* モーション控えめ設定: スキャンワイプを即時切替にし、発光ラインは出さない */';
  const idx = appCss.indexOf(marker);
  assert.ok(idx >= 0, '暗記シート用の reduced-motion ブロックがある');
  const block = appCss.slice(idx, idx + 800);
  assert.match(block, /\.mem-mask[\s\S]{0,300}transition:\s*none !important/);
  assert.match(block, /\.mem-target::after\s*\{\s*display:\s*none !important/);
  assert.match(block, /\.mem-target\.is-animating::after\s*\{\s*opacity:\s*0 !important/);
});

test('[card] 詳細の値は mem-target__body で包み、見出しラベルは常時表示', () => {
  const html = M.cardHtml('glucose');
  assert.match(html, /<strong>性質<\/strong><span class="mem-target mem-target--detail"[^>]*><span class="mem-target__body">/);
});

test('[static] 3テーマのシート帯とスキャンライン色がマスク色と整合する', () => {
  assert.match(appCss, /--mem-sheet:\s*#e4eceb/);
  assert.match(popTheme, /html\[data-theme="pop"\]\s*\{[\s\S]{0,200}--mem-sheet:\s*#e8e4da/);
  assert.match(popTheme, /--mem-scan-edge:\s*#6fc2ff/);
  assert.match(forestTheme, /html\[data-theme="forest"\]\s*\{[\s\S]{0,200}--mem-sheet:\s*#dfeae2/);
  assert.match(forestTheme, /--mem-scan-edge:\s*#b1dbb8/);
  // 詳細シートはマスクと同色のため、文字コントラストは既存の4.5:1担保と同一
  assertContrast('#103c3a', '#e4eceb', '標準: 詳細シート');
  assertContrast(hexOf(popTokens, 'color-charcoal-ink'), '#e8e4da', 'ポップ: 詳細シート');
  assertContrast(hexOf(forestTokens, 'color-forest-ink'), '#dfeae2', 'フォレスト: 詳細シート');
});

test('[lab] スキャンワイプの試作ページは記録として残す', () => {
  const lab = read('design-lab/app10-memorize-motion-lab.html');
  assert.ok(lab.includes('anim-scan'));
  assert.ok(lab.includes('案1'));
});

test('[static] design-lab と本番の暗記シート資産が一致する', () => {
  assert.ok(fs.readFileSync(path.join(APP, 'memorize.js')).equals(fs.readFileSync(path.join(NEXT, 'memorize.js'))));
  const normalize = (html) => html
    .split('../../site/themes/').join('../themes/')
    .split('../../site/shared/').join('../shared/')
    .split('../../site/credits.html').join('../credits.html');
  assert.equal(memorizeHtml, normalize(fs.readFileSync(path.join(NEXT, 'memorize.html'), 'utf8')));
});
