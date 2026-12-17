# app14（数学は世の中でどのように使われるか｜全17単元）— ビルドと開発ガイド

## 正本と生成物

- **正本**:
  - `src/math-draw-helpers.js`（数学描画ヘルパー・Scene6 汎用エンジン）
  - `src/builtin-units.js`（内蔵 3 単元：微分・積分・二次関数と 24 事例プロンプト）
  - `src/app14-adapter.js`（標準版/厳密版 2 モード・外部単元登録・状態復元・プロンプト橋渡し・脚本内図鑑）
  - `src/theme.css`（和紙クリーム系ライトテーマ＋app14 固有 UI）
  - `src/app-config.js`（共有プレイヤー基盤へ渡す app14 設定）
  - `src/units/*.js`（追加 14 単元の厳密版断片、および全 17 単元の標準版断片 `std-*.js`）
  - `src/glossary-data.js`（24 事例ミニ図鑑データ）
  - `src/enhancements.js`（お題ミッション・公式メモ・24 事例図鑑・関連単元ナビ）
  - プレイヤー本体は共有基盤 `site/shared/video-player/`（`player-shell.html` / `player-base.css` / `player-core.js` / `player-ui.js`）
- **生成物**: `index.html`。`node site/app14/build.mjs` で生成する。**直接編集しない**
- **関連ドキュメント**:
  - `docs/動画制作ガイドライン.md`（新規動画制作・音声同期・Canvas描画・検証ゲートの実践ルール＆チェックリスト）
  - `docs/app14-制作方針.md`（判断基準・時間設計・感性の規律）
  - `docs/app14-難易度ランキング.md`（全 17 単元の難易度ランキング・`難(修正予定)` 改修順）
  - `docs/app14-発音チェック.md`（旧 VOICEVOX 発音監査の履歴）

## ビルド

```
node site/app14/build.mjs          # src/*（helpers/builtin/adapter/units 等）→ index.html
node site/app14/build.mjs --check  # 生成結果が index.html と一致するか確認（不一致は exit 1）
node scripts/app14/check-units.cjs # 全17単元のステップ・尺・24事例ラベル整合点検
```

- `src/units/*.js` はファイル名順に結合され、共有プレイヤーの `APP_PLUGIN_JS`（helpers → builtin → adapter）の後に配置される
- 各断片は `new Function(fragment)` で構文検証する（実行はしない）。失敗するとファイル名付きで exit 1 し、`index.html` は書き換えない
- 出力は UTF-8 / LF

## 品質ルール

- **文字サイズ・固定論理座標系**: キャンバスは `1280×720` の固定論理座標系（物理バッファは実表示サイズ×DPRの高精細描画）で統一し、どの画面サイズ・全画面表示でも動画サイズに対する文字・図形の相対比率を不変に保つ。共通サイズ基準は `fsAxis() = 18px` / `fsNote() = 19px` / `fsValue() = 23px` / `fsTitle() = 27px`（`pillScale() = 1`）。重なりや横圧縮は位置・行間・折り返し・カード幅で解消し、縮小で逃げない
- **標準版 / 厳密版 2モード構成**: 起動時の単元選択画面（`#start`）および再生中ヘッダーの切替トグルで、既定の **標準版**（`src/units/std-*.js`、各単元 5 シーン・約 2〜3 分：冒頭でざっくり定義してから世の中の使い道を展開）と **厳密版**（現行の 6 シーン・約 5〜6 分：基礎から詳しく解説）をいつでも切り替えられる（`localStorage` 不使用）。
- **ナレーション音声（厳守ルール・他ボイス代替禁止）**:
  - **モデル・エンドポイント固定**: Gemini API の `gemini-3.8-flash-tts`（`https://generativelanguage.googleapis.com/v1beta/models/gemini-3.8-flash-tts:generateContent`、環境変数 `GEMINI_API_KEY` を使用）。Cloud TTS の Chirp 3 HD など**別ボイス・別モデルへの代替は禁止**。
  - **固定ボイス割当**:
    - 奇数単元（女性 `ja-jp-storyteller-1`）：`diff` / `quad` / `explog` / `limit` / `stat` / `logic` / `conic` / `complex`（各 `*_std` 含む）
    - 偶数単元＋7.5（男性 `ja-jp-tutor-4`）：`integ` / `trig` / `seq` / `napier` / `prob` / `num` / `geom` / `vec` / `matnet`（各 `*_std` 含む）
  - **後処理・再生仕様**: `-19.5 dBFS` 均一ノーマライズ・24kHz mono 96kbps MP3 化・男性単元（厳密版・標準版 `*_std` とも）は `MALE_VOICE_UNITS` により再生側 1.1 倍スロー。新規・差替音声は直接聴取して発音・抑揚を確認する。
  - **生成スクリプト**: 標準版の一括生成および `AUDIO_MS` 実測長同期は `python scripts/app14/generate-tts.py`（`--dry-run` / `--unit <key>` / `--force` 対応）を使用する。
