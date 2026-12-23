/* app17 v2 小6 漢字の成り立ち（バッチ 6-4: 24字）
 * 形声: 樹・収・縦・縮・熟・純・署・諸・除・将・傷・障・蒸・針・仁
 * 会意: 尺・若・宗・就・衆・従・処・承・垂
 * 各字の最古古文字（甲骨文・金文・小篆・大篆・部品古文字）の姿勢・重心・シルエットに一致させた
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

  /* 向かい合う人の小さな頭（髪つき） */
  function head(cx, cy, r, hair) {
    return [
      '<circle cx="' + cx + '" cy="' + cy + '" r="' + r + '" fill="#f4dec2" stroke="#3a332c" stroke-width="4.8"/>',
      '<path d="M ' + (cx - r + 1) + ' ' + (cy - r * 0.25) + ' C ' + (cx - r * 0.8) + ' ' + (cy - r - 2) + ' ' + (cx + r * 0.5) + ' ' + (cy - r - 3) + ' ' + (cx + r * 0.85) + ' ' + (cy - r * 0.5) + ' C ' + (cx + r * 0.3) + ' ' + (cy - r * 0.55) + ' ' + (cx - r * 0.2) + ' ' + (cy - r * 0.55) + ' ' + (cx - r * 0.35) + ' ' + (cy - r * 0.15) + ' C ' + (cx - r * 0.55) + ' ' + (cy + 1) + ' ' + (cx - r + 1) + ' ' + (cy + 2) + ' ' + (cx - r + 1) + ' ' + (cy - r * 0.25) + ' Z" fill="' + hair + '" stroke="#3a332c" stroke-width="3.4"/>'
    ].join('');
  }

  /* =========================================================
     尺 — 小篆「尺」: 人の体（尸）＋測るしるし（丶）
     背を丸めて腰を落とした人の上半身と脚のシルエットに合わせる
     ========================================================= */
  var SHAKU_SVG = [
    '<g stroke-linecap="round" stroke-linejoin="round">',
    '  <!-- 背中（尸）の上の横棒 -->',
    '  <path d="M 26 32 C 26 18 38 12 54 12 L 148 12 C 164 12 172 22 170 36 C 168 48 156 54 142 54 L 46 56 C 32 56 24 46 26 32 Z" fill="#4d7ea8" stroke="#3a332c" stroke-width="5"/>',
    '  <path d="M 46 24 C 78 20 112 18 146 20" fill="none" stroke="#9fc3e0" stroke-width="3.4"/>',
    '  <!-- 右の肩から腰へ下りるつなぎ -->',
    '  <path d="M 132 34 C 152 38 164 50 160 68 L 138 68 C 140 56 136 46 126 40 Z" fill="#4d7ea8" stroke="#3a332c" stroke-width="4.8"/>',
    '  <!-- 腰の横棒（二本目の横画） -->',
    '  <path d="M 56 60 C 56 56 64 54 72 54 L 144 56 C 154 56 160 64 158 74 C 156 82 148 86 138 86 L 66 86 C 56 86 50 78 52 70 Z" fill="#4d7ea8" stroke="#3a332c" stroke-width="5"/>',
    '  <path d="M 68 68 L 132 68" fill="none" stroke="#9fc3e0" stroke-width="3.2"/>',
    '  <!-- 左の脚 -->',
    '  <path d="M 52 78 C 52 72 58 68 66 68 L 76 68 C 84 68 88 74 88 82 L 86 168 C 86 178 80 186 70 186 C 60 186 54 178 54 168 Z" fill="#4d7ea8" stroke="#3a332c" stroke-width="5"/>',
    '  <!-- 右の脚（外へふくらんで内へ戻る） -->',
    '  <path d="M 126 78 C 126 72 132 68 140 68 L 148 68 C 156 68 162 74 162 82 C 164 118 166 154 162 176 C 160 186 152 190 144 186 C 136 182 132 174 134 162 Z" fill="#4d7ea8" stroke="#3a332c" stroke-width="5"/>',
    '  <!-- 測るしるし（丶）: 赤い測り玉 -->',
    '  <path d="M 103 104 L 104 134" fill="none" stroke="#3a332c" stroke-width="11"/>',
    '  <path d="M 103 106 L 104 132" fill="none" stroke="#e36846" stroke-width="4.4"/>',
    '  <circle cx="104" cy="152" r="10" fill="#fae39e" stroke="#3a332c" stroke-width="4.6"/>',
    '  <circle cx="104" cy="152" r="3.4" fill="#e36846"/>',
    '  ' + sparkle(24, 74, 4.4),
    '  ' + sparkle(178, 126, 4.2),
    '</g>'
  ].join('');

  /* =========================================================
     若 — 甲骨文「若」: 草（艹）の芽を手（右）で摘み取る
     左に三枚葉の若芽、右にひざまずいて手をのばす人
     ========================================================= */
  var WAKA_SVG = [
    '<g stroke-linecap="round" stroke-linejoin="round">',
    '  <!-- 若芽の茎 -->',
    '  <path d="M 78 178 C 74 136 78 98 92 60 L 106 66 C 96 100 92 136 96 178 Z" fill="#68a365" stroke="#3a332c" stroke-width="4.8"/>',
    '  <!-- 左の葉 -->',
    '  <path d="M 84 112 C 64 110 46 98 38 78 C 58 80 78 90 90 104 Z" fill="#68a365" stroke="#3a332c" stroke-width="4.6"/>',
    '  <path d="M 58 94 C 68 98 78 102 86 106" fill="none" stroke="#b5dcb0" stroke-width="3"/>',
    '  <!-- 右の葉 -->',
    '  <path d="M 96 98 C 112 88 124 72 128 52 C 112 58 98 74 90 90 Z" fill="#68a365" stroke="#3a332c" stroke-width="4.6"/>',
    '  <!-- 上の若芽 -->',
    '  <path d="M 96 62 C 88 48 88 32 98 20 C 108 32 112 48 106 62 Z" fill="#b5dcb0" stroke="#3a332c" stroke-width="4.4"/>',
    '  <!-- 下の土 -->',
    '  <path d="M 34 180 C 54 170 84 170 102 178 C 84 190 54 190 34 180 Z" fill="#9e6d43" stroke="#3a332c" stroke-width="4.4"/>',
    '  <!-- 右で摘み取る人（ひざまずく） -->',
    '  <path d="M 138 120 C 142 144 154 160 172 170 C 176 178 170 186 160 184 C 140 178 126 160 122 138 Z" fill="#e88c8c" stroke="#3a332c" stroke-width="4.8"/>',
    '  <path d="M 128 96 C 132 110 136 118 138 124 C 154 128 168 114 170 94 C 170 82 160 76 150 80 Z" fill="#e88c8c" stroke="#3a332c" stroke-width="4.8"/>',
    '  <!-- のばす腕と手 -->',
    '  <path d="M 136 102 C 124 92 114 82 108 72" fill="none" stroke="#3a332c" stroke-width="15"/>',
    '  <path d="M 136 102 C 124 92 114 82 108 72" fill="none" stroke="#f4dec2" stroke-width="7"/>',
    '  <path d="M 154 96 C 160 82 164 68 160 54" fill="none" stroke="#3a332c" stroke-width="14"/>',
    '  <path d="M 154 96 C 160 82 164 68 160 54" fill="none" stroke="#f4dec2" stroke-width="6.4"/>',
    '  <circle cx="106" cy="68" r="9" fill="#f4dec2" stroke="#3a332c" stroke-width="4"/>',
    '  <circle cx="160" cy="50" r="9" fill="#f4dec2" stroke="#3a332c" stroke-width="4"/>',
    '  ' + head(148, 68, 18, '#5a4636'),
    '  ' + sparkle(176, 42, 4.2),
    '  ' + sparkle(26, 52, 4.0),
    '</g>'
  ].join('');

  /* =========================================================
     樹 — 小篆「樹」: 左に木、右に尌（若木を手で植える）
     左の木＋右の若木・植木鉢・手（寸）
     ========================================================= */
  var JU_SVG = [
    '<g stroke-linecap="round" stroke-linejoin="round">',
    '  <!-- 左の木: 幹 -->',
    '  <path d="M 38 58 C 38 48 44 42 52 42 L 58 42 C 66 42 70 48 70 58 L 68 176 C 68 184 62 188 54 188 C 46 188 40 184 40 176 Z" fill="#9e6d43" stroke="#3a332c" stroke-width="4.8"/>',
    '  <!-- 左の木: 枝 -->',
    '  <path d="M 52 76 C 40 56 30 42 24 30" fill="none" stroke="#3a332c" stroke-width="16"/>',
    '  <path d="M 52 76 C 40 56 30 42 24 30" fill="none" stroke="#9e6d43" stroke-width="8"/>',
    '  <path d="M 56 76 C 68 56 78 44 86 34" fill="none" stroke="#3a332c" stroke-width="16"/>',
    '  <path d="M 56 76 C 68 56 78 44 86 34" fill="none" stroke="#9e6d43" stroke-width="8"/>',
    '  <!-- 左の木: 葉 -->',
    '  <path d="M 24 32 C 12 26 8 16 14 8 C 26 12 32 20 32 30 Z" fill="#68a365" stroke="#3a332c" stroke-width="4.2"/>',
    '  <path d="M 84 36 C 92 24 104 20 110 28 C 104 38 94 42 84 42 Z" fill="#68a365" stroke="#3a332c" stroke-width="4.2"/>',
    '  <path d="M 54 42 C 44 30 46 16 56 10 C 66 18 68 32 62 44 Z" fill="#b5dcb0" stroke="#3a332c" stroke-width="4.2"/>',
    '  <!-- 左の木: 根 -->',
    '  <path d="M 38 172 C 26 174 18 180 14 188 C 28 188 38 184 46 178 Z" fill="#9e6d43" stroke="#3a332c" stroke-width="4.2"/>',
    '  <path d="M 68 174 C 78 176 86 180 90 188 C 78 188 70 184 62 178 Z" fill="#9e6d43" stroke="#3a332c" stroke-width="4.2"/>',
    '  <!-- 右の尌: 若木（上） -->',
    '  <path d="M 112 116 C 108 92 108 72 112 52 L 124 54 C 122 74 122 94 126 116 Z" fill="#68a365" stroke="#3a332c" stroke-width="4.6"/>',
    '  <path d="M 114 84 C 102 80 94 72 92 60 C 104 62 114 70 120 80 Z" fill="#68a365" stroke="#3a332c" stroke-width="4.2"/>',
    '  <path d="M 120 76 C 132 70 140 60 142 48 C 132 52 122 62 116 72 Z" fill="#b5dcb0" stroke="#3a332c" stroke-width="4.2"/>',
    '  <path d="M 116 58 C 110 46 112 34 122 28 C 130 38 132 50 126 60 Z" fill="#68a365" stroke="#3a332c" stroke-width="4.2"/>',
    '  <!-- 右の尌: 植木鉢（口） -->',
    '  <path d="M 88 118 L 134 118 C 140 118 142 124 140 132 L 132 160 C 130 166 124 170 116 170 L 106 170 C 98 170 92 166 90 160 L 82 132 C 80 124 82 118 88 118 Z" fill="#d4ab82" stroke="#3a332c" stroke-width="4.8"/>',
    '  <path d="M 84 134 L 140 134" fill="none" stroke="#6b4527" stroke-width="3.6"/>',
    '  <path d="M 88 122 L 134 122" fill="none" stroke="#fff6e8" stroke-width="3"/>',
    '  <!-- 右の尌: 手（寸） -->',
    '  <path d="M 164 70 C 174 84 176 104 170 124 L 152 118 C 156 102 154 88 148 76 Z" fill="#4d7ea8" stroke="#3a332c" stroke-width="4.8"/>',
    '  <path d="M 156 114 C 144 112 134 114 126 122 C 128 134 138 140 150 138 C 158 136 164 130 166 122 Z" fill="#f4dec2" stroke="#3a332c" stroke-width="4.6"/>',
    '  <path d="M 128 124 C 122 124 118 128 118 134 C 122 136 126 136 130 134" fill="#f4dec2" stroke="#3a332c" stroke-width="4"/>',
    '  <path d="M 160 138 C 156 154 152 170 154 184" fill="none" stroke="#3a332c" stroke-width="16"/>',
    '  <path d="M 160 138 C 156 154 152 170 154 184" fill="none" stroke="#4d7ea8" stroke-width="8"/>',
    '  ' + sparkle(150, 30, 4.2),
    '  ' + sparkle(178, 164, 4.0),
    '</g>'
  ].join('');

  /* =========================================================
     収 — 小篆「収」: 手（又）で縄（丩）をつかむ
     左にうねる縄、右に大きくのばす手
     ========================================================= */
  var SHUU_SVG = [
    '<g stroke-linecap="round" stroke-linejoin="round">',
    '  <!-- 左の丩: うねる縄 -->',
    '  <path d="M 60 24 L 88 24 C 96 24 98 34 98 44 L 98 56 L 68 62 C 50 66 46 88 62 98 C 80 108 82 132 66 146 C 54 158 60 176 78 182" fill="none" stroke="#3a332c" stroke-width="20"/>',
    '  <path d="M 60 24 L 88 24 C 96 24 98 34 98 44 L 98 56 L 68 62 C 50 66 46 88 62 98 C 80 108 82 132 66 146 C 54 158 60 176 78 182" fill="none" stroke="#e8b84b" stroke-width="10"/>',
    '  <path d="M 68 34 L 88 34" fill="none" stroke="#fae39e" stroke-width="3.4"/>',
    '  <!-- 右の又: 手 -->',
    '  <path d="M 96 58 C 104 44 116 34 130 30 C 138 30 142 38 136 44 C 126 48 118 56 112 66 Z" fill="#f4dec2" stroke="#3a332c" stroke-width="4.8"/>',
    '  <path d="M 116 78 C 124 60 138 48 152 44 C 160 44 164 52 158 58 C 148 62 138 72 132 84 Z" fill="#f4dec2" stroke="#3a332c" stroke-width="4.8"/>',
    '  <path d="M 154 74 C 148 80 142 88 140 96 C 140 106 148 112 158 108 C 168 102 174 90 172 78 Z" fill="#f4dec2" stroke="#3a332c" stroke-width="4.8"/>',
    '  <path d="M 126 84 C 114 82 104 86 98 96 C 102 110 114 118 130 116 C 142 114 152 106 156 96 Z" fill="#f4dec2" stroke="#3a332c" stroke-width="4.8"/>',
    '  <path d="M 100 98 C 92 96 86 100 86 106 C 90 112 98 114 106 110" fill="#f4dec2" stroke="#3a332c" stroke-width="4.2"/>',
    '  <!-- 右手首から下の袖 -->',
    '  <path d="M 148 114 C 164 130 170 156 166 182 L 146 180 C 148 158 144 138 136 124 Z" fill="#4d7ea8" stroke="#3a332c" stroke-width="4.8"/>',
    '  <path d="M 152 152 C 156 164 156 174 154 182" fill="none" stroke="#9fc3e0" stroke-width="3.2"/>',
    '  ' + sparkle(30, 72, 4.2),
    '  ' + sparkle(178, 42, 4.0),
    '</g>'
  ].join('');

  /* =========================================================
     宗 — 甲骨文「宗」: 屋根（宀）の下に祭だな（示）を置く
     ========================================================= */
  var SUU_SVG = [
    '<g stroke-linecap="round" stroke-linejoin="round">',
    '  <!-- 屋根（宀） -->',
    '  <path d="M 100 32 C 104 32 108 34 112 38 L 168 82 C 176 88 174 104 162 106 L 150 106 L 100 68 L 50 106 L 38 106 C 26 104 24 88 32 82 L 88 38 C 92 34 96 32 100 32 Z" fill="#9e6d43" stroke="#3a332c" stroke-width="5"/>',
    '  <path d="M 98 48 L 46 88 M 102 48 L 154 88" fill="none" stroke="#d4ab82" stroke-width="3.4"/>',
    '  <path d="M 100 34 L 100 62" fill="none" stroke="#6b4527" stroke-width="4"/>',
    '  <!-- 祭だな（示）: 上の横棒 -->',
    '  <rect x="70" y="94" width="60" height="16" rx="8" fill="#e36846" stroke="#3a332c" stroke-width="4.8"/>',
    '  <!-- 祭だな（示）: 二本目の横棒 -->',
    '  <rect x="62" y="116" width="76" height="15" rx="7.5" fill="#e36846" stroke="#3a332c" stroke-width="4.8"/>',
    '  <!-- 祭だな（示）: 左右の脚 -->',
    '  <path d="M 68 128 C 56 144 52 162 54 180" fill="none" stroke="#3a332c" stroke-width="16"/>',
    '  <path d="M 68 128 C 56 144 52 162 54 180" fill="none" stroke="#e36846" stroke-width="8"/>',
    '  <path d="M 132 128 C 144 144 148 162 146 180" fill="none" stroke="#3a332c" stroke-width="16"/>',
    '  <path d="M 132 128 C 144 144 148 162 146 180" fill="none" stroke="#e36846" stroke-width="8"/>',
    '  <!-- 祭だな（示）: 中央の柱 -->',
    '  <rect x="93" y="126" width="14" height="54" rx="6" fill="#9e6d43" stroke="#3a332c" stroke-width="4.6"/>',
    '  <path d="M 84 172 L 116 172" fill="none" stroke="#3a332c" stroke-width="12"/>',
    '  <path d="M 86 172 L 114 172" fill="none" stroke="#e8b84b" stroke-width="5"/>',
    '  <!-- 供物の光 -->',
    '  ' + sparkle(40, 60, 4.2),
    '  ' + sparkle(164, 66, 4.0),
    '  <!-- 小さな神鏡 -->',
    '  <circle cx="100" cy="82" r="9" fill="#fae39e" stroke="#3a332c" stroke-width="4"/>',
    '</g>'
  ].join('');

  /* =========================================================
     就 — 甲骨文「就」: 高い所（京）に人（人）が乗り移る
     二層の屋根と脚をもつ高い楼閣＋屋根に上る小さな人
     ========================================================= */
  var SHUU2_SVG = [
    '<g stroke-linecap="round" stroke-linejoin="round">',
    '  <!-- 上の屋根 -->',
    '  <path d="M 104 14 C 108 14 112 18 116 24 L 142 50 C 148 56 142 62 134 62 L 74 62 C 66 62 60 56 66 50 L 92 24 C 96 18 100 14 104 14 Z" fill="#e36846" stroke="#3a332c" stroke-width="5"/>',
    '  <path d="M 100 26 L 78 52 M 108 26 L 130 52" fill="none" stroke="#f8b195" stroke-width="3.2"/>',
    '  <!-- 上階の壁 -->',
    '  <rect x="80" y="60" width="48" height="20" rx="5" fill="#fff6e8" stroke="#3a332c" stroke-width="4.6"/>',
    '  <rect x="94" y="64" width="20" height="12" rx="3" fill="#5a4636"/>',
    '  <!-- 楼閣の本体（口） -->',
    '  <rect x="68" y="78" width="72" height="42" rx="8" fill="#fae39e" stroke="#3a332c" stroke-width="5"/>',
    '  <path d="M 74 86 L 134 86" fill="none" stroke="#fff6e8" stroke-width="3.2"/>',
    '  <rect x="92" y="94" width="24" height="22" rx="5" fill="#5a4636" stroke="#3a332c" stroke-width="4"/>',
    '  <!-- 下の屋根 -->',
    '  <path d="M 104 112 C 108 112 112 116 116 122 L 142 146 C 148 152 142 158 134 158 L 74 158 C 66 158 60 152 66 146 L 92 122 C 96 116 100 112 104 112 Z" fill="#e36846" stroke="#3a332c" stroke-width="5"/>',
    '  <path d="M 100 124 L 80 150 M 108 124 L 128 150" fill="none" stroke="#f8b195" stroke-width="3.2"/>',
    '  <!-- 三本の脚 -->',
    '  <rect x="72" y="156" width="14" height="26" rx="5" fill="#9e6d43" stroke="#3a332c" stroke-width="4.4"/>',
    '  <rect x="97" y="156" width="14" height="30" rx="5" fill="#9e6d43" stroke="#3a332c" stroke-width="4.4"/>',
    '  <rect x="122" y="156" width="14" height="26" rx="5" fill="#9e6d43" stroke="#3a332c" stroke-width="4.4"/>',
    '  <path d="M 70 170 L 138 170" fill="none" stroke="#3a332c" stroke-width="10"/>',
    '  <path d="M 72 170 L 136 170" fill="none" stroke="#d4ab82" stroke-width="4.4"/>',
    '  <!-- 屋根に乗り移る人（人） -->',
    '  <circle cx="126" cy="34" r="7" fill="#f4dec2" stroke="#3a332c" stroke-width="3.6"/>',
    '  <path d="M 124 40 C 118 46 112 50 106 52 M 128 40 C 132 46 136 48 140 48" fill="none" stroke="#3a332c" stroke-width="10"/>',
    '  <path d="M 124 40 C 118 46 112 50 106 52 M 128 40 C 132 46 136 48 140 48" fill="none" stroke="#4d7ea8" stroke-width="5"/>',
    '  ' + sparkle(56, 36, 4.2),
    '  ' + sparkle(160, 104, 4.0),
    '</g>'
  ].join('');

  /* =========================================================
     衆 — 甲骨文「衆」: 日（血）の下に三人の人が集まる
     ========================================================= */
  function personFront(cx, headY, robe, legColor) {
    return [
      head(cx, headY, 13, '#3a332c'),
      '<path d="M ' + (cx - 16) + ' ' + (headY + 16) + ' C ' + (cx - 12) + ' ' + (headY + 12) + ' ' + (cx + 12) + ' ' + (headY + 12) + ' ' + (cx + 16) + ' ' + (headY + 16) + ' L ' + (cx + 20) + ' ' + (headY + 72) + ' C ' + (cx + 20) + ' ' + (headY + 80) + ' ' + (cx + 12) + ' ' + (headY + 84) + ' ' + (cx + 6) + ' ' + (headY + 84) + ' L ' + (cx - 6) + ' ' + (headY + 84) + ' C ' + (cx - 12) + ' ' + (headY + 84) + ' ' + (cx - 20) + ' ' + (headY + 80) + ' ' + (cx - 20) + ' ' + (headY + 72) + ' Z" fill="' + robe + '" stroke="#3a332c" stroke-width="4.8"/>',
      '<path d="M ' + (cx - 18) + ' ' + (headY + 28) + ' C ' + (cx - 28) + ' ' + (headY + 44) + ' ' + (cx - 28) + ' ' + (headY + 62) + ' ' + (cx - 22) + ' ' + (headY + 74) + '" fill="none" stroke="#3a332c" stroke-width="13"/>',
      '<path d="M ' + (cx - 18) + ' ' + (headY + 28) + ' C ' + (cx - 28) + ' ' + (headY + 44) + ' ' + (cx - 28) + ' ' + (headY + 62) + ' ' + (cx - 22) + ' ' + (headY + 74) + '" fill="none" stroke="' + robe + '" stroke-width="6"/>',
      '<path d="M ' + (cx + 18) + ' ' + (headY + 28) + ' C ' + (cx + 28) + ' ' + (headY + 44) + ' ' + (cx + 28) + ' ' + (headY + 62) + ' ' + (cx + 22) + ' ' + (headY + 74) + '" fill="none" stroke="#3a332c" stroke-width="13"/>',
      '<path d="M ' + (cx + 18) + ' ' + (headY + 28) + ' C ' + (cx + 28) + ' ' + (headY + 44) + ' ' + (cx + 28) + ' ' + (headY + 62) + ' ' + (cx + 22) + ' ' + (headY + 74) + '" fill="none" stroke="' + robe + '" stroke-width="6"/>',
      '<path d="M ' + (cx - 10) + ' ' + (headY + 82) + ' L ' + (cx - 12) + ' ' + (headY + 98) + '" fill="none" stroke="#3a332c" stroke-width="15"/>',
      '<path d="M ' + (cx - 10) + ' ' + (headY + 82) + ' L ' + (cx - 12) + ' ' + (headY + 98) + '" fill="none" stroke="' + legColor + '" stroke-width="7"/>',
      '<path d="M ' + (cx + 10) + ' ' + (headY + 82) + ' L ' + (cx + 12) + ' ' + (headY + 98) + '" fill="none" stroke="#3a332c" stroke-width="15"/>',
      '<path d="M ' + (cx + 10) + ' ' + (headY + 82) + ' L ' + (cx + 12) + ' ' + (headY + 98) + '" fill="none" stroke="' + legColor + '" stroke-width="7"/>',
      '<path d="M ' + (cx - 18) + ' ' + (headY + 98) + ' L ' + (cx - 18) + ' ' + (headY + 104) + ' L ' + (cx - 4) + ' ' + (headY + 104) + ' L ' + (cx - 4) + ' ' + (headY + 98) + ' Z" fill="#5a4636" stroke="#3a332c" stroke-width="3.6"/>',
      '<path d="M ' + (cx + 4) + ' ' + (headY + 98) + ' L ' + (cx + 4) + ' ' + (headY + 104) + ' L ' + (cx + 18) + ' ' + (headY + 104) + ' L ' + (cx + 18) + ' ' + (headY + 98) + ' Z" fill="#5a4636" stroke="#3a332c" stroke-width="3.6"/>'
    ].join('');
  }

  var SHUU3_SVG = [
    '<g stroke-linecap="round" stroke-linejoin="round">',
    '  <!-- 日の下の血（祭の器） -->',
    '  <rect x="46" y="12" width="108" height="48" rx="24" fill="#e36846" stroke="#3a332c" stroke-width="5"/>',
    '  <path d="M 68 38 C 86 28 114 28 132 38" fill="none" stroke="#fff6e8" stroke-width="5"/>',
    '  <circle cx="66" cy="30" r="4" fill="#fae39e"/>',
    '  <!-- 多くの人（三人） -->',
    '  ' + personFront(60, 82, '#4d7ea8', '#4d7ea8'),
    '  ' + personFront(100, 78, '#68a365', '#68a365'),
    '  ' + personFront(140, 82, '#e88c8c', '#e88c8c'),
    '  ' + sparkle(26, 60, 4.2),
    '  ' + sparkle(174, 56, 4.0),
    '</g>'
  ].join('');

  /* =========================================================
     従 — 金文「従」: 道を歩く形（彳）＋前の人について行く足
     ========================================================= */
  var JUU_SVG = [
    '<g stroke-linecap="round" stroke-linejoin="round">',
    '  <!-- 道を歩く形（彳）の三本 -->',
    '  <path d="M 40 50 C 52 38 64 30 76 26" fill="none" stroke="#3a332c" stroke-width="16"/>',
    '  <path d="M 40 50 C 52 38 64 30 76 26" fill="none" stroke="#9fc3e0" stroke-width="8"/>',
    '  <path d="M 34 92 C 46 80 58 72 70 68" fill="none" stroke="#3a332c" stroke-width="16"/>',
    '  <path d="M 34 92 C 46 80 58 72 70 68" fill="none" stroke="#9fc3e0" stroke-width="8"/>',
    '  <path d="M 42 134 C 52 124 64 116 76 112" fill="none" stroke="#3a332c" stroke-width="16"/>',
    '  <path d="M 42 134 C 52 124 64 116 76 112" fill="none" stroke="#9fc3e0" stroke-width="8"/>',
    '  <!-- 前の人 -->',
    '  ' + head(112, 46, 16, '#3a332c'),
    '  <path d="M 100 64 C 110 60 122 62 128 70 L 136 128 C 138 138 130 146 120 146 L 106 146 C 96 146 90 138 92 128 L 96 76 C 96 70 98 66 100 64 Z" fill="#4d7ea8" stroke="#3a332c" stroke-width="4.8"/>',
    '  <path d="M 104 74 C 98 88 96 104 98 120" fill="none" stroke="#9fc3e0" stroke-width="3.2"/>',
    '  <path d="M 104 146 C 100 158 98 170 100 182" fill="none" stroke="#3a332c" stroke-width="16"/>',
    '  <path d="M 104 146 C 100 158 98 170 100 182" fill="none" stroke="#4d7ea8" stroke-width="8"/>',
    '  <path d="M 120 146 C 124 158 124 170 120 180" fill="none" stroke="#3a332c" stroke-width="16"/>',
    '  <path d="M 120 146 C 124 158 124 170 120 180" fill="none" stroke="#4d7ea8" stroke-width="8"/>',
    '  <path d="M 88 182 C 78 182 72 186 72 190 L 104 190 L 104 176 Z" fill="#5a4636" stroke="#3a332c" stroke-width="3.8"/>',
    '  <!-- 後ろの人 -->',
    '  ' + head(148, 66, 15, '#3a332c'),
    '  <path d="M 136 82 C 146 78 158 80 164 88 L 170 144 C 172 154 164 160 154 160 L 142 160 C 132 160 126 152 128 142 L 132 94 C 132 88 134 84 136 82 Z" fill="#e88c8c" stroke="#3a332c" stroke-width="4.8"/>',
    '  <path d="M 140 90 C 136 104 134 118 136 134" fill="none" stroke="#fad0d0" stroke-width="3.2"/>',
    '  <path d="M 142 160 C 140 170 140 178 144 186" fill="none" stroke="#3a332c" stroke-width="15"/>',
    '  <path d="M 142 160 C 140 170 140 178 144 186" fill="none" stroke="#e88c8c" stroke-width="7.4"/>',
    '  <path d="M 158 160 C 164 168 166 176 164 184" fill="none" stroke="#3a332c" stroke-width="15"/>',
    '  <path d="M 158 160 C 164 168 166 176 164 184" fill="none" stroke="#e88c8c" stroke-width="7.4"/>',
    '  <path d="M 130 184 C 120 184 116 188 116 192 L 150 190 L 150 180 Z" fill="#5a4636" stroke="#3a332c" stroke-width="3.6"/>',
    '  ' + sparkle(166, 34, 4.2),
    '  ' + sparkle(28, 158, 4.0),
    '</g>'
  ].join('');

  /* =========================================================
     縦 — 部品古文字「縦」: 左に糸、右に従
     （古文字 composite box: 糸 x6-64 / 従 x68-190 に一致）
     ========================================================= */
  var JUUTATE_SVG = [
    '<g stroke-linecap="round" stroke-linejoin="round">',
    '  <!-- 左の糸: 上から下へ撚り合わさる絹糸 -->',
    '  <path d="M 36 12 C 24 24 22 40 36 54" fill="none" stroke="#3a332c" stroke-width="15"/>',
    '  <path d="M 36 12 C 24 24 22 40 36 54" fill="none" stroke="#e88c8c" stroke-width="7"/>',
    '  <path d="M 36 10 C 34 22 34 38 36 54" fill="none" stroke="#3a332c" stroke-width="15"/>',
    '  <path d="M 36 10 C 34 22 34 38 36 54" fill="none" stroke="#e88c8c" stroke-width="7"/>',
    '  <path d="M 40 16 C 50 26 50 40 38 54" fill="none" stroke="#3a332c" stroke-width="15"/>',
    '  <path d="M 40 16 C 50 26 50 40 38 54" fill="none" stroke="#e88c8c" stroke-width="7"/>',
    '  <ellipse cx="36" cy="76" rx="17" ry="25" fill="#fad0d0" stroke="#3a332c" stroke-width="4.8"/>',
    '  <path d="M 24 66 L 48 86 M 48 66 L 24 86" fill="none" stroke="#c45c5c" stroke-width="3.6"/>',
    '  <ellipse cx="36" cy="126" rx="17" ry="25" fill="#fad0d0" stroke="#3a332c" stroke-width="4.8"/>',
    '  <path d="M 24 116 L 48 136 M 48 116 L 24 136" fill="none" stroke="#c45c5c" stroke-width="3.6"/>',
    '  <path d="M 36 150 C 42 164 44 176 40 186" fill="none" stroke="#3a332c" stroke-width="14"/>',
    '  <path d="M 36 150 C 42 164 44 176 40 186" fill="none" stroke="#e88c8c" stroke-width="6.4"/>',
    '  <!-- 右の従: 彳 -->',
    '  <path d="M 78 46 C 86 38 94 32 102 28" fill="none" stroke="#3a332c" stroke-width="14"/>',
    '  <path d="M 78 46 C 86 38 94 32 102 28" fill="none" stroke="#9fc3e0" stroke-width="6.4"/>',
    '  <path d="M 74 84 C 82 76 90 70 98 66" fill="none" stroke="#3a332c" stroke-width="14"/>',
    '  <path d="M 74 84 C 82 76 90 70 98 66" fill="none" stroke="#9fc3e0" stroke-width="6.4"/>',
    '  <path d="M 80 122 C 88 114 96 108 104 104" fill="none" stroke="#3a332c" stroke-width="14"/>',
    '  <path d="M 80 122 C 88 114 96 108 104 104" fill="none" stroke="#9fc3e0" stroke-width="6.4"/>',
    '  <!-- 右の従: 前の人 -->',
    '  ' + head(128, 46, 14, '#3a332c'),
    '  <path d="M 116 62 C 126 58 136 60 142 68 L 150 122 C 152 132 144 140 134 140 L 122 140 C 112 140 106 132 108 122 L 112 74 C 112 68 114 64 116 62 Z" fill="#4d7ea8" stroke="#3a332c" stroke-width="4.8"/>',
    '  <path d="M 118 122 C 116 134 114 148 116 160" fill="none" stroke="#3a332c" stroke-width="15"/>',
    '  <path d="M 118 122 C 116 134 114 148 116 160" fill="none" stroke="#4d7ea8" stroke-width="7.4"/>',
    '  <path d="M 134 140 C 136 152 136 166 132 178" fill="none" stroke="#3a332c" stroke-width="15"/>',
    '  <path d="M 134 140 C 136 152 136 166 132 178" fill="none" stroke="#4d7ea8" stroke-width="7.4"/>',
    '  <!-- 右の従: 後ろの人 -->',
    '  ' + head(162, 66, 13, '#3a332c'),
    '  <path d="M 152 80 C 160 76 170 78 176 86 L 180 134 C 182 144 174 150 164 150 L 154 150 C 146 150 142 142 144 134 L 148 90 C 148 86 150 82 152 80 Z" fill="#e88c8c" stroke="#3a332c" stroke-width="4.8"/>',
    '  <path d="M 158 150 C 160 162 162 172 168 182" fill="none" stroke="#3a332c" stroke-width="14"/>',
    '  <path d="M 158 150 C 160 162 162 172 168 182" fill="none" stroke="#e88c8c" stroke-width="6.4"/>',
    '  <path d="M 170 132 C 178 144 182 160 180 174" fill="none" stroke="#3a332c" stroke-width="14"/>',
    '  <path d="M 170 132 C 178 144 182 160 180 174" fill="none" stroke="#e88c8c" stroke-width="6.4"/>',
    '  <!-- ついていく足あと -->',
    '  <path d="M 108 174 C 102 178 100 184 104 188 L 150 188 C 150 180 144 174 134 174 Z" fill="#5a4636" stroke="#3a332c" stroke-width="3.8"/>',
    '  ' + sparkle(180, 36, 4.0),
    '  ' + sparkle(20, 96, 4.0),
    '</g>'
  ].join('');

  /* =========================================================
     熟 — 部品古文字「熟」: 上に孰（器と両手）、下に灬（火）
     （古文字 composite box: 孰 x16-184 y2-144 / 灬 x22-178 y148-194）
     ========================================================= */
  var JUKU_SVG = [
    '<g stroke-linecap="round" stroke-linejoin="round">',
    '  <!-- 孰: 蓋のつまみ -->',
    '  <circle cx="100" cy="18" r="9" fill="#e8b84b" stroke="#3a332c" stroke-width="4.4"/>',
    '  <!-- 孰: 蓋の横棒 -->',
    '  <rect x="60" y="24" width="80" height="16" rx="8" fill="#9e6d43" stroke="#3a332c" stroke-width="4.8"/>',
    '  <!-- 孰: 器の首 -->',
    '  <rect x="76" y="38" width="48" height="46" rx="8" fill="#d4ab82" stroke="#3a332c" stroke-width="4.8"/>',
    '  <ellipse cx="100" cy="62" rx="13" ry="18" fill="#fae39e" stroke="#3a332c" stroke-width="3.8"/>',
    '  <!-- 孰: 器の腹 -->',
    '  <path d="M 64 84 L 136 84 C 136 108 120 122 100 122 C 80 122 64 108 64 84 Z" fill="#e8b84b" stroke="#3a332c" stroke-width="4.8"/>',
    '  <path d="M 76 94 C 86 102 96 104 100 104" fill="none" stroke="#fff6e8" stroke-width="3.4"/>',
    '  <!-- 孰: 両手（丸） -->',
    '  <path d="M 42 82 C 54 80 64 88 66 100 L 58 112 C 44 108 36 96 34 86 Z" fill="#f4dec2" stroke="#3a332c" stroke-width="4.6"/>',
    '  <path d="M 158 82 C 146 80 136 88 134 100 L 142 112 C 156 108 164 96 166 86 Z" fill="#f4dec2" stroke="#3a332c" stroke-width="4.6"/>',
    '  <path d="M 34 86 C 40 94 48 100 58 104 M 166 86 C 160 94 152 100 142 104" fill="none" stroke="#3a332c" stroke-width="3.6"/>',
    '  <!-- 孰: 下の火床 -->',
    '  <path d="M 70 120 L 130 120" fill="none" stroke="#3a332c" stroke-width="12"/>',
    '  <path d="M 72 120 L 128 120" fill="none" stroke="#9e6d43" stroke-width="5"/>',
    '  <!-- 灬: 三つの炎 -->',
    '  <path d="M 76 178 C 66 164 68 150 76 140 C 82 152 84 164 82 178 Z" fill="#e36846" stroke="#3a332c" stroke-width="4.4"/>',
    '  <path d="M 124 178 C 134 164 132 150 124 140 C 118 152 116 164 118 178 Z" fill="#e36846" stroke="#3a332c" stroke-width="4.4"/>',
    '  <path d="M 100 180 C 86 162 88 144 100 130 C 112 144 114 162 100 180 Z" fill="#f8b195" stroke="#3a332c" stroke-width="4.6"/>',
    '  <path d="M 100 168 C 94 158 96 148 100 140 C 104 148 106 158 100 168 Z" fill="#fae39e"/>',
    '  <!-- 灬: 置き火の器 -->',
    '  <path d="M 48 180 C 70 172 130 172 152 180 C 132 192 68 192 48 180 Z" fill="#9e6d43" stroke="#3a332c" stroke-width="4.8"/>',
    '  ' + sparkle(30, 44, 4.0),
    '  ' + sparkle(170, 44, 4.0),
    '</g>'
  ].join('');

  /* =========================================================
     純 — 金文「純」: 左に糸、右に屯（芽のこじれた形）
     ========================================================= */
  var JUN_SVG = [
    '<g stroke-linecap="round" stroke-linejoin="round">',
    '  <!-- 左の糸: 上の三本の糸 -->',
    '  <path d="M 52 52 C 44 36 34 22 24 12" fill="none" stroke="#3a332c" stroke-width="14"/>',
    '  <path d="M 52 52 C 44 36 34 22 24 12" fill="none" stroke="#e88c8c" stroke-width="6.4"/>',
    '  <path d="M 52 52 C 52 34 52 20 52 8" fill="none" stroke="#3a332c" stroke-width="14"/>',
    '  <path d="M 52 52 C 52 34 52 20 52 8" fill="none" stroke="#e88c8c" stroke-width="6.4"/>',
    '  <path d="M 52 52 C 62 36 72 24 82 14" fill="none" stroke="#3a332c" stroke-width="14"/>',
    '  <path d="M 52 52 C 62 36 72 24 82 14" fill="none" stroke="#e88c8c" stroke-width="6.4"/>',
    '  <!-- 左の糸: 二つの輪 -->',
    '  <ellipse cx="52" cy="72" rx="18" ry="24" fill="#fad0d0" stroke="#3a332c" stroke-width="4.8"/>',
    '  <path d="M 40 62 L 64 82 M 64 62 L 40 82" fill="none" stroke="#c45c5c" stroke-width="3.6"/>',
    '  <ellipse cx="52" cy="118" rx="18" ry="24" fill="#fad0d0" stroke="#3a332c" stroke-width="4.8"/>',
    '  <path d="M 40 108 L 64 128 M 64 108 L 40 128" fill="none" stroke="#c45c5c" stroke-width="3.6"/>',
    '  <!-- 左の糸: 下にたれる三本 -->',
    '  <path d="M 44 140 C 36 156 28 170 24 184" fill="none" stroke="#3a332c" stroke-width="14"/>',
    '  <path d="M 44 140 C 36 156 28 170 24 184" fill="none" stroke="#e88c8c" stroke-width="6.4"/>',
    '  <path d="M 52 142 C 52 158 52 174 52 188" fill="none" stroke="#3a332c" stroke-width="14"/>',
    '  <path d="M 52 142 C 52 158 52 174 52 188" fill="none" stroke="#e88c8c" stroke-width="6.4"/>',
    '  <path d="M 60 140 C 68 156 76 170 82 180" fill="none" stroke="#3a332c" stroke-width="14"/>',
    '  <path d="M 60 140 C 68 156 76 170 82 180" fill="none" stroke="#e88c8c" stroke-width="6.4"/>',
    '  <!-- 右の屯: 土から出る芽 -->',
    '  <path d="M 116 52 C 104 42 98 26 106 12 C 118 16 128 28 128 44 Z" fill="#b5dcb0" stroke="#3a332c" stroke-width="4.6"/>',
    '  <path d="M 116 52 C 128 42 138 30 138 14 C 124 18 114 32 112 48 Z" fill="#68a365" stroke="#3a332c" stroke-width="4.6"/>',
    '  <path d="M 112 48 L 118 176 C 120 190 140 190 148 178" fill="none" stroke="#3a332c" stroke-width="18"/>',
    '  <path d="M 112 48 L 118 176 C 120 190 140 190 148 178" fill="none" stroke="#68a365" stroke-width="9"/>',
    '  <path d="M 112 78 C 130 66 156 70 162 88 C 166 102 152 112 142 102 C 138 94 144 86 152 88" fill="none" stroke="#3a332c" stroke-width="17"/>',
    '  <path d="M 112 78 C 130 66 156 70 162 88 C 166 102 152 112 142 102 C 138 94 144 86 152 88" fill="none" stroke="#68a365" stroke-width="8"/>',
    '  <!-- 土のおこり -->',
    '  <path d="M 92 184 C 112 174 142 174 160 184 C 142 192 110 192 92 184 Z" fill="#9e6d43" stroke="#3a332c" stroke-width="4.4"/>',
    '  ' + sparkle(170, 46, 4.0),
    '  ' + sparkle(20, 132, 4.0),
    '</g>'
  ].join('');

  window.APP17_V2_ITEMS.push(
    /* 尺（会意: 尸＋丶） */
    {
      char: '尺',
      mode: 'ideograph',
      components: [
        { glyph: '尸', label: '人の体（尸）' },
        { glyph: '丶', label: '測るしるし（丶）' }
      ],
      illustrationSvg: '<g data-origin-fit="1" transform="translate(20.8911 7.6874) scale(0.7841 0.9252)">' + SHAKU_SVG + '</g>'},
    /* 若（会意: 艹＋右） */
    {
      char: '若',
      mode: 'ideograph',
      components: [
        { glyph: '艹', label: '草（艹）' },
        { glyph: '右', label: '摘み取る手（右）' }
      ],
      illustrationSvg: WAKA_SVG
    },
    /* 樹（形声: 木＋尌） */
    {
      char: '樹',
      mode: 'phono',
      components: [
        { glyph: '木', label: 'きへん（木）' },
        { glyph: '尌', label: 'ジュ（音）' }
      ],
      illustrationSvg: JU_SVG
    },
    /* 収（形声: 又＋丩） */
    {
      char: '収',
      mode: 'phono',
      components: [
        { glyph: '又', label: 'て（又）' },
        { glyph: '丩', label: 'シュウ（音）' }
      ],
      illustrationSvg: SHUU_SVG
    },
    /* 宗（会意: 宀＋示） */
    {
      char: '宗',
      mode: 'ideograph',
      components: [
        { glyph: '宀', label: '屋根（宀）' },
        { glyph: '示', label: '神をまつる祭だな（示）' }
      ],
      illustrationSvg: SUU_SVG
    },
    /* 就（会意: 京＋人） */
    {
      char: '就',
      mode: 'ideograph',
      components: [
        { glyph: '京', label: '高い所（京）' },
        { glyph: '人', label: '乗り移る人（人）' }
      ],
      illustrationSvg: '<g data-origin-fit="1" transform="translate(15.838 12.0747) scale(0.78 0.879)">' + SHUU2_SVG + '</g>'},
    /* 衆（会意: 日＋亻） */
    {
      char: '衆',
      mode: 'ideograph',
      components: [
        { glyph: '日', label: '日（血）' },
        { glyph: '亻', label: '多くの人（亻）' }
      ],
      illustrationSvg: SHUU3_SVG
    },
    /* 従（会意: 彳＋足） */
    {
      char: '従',
      mode: 'ideograph',
      components: [
        { glyph: '彳', label: '道を歩く形（彳）' },
        { glyph: '止', label: 'あとについて行く足（止）' }
      ],
      illustrationSvg: JUU_SVG
    },
    /* 縦（形声: 糸＋従） */
    {
      char: '縦',
      mode: 'phono',
      components: [
        { glyph: '糸', label: 'いとへん（糸）' },
        { glyph: '従', label: 'ジュウ（音）' }
      ],
      illustrationSvg: JUUTATE_SVG
    },
    /* 縮（形声: 糸＋宿・部品合成） */
    {
      char: '縮',
      mode: 'phono',
      components: [
        { glyph: '糸', label: 'いとへん（糸）' },
        { glyph: '宿', label: 'シュク（音）' }
      ],
      illustrationParts: [
        { part: '糸', box: { x: 6, y: 16, w: 58, h: 168 }, preserveAspectRatio: 'none' },
        { part: '宿', box: { x: 68, y: 10, w: 122, h: 180 }, preserveAspectRatio: 'none' }
      ]
    },
    /* 熟（形声: 灬＋孰） */
    {
      char: '熟',
      mode: 'phono',
      components: [
        { glyph: '灬', label: 'れっか（灬）' },
        { glyph: '孰', label: 'ジュク（音）' }
      ],
      illustrationSvg: JUKU_SVG
    },
    /* 純（形声: 糸＋屯） */
    {
      char: '純',
      mode: 'phono',
      components: [
        { glyph: '糸', label: 'いとへん（糸）' },
        { glyph: '屯', label: 'ジュン（音）' }
      ],
      illustrationSvg: JUN_SVG
    }
  );

  /* =========================================================
     処 — 金文「処」: 人がかかとを引きずってつまずき、立ち止まる
     前にのめった人＋小さな石につまずく足元
     ========================================================= */
  var SHO_SVG = [
    '<g stroke-linecap="round" stroke-linejoin="round">',
    '  <!-- 後ろにのばした腕（左の横棒） -->',
    '  <path d="M 94 66 C 74 58 56 54 42 56" fill="none" stroke="#3a332c" stroke-width="16"/>',
    '  <path d="M 94 66 C 74 58 56 54 42 56" fill="none" stroke="#4d7ea8" stroke-width="8"/>',
    '  <circle cx="38" cy="56" r="9" fill="#f4dec2" stroke="#3a332c" stroke-width="4"/>',
    '  <!-- もう一方の腕（二本目の横棒） -->',
    '  <path d="M 96 88 C 78 88 64 90 52 94" fill="none" stroke="#3a332c" stroke-width="15"/>',
    '  <path d="M 96 88 C 78 88 64 90 52 94" fill="none" stroke="#4d7ea8" stroke-width="7.4"/>',
    '  <circle cx="48" cy="95" r="8" fill="#f4dec2" stroke="#3a332c" stroke-width="4"/>',
    '  <!-- 頭と体（前にのめった姿勢） -->',
    '  ' + head(110, 44, 18, '#3a332c'),
    '  <path d="M 100 62 C 110 58 122 60 130 70 C 136 82 136 98 130 112 L 112 124 C 100 116 92 102 90 86 C 88 76 92 66 100 62 Z" fill="#4d7ea8" stroke="#3a332c" stroke-width="4.8"/>',
    '  <path d="M 98 80 C 102 92 108 102 116 110" fill="none" stroke="#9fc3e0" stroke-width="3.2"/>',
    '  <!-- 前に踏み出した足 -->',
    '  <path d="M 124 112 C 138 126 148 144 150 164" fill="none" stroke="#3a332c" stroke-width="17"/>',
    '  <path d="M 124 112 C 138 126 148 144 150 164" fill="none" stroke="#4d7ea8" stroke-width="8.6"/>',
    '  <path d="M 142 166 C 154 164 168 168 174 178 C 166 186 148 186 136 180 Z" fill="#5a4636" stroke="#3a332c" stroke-width="4.4"/>',
    '  <!-- 引きずる後ろの足 -->',
    '  <path d="M 104 116 C 92 134 78 152 60 168" fill="none" stroke="#3a332c" stroke-width="17"/>',
    '  <path d="M 104 116 C 92 134 78 152 60 168" fill="none" stroke="#4d7ea8" stroke-width="8.6"/>',
    '  <path d="M 62 166 C 50 166 34 172 28 182 C 38 190 58 188 72 180 Z" fill="#5a4636" stroke="#3a332c" stroke-width="4.4"/>',
    '  <!-- つまずきの石 -->',
    '  <path d="M 104 162 C 110 152 126 152 134 160 C 140 168 136 180 126 184 C 114 186 102 180 102 170 Z" fill="#8e9aa3" stroke="#3a332c" stroke-width="4.6"/>',
    '  <path d="M 110 166 C 116 162 124 162 130 166" fill="none" stroke="#cbd4db" stroke-width="3"/>',
    '  ' + sparkle(162, 40, 4.4),
    '  ' + sparkle(24, 128, 4.0),
    '</g>'
  ].join('');

  /* =========================================================
     署 — 部品古文字「署」: 上に網（网）、下に者
     （古文字 composite box: 网 x16-184 y2-62 / 者 x22-178 y66-194）
     ========================================================= */
  var SHO2_SVG = [
    '<g stroke-linecap="round" stroke-linejoin="round">',
    '  <!-- 網（网）の両柱 -->',
    '  <rect x="52" y="12" width="15" height="56" rx="7" fill="#9e6d43" stroke="#3a332c" stroke-width="4.8"/>',
    '  <rect x="133" y="12" width="15" height="56" rx="7" fill="#9e6d43" stroke="#3a332c" stroke-width="4.8"/>',
    '  <!-- 網の枠 -->',
    '  <path d="M 62 18 L 138 18 M 62 60 L 138 60" fill="none" stroke="#3a332c" stroke-width="14"/>',
    '  <path d="M 62 18 L 138 18 M 62 60 L 138 60" fill="none" stroke="#d4ab82" stroke-width="6.4"/>',
    '  <!-- 網の目（斜めの縄） -->',
    '  <path d="M 64 22 L 136 58 M 136 22 L 64 58" fill="none" stroke="#3a332c" stroke-width="13"/>',
    '  <path d="M 64 22 L 136 58 M 136 22 L 64 58" fill="none" stroke="#fae39e" stroke-width="5.6"/>',
    '  <path d="M 100 22 L 100 58" fill="none" stroke="#3a332c" stroke-width="12"/>',
    '  <path d="M 100 22 L 100 58" fill="none" stroke="#fae39e" stroke-width="5"/>',
    '  <!-- 下の者: 網をもつ人の足 -->',
    '  <path d="M 88 150 C 86 164 84 174 82 184" fill="none" stroke="#3a332c" stroke-width="16"/>',
    '  <path d="M 88 150 C 86 164 84 174 82 184" fill="none" stroke="#68a365" stroke-width="8"/>',
    '  <path d="M 112 150 C 114 164 116 174 118 184" fill="none" stroke="#3a332c" stroke-width="16"/>',
    '  <path d="M 112 150 C 114 164 116 174 118 184" fill="none" stroke="#68a365" stroke-width="8"/>',
    '  <!-- 下の者: 体 -->',
    '  ' + head(100, 92, 17, '#3a332c'),
    '  <circle cx="100" cy="66" r="8" fill="#3a332c"/>',
    '  <path d="M 82 108 C 90 102 110 102 118 108 L 124 154 C 124 162 118 168 110 168 L 90 168 C 82 168 76 162 76 154 Z" fill="#68a365" stroke="#3a332c" stroke-width="4.8"/>',
    '  <path d="M 100 112 L 100 162" fill="none" stroke="#3f7340" stroke-width="3.4"/>',
    '  <path d="M 86 120 C 94 124 106 124 114 120" fill="none" stroke="#b5dcb0" stroke-width="3.2"/>',
    '  <!-- 網をささえる両腕 -->',
    '  <path d="M 84 116 C 74 98 66 80 62 64" fill="none" stroke="#3a332c" stroke-width="15"/>',
    '  <path d="M 84 116 C 74 98 66 80 62 64" fill="none" stroke="#68a365" stroke-width="7.4"/>',
    '  <path d="M 116 116 C 126 98 134 80 138 64" fill="none" stroke="#3a332c" stroke-width="15"/>',
    '  <path d="M 116 116 C 126 98 134 80 138 64" fill="none" stroke="#68a365" stroke-width="7.4"/>',
    '  <circle cx="61" cy="61" r="8" fill="#f4dec2" stroke="#3a332c" stroke-width="4"/>',
    '  <circle cx="139" cy="61" r="8" fill="#f4dec2" stroke="#3a332c" stroke-width="4"/>',
    '  <!-- 足もとの網かご（口） -->',
    '  <path d="M 78 168 L 122 168 C 126 168 128 172 126 176 L 122 186 C 120 190 116 191 112 191 L 88 191 C 84 191 80 190 78 186 L 74 176 C 72 172 74 168 78 168 Z" fill="#e8b84b" stroke="#3a332c" stroke-width="4.6"/>',
    '  <path d="M 80 178 L 120 178 M 90 170 L 94 188 M 110 170 L 106 188" fill="none" stroke="#b58524" stroke-width="3.2"/>',
    '  ' + sparkle(32, 40, 4.2),
    '  ' + sparkle(168, 44, 4.0),
    '</g>'
  ].join('');

  /* =========================================================
     除 — 小篆「除」: 左に丘（阝）、右に余（屋根と支え）
     ========================================================= */
  var JO_SVG = [
    '<g stroke-linecap="round" stroke-linejoin="round">',
    '  <!-- 左の阝: 段になった丘の塀 -->',
    '  <rect x="22" y="22" width="24" height="164" rx="11" fill="#9e6d43" stroke="#3a332c" stroke-width="5"/>',
    '  <path d="M 42 26 C 64 20 76 34 74 48 C 72 62 58 70 42 66 Z" fill="#d4ab82" stroke="#3a332c" stroke-width="4.6"/>',
    '  <path d="M 42 70 C 68 64 82 80 80 98 C 78 116 62 124 42 118 Z" fill="#d4ab82" stroke="#3a332c" stroke-width="4.6"/>',
    '  <path d="M 42 122 C 64 116 76 130 74 146 C 72 160 58 168 42 164 Z" fill="#d4ab82" stroke="#3a332c" stroke-width="4.6"/>',
    '  <path d="M 28 44 L 36 44 M 28 84 L 36 84 M 28 128 L 36 128 M 28 168 L 36 168" fill="none" stroke="#6b4527" stroke-width="3.2"/>',
    '  <!-- 右の余: 屋根 -->',
    '  <path d="M 110 14 C 114 14 118 18 122 24 L 148 52 C 154 58 148 66 140 66 L 80 66 C 72 66 66 58 72 52 L 98 24 C 102 18 106 14 110 14 Z" fill="#c45c5c" stroke="#3a332c" stroke-width="5"/>',
    '  <path d="M 108 26 L 84 56 M 112 26 L 136 56" fill="none" stroke="#e88c8c" stroke-width="3.2"/>',
    '  <!-- 右の余: 軒の横木 -->',
    '  <rect x="86" y="60" width="50" height="14" rx="7" fill="#9e6d43" stroke="#3a332c" stroke-width="4.6"/>',
    '  <!-- 右の余: 左右の柱 -->',
    '  <rect x="76" y="66" width="16" height="102" rx="8" fill="#9e6d43" stroke="#3a332c" stroke-width="4.6"/>',
    '  <rect x="112" y="66" width="16" height="120" rx="8" fill="#9e6d43" stroke="#3a332c" stroke-width="4.6"/>',
    '  <path d="M 78 164 C 70 168 66 174 66 182 C 76 184 86 180 92 174 Z" fill="#9e6d43" stroke="#3a332c" stroke-width="4.2"/>',
    '  <path d="M 112 178 C 120 180 126 182 130 186 L 112 190 Z" fill="#9e6d43" stroke="#3a332c" stroke-width="4.2"/>',
    '  <!-- 右の余: つり下げた金の鉢（U字） -->',
    '  <path d="M 88 72 L 116 72 L 114 92 C 112 104 106 110 102 110 C 98 110 92 104 90 92 Z" fill="#e8b84b" stroke="#3a332c" stroke-width="4.6"/>',
    '  <path d="M 94 78 L 110 78" fill="none" stroke="#fae39e" stroke-width="3.2"/>',
    '  <circle cx="102" cy="100" r="4" fill="#b58524"/>',
    '  <!-- 屋根のてっぺん飾り -->',
    '  <circle cx="110" cy="16" r="7" fill="#e8b84b" stroke="#3a332c" stroke-width="4"/>',
    '  ' + sparkle(168, 42, 4.2),
    '  ' + sparkle(24, 176, 4.0),
    '</g>'
  ].join('');

  /* =========================================================
     承 — 甲骨文「承」: ひざまずく人を、両手で下から支える
     ========================================================= */
  var SHOU_SVG = [
    '<g stroke-linecap="round" stroke-linejoin="round">',
    '  <!-- 支える左手 -->',
    '  <path d="M 34 174 C 24 158 26 138 38 126 C 42 120 50 120 52 128 C 54 118 62 112 68 118 C 72 122 72 130 70 136 C 78 130 86 132 88 140 C 90 152 82 166 70 176 Z" fill="#f4dec2" stroke="#3a332c" stroke-width="4.8"/>',
    '  <path d="M 46 138 L 44 156 M 58 136 L 58 154 M 70 146 L 68 162" fill="none" stroke="#3a332c" stroke-width="3.2"/>',
    '  <path d="M 42 170 C 34 176 26 182 22 190" fill="none" stroke="#3a332c" stroke-width="20"/>',
    '  <path d="M 42 170 C 34 176 26 182 22 190" fill="none" stroke="#f4dec2" stroke-width="10"/>',
    '  <!-- 支える右手（左手を反転した形） -->',
    '  <g transform="translate(200 0) scale(-1 1)">',
    '    <path d="M 34 174 C 24 158 26 138 38 126 C 42 120 50 120 52 128 C 54 118 62 112 68 118 C 72 122 72 130 70 136 C 78 130 86 132 88 140 C 90 152 82 166 70 176 Z" fill="#f4dec2" stroke="#3a332c" stroke-width="4.8"/>',
    '    <path d="M 46 138 L 44 156 M 58 136 L 58 154 M 70 146 L 68 162" fill="none" stroke="#3a332c" stroke-width="3.2"/>',
    '    <path d="M 42 170 C 34 176 26 182 22 190" fill="none" stroke="#3a332c" stroke-width="20"/>',
    '    <path d="M 42 170 C 34 176 26 182 22 190" fill="none" stroke="#f4dec2" stroke-width="10"/>',
    '  </g>',
    '  <!-- ひざまずく人: 頭 -->',
    '  ' + head(98, 38, 19, '#3a332c'),
    '  <!-- ひざまずく人: 体とひざ -->',
    '  <path d="M 80 58 C 94 52 110 58 118 74 L 130 108 C 144 116 152 130 148 142 C 144 152 130 156 116 152 C 102 148 92 134 92 118 L 82 88 C 78 78 76 66 80 58 Z" fill="#4d7ea8" stroke="#3a332c" stroke-width="4.8"/>',
    '  <path d="M 96 78 C 100 92 108 104 120 112" fill="none" stroke="#9fc3e0" stroke-width="3.4"/>',
    '  <path d="M 112 146 C 106 154 102 162 104 170 C 114 174 126 170 132 162 Z" fill="#5a4636" stroke="#3a332c" stroke-width="4.2"/>',
    '  <!-- 支える人の手のひらに乗る小型の台（三） -->',
    '  <path d="M 76 176 L 124 176" fill="none" stroke="#3a332c" stroke-width="13"/>',
    '  <path d="M 78 176 L 122 176" fill="none" stroke="#b58524" stroke-width="5.6"/>',
    '  ' + sparkle(164, 110, 4.3),
    '  ' + sparkle(30, 86, 4.0),
    '</g>'
  ].join('');

  /* =========================================================
     将 — 小篆「将」: 左に爿（割った板）、右に寸（手）と肉
     ========================================================= */
  var SHOU2_SVG = [
    '<g stroke-linecap="round" stroke-linejoin="round">',
    '  <!-- 左の爿: 縦に割ったまな板 -->',
    '  <rect x="42" y="28" width="24" height="156" rx="10" fill="#9e6d43" stroke="#3a332c" stroke-width="4.8"/>',
    '  <path d="M 48 44 L 48 170" fill="none" stroke="#d4ab82" stroke-width="3.4"/>',
    '  <rect x="26" y="40" width="22" height="18" rx="8" fill="#d4ab82" stroke="#3a332c" stroke-width="4.4"/>',
    '  <rect x="24" y="100" width="24" height="18" rx="8" fill="#d4ab82" stroke="#3a332c" stroke-width="4.4"/>',
    '  <rect x="28" y="150" width="20" height="18" rx="8" fill="#d4ab82" stroke="#3a332c" stroke-width="4.4"/>',
    '  <path d="M 62 68 L 74 68 M 62 124 L 74 124" fill="none" stroke="#6b4527" stroke-width="3.4"/>',
    '  <!-- 右の肉 -->',
    '  <path d="M 92 56 C 92 36 108 22 130 22 C 152 22 168 36 166 58 C 164 78 146 88 124 86 C 104 84 92 72 92 56 Z" fill="#e88c8c" stroke="#3a332c" stroke-width="4.8"/>',
    '  <path d="M 106 46 C 120 36 144 36 156 50" fill="none" stroke="#fad0d0" stroke-width="4"/>',
    '  <path d="M 102 66 C 120 56 144 56 158 68" fill="none" stroke="#fad0d0" stroke-width="4"/>',
    '  <circle cx="160" cy="44" r="8" fill="#fff6e8" stroke="#3a332c" stroke-width="4"/>',
    '  <!-- 肉をととのえる手（寸） -->',
    '  <path d="M 94 108 C 108 98 130 96 148 104 C 156 110 156 124 148 132 C 130 140 108 138 92 128 C 84 120 86 112 94 108 Z" fill="#f4dec2" stroke="#3a332c" stroke-width="4.8"/>',
    '  <path d="M 104 108 L 120 104 M 104 120 L 122 116 M 106 130 L 122 126" fill="none" stroke="#3a332c" stroke-width="3.2"/>',
    '  <!-- 手首から下の青い袖（寸の縦画） -->',
    '  <path d="M 150 112 C 162 126 168 150 164 184 L 148 184 C 150 156 146 134 138 122 Z" fill="#4d7ea8" stroke="#3a332c" stroke-width="4.8"/>',
    '  <path d="M 156 138 C 160 156 160 172 158 182" fill="none" stroke="#9fc3e0" stroke-width="3.2"/>',
    '  <rect x="138" y="112" width="16" height="16" rx="6" fill="#e8b84b" stroke="#3a332c" stroke-width="4"/>',
    '  ' + sparkle(34, 30, 4.2),
    '  ' + sparkle(174, 66, 4.0),
    '</g>'
  ].join('');

  /* =========================================================
     傷 — 部品古文字「傷」: 左に亻、上に人、右に昜（太陽と旗）
     （古文字 composite box: 亻 x6-52 y16-184 / 人 x74-128 y4-52 / 昜 x54-192 y54-194）
     ========================================================= */
  var SHOU3_SVG = [
    '<g stroke-linecap="round" stroke-linejoin="round">',
    '  <!-- 左の亻: 立つ人（きずをおさえる） -->',
    '  <path d="M 22 142 C 20 154 20 170 22 184" fill="none" stroke="#3a332c" stroke-width="16"/>',
    '  <path d="M 22 142 C 20 154 20 170 22 184" fill="none" stroke="#4d7ea8" stroke-width="8"/>',
    '  <path d="M 42 142 C 44 154 46 170 46 184" fill="none" stroke="#3a332c" stroke-width="16"/>',
    '  <path d="M 42 142 C 44 154 46 170 46 184" fill="none" stroke="#4d7ea8" stroke-width="8"/>',
    '  <path d="M 16 132 C 12 130 10 134 10 140 L 14 146 L 50 146 L 52 140 C 52 134 48 130 44 132 Z" fill="#5a4636" stroke="#3a332c" stroke-width="3.8"/>',
    '  <path d="M 16 104 C 22 100 44 100 50 104 L 50 138 C 50 144 44 148 38 148 L 28 148 C 22 148 16 144 16 138 Z" fill="#4d7ea8" stroke="#3a332c" stroke-width="4.8"/>',
    '  ' + head(34, 82, 15, '#3a332c'),
    '  <path d="M 24 88 C 16 94 12 104 14 114" fill="none" stroke="#3a332c" stroke-width="14"/>',
    '  <path d="M 24 88 C 16 94 12 104 14 114" fill="none" stroke="#4d7ea8" stroke-width="7"/>',
    '  <circle cx="14" cy="116" r="7" fill="#f4dec2" stroke="#3a332c" stroke-width="4"/>',
    '  <!-- きずの赤いしるし -->',
    '  <path d="M 34 76 L 34 90" fill="none" stroke="#e88c8c" stroke-width="5"/>',
    '  <path d="M 28 83 L 40 83" fill="none" stroke="#e88c8c" stroke-width="5"/>',
    '  <!-- 上の人: 屋根の上から乗り移る小さな人 -->',
    '  <circle cx="94" cy="18" r="9" fill="#f4dec2" stroke="#3a332c" stroke-width="4"/>',
    '  <path d="M 94 28 L 94 44" fill="none" stroke="#3a332c" stroke-width="12"/>',
    '  <path d="M 94 28 L 94 44" fill="none" stroke="#e88c8c" stroke-width="6"/>',
    '  <path d="M 94 32 L 74 48 M 94 32 L 116 50 M 94 42 L 84 54 M 94 42 L 106 54" fill="none" stroke="#3a332c" stroke-width="12"/>',
    '  <path d="M 94 32 L 74 48 M 94 32 L 116 50" fill="none" stroke="#f4dec2" stroke-width="6"/>',
    '  <path d="M 94 42 L 84 54 M 94 42 L 106 54" fill="none" stroke="#e88c8c" stroke-width="6"/>',
    '  <!-- 右の昜: 太陽の光 -->',
    '  <path d="M 132 52 L 132 44 M 102 62 L 96 54 M 162 62 L 168 54 M 90 92 L 80 92 M 174 92 L 184 92 M 102 122 L 94 130 M 162 122 L 170 130" fill="none" stroke="#3a332c" stroke-width="14"/>',
    '  <path d="M 132 52 L 132 44 M 102 62 L 96 54 M 162 62 L 168 54 M 90 92 L 80 92 M 174 92 L 184 92 M 102 122 L 94 130 M 162 122 L 170 130" fill="none" stroke="#e8b84b" stroke-width="7"/>',
    '  <!-- 右の昜: 太陽 -->',
    '  <circle cx="132" cy="92" r="27" fill="#e36846" stroke="#3a332c" stroke-width="4.8"/>',
    '  <circle cx="132" cy="92" r="14" fill="#fae39e" stroke="#3a332c" stroke-width="3.8"/>',
    '  <path d="M 116 80 C 122 74 132 72 140 74" fill="none" stroke="#f8b195" stroke-width="3.4"/>',
    '  <!-- 右の昜: 金の旗の台 -->',
    '  <rect x="78" y="126" width="104" height="22" rx="10" fill="#e8b84b" stroke="#3a332c" stroke-width="4.8"/>',
    '  <path d="M 88 137 L 172 137" fill="none" stroke="#e36846" stroke-width="4"/>',
    '  <path d="M 104 148 L 160 148 L 152 176 L 112 176 Z" fill="#b58524" stroke="#3a332c" stroke-width="4.8"/>',
    '  <rect x="86" y="172" width="92" height="16" rx="8" fill="#e8b84b" stroke="#3a332c" stroke-width="4.8"/>',
    '  <path d="M 100 156 L 164 156" fill="none" stroke="#fae39e" stroke-width="3.2"/>',
    '  ' + sparkle(60, 148, 4.0),
    '  ' + sparkle(184, 48, 4.0),
    '</g>'
  ].join('');

  /* =========================================================
     障 — 小篆「障」: 左に丘（阝）、右に章（印・旗じるし）
     ========================================================= */
  var SHOU4_SVG = [
    '<g stroke-linecap="round" stroke-linejoin="round">',
    '  <!-- 左の阝: 段になった丘の塀 -->',
    '  <rect x="20" y="22" width="24" height="164" rx="11" fill="#9e6d43" stroke="#3a332c" stroke-width="5"/>',
    '  <path d="M 40 26 C 62 20 74 34 72 48 C 70 62 56 70 40 66 Z" fill="#d4ab82" stroke="#3a332c" stroke-width="4.6"/>',
    '  <path d="M 40 70 C 66 64 80 80 78 98 C 76 116 60 124 40 118 Z" fill="#d4ab82" stroke="#3a332c" stroke-width="4.6"/>',
    '  <path d="M 40 122 C 62 116 74 130 72 146 C 70 160 56 168 40 164 Z" fill="#d4ab82" stroke="#3a332c" stroke-width="4.6"/>',
    '  <path d="M 26 44 L 34 44 M 26 84 L 34 84 M 26 128 L 34 128 M 26 168 L 34 168" fill="none" stroke="#6b4527" stroke-width="3.2"/>',
    '  <!-- 右の章: 上の点と横棒 -->',
    '  <circle cx="112" cy="16" r="9" fill="#e36846" stroke="#3a332c" stroke-width="4.4"/>',
    '  <rect x="76" y="26" width="74" height="18" rx="9" fill="#e8b84b" stroke="#3a332c" stroke-width="4.8"/>',
    '  <rect x="86" y="42" width="16" height="24" rx="6" fill="#e8b84b" stroke="#3a332c" stroke-width="4.4"/>',
    '  <rect x="124" y="42" width="16" height="24" rx="6" fill="#e8b84b" stroke="#3a332c" stroke-width="4.4"/>',
    '  <!-- 右の章: 日（白い印版） -->',
    '  <rect x="82" y="66" width="62" height="50" rx="10" fill="#fdfaf3" stroke="#3a332c" stroke-width="5"/>',
    '  <circle cx="113" cy="86" r="10" fill="#e36846" stroke="#3a332c" stroke-width="4"/>',
    '  <path d="M 96 102 L 130 102" fill="none" stroke="#4d7ea8" stroke-width="4.4"/>',
    '  <path d="M 90 74 L 136 74" fill="none" stroke="#cbd4db" stroke-width="3"/>',
    '  <!-- 右の章: 下の十 -->',
    '  <rect x="72" y="126" width="86" height="17" rx="8" fill="#9e6d43" stroke="#3a332c" stroke-width="4.8"/>',
    '  <rect x="106" y="118" width="16" height="68" rx="8" fill="#9e6d43" stroke="#3a332c" stroke-width="4.8"/>',
    '  <rect x="88" y="174" width="54" height="14" rx="7" fill="#e8b84b" stroke="#3a332c" stroke-width="4.6"/>',
    '  <path d="M 114 130 L 114 170" fill="none" stroke="#d4ab82" stroke-width="3.2"/>',
    '  ' + sparkle(176, 76, 4.2),
    '  ' + sparkle(164, 180, 4.0),
    '</g>'
  ].join('');

  /* =========================================================
     蒸 — 小篆「蒸」: 上に艹、下に烝（湯気と器と火）
     ========================================================= */
  var JOU_SVG = [
    '<g stroke-linecap="round" stroke-linejoin="round">',
    '  <!-- 上の艹: 左の草 -->',
    '  <path d="M 58 66 C 50 50 48 34 54 18 C 64 30 66 48 62 66 Z" fill="#68a365" stroke="#3a332c" stroke-width="4.6"/>',
    '  <path d="M 56 60 C 44 50 34 40 32 26 C 44 32 54 42 60 54 Z" fill="#b5dcb0" stroke="#3a332c" stroke-width="4.2"/>',
    '  <path d="M 60 58 C 70 48 78 38 80 26 C 70 32 62 42 58 52 Z" fill="#68a365" stroke="#3a332c" stroke-width="4.2"/>',
    '  <!-- 上の艹: 右の草 -->',
    '  <path d="M 138 66 C 130 50 130 34 136 18 C 146 30 148 48 144 66 Z" fill="#68a365" stroke="#3a332c" stroke-width="4.6"/>',
    '  <path d="M 136 60 C 124 50 114 40 112 26 C 124 32 134 42 140 54 Z" fill="#b5dcb0" stroke="#3a332c" stroke-width="4.2"/>',
    '  <path d="M 140 58 C 150 48 158 38 160 26 C 150 32 142 42 138 52 Z" fill="#68a365" stroke="#3a332c" stroke-width="4.2"/>',
    '  <!-- 中央の柱 -->',
    '  <rect x="92" y="62" width="16" height="64" rx="8" fill="#9e6d43" stroke="#3a332c" stroke-width="4.6"/>',
    '  <rect x="78" y="60" width="44" height="14" rx="7" fill="#9e6d43" stroke="#3a332c" stroke-width="4.6"/>',
    '  <!-- 左右にゆらめく湯気の腕 -->',
    '  <path d="M 88 88 C 62 88 44 106 44 130 C 44 146 56 158 74 158" fill="none" stroke="#3a332c" stroke-width="17"/>',
    '  <path d="M 88 88 C 62 88 44 106 44 130 C 44 146 56 158 74 158" fill="none" stroke="#9fc3e0" stroke-width="8.6"/>',
    '  <path d="M 112 88 C 138 88 156 106 156 130 C 156 146 144 158 126 158" fill="none" stroke="#3a332c" stroke-width="17"/>',
    '  <path d="M 112 88 C 138 88 156 106 156 130 C 156 146 144 158 126 158" fill="none" stroke="#9fc3e0" stroke-width="8.6"/>',
    '  <path d="M 84 112 C 72 114 64 122 64 134 M 116 112 C 128 114 136 122 136 134" fill="none" stroke="#bce2f2" stroke-width="4"/>',
    '  <!-- 湯気のふわふわ -->',
    '  <path d="M 84 100 C 78 94 80 86 86 86 C 90 82 98 84 98 90 C 100 96 94 102 88 100 Z" fill="#fff6e8" stroke="#3a332c" stroke-width="3.6"/>',
    '  <path d="M 106 104 C 102 96 106 88 112 90 C 114 84 122 86 122 92 C 124 98 118 106 112 104 Z" fill="#fff6e8" stroke="#3a332c" stroke-width="3.6"/>',
    '  <!-- 中央の器（せいろう） -->',
    '  <rect x="70" y="112" width="60" height="14" rx="7" fill="#8e9aa3" stroke="#3a332c" stroke-width="4.8"/>',
    '  <path d="M 74 126 L 126 126 C 126 144 114 156 100 156 C 86 156 74 144 74 126 Z" fill="#8e9aa3" stroke="#3a332c" stroke-width="4.8"/>',
    '  <circle cx="68" cy="132" r="8" fill="#cbd4db" stroke="#3a332c" stroke-width="4"/>',
    '  <circle cx="132" cy="132" r="8" fill="#cbd4db" stroke="#3a332c" stroke-width="4"/>',
    '  <path d="M 86 134 C 92 140 100 142 106 140" fill="none" stroke="#cbd4db" stroke-width="3.2"/>',
    '  <!-- 下の火（灬） -->',
    '  <path d="M 84 186 C 76 174 78 162 86 152 C 92 162 94 174 92 186 Z" fill="#e36846" stroke="#3a332c" stroke-width="4.2"/>',
    '  <path d="M 100 188 C 90 172 92 154 100 142 C 110 156 112 174 100 188 Z" fill="#f8b195" stroke="#3a332c" stroke-width="4.4"/>',
    '  <path d="M 116 186 C 124 174 122 162 114 152 C 108 162 106 174 108 186 Z" fill="#e36846" stroke="#3a332c" stroke-width="4.2"/>',
    '  <!-- 左右の足 -->',
    '  <path d="M 84 156 C 78 168 74 178 74 188" fill="none" stroke="#3a332c" stroke-width="13"/>',
    '  <path d="M 84 156 C 78 168 74 178 74 188" fill="none" stroke="#b58524" stroke-width="6"/>',
    '  <path d="M 116 156 C 122 168 126 178 126 188" fill="none" stroke="#3a332c" stroke-width="13"/>',
    '  <path d="M 116 156 C 122 168 126 178 126 188" fill="none" stroke="#b58524" stroke-width="6"/>',
    '  ' + sparkle(30, 64, 4.0),
    '  ' + sparkle(170, 66, 4.0),
    '</g>'
  ].join('');

  /* =========================================================
     針 — 大篆「針」: 左に金（金属の鐘）、右に十（針）
     ========================================================= */
  var SHIN_SVG = [
    '<g stroke-linecap="round" stroke-linejoin="round">',
    '  <!-- 左の金: 屋根の飾り -->',
    '  <path d="M 64 12 C 68 12 72 16 76 22 L 96 48 C 102 56 96 64 88 64 L 40 64 C 32 64 26 56 32 48 L 52 22 C 56 16 60 12 64 12 Z" fill="#e8b84b" stroke="#3a332c" stroke-width="4.8"/>',
    '  <circle cx="64" cy="42" r="9" fill="#fff6e8" stroke="#3a332c" stroke-width="3.8"/>',
    '  <!-- 左の金: 中央の柱 -->',
    '  <rect x="56" y="58" width="16" height="122" rx="8" fill="#b58524" stroke="#3a332c" stroke-width="4.6"/>',
    '  <path d="M 62 72 L 62 168" fill="none" stroke="#fae39e" stroke-width="3"/>',
    '  <!-- 左の金: 金のかけら -->',
    '  <ellipse cx="38" cy="88" rx="8" ry="15" fill="#fae39e" stroke="#3a332c" stroke-width="4.2"/>',
    '  <ellipse cx="90" cy="88" rx="8" ry="15" fill="#fae39e" stroke="#3a332c" stroke-width="4.2"/>',
    '  <ellipse cx="38" cy="148" rx="8" ry="15" fill="#fae39e" stroke="#3a332c" stroke-width="4.2"/>',
    '  <ellipse cx="90" cy="148" rx="8" ry="15" fill="#fae39e" stroke="#3a332c" stroke-width="4.2"/>',
    '  <!-- 左の金: 横棒二本 -->',
    '  <rect x="24" y="108" width="82" height="18" rx="9" fill="#e8b84b" stroke="#3a332c" stroke-width="4.8"/>',
    '  <path d="M 34 117 L 90 117" fill="none" stroke="#fae39e" stroke-width="3.2"/>',
    '  <rect x="20" y="168" width="90" height="18" rx="9" fill="#e8b84b" stroke="#3a332c" stroke-width="4.8"/>',
    '  <path d="M 30 177 L 98 177" fill="none" stroke="#fae39e" stroke-width="3.2"/>',
    '  <!-- 右の十: 金の横棒 -->',
    '  <rect x="112" y="82" width="72" height="18" rx="9" fill="#e8b84b" stroke="#3a332c" stroke-width="4.8"/>',
    '  <path d="M 122 91 L 174 91" fill="none" stroke="#fae39e" stroke-width="3"/>',
    '  <!-- 右の十: 縫い針 -->',
    '  <path d="M 148 10 C 156 10 160 18 160 28 L 160 172 C 160 182 154 192 148 192 C 142 192 136 182 136 172 L 136 28 C 136 18 140 10 148 10 Z" fill="#cbd4db" stroke="#3a332c" stroke-width="4.8"/>',
    '  <ellipse cx="148" cy="26" rx="4.5" ry="9" fill="#fff6e8" stroke="#3a332c" stroke-width="3.8"/>',
    '  <path d="M 142 46 L 142 164" fill="none" stroke="#fdfaf3" stroke-width="3"/>',
    '  <path d="M 151 26 C 158 18 166 16 172 20" fill="none" stroke="#e36846" stroke-width="4.4"/>',
    '  <path d="M 172 20 C 166 28 168 38 174 42" fill="none" stroke="#e36846" stroke-width="4"/>',
    '  ' + sparkle(104, 32, 4.2),
    '  ' + sparkle(184, 134, 4.0),
    '</g>'
  ].join('');

  /* =========================================================
     仁 — 小篆「仁」: 左に亻（人）、右に二（二本の横棒）
     ========================================================= */
  var JIN_SVG = [
    '<g stroke-linecap="round" stroke-linejoin="round">',
    '  <!-- 左の亻: 足 -->',
    '  <path d="M 32 142 C 30 156 28 170 28 184" fill="none" stroke="#3a332c" stroke-width="17"/>',
    '  <path d="M 32 142 C 30 156 28 170 28 184" fill="none" stroke="#4d7ea8" stroke-width="8.6"/>',
    '  <path d="M 54 142 C 56 156 58 170 58 184" fill="none" stroke="#3a332c" stroke-width="17"/>',
    '  <path d="M 54 142 C 56 156 58 170 58 184" fill="none" stroke="#4d7ea8" stroke-width="8.6"/>',
    '  <path d="M 16 184 C 26 178 42 178 48 184 C 46 192 26 192 16 184 Z" fill="#5a4636" stroke="#3a332c" stroke-width="4.2"/>',
    '  <path d="M 46 184 C 54 178 66 178 72 184 C 70 192 52 192 46 184 Z" fill="#5a4636" stroke="#3a332c" stroke-width="4.2"/>',
    '  <!-- 左の亻: 体 -->',
    '  <path d="M 24 64 C 32 58 48 58 58 64 L 66 146 C 66 152 60 156 52 156 L 32 156 C 24 156 18 152 18 146 Z" fill="#4d7ea8" stroke="#3a332c" stroke-width="4.8"/>',
    '  <path d="M 32 74 C 38 72 46 72 52 74" fill="none" stroke="#9fc3e0" stroke-width="3.2"/>',
    '  <rect x="18" y="116" width="48" height="14" rx="7" fill="#e8b84b" stroke="#3a332c" stroke-width="4"/>',
    '  <!-- 左の亻: 頭 -->',
    '  ' + head(42, 40, 20, '#3a332c'),
    '  <!-- 左の亻: 前にのばす腕 -->',
    '  <path d="M 60 78 C 72 84 80 96 80 108" fill="none" stroke="#3a332c" stroke-width="16"/>',
    '  <path d="M 60 78 C 72 84 80 96 80 108" fill="none" stroke="#4d7ea8" stroke-width="8"/>',
    '  <circle cx="80" cy="114" r="10" fill="#f4dec2" stroke="#3a332c" stroke-width="4.4"/>',
    '  <!-- 右の二: 上の横棒 -->',
    '  <rect x="88" y="38" width="92" height="22" rx="11" fill="#e8b84b" stroke="#3a332c" stroke-width="4.8"/>',
    '  <path d="M 98 47 L 170 47" fill="none" stroke="#fae39e" stroke-width="3.4"/>',
    '  <!-- 右の二: 下の横棒 -->',
    '  <rect x="94" y="98" width="90" height="22" rx="11" fill="#e8b84b" stroke="#3a332c" stroke-width="4.8"/>',
    '  <path d="M 104 107 L 174 107" fill="none" stroke="#fae39e" stroke-width="3.4"/>',
    '  <!-- あたたかな交わりのしるし -->',
    '  <path d="M 96 136 C 90 136 86 140 86 146 C 86 154 96 160 104 168 C 112 160 122 154 122 146 C 122 140 118 136 112 136 C 106 136 104 140 104 142 C 104 140 102 136 96 136 Z" fill="#e88c8c" stroke="#3a332c" stroke-width="4.2"/>',
    '  ' + sparkle(170, 76, 4.2),
    '  ' + sparkle(24, 84, 4.0),
    '</g>'
  ].join('');

  /* =========================================================
     垂 — 小篆「垂」: 枝が下へたれさがる様子を、大地（土）の上に
     ========================================================= */
  var SUI_SVG = [
    '<g stroke-linecap="round" stroke-linejoin="round">',
    '  <!-- 中央の幹（上で右へ曲がる） -->',
    '  <path d="M 140 26 C 116 14 104 30 104 50 L 104 178" fill="none" stroke="#3a332c" stroke-width="18"/>',
    '  <path d="M 140 26 C 116 14 104 30 104 50 L 104 178" fill="none" stroke="#9e6d43" stroke-width="9"/>',
    '  <path d="M 136 26 C 118 20 110 32 110 50 L 110 100" fill="none" stroke="#d4ab82" stroke-width="3"/>',
    '  <!-- 上段のたれ枝（左） -->',
    '  <path d="M 100 58 C 76 54 52 62 32 88 C 54 80 78 76 102 74 Z" fill="#68a365" stroke="#3a332c" stroke-width="4.8"/>',
    '  <path d="M 98 66 C 76 66 56 72 42 82" fill="none" stroke="#b5dcb0" stroke-width="3.2"/>',
    '  <!-- 上段のたれ枝（右） -->',
    '  <path d="M 108 58 C 132 54 156 62 176 88 C 154 80 130 76 106 74 Z" fill="#68a365" stroke="#3a332c" stroke-width="4.8"/>',
    '  <path d="M 110 66 C 132 66 152 72 166 82" fill="none" stroke="#b5dcb0" stroke-width="3.2"/>',
    '  <!-- 下段のたれ枝（左） -->',
    '  <path d="M 100 104 C 78 100 58 108 42 132 C 62 124 84 120 102 118 Z" fill="#68a365" stroke="#3a332c" stroke-width="4.8"/>',
    '  <path d="M 98 112 C 78 112 60 118 50 126" fill="none" stroke="#b5dcb0" stroke-width="3"/>',
    '  <!-- 下段のたれ枝（右） -->',
    '  <path d="M 108 104 C 130 100 150 108 166 132 C 146 124 124 120 106 118 Z" fill="#68a365" stroke="#3a332c" stroke-width="4.8"/>',
    '  <path d="M 110 112 C 130 112 148 118 158 126" fill="none" stroke="#b5dcb0" stroke-width="3"/>',
    '  <!-- たれさがる枝先のしずく -->',
    '  <circle cx="38" cy="98" r="5" fill="#b5dcb0" stroke="#3a332c" stroke-width="3.4"/>',
    '  <circle cx="170" cy="98" r="5" fill="#b5dcb0" stroke="#3a332c" stroke-width="3.4"/>',
    '  <circle cx="47" cy="142" r="5" fill="#b5dcb0" stroke="#3a332c" stroke-width="3.4"/>',
    '  <circle cx="161" cy="142" r="5" fill="#b5dcb0" stroke="#3a332c" stroke-width="3.4"/>',
    '  <!-- 大地（土）: 上の横棒 -->',
    '  <rect x="52" y="132" width="98" height="18" rx="9" fill="#9e6d43" stroke="#3a332c" stroke-width="4.8"/>',
    '  <path d="M 62 141 L 140 141" fill="none" stroke="#d4ab82" stroke-width="3.2"/>',
    '  <!-- 大地（土）: 下の横棒 -->',
    '  <rect x="30" y="172" width="140" height="16" rx="8" fill="#9e6d43" stroke="#3a332c" stroke-width="4.8"/>',
    '  <path d="M 42 180 L 158 180" fill="none" stroke="#d4ab82" stroke-width="3.2"/>',
    '  <!-- 土の上の小さな草 -->',
    '  <path d="M 64 172 C 58 162 60 154 66 148 C 72 154 74 164 70 172 Z" fill="#68a365" stroke="#3a332c" stroke-width="3.8"/>',
    '  <path d="M 136 172 C 130 162 132 154 138 148 C 144 154 146 164 142 172 Z" fill="#68a365" stroke="#3a332c" stroke-width="3.8"/>',
    '  ' + sparkle(26, 54, 4.2),
    '  ' + sparkle(182, 52, 4.0),
    '</g>'
  ].join('');

  window.APP17_V2_ITEMS.push(
    /* 処（会意: 夂＋几） */
    {
      char: '処',
      mode: 'ideograph',
      components: [
        { glyph: '夂', label: 'かかとを引きずる足（夂）' },
        { glyph: '几', label: 'つまずいて立ち止まる（几）' }
      ],
      illustrationSvg: SHO_SVG
    },
    /* 署（形声: 网＋者） */
    {
      char: '署',
      mode: 'phono',
      components: [
        { glyph: '网', label: 'あみがしら（网）' },
        { glyph: '者', label: 'ショ（音）' }
      ],
      illustrationSvg: SHO2_SVG
    },
    /* 諸（形声: 言＋者・部品合成） */
    {
      char: '諸',
      mode: 'phono',
      components: [
        { glyph: '言', label: 'ごんべん（言）' },
        { glyph: '者', label: 'ショ（音）' }
      ],
      illustrationParts: [
        { part: '言', box: { x: 6, y: 16, w: 74, h: 168 }, preserveAspectRatio: 'none' },
        { part: '者', box: { x: 84, y: 10, w: 106, h: 180 }, preserveAspectRatio: 'none' }
      ]
    },
    /* 除（形声: 阝＋余） */
    {
      char: '除',
      mode: 'phono',
      components: [
        { glyph: '阝', label: 'こざとへん（阝）' },
        { glyph: '余', label: 'ジョ（音）' }
      ],
      illustrationSvg: JO_SVG
    },
    /* 承（会意: 了＋三） */
    {
      char: '承',
      mode: 'ideograph',
      components: [
        { glyph: '了', label: 'ひざまずく人（了）' },
        { glyph: '三', label: '両手（三）' }
      ],
      illustrationSvg: SHOU_SVG
    },
    /* 将（形声: 寸＋爿） */
    {
      char: '将',
      mode: 'phono',
      components: [
        { glyph: '寸', label: 'て（寸）' },
        { glyph: '爿', label: 'ショウ（音）' }
      ],
      illustrationSvg: SHOU2_SVG
    },
    /* 傷（形声: 亻＋𬀷） */
    {
      char: '傷',
      mode: 'phono',
      components: [
        { glyph: '亻', label: 'にんべん（亻）' },
        { glyph: '𬀷', label: 'ショウ（音）' }
      ],
      illustrationSvg: SHOU3_SVG
    },
    /* 障（形声: 阝＋章） */
    {
      char: '障',
      mode: 'phono',
      components: [
        { glyph: '阝', label: 'こざとへん（阝）' },
        { glyph: '章', label: 'ショウ（音）' }
      ],
      illustrationSvg: SHOU4_SVG
    },
    /* 蒸（形声: 艹＋烝） */
    {
      char: '蒸',
      mode: 'phono',
      components: [
        { glyph: '艹', label: 'くさかんむり（艹）' },
        { glyph: '烝', label: 'ジョウ（音）' }
      ],
      illustrationSvg: JOU_SVG
    },
    /* 針（形声: 金＋十） */
    {
      char: '針',
      mode: 'phono',
      components: [
        { glyph: '金', label: 'かねへん（金）' },
        { glyph: '十', label: 'シン（音）' }
      ],
      illustrationSvg: SHIN_SVG
    },
    /* 仁（形声: 亻＋二） */
    {
      char: '仁',
      mode: 'phono',
      components: [
        { glyph: '亻', label: 'にんべん（亻）' },
        { glyph: '二', label: 'ジン（音）' }
      ],
      illustrationSvg: JIN_SVG
    },
    /* 垂（会意: 枝＋土） */
    {
      char: '垂',
      mode: 'ideograph',
      components: [
        { glyph: '枝', label: 'たれさがる枝' },
        { glyph: '土', label: '大地（土）' }
      ],
      illustrationSvg: SUI_SVG
    }
  );

})();
