# app17（漢字の成り立ち）v2 設計方針・全面刷新仕様書（正本）

現行 `site/app17/` の小1〜小3・全440字を、**「一次資料の本物の古文字（甲骨文・金文・小篆）＋図鑑トーンの全体イラスト＋共通パーツ合成＆部品古文字ステージ」** へ全面刷新するための正本仕様書・作業台帳。

- 関連履歴（v1 アーカイブ）：[app17-制作方針.md](app17-制作方針.md) / [app17-grade3-plan.md](app17-grade3-plan.md) / [app17-kanji-review-plan.md](app17-kanji-review-plan.md)
- 本番アプリ：`site/app17/`（ハイブリッド統合済み・`site/app17/v2/` が正本）
- 比較検証モック（完了・保管）：`design-lab/app17-v2/`
- 出典表記：`site/credits.html`（Wikimedia Commons / Public Domain・KanjiVG / CC BY-SA 3.0）

---

## 1. 確定アーキテクチャ（全種別統一 v2 方針）

### 1.1 対象規模（全440字）

| 学年 | 象形 | 指事 | 会意 | 形声 | 合計 |
|---|---:|---:|---:|---:|---:|
| 小1 | 42 (53%) | 13 (16%) | 17 (21%) | 8 (10%) | 80字 |
| 小2 | 43 (27%) | 4 (3%) | 56 (35%) | 57 (36%) | 160字 |
| 小3 | 16 (8%) | 1 (1%) | 70 (35%) | 113 (57%) | 200字 |
| **合計** | **101 (23%)** | **18 (4%)** | **143 (33%)** | **178 (40%)** | **440字** |

### 1.2 確定した5つの設計原則

1. **全種別（象形・指事・会意・形声）で「全体イラスト＋全体古文字」の統一デザイン**
   - 象形・指事・会意・形声のすべてを同じ図鑑画風・単一墨色・強メタボール墨変身で統一する。
   - 初期試作にあった形声専用の「赤青2色分割＋音札カード」方式は**廃止**し、残存する `湖`・`暗` も本仕様（全体イラスト＋部品古文字＋全体古文字）へ刷新する。
   - 意味部分・音部分の解説はモーダル下の `memoParts` / `components` および `?` 補足ダイアログで担う。
2. **一次資料の本物の古文字（Wikimedia Commons / Public Domain）厳守**
   - AIによる創作古文字や現代楷書の角丸化は**全面禁止**。
   - Wikimedia Commons の古文字一次資料 SVG（`*-oracle.svg` 甲骨文 / `*-bronze.svg` 金文 / `*-seal.svg` 小篆、必要に応じ `*-bigseal.svg` / `*-silk.svg` / `*-slip.svg`）のみを正本とし、Public Domain（または CC0）のみ採用する。
   - 新字体と古文字の本字が異なる場合（例：`姉→姊`、`学→學`、`気→氣`、`国→國` 等）は、`originalForm` と `note`（本字の解説）を明記し、ステージラベルに `金文（姊）` のように誠実に表示する。
3. **「共通パーツ合成（`illustrationParts`）」＋「専用1枚絵（`illustrationSvg`）」のハイブリッド**
   - **単体象形・指事・絡み合う情景の会意**（例：`雨・魚・足・休・集・寒・木・日・女` 等）：最古古文字の骨格に合わせた独立 200×200 SVG イラスト（`illustrationSvg`）を描く。
   - **部品の組み合わせで成り立つ会意・形声**（例：`姉・林・森・明・男・湖・暗・池・晴` 等）：**共通パーツライブラリ（`APP17_V2_RADICALS`）および単体漢字の `illustrationSvg`** を `illustrationParts` 配列（`{ part, box, preserveAspectRatio?, rotate?, flipX? }`）で配置合成し、1枚の全体イラストとして描画する。
   - 同じ部品の絵を複数の漢字で使い回すことで、デザイン統一感と「漢字の部品ネットワークが視覚的に繋がる学習効果」を両立させる。
