# 検証・運用ガイド（プロキシ・ヘッドレス・ポータル・バックアップ）

学習ツール群（`site/`・`site-worker/`・`site-gas/`）のテスト、疎通・描画検証、ポータル更新、および Git バックアップの標準手順。

---

## 1. オフラインテスト（`scripts/tests`）

- 認証・冪等性・上限・moderation・legacy の回帰は、`scripts/tests` 配下の Node 回帰テストでオフライン検証する（外部 API・Drive・GAS 実行を呼ばず、fake / スタブで検証）。
- 本番 GAS / Drive の実データを操作する確認は、別途ユーザーの合意を得てから行う（テストの一環として無断で実行しない）。
- CI の `Tests` は 8 分割で並列実行し、`app11` の重い回帰は専用ワークフローに分離している。仕組み・追加時の注意・ローカル一括確認は [CIテスト並列化.md](CIテスト並列化.md) を参照。

---

## 2. `site-worker` プロキシの検証

```powershell
# ローカル
npx wrangler dev --port 8787
curl.exe -i "http://localhost:8787/app2?probe=1&token=e6135dfd707ab9a6916635fa&callback=cb"
curl.exe -i -X OPTIONS "http://localhost:8787/app2?probe=1&token=..."

# 本番
curl.exe -i "https://gakusyu-tools-proxy.hori-shota.workers.dev/app2?probe=1&token=e6135dfd707ab9a6916635fa&callback=cb"
curl.exe -i "https://gakusyu-tools-proxy.hori-shota.workers.dev/pdfdrop?probe=1&token=e6135dfd707ab9a6916635fa&callback=cb"
```

- **期待結果**:
  - `Access-Control-Allow-Origin: *` があり、`X-Frame-Options` が無いこと
  - `cb({...genkoProbe:true...})` が返ること
  - `id_token` 付き（`ALLOWED_EMAILS` 対象）: `cb({"genkoProbe":true,"ok":true,"allowed":true})`
  - 匿名: `cb({"genkoProbe":true,"ok":false,"error":"noauth"})`

---

## 3. GAS 匿名アクセスの確認（`curl.exe`）

```powershell
curl.exe -s -L -o NUL -w "%{http_code} -> %{url_effective}`n" "https://script.google.com/macros/s/<デプロイID>/exec"
```

- `200` + 実行 URL のまま → 正常（誰でもアクセス可）
- `accounts.google.com` へのリダイレクト → ログイン必須
- `404` → デプロイのエントリポイント消失（clasp 操作の痕跡を疑う）

---

## 4. ヘッドレス描画確認・画面サイズ

### 確認すべきサイズ
- デスクトップ: **`1280x900`**
- モバイル: **`390x844`**（横はみ出し `scrollWidth - innerWidth > 0` をチェック）

### `puppeteer-core` + Chrome（GAS / ネスト iframe を含む検証）
- 検証用セットアップ: `C:\Users\hori3\AppData\Local\Temp\opencode\shot\`（`puppeteer-core` インストール済み）
- `chrome.exe` パス: `C:\Program Files\Google\Chrome\Application\chrome.exe`
- GAS アプリの実 HTML はネスト iframe の中にある。`page.frames()` から `name === 'userHtmlFrame'` のフレームを探して `evaluate()` する。
- スクリーンショットのタイミング: 静的 `--screenshot` は白紙になりがち。`networkidle2` + 実時間待機（8〜15 秒）が必要。
- ピクセル解析: `System.Drawing.Bitmap` で領域平均 RGB・色クラス・差分（アニメーション確認）を判定。

### ログイン必須アプリ（`app2` など）の検証
- Chrome プロファイルのコピーは**アプリバインド暗号化（ABE）によりログインセッションが使えない**（実測済み。Cookie 自体はコピーされるが復号不能でサインイン画面になる）。
- Chrome 起動中は実プロファイルを `userDataDir` に指定できない（ロックエラー）。
- 対応: ユーザーに Chrome を閉じてもらって実プロファイル + `--profile-directory=Default` で実行するか、ユーザーに手動確認を依頼する。

---

## 5. ポータルカード追加・`その他/` フォルダ・修正記録

### ポータルのカード追加
- `site/index.html` の該当教科セクション（ツール / 英語 / 数学 / 理科）の `.cards` 内にカード 1 ブロックを追加する。
- リンクは Pages 相対 `./appN/` + `target="_blank"`。
- カードには教科色クラス（`subj--tool` / `subj--eng` / `subj--math` / `subj--sci`）と学年タグ（`<span class="card__grade">`）を付与する。
- 新セクション追加時は `.sec--*` / `.subj--*` の色定義も追加する（旧 `apps/portal` は最小リダイレクト済みのため追加不要）。

### `その他/` フォルダの運用
- ポータルサイトには載せず、公開・デプロイもしない実験・非公開アプリの開発場所。
- コミット・GitHub への push など通常のリポジトリ管理は行う。
- `clasp` 操作（`.clasp.json` 作成を含む）やポータルへのカード追加は不要。
- 将来正式リリースする場合は `site/appN/`（およびビルド元が必要なら `site-src/appN/`）へ移行し、ポータルへカードを追加する。

### セキュリティ修正の記録
- コード修正・ローカル検証、GAS HEAD への `clasp push`、公開デプロイ更新（コンソール CLI/API または障害時の UI）、実疎通確認を区別して記録する。
- 公開確認（metadata・実疎通）まで「本番反映済」と書かない（[仕様書_移行案.md](../仕様書_移行案.md) 8.3 に日付と範囲を追記）。

---

## 6. Git バックアップ（Google Drive 同期）

- コミット時フック（`scripts/hooks/post-commit`、`core.hooksPath=scripts/hooks`）と Task Scheduler（毎日 18 時 `GitBackupGakusyuTool`、`StartWhenAvailable` 有効＝PC 電源 OFF で見逃した場合は次回ログオン時に即実行）により、`E:\hori-shotaDrive\開発\学習ツール` に `backup-YYYYMMDD-HHmm.bundle` を自動作成する（最新 30 個保持）。

```powershell
# 手動実行
powershell -NoProfile -ExecutionPolicy Bypass -File scripts\backup.ps1

# 復元
git clone "E:\hori-shotaDrive\開発\学習ツール\backup-<最新>.bundle" <復元先>
```

- **注意**: bundle にはコミット済み履歴のみが含まれる。未コミット変更（例: `site-src/app1/content/*.md` の未コミット編集）は含まれない。
