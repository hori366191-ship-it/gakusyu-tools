# app19 さくらレンタルサーバー API・講師管理ページ 配置手順

## 1. ディレクトリ構成（公開ディレクトリ外へ DB を配置）
- API 公開先（例）: `~/www/gakusyu-api/app19/`
  - `.htaccess`, `db.php`, `auth.php`, `stats.php`, `record.php`, `sync.php`, `word_id_migration.json`, `config.php`（`600`）
  - 講師専用管理ページ: `~/www/gakusyu-api/app19/admin/`
    - `.htaccess`（一覧禁止・`noindex`・`lib.php` 等の直接アクセス 403 遮断）
    - `lib.php`, `index.php`
  - ※ `test_api.php` / `config.example.php` はアップロード不要
  - ※ GitHub Pages（`site/`）には講師管理ページを一切配置しない
- SQLite3 DB 保存先（公開ディレクトリ外）: `~/data/app19/app19.sqlite`（ディレクトリ権限 `700`）
- バックアップ保存先（公開ディレクトリ外）: `~/data/app19/backups/`（ディレクトリ権限 `700`・ファイル `600`）

## 2. 設定ファイル（`config.php`）
`config.example.php` を `config.php` としてコピーし、権限を `600` に設定したうえで以下を設定する：
- `db_path`: `/home/<アカウント>/data/app19/app19.sqlite`
- `token_secret`: 32バイト以上のランダム文字列（例: `openssl rand -hex 32`）
- `allowed_origins`: `https://hori366191-ship-it.github.io` 等
- `admin_password_hash`: 講師管理ページのパスワードハッシュ（未設定のままでは fail-closed で利用不可）
  ```bash
  php -r 'echo password_hash("新しい管理パスワード", PASSWORD_DEFAULT), PHP_EOL;'
  ```
- `admin_session_ttl_sec`: 無操作タイムアウト秒数（既定 `1800` = 30 分）
- `admin_backup_dir`: `/home/<アカウント>/data/app19/backups`

## 3. 講師向けアカウント管理ページ（`admin/`）の主な機能
- 生徒アカウント検索・集計一覧（学習語数・習得／苦手・セッション数・最終利用・作成日）
- PIN 再設定（4〜6 桁半角英数字・大文字正規化、同時に `learners.token_version` を加算して既存端末トークンを即 401 失効、再設定直後の 1 回のみ控えコピー・印刷に対応）
- 強制ログアウト（PIN 不変のまま `token_version` 加算で全端末ログアウト）
- アカウント削除（誤操作防止のためニックネーム完全一致入力を必須、`ON DELETE CASCADE`）
- 手動 SQLite 一貫バックアップ作成（最新 20 世代保持）および直近監査ログ表示（平文 PIN 不記録）

## 4. フロントエンド接続
- `site/app19/index.html` の `API_BASE` 既定値（または `?api=https://<ドメイン>/gakusyu-api/app19`）で自動同期。
- 通常版は未接続・オフライン時はエラーを出さず `localStorage` へ自動保存。教室タブレット用（`?shared=1`）はオンライン専用・`localStorage` 完全隔離。

## 5. コース選択・UI設定（prefs）のクラウド同期（フェーズ11〜14）
- スキーマ: `learners` へ `prefs_json TEXT NOT NULL DEFAULT ''` と `prefs_updated_at INTEGER NOT NULL DEFAULT 0` を冪等マイグレーション（`app19_migrate_schema`）で追加。旧DBにも `ALTER TABLE` で安全に追加される。
- `sync.php`: 入力 JSON の `prefs`（連想配列）と `prefsUpdatedAt`（UNIX ミリ秒整数）を受け付ける。`app19_sanitize_prefs($raw, $existing)` がホワイトリスト（コース系 9 項目：`grade` = 5/4/3/pre2/2/pre1、`mode` = normal/weak/pos/test、`weakScope` = all または級ID、`lastGradeMode` = normal/pos/test、`part` = 0〜500、`pos` = noun/verb/adj/adv/other、`posTier` = core/extra、`count` = 10/20、`hintEnabled` = bool、および UI 好み 4 項目：`simpleMode` = bool、`lowercaseMode` = bool、`muted` = bool、`idleViewMode` = 0〜4）のみ取り込み、未送信キーは既存保存値を維持（未保存なら既定値）、範囲外・未知の値は既定値へ落とす。
- 競合解決は Last-Write-Wins：`prefsUpdatedAt >` サーバー保持の `prefs_updated_at`（かつ有効な prefs あり）の場合のみ保存。`prefsUpdatedAt <= 0` や未送信時は上書きしない。
- `stats.php`（`sync.php` も同ハンドラ経由で返却）は `prefs`（JSON デコード済み配列・未保存または空文字なら `null`）と `prefsUpdatedAt`（整数）を返す。

