# `app20` 次期機能拡張 確定計画：PC 右クリックパン・詳細数値表示・完全自由回路ビルダー

- **作成日**: 2027-01-01
- **参照元設計書**: [`docs/app20/design.md`](./design.md)（v2「完全自由配線モード」計画）
- **対象**:
  - Blood コア・WASM: `site-src/app20/core/src/*.blood`, `site-src/app20/wasm/src/wasm_entry.blood`
  - Web ホスト・UI: `site-src/app20/web/template.html`
  - テスト: `site-src/app20/core/src/m2_runtime_tests.blood`, `scripts/tests/app20-host-contract.test.cjs`
  - 出力: `site/app20/index.html`（`site-src/app20/tools/build_single.sh`）
- **ユーザー確定事項**:
  1. **PC 右クリックドラッグでの平行移動（パン）**を実装する（中ドラッグ・`Shift+左ドラッグ`も併せて対応）。
  2. **各抵抗の `V / I / P`・電源の回路全体 `V / I / R_eq / P` 表示**は、**「`ラベル: 簡潔 ⇄ 詳細 ⇄ OFF` 3 段階切替＋ホバー／選択時の自動展開＋重なり自動回避＋`#quick-pop` ライブ数値バー」**で実装する。
  3. **自由回路構築**は、**「3D 盤面 5×3（15 点）グリッド 2 点結線（タップ→タップ／ドラッグ両対応）」＋プリセット改造コピー＋Undo／全消去**で実装する。
  4. 上記すべてを **一括実装** する。

---

## パート 1：PC 右クリックドラッグによる平行移動（パン）

### 対象ファイル
- [site-src/app20/web/template.html](../../site-src/app20/web/template.html)
- [scripts/tests/app20-host-contract.test.cjs](../../scripts/tests/app20-host-contract.test.cjs)

### 実装仕様
1. **WASM 側は既存 FFI を無改造流用**
   - 2 本指パンと同一の `app_pointer(handle, 5, 1.0, 0, panDx, panDy)`（`scale = 1.0` で距離不変、カメラ向き基準でボード XZ 平面内を `[-2.40, 2.40] × [-1.65, 1.65]` クランプ移動）を使用する。
2. **JS ポインタ制御（`template.html`）**
   - `pointerdown`: 共通ホスト `shouldIgnoreCanvasPointerDown(e)` をそのまま呼ぶ前に、マウス入力の **右ボタン（`e.button === 2`）・中ボタン（`e.button === 1`）・`Shift+左ボタン`（`e.button === 0 && e.shiftKey`）** をパンモード（`rec.mode = 'pan'`）として受理する（中ボタン時はオートスクロール防止のため `e.preventDefault()`）。
   - `pointermove`: `rec.mode === 'pan'` なら `panDx = dx / w`, `panDy = dy / h` を既存の rAF 合流バッファ（`pendingPinchMove`）へ `scale = 1.0` で加算合流し、`flushPendingMove()` から `sendAppPointer(5, 1.0, 0, panDx, panDy)` を送出する。ドラッグ中は `canvas` へパン中カーソル（`grabbing`）を適用。
   - `pointerup` / `pointercancel` / `lostpointercapture`: `rec.mode === 'pan'` で開始したポインタは移動距離によらず **`sendAppPointer(3, ...)`（部品タップ・スイッチ開閉・`#quick-pop`）を一切発火しない**。
   - **キャンバス外リリース時のコンテキストメニュー抑止**: `webgl.attachLifecycleListeners` へ `guardInput: { isHoldActive: () => isMousePanning || (performance.now() - lastMousePanEndAt < 250) }` を渡し、右ドラッグ中にカーソルが `canvas` 外へ出て離された場合も OS コンテキストメニューを確実に抑止する。
   - パン後は既存の視点ボタン（`俯瞰` / `横` / `真上`）の再押下で初期注視点＆初期距離へ中央リセット可能。

---

## パート 2：抵抗（V / I / P）＆電源（回路全体 V / I / R_eq / P）の詳細表示と視認性設計

### 対象ファイル
- [site-src/app20/web/template.html](../../site-src/app20/web/template.html)
- [scripts/tests/app20-host-contract.test.cjs](../../scripts/tests/app20-host-contract.test.cjs)

