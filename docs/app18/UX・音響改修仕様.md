# app18「基盤剥き出しの九九計算機械」UX・音響ブラッシュアップ仕様書

本書は、`site-src/app18/`（ビルド成果物: `site/app18/index.html`）に対する一連の UX・音響改修について、調査結果・設計仕様・状態遷移・検証基準をまとめた正本ドキュメントである。

---

## 1. 改修の全体像と生徒の操作フロー

教室で生徒が迷わず・驚かずに操作できることを最優先とし、起動から練習・ランキング確認までの導線と音響を以下の流れに統一する。

1. **起動直後（モード切替盤 / `PHASE_STOPPED`）**
   - 右下バーの **「九九練習」ボタン（`#btn-calc`）** がアンティーク真鍮のハイライト＋穏やかなアニメーションで強調されており、生徒が迷わず押せる。
   - 起動直後の最初の 1 タップ／クリックから、取りこぼしなく即座に効果音が鳴る。
2. **九九練習の待機画面（計算機全景 / `PHASE_STOPPED`）**
   - **全 12 本のニキシー管（メイン 4 本＋サブ 8 本＋記号 `×` `=` `/` `.`）は完全消灯**し、未点灯カソードとガラスドームのみの落ち着いた待機状態になる。
   - 手前中央の大型 3D **「スタート／リセット」照光スイッチが動的に発光（エメラルド呼吸脈動＋柔らかな光輪）**し、「これを押せば始まる」と直感させる。
3. **スタート押下後（出題開始 / `PHASE_IDLE` → `PHASE_PLAYING`）**
   - スタート／リセット押下（または Space / Enter）でズームインと同時に **初めてニキシー管が点灯**し、1 問目・`01/20`・`0.0` を表示する。
   - スタート／リセットボタンの誘導発光は通常の落ち着いた点灯（`0.55`）へ滑らかに切り替わる。
4. **ランキング印刷機（`rank_open`）**
   - 印刷音は **アンティーク活字ドラム＆木質プラテン（案 A）** による落ち着いたリアルな機械音とし、教室で鳴っても驚かせない音量・帯域に抑える（解答時の通常レシート音は別 ID のまま維持）。
   - 印刷された紙を 3D タップすると既存の紙面クローズアップ視点へ移動し、もう一度タップすると元の視点へ戻る（実装済）。

---

## 2. 項目別の詳細仕様

### 2.1 ランキング印刷機「紙タップで拡大視点 ↔ 元の視点へ復帰」（先行実装済）

- **対象ファイル**: `physics.blood`, `app.blood`, `game_tests.blood`, `web/template.html`
- **仕様要点**:
  - `MechState.pr_paper_return_view` で拡大前の視点を保持（`mech_open_ranking` / `mech_close_ranking` / `mech_open_mode` / 視点キー操作でリセット）。
  - `pick_rank_paper` により紙面平面（`Y=2.00`、半幅 `3.12`、`z_exit = PRINTER_CZ - 2.38`、`z_tip = z_exit - 9.58 * feed`）を本体より優先してヒット判定（hover ID `31`）。
  - 紙面タップで視点 `1`（紙面クローズアップ）と `pr_paper_return_view` をトグル。本体・クランク（hover ID `30`）は従来どおり再印刷。
  - `app_game_info` の field 21 に `view_mode` を公開し、JS 側の視点切替ボタン UI と同期。
- **コミット方針**: 本書の他項目（2.2〜2.6）の実装・検証がすべて完了した段階でまとめてコミット＆`push` する。

---

### 2.2 ランキング印刷機の効果音刷新（案 A：アンティーク活字ドラム＆木質プラテン）

- **変更対象範囲**: **ランキング印刷機のみ**（解答時の通常レシート音 `SND_PRINT` および他の効果音は既存 ID・仕様を維持）。
- **現状が喧しかった技術的原因**:
  1. `SND_PRINT` が `2.75kHz / 4.32kHz` の高域サイン波を `48Hz` で高速断続し、帯域未整形の広帯域ノイズを直接重ねていた。
  2. ランキング印刷機が `200ms` 間隔（`reduced_motion` 時は `60ms` 間隔≒毎秒 17 発）で `SND_PRINT`（gain `0.72`）＋高域金属音 `SND_TICK`（`4.15kHz`, gain `0.44`）を毎回 2 音同時・13 連打（計 26 ボイス）し、終了音もなく突然止まっていた。
  3. マスター後段コンプレッサが強く（`-10dB / ratio 6`）、`pr_active` 中の常時ギアハム（`0.16`）と重なって音圧が過度に持ち上がっていた。
