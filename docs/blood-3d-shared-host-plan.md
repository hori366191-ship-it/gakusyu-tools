# Blood 3D 教材アプリ共通ホスト基盤化方針（パターン B 実行計画・v2）

Blood（`0.0.30` 基準・WASM ターゲット）＋極薄 WebGL2 / Web Audio ホストで構成する 3D 学習ツール（`app18`, `app19` および今後新規制作する `app20` 以降）について、**コンテキスト肥大化を防ぎつつ全アプリで iPadOS Safari・Android Chrome 151+ を含む高い安定性を横展開するための設計方針と移行計画**を定める。

---

## 1. 背景と課題

1. **既存大型アプリの丸ごと参照によるコンテキスト肥大化**
   - `site-src/app19/web/template.html` は 13,400 行超（英単語教材 UI・復習アルゴリズム・PHP 同期を含む）に及ぶ。新規アプリ制作時に `app19` を丸ごと参照させると、エージェントのコンテキストを圧迫するうえ教材固有の複雑さまで引きずられやすい。
2. **ホスト基盤の個別保守によるバグ再発・二重修正**
   - `app18` と `app19` が同系統の WebGL2 / Web Audio / DRS / HUD 基盤を個別テンプレート内に抱えていた結果、以下の実機不具合が個別対応となった。
     - iPad A16 / iPadOS Safari（60Hz）での `15.5ms` 自爆フレームスキップ、30fps 制御時の `32.5ms` ビート落ち（20fps / 14〜15fps 落ち・`perfCap30` 復帰不能）
     - `updateDisplayInterval` の即最小値追従による単発ジッタでの高リフレッシュ誤判定
     - `renderScale < 1.0` 時の `outW/outH` 分離による Pass 5 合成負荷の残留
     - 学習キャッシュ（`localStorage`）の世代管理不足による旧ビルド降格状態の残留
     - Blood の `--opt z` 非インライン化と動的紙面テクスチャの毎操作フル再ベイク
     - Chrome 151+（Android Chrome 含む）での `DeviceOrientationEvent.requestPermission` 実装に伴う起動時ジャイロ未有効化
3. **既存アプリ間での FFI 契約分岐・実機知見の片側未反映**
   - `app18` と `app19` で、`gl_resolve` の `flags` bit0・品質ティアの数値方向・`gl_target` 引数数・`is-mobile` 判定基準が分岐している。また、`app19` は多段フォールバックや Chrome 151+ 対応ジャイロが進む一方、`app18` 由来の `28.0ms` 閾値・`outW=rw`・学習キャッシュ・`--opt 2` は未反映のままとなっている。
4. **Blood `0.0.28` への更新に伴う前提変化**
   - `0.0.20` 時代と異なり、`0.0.28` では `math` / `math.tex` / `noise` / `motion` / `materials` / `audio` / `color` / `svg` / `verify` などの公式 `pure` パッケージ群や、`--lto`・`--wasm-stack-size`・WASM SIMD128 既定 ON・`bind.Pack`・`std.hot`・`gpu` / `shader` / `ui.web` が追加されている。自前実装すべき範囲と公式パッケージへ委ねる範囲を再定義する必要がある。

---

## 2. Blood `0.0.30` 基準のアーキテクチャ住み分け（ADR）

