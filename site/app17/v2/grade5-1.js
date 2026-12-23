/* app17 v2 小5 バッチ 5-1（25字・配当順）
 * 収録字: 圧 囲 移 因 永 営 衛 易 益 液 演 応 往 桜 可 仮 価 河 過 快 解 格 確 額 刊
 * 形声: 囲・移・営・衛・液・演・応・往・桜・仮・価・河・過・快・格・確・額・刊（18字）
 * 会意: 圧・因・益・解（4字）
 * 象形: 永・易・可（3字）
 * 各字の最古古文字（甲骨文・金文・小篆・部品古文字）の姿勢・重心・シルエットに一致させた
 * 図鑑トーンSVG。統一パレット（和紙 / 水 / 葉 / 木・土 / 太陽 / 金 / 肌 / 岩 / 藍 / 桃）＋墨線 #3a332c。
 * 圧・応・桜・価・液・往・河・額は既存の小1〜小3単体字および共通部首パーツで綺麗に合成（illustrationParts）。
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
     囲 — 金文「圍」: 外側に四角い囲い（囗）、内側に革の「韋」
     ========================================================= */
  var KAKOMU_SVG = [
    '<g stroke-linecap="round" stroke-linejoin="round">',
    '  <!-- 外側の丸太の囲い（囗） -->',
    '  <rect x="32" y="20" width="136" height="160" rx="32" fill="#e7c98f" stroke="#3a332c" stroke-width="5"/>',
    '  <rect x="52" y="40" width="96" height="120" rx="20" fill="#fdfaf3" stroke="#3a332c" stroke-width="4.6"/>',
    '  <path d="M 46 58 C 54 54 62 54 70 58 M 130 58 C 138 54 146 54 154 58" fill="none" stroke="#9e6d43" stroke-width="4" />',
    '  <path d="M 46 142 C 54 146 62 146 70 142 M 130 142 C 138 146 146 146 154 142" fill="none" stroke="#9e6d43" stroke-width="4" />',
    '  <!-- 内側の革（韋）: なめした革を重ねた形 -->',
    '  <path d="M 100 48 C 86 56 76 68 78 82 C 80 92 88 98 92 104 C 84 110 78 122 80 134 C 84 150 94 156 100 160 C 106 156 116 150 120 134 C 122 122 116 110 108 104 C 112 98 120 92 122 82 C 124 68 114 56 100 48 Z" fill="#c9915a" stroke="#3a332c" stroke-width="4.8"/>',
    '  <path d="M 100 56 C 90 64 84 72 85 82 C 86 90 93 96 97 104 C 90 111 85 122 86 132 C 89 144 95 150 100 154 C 105 150 111 144 114 132 C 115 122 110 111 103 104 C 107 96 114 90 115 82 C 116 72 110 64 100 56 Z" fill="#e7c98f" stroke="none"/>',
    '  <path d="M 100 62 L 100 150" fill="none" stroke="#9e6d43" stroke-width="3.8" />',
    '  <path d="M 84 84 C 92 88 108 88 116 84 M 84 126 C 92 122 108 122 116 126" fill="none" stroke="#3a332c" stroke-width="4" />',
    '  ' + sparkle(36, 36, 5.2),
    '  ' + sparkle(164, 158, 5),
    '</g>'
  ].join('');

  /* =========================================================
     移 — 小篆「移」: 左に実った稲（禾）、右に重なる三日月（多）
     ========================================================= */
  var UTSURU_SVG = [
    '<g stroke-linecap="round" stroke-linejoin="round">',
    '  <!-- 禾: 左に垂れる稲穂 -->',
    '  <path d="M 62 186 C 64 150 66 112 72 76 C 74 60 78 48 86 38" fill="none" stroke="#3a332c" stroke-width="13" />',
    '  <path d="M 62 186 C 64 150 66 112 72 76 C 74 60 78 48 86 38" fill="none" stroke="#8fbf6a" stroke-width="6.6" />',
    '  <path d="M 72 92 C 58 88 46 82 38 72 C 50 70 62 76 72 84" fill="#68a365" stroke="#3a332c" stroke-width="4.4" />',
    '  <path d="M 68 120 C 82 114 94 108 102 98 C 98 112 86 122 70 128" fill="#68a365" stroke="#3a332c" stroke-width="4.4" />',
    '  <path d="M 80 52 C 66 56 54 66 48 80 C 58 86 70 82 80 72 C 78 64 78 58 80 52 Z" fill="#e8b84b" stroke="#3a332c" stroke-width="4.6" />',
    '  <path d="M 68 62 C 64 68 62 74 62 80 M 74 58 C 70 64 68 70 68 76" fill="none" stroke="#b58524" stroke-width="3.6" />',
    '  <!-- 多: 右に二つの三日月（夕を重ねる） -->',
    '  <path d="M 112 36 C 142 34 164 56 160 86 C 146 74 126 72 108 80 C 118 64 120 48 112 36 Z" fill="#f0c766" stroke="#3a332c" stroke-width="4.8" />',
    '  <path d="M 118 50 C 134 50 146 58 150 70" fill="none" stroke="#fdfaf3" stroke-width="3.8" />',
    '  <path d="M 106 102 C 138 100 162 124 158 156 C 142 142 120 140 100 148 C 112 132 114 114 106 102 Z" fill="#f0c766" stroke="#3a332c" stroke-width="4.8" />',
    '  <path d="M 112 116 C 130 116 144 126 148 138" fill="none" stroke="#fdfaf3" stroke-width="3.8" />',
    '  <!-- 移す勢いの風の線 -->',
    '  <path d="M 92 162 C 100 156 110 154 120 156 M 90 172 C 100 168 108 168 116 170" fill="none" stroke="#9fc3e0" stroke-width="4" />',
    '  ' + sparkle(40, 110, 4.6),
    '  ' + sparkle(170, 112, 4.4),
    '</g>'
  ].join('');

  /* =========================================================
     因 — 甲骨文「因」: 敷物（囗）の上に人（大）が寄りかかる
     ========================================================= */
  var YORU_SVG = [
    '<g stroke-linecap="round" stroke-linejoin="round">',
    '  <!-- 敷物（囗）: 人が寄りかかる丸いござ -->',
    '  <rect x="50" y="54" width="100" height="126" rx="42" fill="#e7c98f" stroke="#3a332c" stroke-width="5"/>',
    '  <path d="M 66 82 C 84 78 116 78 134 82 M 64 110 C 84 106 116 106 136 110 M 64 138 C 84 134 116 134 136 138 M 68 162 C 86 158 114 158 132 162" fill="none" stroke="#c9915a" stroke-width="3.8" />',
    '  <path d="M 84 68 C 82 98 82 142 84 172 M 100 66 C 99 98 99 142 100 174 M 116 68 C 118 98 118 142 116 172" fill="none" stroke="#c9915a" stroke-width="3.8" />',
    '  <!-- 大: 敷物の上に両腕を上げて寄りかかる人 -->',
    '  <ellipse cx="100" cy="62" rx="17" ry="16" fill="#f4dec2" stroke="#3a332c" stroke-width="4.8" />',
    '  <path d="M 100 48 C 94 50 92 56 96 60" fill="none" stroke="#9e6d43" stroke-width="3.8" />',
    '  <path d="M 84 84 C 74 72 66 60 62 50 C 72 48 82 56 90 68" fill="#f4dec2" stroke="#3a332c" stroke-width="4.4"/>',
    '  <path d="M 116 84 C 126 72 134 60 138 50 C 128 48 118 56 110 68" fill="#f4dec2" stroke="#3a332c" stroke-width="4.4"/>',
    '  <path d="M 100 78 C 86 88 78 102 74 118 C 70 134 68 150 66 166 C 76 168 84 164 88 156 C 90 138 92 122 100 110 C 108 122 110 138 112 156 C 116 164 124 168 134 166 C 132 150 130 134 126 118 C 122 102 114 88 100 78 Z" fill="#4d7ea8" stroke="#3a332c" stroke-width="4.8"/>',
    '  <path d="M 86 116 C 94 122 106 122 114 116 M 88 132 L 84 152 M 112 132 L 116 152" fill="none" stroke="#fdfaf3" stroke-width="3.6" />',
    '  ' + sparkle(40, 42, 4.2),
    '  ' + sparkle(160, 164, 4.2),
    '</g>'
  ].join('');

  /* =========================================================
     永 — 甲骨文「永」: 長く続く川の流れと分かれ枝
     ========================================================= */
  var NAGAI_SVG = [
    '<g stroke-linecap="round" stroke-linejoin="round">',
    '  <!-- 川の流れ: 上から下へ長く続く主流 -->',
    '  <path d="M 98 22 C 86 40 82 62 88 82 C 96 104 108 120 104 142 C 100 160 94 172 98 184 C 108 176 118 162 118 146 C 118 126 106 110 102 92 C 98 74 102 54 110 38 C 108 30 104 22 98 22 Z" fill="#9fc3e0" stroke="#3a332c" stroke-width="4.8"/>',
    '  <!-- 右へ分かれる枝流れ -->',
    '  <path d="M 104 46 C 118 52 130 66 134 82 C 136 94 132 104 124 108 C 122 94 114 82 102 76" fill="#bce2f2" stroke="#3a332c" stroke-width="4.4"/>',
    '  <path d="M 104 118 C 118 124 128 138 130 152 C 130 164 124 172 118 174 C 116 160 110 148 100 138" fill="#bce2f2" stroke="#3a332c" stroke-width="4.4"/>',
    '  <!-- 下流の左枝 -->',
    '  <path d="M 90 150 C 82 158 76 168 74 178 C 82 178 90 170 96 160" fill="#bce2f2" stroke="#3a332c" stroke-width="4"/>',
    '  <!-- 水の流れ線 -->',
    '  <path d="M 94 42 C 90 54 90 68 96 80 M 98 112 C 104 124 106 134 102 148" fill="none" stroke="#5fa8cc" stroke-width="3.8" />',
    '  <path d="M 118 70 C 124 78 128 88 128 98" fill="none" stroke="#5fa8cc" stroke-width="3.6" />',
    '  <!-- 岸の葦 -->',
    '  <path d="M 48 160 C 50 140 54 124 60 110 M 54 162 C 58 146 62 132 68 122" fill="none" stroke="#68a365" stroke-width="4.2" />',
    '  <path d="M 150 156 C 148 138 146 124 142 112 M 156 158 C 154 144 152 132 148 122" fill="none" stroke="#3f7340" stroke-width="4" />',
    '  ' + sparkle(42, 58, 4.6),
    '  ' + sparkle(162, 84, 4.4),
    '</g>'
  ].join('');

  /* =========================================================
     営 — 部品古文字（尚＋口）: 二つの火を頂く屋根と入口の建物
     ========================================================= */
  var ITONAMU_SVG = [
    '<g stroke-linecap="round" stroke-linejoin="round">',
    '  <!-- 𤇾: 屋根の上の二つの火 -->',
    '  <path d="M 93 16 C 85 24 83 34 89 42 C 91 36 95 32 99 30 C 97 26 95 22 93 16 Z" fill="#e8b84b" stroke="#3a332c" stroke-width="4" />',
    '  <path d="M 107 16 C 115 24 117 34 111 42 C 109 36 105 32 101 30 C 103 26 105 22 107 16 Z" fill="#e8b84b" stroke="#3a332c" stroke-width="4" />',
    '  <path d="M 94 36 C 96 42 100 46 106 46 C 106 40 104 36 100 34 Z" fill="#e36846" stroke="none" />',
    '  <!-- 屋根（尚の上） -->',
    '  <path d="M 100 42 C 89 42 81 48 79 56 C 88 52 112 52 121 56 C 119 48 111 42 100 42 Z" fill="#9e6d43" stroke="#3a332c" stroke-width="4.6" />',
    '  <path d="M 66 66 C 72 55 84 51 100 51 C 116 51 128 55 134 66 C 136 72 130 76 124 72 C 116 64 108 62 100 62 C 92 62 84 64 76 72 C 70 76 64 72 66 66 Z" fill="#d4ab82" stroke="#3a332c" stroke-width="4.8" />',
    '  <!-- 建物の壁と窓（口） -->',
    '  <path d="M 74 72 L 126 72 L 122 112 L 78 112 Z" fill="#fae39e" stroke="#3a332c" stroke-width="4.8" />',
    '  <rect x="88" y="78" width="24" height="26" rx="5" fill="#fff6e8" stroke="#3a332c" stroke-width="4.2" />',
    '  <path d="M 88 91 L 112 91 M 100 78 L 100 104" fill="none" stroke="#3a332c" stroke-width="3.6" />',
    '  <!-- 台座の口: 下の丸い入口 -->',
    '  <rect x="68" y="120" width="64" height="64" rx="17" fill="#cbd4db" stroke="#3a332c" stroke-width="5" />',
    '  <rect x="80" y="132" width="40" height="40" rx="11" fill="#fdfaf3" stroke="#3a332c" stroke-width="4.6" />',
    '  <path d="M 90 172 L 90 152 C 90 142 110 142 110 152 L 110 172" fill="#8e9aa3" stroke="#3a332c" stroke-width="4.2" />',
    '  ' + sparkle(48, 44, 4.6),
    '  ' + sparkle(156, 98, 4.4),
    '</g>'
  ].join('');

  /* =========================================================
     衛 — 甲骨文「衛」: 四方にのびる道（行）の中央に革の守り人（韋）
     ========================================================= */
  var MAMORU_SVG = [
    '<g stroke-linecap="round" stroke-linejoin="round">',
    '  <!-- 行: 四方にのびる道（四隅の道） -->',
    '  <path d="M 64 42 C 46 40 32 52 28 68 C 26 80 32 90 42 92" fill="none" stroke="#3a332c" stroke-width="15" />',
    '  <path d="M 64 42 C 46 40 32 52 28 68 C 26 80 32 90 42 92" fill="none" stroke="#cbd4db" stroke-width="8.6" />',
    '  <path d="M 136 42 C 154 40 168 52 172 68 C 174 80 168 90 158 92" fill="none" stroke="#3a332c" stroke-width="15" />',
    '  <path d="M 136 42 C 154 40 168 52 172 68 C 174 80 168 90 158 92" fill="none" stroke="#cbd4db" stroke-width="8.6" />',
    '  <path d="M 48 112 C 36 118 30 130 32 144 C 34 154 42 160 52 158" fill="none" stroke="#3a332c" stroke-width="15" />',
    '  <path d="M 48 112 C 36 118 30 130 32 144 C 34 154 42 160 52 158" fill="none" stroke="#cbd4db" stroke-width="8.6" />',
    '  <path d="M 152 112 C 164 118 170 130 168 144 C 166 154 158 160 148 158" fill="none" stroke="#3a332c" stroke-width="15" />',
    '  <path d="M 152 112 C 164 118 170 130 168 144 C 166 154 158 160 148 158" fill="none" stroke="#cbd4db" stroke-width="8.6" />',
    '  <path d="M 54 46 C 44 50 38 58 36 68 M 146 46 C 156 50 162 58 164 68 M 42 124 C 38 132 38 142 42 150 M 158 124 C 162 132 162 142 158 150" fill="none" stroke="#fdfaf3" stroke-width="3.4" stroke-dasharray="7 8" />',
    '  <!-- 中央の守り人: 革の鎧と角の兜 -->',
    '  <path d="M 76 64 C 70 44 72 34 80 26 C 82 38 86 46 92 52 C 98 44 102 44 108 52 C 114 46 118 38 120 26 C 128 34 130 44 124 64 Z" fill="#e7c98f" stroke="#3a332c" stroke-width="4.6" />',
    '  <ellipse cx="100" cy="76" rx="20" ry="19" fill="#f4dec2" stroke="#3a332c" stroke-width="4.8" />',
    '  <path d="M 84 66 C 90 58 110 58 116 66" fill="none" stroke="#3a332c" stroke-width="4.4" />',
    '  <circle cx="92" cy="78" r="2.6" fill="#3a332c" />',
    '  <circle cx="108" cy="78" r="2.6" fill="#3a332c" />',
    '  <path d="M 96 88 C 99 90 101 90 104 88" fill="none" stroke="#3a332c" stroke-width="3.6" />',
    '  <!-- 革の鎧 -->',
    '  <path d="M 78 98 C 86 94 114 94 122 98 L 126 142 C 118 150 108 152 100 152 C 92 152 82 150 74 142 Z" fill="#c9915a" stroke="#3a332c" stroke-width="4.8" />',
    '  <path d="M 84 110 C 94 116 106 116 116 110 M 82 126 C 92 132 108 132 118 126" fill="none" stroke="#3a332c" stroke-width="4" />',
    '  <circle cx="100" cy="118" r="9" fill="#fae39e" stroke="#3a332c" stroke-width="4" />',
    '  <path d="M 84 150 C 80 162 78 172 78 180 M 116 150 C 120 162 122 172 122 180" fill="none" stroke="#4d7ea8" stroke-width="9" />',
    '  <path d="M 84 150 C 80 162 78 172 78 180 M 116 150 C 120 162 122 172 122 180" fill="none" stroke="#3a332c" stroke-width="4" />',
    '  <path d="M 68 180 C 74 174 84 174 90 180 M 110 180 C 116 174 126 174 132 180" fill="#9e6d43" stroke="#3a332c" stroke-width="4.2" />',
    '  ' + sparkle(162, 130, 4),
    '  ' + sparkle(38, 136, 4),
    '</g>'
  ].join('');

  /* =========================================================
     易 — 甲骨文「易」: 傾けた盤から水を注ぐさま
     ========================================================= */
  var YASURAKA_SVG = [
    '<g stroke-linecap="round" stroke-linejoin="round">',
    '  <!-- 注がれる水の流れ: 上から下へS字に落ちる -->',
    '  <path d="M 84 20 C 104 28 128 44 134 62 C 138 74 132 84 122 88 C 128 104 126 128 116 148 C 108 164 112 174 128 182 C 122 188 108 184 98 174 C 86 162 84 144 92 126 C 98 112 100 102 94 94 C 84 84 84 70 90 58 C 82 48 78 34 84 20 Z" fill="#9fc3e0" stroke="#3a332c" stroke-width="4.8"/>',
    '  <path d="M 98 36 C 112 44 122 54 124 64 M 106 110 C 108 126 104 142 98 156" fill="none" stroke="#5fa8cc" stroke-width="3.8" />',
    '  <!-- 傾いた盤（うつわ） -->',
    '  <g transform="rotate(-24 118 82)">',
    '    <ellipse cx="118" cy="82" rx="30" ry="19" fill="#fae39e" stroke="#3a332c" stroke-width="4.8" />',
    '    <ellipse cx="118" cy="80" rx="21" ry="11" fill="#bce2f2" stroke="#3a332c" stroke-width="3.8" />',
    '    <path d="M 102 68 C 110 62 126 62 134 68" fill="none" stroke="#fdfaf3" stroke-width="3.8" />',
    '  </g>',
    '  <!-- しぶきの水滴 -->',
    '  <path d="M 56 54 C 64 60 66 72 60 80 C 52 74 50 64 56 54 Z" fill="#9fc3e0" stroke="#3a332c" stroke-width="4" />',
    '  <path d="M 44 84 C 52 86 58 94 54 102 C 46 100 40 92 44 84 Z" fill="#bce2f2" stroke="#3a332c" stroke-width="4" />',
    '  <path d="M 70 108 C 78 110 84 116 82 124 C 74 122 68 116 70 108 Z" fill="#9fc3e0" stroke="#3a332c" stroke-width="4" />',
    '  <!-- 太陽のきらめき -->',
    '  <path d="M 152 40 C 150 48 150 54 154 62" fill="none" stroke="#e8b84b" stroke-width="4.4" />',
    '  ' + sparkle(154, 110, 4.4),
    '  ' + sparkle(52, 148, 4.2),
    '</g>'
  ].join('');

  /* =========================================================
     益 — 甲骨文「益」: 器（皿）の上に水があふれ出る
     ========================================================= */
  var MASU_SVG = [
    '<g stroke-linecap="round" stroke-linejoin="round">',
    '  <!-- あふれる水: 上へ立ちのぼるしぶき -->',
    '  <path d="M 100 24 C 94 38 92 52 96 66 C 88 74 86 86 94 96 C 98 104 100 112 100 120 C 110 106 116 90 112 76 C 120 66 120 50 114 38 C 110 30 106 24 100 24 Z" fill="#9fc3e0" stroke="#3a332c" stroke-width="4.8"/>',
    '  <path d="M 72 58 C 64 68 62 82 70 92 C 74 98 76 106 76 116 C 86 106 88 92 84 82 C 90 72 86 60 72 58 Z" fill="#bce2f2" stroke="#3a332c" stroke-width="4.6"/>',
    '  <path d="M 128 52 C 136 62 138 78 130 88 C 126 94 124 104 124 114 C 114 104 112 90 116 80 C 112 68 116 56 128 52 Z" fill="#bce2f2" stroke="#3a332c" stroke-width="4.6"/>',
    '  <path d="M 100 40 C 96 52 96 62 102 70 M 74 72 C 70 80 72 88 76 94 M 128 68 C 132 76 130 84 126 90" fill="none" stroke="#5fa8cc" stroke-width="3.8" />',
    '  <!-- 器（皿）: 広口の浅い器 -->',
    '  <path d="M 42 130 C 48 160 60 176 78 180 L 122 180 C 140 176 152 160 158 130 Z" fill="#c9915a" stroke="#3a332c" stroke-width="5"/>',
    '  <rect x="34" y="120" width="132" height="18" rx="9" fill="#e7c98f" stroke="#3a332c" stroke-width="4.8"/>',
    '  <path d="M 60 144 C 72 152 128 152 140 144 M 66 162 C 80 168 120 168 134 162" fill="none" stroke="#e7c98f" stroke-width="3.8" />',
    '  <path d="M 64 180 C 64 188 78 188 78 180 M 122 180 C 122 188 136 188 136 180" fill="#9e6d43" stroke="#3a332c" stroke-width="4.2"/>',
    '  <!-- 器からこぼれる水 -->',
    '  <path d="M 44 138 C 34 144 32 154 38 162 C 44 156 48 148 44 138 Z" fill="#9fc3e0" stroke="#3a332c" stroke-width="3.8"/>',
    '  <path d="M 156 138 C 166 144 168 154 162 162 C 156 156 152 148 156 138 Z" fill="#9fc3e0" stroke="#3a332c" stroke-width="3.8"/>',
    '  ' + sparkle(44, 44, 4.2),
    '  ' + sparkle(158, 74, 4.2),
    '</g>'
  ].join('');

  /* =========================================================
     演 — 部品古文字（氵＋寅）: 水辺に矢を頂く人が立つ
     ========================================================= */
  var ENJIRU_SVG = [
    '<g stroke-linecap="round" stroke-linejoin="round">',
    '  <!-- 氵: 左に流れる水 -->',
    '  <path d="M 38 52 C 30 64 30 78 38 88 C 46 78 46 64 38 52 Z" fill="#9fc3e0" stroke="#3a332c" stroke-width="4.2"/>',
    '  <path d="M 30 102 C 22 114 22 130 30 140 C 38 130 38 114 30 102 Z" fill="#bce2f2" stroke="#3a332c" stroke-width="4.2"/>',
    '  <path d="M 44 148 C 36 158 36 170 44 178 C 52 170 52 158 44 148 Z" fill="#9fc3e0" stroke="#3a332c" stroke-width="4.2"/>',
    '  <path d="M 26 84 C 32 88 38 90 46 88" fill="none" stroke="#5fa8cc" stroke-width="3.6" />',
    '  <!-- 寅: 矢を頂いた人 -->',
    '  <path d="M 104 22 L 118 44 L 110 48 L 104 38 L 98 48 L 90 44 Z" fill="#e8b84b" stroke="#3a332c" stroke-width="4.4"/>',
    '  <path d="M 104 42 L 104 68" fill="none" stroke="#b58524" stroke-width="4.2" />',
    '  <ellipse cx="104" cy="72" rx="18" ry="17" fill="#f4dec2" stroke="#3a332c" stroke-width="4.8"/>',
    '  <path d="M 88 66 C 92 54 116 54 120 66" fill="#fae39e" stroke="#3a332c" stroke-width="4.2"/>',
    '  <circle cx="97" cy="74" r="2.6" fill="#3a332c"/>',
    '  <circle cx="111" cy="74" r="2.6" fill="#3a332c"/>',
    '  <path d="M 100 82 C 102 84 106 84 108 82" fill="none" stroke="#3a332c" stroke-width="3.6"/>',
    '  <!-- 衣のすそを広げて立つ姿 -->',
    '  <path d="M 104 90 C 90 94 82 106 80 122 L 70 168 C 82 176 126 176 138 168 L 128 122 C 126 106 118 94 104 90 Z" fill="#4d7ea8" stroke="#3a332c" stroke-width="4.8"/>',
    '  <path d="M 104 92 L 104 128 M 88 108 C 84 118 82 130 82 142 M 120 108 C 124 118 126 130 126 142" fill="none" stroke="#fdfaf3" stroke-width="3.8" />',
    '  <rect x="88" y="126" width="32" height="12" rx="5" fill="#fae39e" stroke="#3a332c" stroke-width="4"/>',
    '  <path d="M 90 170 C 88 180 88 184 90 188 M 118 170 C 120 180 120 184 118 188" fill="none" stroke="#3a332c" stroke-width="9"/>',
    '  <path d="M 90 170 C 88 180 88 184 90 188 M 118 170 C 120 180 120 184 118 188" fill="none" stroke="#9e6d43" stroke-width="4.4"/>',
    '  <!-- 足もとの波 -->',
    '  <path d="M 66 184 C 74 176 84 176 92 184 C 100 176 110 176 118 184 C 126 176 136 176 144 184" fill="none" stroke="#5fa8cc" stroke-width="4.4" />',
    '  <path d="M 60 60 C 66 66 68 76 64 84 M 150 52 C 156 60 156 72 148 80" fill="none" stroke="#9fc3e0" stroke-width="4" />',
    '  ' + sparkle(148, 102, 4.2),
    '  ' + sparkle(48, 28, 4.2),
    '</g>'
  ].join('');

  /* =========================================================
     可 — 甲骨文「可」: 斧の柄（曲がった柄と握りの輪）
     ========================================================= */
  var KANAU_SVG = [
    '<g stroke-linecap="round" stroke-linejoin="round">',
    '  <!-- 柄の上の石の刃 -->',
    '  <path d="M 56 40 C 76 34 112 32 138 36 C 146 38 148 48 140 52 C 112 58 78 58 58 54 C 50 52 50 44 56 40 Z" fill="#cbd4db" stroke="#3a332c" stroke-width="4.8"/>',
    '  <path d="M 66 44 C 88 40 114 40 134 42" fill="none" stroke="#fdfaf3" stroke-width="3.8" />',
    '  <!-- 曲がる木の柄 -->',
    '  <path d="M 132 50 C 146 56 152 74 148 98 C 144 122 136 146 132 166 C 128 176 116 176 116 166 C 120 142 128 116 130 94 C 132 78 128 66 120 60 Z" fill="#9e6d43" stroke="#3a332c" stroke-width="4.8"/>',
    '  <path d="M 138 70 C 142 88 138 112 132 136" fill="none" stroke="#d4ab82" stroke-width="3.8" />',
    '  <!-- 握りの輪（口） -->',
    '  <rect x="66" y="88" width="48" height="60" rx="16" fill="#e7c98f" stroke="#3a332c" stroke-width="4.8"/>',
    '  <rect x="80" y="101" width="20" height="34" rx="9" fill="#fdfaf3" stroke="#3a332c" stroke-width="4.2"/>',
    '  <path d="M 66 108 C 60 108 56 112 54 118 M 114 104 C 120 104 126 108 128 114" fill="none" stroke="#3a332c" stroke-width="4.2" />',
    '  <!-- 柄を結ぶ紐 -->',
    '  <path d="M 116 58 C 124 62 130 68 134 74 M 112 68 C 120 72 126 78 130 84" fill="none" stroke="#e8b84b" stroke-width="4.2" />',
    '  ' + sparkle(48, 72, 4.6),
    '  ' + sparkle(162, 150, 4.4),
    '</g>'
  ].join('');

  /* =========================================================
     仮 — 小篆「假」: 左に人（亻）、右に借り物の衣を掛けた台（叚）
     ========================================================= */
  var KARI_SVG = [
    '<g stroke-linecap="round" stroke-linejoin="round">',
    '  <!-- 亻: 左に立つ人 -->',
    '  <ellipse cx="64" cy="48" rx="16" ry="16" fill="#f4dec2" stroke="#3a332c" stroke-width="4.8"/>',
    '  <path d="M 54 36 C 60 30 72 30 76 38 C 70 40 62 42 56 46 Z" fill="#3a332c" stroke="none"/>',
    '  <path d="M 64 64 C 52 70 46 84 44 100 L 46 142 C 56 148 72 148 82 142 L 84 100 C 82 84 76 70 64 64 Z" fill="#4d7ea8" stroke="#3a332c" stroke-width="4.8"/>',
    '  <path d="M 46 104 C 38 112 36 126 42 136 C 48 130 52 118 52 108" fill="#f4dec2" stroke="#3a332c" stroke-width="4.4"/>',
    '  <path d="M 56 148 L 52 180 L 68 180 L 68 148 Z M 74 148 L 76 180 L 60 180" fill="#fff6e8" stroke="#3a332c" stroke-width="4.4"/>',
    '  <!-- 叚: 借り物の衣を掛けた木の台 -->',
    '  <path d="M 128 38 L 128 176" fill="none" stroke="#3a332c" stroke-width="12" />',
    '  <path d="M 128 38 L 128 176" fill="none" stroke="#9e6d43" stroke-width="6" />',
    '  <rect x="92" y="42" width="72" height="14" rx="7" fill="#d4ab82" stroke="#3a332c" stroke-width="4.4"/>',
    '  <rect x="100" y="88" width="54" height="12" rx="6" fill="#d4ab82" stroke="#3a332c" stroke-width="4.2"/>',
    '  <!-- 掛けられた仮の衣 -->',
    '  <path d="M 92 56 C 110 52 130 54 142 62 L 138 116 C 128 104 116 100 104 104 C 100 112 100 122 104 130 L 90 132 C 84 108 86 78 92 56 Z" fill="#f8b195" stroke="#3a332c" stroke-width="4.8"/>',
    '  <path d="M 104 62 C 98 74 96 88 98 102 M 122 60 C 128 72 130 86 128 98" fill="none" stroke="#e36846" stroke-width="3.8" />',
    '  <circle cx="124" cy="72" r="5" fill="#fae39e" stroke="#3a332c" stroke-width="3.6"/>',
    '  <!-- 台の足（又） -->',
    '  <path d="M 128 140 C 140 146 150 156 156 168 C 146 172 134 166 122 154" fill="#d4ab82" stroke="#3a332c" stroke-width="4.6"/>',
    '  <path d="M 128 176 C 140 180 152 180 162 176" fill="none" stroke="#3a332c" stroke-width="4.4" />',
    '  ' + sparkle(36, 60, 4.2),
    '  ' + sparkle(164, 44, 4.2),
    '</g>'
  ].join('');

  /* =========================================================
     過 — 金文「過」: 道を行く足（辶）と、通り過ぎる標（咼）
     ========================================================= */
  /* =========================================================
     過 — 金文「過」: 左に細い道（歩み）、中央に丸い渦（咼）、下に流れる足
     ========================================================= */
  var SUGIRU_SVG = [
    '<g stroke-linecap="round" stroke-linejoin="round">',
    '  <!-- 道: 左上の足あとから下へ流れる細い道 -->',
    '  <ellipse cx="64" cy="38" rx="6.4" ry="12" fill="#e7c98f" stroke="#3a332c" stroke-width="4.2" transform="rotate(28 64 38)"/>',
    '  <path d="M 74 82 C 62 90 60 102 69 110 C 79 120 84 136 80 150 C 78 158 82 164 88 170" fill="none" stroke="#3a332c" stroke-width="13"/>',
    '  <path d="M 74 82 C 62 90 60 102 69 110 C 79 120 84 136 80 150 C 78 158 82 164 88 170" fill="none" stroke="#e7c98f" stroke-width="6.6"/>',
    '  <path d="M 66 98 L 72 102 M 78 132 L 84 136 M 76 154 L 82 158" fill="none" stroke="#9e6d43" stroke-width="3.6"/>',
    '  <!-- 咼: 上のふたと柱 -->',
    '  <path d="M 90 34 C 90 27 100 25 108 29 L 132 28 C 139 31 139 39 132 41 L 96 42 C 90 42 88 38 90 34 Z" fill="#cbd4db" stroke="#3a332c" stroke-width="4.6"/>',
    '  <rect x="88" y="24" width="12" height="62" rx="6" fill="#cbd4db" stroke="#3a332c" stroke-width="4.4"/>',
    '  <!-- 咼: 中央の丸い渦 -->',
    '  <circle cx="114" cy="70" r="22" fill="#fdfaf3" stroke="#3a332c" stroke-width="4.8"/>',
    '  <path d="M 114 70 C 114 64 121 62 124 68 C 128 76 122 86 113 87 C 103 88 97 79 98 69 C 99 58 110 51 121 53" fill="none" stroke="#3a332c" stroke-width="3.8"/>',
    '  <rect x="90" y="98" width="52" height="12" rx="6" fill="#cbd4db" stroke="#3a332c" stroke-width="4.6"/>',
    '  <!-- 足: 下に流れる二本のつま先と足裏 -->',
    '  <path d="M 106 112 C 102 122 100 132 100 140" fill="none" stroke="#3a332c" stroke-width="9"/>',
    '  <path d="M 106 112 C 102 122 100 132 100 140" fill="none" stroke="#f4dec2" stroke-width="4.6"/>',
    '  <path d="M 124 112 C 128 122 130 132 130 140" fill="none" stroke="#3a332c" stroke-width="9"/>',
    '  <path d="M 124 112 C 128 122 130 132 130 140" fill="none" stroke="#f4dec2" stroke-width="4.6"/>',
    '  <path d="M 88 150 C 102 146 120 150 132 158 C 140 163 144 168 145 173 C 130 176 106 172 92 164 C 85 160 84 154 88 150 Z" fill="#f4dec2" stroke="#3a332c" stroke-width="4.6"/>',
    '  <path d="M 100 158 C 112 162 126 166 138 170" fill="none" stroke="#d4ab82" stroke-width="3.6"/>',
    '</g>'
  ].join('');

  /* =========================================================
     快 — 部品古文字（忄＋夬）: 左にこころ、右に手からはじける水しぶき
     ========================================================= */
  var KOKOCHI_SVG = [
    '<g stroke-linecap="round" stroke-linejoin="round">',
    '  <!-- 忄: 左の小さなこころ -->',
    '  <path d="M 40 96 C 34 84 22 88 24 100 C 26 112 40 122 42 132 C 46 120 58 110 58 98 C 58 86 46 84 40 96 Z" fill="#e88c8c" stroke="#3a332c" stroke-width="4.4"/>',
    '  <path d="M 32 100 C 30 104 32 110 36 114" fill="none" stroke="#fad0d0" stroke-width="3.8" />',
    '  <!-- 夬: 手から高くはじける水 -->',
    '  <path d="M 96 176 C 88 168 86 156 92 146 C 100 140 112 140 118 148 C 124 134 120 118 110 106 C 102 96 100 82 106 70 C 112 76 118 82 120 92 C 130 82 134 66 128 52 C 140 58 148 72 146 88 C 144 104 138 116 138 128 C 148 132 156 142 154 154 C 142 150 132 150 124 158 C 120 170 110 180 96 176 Z" fill="#9fc3e0" stroke="#3a332c" stroke-width="4.8"/>',
    '  <path d="M 118 92 C 122 104 122 116 116 128 M 138 74 C 140 90 136 104 130 114" fill="none" stroke="#5fa8cc" stroke-width="3.8" />',
    '  <!-- 手と腕 -->',
    '  <path d="M 78 186 C 84 170 92 158 104 152 C 118 148 128 156 124 170 C 118 180 104 184 96 186 Z" fill="#f4dec2" stroke="#3a332c" stroke-width="4.6"/>',
    '  <path d="M 100 162 C 96 154 98 146 104 140 M 110 160 C 108 152 110 144 116 140" fill="none" stroke="#3a332c" stroke-width="4" />',
    '  <!-- はじけるしずく -->',
    '  <path d="M 72 70 C 80 76 82 88 74 96 C 66 90 66 78 72 70 Z" fill="#bce2f2" stroke="#3a332c" stroke-width="4"/>',
    '  <path d="M 154 100 C 162 104 164 114 158 122 C 150 118 148 108 154 100 Z" fill="#9fc3e0" stroke="#3a332c" stroke-width="4"/>',
    '  <circle cx="92" cy="54" r="5" fill="#bce2f2" stroke="#3a332c" stroke-width="3.6"/>',
    '  ' + sparkle(52, 56, 4.2),
    '  ' + sparkle(164, 64, 4.2),
    '</g>'
  ].join('');

  /* =========================================================
     解 — 甲骨文「解」: 牛の角を刀で切り分ける
     ========================================================= */
  var TOKU_SVG = [
    '<g stroke-linecap="round" stroke-linejoin="round">',
    '  <!-- 牛の角 -->',
    '  <path d="M 74 96 C 58 78 50 56 60 32 C 68 50 78 64 92 76 C 84 84 78 90 74 96 Z" fill="#f4dec2" stroke="#3a332c" stroke-width="4.8"/>',
    '  <path d="M 126 96 C 142 78 150 56 140 32 C 132 50 122 64 108 76 C 116 84 122 90 126 96 Z" fill="#f4dec2" stroke="#3a332c" stroke-width="4.8"/>',
    '  <!-- 牛の頭 -->',
    '  <path d="M 100 84 C 124 84 142 100 146 122 C 150 144 138 164 118 172 C 110 176 90 176 82 172 C 62 164 50 144 54 122 C 58 100 76 84 100 84 Z" fill="#e7c98f" stroke="#3a332c" stroke-width="4.8"/>',
    '  <path d="M 62 104 C 52 96 42 94 34 98 C 42 106 54 112 64 114 Z" fill="#e7c98f" stroke="#3a332c" stroke-width="4.4"/>',
    '  <path d="M 138 104 C 148 96 158 94 166 98 C 158 106 146 112 136 114 Z" fill="#e7c98f" stroke="#3a332c" stroke-width="4.4"/>',
    '  <circle cx="80" cy="122" r="4" fill="#3a332c"/>',
    '  <circle cx="120" cy="122" r="4" fill="#3a332c"/>',
    '  <ellipse cx="100" cy="154" rx="22" ry="14" fill="#f8b195" stroke="#3a332c" stroke-width="4.4"/>',
    '  <circle cx="92" cy="154" r="3.6" fill="#3a332c"/>',
    '  <circle cx="108" cy="154" r="3.6" fill="#3a332c"/>',
    '  <!-- 刀: 角を切り分ける刃物 -->',
    '  <g transform="rotate(28 112 90)">',
    '    <path d="M 102 56 L 126 62 C 130 78 128 96 118 108 L 102 106 Z" fill="#cbd4db" stroke="#3a332c" stroke-width="4.6"/>',
    '    <path d="M 104 60 L 110 104" fill="none" stroke="#fdfaf3" stroke-width="3.6" />',
    '    <rect x="101" y="106" width="18" height="30" rx="7" fill="#9e6d43" stroke="#3a332c" stroke-width="4.4"/>',
    '  </g>',
    '  <path d="M 130 64 C 138 70 142 80 140 90 M 134 54 C 144 60 148 70 148 82" fill="none" stroke="#fae39e" stroke-width="4" />',
    '  ' + sparkle(42, 150, 4.2),
    '  ' + sparkle(160, 148, 4.2),
    '</g>'
  ].join('');

  /* =========================================================
     格 — 甲骨文「格」: 枝を広げた木（木）と、幹の四角い穴（各の口）
     ========================================================= */
  var KAKU_SVG = [
    '<g stroke-linecap="round" stroke-linejoin="round">',
    '  <!-- 木: 枝と根を広げた大木 -->',
    '  <path d="M 100 182 C 98 152 98 122 100 92 C 102 72 104 54 108 36" fill="none" stroke="#3a332c" stroke-width="15"/>',
    '  <path d="M 100 182 C 98 152 98 122 100 92 C 102 72 104 54 108 36" fill="none" stroke="#9e6d43" stroke-width="8.6"/>',
    '  <path d="M 100 104 C 82 88 68 74 56 58" fill="none" stroke="#3a332c" stroke-width="13"/>',
    '  <path d="M 100 104 C 82 88 68 74 56 58" fill="none" stroke="#9e6d43" stroke-width="7"/>',
    '  <path d="M 102 100 C 120 84 134 70 146 54" fill="none" stroke="#3a332c" stroke-width="13"/>',
    '  <path d="M 102 100 C 120 84 134 70 146 54" fill="none" stroke="#9e6d43" stroke-width="7"/>',
    '  <path d="M 100 168 C 82 172 66 178 52 184 M 102 168 C 120 172 136 178 150 184" fill="none" stroke="#3a332c" stroke-width="12"/>',
    '  <path d="M 100 168 C 82 172 66 178 52 184 M 102 168 C 120 172 136 178 150 184" fill="none" stroke="#9e6d43" stroke-width="6.6"/>',
    '  <!-- 葉の茂み -->',
    '  <path d="M 46 56 C 36 44 38 28 52 22 C 58 32 58 44 54 54 C 64 46 78 44 88 50 C 78 60 64 66 52 66 Z" fill="#68a365" stroke="#3a332c" stroke-width="4.6"/>',
    '  <path d="M 154 52 C 164 40 162 24 148 18 C 142 28 142 40 146 50 C 136 42 122 40 112 46 C 122 56 136 62 148 62 Z" fill="#8fbf6a" stroke="#3a332c" stroke-width="4.6"/>',
    '  <path d="M 100 36 C 88 30 84 18 94 10 C 102 16 108 16 116 10 C 126 18 122 30 110 36 Z" fill="#68a365" stroke="#3a332c" stroke-width="4.6"/>',
    '  <!-- 各の口: 幹に開いた四角い穴 -->',
    '  <rect x="78" y="106" width="44" height="48" rx="10" fill="#fae39e" stroke="#3a332c" stroke-width="4.8"/>',
    '  <rect x="89" y="117" width="22" height="26" rx="6" fill="#fff6e8" stroke="#3a332c" stroke-width="4.2"/>',
    '  <path d="M 82 110 C 90 116 110 116 118 110" fill="none" stroke="#b58524" stroke-width="3.6" />',
    '  ' + sparkle(38, 102, 4.2),
    '  ' + sparkle(162, 130, 4.2),
    '</g>'
  ].join('');

  /* =========================================================
     確 — 部品古文字（石＋隺）: 左に岩の下の石、右に高く立つ塔と鶴
     ========================================================= */
  var TASHIKA_SVG = [
    '<g stroke-linecap="round" stroke-linejoin="round">',
    '  <!-- 石: 左の崖と石 -->',
    '  <path d="M 22 78 C 36 66 56 64 72 74 C 68 84 58 90 46 88 C 38 94 28 94 22 88 Z" fill="#8e9aa3" stroke="#3a332c" stroke-width="4.6"/>',
    '  <path d="M 28 96 C 40 88 58 90 68 100 C 72 116 66 134 54 144 C 40 140 30 128 28 112 Z" fill="#cbd4db" stroke="#3a332c" stroke-width="4.8"/>',
    '  <path d="M 38 102 C 48 98 58 102 62 110" fill="none" stroke="#fdfaf3" stroke-width="3.8" />',
    '  <path d="M 24 148 C 36 144 52 146 64 154 C 56 162 38 162 26 156 Z" fill="#8e9aa3" stroke="#3a332c" stroke-width="4.4"/>',
    '  <!-- 隺: 右の高い塔（屋根と段） -->',
    '  <path d="M 96 52 C 104 40 116 36 126 36 C 136 36 148 40 156 52 C 142 48 110 48 96 52 Z" fill="#9e6d43" stroke="#3a332c" stroke-width="4.8"/>',
    '  <path d="M 108 56 L 144 56 L 140 166 L 112 166 Z" fill="#fae39e" stroke="#3a332c" stroke-width="4.8"/>',
    '  <path d="M 112 78 L 140 78 M 112 98 L 140 98 M 112 118 L 140 118 M 112 138 L 140 138" fill="none" stroke="#e8b84b" stroke-width="4.2" />',
    '  <path d="M 112 166 L 104 182 M 140 166 L 148 182" fill="none" stroke="#3a332c" stroke-width="10"/>',
    '  <path d="M 112 166 L 104 182 M 140 166 L 148 182" fill="none" stroke="#9e6d43" stroke-width="5.4"/>',
    '  <!-- 高く飛ぶ鶴 -->',
    '  <path d="M 116 34 C 108 24 112 12 124 10 C 132 10 138 16 138 24 C 138 32 132 40 124 42 Z" fill="#fdfaf3" stroke="#3a332c" stroke-width="4.6"/>',
    '  <path d="M 130 14 C 134 10 140 10 142 14 C 140 18 136 20 132 20 Z" fill="#e36846" stroke="#3a332c" stroke-width="3.6"/>',
    '  <path d="M 138 20 L 154 24 L 138 28 Z" fill="#e8b84b" stroke="#3a332c" stroke-width="3.6"/>',
    '  <circle cx="130" cy="18" r="2.2" fill="#3a332c"/>',
    '  <path d="M 108 24 C 98 22 92 26 90 34 C 98 34 106 32 112 28 Z" fill="#fdfaf3" stroke="#3a332c" stroke-width="4"/>',
    '  <path d="M 118 42 C 116 52 116 58 120 64 M 130 42 C 132 52 132 58 128 64" fill="none" stroke="#3a332c" stroke-width="4" />',
    '  ' + sparkle(74, 44, 4.2),
    '  ' + sparkle(162, 110, 4.2),
    '</g>'
  ].join('');

  /* =========================================================
     刊 — 部品古文字（干＋刂）: 木の台（干）を小刀（刂）で削る
     ========================================================= */
  var KEZURU_SVG = [
    '<g stroke-linecap="round" stroke-linejoin="round">',
    '  <!-- 干: 二股に分かれた木の柱 -->',
    '  <path d="M 68 180 C 66 152 66 122 68 92 C 58 76 50 60 44 42 C 56 48 68 62 76 78 C 82 62 92 48 102 40 C 98 60 90 78 82 94 C 82 122 80 152 78 180 Z" fill="#9e6d43" stroke="#3a332c" stroke-width="4.8"/>',
    '  <path d="M 68 112 C 58 106 48 104 38 106 C 46 118 56 124 68 124 Z" fill="#d4ab82" stroke="#3a332c" stroke-width="4.4"/>',
    '  <path d="M 74 112 C 82 108 90 108 96 112 M 72 128 C 60 134 54 142 50 152" fill="none" stroke="#d4ab82" stroke-width="4" />',
    '  <path d="M 60 164 C 66 172 78 172 84 164" fill="none" stroke="#d4ab82" stroke-width="3.8" />',
    '  <!-- 刂: 右の小さな削り刀 -->',
    '  <path d="M 138 66 C 148 72 154 86 152 102 C 150 116 144 128 138 138 C 132 128 130 112 132 96 C 134 84 136 74 138 66 Z" fill="#cbd4db" stroke="#3a332c" stroke-width="4.6"/>',
    '  <path d="M 142 76 C 146 88 146 102 142 114" fill="none" stroke="#fdfaf3" stroke-width="3.6" />',
    '  <rect x="128" y="136" width="20" height="30" rx="8" fill="#9e6d43" stroke="#3a332c" stroke-width="4.4"/>',
    '  <path d="M 140 144 L 136 158" fill="none" stroke="#d4ab82" stroke-width="3.6" />',
    '  <!-- 削りくず -->',
    '  <path d="M 102 92 C 112 88 122 90 126 98 C 118 102 108 100 102 92 Z" fill="#fae39e" stroke="#3a332c" stroke-width="3.8"/>',
    '  <path d="M 100 118 C 108 124 112 132 108 140 C 100 136 96 128 100 118 Z" fill="#fae39e" stroke="#3a332c" stroke-width="3.8"/>',
    '  <path d="M 84 146 C 92 148 98 154 98 162 C 90 162 84 156 84 146 Z" fill="#fae39e" stroke="#3a332c" stroke-width="3.8"/>',
    '  ' + sparkle(110, 42, 4.2),
    '  ' + sparkle(162, 48, 4.2),
    '</g>'
  ].join('');

    /* =========================================================
     往 — 甲骨文「往」: 上へ踏み出す足（止）と下の土台（王）。彳はまだ無い
     ========================================================= */
  var NOBORU_SVG = [
    '<g stroke-linecap="round" stroke-linejoin="round">',
    '  <!-- 足: 三本の足指 -->',
    '  <path d="M 94 68 C 87 57 85 39 88 27 C 90 21 98 23 99 31 C 100 43 99 57 102 68 Z" fill="#f4dec2" stroke="#3a332c" stroke-width="4.6"/>',
    '  <path d="M 102 72 C 103 59 108 46 112 40 C 115 36 121 40 120 47 C 117 56 113 65 112 76 Z" fill="#f4dec2" stroke="#3a332c" stroke-width="4.6"/>',
    '  <path d="M 112 80 C 117 71 122 62 126 57 C 129 53 133 58 131 65 C 128 74 123 83 119 90 Z" fill="#f4dec2" stroke="#3a332c" stroke-width="4.6"/>',
    '  <!-- 足の甲（まるい顔） -->',
    '  <path d="M 91 64 C 99 56 113 58 120 69 C 126 79 121 91 109 93 C 97 95 89 84 91 64 Z" fill="#f4dec2" stroke="#3a332c" stroke-width="4.6"/>',
    '  <circle cx="101" cy="74" r="3.2" fill="#3a332c"/>',
    '  <circle cx="114" cy="76" r="3.2" fill="#3a332c"/>',
    '  <path d="M 103 84 C 107 88 112 88 116 84" fill="none" stroke="#3a332c" stroke-width="3.4"/>',
    '  <circle cx="96" cy="82" r="3" fill="#e88c8c"/>',
    '  <circle cx="119" cy="84" r="3" fill="#e88c8c"/>',
    '  <!-- 踏み板 -->',
    '  <rect x="70" y="94" width="61" height="11" rx="5.5" fill="#e7c98f" stroke="#3a332c" stroke-width="4.6"/>',
    '  <path d="M 80 99.5 L 121 99.5" fill="none" stroke="#c9915a" stroke-width="3.4"/>',
    '  <!-- 脚: ふんばる二本の脚 -->',
    '  <path d="M 92 105 L 107 105 C 107 118 106 130 104 138 C 108 146 111 153 112 160 L 102 160 C 99 152 96 145 94 138 C 92 146 90 153 88 160 L 78 160 C 80 150 86 142 90 136 C 91 126 92 116 92 105 Z" fill="#5fa8cc" stroke="#3a332c" stroke-width="4.4"/>',
    '  <!-- 土台（王） -->',
    '  <rect x="69" y="158" width="62" height="17" rx="7" fill="#c9915a" stroke="#3a332c" stroke-width="4.6"/>',
    '  <path d="M 80 166.5 L 120 166.5" fill="none" stroke="#e7c98f" stroke-width="3.8"/>',
    '</g>'
  ].join('');

  window.APP17_V2_ITEMS.push(
    /* 圧（会意: 厂＋土・部品合成） */
    {
      char: '圧',
      mode: 'ideograph',
      components: [
        { glyph: '厂', label: 'がけ（厂）' },
        { glyph: '土', label: 'つち（土）' }
      ],
      illustrationParts: [
        { part: '厂', box: { x: 8, y: 8, w: 186, h: 182 }, preserveAspectRatio: 'none' },
        { part: '土', box: { x: 54, y: 76, w: 100, h: 104 }, preserveAspectRatio: 'none' }
      ]
    },
    /* 囲（形声: 囗＋韋） */
    {
      char: '囲',
      mode: 'phono',
      components: [
        { glyph: '囗', label: 'かこむ（囗）' },
        { glyph: '韋', label: 'イ（音）' }
      ],
      illustrationSvg: KAKOMU_SVG
    },
    /* 移（形声: 禾＋多） */
    {
      char: '移',
      mode: 'phono',
      components: [
        { glyph: '禾', label: 'のぎへん（禾）' },
        { glyph: '多', label: 'イ（音）' }
      ],
      illustrationSvg: UTSURU_SVG
    },
    /* 因（会意: 囗＋大） */
    {
      char: '因',
      mode: 'ideograph',
      components: [
        { glyph: '囗', label: '敷物（囗）' },
        { glyph: '大', label: '人（大）' }
      ],
      illustrationSvg: '<g data-origin-fit="1" transform="translate(9.7583 -15.9303) scale(0.9022 1.0646)">' + YORU_SVG + '</g>'},
    /* 永（象形） */
    {
      char: '永',
      mode: 'pictograph',
      illustrationSvg: '<g data-origin-fit="1" transform="translate(11.3959 -6.242) scale(0.8757 1.0333)">' + NAGAI_SVG + '</g>'},
    /* 営（形声: 呂＋𤇾） */
    {
      char: '営',
      mode: 'phono',
      components: [
        { glyph: '呂', label: 'たてもの（呂）' },
        { glyph: '𤇾', label: 'エイ（音）' }
      ],
      illustrationSvg: ITONAMU_SVG
    },
    /* 衛（形声: 行＋韋） */
    {
      char: '衛',
      mode: 'phono',
      components: [
        { glyph: '行', label: 'みち（行）' },
        { glyph: '韋', label: 'エイ（音）' }
      ],
      illustrationSvg: MAMORU_SVG
    },
    /* 易（象形） */
    {
      char: '易',
      mode: 'pictograph',
      illustrationSvg: YASURAKA_SVG
    },
    /* 益（会意: 皿＋水） */
    {
      char: '益',
      mode: 'ideograph',
      components: [
        { glyph: '皿', label: 'うつわ（皿）' },
        { glyph: '水', label: 'みず（水）' }
      ],
      illustrationSvg: MASU_SVG
    },
    /* 液（形声: 氵＋夜・部品合成） */
    {
      char: '液',
      mode: 'phono',
      components: [
        { glyph: '氵', label: 'さんずい（氵）' },
        { glyph: '夜', label: 'エキ（音）' }
      ],
      illustrationParts: [
        { part: '氵', box: { x: 10, y: 36, w: 54, h: 150 }, preserveAspectRatio: 'none' },
        { part: '夜', box: { x: 54, y: 20, w: 126, h: 166 }, preserveAspectRatio: 'none' }
      ]
    },
    /* 演（形声: 氵＋寅） */
    {
      char: '演',
      mode: 'phono',
      components: [
        { glyph: '氵', label: 'さんずい（氵）' },
        { glyph: '寅', label: 'エン（音）' }
      ],
      illustrationSvg: ENJIRU_SVG
    },
    /* 応（形声: 心＋䧹・部品合成） */
    {
      char: '応', originFit: 1,
      mode: 'phono',
      components: [
        { glyph: '心', label: 'こころ（心）' },
        { glyph: '䧹', label: 'オウ（音）' }
      ],
      illustrationParts: [
        { part: '广', box: { x: -36.7, y: -8.2, w: 272.5, h: 228.4 }, preserveAspectRatio: 'none' },
        { part: '心', box: { x: 27.1, y: 65.5, w: 162.3, h: 137.6 }, preserveAspectRatio: 'none' }
      ]
    },
    /* 往（形声: 彳＋主・部品合成） */
    {
      char: '往',
      mode: 'phono',
      components: [
        { glyph: '彳', label: 'ぎょうにんべん（彳）' },
        { glyph: '主', label: 'オウ（音）' }
      ],
      illustrationSvg: NOBORU_SVG
    },
    /* 桜（形声: 木＋嬰・部品合成） */
    {
      char: '桜',
      mode: 'phono',
      components: [
        { glyph: '木', label: 'きへん（木）' },
        { glyph: '嬰', label: 'エイ（音）' }
      ],
      illustrationParts: [
        { part: '木', box: { x: 6, y: 16, w: 66, h: 168 }, preserveAspectRatio: 'none' },
        { part: '小', box: { x: 76, y: 4, w: 114, h: 68 }, preserveAspectRatio: 'none' },
        { part: '女', box: { x: 72, y: 76, w: 118, h: 116 }, preserveAspectRatio: 'none' }
      ]
    },
    /* 可（象形） */
    {
      char: '可',
      mode: 'pictograph',
      illustrationSvg: KANAU_SVG
    },
    /* 仮（形声: 亻＋叚） */
    {
      char: '仮',
      mode: 'phono',
      components: [
        { glyph: '亻', label: 'にんべん（亻）' },
        { glyph: '叚', label: 'カ（音）' }
      ],
      illustrationSvg: KARI_SVG
    },
    /* 価（形声: 亻＋賈・部品合成） */
    {
      char: '価',
      mode: 'phono',
      components: [
        { glyph: '亻', label: 'にんべん（亻）' },
        { glyph: '賈', label: 'カ（音）' }
      ],
      illustrationParts: [
        { part: '亻', box: { x: 6, y: 16, w: 48, h: 168 }, preserveAspectRatio: 'none' },
        { part: '西', box: { x: 58, y: 10, w: 132, h: 180 }, preserveAspectRatio: 'none' }
      ]
    },
    /* 河（形声: 氵＋可・部品合成） */
    {
      char: '河',
      mode: 'phono',
      components: [
        { glyph: '氵', label: 'さんずい（氵）' },
        { glyph: '可', label: 'カ（音）' }
      ],
      illustrationParts: [
        { part: '氵', box: { x: 14, y: 48, w: 50, h: 132 }, preserveAspectRatio: 'none' },
        { part: '可', box: { x: 60, y: 22, w: 116, h: 162 }, preserveAspectRatio: 'none' }
      ]
    },
    /* 過（形声: 辶＋咼） */
    {
      char: '過',
      mode: 'phono',
      components: [
        { glyph: '辶', label: 'しんにょう（辶）' },
        { glyph: '咼', label: 'カ（音）' }
      ],
      illustrationSvg: SUGIRU_SVG
    },
    /* 快（形声: 忄＋夬） */
    {
      char: '快',
      mode: 'phono',
      components: [
        { glyph: '忄', label: 'りっしんべん（忄）' },
        { glyph: '夬', label: 'カイ（音）' }
      ],
      illustrationSvg: KOKOCHI_SVG
    },
    /* 解（会意: 角＋牛＋刀） */
    {
      char: '解',
      mode: 'ideograph',
      components: [
        { glyph: '角', label: 'つの（角）' },
        { glyph: '牛', label: 'うし（牛）' },
        { glyph: '刀', label: 'かたな（刀）' }
      ],
      illustrationSvg: TOKU_SVG
    },
    /* 格（形声: 木＋各） */
    {
      char: '格',
      mode: 'phono',
      components: [
        { glyph: '木', label: 'きへん（木）' },
        { glyph: '各', label: 'カク（音）' }
      ],
      illustrationSvg: KAKU_SVG
    },
    /* 確（形声: 石＋隺） */
    {
      char: '確',
      mode: 'phono',
      components: [
        { glyph: '石', label: 'いしへん（石）' },
        { glyph: '隺', label: 'カク（音）' }
      ],
      illustrationSvg: TASHIKA_SVG
    },
    /* 額（形声: 頁＋客・部品合成） */
    {
      char: '額',
      mode: 'phono',
      components: [
        { glyph: '頁', label: 'おおがい（頁）' },
        { glyph: '客', label: 'ガク（音）' }
      ],
      illustrationParts: [
        { part: '客', box: { x: 12, y: 22, w: 94, h: 162 }, preserveAspectRatio: 'none' },
        { part: '頁', box: { x: 92, y: 20, w: 98, h: 164 }, preserveAspectRatio: 'none' }
      ]
    },
    /* 刊（形声: 刀＋干） */
    {
      char: '刊',
      mode: 'phono',
      components: [
        { glyph: '刀', label: 'かたな（刀）' },
        { glyph: '干', label: 'カン（音）' }
      ],
      illustrationSvg: KEZURU_SVG
    }
  );

})();