### 実装仕様
1. **`ラベル` ボタンの 3 段階切替（`compact` → `detail` → `off`）**
   - 状態変数 `labelMode`：`'compact'`（既定：`ラベル: 簡潔`）→ `'detail'`（`ラベル: 詳細`）→ `'off'`（`ラベル: OFF`）。
   - URL クエリ互換：`?labels=0` → `'off'`、`?labels=detail` → `'detail'`、それ以外 → `'compact'`。
   - ボタン表示は省スペース維持（例：`ラベル` / `ラベル詳` / `ラベル切` または `ラベル: 簡` / `ラベル: 詳` / `ラベル: 切` 等、モバイル幅 `390×844` で横はみ出し `0px`・折り返し過多にならない短表記）。
2. **2 段コンパクトバッジのフォーマット**
   - **`compact` モード時**:
     - 通常部品は従来どおり 1 行（抵抗 `10Ω`、電源 `6.0V`、電流計 `0.60A`、電圧計 `6.00V`）で盤面をスッキリ保つ。
     - **マウスホバー中（`hoveredBranchIdx`）または選択中（`selectedBranchIdx`）の抵抗・豆電球・電源のみ自動で 2 段詳細カードへ展開**し、最前面（高い `z-index`）へ表示する。
   - **`detail` モード時**:
     - すべての抵抗・豆電球・電源を 2 段コンパクトバッジで一括表示する。
   - **各部品の詳細表示内容**（WASM の `app_read_telemetry` / `app_read_topology` 出力をそのまま活用）：
     - **抵抗・豆電球**:
       - 上段（太字）：`10Ω`（開放時 `開放`）
       - 下段（等幅・色分けドット／控えめカラー：`V`=琥珀、`I`=水色、`P`=緑系）：
         - 通常時：`6.0V · 0.60A · 3.6W`（有効桁数を読みやすく整形、例 `>= 10` は小数 1 桁、`>= 1` は 1〜2 桁、`< 1` は 2 桁）
         - 短絡時：`短絡警告`
         - 開放・電流 0 時：`0V · 0A · 0W`（開放時は `開放 · 0A`）
     - **電源（電池）**:
       - 回路全体指標の定義：
         - 電源数 = 1 の場合：
           - 上段：`6.0V`（内部抵抗 $r > 0$ で電流が流れている場合は `6.0V (端5.4V)` のように起電力と端子電圧を併記）
           - 下段：`全体 0.60A · 10Ω · 3.6W`（`I_total = |branch_i|`, `R_eq = eqResistanceOhm`（`< 0` なら `∞Ω`）, `P_total = totalSupplyW` または `|V*I|`）
           - 短絡時：`短絡! 回路保護`
         - 電源数 >= 2（多電源回路）の場合：
           - 上段：`6.0V`（逆流充電中は `充電` バッジ併記）
           - 下段 1 行目（この電源）：`0.40A · 2.4W`
           - 下段 2 行目（主電源 `idx` 最初の 1 基のみ回路全体サマリを添える）：`全体 総P 3.6W`（または `R_eq` 算出可能な場合 `全体 R_eq · 総P`）とし、多電源で誤った単一電流・単一合成抵抗を出さない。
     - **電流計／検流計・常設電圧計・ノギス**: 既存表記を維持。
3. **2D ラベル重なり自動回避（`resolveLabelOverlaps`）**
   - `updateCanvasLabels()` 内で、可視ラベルの基準 `(x, y)` と幅・高さ（DOM 実測キャッシュ）から、重なりペアを検出して 3〜4 反復の軽量 2D 押し出しを行う。
   - 押し出し後はキャンバス安全マージン内（`.top-bar` 下端〜`.bottom-dock` 上端・左右余白内）へクランプし、ホバー／選択展開中のカードは移動重みを小さくして視線を安定させる。
   - レイアウト計算コストを抑えるため、アンカーバージョン・ホバー・選択・テレメトリ変化時のみ再計算する。
4. **クイックポップ（`#quick-pop`）のライブ数値バー追加**
   - 編集可能な抵抗・豆電球・電源の `#quick-pop` 内にも、`V / I / P`（電源なら＋全体の `I / R_eq / P`）のライブ数値ストリップを常時表示し、スライダー操作・スイッチ切替に合わせてリアルタイム更新する。

---

## パート 3：自由回路ビルダー（3D 盤面 5×3 グリッド 2 点結線）