| 層 | 採用方針 | 理由 |
|---|---|---|
| **Blood コア内の汎用計算・表現** | **公式 `pure` パッケージを優先採用**（`math`, `math.tex`, `noise`, `motion`, `materials`, `audio`, `audio.sfx`, `color`, `svg`, `verify`, `bind.Pack`, `std.hot`） | 毎アプリで 3D 数学・ノイズ・波形合成・数式レイアウトを手書きする重複とバグを削減できる。着工前に必ず `blood pkg search` を確認する。 |
| **3D 描画・Web ホスト・教材 UI 層** | **当面は「極薄 WebGL2＋GLSL ES 3.00＋HTML/CSS/JS 教材 UI」を継続**（`ui.web` / `shader`(WGSL) への全面移行は見送り） | 塾向け学習ツールでは **iPadOS Safari / 旧端末互換性、単一 HTML 配信の軽量性、日本語 IME・アクセシビリティ・教材固有 UI の実装効率、既存 PBR シェーダ資産** が最優先となるため。WebGPU / `ui.web` が iPadOS Safari で成熟し単一 HTML 要件と折り合える段階で再評価する。 |
| **WASM ビルド最適化** | **`--opt 2` を標準**とし、`--lto`（`thin` / `full`）・既定 ON の WASM SIMD128・`--wasm-stack-size` は `app20` 着工時の実測で標準値を確定 | `--opt z` による非インライン化を避けつつ、Blood `0.0.30` の LTO・SIMD128 の恩恵（サイズ／速度）を iPadOS 実機で検証して横展開する。 |

---

## 3. 二段階の運用方針

### 段階 1（パターン A・適用済み）：スキル正本化＋ピンポイント参照
- 共通原則と実戦確定値はスキル `blood-3d-edtech-craft`（`SKILL.md` および `references/*.md`）へ反映済み。
- 共通ホスト基盤を切り出すまでの間、エージェントは大型テンプレート全体を読まず、スキルを正本とし、コード細部が必要な場合のみ `app18` / `app19` の該当関数をピンポイント参照する。

### 段階 2（パターン B・`app20` 着工時実行）：共通ホスト基盤の切り出し
- **モジュール別の採用ベース**（単一アプリ丸ごと流用ではなく、両アプリの最良実装を統合する）：
  - `drs.js`：**`app18` ベース**（`28.0ms`＋30Hz 無効化・EMA `[6.5, 22.0]`・`perfCap30`・学習キャッシュ世代管理）＋ **`app19` の待機自動昇格**（`shouldRunWaitingStepUp`）を統合。
  - `webgl-bridge.js`：**`app19` の HDR/MSAA/深度多段フォールバック・`compositeInvalidateTarget`・静的文字列キャッシュ** ＋ **`app18` の `gl_draw_range`・`gl_table` 実実装・加算ブレンド／前面カリング・初期化リトライ** を統合。
  - `audio-bridge.js`：両者の長所（Worker PCM・Compressor/Convolver 省電力ゲート・Safari/iPadOS 覚醒・無音自動 `suspend`/`resume`）を統合。
  - `diag-hud.js`：両者の診断 HUD・`?autotest=bench`・画質リセット導線を統合。
  - `optional/gyro-bridge.js`（任意）：**`app19` のクォータニオン右 twist 分解・Chrome 151+ 起動時サイレント自動許可・iPadOS 案 A トリガー＆拒否時復帰手順案内** を任意モジュールとして切り出し。
- **実行タイミング（トリガー）**：
  1. **次の Blood 3D 教材アプリ（`app20` 相当）の新規着工時**（最優先トリガー）
  2. または、既存 `app18` / `app19` のホスト基盤（DRS・Audio・WebGL・HUD）に次回の仕様変更・障害修正が入ったタイミング
- **原則**：新規の Blood 3D 教材アプリでホスト基盤をゼロからコピペ実装することは禁止し、本方針に従って共通ホスト基盤を構築・採用する。

---

## 4. 共通ホスト基盤のアーキテクチャ詳細

### 4.1 単一 HTML 原則の維持（ビルド時インライン結合方式）
- 共通ホストの正本は **`site-src/_shared/blood3d-host/`** 配下に配置する。
- 配信形式は現行どおり **単一 HTML（`site/appXX/index.html`）** を維持し、外部 `<script src>` 参照によるキャッシュ不整合やオフライン破綻を防ぐ。
- 各アプリの `tools/build_single.sh` から共通バンドラ `build_single.py` を呼び出し、必要なモジュール群（コア必須＋任意プラグイン）と WASM Base64・アプリ固有データをインライン展開して単一 HTML を生成する。

