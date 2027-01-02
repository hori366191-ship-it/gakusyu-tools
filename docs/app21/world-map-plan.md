# app21 世界地図パズル＆世界の国図鑑 拡張・全国47強調 実装設計書

- **作成日**: `2027-01-03`
- **ステータス**: Phase 6 高精細化（Natural Earth `10m` 全面原典化＋`512×512` 標高ハイトマップ）＆全画面解除 UI 統合ビルド・全自動テスト・PC/モバイル全 6 州視覚検証 完了（単一 HTML `2,509,799 bytes`）
- **対象**: `site-src/app21/`（Blood 3D コア・WASM・世界地図 3D データ生成パイプライン・Web UI）→ 単一 HTML `site/app21/index.html`、`site/index.html`、`site/credits.html`、`scripts/tests/app21-*.test.cjs`

---

## 1. 目的と確定要件

1. **日本コースタブ改称 ＆『全国 47 都道府県』コースの強調表示**
   - コース選択シートの既存「コース」タブを **`日本コース`** に改称する。
   - 日本コース内の総仕上げである **`全国 47 都道府県`** カード（`.is-wide.is-featured`）に、真鍮ゴールド二重装飾枠・暖色グラデーション背景・真鍮コンパス紋章アイコン・一段大きいタイトル文字（`15.5px`）を適用し、冗長な説明文を足さずレイアウトと質感で「最終目標の本丸」であることを示す。
2. **4 タブ構成の新設（PC 1 行 4 列 ／ モバイル `2×2` グリッド）**
   - シート上部タブを **`日本コース` ／ `都道府県図鑑` ／ `世界コース` ／ `世界の国図鑑`** の 4 タブ構成にする。
   - デスクトップ・タブレット幅（`> 600px`）では 1 行 4 タブ並列、モバイル幅（`<= 600px`、`390×844` 含む）では横はみ出し `0px`・全タブ常時視認のため `2列 × 2段` の均等グリッド（上段：`日本コース`・`都道府県図鑑` ／ 下段：`世界コース`・`世界の国図鑑`）とする。
3. **世界地図パズル：中学地理「6 州」別の地域ボード構成（全 197 カ国・地域完全網羅）**
   - 国連加盟 **193 カ国** ＋ **バチカン・パレスチナ・コソボ・台湾** の **全 197 カ国・地域** を 6 枚の独立木製ボード（アジア州 48 / ヨーロッパ州 46 / アフリカ州 54 / 北アメリカ州 23 / 南アメリカ州 12 / オセアニア州 14）に分割して収録する。
   - 各州ボードはその州の中心に合わせた **ランベルト正積方位図法** で投影し、高緯度の面積歪みを排した本物の国の形・面積比を実現する。
   - **極小国・小島嶼国の 3D 造形（全 197 カ国フルパズル対応）**：
     - 太平洋・カリブ海・インド洋・大西洋の小島嶼国（フィジー・ツバル・モルディブ・カーボベルデ等）は、指で摘まめる **「浅瀬リーフ台座つきの島ピース（`piece_kind = 1`）」** として造形する（重なり防止済みの滑らかな海域プレート外周を持ち、上面に島影隆起／刻印を備える）。
     - 大陸内・密集域の極小国（欧州 6 極小国：バチカン・モナコ・サンマリノ・リヒテンシュタイン・アンドラ・マルタ、アジア：シンガポール・バーレーン、北米：東カリブ小アンティル 7 島嶼国）は、盤面海余白の **「真鍮枠の拡大インセット（`piece_kind = 2`、本土実位置への真鍮マーカーピン付き）」** に本物の国の輪郭を拡大配置する。
   - **外周ガイド彫刻大陸（非可動）**：
     - 盤面範囲内に映る隣接地域の陸地（例：欧州ボードから見える北アフリカ・アナトリア、アジアボード北側のシベリア、北米ボードから見えるグリーンランド・南米北端、南米の仏領ギアナ等）は海に沈めず、一段低いマット木彫の非可動ガイド大陸として盤面に一体造形する。
4. **世界コース粒度（サブ地域コース ＋ ★州全域強調コース）**
   - 広い州は 10〜22 カ国前後のサブ地域コースから段階練習でき、各州の総仕上げとして **`★ ○○州 全域`** を `.is-featured` 強調カードで配置する（全 16 固定コース ＋ 世界の苦手ピックアップ ＋ 世界図鑑観察）。
