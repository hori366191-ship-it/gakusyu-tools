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
    // 左に流れ落ちる水しずく（氵）、右に山と太陽を映す静かで大きな湖水＋小舟＋葦（胡の広がり）
    illustrationSvg: [
      '<g stroke-linecap="round" stroke-linejoin="round">',
      '  <!-- 左の水しずく（氵） -->',
      '  <path d="M 34 32 C 42 44 46 56 46 66 C 46 78 40 86 32 86 C 24 86 18 78 18 66 C 18 56 26 44 34 32 Z" fill="#5fa8cc" stroke="#3a332c" stroke-width="4.4"/>',
      '  <path d="M 30 50 C 34 56 36 62 36 68" fill="none" stroke="#bce2f2" stroke-width="3.2"/>',
      '  <path d="M 30 96 C 38 108 42 118 42 128 C 42 140 36 146 28 146 C 20 146 16 140 16 128 C 16 118 24 108 30 96 Z" fill="#5fa8cc" stroke="#3a332c" stroke-width="4.4"/>',
      '  <path d="M 27 112 C 31 118 33 124 33 130" fill="none" stroke="#bce2f2" stroke-width="3.2"/>',
      '  <path d="M 36 150 C 44 160 48 170 48 176 C 48 184 42 186 34 186 C 26 186 20 184 20 176 C 20 170 28 160 36 150 Z" fill="#5fa8cc" stroke="#3a332c" stroke-width="4.4"/>',
      '  <path d="M 33 164 C 37 169 39 174 39 178" fill="none" stroke="#bce2f2" stroke-width="3.2"/>',
      '  <!-- 右上の太陽 -->',
      '  <circle cx="154" cy="44" r="17" fill="#e8b84b" stroke="#3a332c" stroke-width="4.4"/>',
      '  <path d="M 145 38 C 149 34 155 33 160 35" fill="none" stroke="#fae39e" stroke-width="3.4"/>',
      '  <!-- 遠くの山 -->',
      '  <path d="M 60 122 C 74 98 90 78 108 80 C 122 82 132 100 140 122 Z" fill="#b5dcb0" stroke="#3a332c" stroke-width="4.4"/>',
      '  <path d="M 112 122 C 128 100 148 82 164 84 C 176 86 184 102 186 122 Z" fill="#68a365" stroke="#3a332c" stroke-width="4.4"/>',
      '  <!-- 静かで大きな湖水 -->',
      '  <path d="M 60 122 C 82 114 102 128 124 122 C 146 116 166 128 186 120 C 182 134 184 150 178 168 C 152 182 90 182 60 168 Z" fill="#5fa8cc" stroke="#3a332c" stroke-width="4.8"/>',
      '  <path d="M 70 142 C 86 136 100 146 118 142 M 134 138 C 150 132 164 142 178 138" fill="none" stroke="#bce2f2" stroke-width="3.6"/>',
      '  <path d="M 74 160 C 94 154 114 164 134 160 C 150 156 164 162 174 160" fill="none" stroke="#357396" stroke-width="3.2"/>',
      '  <!-- 岸辺の葦 -->',
      '  <path d="M 166 176 C 166 162 164 150 166 138" fill="none" stroke="#3a332c" stroke-width="6.4"/>',
      '  <path d="M 166 176 C 166 162 164 150 166 138" fill="none" stroke="#68a365" stroke-width="3.2"/>',
      '  <ellipse cx="165" cy="134" rx="4.4" ry="9" fill="#9e6d43" stroke="#3a332c" stroke-width="3.2"/>',
      '  <path d="M 176 176 C 176 160 174 148 178 130" fill="none" stroke="#3a332c" stroke-width="6.4"/>',
      '  <path d="M 176 176 C 176 160 174 148 178 130" fill="none" stroke="#68a365" stroke-width="3.2"/>',
      '  <ellipse cx="178" cy="125" rx="4.6" ry="10" fill="#9e6d43" stroke="#3a332c" stroke-width="3.2"/>',
      '  <!-- 小舟 -->',
      '  <path d="M 104 150 C 118 156 148 156 162 150 L 156 162 C 144 166 122 166 110 162 Z" fill="#9e6d43" stroke="#3a332c" stroke-width="4.4"/>',
      '  <path d="M 114 156 C 126 152 140 152 152 156" fill="none" stroke="#e7c98f" stroke-width="3.2"/>',
      '</g>'
    ].join('')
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
    // 左に夕方の暗い雲に隠れて薄暗くなった太陽（日）、右に音をひびかせる太鼓（音）
    illustrationSvg: [
      '<g stroke-linecap="round" stroke-linejoin="round">',
      '  <!-- 左の太陽（日） -->',
      '  <circle cx="56" cy="66" r="32" fill="#e8b84b" stroke="#3a332c" stroke-width="4.8"/>',
      '  <path d="M 40 54 C 47 46 58 42 68 44" fill="none" stroke="#fae39e" stroke-width="3.6"/>',
      '  <!-- 夕方の暗い雲 -->',
      '  <path d="M 14 86 C 14 74 26 68 38 72 C 44 60 62 58 72 68 C 84 62 100 68 102 80 C 112 82 118 92 114 102 C 108 112 92 114 78 112 L 30 114 C 18 112 14 100 14 86 Z" fill="#4d7ea8" stroke="#3a332c" stroke-width="4.6"/>',
      '  <path d="M 28 92 C 40 86 54 88 64 94" fill="none" stroke="#9fc3e0" stroke-width="3.2"/>',
      '  <path d="M 70 100 C 82 96 94 98 102 102" fill="none" stroke="#9fc3e0" stroke-width="3.2"/>',
      '  <!-- 右の太鼓（音） -->',
      '  <path d="M 98 146 L 108 178 M 158 146 L 148 178" fill="none" stroke="#3a332c" stroke-width="11"/>',
      '  <path d="M 98 146 L 108 178 M 158 146 L 148 178" fill="none" stroke="#9e6d43" stroke-width="5.6"/>',
      '  <circle cx="128" cy="118" r="38" fill="#9e6d43" stroke="#3a332c" stroke-width="4.8"/>',
      '  <circle cx="128" cy="118" r="33" fill="#f4dec2" stroke="#3a332c" stroke-width="4.2"/>',
      '  <circle cx="128" cy="118" r="26" fill="none" stroke="#d4ab82" stroke-width="3.2"/>',
      '  <path d="M 128 100 C 138 100 144 108 142 118 C 140 128 130 132 124 126 C 120 120 122 112 128 110 C 132 110 136 114 134 118" fill="none" stroke="#c4452b" stroke-width="4"/>',
      '  <circle cx="128" cy="91" r="2.6" fill="#3a332c"/>',
      '  <circle cx="148" cy="98" r="2.6" fill="#3a332c"/>',
      '  <circle cx="155" cy="118" r="2.6" fill="#3a332c"/>',
      '  <circle cx="148" cy="138" r="2.6" fill="#3a332c"/>',
      '  <circle cx="128" cy="145" r="2.6" fill="#3a332c"/>',
      '  <circle cx="108" cy="138" r="2.6" fill="#3a332c"/>',
      '  <circle cx="101" cy="118" r="2.6" fill="#3a332c"/>',
      '  <circle cx="108" cy="98" r="2.6" fill="#3a332c"/>',
      '  <!-- ひびく音（音） -->',
      '  <path d="M 136 73 A 46 46 0 0 1 170 99" fill="none" stroke="#3a332c" stroke-width="4.4"/>',
      '  <path d="M 138 63 A 56 56 0 0 1 179 94" fill="none" stroke="#3a332c" stroke-width="4.4"/>',
      '  <path d="M 139 57 A 62 62 0 0 1 184 92" fill="none" stroke="#3a332c" stroke-width="4.4"/>',
      '</g>'
    ].join('')
  },

  /* ---------------------------------------------------------------
   * 姉（8画・形声: 女 ＋ 音 𠂔「シ」〔のち市〕、本字は「姊」）
   * ------------------------------------------------------------- */
  {
    char: '姉',
    mode: 'phono',
    // 検証 VM でもホスト配列になるよう Array(...) で構築（ブラウザでは通常配列）
    illustrationParts: Array(
      // 左半分：ひざまずいて手を組む女性（Stage 1 甲骨文「女」部に一致）
      { part: '女', box: { x: -24.0, y: 20.0, w: 144.0, h: 174.0 }, preserveAspectRatio: 'none' },
      // 右半分：枝葉・すじが連なる音符「𠂔」（Stage 1 金文「姊」右半分の描画領域に一致）
      { part: '𠂔', box: { x: 26.6, y: 23.7, w: 192.0, h: 153.0 }, preserveAspectRatio: 'none' }
    ),
    components: [
      { glyph: '女', label: 'おんなへん（女性）' },
      { glyph: '𠂔', label: 'シ（音・のち市）' }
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