4. **「部品古文字（`composite`）」ステージによる無理のない時代接続**
   - 絵パーツは「その部品単体の最古文字（原則甲骨文）」に合わせて 1 種類だけ制作する。
   - 対象字全体が金文・小篆からしか存在しない合体字（例：`姉`＝金文「姊」から、`湖`＝小篆「湖」から）では、原形イラストの直後に **部品古文字ステージ（`script: 'composite'`, `scriptLabel: '部品古文字'`）** を挿入し、各部品の最古古文字を絵と同じ `box` 配置で合成する。
   - これにより、`現代漢字 → 小篆 → 金文 → 部品古文字（甲骨文等）→ 原形イラスト（パーツ合成）` と歴史の流れが無理なく繋がり、絵と直後古文字の骨格ズレをゼロにする。
5. **完全往復（ピンポン）タイムライン＆本番 UI 契約**
   - **開始位置は `p = 1.0`（現代漢字）**：`現代漢字 → 古文字（時代逆順）→ 原形 → 古文字（時代順）→ 現代漢字` の完全往復（全遷移 1.2s `easeInOutSine`、両端ホールド 1.0s、中間駅ホールド 0.9s、`prefers-reduced-motion` 尊重）。
   - 一覧画面は現行のコンパクトなカード構成を維持し、拡大モーダルおよび検品シート（`?inspect`）のみ v2 表現で表示する。
   - 速度切替ボタン・文字隠しテストは本番へ追加しない。3 テーマ（標準 / ポップ / フォレスト）対応を維持する。

---

## 2. ステージ構成とデータ契約

### 2.1 ステージ構成の標準パターン

| パターン | 典型例 | ステージ構成（左 `p=0` → 右 `p=1`） | 段階数 |
|---|---|---|---:|
| 単体（1時代） | `雨`（小篆）、`足`（金文） | `原形 → 古文字 → 漢字` | 3 |
| 単体（2時代） | `魚`（甲骨→小篆） | `原形 → 甲骨文 → 小篆 → 漢字` | 4 |
| 単体（3時代） | 変化が大きい象形 | `原形 → 甲骨文 → 金文 → 小篆 → 漢字` | 5 |
| 情景会意 | `休`（甲骨）、`集`（甲骨）、`寒`（金文） | `原形 → 最古古文字 → [小篆] → 漢字` | 3〜4 |
| 合体字（全体が甲骨から存在） | `明`・`林` 等 | `原形（パーツ合成）→ 甲骨文 → [小篆] → 漢字` | 3〜4 |
| 合体字（全体が金文/小篆から） | `姉`（姊）、`湖`、`暗` 等 | `原形（パーツ合成）→ 部品古文字 → [金文] → 小篆 → 漢字` | 4〜5 |

※ テンポ維持のため、古文字時代は原則 **1〜3 時代（全体 3〜5 段階）** に収める（甲骨・金文・小篆すべて揃う単体字は変化が顕著なら 3 時代、類似なら甲骨＋小篆の 2 時代等を選定）。

### 2.2 漢字エントリ契約（`window.APP17_V2_ITEMS`）

```js
// 例1: 単体象形・情景会意（専用 1 枚絵）
window.APP17_V2_ITEMS.push({
  char: '魚',
  mode: 'pictograph', // 'pictograph' | 'ideograph' | 'phono'
  illustrationSvg: '<g>...</g>' // viewBox="0 0 200 200" の内側 SVG
});

// 例2: 共通パーツ合成（会意・形声）
window.APP17_V2_ITEMS.push({
  char: '姉',
  mode: 'phono',
  components: [
    { glyph: '女', label: 'おんなへん（女性）' },
    { glyph: '市', label: 'シ（音）' }
  ],
  illustrationParts: [
    { part: '女', box: { x: -3.5, y: 44.1, w: 148, h: 145.7 }, preserveAspectRatio: 'none' },
    { part: '𠂔', box: { x: 46.31, y: 17.57, w: 170.2, h: 159.82 }, preserveAspectRatio: 'none' }
  ]
});
```

- `part` の参照優先順：`window.APP17_V2_RADICALS[part]` → 存在しない場合は `getV2Entry(part).illustrationSvg`（単体漢字イラストの自動再利用）。
- 一次資料古文字を持つエントリでは `ancientStrokes` は不要（省略可。現代漢字 `s2` は現行 v1 データから KanjiVG 基準で自動継承）。