### 4.2 ディレクトリ構成と現実的な規模目安
- 現行の純ホスト層は `app18` 約 2,200〜2,400 行・`app19` 約 1,900〜2,200 行（ジャイロ約 660 行別）。
- 過度な行数圧縮で Safari Audio 防衛や多段フォールバック等の実機対策を削らないよう、現実的な規模目安を **コア合計 1,500〜2,000 行（各モジュール 300〜450 行）＋ 任意 `gyro-bridge.js` 約 450〜600 行** とする。1 モジュール単位が小さいため、コンテキスト圧迫も十分回避できる。

```text
site-src/_shared/blood3d-host/
├── README.md               # 公開 API 契約・FFI 契約 v1・プレースホルダー仕様・移行チェックリスト
├── drs.js                  # 表示周期 EMA 推定・フレームキャップ・DRS ラダー・待機昇格・学習キャッシュ
├── webgl-bridge.js         # 薄い WebGL2 ラッパー (gl_*)・is-mobile 統一判定・画素予算 syncSize・復帰制御
├── audio-bridge.js         # Worker PCM 生成・Compressor/Convolver 制御・Safari/iPadOS 覚醒・suspend/resume
├── diag-hud.js             # 診断 HUD 描画・window.__appTest 基盤・?autotest=bench / 画質リセット導線
├── optional/
│   └── gyro-bridge.js      # （任意）3D クォータニオンジャイロ・Chrome 151+ 自動許可・iPadOS 案 A トリガー
└── build_single.py         # 共通バンドラ（任意置換マップ・</script 検証・WASM Base64 埋め込み・サイズ監視）
```

### 4.3 共通 FFI 契約 v1（新規 `app20` 以降の確定仕様）

`app18` / `app19` 間で分岐していた境界契約を、新規アプリ向けに以下で一本化する。

1. **WASM → JS インポート（WebGL2 / Host）**
   - `gl_resolve(src, dst, w, h, flags)`：**`bit0 = 1` を `withDepth`（深度 blit 実行）**、`bit0 = 0` を深度 blit 省略＋`DRAW_FRAMEBUFFER` 深度 `invalidateFramebuffer` に統一（肯定フラグ採用。`w/h` 省略時は `src` ターゲット寸法へフォールバック）。
   - `gl_target(w, h, kind, samples)` / `gl_bake_target(w, h, kind)`：`samples = 0` で端末自動多段フォールバック（HDR `R11F_G11F_B10F → RGBA16F → RGBA8`、MSAA `4→2→0`、深度 `24→16`）。ベイク専用 FBO は `gl_bake_target` へ分離。
   - 標準セットへ `gl_draw_range`・`gl_table`・`gl_bake_mips`・`gl_state`（加算ブレンド・前面カリング含む）・`gl_floats`（静的文字列キャッシュ＋一般長／`mat3` 対応）を含める。
2. **JS → WASM エクスポート（ライフサイクル / 品質制御）**
   - 初期化：`app_state_size()` / `app_init(handle, seed, reduced)`（`app_open` ではなく現行実体へ統一）。
   - 品質ティア：**`app_set_quality_tier(handle, tier)`** で「**値が小さいほど低画質**（例：`2=標準 / 1=軽量 / 0=最軽量`）」に統一し、FBO 二重再生成を防ぐ **`app_apply_view_config(handle, rw, rh, ow, oh, tier)`** を標準採用する。
   - 稼働判定・ベイク：`app_is_busy(handle)` に統一。`app_bake(handle, step)` は `setTimeout(0)` 非同期分割（`bakeStagesAsync`）を既定とし、段数はアプリ設定または `app_bake_count()` で指定する。
   - 音声：`app_sound_count()` / `app_sound(...)` は `handle` 非依存の純粋関数とし、Web Worker 単独実行を保証する。

### 4.4 各モジュールの必須契約（不変条件）

