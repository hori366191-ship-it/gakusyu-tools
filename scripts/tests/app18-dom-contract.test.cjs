'use strict';

// app18（機械仕掛けの九九計算）Tier 1.5：DOM / CSS / JS ホスト契約のオフライン検証。
// テンプレート（site-src/app18/web/template.html）とビルド成果物（site/app18/index.html）の
// 双方を検査し、CSS/DOM 契約・window.__appTest・共通ホスト JS のインライン展開と同期を確認する。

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
    const mobileNoneSelectors = new Set();
    for (const r of rules) {
      if (/(?:^|;)\s*(?:-webkit-)?backdrop-filter\s*:\s*none\b/i.test(r.body)) {
        for (const sel of r.selectors) mobileNoneSelectors.add(sel.replace(/\s+/g, ' '));
      }
    }
    for (const tok of backdropTokens) {
      const expectedSel = ('html.is-mobile ' + tok).replace(/\s+/g, ' ');
      assert.ok(mobileNoneSelectors.has(expectedSel), label + ': missing "html.is-mobile ' + tok + ' { backdrop-filter: none }"');
      const expectedLowSel = ('html.is-low-tier ' + tok).replace(/\s+/g, ' ');
      assert.ok(mobileNoneSelectors.has(expectedLowSel), label + ': missing "html.is-low-tier ' + tok + ' { backdrop-filter: none }"');
    }
    assert.ok(html.includes("document.documentElement.classList.toggle('is-low-tier', isLow)"), label + ': html.is-low-tier toggle');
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

test('window.__appTest の 29 プロパティと ?autotest=bench 8 ステージ契約がビルド済み HTML で成立する', () => {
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
    assert.ok(html.includes("urlParams.get('autotest')"), label + ': autotest param read');
    assert.ok(html.includes("=== 'bench'"), label + ': autotest=bench gate');
    assert.ok(html.includes("urlParams.get('bench_frames')"), label + ': bench_frames option');
    assert.ok(html.includes("urlParams.get('bench_post')"), label + ': bench_post option');
    assert.ok(html.includes('app_set_bench_mask'), label + ': app_set_bench_mask hook');
    assert.ok(html.includes('app_set_bench_msaa'), label + ': app_set_bench_msaa hook');
    let prev = -1;
    for (const name of stageNames) {
      const idx = html.indexOf("name: '" + name + "'");
      assert.ok(idx > prev, label + ': stage ' + name + ' defined in order');
      prev = idx;
    }
    assert.ok(html.includes('benchSetParams(0, -1)'), label + ': restores mask=0 / msaa=-1');
    assert.ok(html.includes('benchActive'), label + ': benchActive suppression flag');
  }

  // ビルド済み HTML は共通 diag-hud.js を含むためベンチ計測メトリクスキーをすべて備える
  for (const key of benchKeys) {
    assert.ok(BUILT.includes(key), 'site/app18/index.html: bench metric ' + key);
  }
});