### 2.3 古文字一次資料契約（`scripts/app17/ancient-svgs/selected*.json` → `site/app17/v2/ancient-glyphs*.js`）

```json
{
  "key": "姉",
  "file": "u59c9-bronze.svg",
  "script": "bronze",
  "scriptLabel": "金文",
  "originalForm": "姊",
  "sourceTitle": "File:姉-bronze.svg",
  "license": "Public domain",
  "note": "古くは「女」と音を表す「𠂔（シ）」を合わせた「姊」と書き、のちに「姉」の字体が広まりました。",
  "eras": [
    {
      "script": "composite",
      "scriptLabel": "部品古文字",
      "parts": [
        { "glyphRef": "女", "box": { "x": -29.08, "y": 47.52, "w": 193.49, "h": 140.31 }, "preserveAspectRatio": "none" },
        { "glyphRef": "姉", "clipRect": { "x": 0.47, "y": 0, "w": 0.53, "h": 1 }, "box": { "x": 16, "y": 16, "w": 168, "h": 168 } }
      ]
    },
    { "file": "u59c9-bronze.svg", "script": "bronze", "scriptLabel": "金文", "originalForm": "姊", "sourceTitle": "File:姉-bronze.svg", "license": "Public domain" },
    { "file": "u59c9-seal.svg", "script": "seal", "scriptLabel": "小篆", "originalForm": "姊", "sourceTitle": "File:姉-seal.svg", "license": "Public domain" }
  ]
}
```

- `parts` の `glyphRef` は `APP17_V2_ANCIENT_GLYPHS[glyphRef]` を参照する。`eraIndex`（任意・整数）を指定すれば特定時代の字形を参照でき、省略時は top-level の字形を参照する。`clipRect`（0..1 正規化座標）で部分切り抜きも可能。

---

## 3. SVG イラスト品質ガイドライン

### 3.1 座標系・一体構造
- 座標系は `viewBox="0 0 200 200"`（余白目安 `[14, 186]`、ハード上限 `[4, 196]`）。
- 薄い背景シミ（`opacity: 0.16` 等の浮いた単色影）を禁止。各モチーフは `<path>/<circle>/<ellipse>/<rect>/<polygon>` で**塗りと整った輪郭線（`stroke="#3a332c"` 等、`stroke-width="4"〜"5.5"`、`stroke-linecap="round"`、`stroke-linejoin="round"`）を一体設計**する。
- 線画化・メタボール墨変身時に太線が潰れないよう、輪郭線の強弱と内部ディテールのバランスを保つ。

### 3.2 統一カラーパレット（図鑑・絵本トーン × 和紙調和）

| 用途 | ベース色 | ハイライト / 淡色 | 影 / 濃色 |
|---|---|---|---|
| 輪郭・墨線 | `#3a332c` | `#63584d` | `#221e1a` |
| 水・空・氷 | `#5fa8cc` | `#bce2f2` | `#357396` |
| 葉・草・竹 | `#68a365` | `#b5dcb0` | `#3f7340` |
| 木幹・土・屋根 | `#9e6d43` | `#d4ab82` | `#6b4527` |
| 太陽・炎・朱 | `#e36846` | `#f8b195` | `#b34224` |
| 金・光・わら | `#e8b84b` | `#fae39e` | `#b58524` |
| 肌・布・白鳥 | `#f4dec2` | `#fff6e8` | `#d6b692` |
| 岩・影・鉄 | `#8e9aa3` | `#cbd4db` | `#5d6870` |
| 魚・衣（藍） | `#4d7ea8` | `#9fc3e0` | `#2d5478` |
| 頬・花（桃） | `#e88c8c` | `#fad0d0` | `#c45c5c` |

