/* app17 v2 会意（休・集・寒） */
window.APP17_V2_ITEMS = window.APP17_V2_ITEMS || [];

(function () {
  'use strict';

  /* =========================================================
     休 — 木の下でひと休みする人
     ========================================================= */
  var KYU_ILLO = [
    '<g>',
    '  <!-- 木のかんむり（奥） -->',
    '  <g stroke="#3a332c" stroke-width="4.2" stroke-linejoin="round" stroke-linecap="round">',
    '    <ellipse cx="100" cy="48" rx="42" ry="31" fill="#68a365"/>',
    '    <ellipse cx="132" cy="46" rx="34" ry="27" fill="#68a365"/>',
    '    <ellipse cx="158" cy="66" rx="29" ry="26" fill="#68a365"/>',
    '    <ellipse cx="124" cy="80" rx="36" ry="23" fill="#68a365"/>',
    '    <ellipse cx="74" cy="62" rx="28" ry="25" fill="#68a365"/>',
    '    <ellipse cx="88" cy="86" rx="29" ry="21" fill="#68a365"/>',
    '    <ellipse cx="54" cy="74" rx="19" ry="18" fill="#68a365"/>',
    '    <ellipse cx="172" cy="86" rx="15" ry="14" fill="#68a365"/>',
    '  </g>',
    '  <!-- 葉のハイライト -->',
    '  <g fill="#b5dcb0">',
    '    <ellipse cx="96" cy="36" rx="22" ry="11"/>',
    '    <ellipse cx="132" cy="36" rx="16" ry="9"/>',
    '    <ellipse cx="66" cy="52" rx="13" ry="8"/>',
    '    <ellipse cx="152" cy="56" rx="13" ry="8"/>',
    '    <ellipse cx="112" cy="72" rx="18" ry="7"/>',
    '    <ellipse cx="50" cy="66" rx="9" ry="6"/>',
    '    <ellipse cx="172" cy="82" rx="8" ry="5"/>',
    '  </g>',
    '  <!-- 葉脈・影 -->',
    '  <g fill="none" stroke="#3f7340" stroke-width="2.8" stroke-linecap="round">',
    '    <path d="M 86 88 Q 98 94 112 92"/>',
    '    <path d="M 122 92 Q 136 94 146 88"/>',
    '    <path d="M 68 74 Q 78 78 86 76"/>',
    '    <path d="M 152 74 Q 162 76 170 70"/>',
    '    <path d="M 94 44 Q 100 48 108 46"/>',
    '    <path d="M 118 44 Q 126 46 132 42"/>',
    '  </g>',
    '  <!-- 地面 -->',
    '  <path d="M 12 182 Q 44 172 80 177 Q 114 169 150 176 Q 172 172 188 180 L 188 188 L 12 188 Z" fill="#b5dcb0" stroke="#3a332c" stroke-width="3.8" stroke-linejoin="round"/>',
    '  <!-- 枝（古文字の木と同位置） -->',
    '  <g fill="none" stroke-linecap="round">',
    '    <path d="M 113 72 Q 98 98 78 122 Q 68 136 62 158 Q 60 168 58 178" stroke="#3a332c" stroke-width="18"/>',
    '    <path d="M 113 72 Q 98 98 78 122 Q 68 136 62 158 Q 60 168 58 178" stroke="#9e6d43" stroke-width="10.5"/>',
    '    <path d="M 117 72 Q 140 100 174 138" stroke="#3a332c" stroke-width="17"/>',
    '    <path d="M 117 72 Q 140 100 174 138" stroke="#9e6d43" stroke-width="9.5"/>',
    '    <path d="M 114 69 Q 92 65 72 70" stroke="#3a332c" stroke-width="17"/>',
    '    <path d="M 114 69 Q 92 65 72 70" stroke="#9e6d43" stroke-width="9.5"/>',
    '    <path d="M 116 69 Q 140 63 166 66" stroke="#3a332c" stroke-width="17"/>',
    '    <path d="M 116 69 Q 140 63 166 66" stroke="#9e6d43" stroke-width="9.5"/>',
    '  </g>',
    '  <!-- 幹 -->',
    '  <path d="M 100 179 Q 105 152 106 120 L 105 66 L 123 66 L 122 120 Q 123 152 130 179 Z" fill="#9e6d43" stroke="#3a332c" stroke-width="4.2" stroke-linejoin="round"/>',
    '  <g fill="none" stroke="#6b4527" stroke-width="2.6" stroke-linecap="round">',
    '    <path d="M 110 84 Q 108 98 110 112"/>',
    '    <path d="M 116 92 Q 117 108 115 122"/>',
    '    <path d="M 111 138 Q 113 152 111 166"/>',
    '  </g>',
    '  <g fill="none" stroke="#d4ab82" stroke-width="2.4" stroke-linecap="round">',
    '    <path d="M 107 96 Q 106 110 107 124"/>',
    '    <path d="M 119 140 Q 120 152 119 164"/>',
    '  </g>',
    '  <!-- 根 -->',
    '  <g fill="none" stroke-linecap="round">',
    '    <path d="M 104 174 Q 94 177 86 184" stroke="#3a332c" stroke-width="15"/>',
    '    <path d="M 104 174 Q 94 177 86 184" stroke="#9e6d43" stroke-width="8.5"/>',
    '    <path d="M 126 174 Q 138 177 146 184" stroke="#3a332c" stroke-width="15"/>',
    '    <path d="M 126 174 Q 138 177 146 184" stroke="#9e6d43" stroke-width="8.5"/>',
    '  </g>',
    '  <!-- 手前の葉のかたまり -->',
    '  <ellipse cx="113" cy="57" rx="17" ry="12" fill="#68a365" stroke="#3a332c" stroke-width="4.2"/>',
    '  <ellipse cx="109" cy="53" rx="9" ry="5" fill="#b5dcb0"/>',
    '  <!-- 木の枝先の葉 -->',
    '  <g fill="#b5dcb0" stroke="#3a332c" stroke-width="3.2" stroke-linejoin="round">',
    '    <path d="M 166 66 q 9 -7 15 0 q -7 8 -15 0 z"/>',
    '    <path d="M 72 70 q -10 -6 -15 1 q 8 7 15 -1 z"/>',
    '    <path d="M 172 138 q 8 -4 12 3 q -8 5 -12 -3 z"/>',
    '  </g>',
    '  <!-- 人（木にもたれてひと休み） -->',
    '  <g>',
    '    <path d="M 37 126 L 35 160 Q 35 166 41 166 L 48 166 Q 50 160 50 126 Z" fill="#2d5478" stroke="#3a332c" stroke-width="4" stroke-linejoin="round"/>',
    '    <path d="M 52 126 L 53 166 L 60 166 Q 64 164 63 158 L 62 126 Z" fill="#2d5478" stroke="#3a332c" stroke-width="4" stroke-linejoin="round"/>',
    '    <path d="M 30 162 Q 30 157 36 157 L 48 157 L 50 168 Q 40 173 31 169 Z" fill="#6b4527" stroke="#3a332c" stroke-width="3.8" stroke-linejoin="round"/>',
    '    <path d="M 53 157 L 61 157 Q 68 157 68 164 Q 68 170 60 170 L 53 168 Z" fill="#6b4527" stroke="#3a332c" stroke-width="3.8" stroke-linejoin="round"/>',
    '    <path d="M 40 66 Q 50 60 64 64 Q 69 78 68 100 Q 68 116 64 132 L 36 132 Q 33 112 34 94 Q 35 78 40 66 Z" fill="#4d7ea8" stroke="#3a332c" stroke-width="4.2" stroke-linejoin="round"/>',
    '    <path d="M 64 70 Q 68 92 64 126 L 60 126 Q 64 96 60 72 Z" fill="#2d5478" opacity="0.7"/>',
    '    <path d="M 40 78 Q 37 94 38 112 Q 40 100 43 84 Z" fill="#9fc3e0" opacity="0.75"/>',
    '    <path d="M 44 64 L 52 80 L 60 63 L 57 62 L 52 73 L 47 63 Z" fill="#fff6e8" stroke="#3a332c" stroke-width="3" stroke-linejoin="round"/>',
    '    <path d="M 35 117 L 68 115 L 68 127 L 35 129 Z" fill="#e8b84b" stroke="#3a332c" stroke-width="3.8" stroke-linejoin="round"/>',
    '    <path d="M 36 121 L 67 119" stroke="#b58524" stroke-width="2.6" fill="none"/>',
    '    <circle cx="38" cy="123" r="5" fill="#e8b84b" stroke="#3a332c" stroke-width="3.2"/>',
    '    <path d="M 43 67 Q 33 82 22 101 L 31 111 Q 43 95 52 78 Z" fill="#4d7ea8" stroke="#3a332c" stroke-width="4.2" stroke-linejoin="round"/>',
    '    <circle cx="20.5" cy="110.5" r="5.8" fill="#f4dec2" stroke="#3a332c" stroke-width="3.6"/>',
    '    <path d="M 62 66 Q 72 80 70 102 L 60 107 Q 62 88 56 74 Z" fill="#4d7ea8" stroke="#3a332c" stroke-width="4.2" stroke-linejoin="round"/>',
    '    <circle cx="64.5" cy="109.5" r="5.5" fill="#f4dec2" stroke="#3a332c" stroke-width="3.6"/>',
    '    <circle cx="54" cy="50" r="14.5" fill="#f4dec2" stroke="#3a332c" stroke-width="4"/>',
    '    <path d="M 39.5 47 Q 38 32 54 31 Q 70 32 68.5 47 Q 64 40 54 38 Q 44 39 39.5 47 Z" fill="#6b4527" stroke="#3a332c" stroke-width="3.6" stroke-linejoin="round"/>',
    '    <circle cx="61" cy="30" r="5.2" fill="#6b4527" stroke="#3a332c" stroke-width="3.2"/>',
    '    <path d="M 45 51 Q 48.5 55 52 51" fill="none" stroke="#3a332c" stroke-width="2.8" stroke-linecap="round"/>',
    '    <path d="M 57 51 Q 60.5 55 64 51" fill="none" stroke="#3a332c" stroke-width="2.8" stroke-linecap="round"/>',
    '    <path d="M 50 59 Q 54.5 63.5 59 59" fill="none" stroke="#3a332c" stroke-width="2.8" stroke-linecap="round"/>',
    '    <ellipse cx="44.5" cy="57" rx="3.2" ry="2.2" fill="#e88c8c" opacity="0.7"/>',
    '    <ellipse cx="63.5" cy="57" rx="3.2" ry="2.2" fill="#e88c8c" opacity="0.7"/>',
    '  </g>',
    '  <!-- 草の芽 -->',
    '  <g fill="none" stroke="#3f7340" stroke-width="3.2" stroke-linecap="round" stroke-linejoin="round">',
    '    <path d="M 28 178 Q 26 171 22 169"/>',
    '    <path d="M 28 178 Q 30 170 34 168"/>',
    '    <path d="M 74 175 Q 72 168 68 166"/>',
    '    <path d="M 74 175 Q 76 167 80 165"/>',
    '    <path d="M 150 176 Q 148 169 144 167"/>',
    '    <path d="M 150 176 Q 152 168 156 166"/>',
    '  </g>',
    '</g>'
  ].join('\n');

  var KYU_ANCIENT = [
    /* 0: 亻 頭〜背中・腕（右上→左下） */
    { d: 'M 32.1 15.1 Q 29.8 19.6 27.4 23.2 Q 25.4 26.2 23.4 29.8 Q 20.6 35.6 17.4 43 Q 15.6 48.4 13 51.8 Q 11.2 54 9.6 55.3' },
    /* 1: 亻 胴〜脚（上→下） */
    { d: 'M 24.1 39 Q 23.4 46 23.6 52 Q 23.4 60 24 68 Q 24.7 78 25 86' },
    /* 2: 木 上枝（左→右） */
    { d: 'M 34.5 35.6 Q 42 33.6 49 34.4 Q 58 32.6 66 33.4 Q 75 33 83.4 32.8' },
    /* 3: 木 幹（上→下） */
    { d: 'M 56.4 12.8 Q 55.6 24 56 34 Q 56.8 44 56.6 54 Q 57 64 57.4 74 Q 57.8 81 57.9 87.6' },
    /* 4: 木 左の根・枝（右上→左下） */
    { d: 'M 57.3 35.2 Q 54 41 50.6 46.4 Q 47.6 51.4 44.6 56 Q 41.4 61 38.4 65 Q 35.4 69 32.1 72.3' },
    /* 5: 木 右の根・枝（左上→右下） */
    { d: 'M 58.8 34.9 Q 62.6 40.4 66.4 45.6 Q 70.4 50.8 74.6 55 Q 78.6 59.6 82.4 63.6 Q 85.4 66.8 88.1 70' }
  ];

  window.APP17_V2_ITEMS.push(
    /* 休（亻＋木・左右配置） */
    {
      char: '休',
      mode: 'ideograph',
      components: [
        { glyph: '亻', label: 'ひと' },
        { glyph: '木', label: 'き' }
      ],
      illustrationParts: [
        { part: '亻', box: { x: -32, y: 10, w: 190, h: 180 }, preserveAspectRatio: 'none' },
        { part: '木', box: { x: 38, y: 4, w: 158, h: 192 }, preserveAspectRatio: 'none' }
      ],
      ancientStrokes: KYU_ANCIENT
    },
    {
      char: '集',
      mode: 'ideograph',
      components: [
        { glyph: '隹', label: 'とり' },
        { glyph: '木', label: 'き' }
      ]
    },
    {
      char: '寒',
      mode: 'ideograph',
      components: [
        { glyph: '宀', label: 'やね' },
        { glyph: '艹・人', label: 'わらと人' },
        { glyph: '仌', label: 'こおり' }
      ]
    }
  );
})();
