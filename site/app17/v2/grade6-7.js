/* app17 v2 小6 人・からだ・言葉・くらし（バッチ 6-7: 24字）
 * 収録字: 認 納 脳 派 拝 背 肺 俳 班 晩 否 批 秘 俵 腹 奮 並 陛 閉 片 補 暮 宝 訪
 * 形声: 認・納・脳・派・背・肺・俳・晩・否・批・秘・俵・腹・陛・補・暮・訪（17字）
 * 会意: 拝・班・奮・並・閉・宝（6字）
 * 象形: 片（1字）
 * 各字の最古古文字（甲骨文・金文・小篆・部品古文字）の姿勢・重心・シルエットに一致させた
 * 図鑑トーンSVG。統一パレット（和紙 / 水 / 葉 / 木・土 / 太陽 / 金 / 肌 / 岩 / 藍 / 桃）＋墨線 #3a332c。
 * 納（糸＋内）・閉（門＋才）は既存の小1〜小3単体字で綺麗に合成（illustrationParts、古文字 composite box に一致）。
 * それ以外は専用1枚絵（illustrationSvg）で描く。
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
     認 — 小篆「認」: 左にことばの札（言）、右に刃と心（忍）
     ========================================================= */
  var MITOMERU_SVG = [
    '<g stroke-linecap="round" stroke-linejoin="round">',
    '  <!-- 言: ことばの札 -->',
    '  <rect x="18" y="34" width="48" height="13" rx="6.5" fill="#4d7ea8" stroke="#3a332c" stroke-width="4.6"/>',
    '  <rect x="34" y="44" width="14" height="50" rx="7" fill="#4d7ea8" stroke="#3a332c" stroke-width="4.6"/>',
    '  <rect x="24" y="54" width="40" height="11" rx="5.5" fill="#4d7ea8" stroke="#3a332c" stroke-width="4.6"/>',
    '  <rect x="26" y="70" width="36" height="11" rx="5.5" fill="#4d7ea8" stroke="#3a332c" stroke-width="4.6"/>',
    '  <rect x="16" y="92" width="52" height="58" rx="13" fill="#4d7ea8" stroke="#3a332c" stroke-width="4.8"/>',
    '  <rect x="24" y="100" width="36" height="42" rx="9" fill="#fdfaf3" stroke="#3a332c" stroke-width="3.8"/>',
    '  <path d="M 31 112 L 52 112 M 31 124 L 46 124" fill="none" stroke="#2d5478" stroke-width="3.8"/>',
    '  <path d="M 24 40 L 58 40" fill="none" stroke="#9fc3e0" stroke-width="3.2"/>',
    '  <!-- 忍: 刃 -->',
    '  <path d="M 112 18 C 130 20 146 36 148 58 C 150 76 140 90 126 94 C 132 78 130 58 118 44 C 112 36 108 28 112 18 Z" fill="#cbd4db" stroke="#3a332c" stroke-width="4.6"/>',
    '  <path d="M 124 34 C 136 42 140 56 137 72" fill="none" stroke="#5d6870" stroke-width="3.4"/>',
    '  <rect x="96" y="14" width="22" height="14" rx="6" fill="#e8b84b" stroke="#3a332c" stroke-width="4.2"/>',
    '  <!-- 忍: 心 -->',
    '  <path d="M 122 176 C 100 160 84 142 84 124 C 84 108 98 100 110 108 C 116 112 120 118 122 124 C 126 116 132 110 140 108 C 154 106 162 118 160 132 C 158 150 142 164 122 176 Z" fill="#e88c8c" stroke="#3a332c" stroke-width="4.8"/>',
    '  <path d="M 104 118 C 98 122 96 132 100 140" fill="none" stroke="#fad0d0" stroke-width="4"/>',
    '  <circle cx="78" cy="112" r="7" fill="#e88c8c" stroke="#3a332c" stroke-width="4"/>',
    '  <circle cx="168" cy="118" r="7" fill="#e88c8c" stroke="#3a332c" stroke-width="4"/>',
    '  ' + sparkle(82, 40, 4.4),
    '  ' + sparkle(172, 168, 3.8),
    '</g>'
  ].join('');

  /* =========================================================
     脳 — 小篆「脳」: 左に肉のつき（月）、右にしずくとうけ皿（甾）
     ========================================================= */
  var NOU_SVG = [
    '<g stroke-linecap="round" stroke-linejoin="round">',
    '  <!-- 月: 肉のつき -->',
    '  <path d="M 48 30 C 26 54 18 92 20 130 C 22 158 34 174 52 180 C 40 156 34 128 34 100 C 34 74 40 50 54 34 Z" fill="#e88c8c" stroke="#3a332c" stroke-width="4.8"/>',
    '  <path d="M 40 56 C 30 80 28 112 32 140" fill="none" stroke="#fad0d0" stroke-width="4"/>',
    '  <!-- 甾: 三つのしずく -->',
    '  <path d="M 122 8 C 132 22 132 38 122 46 C 112 38 112 22 122 8 Z" fill="#4d7ea8" stroke="#3a332c" stroke-width="4.4"/>',
    '  <path d="M 166 26 C 174 38 174 52 166 60 C 156 52 156 38 166 26 Z" fill="#4d7ea8" stroke="#3a332c" stroke-width="4.4"/>',
    '  <path d="M 80 28 C 88 40 88 54 80 64 C 70 54 70 40 80 28 Z" fill="#4d7ea8" stroke="#3a332c" stroke-width="4.4"/>',
    '  <!-- 甾: あみ目のあるうけ皿 -->',
    '  <path d="M 78 94 C 72 96 72 106 74 114 L 82 164 C 84 178 96 186 110 186 L 138 186 C 152 186 164 178 166 164 L 172 114 C 174 106 174 96 168 94 C 162 92 156 98 154 102 L 150 156 C 148 166 142 172 132 172 L 114 172 C 104 172 98 166 96 156 L 92 102 C 90 98 84 92 78 94 Z" fill="#4d7ea8" stroke="#3a332c" stroke-width="4.8"/>',
    '  <path d="M 104 108 L 146 160 M 146 108 L 104 160" fill="none" stroke="#fdfaf3" stroke-width="7"/>',
    '  <path d="M 104 108 L 146 160 M 146 108 L 104 160" fill="none" stroke="#4d7ea8" stroke-width="3.4"/>',
    '  <path d="M 126 14 C 129 20 129 28 126 34" fill="none" stroke="#9fc3e0" stroke-width="2.8"/>',
    '  ' + sparkle(172, 78, 4.0),
    '  ' + sparkle(60, 82, 3.6),
    '</g>'
  ].join('');

  /* =========================================================
     派 — 小篆「派」: 左に三すじの流れ（氵）、右に分かれて流れる川（𠂢）
     ========================================================= */
  var HA_SVG = [
    '<g stroke-linecap="round" stroke-linejoin="round">',
    '  <!-- 氵: 三すじの流れ -->',
    '  <path d="M 30 46 C 42 70 20 94 30 118 C 40 142 22 160 28 176" fill="none" stroke="#3a332c" stroke-width="15"/>',
    '  <path d="M 30 46 C 42 70 20 94 30 118 C 40 142 22 160 28 176" fill="none" stroke="#5fa8cc" stroke-width="9"/>',
    '  <path d="M 48 36 C 58 62 38 86 48 110 C 58 134 42 156 48 172" fill="none" stroke="#3a332c" stroke-width="15"/>',
    '  <path d="M 48 36 C 58 62 38 86 48 110 C 58 134 42 156 48 172" fill="none" stroke="#5fa8cc" stroke-width="9"/>',
    '  <path d="M 66 50 C 74 72 58 94 66 116 C 74 138 62 156 68 170" fill="none" stroke="#3a332c" stroke-width="15"/>',
    '  <path d="M 66 50 C 74 72 58 94 66 116 C 74 138 62 156 68 170" fill="none" stroke="#5fa8cc" stroke-width="9"/>',
    '  <path d="M 26 58 C 34 74 22 92 28 106 M 46 48 C 54 66 42 84 46 100 M 64 62 C 70 78 60 94 64 108" fill="none" stroke="#bce2f2" stroke-width="3"/>',
    '  <!-- 𠂢: 二手に分かれる川 -->',
    '  <path d="M 92 18 C 88 40 100 54 118 66 L 128 78 C 106 72 84 54 80 30 Z" fill="#5fa8cc" stroke="#3a332c" stroke-width="4.6"/>',
    '  <path d="M 152 16 C 162 34 156 54 138 72 L 148 82 C 170 62 176 38 168 18 Z" fill="#5fa8cc" stroke="#3a332c" stroke-width="4.6"/>',
    '  <path d="M 110 62 C 102 86 118 104 118 126 C 118 144 106 160 96 176 C 104 180 116 180 126 172 C 138 160 144 140 140 120 C 136 98 128 82 138 62 Z" fill="#5fa8cc" stroke="#3a332c" stroke-width="4.8"/>',
    '  <path d="M 122 86 C 126 104 124 126 116 144 C 112 156 106 164 100 170" fill="none" stroke="#bce2f2" stroke-width="3.6"/>',
    '  <path d="M 104 74 C 108 82 112 92 114 102" fill="none" stroke="#bce2f2" stroke-width="3"/>',
    '  ' + sparkle(96, 44, 4.0),
    '  ' + sparkle(170, 44, 3.6),
    '  ' + sparkle(76, 182, 3.2),
    '</g>'
  ].join('');

  /* =========================================================
     拝 — 金文「拜」: 重ね合わせた二つの手（扌＋手）
     ========================================================= */
  var OGAMU_SVG = [
    '<g stroke-linecap="round" stroke-linejoin="round">',
    '  <!-- 左手（少しひくい） -->',
    '  <rect x="47" y="46" width="13" height="56" rx="6.5" fill="#f4dec2" stroke="#3a332c" stroke-width="4.4"/>',
    '  <rect x="61" y="36" width="13" height="66" rx="6.5" fill="#f4dec2" stroke="#3a332c" stroke-width="4.4"/>',
    '  <rect x="75" y="40" width="13" height="62" rx="6.5" fill="#f4dec2" stroke="#3a332c" stroke-width="4.4"/>',
    '  <rect x="89" y="56" width="12" height="46" rx="6" fill="#f4dec2" stroke="#3a332c" stroke-width="4.4"/>',
    '  <rect x="46" y="88" width="48" height="74" rx="20" fill="#f4dec2" stroke="#3a332c" stroke-width="4.8"/>',
    '  <!-- 右手（少したかい） -->',
    '  <rect x="107" y="38" width="13" height="56" rx="6.5" fill="#f4dec2" stroke="#3a332c" stroke-width="4.4"/>',
    '  <rect x="121" y="28" width="13" height="66" rx="6.5" fill="#f4dec2" stroke="#3a332c" stroke-width="4.4"/>',
    '  <rect x="135" y="32" width="13" height="62" rx="6.5" fill="#f4dec2" stroke="#3a332c" stroke-width="4.4"/>',
    '  <rect x="149" y="48" width="12" height="46" rx="6" fill="#f4dec2" stroke="#3a332c" stroke-width="4.4"/>',
    '  <rect x="106" y="80" width="48" height="78" rx="20" fill="#f4dec2" stroke="#3a332c" stroke-width="4.8"/>',
    '  <!-- 重ねた親指 -->',
    '  <rect x="80" y="98" width="46" height="13" rx="6.5" fill="#f4dec2" stroke="#3a332c" stroke-width="4.4"/>',
    '  <!-- そで -->',
    '  <path d="M 47 156 L 93 156 L 90 186 C 76 190 62 190 50 186 Z" fill="#4d7ea8" stroke="#3a332c" stroke-width="4.6"/>',
    '  <path d="M 107 154 L 153 154 L 150 186 C 136 190 122 190 110 186 Z" fill="#4d7ea8" stroke="#3a332c" stroke-width="4.6"/>',
    '  <path d="M 54 164 L 88 164 M 114 162 L 148 162" fill="none" stroke="#9fc3e0" stroke-width="3.4"/>',
    '  <!-- 手のひらのしわ -->',
    '  <path d="M 58 110 C 64 120 66 132 64 144 M 132 104 C 138 114 140 126 138 138" fill="none" stroke="#d4ab82" stroke-width="3.4"/>',
    '  ' + sparkle(74, 22, 4.2),
    '  ' + sparkle(162, 22, 4.6),
    '</g>'
  ].join('');

  /* =========================================================
     背 — 小篆「背」: 上に背を向けて立つ二人（北）、下に背中の肉（月）
     ========================================================= */
  var SE_SVG = [
    '<g stroke-linecap="round" stroke-linejoin="round">',
    '  <!-- 北: 背を向けて立つ二人 -->',
    '  <circle cx="52" cy="34" r="14" fill="#f4dec2" stroke="#3a332c" stroke-width="4.6"/>',
    '  <path d="M 38 34 C 36 22 44 14 54 14 C 63 14 68 22 66 32 C 58 26 46 26 38 34 Z" fill="#5a4636" stroke="#3a332c" stroke-width="4"/>',
    '  <path d="M 28 92 C 26 72 36 56 52 54 C 68 52 82 62 86 78 L 88 92 Z" fill="#4d7ea8" stroke="#3a332c" stroke-width="4.8"/>',
    '  <path d="M 38 68 C 44 61 54 58 64 60" fill="none" stroke="#9fc3e0" stroke-width="3.6"/>',
    '  <circle cx="148" cy="32" r="14" fill="#f4dec2" stroke="#3a332c" stroke-width="4.6"/>',
    '  <path d="M 162 32 C 164 20 156 12 146 12 C 137 12 132 20 134 30 C 142 24 154 24 162 32 Z" fill="#5a4636" stroke="#3a332c" stroke-width="4"/>',
    '  <path d="M 172 92 C 174 72 164 56 148 54 C 132 52 118 62 114 78 L 112 92 Z" fill="#68a365" stroke="#3a332c" stroke-width="4.8"/>',
    '  <path d="M 162 68 C 156 61 146 58 136 60" fill="none" stroke="#b5dcb0" stroke-width="3.6"/>',
    '  <!-- 月: 背なかの肉 -->',
    '  <path d="M 140 102 C 104 102 72 124 72 152 C 72 172 90 186 118 188 C 100 172 92 158 94 140 C 96 122 112 108 140 102 Z" fill="#e88c8c" stroke="#3a332c" stroke-width="4.8"/>',
    '  <path d="M 116 112 C 98 120 86 136 86 154 C 86 166 92 176 104 182" fill="none" stroke="#fad0d0" stroke-width="4"/>',
    '  <path d="M 136 100 L 136 108" fill="none" stroke="#3a332c" stroke-width="4.4"/>',
    '  ' + sparkle(32, 150, 3.8),
    '  ' + sparkle(174, 152, 3.8),
    '</g>'
  ].join('');

  /* =========================================================
     肺 — 小篆「肺」: 左に肉のつき（月）、右に気管とふたつの肺（巿）
     ========================================================= */
  var HAI_SVG = [
    '<g stroke-linecap="round" stroke-linejoin="round">',
    '  <!-- 月: 肉のつき -->',
    '  <path d="M 46 34 C 26 56 18 92 20 128 C 22 156 32 172 48 178 C 38 156 32 128 32 100 C 32 74 38 52 52 38 Z" fill="#e88c8c" stroke="#3a332c" stroke-width="4.8"/>',
    '  <path d="M 38 58 C 28 82 26 112 30 138" fill="none" stroke="#fad0d0" stroke-width="3.8"/>',
    '  <!-- 巿: 気管と肺 -->',
    '  <path d="M 119 28 C 110 18 100 14 90 16 L 94 30 C 102 29 108 34 113 42 Z" fill="#f4dec2" stroke="#3a332c" stroke-width="4.4"/>',
    '  <path d="M 121 28 C 128 18 138 14 148 16 L 146 30 C 138 29 132 34 125 42 Z" fill="#f4dec2" stroke="#3a332c" stroke-width="4.4"/>',
    '  <rect x="111" y="26" width="16" height="60" rx="8" fill="#f4dec2" stroke="#3a332c" stroke-width="4.4"/>',
    '  <rect x="94" y="46" width="52" height="12" rx="6" fill="#f4dec2" stroke="#3a332c" stroke-width="4.2"/>',
    '  <path d="M 114 86 C 92 80 74 94 72 118 C 70 140 78 160 92 172 C 100 178 110 174 112 164 C 110 146 106 124 110 104 Z" fill="#e88c8c" stroke="#3a332c" stroke-width="4.8"/>',
    '  <path d="M 126 86 C 148 80 166 94 168 118 C 170 140 162 160 148 172 C 140 178 130 174 128 164 C 130 146 134 124 130 104 Z" fill="#e88c8c" stroke="#3a332c" stroke-width="4.8"/>',
    '  <path d="M 102 104 C 96 120 94 140 100 156 M 138 104 C 144 120 146 140 140 156" fill="none" stroke="#fad0d0" stroke-width="3.8"/>',
    '  <path d="M 104 96 C 94 104 86 116 84 128 M 136 96 C 146 104 154 116 156 128" fill="none" stroke="#c45c5c" stroke-width="3.4"/>',
    '  ' + sparkle(160, 38, 3.8),
    '  ' + sparkle(76, 46, 3.4),
    '</g>'
  ].join('');

  /* =========================================================
     俳 — 小篆「俳」: 左に人（亻）、右に左右へ羽を広げた二枚の羽根（非）
     ========================================================= */
  var HAI2_SVG = [
    '<g stroke-linecap="round" stroke-linejoin="round">',
    '  <!-- 亻: 人 -->',
    '  <circle cx="34" cy="44" r="15" fill="#f4dec2" stroke="#3a332c" stroke-width="4.8"/>',
    '  <path d="M 22 42 C 20 28 30 20 40 22 C 46 24 48 30 46 38 C 40 32 30 32 22 42 Z" fill="#5a4636" stroke="#3a332c" stroke-width="4"/>',
    '  <path d="M 16 70 C 12 100 12 136 16 166 L 48 166 C 48 136 44 100 40 72 C 32 64 24 64 16 70 Z" fill="#4d7ea8" stroke="#3a332c" stroke-width="4.8"/>',
    '  <path d="M 30 78 C 28 100 28 124 30 148" fill="none" stroke="#9fc3e0" stroke-width="3.6"/>',
    '  <path d="M 38 86 C 50 88 58 96 62 104" fill="none" stroke="#3a332c" stroke-width="13"/>',
    '  <path d="M 38 86 C 50 88 58 96 62 104" fill="none" stroke="#4d7ea8" stroke-width="7"/>',
    '  <circle cx="64" cy="107" r="8" fill="#f4dec2" stroke="#3a332c" stroke-width="4"/>',
    '  <!-- 非: 左右の羽根 -->',
    '  <path d="M 116 26 C 110 68 104 120 100 176" fill="none" stroke="#3a332c" stroke-width="17"/>',
    '  <path d="M 116 26 C 110 68 104 120 100 176" fill="none" stroke="#68a365" stroke-width="10"/>',
    '  <path d="M 112 44 C 100 36 86 32 72 32 C 74 44 88 54 106 58 Z" fill="#68a365" stroke="#3a332c" stroke-width="4.2"/>',
    '  <path d="M 108 84 C 94 76 80 74 68 76 C 72 88 86 98 102 100 Z" fill="#68a365" stroke="#3a332c" stroke-width="4.2"/>',
    '  <path d="M 103 124 C 92 120 80 120 70 124 C 74 136 88 144 100 142 Z" fill="#b5dcb0" stroke="#3a332c" stroke-width="4.2"/>',
    '  <path d="M 130 26 C 136 68 142 120 146 176" fill="none" stroke="#3a332c" stroke-width="17"/>',
    '  <path d="M 130 26 C 136 68 142 120 146 176" fill="none" stroke="#68a365" stroke-width="10"/>',
    '  <path d="M 134 44 C 146 36 160 32 174 32 C 172 44 158 54 140 58 Z" fill="#68a365" stroke="#3a332c" stroke-width="4.2"/>',
    '  <path d="M 138 84 C 152 76 166 74 178 76 C 174 88 160 98 144 100 Z" fill="#68a365" stroke="#3a332c" stroke-width="4.2"/>',
    '  <path d="M 143 124 C 154 120 166 120 176 124 C 172 136 158 144 146 142 Z" fill="#b5dcb0" stroke="#3a332c" stroke-width="4.2"/>',
    '  <path d="M 110 62 C 104 100 100 140 98 166 M 138 62 C 144 100 148 140 150 166" fill="none" stroke="#b5dcb0" stroke-width="3"/>',
    '  ' + sparkle(86, 146, 4.0),
    '  ' + sparkle(164, 150, 3.6),
    '</g>'
  ].join('');

  /* =========================================================
     班 — 金文「班」: 二つの玉（王）をまんなかの刀（刂）で分ける
     ========================================================= */
  var HAN_SVG = [
    '<g stroke-linecap="round" stroke-linejoin="round">',
    '  <!-- 左の玉（王） -->',
    '  <rect x="42" y="34" width="18" height="136" rx="9" fill="#68a365" stroke="#3a332c" stroke-width="4.8"/>',
    '  <rect x="26" y="42" width="50" height="15" rx="7.5" fill="#68a365" stroke="#3a332c" stroke-width="4.6"/>',
    '  <rect x="20" y="88" width="62" height="15" rx="7.5" fill="#68a365" stroke="#3a332c" stroke-width="4.6"/>',
    '  <rect x="26" y="134" width="50" height="15" rx="7.5" fill="#68a365" stroke="#3a332c" stroke-width="4.6"/>',
    '  <path d="M 48 42 L 48 164" fill="none" stroke="#b5dcb0" stroke-width="3.2"/>',
    '  <path d="M 32 50 L 68 50 M 27 96 L 74 96 M 32 142 L 68 142" fill="none" stroke="#b5dcb0" stroke-width="3"/>',
    '  <!-- 右の玉（王） -->',
    '  <rect x="144" y="34" width="18" height="136" rx="9" fill="#68a365" stroke="#3a332c" stroke-width="4.8"/>',
    '  <rect x="128" y="42" width="50" height="15" rx="7.5" fill="#68a365" stroke="#3a332c" stroke-width="4.6"/>',
    '  <rect x="122" y="88" width="62" height="15" rx="7.5" fill="#68a365" stroke="#3a332c" stroke-width="4.6"/>',
    '  <rect x="128" y="134" width="50" height="15" rx="7.5" fill="#68a365" stroke="#3a332c" stroke-width="4.6"/>',
    '  <path d="M 150 42 L 150 164" fill="none" stroke="#b5dcb0" stroke-width="3.2"/>',
    '  <path d="M 134 50 L 170 50 M 129 96 L 176 96 M 134 142 L 170 142" fill="none" stroke="#b5dcb0" stroke-width="3"/>',
    '  <!-- まんなかの刀 -->',
    '  <rect x="104" y="16" width="16" height="28" rx="7" fill="#e8b84b" stroke="#3a332c" stroke-width="4.4"/>',
    '  <path d="M 106 42 C 116 50 120 70 118 96 C 116 122 110 148 96 174 C 86 176 80 168 84 160 C 98 140 104 114 102 86 C 102 66 102 52 100 44 Z" fill="#cbd4db" stroke="#3a332c" stroke-width="4.8"/>',
    '  <path d="M 110 58 C 112 84 108 114 100 140" fill="none" stroke="#5d6870" stroke-width="3.4"/>',
    '  <path d="M 110 46 L 106 64" fill="none" stroke="#fff6e8" stroke-width="3.2"/>',
    '  ' + sparkle(96, 30, 4.0),
    '  ' + sparkle(170, 172, 3.6),
    '</g>'
  ].join('');

  /* =========================================================
     晩 — 小篆「晩」: 左に夕日（日）、右にかぶとをかぶって歩く人（免）
     ========================================================= */
  var BAN_SVG = [
    '<g stroke-linecap="round" stroke-linejoin="round">',
    '  <!-- 日: 夕日 -->',
    '  <circle cx="40" cy="104" r="30" fill="#e36846" stroke="#3a332c" stroke-width="4.8"/>',
    '  <path d="M 26 92 C 30 82 40 76 52 76" fill="none" stroke="#f8b195" stroke-width="4.4"/>',
    '  <circle cx="40" cy="104" r="8" fill="#e8b84b" stroke="#3a332c" stroke-width="3.8"/>',
    '  <!-- 免: かぶとをかぶって歩く人 -->',
    '  <path d="M 96 44 C 110 22 134 16 154 24 C 142 34 134 44 130 56 C 118 54 106 50 96 44 Z" fill="#e8b84b" stroke="#3a332c" stroke-width="4.8"/>',
    '  <path d="M 106 40 C 116 28 132 24 144 26" fill="none" stroke="#fae39e" stroke-width="3.4"/>',
    '  <circle cx="128" cy="62" r="17" fill="#f4dec2" stroke="#3a332c" stroke-width="4.8"/>',
    '  <path d="M 113 60 C 114 48 124 44 134 46 C 140 48 143 54 142 60 C 134 54 122 54 113 60 Z" fill="#5a4636" stroke="#3a332c" stroke-width="3.8"/>',
    '  <circle cx="134" cy="64" r="2.6" fill="#3a332c"/>',
    '  <path d="M 116 74 C 100 92 92 114 96 136 C 100 152 108 158 118 162 L 140 156 C 130 142 126 124 130 104 C 134 90 142 82 150 76 Z" fill="#4d7ea8" stroke="#3a332c" stroke-width="4.8"/>',
    '  <path d="M 124 92 C 116 106 112 124 116 140" fill="none" stroke="#9fc3e0" stroke-width="3.6"/>',
    '  <path d="M 128 104 C 142 112 152 122 160 132" fill="none" stroke="#3a332c" stroke-width="13"/>',
    '  <path d="M 128 104 C 142 112 152 122 160 132" fill="none" stroke="#4d7ea8" stroke-width="7"/>',
    '  <circle cx="162" cy="134" r="8" fill="#f4dec2" stroke="#3a332c" stroke-width="4"/>',
    '  <path d="M 104 156 C 94 168 84 178 74 184 L 92 188 C 104 180 114 168 120 158 Z" fill="#2d5478" stroke="#3a332c" stroke-width="4.6"/>',
    '  <path d="M 132 156 C 142 168 154 178 166 184 L 154 190 C 140 184 126 172 118 160 Z" fill="#2d5478" stroke="#3a332c" stroke-width="4.6"/>',
    '  ' + sparkle(76, 32, 4.2),
    '  ' + sparkle(172, 72, 3.8),
    '</g>'
  ].join('');

  /* =========================================================
     否 — 小篆「否」: 上にことわりの木のしるし（不）、下に大きな口（口）
     ========================================================= */
  var INA_SVG = [
    '<g stroke-linecap="round" stroke-linejoin="round">',
    '  <!-- 不: ことわりを示す木のしるし -->',
    '  <rect x="46" y="28" width="108" height="17" rx="8.5" fill="#9e6d43" stroke="#3a332c" stroke-width="4.8"/>',
    '  <path d="M 78 44 C 74 62 84 78 100 82 C 118 80 130 64 124 44 L 108 44 C 110 56 106 64 100 66 C 92 64 88 56 92 44 Z" fill="#d4ab82" stroke="#3a332c" stroke-width="4.6"/>',
    '  <path d="M 56 34 L 92 34" fill="none" stroke="#e7c98f" stroke-width="3.2"/>',
    '  <!-- 口: 大きな口 -->',
    '  <rect x="52" y="92" width="96" height="80" rx="26" fill="#e88c8c" stroke="#3a332c" stroke-width="4.8"/>',
    '  <rect x="66" y="104" width="68" height="54" rx="18" fill="#5a4636" stroke="#3a332c" stroke-width="3.8"/>',
    '  <path d="M 86 104 L 86 116 M 114 104 L 114 116" fill="none" stroke="#fdfaf3" stroke-width="7"/>',
    '  <path d="M 82 152 C 90 138 110 138 118 152 C 108 160 92 160 82 152 Z" fill="#f4a6b8" stroke="#3a332c" stroke-width="3.6"/>',
    '  <path d="M 66 118 C 72 106 84 100 96 100" fill="none" stroke="#fad0d0" stroke-width="3.4"/>',
    '  ' + sparkle(32, 76, 4.0),
    '  ' + sparkle(170, 80, 4.2),
    '  ' + sparkle(162, 172, 3.6),
    '</g>'
  ].join('');

  /* =========================================================
     批 — 小篆「批」: 左に手（扌）、右にならべて見くらべる二人（比）
     ========================================================= */
  var HI_SVG = [
    '<g stroke-linecap="round" stroke-linejoin="round">',
    '  <!-- 扌: 手 -->',
    '  <rect x="18" y="42" width="12" height="52" rx="6" fill="#f4dec2" stroke="#3a332c" stroke-width="4.4"/>',
    '  <rect x="31" y="34" width="12" height="60" rx="6" fill="#f4dec2" stroke="#3a332c" stroke-width="4.4"/>',
    '  <rect x="44" y="42" width="12" height="52" rx="6" fill="#f4dec2" stroke="#3a332c" stroke-width="4.4"/>',
    '  <rect x="16" y="84" width="44" height="72" rx="18" fill="#f4dec2" stroke="#3a332c" stroke-width="4.8"/>',
    '  <path d="M 22 100 C 36 96 46 104 46 118" fill="none" stroke="#d4ab82" stroke-width="3.4"/>',
    '  <path d="M 22 156 L 54 156 L 54 182 L 22 182 Z" fill="#4d7ea8" stroke="#3a332c" stroke-width="4.6"/>',
    '  <path d="M 28 164 L 48 164" fill="none" stroke="#9fc3e0" stroke-width="3.2"/>',
    '  <!-- 比: ならべて見くらべる二人 -->',
    '  <circle cx="92" cy="40" r="14" fill="#f4dec2" stroke="#3a332c" stroke-width="4.6"/>',
    '  <path d="M 78 38 C 78 26 88 20 98 22 C 104 24 106 30 104 38 C 96 32 86 32 78 38 Z" fill="#5a4636" stroke="#3a332c" stroke-width="3.8"/>',
    '  <path d="M 74 66 C 70 94 72 130 80 166 L 110 166 C 112 130 110 94 102 66 C 94 58 82 58 74 66 Z" fill="#68a365" stroke="#3a332c" stroke-width="4.8"/>',
    '  <path d="M 84 76 C 82 100 82 126 84 150" fill="none" stroke="#b5dcb0" stroke-width="3.6"/>',
    '  <circle cx="132" cy="34" r="15" fill="#f4dec2" stroke="#3a332c" stroke-width="4.6"/>',
    '  <path d="M 117 32 C 118 20 128 14 138 16 C 144 18 146 24 144 32 C 136 26 126 26 117 32 Z" fill="#5a4636" stroke="#3a332c" stroke-width="3.8"/>',
    '  <path d="M 112 62 C 108 92 110 130 118 166 L 150 166 C 152 128 150 92 142 62 C 134 54 120 54 112 62 Z" fill="#4d7ea8" stroke="#3a332c" stroke-width="4.8"/>',
    '  <path d="M 122 72 C 120 98 120 126 122 152" fill="none" stroke="#9fc3e0" stroke-width="3.6"/>',
    '  <path d="M 100 112 C 106 106 110 98 110 90" fill="none" stroke="#3a332c" stroke-width="11"/>',
    '  <path d="M 100 112 C 106 106 110 98 110 90" fill="none" stroke="#68a365" stroke-width="5.4"/>',
    '  ' + sparkle(112, 44, 4.0),
    '  ' + sparkle(174, 148, 3.6),
    '</g>'
  ].join('');

  /* =========================================================
     秘 — 小篆「秘」: 左にたわわな穀物（禾）、右にひみつのしるし（必）
     ========================================================= */
  var HI2_SVG = [
    '<g stroke-linecap="round" stroke-linejoin="round">',
    '  <!-- 禾: たわわに実った穀物 -->',
    '  <path d="M 38 178 C 42 142 44 100 46 58 L 58 60 C 56 102 54 144 52 178 Z" fill="#e8b84b" stroke="#3a332c" stroke-width="4.6"/>',
    '  <path d="M 47 66 C 34 56 24 64 20 80 C 32 86 46 80 54 70 Z" fill="#e8b84b" stroke="#3a332c" stroke-width="4.4"/>',
    '  <ellipse cx="30" cy="52" rx="7" ry="11" fill="#fae39e" stroke="#3a332c" stroke-width="4"/>',
    '  <ellipse cx="44" cy="42" rx="7" ry="12" fill="#fae39e" stroke="#3a332c" stroke-width="4"/>',
    '  <ellipse cx="58" cy="52" rx="7" ry="11" fill="#fae39e" stroke="#3a332c" stroke-width="4"/>',
    '  <path d="M 52 104 C 64 94 72 80 74 64 C 62 68 52 82 48 96 Z" fill="#68a365" stroke="#3a332c" stroke-width="4.4"/>',
    '  <path d="M 40 120 C 26 114 18 102 16 88 C 30 90 42 100 46 112 Z" fill="#b5dcb0" stroke="#3a332c" stroke-width="4.4"/>',
    '  <path d="M 40 170 L 28 184 M 48 170 L 62 184" fill="none" stroke="#9e6d43" stroke-width="6"/>',
    '  <!-- 必: ひみつのしるし -->',
    '  <rect x="133" y="38" width="13" height="134" rx="6.5" fill="#cbd4db" stroke="#3a332c" stroke-width="4.6"/>',
    '  <circle cx="139" cy="28" r="13" fill="#e8b84b" stroke="#3a332c" stroke-width="4.4"/>',
    '  <path d="M 139 22 L 139 34" fill="none" stroke="#fae39e" stroke-width="3"/>',
    '  <circle cx="108" cy="88" r="11" fill="#e88c8c" stroke="#3a332c" stroke-width="4.4"/>',
    '  <circle cx="170" cy="94" r="11" fill="#e88c8c" stroke="#3a332c" stroke-width="4.4"/>',
    '  <path d="M 102 150 C 120 136 146 126 172 126 C 170 140 148 154 122 162 C 110 166 100 160 102 150 Z" fill="#e36846" stroke="#3a332c" stroke-width="4.6"/>',
    '  <path d="M 118 146 C 134 136 150 132 164 130" fill="none" stroke="#f8b195" stroke-width="3.2"/>',
    '  <path d="M 136 54 L 136 146" fill="none" stroke="#fff6e8" stroke-width="3"/>',
    '  ' + sparkle(104, 44, 4.2),
    '  ' + sparkle(168, 166, 3.6),
    '</g>'
  ].join('');

  /* =========================================================
     俵 — 小篆「俵」: 左に俵をかつぐ人（亻）、右にわらの俵（表）
     ========================================================= */
  var HYOU_SVG = [
    '<g stroke-linecap="round" stroke-linejoin="round">',
    '  <!-- 亻: 俵をかつぐ人 -->',
    '  <circle cx="34" cy="44" r="15" fill="#f4dec2" stroke="#3a332c" stroke-width="4.8"/>',
    '  <path d="M 22 42 C 20 28 30 20 40 22 C 46 24 48 30 46 38 C 40 32 30 32 22 42 Z" fill="#5a4636" stroke="#3a332c" stroke-width="4"/>',
    '  <path d="M 16 70 C 12 100 12 136 16 166 L 48 166 C 48 136 44 100 40 72 C 32 64 24 64 16 70 Z" fill="#4d7ea8" stroke="#3a332c" stroke-width="4.8"/>',
    '  <path d="M 30 80 C 28 102 28 126 30 150" fill="none" stroke="#9fc3e0" stroke-width="3.6"/>',
    '  <path d="M 40 88 C 54 90 64 98 70 108" fill="none" stroke="#3a332c" stroke-width="13"/>',
    '  <path d="M 40 88 C 54 90 64 98 70 108" fill="none" stroke="#4d7ea8" stroke-width="7"/>',
    '  <circle cx="72" cy="111" r="8" fill="#f4dec2" stroke="#3a332c" stroke-width="4"/>',
    '  <!-- 表: わらの俵 -->',
    '  <rect x="84" y="22" width="94" height="16" rx="8" fill="#d4ab82" stroke="#3a332c" stroke-width="4.6"/>',
    '  <rect x="122" y="34" width="16" height="34" rx="8" fill="#9e6d43" stroke="#3a332c" stroke-width="4.4"/>',
    '  <rect x="96" y="46" width="68" height="14" rx="7" fill="#c9915a" stroke="#3a332c" stroke-width="4.2"/>',
    '  <path d="M 96 78 C 82 106 82 148 94 172 C 112 184 146 184 164 172 C 176 148 176 106 162 78 Z" fill="#e8b84b" stroke="#3a332c" stroke-width="4.8"/>',
    '  <path d="M 108 86 C 102 108 100 134 104 158 M 128 84 C 126 106 126 132 128 158 M 148 86 C 154 108 156 134 152 158" fill="none" stroke="#b58524" stroke-width="3.4"/>',
    '  <rect x="84" y="104" width="90" height="12" rx="6" fill="#d4ab82" stroke="#3a332c" stroke-width="4"/>',
    '  <rect x="88" y="142" width="82" height="12" rx="6" fill="#d4ab82" stroke="#3a332c" stroke-width="4"/>',
    '  <path d="M 102 174 L 100 188 L 110 180 L 118 190 L 126 180 L 136 188 L 142 176" fill="#fae39e" stroke="#3a332c" stroke-width="4"/>',
    '  <path d="M 114 86 C 108 108 106 132 110 152" fill="none" stroke="#fae39e" stroke-width="3.4"/>',
    '  ' + sparkle(172, 54, 4.0),
    '  ' + sparkle(62, 150, 3.6),
    '</g>'
  ].join('');

  /* =========================================================
     腹 — 小篆「腹」: 左に肉のつき（月）、右にふくらんだおなか（复）
     ========================================================= */
  var FUKU_SVG = [
    '<g stroke-linecap="round" stroke-linejoin="round">',
    '  <!-- 月: 肉のつき -->',
    '  <path d="M 50 34 C 26 58 18 96 20 132 C 22 158 34 174 52 180 C 40 156 34 128 34 100 C 34 74 40 50 56 38 Z" fill="#e88c8c" stroke="#3a332c" stroke-width="4.8"/>',
    '  <path d="M 40 58 C 30 82 28 112 32 140" fill="none" stroke="#fad0d0" stroke-width="3.8"/>',
    '  <!-- 复: ふくらんだおなか -->',
    '  <path d="M 92 62 C 96 38 120 24 148 28 C 164 30 176 40 180 54 C 172 54 162 48 148 46 C 126 44 112 54 106 70 Z" fill="#4d7ea8" stroke="#3a332c" stroke-width="4.8"/>',
    '  <path d="M 108 40 C 122 32 140 32 154 36" fill="none" stroke="#9fc3e0" stroke-width="3.4"/>',
    '  <path d="M 102 76 C 88 94 86 118 96 136 C 110 148 150 148 164 134 C 174 118 170 92 156 76 C 142 64 114 64 102 76 Z" fill="#f4dec2" stroke="#3a332c" stroke-width="4.8"/>',
    '  <path d="M 114 86 C 104 98 102 112 108 124" fill="none" stroke="#fff6e8" stroke-width="4"/>',
    '  <circle cx="130" cy="116" r="6" fill="#e88c8c" stroke="#3a332c" stroke-width="3.4"/>',
    '  <path d="M 104 136 C 96 152 88 168 78 178 L 100 186 C 112 172 118 156 120 142 Z" fill="#2d5478" stroke="#3a332c" stroke-width="4.6"/>',
    '  <path d="M 140 142 C 146 158 154 172 166 182 L 152 190 C 136 180 124 162 118 144 Z" fill="#2d5478" stroke="#3a332c" stroke-width="4.6"/>',
    '  ' + sparkle(174, 74, 4.0),
    '  ' + sparkle(78, 34, 3.8),
    '</g>'
  ].join('');

  /* =========================================================
     奮 — 金文「奮」: 田の上で鳥（隹）が翼（大）を広げて飛び立つ
     ========================================================= */
  var FURUU_SVG = [
    '<g stroke-linecap="round" stroke-linejoin="round">',
    '  <!-- 田: 下の田んぼ -->',
    '  <rect x="68" y="124" width="68" height="62" rx="10" fill="#68a365" stroke="#3a332c" stroke-width="4.8"/>',
    '  <path d="M 102 128 L 102 182 M 72 154 L 132 154" fill="none" stroke="#3f7340" stroke-width="4.4"/>',
    '  <path d="M 78 134 L 92 134 M 112 140 L 124 140" fill="none" stroke="#b5dcb0" stroke-width="3.6"/>',
    '  <!-- 大: 左右に広げた大きな翼 -->',
    '  <path d="M 88 52 C 66 44 40 50 26 76 C 24 96 32 120 46 140 C 54 150 64 156 74 158 C 68 138 66 116 72 98 C 76 86 86 78 96 78 Z" fill="#d4ab82" stroke="#3a332c" stroke-width="4.8"/>',
    '  <path d="M 112 52 C 134 44 160 50 174 76 C 176 96 168 120 154 140 C 146 150 136 156 126 158 C 132 138 134 116 128 98 C 124 86 114 78 104 78 Z" fill="#d4ab82" stroke="#3a332c" stroke-width="4.8"/>',
    '  <path d="M 46 92 C 50 106 58 120 68 130 M 154 92 C 150 106 142 120 132 130" fill="none" stroke="#9e6d43" stroke-width="3.6"/>',
    '  <path d="M 40 76 C 50 64 64 58 78 58 M 160 76 C 150 64 136 58 122 58" fill="none" stroke="#e7c98f" stroke-width="3.4"/>',
    '  <!-- 隹: 飛び立つ鳥 -->',
    '  <path d="M 100 44 C 86 48 78 64 78 86 C 78 104 86 122 100 134 C 114 122 122 104 122 86 C 122 64 114 48 100 44 Z" fill="#e8b84b" stroke="#3a332c" stroke-width="4.8"/>',
    '  <path d="M 100 62 C 92 70 88 82 88 96 C 88 106 92 116 100 122" fill="none" stroke="#fae39e" stroke-width="3.6"/>',
    '  <circle cx="100" cy="38" r="16" fill="#e8b84b" stroke="#3a332c" stroke-width="4.8"/>',
    '  <path d="M 86 38 L 68 45 L 86 51 Z" fill="#e36846" stroke="#3a332c" stroke-width="4.2"/>',
    '  <circle cx="95" cy="34" r="3.4" fill="#3a332c"/>',
    '  <path d="M 100 22 C 104 14 112 12 118 14 C 114 18 110 22 108 26 Z" fill="#e8b84b" stroke="#3a332c" stroke-width="3.8"/>',
    '  <path d="M 90 70 C 84 84 82 100 86 116 M 110 70 C 116 84 118 100 114 116" fill="none" stroke="#d4ab82" stroke-width="3.2"/>',
    '  ' + sparkle(38, 40, 4.0),
    '  ' + sparkle(166, 38, 4.2),
    '  ' + sparkle(40, 170, 3.6),
    '</g>'
  ].join('');

  /* =========================================================
     並 — 甲骨文「並」: 二人が同じようにならんで並び立つ
     ========================================================= */
  var NARABU_SVG = [
    '<g stroke-linecap="round" stroke-linejoin="round">',
    '  <!-- 大地 -->',
    '  <rect x="28" y="172" width="144" height="14" rx="7" fill="#9e6d43" stroke="#3a332c" stroke-width="4.8"/>',
    '  <path d="M 42 178 L 158 178" fill="none" stroke="#d4ab82" stroke-width="3.2"/>',
    '  <!-- 左の人 -->',
    '  <circle cx="70" cy="42" r="16" fill="#f4dec2" stroke="#3a332c" stroke-width="4.8"/>',
    '  <path d="M 54 40 C 52 26 62 18 74 20 C 80 22 84 28 82 36 C 74 30 62 30 54 40 Z" fill="#5a4636" stroke="#3a332c" stroke-width="4"/>',
    '  <path d="M 54 72 C 50 92 50 116 52 140 L 88 140 C 90 116 90 92 86 72 C 78 64 62 64 54 72 Z" fill="#4d7ea8" stroke="#3a332c" stroke-width="4.8"/>',
    '  <path d="M 62 74 C 60 90 60 106 61 122" fill="none" stroke="#9fc3e0" stroke-width="3.4"/>',
    '  <path d="M 56 82 L 38 114 M 86 82 L 104 114" fill="none" stroke="#3a332c" stroke-width="12"/>',
    '  <path d="M 56 82 L 38 114 M 86 82 L 104 114" fill="none" stroke="#4d7ea8" stroke-width="6.4"/>',
    '  <circle cx="35" cy="117" r="6.5" fill="#f4dec2" stroke="#3a332c" stroke-width="4"/>',
    '  <circle cx="107" cy="117" r="6.5" fill="#f4dec2" stroke="#3a332c" stroke-width="4"/>',
    '  <rect x="58" y="138" width="13" height="34" rx="6" fill="#2d5478" stroke="#3a332c" stroke-width="4.4"/>',
    '  <rect x="75" y="138" width="13" height="34" rx="6" fill="#2d5478" stroke="#3a332c" stroke-width="4.4"/>',
    '  <rect x="52" y="166" width="22" height="10" rx="5" fill="#5a4636" stroke="#3a332c" stroke-width="4"/>',
    '  <rect x="74" y="166" width="22" height="10" rx="5" fill="#5a4636" stroke="#3a332c" stroke-width="4"/>',
    '  <!-- 右の人 -->',
    '  <circle cx="130" cy="36" r="16" fill="#f4dec2" stroke="#3a332c" stroke-width="4.8"/>',
    '  <path d="M 114 34 C 112 20 122 12 134 14 C 140 16 144 22 142 30 C 134 24 122 24 114 34 Z" fill="#5a4636" stroke="#3a332c" stroke-width="4"/>',
    '  <path d="M 114 66 C 110 86 110 110 112 134 L 148 134 C 150 110 150 86 146 66 C 138 58 122 58 114 66 Z" fill="#68a365" stroke="#3a332c" stroke-width="4.8"/>',
    '  <path d="M 122 68 C 120 84 120 100 121 116" fill="none" stroke="#b5dcb0" stroke-width="3.4"/>',
    '  <path d="M 116 76 L 98 108 M 146 76 L 164 108" fill="none" stroke="#3a332c" stroke-width="12"/>',
    '  <path d="M 116 76 L 98 108 M 146 76 L 164 108" fill="none" stroke="#68a365" stroke-width="6.4"/>',
    '  <circle cx="95" cy="111" r="6.5" fill="#f4dec2" stroke="#3a332c" stroke-width="4"/>',
    '  <circle cx="167" cy="111" r="6.5" fill="#f4dec2" stroke="#3a332c" stroke-width="4"/>',
    '  <rect x="118" y="132" width="13" height="34" rx="6" fill="#3f7340" stroke="#3a332c" stroke-width="4.4"/>',
    '  <rect x="135" y="132" width="13" height="34" rx="6" fill="#3f7340" stroke="#3a332c" stroke-width="4.4"/>',
    '  <rect x="112" y="160" width="22" height="10" rx="5" fill="#5a4636" stroke="#3a332c" stroke-width="4"/>',
    '  <rect x="134" y="160" width="22" height="10" rx="5" fill="#5a4636" stroke="#3a332c" stroke-width="4"/>',
    '  ' + sparkle(100, 24, 4.0),
    '  ' + sparkle(172, 46, 3.6),
    '</g>'
  ].join('');

  /* =========================================================
     陛 — 小篆「陛」: 左にきざはしの丘（阝）、右に二人と土の台（坒）
     ========================================================= */
  var HEI_SVG = [
    '<g stroke-linecap="round" stroke-linejoin="round">',
    '  <!-- 阝: きざはしの丘 -->',
    '  <path d="M 12 184 C 12 160 20 146 32 142 L 60 142 L 60 184 Z" fill="#d4ab82" stroke="#3a332c" stroke-width="4.8"/>',
    '  <rect x="22" y="118" width="40" height="26" rx="7" fill="#d4ab82" stroke="#3a332c" stroke-width="4.6"/>',
    '  <rect x="28" y="94" width="34" height="26" rx="7" fill="#d4ab82" stroke="#3a332c" stroke-width="4.6"/>',
    '  <path d="M 30 134 C 36 130 44 130 52 132 M 34 110 C 40 106 46 106 54 108" fill="none" stroke="#9e6d43" stroke-width="3.4"/>',
    '  <path d="M 28 62 L 46 42 L 64 62 Z" fill="#4d7ea8" stroke="#3a332c" stroke-width="4.6"/>',
    '  <rect x="33" y="62" width="26" height="24" rx="5" fill="#fdfaf3" stroke="#3a332c" stroke-width="4.4"/>',
    '  <path d="M 38 74 L 54 74" fill="none" stroke="#9e6d43" stroke-width="3.2"/>',
    '  <!-- 比: 二つの小さな人 -->',
    '  <circle cx="112" cy="36" r="11" fill="#f4dec2" stroke="#3a332c" stroke-width="4.4"/>',
    '  <path d="M 100 34 C 100 25 108 20 116 22 C 120 23 122 28 120 34 C 114 29 106 29 100 34 Z" fill="#5a4636" stroke="#3a332c" stroke-width="3.6"/>',
    '  <path d="M 96 58 C 94 68 94 78 98 88 L 114 88 C 114 76 112 66 110 58 C 106 52 100 52 96 58 Z" fill="#4d7ea8" stroke="#3a332c" stroke-width="4.6"/>',
    '  <circle cx="150" cy="34" r="11" fill="#f4dec2" stroke="#3a332c" stroke-width="4.4"/>',
    '  <path d="M 138 32 C 138 23 146 18 154 20 C 158 21 160 26 158 32 C 152 27 144 27 138 32 Z" fill="#5a4636" stroke="#3a332c" stroke-width="3.6"/>',
    '  <path d="M 134 56 C 132 66 132 78 136 88 L 154 88 C 154 76 152 64 150 56 C 146 50 138 50 134 56 Z" fill="#68a365" stroke="#3a332c" stroke-width="4.6"/>',
    '  <!-- 土: 階段の土台 -->',
    '  <path d="M 132 102 C 104 106 88 126 88 150 C 88 168 104 180 132 182 C 160 180 176 168 176 150 C 176 126 160 106 132 102 Z" fill="#d4ab82" stroke="#3a332c" stroke-width="4.8"/>',
    '  <path d="M 104 140 L 160 140 M 132 112 L 132 178" fill="none" stroke="#9e6d43" stroke-width="6"/>',
    '  <path d="M 100 154 C 108 164 120 172 132 174" fill="none" stroke="#e7c98f" stroke-width="3.4"/>',
    '  ' + sparkle(72, 24, 4.0),
    '  ' + sparkle(176, 88, 3.4),
    '</g>'
  ].join('');

  /* =========================================================
     片 — 小篆「片」: 木を二つに割った、片方の半分の木
     ========================================================= */
  var KATA_SVG = [
    '<g stroke-linecap="round" stroke-linejoin="round">',
    '  <!-- 木の切り口 -->',
    '  <path d="M 78 24 C 68 60 68 140 78 176 L 90 178 L 90 22 Z" fill="#f4dec2" stroke="#3a332c" stroke-width="4.6"/>',
    '  <path d="M 80 52 C 76 76 76 124 80 148" fill="none" stroke="#d4ab82" stroke-width="3.2"/>',
    '  <!-- 半分の木の幹 -->',
    '  <rect x="88" y="20" width="30" height="160" rx="13" fill="#9e6d43" stroke="#3a332c" stroke-width="4.8"/>',
    '  <path d="M 94 34 L 94 166" fill="none" stroke="#d4ab82" stroke-width="3.4"/>',
    '  <!-- 右へのびる枝 -->',
    '  <path d="M 112 46 C 132 38 154 38 172 50 C 162 62 144 70 124 72 C 116 68 114 60 112 52 Z" fill="#9e6d43" stroke="#3a332c" stroke-width="4.8"/>',
    '  <path d="M 120 52 C 136 46 150 46 162 50" fill="none" stroke="#e7c98f" stroke-width="3.2"/>',
    '  <path d="M 112 104 C 130 96 152 94 172 102 C 164 116 144 126 122 130 C 116 124 114 114 112 106 Z" fill="#9e6d43" stroke="#3a332c" stroke-width="4.8"/>',
    '  <path d="M 120 110 C 136 102 150 100 162 104" fill="none" stroke="#e7c98f" stroke-width="3.2"/>',
    '  <!-- 割れ目 -->',
    '  <path d="M 116 60 L 124 74 L 118 92" fill="none" stroke="#3a332c" stroke-width="3.6"/>',
    '  ' + sparkle(44, 54, 4.2),
    '  ' + sparkle(168, 154, 3.8),
    '</g>'
  ].join('');

  /* =========================================================
     補 — 小篆「補」: 左にころも（衤）、右に芽をふく畑（甫）
     ========================================================= */
  var OGINAU_SVG = [
    '<g stroke-linecap="round" stroke-linejoin="round">',
    '  <!-- 衤: ころも -->',
    '  <path d="M 26 40 L 44 24 L 62 42 L 54 52 L 44 44 L 34 52 Z" fill="#4d7ea8" stroke="#3a332c" stroke-width="4.6"/>',
    '  <path d="M 28 52 C 20 76 16 106 20 132 L 30 166 L 58 166 L 64 132 C 66 102 60 74 50 56 L 44 62 L 36 56 Z" fill="#4d7ea8" stroke="#3a332c" stroke-width="4.8"/>',
    '  <path d="M 20 68 C 10 80 10 98 20 106 L 34 98 C 30 86 28 78 30 68 Z" fill="#9fc3e0" stroke="#3a332c" stroke-width="4.4"/>',
    '  <rect x="18" y="114" width="44" height="12" rx="6" fill="#e8b84b" stroke="#3a332c" stroke-width="4"/>',
    '  <path d="M 34 62 C 32 84 32 108 34 132" fill="none" stroke="#9fc3e0" stroke-width="3.4"/>',
    '  <!-- 甫: 芽をふく畑 -->',
    '  <path d="M 128 74 L 128 28" fill="none" stroke="#3a332c" stroke-width="13"/>',
    '  <path d="M 128 74 L 128 28" fill="none" stroke="#68a365" stroke-width="7"/>',
    '  <path d="M 126 48 C 112 44 100 34 96 20 C 110 20 122 28 128 40 Z" fill="#68a365" stroke="#3a332c" stroke-width="4.4"/>',
    '  <path d="M 130 48 C 144 44 156 34 160 20 C 146 20 134 28 128 40 Z" fill="#68a365" stroke="#3a332c" stroke-width="4.4"/>',
    '  <path d="M 128 14 C 138 24 138 40 128 50 C 118 40 118 24 128 14 Z" fill="#b5dcb0" stroke="#3a332c" stroke-width="4.4"/>',
    '  <rect x="74" y="88" width="108" height="92" rx="16" fill="#d4ab82" stroke="#3a332c" stroke-width="4.8"/>',
    '  <rect x="86" y="100" width="84" height="68" rx="10" fill="#68a365" stroke="#3a332c" stroke-width="4"/>',
    '  <path d="M 114 104 L 114 166 M 142 104 L 142 166 M 90 134 L 166 134" fill="none" stroke="#3f7340" stroke-width="4"/>',
    '  <path d="M 94 108 L 106 108 M 122 112 L 136 112" fill="none" stroke="#b5dcb0" stroke-width="3.4"/>',
    '  ' + sparkle(92, 62, 3.8),
    '  ' + sparkle(172, 60, 4.0),
    '</g>'
  ].join('');

  /* =========================================================
     暮 — 小篆「暮」: 上に夕ぐれの草むら（莫）、下にしずむ夕日（日）
     ========================================================= */
  var KURE_SVG = [
    '<g stroke-linecap="round" stroke-linejoin="round">',
    '  <!-- 莫: 夕ぐれの草むら -->',
    '  <path d="M 58 44 C 44 38 34 24 34 12 C 48 16 58 28 64 42 Z" fill="#68a365" stroke="#3a332c" stroke-width="4.4"/>',
    '  <path d="M 78 42 C 72 28 76 16 88 8 C 96 18 96 32 88 44 Z" fill="#b5dcb0" stroke="#3a332c" stroke-width="4.4"/>',
    '  <path d="M 122 42 C 116 28 120 16 132 8 C 140 18 140 32 132 44 Z" fill="#b5dcb0" stroke="#3a332c" stroke-width="4.4"/>',
    '  <path d="M 142 44 C 148 28 158 16 172 12 C 172 24 162 38 148 42 Z" fill="#68a365" stroke="#3a332c" stroke-width="4.4"/>',
    '  <rect x="84" y="46" width="32" height="30" rx="8" fill="#e8b84b" stroke="#3a332c" stroke-width="4.4"/>',
    '  <path d="M 92 52 L 108 52" fill="none" stroke="#fae39e" stroke-width="3"/>',
    '  <path d="M 54 72 C 40 78 28 90 24 104 C 40 102 54 94 64 82 Z" fill="#68a365" stroke="#3a332c" stroke-width="4.4"/>',
    '  <path d="M 78 74 C 72 88 76 104 88 112 C 96 100 96 84 88 74 Z" fill="#b5dcb0" stroke="#3a332c" stroke-width="4.4"/>',
    '  <path d="M 122 74 C 116 84 116 100 124 112 C 136 104 140 88 134 74 Z" fill="#b5dcb0" stroke="#3a332c" stroke-width="4.4"/>',
    '  <path d="M 146 72 C 156 78 168 88 174 102 C 158 102 146 94 136 82 Z" fill="#68a365" stroke="#3a332c" stroke-width="4.4"/>',
    '  <!-- 日: しずむ夕日 -->',
    '  <circle cx="100" cy="154" r="32" fill="#e36846" stroke="#3a332c" stroke-width="4.8"/>',
    '  <path d="M 78 142 C 84 130 94 122 108 120" fill="none" stroke="#f8b195" stroke-width="4.4"/>',
    '  <circle cx="100" cy="154" r="9" fill="#e8b84b" stroke="#3a332c" stroke-width="3.8"/>',
    '  ' + sparkle(28, 46, 4.0),
    '  ' + sparkle(176, 52, 3.8),
    '</g>'
  ].join('');

  /* =========================================================
     宝 — 甲骨文「寶」: 屋根（宀）の中に勾玉（玉）と宝箱（貝）
     ========================================================= */
  var TAKARA_SVG = [
    '<g stroke-linecap="round" stroke-linejoin="round">',
    '  <!-- 宀: やね -->',
    '  <path d="M 22 80 C 24 74 32 66 46 56 L 100 16 L 154 56 C 168 66 176 74 178 80 C 174 88 164 90 156 84 L 100 40 L 44 84 C 36 90 26 88 22 80 Z" fill="#4d7ea8" stroke="#3a332c" stroke-width="4.8"/>',
    '  <path d="M 42 74 L 100 30 L 158 74" fill="none" stroke="#9fc3e0" stroke-width="3.4"/>',
    '  <!-- 玉: 二つの勾玉 -->',
    '  <path d="M 88 132 C 74 120 66 100 72 82 C 88 88 98 104 100 122 C 100 130 94 136 88 132 Z" fill="#68a365" stroke="#3a332c" stroke-width="4.8"/>',
    '  <path d="M 112 132 C 126 120 134 100 128 82 C 112 88 102 104 100 122 C 100 130 106 136 112 132 Z" fill="#b5dcb0" stroke="#3a332c" stroke-width="4.8"/>',
    '  <path d="M 84 96 C 82 106 84 116 88 124 M 114 96 C 116 106 114 116 110 124" fill="none" stroke="#3f7340" stroke-width="3.2"/>',
    '  <path d="M 100 132 L 100 142" fill="none" stroke="#e8b84b" stroke-width="5"/>',
    '  <!-- 貝: たからばこ -->',
    '  <path d="M 72 142 L 128 142 L 138 168 L 62 168 Z" fill="#e8b84b" stroke="#3a332c" stroke-width="4.8"/>',
    '  <path d="M 78 150 L 122 150" fill="none" stroke="#fae39e" stroke-width="3.4"/>',
    '  <rect x="76" y="168" width="16" height="16" rx="5" fill="#d4ab82" stroke="#3a332c" stroke-width="4.4"/>',
    '  <rect x="108" y="168" width="16" height="16" rx="5" fill="#d4ab82" stroke="#3a332c" stroke-width="4.4"/>',
    '  <rect x="62" y="180" width="76" height="9" rx="4.5" fill="#9e6d43" stroke="#3a332c" stroke-width="4"/>',
    '  ' + sparkle(176, 130, 4.0),
    '  ' + sparkle(26, 132, 3.6),
    '</g>'
  ].join('');

  /* =========================================================
     訪 — 小篆「訪」: 左にことばの札（言）、右に風にゆれる道しるべの旗（方）
     ========================================================= */
  var TOU_SVG = [
    '<g stroke-linecap="round" stroke-linejoin="round">',
    '  <!-- 言: ことばの札 -->',
    '  <rect x="16" y="30" width="54" height="13" rx="6.5" fill="#4d7ea8" stroke="#3a332c" stroke-width="4.6"/>',
    '  <rect x="34" y="40" width="14" height="52" rx="7" fill="#4d7ea8" stroke="#3a332c" stroke-width="4.6"/>',
    '  <rect x="22" y="52" width="44" height="11" rx="5.5" fill="#4d7ea8" stroke="#3a332c" stroke-width="4.6"/>',
    '  <rect x="24" y="68" width="40" height="11" rx="5.5" fill="#4d7ea8" stroke="#3a332c" stroke-width="4.6"/>',
    '  <rect x="14" y="92" width="56" height="58" rx="13" fill="#4d7ea8" stroke="#3a332c" stroke-width="4.8"/>',
    '  <rect x="22" y="100" width="40" height="42" rx="9" fill="#fdfaf3" stroke="#3a332c" stroke-width="3.8"/>',
    '  <path d="M 29 112 L 52 112 M 29 124 L 46 124" fill="none" stroke="#2d5478" stroke-width="3.8"/>',
    '  <path d="M 22 36 L 62 36" fill="none" stroke="#9fc3e0" stroke-width="3.2"/>',
    '  <!-- 方: 風にゆれる道しるべの旗 -->',
    '  <path d="M 114 16 L 134 16 L 144 28 L 153 14 L 165 18 L 163 46 L 138 52 L 112 44 Z" fill="#68a365" stroke="#3a332c" stroke-width="4.8"/>',
    '  <path d="M 120 24 C 130 22 140 24 150 26" fill="none" stroke="#b5dcb0" stroke-width="3.4"/>',
    '  <path d="M 138 30 L 138 124" fill="none" stroke="#3a332c" stroke-width="17"/>',
    '  <path d="M 138 30 L 138 124" fill="none" stroke="#9e6d43" stroke-width="10"/>',
    '  <path d="M 138 32 L 138 118" fill="none" stroke="#e7c98f" stroke-width="3"/>',
    '  <rect x="106" y="58" width="54" height="13" rx="6.5" fill="#9e6d43" stroke="#3a332c" stroke-width="4.4"/>',
    '  <path d="M 118 62 L 150 62" fill="none" stroke="#e7c98f" stroke-width="3"/>',
    '  <path d="M 136 118 C 132 146 118 170 94 184 L 108 188 C 130 172 146 146 152 120 Z" fill="#9e6d43" stroke="#3a332c" stroke-width="4.8"/>',
    '  <path d="M 140 130 C 134 150 122 166 106 178" fill="none" stroke="#e7c98f" stroke-width="3.2"/>',
    '  ' + sparkle(100, 52, 4.0),
    '  ' + sparkle(174, 116, 3.6),
    '</g>'
  ].join('');

  window.APP17_V2_ITEMS.push(
    /* 認（形声: 言＋忍） */
    {
      char: '認',
      mode: 'phono',
      components: [
        { glyph: '言', label: 'ごんべん（言）' },
        { glyph: '忍', label: 'ニン（音）' }
      ],
      illustrationSvg: MITOMERU_SVG
    },
    /* 納（形声: 糸＋内・部品合成） */
    {
      char: '納',
      mode: 'phono',
      components: [
        { glyph: '糸', label: 'いとへん（糸）' },
        { glyph: '内', label: 'ナツ（音）' }
      ],
      illustrationParts: [
        { part: '糸', box: { x: 6, y: 16, w: 64, h: 168 }, preserveAspectRatio: 'none' },
        { part: '内', box: { x: 74, y: 10, w: 116, h: 180 }, preserveAspectRatio: 'none' }
      ]
    },
    /* 脳（形声: 月＋甾） */
    {
      char: '脳',
      mode: 'phono',
      components: [
        { glyph: '月', label: 'にくづき（月）' },
        { glyph: '甾', label: 'ノウ（音）' }
      ],
      illustrationSvg: NOU_SVG
    },
    /* 派（形声: 氵＋𠂢） */
    {
      char: '派',
      mode: 'phono',
      components: [
        { glyph: '氵', label: 'さんずい（氵）' },
        { glyph: '𠂢', label: 'ハ（音）' }
      ],
      illustrationSvg: HA_SVG
    },
    /* 拝（会意: 扌＋手） */
    {
      char: '拝',
      mode: 'ideograph',
      components: [
        { glyph: '扌', label: '手（扌）' },
        { glyph: '手', label: '重ねた手（手）' }
      ],
      illustrationSvg: OGAMU_SVG
    },
    /* 背（形声: 月＋北） */
    {
      char: '背',
      mode: 'phono',
      components: [
        { glyph: '月', label: 'にくづき（月）' },
        { glyph: '北', label: 'ハイ（音）' }
      ],
      illustrationSvg: SE_SVG
    },
    /* 肺（形声: 月＋市） */
    {
      char: '肺',
      mode: 'phono',
      components: [
        { glyph: '月', label: 'にくづき（月）' },
        { glyph: '市', label: 'ハイ（音）' }
      ],
      illustrationSvg: HAI_SVG
    },
    /* 俳（形声: 亻＋非） */
    {
      char: '俳',
      mode: 'phono',
      components: [
        { glyph: '亻', label: 'にんべん（亻）' },
        { glyph: '非', label: 'ハイ（音）' }
      ],
      illustrationSvg: HAI2_SVG
    },
    /* 班（会意: 王＋刂＋王） */
    {
      char: '班',
      mode: 'ideograph',
      components: [
        { glyph: '王', label: '左の玉（王）' },
        { glyph: '刂', label: '分ける刀（刂）' },
        { glyph: '王', label: '右の玉（王）' }
      ],
      illustrationSvg: HAN_SVG
    },
    /* 晩（形声: 日＋免） */
    {
      char: '晩',
      mode: 'phono',
      components: [
        { glyph: '日', label: 'ひへん（日）' },
        { glyph: '免', label: 'バン（音）' }
      ],
      illustrationSvg: BAN_SVG
    },
    /* 否（形声: 口＋不） */
    {
      char: '否',
      mode: 'phono',
      components: [
        { glyph: '口', label: 'くち（口）' },
        { glyph: '不', label: 'ヒ（音）' }
      ],
      illustrationSvg: INA_SVG
    },
    /* 批（形声: 扌＋比） */
    {
      char: '批',
      mode: 'phono',
      components: [
        { glyph: '扌', label: 'てへん（扌）' },
        { glyph: '比', label: 'ヒ（音）' }
      ],
      illustrationSvg: HI_SVG
    },
    /* 秘（形声: 禾＋必） */
    {
      char: '秘',
      mode: 'phono',
      components: [
        { glyph: '禾', label: 'のぎへん（禾）' },
        { glyph: '必', label: 'ヒ（音）' }
      ],
      illustrationSvg: HI2_SVG
    },
    /* 俵（形声: 亻＋表） */
    {
      char: '俵',
      mode: 'phono',
      components: [
        { glyph: '亻', label: 'にんべん（亻）' },
        { glyph: '表', label: 'ヒョウ（音）' }
      ],
      illustrationSvg: HYOU_SVG
    },
    /* 腹（形声: 月＋复） */
    {
      char: '腹',
      mode: 'phono',
      components: [
        { glyph: '月', label: 'にくづき（月）' },
        { glyph: '复', label: 'フク（音）' }
      ],
      illustrationSvg: FUKU_SVG
    },
    /* 奮（会意: 隹＋大＋田） */
    {
      char: '奮',
      mode: 'ideograph',
      components: [
        { glyph: '隹', label: '鳥（隹）' },
        { glyph: '大', label: '広げた羽（大）' },
        { glyph: '田', label: '田んぼ（田）' }
      ],
      illustrationSvg: FURUU_SVG
    },
    /* 並（会意: 人＋人） */
    {
      char: '並',
      mode: 'ideograph',
      components: [
        { glyph: '人', label: '左の人（人）' },
        { glyph: '人', label: '右の人（人）' }
      ],
      illustrationSvg: NARABU_SVG
    },
    /* 陛（形声: 阝＋坒） */
    {
      char: '陛',
      mode: 'phono',
      components: [
        { glyph: '阝', label: 'こざとへん（阝）' },
        { glyph: '坒', label: 'ヘイ（音）' }
      ],
      illustrationSvg: HEI_SVG
    },
    /* 閉（会意: 門＋才・部品合成） */
    {
      char: '閉',
      mode: 'ideograph',
      components: [
        { glyph: '門', label: '門（門）' },
        { glyph: '才', label: '閉ざす棒（才）' }
      ],
      illustrationParts: [
        { part: '門', box: { x: 6, y: 6, w: 188, h: 182 }, preserveAspectRatio: 'none' },
        { part: '才', box: { x: 68, y: 66, w: 68, h: 96 }, preserveAspectRatio: 'none' }
      ]
    },
    /* 片（象形: 木を二つに割った半分） */
    {
      char: '片',
      mode: 'pictograph',
      illustrationSvg: '<g data-origin-fit="1" transform="translate(10.3625 -4.38) scale(0.875 1.0325)">' + KATA_SVG + '</g>'},
    /* 補（形声: 衤＋甫） */
    {
      char: '補',
      mode: 'phono',
      components: [
        { glyph: '衤', label: 'ころもへん（衤）' },
        { glyph: '甫', label: 'ホ（音）' }
      ],
      illustrationSvg: OGINAU_SVG
    },
    /* 暮（形声: 日＋莫） */
    {
      char: '暮',
      mode: 'phono',
      components: [
        { glyph: '日', label: 'ひ（日）' },
        { glyph: '莫', label: 'ボ（音）' }
      ],
      illustrationSvg: KURE_SVG
    },
    /* 宝（会意: 宀＋玉） */
    {
      char: '宝',
      mode: 'ideograph',
      components: [
        { glyph: '宀', label: '屋根（宀）' },
        { glyph: '玉', label: '宝玉（玉）' }
      ],
      illustrationSvg: '<g data-origin-fit="1" transform="translate(22.38 8.2492) scale(0.78 0.9063)">' + TAKARA_SVG + '</g>'},
    /* 訪（形声: 言＋方） */
    {
      char: '訪',
      mode: 'phono',
      components: [
        { glyph: '言', label: 'ごんべん（言）' },
        { glyph: '方', label: 'ホウ（音）' }
      ],
      illustrationSvg: TOU_SVG
    }
  );
})();
