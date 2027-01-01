# app20 UX 改善（全画面・二本指ズーム＆パン）および app18 / app19 多端末対応 確定計画

- **作成日**: 2027-01-01
- **対象**:
  - `site-src/app20/`（Blood コア・WASM・テンプレート）→ `site/app20/index.html`
  - `site-src/app19/`（Blood コア・テンプレート）→ `site/app19/index.html`
  - `site-src/app18/`（テンプレート）→ `site/app18/index.html`
  - 回帰テスト群（`scripts/tests/`・`site-src/app20/core/src/m2_runtime_tests.blood`）
- **前提合意（ユーザー確定事項）**:
  1. `app20` 全画面は **ブラウザ全画面（操作パネルそのまま利用可）** とする。全画面中の操作パネル隠しモードは**導入しない**。
  2. `app20` ではキーボードを使わない想定のため、**iPadOS の Native Fullscreen API をブロックせず普通に全画面実行**する（API 自体が非対応の iPhone Safari 等でのみ案内モーダルを表示）。
  3. `app20` 二本指操作は **「ピンチズームの 1:1 追従＋モバイル縦デッドゾーン解消＋誤回転防止」** と **「2 本指中点ドラッグによるボード内平行移動（パン）」** の**両方**を実装する。

---

## パート 1：`app20` 全画面表示機能の追加

### 対象ファイル
- [site-src/app20/web/template.html](../../site-src/app20/web/template.html)
- [scripts/tests/app20-host-contract.test.cjs](../../scripts/tests/app20-host-contract.test.cjs)

### 実装仕様
1. **Native Fullscreen API（`document.documentElement` 対象）**
   - `canvas#gl` 単体ではなく `document.documentElement` を全画面化し、`#canvas-labels-layer`・`.top-bar`・`.mode-stage`・`#inspector-drawer`・`#quick-pop`・`#circuit-diag-bar`・`.bottom-dock` のすべてをトップレイヤーに維持する。
   - `requestFullscreen({ navigationUI: 'hide' })`（`TypeError` 時は引数なし再試行）＋ `webkitRequestFullscreen` に対応。解除は `exitFullscreen` / `webkitExitFullscreen`。
   - **iPadOS Safari ブロックなし**: `isAppleTouchFullscreenRisk` による抑止は入れず、`canNativeFullscreen()` が真ならそのまま Native Fullscreen を呼び出す。
   - **非対応端末・拒否時フォールバック**: iPhone Safari 等の API 非対応ブラウザ、または全画面遷移が拒否された場合のみ、案内モーダル `#fs-notice`（`Escape`・背景クリック・閉じるボタンで終了）を表示し、「ホーム画面に追加」手順を案内する。
   - **スタンドアロン／全画面起動時のボタン非表示**: `display-mode: fullscreen` または iOS/iPadOS `standalone`（`navigator.standalone === true` または Apple タッチ＋`display-mode: standalone`）起動時は `#btn-fs` を自動非表示にする（Android/PC の `standalone` はイマーシブ切替のため表示維持）。
2. **UI 配置とレイアウト保護**
   - 右上 `.top-group` に `#btn-fs`（`class="ctl-btn"`, `type="button"`, `aria-pressed="false"`, ラベル `⛶ 全画面` / `⛶ 解除`）を追加。
   - `.top-bar` の実測高さから `--top-bar-bottom` CSS 変数を動的同期（`syncTopBarOffset()`）し、モバイル幅（`390×844`）で `.top-bar` が折り返しても `.mode-stage` と重ならないようにする。
   - `#fs-notice` モーダルは `z-index: 70` とし、`html.is-mobile` / `html.is-low-tier` / `@media (pointer: coarse)` の `backdrop-filter: none` 規約にも揃える。
3. **全画面切替時の 3D・ラベル・UI 同期**
   - `fullscreenchange` / `webkitfullscreenchange` / `fullscreenerror` / `webkitfullscreenerror` イベントを監視し、以下を実行する：
     - `syncFullscreenUi()`
     - `closeQuickPop()`
     - `refreshCanvasRect()`
     - `invalidateCaliperWidthCache()`
     - `syncTopBarOffset()`
     - `syncDiagBarOffset()`
     - `markObstaclesDirty()`
     - `scheduleResizeSync(true)`
     - `updateCanvasLabels(true)`
   - `window.keydown` の `Escape` で `#fs-notice` が開いていれば閉じる。

---

