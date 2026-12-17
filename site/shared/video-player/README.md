# 共有動画プレイヤー基盤 (`site/shared/video-player/`)

`site/app14`（数学は世の中でどのように使われるか）・`site/app16`（学問小話）および今後の解説動画アプリで共通利用する、**単一正本の動画プレイヤー基盤**です。

プレイヤーのバグ修正・操作改善（倍速維持、体験待機時の右下再生ボタン、スマホタッチ HUD、全画面、図解付き脚本ビュー等）は必ずこのディレクトリで 1 度だけ行い、全動画アプリへ一括ビルドで反映します。

## ファイル構成

| ファイル | 役割 |
|---|---|
| `player-shell.html` | 共通 DOM 骨格（トップバー・ステージ・HUD・シーク・操作バー・プロンプト・脚本ビュー＋アプリ差し込みスロット） |
| `player-base.css` | 共通レイアウト・HUD・全画面・プロンプト・脚本ビュー・スマホ対応（配色・フォントは CSS 変数経由でテーマから注入） |
| `player-core.js` | 音声エンジン（`syncNarrationRate` による倍速維持・先読み・クロック同期）・タイムライン・状態機械・速度制御・クロスフェード・字幕・描画ヘルパー |
| `player-ui.js` | キーボード・スマホタッチ HUD・ダブルタップ ±5 秒・長押し 2.0x・全画面・右下 `#stagePlay`・汎用プロンプト・図解付き脚本ビュー・カード／分野フィルタ |
| `build-helper.mjs` | 共通ビルダー（`buildApp`：スロット置換・構文検証・音声完備チェック・`--check`・`--include-drafts`） |

## 一括ビルド・検証コマンド

```powershell
# 全動画アプリ（app14 / app16 等）の index.html を一括再生成
node scripts/build-all-videos.mjs

# 共有基盤と各アプリの生成物 index.html の一致を一括検証（CI でも自動実行）
node scripts/build-all-videos.mjs --check

# オフライン回帰テスト（全アプリの一括 --check + 単元/エピソード整合）
node --test scripts/tests/video-player-build.test.cjs
```

## 新しい動画アプリ（appN）を追加するときの手順

プレイヤーコードを書く必要はありません。最小 3 ファイル＋エピソード群だけで新設できます（最小構成の見本は `site/app16/`）。

1. `site/appN/src/theme.css` — `:root` の配色・フォント CSS 変数トークンを定義
2. `site/appN/src/app-config.js` — `C`・`FONT`・`TITLE_FONT`・`APP_CONFIG`（音声パス、分野ラベル、右下ボタン方針等）を定義
3. `site/appN/build.mjs` — `site/shared/video-player/build-helper.mjs` の `buildApp()` を呼ぶ薄い設定スクリプトを記述
4. `site/appN/src/episodes/*.js` — 1 エピソード＝1 ファイルで `registerEpisode({...})` を記述、`site/appN/audio/*.mp3` を配置
5. `scripts/build-all-videos.mjs` の対象一覧に `site/appN/build.mjs` を 1 行追加して一括ビルド＆CI 保護対象へ編入

## 運用ルール

- 生成物 `site/app*/index.html` は直接編集しない。
- 共有基盤を修正した後は、必ず `node scripts/build-all-videos.mjs` を実行して全動画アプリを再ビルドし、`node --test scripts/tests/video-player-build.test.cjs`（および変更内容に応じて各アプリのヘッドレス検証）を通す。
