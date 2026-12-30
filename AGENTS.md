# AGENTS.md — 作業ガイド

塾向け学習ツール群のリポジトリ。

- **現行の正本は `site/` + `site-src/` + `site-gas/` + `site-worker/`**（今後の機能改修は `site/`・`site-src/` 側のみ）
- `apps/` は旧 GAS 版の最小リダイレクト HTML（新 URL `https://hori366191-ship-it.github.io/gakusyu-tools/` への単一リンク・`target="_blank"`）へ置換済み。元コードは `archive/apps-20260902/` へ退避済み
- 詳細仕様・権限・ガード・変更履歴の正本は `仕様書_移行案.md`（旧 GAS 版は `仕様書.md`）

## プロジェクト構造

| ディレクトリ | 役割 |
|---|---|
| `site/` | GitHub Pages 配信の正本（`index.html`, `app1/`〜`app19/`, `themes/`, `tokens/`, `shared/`, `pwa/`, `credits.html`） |
| `site-src/` | ビルド・生成が必要なアプリの正本ソース（`app1`, `app11`, `app18`, `app19`） |
| `site-gas/` | Pages から呼ぶ不可視 GAS API 2 本（`site-pdfdrop`, `site-app2-backend`） |
| `site-worker/` | Cloudflare Workers プロキシ（`site` → `site-gas` 中継・CORS 付与） |
| `design-lab/` | Pages 非配信のデザイン試作工房（`site/` に影響せずテーマ試作） |
| `apps/` | 旧 GAS 最小リダイレクト（11 本）。通常は触らない |
| `その他/` | 非公開・実験アプリの開発場所（Git 管理のみ、ポータル掲載・デプロイ不要） |
| `archive/` | 旧 GAS 元コード退避（GitHub 未追跡・Drive にも保存） |

- `.clasp.json` は各 GAS フォルダに個別配置する。**リポジトリルート直下に `.clasp.json` を作らない**
- Windows PowerShell 5.1 環境では `clasp.cmd` を使う（`clasp.ps1` 不可）。**日本語を含む引数をコマンドラインへ直接渡さない**（JSON はファイル経由・`version` 説明は ASCII）

## ⚠️ デプロイ・公開のルール（禁止事項と標準手順）

> `仕様書_移行案.md` から参照される公開ルールの正本窓口。7 ステップ標準手順・`clasp.cmd` コマンド・canary 基準・GAS 既知制限の詳細は [`docs/gas-deploy-guide.md`](docs/gas-deploy-guide.md) を必ず確認すること。

### 標準手順の原則
- **既存デプロイのバージョン更新はコンソール CLI/API を標準**とする（通常更新で毎回 UI 操作や特別承認を求めない。障害時のみ GAS エディタ UI を代替利用）
- 更新時は必ず **事前バックアップ → immutable な version 作成 → 既存 `deploymentId` 固定のまま版切替 → 複数経路 GET での一致確認** を守り、結果不明・不一致なら再 PUT せず安全停止する
- 認証・応答仕様など契約変更を伴う更新は `site-gas` 2 本 → `site/`（Pages）→ 再ログイン／疎通確認の順で行う

### 絶対禁止事項
1. **新規デプロイ作成・アクセス設定変更を CLI/API で行わない**（GAS エディタ UI のみ。過去に webApp エントリポイント消失で 404 の実測あり）
2. **公開確認に `/dev` URL を使わない**（`/exec` が公開用）
3. **`site-worker/worker.js` のデプロイ ID を旧 GAS に戻さない**（新 `site/` が全滅する）
4. **認証フォールバック・旧公開面を再導入しない**（下記セキュリティ不変条件を参照）
5. **セキュリティ修正に便乗した構造変更をしない**（最小差分にとどめる）
6. **機密・個人情報を不用意に追記しない**（実メールアドレス・生徒／保護者情報など）

## 🔐 セキュリティ不変条件（`site-gas` 2 本）

`site-pdfdrop` / `site-app2-backend` の認証・公開面を変更する際は以下を厳守する（詳細: `仕様書_移行案.md` 3.3〜3.5 / 8.3）。

1. **検証**: `tokeninfo` 成功＋`aud`/`iss`/`exp`/`email_verified` 全充足のみ許可。未検証 JWT デコードや文字列一致フォールバック禁止。キャッシュ TTL は `exp` 以下
2. **認可**: `p.email` 等未検証値で `allowed` を決めない。`ALLOWED_EMAILS` 空なら全拒否
3. **公開面**: `doGet` / `doPost` 以外は末尾 `_` の private 関数にする。旧 HTML / 旧 RPC 配信は復活させない
4. **状態・メッセージ**: 変更系は `request_id` 冪等化。PDF / AI 上限は保存・API 呼出前に予約し、結果不明時は枠維持・再実行禁止（fail-closed）。moderation は明示 OK のみ保存。JSONP / `postMessage` は `rid`・`origin`・`source` を厳格検証
5. **期限切れ**: クライアントは `exp` 切れトークンを破棄し再ログインを要求する

## 検証・運用ルール（要点）

- **オフライン回帰**: 認証・冪等性・上限・moderation・legacy は `scripts/tests` の Node 回帰テストでオフライン検証する
- **本番データ保護**: 本番 GAS / Drive の実データを操作する確認は、事前にユーザーの合意を得てから行う
- **UI 確認サイズ**: デスクトップ `1280x900` / モバイル `390x844`（横はみ出し `scrollWidth - innerWidth > 0` を確認）
- **セキュリティ修正の記録**: ローカル検証・`clasp push`・公開デプロイ更新・実疎通確認を区別し、公開確認完了まで「本番反映済」と書かない（`仕様書_移行案.md` 8.3 へ記録）

## 詳細ガイド一覧（必要な作業時のみ参照）

| 作業内容 | 参照先 |
|---|---|
| GAS デプロイ更新（7 ステップ）・`clasp.cmd`・`/a/` URL・GAS 既知制限 | `docs/gas-deploy-guide.md` |
| `site-worker` 検証・ヘッドレス確認・ポータルカード追加・Drive git バックアップ | `docs/ops-and-verify-guide.md` |
| テーマ機構（`標準`/`ポップ`/`フォレスト`）・`design-lab/` 試作手順 | `docs/theme-and-design-lab.md` |
| CI テスト並列化・ローカル一括テスト実行 | `docs/CIテスト並列化.md` |
| Blood 3D 教材の共通ホスト基盤化方針（`app20` 以降・パターン B 計画） | `docs/blood-3d-shared-host-plan.md` |
| `app14` のモード切替・TTS ボイス規定・UI ルール | `site/app14/README.md` |
| 権限・ガード・認証・変更履歴の正本仕様 | `仕様書_移行案.md` |
