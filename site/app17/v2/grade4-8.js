/* app17 v2 小4 人・自然・ことば・くらし（バッチ 4-8: 25字）
 * 形声: 満・約・勇・養・浴・陸・輪・冷・例・録
 * 会意: 牧・利・料・類・令・連・労
 * 象形・指事: 末・未・民・無・要・良・量・老
 * 各字の最古古文字（甲骨文・金文・小篆・部品古文字）の姿勢・重心・シルエットに一致させた
 * 図鑑トーンSVG。統一パレット（和紙 / 水 / 葉 / 木・土 / 太陽 / 金 / 肌 / 岩 / 藍 / 桃）＋墨線 #3a332c。
 * 満・輪・連・録は古文字composite boxに一致する専用1枚絵。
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

  function snow(cx, cy, r) {
    function pt(a, d) {
      return (cx + Math.cos(a) * d).toFixed(1) + ' ' + (cy + Math.sin(a) * d).toFixed(1);
    }
    var d = '';
    for (var i = 0; i < 3; i++) {
      var a = Math.PI / 3 * i + Math.PI / 6;
      d += ' M ' + pt(a, r) + ' L ' + pt(a + Math.PI, r);
    }
    return '<path d="' + d.trim() + '" fill="none" stroke="#9fc3e0" stroke-width="3.2"/>' +
      '<circle cx="' + cx + '" cy="' + cy + '" r="3" fill="#fff6e8" stroke="#3a332c" stroke-width="2.2"/>';
  }

  /* =========================================================
     牧 — 甲骨文「牧」: 左上に角のある牛、右下に手にむちを持つ人
     ========================================================= */
  var BOKU_SVG = [
    '<g stroke-linecap="round" stroke-linejoin="round">',
    '  <!-- 牛: 上に角のある牛のあたま -->',
    '  <path d="M 74 26 C 80 26 83 32 81 40 C 77 50 69 57 60 60 C 57 58 58 53 61 50 C 68 45 74 37 74 26 Z" fill="#e7c98f" stroke="#3a332c" stroke-width="4.2"/>',
    '  <path d="M 102 24 C 108 23 113 26 116 31 C 119 38 121 46 121 54 C 120 58 115 57 114 53 C 112 45 108 37 102 31 Z" fill="#e7c98f" stroke="#3a332c" stroke-width="4.2"/>',
    '  <path d="M 74 26 C 86 22 98 22 106 26 C 104 36 101 44 99 54 C 97 64 94 74 91 84 C 88 92 86 100 85 106 C 80 100 76 92 72 82 C 68 72 66 62 67 52 C 68 42 70 33 74 26 Z" fill="#9e6d43" stroke="#3a332c" stroke-width="4.8"/>',
    '  <path d="M 68 58 C 72 68 80 78 90 88 C 94 92 97 96 100 100 C 97 102 91 100 85 94 C 75 84 67 74 63 64 Z" fill="#9e6d43" stroke="#3a332c" stroke-width="4.2"/>',
    '  <path d="M 96 58 C 100 62 104 68 108 74 C 110 78 106 80 103 77 C 99 72 95 66 92 62 Z" fill="#9e6d43" stroke="#3a332c" stroke-width="4.2"/>',
    '  <circle cx="79" cy="48" r="2.8" fill="#3a332c"/>',
    '  <circle cx="92" cy="47" r="2.8" fill="#3a332c"/>',
    '  <path d="M 78 88 C 82 82 90 82 94 88 C 92 98 88 104 84 106 C 80 104 76 96 78 88 Z" fill="#f4dec2" stroke="#3a332c" stroke-width="3.8"/>',
    '  <circle cx="82" cy="93" r="1.6" fill="#3a332c"/>',
    '  <circle cx="87" cy="93" r="1.6" fill="#3a332c"/>',
    '  <!-- 攵: 下のむちを持つ手 -->',
    '  <path d="M 80 124 C 92 114 112 98 126 84 C 130 84 131 89 128 92 C 114 106 96 120 84 130 Z" fill="#d4ab82" stroke="#3a332c" stroke-width="4.4"/>',
    '  <path d="M 108 106 C 116 102 126 106 130 116 C 133 126 130 138 123 144 C 116 150 106 148 102 140 C 99 130 101 114 108 106 Z" fill="#f4dec2" stroke="#3a332c" stroke-width="4.4"/>',
    '  <path d="M 105 118 C 111 115 119 117 125 122 M 104 130 C 110 128 117 130 122 134" fill="none" stroke="#3a332c" stroke-width="3"/>',
    '  <path d="M 108 144 C 112 154 116 166 118 176 C 122 178 128 176 129 172 C 127 160 124 150 122 140 Z" fill="#4d7ea8" stroke="#3a332c" stroke-width="4.4"/>',
    '  ' + sparkle(130, 42, 3),
    '  ' + sparkle(68, 140, 3),
    '</g>'
  ].join('');

  /* =========================================================
     末 — 金文「末」: 木の先端に印を付けた指事文字（まっすぐな木）
     ========================================================= */
  var MATSU_SVG = [
    '<g stroke-linecap="round" stroke-linejoin="round">',
    '  <!-- 木: まっすぐに伸びる幹 -->',
    '  <path d="M 100 176 C 98 152 96 122 96 96 C 96 84 104 84 104 96 C 104 122 102 152 100 176 Z" fill="#9e6d43" stroke="#3a332c" stroke-width="4.8"/>',
    '  <path d="M 96 122 C 82 114 72 100 68 84 C 66 74 76 70 82 78 C 88 88 96 100 100 108 C 104 100 112 88 118 78 C 124 70 134 74 132 84 C 128 100 118 114 104 122 Z" fill="#9e6d43" stroke="#3a332c" stroke-width="4.8"/>',
    '  <!-- 先端を示す金の印（指事） -->',
    '  <path d="M 100 28 L 118 50 L 100 72 L 82 50 Z" fill="#e8b84b" stroke="#3a332c" stroke-width="4.8"/>',
    '  <path d="M 100 38 L 108 50 L 100 62 L 92 50 Z" fill="#fae39e" stroke="#b58524" stroke-width="3"/>',
    '  <path d="M 100 72 C 98 82 98 90 100 98" fill="none" stroke="#6b4527" stroke-width="4"/>',
    '  <!-- 根 -->',
    '  <path d="M 98 170 C 90 176 82 180 74 181 M 102 170 C 110 176 118 180 126 181" fill="none" stroke="#9e6d43" stroke-width="5"/>',
    '  <!-- 枝先の若葉 -->',
    '  <path d="M 60 82 C 52 74 50 64 54 54 C 64 58 70 68 70 80 Z" fill="#8fbf6a" stroke="#3a332c" stroke-width="4"/>',
    '  <path d="M 140 82 C 148 74 150 64 146 54 C 136 58 130 68 130 80 Z" fill="#8fbf6a" stroke="#3a332c" stroke-width="4"/>',
    '  ' + sparkle(154, 40, 4),
    '  ' + sparkle(46, 40, 3.6),
    '</g>'
  ].join('');

  /* =========================================================
     満 — 部品古文字「満」: 左に氵、右に艹＋一＋冂＋人＋人（あふれる水）
     ========================================================= */
  var MAN_SVG = [
    '<g stroke-linecap="round" stroke-linejoin="round">',
    '  <!-- 氵: みちる水 -->',
    '  <path d="M 30 46 C 22 62 22 78 30 94" fill="none" stroke="#5fa8cc" stroke-width="10"/>',
    '  <path d="M 30 46 C 22 62 22 78 30 94" fill="none" stroke="#3a332c" stroke-width="3.6"/>',
    '  <path d="M 46 80 C 38 96 38 112 46 128" fill="none" stroke="#9fc3e0" stroke-width="10"/>',
    '  <path d="M 46 80 C 38 96 38 112 46 128" fill="none" stroke="#3a332c" stroke-width="3.6"/>',
    '  <path d="M 28 122 C 20 138 20 154 28 170" fill="none" stroke="#5fa8cc" stroke-width="10"/>',
    '  <path d="M 28 122 C 20 138 20 154 28 170" fill="none" stroke="#3a332c" stroke-width="3.6"/>',
    '  <!-- 艹: 屋根の草 -->',
    '  <path d="M 68 44 C 64 36 64 28 68 20 C 76 26 80 34 80 44 Z" fill="#68a365" stroke="#3a332c" stroke-width="4"/>',
    '  <path d="M 98 44 C 92 34 90 26 94 16 C 102 22 106 34 106 44 Z" fill="#8fbf6a" stroke="#3a332c" stroke-width="4"/>',
    '  <path d="M 142 44 C 136 34 134 26 138 16 C 146 22 150 34 150 44 Z" fill="#8fbf6a" stroke="#3a332c" stroke-width="4"/>',
    '  <path d="M 172 44 C 168 36 168 28 172 20 C 180 26 184 34 182 44 Z" fill="#68a365" stroke="#3a332c" stroke-width="4"/>',
    '  <!-- 一: 水面のふち -->',
    '  <path d="M 72 58 C 96 54 140 54 176 58" fill="none" stroke="#3a332c" stroke-width="5"/>',
    '  <!-- 冂: いっぱいに水をためる木おけ -->',
    '  <path d="M 62 70 C 82 64 160 64 180 70 C 184 74 182 84 176 86 C 158 82 84 84 66 88 C 60 84 58 74 62 70 Z" fill="#9e6d43" stroke="#3a332c" stroke-width="4.8"/>',
    '  <path d="M 66 84 C 62 112 62 150 66 172 C 70 182 84 180 86 170 C 82 146 82 114 84 84 Z" fill="#9e6d43" stroke="#3a332c" stroke-width="4.6"/>',
    '  <path d="M 162 84 C 166 112 166 150 162 172 C 158 182 144 180 142 170 C 146 146 146 114 144 84 Z" fill="#9e6d43" stroke="#3a332c" stroke-width="4.6"/>',
    '  <!-- なみなみの水 -->',
    '  <path d="M 84 104 C 100 96 124 96 142 104 C 148 116 148 150 142 170 C 126 176 100 176 86 170 C 80 148 80 116 84 104 Z" fill="#9fc3e0" stroke="#3a332c" stroke-width="4.2"/>',
    '  <path d="M 88 108 C 104 102 122 102 138 108" fill="none" stroke="#5fa8cc" stroke-width="5"/>',
    '  <!-- 人: 水にうかぶふたり -->',
    '  <circle cx="112" cy="100" r="10" fill="#f4dec2" stroke="#3a332c" stroke-width="4"/>',
    '  <path d="M 112 110 C 104 118 98 128 94 138 M 112 110 C 120 118 126 128 130 138" fill="none" stroke="#3a332c" stroke-width="5"/>',
    '  <circle cx="136" cy="132" r="10" fill="#f8b195" stroke="#3a332c" stroke-width="4"/>',
    '  <path d="M 136 142 C 128 150 122 160 118 170 M 136 142 C 144 150 150 160 156 170" fill="none" stroke="#3a332c" stroke-width="5"/>',
    '  <!-- あふれだすしずく -->',
    '  <path d="M 172 108 C 178 114 180 122 176 128 C 168 126 168 116 172 108 Z" fill="#5fa8cc" stroke="#3a332c" stroke-width="3.6"/>',
    '  <path d="M 180 140 C 184 146 184 154 180 158 C 174 154 174 146 180 140 Z" fill="#9fc3e0" stroke="#3a332c" stroke-width="3.4"/>',
    '  ' + sparkle(144, 44, 3.6),
    '</g>'
  ].join('');

  /* =========================================================
     未 — 甲骨文「未」: 上へ三本の枝が伸びる若い木
     ========================================================= */
  var MI_SVG = [
    '<g stroke-linecap="round" stroke-linejoin="round">',
    '  <!-- 若い木: 上へ伸びる三本の枝 -->',
    '  <path d="M 100 120 C 100 98 100 76 100 44" fill="none" stroke="#9e6d43" stroke-width="6"/>',
    '  <path d="M 96 112 C 86 96 76 78 70 54 C 68 44 78 40 84 50 C 90 70 98 88 106 102 Z" fill="#8fbf6a" stroke="#3a332c" stroke-width="4.8"/>',
    '  <path d="M 104 112 C 114 96 124 78 130 54 C 132 44 122 40 116 50 C 110 70 102 88 94 102 Z" fill="#8fbf6a" stroke="#3a332c" stroke-width="4.8"/>',
    '  <path d="M 100 44 C 92 36 92 26 100 18 C 108 26 108 36 100 44 Z" fill="#68a365" stroke="#3a332c" stroke-width="4"/>',
    '  <!-- 横木（まだ実らない印） -->',
    '  <path d="M 46 124 C 70 118 130 118 154 124 C 160 128 158 138 150 138 C 128 132 72 132 50 138 C 42 138 40 128 46 124 Z" fill="#9e6d43" stroke="#3a332c" stroke-width="4.8"/>',
    '  <!-- 幹と根 -->',
    '  <path d="M 96 130 C 94 146 94 160 96 172 C 98 180 108 180 106 170 C 104 156 104 142 106 130 Z" fill="#9e6d43" stroke="#3a332c" stroke-width="4.6"/>',
    '  <path d="M 98 168 C 88 172 80 176 74 178 M 102 168 C 112 172 120 176 126 178" fill="none" stroke="#9e6d43" stroke-width="5"/>',
    '  ' + sparkle(152, 46, 3.8),
    '  ' + sparkle(46, 52, 3.6),
    '</g>'
  ].join('');

  /* =========================================================
     民 — 甲骨文「民」: 横たわる目の下に針を刺した形
     ========================================================= */
  var MIN_SVG = [
    '<g stroke-linecap="round" stroke-linejoin="round">',
    '  <!-- 目: 上に横たわる大きな目 -->',
    '  <path d="M 30 54 C 60 40 134 40 166 50 C 178 54 178 72 166 76 C 132 86 62 88 34 80 C 22 76 22 58 30 54 Z" fill="#fdfaf3" stroke="#3a332c" stroke-width="5"/>',
    '  <path d="M 60 46 C 58 58 58 72 62 84 M 120 44 C 118 58 118 72 122 84" fill="none" stroke="#3a332c" stroke-width="4"/>',
    '  <circle cx="92" cy="63" r="13" fill="#9e6d43" stroke="#3a332c" stroke-width="4.4"/>',
    '  <circle cx="92" cy="63" r="5" fill="#3a332c"/>',
    '  <circle cx="86" cy="56" r="3" fill="#fdfaf3"/>',
    '  <!-- 針: 目に刺すはりのある棒 -->',
    '  <path d="M 102 84 C 102 116 102 148 102 174 C 102 184 114 184 114 174 C 114 148 112 116 112 84 Z" fill="#8e9aa3" stroke="#3a332c" stroke-width="4.6"/>',
    '  <circle cx="107" cy="98" r="6" fill="#fdfaf3" stroke="#3a332c" stroke-width="3.6"/>',
    '  <path d="M 76 128 C 88 124 122 124 134 128 C 140 132 138 142 130 142 C 118 138 92 138 80 142 C 72 142 70 132 76 128 Z" fill="#b58524" stroke="#3a332c" stroke-width="4.6"/>',
    '  <path d="M 103 176 C 99 180 99 184 103 188 C 109 184 109 180 105 176 Z" fill="#c45c5c" stroke="#3a332c" stroke-width="3.4"/>',
    '  ' + sparkle(170, 104, 3.8),
    '</g>'
  ].join('');

  /* =========================================================
     無 — 甲骨文「無」: 両手に羽飾りを持ち、脚を広げて舞う人
     ========================================================= */
  var MU_SVG = [
    '<g stroke-linecap="round" stroke-linejoin="round">',
    '  <!-- 人: おどる人の頭と胴 -->',
    '  <circle cx="100" cy="46" r="15" fill="#f4dec2" stroke="#3a332c" stroke-width="4.8"/>',
    '  <path d="M 88 36 C 92 26 108 26 112 36" fill="none" stroke="#6b4527" stroke-width="4"/>',
    '  <path d="M 84 64 C 78 86 78 108 84 124 C 90 134 110 134 116 124 C 122 108 122 86 116 64 C 108 58 92 58 84 64 Z" fill="#e88c8c" stroke="#3a332c" stroke-width="4.8"/>',
    '  <!-- 両腕を大きく広げる -->',
    '  <path d="M 86 70 C 68 74 50 84 36 100 C 30 108 40 118 48 110 C 60 98 74 90 88 86 Z" fill="#f4a6b8" stroke="#3a332c" stroke-width="4.6"/>',
    '  <path d="M 114 70 C 132 74 150 84 164 100 C 170 108 160 118 152 110 C 140 98 126 90 112 86 Z" fill="#f4a6b8" stroke="#3a332c" stroke-width="4.6"/>',
    '  <!-- 左手の羽飾り -->',
    '  <path d="M 44 110 C 34 116 26 126 22 138 C 32 138 42 132 50 122 Z" fill="#fae39e" stroke="#3a332c" stroke-width="4"/>',
    '  <path d="M 58 118 C 52 128 48 140 48 152 C 58 148 66 138 70 126 Z" fill="#e8b84b" stroke="#3a332c" stroke-width="4"/>',
    '  <path d="M 74 124 C 72 134 72 146 76 156 C 84 150 88 138 88 126 Z" fill="#fae39e" stroke="#3a332c" stroke-width="4"/>',
    '  <!-- 右手の羽飾り -->',
    '  <path d="M 156 110 C 166 116 174 126 178 138 C 168 138 158 132 150 122 Z" fill="#fae39e" stroke="#3a332c" stroke-width="4"/>',
    '  <path d="M 142 118 C 148 128 152 140 152 152 C 142 148 134 138 130 126 Z" fill="#e8b84b" stroke="#3a332c" stroke-width="4"/>',
    '  <path d="M 126 124 C 128 134 128 146 124 156 C 116 150 112 138 112 126 Z" fill="#fae39e" stroke="#3a332c" stroke-width="4"/>',
    '  <!-- 脚を広げて舞う -->',
    '  <path d="M 94 128 C 86 142 78 156 70 168 C 62 176 72 184 82 176 C 92 164 98 148 100 138 Z" fill="#f4a6b8" stroke="#3a332c" stroke-width="4.6"/>',
    '  <path d="M 106 128 C 114 142 122 156 130 168 C 138 176 128 184 118 176 C 108 164 102 148 100 138 Z" fill="#f4a6b8" stroke="#3a332c" stroke-width="4.6"/>',
    '  <path d="M 64 176 C 58 180 54 182 50 182 M 136 176 C 142 180 146 182 150 182" fill="none" stroke="#3a332c" stroke-width="4.6"/>',
    '  ' + sparkle(176, 66, 3.8),
    '  ' + sparkle(24, 68, 3.6),
    '</g>'
  ].join('');

  /* =========================================================
     約 — 小篆「約」: 左に二つの輪の糸、右に曲がった柄のひしゃく（勺）
     ========================================================= */
  var YAKU_SVG = [
    '<g stroke-linecap="round" stroke-linejoin="round">',
    '  <!-- 糸: より合わされた糸の二つの輪 -->',
    '  <path d="M 64 44 C 46 52 40 68 54 78 C 68 88 88 78 88 62 C 88 50 78 42 64 44 Z" fill="#f4a6b8" stroke="#3a332c" stroke-width="4.8"/>',
    '  <path d="M 56 76 C 42 90 42 110 56 120 C 72 130 92 118 92 100 C 92 88 82 80 70 82 Z" fill="#fad0d0" stroke="#3a332c" stroke-width="4.8"/>',
    '  <path d="M 72 52 C 66 58 64 66 68 72" fill="none" stroke="#e88c8c" stroke-width="3.4"/>',
    '  <path d="M 72 100 C 64 108 64 116 70 122" fill="none" stroke="#f4a6b8" stroke-width="3.4"/>',
    '  <!-- 下へ垂れる糸の房 -->',
    '  <path d="M 56 120 C 48 138 44 156 46 170 C 50 178 60 176 60 168 C 60 154 64 140 70 126" fill="none" stroke="#e88c8c" stroke-width="5.4"/>',
    '  <path d="M 72 128 C 68 144 68 158 72 172 C 76 180 86 178 84 168 C 80 154 80 142 82 128" fill="none" stroke="#f4a6b8" stroke-width="5.4"/>',
    '  <path d="M 84 122 C 86 138 90 152 98 162" fill="none" stroke="#e88c8c" stroke-width="5"/>',
    '  <!-- 勺: 曲がった柄のひしゃく -->',
    '  <path d="M 148 46 C 134 56 132 74 146 86 C 160 96 178 90 178 74 C 178 60 166 46 148 46 Z" fill="#d4ab82" stroke="#3a332c" stroke-width="4.8"/>',
    '  <path d="M 160 94 C 174 110 174 132 160 150 C 150 162 136 170 124 174 C 114 178 108 170 114 164 C 124 158 138 154 148 146 C 156 134 154 116 144 106 C 138 98 148 88 158 96 Z" fill="#9e6d43" stroke="#3a332c" stroke-width="4.8"/>',
    '  <path d="M 118 120 C 130 116 144 116 156 120" fill="none" stroke="#9e6d43" stroke-width="5"/>',
    '  <circle cx="128" cy="130" r="6.4" fill="#fae39e" stroke="#3a332c" stroke-width="3.4"/>',
    '  <!-- 結び目のきらめき -->',
    '  ' + sparkle(40, 38, 3.8),
    '  ' + sparkle(176, 140, 3.6),
    '</g>'
  ].join('');

  /* =========================================================
     勇 — 小篆「勇」: 上に鐘のような甬、下にたくましい力（腕）
     ========================================================= */
  var YUU_SVG = [
    '<g stroke-linecap="round" stroke-linejoin="round">',
    '  <!-- 甬: 鐘のような重り（音を表す） -->',
    '  <path d="M 100 26 C 88 26 84 38 92 46 C 84 52 78 62 78 74 C 78 96 78 112 82 122 C 88 128 112 128 118 122 C 122 112 122 96 122 74 C 122 62 116 52 108 46 C 116 38 112 26 100 26 Z" fill="#b58524" stroke="#3a332c" stroke-width="4.8"/>',
    '  <path d="M 92 70 C 92 88 92 102 94 116 M 108 70 C 108 88 108 102 106 116" fill="none" stroke="#6b4527" stroke-width="4"/>',
    '  <path d="M 84 78 C 96 74 104 74 116 78" fill="none" stroke="#fae39e" stroke-width="3.4"/>',
    '  <circle cx="100" cy="98" r="6" fill="#fae39e" stroke="#3a332c" stroke-width="3.2"/>',
    '  <!-- 力: 曲げたたくましい腕 -->',
    '  <path d="M 54 162 C 68 156 82 152 94 150" fill="none" stroke="#3a332c" stroke-width="24"/>',
    '  <path d="M 54 162 C 68 156 82 152 94 150" fill="none" stroke="#f8b195" stroke-width="16"/>',
    '  <path d="M 94 150 C 108 156 120 164 130 172" fill="none" stroke="#3a332c" stroke-width="24"/>',
    '  <path d="M 94 150 C 108 156 120 164 130 172" fill="none" stroke="#f8b195" stroke-width="16"/>',
    '  <circle cx="134" cy="172" r="13" fill="#f4dec2" stroke="#3a332c" stroke-width="4.6"/>',
    '  <path d="M 42 168 C 46 156 56 148 70 146" fill="none" stroke="#3a332c" stroke-width="20"/>',
    '  <path d="M 42 168 C 46 156 56 148 70 146" fill="none" stroke="#4d7ea8" stroke-width="12"/>',
    '  ' + sparkle(168, 84, 3.8),
    '  ' + sparkle(32, 140, 3.6),
    '</g>'
  ].join('');

  /* =========================================================
     要 — 金文「要」: 両手を腰に当てた人の形
     ========================================================= */
  var KANAME_SVG = [
    '<g stroke-linecap="round" stroke-linejoin="round">',
    '  <!-- 両腕を上げて腰に当てる -->',
    '  <path d="M 70 104 C 54 98 40 82 34 62 C 28 52 44 44 52 56 C 60 72 74 84 88 92 Z" fill="#f8b195" stroke="#3a332c" stroke-width="4.6"/>',
    '  <path d="M 130 104 C 146 98 160 82 166 62 C 172 52 156 44 148 56 C 140 72 126 84 112 92 Z" fill="#f8b195" stroke="#3a332c" stroke-width="4.6"/>',
    '  <circle cx="36" cy="46" r="10" fill="#f4dec2" stroke="#3a332c" stroke-width="4"/>',
    '  <circle cx="164" cy="46" r="10" fill="#f4dec2" stroke="#3a332c" stroke-width="4"/>',
    '  <!-- 中央のからだ（腰） -->',
    '  <ellipse cx="100" cy="100" rx="30" ry="37" fill="#f4a6b8" stroke="#3a332c" stroke-width="4.8"/>',
    '  <path d="M 80 82 C 92 76 108 76 120 82" fill="none" stroke="#fad0d0" stroke-width="4"/>',
    '  <path d="M 78 100 C 92 94 108 94 122 100" fill="none" stroke="#fad0d0" stroke-width="4"/>',
    '  <circle cx="74" cy="102" r="9" fill="#f4dec2" stroke="#3a332c" stroke-width="4"/>',
    '  <circle cx="126" cy="102" r="9" fill="#f4dec2" stroke="#3a332c" stroke-width="4"/>',
    '  <!-- 帯と足 -->',
    '  <path d="M 66 134 C 86 130 114 130 134 134 L 138 152 C 114 156 86 156 62 152 Z" fill="#b58524" stroke="#3a332c" stroke-width="4.6"/>',
    '  <path d="M 100 152 C 88 162 74 170 62 176 C 52 182 64 190 74 184 C 86 178 98 168 104 158 Z" fill="#f8b195" stroke="#3a332c" stroke-width="4.6"/>',
    '  <path d="M 100 152 C 112 162 126 170 138 176 C 148 182 136 190 126 184 C 114 178 102 168 96 158 Z" fill="#f8b195" stroke="#3a332c" stroke-width="4.6"/>',
    '  <path d="M 58 176 C 52 180 46 182 42 182 M 142 176 C 148 180 154 182 158 182" fill="none" stroke="#3a332c" stroke-width="4.6"/>',
    '  ' + sparkle(178, 40, 3.8),
    '  ' + sparkle(20, 40, 3.6),
    '</g>'
  ].join('');

  /* =========================================================
     養 — 小篆「養」: 上に角のある羊、下に食べ物を盛る器（食）
     ========================================================= */
  var YASHINAI_SVG = [
    '<g stroke-linecap="round" stroke-linejoin="round">',
    '  <!-- 羊: 角のある羊の頭 -->',
    '  <path d="M 88 58 C 72 44 46 44 32 62 C 26 72 34 82 44 76 C 54 66 70 64 82 74 Z" fill="#d4ab82" stroke="#3a332c" stroke-width="4.6"/>',
    '  <path d="M 112 58 C 128 44 154 44 168 62 C 174 72 166 82 156 76 C 146 66 130 64 118 74 Z" fill="#d4ab82" stroke="#3a332c" stroke-width="4.6"/>',
    '  <path d="M 84 58 C 76 44 84 30 100 26 C 116 30 124 44 116 58 C 124 72 120 92 100 100 C 80 92 76 72 84 58 Z" fill="#fff6e8" stroke="#3a332c" stroke-width="4.8"/>',
    '  <path d="M 86 72 C 92 66 108 66 114 72 C 114 86 108 96 100 98 C 92 96 86 86 86 72 Z" fill="#f4dec2" stroke="#3a332c" stroke-width="3.8"/>',
    '  <circle cx="92" cy="76" r="3.6" fill="#3a332c"/>',
    '  <circle cx="108" cy="76" r="3.6" fill="#3a332c"/>',
    '  <path d="M 94 88 C 98 92 102 92 106 88" fill="none" stroke="#3a332c" stroke-width="3.4"/>',
    '  <!-- 食: ごはんを盛った器 -->',
    '  <path d="M 60 128 C 80 120 120 120 140 128 C 146 134 142 146 132 148 C 114 142 86 142 68 148 C 58 146 54 134 60 128 Z" fill="#b58524" stroke="#3a332c" stroke-width="4.8"/>',
    '  <path d="M 66 146 C 62 156 64 168 74 172 C 90 178 110 178 126 172 C 136 168 138 156 134 146 C 118 152 82 152 66 146 Z" fill="#9e6d43" stroke="#3a332c" stroke-width="4.8"/>',
    '  <path d="M 78 134 C 84 124 92 124 96 132 C 102 122 112 122 118 134 Z" fill="#fae39e" stroke="#3a332c" stroke-width="4"/>',
    '  <path d="M 84 172 C 80 176 78 180 80 184 M 116 172 C 120 176 122 180 120 184" fill="none" stroke="#6b4527" stroke-width="5"/>',
    '  <path d="M 92 174 C 96 178 104 178 108 174" fill="none" stroke="#b58524" stroke-width="4"/>',
    '  <!-- 湯気 -->',
    '  <path d="M 168 132 C 174 122 170 114 164 108 M 28 132 C 22 122 26 114 32 108" fill="none" stroke="#bce2f2" stroke-width="3.8"/>',
    '  ' + sparkle(168, 44, 3.8),
    '  ' + sparkle(32, 100, 3.4),
    '</g>'
  ].join('');

  /* =========================================================
     浴 — 小篆「浴」: 左に水、右に谷の岩と水の池
     ========================================================= */
  var YOKU_SVG = [
    '<g stroke-linecap="round" stroke-linejoin="round">',
    '  <!-- 氵: わき出る水 -->',
    '  <path d="M 30 44 C 22 66 22 88 30 110" fill="none" stroke="#5fa8cc" stroke-width="10"/>',
    '  <path d="M 30 44 C 22 66 22 88 30 110" fill="none" stroke="#3a332c" stroke-width="3.6"/>',
    '  <path d="M 46 82 C 38 104 38 126 46 148" fill="none" stroke="#9fc3e0" stroke-width="10"/>',
    '  <path d="M 46 82 C 38 104 38 126 46 148" fill="none" stroke="#3a332c" stroke-width="3.6"/>',
    '  <path d="M 28 130 C 20 146 20 160 28 172" fill="none" stroke="#5fa8cc" stroke-width="10"/>',
    '  <path d="M 28 130 C 20 146 20 160 28 172" fill="none" stroke="#3a332c" stroke-width="3.6"/>',
    '  <!-- 谷: 左右の岩 -->',
    '  <path d="M 72 52 C 60 56 54 70 56 88 C 58 104 64 120 62 140 C 60 156 62 170 70 178 C 78 184 92 180 92 170 C 90 152 84 134 84 116 C 84 98 86 80 84 64 Z" fill="#8e9aa3" stroke="#3a332c" stroke-width="4.8"/>',
    '  <path d="M 160 52 C 172 56 178 70 176 88 C 174 104 168 120 170 140 C 172 156 170 170 162 178 C 154 184 140 180 140 170 C 142 152 148 134 148 116 C 148 98 146 80 148 64 Z" fill="#cbd4db" stroke="#3a332c" stroke-width="4.8"/>',
    '  <path d="M 64 96 C 70 102 74 110 74 120 M 166 128 C 160 134 156 142 156 150" fill="none" stroke="#5d6870" stroke-width="3.6"/>',
    '  <!-- 上から落ちる水 -->',
    '  <path d="M 100 42 C 94 58 94 74 100 88 C 108 96 122 96 130 88 C 136 74 136 58 130 42 C 120 36 110 36 100 42 Z" fill="#9fc3e0" stroke="#3a332c" stroke-width="4.6"/>',
    '  <path d="M 116 88 C 112 100 112 110 116 120" fill="none" stroke="#5fa8cc" stroke-width="6"/>',
    '  <!-- 谷底の池（口） -->',
    '  <path d="M 96 122 C 96 116 104 114 112 116 C 122 112 134 112 140 116 C 146 118 146 128 144 136 C 146 150 144 162 138 168 C 124 172 106 172 96 166 C 94 152 94 136 96 122 Z" fill="#5fa8cc" stroke="#3a332c" stroke-width="4.4"/>',
    '  <path d="M 108 132 C 116 128 124 128 132 132" fill="none" stroke="#bce2f2" stroke-width="3.6"/>',
    '  <path d="M 106 150 C 116 146 126 146 134 150" fill="none" stroke="#bce2f2" stroke-width="3.6"/>',
    '  <path d="M 102 50 C 100 58 100 66 104 72" fill="none" stroke="#fff6e8" stroke-width="3.4"/>',
    '  ' + sparkle(174, 40, 3.6),
    '</g>'
  ].join('');

  /* =========================================================
     利 — 甲骨文「利」: 左にたわわな稲（禾）、右に曲がった包丁（刀）
     ========================================================= */
  var RI_SVG = [
    '<g stroke-linecap="round" stroke-linejoin="round">',
    '  <!-- 禾: たわわに実った稲 -->',
    '  <path d="M 78 172 C 76 140 74 104 76 72 C 78 56 88 54 90 68 C 92 100 90 140 88 172 Z" fill="#68a365" stroke="#3a332c" stroke-width="4.8"/>',
    '  <path d="M 82 70 C 82 52 92 40 108 34 C 114 32 118 40 112 46 C 100 54 94 64 92 78 Z" fill="#e8b84b" stroke="#3a332c" stroke-width="4.6"/>',
    '  <path d="M 90 46 C 100 40 112 40 120 46 C 116 54 104 58 94 56 Z" fill="#fae39e" stroke="#3a332c" stroke-width="4"/>',
    '  <path d="M 80 106 C 62 100 48 88 40 74 C 52 70 68 78 82 92 Z" fill="#8fbf6a" stroke="#3a332c" stroke-width="4.6"/>',
    '  <path d="M 84 128 C 102 122 116 110 124 96 C 112 92 96 100 84 114 Z" fill="#8fbf6a" stroke="#3a332c" stroke-width="4.6"/>',
    '  <path d="M 78 168 C 62 174 50 178 40 180 M 88 168 C 100 174 112 178 122 180" fill="none" stroke="#9e6d43" stroke-width="5"/>',
    '  <!-- 刀: 曲がった刃の包丁 -->',
    '  <path d="M 146 48 C 138 60 138 80 148 96 C 154 104 160 114 158 132 C 156 152 146 168 140 176 C 136 184 152 184 160 174 C 168 154 176 132 176 108 C 176 82 172 62 160 48 Z" fill="#cbd4db" stroke="#3a332c" stroke-width="4.8"/>',
    '  <path d="M 148 58 C 144 78 152 96 162 112 C 152 120 148 140 150 160" fill="none" stroke="#fdfaf3" stroke-width="3.2"/>',
    '  <path d="M 160 46 C 166 34 176 28 184 30 C 182 40 174 50 166 56 Z" fill="#9e6d43" stroke="#3a332c" stroke-width="4.4"/>',
    '  ' + sparkle(44, 56, 3.8),
    '  ' + sparkle(170, 100, 3.6),
    '</g>'
  ].join('');

  /* =========================================================
     陸 — 甲骨文「陸」: 左に丘（阝）、右に土の上に立つ人を二段重ね
     ========================================================= */
  var RIKU_SVG = [
    '<g stroke-linecap="round" stroke-linejoin="round">',
    '  <!-- 阝: 左の細い丘（洞穴つき） -->',
    '  <path d="M 74 27 C 82 36 89 46 89 58 C 89 70 80 78 78 90 C 76 102 86 112 84 124 C 82 132 77 137 73 141 C 69 130 68 118 68 104 C 68 92 73 82 76 70 C 78 58 72 48 70 38 C 69 32 71 28 74 27 Z" fill="#9e6d43" stroke="#3a332c" stroke-width="4.6"/>',
    '  <ellipse cx="79" cy="49" rx="3" ry="5.5" fill="#fdfaf3"/>',
    '  <ellipse cx="80" cy="79" rx="3" ry="5.5" fill="#fdfaf3"/>',
    '  <ellipse cx="78" cy="107" rx="3" ry="5.5" fill="#fdfaf3"/>',
    '  <path d="M 72 27 C 71 25 74 25 76 28 Z" fill="#68a365" stroke="#3a332c" stroke-width="3"/>',
    '  <!-- 上の土: 角のある土の山 -->',
    '  <path d="M 111 25 C 117 24 124 26 127 29 L 125 34 C 121 32 114 32 110 33 Z" fill="#c9915a" stroke="#3a332c" stroke-width="4"/>',
    '  <path d="M 97 36 C 99 39 100 42 101 44 C 110 42 121 42 127 44 C 129 42 130 39 131 36 C 133 39 133 49 130 51 C 120 49 108 49 100 51 C 96 49 95 39 97 36 Z" fill="#c9915a" stroke="#3a332c" stroke-width="4.2"/>',
    '  <path d="M 110 31 C 113 38 116 50 116 62 C 117 69 117 72 114 74 C 111 72 109 66 108 58 C 107 48 107 38 110 31 Z" fill="#c9915a" stroke="#3a332c" stroke-width="4.2"/>',
    '  <path d="M 114 66 C 111 75 106 84 100 90 C 98 93 103 96 106 93 C 112 86 117 77 120 68 Z" fill="#c9915a" stroke="#3a332c" stroke-width="4.2"/>',
    '  <path d="M 115 66 C 117 76 121 86 126 92 C 128 95 131 92 130 88 C 126 80 122 72 120 64 Z" fill="#c9915a" stroke="#3a332c" stroke-width="4.2"/>',
    '  <!-- 下の土: 足をふんばる土の山 -->',
    '  <path d="M 90 116 C 92 120 94 122 96 124 C 106 121 118 121 124 124 C 126 122 128 119 129 116 C 131 119 131 130 128 132 C 118 130 102 130 92 133 C 88 130 88 119 90 116 Z" fill="#9e6d43" stroke="#3a332c" stroke-width="4.2"/>',
    '  <path d="M 103 126 C 106 132 107 138 106 142 L 114 142 C 113 136 112 130 111 126 Z" fill="#9e6d43" stroke="#3a332c" stroke-width="4"/>',
    '  <path d="M 108 136 C 104 146 98 155 94 164 C 93 168 98 170 101 165 C 106 156 111 145 114 137 Z" fill="#9e6d43" stroke="#3a332c" stroke-width="4.2"/>',
    '  <path d="M 112 136 C 114 148 116 160 116 174 C 118 177 124 175 123 170 C 122 154 119 142 118 135 Z" fill="#9e6d43" stroke="#3a332c" stroke-width="4.2"/>',
    '  <path d="M 114 140 C 119 143 123 147 126 152 C 125 156 120 154 116 148 Z" fill="#9e6d43" stroke="#3a332c" stroke-width="3.8"/>',
    '  <circle cx="109" cy="40" r="2" fill="#3a332c"/>',
    '  <circle cx="119" cy="40" r="2" fill="#3a332c"/>',
    '  <circle cx="103" cy="122" r="2" fill="#3a332c"/>',
    '  <circle cx="113" cy="122" r="2" fill="#3a332c"/>',
    '  ' + sparkle(126, 104, 3),
    '  ' + sparkle(79, 152, 3),
    '</g>'
  ].join('');

  /* =========================================================
     良 — 甲骨文「良」: 上の二本の穂が立つ、はかる器
     ========================================================= */
  var RYOU_SVG = [
    '<g stroke-linecap="round" stroke-linejoin="round">',
    '  <!-- 上の二本の穂 -->',
    '  <path d="M 88 86 C 80 72 72 58 68 46 M 112 86 C 120 72 128 58 132 46" fill="none" stroke="#b58524" stroke-width="5"/>',
    '  <path d="M 68 46 C 60 38 56 28 60 20 C 70 24 76 34 74 46 Z" fill="#e8b84b" stroke="#3a332c" stroke-width="4.2"/>',
    '  <path d="M 66 54 C 56 50 48 42 44 34 C 54 34 64 40 70 48 Z" fill="#fae39e" stroke="#3a332c" stroke-width="3.8"/>',
    '  <path d="M 72 68 C 62 64 54 56 50 48 C 60 48 70 54 76 62 Z" fill="#fae39e" stroke="#3a332c" stroke-width="3.8"/>',
    '  <path d="M 132 46 C 140 38 144 28 140 20 C 130 24 124 34 126 46 Z" fill="#e8b84b" stroke="#3a332c" stroke-width="4.2"/>',
    '  <path d="M 134 54 C 144 50 152 42 156 34 C 146 34 136 40 130 48 Z" fill="#fae39e" stroke="#3a332c" stroke-width="3.8"/>',
    '  <path d="M 128 68 C 138 64 146 56 150 48 C 140 48 130 54 124 62 Z" fill="#fae39e" stroke="#3a332c" stroke-width="3.8"/>',
    '  <!-- はかる器 -->',
    '  <path d="M 68 88 C 66 80 76 76 86 78 C 96 74 110 74 120 78 C 130 76 138 82 136 90 C 140 106 138 122 130 132 C 114 138 84 138 68 132 C 62 120 64 102 68 88 Z" fill="#9e6d43" stroke="#3a332c" stroke-width="4.8"/>',
    '  <path d="M 76 90 C 92 86 110 86 126 90" fill="none" stroke="#b58524" stroke-width="5"/>',
    '  <path d="M 80 108 C 94 104 108 104 122 108" fill="none" stroke="#d4ab82" stroke-width="3.6"/>',
    '  <!-- 器の脚 -->',
    '  <path d="M 80 132 C 70 144 62 158 58 172 C 54 180 68 184 74 176 C 80 164 88 150 96 138 Z" fill="#9e6d43" stroke="#3a332c" stroke-width="4.6"/>',
    '  <path d="M 122 132 C 134 142 146 156 152 170 C 158 180 144 184 136 176 C 128 164 116 150 106 138 Z" fill="#9e6d43" stroke="#3a332c" stroke-width="4.6"/>',
    '  ' + sparkle(164, 44, 3.8),
    '  ' + sparkle(36, 62, 3.6),
    '</g>'
  ].join('');

  /* =========================================================
     料 — 金文「料」: 左にこぼれた米、右にます（斗）
     ========================================================= */
  var RYOU2_SVG = [
    '<g stroke-linecap="round" stroke-linejoin="round">',
    '  <!-- 米: こぼれた米 -->',
    '  <path d="M 74 86 C 74 110 74 134 74 158" fill="none" stroke="#b58524" stroke-width="5.4"/>',
    '  <path d="M 40 122 C 56 122 92 122 108 122" fill="none" stroke="#b58524" stroke-width="5.4"/>',
    '  <path d="M 46 94 C 58 106 70 118 82 130 M 102 94 C 90 106 78 118 66 130" fill="none" stroke="#b58524" stroke-width="5.4"/>',
    '  <path d="M 46 150 C 58 138 70 126 82 114 M 102 150 C 90 138 78 126 66 114" fill="none" stroke="#b58524" stroke-width="5.4"/>',
    '  <ellipse cx="74" cy="80" rx="7" ry="9" fill="#fae39e" stroke="#3a332c" stroke-width="3.4"/>',
    '  <ellipse cx="74" cy="164" rx="7" ry="9" fill="#fae39e" stroke="#3a332c" stroke-width="3.4"/>',
    '  <ellipse cx="34" cy="122" rx="9" ry="7" fill="#fae39e" stroke="#3a332c" stroke-width="3.4"/>',
    '  <ellipse cx="114" cy="122" rx="9" ry="7" fill="#fae39e" stroke="#3a332c" stroke-width="3.4"/>',
    '  <ellipse cx="40" cy="88" rx="8" ry="7" fill="#e8b84b" stroke="#3a332c" stroke-width="3.4"/>',
    '  <ellipse cx="108" cy="156" rx="8" ry="7" fill="#e8b84b" stroke="#3a332c" stroke-width="3.4"/>',
    '  <!-- 斗: ます -->',
    '  <path d="M 122 86 C 126 74 142 68 158 70 C 174 72 180 84 176 98 C 172 114 156 124 138 122 C 126 120 120 104 122 86 Z" fill="#9e6d43" stroke="#3a332c" stroke-width="4.8"/>',
    '  <path d="M 130 92 C 144 84 160 84 172 90" fill="none" stroke="#b58524" stroke-width="5"/>',
    '  <path d="M 164 72 C 170 60 176 48 180 36 C 184 30 172 26 168 34 C 162 46 156 58 150 68 Z" fill="#9e6d43" stroke="#3a332c" stroke-width="4.6"/>',
    '  <ellipse cx="144" cy="104" rx="7" ry="5" fill="#fae39e" stroke="#3a332c" stroke-width="3"/>',
    '  ' + sparkle(176, 116, 3.6),
    '</g>'
  ].join('');

  /* =========================================================
     量 — 甲骨文「量」: 上に重り（口）、中に袋いっぱいの穀物、下に脚
     ========================================================= */
  var RYOU3_SVG = [
    '<g stroke-linecap="round" stroke-linejoin="round">',
    '  <!-- 重り（口） -->',
    '  <path d="M 84 34 C 82 28 88 24 94 24 C 104 22 114 22 122 24 C 128 26 128 34 126 40 C 128 50 126 60 122 66 C 110 70 96 70 86 66 C 80 60 80 48 84 34 Z" fill="#e8b84b" stroke="#3a332c" stroke-width="4.8"/>',
    '  <path d="M 92 38 C 102 34 110 34 118 38" fill="none" stroke="#fae39e" stroke-width="3.6"/>',
    '  <!-- 袋の口を結ぶ紐 -->',
    '  <path d="M 100 66 C 98 78 96 86 94 94 M 104 66 C 106 78 108 86 110 94" fill="none" stroke="#6b4527" stroke-width="4.6"/>',
    '  <path d="M 78 88 C 88 82 112 82 122 88 C 116 96 104 98 100 96 C 96 98 84 96 78 88 Z" fill="#b58524" stroke="#3a332c" stroke-width="4.4"/>',
    '  <!-- 袋（東）に詰まった穀物 -->',
    '  <path d="M 100 96 C 78 100 64 116 66 136 C 68 152 82 162 100 164 C 118 162 132 152 134 136 C 136 116 122 100 100 96 Z" fill="#f4dec2" stroke="#3a332c" stroke-width="4.8"/>',
    '  <path d="M 100 98 C 100 118 100 140 100 162" fill="none" stroke="#b58524" stroke-width="5"/>',
    '  <path d="M 72 128 C 86 122 114 122 128 128" fill="none" stroke="#b58524" stroke-width="5"/>',
    '  <path d="M 78 114 C 88 108 112 108 122 114" fill="none" stroke="#d4ab82" stroke-width="3.6"/>',
    '  <circle cx="100" cy="140" r="6" fill="#fae39e" stroke="#3a332c" stroke-width="3.2"/>',
    '  <!-- 脚 -->',
    '  <path d="M 92 162 C 82 170 74 175 68 178 C 62 182 74 188 82 182 C 90 175 98 168 104 164 Z" fill="#9e6d43" stroke="#3a332c" stroke-width="4.6"/>',
    '  <path d="M 108 162 C 118 170 126 175 132 178 C 138 182 126 188 118 182 C 110 175 102 168 96 164 Z" fill="#9e6d43" stroke="#3a332c" stroke-width="4.6"/>',
    '  ' + sparkle(36, 40, 3.8),
    '  ' + sparkle(168, 60, 3.6),
    '</g>'
  ].join('');

  /* =========================================================
     輪 — 部品古文字「輪」: 左に車（荷車と車輪）、右に侖（屋根と並べた板）
     ========================================================= */
  var RIN_SVG = [
    '<g stroke-linecap="round" stroke-linejoin="round">',
    '  <!-- 車: 荷車と車輪 -->',
    '  <path d="M 18 58 C 34 52 62 52 78 58 C 84 62 82 72 74 72 C 60 68 36 68 22 72 C 14 72 12 62 18 58 Z" fill="#9e6d43" stroke="#3a332c" stroke-width="4.6"/>',
    '  <path d="M 46 58 C 46 88 46 118 46 148" fill="none" stroke="#9e6d43" stroke-width="7"/>',
    '  <path d="M 22 94 C 34 90 58 90 70 94 C 74 98 72 106 66 106 C 56 102 36 102 26 106 C 20 106 18 98 22 94 Z" fill="#b58524" stroke="#3a332c" stroke-width="4.4"/>',
    '  <circle cx="46" cy="142" r="27" fill="#fff6e8" stroke="#3a332c" stroke-width="5"/>',
    '  <circle cx="46" cy="142" r="18" fill="none" stroke="#9e6d43" stroke-width="5.4"/>',
    '  <path d="M 46 116 L 46 168 M 20 142 L 72 142 M 28 124 C 38 134 54 150 64 160 M 64 124 C 54 134 38 150 28 160" fill="none" stroke="#9e6d43" stroke-width="3.6"/>',
    '  <circle cx="46" cy="142" r="7" fill="#e8b84b" stroke="#3a332c" stroke-width="3.6"/>',
    '  <!-- 侖: 屋根（音を表す） -->',
    '  <path d="M 138 26 C 152 36 168 54 178 72 C 180 78 170 82 164 78 C 150 62 126 48 112 42 C 104 38 132 22 138 26 Z" fill="#4d7ea8" stroke="#3a332c" stroke-width="4.8"/>',
    '  <path d="M 128 42 C 138 38 148 36 156 36" fill="none" stroke="#9fc3e0" stroke-width="3.4"/>',
    '  <!-- 並べた板 -->',
    '  <path d="M 100 76 C 104 70 114 70 116 76 C 118 100 118 140 116 174 C 112 180 102 180 100 174 C 98 140 98 100 100 76 Z" fill="#d4ab82" stroke="#3a332c" stroke-width="4.4"/>',
    '  <path d="M 118 74 C 122 68 132 68 134 74 C 136 100 136 140 134 174 C 130 180 120 180 118 174 C 116 140 116 100 118 74 Z" fill="#c08f5b" stroke="#3a332c" stroke-width="4.4"/>',
    '  <path d="M 136 74 C 140 68 150 68 152 74 C 154 100 154 140 152 174 C 148 180 138 180 136 174 C 134 140 134 100 136 74 Z" fill="#d4ab82" stroke="#3a332c" stroke-width="4.4"/>',
    '  <path d="M 154 76 C 158 70 168 70 170 76 C 172 100 172 140 170 174 C 166 180 156 180 154 174 C 152 140 152 100 154 76 Z" fill="#c08f5b" stroke="#3a332c" stroke-width="4.4"/>',
    '  <path d="M 96 102 C 118 98 152 98 172 102" fill="none" stroke="#6b4527" stroke-width="5"/>',
    '  <path d="M 98 150 C 118 146 152 146 170 150" fill="none" stroke="#6b4527" stroke-width="5"/>',
    '  ' + sparkle(172, 34, 3.6),
    '  ' + sparkle(24, 110, 3.4),
    '</g>'
  ].join('');

  /* =========================================================
     類 — 小篆「類」: 左上に米、左下に犬、右に頭（頁）
     ========================================================= */
  var RUI_SVG = [
    '<g stroke-linecap="round" stroke-linejoin="round">',
    '  <!-- 米: 左上の米 -->',
    '  <path d="M 68 48 C 68 62 68 76 68 90 M 44 70 C 54 70 82 70 94 70 M 50 54 C 58 62 78 78 86 86 M 86 54 C 78 62 58 78 50 86" fill="none" stroke="#b58524" stroke-width="4.6"/>',
    '  <ellipse cx="68" cy="44" rx="6" ry="7" fill="#fae39e" stroke="#3a332c" stroke-width="3.2"/>',
    '  <ellipse cx="68" cy="94" rx="6" ry="7" fill="#fae39e" stroke="#3a332c" stroke-width="3.2"/>',
    '  <ellipse cx="40" cy="70" rx="7" ry="6" fill="#fae39e" stroke="#3a332c" stroke-width="3.2"/>',
    '  <ellipse cx="98" cy="70" rx="7" ry="6" fill="#fae39e" stroke="#3a332c" stroke-width="3.2"/>',
    '  <!-- 犬: 左下の犬 -->',
    '  <path d="M 52 176 C 46 160 48 144 60 136 C 68 132 84 132 92 138 C 100 146 100 160 94 176 Z" fill="#9e6d43" stroke="#3a332c" stroke-width="4.8"/>',
    '  <circle cx="78" cy="124" r="15" fill="#9e6d43" stroke="#3a332c" stroke-width="4.8"/>',
    '  <path d="M 66 112 C 58 106 52 110 54 118 C 58 124 66 124 70 120 Z" fill="#6b4527" stroke="#3a332c" stroke-width="4"/>',
    '  <path d="M 84 136 C 90 144 94 154 96 164" fill="none" stroke="#6b4527" stroke-width="4.4"/>',
    '  <circle cx="86" cy="121" r="3.6" fill="#3a332c"/>',
    '  <path d="M 88 128 C 94 128 96 132 92 136" fill="none" stroke="#3a332c" stroke-width="4"/>',
    '  <!-- 頁: 右上の頭（音を表す） -->',
    '  <path d="M 118 46 C 134 42 154 42 168 46 C 174 50 174 58 166 60 C 150 56 134 56 120 60 C 112 58 112 50 118 46 Z" fill="#b58524" stroke="#3a332c" stroke-width="4.6"/>',
    '  <path d="M 118 66 C 114 74 114 86 120 92 C 128 100 158 100 166 92 C 172 86 172 74 168 66 C 156 60 130 60 118 66 Z" fill="#f4dec2" stroke="#3a332c" stroke-width="4.8"/>',
    '  <path d="M 130 74 C 140 72 148 72 156 74 M 130 86 C 140 84 148 84 156 86" fill="none" stroke="#3a332c" stroke-width="4"/>',
    '  <path d="M 130 106 C 122 130 118 154 116 174 C 114 182 128 182 130 174 C 132 154 136 130 144 112 Z" fill="#f4dec2" stroke="#3a332c" stroke-width="4.8"/>',
    '  <path d="M 152 108 C 158 132 160 156 160 174 C 160 182 174 180 172 172 C 172 154 170 130 164 108 Z" fill="#f4dec2" stroke="#3a332c" stroke-width="4.8"/>',
    '  ' + sparkle(170, 44, 3.6),
    '</g>'
  ].join('');

  /* =========================================================
     令 — 甲骨文「令」: 上に神の言葉を告げる屋根（亼）、下にひざまずく人（卩）
     ========================================================= */
  var REI_SVG = [
    '<g stroke-linecap="round" stroke-linejoin="round">',
    '  <!-- 亼: 神の言葉を告げる屋根 -->',
    '  <path d="M 100 28 C 106 28 112 36 118 48 C 128 64 138 80 144 92 C 148 100 134 104 128 96 C 118 80 106 60 100 48 C 94 60 82 80 72 96 C 66 104 52 100 56 92 C 62 80 74 62 84 46 C 90 34 94 28 100 28 Z" fill="#b58524" stroke="#3a332c" stroke-width="4.8"/>',
    '  <path d="M 78 76 C 92 70 108 70 122 76" fill="none" stroke="#6b4527" stroke-width="5"/>',
    '  <!-- 卩: ひざまずいて聞く人 -->',
    '  <circle cx="104" cy="108" r="14" fill="#f4dec2" stroke="#3a332c" stroke-width="4.8"/>',
    '  <path d="M 104 122 C 92 126 82 136 80 148 C 78 160 88 170 100 168 C 112 166 122 172 130 178 C 138 182 148 176 142 168 C 132 156 114 146 104 138 C 110 136 118 136 124 138 C 132 142 140 148 146 144 C 152 138 144 130 134 130 C 124 130 112 126 104 122 Z" fill="#4d7ea8" stroke="#3a332c" stroke-width="4.6"/>',
    '  <path d="M 82 150 C 90 146 100 148 108 154" fill="none" stroke="#9fc3e0" stroke-width="3.6"/>',
    '  <path d="M 100 122 C 100 130 100 136 100 142" fill="none" stroke="#3a332c" stroke-width="4"/>',
    '  <!-- 前に伸ばした腕 -->',
    '  <path d="M 112 136 C 126 146 140 156 152 164" fill="none" stroke="#3a332c" stroke-width="15"/>',
    '  <path d="M 112 136 C 126 146 140 156 152 164" fill="none" stroke="#f4dec2" stroke-width="8"/>',
    '  <circle cx="154" cy="166" r="8" fill="#f4dec2" stroke="#3a332c" stroke-width="4"/>',
    '  ' + sparkle(168, 56, 3.8),
    '  ' + sparkle(44, 60, 3.6),
    '</g>'
  ].join('');

  /* =========================================================
     冷 — 小篆「冷」: 左に氷（冫）、右に令（屋根と丸まる人の形）
     ========================================================= */
  var REI2_SVG = [
    '<g stroke-linecap="round" stroke-linejoin="round">',
    '  <!-- 冫: 氷のしずく -->',
    '  <path d="M 34 48 C 26 62 26 78 34 92 C 42 82 44 64 34 48 Z" fill="#bce2f2" stroke="#3a332c" stroke-width="4.6"/>',
    '  <path d="M 40 106 C 30 122 30 140 40 154 C 50 142 52 122 40 106 Z" fill="#9fc3e0" stroke="#3a332c" stroke-width="4.6"/>',
    '  <path d="M 34 56 C 32 66 32 76 34 84" fill="none" stroke="#fff6e8" stroke-width="3.2"/>',
    '  <!-- 令: 屋根の下で丸まる人 -->',
    '  <path d="M 128 34 C 134 34 140 42 146 54 C 154 70 164 86 170 96 C 174 104 160 108 154 100 C 146 86 134 66 128 54 C 122 66 110 86 102 100 C 96 108 82 104 86 96 C 92 86 104 68 112 52 C 118 40 122 34 128 34 Z" fill="#9fc3e0" stroke="#3a332c" stroke-width="4.8"/>',
    '  <path d="M 104 90 C 118 84 138 84 152 90" fill="none" stroke="#2d5478" stroke-width="5"/>',
    '  <circle cx="126" cy="116" r="13" fill="#f4dec2" stroke="#3a332c" stroke-width="4.6"/>',
    '  <path d="M 126 130 C 110 134 100 144 102 154 C 104 164 120 170 136 164 C 150 158 158 166 162 176 C 166 182 178 178 172 168 C 164 152 144 140 126 130 Z" fill="#4d7ea8" stroke="#3a332c" stroke-width="4.6"/>',
    '  <path d="M 108 146 C 114 140 122 138 130 140" fill="none" stroke="#bce2f2" stroke-width="3.6"/>',
    '  <!-- 雪 -->',
    '  ' + snow(60, 46, 12),
    '  ' + snow(74, 168, 10),
    '  ' + snow(172, 56, 9),
    '</g>'
  ].join('');

  /* =========================================================
     例 — 小篆「例」: 左に亻、中に並べた札（列）、右に包丁（刂）
     ========================================================= */
  var REI3_SVG = [
    '<g stroke-linecap="round" stroke-linejoin="round">',
    '  <!-- 亻: 立つ人 -->',
    '  <circle cx="44" cy="52" r="13" fill="#f4dec2" stroke="#3a332c" stroke-width="4.6"/>',
    '  <path d="M 44 66 C 34 86 30 112 32 136 C 34 158 34 172 30 180 C 28 186 44 186 46 178 C 52 160 50 132 52 108 C 56 90 60 78 62 70 Z" fill="#4d7ea8" stroke="#3a332c" stroke-width="4.8"/>',
    '  <path d="M 38 108 C 44 104 50 104 54 108" fill="none" stroke="#9fc3e0" stroke-width="3.6"/>',
    '  <!-- 歹: ならべた札 -->',
    '  <path d="M 78 60 C 82 54 128 54 134 60 C 136 66 132 72 126 72 C 112 68 92 68 82 72 C 74 72 74 64 78 60 Z" fill="#b58524" stroke="#3a332c" stroke-width="4.6"/>',
    '  <path d="M 84 82 C 84 76 100 76 100 82 L 98 126 C 98 132 84 132 84 126 Z" fill="#d4ab82" stroke="#3a332c" stroke-width="4.4"/>',
    '  <path d="M 106 78 C 106 72 122 72 122 78 L 120 126 C 120 132 106 132 106 126 Z" fill="#c08f5b" stroke="#3a332c" stroke-width="4.4"/>',
    '  <path d="M 128 82 C 128 76 140 76 140 82 L 140 122 C 140 128 128 128 128 122 Z" fill="#d4ab82" stroke="#3a332c" stroke-width="4.4"/>',
    '  <path d="M 78 102 C 96 98 124 98 142 102" fill="none" stroke="#6b4527" stroke-width="4.4"/>',
    '  <path d="M 84 144 C 84 138 124 138 124 144 L 122 168 C 122 174 84 174 84 168 Z" fill="#9e6d43" stroke="#3a332c" stroke-width="4.6"/>',
    '  <path d="M 96 150 C 104 148 112 148 120 150" fill="none" stroke="#d4ab82" stroke-width="3.6"/>',
    '  <!-- 刂: 立つ包丁 -->',
    '  <path d="M 152 70 C 148 98 148 126 152 148 C 156 152 168 152 168 142 C 166 118 164 94 162 70 C 160 62 152 62 152 70 Z" fill="#cbd4db" stroke="#3a332c" stroke-width="4.6"/>',
    '  <path d="M 158 150 C 156 158 156 166 160 172 C 166 178 178 174 176 166 C 172 160 168 156 164 150 Z" fill="#9e6d43" stroke="#3a332c" stroke-width="4.4"/>',
    '  <path d="M 154 84 C 156 104 156 124 154 140" fill="none" stroke="#fdfaf3" stroke-width="3"/>',
    '  ' + sparkle(172, 46, 3.6),
    '</g>'
  ].join('');

  /* =========================================================
     連 — 部品古文字「連」: 右上に車、左下から右下へ曲がる道（辶）
     ========================================================= */
  var REN_SVG = [
    '<g stroke-linecap="round" stroke-linejoin="round">',
    '  <!-- 辶: 曲がりくねった道 -->',
    '  <path d="M 30 78 C 14 92 14 112 28 128 C 40 142 46 156 46 168 C 52 180 80 184 108 180 C 136 176 162 180 174 170 C 182 162 172 152 158 156 C 132 162 96 158 72 156 C 66 148 64 128 54 112 C 46 98 38 86 30 78 Z" fill="#d4ab82" stroke="#3a332c" stroke-width="4.8"/>',
    '  <ellipse cx="52" cy="166" rx="5" ry="4" fill="#8e9aa3" stroke="#3a332c" stroke-width="3"/>',
    '  <ellipse cx="86" cy="176" rx="5" ry="4" fill="#8e9aa3" stroke="#3a332c" stroke-width="3"/>',
    '  <ellipse cx="146" cy="168" rx="5" ry="4" fill="#8e9aa3" stroke="#3a332c" stroke-width="3"/>',
    '  <path d="M 122 180 C 126 174 132 172 138 174" fill="none" stroke="#8fbf6a" stroke-width="3.6"/>',
    '  <!-- 車: 荷車 -->',
    '  <path d="M 74 40 C 88 34 150 34 164 40 C 170 44 168 54 160 54 C 146 50 96 50 80 54 C 72 54 70 44 74 40 Z" fill="#9e6d43" stroke="#3a332c" stroke-width="4.6"/>',
    '  <path d="M 86 54 C 84 68 84 84 88 96 C 94 102 144 102 150 96 C 154 84 154 68 152 54" fill="none" stroke="#9e6d43" stroke-width="6"/>',
    '  <path d="M 100 56 C 98 70 98 86 100 98 M 128 56 C 130 70 130 86 128 98" fill="none" stroke="#9e6d43" stroke-width="5.4"/>',
    '  <path d="M 84 76 C 100 72 136 72 152 76" fill="none" stroke="#b58524" stroke-width="5"/>',
    '  <circle cx="118" cy="132" r="29" fill="#fff6e8" stroke="#3a332c" stroke-width="5"/>',
    '  <circle cx="118" cy="132" r="19" fill="none" stroke="#9e6d43" stroke-width="5.4"/>',
    '  <path d="M 118 106 L 118 158 M 91 132 L 145 132 M 99 112 C 109 122 128 142 138 152 M 138 112 C 128 122 109 142 99 152" fill="none" stroke="#9e6d43" stroke-width="3.6"/>',
    '  <circle cx="118" cy="132" r="7" fill="#e8b84b" stroke="#3a332c" stroke-width="3.6"/>',
    '  ' + sparkle(172, 46, 3.6),
    '  ' + sparkle(24, 110, 3.4),
    '</g>'
  ].join('');

  /* =========================================================
     老 — 甲骨文「老」: 長い髪を垂らし、かがんで杖をつく老人
     ========================================================= */
  var ROU_SVG = [
    '<g stroke-linecap="round" stroke-linejoin="round">',
    '  <!-- 風に流れる白髪（三本） -->',
    '  <path d="M 96 48 C 88 38 80 26 78 14 C 84 20 92 32 100 44 Z" fill="#eef0ec" stroke="#3a332c" stroke-width="4"/>',
    '  <path d="M 104 44 C 104 32 108 20 114 14 C 116 24 112 36 110 46 Z" fill="#fdfaf3" stroke="#3a332c" stroke-width="4"/>',
    '  <path d="M 114 46 C 122 36 134 28 146 26 C 140 36 128 48 118 56 Z" fill="#eef0ec" stroke="#3a332c" stroke-width="4"/>',
    '  <!-- 顔と長いひげ -->',
    '  <circle cx="106" cy="62" r="15" fill="#f4dec2" stroke="#3a332c" stroke-width="4.8"/>',
    '  <path d="M 96 72 C 88 86 78 100 68 112 C 78 110 92 98 102 82 Z" fill="#fdfaf3" stroke="#3a332c" stroke-width="4"/>',
    '  <circle cx="100" cy="60" r="3.4" fill="#3a332c"/>',
    '  <circle cx="112" cy="60" r="3.4" fill="#3a332c"/>',
    '  <path d="M 102 71 C 106 74 110 74 114 71" fill="none" stroke="#3a332c" stroke-width="3.4"/>',
    '  <!-- かがんだからだと杖 -->',
    '  <path d="M 104 78 C 94 88 80 98 72 110 C 64 122 62 138 66 150 C 70 158 82 158 86 150 C 92 136 102 124 116 116 C 126 110 132 98 130 88 Z" fill="#9e6d43" stroke="#3a332c" stroke-width="4.8"/>',
    '  <path d="M 74 112 C 66 124 60 140 58 156 C 56 168 54 174 52 178" fill="none" stroke="#b58524" stroke-width="5.2"/>',
    '  <circle cx="54" cy="176" r="5" fill="#b58524" stroke="#3a332c" stroke-width="3.4"/>',
    '  <!-- 杖を握る腕 -->',
    '  <path d="M 96 104 C 84 110 74 118 66 128" fill="none" stroke="#3a332c" stroke-width="16"/>',
    '  <path d="M 96 104 C 84 110 74 118 66 128" fill="none" stroke="#f8b195" stroke-width="9"/>',
    '  <!-- 脚 -->',
    '  <path d="M 86 146 C 80 158 74 168 68 176 C 62 182 74 188 80 182 C 88 172 94 160 98 150 Z" fill="#6b4527" stroke="#3a332c" stroke-width="4.6"/>',
    '  <path d="M 102 146 C 104 158 108 168 112 178 C 116 184 128 180 124 172 C 120 162 116 152 112 142 Z" fill="#6b4527" stroke="#3a332c" stroke-width="4.6"/>',
    '  ' + sparkle(156, 42, 3.8),
    '  ' + sparkle(34, 60, 3.4),
    '</g>'
  ].join('');

  /* =========================================================
     労 — 小篆「労」: 上に二つの炎（火）、下に力強い腕と重い枠（力）
     ========================================================= */
  var ROU2_SVG = [
    '<g stroke-linecap="round" stroke-linejoin="round">',
    '  <!-- 火: 左のたき火 -->',
    '  <path d="M 34 92 C 48 84 78 84 92 92 C 96 96 94 106 86 106 C 72 100 54 100 40 106 C 32 106 30 96 34 92 Z" fill="#6b4527" stroke="#3a332c" stroke-width="4.4"/>',
    '  <path d="M 64 24 C 56 38 48 50 42 60 C 52 68 66 66 74 58 C 78 46 72 34 64 24 Z" fill="#e36846" stroke="#3a332c" stroke-width="4.4"/>',
    '  <path d="M 82 34 C 82 44 84 54 90 60 C 90 52 88 42 86 32 Z" fill="#e8b84b" stroke="#3a332c" stroke-width="3.8"/>',
    '  <path d="M 46 40 C 44 48 44 56 48 62 C 52 56 52 46 50 38 Z" fill="#e8b84b" stroke="#3a332c" stroke-width="3.8"/>',
    '  <!-- 火: 右のたき火 -->',
    '  <path d="M 110 92 C 124 84 154 84 168 92 C 172 96 170 106 162 106 C 148 100 130 100 116 106 C 108 106 106 96 110 92 Z" fill="#6b4527" stroke="#3a332c" stroke-width="4.4"/>',
    '  <path d="M 140 24 C 132 38 124 50 118 60 C 128 68 142 66 150 58 C 154 46 148 34 140 24 Z" fill="#e36846" stroke="#3a332c" stroke-width="4.4"/>',
    '  <path d="M 158 34 C 158 44 160 54 166 60 C 166 52 164 42 162 32 Z" fill="#e8b84b" stroke="#3a332c" stroke-width="3.8"/>',
    '  <path d="M 122 40 C 120 48 120 56 124 62 C 128 56 128 46 126 38 Z" fill="#e8b84b" stroke="#3a332c" stroke-width="3.8"/>',
    '  <!-- 力: 重い岩をささえる腕 -->',
    '  <path d="M 118 108 C 134 104 154 106 166 114 C 174 120 170 136 160 140 C 144 144 126 140 114 132 C 108 126 110 112 118 108 Z" fill="#8e9aa3" stroke="#3a332c" stroke-width="4.8"/>',
    '  <path d="M 124 114 C 136 110 150 112 160 116" fill="none" stroke="#cbd4db" stroke-width="3.6"/>',
    '  <path d="M 56 152 C 72 160 86 164 98 164" fill="none" stroke="#3a332c" stroke-width="26"/>',
    '  <path d="M 56 152 C 72 160 86 164 98 164" fill="none" stroke="#f8b195" stroke-width="17"/>',
    '  <path d="M 98 164 C 110 152 120 140 126 130" fill="none" stroke="#3a332c" stroke-width="24"/>',
    '  <path d="M 98 164 C 110 152 120 140 126 130" fill="none" stroke="#f8b195" stroke-width="15"/>',
    '  <circle cx="128" cy="124" r="13" fill="#f4dec2" stroke="#3a332c" stroke-width="4.6"/>',
    '  <path d="M 44 156 C 48 144 58 138 72 136" fill="none" stroke="#3a332c" stroke-width="20"/>',
    '  <path d="M 44 156 C 48 144 58 138 72 136" fill="none" stroke="#4d7ea8" stroke-width="12"/>',
    '  ' + sparkle(176, 46, 3.6),
    '  ' + sparkle(28, 52, 3.4),
    '</g>'
  ].join('');

  /* =========================================================
     録 — 部品古文字「録」: 左に金、右上に彐（手の道具）、右下に水
     ========================================================= */
  var ROKU_SVG = [
    '<g stroke-linecap="round" stroke-linejoin="round">',
    '  <!-- 金: 金色の金属のかたまり -->',
    '  <path d="M 48 40 C 40 52 34 64 30 74 C 40 80 58 80 66 74 C 60 62 56 50 54 40 C 52 32 46 32 48 40 Z" fill="#e8b84b" stroke="#3a332c" stroke-width="4.6"/>',
    '  <path d="M 40 74 C 34 96 32 132 36 162 C 40 174 62 174 66 162 C 70 132 66 96 58 74 C 54 66 44 66 40 74 Z" fill="#e8b84b" stroke="#3a332c" stroke-width="4.8"/>',
    '  <path d="M 44 100 C 48 126 50 148 50 166" fill="none" stroke="#fae39e" stroke-width="4"/>',
    '  <circle cx="28" cy="112" r="8" fill="#e8b84b" stroke="#3a332c" stroke-width="3.8"/>',
    '  <circle cx="26" cy="140" r="7" fill="#b58524" stroke="#3a332c" stroke-width="3.8"/>',
    '  <path d="M 34 54 C 38 50 44 48 50 50" fill="none" stroke="#fae39e" stroke-width="3.4"/>',
    '  <!-- 彐: 櫛のような道具（音を表す） -->',
    '  <path d="M 92 28 C 114 22 152 22 172 28 C 180 32 178 44 168 44 C 150 40 116 40 98 44 C 88 42 86 32 92 28 Z" fill="#9e6d43" stroke="#3a332c" stroke-width="4.6"/>',
    '  <path d="M 100 44 C 120 40 146 40 164 44 C 172 48 170 58 162 58 C 146 54 122 54 104 58 C 96 56 94 48 100 44 Z" fill="#d4ab82" stroke="#3a332c" stroke-width="4.4"/>',
    '  <path d="M 104 58 C 102 66 102 72 106 76 C 118 80 150 80 160 76 C 164 72 164 64 162 58 C 146 54 122 54 104 58 Z" fill="#9e6d43" stroke="#3a332c" stroke-width="4.6"/>',
    '  <path d="M 94 32 C 88 44 88 62 96 74" fill="none" stroke="#fae39e" stroke-width="3.4"/>',
    '  <!-- 水: わき出る水（音を表す） -->',
    '  <path d="M 112 86 C 104 98 106 110 118 118 C 130 126 134 138 128 150 C 124 158 112 160 108 166 C 104 174 120 180 132 174 C 144 164 146 146 136 132 C 128 120 124 110 128 98 Z" fill="#5fa8cc" stroke="#3a332c" stroke-width="4.8"/>',
    '  <path d="M 150 92 C 144 102 146 112 156 120 C 168 130 174 144 170 156 C 168 166 156 170 152 172 C 150 176 160 180 168 174 C 180 164 184 146 176 130 C 170 116 164 106 166 94 Z" fill="#9fc3e0" stroke="#3a332c" stroke-width="4.6"/>',
    '  <path d="M 138 106 C 142 112 144 120 142 126" fill="none" stroke="#bce2f2" stroke-width="3.4"/>',
    '  ' + sparkle(172, 56, 3.6),
    '</g>'
  ].join('');

  window.APP17_V2_ITEMS.push(
    /* 牧（会意: 牛＋攵） */
    {
      char: '牧',
      mode: 'ideograph',
      components: [
        { glyph: '牛', label: 'うし（牛）' },
        { glyph: '攵', label: 'むちを手に持つ（攵）' }
      ],
      illustrationSvg: BOKU_SVG
    },
    /* 末（指事: 木＋印） */
    {
      char: '末',
      mode: 'pictograph',
      components: [
        { glyph: '木', label: 'き（木）' },
        { glyph: '一', label: '先端を示す印（一）' }
      ],
      illustrationSvg: '<g data-origin-fit="1" transform="translate(7.5533 -14.1735) scale(0.9272 1.0941)">' + MATSU_SVG + '</g>'},
    /* 満（形声: 氵＋㒼） */
    {
      char: '満',
      mode: 'phono',
      components: [
        { glyph: '氵', label: '水（氵）' },
        { glyph: '㒼', label: 'マン（音）' }
      ],
      illustrationSvg: MAN_SVG
    },
    /* 未（象形: 若い木） */
    {
      char: '未',
      mode: 'pictograph',
      components: [
        { glyph: '木', label: 'き（木）' }
      ],
      illustrationSvg: '<g data-origin-fit="1" transform="translate(14.1012 0.5411) scale(0.8601 1.0149)">' + MI_SVG + '</g>'},
    /* 民（象形: 目＋針） */
    {
      char: '民',
      mode: 'pictograph',
      components: [
        { glyph: '目', label: '目（目）' },
        { glyph: '針', label: '目に刺す針' }
      ],
      illustrationSvg: MIN_SVG
    },
    /* 無（象形: 人＋羽） */
    {
      char: '無',
      mode: 'pictograph',
      components: [
        { glyph: '人', label: 'おどる人（大）' },
        { glyph: '羽', label: '両手の羽飾り（羽）' }
      ],
      illustrationSvg: MU_SVG
    },
    /* 約（形声: 糸＋勺） */
    {
      char: '約',
      mode: 'phono',
      components: [
        { glyph: '糸', label: 'いと（糸）' },
        { glyph: '勺', label: 'ヤク（音）' }
      ],
      illustrationSvg: '<g data-origin-fit="1" transform="translate(-5.2159 -18.0275) scale(0.9653 1.1391)">' + YAKU_SVG + '</g>'},
    /* 勇（形声: 力＋甬） */
    {
      char: '勇',
      mode: 'phono',
      components: [
        { glyph: '力', label: 'ちから（力）' },
        { glyph: '甬', label: 'ユウ（音）' }
      ],
      illustrationSvg: YUU_SVG
    },
    /* 要（象形: 腰に手を当てた人） */
    {
      char: '要',
      mode: 'pictograph',
      components: [
        { glyph: '人', label: '人' },
        { glyph: '手', label: '腰に当てた両手（手）' }
      ],
      illustrationSvg: KANAME_SVG
    },
    /* 養（形声: 食＋羊） */
    {
      char: '養',
      mode: 'phono',
      components: [
        { glyph: '食', label: 'たべもの（食）' },
        { glyph: '羊', label: 'ヨウ（音）' }
      ],
      illustrationSvg: YASHINAI_SVG
    },
    /* 浴（形声: 氵＋谷） */
    {
      char: '浴',
      mode: 'phono',
      components: [
        { glyph: '氵', label: '水（氵）' },
        { glyph: '谷', label: 'ヨク（音）' }
      ],
      illustrationSvg: YOKU_SVG
    },
    /* 利（会意: 禾＋刀） */
    {
      char: '利',
      mode: 'ideograph',
      components: [
        { glyph: '禾', label: 'いね（禾）' },
        { glyph: '刀', label: 'かたな（刀）' }
      ],
      illustrationSvg: RI_SVG
    },
    /* 陸（形声: 阝＋坴） */
    {
      char: '陸',
      mode: 'phono',
      components: [
        { glyph: '阝', label: 'おか（阝）' },
        { glyph: '坴', label: 'リク（音）' }
      ],
      illustrationSvg: RIKU_SVG
    },
    /* 良（象形: はかる器） */
    {
      char: '良',
      mode: 'pictograph',
      components: [
        { glyph: '口', label: 'はかる器（口）' }
      ],
      illustrationSvg: '<g data-origin-fit="1" transform="translate(9.522 6.9216) scale(0.78 0.9199)">' + RYOU_SVG + '</g>'},
    /* 料（会意: 米＋斗） */
    {
      char: '料',
      mode: 'ideograph',
      components: [
        { glyph: '米', label: 'こめ（米）' },
        { glyph: '斗', label: 'ます（斗）' }
      ],
      illustrationSvg: RYOU2_SVG
    },
    /* 量（象形: 東＋口） */
    {
      char: '量',
      mode: 'pictograph',
      components: [
        { glyph: '東', label: 'ふくろ（東）' },
        { glyph: '口', label: 'はかりの重り（口）' }
      ],
      illustrationSvg: '<g data-origin-fit="1" transform="translate(19.4607 3.4038) scale(0.7908 0.9332)">' + RYOU3_SVG + '</g>'},
    /* 輪（形声: 車＋侖） */
    {
      char: '輪',
      mode: 'phono',
      components: [
        { glyph: '車', label: 'くるま（車）' },
        { glyph: '侖', label: 'リン（音）' }
      ],
      illustrationSvg: RIN_SVG
    },
    /* 類（会意: 米＋犬＋頁） */
    {
      char: '類',
      mode: 'ideograph',
      components: [
        { glyph: '頁', label: 'あたま（頁）' },
        { glyph: '米', label: 'こめ（米）' },
        { glyph: '犬', label: 'いぬ（犬）' }
      ],
      illustrationSvg: RUI_SVG
    },
    /* 令（会意: 亼＋卩） */
    {
      char: '令',
      mode: 'ideograph',
      components: [
        { glyph: '亼', label: '神の言葉を告げる屋根（亼）' },
        { glyph: '卩', label: 'ひざまずく人（卩）' }
      ],
      illustrationSvg: '<g data-origin-fit="1" transform="translate(10.1414 -3.5608) scale(0.8469 0.9993)">' + REI_SVG + '</g>'},
    /* 冷（形声: 冫＋令） */
    {
      char: '冷',
      mode: 'phono',
      components: [
        { glyph: '冫', label: 'こおり（冫）' },
        { glyph: '令', label: 'レイ（音）' }
      ],
      illustrationSvg: REI2_SVG
    },
    /* 例（形声: 亻＋列） */
    {
      char: '例',
      mode: 'phono',
      components: [
        { glyph: '亻', label: 'ひと（亻）' },
        { glyph: '列', label: 'レイ（音）' }
      ],
      illustrationSvg: REI3_SVG
    },
    /* 連（会意: 車＋辶） */
    {
      char: '連',
      mode: 'ideograph',
      components: [
        { glyph: '車', label: 'くるま（車）' },
        { glyph: '辶', label: 'みち（辶）' }
      ],
      illustrationSvg: REN_SVG
    },
    /* 老（象形: 長い髪の老人） */
    {
      char: '老',
      mode: 'pictograph',
      components: [
        { glyph: '人', label: 'おとしより（人）' },
        { glyph: '髪', label: '長い髪（髪）' }
      ],
      illustrationSvg: '<g data-origin-fit="1" transform="translate(25.744 11.9873) scale(0.78 0.8866)">' + ROU_SVG + '</g>'},
    /* 労（会意: 火＋力） */
    {
      char: '労',
      mode: 'ideograph',
      components: [
        { glyph: '火', label: '二つの火（火）' },
        { glyph: '力', label: 'ちから（力）' }
      ],
      illustrationSvg: '<g data-origin-fit="1" transform="translate(-1.0184 -9.74) scale(0.9894 1.1675)">' + ROU2_SVG + '</g>'},
    /* 録（形声: 金＋彔） */
    {
      char: '録',
      mode: 'phono',
      components: [
        { glyph: '金', label: 'かねへん（金）' },
        { glyph: '彔', label: 'ロク（音）' }
      ],
      illustrationSvg: ROKU_SVG
    }
  );

})();