5. **出題モード・木肌スタイル・世界の国図鑑**
   - 出題ヒントモード 3 種：世界タブ選択時はセグメント表記を **`国名` ／ `形のみ` ／ `首都・特色`** に連動切替する（内部キー `name` / `silhouette` / `reverse` 共通）。
   - 木肌スタイル 2 種：**`無垢寄木`**（隣接 5 樹種彩色）／ **`地形レリーフ`**（地域別 `256×256` 標高ハイトマップからの GPU 木彫レリーフベイク）。
   - **世界の国図鑑タブ**：上部に **6 州フィルタピル**（`すべて` / `アジア` / `ヨーロッパ` / `アフリカ` / `北アメリカ` / `南アメリカ` / `オセアニア`）を配置し、国チップタップで該当州ボードの図鑑モードへ切り替え・3D カメラパン・ピースハイライト浮上・和紙調カルテ（国名・ふりがな・州/地域バッジ・首都・地形/気候タグ・産業/文化/歴史の特色タグ・隣接国ジャンプ・定着度）を表示する。※Windows で文字化けする Unicode 国旗絵文字は使用しない。
6. **進捗データの完全後方互換**
   - `gakusyu-app21-progress-v1` を `schemaVersion: 3` へ無損失マイグレーションし、既存の日本コース記録・都道府県定着度を 100% 保持したまま、`worldCourses` および `countries` 記録を追加する（`?shared=1` 時のストレージ遮断も維持）。

---

## 2. 6 州ボードとコース編成マスタ

### 2.1 ボード ID 一覧

| `boardNum` | `boardId` | 日本語名 | ピース数 | 投影中心 `(lon0, lat0)` 目安 | 真鍮拡大インセット対象 |
|---:|---|---|---:|---|---|
| `0` | `japan` | 日本 | `47` | 既存内蔵データ維持 | 沖縄県（既存 1 枠） |
| `1` | `asia` | アジア州 | `48` | `(86°E, 24°N)` | シンガポール、バーレーン |
| `2` | `europe` | ヨーロッパ州 | `46` | `(16°E, 51°N)` ※東端ウラル〜西シベリアフレーミング | バチカン、モナコ、サンマリノ、リヒテンシュタイン、アンドラ、マルタ |
| `3` | `africa` | アフリカ州 | `54` | `(18°E, 2°N)` | なし（島嶼 5 国は実海域に浅瀬リーフ台座配置） |
| `4` | `north_america` | 北アメリカ州 | `23` | `(-96°W, 36°N)` | 東カリブ 7 国（セントクリストファー・ネイビス、アンティグア・バーブーダ、ドミニカ国、セントルシア、セントビンセント、グレナダ、バルバドス） |
| `5` | `south_america` | 南アメリカ州 | `12` | `(-60°W, -18°S)` | なし |
| `6` | `oceania` | オセアニア州 | `14` | `(154°E, -16°S)` | なし（太平洋島嶼 11 国は浅瀬リーフ台座配置） |

- **世界収録国合計**: `48 + 46 + 54 + 23 + 12 + 14 = 197` カ国・地域（国連全 193 カ国 ＋ バチカン `VAT`・パレスチナ `PSE`・コソボ `XKX`・台湾 `TWN`）。※ロシア `RUS` とキプロス `CYP` はヨーロッパ州、コーカサス 3 国（`GEO`, `ARM`, `AZE`）はアジア州（西アジア）に所属。

### 2.2 世界コース ID 一覧（Web UI ＆ `world_cards.json` 共通）

各ボード内での WASM `course_id` は `subcourseIndex`（`0..2`）、州全域は **`6`（`COURSE_ALL`）**、図鑑観察は **`7`（`COURSE_ATLAS`）**、苦手ピックアップは `app_start_custom_mask` を使用する。

| 世界コース ID (`id`) | `boardId` | WASM `wasmCourseId` | 表示名 | 国数 | 強調 (`.is-featured`) |
|---|---|---|---|---:|---|
| `w_asia_east_se` | `asia` | `0` | 東・東南アジア | 17 | — |
| `w_asia_south_central` | `asia` | `1` | 南・中央アジア | 13 | — |
| `w_asia_west` | `asia` | `2` | 西アジア | 18 | — |
| `w_asia_all` | `asia` | `6` | アジア州 全域 | 48 | **★ 強調（2列ワイド）** |
| `w_eur_west_north` | `europe` | `0` | 西・北ヨーロッパ | 16 | — |
| `w_eur_south` | `europe` | `1` | 南ヨーロッパ | 18 | — |
| `w_eur_east` | `europe` | `2` | 東ヨーロッパ・ロシア | 12 | — |
| `w_eur_all` | `europe` | `6` | ヨーロッパ州 全域 | 46 | **★ 強調（2列ワイド）** |
| `w_afr_north_west` | `africa` | `0` | 北・西アフリカ | 22 | — |
| `w_afr_central_east` | `africa` | `1` | 中部・東アフリカ | 18 | — |
| `w_afr_south_indian` | `africa` | `2` | 南部アフリカ・インド洋 | 14 | — |
| `w_afr_all` | `africa` | `6` | アフリカ州 全域 | 54 | **★ 強調（2列ワイド）** |
| `w_nam_mainland` | `north_america` | `0` | 北米・中央アメリカ大陸 | 10 | — |
| `w_nam_caribbean` | `north_america` | `1` | カリブ海諸国 | 13 | — |
| `w_nam_all` | `north_america` | `6` | 北アメリカ州 全域 | 23 | **★ 強調（2列ワイド）** |
| `w_sam_all` | `south_america` | `6` | 南アメリカ州 全域 | 12 | **★ 強調** |
| `w_oce_all` | `oceania` | `6` | オセアニア州 全域 | 14 | **★ 強調** |
| `w_weak_custom` | (動的選択) | custom mask | 世界の苦手ピックアップ | 最大 12 | — |
| `w_atlas_view` | (現在州 or `europe`) | `7` | 世界の国図鑑・観察 | 州全域 | — |

