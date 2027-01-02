'use strict';

// app20（3D 電気回路ラボ）Tier 1.5 オフライン契約テスト
// 共通ホスト統合・ビルドスクリプト・WASM FFI 契約・純粋パーサロジックの境界値を検証する

const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const vm = require('node:vm');

const REPO_ROOT = path.resolve(__dirname, '..', '..');
const TEMPLATE_PATH = path.join(REPO_ROOT, 'site-src', 'app20', 'web', 'template.html');
const BUILD_SCRIPT_PATH = path.join(REPO_ROOT, 'site-src', 'app20', 'tools', 'build_single.sh');

const templateHtml = fs.readFileSync(TEMPLATE_PATH, 'utf8');
const buildScript = fs.readFileSync(BUILD_SCRIPT_PATH, 'utf8');

// テンプレート内の純粋ロジック <script id="app20-pure-logic"> を抽出して VM 評価する
function loadPureLogicFromTemplate(html) {
  const m = /<script\s+id="app20-pure-logic">([\s\S]*?)<\/script>/i.exec(html);
  assert.ok(m, 'template.html に <script id="app20-pure-logic"> が存在すること');
  const sandbox = { globalThis: null, window: null };
  sandbox.globalThis = sandbox;
  sandbox.window = sandbox;
  vm.createContext(sandbox);
  vm.runInContext(m[1], sandbox, { filename: 'app20-pure-logic.js' });
  assert.ok(sandbox.__app20Pure, 'VM 評価後に __app20Pure が登録されること');
  return sandbox.__app20Pure;
}

const pure = loadPureLogicFromTemplate(templateHtml);

