# GAS デプロイ・公開ガイド

`site-gas/`（`site-pdfdrop` / `site-app2-backend`）のデプロイ更新、`clasp.cmd` 操作、URL ルール、および GAS 固有の制限事項をまとめた詳細ガイド。
（基本方針と絶対禁止事項の窓口は [AGENTS.md](../AGENTS.md)「デプロイ・公開のルール」、権限・ガード・変更履歴の正本は [仕様書_移行案.md](../仕様書_移行案.md) を参照。）

---

## 1. `clasp.cmd` 作業コマンド（Windows PowerShell 5.1）

- `clasp.cmd` を使う（`clasp.ps1` は実行ポリシーでブロックされるため不可）。
- 各 GAS フォルダに個別の `.clasp.json`（`scriptId` + `rootDir "."`）を持つ。**リポジトリルート直下に `.clasp.json` を作らないこと**（`clasp` の `clone` / `create` は CWD に書き出すため、作成後に各フォルダへ移動する）。
- 操作は対象フォルダを workdir にして実行する。

```powershell
clasp.cmd -A "<AUTH_FILE>" push -f                        # コードをアップロード（HEAD 更新）
clasp.cmd -A "<AUTH_FILE>" version "release description"  # バージョン作成（immutable）
clasp.cmd -A "<AUTH_FILE>" deployments                    # デプロイ一覧確認
clasp.cmd -A "<AUTH_FILE>" login                          # 専用 auth の再認証（トークン失効時）
```

### 認証・引数に関する注意
- **トークン失効（`invalid_rapt` エラー）時**: 今回使う**専用 auth（`<AUTH_FILE>`）だけ**をバックアップ → `clasp.cmd -A "<AUTH_FILE>" login` → ブラウザで認証。**共有の `~/.clasprc.json` は変更しない**（他セッション・他作業の認証に影響させない）。
- **日本語引数の禁止**: PowerShell 5.1 では日本語を含むネイティブ引数が文字化けして JSON が壊れる。`version` の説明も ASCII（例: `"release description"`）にし、API へ渡す JSON は必ずファイルに書いて `--data-binary "@path"` で渡す。

---

## 2. 標準手順：既存デプロイのバージョン更新（コンソール CLI/API）

- **既存デプロイのバージョン更新は、コンソールの CLI/API で行うのを標準とする**。ユーザーから更新・公開を依頼された作業はその範囲内で本手順により実施してよい（通常更新のたびに特別な承認や UI 操作をユーザーへ求めない）。
- GAS エディタ UI での更新も、CLI/API が使えない障害時の代替として利用可。
- 変更後の基本フロー: ヘッドレス検証 → `clasp push`（`site-gas` のみ）→ 既存デプロイの版更新（`apps/` は最小リダイレクトのため通常は `site/` のみ）。

### 更新時に毎回守る 7 ステップ

1. **更新前 backup**: remote HEAD 更新前の状態を退避し、git HEAD と一致・無関係な変更がないことを確認する。あわせて `deploymentConfig`（`scriptId` / `versionNumber` / `manifestFileName` / `description` のみ）と、Deployment 側の `entryPoints` 全体（`webApp.entryPointConfig` の `access` / `executeAs` と入口 URL を含む）を取得して保存する。
2. **immutable な version 作成と切替の分離**: version は各デプロイ 1 つだけ作り、内容と manifest / source hash の整合を確認してから切り替える。
3. **既存 `deploymentId` を固定**: 既存 `deploymentConfig` は `versionNumber` 以外（`scriptId` / `manifestFileName` / `description`）を保持したまま更新し、Deployment 側の `entryPoints` 全体 / 入口 URL / `access` / `executeAs` が前後で不変であることを確認する。**新規デプロイを誤って作らない**。
4. **専用認証のみ使用**: `-A` 相当の専用 auth を使い、他セッションが使う共有認証は変更しない（認証ファイルのパス・トークン・実メールは記載しない）。
5. **更新後の検証**: version / source hash / Deployment 側の `entryPoints` 全体（深い比較）/ 入口 URL / `access` / `executeAs` を確認する。
6. **公式 GET の複数経路で一致確認**: list・`fields` 違い・`prettyPrint`・no-cache 等で最新 version と `updateTime` が一致することを確認する。**stale な旧 snapshot は成功判定に使わない**。
7. **結果不明・不一致なら再 PUT しない（安全停止）**: 復旧が必要な場合のみ GAS エディタ UI で行う。

### 参考コマンドと実証範囲
- **参考コマンド（clasp 3.3 系）**:
  `clasp.cmd -A "<AUTH_FILE>" version "release description"` → `clasp.cmd -A "<AUTH_FILE>" redeploy <DEPLOYMENT_ID> -V <VERSION_NUMBER>`
- 2026-10-26 に実証したのは**同じ Apps Script API をコンソールの Node runner から呼ぶ更新**であり、上記 clasp コマンド自体は実行検証していない（clasp の動作を検証済みとは扱わない）。API を直接叩く場合も、既存 `deploymentConfig` は `versionNumber` だけを差し替えて他項目を保持し、Deployment 側の `entryPoints`（`webApp.entryPointConfig` の `access` / `executeAs` を含む）は変更しない。
- CLI/API 一般の安全性や過去 404 の解消を断定しない。