---

## 3. モジュール間インターフェース契約（厳密仕様）

### 3.1 `WBD1` バイナリフォーマット（リトルエンディアン・4 バイトアライン）

Python 生成器（`build_world_3d_data.py`）が出力し、JS 側で `DecompressionStream('gzip')` 展開後に WASM `app_commit_board_upload` へ渡すバイナリ仕様。

#### (A) ヘッダ：先頭 `24 words = 96 bytes`
| Word | 型 | 名前 | 内容 |
|---:|---|---|---|
| `0` | `u32` | `magic` | `0x31444257`（ASCII `"WBD1"` リトルエンディアン） |
| `1` | `u32` | `board_num` | `1..=6`（`1`=asia, `2`=europe, `3`=africa, `4`=north_america, `5`=south_america, `6`=oceania） |
| `2` | `u32` | `num_pieces` | `1..=64`（このボードの可動ピース数 `P`） |
| `3` | `u32` | `num_subcourses` | `1..=6`（サブコース数） |
| `4` | `u32` | `num_verts` | ピース共有頂点数 `V`（上限目安 `<= 16384`） |
| `5` | `u32` | `num_tri_indices` | ピース三角形頂点インデックス総数 `TI`（`3` の倍数、上限目安 `<= 65536`） |
| `6` | `u32` | `num_rings` | ピース外周リング総数 `R`（上限目安 `<= 1024`） |
| `7` | `u32` | `num_ring_verts` | ピース外周リング頂点列の総要素数 `RV`（上限目安 `<= 24576`） |
| `8` | `u32` | `num_bg_verts` | 外周ガイド彫刻大陸の頂点数 `BV`（`0..=8192`） |
| `9` | `u32` | `num_bg_tri_indices` | 外周ガイド彫刻大陸の三角形インデックス総数 `BTI`（`3` の倍数、`0..=32768`） |
| `10` | `u32` | `num_bg_rings` | 外周ガイド彫刻大陸の外周・境界リング数 `BR`（`0..=512`） |
| `11` | `u32` | `num_bg_ring_verts` | 外周ガイド彫刻大陸のリング頂点列総数 `BRV`（`0..=16384`） |
| `12` | `u32` | `num_insets` | 真鍮インセット枠の数 `I`（`0..=16`） |
| `13` | `u32` | `heightmap_size` | `256`（末尾に `256 * 256 = 65536 bytes` の R8 標高データが付属。`0` の場合はハイトマップなし） |
| `14` | `f32` | `board_min_x` | 盤面主要領域の最小 X（目安 `-10.0`〜`-11.0`） |
| `15` | `f32` | `board_min_z` | 盤面主要領域の最小 Z（目安 `-8.8`〜`-9.5`） |
| `16` | `f32` | `board_max_x` | 盤面主要領域の最大 X（目安 `+8.5`〜`+11.0`） |
| `17` | `f32` | `board_max_z` | 盤面主要領域の最大 Z（目安 `+8.8`〜`+9.5`） |
| `18` | `f32` | `sdf_min_x` | 海岸線 JFA SDF 正方形領域の最小 X（例 `-12.5`） |
| `19` | `f32` | `sdf_min_z` | 海岸線 JFA SDF 正方形領域の最小 Z（例 `-12.5`） |
| `20` | `f32` | `sdf_span` | 海岸線 JFA SDF 正方形の一辺ワールド長（例 `25.0`） |
| `21` | `f32` | `compass_x` | 海面コンパスローズ中心 X（陸地と重ならない海域座標） |
| `22` | `f32` | `compass_z` | 海面コンパスローズ中心 Z |
| `23` | `u32` | `flags` | 予約フラグ（通常 `0`） |