### 3-1. Blood コア・WASM FFI 拡張

#### 対象ファイル
- [site-src/app20/core/src/circuit.blood](../../site-src/app20/core/src/circuit.blood)
- [site-src/app20/core/src/presets.blood](../../site-src/app20/core/src/presets.blood)
- [site-src/app20/core/src/physics.blood](../../site-src/app20/core/src/physics.blood)
- [site-src/app20/core/src/renderer.blood](../../site-src/app20/core/src/renderer.blood)
- [site-src/app20/core/src/app.blood](../../site-src/app20/core/src/app.blood)
- [site-src/app20/wasm/src/wasm_entry.blood](../../site-src/app20/wasm/src/wasm_entry.blood)
- [site-src/app20/core/src/m2_runtime_tests.blood](../../site-src/app20/core/src/m2_runtime_tests.blood)

#### 実装仕様
1. **カスタム回路定数と 5×3 グリッド座標（計 15 点、`MAX_NODES = 16` 以内）**
   - `PRESET_CUSTOM: u32 = 10` を定義。
   - グリッド ID `gid = gz * 5 + gx`（`gx ∈ 0..4`, `gz ∈ 0..2`, 計 15 点）：
     - `grid_x(gx) = -1.80 + (gx as f32) * 0.90`（`-1.80, -0.90, 0.00, +0.90, +1.80`）
     - `grid_z(gz) = -1.00 + (gz as f32) * 1.00`（`-1.00, 0.00, +1.00`）
   - 既存ノードの検索：座標距離 `< 0.18` 内にノードがあれば再利用し、無ければ `add_node` で自動追加する。
2. **トポロジ編集機能（`circuit.blood` / `app.blood` / `wasm_entry.blood`）**
   - `app_begin_custom(handle, mode: u32) -> i32`:
     - `mode = 0`: 完全な空の盤面（ノード 0・ブランチ 0、`preset_id = PRESET_CUSTOM`）
     - `mode = 1`: スターター（左側に `6.0V` 電池 1 個を `(0,0) - (0,2)` へ配置済み、すぐ抵抗や導線をつなげる状態）
     - `mode = 2`: 現在表示中のプリセット回路をそのまま `preset_id = PRESET_CUSTOM` へコピーし、全ブランチを `editable = true` にして改造開始
   - `app_custom_add_branch_grid(handle, gx0, gz0, gx1, gz1, kind, val_a, val_b, has_switch) -> i32`:
     - 始点・終点が同一グリッドなら `-1`、ノード上限超過（16）なら `-2`、ブランチ上限超過（24）なら `-3` を返す。
     - 新規ブランチは `editable = true`, `closed = true` で追加し、直ちに `solve_circuit`・`physics` 配列同期・`shadow_dirty = true`・`bump_anchor_version` を実行して新ブランチ ID を返す。
     - ※`ground_node` / `probe_pos` / `probe_neg` が未設定（空盤面から初結線した直後など）の場合は、電池の負極を `ground_node`・電池の両端を `probe_pos`/`probe_neg` へ自動初期化してプローブ・電位表示がすぐ機能するようにする。
   - `app_custom_add_branch_nodes(handle, node_a, node_b, kind, val_a, val_b, has_switch) -> i32`:
     - プリセット改造モード時に、グリッド上にない既存ノード ID 同士も結線できるよう提供。
   - `app_custom_remove_branch(handle, branch_id) -> i32`:
     - 指定ブランチを削除（末尾詰め）し、どのブランチにも接続されなくなった孤立ノードを自動削除して全ブランチの `node_a`/`node_b` および `ground_node`/`probe_pos`/`probe_neg` を安全に再マッピングする。
     - 削除後に再計算・`physics` 再同期・`shadow_dirty = true`・`bump_anchor_version` を実行。
   - `app_custom_load_snapshot(handle, ptr, len) -> i32`:
     - Undo / Redo 復元用のフラット `f32` スナップショットローダ（ヘッダ `[node_count, branch_count, ground, probe_pos, probe_neg]` ＋ノード座標列＋ブランチ定義列を受け取り、`PRESET_CUSTOM` 回路を丸ごと決定論的に復元）。
   - `app_pick_board_grid(handle, nx, ny) -> i32`:
     - カメラのビュー投影逆変換（レイ方向計算）と盤面平面 `Y = BOARD_TOP_Y` の交点 `(wx, wz)` を算出し、最寄りグリッド点（距離閾値 `<= 0.42` 以内）の `gid (0..14)` を返す。範囲外は `-1`。
     - プリセット改造中に非グリッド既存ノードに近い場合は別途 `app_pick_at` でノード ID も拾えるようにする。
   - `app_set_build_preview(handle, active: u32, start_gid: i32, hover_gid: i32)`:
     - 自由回路の「配線モード中」フラグ・始点グリッド ID・ホバー中グリッド ID を Blood 状態へ保持し、`renderer.blood` でのガイド描画へ渡す。