### 3.3 合格4基準（目視＋機械検証）
1. **字源正確性**：直後の最古古文字（または部品古文字）の姿勢・向き・構造に一致していること（架空ポーズ禁止）。
2. **文字抜き判別性**：漢字を隠した `p=0` の絵だけで何のモチーフか直感的にわかること。
3. **一体感・枠内収まり**：線と塗りのズレ・枠外クリップ・パーツ重なり崩れがないこと。
4. **歴史接続・技術品質**：`原形 → 古文字 → 漢字` の遷移が自然で、コンソールエラー 0 件・PC/スマホ横はみ出し 0px・BDD テスト全件 pass であること。

---

## 4. 全440字対応 ファイル分割構成

440字の保守性・読み込み速度・並列制作の競合回避のため、`site/app17/v2/` と `scripts/app17/` を以下のように分割する（`index.html` の `morph.js` 後〜`app.js` 前に順序読み込み）。

```text
scripts/app17/
├── fetch-ancient-svgs.cjs      # Wikimedia Commons API 一括照会・PD SVG 取得スクリプト
├── generate-ancient-glyphs.cjs # selected*.json -> site/app17/v2/ancient-glyphs*.js 生成・軽量化
└── ancient-svgs/
    ├── selected.json           # 共通部首・代表9字 manifest
    ├── selected-grade1.json    # 小1（80字＋部品）manifest
    ├── selected-grade2.json    # 小2（160字＋部品）manifest
    ├── selected-grade3.json    # 小3（200字＋部品）manifest
    └── u*.svg                  # 一次資料元 SVG（Public Domain）

site/app17/v2/
├── radicals.js                 # 共通パーツライブラリ（基本・小1/2/3共通の非単字部品）
├── radicals-extra.js           # 共通パーツライブラリ拡張（小2・小3の追加部首・音パーツ）
├── ancient-glyphs.js           # 古文字（共通部品＋代表9字）
├── ancient-glyphs-g1.js        # 古文字（小1）
├── ancient-glyphs-g2.js        # 古文字（小2）
├── ancient-glyphs-g3.js        # 古文字（小3）
├── pictograph.js / ideograph.js / phono.js  # 代表9字（湖・暗は統一方式へ刷新）
├── grade1-nature.js / grade1-living.js / grade1-numbers.js / grade1-life.js
├── grade2-nature.js / grade2-living.js / grade2-body.js / grade2-life.js / grade2-motion.js / grade2-state.js
├── grade3-nature.js / grade3-body.js / grade3-people.js / grade3-life.js / grade3-learn.js / grade3-motion.js / grade3-action.js / grade3-state.js
└── engine.js                   # v2 純粋エンジン
```

---

## 5. 全面刷新ロードマップ・進捗台帳（全440字）

### 完了済み
- [x] **フェーズ 1**：本番 `site/app17/` ハイブリッド基盤統合＋代表 9 字（`雨・魚・足・休・集・寒・湖・暗・姉`）＋3 テーマ対応＋`credits.html` 出典追記
- [x] **フェーズ 1.5**：形声文字の統一方式確定＆第 1 号 `姉`（共通パーツ合成 `illustrationParts`＋部品古文字 `composite` 5 段階）完成

### 進行中・これからのバッチ台帳

