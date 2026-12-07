# app15 Colab 内 Antigravity CLI（`agy`）自律改善ループ設計書

本ドキュメントは、[site/app15/](../site/app15/)（「3D 大学研究室（実験器具図鑑）」）および [app15-将来構想・バーチャル大学設計書.md](./app15-将来構想・バーチャル大学設計書.md) における新規ルーム量産を効率化するため、**Google Colab 上に統合された Antigravity CLI（`agy`）を用いて、Blender 5.x のモデリング改善ループから 4K フルライトマップベイクまでを GPU 直結で自律実行するための設計**をまとめたものである。

既存の汎用ワークフロー（`photoreal-3d-web-room` スキル）の品質基準・出力仕様と **100% 互換** を保ち、ローカル側の `gdrive`＋`schedule` 自動回収フローへシームレスに接続することを前提とする。

---

## 1. 目的と役割分担（なぜ Colab 内 `agy` なのか）

### 1.1 解消したい従来ボトルネック

| 従来の課題 | Colab 内 `agy` 自律ループでの解消 |
|---|---|
| ローカル PC での Cycles 接写確認が遅く重い（PC 負荷・待機時間） | Colab の **T4 / L4 GPU（OptiX）直結** で 6〜8 アングル接写を数十秒で回転 |
| ローカル修正 → Drive 上げ → 人間が Colab 実行 → 回収 → 再修正の手動往復 | 同じ Colab ランタイム上で **修正 → 機械検査 → GPU 接写 → 視覚審査 → 4K ベイク** を一気通貫実行 |
| 途中の軽微な浮き・Z-fighting・文字反転のたびに人間の確認が必要 | 機械検査スクリプト＋独立監査サブエージェントによる構造化ルーブリックで自動検出・修正 |

### 1.2 全体アーキテクチャと責務分担

```mermaid
flowchart TB
  subgraph Human["人間（最初と最後のみ）"]
    H1["1. 基準リファレンス画像1枚・間取り・器具リスト承認"]
    H2["5. 実機ブラウザ確認（PC/スマホ）・公開承認"]
  end

  subgraph Colab["Google Colab ランタイム（T4 / L4 GPU + Blender 5.x + agy）"]
    C1["ブートストラップ実行（Driveマウント・Blender導入・作業展開）"]
    C2["Builder（親 agy）: build_*.py 構築・一括修正"]
    C3["機械自動検査: audit_scene.py（blocker = 0 ゲート）"]
    C4["固定カメラGPU接写: render_audit_views.py（OptiX・6〜8視点）"]
    C5["Auditor（独立サブエージェント）: 視覚ルーブリック厳格採点"]
    C6{"終了条件判定（合格 / 上限 / 停滞）"}
    C7["本番出力: 360°HDRI + export_web_baked.py（4K/2K・Draco GLB）+ audit_glb.py"]
    C8["Drive output/ へ ZIP + bake_done.json 出力 → ランタイム解放"]
  end

  subgraph Local["ローカル環境（既存回収フローそのまま）"]
    L1["gdrive + schedule で bake_done.json 自動検知 → ZIP回収・展開"]
    L2["Three.js ビューア組込・解説データ整備・PC(1280×900)/モバイル(390×844)検証"]
  end

  H1 --> C1 --> C2 --> C3
  C3 -- "blocker > 0（即修正）" --> C2
  C3 -- "blocker == 0" --> C4 --> C5 --> C6
  C6 -- "未達（上限内・改善あり）" --> C2
  C6 -- "上限到達 / 停滞（安全停止）" --> H1
  C6 -- "合格" --> C7 --> C8 --> L1 --> L2 --> H2
```

| 担当 | 責任範囲 | 実施しないこと（境界） |
|---|---|---|
| **人間** | ① 基準リファレンス画像 1 枚・間取り・器具リストの初期合意<br>② Colab ブートストラップ起動＆`agy` 開始（1 回）<br>③ 最終実機確認・公開判断 | ループ途中の細かな浮き・UV・照明の都度確認、ベイクごとの手動アップロード往復 |
| **Colab 内 `agy`（Builder + Auditor）** | ① Blender Python 構築・修正<br>② 機械検査＋固定カメラ接写＋独立視覚監査の自律ループ<br>③ 合格後の 360° HDRI・4K/2K ベイク・GLB 監査・ZIP／`bake_done.json` 出力 | Three.js アプリ本体の編集、GitHub Pages への直接反映、未承認の仕様大幅変更 |
| **ローカルエージェント** | ① `bake_done.json` 自動検知・ZIP 回収・`site/app15/` 展開<br>② Three.js ビューア統合・解説データ整備・両端末ブラウザ検証 | ローカル CPU での長時間 4K ベイク、重い多数接写の反復 |

---

## 2. Google Drive フォルダ構成と揮発対策

Colab ランタイム（`/content`）はアイドル切断や上限時間で揮発するため、**正本・証跡・途中状態はすべて Google Drive 側へ保存**し、重い `.blend` 処理とベイク I/O だけをローカル SSD（`/content/work_<room_id>/`）で実行する二層構成とする。

### 2.1 Drive ディレクトリ標準構造

