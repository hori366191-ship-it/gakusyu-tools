/* app17 v2 小4 道具・自然・人・ことば（バッチ 4-4: 25字）
 * 形声: 刷・察・残・試・治・滋・借・種・順・松・唱・焼
 * 会意: 産・散・司・辞・周・祝・初
 * 象形: 参・氏・児・鹿・失・笑
 * 各字の最古古文字（甲骨文・金文・小篆・部品古文字）の姿勢・重心・シルエットに一致させた
 * 図鑑トーンSVG。統一パレット（和紙 / 水 / 葉 / 木・土 / 太陽 / 金 / 肌 / 岩 / 藍 / 桃）＋墨線 #3a332c。
 * 試・松は古文字composite boxに一致する共通パーツ合成（illustrationParts）。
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
     刷 — 小篆「刷」: 左に尸＋巾（㕞）、右に刀（刂）
     ========================================================= */
  var SURU_SVG = [
    '<g stroke-linecap="round" stroke-linejoin="round">',
    '  <!-- 㕞: 尸（おおい） -->',
    '  <path d="M 38 38 C 64 28 128 26 152 36 C 160 40 158 52 148 52 C 114 46 76 48 52 56 C 42 60 32 44 38 38 Z" fill="#9e6d43" stroke="#3a332c" stroke-width="5"/>',
    '  <path d="M 44 48 C 42 72 42 94 44 114 C 46 126 58 126 58 114 C 56 94 54 72 56 50 Z" fill="#9e6d43" stroke="#3a332c" stroke-width="4.6"/>',
    '  <path d="M 54 44 C 82 38 114 38 140 44" fill="none" stroke="#d4ab82" stroke-width="3.4"/>',
    '  <!-- 巾: 木の棒に掛けた布 -->',
    '  <rect x="52" y="66" width="84" height="14" rx="7" fill="#b58524" stroke="#3a332c" stroke-width="4.8"/>',
    '  <path d="M 60 78 C 56 104 56 144 60 168 C 66 178 82 174 86 166 C 90 176 106 178 114 170 C 122 176 132 174 130 164 C 128 138 130 102 128 78 Z" fill="#fff6e8" stroke="#3a332c" stroke-width="5"/>',
    '  <path d="M 90 82 C 88 110 88 140 90 168" fill="none" stroke="#9fc3e0" stroke-width="12"/>',
    '  <path d="M 90 82 C 88 110 88 140 90 168" fill="none" stroke="#3a332c" stroke-width="3.6"/>',
    '  <path d="M 70 104 C 76 110 78 120 76 130 M 110 102 C 116 110 118 120 116 132" fill="none" stroke="#4d7ea8" stroke-width="3.2"/>',
    '  <!-- 刀: 右の包丁 -->',
    '  <rect x="150" y="30" width="22" height="34" rx="8" fill="#9e6d43" stroke="#3a332c" stroke-width="4.6"/>',
    '  <path d="M 154 62 C 174 72 184 96 182 124 C 180 150 168 172 154 176 C 146 176 140 166 150 158 C 160 148 168 136 166 118 C 164 100 156 84 148 72 Z" fill="#cbd4db" stroke="#3a332c" stroke-width="4.8"/>',
    '  <path d="M 162 92 C 170 110 170 136 160 154" fill="none" stroke="#eef0ec" stroke-width="3.4"/>',
    '  ' + sparkle(26, 150, 4.0),
    '  ' + sparkle(180, 44, 3.6),
    '</g>'
  ].join('');

  /* =========================================================
     察 — 金文「察」: 大きな屋根（宀）の下に、手で肉を供える祭壇（祭）
     ========================================================= */
  var SATSU_SVG = [
    '<g stroke-linecap="round" stroke-linejoin="round">',
    '  <!-- 宀: 大きな屋根 -->',
    '  <path d="M 100 18 C 112 20 118 28 120 36" fill="none" stroke="#3a332c" stroke-width="5"/>',
    '  <path d="M 22 70 C 40 44 70 30 100 30 C 130 30 160 44 178 70 C 184 80 172 90 162 82 C 144 64 122 54 100 54 C 78 54 56 64 38 82 C 28 90 16 80 22 70 Z" fill="#9e6d43" stroke="#3a332c" stroke-width="5"/>',
    '  <path d="M 40 68 C 58 50 78 42 100 42 C 122 42 142 50 160 68" fill="none" stroke="#d4ab82" stroke-width="3.6"/>',
    '  <!-- 祭: 手で肉を供える -->',
    '  <path d="M 86 66 C 98 58 114 60 120 72 C 126 84 120 96 110 100 C 98 104 86 98 82 88 C 80 80 82 72 86 66 Z" fill="#e88c8c" stroke="#3a332c" stroke-width="4.6"/>',
    '  <path d="M 96 72 C 104 68 112 72 112 80 C 112 88 102 92 96 88" fill="none" stroke="#f4a6b8" stroke-width="3.6"/>',
    '  <path d="M 46 104 C 52 86 66 76 84 74 C 92 74 94 84 86 86 C 72 86 60 94 54 108 Z" fill="#f4dec2" stroke="#3a332c" stroke-width="4.4"/>',
    '  <path d="M 154 104 C 148 86 134 76 116 74 C 108 74 106 84 114 86 C 128 86 140 94 146 108 Z" fill="#f4dec2" stroke="#3a332c" stroke-width="4.4"/>',
    '  <path d="M 60 96 C 66 88 74 82 82 80 M 140 96 C 134 88 126 82 118 80" fill="none" stroke="#d4ab82" stroke-width="3"/>',
    '  <!-- 示: 祭壇 -->',
    '  <rect x="58" y="106" width="84" height="12" rx="6" fill="#e8b84b" stroke="#3a332c" stroke-width="4.8"/>',
    '  <rect x="70" y="128" width="60" height="10" rx="5" fill="#e8b84b" stroke="#3a332c" stroke-width="4.6"/>',
    '  <rect x="94" y="118" width="12" height="54" rx="6" fill="#b58524" stroke="#3a332c" stroke-width="4.6"/>',
    '  <path d="M 70 140 C 68 152 64 164 58 172 C 66 174 74 168 76 158 C 78 150 78 144 78 140 Z" fill="#9e6d43" stroke="#3a332c" stroke-width="4.2"/>',
    '  <path d="M 130 140 C 132 152 136 164 142 172 C 134 174 126 168 124 158 C 122 150 122 144 122 140 Z" fill="#9e6d43" stroke="#3a332c" stroke-width="4.2"/>',
    '  <path d="M 50 178 C 70 168 130 168 150 178 C 130 186 70 186 50 178 Z" fill="#68a365" stroke="#3a332c" stroke-width="4.4"/>',
    '  ' + sparkle(26, 122, 4.0),
    '  ' + sparkle(174, 118, 3.8),
    '</g>'
  ].join('');

  /* =========================================================
     参 — 金文「參」: 頭の上に三つ星が並び、茎が下に伸びる
     ========================================================= */
  var SAN_SVG = [
    '<g stroke-linecap="round" stroke-linejoin="round">',
    '  <!-- 茎と根 -->',
    '  <path d="M 100 50 C 100 68 100 84 100 98 C 104 120 100 146 106 162 C 112 174 124 178 134 170" fill="none" stroke="#3a332c" stroke-width="5.8"/>',
    '  <path d="M 100 50 C 100 68 100 84 100 98 C 104 120 100 146 106 162 C 112 174 124 178 134 170" fill="none" stroke="#68a365" stroke-width="3"/>',
    '  <path d="M 100 98 C 88 96 76 90 66 82" fill="none" stroke="#3a332c" stroke-width="5.4"/>',
    '  <path d="M 100 98 C 112 96 124 90 134 82" fill="none" stroke="#3a332c" stroke-width="5.4"/>',
    '  <path d="M 100 98 C 88 96 76 90 66 82" fill="none" stroke="#68a365" stroke-width="2.6"/>',
    '  <path d="M 100 98 C 112 96 124 90 134 82" fill="none" stroke="#68a365" stroke-width="2.6"/>',
    '  <!-- 三つ星 -->',
    '  <circle cx="100" cy="36" r="15" fill="#fae39e" stroke="#3a332c" stroke-width="4.8"/>',
    '  <circle cx="100" cy="36" r="5" fill="#fff6e8" stroke="#3a332c" stroke-width="2.6"/>',
    '  <circle cx="58" cy="76" r="14" fill="#fae39e" stroke="#3a332c" stroke-width="4.8"/>',
    '  <circle cx="58" cy="76" r="4.6" fill="#fff6e8" stroke="#3a332c" stroke-width="2.6"/>',
    '  <circle cx="142" cy="76" r="14" fill="#fae39e" stroke="#3a332c" stroke-width="4.8"/>',
    '  <circle cx="142" cy="76" r="4.6" fill="#fff6e8" stroke="#3a332c" stroke-width="2.6"/>',
    '  <!-- 彡: 左に三本のひかり -->',
    '  <path d="M 44 116 C 52 122 58 130 60 138 C 52 136 44 130 38 122 C 36 118 40 114 44 116 Z" fill="#fae39e" stroke="#3a332c" stroke-width="3.8"/>',
    '  <path d="M 46 136 C 54 142 60 150 62 158 C 54 156 46 150 40 142 C 38 138 42 134 46 136 Z" fill="#fae39e" stroke="#3a332c" stroke-width="3.8"/>',
    '  <path d="M 48 156 C 56 162 62 170 64 178 C 56 176 48 170 42 162 C 40 158 44 154 48 156 Z" fill="#fae39e" stroke="#3a332c" stroke-width="3.8"/>',
    '  <!-- 根元の土 -->',
    '  <path d="M 80 176 C 96 168 116 170 130 176 C 114 186 96 186 80 176 Z" fill="#9e6d43" stroke="#3a332c" stroke-width="4.4"/>',
    '  ' + sparkle(172, 36, 4.0),
    '  ' + sparkle(28, 168, 3.8),
    '</g>'
  ].join('');

  /* =========================================================
     産 — 金文「産」: 左に生み出す力（彦の形）、右に生（芽が出る）
     ========================================================= */
  var SAN2_SVG = [
    '<g stroke-linecap="round" stroke-linejoin="round">',
    '  <!-- 彦: 崖（厂） -->',
    '  <path d="M 24 44 C 44 32 70 30 94 34 C 102 36 100 48 90 48 C 70 44 50 46 38 54 C 26 60 18 50 24 44 Z" fill="#9e6d43" stroke="#3a332c" stroke-width="5"/>',
    '  <path d="M 34 48 C 32 74 36 100 40 120 C 42 130 54 128 52 116 C 50 98 46 74 48 50 Z" fill="#9e6d43" stroke="#3a332c" stroke-width="4.6"/>',
    '  <!-- 彦: 生み出す人と芽 -->',
    '  <circle cx="68" cy="76" r="14" fill="#f4dec2" stroke="#3a332c" stroke-width="4.6"/>',
    '  <path d="M 60 64 C 58 54 62 46 70 44 C 72 52 70 60 66 66 Z" fill="#68a365" stroke="#3a332c" stroke-width="3.6"/>',
    '  <path d="M 74 64 C 78 54 86 50 94 52 C 90 60 84 66 76 68 Z" fill="#8fbf6a" stroke="#3a332c" stroke-width="3.6"/>',
    '  <path d="M 54 96 C 64 108 78 122 88 142" fill="none" stroke="#3a332c" stroke-width="5.4"/>',
    '  <path d="M 54 96 C 64 108 78 122 88 142" fill="none" stroke="#f4dec2" stroke-width="2.8"/>',
    '  <path d="M 84 96 C 74 112 58 128 44 146" fill="none" stroke="#3a332c" stroke-width="5.4"/>',
    '  <path d="M 84 96 C 74 112 58 128 44 146" fill="none" stroke="#f4dec2" stroke-width="2.8"/>',
    '  <circle cx="66" cy="152" r="8" fill="#fae39e" stroke="#3a332c" stroke-width="3.8"/>',
    '  <path d="M 28 176 C 44 166 68 166 84 176 C 68 184 44 184 28 176 Z" fill="#b5dcb0" stroke="#3a332c" stroke-width="4.2"/>',
    '  <!-- 生: 芽が出る -->',
    '  <path d="M 126 44 C 116 34 104 28 92 26 C 98 38 112 46 126 48 Z" fill="#68a365" stroke="#3a332c" stroke-width="4.4"/>',
    '  <path d="M 130 42 C 140 30 154 24 166 24 C 160 36 146 44 130 46 Z" fill="#8fbf6a" stroke="#3a332c" stroke-width="4.4"/>',
    '  <rect x="123" y="44" width="13" height="120" rx="6.5" fill="#68a365" stroke="#3a332c" stroke-width="4.8"/>',
    '  <rect x="100" y="56" width="62" height="12" rx="6" fill="#8fbf6a" stroke="#3a332c" stroke-width="4.6"/>',
    '  <rect x="104" y="92" width="54" height="12" rx="6" fill="#8fbf6a" stroke="#3a332c" stroke-width="4.6"/>',
    '  <rect x="94" y="126" width="76" height="13" rx="6.5" fill="#8fbf6a" stroke="#3a332c" stroke-width="4.6"/>',
    '  <path d="M 78 176 C 102 166 152 166 176 176 C 152 186 102 186 78 176 Z" fill="#68a365" stroke="#3a332c" stroke-width="4.6"/>',
    '  ' + sparkle(172, 52, 4.0),
    '  ' + sparkle(26, 138, 3.6),
    '</g>'
  ].join('');

  /* =========================================================
     散 — 甲骨文「散」: 左に散らばる木々、右に棒を持つ手（攵）
     ========================================================= */
  var SAN3_SVG = [
    '<g stroke-linecap="round" stroke-linejoin="round">',
    '  <!-- 散らばる木々 -->',
    '  <path d="M 54 166 C 56 124 54 88 52 56" fill="none" stroke="#3a332c" stroke-width="6"/>',
    '  <path d="M 54 166 C 56 124 54 88 52 56" fill="none" stroke="#9e6d43" stroke-width="3.4"/>',
    '  <path d="M 28 56 C 32 38 42 28 52 22 C 54 26 54 32 52 38 C 50 30 52 22 54 18 C 62 26 64 42 58 58 C 50 64 38 64 28 56 Z" fill="#8fbf6a" stroke="#3a332c" stroke-width="4.6"/>',
    '  <path d="M 52 58 C 46 44 46 30 54 18 C 62 28 64 44 58 58 Z" fill="#68a365" stroke="#3a332c" stroke-width="4.2"/>',
    '  <path d="M 54 58 C 58 44 68 34 82 30 C 80 46 70 56 60 60 Z" fill="#b5dcb0" stroke="#3a332c" stroke-width="4.2"/>',
    '  <path d="M 92 166 C 92 134 90 104 90 80" fill="none" stroke="#3a332c" stroke-width="5.6"/>',
    '  <path d="M 92 166 C 92 134 90 104 90 80" fill="none" stroke="#9e6d43" stroke-width="3.2"/>',
    '  <path d="M 74 84 C 76 68 84 58 92 52 C 94 60 92 70 88 78 C 94 66 104 58 116 56 C 112 70 102 82 92 88 C 84 94 76 92 74 84 Z" fill="#b5dcb0" stroke="#3a332c" stroke-width="4.2"/>',
    '  <path d="M 88 82 C 86 68 88 58 94 48 C 102 58 102 72 94 84 Z" fill="#68a365" stroke="#3a332c" stroke-width="3.8"/>',
    '  <!-- 散らばる葉 -->',
    '  <path d="M 36 96 C 42 100 44 108 42 114 C 36 110 34 102 36 96 Z" fill="#68a365" stroke="#3a332c" stroke-width="3.4"/>',
    '  <path d="M 72 110 C 78 114 80 122 78 128 C 72 124 70 116 72 110 Z" fill="#8fbf6a" stroke="#3a332c" stroke-width="3.4"/>',
    '  <path d="M 30 130 C 36 134 38 142 36 148 C 30 144 28 136 30 130 Z" fill="#b5dcb0" stroke="#3a332c" stroke-width="3.4"/>',
    '  <path d="M 100 100 C 106 104 108 112 106 118 C 100 114 98 106 100 100 Z" fill="#68a365" stroke="#3a332c" stroke-width="3.4"/>',
    '  <!-- 攵: 棒を持つ手 -->',
    '  <path d="M 128 32 C 132 76 142 130 156 174" fill="none" stroke="#3a332c" stroke-width="7"/>',
    '  <path d="M 128 32 C 132 76 142 130 156 174" fill="none" stroke="#9e6d43" stroke-width="4"/>',
    '  <path d="M 114 148 C 136 138 158 130 178 126" fill="none" stroke="#3a332c" stroke-width="6.2"/>',
    '  <path d="M 114 148 C 136 138 158 130 178 126" fill="none" stroke="#9e6d43" stroke-width="3.4"/>',
    '  <ellipse cx="128" cy="94" rx="15" ry="11" fill="#f4dec2" stroke="#3a332c" stroke-width="4.4" transform="rotate(-20 128 94)"/>',
    '  <path d="M 120 88 C 124 84 132 84 136 88" fill="none" stroke="#d4ab82" stroke-width="3"/>',
    '  <path d="M 164 64 C 170 68 172 76 170 82 C 164 78 162 70 164 64 Z" fill="#8fbf6a" stroke="#3a332c" stroke-width="3.4"/>',
    '  <!-- 地面 -->',
    '  <path d="M 24 178 C 60 170 140 170 176 178 C 140 186 60 186 24 178 Z" fill="#b5dcb0" stroke="#3a332c" stroke-width="4.4"/>',
    '  ' + sparkle(112, 52, 3.8),
    '  ' + sparkle(170, 100, 3.6),
    '</g>'
  ].join('');

  /* =========================================================
     残 — 小篆「残」: 左に骨（歹）、右に重ねた二つの戈（戔）
     ========================================================= */
  var ZAN_SVG = [
    '<g stroke-linecap="round" stroke-linejoin="round">',
    '  <!-- 歹: 砕けた骨 -->',
    '  <path d="M 22 40 C 34 34 52 34 64 40" fill="none" stroke="#3a332c" stroke-width="5.4"/>',
    '  <path d="M 22 40 C 34 34 52 34 64 40" fill="none" stroke="#d4ab82" stroke-width="2.8"/>',
    '  <path d="M 38 46 C 52 42 60 50 58 62 C 54 88 46 120 48 150 C 50 160 42 168 32 166 C 22 164 24 150 28 140 C 34 114 38 86 34 64 C 32 56 34 48 38 46 Z" fill="#eef0ec" stroke="#3a332c" stroke-width="4.8"/>',
    '  <circle cx="36" cy="52" r="9" fill="#fdfaf3" stroke="#3a332c" stroke-width="4.2"/>',
    '  <circle cx="36" cy="160" r="9" fill="#fdfaf3" stroke="#3a332c" stroke-width="4.2"/>',
    '  <path d="M 44 80 C 40 88 42 98 46 104 M 40 124 C 36 132 38 140 42 146" fill="none" stroke="#8e9aa3" stroke-width="3"/>',
    '  <!-- 戔: 上の戈 -->',
    '  <path d="M 96 94 C 112 74 134 52 156 34" fill="none" stroke="#3a332c" stroke-width="6.2"/>',
    '  <path d="M 96 94 C 112 74 134 52 156 34" fill="none" stroke="#9e6d43" stroke-width="3.4"/>',
    '  <path d="M 150 34 C 164 24 180 28 178 42 C 176 52 166 56 156 50 Z" fill="#cbd4db" stroke="#3a332c" stroke-width="4.4"/>',
    '  <path d="M 108 70 C 130 62 154 58 176 58" fill="none" stroke="#3a332c" stroke-width="6.2"/>',
    '  <path d="M 108 70 C 130 62 154 58 176 58" fill="none" stroke="#9e6d43" stroke-width="3.4"/>',
    '  <path d="M 170 58 C 172 66 170 74 164 78" fill="none" stroke="#3a332c" stroke-width="4.4"/>',
    '  <!-- 戔: 下の戈 -->',
    '  <path d="M 92 172 C 110 152 130 132 152 112" fill="none" stroke="#3a332c" stroke-width="6.2"/>',
    '  <path d="M 92 172 C 110 152 130 132 152 112" fill="none" stroke="#9e6d43" stroke-width="3.4"/>',
    '  <path d="M 146 110 C 160 100 178 104 176 118 C 174 128 162 132 152 126 Z" fill="#cbd4db" stroke="#3a332c" stroke-width="4.4"/>',
    '  <path d="M 104 146 C 128 138 152 134 176 134" fill="none" stroke="#3a332c" stroke-width="6.2"/>',
    '  <path d="M 104 146 C 128 138 152 134 176 134" fill="none" stroke="#9e6d43" stroke-width="3.4"/>',
    '  <path d="M 170 134 C 172 142 170 150 164 154" fill="none" stroke="#3a332c" stroke-width="4.4"/>',
    '  ' + sparkle(78, 40, 3.8),
    '  ' + sparkle(76, 160, 3.6),
    '</g>'
  ].join('');

  /* =========================================================
     氏 — 甲骨文「氏」: 氏族のしるし、曲がって垂れる木の杖
     ========================================================= */
  var SHI_SVG = [
    '<g stroke-linecap="round" stroke-linejoin="round">',
    '  <path d="M 120 26 C 106 42 86 62 74 80 C 66 92 74 108 88 102 C 98 98 106 90 114 86 C 120 84 128 90 130 102 C 132 126 128 152 124 176 C 120 186 104 182 104 170 C 110 146 112 118 110 100 C 104 106 92 114 82 112 C 66 108 62 90 72 76 C 86 56 104 40 112 24 C 118 16 126 18 120 26 Z" fill="#9e6d43" stroke="#3a332c" stroke-width="5"/>',
    '  <path d="M 108 44 C 94 60 80 76 74 86" fill="none" stroke="#d4ab82" stroke-width="3.6"/>',
    '  <path d="M 114 102 C 118 124 116 148 112 166" fill="none" stroke="#6b4527" stroke-width="3.2"/>',
    '  <!-- 氏族のしるしの飾り -->',
    '  <circle cx="73" cy="114" r="8" fill="#e8b84b" stroke="#3a332c" stroke-width="4"/>',
    '  <path d="M 73 122 C 72 132 74 140 72 148 M 67 122 C 64 130 65 138 64 144 M 79 122 C 82 130 81 138 82 144" fill="none" stroke="#c45c5c" stroke-width="3.5"/>',
    '  ' + sparkle(176, 62, 4.0),
    '  ' + sparkle(28, 146, 3.8),
    '</g>'
  ].join('');

  /* =========================================================
     司 — 甲骨文「司」: 右に命令を下す人、左下に口
     ========================================================= */
  var SHI2_SVG = [
    '<g stroke-linecap="round" stroke-linejoin="round">',
    '  <!-- 口 -->',
    '  <rect x="44" y="108" width="60" height="54" rx="13" fill="#fff6e8" stroke="#3a332c" stroke-width="5"/>',
    '  <path d="M 54 124 C 62 118 86 118 94 124 C 94 140 86 152 74 152 C 62 152 54 140 54 124 Z" fill="#f8b195" stroke="#3a332c" stroke-width="4.2"/>',
    '  <ellipse cx="74" cy="142" rx="10" ry="5" fill="#f4a6b8"/>',
    '  <!-- 人: 命令する人 -->',
    '  <path d="M 114 26 C 134 24 146 42 144 64 C 142 92 144 130 146 166 C 148 180 128 184 122 172 C 118 140 116 100 118 70 C 108 66 102 56 104 46 C 106 36 116 32 114 26 Z" fill="#f4dec2" stroke="#3a332c" stroke-width="4.8"/>',
    '  <path d="M 118 62 C 104 68 88 76 76 86 C 68 92 72 104 82 100 C 96 92 108 86 120 82 Z" fill="#f4dec2" stroke="#3a332c" stroke-width="4.6"/>',
    '  <path d="M 118 26 C 128 16 146 20 150 38 C 140 34 126 34 118 38 Z" fill="#5a4636" stroke="#3a332c" stroke-width="3.8"/>',
    '  <circle cx="130" cy="50" r="3.6" fill="#3a332c"/>',
    '  <path d="M 132 82 C 138 82 142 86 142 92" fill="none" stroke="#3a332c" stroke-width="3.6"/>',
    '  <path d="M 122 168 C 120 176 126 182 134 180" fill="none" stroke="#9fc3e0" stroke-width="8"/>',
    '  ' + sparkle(28, 54, 4.0),
    '  ' + sparkle(172, 96, 3.8),
    '</g>'
  ].join('');

  /* =========================================================
     児 — 甲骨文「児」: 頭の大きい子ども、両手を上げて立つ
     ========================================================= */
  var JI_SVG = [
    '<g stroke-linecap="round" stroke-linejoin="round">',
    '  <!-- 上げた両手 -->',
    '  <path d="M 86 62 C 74 48 60 38 48 32 C 40 28 34 38 42 44 C 54 52 64 62 72 74 Z" fill="#f4dec2" stroke="#3a332c" stroke-width="4.6"/>',
    '  <path d="M 114 62 C 126 48 140 38 152 32 C 160 28 166 38 158 44 C 146 52 136 62 128 74 Z" fill="#f4dec2" stroke="#3a332c" stroke-width="4.6"/>',
    '  <circle cx="42" cy="34" r="7" fill="#f4dec2" stroke="#3a332c" stroke-width="3.6"/>',
    '  <circle cx="158" cy="34" r="7" fill="#f4dec2" stroke="#3a332c" stroke-width="3.6"/>',
    '  <!-- 大きな頭 -->',
    '  <circle cx="100" cy="96" r="38" fill="#f4dec2" stroke="#3a332c" stroke-width="5"/>',
    '  <path d="M 66 86 C 66 60 82 44 100 44 C 118 44 134 60 134 86 C 124 72 112 66 100 66 C 88 66 76 72 66 86 Z" fill="#5a4636" stroke="#3a332c" stroke-width="4"/>',
    '  <path d="M 96 46 C 98 34 108 30 116 34 C 114 42 108 48 100 50 Z" fill="#5a4636" stroke="#3a332c" stroke-width="3.6"/>',
    '  <path d="M 84 96 Q 90 91 96 96" fill="none" stroke="#3a332c" stroke-width="3.8"/>',
    '  <path d="M 104 96 Q 110 91 116 96" fill="none" stroke="#3a332c" stroke-width="3.8"/>',
    '  <path d="M 93 112 Q 100 118 107 112" fill="none" stroke="#3a332c" stroke-width="3.8"/>',
    '  <ellipse cx="78" cy="106" rx="8" ry="5" fill="#f8b195" opacity="0.75"/>',
    '  <ellipse cx="122" cy="106" rx="8" ry="5" fill="#f8b195" opacity="0.75"/>',
    '  <!-- 小さな体と二本の足 -->',
    '  <path d="M 84 132 C 84 148 86 160 90 170 C 94 178 104 178 106 168 C 108 156 106 144 108 134 Z" fill="#9fc3e0" stroke="#3a332c" stroke-width="4.6"/>',
    '  <path d="M 88 164 C 84 170 78 176 72 180" fill="none" stroke="#3a332c" stroke-width="5.6"/>',
    '  <path d="M 88 164 C 84 170 78 176 72 180" fill="none" stroke="#f4dec2" stroke-width="3"/>',
    '  <path d="M 114 164 C 118 170 124 176 130 180" fill="none" stroke="#3a332c" stroke-width="5.6"/>',
    '  <path d="M 114 164 C 118 170 124 176 130 180" fill="none" stroke="#f4dec2" stroke-width="3"/>',
    '  <ellipse cx="70" cy="181" rx="9" ry="5" fill="#9e6d43" stroke="#3a332c" stroke-width="3.8"/>',
    '  <ellipse cx="132" cy="181" rx="9" ry="5" fill="#9e6d43" stroke="#3a332c" stroke-width="3.8"/>',
    '  ' + sparkle(168, 108, 4.0),
    '  ' + sparkle(26, 120, 3.8),
    '</g>'
  ].join('');

  /* =========================================================
     治 — 部品古文字「治」: 左に氵、右に台（厶＋口）
     ========================================================= */
  var CHI_SVG = [
    '<g stroke-linecap="round" stroke-linejoin="round">',
    '  <!-- 氵: 水 -->',
    '  <path d="M 38 24 C 46 36 50 46 44 53 C 38 58 28 54 28 44 C 28 36 32 28 38 24 Z" fill="#5fa8cc" stroke="#3a332c" stroke-width="4.2"/>',
    '  <path d="M 36 70 C 44 82 48 92 42 99 C 36 104 26 100 26 90 C 26 82 30 74 36 70 Z" fill="#5fa8cc" stroke="#3a332c" stroke-width="4.2"/>',
    '  <path d="M 16 134 C 24 120 34 126 40 134 C 46 142 56 140 58 130 C 62 146 46 162 30 158 C 18 154 12 144 16 134 Z" fill="#9fc3e0" stroke="#3a332c" stroke-width="4.6"/>',
    '  <path d="M 26 140 C 34 136 42 138 48 144" fill="none" stroke="#bce2f2" stroke-width="3.4"/>',
    '  <path d="M 32 36 C 36 34 39 38 38 42" fill="none" stroke="#bce2f2" stroke-width="2.8"/>',
    '  <!-- 台: 厶（上） -->',
    '  <path d="M 122 28 C 144 30 162 46 160 66 C 152 62 144 58 136 62 C 122 68 106 68 94 60 C 82 52 84 38 98 38 C 106 38 114 34 122 28 Z" fill="#e8b84b" stroke="#3a332c" stroke-width="4.8"/>',
    '  <path d="M 108 48 C 122 44 136 48 146 56" fill="none" stroke="#b58524" stroke-width="3.4"/>',
    '  <!-- 台: 口（下、水を治める石の枠） -->',
    '  <rect x="86" y="92" width="86" height="74" rx="14" fill="#fdfaf3" stroke="#3a332c" stroke-width="5"/>',
    '  <path d="M 98 114 C 112 106 126 114 138 116 C 150 118 160 112 162 116 C 162 144 148 158 128 158 C 108 158 96 142 98 114 Z" fill="#9fc3e0" stroke="#3a332c" stroke-width="4"/>',
    '  <path d="M 108 132 C 116 126 124 132 132 134 C 140 136 148 132 152 128" fill="none" stroke="#4d7ea8" stroke-width="3.4"/>',
    '  <path d="M 116 146 C 124 142 132 146 140 146" fill="none" stroke="#bce2f2" stroke-width="3"/>',
    '  ' + sparkle(176, 82, 3.8),
    '  ' + sparkle(56, 174, 3.8),
    '</g>'
  ].join('');

  /* =========================================================
     滋 — 部品古文字「滋」: 左に氵、右に兹（八＋一＋二つの幺）
     ========================================================= */
  var JI2_SVG = [
    '<g stroke-linecap="round" stroke-linejoin="round">',
    '  <!-- 氵: 水 -->',
    '  <path d="M 38 24 C 46 36 50 46 44 53 C 38 58 28 54 28 44 C 28 36 32 28 38 24 Z" fill="#5fa8cc" stroke="#3a332c" stroke-width="4.2"/>',
    '  <path d="M 36 72 C 44 84 48 94 42 101 C 36 106 26 102 26 92 C 26 84 30 76 36 72 Z" fill="#5fa8cc" stroke="#3a332c" stroke-width="4.2"/>',
    '  <path d="M 16 138 C 24 124 34 130 40 138 C 46 146 56 144 58 134 C 62 150 46 166 30 162 C 18 158 12 148 16 138 Z" fill="#9fc3e0" stroke="#3a332c" stroke-width="4.6"/>',
    '  <path d="M 26 144 C 34 140 42 142 48 148" fill="none" stroke="#bce2f2" stroke-width="3.4"/>',
    '  <!-- 八: 二つの芽 -->',
    '  <path d="M 102 40 C 106 24 114 14 126 10 C 130 20 122 32 112 44 Z" fill="#68a365" stroke="#3a332c" stroke-width="4.4"/>',
    '  <path d="M 158 40 C 154 24 146 14 134 10 C 130 20 138 32 148 44 Z" fill="#8fbf6a" stroke="#3a332c" stroke-width="4.4"/>',
    '  <!-- 一: 横棒 -->',
    '  <rect x="84" y="42" width="102" height="14" rx="7" fill="#e8b84b" stroke="#3a332c" stroke-width="4.8"/>',
    '  <!-- 幺: 左のつる -->',
    '  <path d="M 100 58 C 100 60 100 62 100 64" fill="none" stroke="#3a332c" stroke-width="4.4"/>',
    '  <path d="M 100 64 C 114 64 122 74 122 84 C 122 94 112 100 100 100 C 88 100 78 92 78 82 C 78 72 88 64 100 64 Z" fill="#b5dcb0" stroke="#3a332c" stroke-width="4.4"/>',
    '  <path d="M 100 104 C 116 104 126 116 126 130 C 126 146 114 158 100 158 C 86 158 74 146 74 130 C 74 116 84 104 100 104 Z" fill="#8fbf6a" stroke="#3a332c" stroke-width="4.4"/>',
    '  <path d="M 86 82 C 92 76 108 76 114 82 M 84 130 C 90 122 110 122 116 130 M 100 100 C 100 102 100 102 100 104" fill="none" stroke="#3f7340" stroke-width="3.2"/>',
    '  <path d="M 100 158 C 100 164 102 168 104 172" fill="none" stroke="#3a332c" stroke-width="4.4"/>',
    '  <!-- 幺: 右のつる -->',
    '  <path d="M 158 58 C 158 60 158 62 158 64" fill="none" stroke="#3a332c" stroke-width="4.4"/>',
    '  <path d="M 158 64 C 171 64 179 73 179 82 C 179 91 170 97 158 97 C 146 97 137 90 137 81 C 137 72 146 64 158 64 Z" fill="#8fbf6a" stroke="#3a332c" stroke-width="4.4"/>',
    '  <path d="M 158 101 C 172 101 181 113 181 128 C 181 144 170 156 158 156 C 146 156 135 144 135 128 C 135 113 144 101 158 101 Z" fill="#b5dcb0" stroke="#3a332c" stroke-width="4.4"/>',
    '  <path d="M 145 81 C 151 75 165 75 171 81 M 143 128 C 149 120 167 120 173 128 M 158 97 C 158 99 158 99 158 101" fill="none" stroke="#3f7340" stroke-width="3.2"/>',
    '  <path d="M 158 156 C 158 162 160 166 162 170" fill="none" stroke="#3a332c" stroke-width="4.4"/>',
    '  ' + sparkle(178, 40, 3.8),
    '  ' + sparkle(56, 176, 3.8),
    '</g>'
  ].join('');

  /* =========================================================
     辞 — 金文「辞」: 左に舌（言葉のうずまき）、右に辛（罪）と口
     ========================================================= */
  var JI3_SVG = [
    '<g stroke-linecap="round" stroke-linejoin="round">',
    '  <!-- 左: もつれた糸をほどく -->',
    '  <path d="M 70 17 C 68 26 76 32 76 44 C 76 58 62 68 62 82 C 62 94 84 100 84 112 C 84 126 66 132 70 146 C 72 158 82 166 92 172 C 97 176 99 180 99 183" fill="none" stroke="#3a332c" stroke-width="12"/>',
    '  <path d="M 70 17 C 68 26 76 32 76 44 C 76 58 62 68 62 82 C 62 94 84 100 84 112 C 84 126 66 132 70 146 C 72 158 82 166 92 172 C 97 176 99 180 99 183" fill="none" stroke="#e88c8c" stroke-width="5.6"/>',
    '  <ellipse cx="73" cy="51" rx="15" ry="21" fill="none" stroke="#3a332c" stroke-width="10"/>',
    '  <ellipse cx="73" cy="51" rx="15" ry="21" fill="none" stroke="#f8b195" stroke-width="4.4"/>',
    '  <path d="M 58 91 C 72 89 88 89 102 91 L 102 99 C 88 97 72 97 58 99 Z" fill="#f8b195" stroke="#3a332c" stroke-width="4.4"/>',
    '  <ellipse cx="77" cy="113" rx="14" ry="20" fill="none" stroke="#3a332c" stroke-width="10"/>',
    '  <ellipse cx="77" cy="113" rx="14" ry="20" fill="none" stroke="#f8b195" stroke-width="4.4"/>',
    '  <!-- 左: 糸をほどく両手 -->',
    '  <circle cx="95" cy="45" r="7" fill="#f4dec2" stroke="#3a332c" stroke-width="3.8"/>',
    '  <circle cx="96" cy="126" r="7" fill="#f4dec2" stroke="#3a332c" stroke-width="3.8"/>',
    '  <!-- 右: 細長い彫刻刀（辛） -->',
    '  <path d="M 95 27 C 106 25 124 23 136 23 L 136 32 C 124 31 108 33 96 36 Z" fill="#e8b84b" stroke="#3a332c" stroke-width="4.2"/>',
    '  <path d="M 93 48 C 100 45 108 44 115 45 L 114 53 C 107 52 100 53 94 56 Z" fill="#b58524" stroke="#3a332c" stroke-width="4"/>',
    '  <path d="M 128 16 C 132 15 136 18 136 22 L 134 93 L 124 93 L 125 22 Z" fill="#e8b84b" stroke="#3a332c" stroke-width="4.4"/>',
    '  <!-- 右: 下の口 -->',
    '  <rect x="121" y="114" width="21" height="24" rx="7" fill="#f8b195" stroke="#3a332c" stroke-width="4.2"/>',
    '  <rect x="127" y="120" width="9" height="12" rx="3.5" fill="#fdfaf3" stroke="#3a332c" stroke-width="3"/>',
    '  ' + sparkle(110, 132, 3),
    '  ' + sparkle(104, 64, 3),
    '</g>'
  ].join('');

  /* =========================================================
     鹿 — 甲骨文「鹿」: 枝分かれした角、左向きの頭、斑点のある胴と脚
     ========================================================= */
  var SHIKA_SVG = [
    '<g stroke-linecap="round" stroke-linejoin="round">',
    '  <!-- 角 -->',
    '  <path d="M 78 72 C 74 58 68 44 58 32" fill="none" stroke="#3a332c" stroke-width="5.6"/>',
    '  <path d="M 78 72 C 74 58 68 44 58 32" fill="none" stroke="#9e6d43" stroke-width="3"/>',
    '  <path d="M 60 36 C 50 30 40 28 32 30" fill="none" stroke="#3a332c" stroke-width="5"/>',
    '  <path d="M 60 36 C 50 30 40 28 32 30" fill="none" stroke="#9e6d43" stroke-width="2.6"/>',
    '  <path d="M 68 48 C 58 42 50 40 44 42" fill="none" stroke="#3a332c" stroke-width="5"/>',
    '  <path d="M 68 48 C 58 42 50 40 44 42" fill="none" stroke="#9e6d43" stroke-width="2.6"/>',
    '  <path d="M 92 70 C 98 54 106 40 118 30" fill="none" stroke="#3a332c" stroke-width="5.6"/>',
    '  <path d="M 92 70 C 98 54 106 40 118 30" fill="none" stroke="#9e6d43" stroke-width="3"/>',
    '  <path d="M 114 34 C 126 30 138 32 146 38" fill="none" stroke="#3a332c" stroke-width="5"/>',
    '  <path d="M 114 34 C 126 30 138 32 146 38" fill="none" stroke="#9e6d43" stroke-width="2.6"/>',
    '  <path d="M 102 50 C 114 44 126 44 134 48" fill="none" stroke="#3a332c" stroke-width="5"/>',
    '  <path d="M 102 50 C 114 44 126 44 134 48" fill="none" stroke="#9e6d43" stroke-width="2.6"/>',
    '  <!-- 耳と頭 -->',
    '  <path d="M 92 70 C 100 58 114 56 120 62 C 116 72 104 78 94 78 Z" fill="#9e6d43" stroke="#3a332c" stroke-width="4"/>',
    '  <path d="M 54 90 C 48 80 56 70 70 68 C 88 66 100 76 100 92 C 100 108 86 116 72 114 C 60 112 52 102 54 90 Z" fill="#d4ab82" stroke="#3a332c" stroke-width="4.8"/>',
    '  <path d="M 60 96 C 46 96 36 100 34 106 C 44 112 58 112 68 108 Z" fill="#f9e3c8" stroke="#3a332c" stroke-width="4.4"/>',
    '  <circle cx="38" cy="105" r="5" fill="#3a332c"/>',
    '  <circle cx="72" cy="86" r="5.4" fill="#3a332c"/>',
    '  <circle cx="74" cy="84" r="1.8" fill="#fff6e8"/>',
    '  <path d="M 56 82 C 60 78 64 78 68 80" fill="none" stroke="#6b4527" stroke-width="3"/>',
    '  <!-- 胴と斑点 -->',
    '  <path d="M 88 92 C 108 84 140 86 156 100 C 170 114 166 134 148 140 C 128 146 100 144 86 134 C 76 124 78 100 88 92 Z" fill="#d4ab82" stroke="#3a332c" stroke-width="5"/>',
    '  <circle cx="104" cy="108" r="6" fill="#fdfaf3" stroke="#3a332c" stroke-width="3"/>',
    '  <circle cx="128" cy="102" r="5" fill="#fdfaf3" stroke="#3a332c" stroke-width="3"/>',
    '  <circle cx="142" cy="118" r="6" fill="#fdfaf3" stroke="#3a332c" stroke-width="3"/>',
    '  <circle cx="118" cy="124" r="4.6" fill="#fdfaf3" stroke="#3a332c" stroke-width="2.8"/>',
    '  <path d="M 148 126 C 158 126 164 120 162 112" fill="none" stroke="#f9e3c8" stroke-width="3.4"/>',
    '  <!-- 脚 -->',
    '  <path d="M 88 134 C 84 148 80 162 80 174 C 80 180 92 180 92 172 C 94 160 96 148 98 138 Z" fill="#9e6d43" stroke="#3a332c" stroke-width="4.6"/>',
    '  <path d="M 104 140 C 102 152 102 164 104 174 C 106 180 116 178 116 170 C 114 158 114 148 114 140 Z" fill="#9e6d43" stroke="#3a332c" stroke-width="4.6"/>',
    '  <path d="M 142 136 C 142 150 138 164 136 174 C 136 180 146 182 148 172 C 152 158 154 146 154 136 Z" fill="#9e6d43" stroke="#3a332c" stroke-width="4.6"/>',
    '  <path d="M 156 132 C 160 144 164 158 166 170 C 168 178 178 176 176 166 C 172 152 168 140 164 130 Z" fill="#9e6d43" stroke="#3a332c" stroke-width="4.6"/>',
    '  <!-- しっぽ -->',
    '  <path d="M 164 96 C 174 92 180 96 180 104 C 174 108 166 106 162 102 Z" fill="#f9e3c8" stroke="#3a332c" stroke-width="4"/>',
    '  ' + sparkle(176, 48, 3.8),
    '  ' + sparkle(24, 142, 3.6),
    '</g>'
  ].join('');

  /* =========================================================
     失 — 甲骨文「失」: 手から玉がこぼれ落ち、しずくが散る
     ========================================================= */
  var SHITSU_SVG = [
    '<g stroke-linecap="round" stroke-linejoin="round">',
    '  <!-- 手 -->',
    '  <path d="M 80 62 C 80 48 92 42 104 44 C 116 46 126 54 126 66 C 126 78 114 86 100 86 C 86 86 80 76 80 62 Z" fill="#f4dec2" stroke="#3a332c" stroke-width="4.8"/>',
    '  <path d="M 86 52 C 82 40 84 28 90 26 C 96 28 96 40 94 52 Z" fill="#f4dec2" stroke="#3a332c" stroke-width="4.4"/>',
    '  <path d="M 98 48 C 98 34 102 22 108 22 C 114 24 112 38 108 50 Z" fill="#f4dec2" stroke="#3a332c" stroke-width="4.4"/>',
    '  <path d="M 112 54 C 116 42 122 34 128 36 C 132 42 126 54 120 62 Z" fill="#f4dec2" stroke="#3a332c" stroke-width="4.4"/>',
    '  <path d="M 88 66 C 96 62 106 62 114 66" fill="none" stroke="#d4ab82" stroke-width="3.2"/>',
    '  <!-- 落ちる玉と軌跡 -->',
    '  <path d="M 102 88 C 98 100 96 112 98 124" fill="none" stroke="#3a332c" stroke-width="3.6" stroke-dasharray="2 8"/>',
    '  <circle cx="100" cy="112" r="11" fill="#e8b84b" stroke="#3a332c" stroke-width="4.4"/>',
    '  <circle cx="96" cy="108" r="3.4" fill="#fff6e8"/>',
    '  <path d="M 100 128 C 96 140 104 150 100 162 C 98 170 104 176 112 176" fill="none" stroke="#3a332c" stroke-width="4.6"/>',
    '  <!-- 散るしずく -->',
    '  <path d="M 72 76 C 78 84 78 92 72 96 C 64 94 64 84 72 76 Z" fill="#9fc3e0" stroke="#3a332c" stroke-width="3.8"/>',
    '  <path d="M 136 74 C 142 82 142 90 136 94 C 128 92 128 82 136 74 Z" fill="#9fc3e0" stroke="#3a332c" stroke-width="3.8"/>',
    '  <path d="M 66 118 C 72 126 72 134 66 138 C 58 136 58 126 66 118 Z" fill="#9fc3e0" stroke="#3a332c" stroke-width="3.8"/>',
    '  <path d="M 140 126 C 146 134 146 142 140 146 C 132 144 132 134 140 126 Z" fill="#9fc3e0" stroke="#3a332c" stroke-width="3.8"/>',
    '  <path d="M 74 152 C 80 160 80 168 74 172 C 66 170 66 160 74 152 Z" fill="#9fc3e0" stroke="#3a332c" stroke-width="3.8"/>',
    '  <path d="M 132 158 C 138 166 138 174 132 178 C 124 176 124 166 132 158 Z" fill="#9fc3e0" stroke="#3a332c" stroke-width="3.8"/>',
    '  ' + sparkle(164, 56, 4.0),
    '  ' + sparkle(28, 108, 3.8),
    '</g>'
  ].join('');

  /* =========================================================
     借 — 小篆「借」: 左に人（亻）、右に昔（干した肉＋日）
     ========================================================= */
  var SHAKU_SVG = [
    '<g stroke-linecap="round" stroke-linejoin="round">',
    '  <!-- 亻: 立つ人 -->',
    '  <circle cx="42" cy="36" r="14" fill="#f4dec2" stroke="#3a332c" stroke-width="4.8"/>',
    '  <path d="M 28 34 C 28 20 42 14 54 20 C 58 26 54 34 46 34 C 40 34 34 36 28 34 Z" fill="#5a4636" stroke="#3a332c" stroke-width="3.8"/>',
    '  <path d="M 34 52 C 46 48 56 54 58 66 C 62 90 60 122 58 152 C 58 168 38 170 36 154 C 36 126 32 94 28 70 C 26 62 28 56 34 52 Z" fill="#9fc3e0" stroke="#3a332c" stroke-width="4.8"/>',
    '  <path d="M 54 68 C 66 78 70 96 66 112 C 62 120 52 116 54 106 C 56 96 54 86 46 80 Z" fill="#f4dec2" stroke="#3a332c" stroke-width="4.4"/>',
    '  <path d="M 38 166 C 38 176 56 178 58 166" fill="#6b4527" stroke="#3a332c" stroke-width="4"/>',
    '  <!-- 昔: 干した肉 -->',
    '  <path d="M 86 54 C 110 46 150 46 174 54 C 180 58 178 70 168 68 C 146 62 116 62 94 68 C 84 70 80 60 86 54 Z" fill="#d4ab82" stroke="#3a332c" stroke-width="5"/>',
    '  <path d="M 92 52 C 88 38 94 26 106 22 C 110 30 106 42 100 54 Z" fill="#e8b84b" stroke="#3a332c" stroke-width="4.4"/>',
    '  <path d="M 168 52 C 172 38 166 26 154 22 C 150 30 154 42 160 54 Z" fill="#e8b84b" stroke="#3a332c" stroke-width="4.4"/>',
    '  <path d="M 100 60 C 120 56 142 56 160 60" fill="none" stroke="#f9e3c8" stroke-width="3.2"/>',
    '  <!-- 昔: 日（太陽の窓） -->',
    '  <rect x="88" y="88" width="86" height="74" rx="12" fill="#fae39e" stroke="#3a332c" stroke-width="5"/>',
    '  <rect x="100" y="99" width="62" height="52" rx="8" fill="#fff6e8" stroke="#3a332c" stroke-width="3.8"/>',
    '  <circle cx="131" cy="125" r="15" fill="#e8b84b" stroke="#3a332c" stroke-width="3.8"/>',
    '  <path d="M 131 104 L 131 108 M 131 142 L 131 146 M 110 125 L 114 125 M 148 125 L 152 125" fill="none" stroke="#b58524" stroke-width="3"/>',
    '  ' + sparkle(24, 120, 4.0),
    '  ' + sparkle(178, 76, 3.6),
    '  <!-- 地面 -->',
    '  <path d="M 26 176 C 62 168 144 168 178 176 C 144 186 62 186 26 176 Z" fill="#b5dcb0" stroke="#3a332c" stroke-width="4.4"/>',
    '</g>'
  ].join('');

  /* =========================================================
     種 — 小篆「種」: 左に禾（実る稲）、右に重（重ねた土台）
     ========================================================= */
  var SHU_SVG = [
    '<g stroke-linecap="round" stroke-linejoin="round">',
    '  <!-- 禾: 稲の茎 -->',
    '  <path d="M 42 172 C 44 136 42 96 38 64 C 36 50 44 40 58 38 C 64 40 62 50 54 52 C 50 58 50 74 52 90 C 54 120 54 150 52 174 Z" fill="#68a365" stroke="#3a332c" stroke-width="4.8"/>',
    '  <path d="M 58 40 C 70 26 86 24 94 34 C 92 48 76 56 60 52 C 54 50 54 44 58 40 Z" fill="#f0c766" stroke="#3a332c" stroke-width="4.4"/>',
    '  <circle cx="70" cy="36" r="2.8" fill="#b58524"/>',
    '  <circle cx="78" cy="42" r="2.8" fill="#b58524"/>',
    '  <circle cx="84" cy="36" r="2.8" fill="#b58524"/>',
    '  <path d="M 46 104 C 32 96 22 100 18 108 C 28 118 42 118 50 112 Z" fill="#8fbf6a" stroke="#3a332c" stroke-width="4.2"/>',
    '  <path d="M 52 128 C 66 120 78 124 82 130 C 74 140 58 140 52 134 Z" fill="#b5dcb0" stroke="#3a332c" stroke-width="4.2"/>',
    '  <path d="M 30 176 C 42 168 60 168 70 176 C 58 184 42 184 30 176 Z" fill="#d4ab82" stroke="#3a332c" stroke-width="4.2"/>',
    '  <!-- 重: 千の屋根 -->',
    '  <path d="M 92 34 C 110 28 136 22 154 20 C 160 22 160 34 152 34 C 134 34 112 38 98 44 C 90 46 86 38 92 34 Z" fill="#e8b84b" stroke="#3a332c" stroke-width="4.8"/>',
    '  <rect x="128" y="16" width="12" height="42" rx="6" fill="#d4ab82" stroke="#3a332c" stroke-width="4.6"/>',
    '  <rect x="92" y="52" width="90" height="12" rx="6" fill="#e8b84b" stroke="#3a332c" stroke-width="4.8"/>',
    '  <!-- 重: 日 -->',
    '  <rect x="102" y="68" width="68" height="42" rx="10" fill="#fae39e" stroke="#3a332c" stroke-width="4.8"/>',
    '  <path d="M 108 89 L 164 89" fill="none" stroke="#3a332c" stroke-width="3.8"/>',
    '  <!-- 重: 土台 -->',
    '  <rect x="130" y="60" width="12" height="10" rx="4" fill="#d4ab82" stroke="#3a332c" stroke-width="4"/>',
    '  <rect x="130" y="108" width="12" height="64" rx="6" fill="#d4ab82" stroke="#3a332c" stroke-width="4.6"/>',
    '  <rect x="86" y="114" width="96" height="12" rx="6" fill="#e8b84b" stroke="#3a332c" stroke-width="4.8"/>',
    '  <rect x="92" y="166" width="88" height="12" rx="6" fill="#b58524" stroke="#3a332c" stroke-width="4.6"/>',
    '  ' + sparkle(174, 84, 3.8),
    '  ' + sparkle(26, 74, 3.8),
    '</g>'
  ].join('');

  /* =========================================================
     周 — 甲骨文「周」: 四角い囲いの中に十文字の区画と四つの点
     ========================================================= */
  var SHUU_SVG = [
    '<g stroke-linecap="round" stroke-linejoin="round">',
    '  <rect x="34" y="22" width="132" height="146" rx="12" fill="#9e6d43" stroke="#3a332c" stroke-width="5"/>',
    '  <rect x="48" y="36" width="104" height="118" rx="6" fill="#fff6e8" stroke="#3a332c" stroke-width="4.6"/>',
    '  <!-- 用: 十文字の区画 -->',
    '  <rect x="94" y="38" width="12" height="114" rx="6" fill="#d4ab82" stroke="#3a332c" stroke-width="4.4"/>',
    '  <rect x="50" y="88" width="100" height="12" rx="6" fill="#d4ab82" stroke="#3a332c" stroke-width="4.4"/>',
    '  <!-- 四つの区画のたね -->',
    '  <rect x="62" y="56" width="22" height="9" rx="4.5" fill="#e8b84b" stroke="#3a332c" stroke-width="3.6" transform="rotate(-12 73 60)"/>',
    '  <rect x="118" y="56" width="22" height="9" rx="4.5" fill="#e8b84b" stroke="#3a332c" stroke-width="3.6" transform="rotate(12 129 60)"/>',
    '  <rect x="62" y="118" width="22" height="9" rx="4.5" fill="#e8b84b" stroke="#3a332c" stroke-width="3.6" transform="rotate(12 73 122)"/>',
    '  <rect x="118" y="118" width="22" height="9" rx="4.5" fill="#e8b84b" stroke="#3a332c" stroke-width="3.6" transform="rotate(-12 129 122)"/>',
    '  <rect x="48" y="166" width="16" height="12" rx="5" fill="#6b4527" stroke="#3a332c" stroke-width="4.2"/>',
    '  <rect x="136" y="166" width="16" height="12" rx="5" fill="#6b4527" stroke="#3a332c" stroke-width="4.2"/>',
    '  ' + sparkle(24, 44, 3.8),
    '  ' + sparkle(178, 152, 3.8),
    '</g>'
  ].join('');

  /* =========================================================
     祝 — 甲骨文「祝」: 左に祭壇（礻）、右に口を開いて祈る人（兄）
     ========================================================= */
  var SHUKU_SVG = [
    '<g stroke-linecap="round" stroke-linejoin="round">',
    '  <!-- 示: 左の小さな祭壇（点・横木・柱） -->',
    '  <circle cx="73" cy="34" r="7" fill="#e8b84b" stroke="#3a332c" stroke-width="4.2"/>',
    '  <path d="M 59 48 C 68 46 82 46 91 48 C 94 50 94 56 90 57 C 80 56 68 56 60 58 C 56 57 56 50 59 48 Z" fill="#9e6d43" stroke="#3a332c" stroke-width="4.4"/>',
    '  <path d="M 68 57 C 70 72 72 92 71 112 C 74 113 77 110 78 106 C 78 88 76 70 76 57 Z" fill="#d4ab82" stroke="#3a332c" stroke-width="4.4"/>',
    '  <!-- 兄: 左の祭壇に向かって祈る人 -->',
    '  <path d="M 108 21 C 119 21 127 30 129 43 C 130 57 124 67 112 69 C 104 69 100 61 100 51 C 100 38 102 28 108 21 Z" fill="#f4dec2" stroke="#3a332c" stroke-width="4.8"/>',
    '  <path d="M 106 26 C 113 23 122 28 126 36 C 120 32 112 31 106 34 Z" fill="#5a4636" stroke="#3a332c" stroke-width="3.4"/>',
    '  <path d="M 114 38 C 118 36 122 37 125 40" fill="none" stroke="#3a332c" stroke-width="3"/>',
    '  <ellipse cx="107" cy="51" rx="6" ry="8" fill="#e88c8c" stroke="#3a332c" stroke-width="3.6"/>',
    '  <path d="M 104 62 C 108 65 114 66 119 64" fill="none" stroke="#3a332c" stroke-width="3"/>',
    '  <!-- 祈る人の衣とひざまずく姿 -->',
    '  <path d="M 108 68 C 120 70 127 78 129 90 C 131 102 124 108 116 112 C 104 118 94 124 94 134 C 94 146 108 152 116 160 C 120 166 118 174 112 178 C 106 174 102 166 98 160 C 92 152 88 144 88 132 C 88 116 104 108 112 98 C 118 90 118 78 110 70 Z" fill="#9fc3e0" stroke="#3a332c" stroke-width="4.8"/>',
    '  <path d="M 100 126 C 106 124 112 122 116 118" fill="none" stroke="#4d7ea8" stroke-width="3.4"/>',
    '  <circle cx="88" cy="116" r="7" fill="#f4dec2" stroke="#3a332c" stroke-width="3.8"/>',
    '  <path d="M 84 112 C 80 110 76 110 73 112 C 76 116 80 118 84 118 Z" fill="#f4dec2" stroke="#3a332c" stroke-width="3.4"/>',
    '  ' + sparkle(124, 142, 3.2),
    '  ' + sparkle(88, 30, 2.6),
    '</g>'
  ].join('');

  /* =========================================================
     順 — 甲骨文「順」: 左に三本の川、右に大きな頭（頁）
     ========================================================= */
  var JUN_SVG = [
    '<g stroke-linecap="round" stroke-linejoin="round">',
    '  <!-- 川: 三本の流れ -->',
    '  <path d="M 34 30 C 26 60 40 84 32 112 C 26 138 38 158 34 176 C 44 180 54 176 52 166 C 48 146 56 130 50 110 C 44 88 52 58 48 32 C 44 24 36 24 34 30 Z" fill="#9fc3e0" stroke="#3a332c" stroke-width="4.6"/>',
    '  <path d="M 58 28 C 52 58 64 82 58 110 C 52 136 62 158 60 174 C 68 178 78 174 76 164 C 72 144 80 128 74 108 C 68 86 76 56 72 30 C 68 22 60 22 58 28 Z" fill="#5fa8cc" stroke="#3a332c" stroke-width="4.6"/>',
    '  <path d="M 82 34 C 76 62 88 86 82 112 C 78 136 86 156 84 172 C 92 176 100 172 98 162 C 94 144 102 128 96 108 C 90 86 98 60 94 34 C 90 26 84 28 82 34 Z" fill="#bce2f2" stroke="#3a332c" stroke-width="4.6"/>',
    '  <path d="M 40 48 C 36 68 44 86 40 104 M 64 48 C 60 68 68 86 64 104 M 88 52 C 84 70 92 88 88 104" fill="none" stroke="#fff6e8" stroke-width="2.8"/>',
    '  <!-- 頁: 頭 -->',
    '  <circle cx="146" cy="26" r="11" fill="#5a4636" stroke="#3a332c" stroke-width="4"/>',
    '  <path d="M 122 22 C 138 16 158 18 170 24" fill="none" stroke="#3a332c" stroke-width="4.6"/>',
    '  <circle cx="172" cy="24" r="4.4" fill="#e8b84b" stroke="#3a332c" stroke-width="3"/>',
    '  <path d="M 106 78 C 106 52 124 34 148 34 C 170 34 186 54 184 80 C 182 102 170 118 152 122 C 132 126 112 116 108 100 C 106 92 106 86 106 78 Z" fill="#f4dec2" stroke="#3a332c" stroke-width="5"/>',
    '  <path d="M 168 40 C 180 52 182 74 176 94 C 170 82 162 70 154 62 C 160 54 164 46 168 40 Z" fill="#5a4636" stroke="#3a332c" stroke-width="3.6"/>',
    '  <path d="M 114 62 C 126 56 140 56 150 62" fill="none" stroke="#3a332c" stroke-width="3.4"/>',
    '  <path d="M 116 72 C 124 66 136 66 144 72" fill="none" stroke="#3a332c" stroke-width="4"/>',
    '  <circle cx="130" cy="76" r="5" fill="#3a332c"/>',
    '  <circle cx="132" cy="74" r="1.6" fill="#fff6e8"/>',
    '  <ellipse cx="118" cy="92" rx="8" ry="5" fill="#f8b195" opacity="0.75"/>',
    '  <path d="M 112 104 C 120 108 128 108 136 104" fill="none" stroke="#3a332c" stroke-width="3.8"/>',
    '  <!-- 首と衣 -->',
    '  <path d="M 126 122 C 140 132 158 132 170 122 C 174 144 178 160 178 176 C 158 184 118 184 96 176 C 104 154 112 136 126 122 Z" fill="#e8b84b" stroke="#3a332c" stroke-width="4.8"/>',
    '  <path d="M 132 128 C 140 142 148 150 154 156 C 154 142 156 130 158 124" fill="none" stroke="#3a332c" stroke-width="3.6"/>',
    '  ' + sparkle(26, 156, 4.0),
    '  ' + sparkle(178, 52, 3.6),
    '</g>'
  ].join('');

  /* =========================================================
     初 — 甲骨文「初」: 左に衣服（衣）、右に裁つ刀（刀）
     ========================================================= */
  var SHO_SVG = [
    '<g stroke-linecap="round" stroke-linejoin="round">',
    '  <!-- 衣: 上の三角の襟 -->',
    '  <path d="M 57 60 C 68 52 86 40 97 31 C 100 29 102 30 104 32 C 116 42 128 50 139 58 C 141 62 136 67 131 64 C 119 56 108 48 100 42 C 88 50 74 60 62 68 C 58 69 55 64 57 60 Z" fill="#9fc3e0" stroke="#3a332c" stroke-width="4.8"/>',
    '  <!-- 衣: 中央の帯（S字のたすき） -->',
    '  <path d="M 49 84 C 56 76 68 68 78 63 C 83 62 85 66 83 70 C 74 77 64 85 58 93 C 53 96 46 90 49 84 Z" fill="#e8b84b" stroke="#3a332c" stroke-width="4.4"/>',
    '  <path d="M 77 64 C 84 70 87 80 87 90 L 99 89 C 99 78 94 68 87 62 Z" fill="#e8b84b" stroke="#3a332c" stroke-width="4.4"/>',
    '  <path d="M 86 90 C 100 92 118 86 134 72 C 138 72 139 78 135 81 C 120 96 98 103 86 100 Z" fill="#e8b84b" stroke="#3a332c" stroke-width="4.4"/>',
    '  <!-- 衣: 下の裾のひらり -->',
    '  <path d="M 88 100 C 80 108 72 116 72 122 C 72 130 82 140 92 147 C 95 151 91 155 86 151 C 74 144 62 132 62 122 C 62 113 72 103 82 95 Z" fill="#9fc3e0" stroke="#3a332c" stroke-width="4.4"/>',
    '  <!-- 刀: 右下に重なる裁ち刀 -->',
    '  <path d="M 121 90 L 132 97 L 123 117 L 112 110 Z" fill="#9e6d43" stroke="#3a332c" stroke-width="4.2"/>',
    '  <path d="M 111 108 C 121 112 129 122 128 134 C 127 144 119 152 112 162 C 108 160 108 152 110 146 C 102 150 98 153 95 156 C 95 148 102 136 106 126 C 108 118 108 112 111 108 Z" fill="#cbd4db" stroke="#3a332c" stroke-width="4.6"/>',
    '  <path d="M 120 118 C 123 126 121 135 116 143" fill="none" stroke="#fdfaf3" stroke-width="3.2"/>',
    '  ' + sparkle(56, 144, 3),
    '  ' + sparkle(133, 142, 3),
    '</g>'
  ].join('');

  /* =========================================================
     笑 — 小篆「笑」: 上に竹、下に風にゆれる夭（わらう人）
     ========================================================= */
  var SHOU_SVG = [
    '<g stroke-linecap="round" stroke-linejoin="round">',
    '  <!-- 竹: 二本の竹 -->',
    '  <path d="M 70 26 C 70 40 70 52 72 64" fill="none" stroke="#3a332c" stroke-width="5.6"/>',
    '  <path d="M 70 26 C 70 40 70 52 72 64" fill="none" stroke="#68a365" stroke-width="3"/>',
    '  <path d="M 72 34 C 58 26 44 24 32 28 C 42 38 58 42 72 40 Z" fill="#68a365" stroke="#3a332c" stroke-width="4.2"/>',
    '  <path d="M 72 44 C 84 34 98 30 110 34 C 100 44 86 50 72 50 Z" fill="#8fbf6a" stroke="#3a332c" stroke-width="4.2"/>',
    '  <path d="M 130 26 C 130 40 130 52 128 64" fill="none" stroke="#3a332c" stroke-width="5.6"/>',
    '  <path d="M 130 26 C 130 40 130 52 128 64" fill="none" stroke="#68a365" stroke-width="3"/>',
    '  <path d="M 130 32 C 144 24 158 22 170 26 C 160 36 144 42 130 40 Z" fill="#8fbf6a" stroke="#3a332c" stroke-width="4.2"/>',
    '  <path d="M 130 44 C 118 34 104 32 94 36 C 104 46 118 50 130 50 Z" fill="#b5dcb0" stroke="#3a332c" stroke-width="4.2"/>',
    '  <path d="M 69 44 L 75 44 M 127 44 L 133 44" fill="none" stroke="#3f7340" stroke-width="3"/>',
    '  <!-- 夭: わらう人 -->',
    '  <path d="M 88 100 C 72 94 58 84 48 72 C 44 64 54 58 60 66 C 70 78 82 86 94 90 Z" fill="#f4dec2" stroke="#3a332c" stroke-width="4.4"/>',
    '  <path d="M 112 100 C 128 94 142 84 152 72 C 156 64 146 58 140 66 C 130 78 118 86 106 90 Z" fill="#f4dec2" stroke="#3a332c" stroke-width="4.4"/>',
    '  <circle cx="100" cy="86" r="15" fill="#f4dec2" stroke="#3a332c" stroke-width="4.6"/>',
    '  <path d="M 88 76 C 94 68 106 68 112 76 C 106 74 94 74 88 76 Z" fill="#5a4636" stroke="#3a332c" stroke-width="3.2"/>',
    '  <path d="M 91 88 Q 95 85 99 88 M 101 88 Q 105 85 109 88" fill="none" stroke="#3a332c" stroke-width="3.2"/>',
    '  <path d="M 92 94 C 96 102 104 102 108 94 C 102 98 98 98 92 94 Z" fill="#e88c8c" stroke="#3a332c" stroke-width="3.4"/>',
    '  <path d="M 86 102 C 96 98 104 98 114 102 C 118 122 110 140 92 152 C 72 162 50 168 34 168 C 28 162 32 150 42 146 C 62 140 78 128 84 112 Z" fill="#9fc3e0" stroke="#3a332c" stroke-width="4.8"/>',
    '  <path d="M 114 102 C 126 114 144 130 166 144 C 176 150 178 162 168 166 C 148 168 124 160 104 148 C 96 130 96 114 106 102 Z" fill="#bce2f2" stroke="#3a332c" stroke-width="4.8"/>',
    '  <path d="M 52 130 C 64 126 74 118 82 108 M 118 132 C 130 140 144 148 158 152" fill="none" stroke="#4d7ea8" stroke-width="3.2"/>',
    '  <!-- 風の線 -->',
    '  <path d="M 40 112 C 46 106 50 98 52 90 M 160 108 C 154 102 150 94 148 86" fill="none" stroke="#5fa8cc" stroke-width="3.4"/>',
    '  ' + sparkle(26, 150, 4.0),
    '  ' + sparkle(176, 80, 3.8),
    '</g>'
  ].join('');

  /* =========================================================
     唱 — 小篆「唱」: 左に口、右に二つの太陽（昌）
     ========================================================= */
  var SHOU2_SVG = [
    '<g stroke-linecap="round" stroke-linejoin="round">',
    '  <!-- 口 -->',
    '  <rect x="30" y="66" width="44" height="56" rx="10" fill="#fdfaf3" stroke="#3a332c" stroke-width="5"/>',
    '  <path d="M 38 78 C 44 74 60 74 66 78 C 66 98 60 110 52 110 C 44 110 38 98 38 78 Z" fill="#e88c8c" stroke="#3a332c" stroke-width="3.8"/>',
    '  <ellipse cx="52" cy="102" rx="7" ry="4" fill="#f4a6b8"/>',
    '  <!-- 昌: 上の太陽 -->',
    '  <rect x="96" y="28" width="72" height="58" rx="10" fill="#fae39e" stroke="#3a332c" stroke-width="5"/>',
    '  <circle cx="132" cy="57" r="15" fill="#e8b84b" stroke="#3a332c" stroke-width="3.8"/>',
    '  <path d="M 132 36 L 132 40 M 132 74 L 132 78 M 111 57 L 115 57 M 149 57 L 153 57" fill="none" stroke="#b58524" stroke-width="3"/>',
    '  <!-- 昌: 下の太陽 -->',
    '  <rect x="86" y="96" width="92" height="78" rx="12" fill="#fae39e" stroke="#3a332c" stroke-width="5"/>',
    '  <circle cx="132" cy="135" r="20" fill="#e8b84b" stroke="#3a332c" stroke-width="4"/>',
    '  <path d="M 132 110 L 132 115 M 132 155 L 132 160 M 107 135 L 112 135 M 152 135 L 157 135 M 114 117 L 118 121 M 150 117 L 146 121 M 114 153 L 118 149 M 150 153 L 146 149" fill="none" stroke="#b58524" stroke-width="3.2"/>',
    '  <path d="M 120 130 C 124 126 130 126 134 130" fill="none" stroke="#fff6e8" stroke-width="3.2"/>',
    '  ' + sparkle(24, 144, 3.8),
    '  ' + sparkle(178, 44, 3.8),
    '</g>'
  ].join('');

  /* =========================================================
     焼 — 小篆「焼」: 左に火、右に尭（重ねた土と二本の足）
     ========================================================= */
  var YOU_SVG = [
    '<g stroke-linecap="round" stroke-linejoin="round">',
    '  <!-- 火 -->',
    '  <path d="M 60 166 C 40 150 36 122 48 100 C 54 112 62 118 70 120 C 60 100 60 74 74 54 C 78 76 92 86 92 108 C 100 98 102 82 100 70 C 114 88 116 120 106 142 C 102 154 96 164 84 170 C 78 174 66 174 60 166 Z" fill="#e36846" stroke="#3a332c" stroke-width="5"/>',
    '  <path d="M 70 154 C 60 140 62 118 74 104 C 74 118 82 124 86 136 C 90 146 86 158 78 162 C 74 162 72 158 70 154 Z" fill="#f0c766" stroke="#3a332c" stroke-width="4"/>',
    '  <path d="M 42 74 C 48 82 48 90 42 94 C 34 92 34 82 42 74 Z" fill="#f0c766" stroke="#3a332c" stroke-width="3.6"/>',
    '  <path d="M 36 114 C 42 122 42 130 36 134 C 28 132 28 122 36 114 Z" fill="#e36846" stroke="#3a332c" stroke-width="3.6"/>',
    '  <!-- 尭: 重ねた土 -->',
    '  <path d="M 132 24 C 124 14 114 12 106 14 C 112 24 122 28 132 28 Z" fill="#e8b84b" stroke="#3a332c" stroke-width="3.8"/>',
    '  <path d="M 148 24 C 156 14 166 12 174 14 C 168 24 158 28 148 28 Z" fill="#e8b84b" stroke="#3a332c" stroke-width="3.8"/>',
    '  <rect x="134" y="20" width="12" height="36" rx="6" fill="#d4ab82" stroke="#3a332c" stroke-width="4.6"/>',
    '  <rect x="104" y="36" width="72" height="12" rx="6" fill="#e8b84b" stroke="#3a332c" stroke-width="4.8"/>',
    '  <rect x="98" y="64" width="84" height="12" rx="6" fill="#e8b84b" stroke="#3a332c" stroke-width="4.8"/>',
    '  <rect x="134" y="72" width="12" height="36" rx="6" fill="#d4ab82" stroke="#3a332c" stroke-width="4.6"/>',
    '  <rect x="100" y="104" width="80" height="12" rx="6" fill="#e8b84b" stroke="#3a332c" stroke-width="4.8"/>',
    '  <!-- 尭: 二本の足 -->',
    '  <path d="M 106 114 C 102 136 90 152 78 162 C 70 168 78 180 90 174 C 104 164 116 144 122 118 Z" fill="#d4ab82" stroke="#3a332c" stroke-width="4.8"/>',
    '  <path d="M 168 114 C 172 134 172 150 170 162 C 168 172 180 176 180 164 C 182 148 180 130 178 114 Z" fill="#d4ab82" stroke="#3a332c" stroke-width="4.8"/>',
    '  ' + sparkle(26, 60, 3.8),
    '  ' + sparkle(180, 82, 3.6),
    '</g>'
  ].join('');

  window.APP17_V2_ITEMS.push(
    /* 刷（形声: 刀＋㕞） */
    {
      char: '刷',
      mode: 'phono',
      components: [
        { glyph: '刀', label: 'かたな（刀）' },
        { glyph: '㕞', label: 'サツ（音）' }
      ],
      illustrationSvg: SURU_SVG
    },
    /* 察（形声: 宀＋祭） */
    {
      char: '察',
      mode: 'phono',
      components: [
        { glyph: '宀', label: '屋根（宀）' },
        { glyph: '祭', label: 'サツ（音）' }
      ],
      illustrationSvg: SATSU_SVG
    },
    /* 参（象形） */
    {
      char: '参',
      mode: 'pictograph',
      illustrationSvg: SAN_SVG
    },
    /* 産（会意: 彦＋生） */
    {
      char: '産',
      mode: 'ideograph',
      components: [
        { glyph: '生', label: 'うまれる（生）' },
        { glyph: '彦', label: '生み出す力の形（彦）' }
      ],
      illustrationSvg: '<g data-origin-fit="1" transform="translate(14.4544 1.2568) scale(0.8437 0.9955)">' + SAN2_SVG + '</g>'},
    /* 散（会意: 林＋攵） */
    {
      char: '散',
      mode: 'ideograph',
      components: [
        { glyph: '攵', label: '手に棒（攵）' },
        { glyph: '林', label: '散らばる木々（林）' }
      ],
      illustrationSvg: SAN3_SVG
    },
    /* 残（形声: 歹＋戔） */
    {
      char: '残',
      mode: 'phono',
      components: [
        { glyph: '歹', label: 'がつへん・骨（歹）' },
        { glyph: '戔', label: 'ザン（音）' }
      ],
      illustrationSvg: '<g data-origin-fit="1" transform="translate(4.9925 -12.3667) scale(0.9499 1.1209)">' + ZAN_SVG + '</g>'},
    /* 氏（象形） */
    {
      char: '氏',
      mode: 'pictograph',
      illustrationSvg: '<g data-origin-fit="1" transform="translate(5.968 -0.1495) scale(0.8465 0.9989)">' + SHI_SVG + '</g>'},
    /* 司（会意: 人＋口） */
    {
      char: '司',
      mode: 'ideograph',
      components: [
        { glyph: '人', label: '命令する人（人）' },
        { glyph: '口', label: '口（口）' }
      ],
      illustrationSvg: '<g data-origin-fit="1" transform="translate(12.1518 -5.1729) scale(0.8887 1.0487)">' + SHI2_SVG + '</g>'},
    /* 試（形声: 言＋式・部品合成） */
    {
      char: '試',
      mode: 'phono',
      components: [
        { glyph: '言', label: 'ことば（言）' },
        { glyph: '式', label: 'シ（音）' }
      ],
      illustrationParts: [
        { part: '言', box: { x: 6, y: 16, w: 72, h: 168 }, preserveAspectRatio: 'none' },
        { part: '工', box: { x: 88, y: 50, w: 66, h: 102 }, preserveAspectRatio: 'none' },
        { part: '弋', box: { x: 116, y: 10, w: 78, h: 176 }, preserveAspectRatio: 'none' }
      ]
    },
    /* 児（象形） */
    {
      char: '児',
      mode: 'pictograph',
      illustrationSvg: '<g data-origin-fit="1" transform="translate(21.4852 -1.587) scale(0.8084 0.954)">' + JI_SVG + '</g>'},
    /* 治（形声: 氵＋台） */
    {
      char: '治',
      mode: 'phono',
      components: [
        { glyph: '氵', label: 'さんずい（氵）' },
        { glyph: '台', label: 'ジ（音）' }
      ],
      illustrationSvg: CHI_SVG
    },
    /* 滋（形声: 氵＋兹） */
    {
      char: '滋',
      mode: 'phono',
      components: [
        { glyph: '氵', label: 'さんずい（氵）' },
        { glyph: '兹', label: 'ジ（音）' }
      ],
      illustrationSvg: JI2_SVG
    },
    /* 辞（会意: 舌＋辛） */
    {
      char: '辞',
      mode: 'ideograph',
      components: [
        { glyph: '舌', label: '舌（舌）' },
        { glyph: '辛', label: '罪（辛）' }
      ],
      illustrationSvg: JI3_SVG
    },
    /* 鹿（象形） */
    {
      char: '鹿',
      mode: 'pictograph',
      illustrationSvg: SHIKA_SVG
    },
    /* 失（象形） */
    {
      char: '失',
      mode: 'pictograph',
      illustrationSvg: '<g data-origin-fit="1" transform="translate(16.5099 0.0681) scale(0.8757 1.0333)">' + SHITSU_SVG + '</g>'},
    /* 借（形声: 亻＋昔） */
    {
      char: '借',
      mode: 'phono',
      components: [
        { glyph: '亻', label: 'にんべん（亻）' },
        { glyph: '昔', label: 'シャク（音）' }
      ],
      illustrationSvg: SHAKU_SVG
    },
    /* 種（形声: 禾＋重） */
    {
      char: '種',
      mode: 'phono',
      components: [
        { glyph: '禾', label: 'のぎへん（禾）' },
        { glyph: '重', label: 'シュ（音）' }
      ],
      illustrationSvg: '<g data-origin-fit="1" transform="translate(22.1646 3.1901) scale(0.8279 0.9769)">' + SHU_SVG + '</g>'},
    /* 周（会意: 口＋用） */
    {
      char: '周',
      mode: 'ideograph',
      components: [
        { glyph: '口', label: '囲い（口）' },
        { glyph: '用', label: '用（用）' }
      ],
      illustrationSvg: SHUU_SVG
    },
    /* 祝（会意: 礻＋兄） */
    {
      char: '祝',
      mode: 'ideograph',
      components: [
        { glyph: '礻', label: '祭壇（礻）' },
        { glyph: '兄', label: '口を開いて祈る人（兄）' }
      ],
      illustrationSvg: SHUKU_SVG
    },
    /* 順（形声: 頁＋川） */
    {
      char: '順',
      mode: 'phono',
      components: [
        { glyph: '頁', label: '頭（頁）' },
        { glyph: '川', label: 'ジュン（音）' }
      ],
      illustrationSvg: '<g data-origin-fit="1" transform="translate(15.0555 4.2205) scale(0.8243 0.9726)">' + JUN_SVG + '</g>'},
    /* 初（会意: 衣＋刀） */
    {
      char: '初',
      mode: 'ideograph',
      components: [
        { glyph: '衣', label: '衣服（衣）' },
        { glyph: '刀', label: '刀（刀）' }
      ],
      illustrationSvg: SHO_SVG
    },
    /* 松（形声: 木＋公・部品合成） */
    {
      char: '松',
      mode: 'phono',
      components: [
        { glyph: '木', label: 'きへん（木）' },
        { glyph: '公', label: 'ショウ（音）' }
      ],
      illustrationParts: [
        { part: '木', box: { x: 6, y: 16, w: 72, h: 168 }, preserveAspectRatio: 'none' },
        { part: '公', box: { x: 82, y: 10, w: 108, h: 180 }, preserveAspectRatio: 'none' }
      ]
    },
    /* 笑（象形: 竹＋夭） */
    {
      char: '笑',
      mode: 'pictograph',
      components: [
        { glyph: '竹', label: '竹（竹）' },
        { glyph: '夭', label: '風にゆれる形（夭）' }
      ],
      illustrationSvg: SHOU_SVG
    },
    /* 唱（形声: 口＋昌） */
    {
      char: '唱',
      mode: 'phono',
      components: [
        { glyph: '口', label: 'くちへん（口）' },
        { glyph: '昌', label: 'ショウ（音）' }
      ],
      illustrationSvg: SHOU2_SVG
    },
    /* 焼（形声: 火＋尭） */
    {
      char: '焼',
      mode: 'phono',
      components: [
        { glyph: '火', label: 'ひへん（火）' },
        { glyph: '尭', label: 'ショウ（音）' }
      ],
      illustrationSvg: YOU_SVG
    }
  );

})();