### canary テストの推奨条件
canary による実版切替テストは通常更新の必須条件ではないが、以下の場合に推奨する。
- 更新方式・使用ツール・manifest が変わる場合
- そのデプロイの初回運用時
- 経路・権限など不明な条件が残る場合

※ canary は**切替手順**の安全確認であり、`access` 変更自体を canary で許可する意味ではない（`access` 変更は GAS エディタ UI の別作業）。

### 契約変更を伴う更新順序
認証・応答仕様の変更を伴う場合は、**`site-gas` 2 本 → `site/`（Pages）→ 再ログイン／疎通確認** の順で行う。

---

## 3. 禁止事項（詳細）

1. **新規デプロイ作成・アクセス設定変更は CLI/API で行わない**
   - 過去に clasp が作成・更新したデプロイが webApp エントリポイント（アクセス設定）を持たず、実行 URL が **404** になった実測例がある（履歴。解消を断定しない）。
   - アクセス設定自体は既存デプロイの版更新では書き換えられない。**GAS エディタ UI のみ**で設定できる。
2. **公開 URL の確認に `/dev` 形式を使わない**（エディタ用）。`/exec` が公開用。
3. **`site-worker/worker.js` のデプロイ ID を旧 GAS に戻さない**
   - `site-worker/worker.js:13-16` の `AKfycbwj7q...` / `AKfycbxj8q...` は新 GAS 2 本の ID。旧 `AKfycbxP6...` / `AKfycbxvo...` に戻すと新 `site/` が全滅する。
4. **認証フォールバック・旧公開面を再導入しない**（[AGENTS.md](../AGENTS.md)「セキュリティ不変条件」および [仕様書_移行案.md](../仕様書_移行案.md) 3.3〜3.5 を厳守）。
5. **セキュリティ修正に便乗した構造変更をしない**（最小差分にとどめる）。
6. **機密・個人情報を不用意に追記しない**（実メールアドレスや生徒／保護者情報など。既存の記載は履歴として維持）。

---

## 4. GAS URL ルール（多ログイン対策）

- Apps Script Web アプリは**複数 Google アカウント同時ログインでエラー**（`/u/N` が URL に付与され「現在、ファイルを開くことができません」）になる既知問題がある。
- 人間に渡す GAS Web アプリ URL には **`/a/` 形式**を使用する：
  - Workspace アカウント（`hori-shota.com`）: `https://script.google.com/a/macros/hori-shota.com/s/<デプロイID>/exec`
  - 個人 Gmail アカウント（本リポジトリ管理外の別アプリ等）: `https://script.google.com/a/*/macros/s/<デプロイID>/exec`（ワイルドカード形式。環境により `/a/gmail.com/` が多ログインで不安定な場合があるため履歴として記録）
- `/a/` 形式の取得: 平形式 URL をブラウザで開くとアドレスバーが `/a/` 形式にリダイレクトされるのでそれをコピー（または手動組み立て）。
- ※ 現行の GitHub Pages ポータル（`site/index.html`）内の各アプリリンクは Pages 相対 `./appN/` + `target="_blank"` を使用する（旧 GAS 版ポータルでの `/a/` 形式要件は `apps/` 退避前の仕様）。

---

## 5. 既知の問題・制限

| 問題 | 内容 | 対応 |
|---|---|---|
| 多ログインエラー | 複数アカウントログイン中は `/u/N` が付与され Web アプリが開けない | `/a/` 形式 URL で共有 |
| Google Sites 埋め込み不可 | URL タブ埋め込みは Drive URL に変換され、埋め込みコードはサンドボックスで Apps Script が動作しない | Sites 不使用。ポータル（リンク方式）に集約 |
| X-Frame-Options | `HtmlOutput` はデフォルト `SAMEORIGIN`。iframe 埋め込みに失敗する | `doGet()` で `setXFrameOptionsMode(HtmlService.XFrameOptionsMode.ALLOWALL)` を明示 |
| デプロイのアクセス設定 | clasp / API からは設定・変更不可 | GAS エディタ UI で実施 |
| PowerShell 文字化け | PS 5.1 は日本語を含むネイティブ引数が壊れる | JSON はファイル経由で渡す |
| ヘッドレス描画タイミング | 静的 `--screenshot` は Apps Script の描画を待てず白紙 | puppeteer + 実時間待機 |

---

## 6. 旧 GAS 版（`apps/`・`archive/`）の参照メモ

- `apps/`（旧 GAS 11 本: `app1`〜`app9`, `pdfdrop`, `portal`）は新 Pages URL への単一リンク最小 HTML（`target="_blank"`）へ置換済み。
- 元コードは `archive/apps-20260902/`（GitHub 未追跡・Google Drive にもコピー）へ退避済み。旧版の詳細・scriptId・デプロイ履歴は `仕様書.md` および `archive/` を参照する。
- Gmail アカウント（別途管理）の別アプリが存在するが、このリポジトリでは管理対象外。