既存の `colab_bake_4k.ipynb` の既定ルート `/content/drive/MyDrive/blender_bake` 配下に、部屋単位（`<room_id>`：例 `corridor`, `law_moot`, `psych_lab`）でフォルダを切る。

```text
/content/drive/MyDrive/blender_bake/<room_id>/
├── spec/                              # 【不変入力】最初に人間と確定して配置
│   ├── reference.png                  # 基準リファレンス画像（色味・密度・構図の正本）
│   ├── room_spec.json                 # 実寸(m)・壁構成・照明設計・ポリゴン予算・ループ上限設定
│   ├── equipment_list.json            # クリック対象プレフィックス一覧（INTERACTIVE_GROUPS 正本）
│   └── cameras.json                   # 監査用固定カメラ定義（全景2＋接写4〜6の座標・注視点・焦点距離）
│
├── textures/                          # 【素材入力】事前生成 or Colab Secrets 生成済みの AI PBR 等
│   ├── surfaces/                      # 床(2K)・天井(1.5K+)・4壁・一点もの天板・扉
│   ├── materials/                     # 主要素材別の専用 AI 実写 PBR（Albedo / Roughness / Normal）
│   ├── screens/                       # 液晶・操作パネル・計器文字盤（Mat_Screen_* 用）
│   └── papers/                        # ポスター・ホワイトボード・本・箱側面等の AI 実写スキャン
│
├── skill/                             # 【ルール正本】photoreal-3d-web-room のスナップショット
│   ├── SKILL.md
│   ├── references/
│   │   ├── modeling-and-textures.md
│   │   └── dual-uv-bake-and-web.md
│   └── templates/
│       ├── highpoly_modeling_helpers.py
│       └── export_web_baked.py
│
├── src/                               # 【作業コード】毎ループ Drive へ同期（切断時の再開資産）
│   ├── common.py                      # 部屋固有の定数・マテリアル生成・UVヘルパー連携
│   ├── build_room.py                  # 建築骨格（床・立体Tバー天井・4壁・窓・扉・配管）
│   ├── build_furniture.py             # 大型家具・収納・カウンター（BG_ 分離ルール遵守）
│   ├── build_hero_items.py            # クリック対象の主役器具・設備（1種1プレフィックス）
│   ├── build_realism_details.py       # 生活感・使用痕専用モジュール（BG_Detail_）
│   ├── build_all.py                   # 全体組立て → pack_all() 済み room_main.blend 保存
│   ├── audit_scene.py                 # 【新規】機械的ジオメトリ・ルール自動検査
│   ├── render_audit_views.py          # 【新規】固定カメラ GPU 接写レンダラー
│   ├── audit_glb.py                   # 【新規】ベイク後 GLB・ライトマップ最終監査
│   └── run_iteration.py               # 【新規】1ループ実行＋Drive同期ラッパー
│
├── runs/                              # 【イテレーション証跡】各ループの監査記録（上書きしない）
│   ├── iter_01/
│   │   ├── mech_audit.json            # 機械自動検査結果
│   │   ├── views/                     # 固定カメラ接写 PNG（01_overview_front.png 等）
│   │   ├── contact_sheet.png          # 全視点一覧（前回比較用）
│   │   ├── visual_audit.json          # 独立監査サブエージェントの採点結果
│   │   └── fix_plan.md                # 次ループへ向けた一括修正メモ
│   └── iter_02/ ...
│
├── checkpoints/                       # 【中間正本】直近の機械検査合格済み .blend 等
│   ├── room_main.blend                # pack_all() 済み正本（最新安定版）
│   └── room_env_360.hdr               # 部屋中央からの 360° パノラマ HDRI（1024×512・32bit）
│
├── state/                             # 【再開管理】セッション切断からの自動再開用
│   └── loop_state.json                # 現在イテレーション・連続停滞数・履歴・status
│
└── output/                            # 【既存 colab_bake_4k.ipynb 完全互換の最終成果物】
    ├── <room_id>_baked.glb
    ├── room_env_360.hdr
    ├── lightmaps/
    │   ├── 4k/lm_*.webp               # PC 用 4K ライトマップ（WebP q=90）
    │   └── 2k/lm_*.webp               # スマホ・タブレット用 2K（LANCZOS 半減）
    ├── glb_audit.json                 # ベイク後 GLB 自動監査結果
    ├── web_baked_assets.zip           # GLB + 4k/2k WebP + env_360.hdr 一括 ZIP
    └── bake_done.json                 # 完了マーカー（ローカル側 gdrive + schedule が自動検知）
```

### 2.2 ローカル SSD と Drive の同期ルール

- **作業コピー先**: `/content/work_<room_id>/` に `src/`, `textures/`, `spec/`, `blend/`, `web/` を展開して実行する。
- **Drive FUSE 直書き禁止領域**: `.blend` の保存・Cycles ベイク・OIDN 用 32bit EXR の読み書きは必ず `/content/work_<room_id>/` 上で行う（Drive マウント経由だと I/O 遅延や途中破損の原因になる）。
- **毎ループ末の同期**: `run_iteration.py` が 1 ループ完了時に `src/`・`runs/iter_NN/`・`state/loop_state.json`（および `blocker == 0` 時は `checkpoints/room_main.blend`）を Drive へコピー＋`fsync` する。
- **再開性**: セッション切断後に再起動した場合、`agy` は最初に `state/loop_state.json` と直近の `runs/iter_NN/visual_audit.json` を読み込み、`iter_{N+1}` からそのまま続行する。

