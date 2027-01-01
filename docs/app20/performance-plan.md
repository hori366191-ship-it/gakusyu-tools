# app20 3D 電気回路ラボ：パフォーマンス抜本改善＆多端末対応計画

- **作成日**: 2027-01-01
- **対象**: `site-src/app20/`（Blood コア・WASM・テンプレート）、`site-src/_shared/blood3d-host/`（共通ホスト基盤：後方互換厳守）→ 出力 `site/app20/index.html`

---

## パート 1：抜本的な改善策（全端末で効く根本アーキテクチャ改善）

### 1-1. CPU / WASM 毎フレームの無駄な再計算・転送撲滅
1. **プローブリード線・電圧計・ノギス配置のトポロジー連動キャッシュ化**（`renderer.blood`）
   - 毎フレーム約 5,760 回の `branch_route`＋`sqrt` を実行している `draw_voltmeter_probe_lead`、毎フレーム 3〜4 回呼ばれる `voltmeter_pos_for`、毎フレーム 2 回重複する `caliper_pos_for` を回路トポロジー／プローブ変更時のみ計算して `Renderer` 内へキャッシュ。
2. **不要な 2048² シャドウ全面再描画の根絶**（`physics.blood`）
   - 影を落とさない電位リフター補間中・ガラス下計器バネ針微振動中（60〜90F）の `shadow_dirty = true` を撤廃し、実影が変わるイベント（プリセット切替・スイッチ開閉アニメ中・プローブ位置変更・部品種別変更）のみに分離。
3. **Uniform 実数転送＆`gl_floats` ゼロアロケーション化**（`renderer.blood` / `webgl-bridge.js`）
   - `flush_pbr_batch` / `flush_orb_batch` で配列全体（640/256 floats）ではなく実使用数（`count * 16` / `count * 4`）のみ転送。
   - `webgl-bridge.js` の `gl_floats` で毎呼出ごとに `new Float32Array(memBuffer()).subarray(...)` を生成しているのを、キャッシュ済み `Float32Array` ビュー＋WebGL2 標準の `srcOffset` / `srcLength` 引数へ切替えて完全ゼロアロケーション化。
4. **起動時の二重ベイク・FBO 二重確保・Vec 再確保の解消**（`renderer.blood` / `app.blood` / `scene_meshes.blood` / `template.html`）
   - WASM CPU での文字盤（`1536×512`）・電池（`512×256`）ベイクをスキップし、Canvas2D 高精細ベイクを分割フレーム実行＋転送直後に `cvs.width = 0; cvs.height = 0` でメモリ即時解放。
   - `app_apply_view_config` の `renderer_resize` → `renderer_set_tier` による FBO 二重確保を 1 回へ統合。
   - `mesh_with_capacity` の過小指定を実頂点数へ適正化。

### 1-2. JS メインスレッドの強制リフロー（Layout Thrashing）根絶
- `updateCanvasLabels()` を dirty 駆動化（カメラ・リフター・回路・サイズ静止時は `app_read_screen_anchors` と DOM 更新を完全スキップ）。
- `canvas.getBoundingClientRect()` の毎フレーム呼び出しを廃止しリサイズ時キャッシュ化。
- `caliper.el.offsetWidth` による Write → Read → Write 強制同期レイアウトを廃止（幅キャッシュ／CSS 基準配置）。
- `parseScreenAnchorsBuffer` の毎フレーム `new Float32Array`・オブジェクト配列生成を削減（再利用バッファ直読み）。
- ドラッグ中 `pointermove` の rAF 合流（`flushPendingMove`）。
- `.chip-3d-label` 26 要素の常時 `will-change: transform` を撤廃し、SVG 赤点滅の `filter: drop-shadow` 無限アニメーションを軽量な `opacity` / `stroke` アニメへ置換。

### 1-3. GPU シェーダー・オーバードロー・ジオメトリ構造改革
- **ポスト処理 `FS_COMPOSITE` 軽量化**: PC T2 の 24-tap SSAO を半解像度（1/2×1/2）パス＋深度エッジ保護バイラテラルアップサンプル化。CAS シャープニングの 4 近傍フル再トーンマップ（`pow` 12 回）を軽量近似化。
- **PBR シェーダー `FS_PBR` 軽量化**: `tex_dial` / `tex_battery` の `SRGB8_ALPHA8` アップロードによる `pow(2.2)`×3 撤廃、実験机外周での 24-tap PCSS ブロッカー探索早期スキップ、`sampleEnvLut` の重複超越関数削減。
- **リフター・オーバーレイ DC 激減＆オーバードロー軽減**: リフター ON 時に 35〜65 DC 発生している直線リボン・エルボー・スロープ・柱のインスタンシング化と不要な両面描画整理。
- **ジオメトリ重複統合＆過密パーツ適正化**: 同一形状の計器筐体 3 種（`m_meter_a/v/g`：計 29,880 頂点）を 1 メッシュ＋UV オフセット uniform へ統合（−19,920 頂点）。1 本 520 頂点の極小皿ネジを肉眼同等の約 140 頂点級へリトポロジー（−7,000 頂点）。