## パート 2：`app20` 二本指ピンチズーム（1:1 追従）＋ 2 本指パン

### 対象ファイル
- [site-src/app20/core/src/physics.blood](../../site-src/app20/core/src/physics.blood)
- [site-src/app20/core/src/app.blood](../../site-src/app20/core/src/app.blood)
- [site-src/app20/web/template.html](../../site-src/app20/web/template.html)
- [site-src/app20/core/src/m2_runtime_tests.blood](../../site-src/app20/core/src/m2_runtime_tests.blood)
- [scripts/tests/app20-host-contract.test.cjs](../../scripts/tests/app20-host-contract.test.cjs)

### 実装仕様

#### 2-1. Blood コア（`physics.blood` / `app.blood`）
1. **モバイル縦画面デッドゾーン解消＆近接ズーム改善**
   - `cam_dist_scale_for(preset, aspect) -> f32` を切り出す（`aspect >= 1.25` で `1.0`、`aspect < 1.25` では既存の `need_base / base_ref` 補償倍率）。
   - 実効距離の上下限を `DIST_MIN = 2.40`、`eff_max = if aspect < 1.25 { 23.0 } else { DIST_MAX (18.0) }` に統一し、内部距離 `p.dist` の有効境界 `cam_dist_bounds(preset, aspect) -> (min_d, max_d)` を `(DIST_MIN / scale_mul, eff_max / scale_mul)` として定義する。
   - 初期値 `p.dist = preset_cam_dist(0) = 7.85` での `effective_cam_dist(p, 390/844)` は従来と完全一致（既存 7c テスト維持）。
   - `p.dist` が `max_d` で頭打ちになるため遠端デッドゾーンが完全消滅し、近端もスマホ縦から実効 `2.40`（PC 同等）まで寄れるようになる。
   - 画面リサイズ・回転時（`app_resize` 等）や `zoom_*` 適用時に `p.dist` / `p.target_dist` を `[min_d, max_d]` に整合クランプする。
2. **ピンチ＋2 本指パン即時適用（FFI `kind = 5` 新設、ABI 後方互換維持）**
   - 既存の `app_pointer(handle, kind, nx, ny, dx, dy)` シグネチャを変更せず、`kind = 5` を追加する：
     - `nx` = `scale`（距離倍率 `lastPinchDist / dist`、拡大時は `< 1`、縮小時 `> 1`、異常値ガード `[0.25, 4.0]`）
     - `dx`, `dy` = 2 本指中点の正規化移動量 `(Δcx / w, Δcy / h)`
   - **ピンチズーム（即時 1:1 追従）**:
     - `next_dist = clamp(p.dist * scale, min_d, max_d)`
     - `p.dist = next_dist; p.target_dist = next_dist`（慣性なし、比例領域で `scale_mul` が約分されるため全端末で厳密な 1:1 追従）
   - **2 本指パン（ボード XZ 平面の平行移動・即時 1:1 追従）**:
     - 現在の実効距離 `d = effective_cam_dist(p, aspect)` と `fovy = effective_fovy(aspect)` から、注視点平面での画面サイズを算出：
       - `world_h = 2.0 * d * tan(fovy * 0.5)`
       - `world_w = world_h * aspect`
     - カメラ右ベクトル `right = (cos(yaw), -sin(yaw))`、カメラ奥水平ベクトル `fwd = (-sin(yaw), -cos(yaw))` を用い、ボード水平面上の移動量を算出：
       - `move_right = -dx * world_w`
       - `move_fwd = (dy * world_h) / max(sin(pitch), 0.35)`
       - `tx = clamp(p.tx + right_x * move_right + fwd_x * move_fwd, -PAN_MAX_X, PAN_MAX_X)`（`PAN_MAX_X = 2.40`）
       - `tz = clamp(p.tz + right_z * move_right + fwd_z * move_fwd, -PAN_MAX_Z, PAN_MAX_Z)`（`PAN_MAX_Z = 1.65`）
       - `p.tx = tx; p.target_tx = tx; p.tz = tz; p.target_tz = tz`
     - 視点プリセットボタン（`俯瞰` / `横` / `真上`）を押すと従来通り中央注視点へ滑らか復帰する。