- **新設計（案 A）**:
  - **`site-src/app18/core/src/synth.blood`**:
    - `app19` と同様の **2 次 IIR バイカッドフィルタ（BPF / LPF）** を導入し、高域サイン波直接合成を排した物理モデリング寄りの合成とする。
    - `SOUND_COUNT` を `12 → 14` に拡張し、ランキング印刷機専用 2 音を新設（`wasm_entry.blood` の `app_sound_count()` 経由で JS へ自動伝達）：
      1. **`SND_RANK_LINE = 12`（1 行印字＋紙送り、約 `0.17s` / `8160` frames）**:
         - **プラテン打刻（0〜35ms）**: 短いインパルスを `180〜320Hz`（木机・筐体の低い胴鳴り）＋ `750〜1350Hz`（ゴムプラテン上の柔らかい活字タッチ）の共振 BPF に通す。
         - **真鍮ラチェット（40〜95ms）**: 小さな歯車ノッチ 2 発を `1400〜2100Hz` の狭い共振 BPF で控えめに「カ・カッ」。
         - **古紙送り（30〜155ms）**: `1200〜2600Hz` に帯域制限した極小ノイズを滑らかな山型エンベロープで「サッ」。
         - 全体を LPF（約 `3.2kHz`）で丸め、耳に刺さる金属的な高域ピークを除去する。
      2. **`SND_RANK_DONE = 13`（印刷完了・ラチェット解除、約 `0.22s` / `10560` frames）**:
         - 紙送りが止まる瞬間の落ち着いた「カチャ…（クラッチ解除＋紙止まり）」を合成し、唐突な途切れを解消する。
  - **`site-src/app18/core/src/physics.blood` / `app.blood`**:
    - `MechState` に `pr_done_sfx_pulse: bool` を追加（リセット時は `false`、`pr_step > 12` で印刷完了したフレームのみ `true`）。
    - ランキング印刷パルス時の `SND_TICK` 重ね鳴らしを廃止し、`SND_RANK_LINE` 単音のみを鳴らす。
    - ゲインを `0.38` 前後（行ごとに微小な強弱 `0.35〜0.41` とピッチ揺らぎ `0.95〜1.05`）へ抑え、機械式らしい有機感を出す。
    - 印刷完了時に `pr_done_sfx_pulse` で `SND_RANK_DONE`（gain `0.34`, pan `+0.10`, pitch `1.0`）を 1 発鳴らす。
    - `pr_active` 中の常時ギアハム目標ゲインを `0.16 → 0.08` へ下げる。
    - `reduced_motion` 時は 60ms 間隔の 13 連打をやめ、**開始時 1 発（`SND_RANK_LINE`）＋完了時 1 発（`SND_RANK_DONE`）の計 2 発**のみに間引く。
  - **`site-src/app18/web/template.html`**:
    - コンプレッサ設定を `threshold: -8`, `ratio: 3.5`（`app19` と同等）へ微調整し、連続発火時の過度な持ち上げを抑える。
    - Worker / フォールバック PCM 合成が `app_sound_count()`（=14）を正しく読み全 14 音をロードすることを確認する（ハードコードの `12` があれば `SOUND_COUNT` / `app_sound_count()` 追従へ統一）。

---

### 2.3 アプリ起動直後に最初の効果音が鳴らない不具合の原因と修正