---

## 3. スクリプト構成と入出力仕様

既存の `photoreal-3d-web-room` テンプレート（`highpoly_modeling_helpers.py` / `export_web_baked.py`）はそのまま活かし、自律ループを成立させるための **5 つのコンポーネント** を追加する。

### 3.1 `colab_agy_bootstrap.ipynb`（初回 1 回のみ実行する最小ノートブック）

人間がブラウザ 1 タブで開いて「すべてのセルを実行」するだけで、Colab 上に `agy` が自律稼働できる状態を整える。

1. **セル 1（GPU 確認・Drive マウント・作業ディレクトリ初期化）**
   - `nvidia-smi` で GPU（推奨：T4 16GB、大型時のみ L4 24GB）を確認。
   - `drive.mount('/content/drive')` を実行し、`ROOM_ID`・`DRIVE_ROOT` を設定。
   - `/content/work_<room_id>/` を作成し、Drive の `spec/`・`textures/`・`src/`・`skill/` をローカル SSD へコピー。
2. **セル 2（Blender 5.x Linux 版の自動導入）**
   - 既存 `colab_bake_4k.ipynb` セル 2 と同一ロジックで Blender 5.x（`BLENDER_SERIES = '5.3'` 優先、無ければ最新 5.x）およびヘッドレス Cycles / EEVEE Compositor(OIDN) に必要なシステムライブラリを導入。
3. **セル 3（任意：API キー確認・テクスチャ不足チェック）**
   - `spec/` と `textures/` の必須ファイル存在確認を実行。必要時のみ Colab Secrets の `GEMINI_API_KEY` 疎通を確認。
4. **起動ガイド出力**
   - 「コマンドパレット（`Ctrl+Shift+P`）→ Antigravity CLI、またはターミナルで `agy` を起動し、所定ブリーフを投入してください」と作業パス・再開状態（`loop_state.json`）を表示して終了。

### 3.2 `src/audit_scene.py`（機械的ジオメトリ・ルール自動検査）

**目的**: 視覚審査に回す前に、数値と構造で確定できるミスを 100% 自動検出して落とす（ハードゲート）。

- **実行方法**: `blender --background /content/work_<room_id>/blend/room_main.blend --python src/audit_scene.py -- --spec spec/room_spec.json --equip spec/equipment_list.json --out runs/iter_NN/mech_audit.json`
- **検査項目一覧**:

| カテゴリ | 検査内容 | 重大度 |
|---|---|---|
| **プレフィックス＆コレクション** | `equipment_list.json` の全クリック対象プレフィックスが 1 つ以上のメッシュに存在するか。背景・小物が `BG_` / `BG_Detail_` で分離されているか。`01_Architecture` 等のコレクション分類が `export_web_baked.py` の `_assign_lm_group()` と整合するか | `blocker` |
| **ポリゴン予算** | 評価後総ポリゴン数が `room_spec.json` の予算範囲内か（1 部屋 15 万〜35 万 / 2 部屋連結 40 万〜80 万の基準逸脱、単一メッシュの異常膨張を警告） | `warning` / 超過大は `blocker` |
| **接地・宙浮き・貫通** | 床置き・天板置き指定オブジェクトのワールド Z 最小値が基準面に対して許容範囲（例：`-3mm 〜 +4mm`）内か。クリック対象同士のバウンディングボックス過度貫通がないか | `blocker` |
| **Z-fighting 危険距離** | ポスター・ラベル・操作盤カード（平面カード系）が背面メッシュから `2.5mm` 未満になっていないか。曲面帯ラベルが本体外径と重なっていないか | `blocker` |
| **ライティング設定** | 天井エリアライトに `spread_deg >= 125°` のフラット設定が残っていないか。全エリアライトで `visible_camera == False` かつ `visible_transmission == False` か。カラーマネジメントが `AgX` / `AgX - High Contrast` か | `blocker` |
| **マテリアル 4 原則（静的）** | 大面積天板・床・壁に `uv_tile > 1` 相当の反復マッピングが残っていないか。`Mat_Screen_*` に画像テクスチャが接続されているか（単色発光板禁止）。ガラス系マテリアルに `ShaderNodeLightPath(Is Shadow Ray)` → `Transparent BSDF` が接続されているか | `blocker` |
| **形状品質（静的）** | 透明ガラス容器が単層閉鎖（非多様体／厚みゼロ）になっていないか。主要回転体の円周分割が極端に低くないか（意図的多角形 `<= 8` を除外）。箱側面テキスト用カードの裏面法線・UV 反転がないか | `warning` / ガラス単層は `blocker` |