#### (B) ペイロード順序（ヘッダ直後・すべて隙間なし 4-byte 単位で連続配置）
1. **Pieces Table**: `num_pieces * 18 words`（1 ピース = 72 bytes、index `0..num_pieces` が `code = index + 1` に対応）
   - `w[0]` `u32`: `region_id` (`0..15`)
   - `w[1]` `u32`: `subcourse_id` (`0..num_subcourses`)
   - `w[2]` `u32`: `wood_id` (`0..4`、5 樹種 ID)
   - `w[3]` `u32`: `piece_kind` (`0` = 通常陸地ピース, `1` = 浅瀬リーフ台座つき島ピース, `2` = 真鍮インセット内拡大ピース)
   - `w[4]` `f32`: `center_x`
   - `w[5]` `f32`: `center_z`
   - `w[6]` `f32`: `min_x`
   - `w[7]` `f32`: `min_z`
   - `w[8]` `f32`: `max_x`
   - `w[9]` `f32`: `max_z`
   - `w[10]` `f32`: `tray_scale`
   - `w[11]` `f32`: `area`
   - `w[12]` `u32`: `tri_start`（※現行 `map_data.blood` 同様、`tri_indices` 配列内の**要素開始オフセット＝3の倍数**）
   - `w[13]` `u32`: `tri_count`（※**三角形の個数**。参照範囲は `tri_start .. tri_start + tri_count * 3`）
   - `w[14]` `u32`: `ring_first`
   - `w[15]` `u32`: `ring_count`
   - `w[16]` `u32`: `adj_lo`（隣接ピース 64bit ビットマスク下位 32bit: `code` `1..=32` は bit `code - 1`）
   - `w[17]` `u32`: `adj_hi`（隣接ピース 64bit ビットマスク上位 32bit: `code` `33..=64` は bit `code - 33`）
2. **Piece Verts**:
   - `vert_x`: `f32 × num_verts`
   - `vert_z`: `f32 × num_verts`
   - `vert_relief_h`: `f32 × num_verts`（`0.0..1.0` 正規化標高。`piece_kind == 1` の浅瀬リーフ台座ピースでは台座外縁 `0.05`・内部の実島位置 `0.35..0.85`）
3. **Piece Tri Indices**:
   - `tri_indices`: `u32 × num_tri_indices`（各三角形は上から見て反時計回りまたは現行 `build_japan_3d_data.py` と同一巻き順：`scene_meshes.blood` が表向き上法線 `+Y` を生成する向き＝`(x1-x0)*(z2-z0) - (z1-z0)*(x2-x0) < 0` か `> 0` かを `build_japan_3d_data.py` の実出力と完全一致させること）
4. **Piece Rings**:
   - `ring_start`: `u32 × num_rings`
   - `ring_len`: `u32 × num_rings`
   - `ring_verts`: `u32 × num_ring_verts`（現行 `build_japan_3d_data.py` と同一巻き順）
5. **Outer Guide Land（外周ガイド彫刻大陸）**:
   - `bg_vert_x`: `f32 × num_bg_verts`
   - `bg_vert_z`: `f32 × num_bg_verts`
   - `bg_tri_indices`: `u32 × num_bg_tri_indices`
   - `bg_ring_start`: `u32 × num_bg_rings`
   - `bg_ring_len`: `u32 × num_bg_rings`
   - `bg_ring_verts`: `u32 × num_bg_ring_verts`
6. **Brass Insets（真鍮拡大インセット枠）**: `num_insets * 6 floats`（1 枠 = 24 bytes）
   - `[0]` `f32`: `inset_min_x`
   - `[1]` `f32`: `inset_min_z`
   - `[2]` `f32`: `inset_max_x`
   - `[3]` `f32`: `inset_max_z`
   - `[4]` `f32`: `pin_x`（本土側の実位置マーカー X。ピン不要時は `9999.0`）
   - `[5]` `f32`: `pin_z`（本土側の実位置マーカー Z。ピン不要時は `9999.0`）
7. **Heightmap Pixels**:
   - `heightmap_r8`: `u8 × (heightmap_size * heightmap_size)`（`heightmap_size == 256` のとき `65,536 bytes`。UV `(0,0)` が `(board_min_x, board_min_z)`、UV `(1,1)` が `(board_max_x, board_max_z)` に対応。値 `0..255` は正規化標高 `0.0..1.0`、インセット枠内や浅瀬リーフ台座内の島影隆起も同じ盤面 XZ→UV マッピングで焼き込む）

---

### 3.2 Blood WASM FFI 拡張契約（`wasm_entry.blood` / `app.blood`）

既存 FFI エクスポートはすべて互換維持しつつ、以下を追加・拡張する：

1. **定数拡張**:
   - `MAX_PIECES: u32 = 64`
   - `ANCHOR_PIECE_FLOATS: u32 = 192`（`64 * 3`）
   - `ANCHOR_TOTAL_FLOATS: u32 = 204`（`0..192`: ピース `0..64` の `[nx, ny, vis_kind]`、未使用インデックス `num_pieces..64` は `0.0` 埋め。**`192..204` の 12 floats**: トレイ 3 枠の `[nx0, ny0, vis0, ..., tray_vis, left_nx, right_nx]` 固定オフセット！）
   - ※後方互換のため `app_read_pref_anchors(handle, out_ptr, max_floats)` は `max_floats >= 204` なら 204 floats を書き出して `204` を返す（旧テスト等が `153` で呼んだ場合も安全に上限クランプする）。