3. **多重並列枝の自動迂回ルーティング＆3D ガイド描画（`presets.blood` / `renderer.blood`）**
   - **多重並列オフセット**: `PRESET_CUSTOM`（または任意回路で同一無向ペア `{a, b}` に複数ブランチがある場合）に、ペア内インデックス `k` と本数 `count` から垂直方向オフセット（例：`count == 2` なら `±0.38`、`count == 3` なら `-0.50, 0.0, +0.50`）を算出してコの字ルーティングし、部品本体・導線・ラベルが重ならないようにする。
   - **3D グリッドガイド描画**: `build_preview_active != 0` のときのみ、5×3 の 15 点へ控えめなガイドリング（未接続点＝半透明ドット、ホバー点＝明るいゴールドリング、始点＝発光リング）と、始点→ホバー点間の仮配線プレビュー線を描画する（既存プリミティブ＋インスタンス描画で追加ドローコールを最小限に抑える）。
   - **空盤面／ノード少数時の安全描画**: `node_count == 0` や `branch_count == 0` でも `renderer_draw`・`solve_circuit`・常設電圧計配置・ノギス計算・`app_read_screen_anchors` がパニック／ゼロ除算／NaN を一切起こさないことを保証する。
4. **Blood ユニットテスト追加（`m2_runtime_tests.blood`）**
   - 空盤面（ノード 0・ブランチ 0）の `solve_circuit` / `step_physics` / `app_read_screen_anchors` が安全（NaN ゼロ・パニックゼロ）であること。
   - グリッド結線で「電池 `6.0V`＋抵抗 `10Ω`＋導線」を組んだとき $I = 0.60\text{ A}, P = 3.60\text{ W}$ が厳密一致すること。
   - 同一 2 グリッド間に 2 本目の抵抗 `10Ω` を並列追加したとき $R_{\text{eq}} = 5.0\text{ Ω}, I_{\text{total}} = 1.20\text{ A}$ となり、KCL/KVL/エネルギー保存を満たすこと。
   - ブランチ削除で孤立ノードが自動掃除され、`ground_node` / `probe_pos` / `probe_neg` が常に有効インデックスに保たれること。
   - プリセットコピー → 改造 → スナップショット復元（Undo）でトポロジと計算結果が完全一致すること。
   - `app_pick_board_grid` が俯瞰・真上視点で盤面中央をグリッド ID `7`（`gx=2, gz=1`）に正しく解決すること。

### 3-2. Web UI・自由回路ビルダー＆2D 回路図連携

#### 対象ファイル
- [site-src/app20/web/template.html](../../site-src/app20/web/template.html)
- [scripts/tests/app20-host-contract.test.cjs](../../scripts/tests/app20-host-contract.test.cjs)

#### 実装仕様
1. **自由回路への導線**
   - プリセット選択（`#preset-select`）へ **`★ 自由回路（自分で組む）`**（スターター電池 1 個付き）を追加。
   - 自由実験台の下部ドックまたはインスペクタに **`この回路を改造`** ボタンを配置し、10 プリセットのどれからでもワンタップで自由回路へコピー移行できるようにする。