- **調査で特定された原因（2 層構造）**:
  1. **主原因（`AudioContext.resume()` 完了前の即時ドロップ）**:
     - `site-src/app18/web/template.html` の `ensureAudio()`（L823–838）は `AudioContext` 生成後に `ac.resume()` を `await` せず投げっぱなしにしている。
     - 一方、初回操作ハンドラ（キャンバス `pointerdown` / `keydown` / DOM ボタン `click`）は `ensureAudio()` の直後に同期処理で WASM（`app_pointer` / `app_key`）→ `host_sfx` → `playSfx()` を呼び出す。
     - `playSfx()`（L844）が `if (!ac || ac.state !== 'running') return;` としているため、非同期の `resume()` が完了する前の初回操作音（および `visibilitychange` 復帰・ミュート解除・スタック再生成直後の 1 音目）が無条件で捨てられていた（同じファイルの `playTestTone()` だけは `ac.resume().then(go)` だったため鳴っていた）。
  2. **二次原因（Worker PCM 到着前の即時ドロップ）**:
     - `startWorkerAudioSynth()` は `boot()` 後半（WASM インスタンス化・テクスチャベイク完了後）から開始され、ID 0 から昇順で PCM を合成する。
     - 起動直後にユーザーが素早くボタン（モード盤・九九練習・スタート等＝ID `5〜7`）を押すと、`audioState.buffers[id]` がまだ未到着で `if (!buf) return;` により黙って捨てられる。
- **修正仕様（`site-src/app18/web/template.html`）**:
  1. **`fireSfxNow(id, gain, pan, pitch)` 分離＋`resume().then(...)` 待機（`app19` 同型）**:
     - `playSfx()` で `muted` なら即 return、`!audioState.ac || audioState.ac.state === 'closed'` なら `ensureAudio()` を実行。
     - `ac.state === 'suspended' || ac.state === 'interrupted'` なら `ac.resume().then(() => fireSfxNow(id, gain, pan, pitch)).catch(() => {})` で解決直後に発音する。
     - `ac.state === 'running'` ならそのまま `fireSfxNow()` を呼ぶ（再帰防止のため `fireSfxNow` 内からは `resume()` を再呼び出ししない）。
  2. **PCM 未到着時の短寿命キュー（`audioState.pending`）**:
     - `fireSfxNow()` 実行時に `audioState.buffers[id]` が未生成なら、`{ id, gain, pan, pitch, at: performance.now() }` を上限 16 件のキューへ積む。
     - `storePcm()`（AudioBuffer 生成直後）および `syncBuffersToContext()` 完了時に、キュー内の該当 ID を確認し、**TTL（350ms）以内**のものだけ即時再生して取り出す（期限切れは破棄し、遅れて突然鳴る現象を防止）。
  3. **`ensureAudio()` の堅牢化**:
     - `ac.state === 'closed'` のときは `buildAudioGraph(true)` で再構築する。`interrupted` 状態でも `resume()` を試みる。

---

### 2.4 待機中のニキシー管完全消灯（スタートボタン押下で初めて表示）

- **状態定義と表示ルール**:

| ゲーム状態 (`phase`) | 場面 | ニキシー管点灯 |
|---|---|---|
| `PHASE_STOPPED` (5) | 起動直後／「九九練習」遷移直後の全景待機／途中終了後／モード盤・ランキングからの戻り | **完全消灯**（未点灯カソード＋ガラスドームのみ） |
| `PHASE_IDLE` (0) | 大型スタート／リセット押下（またはトグル／リセット）で開始直後（1 問目表示・入力待ち） | **点灯**（`a × b =`・`01/20`・`0.0`） |
| `PHASE_PLAYING` (1) / `ERROR` (2) / `PRINTING` (3) | プレイ中・誤答フラッシュ・正解印字中 | **点灯** |
| `PHASE_FINISHED` (4) | 20 問完走後の結果表示（ズームアウト） | **点灯維持**（最終問題の答え・`20/20`・合計タイム） |

- **実装仕様**:
  - `site-src/app18/core/src/renderer.blood`:
    - `NixieDisplay` 構造体に `pub blank: bool` を追加する。
    - `render_frame()` の 2b-2 点灯描画ブロック全体（メイン 4 管・サブ 8 管・記号 `×`, `=`, `/`, `.`）を `if !disp.blank { ... }` で囲む。
    - 2b-1 の未点灯カソード層およびガラスドーム描画はそのまま残し、消灯状態の物理的なニキシー管を表現する。
    - ガラスシェーダの `hun_lit` を `if !disp.blank && t_hun > 0 { 1.0 } else { 0.0 }` に修正し、百の位ガラスからの発光漏れを防ぐ。
  - `site-src/app18/core/src/game.blood`:
    - `game_to_nixie()` で `blank: g.phase == PHASE_STOPPED` を設定する。
    - `q_cur` / `elapsed_ds` 等の数値フィールドは従来どおり保持し、`UiHost.status` や診断 HUD・既存テストの契約を壊さない。