2. **新規 FFI エクスポート 5 本**:
   - `pub fn app_prepare_board_upload(handle: u32, byte_len: u32) -> u32`
     - WASM 側のアップロード用バッファ（上限 `1,048,576` bytes = 1MB）を確保・リサイズし、書き込み先線形メモリポインタ `ptr` を返す（不正サイズ時は `0`）。
   - `pub fn app_commit_board_upload(handle: u32, byte_len: u32) -> u32`
     - アップロード済みバッファから `WBD1` をパース・検証し、`ActiveBoard` を切り替えて WebGL メッシュ（`m_board`, `m_pieces`）と JFA 海岸線 SDF（`t_coast_sdf`）・地形レリーフ（`t_relief`、256×256 R8/RGBA8 アップロード＋GPU ベイク）を再構築する。成功時 `1`、検証失敗時 `0`（失敗時は直前ボードを維持）。
   - `pub fn app_reset_japan_board(handle: u32) -> u32`
     - 内蔵の日本 47 都道府県データ（`board_num = 0`）へ戻し、同様にメッシュ・SDF・日本プロシージャルレリーフを再構築する。成功時 `1`。（既に `board_num == 0` なら再構築スキップで即 `1` を返してよい）。
   - `pub fn app_active_board_num(handle: u32) -> u32`
     - 現在の `board_num`（`0`=日本, `1..=6`=世界 6 州）を返す。
   - `pub fn app_active_piece_count(handle: u32) -> u32`
     - 現在ボードの有効ピース数（`1..=64`、日本は `47`）を返す。

---

### 3.3 世界データ JSON 契約（`site-src/app21/data/`）

1. **`site-src/app21/data/world_boards_b64.json`**
   ```json
   {
     "schema_version": 1,
     "encoding": "gzip+base64",
     "boards": {
       "asia": "<WBD1バイナリをgzip圧縮(level 9)してBase64化した文字列>",
       "europe": "...",
       "africa": "...",
       "north_america": "...",
       "south_america": "...",
       "oceania": "..."
     }
   }
   ```
2. **`site-src/app21/data/world_cards.json`**
   ```json
   {
     "schema_version": 1,
     "boards": [
       {
         "boardId": "asia",
         "boardNum": 1,
         "name": "アジア州",
         "shortName": "アジア",
         "pieceCount": 48
       }
     ],
     "courses": [
       {
         "id": "w_asia_east_se",
         "boardId": "asia",
         "boardNum": 1,
         "wasmCourseId": 0,
         "name": "東・東南アジア",
         "count": 17,
         "featured": false,
         "wide": false
       },
       {
         "id": "w_asia_all",
         "boardId": "asia",
         "boardNum": 1,
         "wasmCourseId": 6,
         "name": "アジア州 全域",
         "count": 48,
         "featured": true,
         "wide": true
       }
     ],
     "countries": [
       {
         "iso": "JPN",
         "boardId": "asia",
         "boardNum": 1,
         "code": 1,
         "subcourseId": 0,
         "continentName": "アジア州",
         "regionName": "東アジア",
         "name": "日本",
         "shortName": "日本",
         "kana": "にほん",
         "capital": "東京",
         "capitalKana": "とうきょう",
         "capitalDiffers": true,
         "terrainTags": ["弧状列島", "環太平洋造山帯", "温帯・亜寒帯"],
         "featureTags": ["先端技術・自動車産業", "モンスーン稲作", "世界有数の長寿国"],
         "reverseHint": "首都: 東京 ／ 弧状列島・自動車と先端技術",
         "woodId": 0,
         "pieceKind": 0,
         "neighbors": []
       }
     ]
   }
   ```
   - `countries` は全 **197 件**。各ボード内で `code` は `1..=pieceCount` の連番で `WBD1` の Pieces Table `0..pieceCount-1` と厳密に 1:1 一致する。
   - `neighbors` は同一ボード内の隣接国の `code`（`number[]`）を格納する（図鑑カルテの `→ 隣国名` ジャンプボタンで使用）。

3. **単一 HTML プレースホルダー（`template.html` ＆ `build_single.sh`）**
   - 既存：`/* __BLOOD3D_HOST_JS__ */`, `__WASM_BASE64__`, `/* __PREF_CARDS_JSON__ */`
   - 追加：`/* __WORLD_CARDS_JSON__ */`, `/* __WORLD_BOARDS_B64_JSON__ */`
   - ビルド時に `world_cards.json` と `world_boards_b64.json` を minified 1 行 JSON としてインライン展開する。

---

## 4. 3D シェーダー・造形拡張ポイント（Stream A）

1. **シェーダー uniform 汎用化（日本ハードコード座標の撤廃）**
   - `VS_PIECE` の `vMapUv` 計算：`vec4 uBoardRect`（`(min_x, min_z, span_x, span_z)`）uniform を使用。
   - `FS_BOARD` の浅瀬 JFA SDF 参照・コンパスローズ位置・海面ビネット中心：`vec4 uSdfRect`（`(sdf_min_x, sdf_min_z, sdf_span, 1.0/sdf_span)`）および `vec2 uCompassPos` uniform を使用。
   - 全フラグメントシェーダーで Android 実機保護ルール（先頭 `precision highp float; precision highp int; precision highp sampler2D;`、`uvec3` ローカル変数禁止、負数 `pow` 禁止、`!r.mobile_mode` MSAA ガード）を 100% 厳守する。
