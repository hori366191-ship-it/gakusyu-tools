'use strict';

// app21（木製立体 日本地図パズル＆都道府県カルテ）UI 契約＆純粋ロジック オフライン回帰テスト

const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const vm = require('node:vm');

const REPO_ROOT = path.resolve(__dirname, '..', '..');
const TEMPLATE_PATH = path.join(REPO_ROOT, 'site-src', 'app21', 'web', 'template.html');
const BUILD_SCRIPT_PATH = path.join(REPO_ROOT, 'site-src', 'app21', 'tools', 'build_single.sh');
const PREF_CARDS_PATH = path.join(REPO_ROOT, 'site-src', 'app21', 'data', 'pref_cards.json');
const FAVICON_PATH = path.join(REPO_ROOT, 'site', 'app21', 'favicon.svg');

const templateHtml = fs.readFileSync(TEMPLATE_PATH, 'utf8');
const buildScriptText = fs.readFileSync(BUILD_SCRIPT_PATH, 'utf8');
const prefCardsJsonText = fs.readFileSync(PREF_CARDS_PATH, 'utf8');
const prefCardsObj = JSON.parse(prefCardsJsonText);
const faviconSvg = fs.readFileSync(FAVICON_PATH, 'utf8');

// テンプレート内の純粋ロジック <script id="app21-pure-logic"> を抽出して評価する
function loadPureLogic(html) {
  const m = /<script\s+id="app21-pure-logic">([\s\S]*?)<\/script>/i.exec(html);
  assert.ok(m, 'template.html に <script id="app21-pure-logic"> が存在すること');
  const host = {};
  const fn = new Function('globalThis', 'window', m[1]);
  fn(host, host);
  assert.ok(host.__app21Pure, '評価後に __app21Pure が登録されること');
  return host.__app21Pure;
}

const pure = loadPureLogic(templateHtml);
const injectedTemplateHtml = templateHtml.replace('/* __PREF_CARDS_JSON__ */', prefCardsJsonText);
const pureWithCards = loadPureLogic(injectedTemplateHtml);

test('template.html の PWA <head> メタタグと pwa-install.js 単一読み込み契約', () => {
  assert.ok(templateHtml.includes('href="../pwa/app21/manifest.webmanifest"'), 'manifest リンク必須');
  assert.ok(templateHtml.includes('href="../pwa/icons/app21-180.png"'), 'apple-touch-icon リンク必須');
  assert.ok(templateHtml.includes('href="./favicon.svg"'), 'favicon.svg リンク必須');

  const pwaInstallMatches = templateHtml.match(/<script\s+defer\s+src="\.\.\/shared\/pwa-install\.js"><\/script>/g) || [];
  assert.equal(pwaInstallMatches.length, 1, 'pwa-install.js defer 読み込みがちょうど 1 回であること');
  assert.equal(templateHtml.includes('serviceWorker'), false, 'Service Worker を登録しないこと');
});

test('template.html の CSS 契約（canvas 限定タッチガード・is-mobile/is-low-tier backdrop-filter 無効化）', () => {
  const canvasRuleMatch = /canvas#gl\s*\{([^}]*)\}/.exec(templateHtml);
  assert.ok(canvasRuleMatch, 'canvas#gl ルールが存在すること');
  const canvasCss = canvasRuleMatch[1];
  assert.match(canvasCss, /touch-action:\s*none;/);
  assert.match(canvasCss, /user-select:\s*none;/);
  assert.match(canvasCss, /-webkit-user-select:\s*none;/);
  assert.match(canvasCss, /-webkit-touch-callout:\s*none;/);
  assert.match(canvasCss, /-webkit-tap-highlight-color:\s*transparent;/);

  const bodyRuleMatch = /html,\s*body\s*\{([^}]*)\}/.exec(templateHtml);
  assert.ok(bodyRuleMatch, 'html, body ルールが存在すること');
  assert.equal(/-webkit-touch-callout/.test(bodyRuleMatch[1]), false, 'html, body に -webkit-touch-callout を漏らさないこと');

  assert.match(templateHtml, /html\.is-mobile[\s\S]*?backdrop-filter:\s*none;/);
  assert.match(templateHtml, /html\.is-mobile[\s\S]*?-webkit-backdrop-filter:\s*none;/);
  assert.match(templateHtml, /html\.is-low-tier[\s\S]*?backdrop-filter:\s*none;/);
  assert.match(templateHtml, /html\.is-low-tier[\s\S]*?-webkit-backdrop-filter:\s*none;/);
  assert.match(templateHtml, /@media\s*\(pointer:\s*coarse\)[\s\S]*?backdrop-filter:\s*none;/);
});

test('template.html のプレースホルダー・共通ホスト 4 モジュール結線・ジャイロ非同梱・FFI 契約', () => {
  assert.ok(templateHtml.includes('/* __BLOOD3D_HOST_JS__ */'), '/* __BLOOD3D_HOST_JS__ */ 必須');
  assert.ok(templateHtml.includes('/* __PREF_CARDS_JSON__ */'), '/* __PREF_CARDS_JSON__ */ 必須');
  assert.ok(templateHtml.includes('__WASM_BASE64__'), '__WASM_BASE64__ 必須');

  // 共通ホスト 4 モジュールのみ結線し、ジャイロは非同梱
  assert.ok(templateHtml.includes('Blood3DHost.drs'), 'Blood3DHost.drs 必須');
  assert.ok(templateHtml.includes('Blood3DHost.webgl'), 'Blood3DHost.webgl 必須');
  assert.ok(templateHtml.includes('Blood3DHost.audio'), 'Blood3DHost.audio 必須');
  assert.ok(templateHtml.includes('Blood3DHost.diag'), 'Blood3DHost.diag 必須');
  assert.equal(/Blood3DHost\.gyro|gyro-bridge|DeviceOrientationEvent/.test(templateHtml), false, 'ジャイロ非同梱であること');

  // 入力ガード・共有端末保護・全画面フォールバック・テストフック
  assert.ok(templateHtml.includes('attachCanvasInputGuard'), 'attachCanvasInputGuard 必須');
  assert.ok(templateHtml.includes('shouldIgnoreCanvasPointerDown'), 'shouldIgnoreCanvasPointerDown 必須');
  assert.ok(templateHtml.includes('gakusyu-app21-progress-v1'), '進捗キー gakusyu-app21-progress-v1 必須');
  assert.ok(templateHtml.includes('gakusyu-app21-perf-v1'), 'DRS キャッシュキー gakusyu-app21-perf-v1 必須');
  assert.match(templateHtml, /storageEnabled:\s*!isSharedDevice/, '?shared=1 で storageEnabled: false 必須');
  assert.ok(templateHtml.includes("requestFullscreen({ navigationUI: 'hide' })"), 'Fullscreen navigationUI hide 必須');
  assert.ok(templateHtml.includes('instanceof TypeError'), 'Fullscreen TypeError フォールバック必須');
  assert.ok(templateHtml.includes('window.__appTest'), 'window.__appTest 公開必須');
  assert.ok(templateHtml.includes('wrapAppTestMethods'), 'wrapAppTestMethods 連携必須');

  // 共通 FFI v1 + app21 固有 FFI シンボル確認
  const requiredFfi = [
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
    'app_start_course',
    'app_start_custom_mask',
    'app_set_board_style',
    'app_pan_to_pref',
    'app_pan_to_norm',
    'app_select_tray_slot',
    'app_focus_pref',
    'app_pointer',
    'app_read_state',
    'app_read_pref_anchors',
  ];
  for (const sym of requiredFfi) {
    assert.ok(templateHtml.includes(sym), `FFI シンボル ${sym} が template.html に存在すること`);
  }
});

