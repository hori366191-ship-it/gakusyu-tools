/* app17 v2 小3 からだ・こころ・感覚・生命・医療（バッチ 3-2: 25字）
 * 形声: 悪・意・飲・感・急・苦・指・歯・想・悲・鼻・病・味・薬・和
 *   （息・想・病・味 は古文字 composite の box 位置に合わせた共通パーツ合成。他は専用1枚絵）
 * 会意: 医・育・死・息・美・命
 * 象形: 血・幸・身・面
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
     悪 — 小篆「悪」: 重しの台（亜）に押しつぶされる心
     ========================================================= */
  var AKU_SVG = [
    '<g stroke-linecap="round" stroke-linejoin="round">',
    '  <!-- 重しの台（亜） -->',
    '  <path d="M 42 34 C 52 18 148 18 158 34 C 170 50 168 84 156 98 C 140 108 60 108 44 98 C 32 84 30 50 42 34 Z" fill="#c08f5b" stroke="#3a332c" stroke-width="5"/>',
    '  <path d="M 50 38 C 64 28 136 28 150 38" fill="none" stroke="#d4ab82" stroke-width="4"/>',
    '  <rect x="91" y="30" width="18" height="68" rx="7" fill="#9e6d43" stroke="#3a332c" stroke-width="4.4"/>',
    '  <rect x="56" y="48" width="88" height="15" rx="7" fill="#9e6d43" stroke="#3a332c" stroke-width="4.4"/>',
    '  <rect x="56" y="72" width="88" height="15" rx="7" fill="#9e6d43" stroke="#3a332c" stroke-width="4.4"/>',
    '  <!-- 押しつぶされる心 -->',
    '  <path d="M 100 122 C 92 108 74 104 62 114 C 46 126 46 148 60 160 C 76 172 106 178 126 182 C 142 186 158 178 162 164 C 166 150 156 138 144 136 C 134 134 126 140 122 148 C 116 134 108 126 100 122 Z" fill="#f4a6b8" stroke="#3a332c" stroke-width="5"/>',
    '  <path d="M 78 130 C 70 138 68 150 74 160 M 122 154 C 128 162 138 166 148 164" fill="none" stroke="#e07a95" stroke-width="3.6"/>',
    '  <path d="M 28 42 L 20 34 M 172 42 L 180 34" fill="none" stroke="#b58524" stroke-width="3.6"/>',
    '  ' + sparkle(26, 128, 4.6),
    '  ' + sparkle(176, 110, 4.4),
    '</g>'
  ].join('');

  /* =========================================================
     医 — 小篆「医」: 矢を入れた道具箱（匚＋矢）
     ========================================================= */
  var I_SVG = [
    '<g stroke-linecap="round" stroke-linejoin="round">',
    '  <!-- 道具箱（匚） -->',
    '  <path d="M 152 34 L 52 34 C 40 34 34 42 34 54 L 34 160 C 34 172 42 180 54 180 L 152 180" fill="none" stroke="#3a332c" stroke-width="19"/>',
    '  <path d="M 152 34 L 52 34 C 40 34 34 42 34 54 L 34 160 C 34 172 42 180 54 180 L 152 180" fill="none" stroke="#d4ab82" stroke-width="10.5"/>',
    '  <path d="M 146 30 L 52 30 C 38 30 30 40 30 54" fill="none" stroke="#f4dec2" stroke-width="3.2"/>',
    '  <!-- いやしの袋 -->',
    '  <rect x="52" y="56" width="40" height="36" rx="8" fill="#fff6e8" stroke="#3a332c" stroke-width="4.2"/>',
    '  <path d="M 72 62 L 72 86 M 60 74 L 84 74" fill="none" stroke="#e36846" stroke-width="5.4"/>',
    '  <!-- やじり（矢） -->',
    '  <path d="M 148 62 L 78 146" fill="none" stroke="#3a332c" stroke-width="12"/>',
    '  <path d="M 148 62 L 78 146" fill="none" stroke="#9e6d43" stroke-width="6"/>',
    '  <path d="M 156 48 C 166 56 166 74 152 80 C 146 70 136 66 126 68 C 132 58 144 50 156 48 Z" fill="#e8b84b" stroke="#3a332c" stroke-width="4.4"/>',
    '  <path d="M 78 146 C 68 152 58 154 48 152 C 56 144 66 138 78 136 Z" fill="#8fbf6a" stroke="#3a332c" stroke-width="4.2"/>',
    '  <path d="M 66 160 C 56 164 48 166 40 166 C 48 158 58 152 70 150 Z" fill="#68a365" stroke="#3a332c" stroke-width="4.2"/>',
    '  <!-- けがをいやす薬びん -->',
    '  <circle cx="112" cy="146" r="22" fill="#f0c766" stroke="#3a332c" stroke-width="4.6"/>',
    '  <path d="M 104 146 C 104 138 112 134 120 138" fill="none" stroke="#b58524" stroke-width="3.4"/>',
    '  ' + sparkle(178, 108, 4.6),
    '</g>'
  ].join('');

  /* =========================================================
     意 — 金文「意」: 太鼓の音（音）と心
     ========================================================= */
  var IMI_SVG = [
    '<g stroke-linecap="round" stroke-linejoin="round">',
    '  <!-- 太鼓（音） -->',
    '  <ellipse cx="100" cy="28" rx="26" ry="9" fill="#f0c766" stroke="#3a332c" stroke-width="4.6"/>',
    '  <path d="M 72 38 C 72 32 128 32 128 38 L 144 84 C 144 96 56 96 56 84 Z" fill="#e8b84b" stroke="#3a332c" stroke-width="5"/>',
    '  <path d="M 74 52 C 90 58 110 58 126 52" fill="none" stroke="#b58524" stroke-width="3.8"/>',
    '  <circle cx="100" cy="72" r="9" fill="#fdfaf3" stroke="#3a332c" stroke-width="3.6"/>',
    '  <path d="M 52 84 L 148 84 L 148 94 L 52 94 Z" fill="#b58524" stroke="#3a332c" stroke-width="4.4"/>',
    '  <!-- ひびく音 -->',
    '  <path d="M 30 46 C 22 54 22 68 30 76 M 170 46 C 178 54 178 68 170 76" fill="none" stroke="#b58524" stroke-width="3.8"/>',
    '  <path d="M 22 38 C 12 50 12 72 22 84 M 178 38 C 188 50 188 72 178 84" fill="none" stroke="#e8b84b" stroke-width="3.2"/>',
    '  <!-- 心 -->',
    '  <path d="M 100 122 C 92 108 74 104 62 114 C 46 126 46 150 60 162 C 74 174 90 178 100 184 C 110 178 126 174 140 162 C 154 150 154 126 138 114 C 126 104 108 108 100 122 Z" fill="#f4a6b8" stroke="#3a332c" stroke-width="5"/>',
    '  <path d="M 76 132 C 68 140 68 152 74 160 M 124 132 C 132 140 132 152 126 160" fill="none" stroke="#e07a95" stroke-width="3.4"/>',
    '  ' + sparkle(34, 122, 4.4),
    '  ' + sparkle(168, 128, 4.4),
    '</g>'
  ].join('');

  /* =========================================================
     育 — 甲骨文「育」: 逆さに生まれてくる子と母のからだ
     ========================================================= */
  var IKU_SVG = [
    '<g stroke-linecap="round" stroke-linejoin="round">',
    '  <!-- 母の頭と髪 -->',
    '  <circle cx="90" cy="30" r="11" fill="#5a4636" stroke="#3a332c" stroke-width="4.4"/>',
    '  <circle cx="106" cy="50" r="19" fill="#f4dec2" stroke="#3a332c" stroke-width="5"/>',
    '  <path d="M 88 46 C 88 28 108 22 122 32 C 128 38 124 46 116 44 C 104 38 96 44 94 54 C 92 60 86 56 88 46 Z" fill="#5a4636" stroke="#3a332c" stroke-width="3.8"/>',
    '  <circle cx="114" cy="52" r="2.4" fill="#3a332c"/>',
    '  <path d="M 110 61 C 114 63 118 62 120 59" fill="none" stroke="#3a332c" stroke-width="3"/>',
    '  <!-- 母のからだ（うずくまる） -->',
    '  <path d="M 86 68 C 110 60 136 74 146 100 C 154 122 154 150 144 166 C 136 180 110 184 92 178 C 74 172 62 158 64 138 C 66 116 68 94 86 68 Z" fill="#f4a6b8" stroke="#3a332c" stroke-width="5.2"/>',
    '  <path d="M 96 84 C 112 96 124 116 130 138" fill="none" stroke="#fad0d0" stroke-width="4"/>',
    '  <!-- うけとめる腕 -->',
    '  <path d="M 124 96 C 142 106 154 124 156 142" fill="none" stroke="#3a332c" stroke-width="12"/>',
    '  <path d="M 124 96 C 142 106 154 124 156 142" fill="none" stroke="#f4dec2" stroke-width="6.4"/>',
    '  <!-- 逆さに生まれる子（足が上・頭が下） -->',
    '  <g transform="rotate(18 146 136)">',
    '    <ellipse cx="146" cy="136" rx="26" ry="18" fill="#fae39e" stroke="#3a332c" stroke-width="4.8"/>',
    '    <path d="M 126 134 C 140 141 154 141 166 134" fill="none" stroke="#f0c766" stroke-width="3.4"/>',
    '  </g>',
    '  <ellipse cx="128" cy="115" rx="8" ry="6" fill="#f4dec2" stroke="#3a332c" stroke-width="3.6"/>',
    '  <ellipse cx="142" cy="111" rx="8" ry="6" fill="#f4dec2" stroke="#3a332c" stroke-width="3.6"/>',
    '  <circle cx="160" cy="154" r="13.5" fill="#f4dec2" stroke="#3a332c" stroke-width="4.6"/>',
    '  <path d="M 164 150 C 168 149 171 151 171 155" fill="none" stroke="#3a332c" stroke-width="2.8"/>',
    '  <circle cx="155" cy="159" r="4.2" fill="#f4a6b8"/>',
    '  ' + sparkle(32, 62, 4.6),
    '  ' + sparkle(174, 86, 4.4),
    '</g>'
  ].join('');

  /* =========================================================
     飲 — 甲骨文「飲」: 酒つぼ（酉）に口をひらいて飲む人（欠）
     ========================================================= */
  var NOMU_SVG = [
    '<g stroke-linecap="round" stroke-linejoin="round">',
    '  <!-- 酒つぼ（酉） -->',
    '  <path d="M 40 66 C 54 62 66 62 80 66 L 76 84 L 44 84 Z" fill="#b58524" stroke="#3a332c" stroke-width="4.6"/>',
    '  <path d="M 32 92 C 26 120 26 152 38 170 C 48 182 74 182 84 170 C 96 152 96 120 90 92 Z" fill="#e8b84b" stroke="#3a332c" stroke-width="5"/>',
    '  <path d="M 40 106 C 56 98 70 98 82 106" fill="none" stroke="#f0c766" stroke-width="4"/>',
    '  <path d="M 30 144 C 48 136 68 136 86 144 L 82 156 C 68 150 48 150 34 156 Z" fill="#9e6d43" stroke="#3a332c" stroke-width="4"/>',
    '  <!-- したたる酒 -->',
    '  <path d="M 46 28 C 52 36 56 42 56 48 C 56 54 52 58 46 58 C 40 58 36 54 36 48 C 36 42 40 36 46 28 Z" fill="#fae39e" stroke="#3a332c" stroke-width="3.6"/>',
    '  <path d="M 78 38 C 83 45 86 50 86 55 C 86 60 83 63 78 63 C 73 63 70 60 70 55 C 70 50 73 45 78 38 Z" fill="#fae39e" stroke="#3a332c" stroke-width="3.4"/>',
    '  <!-- 飲む人（欠） -->',
    '  <circle cx="140" cy="56" r="22" fill="#f4dec2" stroke="#3a332c" stroke-width="5"/>',
    '  <path d="M 128 38 C 136 22 160 22 168 36 C 172 44 166 50 158 46 C 148 38 138 40 134 50 C 130 56 124 48 128 38 Z" fill="#5a4636" stroke="#3a332c" stroke-width="3.8"/>',
    '  <path d="M 123 52 C 132 46 140 52 139 62 C 138 72 129 76 122 71 C 116 66 117 57 123 52 Z" fill="#6b3a3a" stroke="#3a332c" stroke-width="3.8"/>',
    '  <path d="M 122 66 C 126 70 132 70 135 66" fill="none" stroke="#f4a6b8" stroke-width="3.2"/>',
    '  <path d="M 150 46 C 154 44 158 45 160 48" fill="none" stroke="#3a332c" stroke-width="3"/>',
    '  <circle cx="151" cy="53" r="2.4" fill="#3a332c"/>',
    '  <path d="M 146 68 C 152 68 156 66 158 62" fill="none" stroke="#3a332c" stroke-width="3"/>',
    '  <path d="M 126 76 C 144 80 160 100 164 128 C 168 150 160 174 138 180 C 118 184 102 174 98 156 C 94 136 104 104 126 76 Z" fill="#4d7ea8" stroke="#3a332c" stroke-width="5.2"/>',
    '  <path d="M 112 112 C 128 122 142 140 148 160" fill="none" stroke="#5fa8cc" stroke-width="4"/>',
    '  <!-- さしだす手 -->',
    '  <path d="M 106 132 C 96 134 86 140 80 148" fill="none" stroke="#3a332c" stroke-width="11"/>',
    '  <path d="M 106 132 C 96 134 86 140 80 148" fill="none" stroke="#f4dec2" stroke-width="6"/>',
    '  ' + sparkle(176, 148, 4.4),
    '</g>'
  ].join('');

  /* =========================================================
     感 — 小篆「感」: ほこ（戈）と箱（口）の「咸」に心
     ========================================================= */
  var KAN_SVG = [
    '<g stroke-linecap="round" stroke-linejoin="round">',
    '  <!-- ほこ（戈） -->',
    '  <path d="M 138 24 C 156 36 158 58 144 72 C 136 54 124 44 108 42 C 118 34 128 27 138 24 Z" fill="#e8b84b" stroke="#3a332c" stroke-width="4.6"/>',
    '  <path d="M 146 40 L 96 118" fill="none" stroke="#3a332c" stroke-width="12"/>',
    '  <path d="M 146 40 L 96 118" fill="none" stroke="#9e6d43" stroke-width="6"/>',
    '  <!-- はこ（口） -->',
    '  <rect x="48" y="60" width="58" height="44" rx="9" fill="#d4ab82" stroke="#3a332c" stroke-width="4.8"/>',
    '  <rect x="58" y="70" width="38" height="24" rx="6" fill="#9e6d43" stroke="#3a332c" stroke-width="3.4"/>',
    '  <path d="M 106 76 C 118 84 126 94 130 108" fill="none" stroke="#3a332c" stroke-width="11"/>',
    '  <path d="M 106 76 C 118 84 126 94 130 108" fill="none" stroke="#9e6d43" stroke-width="5.6"/>',
    '  <!-- 動かされる心 -->',
    '  <path d="M 100 122 C 92 108 74 104 62 114 C 46 126 46 148 60 160 C 74 172 90 176 100 180 C 110 176 126 172 140 160 C 154 148 154 126 138 114 C 126 104 108 108 100 122 Z" fill="#f4a6b8" stroke="#3a332c" stroke-width="5"/>',
    '  <path d="M 78 134 C 72 140 72 150 78 156 M 122 134 C 128 140 128 150 122 156" fill="none" stroke="#e07a95" stroke-width="3.4"/>',
    '  <path d="M 26 130 C 18 138 18 150 26 158 M 174 130 C 182 138 182 150 174 158" fill="none" stroke="#e36846" stroke-width="3.6"/>',
    '  ' + sparkle(30, 108, 4.4),
    '  ' + sparkle(174, 100, 4.4),
    '</g>'
  ].join('');

  /* =========================================================
     急 — 小篆「急」: 追いかける「及」と、せきこむ心
     ========================================================= */
  var KYUU_SVG = [
    '<g stroke-linecap="round" stroke-linejoin="round">',
    '  <!-- せきこむ走る人 -->',
    '  <circle cx="132" cy="40" r="15" fill="#f4dec2" stroke="#3a332c" stroke-width="4.8"/>',
    '  <path d="M 120 34 C 124 20 142 18 150 28 C 154 34 150 40 144 38 C 136 32 128 34 126 42 C 124 48 118 44 120 34 Z" fill="#5a4636" stroke="#3a332c" stroke-width="3.6"/>',
    '  <path d="M 120 54 C 136 58 144 76 138 94 L 116 104 C 100 104 88 94 88 80 C 88 66 102 52 120 54 Z" fill="#4d7ea8" stroke="#3a332c" stroke-width="5"/>',
    '  <path d="M 132 64 C 146 70 156 82 158 94" fill="none" stroke="#3a332c" stroke-width="10"/>',
    '  <path d="M 132 64 C 146 70 156 82 158 94" fill="none" stroke="#f4dec2" stroke-width="5.6"/>',
    '  <path d="M 104 102 C 92 110 82 118 74 128" fill="none" stroke="#3a332c" stroke-width="11"/>',
    '  <path d="M 104 102 C 92 110 82 118 74 128" fill="none" stroke="#2d5478" stroke-width="6"/>',
    '  <path d="M 124 100 C 132 110 140 116 150 118" fill="none" stroke="#3a332c" stroke-width="11"/>',
    '  <path d="M 124 100 C 132 110 140 116 150 118" fill="none" stroke="#2d5478" stroke-width="6"/>',
    '  <path d="M 30 56 L 68 56 M 24 78 L 60 78 M 34 100 L 66 100" fill="none" stroke="#b58524" stroke-width="3.6"/>',
    '  <!-- どきどきする心 -->',
    '  <path d="M 100 124 C 92 110 74 106 62 116 C 46 128 46 150 60 162 C 74 174 90 178 100 182 C 110 178 126 174 140 162 C 154 150 154 128 138 116 C 126 106 108 110 100 124 Z" fill="#f4a6b8" stroke="#3a332c" stroke-width="5"/>',
    '  <path d="M 78 136 C 72 142 72 152 78 158 M 122 136 C 128 142 128 152 122 158" fill="none" stroke="#e07a95" stroke-width="3.4"/>',
    '  <path d="M 162 112 L 172 104 L 166 120 L 176 116" fill="none" stroke="#e36846" stroke-width="3.4"/>',
    '  ' + sparkle(36, 124, 4.4),
    '</g>'
  ].join('');

  /* =========================================================
     苦 — 小篆「苦」: にがい草（艹）と「古」
     ========================================================= */
  var NIGAI_SVG = [
    '<g stroke-linecap="round" stroke-linejoin="round">',
    '  <!-- 草（艹） -->',
    '  <path d="M 52 70 C 46 52 46 36 52 22 C 62 34 66 52 64 70 Z" fill="#8fbf6a" stroke="#3a332c" stroke-width="4.6"/>',
    '  <path d="M 70 74 C 62 56 60 40 64 26 C 78 36 86 56 86 74 Z" fill="#68a365" stroke="#3a332c" stroke-width="4.6"/>',
    '  <path d="M 38 62 C 32 48 34 34 44 24 C 52 34 54 48 50 62 Z" fill="#68a365" stroke="#3a332c" stroke-width="4.4"/>',
    '  <path d="M 148 70 C 154 52 154 36 148 22 C 138 34 134 52 136 70 Z" fill="#8fbf6a" stroke="#3a332c" stroke-width="4.6"/>',
    '  <path d="M 130 74 C 138 56 140 40 136 26 C 122 36 114 56 114 74 Z" fill="#68a365" stroke="#3a332c" stroke-width="4.6"/>',
    '  <path d="M 162 62 C 168 48 166 34 156 24 C 148 34 146 48 150 62 Z" fill="#68a365" stroke="#3a332c" stroke-width="4.4"/>',
    '  <!-- 十 -->',
    '  <rect x="32" y="88" width="136" height="16" rx="8" fill="#9e6d43" stroke="#3a332c" stroke-width="4.6"/>',
    '  <rect x="92" y="70" width="16" height="60" rx="8" fill="#9e6d43" stroke="#3a332c" stroke-width="4.6"/>',
    '  <!-- にがい汁を入れたうつわ（口） -->',
    '  <path d="M 58 128 C 58 120 142 120 142 128 L 142 158 C 142 176 124 184 100 184 C 76 184 58 176 58 158 Z" fill="#fff6e8" stroke="#3a332c" stroke-width="5"/>',
    '  <path d="M 66 138 C 82 130 118 130 134 138 C 130 148 118 152 100 152 C 82 152 70 148 66 138 Z" fill="#8fbf6a" stroke="#3a332c" stroke-width="4"/>',
    '  <path d="M 84 162 C 92 156 100 160 100 166 C 100 172 92 174 86 170" fill="none" stroke="#3f7340" stroke-width="3.6"/>',
    '  <path d="M 116 162 C 124 156 132 160 132 166 C 132 172 124 174 118 170" fill="none" stroke="#3f7340" stroke-width="3.6"/>',
    '  ' + sparkle(28, 106, 4.2),
    '  ' + sparkle(174, 104, 4.2),
    '</g>'
  ].join('');

  /* =========================================================
     幸 — 小篆「幸」: 手かせ形から生まれたしあわせのおまもり
     ========================================================= */
  var SACHI_SVG = [
    '<g stroke-linecap="round" stroke-linejoin="round">',
    '  <!-- しあわせをよぶおまもり（手かせ形） -->',
    '  <path d="M 100 52 C 84 46 70 34 62 20 M 100 52 C 116 46 130 34 138 20" fill="none" stroke="#3a332c" stroke-width="13"/>',
    '  <path d="M 100 52 C 84 46 70 34 62 20 M 100 52 C 116 46 130 34 138 20" fill="none" stroke="#e8b84b" stroke-width="7"/>',
    '  <path d="M 56 20 C 50 14 52 8 60 10 C 68 12 72 18 70 26 Z" fill="#f0c766" stroke="#3a332c" stroke-width="3.8"/>',
    '  <path d="M 144 20 C 150 14 148 8 140 10 C 132 12 128 18 130 26 Z" fill="#f0c766" stroke="#3a332c" stroke-width="3.8"/>',
    '  <rect x="52" y="52" width="96" height="16" rx="8" fill="#e8b84b" stroke="#3a332c" stroke-width="4.6"/>',
    '  <rect x="92" y="50" width="16" height="62" rx="8" fill="#f0c766" stroke="#3a332c" stroke-width="4.6"/>',
    '  <rect x="66" y="70" width="12" height="24" rx="6" fill="#e8b84b" stroke="#3a332c" stroke-width="4"/>',
    '  <rect x="122" y="70" width="12" height="24" rx="6" fill="#e8b84b" stroke="#3a332c" stroke-width="4"/>',
    '  <rect x="42" y="88" width="116" height="16" rx="8" fill="#e8b84b" stroke="#3a332c" stroke-width="4.6"/>',
    '  <rect x="92" y="100" width="16" height="78" rx="8" fill="#9e6d43" stroke="#3a332c" stroke-width="4.6"/>',
    '  <circle cx="100" cy="140" r="13" fill="#f0c766" stroke="#3a332c" stroke-width="4.4"/>',
    '  <path d="M 100 140 L 100 150 M 100 140 L 108 144" fill="none" stroke="#b58524" stroke-width="3"/>',
    '  <!-- 赤いひも -->',
    '  <path d="M 88 40 C 76 32 68 34 70 44 C 72 52 84 50 88 44 C 96 50 108 52 110 44 C 112 34 104 32 92 40 Z" fill="#e36846" stroke="#3a332c" stroke-width="3.6"/>',
    '  ' + sparkle(30, 64, 4.6),
    '  ' + sparkle(170, 118, 4.6),
    '  ' + sparkle(36, 150, 4.2),
    '</g>'
  ].join('');

  /* =========================================================
     血 — 甲骨文「血」: 神にそそぐ器（皿）と血のしずく
     ========================================================= */
  var CHI_SVG = [
    '<g stroke-linecap="round" stroke-linejoin="round">',
    '  <!-- 神にそそぐ器（皿） -->',
    '  <path d="M 40 60 C 40 52 48 50 52 58 L 60 70 M 160 60 C 160 52 152 50 148 58 L 140 70" fill="none" stroke="#3a332c" stroke-width="10"/>',
    '  <path d="M 40 60 C 40 52 48 50 52 58 L 60 70 M 160 60 C 160 52 152 50 148 58 L 140 70" fill="none" stroke="#e8b84b" stroke-width="5"/>',
    '  <path d="M 40 70 L 160 70 C 160 104 148 138 132 152 L 68 152 C 52 138 40 104 40 70 Z" fill="#e8b84b" stroke="#3a332c" stroke-width="5"/>',
    '  <path d="M 48 88 C 76 80 124 80 152 88" fill="none" stroke="#b58524" stroke-width="4"/>',
    '  <path d="M 56 134 C 80 128 120 128 144 134" fill="none" stroke="#b58524" stroke-width="3.6"/>',
    '  <!-- 足 -->',
    '  <path d="M 72 152 L 60 184 L 80 184 L 88 152 Z" fill="#f0c766" stroke="#3a332c" stroke-width="4.6"/>',
    '  <path d="M 128 152 L 140 184 L 120 184 L 112 152 Z" fill="#f0c766" stroke="#3a332c" stroke-width="4.6"/>',
    '  <!-- いけにえの血のしずく -->',
    '  <path d="M 100 86 C 110 102 118 114 118 126 C 118 138 110 146 100 146 C 90 146 82 138 82 126 C 82 114 90 102 100 86 Z" fill="#e36846" stroke="#3a332c" stroke-width="4.6"/>',
    '  <path d="M 92 124 C 94 118 98 112 100 108" fill="none" stroke="#fff6e8" stroke-width="3.4"/>',
    '  <ellipse cx="100" cy="142" rx="30" ry="6" fill="#e36846" opacity="0.35"/>',
    '  ' + sparkle(28, 44, 4.4),
    '  ' + sparkle(172, 92, 4.4),
    '</g>'
  ].join('');

  /* =========================================================
     身 — 甲骨文「身」: 横むきの人のからだ（ふくらんだ腹と長い脚）
     ========================================================= */
  var KARADA_SVG = [
    '<g stroke-linecap="round" stroke-linejoin="round">',
    '  <!-- 横むきの人のからだ -->',
    '  <circle cx="112" cy="42" r="17" fill="#f4dec2" stroke="#3a332c" stroke-width="5"/>',
    '  <path d="M 96 38 C 96 22 114 16 126 24 C 132 28 130 38 122 36 C 112 30 104 34 102 44 C 100 50 94 46 96 38 Z" fill="#5a4636" stroke="#3a332c" stroke-width="3.8"/>',
    '  <path d="M 112 46 C 116 46 120 45 122 42" fill="none" stroke="#3a332c" stroke-width="3.2"/>',
    '  <path d="M 104 60 C 86 66 74 82 72 102 C 70 122 78 138 92 148 C 104 156 120 154 130 144 C 142 132 146 112 142 94 C 138 76 124 62 104 60 Z" fill="#f4dec2" stroke="#3a332c" stroke-width="5"/>',
    '  <path d="M 104 88 C 116 84 130 90 134 104 C 138 120 130 136 114 140 C 100 144 88 134 88 118 C 88 102 94 92 104 88 Z" fill="#f4dec2" stroke="#3a332c" stroke-width="4.4"/>',
    '  <path d="M 108 112 C 114 108 122 110 122 116 C 122 122 114 124 110 120" fill="none" stroke="#9e6d43" stroke-width="3.4"/>',
    '  <path d="M 84 140 C 98 150 118 152 132 144 L 132 158 C 116 166 96 164 82 154 Z" fill="#5fa8cc" stroke="#3a332c" stroke-width="4.4"/>',
    '  <path d="M 96 156 C 94 168 96 178 100 186 C 108 186 114 178 114 166" fill="#f4dec2" stroke="#3a332c" stroke-width="5"/>',
    '  <path d="M 98 180 C 104 184 112 184 118 180" fill="none" stroke="#3a332c" stroke-width="4.4"/>',
    '  <!-- うしろにまわした腕 -->',
    '  <path d="M 78 96 C 68 114 68 134 78 148" fill="none" stroke="#3a332c" stroke-width="11"/>',
    '  <path d="M 78 96 C 68 114 68 134 78 148" fill="none" stroke="#f4dec2" stroke-width="6"/>',
    '  ' + sparkle(38, 58, 4.6),
    '  ' + sparkle(172, 74, 4.4),
    '</g>'
  ].join('');

  /* =========================================================
     面 — 甲骨文「面」: かおのわくの中の目
     ========================================================= */
  var MEN_SVG = [
    '<g stroke-linecap="round" stroke-linejoin="round">',
    '  <!-- かおのわく -->',
    '  <path d="M 62 46 C 96 30 140 26 162 38 C 172 70 166 114 150 142 C 132 168 104 178 82 180 C 62 154 44 120 40 94 C 38 72 46 56 62 46 Z" fill="#f4dec2" stroke="#3a332c" stroke-width="5.2"/>',
    '  <!-- かみのけ -->',
    '  <path d="M 62 46 C 96 30 140 26 162 38 C 150 50 118 52 96 52 C 80 52 68 52 62 46 Z" fill="#5a4636" stroke="#3a332c" stroke-width="4"/>',
    '  <!-- 目 -->',
    '  <g transform="rotate(-16 104 100)">',
    '    <ellipse cx="104" cy="100" rx="34" ry="22" fill="#fff6e8" stroke="#3a332c" stroke-width="4.6"/>',
    '    <circle cx="108" cy="100" r="13" fill="#9e6d43" stroke="#3a332c" stroke-width="3.6"/>',
    '    <circle cx="108" cy="100" r="6" fill="#3a332c"/>',
    '    <circle cx="103" cy="95" r="3.2" fill="#fff6e8"/>',
    '  </g>',
    '  <path d="M 74 76 C 90 66 118 64 138 72" fill="none" stroke="#3a332c" stroke-width="4.2"/>',
    '  <!-- はなとほお -->',
    '  <path d="M 128 128 C 136 132 140 140 136 146" fill="none" stroke="#3a332c" stroke-width="3.8"/>',
    '  <ellipse cx="64" cy="134" rx="12" ry="8" fill="#f4a6b8" opacity="0.7"/>',
    '  <path d="M 96 160 C 104 164 112 164 120 160" fill="none" stroke="#3a332c" stroke-width="3.8"/>',
    '  ' + sparkle(30, 54, 4.4),
    '  ' + sparkle(176, 156, 4.4),
    '</g>'
  ].join('');

  /* =========================================================
     死 — 甲骨文「死」: 割れた骨（歹）と、ひざまずく人（匕）
     ========================================================= */
  var SHI_SVG = [
    '<g stroke-linecap="round" stroke-linejoin="round">',
    '  <!-- 甲骨文「死」: 左に縦長の朽ちた骨（歹）、右にひざまずいて悼む人（匕） -->',
    '  <!-- 左上の骨（と側面の骨の枝） -->',
    '  <path d="M 74 40 C 70 28 86 23 92 34 C 96 40 92 48 88 52 L 86 84 C 95 80 103 80 107 85 C 111 92 103 98 94 96 L 82 97 L 80 112 L 69 110 L 72 62 C 68 56 70 46 74 40 Z" fill="#fff6e8" stroke="#3a332c" stroke-width="4.6"/>',
    '  <path d="M 77 45 C 75 60 75 78 76 92" fill="none" stroke="#d4ab82" stroke-width="3"/>',
    '  <path d="M 78 52 L 84 58 L 78 65 L 84 72 M 82 84 L 86 90 L 80 94" fill="none" stroke="#3a332c" stroke-width="2.8"/>',
    '  <path d="M 90 88 C 95 86 100 86 103 88" fill="none" stroke="#d4ab82" stroke-width="2.8"/>',
    '  <!-- 左下に横たわる骨のかけら -->',
    '  <path d="M 68 118 L 104 112 L 108 170 L 66 174 Z" fill="#fff6e8" stroke="#3a332c" stroke-width="4.8"/>',
    '  <circle cx="69" cy="121" r="7" fill="#fff6e8" stroke="#3a332c" stroke-width="4.2"/>',
    '  <circle cx="102" cy="116" r="7" fill="#fff6e8" stroke="#3a332c" stroke-width="4.2"/>',
    '  <path d="M 68 139 L 106 134" fill="none" stroke="#3a332c" stroke-width="3.2"/>',
    '  <path d="M 76 152 L 96 149 M 84 158 L 88 164 L 82 168" fill="none" stroke="#d4ab82" stroke-width="2.8"/>',
    '  <!-- 右でひざまずく人（匕）のかお -->',
    '  <ellipse cx="124" cy="41" rx="15" ry="15.5" fill="#f4dec2" stroke="#3a332c" stroke-width="4.6"/>',
    '  <path d="M 111 45 C 110 29 122 22 132 27 C 139 31 140 41 137 47 C 132 39 124 35 118 43 C 116 47 112 49 111 45 Z" fill="#5a4636" stroke="#3a332c" stroke-width="3.8"/>',
    '  <path d="M 114 42 C 117 40 120 40 122 42" fill="none" stroke="#3a332c" stroke-width="3.2"/>',
    '  <path d="M 113 50 C 117 52 120 52 123 50" fill="none" stroke="#3a332c" stroke-width="2.8"/>',
    '  <circle cx="109" cy="47" r="2.6" fill="#f4a6b8"/>',
    '  <path d="M 112 54 C 109 60 110 64 113 65 C 116 63 116 59 114 54 Z" fill="#bce2f2" stroke="#3a332c" stroke-width="2.6"/>',
    '  <!-- 祈りをささげる、前にのばした腕と手 -->',
    '  <path d="M 122 74 C 112 78 104 86 98 94 L 104 104 C 112 96 122 90 128 88 Z" fill="#4d7ea8" stroke="#3a332c" stroke-width="4.4"/>',
    '  <path d="M 98 90 C 104 90 108 96 106 104 C 102 110 94 108 92 102 C 90 96 93 91 98 90 Z" fill="#f4dec2" stroke="#3a332c" stroke-width="3.8"/>',
    '  <path d="M 97 92 L 100 106" fill="none" stroke="#3a332c" stroke-width="2.6"/>',
    '  <!-- 右のからだ（ひざまずいて前に傾く喪の姿） -->',
    '  <path d="M 118 56 C 130 52 139 64 139 82 C 139 100 132 116 128 132 C 124 148 126 162 132 175 L 114 175 C 108 160 108 144 112 128 C 116 112 116 100 114 86 C 112 72 112 62 118 56 Z" fill="#2d5478" stroke="#3a332c" stroke-width="4.8"/>',
    '  <path d="M 126 66 C 130 84 130 104 124 124 C 120 140 118 156 120 170" fill="none" stroke="#4d7ea8" stroke-width="3.4"/>',
    '  <path d="M 128 140 C 137 146 137 160 131 170" fill="none" stroke="#3a332c" stroke-width="3.6"/>',
    '  <!-- 悼みのしずく -->',
    '  <circle cx="90" cy="126" r="3" fill="#bce2f2" stroke="#3a332c" stroke-width="2.2"/>',
    '</g>'
  ].join('');

  /* =========================================================
     指 — 金文「指」: さししめす手（扌）と、うつわ（旨）
     ========================================================= */
  var YUBI_SVG = [
    '<g stroke-linecap="round" stroke-linejoin="round">',
    '  <!-- さししめす手（扌） -->',
    '  <path d="M 40 154 C 32 166 34 178 44 184 C 54 188 64 180 66 168 C 68 158 62 148 54 146 Z" fill="#4d7ea8" stroke="#3a332c" stroke-width="4.6"/>',
    '  <path d="M 56 150 C 50 132 54 112 64 98 C 72 88 88 86 98 94 C 106 102 104 114 96 120 C 88 126 80 132 76 144 C 74 152 70 158 64 162 Z" fill="#f4dec2" stroke="#3a332c" stroke-width="5"/>',
    '  <path d="M 90 94 C 100 80 114 64 130 50 C 138 42 150 48 146 58 C 134 74 120 92 106 106 Z" fill="#f4dec2" stroke="#3a332c" stroke-width="5"/>',
    '  <path d="M 128 52 C 136 44 148 50 144 60 C 142 66 136 70 130 68 Z" fill="#f4dec2" stroke="#3a332c" stroke-width="4.4"/>',
    '  <path d="M 70 98 C 62 86 64 72 74 64 C 84 58 94 66 92 78 C 90 86 86 92 82 98" fill="#f4dec2" stroke="#3a332c" stroke-width="4.6"/>',
    '  <path d="M 80 68 C 84 76 84 84 82 92" fill="none" stroke="#3a332c" stroke-width="3.2"/>',
    '  <path d="M 60 102 C 50 96 40 100 40 110 C 40 120 52 124 60 118" fill="#f4dec2" stroke="#3a332c" stroke-width="4.6"/>',
    '  <path d="M 70 114 C 76 108 84 108 88 114 M 74 128 C 80 122 88 122 92 128" fill="none" stroke="#9e6d43" stroke-width="3.2"/>',
    '  <!-- さじ（旨） -->',
    '  <g transform="rotate(-20 164 40)">',
    '    <ellipse cx="164" cy="40" rx="16" ry="10" fill="#f0c766" stroke="#3a332c" stroke-width="4.4"/>',
    '    <path d="M 154 42 C 156 37 162 35 168 37" fill="none" stroke="#b58524" stroke-width="3"/>',
    '  </g>',
    '  <path d="M 152 54 C 148 64 144 74 142 84" fill="none" stroke="#3a332c" stroke-width="9"/>',
    '  <path d="M 152 54 C 148 64 144 74 142 84" fill="none" stroke="#b58524" stroke-width="4.8"/>',
    '  <!-- あまいものを入れたうつわ（甘） -->',
    '  <path d="M 114 100 C 114 92 174 92 174 100 L 174 150 C 174 168 156 176 144 176 C 132 176 114 168 114 150 Z" fill="#fff6e8" stroke="#3a332c" stroke-width="5"/>',
    '  <path d="M 122 112 C 138 104 152 104 166 112 C 162 124 150 128 144 128 C 138 128 126 124 122 112 Z" fill="#fae39e" stroke="#3a332c" stroke-width="4"/>',
    '  <path d="M 132 88 C 128 80 132 74 138 74 M 150 86 C 146 78 150 72 156 72" fill="none" stroke="#b58524" stroke-width="3.2"/>',
    '  ' + sparkle(28, 64, 4.4),
    '  ' + sparkle(180, 140, 4.4),
    '</g>'
  ].join('');

  /* =========================================================
     歯 — 甲骨文「歯」: くちの中の歯
     ========================================================= */
  var HA_SVG = [
    '<g stroke-linecap="round" stroke-linejoin="round">',
    '  <!-- くち -->',
    '  <path d="M 40 46 C 40 36 50 34 54 44 L 58 58 L 142 58 L 146 44 C 150 34 160 36 160 46 L 160 146 C 160 170 140 184 112 184 L 88 184 C 60 184 40 170 40 146 Z" fill="#6b3a3a" stroke="#3a332c" stroke-width="5.2"/>',
    '  <!-- 上の歯 -->',
    '  <path d="M 64 58 L 96 58 L 96 100 C 96 108 88 112 80 112 C 72 112 64 108 64 100 Z" fill="#fff6e8" stroke="#3a332c" stroke-width="4.6"/>',
    '  <path d="M 104 58 L 136 58 L 136 100 C 136 108 128 112 120 112 C 112 112 104 108 104 100 Z" fill="#fff6e8" stroke="#3a332c" stroke-width="4.6"/>',
    '  <!-- 下の歯 -->',
    '  <path d="M 64 146 C 64 136 72 130 80 130 C 88 130 96 136 96 146 L 96 178 L 64 174 Z" fill="#fff6e8" stroke="#3a332c" stroke-width="4.6"/>',
    '  <path d="M 104 146 C 104 136 112 130 120 130 C 128 130 136 136 136 146 L 136 174 L 104 178 Z" fill="#fff6e8" stroke="#3a332c" stroke-width="4.6"/>',
    '  <!-- した -->',
    '  <path d="M 84 160 C 96 150 116 152 124 164 C 116 172 96 172 84 160 Z" fill="#f4a6b8" stroke="#3a332c" stroke-width="3.8"/>',
    '  <!-- はぐき -->',
    '  <path d="M 60 118 C 78 112 122 112 140 118" fill="none" stroke="#e88c8c" stroke-width="5"/>',
    '  ' + sparkle(26, 100, 4.4),
    '  ' + sparkle(174, 76, 4.4),
    '</g>'
  ].join('');

  /* =========================================================
     悲 — 小篆「悲」: ひろげた羽（非）と、かなしむ心
     ========================================================= */
  var KANASHII_SVG = [
    '<g stroke-linecap="round" stroke-linejoin="round">',
    '  <!-- 左右にひろげた羽（非） -->',
    '  <path d="M 84 28 C 66 26 48 34 36 48 C 52 52 68 50 84 46 Z" fill="#4d7ea8" stroke="#3a332c" stroke-width="4.6"/>',
    '  <path d="M 84 52 C 64 52 44 60 30 74 C 48 78 66 74 84 68 Z" fill="#5fa8cc" stroke="#3a332c" stroke-width="4.6"/>',
    '  <path d="M 84 76 C 66 78 48 86 38 98 C 54 102 70 98 84 92 Z" fill="#4d7ea8" stroke="#3a332c" stroke-width="4.6"/>',
    '  <rect x="78" y="26" width="14" height="72" rx="7" fill="#2d5478" stroke="#3a332c" stroke-width="4.4"/>',
    '  <path d="M 116 28 C 134 26 152 34 164 48 C 148 52 132 50 116 46 Z" fill="#4d7ea8" stroke="#3a332c" stroke-width="4.6"/>',
    '  <path d="M 116 52 C 136 52 156 60 170 74 C 152 78 134 74 116 68 Z" fill="#5fa8cc" stroke="#3a332c" stroke-width="4.6"/>',
    '  <path d="M 116 76 C 134 78 152 86 162 98 C 146 102 130 98 116 92 Z" fill="#4d7ea8" stroke="#3a332c" stroke-width="4.6"/>',
    '  <rect x="108" y="26" width="14" height="72" rx="7" fill="#2d5478" stroke="#3a332c" stroke-width="4.4"/>',
    '  <!-- かなしむ心 -->',
    '  <path d="M 100 122 C 92 108 74 104 62 114 C 46 126 46 148 60 160 C 74 172 90 176 100 182 C 110 176 126 172 140 160 C 154 148 154 126 138 114 C 126 104 108 108 100 122 Z" fill="#f4a6b8" stroke="#3a332c" stroke-width="5"/>',
    '  <path d="M 78 134 C 72 140 72 150 78 156 M 122 134 C 128 140 128 150 122 156" fill="none" stroke="#e07a95" stroke-width="3.4"/>',
    '  <path d="M 130 140 C 134 150 134 158 130 166 C 126 158 126 150 130 140 Z" fill="#5fa8cc" stroke="#3a332c" stroke-width="3.4"/>',
    '  ' + sparkle(28, 54, 4.4),
    '  ' + sparkle(174, 120, 4.4),
    '</g>'
  ].join('');

  /* =========================================================
     美 — 甲骨文「美」: 角のある羊と、手足をひろげた人
     ========================================================= */
  var UTSUKUSHII_SVG = [
    '<g stroke-linecap="round" stroke-linejoin="round">',
    '  <!-- 角のある羊 -->',
    '  <path d="M 88 56 C 84 36 68 20 44 16 C 36 14 32 22 40 26 C 58 30 70 42 74 60 Z" fill="#e8b84b" stroke="#3a332c" stroke-width="4.8"/>',
    '  <path d="M 112 56 C 116 36 132 20 156 16 C 164 14 168 22 160 26 C 142 30 130 42 126 60 Z" fill="#e8b84b" stroke="#3a332c" stroke-width="4.8"/>',
    '  <path d="M 54 22 C 62 26 68 32 74 40 M 146 22 C 138 26 132 32 126 40" fill="none" stroke="#b58524" stroke-width="3.2"/>',
    '  <path d="M 100 60 C 82 60 68 72 66 88 C 64 104 76 114 100 114 C 124 114 136 104 134 88 C 132 72 118 60 100 60 Z" fill="#fff6e8" stroke="#3a332c" stroke-width="5"/>',
    '  <path d="M 74 72 C 82 64 92 62 100 64 C 108 62 118 64 126 72 C 118 78 108 78 100 74 C 92 78 82 78 74 72 Z" fill="#f4dec2" stroke="#3a332c" stroke-width="4"/>',
    '  <path d="M 84 88 C 88 84 92 84 96 88 M 104 88 C 108 84 112 84 116 88" fill="none" stroke="#3a332c" stroke-width="3.6"/>',
    '  <path d="M 100 96 C 98 102 98 106 102 108 M 90 108 C 96 112 104 112 110 108" fill="none" stroke="#3a332c" stroke-width="3.4"/>',
    '  <!-- からだ -->',
    '  <path d="M 100 114 C 76 114 60 130 58 148 C 56 166 72 180 100 180 C 128 180 144 166 142 148 C 140 130 124 114 100 114 Z" fill="#fff6e8" stroke="#3a332c" stroke-width="5"/>',
    '  <path d="M 72 122 C 60 130 46 144 42 160 C 40 168 48 172 54 166 C 60 152 70 140 82 132 Z" fill="#f4dec2" stroke="#3a332c" stroke-width="4.6"/>',
    '  <path d="M 128 122 C 140 130 154 144 158 160 C 160 168 152 172 146 166 C 140 152 130 140 118 132 Z" fill="#f4dec2" stroke="#3a332c" stroke-width="4.6"/>',
    '  <path d="M 84 174 L 80 186 L 94 186 L 96 174 Z" fill="#5a4636" stroke="#3a332c" stroke-width="4"/>',
    '  <path d="M 116 174 L 120 186 L 106 186 L 104 174 Z" fill="#5a4636" stroke="#3a332c" stroke-width="4"/>',
    '  ' + sparkle(30, 100, 4.4),
    '  ' + sparkle(172, 104, 4.4),
    '</g>'
  ].join('');

  /* =========================================================
     鼻 — 小篆「鼻」: 息を出すはな（自）と、そなえものの台（畀）
     ========================================================= */
  var HANA_SVG = [
    '<g stroke-linecap="round" stroke-linejoin="round">',
    '  <!-- はな（自） -->',
    '  <path d="M 100 16 C 110 32 120 46 128 60 C 138 74 138 92 128 102 C 114 112 86 112 72 102 C 62 92 62 74 72 60 C 80 46 90 32 100 16 Z" fill="#f4dec2" stroke="#3a332c" stroke-width="5.2"/>',
    '  <path d="M 100 30 C 98 44 98 58 100 70" fill="none" stroke="#d4ab82" stroke-width="3.6"/>',
    '  <path d="M 78 88 C 84 82 94 82 98 88 C 96 96 84 98 78 88 Z" fill="#6b4527" stroke="#3a332c" stroke-width="3.8"/>',
    '  <path d="M 122 88 C 116 82 106 82 102 88 C 104 96 116 98 122 88 Z" fill="#6b4527" stroke="#3a332c" stroke-width="3.8"/>',
    '  <ellipse cx="66" cy="96" rx="10" ry="7" fill="#f4a6b8" opacity="0.6"/>',
    '  <ellipse cx="134" cy="96" rx="10" ry="7" fill="#f4a6b8" opacity="0.6"/>',
    '  <!-- そなえものの台（畀） -->',
    '  <rect x="56" y="120" width="88" height="36" rx="8" fill="#f0c766" stroke="#3a332c" stroke-width="4.8"/>',
    '  <path d="M 78 122 L 78 154 M 100 122 L 100 154 M 122 122 L 122 154 M 58 138 L 142 138" fill="none" stroke="#b58524" stroke-width="3.6"/>',
    '  <rect x="42" y="158" width="116" height="14" rx="7" fill="#9e6d43" stroke="#3a332c" stroke-width="4.4"/>',
    '  <path d="M 64 172 L 60 186 L 76 186 L 78 172 Z" fill="#9e6d43" stroke="#3a332c" stroke-width="4.2"/>',
    '  <path d="M 136 172 L 140 186 L 124 186 L 122 172 Z" fill="#9e6d43" stroke="#3a332c" stroke-width="4.2"/>',
    '  ' + sparkle(30, 46, 4.4),
    '  ' + sparkle(172, 62, 4.4),
    '</g>'
  ].join('');

  /* =========================================================
     命 — 甲骨文「命」: おおう屋根（亼）の下、ひざまずく人（卩）
     ========================================================= */
  var INOCHI_SVG = [
    '<g stroke-linecap="round" stroke-linejoin="round">',
    '  <!-- おおう屋根（亼） -->',
    '  <path d="M 100 14 L 144 74 L 128 84 L 100 48 L 72 84 L 56 74 Z" fill="#2d5478" stroke="#3a332c" stroke-width="5"/>',
    '  <path d="M 100 30 L 126 68 M 100 30 L 74 68" fill="none" stroke="#4d7ea8" stroke-width="3.6"/>',
    '  <!-- いいつけの玉 -->',
    '  <circle cx="100" cy="92" r="11" fill="#f0c766" stroke="#3a332c" stroke-width="4.4"/>',
    '  <circle cx="100" cy="92" r="4.6" fill="#fdfaf3" stroke="#3a332c" stroke-width="2.6"/>',
    '  <!-- ひざまずく人（卩） -->',
    '  <circle cx="100" cy="118" r="15" fill="#f4dec2" stroke="#3a332c" stroke-width="4.8"/>',
    '  <path d="M 88 114 C 88 102 102 98 112 104 C 116 108 114 116 108 114 C 102 110 96 112 94 120 C 92 124 86 122 88 114 Z" fill="#5a4636" stroke="#3a332c" stroke-width="3.4"/>',
    '  <path d="M 100 130 C 118 132 132 146 136 162 C 140 176 128 184 112 184 C 96 184 82 176 76 166 C 72 158 78 150 88 152 C 96 154 104 152 106 146 C 108 140 102 136 96 138 C 90 140 86 132 100 130 Z" fill="#e07a95" stroke="#3a332c" stroke-width="5"/>',
    '  <path d="M 88 166 C 102 172 120 172 130 166" fill="none" stroke="#f4a6b8" stroke-width="4"/>',
    '  <path d="M 78 178 C 94 186 118 186 136 178" fill="none" stroke="#3a332c" stroke-width="4.4"/>',
    '  ' + sparkle(28, 62, 4.4),
    '  ' + sparkle(174, 126, 4.4),
    '</g>'
  ].join('');

  /* =========================================================
     薬 — 金文「薬」: 薬草の芽（艹）と、らせんの実・木の根（楽）
     ========================================================= */
  var KUSURI_SVG = [
    '<g stroke-linecap="round" stroke-linejoin="round">',
    '  <!-- 薬草の芽（艹） -->',
    '  <path d="M 58 78 C 46 66 40 48 46 30 C 62 38 72 56 70 78 Z" fill="#68a365" stroke="#3a332c" stroke-width="4.6"/>',
    '  <path d="M 62 78 C 58 58 62 38 74 24 C 84 40 86 62 78 78 Z" fill="#8fbf6a" stroke="#3a332c" stroke-width="4.6"/>',
    '  <path d="M 44 74 C 34 60 32 44 38 30 C 48 40 52 58 50 74 Z" fill="#8fbf6a" stroke="#3a332c" stroke-width="4.4"/>',
    '  <path d="M 142 78 C 154 66 160 48 154 30 C 138 38 128 56 130 78 Z" fill="#68a365" stroke="#3a332c" stroke-width="4.6"/>',
    '  <path d="M 138 78 C 142 58 138 38 126 24 C 116 40 114 62 122 78 Z" fill="#8fbf6a" stroke="#3a332c" stroke-width="4.6"/>',
    '  <path d="M 156 74 C 166 60 168 44 162 30 C 152 40 148 58 150 74 Z" fill="#8fbf6a" stroke="#3a332c" stroke-width="4.4"/>',
    '  <circle cx="52" cy="86" r="7" fill="#e36846" stroke="#3a332c" stroke-width="3.4"/>',
    '  <circle cx="148" cy="86" r="7" fill="#e36846" stroke="#3a332c" stroke-width="3.4"/>',
    '  <!-- らせんの実（楽の幺） -->',
    '  <path d="M 90 104 C 82 96 66 96 58 106 C 50 116 54 130 68 134 C 82 138 94 128 94 114 C 94 104 86 96 76 96 C 68 96 62 102 60 110" fill="none" stroke="#3a332c" stroke-width="10"/>',
    '  <path d="M 90 104 C 82 96 66 96 58 106 C 50 116 54 130 68 134 C 82 138 94 128 94 114 C 94 104 86 96 76 96 C 68 96 62 102 60 110" fill="none" stroke="#f0c766" stroke-width="5"/>',
    '  <path d="M 110 104 C 118 96 134 96 142 106 C 150 116 146 130 132 134 C 118 138 106 128 106 114 C 106 104 114 96 124 96 C 132 96 138 102 140 110" fill="none" stroke="#3a332c" stroke-width="10"/>',
    '  <path d="M 110 104 C 118 96 134 96 142 106 C 150 116 146 130 132 134 C 118 138 106 128 106 114 C 106 104 114 96 124 96 C 132 96 138 102 140 110" fill="none" stroke="#f0c766" stroke-width="5"/>',
    '  <!-- 木の幹と根 -->',
    '  <path d="M 100 128 L 100 162" fill="none" stroke="#3a332c" stroke-width="14"/>',
    '  <path d="M 100 128 L 100 162" fill="none" stroke="#9e6d43" stroke-width="8"/>',
    '  <path d="M 100 158 C 86 168 72 176 58 182 M 100 158 C 114 168 128 176 142 182 M 100 160 L 100 184" fill="none" stroke="#3a332c" stroke-width="12"/>',
    '  <path d="M 100 158 C 86 168 72 176 58 182 M 100 158 C 114 168 128 176 142 182 M 100 160 L 100 184" fill="none" stroke="#9e6d43" stroke-width="6"/>',
    '  <path d="M 84 142 C 70 142 60 136 54 126 M 116 142 C 130 142 140 136 146 126" fill="none" stroke="#3a332c" stroke-width="10"/>',
    '  <path d="M 84 142 C 70 142 60 136 54 126 M 116 142 C 130 142 140 136 146 126" fill="none" stroke="#9e6d43" stroke-width="5"/>',
    '  ' + sparkle(24, 104, 4.2),
    '  ' + sparkle(178, 150, 4.4),
    '</g>'
  ].join('');

  /* =========================================================
     和 — 金文「和」: いね（禾）とうつわ（口）のやわらぎ
     ========================================================= */
  var NAGOYAKA_SVG = [
    '<g stroke-linecap="round" stroke-linejoin="round">',
    '  <!-- いね（禾） -->',
    '  <path d="M 62 54 C 60 96 60 138 62 180" fill="none" stroke="#3a332c" stroke-width="12"/>',
    '  <path d="M 62 54 C 60 96 60 138 62 180" fill="none" stroke="#8fbf6a" stroke-width="6.4"/>',
    '  <path d="M 62 52 C 48 40 36 30 24 26 C 30 40 42 52 58 60 Z" fill="#e8b84b" stroke="#3a332c" stroke-width="4.4"/>',
    '  <path d="M 66 52 C 80 40 92 30 104 26 C 98 40 86 52 70 60 Z" fill="#f0c766" stroke="#3a332c" stroke-width="4.4"/>',
    '  <path d="M 64 38 C 54 30 44 24 34 22 M 68 38 C 78 30 88 24 98 22" fill="none" stroke="#b58524" stroke-width="3.2"/>',
    '  <path d="M 58 92 C 42 92 28 86 18 78 M 58 92 C 44 100 30 108 20 116" fill="none" stroke="#3a332c" stroke-width="10"/>',
    '  <path d="M 58 92 C 42 92 28 86 18 78 M 58 92 C 44 100 30 108 20 116" fill="none" stroke="#68a365" stroke-width="5"/>',
    '  <path d="M 58 132 C 42 132 28 126 18 118 M 58 132 C 44 140 30 148 20 156" fill="none" stroke="#3a332c" stroke-width="10"/>',
    '  <path d="M 58 132 C 42 132 28 126 18 118 M 58 132 C 44 140 30 148 20 156" fill="none" stroke="#68a365" stroke-width="5"/>',
    '  <!-- うつわ（口） -->',
    '  <path d="M 112 92 C 112 84 166 84 166 92 L 166 152 C 166 172 150 180 138 180 C 126 180 112 172 112 152 Z" fill="#fff6e8" stroke="#3a332c" stroke-width="5"/>',
    '  <path d="M 118 100 C 132 94 146 94 160 100" fill="none" stroke="#e36846" stroke-width="4.4"/>',
    '  <path d="M 124 128 C 134 124 144 124 154 128" fill="none" stroke="#e8b84b" stroke-width="4"/>',
    '  <!-- たれさがる穂 -->',
    '  <path d="M 40 34 C 72 22 116 20 158 30 C 174 34 180 48 176 68" fill="none" stroke="#3a332c" stroke-width="12"/>',
    '  <path d="M 40 34 C 72 22 116 20 158 30 C 174 34 180 48 176 68" fill="none" stroke="#b58524" stroke-width="6.4"/>',
    '  <path d="M 174 70 C 168 82 158 90 146 94 C 152 82 162 74 174 70 Z" fill="#e8b84b" stroke="#3a332c" stroke-width="4.2"/>',
    '  ' + sparkle(30, 160, 4.2),
    '  ' + sparkle(174, 132, 4.4),
    '</g>'
  ].join('');

  window.APP17_V2_ITEMS.push(
    /* 悪（形声: 心＋亜） */
    {
      char: '悪',
      mode: 'phono',
      components: [
        { glyph: '心', label: 'こころ（心）' },
        { glyph: '亜', label: 'ア（音）' }
      ],
      illustrationSvg: '<g data-origin-fit="1" transform="translate(21.839 6.6061) scale(0.78 0.9111)">' + AKU_SVG + '</g>'},
    /* 医（会意: 匚＋矢） */
    {
      char: '医',
      mode: 'ideograph',
      components: [
        { glyph: '匚', label: '道具を入れる箱（匚）' },
        { glyph: '矢', label: 'やじり（矢）' }
      ],
      illustrationSvg: I_SVG
    },
    /* 意（形声: 心＋音） */
    {
      char: '意',
      mode: 'phono',
      components: [
        { glyph: '心', label: 'こころ（心）' },
        { glyph: '音', label: 'イン（音）' }
      ],
      illustrationSvg: '<g data-origin-fit="1" transform="translate(13.1957 1.0216) scale(0.8341 0.9842)">' + IMI_SVG + '</g>'},
    /* 育（会意: 子＋肉） */
    {
      char: '育',
      mode: 'ideograph',
      components: [
        { glyph: '子', label: '逆さに生まれる子（子）' },
        { glyph: '肉', label: '母のからだ（月）' }
      ],
      illustrationSvg: '<g data-origin-fit="1" transform="translate(19.718 10.37) scale(0.78 0.8979)">' + IKU_SVG + '</g>'},
    /* 飲（形声: 飠＋欠） */
    {
      char: '飲',
      mode: 'phono',
      components: [
        { glyph: '飠', label: '食べ物を盛る器（飠）' },
        { glyph: '欠', label: 'イン（音）' }
      ],
      illustrationSvg: NOMU_SVG
    },
    /* 感（形声: 心＋咸） */
    {
      char: '感',
      mode: 'phono',
      components: [
        { glyph: '心', label: 'こころ（心）' },
        { glyph: '咸', label: 'カン（音）' }
      ],
      illustrationSvg: '<g data-origin-fit="1" transform="translate(18.3836 1.6892) scale(0.8168 0.9638)">' + KAN_SVG + '</g>'},
    /* 急（形声: 心＋及） */
    {
      char: '急',
      mode: 'phono',
      components: [
        { glyph: '心', label: 'こころ（心）' },
        { glyph: '及', label: 'キュウ（音）' }
      ],
      illustrationSvg: '<g data-origin-fit="1" transform="translate(22.02 8.1221) scale(0.78 0.9008)">' + KYUU_SVG + '</g>'},
    /* 苦（形声: 艹＋古） */
    {
      char: '苦',
      mode: 'phono',
      components: [
        { glyph: '艹', label: '草（艹）' },
        { glyph: '古', label: 'コ（音）' }
      ],
      illustrationSvg: NIGAI_SVG
    },
    /* 幸（象形: 手かせ形） */
    {
      char: '幸',
      mode: 'pictograph',
      components: [
        { glyph: '手', label: '手にはめる刑具（手かせ）' }
      ],
      illustrationSvg: SACHI_SVG
    },
    /* 血（象形: 皿＋しずく） */
    {
      char: '血',
      mode: 'pictograph',
      components: [
        { glyph: '皿', label: '神にそそぐ器（皿）' },
        { glyph: '血', label: 'いけにえの血のしずく' }
      ],
      illustrationSvg: CHI_SVG
    },
    /* 身（象形: 横むきの人のからだ） */
    {
      char: '身',
      mode: 'pictograph',
      components: [
        { glyph: '人', label: '横むきの人のからだ' }
      ],
      illustrationSvg: '<g data-origin-fit="1" transform="translate(17.255 3.9063) scale(0.7886 0.9306)">' + KARADA_SVG + '</g>'},
    /* 面（象形: かおのわく＋目） */
    {
      char: '面',
      mode: 'pictograph',
      components: [
        { glyph: '目', label: 'かおの中の目' }
      ],
      illustrationSvg: MEN_SVG
    },
    /* 死（会意: 歹＋匕） */
    {
      char: '死',
      mode: 'ideograph',
      components: [
        { glyph: '歹', label: '割れた骨（歹）' },
        { glyph: '匕', label: 'ひざまずく人（匕）' }
      ],
      illustrationSvg: SHI_SVG
    },
    /* 指（形声: 扌＋旨） */
    {
      char: '指',
      mode: 'phono',
      components: [
        { glyph: '扌', label: '手（扌）' },
        { glyph: '旨', label: 'シ（音）' }
      ],
      illustrationSvg: YUBI_SVG
    },
    /* 歯（形声: 歯＋止） */
    {
      char: '歯',
      mode: 'phono',
      components: [
        { glyph: '歯', label: 'は（歯）' },
        { glyph: '止', label: 'シ（音）' }
      ],
      illustrationSvg: HA_SVG
    },
    /* 息（会意: 自＋心／古文字の部品合成） */
    {
      char: '息', originFit: 1,
      mode: 'ideograph',
      components: [
        { glyph: '自', label: 'はな（自）' },
        { glyph: '心', label: 'こころ（心）' }
      ],
      illustrationParts: [
        { part: '自', box: { x: 49.7, y: 4.4, w: 100.7, h: 110.3 }, preserveAspectRatio: 'none' },
        { part: '心', box: { x: 29.9, y: 118.9, w: 140.2, h: 78.5 }, preserveAspectRatio: 'none' }
      ]
    },
    /* 想（形声: 心＋相＝木＋目／古文字の部品合成） */
    {
      char: '想',
      mode: 'phono',
      components: [
        { glyph: '心', label: 'こころ（心）' },
        { glyph: '相', label: 'ソウ（音）' }
      ],
      illustrationParts: [
        { part: '木', box: { x: 14, y: 10, w: 76, h: 92 }, preserveAspectRatio: 'none' },
        { part: '目', box: { x: 88, y: 16, w: 94, h: 84 }, preserveAspectRatio: 'none' },
        { part: '心', box: { x: 26, y: 110, w: 148, h: 82 }, preserveAspectRatio: 'none' }
      ]
    },
    /* 悲（形声: 心＋非） */
    {
      char: '悲',
      mode: 'phono',
      components: [
        { glyph: '心', label: 'こころ（心）' },
        { glyph: '非', label: 'ヒ（音）' }
      ],
      illustrationSvg: '<g data-origin-fit="1" transform="translate(14.6527 -3.7183) scale(0.8451 0.9972)">' + KANASHII_SVG + '</g>'},
    /* 美（会意: 羊＋大） */
    {
      char: '美',
      mode: 'ideograph',
      components: [
        { glyph: '羊', label: '角のある羊（羊）' },
        { glyph: '大', label: '手足をひろげた人（大）' }
      ],
      illustrationSvg: '<g data-origin-fit="1" transform="translate(21.195 8.7541) scale(0.78 0.9047)">' + UTSUKUSHII_SVG + '</g>'},
    /* 鼻（形声: 自＋畀） */
    {
      char: '鼻',
      mode: 'phono',
      components: [
        { glyph: '自', label: 'はな（自）' },
        { glyph: '畀', label: 'ヒ（音）' }
      ],
      illustrationSvg: HANA_SVG
    },
    /* 病（形声: 疒＋丙／古文字の部品合成） */
    {
      char: '病',
      mode: 'phono',
      components: [
        { glyph: '疒', label: 'やまい（疒）' },
        { glyph: '丙', label: 'ヘイ（音）' }
      ],
      illustrationParts: [
        { part: '疒', box: { x: 6, y: 8, w: 188, h: 184 }, preserveAspectRatio: 'none' },
        { part: '丙', box: { x: 74, y: 44, w: 94, h: 132 }, preserveAspectRatio: 'none' }
      ]
    },
    /* 味（形声: 口＋未／古文字の部品合成） */
    {
      char: '味',
      mode: 'phono',
      components: [
        { glyph: '口', label: 'くち（口）' },
        { glyph: '未', label: 'ミ（音）' }
      ],
      illustrationParts: [
        { part: '口', box: { x: 10, y: 48, w: 70, h: 84 }, preserveAspectRatio: 'none' },
        { part: '未', box: { x: 88, y: 14, w: 104, h: 172 }, preserveAspectRatio: 'none' }
      ]
    },
    /* 命（会意: 亼＋卩） */
    {
      char: '命',
      mode: 'ideograph',
      components: [
        { glyph: '亼', label: 'おおう屋根（亼）' },
        { glyph: '卩', label: 'ひざまずく人（卩）' }
      ],
      illustrationSvg: '<g data-origin-fit="1" transform="translate(11.905 12.5746) scale(0.78 0.8825)">' + INOCHI_SVG + '</g>'},
    /* 薬（形声: 艹＋楽） */
    {
      char: '薬',
      mode: 'phono',
      components: [
        { glyph: '艹', label: '草（艹）' },
        { glyph: '楽', label: 'ヤク（音）' }
      ],
      illustrationSvg: KUSURI_SVG
    },
    /* 和（形声: 禾＋口） */
    {
      char: '和',
      mode: 'phono',
      components: [
        { glyph: '禾', label: 'いね（禾）' },
        { glyph: '口', label: 'ワ（音）' }
      ],
      illustrationSvg: NAGOYAKA_SVG
    }
  );

})();