## 6. 旧 word_id → 新 word_id 移行（フェーズ13）
- `word_id_migration.json`（`site-src/app19/data-next/word_id_migration.json` のコピー）を `db.php` と同じディレクトリへ配置する。`map`（旧 ID => 新 ID）のみを読み込む。
- 既存 SQLite DB は `app19_db()` → `app19_migrate_schema()` の初回アクセスで冪等に 1 回だけ自動移行される（`schema_meta` の `word_id_migration_v1` マーカー方式・2 回目以降は即スキップ）。衝突時は `last_at` 優先（同値なら `attempts` が多い方）で 1 行へ統合。
- `sync.php` / `record.php` は受信した旧 `word_id` を `app19_canonical_word_id()` で新 `word_id` へ正規化してから保存する（クライアント更新後も同じ JSON を配置しておけば旧 ID のままでも新 ID に寄る）。

## 7. おまかせモード 20 問周期（omakaseCycles）のクラウド同期
- スキーマ: `learners` へ `omakase_cycles_json TEXT NOT NULL DEFAULT '{}'` と `omakase_cycles_updated_at INTEGER NOT NULL DEFAULT 0` を冪等マイグレーション（`app19_migrate_schema`）で追加。`prefs_json` と独立管理することで UI 設定変更と LWW 衝突しない。
- サニタイズ＆級単位マージ（`db.php` の `app19_sanitize_omakase_cycles` / `app19_merge_omakase_cycles`）: 許可級（`5` / `4` / `3` / `pre2` / `2` / `pre1`）のみ受理、各級最大 20 語、`app19_canonical_word_id()` 正規化・重複/空除去、`cursor` クランプを実施。級単位の `updatedAt` 比較（同値時は `cursor` が大きい方）でマージ。
- `record.php`: 任意の `omakaseCycle`（`{ grade, wordIds, cursor, updatedAt }`）を受信したときのみ該当級をマージ保存し、応答へ `omakaseCycle` を返す（未送信の旧クライアントは従来動作を維持）。
- `sync.php` / `stats.php`: `omakaseCycles` の級単位マージ保存（`sync.php`）および `omakaseCycles` / `omakaseCyclesUpdatedAt` の返却に対応。

## 8. 差分送信・チャンク分割同期（`partial` オプション）と SQLite ロック耐性
- `db.php`: `app19_db()` で `PRAGMA busy_timeout = 5000;` を設定し、チャンク連続送信や `record.php` / `sync.php` 同時実行時の `SQLITE_BUSY` による 500 エラーを抑止。
- `sync.php`: さくらレンタルサーバー WAF（SiteGuard：1 リクエストあたり JSON 末端パラメータ数 8,000 上限）を回避するため、クライアント側が未同期語（最大 250 語/リクエスト）を自動分割送信する。
  - 途中チャンクは `{ token, stats, partial: true }` を送信し、`sync.php` はトランザクションコミット後に全件取得（`app19_handle_stats()`）をスキップして軽量 JSON（`{ ok: true, partial: true, nickname, mergedStats }`）を返す。
  - 最終チャンク（および旧クライアント）は `partial` 未指定で送信し、従来どおり全件マージ結果を返す（完全後方互換）。

## 9. 結合テスト（全 46 項目）
```bash
php site-src/app19/api/test_api.php
```