test('template.html に共通ホストマーカーと Blood3DHost 4 モジュール結線が含まれる', () => {
  assert.ok(templateHtml.includes('/* __BLOOD3D_HOST_JS__ */'), '/* __BLOOD3D_HOST_JS__ */ マーカー必須');
  assert.ok(templateHtml.includes('__WASM_BASE64__'), '__WASM_BASE64__ マーカー必須');
  assert.ok(templateHtml.includes('Blood3DHost.drs'), 'Blood3DHost.drs 参照必須');
  assert.ok(templateHtml.includes('Blood3DHost.webgl'), 'Blood3DHost.webgl 参照必須');
  assert.ok(templateHtml.includes('Blood3DHost.audio'), 'Blood3DHost.audio 参照必須');
  assert.ok(templateHtml.includes('Blood3DHost.diag'), 'Blood3DHost.diag 参照必須');

  assert.match(templateHtml, /createWebGLBridge\s*\([\s\S]*?invertResolveBit0:\s*false/);
  assert.ok(
    templateHtml.includes('attachCanvasInputGuard') || /guardInput:\s*(true|\{)/.test(templateHtml),
    'Canvas 入力ガード（attachCanvasInputGuard または guardInput）が有効であること'
  );
  assert.ok(templateHtml.includes('shouldIgnoreCanvasPointerDown'), 'shouldIgnoreCanvasPointerDown による非主ボタンガード必須');
  assert.match(templateHtml, /createAudioBridge\s*\([\s\S]*?sampleRate:\s*48000[\s\S]*?totalSounds:\s*9[\s\S]*?reverbIrId:\s*8/);
  assert.ok(templateHtml.includes('gakusyu-app20-perf-v1'), 'DRS 学習キャッシュキー gakusyu-app20-perf-v1 が設定されていること');
  assert.match(templateHtml, /storageEnabled:\s*!isSharedDevice/, '?shared=1 で storageEnabled: false になること');
  assert.ok(templateHtml.includes('createDiagHud'), '診断 HUD 生成呼び出し必須');
  assert.ok(templateHtml.includes('wrapAppTestMethods'), 'wrapAppTestMethods 連携必須');
  assert.ok(templateHtml.includes('window.__appTest'), 'window.__appTest 公開必須');
});

test('template.html の CSS で <canvas> 限定コールアウト抑止とモバイル backdrop-filter 無効化を守る', () => {
  const canvasRuleMatch = /canvas#gl\s*\{([^}]*)\}/.exec(templateHtml);
  assert.ok(canvasRuleMatch, 'canvas#gl のスタイル定義が存在すること');
  const canvasCss = canvasRuleMatch[1];
  assert.match(canvasCss, /touch-action:\s*none;/);
  assert.match(canvasCss, /user-select:\s*none;/);
  assert.match(canvasCss, /-webkit-user-select:\s*none;/);
  assert.match(canvasCss, /-webkit-touch-callout:\s*none;/);
  assert.match(canvasCss, /-webkit-tap-highlight-color:\s*transparent;/);

  // html, body 全体へ -webkit-touch-callout: none が漏れていないこと（フォーム要素保護）
  const bodyRuleMatch = /html,\s*body\s*\{([^}]*)\}/.exec(templateHtml);
  assert.ok(bodyRuleMatch, 'html, body のスタイル定義が存在すること');
  assert.ok(!/-webkit-touch-callout/.test(bodyRuleMatch[1]), '-webkit-touch-callout は canvas 限定であること');

  // html.is-mobile で backdrop-filter を無効化していること
  assert.match(templateHtml, /html\.is-mobile[\s\S]*?backdrop-filter:\s*none;/);
  assert.match(templateHtml, /html\.is-mobile[\s\S]*?-webkit-backdrop-filter:\s*none;/);
});

test('template.html の各 <script> ブロック内に </script 誤混入がなく JS 構文が妥当である', () => {
  const scriptRegex = /<script\b[^>]*>([\s\S]*?)<\/script>/gi;
  let match;
  let count = 0;
  while ((match = scriptRegex.exec(templateHtml)) !== null) {
    count++;
    const body = match[1];
    assert.equal(
      body.toLowerCase().includes('</script'),
      false,
      `script #${count} 内部に </script が混入していないこと`
    );
    assert.doesNotThrow(
      () => new vm.Script(body, { filename: `template-script-${count}.js` }),
      `script #${count} の JavaScript 構文エラーがないこと`
    );
  }
  assert.ok(count >= 3, '共通ホスト・純粋ロジック・ランタイムの 3 つ以上の script ブロックが存在すること');
});

test('template.html に M1/M2 共通 WASM FFI シンボルがすべて結線されている', () => {
  const requiredSymbols = [
    'app_state_size',
    'app_init',
    'app_set_quality',
    'app_set_quality_tier',
    'app_apply_view_config',
    'app_resize',
    'app_reset_render',
    'app_bake_count',
    'app_bake',
    'app_frame',
    'app_is_busy',
    'app_wake',
    'app_sound_count',
    'app_set_bench_mask',
    'app_set_bench_msaa',
    'app_load_preset',
    'app_set_branch',
    'app_set_branch_reversed',
    'app_set_ground_node',
    'app_set_probes',
    'app_set_view_flags',
    'app_pointer',
    'app_set_selected',
    'app_read_telemetry',
    'app_read_topology',
    'app_set_hover',
    'app_set_guide',
    'app_pick_at',
    'app_read_screen_anchors',
  ];
  for (const sym of requiredSymbols) {
    assert.ok(templateHtml.includes(sym), `WASM FFI シンボル ${sym} が template.html に存在すること`);
  }
});

test('全 10 プリセット定義（中学 5 種＋高校 5 種）の整合性', () => {
  assert.equal(pure.PRESET_CATALOG.length, 10, 'プリセットはちょうど 10 種であること');
  let middleCount = 0;
  let highCount = 0;
  for (let i = 0; i < pure.PRESET_CATALOG.length; i++) {
    const p = pure.PRESET_CATALOG[i];
    assert.equal(p.id, i, `プリセット ID が 0..9 の連番であること (idx=${i})`);
    assert.equal(typeof p.name, 'string');
    assert.ok(p.name.trim().length >= 3, `プリセット ${i} の名称が空でないこと`);
    if (p.group === 'middle') middleCount++;
    else if (p.group === 'high') highCount++;
    else assert.fail(`未知のプリセットグループ: ${p.group}`);
  }
  assert.equal(middleCount, 5, '中学プリセットが 5 種であること');
  assert.equal(highCount, 5, '高校プリセットが 5 種であること');
});

test('computeWasmAllocLayout が 16 バイトアラインで衝突しないスクラッチ領域を計算する', () => {
  const layout = pure.computeWasmAllocLayout(137, 1024);
  assert.equal(layout.alignedStateSize, 144);
  assert.equal(layout.alignedStateSize % 16, 0);
  assert.equal(layout.telemetryOffset % 16, 0);
  assert.equal(layout.topologyOffset % 16, 0);
  assert.ok(layout.telemetryOffset >= layout.stateSize, 'テレメトリ領域が stateSize と衝突しないこと');
  assert.ok(
    layout.topologyOffset >= layout.telemetryOffset + layout.telemetryMaxFloats * 4,
    'トポロジ領域がテレメトリ領域と重複しないこと'
  );
  assert.ok(layout.telemetryMaxFloats >= 8 + 16 * 3 + 24 * 3, 'テレメトリ最大長 128 floats を収容できること');
  assert.ok(layout.topologyMaxFloats >= 6 + 16 * 2 + 24 * 9, 'トポロジ最大長 254 floats を収容できること');
  assert.equal(layout.anchorOffset % 16, 0, '投影アンカー領域が 16B アラインであること');
  assert.equal(layout.anchorMaxFloats, 256, '投影アンカー最大長が 256 floats であること');
  assert.ok(
    layout.anchorOffset >= layout.topologyOffset + layout.topologyMaxFloats * 4,
    '投影アンカー領域がトポロジ領域と重複しないこと'
  );
  assert.ok(layout.totalBytes >= layout.anchorOffset + layout.anchorMaxFloats * 4);
});

test('parseTelemetryBuffer が正常値・境界値・途中打ち切り・NaN を安全に処理する', () => {
  // 正常ケース: 2 ノード・2 ブランチ
  const validBuf = new Float32Array([
    0, 2, 2, 2, 3.6, 3.6, 10.0, 6.0, // header [0..8)
    0.0, 0, 0,                        // node 0
    6.0, 1, 1,                        // node 1 (floating=true)
    -0.6, 6.0, 0.0,                   // branch 0
    0.6, 6.0, 3.6,                    // branch 1
  ]);
  const parsed = pure.parseTelemetryBuffer(validBuf, validBuf.length);
  assert.equal(parsed.valid, true);
  assert.equal(parsed.status, 0);
  assert.equal(parsed.nodeCount, 2);
  assert.equal(parsed.branchCount, 2);
  assert.equal(parsed.eqGroupCount, 2);
  assert.ok(Math.abs(parsed.totalSupplyW - 3.6) < 1e-5);
  assert.ok(Math.abs(parsed.eqResistanceOhm - 10.0) < 1e-5);
  assert.ok(Math.abs(parsed.probeDv - 6.0) < 1e-5);
  assert.equal(parsed.nodes[0].floating, false);
  assert.equal(parsed.nodes[1].floating, true);
  assert.equal(parsed.nodes[1].eqGroup, 1);
  assert.ok(Math.abs(parsed.branches[0].i - (-0.6)) < 1e-5);
  assert.ok(Math.abs(parsed.branches[1].p - 3.6) < 1e-5);
  // 末尾 4 floats 省略時の後方互換既定値
  assert.equal(parsed.errorKind, 0);
  assert.equal(parsed.errorPrimaryBranch, -1);
  assert.equal(parsed.errorSecondaryBranch, -1);
  assert.equal(parsed.errorBranchMask, 0);

  // 末尾 4 floats 付きエラー原因診断の読み出し
  const errBuf = new Float32Array([
    1, 2, 2, 1, 0, 0, -1, 0,
    0.0, 0, 0,
    0.0, 0, 0,
    0.0, 0.0, 0.0,
    0.0, 0.0, 0.0,
    2, 0, 1, 3,
  ]);
  const errParsed = pure.parseTelemetryBuffer(errBuf, errBuf.length);
  assert.equal(errParsed.valid, true);
  assert.equal(errParsed.status, 1);
  assert.equal(errParsed.errorKind, 2);
  assert.equal(errParsed.errorPrimaryBranch, 0);
  assert.equal(errParsed.errorSecondaryBranch, 1);
  assert.equal(errParsed.errorBranchMask, 3);

  // 境界: null / 空 / ヘッダ不足 (< 8)
  assert.equal(pure.parseTelemetryBuffer(null, 0).valid, false);
  assert.equal(pure.parseTelemetryBuffer(new Float32Array(7), 7).valid, false);
  assert.equal(pure.parseTelemetryBuffer(validBuf, 4).valid, false);

  // 境界: 途中打ち切り（ヘッダは 4 ノード宣言だが 1 ノード分 + 2 float しか書かれていない）
  const truncBuf = new Float32Array([
    1, 4, 3, 2, NaN, Infinity, -1, -Infinity,
    3.5, 1, 0,
    1.2, 0,
  ]);
  const trunc = pure.parseTelemetryBuffer(truncBuf, truncBuf.length);
  assert.equal(trunc.valid, true);
  assert.equal(trunc.status, 1, '短絡ステータスが維持されること');
  assert.equal(trunc.nodeCount, 1, '完全なノードレコードのみ読み出すこと');
  assert.equal(trunc.branchCount, 0, '未到達ブランチを読み出さないこと');
  assert.equal(trunc.totalSupplyW, 0, 'NaN が有限値へサニタイズされること');
  assert.equal(trunc.totalLoadW, 0, 'Infinity が有限値へサニタイズされること');
  assert.equal(trunc.probeDv, 0, '-Infinity が有限値へサニタイズされること');

  // 境界: 上限超過（MAX_NODES=16, MAX_BRANCHES=24 でクランプ）
  const huge = new Float32Array(8 + 20 * 3 + 30 * 3);
  huge[0] = 0;
  huge[1] = 99;
  huge[2] = 99;
  huge[3] = 99;
  const clamped = pure.parseTelemetryBuffer(huge, huge.length);
  assert.equal(clamped.nodeCount, 16);
  assert.equal(clamped.branchCount, 24);
  assert.equal(clamped.eqGroupCount, 16);
});

test('parseTopologyBuffer が正常値・境界値・途中打ち切り・範囲外インデックスを安全に処理する', () => {
  // 正常ケース: preset=5, 2 ノード, 1 ブランチ
  const buf = new Float32Array([
    5, 2, 1, 0, 1, 0,                        // header [0..6)
    -1.1, 0.6,                               // node 0
    1.1, -0.6,                               // node 1
    1, 0, 4, 6.0, 2.0, 1, 1, 1, 0,           // branch 0: VSOURCE 6V r=2Ω closed reversed editable !hasSwitch
  ]);
  const topo = pure.parseTopologyBuffer(buf, buf.length);
  assert.equal(topo.valid, true);
  assert.equal(topo.presetId, 5);
  assert.equal(topo.nodeCount, 2);
  assert.equal(topo.branchCount, 1);
  assert.equal(topo.groundNode, 0);
  assert.equal(topo.probePos, 1);
  assert.equal(topo.probeNeg, 0);
  assert.ok(Math.abs(topo.nodes[0].x - (-1.1)) < 1e-5);
  assert.equal(topo.branches[0].kind, 4);
  assert.equal(topo.branches[0].closed, true);
  assert.equal(topo.branches[0].reversed, true);
  assert.equal(topo.branches[0].editable, true);
  assert.equal(topo.branches[0].hasSwitch, false);

  // 境界: null / ヘッダ不足 (< 6)
  assert.equal(pure.parseTopologyBuffer(null, 0).valid, false);
  assert.equal(pure.parseTopologyBuffer(new Float32Array(5), 5).valid, false);

  // 境界: 範囲外インデックス・途中打ち切りブランチ・NaN
  const badBuf = new Float32Array([
    99, 2, 2, 99, -5, 10,
    NaN, Infinity,
    0.5, -0.5,
    99, -3, 99, NaN, Infinity, 0, 0, 1, 1,
    0, 1, 2, // 途中で切れた 2 本目のブランチ
  ]);
  const bad = pure.parseTopologyBuffer(badBuf, badBuf.length);
  assert.equal(bad.valid, true);
  assert.equal(bad.presetId, 9, 'presetId が 0..9 へクランプされること');
  assert.equal(bad.groundNode, 1, 'groundNode が有効ノード範囲へクランプされること');
  assert.equal(bad.probePos, 0, 'probePos の負値が 0 へクランプされること');
  assert.equal(bad.probeNeg, 1, 'probeNeg の超過値が末尾ノードへクランプされること');
  assert.equal(bad.nodes[0].x, 0);
  assert.equal(bad.nodes[0].z, 0);
  assert.equal(bad.branchCount, 1, '途中打ち切りブランチを安全に破棄すること');
  assert.equal(bad.branches[0].nodeA, 1);
  assert.equal(bad.branches[0].nodeB, 0);
  assert.equal(bad.branches[0].kind, 5);
  assert.equal(bad.branches[0].valueA, 0);
  assert.equal(bad.branches[0].valueB, 0);
  assert.equal(bad.branches[0].closed, false);
  assert.equal(bad.branches[0].hasSwitch, true);
});

test('parseScreenAnchorsBuffer が正常値・境界値・途中打ち切りを安全に処理する', () => {
  const buf = new Float32Array([
    2, 1, 1.0, 1.0, 0.68, 0.42, // header [0..6)
    0.82, 0.55, 1.0,             // voltmeter [6..9)
    0.25, 0.70, 1.0,             // node 0
    0.25, 0.30, 1.0,             // node 1
    0.50, 0.30, 1.0,             // branch 0
  ]);
  const parsed = pure.parseScreenAnchorsBuffer(buf, buf.length);
  assert.equal(parsed.valid, true);
  assert.equal(parsed.nodeCount, 2);
  assert.equal(parsed.branchCount, 1);
  assert.equal(parsed.hasCaliper, true);
  assert.ok(Math.abs(parsed.caliperNx - 0.68) < 1e-5);
  assert.ok(Math.abs(parsed.vmNx - 0.82) < 1e-5);
  assert.equal(parsed.vmVis, true);
  assert.equal(parsed.nodes[0].vis, true);
  assert.ok(Math.abs(parsed.branches[0].nx - 0.50) < 1e-5);

  assert.equal(pure.parseScreenAnchorsBuffer(null, 0).valid, false);
  assert.equal(pure.parseScreenAnchorsBuffer(new Float32Array(8), 8).valid, false);
});

test('build_single.sh が --opt 2 を使用し --opt z を使わず共通ホストバンドラを正しく呼ぶ', () => {
  assert.equal(buildScript.includes('\r\n'), false, 'build_single.sh は WSL2 bash 用に LF 改行であること');
  assert.ok(buildScript.includes('--opt 2'), '--opt 2 を明示使用すること');
  assert.equal(buildScript.includes('--opt z'), false, '--opt z を使用していないこと');
  assert.ok(buildScript.includes('blood --db "$DB_DIR" load .'), 'blood load を実行すること');
  assert.ok(buildScript.includes('blood --db "$DB_DIR" check'), 'blood check を実行すること');
  assert.ok(buildScript.includes('blood --db "$DB_DIR" test'), 'blood test を実行すること');
  assert.ok(buildScript.includes('app20_wasm --target wasm32-unknown-unknown --emit cdylib'), 'app20_wasm cdylib ビルドを実行すること');
  assert.ok(buildScript.includes('SKIP_TEST'), 'SKIP_TEST 環境変数に対応していること');
  assert.ok(buildScript.includes('OPT_LEVEL'), 'OPT_LEVEL 環境変数に対応していること');
  assert.ok(buildScript.includes('bundle_single_html'), '共通ホスト build_single.py の bundle_single_html を呼ぶこと');
  for (const mod of ['drs.js', 'webgl-bridge.js', 'audio-bridge.js', 'diag-hud.js']) {
    assert.ok(buildScript.includes(`"${mod}"`), `共通ホストモジュール ${mod} を指定していること`);
  }
});

test('Perf-1: CSS 合成負荷削減・html.is-low-tier・強制リフロー根絶・Canvas2D SRGB8/即時解放契約', () => {
  // .chip-3d-label から常時 will-change: transform が撤廃されていること
  const chipRuleMatch = /\.chip-3d-label\s*\{([^}]*)\}/.exec(templateHtml);
  assert.ok(chipRuleMatch, '.chip-3d-label のスタイル定義が存在すること');
  assert.equal(/will-change\s*:/.test(chipRuleMatch[1]), false, '.chip-3d-label に常時 will-change が残っていないこと');

  // svgErrorPulse から drop-shadow が撤廃され opacity / stroke-opacity ベースであること
  const pulseMatch = /@keyframes\s+svgErrorPulse\s*\{([\s\S]*?)\n\s*\}/.exec(templateHtml);
  assert.ok(pulseMatch, '@keyframes svgErrorPulse が存在すること');
  assert.equal(/drop-shadow/.test(pulseMatch[1]), false, 'svgErrorPulse に drop-shadow が残っていないこと');
  assert.match(pulseMatch[1], /opacity\s*:/);
  assert.match(pulseMatch[1], /stroke-opacity\s*:/);

  // html.is-low-tier で全 9 セレクタの backdrop-filter が無効化されていること
  for (const sel of [
    '.brand-pill',
    '.seg-bar',
    '.ctl-btn',
    '.mode-stage',
    '.bottom-dock',
    '.inspector-drawer',
    '.circuit-diag-bar',
    '.quick-pop',
    '#gl-notice',
  ]) {
    assert.ok(
      templateHtml.includes(`html.is-low-tier ${sel}`),
      `html.is-low-tier で ${sel} の backdrop-filter が無効化されていること`
    );
  }

  // updateCanvasLabels で毎フレーム canvas.getBoundingClientRect() を呼ばず cachedCanvasRect + app_get_anchor_version を使うこと
  const uclStart = templateHtml.indexOf('function updateCanvasLabels(');
  const uclEnd = templateHtml.indexOf('// ---- 配線エラー', uclStart);
  assert.ok(uclStart > 0 && uclEnd > uclStart, 'updateCanvasLabels 関数ブロックを抽出できること');
  const uclBody = templateHtml.slice(uclStart, uclEnd);
  assert.equal(uclBody.includes('canvas.getBoundingClientRect()'), false, 'updateCanvasLabels 内で canvas.getBoundingClientRect() を直接呼ばないこと');
  assert.ok(uclBody.includes('getCachedCanvasRect()'), 'updateCanvasLabels が cachedCanvasRect を参照すること');
  assert.ok(uclBody.includes('app_get_anchor_version'), 'app_get_anchor_version による dirty スキップが存在すること');

  // pointermove の rAF 合流（flushPendingMove）と clientToNdc の cachedCanvasRect 参照
  assert.ok(templateHtml.includes('function flushPendingMove()'), 'flushPendingMove() が定義されていること');
  const ctnStart = templateHtml.indexOf('function clientToNdc(');
  const ctnEnd = templateHtml.indexOf('function sendAppPointer(', ctnStart);
  assert.ok(ctnStart > 0 && ctnEnd > ctnStart);
  const ctnBody = templateHtml.slice(ctnStart, ctnEnd);
  assert.equal(ctnBody.includes('getBoundingClientRect'), false, 'clientToNdc が getBoundingClientRect を直接呼ばないこと');
  assert.ok(ctnBody.includes('getCachedCanvasRect()'), 'clientToNdc が cachedCanvasRect を参照すること');

  // Canvas2D アップロードの SRGB8_ALPHA8・async 分割実行・即時メモリ解放
  assert.match(templateHtml, /texImage2D\s*\(\s*gl\.TEXTURE_2D\s*,\s*0\s*,\s*gl\.SRGB8_ALPHA8\s*,\s*gl\.RGBA\s*,\s*gl\.UNSIGNED_BYTE\s*,\s*cvs\s*\)/);
  assert.match(templateHtml, /async\s+function\s+uploadHighResCanvasTextures\s*\(\s*\)/);
  assert.ok(templateHtml.includes('await yieldOneFrame()'), '文字盤と電池ベイクの間に 1 フレーム yield すること');
  assert.ok(templateHtml.includes('dialCvs.width = 0;') && templateHtml.includes('dialCvs.height = 0;'), '文字盤 Canvas メモリを即時解放すること');
  assert.ok(templateHtml.includes('batCvs.width = 0;') && templateHtml.includes('batCvs.height = 0;'), '電池 Canvas メモリを即時解放すること');
});

test('Perf-1: computeClampedCanvasTexSize と parseScreenAnchorsInto の境界値検証', () => {
  // MAX_TEXTURE_SIZE = 4096 + 高精細
  const hi4k = pure.computeClampedCanvasTexSize(true, 4096);
  assert.equal(hi4k.dialW, 3072);
  assert.equal(hi4k.dialH, 1024);
  assert.equal(hi4k.batW, 2048);
  assert.equal(hi4k.batH, 1024);

  // MAX_TEXTURE_SIZE = 2048 端末では highRes=true でも絶対に 2048 を超過しない
  const lim2kHi = pure.computeClampedCanvasTexSize(true, 2048);
  assert.ok(lim2kHi.dialW <= 2048 && lim2kHi.dialH <= 2048, `2048 端末で文字盤が上限以内: ${lim2kHi.dialW}x${lim2kHi.dialH}`);
  assert.ok(lim2kHi.batW <= 2048 && lim2kHi.batH <= 2048, `2048 端末で電池が上限以内: ${lim2kHi.batW}x${lim2kHi.batH}`);
  assert.equal(lim2kHi.dialW, 1536);

  // MAX_TEXTURE_SIZE = 2048 + 軽量
  const lim2kLo = pure.computeClampedCanvasTexSize(false, 2048);
  assert.equal(lim2kLo.dialW, 1536);
  assert.equal(lim2kLo.dialH, 512);
  assert.equal(lim2kLo.batW, 1024);
  assert.equal(lim2kLo.batH, 512);

  // 極小上限 1024 でも超過しない
  const lim1k = pure.computeClampedCanvasTexSize(true, 1024);
  assert.ok(lim1k.dialW <= 1024 && lim1k.dialH <= 1024);
  assert.ok(lim1k.batW <= 1024 && lim1k.batH <= 1024);

  // 再利用スクラッチ parseScreenAnchorsInto（オフセット付き・同一インスタンス再利用）
  const scratch = pure.createScreenAnchorsScratch();
  const f32 = new Float32Array([
    999, 999, // 先頭パディング（floatOffset = 2）
    2, 1, 0.8, 1.0, 0.65, 0.45,
    0.80, 0.50, 1.0,
    0.20, 0.70, 1.0,
    0.30, 0.30, 0.0,
    0.55, 0.35, 1.0,
  ]);
  const res = pure.parseScreenAnchorsInto(f32, 2, 18, scratch);
  assert.equal(res, scratch, '渡したスクラッチオブジェクトをそのまま再利用すること');
  assert.equal(res.valid, true);
  assert.equal(res.nodeCount, 2);
  assert.equal(res.branchCount, 1);
  assert.equal(res.hasCaliper, true);
  assert.equal(res.nodes[0].vis, true);
  assert.equal(res.nodes[1].vis, false);
  assert.ok(Math.abs(res.branches[0].nx - 0.55) < 1e-5);

  // バッファ不足時は valid: false へ安全リセット
  pure.parseScreenAnchorsInto(new Float32Array(4), 0, 4, scratch);
  assert.equal(scratch.valid, false);
  assert.equal(scratch.nodeCount, 0);
});

test('Perf-1/Perf-3: 2 段階アイドル・Audio suspend・4 段階プロファイル・完全自動 DRS 契約（手動画質 UI なし）', () => {
  // 2 段階アクティブ度と Audio suspend 接続
  assert.ok(templateHtml.includes('function getAppActivityLevel()'), 'getAppActivityLevel() が定義されていること');
  assert.ok(templateHtml.includes("typeof wasmExports.app_activity_level === 'function'"), 'app_activity_level 存在ガードがあること');
  assert.match(templateHtml, /createAudioBridge\s*\([\s\S]*?isBusy:\s*\(\)\s*=>\s*getAppActivityLevel\(\)\s*>=\s*2/);

  // loop(ts) 内で computeFrameCapIntervalMs 判定より後ろに getAppActivityLevel() があり、DPR 検知と tryIdleStepUp があること
  const loopStart = templateHtml.indexOf('function loop(ts)');
  const loopEnd = templateHtml.indexOf('function buildAppTestApi()', loopStart);
  assert.ok(loopStart > 0 && loopEnd > loopStart, 'loop(ts) 本体を抽出できること');
  const loopBody = templateHtml.slice(loopStart, loopEnd);
  const capPos = loopBody.indexOf('computeFrameCapIntervalMs');
  const actPos = loopBody.indexOf('getAppActivityLevel()');
  assert.ok(capPos > 0 && actPos > capPos, 'loop(ts) 内で間引き判定の後ろに getAppActivityLevel() が配置されていること');
  assert.ok(loopBody.includes('flushPendingMove()'), 'loop(ts) 内で flushPendingMove() を呼んでいること');
  assert.ok(loopBody.includes('window.devicePixelRatio'), 'loop(ts) 内で DPR 変化を検知していること');
  assert.ok(loopBody.includes('tryIdleStepUp') && loopBody.includes('waitingMode: true'), 'loop(ts) 内で waitingMode: true の待機昇格を呼んでいること');

  // 4 段階デバイスプロファイル・powerPreference・app_set_tex_quality・完全自動 DRS・shouldInvalidateCompositeDepth
  assert.ok(templateHtml.includes('detectDeviceProfile'), 'detectDeviceProfile が接続されていること');
  assert.ok(templateHtml.includes('preferDefaultPower'), 'preferDefaultPower による powerPreference 切替があること');
  assert.ok(templateHtml.includes('ignoreSoftwareRenderer'), 'autotest=bench 向け ignoreSoftwareRenderer 指定があること');
  assert.ok(templateHtml.includes('maxDesktopOutPixels'), 'maxDesktopOutPixels が computeCanvasDimensions へ渡されていること');
  assert.ok(templateHtml.includes('allowCacheOnDesktop: true'), 'Desktop 学習キャッシュが有効化されていること');
  assert.ok(templateHtml.includes('allowCap30OnDesktop: true'), 'Desktop 30fps 防衛が有効化されていること');
  assert.ok(templateHtml.includes('shouldInvalidateCompositeDepth'), 'TBDR 向け shouldInvalidateCompositeDepth が接続されていること');
  assert.ok(templateHtml.includes('id="btn-perf-reset"'), '診断 HUD 内の画質リセットボタン #btn-perf-reset が維持されていること');
  assert.ok(templateHtml.includes('getPerfInfo()'), 'window.__appTest.getPerfInfo() が公開されていること');

  const bakeStart = templateHtml.indexOf('async function runBakeStages()');
  const bakeEnd = templateHtml.indexOf('webgl.attachLifecycleListeners', bakeStart);
  assert.ok(bakeStart > 0 && bakeEnd > bakeStart);
  const bakeBody = templateHtml.slice(bakeStart, bakeEnd);
  const texQualPos = bakeBody.indexOf('app_set_tex_quality');
  const bakeAsyncPos = bakeBody.indexOf('bakeStagesAsync');
  assert.ok(texQualPos > 0 && bakeAsyncPos > texQualPos, 'app_set_tex_quality が bakeStagesAsync より前に呼ばれていること');
  assert.ok(bakeBody.includes('await uploadHighResCanvasTextures()'), 'runBakeStages が Canvas2D ベイク完了を await すること');

  // app19 準拠の完全自動 DRS 一本化（ユーザー向け手動画質切替パネル・手動プリセット保存が存在しないこと）
  assert.equal(templateHtml.includes('id="quality-panel"'), false, '手動画質切替パネル #quality-panel が存在しないこと');
  assert.equal(templateHtml.includes('data-quality-preset'), false, '手動画質切替ボタン data-quality-preset が存在しないこと');
  assert.equal(templateHtml.includes('gakusyu-app20-quality-preset-v1'), false, '手動画質プリセット保存キーが存在しないこと');
  assert.equal(templateHtml.includes('setManualPreset('), false, 'drs.setManualPreset 呼出が存在しないこと');
  assert.equal(templateHtml.includes('setQualityPreset('), false, 'setQualityPreset が存在しないこと');
});

test('UX-1: 全画面表示契約（#btn-fs / #fs-notice / documentElement 対象 / iPadOS 非ブロック / レイアウト同期）', () => {
  // #btn-fs ボタン配置と属性
  assert.match(
    templateHtml,
    /<button\s+id="btn-fs"\s+class="ctl-btn"\s+type="button"\s+aria-pressed="false"\s+aria-label="全画面切替">⛶ 全画面<\/button>/,
    '右上 .top-group に規定の #btn-fs ボタンが配置されていること'
  );
  assert.match(templateHtml, /#btn-fs\[hidden\]\s*\{\s*display:\s*none\s*!important;/, '#btn-fs[hidden] 非表示ルールが存在すること');

  // #fs-notice モーダル（z-index: 70、backdrop-filter 無効化＋不透明背景規約）
  assert.ok(templateHtml.includes('id="fs-notice"'), '#fs-notice モーダルが存在すること');
  assert.ok(templateHtml.includes('id="btn-fs-notice-close"'), '#fs-notice の閉じるボタンが存在すること');
  const fsNoticeRule = /#fs-notice\s*\{([^}]*)\}/.exec(templateHtml);
  assert.ok(fsNoticeRule, '#fs-notice の CSS ルールが存在すること');
  assert.match(fsNoticeRule[1], /z-index:\s*70;/, '#fs-notice が z-index: 70 であること');
  assert.ok(templateHtml.includes('html.is-mobile #fs-notice'), 'html.is-mobile で #fs-notice の backdrop-filter が無効化されていること');
  assert.ok(templateHtml.includes('html.is-low-tier #fs-notice'), 'html.is-low-tier で #fs-notice の backdrop-filter が無効化されていること');
  assert.match(templateHtml, /@media\s*\(pointer:\s*coarse\)[\s\S]*?#fs-notice/, '@media (pointer: coarse) で #fs-notice が無効化されていること');

  // Native Fullscreen API は document.documentElement 対象（canvas 単体禁止・iPadOS ブロック禁止）
  assert.ok(templateHtml.includes('tryRequestFullscreen(document.documentElement)'), 'document.documentElement を全画面化対象にしていること');
  assert.equal(/canvas\.(webkit)?[Rr]equestFullscreen/.test(templateHtml), false, 'canvas 単体を全画面化していないこと');
  assert.equal(templateHtml.includes('isAppleTouchFullscreenRisk'), false, 'iPadOS の Native Fullscreen ブロック（isAppleTouchFullscreenRisk）が存在しないこと');
  assert.match(templateHtml, /requestFullscreen\s*\(\s*\{\s*navigationUI:\s*'hide'\s*\}\s*\)/, 'requestFullscreen({ navigationUI: "hide" }) に対応していること');
  assert.ok(templateHtml.includes('err instanceof TypeError'), 'TypeError 時のみ引数なし requestFullscreen() へ再試行すること');
  assert.ok(templateHtml.includes('webkitRequestFullscreen'), 'webkitRequestFullscreen に対応していること');
  assert.ok(templateHtml.includes('exitFullscreen') && templateHtml.includes('webkitExitFullscreen'), 'exitFullscreen / webkitExitFullscreen に対応していること');

  // スタンドアロン / 全画面起動時の非表示条件（Android/PC standalone は維持）
  assert.ok(templateHtml.includes('(display-mode: fullscreen)'), 'display-mode: fullscreen 判定が存在すること');
  assert.ok(templateHtml.includes('window.navigator.standalone === true'), 'navigator.standalone === true 判定が存在すること');
  assert.ok(templateHtml.includes('(display-mode: standalone)') && templateHtml.includes('isAppleTouchDevice()'), 'Apple タッチ環境 + display-mode: standalone 判定が存在すること');
  assert.ok(templateHtml.includes("'⛶ 解除'") && templateHtml.includes("'⛶ 全画面'"), 'ボタン文言の切替が存在すること');

  // 全画面イベント配線と同期呼び出し群（操作パネル隠し hud-hidden 切替なし）
  assert.ok(templateHtml.includes("document.addEventListener('fullscreenchange', onFullscreenChange)"), 'fullscreenchange が配線されていること');
  assert.ok(templateHtml.includes("document.addEventListener('webkitfullscreenchange', onFullscreenChange)"), 'webkitfullscreenchange が配線されていること');
  assert.ok(templateHtml.includes("document.addEventListener('fullscreenerror', onFullscreenChange)"), 'fullscreenerror が配線されていること');
  assert.ok(templateHtml.includes("document.addEventListener('webkitfullscreenerror', onFullscreenChange)"), 'webkitfullscreenerror が配線されていること');

  const fsChangeStart = templateHtml.indexOf('function onFullscreenChange()');
  const fsChangeEnd = templateHtml.indexOf('async function toggleFullscreen()', fsChangeStart);
  assert.ok(fsChangeStart > 0 && fsChangeEnd > fsChangeStart, 'onFullscreenChange() 本体を抽出できること');
  const fsChangeBody = templateHtml.slice(fsChangeStart, fsChangeEnd);
  for (const fn of [
    'syncFullscreenUi()',
    'closeQuickPop()',
    'refreshCanvasRect()',
    'invalidateCaliperWidthCache()',
    'syncTopBarOffset()',
    'syncDiagBarOffset()',
    'markObstaclesDirty()',
    'scheduleResizeSync(true)',
    'updateCanvasLabels(true)',
  ]) {
    assert.ok(fsChangeBody.includes(fn), `onFullscreenChange() 内で ${fn} を呼んでいること`);
  }
  assert.equal(fsChangeBody.includes('hud-hidden'), false, '全画面切替で hud-hidden による操作パネル隠しを行わないこと');

  // syncTopBarOffset と --top-bar-bottom 変数
  assert.ok(templateHtml.includes('function syncTopBarOffset()'), 'syncTopBarOffset() が定義されていること');
  assert.ok(templateHtml.includes("'--top-bar-bottom'"), '--top-bar-bottom CSS 変数を更新していること');
  assert.match(templateHtml, /\.mode-stage\s*\{[\s\S]*?top:\s*var\(--top-bar-bottom,/, '.mode-stage の top に --top-bar-bottom が反映されていること');

  // Escape キーで #fs-notice を閉じる配線と __appTest.getFullscreenState()
  assert.match(templateHtml, /e\.key\s*===\s*'Escape'[\s\S]*?fsNoticeOpen[\s\S]*?hideFsNotice\(\)/, 'Escape キーで #fs-notice を閉じること');
  assert.ok(templateHtml.includes('getFullscreenState()'), 'window.__appTest.getFullscreenState() が公開されていること');
});

test('UX-2: 二本指ピンチ（比率乗算）＋2 本指パン（kind=5）およびマルチタッチ誤回転防止・Safari 対策契約', () => {
  const ptrStart = templateHtml.indexOf('// ---- Canvas ポインター操作');
  const ptrEnd = templateHtml.indexOf('// ---- UI イベント結線 ----', ptrStart);
  assert.ok(ptrStart > 0 && ptrEnd > ptrStart, 'Canvas ポインター操作ブロックを抽出できること');
  const ptrBody = templateHtml.slice(ptrStart, ptrEnd);

  // 中点座標・距離状態と kind=5 送出（ホイール kind=4 も維持）
  assert.ok(ptrBody.includes('let lastPinchDist = 0;'), 'lastPinchDist を保持すること');
  assert.ok(ptrBody.includes('let lastPinchMidX = 0;') && ptrBody.includes('let lastPinchMidY = 0;'), 'lastPinchMidX / lastPinchMidY を保持すること');
  assert.ok(ptrBody.includes('sendAppPointer(5, p.scale, 0, p.panDx, p.panDy)'), 'flushPendingMove が kind=5 で scale/panDx/panDy を送出すること');
  assert.ok(ptrBody.includes('sendAppPointer(4, nx, ny, 0, step)'), 'wheel の kind=4 送出が維持されていること');

  // 比率乗算合成とパン加算合成・クランプ
  assert.ok(ptrBody.includes('Math.max(0.5, Math.min(2.0, lastPinchDist / dist))'), 'ピンチ比率を [0.5, 2.0] にクランプすること');
  assert.ok(ptrBody.includes('pendingPinchMove.scale *= ratio;'), 'pendingPinchMove.scale を乗算合成すること');
  assert.ok(ptrBody.includes('pendingPinchMove.panDx += panDx;') && ptrBody.includes('pendingPinchMove.panDy += panDy;'), '2 本指パン差分を加算合成すること');

  // マルチタッチ遷移ガード（pendingDragMove クリア・wasPinching 誤回転防止・3本指→2本指再初期化）
  assert.ok(ptrBody.includes('pendingDragMove = null;'), 'マルチタッチ突入時に pendingDragMove をクリアすること');
  assert.match(ptrBody, /if\s*\(\s*wasPinching\s*\)\s*\{\s*return;\s*\}/, 'wasPinching 中は 1 本指オービット回転へ遷移させないガードがあること');
  assert.match(ptrBody, /activePointers\.size\s*===\s*2[\s\S]*?initPinchFromActivePointers\(\)/, '3 本指→2 本指減少時に残る 2 本指でピンチ基準を再初期化すること');

  // 幽霊ポインタ防止と iPadOS/iOS Safari ネイティブピンチ抑止
  assert.ok(ptrBody.includes("canvas.addEventListener('lostpointercapture', (e) => finishPointer(e, true))"), 'lostpointercapture リスナが登録されていること');
  assert.match(ptrBody, /canvas\.addEventListener\('gesturestart',\s*\(e\)\s*=>\s*\{\s*e\.preventDefault\(\);\s*\},\s*\{\s*passive:\s*false\s*\}\)/, 'gesturestart の preventDefault({ passive: false }) が登録されていること');
  assert.match(ptrBody, /canvas\.addEventListener\('gesturechange',\s*\(e\)\s*=>\s*\{\s*e\.preventDefault\(\);\s*\},\s*\{\s*passive:\s*false\s*\}\)/, 'gesturechange の preventDefault({ passive: false }) が登録されていること');

  // 視点ボタン再クリック時の強制カメラリセット信号（cameraPreset + 10）配線
  assert.match(
    templateHtml,
    /function\s+pushViewFlagsToWasm\s*\(\s*forceCameraReset\s*=\s*false\s*\)[\s\S]*?forceCameraReset\s*\?\s*\(cameraPreset\s*\+\s*10\)\s*:\s*cameraPreset/,
    'pushViewFlagsToWasm(forceCameraReset = false) が強制リセット時に cameraPreset + 10 を送出すること'
  );
  assert.match(
    templateHtml,
    /querySelectorAll\('\[data-cam\]'\)[\s\S]*?pushViewFlagsToWasm\(true\)/,
    '視点ボタン [data-cam] クリック時のみ pushViewFlagsToWasm(true) を呼ぶこと'
  );
});

test('パート 1: PC 右クリック／中クリック／Shift+左ドラッグパン・タップ抑止・guardInput 契約', () => {
  const ptrStart = templateHtml.indexOf('// ---- Canvas ポインター操作');
  const ptrEnd = templateHtml.indexOf('// ---- UI イベント結線 ----', ptrStart);
  assert.ok(ptrStart > 0 && ptrEnd > ptrStart, 'Canvas ポインター操作ブロックを抽出できること');
  const ptrBody = templateHtml.slice(ptrStart, ptrEnd);

  // 右(button=2)・中(button=1)・Shift+左(button=0 && shiftKey) のパン判定
  assert.ok(ptrBody.includes('function isMousePanTrigger(e)'), 'isMousePanTrigger が定義されていること');
  assert.match(ptrBody, /e\.button\s*===\s*2\s*\|\|\s*e\.button\s*===\s*1\s*\|\|\s*\(e\.button\s*===\s*0\s*&&\s*!!e\.shiftKey\)/);
  assert.ok(ptrBody.includes("mode = 'pan';"), 'パンモード設定があること');
  assert.ok(ptrBody.includes("canvas.classList.add('is-panning')"), 'パン中カーソルクラス付与があること');
  assert.ok(templateHtml.includes('canvas#gl.is-panning'), 'canvas#gl.is-panning CSS が定義されていること');

  // rAF 合流バッファ pendingPinchMove へ scale=1.0 で加算合流すること
  assert.match(ptrBody, /if\s*\(\s*rec\.mode\s*===\s*'pan'\s*\)[\s\S]*?pendingPinchMove\s*=\s*\{\s*scale:\s*1\.0,\s*panDx,\s*panDy\s*\}/);

  // finishPointer 内で rec.mode === 'pan' がタップピック sendAppPointer(3, ...) を発火しないこと
  const finStart = ptrBody.indexOf('function finishPointer(');
  assert.ok(finStart > 0);
  const finBody = ptrBody.slice(finStart);
  assert.match(finBody, /if\s*\(\s*rec\.mode\s*===\s*'pan'\s*\)/, 'finishPointer に rec.mode === "pan" 分岐があること');
  assert.ok(finBody.includes('lastMousePanEndAt = performance.now();'), 'パン終了時刻を記録すること');

  // キャンバス外リリース時の右クリックメニュー抑止 guardInput.isHoldActive
  assert.match(
    templateHtml,
    /guardInput:\s*\{\s*isHoldActive:\s*\(\)\s*=>\s*isMousePanning\s*\|\|\s*\(performance\.now\(\)\s*-\s*lastMousePanEndAt\s*<\s*250\)/,
    'attachLifecycleListeners の guardInput.isHoldActive がパン中および直後 250ms を保護すること'
  );
});

test('パート 2: 3 段階ラベル切替・詳細フォーマット（抵抗 V/I/P・単一/多電源）・重なり回避・#quick-pop ライブ数値バー', () => {
  // 3 段階切替契約（既定は全表示 detail、クリック順は detail -> compact -> off -> detail）
  assert.ok(templateHtml.includes('function setLabelMode(nextMode)'), 'setLabelMode が定義されていること');
  assert.ok(templateHtml.includes('function cycleLabelMode()'), 'cycleLabelMode が定義されていること');
  assert.ok(templateHtml.includes("pure.resolveInitialLabelMode(urlParams.get('labels'))"), 'URL クエリから初期ラベルモードを解決すること');
  assert.match(
    templateHtml,
    /<button\s+id="btn-labels"\s+class="ctl-btn accent-cyan"\s+type="button"\s+aria-pressed="true"\s+data-mode="detail">ラベル詳<\/button>/,
    '#btn-labels の初期状態が detail（ラベル詳・accent-cyan）であること'
  );
  assert.match(
    templateHtml,
    /function\s+cycleLabelMode\(\)\s*\{\s*const\s+next\s*=\s*labelMode\s*===\s*'detail'\s*\?\s*'compact'\s*:\s*\(labelMode\s*===\s*'compact'\s*\?\s*'off'\s*:\s*'detail'\);/,
    'cycleLabelMode の切替順が detail -> compact -> off -> detail であること'
  );
  // 既定のラベルモードが detail（全表示）であり、?labels=compact / ?labels=0 / ?labels=off / ?labels=detail を正しく分岐すること
  assert.equal(pure.resolveInitialLabelMode(null), 'detail', '?labels 未指定時は detail が既定であること');
  assert.equal(pure.resolveInitialLabelMode(''), 'detail', '?labels 空文字時は detail であること');
  assert.equal(pure.resolveInitialLabelMode('detail'), 'detail', '?labels=detail は detail であること');
  assert.equal(pure.resolveInitialLabelMode('compact'), 'compact', '?labels=compact は compact であること');
  assert.equal(pure.resolveInitialLabelMode('0'), 'off', '?labels=0 は off であること');
  assert.equal(pure.resolveInitialLabelMode('off'), 'off', '?labels=off は off であること');
  assert.equal(pure.resolveInitialLabelMode('OFF'), 'off', '大文字小文字を無視して ?labels=OFF が off になること');
  assert.ok(templateHtml.includes("'ラベル詳'") && templateHtml.includes("'ラベル切'"), '簡潔な 3 段階ボタン文言があること');
  assert.ok(templateHtml.includes('getLabelMode()') && templateHtml.includes('setLabelMode(mode)'), '__appTest にラベルモード API があること');

  // 抵抗・単一電源・内部抵抗・多電源の詳細フォーマット単体検証
  const topoSingle = {
    valid: true,
    presetId: 0,
    nodeCount: 2,
    branchCount: 3,
    groundNode: 0,
    probePos: 1,
    probeNeg: 0,
    nodes: [{ id: 0, x: 0, z: 0 }, { id: 1, x: 1, z: 0 }],
    branches: [
      { id: 0, nodeA: 0, nodeB: 1, kind: pure.KIND_VSOURCE, valueA: 6.0, valueB: 0.0, closed: true, reversed: false, editable: true, hasSwitch: false },
      { id: 1, nodeA: 1, nodeB: 0, kind: pure.KIND_RESISTOR, valueA: 10.0, valueB: 0.0, closed: true, reversed: false, editable: true, hasSwitch: false },
      { id: 2, nodeA: 1, nodeB: 0, kind: pure.KIND_AMMETER, valueA: 0.0, valueB: 0.0, closed: true, reversed: false, editable: false, hasSwitch: false },
    ],
  };
  const telSingle = {
    valid: true,
    status: pure.STATUS_OK,
    nodeCount: 2,
    branchCount: 3,
    eqGroupCount: 2,
    totalSupplyW: 3.6,
    totalLoadW: 3.6,
    eqResistanceOhm: 10.0,
    probeDv: 6.0,
    nodes: [{ id: 0, v: 0, eqGroup: 0, floating: false }, { id: 1, v: 6.0, eqGroup: 1, floating: false }],
    branches: [
      { id: 0, i: -0.6, v: 6.0, p: 0.0 },
      { id: 1, i: 0.6, v: 6.0, p: 3.6 },
      { id: 2, i: 0.6, v: 0.0, p: 0.0 },
    ],
  };

  // compact（expanded: false）は 1 行
  const rCompact = pure.formatBranchDetailLabel(topoSingle.branches[1], telSingle.branches[1], telSingle, topoSingle, {}, { expanded: false });
  assert.equal(rCompact.isDetail, false);
  assert.equal(rCompact.topText, '10Ω');

  // detail（expanded: true）の抵抗：V / I / P
  const rDetail = pure.formatBranchDetailLabel(topoSingle.branches[1], telSingle.branches[1], telSingle, topoSingle, {}, { expanded: true });
  assert.equal(rDetail.isDetail, true);
  assert.equal(rDetail.topText, '10Ω');
  assert.equal(rDetail.lines[0].text, '6.0V · 0.60A · 3.6W');

  // 開放・短絡の抵抗詳細
  const rOpen = pure.formatBranchDetailLabel(
    Object.assign({}, topoSingle.branches[1], { closed: false }),
    { id: 1, i: 0, v: 0, p: 0 },
    telSingle,
    topoSingle,
    {},
    { expanded: true }
  );
  assert.equal(rOpen.topText, '開放');
  assert.equal(rOpen.lines[0].text, '開放 · 0A');

  const telShort = Object.assign({}, telSingle, { status: pure.STATUS_SHORT_CIRCUIT });
  const rShort = pure.formatBranchDetailLabel(topoSingle.branches[1], telShort.branches[1], telShort, topoSingle, {}, { expanded: true });
  assert.equal(rShort.lines[0].text, '短絡警告');

  // 単一電源：回路全体サマリ
  const vDetail = pure.formatBranchDetailLabel(topoSingle.branches[0], telSingle.branches[0], telSingle, topoSingle, {}, { expanded: true });
  assert.equal(vDetail.isDetail, true);
  assert.equal(vDetail.topText, '6.0V');
  assert.equal(vDetail.lines[0].text, '全体 0.60A · 10Ω · 3.6W');

  // 内部抵抗ありで端子電圧が起電力と 0.05V 以上異なるときは (端X.XV) 併記
  const topoRint = Object.assign({}, topoSingle, {
    branches: [
      Object.assign({}, topoSingle.branches[0], { valueB: 1.0 }),
      topoSingle.branches[1],
    ],
  });
  const telRint = Object.assign({}, telSingle, {
    eqResistanceOhm: -1,
    branches: [{ id: 0, i: -0.6, v: 5.4, p: 0.36 }, telSingle.branches[1]],
  });
  const vRint = pure.formatBranchDetailLabel(topoRint.branches[0], telRint.branches[0], telRint, topoRint, {}, { expanded: true });
  assert.equal(vRint.topText, '6.0V (端5.4V)');
  assert.ok(vRint.lines[0].text.includes('∞Ω'), 'eqResistanceOhm < 0 のときは ∞Ω を表示すること');

  // 短絡時の電源詳細
  const vShort = pure.formatBranchDetailLabel(topoSingle.branches[0], telShort.branches[0], telShort, topoSingle, {}, { expanded: true });
  assert.equal(vShort.lines[0].text, '短絡! 回路保護');

  // 多電源（2 基以上）：先頭電源に全体総P、2 基目の逆流電源に充電タグ＋全体重複なし
  const topoMulti = Object.assign({}, topoSingle, {
    branches: [
      { id: 0, nodeA: 0, nodeB: 1, kind: pure.KIND_VSOURCE, valueA: 6.0, valueB: 0, closed: true, reversed: false, editable: true, hasSwitch: false },
      { id: 1, nodeA: 0, nodeB: 1, kind: pure.KIND_VSOURCE, valueA: 3.0, valueB: 0, closed: true, reversed: false, editable: true, hasSwitch: false },
    ],
  });
  const telMulti = Object.assign({}, telSingle, {
    totalSupplyW: 3.6,
    eqResistanceOhm: -1,
    branches: [
      { id: 0, i: -0.4, v: 6.0, p: 0.0 },
      { id: 1, i: 0.2, v: 3.0, p: 0.0 }, // v * i > 0 => 逆流充電
    ],
  });
  const m0 = pure.formatBranchDetailLabel(topoMulti.branches[0], telMulti.branches[0], telMulti, topoMulti, {}, { expanded: true });
  const m1 = pure.formatBranchDetailLabel(topoMulti.branches[1], telMulti.branches[1], telMulti, topoMulti, {}, { expanded: true });
  assert.equal(m0.lines.length, 2, '多電源の先頭電源は個別＋全体 2 行であること');
  assert.equal(m0.lines[0].text, '0.40A · 2.4W');
  assert.equal(m0.lines[1].text, '全体 総P 3.6W');
  assert.equal(m1.topTag, '充電', '逆流充電中の電源に充電タグが付くこと');
  assert.equal(m1.lines.length, 1, '2 基目以降の電源には全体行を重複表示しないこと');

  // resolveLabelOverlaps 単体検証（重なり解消・境界クランプ・重み差・非破壊）
  const rawItems = [
    { id: 'focus', x: 200, y: 200, w: 120, h: 36, fixedWeight: 0.2 },
    { id: 'normal', x: 205, y: 204, w: 100, h: 24, fixedWeight: 1.0 },
    { id: 'edge', x: 10, y: 10, w: 100, h: 30, fixedWeight: 1.0 },
  ];
  const snapBefore = JSON.stringify(rawItems);
  const bounds = { minX: 8, maxX: 600, minY: 50, maxY: 400 };
  const solved = pure.resolveLabelOverlaps(rawItems, bounds, 4);
  assert.equal(JSON.stringify(rawItems), snapBefore, 'resolveLabelOverlaps が入力配列を破壊しないこと');
  const overlapAfter = (a, b) => (
    Math.abs(a.x - b.x) < (a.w + b.w) * 0.5 && Math.abs(a.y - b.y) < (a.h + b.h) * 0.5
  );
  assert.equal(overlapAfter(solved[0], solved[1]), false, '重なっていた 2 ラベルが分離されること');
  const moveFocus = Math.hypot(solved[0].x - rawItems[0].x, solved[0].y - rawItems[0].y);
  const moveNormal = Math.hypot(solved[1].x - rawItems[1].x, solved[1].y - rawItems[1].y);
  assert.ok(moveFocus < moveNormal, 'fixedWeight が小さい展開カードの方が移動量が少ないこと');
  for (const it of solved) {
    assert.ok(it.x - it.w * 0.5 >= bounds.minX - 1e-6 && it.x + it.w * 0.5 <= bounds.maxX + 1e-6, 'X が安全領域内にクランプされること');
    assert.ok(it.y - it.h * 0.5 >= bounds.minY - 1e-6 && it.y + it.h * 0.5 <= bounds.maxY + 1e-6, 'Y が安全領域内にクランプされること');
  }

  // #quick-pop ライブ数値バー契約
  assert.ok(templateHtml.includes('function populateQuickLiveStrip('), 'populateQuickLiveStrip が定義されていること');
  assert.ok(templateHtml.includes("liveStrip.id = 'quick-pop-live'"), '#quick-pop-live 要素が生成されること');
  assert.match(templateHtml, /syncQuickPopHeaderAndChips[\s\S]*?populateQuickLiveStrip\(/, 'スライダー操作中もライブ数値バーを更新すること');
});

test('パート 3-2: 自由回路ビルダー FFI 8 本・PRESET_CUSTOM(10)・空回路ガード・Undo スナップショット・多重並列 2D ルート', () => {
  // 新規 WASM FFI 8 本の結線＋存在ガード
  const customFfi = [
    'app_begin_custom',
    'app_custom_add_branch_grid',
    'app_custom_add_branch_nodes',
    'app_custom_add_branch_endpoints',
    'app_custom_remove_branch',
    'app_custom_load_snapshot',
    'app_pick_board_grid',
    'app_set_build_preview',
  ];
  for (const sym of customFfi) {
    assert.match(
      templateHtml,
      new RegExp(`typeof\\s+wasmExports\\.${sym}\\s*[!=]==\\s*'function'`),
      `新規 FFI ${sym} に存在ガード付き結線があること`
    );
  }

  // 定数と parseTopologyBuffer の PRESET_CUSTOM(10) 受理（不正値 99 は引き続き 9 へクランプ）
  assert.equal(pure.PRESET_CUSTOM_ID, 10);
  const customBuf = new Float32Array([
    10, 2, 1, 0, 1, 0,
    -1.8, -1.0,
    -1.8, 1.0,
    0, 1, 4, 6.0, 0.0, 1, 0, 1, 0,
  ]);
  const customTopo = pure.parseTopologyBuffer(customBuf, customBuf.length);
  assert.equal(customTopo.valid, true);
  assert.equal(customTopo.presetId, 10, 'PRESET_CUSTOM_ID = 10 が丸められずに通ること');

  // 空回路トポロジ処理と診断誤警報なし
  const emptyBuf = new Float32Array([10, 0, 0, 0, 0, 0]);
  const emptyTopo = pure.parseTopologyBuffer(emptyBuf, emptyBuf.length);
  assert.equal(emptyTopo.valid, true);
  assert.equal(emptyTopo.presetId, 10);
  assert.equal(emptyTopo.nodeCount, 0);
  assert.equal(emptyTopo.branchCount, 0);
  const emptyTel = pure.parseTelemetryBuffer(new Float32Array([0, 0, 0, 0, 0, 0, -1, 0]), 8);
  assert.equal(pure.diagnoseCircuitIssue(emptyTel, emptyTopo), null, '空回路では誤った警告を出さないこと');

  // Undo スナップショットシリアライズ往復検証
  const snap = pure.serializeTopologySnapshot(customTopo);
  assert.equal(snap.length, 5 + 2 * 2 + 1 * 9);
  const roundBuf = new Float32Array(1 + snap.length);
  roundBuf[0] = pure.PRESET_CUSTOM_ID;
  roundBuf.set(snap, 1);
  const restored = pure.parseTopologyBuffer(roundBuf, roundBuf.length);
  assert.equal(restored.presetId, 10);
  assert.equal(restored.nodeCount, 2);
  assert.equal(restored.branchCount, 1);
  assert.equal(restored.branches[0].kind, pure.KIND_VSOURCE);
  assert.ok(Math.abs(restored.branches[0].valueA - 6.0) < 1e-5);

  // 配置ツール既定値（vm コンテキスト跨ぎのためプレーン化して比較）
  const toPlain = (v) => JSON.parse(JSON.stringify(v));
  assert.deepEqual(toPlain(pure.getBuildToolSpec('vsource')), { kind: pure.KIND_VSOURCE, valueA: 6.0, valueB: 0.0, hasSwitch: 0 });
  assert.deepEqual(toPlain(pure.getBuildToolSpec('resistor')), { kind: pure.KIND_RESISTOR, valueA: 10.0, valueB: 0.0, hasSwitch: 0 });
  assert.deepEqual(toPlain(pure.getBuildToolSpec('bulb')), { kind: pure.KIND_BULB, valueA: 10.0, valueB: 6.0, hasSwitch: 0 });
  assert.deepEqual(toPlain(pure.getBuildToolSpec('switch')), { kind: pure.KIND_WIRE, valueA: 0.0, valueB: 0.0, hasSwitch: 1 });
  assert.deepEqual(toPlain(pure.getBuildToolSpec('wire')), { kind: pure.KIND_WIRE, valueA: 0.0, valueB: 0.0, hasSwitch: 0 });
  assert.deepEqual(toPlain(pure.getBuildToolSpec('ammeter')), { kind: pure.KIND_AMMETER, valueA: 0.0, valueB: 0.0, hasSwitch: 0 });
  assert.equal(pure.getBuildToolSpec('select'), null);

  // 多重並列 2D ルート（同一無向ノードペアに 2 本・3 本あるとき垂直方向オフセットで重ならない）
  const parTopo = {
    valid: true,
    presetId: pure.PRESET_CUSTOM_ID,
    nodeCount: 2,
    branchCount: 3,
    nodes: [{ id: 0, x: -0.9, z: 0.0 }, { id: 1, x: 0.9, z: 0.0 }],
    branches: [
      { id: 0, nodeA: 0, nodeB: 1, kind: pure.KIND_RESISTOR },
      { id: 1, nodeA: 1, nodeB: 0, kind: pure.KIND_RESISTOR },
      { id: 2, nodeA: 0, nodeB: 1, kind: pure.KIND_RESISTOR },
    ],
  };
  const r0 = pure.computeBranchOrthoRoute(parTopo, parTopo.branches[0]);
  const r1 = pure.computeBranchOrthoRoute(parTopo, parTopo.branches[1]);
  const r2 = pure.computeBranchOrthoRoute(parTopo, parTopo.branches[2]);
  assert.equal(r0.pts.length, 4, '3 本並列の 1 本目がコの字 4 点ルートになること');
  assert.equal(r2.pts.length, 4, '3 本並列の 3 本目がコの字 4 点ルートになること');
  assert.ok(r0.pts[1].z < -0.1 && r2.pts[1].z > 0.1, '上下反対方向へオフセット分離されること');
  assert.equal(r1.pts.length, 2, '3 本並列の中央枝は直結になること');

  // 自由回路 UI DOM・イベント・__appTest 契約
  for (const id of ['custom-build-bar', 'btn-build-undo', 'btn-build-clear', 'btn-customize-preset', 'btn-branch-delete']) {
    assert.ok(templateHtml.includes(`id="${id}"`), `自由回路 DOM ID #${id} が存在すること`);
  }
  for (const tool of ['select', 'vsource', 'resistor', 'bulb', 'switch', 'wire', 'ammeter', 'delete']) {
    assert.ok(templateHtml.includes(`data-build-tool="${tool}"`), `ツールボタン data-build-tool="${tool}" が存在すること`);
  }
  assert.ok(templateHtml.includes('★ 自由回路（自分で組む）'), '自由回路プリセット選択肢があること');
  assert.match(templateHtml, /<select\s+id="branch-kind"[\s\S]*?<option\s+value="5">電流計/, '#branch-kind に電流計(5)オプションがあること');
  assert.ok(templateHtml.includes('getBuildState()') && templateHtml.includes('undoCustom()') && templateHtml.includes('addBranchGrid('), '__appTest に自由回路 API が公開されていること');

  // CSS ポリッシュ契約: .ctl-btn[hidden] / #btn-customize-preset[hidden] / .build-bar[hidden] 非表示と狭幅 2 行折り返し
  assert.match(
    templateHtml,
    /\.ctl-btn\[hidden\][\s\S]*?#btn-customize-preset\[hidden\][\s\S]*?\.build-bar\[hidden\]\s*\{\s*display:\s*none\s*!important;/,
    'ctl-btn / #btn-customize-preset / .build-bar の [hidden] が display: none !important で確実に非表示になること'
  );
  assert.match(
    templateHtml,
    /@media\s*\(max-width:\s*640px\)\s*\{[\s\S]*?\.build-bar\s*\{[\s\S]*?flex-wrap:\s*wrap;[\s\S]*?\.build-tools-group\s*\{[\s\S]*?flex-wrap:\s*wrap;/,
    '狭幅モバイルで .build-bar と .build-tools-group が 2 行折り返しになること'
  );
});

test('Stage 3: 3D ナイフスイッチ開閉ラベル・空間識別 topTag・topology.nodes 省略時の安全性', () => {
  const telOk = {
    valid: true,
    status: pure.STATUS_OK,
    nodes: [{ id: 0, v: 0 }, { id: 1, v: 6.0 }],
    branches: Array.from({ length: 12 }, (_, id) => ({ id, i: 0.2, v: 6.0, p: 1.2 })),
  };

  // Preset 0（nodes 省略）: 純粋ナイフスイッチの開閉ラベルと topTag='スイッチ'
  const topoP0NoNodes = { valid: true, presetId: 0, branches: [] };
  const swClosed = { id: 1, kind: pure.KIND_WIRE, valueA: 0, valueB: 0, closed: true, editable: true, hasSwitch: true };
  const swOpen = Object.assign({}, swClosed, { closed: false });

  assert.equal(pure.formatBranchLabel(swClosed, telOk.branches[1], telOk, topoP0NoNodes, {}).text, '閉');
  assert.equal(pure.formatBranchLabel(swOpen, telOk.branches[1], telOk, topoP0NoNodes, {}).text, '開');
  const p0ClosedDetail = pure.formatBranchDetailLabel(swClosed, telOk.branches[1], telOk, topoP0NoNodes, {}, { expanded: false });
  assert.equal(p0ClosedDetail.topText, '閉');
  assert.equal(p0ClosedDetail.isSwitch, true);
  assert.equal(p0ClosedDetail.topTag, 'スイッチ');
  const p0OpenDetail = pure.formatBranchDetailLabel(swOpen, telOk.branches[1], telOk, topoP0NoNodes, {}, { expanded: true });
  assert.equal(p0OpenDetail.topText, '開');
  assert.equal(p0OpenDetail.isSwitch, true);
  assert.equal(p0OpenDetail.topTag, 'スイッチ');

  // Preset 2（nodes 省略）: 上/中/下スイッチと上/中/下抵抗・全体電流計の空間識別 topTag
  const topoP2NoNodes = { valid: true, presetId: 2, branches: [] };
  for (const [bid, expectedTag] of [[2, '上スイッチ'], [5, '中スイッチ'], [8, '下スイッチ']]) {
    const sw = { id: bid, kind: pure.KIND_WIRE, valueA: 0, valueB: 0, closed: bid !== 8, editable: true, hasSwitch: true };
    const det = pure.formatBranchDetailLabel(sw, telOk.branches[bid], telOk, topoP2NoNodes, {}, { expanded: false });
    assert.equal(det.isSwitch, true, `Preset 2 B${bid} はスイッチ扱いであること`);
    assert.equal(det.topTag, expectedTag, `Preset 2 B${bid} の topTag が ${expectedTag} であること`);
    assert.equal(det.topText, bid !== 8 ? '閉' : '開');
  }
  const p2R1 = pure.formatBranchDetailLabel(
    { id: 3, kind: pure.KIND_RESISTOR, valueA: 10, valueB: 0, closed: true, editable: true, hasSwitch: false },
    telOk.branches[3], telOk, topoP2NoNodes, {}, { expanded: false }
  );
  assert.equal(p2R1.topTag, '上 R1');
  assert.equal(p2R1.topText, '10Ω');

  // Preset 5（nodes 省略）: 中央SW と中央 G
  const topoP5NoNodes = { valid: true, presetId: 5, branches: [] };
  const p5Sw = pure.formatBranchDetailLabel(
    { id: 6, kind: pure.KIND_WIRE, valueA: 0, valueB: 0, closed: true, editable: true, hasSwitch: true },
    telOk.branches[6], telOk, topoP5NoNodes, {}, { expanded: false }
  );
  assert.equal(p5Sw.isSwitch, true);
  assert.equal(p5Sw.topTag, '中央SW');
  assert.equal(p5Sw.topText, '閉');
  const p5Galv = pure.formatBranchDetailLabel(
    { id: 7, kind: pure.KIND_AMMETER, valueA: 0, valueB: 0, closed: true, editable: false, hasSwitch: false },
    { id: 7, i: 0.0, v: 0, p: 0 }, telOk, topoP5NoNodes, {}, { expanded: false }
  );
  assert.equal(p5Galv.topTag, '中央 G');
  assert.equal(p5Galv.topText, '0.00A');

  // Preset 7: 通常時は左 E1 / 右 E2、充電中は '充電' が優先されること
  const topoP7 = {
    valid: true,
    presetId: 7,
    branches: [
      { id: 0, kind: pure.KIND_VSOURCE, valueA: 6.0, valueB: 0, closed: true, editable: true, hasSwitch: false },
      { id: 4, kind: pure.KIND_VSOURCE, valueA: 3.0, valueB: 0, closed: true, editable: true, hasSwitch: false },
    ],
  };
  const telP7Charge = {
    valid: true,
    status: pure.STATUS_OK,
    totalSupplyW: 3.6,
    totalLoadW: 3.6,
    eqResistanceOhm: -1,
    nodes: [{ id: 0, v: 0 }],
    branches: [
      { id: 0, i: -0.4, v: 6.0, p: 0 },
      null,
      null,
      null,
      { id: 4, i: 0.2, v: 3.0, p: 0 },
    ],
  };
  const p7E1 = pure.formatBranchDetailLabel(topoP7.branches[0], telP7Charge.branches[0], telP7Charge, topoP7, {}, { expanded: true });
  const p7E2Chg = pure.formatBranchDetailLabel(topoP7.branches[1], telP7Charge.branches[4], telP7Charge, topoP7, {}, { expanded: true });
  assert.equal(p7E1.topTag, '左 E1');
  assert.equal(p7E2Chg.topTag, '充電', '逆流充電中は topTag が充電優先であること');

  const telP7Dis = Object.assign({}, telP7Charge, {
    branches: [
      { id: 0, i: -0.4, v: 6.0, p: 0 },
      null,
      null,
      null,
      { id: 4, i: -0.1, v: 5.0, p: 0 },
    ],
  });
  const p7E2Dis = pure.formatBranchDetailLabel(topoP7.branches[1], telP7Dis.branches[4], telP7Dis, topoP7, {}, { expanded: true });
  assert.equal(p7E2Dis.topTag, '右 E2', '放電時は topTag が右 E2 になること');
});

test('Stage 3: ホスト UI・FFI 新契約（カメラオフセット / 開閉ピッカー / 達成ロック / 日本語メトリクス / HUD 移設 / 初回納得ラボ起動）', () => {
  // app_set_view_offset 存在ガード付き結線と syncCameraViewOffset
  assert.match(
    templateHtml,
    /typeof\s+wasmExports\.app_set_view_offset\s*===\s*'function'/,
    'app_set_view_offset の存在ガード付き結線があること'
  );
  assert.ok(templateHtml.includes('function syncCameraViewOffset()'), 'syncCameraViewOffset() が定義されていること');

  // 中学／高校区分付き開閉ピッカー
  for (const id of ['btn-guided-picker', 'btn-mission-picker', 'guided-clear-badge', 'guided-meter-line']) {
    assert.ok(templateHtml.includes(`id="${id}"`), `新 UX DOM ID #${id} が存在すること`);
  }
  assert.ok(templateHtml.includes('中学（基礎）') && templateHtml.includes('高校（発展）'), 'ピッカーに中学（基礎）・高校（発展）区分があること');

  // 納得ラボの未達成時 #btn-guided-next disabled ロック
  assert.ok(templateHtml.includes('btnGuidedNext.disabled = !guidedStepDone;'), '未達成時に #btn-guided-next が disabled ロックされること');
  assert.match(templateHtml, /btnGuidedNext\.addEventListener\('click',\s*\(\)\s*=>\s*\{\s*if\s*\(!guidedStepDone\)\s*return;/, '未達成時のクリック進行ガードがあること');

  // 下部ドックの日本語メトリクス（電圧 / 全体抵抗 / 電力）と課題中の #preset-select disabled ロック
  assert.match(templateHtml, /<span class="metric-k">電圧<\/span>/, '下部ドックに「電圧」メトリクスがあること');
  assert.match(templateHtml, /<span class="metric-k">全体抵抗<\/span>/, '下部ドックに「全体抵抗」メトリクスがあること');
  assert.match(templateHtml, /<span class="metric-k">電力<\/span>/, '下部ドックに「電力」メトリクスがあること');
  assert.ok(templateHtml.includes("presetSelect.disabled = next !== 'lab';"), 'guided/mission モード中は #preset-select が disabled ロックされること');

  // #btn-diag が .top-bar から外され、#inspector-drawer 内に移設されていること
  const topBarMatch = /<header class="top-bar">([\s\S]*?)<\/header>/.exec(templateHtml);
  const drawerMatch = /<aside id="inspector-drawer"[\s\S]*?<\/aside>/.exec(templateHtml);
  assert.ok(topBarMatch && drawerMatch, '.top-bar と #inspector-drawer が存在すること');
  assert.equal(topBarMatch[1].includes('id="btn-diag"'), false, '.top-bar 内に #btn-diag が残っていないこと');
  assert.ok(drawerMatch[0].includes('id="btn-diag"'), '#inspector-drawer 内に #btn-diag が移設されていること');

  // 初回未完走時の納得ラボ自動起動分岐と ?diag=1 対応
  assert.ok(
    templateHtml.includes('progressState.completedChapters.length < curriculum.GUIDED_CHAPTERS.length'),
    '未完走時の初回納得ラボ自動起動判定があること'
  );
  assert.ok(templateHtml.includes('startGuidedChapter(firstIdx, 0);'), '最初の未完了章から自動開始する処理があること');
  assert.ok(templateHtml.includes("urlParams.get('diag') === '1'"), '?diag=1 クエリで診断 HUD を開く分岐があること');
});