1. **`drs.js`（フレーム制御・適応品質）**
   - `updateDisplayInterval(rawRafMs)`：`4.0〜20.0ms` のみ受理し、`prev * 0.88 + raw * 0.12`（下限 `6.5ms`・上限 `22.0ms`）の EMA 平滑化で追従する。
   - `computeFrameCapIntervalMs(displayMs, want30)`：
     - `want30 === true`：`displayMs > 28.0` なら `0`（30Hz 以下の二重間引き禁止）、それ以外は **`28.0ms`**。
     - `want30 === false`：`displayMs <= 13.5`（90/120Hz）なら `14.0ms`、60Hz 帯は **`0`**（間引きなし）。
   - 稼働中の通常昇格（回数制限なし・指数バックオフ）＋スリープ／rAF 稼働中統合の待機自動昇格（`tryIdleStepUp`）＋`perfCap30` 復帰（60F 連続良フレーム）。
   - `localStorage` 学習キャッシュ：アプリ別プレフィックス＋**明示的バージョン番号**（例：`gakusyu-${appId}-perf-v${ver}`）、UA 検証、TTL（通常 7 日 / 強制限 24 時間）、手動「画質リセット」API（旧バージョンキーも併せて削除）。

2. **`webgl-bridge.js`（描画ホスト・ライフサイクル）**
   - **モバイル／Apple タッチ判定の統一**：タッチ搭載 Windows ノート PC を誤ってモバイル判定しないよう、**`(pointer: coarse)`（主ポインタがタッチ）**＋ Apple タッチ判定（`/iPhone|iPad|iPod/i` または `/Mac/i.test(platform) && maxTouchPoints > 1`）を基準とし、`(any-pointer: coarse)` は原則使用しない。判定結果で `html.is-mobile` を付与し、ライブ 3D 上の `backdrop-filter` を確実に無効化する。
   - WebGL2 取得は多段リトライ（`acquireWebGL2WithRetry`）を備え、`syncSize()` は画素数予算キャップ適用＋**`outW = rw; outH = rh`（`renderScale` 連動・拡大は CSS 委譲）**を既定とし、寸法変更時は次フレーム描画直前へ遅延適用する。
   - 非同期段階ベイク（`bakeStagesAsync`）、`webglcontextlost` / `webglcontextrestored`、`pageshow`（bfcache）復帰を標準実装する。
   - **Canvas 入力防衛＆汎用長押しリピート標準装備**：`shouldIgnoreCanvasPointerDown(e)`（マウス右／中クリックガード）、`attachCanvasInputGuard(canvas, opts)`（`<canvas>` 限定の `touch-action`/`-webkit-touch-callout`/`user-select` 抑止・`contextmenu`/`selectstart`/`dragstart` 抑止・長押し中のみの `window` `contextmenu` と条件付き `touchstart` 抑止で iPadOS 音声解禁／シート入力欄と両立）、および汎用長押しリピートコントローラ `createHoldRepeatController(opts)`（遅延・連打・全停止トリガー付き）を共通提供し、新規 3D アプリで長押しコンテキストメニュー不具合や固着を再発させない。

3. **`audio-bridge.js`（オフスレッド音声・Safari 防衛）**
   - Web Worker 上で同一 WASM バイト列から `app_sound` の 48kHz ステレオ PCM を生成（Transferable 転送＋非対応時 `setTimeout` フォールバック）。
   - `navigator.audioSession.type = 'playback'` の初回限定設定、`ensureAudio()` の連打抑止、`AudioContext` の無音時 `suspend()` と操作時 `resume()`（iPadOS `interrupted` 復帰・極小 WAV 覚醒・`currentTime` 停滞再生成含む）を内包する。

4. **`diag-hud.js`（診断・計測・テスト契約）**
   - FPS・worst ms・CPU ms・`renW×renH / outW×outH (scale)`・品質ティア・CAP 状態・`resting`・音声状態を表示する標準 HUD。
   - `window.__appTest` 共通フック、`?tier=` / `?scale=` / `?autotest=bench`、テスト音ボタン、画質リセットボタンを標準提供する。