- **出力スキーマ（`mech_audit.json`）**:
  ```json
  {
    "iteration": 2,
    "passed": false,
    "summary": { "blocker": 2, "warning": 1, "total_polys": 268400, "interactive_coverage": "22/22" },
    "issues": [
      {
        "severity": "blocker",
        "code": "Z_FIGHTING_RISK",
        "object": "BG_Detail_Poster_Safety",
        "detail": "背面壁との距離が 0.8mm（基準: 3.0〜5.0mm）",
        "suggested_fix": "壁法線方向へ +3.5mm オフセットする"
      }
    ]
  }
  ```

### 3.3 `src/render_audit_views.py`（固定カメラ GPU 接写レンダラー）

**目的**: 毎回同じ固定アングルで比較可能な画像を GPU（OptiX + OIDN）で高速生成する。

- **カメラ構成（`spec/cameras.json`・標準 6〜8 視点）**:
  1. `01_overview_front.png` — 全景（基準リファレンス画像と同一画角・焦点距離）
  2. `02_overview_back.png` — 全景・逆向き（360° 死角ゼロ・出入口ドア・背面壁の確認）
  3. `03_closeup_hero_a.png` — 主役家具・器具エリア接写①（天板 UV 継ぎ目・接地影・滑らかベベル）
  4. `04_closeup_hero_b.png` — 主役器具・ガラス容器接写②（中空肉厚ガラス・口縁リップ・回転体滑らかさ）
  5. `05_closeup_screens.png` — 液晶・操作パネル・文字入り箱接写（単色発光板禁止・埋没・鏡像反転チェック）
  6. `06_closeup_organic_details.png` — 有機造形（椅子・衣類・布）＆生活感小物（`BG_Detail_`）接写
  7. （2 部屋連結時）`07_room2_overview.png` / `08_room2_closeup.png`
- **高速かつ実用十分なレンダリング設定**:
  - 解像度: `1280×720`（文字・細部確認が必要な操作盤アングルのみ `1600×900` 可）
  - エンジン: `CYCLES`、`device = OPTIX`、`samples = 32〜48`、Blender 内蔵 OIDN デノイズ ON、`AgX - High Contrast`、`exposure = -0.18`
  - **1 枚あたり目安**: T4 GPU で約 4〜10 秒、全 6〜8 枚で **約 1 分前後**。
  - 追加出力: 全視点を 2×3 または 2×4 にまとめた `contact_sheet.png`（全体トーンと前回比較用）。

### 3.4 `src/audit_glb.py`（ベイク後 GLB・ライトマップ最終監査）

**目的**: これまでドキュメント手順として定義されていた GLB・ライトマップ監査（`SKILL.md` チェックリスト）を自動化し、ローカル回収前の品質保証を完結させる。

- **検査内容**:
  - GLB バイナリの JSON チャンクを解析（Python 標準ライブラリ `struct` + `json` で依存ゼロ）：
    - GLB ファイル容量（目標目安：1 部屋 3〜6 MB / 2 部屋連結 6〜10 MB）
    - 埋め込みテクスチャ枚数・圧縮形式（WebP 確認、不要 Normal/Roughness 残存検知）
    - `TEXCOORD_1`（UV2）付与率（ベイク対象メッシュ 100%）
    - `extras.lmGroup` / `extras.renderKind` 付与率（100%）
    - `equipment_list.json` の全クリック対象プレフィックスが GLB ノード名に 100% 一致・個別分離されているか（`obj.data.name` とノード名整合も確認）
  - ライトマップ WebP（`4k/`・`2k/`）の画素統計チェック：
    - 真っ黒面積比率（未ベイク／UV 破綻検知）、完全白飛び比率（露出破綻検知）、4K/2K の解像度一致

### 3.5 `src/run_iteration.py`（1 ループ実行＆Drive 同期ラッパー）

`agy` が 1 コマンドで安全に 1 イテレーションを回せるエントリポイント。

```bash
python3 src/run_iteration.py \
  --work-dir /content/work_<room_id> \
  --drive-dir /content/drive/MyDrive/blender_bake/<room_id> \
  --blender /content/blender/blender \
  --iteration 2
```

- **内部処理順**:
  1. `build_all.py` を実行し `/content/work_<room_id>/blend/room_main.blend`（`pack_all()` 済み）を生成
  2. `audit_scene.py` を実行し `runs/iter_NN/mech_audit.json` を生成
  3. `mech_audit.json` で `blocker == 0` なら `render_audit_views.py` を実行（`blocker > 0` ならレンダリングをスキップして即修正へ戻す＝GPU 時間節約）
  4. `src/`・`runs/iter_NN/`・（`blocker == 0` 時は `checkpoints/room_main.blend`）を Drive へ同期
  5. `state/loop_state.json` を更新し、標準出力へ要約（`blocker` 数・レンダリング画像パス一覧）を返す

---

## 4. 自律改善ループの制御設計と終了条件

### 4.1 甘い自己採点を防ぐ「Builder / Auditor 分離」

同一コンテキストの AI に「自分で作って自分で採点」させると、直前の修正努力に引きずられて甘く合格判定しやすい（偽陽性）。Colab 内 `agy` では以下の 2 役を分離する。