2. **汎用地形レリーフベイク（`FS_RELIEF_TEX`）**
   - `uUseHeightmap` uniform（日本ボード=`0.0`、世界ボード=`1.0`）を導入。
   - `0.0`（日本ボード）のときは現行の 19 山脈・5 高峰・13 平野プロシージャル計算をそのまま実行（日本の既存品質 100% 維持）。
   - `1.0`（世界ボード）のときは `WBD1` からアップロードした `256×256` ハイトマップテクスチャ `uTexHeightmap` を滑らかにサンプリング（バイリニア＋近傍ガウシアン平滑化）し、その勾配・標高に応じたマルチスケール FBM 尾根ノイズと法線を合成して `1024×1024` の木彫レリーフテクスチャ `t_relief` へベイクする。
3. **外周ガイド彫刻大陸・浅瀬リーフ台座・複数真鍮インセット枠の造形（`scene_meshes.blood`）**
   - **外周ガイド彫刻大陸（`num_bg_tris > 0`）**：`build_board_mesh` 内で海面（`OCEAN_Y = -0.055`）より少し高い `Y = -0.012` の落ち着いたマット亜麻スレート木肌（可動ピースや白木キャビティ底と明確に区別できる控えめな彫刻トーン）として生成し、外周リングに細い暗色境界リブを添える。また海岸線 JFA SDF マスクにもガイド大陸を含めることで、大陸沿岸の等深線が途切れず自然につながる。
   - **複数真鍮インセット枠（`num_insets`）**：日本ボードでは既存の沖縄 1 枠、世界ボードでは `WBD1` の各インセット矩形に面取り真鍮枠＋四隅真円マイナスネジを生成する。`pin_x < 900.0` の枠については本土側の `(pin_x, pin_z)` に小さな真鍮ドームピン（半径 `0.055w`）を配置し、拡大枠の対象位置が盤面上で分かるようにする。
   - **浅瀬リーフ台座ピース（`piece_kind == 1`）**：通常の木製ピースと同じ厚み・45° 面取り・樹種マテリアルで押し出すため、トレイでも盤面でも指でしっかり摘まめ、地形レリーフモード時はハイトマップ中央の島影が立体的に浮き上がる。

---

## 5. 並列実装ストリームと検証ゲート

| ストリーム | 担当範囲（排他ファイル所有） | 完了条件・検証コマンド |
|---|---|---|
| **Stream A (Blood/WASM)** | `site-src/app21/core/src/*.blood`, `site-src/app21/wasm/src/wasm_entry.blood`, `scripts/tests/app21-shaders-contract.test.cjs` | `blood check` / `blood test` 全件 PASS（動的 `WBD1` ロード・64ピース・日本リセット単体テスト追加）、WASM ビルド成功、`app21-shaders-contract.test.cjs` PASS |
| **Stream B (World 3D Data)** | `site-src/app21/tools/build_world_3d_data.py`, `site-src/app21/tools/world_catalog_master.py`, `site-src/app21/data/world_boards_b64.json`, `site-src/app21/data/world_cards.json`, `scripts/tests/app21-world-data.test.cjs` | Natural Earth から全 6 州・全 197 カ国の `WBD1` ＆図鑑 JSON 生成完了、幾何・トポロジー・5色彩色・カルテ完備テスト `app21-world-data.test.cjs` 全件 PASS |
| **Stream C (Web UI & Integration)** | `site-src/app21/web/template.html`, `site-src/app21/tools/build_single.sh`, `site-src/_shared/blood3d-host/build_single.py`（または app21 専用バンドル処理）, `scripts/tests/app21-ui-logic.test.cjs`, `site/index.html`, `site/credits.html`, `site/app21/index.html` | 4 タブ UI・全国 47 ＆各州全域強調・`DecompressionStream('gzip')` ボード切替・世界図鑑（6 州フィルタ）・`schemaVersion: 3` 移行・単一 HTML 統合ビルド・全 Node テスト＆全 6 州 PC/モバイル `visual_verify` PASS |

---

## 6. Phase 5 調整計画（実装完了済）：真鍮拡大枠 ↔ 本土ピンの矢印接続 ＆ モルディブ・小島嶼国の 2 段立体環礁造形

初回統合後の実機・画面検品フィードバックに基づき、以下の 2 点を改修・統合ビルド・検証完了済み（Blood Tier-1 `18/18 PASS`、Node 自動テスト `58/58 PASS`）。

### 6.1 真鍮拡大インセット枠と本土ピンの「矢印リーダーライン」接続（全 15 枠・交差ゼロ）

