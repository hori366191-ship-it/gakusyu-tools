/* app17 v2 小2 くらし・まち・道具（バッチ 2-4: 27字）
 * 象形: 戸・門・京・弓・矢・刀・工
 * 会意: 家・市・国・間・画・図
 * 形声: 室・店・社・寺・園・場・広・台・船・紙・細・線・組・絵
 *   （店・広・社・園・間・台・細 は共通パーツ合成＋部品古文字、他は専用1枚絵）
 * 各字の最古古文字（甲骨文・金文・小篆・部品古文字）の姿勢・シルエットに一致させた
 * 図鑑トーンSVG。統一パレット（和紙 / 水 / 葉 / 木・土 / 太陽 / 金 / 肌 / 岩 / 藍 / 桃）＋墨線 #3a332c。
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
     家 — 屋根（宀）の下に小猪（豕）がいる（甲骨文「家」に一致）
     ========================================================= */
  var KAI_SVG = [
    '<g stroke-linecap="round" stroke-linejoin="round">',
    '  <!-- 屋根（宀）の茅ぶき -->',
    '  <path d="M 100 12 C 86 24 66 36 56 48 C 44 62 38 104 38 172 L 62 172 C 62 116 68 74 86 56 C 92 50 96 46 100 44 C 106 48 114 56 122 66 C 136 82 144 120 146 164 L 170 164 C 170 108 158 64 140 44 C 128 30 112 22 100 12 Z" fill="#d4ab82" stroke="#3a332c" stroke-width="5"/>',
    '  <path d="M 100 24 C 88 36 74 48 66 60 C 58 74 52 112 52 160" fill="none" stroke="#f4dec2" stroke-width="4"/>',
    '  <path d="M 104 26 C 118 38 132 52 140 66 C 148 82 154 116 156 160" fill="none" stroke="#f4dec2" stroke-width="4"/>',
    '  <path d="M 60 112 L 74 108 M 56 136 L 70 133 M 54 156 L 68 155" fill="none" stroke="#9e6d43" stroke-width="3.2"/>',
    '  <path d="M 146 108 L 160 112 M 148 134 L 162 137 M 148 156 L 162 156" fill="none" stroke="#9e6d43" stroke-width="3.2"/>',
    '  <!-- 屋根のむね飾り -->',
    '  <path d="M 92 18 C 96 12 104 12 108 18 C 104 20 96 20 92 18 Z" fill="#e8b84b" stroke="#3a332c" stroke-width="3.6"/>',
    '  <!-- 屋根の下の小猪（豕） -->',
    '  <!-- しっぽ -->',
    '  <path d="M 122 128 C 136 124 144 134 138 146 C 134 152 126 150 126 142" fill="none" stroke="#3a332c" stroke-width="8"/>',
    '  <path d="M 122 128 C 136 124 144 134 138 146 C 134 152 126 150 126 142" fill="none" stroke="#f8b195" stroke-width="3.6"/>',
    '  <!-- 体 -->',
    '  <ellipse cx="102" cy="124" rx="25" ry="30" fill="#f8b195" stroke="#3a332c" stroke-width="4.8"/>',
    '  <path d="M 88 118 C 90 130 96 140 104 146" fill="none" stroke="#fad0d0" stroke-width="4"/>',
    '  <!-- あし -->',
    '  <path d="M 86 148 L 86 176 C 86 182 96 182 96 176 L 96 150 Z" fill="#f8b195" stroke="#3a332c" stroke-width="4.6"/>',
    '  <path d="M 110 150 L 110 180 C 110 186 120 186 120 180 L 120 146 Z" fill="#f8b195" stroke="#3a332c" stroke-width="4.6"/>',
    '  <!-- 頭 -->',
    '  <ellipse cx="100" cy="82" rx="23" ry="21" fill="#f8b195" stroke="#3a332c" stroke-width="4.8"/>',
    '  <!-- 耳 -->',
    '  <path d="M 80 68 C 76 54 82 48 90 56 C 88 60 86 64 84 68 Z" fill="#f8b195" stroke="#3a332c" stroke-width="4.2"/>',
    '  <path d="M 120 68 C 124 54 118 48 110 56 C 112 60 114 64 116 68 Z" fill="#f8b195" stroke="#3a332c" stroke-width="4.2"/>',
    '  <!-- め・はな -->',
    '  <circle cx="90" cy="78" r="3.4" fill="#3a332c"/>',
    '  <circle cx="110" cy="78" r="3.4" fill="#3a332c"/>',
    '  <ellipse cx="100" cy="92" rx="13" ry="9" fill="#fad0d0" stroke="#3a332c" stroke-width="3.8"/>',
    '  <circle cx="96" cy="92" r="2.2" fill="#3a332c"/><circle cx="104" cy="92" r="2.2" fill="#3a332c"/>',
    '  <!-- つや -->',
    '  <path d="M 86 112 C 88 104 92 98 96 96" fill="none" stroke="#fff6e8" stroke-width="3.2"/>',
    '  ' + sparkle(156, 116, 4.6),
    '  ' + sparkle(44, 96, 4),
    '</g>'
  ].join('');

  /* =========================================================
     戸 — 片開きの扉とわく（甲骨文「戸」に一致）
     ========================================================= */
  var TO_SVG = [
    '<g stroke-linecap="round" stroke-linejoin="round">',
    '  <!-- 扉の板（うすい和紙ごしの木の戸） -->',
    '  <path d="M 98 40 C 116 40 132 46 144 52 C 148 56 150 60 150 64 L 150 148 C 140 152 118 156 98 156 Z" fill="#f4dec2" stroke="#3a332c" stroke-width="5"/>',
    '  <!-- 扉の格子 -->',
    '  <path d="M 112 62 L 114 148 M 128 64 L 130 148 M 100 88 L 148 89 M 100 118 L 148 116" fill="none" stroke="#d4ab82" stroke-width="4"/>',
    '  <!-- 左の柱 -->',
    '  <path d="M 78 22 C 78 18 86 16 92 18 C 96 20 96 26 96 32 L 96 178 C 96 186 82 186 82 178 Z" fill="#9e6d43" stroke="#3a332c" stroke-width="5"/>',
    '  <path d="M 86 30 L 88 174" fill="none" stroke="#d4ab82" stroke-width="3.4"/>',
    '  <path d="M 92 28 L 93 176" fill="none" stroke="#6b4527" stroke-width="2.4"/>',
    '  <!-- 上の長押（右上がり） -->',
    '  <path d="M 84 22 C 84 18 88 16 94 18 C 116 24 136 32 150 40 C 156 44 154 54 148 54 C 132 48 110 40 92 34 C 86 32 84 28 84 22 Z" fill="#9e6d43" stroke="#3a332c" stroke-width="5"/>',
    '  <path d="M 92 24 C 112 30 132 38 148 46" fill="none" stroke="#d4ab82" stroke-width="3.2"/>',
    '  <!-- 右の柱 -->',
    '  <path d="M 138 42 C 146 42 152 46 154 52 C 156 60 156 74 156 90 L 154 146 C 154 154 140 154 140 146 L 140 58 C 140 50 136 46 138 42 Z" fill="#9e6d43" stroke="#3a332c" stroke-width="5"/>',
    '  <path d="M 146 54 L 147 144" fill="none" stroke="#d4ab82" stroke-width="3.2"/>',
    '  <!-- 下の長押 -->',
    '  <path d="M 148 144 C 154 144 156 150 152 156 C 140 164 116 164 98 160 C 92 158 92 148 98 148 C 114 152 136 152 148 144 Z" fill="#9e6d43" stroke="#3a332c" stroke-width="5"/>',
    '  <!-- 取っ手の金具 -->',
    '  <circle cx="104" cy="104" r="8" fill="#b58524" stroke="#3a332c" stroke-width="3.8"/>',
    '  <circle cx="104" cy="104" r="3" fill="#fae39e"/>',
    '  <!-- ちょうつがい -->',
    '  <rect x="88" y="58" width="16" height="9" rx="4" fill="#8e9aa3" stroke="#3a332c" stroke-width="3.2"/>',
    '  <rect x="88" y="132" width="16" height="9" rx="4" fill="#8e9aa3" stroke="#3a332c" stroke-width="3.2"/>',
    '  ' + sparkle(160, 84, 4.4),
    '</g>'
  ].join('');

  /* =========================================================
     門 — 左右に開いた両開きの門（甲骨文「門」に一致）
     ========================================================= */
  var MON_SVG = [
    '<g stroke-linecap="round" stroke-linejoin="round">',
    '  <!-- 左の扉の内ばり -->',
    '  <path d="M 52 62 L 86 62 L 86 146 L 52 146 Z" fill="#f4dec2" stroke="#3a332c" stroke-width="4"/>',
    '  <path d="M 52 92 L 86 92" fill="none" stroke="#d4ab82" stroke-width="4"/>',
    '  <!-- 右の扉の内ばり -->',
    '  <path d="M 112 54 L 146 54 L 146 146 L 112 146 Z" fill="#f4dec2" stroke="#3a332c" stroke-width="4"/>',
    '  <path d="M 112 92 L 146 92" fill="none" stroke="#d4ab82" stroke-width="4"/>',
    '  <!-- 左の外柱 -->',
    '  <path d="M 34 20 C 34 16 42 14 48 16 C 52 18 52 24 52 30 L 52 174 C 52 182 38 182 38 174 Z" fill="#9e6d43" stroke="#3a332c" stroke-width="5"/>',
    '  <path d="M 42 22 L 44 172" fill="none" stroke="#d4ab82" stroke-width="3.2"/>',
    '  <!-- 左の内柱 -->',
    '  <path d="M 82 58 C 82 54 90 54 94 58 L 96 150 C 96 158 82 158 82 150 Z" fill="#9e6d43" stroke="#3a332c" stroke-width="4.8"/>',
    '  <path d="M 88 64 L 89 148" fill="none" stroke="#d4ab82" stroke-width="3"/>',
    '  <!-- 左の上の横木 -->',
    '  <path d="M 42 50 C 42 44 48 42 54 44 C 68 50 82 56 94 60 C 100 62 98 72 92 72 C 76 68 58 64 46 62 C 42 60 42 56 42 50 Z" fill="#9e6d43" stroke="#3a332c" stroke-width="5"/>',
    '  <!-- 左の下の横木 -->',
    '  <path d="M 42 142 C 60 148 78 150 94 148 C 100 148 100 158 94 160 C 76 164 56 162 42 156 C 38 154 38 146 42 142 Z" fill="#9e6d43" stroke="#3a332c" stroke-width="5"/>',
    '  <!-- 右の外柱 -->',
    '  <path d="M 154 24 C 154 20 162 18 166 22 C 170 26 170 32 170 38 L 166 174 C 166 182 152 182 152 174 Z" fill="#9e6d43" stroke="#3a332c" stroke-width="5"/>',
    '  <path d="M 160 34 L 158 172" fill="none" stroke="#d4ab82" stroke-width="3.2"/>',
    '  <!-- 右の内柱 -->',
    '  <path d="M 106 48 C 106 44 114 44 118 48 L 120 150 C 120 158 106 158 106 150 Z" fill="#9e6d43" stroke="#3a332c" stroke-width="4.8"/>',
    '  <path d="M 112 54 L 113 148" fill="none" stroke="#d4ab82" stroke-width="3"/>',
    '  <!-- 右の上の横木 -->',
    '  <path d="M 104 40 C 104 34 110 32 116 34 C 130 40 146 44 158 46 C 164 48 164 58 158 58 C 140 56 120 52 106 50 C 102 48 102 44 104 40 Z" fill="#9e6d43" stroke="#3a332c" stroke-width="5"/>',
    '  <!-- 右の下の横木 -->',
    '  <path d="M 106 142 C 122 148 140 148 156 144 C 162 142 164 152 158 156 C 140 160 120 160 106 154 C 100 152 102 144 106 142 Z" fill="#9e6d43" stroke="#3a332c" stroke-width="5"/>',
    '  <!-- 金具の門釘 -->',
    '  <circle cx="68" cy="76" r="5" fill="#b58524" stroke="#3a332c" stroke-width="3"/>',
    '  <circle cx="128" cy="72" r="5" fill="#b58524" stroke="#3a332c" stroke-width="3"/>',
    '  <circle cx="68" cy="120" r="5" fill="#b58524" stroke="#3a332c" stroke-width="3"/>',
    '  <circle cx="128" cy="118" r="5" fill="#b58524" stroke="#3a332c" stroke-width="3"/>',
    '  <!-- 取っ手 -->',
    '  <circle cx="98" cy="108" r="6" fill="#b58524" stroke="#3a332c" stroke-width="3.2"/>',
    '  <circle cx="104" cy="112" r="6" fill="#b58524" stroke="#3a332c" stroke-width="3.2"/>',
    '  ' + sparkle(27, 60, 4.2),
    '  ' + sparkle(175, 96, 4.2),
    '</g>'
  ].join('');

  /* =========================================================
     室 — 屋根（宀）の下に、矢が地に届く（至）（甲骨文「室」に一致）
     ========================================================= */
  var SHITSU_SVG = [
    '<g stroke-linecap="round" stroke-linejoin="round">',
    '  <!-- 瓦屋根（宀） -->',
    '  <path d="M 96 12 C 82 24 62 36 52 48 C 40 62 34 104 34 178 L 58 178 C 58 118 64 76 82 58 C 88 52 92 48 96 46 C 102 50 110 58 118 68 C 132 84 140 122 142 170 L 166 170 C 166 108 154 64 136 44 C 124 30 108 22 96 12 Z" fill="#8e9aa3" stroke="#3a332c" stroke-width="5"/>',
    '  <path d="M 96 24 C 84 36 70 48 62 60 C 54 74 48 112 48 166" fill="none" stroke="#cbd4db" stroke-width="4"/>',
    '  <path d="M 100 26 C 114 38 128 52 136 66 C 144 82 150 118 152 166" fill="none" stroke="#cbd4db" stroke-width="4"/>',
    '  <path d="M 56 110 L 70 106 M 52 134 L 66 131" fill="none" stroke="#5d6870" stroke-width="3"/>',
    '  <path d="M 142 110 L 156 114 M 144 136 L 158 139" fill="none" stroke="#5d6870" stroke-width="3"/>',
    '  <!-- むねの玉 -->',
    '  <path d="M 88 19 C 92 13 100 13 104 19 C 100 21 92 21 88 19 Z" fill="#e8b84b" stroke="#3a332c" stroke-width="3.6"/>',
    '  <!-- 下りてくる矢（至のダイヤ） -->',
    '  <path d="M 96 48 L 118 74 L 98 94 L 94 94 L 74 74 Z" fill="#e8b84b" stroke="#3a332c" stroke-width="4.6"/>',
    '  <path d="M 96 56 L 106 74 L 96 84" fill="none" stroke="#fae39e" stroke-width="3.4"/>',
    '  <!-- 矢の柄 -->',
    '  <path d="M 90 90 L 102 90 L 104 140 L 88 140 Z" fill="#9e6d43" stroke="#3a332c" stroke-width="4.6"/>',
    '  <path d="M 95 94 L 96 136" fill="none" stroke="#d4ab82" stroke-width="3"/>',
    '  <!-- 地面の台と、そこから芽ぶく草 -->',
    '  <path d="M 66 150 C 86 144 110 144 132 150 C 138 152 138 164 130 166 C 108 160 86 160 68 166 C 60 164 60 152 66 150 Z" fill="#9e6d43" stroke="#3a332c" stroke-width="4.8"/>',
    '  <path d="M 78 148 C 74 130 78 118 86 112 C 88 124 86 136 88 148 Z" fill="#68a365" stroke="#3a332c" stroke-width="4.2"/>',
    '  <path d="M 100 144 C 96 124 100 112 108 106 C 112 120 110 132 110 146 Z" fill="#68a365" stroke="#3a332c" stroke-width="4.2"/>',
    '  <path d="M 120 148 C 120 132 126 122 134 118 C 134 130 130 140 130 150 Z" fill="#68a365" stroke="#3a332c" stroke-width="4.2"/>',
    '  ' + sparkle(146, 76, 4.6),
    '  ' + sparkle(46, 90, 4),
    '</g>'
  ].join('');

  /* =========================================================
     市 — 竿（亠）に布（巾）を掛けた市の目印（金文「市」に一致）
     ========================================================= */
  var SHI_SVG = [
    '<g stroke-linecap="round" stroke-linejoin="round">',
    '  <!-- 竿のさきの飾り（亠のいただき） -->',
    '  <circle cx="108" cy="22" r="6.5" fill="#e8b84b" stroke="#3a332c" stroke-width="4"/>',
    '  <!-- 左右にたなびく赤いひもの（亠） -->',
    '  <path d="M 104 22 C 94 34 76 50 58 70 C 54 76 60 84 68 80 C 88 62 104 44 114 26 Z" fill="#e36846" stroke="#3a332c" stroke-width="4.9"/>',
    '  <path d="M 112 22 C 128 30 142 42 150 54 C 154 60 146 68 140 62 C 132 50 120 40 108 32 Z" fill="#e36846" stroke="#3a332c" stroke-width="4.9"/>',
    '  <!-- 中央の柱 -->',
    '  <path d="M 102 24 C 102 22 114 22 114 24 L 114 70 L 102 70 Z" fill="#9e6d43" stroke="#3a332c" stroke-width="4.6"/>',
    '  <!-- 横木 -->',
    '  <path d="M 80 62 C 96 58 120 58 138 62 C 144 64 144 78 136 78 C 118 74 98 74 82 78 C 74 78 74 64 80 62 Z" fill="#9e6d43" stroke="#3a332c" stroke-width="4.8"/>',
    '  <path d="M 88 67 C 102 64 118 64 132 67" fill="none" stroke="#d4ab82" stroke-width="3"/>',
    '  <!-- 布（巾）を吊るした上木 -->',
    '  <path d="M 74 106 C 96 102 138 102 158 108 C 164 110 164 122 156 124 C 136 118 96 118 76 122 C 70 120 70 108 74 106 Z" fill="#9e6d43" stroke="#3a332c" stroke-width="4.8"/>',
    '  <!-- 掛けられた布（巾） -->',
    '  <path d="M 84 122 C 100 120 136 120 150 124 C 154 132 152 142 150 148 C 140 148 134 146 128 146 C 122 152 118 160 114 168 C 108 160 104 152 100 148 C 94 148 88 150 82 152 C 80 142 80 130 84 122 Z" fill="#e36846" stroke="#3a332c" stroke-width="4.8"/>',
    '  <path d="M 96 128 C 94 136 94 142 96 148 M 114 128 C 114 140 112 150 110 158" fill="none" stroke="#c45c5c" stroke-width="3.2"/>',
    '  <path d="M 116 126 C 128 126 138 126 144 128" fill="none" stroke="#fad0d0" stroke-width="3.2"/>',
    '  <!-- 布の房 -->',
    '  <circle cx="140" cy="138" r="4.4" fill="#e8b84b" stroke="#3a332c" stroke-width="3"/>',
    '  ' + sparkle(50, 44, 4.4),
    '  ' + sparkle(160, 88, 4),
    '</g>'
  ].join('');

  /* =========================================================
     京 — 高台の上に建てた物見の建物（甲骨文「京」に一致）
     ========================================================= */
  var KYO_SVG = [
    '<g stroke-linecap="round" stroke-linejoin="round">',
    '  <!-- 屋根（いりくみの入母屋） -->',
    '  <path d="M 102 14 C 88 30 64 52 46 72 C 44 76 44 84 46 86 L 162 82 C 164 80 164 72 162 70 C 142 52 122 32 102 14 Z" fill="#d4ab82" stroke="#3a332c" stroke-width="5"/>',
    '  <path d="M 102 26 C 90 40 72 56 58 74" fill="none" stroke="#f4dec2" stroke-width="4"/>',
    '  <path d="M 106 28 C 120 42 140 60 154 76" fill="none" stroke="#f4dec2" stroke-width="4"/>',
    '  <path d="M 84 52 L 96 48 M 118 50 L 130 54" fill="none" stroke="#9e6d43" stroke-width="3"/>',
    '  <!-- むねの金飾り -->',
    '  <circle cx="102" cy="18" r="5.4" fill="#e8b84b" stroke="#3a332c" stroke-width="3.4"/>',
    '  <!-- 物見の部屋 -->',
    '  <path d="M 82 84 L 132 82 L 132 122 L 82 124 Z" fill="#fff6e8" stroke="#3a332c" stroke-width="4.8"/>',
    '  <circle cx="106" cy="102" r="10" fill="#5fa8cc" stroke="#3a332c" stroke-width="3.8"/>',
    '  <path d="M 106 92 L 106 112 M 96 102 L 116 102" fill="none" stroke="#3a332c" stroke-width="2.6"/>',
    '  <!-- 高台の横木 -->',
    '  <path d="M 52 122 C 86 116 128 114 160 120 C 166 122 166 136 158 136 C 126 130 86 132 54 136 C 46 136 46 124 52 122 Z" fill="#9e6d43" stroke="#3a332c" stroke-width="5"/>',
    '  <path d="M 62 128 C 92 122 128 120 154 126" fill="none" stroke="#d4ab82" stroke-width="3"/>',
    '  <!-- 三本の脚 -->',
    '  <path d="M 56 134 L 68 134 L 70 178 L 58 178 Z" fill="#9e6d43" stroke="#3a332c" stroke-width="4.8"/>',
    '  <path d="M 98 136 L 110 136 L 112 183 L 100 183 Z" fill="#9e6d43" stroke="#3a332c" stroke-width="4.8"/>',
    '  <path d="M 144 132 L 156 132 L 158 170 L 146 170 Z" fill="#9e6d43" stroke="#3a332c" stroke-width="4.8"/>',
    '  <path d="M 68 160 L 100 152 M 112 158 L 144 148" fill="none" stroke="#6b4527" stroke-width="3.4"/>',
    '  <path d="M 62 140 L 64 174 M 103 141 L 105 182 M 149 138 L 151 166" fill="none" stroke="#d4ab82" stroke-width="2.8"/>',
    '  ' + sparkle(44, 96, 4.2),
    '  ' + sparkle(160, 64, 4.2),
    '</g>'
  ].join('');

  /* =========================================================
     国 — 土地を囲む堀（囗）の中に宝の玉（玉）（金文「国」に一致）
     ========================================================= */
  var KOKU_SVG = [
    '<g stroke-linecap="round" stroke-linejoin="round">',
    '  <!-- かこいの土手（囗） -->',
    '  <rect x="34" y="12" width="118" height="160" rx="30" fill="#9e6d43" stroke="#3a332c" stroke-width="5"/>',
    '  <rect x="50" y="28" width="86" height="128" rx="20" fill="#fff6e8" stroke="#3a332c" stroke-width="4.8"/>',
    '  <!-- 土手のつちめ・草 -->',
    '  <path d="M 42 46 C 46 38 54 32 62 30 M 42 116 C 42 132 50 144 62 150 M 126 150 C 136 146 142 138 144 126 M 134 40 C 140 42 144 48 146 56" fill="none" stroke="#d4ab82" stroke-width="3.2"/>',
    '  <path d="M 62 24 C 58 18 64 12 70 16 C 72 22 70 26 66 28 Z" fill="#68a365" stroke="#3a332c" stroke-width="3.2"/>',
    '  <path d="M 126 156 C 130 150 138 152 138 158 C 134 162 128 162 126 158 Z" fill="#68a365" stroke="#3a332c" stroke-width="3.2"/>',
    '  <!-- 中に納めた宝の玉 -->',
    '  <path d="M 64 46 C 82 40 102 40 116 46 C 122 48 122 58 114 58 C 100 54 82 54 66 58 C 60 56 60 48 64 46 Z" fill="#b58524" stroke="#3a332c" stroke-width="4.2"/>',
    '  <ellipse cx="90" cy="86" rx="22" ry="26" fill="#5fa8cc" stroke="#3a332c" stroke-width="4.8"/>',
    '  <path d="M 74 80 C 78 68 90 62 102 64" fill="none" stroke="#bce2f2" stroke-width="4"/>',
    '  <ellipse cx="89" cy="76" rx="7" ry="5" fill="#bce2f2"/>',
    '  <path d="M 68 118 C 84 124 104 124 118 118 C 124 116 124 128 118 130 C 104 136 82 136 66 130 C 60 128 62 120 68 118 Z" fill="#b58524" stroke="#3a332c" stroke-width="4.2"/>',
    '  <!-- 玉のきらめき -->',
    '  ' + sparkle(124, 96, 4.6),
    '  ' + sparkle(54, 100, 4),
    '</g>'
  ].join('');

  /* =========================================================
     寺 — あし（止）と、手（寸）（金文「寺」に一致）
     ========================================================= */
  var JI_SVG = [
    '<g stroke-linecap="round" stroke-linejoin="round">',
    '  <!-- 上の「止」：あしあと（足） -->',
    '  <path d="M 112 14 C 120 14 124 22 122 32 C 120 42 114 48 110 52 L 92 52 C 96 40 100 28 102 20 C 104 16 108 14 112 14 Z" fill="#f8b195" stroke="#3a332c" stroke-width="4.8"/>',
    '  <ellipse cx="86" cy="36" rx="9" ry="12" fill="#f8b195" stroke="#3a332c" stroke-width="4.4"/>',
    '  <ellipse cx="70" cy="50" rx="8" ry="11" fill="#f8b195" stroke="#3a332c" stroke-width="4.4"/>',
    '  <path d="M 74 54 C 88 46 112 44 128 54 C 140 62 142 78 132 88 C 122 96 102 98 88 90 C 74 82 68 64 74 54 Z" fill="#f8b195" stroke="#3a332c" stroke-width="4.8"/>',
    '  <path d="M 84 66 C 96 60 114 60 124 68" fill="none" stroke="#fad0d0" stroke-width="3.4"/>',
    '  <path d="M 100 78 C 104 84 112 84 116 78" fill="none" stroke="#d6b692" stroke-width="3"/>',
    '  <!-- 下の「寸」：手と、はかり棒 -->',
    '  <path d="M 108 104 C 118 104 128 112 130 122 C 132 136 126 148 118 158 C 114 166 112 172 110 182 L 98 182 C 100 168 102 158 106 148 C 98 138 94 128 96 118 C 98 108 102 104 108 104 Z" fill="#f8b195" stroke="#3a332c" stroke-width="4.8"/>',
    '  <path d="M 96 116 C 88 108 76 110 74 118 C 74 128 84 132 94 130 Z" fill="#f8b195" stroke="#3a332c" stroke-width="4.4"/>',
    '  <path d="M 78 126 C 96 120 118 120 138 124 C 146 126 144 140 136 140 C 116 134 96 134 80 140 C 72 138 72 128 78 126 Z" fill="#9e6d43" stroke="#3a332c" stroke-width="4.8"/>',
    '  <path d="M 86 131 C 102 127 118 127 132 130" fill="none" stroke="#d4ab82" stroke-width="3"/>',
    '  <path d="M 104 154 C 108 158 112 158 116 152" fill="none" stroke="#d6b692" stroke-width="3.2"/>',
    '  ' + sparkle(152, 102, 4.2),
    '  ' + sparkle(42, 90, 4),
    '</g>'
  ].join('');

  /* =========================================================
     場 — 地面（土）と、日に照らされる大地（易）（部品古文字 土＋易 に一致）
     ========================================================= */
  var JO_SVG = [
    '<g stroke-linecap="round" stroke-linejoin="round">',
    '  <!-- 左の土くれ（土） -->',
    '  <path d="M 30 138 C 30 114 38 88 46 72 C 54 88 62 114 62 138 Z" fill="#9e6d43" stroke="#3a332c" stroke-width="4.8"/>',
    '  <path d="M 40 128 C 40 112 42 96 46 84 C 50 96 52 112 52 128 Z" fill="#d4ab82"/>',
    '  <path d="M 46 74 C 42 64 42 56 46 50 C 50 56 50 64 46 74 Z" fill="#68a365" stroke="#3a332c" stroke-width="3.8"/>',
    '  <path d="M 44 76 C 36 74 30 78 28 84 C 34 86 40 84 44 80 Z" fill="#68a365" stroke="#3a332c" stroke-width="3.4"/>',
    '  <!-- 右の日（太陽） -->',
    '  <rect x="108" y="46" width="54" height="46" rx="12" fill="#e8b84b" stroke="#3a332c" stroke-width="4.8"/>',
    '  <rect x="118" y="55" width="34" height="28" rx="9" fill="#fae39e"/>',
    '  <path d="M 124 60 C 130 56 140 56 146 60" fill="none" stroke="#fff6e8" stroke-width="3"/>',
    '  <!-- 照りつける光の筋（勿） -->',
    '  <path d="M 148 96 C 156 96 156 108 148 112 C 132 120 116 130 104 140 C 96 142 92 132 100 128 C 114 116 130 104 148 96 Z" fill="#e8b84b" stroke="#3a332c" stroke-width="4.2"/>',
    '  <path d="M 154 116 C 162 116 162 128 154 132 C 140 140 126 148 114 158 C 106 160 102 150 110 146 C 124 136 138 126 154 116 Z" fill="#e8b84b" stroke="#3a332c" stroke-width="4.2"/>',
    '  <path d="M 160 136 C 166 136 166 148 158 152 C 150 156 142 160 134 164 C 126 166 122 156 130 152 C 142 146 150 140 160 136 Z" fill="#e8b84b" stroke="#3a332c" stroke-width="4.2"/>',
    '  ' + sparkle(172, 84, 4.2),
    '  ' + sparkle(30, 100, 4),
    '</g>'
  ].join('');

  /* =========================================================
     弓 — 弦をはった、しなりのある弓（甲骨文「弓」に一致）
     ========================================================= */
  var KYU_SVG = [
    '<g stroke-linecap="round" stroke-linejoin="round">',
    '  <!-- しなる弓の胴 -->',
    '  <path d="M 104 18 C 84 30 66 48 66 76 C 66 94 82 102 92 110 C 76 118 58 128 60 148 C 62 164 104 174 152 176" fill="none" stroke="#3a332c" stroke-width="18"/>',
    '  <path d="M 104 18 C 84 30 66 48 66 76 C 66 94 82 102 92 110 C 76 118 58 128 60 148 C 62 164 104 174 152 176" fill="none" stroke="#9e6d43" stroke-width="10"/>',
    '  <path d="M 102 22 C 84 34 68 50 68 76 C 68 92 82 100 92 108" fill="none" stroke="#d4ab82" stroke-width="3.4"/>',
    '  <path d="M 92 116 C 78 124 62 134 64 148 C 67 162 104 170 146 172" fill="none" stroke="#d4ab82" stroke-width="3.4"/>',
    '  <!-- 弦 -->',
    '  <path d="M 102 18 L 154 174" fill="none" stroke="#3a332c" stroke-width="9"/>',
    '  <path d="M 102 18 L 154 174" fill="none" stroke="#f4dec2" stroke-width="3.4"/>',
    '  <!-- 弓の先の木口 -->',
    '  <circle cx="104" cy="18" r="7" fill="#b58524" stroke="#3a332c" stroke-width="3.8"/>',
    '  <circle cx="152" cy="176" r="7" fill="#b58524" stroke="#3a332c" stroke-width="3.8"/>',
    '  <!-- 握り（赤い革巻き） -->',
    '  <ellipse cx="88" cy="112" rx="14" ry="16" fill="#e36846" stroke="#3a332c" stroke-width="4.2"/>',
    '  <path d="M 78 106 C 84 104 92 106 96 112 M 76 116 C 84 114 92 116 98 122" fill="none" stroke="#c45c5c" stroke-width="3"/>',
    '  ' + sparkle(140, 74, 4.6),
    '  ' + sparkle(48, 100, 4),
    '</g>'
  ].join('');

  /* =========================================================
     矢 — 矢じり・なえ・羽根のついた矢（甲骨文「矢」に一致）
     ========================================================= */
  var YA_SVG = [
    '<g stroke-linecap="round" stroke-linejoin="round">',
    '  <!-- 矢じり（石の鏃） -->',
    '  <path d="M 103 12 C 112 28 126 46 134 62 C 124 58 114 54 106 50 L 106 66 L 100 66 L 100 50 C 92 54 82 58 72 64 C 80 46 94 26 103 12 Z" fill="#cbd4db" stroke="#3a332c" stroke-width="5"/>',
    '  <path d="M 103 24 C 108 36 116 46 122 54" fill="none" stroke="#ffffff" stroke-width="3.4"/>',
    '  <path d="M 100 50 L 102 62" fill="none" stroke="#8e9aa3" stroke-width="3"/>',
    '  <!-- なえ（木の軸） -->',
    '  <path d="M 98 60 L 110 60 L 110 184 L 98 184 Z" fill="#9e6d43" stroke="#3a332c" stroke-width="4.8"/>',
    '  <path d="M 104 62 L 104 178" fill="none" stroke="#d4ab82" stroke-width="3"/>',
    '  <!-- 羽根（下部に左右へ開く） -->',
    '  <path d="M 98 140 C 86 152 78 168 76 184 C 88 178 98 166 102 152 Z" fill="#68a365" stroke="#3a332c" stroke-width="4.4"/>',
    '  <path d="M 110 138 C 122 148 130 162 132 178 C 120 172 112 162 106 150 Z" fill="#68a365" stroke="#3a332c" stroke-width="4.4"/>',
    '  <path d="M 94 150 C 90 160 86 170 84 178 M 114 148 C 118 158 122 166 126 172" fill="none" stroke="#b5dcb0" stroke-width="3"/>',
    '  <!-- 羽根の結び -->',
    '  <path d="M 96 130 C 104 126 112 126 120 130 C 120 138 114 142 108 142 C 102 142 96 138 96 130 Z" fill="#e36846" stroke="#3a332c" stroke-width="3.6"/>',
    '  ' + sparkle(150, 82, 4.4),
    '  ' + sparkle(56, 108, 4),
    '</g>'
  ].join('');

  /* =========================================================
     刀 — 反りのある刀の刃と柄（甲骨文「刀」に一致）
     ========================================================= */
  var TOU_SVG = [
    '<g stroke-linecap="round" stroke-linejoin="round">',
    '<!-- 細長い柄（左下へ） -->',
    '<path d="M 90 129 L 104 112" fill="none" stroke="#3a332c" stroke-width="16"/>',
    '<path d="M 90 129 L 104 112" fill="none" stroke="#e36846" stroke-width="9.4"/>',
    '<path d="M 94 124 L 99 129 M 98 119 L 103 124 M 102 115 L 107 120" fill="none" stroke="#f6c85f" stroke-width="3"/>',
    '<path d="M 90 129 C 86 134 85 139 87 143 C 91 139 93 135 90 129 Z" fill="#f6c85f" stroke="#3a332c" stroke-width="3.2"/>',
    '<!-- 鍔（つば） -->',
    '<ellipse cx="104" cy="110" rx="9.4" ry="6" transform="rotate(-42 104 110)" fill="#f6c85f" stroke="#3a332c" stroke-width="4.2"/>',
    '<!-- 緩やかにS字に反る細長い刀身 -->',
    '<path d="M 115 20 C 107 30 100 46 96 62 C 93 76 98 90 106 102 C 112 112 116 122 116 134 C 116 150 110 164 100 176 C 107 168 111 158 112 148 C 113 136 108 124 101 112 C 93 100 87 84 87 66 C 88 48 99 31 115 20 Z" fill="#cfe0ec" stroke="#3a332c" stroke-width="4.6"/>',
    '<!-- 刃の照り -->',
    '<path d="M 110 32 C 101 46 96 60 96 72 C 97 86 104 98 111 108" fill="none" stroke="#f4fafe" stroke-width="3.2"/>',
    '<path d="M 114 122 C 114 138 110 152 104 164" fill="none" stroke="#f4fafe" stroke-width="2.8"/>',
    '<!-- 刃の波（刃文） -->',
    '<path d="M 104 94 C 108 100 112 106 115 114" fill="none" stroke="#9fb6c6" stroke-width="2.8"/>',
    '<path d="M 104 138 C 104 148 102 158 98 166" fill="none" stroke="#9fb6c6" stroke-width="2.8"/>',
    '<!-- きらめき -->',
    '<path d="M 113 86 L 114.6 90 L 118 91.6 L 114.6 93.2 L 113 97 L 111.4 93.2 L 108 91.6 L 111.4 90 Z" fill="#fae39e"/>',
    '</g>'
  ].join('');

  /* =========================================================
     船 — ふね（舟）と、水しぶきの音（㕣）（金文「船」に一致）
     ========================================================= */
  var SEN_SVG = [
    '<g stroke-linecap="round" stroke-linejoin="round">',
    '  <!-- ふね（舟）の船べり -->',
    '  <path d="M 58 24 C 42 54 34 100 40 136 C 44 158 66 170 78 164 C 90 158 94 138 92 116 C 88 86 78 54 66 24 Z" fill="#9e6d43" stroke="#3a332c" stroke-width="5"/>',
    '  <path d="M 60 40 C 50 66 46 102 50 130 C 54 148 64 156 72 152 C 80 148 82 134 80 116 C 76 90 70 58 60 40 Z" fill="#d4ab82"/>',
    '  <path d="M 52 76 L 86 74 M 48 102 L 88 100 M 52 128 L 86 130" fill="none" stroke="#9e6d43" stroke-width="3.2"/>',
    '  <path d="M 60 44 C 52 68 48 102 52 128" fill="none" stroke="#f4dec2" stroke-width="3"/>',
    '  <!-- 舟のオール -->',
    '  <path d="M 44 116 C 58 106 74 96 90 90" fill="none" stroke="#3a332c" stroke-width="9"/>',
    '  <path d="M 44 116 C 58 106 74 96 90 90" fill="none" stroke="#b58524" stroke-width="4"/>',
    '  <path d="M 82 84 C 92 82 98 88 96 96 C 92 102 84 100 82 94 Z" fill="#b58524" stroke="#3a332c" stroke-width="3.8"/>',
    '  <!-- 船の上の小旗 -->',
    '  <path d="M 64 28 L 72 28 L 72 54 L 64 54 Z" fill="#b58524" stroke="#3a332c" stroke-width="3.8"/>',
    '  <path d="M 72 30 L 90 40 L 72 50 Z" fill="#fff6e8" stroke="#3a332c" stroke-width="3.8"/>',
    '  <!-- 舟のへりの波 -->',
    '  <path d="M 28 116 C 34 110 42 110 48 116 M 24 140 C 32 134 40 134 46 140" fill="none" stroke="#5fa8cc" stroke-width="4.4"/>',
    '  <!-- 右の「八」：水しぶき -->',
    '  <path d="M 146 28 C 132 42 118 60 106 84 C 102 92 112 100 118 90 C 130 70 142 50 154 36 Z" fill="#5fa8cc" stroke="#3a332c" stroke-width="4.8"/>',
    '  <path d="M 152 34 C 164 48 174 66 180 84 C 182 94 170 98 166 88 C 160 72 152 56 144 44 Z" fill="#5fa8cc" stroke="#3a332c" stroke-width="4.8"/>',
    '  <circle cx="128" cy="54" r="5" fill="#bce2f2" stroke="#3a332c" stroke-width="3"/>',
    '  <circle cx="158" cy="70" r="4.4" fill="#bce2f2" stroke="#3a332c" stroke-width="3"/>',
    '  <!-- 右の「口」：船に積んだ木の箱 -->',
    '  <rect x="118" y="112" width="54" height="62" rx="10" fill="#d4ab82" stroke="#3a332c" stroke-width="5"/>',
    '  <rect x="128" y="122" width="34" height="42" rx="6" fill="#f4dec2" stroke="#3a332c" stroke-width="3.8"/>',
    '  <path d="M 134 134 L 156 134 M 134 146 L 156 146 M 145 124 L 145 162" fill="none" stroke="#9e6d43" stroke-width="3"/>',
    '  ' + sparkle(104, 104, 4.2),
    '  ' + sparkle(32, 86, 4),
    '</g>'
  ].join('');

  /* =========================================================
     紙 — 細い糸（糸）と、紙をすくわく（氏）（小篆「紙」に一致）
     ========================================================= */
  var KAMI_SVG = [
    '<g stroke-linecap="round" stroke-linejoin="round">',
    '  <!-- 糸の上の環 -->',
    '  <path d="M 72 22 C 92 28 100 46 92 58 C 86 66 78 68 72 68 C 66 68 58 66 52 58 C 44 46 52 28 72 22 Z" fill="#e88c8c" stroke="#3a332c" stroke-width="4.8"/>',
    '  <path d="M 54 42 C 62 48 82 52 90 56 M 90 42 C 82 48 62 52 54 56" fill="none" stroke="#c45c5c" stroke-width="3.2"/>',
    '  <!-- 糸の下の環 -->',
    '  <path d="M 72 64 C 90 70 96 86 90 98 C 84 108 78 110 72 110 C 66 110 58 108 52 98 C 46 86 54 70 72 64 Z" fill="#e88c8c" stroke="#3a332c" stroke-width="4.8"/>',
    '  <path d="M 54 82 C 62 88 82 92 88 96 M 88 82 C 82 88 62 92 54 96" fill="none" stroke="#c45c5c" stroke-width="3"/>',
    '  <path d="M 58 74 C 64 70 76 66 84 66" fill="none" stroke="#fad0d0" stroke-width="3.4"/>',
    '  <!-- 糸の三本あし -->',
    '  <path d="M 58 110 C 52 128 48 146 48 168" fill="none" stroke="#3a332c" stroke-width="13"/>',
    '  <path d="M 58 110 C 52 128 48 146 48 168" fill="none" stroke="#e88c8c" stroke-width="6.6"/>',
    '  <path d="M 72 106 C 70 130 70 154 72 178" fill="none" stroke="#3a332c" stroke-width="13"/>',
    '  <path d="M 72 106 C 70 130 70 154 72 178" fill="none" stroke="#e88c8c" stroke-width="6.6"/>',
    '  <path d="M 86 110 C 90 128 92 146 92 166" fill="none" stroke="#3a332c" stroke-width="13"/>',
    '  <path d="M 86 110 C 90 128 92 146 92 166" fill="none" stroke="#e88c8c" stroke-width="6.6"/>',
    '  <circle cx="72" cy="20" r="7" fill="#e88c8c" stroke="#3a332c" stroke-width="3.8"/>',
    '  <!-- 氏：紙をすく木わく -->',
    '  <path d="M 102 24 C 120 20 142 22 156 28 C 162 30 160 42 152 42 C 138 38 120 36 106 38 C 100 36 98 26 102 24 Z" fill="#9e6d43" stroke="#3a332c" stroke-width="4.8"/>',
    '  <path d="M 114 34 L 128 34 L 130 150 C 130 160 128 168 124 174 L 114 172 C 118 164 118 154 118 144 Z" fill="#9e6d43" stroke="#3a332c" stroke-width="4.8"/>',
    '  <path d="M 106 58 C 122 54 138 56 148 62 C 152 66 150 78 142 78 C 132 72 120 72 108 74 C 102 72 102 60 106 58 Z" fill="#9e6d43" stroke="#3a332c" stroke-width="4.6"/>',
    '  <!-- すいた和紙 -->',
    '  <path d="M 128 40 C 142 40 154 44 160 50 C 158 86 156 122 150 158 C 142 162 134 160 130 156 C 132 118 132 78 128 40 Z" fill="#fff6e8" stroke="#3a332c" stroke-width="4.6"/>',
    '  <path d="M 138 52 C 138 84 138 116 136 150 M 148 52 C 148 84 146 118 144 152" fill="none" stroke="#bce2f2" stroke-width="3"/>',
    '  <path d="M 130 138 C 140 132 150 124 156 116 C 162 112 168 120 162 126 C 152 134 140 142 130 148 Z" fill="#9e6d43" stroke="#3a332c" stroke-width="4.2"/>',
    '  ' + sparkle(150, 100, 4.2),
    '  ' + sparkle(34, 92, 4),
    '</g>'
  ].join('');

  /* =========================================================
     線 — 細い糸（糸）と、わき出る泉（泉）（小篆「線」に一致）
     ========================================================= */
  var SENLINE_SVG = [
    '<g stroke-linecap="round" stroke-linejoin="round">',
    '  <!-- 糸の上の環 -->',
    '  <path d="M 70 22 C 88 26 96 42 90 54 C 84 62 76 64 70 64 C 64 64 56 62 50 54 C 44 42 52 26 70 22 Z" fill="#e88c8c" stroke="#3a332c" stroke-width="4.6"/>',
    '  <path d="M 52 42 C 60 46 78 50 86 52 M 86 42 C 78 46 60 50 52 52" fill="none" stroke="#c45c5c" stroke-width="3"/>',
    '  <!-- 糸の下の環 -->',
    '  <path d="M 70 62 C 86 68 92 82 88 94 C 82 102 76 104 70 104 C 64 104 56 102 50 94 C 44 82 52 68 70 62 Z" fill="#e88c8c" stroke="#3a332c" stroke-width="4.6"/>',
    '  <path d="M 52 80 C 60 84 78 88 86 90 M 86 80 C 78 84 60 88 52 90" fill="none" stroke="#c45c5c" stroke-width="2.8"/>',
    '  <path d="M 56 72 C 62 68 74 64 82 64" fill="none" stroke="#fad0d0" stroke-width="3.2"/>',
    '  <!-- 糸のあし -->',
    '  <path d="M 56 106 C 52 126 52 146 56 166" fill="none" stroke="#3a332c" stroke-width="12"/>',
    '  <path d="M 56 106 C 52 126 52 146 56 166" fill="none" stroke="#e88c8c" stroke-width="6"/>',
    '  <path d="M 70 102 C 68 130 68 156 70 180" fill="none" stroke="#3a332c" stroke-width="12"/>',
    '  <path d="M 70 102 C 68 130 68 156 70 180" fill="none" stroke="#e88c8c" stroke-width="6"/>',
    '  <path d="M 84 106 C 86 124 86 142 82 160" fill="none" stroke="#3a332c" stroke-width="12"/>',
    '  <path d="M 84 106 C 86 124 86 142 82 160" fill="none" stroke="#e88c8c" stroke-width="6"/>',
    '  <circle cx="70" cy="20" r="7" fill="#e88c8c" stroke="#3a332c" stroke-width="3.8"/>',
    '  <!-- 泉：わき出る山 -->',
    '  <path d="M 98 58 C 106 40 116 24 124 14 C 132 26 142 42 150 54 Z" fill="#68a365" stroke="#3a332c" stroke-width="4.8"/>',
    '  <path d="M 116 40 C 120 34 124 28 126 24" fill="none" stroke="#b5dcb0" stroke-width="3.2"/>',
    '  <!-- 泉：白い水わく -->',
    '  <path d="M 100 54 C 114 50 134 50 148 54 C 152 72 152 96 148 112 C 134 116 114 116 100 112 C 96 96 96 72 100 54 Z" fill="#fff6e8" stroke="#3a332c" stroke-width="4.8"/>',
    '  <ellipse cx="124" cy="82" rx="13" ry="8" fill="#bce2f2" stroke="#3a332c" stroke-width="3.2"/>',
    '  <path d="M 116 82 C 120 78 128 78 132 82" fill="none" stroke="#ffffff" stroke-width="3"/>',
    '  <!-- 泉：下へ流れる三すじ -->',
    '  <path d="M 102 114 C 98 132 98 150 102 172" fill="none" stroke="#3a332c" stroke-width="12"/>',
    '  <path d="M 102 114 C 98 132 98 150 102 172" fill="none" stroke="#5fa8cc" stroke-width="6"/>',
    '  <path d="M 124 116 C 122 136 124 156 126 180" fill="none" stroke="#3a332c" stroke-width="12"/>',
    '  <path d="M 124 116 C 122 136 124 156 126 180" fill="none" stroke="#5fa8cc" stroke-width="6"/>',
    '  <path d="M 146 114 C 150 130 150 148 146 168" fill="none" stroke="#3a332c" stroke-width="12"/>',
    '  <path d="M 146 114 C 150 130 150 148 146 168" fill="none" stroke="#5fa8cc" stroke-width="6"/>',
    '  ' + sparkle(90, 40, 4),
    '  ' + sparkle(158, 92, 4),
    '</g>'
  ].join('');

  /* =========================================================
     組 — 糸を組む（糸）と、木の棚（且）（金文「組」に一致）
     ========================================================= */
  var SO_SVG = [
    '<g stroke-linecap="round" stroke-linejoin="round">',
    '  <!-- 糸の上の環 -->',
    '  <path d="M 68 24 C 88 28 96 46 88 58 C 82 66 74 68 68 68 C 62 68 54 66 48 58 C 40 46 48 28 68 24 Z" fill="#e88c8c" stroke="#3a332c" stroke-width="4.8"/>',
    '  <path d="M 50 44 C 58 50 78 54 86 56 M 86 44 C 78 50 58 54 50 56" fill="none" stroke="#c45c5c" stroke-width="3.2"/>',
    '  <!-- 糸の下の環 -->',
    '  <path d="M 68 64 C 86 70 92 86 86 98 C 80 106 74 108 68 108 C 62 108 54 106 48 98 C 42 86 50 70 68 64 Z" fill="#e88c8c" stroke="#3a332c" stroke-width="4.8"/>',
    '  <path d="M 50 84 C 58 90 78 94 84 96 M 84 84 C 78 90 58 94 50 96" fill="none" stroke="#c45c5c" stroke-width="3"/>',
    '  <path d="M 54 76 C 60 72 72 68 80 68" fill="none" stroke="#fad0d0" stroke-width="3.4"/>',
    '  <!-- 糸のあし -->',
    '  <path d="M 56 110 C 50 128 48 148 52 166" fill="none" stroke="#3a332c" stroke-width="13"/>',
    '  <path d="M 56 110 C 50 128 48 148 52 166" fill="none" stroke="#e88c8c" stroke-width="6.6"/>',
    '  <path d="M 70 106 C 68 132 68 152 70 170" fill="none" stroke="#3a332c" stroke-width="13"/>',
    '  <path d="M 70 106 C 68 132 68 152 70 170" fill="none" stroke="#e88c8c" stroke-width="6.6"/>',
    '  <path d="M 84 110 C 88 126 88 142 84 158" fill="none" stroke="#3a332c" stroke-width="13"/>',
    '  <path d="M 84 110 C 88 126 88 142 84 158" fill="none" stroke="#e88c8c" stroke-width="6.6"/>',
    '  <circle cx="68" cy="21" r="7" fill="#e88c8c" stroke="#3a332c" stroke-width="3.8"/>',
    '  <!-- 且：板を重ねた棚 -->',
    '  <rect x="104" y="58" width="54" height="92" rx="8" fill="#f4dec2" stroke="#3a332c" stroke-width="5"/>',
    '  <path d="M 104 70 C 120 66 142 66 158 70 L 158 84 C 142 80 120 80 104 84 Z" fill="#9e6d43" stroke="#3a332c" stroke-width="4.4"/>',
    '  <path d="M 104 96 C 120 92 142 92 158 96 L 158 110 C 142 106 120 106 104 110 Z" fill="#9e6d43" stroke="#3a332c" stroke-width="4.4"/>',
    '  <path d="M 104 122 C 120 118 142 118 158 122 L 158 136 C 142 132 120 132 104 136 Z" fill="#9e6d43" stroke="#3a332c" stroke-width="4.4"/>',
    '  <path d="M 110 74 C 124 71 138 71 152 74 M 110 100 C 124 97 138 97 152 100" fill="none" stroke="#d4ab82" stroke-width="2.8"/>',
    '  <!-- 棚の台 -->',
    '  <path d="M 96 156 C 114 152 146 152 166 156 C 172 158 170 170 162 170 C 140 166 116 166 100 170 C 92 168 92 158 96 156 Z" fill="#6b4527" stroke="#3a332c" stroke-width="4.8"/>',
    '  ' + sparkle(166, 46, 4.2),
    '  ' + sparkle(30, 92, 4),
    '</g>'
  ].join('');

  /* =========================================================
     絵 — 糸（糸）と、絵をかく屋根（会）（小篆「絵」に一致）
     ========================================================= */
  var E_SVG = [
    '<g stroke-linecap="round" stroke-linejoin="round">',
    '  <!-- 糸の上の環 -->',
    '  <path d="M 62 22 C 80 26 86 40 80 50 C 74 58 68 60 62 60 C 56 60 48 58 44 50 C 38 40 44 26 62 22 Z" fill="#e88c8c" stroke="#3a332c" stroke-width="4.6"/>',
    '  <path d="M 46 40 C 54 44 70 48 78 50 M 78 40 C 70 44 54 48 46 50" fill="none" stroke="#c45c5c" stroke-width="3"/>',
    '  <!-- 糸の下の環 -->',
    '  <path d="M 62 58 C 78 64 84 78 80 90 C 74 100 68 102 62 102 C 56 102 48 100 42 90 C 36 78 44 64 62 58 Z" fill="#e88c8c" stroke="#3a332c" stroke-width="4.6"/>',
    '  <path d="M 44 78 C 52 82 70 86 78 88 M 78 78 C 70 82 52 86 44 88" fill="none" stroke="#c45c5c" stroke-width="2.8"/>',
    '  <path d="M 46 70 C 52 66 64 62 74 62" fill="none" stroke="#fad0d0" stroke-width="3.2"/>',
    '  <!-- 糸のあし -->',
    '  <path d="M 54 104 C 50 124 50 146 54 166" fill="none" stroke="#3a332c" stroke-width="12"/>',
    '  <path d="M 54 104 C 50 124 50 146 54 166" fill="none" stroke="#e88c8c" stroke-width="6"/>',
    '  <path d="M 64 102 C 62 130 62 154 64 176" fill="none" stroke="#3a332c" stroke-width="12"/>',
    '  <path d="M 64 102 C 62 130 62 154 64 176" fill="none" stroke="#e88c8c" stroke-width="6"/>',
    '  <path d="M 76 104 C 80 124 80 142 76 160" fill="none" stroke="#3a332c" stroke-width="12"/>',
    '  <path d="M 76 104 C 80 124 80 142 76 160" fill="none" stroke="#e88c8c" stroke-width="6"/>',
    '  <circle cx="62" cy="20" r="7" fill="#e88c8c" stroke="#3a332c" stroke-width="3.8"/>',
    '  <!-- 会：屋根（亼） -->',
    '  <path d="M 118 14 C 106 28 96 42 86 54 C 82 60 90 68 98 62 C 108 50 120 38 130 30 C 140 38 148 48 156 58 C 162 64 172 58 166 50 C 154 34 138 22 118 14 Z" fill="#9e6d43" stroke="#3a332c" stroke-width="4.8"/>',
    '  <path d="M 92 56 C 112 52 140 52 160 56 C 166 58 164 68 156 68 C 138 64 112 64 94 68 C 86 66 86 58 92 56 Z" fill="#9e6d43" stroke="#3a332c" stroke-width="4.6"/>',
    '  <!-- 会のなかの絵（山と太陽） -->',
    '  <rect x="98" y="68" width="58" height="42" rx="6" fill="#bce2f2" stroke="#3a332c" stroke-width="4.4"/>',
    '  <circle cx="140" cy="80" r="7" fill="#e8b84b" stroke="#3a332c" stroke-width="3"/>',
    '  <path d="M 102 104 C 110 90 118 80 124 76 C 132 84 140 96 150 106 Z" fill="#68a365" stroke="#3a332c" stroke-width="3.6"/>',
    '  <!-- 会：下の木の箱と絵の具 -->',
    '  <rect x="96" y="114" width="62" height="50" rx="8" fill="#d4ab82" stroke="#3a332c" stroke-width="4.8"/>',
    '  <rect x="106" y="124" width="42" height="30" rx="5" fill="#f4dec2" stroke="#3a332c" stroke-width="3.4"/>',
    '  <circle cx="118" cy="139" r="6" fill="#e36846" stroke="#3a332c" stroke-width="2.8"/>',
    '  <circle cx="136" cy="139" r="6" fill="#4d7ea8" stroke="#3a332c" stroke-width="2.8"/>',
    '  ' + sparkle(176, 74, 4.2),
    '  ' + sparkle(100, 20, 4),
    '</g>'
  ].join('');

  /* =========================================================
     画 — 筆で田の区画をかき分ける（甲骨文「画」に一致）
     ========================================================= */
  var GA_SVG = [
    '<g stroke-linecap="round" stroke-linejoin="round">',
    '  <!-- 上の田（区画のしるし） -->',
    '  <path d="M 80 30 C 92 26 112 26 126 30 C 128 40 128 50 126 60 C 112 64 92 64 80 60 C 78 50 78 40 80 30 Z" fill="#b5dcb0" stroke="#3a332c" stroke-width="4.2"/>',
    '  <path d="M 80 44 L 126 44 M 94 27 L 94 62 M 112 27 L 112 62" fill="none" stroke="#9e6d43" stroke-width="4"/>',
    '  <path d="M 86 34 L 90 34 M 100 52 L 104 52 M 116 36 L 120 36" fill="none" stroke="#3f7340" stroke-width="3.4"/>',
    '  <!-- 下の田のわく（U字） -->',
    '  <path d="M 66 142 C 64 156 64 170 66 180 C 68 185 78 185 80 180 L 80 150 L 124 150 L 124 180 C 126 185 136 185 138 180 C 140 170 140 156 138 142 Z" fill="#9e6d43" stroke="#3a332c" stroke-width="4.8"/>',
    '  <path d="M 84 138 C 96 134 110 134 122 138 C 124 146 114 150 102 150 C 94 150 86 148 84 138 Z" fill="#68a365" stroke="#3a332c" stroke-width="4"/>',
    '  <!-- 区画をかき分ける木のくい（交差） -->',
    '  <path d="M 84 92 C 92 90 96 94 100 100 C 108 110 116 122 124 132" fill="none" stroke="#3a332c" stroke-width="12"/>',
    '  <path d="M 84 92 C 92 90 96 94 100 100 C 108 110 116 122 124 132" fill="none" stroke="#9e6d43" stroke-width="6"/>',
    '  <path d="M 124 92 C 116 100 104 114 90 132" fill="none" stroke="#3a332c" stroke-width="12"/>',
    '  <path d="M 124 92 C 116 100 104 114 90 132" fill="none" stroke="#9e6d43" stroke-width="6"/>',
    '  <!-- 筆（ふで） -->',
    '  <path d="M 98 16 C 104 14 110 16 111 22 L 111 128 L 97 128 Z" fill="#b58524" stroke="#3a332c" stroke-width="4.6"/>',
    '  <path d="M 102 20 L 102 124" fill="none" stroke="#fae39e" stroke-width="3"/>',
    '  <path d="M 97 126 L 111 126 L 111 134 C 110 150 107 164 104 174 C 101 164 98 150 97 134 Z" fill="#3a332c" stroke="#3a332c" stroke-width="3.6"/>',
    '  <!-- 引いた墨の線 -->',
    '  <path d="M 82 182 C 94 176 114 176 128 182" fill="none" stroke="#3a332c" stroke-width="6"/>',
    '  ' + sparkle(148, 62, 4.2),
    '  ' + sparkle(48, 116, 4),
    '</g>'
  ].join('');

  /* =========================================================
     図 — 囲い（囗）の中に、地図のしるしを書きこむ（金文「図」に一致）
     ========================================================= */
  var ZU_SVG = [
    '<g stroke-linecap="round" stroke-linejoin="round">',
    '  <!-- かこいの壁（囗） -->',
    '  <rect x="28" y="16" width="146" height="160" rx="38" fill="#9e6d43" stroke="#3a332c" stroke-width="5"/>',
    '  <rect x="50" y="38" width="102" height="116" rx="24" fill="#fff6e8" stroke="#3a332c" stroke-width="4.8"/>',
    '  <path d="M 40 44 C 46 34 56 28 68 26 M 44 142 C 50 154 62 162 76 164 M 146 160 C 156 154 162 144 164 132 M 158 40 C 162 46 164 54 164 62" fill="none" stroke="#d4ab82" stroke-width="3.4"/>',
    '  <!-- 地図の赤い目印 -->',
    '  <path d="M 100 44 C 112 44 120 54 120 66 C 120 82 104 94 100 98 C 96 94 80 82 80 66 C 80 54 88 44 100 44 Z" fill="#e36846" stroke="#3a332c" stroke-width="4.6"/>',
    '  <circle cx="100" cy="66" r="6" fill="#fff6e8" stroke="#3a332c" stroke-width="3"/>',
    '  <!-- 地図の道 -->',
    '  <path d="M 58 108 C 78 104 122 104 142 108 C 148 110 146 120 138 120 C 120 116 78 116 62 120 C 54 118 54 110 58 108 Z" fill="#d4ab82" stroke="#3a332c" stroke-width="4.2"/>',
    '  <!-- 地図の田んぼ -->',
    '  <rect x="80" y="122" width="46" height="26" rx="6" fill="#b5dcb0" stroke="#3a332c" stroke-width="4"/>',
    '  <path d="M 103 124 L 103 146 M 82 135 L 124 135" fill="none" stroke="#68a365" stroke-width="3.2"/>',
    '  <!-- 地図の川 -->',
    '  <path d="M 62 60 C 70 70 72 80 68 92" fill="none" stroke="#5fa8cc" stroke-width="4.4"/>',
    '  ' + sparkle(140, 66, 4.2),
    '  ' + sparkle(100, 20, 4),
    '</g>'
  ].join('');

  window.APP17_V2_ITEMS.push(
    /* 家（宀＋豕） */
    {
      char: '家',
      mode: 'ideograph',
      components: [
        { glyph: '宀', label: 'やね（宀）' },
        { glyph: '豕', label: 'ぶた（豕）' }
      ],
      illustrationSvg: KAI_SVG
    },
    /* 戸 */
    {
      char: '戸',
      mode: 'pictograph',
      illustrationSvg: TO_SVG
    },
    /* 門 */
    {
      char: '門',
      mode: 'pictograph',
      illustrationSvg: MON_SVG
    },
    /* 室（宀＋至） */
    {
      char: '室',
      mode: 'phono',
      components: [
        { glyph: '宀', label: 'やね（宀）' },
        { glyph: '至', label: 'シツ（音）' }
      ],
      illustrationSvg: SHITSU_SVG
    },
    /* 店（广＋占・部品合成） */
    {
      char: '店', originFit: 1,
      mode: 'phono',
      components: [
        { glyph: '广', label: 'がけの下の家（广）' },
        { glyph: '占', label: 'テン（音）' }
      ],
      illustrationParts: [
        { part: '广', box: { x: -15.9, y: -8.2, w: 231.1, h: 228.4 }, preserveAspectRatio: 'none' },
        { part: '占', box: { x: 26.8, y: 59.4, w: 160.9, h: 139.9 }, preserveAspectRatio: 'none' }
      ]
    },
    /* 市（亠＋巾） */
    {
      char: '市',
      mode: 'ideograph',
      components: [
        { glyph: '亠', label: 'かんむり（亠）' },
        { glyph: '巾', label: 'ぬの（巾）' }
      ],
      illustrationSvg: SHI_SVG
    },
    /* 京 */
    {
      char: '京',
      mode: 'pictograph',
      illustrationSvg: KYO_SVG
    },
    /* 国（囗＋玉） */
    {
      char: '国',
      mode: 'ideograph',
      components: [
        { glyph: '囗', label: 'かこい（囗）' },
        { glyph: '玉', label: 'たま（玉）' }
      ],
      illustrationSvg: KOKU_SVG
    },
    /* 社（礻＋土・部品合成） */
    {
      char: '社',
      mode: 'phono',
      components: [
        { glyph: '礻', label: 'まつりごと（礻）' },
        { glyph: '土', label: 'ト（音）' }
      ],
      illustrationParts: [
        { part: '礻', box: { x: 5, y: 6, w: 123, h: 188 }, preserveAspectRatio: 'none' },
        { part: '土', box: { x: 55, y: 11, w: 150, h: 150 } }
      ]
    },
    /* 寺（止＋寸） */
    {
      char: '寺',
      mode: 'phono',
      components: [
        { glyph: '止', label: 'あし（止）' },
        { glyph: '寸', label: 'て（寸）' }
      ],
      illustrationSvg: '<g data-origin-fit="1" transform="translate(24.317 11.6667) scale(0.78 0.9017)">' + JI_SVG + '</g>'},
    /* 園（囗＋袁・部品合成） */
    {
      char: '園',
      mode: 'phono',
      components: [
        { glyph: '囗', label: 'かこい（囗）' },
        { glyph: '袁', label: 'エン（音）' }
      ],
      illustrationParts: [
        { part: '囗', box: { x: 6, y: 3, w: 197, h: 197 }, preserveAspectRatio: 'none' },
        { part: '袁', box: { x: 31, y: 33, w: 141, h: 149 }, preserveAspectRatio: 'none' }
      ]
    },
    /* 場（土＋易） */
    {
      char: '場',
      mode: 'phono',
      components: [
        { glyph: '土', label: 'つちへん（土）' },
        { glyph: '易', label: 'ジョウ（音）' }
      ],
      illustrationSvg: JO_SVG
    },
    /* 広（广＋厶・部品合成） */
    {
      char: '広',
      mode: 'phono',
      components: [
        { glyph: '广', label: 'がけの下の家（广）' },
        { glyph: '厶', label: 'コウ（音）' }
      ],
      illustrationParts: [
        { part: '广', box: { x: 14, y: 0, w: 168, h: 196 } },
        { part: '厶', box: { x: 44, y: 46, w: 120, h: 120 } }
      ]
    },
    /* 間（門＋日・部品合成） */
    {
      char: '間',
      mode: 'ideograph',
      components: [
        { glyph: '門', label: 'もん（門）' },
        { glyph: '日', label: 'ひかり（日）' }
      ],
      illustrationParts: [
        { part: '門', box: { x: 36, y: 63, w: 130, h: 130 } },
        { part: '日', box: { x: 82, y: 5, w: 56, h: 56 } }
      ]
    },
    /* 台（厶＋口・部品合成） */
    {
      char: '台',
      mode: 'phono',
      components: [
        { glyph: '厶', label: 'イ（音）' },
        { glyph: '口', label: 'くち（口）' }
      ],
      illustrationParts: [
        { part: '厶', box: { x: 14, y: 8, w: 172, h: 114 }, preserveAspectRatio: 'none' },
        { part: '口', box: { x: 42, y: 95, w: 125, h: 97 }, preserveAspectRatio: 'none' }
      ]
    },
    /* 弓 */
    {
      char: '弓',
      mode: 'pictograph',
      illustrationSvg: '<g data-origin-fit="1" transform="translate(20.86 14.7315) scale(0.78 0.879)">' + KYU_SVG + '</g>'},
    /* 矢 */
    {
      char: '矢',
      mode: 'pictograph',
      illustrationSvg: '<g data-origin-fit="1" transform="translate(19.499 13.8505) scale(0.78 0.8791)">' + YA_SVG + '</g>'},
    /* 刀 */
    {
      char: '刀',
      mode: 'pictograph',
      illustrationSvg: TOU_SVG
    },
    /* 工（共通パーツ「工」の甲骨文一致イラストを再利用） */
    {
      char: '工',
      mode: 'pictograph',
      illustrationSvg: (window.APP17_V2_RADICALS || {})['工']
    },
    /* 船（舟＋㕣） */
    {
      char: '船',
      mode: 'phono',
      components: [
        { glyph: '舟', label: 'ふねへん（舟）' },
        { glyph: '㕣', label: 'エン（音）' }
      ],
      illustrationSvg: SEN_SVG
    },
    /* 紙（糸＋氏） */
    {
      char: '紙',
      mode: 'phono',
      components: [
        { glyph: '糸', label: 'いとへん（糸）' },
        { glyph: '氏', label: 'シ（音）' }
      ],
      illustrationSvg: KAMI_SVG
    },
    /* 細（糸＋田・部品合成） */
    {
      char: '細',
      mode: 'phono',
      components: [
        { glyph: '糸', label: 'いとへん（糸）' },
        { glyph: '田', label: 'サイ（音）' }
      ],
      illustrationParts: [
        { part: '糸', box: { x: 22, y: 1, w: 102, h: 195 }, preserveAspectRatio: 'none' },
        { part: '田', box: { x: 100, y: 18, w: 65, h: 156 }, preserveAspectRatio: 'none' }
      ]
    },
    /* 線（糸＋泉） */
    {
      char: '線',
      mode: 'phono',
      components: [
        { glyph: '糸', label: 'いとへん（糸）' },
        { glyph: '泉', label: 'セン（音）' }
      ],
      illustrationSvg: SENLINE_SVG
    },
    /* 組（糸＋且） */
    {
      char: '組',
      mode: 'phono',
      components: [
        { glyph: '糸', label: 'いとへん（糸）' },
        { glyph: '且', label: 'ソ（音）' }
      ],
      illustrationSvg: SO_SVG
    },
    /* 絵（糸＋会） */
    {
      char: '絵',
      mode: 'phono',
      components: [
        { glyph: '糸', label: 'いとへん（糸）' },
        { glyph: '会', label: 'カイ（音）' }
      ],
      illustrationSvg: E_SVG
    },
    /* 画（聿＋田） */
    {
      char: '画',
      mode: 'ideograph',
      components: [
        { glyph: '聿', label: 'ふで（筆）' },
        { glyph: '田', label: 'たんぼ（田）' }
      ],
      illustrationSvg: '<g data-origin-fit="1" transform="translate(23.497 13.0602) scale(0.78 0.8733)">' + GA_SVG + '</g>'},
    /* 図（囗＋しるし） */
    {
      char: '図',
      mode: 'ideograph',
      components: [
        { glyph: '囗', label: 'かこい（囗）' },
        { glyph: '・', label: 'かいた しるし' }
      ],
      illustrationSvg: ZU_SVG
    }
  );

})();
