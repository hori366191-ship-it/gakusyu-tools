/* app17 v2 形声モード 代表3字（湖・暗・姉）
 * 意味側（部首イラスト＋semantic古文字）と音側（音札＋phonetic古文字）を中央へ合体させる。
 * 座標系: ancientStrokes は 100x100 空間（描画時 scale(2)）。radicalBox / phoneticBox / shift は 200x200 空間。
 * radicalBox は semantic 古文字の描画範囲（×2）を内包し、イラストの中央に古文字が重なるよう設計。
 * phoneticBox は phonetic 古文字の中心に揃え、p=0 で shift により右側へ並ぶ。
 */
window.APP17_V2_ITEMS = window.APP17_V2_ITEMS || [];

window.APP17_V2_ITEMS.push(
  /* ---------------------------------------------------------------
   * 湖（12画・形声: 氵 ＋ 音 胡「コ」）
   * ------------------------------------------------------------- */
  {
    char: '湖',
    mode: 'phono',
    components: [
      { glyph: '氵', label: 'さんずい（水）' },
      { glyph: '胡', label: 'コ（音）' }
    ],
    phonoConfig: {
      radicalKey: '氵',
      phoneticChar: '胡',
      phoneticReading: 'コ',
      radicalBox: { x: -17, y: 40, w: 112, h: 112 },
      radicalShift: { dx: 18, dy: 0 },
      phoneticBox: { x: 78, y: 35, w: 72, h: 130 },
      phoneticShift: { dx: 44, dy: 0 }
    },
    ancientStrokes: [
      /* 意味側: 氵 → 流れ落ちる3条の水（雫→雫→跳ね上げる波） */
      { role: 'semantic', w1: 3.9, d: 'M 15 25 C 19 28 24 33 28 37' },
      { role: 'semantic', w1: 3.9, d: 'M 11 43 C 15 47 20 50 25 51' },
      { role: 'semantic', w1: 4.3, d: 'M 11 71 C 14 62 19 56 28 52' },
      /* 音側: 胡 → 古（十＋口）＋月 */
      { role: 'phonetic', w1: 3.6, d: 'M 31 36 C 40 34 52 35 60 37' },
      { role: 'phonetic', w1: 3.6, d: 'M 45 16 C 44 28 45 42 46 53' },
      { role: 'phonetic', w1: 3.4, d: 'M 34 55 C 34 62 35 69 37 75' },
      { role: 'phonetic', w1: 3.6, parts: ['M 35 56 C 42 55 49 54 55 53', 'M 55 53 C 55 59 55 65 55 70'], counts: [15, 13] },
      { role: 'phonetic', w1: 3.4, d: 'M 37 72 C 43 71 50 70 57 69' },
      { role: 'phonetic', w1: 3.8, d: 'M 66 18 C 64 38 61 60 56 81' },
      { role: 'phonetic', w1: 3.6, parts: ['M 67 19 C 74 20 81 26 84 36', 'M 84 36 C 84 52 82 68 78 80'], counts: [12, 16] },
      { role: 'phonetic', w1: 3.4, d: 'M 68 38 C 73 37 78 36 83 36' },
      { role: 'phonetic', w1: 3.4, d: 'M 67 54 C 72 54 78 53 83 53' }
    ]
  },

  /* ---------------------------------------------------------------
   * 暗（13画・形声: 日 ＋ 音 音「アン」）
   * ------------------------------------------------------------- */
  {
    char: '暗',
    mode: 'phono',
    components: [
      { glyph: '日', label: 'ひへん（太陽）' },
      { glyph: '音', label: 'アン（音）' }
    ],
    phonoConfig: {
      radicalKey: '日',
      phoneticChar: '音',
      phoneticReading: 'アン',
      radicalBox: { x: -14, y: 45, w: 112, h: 112 },
      radicalShift: { dx: 16, dy: 0 },
      phoneticBox: { x: 94, y: 35, w: 72, h: 130 },
      phoneticShift: { dx: 28, dy: 0 }
    },
    ancientStrokes: [
      /* 意味側: 日 → 丸い太陽の古代形（丸い輪郭＋中央の点） */
      { role: 'semantic', w1: 3.6, d: 'M 20 33 C 11 35 3 42 3 50 C 3 55 5 60 9 64' },
      { role: 'semantic', w1: 3.6, parts: ['M 20 33 C 27 33 33 37 37 44', 'M 37 44 C 40 49 39 57 34 62'], counts: [12, 16] },
      { role: 'semantic', w1: 4.2, d: 'M 19 50.5 C 20 50 21.5 50 22.5 50.5' },
      { role: 'semantic', w1: 3.6, d: 'M 9 64 C 13 68 29 68 34 62' },
      /* 音側: 音 → 言＋日（上点・上横・左右の点・長横・日） */
      { role: 'phonetic', w1: 3.4, d: 'M 59 14 C 59 18 60 23 61 27' },
      { role: 'phonetic', w1: 3.6, d: 'M 43 26 C 56 24 70 23 84 24' },
      { role: 'phonetic', w1: 3.2, d: 'M 49 31 C 51 35 53 39 55 43' },
      { role: 'phonetic', w1: 3.4, d: 'M 74 27 C 73 32 71 37 69 42' },
      { role: 'phonetic', w1: 3.8, d: 'M 40 47 C 56 45 73 45 90 45' },
      { role: 'phonetic', w1: 3.6, d: 'M 48 56 C 48 67 48 78 49 88' },
      { role: 'phonetic', w1: 3.6, parts: ['M 50 58 C 59 59 68 59 76 59', 'M 76 59 C 76 68 76 77 75 86'], counts: [15, 13] },
      { role: 'phonetic', w1: 3.4, d: 'M 49 71 C 58 70 66 70 75 70' },
      { role: 'phonetic', w1: 3.4, d: 'M 49 86 C 58 85 66 84 74 84' }
    ]
  },

  /* ---------------------------------------------------------------
   * 姉（8画・形声: 女 ＋ 音 市「シ」）
   * ------------------------------------------------------------- */
  {
    char: '姉',
    mode: 'phono',
    // 検証 VM でもホスト配列になるよう Array(...) で構築（ブラウザでは通常配列）
    illustrationParts: Array(
      // 左半分：ひざまずいて手を組む年上の女性（ひざまずく姿勢・丸い袖胴・二脚を甲骨文「女」部に一致）
      { part: '女', box: { x: -3.5, y: 44.1, w: 148.0, h: 145.7 }, preserveAspectRatio: 'none' },
      // 右半分：玉・花・房飾り付きのかんざし（Stage 1 金文「姊」右半分の描画領域に一致）
      { part: '𠂔', box: { x: 46.31, y: 17.57, w: 170.2, h: 159.82 }, preserveAspectRatio: 'none' }
    ),
    components: [
      { glyph: '女', label: 'おんなへん（女性）' },
      { glyph: '市', label: 'シ（音）' }
    ],
    phonoConfig: {
      radicalKey: '女',
      phoneticChar: '市',
      phoneticReading: 'シ',
      radicalBox: { x: -15, y: 34, w: 136, h: 136 },
      radicalShift: { dx: 2, dy: 0 },
      phoneticBox: { x: 96, y: 37, w: 72, h: 130 },
      phoneticShift: { dx: 28, dy: 0 }
    },
    ancientStrokes: [
      /* 意味側: 女 → 左向きにひざまずき手を組む古代の女性
       * 1画目(く): 首・胸→ひざ頭→すね・足先へ折れる  2画目(ノ): 背中→腰→前裾
       * 3画目(一): 体の前で重ねた両手・袖の横ライン */
      { role: 'semantic', w1: 4.2, parts: [
        'M 19.7 44.2 C 16.6 47.9 13.6 53 11.5 59.2 C 9.5 65.3 6.8 70 6.1 74.1',
        'M 6.1 74.1 C 6.1 78.2 12.9 79.6 21.7 79.6 C 31.9 79.6 40.1 79.6 46.9 78.9'
      ], counts: [12, 16] },
      { role: 'semantic', w1: 4.0, d: 'M 31.3 43.5 C 34 48.3 35.7 54.4 33.3 59.8 C 30.6 66 21.1 72.1 8.1 76.2' },
      { role: 'semantic', w1: 4.2, d: 'M 6.8 57.8 C 12.9 57.1 20.4 55.8 29.9 53' },
      /* 音側: 市 → 上点・屋根の横・左右の縦・中央の縦 */
      { role: 'phonetic', w1: 3.4, d: 'M 63 19.9 C 64 23.2 64 26.5 65 30' },
      { role: 'phonetic', w1: 3.6, d: 'M 41 30.8 C 56 29.2 75 28.3 91 29.2' },
      { role: 'phonetic', w1: 3.4, d: 'M 49 43.4 C 49 51 49 59.4 50 67' },
      { role: 'phonetic', w1: 3.6, parts: ['M 50 45.1 C 62 44.3 74 44.3 85 44.3', 'M 85 44.3 C 84 51 82 57.7 79 63.6'], counts: [15, 13] },
      { role: 'phonetic', w1: 3.8, d: 'M 65 34.2 C 65 48.5 65 65.3 66 82.1' }
    ]
  }
);