---

### 2.5 「九九練習」ボタン（`#btn-calc`）のハイライト＋アニメーション強調

- **対象要素**: `site-src/app18/web/template.html` の `#corner-bar` 内 `<button id="btn-calc" class="pill">九九練習</button>`（テキスト自体は変更せず、アクセシビリティ名・既存テストを維持）。
- **デザイン＆アニメーション仕様（CSS 完結・世界観統一）**:
  - **押せる状態（`#corner-bar.visible #btn-calc:not(:disabled)`、モード切替盤・ランキング画面）**:
    - 周囲の暗色 `.pill` と明確に差別化する **アンティーク真鍮〜暖色アンバーのグラデーション塗り**（例: `#ffd78a → #f59b2d → #d47118`）、濃茶テキスト（`#1a120b`）、明るい真鍮ボーダー（`#ffe6b5`）、立体影＋暖色アンバーグロー。
    - `::before` で `▶` を表示し、穏やかに左右 2px 動く誘導モーション。
    - `::after` でボタン表面を斜めに走る柔らかい光沢シマー（`transform: translateX` のみでレイアウト再計算なし）。
    - `@keyframes` による **周囲へふわっと広がるアンバーのパルスリング**（周期 約 `2.4s`、`ease-in-out infinite`）。
    - `:hover` / `:focus-visible` では明度とグローを引き上げ、キーボード操作でも視認しやすいフォーカスリングを表示（`:active` の押し込み感も維持）。
  - **現在画面が九九練習のとき（`#btn-calc[aria-current="page"]`）**:
    - 汎用 `:disabled` の灰色化（`opacity: .42; grayscale(.55)`）を上書きし、落ち着いた真鍮枠＋穏やかな点灯バッジ表現にする。
  - **アクセシビリティ・レスポンシブ**:
    - `@media (prefers-reduced-motion: reduce)` で全アニメーション／パルス／シマーを停止し、静的な高コントラスト真鍮ハイライトを維持する（JS で `?reduced=1` 指定時も `document.documentElement.classList.add('reduced-motion')` 等を付与し CSS と連動させると検証も確実）。
    - `@media (max-width: 520px)` でも `min-height: 46px`・`white-space: nowrap` を確保し、390px 幅で横はみ出し 0px を保つ。

---

### 2.6 待機中の 3D「スタート／リセット」ボタン動的発光

- **対象要素**: 3D 大型照光タクトスイッチ `m_tact`（`TACT_CX = -3.15, TACT_CZ = 6.56`、側面 mat 32 / 上面 mat 33、`renderer.blood`・`shaders.blood`・`scene_meshes.blood`）。DOM のスタートボタンは存在しない。
- **発光 ON/OFF 条件**:
  - **ON（待機中）**: `(game.phase == PHASE_STOPPED || game.phase == PHASE_FINISHED) && !mech.mode_open && !mech.rank_open`
    - 「九九練習」全景でニキシー管が消灯している待機中（`PHASE_STOPPED`）および 20 問完走後の再挑戦待機（`PHASE_FINISHED`）に、スタートボタンが明確に光って呼ぶ。
  - **OFF（通常点灯 `0.55` へ滑らかに減衰）**: スタート押下後の `PHASE_IDLE`（1 問目表示中）・`PHASE_PLAYING`・`PHASE_ERROR`・`PHASE_PRINTING`。
