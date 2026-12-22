/* app17 v2 小1 くらし・学校・色（バッチ 1-4: 20字）
 * 象形: 夕・文・玉・王・車・糸・白
 * 指事: 音・本
 * 会意: 学・先・青・赤・正
 * 形声: 年・字・校・町・村（年は甲骨文一体、字・校・町・村は部品合成＋部品古文字）
 * 各字の最古古文字（甲骨文・金文・小篆）の姿勢・シルエットに一致させた図鑑トーンSVG。
 * 統一パレット（和紙 / 水 / 葉 / 木・土 / 太陽 / 金 / 肌 / 岩 / 藍 / 桃）＋墨線 #3a332c。
 */
window.APP17_V2_ITEMS = window.APP17_V2_ITEMS || [];

(function () {
  'use strict';

  function sparkle(cx, cy, s) {
    var k = +(s * 0.26).toFixed(1);
    var pts = [
      [cx, cy - s], [cx + k, cy - k], [cx + s, cy], [cx + k, cy + k],
      [cx, cy + s], [cx - k, cy + k], [cx - s, cy], [cx - k, cy - k]
    ];
    return '<path d="M ' + pts.map(function (p) { return p[0] + ' ' + p[1]; }).join(' L ') +
      ' Z" fill="#fdfaf3" stroke="#3a332c" stroke-width="2.2"/>';
  }

  /* =========================================================
     年 — 稲穂を背に載せて運ぶ人（甲骨文「年」の禾＋人に一致）
     ========================================================= */
  var NEN_SVG = [
    '<g stroke-linecap="round" stroke-linejoin="round">',
    '  <!-- 稲穂の茎（背にまっすぐ立てる） -->',
    '  <path d="M 96 24 C 99 20 103 20 106 24 C 108 62 109 98 110 126 L 96 128 C 96 96 95 60 96 24 Z" fill="#e8b84b" stroke="#3a332c" stroke-width="4.8"/>',
    '  <path d="M 100 32 C 100 66 101 98 102 122" fill="none" stroke="#fae39e" stroke-width="3.2"/>',
    '  <!-- 垂れる稲穂 -->',
    '  <path d="M 96 26 C 86 20 72 26 64 42 C 58 54 56 66 62 76 C 70 66 80 58 92 56 C 98 50 100 38 96 26 Z" fill="#e8b84b" stroke="#3a332c" stroke-width="4.8"/>',
    '  <g fill="#fae39e" stroke="#3a332c" stroke-width="3.2">',
    '    <ellipse cx="80" cy="36" rx="7" ry="5" transform="rotate(-32 80 36)"/>',
    '    <ellipse cx="70" cy="46" rx="7" ry="5" transform="rotate(-46 70 46)"/>',
    '    <ellipse cx="64" cy="58" rx="7" ry="5" transform="rotate(-62 64 58)"/>',
    '    <ellipse cx="62" cy="70" rx="6.5" ry="4.6" transform="rotate(-76 62 70)"/>',
    '  </g>',
    '  <!-- 稲の葉（左右へ張る） -->',
    '  <path d="M 96 62 C 86 58 74 48 64 32 C 60 26 68 22 74 28 C 84 42 94 52 100 56 Z" fill="#68a365" stroke="#3a332c" stroke-width="4.6"/>',
    '  <path d="M 106 72 C 118 70 132 60 144 42 C 148 36 156 42 150 50 C 138 68 122 78 108 82 Z" fill="#68a365" stroke="#3a332c" stroke-width="4.6"/>',
    '  <path d="M 104 84 C 116 86 128 96 138 110 C 142 116 134 122 128 116 C 118 104 110 96 102 92 Z" fill="#68a365" stroke="#3a332c" stroke-width="4.4"/>',
    '  <!-- 赤い結び -->',
    '  <rect x="90" y="108" width="28" height="12" rx="6" fill="#e36846" stroke="#3a332c" stroke-width="4.2"/>',
    '  <path d="M 96 114 L 112 114" fill="none" stroke="#f8b195" stroke-width="2.6"/>',
    '  <!-- 運ぶ人（背を丸めて稲穂を支える） -->',
    '  <path d="M 86 142 C 80 154 78 166 80 175 L 92 177 C 92 166 94 158 100 150 Z" fill="#4d7ea8" stroke="#3a332c" stroke-width="5"/>',
    '  <path d="M 112 142 C 120 152 126 162 130 173 L 142 169 C 136 158 128 146 120 136 Z" fill="#4d7ea8" stroke="#3a332c" stroke-width="5"/>',
    '  <ellipse cx="78" cy="179" rx="12" ry="6.5" fill="#f4dec2" stroke="#3a332c" stroke-width="4.4"/>',
    '  <ellipse cx="136" cy="175" rx="12" ry="6.5" transform="rotate(-14 136 175)" fill="#f4dec2" stroke="#3a332c" stroke-width="4.4"/>',
    '  <!-- 胴（右へ傾けて運ぶ） -->',
    '  <path d="M 104 116 C 92 122 82 136 80 150 C 90 160 112 162 128 152 C 130 140 126 126 118 116 C 114 112 108 112 104 116 Z" fill="#4d7ea8" stroke="#3a332c" stroke-width="5.2"/>',
    '  <path d="M 112 120 C 118 130 120 140 118 150" fill="none" stroke="#9fc3e0" stroke-width="3.6"/>',
    '  <path d="M 84 148 C 96 154 112 154 124 148" fill="none" stroke="#f4dec2" stroke-width="4.2"/>',
    '  <!-- 腕を上げて茎を持つ -->',
    '  <path d="M 110 120 C 114 106 112 96 106 92" fill="none" stroke="#3a332c" stroke-width="19"/>',
    '  <path d="M 110 120 C 114 106 112 96 106 92" fill="none" stroke="#f4dec2" stroke-width="10"/>',
    '  <circle cx="104" cy="92" r="8" fill="#f4dec2" stroke="#3a332c" stroke-width="4.2"/>',
    '  <!-- 頭（右へ向けて支える） -->',
    '  <circle cx="128" cy="132" r="14" fill="#f4dec2" stroke="#3a332c" stroke-width="4.8"/>',
    '  <path d="M 116 128 C 118 112 138 112 142 126 C 136 120 124 120 116 128 Z" fill="#3a332c" stroke="#3a332c" stroke-width="3.6"/>',
    '  <circle cx="124" cy="134" r="2.4" fill="#3a332c"/>',
    '  <path d="M 130 139 C 132 141 135 141 137 139" fill="none" stroke="#3a332c" stroke-width="2.6"/>',
    '  ' + sparkle(46, 110, 4.6),
    '  ' + sparkle(160, 96, 4.2),
    '</g>'
  ].join('');

  /* =========================================================
     夕 — 宵の三日月（甲骨文「夕」の開いた三日月の向きに一致）
     ========================================================= */
  var YU_SVG = [
    '<g stroke-linecap="round" stroke-linejoin="round">',
    '  <!-- 三日月 -->',
    '  <path d="M 88 16 C 132 26 162 62 158 106 C 154 150 118 180 70 186 C 94 164 112 138 112 106 C 112 76 102 44 88 16 Z" fill="#e8b84b" stroke="#3a332c" stroke-width="5.5"/>',
    '  <path d="M 124 38 C 146 64 152 98 144 128 C 138 148 122 166 100 178" fill="none" stroke="#fae39e" stroke-width="5"/>',
    '  <path d="M 104 44 C 118 72 124 104 118 134 C 114 152 104 168 92 178" fill="none" stroke="#b58524" stroke-width="3.4"/>',
    '  <!-- おやすみの顔 -->',
    '  <path d="M 124 98 C 127 102 132 102 135 98" fill="none" stroke="#3a332c" stroke-width="3"/>',
    '  <path d="M 124 114 C 127 117 131 117 134 114" fill="none" stroke="#3a332c" stroke-width="2.6"/>',
    '  <circle cx="136" cy="106" r="4" fill="#f8b195"/>',
    '  <!-- 宵の星 -->',
    '  ' + sparkle(54, 52, 6),
    '  ' + sparkle(162, 44, 5),
    '  ' + sparkle(44, 146, 4.6),
    '</g>'
  ].join('');

  /* =========================================================
     音 — 響く青銅の鉦（金文「音」の横棒＋三角＋左右の飾り＋底の器に一致）
     ========================================================= */
  var ON_SVG = [
    '<g stroke-linecap="round" stroke-linejoin="round">',
    '  <!-- 上の横棒（両端が尖る） -->',
    '  <path d="M 26 38 C 50 31 84 28 100 30 C 116 28 150 31 174 38 C 180 40 178 48 170 48 C 148 43 116 43 100 45 C 84 43 52 43 30 48 C 22 48 20 40 26 38 Z" fill="#e8b84b" stroke="#3a332c" stroke-width="5"/>',
    '  <path d="M 40 41 C 64 36 86 34 100 36 C 114 34 138 36 160 41" fill="none" stroke="#fae39e" stroke-width="3.2"/>',
    '  <!-- 垂れ下がる三角の舌 -->',
    '  <path d="M 86 48 C 92 48 108 48 114 48 L 104 78 C 102 83 98 83 96 78 Z" fill="#b58524" stroke="#3a332c" stroke-width="4.5"/>',
    '  <path d="M 95 53 L 100 68" fill="none" stroke="#fae39e" stroke-width="2.8"/>',
    '  <!-- 左右の飾り玉 -->',
    '  <circle cx="58" cy="84" r="15" fill="#b58524" stroke="#3a332c" stroke-width="4.8"/>',
    '  <circle cx="58" cy="84" r="6" fill="#fae39e" stroke="#3a332c" stroke-width="3.2"/>',
    '  <circle cx="142" cy="84" r="15" fill="#b58524" stroke="#3a332c" stroke-width="4.8"/>',
    '  <circle cx="142" cy="84" r="6" fill="#fae39e" stroke="#3a332c" stroke-width="3.2"/>',
    '  <!-- 底の丸い器（音を響かせる鉦） -->',
    '  <path d="M 56 104 C 50 132 54 162 72 176 C 88 187 112 187 128 176 C 146 162 150 132 144 104 C 138 96 122 94 108 96 L 108 110 C 122 108 132 110 134 118 C 136 138 128 156 114 164 C 104 170 96 170 86 164 C 72 156 64 138 66 118 C 68 110 78 108 92 110 L 92 96 C 78 94 62 96 56 104 Z" fill="#e8b84b" stroke="#3a332c" stroke-width="5.2"/>',
    '  <path d="M 68 120 C 66 140 72 158 86 168" fill="none" stroke="#fae39e" stroke-width="4"/>',
    '  <path d="M 132 120 C 134 140 128 158 114 168" fill="none" stroke="#b58524" stroke-width="3.4"/>',
    '  <path d="M 80 132 C 92 127 108 127 120 132 C 125 135 125 143 120 146 C 108 151 92 151 80 146 C 75 143 75 135 80 132 Z" fill="#b58524" stroke="#3a332c" stroke-width="4.4"/>',
    '  <path d="M 86 137 C 96 134 106 134 116 138" fill="none" stroke="#fae39e" stroke-width="2.8"/>',
    '  <!-- 音のきらめき -->',
    '  ' + sparkle(36, 130, 4.8),
    '  ' + sparkle(164, 132, 4.4),
    '  ' + sparkle(160, 58, 3.8),
    '</g>'
  ].join('');

  /* =========================================================
     文 — 文様をまとう人（甲骨文「文」の胸の交差文様・広げた腕に一致）
     ========================================================= */
  var BUN_SVG = [
    '<g stroke-linecap="round" stroke-linejoin="round">',
    '  <!-- 脚（左右へ開く） -->',
    '  <path d="M 86 132 C 80 148 76 162 74 175 L 90 177 C 92 164 96 152 102 140 Z" fill="#4d7ea8" stroke="#3a332c" stroke-width="5"/>',
    '  <path d="M 114 132 C 120 148 126 162 130 175 L 146 173 C 142 158 134 144 126 132 Z" fill="#4d7ea8" stroke="#3a332c" stroke-width="5"/>',
    '  <ellipse cx="76" cy="179" rx="12" ry="6.2" fill="#f4dec2" stroke="#3a332c" stroke-width="4.4"/>',
    '  <ellipse cx="140" cy="178" rx="12" ry="6.2" fill="#f4dec2" stroke="#3a332c" stroke-width="4.4"/>',
    '  <!-- 両腕（左右下へ広げる） -->',
    '  <path d="M 84 76 C 72 82 56 94 42 108 C 36 114 44 122 52 116 C 66 106 80 96 92 90 Z" fill="#4d7ea8" stroke="#3a332c" stroke-width="4.8"/>',
    '  <circle cx="44" cy="113" r="8.5" fill="#f4dec2" stroke="#3a332c" stroke-width="4.2"/>',
    '  <path d="M 116 76 C 128 82 144 94 158 108 C 164 114 156 122 148 116 C 134 106 120 96 108 90 Z" fill="#4d7ea8" stroke="#3a332c" stroke-width="4.8"/>',
    '  <circle cx="156" cy="113" r="8.5" fill="#f4dec2" stroke="#3a332c" stroke-width="4.2"/>',
    '  <!-- 文様のある胴 -->',
    '  <path d="M 82 68 C 94 62 108 62 118 70 C 124 88 124 110 118 136 L 84 136 C 78 110 76 88 82 68 Z" fill="#4d7ea8" stroke="#3a332c" stroke-width="5.2"/>',
    '  <path d="M 120 80 C 122 96 121 114 117 130" fill="none" stroke="#2d5478" stroke-width="3.4"/>',
    '  <path d="M 87 74 C 85 92 86 110 90 126" fill="none" stroke="#9fc3e0" stroke-width="3.6"/>',
    '  <!-- 胸の文様（菱形と交差線） -->',
    '  <path d="M 100 82 L 120 104 L 100 126 L 80 104 Z" fill="#fff6e8" stroke="#3a332c" stroke-width="4"/>',
    '  <path d="M 86 88 L 114 120 M 114 88 L 86 120" fill="none" stroke="#e36846" stroke-width="4.4"/>',
    '  <circle cx="100" cy="104" r="7" fill="#e8b84b" stroke="#3a332c" stroke-width="3.4"/>',
    '  <!-- 頭と交差した髪飾り -->',
    '  <path d="M 78 30 L 122 48 M 122 30 L 78 48" fill="none" stroke="#3a332c" stroke-width="10"/>',
    '  <path d="M 78 30 L 122 48 M 122 30 L 78 48" fill="none" stroke="#9e6d43" stroke-width="5.2"/>',
    '  <circle cx="100" cy="42" r="15" fill="#f4dec2" stroke="#3a332c" stroke-width="4.8"/>',
    '  <path d="M 86 38 C 88 22 112 22 114 38 C 106 30 94 30 86 38 Z" fill="#3a332c" stroke="#3a332c" stroke-width="3.6"/>',
    '  <circle cx="94" cy="43" r="2.4" fill="#3a332c"/>',
    '  <circle cx="106" cy="43" r="2.4" fill="#3a332c"/>',
    '  <path d="M 95 51 C 98 54 102 54 105 51" fill="none" stroke="#3a332c" stroke-width="2.6"/>',
    '  <ellipse cx="88" cy="49" rx="4" ry="2.6" fill="#f8b195"/>',
    '  <ellipse cx="112" cy="49" rx="4" ry="2.6" fill="#f8b195"/>',
    '  ' + sparkle(38, 68, 4.4),
    '  ' + sparkle(162, 74, 4.4),
    '</g>'
  ].join('');

  /* =========================================================
     学 — 交差した筆と学び舎の屋根で学ぶ子（甲骨文「學」の骨格に一致）
     ========================================================= */
  var GAKU_SVG = [
    '<g stroke-linecap="round" stroke-linejoin="round">',
    '  <!-- 交差した二本の筆（甲骨文「學」の上の✕） -->',
    '  <path d="M 74 22 L 128 76" fill="none" stroke="#3a332c" stroke-width="18"/>',
    '  <path d="M 74 22 L 128 76" fill="none" stroke="#d4ab82" stroke-width="10"/>',
    '  <path d="M 78 26 L 120 68" fill="none" stroke="#fff6e8" stroke-width="3.2"/>',
    '  <path d="M 116 64 L 132 80 C 136 84 132 90 126 88 L 112 76 Z" fill="#3a332c" stroke="#3a332c" stroke-width="4"/>',
    '  <path d="M 126 22 L 72 76" fill="none" stroke="#3a332c" stroke-width="18"/>',
    '  <path d="M 126 22 L 72 76" fill="none" stroke="#d4ab82" stroke-width="10"/>',
    '  <path d="M 122 26 L 80 68" fill="none" stroke="#fff6e8" stroke-width="3.2"/>',
    '  <path d="M 84 64 L 68 80 C 64 84 68 90 74 88 L 88 76 Z" fill="#3a332c" stroke="#3a332c" stroke-width="4"/>',
    '  <!-- 学び舎の屋根（∧）と二本の柱 -->',
    '  <path d="M 58 120 C 60 114 66 108 74 100 L 94 84 C 98 80 102 80 106 84 L 126 100 C 134 108 140 114 142 120 C 146 128 138 134 130 128 L 106 110 L 100 106 L 94 110 L 70 128 C 62 134 54 128 58 120 Z" fill="#9e6d43" stroke="#3a332c" stroke-width="5.2"/>',
    '  <path d="M 70 112 C 80 102 92 94 100 88 C 108 94 120 102 130 112" fill="none" stroke="#d4ab82" stroke-width="3.6"/>',
    '  <path d="M 68 126 C 66 142 66 162 68 182 L 84 182 C 82 162 82 142 86 122 Z" fill="#9e6d43" stroke="#3a332c" stroke-width="5"/>',
    '  <path d="M 132 126 C 134 142 134 162 132 182 L 116 182 C 118 162 118 142 114 122 Z" fill="#9e6d43" stroke="#3a332c" stroke-width="5"/>',
    '  <path d="M 73 132 C 73 148 73 164 74 176" fill="none" stroke="#d4ab82" stroke-width="3.2"/>',
    '  <path d="M 127 132 C 127 148 127 164 126 176" fill="none" stroke="#d4ab82" stroke-width="3.2"/>',
    '  <!-- 屋根の下で学ぶ子 -->',
    '  <circle cx="100" cy="140" r="14" fill="#f4dec2" stroke="#3a332c" stroke-width="4.8"/>',
    '  <path d="M 87 136 C 88 122 112 122 113 136 C 106 129 94 129 87 136 Z" fill="#3a332c" stroke="#3a332c" stroke-width="3.6"/>',
    '  <circle cx="95" cy="141" r="2.4" fill="#3a332c"/>',
    '  <circle cx="105" cy="141" r="2.4" fill="#3a332c"/>',
    '  <path d="M 96 148 C 99 152 101 152 104 148" fill="none" stroke="#3a332c" stroke-width="2.6"/>',
    '  <ellipse cx="89" cy="147" rx="3.8" ry="2.4" fill="#f8b195"/>',
    '  <ellipse cx="111" cy="147" rx="3.8" ry="2.4" fill="#f8b195"/>',
    '  <!-- 地面の帯 -->',
    '  <path d="M 62 180 C 78 176 122 176 138 180 C 144 182 142 186 134 186 L 66 186 C 58 186 56 182 62 180 Z" fill="#68a365" stroke="#3a332c" stroke-width="4.4"/>',
    '  ' + sparkle(40, 62, 4.6),
    '  ' + sparkle(160, 58, 4.2),
    '</g>'
  ].join('');

  /* =========================================================
     先 — 足あとを頭に頂き先へ歩む人（甲骨文「先」の止＋人に一致）
     ========================================================= */
  var SEN_SVG = [
    '<g stroke-linecap="round" stroke-linejoin="round">',
    '  <!-- 上に載る足（甲骨文「先」の止） -->',
    '  <path d="M 100 18 C 108 18 112 28 110 42 C 116 30 124 24 130 28 C 136 32 134 44 126 54 C 122 60 122 68 124 76 C 126 84 120 92 112 92 L 88 92 C 80 92 74 86 74 78 C 74 68 78 58 86 50 C 88 44 90 34 92 28 C 94 21 96 18 100 18 Z" fill="#f4dec2" stroke="#3a332c" stroke-width="5"/>',
    '  <path d="M 92 52 C 96 48 102 48 106 52" fill="none" stroke="#d6b692" stroke-width="3.2"/>',
    '  <path d="M 78 82 C 90 78 110 78 122 82" fill="none" stroke="#e36846" stroke-width="4.6"/>',
    '  <circle cx="100" cy="60" r="4" fill="#f8b195"/>',
    '  <!-- 先を歩く人 -->',
    '  <path d="M 78 100 C 62 102 46 106 34 110 C 28 112 30 122 38 120 C 54 116 68 114 84 112 Z" fill="#4d7ea8" stroke="#3a332c" stroke-width="4.8"/>',
    '  <circle cx="34" cy="114" r="8" fill="#f4dec2" stroke="#3a332c" stroke-width="4.2"/>',
    '  <path d="M 122 100 C 138 102 154 106 166 110 C 172 112 170 122 162 120 C 146 116 132 114 116 112 Z" fill="#4d7ea8" stroke="#3a332c" stroke-width="4.8"/>',
    '  <circle cx="166" cy="114" r="8" fill="#f4dec2" stroke="#3a332c" stroke-width="4.2"/>',
    '  <path d="M 88 100 C 100 96 112 98 118 108 C 122 124 122 142 118 154 L 86 154 C 82 138 82 118 88 100 Z" fill="#4d7ea8" stroke="#3a332c" stroke-width="5.2"/>',
    '  <path d="M 94 108 C 92 122 93 138 97 148" fill="none" stroke="#9fc3e0" stroke-width="3.6"/>',
    '  <!-- 前に踏み出す脚 -->',
    '  <path d="M 106 150 C 114 162 122 170 132 177 L 142 169 C 132 160 124 150 118 140 Z" fill="#4d7ea8" stroke="#3a332c" stroke-width="5"/>',
    '  <ellipse cx="138" cy="175" rx="12" ry="6.2" transform="rotate(18 138 175)" fill="#f4dec2" stroke="#3a332c" stroke-width="4.4"/>',
    '  <path d="M 92 150 C 86 162 80 170 72 177 L 62 169 C 72 160 80 150 86 140 Z" fill="#4d7ea8" stroke="#3a332c" stroke-width="5"/>',
    '  <ellipse cx="66" cy="175" rx="12" ry="6.2" transform="rotate(-18 66 175)" fill="#f4dec2" stroke="#3a332c" stroke-width="4.4"/>',
    '  <!-- 頭 -->',
    '  <circle cx="102" cy="118" r="14" fill="#f4dec2" stroke="#3a332c" stroke-width="4.8"/>',
    '  <path d="M 88 114 C 90 98 114 98 116 114 C 108 106 96 106 88 114 Z" fill="#3a332c" stroke="#3a332c" stroke-width="3.6"/>',
    '  <circle cx="98" cy="118" r="2.4" fill="#3a332c"/>',
    '  <circle cx="108" cy="118" r="2.4" fill="#3a332c"/>',
    '  <path d="M 98 126 C 101 129 105 129 108 126" fill="none" stroke="#3a332c" stroke-width="2.6"/>',
    '  ' + sparkle(46, 42, 4.6),
    '  ' + sparkle(156, 44, 4.2),
    '  ' + sparkle(40, 154, 4),
    '</g>'
  ].join('');

  /* =========================================================
     本 — 根元に金の印を打った大木（金文「本」の根の強調に一致）
     ========================================================= */
  var HON_SVG = [
    '<g stroke-linecap="round" stroke-linejoin="round">',
    '  <!-- 左右に伸びる枝 -->',
    '  <path d="M 90 118 C 80 98 68 76 58 56 C 54 48 64 42 70 50 C 82 68 94 88 102 106 Z" fill="#9e6d43" stroke="#3a332c" stroke-width="4.8"/>',
    '  <path d="M 110 118 C 120 98 132 76 142 56 C 146 48 136 42 130 50 C 118 68 106 88 98 106 Z" fill="#9e6d43" stroke="#3a332c" stroke-width="4.8"/>',
    '  <!-- 幹 -->',
    '  <path d="M 88 62 C 88 90 88 116 90 142 L 110 142 C 112 116 112 90 112 62 C 108 56 92 56 88 62 Z" fill="#9e6d43" stroke="#3a332c" stroke-width="5"/>',
    '  <path d="M 96 72 C 95 94 95 116 96 136" fill="none" stroke="#d4ab82" stroke-width="3.6"/>',
    '  <path d="M 104 72 C 105 94 105 116 104 136" fill="none" stroke="#6b4527" stroke-width="2.8"/>',
    '  <!-- 葉のクラウン -->',
    '  <ellipse cx="100" cy="34" rx="24" ry="20" fill="#68a365" stroke="#3a332c" stroke-width="5"/>',
    '  <ellipse cx="66" cy="42" rx="19" ry="17" transform="rotate(-20 66 42)" fill="#68a365" stroke="#3a332c" stroke-width="5"/>',
    '  <ellipse cx="134" cy="42" rx="19" ry="17" transform="rotate(20 134 42)" fill="#68a365" stroke="#3a332c" stroke-width="5"/>',
    '  <ellipse cx="82" cy="64" rx="13" ry="12" fill="#68a365" stroke="#3a332c" stroke-width="4.6"/>',
    '  <ellipse cx="118" cy="64" rx="13" ry="12" fill="#68a365" stroke="#3a332c" stroke-width="4.6"/>',
    '  <ellipse cx="97" cy="27" rx="13" ry="6" fill="#b5dcb0"/>',
    '  <ellipse cx="59" cy="36" rx="9" ry="5" transform="rotate(-20 59 36)" fill="#b5dcb0"/>',
    '  <path d="M 100 24 C 100 36 100 46 100 56 M 76 44 C 84 46 90 48 94 52 M 124 44 C 116 46 110 48 106 52" fill="none" stroke="#3f7340" stroke-width="2.8"/>',
    '  <!-- 大きく張り出す根 -->',
    '  <path d="M 92 140 C 78 150 64 162 54 176 C 48 183 58 188 66 182 C 78 172 90 162 102 154 Z" fill="#9e6d43" stroke="#3a332c" stroke-width="4.8"/>',
    '  <path d="M 108 140 C 122 150 136 162 146 176 C 152 183 142 188 134 182 C 122 172 110 162 98 154 Z" fill="#9e6d43" stroke="#3a332c" stroke-width="4.8"/>',
    '  <path d="M 96 148 C 96 160 96 172 98 182 C 99 187 109 187 108 182 C 106 172 106 160 104 148 Z" fill="#9e6d43" stroke="#3a332c" stroke-width="4.4"/>',
    '  <path d="M 60 176 C 72 168 84 160 94 152" fill="none" stroke="#d4ab82" stroke-width="3.2"/>',
    '  <path d="M 140 176 C 128 168 116 160 106 152" fill="none" stroke="#6b4527" stroke-width="2.8"/>',
    '  <!-- 根元の金の印 -->',
    '  <circle cx="100" cy="146" r="12" fill="#e8b84b" stroke="#3a332c" stroke-width="4.4"/>',
    '  <circle cx="100" cy="146" r="5" fill="#fae39e" stroke="#3a332c" stroke-width="2.8"/>',
    '  <path d="M 100 130 L 100 122 M 88 135 L 82 129 M 112 135 L 118 129" fill="none" stroke="#e8b84b" stroke-width="4.4"/>',
    '  ' + sparkle(42, 86, 4.4),
    '  ' + sparkle(158, 90, 4.2),
    '</g>'
  ].join('');

  /* =========================================================
     玉 — 朱の紐に連なる三つの翡翠（甲骨文「玉」の三横画＋縦の紐に一致）
     ========================================================= */
  var GYOKU_SVG = [
    '<g stroke-linecap="round" stroke-linejoin="round">',
    '  <!-- 朱の紐（縦の一本） -->',
    '  <path d="M 100 22 L 100 180" fill="none" stroke="#3a332c" stroke-width="12"/>',
    '  <path d="M 100 22 L 100 180" fill="none" stroke="#e36846" stroke-width="6"/>',
    '  <path d="M 98 26 L 98 176" fill="none" stroke="#f8b195" stroke-width="2"/>',
    '  <!-- 上の翡翠 -->',
    '  <path d="M 38 54 C 66 48 134 48 162 54 C 170 56 170 70 162 72 C 134 78 66 78 38 72 C 30 70 30 56 38 54 Z" fill="#68a365" stroke="#3a332c" stroke-width="5.2"/>',
    '  <path d="M 48 60 C 74 55 126 55 152 60" fill="none" stroke="#b5dcb0" stroke-width="4"/>',
    '  <path d="M 46 68 C 74 73 126 73 154 68" fill="none" stroke="#3f7340" stroke-width="2.8"/>',
    '  <!-- 中の翡翠（少し小さい） -->',
    '  <path d="M 52 96 C 76 91 124 91 148 96 C 156 98 156 110 148 112 C 124 117 76 117 52 112 C 44 110 44 98 52 96 Z" fill="#68a365" stroke="#3a332c" stroke-width="5"/>',
    '  <path d="M 60 101 C 82 97 118 97 140 101" fill="none" stroke="#b5dcb0" stroke-width="3.6"/>',
    '  <!-- 下の翡翠 -->',
    '  <path d="M 42 136 C 68 130 132 130 158 136 C 166 138 166 152 158 154 C 132 160 68 160 42 154 C 34 152 34 138 42 136 Z" fill="#68a365" stroke="#3a332c" stroke-width="5.2"/>',
    '  <path d="M 52 142 C 78 137 122 137 148 142" fill="none" stroke="#b5dcb0" stroke-width="4"/>',
    '  <path d="M 50 150 C 78 155 122 155 150 150" fill="none" stroke="#3f7340" stroke-width="2.8"/>',
    '  <!-- 紐の結びと房 -->',
    '  <circle cx="100" cy="22" r="8" fill="#e8b84b" stroke="#3a332c" stroke-width="4"/>',
    '  <path d="M 96 20 L 100 25 L 104 20" fill="none" stroke="#fae39e" stroke-width="2.6"/>',
    '  <path d="M 100 168 C 94 174 90 180 88 186 M 100 168 C 106 174 110 180 112 186 M 100 168 L 100 186" fill="none" stroke="#e36846" stroke-width="5.2"/>',
    '  <path d="M 100 168 C 94 174 90 180 88 186 M 100 168 C 106 174 110 180 112 186 M 100 168 L 100 186" fill="none" stroke="#f8b195" stroke-width="1.8"/>',
    '  ' + sparkle(34, 92, 4.4),
    '  ' + sparkle(166, 112, 4.4),
    '  ' + sparkle(168, 42, 4),
    '</g>'
  ].join('');

  /* =========================================================
     王 — 刃を下にした青銅の大斧（甲骨文「王」の三角＋横の結びに一致）
     ========================================================= */
  var OU_SVG = [
    '<g stroke-linecap="round" stroke-linejoin="round">',
    '  <!-- 青銅の大斧 -->',
    '  <path d="M 100 16 C 106 16 110 24 114 38 L 148 154 C 154 166 150 176 138 178 L 62 178 C 50 176 46 166 52 154 L 86 38 C 90 24 94 16 100 16 Z" fill="#8e9aa3" stroke="#3a332c" stroke-width="5.5"/>',
    '  <path d="M 100 32 L 100 164" fill="none" stroke="#5d6870" stroke-width="4"/>',
    '  <path d="M 96 46 L 70 148" fill="none" stroke="#cbd4db" stroke-width="4.2"/>',
    '  <path d="M 104 46 L 130 148" fill="none" stroke="#5d6870" stroke-width="3.2"/>',
    '  <path d="M 58 170 C 78 176 122 176 142 170" fill="none" stroke="#cbd4db" stroke-width="4.4"/>',
    '  <!-- 木の柄と赤い結び -->',
    '  <path d="M 66 56 C 82 52 118 52 134 56 C 140 58 140 70 134 72 C 118 76 82 76 66 72 C 60 70 60 58 66 56 Z" fill="#9e6d43" stroke="#3a332c" stroke-width="5"/>',
    '  <path d="M 74 60 C 88 57 112 57 126 60" fill="none" stroke="#d4ab82" stroke-width="3.4"/>',
    '  <path d="M 84 54 L 84 74 M 100 52 L 100 76 M 116 54 L 116 74" fill="none" stroke="#e36846" stroke-width="4"/>',
    '  <circle cx="100" cy="20" r="8" fill="#e8b84b" stroke="#3a332c" stroke-width="4"/>',
    '  <circle cx="98" cy="18" r="2.6" fill="#fae39e"/>',
    '  ' + sparkle(38, 84, 4.4),
    '  ' + sparkle(162, 96, 4.4),
    '</g>'
  ].join('');

  /* =========================================================
     車 — 反り屋根と二つの車輪の荷車（甲骨文「車」の屋根＋輪＋軸に一致）
     ========================================================= */
  var SHA_SVG = [
    '<g stroke-linecap="round" stroke-linejoin="round">',
    '  <!-- 車の屋根（上の横木・両端反り上がる） -->',
    '  <path d="M 22 64 C 40 50 60 42 80 42 L 120 42 C 140 42 160 50 178 64 C 184 68 178 78 170 74 C 150 62 130 56 112 56 L 88 56 C 70 56 50 62 30 74 C 22 78 16 68 22 64 Z" fill="#9e6d43" stroke="#3a332c" stroke-width="5.2"/>',
    '  <path d="M 36 64 C 54 52 76 46 100 46 C 124 46 146 52 164 64" fill="none" stroke="#d4ab82" stroke-width="3.8"/>',
    '  <!-- 車軸の柱 -->',
    '  <path d="M 94 26 C 98 22 102 22 106 26 L 106 182 C 102 186 98 186 94 182 Z" fill="#9e6d43" stroke="#3a332c" stroke-width="5"/>',
    '  <path d="M 99 34 L 99 176" fill="none" stroke="#d4ab82" stroke-width="3.2"/>',
    '  <path d="M 103 34 L 103 176" fill="none" stroke="#6b4527" stroke-width="2.4"/>',
    '  <circle cx="100" cy="24" r="8" fill="#e8b84b" stroke="#3a332c" stroke-width="4"/>',
    '  <!-- 左の車輪 -->',
    '  <circle cx="58" cy="144" r="30" fill="#9e6d43" stroke="#3a332c" stroke-width="5.2"/>',
    '  <circle cx="58" cy="144" r="20" fill="#fff6e8" stroke="#3a332c" stroke-width="4"/>',
    '  <path d="M 58 126 L 58 162 M 40 144 L 76 144" fill="none" stroke="#9e6d43" stroke-width="7"/>',
    '  <path d="M 58 126 L 58 162 M 40 144 L 76 144" fill="none" stroke="#d4ab82" stroke-width="2.8"/>',
    '  <circle cx="58" cy="144" r="7" fill="#8e9aa3" stroke="#3a332c" stroke-width="3.6"/>',
    '  <!-- 右の車輪 -->',
    '  <circle cx="142" cy="144" r="30" fill="#9e6d43" stroke="#3a332c" stroke-width="5.2"/>',
    '  <circle cx="142" cy="144" r="20" fill="#fff6e8" stroke="#3a332c" stroke-width="4"/>',
    '  <path d="M 142 126 L 142 162 M 124 144 L 160 144" fill="none" stroke="#9e6d43" stroke-width="7"/>',
    '  <path d="M 142 126 L 142 162 M 124 144 L 160 144" fill="none" stroke="#d4ab82" stroke-width="2.8"/>',
    '  <circle cx="142" cy="144" r="7" fill="#8e9aa3" stroke="#3a332c" stroke-width="3.6"/>',
    '  <!-- 横の車軸 -->',
    '  <path d="M 28 138 C 34 134 44 134 52 136 L 148 136 C 156 134 166 134 172 138 C 176 142 174 148 168 150 C 156 152 44 152 32 150 C 26 148 24 142 28 138 Z" fill="#6b4527" stroke="#3a332c" stroke-width="4.8"/>',
    '  <path d="M 40 141 C 70 139 130 139 160 141" fill="none" stroke="#d4ab82" stroke-width="2.8"/>',
    '  <!-- 屋根の飾り房 -->',
    '  <path d="M 30 74 C 26 82 26 90 30 96 M 170 74 C 174 82 174 90 170 96" fill="none" stroke="#e36846" stroke-width="4.4"/>',
    '  ' + sparkle(48, 34, 4.4),
    '  ' + sparkle(154, 32, 4.2),
    '</g>'
  ].join('');

  /* =========================================================
     糸 — 撚り合う二つの環の絹糸（甲骨文「糸」の撚り糸の姿に一致）
     ========================================================= */
  var ITO_SVG = [
    '<g stroke-linecap="round" stroke-linejoin="round">',
    '  <!-- 上に分かれる三本の糸端 -->',
    '  <path d="M 100 24 C 98 38 98 52 100 66" fill="none" stroke="#3a332c" stroke-width="15"/>',
    '  <path d="M 100 24 C 98 38 98 52 100 66" fill="none" stroke="#e88c8c" stroke-width="8"/>',
    '  <path d="M 72 40 C 80 46 90 56 98 70" fill="none" stroke="#3a332c" stroke-width="15"/>',
    '  <path d="M 72 40 C 80 46 90 56 98 70" fill="none" stroke="#e88c8c" stroke-width="8"/>',
    '  <path d="M 128 40 C 120 46 110 56 102 70" fill="none" stroke="#3a332c" stroke-width="15"/>',
    '  <path d="M 128 40 C 120 46 110 56 102 70" fill="none" stroke="#e88c8c" stroke-width="8"/>',
    '  <!-- 撚り合う上の環 -->',
    '  <path d="M 100 62 C 126 70 136 94 122 114 C 114 124 106 128 100 128 C 94 128 86 124 78 114 C 64 94 74 70 100 62 Z" fill="#e88c8c" stroke="#3a332c" stroke-width="5.2"/>',
    '  <path d="M 78 84 C 88 92 112 100 122 112" fill="none" stroke="#c45c5c" stroke-width="3.8"/>',
    '  <path d="M 122 84 C 112 92 88 100 78 112" fill="none" stroke="#c45c5c" stroke-width="3.8"/>',
    '  <path d="M 84 82 C 92 76 104 70 112 68" fill="none" stroke="#fad0d0" stroke-width="4"/>',
    '  <!-- 撚り合う下の環 -->',
    '  <path d="M 100 122 C 122 130 130 150 118 166 C 112 174 106 178 100 178 C 94 178 88 174 82 166 C 70 150 78 130 100 122 Z" fill="#e88c8c" stroke="#3a332c" stroke-width="5"/>',
    '  <path d="M 82 140 C 90 148 110 154 118 162" fill="none" stroke="#c45c5c" stroke-width="3.4"/>',
    '  <path d="M 118 140 C 110 148 90 154 82 162" fill="none" stroke="#c45c5c" stroke-width="3.4"/>',
    '  <path d="M 86 138 C 94 132 104 128 112 126" fill="none" stroke="#fad0d0" stroke-width="3.6"/>',
    '  <!-- 糸端の玉 -->',
    '  <circle cx="100" cy="22" r="6" fill="#e88c8c" stroke="#3a332c" stroke-width="3.6"/>',
    '  <circle cx="70" cy="38" r="6" fill="#e88c8c" stroke="#3a332c" stroke-width="3.6"/>',
    '  <circle cx="130" cy="38" r="6" fill="#e88c8c" stroke="#3a332c" stroke-width="3.6"/>',
    '  <!-- 下端の撚り -->',
    '  <path d="M 100 176 C 96 180 94 183 92 186 M 100 176 C 104 180 106 183 108 186" fill="none" stroke="#e88c8c" stroke-width="6"/>',
    '  ' + sparkle(52, 110, 4.4),
    '  ' + sparkle(150, 92, 4.2),
    '</g>'
  ].join('');

  /* =========================================================
     青 — 土台から伸びる青草と藍の染め壺（金文「青」の生＋丹に一致）
     ========================================================= */
  var AO_SVG = [
    '<g stroke-linecap="round" stroke-linejoin="round">',
    '  <!-- 芽生える青草（生の部分） -->',
    '  <path d="M 100 62 C 98 48 98 34 100 20 C 102 34 102 48 100 62 Z" fill="#68a365" stroke="#3a332c" stroke-width="4.8"/>',
    '  <path d="M 98 54 C 86 42 72 32 58 28 C 56 38 64 48 78 56 C 86 60 94 64 98 68 Z" fill="#68a365" stroke="#3a332c" stroke-width="4.8"/>',
    '  <path d="M 102 54 C 114 42 128 32 142 28 C 144 38 136 48 122 56 C 114 60 106 64 102 68 Z" fill="#68a365" stroke="#3a332c" stroke-width="4.8"/>',
    '  <path d="M 100 26 L 100 56" fill="none" stroke="#b5dcb0" stroke-width="3"/>',
    '  <path d="M 68 36 C 78 42 88 50 96 58" fill="none" stroke="#b5dcb0" stroke-width="3"/>',
    '  <!-- 土台の二本の横木（生の中ほど） -->',
    '  <path d="M 76 68 C 88 64 112 64 124 68 C 130 70 130 80 124 82 C 112 86 88 86 76 82 C 70 80 70 70 76 68 Z" fill="#9e6d43" stroke="#3a332c" stroke-width="4.8"/>',
    '  <path d="M 64 86 C 86 80 114 80 136 86 C 142 88 142 100 136 102 C 114 108 86 108 64 102 C 58 100 58 88 64 86 Z" fill="#9e6d43" stroke="#3a332c" stroke-width="5"/>',
    '  <path d="M 74 91 C 92 87 108 87 126 91" fill="none" stroke="#d4ab82" stroke-width="3.2"/>',
    '  <!-- 藍の染め壺（丹の部分） -->',
    '  <path d="M 58 106 C 50 106 44 112 44 122 L 44 154 C 44 170 58 182 76 184 L 124 184 C 142 182 156 170 156 154 L 156 122 C 156 112 150 106 142 106 Z" fill="#5fa8cc" stroke="#3a332c" stroke-width="5.5"/>',
    '  <path d="M 54 116 C 72 110 128 110 146 116" fill="none" stroke="#bce2f2" stroke-width="4.4"/>',
    '  <path d="M 52 158 C 68 170 132 170 148 158" fill="none" stroke="#357396" stroke-width="4"/>',
    '  <path d="M 56 122 C 56 138 56 152 58 164" fill="none" stroke="#bce2f2" stroke-width="3.2"/>',
    '  <!-- 壺の中の印（丹の点） -->',
    '  <path d="M 78 132 C 92 127 108 127 122 132 C 128 135 128 145 122 148 C 108 153 92 153 78 148 C 72 145 72 135 78 132 Z" fill="#fff6e8" stroke="#3a332c" stroke-width="4.2"/>',
    '  <circle cx="100" cy="140" r="7" fill="#e36846" stroke="#3a332c" stroke-width="3.4"/>',
    '  <path d="M 50 168 C 44 176 42 182 44 186 L 58 186 C 56 180 58 174 62 168 Z" fill="#357396" stroke="#3a332c" stroke-width="4.2"/>',
    '  <path d="M 150 168 C 156 176 158 182 156 186 L 142 186 C 144 180 142 174 138 168 Z" fill="#357396" stroke="#3a332c" stroke-width="4.2"/>',
    '  ' + sparkle(32, 62, 4.4),
    '  ' + sparkle(168, 52, 4.2),
    '</g>'
  ].join('');

  /* =========================================================
     赤 — 赤い衣の人が下の火を覆う（甲骨文「赤」の大＋火に一致）
     ========================================================= */
  var SEKI_SVG = [
    '<g stroke-linecap="round" stroke-linejoin="round">',
    '  <!-- 赤い衣の大（人）の脚 -->',
    '  <path d="M 88 126 C 80 142 74 156 72 166 L 88 170 C 92 156 96 142 102 132 Z" fill="#e36846" stroke="#3a332c" stroke-width="5"/>',
    '  <path d="M 112 126 C 120 142 126 156 128 166 L 112 170 C 108 156 104 142 98 132 Z" fill="#e36846" stroke="#3a332c" stroke-width="5"/>',
    '  <!-- 下の火（甲骨文「赤」の火） -->',
    '  <path d="M 62 158 C 68 176 84 186 100 186 C 116 186 132 176 138 158 C 140 152 132 148 128 154 C 122 166 112 172 100 172 C 88 172 78 166 72 154 C 68 148 60 152 62 158 Z" fill="#e36846" stroke="#3a332c" stroke-width="5"/>',
    '  <path d="M 82 166 C 78 156 82 148 88 138 C 90 148 96 152 98 160 C 100 168 96 176 88 176 C 84 176 83 172 82 166 Z" fill="#e8b84b" stroke="#3a332c" stroke-width="4.2"/>',
    '  <path d="M 116 166 C 120 156 116 148 110 138 C 108 148 102 152 100 160 C 98 168 102 176 110 176 C 114 176 115 172 116 166 Z" fill="#e8b84b" stroke="#3a332c" stroke-width="4.2"/>',
    '  <path d="M 76 164 C 84 174 92 178 100 178" fill="none" stroke="#f8b195" stroke-width="3.4"/>',
    '  <!-- 胴 -->',
    '  <path d="M 82 66 C 96 60 108 60 118 68 C 126 88 126 112 120 134 L 80 134 C 74 112 74 86 82 66 Z" fill="#e36846" stroke="#3a332c" stroke-width="5.2"/>',
    '  <path d="M 120 86 C 122 102 121 118 116 130" fill="none" stroke="#b34224" stroke-width="3.4"/>',
    '  <path d="M 88 74 C 86 92 87 110 91 126" fill="none" stroke="#f8b195" stroke-width="3.8"/>',
    '  <rect x="82" y="118" width="40" height="10" rx="5" fill="#e8b84b" stroke="#3a332c" stroke-width="4"/>',
    '  <!-- 下へ広げる両腕 -->',
    '  <path d="M 84 76 C 72 82 56 94 42 108 C 36 114 44 122 52 116 C 66 106 80 96 92 90 Z" fill="#e36846" stroke="#3a332c" stroke-width="4.8"/>',
    '  <circle cx="44" cy="113" r="8.5" fill="#f4dec2" stroke="#3a332c" stroke-width="4.2"/>',
    '  <path d="M 116 76 C 128 82 144 94 158 108 C 164 114 156 122 148 116 C 134 106 120 96 108 90 Z" fill="#e36846" stroke="#3a332c" stroke-width="4.8"/>',
    '  <circle cx="156" cy="113" r="8.5" fill="#f4dec2" stroke="#3a332c" stroke-width="4.2"/>',
    '  <!-- 頭 -->',
    '  <path d="M 100 20 C 102 28 100 34 99 40" fill="none" stroke="#3a332c" stroke-width="9"/>',
    '  <circle cx="100" cy="44" r="15" fill="#f4dec2" stroke="#3a332c" stroke-width="4.8"/>',
    '  <path d="M 86 40 C 88 24 112 24 114 40 C 106 32 94 32 86 40 Z" fill="#3a332c" stroke="#3a332c" stroke-width="3.6"/>',
    '  <circle cx="94" cy="45" r="2.4" fill="#3a332c"/>',
    '  <circle cx="106" cy="45" r="2.4" fill="#3a332c"/>',
    '  <path d="M 95 53 C 98 56 102 56 105 53" fill="none" stroke="#3a332c" stroke-width="2.6"/>',
    '  <ellipse cx="88" cy="51" rx="4" ry="2.6" fill="#f8b195"/>',
    '  <ellipse cx="112" cy="51" rx="4" ry="2.6" fill="#f8b195"/>',
    '  ' + sparkle(42, 60, 4.4),
    '  ' + sparkle(158, 74, 4.2),
    '</g>'
  ].join('');

  /* =========================================================
     白 — つややかな白い米粒（甲骨文「白」の涙型＋中の帯に一致）
     ========================================================= */
  var HAKU_SVG = [
    '<g stroke-linecap="round" stroke-linejoin="round">',
    '  <!-- 白い米粒（甲骨文「白」の涙型） -->',
    '  <path d="M 100 20 C 112 34 134 62 142 96 C 152 132 138 164 112 176 C 104 180 96 180 88 176 C 62 164 48 132 58 96 C 66 62 88 34 100 20 Z" fill="#fff6e8" stroke="#3a332c" stroke-width="5.5"/>',
    '  <!-- 右側の淡い陰 -->',
    '  <path d="M 122 46 C 136 70 141 98 136 124 C 130 150 116 166 100 174 C 120 158 128 134 128 106 C 128 82 126 60 122 46 Z" fill="#d6b692"/>',
    '  <!-- 中ほどの帯 -->',
    '  <path d="M 68 104 C 82 98 118 98 132 104 C 139 107 139 119 132 122 C 118 128 82 128 68 122 C 61 119 61 107 68 104 Z" fill="#fdfaf3" stroke="#3a332c" stroke-width="4.6"/>',
    '  <path d="M 76 108 C 90 104 110 104 124 108" fill="none" stroke="#d6b692" stroke-width="3.2"/>',
    '  <!-- 左のつや -->',
    '  <path d="M 78 62 C 70 78 66 98 66 118" fill="none" stroke="#ffffff" stroke-width="5"/>',
    '  <path d="M 92 44 C 86 54 82 66 80 78" fill="none" stroke="#ffffff" stroke-width="4"/>',
    '  <!-- 穂先の小さな葉 -->',
    '  <path d="M 100 22 C 94 16 86 14 80 16 C 86 22 92 26 98 28 Z" fill="#68a365" stroke="#3a332c" stroke-width="3.8"/>',
    '  <path d="M 100 22 C 106 16 114 14 120 16 C 114 22 108 26 102 28 Z" fill="#68a365" stroke="#3a332c" stroke-width="3.8"/>',
    '  ' + sparkle(42, 74, 4.6),
    '  ' + sparkle(160, 66, 4.2),
    '  ' + sparkle(46, 148, 4),
    '</g>'
  ].join('');

  /* =========================================================
     正 — 朱の印へまっすぐ踏み出す足（甲骨文「正」の口＋止に一致）
     ========================================================= */
  var TADASHI_SVG = [
    '<g stroke-linecap="round" stroke-linejoin="round">',
    '  <!-- 朱の印（正しさのめあて） -->',
    '  <g transform="rotate(-4 100 44)">',
    '    <rect x="66" y="18" width="68" height="48" rx="9" fill="#e36846" stroke="#3a332c" stroke-width="5.2"/>',
    '    <rect x="79" y="30" width="42" height="24" rx="5" fill="#fff6e8" stroke="#3a332c" stroke-width="4"/>',
    '    <path d="M 72 25 C 86 21 114 21 128 25" fill="none" stroke="#f8b195" stroke-width="3.4"/>',
    '    <path d="M 86 55 C 94 53 106 53 114 55" fill="none" stroke="#f8b195" stroke-width="2.6"/>',
    '  </g>',
    '  <!-- まっすぐ踏み出す足 -->',
    '  <path d="M 112 84 C 122 80 134 86 136 96 L 138 166 C 142 176 138 186 126 186 L 76 186 C 64 186 58 176 62 166 C 66 158 76 154 88 152 C 96 144 100 128 100 112 L 100 96 C 100 88 104 86 112 84 Z" fill="#f4dec2" stroke="#3a332c" stroke-width="5.2"/>',
    '  <!-- 足の甲のハイライト -->',
    '  <path d="M 108 98 C 108 116 106 134 102 146" fill="none" stroke="#fff6e8" stroke-width="4"/>',
    '  <path d="M 76 160 C 88 156 102 154 114 154" fill="none" stroke="#d6b692" stroke-width="3.2"/>',
    '  <!-- 朱の草履と足首の帯 -->',
    '  <path d="M 66 174 C 88 170 116 170 138 174 C 142 178 140 186 134 186 L 72 186 C 64 186 60 178 66 174 Z" fill="#e36846" stroke="#3a332c" stroke-width="4.4"/>',
    '  <path d="M 104 92 C 114 88 128 90 136 96 L 136 108 C 126 102 112 102 102 106 Z" fill="#e8b84b" stroke="#3a332c" stroke-width="4.2"/>',
    '  <path d="M 84 166 C 88 174 90 180 90 184 M 106 164 C 108 172 108 180 108 184" fill="none" stroke="#3a332c" stroke-width="3"/>',
    '  ' + sparkle(42, 94, 4.6),
    '  ' + sparkle(164, 70, 4.2),
    '  ' + sparkle(38, 154, 4),
    '</g>'
  ].join('');

  /* =========================================================
     登録（小1 バッチ 1-4: 20字）
     ========================================================= */
  window.APP17_V2_ITEMS.push(
    /* 年（形声・甲骨文一体: 禾＋人） */
    {
      char: '年',
      mode: 'phono',
      components: [
        { glyph: '禾', label: 'いね（稲穂）' },
        { glyph: '人', label: 'ひと（運ぶ人）' }
      ],
      illustrationSvg: NEN_SVG
    },
    /* 早（既存の共通部首「早」を再利用） */
    {
      char: '早',
      mode: 'ideograph',
      illustrationParts: [
        { part: '早', box: { x: 0, y: 0, w: 200, h: 200 } }
      ]
    },
    {
      char: '夕',
      mode: 'pictograph',
      illustrationSvg: YU_SVG
    },
    {
      char: '音',
      mode: 'ideograph',
      components: [
        { glyph: '言', label: 'ことば（音）' },
        { glyph: '・', label: '音を表す点' }
      ],
      illustrationSvg: ON_SVG
    },
    {
      char: '文',
      mode: 'pictograph',
      illustrationSvg: BUN_SVG
    },
    /* 字（宀＋子・上下配置） */
    {
      char: '字',
      mode: 'phono',
      components: [
        { glyph: '宀', label: 'うかんむり（家）' },
        { glyph: '子', label: 'こ（音）' }
      ],
      illustrationParts: [
        { part: '宀', box: { x: 14, y: 10, w: 172, h: 96 }, preserveAspectRatio: 'none' },
        { part: '子', box: { x: 46, y: 76, w: 108, h: 110 }, preserveAspectRatio: 'none' }
      ]
    },
    {
      char: '学',
      mode: 'ideograph',
      components: [
        { glyph: '爻', label: '交差した筆' },
        { glyph: '子', label: '学ぶ子' }
      ],
      illustrationSvg: GAKU_SVG
    },
    /* 校（木＋交・左右配置） */
    {
      char: '校',
      mode: 'phono',
      components: [
        { glyph: '木', label: 'きへん（木）' },
        { glyph: '交', label: 'コウ（音）' }
      ],
      illustrationParts: [
        { part: '木', box: { x: 6, y: 12, w: 100, h: 176 }, preserveAspectRatio: 'none' },
        { part: '交', box: { x: 92, y: 12, w: 104, h: 176 }, preserveAspectRatio: 'none' }
      ]
    },
    {
      char: '先',
      mode: 'ideograph',
      components: [
        { glyph: '止', label: 'あし（足あと）' },
        { glyph: '人', label: 'ひと（歩む人）' }
      ],
      illustrationSvg: SEN_SVG
    },
    {
      char: '本',
      mode: 'ideograph',
      components: [
        { glyph: '木', label: 'き（木）' },
        { glyph: '・', label: '根もとの印' }
      ],
      illustrationSvg: HON_SVG
    },
    {
      char: '玉',
      mode: 'pictograph',
      illustrationSvg: GYOKU_SVG
    },
    {
      char: '王',
      mode: 'pictograph',
      illustrationSvg: OU_SVG
    },
    {
      char: '車',
      mode: 'pictograph',
      illustrationSvg: SHA_SVG
    },
    {
      char: '糸',
      mode: 'pictograph',
      illustrationSvg: ITO_SVG
    },
    /* 町（田＋丁・左右配置） */
    {
      char: '町',
      mode: 'phono',
      components: [
        { glyph: '田', label: 'たんぼ（田）' },
        { glyph: '丁', label: 'チョウ（音）' }
      ],
      illustrationParts: [
        { part: '田', box: { x: 8, y: 44, w: 94, h: 112 }, preserveAspectRatio: 'none' },
        { part: '丁', box: { x: 100, y: 4, w: 92, h: 220 }, preserveAspectRatio: 'none' }
      ]
    },
    /* 村（木＋寸・左右配置） */
    {
      char: '村',
      mode: 'phono',
      components: [
        { glyph: '木', label: 'きへん（木）' },
        { glyph: '寸', label: 'ソン（音）' }
      ],
      illustrationParts: [
        { part: '木', box: { x: 6, y: 12, w: 100, h: 176 }, preserveAspectRatio: 'none' },
        { part: '寸', box: { x: 92, y: 10, w: 104, h: 184 }, preserveAspectRatio: 'none' }
      ]
    },
    {
      char: '青',
      mode: 'ideograph',
      components: [
        { glyph: '生', label: '芽生える草' },
        { glyph: '丹', label: '藍の染め壺' }
      ],
      illustrationSvg: AO_SVG
    },
    {
      char: '赤',
      mode: 'ideograph',
      components: [
        { glyph: '大', label: 'ひと（大）' },
        { glyph: '火', label: 'ひ（火）' }
      ],
      illustrationSvg: SEKI_SVG
    },
    {
      char: '白',
      mode: 'pictograph',
      illustrationSvg: HAKU_SVG
    },
    {
      char: '正',
      mode: 'ideograph',
      components: [
        { glyph: '口', label: 'まち（めあて）' },
        { glyph: '止', label: 'あし（足）' }
      ],
      illustrationSvg: TADASHI_SVG
    }
  );

})();