3. **ホイールズーム（FFI `kind = 4`、既存互換維持）**
   - 既存の `?zoom=` やテスト互換を維持しつつ、距離に応じた乗算ズーム（`p.target_dist = clamp(p.target_dist * exp(delta * 0.14), min_d, max_d)`）＋フレームレート非依存の滑らかな減衰（`1.0 - exp(-12.0 * dt)`、`reduced_motion` 時は即時反映）へ改善する。
   - ※URL `?zoom=` 適用時は従来通り画面に即反映されるよう `reduced_motion` 相当または直後フレームで収束。

#### 2-2. JS ホスト（`site-src/app20/web/template.html`）
1. **比率乗算＋中点差分によるピンチ＆パン計測**
   - `lastPinchDist` に加え `lastPinchMidX` / `lastPinchMidY` を保持。
   - 2 本指移動時：
     - `dist = Math.hypot(pts[1].x - pts[0].x, pts[1].y - pts[0].y)`
     - `cx = (pts[0].x + pts[1].x) * 0.5`, `cy = (pts[0].y + pts[1].y) * 0.5`
     - `ratio = clamp(lastPinchDist / Math.max(dist, 4), 0.5, 2.0)`（`lastPinchDist >= 4 && dist >= 4` のとき）
     - `panDx = (cx - lastPinchMidX) / Math.max(1, w)`, `panDy = (cy - lastPinchMidY) / Math.max(1, h)`
     - rAF 合流バッファ `pendingPinchMove` へ `scale *= ratio`（乗算合成）、`panDx += panDx`、`panDy += panDy`（加算合成）で蓄積し、`flushPendingMove()` で `sendAppPointer(5, p.scale, 0, p.panDx, p.panDy)` を 1 回送出。
2. **マルチタッチ遷移ガード＆Safari 対策**
   - `activePointers.size >= 2` 突入時に `pendingDragMove = null` を即クリア。
   - 2 本指→1 本指移行時（`wasPinching === true` のまま 1 本指が残った状態）は、すべての指が離れる（`activePointers.size === 0`）まで 1 本指オービット回転へ遷移させず、誤回転を完全防止。
   - `lostpointercapture` リスナを追加し `finishPointer(e, true)` で幽霊ポインタを確実に解放。
   - `canvas` へ `gesturestart` / `gesturechange` の `e.preventDefault()`（`{ passive: false }`）を登録し、iPadOS/iOS Safari のネイティブピンチ競合を抑止。

#### 2-3. Blood ユニットテスト追加（`m2_runtime_tests.blood`）
- `kind = 5` で `scale = 0.5`（指間隔 2 倍）を渡したとき、PC・スマホ縦（`390×844`）ともに実効カメラ距離が厳密に `1/2` になること。
- スマホ縦（`390×844`）で最大ズームアウトした直後にズームインしても 1 回目から即座に実効距離が縮小すること（デッドゾーン不在）。
- スマホ縦（`390×844`）で最接近ズームしたとき実効距離が `DIST_MIN (2.40)` まで到達すること。
- `kind = 5` で 2 本指パン（`dx, dy`）を渡したとき `tx, tz` がボード範囲 `[-PAN_MAX_X, PAN_MAX_X] × [-PAN_MAX_Z, PAN_MAX_Z]` 内で正しく移動・クランプされ、`set_camera_preset` で中央へ戻ること。

---

## パート 3：`app19`・`app18` の多端末対応（`app20` 準拠への引き上げ）

### 3-1. `app19` アップデート
- **対象**:
  - [site-src/app19/web/template.html](../../site-src/app19/web/template.html)
  - [site-src/app19/core/src/renderer.blood](../../site-src/app19/core/src/renderer.blood) / [wasm_entry.blood](../../site-src/app19/wasm/src/wasm_entry.blood)
  - テスト: `scripts/tests/app19-ui.test.cjs` / `scripts/tests/app19-autotest.test.cjs`
  - 出力: `site/app19/index.html`（`build_single.sh` 再ビルド）
