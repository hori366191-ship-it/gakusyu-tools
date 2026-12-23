/* app17 v2 小4 人・決まり・建物・自然（バッチ 4-7: 25字）
 * 収録字: 念 敗 梅 博 阪 飯 飛 必 票 標 不 夫 付 府 阜 富 副 兵 別 辺 変 便 包 法 望
 * 形声: 敗・梅・博・阪・飯・標・府・富・副・辺・望（11字）
 * 会意: 念・必・票・付・兵・別・変・便・法（9字）
 * 象形: 飛・不・夫・阜・包（5字）
 * 各字の最古古文字（甲骨文・金文・小篆・部品古文字）の姿勢・重心・シルエットに一致させた
 * 図鑑トーンSVG。統一パレット（和紙 / 水 / 葉 / 木・土 / 太陽 / 金 / 肌 / 岩 / 藍 / 桃）＋墨線 #3a332c。
 * 念・敗・梅・阪・飯・付は既存の小1〜小3単体字および共通部首パーツで綺麗に合成（illustrationParts）。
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
     博 — 小篆「博」: 左に十、右に尃（甫の器と寸の手）
     ========================================================= */
  var HAKU_SVG = [
    '<g stroke-linecap="round" stroke-linejoin="round">',
    '  <!-- 十: 左の柱 -->',
    '  <rect x="36" y="28" width="20" height="144" rx="8" fill="#d4ab82" stroke="#3a332c" stroke-width="4.8"/>',
    '  <rect x="14" y="50" width="64" height="18" rx="8" fill="#d4ab82" stroke="#3a332c" stroke-width="4.8"/>',
    '  <path d="M 40 40 L 40 160" fill="none" stroke="#f4dec2" stroke-width="3.4"/>',
    '  <!-- 尃: 右の甫（格子の器） -->',
    '  <path d="M 128 18 L 146 18 L 144 44 L 130 44 Z" fill="#68a365" stroke="#3a332c" stroke-width="4.4"/>',
    '  <rect x="92" y="42" width="86" height="78" rx="10" fill="#b5dcb0" stroke="#3a332c" stroke-width="4.8"/>',
    '  <path d="M 118 46 L 118 118 M 152 46 L 152 118 M 96 80 L 174 80" fill="none" stroke="#3f7340" stroke-width="3.8"/>',
    '  <!-- 寸: 下の手 -->',
    '  <path d="M 104 138 C 96 148 96 166 108 174 C 126 182 152 180 168 170 C 176 164 176 150 166 146 C 154 142 136 146 124 144 C 118 142 110 136 104 138 Z" fill="#f4dec2" stroke="#3a332c" stroke-width="4.8"/>',
    '  <path d="M 118 152 C 126 148 138 148 148 152 M 116 164 C 128 160 144 160 156 164" fill="none" stroke="#d4ab82" stroke-width="3.4"/>',
    '  <path d="M 136 128 C 134 140 136 150 142 158" fill="none" stroke="#3a332c" stroke-width="3.8"/>',
    '  ' + sparkle(74, 168, 4.2),
    '  ' + sparkle(170, 62, 4),
    '</g>'
  ].join('');

  /* =========================================================
     飛 — 甲骨文「飛」: 翼を左右に広げ、尾羽を下に開いた鳥
     ========================================================= */
  var TOBU_SVG = [
    '<g stroke-linecap="round" stroke-linejoin="round">',
    '  <!-- 翼: 上に大きく弧を張る左右の翼 -->',
    '  <path d="M 51 91 C 61 70 73 50 87 36 C 93 30 101 26 107 25 C 110 30 106 36 100 42 C 86 54 74 72 64 94 C 60 99 49 98 51 91 Z" fill="#9fc3e0" stroke="#3a332c" stroke-width="4.8"/>',
    '  <path d="M 105 25 C 115 23 128 23 135 28 C 140 42 144 66 147 84 C 147 90 139 92 137 86 C 133 68 128 50 122 40 C 116 40 110 44 104 50 C 102 38 102 30 105 25 Z" fill="#9fc3e0" stroke="#3a332c" stroke-width="4.8"/>',
    '  <path d="M 68 82 C 76 68 86 54 98 44 M 120 38 C 128 52 134 68 138 82" fill="none" stroke="#4d7ea8" stroke-width="3.4"/>',
    '  <!-- 鳥のあたま -->',
    '  <circle cx="112" cy="40" r="9" fill="#fff6e8" stroke="#3a332c" stroke-width="4.2"/>',
    '  <circle cx="115" cy="39" r="2.4" fill="#3a332c"/>',
    '  <path d="M 119 43 C 124 43 128 44 131 46 C 127 49 122 49 119 47 Z" fill="#e8b84b" stroke="#3a332c" stroke-width="3"/>',
    '  <!-- 尾: 下に開く幾の字の尾羽 -->',
    '  <path d="M 66 106 C 80 102 106 102 121 106 C 133 120 142 142 147 161 C 147 167 140 168 138 163 C 132 146 124 126 116 116 C 104 113 82 113 70 118 C 66 126 62 146 60 168 C 58 174 51 172 52 166 C 54 144 58 122 66 106 Z" fill="#4d7ea8" stroke="#3a332c" stroke-width="4.8"/>',
    '  <path d="M 76 120 C 74 138 70 154 66 164 M 110 120 C 118 138 126 152 132 160" fill="none" stroke="#2d5478" stroke-width="3.4"/>',
    '  <path d="M 82 108 C 98 106 110 106 118 108" fill="none" stroke="#bce2f2" stroke-width="3"/>',
    '  ' + sparkle(78, 142, 3),
    '  ' + sparkle(118, 146, 3),
    '</g>'
  ].join('');

  /* =========================================================
     必 — 金文「必」: 心に刃物（弋）をしるす形
     ========================================================= */
  var KANARAZU_SVG = [
    '<g stroke-linecap="round" stroke-linejoin="round">',
    '  <!-- 心のしるし: 左右にそり返る赤い弧 -->',
    '  <path d="M 58 74 C 44 92 44 112 58 130" fill="none" stroke="#3a332c" stroke-width="11"/>',
    '  <path d="M 58 74 C 44 92 44 112 58 130" fill="none" stroke="#e88c8c" stroke-width="5"/>',
    '  <path d="M 142 74 C 156 92 156 112 142 130" fill="none" stroke="#3a332c" stroke-width="11"/>',
    '  <path d="M 142 74 C 156 92 156 112 142 130" fill="none" stroke="#e88c8c" stroke-width="5"/>',
    '  <!-- 刃物（弋）: 縦に長い葉形の刃 -->',
    '  <path d="M 100 16 C 122 42 132 74 126 104 C 122 118 112 128 100 136 C 88 128 78 118 74 104 C 68 74 78 42 100 16 Z" fill="#cbd4db" stroke="#3a332c" stroke-width="4.8"/>',
    '  <path d="M 100 30 C 110 50 116 72 112 96" fill="none" stroke="#fdfaf3" stroke-width="4"/>',
    '  <!-- 鍔と柄 -->',
    '  <rect x="66" y="132" width="68" height="14" rx="7" fill="#e8b84b" stroke="#3a332c" stroke-width="4.6"/>',
    '  <rect x="93" y="146" width="14" height="38" rx="7" fill="#9e6d43" stroke="#3a332c" stroke-width="4.6"/>',
    '  <path d="M 94 158 L 106 158 M 94 170 L 106 170" fill="none" stroke="#6b4527" stroke-width="3.2"/>',
    '  ' + sparkle(80, 36, 4),
    '  ' + sparkle(164, 44, 4.2),
    '</g>'
  ].join('');

  /* =========================================================
     票 — 小篆「票」: 上に火をのせた西（襾）、下に示（祭壇）
     ========================================================= */
  var HYO_SVG = [
    '<g stroke-linecap="round" stroke-linejoin="round">',
    '  <!-- 火: 上の炎 -->',
    '  <path d="M 100 10 C 112 24 118 38 114 52 C 110 64 100 70 100 70 C 86 66 76 54 80 40 C 84 42 90 44 94 42 C 92 30 94 20 100 10 Z" fill="#e36846" stroke="#3a332c" stroke-width="4.4"/>',
    '  <path d="M 100 32 C 106 42 106 54 100 62 C 92 56 92 42 100 32 Z" fill="#fae39e"/>',
    '  <!-- 西（襾）: 炎を受ける広口の器 -->',
    '  <rect x="34" y="64" width="132" height="36" rx="14" fill="#f8b195" stroke="#3a332c" stroke-width="4.8"/>',
    '  <path d="M 68 70 C 58 78 58 88 68 94 M 132 70 C 142 78 142 88 132 94" fill="none" stroke="#3a332c" stroke-width="3.8"/>',
    '  <!-- 示: 祭壇（横木・柱・左右の脚） -->',
    '  <rect x="26" y="112" width="148" height="14" rx="7" fill="#c9915a" stroke="#3a332c" stroke-width="4.6"/>',
    '  <rect x="93" y="126" width="14" height="38" rx="6" fill="#c9915a" stroke="#3a332c" stroke-width="4.6"/>',
    '  <path d="M 90 164 C 78 170 62 176 48 180 M 110 164 C 122 170 138 176 152 180" fill="none" stroke="#3a332c" stroke-width="12"/>',
    '  <path d="M 90 164 C 78 170 62 176 48 180 M 110 164 C 122 170 138 176 152 180" fill="none" stroke="#c9915a" stroke-width="5.6"/>',
    '  <circle cx="46" cy="144" r="6" fill="#e8b84b" stroke="#3a332c" stroke-width="3"/>',
    '  <circle cx="154" cy="144" r="6" fill="#e8b84b" stroke="#3a332c" stroke-width="3"/>',
    '  ' + sparkle(176, 40, 4),
    '  ' + sparkle(24, 96, 4.2),
    '</g>'
  ].join('');

  /* =========================================================
     標 — 小篆「標」: 左に木、右に票（炎の器と祭壇）
     ========================================================= */
  var SHIRUSHI_SVG = [
    '<g stroke-linecap="round" stroke-linejoin="round">',
    '  <!-- 木: 左の木（幹と枝と葉） -->',
    '  <path d="M 42 180 C 38 146 38 112 44 76" fill="none" stroke="#3a332c" stroke-width="16"/>',
    '  <path d="M 42 180 C 38 146 38 112 44 76" fill="none" stroke="#9e6d43" stroke-width="8"/>',
    '  <path d="M 40 122 C 30 114 22 104 18 92 M 42 140 C 54 132 62 122 68 108" fill="none" stroke="#3a332c" stroke-width="12"/>',
    '  <path d="M 40 122 C 30 114 22 104 18 92 M 42 140 C 54 132 62 122 68 108" fill="none" stroke="#9e6d43" stroke-width="5.6"/>',
    '  <circle cx="42" cy="44" r="26" fill="#68a365" stroke="#3a332c" stroke-width="4.8"/>',
    '  <circle cx="26" cy="64" r="13" fill="#8fbf6a" stroke="#3a332c" stroke-width="4.4"/>',
    '  <circle cx="60" cy="64" r="15" fill="#68a365" stroke="#3a332c" stroke-width="4.4"/>',
    '  <path d="M 28 44 C 34 36 48 34 56 40" fill="none" stroke="#b5dcb0" stroke-width="4"/>',
    '  <!-- 票: 右の炎と器 -->',
    '  <path d="M 136 8 C 146 20 150 32 146 42 C 142 50 136 54 136 54 C 124 50 116 40 120 30 C 124 32 128 32 130 30 C 128 22 132 14 136 8 Z" fill="#e36846" stroke="#3a332c" stroke-width="4"/>',
    '  <rect x="88" y="42" width="98" height="54" rx="12" fill="#f8b195" stroke="#3a332c" stroke-width="4.8"/>',
    '  <path d="M 118 50 C 110 62 110 76 118 88 M 154 50 C 162 62 162 76 154 88" fill="none" stroke="#3a332c" stroke-width="3.8"/>',
    '  <!-- 示: 下の祭壇 -->',
    '  <rect x="84" y="104" width="102" height="14" rx="7" fill="#c9915a" stroke="#3a332c" stroke-width="4.6"/>',
    '  <rect x="130" y="118" width="14" height="42" rx="6" fill="#c9915a" stroke="#3a332c" stroke-width="4.6"/>',
    '  <path d="M 128 158 C 114 166 100 174 88 178 M 146 158 C 158 164 170 170 180 176" fill="none" stroke="#3a332c" stroke-width="12"/>',
    '  <path d="M 128 158 C 114 166 100 174 88 178 M 146 158 C 158 164 170 170 180 176" fill="none" stroke="#c9915a" stroke-width="5.6"/>',
    '  <circle cx="94" cy="136" r="5.4" fill="#e8b84b" stroke="#3a332c" stroke-width="2.8"/>',
    '  <circle cx="178" cy="136" r="5.4" fill="#e8b84b" stroke="#3a332c" stroke-width="2.8"/>',
    '  ' + sparkle(80, 150, 4),
    '</g>'
  ].join('');

  /* =========================================================
     不 — 甲骨文「不」: 花の萼（がく）の形
     ========================================================= */
  var GAKU_SVG = [
    '<g stroke-linecap="round" stroke-linejoin="round">',
    '  <!-- 中央の萼片 -->',
    '  <path d="M 100 14 C 114 44 116 86 106 118 C 102 128 98 128 94 118 C 84 86 86 44 100 14 Z" fill="#8fbf6a" stroke="#3a332c" stroke-width="4.8"/>',
    '  <path d="M 100 30 C 104 54 104 84 100 110" fill="none" stroke="#3f7340" stroke-width="3.6"/>',
    '  <!-- 左右にひらく萼片 -->',
    '  <path d="M 96 122 C 78 104 54 84 34 60 C 30 52 38 44 46 48 C 68 60 88 76 104 96 Z" fill="#68a365" stroke="#3a332c" stroke-width="4.8"/>',
    '  <path d="M 104 122 C 122 104 146 84 166 60 C 170 52 162 44 154 48 C 132 60 112 76 96 96 Z" fill="#68a365" stroke="#3a332c" stroke-width="4.8"/>',
    '  <path d="M 58 78 C 72 88 86 100 96 112 M 142 78 C 128 88 114 100 104 112" fill="none" stroke="#3f7340" stroke-width="3.2"/>',
    '  <!-- 花托のふくらみ -->',
    '  <path d="M 68 130 C 84 120 116 120 132 130 C 136 150 122 170 100 182 C 78 170 64 150 68 130 Z" fill="#b5dcb0" stroke="#3a332c" stroke-width="4.8"/>',
    '  <path d="M 86 142 C 94 152 106 152 114 142" fill="none" stroke="#3f7340" stroke-width="3.6"/>',
    '  <circle cx="100" cy="160" r="5" fill="#f4a6b8" stroke="#3a332c" stroke-width="2.6"/>',
    '  ' + sparkle(158, 128, 4.2),
    '  ' + sparkle(42, 122, 4),
    '</g>'
  ].join('');

  /* =========================================================
     夫 — 甲骨文「夫」: かんざしを頭にさした成人の男
     ========================================================= */
  var OTTO_SVG = [
    '<g stroke-linecap="round" stroke-linejoin="round">',
    '  <!-- かんざしの横棒 -->',
    '  <rect x="50" y="18" width="100" height="11" rx="5" fill="#e8b84b" stroke="#3a332c" stroke-width="4"/>',
    '  <!-- 頭 -->',
    '  <circle cx="100" cy="46" r="20" fill="#f4dec2" stroke="#3a332c" stroke-width="4.8"/>',
    '  <path d="M 82 38 C 82 22 96 14 108 16 C 118 18 122 26 120 34 C 110 28 96 28 88 32 Z" fill="#5a4636" stroke="#3a332c" stroke-width="3.8"/>',
    '  <circle cx="93" cy="48" r="2.6" fill="#3a332c"/>',
    '  <circle cx="108" cy="48" r="2.6" fill="#3a332c"/>',
    '  <path d="M 94 58 C 98 61 103 61 107 58" fill="none" stroke="#3a332c" stroke-width="3"/>',
    '  <!-- 広げた両腕 -->',
    '  <path d="M 24 102 C 30 86 52 78 82 78 L 118 78 C 148 78 170 86 176 102 C 166 112 144 116 118 112 L 82 112 C 56 116 34 112 24 102 Z" fill="#4d7ea8" stroke="#3a332c" stroke-width="4.8"/>',
    '  <circle cx="26" cy="101" r="9" fill="#f4dec2" stroke="#3a332c" stroke-width="4"/>',
    '  <circle cx="174" cy="101" r="9" fill="#f4dec2" stroke="#3a332c" stroke-width="4"/>',
    '  <!-- 胴 -->',
    '  <path d="M 80 78 C 74 100 74 126 80 142 L 120 142 C 126 126 126 100 120 78 Z" fill="#4d7ea8" stroke="#3a332c" stroke-width="4.8"/>',
    '  <path d="M 100 80 L 100 142" fill="none" stroke="#2d5478" stroke-width="3.6"/>',
    '  <rect x="76" y="124" width="48" height="12" rx="5" fill="#e8b84b" stroke="#3a332c" stroke-width="3.6"/>',
    '  <!-- 踏ん張る両脚 -->',
    '  <path d="M 84 142 C 76 156 68 170 62 184 C 74 186 86 180 94 166 L 98 146 Z" fill="#2d5478" stroke="#3a332c" stroke-width="4.6"/>',
    '  <path d="M 116 142 C 124 156 132 170 138 184 C 126 186 114 180 106 166 L 102 146 Z" fill="#2d5478" stroke="#3a332c" stroke-width="4.6"/>',
    '  <path d="M 52 184 C 60 180 72 180 78 184" fill="none" stroke="#3a332c" stroke-width="5"/>',
    '  <path d="M 148 184 C 140 180 128 180 122 184" fill="none" stroke="#3a332c" stroke-width="5"/>',
    '  ' + sparkle(166, 60, 4),
    '  ' + sparkle(32, 148, 4.2),
    '</g>'
  ].join('');

  /* =========================================================
     府 — 小篆「府」: 广の屋根の下に付（人と手）
     ========================================================= */
  var YAKUSHO_SVG = [
    '<g stroke-linecap="round" stroke-linejoin="round">',
    '  <!-- 广: 崖の屋根 -->',
    '  <path d="M 28 34 C 62 20 140 20 178 34 C 184 42 178 52 166 50 C 134 42 70 42 40 50 C 28 52 22 42 28 34 Z" fill="#9e6d43" stroke="#3a332c" stroke-width="5"/>',
    '  <path d="M 42 48 C 40 92 40 140 46 182 C 50 190 62 188 62 178 C 58 138 58 92 60 52 Z" fill="#9e6d43" stroke="#3a332c" stroke-width="4.8"/>',
    '  <path d="M 50 58 C 48 94 48 132 52 168" fill="none" stroke="#d4ab82" stroke-width="3.4"/>',
    '  <!-- 亻: 屋根の下に立つ人 -->',
    '  <circle cx="90" cy="78" r="15" fill="#f4dec2" stroke="#3a332c" stroke-width="4.6"/>',
    '  <path d="M 78 68 C 80 56 94 52 102 58 C 106 62 106 68 104 72 C 96 66 86 68 82 74 Z" fill="#5a4636" stroke="#3a332c" stroke-width="3.6"/>',
    '  <path d="M 78 94 C 72 116 72 142 78 160 C 88 168 104 168 112 160 C 116 140 114 114 108 96 C 98 90 86 90 78 94 Z" fill="#4d7ea8" stroke="#3a332c" stroke-width="4.8"/>',
    '  <path d="M 84 110 C 82 128 82 144 86 156 M 102 110 C 104 128 104 144 100 156" fill="none" stroke="#2d5478" stroke-width="3.4"/>',
    '  <!-- 寸: 差し出す手 -->',
    '  <path d="M 126 102 C 118 112 118 134 128 144 C 144 152 164 150 174 140 C 180 132 176 120 166 118 C 154 116 142 118 136 114 Z" fill="#f4dec2" stroke="#3a332c" stroke-width="4.8"/>',
    '  <path d="M 138 124 C 146 120 156 120 164 124 M 136 136 C 146 132 158 132 168 136" fill="none" stroke="#d4ab82" stroke-width="3.2"/>',
    '  <path d="M 120 166 C 128 158 140 156 150 160" fill="none" stroke="#3a332c" stroke-width="4.4"/>',
    '  ' + sparkle(168, 74, 4.2),
    '  ' + sparkle(70, 170, 4),
    '</g>'
  ].join('');

  /* =========================================================
     阜 — 甲骨文「阜」: 土が高く積み上がった岡の段
     ========================================================= */
  var OKA_SVG = [
    '<g stroke-linecap="round" stroke-linejoin="round">',
    '  <!-- 積み上がった岡: 右に背骨、左に三段の崖 -->',
    '  <path d="M 126 14 C 132 16 134 22 134 28 L 136 178 C 136 186 128 190 122 184 L 118 164 L 66 146 L 110 128 L 118 120 L 108 116 L 56 98 L 110 80 L 118 72 L 86 56 L 122 40 L 126 30 Z" fill="#c9915a" stroke="#3a332c" stroke-width="4.8"/>',
    '  <!-- 段の明るい面 -->',
    '  <path d="M 118 82 L 92 78 L 74 96 L 114 112 Z" fill="#d4ab82"/>',
    '  <path d="M 118 30 L 96 42 L 102 54 L 120 56 Z" fill="#d4ab82"/>',
    '  <path d="M 120 132 L 92 140 L 78 146 L 116 158 Z" fill="#d4ab82"/>',
    '  <path d="M 124 34 L 127 176" fill="none" stroke="#9e6d43" stroke-width="3.6"/>',
    '  <!-- 段の草 -->',
    '  <path d="M 92 56 C 86 46 84 36 84 28 M 98 56 C 98 44 100 36 104 30" fill="none" stroke="#3f7340" stroke-width="4"/>',
    '  <path d="M 62 98 C 54 90 50 80 50 72 M 70 96 C 68 84 70 76 74 70" fill="none" stroke="#3f7340" stroke-width="4"/>',
    '  <path d="M 72 146 C 64 138 60 128 60 120 M 80 146 C 78 134 80 126 84 120" fill="none" stroke="#3f7340" stroke-width="4"/>',
    '  <circle cx="110" cy="60" r="5" fill="#e8b84b" stroke="#3a332c" stroke-width="2.6"/>',
    '  <circle cx="112" cy="136" r="5" fill="#e8b84b" stroke="#3a332c" stroke-width="2.6"/>',
    '  ' + sparkle(160, 70, 4.2),
    '  ' + sparkle(38, 140, 4),
    '</g>'
  ].join('');

  /* =========================================================
     富 — 金文「富」: 大きな屋根（宀）と、田の格子の入った壺（畐）
     ========================================================= */
  var TOMI_SVG = [
    '<g stroke-linecap="round" stroke-linejoin="round">',
    '  <!-- 宀: 大きくかぶさる屋根 -->',
    '  <path d="M 100 12 C 132 24 162 44 180 60 C 184 70 172 78 162 72 C 142 58 118 48 100 46 C 82 48 58 58 38 72 C 28 78 16 70 20 60 C 38 44 68 24 100 12 Z" fill="#9e6d43" stroke="#3a332c" stroke-width="5"/>',
    '  <path d="M 100 22 L 100 42" fill="none" stroke="#e8b84b" stroke-width="6"/>',
    '  <path d="M 60 46 C 78 38 122 38 140 46" fill="none" stroke="#6b4527" stroke-width="3.6"/>',
    '  <!-- 畐: 壺の口 -->',
    '  <rect x="66" y="62" width="68" height="16" rx="7" fill="#e8b84b" stroke="#3a332c" stroke-width="4.6"/>',
    '  <!-- 畐: 壺の胴（中に田の格子） -->',
    '  <path d="M 60 80 C 46 98 42 132 54 154 C 68 170 132 170 146 154 C 158 132 154 98 140 80 Z" fill="#fae39e" stroke="#3a332c" stroke-width="5"/>',
    '  <rect x="76" y="102" width="48" height="44" rx="6" fill="#b5dcb0" stroke="#3a332c" stroke-width="4"/>',
    '  <path d="M 100 104 L 100 144 M 78 124 L 122 124" fill="none" stroke="#3f7340" stroke-width="3.6"/>',
    '  <path d="M 70 86 C 64 98 62 110 64 122" fill="none" stroke="#fff6e8" stroke-width="3.8"/>',
    '  <!-- 壺の台 -->',
    '  <rect x="76" y="164" width="48" height="14" rx="6" fill="#c9915a" stroke="#3a332c" stroke-width="4.4"/>',
    '  ' + sparkle(38, 34, 4.2),
    '  ' + sparkle(166, 30, 4),
    '</g>'
  ].join('');

  /* =========================================================
     副 — 小篆「副」: 左に畐（壺）、右に刀
     ========================================================= */
  var FUKU_SVG = [
    '<g stroke-linecap="round" stroke-linejoin="round">',
    '  <!-- 畐: 左の壺の口 -->',
    '  <rect x="34" y="34" width="44" height="14" rx="6" fill="#e8b84b" stroke="#3a332c" stroke-width="4.4"/>',
    '  <!-- 畐: 壺の胴（中に田の格子） -->',
    '  <path d="M 30 50 C 18 68 16 104 26 130 C 36 148 76 148 86 130 C 96 104 94 68 82 50 Z" fill="#fae39e" stroke="#3a332c" stroke-width="4.8"/>',
    '  <rect x="38" y="76" width="36" height="36" rx="5" fill="#b5dcb0" stroke="#3a332c" stroke-width="3.8"/>',
    '  <path d="M 56 78 L 56 110 M 40 94 L 72 94" fill="none" stroke="#3f7340" stroke-width="3.4"/>',
    '  <path d="M 26 60 C 22 74 22 90 26 104" fill="none" stroke="#fff6e8" stroke-width="3.4"/>',
    '  <rect x="42" y="144" width="28" height="12" rx="5" fill="#c9915a" stroke="#3a332c" stroke-width="4"/>',
    '  <!-- 刀: 右の大きな刃 -->',
    '  <rect x="122" y="16" width="18" height="44" rx="8" fill="#9e6d43" stroke="#3a332c" stroke-width="4.6"/>',
    '  <rect x="106" y="56" width="50" height="12" rx="6" fill="#e8b84b" stroke="#3a332c" stroke-width="4.2"/>',
    '  <path d="M 108 68 C 104 108 110 148 132 176 C 146 186 164 180 166 166 C 170 132 164 94 154 68 Z" fill="#cbd4db" stroke="#3a332c" stroke-width="5"/>',
    '  <path d="M 130 76 C 132 108 134 136 138 160" fill="none" stroke="#fdfaf3" stroke-width="4"/>',
    '  ' + sparkle(98, 152, 4.2),
    '  ' + sparkle(100, 34, 4),
    '</g>'
  ].join('');

  /* =========================================================
     兵 — 甲骨文「兵」: 両手（八）でおの（斤）を持ち上げる形
     ========================================================= */
  var TSUWAMONO_SVG = [
    '<g stroke-linecap="round" stroke-linejoin="round">',
    '  <!-- 斤: おの（刃は左上、柄は右下へ） -->',
    '  <path d="M 70 54 C 48 44 28 38 18 40 C 16 58 22 76 38 86 C 52 92 66 90 78 84 Z" fill="#cbd4db" stroke="#3a332c" stroke-width="4.8"/>',
    '  <path d="M 30 52 C 40 54 54 60 64 68" fill="none" stroke="#fdfaf3" stroke-width="3.6"/>',
    '  <path d="M 68 58 L 140 164" fill="none" stroke="#3a332c" stroke-width="16"/>',
    '  <path d="M 68 58 L 140 164" fill="none" stroke="#9e6d43" stroke-width="8"/>',
    '  <!-- 八: おのを掲げる上の手 -->',
    '  <path d="M 128 84 C 118 94 118 114 128 122 C 144 130 164 126 174 114 C 180 106 174 94 164 94 C 152 94 140 96 134 92 Z" fill="#f4dec2" stroke="#3a332c" stroke-width="4.8"/>',
    '  <path d="M 140 104 C 148 100 156 100 164 104" fill="none" stroke="#d4ab82" stroke-width="3.2"/>',
    '  <!-- 八: 下の手 -->',
    '  <path d="M 126 134 C 116 144 116 162 128 170 C 146 178 168 178 178 162 C 184 154 178 142 166 142 C 152 142 138 144 132 138 Z" fill="#f4dec2" stroke="#3a332c" stroke-width="4.8"/>',
    '  <path d="M 140 152 C 150 148 160 148 168 152" fill="none" stroke="#d4ab82" stroke-width="3.2"/>',
    '  <path d="M 116 128 C 108 130 102 134 98 140" fill="none" stroke="#4d7ea8" stroke-width="4"/>',
    '  ' + sparkle(36, 116, 4.2),
    '  ' + sparkle(172, 62, 4),
    '</g>'
  ].join('');

  /* =========================================================
     別 — 甲骨文「別」: 左の刀で右の骨を分ける形
     ========================================================= */
  var WAKERU_SVG = [
    '<g stroke-linecap="round" stroke-linejoin="round">',
    '  <!-- 骨: 左にまっすぐ立つ長い骨（別れ目つき） -->',
    '  <path d="M 68 100 C 78 106 88 120 96 140 C 93 145 84 138 76 128 C 70 118 66 108 68 100 Z" fill="#fff6e8" stroke="#3a332c" stroke-width="4.4"/>',
    '  <path d="M 70 28 C 71 25 79 24 84 28 C 87 33 88 39 88 45 C 88 54 91 61 91 69 C 91 79 82 88 77 98 C 71 108 66 114 66 126 C 66 140 71 154 76 172 C 76 175 81 176 86 176 C 83 164 78 150 77 136 C 76 122 81 114 89 104 C 95 96 97 86 95 74 C 93 62 90 52 88 43 C 86 35 86 29 83 26 Z" fill="#fff6e8" stroke="#3a332c" stroke-width="4.6"/>',
    '  <path d="M 70 114 C 74 118 78 122 82 126" fill="none" stroke="#e36846" stroke-width="3.4"/>',
    '  <path d="M 86 98 C 89 100 92 103 94 106" fill="none" stroke="#e36846" stroke-width="3.4"/>',
    '  <!-- 骨のきょとん顔 -->',
    '  <circle cx="76" cy="60" r="2.4" fill="#3a332c"/>',
    '  <circle cx="83" cy="59" r="2.4" fill="#3a332c"/>',
    '  <path d="M 76 67 C 79 69 82 68 84 66" fill="none" stroke="#3a332c" stroke-width="2.6"/>',
    '  <!-- 刀: 右の細長い刃 -->',
    '  <rect x="105" y="34" width="13" height="28" rx="6" fill="#9e6d43" stroke="#3a332c" stroke-width="4.4"/>',
    '  <path d="M 104 55 L 122 35 L 128 40 L 111 62 Z" fill="#e8b84b" stroke="#3a332c" stroke-width="4"/>',
    '  <path d="M 111 60 C 122 68 130 82 133 100 C 134 110 130 114 124 116 C 113 119 104 123 99 130 C 105 117 111 106 111 95 C 111 82 107 70 102 63 Z" fill="#cbd4db" stroke="#3a332c" stroke-width="4.6"/>',
    '  <path d="M 120 78 C 126 88 128 98 127 108" fill="none" stroke="#fdfaf3" stroke-width="3.2"/>',
    '  ' + sparkle(129, 128, 3.4),
    '  ' + sparkle(95, 46, 2.8),
    '</g>'
  ].join('');

  /* =========================================================
     辺 — 甲骨文「辺」: 左下にくねる道（辶）と、右上の刀
     ========================================================= */
  var ATARI_SVG = [
    '<g stroke-linecap="round" stroke-linejoin="round">',
    '  <!-- 上端の突起: ぴんと立つ角 -->',
    '  <path d="M 97 25 C 99 34 98 44 96 54 L 103 54 C 102 44 102 34 104 25 Z" fill="#e8b84b" stroke="#3a332c" stroke-width="4.2"/>',
    '  <!-- 左右のつの -->',
    '  <path d="M 96 47 C 88 47 80 51 75 57 C 74 60 77 62 80 60 C 87 56 92 56 97 57 Z" fill="#e8b84b" stroke="#3a332c" stroke-width="4.2"/>',
    '  <path d="M 101 48 C 110 44 118 40 124 36 C 127 37 127 42 124 44 C 117 49 110 54 102 58 Z" fill="#e8b84b" stroke="#3a332c" stroke-width="4.2"/>',
    '  <!-- 中央の顔と大きな目 -->',
    '  <path d="M 99 50 C 111 51 117 60 116 73 C 116 84 109 92 99 95 C 89 92 82 84 82 73 C 81 60 88 51 99 50 Z" fill="#fff6e8" stroke="#3a332c" stroke-width="4.6"/>',
    '  <circle cx="99" cy="72" r="10" fill="#fdfaf3" stroke="#3a332c" stroke-width="3.8"/>',
    '  <circle cx="99" cy="73" r="4.2" fill="#3a332c"/>',
    '  <path d="M 90 88 C 95 91 103 91 108 88" fill="none" stroke="#3a332c" stroke-width="3"/>',
    '  <!-- 下の支え: 右へ長く左へ短い二本脚 -->',
    '  <path d="M 91 93 C 86 108 80 132 77 152 C 77 155 83 155 84 152 C 88 132 94 110 99 97 Z" fill="#4d7ea8" stroke="#3a332c" stroke-width="4.4"/>',
    '  <path d="M 103 93 C 111 112 117 144 119 176 C 121 178 126 176 125 172 C 122 140 117 110 108 93 Z" fill="#4d7ea8" stroke="#3a332c" stroke-width="4.4"/>',
    '  <ellipse cx="81" cy="112" rx="3.2" ry="5" fill="#bce2f2"/>',
    '  <ellipse cx="118" cy="124" rx="3.2" ry="5" fill="#bce2f2"/>',
    '  ' + sparkle(78, 42, 3),
    '  ' + sparkle(119, 150, 3),
    '</g>'
  ].join('');

  /* =========================================================
     変 — 金文「変」: 上に手と棒（攵）、下に糸で結んだ輪
     ========================================================= */
  var KAWARU_SVG = [
    '<g stroke-linecap="round" stroke-linejoin="round">',
    '  <!-- 攵: 手に持った棒 -->',
    '  <path d="M 46 22 L 160 16" fill="none" stroke="#3a332c" stroke-width="14"/>',
    '  <path d="M 46 22 L 160 16" fill="none" stroke="#9e6d43" stroke-width="6.4"/>',
    '  <path d="M 86 24 C 90 12 104 8 116 12 C 124 16 126 28 122 36 C 116 44 102 46 94 40 C 88 36 84 30 86 24 Z" fill="#f4dec2" stroke="#3a332c" stroke-width="4.6"/>',
    '  <path d="M 96 16 C 98 22 98 28 96 34 M 106 14 C 108 20 108 26 106 32 M 116 16 C 116 22 114 28 112 32" fill="none" stroke="#b58b5f" stroke-width="3"/>',
    '  <path d="M 82 38 C 92 46 114 48 126 38 C 128 48 120 56 108 56 C 94 56 82 48 82 38 Z" fill="#4d7ea8" stroke="#3a332c" stroke-width="3.8"/>',
    '  <!-- 糸: 結ばれた二つの輪 -->',
    '  <circle cx="86" cy="86" r="28" fill="#f8b195" stroke="#3a332c" stroke-width="4.8"/>',
    '  <circle cx="114" cy="128" r="28" fill="#e88c8c" stroke="#3a332c" stroke-width="4.8"/>',
    '  <path d="M 72 74 C 78 66 90 64 98 70 M 102 118 C 108 110 120 108 128 114" fill="none" stroke="#fad0d0" stroke-width="3.8"/>',
    '  <path d="M 92 106 C 98 112 106 112 112 106" fill="none" stroke="#fad0d0" stroke-width="3.6"/>',
    '  <circle cx="104" cy="58" r="7" fill="#e8b84b" stroke="#3a332c" stroke-width="3.2"/>',
    '  <!-- 房: 下にひらく糸の房 -->',
    '  <path d="M 100 156 C 90 164 80 174 72 182 M 110 156 C 120 164 130 174 138 182" fill="none" stroke="#3a332c" stroke-width="11"/>',
    '  <path d="M 100 156 C 90 164 80 174 72 182 M 110 156 C 120 164 130 174 138 182" fill="none" stroke="#e88c8c" stroke-width="5"/>',
    '  ' + sparkle(170, 92, 4.2),
    '  ' + sparkle(26, 114, 4),
    '</g>'
  ].join('');

  /* =========================================================
     便 — 金文「便」: 左に人（亻）、右に更（曰と手に棒）
     ========================================================= */
  var BENRI_SVG = [
    '<g stroke-linecap="round" stroke-linejoin="round">',
    '  <!-- 亻: 左に立つ人 -->',
    '  <circle cx="46" cy="40" r="19" fill="#f4dec2" stroke="#3a332c" stroke-width="4.8"/>',
    '  <path d="M 28 38 C 28 22 42 14 56 18 C 66 22 66 32 62 38 C 54 30 40 30 34 36 Z" fill="#5a4636" stroke="#3a332c" stroke-width="3.8"/>',
    '  <circle cx="52" cy="42" r="2.6" fill="#3a332c"/>',
    '  <path d="M 34 60 C 26 82 24 112 30 140 C 34 158 40 172 44 182 L 62 182 C 60 166 58 144 60 120 C 62 100 62 78 56 60 Z" fill="#4d7ea8" stroke="#3a332c" stroke-width="4.8"/>',
    '  <path d="M 44 64 L 46 92" fill="none" stroke="#9fc3e0" stroke-width="3.6"/>',
    '  <!-- 更: 右の横棒と曰 -->',
    '  <rect x="92" y="22" width="88" height="12" rx="6" fill="#9e6d43" stroke="#3a332c" stroke-width="4.4"/>',
    '  <rect x="100" y="40" width="72" height="56" rx="10" fill="#fff6e8" stroke="#3a332c" stroke-width="4.8"/>',
    '  <path d="M 104 68 L 168 68" fill="none" stroke="#3a332c" stroke-width="3.8"/>',
    '  <!-- 更: 下に交差する手と棒 -->',
    '  <path d="M 104 74 C 104 100 110 126 124 148" fill="none" stroke="#3a332c" stroke-width="12"/>',
    '  <path d="M 104 74 C 104 100 110 126 124 148" fill="none" stroke="#9e6d43" stroke-width="5.6"/>',
    '  <path d="M 170 88 C 164 108 152 132 130 154" fill="none" stroke="#3a332c" stroke-width="12"/>',
    '  <path d="M 170 88 C 164 108 152 132 130 154" fill="none" stroke="#9e6d43" stroke-width="5.6"/>',
    '  <path d="M 100 158 C 112 166 128 174 146 180 M 154 166 C 162 172 170 178 176 182" fill="none" stroke="#3a332c" stroke-width="4.4"/>',
    '  ' + sparkle(82, 168, 4.2),
    '  ' + sparkle(178, 52, 4),
    '</g>'
  ].join('');

  /* =========================================================
     包 — 小篆「包」: 人が胎児をおなかに包む形（袋と渦まき）
     ========================================================= */
  var TSUTSUMU_SVG = [
    '<g stroke-linecap="round" stroke-linejoin="round">',
    '  <!-- 包み込む布（まるい袋と下の鉤） -->',
    '  <path d="M 100 18 C 142 18 174 52 174 94 C 174 130 152 156 124 166 C 116 170 108 174 104 186 C 100 190 92 188 94 180 C 98 168 106 160 116 154 C 86 152 60 136 46 112 C 30 88 34 50 60 32 C 72 24 86 18 100 18 Z" fill="#9fc3e0" stroke="#3a332c" stroke-width="5"/>',
    '  <path d="M 56 66 C 68 46 90 36 112 38" fill="none" stroke="#fdfaf3" stroke-width="4"/>',
    '  <!-- 胎児を包むやわらかな内側 -->',
    '  <circle cx="100" cy="94" r="46" fill="#f8b195" stroke="#3a332c" stroke-width="4.4"/>',
    '  <path d="M 104 72 C 88 72 78 84 78 100 C 78 118 94 130 112 124 C 124 120 130 108 126 98 C 122 90 112 88 106 94" fill="none" stroke="#3a332c" stroke-width="5.4"/>',
    '  <circle cx="114" cy="94" r="13" fill="#f4dec2" stroke="#3a332c" stroke-width="4.2"/>',
    '  <path d="M 108 92 C 110 90 112 90 114 92" fill="none" stroke="#3a332c" stroke-width="2.6"/>',
    '  <path d="M 86 84 C 90 76 98 72 106 72" fill="none" stroke="#fad0d0" stroke-width="3.4"/>',
    '  ' + sparkle(176, 44, 4.2),
    '  ' + sparkle(28, 150, 4),
    '</g>'
  ].join('');

  /* =========================================================
     法 — 金文「法」: 左に三つの水（氵）、右に去（土と器）
     ========================================================= */
  var NORI_SVG = [
    '<g stroke-linecap="round" stroke-linejoin="round">',
    '  <!-- 氵: 左に三つのしずく -->',
    '  <path d="M 36 26 C 48 40 52 52 44 62 C 34 68 24 60 24 50 C 24 42 30 34 36 26 Z" fill="#5fa8cc" stroke="#3a332c" stroke-width="4.4"/>',
    '  <path d="M 28 86 C 40 100 42 112 34 120 C 24 126 14 118 14 108 C 14 100 22 92 28 86 Z" fill="#9fc3e0" stroke="#3a332c" stroke-width="4.4"/>',
    '  <path d="M 38 140 C 50 152 52 164 44 172 C 34 178 24 170 24 160 C 24 152 32 146 38 140 Z" fill="#5fa8cc" stroke="#3a332c" stroke-width="4.4"/>',
    '  <!-- 去: 上の土 -->',
    '  <rect x="88" y="40" width="88" height="14" rx="7" fill="#d4ab82" stroke="#3a332c" stroke-width="4.6"/>',
    '  <rect x="124" y="54" width="16" height="54" rx="7" fill="#d4ab82" stroke="#3a332c" stroke-width="4.6"/>',
    '  <rect x="92" y="94" width="80" height="14" rx="7" fill="#d4ab82" stroke="#3a332c" stroke-width="4.6"/>',
    '  <!-- 去: 下の厶（器のふくらみ） -->',
    '  <path d="M 132 108 C 100 118 86 140 92 158 C 98 174 130 180 158 172 C 176 166 180 148 166 138 C 154 130 140 120 132 108 Z" fill="#c9915a" stroke="#3a332c" stroke-width="4.8"/>',
    '  <path d="M 108 148 C 122 140 148 140 162 148" fill="none" stroke="#e7c98f" stroke-width="3.8"/>',
    '  <circle cx="170" cy="40" r="5" fill="#9fc3e0" stroke="#3a332c" stroke-width="2.6"/>',
    '  ' + sparkle(70, 170, 4.2),
    '  ' + sparkle(182, 88, 4),
    '</g>'
  ].join('');

  /* =========================================================
     望 — 甲骨文「望」: つま先で立ち、遠くの月を望み見る人
     ========================================================= */
  var NOZOMU_SVG = [
    '<g stroke-linecap="round" stroke-linejoin="round">',
    '  <!-- 大きな目: 遠くを見上げる -->',
    '  <path d="M 100 24 C 110 27 117 37 117 48 C 117 57 110 63 100 64 C 90 63 83 57 83 48 C 83 37 92 27 100 24 Z" fill="#fff6e8" stroke="#3a332c" stroke-width="4.6"/>',
    '  <path d="M 88 47 C 93 42 107 42 112 47 C 112 54 106 58 100 58 C 93 58 88 54 88 47 Z" fill="#fdfaf3" stroke="#3a332c" stroke-width="3.4"/>',
    '  <circle cx="101" cy="50" r="4" fill="#3a332c"/>',
    '  <path d="M 92 36 C 97 33 103 33 108 36" fill="none" stroke="#3a332c" stroke-width="3"/>',
    '  <!-- 細長い胴（のびあがる人） -->',
    '  <path d="M 95 63 C 98 74 100 82 94 98 C 91 108 97 118 93 137 L 105 137 C 108 120 103 110 105 98 C 109 84 104 74 106 63 Z" fill="#4d7ea8" stroke="#3a332c" stroke-width="4.4"/>',
    '  <path d="M 99 74 C 101 84 98 94 97 104" fill="none" stroke="#2d5478" stroke-width="3"/>',
    '  <!-- 下の支え: 土台の輪 -->',
    '  <ellipse cx="100" cy="153" rx="12" ry="17" fill="#9fc3e0" stroke="#3a332c" stroke-width="4.6"/>',
    '  <ellipse cx="100" cy="153" rx="4.5" ry="8" fill="#fdfaf3" stroke="#3a332c" stroke-width="3"/>',
    '  <!-- 地面の線 -->',
    '  <path d="M 83 172 C 94 170 108 170 117 172 L 117 176 C 108 175 94 175 83 176 Z" fill="#9e6d43" stroke="#3a332c" stroke-width="4"/>',
    '  ' + sparkle(88, 132, 3),
    '  ' + sparkle(112, 84, 3),
    '</g>'
  ].join('');

  var NEN_SVG = [
    '<g stroke-linecap="round" stroke-linejoin="round">',
    '  <!-- 今: 上の三角屋根と蓋 -->',
    '  <path d="M 56 45 C 58 32 74 25 100 24.5 C 126 25 142 32 144 45 L 144 53 C 139 42 123 36 100 36 C 77 36 61 42 56 53 Z" fill="#9e6d43" stroke="#3a332c" stroke-width="4.6"/>',
    '  <path d="M 58 48 C 78 44 122 44 142 48 L 142 59 C 122 55 78 55 58 59 Z" fill="#e8b84b" stroke="#3a332c" stroke-width="4.2"/>',
    '  <rect x="56" y="44" width="12" height="26" rx="6" fill="#9e6d43" stroke="#3a332c" stroke-width="4.2"/>',
    '  <rect x="132" y="44" width="12" height="26" rx="6" fill="#9e6d43" stroke="#3a332c" stroke-width="4.2"/>',
    '  <!-- 今: 下の器（口）-- ふたつきの深い器 -->',
    '  <path d="M 80 66 C 70 72 56 84 55 98 C 54 113 72 143 100 176 C 128 143 146 113 145 98 C 144 84 130 72 124 66 C 120 75 115 81 110 85 C 108 79 104 74 100 70 C 96 74 92 79 90 85 C 85 81 82 75 80 66 Z" fill="#f8b195" stroke="#3a332c" stroke-width="4.6"/>',
    '  <path d="M 83 78 C 80 90 78 100 80 110 M 119 78 C 122 90 122 100 118 110" fill="none" stroke="#c45c5c" stroke-width="3.6"/>',
    '  <circle cx="93" cy="118" r="2.8" fill="#3a332c"/>',
    '  <circle cx="108" cy="118" r="2.8" fill="#3a332c"/>',
    '  <path d="M 94 128 C 98 132 104 132 108 128" fill="none" stroke="#3a332c" stroke-width="3"/>',
    '  ' + sparkle(72, 104, 3.2),
    '  ' + sparkle(130, 148, 3.2),
    '</g>'
  ].join('');

  window.APP17_V2_ITEMS.push(
    /* 念（会意: 今＋心・甲骨文は蓋つきの器「今」のみ） */
    {
      char: '念',
      mode: 'ideograph',
      components: [
        { glyph: '今', label: 'いま（今）' },
        { glyph: '心', label: 'こころ（心）' }
      ],
      illustrationSvg: NEN_SVG
    },
    /* 敗（形声: 攵＋貝・部品合成） */
    {
      char: '敗', originFit: 1,
      mode: 'phono',
      components: [
        { glyph: '攵', label: 'ぼくづくり（攵）' },
        { glyph: '貝', label: 'ハイ（音）' }
      ],
      illustrationParts: [
        { part: '貝', box: { x: 15.1, y: 14.6, w: 88, h: 186.5 }, preserveAspectRatio: 'none' },
        { part: '攵', box: { x: 101.3, y: 14.6, w: 80.8, h: 186.5 }, preserveAspectRatio: 'none' }
      ]
    },
    /* 梅（形声: 木＋毎・部品合成） */
    {
      char: '梅',
      mode: 'phono',
      components: [
        { glyph: '木', label: 'きへん（木）' },
        { glyph: '毎', label: 'バイ（音）' }
      ],
      illustrationParts: [
        { part: '木', box: { x: 0, y: 8, w: 96, h: 186 }, preserveAspectRatio: 'none' },
        { part: '毎', box: { x: 76, y: 12, w: 120, h: 180 }, preserveAspectRatio: 'none' }
      ]
    },
    /* 博（形声: 十＋尃） */
    {
      char: '博',
      mode: 'phono',
      components: [
        { glyph: '十', label: 'じゅう（十）' },
        { glyph: '尃', label: 'ハク（音）' }
      ],
      illustrationSvg: HAKU_SVG
    },
    /* 阪（形声: 阝＋反・部品合成） */
    {
      char: '阪',
      mode: 'phono',
      components: [
        { glyph: '阝', label: 'こざとへん（阝）' },
        { glyph: '反', label: 'ハン（音）' }
      ],
      illustrationParts: [
        { part: '阝', box: { x: 2, y: 6, w: 68, h: 188 }, preserveAspectRatio: 'none' },
        { part: '反', box: { x: 60, y: 10, w: 138, h: 182 }, preserveAspectRatio: 'none' }
      ]
    },
    /* 飯（形声: 飠＋反・部品合成） */
    {
      char: '飯',
      mode: 'phono',
      components: [
        { glyph: '飠', label: 'しょくへん（飠）' },
        { glyph: '反', label: 'ハン（音）' }
      ],
      illustrationParts: [
        { part: '飠', box: { x: 8, y: 12, w: 82, h: 176 }, preserveAspectRatio: 'none' },
        { part: '反', box: { x: 88, y: 12, w: 104, h: 176 }, preserveAspectRatio: 'none' }
      ]
    },
    /* 飛（象形） */
    {
      char: '飛',
      mode: 'pictograph',
      illustrationSvg: TOBU_SVG
    },
    /* 必（会意: 心＋弋） */
    {
      char: '必',
      mode: 'ideograph',
      components: [
        { glyph: '心', label: 'こころ（心）' },
        { glyph: '弋', label: 'ほこづくり（弋）' }
      ],
      illustrationSvg: '<g data-origin-fit="1" transform="translate(15.887 10.1095) scale(0.78 0.8994)">' + KANARAZU_SVG + '</g>'},
    /* 票（会意: 火＋示） */
    {
      char: '票',
      mode: 'ideograph',
      components: [
        { glyph: '火', label: 'ひ（火）' },
        { glyph: '示', label: 'さいだん（示）' }
      ],
      illustrationSvg: HYO_SVG
    },
    /* 標（形声: 木＋票） */
    {
      char: '標',
      mode: 'phono',
      components: [
        { glyph: '木', label: 'きへん（木）' },
        { glyph: '票', label: 'ヒョウ（音）' }
      ],
      illustrationSvg: SHIRUSHI_SVG
    },
    /* 不（象形） */
    {
      char: '不',
      mode: 'pictograph',
      illustrationSvg: '<g data-origin-fit="1" transform="translate(22.54 23.125) scale(0.78 0.78)">' + GAKU_SVG + '</g>'},
    /* 夫（象形） */
    {
      char: '夫',
      mode: 'pictograph',
      illustrationSvg: OTTO_SVG
    },
    /* 付（会意: 人＋寸・部品合成） */
    {
      char: '付',
      mode: 'ideograph',
      components: [
        { glyph: '人', label: 'にんべん（人）' },
        { glyph: '寸', label: 'て（寸）' }
      ],
      illustrationParts: [
        { part: '亻', box: { x: 0, y: 8, w: 98, h: 184 }, preserveAspectRatio: 'none' },
        { part: '寸', box: { x: 74, y: 10, w: 120, h: 180 }, preserveAspectRatio: 'none' }
      ]
    },
    /* 府（形声: 广＋付） */
    {
      char: '府',
      mode: 'phono',
      components: [
        { glyph: '广', label: 'まだれ（广）' },
        { glyph: '付', label: 'フ（音）' }
      ],
      illustrationSvg: YAKUSHO_SVG
    },
    /* 阜（象形） */
    {
      char: '阜',
      mode: 'pictograph',
      illustrationSvg: '<g data-origin-fit="1" transform="translate(14.4029 5.9128) scale(0.7946 0.9377)">' + OKA_SVG + '</g>'},
    /* 富（形声: 宀＋畐） */
    {
      char: '富',
      mode: 'phono',
      components: [
        { glyph: '宀', label: 'うかんむり（宀）' },
        { glyph: '畐', label: 'フ（音）' }
      ],
      illustrationSvg: TOMI_SVG
    },
    /* 副（形声: 刀＋畐） */
    {
      char: '副',
      mode: 'phono',
      components: [
        { glyph: '刀', label: 'かたな（刀）' },
        { glyph: '畐', label: 'フク（音）' }
      ],
      illustrationSvg: FUKU_SVG
    },
    /* 兵（会意: 八＋斤） */
    {
      char: '兵',
      mode: 'ideograph',
      components: [
        { glyph: '八', label: 'りょうて（八）' },
        { glyph: '斤', label: 'おの（斤）' }
      ],
      illustrationSvg: TSUWAMONO_SVG
    },
    /* 別（会意: 刀＋骨） */
    {
      char: '別',
      mode: 'ideograph',
      components: [
        { glyph: '刀', label: 'かたな（刀）' },
        { glyph: '骨', label: 'ほね（骨）' }
      ],
      illustrationSvg: WAKERU_SVG
    },
    /* 辺（形声: 辶＋刀） */
    {
      char: '辺',
      mode: 'phono',
      components: [
        { glyph: '辶', label: 'しんにょう（辶）' },
        { glyph: '刀', label: 'ヘン（音）' }
      ],
      illustrationSvg: ATARI_SVG
    },
    /* 変（会意: 攵＋糸） */
    {
      char: '変',
      mode: 'ideograph',
      components: [
        { glyph: '攵', label: 'ぼくづくり（攵）' },
        { glyph: '糸', label: 'いと（糸）' }
      ],
      illustrationSvg: '<g data-origin-fit="1" transform="translate(21.2326 6.8418) scale(0.8245 0.973)">' + KAWARU_SVG + '</g>'},
    /* 便（会意: 亻＋更） */
    {
      char: '便',
      mode: 'ideograph',
      components: [
        { glyph: '亻', label: 'にんべん（亻）' },
        { glyph: '更', label: 'たま（更）' }
      ],
      illustrationSvg: '<g data-origin-fit="1" transform="translate(16.1489 11.4994) scale(0.78 0.8998)">' + BENRI_SVG + '</g>'},
    /* 包（象形） */
    {
      char: '包',
      mode: 'pictograph',
      illustrationSvg: '<g data-origin-fit="1" transform="translate(20.382 8.3991) scale(0.78 0.8889)">' + TSUTSUMU_SVG + '</g>'},
    /* 法（会意: 氵＋去） */
    {
      char: '法',
      mode: 'ideograph',
      components: [
        { glyph: '氵', label: 'さんずい（氵）' },
        { glyph: '去', label: 'さる（去）' }
      ],
      illustrationSvg: '<g data-origin-fit="1" transform="translate(11.1058 -5.6712) scale(0.8889 1.0489)">' + NORI_SVG + '</g>'},
    /* 望（形声: 王＋亡） */
    {
      char: '望',
      mode: 'phono',
      components: [
        { glyph: '王', label: 'おう（王）' },
        { glyph: '亡', label: 'ボウ（音）' }
      ],
      illustrationSvg: NOZOMU_SVG
    }
  );
})();
