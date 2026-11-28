# app14（微分・積分・二次関数）— ビルドと単元の追加

## 正本と生成物

- **正本**: `src/template.html`（アプリ本体）と `src/units/*.js`（追加単元の断片）
- **生成物**: `index.html`。`node site/app14/build.mjs` で生成する。**直接編集しない**
- 既存3単元（微分・積分・二次関数）はテンプレート内に残している（将来 `src/units/` へ移行）

## ビルド

```
node site/app14/build.mjs          # src/template.html + src/units/*.js → index.html
node site/app14/build.mjs --check  # 生成結果が index.html と一致するか確認（不一致は exit 1）
```

- `src/units/*.js` はファイル名順に、テンプレートのマーカー行 `/*__EXTERNAL_UNITS__*/` の位置へ結合される
- 各断片は `new Function(fragment)` で構文検証する（実行はしない）。失敗するとファイル名付きで exit 1 し、`index.html` は書き換えない
- 出力は UTF-8 / LF

## 品質ルール

- **文字サイズ**: キャンバス文字は 1280px 時に軸ラベル・注記 11px 以上／主要な数値・式 14px 以上／結論・見出し 16px 以上。狭幅（W<560）は軸 9.5px 以上／主要 11px 以上。重なりは位置・行間・カード幅で解消し、縮小で逃げない
- **発音監査**: 音声生成前に全 `speech` を VOICEVOX の `kana` で監査する。誤読しやすい語は言い換えるかひらがな化（手順・既知例は `docs/app14-発音チェック.md`）
- **式変形の可視化**: 展開・因数分解・平方完成・代入などの各段階を飛ばさず画面に順に表示し、読み上げと同期させる

## 単元の追加手順

1. `src/units/<key>.js` を1ファイル作る（複数エージェントが別ファイルを同時に編集できる）
2. 断片の中では `registerExternalUnit({...})` を1回呼ぶだけにする
3. `node site/app14/build.mjs` を実行する

## 断片の契約（`registerExternalUnit`）

```js
registerExternalUnit({
  key, order, title, short, sub, sceneTitles, total, endTitle, endText, canvasLabel,
  cardMeta, cardSvg,        // 開始画面のカード（cardSvg は SVG 文字列。sub は任意）
  steps,                    // ステップ配列。各要素の unit は未指定なら key が入る
  audioMs,                  // { id: ms } を AUDIO_MS にマージ（既存キーとの衝突はエラー）
  prompts,                  // PROMPTS にマージ（既存キーとの衝突はエラー）
  draw,                     // フレーム描画。S を読んで描く（drawQuadFrame 相当）
  resetState,               // S のフィールドを初期化（resetDrawnState から毎回呼ばれる）
  resetStep,                // goStep 時に呼ばれる（引数 st）
  alphas                    // [['tr1A','tr1AT'], ...] クロスフェード対象
});
```

- タイル・シーンジャンプ・終了画面・`selectUnit` は `UNITS` 駆動なので追加変更は不要
- カードは `order` 昇順で既存3枚の後ろに並び、7枚以上で `is-many`（狭い画面は2列）になる
- 断片はテンプレートの IIFE 内に結合されるため、`S` / `ctx` / `W` / `H` / `C` / `clamp` / `AUDIO_MS` / `PROMPTS` などをそのまま参照できる