- **Builder（親 `agy`）**:
  - `src/build_*.py` の作成・編集、`run_iteration.py` の実行、機械検査の解消、Auditor の指摘を**バッチ一括修正**する役割。
  - 合格判定後は `room_env_360.hdr` 生成 → `export_web_baked.py --mode prod --device optix` → `audit_glb.py` → ZIP ＆ `bake_done.json` 書き出しまでを実行する。
- **Auditor（独立サブエージェント・毎ループ新規起動）**:
  - 過去の修正経緯を一切持たず、以下の入力だけで厳格判定を行う：
    1. `spec/reference.png`（基準リファレンス画像）
    2. `runs/iter_NN/views/*.png`（全 6〜8 枚の接写画像）
    3. `runs/iter_NN/mech_audit.json`（機械検査サマリー）
    4. 下記の 10 項目ルーブリック定義
  - 出力は必ず厳密な JSON（`runs/iter_NN/visual_audit.json`）とし、**各項目に `status`（`pass` / `minor` / `blocker`）・該当画像名・具体的座標/部位・修正指示**を書かせる。

### 4.2 視覚監査ルーブリック（10 項目）

`photoreal-3d-web-room` の必須ゲート（`SKILL.md` / `modeling-and-textures.md`）と 1 対 1 で対応させる。

| # | 審査項目 | `blocker` 判定基準（1 つでも該当すれば不合格） |
|---|---|---|
| 1 | **大面積 UV・継ぎ目** | 床・天井・4 壁・主役天板にタイル格子状のつなぎ目や明らかな伸縮歪みがある |
| 2 | **主要素材の専用 PBR 質感** | 家具・扉・木部・革・布・機器筐体が単色ベタ塗りやプラスチッキーに見える |
| 3 | **ポリゴン滑らかさ** | 回転体・球体・ボトル・コード/ホースに切子状の角・カクつき・針金折れが見える |
| 4 | **中空ガラス表現** | ガラス容器が中実の塊として異常屈折している、または影が真っ黒に濁っている |
| 5 | **有機形状（脱・積み木）** | 椅子クッション・衣類・布・保護具などが直方体と円柱の積み木に見える |
| 6 | **表示面・文字の鮮明さ** | 液晶・操作盤が単色発光板のまま、文字が埋没/白飛び/左右反転している |
| 7 | **配置整合・Z-fighting** | 明らかな宙浮き・貫通・面のチラつき（Z-fighting）が視認できる |
| 8 | **立体的な明暗ライティング** | 室内がフラットに白く照らされ、棚下・机下・壁際の接地影（AO）が消えている |
| 9 | **生活感・360° 完結性** | 展示物のみでショールーム的に均質すぎる、または背面壁・天井に未作り込みの死角がある |
| 10 | **基準リファレンス一致** | `reference.png` と比べて空間の時代感・色調・実在感（日本の大学の「盛らないリアルさ」）が大きく乖離している |

### 4.3 厳格な終了条件（4 つの停止ゲート）

無限ループ・甘い早期終了・コスト暴走を防ぐため、以下の 4 ケースで終了判定を厳密に制御する。

| 停止ケース | 発火条件 | 次の自動アクション | `loop_state.json` の `status` |
|---|---|---|---|
| **Case A：正常合格** | `mech_audit.blocker == 0` **かつ** `visual_audit.blocker == 0` **かつ** `visual_audit.minor <= 2` | 直ちに本番工程へ移行（`room_env_360.hdr` 撮影 → `export_web_baked.py --mode prod --device optix` → `audit_glb.py` 全合格確認 → ZIP & `bake_done.json` 書き出し → ランタイム解放） | `"completed"` |
| **Case B：最大ループ到達** | `iteration >= MAX_ITERATIONS`（既定：`6`＝初回構築＋改善 5 回） | 本番 4K ベイクへは進まず安全停止。全イテレーションのスコア推移と最良イテレーション番号、残課題を `runs/final_report.md` へ出力し人間へ報告 | `"needs_human_review"` |
| **Case C：連続停滞（頭打ち）** | 2 回連続で `blocker` 総数が減少しない、または同一項目・同一部位の `blocker` が 2 回連続で未解消 | 堂々巡りとみなしてループ中断。該当部位の接写画像パスと技術的詰まり原因（素材不足・構造制約等）を報告 | `"stalled"` |
| **Case D：外部制約・残時間安全停止** | 必須テクスチャ欠損で代替不可、またはセッション稼働時間が安全しきい値（例：無料/通常運用で 90 分、Pro 長時間でも上限前）に到達 | 最新の `src/`・`checkpoints/room_main.blend`・`runs/`・`loop_state.json` を Drive へ確実に退避してから停止（次セッションで `iter_{N+1}` から即再開可能） | `"paused"` |

> **バッチ修正原則（ループ節約ルール）**:
> Builder は 1 回の修正で指摘 1 個だけを直して再レンダリングしてはならない。**そのイテレーションで出た `blocker` 全件（および低コストで同時修正できる `minor`）をまとめて修正してから 1 回だけ `run_iteration.py` を回す**ことで、GPU 稼働時間と AI クォータ消費を最小化する。

