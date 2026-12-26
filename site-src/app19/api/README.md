# app19 さくらレンタルサーバー API 配置手順

## 1. ディレクトリ構成（公開ディレクトリ外へ DB を配置）
- API 公開先（例）: `~/www/gakusyu-api/app19/`
  - `db.php`, `auth.php`, `stats.php`, `record.php`, `sync.php`, `config.php`
  - ※ `test_api.php` / `config.example.php` はアップロード不要
- SQLite3 DB 保存先（公開ディレクトリ外）: `~/data/app19/app19.sqlite`（ディレクトリ権限 `700`）

## 2. 設定ファイル（`config.php`）
`config.example.php` を `config.php` としてコピーし、以下を設定する：
- `db_path`: `/home/<アカウント>/data/app19/app19.sqlite`
- `token_secret`: 32バイト以上のランダム文字列（例: `openssl rand -hex 32`）
- `allowed_origins`: `https://hori366191-ship-it.github.io` 等

## 3. フロントエンド接続
- `site/app19/index.html` を開く際、クエリ `?api=https://<ドメイン>/gakusyu-api/app19`（または本公開時に `API_BASE` 既定値を設定）で自動同期。
- 未接続・オフライン時はエラーを出さず `localStorage` へ自動保存される。

## 4. ローカル結合テスト
```bash
php site-src/app19/api/test_api.php
```
