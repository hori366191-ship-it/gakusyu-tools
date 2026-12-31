# Blood 3D 共通ホスト基盤 (`site-src/_shared/blood3d-host/`)

Blood（`0.0.28` 基準・WASM ターゲット）＋極薄 WebGL2 / Web Audio ホストで構成する 3D 教材アプリ（`app18`, `app19`, `app20` 以降）向けの共通ランタイム＆ビルド時バンドラ。

配信形態は **単一 HTML（`site/appXX/index.html`）** を維持し、`build_single.py` が必要なモジュール群と WASM Base64 をビルド時にインライン展開する。

---

## モジュール一覧と名前空間

すべての JS モジュールはブラウザ実行時に `globalThis.Blood3DHost` へ登録し、Node テスト環境では `module.exports` へ直接エクスポートする（`vm` 切り出し不要）。

| ファイル | 名前空間 | 責務 |
|---|---|---|
| `drs.js` | `Blood3DHost.drs` | 表示周期 EMA 推定・フレームキャップ（`28.0ms`/30Hz 無効化）・DRS ラダー・待機自動昇格・`perfCap30` 復帰・学習キャッシュ世代管理 |
| `webgl-bridge.js` | `Blood3DHost.webgl` | `is-mobile` 統一判定・画素予算 `computeCanvasDimensions`・WebGL2 多段取得・FFI v1 `gl_*` ラッパー・非同期段階ベイク・コンテキスト復帰・**Canvas 入力ガード・汎用長押しリピート** |
| `audio-bridge.js` | `Blood3DHost.audio` | Worker PCM 生成・`bgmBus` 提供・Compressor/Convolver 省電力ゲート・Safari/iPadOS 覚醒・無音自動 `suspend`/`resume` |
| `diag-hud.js` | `Blood3DHost.diag` | 診断 HUD 描画・`?autotest=bench` 共通ランナー・`canPostAutotestReport`・`window.__appTest` 共通ビルダー |
| `optional/gyro-bridge.js` | `Blood3DHost.gyro` | （任意）3D クォータニオン右 twist 分解・Chrome 151+ 起動時自動許可・iPadOS 案 A トリガー・端末ローカル許可履歴 |
| `build_single.py` | Python CLI / Lib | 共通ホスト連結・任意プレースホルダー置換・`</script` 検証・未置換検出・WASM raw/gzip/HTML サイズ報告 |

---

## 共通 FFI 契約 v1

### 1. WASM → JS インポート（`env`）
- `gl_program(vs_ptr, vs_len, fs_ptr, fs_len) -> u32`
- `gl_use(prog)`
- `gl_floats(name_ptr, name_len, data_ptr, count)`（静的文字列キャッシュ＋`1/2/3/4/9(mat3)/16/一般長`対応）
- `gl_bind(unit, tex_id)`
- `gl_mesh(v_ptr, v_floats, i_ptr, i_count) -> u32`
- `gl_draw(mesh_id)` / `gl_draw_range(mesh_id, first_index, index_count)`
- `gl_image(w, h, ptr, fmt) -> u32`（`fmt=0` RGBA8+mip / `1` RGB / `2` NEAREST 等）
- `gl_table(w, h, ptr, fmt) -> u32`（ルックアップテーブル用テクスチャ）
- `gl_target(w, h, kind, samples) -> u32`（`samples=0` で端末自動多段フォールバック：HDR `R11F_G11F_B10F → RGBA16F → RGBA8`、MSAA `4→2→0`、深度 `24→16`）
- `gl_bake_target(w, h, kind) -> u32`（GPU 事前ベイク専用 FBO）
- `gl_free(kind, id)`（テクスチャ / FBO / メッシュ解放）
- `gl_into(target_id)`
- `gl_resolve(src, dst, w, h, flags)`：**`bit0 = 1` が `withDepth`（深度 blit 実行）**、`bit0 = 0` が深度省略＋`DRAW_FRAMEBUFFER` 深度 `invalidateFramebuffer`（`w, h` 省略時は `src` ターゲット寸法へフォールバック）
- `gl_bake_mips(target_id)`
- `gl_state(flags)`（深度・アルファブレンド・加算ブレンド `bit3`・カリング・前面カリング `bit5` 等）
- `gl_full()`（フルスクリーンパス＋`compositeInvalidateTarget` 対応）
- `host_pcm(id, ptr, frames, ch)` / `host_sfx(id, gain, pan, pitch)` / `host_layer(id, gain)` / `host_status(code, v0, v1, v2)`

