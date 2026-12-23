/* app17 v2 小5 学び・ことば・社会・自然（バッチ 5-5: 24字）
 * 収録字: 術 準 序 招 証 象 賞 条 状 常 情 織 職 制 性 政 勢 精 製 税 責 績 接 設
 * 形声: 22字（術・準・序・招・証・賞・条・状・常・情・織・職・性・政・勢・精・製・税・責・績・接・設）
 * 象形: 象・制（2字）
 * 各字の最古古文字（甲骨文・金文・小篆・簡牘・部品古文字）の姿勢・重心・シルエットに一致させた
 * 図鑑トーンSVG。統一パレット（和紙 / 水 / 葉 / 木・土 / 太陽 / 金 / 肌 / 岩 / 藍 / 桃）＋墨線 #3a332c。
 * 証・政は古文字composite boxに一致する共通パーツ合成（illustrationParts）、それ以外は専用1枚絵。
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
     術 — 部品古文字「行＋朮」: 左に足あと（彳）、中に木、右に段石（亍）
     ========================================================= */
  var SVG_JUTSU = [
    '<g stroke-linecap="round" stroke-linejoin="round">',
    '  <!-- 彳: 道を歩く足あと -->',
    '  <ellipse cx="34" cy="52" rx="12" ry="18" fill="#d4ab82" stroke="#3a332c" stroke-width="4.4"/>',
    '  <circle cx="24" cy="28" r="4.5" fill="#d4ab82" stroke="#3a332c" stroke-width="3.2"/>',
    '  <circle cx="33" cy="24" r="4.5" fill="#d4ab82" stroke="#3a332c" stroke-width="3.2"/>',
    '  <circle cx="42" cy="28" r="4.5" fill="#d4ab82" stroke="#3a332c" stroke-width="3.2"/>',
    '  <ellipse cx="30" cy="118" rx="12" ry="18" fill="#d4ab82" stroke="#3a332c" stroke-width="4.4"/>',
    '  <circle cx="20" cy="94" r="4.5" fill="#d4ab82" stroke="#3a332c" stroke-width="3.2"/>',
    '  <circle cx="29" cy="90" r="4.5" fill="#d4ab82" stroke="#3a332c" stroke-width="3.2"/>',
    '  <circle cx="38" cy="94" r="4.5" fill="#d4ab82" stroke="#3a332c" stroke-width="3.2"/>',
    '  <ellipse cx="34" cy="164" rx="9" ry="11" fill="#c9915a" stroke="#3a332c" stroke-width="4"/>',
    '  <!-- 木: 道しるべの木 -->',
    '  <rect x="86" y="70" width="20" height="114" rx="10" fill="#9e6d43" stroke="#3a332c" stroke-width="4.8"/>',
    '  <path d="M 88 112 C 76 104 66 96 58 84" fill="none" stroke="#3a332c" stroke-width="13"/>',
    '  <path d="M 88 112 C 76 104 66 96 58 84" fill="none" stroke="#9e6d43" stroke-width="6.4"/>',
    '  <path d="M 104 106 C 118 98 130 92 138 82" fill="none" stroke="#3a332c" stroke-width="13"/>',
    '  <path d="M 104 106 C 118 98 130 92 138 82" fill="none" stroke="#9e6d43" stroke-width="6.4"/>',
    '  <path d="M 96 20 C 116 20 132 34 134 54 C 146 62 146 82 132 88 C 122 98 106 98 96 90 C 84 98 64 94 60 80 C 50 72 54 54 66 46 C 70 28 82 20 96 20 Z" fill="#68a365" stroke="#3a332c" stroke-width="4.8"/>',
    '  <path d="M 82 48 C 88 56 92 64 94 74 M 112 46 C 108 56 102 66 98 74" fill="none" stroke="#3f7a3f" stroke-width="3.2"/>',
    '  <circle cx="76" cy="70" r="6" fill="#e8b84b" stroke="#3a332c" stroke-width="3"/>',
    '  <circle cx="118" cy="66" r="6" fill="#e8b84b" stroke="#3a332c" stroke-width="3"/>',
    '  <!-- 亍: 三つの段石 -->',
    '  <rect x="148" y="26" width="34" height="26" rx="10" fill="#cbd4db" stroke="#3a332c" stroke-width="4.8"/>',
    '  <rect x="144" y="84" width="38" height="26" rx="10" fill="#cbd4db" stroke="#3a332c" stroke-width="4.8"/>',
    '  <rect x="140" y="142" width="42" height="26" rx="10" fill="#cbd4db" stroke="#3a332c" stroke-width="4.8"/>',
    '  <path d="M 156 34 L 174 34 M 152 92 L 174 92 M 148 150 L 174 150" fill="none" stroke="#8e9aa3" stroke-width="3"/>',
    '  ' + sparkle(66, 162, 4),
    '  ' + sparkle(130, 150, 3.6),
    '</g>'
  ].join('');

  /* =========================================================
     準 — 部品古文字「水＋隹＋十」: 左に水しずく、右上に鳥（隹）、下に十の目盛り棒
     ========================================================= */
  var SVG_JUN = [
    '<g stroke-linecap="round" stroke-linejoin="round">',
    '  <!-- 氵: 三つの水しずく -->',
    '  <path d="M 28 34 C 38 46 42 58 36 68 C 30 74 18 72 16 62 C 14 52 22 42 28 34 Z" fill="#5fa8cc" stroke="#3a332c" stroke-width="4.4"/>',
    '  <path d="M 26 92 C 34 102 36 112 32 122 C 26 128 16 126 14 118 C 14 108 20 100 26 92 Z" fill="#9fc3e0" stroke="#3a332c" stroke-width="4.4"/>',
    '  <path d="M 26 148 C 34 158 38 168 34 178 C 28 184 16 182 14 172 C 14 164 20 156 26 148 Z" fill="#5fa8cc" stroke="#3a332c" stroke-width="4.4"/>',
    '  <!-- 隹: 尾の短い鳥 -->',
    '  <path d="M 82 76 C 72 90 70 104 76 114 C 88 108 96 94 98 82 Z" fill="#9e6d43" stroke="#3a332c" stroke-width="4.4"/>',
    '  <ellipse cx="122" cy="66" rx="42" ry="32" fill="#d4ab82" stroke="#3a332c" stroke-width="4.8"/>',
    '  <path d="M 96 60 C 112 46 134 48 142 64 C 130 80 108 82 96 72 Z" fill="#9e6d43" stroke="#3a332c" stroke-width="4.2"/>',
    '  <circle cx="158" cy="40" r="20" fill="#e8c9a0" stroke="#3a332c" stroke-width="4.8"/>',
    '  <path d="M 176 36 L 186 44 L 176 52 Z" fill="#e8b84b" stroke="#3a332c" stroke-width="4"/>',
    '  <circle cx="162" cy="36" r="3.6" fill="#3a332c"/>',
    '  <path d="M 148 22 C 152 12 162 12 166 20" fill="none" stroke="#3a332c" stroke-width="4"/>',
    '  <!-- 十: 水準を測る目盛り棒 -->',
    '  <rect x="94" y="116" width="16" height="68" rx="8" fill="#9e6d43" stroke="#3a332c" stroke-width="4.8"/>',
    '  <rect x="76" y="138" width="96" height="14" rx="7" fill="#d4ab82" stroke="#3a332c" stroke-width="4.6"/>',
    '  <circle cx="102" cy="145" r="8" fill="#e8b84b" stroke="#3a332c" stroke-width="3.4"/>',
    '  ' + sparkle(52, 88, 4),
    '  ' + sparkle(112, 22, 4.2),
    '</g>'
  ].join('');

  /* =========================================================
     序 — 小篆「序」: 屋根（广）の下で手が巻物を差し出す（予）
     ========================================================= */
  var SVG_JO = [
    '<g stroke-linecap="round" stroke-linejoin="round">',
    '  <!-- 广: 大きな屋根と柱 -->',
    '  <path d="M 102 16 C 132 26 160 46 180 66 C 186 72 180 82 170 78 C 146 66 120 56 102 52 C 82 56 60 66 38 78 C 28 82 22 72 28 64 C 52 44 76 28 102 16 Z" fill="#9e6d43" stroke="#3a332c" stroke-width="5"/>',
    '  <path d="M 70 46 C 82 38 92 31 102 26 C 114 32 128 40 142 48" fill="none" stroke="#d4ab82" stroke-width="3.4"/>',
    '  <rect x="20" y="68" width="24" height="116" rx="10" fill="#9e6d43" stroke="#3a332c" stroke-width="4.8"/>',
    '  <path d="M 28 88 C 26 116 30 144 27 170" fill="none" stroke="#6b4527" stroke-width="3.2"/>',
    '  <!-- 予: 差し出す手と巻物 -->',
    '  <path d="M 88 184 C 82 160 90 140 110 130 L 136 142 C 122 154 116 166 118 184 Z" fill="#4d7ea8" stroke="#3a332c" stroke-width="4.8"/>',
    '  <rect x="126" y="62" width="46" height="72" rx="8" fill="#fdfaf3" stroke="#3a332c" stroke-width="4.8"/>',
    '  <path d="M 128 76 C 144 72 156 72 170 76 M 128 120 C 144 124 156 124 170 120" fill="none" stroke="#b58524" stroke-width="3.2"/>',
    '  <rect x="144" y="92" width="12" height="18" rx="4" fill="#e88c8c" stroke="#3a332c" stroke-width="3.2"/>',
    '  <path d="M 136 84 L 160 84 M 136 96 L 152 96" fill="none" stroke="#b58524" stroke-width="3.2"/>',
    '  <ellipse cx="128" cy="128" rx="22" ry="17" fill="#f4dec2" stroke="#3a332c" stroke-width="4.8"/>',
    '  <path d="M 114 120 C 124 124 136 122 144 116 M 118 132 C 126 134 134 134 142 130" fill="none" stroke="#d4ab82" stroke-width="3.2"/>',
    '  ' + sparkle(74, 132, 4),
    '  ' + sparkle(164, 160, 4),
    '</g>'
  ].join('');

  /* =========================================================
     招 — 簡牘「招」: 左に招く手（扌）、右上に刀、右下に大きく開いた口
     ========================================================= */
  var SVG_MANEKU = [
    '<g stroke-linecap="round" stroke-linejoin="round">',
    '  <!-- 扌: 招く手 -->',
    '  <rect x="20" y="36" width="10" height="44" rx="5" fill="#f4dec2" stroke="#3a332c" stroke-width="4.2"/>',
    '  <rect x="34" y="30" width="10" height="50" rx="5" fill="#f4dec2" stroke="#3a332c" stroke-width="4.2"/>',
    '  <rect x="48" y="38" width="10" height="42" rx="5" fill="#f4dec2" stroke="#3a332c" stroke-width="4.2"/>',
    '  <rect x="18" y="74" width="46" height="44" rx="16" fill="#f4dec2" stroke="#3a332c" stroke-width="4.8"/>',
    '  <ellipse cx="62" cy="90" rx="8" ry="13" fill="#f4dec2" stroke="#3a332c" stroke-width="4.2"/>',
    '  <path d="M 30 92 C 38 90 44 90 52 94" fill="none" stroke="#d4ab82" stroke-width="3.2"/>',
    '  <rect x="18" y="116" width="44" height="22" rx="8" fill="#68a365" stroke="#3a332c" stroke-width="4.6"/>',
    '  <rect x="16" y="136" width="48" height="46" rx="10" fill="#b5dcb0" stroke="#3a332c" stroke-width="4.6"/>',
    '  <!-- 刀: 呼びかけの刀 -->',
    '  <rect x="84" y="24" width="22" height="34" rx="9" fill="#9e6d43" stroke="#3a332c" stroke-width="4.6"/>',
    '  <path d="M 96 28 C 128 18 162 26 182 46 C 186 52 182 58 174 56 C 148 50 126 50 106 56 C 96 52 92 36 96 28 Z" fill="#cbd4db" stroke="#3a332c" stroke-width="4.8"/>',
    '  <path d="M 110 40 C 136 36 160 42 174 52" fill="none" stroke="#8e9aa3" stroke-width="3"/>',
    '  <!-- 口: 呼びかける口 -->',
    '  <path d="M 78 112 C 68 124 68 150 80 162" fill="none" stroke="#e8b84b" stroke-width="4.4"/>',
    '  <path d="M 66 102 C 50 120 50 154 66 172" fill="none" stroke="#e8b84b" stroke-width="4"/>',
    '  <rect x="92" y="104" width="84" height="66" rx="20" fill="#fdfaf3" stroke="#3a332c" stroke-width="4.8"/>',
    '  <ellipse cx="134" cy="138" rx="26" ry="16" fill="#3a332c"/>',
    '  <path d="M 120 142 C 128 134 142 134 150 142 C 144 152 126 152 120 142 Z" fill="#e88c8c"/>',
    '  <path d="M 118 126 L 150 126" fill="none" stroke="#fdfaf3" stroke-width="4.6"/>',
    '  ' + sparkle(164, 84, 4),
    '  ' + sparkle(38, 166, 3.8),
    '</g>'
  ].join('');

  /* =========================================================
     象 — 甲骨文「象」: 長い鼻を高く上げた象
     ========================================================= */
  var SVG_ZOU = [
    '<g stroke-linecap="round" stroke-linejoin="round">',
    '  <!-- 体 -->',
    '  <ellipse cx="136" cy="112" rx="46" ry="38" fill="#9fc3e0" stroke="#3a332c" stroke-width="5"/>',
    '  <ellipse cx="142" cy="126" rx="34" ry="22" fill="#bce2f2" stroke="#3a332c" stroke-width="3.6"/>',
    '  <!-- 脚 -->',
    '  <rect x="98" y="136" width="20" height="48" rx="9" fill="#9fc3e0" stroke="#3a332c" stroke-width="4.6"/>',
    '  <rect x="122" y="140" width="20" height="44" rx="9" fill="#9fc3e0" stroke="#3a332c" stroke-width="4.6"/>',
    '  <rect x="146" y="136" width="20" height="46" rx="9" fill="#9fc3e0" stroke="#3a332c" stroke-width="4.6"/>',
    '  <rect x="164" y="138" width="18" height="42" rx="8" fill="#9fc3e0" stroke="#3a332c" stroke-width="4.6"/>',
    '  <path d="M 104 180 L 112 180 M 128 180 L 136 180 M 152 178 L 160 178 M 169 176 L 176 176" fill="none" stroke="#fdfaf3" stroke-width="3.4"/>',
    '  <!-- 頭・耳 -->',
    '  <circle cx="86" cy="86" r="32" fill="#9fc3e0" stroke="#3a332c" stroke-width="5"/>',
    '  <path d="M 96 66 C 116 56 130 68 122 88 C 114 102 100 102 92 92 Z" fill="#bce2f2" stroke="#3a332c" stroke-width="4.6"/>',
    '  <path d="M 104 74 C 114 70 118 78 114 88 C 110 94 104 92 102 86 Z" fill="#f8b195" stroke="#3a332c" stroke-width="3.4"/>',
    '  <circle cx="82" cy="80" r="4.4" fill="#3a332c"/>',
    '  <path d="M 74 68 C 80 64 88 64 94 68" fill="none" stroke="#3a332c" stroke-width="3.4"/>',
    '  <!-- 上げた鼻 -->',
    '  <path d="M 70 94 C 48 86 34 68 38 44 C 40 30 56 28 58 42 C 60 58 72 68 86 74" fill="none" stroke="#3a332c" stroke-width="22"/>',
    '  <path d="M 70 94 C 48 86 34 68 38 44 C 40 30 56 28 58 42 C 60 58 72 68 86 74" fill="none" stroke="#9fc3e0" stroke-width="13"/>',
    '  <path d="M 42 36 C 46 32 52 32 54 38" fill="none" stroke="#3a332c" stroke-width="3"/>',
    '  <!-- 牙 -->',
    '  <path d="M 60 104 C 46 110 42 124 56 130 C 60 120 66 114 76 112 Z" fill="#fdfaf3" stroke="#3a332c" stroke-width="4.2"/>',
    '  <!-- しっぽ -->',
    '  <path d="M 178 98 C 184 112 182 128 176 140" fill="none" stroke="#3a332c" stroke-width="6"/>',
    '  <path d="M 176 140 C 170 146 172 152 178 154" fill="none" stroke="#3a332c" stroke-width="5"/>',
    '  ' + sparkle(96, 32, 4),
    '  ' + sparkle(30, 150, 3.6),
    '</g>'
  ].join('');

  /* =========================================================
     賞 — 金文「賞」: 上に賞品の屋根（尚）、下に宝の貝（貝）
     ========================================================= */
  var SVG_HOMERU = [
    '<g stroke-linecap="round" stroke-linejoin="round">',
    '  <!-- 尚: 賞品の屋根と窓 -->',
    '  <path d="M 70 26 C 62 18 50 16 40 20 C 48 29 58 32 70 30 Z" fill="#fae39e" stroke="#3a332c" stroke-width="4"/>',
    '  <path d="M 130 26 C 138 18 150 16 160 20 C 152 29 142 32 130 30 Z" fill="#fae39e" stroke="#3a332c" stroke-width="4"/>',
    '  <path d="M 100 14 C 126 26 154 44 178 60 C 184 66 178 76 168 72 C 142 62 120 56 100 54 C 80 56 58 62 32 72 C 22 76 16 66 22 60 C 46 44 74 26 100 14 Z" fill="#e8b84b" stroke="#3a332c" stroke-width="5"/>',
    '  <path d="M 100 28 C 118 38 136 50 150 58" fill="none" stroke="#fae39e" stroke-width="4"/>',
    '  <rect x="76" y="64" width="48" height="38" rx="10" fill="#fdfaf3" stroke="#3a332c" stroke-width="4.8"/>',
    '  <path d="M 100 70 L 100 96 M 84 83 L 116 83" fill="none" stroke="#b58524" stroke-width="3"/>',
    '  <!-- 貝: 宝の貝がら -->',
    '  <path d="M 100 104 C 126 104 146 120 146 142 C 146 158 136 168 124 168 L 76 168 C 64 168 54 158 54 142 C 54 120 74 104 100 104 Z" fill="#fae39e" stroke="#3a332c" stroke-width="4.8"/>',
    '  <path d="M 74 130 C 90 126 110 126 126 130 M 68 144 C 88 140 112 140 132 144 M 74 156 C 90 153 110 153 126 156" fill="none" stroke="#b58524" stroke-width="3.2"/>',
    '  <path d="M 100 114 L 100 128" fill="none" stroke="#3a332c" stroke-width="4"/>',
    '  <rect x="78" y="165" width="15" height="20" rx="6" fill="#fae39e" stroke="#3a332c" stroke-width="4.4"/>',
    '  <rect x="107" y="165" width="15" height="20" rx="6" fill="#fae39e" stroke="#3a332c" stroke-width="4.4"/>',
    '  ' + sparkle(34, 110, 4.2),
    '  ' + sparkle(168, 110, 4.2),
    '</g>'
  ].join('');

  /* =========================================================
     条 — 部品古文字「夂＋木」: 上の手が細い枝を折り、下に若木
     ========================================================= */
  var SVG_EDA = [
    '<g stroke-linecap="round" stroke-linejoin="round">',
    '  <!-- 夂: 枝をつかむ手 -->',
    '  <path d="M 16 24 C 34 18 56 18 78 26 L 82 66 C 60 74 36 76 18 70 Z" fill="#4d7ea8" stroke="#3a332c" stroke-width="4.8"/>',
    '  <path d="M 30 38 C 44 34 60 34 74 38" fill="none" stroke="#2d5478" stroke-width="3.2"/>',
    '  <ellipse cx="98" cy="48" rx="24" ry="20" fill="#f4dec2" stroke="#3a332c" stroke-width="4.8"/>',
    '  <path d="M 108 34 C 122 26 138 26 150 34 C 140 42 124 42 110 42 Z" fill="#f4dec2" stroke="#3a332c" stroke-width="4.2"/>',
    '  <path d="M 108 58 C 124 60 142 58 156 52 C 144 46 126 46 110 48 Z" fill="#f4dec2" stroke="#3a332c" stroke-width="4.2"/>',
    '  <path d="M 140 40 C 154 32 168 26 178 24" fill="none" stroke="#3a332c" stroke-width="11"/>',
    '  <path d="M 140 40 C 154 32 168 26 178 24" fill="none" stroke="#9e6d43" stroke-width="5.4"/>',
    '  <path d="M 158 32 C 166 16 180 14 184 22 C 182 36 170 42 158 32 Z" fill="#68a365" stroke="#3a332c" stroke-width="4"/>',
    '  <!-- 木: 若木 -->',
    '  <path d="M 56 116 C 46 110 42 104 42 98 C 52 98 60 104 64 110 Z" fill="#8fbf6a" stroke="#3a332c" stroke-width="4"/>',
    '  <path d="M 144 116 C 154 110 158 104 158 98 C 148 98 140 104 136 110 Z" fill="#8fbf6a" stroke="#3a332c" stroke-width="4"/>',
    '  <path d="M 92 130 C 76 118 64 106 56 94" fill="none" stroke="#3a332c" stroke-width="13"/>',
    '  <path d="M 92 130 C 76 118 64 106 56 94" fill="none" stroke="#9e6d43" stroke-width="6.4"/>',
    '  <path d="M 108 124 C 124 114 136 104 144 92" fill="none" stroke="#3a332c" stroke-width="13"/>',
    '  <path d="M 108 124 C 124 114 136 104 144 92" fill="none" stroke="#9e6d43" stroke-width="6.4"/>',
    '  <rect x="90" y="96" width="20" height="88" rx="10" fill="#9e6d43" stroke="#3a332c" stroke-width="4.8"/>',
    '  <ellipse cx="100" cy="86" rx="20" ry="14" fill="#68a365" stroke="#3a332c" stroke-width="4.4"/>',
    '  <path d="M 86 168 C 76 170 68 176 62 182 M 114 168 C 124 170 132 176 138 182" fill="none" stroke="#3a332c" stroke-width="11"/>',
    '  <path d="M 86 168 C 76 170 68 176 62 182 M 114 168 C 124 170 132 176 138 182" fill="none" stroke="#9e6d43" stroke-width="5.4"/>',
    '  ' + sparkle(34, 136, 4),
    '  ' + sparkle(166, 148, 4.2),
    '</g>'
  ].join('');

  /* =========================================================
     状 — 部品古文字「爿＋犬」: 左に割り板、右に犬
     ========================================================= */
  var SVG_SUGATA = [
    '<g stroke-linecap="round" stroke-linejoin="round">',
    '  <!-- 爿: 縦に割った板 -->',
    '  <rect x="14" y="40" width="16" height="128" rx="6" fill="#c9915a" stroke="#3a332c" stroke-width="4.4"/>',
    '  <rect x="26" y="16" width="36" height="170" rx="9" fill="#d4ab82" stroke="#3a332c" stroke-width="4.8"/>',
    '  <path d="M 44 30 C 40 58 48 84 43 112 C 40 136 47 158 44 176" fill="none" stroke="#6b4527" stroke-width="3.4"/>',
    '  <path d="M 34 66 C 40 70 40 78 34 82 M 36 128 C 42 132 42 140 36 144" fill="none" stroke="#6b4527" stroke-width="3"/>',
    '  <!-- 犬: 耳を立てた犬 -->',
    '  <path d="M 168 102 C 182 90 186 72 178 58" fill="none" stroke="#3a332c" stroke-width="14"/>',
    '  <path d="M 168 102 C 182 90 186 72 178 58" fill="none" stroke="#d4ab82" stroke-width="7.4"/>',
    '  <ellipse cx="130" cy="116" rx="40" ry="28" fill="#d4ab82" stroke="#3a332c" stroke-width="4.8"/>',
    '  <rect x="96" y="134" width="17" height="50" rx="8" fill="#d4ab82" stroke="#3a332c" stroke-width="4.6"/>',
    '  <rect x="120" y="136" width="17" height="48" rx="8" fill="#d4ab82" stroke="#3a332c" stroke-width="4.6"/>',
    '  <rect x="144" y="134" width="17" height="48" rx="8" fill="#d4ab82" stroke="#3a332c" stroke-width="4.6"/>',
    '  <rect x="160" y="136" width="16" height="44" rx="8" fill="#d4ab82" stroke="#3a332c" stroke-width="4.6"/>',
    '  <circle cx="146" cy="72" r="24" fill="#d4ab82" stroke="#3a332c" stroke-width="4.8"/>',
    '  <path d="M 128 58 C 116 46 116 32 130 30 C 140 42 140 50 138 58 Z" fill="#9e6d43" stroke="#3a332c" stroke-width="4.2"/>',
    '  <path d="M 156 56 C 162 40 176 34 182 42 C 180 54 170 62 160 64 Z" fill="#9e6d43" stroke="#3a332c" stroke-width="4.2"/>',
    '  <ellipse cx="170" cy="82" rx="14" ry="11" fill="#e8c9a0" stroke="#3a332c" stroke-width="4.2"/>',
    '  <circle cx="180" cy="78" r="4" fill="#3a332c"/>',
    '  <circle cx="152" cy="68" r="4" fill="#3a332c"/>',
    '  <path d="M 168 90 C 174 94 176 100 172 104 C 166 100 164 94 168 90 Z" fill="#e88c8c" stroke="#3a332c" stroke-width="3.2"/>',
    '  <path d="M 120 90 C 132 98 146 102 158 98" fill="none" stroke="#e36846" stroke-width="7"/>',
    '  ' + sparkle(70, 36, 4),
    '  ' + sparkle(96, 172, 3.6),
    '</g>'
  ].join('');

  /* =========================================================
     常 — 金文「常」: 上の屋根（尚）の下に長い布（巾）を垂らす
     ========================================================= */
  var SVG_TSUNE = [
    '<g stroke-linecap="round" stroke-linejoin="round">',
    '  <!-- 尚: 屋根と窓 -->',
    '  <path d="M 70 26 C 62 18 50 16 40 20 C 48 29 58 32 70 30 Z" fill="#fae39e" stroke="#3a332c" stroke-width="4"/>',
    '  <path d="M 130 26 C 138 18 150 16 160 20 C 152 29 142 32 130 30 Z" fill="#fae39e" stroke="#3a332c" stroke-width="4"/>',
    '  <path d="M 100 14 C 126 26 154 44 178 60 C 184 66 178 76 168 72 C 142 62 120 56 100 54 C 80 56 58 62 32 72 C 22 76 16 66 22 60 C 46 44 74 26 100 14 Z" fill="#4d7ea8" stroke="#3a332c" stroke-width="5"/>',
    '  <path d="M 100 28 C 118 38 136 50 150 58" fill="none" stroke="#5fa8cc" stroke-width="4"/>',
    '  <rect x="76" y="62" width="48" height="40" rx="10" fill="#fdfaf3" stroke="#3a332c" stroke-width="4.8"/>',
    '  <path d="M 100 68 L 100 96 M 84 82 L 116 82" fill="none" stroke="#b58524" stroke-width="3"/>',
    '  <!-- 巾: 垂れ布 -->',
    '  <circle cx="46" cy="111" r="9" fill="#e8b84b" stroke="#3a332c" stroke-width="4"/>',
    '  <circle cx="154" cy="111" r="9" fill="#e8b84b" stroke="#3a332c" stroke-width="4"/>',
    '  <rect x="46" y="104" width="108" height="14" rx="7" fill="#9e6d43" stroke="#3a332c" stroke-width="4.6"/>',
    '  <path d="M 58 116 C 56 144 58 168 62 182 C 76 176 88 188 100 180 C 112 188 126 176 140 182 C 142 166 144 142 142 116 Z" fill="#e88c8c" stroke="#3a332c" stroke-width="4.8"/>',
    '  <path d="M 100 118 C 98 140 102 162 100 180 M 78 122 C 76 140 78 158 80 174 M 122 122 C 124 140 122 158 120 174" fill="none" stroke="#b5372a" stroke-width="3.4"/>',
    '  ' + sparkle(34, 74, 4),
    '  ' + sparkle(168, 146, 4),
    '</g>'
  ].join('');

  /* =========================================================
     情 — 部品古文字「忄＋青」: 左に心、右に芽生え（生）と青い玉（丹）
     ========================================================= */
  var SVG_NASake = [
    '<g stroke-linecap="round" stroke-linejoin="round">',
    '  <!-- 忄: 心 -->',
    '  <path d="M 18 40 C 22 32 30 30 36 34 C 30 42 24 46 18 40 Z" fill="#f8b195" stroke="#3a332c" stroke-width="4"/>',
    '  <path d="M 46 40 C 50 32 58 32 62 38 C 56 46 50 48 46 40 Z" fill="#f8b195" stroke="#3a332c" stroke-width="4"/>',
    '  <path d="M 38 124 C 22 112 16 96 22 84 C 27 74 37 76 41 84 C 45 76 55 76 59 86 C 63 98 55 112 44 124 L 41 128 Z" fill="#e88c8c" stroke="#3a332c" stroke-width="4.8"/>',
    '  <path d="M 26 98 L 33 98 L 38 86 L 44 108 L 48 98 L 54 98" fill="none" stroke="#fdfaf3" stroke-width="3.4"/>',
    '  <!-- 生: 芽生え -->',
    '  <path d="M 118 52 C 100 48 90 36 92 24 C 106 28 116 38 122 50 Z" fill="#8fbf6a" stroke="#3a332c" stroke-width="4.2"/>',
    '  <path d="M 128 46 C 146 42 158 32 160 20 C 144 22 132 32 126 44 Z" fill="#68a365" stroke="#3a332c" stroke-width="4.2"/>',
    '  <circle cx="122" cy="22" r="7" fill="#b5dcb0" stroke="#3a332c" stroke-width="4"/>',
    '  <rect x="116" y="20" width="14" height="60" rx="7" fill="#68a365" stroke="#3a332c" stroke-width="4.6"/>',
    '  <rect x="70" y="78" width="110" height="14" rx="7" fill="#9e6d43" stroke="#3a332c" stroke-width="4.6"/>',
    '  <!-- 丹: 青い玉 -->',
    '  <rect x="84" y="100" width="84" height="80" rx="22" fill="#5fa8cc" stroke="#3a332c" stroke-width="4.8"/>',
    '  <rect x="98" y="114" width="56" height="52" rx="14" fill="#bce2f2" stroke="#3a332c" stroke-width="3.6"/>',
    '  <circle cx="126" cy="140" r="10" fill="#e8b84b" stroke="#3a332c" stroke-width="3.4"/>',
    '  ' + sparkle(66, 40, 4),
    '  ' + sparkle(168, 92, 3.8),
    '</g>'
  ].join('');

  /* =========================================================
     織 — 甲骨文「織」: 左に糸巻き（糸）、右に機織り機と布（戠）
     ========================================================= */
  var SVG_ORU = [
    '<g stroke-linecap="round" stroke-linejoin="round">',
    '  <!-- 糸: 糸巻き -->',
    '  <rect x="20" y="14" width="34" height="12" rx="6" fill="#9e6d43" stroke="#3a332c" stroke-width="4.2"/>',
    '  <path d="M 28 28 C 14 42 16 66 32 70 C 48 66 50 46 38 28 Z" fill="#9fc3e0" stroke="#3a332c" stroke-width="4.4"/>',
    '  <path d="M 32 78 C 16 92 18 116 34 120 C 50 116 52 96 40 78 Z" fill="#9fc3e0" stroke="#3a332c" stroke-width="4.4"/>',
    '  <path d="M 34 128 C 20 142 22 162 34 174 C 46 164 48 142 38 128 Z" fill="#5fa8cc" stroke="#3a332c" stroke-width="4.4"/>',
    '  <path d="M 22 46 C 30 50 38 50 46 46 M 26 96 C 34 100 42 100 48 96" fill="none" stroke="#3a332c" stroke-width="3.2"/>',
    '  <path d="M 36 28 C 28 46 44 62 36 80 C 28 98 44 116 36 134 C 28 152 40 166 38 176" fill="none" stroke="#2d5478" stroke-width="3.4"/>',
    '  <path d="M 50 110 C 64 106 74 106 84 100" fill="none" stroke="#5fa8cc" stroke-width="4.4"/>',
    '  <!-- 戠: 機織り機 -->',
    '  <rect x="80" y="22" width="14" height="162" rx="6" fill="#9e6d43" stroke="#3a332c" stroke-width="4.8"/>',
    '  <rect x="166" y="22" width="14" height="162" rx="6" fill="#9e6d43" stroke="#3a332c" stroke-width="4.8"/>',
    '  <rect x="78" y="22" width="104" height="16" rx="6" fill="#9e6d43" stroke="#3a332c" stroke-width="4.6"/>',
    '  <rect x="78" y="168" width="104" height="16" rx="6" fill="#9e6d43" stroke="#3a332c" stroke-width="4.6"/>',
    '  <rect x="96" y="42" width="68" height="122" fill="#e88c8c" stroke="#3a332c" stroke-width="4.6"/>',
    '  <path d="M 112 44 L 112 162 M 128 44 L 128 162 M 144 44 L 144 162 M 98 72 L 162 72 M 98 102 L 162 102 M 98 132 L 162 132" fill="none" stroke="#fae39e" stroke-width="3.4"/>',
    '  <path d="M 96 106 C 116 94 146 94 166 106 C 146 114 116 114 96 106 Z" fill="#cbd4db" stroke="#3a332c" stroke-width="4.2"/>',
    '  <path d="M 166 106 C 176 100 180 110 176 118" fill="none" stroke="#5fa8cc" stroke-width="4.4"/>',
    '  ' + sparkle(58, 150, 4),
    '  ' + sparkle(62, 28, 3.6),
    '</g>'
  ].join('');

  /* =========================================================
     職 — 小篆「職」: 左に耳（耳）、右に鐘（音）と戈（戈）
     ========================================================= */
  var SVG_SHOKU = [
    '<g stroke-linecap="round" stroke-linejoin="round">',
    '  <!-- 耳 -->',
    '  <path d="M 44 26 C 22 30 14 54 20 78 C 26 98 42 108 46 128 C 48 142 40 154 28 156 C 34 170 54 176 66 162 C 78 148 74 122 64 104 C 56 90 50 78 52 64 C 54 52 66 52 68 62" fill="#f4dec2" stroke="#3a332c" stroke-width="4.8"/>',
    '  <path d="M 40 54 C 32 66 34 82 44 94 C 54 106 58 120 54 134" fill="none" stroke="#d4ab82" stroke-width="4"/>',
    '  <path d="M 28 156 C 34 162 42 164 50 160" fill="none" stroke="#d4ab82" stroke-width="3.2"/>',
    '  <!-- 音: 鐘 -->',
    '  <rect x="112" y="16" width="16" height="13" rx="6" fill="#e8b84b" stroke="#3a332c" stroke-width="4.2"/>',
    '  <path d="M 98 72 C 96 44 106 26 120 26 C 134 26 144 44 142 72 Z" fill="#e8b84b" stroke="#3a332c" stroke-width="4.8"/>',
    '  <path d="M 106 44 L 134 44 M 108 56 L 132 56" fill="none" stroke="#b58524" stroke-width="3.2"/>',
    '  <circle cx="120" cy="80" r="7" fill="#fae39e" stroke="#3a332c" stroke-width="3.6"/>',
    '  <!-- 戈: ほこ -->',
    '  <path d="M 96 182 C 110 150 132 116 152 86" fill="none" stroke="#3a332c" stroke-width="13"/>',
    '  <path d="M 96 182 C 110 150 132 116 152 86" fill="none" stroke="#9e6d43" stroke-width="6.6"/>',
    '  <path d="M 138 82 C 154 66 168 56 180 56 C 178 76 166 94 148 102 Z" fill="#cbd4db" stroke="#3a332c" stroke-width="4.6"/>',
    '  <path d="M 132 116 C 146 122 160 118 168 108" fill="none" stroke="#3a332c" stroke-width="5"/>',
    '  ' + sparkle(24, 40, 3.8),
    '  ' + sparkle(164, 144, 4),
    '</g>'
  ].join('');

  /* =========================================================
     制 — 金文「制」: 刀で木の枝を切り整える
     ========================================================= */
  var SVG_TADASU = [
    '<g stroke-linecap="round" stroke-linejoin="round">',
    '  <!-- 未: 切り整える木 -->',
    '  <path d="M 78 34 C 78 18 92 14 96 26 C 108 14 122 22 116 34 Z" fill="#68a365" stroke="#3a332c" stroke-width="4.2"/>',
    '  <path d="M 76 58 C 60 52 48 44 40 34" fill="none" stroke="#3a332c" stroke-width="12"/>',
    '  <path d="M 76 58 C 60 52 48 44 40 34" fill="none" stroke="#9e6d43" stroke-width="6"/>',
    '  <path d="M 94 52 C 110 46 122 38 130 28" fill="none" stroke="#3a332c" stroke-width="12"/>',
    '  <path d="M 94 52 C 110 46 122 38 130 28" fill="none" stroke="#9e6d43" stroke-width="6"/>',
    '  <rect x="48" y="66" width="76" height="14" rx="7" fill="#d4ab82" stroke="#3a332c" stroke-width="4.6"/>',
    '  <rect x="76" y="34" width="20" height="148" rx="10" fill="#9e6d43" stroke="#3a332c" stroke-width="4.8"/>',
    '  <path d="M 84 58 C 82 90 88 122 84 154" fill="none" stroke="#6b4527" stroke-width="3.2"/>',
    '  <path d="M 78 168 C 64 172 54 178 46 184 M 94 168 C 108 172 118 178 126 184" fill="none" stroke="#3a332c" stroke-width="12"/>',
    '  <path d="M 78 168 C 64 172 54 178 46 184 M 94 168 C 108 172 118 178 126 184" fill="none" stroke="#9e6d43" stroke-width="6"/>',
    '  <!-- 刀: 木を整える刃 -->',
    '  <rect x="122" y="20" width="26" height="30" rx="10" fill="#9e6d43" stroke="#3a332c" stroke-width="4.6"/>',
    '  <path d="M 134 34 C 160 40 176 60 178 88 C 180 112 168 136 150 150 C 154 118 150 80 134 34 Z" fill="#cbd4db" stroke="#3a332c" stroke-width="4.8"/>',
    '  <path d="M 148 60 C 160 82 164 108 158 132" fill="none" stroke="#8e9aa3" stroke-width="3.4"/>',
    '  <path d="M 118 116 C 112 120 110 126 114 130 C 122 128 124 122 122 116 Z" fill="#d4ab82" stroke="#3a332c" stroke-width="3.6"/>',
    '  <path d="M 108 140 C 102 144 100 150 104 154 C 112 152 114 146 112 140 Z" fill="#d4ab82" stroke="#3a332c" stroke-width="3.6"/>',
    '  ' + sparkle(122, 150, 4),
    '  ' + sparkle(52, 26, 3.8),
    '</g>'
  ].join('');

  /* =========================================================
     性 — 部品古文字「忄＋生」: 左に心、右に土から伸びる芽（生）
     ========================================================= */
  var SVG_SEI = [
    '<g stroke-linecap="round" stroke-linejoin="round">',
    '  <!-- 忄: 心 -->',
    '  <path d="M 18 40 C 22 32 30 30 36 34 C 30 42 24 46 18 40 Z" fill="#f8b195" stroke="#3a332c" stroke-width="4"/>',
    '  <path d="M 46 40 C 50 32 58 32 62 38 C 56 46 50 48 46 40 Z" fill="#f8b195" stroke="#3a332c" stroke-width="4"/>',
    '  <path d="M 38 124 C 22 112 16 96 22 84 C 27 74 37 76 41 84 C 45 76 55 76 59 86 C 63 98 55 112 44 124 L 41 128 Z" fill="#e88c8c" stroke="#3a332c" stroke-width="4.8"/>',
    '  <path d="M 26 98 L 33 98 L 38 86 L 44 108 L 48 98 L 54 98" fill="none" stroke="#fdfaf3" stroke-width="3.4"/>',
    '  <!-- 生: 土から伸びる芽 -->',
    '  <rect x="68" y="166" width="116" height="18" rx="9" fill="#9e6d43" stroke="#3a332c" stroke-width="4.6"/>',
    '  <rect x="118" y="30" width="16" height="138" rx="8" fill="#68a365" stroke="#3a332c" stroke-width="4.8"/>',
    '  <path d="M 120 50 C 102 48 88 38 84 22 C 102 22 116 32 122 46 Z" fill="#8fbf6a" stroke="#3a332c" stroke-width="4.4"/>',
    '  <path d="M 132 42 C 150 38 162 28 166 16 C 150 16 138 26 132 38 Z" fill="#68a365" stroke="#3a332c" stroke-width="4.4"/>',
    '  <circle cx="126" cy="24" r="9" fill="#b5dcb0" stroke="#3a332c" stroke-width="4"/>',
    '  <path d="M 118 98 C 100 98 86 90 78 78 C 96 76 112 84 120 94 Z" fill="#8fbf6a" stroke="#3a332c" stroke-width="4.4"/>',
    '  <path d="M 134 114 C 152 112 166 102 172 90 C 156 90 140 98 132 108 Z" fill="#68a365" stroke="#3a332c" stroke-width="4.4"/>',
    '  <path d="M 176 32 C 184 42 184 56 176 66" fill="none" stroke="#e8b84b" stroke-width="4.2"/>',
    '  ' + sparkle(76, 140, 4),
    '  ' + sparkle(168, 150, 3.8),
    '</g>'
  ].join('');

  /* =========================================================
     勢 — 小篆「勢」: 上で土に木を植える両手（埶）、下に力強い腕（力）
     ========================================================= */
  var SVG_IKIOI = [
    '<g stroke-linecap="round" stroke-linejoin="round">',
    '  <!-- 埶: 木を植える -->',
    '  <path d="M 96 42 C 78 40 64 30 60 20 C 78 18 94 28 100 38 Z" fill="#68a365" stroke="#3a332c" stroke-width="4.2"/>',
    '  <path d="M 104 36 C 122 32 136 22 140 16 C 124 16 108 22 102 32 Z" fill="#8fbf6a" stroke="#3a332c" stroke-width="4.2"/>',
    '  <circle cx="100" cy="22" r="8" fill="#b5dcb0" stroke="#3a332c" stroke-width="4"/>',
    '  <rect x="92" y="28" width="16" height="88" rx="8" fill="#9e6d43" stroke="#3a332c" stroke-width="4.8"/>',
    '  <path d="M 62 112 C 78 96 122 96 138 112 C 128 122 72 122 62 112 Z" fill="#9e6d43" stroke="#3a332c" stroke-width="4.6"/>',
    '  <path d="M 14 84 C 18 70 34 64 48 70 L 48 104 C 36 112 20 104 14 84 Z" fill="#4d7ea8" stroke="#3a332c" stroke-width="4.8"/>',
    '  <ellipse cx="62" cy="90" rx="19" ry="15" fill="#f4dec2" stroke="#3a332c" stroke-width="4.6"/>',
    '  <path d="M 70 82 C 80 80 88 84 92 90 C 84 94 76 94 70 92 Z" fill="#f4dec2" stroke="#3a332c" stroke-width="4"/>',
    '  <path d="M 186 84 C 182 70 166 64 152 70 L 152 104 C 164 112 180 104 186 84 Z" fill="#68a365" stroke="#3a332c" stroke-width="4.8"/>',
    '  <ellipse cx="138" cy="90" rx="19" ry="15" fill="#f4dec2" stroke="#3a332c" stroke-width="4.6"/>',
    '  <path d="M 130 82 C 120 80 112 84 108 90 C 116 94 124 94 130 92 Z" fill="#f4dec2" stroke="#3a332c" stroke-width="4"/>',
    '  <!-- 力: 力こぶの腕 -->',
    '  <path d="M 40 180 C 30 166 30 148 42 138 C 50 130 62 126 74 126 C 90 126 104 134 114 146 C 120 136 124 124 126 112 C 128 100 144 96 152 106 C 162 118 158 136 150 148 C 142 162 128 172 110 178 C 94 184 76 184 60 184 C 52 184 46 182 40 180 Z" fill="#f4dec2" stroke="#3a332c" stroke-width="4.8"/>',
    '  <path d="M 28 128 C 24 140 24 156 30 170 C 34 176 42 180 48 180 L 52 132 C 44 128 34 126 28 128 Z" fill="#4d7ea8" stroke="#3a332c" stroke-width="4.8"/>',
    '  <path d="M 60 152 C 74 144 90 144 104 152" fill="none" stroke="#d4ab82" stroke-width="3.6"/>',
    '  <path d="M 112 156 C 116 152 120 148 122 142" fill="none" stroke="#3a332c" stroke-width="3.8"/>',
    '  <path d="M 134 104 C 140 100 148 102 152 108 M 130 112 C 138 110 146 112 150 118" fill="none" stroke="#3a332c" stroke-width="3.4"/>',
    '  <path d="M 20 134 C 14 144 14 158 20 168 M 170 108 C 178 120 178 136 172 148" fill="none" stroke="#e8b84b" stroke-width="4.2"/>',
    '  ' + sparkle(26, 108, 4),
    '  ' + sparkle(174, 108, 4),
    '</g>'
  ].join('');

  /* =========================================================
     精 — 小篆「精」: 左に稲穂（米）、右に芽（生）と青い玉（丹）
     ========================================================= */
  var SVG_SEISHIN = [
    '<g stroke-linecap="round" stroke-linejoin="round">',
    '  <!-- 米: 稲穂 -->',
    '  <rect x="34" y="18" width="12" height="166" rx="6" fill="#c9915a" stroke="#3a332c" stroke-width="4.6"/>',
    '  <ellipse cx="26" cy="34" rx="8" ry="13" fill="#fae39e" stroke="#3a332c" stroke-width="4.2"/>',
    '  <ellipse cx="52" cy="30" rx="8" ry="13" fill="#fae39e" stroke="#3a332c" stroke-width="4.2"/>',
    '  <ellipse cx="24" cy="68" rx="8" ry="13" fill="#fae39e" stroke="#3a332c" stroke-width="4.2"/>',
    '  <ellipse cx="54" cy="64" rx="8" ry="13" fill="#fae39e" stroke="#3a332c" stroke-width="4.2"/>',
    '  <ellipse cx="24" cy="104" rx="8" ry="13" fill="#fae39e" stroke="#3a332c" stroke-width="4.2"/>',
    '  <ellipse cx="54" cy="108" rx="8" ry="13" fill="#fae39e" stroke="#3a332c" stroke-width="4.2"/>',
    '  <ellipse cx="28" cy="144" rx="8" ry="13" fill="#fae39e" stroke="#3a332c" stroke-width="4.2"/>',
    '  <ellipse cx="52" cy="150" rx="8" ry="13" fill="#fae39e" stroke="#3a332c" stroke-width="4.2"/>',
    '  <path d="M 30 88 L 52 92 M 30 126 L 52 130" fill="none" stroke="#e36846" stroke-width="4.4"/>',
    '  <!-- 青: 芽生えと青い玉 -->',
    '  <path d="M 120 50 C 102 46 92 34 94 22 C 108 26 118 36 124 48 Z" fill="#8fbf6a" stroke="#3a332c" stroke-width="4.2"/>',
    '  <path d="M 130 44 C 148 40 160 30 162 18 C 146 20 134 30 128 42 Z" fill="#68a365" stroke="#3a332c" stroke-width="4.2"/>',
    '  <circle cx="124" cy="22" r="7" fill="#b5dcb0" stroke="#3a332c" stroke-width="4"/>',
    '  <rect x="118" y="20" width="14" height="58" rx="7" fill="#68a365" stroke="#3a332c" stroke-width="4.6"/>',
    '  <rect x="74" y="78" width="108" height="14" rx="7" fill="#9e6d43" stroke="#3a332c" stroke-width="4.6"/>',
    '  <rect x="86" y="100" width="84" height="80" rx="22" fill="#5fa8cc" stroke="#3a332c" stroke-width="4.8"/>',
    '  <rect x="100" y="114" width="56" height="52" rx="14" fill="#bce2f2" stroke="#3a332c" stroke-width="3.6"/>',
    '  <circle cx="128" cy="140" r="10" fill="#e8b84b" stroke="#3a332c" stroke-width="3.4"/>',
    '  ' + sparkle(68, 36, 4),
    '  ' + sparkle(168, 94, 3.8),
    '</g>'
  ].join('');

  /* =========================================================
     製 — 部品古文字「制＋衣」: 上で布を裁ち、下に仕立てた着物（衣）
     ========================================================= */
  var SVG_SEISEI = [
    '<g stroke-linecap="round" stroke-linejoin="round">',
    '  <!-- 制: 裁つ布と刃 -->',
    '  <rect x="26" y="26" width="76" height="76" rx="10" fill="#d4ab82" stroke="#3a332c" stroke-width="4.8"/>',
    '  <path d="M 36 44 C 54 40 72 44 90 54 M 34 66 C 56 60 74 66 92 78" fill="none" stroke="#6b4527" stroke-width="3"/>',
    '  <path d="M 42 38 L 86 34 L 92 74 L 46 80 Z" fill="#e88c8c" stroke="#3a332c" stroke-width="4.2"/>',
    '  <path d="M 46 50 L 88 46 M 48 64 L 90 60" fill="none" stroke="#fae39e" stroke-width="3.2"/>',
    '  <path d="M 84 34 L 92 74" fill="none" stroke="#b5372a" stroke-width="3"/>',
    '  <rect x="114" y="18" width="24" height="30" rx="9" fill="#9e6d43" stroke="#3a332c" stroke-width="4.6"/>',
    '  <path d="M 128 24 C 158 28 178 48 182 76 C 160 86 140 78 128 64 Z" fill="#cbd4db" stroke="#3a332c" stroke-width="4.8"/>',
    '  <path d="M 140 40 C 154 48 164 58 170 68" fill="none" stroke="#8e9aa3" stroke-width="3.2"/>',
    '  <!-- 衣: 仕立てた着物 -->',
    '  <path d="M 82 108 L 118 108 L 140 132 L 156 164 L 142 184 L 58 184 L 44 164 L 60 132 Z" fill="#4d7ea8" stroke="#3a332c" stroke-width="4.8"/>',
    '  <path d="M 62 130 C 42 138 28 156 24 176 C 36 184 50 184 60 178 Z" fill="#4d7ea8" stroke="#3a332c" stroke-width="4.6"/>',
    '  <path d="M 138 130 C 158 138 172 156 176 176 C 164 184 150 184 140 178 Z" fill="#4d7ea8" stroke="#3a332c" stroke-width="4.6"/>',
    '  <path d="M 88 108 L 100 128 L 112 108" fill="none" stroke="#fdfaf3" stroke-width="5"/>',
    '  <path d="M 92 108 L 100 122 L 108 108" fill="none" stroke="#3a332c" stroke-width="3.2"/>',
    '  <rect x="56" y="150" width="88" height="14" rx="7" fill="#e36846" stroke="#3a332c" stroke-width="4.2"/>',
    '  <path d="M 82 164 C 80 172 80 178 82 184 M 118 164 C 120 172 120 178 118 184" fill="none" stroke="#2d5478" stroke-width="3.2"/>',
    '  ' + sparkle(34, 22, 4),
    '  ' + sparkle(172, 126, 4),
    '</g>'
  ].join('');

  /* =========================================================
     税 — 部品古文字「禾＋兌」: 左に稲（禾）、右に口を開く人（兌）
     ========================================================= */
  var SVG_ZEI = [
    '<g stroke-linecap="round" stroke-linejoin="round">',
    '  <!-- 禾: 実った稲 -->',
    '  <path d="M 44 184 C 40 140 44 96 52 56 C 54 44 56 34 58 28" fill="none" stroke="#3a332c" stroke-width="13"/>',
    '  <path d="M 44 184 C 40 140 44 96 52 56 C 54 44 56 34 58 28" fill="none" stroke="#c9915a" stroke-width="7"/>',
    '  <ellipse cx="58" cy="30" rx="8" ry="12" fill="#fae39e" stroke="#3a332c" stroke-width="4"/>',
    '  <ellipse cx="50" cy="46" rx="8" ry="12" fill="#fae39e" stroke="#3a332c" stroke-width="4"/>',
    '  <ellipse cx="64" cy="48" rx="8" ry="12" fill="#fae39e" stroke="#3a332c" stroke-width="4"/>',
    '  <ellipse cx="56" cy="62" rx="8" ry="12" fill="#fae39e" stroke="#3a332c" stroke-width="4"/>',
    '  <path d="M 42 122 C 28 116 18 104 16 90 C 30 94 42 104 48 116 Z" fill="#e8b84b" stroke="#3a332c" stroke-width="4.2"/>',
    '  <path d="M 48 102 C 62 98 72 90 78 78 C 64 76 52 84 46 96 Z" fill="#fae39e" stroke="#3a332c" stroke-width="4.2"/>',
    '  <!-- 兌: 口を開いて喜ぶ -->',
    '  <path d="M 110 30 C 100 28 92 24 88 18 C 100 16 108 22 114 26 Z" fill="#e8b84b" stroke="#3a332c" stroke-width="4.2"/>',
    '  <path d="M 142 30 C 152 28 160 24 164 18 C 152 16 144 22 138 26 Z" fill="#e8b84b" stroke="#3a332c" stroke-width="4.2"/>',
    '  <rect x="98" y="46" width="76" height="56" rx="20" fill="#fdfaf3" stroke="#3a332c" stroke-width="4.8"/>',
    '  <ellipse cx="136" cy="76" rx="24" ry="14" fill="#3a332c"/>',
    '  <path d="M 124 82 C 132 74 144 74 150 82 C 144 90 128 90 124 82 Z" fill="#e88c8c"/>',
    '  <path d="M 118 66 L 154 66" fill="none" stroke="#fdfaf3" stroke-width="5"/>',
    '  <circle cx="84" cy="58" r="9" fill="#fae39e" stroke="#3a332c" stroke-width="3.8"/>',
    '  <rect x="81" y="55" width="6" height="6" fill="#b58524"/>',
    '  <path d="M 106 114 C 100 138 96 162 96 180 L 114 180 C 114 158 118 136 124 116 Z" fill="#4d7ea8" stroke="#3a332c" stroke-width="4.6"/>',
    '  <path d="M 146 114 C 152 138 156 162 156 180 L 174 180 C 174 156 168 134 160 114 Z" fill="#4d7ea8" stroke="#3a332c" stroke-width="4.6"/>',
    '  <path d="M 92 176 C 100 172 112 174 116 182 L 92 184 Z" fill="#9e6d43" stroke="#3a332c" stroke-width="4"/>',
    '  <path d="M 172 176 C 164 172 152 174 148 182 L 172 184 Z" fill="#9e6d43" stroke="#3a332c" stroke-width="4"/>',
    '  ' + sparkle(34, 158, 4),
    '  ' + sparkle(180, 42, 3.6),
    '</g>'
  ].join('');

  /* =========================================================
     責 — 小篆「責」: 上に棘のある枝（朿）、下に貝（貝）
     ========================================================= */
  var SVG_SEKI = [
    '<g stroke-linecap="round" stroke-linejoin="round">',
    '  <!-- 朿: とげのある枝 -->',
    '  <path d="M 94 28 C 94 18 101 14 108 17 C 112 21 110 26 108 30 Z" fill="#9e6d43" stroke="#3a332c" stroke-width="4.4"/>',
    '  <path d="M 94 34 L 66 38 L 94 50 Z" fill="#c9915a" stroke="#3a332c" stroke-width="4.2"/>',
    '  <path d="M 94 64 L 70 68 L 94 80 Z" fill="#c9915a" stroke="#3a332c" stroke-width="4.2"/>',
    '  <path d="M 108 34 L 136 38 L 108 50 Z" fill="#c9915a" stroke="#3a332c" stroke-width="4.2"/>',
    '  <path d="M 108 64 L 134 68 L 108 80 Z" fill="#c9915a" stroke="#3a332c" stroke-width="4.2"/>',
    '  <rect x="94" y="20" width="14" height="82" rx="7" fill="#9e6d43" stroke="#3a332c" stroke-width="4.8"/>',
    '  <!-- 貝: 貝がら -->',
    '  <path d="M 100 104 C 126 104 146 120 146 142 C 146 158 136 168 124 168 L 76 168 C 64 168 54 158 54 142 C 54 120 74 104 100 104 Z" fill="#fae39e" stroke="#3a332c" stroke-width="4.8"/>',
    '  <path d="M 74 130 C 90 126 110 126 126 130 M 68 144 C 88 140 112 140 132 144 M 74 156 C 90 153 110 153 126 156" fill="none" stroke="#b58524" stroke-width="3.2"/>',
    '  <path d="M 100 114 L 100 128" fill="none" stroke="#3a332c" stroke-width="4"/>',
    '  <rect x="78" y="165" width="15" height="20" rx="6" fill="#fae39e" stroke="#3a332c" stroke-width="4.4"/>',
    '  <rect x="107" y="165" width="15" height="20" rx="6" fill="#fae39e" stroke="#3a332c" stroke-width="4.4"/>',
    '  ' + sparkle(36, 112, 4.2),
    '  ' + sparkle(166, 112, 4.2),
    '</g>'
  ].join('');

  /* =========================================================
     績 — 部品古文字「糸＋丰＋貝」: 左に糸巻き、右上に三本の穂（丰）、右下に貝（貝）
     ========================================================= */
  var SVG_SEISEKI = [
    '<g stroke-linecap="round" stroke-linejoin="round">',
    '  <!-- 糸: 糸巻き -->',
    '  <rect x="16" y="16" width="34" height="12" rx="6" fill="#9e6d43" stroke="#3a332c" stroke-width="4.2"/>',
    '  <path d="M 24 30 C 10 44 12 68 28 72 C 44 68 46 48 34 30 Z" fill="#9fc3e0" stroke="#3a332c" stroke-width="4.4"/>',
    '  <path d="M 28 80 C 12 94 14 118 30 122 C 46 118 48 98 36 80 Z" fill="#9fc3e0" stroke="#3a332c" stroke-width="4.4"/>',
    '  <path d="M 30 130 C 16 144 18 164 30 176 C 42 166 44 144 34 130 Z" fill="#5fa8cc" stroke="#3a332c" stroke-width="4.4"/>',
    '  <path d="M 18 48 C 26 52 34 52 42 48 M 22 98 C 30 102 38 102 44 98" fill="none" stroke="#3a332c" stroke-width="3.2"/>',
    '  <!-- 丰: 三本の穂 -->',
    '  <rect x="121" y="14" width="14" height="52" rx="7" fill="#c9915a" stroke="#3a332c" stroke-width="4.6"/>',
    '  <rect x="98" y="16" width="60" height="12" rx="6" fill="#e8b84b" stroke="#3a332c" stroke-width="4.2"/>',
    '  <rect x="92" y="30" width="74" height="12" rx="6" fill="#e8b84b" stroke="#3a332c" stroke-width="4.2"/>',
    '  <rect x="100" y="44" width="60" height="12" rx="6" fill="#e8b84b" stroke="#3a332c" stroke-width="4.2"/>',
    '  <!-- 貝: 貝がら -->',
    '  <path d="M 128 66 C 160 66 180 86 180 112 C 180 132 168 146 152 146 L 104 146 C 88 146 76 132 76 112 C 76 86 96 66 128 66 Z" fill="#fae39e" stroke="#3a332c" stroke-width="4.8"/>',
    '  <path d="M 96 100 C 114 96 142 96 160 100 M 90 116 C 112 112 144 112 166 116 M 98 130 C 116 127 140 127 158 130" fill="none" stroke="#b58524" stroke-width="3.2"/>',
    '  <path d="M 128 76 L 128 92" fill="none" stroke="#3a332c" stroke-width="4"/>',
    '  <rect x="102" y="144" width="16" height="38" rx="7" fill="#fae39e" stroke="#3a332c" stroke-width="4.4"/>',
    '  <rect x="138" y="144" width="16" height="38" rx="7" fill="#fae39e" stroke="#3a332c" stroke-width="4.4"/>',
    '  <path d="M 88 96 C 114 112 144 120 172 122" fill="none" stroke="#5fa8cc" stroke-width="4.4"/>',
    '  ' + sparkle(54, 76, 4),
    '  ' + sparkle(176, 52, 3.6),
    '</g>'
  ].join('');

  /* =========================================================
     接 — 部品古文字「扌＋妾」: 左からのばす手（扌）と、立ち女（妾）が手を結ぶ
     ========================================================= */
  var SVG_TSUGU = [
    '<g stroke-linecap="round" stroke-linejoin="round">',
    '  <!-- 扌: のばす手 -->',
    '  <rect x="18" y="36" width="10" height="44" rx="5" fill="#f4dec2" stroke="#3a332c" stroke-width="4.2"/>',
    '  <rect x="32" y="30" width="10" height="50" rx="5" fill="#f4dec2" stroke="#3a332c" stroke-width="4.2"/>',
    '  <rect x="46" y="38" width="10" height="42" rx="5" fill="#f4dec2" stroke="#3a332c" stroke-width="4.2"/>',
    '  <rect x="16" y="74" width="46" height="44" rx="16" fill="#f4dec2" stroke="#3a332c" stroke-width="4.8"/>',
    '  <ellipse cx="60" cy="90" rx="8" ry="13" fill="#f4dec2" stroke="#3a332c" stroke-width="4.2"/>',
    '  <path d="M 30 108 C 38 112 48 112 54 108" fill="none" stroke="#d4ab82" stroke-width="3.2"/>',
    '  <rect x="16" y="116" width="44" height="22" rx="8" fill="#4d7ea8" stroke="#3a332c" stroke-width="4.6"/>',
    '  <rect x="16" y="136" width="46" height="46" rx="10" fill="#9fc3e0" stroke="#3a332c" stroke-width="4.6"/>',
    '  <!-- 妾: 立つ女 -->',
    '  <circle cx="124" cy="46" r="20" fill="#f4dec2" stroke="#3a332c" stroke-width="4.8"/>',
    '  <path d="M 104 44 C 104 28 120 20 136 28 C 146 32 146 44 142 50 C 134 40 120 40 108 48 Z" fill="#3a332c" stroke="#3a332c" stroke-width="4"/>',
    '  <circle cx="140" cy="23" r="9" fill="#3a332c" stroke="#3a332c" stroke-width="4"/>',
    '  <path d="M 146 20 L 165 16" fill="none" stroke="#e8b84b" stroke-width="4.4"/>',
    '  <circle cx="166" cy="18" r="4" fill="#e8b84b" stroke="#3a332c" stroke-width="2.4"/>',
    '  <circle cx="131" cy="46" r="3" fill="#3a332c"/>',
    '  <path d="M 126 54 C 130 58 136 58 140 54" fill="none" stroke="#3a332c" stroke-width="3.2"/>',
    '  <path d="M 106 68 C 94 84 88 118 82 152 L 74 182 C 96 186 152 186 174 182 L 166 152 C 160 118 154 84 142 68 Z" fill="#e88c8c" stroke="#3a332c" stroke-width="4.8"/>',
    '  <path d="M 112 68 L 124 92 L 136 68" fill="none" stroke="#fdfaf3" stroke-width="4.6"/>',
    '  <rect x="90" y="114" width="70" height="14" rx="7" fill="#fae39e" stroke="#3a332c" stroke-width="4.2"/>',
    '  <path d="M 100 88 C 82 96 68 108 58 122 C 68 132 84 136 98 128 Z" fill="#e88c8c" stroke="#3a332c" stroke-width="4.6"/>',
    '  <circle cx="56" cy="124" r="10" fill="#f4dec2" stroke="#3a332c" stroke-width="4.2"/>',
    '  ' + sparkle(62, 106, 3.8),
    '  ' + sparkle(166, 148, 4),
    '</g>'
  ].join('');

  /* =========================================================
     設 — 小篆「設」: 左にことばの吹き出し（言）、右に立て看板を掲げる人（埶）
     ========================================================= */
  var SVG_MOUKERU = [
    '<g stroke-linecap="round" stroke-linejoin="round">',
    '  <!-- 言: ことばの吹き出し -->',
    '  <path d="M 48 14 L 58 24 L 48 34 L 38 24 Z" fill="#b58524" stroke="#3a332c" stroke-width="4"/>',
    '  <path d="M 18 52 C 18 34 32 24 48 24 C 64 24 78 34 78 52 L 78 88 C 78 104 64 114 48 114 C 44 114 40 112 36 110 L 22 122 L 26 104 C 20 96 18 90 18 84 Z" fill="#fdfaf3" stroke="#3a332c" stroke-width="4.8"/>',
    '  <path d="M 32 48 L 64 48 M 32 62 L 64 62 M 32 76 L 54 76" fill="none" stroke="#b58524" stroke-width="3.6"/>',
    '  <!-- 埶: 看板を掲げる人 -->',
    '  <circle cx="118" cy="21" r="7" fill="#e36846" stroke="#3a332c" stroke-width="4"/>',
    '  <rect x="112" y="18" width="12" height="166" rx="6" fill="#9e6d43" stroke="#3a332c" stroke-width="4.6"/>',
    '  <path d="M 124 24 C 142 18 162 20 176 28 L 176 74 C 160 66 142 66 124 72 Z" fill="#e8b84b" stroke="#3a332c" stroke-width="4.6"/>',
    '  <path d="M 138 38 L 162 38 M 138 50 L 156 50" fill="none" stroke="#b58524" stroke-width="3.4"/>',
    '  <path d="M 128 146 C 122 160 122 174 132 184 L 182 184 C 188 170 184 154 172 144 Z" fill="#68a365" stroke="#3a332c" stroke-width="4.8"/>',
    '  <path d="M 142 148 C 132 136 124 122 118 112 L 130 104 C 138 116 148 130 160 142 Z" fill="#68a365" stroke="#3a332c" stroke-width="4.6"/>',
    '  <circle cx="156" cy="122" r="18" fill="#f4dec2" stroke="#3a332c" stroke-width="4.8"/>',
    '  <path d="M 138 120 C 140 104 158 98 172 106 C 178 110 179 118 175 124 C 164 116 150 116 140 124 Z" fill="#3a332c" stroke="#3a332c" stroke-width="4"/>',
    '  <circle cx="163" cy="124" r="3" fill="#3a332c"/>',
    '  <path d="M 157 134 C 161 138 167 138 171 134" fill="none" stroke="#3a332c" stroke-width="3.2"/>',
    '  <ellipse cx="118" cy="104" rx="14" ry="11" fill="#f4dec2" stroke="#3a332c" stroke-width="4.4"/>',
    '  ' + sparkle(88, 148, 4),
    '  ' + sparkle(168, 96, 3.6),
    '</g>'
  ].join('');

  window.APP17_V2_ITEMS.push(
    /* 術（形声: 行＋朮） */
    {
      char: '術',
      mode: 'phono',
      components: [
        { glyph: '行', label: 'ぎょうがまえ（行）' },
        { glyph: '朮', label: 'ジュツ（音）' }
      ],
      illustrationSvg: SVG_JUTSU
    },
    /* 準（形声: 水＋隹） */
    {
      char: '準',
      mode: 'phono',
      components: [
        { glyph: '水', label: 'さんずい（水）' },
        { glyph: '隹', label: 'ジュン（音）' }
      ],
      illustrationSvg: SVG_JUN
    },
    /* 序（形声: 广＋予） */
    {
      char: '序',
      mode: 'phono',
      components: [
        { glyph: '广', label: 'まだれ（广）' },
        { glyph: '予', label: 'ジョ（音）' }
      ],
      illustrationSvg: SVG_JO
    },
    /* 招（形声: 扌＋召） */
    {
      char: '招',
      mode: 'phono',
      components: [
        { glyph: '扌', label: 'てへん（扌）' },
        { glyph: '召', label: 'ショウ（音）' }
      ],
      illustrationSvg: SVG_MANEKU
    },
    /* 証（形声: 言＋正・部品合成） */
    {
      char: '証',
      mode: 'phono',
      components: [
        { glyph: '言', label: 'ごんべん（言）' },
        { glyph: '正', label: 'ショウ（音）' }
      ],
      illustrationParts: [
        { part: '言', box: { x: 6, y: 16, w: 74, h: 168 }, preserveAspectRatio: 'none' },
        { part: '正', box: { x: 84, y: 10, w: 106, h: 180 }, preserveAspectRatio: 'none' }
      ]
    },
    /* 象（象形） */
    {
      char: '象',
      mode: 'pictograph',
      illustrationSvg: '<g data-origin-fit="1" transform="translate(6.8661 -5.9726) scale(0.8457 0.9979)">' + SVG_ZOU + '</g>'},
    /* 賞（形声: 貝＋尚） */
    {
      char: '賞',
      mode: 'phono',
      components: [
        { glyph: '貝', label: 'かい（貝）' },
        { glyph: '尚', label: 'ショウ（音）' }
      ],
      illustrationSvg: SVG_HOMERU
    },
    /* 条（形声: 木＋攸） */
    {
      char: '条',
      mode: 'phono',
      components: [
        { glyph: '木', label: 'き（木）' },
        { glyph: '攸', label: 'ジョウ（音）' }
      ],
      illustrationSvg: '<g data-origin-fit="1" transform="translate(3.7839 -15.9466) scale(0.967 1.141)">' + SVG_EDA + '</g>'},
    /* 状（形声: 犬＋爿） */
    {
      char: '状',
      mode: 'phono',
      components: [
        { glyph: '犬', label: 'いぬ（犬）' },
        { glyph: '爿', label: 'ジョウ（音）' }
      ],
      illustrationSvg: SVG_SUGATA
    },
    /* 常（形声: 巾＋尚） */
    {
      char: '常',
      mode: 'phono',
      components: [
        { glyph: '巾', label: 'はばへん（巾）' },
        { glyph: '尚', label: 'ジョウ（音）' }
      ],
      illustrationSvg: SVG_TSUNE
    },
    /* 情（形声: 忄＋青） */
    {
      char: '情',
      mode: 'phono',
      components: [
        { glyph: '忄', label: 'りっしんべん（忄）' },
        { glyph: '青', label: 'ジョウ（音）' }
      ],
      illustrationSvg: SVG_NASake
    },
    /* 織（形声: 糸＋戠） */
    {
      char: '織',
      mode: 'phono',
      components: [
        { glyph: '糸', label: 'いとへん（糸）' },
        { glyph: '戠', label: 'ショク（音）' }
      ],
      illustrationSvg: SVG_ORU
    },
    /* 職（形声: 耳＋戠） */
    {
      char: '職',
      mode: 'phono',
      components: [
        { glyph: '耳', label: 'みみへん（耳）' },
        { glyph: '戠', label: 'ショク（音）' }
      ],
      illustrationSvg: SVG_SHOKU
    },
    /* 制（象形） */
    {
      char: '制',
      mode: 'pictograph',
      illustrationSvg: '<g data-origin-fit="1" transform="translate(10.1 17.165) scale(0.78 0.9036)">' + SVG_TADASU + '</g>'},
    /* 性（形声: 忄＋生） */
    {
      char: '性',
      mode: 'phono',
      components: [
        { glyph: '忄', label: 'りっしんべん（忄）' },
        { glyph: '生', label: 'セイ（音）' }
      ],
      illustrationSvg: SVG_SEI
    },
    /* 政（形声: 攵＋正・部品合成） */
    {
      char: '政',
      mode: 'phono',
      components: [
        { glyph: '攵', label: 'ぼくづくり（攵）' },
        { glyph: '正', label: 'セイ（音）' }
      ],
      illustrationParts: [
        { part: '正', box: { x: 6, y: 16, w: 116, h: 168 }, preserveAspectRatio: 'none' },
        { part: '攵', box: { x: 126, y: 10, w: 64, h: 180 }, preserveAspectRatio: 'none' }
      ]
    },
    /* 勢（形声: 力＋埶） */
    {
      char: '勢',
      mode: 'phono',
      components: [
        { glyph: '力', label: 'ちから（力）' },
        { glyph: '埶', label: 'セイ（音）' }
      ],
      illustrationSvg: '<g data-origin-fit="1" transform="translate(17.5457 3.6878) scale(0.8244 0.9728)">' + SVG_IKIOI + '</g>'},
    /* 精（形声: 米＋青） */
    {
      char: '精',
      mode: 'phono',
      components: [
        { glyph: '米', label: 'こめへん（米）' },
        { glyph: '青', label: 'セイ（音）' }
      ],
      illustrationSvg: SVG_SEISHIN
    },
    /* 製（形声: 衣＋制） */
    {
      char: '製',
      mode: 'phono',
      components: [
        { glyph: '衣', label: 'ころも（衣）' },
        { glyph: '制', label: 'セイ（音）' }
      ],
      illustrationSvg: SVG_SEISEI
    },
    /* 税（形声: 禾＋兌） */
    {
      char: '税',
      mode: 'phono',
      components: [
        { glyph: '禾', label: 'のぎへん（禾）' },
        { glyph: '兌', label: 'ゼイ（音）' }
      ],
      illustrationSvg: SVG_ZEI
    },
    /* 責（形声: 貝＋朿） */
    {
      char: '責',
      mode: 'phono',
      components: [
        { glyph: '貝', label: 'かい（貝）' },
        { glyph: '朿', label: 'セキ（音）' }
      ],
      illustrationSvg: SVG_SEKI
    },
    /* 績（形声: 糸＋責） */
    {
      char: '績',
      mode: 'phono',
      components: [
        { glyph: '糸', label: 'いとへん（糸）' },
        { glyph: '責', label: 'セキ（音）' }
      ],
      illustrationSvg: SVG_SEISEKI
    },
    /* 接（形声: 扌＋妾） */
    {
      char: '接',
      mode: 'phono',
      components: [
        { glyph: '扌', label: 'てへん（扌）' },
        { glyph: '妾', label: 'セツ（音）' }
      ],
      illustrationSvg: SVG_TSUGU
    },
    /* 設（形声: 言＋埶） */
    {
      char: '設',
      mode: 'phono',
      components: [
        { glyph: '言', label: 'ごんべん（言）' },
        { glyph: '埶', label: 'セツ（音）' }
      ],
      illustrationSvg: '<g data-origin-fit="1" transform="translate(18.1197 5.6548) scale(0.8084 0.9539)">' + SVG_MOUKERU + '</g>'}
  );
})();