### 4.4 `state/loop_state.json` スキーマ

```json
{
  "room_id": "law_moot",
  "status": "running",
  "current_iteration": 3,
  "max_iterations": 6,
  "best_iteration": 2,
  "stagnation_count": 0,
  "gpu_name": "Tesla T4",
  "history": [
    { "iter": 1, "mech_blocker": 3, "visual_blocker": null, "visual_minor": null, "note": "機械検査で停止・即修正" },
    { "iter": 2, "mech_blocker": 0, "visual_blocker": 2, "visual_minor": 3, "note": "天板UV継ぎ目・椅子積み木感を指摘" }
  ],
  "updated_at_utc": "2026-12-06T01:23:45Z"
}
```

---

## 5. GPU コスト・クォータ最適化と運用ガードレール

1. **GPU は T4 を標準にする（L4 は必要時のみ）**
   - Colab の GPU 計算ユニット（CU）と Gemini / Antigravity の AI クォータは**別管理**であり、AI が思考・コード編集している間も Colab GPU は稼働し続ける。
   - **T4 GPU（16GB VRAM・OptiX 対応）** は L4 の約 1/3 の CU 消費で、接写 6〜8 枚なら約 1 分・本番 4K ベイクも画質 100% 同一で完走できるため、自律ループ用途のコスト効率が最も高い。
2. **ベイク後 GLB 出力は既存 `bake_done.json` 契約を厳守する**
   - `output/bake_done.json` に `status`, `finished_at_utc`, `gpu_name`, `blend_name`, `bake_mode`, `elapsed_sec`, `glb_name`, `glb_bytes`, `zip_name`, `zip_bytes`, `lightmaps_hi`, `lightmaps_2k` を flush＋fsync で書き出す（`colab_bake_4k.ipynb` セル 4 と完全互換）。
   - これにより、ローカル側の既存回収手順（`gdrive readonly ls`＋`schedule` 2〜3 分監視→ZIP 自動回収→展開）を変更なしでそのまま利用できる。
3. **完了時・異常停止時のランタイム確実自動解放（必須ルール・既定 ON）**
   - 知らぬ間の計算ユニット（CU）消費を防ぐため、**すべての Colab 実行ノートブック（`colab_agy_bootstrap.ipynb` セル 4・`colab_bake_4k.ipynb` セル 5）および `run_final_bake.py` は `AUTO_UNASSIGN = True`（`--auto-unassign`）を既定 ON** にする（デバッグで残したい場合のみ明示的に `False` / `--no-auto-unassign` を指定）。
   - **Drive FUSE 同期猶予（データ欠損防止）**: `bake_done.json`（または失敗時の `output/bake_error.log`・安全停止時の `runs/final_report.md` / `state/loop_state.json`）を `flush + fsync` 書き出しした直後に切るとクラウド反映が途切れる恐れがあるため、**必ず `os.sync()` ＋ 20 秒待機（`UNASSIGN_WAIT_SEC = 20`）を挟んでから `google.colab.runtime.unassign()` を実行する**。
   - **例外失敗・安全停止（Case B〜D）でも確実に切断**: `try ... except ... finally:` でエラーログを Drive の `output/bake_error.log` へ退避したあとに `finally:` で自動切断を必ず走らせ、エラー放置による CU 垂れ流しを防ぐ。
   - **仕上げベイクはノートブックセルから実行推奨**: ターミナル経由より Colab カーネルセル内からの `google.colab.runtime.unassign()` が最も確実にランタイムを削除できるため、再ベイクや仕上げ工程は `colab_agy_bootstrap.ipynb` セル 4 経由での自動実行を標準とする。
4. **AI テクスチャ（Stage 2）の事前準備を推奨**
   - ループ途中で画像生成の成否に振り回されないよう、`textures/`（床・天井・4 壁・一点もの天板・主要素材 PBR・液晶画面・紙類）は最初に一括生成して Drive に配置しておくのを基本とする。ループ中に追加テクスチャが必須になった場合のみ、Colab Secrets の `GEMINI_API_KEY` を利用する。
5. **ブラウザ運用の注意**
   - 既存ガイドライン同様、Colab ノートブックは **通常ブラウザ 1 タブのみ** で開き（IDE 内蔵ブラウザや複数タブ同時開きは自動保存競合・認証詰まりの原因になるため避ける）、セッション中の Drive マウント安定性を確保する。