### 2. JS → WASM エクスポート
- `app_state_size() -> u32` / `app_init(handle, seed, reduced)`
- `app_set_quality(handle, mobile)` / `app_set_quality_tier(handle, tier)`（**小さいほど低画質**：例 `2=標準 / 1=軽量 / 0=最軽量`）
- `app_apply_view_config(handle, rw, rh, ow, oh, tier)`（FBO 二重再生成防止）
- `app_resize(handle, rw, rh, ow, oh)` / `app_reset_render(handle)`
- `app_bake(handle, step)`（任意: `app_bake_count() -> u32`）
- `app_frame(handle, dt, draw_flag) -> u32`
- `app_is_busy(handle) -> u32` / `app_wake(handle)`
- `app_sound_count() -> u32` / `app_sound(id, ptr, max_frames) -> u32`（`handle` 非依存の純粋関数）

---

## 公開 API サマリ

### 1. `drs.js` (`Blood3DHost.drs`)
- 純粋関数：
  - `updateDisplayInterval(prevMs, rawRafMs)`（`4.0〜20.0ms` 受理、`0.88/0.12` EMA、クランプ `[6.5, 22.0]`）
  - `computeExpectedFrameMs(displayIntervalMs, want30)`
  - `computeFrameCapIntervalMs(displayIntervalMs, want30)`（`want30`: `>28.0 ? 0 : 28.0`、`!want30`: `<=13.5 ? 14.0 : 0`）
  - `computeInstantFps(rawRafMs, displayIntervalMs)`
  - `shouldDebounceSyncSize(prevW, prevH, nextW, nextH, minSmallHeightPx)`
  - `loadPerfProfile(storage, opts)` / `savePerfProfile(storage, opts, profile)` / `clearPerfProfile(storage, opts)`
    - `opts.storageEnabled === false`（共有端末 `?shared=1` 等）時は `storage` へ一切読み書きしない。
- コントローラ：`createDrsController(config)`
  - `tiers`: 高画質→低画質の配列 `[{ tier, scaleMin, scaleMax, entryScale, slowFloorMs, fastMultiplier, want30, allowCap30, isStrongLimit }]`
  - メソッド：`getState()`, `initFromCache()`, `saveCache()`, `resetPerfProfile()`, `setScale(scale, lock)`, `setQualityTier(tier, lock)`, `updateDisplay(rawRafMs)`, `updateAdaptive(measuredMs, ctx)`, `trackRestingIdle(resting, nowMs, ctx)`, `tryIdleStepUp(nowMs, ctx)`, `updateCap30Recovery(measuredMs, ctx)`, `enterSleep()`, `wakeLoop(fromUser)`, `markUserInput(nowMs)`, `consumeDirty()`

### 2. `webgl-bridge.js` (`Blood3DHost.webgl`)
- 純粋関数：
  - `isAppleTouchDevice(nav)` / `detectMobileDevice(win, nav)`（`(pointer: coarse)`＋Apple タッチ判定。`(any-pointer: coarse)` は使用しない）
  - `resolveMaxMobileOutPixels(isMobile, urlMaxPx, defaultMaxPx)`
  - `computeEffectiveDpr(opts)` / `computeCanvasDimensions(opts)`（既定 `outMatchesRender: true` で `outW = rw, outH = rh`）
  - `parseGlResolveFlags(flags, invertBit0)`
  - `shouldIgnoreCanvasPointerDown(e)`（マウスの非主ボタン `button !== 0` のみ `true`。左クリック・タッチ・ペンは `false`）
