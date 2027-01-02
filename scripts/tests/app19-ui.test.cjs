/**
 * app19（レトロタイプライター英単語）UI 回帰テスト
 * - 全4シート共通タッチ貫通（ゴーストクリック）ガード
 * - 誤答時の赤字正解スペル大型化＋長語・複数語 2 行折り返し＆送り量整合
 * - 純粋な全画面表示切替（横画面ロックなし）＋ iPhone Safari / PWA マニフェスト対応
 * - 教室取り違え防止 UI（識別カラー・用紙見出し・ユーザー名バッジ・初回本人確認、完了レポートの交代ボタン非設置）
 *
 * 実行: node --test scripts/tests/app19-ui.test.cjs
 */
'use strict';

const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const vm = require('node:vm');

const ROOT = path.join(__dirname, '..', '..');
const TEMPLATE_PATH = path.join(ROOT, 'site-src', 'app19', 'web', 'template.html');
const BUILT_PATH = path.join(ROOT, 'site', 'app19', 'index.html');
const APP_MANIFEST_PATH = path.join(ROOT, 'site', 'app19', 'app-manifest.json');
const DATA_MANIFEST_PATH = path.join(ROOT, 'site', 'app19', 'data', 'manifest.json');

const HOST_DIR = path.join(ROOT, 'site-src', '_shared', 'blood3d-host');
const hostDrs = require(path.join(HOST_DIR, 'drs.js'));
const hostWebgl = require(path.join(HOST_DIR, 'webgl-bridge.js'));
const hostAudio = require(path.join(HOST_DIR, 'audio-bridge.js'));
const hostDiag = require(path.join(HOST_DIR, 'diag-hud.js'));
const hostGyro = require(path.join(HOST_DIR, 'optional', 'gyro-bridge.js'));

const TEMPLATE_HTML = fs.readFileSync(TEMPLATE_PATH, 'utf8');
const BUILT_HTML = fs.readFileSync(BUILT_PATH, 'utf8');

function extractBetween(src, startMarker, endMarker) {
  const i = src.indexOf(startMarker);
  if (i < 0) throw new Error('start marker not found: ' + startMarker);
  const j = src.indexOf(endMarker, i + startMarker.length);
  if (j < 0) throw new Error('end marker not found: ' + endMarker);
  return src.slice(i + startMarker.length, j);
}

function extractInlineScript(html) {
  const m = html.match(/<script>\s*\(\(\) => \{[\s\S]*\}\)\(\);\s*<\/script>/);
  if (!m) throw new Error('inline script not found');
  return m[0].replace(/^<script>/, '').replace(/<\/script>$/, '');
}

function extractFunctionSource(src, signaturePrefix) {
  const start = src.indexOf(signaturePrefix);
  if (start < 0) throw new Error('function not found: ' + signaturePrefix);
  let i = src.indexOf('{', start);
  let depth = 0;
  for (; i < src.length; i++) {
    const ch = src[i];
    if (ch === '{') depth++;
    else if (ch === '}') {
      depth--;
      if (depth === 0) return src.slice(start, i + 1);
    }
  }
  throw new Error('unterminated function: ' + signaturePrefix);
}

function makeFakeButton() {
  const attrs = {};
  return {
    style: { display: '' },
    textContent: '',
    setAttribute(k, v) { attrs[k] = String(v); },
    getAttribute(k) { return attrs[k]; },
    removeAttribute(k) { delete attrs[k]; },
  };
}

function createUiHarness(opts = {}) {
  const block = extractBetween(BUILT_HTML, '// TESTABLE-APP19-UI-START', '// TESTABLE-APP19-UI-END');
  let nowPerf = opts.initialPerf || 1000;
  let fsElement = null;
  let fsRequestCalls = 0;
  const fsRequestArgs = [];
  let syncSizeCalls = 0;
  const syncSizeArgs = [];
  let rafQueue = [];
  const toasts = [];
  const btnFullscreen = makeFakeButton();
  const btnFullscreenPlay = makeFakeButton();

  const rootEl = {};
  if (opts.fullscreenMode === 'standard') {
    rootEl.requestFullscreen = async (arg) => {
      fsRequestCalls++;
      fsRequestArgs.push(arg);
      fsElement = rootEl;
    };
  } else if (opts.fullscreenMode === 'standard-options-typeerror') {
    rootEl.requestFullscreen = async (arg) => {
      fsRequestCalls++;
      fsRequestArgs.push(arg);
      if (arg !== undefined) throw new TypeError('navigationUI option unsupported');
      fsElement = rootEl;
    };
  } else if (opts.fullscreenMode === 'standard-options-sync-typeerror') {
    rootEl.requestFullscreen = (arg) => {
      fsRequestCalls++;
      fsRequestArgs.push(arg);
      if (arg !== undefined) throw new TypeError('navigationUI option unsupported (sync)');
      fsElement = rootEl;
      return Promise.resolve();
    };
  } else if (opts.fullscreenMode === 'webkit') {
    rootEl.webkitRequestFullscreen = async (arg) => {
      fsRequestCalls++;
      fsRequestArgs.push(arg);
      fsElement = rootEl;
    };
  } else if (opts.fullscreenMode === 'reject') {
    rootEl.requestFullscreen = async (arg) => {
      fsRequestCalls++;
      fsRequestArgs.push(arg);
      const err = new Error('denied');
      err.name = 'NotAllowedError';
      throw err;
    };
  }

  const fakeDocument = {
    documentElement: rootEl,
    fullscreenEnabled: opts.fullscreenMode !== 'unsupported',
    webkitFullscreenEnabled: opts.fullscreenMode === 'webkit',
    get fullscreenElement() { return opts.fullscreenMode === 'webkit' ? null : fsElement; },
    get webkitFullscreenElement() { return opts.fullscreenMode === 'webkit' ? fsElement : null; },
  };
  if (
    opts.fullscreenMode === 'standard'
    || opts.fullscreenMode === 'standard-options-typeerror'
    || opts.fullscreenMode === 'standard-options-sync-typeerror'
    || opts.fullscreenMode === 'reject'
  ) {
    fakeDocument.exitFullscreen = async () => { fsElement = null; };
  } else if (opts.fullscreenMode === 'webkit') {
    fakeDocument.webkitExitFullscreen = async () => { fsElement = null; };
  }

  const fakeWindow = {
    navigator: {
      standalone: !!opts.iosStandalone,
      userAgent: opts.userAgent || '',
      platform: opts.platform || '',
      maxTouchPoints: typeof opts.maxTouchPoints === 'number' ? opts.maxTouchPoints : 0,
    },
    matchMedia(q) {
      if (q === '(display-mode: standalone)') return { matches: !!opts.displayModeStandalone };
      if (q === '(display-mode: fullscreen)') {
        return { matches: !!opts.displayModeFullscreen || (!!opts.fullscreenSetsDisplayModeFullscreen && !!fsElement) };
      }
      return { matches: false };
    },
  };
  if (opts.pwaInstallApi) fakeWindow.__GAKUSYU_PWA_INSTALL__ = opts.pwaInstallApi;

  const sandbox = {
    window: fakeWindow,
    document: fakeDocument,
    performance: { now: () => nowPerf },
    requestAnimationFrame(fn) { rafQueue.push(fn); return rafQueue.length; },
    btnFullscreen,
    btnFullscreenPlay,
    markUserInput() {},
    showToast(msg) { toasts.push(msg); },
    syncSize(forceImmediate) { syncSizeCalls++; syncSizeArgs.push(forceImmediate); },
    Math,
    Array,
    String,
    Number,
    Infinity,
  };

  const tail = `
    globalThis.__ui = {
      SHEET_CLICK_GUARD_MS,
      shouldBlockSheetClick,
      armSheetClickGuard,
      releaseSheetClickGuardOnPointerEnd,
      wrapCorrectionLines,
      getCorrectionLayout,
      makeCorrectionTapeItem,
      correctionFeedLines,
      isStandaloneDisplayMode,
      isFullscreenDisplayMode,
      isAppleTouchFullscreenRisk,
      getFullscreenElement,
      canUseFullscreenApi,
      shouldHideFullscreenButtons,
      syncFullscreenButtons,
      scheduleSyncSize,
      toggleFullscreen,
      SIMPLE_MODE_KEY,
      resolveInitialSimpleMode,
      nextIdleViewMode,
      syncSimpleModeButtons,
      SIMPLE_STACKED_ASPECT_THRESHOLD,
      SIMPLE_STACKED_RIGHT_EDGE,
      SIMPLE_STACKED_PROMPT_OFFSET_Y,
      isSimpleStackedViewport,
      shouldUseSimpleStackedPrompt,
      computeSimplePaperRowLayout,
      LEARNER_ACCENT_PALETTE,
      getLearnerAccent,
      CONFIRMED_LEARNER_KEY,
      shouldConfirmLearnerOnStart,
      syncCornerUserControls,
      formatCornerCourseLabel,
      parsePartParamValue,
      resolveRestoredQuizPart,
      shouldShowAnswerUnderlines,
      buildAnswerUnderlineSlots,
      GYMNOPEDIE_MILESTONE_STEP,
      GYMNOPEDIE_DEFAULT_OPTS,
      advanceGymnopedieCounter,
      SESSION_SNAPSHOT_KEY,
      SESSION_SNAPSHOT_TTL_MS,
      buildSessionSnapshot,
      evaluateSessionSnapshot,
      PAPER_SEARCH_HIT_MARGIN,
      resolveWordForSearch,
      buildGoogleSearchUrl,
      findPaperSearchHit,
      LOWERCASE_MODE_KEY,
      resolveInitialLowercaseMode,
      syncLowercaseModeButtons,
      formatTypedDisplay,
      formatAnswerDisplay,
      WORD_SEARCH_LIMIT,
      isJapaneseSearchQuery,
      wordSearchTier,
      searchWordList,
      PAPER_LINE_DIST,
      PAPER_TEX_H_HIGH,
      PAPER_TEX_H_FALLBACK,
      PAPER_SPAN_DIST_HIGH,
      PAPER_SPAN_DIST_FALLBACK,
      PAPER_ACTIVE_BOTTOM_MARGIN,
      PAPER_HEADER_OFFSET_Y,
      PAPER_SPAN_DIST,
      resolvePaperTexConfig,
      PAPER_DRAG_THRESHOLD_MOUSE,
      PAPER_DRAG_THRESHOLD_TOUCH,
      getPaperDragThreshold,
      isPaperDragExceeded,
      computePaperDragTarget,
      evaluatePaperDragMove,
      resolvePaperTapAction,
      VIEW_PAPER_ZOOM,
      canSearchPaperIcon,
      resolvePaperSurfaceTap,
      isPeekDragAllowed,
      computePaperViewRebase,
      getGradeWordStats,
      getGradeCumulativeCount,
      formatWordCount,
      PAPER_BAND_MAX_H,
      PAPER_BAND_TOP_OFFSET,
      computePaperActiveBand,
      isPaperPartialEligible,
      SHARED_CONFIRM_IDLE_MS,
      SHARED_AUTO_LOGOUT_MS,
      resolveSharedIdleAction,
      SHARED_ISOLATED_STORAGE_KEYS,
      PAPER_HISTORY_KEY,
      PAPER_HISTORY_TTL_MS,
      PAPER_HISTORY_MAX_QUESTIONS,
      PAPER_HISTORY_MAX_LINES,
      hasSubstantialPaperEntry,
      trimPaperHistory,
      buildPaperHistoryRecord,
      evaluatePaperHistoryRecord,
      appendSessionSeparatorIfNeeded,
      formatPaperSessionLabel,
      resolveAuthFormAttrs,
      ADAPTIVE_SKIP_FRAMES,
      ADAPTIVE_CAMERA_SKIP_FRAMES,
      ADAPTIVE_PLAY_ZOOM_SKIP_FRAMES,
      ADAPTIVE_PAPER_ZOOM_SKIP_FRAMES,
      WORD_ID_MIGRATION,
      normalizeMigrationArg,
      canonicalizeWordId,
      isRemovedWordId,
      normalizeStatForMerge,
      mergeTwoWordStats,
      migrateStatsMap,
      migrateSessionSnapshot,
      getWordPlacementsMeta,
      gradesOfWordId,
      posBadgeHtml,
      gradeTierBadgesHtml,
      resolveRestoredQueueItem,
      summarizeTierStats,
      summarizeGradeStatsPure,
      summarizeAllStatsPure,
      computePartPages,
      orderUnseenWave,
      orderFourPriorityBands,
      isOmakaseCourse,
      getSessionTotalCount,
      sanitizeOmakaseCycleEntry,
      sanitizeOmakaseCycles,
      mergeOmakaseCycles,
      buildOmakaseCyclePure,
      prepareOmakaseSessionPure,
      consumeOmakaseWordPure,
      refillOmakaseQueuePure,
      buildQueuePure,
      CORNER_GRADE_CORE_PARTS,
      KEY_MAP,
      CODE_MAP,
      resolvePhysicalKeyIdx,
      isEditableFocusElement,
      blurNonEditableFocus,
      normalizeWordStat,
      mergeStatsFromServer,
    };
  `;
  // 同期ブロック側の mergeStatsFromServer / normalizeWordStat を実体のまま取り込み、フェーズ13 の ID 移行連携も実測する
  const normSrc = extractFunctionSource(BUILT_HTML, 'function normalizeWordStat(raw)');
  const mergeServerSrc = extractFunctionSource(BUILT_HTML, 'function mergeStatsFromServer(localStats, serverStats)');
  const ctx = vm.createContext(sandbox);
  vm.runInContext(
    block + '\n' + "const VALID_WORD_STATUS = new Set(['new', 'weak', 'learning', 'mastered']);\n" + normSrc + '\n' + mergeServerSrc + '\n' + tail,
    ctx,
  );

  return {
    ui: ctx.__ui,
    btnFullscreen,
    btnFullscreenPlay,
    toasts,
    setPerf: (v) => { nowPerf = v; },
    advancePerf: (d) => { nowPerf += d; },
    getSyncSizeCalls: () => syncSizeCalls,
    getSyncSizeArgs: () => syncSizeArgs.slice(),
    getFsRequestCalls: () => fsRequestCalls,
    getFsRequestArgs: () => fsRequestArgs.slice(),
    flushRaf() {
      const q = rafQueue.slice();
      rafQueue = [];
      for (const fn of q) fn();
    },
  };
}

test('静的契約・PWAマニフェスト・横画面ロック未使用の検証', () => {
  // 1. ビルド済みスクリプト構文チェックおよび template.html との同期一致
  assert.doesNotThrow(() => new vm.Script(extractInlineScript(BUILT_HTML)));
  // フェーズ13：__WORD_ID_MIGRATION__ はビルド時にインライン JSON へ展開されるため、テンプレート側も同 JSON へ正規化して比較する
  const migrationJson = fs.readFileSync(path.join(ROOT, 'site-src', 'app19', 'data', 'word_id_migration.json'), 'utf8');
  const migrationEmbed = JSON.stringify(JSON.parse(migrationJson)).replace(/<\//g, '<\\/');
  assert.equal(
    extractBetween(BUILT_HTML, '// TESTABLE-APP19-UI-START', '// TESTABLE-APP19-UI-END'),
    extractBetween(TEMPLATE_HTML, '// TESTABLE-APP19-UI-START', '// TESTABLE-APP19-UI-END')
      .replace(/__WORD_ID_MIGRATION__/g, migrationEmbed),
  );

  // 2. PWA マニフェストの整合性（既存語彙 manifest.json は無傷）
  const appManifest = JSON.parse(fs.readFileSync(APP_MANIFEST_PATH, 'utf8'));
  assert.equal(appManifest.display, 'standalone');
  assert.equal(appManifest.start_url, './index.html');
  assert.ok(Array.isArray(appManifest.icons) && appManifest.icons.length >= 1);
  assert.ok(fs.existsSync(path.join(ROOT, 'site', 'app19', 'favicon.svg')));

  const dataManifest = JSON.parse(fs.readFileSync(DATA_MANIFEST_PATH, 'utf8'));
  assert.equal(dataManifest.version, 3);
  assert.ok(dataManifest.total > 7000);

  // 3. 必須メタタグ・CSS・ボタン・ガード配線・横画面ロック禁止
  for (const html of [TEMPLATE_HTML, BUILT_HTML]) {
    assert.match(html, /name="apple-mobile-web-app-capable"\s+content="yes"/);
    assert.match(html, /name="mobile-web-app-capable"\s+content="yes"/);
    assert.match(html, /name="apple-mobile-web-app-status-bar-style"\s+content="black-translucent"/);
    assert.match(html, /name="theme-color"/);
    assert.match(html, /rel="manifest"\s+href="\.\/app-manifest\.json"/);
    assert.match(html, /height:\s*100dvh/);
    assert.match(html, /id="btn-fullscreen-play"/);
    assert.match(html, /id="btn-fullscreen"/);
    assert.match(html, /id="btn-simple-play"/);
    assert.match(html, /id="btn-simple"/);
    assert.match(html, /id="btn-user-badge"/);
    assert.match(html, /syncCornerUserControls\(store\.learner\?\.nickname \|\| '', btnUserBadge, userBadgeNameEl, btnCourse\)/);
    assert.doesNotMatch(html, /id="btn-res-logout"/, '完了レポートに交代（ログアウト）ボタンを含めない（誤タップ防止）');
    assert.match(html, /id="sheet-confirm-user"/);
    assert.match(html, /id="btn-confirm-user-ok"/);
    assert.match(html, /id="btn-confirm-user-switch"/);
    assert.match(html, /drawPaperHeader\(paperCtx,\s*w,\s*titleY\)/);
    assert.doesNotMatch(html, /drawTypewriterLineCenter\(paperCtx,\s*'THE BEGINNING'/);
    assert.match(html, /docCtx\.fillText\('THE BEGINNING'/, '左下装飾原稿の THE BEGINNING は維持');
    assert.match(html, /app_set_simple_mode/);
    assert.match(html, /document\.addEventListener\('fullscreenchange',\s*\(\)\s*=>\s*\{\s*syncFullscreenButtons\(\);\s*scheduleSyncSize\(true\);\s*\}\)/);
    assert.match(html, /document\.addEventListener\('webkitfullscreenchange',\s*\(\)\s*=>\s*\{\s*syncFullscreenButtons\(\);\s*scheduleSyncSize\(true\);\s*\}\)/);
    assert.match(html, /orientationchange/);
    assert.match(html, /visualViewport\?\.addEventListener\('resize'/);
    assert.match(html, /window\.addEventListener\('pointerup',\s*\(\)\s*=>\s*releaseSheetClickGuardOnPointerEnd\(\)\)/);
    assert.match(html, /window\.addEventListener\('pointercancel',\s*\(\)\s*=>\s*releaseSheetClickGuardOnPointerEnd\(\)\)/);
    assert.doesNotMatch(html, /orientation\.lock/, '横画面自動ロックは禁止');
    assert.match(html, /shouldShowAnswerUnderlines\(\{[\s\S]*?isPracticing[\s\S]*?finished:\s*quiz\.finished[\s\S]*?mode:\s*quiz\.mode[\s\S]*?hasTarget:\s*!!activeTarget[\s\S]*?\}\)/);
    assert.match(html, /buildAnswerUnderlineSlots\(activeTarget\.en,\s*typedBuffer\.length,\s*22\)/);
    assert.doesNotMatch(html, /fillText\([^\n]*?targetEn\[i\]\s*:\s*'_'/, '旧ヒントの未開示 _ 描画は下線プリ印字へ統合し除去されていること');
    // フェーズ 5 契約：UI・WASM 配線・左上トースト・検索リンク（#btn-case-play はプレイ中バーから撤去済み）
    assert.match(html, /id="btn-case"/);
    assert.doesNotMatch(html, /id="btn-case-play"/);
    assert.match(html, /id="btn-settings"/);
    assert.match(html, /id="sheet-settings"/);
    assert.match(html, /id="btn-bgm-stop"/);
    assert.match(html, /app_restore_paper_state/);
    assert.match(html, /app_wake/);
    assert.match(html, /app_pick_paper_px/);
    assert.match(html, /class="word-search-link"/);
    assert.doesNotMatch(html, /\.toast\s*\{[^}]*left:\s*50%/, 'トーストは左上配置へ変更済みで中央配置が残っていないこと');
    assert.match(html, /\.toast\s*\{[^}]*left:\s*max\(12px,\s*env\(safe-area-inset-left\)\)[^}]*pointer-events:\s*none/);
    // ログインPIN 4〜6桁半角英数字対応の静的契約
    assert.match(html, /id="sync-pin"[^>]*maxlength="6"/);
    assert.doesNotMatch(html, /id="sync-pin"[^>]*inputmode=/);
    assert.match(html, /ctx\.fillText\(pin\.split\(''\)\.join\('  '\),\s*152,\s*538,\s*900\)/);
    assert.match(html, /ctx\.fillText\('ログイン PIN',\s*148,\s*478\)/);
  }
  // ビルド済み単一 HTML には App19Gymnopedie が埋め込まれていること
  assert.match(BUILT_HTML, /App19Gymnopedie/);
  assert.doesNotMatch(BUILT_HTML, /__GYMNOPEDIE_JS__/);

  // 全5シート（course / settings / karte / result / confirm-user）click リスナー冒頭にガードがあること
  const guardMatches = BUILT_HTML.match(/if \(shouldBlockSheetClick\(\)\) \{ e\.preventDefault\(\); e\.stopPropagation\(\); return; \}/g) || [];
  assert.equal(guardMatches.length, 5);
});

test('タッチ貫通ガード: canvas pointerdown 起点のゴーストクリックのみブロックし、長押し・450ms後・通常ボタン操作も正確動作', () => {
  const h = createUiHarness({ initialPerf: 1000 });

  // 1. 通常ボタン（下部ボタン／キーボード等）経由で開いた直後はガード未発火 → 即座に操作可能
  assert.equal(h.ui.shouldBlockSheetClick(), false);
  h.ui.releaseSheetClickGuardOnPointerEnd();
  assert.equal(h.ui.shouldBlockSheetClick(), false);

  // 2. canvas pointerdown でシートが開いた瞬間（短押し）
  h.ui.armSheetClickGuard();
  assert.equal(h.ui.shouldBlockSheetClick(), true);
  h.advancePerf(80); // t=1080 で指を離す
  h.ui.releaseSheetClickGuardOnPointerEnd();
  assert.equal(h.ui.shouldBlockSheetClick(), true); // 直後の合成 click をブロック
  h.advancePerf(449); // t=1529（450ms未満）
  assert.equal(h.ui.shouldBlockSheetClick(), true);
  h.advancePerf(1); // t=1530（450ms到達）
  assert.equal(h.ui.shouldBlockSheetClick(), false);

  // 3. 500ms 以上の長押し後に指を離すケースでも確実にブロック
  h.setPerf(3000);
  h.ui.armSheetClickGuard();
  h.advancePerf(700); // t=3700（まだ指を離していない）
  assert.equal(h.ui.shouldBlockSheetClick(), true);
  h.ui.releaseSheetClickGuardOnPointerEnd(); // t=3700 で離す → 4150 まで延長
  h.advancePerf(10); // t=3710 合成 click
  assert.equal(h.ui.shouldBlockSheetClick(), true);
  h.advancePerf(439); // t=4149
  assert.equal(h.ui.shouldBlockSheetClick(), true);
  h.advancePerf(1); // t=4150
  assert.equal(h.ui.shouldBlockSheetClick(), false);
});

test('誤答赤字スペル: 短語・中語・長語・ハイフン語・複数語の折り返し・フォントサイズ・送り量・非重複間隔', () => {
  const h = createUiHarness();

  // 短語（1〜6文字）: 1行・56px・1行送り
  const shortItem = h.ui.makeCorrectionTapeItem('apple');
  assert.equal(shortItem.text, '→ APPLE');
  assert.deepEqual(JSON.parse(JSON.stringify(shortItem.lines)), ['APPLE']);
  assert.equal(h.ui.getCorrectionLayout(shortItem.lines).fontSize, 56);
  assert.equal(h.ui.correctionFeedLines(shortItem), 1.05);

  // 中語（7〜9文字）: 1行・50px
  const medItem = h.ui.makeCorrectionTapeItem('important');
  assert.deepEqual(JSON.parse(JSON.stringify(medItem.lines)), ['IMPORTANT']);
  assert.equal(h.ui.getCorrectionLayout(medItem.lines).fontSize, 50);
  assert.equal(h.ui.correctionFeedLines(medItem), 1.05);

  // 10文字単一語: 1行・46px
  const tenItem = h.ui.makeCorrectionTapeItem('dictionary');
  assert.deepEqual(JSON.parse(JSON.stringify(tenItem.lines)), ['DICTIONARY']);
  assert.equal(h.ui.getCorrectionLayout(tenItem.lines).fontSize, 46);

  // 長語（11文字以上）: 偽ハイフンを足さず均等2行折り返し・44〜48px帯・2行送り
  const long1 = h.ui.makeCorrectionTapeItem('international');
  assert.equal(long1.text, '→ INTERNATIONAL');
  assert.equal(long1.lines.length, 2);
  assert.equal(long1.lines.join(''), 'INTERNATIONAL');
  assert.ok(!long1.lines[0].endsWith('-'), '単一語に偽ハイフンを付与しない');
  const layoutLong1 = h.ui.getCorrectionLayout(long1.lines);
  assert.ok(layoutLong1.fontSize >= 44 && layoutLong1.fontSize <= 48);
  assert.equal(h.ui.correctionFeedLines(long1), 1.65);

  const long2 = h.ui.makeCorrectionTapeItem('telecommunications');
  assert.equal(long2.lines.length, 2);
  assert.equal(long2.lines.join(''), 'TELECOMMUNICATIONS');
  const layoutLong2 = h.ui.getCorrectionLayout(long2.lines);
  assert.ok(layoutLong2.fontSize >= 44 && layoutLong2.fontSize <= 48);

  // ハイフン付き長語: ハイフン直後で2行折り返し
  const hyph = h.ui.makeCorrectionTapeItem('self-control');
  assert.deepEqual(JSON.parse(JSON.stringify(hyph.lines)), ['SELF-', 'CONTROL']);
  assert.equal(h.ui.correctionFeedLines(hyph), 1.65);

  // 複数語（スペース入り）: 単語境界で均等2行折り返し
  const multi1 = h.ui.makeCorrectionTapeItem('mobile phone');
  assert.deepEqual(JSON.parse(JSON.stringify(multi1.lines)), ['MOBILE', 'PHONE']);
  assert.equal(h.ui.getCorrectionLayout(multi1.lines).fontSize, 48);
  assert.equal(h.ui.correctionFeedLines(multi1), 1.65);

  const multi2 = h.ui.makeCorrectionTapeItem('take care of');
  assert.deepEqual(JSON.parse(JSON.stringify(multi2.lines)), ['TAKE', 'CARE OF']);
  assert.equal(h.ui.correctionFeedLines(multi2), 1.65);

  const multi3 = h.ui.makeCorrectionTapeItem('all over the world');
  assert.deepEqual(JSON.parse(JSON.stringify(multi3.lines)), ['ALL OVER', 'THE WORLD']);
  assert.equal(h.ui.correctionFeedLines(multi3), 1.65);

  // 180°回転後の下基準描画：上側赤区切り線(blockTop-16.0) と上側直前お題の下端(blockTop-38) が重ならないこと
  for (const item of [shortItem, medItem, long1, long2, multi1]) {
    const lay = h.ui.getCorrectionLayout(item.lines);
    const curBottomY = 2048 - 32;
    const blockH = (item.lines.length - 1) * lay.lineStep + lay.fontSize;
    const blockTop = curBottomY - blockH;
    const ruleTop = blockTop - 16.0;
    const prevBottom = blockTop - 38;
    assert.ok(prevBottom < ruleTop, `上側直前お題下端(${prevBottom})が赤区切り線上端(${ruleTop})と重ならないこと`);
  }
});

test('全画面トグル: 標準/WebKit/Android PWAイマーシブ切替・navigationUIフォールバック・iOS/非対応/fullscreen起動ガード', async () => {
  const ANDROID_UA = 'Mozilla/5.0 (Linux; Android 14; Pixel 8) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/126.0 Mobile Safari/537.36';
  const PC_UA = 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/126.0.0.0 Safari/537.36';
  const IPAD_UA = 'Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/18.5 Safari/605.1.15';
  const IPHONE_UA = 'Mozilla/5.0 (iPhone; CPU iPhone OS 18_5 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/18.5 Mobile/15E148 Safari/604.1';

  // 1. 標準 Fullscreen API 対応環境（通常タブ）
  const std = createUiHarness({ fullscreenMode: 'standard', userAgent: PC_UA, platform: 'Win32', maxTouchPoints: 0 });
  std.ui.syncFullscreenButtons();
  assert.equal(std.ui.shouldHideFullscreenButtons(), false);
  assert.equal(std.btnFullscreen.style.display, '');
  assert.equal(std.btnFullscreenPlay.style.display, '');
  assert.equal(std.btnFullscreen.getAttribute('aria-hidden'), undefined);
  assert.equal(std.btnFullscreenPlay.getAttribute('aria-hidden'), undefined);
  assert.equal(std.btnFullscreen.textContent, '⛶ 全画面');
  assert.equal(std.btnFullscreenPlay.textContent, '⛶ 全画面');
  assert.equal(std.btnFullscreen.getAttribute('aria-pressed'), 'false');

  // 通常 scheduleSyncSize() は force=false を渡し既存デバウンス挙動を維持する
  std.ui.scheduleSyncSize();
  std.flushRaf();
  assert.deepEqual(std.getSyncSizeArgs(), [false, false]);

  const r1 = await std.ui.toggleFullscreen();
  assert.equal(r1.ok, true);
  assert.equal(r1.active, true);
  assert.equal(std.getFsRequestCalls(), 1);
  assert.deepEqual(JSON.parse(JSON.stringify(std.getFsRequestArgs()[0])), { navigationUI: 'hide' });
  assert.equal(std.btnFullscreen.textContent, '⛶ 解除');
  assert.equal(std.btnFullscreenPlay.textContent, '⛶ 解除');
  assert.equal(std.btnFullscreen.getAttribute('aria-pressed'), 'true');
  assert.equal(std.btnFullscreenPlay.getAttribute('aria-pressed'), 'true');
  assert.equal(std.getSyncSizeCalls(), 3);
  std.flushRaf();
  assert.equal(std.getSyncSizeCalls(), 4);
  assert.deepEqual(std.getSyncSizeArgs().slice(2), [true, true]);

  const r2 = await std.ui.toggleFullscreen();
  assert.equal(r2.ok, true);
  assert.equal(r2.active, false);
  assert.equal(std.btnFullscreen.textContent, '⛶ 全画面');
  assert.equal(std.btnFullscreenPlay.textContent, '⛶ 全画面');
  assert.equal(std.btnFullscreen.getAttribute('aria-pressed'), 'false');
  std.flushRaf();
  assert.deepEqual(std.getSyncSizeArgs().slice(4), [true, true]);

  // 2. WebKit プレフィックス環境（通常タブ・非 Apple タッチ）
  const wk = createUiHarness({ fullscreenMode: 'webkit', userAgent: PC_UA, platform: 'Win32', maxTouchPoints: 0 });
  const w1 = await wk.ui.toggleFullscreen();
  assert.equal(w1.ok, true);
  assert.equal(w1.active, true);
  const w2 = await wk.ui.toggleFullscreen();
  assert.equal(w2.ok, true);
  assert.equal(w2.active, false);

  // 3. Android PWA（display-mode: standalone + Fullscreen API 対応）は両ボタン表示し、
  //    { navigationUI: 'hide' } 付き requestFullscreen でイマーシブ全画面の突入・解除ができる
  const androidPwa = createUiHarness({
    fullscreenMode: 'standard',
    displayModeStandalone: true,
    fullscreenSetsDisplayModeFullscreen: true,
    userAgent: ANDROID_UA,
    platform: 'Linux armv81',
    maxTouchPoints: 5,
  });
  androidPwa.ui.syncFullscreenButtons();
  assert.equal(androidPwa.ui.shouldHideFullscreenButtons(), false);
  assert.equal(androidPwa.btnFullscreen.style.display, '');
  assert.equal(androidPwa.btnFullscreenPlay.style.display, '');
  assert.equal(androidPwa.btnFullscreen.getAttribute('aria-hidden'), undefined);
  assert.equal(androidPwa.btnFullscreenPlay.getAttribute('aria-hidden'), undefined);
  const ap1 = await androidPwa.ui.toggleFullscreen();
  assert.equal(ap1.ok, true);
  assert.equal(ap1.active, true);
  assert.equal(androidPwa.getFsRequestCalls(), 1);
  assert.deepEqual(JSON.parse(JSON.stringify(androidPwa.getFsRequestArgs()[0])), { navigationUI: 'hide' });
  // 全画面突入中にブラウザが (display-mode: fullscreen) を真にしても解除ボタンを隠さないこと
  assert.equal(androidPwa.btnFullscreen.style.display, '');
  assert.equal(androidPwa.btnFullscreenPlay.style.display, '');
  assert.equal(androidPwa.btnFullscreen.textContent, '⛶ 解除');
  assert.equal(androidPwa.btnFullscreenPlay.textContent, '⛶ 解除');
  androidPwa.flushRaf();
  assert.deepEqual(androidPwa.getSyncSizeArgs(), [true, true]);
  const ap2 = await androidPwa.ui.toggleFullscreen();
  assert.equal(ap2.ok, true);
  assert.equal(ap2.active, false);
  assert.equal(androidPwa.btnFullscreen.style.display, '');
  assert.equal(androidPwa.btnFullscreen.textContent, '⛶ 全画面');
  assert.equal(androidPwa.btnFullscreenPlay.textContent, '⛶ 全画面');

  // 3b. PC / Chromebook PWA（display-mode: standalone + Fullscreen API 対応）も同様に切替可
  const pcPwa = createUiHarness({
    fullscreenMode: 'standard',
    displayModeStandalone: true,
    userAgent: PC_UA,
    platform: 'Win32',
    maxTouchPoints: 0,
  });
  pcPwa.ui.syncFullscreenButtons();
  assert.equal(pcPwa.btnFullscreen.style.display, '');
  assert.equal(pcPwa.btnFullscreenPlay.style.display, '');
  const pp1 = await pcPwa.ui.toggleFullscreen();
  assert.equal(pp1.ok, true);
  assert.equal(pp1.active, true);
  assert.deepEqual(JSON.parse(JSON.stringify(pcPwa.getFsRequestArgs()[0])), { navigationUI: 'hide' });

  // 4. navigationUI オプション非対応（TypeError：Promise reject / 同期 throw）時に引数なしへフォールバック成功
  for (const mode of ['standard-options-typeerror', 'standard-options-sync-typeerror']) {
    const fb = createUiHarness({
      fullscreenMode: mode,
      displayModeStandalone: true,
      userAgent: ANDROID_UA,
      platform: 'Linux armv81',
      maxTouchPoints: 5,
    });
    const fr = await fb.ui.toggleFullscreen();
    assert.equal(fr.ok, true, `${mode} は引数なしフォールバックで成功する`);
    assert.equal(fr.active, true);
    assert.equal(fb.getFsRequestCalls(), 2, `${mode} は {navigationUI:'hide'} → 引数なしの 2 回呼出`);
    assert.deepEqual(JSON.parse(JSON.stringify(fb.getFsRequestArgs()[0])), { navigationUI: 'hide' });
    assert.equal(fb.getFsRequestArgs()[1], undefined);
    assert.equal(fb.toasts.length, 0);
  }

  // 5. Android PWA で requestFullscreen が NotAllowedError で reject → 二重呼出せず standalone 向け案内トースト
  const rejAndroidPwa = createUiHarness({
    fullscreenMode: 'reject',
    displayModeStandalone: true,
    userAgent: ANDROID_UA,
    platform: 'Linux armv81',
    maxTouchPoints: 5,
  });
  rejAndroidPwa.ui.syncFullscreenButtons();
  assert.equal(rejAndroidPwa.btnFullscreen.style.display, '');
  const rja = await rejAndroidPwa.ui.toggleFullscreen();
  assert.equal(rja.ok, false);
  assert.equal(rja.reason, 'failed');
  assert.equal(rejAndroidPwa.getFsRequestCalls(), 1, 'NotAllowedError では引数なし再試行を行わない');
  assert.equal(rejAndroidPwa.toasts.length, 1);
  assert.match(rejAndroidPwa.toasts[0], /これ以上の全画面切替に対応していません/);

  // 6. iPadOS PWA（MacIntel + maxTouchPoints: 5）: webkit / standard ともボタン非表示・API 未呼出
  for (const mode of ['webkit', 'standard']) {
    const ipadPwa = createUiHarness({
      fullscreenMode: mode,
      displayModeStandalone: true,
      userAgent: IPAD_UA,
      platform: 'MacIntel',
      maxTouchPoints: 5,
    });
    ipadPwa.ui.syncFullscreenButtons();
    assert.equal(ipadPwa.ui.shouldHideFullscreenButtons(), true, `iPadOS PWA (${mode}) はボタン非表示`);
    assert.equal(ipadPwa.btnFullscreen.style.display, 'none');
    assert.equal(ipadPwa.btnFullscreenPlay.style.display, 'none');
    assert.equal(ipadPwa.btnFullscreen.getAttribute('aria-hidden'), 'true');
    assert.equal(ipadPwa.btnFullscreenPlay.getAttribute('aria-hidden'), 'true');
    const rIpadPwa = await ipadPwa.ui.toggleFullscreen();
    assert.equal(rIpadPwa.ok, false);
    assert.equal(rIpadPwa.reason, 'standalone');
    assert.equal(ipadPwa.getFsRequestCalls(), 0, `iPadOS PWA (${mode}) では Fullscreen API を呼ばない`);
    assert.equal(ipadPwa.toasts.length, 1);
    assert.match(ipadPwa.toasts[0], /これ以上の全画面切替に対応していません/);
  }

  // 7. iPhone PWA（iosStandalone: true）: ボタン非表示・API 未呼出・standalone 向け制限案内トースト
  for (const mode of ['unsupported', 'webkit']) {
    const saIos = createUiHarness({
      fullscreenMode: mode,
      iosStandalone: true,
      userAgent: IPHONE_UA,
      platform: 'iPhone',
      maxTouchPoints: 5,
    });
    saIos.ui.syncFullscreenButtons();
    assert.equal(saIos.btnFullscreen.style.display, 'none');
    assert.equal(saIos.btnFullscreenPlay.style.display, 'none');
    assert.equal(saIos.btnFullscreen.getAttribute('aria-hidden'), 'true');
    assert.equal(saIos.btnFullscreenPlay.getAttribute('aria-hidden'), 'true');
    const sir = await saIos.ui.toggleFullscreen();
    assert.equal(sir.ok, false);
    assert.equal(sir.reason, 'standalone');
    assert.equal(saIos.getFsRequestCalls(), 0);
    assert.equal(saIos.toasts.length, 1);
    assert.match(saIos.toasts[0], /これ以上の全画面切替に対応していません/);
  }

  // 8. API 非対応 PWA（displayModeStandalone: true, unsupported）: ボタン非表示・API 未呼出
  const unsupPwa = createUiHarness({
    fullscreenMode: 'unsupported',
    displayModeStandalone: true,
    userAgent: ANDROID_UA,
    platform: 'Linux armv81',
    maxTouchPoints: 5,
  });
  unsupPwa.ui.syncFullscreenButtons();
  assert.equal(unsupPwa.btnFullscreen.style.display, 'none');
  assert.equal(unsupPwa.btnFullscreenPlay.style.display, 'none');
  assert.equal(unsupPwa.btnFullscreen.getAttribute('aria-hidden'), 'true');
  assert.equal(unsupPwa.btnFullscreenPlay.getAttribute('aria-hidden'), 'true');
  const up = await unsupPwa.ui.toggleFullscreen();
  assert.equal(up.ok, false);
  assert.equal(up.reason, 'standalone');
  assert.equal(unsupPwa.getFsRequestCalls(), 0);
  assert.equal(unsupPwa.toasts.length, 1);
  assert.match(unsupPwa.toasts[0], /これ以上の全画面切替に対応していません/);

  // 9. display-mode: fullscreen 起動時: ボタン非表示・API 未呼出
  const fsDisplay = createUiHarness({
    fullscreenMode: 'standard',
    displayModeFullscreen: true,
    userAgent: ANDROID_UA,
    platform: 'Linux armv81',
    maxTouchPoints: 5,
  });
  fsDisplay.ui.syncFullscreenButtons();
  assert.equal(fsDisplay.ui.isFullscreenDisplayMode(), true);
  assert.equal(fsDisplay.ui.shouldHideFullscreenButtons(), true);
  assert.equal(fsDisplay.btnFullscreen.style.display, 'none');
  assert.equal(fsDisplay.btnFullscreenPlay.style.display, 'none');
  assert.equal(fsDisplay.btnFullscreen.getAttribute('aria-hidden'), 'true');
  assert.equal(fsDisplay.btnFullscreenPlay.getAttribute('aria-hidden'), 'true');
  const fdr = await fsDisplay.ui.toggleFullscreen();
  assert.equal(fdr.ok, false);
  assert.equal(fdr.reason, 'standalone');
  assert.equal(fsDisplay.getFsRequestCalls(), 0);
  assert.equal(fsDisplay.toasts.length, 1);
  assert.match(fsDisplay.toasts[0], /これ以上の全画面切替に対応していません/);

  // 10. Fullscreen API 非対応環境（通常ブラウザ）→ ホーム画面追加トースト案内
  const unsupTab = createUiHarness({ fullscreenMode: 'unsupported' });
  unsupTab.ui.syncFullscreenButtons();
  assert.equal(unsupTab.btnFullscreen.style.display, '');
  assert.equal(unsupTab.btnFullscreenPlay.style.display, '');
  const ir = await unsupTab.ui.toggleFullscreen();
  assert.equal(ir.ok, false);
  assert.equal(ir.reason, 'unsupported');
  assert.equal(unsupTab.toasts.length, 1);
  assert.match(unsupTab.toasts[0], /ホーム画面に追加/);

  // 11. 通常タブで requestFullscreen() が reject された場合も例外にせずホーム画面案内トーストへ安全フォールバック
  const rejNormal = createUiHarness({ fullscreenMode: 'reject', userAgent: PC_UA, platform: 'Win32', maxTouchPoints: 0 });
  const rjn = await rejNormal.ui.toggleFullscreen();
  assert.equal(rjn.ok, false);
  assert.equal(rjn.reason, 'failed');
  assert.equal(rejNormal.getFsRequestCalls(), 1);
  assert.equal(rejNormal.toasts.length, 1);
  assert.match(rejNormal.toasts[0], /ホーム画面に追加/);
});

test('iPadOS/iPhone Safari 全画面: 偽キーボード警告回避で Fullscreen API を呼ばず PWA 手順案内へ', async () => {
  const IPAD_UA = 'Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/18.5 Safari/605.1.15';
  const IPHONE_UA = 'Mozilla/5.0 (iPhone; CPU iPhone OS 18_5 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/18.5 Mobile/15E148 Safari/604.1';
  const PC_UA = 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/126.0.0.0 Safari/537.36';
  const ANDROID_UA = 'Mozilla/5.0 (Linux; Android 14; Pixel 8) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/126.0 Mobile Safari/537.36';

  // 1. 純粋関数の判定
  const { ui } = createUiHarness();
  assert.equal(ui.isAppleTouchFullscreenRisk(IPAD_UA, 'MacIntel', 5), true, 'iPadOS(Macintosh+タッチ)');
  assert.equal(ui.isAppleTouchFullscreenRisk(IPHONE_UA, 'iPhone', 5), true, 'iPhone');
  assert.equal(ui.isAppleTouchFullscreenRisk('Mozilla/5.0 (iPod touch; CPU iPhone OS 15_0 like Mac OS X)', 'iPod', 5), true, 'iPod');
  assert.equal(ui.isAppleTouchFullscreenRisk(IPAD_UA, 'MacIntel', 0), false, 'タッチ非対応 Mac は対象外');
  assert.equal(ui.isAppleTouchFullscreenRisk(PC_UA, 'Win32', 0), false, 'Windows PC');
  assert.equal(ui.isAppleTouchFullscreenRisk(ANDROID_UA, 'Linux armv81', 5), false, 'Android');
  assert.equal(ui.isAppleTouchFullscreenRisk(undefined, undefined, undefined), false, '未指定は安全側で対象外');

  // 2. iPadOS（PWA 案内 API あり）: Fullscreen API を呼ばず showGuide を呼ぶ
  let guideCalls = 0;
  const ipad = createUiHarness({
    fullscreenMode: 'webkit',
    userAgent: IPAD_UA,
    platform: 'MacIntel',
    maxTouchPoints: 5,
    pwaInstallApi: { showGuide() { guideCalls++; } },
  });
  ipad.ui.syncFullscreenButtons();
  assert.equal(ipad.btnFullscreen.style.display, '', '通常タブでは全画面ボタンを表示');
  const rIpad = await ipad.ui.toggleFullscreen();
  assert.equal(rIpad.ok, false);
  assert.equal(rIpad.reason, 'apple_touch_pwa_guide');
  assert.equal(ipad.getFsRequestCalls(), 0, 'iPadOS では webkitRequestFullscreen を呼ばない');
  assert.equal(guideCalls, 1, 'showGuide を呼ぶ');
  assert.equal(ipad.toasts.length, 0, '手順シート表示時はトーストを重ねない');

  // 3. iPhone（showGuide 未定義）: 同じく API を呼ばずトーストへフォールバック
  const iphone = createUiHarness({
    fullscreenMode: 'webkit',
    userAgent: IPHONE_UA,
    platform: 'iPhone',
    maxTouchPoints: 5,
  });
  const rIphone = await iphone.ui.toggleFullscreen();
  assert.equal(rIphone.ok, false);
  assert.equal(rIphone.reason, 'apple_touch_pwa_guide');
  assert.equal(iphone.getFsRequestCalls(), 0, 'iPhone では webkitRequestFullscreen を呼ばない');
  assert.equal(iphone.toasts.length, 1);
  assert.match(iphone.toasts[0], /ホーム画面に追加/);
  assert.match(iphone.toasts[0], /警告なし/);

  // 4. PC / Android は従来どおり Fullscreen API が機能する
  const pc = createUiHarness({ fullscreenMode: 'standard', userAgent: PC_UA, platform: 'Win32', maxTouchPoints: 0 });
  pc.ui.syncFullscreenButtons();
  assert.equal(pc.btnFullscreen.style.display, '');
  const rPc = await pc.ui.toggleFullscreen();
  assert.equal(rPc.ok, true);
  assert.equal(rPc.active, true);
  assert.equal(pc.getFsRequestCalls(), 1);

  const android = createUiHarness({ fullscreenMode: 'standard', userAgent: ANDROID_UA, platform: 'Linux armv81', maxTouchPoints: 5 });
  const rAndroid = await android.ui.toggleFullscreen();
  assert.equal(rAndroid.ok, true);
  assert.equal(rAndroid.active, true);
  assert.equal(android.getFsRequestCalls(), 1);
});

test('簡易モード: 初期判定(デフォルトON・URL優先・localStorage)・トグルボタン同期・視点3スキップ・2カラム非重複レイアウト', () => {
  const h = createUiHarness();

  // 1. 初期判定（未保存はデフォルト ON、'0' 保存で OFF、URL パラメータは保存値より優先）
  assert.equal(h.ui.SIMPLE_MODE_KEY, 'app19_simple_mode_v1');
  assert.equal(h.ui.resolveInitialSimpleMode(null, null), true);
  assert.equal(h.ui.resolveInitialSimpleMode(null, '1'), true);
  assert.equal(h.ui.resolveInitialSimpleMode(null, '0'), false);
  assert.equal(h.ui.resolveInitialSimpleMode('0', '1'), false);
  assert.equal(h.ui.resolveInitialSimpleMode('0', null), false);
  assert.equal(h.ui.resolveInitialSimpleMode('1', '0'), true);
  assert.equal(h.ui.resolveInitialSimpleMode('false', '1'), false);
  assert.equal(h.ui.resolveInitialSimpleMode('true', '0'), true);

  // 2. ボタン表示・aria-pressed 同期
  const bIdle = makeFakeButton();
  const bPlay = makeFakeButton();
  h.ui.syncSimpleModeButtons(true, bIdle, bPlay);
  assert.equal(bIdle.textContent, '簡易: ON');
  assert.equal(bPlay.textContent, '簡易: ON');
  assert.equal(bIdle.getAttribute('aria-pressed'), 'true');
  assert.equal(bPlay.getAttribute('aria-pressed'), 'true');
  h.ui.syncSimpleModeButtons(false, bIdle, bPlay);
  assert.equal(bIdle.textContent, '簡易: OFF');
  assert.equal(bPlay.textContent, '簡易: OFF');
  assert.equal(bIdle.getAttribute('aria-pressed'), 'false');
  assert.equal(bPlay.getAttribute('aria-pressed'), 'false');

  // 3. 視点切替サイクル（簡易 ON は視点 3=印刷機 をスキップし [0,1,2,4] で循環）
  assert.equal(h.ui.nextIdleViewMode(0, true), 1);
  assert.equal(h.ui.nextIdleViewMode(1, true), 2);
  assert.equal(h.ui.nextIdleViewMode(2, true), 4);
  assert.equal(h.ui.nextIdleViewMode(4, true), 0);
  assert.equal(h.ui.nextIdleViewMode(3, true), 0);
  assert.equal(h.ui.nextIdleViewMode(2, false), 3);
  assert.equal(h.ui.nextIdleViewMode(3, false), 4);
  assert.equal(h.ui.nextIdleViewMode(4, false), 0);

  // 4. 2カラム非重複レイアウト（短語・複数語・長語 TELECOMMUNICATIONS=18文字 の全パターンで leftEndX < rightStartX）
  for (const len of [0, 5, 10, 12, 18, 22]) {
    const act = h.ui.computeSimplePaperRowLayout({ kind: 'active', charCount: len });
    assert.ok(act.rightStartX > act.leftEndX, `active len=${len} で左入力と右お題が重ならないこと`);
    if (len <= 18) {
      assert.equal(act.canDrawRight, true, `active len=${len} で右余白お題を描画できること`);
      assert.ok(act.rightMaxW >= 180, `active len=${len} で十分な右余白幅があること`);
    }
  }
  // 誤答行（短語・複数語・長語 18 文字）は常に赤字正解スペル用の十分な幅（>= 340px）を非重複確保
  for (const len of [3, 5, 12, 18, 22]) {
    const wr = h.ui.computeSimplePaperRowLayout({ kind: 'wrong', charCount: len });
    assert.ok(wr.rightStartX > wr.leftEndX, `wrong len=${len} で左誤答+×と右赤字正解が重ならないこと`);
    assert.equal(wr.canDrawRight, true);
    assert.ok(wr.rightMaxW >= 340, `wrong len=${len} で赤字正解スペル幅 >= 340px (${wr.rightMaxW})`);
  }
  // 正解確定行（短語・長語）も常に非重複
  for (const len of [5, 12, 18]) {
    const ok = h.ui.computeSimplePaperRowLayout({ kind: 'correct', charCount: len });
    assert.ok(ok.rightStartX > ok.leftEndX, `correct len=${len} で左正解+✓と右お題履歴が重ならないこと`);
    assert.equal(ok.canDrawRight, true);
    assert.ok(ok.rightMaxW >= 300, `correct len=${len} で右お題履歴幅 >= 300px (${ok.rightMaxW})`);
  }
});

test('識別カラー自動割当: 未ログインはニュートラル、ログイン名はヴィンテージ8色へ決定論的かつ日本語対応で割当', () => {
  const h = createUiHarness();

  // パレットは落ち着いたヴィンテージ 8 色
  assert.equal(h.ui.LEARNER_ACCENT_PALETTE.length, 8);

  // 未ログイン（空文字・空白・null・undefined）はすべてゲスト色
  for (const empty of ['', '   ', null, undefined]) {
    const g = h.ui.getLearnerAccent(empty);
    assert.equal(g.key, 'guest');
    assert.match(g.ink, /^#[0-9a-f]{6}$/i);
    assert.match(g.dot, /^#[0-9a-f]{6}$/i);
    assert.ok(g.bg && g.border && g.paperInk && g.paperLine && g.paperBand);
  }

  // 同一ニックネーム（日本語・英字・長名・前後空白含む）で決定論的に同一色
  const sampleNames = ['たろう', 'はなこ', 'けんた', 'さくら', 'taro', 'hanako', 'Kenji_01', 'あいうえおかきくけこさしすせそた'];
  const keys = new Set();
  for (const name of sampleNames) {
    const a1 = h.ui.getLearnerAccent(name);
    const a2 = h.ui.getLearnerAccent('  ' + name + '  ');
    assert.notEqual(a1.key, 'guest');
    assert.deepEqual(JSON.parse(JSON.stringify(a1)), JSON.parse(JSON.stringify(a2)));
    assert.match(a1.ink, /^#[0-9a-f]{6}$/i);
    assert.match(a1.dot, /^#[0-9a-f]{6}$/i);
    keys.add(a1.key);
  }
  assert.ok(keys.size >= 4, `複数名で複数色に分散すること (actual=${keys.size})`);

  // 返り値を書き換えても内部パレットが汚染されないこと
  const mutated = h.ui.getLearnerAccent('たろう');
  const origKey = mutated.key;
  mutated.key = 'hacked';
  assert.equal(h.ui.getLearnerAccent('たろう').key, origKey);
});

test('フェーズ8 本人確認要否: 通常版は常に確認不要、共有端末のみ5分〜30分の無操作で確認', () => {
  const h = createUiHarness();

  assert.equal(h.ui.CONFIRMED_LEARNER_KEY, 'app19_confirmed_learner_v1');
  assert.equal(h.ui.SHARED_CONFIRM_IDLE_MS, 5 * 60 * 1000);
  assert.equal(h.ui.SHARED_AUTO_LOGOUT_MS, 30 * 60 * 1000);

  // 1. 未ログイン時は共有端末でも確認不要
  assert.equal(h.ui.shouldConfirmLearnerOnStart('', '', { isShared: true, elapsedMs: 10 * 60 * 1000 }), false);
  assert.equal(h.ui.shouldConfirmLearnerOnStart('   ', '', { isShared: true, elapsedMs: 10 * 60 * 1000 }), false);
  assert.equal(h.ui.shouldConfirmLearnerOnStart(null, null, { isShared: true, elapsedMs: 10 * 60 * 1000 }), false);

  // 2. 通常版（isShared: false または未指定）は無操作時間に関わらず確認不要
  const fiveMin = 5 * 60 * 1000;
  const thirtyMin = 30 * 60 * 1000;
  assert.equal(h.ui.shouldConfirmLearnerOnStart('たろう', '', { elapsedMs: 10 * 60 * 1000 }), false);
  assert.equal(h.ui.shouldConfirmLearnerOnStart('たろう', '', { isShared: false, elapsedMs: 10 * 60 * 1000 }), false);
  assert.equal(h.ui.shouldConfirmLearnerOnStart('たろう', 'たろう', { elapsedMs: fiveMin }), false);

  // 3. 共有端末は 5 分未満で確認不要、5 分以上 30 分未満で確認必須
  assert.equal(h.ui.shouldConfirmLearnerOnStart('たろう', '', { isShared: true, elapsedMs: fiveMin - 1 }), false);
  assert.equal(h.ui.shouldConfirmLearnerOnStart('たろう', '', { isShared: true, elapsedMs: fiveMin }), true);
  assert.equal(h.ui.shouldConfirmLearnerOnStart('たろう', '', { isShared: true, elapsedMs: thirtyMin - 1 }), true);

  // 4. 共有端末でも 30 分以上は自動ログアウト側（確認ダイアログは出さない）
  assert.equal(h.ui.shouldConfirmLearnerOnStart('たろう', '', { isShared: true, elapsedMs: thirtyMin }), false);
  assert.equal(h.ui.shouldConfirmLearnerOnStart('たろう', '', { isShared: true, elapsedMs: thirtyMin + 1000 }), false);

  // 5. skipConfirm: true は常に確認不要
  assert.equal(h.ui.shouldConfirmLearnerOnStart('たろう', '', { isShared: true, elapsedMs: 10 * 60 * 1000, skipConfirm: true }), false);

  // 6. 無操作アクション判定
  const sharedOpts = { isShared: true, hasLearner: true };
  assert.equal(h.ui.resolveSharedIdleAction(0, sharedOpts), 'none');
  assert.equal(h.ui.resolveSharedIdleAction(fiveMin - 1, sharedOpts), 'none');
  assert.equal(h.ui.resolveSharedIdleAction(fiveMin, sharedOpts), 'confirm');
  assert.equal(h.ui.resolveSharedIdleAction(thirtyMin - 1, sharedOpts), 'confirm');
  assert.equal(h.ui.resolveSharedIdleAction(thirtyMin, sharedOpts), 'auto_logout');
  assert.equal(h.ui.resolveSharedIdleAction(thirtyMin + 5000, sharedOpts), 'auto_logout');
  assert.equal(h.ui.resolveSharedIdleAction(thirtyMin, { isShared: false, hasLearner: true }), 'none');
  assert.equal(h.ui.resolveSharedIdleAction(thirtyMin, { isShared: true, hasLearner: false }), 'none');
  assert.equal(h.ui.resolveSharedIdleAction(NaN, sharedOpts), 'none');
});

test('待機バーのコースボタン常時表示: ログイン後も #btn-course を隠さず表示し、バッジはアカウント専用にする', () => {
  const h = createUiHarness();
  const cssVars = {};
  const badgeBtn = {
    style: { setProperty(k, v) { cssVars[k] = String(v); } },
    title: '',
    dataset: {},
    setAttribute() {},
  };
  const badgeNameEl = { textContent: '' };
  const courseBtn = { hidden: false, style: { display: '' } };

  // 1. 未ログイン時: 「ログイン」バッジとコースボタンの両方を表示
  const guest = h.ui.syncCornerUserControls('', badgeBtn, badgeNameEl, courseBtn);
  assert.equal(guest.loggedIn, false);
  assert.equal(courseBtn.hidden, false);
  assert.equal(courseBtn.style.display, '');
  assert.equal(badgeNameEl.textContent, 'ログイン');
  assert.equal(badgeBtn.title, 'ログイン・登録');
  assert.equal(badgeBtn.dataset.authed, '0');
  assert.equal(badgeBtn.dataset.accent, 'guest');

  // 2. ログイン中も #btn-course は常時表示（フェーズ11：コース変更の入口を1本化しない）
  const authed = h.ui.syncCornerUserControls('たろう', badgeBtn, badgeNameEl, courseBtn);
  assert.equal(authed.loggedIn, true);
  assert.equal(courseBtn.hidden, false);
  assert.equal(courseBtn.style.display, '');
  assert.equal(badgeNameEl.textContent, 'たろうさん');
  assert.equal(badgeBtn.title, 'たろうさん（アカウント・同期・交代）');
  assert.equal(badgeBtn.dataset.authed, '1');
  assert.notEqual(badgeBtn.dataset.accent, 'guest');
  assert.ok(cssVars['--badge-dot']);

  // 3. ログアウト直後（空白のみ・null含む）: ログイン状態でも非表示にされない
  const afterLogout = h.ui.syncCornerUserControls('   ', badgeBtn, badgeNameEl, courseBtn);
  assert.equal(afterLogout.loggedIn, false);
  assert.equal(courseBtn.hidden, false);
  assert.equal(courseBtn.style.display, '');
  assert.equal(badgeNameEl.textContent, 'ログイン');
  assert.equal(badgeBtn.title, 'ログイン・登録');
  assert.equal(badgeBtn.dataset.authed, '0');
  assert.equal(badgeBtn.dataset.accent, 'guest');
});

test('右下コースボタンのラベル整形: formatCornerCourseLabel が現在コース名を ▾ 付きで表す', () => {
  const h = createUiHarness();
  const label = (p) => h.ui.formatCornerCourseLabel(p);

  // 1. 初回デフォルト「★1 おまかせ」と級・パート表記
  assert.equal(label({ grade: '5', mode: 'normal', part: 0 }), '★1 おまかせ ▾');
  assert.equal(label({ grade: '5', mode: 'normal', part: 1 }), '★1 P1 ▾');
  assert.equal(label({ grade: '3', mode: 'normal', part: 2 }), '★3 P2 ▾');
  assert.equal(label({ grade: 'pre1', mode: 'normal', part: 0 }), '★6 おまかせ ▾');

  // 2. 品詞別（基本／発展）・実力テスト
  assert.equal(label({ grade: '4', mode: 'pos', pos: 'noun' }), '★2 名詞 ▾');
  assert.equal(label({ grade: '4', mode: 'pos', pos: 'noun', posTier: 'core' }), '★2 名詞 ▾');
  assert.equal(label({ grade: '4', mode: 'pos', pos: 'noun', posTier: 'extra' }), '★2 発展名詞 ▾');
  assert.equal(label({ grade: '2', mode: 'pos', pos: 'verb' }), '★5 動詞 ▾');
  assert.equal(label({ grade: '2', mode: 'pos', pos: 'verb', posTier: 'extra' }), '★5 発展動詞 ▾');
  assert.equal(label({ grade: '3', mode: 'pos', pos: 'adj', posTier: 'extra' }), '★3 発展形容詞 ▾');
  assert.equal(label({ grade: '3', mode: 'pos', pos: 'adj', posTier: 'invalid' }), '★3 形容詞 ▾');
  assert.equal(label({ grade: '5', mode: 'test' }), '★1 テスト ▾');

  // 3. 苦手集中（全レベル / 級指定）
  assert.equal(label({ grade: '5', mode: 'weak', weakScope: 'all' }), '全レベル 苦手 ▾');
  assert.equal(label({ grade: '5', mode: 'weak', weakScope: '5' }), '★1 苦手 ▾');
  assert.equal(label({ grade: '2', mode: 'weak', weakScope: 'pre2' }), '★4 苦手 ▾');

  // 4. 不正・欠損値でも既定（★1 おまかせ）へ安全にフォールバック
  assert.equal(label(null), '★1 おまかせ ▾');
  assert.equal(label({}), '★1 おまかせ ▾');
  assert.equal(label({ grade: 'unknown', mode: 'evil', part: -5 }), '★1 おまかせ ▾');
  assert.equal(label({ grade: '5', mode: 'pos', pos: 'unknown' }), '★1 名詞 ▾');
  assert.equal(label({ grade: '5', mode: 'weak', weakScope: 'nope' }), '全レベル 苦手 ▾');
  assert.equal(label({ grade: '5', mode: 'normal', part: 9999 }), '★1 発展P500 ▾');
});

test('フェーズ11 右下 UI 静的契約: コースボタン常時表示・現在コース名・役割分離・初回デフォルトおまかせ', () => {
  for (const html of [TEMPLATE_HTML, BUILT_HTML]) {
    // 1. ボタン配置: 下部バー（▶スタート → 現在コース名 → ユーザーバッジ → 交代）、右上バー（検索 → カルテ → 視点 → 設定）
    const cornerBottomMatch = html.match(/<div class="corner-bar">([\s\S]*?)<\/div>/);
    const cornerTopMatch = html.match(/<div class="corner-bar-top"[^>]*>([\s\S]*?)<\/div>/);
    assert.ok(cornerBottomMatch, '下部バー .corner-bar が存在すること');
    assert.ok(cornerTopMatch, '右上バー .corner-bar-top が存在すること');
    const bottomHtml = cornerBottomMatch[1];
    const topHtml = cornerTopMatch[1];
    const iStart = bottomHtml.indexOf('id="btn-start"');
    const iCourse = bottomHtml.indexOf('id="btn-course"');
    const iBadge = bottomHtml.indexOf('id="btn-user-badge"');
    const iSwitch = bottomHtml.indexOf('id="btn-shared-switch"');
    const iSearch = topHtml.indexOf('id="btn-word-search"');
    const iKarte = topHtml.indexOf('id="btn-karte"');
    assert.ok(iStart >= 0 && iCourse > iStart, 'コースボタンはスタートの右隣に並ぶこと');
    assert.ok(iBadge > iCourse, 'ユーザーバッジはコースボタンの右隣に並ぶこと');
    assert.ok(iSwitch > iBadge, '交代ボタンはバッジの右隣に並ぶこと');
    assert.ok(iSearch >= 0 && iKarte > iSearch, '検索・カルテは右上バーに並ぶこと');

    // 2. 初期ラベルは現在コース名「★1 おまかせ ▾」＋分かりやすい title / aria-label
    assert.match(html, /<button id="btn-course"[^>]*>★1 おまかせ ▾<\/button>/);
    assert.match(html, /<button id="btn-course"[^>]*title="コース選択（現在: ★1 おまかせ）"/);
    assert.match(html, /<button id="btn-course"[^>]*aria-label="コースを選ぶ（現在: ★1 おまかせ）"/);

    // 3. 狭幅でも崩れない省略記号スタイル
    assert.match(html, /#btn-course\s*\{\s*max-width:\s*176px;\s*overflow:\s*hidden;\s*text-overflow:\s*ellipsis;\s*white-space:\s*nowrap;/);
    assert.match(html, /#btn-course\s*\{\s*max-width:\s*108px;\s*padding:\s*6px 8px;\s*\}/);

    // 4. 役割分離: #btn-course はコースシート、#btn-user-badge は設定シートを focusAuth 付きで開く
    assert.match(html, /btnCourse\.addEventListener\('click',\s*\(\)\s*=>\s*\{\s*markUserInput\(\);\s*openCourseSheet\(\);\s*\}\);/);
    assert.match(html, /btnUserBadge\?\.addEventListener\('click',\s*\(\)\s*=>\s*\{\s*markUserInput\(\);\s*openSettingsSheet\(\{ focusAuth: true \}\);\s*\}\);/);
    assert.match(html, /btnSettings\?\.addEventListener\('click',\s*\(\)\s*=>\s*\{\s*markUserInput\(\);\s*openSettingsSheet\(\);\s*\}\);/);

    // 5. ラベル更新は formatCornerCourseLabel を経由し、updateTopChip / renderUserBadge からも同期される
    assert.match(html, /function syncCornerCourseLabel\(\) \{[\s\S]*?formatCornerCourseLabel\(store\.prefs(?:, GRADE_META)?\)/);
    assert.match(html, /const totalCount = getSessionTotalCount\(quiz\);/);
    assert.match(html, /btnCourseChip\.innerHTML = `\$\{label\} <span class="accent">\$\{cur\}\/\$\{totalCount\}<\/span>`;/);
    assert.match(html, /btnCourseChip\.innerHTML = `\$\{label\} <span class="accent">\$\{cur\}\/\$\{totalCount\}<\/span>`;[\s\S]{0,600}?syncCornerCourseLabel\(\);/);
    assert.match(html, /function renderUserBadge\(\) \{[\s\S]*?syncCornerCourseLabel\(\);/);

    // 6. 初回デフォルトは ★1 おまかせ（part: 0）＋prefsUpdatedAt スキーマ（共有端末は localStorage 非読み書きのまま）
    assert.match(html, /const defaultPrefs = \{[\s\S]*?part: 0, pos: 'noun', count: 10, hintEnabled: true,/);
    assert.match(html, /if \(isSharedDevice\) \{\s*return \{ stats: \{\}, sessions: \[\], prefs: defaultPrefs, prefsUpdatedAt: 0, omakaseCycles: \{\}, learner: null \};/);
    assert.match(html, /part: store\.prefs\.part != null \? store\.prefs\.part : 0,/);
    assert.match(html, /const prefsUpdatedAt = Math\.max\(0, Math\.round\(Number\(parsed\.prefsUpdatedAt\) \|\| 0\)\);/);
    // 7. プレイ中のチップもおまかせ表示へ統一
    assert.match(html, /id="btn-course-chip"[^>]*>★1 おまかせ /);
  }
});

test('答え文字数の区切り下線プリ印字: 表示条件・状態遷移・複数語/ハイフン語・22文字クランプ・簡易モード右余白非重複', () => {
  const h = createUiHarness();

  // 1. モード・状態別の表示／非表示
  for (const mode of ['normal', 'pos', 'weak']) {
    assert.equal(
      h.ui.shouldShowAnswerUnderlines({ isPracticing: true, finished: false, mode, hasTarget: true }),
      true,
      `練習モード(${mode})では下線を表示すること`
    );
  }
  assert.equal(
    h.ui.shouldShowAnswerUnderlines({ isPracticing: true, finished: false, mode: 'test', hasTarget: true }),
    false,
    '実力テストモードでは下線を非表示にすること'
  );
  assert.equal(
    h.ui.shouldShowAnswerUnderlines({ isPracticing: false, finished: false, mode: 'normal', hasTarget: true }),
    false,
    '待機中（試し打ち）は下線を非表示にすること'
  );
  assert.equal(
    h.ui.shouldShowAnswerUnderlines({ isPracticing: true, finished: true, mode: 'normal', hasTarget: true }),
    false,
    'セッション完了後は下線を非表示にすること'
  );
  assert.equal(
    h.ui.shouldShowAnswerUnderlines({ isPracticing: true, finished: false, mode: 'normal', hasTarget: false }),
    false,
    '対象単語なしでは下線を非表示にすること'
  );

  // 2. 通常語の typed / current / pending 遷移および超過入力（別解長語）時の安全動作
  const s0 = JSON.parse(JSON.stringify(h.ui.buildAnswerUnderlineSlots('apple', 0)));
  assert.deepEqual(s0, [
    { index: 0, kind: 'char', state: 'current' },
    { index: 1, kind: 'char', state: 'pending' },
    { index: 2, kind: 'char', state: 'pending' },
    { index: 3, kind: 'char', state: 'pending' },
    { index: 4, kind: 'char', state: 'pending' },
  ]);

  const s2 = JSON.parse(JSON.stringify(h.ui.buildAnswerUnderlineSlots('apple', 2)));
  assert.deepEqual(s2.map((x) => x.state), ['typed', 'typed', 'current', 'pending', 'pending']);

  // 別解で代表語より長い入力中（例: bike に対して bicycle=7文字入力中）でも例外なく全 char が typed
  const sOver = JSON.parse(JSON.stringify(h.ui.buildAnswerUnderlineSlots('bike', 7)));
  assert.equal(sOver.length, 4);
  assert.deepEqual(sOver.map((x) => x.state), ['typed', 'typed', 'typed', 'typed']);

  // 3. 複数語（スペース位置が space、英字が char）
  const multi1 = JSON.parse(JSON.stringify(h.ui.buildAnswerUnderlineSlots('mobile phone', 6)));
  assert.equal(multi1.length, 12);
  assert.deepEqual(multi1[6], { index: 6, kind: 'space' });
  assert.equal(multi1.filter((x) => x.kind === 'space').length, 1);
  assert.equal(multi1.filter((x) => x.kind === 'char').length, 11);
  assert.deepEqual(multi1.slice(0, 6).map((x) => x.state), ['typed', 'typed', 'typed', 'typed', 'typed', 'typed']);
  assert.deepEqual(multi1.slice(7).map((x) => x.state), ['pending', 'pending', 'pending', 'pending', 'pending']);

  const multi2 = JSON.parse(JSON.stringify(h.ui.buildAnswerUnderlineSlots('chest of drawers', 0)));
  assert.equal(multi2.length, 16);
  assert.deepEqual(multi2.filter((x) => x.kind === 'space').map((x) => x.index), [5, 8]);
  assert.equal(multi2.filter((x) => x.kind === 'char').length, 14);

  // 4. ハイフン語（'-' は通常文字と同じ char、スペースのみ space）
  const hyph1 = JSON.parse(JSON.stringify(h.ui.buildAnswerUnderlineSlots('T-shirt', 1)));
  assert.equal(hyph1.length, 7);
  assert.equal(hyph1.every((x) => x.kind === 'char'), true, 'T-shirt のハイフンも通常文字と同じ char スロットになること');
  assert.deepEqual(hyph1[1], { index: 1, kind: 'char', state: 'current' });

  const hyph2 = JSON.parse(JSON.stringify(h.ui.buildAnswerUnderlineSlots('check-in desk', 5)));
  assert.equal(hyph2.length, 13);
  assert.deepEqual(hyph2[5], { index: 5, kind: 'char', state: 'current' });
  assert.deepEqual(hyph2[8], { index: 8, kind: 'space' });
  assert.equal(hyph2.filter((x) => x.kind === 'space').length, 1);
  assert.equal(hyph2.filter((x) => x.kind === 'char').length, 12);

  // 5. 22文字クランプ
  const longSlots = JSON.parse(JSON.stringify(h.ui.buildAnswerUnderlineSlots('abcdefghijklmnopqrstuvwxyz', 0)));
  assert.equal(longSlots.length, 22);
  assert.equal(longSlots[21].index, 21);

  // 6. 簡易モード右余白レイアウト（10文字以下は不動・18文字長語でも非重複）
  const base10 = h.ui.computeSimplePaperRowLayout({ kind: 'active', charCount: 10 });
  const base5 = h.ui.computeSimplePaperRowLayout({ kind: 'active', charCount: 5 });
  assert.equal(base5.rightStartX, 536);
  assert.equal(base10.rightStartX, 536);
  assert.equal(base10.rightStartX, base5.rightStartX);
  for (const longWord of ['telecommunications', 'indefinite article']) {
    const lay = h.ui.computeSimplePaperRowLayout({ kind: 'active', charCount: longWord.length });
    assert.ok(lay.rightStartX > lay.leftEndX, `${longWord}(${longWord.length}文字)で下線と右余白お題が重ならないこと`);
    assert.equal(lay.canDrawRight, true);
  }
});

test('50単語ごとのジムノペディ第1番カウント: 確定パラメーター・初回解答のみ加算・リトライ非加算・50/100語発火', () => {
  const h = createUiHarness();
  assert.equal(h.ui.GYMNOPEDIE_MILESTONE_STEP, 50);
  assert.deepEqual(JSON.parse(JSON.stringify(h.ui.GYMNOPEDIE_DEFAULT_OPTS)), {
    preset: 'felt',
    bpm: 72,
    reverb: 0.34,
    softness: 0.58,
    volume: 0.85,
  });

  let count = 0;
  let milestone = 0;
  let triggers = [];
  for (let i = 1; i <= 105; i++) {
    // リトライ打ち直しは一切加算・発火しない
    const retryRes = h.ui.advanceGymnopedieCounter(count, milestone, true);
    assert.equal(retryRes.solvedCount, count);
    assert.equal(retryRes.lastMilestone, milestone);
    assert.equal(retryRes.shouldTrigger, false);

    const step = h.ui.advanceGymnopedieCounter(count, milestone, false);
    count = step.solvedCount;
    milestone = step.lastMilestone;
    if (step.shouldTrigger) triggers.push(count);
  }
  assert.equal(count, 105);
  assert.equal(milestone, 2);
  assert.deepEqual(triggers, [50, 100]);
});

test('短時間セッション自動復元スナップショット: 30分TTL・同一ユーザー照合・カウント保持・期限切れ/別ユーザー拒否', () => {
  const h = createUiHarness({ initialPerf: 12000 });
  assert.equal(h.ui.SESSION_SNAPSHOT_KEY, 'app19_session_snapshot_v1');
  assert.equal(h.ui.SESSION_SNAPSHOT_TTL_MS, 30 * 60 * 1000);

  const now = 1700000000000;
  const snap = h.ui.buildSessionSnapshot({
    perfNow: 12000,
    learnerNickname: 'さくら',
    gymCount: 49,
    gymMilestone: 0,
    isPracticing: true,
    viewMode: 5,
    idleViewMode: 0,
    quiz: {
      grade: '5', mode: 'normal', weakScope: 'all', lastGradeMode: 'normal',
      part: 1, pos: 'noun', count: 10, hintEnabled: true,
      queue: [{ id: 'e5:apple:noun', grade: '5', part: 1, pos: 'noun', subpos: 'noun', en: 'apple', ja: 'りんご', accepts: ['apple'] }],
      index: 0, retryMode: false, hintRevealed: 1, usedHintThisWord: true,
      startedAt: 2000, wordStartedAt: 9500, correctCount: 3, wrongWords: [], weakClearedNow: 0, finished: false,
    },
    typedBuffer: 'app',
    paperHistory: [{ text: 'DOG', ok: true, en: 'dog', correctEn: 'dog', ja: 'いぬ' }],
    tapeLines: [{ text: 'りんご', kind: 'prompt' }],
    pendingTapeFeed: 0,
    tapeGrow: 15.0, // 上限 11.0 へクランプ確認
  }, now);

  assert.equal(snap.version, 1);
  assert.equal(snap.quiz.elapsedMs, 10000);
  assert.equal(snap.quiz.wordElapsedMs, 2500);
  assert.equal(snap.tapeGrow, 11.0);

  // 29分59秒後・同一ユーザーは有効かつプレイ復帰可能
  const okRes = h.ui.evaluateSessionSnapshot(snap, 'さくら', now + 29 * 60 * 1000 + 59 * 1000);
  assert.equal(okRes.valid, true);
  assert.equal(okRes.canResumePractice, true);
  assert.equal(okRes.gymCount, 49);
  assert.equal(okRes.gymMilestone, 0);
  assert.equal(okRes.tapeGrow, 11.0);

  // 待機中スナップショット（セッション完了後など）は valid だが canResumePractice: false でカウント保持のみ
  const idleSnap = Object.assign({}, snap, { isPracticing: false });
  const idleRes = h.ui.evaluateSessionSnapshot(idleSnap, 'さくら', now + 60 * 1000);
  assert.equal(idleRes.valid, true);
  assert.equal(idleRes.canResumePractice, false);
  assert.equal(idleRes.gymCount, 49);

  // 30分 + 1ms 超過は期限切れ
  const expRes = h.ui.evaluateSessionSnapshot(snap, 'さくら', now + 30 * 60 * 1000 + 1);
  assert.equal(expRes.valid, false);
  assert.equal(expRes.reason, 'expired');

  // 別ユーザーは不一致で拒否
  const userRes = h.ui.evaluateSessionSnapshot(snap, 'たろう', now + 1000);
  assert.equal(userRes.valid, false);
  assert.equal(userRes.reason, 'user_mismatch');

  // ゲスト同士は一致、ログイン済みとゲストは不一致
  const guestSnap = Object.assign({}, snap, { learnerNickname: '' });
  assert.equal(h.ui.evaluateSessionSnapshot(guestSnap, '', now + 1000).valid, true);
  assert.equal(h.ui.evaluateSessionSnapshot(guestSnap, 'さくら', now + 1000).reason, 'user_mismatch');

  // 破損データ・別バージョンは invalid
  assert.equal(h.ui.evaluateSessionSnapshot(null, 'さくら', now).reason, 'invalid');
  assert.equal(h.ui.evaluateSessionSnapshot({ version: 2, savedAt: now }, 'さくら', now).reason, 'invalid');
});

test('おまかせ（part:0）falsy 化バグ回帰: スナップショット保持・起動時復元・?part=0 解析', () => {
  const h = createUiHarness({ initialPerf: 12000 });
  const now = 1700000000000;

  // 1. buildSessionSnapshot は quiz.part === 0（おまかせ）を 1 に変換せず 0 のまま保持する
  const snap = h.ui.buildSessionSnapshot({
    perfNow: 12000,
    quiz: {
      grade: '5', mode: 'normal', weakScope: 'all', lastGradeMode: 'normal',
      part: 0, pos: 'noun', count: 10, hintEnabled: true,
      queue: [], index: 0, startedAt: 0, wordStartedAt: 0,
      correctCount: 0, wrongWords: [], weakClearedNow: 0, finished: false,
    },
  }, now);
  assert.equal(snap.quiz.part, 0, 'おまかせ part:0 を 0 のまま保持する');
  // 未指定は 0（従来の「おまかせ」既定）、数値指定はそのまま保持する
  assert.equal(h.ui.buildSessionSnapshot({ quiz: {} }, now).quiz.part, 0);
  assert.equal(h.ui.buildSessionSnapshot({ quiz: { part: 3 } }, now).quiz.part, 3);

  // 2. 起動時スナップショット復元は q.part === 0 を falsy 落ちさせず 0 として採用する
  assert.equal(h.ui.resolveRestoredQuizPart(0, 1), 0);
  assert.equal(h.ui.resolveRestoredQuizPart('0', 1), 0);
  assert.equal(h.ui.resolveRestoredQuizPart(2, 1), 2);
  assert.equal(h.ui.resolveRestoredQuizPart(undefined, 1), 1);
  assert.equal(h.ui.resolveRestoredQuizPart(null, 0), 0);
  assert.equal(h.ui.resolveRestoredQuizPart(-1, 0), 0);
  assert.equal(h.ui.resolveRestoredQuizPart('abc', 2), 2);

  // 3. ?part= 解析は 0 を falsy 落ちさせず 0 として受け取る
  assert.equal(h.ui.parsePartParamValue('0', 1), 0);
  assert.equal(h.ui.parsePartParamValue('3', 1), 3);
  assert.equal(h.ui.parsePartParamValue('', 1), 1);
  assert.equal(h.ui.parsePartParamValue('abc', 1), 1);
  assert.equal(h.ui.parsePartParamValue('-2', 1), 1);
  assert.equal(h.ui.parsePartParamValue(null, 1), 1);

  // 4. 実装側の各経路が旧 falsy 式に戻っていないことを静的に確認
  assert.doesNotMatch(BUILT_HTML, /part:\s*Number\(q\.part\)\s*\|\|\s*1/);
  assert.doesNotMatch(BUILT_HTML, /startOpts\.part\s*=\s*parseInt\(urlPart, 10\)\s*\|\|\s*1/);
  assert.doesNotMatch(BUILT_HTML, /quiz\.part\s*=\s*Number\(q\.part\)\s*\|\|\s*quiz\.part/);
  assert.doesNotMatch(BUILT_HTML, /\(quiz\.part\s*\|\|\s*1\)\s*\+\s*1/);
  assert.match(BUILT_HTML, /quiz\.part = resolveRestoredQuizPart\(q\.part, quiz\.part\)/);
  assert.match(BUILT_HTML, /startOpts\.part = parsePartParamValue\(urlPart, 1\)/);
  assert.match(BUILT_HTML, /part: Math\.max\(0, Math\.floor\(Number\(q\.part\) \|\| 0\)\),/);
  assert.match(BUILT_HTML, /startPractice\(\{ part: Math\.min\(maxParts, \(Number\(quiz\.part\) \|\| 0\) \+ 1\) \}, false\);/);
});

test('Google検索URL・誤答正解解決・3D用紙虫眼鏡ヒットボックス判定', () => {
  const h = createUiHarness();

  // 1. URL エンコードと誤答時の正解スペル優先
  assert.equal(h.ui.buildGoogleSearchUrl('apple'), 'https://www.google.com/search?q=apple%20%E6%84%8F%E5%91%B3');
  assert.equal(h.ui.buildGoogleSearchUrl('mobile phone'), 'https://www.google.com/search?q=mobile%20phone%20%E6%84%8F%E5%91%B3');
  assert.equal(h.ui.resolveWordForSearch({ text: 'APLE', en: 'apple', correctEn: 'apple' }), 'apple');
  assert.equal(h.ui.resolveWordForSearch({ text: 'APLE', en: '', correctEn: 'apple' }), 'apple');
  assert.equal(h.ui.resolveWordForSearch({ text: 'HELLO', en: '' }), 'HELLO');
  assert.equal(h.ui.buildGoogleSearchUrl({ text: '   ', en: '' }), '');

  // 2. 3D 用紙ヒットボックス（±18px マージン・最近傍選択・範囲外 null）
  const boxes = [
    { x: 400, y: 1800, w: 32, h: 32, word: 'apple' },
    { x: 400, y: 1872, w: 32, h: 32, word: 'orange' },
  ];
  assert.equal(h.ui.findPaperSearchHit(boxes, 416, 1816).word, 'apple');
  assert.equal(h.ui.findPaperSearchHit(boxes, 400 - 18, 1800 - 18).word, 'apple');
  assert.equal(h.ui.findPaperSearchHit(boxes, 400 - 19, 1800), null);
  assert.equal(h.ui.findPaperSearchHit(boxes, 416, 1885).word, 'orange');
  assert.equal(h.ui.findPaperSearchHit(boxes, NaN, 1816), null);
});

test('小文字モード: 初期解決・ボタン同期・入力/正解表示フォーマット（固有名詞/略語の原表記維持）', () => {
  const h = createUiHarness();
  assert.equal(h.ui.LOWERCASE_MODE_KEY, 'app19_lowercase_mode_v1');

  // 1. 初期値解決（未保存は大文字 false が既定・'1' のみ小文字 true・localStorage 復元・URL パラメータ最優先）
  assert.equal(h.ui.resolveInitialLowercaseMode(null, null), false);
  assert.equal(h.ui.resolveInitialLowercaseMode(undefined, undefined), false);
  assert.equal(h.ui.resolveInitialLowercaseMode(null, ''), false);
  assert.equal(h.ui.resolveInitialLowercaseMode(null, '1'), true);
  assert.equal(h.ui.resolveInitialLowercaseMode(null, '0'), false);
  assert.equal(h.ui.resolveInitialLowercaseMode('1', '0'), true);
  assert.equal(h.ui.resolveInitialLowercaseMode('0', '1'), false);
  assert.equal(h.ui.resolveInitialLowercaseMode('true', null), true);
  assert.equal(h.ui.resolveInitialLowercaseMode('false', '1'), false);

  // 1b. 静的 HTML の切替ボタン初期状態が大文字デフォルト（OFF）と一致し、プレイ中バーの #btn-case-play は撤去済み
  for (const html of [TEMPLATE_HTML, BUILT_HTML]) {
    assert.doesNotMatch(html, /id="btn-case-play"/);
    assert.match(html, /<button id="btn-case" class="btn-sub settings-toggle" type="button" aria-pressed="false">小文字: OFF<\/button>/);
    // トグル切替と永続化、共有端末リセットは大文字デフォルトへ戻す
    assert.match(html, /btnCase\?\.addEventListener\('click', \(\) => \{\s*markUserInput\(\);\s*setLowercaseMode\(!lowercaseMode, true\);/);
    assert.doesNotMatch(html, /btnCasePlay\?\.addEventListener/);
    assert.match(html, /localStorage\.setItem\(LOWERCASE_MODE_KEY, lowercaseMode \? '1' : '0'\)/);
    assert.match(html, /if \(typeof setLowercaseMode === 'function'\) setLowercaseMode\(false, false\);/);
    // loadStore の既定・旧キー移行・normalizePrefs のフォールバックも大文字（false）既定
    assert.match(html, /simpleMode: true, lowercaseMode: false, muted: false, idleViewMode: 0,/);
    assert.match(html, /lowercaseMode: legacyLowerVal === '1' \? true : false/);
    assert.match(html, /: \(fb\.lowercaseMode !== undefined \? !!fb\.lowercaseMode : false\);/);
    assert.match(html, /storedLowerVal = store\.prefs\.lowercaseMode === true \? '1' : '0';/);
    // 起動時のキートップアトラス・用紙描画は lowercaseMode を参照する
    assert.match(html, /const ch = lowercaseMode \? MAIN_KEYS\[idx\]\.toLowerCase\(\) : MAIN_KEYS\[idx\];/);
    assert.match(html, /const dispText = formatTypedDisplay\(entry\.text, lowercaseMode\);/);
  }

  // 2. ボタン同期（待機バー・プレイバー）
  const elIdle = makeFakeButton();
  const elPlay = makeFakeButton();
  h.ui.syncLowercaseModeButtons(false, elIdle, elPlay);
  assert.equal(elIdle.textContent, '小文字: OFF');
  assert.equal(elIdle.getAttribute('aria-pressed'), 'false');
  assert.equal(elPlay.textContent, 'A-Z');
  assert.equal(elPlay.getAttribute('aria-pressed'), 'false');

  h.ui.syncLowercaseModeButtons(true, elIdle, elPlay);
  assert.equal(elIdle.textContent, '小文字: ON');
  assert.equal(elIdle.getAttribute('aria-pressed'), 'true');
  assert.equal(elPlay.textContent, 'a-z');
  assert.equal(elPlay.getAttribute('aria-pressed'), 'true');

  // 3. 入力文字フォーマット（小文字/大文字）
  assert.equal(h.ui.formatTypedDisplay('APPLE', true), 'apple');
  assert.equal(h.ui.formatTypedDisplay('apple', false), 'APPLE');

  // 4. 正解・ヒント表示フォーマット（小文字モード時は原表記維持＝固有名詞・略語の大文字を保持）
  for (const [word, expLower, expUpper] of [
    ['apple', 'apple', 'APPLE'],
    ['Tokyo', 'Tokyo', 'TOKYO'],
    ['I', 'I', 'I'],
    ['TV', 'TV', 'TV'],
    ['T-shirt', 'T-shirt', 'T-SHIRT'],
    ['pH', 'pH', 'PH'],
  ]) {
    assert.equal(h.ui.formatAnswerDisplay(word, true), expLower);
    assert.equal(h.ui.formatAnswerDisplay(word, false), expUpper);
  }

  // 5. 誤答ロール紙アイテムが原表記を保持しつつ折り返せること
  const corr = h.ui.makeCorrectionTapeItem('Tokyo station');
  assert.equal(corr.en, 'Tokyo station');
  assert.deepEqual(Array.from(h.ui.wrapCorrectionLines(corr.en, true)), ['Tokyo', 'station']);
});

// 実データ（6級分の収録語）をテスト用に読み込む
function loadAllSourceWords() {
  const files = [
    ['5', 'eiken5.json'], ['4', 'eiken4.json'], ['3', 'eiken3.json'],
    ['pre2', 'eiken_pre2.json'], ['2', 'eiken2.json'], ['pre1', 'eiken_pre1.json'],
  ];
  const out = [];
  for (const [grade, file] of files) {
    const raw = JSON.parse(fs.readFileSync(path.join(ROOT, 'site-src', 'app19', 'data', file), 'utf8'));
    const rows = Array.isArray(raw) ? raw : (Array.isArray(raw && raw.words) ? raw.words : []);
    for (const r of rows) {
      if (Array.isArray(r)) {
        const en = String(r[4] || '');
        const acc = Array.isArray(r[6]) && r[6].length ? r[6].map((x) => String(x)) : (en ? [en] : []);
        const tier = (r.length > 11 && String(r[11]) === 'extra') ? 'extra' : 'core';
        out.push({ id: String(r[0] || ''), grade: String(r[1] || grade), part: Number(r[2]) || 1, pos: String(r[3] || 'other'), tier, en, ja: String(r[5] || ''), accepts: acc });
      } else if (r) {
        const en = String(r.en || '');
        const acc = Array.isArray(r.accepts) && r.accepts.length ? r.accepts.map((x) => String(x)) : (en ? [en] : []);
        const tier = String(r.tier || '') === 'extra' ? 'extra' : 'core';
        out.push({ id: String(r.id || ''), grade: String(r.grade || grade), part: Number(r.part) || 1, pos: String(r.pos || 'other'), tier, en, ja: String(r.ja || ''), accepts: acc });
      }
    }
  }
  return out;
}

test('フェーズ6 収録単語検索: still 優先順位・日本語検索・級/品詞フィルタ・上限80件・複数級共有集約', () => {
  const h = createUiHarness();
  const ui = h.ui;
  const words = loadAllSourceWords();
  assert.equal(ui.WORD_SEARCH_LIMIT, 80);
  // v3 複数級共有：ユニーク語数 7,787・延べ配置数 8,073
  assert.equal(words.length, 8073);
  assert.equal(new Set(words.map((w) => w.id)).size, 7787);

  // 実データから still の 2 語（adj / adv）を動的に取得して検証
  const stillAdjRow = words.find((w) => w.en === 'still' && w.pos === 'adj');
  const stillAdvRow = words.find((w) => w.en === 'still' && w.pos === 'adv');
  assert.ok(stillAdjRow && stillAdvRow, 'still の形容詞・副詞が実データに存在する');

  // 1. still 検索（大文字小文字・前後空白を無視）: 4級（形容詞）と 3級（副詞）が最上部に並ぶ
  for (const q of ['still', 'STILL', '  Still  ']) {
    const r = ui.searchWordList(words, { query: q });
    assert.ok(r.total >= 2, 'still hits: ' + r.total);
    assert.deepEqual(
      Array.from(r.items.slice(0, 2).map((w) => `${w.grade}:${w.part}:${w.pos}`)),
      [`${stillAdjRow.grade}:${stillAdjRow.part}:adj`, `${stillAdvRow.grade}:${stillAdvRow.part}:adv`],
    );
  }
  const still = ui.searchWordList(words, { query: 'still' }).items;
  assert.match(still[0].ja, /静か/);
  assert.match(still[1].ja, /まだ/);

  // 2. 日本語クエリ: isJapaneseSearchQuery 判定＋ ja 前方一致が部分一致より上位（級順より優先）
  assert.equal(ui.isJapaneseSearchQuery('still'), false);
  assert.equal(ui.isJapaneseSearchQuery('まだ'), true);
  const jaPrefix = ui.searchWordList([
    { id: 'a', grade: '5', part: 1, pos: 'noun', en: 'alpha', ja: 'とても重要', accepts: ['alpha'] },
    { id: 'b', grade: '3', part: 2, pos: 'noun', en: 'beta', ja: '重要な', accepts: ['beta'] },
  ], { query: '重要' });
  assert.equal(jaPrefix.total, 2);
  assert.equal(jaPrefix.items[0].id, 'b'); // 前方一致(3級)が部分一致(5級)に勝つ
  assert.equal(jaPrefix.items[1].id, 'a');
  // 実データ「まだ」検索: 3級 still（副詞）が上位グループに含まれること
  const jaReal = ui.searchWordList(words, { query: 'まだ' });
  assert.ok(jaReal.total >= 1);
  assert.ok(jaReal.items.slice(0, 3).some((w) => w.grade === stillAdvRow.grade && w.part === stillAdvRow.part && w.en === 'still'));

  // 3. 英語クエリ優先順位: en完全一致 → accepts完全一致 → en前方一致 → en部分一致 → accepts部分一致
  const synth = [
    { id: 'accepts-sub', grade: '5', part: 1, pos: 'noun', en: 'rework', accepts: ['xxcatxx'] },
    { id: 'en-sub', grade: '5', part: 1, pos: 'noun', en: 'scatter', accepts: ['scatter'] },
    { id: 'en-prefix', grade: '5', part: 1, pos: 'noun', en: 'catalog', accepts: ['catalog'] },
    { id: 'accepts-exact', grade: '5', part: 1, pos: 'noun', en: 'feline', accepts: ['cat'] },
    { id: 'en-exact', grade: '5', part: 1, pos: 'noun', en: 'cat', accepts: ['cat'] },
  ];
  const ranked = ui.searchWordList(synth, { query: 'cat' });
  assert.deepEqual(Array.from(ranked.items, (w) => w.id), ['en-exact', 'accepts-exact', 'en-prefix', 'en-sub', 'accepts-sub']);
  // 同順位内は 5級 → 準1級順・パート順
  const gradeOrder = ui.searchWordList([
    { id: 'pre1', grade: 'pre1', part: 1, pos: 'noun', en: 'cat', accepts: ['cat'] },
    { id: 'g3p2', grade: '3', part: 2, pos: 'noun', en: 'cat', accepts: ['cat'] },
    { id: 'g3p1', grade: '3', part: 1, pos: 'noun', en: 'cat', accepts: ['cat'] },
    { id: 'g5', grade: '5', part: 9, pos: 'noun', en: 'cat', accepts: ['cat'] },
  ], { query: 'cat' });
  assert.deepEqual(Array.from(gradeOrder.items, (w) => w.id), ['g5', 'g3p1', 'g3p2', 'pre1']);

  // 4. 級フィルタ・品詞フィルタ
  const stillG3 = ui.searchWordList(words, { query: 'still', grade: stillAdvRow.grade });
  assert.ok(stillG3.total >= 1);
  assert.ok(stillG3.items.every((w) => w.grade === stillAdvRow.grade));
  assert.ok(stillG3.items.some((w) => w.part === stillAdvRow.part));
  const stillAdj = ui.searchWordList(words, { query: 'still', pos: 'adj' });
  assert.ok(stillAdj.total >= 1);
  assert.ok(stillAdj.items.every((w) => w.pos === 'adj'));
  assert.ok(stillAdj.items.some((w) => w.grade === stillAdjRow.grade && w.part === stillAdjRow.part));
  const stillNone = ui.searchWordList(words, { query: 'still', grade: '5', pos: 'adv' });
  assert.equal(stillNone.total, 0);

  // 5. 描画上限 80 件＋全ヒット件数（total）表示
  const many = [];
  for (let i = 0; i < 200; i++) {
    many.push({ id: 'w' + i, grade: '5', part: 1, pos: 'noun', en: 'testword' + i, ja: '試験' + i, accepts: ['testword' + i] });
  }
  const limited = ui.searchWordList(many, { query: 'test' });
  assert.equal(limited.total, 200);
  assert.equal(limited.items.length, 80);
  assert.equal(limited.limited, true);
  const small = ui.searchWordList(many.slice(0, 5), { query: 'test' });
  assert.equal(small.total, 5);
  assert.equal(small.items.length, 5);
  assert.equal(small.limited, false);
  const empty = ui.searchWordList(words, { query: '   ' });
  assert.equal(empty.total, 0);
  assert.equal(empty.items.length, 0);
});

test('フェーズ6 3D用紙ドラッグスクロール制御: ドラッグ/タップ判別・クランプ・paperViewBase リベース', () => {
  const h = createUiHarness();
  const ui = h.ui;

  // 1. ドラッグ確定しきい値（マウス 6px / タッチ 8px）
  assert.equal(ui.PAPER_DRAG_THRESHOLD_MOUSE, 6);
  assert.equal(ui.PAPER_DRAG_THRESHOLD_TOUCH, 8);
  assert.equal(ui.getPaperDragThreshold('mouse'), 6);
  assert.equal(ui.getPaperDragThreshold('touch'), 8);
  assert.equal(ui.getPaperDragThreshold('pen'), 6);
  assert.equal(ui.isPaperDragExceeded(5.9, 0, 'mouse'), false);
  assert.equal(ui.isPaperDragExceeded(6, 0, 'mouse'), true);
  assert.equal(ui.isPaperDragExceeded(7.9, 0, 'touch'), false);
  assert.equal(ui.isPaperDragExceeded(0, 8, 'touch'), true);
  assert.equal(ui.isPaperDragExceeded(3, 4, 'mouse'), false);
  assert.equal(ui.isPaperDragExceeded(NaN, undefined, 'mouse'), false);

  // 2. ドラッグ vs タップ判別
  const dragMove = ui.evaluatePaperDragMove({ dx: 15, dy: 0, pointerType: 'mouse', maxOffset: 10, startOffset: 0, deltaDist: -0.44 });
  assert.deepEqual({ dragging: dragMove.dragging, targetOffset: dragMove.targetOffset }, { dragging: true, targetOffset: 1 });
  assert.equal(ui.evaluatePaperDragMove({ dx: 2, dy: 2, pointerType: 'mouse', maxOffset: 10, startOffset: 0, deltaDist: -0.44 }).dragging, false);
  assert.equal(ui.evaluatePaperDragMove({ dx: 20, dy: 0, pointerType: 'mouse', maxOffset: 0, startOffset: 0, deltaDist: -0.44 }).dragging, false);
  // タップ判定: ドラッグ確定・キャンセルは何も起動せず、未ドラッグの hitIcon 有り=検索・無し=キー入力互換
  assert.equal(ui.resolvePaperTapAction(false, { word: 'still' }, false), 'search');
  assert.equal(ui.resolvePaperTapAction(false, null, false), 'key');
  assert.equal(ui.resolvePaperTapAction(true, { word: 'still' }, false), 'none');
  assert.equal(ui.resolvePaperTapAction(false, { word: 'still' }, true), 'none');

  // 3. 最大巻き戻しクランプ
  assert.equal(ui.PAPER_LINE_DIST, 0.44);
  // 下へ引く（deltaDist 負）→ 過去へ巻き戻し（offset 増）
  assert.ok(Math.abs(ui.computePaperDragTarget(2, -0.88, 10) - 4) < 1e-9);
  // 上へ引く（deltaDist 正）→ 最新へ（offset 減）
  assert.ok(Math.abs(ui.computePaperDragTarget(2, 0.44, 10) - 1) < 1e-9);
  // 0 未満・maxOffset 超はクランプ
  assert.equal(ui.computePaperDragTarget(0.2, 5, 10), 0);
  assert.equal(ui.computePaperDragTarget(9.5, -99, 10), 10);
  // 履歴 k 行のときの最大巻き戻しは k - 1 行
  assert.equal(ui.computePaperDragTarget(0, -99, Math.max(0, 5 - 1)), 4);
  // 非数値は安全に 0 へ
  assert.equal(ui.computePaperDragTarget(NaN, NaN, NaN), 0);

  // 4. paperViewBase リベース（差分が [-2, +10] を超えたら現在位置へ追従、offset <= 0.01 で必ず 0）
  assert.equal(ui.computePaperViewRebase(0, 0), 0);
  assert.equal(ui.computePaperViewRebase(0.009, 5), 0);     // 最新へ戻ったら base を 0 に
  assert.equal(ui.computePaperViewRebase(6, 0), 0);         // delta 6 は範囲内 → 据え置き
  assert.equal(ui.computePaperViewRebase(10, 0), 0);        // delta 10 はまだ範囲内
  assert.equal(ui.computePaperViewRebase(10.6, 0), 11);     // delta > 10 → 現在位置へリベース
  assert.equal(ui.computePaperViewRebase(7, 11), 7);        // delta -4 < -2 → 下方向へリベース
  assert.equal(ui.computePaperViewRebase(9, 11), 11);       // delta -2 は範囲内 → 据え置き
  assert.equal(ui.computePaperViewRebase(13, 11), 11);      // delta +2 は範囲内
  assert.equal(ui.computePaperViewRebase(22, 11), 22);      // delta +11 > 10 → リベース
  // 長履歴（最大 120 行）を前後に行き来しても、リベース後の差分は必ず窓内に収まる
  let base = 0;
  for (const off of [0, 5, 10, 12, 18, 30, 44, 60, 75, 90, 110, 119, 118, 115, 109, 100, 95, 80, 40, 12, 0]) {
    base = ui.computePaperViewRebase(off, base);
    if (off <= 0.01) assert.equal(base, 0);
    else assert.ok(off - base >= -2.001 && off - base <= 10.001, `offset ${off} base ${base}`);
  }
  assert.equal(base, 0);
});

test('フェーズ6 静的契約: 検索ショートカット・単語検索タブ・WASMエクスポート・TOTAL_SOUNDS=25', () => {
  for (const html of [TEMPLATE_HTML, BUILT_HTML]) {
    assert.match(html, /id="btn-word-search"/);
    assert.match(html, /data-ktab="search"/);
    assert.match(html, /id="karte-search-input"/);
    assert.match(html, /const TOTAL_SOUNDS = 25;/);
    assert.match(html, /app_set_paper_view/);
    assert.match(html, /app_set_paper_view_base/);
    assert.match(html, /app_get_paper_view/);
    assert.match(html, /app_pick_paper_dist/);
  }
  // 収録単語検索はタブを開いたときだけ未読込の級を並列フェッチする（起動時は従来どおり軽量）
  assert.match(TEMPLATE_HTML, /function triggerWordSearchLoad/);
  assert.match(TEMPLATE_HTML, /ensureGradeLoaded\(id, !!forceRetry\)/);
  // 検索入力中に 3D タイプライターへキーが漏れない既存ガードを維持
  assert.match(TEMPLATE_HTML, /anySheetOpen\(\) \|\| isEditableFocusElement\(document\.activeElement\)/);
});

test('コース表記刷新: ★1〜★6 定義・累計語数算出・目安ガイド／目安一覧の契約・旧表記の除去', () => {
  const { ui } = createUiHarness();

  // 1. GRADES 6段階の定義（内部 id は不変・表示は ★1〜★6・計画書 §4.5 確定文言）
  const EXPECTED_GRADES = [
    { id: '5', short: '★1', label: '★1', cumRange: '★1', guide: '英検5級合格〜網羅目安（中学入門）', shortGuide: '5級合格〜網羅' },
    { id: '4', short: '★2', label: '★2', cumRange: '★1〜2', guide: '英検4級合格〜網羅目安（中学基礎）', shortGuide: '4級合格〜網羅' },
    { id: '3', short: '★3', label: '★3', cumRange: '★1〜3', guide: '英検3級合格〜網羅目安（中学卒業・高校入試）', shortGuide: '3級合格〜網羅' },
    { id: 'pre2', short: '★4', label: '★4', cumRange: '★1〜4', guide: '英検準2級合格〜網羅目安（高校標準）', shortGuide: '準2級合格〜網羅' },
    { id: '2', short: '★5', label: '★5', cumRange: '★1〜5', guide: '英検2級合格〜網羅目安（高校卒業・共通テスト）', shortGuide: '2級合格〜網羅' },
    { id: 'pre1', short: '★6', label: '★6', cumRange: '★1〜6', guide: '英検準1級挑戦・網羅目安（難関大レベル）', shortGuide: '準1級挑戦・網羅' },
  ];
  const gradesBlock = extractBetween(TEMPLATE_HTML, 'const GRADES = [', '];');
  for (const g of EXPECTED_GRADES) {
    const needle = `{ id: '${g.id}', short: '${g.short}', label: '${g.label}', cumRange: '${g.cumRange}', guide: '${g.guide}', shortGuide: '${g.shortGuide}' }`;
    assert.ok(gradesBlock.includes(needle), `GRADES 定義に ${needle} があること`);
  }
  for (const html of [TEMPLATE_HTML, BUILT_HTML]) {
    assert.match(html, /function getGradeWordStats\(gradeId, gradesList, metaMap\)/);
    assert.match(html, /function getGradeCumulativeCount\(gradeId, gradesList, metaMap\)/);
    assert.match(html, /function formatWordCount\(n\)/);
  }

  // 2. 累計語数はマニフェストの uniqueCumulative から動的算出（水増しなし・単体/基本/累計とも data と一致）
  const dataManifest = JSON.parse(fs.readFileSync(DATA_MANIFEST_PATH, 'utf8'));
  const metaMap = new Map(dataManifest.grades.map((g) => [g.grade, g]));
  const expectedUniqueCum = { '5': 700, '4': 1279, '3': 2244, 'pre2': 3138, '2': 4988, 'pre1': 7787 };
  for (const g of EXPECTED_GRADES) {
    const meta = metaMap.get(g.id);
    const total = Number(meta.total);
    const coreCount = Number(meta.coreCount);
    const stat = ui.getGradeWordStats(g.id, EXPECTED_GRADES, metaMap);
    assert.equal(stat.count, total, `${g.short} 単体収録語数`);
    assert.equal(stat.coreCount, coreCount, `${g.short} 基本語数`);
    assert.equal(stat.cumulative, expectedUniqueCum[g.id], `${g.short} ユニーク累計語数`);
    assert.equal(ui.getGradeCumulativeCount(g.id, EXPECTED_GRADES, metaMap), expectedUniqueCum[g.id]);
  }
  assert.equal(ui.formatWordCount(1279), '1,279');
  assert.equal(ui.formatWordCount(7787), '7,787');
  assert.equal(ui.formatWordCount(0), '0');

  // 3. コース選択モーダルの契約（ガイドバー直下配置・トグル・早見表・選択処理）
  assert.match(TEMPLATE_HTML, /id="course-grades"[^>]*><\/div>\s*<div id="course-level-guide-wrap" class="level-guide-wrap">\s*<div id="course-level-guide" class="level-guide" hidden><\/div>\s*<div id="course-level-guide-table" class="level-guide-table" hidden><\/div>\s*<\/div>/);
  for (const html of [TEMPLATE_HTML, BUILT_HTML]) {
    assert.match(html, /function renderCourseLevelGuide\(isWeakTab\)/);
    assert.match(html, /id="btn-level-guide-toggle"[^>]*aria-expanded=/);
    assert.match(html, /aria-controls="course-level-guide-table"/);
    assert.match(html, /目安一覧/);
    assert.match(html, /data-guide-grade="\$\{g\.id\}"/);
    assert.match(html, /courseLevelGuideOpen = !courseLevelGuideOpen/);
    assert.match(html, /\.level-guide\[hidden\] \{ display: none; \}/);
    assert.match(html, /\.level-guide-table\[hidden\] \{ display: none; \}/);
    // 苦手集中タブではガイドバー／早見表を非表示にする
    assert.match(html, /if \(isWeakTab\) \{\s*courseLevelGuideEl\.hidden = true;/);
    // オーバーレイ型ドロップダウン（ラッパー relative・早見表 absolute・不透明背景＋影）
    assert.match(html, /\.level-guide-wrap \{ position: relative; \}/);
    assert.match(html, /\.level-guide-table \{\s*position: absolute; left: 0; right: 0; top: calc\(100% \+ 4px\); z-index: 15;/);
    assert.match(html, /background: linear-gradient\(180deg, #fbf6ea 0%, #f1e7d2 100%\);/);
    assert.match(html, /box-shadow: 0 10px 24px rgba\(30, 18, 6, \.34\)/);
    // モバイル幅は 2 行構成（区切り｜を隠して count / guide を別 span で積む）
    assert.match(html, /class="lg-count-part"><span class="lg-level">/);
    assert.match(html, /<span class="lg-sep">｜<\/span>/);
    assert.match(html, /class="lg-guide-part"><span class="lg-guide-label">目安：<\/span>/);
    assert.match(html, /@media \(max-width: 560px\) \{\s*\.level-guide \{ align-items: flex-start;/);
    assert.match(html, /\.level-guide-text \{ display: flex; flex-direction: column;/);
    assert.match(html, /\.level-guide-text \.lg-sep \{ display: none; \}/);
    assert.match(html, /text-wrap: pretty; word-break: auto-phrase;/);
    // 行クリックでレベル選択して即時保存・閉じる／ガイドバー外クリックで閉じる
    assert.match(html, /if \(btn\.dataset\.guideGrade\) \{[\s\S]*?courseLevelGuideOpen = false;\s*commitDraftCourseChange\(\);\s*renderCourseSheet\(\);/);
    assert.match(html, /e\.target\.closest\('#course-level-guide-wrap'\)/);
    assert.match(html, /if \(courseLevelGuideOpen && !guideWrapHit\) \{\s*courseLevelGuideOpen = false;/);
  }

  // 4. UI 全般の表記統一（旧「全級」「5級 P1」が残っていない）
  for (const html of [TEMPLATE_HTML, BUILT_HTML]) {
    assert.doesNotMatch(html, /全級/, '旧「全級」表記が残っていないこと');
    assert.doesNotMatch(html, /5級 P1/, '旧「5級 P1」表記が残っていないこと');
    assert.match(html, /id="btn-course-chip"[^>]*>★1 おまかせ /);
    assert.match(html, /label = '全レベル 苦手'/);
    assert.match(html, /全レベルまとめて\(/);
    assert.match(html, /\? '全レベル'/);
    assert.match(html, /data-guide-grade="\$\{g\.id\}"/);
    // カルテ達成度カード：★N 見出し＋shortGuide
    assert.match(html, /<span>\$\{g\.label\}<\/span><span class="grade-guide-short">\$\{g\.shortGuide\}<\/span>/);
    // カルテのタブ見出しは「レベル別習熟度」（旧「級別習熟度」は残さない）
    assert.match(html, /data-ktab="summary">レベル別習熟度</);
    assert.doesNotMatch(html, /級別習熟度/, '旧「級別習熟度」表記が残っていないこと');
    // 単語検索フィルター：レベル: ／ すべて ／ 先頭品詞バッジ＋末尾レベル区分バッジ群
    assert.match(html, /<span class="seg-label">レベル:<\/span>/);
    assert.match(html, /\[\{ id: 'all', label: 'すべて' \}\]/);
    assert.match(html, /posBadgeHtml\(w\.pos, w\.subpos\)[\s\S]*?gradeTierBadgesHtml\(w\)/);
    // 1 行ガイドバーは基本・全・累計を動的表記
    assert.match(html, /基本\$\{formatWordCount\(gs\.coreCount\)\}語・全\$\{formatWordCount\(gs\.count\)\}語/);
    assert.match(html, /累計\$\{formatWordCount\(gs\.cumulative\)\}語/);
  }
});

test('BGM 再生バッジと一時通知の重なり回避契約', () => {
  for (const html of [TEMPLATE_HTML, BUILT_HTML]) {
    // .bgm-pill は画面左上（top 指定）へ移動し、bottom 指定が残っていないこと
    assert.match(html, /\.bgm-pill\s*\{[^}]*top:\s*max\(8px,\s*env\(safe-area-inset-top\)\)/);
    assert.doesNotMatch(html, /\.bgm-pill\s*\{[^}]*bottom:/, '.bgm-pill に bottom 指定が残っていないこと');
    // 狭幅プレイ中は .play-bar 直下へ退避
    assert.match(
      html,
      /@media \(max-width: 720px\)\s*\{\s*body\.is-practicing \.bgm-pill\s*\{\s*top:\s*max\(40px,\s*calc\(env\(safe-area-inset-top\) \+ 36px\)\);/,
    );
    // BGM 再生中は通知を .bgm-pill の下へ逃がす（広幅・狭幅プレイ中の 3 者非重複）
    assert.match(html, /body\.is-bgm-playing \.toast\s*\{[^}]*top:\s*max\(46px,\s*calc\(env\(safe-area-inset-top\) \+ 44px\)\)/);
    assert.match(html, /body\.is-practicing\.is-bgm-playing \.toast\s*\{[^}]*top:\s*max\(76px,\s*calc\(env\(safe-area-inset-top\) \+ 72px\)\)/);
    // コンパクト表示の .bgm-pill とプレイ中の退避位置
    assert.match(html, /\.bgm-pill \{ left: max\(8px,\s*env\(safe-area-inset-left\)\); padding: 4px 8px; min-height: 26px; font-size: 10\.5px; \}/);
    // 36px への退避は幅 520px 以下に限定（高さ 460px 以下のみの横向き画面には適用しない）
    assert.match(
      html,
      /@media \(max-width: 520px\) \{\s*body\.is-practicing \.bgm-pill \{ top: max\(36px,\s*calc\(env\(safe-area-inset-top\) \+ 32px\)\); \}/,
    );
    const compactBlock = html.match(/@media \(max-width: 520px\), \(max-height: 460px\) \{[\s\S]*?\n  \}/);
    assert.ok(compactBlock, '狭幅・低高さのコンパクト用メディアクエリが存在すること');
    assert.doesNotMatch(compactBlock[0], /body\.is-practicing \.bgm-pill/, '高さ 460px 以下のみの横向き画面では 36px 退避を適用しないこと');
    // 再生状態を body.is-bgm-playing へ同期
    assert.match(
      html,
      /function syncBgmStopButton\(\) \{[\s\S]*?document\.body\.classList\.toggle\('is-bgm-playing', active\);[\s\S]*?btnBgmStop\.classList\.toggle\('playing', active\);/,
    );
  }
});

// ===== フェーズ7 Stage 2（P7-3〜P7-6：JS / CSS / Web Audio）回帰テスト =====

test('P7-3 static contract: rAF 完全スリープ＆統一復帰 wakeLoop・syncSize デバウンス・観測フック', () => {
  for (const html of [TEMPLATE_HTML, BUILT_HTML]) {
    // rAF 完全スリープと統一復帰入口
    assert.match(html, /let loopSleeping = false;/);
    assert.match(html, /function wakeLoop\(wakeWasm\) \{/);
    assert.match(html, /function enterLoopSleep\(\) \{/);
    assert.match(html, /if \(!diagHud\.isOpen\(\) && \(drew === 0 \|\| \(anySheetOpen\(\) && resting\)\)\) \{/);
    assert.match(html, /if \(loopSleeping\) return;/);
    // enterLoopSleep は直接の GL コマンドを発行せず、保留中の用紙ミップだけを flushPaperMipIfDirty() で確定する
    const sleepBody = /function enterLoopSleep\(\) \{([\s\S]*?)\n  \}/.exec(html);
    assert.ok(sleepBody, 'enterLoopSleep 関数定義');
    assert.doesNotMatch(sleepBody[1], /generateMipmap|\bgl\./, 'enterLoopSleep は GL コマンドを直接呼ばない');
    assert.match(sleepBody[1], /flushPaperMipIfDirty\(\);/, '静止スリープ直前に保留ミップを確定');
    assert.match(sleepBody[1], /loopSleeping = true;/);
    assert.match(html, /if \(!loopSleeping && rafId\) return;/);
    // 入力・操作の復帰経路
    assert.match(html, /function markUserInput\(\) \{[\s\S]*?wakeLoop\(false\);/);
    assert.match(html, /window\.addEventListener\('keydown', \(e\) => \{[\s\S]*?wakeLoop\(true\);/);
    // pointerdown は markUserInput（wakeLoop(false)）に留め、無条件 wakeLoop(true) で無駄な 3D 描画を起こさない
    const pointerdownBody = /canvas\.addEventListener\('pointerdown', \(e\) => \{([\s\S]*?)\n  \}\);/.exec(html);
    assert.ok(pointerdownBody, 'canvas pointerdown ハンドラ定義');
    assert.match(pointerdownBody[1], /markUserInput\(\);/);
    assert.doesNotMatch(pointerdownBody[1], /wakeLoop\(true\)/, 'pointerdown 先頭の無条件 wakeLoop(true) は廃止');
    assert.match(html, /canvas\.addEventListener\('pointermove', \(e\) => \{[\s\S]*?e\.pointerType !== 'touch'[\s\S]*?wakeLoop\(true\);/);
    assert.match(html, /canvas\.addEventListener\('wheel', \(e\) => \{[\s\S]*?wakeLoop\(true\);/);
    assert.match(html, /function closeAllSheets\(\) \{[\s\S]*?wakeLoop\(true\);[\s\S]*?\}/);
    assert.match(html, /function openCourseSheet\(opts\) \{[\s\S]*?sheetCourse\.classList\.add\('open'\);[\s\S]*?wakeLoop\(true\);/);
    assert.match(html, /function openSettingsSheet\(opts\) \{[\s\S]*?sheetSettings\.classList\.add\('open'\);[\s\S]*?wakeLoop\(true\);/);
    assert.match(html, /function openKarteSheet\(tab\) \{[\s\S]*?sheetKarte\.classList\.add\('open'\);[\s\S]*?wakeLoop\(true\);/);
    assert.match(html, /function openConfirmUserSheet\(pendingReq\) \{[\s\S]*?sheetConfirmUser\.classList\.add\('open'\);[\s\S]*?wakeLoop\(true\);/);
    assert.match(html, /document\.addEventListener\('visibilitychange',[\s\S]*?\} else \{[\s\S]*?wakeLoop\(true\);/);
    // 用紙・テープ更新要求は統一ヘルパー経由で wakeLoop する
    assert.match(html, /function markPaperFullDirty\(\) \{[\s\S]*?wakeLoop\(true\);/);
    assert.match(html, /function markPaperPartialDirty\(\) \{[\s\S]*?wakeLoop\(true\);/);
    assert.match(html, /function markTapeDirty\(\) \{[\s\S]*?wakeLoop\(true\);/);
    // syncSize デバウンス（共通ホスト hostDrs.shouldDebounceSyncSize を使用）
    assert.match(html, /hostDrs\.shouldDebounceSyncSize\(syncSizeCssW, syncSizeCssH, cssW, cssH, 80\)/);
    assert.match(html, /function syncSize\(forceImmediate\) \{/);
    assert.match(html, /window\.addEventListener\('resize', \(\) => \{ sizeDirty = true; syncSize\(\); \}\)/);
    // 観測フック
    assert.match(html, /getPowerState\(\) \{[\s\S]*?loopSleeping,[\s\S]*?audioIdleSuspended:[\s\S]*?paperPartialUpdates,[\s\S]*?paperPartialMipUploads,[\s\S]*?paperFullUpdates,[\s\S]*?bgmOutputConnected:/);
    // __appTest / __app19Debug 経由の操作でも復帰（Blood3DHost.diag.wrapAppTestMethods 経由）
    assert.match(html, /hostDiag\.wrapAppTestMethods\(window\.__appTest, \(\) => wakeLoop\(true\), testReadOnlyKeys\);/);
    assert.match(html, /window\.__app19Debug = window\.__appTest;/);
  }
  assert.match(BUILT_HTML, /var DEFAULT_SYNC_SIZE_DEBOUNCE_MS = 150;/);
  assert.match(BUILT_HTML, /function shouldDebounceSyncSize\(/);
});

test('適応解像度・フレーム上限: 60Hz は自前間引きなし・90/120Hz のみ 60fps キャップ・30fps は 28.0ms＋30Hz 以下無効化', () => {
  // 60Hz 端末（displayMs > 13.5 または不正値）は 0（ブラウザ VSync に任せて間引かない）
  assert.equal(hostDrs.computeFrameCapIntervalMs(16.67, false), 0, '60Hz の 60fps 目標は間引かない');
  assert.equal(hostDrs.computeFrameCapIntervalMs(13.6, false), 0);
  assert.equal(hostDrs.computeFrameCapIntervalMs(NaN, false), 0);
  assert.equal(hostDrs.computeFrameCapIntervalMs(0, false), 0);
  assert.equal(hostDrs.computeFrameCapIntervalMs(undefined, false), 0);
  // 90Hz / 120Hz のみ 60fps キャップ 14.0ms
  assert.equal(hostDrs.computeFrameCapIntervalMs(11.11, false), 14.0, '90Hz');
  assert.equal(hostDrs.computeFrameCapIntervalMs(8.33, false), 14.0, '120Hz');
  assert.equal(hostDrs.computeFrameCapIntervalMs(13.5, false), 14.0, 'しきい値境界');
  // 30fps 省電力キャップは v1 仕様の 28.0ms（30Hz 以下の displayMs > 28.0 では二重間引き防止のため 0）
  assert.equal(hostDrs.computeFrameCapIntervalMs(16.67, true), 28.0, '60Hz の 30fps 省電力は 28.0ms');
  assert.equal(hostDrs.computeFrameCapIntervalMs(8.33, true), 28.0);
  assert.equal(hostDrs.computeFrameCapIntervalMs(NaN, true), 28.0);
  assert.equal(hostDrs.computeFrameCapIntervalMs(33.33, true), 0, '30Hz 以下では二重間引きを無効化');
  assert.equal(hostDrs.DEFAULT_IDLE_RESET_MS, 3000);
});

test('誤降格防止 static contract: 60Hz 自爆スキップ廃止・30→60fps 遷移スキップ・スリープ復帰・待機昇格・audioSession初回設定', () => {
  for (const html of [TEMPLATE_HTML, BUILT_HTML]) {
    const loopBody = /function loop\(ts\) \{([\s\S]*?)\n  \}/.exec(html);
    assert.ok(loopBody, 'loop 関数定義');
    assert.match(loopBody[1], /const minIntervalMs = hostDrs\.computeFrameCapIntervalMs\(dsNow\.displayIntervalMs, want30\);/);
    assert.match(loopBody[1], /if \(minIntervalMs > 0 && lastDrawTs && \(ts - lastDrawTs\) < minIntervalMs\) \{/);
    assert.doesNotMatch(loopBody[1], /want30 \? 32\.5 : 15\.5/, '60Hz の 15.5ms 固定間引きは廃止');
    assert.match(loopBody[1], /if \(prevTargetFps < 60 && nextTargetFps === 60\) \{\s*markAdaptiveSkipFrames\(\);\s*\}/);
    assert.match(html, /let prevTargetFps = 60;/);

    const wakeBody = /function wakeLoop\(wakeWasm\) \{([\s\S]*?)\n  \}/.exec(html);
    assert.ok(wakeBody, 'wakeLoop 関数定義');
    assert.match(wakeBody[1], /const wasSleeping = loopSleeping;/);
    assert.match(wakeBody[1], /if \(wasSleeping\) \{\s*drs\.wakeLoop\(false, performance\.now\(\)\);\s*\}/);

    const sleepBody = /function enterLoopSleep\(\) \{([\s\S]*?)\n  \}/.exec(html);
    assert.ok(sleepBody, 'enterLoopSleep 関数定義');
    assert.match(sleepBody[1], /drs\.enterSleep\(performance\.now\(\)\);/);

    const stepBody = /function stepFrame\(dt, frameElapsedMs\) \{([\s\S]*?)\n  \}/.exec(html);
    assert.ok(stepBody, 'stepFrame 関数定義');
    assert.match(stepBody[1], /resting = drew === 0;/);
    assert.match(stepBody[1], /drs\.trackRestingIdle\(resting, nowAfter,/);
    assert.match(stepBody[1], /drs\.tryIdleStepUp\(nowAfter, \{\s*waitingMode: true,/);
    assert.match(stepBody[1], /drs\.updateAdaptive\(measuredMs, \{[\s\S]*?resting,/);
  }
  // 共通ホスト展開後の BUILT_HTML に audioSession.type 連打抑止・復帰耐性ガードと 28.0ms 閾値が存在する
  assert.match(BUILT_HTML, /var FRAME_CAP_30FPS_MS = 28\.0;/);
  assert.match(BUILT_HTML, /if \(nav && nav\.audioSession && nav\.audioSession\.type !== 'playback'\) \{\s*nav\.audioSession\.type = 'playback';\s*\}/);
});

test('P7-3 behavior: syncSize デバウンス判定（幅不変＆高さ差分 < 80px のみ 150ms デバウンス）', () => {
  assert.equal(hostDrs.DEFAULT_SYNC_SIZE_DEBOUNCE_MS, 150);
  // URL バー伸縮相当（幅不変・高さ 40px 差分）→ デバウンス
  assert.equal(hostDrs.shouldDebounceSyncSize(390, 844, 390, 804, 80), true);
  assert.equal(hostDrs.shouldDebounceSyncSize(390, 804, 390, 844, 80), true);
  // 80px 以上・差分 0 → 即時
  assert.equal(hostDrs.shouldDebounceSyncSize(390, 844, 390, 764, 80), false);
  assert.equal(hostDrs.shouldDebounceSyncSize(390, 844, 390, 844, 80), false);
  // 幅が変わる（回転・ウィンドウ変形）→ 即時
  assert.equal(hostDrs.shouldDebounceSyncSize(390, 844, 844, 390, 80), false);
  assert.equal(hostDrs.shouldDebounceSyncSize(390, 844, 391, 840, 80), false);
  // 初回（未適用 0,0）・不正値 → 即時
  assert.equal(hostDrs.shouldDebounceSyncSize(0, 0, 390, 844, 80), false);
  assert.equal(hostDrs.shouldDebounceSyncSize(NaN, 844, 390, 840, 80), false);
  assert.equal(hostDrs.shouldDebounceSyncSize(390, 844, 390, NaN, 80), false);
});

test('P7-4 static contract: 無音 10 秒 AudioContext 自動 suspend・スタル検出スキップ・BGM 連携', () => {
  for (const html of [TEMPLATE_HTML, BUILT_HTML]) {
    assert.match(html, /const audioIdleSuspendMs = hostAudio\.resolveAudioIdleMs\(urlParamsInit\.get\('audioIdleMs'\), 10000\);/);
    assert.match(html, /const audioBridge = hostAudio\.createAudioBridge\(\{/);
    assert.match(html, /idleSuspendMs: audioIdleSuspendMs,/);
    assert.match(html, /isExternalAudioActive: \(\) => isGymnopediePlaying\(\) \|\| gymStarting,/);
    assert.match(html, /onBeforeRebuild: \(\) => \{/);
    assert.match(html, /onAfterRebuild: \(\) => \{/);
    assert.match(html, /function startGymnopedieIfIdle\(\) \{[\s\S]*?audioBridge\.clearIdleSuspendTimer\(\);/);
    assert.match(html, /function stopGymnopedie\(\) \{[\s\S]*?audioBridge\.scheduleIdleSuspend\(\);/);
    assert.match(html, /onEnded: \(\) => \{[\s\S]*?audioBridge\.scheduleIdleSuspend\(\);/);
  }
  assert.match(BUILT_HTML, /function shouldIdleSuspendAudio\(params\)/);
  assert.match(BUILT_HTML, /!state\.idleSuspended[\s\S]*?state\.stuckCount\+\+;/);
});

test('P7-4 behavior: アイドル休止可否判定（非ミュート・BGM非再生・診断非表示・running のときだけ休止）', () => {
  const base = { muted: false, acState: 'running', bgmPlaying: false, diagOpen: false, hidden: false, alreadySuspended: false };
  assert.equal(hostAudio.shouldIdleSuspendAudio(base), true);
  assert.equal(hostAudio.shouldIdleSuspendAudio({ ...base, muted: true }), false);
  assert.equal(hostAudio.shouldIdleSuspendAudio({ ...base, acState: 'suspended' }), false);
  assert.equal(hostAudio.shouldIdleSuspendAudio({ ...base, acState: 'idle' }), false);
  assert.equal(hostAudio.shouldIdleSuspendAudio({ ...base, bgmPlaying: true }), false);
  assert.equal(hostAudio.shouldIdleSuspendAudio({ ...base, diagOpen: true }), false);
  assert.equal(hostAudio.shouldIdleSuspendAudio({ ...base, hidden: true }), false);
  assert.equal(hostAudio.shouldIdleSuspendAudio({ ...base, alreadySuspended: true }), false);
  assert.equal(hostAudio.shouldIdleSuspendAudio(null), false);
});

test('P7-5 static contract: 用紙帯域部分更新・ミップ遅延生成・localStorage デバウンス', () => {
  for (const html of [TEMPLATE_HTML, BUILT_HTML]) {
    assert.match(html, /function renderPaperTexture\(mode\) \{/);
    assert.match(html, /function renderPaperFull\(tex\) \{/);
    assert.match(html, /function renderPaperBandPartial\(tex, band\) \{/);
    assert.match(html, /gl\.texSubImage2D\(gl\.TEXTURE_2D, 0, 0, bandY, w, bandH, gl\.RGBA, gl\.UNSIGNED_BYTE, paperBandCanvas\);/);
    assert.match(html, /if \(bandY < 0\) return null;/);
    // 旧 350ms 遅延方式の遺物名は残さない（新方式は PAPER_MIP_DEBOUNCE_MS / flushPaperMipIfDirty）
    assert.doesNotMatch(html, /PAPER_MIPMAP_DEBOUNCE_MS|schedulePaperMipmapFlush|flushPaperMipmap|paperMipmapPending|paperMipmapDue|paperMipmapTimer/);
    // Canvas2D 11 段階縮小・帯ミップ転送は廃止（generateMipmap へ簡素化）
    assert.doesNotMatch(html, /updatePaperBandMipChain|getPaperMipLayer|paperMipLayers|PAPER_MIP_MAX_LEVEL|PAPER_MIP_CASCADE_LEVELS|PAPER_MIP_CASCADE_ALIGN|PAPER_MIP_BAND_MAX_ALIGNED_H/);
    // 打鍵中の部分更新は level 0 帯転送直後に LINEAR 切替＋デバウンス予約のみ（即時 generateMipmap しない）
    assert.match(html, /gl\.texSubImage2D\(gl\.TEXTURE_2D, 0, 0, bandY, w, bandH, gl\.RGBA, gl\.UNSIGNED_BYTE, paperBandCanvas\);\s*\n\s*paperPartialUpdates\+\+;\s*\n\s*\/\/ 4\.[^\n]*\n(?:\s*\/\/[^\n]*\n)*\s*gl\.texParameteri\(gl\.TEXTURE_2D, gl\.TEXTURE_MIN_FILTER, gl\.LINEAR\);\s*\n\s*paperMipDirty = true;\s*\n\s*schedulePaperMipDebounce\(\);/);
    const bandBody = /function renderPaperBandPartial\(tex, band\) \{([\s\S]*?)\n  \}/.exec(html);
    assert.ok(bandBody, 'renderPaperBandPartial 関数定義');
    assert.equal((bandBody[1].match(/gl\.generateMipmap\(gl\.TEXTURE_2D\);/g) || []).length, 0, '帯部分更新は即時 generateMipmap を呼ばない');
    assert.equal((bandBody[1].match(/gl\.texSubImage2D\(/g) || []).length, 1, '帯部分更新の texSubImage2D は level 0 帯転送の 1 回だけ');
    // 新方式：250ms デバウンス＋flushPaperMipIfDirty で 1 回だけミップ確定し LINEAR_MIPMAP_LINEAR へ復帰
    assert.match(html, /const PAPER_MIP_DEBOUNCE_MS = 250;/);
    assert.match(html, /function flushPaperMipIfDirty\(\) \{/);
    assert.match(html, /function schedulePaperMipDebounce\(\) \{/);
    assert.match(html, /gl\.generateMipmap\(gl\.TEXTURE_2D\);\s*\n\s*gl\.texParameteri\(gl\.TEXTURE_2D, gl\.TEXTURE_MIN_FILTER, gl\.LINEAR_MIPMAP_LINEAR\);\s*\n\s*paperMipDirty = false;\s*\n\s*paperPartialMipUploads\+\+;/);
    assert.match(html, /paperFullSignature = computePaperStructureSignature\(\);/);
    // 全面更新時は保留デバウンスを破棄して 1 回だけミップ確定
    assert.match(html, /paperMipDirty = true;\s*\n\s*flushPaperMipIfDirty\(\);\s*\n\s*paperFullSignature = computePaperStructureSignature\(\);/);
    // 停止・スリープ時に保留ミップを確定
    assert.match(html, /function stopPractice\(\) \{[\s\S]*?flushPaperMipIfDirty\(\);[\s\S]*?saveSessionSnapshot\(\);/);
    assert.match(html, /function enterLoopSleep\(\) \{\s*flushPaperMipIfDirty\(\);/);
    // 通常入力は部分更新、確定・切替系は全面更新
    assert.match(html, /typedBuffer = \(typedBuffer \+ IDX_CHAR\[idx\]\)\.slice\(0, 22\);[\s\S]*?markPaperPartialDirty\(\);/);
    assert.match(html, /function revealHintChar\(\) \{[\s\S]*?markPaperPartialDirty\(\);/);
    assert.match(html, /function advancePrompt\(isSkip\) \{[\s\S]*?markPaperFullDirty\(\);/);
    assert.match(html, /function submitCurrentInput\(\) \{[\s\S]*?markPaperFullDirty\(\);/);
    assert.match(html, /function setSimpleMode\(nextVal, persist = true\) \{[\s\S]*?markPaperFullDirty\(\);/);
    assert.match(html, /function setLowercaseMode\(nextVal, persist = true\) \{[\s\S]*?markPaperFullDirty\(\);/);
    assert.match(html, /function syncLearnerDisplay\(immediate\) \{[\s\S]*?markPaperFullDirty\(\);/);
    // localStorage 書き込みデバウンス
    assert.match(html, /function scheduleSaveSessionSnapshot\(delayMs\) \{/);
    assert.match(html, /scheduleSaveSessionSnapshot\(400\);/);
    assert.match(html, /function saveSessionSnapshot\(\) \{\s*cancelScheduledSaveSessionSnapshot\(\);/);
    assert.match(html, /function clearSessionSnapshot\(\) \{\s*cancelScheduledSaveSessionSnapshot\(\);/);
  }
});

test('P7-5 behavior: 用紙帯域計算（activeY=1952 で収容・基準行シフトで不成立→全面フォールバック）', () => {
  const { ui } = createUiHarness();
  assert.equal(ui.PAPER_BAND_MAX_H, 160);
  assert.equal(ui.PAPER_BAND_TOP_OFFSET, 36);

  // 基本位置（paperViewBase=0）: 現在行・下線・簡易モード右余白を帯内に完全収容
  const band = ui.computePaperActiveBand(1952, 2048);
  assert.ok(band, 'activeY=1952 で帯が算出される');
  assert.equal(band.bandY, 1916);
  assert.equal(band.bandH, 132);
  assert.ok(band.bandH <= ui.PAPER_BAND_MAX_H + 0 && band.bandH <= 160);
  assert.ok(band.bandY <= 1952 - 32, '上端は現在行インク上端より上');
  assert.ok(band.bandY + band.bandH >= 1952 + 34, '下端は下線・ヒントより下');
  assert.ok(band.bandY + band.bandH <= 2048, '帯はテクスチャ内に収まる');
  // 前の履歴行（1878 中心±26 → 下端 1904 程度）と重ならない位置から始まる
  assert.ok(band.bandY > 1952 - 71.52 + 28, '直前の履歴行のインク下端と重ならない');

  // paperViewBase=1 相当（+71.52px シフト）は下端がはみ出すため不成立 → 全面フォールバック
  assert.equal(ui.computePaperActiveBand(1952 + 71.52, 2048), null);
  assert.equal(ui.computePaperActiveBand(NaN, 2048), null);

  // 構造シグネチャと帯の両方が揃ったときだけ部分更新可
  const sig = '3|0|1|0|1|2|0|0|normal|10|e5:apple:noun|';
  assert.equal(ui.isPaperPartialEligible(sig, sig, band), true);
  assert.equal(ui.isPaperPartialEligible(sig, sig + 'x', band), false);
  assert.equal(ui.isPaperPartialEligible('', sig, band), false);
  assert.equal(ui.isPaperPartialEligible(sig, sig, null), false);
});

test('P7-6 static contract: モバイル（pointer: coarse）の backdrop-filter 軽減（PC は不変）', () => {
  for (const html of [TEMPLATE_HTML, BUILT_HTML]) {
    const coarse = html.match(/@media \(pointer: coarse\) \{[\s\S]*?\n  \}\n<\/style>/);
    assert.ok(coarse, '@media (pointer: coarse) ブロックが style 末尾に存在する');
    const block = coarse[0];
    assert.match(block, /\.chip, \.pill, \.bgm-pill \{\s*backdrop-filter: none;\s*-webkit-backdrop-filter: none;\s*\}/);
    assert.match(block, /\.chip \{ background: rgba\(18, 12, 8, \.82\); \}/);
    assert.match(block, /\.pill:not\(\.pill-start\):not\(\.user-badge\) \{ background: rgba\(18, 12, 8, \.88\); \}/);
    assert.match(block, /\.bgm-pill \{ background: rgba\(24, 16, 10, \.92\); \}/);
    // PC のすりガラス演出は据え置き（既存 blur 指定が残る）
    assert.match(html, /\.chip \{\s*appearance: none;[\s\S]*?backdrop-filter: blur\(6px\); -webkit-backdrop-filter: blur\(6px\);/);
    assert.match(html, /\.pill \{\s*appearance: none;[\s\S]*?backdrop-filter: blur\(8px\); -webkit-backdrop-filter: blur\(8px\);/);
    assert.match(html, /\.bgm-pill \{[\s\S]*?backdrop-filter: blur\(8px\); -webkit-backdrop-filter: blur\(8px\);/);
    // モバイルのみの適用であること（PC の既定に coarse 条件が混ざらない）
    assert.equal((html.match(/@media \(pointer: coarse\)/g) || []).length, 1);
  }
});

// ===== 初回起動未描画バグ（WASM 準備前 syncSize レース）回帰テスト =====

function toHostPlain(v) { return JSON.parse(JSON.stringify(v)); }

function extractIndentedFunction(html, signatureRegex) {
  const re = new RegExp(signatureRegex.source + '[\\s\\S]*?\\n  \\}');
  const m = re.exec(html);
  assert.ok(m, '関数定義が見つかる: ' + signatureRegex);
  return m[0];
}

function createSyncSizeHarness() {
  const fnSrc = extractIndentedFunction(BUILT_HTML, /function syncSize\(forceImmediate\) \{/);
  const code = `
    let glReady = true;
    let wasmExports = null;
    let appHandle = 0;
    let wasmResizeApplied = false;
    let outW = 1, outH = 1, renW = 1, renH = 1, renderScale = 1.0, qualityTier = 2;
    let appliedDpr = 1, baseDpr = 1;
    let syncSizeCssW = 0, syncSizeCssH = 0;
    let syncSizeDebounceTimer = 0;
    let sizeDirty = true;
    let maxMobileOutPixels = 1100000;
    const isMobile = true;
    const canvas = { width: 0, height: 0 };
    const window = { devicePixelRatio: 2, innerWidth: 390, innerHeight: 844 };
    const wakeCalls = [];
    const timers = [];
    let timerSeq = 1;
    const resizeCalls = [];
    const drsState = { tier: 2, renderScale: 1.0, dirty: false, qualityDirty: false, sizeDirty: false };
    const drs = {
      getState: () => Object.assign({}, drsState),
      consumeDirty: () => { drsState.dirty = false; drsState.qualityDirty = false; drsState.sizeDirty = false; },
    };
    const diagHud = { isOpen: () => false, render: () => {} };
    function isGlReady() { return glReady; }
    function wakeLoop(v) { wakeCalls.push(v); }
    function markAdaptiveSkipFrames() {}
    function setTimeout(fn, ms) { const id = timerSeq++; timers.push({ id, fn, ms }); return id; }
    function clearTimeout(id) { const i = timers.findIndex((t) => t.id === id); if (i >= 0) timers.splice(i, 1); }
    ${fnSrc}
    globalThis.__sync = {
      syncSize,
      setGlReady(v) { glReady = !!v; },
      setWasmReady(ready) {
        if (ready) {
          wasmExports = {
            app_apply_view_config(h, rw, rh, w, hh, t) { resizeCalls.push([h, rw, rh, w, hh, t]); },
            app_resize(h, rw, rh, w, hh) { resizeCalls.push([h, rw, rh, w, hh]); },
          };
          appHandle = 123;
        } else {
          wasmExports = null;
          appHandle = 0;
        }
      },
      setHandle(h) { appHandle = h; },
      setView(w, h, dpr) { window.innerWidth = w; window.innerHeight = h; window.devicePixelRatio = dpr; sizeDirty = true; },
      setScale(sc) { drsState.renderScale = sc; renderScale = sc; sizeDirty = true; },
      setApplied(v) { wasmResizeApplied = !!v; },
      setDirty(v) { sizeDirty = !!v; },
      setMaxMobilePx(v) { maxMobileOutPixels = v; },
      fireTimers() { const q = timers.splice(0); for (const t of q) t.fn(); },
      state() {
        return {
          outW, outH, renW, renH, wasmResizeApplied, syncSizeCssW, syncSizeCssH, sizeDirty,
          canvasW: canvas.width, canvasH: canvas.height,
          resizeCalls: resizeCalls.slice(), wakeCalls: wakeCalls.slice(), timers: timers.length,
        };
      },
    };
  `;
  const ctx = vm.createContext({ hostWebgl, hostDrs });
  vm.runInContext(code, ctx);
  return ctx.__sync;
}

test('回帰: syncSize は WASM 準備前（wasmExports/appHandle 未設定）に JS サイズ変数・canvas を先行更新しない', () => {
  const s = createSyncSizeHarness();
  // WebAssembly.instantiate 解決前に visualViewport.resize / orientationchange が発火した相当
  s.setView(390, 844, 2);
  s.syncSize();
  let st = toHostPlain(s.state());
  assert.equal(st.outW, 1);
  assert.equal(st.outH, 1);
  assert.equal(st.canvasW, 0);
  assert.equal(st.canvasH, 0);
  assert.equal(st.wasmResizeApplied, false);
  assert.deepEqual(st.resizeCalls, []);
  assert.deepEqual(st.wakeCalls, []);
  assert.equal(st.timers, 0);

  // wasmExports はあるが appHandle 未設定の間も同様
  s.setWasmReady(true);
  s.setHandle(0);
  s.syncSize();
  st = toHostPlain(s.state());
  assert.equal(st.outW, 1);
  assert.equal(st.outH, 1);
  assert.equal(st.canvasW, 0);
  assert.equal(st.wasmResizeApplied, false);
  assert.deepEqual(st.resizeCalls, []);

  // GL 未準備でも弾く
  s.setHandle(123);
  s.setGlReady(false);
  s.syncSize();
  st = toHostPlain(s.state());
  assert.equal(st.outW, 1);
  assert.deepEqual(st.resizeCalls, []);
});

test('回帰: wasmResizeApplied=false の間は早期 return・デバウンスせず、準備後 syncSize で app_resize が必ず 1 回呼ばれる', () => {
  const s = createSyncSizeHarness();
  s.setWasmReady(true);
  s.setView(390, 844, 2);
  // 初回（wasmResizeApplied=false）: 即時適用・デバウンスなし・app_resize 1 回・wakeLoop(true)
  s.syncSize();
  let st = toHostPlain(s.state());
  assert.equal(st.outW, 585); // dpr = min(1.5, 2) = 1.5
  assert.equal(st.outH, 1266);
  assert.equal(st.renW, 585);
  assert.equal(st.renH, 1266);
  assert.equal(st.canvasW, 585);
  assert.equal(st.canvasH, 1266);
  assert.deepEqual(st.resizeCalls, [[123, 585, 1266, 585, 1266, 2]]);
  assert.equal(st.wasmResizeApplied, true);
  assert.equal(st.wakeCalls.length, 1);
  assert.equal(st.wakeCalls[0], true, 'app_apply_view_config 後のループ復帰は wakeLoop(true)');

  // renderScale < 1.0 時は outW === renW, outH === renH（outMatchesRender: true）
  s.setScale(0.8);
  s.syncSize(true);
  st = toHostPlain(s.state());
  assert.equal(st.outW, st.renW, 'outW は renW と一致する');
  assert.equal(st.outH, st.renH, 'outH は renH と一致する');
  assert.equal(st.canvasW, st.renW);
  assert.equal(st.canvasH, st.renH);
  s.setScale(1.0);
  s.syncSize(true);
  const baseCalls = s.state().resizeCalls.length;

  // 適用済みでサイズ一致なら早期 return
  s.syncSize();
  st = toHostPlain(s.state());
  assert.equal(st.resizeCalls.length, baseCalls);

  // 未適用（wasmResizeApplied=false）に戻ると、サイズ一致でも早期 return せず app_apply_view_config を再実行
  s.setApplied(false);
  s.syncSize();
  st = toHostPlain(s.state());
  assert.equal(st.resizeCalls.length, baseCalls + 1);
  assert.equal(st.wasmResizeApplied, true);

  // 適用済み＆幅不変＆高さ 40px 差は 150ms デバウンス（即時適用しない）
  s.setView(390, 804, 2);
  s.syncSize();
  st = toHostPlain(s.state());
  assert.equal(st.resizeCalls.length, baseCalls + 1);
  assert.equal(st.timers, 1);
  s.fireTimers();
  st = toHostPlain(s.state());
  assert.equal(st.resizeCalls.length, baseCalls + 2);
  assert.equal(st.outH, Math.round(804 * 1.5));

  // 未適用の間は同じ高さ差分でもデバウンスせず即時適用
  s.setApplied(false);
  s.setView(390, 764, 2);
  s.syncSize();
  st = toHostPlain(s.state());
  assert.equal(st.timers, 0);
  assert.equal(st.resizeCalls.length, baseCalls + 3);
  assert.equal(st.outH, Math.round(764 * 1.5));
  assert.equal(st.wasmResizeApplied, true);

  // コンテキスト復帰相当（outW=0...＋wasmResizeApplied=false）後に同期すると必ず app_apply_view_config が呼ばれる
  s.syncSize();
  assert.equal(s.state().resizeCalls.length, baseCalls + 3, '同一サイズなら早期 return');
  s.setApplied(false);
  s.setView(390, 764, 2);
  s.syncSize();
  assert.equal(s.state().resizeCalls.length, baseCalls + 4, '復帰後は同一サイズでも 1 回呼ばれる');
});

test('回帰 static contract: syncSize ガード・wasmResizeApplied・app_apply_view_config・webglcontextrestored・pageshow', () => {
  for (const html of [TEMPLATE_HTML, BUILT_HTML]) {
    assert.match(html, /let wasmResizeApplied = false;/);
    const syncBody = /function syncSize\(forceImmediate\) \{([\s\S]*?)\n  \}/.exec(html);
    assert.ok(syncBody, 'syncSize 関数定義');
    assert.match(syncBody[1], /if \(!isGlReady\(\) \|\| !wasmExports \|\| !appHandle\) return;/);
    assert.match(syncBody[1], /outMatchesRender: true/);
    assert.match(syncBody[1], /if \(wasmResizeApplied && !ds\.qualityDirty && w === outW && h === outH && rw === renW && rh === renH\)/);
    assert.match(syncBody[1], /hostDrs\.shouldDebounceSyncSize\(syncSizeCssW, syncSizeCssH, cssW, cssH, 80\)/);
    assert.match(syncBody[1], /wasmExports\.app_apply_view_config\(appHandle, rw, rh, w, h, qualityTier\);/);
    assert.match(syncBody[1], /wakeLoop\(true\);/);
    // webglcontextrestored: outW/outH リセットと併せ wasmResizeApplied もリセット
    assert.match(html, /outW = 0; outH = 0; renW = 0; renH = 0;\s*wasmResizeApplied = false;\s*syncSize\(true\);/);
    // bfcache 復帰（戻る／進む）時の再同期とスリープ解除
    assert.match(html, /window\.addEventListener\('pageshow', \(e\) => \{\s*if \(e\.persisted && loopStarted\) \{\s*scheduleSyncSize\(\);\s*wakeLoop\(true\);\s*\}\s*\}\);/);
    // 観測フックを壊さない（wasmResizeApplied を追加）
    assert.match(html, /getPowerState\(\) \{[\s\S]*?wasmResizeApplied,/);
  }
});

function createPaperBandHarness(texH = 4096) {
  const fnSrc = extractFunctionSource(BUILT_HTML, 'function renderPaperBandPartial(tex, band) {');
  const flushSrc = extractFunctionSource(BUILT_HTML, 'function flushPaperMipIfDirty() {');
  const code = `
    const calls = [];
    let paperPartialUpdates = 0;
    let paperPartialMipUploads = 0;
    let paperMipDirty = false;
    let paperMipTimer = 0;
    const PAPER_MIP_DEBOUNCE_MS = 250;
    let timerId = 100;
    let delayMs = 0;
    const timers = new Map();
    const setTimeoutStub = (fn, ms) => { const id = ++timerId; timers.set(id, fn); delayMs = ms; calls.push({ op: 'setTimeout', ms }); return id; };
    const clearTimeoutStub = (id) => { timers.delete(id); calls.push({ op: 'clearTimeout' }); };
    let resolveTex = { _id: 'PAPER_TEX' };
    const paperViewBase = 0;
    const PAPER_LINE_STEP = 71.52;
    const PAPER_BAND_MAX_H = 160;
    const paperTexConfig = { texH: ${texH}, spanDist: ${texH >= 4096 ? 25.2 : 12.6}, activeY: ${texH - 96}, headerBaseY: ${texH - 96 - 427}, isFallback: ${texH < 4096} };
    const paperCanvas = { _id: 'paper' };
    const paperBaseCanvas = { _id: 'base' };
    const paperBandCanvas = { _id: 'band' };
    const paperCtx = {
      save() { calls.push({ op: 'paper.save' }); },
      beginPath() { calls.push({ op: 'paper.beginPath' }); },
      rect(x, y, w, h) { calls.push({ op: 'paper.rect', x, y, w, h }); },
      clip() { calls.push({ op: 'paper.clip' }); },
      restore() { calls.push({ op: 'paper.restore' }); },
      drawImage(src, dx, dy) { calls.push({ op: 'paper.drawImage', src: src && src._id, dx, dy }); },
    };
    const paperBandCtx = {
      clearRect(x, y, w, h) { calls.push({ op: 'band.clearRect', x, y, w, h }); },
      drawImage(src, sx, sy, sw, sh, dx, dy, dw, dh) {
        calls.push({ op: 'band.drawImage', src: src && src._id, sx, sy, sw, sh, dx, dy, dw, dh });
      },
    };
    const drawPaperActiveElements = (ctx) => { calls.push({ op: 'drawActiveElements', same: ctx === paperCtx }); };
    const gl = {
      TEXTURE_2D: 3553,
      RGBA: 6408,
      UNSIGNED_BYTE: 5121,
      UNPACK_ALIGNMENT: 3317,
      TEXTURE_MIN_FILTER: 10241,
      LINEAR: 9729,
      LINEAR_MIPMAP_LINEAR: 9987,
      bindTexture(target, tex) { calls.push({ op: 'gl.bindTexture', target, tex: tex && tex._id }); },
      pixelStorei(pname, param) { calls.push({ op: 'gl.pixelStorei', pname, param }); },
      texSubImage2D(...args) { calls.push({ op: 'gl.texSubImage2D', args }); },
      texParameteri(target, pname, param) { calls.push({ op: 'gl.texParameteri', target, pname, param }); },
      generateMipmap(target) { calls.push({ op: 'gl.generateMipmap', target }); },
    };
    const textures = [null, resolveTex];
    const webglBridge = { getTexture: (id) => textures[id] || null };
    const wasmExports = { app_paper_tex_id: () => 1 };
    const appHandle = 1;
    const isGlReady = () => true;
    const schedulePaperMipDebounce = () => {
      if (paperMipTimer) clearTimeoutStub(paperMipTimer);
      paperMipTimer = setTimeoutStub(() => { paperMipTimer = 0; flushPaperMipIfDirty(); }, PAPER_MIP_DEBOUNCE_MS);
    };
    ${flushSrc}
    ${fnSrc}
    globalThis.__paperBand = {
      renderPaperBandPartial,
      flushPaperMipIfDirty,
      fireTimer() {
        const fns = Array.from(timers.values());
        timers.clear();
        for (const fn of fns) fn();
      },
      state() {
        return {
          calls: calls.map((c) => Object.assign({}, c)),
          paperPartialUpdates,
          paperPartialMipUploads,
          paperMipDirty,
          paperMipTimer,
          delayMs,
          pendingTimers: timers.size,
        };
      },
    };
  `;
  const ctx = vm.createContext({});
  vm.runInContext(code, ctx);
  return ctx.__paperBand;
}

test('回帰（GPU 最適化4）: 帯部分更新は level 0 帯転送 1 回＋LINEAR 切替＋250ms デバウンス予約（即時 generateMipmap なし）', () => {
  const m = createPaperBandHarness();
  m.renderPaperBandPartial({ _id: 'TEX' }, { bandY: 1916, bandH: 132 });
  let st = toHostPlain(m.state());
  const glOps = st.calls.filter((c) => c.op.startsWith('gl.'));
  assert.deepEqual(glOps.map((c) => c.op), ['gl.bindTexture', 'gl.pixelStorei', 'gl.texSubImage2D', 'gl.texParameteri']);
  assert.equal(glOps[0].tex, 'TEX', '対象テクスチャを bind する');
  assert.equal(glOps[1].pname, 3317);
  assert.equal(glOps[1].param, 1, 'UNPACK_ALIGNMENT=1');
  const sub = glOps[2];
  assert.deepEqual(sub.args.slice(0, 8), [3553, 0, 0, 1916, 1024, 132, 6408, 5121], 'level 0 の帯転送 1 回');
  assert.equal(sub.args[8]._id, 'band');
  // 未更新ミップ参照による文字消失を防ぐため MIN_FILTER を LINEAR へ切替
  assert.deepEqual(
    { op: glOps[3].op, pname: glOps[3].pname, param: glOps[3].param },
    { op: 'gl.texParameteri', pname: 10241, param: 9729 },
    'TEXTURE_MIN_FILTER = LINEAR',
  );
  assert.equal(st.calls.filter((c) => c.op === 'gl.texSubImage2D').length, 1, 'Canvas2D 11 段階の mip 転送を行わない');
  assert.equal(st.calls.filter((c) => c.op === 'gl.generateMipmap').length, 0, '打鍵中は generateMipmap を走らせない');
  assert.equal(st.paperPartialUpdates, 1, 'paperPartialUpdates が増える');
  assert.equal(st.paperMipDirty, true, 'ミップ未確定フラグが立つ');
  assert.equal(st.delayMs, 250, 'PAPER_MIP_DEBOUNCE_MS = 250');
  assert.equal(st.pendingTimers, 1, 'デバウンスタイマーが 1 本だけ予約される');
  assert.equal(st.paperPartialMipUploads, 0, 'flush 前はミップ確定カウンタは増えない');
  // 帯キャンバスへのコピーは 1 回のみ（11 段階の作業キャンバス生成は行わない）
  const bandDraws = st.calls.filter((c) => c.op === 'band.drawImage');
  assert.equal(bandDraws.length, 1);
  assert.deepEqual(bandDraws[0], {
    op: 'band.drawImage', src: 'paper', sx: 0, sy: 1916, sw: 1024, sh: 132, dx: 0, dy: 0, dw: 1024, dh: 132,
  });
  // 帯内の現在行要素は paperCtx に再描画される
  const active = st.calls.filter((c) => c.op === 'drawActiveElements');
  assert.equal(active.length, 1);
  assert.equal(active[0].same, true);
  // 連続打鍵（2 回目）はタイマーを延長し、flush は 250ms 経過後に 1 回だけ走る
  m.renderPaperBandPartial({ _id: 'TEX' }, { bandY: 0, bandH: 160 });
  st = toHostPlain(m.state());
  assert.equal(st.paperPartialUpdates, 2);
  assert.equal(st.calls.filter((c) => c.op === 'gl.texSubImage2D').length, 2);
  assert.equal(st.calls.filter((c) => c.op === 'gl.generateMipmap').length, 0);
  assert.equal(st.calls.filter((c) => c.op === 'clearTimeout').length, 1, '2 回目で旧タイマーを破棄して延長');
  assert.equal(st.pendingTimers, 1, 'タイマーは常に 1 本');
  assert.equal(st.paperMipDirty, true);
  // 250ms デバウンス経過 → 1 回だけ generateMipmap ＋ LINEAR_MIPMAP_LINEAR 復帰
  m.fireTimer();
  st = toHostPlain(m.state());
  const gens = st.calls.filter((c) => c.op === 'gl.generateMipmap');
  assert.equal(gens.length, 1, 'flush は 1 回だけ generateMipmap');
  assert.equal(gens[0].target, 3553);
  const filt = st.calls.filter((c) => c.op === 'gl.texParameteri' && c.pname === 10241).pop();
  assert.equal(filt.param, 9987, 'LINEAR_MIPMAP_LINEAR 復帰');
  assert.equal(st.paperMipDirty, false);
  assert.equal(st.paperPartialMipUploads, 1, 'flush でミップ確定カウンタが 1 増える');
  assert.equal(st.calls.filter((c) => c.op === 'gl.texSubImage2D').length, 2, 'flush は texSubImage2D を追加発行しない');
  // 2 回目の flush は dirty=false のため no-op
  m.flushPaperMipIfDirty();
  st = toHostPlain(m.state());
  assert.equal(st.calls.filter((c) => c.op === 'gl.generateMipmap').length, 1);
  assert.equal(st.paperPartialMipUploads, 1);
});


test('フェーズ8 static contract: 認証必須ガード・共有端末モード・パスワードマネージャ・manifest 切替', () => {
  for (const html of [TEMPLATE_HTML, BUILT_HTML]) {
    // モード判定は loadStore より前に確定する
    const sharedIdx = html.indexOf("const isSharedDevice = urlParamsInit.get('shared') === '1';");
    const loadIdx = html.indexOf('function loadStore() {');
    assert.ok(sharedIdx > 0 && loadIdx > sharedIdx, 'isSharedDevice は loadStore より前に定義');

    // ?shared=1 で <link rel="manifest"> を即時差し替え（head 内・pwa-install.js より前）
    const manifestIdx = html.indexOf('rel="manifest" href="./app-manifest.json"');
    const switchIdx = html.indexOf("setAttribute('href', './app-manifest-shared.json')");
    const pwaInstallIdx = html.indexOf('pwa-install.js');
    assert.ok(manifestIdx > 0 && switchIdx > manifestIdx && pwaInstallIdx > switchIdx, 'manifest 差し替えは head 内で即時実行');

    // A案: 未ログイン時は練習を開始せず pendingStart を保持して設定シートを認証プロンプト付きで開く
    assert.match(html, /const skipAuth = !!\(control && control\.skipAuth\) \|\| !!\(opts && opts\.skipAuth\);/);
    assert.match(html, /if \(!skipAuth && !currentNick\) \{[\s\S]*?openSettingsSheet\(\{ focusAuth: true, authPrompt: true, pendingStart: \{ opts: cleanOpts, resetVisual \} \}\);\s*return false;\s*\}/);
    assert.match(html, /function consumePendingStartAfterAuth\(\) \{[\s\S]*?startPractice\(pending\.opts, pending\.resetVisual, \{ skipConfirm: true \}\);/);
    assert.match(html, /id="sync-auth-guide"[^>]*>はじめるにはログインまたははじめて登録をしてください<\/div>/);
    assert.match(html, /authGuideVisible = authPrompt && !nick;/);
    assert.match(html, /if \(syncAuthGuideEl\) syncAuthGuideEl\.hidden = !authGuideVisible;/);

    // 認証フォームの静的/通常切替: 静的 HTML は共有端末向けに非<form>・type="text"（逆転構成）
    assert.match(html, /<div id="sync-auth-form" role="group" aria-label="アカウント認証">/);
    assert.doesNotMatch(html, /<form id="sync-auth-form"/, '静的 HTML に <form id="sync-auth-form"> を直書きしない');
    assert.match(html, /id="btn-auth-submit"[^>]*type="button"/);
    assert.match(html, /id="sync-nick"[^>]*autocomplete="off"[^>]*data-bwignore="true"[^>]*data-lpignore="true"[^>]*data-1p-ignore="true"[^>]*data-form-type="other"[^>]*readonly>/);
    assert.match(html, /id="sync-pin"[^>]*type="text"[^>]*autocomplete="off"[^>]*data-bwignore="true"[^>]*data-lpignore="true"[^>]*data-1p-ignore="true"[^>]*data-form-type="other"[^>]*readonly>/);
    assert.doesNotMatch(html, /id="sync-nick"[^>]*name="username"/, '静的 HTML に name="username" を直書きしない');
    assert.doesNotMatch(html, /id="sync-pin"[^>]*name="password"/, '静的 HTML に name="password" を直書きしない');
    // 通常版のみ JS 起動時に <form> ＋パスワード入力へアップグレードする
    assert.match(html, /syncAuthForm\?\.addEventListener\('submit', \(e\) => \{\s*e\.preventDefault\(\);\s*markUserInput\(\);\s*submitAuth\(\);\s*\}\);/);
    assert.match(html, /function upgradeAuthFormForNormalDevice\(doc, wrap, nickEl, pinEl, submitBtn\) \{/);
    assert.match(html, /d\.createElement\('form'\)/);
    assert.match(html, /form\.setAttribute\('method', 'post'\);[\s\S]*?form\.setAttribute\('action', 'javascript:void\(0\)'\);[\s\S]*?form\.setAttribute\('novalidate', ''\);/);
    assert.match(html, /submitBtn\.setAttribute\('type', 'submit'\);/);
    assert.match(html, /removeSharedAutofillOffAttrs\(el\);\s*el\.removeAttribute\('readonly'\);/);
    assert.match(html, /if \(isSharedDevice\) \{\s*\/\/ 共有端末: 前の利用者の本人確認情報[\s\S]*?\} else \{\s*const initialAuthFormWrap = document\.getElementById\('sync-auth-form'\);\s*upgradeAuthFormForNormalDevice\(document, initialAuthFormWrap, syncNickEl, syncPinEl, btnAuthSubmit\);\s*if \(typeof applyAuthFormAttrs === 'function'\) applyAuthFormAttrs\(\);\s*\}/);
    // 共有端末: 非<form> のため Enter は keydown（IME 変換確定 Enter は抑止）、実行ボタンは click 直接リスナーで受ける
    assert.match(html, /function handleSharedAuthKeydown\(e\) \{\s*if \(!e\) return;\s*if \(e\.isComposing \|\| e\.keyCode === 229\) return;\s*if \(e\.key !== 'Enter'\) return;[\s\S]*?e\.preventDefault\(\);\s*markUserInput\(\);\s*submitAuth\(\);\s*\}/);
    assert.match(html, /btnAuthSubmit\.addEventListener\('click', handleSharedAuthSubmitClick\);/);
    assert.match(html, /btnAuthSubmit\.addEventListener\('click', handleSharedAuthSubmitClick\);[\s\S]*?preventSilentCredentialAccess\(\);/);
    assert.match(html, /function applySharedAutofillOffAttrs\(el\) \{/);
    assert.match(html, /function removeSharedAutofillOffAttrs\(el\) \{/);
    assert.match(html, /if \(isSharedDevice\) applySharedAutofillOffAttrs\(el\);\s*else removeSharedAutofillOffAttrs\(el\);/);
    assert.match(html, /if \(isSharedDevice && syncNickEl\) syncNickEl\.value = '';/);
    assert.match(html, /if \(isSharedDevice\) \{\s*setAuthInputsReadonly\(\);\s*preventSilentCredentialAccess\(\);\s*\}/);
    assert.match(html, /try \{ sessionStorage\.removeItem\(CONFIRMED_LEARNER_KEY\); \} catch \(_\) \{\}/);
    assert.match(html, /function getConfirmedLearner\(\) \{\s*if \(isSharedDevice\) return '';/);
    assert.match(html, /function setConfirmedLearner\(nick\) \{\s*if \(isSharedDevice\) return;/);
    assert.match(html, /id="btn-pin-toggle"[^>]*type="button"[^>]*aria-label="PINを表示"/);
    assert.match(html, /function resolveAuthFormAttrs\(isShared, authMode\) \{/);
    assert.match(html, /pin: \{ type: 'password', autocomplete: isReg \? 'new-password' : 'current-password', name: 'password' \}/);
    assert.match(html, /if \(attrs\.name\) el\.setAttribute\('name', attrs\.name\);\s*else if \(typeof el\.removeAttribute === 'function'\) el\.removeAttribute\('name'\);/);
    assert.match(html, /function togglePinVisibility\(\) \{/);
    assert.match(html, /btnPinToggle\.style\.display = spec\.showToggle \? '' : 'none';/);
    assert.match(html, /if \(!isSharedDevice\) await storeBrowserCredential\(finalNick, pin\);/);
    assert.match(html, /new PC\(\{ id: nick, password: pin, name: nick \}\)/);

    // 共有端末: 隔離キー・オフライン抑止・5分確認・30分自動ログアウト・交代導線・視認性
    assert.match(html, /const SHARED_CONFIRM_IDLE_MS = 5 \* 60 \* 1000;/);
    assert.match(html, /const SHARED_AUTO_LOGOUT_MS = 30 \* 60 \* 1000;/);
    assert.match(html, /const SHARED_ISOLATED_STORAGE_KEYS = \[[\s\S]*?'app19_state_v1'[\s\S]*?'app19_session_snapshot_v1'[\s\S]*?'app19_paper_history_v1'[\s\S]*?'app19_simple_mode_v1'[\s\S]*?'app19_lowercase_mode_v1'[\s\S]*?\];/);
    assert.match(html, /function defaultPrefs\(\) \{[\s\S]*?grade: '5'[\s\S]*?mode: 'normal'[\s\S]*?part: 0[\s\S]*?hintEnabled: true[\s\S]*?simpleMode: true[\s\S]*?lowercaseMode: false[\s\S]*?muted: false[\s\S]*?idleViewMode: 0/);
    assert.match(html, /if \(syncPinEl\) syncPinEl\.value = '';\s*renderSyncBox\(\);[\s\S]*?if \(isSharedDevice\) \{[\s\S]*?store\.prefs = defaultPrefs\(\);[\s\S]*?prefsUpdatedAt = 0;/);
    assert.match(html, /if \(typeof setSimpleMode === 'function'\) setSimpleMode\(true, false\);/);
    assert.match(html, /if \(typeof setLowercaseMode === 'function'\) setLowercaseMode\(false, false\);/);
    assert.match(html, /if \(!isSharedDevice\) \{\s*pinVisible = false;\s*if \(typeof applyAuthFormAttrs === 'function'\) applyAuthFormAttrs\(\);\s*\}/);
    assert.match(html, /authStatusMsg = '通信できる状態でログインしてください';/);
    assert.match(html, /id="btn-shared-switch"[^>]*>交代<\/button>/);
    assert.match(html, /id="btn-res-switch"[^>]*>別の人に交代<\/button>/);
    assert.doesNotMatch(html, /id="btn-res-logout"/, '既存契約: 完了レポートに btn-res-logout を作らない');
    assert.match(html, /function performSharedSwitch\(\) \{[\s\S]*?handleLogout\(\);[\s\S]*?openSettingsSheet\(\{ focusAuth: true \}\);/);
    assert.match(html, /showToast\(auto \? '長時間操作がなかったため自動ログアウトしました' : 'ログアウトしました'\);/);
    assert.match(html, /const guestLabel = isSharedDevice \? 'ゲスト（教室タブレット用）' : 'ゲスト（未ログイン）';/);
    assert.match(html, /ctx\.fillText\('教室タブレット', bandX \+ bandW - 40, y \+ 34, 180\);/);
    assert.match(html, /if \(isSharedDevice && \(store\.learner\?\.nickname \|\| ''\)\.trim\(\)\) \{[\s\S]*?elapsed >= SHARED_AUTO_LOGOUT_MS[\s\S]*?performSharedAutoLogout\(\)/);
    assert.match(html, /window\.__appTest = \{[\s\S]*?Object\.assign\(\{ skipConfirm: true, skipAuth: true \}, control \|\| \{\}\)/);
    assert.match(html, /\{ skipConfirm: true, skipAuth: true \}\);/);
  }
});

test('フェーズ8 認証フォーム属性: 通常版はパスワードマネージャ対応、共有端末は text/off/name なしで保存抑止', () => {
  const h = createUiHarness();
  assert.deepEqual(JSON.parse(JSON.stringify(h.ui.SHARED_ISOLATED_STORAGE_KEYS)), [
    'app19_state_v1',
    'app19_session_snapshot_v1',
    'app19_paper_history_v1',
    'app19_simple_mode_v1',
    'app19_lowercase_mode_v1',
  ]);

  const reg = h.ui.resolveAuthFormAttrs(false, 'register');
  assert.deepEqual(JSON.parse(JSON.stringify(reg)), {
    nick: { type: 'text', autocomplete: 'username', name: 'username' },
    pin: { type: 'password', autocomplete: 'new-password', name: 'password' },
    showToggle: true,
    storeCredential: true,
  });
  const login = h.ui.resolveAuthFormAttrs(false, 'login');
  assert.equal(login.pin.type, 'password');
  assert.equal(login.pin.autocomplete, 'current-password');
  assert.equal(login.pin.name, 'password');
  assert.equal(login.showToggle, true);
  assert.equal(login.storeCredential, true);

  for (const mode of ['register', 'login']) {
    const shared = h.ui.resolveAuthFormAttrs(true, mode);
    assert.deepEqual(JSON.parse(JSON.stringify(shared)), {
      nick: { type: 'text', autocomplete: 'off', name: null },
      pin: { type: 'text', autocomplete: 'off', name: null },
      showToggle: false,
      storeCredential: false,
    });
  }
});

test('フェーズ8 認証フォーム逆転構成: ビルド済み静的 HTML に <form>/password/name を直書きせず、通常版へアップグレードできる', () => {
  // 1. ビルド済み site/app19/index.html の静的マークアップ（<script> 前のマークアップ）に禁止要素が無いこと
  for (const html of [TEMPLATE_HTML, BUILT_HTML]) {
    const staticMarkup = html.slice(0, html.indexOf('// TESTABLE-APP19-UI-START'));
    assert.ok(staticMarkup.length > 0, '静的マークアップを抽出できる');
    assert.doesNotMatch(staticMarkup, /<form id="sync-auth-form"/, '静的マークアップに <form id="sync-auth-form"> が無い');
    assert.doesNotMatch(staticMarkup, /type="password"/, '静的マークアップに type="password" が無い');
    assert.doesNotMatch(staticMarkup, /name="password"/, '静的マークアップに name="password" が無い');
    assert.doesNotMatch(staticMarkup, /name="username"/, '静的マークアップに name="username" が無い');
    assert.doesNotMatch(staticMarkup, /id="btn-auth-submit"[^>]*type="submit"/, '静的マークアップの実行ボタンは type="button"');
    assert.match(staticMarkup, /<div id="sync-auth-form" role="group" aria-label="アカウント認証">/);
    assert.match(staticMarkup, /id="sync-nick"[^>]*type="text"[^>]*autocomplete="off"[^>]*data-bwignore="true"[^>]*data-lpignore="true"[^>]*data-1p-ignore="true"[^>]*data-form-type="other"[^>]*readonly>/);
    assert.match(staticMarkup, /id="sync-pin"[^>]*type="text"[^>]*autocomplete="off"[^>]*data-bwignore="true"[^>]*data-lpignore="true"[^>]*data-1p-ignore="true"[^>]*data-form-type="other"[^>]*readonly>/);
  }

  // 2. upgradeAuthFormForNormalDevice: <div> を本物の <form> へ置換し子ノードを維持、属性を除去する
  const fnSource = extractFunctionSource(BUILT_HTML, 'function upgradeAuthFormForNormalDevice(');
  const removeSource = extractFunctionSource(BUILT_HTML, 'function removeSharedAutofillOffAttrs(');
  const ctx = vm.createContext({
    SHARED_AUTOFILL_OFF_REMOVE_ATTRS: ['data-bwignore', 'data-lpignore', 'data-1p-ignore', 'data-form-type'],
  });
  vm.runInContext(fnSource + '\n' + removeSource + '\nglobalThis.__up = upgradeAuthFormForNormalDevice;', ctx);
  const upgrade = ctx.__up;

  const created = [];
  function makeNode(tag, attrs) {
    const node = {
      tagName: String(tag).toUpperCase(),
      id: '',
      attrs: Object.assign({}, attrs || {}),
      childNodes: [],
      parentNode: null,
      replacedWith: null,
      get firstChild() { return this.childNodes[0] || null; },
      appendChild(child) {
        if (child.parentNode) {
          const i = child.parentNode.childNodes.indexOf(child);
          if (i >= 0) child.parentNode.childNodes.splice(i, 1);
        }
        child.parentNode = this;
        this.childNodes.push(child);
        return child;
      },
      setAttribute(k, v) { this.attrs[k] = String(v); },
      getAttribute(k) { return this.attrs[k]; },
      removeAttribute(k) { delete this.attrs[k]; },
      replaceWith(next) {
        this.replacedWith = next;
        next.parentNode = this.parentNode;
        if (this.parentNode) {
          const idx = this.parentNode.childNodes.indexOf(this);
          if (idx >= 0) this.parentNode.childNodes[idx] = next;
        }
      },
    };
    return node;
  }
  const fakeDoc = {
    createElement(tag) { created.push(String(tag).toLowerCase()); return makeNode(tag); },
  };
  const sharedOffAttrs = {
    type: 'text', autocomplete: 'off', 'data-bwignore': 'true', 'data-lpignore': 'true',
    'data-1p-ignore': 'true', 'data-form-type': 'other', readonly: '',
  };
  const parent = makeNode('div');
  const wrap = makeNode('div');
  wrap.id = 'sync-auth-form';
  const nick = makeNode('input', sharedOffAttrs);
  const pin = makeNode('input', sharedOffAttrs);
  const btn = makeNode('button', { type: 'button' });
  parent.appendChild(wrap);
  wrap.appendChild(nick);
  wrap.appendChild(pin);
  wrap.appendChild(btn);

  const form = upgrade(fakeDoc, wrap, nick, pin, btn);
  assert.equal(form.tagName, 'FORM');
  assert.equal(form.id, 'sync-auth-form');
  assert.equal(form.attrs.method, 'post');
  assert.equal(form.attrs.action, 'javascript:void(0)');
  assert.equal('novalidate' in form.attrs, true);
  assert.equal(wrap.replacedWith, form, '<div> が <form> に置換される');
  assert.deepEqual(form.childNodes, [nick, pin, btn], '子ノードはそのまま移され、参照整合が保たれる');
  assert.equal(parent.childNodes[0], form);
  assert.equal(btn.attrs.type, 'submit');
  for (const el of [nick, pin]) {
    for (const key of ['data-bwignore', 'data-lpignore', 'data-1p-ignore', 'data-form-type', 'readonly']) {
      assert.equal(key in el.attrs, false, '通常版では ' + key + ' を除去する');
    }
  }
  // 既に <form> なら二重に作り直さない（冪等）
  const before = created.length;
  assert.equal(upgrade(fakeDoc, form, nick, pin, btn), form);
  assert.equal(created.length, before);
});

test('フェーズ8 本人確認情報: 共有端末では sessionStorage へ書かず・読まない', () => {
  const start = TEMPLATE_HTML.indexOf('  function getConfirmedLearner() {');
  const end = TEMPLATE_HTML.indexOf('  function clearConfirmedLearner()');
  assert.ok(start >= 0 && end > start, 'getConfirmedLearner/setConfirmedLearner を抽出できる');
  const block = TEMPLATE_HTML.slice(start, end);

  function run(isShared, seeded) {
    const map = new Map(Object.entries(seeded || {}));
    const calls = [];
    const sandbox = {
      isSharedDevice: isShared,
      CONFIRMED_LEARNER_KEY: 'app19_confirmed_learner_v1',
      sessionStorage: {
        getItem: (k) => { calls.push(['get', k]); return map.has(k) ? map.get(k) : null; },
        setItem: (k, v) => { calls.push(['set', k]); map.set(k, String(v)); },
        removeItem: (k) => { calls.push(['remove', k]); map.delete(k); },
      },
      String,
    };
    const ctx = vm.createContext(sandbox);
    vm.runInContext(block + '\nglobalThis.__cl = { getConfirmedLearner, setConfirmedLearner };', ctx);
    return { ...ctx.__cl, map, calls };
  }

  // 共有端末: 残存していても読み出さず、書き込みも一切行わない
  const shared = run(true, { app19_confirmed_learner_v1: 'まえのひと' });
  assert.equal(shared.getConfirmedLearner(), '');
  shared.setConfirmedLearner('taro');
  shared.setConfirmedLearner('');
  assert.equal(shared.calls.length, 0, '共有端末では sessionStorage に一切アクセスしない');
  assert.equal(shared.map.get('app19_confirmed_learner_v1'), 'まえのひと');

  // 通常版: 従来どおり読み書きする
  const normal = run(false, {});
  normal.setConfirmedLearner('hanako');
  assert.equal(normal.getConfirmedLearner(), 'hanako');
  normal.setConfirmedLearner('');
  assert.equal(normal.getConfirmedLearner(), '');
});

test('フェーズ8 共有端末の localStorage 隔離: 保存データを読まず・書かず・既存キーへ触れない', () => {
  const SRC = TEMPLATE_HTML;
  const start = SRC.indexOf('  const VALID_GRADE_MODES =');
  const end = SRC.indexOf('  function getWordStat(id)');
  assert.ok(start >= 0 && end > start, 'loadStore/saveStore 領域を抽出できる');
  const block = SRC.slice(start, end);

  function runStore(isShared, seeded) {
    const storage = new Map(Object.entries(seeded || {}));
    const sandbox = {
      isSharedDevice: isShared,
      localStorage: {
        getItem: (k) => (storage.has(k) ? storage.get(k) : null),
        setItem: (k, v) => { storage.set(k, String(v)); },
        removeItem: (k) => { storage.delete(k); },
      },
      JSON, Object, Array, Number, String,
    };
    const ctx = vm.createContext(sandbox);
    vm.runInContext(block + '\nglobalThis.__storeApi = { store, loadStore, saveStore };', ctx);
    return { ...ctx.__storeApi, storage };
  }

  const seededState = JSON.stringify({
    stats: { 'e5:apple:noun': { status: 'mastered', streak: 3, attempts: 3, correct: 3, wrong: 0, lastAt: 100 } },
    sessions: [{ at: 100, grade: '5', mode: 'normal', part: 1, total: 10, correct: 10 }],
    prefs: { grade: '3', mode: 'test', weakScope: '4', lastGradeMode: 'test', part: 7, pos: 'verb', count: 30, hintEnabled: false },
    prefsUpdatedAt: 1760000123456,
    learner: { nickname: 'まえのひと', token: 'tok_old', id: 9 },
  });

  // 通常版: 既存の自宅ゲスト履歴・ログイン状態をそのまま読み込み、保存もする
  const normal = runStore(false, { app19_state_v1: seededState });
  assert.equal(normal.store.learner.nickname, 'まえのひと');
  assert.equal(normal.store.stats['e5:apple:noun'].status, 'mastered');
  assert.equal(normal.store.sessions.length, 1);
  assert.equal(normal.store.prefs.grade, '3');
  assert.equal(normal.store.prefsUpdatedAt, 1760000123456, '通常端末は prefsUpdatedAt を localStorage から復元する');
  normal.store.stats['e5:dog:noun'] = { status: 'weak', streak: 0, attempts: 1, correct: 0, wrong: 1, lastAt: 200 };
  normal.saveStore();
  assert.match(normal.storage.get('app19_state_v1'), /e5:dog:noun/);

  // 共有端末: 既存データがあっても完全に無視し、保存しても書き換えない
  const shared = runStore(true, { app19_state_v1: seededState });
  assert.equal(shared.store.learner, null);
  assert.deepEqual(JSON.parse(JSON.stringify(shared.store.stats)), {});
  assert.deepEqual(JSON.parse(JSON.stringify(shared.store.sessions)), []);
  assert.equal(shared.store.prefs.grade, '5');
  assert.equal(shared.store.prefs.mode, 'normal');
  assert.equal(shared.store.prefs.part, 0, '共有端末の初期設定は ★1 おまかせ（part: 0）');
  assert.equal(shared.store.prefs.hintEnabled, true);
  assert.equal(shared.store.prefsUpdatedAt, 0, '共有端末の prefsUpdatedAt は 0 固定');
  shared.store.stats['e5:dog:noun'] = { status: 'weak' };
  shared.saveStore();
  assert.equal(shared.storage.get('app19_state_v1'), seededState, '共有端末では既存 localStorage を書き換えない');
});

test('フェーズ15 回帰: loadStore() 実ファイル出現順で TDZ 例外ゼロ・通常版ログイン状態と非空 stats/sessions/prefs を100%復元', () => {
  const migrationJson = JSON.parse(
    fs.readFileSync(path.join(ROOT, 'site-src', 'app19', 'data', 'word_id_migration.json'), 'utf8'),
  );
  const seededObj = {
    stats: {
      'e5:apple:noun': { status: 'mastered', streak: 4, weakClear: 0, attempts: 4, correct: 4, wrong: 0, avgMs: 1200, lastAt: 1760000100000 },
      'e3:bookshop:noun': { status: 'learning', streak: 1, weakClear: 0, attempts: 2, correct: 1, wrong: 1, avgMs: 1800, lastAt: 1760000200000 },
    },
    sessions: [
      { at: 1760000200000, grade: '3', mode: 'test', part: 4, total: 10, correct: 8 },
    ],
    prefs: {
      grade: '3', mode: 'test', weakScope: '3', lastGradeMode: 'test',
      part: 4, pos: 'verb', count: 20, hintEnabled: false,
      simpleMode: false, lowercaseMode: false, muted: true, idleViewMode: 2,
    },
    prefsUpdatedAt: 1760000999000,
    learner: { nickname: 'ほりさん', token: 'tok_live_123', id: 42 },
  };
  const seededJson = JSON.stringify(seededObj);

  for (const [label, html] of [['TEMPLATE_HTML', TEMPLATE_HTML], ['BUILT_HTML', BUILT_HTML]]) {
    // 実際のファイル出現順のまま loadStore()〜TESTABLE-APP19-UI-END を同一スコープで実行する
    const start = html.indexOf('  const VALID_GRADE_MODES =');
    const end = html.indexOf('// TESTABLE-APP19-UI-END');
    assert.ok(start >= 0 && end > start, `${label}: loadStore〜TESTABLE-APP19-UI-END を抽出できる`);
    const slice = html.slice(start, end);

    const storage = new Map([['app19_state_v1', seededJson]]);
    const sandbox = {
      isSharedDevice: false,
      isMobile: false,
      localStorage: {
        getItem: (k) => (storage.has(k) ? storage.get(k) : null),
        setItem: (k, v) => { storage.set(k, String(v)); },
        removeItem: (k) => { storage.delete(k); },
      },
      document: {
        createElement: () => ({ width: 0, height: 0, getContext: () => ({}) }),
      },
      window: { location: { search: '' }, devicePixelRatio: 1 },
      navigator: { userAgent: '' },
      hostWebgl,
      canvas: {},
      TextDecoder,
      URLSearchParams,
      JSON, Object, Array, Number, String, Math, Map, Set, Date, Promise, console,
      Uint8Array, Uint32Array, Float32Array, atob,
      // TEMPLATE_HTML はプレースホルダ未展開のため sandbox 側で実データを提供（BUILT_HTML はインライン展開済み）
      ...(label === 'TEMPLATE_HTML' ? { __WORD_ID_MIGRATION__: migrationJson } : {}),
    };
    const ctx = vm.createContext(sandbox);
    vm.runInContext(
      slice + '\nglobalThis.__tdzRes = { store, loadStore, migrateStatsMap, normalizeStatForMerge };',
      ctx,
    );
    const { store } = ctx.__tdzRes;
    assert.ok(store.learner, `${label}: learner が消えずに復元される`);
    assert.equal(store.learner.nickname, 'ほりさん', `${label}: nickname 復元`);
    assert.equal(store.learner.token, 'tok_live_123', `${label}: token 復元`);
    assert.equal(store.learner.id, 42, `${label}: id 復元`);
    assert.equal(store.stats['e5:apple:noun']?.status, 'mastered', `${label}: 通常単語 stats 復元`);
    assert.equal(store.stats['e5:bookstore:noun']?.status, 'learning', `${label}: 旧 ID e3:bookshop:noun が新 ID e5:bookstore:noun へ移行される`);
    assert.equal(store.stats['e3:bookshop:noun'], undefined, `${label}: 旧 ID は移行後に残らない`);
    assert.equal(store.sessions.length, 1, `${label}: sessions 復元`);
    assert.equal(store.prefs.grade, '3', `${label}: prefs.grade 復元`);
    assert.equal(store.prefs.mode, 'test', `${label}: prefs.mode 復元`);
    assert.equal(store.prefs.part, 4, `${label}: prefs.part 復元`);
    assert.equal(store.prefs.simpleMode, false, `${label}: prefs.simpleMode 復元`);
    assert.equal(store.prefs.lowercaseMode, false, `${label}: prefs.lowercaseMode 復元`);
    assert.equal(store.prefs.muted, true, `${label}: prefs.muted 復元`);
    assert.equal(store.prefs.idleViewMode, 2, `${label}: prefs.idleViewMode 復元`);
    assert.equal(store.prefsUpdatedAt, 1760000999000, `${label}: prefsUpdatedAt 復元`);

    // フェイルセーフ検証：万一 migrateStatsMap が例外を送出しても learner / stats / sessions / prefs を破棄しない
    const failStart = html.indexOf('  const VALID_GRADE_MODES =');
    const failEnd = html.indexOf('  function getWordStat(id)');
    const failSlice = html.slice(failStart, failEnd);
    const failStorage = new Map([['app19_state_v1', seededJson]]);
    const failCtx = vm.createContext({
      isSharedDevice: false,
      localStorage: {
        getItem: (k) => (failStorage.has(k) ? failStorage.get(k) : null),
        setItem: (k, v) => { failStorage.set(k, String(v)); },
        removeItem: (k) => { failStorage.delete(k); },
      },
      migrateStatsMap: () => { throw new Error('simulated migration failure'); },
      JSON, Object, Array, Number, String, Math,
    });
    vm.runInContext(failSlice + '\nglobalThis.__failStore = store;', failCtx);
    assert.equal(failCtx.__failStore.learner?.nickname, 'ほりさん', `${label}: 移行例外時も learner を保持`);
    assert.equal(failCtx.__failStore.learner?.token, 'tok_live_123', `${label}: 移行例外時も token を保持`);
    assert.equal(failCtx.__failStore.stats['e5:apple:noun']?.status, 'mastered', `${label}: 移行例外時も rawStats を保持`);
    assert.equal(failCtx.__failStore.sessions.length, 1, `${label}: 移行例外時も sessions を保持`);
    assert.equal(failCtx.__failStore.prefs.grade, '3', `${label}: 移行例外時も prefs を保持`);
    assert.equal(failCtx.__failStore.prefsUpdatedAt, 1760000999000, `${label}: 移行例外時も prefsUpdatedAt を保持`);
  }
});

// ===== フェーズ10：iPad・生徒スマホ向け 30FPS+ パフォーマンス最適化（Blood3DHost 共通基盤準拠） =====

const APP19_TEST_TIERS = [
  {
    tier: 2, scaleMin: 0.88, scaleMax: 1.00, entryScale: 1.00, scaleSteps: [1.00, 0.88],
    slowFloorMs: 38.0, slowMultiplier: 1.35, heavyMs: 38.0, severeMs: 52.0,
    fastMultiplier: 1.25, fastFloorMs: 28.0, want30: false, allowCap30: false, isStrongLimit: false,
  },
  {
    tier: 1, scaleMin: 0.78, scaleMax: 0.88, entryScale: 0.88, scaleSteps: [0.88, 0.78],
    slowFloorMs: 38.0, slowMultiplier: 1.35, heavyMs: 38.0, severeMs: 52.0,
    fastMultiplier: 1.25, fastFloorMs: 28.0, want30: false, allowCap30: false, isStrongLimit: false,
  },
  {
    tier: 0, scaleMin: 0.70, scaleMax: 0.70, entryScale: 0.70, scaleSteps: [0.70],
    slowFloorMs: 38.0, slowMultiplier: 1.35, heavyMs: 38.0, severeMs: 52.0,
    fastMultiplier: 1.25, fastFloorMs: 28.0, want30: false, allowCap30: true, isStrongLimit: true,
  },
];

function makeApp19TestDrs(overrides = {}) {
  let now = 1000;
  const ctrl = hostDrs.createDrsController(Object.assign({
    tiers: APP19_TEST_TIERS,
    isMobile: true,
    desktopTierDemote: true,
    storageEnabled: false,
    initialSkipFrames: 0,
    resizeSkipFrames: 0,
    wakeSkipFrames: 0,
    now: () => now,
  }, overrides));
  ctrl.initFromCache(overrides.urlOverrides || {});
  return { ctrl, getNow: () => now, setNow: (v) => { now = v; }, advance: (d) => { now += d; } };
}

test('フェーズ10 iPad 判定・html.is-mobile・.sheet-backdrop の CSS 一本化（any-pointer: coarse 不使用）', () => {
  for (const html of [TEMPLATE_HTML, BUILT_HTML]) {
    assert.match(html, /hostWebgl\.detectMobileDevice\(window, navigator, \{ urlQuality, urlMobile \}\)/);
    assert.doesNotMatch(html, /\(any-pointer: coarse\)/, 'タッチ搭載 Windows ノート誤認防止のため any-pointer: coarse は使用しない');
    assert.match(html, /document\.documentElement\.classList\.toggle\('is-mobile', isMobile\)/);
    assert.match(html, /html\.is-mobile \.chip, html\.is-mobile \.pill, html\.is-mobile \.bgm-pill \{\s*backdrop-filter: none;\s*-webkit-backdrop-filter: none;\s*\}/);
    assert.match(html, /html\.is-mobile \.sheet-backdrop \{[^}]*backdrop-filter: none;[^}]*-webkit-backdrop-filter: none;/);
    assert.match(html, /\.sheet-backdrop \{ background: rgba\(12, 8, 4, \.86\); backdrop-filter: none; -webkit-backdrop-filter: none; \}/);
  }
  // iPadOS：UA=Macintosh + タッチ点数 > 1 はモバイル扱い
  assert.equal(hostWebgl.detectMobileDevice(
    { matchMedia: () => ({ matches: false }) },
    { userAgent: 'Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) AppleWebKit/605.1.15', platform: 'MacIntel', maxTouchPoints: 5 },
  ), true);
  // 非タッチの Mac デスクトップはデスクトップ扱い
  assert.equal(hostWebgl.detectMobileDevice(
    { matchMedia: () => ({ matches: false }) },
    { userAgent: 'Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7)', platform: 'MacIntel', maxTouchPoints: 0 },
  ), false);
  // タッチ搭載 Windows ノート PC（pointer: fine、any-pointer: coarse 相当）はデスクトップ扱い
  const mmWinTouch = (q) => ({ matches: q === '(any-pointer: coarse)' });
  assert.equal(hostWebgl.detectMobileDevice(
    { matchMedia: mmWinTouch },
    { userAgent: 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36', platform: 'Win32', maxTouchPoints: 10 },
  ), false);
  // 主ポインタが coarse のタッチ端末はモバイル扱い
  const mmCoarse = (q) => ({ matches: q === '(pointer: coarse)' });
  assert.equal(hostWebgl.detectMobileDevice(
    { matchMedia: mmCoarse },
    { userAgent: 'Mozilla/5.0 (X11; Linux x86_64)', platform: 'Linux', maxTouchPoints: 5 },
  ), true);
  // 既存の強制上書き（?quality=mobile|desktop / ?mobile=1|0）は維持
  assert.equal(hostWebgl.detectMobileDevice(null, { userAgent: 'desktop' }, { urlQuality: 'mobile' }), true);
  assert.equal(hostWebgl.detectMobileDevice({ matchMedia: mmCoarse }, { userAgent: 'iPhone', maxTouchPoints: 5 }, { urlQuality: 'desktop' }), false);
  assert.equal(hostWebgl.detectMobileDevice(null, { userAgent: 'x' }, { urlMobile: '1' }), true);
  assert.equal(hostWebgl.detectMobileDevice({ matchMedia: mmCoarse }, { userAgent: 'iPhone', maxTouchPoints: 5 }, { urlMobile: '0' }), false);
});

test('フェーズ10 モバイル画素数予算（1.10M px）と ?maxPx= クランプ・outW=rw 連動', () => {
  assert.equal(hostWebgl.DEFAULT_MOBILE_MAX_PIXELS, 1100000);
  assert.equal(hostWebgl.resolveMaxMobileOutPixels(true, null), 1100000);
  assert.equal(hostWebgl.resolveMaxMobileOutPixels(true, ''), 1100000);
  assert.equal(hostWebgl.resolveMaxMobileOutPixels(true, 'abc'), 1100000);
  assert.equal(hostWebgl.resolveMaxMobileOutPixels(true, '100000'), 300000);
  assert.equal(hostWebgl.resolveMaxMobileOutPixels(true, '0'), 300000);
  assert.equal(hostWebgl.resolveMaxMobileOutPixels(true, '99999999'), 4000000);
  assert.equal(hostWebgl.resolveMaxMobileOutPixels(true, '2000000'), 2000000);
  // スマホ 390x844 dpr2 は画質 100% 維持（実効 1.5x）
  assert.ok(Math.abs(hostWebgl.computeEffectiveDpr({ cssW: 390, cssH: 844, dpr: 2, isMobile: true, maxMobileOutPixels: 1100000 }) - 1.5) < 1e-9);
  // iPad (A16) 1180x820 dpr2 は予算 1.10M px 以下へ自動抑制
  const ipadDpr = hostWebgl.computeEffectiveDpr({ cssW: 1180, cssH: 820, dpr: 2, isMobile: true, maxMobileOutPixels: 1100000 });
  assert.ok(ipadDpr < 1.2 && ipadDpr > 1.0);
  const ipadPx = Math.round(1180 * ipadDpr) * Math.round(820 * ipadDpr);
  assert.ok(ipadPx <= 1100000 * 1.02 && ipadPx >= 1100000 * 0.97, 'iPad 出力画素数が予算付近に収まる: ' + ipadPx);
  // PC は従来どおり最大 2
  assert.equal(hostWebgl.computeEffectiveDpr({ cssW: 1920, cssH: 1080, dpr: 3, isMobile: false, maxMobileOutPixels: 1100000 }), 2);
  // 下限 0.5
  assert.equal(hostWebgl.computeEffectiveDpr({ cssW: 4000, cssH: 3000, dpr: 2, isMobile: true, maxMobileOutPixels: 1100000 }), 0.5);
  // outMatchesRender: true で outW === renW, outH === renH
  const dims = hostWebgl.computeCanvasDimensions({ cssW: 1180, cssH: 820, dpr: 2, isMobile: true, maxMobileOutPixels: 1100000, renderScale: 0.8, outMatchesRender: true });
  assert.equal(dims.outW, dims.renW);
  assert.equal(dims.outH, dims.renH);
  for (const html of [TEMPLATE_HTML, BUILT_HTML]) {
    assert.match(html, /hostWebgl\.resolveMaxMobileOutPixels\(isMobile, urlMaxPx/);
    assert.match(html, /hostWebgl\.computeCanvasDimensions\(\{[\s\S]*?maxDesktopOutPixels:[\s\S]*?outMatchesRender: true/);
  }
});

test('フェーズ10 自動品質ティア 5 段階プロファイル・降格/昇格・90Hz 非誤低下', () => {
  // 90Hz 推定: rawRafMs=11.11 → displayInterval≈11.11, expectedMs≈22.22
  let disp = 16.67;
  for (let i = 0; i < 80; i++) disp = hostDrs.updateDisplayInterval(disp, 11.11);
  const exp90 = hostDrs.computeExpectedFrameMs(disp, false);
  assert.ok(Math.abs(disp - 11.11) < 0.05);
  assert.ok(Math.abs(exp90 - 22.22) < 0.2);

  // 90Hz で expected 相当（22.2ms）が継続しても誤低下しない
  {
    const { ctrl } = makeApp19TestDrs();
    for (let i = 0; i < 80; i++) ctrl.updateDisplay(11.11, false);
    for (let i = 0; i < 120; i++) {
      const r = ctrl.updateAdaptive(22.2, { targetFps: 60, interacted: true, resting: false, sheetOpen: false });
      assert.equal(r.dropped, false);
      assert.equal(r.tier, 2);
      assert.equal(r.renderScale, 1.00);
    }
  }

  // 60Hz で 40ms 連続 → T2 1.00 → T2 0.88 → T1 0.88 → T1 0.78 → T0 0.70 → perfCap30
  {
    const { ctrl } = makeApp19TestDrs();
    const trace = [];
    for (let i = 0; i < 120; i++) {
      const r = ctrl.updateAdaptive(40.0, { targetFps: 60, interacted: true, resting: false, sheetOpen: false });
      if (r.dropped) trace.push([r.tier, r.renderScale, r.perfCap30]);
    }
    assert.deepEqual(trace, [
      [2, 0.88, false],
      [1, 0.88, false],
      [1, 0.78, false],
      [0, 0.70, false],
      [0, 0.70, true],
    ]);
  }

  // skipFrames 保護と tierLocked / scaleLocked の抑止
  {
    const { ctrl } = makeApp19TestDrs({ initialSkipFrames: 6 });
    for (let i = 0; i < 6; i++) {
      const r = ctrl.updateAdaptive(200, { targetFps: 60, interacted: true, resting: false, sheetOpen: false });
      assert.equal(r.tier, 2);
      assert.equal(r.renderScale, 1.00);
    }
    assert.equal(ctrl.getState().adaptiveSkipFrames, 0);
  }
  {
    const { ctrl } = makeApp19TestDrs({ urlOverrides: { tier: '2', scale: '1.0' } });
    for (let i = 0; i < 40; i++) {
      const r = ctrl.updateAdaptive(100, { targetFps: 60, interacted: true, resting: false, sheetOpen: false });
      assert.equal(r.dropped, false);
    }
    assert.equal(ctrl.getState().tier, 2);
    assert.equal(ctrl.getState().renderScale, 1.00);
  }
});

test('フェーズ10 A16 30fps（33.33ms 連続）誤学習防止・30fps 合格維持＆30fps 割れ確実降格', () => {
  // 60Hz 端末は 33.33ms（2 vsync 落ち）を表示周期として学習しない
  let disp = 16.67;
  for (let i = 0; i < 100; i++) disp = hostDrs.updateDisplayInterval(disp, 33.33);
  assert.equal(disp, 16.67, '30fps コマ落ちで表示周期が膨らまない');
  // EMA 上限は 22.0ms（下限 6.5ms）
  assert.equal(hostDrs.updateDisplayInterval(999, 33.33), 22.0);
  assert.equal(hostDrs.updateDisplayInterval(2.0, 33.33), 6.5);
  // 120Hz（8.33ms）の維持
  let disp120 = 16.67;
  for (let i = 0; i < 80; i++) disp120 = hostDrs.updateDisplayInterval(disp120, 8.33);
  assert.ok(Math.abs(disp120 - 8.33) < 0.05);
  assert.ok(Math.abs(hostDrs.computeExpectedFrameMs(disp120, false) - 16.67) < 0.1);

  // 画質優先方針: 30fps（33.33ms）連続・ジッタ込み 30fps（35.5ms）連続では降格せず T2 / 1.00 を維持
  {
    const { ctrl } = makeApp19TestDrs();
    for (let i = 0; i < 120; i++) {
      const r = ctrl.updateAdaptive(i % 2 === 0 ? 33.33 : 35.5, { targetFps: 60, interacted: true, resting: false, sheetOpen: false });
      assert.equal(r.dropped, false, '30fps 安全帯連続で降格しない');
      assert.equal(r.tier, 2);
      assert.equal(r.renderScale, 1.00);
    }
  }
  // 30fps 明確割れ（42ms 連続）は段階降格する
  {
    const { ctrl } = makeApp19TestDrs();
    let dropped = false;
    for (let i = 0; i < 20; i++) {
      const r = ctrl.updateAdaptive(42.0, { targetFps: 60, interacted: true, resting: false, sheetOpen: false });
      if (r.dropped) dropped = true;
    }
    assert.equal(dropped, true);
    assert.equal(ctrl.getState().renderScale, 0.88);
  }
});

test('フェーズ10 16.7ms/33.33ms 交互（実効 40fps）維持＆16.7ms/45ms 交互の確実降格', () => {
  // 16.7ms（60fps）と 33.33ms（30fps）の 1:1 交互は 30fps 以上合格なので降格せず維持
  {
    const { ctrl } = makeApp19TestDrs();
    for (let i = 0; i < 200; i++) {
      const ms = (i % 2 === 0) ? 16.7 : 33.33;
      const r = ctrl.updateAdaptive(ms, { targetFps: 60, interacted: true, resting: false, sheetOpen: false });
      assert.equal(r.dropped, false, '実効 40fps 交互では降格しない (frame ' + i + ')');
      assert.equal(r.tier, 2);
      assert.equal(r.renderScale, 1.00);
    }
  }
  // 16.7ms（fast）と 45.0ms（slow）の 1:1 交互では降格に到達する
  {
    const { ctrl } = makeApp19TestDrs();
    let droppedAt = -1;
    for (let i = 0; i < 100; i++) {
      const ms = (i % 2 === 0) ? 16.7 : 45.0;
      const r = ctrl.updateAdaptive(ms, { targetFps: 60, interacted: true, resting: false, sheetOpen: false });
      if (r.dropped && droppedAt < 0) droppedAt = i;
    }
    assert.ok(droppedAt >= 0 && droppedAt < 60, '強い交互コマ落ちで降格: ' + droppedAt);
  }
});

test('フェーズ10 16.7ms×3 + 45.0ms×1 の瞬間スパイク耐性（誤降格なし）', () => {
  const { ctrl } = makeApp19TestDrs();
  // 4 フレームに 1 回の 45ms スパイク（+3, -1, -1, -1 = 0）では誤降格しない
  for (let i = 0; i < 300; i++) {
    const ms = (i % 4 === 3) ? 45.0 : 16.7;
    const r = ctrl.updateAdaptive(ms, { targetFps: 60, interacted: true, resting: false, sheetOpen: false });
    assert.equal(r.dropped, false, '瞬間スパイクで誤降格しない (frame ' + i + ')');
    assert.equal(r.tier, 2);
    assert.equal(r.renderScale, 1.00);
  }
});

test('フェーズ10 中間帯（33.33ms 連続・30fps 安全帯）耐性・昇格/降格ストリークのリーキーバケット自然減衰', () => {
  const { ctrl } = makeApp19TestDrs();
  // 中間帯（33.33ms）連続では降格もピンポン昇格もせず維持
  for (let i = 0; i < 200; i++) {
    const r = ctrl.updateAdaptive(33.33, { targetFps: 60, interacted: true, resting: false, sheetOpen: false });
    assert.equal(r.dropped, false);
    assert.equal(ctrl.getState().slowScore, 0);
  }
  // 45ms を 2 回入れて slowScore=6 にした後、33.33ms（中間帯）で 1 ずつ自然減衰して 0 に戻る
  ctrl.updateAdaptive(45.0, { targetFps: 60, interacted: true, resting: false, sheetOpen: false });
  ctrl.updateAdaptive(45.0, { targetFps: 60, interacted: true, resting: false, sheetOpen: false });
  assert.equal(ctrl.getState().slowScore, 6);
  ctrl.updateAdaptive(33.33, { targetFps: 60, interacted: true, resting: false, sheetOpen: false });
  assert.equal(ctrl.getState().slowScore, 5);
  for (let i = 0; i < 10; i++) ctrl.updateAdaptive(33.33, { targetFps: 60, interacted: true, resting: false, sheetOpen: false });
  assert.equal(ctrl.getState().slowScore, 0);
});

test('フェーズ10 昇格条件改善（fastThreshold=28.0ms・25 連続・復帰 cooldown 30）と初回操作ウォームアップ除外', () => {
  const { ctrl } = makeApp19TestDrs();
  // 1 段降格させる（42ms × 8 回で slowScore=24 → T2 0.88, cooldown=30, backoff=60）
  for (let i = 0; i < 8; i++) {
    ctrl.updateAdaptive(42.0, { targetFps: 60, interacted: true, resting: false, sheetOpen: false });
  }
  assert.equal(ctrl.getState().renderScale, 0.88);
  assert.equal(ctrl.getState().recoverCooldown, 30);
  assert.equal(ctrl.getState().recoverBackoff, 60);
  // 25.0ms（40fps < 28.0ms）で cooldown 30 消化後に昇格し、backoff が半減（60→30）
  for (let i = 0; i < 29; i++) {
    ctrl.updateAdaptive(25.0, { targetFps: 60, interacted: true, resting: false, sheetOpen: false });
  }
  assert.equal(ctrl.getState().renderScale, 0.88, 'cooldown 消化中は昇格しない');
  const rec = ctrl.updateAdaptive(25.0, { targetFps: 60, interacted: true, resting: false, sheetOpen: false });
  assert.equal(rec.recovered, true);
  assert.equal(rec.renderScale, 1.00);
  assert.equal(ctrl.getState().recoverCooldown, 30);
  assert.equal(ctrl.getState().recoverBackoff, 30);

  // 初回 interacted 遷移（false -> true）は stepFrame が検知してスパイク除外を適用する
  for (const html of [TEMPLATE_HTML, BUILT_HTML]) {
    assert.match(html, /let interacted = false, prevInteracted = false;/);
    const stepBody = /function stepFrame\(dt, frameElapsedMs\) \{([\s\S]*?)\n  \}/.exec(html);
    assert.ok(stepBody, 'stepFrame 関数定義');
    assert.match(stepBody[1], /if \(interacted !== prevInteracted\) \{\s*prevInteracted = interacted;\s*if \(interacted\) markAdaptiveSkipFrames\(\);\s*\}/);
    const idxGuard = stepBody[1].indexOf('interacted !== prevInteracted');
    const idxEval = stepBody[1].indexOf('drs.updateAdaptive(');
    assert.ok(idxGuard > 0 && idxEval > idxGuard, '遷移検知が drs.updateAdaptive より先');
  }
});

test('フェーズ10 単発 slow スパイクで fastStreak は全消しされず回復できる', () => {
  const { ctrl } = makeApp19TestDrs();
  ctrl.setScale(0.88, false);
  for (let i = 0; i < 10; i++) {
    ctrl.updateAdaptive(16.7, { targetFps: 60, interacted: true, resting: false, sheetOpen: false });
  }
  assert.equal(ctrl.getState().fastFrames, 10);
  // 単発 40ms スパイクでは 10 → 4（ペナルティ 6 減算）となり全消ししない
  const sp = ctrl.updateAdaptive(40.0, { targetFps: 60, interacted: true, resting: false, sheetOpen: false });
  assert.equal(sp.dropped, false);
  assert.equal(ctrl.getState().fastFrames, 4);
  for (let i = 0; i < 20; i++) {
    ctrl.updateAdaptive(16.7, { targetFps: 60, interacted: true, resting: false, sheetOpen: false });
  }
  assert.equal(ctrl.getState().renderScale, 0.88);
  const up = ctrl.updateAdaptive(16.7, { targetFps: 60, interacted: true, resting: false, sheetOpen: false });
  assert.equal(up.recovered, true);
  assert.equal(up.renderScale, 1.00);
});

test('フェーズ10 復帰時に recoverBackoff が半減し cooldown は基準値へ戻る', () => {
  const { ctrl } = makeApp19TestDrs();
  // 2 回降格させて backoff を 120 へ増やす（30 → 60 → 120）
  for (let i = 0; i < 16; i++) {
    ctrl.updateAdaptive(42.0, { targetFps: 60, interacted: true, resting: false, sheetOpen: false });
  }
  assert.equal(ctrl.getState().tier, 1);
  assert.equal(ctrl.getState().recoverBackoff, 120);
  // cooldown 60 を消化して昇格 → backoff 120 → 60 に半減、cooldown は 30
  let recovered = false;
  for (let i = 0; i < 70; i++) {
    const r = ctrl.updateAdaptive(16.7, { targetFps: 60, interacted: true, resting: false, sheetOpen: false });
    if (r.recovered) { recovered = true; break; }
  }
  assert.equal(recovered, true);
  assert.equal(ctrl.getState().recoverBackoff, 60);
  assert.equal(ctrl.getState().recoverCooldown, 30);
});

test('静止・スリープ後の 1 段試し戻し・学習キャッシュ gakusyu-app19-perf-v1・共有端末非読み書き・画質リセット導線', () => {
  // 1. スリープ後 3000ms 以上で 1 段試し戻し（wakeLoop / tryIdleStepUp）
  const { ctrl, advance } = makeApp19TestDrs();
  for (let i = 0; i < 8; i++) ctrl.updateAdaptive(42.0, { targetFps: 60, interacted: true, resting: false, sheetOpen: false });
  assert.equal(ctrl.getState().renderScale, 0.88);
  ctrl.enterSleep(2000);
  advance(2999);
  assert.equal(ctrl.wakeLoop(false, 4999).steppedUp, false, '3000ms 未満は試し戻ししない');
  ctrl.enterSleep(5000);
  const wRes = ctrl.wakeLoop(false, 8000);
  assert.equal(wRes.steppedUp, true, '3000ms 以上のスリープ復帰で 1 段試し戻し');
  assert.equal(ctrl.getState().renderScale, 1.00);

  // 2. 学習キャッシュ gakusyu-app19-perf-v1 の共有端末隔離（storageEnabled: false は getItem/setItem/removeItem を一切呼ばない）
  const ops = [];
  const fakeStorage = {
    getItem(k) { ops.push(['get', k]); return null; },
    setItem(k, v) { ops.push(['set', k, v]); },
    removeItem(k) { ops.push(['remove', k]); },
  };
  const sharedDrs = hostDrs.createDrsController({
    tiers: APP19_TEST_TIERS,
    isMobile: true,
    storageEnabled: false,
    storageKey: 'gakusyu-app19-perf-v1',
    storageVersion: 1,
    storage: fakeStorage,
  });
  sharedDrs.initFromCache({});
  sharedDrs.setScale(0.88, false);
  sharedDrs.saveCache();
  sharedDrs.resetPerfProfile();
  assert.equal(ops.length, 0, '共有端末 (storageEnabled: false) では localStorage に一切アクセスしない');

  // 3. 静的契約：学習キャッシュキー・共有端末フラグ・#btn-perf-reset / #btn-settings-perf-reset・非同期ベイク・FFI v1
  for (const html of [TEMPLATE_HTML, BUILT_HTML]) {
    assert.match(html, /const PERF_STORAGE_KEY = 'gakusyu-app19-perf-v1';/);
    assert.match(html, /storageEnabled: !isSharedDevice,\s*storageKey: PERF_STORAGE_KEY,/);
    assert.match(html, /id="btn-perf-reset"/);
    assert.match(html, /id="btn-settings-perf-reset"/);
    assert.match(html, /function resetPerfProfile\(\) \{[\s\S]*?drs\.resetPerfProfile\(\);/);
    assert.match(html, /hostWebgl\.bakeStagesAsync\(3,/);
    assert.match(html, /drs\.tryIdleStepUp\(nowAfter, \{\s*waitingMode: true,/);
  }
});

test('柱A static contract: 簡易モードのテープ描画スキップ・canvas 再確保防止・start/stop スパイク除外', () => {
  for (const html of [TEMPLATE_HTML, BUILT_HTML]) {
    const flushBody = /function flushDynamicTextures\(\) \{([\s\S]*?)\n  \}/.exec(html);
    assert.ok(flushBody, 'flushDynamicTextures 関数定義');
    assert.match(flushBody[1], /if \(tapeDirty && !simpleMode\) \{ tapeDirty = false; renderTapeTexture\(\); \}/, '簡易モード中はテープ再描画・GPU 転送をスキップ');
    assert.match(html, /function setSimpleMode\(nextVal, persist = true\) \{[\s\S]*?markTapeDirty\(\);/, '簡易モード OFF 時に markTapeDirty で再描画を保証');
    assert.match(html, /if \(canvas\.width !== outW\) canvas\.width = outW;\s*\n\s*if \(canvas\.height !== outH\) canvas\.height = outH;/);
    assert.doesNotMatch(html, /canvas\.width = outW; canvas\.height = outH;/, '無条件の canvas 再代入が残存しない');
    const startBody = /async function startPractice\(opts, resetVisual = true, control = null\) \{([\s\S]*?)\n  \}/.exec(html);
    assert.ok(startBody, 'startPractice 関数定義');
    assert.match(startBody[1], /wasmExports\?\.app_set_view\?\.\(appHandle, VIEW_PLAY_ZOOM\);[\s\S]*?markAdaptiveCameraTransition\(ADAPTIVE_PLAY_ZOOM_SKIP_FRAMES\);/, 'startPractice 直後に 54F カメラ遷移保護');
    const stopBody = /function stopPractice\(\) \{([\s\S]*?)\n  \}/.exec(html);
    assert.ok(stopBody, 'stopPractice 関数定義');
    assert.match(stopBody[1], /wasmExports\?\.app_set_view\?\.\(appHandle, viewMode\);[\s\S]*?markAdaptiveCameraTransition\(ADAPTIVE_PLAY_ZOOM_SKIP_FRAMES\);/, 'stopPractice 直後に 54F カメラ遷移保護');
  }
});

test('柱A static contract: シェーダーのモバイル fbm 集約と uMobile ユニフォーム設定', () => {
  const shaders = fs.readFileSync(path.join(ROOT, 'site-src', 'app19', 'core', 'src', 'shaders.blood'), 'utf8');
  const glassStart = shaders.indexOf('pub const FS_GLASS:');
  assert.ok(glassStart > 0, 'FS_GLASS 定義');
  const glass = shaders.slice(glassStart);
  assert.match(glass, /uniform float uMobile;/);
  assert.match(glass, /float fbm3\(vec2 p\) \{[\s\S]*?if \(uMobile <= 0\.5\) \{\s*s \+= a \* vnoise\(p\);\s*\}\s*return s;\s*\}/);
  assert.equal((shaders.match(/if \(uMobile <= 0\.5\) \{/g) || []).length >= 1, true, 'FS_GLASS のモバイル fbm3 短縮分岐を維持');
  for (const sname of ['FS_DESK', 'FS_TW', 'FS_PROPS']) {
    const sbody = shaderConstSlice(shaders, sname);
    const scode = sbody.split(/\r?\n/).map((l) => l.replace(/\/\/.*$/, '')).join('\n');
    assert.ok(!scode.includes('fbm4'), sname + ' の実行コードに fbm4 を含めない');
  }
  const renderer = fs.readFileSync(path.join(ROOT, 'site-src', 'app19', 'core', 'src', 'renderer.blood'), 'utf8');
  assert.match(renderer, /app19\.host\.Gl\.floats\(r\.prog_glass, "uMobile", mob_a\)/);
  const appB = fs.readFileSync(path.join(ROOT, 'site-src', 'app19', 'core', 'src', 'app.blood'), 'utf8');
  assert.match(appB, /s\.mech\.active_timer = 0\.2/);
  const physB = fs.readFileSync(path.join(ROOT, 'site-src', 'app19', 'core', 'src', 'physics.blood'), 'utf8');
  assert.match(physB, /let phys_moving: bool = moving/);
  assert.match(physB, /if phys_moving \{\s*m\.active_timer = std\.f32\.max\(m\.active_timer, 0\.45\)\s*\} else if view_moving \{\s*m\.active_timer = std\.f32\.max\(m\.active_timer, 0\.20\)\s*\}/);
});

test('フェーズ10 stats() 診断項目（slowStreak / fastStreak / recoverCooldown / recoverBackoff）契約', () => {
  for (const html of [TEMPLATE_HTML, BUILT_HTML]) {
    assert.match(html, /slowStreak: ds\.slowScore, fastStreak: ds\.fastFrames,\s*recoverCooldown: ds\.recoverCooldown, recoverBackoff: ds\.recoverBackoff,/);
  }
});

test('フェーズ10 ?tier= / ?maxPx= / ?diag=1・setTier/setScale・診断 HUD 契約', () => {
  for (const html of [TEMPLATE_HTML, BUILT_HTML]) {
    assert.match(html, /urlParamsInit\.get\('tier'\)/);
    assert.match(html, /urlParamsInit\.get\('maxPx'\)/);
    assert.match(html, /urlParamsInit\.get\('diag'\) === '1'/);
    assert.match(html, /urlParamsInit\.get\('audioIdleMs'\)/);
    assert.match(html, /app_set_quality_tier\?\.\(appHandle, qualityTier\)/);
    assert.match(html, /setTier\(tier\) \{/);
    assert.match(html, /setScale\(sc\) \{/);
    assert.match(html, /drs\.setScale\(renderScale, false\);/);
    assert.match(html, /drs\.setScale\(Math\.max\(0\.5, Math\.min\(1\.0, Number\(sc\) \|\| 0\.5\)\), true\)/);
    assert.match(html, /qualityTier: ds\.tier, tierLocked: ds\.tierLocked, scaleLocked: ds\.scaleLocked,/);
    assert.match(html, /maxMobileOutPixels, displayIntervalMs: ds\.displayIntervalMs, expectedMs: ds\.expectedMs,/);
    assert.match(html, /activeSamples: ds\.tier === 0 \? 1 : gs\.activeSamples/);
    assert.match(html, /const diagHud = hostDiag\.createDiagHud\(\{[\s\S]*?initialOpen: urlDiagInitial,[\s\S]*?updateEvery: 6,/);
    // 390px 幅でも HUD が右端で切れないよう最大幅と折り返しを設定
    assert.match(html, /#diag \{[\s\S]*?max-width: calc\(100vw - 24px\); box-sizing: border-box;/);
    assert.match(html, /#diag-text \{ white-space: pre-wrap; overflow-wrap: anywhere; word-break: break-word; \}/);
  }
  // 共通ホスト diag-hud.js の標準出力形式確認
  const lines = hostDiag.formatStandardDiagLines({
    fps: 59.8, qualityTier: 2, isMobile: true, worstMs: 17.2, cpuMs: 2.15,
    renW: 800, renH: 600, outW: 800, outH: 600, renderScale: 1.0, targetFps: 60,
    expectedMs: 16.67, activeHdrFmt: 'R11F_G11F_B10F', activeSamples: 2, drawCalls: 12,
    resting: false, audioReady: 25, audioTotal: 25, audioState: 'running', audioPeak: 0.123,
  }, ['SYNC: synced (dirty:0)', 'GYRO: granted']);
  assert.match(lines[0], /FPS: 59\.8 \| T2 \| mobile/);
  assert.match(lines[1], /Res: 800x600 \/ Out: 800x600 \(scale 1\.00\)/);
  assert.ok(lines.some((l) => l === 'GYRO: granted'));
});

test('フェーズ10 Audio 省電力: Analyser オンデマンド接続・Convolver 600ms ゲート・interrupted 復帰・idleMs', () => {
  assert.equal(hostAudio.DEFAULT_REVERB_GATE_MS, 600);
  assert.equal(hostAudio.resolveAudioIdleMs(null, 10000), 10000);
  assert.equal(hostAudio.resolveAudioIdleMs('', 10000), 10000);
  assert.equal(hostAudio.resolveAudioIdleMs('100', 10000), 500);
  assert.equal(hostAudio.resolveAudioIdleMs('0', 10000), 500);
  assert.equal(hostAudio.resolveAudioIdleMs('999999', 10000), 120000);
  assert.equal(hostAudio.resolveAudioIdleMs('20000', 10000), 20000);
  // appBusy 中は休止しない
  const base = { muted: false, acState: 'running', bgmPlaying: false, diagOpen: false, hidden: false, alreadySuspended: false };
  assert.equal(hostAudio.shouldIdleSuspendAudio({ ...base, appBusy: 1 }), false);
  assert.equal(hostAudio.shouldIdleSuspendAudio({ ...base, appBusy: 0 }), true);
  // 共通ホスト展開後の BUILT_HTML に Analyser オンデマンド接続・Convolver 600ms ゲート・interrupted 復帰が存在
  assert.match(BUILT_HTML, /function syncAnalyser\(enable\) \{/);
  assert.match(BUILT_HTML, /function openReverbGate\(\) \{/);
  assert.match(BUILT_HTML, /function closeReverbGate\(\) \{/);
  assert.match(BUILT_HTML, /ac\.state === 'suspended' \|\| ac\.state === 'interrupted'/);
  for (const html of [TEMPLATE_HTML, BUILT_HTML]) {
    assert.match(html, /audioBridge\.syncAnalyser\(open\);/);
    assert.match(html, /reverbGateMs: 600,/);
    assert.match(html, /const audioIdleSuspendMs = hostAudio\.resolveAudioIdleMs\(urlParamsInit\.get\('audioIdleMs'\), 10000\);/);
    assert.match(html, /analyserConnected: !!audioState\.analyserConnected,/);
    assert.match(html, /reverbConnected: !!audioState\.reverbConnected,/);
  }
});

test('GPU 最適化4 用紙ミップマップ: 打鍵中は LINEAR＋250ms デバウンス、停止/スリープ/全面更新で 1 回だけミップ確定', () => {
  for (const html of [TEMPLATE_HTML, BUILT_HTML]) {
    const bandBody = /function renderPaperBandPartial\(tex, band\) \{([\s\S]*?)\n  \}/.exec(html);
    assert.ok(bandBody, 'renderPaperBandPartial 関数定義');
    assert.doesNotMatch(bandBody[1], /setTimeout\s*\(|wakeLoop\s*\(/, '帯更新はタイマーを直接作らない（schedulePaperMipDebounce 経由）');
    assert.doesNotMatch(bandBody[1], /updatePaperBandMipChain|PaperMipLayer/, 'Canvas2D ミップ縮小チェーンを持たない');
    assert.doesNotMatch(bandBody[1], /gl\.generateMipmap/, '打鍵中の帯更新は generateMipmap を走らせない');
    assert.match(bandBody[1], /gl\.texParameteri\(gl\.TEXTURE_2D, gl\.TEXTURE_MIN_FILTER, gl\.LINEAR\);/);
    assert.match(bandBody[1], /paperMipDirty = true;\s*\n\s*schedulePaperMipDebounce\(\);/);
    const flushBody = /function flushDynamicTextures\(\) \{([\s\S]*?)\n  \}/.exec(html);
    assert.ok(flushBody, 'flushDynamicTextures 関数定義');
    assert.doesNotMatch(flushBody[1], /mipmap/i);
    const fullStart = html.indexOf('function renderPaperFull(tex) {');
    const fullEnd = html.indexOf('// 現在行帯域（activeYBase 周辺）', fullStart);
    assert.ok(fullStart > 0 && fullEnd > fullStart, 'renderPaperFull の範囲取得');
    const fullBody = html.slice(fullStart, fullEnd);
    assert.match(fullBody, /paperMipDirty = true;\s*\n\s*flushPaperMipIfDirty\(\);/);
    assert.match(html, /paperPartialUpdates,\s*\n\s*paperPartialMipUploads,/);
  }
  const m = createPaperBandHarness();
  m.renderPaperBandPartial({ _id: 'TEX' }, { bandY: 1916, bandH: 132 });
  let st = toHostPlain(m.state());
  assert.equal(st.calls.filter((c) => c.op === 'gl.texSubImage2D').length, 1, 'level 0 帯転送は 1 回だけ');
  assert.equal(st.calls.filter((c) => c.op === 'gl.generateMipmap').length, 0, '打鍵中はミップ生成しない');
  assert.equal(st.paperPartialUpdates, 1);
  assert.equal(st.paperPartialMipUploads, 0, 'ミップ確定はデバウンス後の 1 回だけ');
  assert.equal(st.paperMipDirty, true);
  assert.equal(st.delayMs, 250);
  m.fireTimer();
  st = toHostPlain(m.state());
  assert.equal(st.calls.filter((c) => c.op === 'gl.generateMipmap').length, 1, 'flush で generateMipmap は 1 回だけ');
  assert.equal(st.paperPartialMipUploads, 1);
  assert.equal(st.paperMipDirty, false);
});

test('フェーズ10 FPS 実計測（20fps 未満も正確）・WebGL2 多段取得＆属性明示', () => {
  assert.equal(hostDrs.computeInstantFps(100), 10);
  assert.ok(Math.abs(hostDrs.computeInstantFps(200) - 5) < 1e-9);
  assert.ok(Math.abs(hostDrs.computeInstantFps(1000) - 2) < 1e-9);
  assert.ok(Math.abs(hostDrs.computeInstantFps(16.67) - 60) < 0.2);
  for (const html of [TEMPLATE_HTML, BUILT_HTML]) {
    assert.match(html, /const dt = Math\.min\(0\.05, Math\.max\(0\.001, elapsedMs \* 0\.001\)\);/);
    assert.match(html, /fpsEma = fpsEma \* 0\.9 \+ hostDrs\.computeInstantFps\(elapsedMs, dsNow\.displayIntervalMs\) \* 0\.1;/);
    assert.match(html, /hostWebgl\.acquireWebGL2WithRetry\(/);
    assert.match(html, /anisotropic1024Override: true,/);
    assert.match(html, /function flushPendingMove\(\) \{/);
    assert.match(html, /let pendingMove = null;/);
    assert.match(html, /canvas\.addEventListener\('pointermove', \(e\) => \{[\s\S]*?markUserInput\(\);[\s\S]*?wakeLoop\(true\);[\s\S]*?pendingMove = \{/);
    assert.match(html, /flushPendingMove\(\);/);
  }
  // 共通ホスト展開後の BUILT_HTML に WebGL2 明示属性（depth: false 等）と異方性制御が存在
  assert.match(BUILT_HTML, /function acquireWebGL2WithRetry\(/);
  assert.match(BUILT_HTML, /depth: false,/);
  assert.match(BUILT_HTML, /anisoStatic = mobile \? Math\.min\(anisotropic1024Override \? 2 : 4, hwAniso\)/);
  assert.match(BUILT_HTML, /anisoPaper = mobile \? Math\.min\(4, hwAniso\)/);
});

test('ポインタ追従カメラ視差の廃止とシェーダー pow 負値廃止の静的契約', () => {
  // shaders.blood: sq ヘルパーが FS_BAKE_DESK / FS_DESK / FS_TW / FS_PROPS / FS_GLASS の 5 箇所に定義されている
  const shaders = fs.readFileSync(path.join(ROOT, 'site-src', 'app19', 'core', 'src', 'shaders.blood'), 'utf8');
  assert.equal(
    (shaders.match(/float sq\(float x\) \{\s*return x \* x;\s*\}/g) || []).length,
    5,
    'sq ヘルパーは FS_BAKE_DESK / FS_DESK / FS_TW / FS_PROPS / FS_GLASS の 5 箇所に定義'
  );
  // コメントを除いた実コードで検査する（コメント中の説明文は契約対象外）
  const shaderCode = shaders.split(/\r?\n/).map((line) => line.replace(/\/\/.*$/, '')).join('\n');
  // 指数 2.0 の pow 呼び出し（負になり得る値）は一切残存しない
  assert.doesNotMatch(shaderCode, /pow\([^\n]*,\s*2\.0\s*\)/, 'pow(…, 2.0) が残存しない');
  // バンカーズランプ緑ガラスシェード・眼鏡コースティクス・コーヒー湯気・レンズ反射帯が sq 化済み
  assert.match(shaders, /float core = exp\(-sq\(/);
  assert.match(shaders, /float winBand = exp\(-sq\(/);
  assert.match(shaders, /float winSpec = exp\(-sq\(/);
  assert.match(shaders, /float lc1 = exp\(-sq\(/);
  assert.match(shaders, /float lc2 = exp\(-sq\(/);
  assert.match(shaders, /float softMist = exp\(-sq\(/);
  assert.match(shaders, /float band1 = exp\(-sq\(/);
  assert.match(shaders, /float band2 = exp\(-sq\(/);
  // 紙の折りジワは乗算近似（pow 3.2 / 3.6 を廃止）
  assert.match(shaders, /float creaseA = ca2 \* ca0;/);
  assert.match(shaders, /float creaseB = cb2 \* cb0;/);
  assert.ok(!shaderCode.includes('pow(max(0.0, 1.0 - abs('), '紙折りジワの pow が残存しない');
  // 残る pow( 呼び出しの第 1 引数はすべて非負（max/clamp ガード、もしくは max(dot, 0.0) の変数）
  const powCalls = shaderCode.match(/pow\([^;]*\)/g) || [];
  assert.ok(powCalls.length > 0, 'pow 呼び出しが存在する');
  for (const call of powCalls) {
    assert.match(call, /^pow\(\s*(max\(|clamp\(|dWin|dLamp|dLeft|dFront)/, '非負ガードのない pow 呼び出し: ' + call);
  }
  // renderer.blood: view_pose / compute_camera に cam_px / cam_py の引数・加算が残存しない
  const renderer = fs.readFileSync(path.join(ROOT, 'site-src', 'app19', 'core', 'src', 'renderer.blood'), 'utf8');
  assert.doesNotMatch(renderer, /cam_px|cam_py/, 'renderer.blood にカメラ視差 cam_px / cam_py が残存しない');
  const viewPose = extractFunctionSource(renderer, 'priv fn view_pose(');
  assert.doesNotMatch(viewPose, /cam_px|cam_py/);
  const computeCam = extractFunctionSource(renderer, 'priv fn compute_camera(');
  assert.doesNotMatch(computeCam, /cam_px|cam_py/);
});


// ===== GPU 最適化（app19 4 本丸）静的契約 =====

function shaderConstSlice(src, name) {
  const start = src.indexOf('pub const ' + name + ':');
  if (start < 0) return '';
  const end = src.indexOf('\n"#', start);
  return end > start ? src.slice(start, end) : src.slice(start);
}

function bloodFnBody(src, sig) {
  const st = src.indexOf(sig);
  if (st < 0) throw new Error('fn not found: ' + sig);
  let i = st;
  while (true) {
    i = src.indexOf('{', i);
    if (i < 0) throw new Error('no body: ' + sig);
    const before = src.slice(st, i).replace(/\s+$/, '');
    if (before.endsWith('needs') || before.endsWith('fails')) {
      let d = 0;
      let j = i;
      for (; j < src.length; j++) {
        if (src[j] === '{') d++;
        else if (src[j] === '}') { d--; if (d === 0) break; }
      }
      i = j + 1;
      continue;
    }
    let d = 0;
    for (let j = i; j < src.length; j++) {
      if (src[j] === '{') d++;
      else if (src[j] === '}') { d--; if (d === 0) return src.slice(st, j + 1); }
    }
    throw new Error('unterminated fn: ' + sig);
  }
}

function meshBuilderMatIds(meshSrc, fnName) {
  const sig = 'pub fn ' + fnName + '(';
  const st = meshSrc.indexOf(sig);
  if (st < 0) return null;
  let i = meshSrc.indexOf('{', st);
  let depth = 0;
  let end = i;
  for (; i < meshSrc.length; i++) {
    if (meshSrc[i] === '{') depth++;
    else if (meshSrc[i] === '}') { depth--; if (depth === 0) { end = i + 1; break; } }
  }
  const body = meshSrc.slice(st, end);
  const ids = new Set();
  const splitTop = (s) => {
    const out = []; let d = 0; let cur = '';
    for (const ch of s) {
      if (ch === '(' || ch === '[' || ch === '{') d++;
      else if (ch === ')' || ch === ']' || ch === '}') d--;
      if (ch === ',' && d === 0) { out.push(cur.trim()); cur = ''; } else cur += ch;
    }
    if (cur.trim()) out.push(cur.trim());
    return out;
  };
  const re = /mb_\w+\s*\(/g;
  let m;
  while ((m = re.exec(body))) {
    let j = m.index + m[0].length;
    let d = 1; let buf = '';
    while (j < body.length && d > 0) {
      const ch = body[j];
      if (ch === '(') d++;
      else if (ch === ')') d--;
      if (d > 0) buf += ch;
      j++;
    }
    const args = splitTop(buf);
    if (!args.length) continue;
    const last = args[args.length - 1];
    if (/^\d+(?:\.\d+)?$/.test(last)) ids.add(Math.round(Number(last)));
  }
  return ids;
}

test('GPU 最適化1: 描画順 Front-to-Back（キー→紙→機構→本体→印刷機→小物→最後にデスク）', () => {
  const renderer = fs.readFileSync(path.join(ROOT, 'site-src', 'app19', 'core', 'src', 'renderer.blood'), 'utf8');
  const scene = fs.readFileSync(path.join(ROOT, 'site-src', 'app19', 'core', 'src', 'scene_meshes.blood'), 'utf8');
  const body = bloodFnBody(renderer, 'priv fn draw_opaque_scene(');
  const order = ['r.m_key_std', 'r.m_tw_paper', 'r.m_lever', 'r.m_tw_body', 'r.m_pr_tape', 'r.m_props', 'r.m_desk'];
  let prev = -1;
  for (const token of order) {
    const idx = body.indexOf(token);
    assert.ok(idx > prev, '描画順が手前→奥: ' + token);
    prev = idx;
  }
  assert.ok(body.indexOf('m_key_enter') > body.indexOf('r.m_key_std'), 'ENTER キーは標準キー直後');
  assert.ok(body.indexOf('r.m_carriage') > body.indexOf('r.m_lever'), 'レバー→キャリッジ');
  assert.ok(body.indexOf('r.m_platen') > body.indexOf('r.m_carriage'), 'キャリッジ→プラテン');
  assert.ok(body.indexOf('r.m_spool') > body.indexOf('r.m_platen'), 'プラテン→スプール');
  assert.ok(body.indexOf('r.m_vibrator') > body.indexOf('r.m_spool'), 'スプール→バイブレーター');
  assert.ok(body.indexOf('r.m_typebar') > body.indexOf('r.m_vibrator'), 'バイブレーター→タイプバー');
  assert.ok(body.indexOf('m_pr_crank') > body.indexOf('m_pr_tape'), '印刷機は tape→crank→roll→body 順');
  assert.ok(body.indexOf('m_pr_roll') > body.indexOf('m_pr_crank'));
  assert.ok(body.indexOf('m_pr_body') > body.indexOf('m_pr_roll'));
  // メインパスのカリング設定は維持（片面メッシュ穴あけ防止）
  assert.match(renderer, /app19\.host\.Gl\.state\(1 \| 2\)/);
  // デスクは !is_shadow 時のみ・最後
  assert.match(body, /if !is_shadow && \(r\.bench_mask & 8\) == 0 \{\s*\n\s*let pd: u32 = r\.prog_desk\s*\n\s*app19\.host\.Gl\.use_prog\(pd\)\s*\n\s*draw_obj\(pd, r\.m_desk, id, false\)/);
  // グループ別プログラムの割り当て
  assert.match(body, /let pt: u32 = if is_shadow \{ prog \} else \{ r\.prog_tw \}/);
  assert.match(body, /let pp: u32 = if is_shadow \{ prog \} else \{ r\.prog_props \}/);
  assert.match(body, /draw_obj\(pt, r\.m_tw_body, id, is_shadow\)/);
  assert.match(body, /draw_obj\(pp, r\.m_props, id, is_shadow\)/);
  // 印刷機本体も小物プログラム（matId 7/10 を含むため）
  assert.match(body, /draw_obj\(pp, r\.m_pr_body, pm, is_shadow\)/);
  assert.ok(scene.includes('build_desk_mesh'));
});

test('GPU 最適化2: FS_DESK / FS_TW / FS_PROPS 分割と全メッシュ matId 網羅', () => {
  const shaders = fs.readFileSync(path.join(ROOT, 'site-src', 'app19', 'core', 'src', 'shaders.blood'), 'utf8');
  const scene = fs.readFileSync(path.join(ROOT, 'site-src', 'app19', 'core', 'src', 'scene_meshes.blood'), 'utf8');
  assert.ok(!shaders.includes('pub const FS_PBR:'), '旧 FS_PBR は撤去される');
  const desk = shaderConstSlice(shaders, 'FS_DESK');
  const tw = shaderConstSlice(shaders, 'FS_TW');
  const props = shaderConstSlice(shaders, 'FS_PROPS');
  assert.ok(desk && tw && props, '3 本の不透明 PBR シェーダが定義される');
  // FS_DESK: 起動時 GPU ベイク済み desk albedo/rough + 法線 + env LUT 参照のみ（evalAntiqueDesk/fbm4/クリアコートなし）
  assert.match(desk, /texture\(uDeskAlb, duv\)/);
  assert.match(desk, /texture\(uDeskNrm, duv\)/);
  assert.match(desk, /albedo = dalb\.rgb \* dalb\.rgb;/);
  assert.match(desk, /sampleEnv\(R, rough\)/);
  const deskCode = desk.split(/\r?\n/).map((l) => l.replace(/\/\/.*$/, '')).join('\n');
  assert.ok(!deskCode.includes('fbm4'), 'FS_DESK の実行コードに fbm4 を含めない');
  assert.ok(!deskCode.includes('evalAntiqueDesk'), 'FS_DESK の実行コードに evalAntiqueDesk を残さない');
  assert.ok(!desk.includes('clearcoat'), 'FS_DESK にクリアコート分岐を含めない');
  for (const smp of ['uTexPaper', 'uTexKey', 'uTexTape', 'uTexDoc', 'uCastTex', 'uTexWood']) {
    assert.ok(!desk.includes(smp), 'FS_DESK に不要なサンプラ ' + smp + ' を含めない');
  }
  const matIds = (s) => Array.from(new Set(Array.from(s.matchAll(/matId > (\d+)\.5 && matId < (\d+)\.5/g)).map((m) => Number(m[1]) + 1))).sort((a, b) => a - b);
  assert.deepEqual(matIds(desk), [1], 'FS_DESK は matId 1 専用');
  assert.deepEqual(matIds(tw), [2, 3, 5, 7, 10, 21, 22], 'FS_TW の担当 matId');
  assert.deepEqual(matIds(props), [4, 5, 6, 7, 8, 9, 10, 11, 12, 13, 14, 15, 16, 17, 18, 19, 20, 23, 24], 'FS_PROPS の担当 matId');
  // 全 1..24 がいずれかのシェーダで網羅されている（抜け・フォールバック崩れなし）
  const covered = new Set([...matIds(desk), ...matIds(tw), ...matIds(props)]);
  for (let id = 1; id <= 24; id++) assert.ok(covered.has(id), 'matId ' + id + ' が未定義');
  // 描画対象メッシュごとに、使用 matId が担当シェーダの集合に含まれること（scene_meshes と突合）
  const twSet = new Set([0, ...matIds(tw)]);
  const propsSet = new Set([0, ...matIds(props)]);
  const deskSet = new Set([0, ...matIds(desk)]);
  const twMesh = ['build_typewriter_body_mesh', 'build_ribbon_vibrator_mesh', 'build_spool_mesh', 'build_typebar_mesh', 'build_carriage_mesh', 'build_platen_mesh', 'build_return_lever_mesh', 'build_tw_paper_mesh', 'build_spacebar_mesh', 'build_round_key_mesh'];
  const propsMesh = ['build_printer_body_mesh', 'build_printer_roll_mesh', 'build_printer_crank_mesh', 'build_printer_tape_mesh', 'build_props_mesh'];
  for (const fn of twMesh) {
    const ids = meshBuilderMatIds(scene, fn);
    assert.ok(ids && ids.size > 0, fn + ' の matId を抽出できる');
    for (const id of ids) assert.ok(twSet.has(id), fn + ' の matId ' + id + ' が FS_TW に無い');
  }
  for (const fn of propsMesh) {
    const ids = meshBuilderMatIds(scene, fn);
    assert.ok(ids && ids.size > 0, fn + ' の matId を抽出できる');
    for (const id of ids) assert.ok(propsSet.has(id), fn + ' の matId ' + id + ' が FS_PROPS に無い');
  }
  const deskIds = meshBuilderMatIds(scene, 'build_desk_mesh');
  for (const id of deskIds) assert.ok(deskSet.has(id), 'build_desk_mesh の matId ' + id + ' が FS_DESK に無い');
  // 印刷機本体は matId 7 / 10 を含む（FS_PROPS 側で必ずカバーされる）
  assert.ok(propsSet.has(7) && propsSet.has(10), 'FS_PROPS が印刷機本体の matId 7 / 10 を含む');
  // renderer が 3 プログラムをコンパイルし、各メッシュへ割り当てる
  const renderer = fs.readFileSync(path.join(ROOT, 'site-src', 'app19', 'core', 'src', 'renderer.blood'), 'utf8');
  assert.match(renderer, /r\.prog_desk = app19\.host\.Gl\.program\(app19\.shaders\.VS_PBR, app19\.shaders\.FS_DESK\)/);
  assert.match(renderer, /r\.prog_tw = app19\.host\.Gl\.program\(app19\.shaders\.VS_PBR, app19\.shaders\.FS_TW\)/);
  assert.match(renderer, /r\.prog_props = app19\.host\.Gl\.program\(app19\.shaders\.VS_PBR, app19\.shaders\.FS_PROPS\)/);
  assert.match(renderer, /setup_pbr_program\(r, r\.prog_tw, vp, cam_a, mob_a, q_a, smp_a\)/);
  assert.match(renderer, /setup_pbr_program\(r, r\.prog_props, vp, cam_a, mob_a, q_a, smp_a\)/);
  assert.match(renderer, /setup_pbr_program\(r, r\.prog_desk, vp, cam_a, mob_a, q_a, smp_a\)/);
  assert.match(renderer, /draw_opaque_scene\(r, m, r\.prog_shadow, true\)/);
  assert.match(renderer, /draw_opaque_scene\(r, m, 0, false\)/);
  // シャドウパスは prog_shadow 1 本のまま
  assert.match(renderer, /let pt: u32 = if is_shadow \{ prog \} else \{ r\.prog_tw \}/);
});

test('GPU 最適化2: pow 整数乗の乗算化・非負ガード・モバイル影 4 タップ統一', () => {
  const shaders = fs.readFileSync(path.join(ROOT, 'site-src', 'app19', 'core', 'src', 'shaders.blood'), 'utf8');
  // クリアコート Fresnel pow(…, 5.0) と眼鏡スペキュラ pow(…, 95.0) を乗算へ置換
  assert.ok(!shaders.includes('pow(clamp(1.0 - ndv, 0.0, 1.0), 5.0)'));
  assert.match(shaders, /float ccT2 = ccT \* ccT;/);
  assert.match(shaders, /0\.96 \* \(ccT2 \* ccT2 \* ccT\)/);
  assert.ok(!shaders.includes('95.0) * 1.65'));
  assert.match(shaders, /float sp = \(l64 \* l16 \* l8 \* l4 \* l2 \* ndhLens\) \* 1\.65;/);
  // 残る pow() の底はすべて max()/clamp()/非負の dWin dLamp dLeft dFront のみ
  const code = shaders.split(/\r?\n/).map((l) => l.replace(/\/\/.*$/, '')).join('\n');
  const powCalls = code.match(/pow\([^;]*\)/g) || [];
  assert.ok(powCalls.length > 0);
  for (const call of powCalls) {
    assert.match(call, /^pow\(\s*(max\(|clamp\(|dWin|dLamp|dLeft|dFront)/, '非負ガードのない pow: ' + call);
  }
  // モバイル影は Tier 0/1/2 すべて回転 Poisson 4 タップ（8 タップ配列を撤去）
  assert.ok(!shaders.includes('offs8'), '8 タップ配列を撤去');
  const sampleParts = shaders.split('float sampleShadow(vec4 lp, vec3 N, vec3 L) {').slice(1);
  assert.ok(sampleParts.length >= 3, '3 シェーダすべてに sampleShadow がある');
  for (const part of sampleParts) {
    const fnText = part.slice(0, part.indexOf('\n}\n') + 3);
    assert.ok(fnText.includes('if (uMobile > 0.5) {'), 'モバイル分岐あり');
    assert.ok(fnText.includes('offs4m[4]'), 'モバイルは 4 タップ配列');
    assert.ok(fnText.includes('return sumM * 0.25;'), 'モバイルは 4 タップ平均');
    // PC 側の 24 タップ PCSS は不変
    assert.ok(fnText.includes('const vec2 offs[16] = vec2[16]('), 'PC 24 タップ配列は維持');
    assert.ok(fnText.includes('for (int i = 0; i < 16; i++) {'), 'PC PCF 16 タップは維持');
    assert.ok(fnText.includes('float penumbra = clamp(0.85 + distGap * 92.0, 0.85, 5.20) * invRes;'), 'PC PCSS ペナンブラは維持');
  }
});

test('GPU 最適化3: HDR R11F_G11F_B10F 優先・Bloom FBO 遅延確保・invalidateFramebuffer 補強', () => {
  // 共通ホスト展開済み BUILT_HTML で R11F_G11F_B10F 優先・invalidateFramebuffer 補強を検証
  const r11 = BUILT_HTML.indexOf("name: 'R11F_G11F_B10F'");
  const f16 = BUILT_HTML.indexOf("name: 'RGBA16F'");
  assert.ok(r11 > 0 && f16 > r11, 'HDR 候補リストで R11F を RGBA16F より先に試行');
  assert.ok(BUILT_HTML.includes('if (extColorFloat)'));
  assert.match(BUILT_HTML, /activeHdrFmt = hc\.name;/);
  assert.match(BUILT_HTML, /name: 'R11F_G11F_B10F',\s*\n\s*isHdr: true,\s*\n\s*fmt: gl\.R11F_G11F_B10F,\s*\n\s*texFmt: gl\.RGB,\s*\n\s*type: gl\.UNSIGNED_INT_10F_11F_11F_REV,\s*\n\s*linearAlways: true,/);
  assert.match(BUILT_HTML, /gl\.texImage2D\(gl\.TEXTURE_2D, 0, hc\.fmt, tw, th, 0, hc\.texFmt, hc\.type, null\);/);
  // R11F は標準 LINEAR 対応（NEAREST に落とさない）
  assert.match(BUILT_HTML, /var flt = \(hc\.isHdr && !hc\.linearAlways && !halfLinear && !floatLinear\) \? gl\.NEAREST : gl\.LINEAR;/);
  // 深度 invalidation：resolve(Tier1) と Composite(Tier0/1) 後
  assert.match(BUILT_HTML, /if \(!parsed\.withDepth && d\.depthTex && typeof gl\.invalidateFramebuffer === 'function'\) \{\s*\n\s*gl\.invalidateFramebuffer\(gl\.DRAW_FRAMEBUFFER, \[gl\.DEPTH_ATTACHMENT\]\);/);
  assert.match(BUILT_HTML, /if \(s\.colorRb && typeof gl\.invalidateFramebuffer === 'function'\) \{[\s\S]*?gl\.invalidateFramebuffer\(gl\.READ_FRAMEBUFFER, readAtt\);/);
  assert.match(BUILT_HTML, /compositeInvalidateTarget = shouldInvalidateCompositeDepth\(\) \? lastResolvedTarget : 0;/);
  assert.match(BUILT_HTML, /if \(rt && rt\.depthTex && shouldInvalidateCompositeDepth\(\) && typeof gl\.invalidateFramebuffer === 'function'\) \{\s*\n\s*gl\.bindFramebuffer\(gl\.DRAW_FRAMEBUFFER, rt\.fbo\);\s*\n\s*gl\.invalidateFramebuffer\(gl\.DRAW_FRAMEBUFFER, \[gl\.DEPTH_ATTACHMENT\]\);/);
  for (const html of [TEMPLATE_HTML, BUILT_HTML]) {
    assert.match(html, /shouldInvalidateCompositeDepth:\s*\(\) => \(\(typeof qualityTier === 'number' \? qualityTier <= 1 : false\) \|\| isMobile\),/);
  }
  // Bloom FBO 遅延確保（モバイルは a/b を割り当てない / Tier<2 は保持しない）
  const renderer = fs.readFileSync(path.join(ROOT, 'site-src', 'app19', 'core', 'src', 'renderer.blood'), 'utf8');
  assert.match(renderer, /priv fn ensure_bloom_targets\(mut r: RenderState\)/);
  assert.match(renderer, /priv fn free_bloom_targets\(mut r: RenderState\)/);
  const ensureBody = bloodFnBody(renderer, 'priv fn ensure_bloom_targets(');
  assert.match(ensureBody, /if r\.quality_tier < 2 \{ return \}/);
  assert.match(ensureBody, /if !r\.mobile_mode \{/);
  assert.match(ensureBody, /if r\.fbo_bloom_a == 0 \{ r\.fbo_bloom_a = app19\.host\.Gl\.target\(bw1, bh1, 3, 0\) \}/);
  assert.match(ensureBody, /if r\.fbo_bloom_c == 0 \{ r\.fbo_bloom_c = app19\.host\.Gl\.target\(bw2, bh2, 3, 0\) \}/);
  const applyBody = bloodFnBody(renderer, 'pub fn render_apply_quality(');
  assert.match(applyBody, /if r\.quality_tier >= 2 \{\s*\n\s*ensure_bloom_targets\(mut r\)\s*\n\s*\} else \{\s*\n\s*free_bloom_targets\(mut r\)\s*\n\s*\}/);
  const resizeBody = bloodFnBody(renderer, 'pub fn render_resize(');
  assert.match(resizeBody, /free_bloom_targets\(mut r\)/);
  assert.match(resizeBody, /ensure_bloom_targets\(mut r\)/);
  assert.ok(!/r\.fbo_bloom_a = app19\.host\.Gl\.target\(bw1, bh1, 3, 0\)\s*\n\s*r\.fbo_bloom_b = /.test(resizeBody), 'render_resize が無条件に a/b を確保しない');
  const drawBody = bloodFnBody(renderer, 'pub fn render_draw(');
  assert.match(drawBody, /ensure_bloom_targets\(mut r\)/);
});


// ===== A16 向け 5 本柱最適化（SSAO 撤去 / env LUT / desk ベイク / fbm4 全廃 / 起動高速化）静的契約 =====

test('A16 最適化1: モバイル SSAO 撤去（PC 完全維持）とモバイル Tier2 深度 blit 省略', () => {
  const shaders = fs.readFileSync(path.join(ROOT, 'site-src', 'app19', 'core', 'src', 'shaders.blood'), 'utf8');
  const renderer = fs.readFileSync(path.join(ROOT, 'site-src', 'app19', 'core', 'src', 'renderer.blood'), 'utf8');
  const comp = shaderConstSlice(shaders, 'FS_COMPOSITE');
  const compCode = comp.split(/\r?\n/).map((l) => l.replace(/\/\/.*$/, '')).join('\n');
  assert.match(compCode, /if \(uQual > 1\.5 && uMobile <= 0\.5\) \{/, 'SSAO はモバイルでスキップ');
  assert.ok(compCode.includes('const vec2 dirs[12] = vec2[12]('), 'PC 側 12 方向 SSAO ディレクトリは維持');
  assert.ok(compCode.includes('if (uMobile <= 0.5 && uQual > 1.5) {'), 'PC Tier2 の CAS シャープニングは維持');
  // モバイルは深度 blit を省略し、last_ssao / last_resolve_flags も 0
  assert.match(renderer, /r\.last_ssao = r\.quality_tier >= 2 && !r\.mobile_mode/);
  assert.match(renderer, /r\.last_resolve_flags = if use_msaa && r\.quality_tier >= 2 && !r\.mobile_mode \{ 1 \} else \{ 0 \}/);
  assert.match(renderer, /let resolve_flags: u32 = if r\.quality_tier >= 2 && !r\.mobile_mode \{ 1 \} else \{ 0 \}/);
  // MSAA 側 / resolved 側の invalidation が共通ホスト展開済み BUILT_HTML に存在
  assert.match(BUILT_HTML, /if \(s\.colorRb && typeof gl\.invalidateFramebuffer === 'function'\) \{[\s\S]*?gl\.invalidateFramebuffer\(gl\.READ_FRAMEBUFFER, readAtt\);/);
  assert.match(BUILT_HTML, /if \(!parsed\.withDepth && d\.depthTex && typeof gl\.invalidateFramebuffer === 'function'\) \{\s*\n\s*gl\.invalidateFramebuffer\(gl\.DRAW_FRAMEBUFFER, \[gl\.DEPTH_ATTACHMENT\]\);/);
  const appTests = fs.readFileSync(path.join(ROOT, 'site-src', 'app19', 'core', 'src', 'app_tests.blood'), 'utf8');
  assert.match(appTests, /モバイルは SSAO 撤去に伴い深度 blit も省略/);
});

test('A16 最適化2: studyEnv 起動時 GPU 事前ベイク（128x256 HDR env LUT・4 粗さバンド）', () => {
  const shaders = fs.readFileSync(path.join(ROOT, 'site-src', 'app19', 'core', 'src', 'shaders.blood'), 'utf8');
  const renderer = fs.readFileSync(path.join(ROOT, 'site-src', 'app19', 'core', 'src', 'renderer.blood'), 'utf8');
  const bakeEnv = shaderConstSlice(shaders, 'FS_BAKE_ENV');
  assert.ok(bakeEnv.includes('vec3 studyEnv(vec3 R, float rough) {'), 'ベイクシェーダに現行 studyEnv 数式');
  assert.match(bakeEnv, /float u = fc\.x \/ 128\.0;/);
  assert.match(bakeEnv, /float band = floor\(row \/ 64\.0\);/);
  assert.match(bakeEnv, /0\.05 : \(band < 1\.5 \? 0\.25 : \(band < 2\.5 \? 0\.55 : 0\.92\)\)/);
  assert.match(bakeEnv, /vec3 R = vec3\(cos\(lat\) \* cos\(az\), sin\(lat\), cos\(lat\) \* sin\(az\)\);/);
  assert.match(bakeEnv, /oColor = vec4\(studyEnv\(R, rough\), 1\.0\);/);
  for (const nm of ['FS_DESK', 'FS_TW', 'FS_PROPS']) {
    const body = shaderConstSlice(shaders, nm);
    const code = body.split(/\r?\n/).map((l) => l.replace(/\/\/.*$/, '')).join('\n');
    assert.ok(code.includes('uniform sampler2D uEnvLut;'), nm + ' に uEnvLut');
    assert.ok(code.includes('vec3 envLutFetch(float u, float band, float t) {'), nm + ' に envLutFetch');
    assert.ok(code.includes('vec3 sampleEnv(vec3 R, float rough) {'), nm + ' に sampleEnv');
    assert.ok(!code.includes('vec3 studyEnv('), nm + ' の実行コードに studyEnv を残さない');
    assert.ok(code.includes('vec3 envSpec = sampleEnv(R, rough);'), nm + ' envSpec は LUT 2 フェッチ');
    assert.ok(code.includes('vec3 envDiff = envLutDir(N, 3.0);'), nm + ' envDiff はバンド3 固定 1 フェッチ');
    assert.ok(!code.includes('studyEnv(Rcc'), nm + ' clearcoat も LUT 参照');
  }
  const twBody = shaderConstSlice(shaders, 'FS_TW');
  const propsBody = shaderConstSlice(shaders, 'FS_PROPS');
  assert.ok(twBody.includes('envLutDir(Rcc, 0.0)'));
  assert.ok(propsBody.includes('envLutDir(Rcc, 0.0)'));
  // バンド内ハーフテクセル・WRAP_S=REPEAT / WRAP_T=CLAMP_TO_EDGE
  const sampleFn = /vec3 envLutFetch\(float u, float band, float t\) \{([\s\S]*?)\n\}/.exec(shaderConstSlice(shaders, 'FS_DESK'));
  assert.ok(sampleFn && /band \* 64\.0 \+ 0\.5 \+ clamp\(t, 0\.0, 1\.0\) \* 63\.0\) \/ 256\.0/.test(sampleFn[1]));
  // renderer: ベイク実行・サンプラユニット 7 割当
  assert.match(renderer, /r\.prog_bake_env = app19\.host\.Gl\.program\(app19\.shaders\.VS_FULL, app19\.shaders\.FS_BAKE_ENV\)/);
  assert.match(renderer, /r\.t_env_lut = app19\.host\.Gl\.bake_target\(128, 256, 0\)/);
  assert.match(renderer, /app19\.host\.Gl\.floats\(prog, "uEnvLut", u7\)/);
  assert.match(renderer, /app19\.host\.Gl\.bind\(7, 10000 \+ r\.t_env_lut\)/);
  // 共通ホスト展開済み BUILT_HTML: HDR ベイクターゲット（R11F→RGBA16F→RGBA8・REPEAT_S / CLAMP_T）＆Worker スタブ
  assert.match(BUILT_HTML, /gl_bake_target: function \(w, h, kind\) \{/);
  assert.match(BUILT_HTML, /name: 'R11F_G11F_B10F'/);
  assert.match(BUILT_HTML, /gl\.texParameteri\(gl\.TEXTURE_2D, gl\.TEXTURE_WRAP_S, gl\.REPEAT\);\s*\n\s*gl\.texParameteri\(gl\.TEXTURE_2D, gl\.TEXTURE_WRAP_T, gl\.CLAMP_TO_EDGE\);/);
  assert.ok(hostAudio.WORKER_ENV_STUB_NAMES.includes('gl_bake_target'));
});

test('A16 最適化3: 机 evalAntiqueDesk の起動時 GPU 事前ベイク（alb/nrm・mip・simpleMode 再ベイク）', () => {
  const shaders = fs.readFileSync(path.join(ROOT, 'site-src', 'app19', 'core', 'src', 'shaders.blood'), 'utf8');
  const renderer = fs.readFileSync(path.join(ROOT, 'site-src', 'app19', 'core', 'src', 'renderer.blood'), 'utf8');
  const bakeDesk = shaderConstSlice(shaders, 'FS_BAKE_DESK');
  assert.ok(bakeDesk.includes('void evalAntiqueDesk(vec3 wp, inout vec3 N, out vec3 albedo, out float rough) {'));
  assert.match(bakeDesk, /uniform sampler2D uTexWood;/);
  assert.match(bakeDesk, /uniform float uSimpleMode;/);
  assert.match(bakeDesk, /uniform float uBakeMode;/);
  assert.match(bakeDesk, /uniform float uBakeSize;/);
  assert.match(bakeDesk, /vec2 wpxz = \(gl_FragCoord\.xy \/ uBakeSize\) \* vec2\(78\.0, 58\.0\) \+ vec2\(-39\.0, -29\.0\);/);
  assert.match(bakeDesk, /oColor = vec4\(sqrt\(clamp\(albedo, 0\.0, 1\.0\)\), clamp\(rough, 0\.0, 1\.0\)\);/);
  assert.match(bakeDesk, /clamp\(N\.x \* 0\.5 \+ 0\.5, 0\.0, 1\.0\), clamp\(N\.z \* 0\.5 \+ 0\.5, 0\.0, 1\.0\)/);
  const desk = shaderConstSlice(shaders, 'FS_DESK');
  assert.match(desk, /if \(vNorm\.y > 0\.5\) \{/);
  assert.match(desk, /vec2 duv = vec2\(\(vWorldPos\.x \+ 39\.0\) \/ 78\.0, \(vWorldPos\.z \+ 29\.0\) \/ 58\.0\);/);
  assert.match(desk, /float ny = sqrt\(max\(0\.0, 1\.0 - dot\(nxz, nxz\)\)\);/);
  assert.match(desk, /albedo = vec3\(0\.16, 0\.082, 0\.036\);/, '側面フォールバック');
  // renderer
  assert.match(renderer, /priv fn bake_desk_textures\(mut r: RenderState\)/);
  assert.match(renderer, /let ds: u32 = desk_tex_res_for\(r\)/);
  assert.match(renderer, /r\.t_desk_alb = app19\.host\.Gl\.bake_target\(ds, ds, 1\)\s*\n\s*r\.t_desk_nrm = app19\.host\.Gl\.bake_target\(ds, ds, 1\)/);
  assert.match(renderer, /app19\.host\.Gl\.bake_mips\(r\.t_desk_alb\)\s*\n\s*app19\.host\.Gl\.bake_mips\(r\.t_desk_nrm\)/);
  assert.match(renderer, /app19\.host\.Gl\.floats\(prog, "uDeskAlb", u8\)/);
  assert.match(renderer, /app19\.host\.Gl\.floats\(prog, "uDeskNrm", u9\)/);
  assert.match(renderer, /app19\.host\.Gl\.bind\(8, 10000 \+ r\.t_desk_alb\)\s*\n\s*app19\.host\.Gl\.bind\(9, 10000 \+ r\.t_desk_nrm\)/);
  assert.match(renderer, /pub desk_bake_simple: i32/);
  assert.match(renderer, /if r\.t_desk_alb != 0 && r\.desk_bake_simple != sm_now \{\s*\n\s*bake_desk_textures\(mut r\)\s*\n\s*\}/);
  assert.match(renderer, /if r\.t_env_lut != 0 \{ app19\.host\.Gl\.free\(0, r\.t_env_lut\) \}/);
  assert.match(renderer, /if r\.t_wood != 0 \{ app19\.host\.Gl\.free\(0, r\.t_wood\) \}/);
  assert.match(BUILT_HTML, /gl\.generateMipmap\(gl\.TEXTURE_2D\);\s*\n\s*gl\.texParameteri\(gl\.TEXTURE_2D, gl\.TEXTURE_MIN_FILTER, gl\.LINEAR_MIPMAP_LINEAR\);\s*\n\s*gl\.texParameteri\(gl\.TEXTURE_2D, gl\.TEXTURE_MAG_FILTER, gl\.LINEAR\);[\s\S]*?else if \(t\.kind === 18 && extAniso && anisoStatic > 1\)/);
});

test('A16 最適化4: fbm4 全廃（uCastTex 置換）・用紙 2 フェッチ化・gl_floats 文字列キャッシュ', () => {
  const shaders = fs.readFileSync(path.join(ROOT, 'site-src', 'app19', 'core', 'src', 'shaders.blood'), 'utf8');
  for (const nm of ['FS_DESK', 'FS_TW', 'FS_PROPS']) {
    const body = shaderConstSlice(shaders, nm);
    const code = body.split(/\r?\n/).map((l) => l.replace(/\/\/.*$/, '')).join('\n');
    assert.ok(!code.includes('fbm4'), nm + ' の実行コードに fbm4 なし');
    assert.ok(!code.includes('float fbm4('), nm + ' に fbm4 定義なし');
  }
  const tw = shaderConstSlice(shaders, 'FS_TW');
  const props = shaderConstSlice(shaders, 'FS_PROPS');
  assert.ok(tw.includes('texture(uCastTex, vWorldPos.xz * 2.2 + vWorldPos.yy * 1.46).r'), 'mat5 真鍮ヘアライン');
  assert.ok(tw.includes('texture(uCastTex, vWorldPos.xz * 2.2 + vWorldPos.yy * 1.71).r'), 'mat10 ゴム');
  assert.ok(tw.includes('texture(uCastTex, vec2(vUv.x * 2.7, vUv.y * 13.0)).r'), 'mat22 目盛りブラシ');
  // mat2 用紙：uCastTex 4 回 → 2 回（非クランプ連続 paperNoiseUv 基準）、pow 3.2/3.6 廃止
  assert.match(tw, /vec4 nPapA = texture\(uCastTex, paperNoiseUv \* vec2\(1\.7, 2\.1\) \+ vec2\(0\.24, 0\.13\)\);/);
  assert.match(tw, /vec4 nPapB = texture\(uCastTex, paperNoiseUv \* vec2\(6\.0, 12\.0\) \+ vec2\(0\.61, 0\.28\)\);/);
  assert.ok(!tw.includes('nPapFine') && !tw.includes('nPapW1') && !tw.includes('nPapW2') && !tw.includes('nPapSoft'));
  assert.ok(!tw.includes('pow(max(0.0, 1.0 - abs('));
  assert.match(tw, /float ca0 = max\(0\.0, 1\.0 - abs\(w1 \* 2\.0 - 1\.0\)\);/);
  assert.match(tw, /float creaseA = ca2 \* ca0;/);
  assert.match(tw, /float creaseB = cb2 \* cb0;/);
  // props: 代表的な置換（皮革・古書・ランプ・古鉄）が uCastTex 参照になっている
  for (const token of [
    'texture(uCastTex, vWorldPos.xz * 0.92 + vWorldPos.yy * 0.92).g',
    'texture(uCastTex, vWorldPos.xz * 0.3 + vec2(0.31, 0.74)).g',
    'texture(uCastTex, ld * 0.34).r',
    'texture(uCastTex, vWorldPos.xz * 0.78 + vWorldPos.yy * 0.6).g',
  ]) {
    assert.ok(props.includes(token), 'uCastTex 置換: ' + token);
  }
  // gl_floats の静的文字列キャッシュ（共通ホスト webgl-bridge.js インライン展開済み BUILT_HTML）
  assert.match(BUILT_HTML, /var staticStrCache = new Map\(\);/);
  assert.match(BUILT_HTML, /function readStaticStr\(ptr, len\) \{/);
  assert.match(BUILT_HTML, /var name = readStaticStr\(namePtr, nameLen\);/);
  assert.match(BUILT_HTML, /staticStrCache\.clear\(\);/);
  // 挙動：同一 ptr:len は 1 回だけデコード、別 len は別エントリ
  const decSrc = extractFunctionSource(BUILT_HTML, 'function decodeBytes(bytes) {');
  const src = extractFunctionSource(BUILT_HTML, 'function readStaticStr(ptr, len) {');
  const ctx = vm.createContext({
    td: { decode: (() => { let n = 0; const fn = (b) => { n++; fn.calls = n; return 'U' + b.byteLength; }; fn.calls = 0; return fn; })() },
    memU8: () => new Uint8Array(64),
    staticStrCache: new Map(),
  });
  vm.runInContext(decSrc + '\n' + src + ';globalThis.__rs = readStaticStr;', ctx);
  assert.equal(ctx.__rs(8, 3), 'U3');
  assert.equal(ctx.__rs(8, 3), 'U3');
  assert.equal(ctx.td.decode.calls, 1, '同一 ptr:len はキャッシュヒット');
  assert.equal(ctx.__rs(8, 4), 'U4');
  assert.equal(ctx.td.decode.calls, 2, '別 len は別エントリ');
});

test('A16 最適化5: 起動高速化（wood GPU ベイク・tape 遅延生成）', () => {
  const renderer = fs.readFileSync(path.join(ROOT, 'site-src', 'app19', 'core', 'src', 'renderer.blood'), 'utf8');
  const wasmEntry = fs.readFileSync(path.join(ROOT, 'site-src', 'app19', 'wasm', 'src', 'wasm_entry.blood'), 'utf8');
  const app = fs.readFileSync(path.join(ROOT, 'site-src', 'app19', 'core', 'src', 'app.blood'), 'utf8');
  const shaders = fs.readFileSync(path.join(ROOT, 'site-src', 'app19', 'core', 'src', 'shaders.blood'), 'utf8');
  const bakeStep = renderer.slice(renderer.indexOf('pub fn render_bake('), renderer.indexOf('// フェーズ7 P7-2：描画ハンドル'));
  assert.ok(!bakeStep.includes('bake_wood_tex()'), '起動時 CPU 木目ベイクを呼ばない');
  assert.match(bakeStep, /bake_wood_tex_gpu\(mut r\)/);
  assert.match(renderer, /r\.prog_bake_wood = app19\.host\.Gl\.program\(app19\.shaders\.VS_FULL, app19\.shaders\.FS_BAKE_WOOD\)/);
  assert.match(renderer, /r\.t_wood = app19\.host\.Gl\.bake_target\(512, 512, 2\)/);
  assert.match(renderer, /app19\.host\.Gl\.into\(r\.t_wood, 512, 512, 0\)\s*\n\s*app19\.host\.Gl\.full\(\)\s*\n\s*app19\.host\.Gl\.bake_mips\(r\.t_wood\)/);
  assert.match(renderer, /app19\.host\.Gl\.bind\(5, 10000 \+ r\.t_wood\)/);
  const wood = shaderConstSlice(shaders, 'FS_BAKE_WOOD');
  assert.ok(wood.includes('float tile_noise(vec2 p, uint px, uint py, uint seed) {'));
  assert.ok(wood.includes('uint hash_u32(uint ix, uint iy, uint seed) {'));
  assert.ok(wood.includes('374761393u') && wood.includes('668265263u') && wood.includes('2246822519u'));
  assert.ok(wood.includes('oColor = vec4(sqrt(cr), sqrt(cg), sqrt(cb), h_val);'));
  // bake_tape_base_tex は simpleMode 起動時に遅延生成
  assert.match(bakeStep, /if r\.simple_mode \{\s*\n\s*if r\.tex_tape != 0 \{ app19\.host\.Gl\.free\(1, r\.tex_tape\) \}\s*\n\s*r\.tex_tape = 0\s*\n\s*\} else \{/);
  assert.match(renderer, /pub fn render_ensure_tape_tex\(mut r: RenderState\)/);
  assert.match(app, /pub fn app_ensure_tape_tex\(mut s: AppState\) needs \{ app19\.host\.Gl \}/);
  assert.match(wasmEntry, /@export\("app_tape_tex_id"\)\s*\npub fn app_tape_tex_id\(handle: u32\) -> u32 \{\s*\n\s*if handle == 0 \{ return 0 \}\s*\n\s*provide \{ WasmEnv, GlLive \}/);
  assert.match(wasmEntry, /app19\.app\.app_ensure_tape_tex\(mut st\)/);
});

// ===== フェーズ12〜15：3D クォータニオンジャイロ（縦ピッチ＋横「扉ひねり」・ハンドル回し無視・ソフトリセンター） =====

// テスト用補助：任意クォータニオンを W3C Z-X'-Y'' オイラー角（deg）へ変換する
function quatToW3cEulerDeg(q) {
  const { w, x, y, z } = q;
  // R = Rz(a) * Rx(b) * Ry(g) の各成分
  const r00 = 1 - 2 * (y * y + z * z);
  const r01 = 2 * (x * y - w * z);
  const r02 = 2 * (x * z + w * y);
  const r10 = 2 * (x * y + w * z);
  const r11 = 1 - 2 * (x * x + z * z);
  const r20 = 2 * (x * z - w * y);
  const r21 = 2 * (y * z + w * x);
  const r22 = 1 - 2 * (x * x + y * y);
  const rad2deg = 180 / Math.PI;
  const beta = Math.asin(Math.max(-1, Math.min(1, r21))) * rad2deg;
  const alpha = Math.atan2(-r01, r11) * rad2deg;
  const gamma = Math.atan2(-r20, r22) * rad2deg;
  return { alpha, beta, gamma, _check: r00 + r02 + r10 };
}
function testQuatMul(a, b) {
  return {
    w: a.w * b.w - a.x * b.x - a.y * b.y - a.z * b.z,
    x: a.w * b.x + a.x * b.w + a.y * b.z - a.z * b.y,
    y: a.w * b.y - a.x * b.z + a.y * b.w + a.z * b.x,
    z: a.w * b.z + a.x * b.y - a.y * b.x + a.z * b.w,
  };
}
function testQuatAxis(ax, ay, az, deg) {
  const h = (deg * Math.PI / 180) * 0.5;
  const s = Math.sin(h);
  return { w: Math.cos(h), x: ax * s, y: ay * s, z: az * s };
}

test('フェーズ15 3D クォータニオンジャイロ: 扉ひねり・ハンドル回し無視・全4向き符号一致・ソフトリセンター・alpha=null フォールバック', () => {
  const { ui } = createUiHarness();
  assert.equal(ui.VIEW_PAPER_ZOOM, 6);
  assert.equal(hostGyro.GYRO_DEADZONE_DEG, 0.6);
  assert.equal(hostGyro.GYRO_CLAMP_DEG, 5.0);
  assert.ok(Math.abs(hostGyro.GYRO_CLAMP_RAD - (5 * Math.PI / 180)) < 1e-9);
  assert.equal(hostGyro.GYRO_YAW_CLAMP_DEG, 3.0);
  assert.ok(Math.abs(hostGyro.GYRO_YAW_CLAMP_RAD - (3 * Math.PI / 180)) < 1e-9);
  assert.equal(hostGyro.GYRO_RECENTER_PITCH_DEG, 12.0);
  assert.equal(hostGyro.GYRO_RECENTER_YAW_DEG, 6.0);

  // 1. 初回基準姿勢のゼロ合わせ
  const first = hostGyro.computeGyroTiltQuat(15, 25, -10, 0, null);
  assert.equal(first.pitchRad, 0);
  assert.equal(first.yawRad, 0);
  assert.equal(first.recentered, false);
  assert.ok(first.baseQuat && Number.isFinite(first.baseQuat.w));

  // 2. 横向き iPad（screenAngle=90°）60° 立て持ちでの「扉ひねり」（alpha 変化）が正しく正符号で反応する
  const base90 = hostGyro.computeGyroTiltQuat(0, 0, -60, 90, null).baseQuat;
  const door90 = hostGyro.computeGyroTiltQuat(3, 0, -60, 90, base90);
  assert.ok(Math.abs(door90.rawPitchDeg) < 0.05, '横ひねりで縦ピッチに漏れない: ' + door90.rawPitchDeg);
  assert.ok(Math.abs(door90.rawYawDeg - (3 * Math.sin(Math.PI / 3))) < 0.05, '60°立て持ちのalpha +3°が約+2.60°の扉ひねりへ投影される');
  assert.ok(door90.yawDeg > 1.9 && door90.yawDeg < 2.1, '左辺手前・右辺奥ひねりで正符号（右側面が見える）');
  assert.equal(door90.pitchDeg, 0);

  // 3. 横向き iPad 60° 立て持ちで純粋な「ハンドル回し」（画面法線 Z_scr 回り 25°）をしてもピッチ・ヨーとも完全 0
  const qScrBase90 = hostGyro.deviceOrientationToScreenQuat(0, 0, -60, 90);
  const qScrWheel = testQuatMul(qScrBase90, testQuatAxis(0, 0, 1, 25));
  const qDevWheel = testQuatMul(qScrWheel, testQuatAxis(0, 0, 1, 90)); // screenAngle=90° の逆補正
  const eWheel = quatToW3cEulerDeg(qDevWheel);
  const wheelRes = hostGyro.computeGyroTiltQuat(eWheel.alpha, eWheel.beta, eWheel.gamma, 90, base90);
  assert.ok(Math.abs(wheelRes.rawPitchDeg) < 0.05, 'ハンドル回しで縦ピッチ0: ' + wheelRes.rawPitchDeg);
  assert.ok(Math.abs(wheelRes.rawYawDeg) < 0.05, 'ハンドル回しで横ヨー0: ' + wheelRes.rawYawDeg);
  assert.equal(wheelRes.pitchDeg, 0);
  assert.equal(wheelRes.yawDeg, 0);
  assert.ok(Math.abs(wheelRes.rawRollDeg - 25) < 0.2, 'ハンドル回し成分は rawRollDeg へ分離される');

  // 4. 右 twist 分解の物理不変量：
  //    (a) 扉ひねり +2.5° の状態からハンドル回し +25° を加えても pitch=0, yaw=+1.9° を厳密保持
  const qScrDoorWheel = testQuatMul(testQuatMul(qScrBase90, testQuatAxis(0, 1, 0, 2.5)), testQuatAxis(0, 0, 1, 25));
  const qDevDoorWheel = testQuatMul(qScrDoorWheel, testQuatAxis(0, 0, 1, 90));
  const eDoorWheel = quatToW3cEulerDeg(qDevDoorWheel);
  const doorWheelRes = hostGyro.computeGyroTiltQuat(eDoorWheel.alpha, eDoorWheel.beta, eDoorWheel.gamma, 90, base90);
  assert.ok(Math.abs(doorWheelRes.rawPitchDeg) < 0.05, '扉ひねり後のハンドル回しで縦へ漏れない: ' + doorWheelRes.rawPitchDeg);
  assert.ok(Math.abs(doorWheelRes.rawYawDeg - 2.5) < 0.05, '扉ひねり後のハンドル回しでも扉ひねり角が不変: ' + doorWheelRes.rawYawDeg);
  assert.equal(doorWheelRes.pitchDeg, 0);
  assert.ok(Math.abs(doorWheelRes.yawDeg - 1.9) < 0.06);

  //    (b) 縦ピッチ +6° / +10°・斜め (+5°/+2°) 傾き状態から画面法線 Z_scr 回り +30° ハンドル回しを行っても
  //        全 4 向き（0/90/180/270°）× 平置き(0°)/45°/60° の全組み合わせで pitch / yaw 漏れが 0.05° 未満
  const holdConfigs = [
    { name: '平置き0°', byAng: { 0: [0, 0, 0], 90: [0, 0, 0], 180: [0, 0, 0], 270: [0, 0, 0] } },
    { name: '45°持ち', byAng: { 0: [0, 45, 0], 90: [0, 0, -45], 180: [0, -45, 0], 270: [0, 0, 45] } },
    { name: '60°持ち', byAng: { 0: [0, 60, 0], 90: [0, 0, -60], 180: [0, -60, 0], 270: [0, 0, 60] } },
  ];
  const tiltCases = [
    { label: '縦+6°', qTilt: testQuatAxis(1, 0, 0, 6) },
    { label: '縦+10°', qTilt: testQuatAxis(1, 0, 0, 10) },
    { label: '斜め+5°/+2°', qTilt: testQuatMul(testQuatAxis(1, 0, 0, 5), testQuatAxis(0, 1, 0, 2)) },
  ];
  for (const hc of holdConfigs) {
    for (const ang of [0, 90, 180, 270]) {
      const [ba, bb, bg] = hc.byAng[ang];
      const qBase = hostGyro.deviceOrientationToScreenQuat(ba, bb, bg, ang);
      for (const tc of tiltCases) {
        // ハンドル回し前（基準傾きのみ）
        const qTiltedScr = testQuatMul(qBase, tc.qTilt);
        const qTiltedDev = testQuatMul(qTiltedScr, testQuatAxis(0, 0, 1, ang));
        const eTilted = quatToW3cEulerDeg(qTiltedDev);
        const before = hostGyro.computeGyroTiltQuat(eTilted.alpha, eTilted.beta, eTilted.gamma, ang, qBase);

        // 傾いた姿勢から画面法線 Z_scr 回り +30° の純粋ハンドル回しを追加
        const qTwistedScr = testQuatMul(qTiltedScr, testQuatAxis(0, 0, 1, 30));
        const qTwistedDev = testQuatMul(qTwistedScr, testQuatAxis(0, 0, 1, ang));
        const eTwisted = quatToW3cEulerDeg(qTwistedDev);
        const after = hostGyro.computeGyroTiltQuat(eTwisted.alpha, eTwisted.beta, eTwisted.gamma, ang, qBase);

        assert.ok(
          Math.abs(after.rawPitchDeg - before.rawPitchDeg) < 0.05,
          `右twist不変(pitch) ${hc.name} ang=${ang} ${tc.label}: before=${before.rawPitchDeg} after=${after.rawPitchDeg}`,
        );
        assert.ok(
          Math.abs(after.rawYawDeg - before.rawYawDeg) < 0.05,
          `右twist不変(yaw) ${hc.name} ang=${ang} ${tc.label}: before=${before.rawYawDeg} after=${after.rawYawDeg}`,
        );
      }
    }
  }

  // 5. 全 4 向き（0° / 90° / 180° / 270°）60° 立て持ちで、縦ピッチ・横扉ひねりとも符号・大きさが完全一致
  const poses60 = [
    { ang: 0, base: [0, 60, 0], pitchUp: [0, 63, 0], yawDoor: [3, 60, 0] },
    { ang: 90, base: [0, 0, -60], pitchUp: [0, 0, -63], yawDoor: [3, 0, -60] },
    { ang: 180, base: [0, -60, 0], pitchUp: [0, -63, 0], yawDoor: [3, -60, 0] },
    { ang: 270, base: [0, 0, 60], pitchUp: [0, 0, 63], yawDoor: [3, 0, 60] },
  ];
  for (const p of poses60) {
    const bq = hostGyro.computeGyroTiltQuat(p.base[0], p.base[1], p.base[2], p.ang, null).baseQuat;
    const up = hostGyro.computeGyroTiltQuat(p.pitchUp[0], p.pitchUp[1], p.pitchUp[2], p.ang, bq);
    assert.ok(Math.abs(up.rawPitchDeg - 3.0) < 0.05, `向き${p.ang}°の縦ピッチ+3°: ${up.rawPitchDeg}`);
    assert.ok(Math.abs(up.rawYawDeg) < 0.05, `向き${p.ang}°の縦ピッチで横漏れゼロ`);
    assert.ok(Math.abs(up.pitchDeg - 2.4) < 0.05);

    const dr = hostGyro.computeGyroTiltQuat(p.yawDoor[0], p.yawDoor[1], p.yawDoor[2], p.ang, bq);
    assert.ok(Math.abs(dr.rawPitchDeg) < 0.05, `向き${p.ang}°の扉ひねりで縦漏れゼロ`);
    assert.ok(Math.abs(dr.rawYawDeg - (3 * Math.sin(Math.PI / 3))) < 0.05, `向き${p.ang}°の扉ひねり符号・大きさ一致`);
  }

  // 6. デッドゾーン（±0.6°）・クランプ（縦 ±5° / 横 ±3°）
  const base0 = hostGyro.computeGyroTiltQuat(0, 25, 0, 0, null).baseQuat;
  assert.equal(hostGyro.computeGyroTiltQuat(0, 25.5, 0, 0, base0).pitchRad, 0);
  assert.equal(hostGyro.computeGyroTiltQuat(0, 25, 0.5, 0, base0).yawRad, 0);
  assert.equal(hostGyro.computeGyroTiltQuat(0, 35, 0, 0, base0).pitchDeg, 5);
  assert.equal(hostGyro.computeGyroTiltQuat(0, 15, 0, 0, base0).pitchDeg, -5);
  assert.equal(hostGyro.computeGyroTiltQuat(0, 25, 10, 0, base0).yawDeg, 3);
  assert.equal(hostGyro.computeGyroTiltQuat(0, 25, -10, 0, base0).yawDeg, -3);

  // 7. ソフトリセンター：余裕帯内（横±6°/縦±12°）は基準不変、超過時だけ基準追従して逆戻しに即反応
  const inside = hostGyro.computeGyroTiltQuat(0, 34, 4, 0, base0); // pitch +9° <= 12°, yaw +4° <= 6°
  assert.equal(inside.recentered, false);
  assert.deepEqual(inside.baseQuat, base0);
  // 体の向きを大きく変えて横 +20° → 余裕帯(+6°)超過でソフトリセンター
  const turned = hostGyro.computeGyroTiltQuat(0, 25, 20, 0, base0);
  assert.equal(turned.recentered, true);
  assert.equal(turned.yawDeg, 3);
  // 同じ姿勢で静止し続ければ次は余裕帯境界（+6°）で recentered=false（動かずスリープ維持）
  const held = hostGyro.computeGyroTiltQuat(0, 25, 20, 0, turned.baseQuat);
  assert.equal(held.recentered, false);
  assert.ok(Math.abs(held.rawYawDeg - 6.0) < 0.05);
  // そこから逆方向へ 5° 戻す（gamma=15°）と rawYawDeg=+1° になり即座に端張り付き解除
  const back = hostGyro.computeGyroTiltQuat(0, 25, 15, 0, held.baseQuat);
  assert.equal(back.recentered, false);
  assert.ok(back.yawDeg > 0 && back.yawDeg < 1.0, '逆方向へ戻すと即座にクランプから外れる: ' + back.yawDeg);

  // 8. alpha === null / undefined / NaN 環境でも安全に alpha=0 フォールバックし NaN/Inf を出さない
  const nullBase = hostGyro.computeGyroTiltQuat(null, 20, 0, 0, null).baseQuat;
  const nullTilt = hostGyro.computeGyroTiltQuat(null, 23, 2, 0, nullBase);
  assert.ok(Number.isFinite(nullTilt.pitchRad) && Number.isFinite(nullTilt.yawRad));
  assert.ok(Math.abs(nullTilt.pitchDeg - 2.4) < 0.05);
  assert.ok(Math.abs(nullTilt.yawDeg - 1.4) < 0.05);
  const bad = hostGyro.computeGyroTiltQuat(undefined, NaN, Infinity, 90, null);
  assert.ok(Number.isFinite(bad.pitchRad) && Number.isFinite(bad.yawRad));
});

test('フェーズ12 static contract: ジャイロはスイッチ UI なし・iPadOS はスタート時 1 回要求・reduced-motion 自動抑止', () => {
  for (const html of [TEMPLATE_HTML, BUILT_HTML]) {
    // スイッチ不要：ジャイロ用トグル UI を一切置かない
    assert.doesNotMatch(html, /id="[^"]*gyro[^"]*"/i, 'ジャイロ用トグル UI は不要');
    assert.doesNotMatch(html, /<input[^>]*gyro/i);
    assert.match(html, /hostGyro\.createGyroBridge\(\{/);
    assert.match(html, /autoEnableGyroTilt\(\);/);
    assert.match(html, /function requestGyroTiltPermission\(\) \{ return gyroBridge\.requestPermission\(\); \}/);
    // #btn-start と #btn-start-course のクリックハンドラ直下（同期イベント内）で要求
    assert.match(html, /btnStart\?\.addEventListener\('click', \(\) => \{ requestGyroTiltPermission\(\);/);
    assert.match(html, /if \(btn\.id === 'btn-start-course'\) \{[\s\S]*?requestGyroTiltPermission\(\);[\s\S]*?startPractice\(/);
    // WASM エクスポート（新2関数）と view/%7 対応
    assert.match(html, /app_set_gyro_tilt/);
    assert.match(html, /app_set_peek/);
  }
  // 共通ホスト展開済み BUILT_HTML 内のジャイロ実装契約（リスナー登録・reduced-motion 自動抑止・1 セッション 1 回同期要求）
  assert.match(BUILT_HTML, /win\.addEventListener\('deviceorientation', onDeviceOrientation, \{ passive: true \}\)/);
  assert.match(BUILT_HTML, /prefers-reduced-motion: reduce/);
  assert.match(BUILT_HTML, /function onDeviceOrientation\(e\) \{[\s\S]*?if \(isReducedMotionPreferred\(\)\) \{/);
  assert.match(BUILT_HTML, /function attachEvent\(\) \{[\s\S]*?if \(isReducedMotionPreferred\(\)\) return false;/);
  assert.match(BUILT_HTML, /if \(gyroPermissionAttempted\) return;/);
  assert.match(BUILT_HTML, /gyroPermissionAttempted = true;/);
  assert.match(BUILT_HTML, /win\.DeviceOrientationEvent\.requestPermission\(\)/);
  const wasmEntry = fs.readFileSync(path.join(ROOT, 'site-src', 'app19', 'wasm', 'src', 'wasm_entry.blood'), 'utf8');
  assert.match(wasmEntry, /@export\("app_set_gyro_tilt"\)\s*\npub fn app_set_gyro_tilt\(handle: u32, pitch: f32\)/);
  assert.match(wasmEntry, /@export\("app_set_peek"\)\s*\npub fn app_set_peek\(handle: u32, x: f32, y: f32\)/);
  const appB = fs.readFileSync(path.join(ROOT, 'site-src', 'app19', 'core', 'src', 'app.blood'), 'utf8');
  assert.match(appB, /let next: u32 = mode % 7/);
  assert.match(appB, /pub fn app_set_gyro_tilt\(mut s: AppState, pitch: f32\)/);
  assert.match(appB, /pub fn app_set_peek\(mut s: AppState, x: f32, y: f32\)/);
  assert.match(appB, /pub fn app_is_phys_busy\(s: AppState\) -> bool/);
  assert.match(appB, /m\.peek_tx - m\.peek_x/);
  const physB = fs.readFileSync(path.join(ROOT, 'site-src', 'app19', 'core', 'src', 'physics.blood'), 'utf8');
  assert.match(physB, /pub gyro_pitch: f32/);
  assert.match(physB, /pub peek_tx: f32/);
  assert.match(physB, /m\.view_mode == 6 \|\| m\.prev_view == 6/);
  assert.match(physB, /m\.view_mode == 5 \|\| m\.prev_view == 5/);
  const rendB = fs.readFileSync(path.join(ROOT, 'site-src', 'app19', 'core', 'src', 'renderer.blood'), 'utf8');
  assert.match(rendB, /} else if mode == 6 \{/);
  assert.match(rendB, /24\.4 \* dist_scale, 16\.8 \* dist_scale/);
  assert.match(rendB, /std\.f32\.sin\(s \* std\.f32\.PI\)/);
  assert.match(rendB, /m\.gyro_pitch/);
  assert.match(rendB, /m\.peek_x/);
  assert.doesNotMatch(rendB, /cam_px|cam_py/);
});

test('フェーズ13〜15 static contract: 3D クォータニオンジャイロ・rAF合流・ヒステリシス・app_set_gyro_tilt_xy（1引数後方互換維持）', () => {
  // クォータニオン定数・計算・ヒステリシス・reduced-motion・実センサー計測カウンタは共通ホスト展開済み BUILT_HTML に存在
  assert.match(BUILT_HTML, /const GYRO_YAW_CLAMP_DEG = 3\.0;/);
  assert.match(BUILT_HTML, /const GYRO_YAW_CLAMP_RAD = GYRO_YAW_CLAMP_DEG \* Math\.PI \/ 180;/);
  assert.match(BUILT_HTML, /function deviceOrientationToScreenQuat\(alpha, beta, gamma, screenAngle\) \{/);
  assert.match(BUILT_HTML, /function computeGyroTiltQuat\(alpha, beta, gamma, screenAngle, baseQuat, deadzoneDeg\) \{/);
  assert.match(BUILT_HTML, /function shouldSendGyroTilt\(pitchRad, yawRad, lastPitchRad, lastYawRad, isSleeping\) \{/);
  assert.match(BUILT_HTML, /let gyroBaseQuat = null;/);
  assert.match(BUILT_HTML, /let pendingGyroEvent = null;/);
  assert.match(BUILT_HTML, /let gyroLastSentYawRad = 0;/);
  assert.match(BUILT_HTML, /let reducedMotionMql = null;/);
  assert.match(BUILT_HTML, /let gyroRealEvents = 0;/);
  assert.match(BUILT_HTML, /gyroRealEvents\+\+;/);
  assert.match(BUILT_HTML, /let gyroRealLastBeta = null;/);
  assert.match(BUILT_HTML, /let gyroRealLastGamma = null;/);
  for (const html of [TEMPLATE_HTML, BUILT_HTML]) {
    assert.match(html, /gyroBridge\.resetBase\(\);/);
    assert.match(html, /screen\.orientation\?\.addEventListener\?\.\('change',/);
    assert.match(html, /function flushPendingGyro\(\) \{ return gyroBridge\.flushPending\(\); \}/);
    assert.match(html, /flushPendingMove\(\);\s*\n\s*flushPendingGyro\(\);/);
    // 後方互換：1 引数 API へのフォールバックを残す
    assert.match(html, /wasmExports\.app_set_gyro_tilt_xy\(appHandle, pitchRad, yawRad\)/);
    assert.match(html, /wasmExports\?\.app_set_gyro_tilt\?\.\(appHandle, pitchRad\)/);
    // ジャイロ用トグル UI は追加しない（既存契約厳守）
    assert.doesNotMatch(html, /id="[^"]*gyro[^"]*"/i);
  }
  const wasmEntry = fs.readFileSync(path.join(ROOT, 'site-src', 'app19', 'wasm', 'src', 'wasm_entry.blood'), 'utf8');
  assert.match(wasmEntry, /@export\("app_set_gyro_tilt"\)\s*\npub fn app_set_gyro_tilt\(handle: u32, pitch: f32\)/);
  assert.match(wasmEntry, /@export\("app_set_gyro_tilt_xy"\)\s*\npub fn app_set_gyro_tilt_xy\(handle: u32, pitch: f32, yaw: f32\)/);

  const appB = fs.readFileSync(path.join(ROOT, 'site-src', 'app19', 'core', 'src', 'app.blood'), 'utf8');
  assert.match(appB, /pub fn app_set_gyro_tilt_xy\(mut s: AppState, pitch: f32, yaw: f32\)/);
  assert.match(appB, /-0\.08, 0\.08\)/);
  assert.match(appB, /pub fn app_is_phys_busy\(s: AppState\) -> bool/);
  // ジャイロ残差を app_is_busy に含めない（30fps 省電力・スリープ阻害防止）
  const busySlice = appB.slice(appB.indexOf('pub fn app_is_busy('), appB.indexOf('priv fn emit_paper_ratchet('));
  assert.doesNotMatch(busySlice, /gyro_pitch|gyro_yaw/);

  const physB = fs.readFileSync(path.join(ROOT, 'site-src', 'app19', 'core', 'src', 'physics.blood'), 'utf8');
  assert.match(physB, /pub gyro_yaw: f32/);
  assert.match(physB, /pub gyro_yaw_target: f32/);
  assert.match(physB, /gyro_yaw: 0\.0,/);
  assert.match(physB, /gyro_yaw_target: 0\.0,/);
  assert.match(physB, /let phys_moving: bool = moving[\s\S]*?let gyd: f32 = m\.gyro_yaw_target - m\.gyro_yaw/);

  const rendB = fs.readFileSync(path.join(ROOT, 'site-src', 'app19', 'core', 'src', 'renderer.blood'), 'utf8');
  assert.match(rendB, /std\.f32\.clamp\(m\.gyro_yaw, -0\.055, 0\.055\)/);
  assert.match(rendB, /std\.f32\.clamp\(yaw_ang \+ std\.f32\.clamp\(m\.peek_x, -1\.0, 1\.0\) \* 0\.26, -0\.32, 0\.32\)/);
  assert.match(rendB, /std\.f32\.clamp\(m\.gyro_pitch, -0\.087, 0\.087\)/);
  assert.match(rendB, /else if idle_mode \{\s*false\s*\}/);
  assert.doesNotMatch(rendB, /cam_px|cam_py/);
});

test('フェーズ12 判定ロジック: 待機中虫眼鏡誤爆防止・紙ズーム遷移・紙ズーム中検索・覗き込み練習中無効化', () => {
  const { ui } = createUiHarness();
  const V6 = ui.VIEW_PAPER_ZOOM;
  assert.equal(V6, 6);
  // canSearchPaperIcon: 練習中 or 紙ズーム中のみ true
  assert.equal(ui.canSearchPaperIcon({ isPracticing: false, viewMode: 0 }), false);
  assert.equal(ui.canSearchPaperIcon({ isPracticing: false, viewMode: V6 }), true);
  assert.equal(ui.canSearchPaperIcon({ isPracticing: true, viewMode: 5 }), true);
  assert.equal(ui.canSearchPaperIcon({}), false);
  // 既存 resolvePaperTapAction の契約は不変
  assert.equal(ui.resolvePaperTapAction(false, { word: 'still' }, false), 'search');
  assert.equal(ui.resolvePaperTapAction(false, null, false), 'key');
  assert.equal(ui.resolvePaperTapAction(true, { word: 'still' }, false), 'none');
  // 待機通常アングル：虫眼鏡ヒットでも検索せず必ず紙ズーム開始
  assert.equal(ui.resolvePaperSurfaceTap({ isPracticing: false, viewMode: 0, hitIcon: true, dragging: false, cancelled: false }), 'enter_zoom');
  assert.equal(ui.resolvePaperSurfaceTap({ isPracticing: false, viewMode: 0, hitIcon: false, dragging: false, cancelled: false }), 'enter_zoom');
  // 待機の紙ドラッグ（閾値超え）はタップ判定しない（従来どおり物理スクロール）
  assert.equal(ui.resolvePaperSurfaceTap({ isPracticing: false, viewMode: 0, hitIcon: true, dragging: true, cancelled: false }), 'none');
  // 紙ズーム中：虫眼鏡タップのみ検索、それ以外は何もしない
  assert.equal(ui.resolvePaperSurfaceTap({ isPracticing: false, viewMode: V6, hitIcon: true, dragging: false, cancelled: false }), 'search');
  assert.equal(ui.resolvePaperSurfaceTap({ isPracticing: false, viewMode: V6, hitIcon: false, dragging: false, cancelled: false }), 'none');
  // 練習中（view 5）は従来どおり虫眼鏡検索・それ以外はキー
  assert.equal(ui.resolvePaperSurfaceTap({ isPracticing: true, viewMode: 5, hitIcon: true, dragging: false, cancelled: false }), 'search');
  assert.equal(ui.resolvePaperSurfaceTap({ isPracticing: true, viewMode: 5, hitIcon: false, dragging: false, cancelled: false }), 'key');
  // キャンセルは常に none
  assert.equal(ui.resolvePaperSurfaceTap({ isPracticing: false, viewMode: V6, hitIcon: true, dragging: false, cancelled: true }), 'none');
  // 覗き込みドラッグ許可：待機のみ true、練習中・紙ズーム中・シート表示中は false
  assert.equal(ui.isPeekDragAllowed({ isPracticing: false, viewMode: 0, anySheetOpen: false }), true);
  assert.equal(ui.isPeekDragAllowed({ isPracticing: false, viewMode: 3, anySheetOpen: false }), true);
  assert.equal(ui.isPeekDragAllowed({ isPracticing: true, viewMode: 0, anySheetOpen: false }), false);
  assert.equal(ui.isPeekDragAllowed({ isPracticing: false, viewMode: V6, anySheetOpen: false }), false);
  assert.equal(ui.isPeekDragAllowed({ isPracticing: false, viewMode: 0, anySheetOpen: true }), false);
  assert.equal(ui.isPeekDragAllowed({}), true);
});

test('フェーズ12 static contract: 紙ズーム閲覧モード（視点6）・戻る3経路・待機覗き込み・ホバーカーソル', () => {
  for (const html of [TEMPLATE_HTML, BUILT_HTML]) {
    // 視点6：定義・VIEW_NAMES・?view=・__appTest.setView(%7)
    assert.match(html, /const VIEW_PAPER_ZOOM = 6;/);
    assert.match(html, /'視点: 紙ズーム'/);
    assert.match(html, /Math\.min\(6, parseInt\(urlView, 10\)/);
    assert.match(html, /viewMode = \(\(Math\.trunc\(Number\(v\) \|\| 0\) % 7\) \+ 7\) % 7;/);
    // 既存の視点ボタン巡回（nextIdleViewMode）に 6 を入れない
    assert.match(html, /const cycle = isSimple \? \[0, 1, 2, 4\] : \[0, 1, 2, 3, 4\];/);
    // enterPaperZoom / exitPaperZoom の契約
    const enterBody = /function enterPaperZoom\(\) \{([\s\S]*?)\n  \}/.exec(html);
    assert.ok(enterBody, 'enterPaperZoom 定義');
    assert.match(enterBody[1], /resetPeekTilt\(\);/);
    assert.match(enterBody[1], /viewMode = VIEW_PAPER_ZOOM;/);
    assert.match(enterBody[1], /wasmExports\?\.app_set_view\?\.\(appHandle, VIEW_PAPER_ZOOM\);/);
    assert.match(enterBody[1], /document\.body\.classList\.add\('is-paper-zoom'\);/);
    const exitBody = /function exitPaperZoom\(\) \{([\s\S]*?)\n  \}/.exec(html);
    assert.ok(exitBody, 'exitPaperZoom 定義');
    assert.match(exitBody[1], /viewMode = idleViewMode;/);
    assert.match(exitBody[1], /document\.body\.classList\.remove\('is-paper-zoom'\);/);
    assert.match(exitBody[1], /wasmExports\?\.app_set_view\?\.\(appHandle, idleViewMode\);/);
    // 戻る3経路：①紙外タップ ②右上「戻る ×」ボタン ③PC Esc（シート非表示時）
    assert.match(html, /id="btn-paper-zoom-exit"[^>]*>戻る ×<\/button>/);
    assert.match(html, /body\.is-paper-zoom #btn-paper-zoom-exit \{ display: inline-flex; \}/);
    assert.match(html, /body\.is-paper-zoom \.corner-bar \{/);
    assert.match(html, /body\.is-paper-zoom \.corner-bar-top \{/);
    assert.match(html, /btnPaperZoomExit\?\.addEventListener\('click', \(\) => \{ markUserInput\(\); exitPaperZoom\(\); blurNonEditableFocus\(\); \}\);/);
    assert.match(html, /function finishZoomDeskTap\(e, cancelled\) \{[\s\S]*?if \(!isPaperDragExceeded\(dx, dy, d\.pointerType\)\) exitPaperZoom\(\);/);
    assert.match(html, /if \(isEsc && !anySheetOpen\(\) && viewMode === VIEW_PAPER_ZOOM\) \{ exitPaperZoom\(\); return; \}/);
    // 紙タップ判定：finishPaperDrag は resolvePaperSurfaceTap を使い enter_zoom で紙ズームへ
    const finishBody = /function finishPaperDrag\(e, cancelled\) \{([\s\S]*?)\n  \}/.exec(html);
    assert.ok(finishBody, 'finishPaperDrag 定義');
    assert.match(finishBody[1], /resolvePaperSurfaceTap\(\{/);
    assert.match(finishBody[1], /isPracticing,/);
    assert.match(finishBody[1], /viewMode,/);
    assert.match(finishBody[1], /if \(action === 'enter_zoom'\) \{[\s\S]*?enterPaperZoom\(\);/);
    // 待機通常アングルのホバーカーソルは zoom-in（虫眼鏡検索誤ホバーを出さない）
    assert.match(html, /else if \(overPaper\) cursor = 'zoom-in';/);
    // 覗き込みドラッグ：pointerdown 候補生成は isPeekDragAllowed ガード、flushPendingMove も同じガード
    const downBody = /canvas\.addEventListener\('pointerdown', \(e\) => \{([\s\S]*?)\n  \}\);/.exec(html);
    assert.ok(downBody, 'pointerdown 定義');
    assert.match(downBody[1], /isPeekDragAllowed\(\{ isPracticing, viewMode, anySheetOpen: wasOpen \}\)/);
    assert.doesNotMatch(downBody[1], /wakeLoop\(true\)/);
    const flushBody = /function flushPendingMove\(\) \{([\s\S]*?)\n  \}/.exec(html);
    assert.ok(flushBody, 'flushPendingMove 定義');
    assert.match(flushBody[1], /isPeekDragAllowed\(\{ isPracticing, viewMode, anySheetOpen: anySheetOpen\(\) \}\)/);
    assert.match(flushBody[1], /sendPeekTilt\(pdx \/ spanX, pdy \/ spanY\);/);
    // 復帰：resetPeekTilt（app_set_peek(...,0,0)）を finishPeekDrag・closeAllSheets・紙ズーム開始が呼ぶ
    const resetBody = /function resetPeekTilt\(\) \{([\s\S]*?)\n  \}/.exec(html);
    assert.ok(resetBody, 'resetPeekTilt 定義');
    assert.match(resetBody[1], /app_set_peek\?\.\(appHandle, 0, 0\)/);
    assert.match(html, /function closeAllSheets\(\) \{[\s\S]*?resetPeekTilt\(\);[\s\S]*?wakeLoop\(true\);/);
    const peekEnd = /function finishPeekDrag\(e, cancelled\) \{([\s\S]*?)\n  \}/.exec(html);
    assert.ok(peekEnd, 'finishPeekDrag 定義');
    assert.match(peekEnd[1], /resetPeekTilt\(\);/);
    // ドラッグ閾値超えは誤タップとしてキー／小物クリックを発火させない
    assert.match(peekEnd[1], /if \(cancelled \|\| d\.dragging\) return true;[\s\S]*?app_pointer\?\.\(appHandle, 1/);
    // pointerup/cancel は zoomDeskTap・peekDrag・paperDrag を順に確定
    assert.match(html, /canvas\.addEventListener\('pointerup', \(e\) => \{ finishZoomDeskTap\(e, false\); finishPeekDrag\(e, false\); finishPaperDrag\(e, false\); \}\);/);
  }
});

// ===== フェーズ13：クライアント側 旧ID→新ID 移行 =====

test('フェーズ13 クライアント側 旧ID→新ID 移行: canonicalize / removed / 衝突マージ / 冪等性', () => {
  const h = createUiHarness();
  const ui = h.ui;
  const mig = ui.WORD_ID_MIGRATION;

  // 0. ビルド済み HTML には実データの移行表がインライン埋め込みされている
  assert.equal(mig.version, 1);
  assert.equal(mig.map['e5:pants:noun'], 'e4:pants:noun');
  assert.equal(mig.removed.length, 14);

  // 1. canonicalizeWordId: 旧IDは新IDへ、対象外はそのまま
  assert.equal(ui.canonicalizeWordId('e5:pants:noun', mig), 'e4:pants:noun');
  assert.equal(ui.canonicalizeWordId('e5:trousers:noun', mig), 'e4:pants:noun');
  assert.equal(ui.canonicalizeWordId('e4:one:other', mig), 'e5:one:other');
  assert.equal(ui.canonicalizeWordId('e5:apple:noun', mig), 'e5:apple:noun');
  assert.equal(ui.canonicalizeWordId('', mig), '');
  assert.equal(ui.canonicalizeWordId(null, mig), '');

  // 2. isRemovedWordId: removed の旧IDだけ true
  assert.equal(ui.isRemovedWordId('e5:smith:noun', mig), true);
  assert.equal(ui.isRemovedWordId('e5:cd:noun', mig), true);
  assert.equal(ui.isRemovedWordId('e5:apple:noun', mig), false);
  assert.equal(ui.isRemovedWordId('', mig), false);

  // 3. mergeTwoWordStats: lastAt が新しい方の status/streak/weakClear/avgMs/lastAt ＋ attempts/correct/wrong は max
  const merged = ui.mergeTwoWordStats(
    { status: 'learning', streak: 2, weakClear: 1, attempts: 4, correct: 3, wrong: 1, avgMs: 900, lastAt: 1000 },
    { status: 'weak', streak: 0, weakClear: 0, attempts: 6, correct: 3, wrong: 3, avgMs: 1200, lastAt: 2000 },
  );
  assert.deepEqual(JSON.parse(JSON.stringify(merged)), {
    status: 'weak', streak: 0, weakClear: 0, attempts: 6, correct: 3, wrong: 3, avgMs: 1200, lastAt: 2000,
  });
  // lastAt 同値なら attempts が大きい方が勝者（db.php と同一規則）
  const tie = ui.mergeTwoWordStats(
    { status: 'learning', streak: 1, weakClear: 0, attempts: 2, correct: 2, wrong: 0, avgMs: 800, lastAt: 5000 },
    { status: 'mastered', streak: 3, weakClear: 0, attempts: 5, correct: 5, wrong: 0, avgMs: 700, lastAt: 5000 },
  );
  assert.equal(tie.status, 'mastered');
  assert.equal(tie.attempts, 5);
  assert.equal(tie.avgMs, 700);

  // 4. migrateStatsMap: map 変換・衝突マージ（e5:pants + e5:trousers → e4:pants）・removed 14 件除外
  const rawStats = {
    'e5:pants:noun': { status: 'learning', streak: 1, weakClear: 0, attempts: 2, correct: 2, wrong: 0, avgMs: 800, lastAt: 1000 },
    'e5:trousers:noun': { status: 'weak', streak: 0, weakClear: 0, attempts: 3, correct: 1, wrong: 2, avgMs: 1500, lastAt: 3000 },
    'e5:telephone:noun': { status: 'mastered', streak: 3, weakClear: 0, attempts: 5, correct: 5, wrong: 0, avgMs: 600, lastAt: 4000 },
    'e5:smith:noun': { status: 'weak', streak: 0, weakClear: 0, attempts: 1, correct: 0, wrong: 1, avgMs: 900, lastAt: 500 },
    'e2:fax:verb': { status: 'learning', streak: 1, weakClear: 0, attempts: 1, correct: 1, wrong: 0, avgMs: 900, lastAt: 100 },
    'e5:apple:noun': { status: 'learning', streak: 1, weakClear: 0, attempts: 1, correct: 1, wrong: 0, avgMs: 900, lastAt: 700 },
  };
  const migrated = ui.migrateStatsMap(rawStats, mig);
  assert.deepEqual(Object.keys(migrated).sort(), ['e4:pants:noun', 'e5:apple:noun', 'e5:phone:noun']);
  assert.equal(migrated['e5:phone:noun'].status, 'mastered');
  assert.equal(migrated['e4:pants:noun'].status, 'weak'); // lastAt 3000 の trousers 側がベース
  assert.equal(migrated['e4:pants:noun'].attempts, 3); // max(2, 3)
  assert.equal(migrated['e4:pants:noun'].correct, 2); // max(2, 1)
  assert.equal(migrated['e4:pants:noun'].wrong, 2); // max(0, 2)
  assert.equal(migrated['e4:pants:noun'].lastAt, 3000);
  // 移行後のキーはすべて現行 ID のみ（旧ID・removed が残らない）
  for (const k of Object.keys(migrated)) {
    assert.equal(ui.canonicalizeWordId(k, mig), k, 'キーが正規化されていない: ' + k);
    assert.equal(ui.isRemovedWordId(k, mig), false, 'removed が残っている: ' + k);
  }
  // 5. 冪等性: 2 回適用しても同一結果
  const twice = ui.migrateStatsMap(migrated, mig);
  assert.deepEqual(twice, migrated);
  assert.deepEqual(ui.migrateStatsMap(ui.migrateStatsMap(rawStats, mig), mig), migrated);

  // 6. 空・不正入力でも安全
  assert.deepEqual(JSON.parse(JSON.stringify(ui.migrateStatsMap(null, mig))), {});
  assert.deepEqual(JSON.parse(JSON.stringify(ui.migrateStatsMap({}, mig))), {});
  assert.deepEqual(
    JSON.parse(JSON.stringify(ui.migrateStatsMap({ 'e5:apple:noun': { status: 'learning', attempts: 1, lastAt: 10 } }, { version: 1, map: {}, removed: [] }))),
    { 'e5:apple:noun': { status: 'learning', streak: 0, weakClear: 0, attempts: 1, correct: 0, wrong: 0, avgMs: 0, lastAt: 10 } },
  );
});

test('フェーズ13 旧ID移行: mergeStatsFromServer は双方を移行後にマージする（removed は除外・衝突は統合）', () => {
  const h = createUiHarness();
  const ui = h.ui;
  const localStats = {
    'e5:trousers:noun': { status: 'weak', streak: 0, weakClear: 0, attempts: 3, correct: 1, wrong: 2, avgMs: 1500, lastAt: 3000 },
    'e5:telephone:noun': { status: 'learning', streak: 1, weakClear: 0, attempts: 2, correct: 2, wrong: 0, avgMs: 900, lastAt: 2000 },
    'e5:apple:noun': { status: 'learning', streak: 1, weakClear: 0, attempts: 1, correct: 1, wrong: 0, avgMs: 800, lastAt: 5000 },
  };
  const serverStats = {
    'e5:pants:noun': { status: 'learning', streak: 2, weakClear: 0, attempts: 1, correct: 1, wrong: 0, avgMs: 1100, lastAt: 1000 },
    'e5:phone:noun': { status: 'mastered', streak: 3, weakClear: 0, attempts: 4, correct: 4, wrong: 0, avgMs: 700, lastAt: 6000 },
    'e5:smith:noun': { status: 'weak', streak: 0, weakClear: 0, attempts: 1, correct: 0, wrong: 1, avgMs: 900, lastAt: 100 },
    'e5:apple:noun': { status: 'learning', streak: 1, weakClear: 0, attempts: 1, correct: 1, wrong: 0, avgMs: 800, lastAt: 4000 },
  };
  const merged = ui.mergeStatsFromServer(localStats, serverStats);
  assert.deepEqual(Object.keys(merged).sort(), ['e4:pants:noun', 'e5:apple:noun', 'e5:phone:noun']);
  // 旧ローカル trousers と旧サーバー pants が新ID e4:pants:noun で衝突統合される
  assert.equal(merged['e4:pants:noun'].lastAt, 3000);
  assert.equal(merged['e4:pants:noun'].attempts, 3);
  // 4: phone はサーバーが新しい（lastAt 6000 > 2000）
  assert.equal(merged['e5:phone:noun'].status, 'mastered');
  // 5: apple はローカルが新しい（lastAt 5000 > 4000）
  assert.equal(merged['e5:apple:noun'].lastAt, 5000);
  // 6: removed はどちらからも消える
  assert.equal('e5:smith:noun' in merged, false);
});

test('フェーズ13 セッションスナップショット復元: 旧IDを新IDへ移行し removed は安全に除外する', () => {
  const h = createUiHarness();
  const ui = h.ui;
  const mig = ui.WORD_ID_MIGRATION;
  const snap = {
    version: 1,
    savedAt: 1000,
    isPracticing: true,
    quiz: {
      grade: '5', mode: 'normal', part: 0, pos: 'noun', count: 10,
      queue: [
        { id: 'e5:pants:noun', grade: '5', part: 13, en: 'trousers', ja: 'ズボン' },
        { id: 'e5:smith:noun', grade: '5', part: 20, en: 'smith', ja: '鍛冶屋' },
        { id: 'e5:trousers:noun', grade: '5', part: 14, en: 'trousers', ja: 'ズボン' },
        { id: 'e5:apple:noun', grade: '5', part: 1, en: 'apple', ja: 'リンゴ' },
      ],
      index: 2,
      finished: false,
    },
  };
  const migrated = ui.migrateSessionSnapshot(snap, mig);
  assert.deepEqual(Array.from(migrated.quiz.queue, (w) => w.id), ['e4:pants:noun', 'e4:pants:noun', 'e5:apple:noun']);
  assert.equal(migrated.quiz.index, 1); // 除外語の分だけ現在位置が詰まる
  // 元オブジェクトは破壊しない
  assert.equal(snap.quiz.queue.length, 4);
  // 全語が removed なら空キュー（= evaluateSessionSnapshot で復元不可になる）
  const allRemoved = ui.migrateSessionSnapshot({ version: 1, quiz: { queue: [{ id: 'e5:smith:noun' }], index: 0 } }, mig);
  assert.equal(allRemoved.quiz.queue.length, 0);
});

// ===== フェーズ13：おまかせ波乗り出題・基本/発展の分離 =====

function makeWaveEnv() {
  // ★1 相当の合成級: core=3パート×5語、extra=1パート×2語
  const words = [];
  for (let p = 1; p <= 3; p++) {
    for (let i = 0; i < 5; i++) {
      words.push({ id: `e5:p${p}w${i}:noun`, grade: '5', part: p, pos: 'noun', tier: 'core', en: `p${p}w${i}`, ja: `語${p}-${i}` });
    }
  }
  for (let i = 0; i < 2; i++) {
    words.push({ id: `e5:x${i}:noun`, grade: '5', part: 4, pos: 'noun', tier: 'extra', en: `x${i}`, ja: `発展${i}` });
  }
  const meta = { grade: '5', total: 17, parts: 4, coreCount: 15, coreParts: 3, extraCount: 2, extraParts: 1, partSizes: [5, 5, 5, 2] };
  return { meta, words };
}

test('フェーズ13 おまかせ波乗り出題: 初回は基本のみ・Part 1〜2 中心 → 習得が進むと次パートへ波及', () => {
  const h = createUiHarness();
  const ui = h.ui;
  const { meta, words } = makeWaveEnv();

  // 1. 初回 ★1 おまかせ: extra 0 語、Part 1〜2 からのみ（10問）
  const first = ui.buildQueuePure(
    { grade: '5', mode: 'normal', part: 0, count: 10 },
    { meta, words, stats: {}, shuffle: (a) => a },
  );
  assert.equal(first.length, 10);
  assert.ok(first.every((w) => w.tier !== 'extra'), 'おまかせに extra が混ざった');
  assert.ok(first.every((w) => w.part === 1 || w.part === 2), '初回おまかせが Part 1〜2 以外を含む');
  assert.equal(first.filter((w) => w.part === 1).length, 5);
  assert.equal(first.filter((w) => w.part === 2).length, 5);

  // 2. Part 1 をすべて習得済みにすると frontier が Part 2 に進み、Part 2〜3 の窓から出題される
  const stats1 = {};
  for (const w of words) if (w.part === 1) stats1[w.id] = { status: 'mastered', attempts: 3, correct: 3, wrong: 0, lastAt: 100 };
  const second = ui.buildQueuePure(
    { grade: '5', mode: 'normal', part: 0, count: 10 },
    { meta, words, stats: stats1, shuffle: (a) => a },
  );
  assert.equal(second.length, 10);
  assert.ok(second.every((w) => w.tier !== 'extra'), '波乗りに extra が混ざった');
  assert.ok(second.every((w) => w.part === 2 || w.part === 3), 'Part1 習得後は Part 2〜3 の窓になること');
  assert.equal(second.filter((w) => w.part === 1).length, 0, '習得済み Part1 は未出題帯から出ない');

  // 3. Part 1〜2 を習得済みなら Part 3 のみ（次の基本パートへ補充）
  const stats2 = Object.assign({}, stats1);
  for (const w of words) if (w.part === 2) stats2[w.id] = { status: 'mastered', attempts: 3, correct: 3, wrong: 0, lastAt: 200 };
  const third = ui.buildQueuePure(
    { grade: '5', mode: 'normal', part: 0, count: 10 },
    { meta, words, stats: stats2, shuffle: (a) => a },
  );
  assert.equal(third.length, 10);
  assert.equal(third.filter((w) => w.part === 3).length, 5);
  assert.ok(third.every((w) => w.tier !== 'extra'));
  // 残り 5 語は習得済み帯（Part1/2）から埋まり、Part 3 の未出題がすべて先頭に来る
  assert.ok(third.slice(0, 5).every((w) => w.part === 3));

  // 4. 出題数が窓の語数を超える場合は「次の基本パートから昇順」に補充（Part3 未出題 5 + 習得済みから 5）
  //    かつ extra は一切出ない
  assert.ok(third.every((w) => w.part <= 3));
});

test('フェーズ13 出題ルール: 実力テストは基本のみ・発展パート明示指定で extra 出題・品詞別は基本優先', () => {
  const h = createUiHarness();
  const ui = h.ui;
  const { meta, words } = makeWaveEnv();

  // 1. 実力テスト: 基本（core）のみから最大 20 問（合成級 core 15 語）
  const testQ = ui.buildQueuePure(
    { grade: '5', mode: 'test', count: 10 },
    { meta, words, stats: {}, shuffle: (a) => a },
  );
  assert.equal(testQ.length, 15);
  assert.ok(testQ.every((w) => w.tier !== 'extra'), '実力テストに発展語が混ざった');

  // 2. 発展パート明示指定（Part 4）では extra が出題される
  const extraQ = ui.buildQueuePure(
    { grade: '5', mode: 'normal', part: 4, count: 10 },
    { meta, words, stats: {}, shuffle: (a) => a },
  );
  assert.equal(extraQ.length, 2);
  assert.ok(extraQ.every((w) => w.tier === 'extra'));

  // 3. 基本パート明示指定（Part 1）では基本語のみ
  const p1 = ui.buildQueuePure(
    { grade: '5', mode: 'normal', part: 1, count: 10 },
    { meta, words, stats: {}, shuffle: (a) => a },
  );
  assert.equal(p1.length, 5);
  assert.ok(p1.every((w) => w.tier === 'core' && w.part === 1));

    // 4. 品詞別: posTier='core'（省略時含む）と posTier='extra' で完全分離出題・0 語品詞は空配列返却
  const posCoreDefault = ui.buildQueuePure(
    { grade: '5', mode: 'pos', pos: 'noun', count: 20 },
    { meta, words, stats: {}, shuffle: (a) => a },
  );
  assert.equal(posCoreDefault.length, 15, 'posTier省略時は基本(core)のみ15語');
  assert.ok(posCoreDefault.every((w) => w.tier !== 'extra'), 'posTier省略時に発展語が混ざらない');

  const posCoreExplicit = ui.buildQueuePure(
    { grade: '5', mode: 'pos', pos: 'noun', posTier: 'core', count: 20 },
    { meta, words, stats: {}, shuffle: (a) => a },
  );
  assert.equal(posCoreExplicit.length, 15);
  assert.ok(posCoreExplicit.every((w) => w.tier === 'core'));

  const posExtra = ui.buildQueuePure(
    { grade: '5', mode: 'pos', pos: 'noun', posTier: 'extra', count: 20 },
    { meta, words, stats: {}, shuffle: (a) => a },
  );
  assert.equal(posExtra.length, 2, 'posTier=extra は発展語のみ2語');
  assert.ok(posExtra.every((w) => w.tier === 'extra'), 'posTier=extra に基本語が混ざらない');

  // 該当品詞×tier が 0 語の場合は空配列（他モードへフォールバックしない）
  const posEmpty = ui.buildQueuePure(
    { grade: '5', mode: 'pos', pos: 'verb', posTier: 'extra', count: 10 },
    { meta, words, stats: {}, shuffle: (a) => a },
  );
  assert.equal(posEmpty.length, 0, '0語品詞×extraは空配列を返す');

  // posTier='extra' でも 4 優先帯（苦手→未出題→学習中→習得済み）が正しく機能する
  const extraPriorityWords = [
    { id: 'e3:x_mast:noun', grade: '3', part: 27, pos: 'noun', tier: 'extra', en: 'xmast', ja: '習得' },
    { id: 'e3:x_learn:noun', grade: '3', part: 27, pos: 'noun', tier: 'extra', en: 'xlearn', ja: '学習' },
    { id: 'e3:x_unseen:noun', grade: '3', part: 27, pos: 'noun', tier: 'extra', en: 'xunseen', ja: '未出題' },
    { id: 'e3:x_weak:noun', grade: '3', part: 27, pos: 'noun', tier: 'extra', en: 'xweak', ja: '苦手' },
    { id: 'e3:c_weak:noun', grade: '3', part: 1, pos: 'noun', tier: 'core', en: 'cweak', ja: '基本苦手' },
  ];
  const extraPriorityStats = {
    'e3:x_mast:noun': { status: 'mastered', attempts: 3, correct: 3, wrong: 0, lastAt: 100 },
    'e3:x_learn:noun': { status: 'learning', attempts: 1, correct: 1, wrong: 0, lastAt: 100 },
    'e3:x_weak:noun': { status: 'weak', attempts: 1, correct: 0, wrong: 1, lastAt: 100 },
    'e3:c_weak:noun': { status: 'weak', attempts: 2, correct: 0, wrong: 2, lastAt: 100 },
  };
  const extraOrdered = ui.buildQueuePure(
    { grade: '3', mode: 'pos', pos: 'noun', posTier: 'extra', count: 10 },
    { meta: { grade: '3', parts: 27, coreParts: 26 }, words: extraPriorityWords, stats: extraPriorityStats, shuffle: (a) => a },
  );
  assert.deepEqual(
    Array.from(extraOrdered, (w) => w.id),
    ['e3:x_weak:noun', 'e3:x_unseen:noun', 'e3:x_learn:noun', 'e3:x_mast:noun'],
    '品詞別 extra も 4 優先帯順（苦手→未出題→学習中→習得済み）で core を混ぜない',
  );

  // 5. 苦手集中: 基本・発展問わず苦手な語すべてから出題
  const weakQ = ui.buildQueuePure(
    { grade: '5', mode: 'weak', weakScope: 'all', count: 10 },
    { meta, words, stats: {}, weakWords: [words[0], words[15]], shuffle: (a) => a, now: 1000 },
  );
  assert.equal(weakQ.length, 2);
  assert.deepEqual(Array.from(weakQ, (w) => w.tier).sort(), ['core', 'extra']);
});

test('フェーズ13 tier 集計・パート範囲ページング（基本/発展分離）', () => {
  const h = createUiHarness();
  const ui = h.ui;

  // 1. summarizeTierStats: 基本と発展を分離集計
  const words = [
    { id: 'a', tier: 'core' }, { id: 'b', tier: 'core' }, { id: 'c', tier: 'extra' },
  ];
  const stats = {
    a: { status: 'mastered' }, b: { status: 'weak' }, c: { status: 'learning' },
  };
  const split = ui.summarizeTierStats(words, stats);
  assert.deepEqual(JSON.parse(JSON.stringify(split)), {
    core: { total: 2, mastered: 1, learned: 1, weak: 1 },
    extra: { total: 1, mastered: 0, learned: 1, weak: 0 },
  });

  // 2. computePartPages: ★1（core 14 / parts 34）は基本 1 ページ + 発展 1 ページに分離
  const p5 = ui.computePartPages({ parts: 34, coreParts: 14 });
  assert.equal(p5.length, 2);
  assert.deepEqual({ start: p5[0].start, end: p5[0].end, extra: p5[0].extra }, { start: 1, end: 14, extra: false });
  assert.deepEqual({ start: p5[1].start, end: p5[1].end, extra: p5[1].extra }, { start: 15, end: 34, extra: true });
  assert.equal(p5[0].label, '基本 P1–14');
  assert.equal(p5[1].label, '発展 P15–34');
  // ★6（core 60 / parts 142）でも基本と発展が混在しない
  const pPre1 = ui.computePartPages({ parts: 142, coreParts: 60 });
  assert.ok(pPre1.length > 1);
  let prevExtra = false;
  for (const pg of pPre1) {
    if (prevExtra) assert.equal(pg.extra, true, '発展ページの後に基本ページが混ざった');
    if (!pg.extra) {
      assert.ok(pg.end <= 60, '基本ページが coreParts を超えた');
    } else {
      assert.ok(pg.start > 60, '発展ページが coreParts 以下を含む');
      prevExtra = true;
    }
  }
  // 各ページは PART_RANGE_SIZE（20）以下
  for (const pg of pPre1) assert.ok(pg.end - pg.start + 1 <= 20);
  // ページは全パートを重複なく被覆する
  assert.equal(pPre1[0].start, 1);
  assert.equal(pPre1[pPre1.length - 1].end, 142);
  for (let i = 1; i < pPre1.length; i++) assert.equal(pPre1[i].start, pPre1[i - 1].end + 1);

  // 3. 新バッジ関数: 先頭品詞バッジ（5 区分）＆末尾レベル区分バッジ群（昇順）
  assert.equal(ui.posBadgeHtml('noun'), '<span class="pos-badge pos-badge-noun">名詞</span>');
  assert.equal(ui.posBadgeHtml('verb'), '<span class="pos-badge pos-badge-verb">動詞</span>');
  assert.equal(ui.posBadgeHtml('adj'), '<span class="pos-badge pos-badge-adj">形容詞</span>');
  assert.equal(ui.posBadgeHtml('adv'), '<span class="pos-badge pos-badge-adv">副詞</span>');
  assert.equal(ui.posBadgeHtml('other'), '<span class="pos-badge pos-badge-other">その他</span>');
  assert.equal(ui.posBadgeHtml('prep'), '<span class="pos-badge pos-badge-other">その他</span>');
  assert.equal(ui.posBadgeHtml(''), '');
  assert.equal(
    ui.gradeTierBadgesHtml([['4', 'core', 1], ['5', 'extra', 28]]),
    '<span class="grade-tier-badges"><span class="gt-badge gt-badge-extra">★1発展</span><span class="gt-badge gt-badge-core">★2基本</span></span>',
  );
  assert.equal(
    ui.gradeTierBadgesHtml([{ grade: '5', tier: 'core' }]),
    '<span class="grade-tier-badges"><span class="gt-badge gt-badge-core">★1基本</span></span>',
  );
  assert.equal(ui.gradeTierBadgesHtml(null), '');
});

test('フェーズ13＋v3 バッジ UI 契約: 発展・読めればOK全廃・先頭品詞/末尾レベル区分統一・プレイ中非表示・セクション見出し維持', () => {
  const h = createUiHarness();
  const ui = h.ui;

  // 1. コースラベル: v3 実測の coreParts 境界（★1=26, ★2=32, ★3=48, ★4=30, ★5=55, ★6=46）で基本／発展を切替
  assert.deepEqual(JSON.parse(JSON.stringify(ui.CORNER_GRADE_CORE_PARTS)), {
    '5': 26, '4': 32, '3': 48, pre2: 30, '2': 55, pre1: 46,
  });
  assert.equal(ui.formatCornerCourseLabel({ grade: '5', mode: 'normal', part: 26 }), '★1 P26 ▾');
  assert.equal(ui.formatCornerCourseLabel({ grade: '5', mode: 'normal', part: 27 }), '★1 発展P27 ▾');
  assert.equal(ui.formatCornerCourseLabel({ grade: '5', mode: 'normal', part: 0 }), '★1 おまかせ ▾');
  assert.equal(ui.formatCornerCourseLabel({ grade: '4', mode: 'normal', part: 32 }), '★2 P32 ▾');
  assert.equal(ui.formatCornerCourseLabel({ grade: '4', mode: 'normal', part: 33 }), '★2 発展P33 ▾');
  // マニフェスト（metaMap）を渡した場合も渡した coreParts 境界が優先される
  const metaMap = new Map([['5', { grade: '5', parts: 36, coreParts: 26 }]]);
  assert.equal(ui.formatCornerCourseLabel({ grade: '5', mode: 'normal', part: 27 }, metaMap), '★1 発展P27 ▾');

  for (const html of [TEMPLATE_HTML, BUILT_HTML]) {
    // 2. 旧「発展・読めればOK」バッジ・スタンプ・チップが完全に撤去されていること
    assert.doesNotMatch(html, /発展・読めればOK/, '旧「発展・読めればOK」表記が撤去されていること');
    assert.doesNotMatch(html, /TIER_EXTRA_LABEL/, 'TIER_EXTRA_LABEL が撤去されていること');
    assert.doesNotMatch(html, /tierExtraBadgeHtml/, 'tierExtraBadgeHtml が撤去されていること');
    assert.doesNotMatch(html, /drawTierExtraStamp/, 'drawTierExtraStamp が撤去されていること');
    assert.doesNotMatch(html, /chip-tier-extra/, 'chip-tier-extra が撤去されていること');
    assert.doesNotMatch(html, /tier-chip-extra/, 'tier-chip-extra が撤去されていること');
    assert.doesNotMatch(html, /tier-badge-extra/, 'tier-badge-extra が撤去されていること');

    // 3. コース選択シート: 見出し「基本（書けるようにする）」「発展（読めればOK）」・次パート案内・品詞切替ピルを維持
    assert.match(html, /おまかせ（基本 \$\{meta\.coreCount\}語）/);
    assert.match(html, /書き取り必須語を自動で出題/);
    assert.doesNotMatch(html, /やさしい Part から段階出題/);
    assert.match(html, /基本（書けるようにする）/);
    assert.match(html, /発展（読めればOK）/);
    assert.match(html, /発展（読めればOK・\$\{extraTotal\}語）/);
    assert.match(html, /part-section-head/);
    assert.match(html, /part-card\$\{isExtraPart \? ' is-extra' : ''\}/);
    assert.match(html, /基本 \$\{meta\.coreCount\}語からランダム 20問・ヒントなし/);
    assert.match(html, /computePartPages\(meta\)/);
    assert.match(html, /pg\.extra \? ' is-extra' : ''/);
    assert.match(html, /quiz\.part > coreParts\) \? ` 発展P\$\{quiz\.part\}` : ` P\$\{quiz\.part\}`/);
    assert.match(html, /`発展 Part \$\{nextPart\} へ（読めればOK）`/);

    // 4. プレイ中プロンプト（ロール紙・簡易用紙）: 品詞バッジのみ維持しレベル区分スタンプを描画しない
    assert.match(html, /function drawSimplePromptColumn\(ctx, jaText, rawPos, wordCount, startX, rightEdge, y, alpha, tier\)/);
    assert.match(html, /activeTarget\.tier \|\| 'core'/);

    // 5. 5 つのリスト画面すべてで左端＝品詞バッジ、末尾＝レベル区分バッジ群へ統一
    // 5a. 完了レポート：誤答一覧
    assert.match(html, /quiz\.wrongWords\.push\(\{\s*id: target\.id,\s*grade: target\.grade,\s*pos: target\.pos \|\| 'other',/);
    assert.match(html, /\$\{posBadgeHtml\(w\.pos, w\.subpos\)\}<span class="weak-en">\$\{escapeHtmlAttr\(w\.en\)\}<\/span><span>— \$\{escapeHtmlAttr\(w\.ja\)\}<\/span>\$\{gradeTierBadgesHtml\(w\)\}/);
    // 5b. 単語検索結果（先頭 [★N Pn] 撤去・左端品詞・末尾レベル区分）
    assert.match(html, /<div class="weak-item search-item"><span class="weak-item-main">\$\{posBadgeHtml\(w\.pos, w\.subpos\)\}<span class="weak-en">\$\{escapeHtmlAttr\(disp\)\}<\/span><span class="search-ja">\$\{escapeHtmlAttr\(w\.ja\)\}<\/span><span class="weak-badge search-mastery \$\{ml\.cls\}">\$\{ml\.text\}<\/span>\$\{gradeTierBadgesHtml\(w\)\}<\/span>/);
    // 5c. 印字履歴（wordId / grade / mainPos を追加保持し、Canvas 用 pos は維持）
    assert.match(html, /wordId: target\.id,\s*grade: target\.grade,\s*mainPos: target\.pos \|\| 'other',/);
    assert.match(html, /\$\{pBadge\}<span class="history-num">#\$\{typedRows\.length - i\}<\/span><span class="weak-en">\$\{escapeHtmlAttr\(formatTypedDisplay\(h\.text, lowercaseMode\)\)\}<\/span>/);

    // 6. 学習カルテ summary: 基本主指標＋発展（読めればOK）補助表示、未ロード級の並列ロード再描画
    assert.match(html, /基本（書き取り）/);
    assert.match(html, /tier-main-label/);
    assert.match(html, /tier-extra-line">発展（読めればOK）/);
    assert.match(html, /const missingSummaryGrades = GRADES\.filter\(\(g\) => !isGradeLoaded\(g\.id\) && !GRADE_LOAD_ERRORS\.has\(g\.id\)\);/);
    assert.match(html, /Promise\.all\(missingSummaryGrades\.map\(\(g\) => ensureGradeLoaded\(g\.id\)\.catch\(\(\) => null\)\)\)/);
    assert.match(html, /function summarizeTierStats\(words, stats\)/);
    assert.match(html, /function summarizeGradeStatsPure\(grade, meta, loadedWords, stats, ctx\)/);
    assert.match(html, /function summarizeAllStatsPure\(manifestInfo, stats, ctx\)/);

    // 7. フェーズ12 エッジケース: 紙ズーム中は右上 .play-bar を隠して「戻る ×」との重なりを防ぐ
    assert.match(html, /body\.is-paper-zoom \.play-bar \{\s*\n\s*opacity: 0; pointer-events: none;\s*\n\s*\}/);

    // 8. 品詞別（mode === 'pos'）基本／発展切替と 0 語ガードの静的契約
    assert.match(html, /var PREF_POS_TIERS = \['core', 'extra'\];/);
    assert.match(html, /const defaultPrefs = \{[\s\S]*?idleViewMode: 0,\s*\n\s*posTier: 'core',/);
    assert.match(html, /function defaultPrefs\(\) \{[\s\S]*?idleViewMode: 0,\s*\n\s*posTier: 'core',/);
    assert.match(html, /data-pos-tier="core"/);
    assert.match(html, /data-pos-tier="extra"/);
    assert.match(html, /function ensureValidDraftPos\(commitIfChanged\)/);
    assert.match(html, /if \(queue\.length \|\| cfg\.mode === 'weak' \|\| cfg\.mode === 'pos'\) return queue;/);
    assert.match(html, /if \(nextMode === 'pos'\) \{[\s\S]*?if \(posPool\.length === 0\) \{[\s\S]*?openCourseSheet\(\);[\s\S]*?return false;/);
    assert.match(html, /if \(btn\.dataset\.posTier\) \{[\s\S]*?ensureValidDraftPos\(false\);[\s\S]*?commitDraftCourseChange\(\);/);
    assert.match(html, /if \(btn\.dataset\.pos\) \{\s*\n\s*if \(btn\.disabled\) return;/);
    assert.match(html, /label \+= \(quiz\.posTier === 'extra'\) \? ` 発展\$\{posLabel\}` : ` \$\{posLabel\}`;/);
  }
});

// ===== フェーズ14：DRS 誤降格防止・カメラ遷移保護・待機スリープ 1 段静か戻し =====

test('フェーズ14 DRS 誤降格防止: しきい値38.0ms/28.0ms・リーキーバケット減衰（30fpsベース+散発45ms非降格 vs 42ms連続降格）・sheetOpen非降格', () => {
  const { ui } = createUiHarness();
  assert.equal(APP19_TEST_TIERS[0].slowFloorMs, 38.0);
  assert.equal(APP19_TEST_TIERS[0].fastFloorMs, 28.0);
  assert.equal(ui.ADAPTIVE_CAMERA_SKIP_FRAMES, 30);

  // 1. 30fps（33.33ms）およびジッタ込み 30fps（35.5ms）連続では slow に加算されず誤降格しない
  {
    const { ctrl } = makeApp19TestDrs();
    for (let i = 0; i < 200; i++) {
      const r = ctrl.updateAdaptive(i % 2 === 0 ? 33.33 : 35.5, { targetFps: 60, interacted: true, resting: false, sheetOpen: false });
      assert.equal(r.dropped, false);
      assert.equal(r.tier, 2);
      assert.equal(r.renderScale, 1.00);
      assert.equal(ctrl.getState().slowScore, 0);
    }
  }

  // 2. 30fps（33.33ms）ベースに 4 フレームに 1 回 45ms スパイクが混ざるパターン → リーキーバケット減衰で蓄積せず非降格
  {
    const { ctrl } = makeApp19TestDrs();
    for (let i = 0; i < 300; i++) {
      const ms = (i % 4 === 3) ? 45.0 : 33.33; // +3, -1, -1, -1 → 0 へ戻る
      const r = ctrl.updateAdaptive(ms, { targetFps: 60, interacted: true, resting: false, sheetOpen: false });
      assert.equal(r.dropped, false, '散発スパイク＋30fpsベースで誤降格しない (frame ' + i + ')');
      assert.equal(r.tier, 2);
      assert.equal(r.renderScale, 1.00);
    }
    assert.ok(ctrl.getState().slowScore <= 3, 'slowScore が蓄積しない: ' + ctrl.getState().slowScore);
  }

  // 3. 一方で 42.0ms（約 24fps、30fps 明確割れ）は連続で確実に降格する
  {
    const { ctrl } = makeApp19TestDrs();
    let droppedAt = -1;
    for (let i = 1; i <= 40; i++) {
      const r = ctrl.updateAdaptive(42.0, { targetFps: 60, interacted: true, resting: false, sheetOpen: false });
      if (r.dropped) {
        droppedAt = i;
        assert.equal(r.tier, 2);
        assert.equal(r.renderScale, 0.88);
        break;
      }
    }
    assert.equal(droppedAt, 8, '42.0ms（重負荷 +3/F、予算 24）は 8 回連続で降格する');
  }

  // 4. シート表示中（sheetOpen: true）は 50ms 連続でも降格しない（背面合成遅延での誤降格防止）
  {
    const { ctrl } = makeApp19TestDrs();
    for (let i = 0; i < 60; i++) {
      const r = ctrl.updateAdaptive(50.0, { targetFps: 60, interacted: true, resting: false, sheetOpen: true });
      assert.equal(r.dropped, false, 'シート表示中は降格しない');
      assert.equal(r.tier, 2);
      assert.equal(r.renderScale, 1.00);
      assert.equal(ctrl.getState().slowScore, 0);
    }
  }
});

test('フェーズ14〜15 カメラ遷移保護（54F/45F）・降格後スキップ（18F）・ジャイロヒステリシス・待機放置昇格（HUD/手持ち/バックオフ）', () => {
  const { ui } = createUiHarness();
  assert.equal(ui.ADAPTIVE_SKIP_FRAMES, 18);
  assert.equal(ui.ADAPTIVE_CAMERA_SKIP_FRAMES, 30);
  assert.equal(ui.ADAPTIVE_PLAY_ZOOM_SKIP_FRAMES, 54);
  assert.equal(ui.ADAPTIVE_PAPER_ZOOM_SKIP_FRAMES, 45);

  // ジャイロ起床ヒステリシス（スリープ中は約0.45°超で起床、稼働中は約0.23°超で追従）
  const deg = (d) => d * Math.PI / 180;
  assert.equal(hostGyro.shouldSendGyroTilt(deg(0.14), 0, 0, 0, true), false, 'スリープ中の0.14°手ブレでは起床しない');
  assert.equal(hostGyro.shouldSendGyroTilt(deg(0.35), 0, 0, 0, true), false, 'スリープ中の0.35°でも起床しない');
  assert.equal(hostGyro.shouldSendGyroTilt(deg(0.50), 0, 0, 0, true), true, 'スリープ中の0.50°で起床する');
  assert.equal(hostGyro.shouldSendGyroTilt(0, deg(0.50), 0, 0, true), true, '横0.50°でも起床する');
  assert.equal(hostGyro.shouldSendGyroTilt(deg(0.14), 0, 0, 0, false), false, '稼働中の0.14°ノイズは無視');
  assert.equal(hostGyro.shouldSendGyroTilt(deg(0.30), 0, 0, 0, false), true, '稼働中の0.30°は滑らか追従');

  // 待機放置昇格バックオフ（3s → 6s → 12s）
  assert.equal(hostDrs.computeIdleStepUpDelayMs(0), 3000);
  assert.equal(hostDrs.computeIdleStepUpDelayMs(1), 3000);
  assert.equal(hostDrs.computeIdleStepUpDelayMs(2), 6000);
  assert.equal(hostDrs.computeIdleStepUpDelayMs(3), 12000);
  assert.equal(hostDrs.computeIdleStepUpDelayMs(7), 12000);

  // 待機放置昇格判定（HUD表示中・ジャイロ手持ち中でも待機中＆無操作＆直近slowなしなら1段ずつ昇格）
  {
    const { ctrl, setNow } = makeApp19TestDrs();
    setNow(5000);
    // 1 回だけ降格（Step 4 → 3, recentDropCount=1, lastDropPerf=5000）
    for (let i = 0; i < 40; i++) {
      ctrl.updateAdaptive(42.0, { nowMs: 5000, targetFps: 60, interacted: true, resting: false, sheetOpen: false });
      if (ctrl.getState().recentDropCount >= 1) break;
    }
    assert.equal(ctrl.getState().renderScale, 0.88);
    assert.equal(ctrl.getState().recentDropCount, 1);

    // 3s 未満・シート展開・練習中・タブ非表示では昇格しない
    assert.equal(ctrl.tryIdleStepUp(7500, { waitingMode: true, benchActive: false, hidden: false, isPracticing: false, sheetOpen: false }), false, '3s 未満では昇格しない');
    assert.equal(ctrl.tryIdleStepUp(9000, { waitingMode: true, benchActive: false, hidden: false, isPracticing: false, sheetOpen: true }), false, 'シート展開中は昇格しない');
    assert.equal(ctrl.tryIdleStepUp(9000, { waitingMode: true, benchActive: false, hidden: false, isPracticing: true, sheetOpen: false }), false, '練習中は昇格しない');
    assert.equal(ctrl.tryIdleStepUp(9000, { waitingMode: true, benchActive: false, hidden: true, isPracticing: false, sheetOpen: false }), false, 'タブ非表示時は昇格しない');

    // 操作直後はキャンセルされる
    ctrl.markUserInput(8500);
    assert.equal(ctrl.tryIdleStepUp(9000, { waitingMode: true, benchActive: false, hidden: false, isPracticing: false, sheetOpen: false }), false, '操作直後はキャンセルされる');

    // 3s 経過（11500ms）で昇格（0.88 → 1.00）
    assert.equal(ctrl.tryIdleStepUp(11500, { waitingMode: true, benchActive: false, hidden: false, isPracticing: false, sheetOpen: false }), true, '3s 経過・slow なしで昇格可');
    assert.equal(ctrl.getState().renderScale, 1.00);
    // Step 4 到達済みは昇格しない
    assert.equal(ctrl.tryIdleStepUp(20000, { waitingMode: true, benchActive: false, hidden: false, isPracticing: false, sheetOpen: false }), false, 'Step 4 到達済みは昇格しない');
  }

  // バックオフ 2 回目（6s）・3 回目（12s）と 1 段昇格直後の次段待機
  {
    const { ctrl } = makeApp19TestDrs();
    for (let i = 0; i < 60; i++) {
      ctrl.updateAdaptive(42.0, { nowMs: 5000, targetFps: 60, interacted: true, resting: false, sheetOpen: false });
      if (ctrl.getState().recentDropCount >= 2) break;
    }
    assert.equal(ctrl.getState().recentDropCount, 2);
    assert.equal(ctrl.tryIdleStepUp(10500, { waitingMode: true, benchActive: false, hidden: false, isPracticing: false, sheetOpen: false }), false, '2回目降格は6s必要');
    assert.equal(ctrl.tryIdleStepUp(11000, { waitingMode: true, benchActive: false, hidden: false, isPracticing: false, sheetOpen: false }), true, '2回目降格は6s経過で昇格');
  }
  {
    const { ctrl } = makeApp19TestDrs();
    for (let i = 0; i < 90; i++) {
      ctrl.updateAdaptive(42.0, { nowMs: 5000, targetFps: 60, interacted: true, resting: false, sheetOpen: false });
      if (ctrl.getState().recentDropCount >= 3) break;
    }
    assert.equal(ctrl.getState().recentDropCount, 3);
    assert.equal(ctrl.getState().tier, 1);
    assert.equal(ctrl.getState().renderScale, 0.78);
    assert.equal(ctrl.tryIdleStepUp(16500, { waitingMode: true, benchActive: false, hidden: false, isPracticing: false, sheetOpen: false }), false, '3回目降格は12s必要');
    assert.equal(ctrl.tryIdleStepUp(17000, { waitingMode: true, benchActive: false, hidden: false, isPracticing: false, sheetOpen: false }), true, '3回目降格は12s経過で1段昇格');
    assert.equal(ctrl.getState().renderScale, 0.88);
    // 1 段昇格直後は次段まで再び待機する
    assert.equal(ctrl.tryIdleStepUp(25000, { waitingMode: true, benchActive: false, hidden: false, isPracticing: false, sheetOpen: false }), false, '1段昇格直後は次段まで待機');
    assert.equal(ctrl.tryIdleStepUp(29000, { waitingMode: true, benchActive: false, hidden: false, isPracticing: false, sheetOpen: false }), true, '次段待機満了で再び昇格');
    assert.equal(ctrl.getState().tier, 2);
    assert.equal(ctrl.getState().renderScale, 1.00);
  }

  for (const html of [TEMPLATE_HTML, BUILT_HTML]) {
    assert.match(html, /function markAdaptiveSkipFrames\(count\) \{[\s\S]*?drs\.markSkipFrames\(n\);/);
    assert.match(html, /function markAdaptiveCameraTransition\(frames = ADAPTIVE_CAMERA_SKIP_FRAMES\) \{\s*markAdaptiveSkipFrames\(frames\);\s*\}/);

    // 5 箇所のカメラ遷移保護（startPractice 54F / stopPractice 54F / enterPaperZoom 45F / exitPaperZoom 45F / setIdleViewMode 30F）
    const enterZoom = /function enterPaperZoom\(\) \{([\s\S]*?)\n  \}/.exec(html);
    assert.ok(enterZoom && enterZoom[1].includes('markAdaptiveCameraTransition(ADAPTIVE_PAPER_ZOOM_SKIP_FRAMES);'), 'enterPaperZoom で 45F 保護');
    const exitZoom = /function exitPaperZoom\(\) \{([\s\S]*?)\n  \}/.exec(html);
    assert.ok(exitZoom && exitZoom[1].includes('markAdaptiveCameraTransition(ADAPTIVE_PAPER_ZOOM_SKIP_FRAMES);'), 'exitPaperZoom で 45F 保護');
    const idleViewFn = /function setIdleViewMode\(mode, opts = null\) \{([\s\S]*?)\n  \}/.exec(html);
    assert.ok(idleViewFn && idleViewFn[1].includes('markAdaptiveCameraTransition();'), '視点巡回でカメラ遷移保護');

    // stepFrame から sheetOpen: anySheetOpen() と待機放置昇格を渡す
    const stepBody = /function stepFrame\(dt, frameElapsedMs\) \{([\s\S]*?)\n  \}/.exec(html);
    assert.ok(stepBody && /sheetOpen:\s*anySheetOpen\(\)/.test(stepBody[1]), 'stepFrame が sheetOpen を渡す');
    assert.ok(stepBody && stepBody[1].includes('drs.tryIdleStepUp('), 'stepFrame が稼働中の待機放置昇格を実行する');

    // enterLoopSleep: 降格中のみバックオフ付き setTimeout を予約し、wakeLoop で確実にキャンセルする
    const sleepBody = /function enterLoopSleep\(\) \{([\s\S]*?)\n  \}/.exec(html);
    assert.ok(sleepBody, 'enterLoopSleep 定義');
    assert.match(sleepBody[1], /stepFromDrsState\(ds\) < 4 \|\| ds\.perfCap30/);
    assert.match(sleepBody[1], /idleStepUpTimerId = setTimeout\(\(\) => \{[\s\S]*?drs\.tryIdleStepUp\([\s\S]*?wakeLoop\(true\);[\s\S]*?\}, stepUpDelayMs\);/);
    const wakeBody = /function wakeLoop\(wakeWasm\) \{([\s\S]*?)\n  \}/.exec(html);
    assert.ok(wakeBody && wakeBody[1].includes('clearIdleStepUpTimer();'), 'wakeLoop 冒頭で待機昇格タイマーをキャンセル');
    assert.match(html, /function clearIdleStepUpTimer\(\) \{\s*if \(idleStepUpTimerId !== null\) \{\s*clearTimeout\(idleStepUpTimerId\);\s*idleStepUpTimerId = null;\s*\}\s*\}/);
  }

  // enterLoopSleep → 3秒後 1段戻し → wakeLoop(true) で二重昇格しないこと、および 3秒未満の wakeLoop でキャンセルされることを VM 検証
  const sleepSrc = extractFunctionSource(BUILT_HTML, 'function enterLoopSleep() {');
  const wakeSrc = extractFunctionSource(BUILT_HTML, 'function wakeLoop(wakeWasm) {');
  const clearSrc = extractFunctionSource(BUILT_HTML, 'function clearIdleStepUpTimer() {');
  const skipSrc = extractFunctionSource(BUILT_HTML, 'function markAdaptiveSkipFrames(count) {');
  const camSrc = extractFunctionSource(BUILT_HTML, 'function markAdaptiveCameraTransition(frames = ADAPTIVE_CAMERA_SKIP_FRAMES) {');
  const stepFnSrc = extractFunctionSource(BUILT_HTML, 'function stepFromDrsState(st) {');

  let fakeNow = 1000;
  let nextTimerId = 1;
  const timers = new Map();
  const transitions = [];
  const drsCtrl = hostDrs.createDrsController({
    tiers: APP19_TEST_TIERS,
    isMobile: true,
    desktopTierDemote: true,
    storageEnabled: false,
    initialSkipFrames: 0,
    resizeSkipFrames: 0,
    wakeSkipFrames: 0,
    now: () => fakeNow,
    onStateChange: (st, reason) => { transitions.push({ tier: st.tier, scale: st.renderScale, reason }); },
  });
  drsCtrl.initFromCache({});
  // 1 回だけ降格（Step 3: Tier 2 / 0.88, recentDropCount=1）
  for (let i = 0; i < 40; i++) {
    drsCtrl.updateAdaptive(42.0, { nowMs: fakeNow, targetFps: 60, interacted: true, resting: false, sheetOpen: false });
    if (drsCtrl.getState().recentDropCount >= 1) break;
  }
  assert.equal(drsCtrl.getState().renderScale, 0.88);
  assert.equal(drsCtrl.getState().recentDropCount, 1);
  transitions.length = 0;

  const ctx = vm.createContext({
    ADAPTIVE_SKIP_FRAMES: 18,
    ADAPTIVE_CAMERA_SKIP_FRAMES: 30,
    hostDrs,
    drs: drsCtrl,
    benchActive: false,
    isPracticing: false,
    anySheetOpen: () => false,
    idleStepUpTimerId: null,
    loopSleeping: false,
    loopStarted: true,
    rafId: 1,
    lastTs: 100,
    lastDrawTs: 100,
    document: { hidden: false },
    wasmExports: { app_wake() {} },
    appHandle: 1,
    performance: { now: () => fakeNow },
    flushPaperMipIfDirty() {},
    cancelAnimationFrame() {},
    requestAnimationFrame() { return 99; },
    loop() {},
    setTimeout(fn, ms) { const id = nextTimerId++; timers.set(id, { fn, ms }); return id; },
    clearTimeout(id) { timers.delete(id); },
    Math,
    Number,
  });
  vm.runInContext(
    `${stepFnSrc}\n${clearSrc}\n${skipSrc}\n${camSrc}\n${wakeSrc}\n${sleepSrc}\n` +
    `globalThis.__run = { enterLoopSleep, wakeLoop, markAdaptiveSkipFrames, markAdaptiveCameraTransition };`,
    ctx,
  );

  // カメラ遷移保護は skipFrames=54 を大きい方で保持し、18 で上書きしない
  ctx.__run.markAdaptiveCameraTransition(54);
  assert.equal(drsCtrl.getState().adaptiveSkipFrames, 54);
  ctx.__run.markAdaptiveSkipFrames(); // 18 は 54 より小さいので上書きしない
  assert.equal(drsCtrl.getState().adaptiveSkipFrames, 54);

  // スリープ入り → タイマー 1 件予約（3000ms）
  ctx.__run.enterLoopSleep();
  assert.equal(ctx.loopSleeping, true);
  assert.equal(timers.size, 1);

  // 3 秒未満で wakeLoop が来たらタイマーがキャンセルされ昇格しない
  fakeNow += 1500;
  ctx.__run.wakeLoop(true);
  assert.equal(timers.size, 0);
  assert.equal(transitions.length, 0);
  assert.equal(drsCtrl.getState().renderScale, 0.88);

  // 再度スリープ入り → 3 秒経過後にタイマー発火 → 1 段だけ（0.88→1.00）昇格し、wakeLoop 経由で二重昇格しない
  ctx.__run.enterLoopSleep();
  assert.equal(timers.size, 1);
  const [tid, entry] = Array.from(timers.entries())[0];
  assert.equal(entry.ms, 3000);
  fakeNow += 3000;
  timers.delete(tid);
  entry.fn();
  assert.equal(drsCtrl.getState().renderScale, 1.00, '1 段だけ昇格（二重昇格なし）');
  assert.equal(transitions.length, 1);
  assert.equal(transitions[0].reason, 'idle_step_up');
  assert.equal(ctx.loopSleeping, false, '1 回再描画のため wakeLoop(true) で復帰');

  // 直近降格 2 回目（recentDropCount=2）は 6000ms バックオフで予約される
  drsCtrl.initFromCache({});
  for (let i = 0; i < 60; i++) {
    drsCtrl.updateAdaptive(42.0, { nowMs: fakeNow, targetFps: 60, interacted: true, resting: false, sheetOpen: false });
    if (drsCtrl.getState().recentDropCount >= 2) break;
  }
  assert.equal(drsCtrl.getState().recentDropCount, 2);
  ctx.__run.enterLoopSleep();
  const [, entry2] = Array.from(timers.entries())[0];
  assert.equal(entry2.ms, 6000);
});

test('簡易モード縦横統一レイアウト: 境界0.65（renderer.bloodと一致）・Y座標非干渉・2系統レイアウト・リサイズ再描画契約', () => {
  const { ui } = createUiHarness();

  // 1. 定数および renderer.blood のカメラ閾値との完全一致（0.65）
  assert.equal(ui.SIMPLE_STACKED_ASPECT_THRESHOLD, 0.65);
  assert.equal(ui.SIMPLE_STACKED_RIGHT_EDGE, 840);
  assert.equal(ui.SIMPLE_STACKED_PROMPT_OFFSET_Y, 66);

  const rendererSrc = fs.readFileSync(path.join(ROOT, 'site-src', 'app19', 'core', 'src', 'renderer.blood'), 'utf8');
  const thresholdMatch = rendererSrc.match(/pub const SIMPLE_PLAY_ZOOM_PORTRAIT_ASPECT_THRESHOLD:\s*f32\s*=\s*([0-9.]+)/);
  assert.ok(thresholdMatch, 'renderer.blood に SIMPLE_PLAY_ZOOM_PORTRAIT_ASPECT_THRESHOLD が定義されていること');
  assert.equal(
    Number(thresholdMatch[1]),
    ui.SIMPLE_STACKED_ASPECT_THRESHOLD,
    'renderer.blood と template.html の縦横判定閾値が完全一致すること',
  );
  assert.match(rendererSrc, /pub const SIMPLE_PLAY_ZOOM_PORTRAIT_K:\s*f32\s*=\s*17\.9/);
  assert.match(rendererSrc, /pub const SIMPLE_PLAY_ZOOM_UNIFIED_K:\s*f32\s*=\s*22\.5/);

  // スマホ縦（< 0.65）のみ 2 段表示、それ以外（>= 0.65：iPad縦・正方形・横画面すべて）は 1 行 2 カラム統一
  for (const asp of [0.450, 0.462, 0.562, 0.649]) {
    assert.equal(ui.isSimpleStackedViewport({ simpleMode: true, aspect: asp }), true, `aspect=${asp} はスマホ縦2段対象`);
    assert.equal(ui.isSimpleStackedViewport({ simpleMode: false, aspect: asp }), false, `simpleMode=false は非対象`);
  }
  for (const asp of [0.650, 0.695, 0.750, 0.950, 1.000, 1.158, 1.333, 1.422, 2.164, 0, -0.5, NaN]) {
    assert.equal(ui.isSimpleStackedViewport({ simpleMode: true, aspect: asp }), false, `aspect=${asp} は1行2カラム統一`);
  }

  assert.equal(
    ui.shouldUseSimpleStackedPrompt({ simpleMode: true, aspect: 0.649, isPracticing: true, finished: false, hasTarget: true }),
    true,
  );
  assert.equal(
    ui.shouldUseSimpleStackedPrompt({ simpleMode: true, aspect: 0.650, isPracticing: true, finished: false, hasTarget: true }),
    false,
  );
  assert.equal(
    ui.shouldUseSimpleStackedPrompt({ simpleMode: true, aspect: 0.695, isPracticing: true, finished: false, hasTarget: true }),
    false,
  );
  assert.equal(
    ui.shouldUseSimpleStackedPrompt({ simpleMode: false, aspect: 0.462, isPracticing: true, finished: false, hasTarget: true }),
    false,
  );
  assert.equal(
    ui.shouldUseSimpleStackedPrompt({ simpleMode: true, aspect: 0.462, isPracticing: false, finished: false, hasTarget: true }),
    false,
  );
  assert.equal(
    ui.shouldUseSimpleStackedPrompt({ simpleMode: true, aspect: 0.462, isPracticing: true, finished: true, hasTarget: true }),
    false,
  );
  assert.equal(
    ui.shouldUseSimpleStackedPrompt({ simpleMode: true, aspect: 0.462, isPracticing: true, finished: false, hasTarget: false }),
    false,
  );

  // 2. スマホ縦2段の Y 座標非干渉（金属バー 1783..1809 / 部分更新帯上端 1916）
  const PAPER_ACTIVE_Y = 1952;
  const PAPER_LINE_STEP = 71.52;
  const METAL_BAR_TOP = 1783;
  const METAL_BAR_BOTTOM = 1809;
  const band = ui.computePaperActiveBand(PAPER_ACTIVE_Y, 2048);
  assert.equal(band.bandY, 1916);
  const promptY = PAPER_ACTIVE_Y - ui.SIMPLE_STACKED_PROMPT_OFFSET_Y;
  assert.equal(promptY, 1886);
  // 44px フォント半高 22px が金属バー下端(1809)と部分更新帯上端(1916)の間に完全に収まる
  assert.ok(promptY - 22 > METAL_BAR_BOTTOM, `上行お題上端(${promptY - 22})が金属バー下端(${METAL_BAR_BOTTOM})より下`);
  assert.ok(promptY + 22 < band.bandY, `上行お題下端(${promptY + 22})が部分更新帯上端(${band.bandY})より上`);
  // 直前履歴は stackOffset = PAPER_LINE_STEP * 2 で 1737.44 となり、金属バー上端(1783)より上にくっきり露出
  const prevHistoryY = PAPER_ACTIVE_Y - PAPER_LINE_STEP - PAPER_LINE_STEP * 2;
  assert.ok(Math.abs(prevHistoryY - 1737.44) < 1e-6);
  assert.ok(prevHistoryY + 23 < METAL_BAR_TOP, `直前履歴下端(${prevHistoryY + 23})が金属バー上端(${METAL_BAR_TOP})より上`);

  // 3. computeSimplePaperRowLayout: スマホ縦履歴(maxRightEdge=840)と横画面統一(既定934)の両契約
  for (const kind of ['wrong', 'correct']) {
    for (const len of [3, 5, 8, 10, 12, 15, 18, 22]) {
      const lay = ui.computeSimplePaperRowLayout({ kind, charCount: len, maxRightEdge: 840 });
      assert.ok(lay.rightEdge <= 840, `${kind} len=${len} rightEdge=${lay.rightEdge} <= 840`);
      assert.ok(lay.rightStartX > lay.leftEndX, `${kind} len=${len} 非重複 (${lay.leftEndX} < ${lay.rightStartX})`);
      assert.equal(lay.canDrawRight, true, `${kind} len=${len} canDrawRight=true`);
      assert.ok(lay.rightMaxW >= 240, `${kind} len=${len} rightMaxW=${lay.rightMaxW} >= 240`);
    }
    // 省略時（aspect >= 0.65 横画面統一）は標準 934 を維持
    const defLay = ui.computeSimplePaperRowLayout({ kind, charCount: 10 });
    assert.equal(defLay.rightEdge, 934);
  }

  // 4. syncSize / computePaperStructureSignature / 描画分岐の静的契約（不要な動的右端クランプ除去済み）
  for (const html of [TEMPLATE_HTML, BUILT_HTML]) {
    assert.match(html, /function getCurrentViewportAspect\(\) \{/);
    assert.doesNotMatch(html, /computeSimplePaperMaxRightEdge/, '狭横画面用動的右端クランプは整理済みであること');
    const sigBody = /function computePaperStructureSignature\(\) \{([\s\S]*?)\n  \}/.exec(html);
    assert.ok(sigBody, 'computePaperStructureSignature 定義');
    assert.match(sigBody[1], /stackedViewport/);
    assert.match(sigBody[1], /stackedActive/);

    const syncBody = /function syncSize\(forceImmediate\) \{([\s\S]*?)\n  \}/.exec(html);
    assert.ok(syncBody, 'syncSize 定義');
    assert.match(syncBody[1], /isSimpleStackedViewport/);
    assert.match(syncBody[1], /markPaperFullDirty\(\)/);

    const activeBody = /function drawPaperActiveElements\(ctx\) \{([\s\S]*?)\n  \}/.exec(html);
    assert.ok(activeBody, 'drawPaperActiveElements 定義');
    assert.match(activeBody[1], /if \(isSimplePaper && activeTarget && !isStackedActive\)/);

    assert.match(html, /const stackOffset = isStackedActive \? \(PAPER_LINE_STEP \* 2\) : 0;/);
    assert.match(html, /const historyLayoutExtra = isStackedViewport \? \{ maxRightEdge: SIMPLE_STACKED_RIGHT_EDGE \} : null;/);
    assert.match(html, /const promptY = activeYBase - SIMPLE_STACKED_PROMPT_OFFSET_Y \+ paperViewShift;/);
    assert.match(html, /\{\s*stacked:\s*true\s*\}/);
  }

  // 5. syncSize で 0.65 境界またぎのリサイズ時のみ markPaperFullDirty() が呼ばれることを VM で実測
  const syncSrc = extractIndentedFunction(BUILT_HTML, /function syncSize\(forceImmediate\) \{/);
  const stackedSrc = extractIndentedFunction(BUILT_HTML, /function isSimpleStackedViewport\(opts\) \{/);
  const dirtyCalls = [];
  const { ctrl: rotDrs } = makeApp19TestDrs();
  const rotCtx = vm.createContext({
    Math,
    Number,
    hostWebgl,
    hostDrs,
    drs: rotDrs,
    diagHud: { isOpen: () => false, render() {} },
    SIMPLE_STACKED_ASPECT_THRESHOLD: 0.65,
    glReady: true,
    wasmExports: { app_apply_view_config() {} },
    appHandle: 1,
    wasmResizeApplied: false,
    outW: 1, outH: 1, renW: 1, renH: 1, renderScale: 1.0,
    appliedDpr: 1, baseDpr: 1, qualityTier: 2,
    syncSizeCssW: 0, syncSizeCssH: 0, syncSizeDebounceTimer: 0,
    lastSimpleStackedViewport: null,
    simpleMode: true,
    sizeDirty: true,
    maxMobileOutPixels: 1100000,
    isMobile: true,
    canvas: { width: 0, height: 0 },
    window: { devicePixelRatio: 2, innerWidth: 390, innerHeight: 844 },
    isGlReady: () => true,
    wakeLoop() {},
    markAdaptiveSkipFrames() {},
    markPaperFullDirty: () => dirtyCalls.push(true),
    setTimeout, clearTimeout,
  });
  vm.runInContext(
    `${stackedSrc}\n${syncSrc}\nglobalThis.__rot = { syncSize };`,
    rotCtx,
  );
  // 初回スマホ縦（390x844, aspect=0.462 < 0.65）→ 初期記録のみ（不要な再描画なし）
  rotCtx.__rot.syncSize(true);
  assert.equal(rotCtx.lastSimpleStackedViewport, true);
  assert.equal(dirtyCalls.length, 0);
  // 同じスマホ縦側（375x667, aspect=0.562 < 0.65）→ 境界またぎなし、再描画なし
  rotCtx.window.innerWidth = 375;
  rotCtx.window.innerHeight = 667;
  rotCtx.sizeDirty = true;
  rotCtx.__rot.syncSize(true);
  assert.equal(rotCtx.lastSimpleStackedViewport, true);
  assert.equal(dirtyCalls.length, 0);
  // iPad 縦へ（820x1180, aspect=0.695 >= 0.65）→ 0.65 境界またぎで 1 回発火
  rotCtx.window.innerWidth = 820;
  rotCtx.window.innerHeight = 1180;
  rotCtx.sizeDirty = true;
  rotCtx.__rot.syncSize(true);
  assert.equal(rotCtx.lastSimpleStackedViewport, false);
  assert.equal(dirtyCalls.length, 1);
  // 横画面へ（1280x900, aspect=1.422 >= 0.65）→ 同一モードのため追加発火なし
  rotCtx.window.innerWidth = 1280;
  rotCtx.window.innerHeight = 900;
  rotCtx.sizeDirty = true;
  rotCtx.__rot.syncSize(true);
  assert.equal(rotCtx.lastSimpleStackedViewport, false);
  assert.equal(dirtyCalls.length, 1);
  // 境界直下へ（649x1000, aspect=0.649 < 0.65）→ 境界またぎで 2 回目発火
  rotCtx.window.innerWidth = 649;
  rotCtx.window.innerHeight = 1000;
  rotCtx.sizeDirty = true;
  rotCtx.__rot.syncSize(true);
  assert.equal(rotCtx.lastSimpleStackedViewport, true);
  assert.equal(dirtyCalls.length, 2);
  // 境界直上へ（650x1000, aspect=0.650 >= 0.65）→ 境界またぎで 3 回目発火
  rotCtx.window.innerWidth = 650;
  rotCtx.window.innerHeight = 1000;
  rotCtx.sizeDirty = true;
  rotCtx.__rot.syncSize(true);
  assert.equal(rotCtx.lastSimpleStackedViewport, false);
  assert.equal(dirtyCalls.length, 3);
});

// ===== おまかせモード完全 1 周期 20 問（遅延生成・途中終了再開・端数継ぎ足し・リトライ/スキップ・TDZ・共有端末隔離） =====

function makeOmakasePool(grade, coreCount, extraCount = 4) {
  const prefix = { '5': 'e5', '4': 'e4', '3': 'e3', pre2: 'ep2', '2': 'e2', pre1: 'ep1' }[grade] || 'e5';
  const words = [];
  const coreParts = Math.ceil(coreCount / 20);
  for (let i = 0; i < coreCount; i++) {
    const part = Math.floor(i / 20) + 1;
    words.push({
      id: `${prefix}:core_${i + 1}:noun`,
      grade,
      part,
      pos: 'noun',
      tier: 'core',
      en: `core${i + 1}`,
      ja: `基本語${i + 1}`,
    });
  }
  for (let i = 0; i < extraCount; i++) {
    words.push({
      id: `${prefix}:extra_${i + 1}:noun`,
      grade,
      part: coreParts + 1,
      pos: 'noun',
      tier: 'extra',
      en: `extra${i + 1}`,
      ja: `発展語${i + 1}`,
    });
  }
  return {
    words,
    meta: { grade, total: coreCount + extraCount, parts: coreParts + (extraCount > 0 ? 1 : 0), coreCount, coreParts, extraCount },
  };
}

test('おまかせ 1 周期 20 問: 判定・10問×2回 / 20問×1回での完全 1 周期維持・途中終了再開・級別独立', () => {
  const { ui } = createUiHarness();
  const { words, meta } = makeOmakasePool('5', 60, 4);

  // 1. isOmakaseCourse 判定（おまかせのみ true、パート別・苦手・品詞別・実力テストは false）
  assert.equal(ui.isOmakaseCourse({ mode: 'normal', part: 0 }, meta), true);
  assert.equal(ui.isOmakaseCourse({ mode: 'normal', part: 1 }, meta), false);
  assert.equal(ui.isOmakaseCourse({ mode: 'weak', part: 0 }, meta), false);
  assert.equal(ui.isOmakaseCourse({ mode: 'pos', part: 0 }, meta), false);
  assert.equal(ui.isOmakaseCourse({ mode: 'test', part: 0 }, meta), false);

  // 2. 10 問設定：1 回目（1〜10 問目）と 2 回目（11〜20 問目）で同一 20 問周期を重複ゼロ・漏れゼロで完走
  const s1 = ui.prepareOmakaseSessionPure({ mode: 'normal', part: 0, count: 10 }, {
    words, stats: {}, shuffle: (a) => a, now: 1000, cycle: null,
  });
  assert.equal(s1.targetCount, 10);
  assert.equal(s1.queue.length, 10);
  assert.equal(s1.cycle.wordIds.length, 20, '裏では必ず 20 問周期を生成');
  assert.equal(s1.cycle.cursor, 0);
  assert.ok(s1.cycle.wordIds.every((id) => !id.includes('extra_')), '発展語は混ぜない');

  let curCycle = s1.cycle;
  const seenFirst = [];
  for (let i = 0; i < s1.queue.length; i++) {
    seenFirst.push(s1.queue[i].id);
    const step = ui.consumeOmakaseWordPure(curCycle, s1.queue[i].id, 1100 + i);
    assert.equal(step.consumed, true);
    curCycle = step.cycle;
  }
  assert.equal(curCycle.cursor, 10);

  // 2 回目（10 問スタート）：新周期を作らず 11〜20 問目を出題
  const s2 = ui.prepareOmakaseSessionPure({ mode: 'normal', part: 0, count: 10 }, {
    words, stats: {}, shuffle: (a) => a, now: 2000, cycle: curCycle,
  });
  assert.equal(s2.changed, false, '未消化分が残っているため新周期を作らない');
  assert.equal(s2.queue.length, 10);
  assert.equal(s2.targetCount, 10);
  const seenSecond = s2.queue.map((w) => w.id);
  const combined20 = seenFirst.concat(seenSecond);
  assert.equal(combined20.length, 20);
  assert.equal(new Set(combined20).size, 20, '10問×2回で重複ゼロの 20 語');
  assert.deepEqual(combined20, Array.from(s1.cycle.wordIds), '元の 20 問周期と完全一致');

  // 3. 途中終了（3 問だけ解いて離脱）→ 再開時は 4 問目から継続
  let midCycle = s1.cycle;
  for (let i = 0; i < 3; i++) {
    midCycle = ui.consumeOmakaseWordPure(midCycle, s1.cycle.wordIds[i], 3000 + i).cycle;
  }
  assert.equal(midCycle.cursor, 3);
  const resumed = ui.prepareOmakaseSessionPure({ mode: 'normal', part: 0, count: 10 }, {
    words, stats: {}, shuffle: (a) => a, now: 4000, cycle: midCycle,
  });
  assert.equal(resumed.queue[0].id, s1.cycle.wordIds[3], '4 問目から再開される');
  assert.equal(resumed.queue.length, 10);

  // 4. 20 問設定：1 回で 20 問ちょうど完走
  const s20 = ui.prepareOmakaseSessionPure({ mode: 'normal', part: 0, count: 20 }, {
    words, stats: {}, shuffle: (a) => a, now: 5000, cycle: null,
  });
  assert.equal(s20.targetCount, 20);
  assert.equal(s20.queue.length, 20);
  assert.equal(new Set(s20.queue.map((w) => w.id)).size, 20);
});

test('おまかせ端数継ぎ足し（残り7問＋10問/20問）: 遅延生成・セッション内重複ゼロ・最新stats反映・小規模プール安全ガード', () => {
  const { ui } = createUiHarness();
  const { words } = makeOmakasePool('5', 60, 4);

  // 残り 7 問（cursor=13/20）の周期を用意
  const baseWords20 = words.slice(0, 20);
  const partialCycle = {
    wordIds: baseWords20.map((w) => w.id),
    cursor: 13,
    updatedAt: 10000,
  };

  // 1. 残り 7 問で 10 問スタート：開始時点では新周期を生成せず、queue=7・targetCount=10
  const start10 = ui.prepareOmakaseSessionPure({ mode: 'normal', part: 0, count: 10 }, {
    words, stats: {}, shuffle: (a) => a, now: 11000, cycle: partialCycle,
  });
  assert.equal(start10.changed, false, '開始時点では新周期を先読み生成しない');
  assert.equal(start10.queue.length, 7);
  assert.equal(start10.targetCount, 10);
  assert.equal(ui.getSessionTotalCount({ queue: start10.queue, targetCount: start10.targetCount }), 10);

  // 2 問だけ解いて途中終了しても新周期は生成されず cursor=15 のまま
  let cEarly = start10.cycle;
  cEarly = ui.consumeOmakaseWordPure(cEarly, start10.queue[0].id, 11100).cycle;
  cEarly = ui.consumeOmakaseWordPure(cEarly, start10.queue[1].id, 11200).cycle;
  assert.equal(cEarly.cursor, 15);
  assert.deepEqual(Array.from(cEarly.wordIds), partialCycle.wordIds);

  // 2. 7 問目まで解き切る（そのうち 7 問目で誤答し weak になった＋1〜6 問目は mastered、さらに 21 番語も weak）
  const liveStats = {};
  for (let i = 0; i < 6; i++) {
    liveStats[start10.queue[i].id] = { status: 'mastered', attempts: 3, correct: 3, wrong: 0, lastAt: 12000 + i };
  }
  const justMissedId = start10.queue[6].id;
  liveStats[justMissedId] = { status: 'weak', attempts: 1, correct: 0, wrong: 1, lastAt: 12010 };
  const outsideWeakId = words[25].id;
  liveStats[outsideWeakId] = { status: 'weak', attempts: 2, correct: 0, wrong: 2, lastAt: 12005 };

  let c7 = start10.cycle;
  for (let i = 0; i < 7; i++) {
    c7 = ui.consumeOmakaseWordPure(c7, start10.queue[i].id, 12100 + i).cycle;
  }
  assert.equal(c7.cursor, 20, '7 問消化で前周期末尾 20/20 到達');

  // 7 問目完了後のオンデマンド継ぎ足し（index=7 >= queue.length=7, targetCount=10）
  const refill10 = ui.refillOmakaseQueuePure(
    { queue: start10.queue, targetCount: 10, index: 7 },
    { words, stats: liveStats, shuffle: (a) => a, now: 12200, prevUpdatedAt: c7.updatedAt },
  );
  assert.equal(refill10.refilled, true);
  assert.equal(refill10.cycle.wordIds.length, 20, '新周期は 20 問で生成');
  assert.equal(refill10.cycle.cursor, 0);
  assert.ok(refill10.cycle.updatedAt > c7.updatedAt, '新周期の updatedAt は前周期より厳密に大きい');
  assert.equal(refill10.appended.length, 3, '不足分 3 問を先頭から継ぎ足し');
  assert.equal(refill10.appended[0].id, outsideWeakId, '最新 stats の苦手語が新周期先頭に反映される');
  assert.equal(refill10.cycle.wordIds.includes(justMissedId), false, '今セッションで出た語は新周期から除外され直後再登場しない');

  const full10 = start10.queue.concat(refill10.appended);
  assert.equal(full10.length, 10);
  assert.equal(new Set(full10.map((w) => w.id)).size, 10, '10 問セッション内で重複ゼロ');

  // 3. 残り 7 問で 20 問スタート → 7 問消化後に不足 13 問を継ぎ足し、重複ゼロの 20 問で完走
  const start20 = ui.prepareOmakaseSessionPure({ mode: 'normal', part: 0, count: 20 }, {
    words, stats: {}, shuffle: (a) => a, now: 13000, cycle: partialCycle,
  });
  assert.equal(start20.queue.length, 7);
  assert.equal(start20.targetCount, 20);
  const refill20 = ui.refillOmakaseQueuePure(
    { queue: start20.queue, targetCount: 20, index: 7 },
    { words, stats: liveStats, shuffle: (a) => a, now: 13200, prevUpdatedAt: 13100 },
  );
  assert.equal(refill20.refilled, true);
  assert.equal(refill20.appended.length, 13);
  const full20 = start20.queue.concat(refill20.appended);
  assert.equal(full20.length, 20);
  assert.equal(new Set(full20.map((w) => w.id)).size, 20, '20 問セッション内で重複ゼロ');

  // 4. 小規模テストプール（core 12 語）でも除外後フォールバックで枯渇・無限ループしない
  const smallPool = makeOmakasePool('5', 12, 0).words;
  const excl10 = new Set(smallPool.slice(0, 10).map((w) => w.id));
  const smallCycle = ui.buildOmakaseCyclePure({
    words: smallPool, stats: {}, shuffle: (a) => a, excludeIds: excl10,
  });
  assert.equal(smallCycle.length, 12, '小規模プール時は除外外 2 語＋フォールバック 10 語で全 12 語を安全に返す');
  assert.deepEqual(Array.from(smallCycle.slice(0, 2), (w) => w.id), [smallPool[10].id, smallPool[11].id], '除外外が優先先頭に来る');
});

test('おまかせ周期の旧 word_id 移行・removed 除外・スナップショット targetCount 復元・loadStore 実出現順 TDZ 回帰・共有端末隔離', () => {
  const { ui } = createUiHarness();
  const mig = ui.WORD_ID_MIGRATION;

  // 1. 旧 word_id 移行・removed 除外・重複除去・cursor 連動調整
  const sanitized = ui.sanitizeOmakaseCycles({
    '5': {
      wordIds: ['e5:smith:noun', 'e5:pants:noun', 'e5:trousers:noun', 'e5:apple:noun', 'e5:dog:noun'],
      cursor: 3, // index 0(removed), 1(e4:pants), 2(dup e4:pants) → 有効残存で手前 1 件のため cursor=1 へ調整
      updatedAt: 5000,
    },
    'invalid': { wordIds: ['e5:apple:noun'], cursor: 0, updatedAt: 100 },
  }, mig);
  assert.deepEqual(Object.keys(sanitized), ['5']);
  assert.deepEqual(Array.from(sanitized['5'].wordIds), ['e4:pants:noun', 'e5:apple:noun', 'e5:dog:noun']);
  assert.equal(sanitized['5'].cursor, 1, 'removed/重複の除外分だけ cursor が正しく詰まる');

  // 2. セッションスナップショットは targetCount を保持し、旧スナップショット（targetCount 欠損）も後方互換
  const snap = ui.buildSessionSnapshot({
    learnerNickname: 'taro',
    isPracticing: true,
    quiz: {
      grade: '5', mode: 'normal', part: 0, count: 10, targetCount: 10,
      queue: [{ id: 'e5:apple:noun', grade: '5', part: 1, pos: 'noun', en: 'apple', ja: 'リンゴ' }],
      index: 0, retryMode: true, finished: false,
    },
  }, 1760000000000);
  assert.equal(snap.quiz.targetCount, 10);
  assert.equal(snap.quiz.retryMode, true);
  assert.equal(ui.getSessionTotalCount({ queue: [{ id: 'a' }, { id: 'b' }] }), 2, 'targetCount 欠損時は queue.length へフォールバック');

  // 3. loadStore() 実ファイル出現順 TDZ 回帰（omakaseCycles 復元＆破損/例外時の独立 try/catch 保護＆共有端末隔離）
  const migrationJson = JSON.parse(
    fs.readFileSync(path.join(ROOT, 'site-src', 'app19', 'data', 'word_id_migration.json'), 'utf8'),
  );
  const seededObj = {
    stats: { 'e5:apple:noun': { status: 'mastered', streak: 3, attempts: 3, correct: 3, wrong: 0, lastAt: 100 } },
    sessions: [{ at: 100, grade: '5', mode: 'normal', part: 0, total: 10, correct: 10 }],
    prefs: { grade: '5', mode: 'normal', part: 0, count: 10, hintEnabled: true },
    prefsUpdatedAt: 1760000000100,
    omakaseCycles: {
      '5': { wordIds: ['e5:smith:noun', 'e4:one:other', 'e5:apple:noun'], cursor: 2, updatedAt: 1760000000200 },
      'pre2': { wordIds: ['ep2:test:noun'], cursor: 0, updatedAt: 1760000000300 },
      'bad_grade': { wordIds: ['e5:apple:noun'], cursor: 0, updatedAt: 1 },
    },
    learner: { nickname: 'ほりさん', token: 'tok_omk', id: 77 },
  };
  const seededJson = JSON.stringify(seededObj);

  for (const [label, html] of [['TEMPLATE_HTML', TEMPLATE_HTML], ['BUILT_HTML', BUILT_HTML]]) {
    // 3a. 定数 OMAKASE_CYCLE_SIZE / VALID_OMAKASE_GRADES が loadStore() より前に宣言されている
    const loadIdx = html.indexOf('function loadStore() {');
    assert.ok(html.indexOf('const OMAKASE_CYCLE_SIZE = 20;') < loadIdx, `${label}: OMAKASE_CYCLE_SIZE は loadStore() より前`);
    assert.ok(html.indexOf("const VALID_OMAKASE_GRADES = ['5', '4', '3', 'pre2', '2', 'pre1'];") < loadIdx, `${label}: VALID_OMAKASE_GRADES は loadStore() より前`);

    // 3b. 実ファイル出現順実行で TDZ ゼロ・omakaseCycles 移行復元・他フィールド完全保持
    const start = html.indexOf('  const VALID_GRADE_MODES =');
    const end = html.indexOf('// TESTABLE-APP19-UI-END');
    const slice = html.slice(start, end);
    const storage = new Map([['app19_state_v1', seededJson]]);
    const ctx = vm.createContext({
      isSharedDevice: false,
      isMobile: false,
      localStorage: {
        getItem: (k) => (storage.has(k) ? storage.get(k) : null),
        setItem: (k, v) => { storage.set(k, String(v)); },
        removeItem: (k) => { storage.delete(k); },
      },
      document: { createElement: () => ({ width: 0, height: 0, getContext: () => ({}) }) },
      window: { location: { search: '' }, devicePixelRatio: 1 },
      navigator: { userAgent: '' },
      hostWebgl,
      canvas: {},
      TextDecoder, URLSearchParams, JSON, Object, Array, Number, String, Math, Map, Set, Date, Promise, console,
      Uint8Array, Uint32Array, Float32Array, atob,
      ...(label === 'TEMPLATE_HTML' ? { __WORD_ID_MIGRATION__: migrationJson } : {}),
    });
    vm.runInContext(slice + '\nglobalThis.__res = { store };', ctx);
    const st = ctx.__res.store;
    assert.equal(st.learner?.nickname, 'ほりさん', `${label}: learner 復元`);
    assert.deepEqual(Array.from(st.omakaseCycles['5'].wordIds), ['e5:one:other', 'e5:apple:noun'], `${label}: omakaseCycles 旧ID移行＋removed除外`);
    assert.equal(st.omakaseCycles['5'].cursor, 1, `${label}: omakaseCycles cursor 連動調整`);
    assert.deepEqual(Array.from(st.omakaseCycles['pre2'].wordIds), ['ep2:test:noun'], `${label}: 級別独立保持`);
    assert.equal(st.omakaseCycles['bad_grade'], undefined, `${label}: 不正級キー除外`);

    // 3c. 独立 try/catch 保護：sanitizeOmakaseCycles が例外を投げても learner / stats / sessions / prefs を破棄しない
    const failSlice = html.slice(html.indexOf('  const VALID_GRADE_MODES ='), html.indexOf('  function getWordStat(id)'));
    const failCtx = vm.createContext({
      isSharedDevice: false,
      localStorage: { getItem: () => seededJson, setItem() {}, removeItem() {} },
      sanitizeOmakaseCycles: () => { throw new Error('broken cycle data'); },
      JSON, Object, Array, Number, String, Math,
    });
    vm.runInContext(failSlice + '\nglobalThis.__failStore = store;', failCtx);
    assert.equal(failCtx.__failStore.learner?.token, 'tok_omk', `${label}: cycle破損時も learner 保持`);
    assert.equal(failCtx.__failStore.stats['e5:apple:noun']?.status, 'mastered', `${label}: cycle破損時も stats 保持`);
    assert.equal(failCtx.__failStore.sessions.length, 1, `${label}: cycle破損時も sessions 保持`);
    assert.deepEqual(JSON.parse(JSON.stringify(failCtx.__failStore.omakaseCycles)), {}, `${label}: cycle破損時は {} フォールバック`);

    // 3d. 共有端末（?shared=1）では localStorage の omakaseCycles を読まない・書かない
    const sharedStorage = new Map([['app19_state_v1', seededJson]]);
    const sharedCtx = vm.createContext({
      isSharedDevice: true,
      localStorage: {
        getItem: (k) => (sharedStorage.has(k) ? sharedStorage.get(k) : null),
        setItem: (k, v) => { sharedStorage.set(k, String(v)); },
        removeItem: (k) => { sharedStorage.delete(k); },
      },
      JSON, Object, Array, Number, String, Math,
    });
    vm.runInContext(failSlice + '\nglobalThis.__sharedApi = { store, saveStore };', sharedCtx);
    assert.deepEqual(JSON.parse(JSON.stringify(sharedCtx.__sharedApi.store.omakaseCycles)), {}, `${label}: 共有端末は omakaseCycles を読まない`);
    sharedCtx.__sharedApi.store.omakaseCycles['5'] = { wordIds: ['e5:x:noun'], cursor: 1, updatedAt: 999 };
    sharedCtx.__sharedApi.saveStore();
    assert.equal(sharedStorage.get('app19_state_v1'), seededJson, `${label}: 共有端末は localStorage を書き換えない`);

    // 3e. ランタイム配線契約（初回正誤・スキップ消化・リトライ完了時継ぎ足し・途中終了非リセット・ログアウトクリア）
    assert.match(html, /const omakaseCyclePayload = consumeCurrentOmakaseWord\(target\.id\);\s*\n\s*saveStore\(\);\s*\n\s*pushWordRecordAsync\(target\.id, true, usedHint, elapsedMs, omakaseCyclePayload\);/);
    assert.match(html, /const omakaseCyclePayload = consumeCurrentOmakaseWord\(target\.id\);\s*\n\s*saveStore\(\);\s*\n\s*pushWordRecordAsync\(target\.id, false, usedHint, elapsedMs, omakaseCyclePayload\);/);
    assert.match(html, /quiz\.index\+\+;\s*\n\s*quiz\.hintRevealed = 0;\s*\n\s*quiz\.usedHintThisWord = false;\s*\n\s*quiz\.wordStartedAt = performance\.now\(\);\s*\n\s*refillOmakaseQueueIfNeeded\(\);/);
    assert.match(html, /if \(isSkip && !quiz\.retryMode\) \{[\s\S]*?consumeCurrentOmakaseWord\(skippedWord\?\.id\)[\s\S]*?scheduleOmakaseCycleSync\('omakase_cycle'\)/);
    const stopBody = /function stopPractice\(\) \{([\s\S]*?)\n  \}/.exec(html);
    assert.ok(stopBody && !stopBody[1].includes('omakaseCycles'), `${label}: stopPractice は omakaseCycles をリセットしない`);
  }
});

test('おまかせランタイム VM 検証: 誤答リトライ離脱消化・リトライ復帰後二重消化防止＋端数継ぎ足し・スキップ消化', () => {
  const { words, meta } = makeOmakasePool('5', 60, 0);
  const srcOrder = extractFunctionSource(BUILT_HTML, 'function orderUnseenWave(');
  const srcFour = extractFunctionSource(BUILT_HTML, 'function orderFourPriorityBands(');
  const srcIsOmk = extractFunctionSource(BUILT_HTML, 'function isOmakaseCourse(');
  const srcTotal = extractFunctionSource(BUILT_HTML, 'function getSessionTotalCount(');
  const srcSanE = extractFunctionSource(BUILT_HTML, 'function sanitizeOmakaseCycleEntry(');
  const srcBuildC = extractFunctionSource(BUILT_HTML, 'function buildOmakaseCyclePure(');
  const srcConsP = extractFunctionSource(BUILT_HTML, 'function consumeOmakaseWordPure(');
  const srcRefP = extractFunctionSource(BUILT_HTML, 'function refillOmakaseQueuePure(');
  const srcConsR = extractFunctionSource(BUILT_HTML, 'function consumeCurrentOmakaseWord(');
  const srcRefR = extractFunctionSource(BUILT_HTML, 'function refillOmakaseQueueIfNeeded(');
  const srcAdv = extractFunctionSource(BUILT_HTML, 'function advancePrompt(');
  const srcSub = extractFunctionSource(BUILT_HTML, 'function submitCurrentInput(');

  const initialWords7 = words.slice(13, 20).map((w) => Object.assign({}, w, { accepts: [w.en] }));
  const recordCalls = [];
  const scheduleSyncCalls = [];
  let finishCalls = 0;
  let nowPerf = 5000;
  let nowMs = 1760030000000;

  const store = {
    stats: {},
    sessions: [],
    prefs: { grade: '5', mode: 'normal', part: 0, count: 10 },
    omakaseCycles: {
      '5': { wordIds: words.slice(0, 20).map((w) => w.id), cursor: 13, updatedAt: 1760029999000 },
    },
    learner: { nickname: 'taro', token: 'tok_1', id: 1 },
  };
  const quiz = {
    grade: '5', mode: 'normal', part: 0, pos: 'noun', posTier: 'core', count: 10, hintEnabled: true,
    queue: initialWords7.slice(),
    targetCount: 10,
    index: 0,
    retryMode: false,
    hintRevealed: 0,
    usedHintThisWord: false,
    startedAt: 1000,
    wordStartedAt: 4000,
    correctCount: 0,
    wrongWords: [],
    weakClearedNow: 0,
    finished: false,
  };

  const FakeDate = class extends Date { static now() { return nowMs; } };
  const paperHistory = [];
  const ctx = vm.createContext({
    OMAKASE_CYCLE_SIZE: 20,
    VALID_OMAKASE_GRADES: ['5', '4', '3', 'pre2', '2', 'pre1'],
    SND_BELL: 19, SND_BEEP_ERR: 17, SND_PRINTER_FEED: 18,
    store,
    quiz,
    isPracticing: true,
    simpleMode: true,
    typedBuffer: '',
    paperHistory,
    currentPaperQId: '',
    PAPER_HISTORY_MAX_LINES: 100,
    nextPaperQuestionId() { return 'q_test'; },
    replacePaperHistory(next) {
      paperHistory.length = 0;
      if (Array.isArray(next)) for (const item of next) paperHistory.push(item);
    },
    trimPaperHistory: (arr) => (Array.isArray(arr) ? arr.slice() : []),
    savePaperHistory() {},
    tapeLines: [],
    pendingTapeFeed: 0,
    sessionGymSolvedCount: 0,
    sessionGymLastMilestone: 0,
    performance: { now: () => nowPerf },
    Date: FakeDate,
    Math, Number, String, Array, Object, Set, Map, JSON,
    getGradeMeta: () => meta,
    getLoadedGradeWords: () => words.map((w) => Object.assign({}, w, { accepts: [w.en] })),
    shuffleArray: (a) => a,
    currentWord: () => quiz.queue[Math.min(quiz.index, quiz.queue.length - 1)],
    getWordStat: (id) => {
      if (!store.stats[id]) store.stats[id] = { status: 'new', streak: 0, weakClear: 0, attempts: 0, correct: 0, wrong: 0, lastAt: 0 };
      return store.stats[id];
    },
    advanceGymnopedieCounter: (c, m) => ({ solvedCount: c + 1, lastMilestone: m, shouldTrigger: false }),
    startGymnopedieIfIdle() {},
    makePromptTapeItem: (w) => ({ text: w.ja, kind: 'prompt', lines: [w.ja], wordCount: 1, tier: 'core' }),
    makeCorrectionTapeItem: (en) => ({ text: '→ ' + en, en, kind: 'correct', lines: [en] }),
    promptFeedLines: () => 1,
    correctionFeedLines: () => 1,
    countEnglishWords: () => 1,
    playSfx() {},
    showToast() {},
    updateTopChip() {},
    markPaperFullDirty() {},
    markTapeDirty() {},
    saveStore() {},
    saveSessionSnapshot() {},
    closeAllSheets() {},
    startPractice() {},
    finishSession() { finishCalls++; quiz.finished = true; },
    pushWordRecordAsync(wordId, isCorrect, usedHint, responseMs, omakaseCycle) {
      recordCalls.push({ wordId, isCorrect, omakaseCycle });
    },
    scheduleOmakaseCycleSync(reason) { scheduleSyncCalls.push(reason || 'omakase_cycle'); },
  });

  vm.runInContext(
    [srcOrder, srcFour, srcIsOmk, srcTotal, srcSanE, srcBuildC, srcConsP, srcRefP, srcConsR, srcRefR, srcAdv, srcSub].join('\n')
    + '\nglobalThis.__run = { submitCurrentInput, advancePrompt, setTyped(s) { typedBuffer = s; } };',
    ctx,
  );

  // 1. 1 問目（index=0, cursor 13→14）をスキップ確定 → 1 問消化＆デバウンス同期予約（record.php は呼ばれない）
  nowMs += 100;
  ctx.__run.advancePrompt(true);
  assert.equal(store.omakaseCycles['5'].cursor, 14, 'スキップ確定で cursor 13→14');
  assert.equal(scheduleSyncCalls.length, 1, 'スキップ時に omakase_cycle 同期予約');
  assert.equal(recordCalls.length, 0);
  assert.equal(quiz.index, 1);

  // 2. 2〜6 問目（index=1..5, cursor 14→19）を初回正解 → 毎回 record.php に omakaseCycle を同時送信
  for (let i = 1; i <= 5; i++) {
    nowMs += 100;
    ctx.__run.setTyped(quiz.queue[i].en);
    ctx.__run.submitCurrentInput();
  }
  assert.equal(store.omakaseCycles['5'].cursor, 19);
  assert.equal(quiz.index, 6);
  assert.equal(recordCalls.length, 5);
  assert.equal(recordCalls[4].omakaseCycle.cursor, 19);
  assert.equal(quiz.queue.length, 7, '7 問目消化前はまだ新周期を生成・継ぎ足ししない');

  // 3. 7 問目（周期末尾 index=6）で誤答 → この初回誤答時点で cursor 19→20 へ消化＆record.php 送信＆retryMode=true
  nowMs += 100;
  ctx.__run.setTyped('wrongspell');
  ctx.__run.submitCurrentInput();
  assert.equal(quiz.retryMode, true, '誤答後はリトライ待ち');
  assert.equal(store.omakaseCycles['5'].cursor, 20, '誤答リトライ離脱しても初回誤答時点で消化済み');
  assert.equal(recordCalls.length, 6);
  assert.equal(recordCalls[5].isCorrect, false);
  assert.equal(recordCalls[5].omakaseCycle.cursor, 20);
  assert.equal(quiz.queue.length, 7, 'リトライ待ち中はまだ次問へ進まない');

  // 4. リトライ状態（スナップショット復帰相当）のまま正解スペルを打ち切る → 二重消化せず、かつ不足 3 問を新周期からオンデマンド継ぎ足し！
  nowMs += 100;
  ctx.__run.setTyped(quiz.queue[6].en);
  ctx.__run.submitCurrentInput();
  assert.equal(quiz.retryMode, false);
  assert.equal(recordCalls.length, 6, 'リトライ完了では record.php を二重送信しない');
  assert.equal(quiz.index, 7);
  assert.equal(quiz.queue.length, 10, 'リトライ完了後に不足 3 問が新 20 問周期から継ぎ足される');
  assert.equal(store.omakaseCycles['5'].cursor, 0, '新 20 問周期は未消化 cursor=0 で開始（二重消化ゼロ）');
  assert.equal(store.omakaseCycles['5'].wordIds.length, 20);
  assert.equal(new Set(quiz.queue.map((w) => w.id)).size, 10, '10 問セッション全体で重複ゼロ');
  assert.equal(finishCalls, 0, 'まだ 8〜10 問目が残っているので完走しない');

  // 5. 8〜10 問目を正解して完走 → 新周期の cursor が 3/20 へ進み finishSession が 1 回呼ばれる
  for (let i = 7; i <= 9; i++) {
    nowMs += 100;
    ctx.__run.setTyped(quiz.queue[i].en);
    ctx.__run.submitCurrentInput();
  }
  assert.equal(store.omakaseCycles['5'].cursor, 3, '新周期の先頭 3 問を消化して cursor=3');
  assert.equal(finishCalls, 1, '10 問ちょうどで完走');
});

test('フェーズ16 用紙印字履歴の問単位 FIFO トリム（40 問上限・最大 100 行キャップ・先頭セパレータ保持・旧エントリ互換）', () => {
  const { ui } = createUiHarness();
  assert.equal(ui.PAPER_HISTORY_KEY, 'app19_paper_history_v1');
  assert.equal(ui.PAPER_HISTORY_TTL_MS, 7 * 24 * 60 * 60 * 1000);
  assert.equal(ui.PAPER_HISTORY_MAX_QUESTIONS, 40);
  assert.equal(ui.PAPER_HISTORY_MAX_LINES, 100);

  // 1. 41 問ぶん（Q1 は誤答→誤答→リトライ正解の 3 行、Q1 と Q2 の間にセパレータあり）
  //    40 問上限を超えると Q1 の 3 行と直前の空行・旧セパレータが消え、次のセッション先頭セパレータと Q2〜Q41 が残る
  const entries = [
    { text: '', ok: null, isBlank: true },
    { text: '', ok: null, isSeparator: true, label: '★1 おまかせ' },
    { text: 'APLE', ok: false, strike: true, isBlank: false, qId: 'q1', en: 'apple', ja: 'リンゴ' },
    { text: 'APPL', ok: false, strike: true, isBlank: false, qId: 'q1', en: 'apple', ja: 'リンゴ' },
    { text: 'APPLE', ok: true, strike: false, isBlank: false, isRetry: true, qId: 'q1', en: 'apple', ja: 'リンゴ' },
    { text: '', ok: null, isSeparator: true, label: '★1 P2' },
  ];
  for (let i = 2; i <= 41; i++) {
    entries.push({
      text: `WORD${i}`,
      ok: true,
      strike: false,
      isBlank: false,
      qId: `q${i}`,
      en: `word${i}`,
      ja: `語${i}`,
    });
  }
  const trimmed = JSON.parse(JSON.stringify(ui.trimPaperHistory(entries)));
  assert.equal(trimmed.length, 41, 'Q1（3行）と先頭空行・旧セパレータが消え、次セッション先頭セパレータ + Q2〜Q41 の 41 行が残る');
  assert.equal(trimmed[0].isSeparator, true, 'FIFO 押し出し後に先頭へ来た単一セパレータは保持される');
  assert.equal(trimmed[0].label, '★1 P2');
  assert.equal(trimmed[1].qId, 'q2');
  assert.equal(trimmed[trimmed.length - 1].qId, 'q41');

  // 1b. 先頭の単一セパレータ保持・先頭空行除去・連続セパレータ（空行挟み含む）の最新側畳み込み
  const soloSep = JSON.parse(JSON.stringify(ui.trimPaperHistory([
    { text: '', ok: null, isSeparator: true, label: '★1 おまかせ' },
  ])));
  assert.equal(soloSep.length, 1, '初回スタート直後の [sep] を保持する');
  assert.equal(soloSep[0].isSeparator, true);
  assert.equal(soloSep[0].label, '★1 おまかせ');

  const dupSep = JSON.parse(JSON.stringify(ui.trimPaperHistory([
    { text: '', ok: null, isBlank: true },
    { text: '', ok: null, isSeparator: true, label: '★1 おまかせ' },
    { text: '', ok: null, isBlank: true },
    { text: '', ok: null, isSeparator: true, label: '★2 名詞' },
    { text: 'DOG', ok: true, isBlank: false, qId: 'q1', en: 'dog', ja: '犬' },
    { text: '', ok: null, isSeparator: true, label: '★2 動詞' },
    { text: '', ok: null, isBlank: true },
    { text: '', ok: null, isSeparator: true, label: '★3 実力テスト' },
    { text: 'CAT', ok: true, isBlank: false, qId: 'q2', en: 'cat', ja: '猫' },
  ])));
  assert.equal(dupSep.length, 4, '先頭空行と連続セパレータ（間の空行含む）が最新側 1 つへ畳み込まれる');
  assert.equal(dupSep[0].isSeparator, true);
  assert.equal(dupSep[0].label, '★2 名詞');
  assert.equal(dupSep[1].text, 'DOG');
  assert.equal(dupSep[2].isSeparator, true);
  assert.equal(dupSep[2].label, '★3 実力テスト');
  assert.equal(dupSep[3].text, 'CAT');

  // 2. 40 問ちょうど（ミス＋リトライ正解を含み行数は 41 行）は 1 問も削られない
  const exact40 = [
    { text: 'APLE', ok: false, strike: true, isBlank: false, qId: 'q1', en: 'apple', ja: 'リンゴ' },
    { text: 'APPLE', ok: true, strike: false, isBlank: false, isRetry: true, qId: 'q1', en: 'apple', ja: 'リンゴ' },
  ];
  for (let i = 2; i <= 40; i++) {
    exact40.push({ text: `W${i}`, ok: true, isBlank: false, qId: `q${i}`, en: `w${i}`, ja: `訳${i}` });
  }
  const kept40 = JSON.parse(JSON.stringify(ui.trimPaperHistory(exact40)));
  assert.equal(kept40.length, 41, '40 問ちょうどなら誤答＋リトライ正解を含め全行保持');
  assert.equal(kept40[0].text, 'APLE');
  assert.equal(kept40[1].text, 'APPLE');

  // 3. qId が無い旧エントリでも isRetry / 連続同語フォールバックで 1 問として数える
  const legacy = [
    { text: 'DOGG', ok: false, strike: true, isBlank: false, en: 'dog', ja: '犬' },
    { text: 'DOG', ok: true, strike: false, isBlank: false, isRetry: true, en: 'dog', ja: '犬' },
    { text: 'CATT', ok: false, strike: true, isBlank: false, en: 'cat', ja: '猫' },
    { text: 'CAT', ok: true, strike: false, isBlank: false, en: 'cat', ja: '猫' },
    { text: 'BIRD', ok: true, strike: false, isBlank: false, en: 'bird', ja: '鳥' },
  ];
  const legacyTrim = JSON.parse(JSON.stringify(ui.trimPaperHistory(legacy, { maxQuestions: 2, maxLines: 50 })));
  assert.equal(legacyTrim.length, 3, '旧エントリの dog(2行) が丸ごと消え、cat(2行)+bird(1行) が残る');
  assert.equal(legacyTrim[0].text, 'CATT');
  assert.equal(legacyTrim[2].text, 'BIRD');

  // 4. 空 Enter・試し打ち連打でも maxLines（100 行）を超えず、先頭空行は除去され単一セパレータは保持・連続セパレータは最新のみ残る
  const spam = [];
  for (let i = 0; i < 130; i++) {
    if (i === 30) spam.push({ text: '', ok: null, isBlank: true });
    else if (i === 31) spam.push({ text: '', ok: null, isSeparator: true, label: '★1 おまかせ' });
    else spam.push({ text: `FREE${i}`, ok: null, isBlank: false });
  }
  const spamTrim = JSON.parse(JSON.stringify(ui.trimPaperHistory(spam)));
  assert.ok(spamTrim.length <= 100, `最大 100 行以下: ${spamTrim.length}`);
  assert.equal(spamTrim[0].isSeparator, true, '100 行カット後に先頭空行が除去され、直後の単一セパレータは保持される');
  assert.equal(spamTrim[0].label, '★1 おまかせ');
  assert.equal(spamTrim[1].text, 'FREE32');
  assert.equal(spamTrim[spamTrim.length - 1].text, 'FREE129');
});

test('フェーズ16 用紙印字履歴のローカル保存／復元（7 日 TTL・ユーザー一致・不正破棄・セパレータ単独非永続化）', () => {
  const { ui } = createUiHarness();
  const baseNow = 1760100000000;
  const rows = [
    { text: '', ok: null, isBlank: true },
    { text: '', ok: null, isSeparator: true, label: '★1 おまかせ' },
    { text: 'APPLE', ok: true, isBlank: false, qId: 'q1', en: 'apple', ja: 'リンゴ' },
    { text: '', ok: null, isSeparator: true, label: '★1 P2' },
    { text: 'BOOK', ok: true, isBlank: false, qId: 'q2', en: 'book', ja: '本' },
  ];

  const rec = JSON.parse(JSON.stringify(ui.buildPaperHistoryRecord(rows, '  taro  ', baseNow)));
  assert.equal(rec.version, 1);
  assert.equal(rec.learnerNickname, 'taro');
  assert.equal(rec.updatedAt, baseNow);
  assert.equal(rec.entries.length, 4, '保存時に先頭の孤立空行のみ除去され、先頭セパレータは保持される');
  assert.equal(rec.entries[0].isSeparator, true);
  assert.equal(rec.entries[0].label, '★1 おまかせ');

  // 実質印字判定（セパレータ・空行のみは false、単語ありは true）
  assert.equal(ui.hasSubstantialPaperEntry([]), false);
  assert.equal(ui.hasSubstantialPaperEntry([{ text: '', ok: null, isSeparator: true, label: '★1 おまかせ' }]), false);
  assert.equal(ui.hasSubstantialPaperEntry([{ text: '', ok: null, isBlank: true }]), false);
  assert.equal(ui.hasSubstantialPaperEntry(rec.entries), true);

  // savePaperHistory 実体の動作検証: セパレータ単独では保存せず removeItem、1 問解答後は先頭セパレータ付きで保存
  const saveFnSrc = extractFunctionSource(BUILT_HTML, 'function savePaperHistory()');
  const storageMap = new Map();
  let removedKeys = [];
  const fakeLocalStorage = {
    getItem: (k) => (storageMap.has(k) ? storageMap.get(k) : null),
    setItem: (k, v) => { storageMap.set(k, String(v)); },
    removeItem: (k) => { removedKeys.push(k); storageMap.delete(k); },
  };
  const saveCtx = vm.createContext({
    isSharedDevice: false,
    paperHistory: [{ text: '', ok: null, isSeparator: true, label: '★1 おまかせ' }],
    store: { learner: { nickname: 'taro' } },
    PAPER_HISTORY_KEY: ui.PAPER_HISTORY_KEY,
    buildPaperHistoryRecord: ui.buildPaperHistoryRecord,
    hasSubstantialPaperEntry: ui.hasSubstantialPaperEntry,
    localStorage: fakeLocalStorage,
    Date: { now: () => baseNow },
  });
  vm.runInContext(saveFnSrc, saveCtx);
  saveCtx.savePaperHistory();
  assert.equal(storageMap.has(ui.PAPER_HISTORY_KEY), false, 'セパレータ単独状態は localStorage へ保存しない');
  assert.ok(removedKeys.includes(ui.PAPER_HISTORY_KEY), 'セパレータ単独状態では既存キーを削除する');

  saveCtx.paperHistory.push({ text: 'APPLE', ok: true, isBlank: false, qId: 'q1', en: 'apple', ja: 'リンゴ' });
  saveCtx.savePaperHistory();
  assert.equal(storageMap.has(ui.PAPER_HISTORY_KEY), true, '1 問目解答後は先頭セパレータ＋単語を保存する');
  const savedParsed = JSON.parse(storageMap.get(ui.PAPER_HISTORY_KEY));
  assert.equal(savedParsed.entries.length, 2);
  assert.equal(savedParsed.entries[0].isSeparator, true);
  assert.equal(savedParsed.entries[0].label, '★1 おまかせ');
  assert.equal(savedParsed.entries[1].text, 'APPLE');

  // 同一ユーザー・7 日ちょうど以内は有効
  const okAtLimit = JSON.parse(JSON.stringify(ui.evaluatePaperHistoryRecord(rec, 'taro', baseNow + ui.PAPER_HISTORY_TTL_MS)));
  assert.equal(okAtLimit.valid, true);
  assert.equal(okAtLimit.reason, 'ok');
  assert.equal(okAtLimit.entries.length, 4);

  // 7 日を 1ms でも超えたら期限切れ
  const expired = JSON.parse(JSON.stringify(ui.evaluatePaperHistoryRecord(rec, 'taro', baseNow + ui.PAPER_HISTORY_TTL_MS + 1)));
  assert.equal(expired.valid, false);
  assert.equal(expired.reason, 'expired');

  // 未来時刻（-60001ms 超）も期限不正として拒否
  const futureBad = JSON.parse(JSON.stringify(ui.evaluatePaperHistoryRecord(rec, 'taro', baseNow - 60001)));
  assert.equal(futureBad.valid, false);
  assert.equal(futureBad.reason, 'expired');

  // 別ユーザーは拒否
  const mismatch = JSON.parse(JSON.stringify(ui.evaluatePaperHistoryRecord(rec, 'hanako', baseNow + 1000)));
  assert.equal(mismatch.valid, false);
  assert.equal(mismatch.reason, 'user_mismatch');

  // バージョン不一致・配列欠落・updatedAt 不正は invalid
  assert.equal(ui.evaluatePaperHistoryRecord({ version: 2, updatedAt: baseNow, entries: [] }, 'taro', baseNow).reason, 'invalid');
  assert.equal(ui.evaluatePaperHistoryRecord({ version: 1, updatedAt: 0, entries: [] }, 'taro', baseNow).reason, 'invalid');
  assert.equal(ui.evaluatePaperHistoryRecord({ version: 1, updatedAt: baseNow, entries: null }, 'taro', baseNow).reason, 'invalid');
});

test('フェーズ16 セッション区切り挿入の初回表示・重複防止とコースラベル生成', () => {
  const { ui } = createUiHarness();

  // 1. 白紙・空行のみの初回スタートでも先頭に 1 行セパレータを挿入する（先頭空行は整理）
  const firstFromBlank = JSON.parse(JSON.stringify(ui.appendSessionSeparatorIfNeeded([], '★1 おまかせ')));
  assert.equal(firstFromBlank.length, 1);
  assert.equal(firstFromBlank[0].isSeparator, true);
  assert.equal(firstFromBlank[0].label, '★1 おまかせ');
  assert.equal(firstFromBlank[0].isBlank, false);

  const firstAfterEmptyLines = JSON.parse(JSON.stringify(
    ui.appendSessionSeparatorIfNeeded([{ text: '', ok: null, isBlank: true }, { text: '', ok: null, isBlank: true }], '★1 P1'),
  ));
  assert.equal(firstAfterEmptyLines.length, 1, '先頭空行のみの状態は空行を整理してセパレータ 1 行を置く');
  assert.equal(firstAfterEmptyLines[0].isSeparator, true);
  assert.equal(firstAfterEmptyLines[0].label, '★1 P1');

  // 1b. 初回スタート後に 1 問も解かず別コースへ切替えて再スタートしても重複せず最新コース名へ上書き
  const switchedBeforeAnswer = JSON.parse(JSON.stringify(ui.appendSessionSeparatorIfNeeded(firstFromBlank, '★2 名詞')));
  assert.equal(switchedBeforeAnswer.length, 1);
  assert.equal(switchedBeforeAnswer[0].isSeparator, true);
  assert.equal(switchedBeforeAnswer[0].label, '★2 名詞');

  // 2. 実質履歴があるときは末尾に 1 行追加、連続呼び出しでは末尾ラベルのみ最新へ更新（増殖防止）
  const base = [
    { text: '', ok: null, isSeparator: true, label: '★1 おまかせ' },
    { text: 'APPLE', ok: true, isBlank: false, qId: 'q1', en: 'apple', ja: 'リンゴ' },
  ];
  const s1 = JSON.parse(JSON.stringify(ui.appendSessionSeparatorIfNeeded(base, '★1 P2')));
  assert.equal(s1.length, 3);
  assert.equal(s1[2].isSeparator, true);
  assert.equal(s1[2].label, '★1 P2');

  const s2 = JSON.parse(JSON.stringify(ui.appendSessionSeparatorIfNeeded(s1, '★2 名詞')));
  assert.equal(s2.length, 3, '末尾が既にセパレータなら増やさない');
  assert.equal(s2[2].isSeparator, true);
  assert.equal(s2[2].label, '★2 名詞', '最新コース名へ上書き更新される');

  // 3. formatPaperSessionLabel の各モード表記
  assert.equal(ui.formatPaperSessionLabel({ grade: '5', mode: 'normal', part: 0 }, { coreParts: 14 }), '★1 おまかせ');
  assert.equal(ui.formatPaperSessionLabel({ grade: '5', mode: 'normal', part: 2 }, { coreParts: 14 }), '★1 P2');
  assert.equal(ui.formatPaperSessionLabel({ grade: '5', mode: 'normal', part: 15 }, { coreParts: 14 }), '★1 発展P15');
  assert.equal(ui.formatPaperSessionLabel({ grade: '4', mode: 'pos', pos: 'noun', posTier: 'core' }), '★2 名詞');
  assert.equal(ui.formatPaperSessionLabel({ grade: '4', mode: 'pos', pos: 'noun', posTier: 'extra' }), '★2 発展名詞');
  assert.equal(ui.formatPaperSessionLabel({ grade: '3', mode: 'test' }), '★3 実力テスト');
  assert.equal(ui.formatPaperSessionLabel({ mode: 'weak', weakScope: 'all' }), '全レベル 苦手');
  assert.equal(ui.formatPaperSessionLabel({ mode: 'weak', weakScope: '4' }), '★2 苦手');
});

test('フェーズ16 静的契約: 通常スタート継続・共有端末隔離・区切り描画・カルテ印字履歴・ログアウト/切替白紙化・セパレータ単独ガード', () => {
  for (const html of [TEMPLATE_HTML, BUILT_HTML]) {
    // 1. startPractice シグネチャ維持＋通常 UI 経路は resetVisual=false（印字継続）、?play=1 / __appTest は true 維持
    assert.match(html, /async function startPractice\(opts, resetVisual = true, control = null\) \{/);
    assert.match(html, /btnStart\?\.addEventListener\('click', \(\) => \{ requestGyroTiltPermission\(\); markUserInput\(\); startPractice\(null, false\); \}\);/);
    assert.match(html, /if \(btn\.id === 'btn-start-course'\) \{[\s\S]*?startPractice\(draftCourse, false\);/);
    assert.match(html, /if \(btn\.id === 'btn-res-retry'\) \{ requestGyroTiltPermission\(\); closeAllSheets\(\); startPractice\(null, false\); return; \}/);
    assert.match(html, /startPractice\(\{ part: Math\.min\(maxParts, \(Number\(quiz\.part\) \|\| 0\) \+ 1\) \}, false\);/);
    assert.match(html, /document\.getElementById\('btn-karte-start-weak'\)\?\.addEventListener\('click', \(\) => \{\s*requestGyroTiltPermission\(\);\s*closeAllSheets\(\);\s*startPractice\(\{ mode: 'weak', weakScope: 'all' \}, false\);\s*\}\);/);
    assert.match(html, /startPractice\(\{ grade: g, mode: 'normal', part, pos: safePos, count: 20 \}, false\);/);
    assert.match(html, /pendingStartRequest = pendingReq \|\| \{ opts: null, resetVisual: false \};/);
    assert.match(html, /await startPractice\(Object\.keys\(startOpts\)\.length \? startOpts : null, true, \{ skipConfirm: true, skipAuth: true \}\);/);

    // 2. 共有端末隔離（savePaperHistory / clearPaperHistory / readEvaluatedPaperHistory の先頭で isSharedDevice ガード）
    assert.match(html, /function savePaperHistory\(\) \{\s*if \(isSharedDevice\) return;/);
    assert.match(html, /function clearPaperHistory\(\) \{\s*if \(isSharedDevice\) return;/);
    assert.match(html, /function readEvaluatedPaperHistory\(\) \{\s*if \(isSharedDevice\) return \{ valid: false, reason: 'missing' \};/);

    // 3. 用紙セパレータ描画と待機・紙ズーム時の簡易モード過去履歴表示
    assert.match(html, /function drawPaperSessionSeparator\(ctx, label, y, rightEdge\) \{/);
    assert.match(html, /const isSimpleHistory = !!simpleMode;/);
    assert.match(html, /if \(entry\.isSeparator\) \{\s*drawPaperSessionSeparator\(paperCtx, entry\.label \|\| '', ly, sepRightEdge\);\s*continue;\s*\}/);

    // 4. カルテ印字履歴（セパレータ除外・見出し更新・手動クリアボタン非設置）
    assert.match(html, /const typedRows = paperHistory\.filter\(\(h\) => h && !h\.isBlank && !h\.isSeparator && h\.text\);/);
    assert.match(html, /最近の印字履歴（計 \$\{typedRows\.length\}語）/);
    assert.match(html, /まだタイプされた単語はありません。/);
    assert.doesNotMatch(html, /用紙を白紙にする/, '手動クリアボタンは追加しない');

    // 5. handleLogout・別ニックネーム切替時の白紙化と、起動時待機復元（実質印字あり限定）＋ stopPractice のセパレータ単独白紙化
    const logoutBody = /function handleLogout\(opts\) \{([\s\S]*?)\n  \}/.exec(html);
    assert.ok(logoutBody, 'handleLogout 定義');
    assert.match(logoutBody[1], /clearPaperHistory/);
    assert.match(logoutBody[1], /paperHistory\.length = 0/);
    assert.match(logoutBody[1], /app_reset_paper/);
    assert.match(html, /if \(!resumedPractice\) \{\s*const paperEval = readEvaluatedPaperHistory\(\);\s*if \(paperEval\.valid && hasSubstantialPaperEntry\(paperEval\.entries\)\)/);
    const stopBody = /function stopPractice\(\) \{([\s\S]*?)\n  \}/.exec(html);
    assert.ok(stopBody, 'stopPractice 定義');
    assert.match(stopBody[1], /!hasSubstantialPaperEntry\(paperHistory\)/);
    assert.match(stopBody[1], /paperHistory\.length = 0/);
    assert.match(stopBody[1], /app_reset_paper/);
    assert.match(stopBody[1], /resetPaperViewTracking\(\)/);
  }
});

test('ジャイロ権限再確認 静的契約: #sheet-settings 内の初期 hidden 行・同期再確認・診断 HUD・テストフック・常設トグルなし', () => {
  for (const html of [TEMPLATE_HTML, BUILT_HTML]) {
    // 1. 常設ジャイロ ON/OFF トグルや <input> を置かない既存契約を維持
    assert.doesNotMatch(html, /id="[^"]*gyro[^"]*"/i);
    assert.doesNotMatch(html, /<input[^>]*gyro/i);

    // 2. #tilt-perm-box が #sheet-settings 内の音声・センサー欄に初期 hidden で配置されている（#sheet-course には残らない）
    const courseStart = html.indexOf('<div id="sheet-course"');
    const settingsStart = html.indexOf('<div id="sheet-settings"');
    const karteStart = html.indexOf('<div id="sheet-karte"');
    assert.ok(courseStart > 0 && settingsStart > courseStart && karteStart > settingsStart);
    const courseHtml = html.slice(courseStart, settingsStart);
    const settingsHtml = html.slice(settingsStart, karteStart);
    assert.doesNotMatch(courseHtml, /id="tilt-perm-box"/);
    assert.doesNotMatch(courseHtml, /id="sync-box"/);
    assert.match(
      settingsHtml,
      /<div class="sync-box" id="sync-box">[\s\S]*?<div class="tilt-perm-box settings-tilt-box" id="tilt-perm-box" hidden>[\s\S]*?<span id="tilt-perm-msg"[^>]*>[\s\S]*?<button id="btn-tilt-perm-retry"[^>]*>再確認<\/button>[\s\S]*?<div id="tilt-perm-hint"[^>]*hidden><\/div>[\s\S]*?<\/div>/,
      '#sync-box が先頭側、#tilt-perm-box が音声・センサー欄に配置されている'
    );
    const secTitles = Array.from(settingsHtml.matchAll(/<div class="settings-sec-title">([^<]+)<\/div>/g), (m) => m[1]);
    assert.deepEqual(
      secTitles,
      ['アカウント・クラウド同期', '表示・操作', '音声・センサー', 'その他'],
      '#sheet-settings 内で アカウント・クラウド同期 が先頭（表示・操作より前）に配置されている'
    );

    // 3. retryGyroTiltPermission は async ではなく同期的に gyroBridge.retryPermission() を呼ぶ
    assert.doesNotMatch(html, /async\s+function\s+retryGyroTiltPermission\b/);
    assert.match(html, /function retryGyroTiltPermission\(\) \{ return gyroBridge\.retryPermission\(\); \}/);
    assert.match(html, /onRetryGranted:\s*\(\) => \{\s*showToast\('傾きセンサーを許可しました'\);\s*\}/);

    // 4. 設定シート click 委譲の同期ハンドラ直下から retryGyroTiltPermission() を呼ぶ
    const settingsClickBody = /sheetSettings\?\.addEventListener\('click', \(e\) => \{([\s\S]*?)\n  \}\);/.exec(html);
    assert.ok(settingsClickBody, 'sheetSettings click ハンドラ定義');
    assert.match(settingsClickBody[1], /if \(btn\.id === 'btn-tilt-perm-retry'\) \{\s*(?:\/\/[^\n]*\n\s*)?retryGyroTiltPermission\(\);\s*return;\s*\}/);

    // 5. openSettingsSheet から updateGyroPermissionUi() を呼ぶ
    const openSettingsBody = /function openSettingsSheet\(opts\) \{([\s\S]*?)\n  \}/.exec(html);
    assert.ok(openSettingsBody, 'openSettingsSheet 定義');
    assert.match(openSettingsBody[1], /updateGyroPermissionUi\(\);/);

    // 6. 診断 HUD に GYRO: 行があり、window.__appTest.getGyroState() が readOnly フックとして公開されている
    assert.match(html, /GYRO: \$\{hostGyro\.formatGyroDiagState\(gSt\.permissionState\)\}/);
    assert.match(html, /getGyroState\(\) \{\s*return gyroBridge\.getState\(\);\s*\}/);
    assert.match(html, /testReadOnlyKeys = new Set\(\[[\s\S]*?'getGyroState'/);

    // 7. スタート時の自動要求（1 セッション 1 回）契約はそのまま維持
    assert.match(html, /btnStart\?\.addEventListener\('click', \(\) => \{ requestGyroTiltPermission\(\); markUserInput\(\); startPractice\(null, false\); \}\);/);
  }
  // 共通ホスト展開済み BUILT_HTML 内の同期再確認・prefers-reduced-motion 監視契約
  assert.match(BUILT_HTML, /function retryPermission\(\) \{[\s\S]*?if \(!requiresGyroPermission\(\)\)[\s\S]*?if \(isReducedMotionPreferred\(\)\)[\s\S]*?gyroPermissionAttempted = true;[\s\S]*?win\.DeviceOrientationEvent\.requestPermission\(\)[\s\S]*?gyroRetryBlocked = true;/);
  assert.match(BUILT_HTML, /function isReducedMotionPreferred\(\) \{[\s\S]*?addEventListener\('change', reducedMotionHandler\);/);
});

test('ジャイロ権限再確認 動的挙動: PC/Android非表示・iPadOS拒否表示・再確認許可復帰・再確認拒否の環境別手順・視差軽減', async () => {
  assert.equal(hostGyro.formatGyroDiagState('unsupported'), 'off');
  assert.equal(hostGyro.formatGyroDiagState('denied'), 'denied');
  assert.equal(hostGyro.formatGyroDiagState('idle'), 'idle');
  const GYRO_STORAGE_KEY = 'app19_gyro_granted_v1';

  function createGyroRuntime(opts = {}) {
    let reducedMatches = !!opts.reducedMotion;
    let standaloneMedia = !!opts.standaloneMedia;
    let navStandalone = opts.navigatorStandalone === true;
    const reducedListeners = [];
    const addedEvents = [];
    const docListeners = [];
    const toasts = [];
    let permCallCount = 0;

    const storageMap = new Map();
    if (opts.storedGyroGrant) storageMap.set(GYRO_STORAGE_KEY, '1');
    const fakeStorage = {
      getItem(k) { return storageMap.has(String(k)) ? storageMap.get(String(k)) : null; },
      setItem(k, v) { storageMap.set(String(k), String(v)); },
      removeItem(k) { storageMap.delete(String(k)); },
    };

    const defaultNav = opts.deviceOrientationMode === 'ios'
      ? {
          userAgent: 'Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/17.0 Safari/605.1.15',
          platform: 'MacIntel',
          maxTouchPoints: 5,
        }
      : (opts.deviceOrientationMode === 'android' || opts.deviceOrientationMode === 'android-perm')
        ? {
            userAgent: 'Mozilla/5.0 (Linux; Android 14; Pixel 8) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/159.0.0.0 Mobile Safari/537.36',
            platform: 'Linux armv81',
            maxTouchPoints: 5,
          }
        : {
            userAgent: 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/159.0.0.0 Safari/537.36',
            platform: 'Win32',
            maxTouchPoints: 0,
          };

    const tiltPermBoxEl = { hidden: true };
    const tiltPermMsgEl = { textContent: '' };
    const btnTiltPermRetry = { hidden: false, textContent: '' };
    const tiltPermHintEl = { hidden: true, textContent: '' };

    const fakeDocument = {
      addEventListener(type, fn, capture) {
        docListeners.push({ type, fn, capture: !!capture });
      },
      removeEventListener(type, fn, capture) {
        const cap = !!capture;
        for (let i = docListeners.length - 1; i >= 0; i--) {
          if (docListeners[i].type === type && docListeners[i].fn === fn && docListeners[i].capture === cap) {
            docListeners.splice(i, 1);
          }
        }
      },
    };

    const fakeWindow = {
      navigator: {
        userAgent: opts.userAgent !== undefined ? opts.userAgent : defaultNav.userAgent,
        platform: opts.platform !== undefined ? opts.platform : defaultNav.platform,
        maxTouchPoints: opts.maxTouchPoints !== undefined ? opts.maxTouchPoints : defaultNav.maxTouchPoints,
        get standalone() { return navStandalone; },
      },
      localStorage: fakeStorage,
      matchMedia(q) {
        if (q === '(prefers-reduced-motion: reduce)') {
          return {
            get matches() { return reducedMatches; },
            addEventListener(type, fn) { if (type === 'change') reducedListeners.push(fn); },
          };
        }
        if (q === '(display-mode: standalone)') {
          return { get matches() { return standaloneMedia; } };
        }
        return { matches: false };
      },
      addEventListener(type, fn, opt) {
        addedEvents.push({ type, fn, opt });
      },
    };

    if (opts.deviceOrientationMode === 'ios' || opts.deviceOrientationMode === 'android-perm') {
      fakeWindow.DeviceOrientationEvent = {
        requestPermission() {
          permCallCount++;
          if (typeof opts.onRequestPermission === 'function') {
            return opts.onRequestPermission(permCallCount);
          }
          return Promise.resolve('denied');
        },
      };
    } else if (opts.deviceOrientationMode === 'android') {
      fakeWindow.DeviceOrientationEvent = function DeviceOrientationEvent() {};
    }

    const bridge = hostGyro.createGyroBridge({
      win: fakeWindow,
      doc: fakeDocument,
      nav: fakeWindow.navigator,
      storage: fakeStorage,
      storageEnabled: opts.storageEnabled !== false,
      storageKey: GYRO_STORAGE_KEY,
      onUiUpdate(banner) {
        tiltPermBoxEl.hidden = !banner.visible;
        if (!banner.visible) {
          tiltPermHintEl.hidden = true;
          tiltPermHintEl.textContent = '';
          return;
        }
        tiltPermMsgEl.textContent = banner.message;
        btnTiltPermRetry.hidden = !banner.showRetry;
        if (banner.showRetry && banner.retryLabel) btnTiltPermRetry.textContent = banner.retryLabel;
        tiltPermHintEl.hidden = !banner.hint;
        tiltPermHintEl.textContent = banner.hint;
      },
      onRetryGranted() {
        toasts.push('傾きセンサーを許可しました');
      },
    });

    return {
      api: {
        autoEnableGyroTilt: () => bridge.autoEnable(),
        requestGyroTiltPermission: () => bridge.requestPermission(),
        retryGyroTiltPermission: () => bridge.retryPermission(),
        updateGyroPermissionUi: () => bridge.updateUi(),
        getState: () => {
          const st = bridge.getState();
          return Object.assign({}, st, { diagLabel: hostGyro.formatGyroDiagState(st.permissionState) });
        },
      },
      els: { tiltPermBoxEl, tiltPermMsgEl, btnTiltPermRetry, tiltPermHintEl },
      addedEvents,
      docListeners,
      storageMap,
      toasts,
      getPermCallCount: () => permCallCount,
      dispatchDocEvent(type, target) {
        const snapshot = docListeners.filter((l) => l.type === type);
        const ev = { target: target || null };
        for (const l of snapshot) l.fn(ev);
      },
      setStandalone(media, nav) {
        standaloneMedia = !!media;
        navStandalone = nav === true;
      },
      triggerReducedMotionChange(nextMatches) {
        reducedMatches = !!nextMatches;
        for (const fn of reducedListeners) fn({ matches: reducedMatches });
      },
    };
  }

  // 1a. PC 等（DeviceOrientationEvent 未定義）は unsupported/off でバナー非表示
  {
    const rt = createGyroRuntime({ deviceOrientationMode: 'none' });
    rt.api.autoEnableGyroTilt();
    assert.equal(rt.api.getState().permissionState, 'unsupported');
    assert.equal(rt.api.getState().diagLabel, 'off');
    assert.equal(rt.els.tiltPermBoxEl.hidden, true);
  }

  // 1b. Android 等（requestPermission なし）は auto でリスナー登録・バナー非表示
  {
    const rt = createGyroRuntime({ deviceOrientationMode: 'android' });
    rt.api.autoEnableGyroTilt();
    assert.equal(rt.api.getState().permissionState, 'auto');
    assert.equal(rt.api.getState().listenerActive, true);
    assert.equal(rt.addedEvents.filter((e) => e.type === 'deviceorientation').length, 1);
    assert.equal(rt.els.tiltPermBoxEl.hidden, true);
  }

  // 1c. iPadOS 相当で未試行（idle）は設定シート内に「未確認」＋「確認する」ボタンを表示する
  {
    const rt = createGyroRuntime({ deviceOrientationMode: 'ios' });
    rt.api.autoEnableGyroTilt();
    assert.equal(rt.api.getState().permissionState, 'idle');
    assert.equal(rt.els.tiltPermBoxEl.hidden, false);
    assert.equal(rt.els.tiltPermMsgEl.textContent, '未確認');
    assert.equal(rt.els.btnTiltPermRetry.hidden, false);
    assert.equal(rt.els.btnTiltPermRetry.textContent, '確認する');
    assert.equal(rt.els.tiltPermHintEl.hidden, true);
  }

  // 2 & 3. iPadOS 相当：初回スタートで denied → 拒否表示（ヒント未表示）→ 再確認で granted → 「許可済み」（ボタン・ヒント非表示）＋有効化＋トースト
  {
    let nextResult = 'denied';
    const rt = createGyroRuntime({
      deviceOrientationMode: 'ios',
      onRequestPermission: () => Promise.resolve(nextResult),
    });
    rt.api.autoEnableGyroTilt();
    rt.api.requestGyroTiltPermission();
    await Promise.resolve();
    await Promise.resolve();

    assert.equal(rt.getPermCallCount(), 1);
    assert.equal(rt.api.getState().permissionState, 'denied');
    assert.equal(rt.api.getState().retryBlocked, false);
    assert.equal(rt.els.tiltPermBoxEl.hidden, false);
    assert.equal(rt.els.tiltPermMsgEl.textContent, '傾きの許可がオフです');
    assert.equal(rt.els.btnTiltPermRetry.hidden, false);
    assert.equal(rt.els.btnTiltPermRetry.textContent, '再確認');
    assert.equal(rt.els.tiltPermHintEl.hidden, true);

    // 2 回目のスタート時自動要求は 1 セッション 1 回ガードで再呼出されない
    rt.api.requestGyroTiltPermission();
    await Promise.resolve();
    assert.equal(rt.getPermCallCount(), 1);

    // 手動「再確認」で granted が返るとリスナー有効化・設定シート内で「許可済み」（ボタン・ヒント非表示）・トースト表示
    nextResult = 'granted';
    rt.api.retryGyroTiltPermission();
    await Promise.resolve();
    await Promise.resolve();

    assert.equal(rt.getPermCallCount(), 2);
    assert.equal(rt.api.getState().permissionState, 'granted');
    assert.equal(rt.api.getState().retryBlocked, false);
    assert.equal(rt.api.getState().listenerActive, true);
    assert.equal(rt.addedEvents.filter((e) => e.type === 'deviceorientation').length, 1);
    assert.equal(rt.els.tiltPermBoxEl.hidden, false);
    assert.equal(rt.els.tiltPermMsgEl.textContent, '許可済み');
    assert.equal(rt.els.btnTiltPermRetry.hidden, true);
    assert.equal(rt.els.tiltPermHintEl.hidden, true);
    assert.deepEqual(rt.toasts, ['傾きセンサーを許可しました']);
  }

  // 4. 再確認でも denied / error が返ると環境別（Safari タブ / PWA standalone）の復帰手順を 2 行目表示
  {
    const rt = createGyroRuntime({
      deviceOrientationMode: 'ios',
      standaloneMedia: false,
      navigatorStandalone: false,
      onRequestPermission: () => Promise.resolve('denied'),
    });
    rt.api.requestGyroTiltPermission();
    await Promise.resolve();
    await Promise.resolve();
    assert.equal(rt.els.tiltPermHintEl.hidden, true);

    // Safari タブで再確認しても denied
    rt.api.retryGyroTiltPermission();
    await Promise.resolve();
    await Promise.resolve();
    assert.equal(rt.api.getState().permissionState, 'denied');
    assert.equal(rt.api.getState().retryBlocked, true);
    assert.equal(rt.els.tiltPermBoxEl.hidden, false);
    assert.equal(rt.els.btnTiltPermRetry.hidden, false);
    assert.equal(rt.els.tiltPermHintEl.hidden, false);
    assert.equal(rt.els.tiltPermHintEl.textContent, 'このタブを閉じて、新しいタブで開き直してください');

    // PWA standalone（display-mode: standalone）へ切り替えると PWA 用手順に変化
    rt.setStandalone(true, false);
    rt.api.updateGyroPermissionUi();
    assert.equal(rt.els.tiltPermHintEl.hidden, false);
    assert.equal(rt.els.tiltPermHintEl.textContent, 'アプリを下からスワイプで完全終了し、開き直してください');

    // PWA standalone（navigator.standalone === true）でも同様
    rt.setStandalone(false, true);
    rt.api.updateGyroPermissionUi();
    assert.equal(rt.els.tiltPermHintEl.textContent, 'アプリを下からスワイプで完全終了し、開き直してください');
  }

  // 4b. 再確認で同期例外が起きても error + retryBlocked となり安全に復帰手順を表示
  {
    const rt = createGyroRuntime({
      deviceOrientationMode: 'ios',
      onRequestPermission: () => { throw new Error('NotAllowedError'); },
    });
    rt.api.retryGyroTiltPermission();
    assert.equal(rt.api.getState().permissionState, 'error');
    assert.equal(rt.api.getState().retryBlocked, true);
    assert.equal(rt.els.tiltPermBoxEl.hidden, false);
    assert.equal(rt.els.tiltPermHintEl.hidden, false);
    assert.equal(rt.els.tiltPermHintEl.textContent, 'このタブを閉じて、新しいタブで開き直してください');
  }

  // 5. prefers-reduced-motion: reduce ON 時は reduced 扱い・1 行案内のみ・再確認ボタン＆ヒント非表示・change 追従
  {
    const rt = createGyroRuntime({
      deviceOrientationMode: 'ios',
      reducedMotion: true,
      onRequestPermission: () => Promise.resolve('granted'),
    });
    rt.api.requestGyroTiltPermission();
    await Promise.resolve();

    assert.equal(rt.getPermCallCount(), 0, 'reduced-motion ON 時は requestPermission を呼ばない');
    assert.equal(rt.api.getState().permissionState, 'reduced');
    assert.equal(rt.els.tiltPermBoxEl.hidden, false);
    assert.equal(rt.els.tiltPermMsgEl.textContent, '「視差効果を減らす」がオンのため傾きは無効です');
    assert.equal(rt.els.btnTiltPermRetry.hidden, true);
    assert.equal(rt.els.tiltPermHintEl.hidden, true);

    // reduced-motion を OFF に変更すると再確認できる denied 状態へ追従
    rt.triggerReducedMotionChange(false);
    assert.equal(rt.api.getState().permissionState, 'denied');
    assert.equal(rt.els.tiltPermBoxEl.hidden, false);
    assert.equal(rt.els.btnTiltPermRetry.hidden, false);

    // 再度 ON に戻すと reduced 表示へ戻る
    rt.triggerReducedMotionChange(true);
    assert.equal(rt.api.getState().permissionState, 'reduced');
    assert.equal(rt.els.btnTiltPermRetry.hidden, true);
  }

  // 6. isAppleTouchDevice 判定：iPhone / 旧iPad / iPadOS 13+ は true、Android Chrome 151+・macOS・Windows タッチ PC は false
  assert.equal(hostGyro.isAppleTouchDevice({ userAgent: 'Mozilla/5.0 (iPhone; CPU iPhone OS 17_0 like Mac OS X)', platform: 'iPhone', maxTouchPoints: 5 }), true);
  assert.equal(hostGyro.isAppleTouchDevice({ userAgent: 'Mozilla/5.0 (iPad; CPU OS 12_5 like Mac OS X)', platform: 'iPad', maxTouchPoints: 5 }), true);
  assert.equal(hostGyro.isAppleTouchDevice({ userAgent: 'Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) AppleWebKit/605.1.15 Safari/605.1.15', platform: 'MacIntel', maxTouchPoints: 5 }), true);
  assert.equal(hostGyro.isAppleTouchDevice({ userAgent: 'Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) AppleWebKit/605.1.15 Safari/605.1.15', platform: 'MacIntel', maxTouchPoints: 0 }), false);
  assert.equal(hostGyro.isAppleTouchDevice({ userAgent: 'Mozilla/5.0 (Linux; Android 14; Pixel 8) AppleWebKit/537.36 Chrome/159.0.0.0 Mobile Safari/537.36', platform: 'Linux armv81', maxTouchPoints: 5 }), false);
  assert.equal(hostGyro.isAppleTouchDevice({ userAgent: 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 Chrome/159.0.0.0 Safari/537.36', platform: 'Win32', maxTouchPoints: 10 }), false);

  // 7. Android Chrome 151+ 相当（Android UA + requestPermission あり）：起動直後 0 タップで自動有効化＆permissionAttempted 未消費
  {
    const rt = createGyroRuntime({
      deviceOrientationMode: 'android-perm',
      onRequestPermission: () => Promise.resolve('granted'),
    });
    rt.api.autoEnableGyroTilt();
    await Promise.resolve();
    await Promise.resolve();

    assert.equal(rt.getPermCallCount(), 1, 'Android Chrome 151+ は起動時にサイレント許可を 1 回試みる');
    assert.equal(rt.api.getState().appleTouchDevice, false);
    assert.equal(rt.api.getState().listenerActive, true);
    assert.equal(rt.api.getState().permissionState, 'granted');
    assert.equal(rt.api.getState().permissionAttempted, false, 'サイレント許可では gyroPermissionAttempted を消費しない');
    assert.equal(rt.storageMap.get(GYRO_STORAGE_KEY), '1', 'granted 履歴を localStorage へ保存');
    assert.equal(rt.addedEvents.filter((e) => e.type === 'deviceorientation').length, 1);

    // 既に listenerActive === true のため、その後の操作で requestGyroTiltPermission を呼んでも再要求しない
    rt.api.requestGyroTiltPermission();
    await Promise.resolve();
    assert.equal(rt.getPermCallCount(), 1);
  }

  // 7b. Android Chrome 151+ 相当で prefers-reduced-motion: reduce ON 時は requestPermission を一切呼ばない
  {
    const rt = createGyroRuntime({
      deviceOrientationMode: 'android-perm',
      reducedMotion: true,
      onRequestPermission: () => Promise.resolve('granted'),
    });
    rt.api.autoEnableGyroTilt();
    await Promise.resolve();
    assert.equal(rt.getPermCallCount(), 0);
    assert.equal(rt.api.getState().listenerActive, false);
    assert.equal(rt.api.getState().permissionState, 'reduced');
  }

  // 7c. Android Chrome 151+ 相当で起動時 reject / denied の場合は idle 維持・エラー/トーストなし・後続ユーザー操作で再試行可能
  {
    let step = 0;
    const rt = createGyroRuntime({
      deviceOrientationMode: 'android-perm',
      onRequestPermission: () => {
        step++;
        if (step === 1) return Promise.reject(new Error('NotAllowedError'));
        return Promise.resolve('granted');
      },
    });
    rt.api.autoEnableGyroTilt();
    await Promise.resolve();
    await Promise.resolve();

    assert.equal(rt.getPermCallCount(), 1);
    assert.equal(rt.api.getState().permissionState, 'idle', '起動時 reject では idle を維持');
    assert.equal(rt.api.getState().permissionAttempted, false, '後続ユーザー操作を塞がない');
    assert.equal(rt.api.getState().listenerActive, false);
    assert.deepEqual(rt.toasts, []);

    // 後のユーザー操作で再試行し granted になれる
    rt.api.requestGyroTiltPermission();
    await Promise.resolve();
    await Promise.resolve();
    assert.equal(rt.getPermCallCount(), 2);
    assert.equal(rt.api.getState().permissionState, 'granted');
    assert.equal(rt.api.getState().listenerActive, true);
  }
  {
    let step = 0;
    const rt = createGyroRuntime({
      deviceOrientationMode: 'android-perm',
      storedGyroGrant: true,
      onRequestPermission: () => {
        step++;
        if (step === 1) return Promise.resolve('denied');
        return Promise.resolve('granted');
      },
    });
    rt.api.autoEnableGyroTilt();
    await Promise.resolve();
    await Promise.resolve();

    assert.equal(rt.getPermCallCount(), 1);
    assert.equal(rt.api.getState().permissionState, 'idle', '起動時 denied でも idle を維持して操作フォールバック');
    assert.equal(rt.api.getState().permissionAttempted, false);
    assert.equal(rt.storageMap.has(GYRO_STORAGE_KEY), false, 'denied で許可履歴を削除');
    assert.deepEqual(rt.toasts, []);

    rt.api.requestGyroTiltPermission();
    await Promise.resolve();
    await Promise.resolve();
    assert.equal(rt.getPermCallCount(), 2);
    assert.equal(rt.api.getState().permissionState, 'granted');
    assert.equal(rt.api.getState().listenerActive, true);
  }

  // 8. iPadOS 相当・過去許可履歴あり：起動直後は無操作要求せず、任意要素の初回タップ／クリックで自動復元
  {
    const rt = createGyroRuntime({
      deviceOrientationMode: 'ios',
      storedGyroGrant: true,
      onRequestPermission: () => Promise.resolve('granted'),
    });
    rt.api.autoEnableGyroTilt();
    assert.equal(rt.getPermCallCount(), 0, 'iPadOS では起動直後に無操作 requestPermission を呼ばない');
    assert.equal(rt.api.getState().permissionState, 'idle');
    assert.equal(rt.api.getState().storedGestureAttached, true);

    // 任意の画面要素の初回 touchend で自動発火
    const fakeCourseBtn = { closest: () => null };
    rt.dispatchDocEvent('touchend', fakeCourseBtn);
    await Promise.resolve();
    await Promise.resolve();

    assert.equal(rt.getPermCallCount(), 1);
    assert.equal(rt.api.getState().listenerActive, true);
    assert.equal(rt.api.getState().permissionState, 'granted');
    assert.equal(rt.api.getState().storedGestureAttached, false, '初回発火後は document フックを解除');

    // 直後の click でも二重発火しない
    rt.dispatchDocEvent('click', fakeCourseBtn);
    await Promise.resolve();
    assert.equal(rt.getPermCallCount(), 1);
  }

  // 8b. iPadOS 相当・過去許可履歴ありでも #btn-tilt-perm-retry の操作時は初回フックを素通りして retryGyroTiltPermission に委ねる
  {
    const rt = createGyroRuntime({
      deviceOrientationMode: 'ios',
      storedGyroGrant: true,
      onRequestPermission: () => Promise.resolve('granted'),
    });
    rt.api.autoEnableGyroTilt();
    assert.equal(rt.api.getState().storedGestureAttached, true);

    const retryBtnTarget = { closest: (sel) => (sel === '#btn-tilt-perm-retry' ? { id: 'btn-tilt-perm-retry' } : null) };
    rt.dispatchDocEvent('click', retryBtnTarget);
    assert.equal(rt.getPermCallCount(), 0, '#btn-tilt-perm-retry クリック時は初回タップフックを素通り');
    assert.equal(rt.api.getState().permissionAttempted, false);

    // 続く設定シート側ハンドラの retryGyroTiltPermission() が 1 回だけ実行される
    rt.api.retryGyroTiltPermission();
    await Promise.resolve();
    await Promise.resolve();
    assert.equal(rt.getPermCallCount(), 1);
    assert.equal(rt.api.getState().listenerActive, true);
    assert.equal(rt.api.getState().storedGestureAttached, false);
    assert.deepEqual(rt.toasts, ['傾きセンサーを許可しました']);
  }

  // 9. iPadOS 相当・初回（未許可）：任意クリックでは発火せず、granted で履歴保存・denied で履歴クリア
  {
    const rt = createGyroRuntime({
      deviceOrientationMode: 'ios',
      storedGyroGrant: false,
      onRequestPermission: () => Promise.resolve('granted'),
    });
    rt.api.autoEnableGyroTilt();
    assert.equal(rt.api.getState().storedGestureAttached, false, '未許可端末ではグローバル初回タップフックを貼らない');
    rt.dispatchDocEvent('click', { closest: () => null });
    assert.equal(rt.getPermCallCount(), 0, '未許可端末で無関係なタップをしても requestPermission は呼ばれない');

    // 関連操作（#btn-view / 3D キャンバス / 練習開始）から同期要求して granted → 許可履歴を保存
    rt.api.requestGyroTiltPermission();
    await Promise.resolve();
    await Promise.resolve();
    assert.equal(rt.getPermCallCount(), 1);
    assert.equal(rt.api.getState().listenerActive, true);
    assert.equal(rt.storageMap.get(GYRO_STORAGE_KEY), '1');
  }
  {
    // 過去許可履歴がある状態で denied になったら許可履歴をクリアする
    const rt = createGyroRuntime({
      deviceOrientationMode: 'ios',
      storedGyroGrant: true,
      onRequestPermission: () => Promise.resolve('denied'),
    });
    rt.api.autoEnableGyroTilt();
    rt.dispatchDocEvent('click', { closest: () => null });
    await Promise.resolve();
    await Promise.resolve();
    assert.equal(rt.getPermCallCount(), 1);
    assert.equal(rt.api.getState().permissionState, 'denied');
    assert.equal(rt.storageMap.has(GYRO_STORAGE_KEY), false, 'denied 時は許可履歴を削除して次回無関係タップでの再表示を防ぐ');
  }
  {
    // 9b. 共有端末（storageEnabled: false）では localStorage へ一切読み書きしない
    const rt = createGyroRuntime({
      deviceOrientationMode: 'ios',
      storedGyroGrant: true,
      storageEnabled: false,
      onRequestPermission: () => Promise.resolve('denied'),
    });
    rt.api.autoEnableGyroTilt();
    assert.equal(rt.api.getState().storedGrant, false, '共有端末は既存履歴を読まない');
    assert.equal(rt.api.getState().storedGestureAttached, false);
    rt.api.requestGyroTiltPermission();
    await Promise.resolve();
    await Promise.resolve();
    assert.equal(rt.storageMap.get(GYRO_STORAGE_KEY), '1', '共有端末は localStorage を削除・書き換えしない');
  }
});

test('ジャイロ起動自動有効化＆案Aトリガー拡張 静的契約: ログイン・設定で呼ばず、視点・3Dキャンバス・カルテ・検索・結果再開で同期呼出', () => {
  for (const html of [TEMPLATE_HTML, BUILT_HTML]) {
    // 1. ログイン・設定ボタンでは requestGyroTiltPermission() を呼ばない
    assert.match(html, /btnUserBadge\?\.addEventListener\('click', \(\) => \{ markUserInput\(\); openSettingsSheet\(\{ focusAuth: true \}\); \}\);/);
    assert.match(html, /btnSettings\?\.addEventListener\('click', \(\) => \{ markUserInput\(\); openSettingsSheet\(\); \}\);/);
    // 2. #btn-view・3D キャンバス click/touchend・カルテ苦手・検索結果・結果シート再開で同期的に requestGyroTiltPermission() を呼ぶ
    assert.match(html, /btnView\.addEventListener\('click', \(\) => \{\s*requestGyroTiltPermission\(\);/);
    assert.match(html, /function onCanvasGyroGesture\(\) \{\s*if \(anySheetOpen\(\)\) return;\s*requestGyroTiltPermission\(\);\s*\}\s*canvas\.addEventListener\('touchend', onCanvasGyroGesture, \{ passive: true \}\);\s*canvas\.addEventListener\('click', onCanvasGyroGesture\);/);
    assert.match(html, /document\.getElementById\('btn-karte-start-weak'\)\?\.addEventListener\('click', \(\) => \{\s*requestGyroTiltPermission\(\);/);
    assert.match(html, /if \(btn\.dataset\.practiceGrade\) \{\s*(?:\/\/[^\n]*\n\s*)?requestGyroTiltPermission\(\);/);
    assert.match(html, /if \(btn\.id === 'btn-res-retry'\) \{ requestGyroTiltPermission\(\); closeAllSheets\(\); startPractice\(null, false\); return; \}/);
    assert.match(html, /if \(btn\.id === 'btn-res-next'\) \{\s*requestGyroTiltPermission\(\);/);
    // 4. 許可履歴キーは端末ローカルのみ＋共有端末は storageEnabled: !isSharedDevice で完全隔離
    assert.match(html, /storageEnabled:\s*!isSharedDevice,\s*\n\s*storageKey:\s*'app19_gyro_granted_v1',/);
  }
  // 3. 過去許可履歴フックで #btn-tilt-perm-retry を除外（共通ホスト optional/gyro-bridge.js）
  assert.match(BUILT_HTML, /retryButtonSelector = typeof cfg\.retryButtonSelector === 'string' \? cfg\.retryButtonSelector : '#btn-tilt-perm-retry';/);
  assert.match(BUILT_HTML, /target\.closest\(retryButtonSelector\)/);
});

test('待機時ボタン上下分離＆設定シート＆プレイ中バー整理: DOM構造・排他非表示・排他開閉・__appTest互換の静的契約', () => {
  for (const html of [TEMPLATE_HTML, BUILT_HTML]) {
    // 1. 下部バー .corner-bar は 3 ボタン（＋共有端末用 #btn-shared-switch で計 4 要素）の確定順序
    const cornerMatch = html.match(/<div class="corner-bar">([\s\S]*?)<\/div>/);
    assert.ok(cornerMatch, '.corner-bar が存在する');
    const cornerIds = Array.from(cornerMatch[1].matchAll(/id="([^"]+)"/g), (m) => m[1]);
    assert.deepEqual(cornerIds, [
      'btn-start',
      'btn-course',
      'btn-user-badge',
      'btn-shared-switch',
    ]);

    // 1b. 右上バー .corner-bar-top は「検索」「カルテ」「視点」「全画面」「設定」の 5 ボタン確定順序
    const cornerTopMatch = html.match(/<div class="corner-bar-top" aria-label="待機メニュー">([\s\S]*?)<\/div>/);
    assert.ok(cornerTopMatch, '.corner-bar-top が存在する');
    const cornerTopIds = Array.from(cornerTopMatch[1].matchAll(/id="([^"]+)"/g), (m) => m[1]);
    assert.deepEqual(cornerTopIds, [
      'btn-word-search',
      'btn-karte',
      'btn-view',
      'btn-fullscreen',
      'btn-settings',
    ]);

    // 1c. .corner-bar-top の配置・安全領域・狭幅対応・練習中／紙ズーム中の非表示ルール
    assert.match(
      html,
      /\.corner-bar-top\s*\{\s*position:\s*fixed;\s*right:\s*max\(12px,\s*env\(safe-area-inset-right\)\);\s*top:\s*max\(12px,\s*env\(safe-area-inset-top\)\);\s*z-index:\s*20;\s*display:\s*flex;\s*flex-wrap:\s*wrap;\s*justify-content:\s*flex-end;/,
    );
    assert.match(
      html,
      /body\.is-practicing \.corner-bar-top\s*\{\s*opacity:\s*0;\s*pointer-events:\s*none;\s*transform:\s*translateY\(-10px\);\s*\}/,
    );
    assert.match(
      html,
      /body\.is-paper-zoom \.corner-bar-top\s*\{\s*opacity:\s*0;\s*pointer-events:\s*none;\s*transform:\s*translateY\(-10px\);\s*\}/,
    );
    assert.match(
      html,
      /\.corner-bar-top\s*\{\s*right:\s*max\(8px,\s*env\(safe-area-inset-right\)\);\s*top:\s*max\(8px,\s*env\(safe-area-inset-top\)\);\s*gap:\s*4px;\s*max-width:\s*calc\(100vw - 16px\);\s*\}/,
    );
    assert.match(
      html,
      /body:not\(\.is-practicing\):not\(\.is-paper-zoom\) \.bgm-pill\s*\{\s*top:\s*max\(44px,\s*calc\(env\(safe-area-inset-top\) \+ 42px\)\);\s*\}/,
    );

    // 2. .play-bar は #btn-case-play・#chip-tier-extra を含まない 5 要素
    const playMatch = html.match(/<div class="play-bar"[^>]*>([\s\S]*?)<\/div>/);
    assert.ok(playMatch, '.play-bar が存在する');
    const playIds = Array.from(playMatch[1].matchAll(/id="([^"]+)"/g), (m) => m[1]);
    assert.deepEqual(playIds, [
      'btn-course-chip',
      'btn-hint',
      'btn-simple-play',
      'btn-fullscreen-play',
      'btn-exit-play',
    ]);

    // 3. #sheet-settings 内に設定コントロール＋#tilt-perm-box＋#sync-box が揃う（全画面ボタンは .corner-bar-top へ移設済み）
    const settingsStart = html.indexOf('<div id="sheet-settings"');
    const karteStart = html.indexOf('<div id="sheet-karte"');
    assert.ok(settingsStart > 0 && karteStart > settingsStart);
    const settingsHtml = html.slice(settingsStart, karteStart);
    for (const id of [
      'btn-case', 'btn-simple',
      'btn-mute', 'tilt-perm-box', 'btn-tilt-perm-retry', 'sync-box', 'sync-auth-form', 'btn-diag',
    ]) {
      assert.ok(settingsHtml.includes(`id="${id}"`), `#sheet-settings 内に ${id} が存在する`);
    }
    assert.ok(!settingsHtml.includes('id="settings-row-fullscreen"'), '#sheet-settings 内に settings-row-fullscreen が残っていないこと');
    assert.ok(!settingsHtml.includes('id="btn-fullscreen"'), '#sheet-settings 内に btn-fullscreen が重複配置されていないこと');
    assert.match(settingsHtml, /data-close="sheet-settings"/);

    // 4. anySheetOpen / closeAllSheets / __appTest.openSheet('settings' / 'course-auth')
    assert.match(html, /function anySheetOpen\(\) \{[\s\S]*?sheetSettings && sheetSettings\.classList\.contains\('open'\)/);
    assert.match(html, /function closeAllSheets\(\) \{[\s\S]*?if \(sheetSettings\) sheetSettings\.classList\.remove\('open'\);/);
    assert.match(html, /else if \(which === 'settings'\) openSettingsSheet\(\);/);
    assert.match(html, /else if \(which === 'course-auth'\) openSettingsSheet\(\{ focusAuth: true, authPrompt: true \}\);/);
  }
});

test('紙テクスチャ 4096/25.2 拡張＆2048/12.6 自動フォールバック＆シェーダー非クランプ分離の検証', () => {
  const { ui } = createUiHarness();

  // 1. resolvePaperTexConfig: MAX_TEXTURE_SIZE >= 4096 は高解像度、未満は 2048 へ自動フォールバック
  assert.equal(ui.PAPER_SPAN_DIST, 25.2);
  const hi = JSON.parse(JSON.stringify(ui.resolvePaperTexConfig(4096)));
  assert.deepEqual(hi, { texH: 4096, spanDist: 25.2, activeY: 4000, headerBaseY: 3573, isFallback: false });
  assert.deepEqual(JSON.parse(JSON.stringify(ui.resolvePaperTexConfig(16384))), hi);

  const lo = JSON.parse(JSON.stringify(ui.resolvePaperTexConfig(2048)));
  assert.deepEqual(lo, { texH: 2048, spanDist: 12.6, activeY: 1952, headerBaseY: 1525, isFallback: true });
  assert.deepEqual(JSON.parse(JSON.stringify(ui.resolvePaperTexConfig(0))), lo);
  assert.deepEqual(JSON.parse(JSON.stringify(ui.resolvePaperTexConfig(NaN))), lo);

  // 2. 4096 構成での部分更新帯域計算（activeY=4000 → bandY=3964, bandH=132）
  const band4k = ui.computePaperActiveBand(4000, 4096);
  assert.ok(band4k);
  assert.equal(band4k.bandY, 3964);
  assert.equal(band4k.bandH, 132);
  assert.equal(band4k.bandY + band4k.bandH, 4096);
  assert.equal(ui.computePaperActiveBand(4000 + 71.52, 4096), null);

  // 3. シェーダー（VS_PBR / FS_TW / FS_PROPS）の UV 非クランプ・vPaperMeta 分離・uPaperSpan 配線
  const shaders = fs.readFileSync(path.join(ROOT, 'site-src', 'app19', 'core', 'src', 'shaders.blood'), 'utf8');
  const vs = shaderConstSlice(shaders, 'VS_PBR');
  const tw = shaderConstSlice(shaders, 'FS_TW');
  const props = shaderConstSlice(shaders, 'FS_PROPS');
  assert.match(vs, /uniform float uPaperSpan;/);
  assert.match(vs, /out vec2 vPaperMeta;/);
  assert.match(vs, /float tv = 1\.0 - distBottom \/ paperSpan;/);
  assert.doesNotMatch(vs, /clamp\(1\.0 - distBottom \/ 12\.6/, 'VS_PBR の紙 UV クランプは撤廃済み');
  assert.doesNotMatch(vs, /clamp\(1\.0 - distSlot \/ 14\.2/, 'VS_PBR のテープ UV クランプは撤廃済み');
  assert.match(tw, /in vec2 vPaperMeta;/);
  assert.match(tw, /uniform float uPaperSpan;/);
  assert.match(tw, /float inTexY = smoothstep\(0\.001, 0\.004, vUv\.y\) \* smoothstep\(0\.999, 0\.996, vUv\.y\);/);
  assert.match(tw, /float topAge = smoothstep\(0\.82, 1\.0, vPaperMeta\.y\)/);
  assert.match(tw, /float rollShade = mix\(1\.0, 0\.86, smoothstep\(1\.008, 0\.063, vPaperMeta\.x\)\);/);
  assert.match(props, /in vec2 vPaperMeta;/);
  assert.match(props, /float inTapeY = smoothstep\(0\.001, 0\.004, vUv\.y\) \* smoothstep\(0\.999, 0\.996, vUv\.y\);/);

  // 4. template.html / index.html 側の上端安全クリップと MAX_TEXTURE_SIZE 自動判定配線
  assert.match(BUILT_HTML, /gl\.getParameter\(gl\.MAX_TEXTURE_SIZE\)/);
  for (const html of [TEMPLATE_HTML, BUILT_HTML]) {
    assert.match(html, /applyPaperTexConfig\(resolvePaperTexConfig\(info\.maxTextureSize\)\)/);
    assert.match(html, /app_set_paper_config/);
    assert.match(html, /paperCtx\.rect\(0, 6, w, h - 12\);\s*\n\s*paperCtx\.clip\(\);/);
  }
});

test('Phase 2 共通ホスト基盤移行契約: 画質リセット導線・学習キャッシュ共有端末隔離・app_apply_view_config・bakeStagesAsync・--opt 2', () => {
  for (const html of [TEMPLATE_HTML, BUILT_HTML]) {
    // 画質リセット導線（#diag ボタン行＋#sheet-settings その他セクション、待機バーは無変更）
    assert.match(html, /id="btn-perf-reset"/);
    assert.match(html, /id="btn-settings-perf-reset"/);
    const diagIdx = html.indexOf('id="btn-diag"');
    const settingsResetIdx = html.indexOf('id="btn-settings-perf-reset"');
    assert.ok(diagIdx > 0 && settingsResetIdx > diagIdx, '#btn-settings-perf-reset は #btn-diag の下に配置される');
    assert.match(html, /const PERF_STORAGE_KEY = 'gakusyu-app19-perf-v1';/);
    assert.match(html, /storageEnabled:\s*!isSharedDevice,\s*\n\s*storageKey:\s*PERF_STORAGE_KEY,/);
    assert.match(html, /wasmExports\.app_apply_view_config\(appHandle, rw, rh, w, h, qualityTier\)/);
    assert.match(html, /hostWebgl\.bakeStagesAsync\(3,\s*\(step\) => \{\s*wasmExports\.app_bake\(appHandle, step\);\s*\}\)/);
  }
  // ビルド済み HTML に Blood3DHost プレースホルダが残らず、5 モジュールが展開済みであること
  assert.doesNotMatch(BUILT_HTML, /__BLOOD3D_HOST_JS__/);
  assert.match(BUILT_HTML, /Blood3DHost\.drs/);
  assert.match(BUILT_HTML, /Blood3DHost\.webgl/);
  assert.match(BUILT_HTML, /Blood3DHost\.audio/);
  assert.match(BUILT_HTML, /Blood3DHost\.diag/);
  assert.match(BUILT_HTML, /Blood3DHost\.gyro/);
  // build_single.sh が --opt 2 と bundle_single_html を使用していること
  const buildSh = fs.readFileSync(path.join(ROOT, 'site-src', 'app19', 'tools', 'build_single.sh'), 'utf8');
  assert.match(buildSh, /--opt 2/);
  assert.doesNotMatch(buildSh, /--opt z/);
  assert.match(buildSh, /bundle_single_html/);
});

// ===== バックスペース長押し連続削除（3D BS キー＋物理 Backspace）回帰テスト =====

function createBsRepeatHarness(initialText = 'ABCD', opts = {}) {
  const block = extractBetween(
    TEMPLATE_HTML,
    '// TESTABLE-APP19-BS-REPEAT-START',
    '// TESTABLE-APP19-BS-REPEAT-END',
  );
  let nowMs = typeof opts.initialNow === 'number' ? opts.initialNow : 1000;
  let nextTimerId = 1;
  const timers = new Map();

  function fakeSetTimeout(fn, ms) {
    const id = nextTimerId++;
    timers.set(id, { id, fn, at: nowMs + ms, interval: null });
    return id;
  }
  function fakeClearTimeout(id) {
    timers.delete(id);
  }
  function fakeSetInterval(fn, ms) {
    const id = nextTimerId++;
    timers.set(id, { id, fn, at: nowMs + ms, interval: ms });
    return id;
  }
  function fakeClearInterval(id) {
    timers.delete(id);
  }
  function advanceTime(deltaMs) {
    const target = nowMs + deltaMs;
    while (true) {
      let earliest = null;
      for (const t of timers.values()) {
        if (t.at <= target && (!earliest || t.at < earliest.at || (t.at === earliest.at && t.id < earliest.id))) {
          earliest = t;
        }
      }
      if (!earliest) break;
      nowMs = earliest.at;
      if (earliest.interval !== null) {
        earliest.at = nowMs + earliest.interval;
      } else {
        timers.delete(earliest.id);
      }
      earliest.fn();
    }
    nowMs = target;
  }

  let buffer = String(initialText);
  let blocked = !!opts.blocked;
  let wasmReady = opts.wasmReady !== false;
  let heldState = false;
  const events = [];
  const capturedIds = [];
  const releasedCaptureIds = [];
  let wakeCount = 0;

  const ctx = vm.createContext({
    Number,
    Math,
    Infinity,
    performance: { now: () => nowMs },
  });
  vm.runInContext(
    block + '\nglobalThis.__bs = { KEY_BS_IDX, BS_REPEAT_DELAY_MS, BS_REPEAT_INTERVAL_MS, BS_KEY_REPEAT_MIN_MS, shouldIgnoreCanvasPointerDown, createBsRepeatController };',
    ctx,
  );

  const ctrl = ctx.__bs.createBsRepeatController({
    now: () => nowMs,
    setTimeout: fakeSetTimeout,
    clearTimeout: fakeClearTimeout,
    setInterval: fakeSetInterval,
    clearInterval: fakeClearInterval,
    getBufferLength: () => buffer.length,
    isBlocked: () => blocked,
    isWasmReady: () => wasmReady,
    pressHeld: () => {
      heldState = true;
      buffer = buffer.slice(0, -1);
      events.push({ type: 'pressHeld', at: nowMs, buffer });
    },
    releaseHeld: () => {
      heldState = false;
      events.push({ type: 'releaseHeld', at: nowMs, buffer });
    },
    fireRepeatKey: () => {
      buffer = buffer.slice(0, -1);
      events.push({ type: 'fireRepeat', at: nowMs, buffer });
    },
    fireSingleKey: () => {
      buffer = buffer.slice(0, -1);
      events.push({ type: 'fireSingle', at: nowMs, buffer });
    },
    onWake: () => {
      wakeCount++;
    },
    onCapture: (pid) => { capturedIds.push(pid); },
    onReleaseCapture: (pid) => { releasedCaptureIds.push(pid); },
  });

  return {
    consts: ctx.__bs,
    ctrl,
    advanceTime,
    getBuffer: () => buffer,
    setBuffer: (v) => { buffer = String(v); },
    setBlocked: (v) => { blocked = !!v; },
    setWasmReady: (v) => { wasmReady = !!v; },
    isHeld: () => heldState,
    getEvents: () => events,
    getWakeCount: () => wakeCount,
    getTimerCount: () => timers.size,
    capturedIds,
    releasedCaptureIds,
  };
}

test('BS 長押し連続削除 (3D BS): 初回単発→380ms待機→85ms間隔で連続削除し、空で自動停止＆キー解放（二重発火なし）', () => {
  const h = createBsRepeatHarness('ABCD');
  assert.equal(h.consts.KEY_BS_IDX, 19);
  assert.equal(h.consts.BS_REPEAT_DELAY_MS, 380);
  assert.equal(h.consts.BS_REPEAT_INTERVAL_MS, 85);
  assert.equal(h.consts.BS_KEY_REPEAT_MIN_MS, 70);

  // 1. 初回押下で厳密に 1 文字のみ削除（二重発火なし）＆押し込み保持開始
  assert.equal(h.ctrl.isActive(), false);
  assert.equal(h.ctrl.startPointer(7), true);
  assert.equal(h.ctrl.isActive(), true);
  assert.equal(h.getBuffer(), 'ABC');
  assert.equal(h.isHeld(), true);
  assert.equal(h.getEvents().length, 1);
  assert.equal(h.getEvents()[0].type, 'pressHeld');
  assert.deepEqual(h.capturedIds, [7]);

  // 2. 379ms まではリピート発火しない
  h.advanceTime(379);
  assert.equal(h.getBuffer(), 'ABC');
  assert.equal(h.getEvents().length, 1);

  // 3. 380ms で 2 文字目が削除され、85ms 間隔リピートに入る
  h.advanceTime(1);
  assert.equal(h.getBuffer(), 'AB');
  assert.equal(h.getEvents().length, 2);
  assert.equal(h.getEvents()[1].type, 'fireRepeat');

  // 4. +84ms ではまだ発火せず、+85ms で 3 文字目が削除される
  h.advanceTime(84);
  assert.equal(h.getBuffer(), 'AB');
  h.advanceTime(1);
  assert.equal(h.getBuffer(), 'A');
  assert.equal(h.getEvents().length, 3);

  // 5. さらに +85ms で 4 文字目が削除されて空になり、即自動停止＋キー解放＋タイマー全クリア
  h.advanceTime(85);
  assert.equal(h.getBuffer(), '');
  assert.equal(h.isHeld(), false);
  assert.equal(h.ctrl.isActive(), false);
  assert.equal(h.getTimerCount(), 0);
  assert.deepEqual(h.releasedCaptureIds, [7]);
  assert.deepEqual(
    h.getEvents().map((e) => e.type),
    ['pressHeld', 'fireRepeat', 'fireRepeat', 'fireRepeat', 'releaseHeld'],
  );

  // 6. 空になった後に時間を進めても一切連打・描画復帰しない
  const wakeBefore = h.getWakeCount();
  h.advanceTime(500);
  assert.equal(h.getEvents().length, 5);
  assert.equal(h.getWakeCount(), wakeBefore);

  // 7. 初回押下時にすでに空のとき：現行互換の単発空打ち 1 回のみ、連続リピートは開始しない
  const hEmpty = createBsRepeatHarness('');
  assert.equal(hEmpty.ctrl.startPointer(9), false);
  assert.deepEqual(hEmpty.getEvents().map((e) => e.type), ['fireSingle']);
  assert.equal(hEmpty.isHeld(), false);
  assert.equal(hEmpty.getTimerCount(), 0);
  hEmpty.advanceTime(1000);
  assert.equal(hEmpty.getEvents().length, 1);

  // 8. 残り 1 文字の状態で押したとき：初回 1 文字削除で空になり、リピートを張らず即キー解放
  const hOne = createBsRepeatHarness('X');
  assert.equal(hOne.ctrl.startPointer(11), false);
  assert.equal(hOne.getBuffer(), '');
  assert.equal(hOne.isHeld(), false);
  assert.equal(hOne.getTimerCount(), 0);
  assert.deepEqual(hOne.getEvents().map((e) => e.type), ['pressHeld', 'releaseHeld']);
});

test('BS 長押し連続削除 (3D BS): pointerup / pointercancel / blur / BS キー外移動 / シート展開で即停止＆キー解放', () => {
  // 1. pointerup（別 pointerId は無視し、対象 pointerId で即停止＆解放）
  {
    const h = createBsRepeatHarness('ABCDEFG');
    h.ctrl.startPointer(3);
    h.advanceTime(380); // AB... -> 2文字削除済み ('ABCDE')
    assert.equal(h.getBuffer(), 'ABCDE');
    assert.equal(h.ctrl.stopPointer(99), false);
    assert.equal(h.isHeld(), true);
    assert.equal(h.ctrl.stopPointer(3), true);
    assert.equal(h.isHeld(), false);
    assert.equal(h.getTimerCount(), 0);
    h.advanceTime(500);
    assert.equal(h.getBuffer(), 'ABCDE');
  }

  // 2. pointercancel / lostpointercapture 経路（stopPointer）
  {
    const h = createBsRepeatHarness('ABCDEFG');
    h.ctrl.startPointer(4);
    h.advanceTime(200);
    h.ctrl.stopPointer(4);
    assert.equal(h.isHeld(), false);
    assert.equal(h.getTimerCount(), 0);
    h.advanceTime(500);
    assert.equal(h.getBuffer(), 'ABCDEF');
  }

  // 3. blur / visibilitychange / pagehide / stopPractice 経路（stopAll）
  {
    const h = createBsRepeatHarness('ABCDEFG');
    h.ctrl.startPointer(5);
    h.advanceTime(380);
    assert.equal(h.getBuffer(), 'ABCDE');
    h.ctrl.stopAll();
    assert.equal(h.isHeld(), false);
    assert.equal(h.getTimerCount(), 0);
    h.advanceTime(500);
    assert.equal(h.getBuffer(), 'ABCDE');
  }

  // 4. ポインタが BS キー（19）上にある間は継続、キー外（別キー 18 や -1）へ移動したら即停止＆解放
  {
    const h = createBsRepeatHarness('ABCDEFG');
    h.ctrl.startPointer(6);
    assert.equal(h.ctrl.isTrackingPointer(6), true);
    assert.equal(h.ctrl.isTrackingPointer(7), false);
    assert.equal(h.ctrl.onPointerMove(6, 19), false);
    assert.equal(h.isHeld(), true);
    assert.equal(h.ctrl.onPointerMove(7, -1), false); // 別指の移動では止まらない
    assert.equal(h.isHeld(), true);
    assert.equal(h.ctrl.onPointerMove(6, 18), true); // L キーへズレた
    assert.equal(h.isHeld(), false);
    assert.equal(h.getTimerCount(), 0);
    h.advanceTime(600);
    assert.equal(h.getBuffer(), 'ABCDEF');
  }

  // 5. リピート中にシート展開（isBlocked=true）されたら自動停止＆解放
  {
    const h = createBsRepeatHarness('ABCDEFG');
    h.ctrl.startPointer(8);
    h.setBlocked(true);
    h.advanceTime(400);
    assert.equal(h.isHeld(), false);
    assert.equal(h.getTimerCount(), 0);
    assert.equal(h.getBuffer(), 'ABCDEF');
  }
});

test('BS 長押し連続削除 (物理キーボード): Backspace のみ 70ms スロットル付きで e.repeat 許可、他キーの e.repeat は無視、blur で解放', () => {
  const h = createBsRepeatHarness('ABCD');

  // 1. 他キー（文字・Enter・Space）の e.repeat は引き続き無視される
  for (const key of ['a', 'Enter', ' ', 'z']) {
    const r = h.ctrl.handlePhysicalKeydown({ key, repeat: true });
    assert.equal(r.fired, false, `${key} の repeat は発火しない`);
    assert.equal(r.preventDefault, false);
  }
  assert.equal(h.getBuffer(), 'ABCD');

  // 2. 初回 Backspace 押下で 1 文字削除＆押し込み状態保持
  const first = h.ctrl.handlePhysicalKeydown({ key: 'Backspace', repeat: false });
  assert.deepEqual(JSON.parse(JSON.stringify(first)), { handled: true, preventDefault: true, fired: true });
  assert.equal(h.getBuffer(), 'ABC');
  assert.equal(h.isHeld(), true);

  // 3. 70ms 未満（+50ms）の Backspace repeat はスロットルで抑止
  h.advanceTime(50);
  const tooFast = h.ctrl.handlePhysicalKeydown({ key: 'Backspace', repeat: true });
  assert.equal(tooFast.fired, false);
  assert.equal(tooFast.preventDefault, true);
  assert.equal(h.getBuffer(), 'ABC');

  // 4. 70ms 到達（さらに +20ms）で Backspace repeat が発火
  h.advanceTime(20);
  const rep1 = h.ctrl.handlePhysicalKeydown({ key: 'Backspace', repeat: true });
  assert.deepEqual(JSON.parse(JSON.stringify(rep1)), { handled: true, preventDefault: true, fired: true });
  assert.equal(h.getBuffer(), 'AB');

  // 5. さらに 70ms ごとに連続削除し、空になったら repeat を弾く
  h.advanceTime(70);
  assert.equal(h.ctrl.handlePhysicalKeydown({ key: 'Backspace', repeat: true }).fired, true);
  assert.equal(h.getBuffer(), 'A');
  h.advanceTime(70);
  assert.equal(h.ctrl.handlePhysicalKeydown({ key: 'Backspace', repeat: true }).fired, true);
  assert.equal(h.getBuffer(), '');
  h.advanceTime(100);
  const whenEmpty = h.ctrl.handlePhysicalKeydown({ key: 'Backspace', repeat: true });
  assert.equal(whenEmpty.fired, false);
  assert.equal(whenEmpty.preventDefault, false);

  // 6. シート展開中（blocked=true）は Backspace repeat も弾く
  h.setBuffer('XY');
  h.setBlocked(true);
  h.advanceTime(100);
  assert.equal(h.ctrl.handlePhysicalKeydown({ key: 'Backspace', repeat: true }).fired, false);
  assert.equal(h.getBuffer(), 'XY');

  // 7. blur / visibilitychange / pagehide 相当（stopAll）で物理 Backspace 押し込み状態も解放される
  assert.equal(h.isHeld(), true);
  h.ctrl.stopAll();
  assert.equal(h.isHeld(), false);

  // 8. 通常の keyup 経路（handlePhysicalBackspaceUp）でも解放される
  h.setBlocked(false);
  h.ctrl.handlePhysicalKeydown({ key: 'Backspace', repeat: false });
  assert.equal(h.isHeld(), true);
  h.ctrl.handlePhysicalBackspaceUp();
  assert.equal(h.isHeld(), false);
});

test('BS 長押し連続削除 static contract (template.html): 構文正当性・二重発火防止・全停止トリガー配線', () => {
  // テンプレート内スクリプト全体の構文検証（__WORD_ID_MIGRATION__ と __BLOOD3D_HOST_JS__ をダミー置換）
  const tmplScript = extractInlineScript(TEMPLATE_HTML)
    .replace(/__WORD_ID_MIGRATION__/g, '{}')
    .replace(/__BLOOD3D_HOST_JS__/g, '')
    .replace(/__GYMNOPEDIE_JS__/g, '');
  assert.doesNotThrow(() => new vm.Script(tmplScript), 'template.html インラインスクリプト構文チェック');

  // 定数とコントローラ定義
  assert.match(TEMPLATE_HTML, /const KEY_BS_IDX = 19;/);
  assert.match(TEMPLATE_HTML, /const BS_REPEAT_DELAY_MS = 380;/);
  assert.match(TEMPLATE_HTML, /const BS_REPEAT_INTERVAL_MS = 85;/);
  assert.match(TEMPLATE_HTML, /const BS_KEY_REPEAT_MIN_MS = 70;/);
  assert.match(TEMPLATE_HTML, /function createBsRepeatController\(deps\)/);

  // pointerdown は BS キー時に startPointer して return し、app_pointer(1) との二重発火を防ぐ（かつ wakeLoop(true) 不使用）
  const downBody = /canvas\.addEventListener\('pointerdown', \(e\) => \{([\s\S]*?)\n  \}\);/.exec(TEMPLATE_HTML);
  assert.ok(downBody, 'canvas pointerdown ハンドラ');
  assert.match(downBody[1], /if \(hitNow === KEY_BS_IDX\) \{\s*bsRepeat\.startPointer\(e\.pointerId\);\s*return;\s*\}/);
  assert.match(downBody[1], /if \(hitKey === KEY_BS_IDX\) \{\s*bsRepeat\.startPointer\(e\.pointerId\);\s*return;\s*\}/);
  assert.doesNotMatch(downBody[1], /wakeLoop\(true\)/);

  // pointermove はタッチ含む追跡中 pointerId の座標を評価し、キー外移動で即停止する
  const moveBody = /canvas\.addEventListener\('pointermove', \(e\) => \{([\s\S]*?)\n  \}\);/.exec(TEMPLATE_HTML);
  assert.ok(moveBody, 'canvas pointermove ハンドラ');
  assert.match(moveBody[1], /bsRepeat\.isTrackingPointer\(e\.pointerId\)/);
  assert.match(moveBody[1], /bsRepeat\.onPointerMove\(e\.pointerId, hoverKey\)/);

  // 既存 pointerup リスナを壊さず、別リスナで全終了イベントを捕捉
  assert.match(TEMPLATE_HTML, /canvas\.addEventListener\('pointerup', \(e\) => \{ finishZoomDeskTap\(e, false\); finishPeekDrag\(e, false\); finishPaperDrag\(e, false\); \}\);/);
  assert.match(TEMPLATE_HTML, /canvas\.addEventListener\('pointerup', \(e\) => \{ bsRepeat\.stopPointer\(e\.pointerId\); \}\);/);
  assert.match(TEMPLATE_HTML, /canvas\.addEventListener\('pointercancel', \(e\) => \{ bsRepeat\.stopPointer\(e\.pointerId\); \}\);/);
  assert.match(TEMPLATE_HTML, /canvas\.addEventListener\('lostpointercapture', \(e\) => \{ bsRepeat\.stopPointer\(e\.pointerId\); \}\);/);
  assert.match(TEMPLATE_HTML, /window\.addEventListener\('pointerup', \(e\) => \{ bsRepeat\.stopPointer\(e\.pointerId\); \}\);/);
  assert.match(TEMPLATE_HTML, /window\.addEventListener\('pointercancel', \(e\) => \{ bsRepeat\.stopPointer\(e\.pointerId\); \}\);/);

  // blur / pagehide / visibilitychange(hidden) / 状態遷移時の全停止
  assert.match(TEMPLATE_HTML, /window\.addEventListener\('blur', \(\) => \{\s*stopBsRepeat\(\);\s*\}\);/);
  assert.match(TEMPLATE_HTML, /window\.addEventListener\('pagehide', \(\) => \{\s*stopBsRepeat\(\);/);
  assert.match(TEMPLATE_HTML, /if \(document\.hidden\) \{\s*stopBsRepeat\(\);/);
  assert.match(TEMPLATE_HTML, /function stopPractice\(\) \{\s*if \(typeof stopBsRepeat === 'function'\) stopBsRepeat\(\);/);
  assert.match(TEMPLATE_HTML, /function advancePrompt\(isSkip\) \{\s*if \(typeof stopBsRepeat === 'function'\) stopBsRepeat\(\);/);
  assert.match(TEMPLATE_HTML, /function finishSession\(\) \{\s*quiz\.finished = true;\s*if \(typeof stopBsRepeat === 'function'\) stopBsRepeat\(\);/);
  assert.match(TEMPLATE_HTML, /function closeAllSheets\(\) \{[\s\S]*?resetPeekTilt\(\);\s*if \(typeof stopBsRepeat === 'function'\) stopBsRepeat\(\);/);

  // 物理キーボード keydown は repeat 時に Backspace のみ連続削除を許可しつつ他ゲーム対象キーは preventDefault、keyup でも resolvePhysicalKeyIdx 経由で Backspace 解放
  const keydownBody = /window\.addEventListener\('keydown', \(e\) => \{([\s\S]*?)\n  \}\);/.exec(TEMPLATE_HTML);
  assert.ok(keydownBody, 'window keydown ハンドラ');
  assert.match(keydownBody[1], /const keyIdx = resolvePhysicalKeyIdx\(e\);/);
  assert.match(keydownBody[1], /const isBackspace = keyIdx === KEY_BS_IDX;/);
  assert.match(keydownBody[1], /if \(e\.repeat\) \{[\s\S]*?anySheetOpen\(\) \|\| isEditableFocusElement\(document\.activeElement\)[\s\S]*?if \(isBackspace\) \{[\s\S]*?bsRepeat\.handlePhysicalKeydown\(e\)[\s\S]*?if \(keyIdx !== undefined \|\| isTab\) \{\s*e\.preventDefault\(\);\s*\}/);
  const keyupBody = /window\.addEventListener\('keyup', \(e\) => \{([\s\S]*?)\n  \}\);/.exec(TEMPLATE_HTML);
  assert.ok(keyupBody, 'window keyup ハンドラ');
  assert.match(keyupBody[1], /const keyIdx = resolvePhysicalKeyIdx\(e\);/);
  assert.match(keyupBody[1], /if \(keyIdx === KEY_BS_IDX\) \{\s*bsRepeat\.handlePhysicalBackspaceUp\(\);\s*return;\s*\}/);
});

test('3D キー長押しコンテキストメニュー抑止・右クリックガード・CSS・音声解禁非干渉の検証', () => {
  // 1. 動的検証: shouldIgnoreCanvasPointerDown（マウス右/中ボタンのみ無視、左ボタン・タッチ・ペンは許可）
  const h = createBsRepeatHarness('ABCDE');
  const ignoreDown = h.consts.shouldIgnoreCanvasPointerDown;
  assert.equal(ignoreDown({ pointerType: 'mouse', button: 2 }), true, 'マウス右クリックは無視');
  assert.equal(ignoreDown({ pointerType: 'mouse', button: 1 }), true, 'マウス中クリックは無視');
  assert.equal(ignoreDown({ pointerType: 'mouse', button: 0 }), false, 'マウス左クリックは許可');
  assert.equal(ignoreDown({ pointerType: 'mouse' }), false, 'button 未設定の合成イベントは許可');
  assert.equal(ignoreDown({ pointerType: 'touch', button: 0 }), false, 'タッチは許可');
  assert.equal(ignoreDown({ pointerType: 'touch', button: 2 }), false, 'タッチは button 値に関わらず許可');
  assert.equal(ignoreDown({ pointerType: 'pen', button: 0 }), false, 'ペンは許可');

  // 2. 動的検証: bsRepeat.isActive() の遷移（window contextmenu 条件抑止の根拠）
  assert.equal(h.ctrl.isActive(), false, '通常時は isActive=false（シート内入力欄の右クリックを邪魔しない）');
  h.ctrl.startPointer(21);
  assert.equal(h.ctrl.isActive(), true, '3D BS 長押し中は isActive=true');
  h.ctrl.onPointerMove(21, -1);
  assert.equal(h.ctrl.isActive(), false, 'BS キー外へズレたら即 isActive=false');
  h.ctrl.startPointer(22);
  assert.equal(h.ctrl.isActive(), true);
  h.ctrl.stopAll();
  assert.equal(h.ctrl.isActive(), false, 'stopAll 後は isActive=false');
  // 物理 Backspace のみ押下中は 3D ポインタ長押しではないため isActive=false
  h.ctrl.handlePhysicalKeydown({ key: 'Backspace', repeat: false });
  assert.equal(h.ctrl.isActive(), false);
  h.ctrl.handlePhysicalBackspaceUp();

  // 3. template.html とビルド済み index.html の BS リピートブロック一致
  assert.equal(
    extractBetween(BUILT_HTML, '// TESTABLE-APP19-BS-REPEAT-START', '// TESTABLE-APP19-BS-REPEAT-END'),
    extractBetween(TEMPLATE_HTML, '// TESTABLE-APP19-BS-REPEAT-START', '// TESTABLE-APP19-BS-REPEAT-END'),
  );

  // 4. 静的契約: template.html / built index.html の両方で CSS・イベント抑止・音声解禁経路を確認
  for (const html of [TEMPLATE_HTML, BUILT_HTML]) {
    const glCss = /#gl\s*\{([^}]+)\}/.exec(html);
    assert.ok(glCss, '#gl CSS ルールが存在');
    assert.match(glCss[1], /touch-action:\s*none;/);
    assert.match(glCss[1], /user-select:\s*none;/);
    assert.match(glCss[1], /-webkit-user-select:\s*none;/);
    assert.match(glCss[1], /-webkit-touch-callout:\s*none;/);
    assert.match(glCss[1], /-webkit-tap-highlight-color:\s*transparent;/);

    // html, body へ -webkit-touch-callout: none を付けて .sheet 内入力欄へ継承させない
    const bodyCss = /html,\s*body\s*\{([^}]+)\}/.exec(html);
    assert.ok(bodyCss, 'html, body CSS ルールが存在');
    assert.doesNotMatch(bodyCss[1], /-webkit-touch-callout:\s*none/);

    // canvas 常時抑止（contextmenu / selectstart / dragstart）と条件付き touchstart・window contextmenu
    assert.match(html, /canvas\.addEventListener\('contextmenu', \(e\) => \{ e\.preventDefault\(\); \}\);/);
    assert.match(html, /canvas\.addEventListener\('selectstart', \(e\) => \{ e\.preventDefault\(\); \}\);/);
    assert.match(html, /canvas\.addEventListener\('dragstart', \(e\) => \{ e\.preventDefault\(\); \}\);/);
    assert.match(
      html,
      /canvas\.addEventListener\('touchstart', \(e\) => \{\s*if \(!anySheetOpen\(\) && bsRepeat\.isActive\(\)\) e\.preventDefault\(\);\s*\}, \{ passive: false \}\);/,
    );
    assert.match(
      html,
      /window\.addEventListener\('contextmenu', \(e\) => \{\s*if \(bsRepeat\.isActive\(\)\) e\.preventDefault\(\);\s*\}\);/,
    );

    // canvas pointerdown 先頭にマウス右/中クリックガード
    const downBody = /canvas\.addEventListener\('pointerdown', \(e\) => \{([\s\S]*?)\n  \}\);/.exec(html);
    assert.ok(downBody, 'canvas pointerdown ハンドラ');
    assert.match(downBody[1], /^\s*if \(shouldIgnoreCanvasPointerDown\(e\)\) return;/);
    assert.doesNotMatch(downBody[1], /wakeLoop\(true\)/);

    // 既存の iPadOS Safari 音声解禁・ジャイロ許可経路が維持されていること
    assert.match(html, /canvas\.addEventListener\('pointerup', ensureAudioIfNeeded\);/);
    assert.match(html, /canvas\.addEventListener\('touchend', ensureAudioIfNeeded, \{ passive: true \}\);/);
    assert.match(html, /canvas\.addEventListener\('click', ensureAudioIfNeeded\);/);
    assert.match(html, /canvas\.addEventListener\('touchend', onCanvasGyroGesture, \{ passive: true \}\);/);
    assert.match(html, /canvas\.addEventListener\('click', onCanvasGyroGesture\);/);
  }
});

test('全方位多端末対応（app20 準拠）契約: detectDeviceProfile・PC画素上限・Desktop学習/30fps防衛・html.is-low-tier・VRAM最適化・ゼロアロケーション同梱', () => {
  // 1. 動的検証: detectDeviceProfile による 4 段階プロファイルと PC 画素上限 / DPR / useHighResTextures
  const mkGl = (maxTex, renderer) => ({
    MAX_TEXTURE_SIZE: 0x0D33,
    RENDERER: 0x1F01,
    VENDOR: 0x1F00,
    getParameter(p) {
      if (p === 0x0D33) return maxTex;
      if (p === 0x9246) return renderer;
      if (p === 0x1F01) return renderer;
      return '';
    },
    getExtension(name) {
      return name === 'WEBGL_debug_renderer_info' ? { UNMASKED_RENDERER_WEBGL: 0x9246, UNMASKED_VENDOR_WEBGL: 0x9245 } : null;
    },
  });
  const winDesk = { matchMedia: () => ({ matches: false }) };
  const navHigh = { userAgent: 'Mozilla/5.0 (Windows NT 10.0; Win64; x64)', deviceMemory: 16, hardwareConcurrency: 12 };
  const navCrOS = { userAgent: 'Mozilla/5.0 (X11; CrOS x86_64 14541.0.0)', deviceMemory: 4, hardwareConcurrency: 4 };

  const pHigh = hostWebgl.detectDeviceProfile(winDesk, navHigh, mkGl(16384, 'ANGLE (NVIDIA RTX 4060)'), {});
  assert.equal(pHigh.profile, 'high-desktop');
  assert.equal(pHigh.recommendedTier, 2);
  assert.equal(pHigh.maxOutPixels, 2800000);
  assert.equal(pHigh.maxDpr, 2.0);
  assert.equal(pHigh.useHighResTextures, true);
  assert.equal(pHigh.preferDefaultPower, false);
  assert.equal(pHigh.cap30Default, false);

  const pLow = hostWebgl.detectDeviceProfile(winDesk, navCrOS, mkGl(8192, 'ANGLE (Intel UHD Graphics 600)'), {});
  assert.equal(pLow.profile, 'low-desktop');
  assert.equal(pLow.recommendedTier, 1);
  assert.equal(pLow.maxOutPixels, 1600000);
  assert.equal(pLow.maxDpr, 1.5);
  assert.equal(pLow.useHighResTextures, false);
  assert.equal(pLow.preferDefaultPower, true);
  assert.equal(pLow.cap30Default, false);

  const pUltra = hostWebgl.detectDeviceProfile(winDesk, navHigh, mkGl(2048, 'Google SwiftShader'), {});
  assert.equal(pUltra.profile, 'ultra-low');
  assert.equal(pUltra.recommendedTier, 0);
  assert.equal(pUltra.maxOutPixels, 650000);
  assert.equal(pUltra.maxDpr, 1.0);
  assert.equal(pUltra.useHighResTextures, false);
  assert.equal(pUltra.preferDefaultPower, true);
  assert.equal(pUltra.cap30Default, true);

  // PC 総画素上限（maxDesktopOutPixels）が 4K/高 DPR PC で正しく機能すること
  const dimsHigh = hostWebgl.computeCanvasDimensions({
    cssW: 2560, cssH: 1440, dpr: 2, isMobile: false,
    desktopMaxDpr: pHigh.maxDpr, maxDesktopOutPixels: pHigh.maxOutPixels, renderScale: 1.0, outMatchesRender: true,
  });
  assert.ok(dimsHigh.outW * dimsHigh.outH <= pHigh.maxOutPixels, 'high-desktop で 2.8M px 上限を遵守');
  const dimsUltra = hostWebgl.computeCanvasDimensions({
    cssW: 1920, cssH: 1080, dpr: 2, isMobile: false,
    desktopMaxDpr: pUltra.maxDpr, maxDesktopOutPixels: pUltra.maxOutPixels, renderScale: 1.0, outMatchesRender: true,
  });
  assert.ok(dimsUltra.outW * dimsUltra.outH <= pUltra.maxOutPixels, 'ultra-low で 0.65M px 上限を遵守');

  // 2. 静的契約: template.html とビルド済み index.html の両方で全配線を確認
  for (const html of [TEMPLATE_HTML, BUILT_HTML]) {
    // URL パラメータ（?quality= / ?maxpx= & ?maxPx= 両対応 / ?shared=1）
    assert.match(html, /const urlMaxPx = urlParamsInit\.get\('maxpx'\) !== null \? urlParamsInit\.get\('maxpx'\) : urlParamsInit\.get\('maxPx'\);/);
    assert.match(html, /const isSharedDevice = urlParamsInit\.get\('shared'\) === '1';/);

    // WebGL2 取得前の preProfile と powerPreference 接続、取得後の deviceProfile 確定
    assert.match(html, /const preProfile = hostWebgl\.detectDeviceProfile\(window, navigator, null, \{[\s\S]*?urlQuality,[\s\S]*?urlMaxPx,[\s\S]*?\}\);/);
    assert.match(html, /const glPowerPref = \(preProfile && preProfile\.preferDefaultPower\) \? 'default' : 'high-performance';/);
    assert.match(html, /hostWebgl\.acquireWebGL2WithRetry\(\s*canvas,\s*\{ powerPreference: glPowerPref \},\s*4\s*\)/);
    assert.match(html, /deviceProfile = hostWebgl\.detectDeviceProfile\(window, navigator, ctx, \{[\s\S]*?urlQuality,[\s\S]*?urlMaxPx,[\s\S]*?\}\);/);

    // computeCanvasDimensions への maxDesktopOutPixels / desktopMaxDpr / mobileMaxDpr 接続
    assert.match(html, /function resolveDesktopMaxPixels\(profile\)/);
    assert.match(html, /hostWebgl\.computeCanvasDimensions\(\{[\s\S]*?mobileMaxDpr:\s*Math\.min\(1\.5, profMaxDpr\),[\s\S]*?desktopMaxDpr:\s*profMaxDpr,[\s\S]*?maxMobileOutPixels,[\s\S]*?maxDesktopOutPixels:/);

    // createDrsController への Desktop 学習キャッシュ・30fps 防衛・maxTier / initialTier / want30 接続
    assert.match(html, /function buildDrsTiersForProfile\(profile\)/);
    assert.match(html, /t\.tier === 0 \? Object\.assign\(\{\}, t, \{ want30: cap30Def \}\) : Object\.assign\(\{\}, t\)/);
    assert.match(html, /hostDrs\.createDrsController\(\{[\s\S]*?allowCacheOnDesktop:\s*true,[\s\S]*?allowCap30OnDesktop:\s*true,[\s\S]*?maxTier:\s*hasUrlTier \? 2 : recTier,[\s\S]*?initialTier:\s*recTier,[\s\S]*?storageEnabled:\s*!isSharedDevice,[\s\S]*?storageKey:\s*PERF_STORAGE_KEY,/);
    assert.match(html, /const want30 = !benchActive && \(dsNow\.want30 \|\|/);

    // 低ティア時 CSS ブラー停止（html.is-low-tier）と syncLowTierClass()
    assert.match(html, /html\.is-low-tier \.chip, html\.is-low-tier \.pill, html\.is-low-tier \.bgm-pill \{\s*backdrop-filter: none;\s*-webkit-backdrop-filter: none;\s*\}/);
    assert.match(html, /html\.is-low-tier \.sheet-backdrop \{[^}]*backdrop-filter: none;[^}]*-webkit-backdrop-filter: none;/);
    assert.match(html, /function syncLowTierClass\(\) \{[\s\S]*?ds\.tier <= 0 \|\| !!\(deviceProfile && deviceProfile\.profile === 'ultra-low'\)[\s\S]*?document\.documentElement\.classList\.toggle\('is-low-tier', isLow\);/);

    // shouldInvalidateCompositeDepth の (tier <= 1 || isMobile) 補強
    assert.match(html, /shouldInvalidateCompositeDepth:\s*\(\) => \(\(typeof qualityTier === 'number' \? qualityTier <= 1 : false\) \|\| isMobile\),/);

    // テクスチャ品質 FFI（起動時・コンテキスト復帰時）
    assert.match(html, /wasmExports\.app_set_tex_quality\(appHandle, \(deviceProfile && deviceProfile\.useHighResTextures\) \? 1 : 0\)/);
    assert.match(html, /wasmExports\.app_set_tex_quality\?\.\(appHandle, \(deviceProfile && deviceProfile\.useHighResTextures\) \? 1 : 0\)/);

    // window.__app19Test / getPerfInfo() の診断項目と読み取り専用登録
    assert.match(html, /window\.__app19Test = window\.__appTest;/);
    assert.match(html, /'getPowerState', 'getGyroState', 'getPerfInfo'/);
    assert.match(html, /getPerfInfo\(\) \{[\s\S]*?profile:[\s\S]*?maxTextureSize:[\s\S]*?isSoftwareRenderer:[\s\S]*?maxOutPixels:[\s\S]*?isLowTierClass: document\.documentElement\.classList\.contains\('is-low-tier'\)/);

    // 既存全画面実装（isAppleTouchFullscreenRisk / pwa-install.js）が無傷であること
    assert.match(html, /function isAppleTouchFullscreenRisk\(/);
    assert.match(html, /pwa-install\.js/);
  }

  // 3. ビルド成果物に共通ホスト webgl-bridge.js のゼロアロケーション転送（supportsUniformSrcOffset）と detectDeviceProfile が同梱済み
  assert.match(BUILT_HTML, /function detectDeviceProfile\(/);
  assert.match(BUILT_HTML, /supportsUniformSrcOffset/);
  assert.match(BUILT_HTML, /gl\.uniformMatrix4fv\(entry\.loc, false, f32, off, n\)/);

  // 4. Blood 側 VRAM 最適化（app_set_tex_quality / desk_tex_res_for / shadow_res_for）の静的契約
  const rendererSrc = fs.readFileSync(path.join(ROOT, 'site-src', 'app19', 'core', 'src', 'renderer.blood'), 'utf8');
  const appSrc = fs.readFileSync(path.join(ROOT, 'site-src', 'app19', 'core', 'src', 'app.blood'), 'utf8');
  const wasmSrc = fs.readFileSync(path.join(ROOT, 'site-src', 'app19', 'wasm', 'src', 'wasm_entry.blood'), 'utf8');
  assert.match(rendererSrc, /pub tex_quality_override: i32/);
  assert.match(rendererSrc, /pub desk_tex_res_alloc: u32/);
  assert.match(rendererSrc, /pub fn desk_tex_res_for\(r: RenderState\) -> u32/);
  assert.match(rendererSrc, /r\.mobile_mode \|\| r\.tex_quality_override == 0/);
  assert.match(rendererSrc, /pub fn render_set_tex_quality\(mut r: RenderState, high_res: u32\)/);
  assert.match(appSrc, /pub fn app_set_tex_quality\(mut s: AppState, high_res: u32\)/);
  assert.match(appSrc, /s\.render\.tex_quality_override = tqo/);
  assert.match(wasmSrc, /@export\("app_set_tex_quality"\)/);
});

test('外付けキーボード・日本語 IME オン対応: resolvePhysicalKeyIdx 単体・フォーカス制御・BS リピート IME 互換', () => {
  const { ui } = createUiHarness();
  const { KEY_MAP, CODE_MAP, resolvePhysicalKeyIdx, isEditableFocusElement, blurNonEditableFocus } = ui;

  // 1. 通常英字（小文字・大文字）・スペース・ハイフン・Backspace・Enter
  for (const ch of 'abcdefghijklmnopqrstuvwxyz') {
    assert.equal(resolvePhysicalKeyIdx({ key: ch, code: 'Key' + ch.toUpperCase() }), KEY_MAP[ch], `通常小文字 ${ch}`);
    assert.equal(resolvePhysicalKeyIdx({ key: ch.toUpperCase(), code: 'Key' + ch.toUpperCase() }), KEY_MAP[ch], `通常大文字 ${ch.toUpperCase()}`);
  }
  assert.equal(resolvePhysicalKeyIdx({ key: ' ', code: 'Space' }), 27);
  assert.equal(resolvePhysicalKeyIdx({ key: '-', code: 'Minus' }), 27);
  assert.equal(resolvePhysicalKeyIdx({ key: 'Backspace', code: 'Backspace' }), KEY_MAP.Backspace);
  assert.equal(resolvePhysicalKeyIdx({ key: 'Enter', code: 'Enter' }), KEY_MAP.Enter);
  assert.equal(resolvePhysicalKeyIdx({ key: 'Enter', code: 'NumpadEnter' }), KEY_MAP.Enter);

  // 2. 英数入力配列の尊重: e.key が KEY_MAP に一致する場合は e.code より e.key を優先（Dvorak/AZERTY 等）
  assert.equal(resolvePhysicalKeyIdx({ key: 'q', code: 'KeyA' }), KEY_MAP.q);
  assert.equal(resolvePhysicalKeyIdx({ key: '-', code: 'Slash' }), KEY_MAP['-']);

  // 3. 日本語 IME オン模擬（e.key === 'Process', isComposing: true / 全角英数 / かな）→ e.code フォールバック
  for (const ch of 'abcdefghijklmnopqrstuvwxyz') {
    const code = 'Key' + ch.toUpperCase();
    assert.equal(CODE_MAP[code], KEY_MAP[ch], `CODE_MAP.${code}`);
    assert.equal(
      resolvePhysicalKeyIdx({ key: 'Process', isComposing: true, code }),
      KEY_MAP[ch],
      `IME Process + ${code}`,
    );
  }
  assert.equal(resolvePhysicalKeyIdx({ key: 'あ', isComposing: true, code: 'KeyA' }), KEY_MAP.a);
  assert.equal(resolvePhysicalKeyIdx({ key: 'Ａ', isComposing: false, code: 'KeyA' }), KEY_MAP.a);
  assert.equal(resolvePhysicalKeyIdx({ key: 'Process', isComposing: true, code: 'Space' }), KEY_MAP[' ']);
  assert.equal(resolvePhysicalKeyIdx({ key: 'Process', isComposing: true, code: 'Minus' }), KEY_MAP[' ']);
  assert.equal(resolvePhysicalKeyIdx({ key: 'Process', isComposing: true, code: 'Backspace' }), KEY_MAP.Backspace);
  assert.equal(resolvePhysicalKeyIdx({ key: 'Process', isComposing: true, code: 'Enter' }), KEY_MAP.Enter);
  assert.equal(resolvePhysicalKeyIdx({ key: 'Process', isComposing: true, code: 'NumpadEnter' }), KEY_MAP.Enter);

  // 4. 非対象キー・不正値は undefined
  for (const ev of [
    null,
    undefined,
    {},
    { key: 'Shift', code: 'ShiftLeft' },
    { key: 'ArrowLeft', code: 'ArrowLeft' },
    { key: 'Tab', code: 'Tab' },
    { key: 'Escape', code: 'Escape' },
    { key: 'F5', code: 'F5' },
    { key: 'Process', isComposing: true, code: 'ArrowUp' },
    { key: 'toString', code: 'constructor' },
  ]) {
    assert.equal(resolvePhysicalKeyIdx(ev), undefined);
  }

  // 5. テキスト入力要素判定と blurNonEditableFocus
  assert.equal(isEditableFocusElement(null), false);
  assert.equal(isEditableFocusElement({ tagName: 'INPUT' }), true);
  assert.equal(isEditableFocusElement({ tagName: 'TEXTAREA' }), true);
  assert.equal(isEditableFocusElement({ tagName: 'SELECT' }), true);
  assert.equal(isEditableFocusElement({ tagName: 'DIV', isContentEditable: true }), true);
  assert.equal(isEditableFocusElement({ tagName: 'BUTTON' }), false);

  let blurCalls = 0;
  const fakeBody = { tagName: 'BODY', blur() { blurCalls++; } };
  const fakeDocRoot = { tagName: 'HTML', blur() { blurCalls++; } };
  const fakeBtn = { tagName: 'BUTTON', blur() { blurCalls++; } };
  const fakeInput = { tagName: 'INPUT', blur() { blurCalls++; } };
  assert.equal(blurNonEditableFocus({ body: fakeBody, documentElement: fakeDocRoot, activeElement: fakeBtn }), true);
  assert.equal(blurCalls, 1, 'BUTTON は blur() される');
  assert.equal(blurNonEditableFocus({ body: fakeBody, documentElement: fakeDocRoot, activeElement: fakeInput }), false);
  assert.equal(blurCalls, 1, 'INPUT は blur() されない');
  assert.equal(blurNonEditableFocus({ body: fakeBody, documentElement: fakeDocRoot, activeElement: fakeBody }), false);
  assert.equal(blurCalls, 1, 'body 自身は blur() されない');

  // 6. BS リピートコントローラも IME オン時（Process + Backspace）で動作する
  const bs = createBsRepeatHarness('XYZ');
  const first = bs.ctrl.handlePhysicalKeydown({ key: 'Process', code: 'Backspace', isComposing: true, repeat: false });
  assert.equal(first.fired, true);
  assert.equal(first.preventDefault, true);
  assert.equal(bs.getBuffer(), 'XY');
  bs.advanceTime(80);
  const rep = bs.ctrl.handlePhysicalKeydown({ key: 'Process', code: 'Backspace', isComposing: true, repeat: true });
  assert.equal(rep.fired, true);
  assert.equal(rep.preventDefault, true);
  assert.equal(bs.getBuffer(), 'X');
  bs.ctrl.handlePhysicalBackspaceUp();
  assert.equal(bs.isHeld(), false);
});

test('外付けキーボード契約: keydown/keyup の resolvePhysicalKeyIdx・repeat 誤発火防止・練習開始/ボタン blur 配線', () => {
  for (const html of [TEMPLATE_HTML, BUILT_HTML]) {
    const keydownBody = /window\.addEventListener\('keydown', \(e\) => \{([\s\S]*?)\n  \}\);/.exec(html);
    assert.ok(keydownBody, 'window keydown ハンドラ');
    assert.match(keydownBody[1], /if \(e\.metaKey \|\| e\.ctrlKey \|\| e\.altKey\) return;/);
    assert.match(keydownBody[1], /const isTab = e\.key === 'Tab' \|\| e\.code === 'Tab';/);
    assert.match(keydownBody[1], /const isEsc = e\.key === 'Escape' \|\| e\.code === 'Escape';/);
    assert.match(keydownBody[1], /const keyIdx = resolvePhysicalKeyIdx\(e\);/);
    assert.match(keydownBody[1], /if \(e\.repeat\) \{[\s\S]*?if \(anySheetOpen\(\) \|\| isEditableFocusElement\(document\.activeElement\)\) return;[\s\S]*?if \(isBackspace\) \{[\s\S]*?bsRepeat\.handlePhysicalKeydown\(e\)[\s\S]*?\}[\s\S]*?if \(keyIdx !== undefined \|\| isTab\) \{\s*e\.preventDefault\(\);\s*\}\s*return;\s*\}/);
    assert.match(keydownBody[1], /if \(isEsc && anySheetOpen\(\)\) \{ closeAllSheets\(\); return; \}/);
    assert.match(keydownBody[1], /if \(isEsc && !anySheetOpen\(\) && viewMode === VIEW_PAPER_ZOOM\) \{ exitPaperZoom\(\); return; \}/);
    assert.match(keydownBody[1], /if \(anySheetOpen\(\) \|\| isEditableFocusElement\(document\.activeElement\)\) return;/);
    assert.match(keydownBody[1], /if \(keyIdx !== undefined && wasmExports && appHandle\) \{[\s\S]*?e\.preventDefault\(\);[\s\S]*?wasmExports\.app_key_held\(appHandle, keyIdx, 1\)/);

    const keyupBody = /window\.addEventListener\('keyup', \(e\) => \{([\s\S]*?)\n  \}\);/.exec(html);
    assert.ok(keyupBody, 'window keyup ハンドラ');
    assert.match(keyupBody[1], /const keyIdx = resolvePhysicalKeyIdx\(e\);/);
    assert.match(keyupBody[1], /if \(keyIdx === KEY_BS_IDX\) \{\s*bsRepeat\.handlePhysicalBackspaceUp\(\);\s*return;\s*\}/);
    assert.match(keyupBody[1], /if \(keyIdx !== undefined && wasmExports\?\.app_key_held && appHandle\) \{\s*wasmExports\.app_key_held\(appHandle, keyIdx, 0\);\s*\}/);

    // 練習開始時（is-practicing 付与 3 箇所）および練習中ツールバーボタン実行後の blur 配線
    const practicingBlurMatches = html.match(/document\.body\.classList\.add\('is-practicing'\);\s*blurNonEditableFocus\(\);/g) || [];
    assert.equal(practicingBlurMatches.length, 3, 'is-practicing 付与箇所すべてに blurNonEditableFocus() が配線されていること');
    assert.match(html, /btnHint\.addEventListener\('click', \(\) => \{ markUserInput\(\); revealHintChar\(\); blurNonEditableFocus\(\); \}\);/);
    assert.match(html, /btnFullscreenPlay\?\.addEventListener\('click', \(\) => \{ toggleFullscreen\(\); blurNonEditableFocus\(\); \}\);/);
    assert.match(html, /btnExitPlay\?\.addEventListener\('click', \(\) => \{ markUserInput\(\); stopPractice\(\); blurNonEditableFocus\(\); \}\);/);
    assert.match(html, /btnSimplePlay\?\.addEventListener\('click', \(\) => \{\s*markUserInput\(\);\s*setSimpleMode\(!simpleMode, true\);\s*blurNonEditableFocus\(\);\s*\}\);/);
    assert.match(html, /btnBgmStop\?\.addEventListener\('click', \(\) => \{\s*markUserInput\(\);\s*stopGymnopedie\(\);\s*blurNonEditableFocus\(\);\s*\}\);/);
  }
});

test('共有端末認証欄 handleSharedAuthKeydown: IME 変換確定 Enter（isComposing / keyCode=229）を無視し通常 Enter のみ送信', () => {
  const fnSrc = extractFunctionSource(BUILT_HTML, 'function handleSharedAuthKeydown(e)');
  let submitCalls = 0;
  let markCalls = 0;
  const btnAuthSubmit = { disabled: false };
  const sandbox = {
    btnAuthSubmit,
    markUserInput() { markCalls++; },
    submitAuth() { submitCalls++; },
  };
  const ctx = vm.createContext(sandbox);
  vm.runInContext(fnSrc + '\nglobalThis.__fn = handleSharedAuthKeydown;', ctx);
  const fn = ctx.__fn;

  // 1. isComposing: true の Enter は無視（preventDefault も呼ばない）
  let prev1 = 0;
  fn({ key: 'Enter', isComposing: true, keyCode: 13, preventDefault() { prev1++; } });
  assert.equal(submitCalls, 0);
  assert.equal(markCalls, 0);
  assert.equal(prev1, 0);

  // 2. keyCode === 229（Safari 等の IME 確定直後）の Enter も無視
  let prev2 = 0;
  fn({ key: 'Enter', isComposing: false, keyCode: 229, preventDefault() { prev2++; } });
  assert.equal(submitCalls, 0);
  assert.equal(markCalls, 0);
  assert.equal(prev2, 0);

  // 3. Process + keyCode=229 も無視
  let prev3 = 0;
  fn({ key: 'Process', isComposing: true, keyCode: 229, preventDefault() { prev3++; } });
  assert.equal(submitCalls, 0);
  assert.equal(prev3, 0);

  // 4. 通常の Enter（isComposing: false, keyCode: 13）は送信される
  let prev4 = 0;
  fn({ key: 'Enter', isComposing: false, keyCode: 13, preventDefault() { prev4++; } });
  assert.equal(prev4, 1);
  assert.equal(markCalls, 1);
  assert.equal(submitCalls, 1);

  // 5. 送信ボタン disabled 中は通常 Enter でも送信しない
  btnAuthSubmit.disabled = true;
  let prev5 = 0;
  fn({ key: 'Enter', isComposing: false, keyCode: 13, preventDefault() { prev5++; } });
  assert.equal(prev5, 0);
  assert.equal(submitCalls, 1);
});

// ===== v3 複数級共有（実体統一）＋バッジ UI 刷新 回帰テスト =====

test('v3 複数級共有: getWordPlacementsMeta / gradesOfWordId・進捗/苦手連動・おまかせ先取り習得', () => {
  const { ui } = createUiHarness();
  const manifest = JSON.parse(fs.readFileSync(DATA_MANIFEST_PATH, 'utf8'));
  const words = loadAllSourceWords();
  const ctx = {
    sharedPlacements: manifest.sharedPlacements,
    relocatedPlacements: manifest.relocatedPlacements,
    placementsById: new Map(),
  };

  // 実データから ★1発展 → ★2基本 の共有語と、★4→★1 へ移設された単一語を取得
  const sharedEntry = Object.entries(manifest.sharedPlacements).find(([, ps]) => ps[0][0] === '5' && ps[1][0] === '4');
  assert.ok(sharedEntry, '★1発展→★2基本の共有語が存在する');
  const [sharedId, sharedTuples] = sharedEntry;

  const relocEntry = Object.entries(manifest.relocatedPlacements).find(([id, ps]) => id.startsWith('ep2:') && ps[0][0] === '5');
  assert.ok(relocEntry, 'ep2: プレフィックスで★1へ移設された語が存在する');
  const [relocId] = relocEntry;

  // 1. 未ロード状態でも共有語・移設語の配置メタと所属級配列が 100% 正確
  const spMeta = JSON.parse(JSON.stringify(ui.getWordPlacementsMeta(sharedId, ctx)));
  assert.equal(spMeta.length, 2);
  assert.equal(spMeta[0].grade, '5');
  assert.equal(spMeta[0].tier, 'extra');
  assert.equal(spMeta[1].grade, '4');
  assert.equal(spMeta[1].tier, 'core');
  assert.deepEqual(Array.from(ui.gradesOfWordId(sharedId, ctx)), ['5', '4']);
  assert.deepEqual(Array.from(ui.gradesOfWordId(relocId, ctx)), ['5']);

  // 2. 進捗の双方向連動: ★2 基本完了 → ★1 発展も自動完了扱い、★1 発展先取り習得 → ★2 基本も習得済み扱い
  const g5Words = words.filter((w) => w.grade === '5');
  const g4Words = words.filter((w) => w.grade === '4');
  const g5Shared = g5Words.find((w) => w.id === sharedId);
  const g4Shared = g4Words.find((w) => w.id === sharedId);
  assert.ok(g5Shared && g5Shared.tier === 'extra', '共有語は★1では発展配置');
  assert.ok(g4Shared && g4Shared.tier === 'core', '共有語は★2では基本配置');

  // ★2 基本で習得完了（mastered）したら ★1 発展でも完了扱い
  const statsMastered = { [sharedId]: { status: 'mastered', streak: 3, lastAt: 1000 } };
  const g5Split = ui.summarizeTierStats(g5Words, statsMastered);
  const g4Split = ui.summarizeTierStats(g4Words, statsMastered);
  assert.equal(g5Split.extra.mastered, 1);
  assert.equal(g4Split.core.mastered, 1);

  // ★1 発展で先取り習得（learning, attempts: 1）したら ★2 基本のおまかせでも未出題帯ではなく学習中（復習）帯へ分類される
  const statsPrelearned = { [sharedId]: { status: 'learning', attempts: 1, streak: 1, lastAt: 1000 } };
  const g4Unseen = g4Words.filter((w) => w.id !== sharedId && w.tier === 'core').slice(0, 10);
  const pool = [g4Shared, ...g4Unseen];
  const bands = ui.orderFourPriorityBands(pool, statsPrelearned, { shuffle: (a) => a });
  assert.equal(bands[bands.length - 1].id, sharedId, '先取り習得済み語が未出題帯ではなく学習中（復習）帯へ分類される');

  // 3. 苦手状態（weak）の両級完全連動＆末尾 2 バッジ表示
  const statsWeak = { [sharedId]: { status: 'weak', weakClear: 0, lastAt: 2000 } };
  assert.equal(ui.summarizeTierStats(g5Words, statsWeak).extra.weak, 1);
  assert.equal(ui.summarizeTierStats(g4Words, statsWeak).core.weak, 1);
  assert.equal(
    ui.gradeTierBadgesHtml(sharedId, ctx),
    '<span class="grade-tier-badges"><span class="gt-badge gt-badge-extra">★1発展</span><span class="gt-badge gt-badge-core">★2基本</span></span>',
  );
  assert.equal(spMeta[0].part, sharedTuples[0][2]);
  assert.equal(spMeta[1].part, sharedTuples[1][2]);
});

test('v3 複数級共有: 単語検索のレベルすべて時重複排除＆特定級絞り込み・全レベル苦手重複排除', () => {
  const { ui } = createUiHarness();
  const manifest = JSON.parse(fs.readFileSync(DATA_MANIFEST_PATH, 'utf8'));
  const words = loadAllSourceWords();
  const [sharedId] = Object.entries(manifest.sharedPlacements).find(([, ps]) => ps[0][0] === '5' && ps[1][0] === '4');
  const g5Placement = words.find((w) => w.id === sharedId && w.grade === '5');
  const g4Placement = words.find((w) => w.id === sharedId && w.grade === '4');
  assert.ok(g5Placement && g4Placement);

  // 1. レベル「すべて」検索: 共有語は 1 行へ集約され、core 配置（★2 基本）が代表として選ばれる
  const allRes = ui.searchWordList(words, { query: g5Placement.en, grade: 'all', pos: g5Placement.pos });
  const matchedAll = allRes.items.filter((w) => w.id === sharedId);
  assert.equal(matchedAll.length, 1, 'レベルすべて時は同一 word_id が 1 行に集約される');
  assert.equal(matchedAll[0].grade, '4', '重複時は core 配置が代表として優先される');
  assert.equal(matchedAll[0].tier, 'core');

  // 2. 特定級（★1）絞り込み: 当該級（★1 発展）の配置 1 行が返る
  const g5Res = ui.searchWordList(words, { query: g5Placement.en, grade: '5', pos: g5Placement.pos });
  const matchedG5 = g5Res.items.filter((w) => w.id === sharedId);
  assert.equal(matchedG5.length, 1);
  assert.equal(matchedG5[0].grade, '5');
  assert.equal(matchedG5[0].tier, 'extra');

  // 3. テンプレート内の getWeakWords('all') が seen Set で word_id 重複排除する実装契約
  for (const html of [TEMPLATE_HTML, BUILT_HTML]) {
    assert.match(html, /function getWeakWords\(scope\) \{[\s\S]*?const seen = new Set\(\);[\s\S]*?if \(!w \|\| !w\.id \|\| seen\.has\(w\.id\)\) continue;[\s\S]*?seen\.add\(w\.id\);[\s\S]*?out\.push\(WORD_BY_ID\.get\(w\.id\) \|\| w\);/);
    assert.match(html, /function getGradesNeededForWeak\(scope\) \{[\s\S]*?if \(placements\.some\(\(p\) => WORDS_BY_GRADE\.has\(p\.grade\)\)\) continue;/);
  }
});

test('v3 カルテ集計: 全体サマリー二重カウント防止（4690+3097=7787）＆未ロード級の共有/移設語正確集計', () => {
  const { ui } = createUiHarness();
  const manifest = JSON.parse(fs.readFileSync(DATA_MANIFEST_PATH, 'utf8'));
  const words = loadAllSourceWords();
  const placementsById = new Map();
  for (const w of words) {
    let arr = placementsById.get(w.id);
    if (!arr) { arr = []; placementsById.set(w.id, arr); }
    arr.push(w);
  }
  const fullCtx = {
    sharedPlacements: manifest.sharedPlacements,
    relocatedPlacements: manifest.relocatedPlacements,
    placementsById,
  };

  // 1. 全 7,787 ユニーク語が mastered でも二重カウントゼロ・分母一致
  const allMasteredStats = {};
  for (const id of placementsById.keys()) {
    allMasteredStats[id] = { status: 'mastered', streak: 3, lastAt: 1000 };
  }
  const allSum = ui.summarizeAllStatsPure(manifest, allMasteredStats, fullCtx);
  assert.equal(allSum.total, 7787);
  assert.equal(allSum.mastered, 7787);
  assert.equal(allSum.learned, 7787);
  assert.equal(allSum.core.total, 4690);
  assert.equal(allSum.extra.total, 3097);
  assert.equal(allSum.core.total + allSum.extra.total, 7787);
  assert.equal(allSum.core.mastered, 4690);
  assert.equal(allSum.extra.mastered, 3097);

  // 2. 未ロード級でも sharedPlacements / relocatedPlacements 経由で正確に core / extra へ計上される
  const unloadedCtx = {
    sharedPlacements: manifest.sharedPlacements,
    relocatedPlacements: manifest.relocatedPlacements,
    placementsById: new Map(),
  };
  const [shared54] = Object.entries(manifest.sharedPlacements).find(([, ps]) => ps[0][0] === '5' && ps[1][0] === '4');
  const [relocTo5] = Object.entries(manifest.relocatedPlacements).find(([id, ps]) => id.startsWith('ep2:') && ps[0][0] === '5' && ps[0][1] === 'core');
  const sampleStats = {
    [shared54]: { status: 'mastered', streak: 3, lastAt: 1000 },
    [relocTo5]: { status: 'learning', streak: 1, lastAt: 1000 },
  };
  const g5Meta = manifest.grades.find((g) => g.grade === '5');
  const g4Meta = manifest.grades.find((g) => g.grade === '4');
  const g5Unloaded = ui.summarizeGradeStatsPure('5', g5Meta, null, sampleStats, unloadedCtx);
  const g4Unloaded = ui.summarizeGradeStatsPure('4', g4Meta, null, sampleStats, unloadedCtx);
  assert.equal(g5Unloaded.extra.mastered, 1, '未ロード★1でも共有語が発展へ計上される');
  assert.equal(g5Unloaded.core.learned, 1, '未ロード★1でも ep2: 移設語が基本へ計上される');
  assert.equal(g4Unloaded.core.mastered, 1, '未ロード★2でも★1からの共有流入語が基本へ計上される');

  // 全体サマリーも未ロード状態で共有語＋移設語を二重カウントせず基本 2 語として集計
  const partialAll = ui.summarizeAllStatsPure(manifest, sampleStats, unloadedCtx);
  assert.equal(partialAll.learned, 2);
  assert.equal(partialAll.core.learned, 2);
  assert.equal(partialAll.extra.learned, 0);
});

test('v3 中断スナップショット復元: (grade, id) ペア優先照合で★1発展が★2基本へ化けない', () => {
  const { ui } = createUiHarness();
  const g5Extra = { id: 'e5:address:noun', grade: '5', part: 28, pos: 'noun', tier: 'extra', en: 'address', ja: '住所' };
  const g4Core = { id: 'e5:address:noun', grade: '4', part: 3, pos: 'noun', tier: 'core', en: 'address', ja: '住所' };
  const byPair = new Map([
    ['5|e5:address:noun', g5Extra],
    ['4|e5:address:noun', g4Core],
  ]);
  const getPlacement = (id, grade) => byPair.get(`${grade}|${id}`) || null;
  const getWordById = (id) => (id === 'e5:address:noun' ? g4Core : null); // 代表語は core 優先で ★2 基本

  // 1. ★1 発展セッション中に中断した場合、(grade='5', id) で ★1 発展配置のまま復元される
  const restoredG5 = ui.resolveRestoredQueueItem(
    { id: 'e5:address:noun', grade: '5', part: 28, tier: 'extra', en: 'address', ja: '住所' },
    { map: {}, removed: [] },
    getPlacement,
    getWordById,
    '5',
  );
  assert.equal(restoredG5.grade, '5');
  assert.equal(restoredG5.tier, 'extra');
  assert.equal(restoredG5.part, 28);

  // 2. ★2 基本セッション中に中断した場合は ★2 基本配置へ復元される
  const restoredG4 = ui.resolveRestoredQueueItem(
    { id: 'e5:address:noun', grade: '4', part: 3, tier: 'core', en: 'address', ja: '住所' },
    { map: {}, removed: [] },
    getPlacement,
    getWordById,
    '4',
  );
  assert.equal(restoredG4.grade, '4');
  assert.equal(restoredG4.tier, 'core');

  // 3. 旧 ID 移行で級が変わった場合は代表語（getWordById）へ安全フォールバックする
  const restoredMigrated = ui.resolveRestoredQueueItem(
    { id: 'legacy:addr:noun', grade: '3', part: 1, tier: 'core', en: 'address', ja: '住所' },
    { map: { 'legacy:addr:noun': 'e5:address:noun' }, removed: [] },
    getPlacement,
    getWordById,
    '3',
  );
  assert.equal(restoredMigrated.id, 'e5:address:noun');
  assert.equal(restoredMigrated.grade, '4');
});





