/* app17 v2 小3 自然・気象・地形・植物・鉱物（バッチ 3-1: 22字）
 * 形声（15字）: 温・銀・根・暑・植・深・鉄・湯・波・坂・洋・葉・陽・緑・流
 *   共通パーツ合成: 暑＝日+者、深＝氵+穴+木、湯＝氵+昜、洋＝氵+羊
 *   専用1枚絵: 温・銀・根・植・鉄・波・坂・葉・陽・緑・流
 * 会意（5字）: 岸・炭・島・畑・氷
 *   共通パーツ合成: 炭＝山+厂+火、畑＝火+田 / 専用1枚絵: 岸・島・氷
 * 象形（2字）: 州・羊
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
     温 — 甲骨文「溫」: 湯気の立つ入れもの（日＋皿）に、そそぐ水（氵）
     ========================================================= */
  var WARM_SVG = [
    '<g stroke-linecap="round" stroke-linejoin="round">',
    '  <!-- 左のそそぐ水（氵） -->',
    '  <path d="M 38 46 C 43 52 46 62 46 70 C 46 80 42 86 36 86 C 30 86 26 80 26 72 C 26 62 31 52 38 46 Z" fill="#5fa8cc" stroke="#3a332c" stroke-width="4.4"/>',
    '  <path d="M 30 98 C 35 104 38 114 38 122 C 38 132 34 138 28 138 C 22 138 18 132 18 124 C 18 114 23 104 30 98 Z" fill="#5fa8cc" stroke="#3a332c" stroke-width="4.4"/>',
    '  <path d="M 38 144 C 43 150 46 160 46 168 C 46 178 42 184 36 184 C 30 184 26 178 26 170 C 26 160 31 150 38 144 Z" fill="#5fa8cc" stroke="#3a332c" stroke-width="4.4"/>',
    '  <!-- 右上のあたたかい日（昷の日） -->',
    '  <circle cx="162" cy="48" r="16" fill="#fae39e" stroke="#3a332c" stroke-width="4.4"/>',
    '  <path d="M 162 24 L 162 30 M 162 66 L 162 72 M 136 48 L 142 48 M 180 48 L 186 48" fill="none" stroke="#e8b84b" stroke-width="5"/>',
    '  <!-- 立ちのぼる湯気 -->',
    '  <path d="M 86 108 C 74 92 94 80 86 64 C 78 50 92 40 88 28" fill="none" stroke="#3a332c" stroke-width="11"/>',
    '  <path d="M 86 108 C 74 92 94 80 86 64 C 78 50 92 40 88 28" fill="none" stroke="#f8b195" stroke-width="6"/>',
    '  <path d="M 112 112 C 100 96 120 84 112 66 C 104 52 118 42 114 30" fill="none" stroke="#3a332c" stroke-width="11"/>',
    '  <path d="M 112 112 C 100 96 120 84 112 66 C 104 52 118 42 114 30" fill="none" stroke="#f8b195" stroke-width="6"/>',
    '  <path d="M 138 108 C 128 92 146 82 140 66 C 134 52 146 44 142 34" fill="none" stroke="#3a332c" stroke-width="11"/>',
    '  <path d="M 138 108 C 128 92 146 82 140 66 C 134 52 146 44 142 34" fill="none" stroke="#f8b195" stroke-width="6"/>',
    '  <!-- 湯をわかす入れもの（皿） -->',
    '  <path d="M 84 176 L 100 176 L 98 186 L 86 186 Z" fill="#9e6d43" stroke="#3a332c" stroke-width="4"/>',
    '  <path d="M 126 176 L 142 176 L 140 186 L 128 186 Z" fill="#9e6d43" stroke="#3a332c" stroke-width="4"/>',
    '  <path d="M 60 116 C 64 146 76 168 94 176 C 106 182 122 182 134 176 C 152 168 162 146 166 116 Z" fill="#d4ab82" stroke="#3a332c" stroke-width="5"/>',
    '  <path d="M 74 152 C 90 162 132 162 152 152" fill="none" stroke="#9e6d43" stroke-width="3.8"/>',
    '  <ellipse cx="113" cy="116" rx="53" ry="14" fill="#f4dec2" stroke="#3a332c" stroke-width="5"/>',
    '  <ellipse cx="113" cy="117" rx="41" ry="9" fill="#f8b195" stroke="#e88c8c" stroke-width="3.4"/>',
    '  <circle cx="98" cy="116" r="4.6" fill="#fff6e8" stroke="#3a332c" stroke-width="2.6"/>',
    '  <circle cx="126" cy="119" r="3.6" fill="#fff6e8" stroke="#3a332c" stroke-width="2.4"/>',
    '  ' + sparkle(54, 66, 4.2),
    '</g>'
  ].join('');

  /* =========================================================
     銀 — 小篆「銀」: ぎんの地金（金）と、ぎんの鏡（艮）
     ========================================================= */
  var GIN_SVG = [
    '<g stroke-linecap="round" stroke-linejoin="round">',
    '  <!-- 左のぎんの地金（金） -->',
    '  <path d="M 36 86 L 56 48 L 78 86 Z" fill="#cbd4db" stroke="#3a332c" stroke-width="4.8"/>',
    '  <path d="M 46 74 L 56 58 L 66 74 Z" fill="#eef0ec"/>',
    '  <rect x="30" y="86" width="54" height="30" rx="9" fill="#cbd4db" stroke="#3a332c" stroke-width="4.8"/>',
    '  <rect x="24" y="118" width="66" height="30" rx="9" fill="#eef0ec" stroke="#3a332c" stroke-width="4.8"/>',
    '  <rect x="18" y="150" width="78" height="34" rx="10" fill="#cbd4db" stroke="#3a332c" stroke-width="4.8"/>',
    '  <path d="M 40 101 L 74 101" fill="none" stroke="#eef0ec" stroke-width="4"/>',
    '  <path d="M 34 133 L 80 133" fill="none" stroke="#ffffff" stroke-width="4"/>',
    '  <path d="M 30 167 L 84 167" fill="none" stroke="#eef0ec" stroke-width="4"/>',
    '  ' + sparkle(104, 58, 5.6),
    '  <!-- 右のぎんの鏡（艮） -->',
    '  <ellipse cx="148" cy="70" rx="32" ry="40" fill="#cbd4db" stroke="#3a332c" stroke-width="5"/>',
    '  <ellipse cx="148" cy="70" rx="20" ry="27" fill="#eef0ec" stroke="#8e9aa3" stroke-width="3.4"/>',
    '  <path d="M 136 54 C 132 62 132 76 136 86" fill="none" stroke="#ffffff" stroke-width="4"/>',
    '  <rect x="139" y="106" width="18" height="56" rx="9" fill="#cbd4db" stroke="#3a332c" stroke-width="4.6"/>',
    '  <ellipse cx="148" cy="168" rx="22" ry="10" fill="#eef0ec" stroke="#3a332c" stroke-width="4.6"/>',
    '  ' + sparkle(178, 118, 4.6),
    '  ' + sparkle(108, 124, 4),
    '</g>'
  ].join('');

  /* =========================================================
     根 — 小篆「根」: 木の下に、土の中へのびる根（艮）
     ========================================================= */
  var NE_SVG = [
    '<g stroke-linecap="round" stroke-linejoin="round">',
    '  <!-- 地面の土 -->',
    '  <path d="M 16 120 C 60 114 140 114 184 120 L 184 172 C 182 182 172 186 160 186 L 40 186 C 28 186 18 182 16 172 Z" fill="#d4ab82" stroke="#3a332c" stroke-width="4.8"/>',
    '  <!-- 土の中の根（艮） -->',
    '  <path d="M 94 122 C 88 140 74 156 52 170 C 44 176 38 168 46 160 C 66 146 76 134 82 120 Z" fill="#9e6d43" stroke="#3a332c" stroke-width="4.4"/>',
    '  <path d="M 96 122 C 96 144 98 162 96 180 C 102 162 108 144 106 122 Z" fill="#9e6d43" stroke="#3a332c" stroke-width="4.4"/>',
    '  <path d="M 104 122 C 116 138 136 154 158 166 C 166 170 162 180 152 174 C 130 162 112 146 100 128 Z" fill="#9e6d43" stroke="#3a332c" stroke-width="4.4"/>',
    '  <path d="M 112 128 C 132 132 150 138 166 146 C 172 150 168 156 160 152 C 142 146 126 140 112 136 Z" fill="#9e6d43" stroke="#3a332c" stroke-width="4"/>',
    '  <path d="M 84 134 C 74 148 64 156 56 162 C 52 158 56 152 62 148 C 70 142 78 136 84 130 Z" fill="#9e6d43" stroke="#3a332c" stroke-width="3.8"/>',
    '  <path d="M 136 152 C 144 160 152 166 160 172" fill="none" stroke="#3a332c" stroke-width="9"/>',
    '  <path d="M 136 152 C 144 160 152 166 160 172" fill="none" stroke="#9e6d43" stroke-width="4.2"/>',
    '  <circle cx="74" cy="178" r="6" fill="#cbd4db" stroke="#3a332c" stroke-width="3.6"/>',
    '  <circle cx="150" cy="180" r="5" fill="#cbd4db" stroke="#3a332c" stroke-width="3.4"/>',
    '  <!-- 地面の草 -->',
    '  <path d="M 40 118 C 38 108 40 102 46 98 C 46 106 48 112 48 118 Z" fill="#8fbf6a" stroke="#3a332c" stroke-width="3.4"/>',
    '  <path d="M 150 118 C 148 108 150 102 156 98 C 156 106 158 112 158 118 Z" fill="#8fbf6a" stroke="#3a332c" stroke-width="3.4"/>',
    '  <!-- 木（木）の幹と枝 -->',
    '  <path d="M 78 122 C 82 106 86 94 88 76 L 104 76 C 106 94 112 106 116 122 Z" fill="#9e6d43" stroke="#3a332c" stroke-width="4.8"/>',
    '  <path d="M 96 94 C 86 82 76 74 64 70 M 96 98 C 108 86 120 80 132 76" fill="none" stroke="#3a332c" stroke-width="10"/>',
    '  <path d="M 96 94 C 86 82 76 74 64 70 M 96 98 C 108 86 120 80 132 76" fill="none" stroke="#9e6d43" stroke-width="4.6"/>',
    '  <!-- こんもりした葉 -->',
    '  <path d="M 58 74 C 42 62 44 42 60 34 C 66 18 88 12 100 24 C 114 12 136 20 138 38 C 154 46 152 68 136 76 C 126 86 108 86 98 78 C 88 86 68 86 58 74 Z" fill="#68a365" stroke="#3a332c" stroke-width="4.8"/>',
    '  <path d="M 70 44 C 76 34 88 30 96 34" fill="none" stroke="#8fbf6a" stroke-width="4"/>',
    '  <path d="M 112 42 C 122 42 132 48 136 56" fill="none" stroke="#8fbf6a" stroke-width="4"/>',
    '  ' + sparkle(160, 50, 4.4),
    '</g>'
  ].join('');

  /* =========================================================
     植 — 小篆「植」: まっすぐな支柱（直）を立てて、木のなえをうえる
     ========================================================= */
  var UERU_SVG = [
    '<g stroke-linecap="round" stroke-linejoin="round">',
    '  <!-- 甲骨文の部品「木」: 左に立つ、根をはった木 -->',
    '  <path d="M 44 184 C 45 150 46 118 46 92 L 46 24 C 46 16 52 16 52 24 L 54 92 C 54 118 56 150 58 184 Z" fill="#9e6d43" stroke="#3a332c" stroke-width="4.6"/>',
    '  <path d="M 46 112 C 34 88 20 62 11 37 C 18 36 24 40 28 46 C 36 64 44 82 52 100 Z" fill="#9e6d43" stroke="#3a332c" stroke-width="4.6"/>',
    '  <path d="M 50 106 C 58 84 68 62 80 42 C 85 36 88 40 85 46 C 75 66 65 88 57 112 Z" fill="#9e6d43" stroke="#3a332c" stroke-width="4.6"/>',
    '  <path d="M 48 146 C 36 158 24 172 9.5 182 C 19 185 26 183 32 177 C 40 168 46 160 54 154 Z" fill="#9e6d43" stroke="#3a332c" stroke-width="4.6"/>',
    '  <path d="M 54 148 C 62 158 72 168 82 176 C 84 182 78 184 72 180 C 64 172 56 164 50 156 Z" fill="#9e6d43" stroke="#3a332c" stroke-width="4.6"/>',
    '  <path d="M 46 162 L 46 184 C 46 189 54 189 54 184 L 54 162 Z" fill="#9e6d43" stroke="#3a332c" stroke-width="4.6"/>',
    '  <path d="M 49 44 C 49 72 49 100 50 130" fill="none" stroke="#d4ab82" stroke-width="3.2"/>',
    '  <ellipse cx="50" cy="126" rx="3.2" ry="6" fill="#6b4527" stroke="#3a332c" stroke-width="2.6"/>',
    '  <path d="M 26 60 C 32 72 38 84 44 94 M 68 64 C 64 76 60 88 56 100" fill="none" stroke="#d4ab82" stroke-width="2.8"/>',
    '  <!-- 木にそっと添えた小さな若葉 -->',
    '  <path d="M 53 96 C 58 86 66 82 72 84 C 68 92 61 98 54 100 Z" fill="#8fbf6a" stroke="#3a332c" stroke-width="3.6"/>',
    '  <path d="M 44 86 C 37 78 29 76 24 79 C 29 86 36 91 43 92 Z" fill="#68a365" stroke="#3a332c" stroke-width="3.6"/>',
    '  <!-- 甲骨文の部品「直」: 右に立つ、まっすぐな柱と大きな目 -->',
    '  <path d="M 143 98 L 144 20 C 144 9 157 9 157 20 L 156 100 Z" fill="#d4ab82" stroke="#3a332c" stroke-width="4.8"/>',
    '  <path d="M 146 34 L 156 34 M 146 58 L 156 58 M 146 82 L 156 82" fill="none" stroke="#e8b84b" stroke-width="3.4"/>',
    '  <circle cx="150.5" cy="13" r="4.2" fill="#e8b84b" stroke="#3a332c" stroke-width="3.2"/>',
    '  <!-- まっすぐな柱をながめる大きな目 -->',
    '  <path d="M 96 192 C 88 174 87 148 96 130 C 110 110 140 99 168 96 C 179 96 188 100 192 106 C 189 128 173 148 150 164 C 130 178 112 190 96 192 Z" fill="#fff6e8" stroke="#3a332c" stroke-width="4.8"/>',
    '  <circle cx="139" cy="139" r="23" fill="#5fa8cc" stroke="#3a332c" stroke-width="4.4"/>',
    '  <circle cx="139" cy="139" r="10" fill="#2d5478" stroke="#3a332c" stroke-width="3.4"/>',
    '  <circle cx="132" cy="131" r="4.5" fill="#fff6e8" stroke="#3a332c" stroke-width="2.6"/>',
    '  <circle cx="147" cy="148" r="2.6" fill="#bce2f2"/>',
    '  <path d="M 108 149 C 112 154 116 158 121 162 M 102 168 C 106 173 110 178 114 183" fill="none" stroke="#bce2f2" stroke-width="3.4"/>',
    '  <path d="M 168 112 C 172 116 176 119 180 121" fill="none" stroke="#fae39e" stroke-width="3.4"/>',
    '  ' + sparkle(112, 118, 4.2),
    '</g>'
  ].join('');

  /* =========================================================
     鉄 — 小篆「鉄」: くろがねの地金（金）と、鉄をひきつけるじしゃく（失）
     ========================================================= */
  var TETSU_SVG = [
    '<g stroke-linecap="round" stroke-linejoin="round">',
    '  <!-- 左のくろがねの地金（金） -->',
    '  <path d="M 34 86 L 54 48 L 76 86 Z" fill="#5d6870" stroke="#3a332c" stroke-width="4.8"/>',
    '  <path d="M 44 74 L 54 58 L 64 74 Z" fill="#8e9aa3"/>',
    '  <rect x="28" y="86" width="54" height="30" rx="9" fill="#5d6870" stroke="#3a332c" stroke-width="4.8"/>',
    '  <rect x="22" y="118" width="66" height="30" rx="9" fill="#8e9aa3" stroke="#3a332c" stroke-width="4.8"/>',
    '  <rect x="16" y="150" width="78" height="34" rx="10" fill="#5d6870" stroke="#3a332c" stroke-width="4.8"/>',
    '  <path d="M 38 101 L 72 101" fill="none" stroke="#8e9aa3" stroke-width="4"/>',
    '  <path d="M 32 133 L 78 133" fill="none" stroke="#cbd4db" stroke-width="4"/>',
    '  <path d="M 28 167 L 82 167" fill="none" stroke="#8e9aa3" stroke-width="4"/>',
    '  <circle cx="40" cy="140" r="3.4" fill="#3a332c"/>',
    '  <circle cx="64" cy="170" r="3.4" fill="#3a332c"/>',
    '  ' + sparkle(102, 56, 5),
    '  <!-- 右のじしゃく（失） -->',
    '  <path d="M 126 124 L 126 58 C 126 26 172 26 172 58 L 172 124" fill="none" stroke="#3a332c" stroke-width="26"/>',
    '  <path d="M 126 124 L 126 58 C 126 26 172 26 172 58 L 172 124" fill="none" stroke="#e88c8c" stroke-width="18"/>',
    '  <rect x="114" y="120" width="24" height="22" rx="6" fill="#cbd4db" stroke="#3a332c" stroke-width="4.4"/>',
    '  <rect x="160" y="120" width="24" height="22" rx="6" fill="#cbd4db" stroke="#3a332c" stroke-width="4.4"/>',
    '  <!-- くっつく鉄のくぎ -->',
    '  <path d="M 120 152 L 132 152 L 129 170 L 126 174 L 123 170 Z" fill="#8e9aa3" stroke="#3a332c" stroke-width="3.6"/>',
    '  <path d="M 166 152 L 178 152 L 175 170 L 172 174 L 169 170 Z" fill="#8e9aa3" stroke="#3a332c" stroke-width="3.6"/>',
    '  <path d="M 142 168 L 158 158 M 158 158 L 154 168 M 158 158 L 148 152" fill="none" stroke="#3a332c" stroke-width="7"/>',
    '  <path d="M 142 168 L 158 158" fill="none" stroke="#cbd4db" stroke-width="3.2"/>',
    '  ' + sparkle(104, 152, 4.6),
    '</g>'
  ].join('');

  /* =========================================================
     波 — 小篆「波」: 水（氵）がかぜに もりあがる、大きな波（皮）
     ========================================================= */
  var NAMI_SVG = [
    '<g stroke-linecap="round" stroke-linejoin="round">',
    '  <!-- 左の水（氵） -->',
    '  <path d="M 38 46 C 43 52 46 62 46 70 C 46 80 42 86 36 86 C 30 86 26 80 26 72 C 26 62 31 52 38 46 Z" fill="#5fa8cc" stroke="#3a332c" stroke-width="4.4"/>',
    '  <path d="M 30 98 C 35 104 38 114 38 122 C 38 132 34 138 28 138 C 22 138 18 132 18 124 C 18 114 23 104 30 98 Z" fill="#5fa8cc" stroke="#3a332c" stroke-width="4.4"/>',
    '  <path d="M 38 144 C 43 150 46 160 46 168 C 46 178 42 184 36 184 C 30 184 26 178 26 170 C 26 160 31 150 38 144 Z" fill="#5fa8cc" stroke="#3a332c" stroke-width="4.4"/>',
    '  <!-- もりあがる大きな波（皮） -->',
    '  <path d="M 52 184 C 52 140 70 96 104 68 C 126 48 160 46 176 68 C 180 78 178 88 170 94 C 160 80 140 78 124 92 C 136 106 142 124 140 142 C 136 162 122 176 104 184 Z" fill="#5fa8cc" stroke="#3a332c" stroke-width="5"/>',
    '  <path d="M 104 68 C 126 48 160 46 176 68 C 178 78 176 86 168 92 C 166 80 152 70 138 72 C 124 74 114 82 104 92 C 98 84 98 74 104 68 Z" fill="#fff6e8" stroke="#3a332c" stroke-width="4.6"/>',
    '  <path d="M 72 148 C 88 136 112 134 128 144 M 78 170 C 94 160 112 160 126 166" fill="none" stroke="#4d7ea8" stroke-width="4"/>',
    '  <path d="M 84 120 C 98 110 114 106 130 110" fill="none" stroke="#bce2f2" stroke-width="4"/>',
    '  <circle cx="152" cy="112" r="7" fill="#fff6e8" stroke="#3a332c" stroke-width="3.4"/>',
    '  <circle cx="166" cy="132" r="5" fill="#fff6e8" stroke="#3a332c" stroke-width="3"/>',
    '  <circle cx="182" cy="118" r="4" fill="#fff6e8" stroke="#3a332c" stroke-width="2.8"/>',
    '  <circle cx="142" cy="38" r="5.6" fill="#fff6e8" stroke="#3a332c" stroke-width="3.2"/>',
    '  ' + sparkle(166, 24, 4.4),
    '</g>'
  ].join('');

  /* =========================================================
     坂 — 金文「坂」: 土の斜面（土）と、のぼり道（反）
     ========================================================= */
  var SAKA_SVG = [
    '<g stroke-linecap="round" stroke-linejoin="round">',
    '  <!-- 坂の斜面（土） -->',
    '  <path d="M 16 178 C 52 176 80 162 106 136 C 128 112 148 88 170 70 C 180 62 188 70 186 84 C 178 118 172 150 170 178 Z" fill="#d4ab82" stroke="#3a332c" stroke-width="5"/>',
    '  <path d="M 170 70 C 180 62 188 70 186 84 C 180 100 176 112 172 124 C 162 104 150 92 136 84 C 148 78 160 74 170 70 Z" fill="#8fbf6a" stroke="#3a332c" stroke-width="4.6"/>',
    '  <!-- のぼり道（反） -->',
    '  <path d="M 52 178 C 88 162 84 140 106 122 C 126 106 140 96 158 88" fill="none" stroke="#3a332c" stroke-width="6"/>',
    '  <path d="M 52 178 C 88 162 84 140 106 122 C 126 106 140 96 158 88" fill="none" stroke="#f4dec2" stroke-width="18"/>',
    '  <path d="M 52 178 C 88 162 84 140 106 122 C 126 106 140 96 158 88" fill="none" stroke="#3a332c" stroke-width="6" stroke-dasharray="2 26" stroke-linecap="round"/>',
    '  <!-- 草と石 -->',
    '  <path d="M 108 148 C 104 136 106 126 114 120 C 116 132 118 140 118 148 Z" fill="#68a365" stroke="#3a332c" stroke-width="3.6"/>',
    '  <path d="M 130 118 C 126 108 128 100 136 96 C 138 106 140 112 140 118 Z" fill="#68a365" stroke="#3a332c" stroke-width="3.4"/>',
    '  <ellipse cx="44" cy="166" rx="12" ry="8" fill="#cbd4db" stroke="#3a332c" stroke-width="4"/>',
    '  <ellipse cx="160" cy="152" rx="10" ry="7" fill="#cbd4db" stroke="#3a332c" stroke-width="4"/>',
    '  ' + sparkle(56, 80, 4.6),
    '</g>'
  ].join('');

  /* =========================================================
     洋 — 小篆「洋」: 水（氵）と、ひつじ（羊）の音からなる、大海原の字
     ========================================================= */
  var YO_SVG = [
    '<g stroke-linecap="round" stroke-linejoin="round">',
    '  <!-- 左の水（氵） -->',
    '  <path d="M 36 44 C 41 50 44 60 44 68 C 44 78 40 84 34 84 C 28 84 24 78 24 70 C 24 60 29 50 36 44 Z" fill="#5fa8cc" stroke="#3a332c" stroke-width="4.4"/>',
    '  <path d="M 28 96 C 33 102 36 112 36 120 C 36 130 32 136 26 136 C 20 136 16 130 16 122 C 16 112 21 102 28 96 Z" fill="#5fa8cc" stroke="#3a332c" stroke-width="4.4"/>',
    '  <path d="M 36 142 C 41 148 44 158 44 166 C 44 176 40 182 34 182 C 28 182 24 176 24 168 C 24 158 29 148 36 142 Z" fill="#5fa8cc" stroke="#3a332c" stroke-width="4.4"/>',
    '  <!-- 右のひつじ（羊）の頭 -->',
    '  <path d="M 100 112 C 84 104 66 106 60 122 C 74 132 92 132 102 124 Z" fill="#d4ab82" stroke="#3a332c" stroke-width="4.4"/>',
    '  <path d="M 120 112 C 136 104 154 106 160 122 C 146 132 128 132 118 124 Z" fill="#d4ab82" stroke="#3a332c" stroke-width="4.4"/>',
    '  <path d="M 88 46 C 76 38 74 22 88 18 C 98 8 114 10 118 22 C 132 22 138 40 126 50 C 118 58 104 56 100 48 C 96 56 92 54 88 46 Z" fill="#fff6e8" stroke="#3a332c" stroke-width="4.6"/>',
    '  <path d="M 112 50 C 124 50 136 62 134 84 C 132 110 120 132 110 134 C 100 132 88 110 86 84 C 84 62 96 50 112 50 Z" fill="#f4dec2" stroke="#3a332c" stroke-width="4.6"/>',
    '  <circle cx="99" cy="80" r="4.4" fill="#3a332c"/>',
    '  <circle cx="123" cy="80" r="4.4" fill="#3a332c"/>',
    '  <ellipse cx="111" cy="98" rx="7" ry="5" fill="#f4a6b8" stroke="#3a332c" stroke-width="3"/>',
    '  <!-- 波（氵のつづき） -->',
    '  <path d="M 78 166 C 96 158 122 158 140 166 C 156 174 170 172 182 166" fill="none" stroke="#3a332c" stroke-width="10"/>',
    '  <path d="M 78 166 C 96 158 122 158 140 166 C 156 174 170 172 182 166" fill="none" stroke="#5fa8cc" stroke-width="4.6"/>',
    '  ' + sparkle(158, 48, 4.6),
    '</g>'
  ].join('');

  /* =========================================================
     葉 — 小篆「葉」: 草（艹）の中に、葉のついた木（枼）
     ========================================================= */
  var HA_SVG = [
    '<g stroke-linecap="round" stroke-linejoin="round">',
    '  <!-- くさかんむり（艹） -->',
    '  <path d="M 62 48 C 56 36 58 22 68 12 C 72 26 72 38 70 48 Z" fill="#68a365" stroke="#3a332c" stroke-width="4.4"/>',
    '  <path d="M 100 46 C 94 32 96 18 104 10 C 110 24 110 34 108 46 Z" fill="#68a365" stroke="#3a332c" stroke-width="4.4"/>',
    '  <path d="M 138 48 C 132 36 134 22 144 12 C 148 26 148 38 146 48 Z" fill="#68a365" stroke="#3a332c" stroke-width="4.4"/>',
    '  <!-- 枝 -->',
    '  <path d="M 100 56 C 102 96 98 140 100 172" fill="none" stroke="#3a332c" stroke-width="11"/>',
    '  <path d="M 100 56 C 102 96 98 140 100 172" fill="none" stroke="#68a365" stroke-width="5"/>',
    '  <!-- 3枚の葉（枼） -->',
    '  <path d="M 100 104 C 78 88 48 78 22 84 C 32 108 66 122 100 116 Z" fill="#68a365" stroke="#3a332c" stroke-width="4.8"/>',
    '  <path d="M 94 106 C 74 98 50 92 32 90" fill="none" stroke="#3f7340" stroke-width="3.6"/>',
    '  <path d="M 100 134 C 124 118 156 110 182 116 C 172 140 136 152 100 146 Z" fill="#8fbf6a" stroke="#3a332c" stroke-width="4.8"/>',
    '  <path d="M 106 138 C 126 130 150 124 168 122" fill="none" stroke="#3f7340" stroke-width="3.6"/>',
    '  <path d="M 100 162 C 78 150 48 148 24 158 C 40 180 72 186 100 176 Z" fill="#68a365" stroke="#3a332c" stroke-width="4.8"/>',
    '  <path d="M 94 164 C 74 162 50 164 32 170" fill="none" stroke="#3f7340" stroke-width="3.4"/>',
    '  ' + sparkle(168, 66, 4.4),
    '</g>'
  ].join('');

  /* =========================================================
     陽 — 金文「陽」: おか（阝）からのぼる、まぶしい太陽（昜）
     ========================================================= */
  var HI_SVG = [
    '<g stroke-linecap="round" stroke-linejoin="round">',
    '  <!-- 左のおか（阝） -->',
    '  <path d="M 14 182 C 14 142 30 106 60 98 C 88 92 106 122 108 156 L 108 182 Z" fill="#d4ab82" stroke="#3a332c" stroke-width="4.8"/>',
    '  <path d="M 32 120 C 44 106 62 100 78 106 C 86 108 92 114 96 122 C 78 116 54 118 38 130 Z" fill="#8fbf6a" stroke="#3a332c" stroke-width="4.2"/>',
    '  <path d="M 38 168 C 54 156 78 156 96 164" fill="none" stroke="#9e6d43" stroke-width="3.6"/>',
    '  <path d="M 58 138 C 64 130 70 124 78 120" fill="none" stroke="#9e6d43" stroke-width="3.4"/>',
    '  <path d="M 22 112 C 20 102 22 94 30 88 C 30 98 32 104 34 112 Z" fill="#68a365" stroke="#3a332c" stroke-width="3.4"/>',
    '  <!-- 右のたいよう（昜） -->',
    '  <path d="M 140 14 L 149 42 L 131 42 Z" fill="#f0c766" stroke="#3a332c" stroke-width="3.6"/>',
    '  <path d="M 140 110 L 131 82 L 149 82 Z" fill="#f0c766" stroke="#3a332c" stroke-width="3.6"/>',
    '  <path d="M 92 62 L 120 53 L 120 71 Z" fill="#f0c766" stroke="#3a332c" stroke-width="3.6"/>',
    '  <path d="M 184 62 L 160 53 L 160 71 Z" fill="#f0c766" stroke="#3a332c" stroke-width="3.6"/>',
    '  <path d="M 170 30 L 164 46 L 154 36 Z" fill="#f0c766" stroke="#3a332c" stroke-width="3.4"/>',
    '  <path d="M 174 96 L 154 88 L 166 76 Z" fill="#f0c766" stroke="#3a332c" stroke-width="3.4"/>',
    '  <path d="M 106 28 L 114 36 L 126 48 Z" fill="#f0c766" stroke="#3a332c" stroke-width="3.4"/>',
    '  <path d="M 106 96 L 126 76 L 114 88 Z" fill="#f0c766" stroke="#3a332c" stroke-width="3.4"/>',
    '  <circle cx="140" cy="62" r="30" fill="#e8b84b" stroke="#3a332c" stroke-width="5"/>',
    '  <circle cx="140" cy="62" r="18" fill="#fae39e" stroke="#b58524" stroke-width="3.4"/>',
    '  <!-- さしこむ光 -->',
    '  <path d="M 114 100 L 96 130 M 138 108 L 128 148 M 160 104 L 162 142" fill="none" stroke="#f0c766" stroke-width="6"/>',
    '  ' + sparkle(72, 62, 4.6),
    '  ' + sparkle(70, 172, 4),
    '</g>'
  ].join('');

  /* =========================================================
     緑 — 小篆「緑」: みどりのいと（糸）で、草のしる（录）をそめる
     ========================================================= */
  var MIDORI_SVG = [
    '<g stroke-linecap="round" stroke-linejoin="round">',
    '  <!-- 左のみどりのいとまき（糸） -->',
    '  <ellipse cx="58" cy="52" rx="34" ry="12" fill="#d4ab82" stroke="#3a332c" stroke-width="4.8"/>',
    '  <rect x="34" y="58" width="48" height="102" rx="6" fill="#68a365" stroke="#3a332c" stroke-width="4.8"/>',
    '  <path d="M 38 76 C 50 82 68 82 78 76 M 38 96 C 50 102 68 102 78 96 M 38 116 C 50 122 68 122 78 116 M 38 136 C 50 142 68 142 78 136" fill="none" stroke="#3f7340" stroke-width="3.6"/>',
    '  <ellipse cx="58" cy="160" rx="34" ry="12" fill="#d4ab82" stroke="#3a332c" stroke-width="4.8"/>',
    '  <path d="M 82 120 C 100 124 108 136 104 150 C 100 162 86 164 78 158" fill="none" stroke="#3a332c" stroke-width="10"/>',
    '  <path d="M 82 120 C 100 124 108 136 104 150 C 100 162 86 164 78 158" fill="none" stroke="#68a365" stroke-width="4.6"/>',
    '  <!-- 右のみどりの葉（录） -->',
    '  <path d="M 158 182 C 160 150 162 114 154 80" fill="none" stroke="#3a332c" stroke-width="10"/>',
    '  <path d="M 158 182 C 160 150 162 114 154 80" fill="none" stroke="#68a365" stroke-width="4.6"/>',
    '  <path d="M 156 118 C 136 108 116 96 112 72 C 136 70 160 86 164 110 Z" fill="#8fbf6a" stroke="#3a332c" stroke-width="4.6"/>',
    '  <path d="M 158 150 C 174 136 184 120 186 98 C 166 102 152 118 150 140 Z" fill="#68a365" stroke="#3a332c" stroke-width="4.6"/>',
    '  <path d="M 150 106 C 134 98 122 88 118 76" fill="none" stroke="#3f7340" stroke-width="3.4"/>',
    '  <path d="M 154 90 C 160 68 166 56 178 48 C 180 64 172 80 158 88 Z" fill="#68a365" stroke="#3a332c" stroke-width="4.2"/>',
    '  <path d="M 156 42 C 162 52 164 60 164 68 C 164 78 160 84 154 84 C 148 84 144 78 144 70 C 144 60 150 52 156 42 Z" fill="#b5dcb0" stroke="#3a332c" stroke-width="4"/>',
    '  ' + sparkle(102, 62, 4.6),
    '</g>'
  ].join('');

  /* =========================================================
     流 — 小篆「流」: 水（氵）が、たきのように ながれおちる（㐬）
     ========================================================= */
  var NAGARE_SVG = [
    '<g stroke-linecap="round" stroke-linejoin="round">',
    '  <!-- 左の水（氵） -->',
    '  <path d="M 38 46 C 43 52 46 62 46 70 C 46 80 42 86 36 86 C 30 86 26 80 26 72 C 26 62 31 52 38 46 Z" fill="#5fa8cc" stroke="#3a332c" stroke-width="4.4"/>',
    '  <path d="M 30 98 C 35 104 38 114 38 122 C 38 132 34 138 28 138 C 22 138 18 132 18 124 C 18 114 23 104 30 98 Z" fill="#5fa8cc" stroke="#3a332c" stroke-width="4.4"/>',
    '  <path d="M 38 144 C 43 150 46 160 46 168 C 46 178 42 184 36 184 C 30 184 26 178 26 170 C 26 160 31 150 38 144 Z" fill="#5fa8cc" stroke="#3a332c" stroke-width="4.4"/>',
    '  <!-- たきのいりぐちの岩 -->',
    '  <path d="M 78 32 C 102 18 150 18 174 32 C 180 36 178 46 170 46 C 148 40 112 40 90 46 C 80 48 72 36 78 32 Z" fill="#8e9aa3" stroke="#3a332c" stroke-width="4.8"/>',
    '  <!-- おちる水（㐬） -->',
    '  <path d="M 96 48 C 112 42 132 42 148 48 C 146 86 152 124 158 152 C 161 166 163 174 163 182 L 93 182 C 93 174 96 164 99 152 C 106 122 104 84 96 48 Z" fill="#5fa8cc" stroke="#3a332c" stroke-width="5"/>',
    '  <path d="M 112 60 C 108 92 110 124 104 154 M 128 62 C 130 96 132 126 128 156 M 142 60 C 146 92 148 122 148 148" fill="none" stroke="#bce2f2" stroke-width="4.2"/>',
    '  <!-- たきつぼ -->',
    '  <ellipse cx="128" cy="174" rx="54" ry="12" fill="#5fa8cc" stroke="#3a332c" stroke-width="4.8"/>',
    '  <path d="M 100 174 C 114 168 138 168 154 174" fill="none" stroke="#fff6e8" stroke-width="4"/>',
    '  <circle cx="76" cy="158" r="7" fill="#fff6e8" stroke="#3a332c" stroke-width="3.4"/>',
    '  <circle cx="176" cy="152" r="8" fill="#fff6e8" stroke="#3a332c" stroke-width="3.6"/>',
    '  <circle cx="182" cy="168" r="4.5" fill="#fff6e8" stroke="#3a332c" stroke-width="3"/>',
    '  ' + sparkle(70, 64, 4.6),
    '</g>'
  ].join('');

  /* =========================================================
     岸 — 小篆「岸」: 山（山）と、がけ（厂）と、水ぎわの高いきし
     ========================================================= */
  var KISHI_SVG = [
    '<g stroke-linecap="round" stroke-linejoin="round">',
    '  <!-- 山 -->',
    '  <path d="M 18 88 L 50 30 L 70 60 L 96 16 L 122 58 L 142 38 L 182 88 Z" fill="#8e9aa3" stroke="#3a332c" stroke-width="5"/>',
    '  <path d="M 96 16 L 112 44 L 100 38 L 86 42 Z" fill="#fdfaf3" stroke="#3a332c" stroke-width="3.6"/>',
    '  <path d="M 50 30 L 60 52 L 48 46 L 40 50 Z" fill="#fdfaf3" stroke="#3a332c" stroke-width="3.4"/>',
    '  <path d="M 142 38 L 152 56 L 140 50 L 132 52 Z" fill="#fdfaf3" stroke="#3a332c" stroke-width="3.2"/>',
    '  <path d="M 26 82 C 34 68 42 58 50 52 M 112 50 C 126 62 140 74 152 82" fill="none" stroke="#5d6870" stroke-width="3.6"/>',
    '  <!-- がけ（厂） -->',
    '  <path d="M 20 88 C 58 82 142 82 180 88 C 176 108 172 124 178 138 C 170 152 164 164 164 172 L 34 172 C 34 162 28 150 22 138 C 28 122 24 106 20 88 Z" fill="#cbd4db" stroke="#3a332c" stroke-width="5"/>',
    '  <path d="M 58 100 C 54 124 56 148 60 170 M 96 98 C 94 124 94 148 98 170 M 136 100 C 138 124 138 148 134 170" fill="none" stroke="#8e9aa3" stroke-width="3.6"/>',
    '  <path d="M 24 116 C 56 108 84 112 100 124 M 120 118 C 142 112 160 114 174 120" fill="none" stroke="#8e9aa3" stroke-width="3.4"/>',
    '  <!-- 水ぎわの波 -->',
    '  <path d="M 16 166 C 44 158 68 174 98 166 C 126 158 152 172 184 164 L 184 180 C 150 186 46 186 16 180 Z" fill="#5fa8cc" stroke="#3a332c" stroke-width="4.8"/>',
    '  <path d="M 40 174 C 56 170 70 178 88 174 M 110 178 C 128 172 144 180 162 176" fill="none" stroke="#bce2f2" stroke-width="4"/>',
    '  ' + sparkle(44, 108, 4.4),
    '</g>'
  ].join('');

  /* =========================================================
     島 — 小篆「島」: 海の上の山の上に、鳥がとまっている形
     ========================================================= */
  var SHIMA_SVG = [
    '<g stroke-linecap="round" stroke-linejoin="round">',
    '  <!-- うみ -->',
    '  <path d="M 14 160 C 46 154 72 168 102 162 C 132 156 158 170 186 162 L 186 178 C 154 186 46 186 14 178 Z" fill="#5fa8cc" stroke="#3a332c" stroke-width="4.8"/>',
    '  <path d="M 36 172 C 52 168 64 176 80 172 M 118 174 C 134 168 148 176 164 172" fill="none" stroke="#bce2f2" stroke-width="3.8"/>',
    '  <!-- しまの山 -->',
    '  <path d="M 34 166 C 48 128 74 108 102 108 C 132 108 158 130 168 166 Z" fill="#d4ab82" stroke="#3a332c" stroke-width="4.8"/>',
    '  <path d="M 58 134 C 72 120 88 114 102 114 C 122 114 136 120 148 132 C 132 124 118 122 102 122 C 88 122 70 124 58 134 Z" fill="#8fbf6a" stroke="#3a332c" stroke-width="4.2"/>',
    '  <!-- とり -->',
    '  <path d="M 96 104 L 94 118 M 112 104 L 114 118" fill="none" stroke="#3a332c" stroke-width="4.4"/>',
    '  <path d="M 70 86 C 66 66 80 46 100 46 C 120 46 136 62 136 82 C 136 98 124 108 106 108 C 88 108 74 98 70 86 Z" fill="#fdfaf3" stroke="#3a332c" stroke-width="4.8"/>',
    '  <circle cx="120" cy="58" r="16" fill="#fdfaf3" stroke="#3a332c" stroke-width="4.8"/>',
    '  <path d="M 134 54 L 156 62 L 134 70 Z" fill="#e8b84b" stroke="#3a332c" stroke-width="4.2"/>',
    '  <circle cx="122" cy="54" r="3.4" fill="#3a332c"/>',
    '  <path d="M 86 78 C 98 64 118 64 128 76 C 120 94 98 96 86 84 Z" fill="#cbd4db" stroke="#3a332c" stroke-width="4.2"/>',
    '  <path d="M 72 90 L 40 102 L 48 84 L 38 70 L 68 74 Z" fill="#fdfaf3" stroke="#3a332c" stroke-width="4.4"/>',
    '  ' + sparkle(36, 44, 4.6),
    '  ' + sparkle(174, 104, 4.2),
    '</g>'
  ].join('');

  /* =========================================================
     氷 — 小篆「氷」: 水がこおりついて、ひび（仌）が入った形
     ========================================================= */
  var KOORI_SVG = [
    '<g stroke-linecap="round" stroke-linejoin="round">',
    '  <!-- こおりのかけら（仌） -->',
    '  <path d="M 22 44 L 48 24 L 66 46 L 42 66 Z" fill="#eef7fb" stroke="#3a332c" stroke-width="4.6"/>',
    '  <path d="M 32 42 L 46 32 L 52 46" fill="none" stroke="#bce2f2" stroke-width="3.4"/>',
    '  <path d="M 32 88 L 54 74 L 68 94 L 46 108 Z" fill="#eef7fb" stroke="#3a332c" stroke-width="4.4"/>',
    '  <path d="M 40 88 L 52 80 L 58 94" fill="none" stroke="#bce2f2" stroke-width="3.2"/>',
    '  <!-- 大きな氷 -->',
    '  <path d="M 70 54 L 150 42 L 160 60 L 80 74 Z" fill="#eef7fb" stroke="#3a332c" stroke-width="4.4"/>',
    '  <path d="M 80 74 L 160 60 L 174 136 L 92 152 Z" fill="#bce2f2" stroke="#3a332c" stroke-width="5"/>',
    '  <path d="M 100 84 L 112 104 L 104 122 M 132 76 L 142 96 M 150 90 L 156 110" fill="none" stroke="#4d7ea8" stroke-width="3.8"/>',
    '  <path d="M 86 82 L 100 80" fill="none" stroke="#ffffff" stroke-width="4.4"/>',
    '  <path d="M 156 66 L 166 64" fill="none" stroke="#ffffff" stroke-width="4"/>',
    '  <!-- とける水 -->',
    '  <path d="M 16 162 C 46 154 72 170 102 162 C 132 154 158 168 186 160 L 186 180 C 154 186 46 186 16 178 Z" fill="#5fa8cc" stroke="#3a332c" stroke-width="4.8"/>',
    '  <path d="M 40 172 C 56 168 70 176 88 172 M 118 174 C 134 168 148 176 164 172" fill="none" stroke="#bce2f2" stroke-width="3.8"/>',
    '  ' + sparkle(164, 100, 4.4),
    '  ' + sparkle(46, 138, 4.2),
    '  ' + sparkle(112, 34, 4.2),
    '</g>'
  ].join('');

  /* =========================================================
     州 — 甲骨文「州」: 川の流れの中に、三つの中州（州）がうかぶ形
     ========================================================= */
  var SU_SVG = [
    '<g stroke-linecap="round" stroke-linejoin="round">',
    '  <!-- 左の川 -->',
    '  <path d="M 18 14 C 40 50 12 88 30 124 C 44 152 24 170 28 186 L 50 186 C 46 168 66 148 52 122 C 34 88 62 50 40 14 Z" fill="#5fa8cc" stroke="#3a332c" stroke-width="4.8"/>',
    '  <path d="M 28 48 C 36 62 24 76 30 90 M 32 130 C 40 144 30 158 32 170" fill="none" stroke="#bce2f2" stroke-width="3.6"/>',
    '  <!-- 中の川 -->',
    '  <path d="M 80 14 C 102 50 74 88 92 124 C 106 152 86 170 90 186 L 112 186 C 108 168 128 148 114 122 C 96 88 124 50 102 14 Z" fill="#5fa8cc" stroke="#3a332c" stroke-width="4.8"/>',
    '  <path d="M 90 48 C 98 62 86 76 92 90 M 94 130 C 102 144 92 158 94 170" fill="none" stroke="#bce2f2" stroke-width="3.6"/>',
    '  <!-- 右の川 -->',
    '  <path d="M 142 14 C 164 50 136 88 154 124 C 168 152 148 170 152 186 L 174 186 C 170 168 190 148 176 122 C 158 88 186 50 164 14 Z" fill="#5fa8cc" stroke="#3a332c" stroke-width="4.8"/>',
    '  <path d="M 152 48 C 160 62 148 76 154 90 M 156 130 C 164 144 154 158 156 170" fill="none" stroke="#bce2f2" stroke-width="3.6"/>',
    '  <!-- 中州（砂州） -->',
    '  <path d="M 64 56 C 76 68 76 92 64 110 C 52 92 52 68 64 56 Z" fill="#f4dec2" stroke="#3a332c" stroke-width="4.6"/>',
    '  <path d="M 60 70 C 64 76 68 80 70 86" fill="none" stroke="#d4ab82" stroke-width="3.4"/>',
    '  <path d="M 126 106 C 138 118 138 142 126 160 C 114 142 114 118 126 106 Z" fill="#f4dec2" stroke="#3a332c" stroke-width="4.6"/>',
    '  <path d="M 122 120 C 126 126 130 130 132 136" fill="none" stroke="#d4ab82" stroke-width="3.4"/>',
    '  ' + sparkle(166, 34, 4.2),
    '  ' + sparkle(84, 158, 4),
    '</g>'
  ].join('');

  /* =========================================================
     羊 — 甲骨文「羊」: つののまがった羊の頭を、正面から見た形
     ========================================================= */
  var HITSUJI_SVG = [
    '<g stroke-linecap="round" stroke-linejoin="round">',
    '  <!-- まがった角 -->',
    '  <path d="M 70 48 C 52 42 32 32 24 52 C 16 72 26 92 46 94 C 38 84 34 72 38 62 C 42 52 56 52 68 58" fill="none" stroke="#3a332c" stroke-width="18"/>',
    '  <path d="M 70 48 C 52 42 32 32 24 52 C 16 72 26 92 46 94 C 38 84 34 72 38 62 C 42 52 56 52 68 58" fill="none" stroke="#d4ab82" stroke-width="10"/>',
    '  <path d="M 130 48 C 148 42 168 32 176 52 C 184 72 174 92 154 94 C 162 84 166 72 162 62 C 158 52 144 52 132 58" fill="none" stroke="#3a332c" stroke-width="18"/>',
    '  <path d="M 130 48 C 148 42 168 32 176 52 C 184 72 174 92 154 94 C 162 84 166 72 162 62 C 158 52 144 52 132 58" fill="none" stroke="#d4ab82" stroke-width="10"/>',
    '  <!-- ふわふわの毛 -->',
    '  <path d="M 66 54 C 54 40 62 20 80 22 C 86 8 114 8 120 22 C 138 20 148 40 134 54 C 132 64 122 70 112 68 L 88 68 C 78 70 68 64 66 54 Z" fill="#fff6e8" stroke="#3a332c" stroke-width="4.8"/>',
    '  <!-- みみ -->',
    '  <path d="M 68 80 C 48 74 30 82 22 98 C 42 104 62 100 74 90 Z" fill="#f4dec2" stroke="#3a332c" stroke-width="4.4"/>',
    '  <path d="M 132 80 C 152 74 170 82 178 98 C 158 104 138 100 126 90 Z" fill="#f4dec2" stroke="#3a332c" stroke-width="4.4"/>',
    '  <!-- かお -->',
    '  <path d="M 100 66 C 122 64 136 84 134 110 C 132 140 118 164 100 166 C 82 164 68 140 66 110 C 64 84 78 64 100 66 Z" fill="#f4dec2" stroke="#3a332c" stroke-width="4.8"/>',
    '  <ellipse cx="86" cy="106" rx="5.6" ry="6.6" fill="#3a332c"/>',
    '  <ellipse cx="114" cy="106" rx="5.6" ry="6.6" fill="#3a332c"/>',
    '  <circle cx="88" cy="104" r="2" fill="#fff6e8"/>',
    '  <circle cx="116" cy="104" r="2" fill="#fff6e8"/>',
    '  <ellipse cx="100" cy="128" rx="8" ry="6" fill="#f4a6b8" stroke="#3a332c" stroke-width="3.2"/>',
    '  <path d="M 100 134 C 100 142 94 146 88 144 M 100 134 C 100 142 106 146 112 144" fill="none" stroke="#3a332c" stroke-width="4"/>',
    '  <!-- あごひげ -->',
    '  <path d="M 100 164 L 100 184 M 100 168 L 86 182 M 100 168 L 114 182" fill="none" stroke="#3a332c" stroke-width="6"/>',
    '  <path d="M 100 164 L 100 182 M 100 168 L 88 180 M 100 168 L 112 180" fill="none" stroke="#fff6e8" stroke-width="2.6"/>',
    '  ' + sparkle(40, 36, 4.2),
    '  ' + sparkle(168, 132, 4.4),
    '</g>'
  ].join('');

  window.APP17_V2_ITEMS.push(
    /* 温（形声: 氵＋昷） */
    {
      char: '温',
      mode: 'phono',
      components: [
        { glyph: '氵', label: 'さんずい（氵）' },
        { glyph: '昷', label: 'オン（音）' }
      ],
      illustrationSvg: '<g data-origin-fit="1" transform="translate(10.3782 -8.8874) scale(0.8788 1.037)">' + WARM_SVG + '</g>'},
    /* 銀（形声: 金＋艮） */
    {
      char: '銀',
      mode: 'phono',
      components: [
        { glyph: '金', label: 'かねへん（金）' },
        { glyph: '艮', label: 'ギン（音）' }
      ],
      illustrationSvg: GIN_SVG
    },
    /* 根（形声: 木＋艮） */
    {
      char: '根',
      mode: 'phono',
      components: [
        { glyph: '木', label: 'きへん（木）' },
        { glyph: '艮', label: 'コン（音）' }
      ],
      illustrationSvg: NE_SVG
    },
    /* 暑（形声: 日＋者・部品合成） */
    {
      char: '暑',
      mode: 'phono',
      components: [
        { glyph: '日', label: 'たいよう（日）' },
        { glyph: '者', label: 'ショ（音）' }
      ],
      illustrationParts: [
        { part: '日', box: { x: 48, y: 6, w: 104, h: 68 }, preserveAspectRatio: 'none' },
        { part: '者', box: { x: 16, y: 74, w: 168, h: 122 }, preserveAspectRatio: 'none' }
      ]
    },
    /* 植（形声: 木＋直） */
    {
      char: '植',
      mode: 'phono',
      components: [
        { glyph: '木', label: 'きへん（木）' },
        { glyph: '直', label: 'ショク（音）' }
      ],
      illustrationSvg: UERU_SVG
    },
    /* 深（形声: 氵＋罙・部品合成） */
    {
      char: '深',
      mode: 'phono',
      components: [
        { glyph: '氵', label: 'さんずい（氵）' },
        { glyph: '罙', label: 'シン（音）' }
      ],
      illustrationParts: [
        { part: '氵', box: { x: 6, y: 26, w: 60, h: 148 }, preserveAspectRatio: 'none' },
        { part: '穴', box: { x: 72, y: 8, w: 118, h: 78 }, preserveAspectRatio: 'none' },
        { part: '木', box: { x: 72, y: 88, w: 118, h: 106 }, preserveAspectRatio: 'none' }
      ]
    },
    /* 鉄（形声: 金＋失） */
    {
      char: '鉄',
      mode: 'phono',
      components: [
        { glyph: '金', label: 'かねへん（金）' },
        { glyph: '失', label: 'テツ（音）' }
      ],
      illustrationSvg: TETSU_SVG
    },
    /* 湯（形声: 氵＋昜・部品合成） */
    {
      char: '湯',
      mode: 'phono',
      components: [
        { glyph: '氵', label: 'さんずい（氵）' },
        { glyph: '昜', label: 'トウ（音）' }
      ],
      illustrationParts: [
        { part: '氵', box: { x: 6, y: 26, w: 62, h: 150 }, preserveAspectRatio: 'none' },
        { part: '昜', box: { x: 72, y: 10, w: 122, h: 180 }, preserveAspectRatio: 'none' }
      ]
    },
    /* 波（形声: 氵＋皮） */
    {
      char: '波',
      mode: 'phono',
      components: [
        { glyph: '氵', label: 'さんずい（氵）' },
        { glyph: '皮', label: 'ハ（音）' }
      ],
      illustrationSvg: NAMI_SVG
    },
    /* 坂（形声: 土＋反） */
    {
      char: '坂',
      mode: 'phono',
      components: [
        { glyph: '土', label: 'つちへん（土）' },
        { glyph: '反', label: 'ハン（音）' }
      ],
      illustrationSvg: '<g data-origin-fit="1" transform="translate(-12.3635 -60.5727) scale(1.1109 1.3109)">' + SAKA_SVG + '</g>'},
    /* 洋（形声: 氵＋羊・部品合成） */
    {
      char: '洋', originFit: 1,
      mode: 'phono',
      components: [
        { glyph: '氵', label: 'さんずい（氵）' },
        { glyph: '羊', label: 'ヨウ（音）' }
      ],
      illustrationParts: [
        { part: '氵', box: { x: 24.7, y: 28.2, w: 53.2, h: 153.8 }, preserveAspectRatio: 'none' },
        { part: '羊', box: { x: 81.3, y: 12, w: 101.2, h: 180.1 }, preserveAspectRatio: 'none' }
      ]
    },
    /* 葉（形声: 艹＋枼） */
    {
      char: '葉',
      mode: 'phono',
      components: [
        { glyph: '艹', label: 'くさかんむり（艹）' },
        { glyph: '枼', label: 'ヨウ（音）' }
      ],
      illustrationSvg: '<g data-origin-fit="1" transform="translate(-14.0752 -7.2447) scale(0.9529 1.1245)">' + HA_SVG + '</g>'},
    /* 陽（形声: 阝＋昜） */
    {
      char: '陽',
      mode: 'phono',
      components: [
        { glyph: '阝', label: 'こざとへん（阝）' },
        { glyph: '昜', label: 'ヨウ（音）' }
      ],
      illustrationSvg: '<g data-origin-fit="1" transform="translate(22.795 11.8275) scale(0.78 0.8995)">' + HI_SVG + '</g>'},
    /* 緑（形声: 糸＋录） */
    {
      char: '緑',
      mode: 'phono',
      components: [
        { glyph: '糸', label: 'いとへん（糸）' },
        { glyph: '录', label: 'リョク（音）' }
      ],
      illustrationSvg: '<g data-origin-fit="1" transform="translate(5.2388 -18.1231) scale(0.902 1.0644)">' + MIDORI_SVG + '</g>'},
    /* 流（形声: 氵＋㐬） */
    {
      char: '流',
      mode: 'phono',
      components: [
        { glyph: '氵', label: 'さんずい（氵）' },
        { glyph: '㐬', label: 'リュウ（音）' }
      ],
      illustrationSvg: '<g data-origin-fit="1" transform="translate(-12.294 -10.7755) scale(0.9052 1.0682)">' + NAGARE_SVG + '</g>'},
    /* 岸（会意: 山＋厂） */
    {
      char: '岸',
      mode: 'ideograph',
      components: [
        { glyph: '山', label: 'やま（山）' },
        { glyph: '厂', label: 'がけ（厂）' }
      ],
      illustrationSvg: '<g data-origin-fit="1" transform="translate(22.005 9.8266) scale(0.78 0.8996)">' + KISHI_SVG + '</g>'},
    /* 炭（会意: 山＋厂＋火・部品合成） */
    {
      char: '炭',
      mode: 'ideograph',
      components: [
        { glyph: '山', label: 'やま（山）' },
        { glyph: '厂', label: 'がけ（厂）' },
        { glyph: '火', label: 'ひ（火）' }
      ],
      illustrationParts: [
        { part: '山', box: { x: 46, y: 4, w: 108, h: 56 }, preserveAspectRatio: 'none' },
        { part: '厂', box: { x: 16, y: 58, w: 168, h: 56 }, preserveAspectRatio: 'none' },
        { part: '火', box: { x: 44, y: 86, w: 112, h: 108 }, preserveAspectRatio: 'none' }
      ]
    },
    /* 島（会意: 鳥＋山） */
    {
      char: '島',
      mode: 'ideograph',
      components: [
        { glyph: '鳥', label: 'とり（鳥）' },
        { glyph: '山', label: 'やま（山）' }
      ],
      illustrationSvg: '<g data-origin-fit="1" transform="translate(11.3346 -16.7474) scale(0.8859 1.0454)">' + SHIMA_SVG + '</g>'},
    /* 畑（会意: 火＋田・部品合成） */
    {
      char: '畑',
      mode: 'ideograph',
      components: [
        { glyph: '火', label: 'ひ（火）' },
        { glyph: '田', label: 'た（田んぼ）' }
      ],
      illustrationParts: [
        { part: '火', box: { x: 10, y: 32, w: 78, h: 136 }, preserveAspectRatio: 'none' },
        { part: '田', box: { x: 94, y: 20, w: 98, h: 160 }, preserveAspectRatio: 'none' }
      ]
    },
    /* 氷（会意: 水＋仌） */
    {
      char: '氷',
      mode: 'ideograph',
      components: [
        { glyph: '水', label: 'みず（水）' },
        { glyph: '仌', label: 'こおり' }
      ],
      illustrationSvg: KOORI_SVG
    },
    /* 州（象形） */
    {
      char: '州',
      mode: 'pictograph',
      illustrationSvg: '<g data-origin-fit="1" transform="translate(20.5372 12.9343) scale(0.78 0.9054)">' + SU_SVG + '</g>'},
    /* 羊（象形） */
    {
      char: '羊',
      mode: 'pictograph',
      illustrationSvg: '<g data-origin-fit="1" transform="translate(21.99 14.3847) scale(0.78 0.8761)">' + HITSUJI_SVG + '</g>'}
  );
})();