- **動的発光表現**:
  1. **状態橋渡し（`physics.blood` / `app.blood`）**:
     - `MechState` に `tact_hint_goal: f32`、`tact_hint: f32`、`reduced_motion: bool` を追加（`mech_new` で初期化、`app_frame` で更新、`mech_step_game` で `tact_hint` を滑らかに補間）。
     - `render_frame` の既存シグネチャを大きく壊さずに `m.tact_hint` / `m.reduced_motion` を参照できる。
  2. **ボタン本体の呼吸脈動＋光波（`renderer.blood` / `shaders.blood`）**:
     - `tact_hint > 0.01` の通常モーション時：`tact_lit` を `0.78 + 0.86 * wave`（`wave = pow(0.5 + 0.5 * sin(m.clock * 3.0), 1.35)`、周期 約 `2.1s`、範囲 `0.78〜1.64`、hover 時 `1.68`）へ引き上げ、`tact_hint` で通常値 `0.55` とブレンド。
     - `shaders.blood` の mat 32 / 33 で、`lit` が高いときに `uTime` 連動の穏やかなエメラルド光沢波（中心ランプ〜外周へ広がる柔らかい輝度変調）を加え、「ただ明るい」だけでなく生きている照光スイッチに見せる。
  3. **ボタン周囲の柔らかいエメラルド光輪（加算ブレンド）**:
     - PBR シェーダの最終色クランプ（`1.78`）と Bloom 閾値（`1.95`）はニキシー管の見え方に影響するため変更せず、代わりにタクトスイッチ周囲（基板面上 `Y ≈ 0.22`）に **加算ブレンドの柔らかなエメラルド光輪クワッド**（中心から外周へ滑らかに減衰＋脈動リング波）を `tact_hint > 0.01` の間だけ描画する。
     - これにより俯瞰全景から一目で「ここを押せば始まる！」と生徒に伝わる。
  4. **`prefers-reduced-motion` との両立**:
     - `reduced_motion == true` のときは時間依存の脈動を止め、静的な明るめハイライト（`tact_lit = 1.32` 固定＋控えめな静的エメラルド光輪）にする。既存の静止時描画スキップ（`app.blood:486-501`）を一切阻害しない。

---

## 3. 検証基準（完了条件）

1. **ビルド＆Blood 単体テスト（Tier 1）**:
   - `site-src/app18/tools/build_single.sh`（WSL）がエラー 0 で完了し、`site/app18/index.html` を再生成すること。
   - 既存 27 テストが全件 pass し、以下を追加して全件 pass すること：
     - 全 14 音（`SND_RANK_LINE`, `SND_RANK_DONE` 含む）の有限性・ピーク範囲・非無音テスト
     - ランキング印刷完了時の `pr_done_sfx_pulse` 発火テスト、および `reduced_motion` 時の 2 発間引きテスト
     - `disp.blank` の状態別テスト（`PHASE_STOPPED` で `true`、`PHASE_IDLE` / `PLAYING` / `FINISHED` で `false`）
     - `tact_hint` の状態別テスト（待機中 `1.0`、スタート後 `0.0`、および `reduced_motion` 静止スキップ回帰なし）
2. **音響の定量検証**:
   - 新規 `SND_RANK_LINE` と旧 `SND_PRINT + SND_TICK` の RMS・ピーク・3kHz 以上高域エネルギー比を比較し、耳障りな高域成分と実効音量が大幅に低下していることを確認する。
3. **ブラウザ実動作＆視覚検証（Tier 2）**:
   - `node --test scripts/tests/learning-ui.test.cjs` が全件 pass すること。
   - ヘッドレス Chrome で以下を実操作検証すること（コンソール／ページエラー 0 件）：
     - 起動直後 1 回目のクリック（例:「九九練習」ボタン）で `__appTest.audio` が `state === 'running'`・`lastSfx` 更新・音声出力発生すること。
     - 起動直後（モード切替盤）：「九九練習」ボタンが真鍮ハイライト＋アニメーション付きで強調表示されていること。
     - 九九練習待機（全景 `PHASE_STOPPED`）：全ニキシー管が消灯し、スタート／リセットボタンが動的に発光していること。
     - スタート押下後（`PHASE_IDLE`）：ニキシー管が初めて点灯して出題・進捗・タイマーを表示し、スタートボタンの発光が落ち着いていること。
     - ランキング画面：印刷機タップおよび紙面タップ拡大が正常動作すること。
   - `visual_verify` により PC（`1280×800`）およびモバイル（`390×844`）でスクリーンショット撮影・目視確認し、横はみ出し `0px` を確認すること。
