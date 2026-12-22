# app17 小学3年生（教育漢字200字）制作計画・バッチ台帳（v1 履歴）

> [!NOTE]
> 本書は旧 v1 実装時の制作計画アーカイブです。現行の本番 v2 仕様・小1〜小3 全面刷新台帳は **[app17-v2-設計方針.md](app17-v2-設計方針.md)** を正本として参照してください。

[app17-制作方針.md](app17-制作方針.md) の設計基準・作図ルール・B-1 並列ウェーブ運用に基づき、文部科学省 現行学年別漢字配当表 第3学年（全200字）を **8バッチ × 25字** に分割して制作する。

---

## 1. インフラ構成（小3〜小6 スケーラブル設計）

- **KanjiVG リファレンス**: `scripts/tests/bdd/fixtures/app17-kanjivg-ref.json`（小1 80 + 小2 160 + 小3 200 + 補助 = 499字）
- **ブラウザ用 KanjiVG 登録**: `site/app17/data/kvg-grade3.js`（`primitives.js` から分離し、`Core.registerKvg(KANJIVG_GRADE3_D100)` で登録。`index.html` と `kanji-data.js` からロード）
- **一覧検品モード**: `site/app17/app.js` の `?inspect=` を `g1`〜`g6` / `grade1`〜`grade6` 汎用対応（例: `?inspect=g3&offset=0&limit=16`）
- **BDD 検証ハーネス**: `scripts/tests/bdd/fixtures/grade2-spec-helper.cjs` の汎用 `verifyGradeBatch({ grade: 3, ... })`（画数・KanjiVG一致・裏返りゼロ・`affineResidual`・`fills` 必須・形声字色分け・4段階代表字・必須 `originNotes`）
- **機械幾何ゲート**: `node scripts/tests/bdd/check-app17-glyphs.cjs --grade=3`（全字 `viewBox(0..100)` 枠内・`fills` 有効・小円貫通なし・背景整合）

---

## 2. 8バッチ分割台帳（25字 × 8 = 200字）

| # | バッチファイル | テーマ | 字数 | 対象漢字（25字） | 必須4段階（2字） | 必須メイン `originNotes` 候補 | ウェーブ |
|---:|---|---|---:|---|---|---|---|
| 1 | `data/grade3-nature.js` | 自然・地形・水・気象・植物・鉱物 | 25 | 暗 温 寒 岸 銀 湖 根 州 暑 植 深 炭 鉄 島 湯 波 畑 坂 氷 羊 洋 葉 陽 緑 流 | `寒`, `島` | 寒, 畑, 銀, 洋, 陽, 緑, 温, 炭 | **パイロット** |
| 2 | `data/grade3-body.js` | からだ・こころ・感覚・生命・医療 | 25 | 悪 医 意 育 飲 感 急 苦 血 幸 死 指 歯 身 息 想 悲 美 鼻 病 味 命 面 薬 和 | `歯`, `美` | 悪, 医, 意, 育, 幸, 息, 美, 鼻, 薬, 和 | Wave 1 |
| 3 | `data/grade3-people.js` | ひと・社会・役目・神事・関係 | 25 | 委 員 化 漢 客 君 係 祭 仕 使 者 主 守 住 助 神 世 族 他 代 童 負 勉 役 礼 | `祭`, `族` | 委, 員, 漢, 君, 祭, 者, 世, 族, 童, 負, 勉, 礼 | Wave 1 |
| 4 | `data/grade3-life.js` | 衣食住・道具・建物・まち | 25 | 安 院 屋 荷 階 館 橋 宮 具 庫 港 皿 酒 宿 所 柱 帳 庭 笛 豆 箱 板 皮 服 福 | `宿`, `豆` | 安, 屋, 荷, 具, 宿, 所, 豆, 皮, 服, 福 | Wave 1 |
| 5 | `data/grade3-learn.js` | 学び・ことば・数・順序・文化 | 25 | 究 級 球 曲 研 号 詩 次 式 写 習 章 申 第 題 談 丁 調 度 等 倍 筆 秒 問 練 | `写`, `筆` | 級, 曲, 号, 次, 式, 写, 章, 申, 第, 等, 倍, 秒 | Wave 1 |
| 6 | `data/grade3-motion.js` | うごき・移動・やりとり・作業 | 25 | 運 泳 開 起 去 持 取 受 拾 集 乗 進 送 打 待 着 注 追 転 投 登 動 返 放 落 | `乗`, `登` | 運, 去, 取, 受, 集, 乗, 進, 着, 追, 転, 登, 放 | Wave 2 |
| 7 | `data/grade3-state.js` | ようす・時間・方向・対比・性質 | 25 | 央 横 期 軽 向 始 終 重 昭 勝 真 昔 全 相 速 対 短 定 発 反 表 平 予 様 両 | `発`, `両` | 央, 横, 期, 重, 勝, 真, 昔, 相, 対, 短, 発, 表, 平, 予, 両 | Wave 2 |
| 8 | `data/grade3-society.js` | 産業・商い・交通・くに・品物・旅 | 25 | 駅 界 業 局 区 決 県 事 実 消 商 整 都 農 配 品 部 物 由 油 有 遊 旅 列 路 | `農`, `旅` | 駅, 業, 局, 区, 県, 事, 実, 商, 整, 都, 農, 配, 物, 由, 有, 遊, 旅 | Wave 2 |

