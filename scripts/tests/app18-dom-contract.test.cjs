'use strict';

// app18（機械仕掛けの九九計算）Tier 1.5：DOM / CSS / JS ホスト契約のオフライン検証。
// サイトテンプレート（site-src/app18/web/template.html）とビルド成果物（site/app18/index.html）の
// 双方を検査し、重要契約がビルド後も同期していることを確認する。

const test = require('node:test');
const assert = require('node:assert');
const fs = require('node:fs');
const path = require('node:path');

const ROOT = path.resolve(__dirname, '..', '..');
const TEMPLATE_PATH = path.join(ROOT, 'site-src', 'app18', 'web', 'template.html');
const BUILT_PATH = path.join(ROOT, 'site', 'app18', 'index.html');
const TEMPLATE = fs.readFileSync(TEMPLATE_PATH, 'utf8');
const BUILT = fs.readFileSync(BUILT_PATH, 'utf8');
const DOCS = [
  { label: 'template.html', html: TEMPLATE },
  { label: 'site/app18/index.html', html: BUILT },
];

function extractStyle(html) {
  const m = /<style>([\s\S]*?)<\/style>/.exec(html);
  assert.ok(m, '<style> block exists');
  return m[1];
}

function parseCssRules(css) {
  const out = [];
  // CSS コメントを除去してからルールを素朴に抽出する
  const clean = css.replace(/\/\*[\s\S]*?\*\//g, '');
  const re = /([^{}]+)\{([^{}]*)\}/g;
  let m;
  while ((m = re.exec(clean))) {
    out.push({ selectors: m[1].split(',').map((s) => s.trim()).filter(Boolean), body: m[2] });
  }
  return out;
}

function extractFunction(html, signature) {
  const idx = html.indexOf(signature);
  assert.ok(idx >= 0, '関数が見つかる: ' + signature);
  const endMarker = '\n  }';
  const end = html.indexOf(endMarker, idx);
  assert.ok(end > idx, '関数終端が見つかる: ' + signature);
  return html.slice(idx, end + endMarker.length);
}

function extractAppTestBlock(html) {
  const startMark = 'window.__appTest = {';
  const i = html.indexOf(startMark);
  assert.ok(i >= 0, '__appTest block exists');
  const endMark = '\n      };';
  const j = html.indexOf(endMark, i);
  assert.ok(j > i, '__appTest block end exists');
  return html.slice(i, j + endMark.length);
}

test('html.is-mobile の付与と backdrop-filter 対象セレクタの全無効化ルールが存在する', () => {
  for (const { label, html } of DOCS) {
    assert.ok(html.includes("document.documentElement.classList.toggle('is-mobile', isMobile)"), label + ': html.is-mobile toggle');
    const rules = parseCssRules(extractStyle(html));
    // backdrop-filter を non-none で宣言しているセレクタのトークンを収集
    const backdropTokens = new Set();
    for (const r of rules) {
      if (/backdrop-filter\s*:\s*(?!none\b)[a-z-]+/i.test(r.body)) {
        for (const sel of r.selectors) {
          if (/\bhtml\.is-mobile\b/.test(sel)) continue;
          const tokens = sel.match(/[.#][A-Za-z0-9_-]+/g) || [];
          for (const t of tokens) backdropTokens.add(t);
        }
      }
    }
    assert.ok(backdropTokens.size >= 4, label + ': backdrop-filter targets detected (' + [...backdropTokens].join(', ') + ')');
    // 主要対象（#gl-notice / #fs-notice のように同一ルールでも個別に検証）
    const mobileNoneSelectors = new Set();
    for (const r of rules) {
      if (/(?:^|;)\s*(?:-webkit-)?backdrop-filter\s*:\s*none\b/i.test(r.body)) {
        for (const sel of r.selectors) mobileNoneSelectors.add(sel.replace(/\s+/g, ' '));
      }
    }
    for (const tok of backdropTokens) {
      const expectedSel = ('html.is-mobile ' + tok).replace(/\s+/g, ' ');
      assert.ok(mobileNoneSelectors.has(expectedSel), label + ': missing "html.is-mobile ' + tok + ' { backdrop-filter: none }"');
    }
    // @media (pointer: coarse) 側の既存無効化も維持されていること
    assert.ok(/@media\s*\(pointer:\s*coarse\)/.test(extractStyle(html)), label + ': coarse pointer media query kept');
  }
});

test('PWA standalone 時は全画面ボタンを hidden にし #btn-fs[hidden] CSS で非表示にする', () => {
  for (const { label, html } of DOCS) {
    assert.ok(html.includes('function isStandaloneMode() {'), label + ': isStandaloneMode()');
    assert.ok(html.includes('btnFs.hidden = isStandaloneMode();'), label + ': btnFs.hidden control');
    const rules = parseCssRules(extractStyle(html));
    const rule = rules.find((r) => r.selectors.includes('#btn-fs[hidden]'));
    assert.ok(rule, label + ': #btn-fs[hidden] rule exists');
    assert.match(rule.body, /display\s*:\s*none/, label + ': #btn-fs[hidden] display:none');
  }
});

test('keydown ハンドラ先頭に e.isComposing ガードが存在する', () => {
  const re = /window\.addEventListener\('keydown',\s*\(e\)\s*=>\s*\{\s*if\s*\(e\.isComposing\)\s*return;/;
  for (const { label, html } of DOCS) {
    assert.match(html, re, label + ': keydown starts with e.isComposing guard');
  }
});

test('window.__appTest の必須プロパティと ?autotest=bench フックが存在する', () => {
  const requiredProps = [
    'errors', 'status', 'activeScreen', 'game', 'audio', 'exports', 'handle',
    'tick', 'key', 'pointer', 'openMode', 'closeMode', 'openCalc', 'setAnswerMode', 'setRangeMode',
    'openRanking', 'closeRanking', 'reprintRanking', 'addRanking', 'getRanking', 'nowJstParts',
    'setView', 'setViewNow', 'setScale', 'setQuality', 'resetPerfProfile', 'simulateContextLoss',
    'benchResult', 'runBench',
  ];
  const stageNames = ['baseline', 'no_shadow', 'no_post', 'no_msaa', 'no_desk', 'no_calc', 'no_glass_nixie', 'no_subzones'];
  const benchKeys = ['avgFrameMs', 'medianFrameMs', 'p95FrameMs', 'avgCpuMs', 'drawCalls', 'renW', 'renH', 'qualityTier'];
  for (const { label, html } of DOCS) {
    const block = extractAppTestBlock(html);
    for (const prop of requiredProps) {
      const re = new RegExp('(?:^|[^A-Za-z0-9_])' + prop + '(?![A-Za-z0-9_])');
      assert.ok(re.test(block), label + ': __appTest.' + prop + ' missing');
    }
    assert.ok(/get\s+benchResult\s*\(\)/.test(block), label + ': benchResult getter');
    assert.ok(/runBench\s*\(\s*opts\s*\)/.test(block), label + ': runBench(opts)');

    // ?autotest=bench フック
    assert.ok(html.includes("urlParams.get('autotest')"), label + ': autotest param read');
    assert.ok(html.includes("=== 'bench'"), label + ': autotest=bench gate');
    assert.ok(html.includes("urlParams.get('bench_frames')"), label + ': bench_frames option');
    assert.ok(html.includes("urlParams.get('bench_post')"), label + ': bench_post option');
    assert.ok(html.includes('app_set_bench_mask'), label + ': app_set_bench_mask hook');
    assert.ok(html.includes('app_set_bench_msaa'), label + ': app_set_bench_msaa hook');
    // 8 ステージがこの順で定義されていること
    let prev = -1;
    for (const name of stageNames) {
      const idx = html.indexOf("name: '" + name + "'");
      assert.ok(idx > prev, label + ': stage ' + name + ' defined in order');
      prev = idx;
    }
    for (const key of benchKeys) {
      assert.ok(html.includes(key), label + ': bench metric ' + key);
    }
    // 完了後に基準設定へ自動復元する
    assert.ok(html.includes('benchSetParams(0, -1)'), label + ': restores mask=0 / msaa=-1');
    // DRS 降格・静止スリープ抑止
    assert.ok(html.includes('benchActive'), label + ': benchActive suppression flag');
  }
});

test('サイトテンプレートの主要変更がビルド済み site/app18/index.html へ反映されている', () => {
  // 未置換プレースホルダが残っていないこと
  assert.ok(!BUILT.includes('__WASM_BASE64__'), 'built file has no __WASM_BASE64__ placeholder');
  assert.ok(BUILT.length > TEMPLATE.length + 100000, 'built file embeds wasm base64');

  // テンプレートの主要スニペットがビルドにも存在する
  const snippets = [
    "document.documentElement.classList.toggle('is-mobile', isMobile)",
    'html.is-mobile .pill',
    'backdrop-filter: none;',
    '-webkit-backdrop-filter: none;',
    '#btn-fs[hidden]',
    'btnFs.hidden = isStandaloneMode();',
    'if (e.isComposing) return;',
    'window.__appTest = {',
    'get benchResult()',
    'runBench(opts)',
    'AUTOTEST_BENCH_STAGES',
    "urlParams.get('autotest')",
    "urlParams.get('bench_frames')",
    "urlParams.get('bench_post')",
    'app_set_bench_mask',
    'app_set_bench_msaa',
    'gl_target(w, h, kind, samples)',
    'gl_draw_range(meshId, first, count)',
    'gl_bake_mips(targetId)',
    'const colorOnly = ((flags >>> 0) & 1) !== 0;',
    'k === 4 || k === 5',
    'gakusyu-app18-perf-v2',
    'updateDisplayInterval(rawRafMs)',
    'updateAdaptiveScale(ms)',
  ];
  for (const s of snippets) {
    assert.ok(TEMPLATE.includes(s), 'template lacks snippet: ' + s);
    assert.ok(BUILT.includes(s), 'built index.html lacks snippet: ' + s);
  }

  // 抽出した実関数がテンプレートとビルドで完全一致（再生成の同期確認）
  const fns = [
    'function updateDisplayInterval(rawRafMs) {',
    'function updateAdaptiveScale(ms) {',
    'function loadPerfProfile() {',
    'async function runBench(opts) {',
    'function isStandaloneMode() {',
  ];
  for (const sig of fns) {
    assert.strictEqual(extractFunction(BUILT, sig), extractFunction(TEMPLATE, sig), 'built function out of sync: ' + sig);
  }
  assert.strictEqual(extractAppTestBlock(BUILT), extractAppTestBlock(TEMPLATE), '__appTest block out of sync');
});