6. **実戦（模擬法廷 `law_moot`）から得たベイク品質・ビューア・運用の必須ガードレール**
   - **UV2 展開は必ず `smart_project(..., correct_aspect=False)`**: `correct_aspect=True` だと非正方形 Albedo（例：`2048×256`）の比率が 1:1 ライトマップ UV2 へ掛かり、アイランドが 1 テクセル幅の線に潰れて黒抜け＆縦縞の原因になる。
   - **`_weight_uv2_islands()` の `room_bounds` は必ず「室内空間」基準**: `OutsideSky` や廊下前室まで含んだ全体 AABB や旧部屋の固定座標を使わず、`spec/room_spec.json` 等の室内実寸から算出する。また `pack_islands` は安定した標準モード（`rotate=True, scale=True, margin=0.003`、`CONCAVE` 不使用）を使う。
   - **有孔ボード等の細密格子テクスチャは正方形＋プリフィルタ必須**: 硬い高周波ドット格子や不自然な等間隔目地帯は WebGL ミップマップで強いモアレを起こすため、正方形解像度（2048×2048）・16px 以上のピッチ・アンチエイリアス＋軽いガウスぼかし・控えめなコントラスト・低バンプ（`<= 0.03`）で制作し、Web 側でも `anisotropy` を適用する。
   - **木工什器の 0mm 共平面（Z-fighting）禁止**: 前面板と側面板・天板の角接合部など同一平面になりやすい箇所は 2〜3mm 明確にオフセット／内寸収容する。
   - **半艶木目・黒革など艶が主役の部屋**: `MeshBasicMaterial` 一律では質感が平面的になるため、`MeshStandardMaterial`＋`applySpecularOnlyIBL()`（Three.js r170 では `iblIrradiance += getIBLIrradiance( geometryNormal );` を無効化して拡散の二重加算を防止）＋`LM_MAX_VALUE = 4.5` を用いる。
   - **点在する同種設備の独立選択**: 六法全書・ネームプレート・卓上マイク・椅子・ベンチ・壁パネルなど同一プレフィックスで離れた複数箇所に点在するアイテムは、GLB のノード結合（低ドローコール）を維持したまま Three.js ビューア側で連結成分＋近接 AABB クラスタリングを行い、クリックした 1 個体だけを縁取り・カメラフォーカスする。
   - **Colab セル 4 投入前の CLI 引数突き合わせ＆旧エラーログ清掃**: セル 4 から呼ぶ全スクリプト（`generate_textures.py` / `build_all.py` / `run_final_bake.py`）の必須引数（`--project-root` 等）を必ず事前に突き合わせ、セル冒頭で前回の `output/bake_error.log` を削除してから実行する（古いエラーとの混同防止）。
7. **実戦（考古学実習室 `arch_lab`・WSL2＋`google-colab-cli` 開通）から得たコンソール完結運用＆画質ガードレール**
   - **WSL2（Ubuntu）＋Google 公式 `google-colab-cli` による完全コンソール完結パイプライン（新標準）**:
     - ブラウザ 1 タブ＋Google Drive 手動往復に代わり、WSL2（`Ubuntu`・`uv`・`google-colab-cli`・ヘッドレス用 `keyrings.alt` の `PlaintextKeyring`）から **`colab new -s <name> --gpu T4` → `colab upload` → `colab exec -s <name> --timeout 1800 -f <script.py>` → `colab ls` → `colab download` → `colab stop -s <name>`** でローカル端末から完全自動完結する。
     - `colab exec` は位置引数ではなく **`-f <file>`** でスクリプトを実行し、PowerShell 5.1 → WSL 間のスクリプト転送は Python `subprocess.run(..., input=utf8_lf)` 経由で BOM・CRLF・日本語文字化けを完全に防ぐ。`tar` パッケージには必ず `skill/`（`highpoly_modeling_helpers.py` 等）を同梱する。
     - **10 分シェル上限の安全突破（2 段分割＋リモートデタッチ起動）**: 4K 本番ベイク（T4 OptiX 全 4 枚・約 20 分・消費約 `0.49 CU`）は、Step 3-A（約 1.5 分：Blender 5.3 導入＋ビルド＋360° HDRI）と Step 3-B（4K/2K ベイク＋WebP＋監査＋ZIP）へ分割し、Step 3-B はリモート側で `subprocess.Popen(..., start_new_session=True)` によりデタッチ起動＋原子的 `os.replace(tar_tmp, tar_path)` で完了アーカイブを書き出す。ローカル側は 15 分タイマー後に `colab ls` で完了アーカイブを検知→即 `colab download`→即 `colab stop` を実行し、終了後に必ず **`colab sessions` と `colab usage` で `Active assignments: 0`** を確認する。
   - **明るい白壁・白床の空間における「過剰 PBR × 無遮蔽 HDRI による暗部白浮き」防止**:
     - 暗い木目空間（模擬法廷）と異なり、白壁・白床の明るい実習室で大型家具・収蔵棚・ラック・床まで広範囲に `MeshStandardMaterial`（PBR）化すると、遮蔽のない明るい 360° HDRI が棚奥・机下へ加算されて暗部 `p5` が約 3 倍白浮きし（実測 `0.147 → 0.433`）、全体が白くてのっぺりする。
     - 対策：明るい空間では木製家具・棚・ラック・床・コンテナ等の不透明面は **`MeshBasicMaterial`（Cycles ライトマップ 100% 忠実再現）** を標準とし、PBR は最小限の光沢素材（金属・ガラス・黒曜石・レンズ等）に限定する。さらにヘッドレス検証で **Cycles 元絵 vs WebGL 画面の輝度統計（`mean / std / p5 / p50 / p95`）を比較**し、白浮き・露出過多を数値検知する。
   - **金属の glTF `roughnessMap` チョーク化バグ根治＆本物ステンレス表現**:
     - Blender 5.x の glTF 出力は `ShaderNodeMapRange → Roughness` を変換できず、元の高輝度ニュートラル画像（約 `0.88`）をそのまま `metallicRoughnessTexture` に出力してステンレス等がつや消し白チョーク化する（`glb_audit.json` の `LEFTOVER_ROUGHNESS_MAP`）。
     - 対策：Blender 側は `metallic >= 0.30` の金属マテリアルでは `Roughness` にノードを繋がず `default_value`（`0.22〜0.26`）を直接設定し不要な `Normal` バンプも外す。Three.js 側はクリーンな `MeshStandardMaterial`（`roughnessMap = null`）を組み、**ライトマップ連動 IBL 遮蔽（`applyLightMapOccludedMetalIBL`：`radiance` へライトマップ輝度由来の遮蔽係数を乗算）** で槽内の深い暗がりと縁・水栓の鋭い銀ハイライトを両立させる。
   - **全構造部材 × 全小物の「3D AABB 衝突ゼロ検査」＆「片面シート法線 `+Z` 強制」**:
     - 棚板・踏み板・天板へのコンテナ・段ボール箱・包みの貫通や横重なり（接写だけでは見落としやすい）を防ぐため、ビルド直後に構造部材 × 全小物の 3D AABB 交差スキャンを実行し **衝突 0 件** をハードゲートとする。
     - 机上平置き図面などの片面オープンメッシュは `bmesh.ops.recalc_face_normals()` で法線が `-Z` 下向きに反転して黒ベイクになるため、面法線 `normal.z > 0` のチェック＆反転補正を必須化する。
   - **ステンレスシンク等は分割箱禁止・一体成型（連続トポロジー）にする**:
     - シンク天板・槽・バックガードを複数の `create_box` で並べると境界のベベル溝と UV 分割線が継ぎ目として目立つ。1 枚の連続押し出し／くり抜き＋丸角 R フィレットの一体成型メッシュ（連続ヘアライン UV＋滑らかな AO）で造形する。