- **合計**: 200字（重複0・小1/小2との重複0を機械検証済み）
- **必須4段階モーフィング代表字**: 各バッチ2字・計16字（歴史的変形・旧字体からの変化が大きい代表字）
- **必須メイン `originNotes`（`？` 解説）**: 初期から計89字以上の重要字を同時整備（形声字の部品→意味の橋渡し・仮借・国字・略字由来を小学生向けに解説）

---

## 3. 進行ステップ（B-1 パターン）

1. **Step 1（インフラ整備）**: `app17-kanjivg-ref.json` 小3 200字取得済 → `data/kvg-grade3.js` 生成、`app.js` の `?inspect=g1..g6` 汎用化、`index.html` / `kanji-data.js` 配線、`app17-grade3-infra.test.cjs` Green 確認。
2. **Step 2〜3（パイロット制作＆目視検品）**: `data/grade3-nature.js`（25字）を先行制作し、BDD テスト＋幾何ゲート＋`?inspect=g3` コンタクトシート2枚を親が目視検品して品質基準を確立。
3. **Step 4（Wave 1：4バッチ100字並列）**: `body / people / life / learn` を4体並列制作 → 各ファイル単独 BDD＋幾何ゲート通過後、`?inspect=g3` 目視検品＆必要時リテイク。
4. **Step 5（Wave 2：3バッチ75字並列）**: `motion / state / society` を3体並列制作 → 各ファイル単独 BDD＋幾何ゲート通過後、`?inspect=g3` 目視検品＆必要時リテイク。
5. **Step 6（小3全200字統合検証）**: `index.html`・`kanji-data.js` 統合確認、`app17-grade3-complete.test.cjs`（全440字統合）・`check-app17-glyphs.cjs --all`・通常UI/モーダル/補足小ダイアログの PC・モバイル `visual_verify` 完走。

---

## 4. 全バッチ共通の厳守ルール（再掲）

- 各バッチの生成ヘルパ（`item()` 等）は **`noteKey`・`stageLabels`・`semanticPart`・`phoneticPart`・`memoParts` を必ず転記**する。
- 原形イラスト（`s0` / `fills` / `auxStrokes`）は `viewBox(0..100)` 枠内 `[2, 98]` 目安（ハード上限 `[0, 100]`）を厳守。
- **ハック禁止**: 枠外外挿・不自然な波線・かまぼこドーム化・一括スケール/`Math.sin/cos` による `affineResidual` 稼ぎは禁止。モチーフ本来の自然な造形差で `affineResidual >= 4.5`（4段階代表字 `>= 6.5`、バッチ平均 `>= 6.5`）を達成する。
- 形声字は `semantic`（赤）と `phonetic`（青）の描画領域を明確に分け、重なり団子を防ぐ。
- `componentOrigins` は既存119件と重複定義不要（新規部品のみ追加、8文字以上のわかりやすい説明）。