2. **自由回路ツールパレット（自由回路モード中のみ表示）**
   - 盤面下（`.bottom-dock` の上、または統合コンパクト行）に 1 行のツールパレットを表示：
     - モード選択：`操作`（既存パーツ選択・スイッチ開閉・オービット） / `電池` / `抵抗` / `豆電球` / `スイッチ` / `導線` / `電流計` / `削除`
     - アクション：`戻す`（Undo 最大 30 手・スナップショット方式） / `やり直す` または `空にする` / `真上`
   - **2 点結線操作（タップ→タップ & ドラッグ両対応）**：
     - 部品ツール選択中：
       - ホバー時に `app_pick_board_grid` で最寄りグリッドを強調表示（`app_set_build_preview`）。
       - **ドラッグ結線**：グリッド上で左押下（始点確定）→ 別グリッドへドラッグして離すと即結線！
       - **2 点タップ結線**：グリッドを 1 回タップ（始点ロック）→ 別のグリッドをタップ（終点確定）で即結線！（同じ点を再タップまたは `Escape` で始点キャンセル）。
       - 既存ノード（プリセット改造時の非グリッド端子含む）へも結線可能（`app_pick_at` でノードを拾えたらノード間接続 API を使用）。
       - 配線ツール選択中でも、**右クリックドラッグ（PC）や 2 本指ピンチ＆パン（タッチ）**はそのまま視点移動として機能する。
     - `削除` ツール選択中：3D 部品をタップすると即削除（削除前に Undo スナップショットを保存）。
     - `操作` ツール選択中：自由回路でも既存の `#quick-pop`（値・種別・極性反転・スイッチ開閉）＋自由回路専用「削除」ボタンが使える。
   - インスペクタ（`#branch-kind`）へ `電流計 (5)` を追加し、自由回路では電流計も編集・削除可能にする。
3. **2D 回路図 SVG 同期＆トポロジ解釈の拡張**
   - `parseTopologyBuffer` で `preset_id === 10`（`PRESET_CUSTOM`）を丸めずに保持する。
   - 2D 回路図 SVG（`render2dSchematic` / `getBranchOrthoRoute`）でも、多重並列ブランチに自動オフセット迂回パスを適用して見やすく描画する。
4. **回帰テスト拡充（`scripts/tests/app20-host-contract.test.cjs`）**
   - PC 右クリック／中クリック／Shift+左ドラッグのパン配線＆タップピック抑止＆コンテキストメニューガードの契約テスト。
   - 3 段階ラベル切替（`compact` / `detail` / `off`）・抵抗/電源詳細フォーマット・多電源表記・重なり回避・`#quick-pop` ライブ数値バーの単体／契約テスト。
   - 自由回路ツールパレット・`PRESET_CUSTOM` 受理・Undo スナップショット・多重並列 2D ルート・電流計種別の契約テスト。

---

## パート 4：BUILD モード実行計画（並列実装＆検証）

### 並列タスク分割
1. **ワーカー A（Blood コア・WASM・Blood テスト）**:
   - `circuit.blood` / `presets.blood` / `physics.blood` / `renderer.blood` / `app.blood` / `wasm_entry.blood` / `m2_runtime_tests.blood` の自由回路トポロジ編集・グリッドピック・多重並列迂回・3D グリッドガイド描画・ユニットテストを実装し、`blood check` / `blood test` 全件 PASS まで仕上げる。
2. **ワーカー B（Web ホスト・UI・Node 契約テスト）**:
   - `template.html` の PC 右クリックパン・3 段階詳細ラベル＆重なり自動回避・`#quick-pop` ライブ数値バー・自由回路ビルダー UI＆2D 回路図多重並列対応・`app20-host-contract.test.cjs` を実装する（ワーカー A の FFI 名・引数仕様と完全一致させる）。
3. **統合ビルド＆実ブラウザ検証（親エージェント）**:
   - `site-src/app20/tools/build_single.sh` で `site/app20/index.html` を再ビルド。
   - 全回帰テスト（Blood Tier-1＋全 Node テスト）一括 PASS。
   - `visual_verify`（PC `1280×900` / Mobile `390×844`）で通常画面・詳細ラベル画面・自由回路画面の 0 エラー・横はみ出し 0px・ラベル重なりなしを目視確認。
   - CDP 実ブラウザ操作実測：
     1. PC 右クリックドラッグでパン移動＆タップ誤爆なし＆コンテキストメニュー抑止
     2. `ラベル` 3 段階切替＆抵抗/電源の詳細数値表示・ホバー展開
     3. 自由回路モードで 2 点結線（「電池＋抵抗＋導線」で閉回路構築→オームの法則実測→並列追加→Undo 復元）
   - 確認用 LAN サーバー（`http://192.168.10.99:8001/app20/`）への最新反映確認。