- **課題**: 海上の四角い真鍮拡大インセット枠（欧州 6 枠・東カリブ 7 枠・アジア 2 枠）と本土／島列側の真鍮ドームピンが離れており、両者を結ぶ線・矢印がないため「どの枠が地図上のどこを指しているのか」が初見で分からない。また現行枠配置のまま直線を引くと、欧州で 3 ペア交差（`AND` と `MCO`/`SMR` の南北順逆転）、北米（東カリブ 2 列配置）で上段枠からの線が下段枠を 7 件貫通する。
- **解決設計**:
  1. **非交差・非貫通のインセット枠レイアウト最適化（`build_world_3d_data.py`）**:
     - **ヨーロッパ州（西端 6 枠）**: ピンの投影 Z 座標・角度順に合わせ、`['LIE', 'SMR', 'MCO', 'AND', 'VAT', 'MLT']` 等の**線分交差 0 件・総距離最小順列**を全順列探索で確定・配置する。
     - **北アメリカ州（東カリブ 7 枠）**: ピン群の真北 2 列配置を廃止し、小アンティル諸島ピン列（`x = 5.92..6.74, z = 4.91..5.95`）の東側大西洋海域にピンの北→南順（`['ATG', 'KNA', 'DMA', 'LCA', 'BRB', 'VCT', 'GRD']`）で縦 1 列（または非貫通階段状）に配置し、**他枠貫通 0 件・線分交差 0 件・陸地横断 0 件**で最短接続する。
     - **アジア州（2 枠：`BHR`, `SGP`）**: 非交差を維持しつつ、可能な範囲で `BHR` 枠をアラビア海側へ寄せて引き出し距離を短縮する。
     - `app21-world-data.test.cjs` に「全インセット枠のリーダーライン（枠アンカー点 → ピン）が互いに交差せず、他インセット枠矩形とも交差しないこと」の自動幾何テストを追加する。
  2. **3D 真鍮リーダーライン＋先端矢じり造形（`scene_meshes.blood`）**:
     - `pin_x < 900.0` の各インセット枠について、枠外縁のピン向きアンカー点（小さな真鍮基部フレア付き）から本土ピンのドーム頭手前までを結ぶ **真鍮破線（海図風ゴールドダッシュライン）＋ピン直前の明確な三角矢じり（アローヘッド）** を `MAT_BRASS` で生成する。
     - 大陸ピース（`PIECE_TOP_Y = +0.212`）上を跨ぐ区間でもピースに埋もれて途切れないよう、枠縁（`Y = +0.026`）から滑らかに `Y = +0.218` へ立ち上がってピン頭部（`Y = +0.222`）を指す低プロファイル破線とし、下の国ピースの木目や国名ラベルの視認性を損なわずに枠とピンの対応を一目で辿れるようにする。

### 6.2 モルディブ（`MDV`）および浅瀬リーフ台座ピース（`piece_kind = 1`）の 2 段立体造形刷新

- **課題**: 現行の `piece_kind = 1`（アジア州ではモルディブ 1 カ国、ほかオセアニア 11・アフリカ 5・北米 2 の計 19 カ国）は Natural Earth の実形状を使わず 20 頂点の単純楕円（モルディブは `rx = rz = 0.403` の真円）で生成され、かつ無垢寄木モード（デフォルト）では上面が完全フラットな単一木目で描画されるため、**スリランカの隣にスリランカより大きな真っ平らの丸い木円盤が浮いている**不自然な見た目になっている。
- **解決設計**:
  1. **巨大な真円台座の廃止と「実環礁・諸島シルエット包絡台座 ＋ 実島木目浮き彫り」の 2 段メッシュ化（`build_world_3d_data.py`）**:
     - Natural Earth `10m`（`ne_10m_admin_0_countries.geojson`）の実ポリゴン（モルディブは南北緯度 `-0.69°..+7.11°` に連なる 176 ポリゴンの環礁列）を抽出する。
     - **下部（浅瀬サンゴ礁ラグーン台座）**: 真円ではなく、実際の環礁列・諸島の並びを包むスリムな有機的オフセット包絡ポリゴン（モルディブは南北に細長い本来の環礁帯プロポーションへ横幅を約半分に引き締め、指で摘まめる面積を確保）を `vert_relief_h = 0.0`（浅瀬台座フラグ）で生成する。
     - **上部（実島・環礁の木製浮き彫り）**: 台座の上に、NE `10m` から抽出した主要環礁・島クラスター（モルディブなら南北に連なる複数の環礁リング／小島群、フィジー・ソロモン諸島・バハマ等も実際の主要島輪郭）を見やすい最小幅を確保したうえで `vert_relief_h = 1.0`（実島陸地フラグ）として追加造形する。
  2. **2 段高さ＆浅葱ラグーン台座シェーディング（`scene_meshes.blood` ＆ `shaders.blood`）**:
     - `piece_kind == 1` のピースでは、`vert_relief_h < 0.2` の台座部分を一段低い `Y = +0.118`（浅瀬プレート厚）、`vert_relief_h >= 0.5` の実島・環礁部分を通常の木製ピース高さ `Y = +0.212`（側面ベベル付き）の **2 段立体構造** でメッシュ生成する。
     - `FS_PIECE` で台座部分（`piece_kind == 1` かつ浅瀬層）は、**無垢寄木モード・地形レリーフモードを問わず「明るい浅葱ターコイズのサンゴ礁ラグーン質感（淡いコーラル白縁付き）」** で描画し、その上に一段高く隆起した実島・環礁列だけを **本来の樹種木目** で描画する。これにより「丸い巨大島」という誤解を完全に排し、南北に連なるサンゴ礁列島としてのモルディブ（および太平洋・インド洋諸島国）の地理的特徴がパズルピースの形だけで直感的に分かるようにする。