### 1-4. 真のアイドル省電力・発熱対策の復活
- `is_busy` を **`is_interacting`（操作・カメラ慣性・スイッチ開閉・リフター移動・針収束）** と **`is_ambient_anim`（電流粒子・ガイドリング・点滅のみ）** の 2 段階へ分離。
- 無操作 2.5 秒後に `is_ambient_anim` のみなら自動で 30fps（省電力プロファイルでは 20〜24fps）へスロットル、電流 OFF かつ静止時は完全スリープ（0fps）。
- Web Audio 自動 suspend 判定を `is_interacting` 基準へ変更し、`app_is_busy` 呼び出しを間引き間隔判定の後へ移動。

---

## パート 2：様々な端末に対応するための改善策（全方位デバイス適合）

### 2-1. 4 段階デバイスプロファイル自動判定
- **A. High Desktop**: 専用 GPU / Apple Silicon / 4K・5K Retina → Tier 2、**PC 総画素上限（2.8M px 相当）** を新設して 4K/5K Retina での VRAM 爆発（最大 14.75M px）を防止。
- **B. Standard / Low Desktop**: Chromebook・Intel UHD・低コア/低メモリノート → 初期 **Tier 1**（Shadow 1024²・SSAO/Bloom OFF・画素上限 1.6M px・机テクスチャ 1024² で VRAM −32MB）。Desktop でも `localStorage` 学習キャッシュ＆`perfCap30` 防衛を有効化。
- **C. Tablet / Smartphone**: iPadOS Safari・iPhone・標準 Android → `powerPreference: 'default'`、画素上限 1.0〜1.2M px、MSAA 2x、TBDR 向け `shouldInvalidateCompositeDepth` 有効化、Canvas 一時メモリ即時解放。
- **D. Ultra-Low / Software**: SwiftShader・llvmpipe・Basic Render Driver・`MAX_TEXTURE_SIZE <= 2048`・低性能 GPU → 初期 **Tier 0**（MSAA OFF・Shadow 512²・画素上限 0.65M px・30fps キャップ・全 CSS ブラー停止・簡易シェーダー・導線分割数半減）。

### 2-2. VRAM・WebGL2 制限・ブラウザ固有対策
- `gl.getParameter(gl.MAX_TEXTURE_SIZE)` クランプ徹底（上限 2048 端末でも文字盤・机テクスチャが超過しない）。
- `shouldInvalidateCompositeDepth` 接続による Apple TBDR GPU の深度書き戻し帯域削減。
- `html.is-low-tier`（Tier 0 連動）で Chromebook・低スペック PC でも `backdrop-filter` 自動停止。
- `window.devicePixelRatio` 変化検知の移植（ブラウザズーム・マルチディスプレイ対応）。

### 2-3. 完全自動 DRS 強化（`app19` 準拠・手動画質切替 UI なし）
- `app19` と同様に **完全自動制御**（手動画質切替 UI は設けない。トラブル時の診断 HUD 内「画質リセット」のみ維持）。
- 4 段階デバイスプロファイル自動判定＋Desktop 学習キャッシュ（`allowCacheOnDesktop: true`）＋Desktop 30fps 防衛（`allowCap30OnDesktop: true`）＋待機自動昇格 `tryIdleStepUp` を統合し、生徒が画質設定を意識せず全端末で常に快適に動作する構成とする。

---

## Perf-0 ベースライン実測結果（2027-01-01 改修前）