5. **`optional/gyro-bridge.js`（任意・ジャイロ視差＆ブラウザ権限防衛）**
   - 3D クォータニオン右 twist 分解＋ソフトリセンター＋`prefers-reduced-motion: reduce` 最優先抑止。
   - 非 Apple 端末（Chrome 151+ 含む）では起動時にサイレント `requestPermission()` で 0 タップ自動有効化、失敗時は `'idle'` のままフォールバック。
   - Apple タッチ端末（iPadOS / iOS）では端末ローカル許可履歴（`localStorage`）による過去許可済み初回 1 タップ復元、未許可時は関連操作トリガー限定、拒否時は環境別（Safari タブ／PWA）復帰手順案内を提供する。

6. **`build_single.py`（汎用バンドラ・ビルド標準化）**
   - Blood WASM ビルドは **`--opt 2`** を既定とする（`--opt z` 禁止）。
   - 固定 2 プレースホルダーに限定せず、**任意のプレースホルダー置換マップ**（`__BLOOD3D_HOST_JS__`・`__WASM_BASE64__`・アプリ固有データ／遅延 JSON 生成フック）を受け取れるライブラリ兼 CLI とする。
   - インライン展開時の `</script` 注入検証、未展開プレースホルダー検出、WASM raw / gzip バイト数と最終 HTML サイズのログ出力を標準装備する。

7. **テスト可能なモジュール構造**
   - 各 JS モジュールの純粋ロジックは、**Node テストから文字列切り出し（`vm`）なしで直接 `require` 検証できる構造**（例：末尾の `if (typeof module !== 'undefined' && module.exports) module.exports = ...` 等、ブラウザインライン展開時は無害にスキップ）とする。

### 4.5 共通化しないもの（各アプリ側へ残す責務）
- 教材固有のロジック（出題・判定・スコア・SRS・解説）
- アプリ固有の UI / CSS レイアウト・デザイン
- 3D シーン固有の入力操作・カメラ遷移・演出パラメータ（ジャイロのブラウザ権限＆クォータニオン計算基盤のみ `optional/gyro-bridge.js` で任意利用）
- 任意の遅延データ JSON・クラウド同期 REST API（`app19` の PHP 連携等）

---

## 5. テスト戦略と現実的な段階移行手順

### 5.1 共通契約テスト（オフライン Node 回帰）
- `scripts/tests/shared-blood3d-host.test.cjs` を新設し、共通ホストモジュールを直接読み込んで以下を自動検証する：
  - `computeFrameCapIntervalMs` 全境界値（30Hz / 60Hz / 90Hz / 120Hz × `want30` true/false）
  - `updateDisplayInterval` の単発ジッタ耐性・高リフレッシュ収束・異常値（33.3ms 等）拒否
  - DRS 降格ラダー・指数バックオフ・待機自動昇格・`perfCap30` 復帰
  - 学習キャッシュのバージョン不一致・UA 不一致・TTL 失効・旧キー掃除
  - `is-mobile` 判定（タッチ Windows ノート非誤認・iPadOS 確実判定）、`syncSize` の `outW/outH` 連動、`ensureAudio` 初回限定・連打抑止
  - Canvas 入力ガード（`shouldIgnoreCanvasPointerDown`・`attachCanvasInputGuard` の `contextmenu` / `selectstart` / `dragstart` / 条件付き `touchstart` 抑止と通常時入力欄保護）および `createHoldRepeatController`（初回発火・遅延連打・空停止・外れ／キャンセル全停止）
  - `optional/gyro-bridge.js` の Chrome 151+ 起動自動許可・iPadOS 案 A トリガー・`prefers-reduced-motion` 抑止
  - `build_single.py` によるインライン結合・`</script` 安全検証・未展開プレースホルダー検出