---

## 7. Phase 6（実装完了済）：世界地図パズル 6 州ポリゴン＆標高レリーフの高精細化 ＋ 全画面解除 UI

- **背景と目的**:
  - 初版の世界地図 6 州データ（`world_boards_b64.json`、gzip+Base64 約 `373 KB`）は、通常ピース（163 カ国）と外周ガイド大陸に Natural Earth `50m` を用い、共有アーク簡略化許容誤差 `0.026〜0.034`・海岸線許容誤差 `0.038〜0.056` を適用していた（6 州合計 `11,710` 頂点 / `14,317` 三角形、`256×256` ハイトマップ）。拡大観察時や複雑なフィヨルド・多島海・河川国境の角張りを解消するため、全 6 州を高精細化した。併せて、全画面モード中に解除手段が常時明示される「全画面解除」ボタン UI を実装した。
- **Phase 6 実装仕様・完了結果**:
  1. **全 6 州の Natural Earth `10m` 原典統一と簡略化許容誤差の引き締め**:
     - 通常ピース（163 カ国）・外周ガイド大陸・インセット・リーフのすべてを `ne_10m_admin_0_countries.geojson` 原典に統一。
     - `ne_10m` 特有の分離地物（キプロスの `CNM`/`ESB`/`WSB` → `CYP`、バイコヌール `KAB` → `KAZ`、シアチェン `KAS` → `IND`、香港/マカオ `HKG`/`MAC` → `CHN` 等）を統合し、同国内包リング除去・微小ピンチ自己交差修復・キプロス単一リング融合を実現。
     - 共有国境 `0.0038〜0.0065`・海岸線 `0.0052〜0.0090` ワールド単位へ引き締め、6 州合計 **`51,032` 頂点（4.36 倍）/ `62,669` 三角形（4.38 倍）**、`world_boards_b64.json` `1,427,710 bytes`（1.36 MiB）、生成時間約 60 秒（2 回連続実行 SHA-256 完全一致の決定論性確認済）。
     - 高密度リング処理のため、`build_world_3d_data.py` の耳刈り三角形分割（双方向連結配列＋空間グリッド＋品質ヒープ）・トポロジー溶接グリッド・対称サブアーク分割交差検査・`pole_of_inaccessibility`（NumPy ベクトル化）を高速化。
  2. **`512×512` 標高ハイトマップ対応と Blood/WASM コア容量拡張**:
     - 州別ハイトマップを `256×256` から **`512×512`**（`262,144` bytes R8）へ 4 倍高解像度化し、山脈リッジ・高地・谷筋の木彫レリーフ精細度を向上。
     - `board_store.blood` を `heightmap_size ∈ {0, 256, 512}` 可変対応とし、`MAX_UPLOAD_BYTES = 4 MiB`、`MAX_VERTS = 65,536`、`MAX_TRI_INDICES = 262,144`、`MAX_RING_VERTS = 98,304` へ拡張。
     - `renderer.blood` でハイトマップ解像度変更時のテクスチャ再確保（`Gl.free` → `Gl.image`）と `FS_RELIEF_TEX` の動的テクセル幅 `uHeightmapTexel` に対応。
  3. **全画面解除ボタン UI の明瞭化（`template.html`）**:
     - ネイティブ全画面突入時に `(display-mode: fullscreen)` 一致で `#btn-fs` が非表示になる不具合を解消し、全画面中は内向き縮小アイコン＋「全画面解除」（狭幅モバイル `<= 640px` は「解除」）ラベル付きの真鍮ハイライトボタンへ切り替わるよう改善。
  4. **統合検証結果**:
     - 単一 HTML `site/app21/index.html` `2,509,799 bytes`（WASM `--opt 2` `382,281 bytes`）。
     - Blood テスト `19/19 PASS`、`app21` Node 自動テスト `47/47 PASS`、共通 Node テスト `13/13 PASS`、PC `1280×900` / モバイル `390×844` 全 6 州＋日本ボード往復切替 `visual_verify` エラー 0 件・横はみ出し `0px`。
