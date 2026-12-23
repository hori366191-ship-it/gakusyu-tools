/* app17 v2 小3 ひと・社会・役目・神事・関係（バッチ 3-3: 25字）
 * 形声: 漢・客・係・仕・使・住・助・神・他・代・勉・礼
 *   （住＝亻+主、他＝亻+也 は共通パーツ合成、残りは専用1枚絵）
 * 会意: 委・員・化・君・祭・者・守・族・童・負・役
 * 象形・指事: 主・世
 * 各字の最古古文字（甲骨文・金文・小篆・部品古文字）の姿勢・重心・シルエットに一致させた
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

  /* 統一デザインの立ち姿（左向き・幅約66・高さ約176のローカル座標系） */
  function personMarkup(robe, robeDark, belt) {
    return [
      '<g stroke-linecap="round" stroke-linejoin="round">',
      '  <path d="M 42 122 L 40 172 C 40 182 54 182 54 172 L 56 124 Z" fill="' + robeDark + '" stroke="#3a332c" stroke-width="5.4"/>',
      '  <path d="M 64 124 L 66 172 C 66 182 80 182 80 172 L 78 122 Z" fill="' + robeDark + '" stroke="#3a332c" stroke-width="5.4"/>',
      '  <path d="M 36 174 C 36 184 56 186 58 178 L 54 170 Z" fill="#5a4636" stroke="#3a332c" stroke-width="4.6"/>',
      '  <path d="M 66 176 C 68 186 88 184 86 176 L 82 168 Z" fill="#5a4636" stroke="#3a332c" stroke-width="4.6"/>',
      '  <path d="M 34 66 C 46 58 74 58 86 66 C 92 84 92 104 90 126 L 30 126 C 26 104 26 84 34 66 Z" fill="' + robe + '" stroke="#3a332c" stroke-width="5.6"/>',
      '  <path d="M 28 100 L 92 100 L 92 114 L 28 114 Z" fill="' + belt + '" stroke="#3a332c" stroke-width="4.6"/>',
      '  <path d="M 48 62 L 58 84 L 68 62" fill="none" stroke="#fff6e8" stroke-width="4.2"/>',
      '  <path d="M 34 74 C 26 88 26 102 36 112 L 44 102 C 38 96 38 88 42 78 Z" fill="' + robe + '" stroke="#3a332c" stroke-width="4.6"/>',
      '  <circle cx="42" cy="108" r="6.5" fill="#f4dec2" stroke="#3a332c" stroke-width="4"/>',
      '  <circle cx="60" cy="34" r="16" fill="#f4dec2" stroke="#3a332c" stroke-width="5.6"/>',
      '  <path d="M 44 34 C 44 16 56 10 68 12 C 80 14 78 26 76 34 C 68 26 54 28 50 38 C 48 42 44 40 44 34 Z" fill="#5a4636" stroke="#3a332c" stroke-width="4"/>',
      '  <path d="M 46 36 C 49 34 53 34 56 36" fill="none" stroke="#3a332c" stroke-width="3.2"/>',
      '  <circle cx="51" cy="38" r="2.2" fill="#3a332c"/>',
      '  <path d="M 48 46 C 52 48 55 48 58 45" fill="none" stroke="#3a332c" stroke-width="3"/>',
      '</g>'
    ].join('');
  }

  var PERSON_BLUE = personMarkup('#4d7ea8', '#2d5478', '#e8b84b');
  var PERSON_PINK = personMarkup('#f4a6b8', '#e07a95', '#e8b84b');

  /* インク左上 (ix, iy)・倍率 s で立ち姿を配置 */
  function personAt(ix, iy, s, markup) {
    var tx = (ix - 26 * s).toFixed(1);
    var ty = (iy - 10 * s).toFixed(1);
    return '<g transform="translate(' + tx + ',' + ty + ') scale(' + s + ')">' + markup + '</g>';
  }

  /* 上下さかさま（180°回転）で配置 */
  function personAtRot(ix, iy, s, markup) {
    var tx = (ix - 28 * s).toFixed(1);
    var ty = (iy - 14 * s).toFixed(1);
    return '<g transform="translate(' + tx + ',' + ty + ') scale(' + s + ') rotate(180 60 100)">' + markup + '</g>';
  }

  /* =========================================================
     委 — 小篆「委」: 稲穂（禾）を背負ってうなだれる女
     ========================================================= */
  var IIN_SVG = [
    '<g stroke-linecap="round" stroke-linejoin="round">',
    '  <path d="M 102 92 C 98 68 100 48 108 30" fill="none" stroke="#b58524" stroke-width="6"/>',
    '  <path d="M 108 30 C 128 14 154 16 168 34 C 152 40 132 38 116 42 C 108 44 104 38 108 30 Z" fill="#e8b84b" stroke="#3a332c" stroke-width="4.6"/>',
    '  <path d="M 100 34 C 82 18 58 18 42 34 C 58 40 78 40 96 44 C 102 44 104 38 100 34 Z" fill="#f0c766" stroke="#3a332c" stroke-width="4.6"/>',
    '  <path d="M 104 22 C 100 10 112 6 118 14 C 122 22 114 32 106 36 Z" fill="#e8b84b" stroke="#3a332c" stroke-width="4"/>',
    '  <path d="M 118 26 C 130 22 144 24 156 30 M 94 28 C 82 24 68 26 56 32" fill="none" stroke="#b58524" stroke-width="3.2"/>',
    '  <path d="M 106 78 C 124 68 146 70 162 82 C 144 90 124 90 106 86 Z" fill="#68a365" stroke="#3a332c" stroke-width="4.4"/>',
    '  <path d="M 98 76 C 82 66 60 68 44 80 C 62 88 82 88 98 84 Z" fill="#8fbf6a" stroke="#3a332c" stroke-width="4.4"/>',
    '  <path d="M 78 120 C 96 114 118 122 132 136 C 146 150 154 166 146 178 C 138 188 112 186 92 180 C 74 176 62 164 60 150 C 58 138 64 126 78 120 Z" fill="#f4a6b8" stroke="#3a332c" stroke-width="5"/>',
    '  <path d="M 84 126 C 102 134 120 146 134 160" fill="none" stroke="#fad0d0" stroke-width="4"/>',
    '  <path d="M 62 144 C 82 150 106 152 128 146 L 128 158 C 104 164 80 162 62 156 Z" fill="#e8b84b" stroke="#3a332c" stroke-width="4"/>',
    '  <path d="M 92 176 C 116 184 142 184 158 172 C 164 166 156 160 148 166" fill="none" stroke="#3a332c" stroke-width="4.4"/>',
    '  <circle cx="84" cy="104" r="19" fill="#f4dec2" stroke="#3a332c" stroke-width="4.8"/>',
    '  <path d="M 64 102 C 62 84 78 74 94 80 C 100 82 102 90 98 92 C 86 86 76 92 74 106 C 72 112 66 110 64 102 Z" fill="#5a4636" stroke="#3a332c" stroke-width="4"/>',
    '  <path d="M 74 108 C 78 112 84 112 88 108" fill="none" stroke="#3a332c" stroke-width="3.2"/>',
    '  <circle cx="72" cy="114" r="5" fill="#f4a6b8"/>',
    '  ' + sparkle(34, 58, 5),
    '  ' + sparkle(170, 118, 4.6),
    '</g>'
  ].join('');

  /* =========================================================
     員 — 甲骨文「員」: 数をかぞえる口の下に、宝物の貝
     ========================================================= */
  var IN_SVG = [
    '<g stroke-linecap="round" stroke-linejoin="round">',
    '  <path d="M 74 18 C 88 10 114 10 128 18 C 138 24 138 44 128 52 C 114 60 88 60 74 52 C 64 44 64 24 74 18 Z" fill="#e88c8c" stroke="#3a332c" stroke-width="4.8"/>',
    '  <path d="M 84 26 C 96 22 108 22 118 26 C 124 32 122 42 114 46 C 102 50 92 50 84 46 C 78 40 78 30 84 26 Z" fill="#6b3a3a" stroke="#3a332c" stroke-width="3.6"/>',
    '  <path d="M 92 42 C 98 36 106 36 112 42 C 108 48 96 48 92 42 Z" fill="#f4a6b8" stroke="#3a332c" stroke-width="3"/>',
    '  <circle cx="82" cy="66" r="5" fill="#f0c766" stroke="#3a332c" stroke-width="3"/>',
    '  <circle cx="100" cy="64" r="5.4" fill="#f0c766" stroke="#3a332c" stroke-width="3"/>',
    '  <circle cx="118" cy="66" r="5" fill="#f0c766" stroke="#3a332c" stroke-width="3"/>',
    '  <path d="M 48 88 C 36 80 28 64 32 50 C 46 56 56 68 62 80 Z" fill="#e8b84b" stroke="#3a332c" stroke-width="4.6"/>',
    '  <path d="M 152 88 C 164 80 172 64 168 50 C 154 56 144 68 138 80 Z" fill="#e8b84b" stroke="#3a332c" stroke-width="4.6"/>',
    '  <path d="M 46 96 C 46 82 68 76 100 76 C 132 76 154 82 154 96 L 150 142 C 148 156 128 164 100 164 C 72 164 52 156 50 142 Z" fill="#f4dec2" stroke="#3a332c" stroke-width="5"/>',
    '  <path d="M 100 88 L 100 150 M 76 106 L 124 106 M 74 126 L 126 126 M 78 146 L 122 146" fill="none" stroke="#b58524" stroke-width="3.6"/>',
    '  <path d="M 60 98 C 64 92 76 88 88 88" fill="none" stroke="#fff6e8" stroke-width="3.6"/>',
    '  <path d="M 60 156 L 50 184 C 48 188 58 190 62 186 L 76 166 Z" fill="#e8b84b" stroke="#3a332c" stroke-width="4.6"/>',
    '  <path d="M 140 156 L 150 184 C 152 188 142 190 138 186 L 124 166 Z" fill="#e8b84b" stroke="#3a332c" stroke-width="4.6"/>',
    '  <path d="M 96 164 L 92 184 C 92 188 108 188 108 184 L 104 164 Z" fill="#f0c766" stroke="#3a332c" stroke-width="4.6"/>',
    '  ' + sparkle(26, 124, 4.8),
    '  ' + sparkle(174, 116, 4.4),
    '</g>'
  ].join('');

  /* =========================================================
     化 — 甲骨文「化」: 立つ人と上下さかさまになった人
     ========================================================= */
  var KA_SVG = [
    '<g stroke-linecap="round" stroke-linejoin="round">',
    '  ' + personAt(14, 16, 0.9, PERSON_BLUE),
    '  ' + personAtRot(106, 16, 0.9, PERSON_PINK),
    '  <path d="M 84 96 C 90 92 96 92 102 96" fill="none" stroke="#3a332c" stroke-width="3.4"/>',
    '  ' + sparkle(92, 40, 4.2),
    '  ' + sparkle(178, 166, 4.4),
    '</g>'
  ].join('');

  /* =========================================================
     漢 — 金文「漢」: 流れる水（氵）と、花咲く草と土（𦰩）
     ========================================================= */
  var KAN_SVG = [
    '<g stroke-linecap="round" stroke-linejoin="round">',
    '  <!-- 金文「漢」: 左に流れる細い水筋と、右に根を張る植物・大地が寄り添う縦構図 -->',
    '  <!-- 上へまっすぐのびる植物の茎 -->',
    '  <path d="M 85 19 C 83 38 81 58 82 80 L 82 112" fill="none" stroke="#3a332c" stroke-width="10"/>',
    '  <path d="M 85 19 C 83 38 81 58 82 80 L 82 112" fill="none" stroke="#68a365" stroke-width="5.4"/>',
    '  <!-- 横にのびる葉の枝 -->',
    '  <path d="M 66 43 C 80 40 98 42 111 47" fill="none" stroke="#3a332c" stroke-width="9.4"/>',
    '  <path d="M 66 43 C 80 40 98 42 111 47" fill="none" stroke="#8fbf6a" stroke-width="4.8"/>',
    '  <!-- 右上へそりあがる長い葉 -->',
    '  <path d="M 120 20 C 111 28 103 40 96 54 C 90 70 87 86 86 102 L 92 102 C 94 86 98 72 104 58 C 110 46 116 36 122 26 Z" fill="#8fbf6a" stroke="#3a332c" stroke-width="4.4"/>',
    '  <path d="M 117 28 C 108 42 99 62 93 88" fill="none" stroke="#3f7340" stroke-width="3"/>',
    '  <!-- 中央の大きな輪（実・水の輪） -->',
    '  <circle cx="81" cy="92" r="20" fill="#fae39e" stroke="#3a332c" stroke-width="4.8"/>',
    '  <circle cx="81" cy="92" r="9" fill="#fff6e8" stroke="#3a332c" stroke-width="3.6"/>',
    '  <path d="M 66 82 C 70 78 75 76 81 76" fill="none" stroke="#e8b84b" stroke-width="3.2"/>',
    '  <!-- 輪の下で左右にひらく根・枝 -->',
    '  <path d="M 82 112 C 80 120 82 126 84 130" fill="none" stroke="#3a332c" stroke-width="9"/>',
    '  <path d="M 82 112 C 80 120 82 126 84 130" fill="none" stroke="#9e6d43" stroke-width="4.8"/>',
    '  <path d="M 84 130 C 76 134 68 137 62 139" fill="none" stroke="#3a332c" stroke-width="9"/>',
    '  <path d="M 84 130 C 76 134 68 137 62 139" fill="none" stroke="#68a365" stroke-width="4.6"/>',
    '  <path d="M 84 130 C 92 132 100 134 108 136" fill="none" stroke="#3a332c" stroke-width="9"/>',
    '  <path d="M 84 130 C 92 132 100 134 108 136" fill="none" stroke="#68a365" stroke-width="4.6"/>',
    '  <!-- 右を流れおちる細い水筋 -->',
    '  <path d="M 131 52 C 120 62 114 76 114 88 C 114 98 124 106 126 118 C 127 128 124 136 122 140" fill="none" stroke="#3a332c" stroke-width="12"/>',
    '  <path d="M 131 52 C 120 62 114 76 114 88 C 114 98 124 106 126 118 C 127 128 124 136 122 140" fill="none" stroke="#5fa8cc" stroke-width="6.2"/>',
    '  <path d="M 128 60 C 120 70 117 80 117 88 C 117 98 126 106 128 116" fill="none" stroke="#bce2f2" stroke-width="3.2"/>',
    '  <!-- 水のしずくたち -->',
    '  <path d="M 108 60 C 104 66 104 74 108 77 C 112 74 112 66 108 60 Z" fill="#bce2f2" stroke="#3a332c" stroke-width="3.8"/>',
    '  <path d="M 128 70 C 122 76 122 84 127 87 C 133 85 134 77 128 70 Z" fill="#5fa8cc" stroke="#3a332c" stroke-width="3.8"/>',
    '  <path d="M 137.5 92 C 133 98 133 105 137 108 C 142.5 106 143 98 137.5 92 Z" fill="#5fa8cc" stroke="#3a332c" stroke-width="3.8"/>',
    '  <path d="M 112 102 C 107 108 107 116 111 120 C 116 118 118 110 112 102 Z" fill="#5fa8cc" stroke="#3a332c" stroke-width="3.8"/>',
    '  <!-- 根もとの縦の茎と、大地を流れる大きな水のうず -->',
    '  <path d="M 82 142 C 80 150 79 160 80 171" fill="none" stroke="#3a332c" stroke-width="11"/>',
    '  <path d="M 82 142 C 80 150 79 160 80 171" fill="none" stroke="#68a365" stroke-width="5.6"/>',
    '  <path d="M 57.5 151 C 64 160 78 166 96 172 C 106 176 111 178 110 181" fill="none" stroke="#3a332c" stroke-width="14"/>',
    '  <path d="M 57.5 151 C 64 160 78 166 96 172 C 106 176 111 178 110 181" fill="none" stroke="#5fa8cc" stroke-width="8"/>',
    '  <path d="M 66 157 C 76 163 90 168 104 173" fill="none" stroke="#bce2f2" stroke-width="3.4"/>',
    '  <path d="M 70 138 C 66 144 66 150 70 152 C 74 150 74 144 70 138 Z" fill="#5fa8cc" stroke="#3a332c" stroke-width="3.6"/>',
    '  <path d="M 97 143 C 93 148 93 155 97 158 C 101 155 101 148 97 143 Z" fill="#5fa8cc" stroke="#3a332c" stroke-width="3.6"/>',
    '</g>'
  ].join('');

  /* =========================================================
     客 — 金文「客」: 屋根（宀）の下に、旅人（各）と荷物の口
     ========================================================= */
  var KYAKU_SVG = [
    '<g stroke-linecap="round" stroke-linejoin="round">',
    '  <path d="M 100 16 C 106 16 112 22 118 30 L 168 84 C 176 92 170 104 158 100 L 116 88 L 100 80 L 84 88 L 42 100 C 30 104 24 92 32 84 L 82 30 C 88 22 94 16 100 16 Z" fill="#9e6d43" stroke="#3a332c" stroke-width="5"/>',
    '  <path d="M 100 28 L 100 78 M 74 52 L 84 60 M 126 52 L 116 60 M 58 70 L 70 80 M 142 70 L 130 80" fill="none" stroke="#6b4527" stroke-width="3.2"/>',
    '  <path d="M 34 92 C 34 102 34 112 38 120 C 42 124 48 120 46 114 C 44 106 44 98 44 92 Z" fill="#9e6d43" stroke="#3a332c" stroke-width="4.2"/>',
    '  <path d="M 166 92 C 166 102 166 112 162 120 C 158 124 152 120 154 114 C 156 106 156 98 156 92 Z" fill="#9e6d43" stroke="#3a332c" stroke-width="4.2"/>',
    '  <path d="M 20 142 C 20 136 26 134 34 134 L 62 134 C 70 134 74 138 74 144 L 72 174 C 72 180 66 184 58 184 L 36 184 C 28 184 22 180 22 174 Z" fill="#fae39e" stroke="#3a332c" stroke-width="4.6"/>',
    '  <path d="M 32 150 L 64 150 M 32 166 L 64 166" fill="none" stroke="#b58524" stroke-width="3.2"/>',
    '  <circle cx="128" cy="110" r="15" fill="#f4dec2" stroke="#3a332c" stroke-width="4.6"/>',
    '  <path d="M 100 106 C 112 90 146 90 158 106 C 144 114 112 114 100 106 Z" fill="#f0c766" stroke="#3a332c" stroke-width="4.6"/>',
    '  <path d="M 128 90 L 128 96" fill="none" stroke="#3a332c" stroke-width="3.6"/>',
    '  <path d="M 96 128 C 108 120 126 122 136 132 C 142 146 134 160 120 164 C 106 166 94 156 92 144 C 90 138 92 132 96 128 Z" fill="#4d7ea8" stroke="#3a332c" stroke-width="4.8"/>',
    '  <path d="M 108 148 C 120 154 132 164 142 174 C 146 180 136 186 130 180 C 120 170 108 162 98 158 Z" fill="#4d7ea8" stroke="#3a332c" stroke-width="4.4"/>',
    '  <path d="M 100 156 C 92 166 84 174 76 178 C 68 182 74 190 82 186 C 94 178 104 168 110 160 Z" fill="#2d5478" stroke="#3a332c" stroke-width="4.4"/>',
    '  <path d="M 112 120 C 122 128 132 138 142 148" fill="none" stroke="#2d5478" stroke-width="3.2"/>',
    '  ' + sparkle(20, 60, 4.4),
    '  ' + sparkle(180, 132, 4.4),
    '</g>'
  ].join('');

  /* =========================================================
     君 — 甲骨文「君」: 長い杖を持つ手（尹）と、口
     ========================================================= */
  var KIMI_SVG = [
    '<g stroke-linecap="round" stroke-linejoin="round">',
    '  <path d="M 20 40 C 24 26 34 18 44 16 L 50 40 C 42 46 34 52 30 58 Z" fill="#4d7ea8" stroke="#3a332c" stroke-width="4.6"/>',
    '  <path d="M 50 22 C 92 44 130 88 166 146 L 152 156 C 118 102 82 62 42 38 Z" fill="#9e6d43" stroke="#3a332c" stroke-width="4.6"/>',
    '  <path d="M 56 36 C 92 60 124 98 152 142" fill="none" stroke="#d4ab82" stroke-width="3.2"/>',
    '  <path d="M 42 20 C 48 6 68 4 80 12 C 90 18 90 34 82 42 C 86 48 78 56 70 52 C 66 60 56 60 52 52 C 44 54 38 48 40 40 C 32 36 34 24 42 20 Z" fill="#f4dec2" stroke="#3a332c" stroke-width="4.8"/>',
    '  <path d="M 54 22 C 62 24 70 28 78 32 M 50 32 C 58 34 66 38 74 44 M 48 44 C 54 46 60 50 66 54" fill="none" stroke="#3a332c" stroke-width="3"/>',
    '  <path d="M 34 132 C 34 124 42 120 54 120 L 100 120 C 112 120 118 126 118 134 L 116 174 C 116 182 108 186 98 186 L 52 186 C 42 186 34 182 34 174 Z" fill="#e88c8c" stroke="#3a332c" stroke-width="4.8"/>',
    '  <path d="M 50 138 C 60 132 94 132 104 138 C 108 148 106 164 98 170 C 80 176 62 174 54 168 C 48 160 46 146 50 138 Z" fill="#6b3a3a" stroke="#3a332c" stroke-width="3.6"/>',
    '  <path d="M 68 158 C 76 150 88 150 94 158 C 90 166 76 168 68 158 Z" fill="#f4a6b8" stroke="#3a332c" stroke-width="3"/>',
    '  <path d="M 128 124 L 144 114 M 132 144 L 152 144 M 126 164 L 142 174" fill="none" stroke="#4d7ea8" stroke-width="4"/>',
    '  ' + sparkle(166, 62, 4.4),
    '  ' + sparkle(26, 100, 4.2),
    '</g>'
  ].join('');

  /* =========================================================
     係 — 甲骨文「係」: 立つ人（亻）と、結んだ絹糸（系）
     ========================================================= */
  var KEI_SVG = [
    '<g stroke-linecap="round" stroke-linejoin="round">',
    '  <!-- 甲骨文「係」: 左の亻はまだ無い。上から垂れる糸を、手でつかんで結ぶ姿 -->',
    '  <!-- 上から出る袖（手もと） -->',
    '  <path d="M 96 23 C 102 20 110 22 112 30 C 106 38 98 38 94 32 Z" fill="#4d7ea8" stroke="#3a332c" stroke-width="4.4"/>',
    '  <!-- 左へさしのべる指 -->',
    '  <path d="M 92 50 C 80 45 64 45 59 52 C 62 60 78 60 92 58 Z" fill="#f8b195" stroke="#3a332c" stroke-width="4.4"/>',
    '  <!-- 手のひらと、ひっかけた糸の輪 -->',
    '  <path d="M 90 46 C 98 32 116 30 130 38 C 140 44 142 56 134 62 C 124 68 108 66 96 62 Z" fill="#f8b195" stroke="#3a332c" stroke-width="4.6"/>',
    '  <ellipse cx="114" cy="48" rx="12" ry="6.5" fill="#fff6e8" stroke="#3a332c" stroke-width="3.4"/>',
    '  <!-- 手の下で輪をえがく絹糸 -->',
    '  <path d="M 104 62 C 92 64 78 70 75 81 C 72 92 84 98 96 92 C 104 87 106 76 106 68 Z" fill="#f4a6b8" stroke="#3a332c" stroke-width="4.2"/>',
    '  <path d="M 84 80 C 86 86 92 88 98 86" fill="none" stroke="#e88c8c" stroke-width="3.2"/>',
    '  <!-- 結び目 -->',
    '  <ellipse cx="104" cy="96" rx="10" ry="8.5" fill="#e88c8c" stroke="#3a332c" stroke-width="4"/>',
    '  <!-- 下へたれさがる糸の長いカーブ -->',
    '  <path d="M 102 100 C 114 114 120 130 112 144 C 104 156 96 164 100 172 C 102 176 106 177 110 177 C 114 170 112 162 118 154 C 128 140 132 126 122 112 C 116 104 112 100 110 96 Z" fill="#f4a6b8" stroke="#3a332c" stroke-width="4.4"/>',
    '  <path d="M 108 108 C 118 124 118 138 110 150" fill="none" stroke="#fff6e8" stroke-width="3.2"/>',
    '  <circle cx="112" cy="124" r="3" fill="#e8b84b" stroke="#3a332c" stroke-width="2.4"/>',
    '  <circle cx="103" cy="160" r="2.6" fill="#fae39e" stroke="#3a332c" stroke-width="2.2"/>',
    '</g>'
  ].join('');

  /* =========================================================
     祭 — 甲骨文「祭」: 肉を両手でかかげ、祭壇（示）へささげる
     ========================================================= */
  var MATSURI_SVG = [
    '<g stroke-linecap="round" stroke-linejoin="round">',
    '  <path d="M 44 76 C 56 62 86 60 100 74 C 110 86 106 108 92 118 C 76 128 52 124 44 108 C 38 96 38 84 44 76 Z" fill="#e88c8c" stroke="#3a332c" stroke-width="4.8"/>',
    '  <path d="M 58 86 C 68 80 82 80 92 88 M 54 102 C 64 98 78 100 88 108" fill="none" stroke="#fad0d0" stroke-width="3.4"/>',
    '  <path d="M 94 66 C 100 56 114 56 118 64 C 122 72 114 80 106 78 C 98 80 92 74 94 66 Z" fill="#fff6e8" stroke="#3a332c" stroke-width="4.2"/>',
    '  <path d="M 44 34 C 40 44 42 50 48 50 C 54 50 54 42 50 34 Z" fill="#e36846" stroke="#3a332c" stroke-width="3.4"/>',
    '  <path d="M 66 22 C 62 32 64 38 70 38 C 76 38 76 30 72 22 Z" fill="#e36846" stroke="#3a332c" stroke-width="3.4"/>',
    '  <path d="M 88 30 C 84 40 86 46 92 46 C 98 46 98 38 94 30 Z" fill="#e36846" stroke="#3a332c" stroke-width="3.4"/>',
    '  <path d="M 128 62 C 140 52 162 56 172 70 C 182 84 180 104 168 114 L 148 128 C 138 122 134 108 140 98 C 128 92 120 78 128 62 Z" fill="#f4dec2" stroke="#3a332c" stroke-width="4.8"/>',
    '  <path d="M 140 66 C 148 62 158 64 166 70 M 146 78 C 154 76 162 80 168 86 M 148 92 C 156 90 162 94 166 100" fill="none" stroke="#3a332c" stroke-width="3.2"/>',
    '  <path d="M 140 128 C 152 122 168 126 174 138 L 164 164 C 152 154 140 150 128 148 Z" fill="#4d7ea8" stroke="#3a332c" stroke-width="4.4"/>',
    '  <path d="M 26 136 C 26 130 32 128 42 128 L 78 128 C 88 128 92 130 92 136 C 92 142 86 144 78 144 L 42 144 C 32 144 26 142 26 136 Z" fill="#9e6d43" stroke="#3a332c" stroke-width="4.6"/>',
    '  <path d="M 52 144 L 68 144 L 66 176 C 66 184 54 184 54 176 Z" fill="#d4ab82" stroke="#3a332c" stroke-width="4.4"/>',
    '  <path d="M 36 150 C 32 162 32 172 36 178 C 42 182 46 176 44 170 C 42 164 42 156 44 150 Z" fill="#9e6d43" stroke="#3a332c" stroke-width="3.8"/>',
    '  <path d="M 84 150 C 88 162 88 172 84 178 C 78 182 74 176 76 170 C 78 164 78 156 76 150 Z" fill="#9e6d43" stroke="#3a332c" stroke-width="3.8"/>',
    '  <path d="M 44 180 L 76 180 L 76 188 L 44 188 Z" fill="#9e6d43" stroke="#3a332c" stroke-width="3.8"/>',
    '  ' + sparkle(168, 38, 4.4),
    '  ' + sparkle(120, 168, 4.2),
    '</g>'
  ].join('');

  /* =========================================================
     仕 — 甲骨文「仕」: 人（亻）と、長い横木の儀仗（士）
     ========================================================= */
  var SHI_SVG = [
    '<g stroke-linecap="round" stroke-linejoin="round">',
    '  ' + personAt(8, 14, 0.94, PERSON_BLUE),
    '  <path d="M 144 40 L 160 40 L 158 168 C 158 178 140 178 140 168 Z" fill="#9e6d43" stroke="#3a332c" stroke-width="4.8"/>',
    '  <path d="M 148 54 L 148 164" fill="none" stroke="#d4ab82" stroke-width="3.4"/>',
    '  <path d="M 104 38 C 104 26 116 20 130 20 L 174 20 C 188 20 190 40 174 42 L 104 44 C 96 44 96 38 104 38 Z" fill="#d4ab82" stroke="#3a332c" stroke-width="4.8"/>',
    '  <path d="M 112 148 C 112 140 122 136 134 136 L 162 136 C 174 136 180 142 176 152 C 172 164 158 168 146 168 L 120 168 C 110 166 108 156 112 148 Z" fill="#9e6d43" stroke="#3a332c" stroke-width="4.8"/>',
    '  <circle cx="152" cy="84" r="9" fill="#e8b84b" stroke="#3a332c" stroke-width="3.6"/>',
    '  ' + sparkle(176, 64, 4.2),
    '  ' + sparkle(96, 140, 4.2),
    '</g>'
  ].join('');

  /* =========================================================
     使 — 甲骨文「使」: 人（亻）と、筆を持つ手と木簡（吏）
     ========================================================= */
  var SHI2_SVG = [
    '<g stroke-linecap="round" stroke-linejoin="round">',
    '  ' + personAt(8, 14, 0.94, PERSON_BLUE),
    '  <path d="M 144 14 C 144 8 154 8 154 14 L 154 58 L 144 58 Z" fill="#e8b84b" stroke="#3a332c" stroke-width="4"/>',
    '  <path d="M 124 38 C 128 22 148 18 162 26 C 174 34 172 50 160 54 C 148 58 132 54 126 46 Z" fill="#f4dec2" stroke="#3a332c" stroke-width="4.6"/>',
    '  <path d="M 134 34 C 142 30 152 32 158 38 M 132 44 C 142 40 152 42 158 48" fill="none" stroke="#3a332c" stroke-width="3.2"/>',
    '  <path d="M 120 62 C 120 56 126 54 136 54 L 156 54 C 166 54 170 58 170 64 L 170 92 C 170 98 164 100 156 100 L 134 100 C 126 100 120 98 120 92 Z" fill="#fae39e" stroke="#3a332c" stroke-width="4.6"/>',
    '  <path d="M 126 68 L 164 68 M 126 86 L 164 86" fill="none" stroke="#b58524" stroke-width="3.2"/>',
    '  <path d="M 130 100 C 118 116 114 136 122 154 C 128 166 142 162 138 150 C 132 138 134 120 146 106 Z" fill="#4d7ea8" stroke="#3a332c" stroke-width="4.4"/>',
    '  <path d="M 150 100 C 166 114 178 138 182 166 C 182 176 170 176 166 166 C 160 142 148 122 138 108 Z" fill="#2d5478" stroke="#3a332c" stroke-width="4.4"/>',
    '  <path d="M 142 110 C 152 124 162 142 168 160" fill="none" stroke="#357396" stroke-width="3.2"/>',
    '  ' + sparkle(178, 50, 4.2),
    '  ' + sparkle(98, 154, 4.2),
    '</g>'
  ].join('');

  /* =========================================================
     者 — 金文「者」: 火の上に鍋をかけて煮る（枝状の湯気と日）
     ========================================================= */
  var MONO_SVG = [
    '<g stroke-linecap="round" stroke-linejoin="round">',
    '  <path d="M 38 78 C 38 70 56 62 100 62 C 144 62 162 70 162 78 C 162 88 144 94 100 94 C 56 94 38 88 38 78 Z" fill="#d4ab82" stroke="#3a332c" stroke-width="4.8"/>',
    '  <path d="M 46 82 C 60 90 140 90 154 82 C 152 108 134 122 100 122 C 66 122 48 108 46 82 Z" fill="#9e6d43" stroke="#3a332c" stroke-width="4.8"/>',
    '  <path d="M 34 82 C 24 80 22 94 34 98 L 40 92 C 32 90 32 86 38 86 Z" fill="#b58524" stroke="#3a332c" stroke-width="3.8"/>',
    '  <path d="M 166 82 C 176 80 178 94 166 98 L 160 92 C 168 90 168 86 162 86 Z" fill="#b58524" stroke="#3a332c" stroke-width="3.8"/>',
    '  <path d="M 94 62 C 94 48 92 36 84 24 C 80 18 88 12 94 18 C 100 26 102 34 102 42 C 108 32 116 22 124 16 C 132 12 138 22 130 30 C 118 40 110 50 110 62 Z" fill="#bce2f2" stroke="#3a332c" stroke-width="4.4"/>',
    '  <path d="M 70 38 C 66 48 68 54 74 54 C 80 54 80 46 76 38 Z" fill="#f0c766" stroke="#3a332c" stroke-width="3.4"/>',
    '  <path d="M 140 34 C 136 44 138 50 144 50 C 150 50 150 42 146 34 Z" fill="#f0c766" stroke="#3a332c" stroke-width="3.4"/>',
    '  <path d="M 66 60 C 74 54 84 52 92 54" fill="none" stroke="#68a365" stroke-width="3.8"/>',
    '  <path d="M 56 140 C 56 124 76 114 100 114 C 124 114 144 124 144 140 C 144 156 124 168 100 168 C 76 168 56 156 56 140 Z" fill="#f0c766" stroke="#3a332c" stroke-width="4.8"/>',
    '  <path d="M 76 140 C 76 130 86 124 100 124 C 114 124 124 130 124 140 C 124 150 114 156 100 156 C 86 156 76 150 76 140 Z" fill="#e36846" stroke="#3a332c" stroke-width="3.8"/>',
    '  <path d="M 100 132 C 106 138 108 144 108 148 C 108 152 104 154 100 154 C 96 154 92 152 92 148 C 92 144 94 138 100 132 Z" fill="#fae39e"/>',
    '  ' + sparkle(34, 112, 4.4),
    '  ' + sparkle(170, 56, 4.2),
    '</g>'
  ].join('');

  /* =========================================================
     主 — 甲骨文「主」: 灯明の台（T字）の上で炎がゆらめく
     ========================================================= */
  var NUSHI_SVG = [
    '<g stroke-linecap="round" stroke-linejoin="round">',
    '  <path d="M 100 34 C 88 28 88 18 98 10 C 100 16 106 18 108 14 C 112 22 110 30 100 34 Z" fill="#e36846" stroke="#3a332c" stroke-width="3.8"/>',
    '  <path d="M 100 30 C 96 26 97 20 100 17 C 104 21 104 27 100 30 Z" fill="#fae39e"/>',
    '  <path d="M 34 36 C 52 28 148 28 166 36 C 176 40 174 52 162 54 C 130 58 70 58 38 54 C 26 52 24 40 34 36 Z" fill="#d4ab82" stroke="#3a332c" stroke-width="4.8"/>',
    '  <path d="M 46 44 C 80 40 120 40 154 44" fill="none" stroke="#e8b84b" stroke-width="3.6"/>',
    '  <path d="M 92 54 C 92 92 90 130 88 168 L 112 168 C 110 130 108 92 108 54 Z" fill="#9e6d43" stroke="#3a332c" stroke-width="4.8"/>',
    '  <path d="M 97 64 C 97 98 96 130 95 160" fill="none" stroke="#d4ab82" stroke-width="3.4"/>',
    '  <path d="M 64 170 C 64 160 78 156 100 156 C 122 156 136 160 136 170 C 136 182 122 188 100 188 C 78 188 64 182 64 170 Z" fill="#9e6d43" stroke="#3a332c" stroke-width="4.8"/>',
    '  <path d="M 78 174 C 88 170 112 170 122 174" fill="none" stroke="#e8b84b" stroke-width="3.6"/>',
    '  ' + sparkle(44, 84, 4.4),
    '  ' + sparkle(156, 104, 4.2),
    '</g>'
  ].join('');

  /* =========================================================
     守 — 甲骨文「守」: 屋根（宀）の下で、手（寸）が家を守る
     ========================================================= */
  var MAMORU_SVG = [
    '<g stroke-linecap="round" stroke-linejoin="round">',
    '  <path d="M 100 16 C 104 16 108 20 114 28 L 174 84 C 184 92 176 102 164 98 L 104 84 L 96 84 L 36 98 C 24 102 16 92 26 84 L 86 28 C 92 20 96 16 100 16 Z" fill="#9e6d43" stroke="#3a332c" stroke-width="5"/>',
    '  <path d="M 100 30 L 100 80 M 70 50 L 82 60 M 130 50 L 118 60 M 50 72 L 64 80 M 150 72 L 136 80" fill="none" stroke="#6b4527" stroke-width="3.2"/>',
    '  <path d="M 28 112 C 40 100 64 100 76 112 C 82 124 76 138 62 142 L 38 142 C 26 136 22 120 28 112 Z" fill="#f4dec2" stroke="#3a332c" stroke-width="4.8"/>',
    '  <path d="M 34 122 C 24 130 22 144 30 150 C 38 152 44 144 44 134 Z" fill="#f4dec2" stroke="#3a332c" stroke-width="4.4"/>',
    '  <path d="M 48 132 C 42 144 44 156 52 160 C 60 160 64 150 62 140 Z" fill="#f4dec2" stroke="#3a332c" stroke-width="4.4"/>',
    '  <path d="M 64 134 C 60 146 62 158 70 162 C 78 162 80 152 78 142 Z" fill="#f4dec2" stroke="#3a332c" stroke-width="4.4"/>',
    '  <path d="M 78 122 C 88 114 102 116 106 126 C 108 136 98 146 86 144 L 76 140 Z" fill="#f4dec2" stroke="#3a332c" stroke-width="4.4"/>',
    '  <path d="M 88 106 C 98 100 112 104 116 114 L 102 128 C 94 122 88 116 84 110 Z" fill="#4d7ea8" stroke="#3a332c" stroke-width="4.4"/>',
    '  <path d="M 112 138 C 122 124 150 124 162 138 L 152 144 L 122 144 Z" fill="#e88c8c" stroke="#3a332c" stroke-width="4.2"/>',
    '  <path d="M 118 144 L 158 144 L 158 168 C 158 174 118 174 118 168 Z" fill="#fae39e" stroke="#3a332c" stroke-width="4.4"/>',
    '  <path d="M 134 154 L 146 154 L 146 168 L 134 168 Z" fill="#9e6d43" stroke="#3a332c" stroke-width="3.4"/>',
    '  ' + sparkle(26, 52, 4.4),
    '  ' + sparkle(178, 118, 4.2),
    '</g>'
  ].join('');

  /* =========================================================
     助 — 小篆「助」: 重ねた供物の箱（且）と、力こぶの腕（力）
     ========================================================= */
  var TASUKE_SVG = [
    '<g stroke-linecap="round" stroke-linejoin="round">',
    '  <path d="M 32 42 C 32 36 40 32 62 32 C 84 32 92 36 92 42 L 92 76 C 92 82 84 84 62 84 C 40 84 32 82 32 76 Z" fill="#d4ab82" stroke="#3a332c" stroke-width="4.6"/>',
    '  <path d="M 36 82 L 88 82 L 88 118 C 88 124 80 126 62 126 C 44 126 36 124 36 118 Z" fill="#c08f5b" stroke="#3a332c" stroke-width="4.6"/>',
    '  <path d="M 34 124 L 90 124 L 90 158 C 90 164 82 166 62 166 C 42 166 34 164 34 158 Z" fill="#d4ab82" stroke="#3a332c" stroke-width="4.6"/>',
    '  <path d="M 44 54 L 80 54 M 44 98 L 80 98 M 42 140 L 82 140" fill="none" stroke="#e8b84b" stroke-width="3.6"/>',
    '  <path d="M 30 162 C 46 154 80 154 96 162 C 98 172 88 184 62 186 C 36 186 26 174 30 162 Z" fill="#9e6d43" stroke="#3a332c" stroke-width="4.8"/>',
    '  <circle cx="62" cy="22" r="10" fill="#e8b84b" stroke="#3a332c" stroke-width="4"/>',
    '  <path d="M 56 20 C 58 14 66 14 68 20" fill="none" stroke="#fff6e8" stroke-width="3"/>',
    '  <!-- 力: 石の刃と木の柄の農具 -->',
    '  <g transform="translate(40,0) scale(0.96)">',
    '    <path d="M 78 88 C 84 88 87 92 88 98 C 94 124 102 152 112 174" fill="none" stroke="#3a332c" stroke-width="22"/>',
    '    <path d="M 78 88 C 84 88 87 92 88 98 C 94 124 102 152 112 174" fill="none" stroke="#8e9aa3" stroke-width="13.5"/>',
    '    <path d="M 80 98 C 86 122 94 148 104 170" fill="none" stroke="#cbd4db" stroke-width="3.6"/>',
    '    <path d="M 88 94 C 94 120 102 146 113 168" fill="none" stroke="#5d6870" stroke-width="2.8"/>',
    '    <path d="M 136 30 C 136 70 126 106 106 138 C 94 156 80 168 66 176" fill="none" stroke="#3a332c" stroke-width="21"/>',
    '    <path d="M 136 30 C 136 70 126 106 106 138 C 94 156 80 168 66 176" fill="none" stroke="#9e6d43" stroke-width="12.5"/>',
    '    <path d="M 131 40 C 131 72 123 104 105 134 C 95 150 83 162 72 170" fill="none" stroke="#d4ab82" stroke-width="3.4"/>',
    '    <path d="M 140 46 C 140 74 132 106 116 132" fill="none" stroke="#6b4527" stroke-width="2.8"/>',
    '    <path d="M 88 148 L 108 160" fill="none" stroke="#3a332c" stroke-width="9"/>',
    '    <path d="M 88 148 L 108 160" fill="none" stroke="#e8b84b" stroke-width="4.5"/>',
    '    <path d="M 90 141 L 110 153" fill="none" stroke="#3a332c" stroke-width="9"/>',
    '    <path d="M 90 141 L 110 153" fill="none" stroke="#e8b84b" stroke-width="4.5"/>',
    '  </g>',
    '  <path d="M 160 40 L 168 28 M 170 52 L 182 50 M 148 32 L 150 18" fill="none" stroke="#e8b84b" stroke-width="4"/>',
    '  ' + sparkle(22, 100, 4.4),
    '  ' + sparkle(178, 150, 4.4),
    '</g>'
  ].join('');

  /* =========================================================
     神 — 金文「神」: 祭壇（礻）と、稲妻の輪と天の柱（申）
     ========================================================= */
  var KAMI_SVG = [
    '<g stroke-linecap="round" stroke-linejoin="round">',
    '  <path d="M 16 44 C 16 36 24 32 36 32 L 66 32 C 78 32 84 36 84 44 C 84 52 76 54 66 54 L 36 54 C 24 54 16 52 16 44 Z" fill="#9e6d43" stroke="#3a332c" stroke-width="4.6"/>',
    '  <path d="M 42 52 L 62 52 L 60 148 L 44 148 Z" fill="#d4ab82" stroke="#3a332c" stroke-width="4.6"/>',
    '  <path d="M 28 62 C 24 88 24 110 28 132 C 30 140 40 138 40 130 C 38 108 38 86 40 64 Z" fill="#9e6d43" stroke="#3a332c" stroke-width="4.2"/>',
    '  <path d="M 72 62 C 76 88 76 110 72 132 C 70 140 60 138 60 130 C 62 108 62 86 60 64 Z" fill="#9e6d43" stroke="#3a332c" stroke-width="4.2"/>',
    '  <path d="M 32 148 C 32 140 40 136 52 136 C 64 136 72 140 72 148 C 72 160 64 166 52 166 C 40 166 32 160 32 148 Z" fill="#e8b84b" stroke="#3a332c" stroke-width="4.6"/>',
    '  <path d="M 138 36 C 166 32 186 56 186 90 C 186 124 164 148 136 148 C 106 148 88 126 90 94 C 92 62 110 40 138 36 Z" fill="#5fa8cc" stroke="#3a332c" stroke-width="4.8"/>',
    '  <path d="M 138 58 C 156 56 166 72 166 92 C 166 112 154 126 136 126 C 118 126 108 112 108 94 C 108 74 120 60 138 58 Z" fill="#fff6e8" stroke="#3a332c" stroke-width="4"/>',
    '  <path d="M 132 22 C 130 8 158 8 158 26 C 154 22 146 22 146 30 L 146 170 C 146 178 154 178 158 174 C 158 188 130 188 132 174 Z" fill="#e8b84b" stroke="#3a332c" stroke-width="4.6"/>',
    '  <path d="M 172 46 L 180 38 M 100 136 L 92 144" fill="none" stroke="#e8b84b" stroke-width="4"/>',
    '  ' + sparkle(50, 20, 4.4),
    '  ' + sparkle(88, 118, 4),
    '</g>'
  ].join('');

  /* =========================================================
     世 — 金文「世」: 三本の若葉（三つの十）と年月を重ねる枝
     ========================================================= */
  var YO_SVG = [
    '<g stroke-linecap="round" stroke-linejoin="round">',
    '  <path d="M 46 140 C 42 102 42 62 48 30 C 50 18 66 18 68 30 C 64 64 64 104 68 138 Z" fill="#8fbf6a" stroke="#3a332c" stroke-width="4.6"/>',
    '  <path d="M 88 146 C 84 104 86 58 94 20 C 96 8 114 8 116 20 C 110 60 110 106 112 146 Z" fill="#68a365" stroke="#3a332c" stroke-width="4.6"/>',
    '  <path d="M 132 156 C 130 118 132 82 140 44 C 142 32 160 34 160 46 C 152 84 152 120 154 158 Z" fill="#8fbf6a" stroke="#3a332c" stroke-width="4.6"/>',
    '  <path d="M 30 72 C 32 64 44 62 58 62 C 72 62 82 64 84 70 C 84 78 72 80 58 80 C 44 80 32 78 30 72 Z" fill="#e8b84b" stroke="#3a332c" stroke-width="4.2"/>',
    '  <path d="M 76 66 C 78 58 90 56 102 56 C 116 56 128 58 130 64 C 130 72 116 74 102 74 C 88 74 78 72 76 66 Z" fill="#e8b84b" stroke="#3a332c" stroke-width="4.2"/>',
    '  <path d="M 118 82 C 120 74 132 72 146 72 C 160 72 170 74 172 80 C 172 88 160 90 146 90 C 132 90 120 88 118 82 Z" fill="#e8b84b" stroke="#3a332c" stroke-width="4.2"/>',
    '  <path d="M 32 144 C 66 154 110 164 164 176 C 178 180 178 190 164 190 C 108 186 54 172 22 152 C 16 148 22 140 32 144 Z" fill="#68a365" stroke="#3a332c" stroke-width="4.8"/>',
    '  <path d="M 40 146 C 74 156 116 168 164 180" fill="none" stroke="#b5dcb0" stroke-width="3.4"/>',
    '  ' + sparkle(30, 36, 4.6),
    '  ' + sparkle(174, 112, 4.4),
    '</g>'
  ].join('');

  /* =========================================================
     族 — 甲骨文「族」: なびく旗（㫃）の下に、矢を持った人々
     ========================================================= */
  var YAKARA_SVG = [
    '<g stroke-linecap="round" stroke-linejoin="round">',
    '  <path d="M 48 26 C 48 16 64 16 64 26 L 64 176 C 64 186 48 186 48 176 Z" fill="#9e6d43" stroke="#3a332c" stroke-width="4.8"/>',
    '  <circle cx="56" cy="18" r="9" fill="#e8b84b" stroke="#3a332c" stroke-width="4"/>',
    '  <path d="M 62 34 C 88 22 118 26 146 18 C 160 14 172 24 168 38 C 164 52 152 58 158 68 C 164 78 154 86 140 84 C 114 80 88 84 64 92 Z" fill="#e88c8c" stroke="#3a332c" stroke-width="4.8"/>',
    '  <path d="M 86 36 C 94 52 94 72 86 84 M 120 28 C 128 44 126 66 118 80" fill="none" stroke="#c45c5c" stroke-width="3.4"/>',
    '  <path d="M 66 60 C 88 52 110 52 132 58" fill="none" stroke="#fad0d0" stroke-width="3.4"/>',
    '  <g transform="translate(128,132) rotate(-45)">',
    '    <path d="M -6 -44 L 6 -44 L 6 46 L -6 46 Z" fill="#d4ab82" stroke="#3a332c" stroke-width="4.6"/>',
    '    <path d="M 0 -70 L 16 -42 L -16 -42 Z" fill="#e8b84b" stroke="#3a332c" stroke-width="4.6"/>',
    '    <path d="M -6 32 L -20 28 L -20 50 L -6 56 Z" fill="#e88c8c" stroke="#3a332c" stroke-width="4"/>',
    '    <path d="M 6 32 L 20 28 L 20 50 L 6 56 Z" fill="#e88c8c" stroke="#3a332c" stroke-width="4"/>',
    '  </g>',
    '  ' + sparkle(30, 118, 4.4),
    '  ' + sparkle(96, 60, 4),
    '</g>'
  ].join('');

  /* =========================================================
     童 — 甲骨文「童」: 小さな冠をのせ、田んぼのまんなかに立つ子
     ========================================================= */
  var WARABE_SVG = [
    '<g stroke-linecap="round" stroke-linejoin="round">',
    '  <path d="M 16 174 C 48 166 152 166 184 174 L 184 186 C 152 192 48 192 16 186 Z" fill="#bce2f2" stroke="#3a332c" stroke-width="4.2"/>',
    '  <path d="M 30 180 C 56 176 86 176 110 179 M 124 180 C 146 178 166 179 178 181" fill="none" stroke="#5fa8cc" stroke-width="3.2"/>',
    '  <path d="M 100 12 L 118 44 L 82 44 Z" fill="#e8b84b" stroke="#3a332c" stroke-width="4.6"/>',
    '  <circle cx="100" cy="24" r="4" fill="#e36846"/>',
    '  <path d="M 80 44 C 90 40 110 40 120 44 L 118 54 C 108 50 92 50 82 54 Z" fill="#f0c766" stroke="#3a332c" stroke-width="4.4"/>',
    '  <circle cx="100" cy="86" r="26" fill="#f4dec2" stroke="#3a332c" stroke-width="4.8"/>',
    '  <path d="M 74 84 C 72 62 86 54 100 54 C 114 54 128 62 126 84 C 116 72 108 70 100 72 C 92 70 84 72 74 84 Z" fill="#5a4636" stroke="#3a332c" stroke-width="4.4"/>',
    '  <circle cx="88" cy="88" r="3.6" fill="#3a332c"/>',
    '  <circle cx="112" cy="88" r="3.6" fill="#3a332c"/>',
    '  <circle cx="80" cy="96" r="5" fill="#f4a6b8"/>',
    '  <circle cx="120" cy="96" r="5" fill="#f4a6b8"/>',
    '  <path d="M 92 98 C 98 104 102 104 108 98" fill="none" stroke="#3a332c" stroke-width="3.4"/>',
    '  <path d="M 76 112 C 86 106 114 106 124 112 C 132 128 134 148 130 168 L 70 168 C 66 148 68 128 76 112 Z" fill="#4d7ea8" stroke="#3a332c" stroke-width="4.8"/>',
    '  <path d="M 92 110 L 100 126 L 108 110" fill="none" stroke="#fff6e8" stroke-width="3.6"/>',
    '  <path d="M 72 136 L 128 136 L 128 148 L 72 148 Z" fill="#e8b84b" stroke="#3a332c" stroke-width="4"/>',
    '  <path d="M 78 166 L 78 176 C 78 182 92 182 92 176 L 92 166 Z" fill="#5a4636" stroke="#3a332c" stroke-width="4"/>',
    '  <path d="M 108 166 L 108 176 C 108 182 122 182 122 176 L 122 166 Z" fill="#5a4636" stroke="#3a332c" stroke-width="4"/>',
    '  <path d="M 34 172 C 30 156 34 144 40 134 M 40 160 C 32 152 26 150 20 150 M 38 150 C 46 142 52 140 58 140" fill="none" stroke="#3f7340" stroke-width="4"/>',
    '  <path d="M 166 172 C 170 156 166 144 160 134 M 160 160 C 168 152 174 150 180 150 M 162 150 C 154 142 148 140 142 140" fill="none" stroke="#3f7340" stroke-width="4"/>',
    '  ' + sparkle(34, 60, 4.4),
    '  ' + sparkle(168, 82, 4.2),
    '</g>'
  ].join('');

  /* =========================================================
     負 — 甲骨文「負」: 人が宝物の貝を背負って、重そうにうつむく
     ========================================================= */
  var HASSE_SVG = [
    '<g stroke-linecap="round" stroke-linejoin="round">',
    '  <!-- 背負ってうつむく人（人） -->',
    '  <path d="M 52 58 C 70 46 106 46 128 58 C 148 68 154 84 152 98 L 62 98 C 50 86 46 70 52 58 Z" fill="#4d7ea8" stroke="#3a332c" stroke-width="4.8"/>',
    '  <path d="M 60 74 C 42 80 32 96 34 114 C 40 120 50 116 50 106 C 48 96 54 88 66 84 Z" fill="#4d7ea8" stroke="#3a332c" stroke-width="4.4"/>',
    '  <path d="M 142 74 C 160 80 168 96 166 114 C 160 120 150 116 150 106 C 152 96 146 88 134 84 Z" fill="#4d7ea8" stroke="#3a332c" stroke-width="4.4"/>',
    '  <path d="M 40 62 C 34 58 34 48 42 46 C 48 44 52 50 50 56 Z" fill="#5a4636" stroke="#3a332c" stroke-width="3.6"/>',
    '  <circle cx="64" cy="42" r="18" fill="#f4dec2" stroke="#3a332c" stroke-width="4.8"/>',
    '  <path d="M 46 40 C 44 22 58 14 72 16 C 86 18 86 34 82 42 C 74 34 60 34 55 44 C 52 48 47 46 46 40 Z" fill="#5a4636" stroke="#3a332c" stroke-width="4"/>',
    '  <path d="M 66 44 C 70 42 74 42 78 44" fill="none" stroke="#3a332c" stroke-width="3.2"/>',
    '  <path d="M 68 56 C 72 53 77 53 81 56" fill="none" stroke="#3a332c" stroke-width="3"/>',
    '  <path d="M 88 26 C 84 34 86 40 92 40 C 98 40 98 32 94 26 Z" fill="#5fa8cc" stroke="#3a332c" stroke-width="3.2"/>',
    '  <!-- 宝物の貝（貝） -->',
    '  <path d="M 46 96 C 36 86 32 72 36 60 C 48 66 58 78 62 90 Z" fill="#e8b84b" stroke="#3a332c" stroke-width="4.4"/>',
    '  <path d="M 154 96 C 164 86 168 72 164 60 C 152 66 142 78 138 90 Z" fill="#e8b84b" stroke="#3a332c" stroke-width="4.4"/>',
    '  <path d="M 40 112 C 40 92 66 82 100 82 C 134 82 160 92 160 112 C 160 142 138 172 100 178 C 62 172 40 142 40 112 Z" fill="#f4dec2" stroke="#3a332c" stroke-width="5"/>',
    '  <path d="M 100 92 L 100 168 M 74 108 L 126 108 M 68 128 L 132 128 M 74 148 L 126 148" fill="none" stroke="#b58524" stroke-width="3.6"/>',
    '  <path d="M 54 108 C 60 98 74 92 88 92" fill="none" stroke="#fff6e8" stroke-width="3.6"/>',
    '  <circle cx="54" cy="112" r="10" fill="#f4dec2" stroke="#3a332c" stroke-width="4"/>',
    '  <circle cx="146" cy="112" r="10" fill="#f4dec2" stroke="#3a332c" stroke-width="4"/>',
    '  <path d="M 50 106 C 53 104 57 104 60 106 M 49 114 C 53 117 57 117 61 114" fill="none" stroke="#3a332c" stroke-width="2.8"/>',
    '  <path d="M 150 106 C 153 104 157 104 160 106 M 149 114 C 153 117 157 117 161 114" fill="none" stroke="#3a332c" stroke-width="2.8"/>',
    '  ' + sparkle(174, 64, 4.4),
    '  ' + sparkle(26, 66, 4.2),
    '</g>'
  ].join('');

  /* =========================================================
     勉 — 小篆「勉」: 全力のうさぎ（免）と、押し進む農具（力）
     ========================================================= */
  var BEN_SVG = [
    '<g stroke-linecap="round" stroke-linejoin="round">',
    '  <path d="M 48 44 C 40 24 50 10 60 14 C 68 18 68 34 62 50 Z" fill="#fff6e8" stroke="#3a332c" stroke-width="4.4"/>',
    '  <path d="M 68 48 C 74 28 88 18 96 26 C 102 34 92 46 82 56 Z" fill="#fff6e8" stroke="#3a332c" stroke-width="4.4"/>',
    '  <path d="M 52 40 C 50 30 54 22 58 20 M 74 42 C 78 32 86 26 90 26" fill="none" stroke="#f4a6b8" stroke-width="3.2"/>',
    '  <circle cx="70" cy="68" r="19" fill="#fff6e8" stroke="#3a332c" stroke-width="4.8"/>',
    '  <circle cx="78" cy="64" r="3.2" fill="#3a332c"/>',
    '  <circle cx="86" cy="72" r="3.4" fill="#f4a6b8" stroke="#3a332c" stroke-width="2.6"/>',
    '  <path d="M 88 74 L 98 72 M 88 78 L 98 82" fill="none" stroke="#3a332c" stroke-width="2.6"/>',
    '  <path d="M 46 88 C 62 74 96 78 112 94 C 124 108 128 130 120 148 C 108 162 76 166 56 154 C 38 142 34 112 46 88 Z" fill="#fff6e8" stroke="#3a332c" stroke-width="4.8"/>',
    '  <circle cx="40" cy="128" r="11" fill="#fdfaf3" stroke="#3a332c" stroke-width="4"/>',
    '  <path d="M 110 114 C 126 114 138 120 146 130 C 150 138 140 146 132 140 C 122 134 112 134 104 134 Z" fill="#fff6e8" stroke="#3a332c" stroke-width="4.4"/>',
    '  <path d="M 68 154 C 62 168 60 178 66 184 C 74 188 84 182 88 170 Z" fill="#fff6e8" stroke="#3a332c" stroke-width="4.4"/>',
    '  <path d="M 44 68 C 38 76 40 84 46 84 C 52 84 54 76 50 68 Z" fill="#5fa8cc" stroke="#3a332c" stroke-width="3.2"/>',
    '  <!-- 力: 石の刃と木の柄の農具 -->',
    '  <g transform="translate(62.6,14) scale(0.84)">',
    '    <path d="M 78 88 C 84 88 87 92 88 98 C 94 124 102 152 112 174" fill="none" stroke="#3a332c" stroke-width="22"/>',
    '    <path d="M 78 88 C 84 88 87 92 88 98 C 94 124 102 152 112 174" fill="none" stroke="#8e9aa3" stroke-width="13.5"/>',
    '    <path d="M 80 98 C 86 122 94 148 104 170" fill="none" stroke="#cbd4db" stroke-width="3.6"/>',
    '    <path d="M 88 94 C 94 120 102 146 113 168" fill="none" stroke="#5d6870" stroke-width="2.8"/>',
    '    <path d="M 136 30 C 136 70 126 106 106 138 C 94 156 80 168 66 176" fill="none" stroke="#3a332c" stroke-width="21"/>',
    '    <path d="M 136 30 C 136 70 126 106 106 138 C 94 156 80 168 66 176" fill="none" stroke="#9e6d43" stroke-width="12.5"/>',
    '    <path d="M 131 40 C 131 72 123 104 105 134 C 95 150 83 162 72 170" fill="none" stroke="#d4ab82" stroke-width="3.4"/>',
    '    <path d="M 140 46 C 140 74 132 106 116 132" fill="none" stroke="#6b4527" stroke-width="2.8"/>',
    '    <path d="M 88 148 L 108 160" fill="none" stroke="#3a332c" stroke-width="9"/>',
    '    <path d="M 88 148 L 108 160" fill="none" stroke="#e8b84b" stroke-width="4.5"/>',
    '    <path d="M 90 141 L 110 153" fill="none" stroke="#3a332c" stroke-width="9"/>',
    '    <path d="M 90 141 L 110 153" fill="none" stroke="#e8b84b" stroke-width="4.5"/>',
    '  </g>',
    '  <path d="M 160 26 L 164 14 M 176 30 L 184 22 M 150 22 L 148 10" fill="none" stroke="#e8b84b" stroke-width="4"/>',
    '  ' + sparkle(24, 152, 4.4),
    '  ' + sparkle(180, 54, 4.2),
    '</g>'
  ].join('');

  /* =========================================================
     代 — 小篆「代」: 立つ人（亻）と、鉤のついた杖（弋）
     ========================================================= */
  var DAI_SVG = [
    '<g stroke-linecap="round" stroke-linejoin="round">',
    '  ' + personAt(8, 14, 0.94, PERSON_BLUE),
    '  <path d="M 142 34 C 136 76 126 128 120 176 C 119 186 136 186 137 176 C 143 128 152 76 158 34 Z" fill="#9e6d43" stroke="#3a332c" stroke-width="4.8"/>',
    '  <path d="M 142 34 C 138 18 150 8 164 14 C 176 20 174 36 162 40 C 168 32 162 24 154 24 C 148 24 144 28 142 34 Z" fill="#9e6d43" stroke="#3a332c" stroke-width="4.4"/>',
    '  <path d="M 148 60 C 142 98 136 138 132 172" fill="none" stroke="#d4ab82" stroke-width="3.4"/>',
    '  <path d="M 118 74 C 132 66 154 66 168 74 C 174 78 170 88 162 86 L 122 88 C 112 88 110 78 118 74 Z" fill="#e8b84b" stroke="#3a332c" stroke-width="4.4"/>',
    '  ' + sparkle(176, 132, 4.4),
    '  ' + sparkle(94, 46, 4.2),
    '</g>'
  ].join('');

  /* =========================================================
     役 — 小篆「役」: 道を進む足あと（彳）と、手に持った武器（殳）
     ========================================================= */
  var EKI_SVG = [
    '<g stroke-linecap="round" stroke-linejoin="round">',
    '  <path d="M 32 38 C 46 28 66 30 74 42 C 68 52 50 56 36 52 C 28 50 26 42 32 38 Z" fill="#5fa8cc" stroke="#3a332c" stroke-width="4.4"/>',
    '  <path d="M 26 86 C 42 76 62 80 70 92 C 64 102 46 106 32 102 C 24 100 20 90 26 86 Z" fill="#4d7ea8" stroke="#3a332c" stroke-width="4.4"/>',
    '  <path d="M 38 134 C 54 124 76 128 86 140 C 80 152 60 156 44 150 C 36 146 32 138 38 134 Z" fill="#5fa8cc" stroke="#3a332c" stroke-width="4.4"/>',
    '  <circle cx="68" cy="34" r="4" fill="#bce2f2" stroke="#3a332c" stroke-width="2.6"/>',
    '  <circle cx="63" cy="28" r="3.4" fill="#bce2f2" stroke="#3a332c" stroke-width="2.4"/>',
    '  <circle cx="54" cy="26" r="3" fill="#bce2f2" stroke="#3a332c" stroke-width="2.4"/>',
    '  <circle cx="66" cy="84" r="4" fill="#bce2f2" stroke="#3a332c" stroke-width="2.6"/>',
    '  <circle cx="61" cy="78" r="3.4" fill="#bce2f2" stroke="#3a332c" stroke-width="2.4"/>',
    '  <circle cx="52" cy="76" r="3" fill="#bce2f2" stroke="#3a332c" stroke-width="2.4"/>',
    '  <circle cx="82" cy="132" r="4" fill="#bce2f2" stroke="#3a332c" stroke-width="2.6"/>',
    '  <circle cx="76" cy="126" r="3.4" fill="#bce2f2" stroke="#3a332c" stroke-width="2.4"/>',
    '  <circle cx="66" cy="124" r="3" fill="#bce2f2" stroke="#3a332c" stroke-width="2.4"/>',
    '  <path d="M 148 16 C 160 8 176 14 178 28 C 180 42 168 52 154 48 C 142 44 138 26 148 16 Z" fill="#9e6d43" stroke="#3a332c" stroke-width="4.6"/>',
    '  <path d="M 142 46 L 162 46 L 160 178 C 160 188 140 188 140 178 Z" fill="#d4ab82" stroke="#3a332c" stroke-width="4.8"/>',
    '  <path d="M 148 58 L 148 172" fill="none" stroke="#f4dec2" stroke-width="3.2"/>',
    '  <path d="M 128 92 C 140 82 164 84 174 94 C 180 102 174 116 162 118 C 146 120 130 112 124 104 C 122 98 124 94 128 92 Z" fill="#f4dec2" stroke="#3a332c" stroke-width="4.6"/>',
    '  <path d="M 140 90 L 140 116 M 152 90 L 152 116 M 164 92 L 162 114" fill="none" stroke="#3a332c" stroke-width="3"/>',
    '  <path d="M 96 96 C 104 86 118 86 128 94 L 126 112 C 114 108 104 112 98 120 C 90 112 90 102 96 96 Z" fill="#4d7ea8" stroke="#3a332c" stroke-width="4.4"/>',
    '  ' + sparkle(24, 168, 4.2),
    '  ' + sparkle(178, 156, 4.2),
    '</g>'
  ].join('');

  /* =========================================================
     礼 — 甲骨文「礼」: 二本の玉（王）をのせた鉢と、台の箱
     ========================================================= */
  var REI_SVG = [
    '<g stroke-linecap="round" stroke-linejoin="round">',
    '  <path d="M 52 22 C 52 16 60 14 70 14 C 80 14 88 16 88 22 C 88 28 80 30 70 30 C 60 30 52 28 52 22 Z" fill="#8fbf6a" stroke="#3a332c" stroke-width="4"/>',
    '  <path d="M 62 24 L 78 24 L 78 78 L 62 78 Z" fill="#68a365" stroke="#3a332c" stroke-width="4.2"/>',
    '  <path d="M 56 46 C 56 40 64 38 70 38 C 76 38 84 40 84 46 C 84 52 76 54 70 54 C 64 54 56 52 56 46 Z" fill="#8fbf6a" stroke="#3a332c" stroke-width="4"/>',
    '  <path d="M 112 28 C 112 22 120 20 130 20 C 140 20 148 22 148 28 C 148 34 140 36 130 36 C 120 36 112 34 112 28 Z" fill="#8fbf6a" stroke="#3a332c" stroke-width="4"/>',
    '  <path d="M 122 30 L 138 30 L 138 84 L 122 84 Z" fill="#68a365" stroke="#3a332c" stroke-width="4.2"/>',
    '  <path d="M 116 52 C 116 46 124 44 130 44 C 136 44 144 46 144 52 C 144 58 136 60 130 60 C 124 60 116 58 116 52 Z" fill="#8fbf6a" stroke="#3a332c" stroke-width="4"/>',
    '  <path d="M 42 76 C 42 70 50 68 58 74 C 72 88 92 96 104 96 C 118 96 136 86 146 72 C 152 66 162 70 160 78 C 152 104 130 120 104 120 C 78 120 52 104 42 76 Z" fill="#e8b84b" stroke="#3a332c" stroke-width="4.8"/>',
    '  <path d="M 60 88 C 74 104 90 110 104 110" fill="none" stroke="#fae39e" stroke-width="3.4"/>',
    '  <path d="M 58 126 C 58 120 64 118 72 118 L 128 118 C 136 118 142 120 142 126 L 142 166 C 142 172 136 174 128 174 L 72 174 C 64 174 58 172 58 166 Z" fill="#d4ab82" stroke="#3a332c" stroke-width="4.8"/>',
    '  <path d="M 74 130 L 126 130 L 126 162 L 74 162 Z" fill="#fae39e" stroke="#3a332c" stroke-width="3.6"/>',
    '  <circle cx="88" cy="146" r="4.4" fill="#e8b84b" stroke="#3a332c" stroke-width="2.8"/>',
    '  <circle cx="112" cy="146" r="4.4" fill="#e8b84b" stroke="#3a332c" stroke-width="2.8"/>',
    '  <path d="M 66 178 L 86 178 L 80 190 L 64 190 Z" fill="#9e6d43" stroke="#3a332c" stroke-width="4"/>',
    '  <path d="M 114 190 L 108 178 L 128 178 L 130 190 Z" fill="#9e6d43" stroke="#3a332c" stroke-width="4"/>',
    '  ' + sparkle(28, 50, 4.4),
    '  ' + sparkle(174, 104, 4.4),
    '</g>'
  ].join('');

  window.APP17_V2_ITEMS.push(
    /* 委（会意: 禾＋女） */
    {
      char: '委',
      mode: 'ideograph',
      components: [
        { glyph: '禾', label: 'いね（禾）' },
        { glyph: '女', label: 'うなだれる女（女）' }
      ],
      illustrationSvg: IIN_SVG
    },
    /* 員（会意: 口＋貝） */
    {
      char: '員',
      mode: 'ideograph',
      components: [
        { glyph: '口', label: '数をかぞえる口（口）' },
        { glyph: '貝', label: '宝物の貝（貝）' }
      ],
      illustrationSvg: IN_SVG
    },
    /* 化（会意: 人＋匕） */
    {
      char: '化',
      mode: 'ideograph',
      components: [
        { glyph: '人', label: '立つ人（人）' },
        { glyph: '匕', label: '上下さかさまの人（匕）' }
      ],
      illustrationSvg: KA_SVG
    },
    /* 漢（形声: 氵＋𦰩） */
    {
      char: '漢',
      mode: 'phono',
      components: [
        { glyph: '氵', label: '水（氵）' },
        { glyph: '𦰩', label: 'カン（音）' }
      ],
      illustrationSvg: KAN_SVG
    },
    /* 客（形声: 宀＋各） */
    {
      char: '客',
      mode: 'phono',
      components: [
        { glyph: '宀', label: '屋根（宀）' },
        { glyph: '各', label: 'キャク（音）' }
      ],
      illustrationSvg: KYAKU_SVG
    },
    /* 君（会意: 尹＋口） */
    {
      char: '君',
      mode: 'ideograph',
      components: [
        { glyph: '尹', label: '長い杖を持つ手（尹）' },
        { glyph: '口', label: '命令を出す口（口）' }
      ],
      illustrationSvg: '<g data-origin-fit="1" transform="translate(18.389 29.4411) scale(0.78 0.78)">' + KIMI_SVG + '</g>'},
    /* 係（形声: 亻＋系） */
    {
      char: '係',
      mode: 'phono',
      components: [
        { glyph: '亻', label: '人（亻）' },
        { glyph: '系', label: 'ケイ（音）' }
      ],
      illustrationSvg: KEI_SVG
    },
    /* 祭（会意: 肉＋又＋示） */
    {
      char: '祭',
      mode: 'ideograph',
      components: [
        { glyph: '肉', label: 'ささげる肉（肉）' },
        { glyph: '又', label: 'かかげる手（又）' },
        { glyph: '示', label: '祭壇（示）' }
      ],
      illustrationSvg: MATSURI_SVG
    },
    /* 仕（形声: 亻＋士） */
    {
      char: '仕',
      mode: 'phono',
      components: [
        { glyph: '亻', label: '人（亻）' },
        { glyph: '士', label: 'シ（音）' }
      ],
      illustrationSvg: SHI_SVG
    },
    /* 使（形声: 亻＋吏） */
    {
      char: '使',
      mode: 'phono',
      components: [
        { glyph: '亻', label: '人（亻）' },
        { glyph: '吏', label: 'シ（音）' }
      ],
      illustrationSvg: SHI2_SVG
    },
    /* 者（会意: 耂＋日） */
    {
      char: '者',
      mode: 'ideograph',
      components: [
        { glyph: '耂', label: '火の上の鍋（耂）' },
        { glyph: '日', label: 'かまどの火（日）' }
      ],
      illustrationSvg: '<g data-origin-fit="1" transform="translate(16.1716 9.4579) scale(0.8379 0.9887)">' + MONO_SVG + '</g>'},
    /* 主（象形） */
    {
      char: '主',
      mode: 'pictograph',
      illustrationSvg: '<g data-origin-fit="1" transform="translate(21.975 15.9062) scale(0.78 0.8494)">' + NUSHI_SVG + '</g>'},
    /* 守（会意: 宀＋寸） */
    {
      char: '守',
      mode: 'ideograph',
      components: [
        { glyph: '宀', label: '屋根（宀）' },
        { glyph: '寸', label: '守る手（寸）' }
      ],
      illustrationSvg: MAMORU_SVG
    },
    /* 住（形声: 亻＋主／古文字の部品合成） */
    {
      char: '住',
      mode: 'phono',
      components: [
        { glyph: '亻', label: '人（亻）' },
        { glyph: '主', label: 'ジュウ（音）' }
      ],
      illustrationParts: [
        { part: '亻', box: { x: 8, y: 16, w: 62, h: 168 }, preserveAspectRatio: 'none' },
        { part: '主', box: { x: 76, y: 14, w: 114, h: 172 }, preserveAspectRatio: 'none' }
      ]
    },
    /* 助（形声: 力＋且） */
    {
      char: '助',
      mode: 'phono',
      components: [
        { glyph: '力', label: '力（力）' },
        { glyph: '且', label: 'ショ（音）' }
      ],
      illustrationSvg: TASUKE_SVG
    },
    /* 神（形声: 礻＋申） */
    {
      char: '神',
      mode: 'phono',
      components: [
        { glyph: '礻', label: '祭壇（礻）' },
        { glyph: '申', label: 'シン（音）' }
      ],
      illustrationSvg: KAMI_SVG
    },
    /* 世（指事） */
    {
      char: '世',
      mode: 'pictograph',
      components: [
        { glyph: '十', label: '重ねた三つの十（世代）' }
      ],
      illustrationSvg: YO_SVG
    },
    /* 族（会意: 㫃＋矢） */
    {
      char: '族',
      mode: 'ideograph',
      components: [
        { glyph: '㫃', label: 'なびく旗（㫃）' },
        { glyph: '矢', label: '矢を持った人々（矢）' }
      ],
      illustrationSvg: YAKARA_SVG
    },
    /* 他（形声: 亻＋也／古文字の部品合成） */
    {
      char: '他',
      mode: 'phono',
      components: [
        { glyph: '亻', label: '人（亻）' },
        { glyph: '也', label: 'タ（音）' }
      ],
      illustrationParts: [
        { part: '亻', box: { x: 8, y: 16, w: 62, h: 168 }, preserveAspectRatio: 'none' },
        { part: '也', box: { x: 72, y: 30, w: 120, h: 150 }, preserveAspectRatio: 'none' }
      ]
    },
    /* 代（形声: 亻＋弋） */
    {
      char: '代',
      mode: 'phono',
      components: [
        { glyph: '亻', label: '人（亻）' },
        { glyph: '弋', label: 'ダイ（音）' }
      ],
      illustrationSvg: DAI_SVG
    },
    /* 童（会意: 立＋里） */
    {
      char: '童',
      mode: 'ideograph',
      components: [
        { glyph: '立', label: '頭にのせた冠（立）' },
        { glyph: '里', label: '田んぼのまんなか（里）' }
      ],
      illustrationSvg: '<g data-origin-fit="1" transform="translate(19.71 7.9037) scale(0.78 0.9097)">' + WARABE_SVG + '</g>'},
    /* 負（会意: 人＋貝） */
    {
      char: '負',
      mode: 'ideograph',
      components: [
        { glyph: '人', label: '背負う人（人）' },
        { glyph: '貝', label: '宝物の貝（貝）' }
      ],
      illustrationSvg: HASSE_SVG
    },
    /* 勉（形声: 力＋免） */
    {
      char: '勉',
      mode: 'phono',
      components: [
        { glyph: '力', label: '力（力）' },
        { glyph: '免', label: 'ベン（音）' }
      ],
      illustrationSvg: BEN_SVG
    },
    /* 役（会意: 彳＋殳） */
    {
      char: '役',
      mode: 'ideograph',
      components: [
        { glyph: '彳', label: '道を進む足あと（彳）' },
        { glyph: '殳', label: '手に持った武器（殳）' }
      ],
      illustrationSvg: EKI_SVG
    },
    /* 礼（形声: 礻＋乚） */
    {
      char: '礼',
      mode: 'phono',
      components: [
        { glyph: '礻', label: '祭壇（礻）' },
        { glyph: '乚', label: 'レイ（音）' }
      ],
      illustrationSvg: '<g data-origin-fit="1" transform="translate(21.22 12.3843) scale(0.78 0.859)">' + REI_SVG + '</g>'}
  );
})();