---

## 6. Colab 内 `agy` 投入用ブリーフ（標準テンプレート）

`colab_agy_bootstrap.ipynb` 完了後、Colab 内の `agy` へ投入する指示文の標準形。

```text
作業対象: /content/work_<room_id>（Drive 同期先: /content/drive/MyDrive/blender_bake/<room_id>）

手順:
1. skill/SKILL.md、skill/references/modeling-and-textures.md、skill/references/dual-uv-bake-and-web.md、および spec/ 配下の全ファイルと state/loop_state.json を確認せよ。
2. state/loop_state.json の続きのイテレーションから、最大 MAX_ITERATIONS=6 まで以下を自律実行せよ：
   a. src/build_*.py を作成・修正し（指摘事項は毎回まとめて一括修正）、python3 src/run_iteration.py を実行する。
   b. mech_audit.json に blocker があれば、視覚審査へ進まず即修正して同イテレーションを再実行する。
   c. mech_audit.json が blocker=0 になったら、新規の独立サブエージェント（Auditor）を起動し、spec/reference.png と runs/iter_NN/views/*.png のみを渡して 10 項目ルーブリックで厳格採点させ、runs/iter_NN/visual_audit.json を保存する。
   d. 終了条件に従う：
      - 合格（mech blocker=0 かつ visual blocker=0 かつ minor<=2）→ 360° HDRI 生成 → export_web_baked.py (--mode prod --device optix) → audit_glb.py → output/ へ ZIP・glb_audit.json・bake_done.json 出力 → 完了報告。
      - 上限到達・2回連続停滞・必須素材欠損 → Drive 同期後に安全停止し、runs/final_report.md に現状と最良イテレーションをまとめて報告。
```

---

## 7. 段階的導入・パイロット検証プラン

いきなり大型の 2 部屋連結（80 種クラス）で運用せず、以下の 3 段階で小さく検証してから `photoreal-3d-web-room` スキルへ正式統合する。

1. **Step 1：共通ツール一式の実装（ローカル → Drive 配置）**
   - `audit_scene.py`・`render_audit_views.py`・`audit_glb.py`・`run_iteration.py`・`colab_agy_bootstrap.ipynb` の汎用テンプレートを作成する。
2. **Step 2：既知欠陥によるミニ検証（所要目安：20〜30 分・T4 GPU）**
   - 既存ルーム（例：402 号室 分子生物学研究室）の複製に意図的な欠陥 3 種（家具の 2cm 宙浮き・ポスターの Z-fighting・操作盤の単色発光板化）を仕込み、Colab 内 `agy` が **機械検査＋独立視覚監査で 3 種すべてを検出 → 1〜2 ループで自動修正 → 正常合格判定** できることを実証する。
3. **Step 3：新規ルーム実戦投入＆スキル還流**
   - [app15-将来構想・バーチャル大学設計書.md](./app15-将来構想・バーチャル大学設計書.md) の **Phase B「共通廊下」** または **3 部屋目（模擬法廷／心理学実験室など）** で本ループを実戦投入し、消費 CU・所要時間・実測品質を記録した上で `photoreal-3d-web-room` スキルの標準手順へ反映する。
