/* app17 v2 小3 衣食住・道具・建物・まち（バッチ 3-4: 25字）
 * 形声: 院・荷・階・館・橋・港・柱・帳・庭・笛・箱・板・服・福
 * 会意: 安・屋・宮・具・庫・酒・宿・所
 * 象形: 皿・豆・皮
 * 各字の最古古文字（甲骨文・金文・小篆・楚文字・部品古文字）の姿勢・重心・シルエットに一致させた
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

  /* 共通: まるい頭（左向き）と髪 */
  function headLeft(cx, cy, r, hair) {
    return [
      '<circle cx="' + cx + '" cy="' + cy + '" r="' + r + '" fill="#f4dec2" stroke="#3a332c" stroke-width="4.8"/>',
      '<path d="M ' + (cx - r + 2) + ' ' + (cy - 2) + ' C ' + (cx - r + 2) + ' ' + (cy - r - 2) + ' ' + (cx + r * 0.3) + ' ' + (cy - r - 4) + ' ' + (cx + r * 0.7) + ' ' + (cy - r * 0.6) + ' C ' + (cx + r * 0.8) + ' ' + (cy - r * 0.2) + ' ' + (cx + r * 0.7) + ' ' + (cy - r * 0.1) + ' ' + (cx + r * 0.5) + ' ' + (cy - r * 0.3) + ' C ' + (cx + r * 0.2) + ' ' + (cy - r * 0.2) + ' ' + (cx - r * 0.4) + ' ' + (cy - r * 0.1) + ' ' + (cx - r * 0.5) + ' ' + (cy + r * 0.2) + ' C ' + (cx - r * 0.55) + ' ' + (cy + r * 0.4) + ' ' + (cx - r + 2) + ' ' + (cy + r * 0.3) + ' ' + (cx - r + 2) + ' ' + (cy - 2) + ' Z" fill="' + hair + '" stroke="#3a332c" stroke-width="3.4"/>'
    ].join('');
  }

  /* =========================================================
     院 — 小篆「院」: 左に段になった塀（阝）、右に屋根（宀）と元
     ========================================================= */
  var IN_SVG = [
    '<g stroke-linecap="round" stroke-linejoin="round">',
    '  <!-- 阝: 左に三だんの塀 -->',
    '  <rect x="26" y="26" width="18" height="152" rx="9" fill="#9e6d43" stroke="#3a332c" stroke-width="5"/>',
    '  <path d="M 40 28 C 58 22 72 34 72 48 C 72 62 58 70 42 66 Z" fill="#d4ab82" stroke="#3a332c" stroke-width="4.6"/>',
    '  <path d="M 40 72 C 62 64 80 78 80 96 C 80 114 62 124 42 118 Z" fill="#d4ab82" stroke="#3a332c" stroke-width="4.6"/>',
    '  <path d="M 40 124 C 66 114 88 130 88 152 C 88 172 66 184 42 176 Z" fill="#d4ab82" stroke="#3a332c" stroke-width="4.6"/>',
    '  <path d="M 52 40 C 58 44 62 50 62 56 M 56 86 C 66 92 70 102 68 112 M 58 140 C 72 146 78 158 74 168" fill="none" stroke="#9e6d43" stroke-width="3.2"/>',
    '  <!-- 完: 宀（屋根） -->',
    '  <path d="M 136 12 C 142 18 144 24 144 30" fill="none" stroke="#3a332c" stroke-width="5"/>',
    '  <path d="M 92 56 C 104 34 132 26 152 27 C 168 28 183 38 189 51 C 192 61 180 67 170 61 C 156 51 141 47 130 47 C 116 47 104 51 96 63 C 88 71 86 62 92 56 Z" fill="#9e6d43" stroke="#3a332c" stroke-width="5"/>',
    '  <path d="M 106 50 C 122 38 148 35 168 44" fill="none" stroke="#d4ab82" stroke-width="3.6"/>',
    '  <!-- 元: 二の横棒と、孩子の頭と二本の足 -->',
    '  <path d="M 106 80 C 130 76 156 76 178 80" fill="none" stroke="#3a332c" stroke-width="5"/>',
    '  <circle cx="140" cy="98" r="12" fill="#f4dec2" stroke="#3a332c" stroke-width="4.6"/>',
    '  <path d="M 122 112 C 114 134 104 154 92 168 C 86 176 96 184 104 176 C 116 160 124 138 128 116 Z" fill="#9fc3e0" stroke="#3a332c" stroke-width="4.8"/>',
    '  <path d="M 156 112 C 164 132 174 150 186 164 C 192 172 182 182 174 174 C 160 160 150 136 146 114 Z" fill="#9fc3e0" stroke="#3a332c" stroke-width="4.8"/>',
    '  <path d="M 126 120 C 132 118 142 118 148 120" fill="none" stroke="#4d7ea8" stroke-width="3.2"/>',
    '  <path d="M 62 62 C 67 62 71 58 73 54" fill="none" stroke="#e8c9a0" stroke-width="3.2"/>',
    '  ' + sparkle(166, 102, 4.2),
    '  ' + sparkle(24, 128, 4.0),
    '</g>'
  ].join('');

  /* =========================================================
     荷 — 小篆「荷」: 上に草（艹）、下に人（亻）と可
     ========================================================= */
  var KA_SVG = [
    '<g stroke-linecap="round" stroke-linejoin="round">',
    '  <!-- 艹: 二つの芽と葉 -->',
    '  <path d="M 64 70 C 62 54 58 40 56 28" fill="none" stroke="#3f7340" stroke-width="5.4"/>',
    '  <path d="M 56 30 C 40 14 18 18 12 30 C 28 40 46 40 56 36 Z" fill="#68a365" stroke="#3a332c" stroke-width="4.4"/>',
    '  <path d="M 56 32 C 70 16 92 18 102 30 C 88 42 68 42 56 38 Z" fill="#b5dcb0" stroke="#3a332c" stroke-width="4.4"/>',
    '  <path d="M 136 70 C 138 54 142 40 144 28" fill="none" stroke="#3f7340" stroke-width="5.4"/>',
    '  <path d="M 144 30 C 140 14 122 10 110 20 C 122 34 136 36 144 36 Z" fill="#68a365" stroke="#3a332c" stroke-width="4.4"/>',
    '  <path d="M 144 32 C 156 14 178 16 188 28 C 174 40 156 42 144 38 Z" fill="#b5dcb0" stroke="#3a332c" stroke-width="4.4"/>',
    '  <!-- 亻: 荷物をかつぐ人 -->',
    '  <circle cx="48" cy="92" r="12" fill="#f4dec2" stroke="#3a332c" stroke-width="4.8"/>',
    '  <path d="M 38 86 C 36 74 48 70 56 76 C 54 82 46 84 42 90 Z" fill="#5a4636" stroke="#3a332c" stroke-width="3.2"/>',
    '  <path d="M 42 104 C 30 126 24 150 26 174 C 26 184 46 184 46 174 L 48 108 Z" fill="#9fc3e0" stroke="#3a332c" stroke-width="4.8"/>',
    '  <path d="M 44 108 C 52 122 58 136 60 150" fill="none" stroke="#9fc3e0" stroke-width="9"/>',
    '  <path d="M 44 108 C 52 122 58 136 60 150" fill="none" stroke="#3a332c" stroke-width="2.6"/>',
    '  <!-- 可: 横棒・縦の鉤・口 -->',
    '  <path d="M 82 82 C 110 78 146 78 176 82" fill="none" stroke="#3a332c" stroke-width="5.2"/>',
    '  <path d="M 162 82 C 160 112 160 142 162 164 C 162 176 144 178 138 168" fill="none" stroke="#3a332c" stroke-width="5"/>',
    '  <rect x="92" y="112" width="48" height="40" rx="6" fill="#fdfaf3" stroke="#3a332c" stroke-width="4.8"/>',
    '  <path d="M 102 126 L 130 126 M 102 140 L 130 140" fill="none" stroke="#b58524" stroke-width="3"/>',
    '  <path d="M 116 154 C 120 150 126 150 130 154 C 126 158 120 158 116 154 Z" fill="#e88c8c" stroke="#3a332c" stroke-width="2.6"/>',
    '  ' + sparkle(178, 58, 4.0),
    '  ' + sparkle(24, 46, 3.8),
    '</g>'
  ].join('');

  /* =========================================================
     階 — 小篆「階」: 左に段になった塀（阝）、右に並ぶ人々（比）と白
     ========================================================= */
  var KAI_SVG = [
    '<g stroke-linecap="round" stroke-linejoin="round">',
    '  <!-- 阝: 階段になった塀 -->',
    '  <rect x="24" y="26" width="18" height="152" rx="9" fill="#9e6d43" stroke="#3a332c" stroke-width="5"/>',
    '  <path d="M 38 28 C 56 22 70 34 70 48 C 70 62 56 70 40 66 Z" fill="#d4ab82" stroke="#3a332c" stroke-width="4.6"/>',
    '  <path d="M 38 72 C 60 64 78 78 78 96 C 78 114 60 124 40 118 Z" fill="#d4ab82" stroke="#3a332c" stroke-width="4.6"/>',
    '  <path d="M 38 124 C 64 114 86 130 86 152 C 86 172 64 184 40 176 Z" fill="#d4ab82" stroke="#3a332c" stroke-width="4.6"/>',
    '  <path d="M 50 40 C 56 44 60 50 60 56 M 54 86 C 64 92 68 102 66 112 M 56 140 C 70 146 76 158 72 168" fill="none" stroke="#9e6d43" stroke-width="3.2"/>',
    '  <!-- 比: ならんで座る二人 -->',
    '  <circle cx="118" cy="42" r="11" fill="#f4dec2" stroke="#3a332c" stroke-width="4.4"/>',
    '  <path d="M 106 38 C 104 26 116 22 124 28 C 122 34 114 36 110 42 Z" fill="#5a4636" stroke="#3a332c" stroke-width="3"/>',
    '  <path d="M 114 54 C 106 62 100 72 102 84 C 104 92 118 92 122 82 C 126 72 128 62 126 54 Z" fill="#9fc3e0" stroke="#3a332c" stroke-width="4.4"/>',
    '  <circle cx="162" cy="44" r="11" fill="#f4dec2" stroke="#3a332c" stroke-width="4.4"/>',
    '  <path d="M 150 40 C 148 28 160 24 168 30 C 166 36 158 38 154 44 Z" fill="#5a4636" stroke="#3a332c" stroke-width="3"/>',
    '  <path d="M 158 56 C 166 62 174 72 174 84 C 172 92 158 92 154 82 C 150 72 148 62 146 56 Z" fill="#f8b195" stroke="#3a332c" stroke-width="4.4"/>',
    '  <!-- 白: しろい石だんの上のお皿 -->',
    '  <ellipse cx="140" cy="128" rx="34" ry="29" fill="#fdfaf3" stroke="#3a332c" stroke-width="5"/>',
    '  <path d="M 112 122 C 128 118 152 118 168 122" fill="none" stroke="#b58524" stroke-width="3.4"/>',
    '  <path d="M 122 142 C 132 148 148 148 158 142" fill="none" stroke="#8e9aa3" stroke-width="3.2"/>',
    '  <!-- 段になった石だん -->',
    '  <path d="M 104 168 L 176 168 L 176 178 L 96 178 Z" fill="#d4ab82" stroke="#3a332c" stroke-width="3.8"/>',
    '  ' + sparkle(172, 66, 4.0),
    '  ' + sparkle(24, 126, 3.8),
    '</g>'
  ].join('');

  /* =========================================================
     館 — 小篆「館」: 左に食べ物（飠）、右に屋根と二つの部屋（官）
     ========================================================= */
  var KAN_SVG = [
    '<g stroke-linecap="round" stroke-linejoin="round">',
    '  <!-- 飠: 湯気の立つ食器 -->',
    '  <path d="M 55 32 C 50 22 54 14 60 10" fill="none" stroke="#f8b195" stroke-width="4"/>',
    '  <path d="M 42 26 C 36 16 42 8 50 6" fill="none" stroke="#f8b195" stroke-width="3.6"/>',
    '  <path d="M 28 64 C 36 50 62 50 70 64 C 72 72 64 78 56 74 C 54 68 44 68 42 74 C 34 78 26 72 28 64 Z" fill="#e8b84b" stroke="#3a332c" stroke-width="4.6"/>',
    '  <path d="M 30 82 C 24 104 24 134 32 152 C 38 166 60 166 66 152 C 74 134 74 104 68 82 Z" fill="#d4ab82" stroke="#3a332c" stroke-width="5"/>',
    '  <path d="M 32 104 C 40 98 60 98 68 104" fill="none" stroke="#9e6d43" stroke-width="3.4"/>',
    '  <path d="M 34 128 C 42 122 58 122 66 128" fill="none" stroke="#e8b84b" stroke-width="3.4"/>',
    '  <path d="M 42 164 L 40 178 C 40 184 64 184 64 178 L 62 164 Z" fill="#9e6d43" stroke="#3a332c" stroke-width="4.6"/>',
    '  <!-- 官: 宀（屋根） -->',
    '  <path d="M 136 12 C 142 18 144 24 144 30" fill="none" stroke="#3a332c" stroke-width="5"/>',
    '  <path d="M 90 56 C 102 34 132 26 152 27 C 168 28 183 38 189 51 C 192 61 180 67 170 61 C 156 51 141 47 130 47 C 116 47 104 51 96 63 C 88 71 86 62 90 56 Z" fill="#9e6d43" stroke="#3a332c" stroke-width="5"/>',
    '  <path d="M 104 50 C 120 38 146 35 166 44" fill="none" stroke="#d4ab82" stroke-width="3.6"/>',
    '  <!-- 官: 下の二つの部屋 -->',
    '  <rect x="108" y="72" width="52" height="36" rx="6" fill="#fdfaf3" stroke="#3a332c" stroke-width="4.8"/>',
    '  <path d="M 122 82 L 146 82 M 122 94 L 146 94" fill="none" stroke="#b58524" stroke-width="3"/>',
    '  <rect x="98" y="116" width="72" height="48" rx="6" fill="#fdfaf3" stroke="#3a332c" stroke-width="4.8"/>',
    '  <path d="M 116 128 L 152 128 M 126 152 L 142 152" fill="none" stroke="#b58524" stroke-width="3"/>',
    '  <path d="M 134 116 L 134 164" fill="none" stroke="#9e6d43" stroke-width="3.4"/>',
    '  <path d="M 112 164 L 112 178 L 156 178 L 156 164" fill="none" stroke="#9e6d43" stroke-width="4.4"/>',
    '  ' + sparkle(174, 96, 4.2),
    '  ' + sparkle(18, 102, 3.8),
    '</g>'
  ].join('');

  /* =========================================================
     橋 — 小篆「橋」: 左に木、右に高くそびえる門の楼閣（喬）
     ========================================================= */
  var KYO_SVG = [
    '<g stroke-linecap="round" stroke-linejoin="round">',
    '  <!-- 木: 橋のもとになる大木 -->',
    '  <path d="M 46 30 C 42 74 42 130 46 178" fill="none" stroke="#3a332c" stroke-width="15"/>',
    '  <path d="M 46 30 C 42 74 42 130 46 178" fill="none" stroke="#9e6d43" stroke-width="8"/>',
    '  <path d="M 44 112 C 30 96 22 76 18 56" fill="none" stroke="#3a332c" stroke-width="12"/>',
    '  <path d="M 44 112 C 30 96 22 76 18 56" fill="none" stroke="#9e6d43" stroke-width="5.6"/>',
    '  <path d="M 46 100 C 60 86 68 68 72 50" fill="none" stroke="#3a332c" stroke-width="12"/>',
    '  <path d="M 46 100 C 60 86 68 68 72 50" fill="none" stroke="#9e6d43" stroke-width="5.6"/>',
    '  <path d="M 18 56 C 12 42 16 28 28 24 C 34 36 32 48 24 58 Z" fill="#68a365" stroke="#3a332c" stroke-width="4"/>',
    '  <path d="M 72 50 C 78 36 74 22 62 18 C 56 30 58 42 66 52 Z" fill="#68a365" stroke="#3a332c" stroke-width="4"/>',
    '  <path d="M 30 172 L 22 180 M 60 172 L 68 180" fill="none" stroke="#3a332c" stroke-width="4.6"/>',
    '  <!-- 喬: 高くそびえる楼門 -->',
    '  <path d="M 104 40 C 120 18 158 18 176 40 C 182 48 170 54 162 48 C 150 36 130 36 118 48 C 108 56 98 48 104 40 Z" fill="#e8b84b" stroke="#3a332c" stroke-width="4.8"/>',
    '  <path d="M 118 46 C 128 34 152 34 164 46" fill="none" stroke="#b58524" stroke-width="3.2"/>',
    '  <path d="M 108 58 C 130 62 154 62 174 58" fill="none" stroke="#3a332c" stroke-width="5"/>',
    '  <rect x="124" y="68" width="36" height="30" rx="5" fill="#fdfaf3" stroke="#3a332c" stroke-width="4.6"/>',
    '  <path d="M 132 78 L 152 78 M 132 88 L 152 88" fill="none" stroke="#b58524" stroke-width="3"/>',
    '  <path d="M 100 106 C 124 100 160 100 184 106 C 190 108 188 122 180 120 L 168 118 L 168 168 C 168 178 148 178 148 168 L 148 116 C 132 114 120 114 110 116 L 110 168 C 110 178 90 178 90 168 L 90 120 Z" fill="#d4ab82" stroke="#3a332c" stroke-width="4.8"/>',
    '  <path d="M 116 112 L 116 164 M 162 112 L 162 164" fill="none" stroke="#9e6d43" stroke-width="3"/>',
    '  ' + sparkle(186, 84, 4.0),
    '  ' + sparkle(20, 104, 3.8),
    '</g>'
  ].join('');

  /* =========================================================
     港 — 部品古文字「港」: 左に水（氵）、右に巷（共＋己）
     ========================================================= */
  var KO_SVG = [
    '<g stroke-linecap="round" stroke-linejoin="round">',
    '  <!-- 氵: 三つの水しぶき -->',
    '  <path d="M 46 40 C 38 52 24 58 20 74 C 18 86 34 90 42 80 C 50 70 54 56 52 40 Z" fill="#5fa8cc" stroke="#3a332c" stroke-width="4.6"/>',
    '  <path d="M 48 92 C 34 100 18 110 16 128 C 16 142 36 144 46 132 C 56 120 58 106 54 94 Z" fill="#5fa8cc" stroke="#3a332c" stroke-width="4.6"/>',
    '  <path d="M 46 142 C 34 150 22 158 20 170 C 20 182 42 184 50 172 C 58 162 58 152 54 144 Z" fill="#5fa8cc" stroke="#3a332c" stroke-width="4.6"/>',
    '  <path d="M 32 70 C 36 64 42 60 46 60 M 26 126 C 30 116 38 110 44 108 M 30 170 C 34 162 40 156 46 154" fill="none" stroke="#bce2f2" stroke-width="3.2"/>',
    '  <!-- 共: 桟橋の梁と二本の柱 -->',
    '  <path d="M 82 36 C 110 30 160 30 186 36" fill="none" stroke="#3a332c" stroke-width="12"/>',
    '  <path d="M 82 36 C 110 30 160 30 186 36" fill="none" stroke="#d4ab82" stroke-width="5.6"/>',
    '  <path d="M 110 38 C 102 54 96 70 96 88" fill="none" stroke="#3a332c" stroke-width="11"/>',
    '  <path d="M 110 38 C 102 54 96 70 96 88" fill="none" stroke="#9e6d43" stroke-width="5"/>',
    '  <path d="M 160 38 C 168 54 174 70 174 88" fill="none" stroke="#3a332c" stroke-width="11"/>',
    '  <path d="M 160 38 C 168 54 174 70 174 88" fill="none" stroke="#9e6d43" stroke-width="5"/>',
    '  <!-- 己: 入り組んだ防波堤 -->',
    '  <path d="M 100 104 C 122 98 150 98 172 104 C 184 108 186 124 174 130 L 116 138 C 104 140 100 152 112 158 C 132 166 162 168 184 160" fill="none" stroke="#3a332c" stroke-width="17"/>',
    '  <path d="M 100 104 C 122 98 150 98 172 104 C 184 108 186 124 174 130 L 116 138 C 104 140 100 152 112 158 C 132 166 162 168 184 160" fill="none" stroke="#cbd4db" stroke-width="9.4"/>',
    '  <path d="M 128 108 L 130 124 M 152 106 L 152 126 M 120 146 L 122 164 M 148 152 L 148 168" fill="none" stroke="#8e9aa3" stroke-width="2.8"/>',
    '  <!-- 港にうかぶ小舟と波 -->',
    '  <path d="M 88 176 C 104 168 126 168 140 174 C 128 184 102 186 88 176 Z" fill="#e8b84b" stroke="#3a332c" stroke-width="4.2"/>',
    '  <path d="M 112 174 L 112 158 L 128 168 Z" fill="#fdfaf3" stroke="#3a332c" stroke-width="3.2"/>',
    '  <path d="M 74 182 C 84 178 94 178 102 182 M 132 182 C 144 178 156 178 166 182" fill="none" stroke="#357396" stroke-width="3.4"/>',
    '  ' + sparkle(184, 70, 4.2),
    '  ' + sparkle(70, 112, 4.0),
    '</g>'
  ].join('');

  /* =========================================================
     柱 — 部品古文字「柱」: 左に木、右に火をともす柱（主）
     ========================================================= */
  var CHUU_SVG = [
    '<g stroke-linecap="round" stroke-linejoin="round">',
    '  <!-- 木: 柱の材木になる木 -->',
    '  <path d="M 48 30 C 44 74 44 130 48 178" fill="none" stroke="#3a332c" stroke-width="15"/>',
    '  <path d="M 48 30 C 44 74 44 130 48 178" fill="none" stroke="#9e6d43" stroke-width="8"/>',
    '  <path d="M 46 110 C 32 94 24 74 20 54" fill="none" stroke="#3a332c" stroke-width="12"/>',
    '  <path d="M 46 110 C 32 94 24 74 20 54" fill="none" stroke="#9e6d43" stroke-width="5.6"/>',
    '  <path d="M 48 98 C 62 84 70 66 74 48" fill="none" stroke="#3a332c" stroke-width="12"/>',
    '  <path d="M 48 98 C 62 84 70 66 74 48" fill="none" stroke="#9e6d43" stroke-width="5.6"/>',
    '  <path d="M 20 54 C 14 40 18 26 30 22 C 36 34 34 46 26 56 Z" fill="#68a365" stroke="#3a332c" stroke-width="4"/>',
    '  <path d="M 74 48 C 80 34 76 20 64 16 C 58 28 60 40 68 50 Z" fill="#68a365" stroke="#3a332c" stroke-width="4"/>',
    '  <path d="M 32 172 L 24 180 M 62 172 L 70 180" fill="none" stroke="#3a332c" stroke-width="4.6"/>',
    '  <!-- 主: 灯火のともる柱 -->',
    '  <path d="M 140 14 C 130 30 130 44 140 48 C 150 44 150 30 140 14 Z" fill="#e8b84b" stroke="#3a332c" stroke-width="4.4"/>',
    '  <path d="M 140 24 C 135 34 135 42 140 44 C 145 42 145 34 140 24 Z" fill="#e36846" stroke="#3a332c" stroke-width="2.8"/>',
    '  <path d="M 118 60 C 124 50 156 50 162 60 C 166 70 154 76 140 76 C 126 76 114 70 118 60 Z" fill="#b58524" stroke="#3a332c" stroke-width="4.6"/>',
    '  <path d="M 104 86 C 122 82 158 82 176 86" fill="none" stroke="#3a332c" stroke-width="11"/>',
    '  <path d="M 104 86 C 122 82 158 82 176 86" fill="none" stroke="#d4ab82" stroke-width="5"/>',
    '  <path d="M 132 86 L 148 86 L 150 168 C 150 180 130 180 130 168 Z" fill="#9e6d43" stroke="#3a332c" stroke-width="4.8"/>',
    '  <path d="M 112 114 C 126 112 154 112 168 114" fill="none" stroke="#3a332c" stroke-width="10"/>',
    '  <path d="M 112 114 C 126 112 154 112 168 114" fill="none" stroke="#d4ab82" stroke-width="4.6"/>',
    '  <path d="M 106 146 C 122 144 158 144 174 146" fill="none" stroke="#3a332c" stroke-width="10"/>',
    '  <path d="M 106 146 C 122 144 158 144 174 146" fill="none" stroke="#d4ab82" stroke-width="4.6"/>',
    '  <path d="M 112 176 C 128 168 152 168 168 176" fill="none" stroke="#3a332c" stroke-width="5"/>',
    '  ' + sparkle(170, 44, 4.2),
    '  ' + sparkle(26, 124, 3.8),
    '</g>'
  ].join('');

  /* =========================================================
     帳 — 小篆「帳」: 左に布（巾）、右に長い髪をなびかせる人（長）
     ========================================================= */
  var CHOU_SVG = [
    '<g stroke-linecap="round" stroke-linejoin="round">',
    '  <!-- 巾: 竿にかけた布 -->',
    '  <path d="M 24 44 C 38 38 60 38 74 44" fill="none" stroke="#3a332c" stroke-width="9"/>',
    '  <path d="M 24 44 C 38 38 60 38 74 44" fill="none" stroke="#9e6d43" stroke-width="4.4"/>',
    '  <path d="M 32 54 C 32 90 30 132 34 164 C 40 176 50 178 56 166 C 62 172 68 168 70 158 C 72 124 70 90 70 54 Z" fill="#e88c8c" stroke="#3a332c" stroke-width="4.8"/>',
    '  <path d="M 46 58 C 46 92 46 132 48 162 M 60 58 C 60 96 60 132 60 158" fill="none" stroke="#c45c5c" stroke-width="3.2"/>',
    '  <path d="M 38 166 L 38 178 M 62 166 L 62 178" fill="none" stroke="#9e6d43" stroke-width="3.6"/>',
    '  <!-- 長: 長い髪をなびかせる人 -->',
    '  <path d="M 100 30 C 122 26 150 26 174 30" fill="none" stroke="#3a332c" stroke-width="5"/>',
    '  <path d="M 118 30 L 118 46 M 154 30 L 154 46" fill="none" stroke="#3a332c" stroke-width="4.6"/>',
    '  <circle cx="132" cy="56" r="14" fill="#f4dec2" stroke="#3a332c" stroke-width="4.8"/>',
    '  <path d="M 120 52 C 120 40 132 36 142 40 C 150 44 150 52 148 58 C 142 48 128 48 124 58 Z" fill="#5a4636" stroke="#3a332c" stroke-width="3.4"/>',
    '  <path d="M 144 48 C 166 54 182 74 184 100 C 186 122 176 138 158 144 C 170 124 168 104 158 92 C 154 102 148 116 136 124 C 142 108 142 94 138 84 C 132 96 122 106 108 112 C 118 98 122 84 120 72 C 112 76 102 78 94 76 C 106 66 122 62 134 64 Z" fill="#e88c8c" stroke="#3a332c" stroke-width="4.8"/>',
    '  <path d="M 104 116 C 96 140 88 160 76 178 C 88 184 102 178 112 166 C 120 154 128 136 130 122 Z" fill="#c45c5c" stroke="#3a332c" stroke-width="4.6"/>',
    '  <path d="M 138 126 C 142 146 150 164 164 178 C 176 184 188 172 178 162 C 166 150 160 136 156 124 Z" fill="#f8b195" stroke="#3a332c" stroke-width="4.6"/>',
    '  <path d="M 128 70 C 132 76 132 84 128 88" fill="none" stroke="#c45c5c" stroke-width="3.2"/>',
    '  ' + sparkle(90, 132, 4.0),
    '  ' + sparkle(186, 118, 4.0),
    '</g>'
  ].join('');

  /* =========================================================
     庭 — 金文「庭」: 广（屋根）の下に、廴（歩く道）と壬（立つ人）
     ========================================================= */
  var TEI_SVG = [
    '<g stroke-linecap="round" stroke-linejoin="round">',
    '  <!-- 广: 大きく張り出した屋根 -->',
    '  <path d="M 130 14 C 136 18 138 24 138 28" fill="none" stroke="#3a332c" stroke-width="4.6"/>',
    '  <path d="M 44 28 C 80 22 142 22 186 28 C 191 30 191 42 181 42 L 60 42 C 52 42 48 48 48 58 L 48 172 C 48 184 30 184 30 172 L 30 56 C 30 40 34 30 44 28 Z" fill="#9e6d43" stroke="#3a332c" stroke-width="5"/>',
    '  <path d="M 48 36 C 84 32 140 32 178 36" fill="none" stroke="#d4ab82" stroke-width="3.6"/>',
    '  <!-- 壬: まっすぐ立つ人 -->',
    '  <path d="M 120 60 C 132 56 146 56 158 60" fill="none" stroke="#3a332c" stroke-width="5"/>',
    '  <path d="M 118 84 C 128 80 148 80 158 84" fill="none" stroke="#3a332c" stroke-width="5"/>',
    '  <circle cx="138" cy="102" r="13" fill="#f4dec2" stroke="#3a332c" stroke-width="4.6"/>',
    '  <path d="M 126 98 C 124 86 136 82 144 88 C 142 94 134 96 130 102 Z" fill="#5a4636" stroke="#3a332c" stroke-width="3"/>',
    '  <path d="M 138 116 L 138 142" fill="none" stroke="#3a332c" stroke-width="10"/>',
    '  <path d="M 138 116 L 138 142" fill="none" stroke="#f4dec2" stroke-width="4.6"/>',
    '  <path d="M 114 144 C 128 138 148 138 162 144" fill="none" stroke="#3a332c" stroke-width="9"/>',
    '  <path d="M 114 144 C 128 138 148 138 162 144" fill="none" stroke="#d4ab82" stroke-width="4"/>',
    '  <!-- 廴: 庭をぐるりとまわる道 -->',
    '  <path d="M 178 78 C 162 92 140 104 110 112 C 86 118 66 128 60 146 C 54 162 66 174 86 172 L 186 170" fill="none" stroke="#3a332c" stroke-width="15"/>',
    '  <path d="M 178 78 C 162 92 140 104 110 112 C 86 118 66 128 60 146 C 54 162 66 174 86 172 L 186 170" fill="none" stroke="#cbd4db" stroke-width="7.4"/>',
    '  <path d="M 100 118 L 110 126 M 70 146 L 82 150 M 130 170 L 142 160 M 164 170 L 174 158" fill="none" stroke="#8e9aa3" stroke-width="2.8"/>',
    '  <!-- 庭の草花 -->',
    '  <path d="M 72 132 C 70 122 74 114 80 110 C 84 118 82 126 78 134 Z" fill="#68a365" stroke="#3a332c" stroke-width="3.6"/>',
    '  <path d="M 88 136 C 90 124 98 118 106 116 C 106 126 100 134 92 138 Z" fill="#b5dcb0" stroke="#3a332c" stroke-width="3.6"/>',
    '  ' + sparkle(86, 70, 4.2),
    '  ' + sparkle(172, 126, 4.0),
    '</g>'
  ].join('');

  /* =========================================================
     笛 — 部品古文字「笛」: 上に竹、下に田から芽の出る由
     ========================================================= */
  var TEKI_SVG = [
    '<g stroke-linecap="round" stroke-linejoin="round">',
    '  <!-- 竹: 二本の竹と葉 -->',
    '  <path d="M 70 78 C 70 58 68 40 64 22" fill="none" stroke="#3a332c" stroke-width="11"/>',
    '  <path d="M 70 78 C 70 58 68 40 64 22" fill="none" stroke="#68a365" stroke-width="5.4"/>',
    '  <path d="M 130 78 C 130 58 132 40 136 22" fill="none" stroke="#3a332c" stroke-width="11"/>',
    '  <path d="M 130 78 C 130 58 132 40 136 22" fill="none" stroke="#68a365" stroke-width="5.4"/>',
    '  <path d="M 64 38 C 48 22 28 22 18 32 C 34 44 52 44 64 40 Z" fill="#68a365" stroke="#3a332c" stroke-width="4.4"/>',
    '  <path d="M 64 42 C 80 28 100 30 108 40 C 94 50 76 50 64 46 Z" fill="#b5dcb0" stroke="#3a332c" stroke-width="4.4"/>',
    '  <path d="M 136 38 C 152 22 172 22 182 32 C 166 44 148 44 136 40 Z" fill="#68a365" stroke="#3a332c" stroke-width="4.4"/>',
    '  <path d="M 136 42 C 120 28 100 30 92 40 C 106 50 124 50 136 46 Z" fill="#b5dcb0" stroke="#3a332c" stroke-width="4.4"/>',
    '  <path d="M 58 54 L 70 54 M 60 66 L 70 66 M 126 54 L 136 54 M 126 66 L 136 66" fill="none" stroke="#fff6e8" stroke-width="3"/>',
    '  <!-- 由: 田のわくから上に伸びる笛の芽 -->',
    '  <path d="M 100 88 L 100 118" fill="none" stroke="#3a332c" stroke-width="12"/>',
    '  <path d="M 100 88 L 100 118" fill="none" stroke="#68a365" stroke-width="5.6"/>',
    '  <path d="M 100 88 C 92 80 82 78 76 80 C 86 88 94 92 100 92 C 106 92 114 88 124 80 C 118 78 108 80 100 88 Z" fill="#b5dcb0" stroke="#3a332c" stroke-width="4"/>',
    '  <rect x="54" y="112" width="92" height="68" rx="12" fill="#f0c766" stroke="#3a332c" stroke-width="5"/>',
    '  <path d="M 56 146 C 82 142 120 142 146 146" fill="none" stroke="#b58524" stroke-width="3.6"/>',
    '  <path d="M 100 112 L 100 179" fill="none" stroke="#3a332c" stroke-width="4.8"/>',
    '  <circle cx="100" cy="128" r="4.4" fill="#3a332c"/>',
    '  <circle cx="100" cy="146" r="4.4" fill="#3a332c"/>',
    '  <circle cx="100" cy="164" r="4.4" fill="#3a332c"/>',
    '  <path d="M 68 128 C 74 124 82 124 88 128 M 112 162 C 118 166 126 166 132 162" fill="none" stroke="#fff6e8" stroke-width="3.2"/>',
    '  ' + sparkle(176, 96, 4.2),
    '  ' + sparkle(26, 100, 3.8),
    '</g>'
  ].join('');

  /* =========================================================
     箱 — 小篆「箱」: 上に竹、下に木（木）と目（目）
     ========================================================= */
  var SOU_SVG = [
    '<g stroke-linecap="round" stroke-linejoin="round">',
    '  <!-- 竹: 二本の竹 -->',
    '  <path d="M 68 76 C 68 56 66 38 62 20" fill="none" stroke="#3a332c" stroke-width="11"/>',
    '  <path d="M 68 76 C 68 56 66 38 62 20" fill="none" stroke="#68a365" stroke-width="5.4"/>',
    '  <path d="M 132 76 C 132 56 134 38 138 20" fill="none" stroke="#3a332c" stroke-width="11"/>',
    '  <path d="M 132 76 C 132 56 134 38 138 20" fill="none" stroke="#68a365" stroke-width="5.4"/>',
    '  <path d="M 62 34 C 46 18 26 18 16 28 C 32 40 50 40 62 36 Z" fill="#68a365" stroke="#3a332c" stroke-width="4.4"/>',
    '  <path d="M 62 38 C 78 24 98 26 106 36 C 92 46 74 46 62 42 Z" fill="#b5dcb0" stroke="#3a332c" stroke-width="4.4"/>',
    '  <path d="M 138 34 C 154 18 174 18 184 28 C 168 40 150 40 138 36 Z" fill="#68a365" stroke="#3a332c" stroke-width="4.4"/>',
    '  <path d="M 138 38 C 122 24 102 26 94 36 C 108 46 126 46 138 42 Z" fill="#b5dcb0" stroke="#3a332c" stroke-width="4.4"/>',
    '  <path d="M 56 52 L 68 52 M 58 64 L 68 64 M 128 52 L 138 52 M 128 64 L 138 64" fill="none" stroke="#fff6e8" stroke-width="3"/>',
    '  <!-- 木: 箱の木わく -->',
    '  <path d="M 56 88 C 54 118 54 150 56 178" fill="none" stroke="#3a332c" stroke-width="13"/>',
    '  <path d="M 56 88 C 54 118 54 150 56 178" fill="none" stroke="#9e6d43" stroke-width="6.6"/>',
    '  <path d="M 56 132 C 44 120 36 106 32 92" fill="none" stroke="#3a332c" stroke-width="11"/>',
    '  <path d="M 56 132 C 44 120 36 106 32 92" fill="none" stroke="#9e6d43" stroke-width="5"/>',
    '  <path d="M 56 124 C 68 112 76 98 80 84" fill="none" stroke="#3a332c" stroke-width="11"/>',
    '  <path d="M 56 124 C 68 112 76 98 80 84" fill="none" stroke="#9e6d43" stroke-width="5"/>',
    '  <path d="M 42 174 L 34 182 M 66 174 L 74 182" fill="none" stroke="#3a332c" stroke-width="4.4"/>',
    '  <!-- 目: 竹を編んだ箱の側面 -->',
    '  <rect x="102" y="94" width="72" height="82" rx="12" fill="#fae39e" stroke="#3a332c" stroke-width="5"/>',
    '  <path d="M 104 122 C 126 118 150 118 172 122 M 104 148 C 126 144 150 144 172 148" fill="none" stroke="#b58524" stroke-width="3.6"/>',
    '  <path d="M 116 104 L 116 166 M 160 104 L 160 166" fill="none" stroke="#d4ab82" stroke-width="3.2"/>',
    '  <rect x="130" y="128" width="18" height="18" rx="4" fill="#e8b84b" stroke="#3a332c" stroke-width="3.4"/>',
    '  ' + sparkle(182, 84, 4.0),
    '  ' + sparkle(22, 120, 3.8),
    '</g>'
  ].join('');

  /* =========================================================
     板 — 楚文字「板」: 左に木、右に厂（がけ）と又（て）で板をはいでいる
     ========================================================= */
  var HAN_SVG = [
    '<g stroke-linecap="round" stroke-linejoin="round">',
    '  <!-- 木: 板にする木 -->',
    '  <path d="M 46 30 C 42 74 42 130 46 178" fill="none" stroke="#3a332c" stroke-width="15"/>',
    '  <path d="M 46 30 C 42 74 42 130 46 178" fill="none" stroke="#9e6d43" stroke-width="8"/>',
    '  <path d="M 44 110 C 32 96 24 76 20 56" fill="none" stroke="#3a332c" stroke-width="12"/>',
    '  <path d="M 44 110 C 32 96 24 76 20 56" fill="none" stroke="#9e6d43" stroke-width="5.6"/>',
    '  <path d="M 46 98 C 60 84 68 66 72 48" fill="none" stroke="#3a332c" stroke-width="12"/>',
    '  <path d="M 46 98 C 60 84 68 66 72 48" fill="none" stroke="#9e6d43" stroke-width="5.6"/>',
    '  <path d="M 20 56 C 14 42 18 28 30 24 C 36 36 34 48 26 58 Z" fill="#68a365" stroke="#3a332c" stroke-width="4"/>',
    '  <path d="M 72 48 C 78 34 74 20 62 16 C 56 28 58 40 66 50 Z" fill="#68a365" stroke="#3a332c" stroke-width="4"/>',
    '  <path d="M 30 172 L 22 180 M 62 172 L 70 180" fill="none" stroke="#3a332c" stroke-width="4.6"/>',
    '  <!-- 反: 厂（板を立てかけた崖） -->',
    '  <path d="M 92 36 C 120 32 156 32 186 36 C 193 38 193 52 181 52 L 118 52 C 108 52 102 62 98 78 L 86 168 C 84 182 66 178 68 164 L 82 74 C 84 58 84 46 92 36 Z" fill="#d4ab82" stroke="#3a332c" stroke-width="5"/>',
    '  <path d="M 100 42 C 128 40 158 40 180 42 M 92 70 C 98 64 106 60 116 58 M 86 102 C 92 96 100 92 110 90" fill="none" stroke="#b58524" stroke-width="3.2"/>',
    '  <!-- 又: 板をはいで削る手 -->',
    '  <path d="M 126 118 C 130 100 146 88 162 92 C 176 96 182 112 178 126 L 172 158 C 170 172 150 174 146 160 L 142 138 C 134 142 124 134 126 118 Z" fill="#f4dec2" stroke="#3a332c" stroke-width="4.8"/>',
    '  <path d="M 140 112 C 148 106 158 106 166 112 M 142 124 C 150 118 160 118 168 124 M 144 136 C 152 132 160 132 168 136" fill="none" stroke="#3a332c" stroke-width="3.2"/>',
    '  <path d="M 174 150 C 184 162 188 170 180 178 C 172 182 164 176 162 168" fill="none" stroke="#3a332c" stroke-width="7"/>',
    '  <path d="M 80 174 C 96 168 112 168 124 174 L 124 180 L 80 180 Z" fill="#fae39e" stroke="#3a332c" stroke-width="3.4"/>',
    '  ' + sparkle(182, 70, 4.0),
    '  ' + sparkle(24, 124, 3.8),
    '</g>'
  ].join('');

  /* =========================================================
     服 — 甲骨文「服」: 左に舟（からだ）、右に手で押さえられたひざまずく人
     ========================================================= */
  var FUKU_SVG = [
    '<g stroke-linecap="round" stroke-linejoin="round">',
    '  <!-- 舟: からだを包む舟のような形 -->',
    '  <path d="M 48 26 C 60 24 70 36 72 48 L 74 146 C 74 162 62 178 48 180 C 34 178 24 162 24 148 L 22 48 C 24 36 36 24 48 26 Z" fill="#d4ab82" stroke="#3a332c" stroke-width="5"/>',
    '  <path d="M 26 68 C 38 62 58 62 70 68 M 24 112 C 38 106 58 106 72 112 M 26 148 C 38 140 56 140 70 148" fill="none" stroke="#9e6d43" stroke-width="3.6"/>',
    '  <path d="M 48 126 L 50 172" fill="none" stroke="#6b4527" stroke-width="3.6"/>',
    '  <path d="M 32 34 C 38 30 46 30 52 32" fill="none" stroke="#fff6e8" stroke-width="3.4"/>',
    '  <!-- 𠬝: ひざまずく人 -->',
    '  <circle cx="122" cy="66" r="14" fill="#f4dec2" stroke="#3a332c" stroke-width="4.8"/>',
    '  <path d="M 110 62 C 108 50 120 46 130 50 C 138 54 138 62 136 68 C 130 58 116 58 112 68 Z" fill="#5a4636" stroke="#3a332c" stroke-width="3.4"/>',
    '  <path d="M 110 82 C 124 78 142 84 150 100 C 158 118 158 140 150 156 C 142 170 118 170 112 156 C 104 138 102 114 104 94 Z" fill="#9fc3e0" stroke="#3a332c" stroke-width="5"/>',
    '  <path d="M 118 104 C 128 100 138 104 142 112 M 116 130 C 128 126 140 130 146 138" fill="none" stroke="#4d7ea8" stroke-width="3.2"/>',
    '  <path d="M 108 158 C 96 166 92 176 102 182 C 114 186 130 180 138 172 C 144 166 140 158 132 158 Z" fill="#f4dec2" stroke="#3a332c" stroke-width="4.6"/>',
    '  <!-- 手: 背中にそえる大きな手 -->',
    '  <path d="M 190 92 C 174 88 158 94 148 104 C 140 112 142 128 154 132 C 166 136 176 128 178 116 C 182 122 190 122 192 112 Z" fill="#f4dec2" stroke="#3a332c" stroke-width="4.6"/>',
    '  <path d="M 154 104 C 160 100 168 100 174 104 M 154 116 C 160 112 168 112 174 116" fill="none" stroke="#3a332c" stroke-width="3"/>',
    '  <path d="M 118 88 C 126 94 134 98 144 102" fill="none" stroke="#fff6e8" stroke-width="3.2"/>',
    '  ' + sparkle(88, 58, 4.0),
    '  ' + sparkle(172, 160, 4.0),
    '</g>'
  ].join('');

  /* =========================================================
     福 — 甲骨文「福」: 左に祭壇（礻）、右に酒つぼ（畐）
     ========================================================= */
  var FUKU2_SVG = [
    '<g stroke-linecap="round" stroke-linejoin="round">',
    '  <!-- 礻: お供えの祭壇 -->',
    '  <path d="M 32 36 C 46 32 64 32 78 36" fill="none" stroke="#3a332c" stroke-width="10"/>',
    '  <path d="M 32 36 C 46 32 64 32 78 36" fill="none" stroke="#d4ab82" stroke-width="4.6"/>',
    '  <path d="M 55 40 L 55 172" fill="none" stroke="#3a332c" stroke-width="10"/>',
    '  <path d="M 55 40 L 55 172" fill="none" stroke="#9e6d43" stroke-width="4.6"/>',
    '  <path d="M 28 78 C 38 84 44 96 44 108 M 82 78 C 72 84 66 96 66 108" fill="none" stroke="#3a332c" stroke-width="9"/>',
    '  <path d="M 28 78 C 38 84 44 96 44 108 M 82 78 C 72 84 66 96 66 108" fill="none" stroke="#d4ab82" stroke-width="4"/>',
    '  <path d="M 30 174 C 44 168 66 168 80 174" fill="none" stroke="#3a332c" stroke-width="9"/>',
    '  <path d="M 30 174 C 44 168 66 168 80 174" fill="none" stroke="#e8b84b" stroke-width="4"/>',
    '  <path d="M 42 36 C 46 24 64 24 68 36 C 60 42 50 42 42 36 Z" fill="#fae39e" stroke="#3a332c" stroke-width="3.8"/>',
    '  <!-- 畐: ふくらんだ酒つぼ -->',
    '  <path d="M 100 40 C 124 34 158 34 182 40" fill="none" stroke="#3a332c" stroke-width="10"/>',
    '  <path d="M 100 40 C 124 34 158 34 182 40" fill="none" stroke="#e8b84b" stroke-width="4.6"/>',
    '  <rect x="120" y="52" width="44" height="26" rx="6" fill="#f4dec2" stroke="#3a332c" stroke-width="4.6"/>',
    '  <path d="M 100 88 C 100 80 110 76 124 76 L 160 76 C 174 76 184 80 184 88 L 188 152 C 188 172 166 182 142 182 C 118 182 96 172 96 152 Z" fill="#e8b84b" stroke="#3a332c" stroke-width="5"/>',
    '  <path d="M 116 118 C 130 112 154 112 168 118 M 114 148 C 130 154 154 154 170 148 M 142 98 L 142 174" fill="none" stroke="#b58524" stroke-width="3.8"/>',
    '  <path d="M 110 96 C 118 86 134 82 148 84" fill="none" stroke="#fff6e8" stroke-width="3.6"/>',
    '  <path d="M 120 70 C 130 66 154 66 164 70" fill="none" stroke="#b58524" stroke-width="3"/>',
    '  ' + sparkle(174, 62, 4.2),
    '  ' + sparkle(24, 118, 4.0),
    '</g>'
  ].join('');

  /* =========================================================
     安 — 甲骨文「安」: 屋根（宀）の下で、女がひざまずいてくつろぐ
     ========================================================= */
  var AN_SVG = [
    '<g stroke-linecap="round" stroke-linejoin="round">',
    '  <!-- 宀: 大きくかぶさる屋根 -->',
    '  <path d="M 100 10 C 108 16 112 24 112 32" fill="none" stroke="#3a332c" stroke-width="5"/>',
    '  <path d="M 18 66 C 34 36 76 22 100 22 C 126 22 164 38 182 66 C 188 76 176 84 164 78 C 140 62 118 56 100 56 C 82 56 58 62 34 78 C 22 84 12 76 18 66 Z" fill="#9e6d43" stroke="#3a332c" stroke-width="5.2"/>',
    '  <path d="M 42 62 C 62 44 84 36 100 36 C 118 36 140 44 158 62" fill="none" stroke="#d4ab82" stroke-width="4"/>',
    '  <path d="M 30 68 C 50 50 74 42 98 42" fill="none" stroke="#6b4527" stroke-width="3.2"/>',
    '  <!-- 女: ひざまずいてくつろぐ人 -->',
    '  <circle cx="100" cy="92" r="16" fill="#f4dec2" stroke="#3a332c" stroke-width="5"/>',
    '  <path d="M 84 88 C 84 74 96 68 106 72 C 116 76 116 86 114 92 C 106 82 94 84 90 92 C 88 96 84 94 84 88 Z" fill="#5a4636" stroke="#3a332c" stroke-width="3.6"/>',
    '  <path d="M 90 94 C 94 92 98 92 102 94 M 106 94 C 110 92 114 92 116 94" fill="none" stroke="#3a332c" stroke-width="3"/>',
    '  <path d="M 96 104 C 100 106 104 106 108 104" fill="none" stroke="#3a332c" stroke-width="2.8"/>',
    '  <path d="M 76 110 C 88 102 112 102 122 110 C 134 120 142 142 148 166 L 60 166 C 64 142 68 120 76 110 Z" fill="#e88c8c" stroke="#3a332c" stroke-width="5.2"/>',
    '  <path d="M 92 114 C 88 128 88 148 92 164 M 110 114 C 114 128 114 148 110 164" fill="none" stroke="#c45c5c" stroke-width="3.4"/>',
    '  <path d="M 60 162 C 70 152 90 148 110 152 C 128 148 142 158 148 170 C 154 182 142 188 130 184 C 112 178 88 178 72 184 C 58 188 52 172 60 162 Z" fill="#fad0d0" stroke="#3a332c" stroke-width="4.8"/>',
    '  <path d="M 30 158 C 42 136 56 122 72 114 M 170 158 C 158 136 144 122 128 114" fill="none" stroke="#f8b195" stroke-width="6"/>',
    '  ' + sparkle(34, 100, 4.4),
    '  ' + sparkle(170, 122, 4.2),
    '</g>'
  ].join('');

  /* =========================================================
     屋 — 小篆「屋」: 傾いた屋根（尸）の下に、矢じりの至（至る）
     ========================================================= */
  var OYA_SVG = [
    '<g stroke-linecap="round" stroke-linejoin="round">',
    '  <!-- 尸: ななめに傾いた切妻屋根 -->',
    '  <path d="M 168 24 C 180 26 182 40 172 44 L 68 44 C 62 44 58 50 58 58 L 58 76 C 58 86 42 86 42 76 L 42 46 C 42 34 52 24 66 24 Z" fill="#9e6d43" stroke="#3a332c" stroke-width="5.2"/>',
    '  <path d="M 60 34 C 94 30 136 30 168 34" fill="none" stroke="#d4ab82" stroke-width="3.6"/>',
    '  <path d="M 48 54 L 48 70" fill="none" stroke="#6b4527" stroke-width="3.2"/>',
    '  <!-- 至: 屋根に落ちてくる矢じりと地面 -->',
    '  <path d="M 80 76 C 106 72 140 72 166 76" fill="none" stroke="#3a332c" stroke-width="4.6"/>',
    '  <path d="M 126 80 L 126 132" fill="none" stroke="#3a332c" stroke-width="9"/>',
    '  <path d="M 126 80 L 126 132" fill="none" stroke="#e8b84b" stroke-width="4"/>',
    '  <path d="M 100 108 C 108 118 118 126 126 132 C 134 126 144 118 152 108" fill="none" stroke="#3a332c" stroke-width="9"/>',
    '  <path d="M 100 108 C 108 118 118 126 126 132 C 134 126 144 118 152 108" fill="none" stroke="#e8b84b" stroke-width="4"/>',
    '  <path d="M 80 164 C 106 158 148 158 172 164" fill="none" stroke="#3a332c" stroke-width="6"/>',
    '  <path d="M 126 134 L 126 162" fill="none" stroke="#3a332c" stroke-width="5"/>',
    '  <path d="M 94 164 L 92 182 C 92 188 108 188 108 182 L 106 164 M 148 164 L 150 180 C 150 186 166 186 166 180 L 164 164" fill="#fae39e" stroke="#3a332c" stroke-width="4"/>',
    '  <path d="M 42 182 C 66 176 112 176 156 180" fill="none" stroke="#b5dcb0" stroke-width="5"/>',
    '  ' + sparkle(70, 96, 4.2),
    '  ' + sparkle(170, 112, 4.0),
    '</g>'
  ].join('');

  /* =========================================================
     宮 — 甲骨文「宮」: 屋根（宀）の下に、部屋が二つ連なる（吕）
     ========================================================= */
  var KYUU_SVG = [
    '<g stroke-linecap="round" stroke-linejoin="round">',
    '  <!-- 宀: 宮殿の大きな屋根 -->',
    '  <path d="M 100 10 C 108 16 112 24 112 32" fill="none" stroke="#3a332c" stroke-width="5"/>',
    '  <path d="M 16 66 C 32 34 76 20 100 20 C 126 20 166 36 184 66 C 190 76 178 84 166 78 C 142 60 118 54 100 54 C 82 54 58 60 34 78 C 22 84 10 76 16 66 Z" fill="#9e6d43" stroke="#3a332c" stroke-width="5.2"/>',
    '  <path d="M 42 60 C 62 42 84 34 100 34 C 118 34 140 42 158 60" fill="none" stroke="#d4ab82" stroke-width="4"/>',
    '  <!-- 上の部屋 -->',
    '  <rect x="76" y="72" width="50" height="38" rx="6" fill="#fae39e" stroke="#3a332c" stroke-width="5"/>',
    '  <path d="M 88 82 L 114 82 M 88 94 L 114 94" fill="none" stroke="#b58524" stroke-width="3"/>',
    '  <!-- 下の部屋（入り口つき） -->',
    '  <rect x="60" y="118" width="80" height="60" rx="8" fill="#fae39e" stroke="#3a332c" stroke-width="5"/>',
    '  <path d="M 88 178 L 88 148 C 88 138 112 138 112 148 L 112 178" fill="#9e6d43" stroke="#3a332c" stroke-width="4.8"/>',
    '  <path d="M 72 132 L 82 132 M 118 132 L 128 132" fill="none" stroke="#b58524" stroke-width="3.4"/>',
    '  <path d="M 100 148 C 104 148 106 150 106 154 C 106 158 104 160 100 160 C 96 160 94 158 94 154 C 94 150 96 148 100 148 Z" fill="#e8b84b" stroke="#3a332c" stroke-width="2.8"/>',
    '  <!-- 灯り -->',
    '  <path d="M 34 150 C 30 138 34 126 42 122 C 44 134 42 144 38 152 Z" fill="#e8b84b" stroke="#3a332c" stroke-width="3.6"/>',
    '  <path d="M 166 150 C 170 138 166 126 158 122 C 156 134 158 144 162 152 Z" fill="#e8b84b" stroke="#3a332c" stroke-width="3.6"/>',
    '  ' + sparkle(32, 96, 4.2),
    '  ' + sparkle(170, 100, 4.2),
    '</g>'
  ].join('');

  /* =========================================================
     具 — 甲骨文「具」: 宝の器（貝）を二本の手（八）でささげ持つ
     ========================================================= */
  var GU_SVG = [
    '<g stroke-linecap="round" stroke-linejoin="round">',
    '  <!-- 器（貝）: 両耳のついた宝物の器（鼎） -->',
    '  <path d="M 72 34 C 66 20 76 12 86 16 C 92 18 94 26 92 34 M 128 34 C 134 20 124 12 114 16 C 108 18 106 26 108 34" fill="none" stroke="#3a332c" stroke-width="5"/>',
    '  <path d="M 58 34 C 74 28 126 28 142 34 C 148 38 148 46 140 46 L 60 46 C 52 46 52 38 58 34 Z" fill="#fae39e" stroke="#3a332c" stroke-width="4.8"/>',
    '  <path d="M 62 46 C 58 74 68 96 100 106 C 132 96 142 74 138 46 Z" fill="#e8b84b" stroke="#3a332c" stroke-width="5"/>',
    '  <path d="M 66 68 C 82 64 118 64 134 68 M 100 46 L 100 102 M 72 52 C 70 66 72 82 78 94 M 128 52 C 130 66 128 82 122 94" fill="none" stroke="#b58524" stroke-width="3.4"/>',
    '  <path d="M 76 102 L 70 128 C 68 138 86 142 90 132 L 94 106 Z" fill="#b58524" stroke="#3a332c" stroke-width="4.4"/>',
    '  <path d="M 124 102 L 130 128 C 132 138 114 142 110 132 L 106 106 Z" fill="#b58524" stroke="#3a332c" stroke-width="4.4"/>',
    '  <path d="M 100 106 L 96 132 C 94 142 106 142 104 132 Z" fill="#b58524" stroke="#3a332c" stroke-width="4.4"/>',
    '  <path d="M 78 58 C 84 52 94 50 102 50" fill="none" stroke="#fff6e8" stroke-width="3.6"/>',
    '  <!-- 八: 両手でささげ持つ -->',
    '  <path d="M 20 174 C 22 156 34 144 50 144 C 64 144 78 152 82 164 C 86 176 76 186 64 184 C 54 182 48 172 40 174 C 34 176 30 184 22 184 Z" fill="#f4dec2" stroke="#3a332c" stroke-width="4.8"/>',
    '  <path d="M 32 158 C 36 152 44 150 50 150 M 108 146 C 116 144 126 146 134 150" fill="none" stroke="#3a332c" stroke-width="3.2"/>',
    '  <path d="M 180 174 C 178 156 166 144 150 144 C 136 144 122 152 118 164 C 114 176 124 186 136 184 C 146 182 152 172 160 174 C 166 176 170 184 178 184 Z" fill="#f4dec2" stroke="#3a332c" stroke-width="4.8"/>',
    '  <path d="M 168 160 C 164 154 156 152 150 152" fill="none" stroke="#3a332c" stroke-width="3.2"/>',
    '  ' + sparkle(26, 104, 4.2),
    '  ' + sparkle(176, 104, 4.2),
    '</g>'
  ].join('');

  /* =========================================================
     庫 — 小篆「庫」: 屋根（广）の下に車をしまってある蔵
     ========================================================= */
  var KO2_SVG = [
    '<g stroke-linecap="round" stroke-linejoin="round">',
    '  <!-- 广: 大きくせり出した蔵の屋根 -->',
    '  <path d="M 132 12 C 138 16 140 22 140 26" fill="none" stroke="#3a332c" stroke-width="4.6"/>',
    '  <path d="M 42 28 C 80 22 144 22 186 28 C 191 30 191 42 181 42 L 60 42 C 52 42 48 48 48 58 L 48 176 C 48 188 28 188 28 176 L 28 56 C 28 40 32 30 42 28 Z" fill="#9e6d43" stroke="#3a332c" stroke-width="5"/>',
    '  <path d="M 50 36 C 86 32 140 32 178 36" fill="none" stroke="#d4ab82" stroke-width="3.6"/>',
    '  <!-- 車: 車の箱と二つの車輪 -->',
    '  <path d="M 66 88 C 90 84 132 84 156 88" fill="none" stroke="#3a332c" stroke-width="5"/>',
    '  <rect x="78" y="98" width="66" height="38" rx="7" fill="#fae39e" stroke="#3a332c" stroke-width="4.8"/>',
    '  <path d="M 111 88 L 111 146 M 84 116 C 96 114 126 114 138 116" fill="none" stroke="#b58524" stroke-width="3.4"/>',
    '  <path d="M 54 146 C 82 140 142 140 172 146" fill="none" stroke="#3a332c" stroke-width="7"/>',
    '  <circle cx="66" cy="160" r="19" fill="#f4dec2" stroke="#3a332c" stroke-width="5"/>',
    '  <circle cx="66" cy="160" r="8" fill="#e8b84b" stroke="#3a332c" stroke-width="3.6"/>',
    '  <path d="M 66 144 L 66 176 M 50 160 L 82 160 M 55 149 L 77 171 M 77 149 L 55 171" fill="none" stroke="#9e6d43" stroke-width="2.8"/>',
    '  <circle cx="152" cy="160" r="19" fill="#f4dec2" stroke="#3a332c" stroke-width="5"/>',
    '  <circle cx="152" cy="160" r="8" fill="#e8b84b" stroke="#3a332c" stroke-width="3.6"/>',
    '  <path d="M 152 144 L 152 176 M 136 160 L 168 160 M 141 149 L 163 171 M 163 149 L 141 171" fill="none" stroke="#9e6d43" stroke-width="2.8"/>',
    '  <path d="M 88 100 L 88 134 M 134 100 L 134 134" fill="none" stroke="#9e6d43" stroke-width="3"/>',
    '  ' + sparkle(180, 70, 4.2),
    '  ' + sparkle(22, 110, 3.8),
    '</g>'
  ].join('');

  /* =========================================================
     酒 — 小篆「酒」: 左に水（氵）、右に酒つぼ（酉）
     ========================================================= */
  var SAKE_SVG = [
    '<g stroke-linecap="round" stroke-linejoin="round">',
    '  <!-- 氵: 三つの水しぶき -->',
    '  <path d="M 46 40 C 38 52 24 58 20 74 C 18 86 34 90 42 80 C 50 70 54 56 52 40 Z" fill="#5fa8cc" stroke="#3a332c" stroke-width="4.6"/>',
    '  <path d="M 48 92 C 34 100 18 110 16 128 C 16 142 36 144 46 132 C 56 120 58 106 54 94 Z" fill="#5fa8cc" stroke="#3a332c" stroke-width="4.6"/>',
    '  <path d="M 46 142 C 34 150 22 158 20 170 C 20 182 42 184 50 172 C 58 162 58 152 54 144 Z" fill="#5fa8cc" stroke="#3a332c" stroke-width="4.6"/>',
    '  <path d="M 32 70 C 36 64 42 60 46 60 M 26 126 C 30 116 38 110 44 108 M 30 170 C 34 162 40 156 46 154" fill="none" stroke="#bce2f2" stroke-width="3.2"/>',
    '  <!-- 酉: ふたのついた酒つぼ -->',
    '  <path d="M 116 34 C 110 24 116 14 130 14 C 144 14 150 24 144 34" fill="none" stroke="#3a332c" stroke-width="5"/>',
    '  <path d="M 96 58 C 86 60 82 50 90 44 C 100 40 110 40 118 44 Z" fill="#d4ab82" stroke="#3a332c" stroke-width="4.4"/>',
    '  <path d="M 172 58 C 182 60 186 50 178 44 C 168 40 158 40 150 44 Z" fill="#d4ab82" stroke="#3a332c" stroke-width="4.4"/>',
    '  <path d="M 102 42 C 112 36 156 36 166 42 L 170 74 C 186 90 190 122 184 148 C 176 172 152 184 134 184 C 116 184 92 172 84 148 C 78 122 82 90 98 74 Z" fill="#e8b84b" stroke="#3a332c" stroke-width="5"/>',
    '  <path d="M 100 50 C 118 46 150 46 168 50" fill="none" stroke="#b58524" stroke-width="3.6"/>',
    '  <path d="M 100 102 C 118 96 150 96 168 102 M 98 134 C 118 128 152 128 170 134 M 134 84 L 134 172" fill="none" stroke="#9e6d43" stroke-width="3.8"/>',
    '  <path d="M 104 118 C 110 108 120 102 130 102" fill="none" stroke="#fff6e8" stroke-width="3.6"/>',
    '  <path d="M 168 106 C 174 116 176 126 174 136" fill="none" stroke="#b58524" stroke-width="3"/>',
    '  ' + sparkle(178, 66, 4.2),
    '  ' + sparkle(70, 130, 4.0),
    '</g>'
  ].join('');

  /* =========================================================
     宿 — 甲骨文「宿」: 屋根（宀）の下で、人がむしろの上に横たわって休む
     ========================================================= */
  var SHUKU_SVG = [
    '<g stroke-linecap="round" stroke-linejoin="round">',
    '  <!-- 宀: ねむる家の屋根 -->',
    '  <path d="M 100 10 C 108 16 112 24 112 32" fill="none" stroke="#3a332c" stroke-width="5"/>',
    '  <path d="M 16 64 C 32 34 76 20 100 20 C 126 20 164 36 184 64 C 190 74 178 82 166 76 C 142 60 118 54 100 54 C 82 54 58 60 34 76 C 22 82 10 74 16 64 Z" fill="#9e6d43" stroke="#3a332c" stroke-width="5.2"/>',
    '  <path d="M 42 58 C 62 42 84 34 100 34 C 118 34 140 42 158 58" fill="none" stroke="#d4ab82" stroke-width="4"/>',
    '  <!-- むしろ（百） -->',
    '  <rect x="40" y="132" width="128" height="34" rx="10" fill="#f0c766" stroke="#3a332c" stroke-width="5"/>',
    '  <path d="M 52 132 L 64 166 M 76 132 L 88 166 M 100 132 L 112 166 M 124 132 L 136 166 M 148 132 L 160 166" fill="none" stroke="#b58524" stroke-width="3.2"/>',
    '  <!-- 亻: まくらに頭をのせて横になる人 -->',
    '  <path d="M 82 118 C 104 104 140 104 158 120 C 170 132 168 142 152 142 L 86 142 C 74 142 72 128 82 118 Z" fill="#9fc3e0" stroke="#3a332c" stroke-width="5"/>',
    '  <path d="M 96 116 C 108 110 122 110 132 114 M 148 126 C 156 130 160 136 158 142" fill="none" stroke="#4d7ea8" stroke-width="3.2"/>',
    '  <path d="M 48 134 C 50 126 58 120 68 122 C 74 124 76 132 72 136 Z" fill="#fad0d0" stroke="#3a332c" stroke-width="4"/>',
    '  <circle cx="64" cy="116" r="17" fill="#f4dec2" stroke="#3a332c" stroke-width="5"/>',
    '  <path d="M 51 114 C 51 100 64 94 76 98 C 84 102 84 112 82 118 C 76 106 60 106 56 118 Z" fill="#5a4636" stroke="#3a332c" stroke-width="3.6"/>',
    '  <path d="M 58 120 C 62 122 68 122 72 120" fill="none" stroke="#3a332c" stroke-width="3"/>',
    '  <path d="M 64 126 C 68 128 72 126 74 124" fill="none" stroke="#3a332c" stroke-width="2.6"/>',
    '  <!-- 夜のしるし -->',
    '  <path d="M 170 92 C 176 86 184 86 188 92 C 184 100 174 100 170 92 Z" fill="#fae39e" stroke="#3a332c" stroke-width="3.2"/>',
    '  ' + sparkle(36, 92, 4.2),
    '  ' + sparkle(160, 82, 3.8),
    '</g>'
  ].join('');

  /* =========================================================
     所 — 金文「所」: 左にとびら（戶）、右に斧（斤）
     ========================================================= */
  var SHO_SVG = [
    '<g stroke-linecap="round" stroke-linejoin="round">',
    '  <!-- 戶: かたむいた板戸 -->',
    '  <path d="M 32 34 L 86 34 C 94 34 98 42 98 50 L 88 170 C 86 182 66 182 64 170 L 70 60 L 32 60 C 22 60 22 34 32 34 Z" fill="#d4ab82" stroke="#3a332c" stroke-width="5"/>',
    '  <path d="M 46 46 L 78 46 L 74 160" fill="none" stroke="#b58524" stroke-width="3.4"/>',
    '  <path d="M 36 92 L 68 92 M 34 124 L 66 124" fill="none" stroke="#9e6d43" stroke-width="3.2"/>',
    '  <circle cx="64" cy="108" r="7" fill="#e8b84b" stroke="#3a332c" stroke-width="3.4"/>',
    '  <!-- 斤: 木を切る斧 -->',
    '  <path d="M 116 30 C 140 22 168 26 188 38 C 180 58 160 68 138 64 C 128 62 120 56 116 50 Z" fill="#cbd4db" stroke="#3a332c" stroke-width="5"/>',
    '  <path d="M 130 42 C 148 36 166 38 180 44" fill="none" stroke="#fff6e8" stroke-width="3.4"/>',
    '  <path d="M 152 64 C 154 98 154 138 154 172 C 154 184 130 184 130 172 C 130 138 130 100 128 64 Z" fill="#9e6d43" stroke="#3a332c" stroke-width="4.8"/>',
    '  <path d="M 136 76 C 140 110 140 144 138 170" fill="none" stroke="#6b4527" stroke-width="3.2"/>',
    '  <path d="M 106 168 C 92 172 80 178 74 186" fill="none" stroke="#b58524" stroke-width="4"/>',
    '  <path d="M 42 168 C 34 174 28 180 26 188" fill="none" stroke="#b58524" stroke-width="4"/>',
    '  <path d="M 164 176 C 172 178 178 180 184 184" fill="none" stroke="#b58524" stroke-width="4"/>',
    '  ' + sparkle(170, 80, 4.2),
    '  ' + sparkle(26, 104, 3.8),
    '</g>'
  ].join('');

  /* =========================================================
     皿 — 甲骨文「皿」: 食べ物を盛る、浅くて平らな器
     ========================================================= */
  var SARA_SVG = [
    '<g stroke-linecap="round" stroke-linejoin="round">',
    '  <!-- 器のふち（左右に立ち上がる耳） -->',
    '  <path d="M 26 76 C 22 62 40 56 46 68 L 48 100 C 52 126 74 140 100 140 C 126 140 148 126 152 100 L 154 68 C 160 56 178 62 174 76 L 170 108 C 164 148 136 172 100 172 C 64 172 36 148 30 108 Z" fill="#fdfaf3" stroke="#3a332c" stroke-width="5.2"/>',
    '  <!-- 器の内側の立て筋 -->',
    '  <path d="M 66 104 C 70 124 84 136 100 138 M 134 104 C 130 124 116 136 100 138 M 86 94 C 88 112 94 124 100 128 M 114 94 C 112 112 106 124 100 128" fill="none" stroke="#8e9aa3" stroke-width="3.4"/>',
    '  <!-- 三本足 -->',
    '  <path d="M 46 164 L 42 180 C 40 188 60 188 62 180 L 64 168 Z" fill="#8e9aa3" stroke="#3a332c" stroke-width="4.4"/>',
    '  <path d="M 154 164 L 158 180 C 160 188 140 188 138 180 L 136 168 Z" fill="#8e9aa3" stroke="#3a332c" stroke-width="4.4"/>',
    '  <path d="M 94 170 L 92 184 C 92 190 108 190 108 184 L 106 170 Z" fill="#8e9aa3" stroke="#3a332c" stroke-width="4.4"/>',
    '  <!-- ごはんのもりあがりと湯気 -->',
    '  <path d="M 62 78 C 70 58 130 58 138 78 C 130 86 70 86 62 78 Z" fill="#fff6e8" stroke="#3a332c" stroke-width="4.6"/>',
    '  <path d="M 78 64 C 86 58 96 56 104 58 M 108 64 C 114 60 122 60 128 64" fill="none" stroke="#d4ab82" stroke-width="3.2"/>',
    '  <path d="M 84 46 C 80 38 82 30 88 26 M 100 44 C 96 34 98 26 104 22 M 116 46 C 112 38 114 30 120 26" fill="none" stroke="#f8b195" stroke-width="4"/>',
    '  <path d="M 44 112 C 48 130 60 144 76 154" fill="none" stroke="#fff6e8" stroke-width="3.6"/>',
    '  ' + sparkle(24, 92, 4.0),
    '  ' + sparkle(176, 92, 4.0),
    '</g>'
  ].join('');

  /* =========================================================
     豆 — 甲骨文「豆」: 食べ物を盛る、蓋つきで脚の高い器
     ========================================================= */
  var MAME_SVG = [
    '<g stroke-linecap="round" stroke-linejoin="round">',
    '  <!-- 蓋（ふた） -->',
    '  <path d="M 40 36 C 66 26 134 26 160 36 C 166 40 162 48 152 46 L 48 46 C 38 48 34 40 40 36 Z" fill="#e8b84b" stroke="#3a332c" stroke-width="5"/>',
    '  <path d="M 88 28 C 92 18 108 18 112 28 C 108 34 92 34 88 28 Z" fill="#fae39e" stroke="#3a332c" stroke-width="4.4"/>',
    '  <!-- 碗（うつわ） -->',
    '  <path d="M 48 52 C 52 86 72 104 100 104 C 128 104 148 86 152 52 Z" fill="#d4ab82" stroke="#3a332c" stroke-width="5.2"/>',
    '  <path d="M 62 62 C 68 78 82 88 100 90" fill="none" stroke="#fff6e8" stroke-width="3.6"/>',
    '  <path d="M 60 84 C 74 96 126 96 140 84" fill="none" stroke="#9e6d43" stroke-width="3.2"/>',
    '  <path d="M 50 58 C 66 52 134 52 150 58" fill="none" stroke="#b58524" stroke-width="3.4"/>',
    '  <!-- 脚（あし） -->',
    '  <path d="M 86 104 L 82 154 L 118 154 L 114 104 Z" fill="#b58524" stroke="#3a332c" stroke-width="4.8"/>',
    '  <path d="M 70 158 C 70 148 130 148 130 158 L 138 172 C 140 182 60 182 62 172 Z" fill="#9e6d43" stroke="#3a332c" stroke-width="5"/>',
    '  <path d="M 78 164 C 92 160 108 160 122 164" fill="none" stroke="#6b4527" stroke-width="3.2"/>',
    '  <path d="M 92 114 L 90 144 M 108 114 L 110 144" fill="none" stroke="#9e6d43" stroke-width="2.8"/>',
    '  <!-- そばに転がる豆 -->',
    '  <ellipse cx="34" cy="176" rx="10" ry="7" fill="#fae39e" stroke="#3a332c" stroke-width="3.4"/>',
    '  <ellipse cx="166" cy="176" rx="10" ry="7" fill="#fae39e" stroke="#3a332c" stroke-width="3.4"/>',
    '  ' + sparkle(24, 60, 4.0),
    '  ' + sparkle(176, 64, 4.0),
    '</g>'
  ].join('');

  /* =========================================================
     皮 — 金文「皮」: 動物の皮を手で引っぱってはぎ取る
     ========================================================= */
  var KAWA_SVG = [
    '<g stroke-linecap="round" stroke-linejoin="round">',
    '  <!-- 二つの耳 -->',
    '  <path d="M 74 30 C 64 20 64 10 72 6 C 82 8 90 18 92 28 Z" fill="#d4ab82" stroke="#3a332c" stroke-width="4.2"/>',
    '  <path d="M 126 30 C 136 20 136 10 128 6 C 118 8 110 18 108 28 Z" fill="#d4ab82" stroke="#3a332c" stroke-width="4.2"/>',
    '  <!-- はぎとった動物の皮 -->',
    '  <path d="M 100 26 C 84 18 68 20 58 32 C 50 42 54 56 62 64 C 46 68 32 80 30 94 C 28 106 40 114 52 112 C 60 110 68 104 74 100 L 76 146 C 76 162 86 176 100 176 C 114 176 124 162 124 146 L 126 100 C 132 104 140 110 148 112 C 160 114 172 106 170 94 C 168 80 154 68 138 64 C 146 56 150 42 142 32 C 132 20 116 18 100 26 Z" fill="#d4ab82" stroke="#3a332c" stroke-width="5"/>',
    '  <path d="M 88 56 C 94 52 106 52 112 56 M 78 90 C 86 84 114 84 122 90 M 84 126 C 90 132 110 132 116 126 M 90 152 C 96 156 104 156 110 152" fill="none" stroke="#b58524" stroke-width="3.4"/>',
    '  <path d="M 100 70 C 92 78 92 88 100 94 C 108 88 108 78 100 70 Z" fill="#fae39e" stroke="#3a332c" stroke-width="3"/>',
    '  <!-- 皮を引っぱる手 -->',
    '  <path d="M 186 68 C 172 60 156 60 146 68 C 138 74 138 88 148 92 C 158 96 170 92 174 84 C 178 90 186 88 188 80 Z" fill="#f4dec2" stroke="#3a332c" stroke-width="4.6"/>',
    '  <path d="M 152 70 C 158 66 166 66 172 70 M 150 80 C 156 76 164 76 170 80" fill="none" stroke="#3a332c" stroke-width="3"/>',
    '  <path d="M 178 92 C 186 104 188 116 180 124 C 172 126 164 120 162 112" fill="none" stroke="#3a332c" stroke-width="6"/>',
    '  <path d="M 30 176 C 52 168 78 168 96 174 C 78 184 48 184 30 176 Z" fill="#68a365" stroke="#3a332c" stroke-width="4.2"/>',
    '  ' + sparkle(24, 56, 4.2),
    '  ' + sparkle(176, 146, 4.0),
    '</g>'
  ].join('');

  window.APP17_V2_ITEMS.push(
    /* 院（形声: 阝＋完） */
    {
      char: '院',
      mode: 'phono',
      components: [
        { glyph: '阝', label: 'こざとへん（阝）' },
        { glyph: '完', label: 'イン（音）' }
      ],
      illustrationSvg: '<g data-origin-fit="1" transform="translate(18.3518 15.0744) scale(0.78 0.888)">' + IN_SVG + '</g>'},
    /* 荷（形声: 艹＋何） */
    {
      char: '荷',
      mode: 'phono',
      components: [
        { glyph: '艹', label: 'くさかんむり（艹）' },
        { glyph: '何', label: 'カ（音）' }
      ],
      illustrationSvg: '<g data-origin-fit="1" transform="translate(22.015 11.8521) scale(0.78 0.8989)">' + KA_SVG + '</g>'},
    /* 階（形声: 阝＋皆） */
    {
      char: '階',
      mode: 'phono',
      components: [
        { glyph: '阝', label: 'こざとへん（阝）' },
        { glyph: '皆', label: 'カイ（音）' }
      ],
      illustrationSvg: KAI_SVG
    },
    /* 館（形声: 飠＋官） */
    {
      char: '館',
      mode: 'phono',
      components: [
        { glyph: '飠', label: 'しょくへん（飠）' },
        { glyph: '官', label: 'カン（音）' }
      ],
      illustrationSvg: '<g data-origin-fit="1" transform="translate(20.6138 19.8361) scale(0.78 0.8507)">' + KAN_SVG + '</g>'},
    /* 橋（形声: 木＋喬） */
    {
      char: '橋',
      mode: 'phono',
      components: [
        { glyph: '木', label: 'きへん（木）' },
        { glyph: '喬', label: 'キョウ（音）' }
      ],
      illustrationSvg: '<g data-origin-fit="1" transform="translate(14.3138 7.1233) scale(0.8016 0.9459)">' + KYO_SVG + '</g>'},
    /* 港（形声: 氵＋巷） */
    {
      char: '港',
      mode: 'phono',
      components: [
        { glyph: '氵', label: 'さんずい（氵）' },
        { glyph: '巷', label: 'コウ（音）' }
      ],
      illustrationSvg: KO_SVG
    },
    /* 柱（形声: 木＋主） */
    {
      char: '柱',
      mode: 'phono',
      components: [
        { glyph: '木', label: 'きへん（木）' },
        { glyph: '主', label: 'チュウ（音）' }
      ],
      illustrationSvg: CHUU_SVG
    },
    /* 帳（形声: 巾＋長） */
    {
      char: '帳',
      mode: 'phono',
      components: [
        { glyph: '巾', label: 'はばへん（巾）' },
        { glyph: '長', label: 'チョウ（音）' }
      ],
      illustrationSvg: '<g data-origin-fit="1" transform="translate(5.7893 -7.6534) scale(0.8805 1.039)">' + CHOU_SVG + '</g>'},
    /* 庭（形声: 广＋廷） */
    {
      char: '庭',
      mode: 'phono',
      components: [
        { glyph: '广', label: 'まだれ（广）' },
        { glyph: '廷', label: 'テイ（音）' }
      ],
      illustrationSvg: TEI_SVG
    },
    /* 笛（形声: 竹＋由） */
    {
      char: '笛',
      mode: 'phono',
      components: [
        { glyph: '竹', label: 'たけかんむり（竹）' },
        { glyph: '由', label: 'テキ（音）' }
      ],
      illustrationSvg: TEKI_SVG
    },
    /* 箱（形声: 竹＋相） */
    {
      char: '箱',
      mode: 'phono',
      components: [
        { glyph: '竹', label: 'たけかんむり（竹）' },
        { glyph: '相', label: 'ソウ（音）' }
      ],
      illustrationSvg: SOU_SVG
    },
    /* 板（形声: 木＋反） */
    {
      char: '板',
      mode: 'phono',
      components: [
        { glyph: '木', label: 'きへん（木）' },
        { glyph: '反', label: 'ハン（音）' }
      ],
      illustrationSvg: HAN_SVG
    },
    /* 服（形声: 舟＋𠬝） */
    {
      char: '服',
      mode: 'phono',
      components: [
        { glyph: '舟', label: 'ふねへん（舟）' },
        { glyph: '𠬝', label: 'フク（音）' }
      ],
      illustrationSvg: FUKU_SVG
    },
    /* 福（形声: 礻＋畐） */
    {
      char: '福',
      mode: 'phono',
      components: [
        { glyph: '礻', label: 'しめすへん（礻）' },
        { glyph: '畐', label: 'フク（音）' }
      ],
      illustrationSvg: FUKU2_SVG
    },
    /* 安（会意: 宀＋女） */
    {
      char: '安',
      mode: 'ideograph',
      components: [
        { glyph: '宀', label: '屋根（宀）' },
        { glyph: '女', label: 'おんな（女）' }
      ],
      illustrationSvg: AN_SVG
    },
    /* 屋（会意: 尸＋至） */
    {
      char: '屋',
      mode: 'ideograph',
      components: [
        { glyph: '尸', label: '屋根の形（尸）' },
        { glyph: '至', label: '至る（至）' }
      ],
      illustrationSvg: OYA_SVG
    },
    /* 宮（会意: 宀＋吕） */
    {
      char: '宮',
      mode: 'ideograph',
      components: [
        { glyph: '宀', label: '屋根（宀）' },
        { glyph: '吕', label: '二つの部屋（吕）' }
      ],
      illustrationSvg: '<g data-origin-fit="1" transform="translate(21.995 22.1708) scale(0.78 0.8279)">' + KYUU_SVG + '</g>'},
    /* 具（会意: 貝＋八） */
    {
      char: '具',
      mode: 'ideograph',
      components: [
        { glyph: '貝', label: '宝物の器（貝）' },
        { glyph: '八', label: '両手（八）' }
      ],
      illustrationSvg: '<g data-origin-fit="1" transform="translate(21.937 11.055) scale(0.78 0.894)">' + GU_SVG + '</g>'},
    /* 庫（会意: 广＋車） */
    {
      char: '庫',
      mode: 'ideograph',
      components: [
        { glyph: '广', label: '屋根（广）' },
        { glyph: '車', label: '車（車）' }
      ],
      illustrationSvg: KO2_SVG
    },
    /* 酒（会意: 氵＋酉） */
    {
      char: '酒',
      mode: 'ideograph',
      components: [
        { glyph: '氵', label: '水（氵）' },
        { glyph: '酉', label: '酒つぼ（酉）' }
      ],
      illustrationSvg: SAKE_SVG
    },
    /* 宿（会意: 宀＋亻＋百） */
    {
      char: '宿',
      mode: 'ideograph',
      components: [
        { glyph: '宀', label: '屋根（宀）' },
        { glyph: '亻', label: '休む人（亻）' },
        { glyph: '百', label: 'むしろ（百）' }
      ],
      illustrationSvg: '<g data-origin-fit="1" transform="translate(8.214 5.5519) scale(0.9109 1.0748)">' + SHUKU_SVG + '</g>'},
    /* 所（会意: 戶＋斤） */
    {
      char: '所',
      mode: 'ideograph',
      components: [
        { glyph: '戶', label: 'とびら（戶）' },
        { glyph: '斤', label: '斧（斤）' }
      ],
      illustrationSvg: '<g data-origin-fit="1" transform="translate(10.644 -10.1531) scale(0.8721 1.0291)">' + SHO_SVG + '</g>'},
    /* 皿（象形） */
    {
      char: '皿',
      mode: 'pictograph',
      illustrationSvg: '<g data-origin-fit="1" transform="translate(22.005 4.4256) scale(0.78 0.9079)">' + SARA_SVG + '</g>'},
    /* 豆（象形） */
    {
      char: '豆',
      mode: 'pictograph',
      illustrationSvg: MAME_SVG
    },
    /* 皮（象形） */
    {
      char: '皮',
      mode: 'pictograph',
      illustrationSvg: KAWA_SVG
    }
  );

})();
