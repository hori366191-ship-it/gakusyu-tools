/* app17 v2 小6 政治・金属・道具・ことば（バッチ 6-3: 24字）
 * 形声: 紅・降・鋼・刻・穀・砂・座・済・裁・策・蚕・私・姿・視・詞・誌・磁・捨
 * 会意: 皇・骨・困・射
 * 象形: 冊・至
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

  /* =========================================================
     皇 — 甲骨文「皇」: 光りかがやく日（白）と、王のしるし
     ========================================================= */
  var SUMERA_SVG = [
    '<g stroke-linecap="round" stroke-linejoin="round">',
    '  <!-- 白: 白く光る太陽と四方への光線 -->',
    '  <path d="M 100 24 L 100 14 M 76 28 L 68 19 M 124 28 L 132 19" fill="none" stroke="#e8b84b" stroke-width="5"/>',
    '  <path d="M 46 58 L 26 52 M 154 58 L 174 52 M 50 82 L 32 90 M 150 82 L 168 90" fill="none" stroke="#f0c766" stroke-width="4.6"/>',
    '  <circle cx="100" cy="60" r="30" fill="#fff6e8" stroke="#3a332c" stroke-width="5"/>',
    '  <path d="M 84 60 C 92 55 108 55 116 60" fill="none" stroke="#e8b84b" stroke-width="4"/>',
    '  <path d="M 76 54 C 80 38 96 32 112 36" fill="none" stroke="#fae39e" stroke-width="4"/>',
    '  <path d="M 174 52 L 168 54 M 32 90 L 38 87" fill="none" stroke="#fff6e8" stroke-width="2.4"/>',
    '  <!-- 王: 三本の横木と柱でできた王のしるし -->',
    '  <rect x="92" y="102" width="16" height="76" rx="8" fill="#f0c766" stroke="#3a332c" stroke-width="4.8"/>',
    '  <rect x="42" y="102" width="116" height="18" rx="9" fill="#e8b84b" stroke="#3a332c" stroke-width="5"/>',
    '  <rect x="56" y="134" width="88" height="15" rx="7.5" fill="#f0c766" stroke="#3a332c" stroke-width="4.8"/>',
    '  <rect x="34" y="164" width="132" height="18" rx="9" fill="#e8b84b" stroke="#3a332c" stroke-width="5"/>',
    '  <path d="M 54 107 C 76 105 124 105 146 107 M 64 138 C 82 136 118 136 136 138 M 46 170 C 78 168 122 168 154 170" fill="none" stroke="#fae39e" stroke-width="3.2"/>',
    '  <circle cx="100" cy="111" r="6" fill="#e36846" stroke="#3a332c" stroke-width="3.2"/>',
    '  ' + sparkle(30, 36, 4.2),
    '  ' + sparkle(170, 118, 4.0),
    '</g>'
  ].join('');

  /* =========================================================
     紅 — 小篆「紅」: 赤い糸（糸）と、工の工作台（工）
     ========================================================= */
  var KURENAI_SVG = [
    '<g stroke-linecap="round" stroke-linejoin="round">',
    '  <!-- 糸: 赤い糸を巻いた糸巻き -->',
    '  <rect x="28" y="34" width="42" height="14" rx="7" fill="#9e6d43" stroke="#3a332c" stroke-width="4.4"/>',
    '  <path d="M 30 62 C 24 86 24 118 30 142 C 34 158 64 158 68 142 C 74 118 74 86 68 62 Z" fill="#e88c8c" stroke="#3a332c" stroke-width="5"/>',
    '  <path d="M 38 66 C 54 62 58 96 40 100 M 38 104 C 58 100 60 130 40 134" fill="none" stroke="#c45c5c" stroke-width="3.4"/>',
    '  <path d="M 62 72 C 68 92 68 114 62 132" fill="none" stroke="#fad0d0" stroke-width="3.6"/>',
    '  <path d="M 40 148 C 30 160 28 170 36 178 M 50 150 C 46 164 48 174 54 180 M 60 148 C 68 160 72 170 66 178" fill="none" stroke="#e88c8c" stroke-width="5"/>',
    '  <!-- 工: 木の工作台（上この字・はしご形） -->',
    '  <rect x="92" y="58" width="94" height="18" rx="9" fill="#d4ab82" stroke="#3a332c" stroke-width="5"/>',
    '  <path d="M 48 46 C 76 38 146 38 178 46" fill="none" stroke="#e88c8c" stroke-width="4.2"/>',
    '  <path d="M 50 44 C 40 52 34 62 30 70" fill="none" stroke="#e88c8c" stroke-width="4"/>',
    '  <rect x="122" y="72" width="24" height="72" rx="8" fill="#9e6d43" stroke="#3a332c" stroke-width="5"/>',
    '  <rect x="86" y="140" width="100" height="20" rx="10" fill="#d4ab82" stroke="#3a332c" stroke-width="5"/>',
    '  <path d="M 102 67 C 124 65 152 65 172 67 M 100 149 C 128 147 146 147 170 149" fill="none" stroke="#fff6e8" stroke-width="3.4"/>',
    '  <path d="M 128 86 C 140 94 140 118 128 126 M 140 80 C 154 92 152 122 138 134" fill="none" stroke="#e88c8c" stroke-width="3.4"/>',
    '  ' + sparkle(166, 98, 4.0),
    '  ' + sparkle(24, 98, 3.8),
    '</g>'
  ].join('');

  /* =========================================================
     降 — 甲骨文「降」: 左に階段の丘（阝）、右に段を下りる二つの足（夅）
     ========================================================= */
  var KUDARU_SVG = [
    '<g stroke-linecap="round" stroke-linejoin="round">',
    '  <!-- 阝: 細長い崖（土の段丘） -->',
    '  <path d="M 67.5 22.96 C 66 45 65 70 64 89.5 C 64.5 102 65.8 114 66 128 C 66.3 145 67 162 68.5 176.99" fill="none" stroke="#3a332c" stroke-width="12"/>',
    '  <path d="M 67.5 22.96 C 66 45 65 70 64 89.5 C 64.5 102 65.8 114 66 128 C 66.3 145 67 162 68.5 176.99" fill="none" stroke="#9e6d43" stroke-width="7"/>',
    '  <path d="M 68 84 C 73 74 79 63 84 55 M 67.5 113 C 73 101 79 88 83 76 M 68 151 C 73 139 79 127 84 116" fill="none" stroke="#3a332c" stroke-width="11"/>',
    '  <path d="M 68 84 C 73 74 79 63 84 55 M 67.5 113 C 73 101 79 88 83 76 M 68 151 C 73 139 79 127 84 116" fill="none" stroke="#d4ab82" stroke-width="6"/>',
    '  <!-- 夅: 上から下へ降りる二つの足 -->',
    '  <path d="M 86 62 C 83 52 85 40 93 34 C 100 29.5 109 31.5 112 40 C 114 47 114 54 112 59" fill="none" stroke="#3a332c" stroke-width="12"/>',
    '  <path d="M 86 62 C 83 52 85 40 93 34 C 100 29.5 109 31.5 112 40 C 114 47 114 54 112 59" fill="none" stroke="#f4dec2" stroke-width="7"/>',
    '  <path d="M 112 57 C 119 54 124 59 126.5 67 C 127.3 70 127 72.3 126 73.5" fill="none" stroke="#3a332c" stroke-width="11"/>',
    '  <path d="M 112 57 C 119 54 124 59 126.5 67 C 127.3 70 127 72.3 126 73.5" fill="none" stroke="#f4dec2" stroke-width="6.2"/>',
    '  <path d="M 89 61 C 91 66 94 70 97 73 M 101 61 C 103 65 105 68 107 71" fill="none" stroke="#3a332c" stroke-width="10"/>',
    '  <path d="M 89 61 C 91 66 94 70 97 73 M 101 61 C 103 65 105 68 107 71" fill="none" stroke="#f4dec2" stroke-width="5.6"/>',
    '  <circle cx="96" cy="48" r="5.2" fill="#f9e3c8" stroke="#3a332c" stroke-width="3"/>',
    '  <path d="M 87 112 C 85 104 86 97 92 92 C 100 87 111 89 116 97 C 120 103 122 110 123 116" fill="none" stroke="#3a332c" stroke-width="12"/>',
    '  <path d="M 87 112 C 85 104 86 97 92 92 C 100 87 111 89 116 97 C 120 103 122 110 123 116" fill="none" stroke="#f4dec2" stroke-width="7"/>',
    '  <path d="M 121 108 C 128 114 133 122 135.6 129 C 136.2 131 136 132.8 135.2 134" fill="none" stroke="#3a332c" stroke-width="11"/>',
    '  <path d="M 121 108 C 128 114 133 122 135.6 129 C 136.2 131 136 132.8 135.2 134" fill="none" stroke="#f4dec2" stroke-width="6.2"/>',
    '  <path d="M 91 112 C 88 122 86 133 87 142 C 87.4 145.5 88 147.5 89 149 M 106 113 C 106 122 106.5 133 106.5 141 C 106.5 143.5 106 145 105.5 146" fill="none" stroke="#3a332c" stroke-width="11"/>',
    '  <path d="M 91 112 C 88 122 86 133 87 142 C 87.4 145.5 88 147.5 89 149 M 106 113 C 106 122 106.5 133 106.5 141 C 106.5 143.5 106 145 105.5 146" fill="none" stroke="#f4dec2" stroke-width="6.2"/>',
    '  <circle cx="102" cy="106" r="5" fill="#f9e3c8" stroke="#3a332c" stroke-width="3"/>',
    '  ' + sparkle(112, 28, 3.2),
    '  ' + sparkle(112, 162, 3.4),
    '</g>',
  ].join('');

  /* =========================================================
     鋼 — 部品古文字「鋼」: 金の鉱石（金）と、山を囲む鉄の枠（岡）
     ========================================================= */
  var HAGANE_SVG = [
    '<g stroke-linecap="round" stroke-linejoin="round">',
    '  <!-- 金: 金の鉱石と延べ棒 -->',
    '  <path d="M 22 88 C 26 66 46 56 62 60 C 76 64 80 82 76 98 C 72 116 54 124 38 120 C 26 116 20 104 22 88 Z" fill="#e8b84b" stroke="#3a332c" stroke-width="5"/>',
    '  <path d="M 32 84 C 36 72 50 68 60 72" fill="none" stroke="#fae39e" stroke-width="4"/>',
    '  <path d="M 18 132 L 76 132 L 82 164 L 14 164 Z" fill="#f0c766" stroke="#3a332c" stroke-width="5"/>',
    '  <path d="M 24 140 L 72 140" fill="none" stroke="#fae39e" stroke-width="3.4"/>',
    '  <path d="M 30 44 L 34 26 M 50 48 L 56 30" fill="none" stroke="#fae39e" stroke-width="4"/>',
    '  <!-- 岡: 山を囲む鋼の枠（冂）と山の峰 -->',
    '  <path d="M 88 62 L 88 176 L 106 176 L 106 78 L 166 78 L 166 176 L 184 176 L 184 62 Z" fill="#8e9aa3" stroke="#3a332c" stroke-width="5"/>',
    '  <path d="M 94 68 L 94 170 M 178 68 L 178 170 M 94 68 L 178 68" fill="none" stroke="#cbd4db" stroke-width="3.6"/>',
    '  <path d="M 106 176 L 106 94 L 126 62 L 146 94 L 146 176 Z" fill="#5d6870" stroke="#3a332c" stroke-width="4.8"/>',
    '  <path d="M 112 128 L 126 78 L 140 128 Z" fill="#cbd4db" stroke="#3a332c" stroke-width="4"/>',
    '  <path d="M 88 46 L 100 26 M 174 46 L 162 26" fill="none" stroke="#8e9aa3" stroke-width="5"/>',
    '  <path d="M 88 54 L 184 54" fill="none" stroke="#3a332c" stroke-width="5"/>',
    '  ' + sparkle(58, 108, 4.2),
    '  ' + sparkle(164, 104, 4.0),
    '</g>'
  ].join('');

  /* =========================================================
     刻 — 部品古文字「刻」: 亥（いのしし）と、彫る小刀（刂）
     ========================================================= */
  var KIZAMU_SVG = [
    '<g stroke-linecap="round" stroke-linejoin="round">',
    '  <!-- 亥: いのしし -->',
    '  <path d="M 42 110 C 40 84 62 68 88 68 C 112 68 128 86 128 110 C 128 136 114 156 86 158 C 58 160 44 138 42 110 Z" fill="#d4ab82" stroke="#3a332c" stroke-width="5"/>',
    '  <path d="M 30 108 C 24 96 30 86 42 86 C 56 86 62 98 58 112 C 56 126 44 132 34 126 C 28 122 28 114 30 108 Z" fill="#f8b195" stroke="#3a332c" stroke-width="4.6"/>',
    '  <circle cx="38" cy="104" r="3.4" fill="#3a332c"/><circle cx="48" cy="104" r="3.4" fill="#3a332c"/>',
    '  <path d="M 32 118 C 38 114 46 114 52 118" fill="none" stroke="#3a332c" stroke-width="3"/>',
    '  <path d="M 58 116 L 62 126 M 70 96 C 84 90 102 92 112 100" fill="none" stroke="#9e6d43" stroke-width="3.6"/>',
    '  <path d="M 70 64 L 80 46 L 92 62 Z" fill="#d4ab82" stroke="#3a332c" stroke-width="4.2"/>',
    '  <path d="M 64 156 L 62 176 L 78 176 L 80 154 M 102 156 L 104 176 L 118 176 L 116 154" fill="#d4ab82" stroke="#3a332c" stroke-width="4.4"/>',
    '  <path d="M 126 122 C 140 116 144 128 134 134 C 146 136 142 148 130 144" fill="none" stroke="#9e6d43" stroke-width="4"/>',
    '  <circle cx="84" cy="96" r="3.6" fill="#3a332c"/>',
    '  <!-- 刀: 彫刻刀（木の柄と鋼の刃） -->',
    '  <rect x="156" y="60" width="16" height="52" rx="8" fill="#9e6d43" stroke="#3a332c" stroke-width="4.8"/>',
    '  <path d="M 154 110 L 174 110 L 180 158 L 148 158 Z" fill="#cbd4db" stroke="#3a332c" stroke-width="4.8"/>',
    '  <path d="M 158 118 L 166 118 L 168 150 L 158 150 Z" fill="#eef0ec"/>',
    '  <path d="M 152 158 L 176 158 L 168 178 L 158 178 Z" fill="#8e9aa3" stroke="#3a332c" stroke-width="4.2"/>',
    '  <path d="M 138 146 C 128 150 128 164 140 166 C 132 172 138 182 148 176" fill="none" stroke="#e8b84b" stroke-width="4"/>',
    '  ' + sparkle(172, 42, 4.0),
    '  ' + sparkle(28, 58, 4.0),
    '</g>'
  ].join('');

  /* =========================================================
     穀 — 部品古文字「穀」: 屋根（士・冖）の下の禾と、穀物を打つ殳
     ========================================================= */
  var KOKU_SVG = [
    '<g stroke-linecap="round" stroke-linejoin="round">',
    '  <!-- 士・冖: 穀物蔵の屋根 -->',
    '  <rect x="93" y="14" width="14" height="26" rx="7" fill="#9e6d43" stroke="#3a332c" stroke-width="4.4"/>',
    '  <rect x="80" y="22" width="40" height="10" rx="5" fill="#d4ab82" stroke="#3a332c" stroke-width="4"/>',
    '  <path d="M 26 58 L 50 34 L 150 34 L 174 58 L 168 70 L 32 70 Z" fill="#9e6d43" stroke="#3a332c" stroke-width="5"/>',
    '  <path d="M 58 42 L 142 42" fill="none" stroke="#d4ab82" stroke-width="3.6"/>',
    '  <!-- 禾: 黄金色の稲の穂 -->',
    '  <path d="M 58 182 C 54 150 56 114 66 84 C 70 72 78 66 86 68" fill="none" stroke="#3f7340" stroke-width="5.2"/>',
    '  <path d="M 58 154 C 38 146 28 128 28 112 C 46 118 58 132 60 146 Z" fill="#68a365" stroke="#3a332c" stroke-width="4.2"/>',
    '  <path d="M 60 126 C 78 118 90 102 92 88 C 76 92 62 104 58 118 Z" fill="#8fbf6a" stroke="#3a332c" stroke-width="4.2"/>',
    '  <path d="M 66 92 C 50 78 48 54 60 40 C 78 50 92 62 96 78 C 90 94 74 100 66 92 Z" fill="#e8b84b" stroke="#3a332c" stroke-width="4.6"/>',
    '  <path d="M 66 82 C 72 66 82 54 90 48 M 72 90 C 82 78 90 68 94 62 M 62 70 C 58 58 60 48 62 42" fill="none" stroke="#b58524" stroke-width="3"/>',
    '  <circle cx="44" cy="176" r="5" fill="#e8b84b" stroke="#3a332c" stroke-width="3.2"/>',
    '  <circle cx="92" cy="172" r="5" fill="#fae39e" stroke="#3a332c" stroke-width="3.2"/>',
    '  <!-- 殳: 穀物を打つ木の道具 -->',
    '  <rect x="138" y="86" width="14" height="92" rx="7" fill="#9e6d43" stroke="#3a332c" stroke-width="4.8"/>',
    '  <path d="M 116 78 C 112 68 122 58 140 58 L 170 58 C 186 58 190 72 180 80 C 170 88 128 90 116 78 Z" fill="#d4ab82" stroke="#3a332c" stroke-width="5"/>',
    '  <path d="M 134 66 C 148 64 162 64 174 68" fill="none" stroke="#fff6e8" stroke-width="3.4"/>',
    '  <path d="M 104 92 C 96 100 96 114 106 122 M 162 34 C 170 26 182 24 190 28" fill="none" stroke="#4d7ea8" stroke-width="3.8"/>',
    '  ' + sparkle(178, 112, 4.0),
    '  ' + sparkle(24, 82, 4.0),
    '</g>'
  ].join('');

  /* =========================================================
     骨 — 甲骨文「骨」: 頭の骨（冎）と、肉（月）で包んだ様子
     ========================================================= */
  var HONE_SVG = [
    '<g stroke-linecap="round" stroke-linejoin="round">',
    '  <!-- 冎: 斜めに組まれた関節の骨 -->',
    '  <path d="M 63 24.4 C 69 24.8 72 34 71 46 C 70 56 66 63 61 62.5 C 56 61.5 54.5 52 56 41 C 57.3 31 59 24.6 63 24.4 Z" fill="#f4dec2" stroke="#3a332c" stroke-width="4.6"/>',
    '  <circle cx="60.5" cy="39" r="1.9" fill="#3a332c"/>',
    '  <circle cx="66.5" cy="40" r="1.9" fill="#3a332c"/>',
    '  <path d="M 60.5 45 C 62.5 46.6 65 46.6 66.8 45" fill="none" stroke="#3a332c" stroke-width="2.2"/>',
    '  <path d="M 64 44 C 82 52 104 62 122 71" fill="none" stroke="#3a332c" stroke-width="14"/>',
    '  <path d="M 64 44 C 82 52 104 62 122 71" fill="none" stroke="#fff6e8" stroke-width="8.6"/>',
    '  <path d="M 122.5 46 C 127 46 130 55 130.5 68 C 131 82 129 96 124 101 C 120 104 116.5 97 116 84 C 115.5 70 117 52 122.5 46 Z" fill="#f4dec2" stroke="#3a332c" stroke-width="4.6"/>',
    '  <path d="M 122 77 C 104 98 82 122 66 140" fill="none" stroke="#3a332c" stroke-width="14"/>',
    '  <path d="M 122 77 C 104 98 82 122 66 140" fill="none" stroke="#fff6e8" stroke-width="8.6"/>',
    '  <path d="M 62 114 C 58 114 54.5 118 54 124 C 53.6 132 55 142 57.5 150 C 59.5 156 63 158 65 153 C 67.5 145 68 132 67 122 C 66.4 117 65 114 62 114 Z" fill="#f4dec2" stroke="#3a332c" stroke-width="4.6"/>',
    '  <path d="M 65 140 C 88 148 114 156 139 163.5" fill="none" stroke="#3a332c" stroke-width="14"/>',
    '  <path d="M 65 140 C 88 148 114 156 139 163.5" fill="none" stroke="#fff6e8" stroke-width="8.6"/>',
    '  <path d="M 136 132.5 C 140 132 143.6 142 145 154 C 146.2 165 146 175 142.3 175.6 C 138 176 134.5 166 133.6 154 C 132.6 142 132.5 133 136 132.5 Z" fill="#f4dec2" stroke="#3a332c" stroke-width="4.6"/>',
    '  <!-- 骨のつやとひび -->',
    '  <path d="M 74 48 C 86 54 98 60 110 65 M 113 87 C 101 101 88 115 77 127 M 74 144 C 90 150 108 156 124 160" fill="none" stroke="#e7c98f" stroke-width="2.6"/>',
    '  <path d="M 121 55 C 122 62 122 70 121 77 M 137 143 C 139 150 140 158 140 165" fill="none" stroke="#d4ab82" stroke-width="2.4"/>',
    '  ' + sparkle(86, 38, 3.4),
    '  ' + sparkle(100, 172, 3.2),
    '</g>',
  ].join('');

  /* =========================================================
     困 — 甲骨文「困」: 四角い囲い（囗）の中に木をとじこめる
     ========================================================= */
  var KOMARU_SVG = [
    '<g stroke-linecap="round" stroke-linejoin="round">',
    '  <!-- 囗: 四角い囲いの板塀 -->',
    '  <path d="M 24 24 L 176 24 L 180 34 L 180 170 L 176 180 L 24 180 L 20 170 L 20 34 Z" fill="#9e6d43" stroke="#3a332c" stroke-width="5.2"/>',
    '  <rect x="42" y="42" width="116" height="120" rx="8" fill="#fdfaf3" stroke="#3a332c" stroke-width="4.8"/>',
    '  <path d="M 30 34 L 30 170 M 170 36 L 170 168 M 26 34 L 174 34 M 26 170 L 174 170" fill="none" stroke="#d4ab82" stroke-width="3.2"/>',
    '  <path d="M 60 180 L 62 164 M 140 180 L 138 164" fill="none" stroke="#6b4527" stroke-width="4"/>',
    '  <!-- 木: とじこめられた木 -->',
    '  <ellipse cx="100" cy="154" rx="30" ry="7" fill="#b5dcb0" stroke="#3a332c" stroke-width="3.4"/>',
    '  <rect x="93" y="88" width="14" height="64" rx="7" fill="#9e6d43" stroke="#3a332c" stroke-width="4.6"/>',
    '  <path d="M 100 110 C 84 102 74 94 68 86 M 100 116 C 116 108 126 100 132 92" fill="none" stroke="#6b4527" stroke-width="4.2"/>',
    '  <path d="M 72 86 C 66 62 78 48 100 48 C 122 48 134 62 128 86 C 124 100 112 104 100 104 C 88 104 76 100 72 86 Z" fill="#68a365" stroke="#3a332c" stroke-width="4.8"/>',
    '  <path d="M 82 78 C 88 62 102 56 116 60" fill="none" stroke="#b5dcb0" stroke-width="4"/>',
    '  <path d="M 100 60 C 100 68 100 76 100 84" fill="none" stroke="#3f7340" stroke-width="3.2"/>',
    '  ' + sparkle(34, 56, 4.0),
    '  ' + sparkle(164, 142, 4.0),
    '</g>'
  ].join('');

  /* =========================================================
     砂 — 部品古文字「砂」: 岩の石（石）と、わずかな砂粒（少）
     ========================================================= */
  var SUNA_SVG = [
    '<g stroke-linecap="round" stroke-linejoin="round">',
    '  <!-- 石: ごつごつした岩 -->',
    '  <path d="M 22 166 L 18 140 L 34 108 L 28 82 L 48 62 L 70 66 L 84 88 L 80 120 L 88 148 L 82 168 Z" fill="#8e9aa3" stroke="#3a332c" stroke-width="5"/>',
    '  <path d="M 40 84 C 50 74 64 74 72 84 C 78 94 74 110 64 120 C 54 128 42 120 40 108 Z" fill="#cbd4db" stroke="#3a332c" stroke-width="3.6"/>',
    '  <path d="M 44 142 C 54 134 68 134 76 144" fill="none" stroke="#5d6870" stroke-width="3.6"/>',
    '  <path d="M 30 154 C 48 160 66 160 82 152" fill="none" stroke="#5d6870" stroke-width="3.2"/>',
    '  <!-- 少: しずく形の砂粒と、砂の山 -->',
    '  <path d="M 122 30 C 114 44 112 54 120 60 C 130 66 140 58 138 48 C 136 40 128 34 122 30 Z" fill="#e8b84b" stroke="#3a332c" stroke-width="4.2"/>',
    '  <path d="M 102 62 C 96 72 96 82 104 86 C 112 90 120 84 118 76 C 116 70 108 64 102 62 Z" fill="#f0c766" stroke="#3a332c" stroke-width="4"/>',
    '  <path d="M 152 68 C 144 80 144 90 152 94 C 162 98 170 92 168 84 C 166 78 158 72 152 68 Z" fill="#e8b84b" stroke="#3a332c" stroke-width="4"/>',
    '  <path d="M 124 100 C 118 112 118 122 126 126 C 134 130 142 124 140 116 C 138 108 130 102 124 100 Z" fill="#f0c766" stroke="#3a332c" stroke-width="4"/>',
    '  <path d="M 96 164 C 112 146 148 144 166 160 C 174 168 164 178 150 178 L 104 178 C 90 178 88 172 96 164 Z" fill="#f0c766" stroke="#3a332c" stroke-width="4.8"/>',
    '  <path d="M 108 166 C 122 156 142 156 156 164" fill="none" stroke="#fae39e" stroke-width="3.4"/>',
    '  <circle cx="82" cy="58" r="3.2" fill="#e8b84b"/><circle cx="170" cy="44" r="3.2" fill="#e8b84b"/><circle cx="88" cy="112" r="2.8" fill="#d4ab82"/>',
    '  ' + sparkle(174, 148, 3.8),
    '</g>'
  ].join('');

  /* =========================================================
     座 — 部品古文字「座」: 屋根（广）の下に、二人がすわって土の座（坐）
     ========================================================= */
  var SUWARU_SVG = [
    '<g stroke-linecap="round" stroke-linejoin="round">',
    '  <!-- 广: 大きな屋根と左の柱 -->',
    '  <path d="M 106 14 L 114 14 L 114 34 L 106 34 Z" fill="#6b4527" stroke="#3a332c" stroke-width="4.2"/>',
    '  <path d="M 20 182 L 20 62 C 32 38 68 26 104 26 L 180 40 L 178 56 L 108 44 C 78 44 52 54 42 74 L 42 182 Z" fill="#9e6d43" stroke="#3a332c" stroke-width="5"/>',
    '  <path d="M 46 62 C 62 46 84 38 106 38 L 168 48" fill="none" stroke="#d4ab82" stroke-width="3.8"/>',
    '  <path d="M 29 72 L 29 170" fill="none" stroke="#6b4527" stroke-width="3.2"/>',
    '  <!-- 坐: 土の座にすわる二人 -->',
    '  <path d="M 62 166 C 84 152 146 152 168 166 C 178 176 160 186 128 184 L 100 184 C 70 186 52 176 62 166 Z" fill="#d4ab82" stroke="#3a332c" stroke-width="4.8"/>',
    '  <path d="M 96 164 C 104 142 136 142 144 164 C 130 172 110 172 96 164 Z" fill="#e7c98f" stroke="#3a332c" stroke-width="4"/>',
    '  <path d="M 106 140 C 112 126 126 126 132 140" fill="none" stroke="#68a365" stroke-width="4"/>',
    '  <circle cx="78" cy="108" r="14" fill="#f4dec2" stroke="#3a332c" stroke-width="4.6"/>',
    '  <path d="M 66 104 C 68 88 86 86 92 98 C 84 94 76 96 74 108 C 70 110 66 108 66 104 Z" fill="#5a4636" stroke="#3a332c" stroke-width="3.4"/>',
    '  <path d="M 62 132 C 74 124 94 126 102 136 C 102 152 96 164 86 166 L 62 166 C 56 154 56 140 62 132 Z" fill="#4d7ea8" stroke="#3a332c" stroke-width="4.8"/>',
    '  <path d="M 68 142 C 78 138 88 138 96 142" fill="none" stroke="#9fc3e0" stroke-width="3.2"/>',
    '  <circle cx="160" cy="114" r="14" fill="#f4dec2" stroke="#3a332c" stroke-width="4.6"/>',
    '  <path d="M 172 110 C 170 94 152 92 146 104 C 154 100 162 102 164 114 C 168 116 172 114 172 110 Z" fill="#5a4636" stroke="#3a332c" stroke-width="3.4"/>',
    '  <path d="M 176 138 C 164 130 144 132 136 142 C 136 156 142 168 152 170 L 176 170 C 182 158 182 146 176 138 Z" fill="#e88c8c" stroke="#3a332c" stroke-width="4.8"/>',
    '  <path d="M 170 148 C 160 144 150 144 142 148" fill="none" stroke="#fad0d0" stroke-width="3.2"/>',
    '  ' + sparkle(36, 104, 4.0),
    '  ' + sparkle(168, 62, 4.0),
    '</g>'
  ].join('');

  /* =========================================================
     済 — 部品古文字「済」: さんずい（氵）と、きちんとそろえた三本の穂（斉）
     ========================================================= */
  var SUMU_SVG = [
    '<g stroke-linecap="round" stroke-linejoin="round">',
    '  <!-- 氵: 三つの水しぶき -->',
    '  <path d="M 44 40 C 36 52 22 58 18 74 C 16 86 32 90 40 80 C 48 70 52 56 50 40 Z" fill="#5fa8cc" stroke="#3a332c" stroke-width="4.6"/>',
    '  <path d="M 46 92 C 32 100 16 110 14 128 C 14 142 34 144 44 132 C 54 120 56 106 52 94 Z" fill="#5fa8cc" stroke="#3a332c" stroke-width="4.6"/>',
    '  <path d="M 44 142 C 32 150 20 158 18 170 C 18 182 40 184 48 172 C 56 162 56 152 52 144 Z" fill="#5fa8cc" stroke="#3a332c" stroke-width="4.6"/>',
    '  <path d="M 30 70 C 34 64 40 60 44 60 M 24 126 C 28 116 36 110 42 108 M 28 170 C 32 162 38 156 44 154" fill="none" stroke="#bce2f2" stroke-width="3.2"/>',
    '  <!-- 斉: 等しくそろった三本の穂 -->',
    '  <rect x="70" y="150" width="112" height="20" rx="10" fill="#9e6d43" stroke="#3a332c" stroke-width="5"/>',
    '  <path d="M 80 156 C 106 153 146 153 172 156" fill="none" stroke="#d4ab82" stroke-width="3.4"/>',
    '  <path d="M 94 150 C 94 134 94 122 94 110 M 128 150 C 128 134 128 122 128 110 M 162 150 C 162 134 162 122 162 110" fill="none" stroke="#3f7340" stroke-width="5"/>',
    '  <path d="M 86 132 C 96 126 102 118 106 108 M 120 132 C 130 126 136 118 140 108 M 154 132 C 164 126 170 118 174 108" fill="none" stroke="#68a365" stroke-width="4"/>',
    '  <path d="M 94 70 C 82 84 82 100 94 108 C 106 100 106 84 94 70 Z" fill="#e8b84b" stroke="#3a332c" stroke-width="4.2"/>',
    '  <path d="M 128 62 C 114 78 114 98 128 106 C 142 98 142 78 128 62 Z" fill="#f0c766" stroke="#3a332c" stroke-width="4.2"/>',
    '  <path d="M 162 70 C 150 84 150 100 162 108 C 174 100 174 84 162 70 Z" fill="#e8b84b" stroke="#3a332c" stroke-width="4.2"/>',
    '  <path d="M 94 80 L 94 98 M 128 74 L 128 94 M 162 80 L 162 98" fill="none" stroke="#fae39e" stroke-width="3"/>',
    '  <rect x="82" y="116" width="92" height="12" rx="6" fill="#4d7ea8" stroke="#3a332c" stroke-width="3.8"/>',
    '  ' + sparkle(176, 96, 4.0),
    '  ' + sparkle(72, 32, 4.0),
    '</g>'
  ].join('');

  /* =========================================================
     裁 — 小篆「裁」: 布を切るはさみ（𢦏）と衣
     ========================================================= */
  var TATSU_SVG = [
    '<g stroke-linecap="round" stroke-linejoin="round">',
    '  <!-- 衣: 広げた布（ころも） -->',
    '  <path d="M 26 86 C 48 76 76 74 100 78 C 124 74 152 76 174 86 L 174 116 C 160 110 148 108 138 112 L 150 182 L 48 182 L 60 112 C 50 108 40 110 26 116 Z" fill="#fad0d0" stroke="#3a332c" stroke-width="5"/>',
    '  <path d="M 100 78 C 92 96 92 106 100 114 C 108 106 108 96 100 78 Z" fill="#fdfaf3" stroke="#3a332c" stroke-width="4"/>',
    '  <path d="M 62 118 C 58 138 52 160 50 176 M 136 116 C 142 136 146 158 146 176" fill="none" stroke="#e88c8c" stroke-width="3.6"/>',
    '  <path d="M 74 130 C 82 148 82 162 78 176 M 124 128 C 116 146 116 160 120 174" fill="none" stroke="#e88c8c" stroke-width="3"/>',
    '  <circle cx="98" cy="150" r="10" fill="#fff6e8" stroke="#c45c5c" stroke-width="3"/>',
    '  <path d="M 90 150 C 94 144 102 144 106 150 C 102 156 94 156 90 150 Z" fill="#e88c8c"/>',
    '  <!-- 𢦏: 布を切る洋ばさみ -->',
    '  <path d="M 163 31 L 169 37 L 109 109 L 103 103 Z" fill="#cbd4db" stroke="#3a332c" stroke-width="4.6"/>',
    '  <path d="M 174 37 L 178 43 L 102 97 L 98 91 Z" fill="#eef0ec" stroke="#3a332c" stroke-width="4.6"/>',
    '  <circle cx="139" cy="66" r="5.5" fill="#3a332c"/>',
    '  <ellipse cx="160" cy="26" rx="13" ry="8" transform="rotate(-60 160 26)" fill="none" stroke="#4d7ea8" stroke-width="5"/>',
    '  <ellipse cx="174" cy="28" rx="13" ry="9" transform="rotate(-45 174 28)" fill="none" stroke="#4d7ea8" stroke-width="5"/>',
    '  <path d="M 92 104 C 80 116 78 132 86 144 M 150 108 C 162 120 168 136 164 148" fill="none" stroke="#e36846" stroke-width="3.2" stroke-dasharray="2 8"/>',
    '  ' + sparkle(28, 46, 4.0),
    '  ' + sparkle(170, 132, 4.0),
    '</g>'
  ].join('');

  /* =========================================================
     策 — 部品古文字「策」: 竹（竹）と、とげのある朿
     ========================================================= */
  var SAKU_SVG = [
    '<g stroke-linecap="round" stroke-linejoin="round">',
    '  <!-- 竹: 左右からのびる竹の枝葉 -->',
    '  <path d="M 34 62 C 38 44 42 30 46 18" fill="none" stroke="#3f7340" stroke-width="5.2"/>',
    '  <path d="M 44 24 C 32 20 20 24 16 32 C 28 38 38 36 44 32 Z" fill="#b5dcb0" stroke="#3a332c" stroke-width="4.2"/>',
    '  <path d="M 44 22 C 56 16 68 18 74 26 C 62 32 52 32 44 30 Z" fill="#68a365" stroke="#3a332c" stroke-width="4.2"/>',
    '  <path d="M 38 44 C 26 42 18 46 14 54 C 26 58 34 54 40 50 Z" fill="#8fbf6a" stroke="#3a332c" stroke-width="4"/>',
    '  <path d="M 166 62 C 162 44 158 30 154 18" fill="none" stroke="#3f7340" stroke-width="5.2"/>',
    '  <path d="M 156 24 C 168 20 180 24 184 32 C 172 38 162 36 156 32 Z" fill="#b5dcb0" stroke="#3a332c" stroke-width="4.2"/>',
    '  <path d="M 156 22 C 144 16 132 18 126 26 C 138 32 148 32 156 30 Z" fill="#68a365" stroke="#3a332c" stroke-width="4.2"/>',
    '  <path d="M 162 44 C 174 42 182 46 186 54 C 174 58 166 54 160 50 Z" fill="#8fbf6a" stroke="#3a332c" stroke-width="4"/>',
    '  <!-- 朿: とげのある木の枝 -->',
    '  <path d="M 100 184 C 98 152 98 122 100 92" fill="none" stroke="#6b4527" stroke-width="5.2"/>',
    '  <path d="M 86 92 L 114 92 M 94 98 L 96 130 M 108 98 L 106 132 M 100 100 L 86 128 M 100 100 L 114 128" fill="none" stroke="#6b4527" stroke-width="4.6"/>',
    '  <path d="M 82 108 L 74 102 L 84 100 Z M 118 108 L 126 102 L 116 100 Z M 88 126 L 78 126 L 86 118 Z M 112 126 L 122 126 L 114 118 Z" fill="#3a332c"/>',
    '  <path d="M 100 92 C 100 78 104 66 114 58 C 132 60 146 72 152 90 C 140 100 124 104 110 102 C 104 100 100 96 100 92 Z" fill="#8fbf6a" stroke="#3a332c" stroke-width="4.8"/>',
    '  <path d="M 108 86 C 118 76 132 72 142 76" fill="none" stroke="#b5dcb0" stroke-width="3.6"/>',
    '  <!-- 竹簡: 紐でとじた竹の札 -->',
    '  <rect x="44" y="132" width="112" height="44" rx="8" fill="#d4ab82" stroke="#3a332c" stroke-width="4.8"/>',
    '  <path d="M 66 132 L 66 176 M 88 132 L 88 176 M 110 132 L 110 176 M 132 132 L 132 176" fill="none" stroke="#9e6d43" stroke-width="3.2"/>',
    '  <path d="M 44 146 L 156 146" fill="none" stroke="#e8b84b" stroke-width="5"/>',
    '  <path d="M 52 146 C 46 140 48 134 56 136 M 148 146 C 154 140 152 134 144 136" fill="none" stroke="#e8b84b" stroke-width="4"/>',
    '  <path d="M 56 158 L 62 158 M 76 158 L 82 158 M 98 158 L 104 158 M 120 158 L 126 158 M 142 158 L 148 158" fill="none" stroke="#3a332c" stroke-width="3"/>',
    '  ' + sparkle(30, 88, 4.0),
    '  ' + sparkle(170, 152, 4.0),
    '</g>'
  ].join('');

  /* =========================================================
     冊 — 甲骨文「冊」: ひもで束ねた細い木札
     ========================================================= */
  var SATSU_SVG = [
    '<g stroke-linecap="round" stroke-linejoin="round">',
    '  <!-- 五枚の木札 -->',
    '  <rect x="30" y="26" width="22" height="148" rx="9" fill="#d4ab82" stroke="#3a332c" stroke-width="5"/>',
    '  <rect x="58" y="20" width="22" height="154" rx="9" fill="#e7c98f" stroke="#3a332c" stroke-width="5"/>',
    '  <rect x="86" y="28" width="22" height="148" rx="9" fill="#d4ab82" stroke="#3a332c" stroke-width="5"/>',
    '  <rect x="114" y="20" width="22" height="154" rx="9" fill="#e7c98f" stroke="#3a332c" stroke-width="5"/>',
    '  <rect x="142" y="26" width="22" height="148" rx="9" fill="#d4ab82" stroke="#3a332c" stroke-width="5"/>',
    '  <path d="M 36 36 C 38 80 38 120 36 164 M 64 30 C 66 76 66 122 64 166 M 92 38 C 94 82 94 122 92 166 M 120 30 C 122 76 122 124 120 166 M 148 36 C 150 80 150 120 148 164" fill="none" stroke="#fff6e8" stroke-width="3"/>',
    '  <!-- 墨で書かれた文字のしるし -->',
    '  <path d="M 36 56 L 46 56 M 40 48 L 40 76 M 64 48 L 74 48 M 64 62 L 74 62 M 92 58 L 102 58 M 92 72 L 102 72 M 120 50 L 130 50 M 125 44 L 125 82 M 148 54 L 158 54 M 148 68 L 158 68" fill="none" stroke="#3a332c" stroke-width="3"/>',
    '  <path d="M 64 104 L 74 104 M 68 96 L 68 122 M 92 110 L 102 110 M 120 100 L 130 100 M 125 94 L 125 130 M 36 112 L 46 112 M 148 106 L 158 106" fill="none" stroke="#3a332c" stroke-width="3"/>',
    '  <!-- 二本のひも -->',
    '  <path d="M 22 82 C 60 76 140 76 178 82" fill="none" stroke="#9e6d43" stroke-width="7"/>',
    '  <path d="M 22 82 C 60 78 140 78 178 82" fill="none" stroke="#d4ab82" stroke-width="2.6"/>',
    '  <path d="M 22 138 C 60 132 140 132 178 138" fill="none" stroke="#9e6d43" stroke-width="7"/>',
    '  <path d="M 22 138 C 60 134 140 134 178 138" fill="none" stroke="#d4ab82" stroke-width="2.6"/>',
    '  <circle cx="24" cy="82" r="7" fill="#e8b84b" stroke="#3a332c" stroke-width="3.6"/>',
    '  <circle cx="176" cy="82" r="7" fill="#e8b84b" stroke="#3a332c" stroke-width="3.6"/>',
    '  <circle cx="24" cy="138" r="7" fill="#e8b84b" stroke="#3a332c" stroke-width="3.6"/>',
    '  <circle cx="176" cy="138" r="7" fill="#e8b84b" stroke="#3a332c" stroke-width="3.6"/>',
    '  ' + sparkle(178, 42, 3.8),
    '  ' + sparkle(22, 170, 3.6),
    '</g>'
  ].join('');

  /* =========================================================
     蚕 — 小篆「蚕」: 桑の葉の上のカイコと、空（天）
     ========================================================= */
  var KAIKO_SVG = [
    '<g stroke-linecap="round" stroke-linejoin="round">',
    '  <!-- 天: 青空とお日さま -->',
    '  <path d="M 26 44 C 30 30 46 24 58 30 C 66 22 82 24 86 36 C 96 38 98 50 86 54 L 32 54 C 22 52 20 44 26 44 Z" fill="#bce2f2" stroke="#3a332c" stroke-width="4.2"/>',
    '  <circle cx="154" cy="40" r="16" fill="#e8b84b" stroke="#3a332c" stroke-width="4.6"/>',
    '  <path d="M 154 14 L 154 24 M 132 24 L 140 32 M 176 24 L 168 32 M 130 46 L 138 44 M 178 46 L 170 44" fill="none" stroke="#f0c766" stroke-width="4.4"/>',
    '  <!-- 桑の葉 -->',
    '  <path d="M 18 152 C 30 116 68 98 102 102 C 138 98 170 116 184 150 C 170 176 138 186 102 182 C 66 186 32 176 18 152 Z" fill="#68a365" stroke="#3a332c" stroke-width="5"/>',
    '  <path d="M 22 152 C 56 140 146 140 182 150" fill="none" stroke="#3f7340" stroke-width="4.4"/>',
    '  <path d="M 102 142 L 100 110 M 100 142 L 74 118 M 100 142 L 128 118 M 100 142 L 58 146 M 100 142 L 146 148" fill="none" stroke="#3f7340" stroke-width="3.4"/>',
    '  <path d="M 40 124 C 62 108 84 102 102 102 C 122 102 146 110 166 124" fill="none" stroke="#b5dcb0" stroke-width="3.8"/>',
    '  <!-- カイコ（虫） -->',
    '  <circle cx="56" cy="136" r="13" fill="#fff6e8" stroke="#3a332c" stroke-width="4.6"/>',
    '  <circle cx="74" cy="128" r="15" fill="#fff6e8" stroke="#3a332c" stroke-width="4.6"/>',
    '  <circle cx="94" cy="124" r="16" fill="#fff6e8" stroke="#3a332c" stroke-width="4.6"/>',
    '  <circle cx="115" cy="126" r="16" fill="#fff6e8" stroke="#3a332c" stroke-width="4.6"/>',
    '  <circle cx="134" cy="132" r="15" fill="#fff6e8" stroke="#3a332c" stroke-width="4.6"/>',
    '  <circle cx="150" cy="140" r="15" fill="#fff6e8" stroke="#3a332c" stroke-width="4.6"/>',
    '  <path d="M 66 124 C 70 128 70 134 68 138 M 86 116 C 90 122 90 130 88 136 M 108 116 C 112 124 112 132 110 138 M 128 122 C 132 128 132 136 130 142" fill="none" stroke="#e7c98f" stroke-width="3.4"/>',
    '  <path d="M 152 128 C 156 118 160 110 160 102 M 162 130 C 168 122 172 116 176 112" fill="none" stroke="#3a332c" stroke-width="4"/>',
    '  <circle cx="154" cy="138" r="3.6" fill="#3a332c"/>',
    '  <path d="M 158 148 C 162 150 166 150 168 146" fill="none" stroke="#3a332c" stroke-width="3"/>',
    '  <path d="M 52 148 L 48 158 M 70 140 L 66 150 M 90 138 L 86 148 M 112 140 L 108 150 M 132 146 L 128 156 M 150 154 L 148 164" fill="none" stroke="#9e6d43" stroke-width="3.4"/>',
    '  <path d="M 46 130 C 36 120 36 108 44 100" fill="none" stroke="#fdfaf3" stroke-width="4" stroke-dasharray="3 6"/>',
    '  ' + sparkle(34, 78, 4.0),
    '  ' + sparkle(174, 88, 4.0),
    '</g>'
  ].join('');

  /* =========================================================
     至 — 甲骨文「至」: 地面にささった矢
     ========================================================= */
  var ITARU_SVG = [
    '<g stroke-linecap="round" stroke-linejoin="round">',
    '  <!-- 矢の羽根 -->',
    '  <path d="M 100 76 C 88 60 78 42 72 20 C 86 26 96 40 100 56 Z" fill="#e88c8c" stroke="#3a332c" stroke-width="4.8"/>',
    '  <path d="M 100 76 C 112 60 122 42 128 20 C 114 26 104 40 100 56 Z" fill="#fad0d0" stroke="#3a332c" stroke-width="4.8"/>',
    '  <path d="M 80 46 L 90 52 M 86 60 L 94 64 M 120 46 L 110 52 M 114 60 L 106 64" fill="none" stroke="#c45c5c" stroke-width="3"/>',
    '  <path d="M 100 14 L 100 32" fill="none" stroke="#3a332c" stroke-width="4.6"/>',
    '  <!-- 矢がら -->',
    '  <rect x="93" y="34" width="14" height="116" rx="7" fill="#d4ab82" stroke="#3a332c" stroke-width="4.8"/>',
    '  <path d="M 97 48 L 97 142" fill="none" stroke="#fff6e8" stroke-width="3.2"/>',
    '  <!-- 地面にささった鏃 -->',
    '  <path d="M 82 140 L 118 140 L 100 174 Z" fill="#8e9aa3" stroke="#3a332c" stroke-width="4.8"/>',
    '  <path d="M 100 146 L 100 166" fill="none" stroke="#cbd4db" stroke-width="3"/>',
    '  <!-- 土の地面 -->',
    '  <path d="M 42 172 C 60 160 82 160 94 166 L 106 166 C 120 160 142 162 158 172 C 168 178 162 186 146 184 L 54 184 C 38 186 34 178 42 172 Z" fill="#d4ab82" stroke="#3a332c" stroke-width="4.8"/>',
    '  <path d="M 54 172 C 72 166 128 166 146 172" fill="none" stroke="#fff6e8" stroke-width="3.2"/>',
    '  <path d="M 62 178 C 68 172 76 172 80 176 M 120 176 C 126 170 134 172 138 178" fill="none" stroke="#9e6d43" stroke-width="3.2"/>',
    '  <circle cx="38" cy="178" r="7" fill="#8e9aa3" stroke="#3a332c" stroke-width="3.6"/>',
    '  <circle cx="164" cy="176" r="6" fill="#cbd4db" stroke="#3a332c" stroke-width="3.4"/>',
    '  <path d="M 48 100 L 72 100 M 44 112 L 64 112 M 128 100 L 152 100 M 136 112 L 156 112" fill="none" stroke="#4d7ea8" stroke-width="3.8"/>',
    '  ' + sparkle(56, 122, 4.0),
    '  ' + sparkle(148, 124, 4.0),
    '</g>'
  ].join('');

  /* =========================================================
     私 — 部品古文字「私」: 黄金色の禾と、自分だけの袋（厶）
     ========================================================= */
  var WATAKUSHI_SVG = [
    '<g stroke-linecap="round" stroke-linejoin="round">',
    '  <!-- 禾: 黄金色の稲の穂 -->',
    '  <path d="M 54 182 C 50 150 52 114 62 84 C 66 72 74 66 82 68" fill="none" stroke="#3f7340" stroke-width="5.2"/>',
    '  <path d="M 54 154 C 34 146 24 128 24 112 C 42 118 54 132 56 146 Z" fill="#68a365" stroke="#3a332c" stroke-width="4.2"/>',
    '  <path d="M 56 126 C 74 118 86 102 88 88 C 72 92 58 104 54 118 Z" fill="#8fbf6a" stroke="#3a332c" stroke-width="4.2"/>',
    '  <path d="M 62 88 C 50 76 48 56 58 44 C 72 52 84 62 88 76 C 82 90 70 94 62 88 Z" fill="#e8b84b" stroke="#3a332c" stroke-width="4.6"/>',
    '  <path d="M 64 78 C 70 66 78 58 82 54 M 70 86 C 78 76 84 70 86 66 M 60 68 C 58 58 60 50 62 46" fill="none" stroke="#b58524" stroke-width="3"/>',
    '  <!-- 厶: 紐でしばった藍色の袋 -->',
    '  <path d="M 136 44 C 130 58 126 70 128 82" fill="none" stroke="#3a332c" stroke-width="4.6"/>',
    '  <path d="M 114 100 C 104 116 104 144 120 162 C 136 178 160 176 174 160 C 186 146 186 118 176 100 C 166 84 124 84 114 100 Z" fill="#4d7ea8" stroke="#3a332c" stroke-width="5"/>',
    '  <path d="M 114 100 C 128 94 162 94 176 100" fill="none" stroke="#2d5478" stroke-width="4"/>',
    '  <path d="M 126 108 C 118 122 118 144 130 156" fill="none" stroke="#9fc3e0" stroke-width="4"/>',
    '  <path d="M 130 86 C 138 92 152 92 160 86" fill="none" stroke="#3a332c" stroke-width="4.2"/>',
    '  <path d="M 136 88 C 124 78 116 74 108 76 M 154 88 C 166 80 174 76 182 78" fill="none" stroke="#e8b84b" stroke-width="4.6"/>',
    '  <circle cx="132" cy="92" r="6" fill="#e8b84b" stroke="#3a332c" stroke-width="3.4"/>',
    '  <circle cx="158" cy="92" r="6" fill="#e8b84b" stroke="#3a332c" stroke-width="3.4"/>',
    '  <path d="M 144 132 C 148 126 154 124 160 126 C 156 132 150 134 144 132 Z" fill="#fae39e" stroke="#3a332c" stroke-width="3"/>',
    '  ' + sparkle(98, 44, 4.0),
    '  ' + sparkle(178, 152, 4.0),
    '</g>'
  ].join('');

  /* =========================================================
     姿 — 小篆「姿」: 上に欠（あくびする人）と冫、下に女
     ========================================================= */
  var SUGATA_SVG = [
    '<g stroke-linecap="round" stroke-linejoin="round">',
    '  <!-- 冫: 二つの氷のしずく -->',
    '  <path d="M 40 30 C 32 42 32 52 42 56 C 52 60 60 52 58 42 C 56 36 48 32 40 30 Z" fill="#5fa8cc" stroke="#3a332c" stroke-width="4.2"/>',
    '  <path d="M 66 56 C 58 68 58 78 68 82 C 78 86 86 78 84 68 C 82 62 74 58 66 56 Z" fill="#bce2f2" stroke="#3a332c" stroke-width="4.2"/>',
    '  <!-- 欠: 大きく口をあけてあくびする人 -->',
    '  <circle cx="136" cy="42" r="18" fill="#f4dec2" stroke="#3a332c" stroke-width="4.8"/>',
    '  <path d="M 120 38 C 122 22 146 18 154 32 C 146 28 134 30 132 42 C 126 44 120 42 120 38 Z" fill="#5a4636" stroke="#3a332c" stroke-width="3.6"/>',
    '  <ellipse cx="142" cy="46" rx="6" ry="9" fill="#5a4636" stroke="#3a332c" stroke-width="3"/>',
    '  <path d="M 124 36 C 128 34 132 34 136 36" fill="none" stroke="#3a332c" stroke-width="3"/>',
    '  <path d="M 104 66 C 114 58 156 58 168 68 C 176 78 168 96 152 100 L 118 100 C 100 96 96 76 104 66 Z" fill="#9fc3e0" stroke="#3a332c" stroke-width="4.8"/>',
    '  <path d="M 104 70 C 88 72 78 66 74 56 M 168 72 C 182 74 186 64 186 56" fill="none" stroke="#3a332c" stroke-width="4.6"/>',
    '  <path d="M 122 72 C 132 68 146 68 156 72" fill="none" stroke="#fff6e8" stroke-width="3.2"/>',
    '  <!-- 女: しなやかに立つおんな -->',
    '  <circle cx="100" cy="118" r="16" fill="#f4dec2" stroke="#3a332c" stroke-width="4.8"/>',
    '  <path d="M 84 114 C 84 100 98 94 108 98 C 118 102 120 112 116 120 C 108 110 96 112 92 120 C 88 124 84 122 84 114 Z" fill="#5a4636" stroke="#3a332c" stroke-width="3.6"/>',
    '  <path d="M 110 96 C 118 92 126 94 130 100" fill="none" stroke="#e8b84b" stroke-width="4.2"/>',
    '  <circle cx="130" cy="102" r="5" fill="#e8b84b" stroke="#3a332c" stroke-width="3"/>',
    '  <path d="M 94 122 C 98 120 102 120 104 122 M 108 122 C 112 120 114 120 116 122" fill="none" stroke="#3a332c" stroke-width="2.8"/>',
    '  <path d="M 98 130 C 102 132 106 132 110 130" fill="none" stroke="#3a332c" stroke-width="2.6"/>',
    '  <path d="M 76 144 C 88 134 114 134 124 144 C 136 154 142 170 148 182 L 50 182 C 58 168 64 152 76 144 Z" fill="#fad0d0" stroke="#3a332c" stroke-width="5"/>',
    '  <path d="M 100 138 L 100 170" fill="none" stroke="#e88c8c" stroke-width="3.4"/>',
    '  <rect x="76" y="146" width="48" height="16" rx="8" fill="#e88c8c" stroke="#3a332c" stroke-width="4"/>',
    '  <path d="M 58 170 C 68 162 84 166 92 174 C 100 164 118 162 128 170 C 138 164 144 172 140 182 L 56 182 C 52 176 54 172 58 170 Z" fill="#e88c8c" stroke="#3a332c" stroke-width="4.4"/>',
    '  <path d="M 78 154 C 68 160 58 168 52 178 M 122 152 C 130 146 136 138 138 130" fill="none" stroke="#f4dec2" stroke-width="5" stroke-linecap="round"/>',
    '  ' + sparkle(34, 106, 4.0),
    '  ' + sparkle(172, 46, 4.0),
    '</g>'
  ].join('');

  /* =========================================================
     視 — 甲骨文「視」: 左に祭壇（示）、右に大きな目と足（見）
     ========================================================= */
  var MIRU_SVG = [
    '<g stroke-linecap="round" stroke-linejoin="round">',
    '  <!-- 見: 大きな目（上）と、ひざまずいて見る人（下） -->',
    '  <path d="M 60.53 64 C 59.5 51 67 38 82 31 C 98 25.2 118 24.2 139.48 26.6 C 138 36 131 46 120 56 C 105 68 86 76 72 77.2 C 64 77.8 60.8 72 60.53 64 Z" fill="#fff6e8" stroke="#3a332c" stroke-width="5"/>',
    '  <path d="M 68 48 C 82 36 106 30 132 30" fill="none" stroke="#e7c98f" stroke-width="3.2"/>',
    '  <circle cx="105" cy="49" r="15.5" fill="#4d7ea8" stroke="#3a332c" stroke-width="4.4"/>',
    '  <circle cx="105" cy="49" r="7.4" fill="#3a332c"/>',
    '  <circle cx="110" cy="43" r="4" fill="#fff6e8"/>',
    '  <circle cx="99" cy="55" r="2.2" fill="#fff6e8"/>',
    '  <ellipse cx="79" cy="59" rx="5.5" ry="4" fill="#e3eef4"/>',
    '  <!-- 見: ひざまずく人の足とひざ -->',
    '  <path d="M 103 72 C 108 84 113 93 119 102 C 123 109 123.5 118 122.5 127 C 121.5 142 120 158 120 169" fill="none" stroke="#3a332c" stroke-width="14"/>',
    '  <path d="M 103 72 C 108 84 113 93 119 102 C 123 109 123.5 118 122.5 127 C 121.5 142 120 158 120 169" fill="none" stroke="#9fc3e0" stroke-width="8.2"/>',
    '  <path d="M 106 93 C 100 103 92 113 84 121" fill="none" stroke="#3a332c" stroke-width="13"/>',
    '  <path d="M 106 93 C 100 103 92 113 84 121" fill="none" stroke="#9fc3e0" stroke-width="7.2"/>',
    '  <path d="M 93 73 C 93 79 92 84 91 88" fill="none" stroke="#3a332c" stroke-width="11"/>',
    '  <path d="M 93 73 C 93 79 92 84 91 88" fill="none" stroke="#f4dec2" stroke-width="5.6"/>',
    '  <ellipse cx="120" cy="167.2" rx="8" ry="8.25" fill="#5a4636" stroke="#3a332c" stroke-width="4"/>',
    '  <ellipse cx="86" cy="120" rx="7.5" ry="6.5" fill="#5a4636" stroke="#3a332c" stroke-width="4"/>',
    '  ' + sparkle(73, 36, 3.6),
    '  ' + sparkle(132, 88, 3.4),
    '</g>',
  ].join('');

  /* =========================================================
     詞 — 部品古文字「詞」: ことばの吹き出し（言）と、筆を持つ手（司）
     ========================================================= */
  var KOTOBA_SVG = [
    '<g stroke-linecap="round" stroke-linejoin="round">',
    '  <!-- 言: ことばの吹き出し -->',
    '  <path d="M 20 40 C 20 30 28 24 38 24 L 64 24 C 74 24 82 30 82 40 L 82 126 C 82 136 74 142 64 142 L 50 142 L 38 164 L 38 142 L 38 142 C 28 142 20 136 20 126 Z" fill="#fff6e8" stroke="#3a332c" stroke-width="5"/>',
    '  <path d="M 32 52 L 70 52 M 32 72 L 70 72 M 32 92 L 60 92" fill="none" stroke="#3a332c" stroke-width="4.2"/>',
    '  <rect x="34" y="108" width="18" height="18" rx="4" fill="#e36846" stroke="#3a332c" stroke-width="3.2"/>',
    '  <path d="M 38 118 C 42 112 46 112 48 116" fill="none" stroke="#fdfaf3" stroke-width="2.8"/>',
    '  <!-- 司: 巻物に筆をはしらせる手 -->',
    '  <path d="M 96 92 L 176 92 L 176 172 L 96 172 Z" fill="#fdfaf3" stroke="#3a332c" stroke-width="4.8"/>',
    '  <path d="M 108 106 L 164 106 M 108 124 L 164 124 M 108 142 L 144 142 M 108 158 L 156 158" fill="none" stroke="#4d7ea8" stroke-width="3.6"/>',
    '  <path d="M 162 162 L 172 172 L 166 154 Z" fill="#e88c8c" stroke="#3a332c" stroke-width="2.8"/>',
    '  <path d="M 182 26 C 168 28 156 38 148 52 C 140 62 138 72 146 78 C 156 84 170 72 178 58" fill="#f4dec2" stroke="#3a332c" stroke-width="4.8"/>',
    '  <path d="M 152 74 C 144 82 134 88 126 90 C 120 90 118 84 124 80 C 132 74 142 66 148 62" fill="#f4dec2" stroke="#3a332c" stroke-width="4.6"/>',
    '  <path d="M 132 66 L 156 34" fill="none" stroke="#3a332c" stroke-width="12"/>',
    '  <path d="M 132 66 L 156 34" fill="none" stroke="#e8b84b" stroke-width="6"/>',
    '  <path d="M 132 66 L 120 92 L 128 84 L 138 74 Z" fill="#5a4636" stroke="#3a332c" stroke-width="3.6"/>',
    '  <path d="M 130 90 C 138 96 146 96 152 92" fill="none" stroke="#3a332c" stroke-width="3"/>',
    '  ' + sparkle(172, 60, 4.0),
    '  ' + sparkle(92, 40, 3.8),
    '</g>'
  ].join('');

  /* =========================================================
     誌 — 部品古文字「誌」: 言（ことば）と、士と心の誌（雑誌）
     ========================================================= */
  var SHI_SVG = [
    '<g stroke-linecap="round" stroke-linejoin="round">',
    '  <!-- 言: ことばの吹き出し -->',
    '  <path d="M 18 40 C 18 30 26 24 36 24 L 60 24 C 70 24 78 30 78 40 L 78 122 C 78 132 70 138 60 138 L 48 138 L 36 160 L 36 138 C 26 138 18 132 18 122 Z" fill="#fff6e8" stroke="#3a332c" stroke-width="5"/>',
    '  <path d="M 30 52 L 66 52 M 30 70 L 66 70 M 30 88 L 56 88" fill="none" stroke="#3a332c" stroke-width="4.2"/>',
    '  <rect x="32" y="104" width="18" height="18" rx="4" fill="#e36846" stroke="#3a332c" stroke-width="3.2"/>',
    '  <!-- 士: 雑誌の題字の柱 -->',
    '  <rect x="88" y="28" width="86" height="148" rx="10" fill="#fdfaf3" stroke="#3a332c" stroke-width="5"/>',
    '  <rect x="88" y="28" width="16" height="148" rx="8" fill="#4d7ea8" stroke="#3a332c" stroke-width="4.6"/>',
    '  <rect x="110" y="40" width="56" height="11" rx="5.5" fill="#e8b84b" stroke="#3a332c" stroke-width="4"/>',
    '  <rect x="122" y="58" width="32" height="11" rx="5.5" fill="#f0c766" stroke="#3a332c" stroke-width="4"/>',
    '  <rect x="130" y="30" width="16" height="44" rx="6" fill="#f0c766" stroke="#3a332c" stroke-width="4"/>',
    '  <path d="M 116 104 L 164 104 M 116 126 L 150 126" fill="none" stroke="#4d7ea8" stroke-width="3.8"/>',
    '  <!-- 心: 赤いハートのしるし -->',
    '  <path d="M 140 152 C 134 138 112 136 112 154 C 112 170 132 180 140 184 C 148 180 168 170 168 154 C 168 136 146 138 140 152 Z" fill="#e88c8c" stroke="#3a332c" stroke-width="4.6"/>',
    '  <path d="M 124 150 C 126 144 132 142 136 146" fill="none" stroke="#fad0d0" stroke-width="3.6"/>',
    '  <path d="M 106 140 C 102 144 100 150 102 154 M 174 144 C 178 150 178 158 174 162" fill="none" stroke="#e36846" stroke-width="3.4"/>',
    '  ' + sparkle(170, 42, 4.0),
    '  ' + sparkle(92, 96, 3.8),
    '</g>'
  ].join('');

  /* =========================================================
     磁 — 部品古文字「磁」: 磁鉄鉱の石（石）と、二つのコイル（兹）
     ========================================================= */
  var JISHA_SVG = [
    '<g stroke-linecap="round" stroke-linejoin="round">',
    '  <!-- 石: 磁石の鉱石 -->',
    '  <path d="M 22 168 L 16 142 L 32 110 L 26 82 L 48 64 L 72 68 L 86 90 L 82 122 L 88 150 L 80 170 Z" fill="#5d6870" stroke="#3a332c" stroke-width="5"/>',
    '  <path d="M 38 82 L 46 74 L 54 78 L 52 92 L 42 94 Z" fill="#e36846" stroke="#3a332c" stroke-width="3.2"/>',
    '  <path d="M 66 130 L 76 128 L 80 142 L 70 148 Z" fill="#4d7ea8" stroke="#3a332c" stroke-width="3.2"/>',
    '  <path d="M 40 124 C 48 118 60 120 66 126 M 48 152 C 58 146 68 148 74 156" fill="none" stroke="#8e9aa3" stroke-width="3.4"/>',
    '  <path d="M 24 104 C 16 112 16 124 24 132 M 82 150 C 92 146 96 138 94 130" fill="none" stroke="#e36846" stroke-width="3.4"/>',
    '  <!-- 兹: 上の八と一、下の二つのコイル -->',
    '  <path d="M 108 30 L 98 48 M 152 30 L 162 48" fill="none" stroke="#4d7ea8" stroke-width="5"/>',
    '  <path d="M 100 58 L 172 58" fill="none" stroke="#2d5478" stroke-width="7"/>',
    '  <path d="M 118 76 L 118 178 M 162 76 L 162 178" fill="none" stroke="#3a332c" stroke-width="10"/>',
    '  <path d="M 118 76 L 118 178 M 162 76 L 162 178" fill="none" stroke="#4d7ea8" stroke-width="5"/>',
    '  <ellipse cx="118" cy="92" rx="18" ry="8" fill="none" stroke="#3a332c" stroke-width="10"/>',
    '  <ellipse cx="118" cy="92" rx="18" ry="8" fill="none" stroke="#4d7ea8" stroke-width="5"/>',
    '  <ellipse cx="118" cy="122" rx="18" ry="8" fill="none" stroke="#3a332c" stroke-width="10"/>',
    '  <ellipse cx="118" cy="122" rx="18" ry="8" fill="none" stroke="#4d7ea8" stroke-width="5"/>',
    '  <ellipse cx="118" cy="152" rx="18" ry="8" fill="none" stroke="#3a332c" stroke-width="10"/>',
    '  <ellipse cx="118" cy="152" rx="18" ry="8" fill="none" stroke="#4d7ea8" stroke-width="5"/>',
    '  <ellipse cx="162" cy="92" rx="18" ry="8" fill="none" stroke="#3a332c" stroke-width="10"/>',
    '  <ellipse cx="162" cy="92" rx="18" ry="8" fill="none" stroke="#4d7ea8" stroke-width="5"/>',
    '  <ellipse cx="162" cy="122" rx="18" ry="8" fill="none" stroke="#3a332c" stroke-width="10"/>',
    '  <ellipse cx="162" cy="122" rx="18" ry="8" fill="none" stroke="#4d7ea8" stroke-width="5"/>',
    '  <ellipse cx="162" cy="152" rx="18" ry="8" fill="none" stroke="#3a332c" stroke-width="10"/>',
    '  <ellipse cx="162" cy="152" rx="18" ry="8" fill="none" stroke="#4d7ea8" stroke-width="5"/>',
    '  <path d="M 106 86 C 110 84 112 84 114 84 M 150 86 C 154 84 156 84 158 84 M 108 146 C 112 144 114 144 116 144 M 152 146 C 156 144 158 144 160 144" fill="none" stroke="#9fc3e0" stroke-width="3"/>',
    '  ' + sparkle(26, 62, 4.0),
    '  ' + sparkle(176, 106, 4.0),
    '</g>'
  ].join('');

  /* =========================================================
     射 — 甲骨文「射」: 弓を引きしぼる体（身）と、手にした弓矢（寸）
     ========================================================= */
  var IRU_SVG = [
    '<g stroke-linecap="round" stroke-linejoin="round">',
    '  <!-- 弓: 大きくしぼった弓 -->',
    '  <path d="M 62 46 C 30 70 30 132 62 156" fill="none" stroke="#3a332c" stroke-width="13"/>',
    '  <path d="M 62 46 C 30 70 30 132 62 156" fill="none" stroke="#9e6d43" stroke-width="7"/>',
    '  <path d="M 56 54 C 32 76 32 128 56 148" fill="none" stroke="#d4ab82" stroke-width="3"/>',
    '  <path d="M 62 46 L 118 100 L 62 156" fill="none" stroke="#3a332c" stroke-width="4"/>',
    '  <!-- 矢: 左へ放つ矢 -->',
    '  <rect x="42" y="94" width="112" height="12" rx="6" fill="#d4ab82" stroke="#3a332c" stroke-width="4.6"/>',
    '  <path d="M 54 100 L 142 100" fill="none" stroke="#fff6e8" stroke-width="3"/>',
    '  <path d="M 22 100 L 52 82 L 52 118 Z" fill="#cbd4db" stroke="#3a332c" stroke-width="4.6"/>',
    '  <path d="M 140 80 L 168 82 L 158 94 L 140 94 Z M 140 120 L 168 118 L 158 106 L 140 106 Z" fill="#e88c8c" stroke="#3a332c" stroke-width="4.2"/>',
    '  <path d="M 22 100 L 12 100" fill="none" stroke="#4d7ea8" stroke-width="4"/>',
    '  <!-- 身: 弓を引くからだ -->',
    '  <circle cx="158" cy="48" r="15" fill="#f4dec2" stroke="#3a332c" stroke-width="4.8"/>',
    '  <path d="M 144 44 C 146 28 168 26 174 40 C 166 36 156 38 154 50 C 148 52 144 50 144 44 Z" fill="#5a4636" stroke="#3a332c" stroke-width="3.6"/>',
    '  <path d="M 142 78 C 152 66 174 66 184 78 C 188 96 184 118 172 130 L 152 130 C 140 116 136 94 142 78 Z" fill="#4d7ea8" stroke="#3a332c" stroke-width="4.8"/>',
    '  <path d="M 150 86 C 162 82 172 84 178 90 M 150 104 C 162 100 172 102 178 108" fill="none" stroke="#9fc3e0" stroke-width="3.2"/>',
    '  <path d="M 150 130 L 144 164 L 160 164 L 162 134 M 170 130 L 172 162 L 184 160 L 180 128" fill="#5a4636" stroke="#3a332c" stroke-width="4.6"/>',
    '  <circle cx="48" cy="100" r="10" fill="#f4dec2" stroke="#3a332c" stroke-width="4.4"/>',
    '  <circle cx="118" cy="100" r="10" fill="#f4dec2" stroke="#3a332c" stroke-width="4.4"/>',
    '  <path d="M 112 96 C 106 90 100 88 96 90 M 124 104 C 132 108 136 116 136 122" fill="none" stroke="#f4dec2" stroke-width="5"/>',
    '  ' + sparkle(30, 44, 4.0),
    '  ' + sparkle(172, 172, 4.0),
    '</g>'
  ].join('');

  /* =========================================================
     捨 — 部品古文字「捨」: 手ばなす手（扌）と、なげこむ小屋（舎）
     ========================================================= */
  var SUTERU_SVG = [
    '<g stroke-linecap="round" stroke-linejoin="round">',
    '  <!-- 扌: 手ばなす手 -->',
    '  <path d="M 20 130 C 12 142 18 162 34 168 L 58 172 C 66 172 66 158 56 154 L 38 150 C 44 140 48 128 44 120 C 42 114 34 116 32 122 L 30 118 C 32 106 24 100 18 106 C 12 114 14 122 20 130 Z" fill="#f4dec2" stroke="#3a332c" stroke-width="4.8"/>',
    '  <path d="M 26 106 C 28 98 36 96 40 100 C 44 104 44 112 44 118 M 16 122 C 18 114 24 112 30 116" fill="#f4dec2" stroke="#3a332c" stroke-width="4.4"/>',
    '  <path d="M 32 146 C 42 142 50 136 54 130" fill="none" stroke="#e8c9a0" stroke-width="3.4"/>',
    '  <!-- 抛りあげる小石の軌跡 -->',
    '  <path d="M 58 96 C 66 70 76 54 96 44" fill="none" stroke="#4d7ea8" stroke-width="4" stroke-dasharray="2 9"/>',
    '  <circle cx="84" cy="50" r="8" fill="#cbd4db" stroke="#3a332c" stroke-width="3.6"/>',
    '  <!-- 舎: 人・土・口の小屋 -->',
    '  <path d="M 136 22 L 172 72 L 186 82 L 176 92 L 136 48 L 96 92 L 86 82 L 98 72 Z" fill="#9e6d43" stroke="#3a332c" stroke-width="5"/>',
    '  <path d="M 102 80 C 114 70 126 56 136 40 C 146 56 158 70 170 80" fill="none" stroke="#d4ab82" stroke-width="3.6"/>',
    '  <rect x="94" y="94" width="84" height="80" rx="6" fill="#fff6e8" stroke="#3a332c" stroke-width="5"/>',
    '  <rect x="94" y="94" width="84" height="16" rx="6" fill="#d4ab82" stroke="#3a332c" stroke-width="4.6"/>',
    '  <path d="M 100 102 L 172 102" fill="none" stroke="#fff6e8" stroke-width="3"/>',
    '  <path d="M 118 138 C 118 126 130 120 136 120 C 142 120 154 126 154 138 L 154 172 L 118 172 Z" fill="#5a4636" stroke="#3a332c" stroke-width="4.6"/>',
    '  <path d="M 128 146 C 132 142 140 142 144 146" fill="none" stroke="#9e6d43" stroke-width="3.4"/>',
    '  <path d="M 108 124 L 108 166 M 164 124 L 164 166" fill="none" stroke="#e7c98f" stroke-width="3.2"/>',
    '  ' + sparkle(70, 154, 4.0),
    '  ' + sparkle(178, 44, 4.0),
    '</g>'
  ].join('');

  window.APP17_V2_ITEMS.push(
    /* 皇（会意: 白＋王） */
    {
      char: '皇',
      mode: 'ideograph',
      components: [
        { glyph: '白', label: '光りかがやく日（白）' },
        { glyph: '王', label: '王のしるし（王）' }
      ],
      illustrationSvg: SUMERA_SVG
    },
    /* 紅（形声: 糸＋工） */
    {
      char: '紅',
      mode: 'phono',
      components: [
        { glyph: '糸', label: 'いとへん（糸）' },
        { glyph: '工', label: 'コウ（音）' }
      ],
      illustrationSvg: KURENAI_SVG
    },
    /* 降（形声: 阝＋夅） */
    {
      char: '降',
      mode: 'phono',
      components: [
        { glyph: '阝', label: 'こざとへん（阝）' },
        { glyph: '夅', label: 'コウ（音）' }
      ],
      illustrationSvg: KUDARU_SVG
    },
    /* 鋼（形声: 金＋岡） */
    {
      char: '鋼',
      mode: 'phono',
      components: [
        { glyph: '金', label: 'かねへん（金）' },
        { glyph: '岡', label: 'コウ（音）' }
      ],
      illustrationSvg: HAGANE_SVG
    },
    /* 刻（形声: 刀＋亥） */
    {
      char: '刻',
      mode: 'phono',
      components: [
        { glyph: '刀', label: 'りっとう（刀）' },
        { glyph: '亥', label: 'コク（音）' }
      ],
      illustrationSvg: KIZAMU_SVG
    },
    /* 穀（形声: 禾＋殻） */
    {
      char: '穀',
      mode: 'phono',
      components: [
        { glyph: '禾', label: 'のぎへん（禾）' },
        { glyph: '殻', label: 'コク（音）' }
      ],
      illustrationSvg: KOKU_SVG
    },
    /* 骨（会意: 冎＋月） */
    {
      char: '骨',
      mode: 'ideograph',
      components: [
        { glyph: '冎', label: '頭の骨（冎）' },
        { glyph: '月', label: '肉（月）' }
      ],
      illustrationSvg: HONE_SVG
    },
    /* 困（会意: 囗＋木） */
    {
      char: '困',
      mode: 'ideograph',
      components: [
        { glyph: '囗', label: '四角い囲い（囗）' },
        { glyph: '木', label: 'とじこめられた木（木）' }
      ],
      illustrationSvg: KOMARU_SVG
    },
    /* 砂（形声: 石＋少） */
    {
      char: '砂',
      mode: 'phono',
      components: [
        { glyph: '石', label: 'いしへん（石）' },
        { glyph: '少', label: 'サ（音）' }
      ],
      illustrationSvg: SUNA_SVG
    },
    /* 座（形声: 广＋坐） */
    {
      char: '座',
      mode: 'phono',
      components: [
        { glyph: '广', label: 'まだれ（广）' },
        { glyph: '坐', label: 'ザ（音）' }
      ],
      illustrationSvg: SUWARU_SVG
    },
    /* 済（形声: 氵＋斉） */
    {
      char: '済',
      mode: 'phono',
      components: [
        { glyph: '氵', label: 'さんずい（氵）' },
        { glyph: '斉', label: 'サイ（音）' }
      ],
      illustrationSvg: SUMU_SVG
    },
    /* 裁（形声: 衣＋𢦏） */
    {
      char: '裁',
      mode: 'phono',
      components: [
        { glyph: '衣', label: 'ころも（衣）' },
        { glyph: '𢦏', label: 'サイ（音）' }
      ],
      illustrationSvg: TATSU_SVG
    },
    /* 策（形声: 竹＋朿） */
    {
      char: '策',
      mode: 'phono',
      components: [
        { glyph: '竹', label: 'たけかんむり（竹）' },
        { glyph: '朿', label: 'サク（音）' }
      ],
      illustrationSvg: SAKU_SVG
    },
    /* 冊（象形） */
    {
      char: '冊',
      mode: 'pictograph',
      illustrationSvg: SATSU_SVG
    },
    /* 蚕（形声: 虫＋天） */
    {
      char: '蚕',
      mode: 'phono',
      components: [
        { glyph: '虫', label: 'いもむし（虫）' },
        { glyph: '天', label: 'サン（音）' }
      ],
      illustrationSvg: KAIKO_SVG
    },
    /* 至（象形） */
    {
      char: '至',
      mode: 'pictograph',
      illustrationSvg: '<g data-origin-fit="1" transform="translate(21.625 12.3997) scale(0.78 0.8822)">' + ITARU_SVG + '</g>'},
    /* 私（形声: 禾＋厶） */
    {
      char: '私',
      mode: 'phono',
      components: [
        { glyph: '禾', label: 'のぎへん（禾）' },
        { glyph: '厶', label: 'シ（音）' }
      ],
      illustrationSvg: WATAKUSHI_SVG
    },
    /* 姿（形声: 女＋次） */
    {
      char: '姿',
      mode: 'phono',
      components: [
        { glyph: '女', label: 'おんな（女）' },
        { glyph: '次', label: 'シ（音）' }
      ],
      illustrationSvg: SUGATA_SVG
    },
    /* 視（形声: 見＋示） */
    {
      char: '視',
      mode: 'phono',
      components: [
        { glyph: '見', label: 'みる（見）' },
        { glyph: '示', label: 'シ（音）' }
      ],
      illustrationSvg: MIRU_SVG
    },
    /* 詞（形声: 言＋司） */
    {
      char: '詞',
      mode: 'phono',
      components: [
        { glyph: '言', label: 'ごんべん（言）' },
        { glyph: '司', label: 'シ（音）' }
      ],
      illustrationSvg: '<g data-origin-fit="1" transform="translate(-16.5463 -18.5535) scale(1.0273 1.2122)">' + KOTOBA_SVG + '</g>'},
    /* 誌（形声: 言＋志） */
    {
      char: '誌',
      mode: 'phono',
      components: [
        { glyph: '言', label: 'ごんべん（言）' },
        { glyph: '志', label: 'シ（音）' }
      ],
      illustrationSvg: SHI_SVG
    },
    /* 磁（形声: 石＋兹） */
    {
      char: '磁',
      mode: 'phono',
      components: [
        { glyph: '石', label: 'いしへん（石）' },
        { glyph: '兹', label: 'ジ（音）' }
      ],
      illustrationSvg: JISHA_SVG
    },
    /* 射（会意: 身＋寸） */
    {
      char: '射',
      mode: 'ideograph',
      components: [
        { glyph: '身', label: '弓を引くからだ（身）' },
        { glyph: '寸', label: '手にした弓矢（寸）' }
      ],
      illustrationSvg: IRU_SVG
    },
    /* 捨（形声: 扌＋舎） */
    {
      char: '捨',
      mode: 'phono',
      components: [
        { glyph: '扌', label: 'てへん（扌）' },
        { glyph: '舎', label: 'シャ（音）' }
      ],
      illustrationSvg: SUTERU_SVG
    }
  );

})();