### 5.2 段階移行ステップ（既存安定アプリへの無理な一括置換を避ける）
1. **Phase 1（必須・新規アプリ `app20` 着工時：初版構築＆初回導入）**
   - 3 節のモジュール別採用ベースと 4.3 節の FFI 契約 v1 に従い、`site-src/_shared/blood3d-host/` と `scripts/tests/shared-blood3d-host.test.cjs` を構築する。
   - `app20` へ初回導入し、PC・スマホ（Android Chrome 151+）・iPad（iPadOS Safari）実機で 60fps 安定性・HUD・音声復帰・（採用時）ジャイロを確認する。
   - 併せて `blood-3d-edtech-craft` スキル内の FFI 例示名（`app_open` 等）や `is-mobile` 判定記述を FFI 契約 v1 と一致させる。
2. **Phase 2（`app19` の段階移行：ローカル移行済）**
   - 共通ホスト（`drs.js`, `webgl-bridge.js`, `audio-bridge.js`, `diag-hud.js`, `optional/gyro-bridge.js`）および `--opt 2`・`28.0ms`・学習キャッシュへ移行済み。
   - 既存テスト（`app19-ui.test.cjs`・`app19-autotest.test.cjs`）の参照先も共通ホスト単体テスト＋ビルド済み `site/app19/index.html` 検査へ整理済み。
3. **Phase 3（`app18` の段階移行：ローカル移行・品質ティア FFI 契約 v1 統一済）**
   - 共通ホスト（`drs.js`, `webgl-bridge.js`, `audio-bridge.js`, `diag-hud.js`）へ移行済み。さらに Blood コア／WASM（`app_set_quality` / `app_set_quality_tier` / `app_apply_view_config`）・`APP18_DRS_TIERS`・診断 HUD を FFI 契約 v1（`T2`=標準 / `T1`=軽量 / `T0`=30FPS 防衛最軽量＋`desktop`/`mobile` 別軸、学習キャッシュ `gakusyu-app18-perf-v5`）へ完全統一済み。
   - `app18-drs.test.cjs` / `app18-dom-contract.test.cjs` / `app18-shaders-contract.test.cjs`・Blood テスト 52 件・共通ホスト単体テストすべて PASS を確認済み（本番反映は別途実施）。

---

## 6. Blood コア側の併用チェックリスト（Blood `0.0.30` 基準・新アプリ着工時）

共通ホスト基盤と併せ、各アプリの Blood コア（`site-src/appXX/core/`）では以下を標準チェック項目とする。

- [ ] 実装前に `blood pkg search` を確認し、公式 `pure` パッケージ（`math`, `math.tex`, `noise`, `motion`, `materials`, `audio`, `audio.sfx`, `color`, `svg`, `verify`）で代替できる汎用処理を手書きしていないか
- [ ] `blood build --target wasm32-unknown-unknown --emit cdylib --opt 2` を使用しているか（`--lto`・SIMD128・`--wasm-stack-size` の実測確認含む）
- [ ] 4.3 節の共通 FFI 契約 v1（`gl_resolve` bit0 = `withDepth`、`app_set_quality_tier` 小さいほど低画質、`app_apply_view_config`、`app_is_busy`）に準拠しているか
- [ ] 毎操作で書き換わる動的 CPU テクスチャ（紙面・表示盤等）を「不変ベースキャッシュ＋オーバーレイ」に分離し、再ベイク時のヒープ増分を 0 バイトにしているか
- [ ] 非表示パネル／別視点で隠れている間の `dirty` 再ベイクを抑止し、表示復帰フレームで 1 回のみ反映しているか
- [ ] WebGL コンテキスト復帰時（`app_reset_render` 等）にキャッシュハンドルを引き継ぎ、再確保・二重解放・リークがないか
- [ ] 配列型 3D 操作子（キー・ボタン・パッド・鍵盤・盤面マス等）がある場合、「全操作子直撃優先 → 操作盤枠内の距離上限付き最近傍吸着（枠外・背景・余白は `-1`）」の 2 段階ヒット判定とし、Blood テスト 3 種（横隙間・縦／斜め谷間・枠外/余白除外）を整備しているか
- [ ] `blood check`・`blood lint`・`blood test`（モック単体テスト＋`std.Tape` プロパティテスト＋`verify` モデル検査）が全件 PASS しているか