| フェーズ | バッチ | ファイル | 字数 | 対象（既移行含む） | 状態 |
|---|---|---|---:|---|---|
| **基盤** | 古文字取得・エンジン拡張 | `fetch-ancient-svgs.cjs`, `generate-ancient-glyphs.cjs`, `engine.js` | 全440字＋部品 | 一次資料一括確認・単体漢字パーツ自動再利用・SVG軽量化 | [x] |
| **小1 (80字)** | 1-1 自然・天体・植物 | `v2/grade1-nature.js` | 20 | 雨(済) 山 川 田 土 石 木 林 森 竹 草 花 日 月 火 水 空 天 気 金 | [x] |
| | 1-2 人・身体・動物 | `v2/grade1-living.js` | 20 | 人 男 女 子 目 耳 口 手 足(済) 力 犬 虫 貝 生 立 見 休(済) 入 出 名 | [x] |
| | 1-3 数・位置・大小 | `v2/grade1-numbers.js` | 20 | 一 二 三 四 五 六 七 八 九 十 百 千 円 上 下 左 右 中 大 小 | [x] |
| | 1-4 くらし・学校・色 | `v2/grade1-life.js` | 20 | 年 早 夕 音 文 字 学 校 先 本 玉 王 車 糸 町 村 青 赤 白 正 | [x] |
| **小2 (160字)** | 2-1 自然・気象・地形 | `v2/grade2-nature.js` | 27 | 海 晴 池 岩 雲 風 汽 谷 原 春 夏 秋 冬 星 雪 電 光 昼 夜 朝 曜 午 週 時 間 毎 方 | [ ] |
| | 2-2 生き物・植物 | `v2/grade2-living.js` | 27 | 馬 魚(済) 牛 鳥 鳴 羽 毛 肉 麦 米 茶 園 野 林外(→v1準拠26+先行分) | [ ] |
| | 2-3 からだ・家族・人 | `v2/grade2-body.js` | 26 | 姉(済) 兄 妹 弟 父 母 親 友 体 顔 頭 首 心 声 思 知 教 考 話 言 語 読 記 聞 歌 答 | [ ] |
| | 2-4 くらし・まち・道具 | `v2/grade2-life.js` | 27 | 家 室 戸 門 店 社 寺 室 場 市 里 国 京 台 船 刀 弓 矢 紙 糸系 絵 図 書 画 算 科 数 理 | [ ] |
| | 2-5 うごき・移動 | `v2/grade2-motion.js` | 26 | 行 来 帰 歩 走 止 通 遠 近 買 売 作 切 引 活 合 会 交 食 鳴 計 番 回 分 弱 強 | [ ] |
| | 2-6 ようす・色・数 | `v2/grade2-state.js` | 27 | 色 黒 黄 明 暗外 細 太 高 長 少 多 新 古 広 弱 強 直 同 内 外 前 後 北 南 東 西 楽 | [ ] |
| **小3 (200字)** | 3-1 自然・地形・水・植物 | `v2/grade3-nature.js` | 25 | 暗(刷新) 温 寒(済) 岸 銀 湖(刷新) 根 州 暑 植 深 炭 鉄 島 湯 波 畑 坂 氷 羊 洋 葉 陽 緑 流 | [ ] |
| | 3-2 からだ・こころ・医療 | `v2/grade3-body.js` | 25 | 悪 医 意 育 飲 感 急 苦 血 幸 死 指 歯 身 息 想 悲 美 鼻 病 味 命 面 薬 和 | [ ] |
| | 3-3 ひと・社会・神事 | `v2/grade3-people.js` | 25 | 委 員 化 漢 客 君 係 祭 仕 使 者 主 守 住 助 神 世 族 他 代 童 負 勉 役 礼 | [ ] |
| | 3-4 衣食住・道具・建物 | `v2/grade3-life.js` | 25 | 安 院 屋 荷 階 館 橋 宮 具 庫 港 皿 酒 宿 所 柱 帳 庭 笛 豆 箱 板 皮 服 福 | [ ] |
| | 3-5 学び・ことば・順序 | `v2/grade3-learn.js` | 25 | 究 級 球 曲 研 号 詩 次 式 写 習 章 申 第 題 談 丁 調 度 等 倍 筆 秒 問 練 | [ ] |
| | 3-6 うごき・移動・作業 | `v2/grade3-motion.js` | 25 | 運 泳 起 去 受 集(済) 乗 進 送 待 着 注 追 転 登 動 返 落 ほか v1 準拠 25字 | [ ] |
| | 3-7 はたらき・動作・社会 | `v2/grade3-action.js` | 25 | 開 持 取 拾 打 投 放 駅 界 業 局 区 決 県 事 実 消 商 整 都 農 配 品 部 物 ほか v1 準拠 25字 | [ ] |
| | 3-8 ようす・性質・対比 | `v2/grade3-state.js` | 25 | 央 横 期 軽 向 始 終 重 昭 勝 真 昔 全 相 速 対 短 定 発 反 表 平 予 様 両 | [ ] |

※ 各バッチの正確な収録文字は現行 `site/app17/data/grade*.js` の各バッチ配列を正とし、全440字の過不足ゼロ・重複ゼロを BDD テストで機械検証する。
