# テーマ機構と `design-lab/` 試作ガイド

`site/` のマルチテーマ機構（`標準` / `ポップ` / `フォレスト`）と、隔離試作環境 `design-lab/` の運用ルール。

---

## 1. テーマ機構の構成

- **実装ファイル**:
  - `site/themes/theme.js`：`localStorage: gakusyu-theme` + `?theme=` クエリパラメータを読み、同期的に `html[data-theme]` を立てる
  - `site/themes/pop.css`：`html[data-theme="pop"]` 時のみ上書きするスタイル
  - `site/themes/forest.css`：`html[data-theme="forest"]` 時のみ上書きするスタイル
  - `site/tokens/pop.css`・`site/tokens/forest.css`：Refero 抽出の生トークン（直接編集しない）
- **デフォルトテーマ**:
  - 本流 `site/` のデフォルトは **ポップ**（未保存・`?theme=` 無しでは `data-theme="pop"`）。
  - 既定フォールバック時は `localStorage` / URL / カードリンクを書き換えない。
- **切替と継承**:
  - ポータル（`site/index.html`）の「標準 / ポップ / フォレスト」ボタンで切替。選択は `localStorage` に永続化される。
  - 各アプリ（`site/app*`）は `<head>` で同じ `theme.js` / `*.css` を読み込むため、同一オリジン上でポータルの選択が自動で引き継がれる。
- **favicon**:
  - Pages 本流は標準 SVG（`site/favicon.svg` および各アプリ個別の `site/appN/favicon.svg`）に統一（`site/favicon-pop.svg` は残置するが未参照）。

---

## 2. 新規アプリ作成時のテーマ対応方針

- 最終的には既存テーマ（`標準` / `ポップ` / `フォレスト`）すべてのスタイルを用意する必要があるが、**追加テーマ分の作成は最優先ではない**。
- まずは **標準テーマで確実に動作させ**、ポップ等の追加テーマは追って `design-lab/` で試作 → `site/themes/*.css` へ移植する。

---

## 3. `design-lab/` の使い方

- `site/` の本流デザインを一切変えずに試作するための隔離工房。
- GitHub Pages 配信対象外（`.github/workflows/pages.yml` は `site/` のみを配信）。
- 主な構成:
  - `design-lab/portal/`, `design-lab/app1/` 等：`site/` の複製（Pop テーマで常時表示）
  - `design-lab/tokens/pop.css`：Refero 抽出の生トークン（編集しない）
  - `design-lab/themes/pop.css`：塾適応版（ここだけを編集して試作）
  - `design-lab/font-lab.html`：和文フォント試着室（M PLUS 1 Code / BIZ UDGothic 等を比較）
  - `design-lab/favicon-pop.svg`：直角・左下影の試作アイコン
- ローカル確認: `python -m http.server 8000` → `http://localhost:8000/design-lab/portal/`（スマホ・タブレット確認時は `0.0.0.0` バインド＋LAN QR 手順を使用）。