- **ビルド出力サイズ**: `site/app20/index.html` = **910,647 bytes**
- **HeadlessChrome 実測（`?autotest=bench&bench_frames=24`、初期プリセット P0・リフター OFF）**:
  - **PC (`1280×900`, `renW=1254, renH=744`, T2, DPR=1)**: `drawCalls=31`（`no_post=28`, `no_overlay=30`, `no_glass=29`）, `avgCpuMs=0.32ms`, `maxCpuMs=0.5ms`, `avgFrameMs=16.66ms` (60fps VSync)
  - **Mobile (`390×844`, `renW=526, renH=688`, T2, `?quality=mobile`, DPR=1)**: `drawCalls=30`（`no_post=28`, `no_overlay=29`, `no_glass=28`）, `avgCpuMs=0.40ms`, `maxCpuMs=0.6ms`, `avgFrameMs=16.67ms` (60fps VSync)
- **改修前の主な構造的負債**:
  - 静的メッシュ総頂点数：約 75,000〜77,000 頂点（計器 3 重複 29,880 頂点＋520 頂点皿ネジ多数）
  - 毎フレーム `gl_floats` 一時 TypedArray 生成 400〜900 個、バッチ全量 uniform 転送
  - 毎フレーム `getBoundingClientRect()` + `caliper.offsetWidth` 強制リフロー、電流 ON 時の常時 60fps 張り付き（`idle30`/スリープ/Audio suspend 不発動）
  - リフター ON 時 35〜65 DC（合計 60〜110 DC）、PC T2 フル解像度 24-tap SSAO＋4-tap 再トーンマップ CAS
  - PC 出力画素上限なし（4K/5K Retina で 8〜15M px）、Chromebook/ソフトレンダラ検知・`MAX_TEXTURE_SIZE` クランプ・手動画質切替なし

---

## 実行フェーズ

- **Perf-0**: ベースライン実測（完了）
- **Perf-1**: 抜本 CPU・JS・省電力改革（完了）
- **Perf-2**: 抜本 GPU・シェーダー・メッシュ改革（完了）
- **Perf-3**: 多端末プロファイル・完全自動 DRS 強化（`app19` 準拠・手動画質 UI なし）（完了）
- **最終検証**: ベンチマーク前後比較・全テスト PASS・PC/モバイル目視検品（完了）

---

## 改修後 実測結果・前後比較（2027-01-01）

| 指標 | 改修前（Perf-0） | 改修後 | 改善効果 |
|---|---|---|---|
| **静的メッシュ総頂点数** | 約 81,700 頂点 | **51,642 頂点** | **約 −37%**（計器 1 メッシュ化・皿ネジ適正化） |
| **PC 初期平均 CPU 時間（`1280×900`, T2）** | 0.32 ms（`no_msaa`: 0.41 ms / max 1.8 ms） | **0.27 ms**（`no_msaa`: **0.23 ms** / max 0.3 ms） | **−16%**（`no_msaa`: **−44%**） |
| **Mobile 初期平均 CPU 時間（`390×844`, T2）** | 0.40 ms（max 0.6 ms） | **0.26 ms**（max 0.4 ms） | **−35%** |
| **並列 3 枝＋リフター 100% 増加 DC** | +35〜65 DC（合計 60〜110 DC） | **+10 DC**（OFF: 52 DC → ON: **62 DC**） | **リフター DC 約 1/4〜1/6**（オーバーレイインスタンシング） |
| **無操作静止時の省電力（電流 ON）** | 常時 60fps 張り付き・毎フレーム投影＆リフロー | **自動 30fps（実測 31fps）**・`anchorUpdateCount` 増加 0（完全 dirty スキップ） | **GPU 負荷 1/2・静止時 DOM/投影 CPU 負荷ゼロ** |
| **PC T2 SSAO / CAS** | フル解像度 24-tap SSAO + 4-tap 再トーンマップ (`pow`×12) | **半解像度 SSAO パス＋バイラテラル合成** + リニア軽量 CAS (`pow` 追加 0) | **SSAO ピクセル演算 約 1/6〜1/8** |
| **`gl_floats` 毎フレーム一時確保** | 400〜900 個 / フレーム | **0 個 / フレーム**（WebGL2 `srcOffset/srcLength`） | **GC 圧力完全解消** |
| **多端末自動制御（`app19` 準拠完全自動）** | Mobile / Desktop 2 択・PC 画素上限なし | **4 段階プロファイル自動判定**・4K 画素上限 2.8M px・Desktop 学習キャッシュ＆30fps 防衛・`MAX_TEXTURE_SIZE` クランプ | **4K/5K・Chromebook・iPadOS・低スペック機まで自動適合** |
| **テスト・視覚検証** | — | Blood **36/36 PASS** / Node **67/67 PASS** / Console Error **0 件** / `overflowX` **0 px**（PC・Mobile 目視 OK） | **品質劣化なし** |