- **式変形の可視化**: 展開・因数分解・平方完成・代入などの各段階を飛ばさず画面に順に表示し、読み上げと同期させる
- **単元カード表示**: カードの副題・メタ情報・バッジは `src/app14-adapter.js` の `syncCourseModeUI()` が単元データ（`UNITS`）から同期する（改修状況は `docs/app14-難易度ランキング.md` を参照）

## プレイヤー UI・YouTube 準拠操作仕様

- **起動時の単元選択画面（`#start`）**: `body.is-unit-select` により PC・タブレット・スマホの縦横すべてで画面いっぱいに単元選択肢グリッドを広げる（ワイド PC 6列 / PC 5列 / タブレット 3〜4列 / スマホ縦 2列 / スマホ横 5〜6列）。読み上げチェックボックスは廃止し、常に読み上げ ON で再生する
- **字幕表示（フラグ切替）**: 現在は音声と動画への集中を優先し、`src/app-config.js` の `ENABLE_SUBTITLES = false` で通常字幕・全画面字幕・字幕ボタン・`C` キーを非表示にしている（字幕データ・同期処理・CSS は共有プレイヤー基盤に温存済みのため、`ENABLE_SUBTITLES = true` に戻して `node site/app14/build.mjs` を実行するだけで完全復元できる）
- **スマホ横画面（通常表示）**: `@media (max-height: 520px) and (orientation: landscape)` でヘッダーをスリム化し、動画領域を画面高さいっぱい近くまで自動拡大する
- **ハイブリッド全画面モード**: Android / PC / iPad は Fullscreen API、iPhone（非対応）は `100dvh × 100vw` のクリーム色シアター全画面へ自動フォールバック。全画面中は動画 100% 表示（字幕有効化時は下部半透明字幕＋ON/OFF 切替可）・体験ステップ専用上端スリムバー・PWA メタタグ（UI 説明書きなし）を備える
- **HUD 自動表示制御**: PC は 6px 以上のマウス移動で表示・バー上ホバー／操作中は維持・画面外で即非表示・ステップ自動進行では再表示しない。スマホ（タッチ）は通常画面・全画面ともに「1 タップ＝オーバーレイ出し入れのみ（動画は止めない）」に統一し、画面中央に 3 ボタン（前シーン・再生/一時停止・次シーン）を表示する
- **ショートカット・ジェスチャー（体験待機 `waiting` 中は誤爆防止で自動無効）**:
  - PC キー：`Space` / `K`（再生・一時停止）、`←` / `→`（5秒移動）、`J` / `L`（10秒移動）、`Shift+P` / `Shift+N`・`Ctrl+←/→`（前後シーン）、`Shift+<` / `Shift+>`（再生速度）、`F` / `Esc`（全画面） ※`C`（全画面字幕 ON/OFF）は `ENABLE_SUBTITLES = true` 時のみ有効
  - PC マウス：ダブルクリック（全画面）、長押し 380ms〜（一時 2.0x 早送り）、シークバーホバー（時刻＋Scene 名ツールチップ）
  - スマホ／タブレット：左 35%／右 35% ダブルタップ（5秒戻し／送り・連続加算）、長押し 380ms〜（一時 2.0x 早送り・コンテキストメニュー抑止）、全画面中の下スワイプ（全画面解除）
  - シークバー：全単元で Scene 2〜6 の開始位置に区切り目盛りを自動表示
- **注意**: 共用タブレット想定のため `localStorage` は一切使用しない。また再生中にポップアップする 3 択予想クイズ UI は廃止済み（体験ステップ内のお題ミッション `#missionBadge` のみ維持）

## 単元の追加手順

1. `src/units/<key>.js` を1ファイル作る（複数エージェントが別ファイルを同時に編集できる）
2. 断片の中では `registerExternalUnit({...})` を1回呼ぶだけにする
3. `node site/app14/build.mjs` を実行する

## 断片の契約（`registerExternalUnit`）

```js
registerExternalUnit({
  key, order, title, short, sub, sceneTitles, total, endTitle, endText, canvasLabel,
  cardMeta, cardSvg,        // 開始画面のカード（cardSvg は SVG 文字列。sub は任意）
  steps,                    // ステップ配列。各要素の unit は未指定なら key が入る
  audioMs,                  // { id: ms } を AUDIO_MS にマージ（既存キーとの衝突はエラー）
  prompts,                  // PROMPTS にマージ（既存キーとの衝突はエラー）
  draw,                     // フレーム描画。S を読んで描く（drawQuadFrame 相当）
  resetState,               // S のフィールドを初期化（resetDrawnState から毎回呼ばれる）
  resetStep,                // goStep 時に呼ばれる（引数 st）
  alphas                    // [['tr1A','tr1AT'], ...] クロスフェード対象
});
```

- タイル・シーンジャンプ・終了画面・`selectUnit` は `UNITS` 駆動なので追加変更は不要
- カードは `order` 昇順で既存3枚の後ろに並び、7枚以上で `is-many`（狭い画面は2列）になる
- 断片はテンプレートの IIFE 内に結合されるため、`S` / `ctx` / `W` / `H` / `C` / `clamp` / `AUDIO_MS` / `PROMPTS` などをそのまま参照できる
