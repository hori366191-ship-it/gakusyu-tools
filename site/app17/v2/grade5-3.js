/* app17 v2 小5 社会・ことば・自然（バッチ 5-3: 24字）
 * 形声: 険・検・限・現・減・故・個・護・効・厚・耕・航・鉱・構・講・混・査・災・採・際
 * 会意: 告
 * 象形: 興・再・妻
 * 各字の最古古文字（甲骨文・金文・小篆・部品古文字）の姿勢・重心・シルエットに一致させた
 * 図鑑トーンSVG。統一パレット（和紙 / 水 / 葉 / 木・土 / 太陽 / 金 / 肌 / 岩 / 藍 / 桃）＋墨線 #3a332c。
 * 現・効・際は古文字composite boxに一致する共通パーツ合成、それ以外は専用1枚絵。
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
     険 — 小篆「險」: 左に段になった険しい崖（⻖）、右に屋根（亼）・二つの口・二人
     ========================================================= */
  var KEN_SVG = [
    '<g stroke-linecap="round" stroke-linejoin="round">',
    '  <!-- ⻖: 段になった崖 -->',
    '  <rect x="18" y="26" width="18" height="154" rx="9" fill="#9e6d43" stroke="#3a332c" stroke-width="5"/>',
    '  <path d="M 40 28 C 56 24 66 34 66 46 C 66 58 54 64 40 62 Z" fill="#d4ab82" stroke="#3a332c" stroke-width="4.4"/>',
    '  <path d="M 40 68 C 60 62 72 72 72 86 C 72 100 58 106 40 102 Z" fill="#d4ab82" stroke="#3a332c" stroke-width="4.4"/>',
    '  <path d="M 40 112 C 64 106 80 122 80 144 C 80 166 62 178 40 174 Z" fill="#d4ab82" stroke="#3a332c" stroke-width="4.4"/>',
    '  <path d="M 54 38 C 58 42 60 48 58 54 M 58 78 C 64 84 66 92 64 98 M 60 126 C 68 134 70 148 66 158" fill="none" stroke="#6b4527" stroke-width="3.2"/>',
    '  <!-- 僉: 屋根（亼） -->',
    '  <path d="M 132 20 C 148 30 166 46 180 58 C 184 62 180 68 172 65 C 158 58 144 52 132 48 C 118 52 102 60 88 66 C 80 68 76 62 82 56 C 98 44 114 32 132 20 Z" fill="#9e6d43" stroke="#3a332c" stroke-width="5"/>',
    '  <path d="M 132 30 C 144 38 154 46 164 54" fill="none" stroke="#d4ab82" stroke-width="3.4"/>',
    '  <path d="M 96 68 C 116 64 148 64 168 68" fill="none" stroke="#3a332c" stroke-width="4.4"/>',
    '  <!-- 二つの口 -->',
    '  <rect x="98" y="80" width="30" height="26" rx="6" fill="#fdfaf3" stroke="#3a332c" stroke-width="4.6"/>',
    '  <rect x="138" y="80" width="30" height="26" rx="6" fill="#fdfaf3" stroke="#3a332c" stroke-width="4.6"/>',
    '  <path d="M 106 93 L 120 93 M 146 93 L 160 93" fill="none" stroke="#b58524" stroke-width="2.8"/>',
    '  <!-- 人人: 険しい道をのぼる二人 -->',
    '  <circle cx="112" cy="122" r="10" fill="#f4dec2" stroke="#3a332c" stroke-width="4.6"/>',
    '  <circle cx="150" cy="122" r="10" fill="#f4dec2" stroke="#3a332c" stroke-width="4.6"/>',
    '  <path d="M 104 132 C 96 146 90 160 88 172 C 86 180 98 182 102 174 C 108 162 114 148 120 134 Z" fill="#9fc3e0" stroke="#3a332c" stroke-width="4.6"/>',
    '  <path d="M 158 132 C 164 146 170 158 176 170 C 180 178 168 182 162 174 C 156 162 150 148 144 134 Z" fill="#5fa8cc" stroke="#3a332c" stroke-width="4.6"/>',
    '  ' + sparkle(176, 112, 4.2),
    '  ' + sparkle(72, 28, 3.8),
    '  ' + sparkle(90, 162, 3.4),
    '</g>'
  ].join('');

  /* =========================================================
     検 — 小篆「檢」: 左に木、右に僉（屋根・二つの口・二人）
     ========================================================= */
  var KEN2_SVG = [
    '<g stroke-linecap="round" stroke-linejoin="round">',
    '  <!-- 木: 木の木立 -->',
    '  <path d="M 38 60 C 34 98 32 140 34 176 C 36 184 46 184 48 176 C 50 140 48 98 46 60 Z" fill="#9e6d43" stroke="#3a332c" stroke-width="4.8"/>',
    '  <path d="M 40 80 C 30 70 22 60 18 48 M 46 80 C 56 68 64 58 68 46" fill="none" stroke="#6b4527" stroke-width="8"/>',
    '  <path d="M 38 26 C 22 26 12 36 16 48 C 28 52 42 48 46 38 C 50 30 48 26 38 26 Z" fill="#68a365" stroke="#3a332c" stroke-width="4.4"/>',
    '  <path d="M 26 54 C 12 54 10 66 18 74 C 28 76 38 70 40 62 Z" fill="#b5dcb0" stroke="#3a332c" stroke-width="4.4"/>',
    '  <path d="M 56 44 C 70 40 76 50 72 62 C 62 68 52 64 48 54 Z" fill="#8fbf6a" stroke="#3a332c" stroke-width="4.4"/>',
    '  <path d="M 52 20 C 62 18 68 26 64 34 C 56 36 50 32 48 26 Z" fill="#68a365" stroke="#3a332c" stroke-width="4.2"/>',
    '  <path d="M 34 172 C 26 178 20 180 16 178 M 46 172 C 54 178 60 180 64 176" fill="none" stroke="#6b4527" stroke-width="8"/>',
    '  <!-- 僉: 屋根（亼） -->',
    '  <path d="M 134 18 C 152 28 170 44 184 56 C 188 60 184 66 176 63 C 160 56 148 52 134 48 C 120 52 102 60 86 66 C 78 68 74 62 80 56 C 98 42 116 30 134 18 Z" fill="#9e6d43" stroke="#3a332c" stroke-width="5"/>',
    '  <path d="M 134 28 C 146 36 158 44 168 52" fill="none" stroke="#d4ab82" stroke-width="3.4"/>',
    '  <path d="M 94 68 C 116 64 152 64 174 68" fill="none" stroke="#3a332c" stroke-width="4.4"/>',
    '  <rect x="100" y="82" width="30" height="26" rx="6" fill="#fdfaf3" stroke="#3a332c" stroke-width="4.6"/>',
    '  <rect x="140" y="82" width="30" height="26" rx="6" fill="#fdfaf3" stroke="#3a332c" stroke-width="4.6"/>',
    '  <path d="M 108 95 L 122 95 M 148 95 L 162 95" fill="none" stroke="#b58524" stroke-width="2.8"/>',
    '  <circle cx="116" cy="124" r="10" fill="#f4dec2" stroke="#3a332c" stroke-width="4.6"/>',
    '  <circle cx="154" cy="124" r="10" fill="#f4dec2" stroke="#3a332c" stroke-width="4.6"/>',
    '  <path d="M 108 134 C 100 148 94 160 92 172 C 90 180 102 182 106 174 C 112 162 118 150 124 136 Z" fill="#9fc3e0" stroke="#3a332c" stroke-width="4.6"/>',
    '  <path d="M 162 134 C 168 146 174 158 180 168 C 184 176 172 180 166 172 C 160 160 154 148 148 136 Z" fill="#5fa8cc" stroke="#3a332c" stroke-width="4.6"/>',
    '  ' + sparkle(178, 120, 4.2),
    '  ' + sparkle(74, 32, 3.6),
    '</g>'
  ].join('');

  /* =========================================================
     限 — 部品古文字（⻖＋艮）: 左に段の塀、右に大きな目で見はる人
     ========================================================= */
  var GEN_SVG = [
    '<g stroke-linecap="round" stroke-linejoin="round">',
    '  <!-- ⻖: 境の段になった塀 -->',
    '  <rect x="18" y="26" width="18" height="154" rx="9" fill="#9e6d43" stroke="#3a332c" stroke-width="5"/>',
    '  <path d="M 40 28 C 54 24 62 34 62 44 C 62 56 52 60 40 58 Z" fill="#d4ab82" stroke="#3a332c" stroke-width="4.4"/>',
    '  <path d="M 40 66 C 56 60 68 70 68 84 C 68 98 56 102 40 98 Z" fill="#d4ab82" stroke="#3a332c" stroke-width="4.4"/>',
    '  <path d="M 40 106 C 58 100 72 112 72 134 C 72 156 58 176 40 172 Z" fill="#d4ab82" stroke="#3a332c" stroke-width="4.4"/>',
    '  <path d="M 52 38 C 56 42 58 48 56 52 M 54 78 C 60 84 62 90 60 96 M 54 122 C 62 130 64 144 60 154" fill="none" stroke="#6b4527" stroke-width="3.2"/>',
    '  <!-- 艮: 大きな目で境を見る人 -->',
    '  <path d="M 98 98 C 108 88 148 88 158 98 C 168 122 172 148 168 170 C 146 178 108 178 88 170 C 84 148 88 122 98 98 Z" fill="#9fc3e0" stroke="#3a332c" stroke-width="4.8"/>',
    '  <path d="M 94 124 C 116 120 142 120 162 124" fill="none" stroke="#e8b84b" stroke-width="7"/>',
    '  <path d="M 104 102 C 86 108 72 118 62 130 C 58 136 64 144 74 140 C 86 134 96 128 108 122 Z" fill="#5fa8cc" stroke="#3a332c" stroke-width="4.4"/>',
    '  <circle cx="64" cy="136" r="7" fill="#f4dec2" stroke="#3a332c" stroke-width="4"/>',
    '  <ellipse cx="106" cy="182" rx="14" ry="8" fill="#6b4527" stroke="#3a332c" stroke-width="4.4"/>',
    '  <ellipse cx="150" cy="182" rx="14" ry="8" fill="#6b4527" stroke="#3a332c" stroke-width="4.4"/>',
    '  <circle cx="128" cy="62" r="36" fill="#f4dec2" stroke="#3a332c" stroke-width="4.8"/>',
    '  <path d="M 94 50 C 96 24 124 16 146 26 C 156 30 162 40 160 50 C 142 38 116 36 94 50 Z" fill="#5a4636" stroke="#3a332c" stroke-width="4.2"/>',
    '  <path d="M 92 64 C 108 44 148 44 164 64 C 148 84 108 84 92 64 Z" fill="#fdfaf3" stroke="#3a332c" stroke-width="4.6"/>',
    '  <circle cx="128" cy="64" r="13" fill="#6b4527" stroke="#3a332c" stroke-width="3.4"/>',
    '  <circle cx="128" cy="64" r="6" fill="#3a332c"/>',
    '  <circle cx="132" cy="60" r="3" fill="#fff6e8"/>',
    '  ' + sparkle(176, 38, 4.0),
    '  ' + sparkle(74, 62, 3.6),
    '  ' + sparkle(176, 144, 3.4),
    '</g>'
  ].join('');

  /* =========================================================
     減 — 部品古文字（氵＋咸）: 左に流れる水、右に戈と水かさの減った器
     ========================================================= */
  var GEN2_SVG = [
    '<g stroke-linecap="round" stroke-linejoin="round">',
    '  <!-- 氵: 三つのしずく -->',
    '  <path d="M 36 28 C 44 42 50 52 50 64 C 50 76 42 84 32 84 C 22 84 14 76 14 64 C 14 52 26 42 36 28 Z" fill="#5fa8cc" stroke="#3a332c" stroke-width="4.6"/>',
    '  <path d="M 26 56 C 24 62 24 68 28 72" fill="none" stroke="#bce2f2" stroke-width="3.2"/>',
    '  <path d="M 40 88 C 48 98 52 106 52 114 C 52 124 45 130 38 130 C 30 130 24 124 24 114 C 24 106 32 98 40 88 Z" fill="#9fc3e0" stroke="#3a332c" stroke-width="4.4"/>',
    '  <path d="M 34 142 C 44 154 50 164 50 172 C 50 182 42 188 32 188 C 22 188 14 182 14 172 C 14 164 24 154 34 142 Z" fill="#5fa8cc" stroke="#3a332c" stroke-width="4.6"/>',
    '  <!-- 咸: 戈と口（水かさが減った器） -->',
    '  <path d="M 150 40 C 144 76 146 122 158 162 C 162 174 150 180 142 170 C 128 130 128 82 136 40 Z" fill="#9e6d43" stroke="#3a332c" stroke-width="4.8"/>',
    '  <path d="M 140 40 C 156 34 172 38 178 50 C 180 58 170 62 162 56 C 154 50 146 46 140 46 Z" fill="#8e9aa3" stroke="#3a332c" stroke-width="4.6"/>',
    '  <path d="M 72 50 C 100 42 148 38 176 42 C 184 44 184 54 174 54 C 146 52 106 56 78 62 C 70 64 66 54 72 50 Z" fill="#8e9aa3" stroke="#3a332c" stroke-width="4.8"/>',
    '  <path d="M 132 46 C 116 54 98 68 88 84" fill="none" stroke="#3a332c" stroke-width="4.4"/>',
    '  <rect x="76" y="102" width="54" height="46" rx="8" fill="#fdfaf3" stroke="#3a332c" stroke-width="4.8"/>',
    '  <path d="M 80 132 C 92 128 102 136 112 132 C 122 128 128 132 128 138 L 128 142 C 128 146 124 146 120 146 L 86 146 C 82 146 80 144 80 140 Z" fill="#9fc3e0" stroke="#3a332c" stroke-width="3.6"/>',
    '  <path d="M 94 134 C 100 130 106 130 112 134" fill="none" stroke="#4d7ea8" stroke-width="2.6"/>',
    '  <path d="M 88 94 C 92 88 100 88 100 95 C 100 102 94 106 88 102 Z" fill="#5fa8cc" stroke="#3a332c" stroke-width="3.2"/>',
    '  <path d="M 108 90 C 112 84 120 84 120 91 C 120 98 114 102 108 98 Z" fill="#5fa8cc" stroke="#3a332c" stroke-width="3.2"/>',
    '  ' + sparkle(174, 112, 4.0),
    '  ' + sparkle(70, 148, 3.6),
    '  ' + sparkle(94, 34, 3.4),
    '</g>'
  ].join('');

  /* =========================================================
     故 — 金文「故」: 左に古（十と口の石版）、右に攵（棒を持つ手）
     ========================================================= */
  var KO_SVG = [
    '<g stroke-linecap="round" stroke-linejoin="round">',
    '  <!-- 古: 十と口の古い石版 -->',
    '  <rect x="54" y="26" width="14" height="92" rx="7" fill="#9e6d43" stroke="#3a332c" stroke-width="4.8"/>',
    '  <rect x="22" y="56" width="78" height="14" rx="7" fill="#9e6d43" stroke="#3a332c" stroke-width="4.8"/>',
    '  <path d="M 30 60 L 92 60 M 59 34 L 59 106" fill="none" stroke="#d4ab82" stroke-width="3.2"/>',
    '  <circle cx="34" cy="63" r="3.4" fill="#b58524" stroke="#3a332c" stroke-width="2.6"/>',
    '  <circle cx="86" cy="63" r="3.4" fill="#b58524" stroke="#3a332c" stroke-width="2.6"/>',
    '  <rect x="32" y="122" width="62" height="48" rx="10" fill="#fdfaf3" stroke="#3a332c" stroke-width="5"/>',
    '  <path d="M 46 138 L 80 138" fill="none" stroke="#b58524" stroke-width="3"/>',
    '  <circle cx="63" cy="153" r="4" fill="#e88c8c" stroke="#3a332c" stroke-width="2.6"/>',
    '  <!-- 攵: 棒を持つ手 -->',
    '  <path d="M 112 30 C 144 44 170 78 182 122 C 184 130 174 134 170 126 C 158 88 134 58 106 44 C 100 40 104 26 112 30 Z" fill="#6b4527" stroke="#3a332c" stroke-width="4.6"/>',
    '  <path d="M 112 38 C 138 50 160 78 172 114" fill="none" stroke="#d4ab82" stroke-width="3"/>',
    '  <path d="M 118 142 C 108 158 108 176 116 182 C 128 186 142 178 148 166 L 142 140 Z" fill="#5fa8cc" stroke="#3a332c" stroke-width="4.6"/>',
    '  <circle cx="140" cy="120" r="16" fill="#f4dec2" stroke="#3a332c" stroke-width="4.6"/>',
    '  <path d="M 128 112 C 134 120 142 124 150 120 M 130 124 C 136 130 144 132 150 128" fill="none" stroke="#3a332c" stroke-width="3"/>',
    '  ' + sparkle(178, 148, 4.2),
    '  ' + sparkle(28, 36, 3.8),
    '  ' + sparkle(98, 100, 3.4),
    '</g>'
  ].join('');

  /* =========================================================
     個 — 部品古文字（亻＋固）: 左に人、右に古を囲う囲い
     ========================================================= */
  var KO2_SVG = [
    '<g stroke-linecap="round" stroke-linejoin="round">',
    '  <!-- 亻: ひと -->',
    '  <circle cx="36" cy="54" r="14" fill="#f4dec2" stroke="#3a332c" stroke-width="4.8"/>',
    '  <path d="M 22 50 C 22 34 40 30 48 40 C 50 46 48 50 44 48 C 36 42 30 44 26 52 Z" fill="#5a4636" stroke="#3a332c" stroke-width="3.6"/>',
    '  <path d="M 34 72 C 24 92 20 122 22 156 C 22 170 28 178 32 178 L 44 178 C 48 170 50 156 50 142 L 52 86 C 52 76 44 70 34 72 Z" fill="#5fa8cc" stroke="#3a332c" stroke-width="4.8"/>',
    '  <path d="M 36 82 C 28 102 24 122 28 142 C 30 150 40 148 40 140 C 38 122 42 104 48 88 Z" fill="#9fc3e0" stroke="#3a332c" stroke-width="4.4"/>',
    '  <path d="M 24 132 L 50 132" fill="none" stroke="#e8b84b" stroke-width="6"/>',
    '  <path d="M 26 168 L 24 188 L 36 188 L 38 168 Z" fill="#6b4527" stroke="#3a332c" stroke-width="3.6"/>',
    '  <path d="M 40 168 L 40 188 L 52 188 L 50 168 Z" fill="#6b4527" stroke="#3a332c" stroke-width="3.6"/>',
    '  <!-- 固: 古を囲う囲い -->',
    '  <rect x="74" y="20" width="108" height="164" rx="16" fill="#d4ab82" stroke="#3a332c" stroke-width="5"/>',
    '  <rect x="86" y="32" width="84" height="140" rx="10" fill="#fdfaf3" stroke="#3a332c" stroke-width="4.4"/>',
    '  <rect x="122" y="48" width="12" height="78" rx="6" fill="#9e6d43" stroke="#3a332c" stroke-width="4.4"/>',
    '  <rect x="100" y="72" width="56" height="12" rx="6" fill="#9e6d43" stroke="#3a332c" stroke-width="4.4"/>',
    '  <rect x="108" y="130" width="40" height="30" rx="6" fill="#fdfaf3" stroke="#3a332c" stroke-width="4.4"/>',
    '  <path d="M 118 145 L 138 145" fill="none" stroke="#b58524" stroke-width="2.8"/>',
    '  <circle cx="81" cy="28" r="4" fill="#b58524" stroke="#3a332c" stroke-width="2.8"/>',
    '  <circle cx="175" cy="28" r="4" fill="#b58524" stroke="#3a332c" stroke-width="2.8"/>',
    '  <circle cx="81" cy="176" r="4" fill="#b58524" stroke="#3a332c" stroke-width="2.8"/>',
    '  <circle cx="175" cy="176" r="4" fill="#b58524" stroke="#3a332c" stroke-width="2.8"/>',
    '  ' + sparkle(64, 36, 3.8),
    '  ' + sparkle(186, 128, 3.4),
    '</g>'
  ].join('');

  /* =========================================================
     護 — 小篆「護」: 左に言（ことば）、右に蒦（艹＋隹＋又）で鳥を守る
     ========================================================= */
  var GO_SVG = [
    '<g stroke-linecap="round" stroke-linejoin="round">',
    '  <!-- 言: ことば -->',
    '  <path d="M 42 34 C 48 22 58 22 58 32 C 58 38 52 42 44 42 Z" fill="#b58524" stroke="#3a332c" stroke-width="4"/>',
    '  <rect x="22" y="44" width="52" height="10" rx="5" fill="#b58524" stroke="#3a332c" stroke-width="4.4"/>',
    '  <rect x="24" y="64" width="46" height="38" rx="8" fill="#fdfaf3" stroke="#3a332c" stroke-width="4.8"/>',
    '  <path d="M 34 78 L 60 78 M 34 90 L 60 90" fill="none" stroke="#b58524" stroke-width="3"/>',
    '  <path d="M 28 116 C 42 112 56 112 68 116" fill="none" stroke="#3a332c" stroke-width="4.2"/>',
    '  <path d="M 32 136 C 42 132 52 132 64 136" fill="none" stroke="#b58524" stroke-width="4"/>',
    '  <path d="M 30 154 C 40 150 52 150 62 154" fill="none" stroke="#3a332c" stroke-width="3.6"/>',
    '  <path d="M 74 68 C 80 74 80 82 74 88" fill="none" stroke="#3a332c" stroke-width="3.2"/>',
    '  <!-- 蒦: 艹 -->',
    '  <path d="M 116 52 C 116 40 112 30 108 22" fill="none" stroke="#3f7340" stroke-width="5"/>',
    '  <path d="M 108 26 C 92 14 70 20 64 32 C 82 42 100 40 108 34 Z" fill="#68a365" stroke="#3a332c" stroke-width="4.2"/>',
    '  <path d="M 108 28 C 118 14 140 16 150 28 C 136 40 118 40 108 36 Z" fill="#b5dcb0" stroke="#3a332c" stroke-width="4.2"/>',
    '  <path d="M 158 54 C 158 42 162 32 166 24" fill="none" stroke="#3f7340" stroke-width="5"/>',
    '  <path d="M 166 28 C 160 12 140 10 130 20 C 142 34 158 36 166 34 Z" fill="#68a365" stroke="#3a332c" stroke-width="4.2"/>',
    '  <path d="M 166 30 C 172 14 182 16 186 28 C 176 38 166 38 164 36 Z" fill="#b5dcb0" stroke="#3a332c" stroke-width="4.2"/>',
    '  <!-- 隹: 鳥 -->',
    '  <path d="M 100 100 C 86 104 78 114 78 126 C 90 126 100 118 106 108 Z" fill="#5fa8cc" stroke="#3a332c" stroke-width="4"/>',
    '  <ellipse cx="128" cy="96" rx="30" ry="26" fill="#bce2f2" stroke="#3a332c" stroke-width="4.6"/>',
    '  <path d="M 112 90 C 126 82 144 88 150 102 C 138 112 120 110 112 100 Z" fill="#5fa8cc" stroke="#3a332c" stroke-width="4"/>',
    '  <circle cx="154" cy="72" r="16" fill="#fdfaf3" stroke="#3a332c" stroke-width="4.6"/>',
    '  <circle cx="158" cy="70" r="4" fill="#3a332c"/>',
    '  <path d="M 168 72 L 184 76 L 168 82 Z" fill="#e36846" stroke="#3a332c" stroke-width="3.6"/>',
    '  <path d="M 122 120 L 122 134 M 136 120 L 136 134" fill="none" stroke="#b58524" stroke-width="4"/>',
    '  <!-- 又: 鳥を守る手 -->',
    '  <path d="M 150 150 C 162 160 170 172 172 184 C 164 188 152 184 146 174 Z" fill="#5fa8cc" stroke="#3a332c" stroke-width="4.4"/>',
    '  <path d="M 96 168 C 96 152 110 142 128 142 C 144 142 158 150 162 164 C 164 174 156 180 146 176 C 134 170 116 170 106 176 C 100 180 94 176 96 168 Z" fill="#f4dec2" stroke="#3a332c" stroke-width="4.6"/>',
    '  <path d="M 112 158 C 118 152 128 150 138 152" fill="none" stroke="#d4ab82" stroke-width="3"/>',
    '  ' + sparkle(180, 50, 3.8),
    '  ' + sparkle(60, 150, 3.4),
    '</g>'
  ].join('');

  /* =========================================================
     厚 — 甲骨文「厚」: 大きな崖（厂）の下に厚い層を重ねた塊
     ========================================================= */
  var KOU_SVG = [
    '<g stroke-linecap="round" stroke-linejoin="round">',
    '  <!-- 厂: 大きな崖 -->',
    '  <path d="M 174 46 C 140 34 88 30 52 34 C 34 36 24 46 22 62 C 20 92 24 140 30 184 C 32 192 44 190 46 182 C 48 146 42 112 40 82 C 78 84 132 76 170 62 C 178 58 180 50 174 46 Z" fill="#9e6d43" stroke="#3a332c" stroke-width="5"/>',
    '  <path d="M 52 44 C 84 40 118 44 148 50 M 32 84 C 34 112 34 140 36 166" fill="none" stroke="#d4ab82" stroke-width="3.4"/>',
    '  <path d="M 118 32 C 112 20 102 16 94 18 C 102 28 110 32 118 34 Z" fill="#68a365" stroke="#3a332c" stroke-width="3.8"/>',
    '  <path d="M 122 32 C 128 18 140 16 148 20 C 140 30 130 34 122 34 Z" fill="#b5dcb0" stroke="#3a332c" stroke-width="3.8"/>',
    '  <!-- 厚い層を重ねた塊 -->',
    '  <path d="M 86 92 C 84 72 102 62 124 62 C 148 62 166 72 164 92 Z" fill="#d4ab82" stroke="#3a332c" stroke-width="4.8"/>',
    '  <rect x="80" y="92" width="76" height="26" rx="10" fill="#fae39e" stroke="#3a332c" stroke-width="4.6"/>',
    '  <rect x="74" y="120" width="88" height="28" rx="10" fill="#e8b84b" stroke="#3a332c" stroke-width="4.6"/>',
    '  <rect x="68" y="152" width="100" height="26" rx="10" fill="#d4ab82" stroke="#3a332c" stroke-width="4.6"/>',
    '  <path d="M 92 102 L 146 102 M 86 132 L 152 132 M 80 164 L 158 164" fill="none" stroke="#b58524" stroke-width="3"/>',
    '  <path d="M 110 58 C 104 50 116 46 110 38 M 140 56 C 134 48 146 44 140 36" fill="none" stroke="#8e9aa3" stroke-width="3"/>',
    '  ' + sparkle(182, 100, 4.0),
    '  ' + sparkle(60, 150, 3.4),
    '</g>'
  ].join('');

  /* =========================================================
     耕 — 小篆「耕」: 左に耒（すき）、右に井（田の区画）
     ========================================================= */
  var KOU2_SVG = [
    '<g stroke-linecap="round" stroke-linejoin="round">',
    '  <!-- 耒: 木のすき -->',
    '  <rect x="46" y="34" width="12" height="140" rx="6" fill="#9e6d43" stroke="#3a332c" stroke-width="4.8"/>',
    '  <path d="M 28 42 C 42 22 66 24 80 40 C 84 46 78 52 72 46 C 60 36 46 36 36 48 C 30 54 24 48 28 42 Z" fill="#6b4527" stroke="#3a332c" stroke-width="4.4"/>',
    '  <rect x="22" y="82" width="60" height="12" rx="6" fill="#9e6d43" stroke="#3a332c" stroke-width="4.4"/>',
    '  <path d="M 26 86 C 22 104 22 122 28 138 C 30 144 40 142 38 134 C 34 116 34 100 38 88 Z" fill="#d4ab82" stroke="#3a332c" stroke-width="4.2"/>',
    '  <path d="M 78 86 C 84 102 84 120 80 136 C 78 144 68 142 70 134 C 74 116 72 100 68 88 Z" fill="#d4ab82" stroke="#3a332c" stroke-width="4.2"/>',
    '  <path d="M 36 168 C 40 178 52 184 64 180 C 72 178 76 170 70 166 C 60 170 48 168 42 162 Z" fill="#8e9aa3" stroke="#3a332c" stroke-width="4.4"/>',
    '  <!-- 井: 水を引いた田の区画 -->',
    '  <rect x="104" y="50" width="78" height="122" rx="12" fill="#bce2f2" stroke="#3a332c" stroke-width="4.4"/>',
    '  <rect x="100" y="92" width="86" height="12" rx="6" fill="#9e6d43" stroke="#3a332c" stroke-width="4.4"/>',
    '  <rect x="100" y="142" width="86" height="12" rx="6" fill="#9e6d43" stroke="#3a332c" stroke-width="4.4"/>',
    '  <rect x="124" y="44" width="12" height="134" rx="6" fill="#9e6d43" stroke="#3a332c" stroke-width="4.4"/>',
    '  <rect x="154" y="44" width="12" height="134" rx="6" fill="#9e6d43" stroke="#3a332c" stroke-width="4.4"/>',
    '  <path d="M 112 78 C 106 70 102 64 102 58 C 110 62 114 68 116 76 Z" fill="#68a365" stroke="#3a332c" stroke-width="3.4"/>',
    '  <path d="M 116 78 C 122 70 126 64 126 58 C 118 62 114 68 112 76 Z" fill="#8fbf6a" stroke="#3a332c" stroke-width="3.4"/>',
    '  <path d="M 170 78 C 164 70 160 64 160 58 C 168 62 172 68 174 76 Z" fill="#68a365" stroke="#3a332c" stroke-width="3.4"/>',
    '  <path d="M 174 78 C 180 70 184 64 184 58 C 176 62 172 68 170 76 Z" fill="#8fbf6a" stroke="#3a332c" stroke-width="3.4"/>',
    '  <path d="M 112 128 C 106 120 102 114 102 108 C 110 112 114 118 116 126 Z" fill="#68a365" stroke="#3a332c" stroke-width="3.4"/>',
    '  <path d="M 116 128 C 122 120 126 114 126 108 C 118 112 114 118 112 126 Z" fill="#8fbf6a" stroke="#3a332c" stroke-width="3.4"/>',
    '  <path d="M 170 128 C 164 120 160 114 160 108 C 168 112 172 118 174 126 Z" fill="#68a365" stroke="#3a332c" stroke-width="3.4"/>',
    '  <path d="M 174 128 C 180 120 184 114 184 108 C 176 112 172 118 170 126 Z" fill="#8fbf6a" stroke="#3a332c" stroke-width="3.4"/>',
    '  <path d="M 108 164 C 116 160 124 160 132 164" fill="none" stroke="#5fa8cc" stroke-width="3"/>',
    '  ' + sparkle(176, 38, 3.8),
    '  ' + sparkle(90, 168, 3.4),
    '</g>'
  ].join('');

  /* =========================================================
     航 — 部品古文字（舟＋亢）: 左に帆かけ舟、右に立つ船頭（亠＋几）
     ========================================================= */
  var KOU3_SVG = [
    '<g stroke-linecap="round" stroke-linejoin="round">',
    '  <!-- 舟: 帆かけ舟 -->',
    '  <rect x="48" y="34" width="8" height="78" rx="4" fill="#6b4527" stroke="#3a332c" stroke-width="3.8"/>',
    '  <path d="M 52 44 C 68 56 78 82 76 106 L 54 104 Z" fill="#bce2f2" stroke="#3a332c" stroke-width="4.2"/>',
    '  <path d="M 58 62 C 66 74 70 88 70 98" fill="none" stroke="#5fa8cc" stroke-width="3.2"/>',
    '  <path d="M 52 34 L 68 40 L 52 46 Z" fill="#e88c8c" stroke="#3a332c" stroke-width="3.4"/>',
    '  <path d="M 20 114 C 36 122 68 122 86 114 C 84 142 74 162 60 168 C 48 172 36 168 30 160 C 24 150 22 132 20 114 Z" fill="#9e6d43" stroke="#3a332c" stroke-width="4.8"/>',
    '  <path d="M 28 126 C 40 132 64 132 78 126" fill="none" stroke="#d4ab82" stroke-width="3.4"/>',
    '  <path d="M 18 178 C 28 170 38 170 48 178 C 58 186 68 186 78 178" fill="none" stroke="#5fa8cc" stroke-width="6"/>',
    '  <path d="M 26 188 C 34 182 42 182 50 188" fill="none" stroke="#9fc3e0" stroke-width="4"/>',
    '  <!-- 亢: 船頭 -->',
    '  <circle cx="138" cy="42" r="13" fill="#f4dec2" stroke="#3a332c" stroke-width="4.6"/>',
    '  <path d="M 124 38 C 126 24 152 24 154 38 Z" fill="#5fa8cc" stroke="#3a332c" stroke-width="4"/>',
    '  <path d="M 120 38 L 158 38" fill="none" stroke="#3a332c" stroke-width="4.4"/>',
    '  <rect x="106" y="58" width="64" height="12" rx="6" fill="#9fc3e0" stroke="#3a332c" stroke-width="4.4"/>',
    '  <path d="M 114 68 C 114 100 108 142 102 176 C 100 184 112 186 116 178 C 124 144 132 104 134 70 Z" fill="#5fa8cc" stroke="#3a332c" stroke-width="4.6"/>',
    '  <path d="M 158 68 C 160 102 168 142 174 174 C 178 182 188 178 184 170 C 176 138 168 100 166 70 Z" fill="#5fa8cc" stroke="#3a332c" stroke-width="4.6"/>',
    '  <ellipse cx="108" cy="183" rx="12" ry="7" fill="#6b4527" stroke="#3a332c" stroke-width="4.2"/>',
    '  <ellipse cx="178" cy="181" rx="12" ry="7" fill="#6b4527" stroke="#3a332c" stroke-width="4.2"/>',
    '  <circle cx="140" cy="88" r="4" fill="#e8b84b" stroke="#3a332c" stroke-width="2.8"/>',
    '  ' + sparkle(180, 36, 4.0),
    '  ' + sparkle(92, 150, 3.4),
    '</g>'
  ].join('');

  /* =========================================================
     鉱 — 部品古文字（金＋広）: 左に金の塊、右に広い坑道（広の崖と鉱石）
     ========================================================= */
  var KOU4_SVG = [
    '<g stroke-linecap="round" stroke-linejoin="round">',
    '  <!-- 金: 金の塊 -->',
    '  <path d="M 48 24 C 42 36 32 44 22 50 C 30 58 40 60 48 56 C 56 60 66 58 74 50 C 64 44 54 36 48 24 Z" fill="#e8b84b" stroke="#3a332c" stroke-width="4.6"/>',
    '  <rect x="24" y="66" width="48" height="14" rx="7" fill="#e8b84b" stroke="#3a332c" stroke-width="4.6"/>',
    '  <path d="M 48 84 C 58 84 64 92 62 104 C 60 114 54 120 48 120 C 42 120 36 114 34 104 C 32 92 38 84 48 84 Z" fill="#fae39e" stroke="#3a332c" stroke-width="4.6"/>',
    '  <rect x="18" y="130" width="60" height="16" rx="8" fill="#e8b84b" stroke="#3a332c" stroke-width="4.6"/>',
    '  <circle cx="30" cy="164" r="10" fill="#fae39e" stroke="#3a332c" stroke-width="4.4"/>',
    '  <circle cx="66" cy="164" r="10" fill="#fae39e" stroke="#3a332c" stroke-width="4.4"/>',
    '  <circle cx="48" cy="163" r="6" fill="#b58524" stroke="#3a332c" stroke-width="3.4"/>',
    '  <path d="M 34 72 L 58 72 M 28 136 L 40 136" fill="none" stroke="#fdfaf3" stroke-width="3"/>',
    '  <!-- 広: 崖に開いた坑道 -->',
    '  <path d="M 94 174 L 94 66 C 94 44 102 34 122 32 C 142 30 164 30 182 34 C 190 36 190 48 180 50 C 156 48 132 48 114 52 C 108 54 106 62 106 70 L 106 174 Z" fill="#9e6d43" stroke="#3a332c" stroke-width="4.8"/>',
    '  <path d="M 100 74 L 100 160 M 140 40 C 156 38 172 38 184 42" fill="none" stroke="#6b4527" stroke-width="3.2"/>',
    '  <path d="M 130 32 C 126 20 118 16 112 18 C 118 28 124 32 130 34 Z" fill="#68a365" stroke="#3a332c" stroke-width="3.6"/>',
    '  <path d="M 134 32 C 140 18 152 16 160 20 C 152 30 142 34 134 34 Z" fill="#b5dcb0" stroke="#3a332c" stroke-width="3.6"/>',
    '  <path d="M 120 174 L 120 114 C 120 94 136 82 152 82 C 168 82 180 96 180 116 L 180 174 Z" fill="#5d6870" stroke="#3a332c" stroke-width="4.6"/>',
    '  <circle cx="142" cy="168" r="9" fill="#e8b84b" stroke="#3a332c" stroke-width="3.6"/>',
    '  <circle cx="158" cy="170" r="8" fill="#fae39e" stroke="#3a332c" stroke-width="3.6"/>',
    '  <circle cx="162" cy="156" r="8" fill="#e8b84b" stroke="#3a332c" stroke-width="3.6"/>',
    '  <path d="M 136 118 C 140 112 148 112 148 118 C 148 124 142 128 136 124 Z" fill="#fae39e" stroke="#3a332c" stroke-width="3"/>',
    '  ' + sparkle(176, 64, 4.0),
    '  ' + sparkle(28, 104, 3.4),
    '  ' + sparkle(184, 138, 3.4),
    '</g>'
  ].join('');

  /* =========================================================
     構 — 部品古文字（木＋冓）: 左に木、右に組み上げた木の骨組み（冓）
     ========================================================= */
  var KOU5_SVG = [
    '<g stroke-linecap="round" stroke-linejoin="round">',
    '  <!-- 木 -->',
    '  <path d="M 46 74 C 42 106 42 144 44 178 C 46 186 56 186 58 178 C 60 144 58 106 54 74 Z" fill="#9e6d43" stroke="#3a332c" stroke-width="4.8"/>',
    '  <path d="M 46 96 C 36 86 28 78 24 66 M 54 94 C 64 84 72 76 76 64" fill="none" stroke="#6b4527" stroke-width="7"/>',
    '  <path d="M 48 22 C 30 20 22 32 26 44 C 40 48 56 44 60 34 C 62 26 58 22 48 22 Z" fill="#68a365" stroke="#3a332c" stroke-width="4.4"/>',
    '  <path d="M 32 52 C 18 50 14 62 22 72 C 34 74 44 68 46 58 Z" fill="#b5dcb0" stroke="#3a332c" stroke-width="4.4"/>',
    '  <path d="M 66 46 C 80 42 86 52 80 64 C 70 70 58 66 54 56 Z" fill="#8fbf6a" stroke="#3a332c" stroke-width="4.4"/>',
    '  <path d="M 62 18 C 72 14 78 22 74 32 C 66 34 58 30 56 24 Z" fill="#68a365" stroke="#3a332c" stroke-width="4.2"/>',
    '  <path d="M 44 174 C 36 180 30 182 24 180 M 56 174 C 62 180 68 182 74 178" fill="none" stroke="#6b4527" stroke-width="7"/>',
    '  <!-- 冓: 組み上げた木の骨組み -->',
    '  <rect x="102" y="30" width="14" height="150" rx="5" fill="#9e6d43" stroke="#3a332c" stroke-width="4.6"/>',
    '  <rect x="158" y="30" width="14" height="150" rx="5" fill="#9e6d43" stroke="#3a332c" stroke-width="4.6"/>',
    '  <rect x="88" y="58" width="96" height="14" rx="6" fill="#d4ab82" stroke="#3a332c" stroke-width="4.6"/>',
    '  <rect x="88" y="100" width="96" height="14" rx="6" fill="#d4ab82" stroke="#3a332c" stroke-width="4.6"/>',
    '  <rect x="88" y="142" width="96" height="14" rx="6" fill="#d4ab82" stroke="#3a332c" stroke-width="4.6"/>',
    '  <circle cx="109" cy="65" r="3.6" fill="#b58524" stroke="#3a332c" stroke-width="2.8"/>',
    '  <circle cx="165" cy="65" r="3.6" fill="#b58524" stroke="#3a332c" stroke-width="2.8"/>',
    '  <circle cx="109" cy="107" r="3.6" fill="#b58524" stroke="#3a332c" stroke-width="2.8"/>',
    '  <circle cx="165" cy="107" r="3.6" fill="#b58524" stroke="#3a332c" stroke-width="2.8"/>',
    '  <circle cx="109" cy="149" r="3.6" fill="#b58524" stroke="#3a332c" stroke-width="2.8"/>',
    '  <circle cx="165" cy="149" r="3.6" fill="#b58524" stroke="#3a332c" stroke-width="2.8"/>',
    '  ' + sparkle(182, 42, 4.0),
    '  ' + sparkle(88, 168, 3.6),
    '</g>'
  ].join('');

  /* =========================================================
     興 — 甲骨文「興」: 四つの手で中央の台（器）を持ち上げる
     ========================================================= */
  var KYO_SVG = [
    '<g stroke-linecap="round" stroke-linejoin="round">',
    '  <!-- 中央の台と器 -->',
    '  <rect x="56" y="78" width="88" height="56" rx="12" fill="#d4ab82" stroke="#3a332c" stroke-width="5"/>',
    '  <rect x="66" y="86" width="68" height="36" rx="8" fill="#fff6e8" stroke="#3a332c" stroke-width="4"/>',
    '  <path d="M 84 100 C 84 114 96 122 104 122 C 114 122 124 114 124 100 Z" fill="#e8b84b" stroke="#3a332c" stroke-width="4"/>',
    '  <rect x="96" y="120" width="16" height="8" rx="4" fill="#b58524" stroke="#3a332c" stroke-width="3.4"/>',
    '  <path d="M 96 86 C 92 78 100 74 96 66 M 112 86 C 108 78 116 74 112 66" fill="none" stroke="#8e9aa3" stroke-width="3"/>',
    '  <!-- 四つの手 -->',
    '  <path d="M 14 30 C 30 22 48 34 62 56 C 66 62 60 68 54 64 C 42 54 28 48 16 46 Z" fill="#5fa8cc" stroke="#3a332c" stroke-width="4.6"/>',
    '  <circle cx="64" cy="66" r="10" fill="#f4dec2" stroke="#3a332c" stroke-width="4.4"/>',
    '  <path d="M 186 30 C 170 22 152 34 138 56 C 134 62 140 68 146 64 C 158 54 172 48 184 46 Z" fill="#9fc3e0" stroke="#3a332c" stroke-width="4.6"/>',
    '  <circle cx="136" cy="66" r="10" fill="#f4dec2" stroke="#3a332c" stroke-width="4.4"/>',
    '  <path d="M 14 176 C 30 184 48 172 62 150 C 66 144 60 138 54 142 C 42 152 28 158 16 160 Z" fill="#9fc3e0" stroke="#3a332c" stroke-width="4.6"/>',
    '  <circle cx="64" cy="138" r="10" fill="#f4dec2" stroke="#3a332c" stroke-width="4.4"/>',
    '  <path d="M 186 176 C 170 184 152 172 138 150 C 134 144 140 138 146 142 C 158 152 172 158 184 160 Z" fill="#5fa8cc" stroke="#3a332c" stroke-width="4.6"/>',
    '  <circle cx="136" cy="138" r="10" fill="#f4dec2" stroke="#3a332c" stroke-width="4.4"/>',
    '  <path d="M 42 74 C 46 80 46 88 42 94 M 158 74 C 154 80 154 88 158 94 M 42 122 C 46 128 46 136 42 142 M 158 122 C 154 128 154 136 158 142" fill="none" stroke="#3a332c" stroke-width="3"/>',
    '  ' + sparkle(100, 34, 4.4),
    '  ' + sparkle(100, 168, 4.0),
    '  ' + sparkle(24, 96, 3.4),
    '  ' + sparkle(176, 96, 3.4),
    '</g>'
  ].join('');

  /* =========================================================
     講 — 部品古文字（言＋冓）: 左に言（ことば）、右に冓（組み上げた座組み）
     ========================================================= */
  var KOU6_SVG = [
    '<g stroke-linecap="round" stroke-linejoin="round">',
    '  <!-- 言 -->',
    '  <path d="M 42 34 C 48 22 58 22 58 32 C 58 38 52 42 44 42 Z" fill="#b58524" stroke="#3a332c" stroke-width="4"/>',
    '  <rect x="22" y="44" width="52" height="10" rx="5" fill="#b58524" stroke="#3a332c" stroke-width="4.4"/>',
    '  <rect x="24" y="64" width="46" height="38" rx="8" fill="#fdfaf3" stroke="#3a332c" stroke-width="4.8"/>',
    '  <path d="M 34 78 L 60 78 M 34 90 L 60 90" fill="none" stroke="#b58524" stroke-width="3"/>',
    '  <path d="M 28 116 C 42 112 56 112 68 116" fill="none" stroke="#3a332c" stroke-width="4.2"/>',
    '  <path d="M 32 136 C 42 132 52 132 64 136" fill="none" stroke="#b58524" stroke-width="4"/>',
    '  <path d="M 30 154 C 40 150 52 150 62 154" fill="none" stroke="#3a332c" stroke-width="3.6"/>',
    '  <path d="M 74 118 C 82 124 82 136 74 142 M 80 110 C 90 120 90 140 80 150" fill="none" stroke="#b58524" stroke-width="3.4"/>',
    '  <!-- 冓: 座組み -->',
    '  <rect x="104" y="34" width="14" height="144" rx="5" fill="#9e6d43" stroke="#3a332c" stroke-width="4.6"/>',
    '  <rect x="160" y="34" width="14" height="144" rx="5" fill="#9e6d43" stroke="#3a332c" stroke-width="4.6"/>',
    '  <rect x="92" y="62" width="94" height="14" rx="6" fill="#d4ab82" stroke="#3a332c" stroke-width="4.6"/>',
    '  <rect x="92" y="104" width="94" height="14" rx="6" fill="#d4ab82" stroke="#3a332c" stroke-width="4.6"/>',
    '  <rect x="92" y="146" width="94" height="14" rx="6" fill="#d4ab82" stroke="#3a332c" stroke-width="4.6"/>',
    '  <circle cx="111" cy="69" r="3.6" fill="#b58524" stroke="#3a332c" stroke-width="2.8"/>',
    '  <circle cx="167" cy="69" r="3.6" fill="#b58524" stroke="#3a332c" stroke-width="2.8"/>',
    '  <circle cx="111" cy="111" r="3.6" fill="#b58524" stroke="#3a332c" stroke-width="2.8"/>',
    '  <circle cx="167" cy="111" r="3.6" fill="#b58524" stroke="#3a332c" stroke-width="2.8"/>',
    '  <circle cx="111" cy="153" r="3.6" fill="#b58524" stroke="#3a332c" stroke-width="2.8"/>',
    '  <circle cx="167" cy="153" r="3.6" fill="#b58524" stroke="#3a332c" stroke-width="2.8"/>',
    '  ' + sparkle(184, 44, 4.0),
    '  ' + sparkle(88, 168, 3.6),
    '</g>'
  ].join('');

  /* =========================================================
     告 — 甲骨文「告」: 上に牛の頭、下に大きく開いた口で告げる
     ========================================================= */
  var KOKU_SVG = [
    '<g stroke-linecap="round" stroke-linejoin="round">',
    '  <!-- 牛: 角のある牛の頭 -->',
    '  <path d="M 86 52 C 64 48 46 36 36 20 C 32 12 46 10 54 20 C 66 34 82 42 98 44 Z" fill="#d4ab82" stroke="#3a332c" stroke-width="4.6"/>',
    '  <path d="M 114 52 C 136 48 154 36 164 20 C 168 12 154 10 146 20 C 134 34 118 42 102 44 Z" fill="#d4ab82" stroke="#3a332c" stroke-width="4.6"/>',
    '  <circle cx="62" cy="54" r="8" fill="#f4dec2" stroke="#3a332c" stroke-width="4"/>',
    '  <circle cx="138" cy="54" r="8" fill="#f4dec2" stroke="#3a332c" stroke-width="4"/>',
    '  <path d="M 70 56 C 70 40 130 40 130 56 C 138 72 134 92 122 100 C 108 106 92 106 78 100 C 66 92 62 72 70 56 Z" fill="#d4ab82" stroke="#3a332c" stroke-width="4.8"/>',
    '  <circle cx="88" cy="64" r="4.5" fill="#3a332c"/>',
    '  <circle cx="112" cy="64" r="4.5" fill="#3a332c"/>',
    '  <ellipse cx="100" cy="84" rx="18" ry="12" fill="#f4dec2" stroke="#3a332c" stroke-width="4"/>',
    '  <circle cx="94" cy="84" r="2.6" fill="#3a332c"/>',
    '  <circle cx="106" cy="84" r="2.6" fill="#3a332c"/>',
    '  <path d="M 96 42 C 100 32 106 32 108 40" fill="none" stroke="#6b4527" stroke-width="4"/>',
    '  <!-- 口: 大きく開いた口 -->',
    '  <rect x="48" y="108" width="104" height="72" rx="24" fill="#fdfaf3" stroke="#3a332c" stroke-width="5.2"/>',
    '  <path d="M 62 132 C 62 118 78 116 100 116 C 122 116 138 118 138 132 C 138 154 122 168 100 168 C 78 168 62 154 62 132 Z" fill="#6b4527" stroke="#3a332c" stroke-width="4.4"/>',
    '  <path d="M 76 148 C 86 138 114 138 124 148 C 122 160 112 164 100 164 C 88 164 78 160 76 148 Z" fill="#f8b195" stroke="#3a332c" stroke-width="3.6"/>',
    '  <path d="M 38 122 C 30 130 30 146 38 154 M 30 116 C 22 128 22 148 30 160" fill="none" stroke="#b58524" stroke-width="4"/>',
    '  <path d="M 162 122 C 170 130 170 146 162 154 M 170 116 C 178 128 178 148 170 160" fill="none" stroke="#b58524" stroke-width="4"/>',
    '  ' + sparkle(100, 26, 4.0),
    '  ' + sparkle(24, 92, 3.4),
    '  ' + sparkle(176, 92, 3.4),
    '</g>'
  ].join('');

  /* =========================================================
     混 — 部品古文字（氵＋昆）: 左に流れる水、右に日と二人（比）が水を混ぜる
     ========================================================= */
  var KON_SVG = [
    '<g stroke-linecap="round" stroke-linejoin="round">',
    '  <!-- 氵: 三つのしずく -->',
    '  <path d="M 36 28 C 44 42 50 52 50 64 C 50 76 42 84 32 84 C 22 84 14 76 14 64 C 14 52 26 42 36 28 Z" fill="#5fa8cc" stroke="#3a332c" stroke-width="4.6"/>',
    '  <path d="M 26 56 C 24 62 24 68 28 72" fill="none" stroke="#bce2f2" stroke-width="3.2"/>',
    '  <path d="M 39 88 C 47 98 51 106 51 114 C 51 124 44 130 37 130 C 29 130 23 124 23 114 C 23 106 31 98 39 88 Z" fill="#9fc3e0" stroke="#3a332c" stroke-width="4.4"/>',
    '  <path d="M 34 142 C 44 154 50 164 50 172 C 50 182 42 188 32 188 C 22 188 14 182 14 172 C 14 164 24 154 34 142 Z" fill="#5fa8cc" stroke="#3a332c" stroke-width="4.6"/>',
    '  <!-- 昆: 日（太陽） -->',
    '  <circle cx="132" cy="62" r="30" fill="#fae39e" stroke="#3a332c" stroke-width="4.8"/>',
    '  <path d="M 104 62 L 160 62" fill="none" stroke="#b58524" stroke-width="4.4"/>',
    '  <path d="M 132 22 L 132 14 M 162 34 L 168 28 M 102 34 L 96 28" fill="none" stroke="#e8b84b" stroke-width="4"/>',
    '  <!-- 比: 水を混ぜる二人 -->',
    '  <circle cx="108" cy="110" r="11" fill="#f4dec2" stroke="#3a332c" stroke-width="4.4"/>',
    '  <path d="M 98 108 C 100 96 114 94 120 102 C 116 102 112 102 108 104 C 104 104 102 106 100 112 Z" fill="#5a4636" stroke="#3a332c" stroke-width="3.4"/>',
    '  <path d="M 96 124 C 90 144 88 162 90 178 L 116 178 C 116 162 116 144 118 124 Z" fill="#9fc3e0" stroke="#3a332c" stroke-width="4.4"/>',
    '  <path d="M 112 130 C 124 134 134 142 140 152 C 142 158 134 162 130 156 C 122 148 114 142 106 138 Z" fill="#9fc3e0" stroke="#3a332c" stroke-width="4.2"/>',
    '  <circle cx="154" cy="110" r="11" fill="#f4dec2" stroke="#3a332c" stroke-width="4.4"/>',
    '  <path d="M 144 108 C 146 96 160 94 166 102 C 162 102 158 102 154 104 C 150 104 148 106 146 112 Z" fill="#5a4636" stroke="#3a332c" stroke-width="3.4"/>',
    '  <path d="M 142 124 C 136 144 136 162 138 178 L 164 178 C 166 162 166 144 166 124 Z" fill="#5fa8cc" stroke="#3a332c" stroke-width="4.4"/>',
    '  <path d="M 146 130 C 138 136 130 144 126 152 C 124 158 132 162 136 156 C 142 148 150 142 156 138 Z" fill="#5fa8cc" stroke="#3a332c" stroke-width="4.2"/>',
    '  <path d="M 124 146 C 118 154 128 160 122 170" fill="none" stroke="#5fa8cc" stroke-width="5"/>',
    '  <circle cx="130" cy="142" r="4" fill="#5fa8cc" stroke="#3a332c" stroke-width="3"/>',
    '  <circle cx="120" cy="136" r="3.2" fill="#9fc3e0" stroke="#3a332c" stroke-width="2.8"/>',
    '  <ellipse cx="102" cy="182" rx="11" ry="6" fill="#6b4527" stroke="#3a332c" stroke-width="4"/>',
    '  <ellipse cx="152" cy="182" rx="11" ry="6" fill="#6b4527" stroke="#3a332c" stroke-width="4"/>',
    '  ' + sparkle(176, 34, 3.8),
    '  ' + sparkle(90, 168, 3.2),
    '</g>'
  ].join('');

  /* =========================================================
     査 — 部品古文字（木＋且）: 上に広がる木、下に重ねた棚（且）と虫めがね
     ========================================================= */
  var SA_SVG = [
    '<g stroke-linecap="round" stroke-linejoin="round">',
    '  <!-- 木: 広がる木の枝葉 -->',
    '  <path d="M 100 14 C 76 12 56 22 48 36 C 64 48 92 48 110 40 C 124 34 132 26 128 20 C 120 14 110 14 100 14 Z" fill="#68a365" stroke="#3a332c" stroke-width="4.6"/>',
    '  <path d="M 58 28 C 40 26 24 34 20 46 C 36 56 56 54 68 44 Z" fill="#b5dcb0" stroke="#3a332c" stroke-width="4.4"/>',
    '  <path d="M 142 28 C 160 26 176 34 180 46 C 164 56 144 54 132 44 Z" fill="#8fbf6a" stroke="#3a332c" stroke-width="4.4"/>',
    '  <path d="M 144 16 C 158 12 170 18 170 28 C 158 34 146 30 142 22 Z" fill="#68a365" stroke="#3a332c" stroke-width="4.2"/>',
    '  <path d="M 100 50 C 84 56 68 58 54 56 M 100 50 C 116 56 132 58 146 56" fill="none" stroke="#6b4527" stroke-width="7"/>',
    '  <path d="M 92 48 C 92 62 90 78 92 92 L 108 92 C 110 78 108 62 108 48 Z" fill="#9e6d43" stroke="#3a332c" stroke-width="4.6"/>',
    '  <!-- 且: 重ねた棚 -->',
    '  <rect x="36" y="106" width="12" height="76" rx="5" fill="#9e6d43" stroke="#3a332c" stroke-width="4.6"/>',
    '  <rect x="152" y="106" width="12" height="76" rx="5" fill="#9e6d43" stroke="#3a332c" stroke-width="4.6"/>',
    '  <rect x="28" y="110" width="144" height="16" rx="7" fill="#d4ab82" stroke="#3a332c" stroke-width="4.8"/>',
    '  <rect x="28" y="138" width="144" height="16" rx="7" fill="#d4ab82" stroke="#3a332c" stroke-width="4.8"/>',
    '  <rect x="28" y="164" width="144" height="18" rx="7" fill="#9e6d43" stroke="#3a332c" stroke-width="4.8"/>',
    '  <circle cx="42" cy="118" r="3.4" fill="#b58524" stroke="#3a332c" stroke-width="2.6"/>',
    '  <circle cx="158" cy="118" r="3.4" fill="#b58524" stroke="#3a332c" stroke-width="2.6"/>',
    '  <!-- 虫めがね -->',
    '  <circle cx="98" cy="140" r="22" fill="#bce2f2" stroke="#3a332c" stroke-width="5"/>',
    '  <path d="M 86 132 C 90 126 98 122 106 124" fill="none" stroke="#fff6e8" stroke-width="3.4"/>',
    '  <path d="M 114 156 L 140 176 C 146 180 140 188 134 184 L 108 164 Z" fill="#9e6d43" stroke="#3a332c" stroke-width="4.4"/>',
    '  ' + sparkle(176, 26, 4.0),
    '  ' + sparkle(20, 92, 3.4),
    '</g>'
  ].join('');

  /* =========================================================
     再 — 甲骨文「再」: 上の横木に吊られた籠と、下で左右に開く二本の足
     ========================================================= */
  var SAI_SVG = [
    '<g stroke-linecap="round" stroke-linejoin="round">',
    '  <!-- 横木 -->',
    '  <path d="M 24 44 C 20 36 28 30 36 34 C 62 42 138 42 164 34 C 172 30 180 36 176 44 C 170 56 154 60 140 60 C 116 62 84 62 60 60 C 46 60 30 56 24 44 Z" fill="#9e6d43" stroke="#3a332c" stroke-width="5"/>',
    '  <path d="M 50 46 C 76 50 124 50 150 46" fill="none" stroke="#d4ab82" stroke-width="3.4"/>',
    '  <path d="M 80 60 L 80 66 M 120 60 L 120 66" fill="none" stroke="#6b4527" stroke-width="4"/>',
    '  <!-- 籠 -->',
    '  <rect x="58" y="66" width="84" height="74" rx="14" fill="#d4ab82" stroke="#3a332c" stroke-width="4.8"/>',
    '  <path d="M 72 74 L 72 132 M 90 70 L 90 136 M 110 70 L 110 136 M 128 74 L 128 132 M 64 88 L 136 88 M 64 106 L 136 106 M 64 124 L 136 124" fill="none" stroke="#9e6d43" stroke-width="3"/>',
    '  <path d="M 100 68 L 100 136" fill="none" stroke="#6b4527" stroke-width="5"/>',
    '  <!-- 二本の足 -->',
    '  <path d="M 84 140 C 76 154 62 166 46 176 C 38 182 46 190 56 184 C 74 174 88 158 96 142 Z" fill="#5fa8cc" stroke="#3a332c" stroke-width="4.6"/>',
    '  <ellipse cx="50" cy="180" rx="12" ry="7" fill="#6b4527" stroke="#3a332c" stroke-width="4.2"/>',
    '  <path d="M 116 140 C 124 154 138 166 154 176 C 162 182 154 190 144 184 C 126 174 112 158 104 142 Z" fill="#9fc3e0" stroke="#3a332c" stroke-width="4.6"/>',
    '  <ellipse cx="150" cy="180" rx="12" ry="7" fill="#6b4527" stroke="#3a332c" stroke-width="4.2"/>',
    '  ' + sparkle(18, 62, 3.6),
    '  ' + sparkle(182, 62, 3.6),
    '  ' + sparkle(100, 28, 4.0),
    '</g>'
  ].join('');

  /* =========================================================
     災 — 部品古文字（巛＋火）: 上に三本の洪水（巛）、下に燃えさかる火
     ========================================================= */
  var SAI2_SVG = [
    '<g stroke-linecap="round" stroke-linejoin="round">',
    '  <!-- 巛: 三本の流れ -->',
    '  <path d="M 32 18 C 46 28 22 40 36 52 C 41 57 44 60 44 62" fill="none" stroke="#3a332c" stroke-width="14"/>',
    '  <path d="M 32 18 C 46 28 22 40 36 52 C 41 57 44 60 44 62" fill="none" stroke="#5fa8cc" stroke-width="8"/>',
    '  <path d="M 34 22 C 40 28 30 36 32 44" fill="none" stroke="#bce2f2" stroke-width="2.6"/>',
    '  <path d="M 84 14 C 98 24 74 36 88 48 C 93 53 96 56 98 62" fill="none" stroke="#3a332c" stroke-width="14"/>',
    '  <path d="M 84 14 C 98 24 74 36 88 48 C 93 53 96 56 98 62" fill="none" stroke="#9fc3e0" stroke-width="8"/>',
    '  <path d="M 86 18 C 92 24 82 32 84 40" fill="none" stroke="#fff6e8" stroke-width="2.6"/>',
    '  <path d="M 136 18 C 150 28 126 40 140 52 C 145 57 148 60 152 62" fill="none" stroke="#3a332c" stroke-width="14"/>',
    '  <path d="M 136 18 C 150 28 126 40 140 52 C 145 57 148 60 152 62" fill="none" stroke="#5fa8cc" stroke-width="8"/>',
    '  <path d="M 138 22 C 144 28 134 36 136 44" fill="none" stroke="#bce2f2" stroke-width="2.6"/>',
    '  <!-- 火: 炎 -->',
    '  <path d="M 54 170 C 76 164 120 166 146 174 C 152 176 150 186 142 184 C 114 178 74 178 50 182 C 44 182 46 172 54 170 Z" fill="#6b4527" stroke="#3a332c" stroke-width="4.2"/>',
    '  <path d="M 72 104 C 56 120 44 138 48 158 C 52 172 66 178 76 172 C 68 156 66 132 72 104 Z" fill="#e36846" stroke="#3a332c" stroke-width="4.6"/>',
    '  <path d="M 128 104 C 144 120 156 138 152 158 C 148 172 134 178 124 172 C 132 156 134 132 128 104 Z" fill="#e36846" stroke="#3a332c" stroke-width="4.6"/>',
    '  <path d="M 100 72 C 84 100 66 118 74 148 C 78 164 90 174 100 174 C 114 174 128 160 128 140 C 128 118 112 100 100 72 Z" fill="#e8b84b" stroke="#3a332c" stroke-width="4.8"/>',
    '  <path d="M 100 104 C 90 122 84 136 90 152 C 94 162 106 162 110 152 C 116 138 108 122 100 104 Z" fill="#fae39e" stroke="#3a332c" stroke-width="4"/>',
    '  <circle cx="110" cy="62" r="4" fill="#e36846" stroke="#3a332c" stroke-width="3"/>',
    '  <circle cx="86" cy="56" r="3" fill="#e8b84b" stroke="#3a332c" stroke-width="2.8"/>',
    '  <circle cx="152" cy="88" r="3.6" fill="#e36846" stroke="#3a332c" stroke-width="2.8"/>',
    '  ' + sparkle(160, 80, 3.8),
    '  ' + sparkle(42, 96, 3.6),
    '  ' + sparkle(164, 168, 3.4),
    '</g>'
  ].join('');

  /* =========================================================
     妻 — 金文「妻」: 髪飾りをつけ、櫛で髪をととのえる女性
     ========================================================= */
  var SAI3_SVG = [
    '<g stroke-linecap="round" stroke-linejoin="round">',
    '  <!-- 髪飾り（かんざしと櫛） -->',
    '  <path d="M 72 34 L 142 54" fill="none" stroke="#3a332c" stroke-width="10"/>',
    '  <path d="M 72 34 L 142 54" fill="none" stroke="#e8b84b" stroke-width="5.5"/>',
    '  <circle cx="70" cy="32" r="7" fill="#e8b84b" stroke="#3a332c" stroke-width="4"/>',
    '  <circle cx="144" cy="56" r="7" fill="#e8b84b" stroke="#3a332c" stroke-width="4"/>',
    '  <path d="M 132 26 L 74 56" fill="none" stroke="#3a332c" stroke-width="10"/>',
    '  <path d="M 132 26 L 74 56" fill="none" stroke="#e8b84b" stroke-width="5.5"/>',
    '  <circle cx="134" cy="24" r="7" fill="#e8b84b" stroke="#3a332c" stroke-width="4"/>',
    '  <circle cx="72" cy="58" r="7" fill="#e8b84b" stroke="#3a332c" stroke-width="4"/>',
    '  <!-- 髪と顔 -->',
    '  <path d="M 118 58 C 138 56 150 70 144 86 C 136 94 124 88 122 78 Z" fill="#5a4636" stroke="#3a332c" stroke-width="4.2"/>',
    '  <circle cx="106" cy="66" r="18" fill="#f4dec2" stroke="#3a332c" stroke-width="4.6"/>',
    '  <path d="M 86 62 C 84 40 108 30 128 40 C 140 46 142 60 134 68 C 126 54 108 48 92 56 C 90 64 88 70 86 62 Z" fill="#5a4636" stroke="#3a332c" stroke-width="4.2"/>',
    '  <path d="M 98 66 C 102 62 108 62 110 66 M 104 76 C 108 80 114 80 118 76" fill="none" stroke="#3a332c" stroke-width="3.2"/>',
    '  <circle cx="94" cy="73" r="4" fill="#fad0d0" stroke="#3a332c" stroke-width="2.4"/>',
    '  <!-- 着物 -->',
    '  <path d="M 100 86 C 82 96 72 116 68 142 C 64 160 70 176 84 182 C 108 190 142 186 158 172 C 164 164 162 148 154 134 C 144 112 134 96 124 88 Z" fill="#f4a6b8" stroke="#3a332c" stroke-width="4.8"/>',
    '  <path d="M 104 88 C 108 102 116 108 124 108 C 120 98 120 90 122 86 Z" fill="#fdfaf3" stroke="#3a332c" stroke-width="4.2"/>',
    '  <path d="M 76 120 C 98 114 128 114 150 122 L 148 138 C 126 130 98 130 78 136 Z" fill="#e8b84b" stroke="#3a332c" stroke-width="4.6"/>',
    '  <path d="M 108 96 C 96 92 86 86 78 76 C 74 70 82 64 88 70 C 96 80 108 86 118 90 Z" fill="#f4a6b8" stroke="#3a332c" stroke-width="4.4"/>',
    '  <circle cx="78" cy="68" r="8" fill="#f4dec2" stroke="#3a332c" stroke-width="4.2"/>',
    '  <rect x="66" y="56" width="16" height="6" rx="2" fill="#e8b84b" stroke="#3a332c" stroke-width="3.2"/>',
    '  <path d="M 70 62 L 70 68 M 76 62 L 76 68" fill="none" stroke="#3a332c" stroke-width="2.4"/>',
    '  <path d="M 138 108 C 150 124 156 142 154 160 C 152 168 142 168 140 160 C 140 144 132 126 126 114 Z" fill="#f4a6b8" stroke="#3a332c" stroke-width="4.4"/>',
    '  <circle cx="104" cy="152" r="4" fill="#fad0d0" stroke="#3a332c" stroke-width="2.8"/>',
    '  <circle cx="132" cy="164" r="4" fill="#fad0d0" stroke="#3a332c" stroke-width="2.8"/>',
    '  <circle cx="88" cy="164" r="4" fill="#fad0d0" stroke="#3a332c" stroke-width="2.8"/>',
    '  ' + sparkle(172, 40, 4.0),
    '  ' + sparkle(24, 120, 3.4),
    '  ' + sparkle(172, 152, 3.4),
    '</g>'
  ].join('');

  /* =========================================================
     採 — 部品古文字（扌＋采）: 左に摘む手、右に爪（手）と木の実の木
     ========================================================= */
  var SAI4_SVG = [
    '<g stroke-linecap="round" stroke-linejoin="round">',
    '  <!-- 扌: 手 -->',
    '  <path d="M 30 100 C 28 84 34 78 40 82 C 44 88 42 100 42 104 Z" fill="#f4dec2" stroke="#3a332c" stroke-width="4.2"/>',
    '  <path d="M 44 98 C 44 82 50 78 54 84 C 56 90 54 102 52 106 Z" fill="#f4dec2" stroke="#3a332c" stroke-width="4.2"/>',
    '  <path d="M 24 126 C 14 118 14 106 22 104 C 28 106 30 118 30 126 Z" fill="#f4dec2" stroke="#3a332c" stroke-width="4.2"/>',
    '  <path d="M 22 144 C 18 126 22 108 32 98 C 42 90 52 96 52 108 C 54 100 62 102 60 114 C 62 130 54 144 44 150 C 36 154 28 152 22 144 Z" fill="#f4dec2" stroke="#3a332c" stroke-width="4.6"/>',
    '  <path d="M 16 180 C 16 158 24 144 38 136 C 50 130 60 138 56 150 C 48 164 44 172 44 184 C 38 190 22 190 16 180 Z" fill="#5fa8cc" stroke="#3a332c" stroke-width="4.6"/>',
    '  <path d="M 64 86 C 70 80 78 78 84 80" fill="none" stroke="#3a332c" stroke-width="3.2"/>',
    '  <!-- 爪: 木の実をつまむ手 -->',
    '  <rect x="96" y="16" width="58" height="18" rx="8" fill="#5fa8cc" stroke="#3a332c" stroke-width="4.4"/>',
    '  <path d="M 94 34 C 116 28 140 28 158 34 C 164 44 160 54 152 58 C 138 50 114 50 100 58 C 92 54 90 42 94 34 Z" fill="#f4dec2" stroke="#3a332c" stroke-width="4.6"/>',
    '  <path d="M 100 54 C 96 66 98 76 104 78 C 110 76 110 64 108 54 Z" fill="#f4dec2" stroke="#3a332c" stroke-width="4"/>',
    '  <path d="M 114 54 C 112 68 114 80 120 82 C 126 80 126 66 124 54 Z" fill="#f4dec2" stroke="#3a332c" stroke-width="4"/>',
    '  <path d="M 130 54 C 130 68 132 80 138 82 C 144 80 144 66 142 54 Z" fill="#f4dec2" stroke="#3a332c" stroke-width="4"/>',
    '  <path d="M 146 54 C 148 64 148 74 154 76 C 160 72 160 62 158 52 Z" fill="#f4dec2" stroke="#3a332c" stroke-width="4"/>',
    '  <!-- 木: 木の実の木 -->',
    '  <path d="M 122 82 C 120 112 118 148 120 178 C 122 186 134 186 136 178 C 138 148 136 112 134 82 Z" fill="#9e6d43" stroke="#3a332c" stroke-width="4.8"/>',
    '  <path d="M 128 114 C 110 110 94 104 84 94 M 130 122 C 148 118 164 110 174 98" fill="none" stroke="#6b4527" stroke-width="7"/>',
    '  <path d="M 100 98 C 84 92 74 100 78 112 C 90 118 102 114 106 104 Z" fill="#b5dcb0" stroke="#3a332c" stroke-width="4.2"/>',
    '  <path d="M 156 100 C 172 94 182 102 178 114 C 166 120 154 116 150 106 Z" fill="#8fbf6a" stroke="#3a332c" stroke-width="4.2"/>',
    '  <path d="M 104 150 C 90 146 82 154 86 164 C 98 170 110 164 112 156 Z" fill="#68a365" stroke="#3a332c" stroke-width="4.2"/>',
    '  <path d="M 150 152 C 164 148 174 156 170 166 C 158 172 146 166 144 158 Z" fill="#b5dcb0" stroke="#3a332c" stroke-width="4.2"/>',
    '  <circle cx="100" cy="136" r="7" fill="#e88c8c" stroke="#3a332c" stroke-width="3.6"/>',
    '  <circle cx="154" cy="140" r="7" fill="#e88c8c" stroke="#3a332c" stroke-width="3.6"/>',
    '  <circle cx="120" cy="158" r="6" fill="#e88c8c" stroke="#3a332c" stroke-width="3.4"/>',
    '  <circle cx="140" cy="168" r="6" fill="#e88c8c" stroke="#3a332c" stroke-width="3.4"/>',
    '  <circle cx="170" cy="138" r="5" fill="#e88c8c" stroke="#3a332c" stroke-width="3.2"/>',
    '  <circle cx="98" cy="133" r="2.4" fill="#fdfaf3"/>',
    '  <circle cx="152" cy="137" r="2.4" fill="#fdfaf3"/>',
    '  ' + sparkle(86, 74, 3.8),
    '  ' + sparkle(176, 74, 3.6),
    '  ' + sparkle(68, 170, 3.2),
    '</g>'
  ].join('');

  window.APP17_V2_ITEMS.push(
    /* 険（形声: ⻖＋僉） */
    {
      char: '険',
      mode: 'phono',
      components: [
        { glyph: '阝', label: 'こざとへん（阝）' },
        { glyph: '僉', label: 'ケン（音）' }
      ],
      illustrationSvg: KEN_SVG
    },
    /* 検（形声: 木＋僉） */
    {
      char: '検',
      mode: 'phono',
      components: [
        { glyph: '木', label: 'きへん（木）' },
        { glyph: '僉', label: 'ケン（音）' }
      ],
      illustrationSvg: KEN2_SVG
    },
    /* 限（形声: ⻖＋艮） */
    {
      char: '限',
      mode: 'phono',
      components: [
        { glyph: '阝', label: 'こざとへん（阝）' },
        { glyph: '艮', label: 'ゲン（音）' }
      ],
      illustrationSvg: GEN_SVG
    },
    /* 現（形声: 王＋見・部品合成） */
    {
      char: '現',
      mode: 'phono',
      components: [
        { glyph: '王', label: 'たま（王）' },
        { glyph: '見', label: 'ゲン（音）' }
      ],
      illustrationParts: [
        { part: '王', box: { x: 6, y: 16, w: 66, h: 168 }, preserveAspectRatio: 'none' },
        { part: '見', box: { x: 76, y: 10, w: 114, h: 180 }, preserveAspectRatio: 'none' }
      ]
    },
    /* 減（形声: 氵＋咸） */
    {
      char: '減',
      mode: 'phono',
      components: [
        { glyph: '氵', label: 'さんずい（氵）' },
        { glyph: '咸', label: 'ゲン（音）' }
      ],
      illustrationSvg: GEN2_SVG
    },
    /* 故（形声: 攵＋古） */
    {
      char: '故',
      mode: 'phono',
      components: [
        { glyph: '攵', label: '手に棒を持つ（攵）' },
        { glyph: '古', label: 'コ（音）' }
      ],
      illustrationSvg: KO_SVG
    },
    /* 個（形声: 亻＋固） */
    {
      char: '個',
      mode: 'phono',
      components: [
        { glyph: '亻', label: 'にんべん（亻）' },
        { glyph: '固', label: 'コ（音）' }
      ],
      illustrationSvg: KO2_SVG
    },
    /* 護（形声: 言＋蒦） */
    {
      char: '護',
      mode: 'phono',
      components: [
        { glyph: '言', label: 'ごんべん（言）' },
        { glyph: '蒦', label: 'ゴ（音）' }
      ],
      illustrationSvg: GO_SVG
    },
    /* 効（形声: 力＋交・部品合成） */
    {
      char: '効',
      mode: 'phono',
      components: [
        { glyph: '力', label: 'ちから（力）' },
        { glyph: '交', label: 'コウ（音）' }
      ],
      illustrationParts: [
        { part: '交', box: { x: 6, y: 16, w: 114, h: 168 }, preserveAspectRatio: 'none' },
        { part: '力', box: { x: 124, y: 10, w: 66, h: 180 }, preserveAspectRatio: 'none' }
      ]
    },
    /* 厚（形声: 厂＋𣆪） */
    {
      char: '厚',
      mode: 'phono',
      components: [
        { glyph: '厂', label: 'がけ（厂）' },
        { glyph: '𣆪', label: 'コウ（音）' }
      ],
      illustrationSvg: '<g data-origin-fit="1" transform="translate(14.0122 17.2815) scale(0.78 0.8121)">' + KOU_SVG + '</g>'},
    /* 耕（形声: 耒＋井） */
    {
      char: '耕',
      mode: 'phono',
      components: [
        { glyph: '耒', label: 'すきへん（耒）' },
        { glyph: '井', label: 'コウ（音）' }
      ],
      illustrationSvg: KOU2_SVG
    },
    /* 航（形声: 舟＋亢） */
    {
      char: '航',
      mode: 'phono',
      components: [
        { glyph: '舟', label: 'ふねへん（舟）' },
        { glyph: '亢', label: 'コウ（音）' }
      ],
      illustrationSvg: KOU3_SVG
    },
    /* 鉱（形声: 金＋広） */
    {
      char: '鉱',
      mode: 'phono',
      components: [
        { glyph: '金', label: 'かねへん（金）' },
        { glyph: '広', label: 'コウ（音）' }
      ],
      illustrationSvg: KOU4_SVG
    },
    /* 構（形声: 木＋冓） */
    {
      char: '構',
      mode: 'phono',
      components: [
        { glyph: '木', label: 'きへん（木）' },
        { glyph: '冓', label: 'コウ（音）' }
      ],
      illustrationSvg: KOU5_SVG
    },
    /* 興（象形） */
    {
      char: '興',
      mode: 'pictograph',
      illustrationSvg: KYO_SVG
    },
    /* 講（形声: 言＋冓） */
    {
      char: '講',
      mode: 'phono',
      components: [
        { glyph: '言', label: 'ごんべん（言）' },
        { glyph: '冓', label: 'コウ（音）' }
      ],
      illustrationSvg: KOU6_SVG
    },
    /* 告（会意: 牛＋口） */
    {
      char: '告',
      mode: 'ideograph',
      components: [
        { glyph: '牛', label: 'うし（牛）' },
        { glyph: '口', label: 'くち（口）' }
      ],
      illustrationSvg: KOKU_SVG
    },
    /* 混（形声: 氵＋昆） */
    {
      char: '混',
      mode: 'phono',
      components: [
        { glyph: '氵', label: 'さんずい（氵）' },
        { glyph: '昆', label: 'コン（音）' }
      ],
      illustrationSvg: KON_SVG
    },
    /* 査（形声: 木＋且） */
    {
      char: '査',
      mode: 'phono',
      components: [
        { glyph: '木', label: 'き（木）' },
        { glyph: '且', label: 'サ（音）' }
      ],
      illustrationSvg: SA_SVG
    },
    /* 再（象形） */
    {
      char: '再',
      mode: 'pictograph',
      illustrationSvg: SAI_SVG
    },
    /* 災（形声: 火＋巛） */
    {
      char: '災',
      mode: 'phono',
      components: [
        { glyph: '火', label: 'ひ（火）' },
        { glyph: '巛', label: 'サイ（音）' }
      ],
      illustrationSvg: SAI2_SVG
    },
    /* 妻（象形） */
    {
      char: '妻',
      mode: 'pictograph',
      illustrationSvg: SAI3_SVG
    },
    /* 採（形声: 扌＋采） */
    {
      char: '採',
      mode: 'phono',
      components: [
        { glyph: '扌', label: 'てへん（扌）' },
        { glyph: '采', label: 'サイ（音）' }
      ],
      illustrationSvg: SAI4_SVG
    },
    /* 際（形声: ⻖＋祭・部品合成） */
    {
      char: '際',
      mode: 'phono',
      components: [
        { glyph: '阝', label: 'こざとへん（阝）' },
        { glyph: '祭', label: 'サイ（音）' }
      ],
      illustrationParts: [
        { part: '阝', box: { x: 6, y: 16, w: 54, h: 168 }, preserveAspectRatio: 'none' },
        { part: '祭', box: { x: 64, y: 10, w: 126, h: 180 }, preserveAspectRatio: 'none' }
      ]
    }
  );

})();