test('共通ホスト基盤のインライン埋め込みとテンプレート⇔ビルド成果物の同期検証', () => {
  // テンプレート側にプレースホルダーが存在し、ビルド済みには未置換プレースホルダーが残っていないこと
  assert.ok(TEMPLATE.includes('/* __BLOOD3D_HOST_JS__ */'), 'template has host JS placeholder');
  assert.ok(TEMPLATE.includes('__WASM_BASE64__'), 'template has wasm placeholder');
  assert.ok(!BUILT.includes('__BLOOD3D_HOST_JS__'), 'built file has no __BLOOD3D_HOST_JS__ placeholder');
  assert.ok(!BUILT.includes('__WASM_BASE64__'), 'built file has no __WASM_BASE64__ placeholder');
  assert.ok(BUILT.length > TEMPLATE.length + 100000, 'built file embeds host JS + wasm base64');

  // 共通ホスト 4 モジュールがビルド済み HTML にインライン展開されていること
  const expectedModules = ['drs.js', 'webgl-bridge.js', 'audio-bridge.js', 'diag-hud.js'];
  for (const mod of expectedModules) {
    assert.ok(BUILT.includes(`/* --- blood3d-host: ${mod} --- */`), 'built embeds ' + mod);
  }

  // ビルド済み HTML に共通 WebGL2 / DRS / Audio / Diag の必須実装が展開されていること
  const builtHostSnippets = [
    'root.Blood3DHost.drs = api;',
    'root.Blood3DHost.webgl = api;',
    'root.Blood3DHost.audio = api;',
    'root.Blood3DHost.diag = api;',
    'gl_target: function (w, h, kind, samples)',
    'gl_draw_range: function (meshId, first, count)',
    'gl_bake_mips: function (targetId)',
    'parseGlResolveFlags',
    'legacyBakeTargetKinds && (k === 4 || k === 5)',
    'updateDisplayInterval',
    'computeFrameCapIntervalMs',
  ];
  for (const s of builtHostSnippets) {
    assert.ok(BUILT.includes(s), 'built index.html lacks shared host snippet: ' + s);
  }

  // app18 固有アダプタ設定がテンプレートとビルド双方に存在すること
  const sharedSnippets = [
    "document.documentElement.classList.toggle('is-mobile', isMobile)",
    'html.is-mobile .pill',
    'backdrop-filter: none;',
    '-webkit-backdrop-filter: none;',
    '#btn-fs[hidden]',
    'btnFs.hidden = isStandaloneMode();',
    'if (e.isComposing) return;',
    'invertResolveBit0: true',
    'legacyBakeTargetKinds: true',
    "gakusyu-app18-perf-v5",
    "gakusyu-app18-perf-v4",
    'desktopTierDemote: true',
    'reverbIrId: 11',
    'testToneSoundId: 8',
    'app_set_quality(appHandle, isMobile ? 1 : 0)',
    'app_set_quality_tier(appHandle,',
    'app_apply_view_config(appHandle, renW, renH, outW, outH, ds.tier)',
    '(!ds.tierLocked && ds.tier < 2)',
    'diagHud.setOpen(false)',
  ];
  for (const s of sharedSnippets) {
    assert.ok(TEMPLATE.includes(s), 'template lacks snippet: ' + s);
    assert.ok(BUILT.includes(s), 'built index.html lacks snippet: ' + s);
  }
  // HUD の旧ティア名変換（tierLabel: ... 'PC' ...）が残っていないこと
  assert.ok(!TEMPLATE.includes('tierLabel:'), 'template must not define legacy tierLabel');
  assert.ok(!BUILT.includes('tierLabel:'), 'built index.html must not define legacy tierLabel');

  // アプリ固有関数の TEMPLATE vs BUILT 完全一致（再生成の同期確認）
  const appFns = [
    'function isStandaloneMode() {',
    'function setCornerBarVisible(show) {',
    'function handleHostStatus(code, v0, v1, v2) {',
    'function syncLowTierClass() {',
    'function createAppDrs(profile) {',
    'function pushQualityToWasm() {',
    'function syncSize(force) {',
    'function getPerfInfo() {',
    'async function runBench(opts) {',
  ];
  for (const sig of appFns) {
    assert.strictEqual(extractFunction(BUILT, sig), extractFunction(TEMPLATE, sig), 'built function out of sync: ' + sig);
  }
  assert.strictEqual(extractAppTestBlock(BUILT), extractAppTestBlock(TEMPLATE), '__appTest block out of sync');
});

test('app18 多端末対応配線（detectDeviceProfile / maxDesktopOutPixels / TBDR 深度破棄 / DPR 監視 / URL クエリ / 診断 API / ゼロアロケーション転送）', () => {
  const requiredInBoth = [
    "urlParams.get('quality')",
    "urlParams.get('maxpx')",
    "urlParams.get('maxPx')",
    "urlParams.get('shared') === '1'",
    'const preProfile = hostWebgl.detectDeviceProfile(window, navigator, null, {',
    "const glPowerPref = (preProfile && preProfile.preferDefaultPower) ? 'default' : 'high-performance';",
    'acquireWebGL2WithRetry(canvas, { powerPreference: glPowerPref }, 4)',
    'deviceProfile = hostWebgl.detectDeviceProfile(window, navigator, ctx, {',
    'maxDesktopOutPixels',
    'mobileMinDpr: 0.75',
    'desktopMaxDpr: profMaxDpr',
    'allowCacheOnDesktop: true',
    'allowCap30OnDesktop: true',
    'storageEnabled: !isSharedDevice',
    'shouldInvalidateCompositeDepth: () => (drs.getState().tier <= 1 || isMobile)',
    'Math.abs(curDpr - lastSeenDpr) > 0.001',
    'scheduleResizeSync(false)',
    'drs.tryIdleStepUp(ts, { waitingMode: true',
    'window.__app18Perf = { getPerfInfo };',
    'getPerfInfo() { return getPerfInfo(); }',
    'maxTextureSize: getDeviceMaxTextureSize()',
    'isSoftwareRenderer: !!gpu.isSoftwareRenderer',
    'maxOutPixels: isMobile ? maxMobileOutPixels : maxDesktopOutPixels',
    "isLowTierClass: document.documentElement.classList.contains('is-low-tier')",
  ];
  for (const { label, html } of DOCS) {
    for (const snippet of requiredInBoth) {
      assert.ok(html.includes(snippet), label + ': missing multidevice snippet -> ' + snippet);
    }
  }

  // ビルド済み HTML には共通ホストの detectDeviceProfile・maxDesktopOutPixels・supportsUniformSrcOffset（ゼロアロケーション gl_floats）が同梱される
  for (const builtOnly of [
    'function detectDeviceProfile(',
    'maxDesktopOutPixels',
    'supportsUniformSrcOffset',
    'detectUniformSrcOffsetSupport',
    'allowCacheOnDesktop',
    'allowCap30OnDesktop',
  ]) {
    assert.ok(BUILT.includes(builtOnly), 'site/app18/index.html: missing bundled host feature -> ' + builtOnly);
  }
});