- **変更内容**:
  1. `template.html`:
     - WebGL2 取得前に `preProfile = hostWebgl.detectDeviceProfile(window, navigator, null, { urlQuality, urlMaxPx })` を算出し、`powerPreference`（`high-performance` / `default`）を決定。
     - WebGL2 取得後に `deviceProfile = hostWebgl.detectDeviceProfile(window, navigator, ctx, { urlQuality, urlMaxPx })` を確定。
     - `computeCanvasDimensions` へ `maxDesktopOutPixels`（`high-desktop: 2.8M` / `low-desktop: 1.6M` / `ultra-low: 0.65M` px）と `maxDpr` を接続。
     - `createDrsController` へ `allowCacheOnDesktop: true`・`allowCap30OnDesktop: true`・`maxTier`・`initialTier`・`want30: deviceProfile.cap30Default` を接続。
     - `html.is-low-tier` CSS（T0 / `ultra-low` 時に `backdrop-filter: none`＋不透明背景）および `syncLowTierClass()` を追加。
     - `shouldInvalidateCompositeDepth` を `(tier <= 1 || isMobile)` へ補強。
     - `?quality=`・`?maxpx=`（小文字/大文字両対応）をプロファイルへ接続し、`getPerfInfo()` で `profile` / `maxTextureSize` / `isSoftwareRenderer` / `maxOutPixels` / `isLowTierClass` を出力。
  2. `renderer.blood` / `wasm_entry.blood`:
     - 机ベイク `t_desk_alb` / `t_desk_nrm` およびシャドウ解像度を `app_set_tex_quality(high_res)`（または `quality_tier <= 1` 連動）対応とし、`low-desktop` / `ultra-low` PC でも 1024² へ抑えて VRAM を約 32MB 削減。
  3. 再ビルドにより `site-src/_shared/blood3d-host/webgl-bridge.js` の `gl_floats` ゼロアロケーション化＆WASM ビューキャッシュを `site/app19/index.html` へ反映。

### 3-2. `app18` アップデート（Blood コア変更不要）
- **対象**:
  - [site-src/app18/web/template.html](../../site-src/app18/web/template.html)
  - テスト: `scripts/tests/app18-drs.test.cjs` / `scripts/tests/app18-dom-contract.test.cjs`
  - 出力: `site/app18/index.html`（`build_single.sh` 再ビルド）
- **変更内容**:
  1. `template.html`:
     - `app19`/`app20` と同一の 4 段階デバイスプロファイル（`detectDeviceProfile`）・PC 総画素上限（`maxDesktopOutPixels`）・Desktop 学習キャッシュ＆30fps 防衛（`allowCacheOnDesktop: true`, `allowCap30OnDesktop: true`, `maxTier`, `initialTier`, `want30`）・`html.is-low-tier` CSS ブラー停止を配線。
     - `devicePixelRatio` の動的変化検知（ブラウザズーム・マルチディスプレイ移動時の `scheduleResizeSync`）を追加。
     - `shouldInvalidateCompositeDepth`（`tier <= 1 || isMobile`）を `createWebGLBridge` へ接続。
     - `?quality=`・`?maxpx=`・`?shared=1`（共有端末での `localStorage` 学習キャッシュ無効化）を対応。
     - 待機中の自動昇格 `waitingMode` を `drs.tryIdleStepUp` へ接続。
     - `getPerfInfo()` 診断出力を追加。
  2. 再ビルドにより `webgl-bridge.js` の `gl_floats` ゼロアロケーション化＆WASM ビューキャッシュを `site/app18/index.html` へ反映。

---

## パート 4：実装順序と検証計画（BUILD モード実行時）

### 並列タスク分割（BUILD モード）
1. **ワーカー A（`app20` Blood コア＋テスト）**: `physics.blood` / `app.blood` / `m2_runtime_tests.blood` のピンチ 1:1 追従・モバイル縦デッドゾーン解消・2 本指パン実装＋Blood テスト全 PASS。
2. **ワーカー B（`app20` Web テンプレート＋契約テスト）**: `template.html` の全画面表示（iPadOS ブロックなし・非対応時のみ `#fs-notice`・操作パネル維持）＋二本指ピンチ＆パン計測・マルチタッチガード＋`app20-host-contract.test.cjs` 拡充。
3. **ワーカー C（`app19` 多端末対応）**: `app19` の `template.html`＋`renderer.blood`＋テスト更新。
4. **ワーカー D（`app18` 多端末対応）**: `app18` の `template.html`＋テスト更新。
5. **統合ビルド＆実機相当検証**:
   - `app20` / `app19` / `app18` の `build_single.sh` 実行。
   - Blood テスト＋全 Node 回帰テスト（`shared-blood3d-host`・`blood3d-host-perf`・`app18`・`app19`・`app20`）全件 PASS。
   - ブラウザ検証（PC `1280×900`・モバイル `390×844` の `overflowX = 0`、コンソールエラー 0 件、`?quality=ultra-low` / `low-desktop` / `mobile` / `high-desktop` のプロファイル切替、`app20` の全画面ボタン＆ピンチ/パン実動作確認）。