- ランタイム：
  - `acquireWebGL2WithRetry(canvas, attrs, maxRetries)`
  - `bakeStagesAsync(stageCount, runStage, opts)`
  - `attachCanvasInputGuard(canvas, opts?) -> detach()`（`canvas` 限定のタッチコールアウト／選択抑止 CSS 適用、`contextmenu` / `selectstart` / `dragstart` 抑止、長押し中のみの `window` `contextmenu`・条件付き `touchstart` 抑止で iPadOS 音声解禁・シート内入力欄と両立）
  - `createHoldRepeatController(opts?) -> controller`（初回即時発火→遅延→等間隔連打、空／外れ／`pointercancel`／`blur`／`visibilitychange` 全停止、`attachStopListeners`、物理キーボード `shouldAcceptKeyRepeat` / `resetKeyRepeat`）
  - `createWebGLBridge(config)` → `{ imports, initGlState, resetGlState, isGlReady, getStats, resetDrawCalls, getTexture, getTarget, getContext, attachLifecycleListeners, simulateContextLoss }`（`attachLifecycleListeners` は任意オプション `guardInput` 既定 `false` で入力ガード連動＆`detach()` 解除に対応）

### 3. `audio-bridge.js` (`Blood3DHost.audio`)
- 純粋関数：
  - `resolveAudioIdleMs(rawVal, defaultMs, minMs, maxMs)`
  - `shouldIdleSuspendAudio(params)`
- ランタイム：
  - `createAudioBridge(config)` → `{ imports, state, startSynth, ensureAudio, playSfx, setLayerGain, setMuted, isMuted, playTestTone, touchActivity, clearIdleSuspendTimer, scheduleIdleSuspend, tryIdleSuspend, syncAnalyser, onVisibilityChange, pollTelemetry, getTelemetry }`
  - 外部 BGM（`app19` ジムノペディ等）連携用：`state.bgmBus` 提供、`onBeforeRebuild()` / `onAfterRebuild(ac, bgmBus)`・`isExternalAudioActive()` フック対応。

### 4. `diag-hud.js` (`Blood3DHost.diag`)
- 純粋関数：
  - `canPostAutotestReport(rawEndpoint, currentOrigin)`
  - `summarizeBenchSamples(samples)`
  - `formatStandardDiagLines(snapshot, extraLines)`
- ランタイム：
  - `createDiagHud(config)` → `{ isOpen, setOpen, toggle, render, runBench, postReport }`
  - `wrapAppTestMethods(target, onWake, excludeKeys)`

### 5. `optional/gyro-bridge.js` (`Blood3DHost.gyro`)
- 純粋関数：
  - 定数群、`gyroQuatNorm`, `gyroQuatMul`, `gyroQuatConj`, `gyroQuatFromXYRotVec`, `deviceOrientationToScreenQuat`, `applyGyroDeadzoneClamp`, `computeGyroTiltQuat`, `shouldSendGyroTilt`, `resolveGyroPermissionBanner`, `formatGyroDiagState`, `hasStoredGyroGrant`, `saveStoredGyroGrant`, `clearStoredGyroGrant`
- ランタイム：
  - `createGyroBridge(config)` → `{ autoEnable, requestPermission, retryPermission, flushPending, resetBase, updateUi, getState, getUiModel, attachEvent }`

### 6. `build_single.py`
- プレースホルダー規約：
  - `/* __BLOOD3D_HOST_JS__ */`（または `__BLOOD3D_HOST_JS__`）へ指定モジュール群を順序連結して展開
  - `__WASM_BASE64__` へ WASM の Base64 文字列を展開
  - 任意の追加置換マップ（`extra_replacements`）をサポート
- 安全検証：
  - JS/JSON インライン展開時の `</script` 注入検出（大文字小文字無視）
  - 出力 HTML 内の未置換プレースホルダー検出
  - WASM raw bytes / gzip bytes / 最終 HTML bytes のサイズ出力