test('盤面スタイル 2 種統一・右上ボタン／ミニマップ／トースト完全撤去・モバイルタイマー常時表示契約', () => {
  // 盤面スタイルは 0: 無垢寄木, 1: 地形レリーフ の 2 種のみ
  assert.equal(pure.BOARD_STYLES.length, 2);
  assert.deepEqual(pure.BOARD_STYLES[0], { id: 0, label: '無垢寄木' });
  assert.deepEqual(pure.BOARD_STYLES[1], { id: 1, label: '地形レリーフ' });
  assert.equal(pure.createDefaultProgress().boardStyle, 0);
  assert.equal(templateHtml.includes('地方木目'), false, '廃止された「地方木目」表記が残らないこと');

  const styleOpts = Array.from(templateHtml.matchAll(/data-style-opt="([^"]+)"/g)).map((m) => m[1]);
  assert.deepEqual(styleOpts, ['0', '1'], 'コース選択ダイアログのスタイルボタンは 0, 1 の 2 つのみ');
  assert.match(templateHtml, /name:\s*'relief_style'[\s\S]*?style:\s*1\b/, 'runBench relief_style は style: 1');

  // 右上ツールバーからヒント／スタイル切替ボタン撤去、ミニマップ・嵌合トースト完全撤去
  assert.equal(templateHtml.includes('id="btn-hint-mode"'), false, '#btn-hint-mode 撤去');
  assert.equal(templateHtml.includes('id="btn-board-style"'), false, '#btn-board-style 撤去');
  assert.equal(templateHtml.includes('id="mini-radar"'), false, '#mini-radar 撤去');
  assert.equal(templateHtml.includes('findNearestRadarPref'), false, 'findNearestRadarPref 撤去');
  assert.equal(templateHtml.includes('__RADAR_POINTS_JSON__'), false, '__RADAR_POINTS_JSON__ 撤去');
  assert.equal(templateHtml.includes('radarOpen'), false, 'radarOpen 永続化撤去');
  assert.equal(templateHtml.includes('id="snap-toast"'), false, '#snap-toast 撤去');
  assert.equal(templateHtml.includes('showSnapToast'), false, 'showSnapToast 撤去');

  // app_pan_to_pref / app_pan_to_norm の __appTest ラッパーは維持
  assert.match(templateHtml, /panToPref\(code\)\s*\{/);
  assert.match(templateHtml, /panToNorm\(nx,\s*nz\)\s*\{/);

  // build_single.sh の __RADAR_POINTS_JSON__ 整理＆LF 改行維持
  assert.equal(buildScriptText.includes('__RADAR_POINTS_JSON__'), false, 'build_single.sh のレーダー注入削除');
  assert.equal(buildScriptText.includes('\r'), false, 'build_single.sh は LF 改行を維持すること');

  // モバイル幅で .course-pill-timer を非表示にしないこと
  const mobileMediaMatch = /@media\s*\(max-width:\s*640px\)\s*\{([\s\S]*?)\n  \}/.exec(templateHtml);
  assert.ok(mobileMediaMatch, '@media (max-width: 640px) ルールが存在すること');
  assert.equal(
    /\.course-pill-timer\s*\{[^}]*display:\s*none/.test(mobileMediaMatch[1]),
    false,
    'スマホ幅で .course-pill-timer を display: none にしないこと'
  );
});

test('起動時コース選択ダイアログ・音色13種＆試聴パレット・案Aクリアドック・袋文字県名ラベル・iPad 音声解禁契約', () => {
  // 音声合成 13 種・workerTimeoutMs: 12000・スタート音選択再生＆ゴール音リマップ
  assert.match(templateHtml, /totalSounds:\s*13\b/, 'createAudioBridge の totalSounds は 13 であること');
  assert.match(templateHtml, /workerTimeoutMs:\s*12000\b/, 'createAudioBridge の workerTimeoutMs は 12000 であること');
  assert.ok(templateHtml.includes('audio.playSfx(selectedStartSoundId, 0.88, 0.0, 1.0)'), '選択中スタート音 ID を再生すること');
  assert.ok(templateHtml.includes('pure.remapWasmSfxId(id, selectedGoalSoundId)'), 'WASM ゴール音をリマップすること');
  assert.ok(templateHtml.includes('id="btn-sound-lab"'), '#btn-sound-lab トグルボタン必須');
  assert.ok(templateHtml.includes('id="sound-lab-popover"'), '#sound-lab-popover 試聴パレット必須');
  const startSoundBtns = Array.from(templateHtml.matchAll(/data-sound-kind="start"\s+data-sound-id="(\d+)"/g)).map((m) => Number(m[1]));
  const goalSoundBtns = Array.from(templateHtml.matchAll(/data-sound-kind="goal"\s+data-sound-id="(\d+)"/g)).map((m) => Number(m[1]));
  assert.deepEqual(startSoundBtns, [6, 7, 8, 9], 'スタート音試聴ボタンは 6, 7, 8, 9 の 4 種');
  assert.deepEqual(goalSoundBtns, [5, 10, 11, 12], 'ゴール音試聴ボタンは 5, 10, 11, 12 の 4 種');

  assert.ok(templateHtml.includes("openCourseSheet('courses')"), '通常起動時にコース選択ダイアログを開くこと');
  assert.ok(templateHtml.includes('btnSheetClose.hidden = !gameStarted'), '未開始時は閉じるボタンを隠すこと');

  // クリアドック（案 A：#btn-clear-next 廃止・#btn-clear-courses 常設・暗幕なし・900ms ディレイ）
  assert.equal(templateHtml.includes('btn-clear-next'), false, '#btn-clear-next が完全に削除されていること');
  assert.ok(templateHtml.includes('id="btn-clear-courses"'), '#btn-clear-courses が存在すること');
  assert.match(templateHtml, /id="clear-modal"\s+class="clear-dock-wrap"/, '#clear-modal は .sheet-backdrop ではなく .clear-dock-wrap であること');
  assert.match(templateHtml, /\.clear-dock-wrap\s*\{[^}]*pointer-events:\s*none;[^}]*background:\s*transparent;/, 'クリアドック外側は暗幕なし＆透過クリック可能であること');
  assert.match(templateHtml, /\.clear-dock\s*\{[^}]*pointer-events:\s*auto;/, 'クリアドック本体のみポインタ操作可能であること');
  assert.match(templateHtml, /CLEAR_DOCK_DELAY_MS\s*=\s*900\b/, 'クリア余韻ディレイが 900ms であること');
  assert.ok(templateHtml.includes('cancelClearDockTimer()'), 'ディレイ予約のキャンセル関数があること');

  // 手元 3 スロットトレイラベル（上側配置・大型化・省略廃止）
  const traySlotLabelMatches = templateHtml.match(/class="tray-slot-label\b/g) || [];
  assert.equal(traySlotLabelMatches.length, 3, '.tray-slot-label が 3 スロット存在すること');
  const trayLabelRuleMatch = /\.tray-slot-label\s*\{([^}]*)\}/.exec(templateHtml);
  assert.ok(trayLabelRuleMatch, '.tray-slot-label ルールが存在すること');
  assert.match(trayLabelRuleMatch[1], /transform:\s*translate\(-50%,\s*calc\(-100%\s*-\s*6px\)\)/, 'トレイ上側配置の transform 必須');
  assert.equal(/text-overflow:\s*ellipsis/.test(trayLabelRuleMatch[1]), false, '.tray-slot-label で省略記号を使わないこと');
  const trayReverseRuleMatch = /\.tray-slot-label\.is-reverse\s*\{([^}]*)\}/.exec(templateHtml);
  assert.ok(trayReverseRuleMatch, '.tray-slot-label.is-reverse ルールが存在すること');
  assert.match(trayReverseRuleMatch[1], /white-space:\s*pre-line;/, 'reverse モードは 2 行全文表示であること');
  assert.equal(/text-overflow:\s*ellipsis/.test(trayReverseRuleMatch[1]), false, 'reverse モードで省略記号を使わないこと');

  // 県名重ね表示レイヤー契約（袋文字アウトライン・クリアドック開時維持・カルテ z-index 優先・backdrop-filter 不使用）
  assert.ok(templateHtml.includes('id="board-pref-labels"'), '#board-pref-labels コンテナ必須');
  assert.match(templateHtml, /\.board-pref-labels\s*\{[^}]*pointer-events:\s*none;/);
  assert.match(templateHtml, /\.board-pref-labels\s*\{[^}]*z-index:\s*12;/);
  assert.match(templateHtml, /\.board-pref-labels\.is-hidden\s*\{[^}]*opacity:\s*0;[^}]*visibility:\s*hidden;/);
  const boardLabelRuleMatch = /\.board-pref-label\s*\{([^}]*)\}/.exec(templateHtml);
  assert.ok(boardLabelRuleMatch, '.board-pref-label ルールが存在すること');
  assert.match(boardLabelRuleMatch[1], /paint-order:\s*stroke\s+fill;/, '.board-pref-label に paint-order: stroke fill 必須');
  assert.match(boardLabelRuleMatch[1], /-webkit-text-stroke:\s*3\.2px\b/, '.board-pref-label に袋文字アウトライン必須');
  const prefCardZMatch = /\.pref-card\s*\{[^}]*z-index:\s*(\d+);/.exec(templateHtml);
  const clearDockZMatch = /\.clear-dock-wrap\s*\{[^}]*z-index:\s*(\d+);/.exec(templateHtml);
  assert.ok(prefCardZMatch && Number(prefCardZMatch[1]) > 12, '#pref-card の z-index が #board-pref-labels(12) より上であること');
  assert.ok(
    prefCardZMatch && clearDockZMatch && Number(prefCardZMatch[1]) > Number(clearDockZMatch[1]),
    '#pref-card の z-index がクリアドックより上であること'
  );
  assert.equal(/\.board-pref-label[^{]*\{[^}]*backdrop-filter/i.test(templateHtml), false, '県名ラベルに backdrop-filter を使わないこと');
  assert.match(templateHtml, /typeof\s+wasmExports\.app_read_pref_anchors\s*===\s*'function'/);
  assert.match(templateHtml, /pure\.shouldHideBoardLabels\(\{\s*sheetOpen,\s*clearModalOpen\s*\}\)/);
  assert.match(templateHtml, /getBoardLabelsState\(\)\s*\{/);

  // iPad 音声解禁契約（ensureAudioIfNeeded + pointerup + touchend passive + click ガード前実行）
  assert.match(templateHtml, /function\s+ensureAudioIfNeeded\s*\(\)\s*\{/);
  assert.match(
    templateHtml,
    /canvas\.addEventListener\(\s*'pointerup'[\s\S]*?ensureAudioIfNeeded\(\)/,
    'canvas pointerup で ensureAudioIfNeeded() を呼ぶこと'
  );
  assert.match(
    templateHtml,
    /canvas\.addEventListener\(\s*'touchend'[\s\S]*?ensureAudioIfNeeded\(\)[\s\S]*?\{\s*passive:\s*true\s*\}/,
    'canvas touchend ({ passive: true }) で ensureAudioIfNeeded() を呼ぶこと'
  );
  const clickMatch = /canvas\.addEventListener\(\s*'click'\s*,\s*\(e\)\s*=>\s*\{([\s\S]*?)\n  \}\);/.exec(templateHtml);
  assert.ok(clickMatch, 'canvas click ハンドラが存在すること');
  const clickBody = clickMatch[1];
  const idxEnsure = clickBody.indexOf('ensureAudioIfNeeded()');
  const idxGuard = clickBody.indexOf('(performance.now() - lastPointerUpTs) < 400');
  assert.ok(idxEnsure >= 0 && idxGuard >= 0 && idxEnsure < idxGuard, 'click ハンドラで 400ms ガードより前に ensureAudioIfNeeded() を実行すること');
});

test('スタート音4種・ゴール音4種の候補定義・サニタイズ・WASM ゴール音リマップ', () => {
  assert.equal(pure.TOTAL_SOUNDS, 13);
  assert.equal(pure.DEFAULT_START_SOUND_ID, 6);
  assert.equal(pure.DEFAULT_GOAL_SOUND_ID, 5);
  assert.deepEqual(pure.START_SOUND_OPTIONS.map((o) => o.id), [6, 7, 8, 9]);
  assert.deepEqual(pure.GOAL_SOUND_OPTIONS.map((o) => o.id), [5, 10, 11, 12]);

  // サニタイズ
  for (const id of [6, 7, 8, 9]) assert.equal(pure.sanitizeStartSoundId(id), id);
  assert.equal(pure.sanitizeStartSoundId(5), 6);
  assert.equal(pure.sanitizeStartSoundId(99), 6);
  assert.equal(pure.sanitizeStartSoundId('bad'), 6);

  for (const id of [5, 10, 11, 12]) assert.equal(pure.sanitizeGoalSoundId(id), id);
  assert.equal(pure.sanitizeGoalSoundId(6), 5);
  assert.equal(pure.sanitizeGoalSoundId(-1), 5);
  assert.equal(pure.sanitizeGoalSoundId(null), 5);

  // WASM からの soundId === 5 のみ選択中ゴール音へリマップ、他 SFX は素通し
  assert.equal(pure.remapWasmSfxId(5, 5), 5);
  assert.equal(pure.remapWasmSfxId(5, 10), 10);
  assert.equal(pure.remapWasmSfxId(5, 11), 11);
  assert.equal(pure.remapWasmSfxId(5, 12), 12);
  assert.equal(pure.remapWasmSfxId(5, 999), 5);
  assert.equal(pure.remapWasmSfxId(0, 11), 0);
  assert.equal(pure.remapWasmSfxId(1, 12), 1);
  assert.equal(pure.remapWasmSfxId(4, 10), 4);
  assert.equal(pure.remapWasmSfxId(6, 12), 6);
});

test('template.html の各 <script> が未置換時・pref_cards.json 注入時の双方で構文エラー無し', () => {
  for (const [label, html] of [['未置換', templateHtml], ['JSON注入済', injectedTemplateHtml]]) {
    const scriptRegex = /<script\b[^>]*>([\s\S]*?)<\/script>/gi;
    let match;
    let inlineCount = 0;
    while ((match = scriptRegex.exec(html)) !== null) {
      const body = match[1].trim();
      if (!body) continue;
      inlineCount++;
      assert.equal(body.toLowerCase().includes('</script'), false, `${label} script #${inlineCount} に </script 混入なし`);
      assert.doesNotThrow(
        () => new vm.Script(body, { filename: `app21-${label}-${inlineCount}.js` }),
        `${label} script #${inlineCount} の JS 構文が妥当であること`
      );
    }
    assert.ok(inlineCount >= 3, `${label}: 3 つ以上のインライン script ブロックがあること`);
  }

  // pref_cards.json 注入後に 47 都道府県すべてが正規化読み込みできること
  const normalized = pureWithCards.normalizePrefCardsData(pureWithCards.getEmbeddedPrefCardsRaw());
  assert.equal(normalized.prefList.length, 47);
  assert.equal(normalized.prefsByCode[1].name, '北海道');
  assert.equal(normalized.prefsByCode[47].name, '沖縄県');
});

test('47bit マスクエンコード／デコードの往復と境界値検証', () => {
  // 全 47 県フルセット
  const all47 = Array.from({ length: 47 }, (_, i) => i + 1);
  const fullMask = pure.encodePrefMask(all47);
  assert.equal(fullMask.lo32, 0xffffffff);
  assert.equal(fullMask.hi32, 0x7fff);
  assert.deepEqual(pure.decodePrefMask(fullMask.lo32, fullMask.hi32), all47);
  assert.equal(pure.countMaskBits(fullMask.lo32, fullMask.hi32), 47);

  // 境界ビット（1, 32 は lo32 の両端、33, 47 は hi32 の両端）＋無効値・重複無視
  const boundary = pure.encodePrefMask([0, -5, 1, 32, 32, 33, 47, 48, 99, NaN]);
  assert.equal(boundary.lo32, ((1 << 0) | (1 << 31)) >>> 0);
  assert.equal(boundary.hi32, ((1 << 0) | (1 << 14)) >>> 0);
  assert.deepEqual(pure.decodePrefMask(boundary.lo32, boundary.hi32), [1, 32, 33, 47]);

  assert.equal(pure.hasPrefInMask(boundary.lo32, boundary.hi32, 1), true);
  assert.equal(pure.hasPrefInMask(boundary.lo32, boundary.hi32, 2), false);
  assert.equal(pure.hasPrefInMask(boundary.lo32, boundary.hi32, 32), true);
  assert.equal(pure.hasPrefInMask(boundary.lo32, boundary.hi32, 33), true);
  assert.equal(pure.hasPrefInMask(boundary.lo32, boundary.hi32, 47), true);
  assert.equal(pure.hasPrefInMask(boundary.lo32, boundary.hi32, 48), false);
  assert.equal(pure.hasPrefInMask(boundary.lo32, boundary.hi32, 0), false);

  // hi32 の上位 15bit 以降にゴミが混入しても 47 県以内へマスクされること
  assert.deepEqual(pure.decodePrefMask(0, 0xffff8000), []);
});

test('buildWeakMask の苦手抽出と履歴 0 件時の県名不一致 19 都道県フォールバック', () => {
  const prefList = pure.normalizePrefCardsData(prefCardsObj).prefList;
  const expectedDiffers = prefList.filter((p) => p.capitalDiffers).map((p) => p.code);
  assert.equal(expectedDiffers.length, 19, 'pref_cards.json の県名不一致都道県は 19 件であること');

  // 履歴 0 件: prefList 指定あり
  const emptyProgress = pure.createDefaultProgress();
  const fallbackWithList = pure.buildWeakMask(emptyProgress, prefList, 12);
  assert.equal(fallbackWithList.isDefaultCapitalDiffers, true);
  assert.deepEqual(fallbackWithList.codes, expectedDiffers);
  assert.deepEqual(pure.decodePrefMask(fallbackWithList.lo32, fallbackWithList.hi32), expectedDiffers);

  // 履歴 0 件: prefList 省略時でも組み込み 19 都道県と完全一致
  const fallbackNoList = pure.buildWeakMask(emptyProgress, [], 12);
  assert.equal(fallbackNoList.isDefaultCapitalDiffers, true);
  assert.deepEqual(fallbackNoList.codes, expectedDiffers);

  // 苦手履歴あり: スコア（mistakes*3 + hesitations）降順＋上限 maxCount 適用
  const progressWithMistakes = pure.migrateProgress({
    prefs: {
      '8': { correct: 1, mistakes: 2, hesitations: 0 },   // score 6
      '21': { correct: 0, mistakes: 4, hesitations: 1 },  // score 13
      '37': { correct: 3, mistakes: 1, hesitations: 2 },  // score 5
      '47': { correct: 0, mistakes: 0, hesitations: 4 },  // score 4
      '13': { correct: 5, mistakes: 0, hesitations: 0 },  // score 0 (除外)
    },
  });
  const weakTop3 = pure.buildWeakMask(progressWithMistakes, prefList, 3);
  assert.equal(weakTop3.isDefaultCapitalDiffers, false);
  // 21(13), 8(6), 37(5) の 3 件が選ばれ、昇順デコードで [8, 21, 37]
  assert.deepEqual(weakTop3.codes, [8, 21, 37]);
  assert.deepEqual(pure.decodePrefMask(weakTop3.lo32, weakTop3.hi32), [8, 21, 37]);
});

test('formatTraySlotLabel がヒントモード別に正しい表示モデルと 2 行全文分割を返す', () => {
  const normalized = pure.normalizePrefCardsData(prefCardsObj);
  const byCode = normalized.prefsByCode;
  const ibaraki = byCode[8];
  const gifu = byCode[21];
  const saga = byCode[41];

  // 空スロット
  assert.deepEqual(pure.formatTraySlotLabel(null, 'name'), {
    text: '',
    lines: [],
    muted: false,
    empty: true,
    isReverse: false,
  });

  // 県名つき
  assert.deepEqual(pure.formatTraySlotLabel(gifu, 'name'), {
    text: '岐阜県',
    lines: ['岐阜県'],
    muted: false,
    empty: false,
    isReverse: false,
  });

  // シルエットのみ
  assert.deepEqual(pure.formatTraySlotLabel(gifu, 'silhouette'), {
    text: '?',
    lines: ['?'],
    muted: true,
    empty: false,
    isReverse: false,
  });

  // 県庁・特色逆引き（／ 区切りで省略なし 2 行全文表示）
  const rev = pure.formatTraySlotLabel(ibaraki, 'reverse');
  assert.equal(rev.empty, false);
  assert.equal(rev.muted, false);
  assert.equal(rev.isReverse, true);
  assert.equal(rev.text, ibaraki.reverseHint);
  assert.deepEqual(rev.lines, ['県庁：水戸市', '霞ヶ浦・れんこん日本一']);

  const sagaRev = pure.formatTraySlotLabel(saga, 'reverse');
  assert.deepEqual(sagaRev.lines, ['有明海の干潟とクリーク', '有田焼・吉野ヶ里遺跡']);

  // 全 47 県の reverseHint が 2 行に分割され、1 文字も省略されないこと
  for (const card of normalized.prefList) {
    const model = pure.formatTraySlotLabel(card, 'reverse');
    assert.equal(model.isReverse, true);
    assert.equal(model.lines.length, 2, `code=${card.code} (${card.name}) が 2 行分割されること`);
    assert.equal(model.lines.join(' ／ '), card.reverseHint, `code=${card.code} の 2 行結合が原文と完全一致すること`);
    assert.equal(model.lines.some((s) => s.includes('…') || s.includes('...')), false, `code=${card.code} に省略記号がないこと`);
  }

  // reverseHint 欠損時は県庁所在地へフォールバック
  const noHint = pure.formatTraySlotLabel({ code: 13, name: '東京都', capital: '新宿区', reverseHint: '' }, 'reverse');
  assert.equal(noHint.text, '県庁：新宿区');
  assert.deepEqual(noHint.lines, ['県庁：新宿区']);
});

test('decodeEventPayload と parseStatePacket のビット展開・境界値処理', () => {
  // payload = (seq << 8) | (pref_code & 0xFF)
  const payload = ((42 << 8) | 27) >>> 0;
  assert.deepEqual(pure.decodeEventPayload(payload), { seq: 42, prefCode: 27 });

  // 大きな seq（符号ビット到達）でも符号なしデコード
  const bigPayload = ((0x00ffffff << 8) | 47) >>> 0;
  assert.deepEqual(pure.decodeEventPayload(bigPayload), { seq: 0x00ffffff, prefCode: 47 });

  // 正常な 16 u32 パケット
  const u32 = new Uint32Array([
    0x00000003, // placed_lo32 (1, 2)
    0x00004000, // placed_hi32 (47)
    0xffffffff, // target_lo32
    0x00007fff, // target_hi32
    8, 21, 99,  // tray slots (99 は範囲外なので 0 へサニタイズ)
    0xffffffff, // active_slot 未選択
    44,         // remaining_count
    3,          // mistake_count
    4,          // last_event_kind (card_tapped)
    ((7 << 8) | 13) >>> 0, // last_event_payload (seq=7, pref=13)
    32768,      // cam_norm_x_q16 (~0.5)
    65535,      // cam_norm_z_q16 (1.0)
    16384,      // view_span_x_q16 (~0.25)
    0,          // view_span_z_q16 (最小 0.04 へクランプ)
  ]);
  const st = pure.parseStatePacket(u32);
  assert.equal(st.valid, true);
  assert.deepEqual(pure.decodePrefMask(st.placedLo32, st.placedHi32), [1, 2, 47]);
  assert.deepEqual(st.traySlots, [8, 21, 0]);
  assert.equal(st.activeSlot, -1);
  assert.equal(st.remainingCount, 44);
  assert.equal(st.mistakeCount, 3);
  assert.equal(st.lastEventKind, 4);
  assert.equal(st.lastEventSeq, 7);
  assert.equal(st.lastEventPrefCode, 13);
  assert.ok(Math.abs(st.camNormX - 0.5) < 0.001);
  assert.equal(st.camNormZ, 1);
  assert.ok(Math.abs(st.viewSpanX - 0.25) < 0.001);
  assert.equal(st.viewSpanZ, 0.04);

  // アクティブスロット 1 指定時
  u32[7] = 1;
  assert.equal(pure.parseStatePacket(u32).activeSlot, 1);

  // 長さ不足・null は安全に valid: false
  assert.equal(pure.parseStatePacket(null).valid, false);
  assert.equal(pure.parseStatePacket(new Uint32Array(15)).valid, false);
});

test('?shared=1（storageEnabled: false）時は localStorage へ一切アクセスしない', () => {
  const calls = [];
  const spyStorage = {
    getItem(k) { calls.push(['get', k]); return null; },
    setItem(k, v) { calls.push(['set', k, v]); },
    removeItem(k) { calls.push(['remove', k]); },
  };

  const sharedStore = pure.createProgressStore(spyStorage, { storageEnabled: false });
  assert.equal(sharedStore.isStorageEnabled(), false);

  const initial = sharedStore.load();
  assert.equal(initial.schemaVersion, 3);
  assert.equal(initial.hintMode, 'name');
  assert.equal(initial.boardStyle, 0);

  initial.hintMode = 'reverse';
  initial.boardStyle = 1;
  initial.prefs['13'] = { correct: 2, mistakes: 1, hesitations: 0, noHintCleared: true };
  assert.equal(sharedStore.save(initial), false);

  // メモリ内セッションには保持されていること
  const reloaded = sharedStore.load();
  assert.equal(reloaded.hintMode, 'reverse');
  assert.equal(reloaded.boardStyle, 1);
  assert.equal(reloaded.prefs['13'].correct, 2);

  assert.equal(sharedStore.reset(), false);
  assert.equal(sharedStore.load().hintMode, 'name');
  assert.equal(calls.length, 0, '共有端末モードでは storage の全メソッド呼出が 0 回であること');
});

test('schemaVersion: 2 の出題モード別記録分離・旧 v1 後方互換マイグレーション・通常永続化往復', () => {
  // 破損 JSON や不正スキーマを安全に回復
  const backing = new Map();
  const mockStorage = {
    getItem: (k) => (backing.has(k) ? backing.get(k) : null),
    setItem: (k, v) => { backing.set(k, String(v)); },
    removeItem: (k) => { backing.delete(k); },
  };

  backing.set(pure.STORAGE_KEY, '{corrupted json');
  const store = pure.createProgressStore(mockStorage, { storageEnabled: true });
  const recovered = store.load();
  assert.equal(recovered.schemaVersion, 3);
  assert.equal(recovered.hintMode, 'name');
  assert.equal(recovered.boardStyle, 0);
  assert.equal('radarOpen' in recovered, false);
  assert.deepEqual(recovered.prefs, {});
  assert.deepEqual(recovered.worldCourses, {});
  assert.deepEqual(recovered.countries, {});

  // 旧 v1 からの後方互換マイグレーション（boardStyle: 2->1, 0|1->0 / 単一 hintsCleared 引継ぎ / 複数・空は name 枠へ）
  const migratedFromV1 = pure.migrateProgress({
    schemaVersion: 1,
    hintMode: 'invalid-mode',
    boardStyle: 2,
    radarOpen: true,
    courses: {
      '0': { bestTimeMs: 45200.4, clears: 2, bestAccuracy: 150, hintsCleared: ['silhouette', 'bogus', 'silhouette'] },
      '1': { bestTimeMs: 31000, clears: 3, bestAccuracy: 95, hintsCleared: ['name', 'reverse'] },
      '2': { bestTimeMs: 28500, clears: 1, bestAccuracy: 100, hintsCleared: ['reverse'] },
      '3': { bestTimeMs: -50, clears: -3, bestAccuracy: NaN },
      '99': { bestTimeMs: 1000, clears: 1 },
    },
    prefs: {
      '1': { correct: 3, mistakes: -2, hesitations: 1.9, noHintCleared: 1 },
      '0': { correct: 99 },
      '48': { correct: 99 },
      'bad': { correct: 10 },
    },
  });
  assert.equal(migratedFromV1.schemaVersion, 3);
  assert.equal(migratedFromV1.hintMode, 'name');
  assert.equal(migratedFromV1.boardStyle, 1, 'v1 の boardStyle=2（地形レリーフ）は v2 の 1 へ移行');
  assert.equal('radarOpen' in migratedFromV1, false);

  // 単一モード（silhouette）→ silhouette 枠のみへ移行
  assert.deepEqual(migratedFromV1.courses['0'].byHint.silhouette, {
    bestTimeMs: 45200,
    clears: 2,
    bestAccuracy: 100,
  });
  assert.deepEqual(migratedFromV1.courses['0'].byHint.name, { bestTimeMs: null, clears: 0, bestAccuracy: 0 });
  assert.deepEqual(migratedFromV1.courses['0'].byHint.reverse, { bestTimeMs: null, clears: 0, bestAccuracy: 0 });

  // 複数モード（name + reverse）→ 安全に name 枠へ引き継ぎ
  assert.deepEqual(migratedFromV1.courses['1'].byHint.name, {
    bestTimeMs: 31000,
    clears: 3,
    bestAccuracy: 95,
  });
  assert.equal(migratedFromV1.courses['1'].byHint.reverse.clears, 0);

  // 単一モード（reverse）→ reverse 枠へ移行
  assert.deepEqual(migratedFromV1.courses['2'].byHint.reverse, {
    bestTimeMs: 28500,
    clears: 1,
    bestAccuracy: 100,
  });

  // 負の値・不正コース ID のサニタイズ
  assert.equal(migratedFromV1.courses['3'].byHint.name.bestTimeMs, null);
  assert.equal(migratedFromV1.courses['3'].byHint.name.clears, 0);
  assert.equal(migratedFromV1.courses['99'], undefined);

  assert.deepEqual(migratedFromV1.prefs['1'], {
    correct: 3,
    mistakes: 0,
    hesitations: 1,
    noHintCleared: true,
  });
  assert.equal(migratedFromV1.prefs['0'], undefined);
  assert.equal(migratedFromV1.prefs['48'], undefined);

  // v1 の boardStyle=0/1 はどちらも v2 の 0（無垢寄木）へ移行
  assert.equal(pure.migrateProgress({ schemaVersion: 1, boardStyle: 0 }).boardStyle, 0);
  assert.equal(pure.migrateProgress({ schemaVersion: 1, boardStyle: 1 }).boardStyle, 0);
  // v2 の boardStyle=1 は維持、不正値 99 は 0 へ
  assert.equal(pure.migrateProgress({ schemaVersion: 2, boardStyle: 1 }).boardStyle, 1);
  assert.equal(pure.migrateProgress({ schemaVersion: 2, boardStyle: 99 }).boardStyle, 0);

  // 出題モード別（name / silhouette / reverse）に完全分離して記録されること
  const v2 = pure.createDefaultProgress();
  const r1 = pure.recordCourseClear(v2, 1, 'name', 42000, 92);
  assert.equal(r1.isBest, true);
  const r2 = pure.recordCourseClear(v2, 1, 'silhouette', 65000, 100);
  assert.equal(r2.isBest, true);
  const r3 = pure.recordCourseClear(v2, 1, 'name', 39000, 88);
  assert.equal(r3.isBest, true);
  const r4 = pure.recordCourseClear(v2, 1, 'name', 50000, 96);
  assert.equal(r4.isBest, false);

  assert.deepEqual(pure.getCourseHintStat(v2, 1, 'name'), {
    bestTimeMs: 39000,
    clears: 3,
    bestAccuracy: 96,
  });
  assert.deepEqual(pure.getCourseHintStat(v2, 1, 'silhouette'), {
    bestTimeMs: 65000,
    clears: 1,
    bestAccuracy: 100,
  });
  assert.deepEqual(pure.getCourseHintStat(v2, 1, 'reverse'), {
    bestTimeMs: null,
    clears: 0,
    bestAccuracy: 0,
  });

  // 通常保存＆再読込往復（音色 ID 永続化含む）
  v2.startSoundId = 8;
  v2.goalSoundId = 11;
  assert.equal(store.save(v2), true);
  const loaded = store.load();
  assert.deepEqual(loaded, v2);
  assert.equal(loaded.startSoundId, 8);
  assert.equal(loaded.goalSoundId, 11);

  // 不正な音色 ID は既定値（スタート 6 / ゴール 5）へ安全サニタイズ
  const sanitizedSound = pure.migrateProgress({ schemaVersion: 2, startSoundId: 99, goalSoundId: 7 });
  assert.equal(sanitizedSound.startSoundId, 6);
  assert.equal(sanitizedSound.goalSoundId, 5);
});

test('補助純粋関数（WASM メモリ配置 prefAnchorsOffset・時間・ノーミス率）', () => {
  const layout = pure.computeWasmAllocLayout(133);
  assert.equal(layout.alignedStateSize, 144);
  assert.equal(layout.statePacketOffset, 144);
  assert.equal(layout.statePacketOffset % 16, 0);
  assert.equal(layout.statePacketBytes, 64);
  assert.equal(layout.prefAnchorsOffset % 16, 0, 'prefAnchorsOffset は 16B アラインであること');
  assert.ok(layout.prefAnchorsOffset >= layout.statePacketOffset + 64, 'statePacket の直後に配置されること');
  assert.equal(layout.prefAnchorsMaxFloats, 216);
  assert.equal(layout.prefAnchorsBytes, 864);
  assert.ok(layout.totalBytes >= layout.prefAnchorsOffset + 864);

  assert.equal(pure.formatElapsedMs(0), '00:00');
  assert.equal(pure.formatElapsedMs(84900), '01:24');
  assert.equal(pure.formatElapsedMs(-1000), '00:00');

  assert.equal(pure.computeNoMissRate(47, 0), 100);
  assert.equal(pure.computeNoMissRate(9, 1), 90);
  assert.equal(pure.computeNoMissRate(0, 0), 100);
});

test('parsePrefAnchors・parseTrayAnchors（153 floats 実投影 / 141 floats フォールバック）・shouldHideBoardLabels・resolveBoardLabelPositions（trayCutoffNy=0.695 / maxOffsetPx 拡大）', () => {
  const byCode = pure.normalizePrefCardsData(prefCardsObj).prefsByCode;

  // parsePrefAnchors: 153 floats パケットでも先頭 47 県（index 0..140）のみを正しくパース
  const f32 = new Float32Array(153);
  // 13: 東京 (visKind=2)
  f32[12 * 3] = 0.50; f32[12 * 3 + 1] = 0.50; f32[12 * 3 + 2] = 2.0;
  // 14: 神奈川 (visKind=1)
  f32[13 * 3] = 0.502; f32[13 * 3 + 1] = 0.504; f32[13 * 3 + 2] = 1.0;
  // 11: 埼玉 (visKind=2)
  f32[10 * 3] = 0.498; f32[10 * 3 + 1] = 0.496; f32[10 * 3 + 2] = 2.0;
  // 12: 千葉 (visKind=0 -> 非表示除外)
  f32[11 * 3] = 0.52; f32[11 * 3 + 1] = 0.51; f32[11 * 3 + 2] = 0.0;
  // 15: 新潟 (トレイ上側ラベル帯 ny=0.702 -> 既定閾値 0.695 で非表示)
  f32[14 * 3] = 0.42; f32[14 * 3 + 1] = 0.702; f32[14 * 3 + 2] = 1.0;
  // 16: 富山 (境界ちょうど ny=0.695 -> 非表示)
  f32[15 * 3] = 0.36; f32[15 * 3 + 1] = 0.695; f32[15 * 3 + 2] = 1.0;
  // 27: 大阪 (通常盤面下端ギリギリ ny=0.67 -> 表示)
  f32[26 * 3] = 0.30; f32[26 * 3 + 1] = 0.67; f32[26 * 3 + 2] = 2.0;
  // 47: 沖縄 (下部トレイ帯 ny=0.82, visKind=2 -> 通常時は非表示、図鑑・クリア時は表示)
  f32[46 * 3] = 0.25; f32[46 * 3 + 1] = 0.82; f32[46 * 3 + 2] = 2.0;
  // 46: 鹿児島 (画面最下部 ny=0.945 -> 図鑑でも bottomCutoffNy=0.94 で非表示)
  f32[45 * 3] = 0.28; f32[45 * 3 + 1] = 0.945; f32[45 * 3 + 2] = 2.0;
  // 1: 北海道 (上部バー帯 ny=0.02 -> y=18 < 46, visKind=1)
  f32[0] = 0.70; f32[1] = 0.02; f32[2] = 1.0;
  // 2: 青森 (画面外 nx=0.99, visKind=1)
  f32[3] = 0.99; f32[4] = 0.30; f32[5] = 1.0;

  // 末尾 12 floats（index 141..152）に 3D トレイ投影アンカーを設定
  f32[141] = 0.21; f32[142] = 0.755; f32[143] = 0.27;
  f32[144] = 0.50; f32[145] = 0.755; f32[146] = 0.27;
  f32[147] = 0.79; f32[148] = 0.755; f32[149] = 0.27;
  f32[150] = 1.0;  // trayVisible = true
  f32[151] = 0.06; // outerLeftNx
  f32[152] = 0.94; // outerRightNx

  const parsed = pure.parsePrefAnchors(f32, 153);
  assert.deepEqual(parsed.map((p) => [p.code, p.visKind]), [
    [1, 1],
    [2, 1],
    [11, 2],
    [13, 2],
    [14, 1],
    [15, 1],
    [16, 1],
    [27, 2],
    [46, 2],
    [47, 2],
  ]);
  assert.deepEqual(pure.parsePrefAnchors(null, 0), []);

  // parseTrayAnchors: 153 floats 正常パース
  const trayFromWasm = pure.parseTrayAnchors(f32, 153);
  assert.equal(trayFromWasm.fromWasm, true);
  assert.equal(trayFromWasm.trayVisible, true);
  assert.ok(Math.abs(trayFromWasm.slots[0].nx - 0.21) < 1e-5);
  assert.ok(Math.abs(trayFromWasm.slots[1].topNy - 0.755) < 1e-5);
  assert.ok(Math.abs(trayFromWasm.slots[2].nw - 0.27) < 1e-5);
  assert.ok(Math.abs(trayFromWasm.outerLeftNx - 0.06) < 1e-5);
  assert.ok(Math.abs(trayFromWasm.outerRightNx - 0.94) < 1e-5);

  // parseTrayAnchors: trayVisible <= 0.5 のときはスロット座標が 0 でも確実に非表示扱い
  const hiddenTrayBuf = new Float32Array(153);
  hiddenTrayBuf[150] = 0.0;
  const hiddenTray = pure.parseTrayAnchors(hiddenTrayBuf, 153);
  assert.equal(hiddenTray.fromWasm, true);
  assert.equal(hiddenTray.trayVisible, false);

  // parseTrayAnchors: 141 floats（旧 WASM / 未拡張）は実 3D トレイ比率フォールバック
  const trayFallback = pure.parseTrayAnchors(f32, 141);
  assert.equal(trayFallback.fromWasm, false);
  assert.equal(trayFallback.trayVisible, true);
  assert.deepEqual(trayFallback.slots, [
    { nx: 0.2225, topNy: 0.766, nw: 0.285 },
    { nx: 0.5000, topNy: 0.766, nw: 0.285 },
    { nx: 0.7775, topNy: 0.766, nw: 0.285 },
  ]);

  // shouldHideBoardLabels: クリアドック開時は消えず、フルシート開時のみ消える
  assert.equal(pure.shouldHideBoardLabels({ sheetOpen: false, clearModalOpen: false }), false);
  assert.equal(pure.shouldHideBoardLabels({ sheetOpen: false, clearModalOpen: true }), false, 'クリアドック開時は盤面県名ラベルを維持');
  assert.equal(pure.shouldHideBoardLabels({ sheetOpen: true, clearModalOpen: false }), true, 'フルシート開時は盤面県名ラベルを非表示');
  assert.equal(pure.shouldHideBoardLabels({ sheetOpen: true, clearModalOpen: true }), true);

  // モーダル開時（フルシート開時）は全県名ラベルを完全非表示
  const resolvedModal = pure.resolveBoardLabelPositions(parsed, 1280, 900, {
    modalOpen: true,
    trayVisible: true,
    prefsByCode: byCode,
  });
  assert.deepEqual(resolvedModal, [], 'モーダル開時は県名ラベルが 0 件になること');

  // トレイ表示中（パズルプレイ中）: 既定閾値 0.695 で新潟(0.702)・富山(0.695)・沖縄(0.82)は非表示、大阪(0.67)は表示
  const resolvedPlay = pure.resolveBoardLabelPositions(parsed, 1280, 900, {
    trayVisible: true,
    prefsByCode: byCode,
    focusedCode: 13,
    isMobile: false,
  });
  const playCodes = resolvedPlay.map((r) => r.code).sort((a, b) => a - b);
  assert.deepEqual(playCodes, [11, 13, 14, 27]);
  const tokyo = resolvedPlay.find((r) => r.code === 13);
  const kanagawa = resolvedPlay.find((r) => r.code === 14);
  const saitama = resolvedPlay.find((r) => r.code === 11);
  assert.equal(tokyo.text, '東京');
  assert.equal(tokyo.kind, 2);
  assert.equal(tokyo.focused, true);
  assert.equal(kanagawa.kind, 1);

  // 密集地 3 県が押し出しで初期座標より大きく広がっていること ＆ 最大移動量(PC 42px)クランプ内であること
  const origDist = Math.hypot(saitama.origX - kanagawa.origX, saitama.origY - kanagawa.origY);
  const pushedDist = Math.hypot(saitama.x - kanagawa.x, saitama.y - kanagawa.y);
  assert.ok(pushedDist > origDist + 14, `密集ラベル同士が押し出し分離されること (${origDist.toFixed(1)} -> ${pushedDist.toFixed(1)})`);
  for (const item of resolvedPlay) {
    const moved = Math.hypot(item.x - item.origX, item.y - item.origY);
    assert.ok(moved <= 42.5, `${item.text} の移動量(${moved.toFixed(1)}px)が PC 最大移動量クランプ(42px)内であること`);
  }

  // モバイル（390x844）でも密集 3 県が 34px クランプ内で押し出し分離されること
  const resolvedMobile = pure.resolveBoardLabelPositions(parsed, 390, 844, {
    trayVisible: true,
    prefsByCode: byCode,
    isMobile: true,
  });
  for (const item of resolvedMobile) {
    const moved = Math.hypot(item.x - item.origX, item.y - item.origY);
    assert.ok(moved <= 34.5, `モバイル ${item.text} の移動量(${moved.toFixed(1)}px)が 34px クランプ内であること`);
  }

  // カルテ／クリアドック／トレイラベルの DOM 矩形（excludeRects）と重なる位置の県名ラベル（大阪: x=384, y=603）は非表示
  const resolvedWithKarte = pure.resolveBoardLabelPositions(parsed, 1280, 900, {
    trayVisible: true,
    prefsByCode: byCode,
    excludeRects: [{ left: 340, top: 560, right: 440, bottom: 660 }],
  });
  assert.equal(resolvedWithKarte.some((r) => r.code === 27), false, '除外矩形と重なる大阪ラベルは非表示');
  assert.equal(resolvedWithKarte.some((r) => r.code === 13), true, '除外矩形外の東京ラベルは表示維持');

  // クリア後／図鑑モード（trayVisible: false）では ny=0.702 の新潟や ny=0.82 の沖縄も表示され、ny>=0.94 の鹿児島は非表示
  const resolvedAtlas = pure.resolveBoardLabelPositions(parsed, 1280, 900, {
    trayVisible: false,
    prefsByCode: byCode,
  });
  assert.ok(resolvedAtlas.some((r) => r.code === 15 && r.text === '新潟'), '非トレイ時は ny=0.702 の新潟が表示されること');
  assert.ok(resolvedAtlas.some((r) => r.code === 47 && r.text === '沖縄'), '非トレイ時は下部帯の沖縄が表示されること');
  assert.equal(resolvedAtlas.some((r) => r.code === 46), false, '画面最下部(ny>=0.94)の鹿児島は非表示');
  assert.equal(resolvedAtlas.some((r) => r.code === 1), false, '上部バー帯(y<46)は非表示');
  assert.equal(resolvedAtlas.some((r) => r.code === 2), false, '画面外(nx>0.98)は非表示');
});

test('resolveInitialBootAction: ?pref= 単体指定時は図鑑観察モード(COURSE_ATLAS)で起動し対象県へフォーカスする', () => {
  // パラメータなし → コース選択モーダル起動
  assert.deepEqual(pure.resolveInitialBootAction({ course: null, pref: null, autotestBench: false }), {
    directStart: false,
    mode: 'picker',
    courseId: pure.COURSE_HOKKAIDO_TOHOKU,
    focusPref: 0,
  });

  // ?pref=27 単体指定（?course= なし）→ 全 47 県配置の図鑑観察コースで起動し大阪(27)にフォーカス
  assert.deepEqual(pure.resolveInitialBootAction({ course: null, pref: '27', autotestBench: false }), {
    directStart: true,
    mode: 'course',
    courseId: pure.COURSE_ATLAS,
    focusPref: 27,
  });

  // ?course=3&pref=27 → 指定コース + 対象県フォーカス
  assert.deepEqual(pure.resolveInitialBootAction({ course: '3', pref: '27', autotestBench: false }), {
    directStart: true,
    mode: 'course',
    courseId: pure.COURSE_KINKI,
    focusPref: 27,
  });

  // ?course=atlas&pref=13 → 図鑑観察コース + 東京フォーカス
  assert.deepEqual(pure.resolveInitialBootAction({ course: 'atlas', pref: '13', autotestBench: false }), {
    directStart: true,
    mode: 'course',
    courseId: pure.COURSE_ATLAS,
    focusPref: 13,
  });

  // ?course=weak → 苦手ピックアップ
  assert.deepEqual(pure.resolveInitialBootAction({ course: 'weak', pref: null, autotestBench: false }), {
    directStart: true,
    mode: 'weak',
    courseId: pure.COURSE_WEAK_CUSTOM,
    focusPref: 0,
  });

  // 範囲外 ?pref=99 のみ → 無効扱い（コース選択起動）
  assert.deepEqual(pure.resolveInitialBootAction({ course: null, pref: '99', autotestBench: false }), {
    directStart: false,
    mode: 'picker',
    courseId: pure.COURSE_HOKKAIDO_TOHOKU,
    focusPref: 0,
  });
});

test('site/app21/favicon.svg が有効な 512x512 SVG であり全面背景を持ち文字を含まない', () => {
  assert.match(faviconSvg, /^<svg\b[^>]*xmlns="http:\/\/www\.w3\.org\/2000\/svg"[^>]*viewBox="0 0 512 512"[^>]*>/);
  assert.match(faviconSvg.trim(), /<\/svg>$/);
  assert.match(
    faviconSvg,
    /<rect\b[^>]*width="512"[^>]*height="512"[^>]*fill="(?!none|transparent)[^"]+"/,
    '透過なしの全面塗り背景 rect(512x512) を持つこと'
  );
  assert.equal(/<text\b/i.test(faviconSvg), false, '文字要素 (<text>) を含まないこと');
  assert.equal(/<script\b/i.test(faviconSvg), false, 'スクリプトを含まないこと');
});

test('4 タブ UI（日本コース／都道府県図鑑／世界コース／世界の国図鑑）・モバイル 2x2 グリッド・世界プレースホルダー＆FFI 契約', () => {
  // 4 タブ定義の ID・data-sheet-tab・ラベル検証
  assert.match(templateHtml, /id="tab-courses"[^>]*data-sheet-tab="courses"[^>]*>日本コース<\/button>/);
  assert.match(templateHtml, /id="tab-atlas"[^>]*data-sheet-tab="atlas"[^>]*>都道府県図鑑<\/button>/);
  assert.match(templateHtml, /id="tab-world-courses"[^>]*data-sheet-tab="world-courses"[^>]*>世界コース<\/button>/);
  assert.match(templateHtml, /id="tab-world-atlas"[^>]*data-sheet-tab="world-atlas"[^>]*>世界の国図鑑<\/button>/);
  assert.ok(templateHtml.includes('id="panel-world-courses"'), '#panel-world-courses 必須');
  assert.ok(templateHtml.includes('id="panel-world-atlas"'), '#panel-world-atlas 必須');
  assert.ok(templateHtml.includes('id="world-atlas-filters"'), '#world-atlas-filters 必須');

  // PC 幅拡張とモバイル <=600px の 2x2 均等グリッド CSS
  assert.match(templateHtml, /\.sheet-panel\s*\{[^}]*width:\s*min\(600px,\s*calc\(100vw\s*-\s*20px\)\);/);
  assert.match(
    templateHtml,
    /@media\s*\(max-width:\s*600px\)\s*\{[\s\S]*?\.sheet-tabs\s*\{[^}]*display:\s*grid;[^}]*grid-template-columns:\s*repeat\(2,\s*minmax\(0,\s*1fr\)\);/
  );

  // タブ連動ヒントモードラベル（日本系 vs 世界系）
  assert.deepEqual(pure.getHintModesForTab('courses').map((m) => m.label), ['県名', '形のみ', '県庁・特色']);
  assert.deepEqual(pure.getHintModesForTab('atlas').map((m) => m.label), ['県名', '形のみ', '県庁・特色']);
  assert.deepEqual(pure.getHintModesForTab('world-courses').map((m) => m.label), ['国名', '形のみ', '首都・特色']);
  assert.deepEqual(pure.getHintModesForTab('world-atlas').map((m) => m.label), ['国名', '形のみ', '首都・特色']);

  // 世界プレースホルダー（各 1 箇所のみ）＆ DecompressionStream('gzip') ＆ 新規 WASM FFI 5 本
  assert.equal((templateHtml.match(/\/\* __WORLD_CARDS_JSON__ \*\//g) || []).length, 1, '/* __WORLD_CARDS_JSON__ */ がちょうど 1 箇所');
  assert.equal((templateHtml.match(/\/\* __WORLD_BOARDS_B64_JSON__ \*\//g) || []).length, 1, '/* __WORLD_BOARDS_B64_JSON__ */ がちょうど 1 箇所');
  assert.ok(templateHtml.includes("new DecompressionStream('gzip')"), "DecompressionStream('gzip') 使用必須");
  for (const sym of [
    'app_prepare_board_upload',
    'app_commit_board_upload',
    'app_reset_japan_board',
    'app_active_board_num',
    'app_active_piece_count',
  ]) {
    assert.ok(templateHtml.includes(sym), `新規世界 FFI シンボル ${sym} が template.html に存在すること`);
  }

  // build_single.sh が世界 JSON 2 本のプレースホルダー展開を行うこと
  assert.ok(buildScriptText.includes('world_cards.json'), 'build_single.sh に world_cards.json 展開があること');
  assert.ok(buildScriptText.includes('world_boards_b64.json'), 'build_single.sh に world_boards_b64.json 展開があること');
  assert.ok(buildScriptText.includes('/* __WORLD_CARDS_JSON__ */'), 'build_single.sh に /* __WORLD_CARDS_JSON__ */ 展開があること');
  assert.ok(buildScriptText.includes('/* __WORLD_BOARDS_B64_JSON__ */'), 'build_single.sh に /* __WORLD_BOARDS_B64_JSON__ */ 展開があること');
  assert.equal(buildScriptText.includes('\r'), false, 'build_single.sh は LF 改行を維持すること');
});

test('全国 47 都道府県および世界各州全域の .is-featured 強調表示契約', () => {
  // CSS の真鍮ゴールド強調スタイル定義
  assert.match(templateHtml, /\.course-card\.is-featured\s*\{[^}]*border:\s*1\.5px\s+solid\s+var\(--brass-bright\);/);
  assert.match(templateHtml, /\.course-card\.is-featured\s+\.course-card-name\s*\{[^}]*font-size:\s*15\.5px;/);
  assert.ok(templateHtml.includes('createFeaturedCrestSvg'), '真鍮コンパス紋章 SVG 生成ヘルパーが存在すること');

  // 日本コース: COURSE_ALL_47 に is-wide is-featured を付与
  assert.match(templateHtml, /const\s+isFeatured\s*=\s*c\.id\s*===\s*pure\.COURSE_ALL_47;/);
  assert.match(templateHtml, /isFeatured\s*\?\s*' is-wide is-featured'\s*:\s*''/);

  // 世界コース: featured フラグ付きコースに is-featured を付与
  assert.match(templateHtml, /const\s+isFeatured\s*=\s*!!c\.featured;/);
  assert.match(templateHtml, /\+\s*\(isFeatured\s*\?\s*' is-featured'\s*:\s*''\)/);
});

test('schemaVersion: 3 への v2 データ無損失マイグレーション・世界コース記録・国別定着度・世界の苦手選定', () => {
  const sampleWorldRaw = {
    schema_version: 1,
    boards: [
      { boardId: 'asia', boardNum: 1, name: 'アジア州', shortName: 'アジア', pieceCount: 48 },
      { boardId: 'europe', boardNum: 2, name: 'ヨーロッパ州', shortName: 'ヨーロッパ', pieceCount: 46 },
    ],
    courses: [
      { id: 'w_asia_east_se', boardId: 'asia', boardNum: 1, wasmCourseId: 0, name: '東・東南アジア', count: 17, featured: false, wide: false },
      { id: 'w_asia_all', boardId: 'asia', boardNum: 1, wasmCourseId: 6, name: 'アジア州 全域', count: 48, featured: true, wide: true },
      { id: 'w_eur_all', boardId: 'europe', boardNum: 2, wasmCourseId: 6, name: 'ヨーロッパ州 全域', count: 46, featured: true, wide: true },
    ],
    countries: [
      { iso: 'JPN', boardId: 'asia', boardNum: 1, code: 1, subcourseId: 0, continentName: 'アジア州', regionName: '東アジア', name: '日本', shortName: '日本', kana: 'にほん', capital: '東京', capitalKana: 'とうきょう', capitalDiffers: true, terrainTags: ['弧状列島'], featureTags: ['先端技術'], reverseHint: '首都：東京 ／ 弧状列島', woodId: 0, pieceKind: 0, neighbors: [] },
      { iso: 'KOR', boardId: 'asia', boardNum: 1, code: 2, subcourseId: 0, continentName: 'アジア州', regionName: '東アジア', name: '大韓民国', shortName: '韓国', kana: 'だいかんみんこく', capital: 'ソウル', capitalKana: 'そうる', capitalDiffers: true, terrainTags: ['朝鮮半島'], featureTags: ['半導体'], reverseHint: '', woodId: 1, pieceKind: 0, neighbors: [1] },
      { iso: 'FRA', boardId: 'europe', boardNum: 2, code: 1, subcourseId: 0, continentName: 'ヨーロッパ州', regionName: '西ヨーロッパ', name: 'フランス', shortName: 'フランス', kana: 'ふらんす', capital: 'パリ', capitalKana: 'ぱり', capitalDiffers: true, terrainTags: ['アルプス山脈'], featureTags: ['農業大国'], reverseHint: '首都：パリ ／ アルプス山脈と農業大国', woodId: 2, pieceKind: 0, neighbors: [] },
      { iso: 'DEU', boardId: 'europe', boardNum: 2, code: 2, subcourseId: 0, continentName: 'ヨーロッパ州', regionName: '西ヨーロッパ', name: 'ドイツ', shortName: 'ドイツ', kana: 'どいつ', capital: 'ベルリン', capitalKana: 'べるりん', capitalDiffers: true, terrainTags: ['ライン川'], featureTags: ['工業大国'], reverseHint: '首都：ベルリン ／ ライン川と工業大国', woodId: 3, pieceKind: 0, neighbors: [1] },
    ],
  };

  // 世界 JSON 注入時の構文検証と正規化
  const injectedWorldHtml = templateHtml
    .replace('/* __PREF_CARDS_JSON__ */', prefCardsJsonText)
    .replace('/* __WORLD_CARDS_JSON__ */', JSON.stringify(sampleWorldRaw))
    .replace('/* __WORLD_BOARDS_B64_JSON__ */', JSON.stringify({ schema_version: 1, encoding: 'gzip+base64', boards: { asia: '', europe: '' } }));
  const pureWithWorld = loadPureLogic(injectedWorldHtml);
  const wd = pureWithWorld.normalizeWorldCardsData(pureWithWorld.getEmbeddedWorldCardsRaw());
  assert.equal(wd.boards.length, 2);
  assert.equal(wd.courses.length, 3);
  assert.equal(wd.countries.length, 4);
  assert.equal(wd.countriesByIso.FRA.capital, 'パリ');
  assert.equal(wd.countriesByBoardCode.asia[2].iso, 'KOR');
  // 世界の国 reverse モードで reverseHint 欠損時は「首都：」フォールバック
  assert.equal(pure.formatTraySlotLabel(wd.countriesByIso.KOR, 'reverse').text, '首都：ソウル');

  // v2 進捗データが v3 へ 100% 無損失でマイグレーションされること
  const v2Raw = {
    schemaVersion: 2,
    hintMode: 'reverse',
    boardStyle: 1,
    startSoundId: 9,
    goalSoundId: 12,
    courses: {
      '6': {
        byHint: {
          name: { bestTimeMs: 125000, clears: 4, bestAccuracy: 98 },
          silhouette: { bestTimeMs: 198000, clears: 1, bestAccuracy: 94 },
          reverse: { bestTimeMs: null, clears: 0, bestAccuracy: 0 },
        },
      },
    },
    prefs: {
      '13': { correct: 12, mistakes: 1, hesitations: 0, noHintCleared: true },
      '47': { correct: 5, mistakes: 2, hesitations: 1, noHintCleared: false },
    },
  };
  const v3 = pure.migrateProgress(v2Raw);
  assert.equal(v3.schemaVersion, 3);
  assert.equal(v3.hintMode, 'reverse');
  assert.equal(v3.boardStyle, 1);
  assert.equal(v3.startSoundId, 9);
  assert.equal(v3.goalSoundId, 12);
  assert.deepEqual(v3.courses['6'].byHint.name, { bestTimeMs: 125000, clears: 4, bestAccuracy: 98 });
  assert.deepEqual(v3.courses['6'].byHint.silhouette, { bestTimeMs: 198000, clears: 1, bestAccuracy: 94 });
  assert.deepEqual(v3.prefs['13'], { correct: 12, mistakes: 1, hesitations: 0, noHintCleared: true });
  assert.deepEqual(v3.prefs['47'], { correct: 5, mistakes: 2, hesitations: 1, noHintCleared: false });
  assert.deepEqual(v3.worldCourses, {});
  assert.deepEqual(v3.countries, {});

  // 世界コースクリア記録（ヒント別分離）＆国別定着度の保存・サニタイズ往復
  const wr1 = pure.recordWorldCourseClear(v3, 'w_eur_all', 'name', 82000, 95);
  assert.equal(wr1.isBest, true);
  const wr2 = pure.recordWorldCourseClear(v3, 'w_eur_all', 'silhouette', 110000, 100);
  assert.equal(wr2.isBest, true);
  const wr3 = pure.recordWorldCourseClear(v3, 'w_eur_all', 'name', 79000, 92);
  assert.equal(wr3.isBest, true);
  assert.deepEqual(pure.getWorldCourseHintStat(v3, 'w_eur_all', 'name'), { bestTimeMs: 79000, clears: 2, bestAccuracy: 95 });
  assert.deepEqual(pure.getWorldCourseHintStat(v3, 'w_eur_all', 'silhouette'), { bestTimeMs: 110000, clears: 1, bestAccuracy: 100 });

  v3.countries.fra = { correct: 3, mistakes: 2, hesitations: 1, noHintCleared: 1 };
  v3.countries.JPN = { correct: 5, mistakes: 0, hesitations: 0, noHintCleared: true };
  v3.countries.INVALID = { correct: 99, mistakes: 99 };
  const v3Clean = pure.migrateProgress(v3);
  assert.deepEqual(v3Clean.countries.FRA, { correct: 3, mistakes: 2, hesitations: 1, noHintCleared: true });
  assert.deepEqual(v3Clean.countries.JPN, { correct: 5, mistakes: 0, hesitations: 0, noHintCleared: true });
  assert.equal(v3Clean.countries.INVALID, undefined, '3 文字 ISO3 以外のキーはサニタイズで除外');

  // 世界の苦手選定: 履歴 0 件時はヨーロッパフォールバック、苦手履歴あり時は高スコア州（ヨーロッパ）を自動選択
  const emptyWeak = pure.buildWorldWeakSelection(pure.createDefaultProgress(), wd, 12);
  assert.equal(emptyWeak.isDefaultFallback, true);
  assert.equal(emptyWeak.boardId, 'europe');
  assert.deepEqual(emptyWeak.codes, [1, 2]);

  const activeWeak = pure.buildWorldWeakSelection(v3Clean, wd, 12);
  assert.equal(activeWeak.isDefaultFallback, false);
  assert.equal(activeWeak.boardId, 'europe');
  assert.deepEqual(activeWeak.codes, [1]);

  // URL クエリ解決: ?world= と ?country=
  assert.deepEqual(pure.resolveInitialBootAction({ world: 'w_eur_all', country: null }, wd), {
    directStart: true,
    mode: 'world-course',
    worldCourseId: 'w_eur_all',
    boardId: 'europe',
    focusCountryIso: '',
  });
  assert.deepEqual(pure.resolveInitialBootAction({ world: null, country: 'fra' }, wd), {
    directStart: true,
    mode: 'world-atlas',
    worldCourseId: 'w_atlas_view',
    boardId: 'europe',
    focusCountryIso: 'FRA',
  });
});

test('204 floats アンカーのトレイオフセット 192 互換性・最大 64 ピース対応', () => {
  assert.equal(pure.MAX_PIECES, 64);
  assert.equal(pure.ANCHOR_PIECE_FLOATS, 192);
  assert.equal(pure.ANCHOR_TOTAL_FLOATS, 204);

  // アフリカ州相当（54 ピース）の 204 floats パケット
  const buf204 = new Float32Array(204);
  // code 1 (index 0) と code 54 (index 53) を可視配置
  buf204[0] = 0.40; buf204[1] = 0.35; buf204[2] = 2.0;
  buf204[53 * 3] = 0.62; buf204[53 * 3 + 1] = 0.58; buf204[53 * 3 + 2] = 1.0;
  // トレイアンカーをオフセット 192..203 に設定
  buf204[192] = 0.20; buf204[193] = 0.76; buf204[194] = 0.26;
  buf204[195] = 0.50; buf204[196] = 0.76; buf204[197] = 0.26;
  buf204[198] = 0.80; buf204[199] = 0.76; buf204[200] = 0.26;
  buf204[201] = 1.0;  // trayVisible = true
  buf204[202] = 0.05; // outerLeftNx
  buf204[203] = 0.95; // outerRightNx

  const parsedPieces = pure.parsePrefAnchors(buf204, 204, 54);
  assert.deepEqual(parsedPieces.map((p) => [p.code, p.visKind]), [[1, 2], [54, 1]]);

  const tray204 = pure.parseTrayAnchors(buf204, 204);
  assert.equal(tray204.fromWasm, true);
  assert.equal(tray204.trayVisible, true);
  assert.ok(Math.abs(tray204.slots[0].nx - 0.20) < 1e-5);
  assert.ok(Math.abs(tray204.slots[1].topNy - 0.76) < 1e-5);
  assert.ok(Math.abs(tray204.slots[2].nx - 0.80) < 1e-5);
  assert.ok(Math.abs(tray204.outerLeftNx - 0.05) < 1e-5);
  assert.ok(Math.abs(tray204.outerRightNx - 0.95) < 1e-5);

  // 204 floats で trayVisible = 0 のとき確実に非表示
  buf204[201] = 0.0;
  const hiddenTray204 = pure.parseTrayAnchors(buf204, 204);
  assert.equal(hiddenTray204.fromWasm, true);
  assert.equal(hiddenTray204.trayVisible, false);

  // 54 ピース目のラベルが resolveBoardLabelPositions で正しく解決されること
  const cards54 = {
    1: { code: 1, shortName: 'エジプト' },
    54: { code: 54, shortName: '南アフリカ' },
  };
  const labels54 = pure.resolveBoardLabelPositions(parsedPieces, 1280, 900, {
    trayVisible: true,
    maxPieces: 54,
    prefsByCode: cards54,
  });
  assert.deepEqual(labels54.map((l) => [l.code, l.text]), [[1, 'エジプト'], [54, '南アフリカ']]);

  // 64bit 汎用マスク・parseStatePacket の 54 ピース対応（code 54 = hi32 bit 21）
  const mask54 = pure.encodePieceMask([1, 32, 33, 54], 54);
  assert.deepEqual(pure.decodePieceMask(mask54.lo32, mask54.hi32, 54), [1, 32, 33, 54]);
  const pkt54 = new Uint32Array([
    mask54.lo32, mask54.hi32, mask54.lo32, mask54.hi32,
    54, 48, 0, 0, 2, 0, 0, 0, 32768, 32768, 16384, 16384,
  ]);
  const st54 = pure.parseStatePacket(pkt54, 54);
  assert.equal(st54.valid, true);
  assert.deepEqual(st54.traySlots, [54, 48, 0]);
  assert.deepEqual(pure.decodePieceMask(st54.placedLo32, st54.placedHi32, 54), [1, 32, 33, 54]);
});

test('formatWorldRegionBadge が南アメリカ州・オセアニア州の重複表記を解消し、別名地域は併記する', () => {
  assert.equal(pure.formatWorldRegionBadge('南アメリカ州', '南アメリカ'), '南アメリカ州');
  assert.equal(pure.formatWorldRegionBadge('オセアニア州', 'オセアニア'), 'オセアニア州');
  assert.equal(pure.formatWorldRegionBadge('ヨーロッパ州', '西ヨーロッパ'), 'ヨーロッパ州 · 西ヨーロッパ');
  assert.equal(pure.formatWorldRegionBadge('アジア州', '南アジア'), 'アジア州 · 南アジア');
  assert.equal(pure.formatWorldRegionBadge('北アメリカ州', ''), '北アメリカ州');
});

test('全画面ボタン契約: 2種SVGアイコン・全画面解除ラベル・モバイル短縮表示・ネイティブ全画面時の強制表示ガード', () => {
  // HTML: #btn-fs に拡大/縮小 2 種 SVG と PC/モバイル向けラベルが存在すること
  const btnFsMatch = /<button\s+id="btn-fs"[\s\S]*?<\/button>/.exec(templateHtml);
  assert.ok(btnFsMatch, '#btn-fs ボタンが存在すること');
  const btnFsHtml = btnFsMatch[0];
  assert.match(btnFsHtml, /class="icon-btn is-compact"/);
  assert.match(btnFsHtml, /aria-pressed="false"/);
  assert.match(btnFsHtml, /aria-label="全画面表示"/);
  assert.match(btnFsHtml, /title="全画面表示"/);
  assert.match(btnFsHtml, /id="icon-fs-enter"\s+class="ico-fs-enter"/);
  assert.match(btnFsHtml, /id="icon-fs-exit"\s+class="ico-fs-exit"[^>]*style="display:none"/);
  assert.match(btnFsHtml, /class="btn-fs-lbl btn-fs-lbl-full"[^>]*>全画面解除<\/span>/);
  assert.match(btnFsHtml, /class="btn-fs-lbl btn-fs-lbl-short"[^>]*>解除<\/span>/);

  // CSS: PC 幅で「全画面解除」、<= 640px モバイル幅で「解除」短縮表示に切り替わること
  assert.match(templateHtml, /#btn-fs\.is-fs-active\s+\.btn-fs-lbl-full\s*\{[^}]*display:\s*inline;/);
  const mobileMediaMatch = /@media\s*\(max-width:\s*640px\)\s*\{([\s\S]*?)\n  \}/.exec(templateHtml);
  assert.ok(mobileMediaMatch, '@media (max-width: 640px) ルールが存在すること');
  assert.match(mobileMediaMatch[1], /#btn-fs\.is-fs-active\s+\.btn-fs-lbl-full\s*\{[^}]*display:\s*none;/);
  assert.match(mobileMediaMatch[1], /#btn-fs\.is-fs-active\s+\.btn-fs-lbl-short\s*\{[^}]*display:\s*inline;/);

  // メインスクリプト: shouldHideFullscreenButton() の先頭に isNativeFullscreen() 強制表示ガードがあること
  assert.match(
    templateHtml,
    /function\s+shouldHideFullscreenButton\s*\(\)\s*\{\s*if\s*\(\s*isNativeFullscreen\(\)\s*\)\s*return\s+false;/
  );

  // 純粋ロジック検証: ネイティブ全画面中は (display-mode: fullscreen) 一致時でも hidden=false を維持
  assert.equal(
    pure.shouldHideFullscreenButton({
      nativeFullscreen: true,
      fullscreenDisplayMode: true,
      appleStandaloneMode: false,
      canNativeFullscreen: true,
    }),
    false,
    'isNativeFullscreen && (display-mode: fullscreen) でもボタンを絶対に非表示にしないこと'
  );
  assert.equal(
    pure.shouldHideFullscreenButton({
      nativeFullscreen: false,
      fullscreenDisplayMode: true,
      appleStandaloneMode: false,
      canNativeFullscreen: true,
    }),
    true,
    '非ネイティブ全画面の display-mode: fullscreen（PWA 等）では非表示であること'
  );
  assert.equal(
    pure.shouldHideFullscreenButton({
      nativeFullscreen: false,
      fullscreenDisplayMode: false,
      appleStandaloneMode: true,
      canNativeFullscreen: true,
    }),
    true,
    'iOS standalone モードでは非表示であること'
  );
  assert.equal(
    pure.shouldHideFullscreenButton({
      nativeFullscreen: false,
      fullscreenDisplayMode: false,
      appleStandaloneMode: false,
      canNativeFullscreen: false,
    }),
    true,
    'Fullscreen API 非対応時は非表示であること'
  );
});

test('全画面ボタン実コード回帰: display-mode: fullscreen 一致時も解除 UI へ切り替わりクリックで exitFullscreen が呼ばれる', async () => {
  // template.html 本番スクリプトから全画面制御ブロックを抽出してモック DOM 環境で検証する
  const fsBlockMatch = /(\/\/ ---- 全画面表示制御[\s\S]*?async function toggleFullscreen\(\)[\s\S]*?\n  \})/.exec(templateHtml);
  assert.ok(fsBlockMatch, 'template.html に全画面表示制御ブロックが存在すること');

  function makeClassList(initial) {
    const set = new Set(initial);
    return {
      contains: (c) => set.has(c),
      add: (c) => set.add(c),
      remove: (c) => set.delete(c),
      toggle: (c, force) => {
        if (force === undefined) {
          if (set.has(c)) { set.delete(c); return false; }
          set.add(c); return true;
        }
        if (force) set.add(c);
        else set.delete(c);
        return !!force;
      },
    };
  }

  function makeMockButton() {
    const attrs = new Map([
      ['aria-pressed', 'false'],
      ['aria-label', '全画面表示'],
      ['title', '全画面表示'],
    ]);
    return {
      hidden: false,
      classList: makeClassList(['icon-btn', 'is-compact']),
      setAttribute: (k, v) => attrs.set(k, String(v)),
      getAttribute: (k) => (attrs.has(k) ? attrs.get(k) : null),
    };
  }

  const btnFs = makeMockButton();
  const iconFsEnter = { style: { display: '' } };
  const iconFsExit = { style: { display: 'none' } };

  let displayModeFullscreen = false;
  let requestCalls = 0;
  let exitCalls = 0;
  let wakeCalls = 0;

  const mockDoc = {
    fullscreenElement: null,
    webkitFullscreenElement: null,
    fullscreenEnabled: true,
    webkitFullscreenEnabled: true,
    documentElement: {
      requestFullscreen(opts) {
        requestCalls += 1;
        assert.deepEqual(opts, { navigationUI: 'hide' });
        mockDoc.fullscreenElement = mockDoc.documentElement;
        // ブラウザ実挙動を再現: Fullscreen API 成功と同時に (display-mode: fullscreen) が true になる
        displayModeFullscreen = true;
        return Promise.resolve();
      },
    },
    exitFullscreen() {
      exitCalls += 1;
      mockDoc.fullscreenElement = null;
      displayModeFullscreen = false;
      return Promise.resolve();
    },
  };

  const mockWin = {
    navigator: { standalone: false },
    matchMedia(query) {
      if (query === '(display-mode: fullscreen)') return { matches: displayModeFullscreen };
      return { matches: false };
    },
  };

  const factory = new Function(
    'window', 'document', 'navigator', 'hostWebgl', 'pure',
    'btnFs', 'iconFsEnter', 'iconFsExit', 'fsNotice', 'fsNoticeText', 'wakeLoop',
    `let fsNoticeOpen = false;
     let sizeDirty = false;
     ${fsBlockMatch[1]}
     return {
       shouldHideFullscreenButton,
       syncFullscreenUi,
       toggleFullscreen,
       isNativeFullscreen,
       isFullscreenDisplayMode,
     };`
  );

  const fsCtrl = factory(
    mockWin,
    mockDoc,
    mockWin.navigator,
    { isAppleTouchDevice: () => false },
    pure,
    btnFs,
    iconFsEnter,
    iconFsExit,
    null,
    null,
    () => { wakeCalls += 1; }
  );

  // 1. 初期状態（非全画面）
  fsCtrl.syncFullscreenUi();
  assert.equal(btnFs.hidden, false);
  assert.equal(btnFs.classList.contains('is-compact'), true);
  assert.equal(btnFs.classList.contains('is-fs-active'), false);
  assert.equal(btnFs.getAttribute('aria-pressed'), 'false');
  assert.equal(btnFs.getAttribute('aria-label'), '全画面表示');
  assert.equal(btnFs.getAttribute('title'), '全画面表示');
  assert.equal(iconFsEnter.style.display, '');
  assert.equal(iconFsExit.style.display, 'none');

  // 2. ボタンクリックで全画面突入（(display-mode: fullscreen) === true も同時に発火）
  await fsCtrl.toggleFullscreen();
  assert.equal(requestCalls, 1);
  assert.equal(fsCtrl.isNativeFullscreen(), true);
  assert.equal(fsCtrl.isFullscreenDisplayMode(), true);
  assert.equal(fsCtrl.shouldHideFullscreenButton(), false, '全画面突入後に shouldHideFullscreenButton() が false を返すこと');

  // fullscreenchange 相当の再同期でもボタンが消えないこと
  fsCtrl.syncFullscreenUi();
  assert.equal(btnFs.hidden, false, '全画面突入後も #btn-fs が表示され続けること');
  assert.equal(btnFs.classList.contains('is-compact'), false, '全画面中は .is-compact が外れてラベル表示枠になること');
  assert.equal(btnFs.classList.contains('is-fs-active'), true, '全画面中は .is-fs-active が付与されること');
  assert.equal(btnFs.getAttribute('aria-pressed'), 'true');
  assert.equal(btnFs.getAttribute('aria-label'), '全画面を解除');
  assert.equal(btnFs.getAttribute('title'), '全画面を解除');
  assert.equal(iconFsEnter.style.display, 'none', '全画面中は拡大アイコンが非表示であること');
  assert.equal(iconFsExit.style.display, '', '全画面中は内向き縮小アイコンが表示されること');

  // 3. 再度クリックで exitFullscreen が呼ばれ、非全画面 UI へ戻ること
  await fsCtrl.toggleFullscreen();
  assert.equal(exitCalls, 1, '全画面中のクリックで document.exitFullscreen が呼ばれること');
  assert.equal(fsCtrl.isNativeFullscreen(), false);
  assert.equal(btnFs.hidden, false);
  assert.equal(btnFs.classList.contains('is-compact'), true);
  assert.equal(btnFs.classList.contains('is-fs-active'), false);
  assert.equal(btnFs.getAttribute('aria-pressed'), 'false');
  assert.equal(btnFs.getAttribute('aria-label'), '全画面表示');
  assert.equal(btnFs.getAttribute('title'), '全画面表示');
  assert.equal(iconFsEnter.style.display, '');
  assert.equal(iconFsExit.style.display, 'none');
  assert.ok(wakeCalls >= 2);
});
