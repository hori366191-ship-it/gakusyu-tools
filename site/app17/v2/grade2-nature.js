/* app17 v2 小2 自然・季節・気象・時刻・方角（バッチ 2-1: 28字）
 * 象形: 谷・東・西・南・方
 * 会意: 雪・岩・原・光・春・夏・秋・冬・朝・昼・夜・明・北
 * 形声: 雲・電・池・地・星・風・時・曜・海・晴
 *   （晴＝日+青、海＝氵+毎 は共通パーツ合成。昼は古文字の配置に合わせた専用1枚絵、他も専用1枚絵）
 * 各字の最古古文字（甲骨文・金文・小篆・部品古文字）の姿勢・シルエットに一致させた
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

  function gem(cx, cy, r, fill) {
    fill = fill || '#fae39e';
    return '<circle cx="' + cx + '" cy="' + cy + '" r="' + r + '" fill="' + fill + '" stroke="#3a332c" stroke-width="4.6"/>' +
      '<circle cx="' + cx + '" cy="' + cy + '" r="' + (r * 0.42).toFixed(1) + '" fill="#fff6e8" stroke="#3a332c" stroke-width="2.4"/>';
  }

  function snowflake(cx, cy, r) {
    var d = 'M ' + (cx - r) + ' ' + cy + ' L ' + (cx + r) + ' ' + cy +
      ' M ' + cx + ' ' + (cy - r) + ' L ' + cx + ' ' + (cy + r) +
      ' M ' + (cx - r * 0.7).toFixed(1) + ' ' + (cy - r * 0.7).toFixed(1) + ' L ' + (cx + r * 0.7).toFixed(1) + ' ' + (cy + r * 0.7).toFixed(1) +
      ' M ' + (cx - r * 0.7).toFixed(1) + ' ' + (cy + r * 0.7).toFixed(1) + ' L ' + (cx + r * 0.7).toFixed(1) + ' ' + (cy - r * 0.7).toFixed(1);
    return '<path d="' + d + '" fill="none" stroke="#5fa8cc" stroke-width="3.4"/>' +
      '<circle cx="' + cx + '" cy="' + cy + '" r="' + (r * 0.4).toFixed(1) + '" fill="#fff6e8" stroke="#3a332c" stroke-width="2.4"/>';
  }

  /* =========================================================
     雲 — 小篆「雲」: 雨（あめかんむり）の下に、うずを巻く云
     ========================================================= */
  var KUMO_SVG = [
    '<g stroke-linecap="round" stroke-linejoin="round">',
    '  <!-- 雨のかんむり（上の横棒と雨だれのわく） -->',
    '  <path d="M 30 24 C 46 14 154 14 170 24 C 178 28 174 38 164 36 C 128 32 72 32 36 36 C 26 38 22 28 30 24 Z" fill="#bce2f2" stroke="#3a332c" stroke-width="5"/>',
    '  <path d="M 52 42 C 52 36 58 34 64 34 L 136 34 C 142 34 148 36 148 42 L 148 78 C 148 88 138 92 128 88 C 118 84 112 84 104 88 C 96 92 88 92 80 88 C 72 84 64 84 56 88 C 46 92 52 84 52 78 Z" fill="#fff6e8" stroke="#3a332c" stroke-width="5"/>',
    '  <path d="M 74 52 C 79 52 82 57 82 63 C 82 70 79 74 74 74 C 69 74 66 70 66 63 C 66 57 69 52 74 52 Z" fill="#5fa8cc" stroke="#3a332c" stroke-width="3.4"/>',
    '  <path d="M 100 50 C 105 50 108 55 108 61 C 108 68 105 72 100 72 C 95 72 92 68 92 61 C 92 55 95 50 100 50 Z" fill="#5fa8cc" stroke="#3a332c" stroke-width="3.4"/>',
    '  <path d="M 126 52 C 131 52 134 57 134 63 C 134 70 131 74 126 74 C 121 74 118 70 118 63 C 118 57 121 52 126 52 Z" fill="#5fa8cc" stroke="#3a332c" stroke-width="3.4"/>',
    '  <!-- 下の云（うず雲） -->',
    '  <path d="M 60 136 C 56 116 74 102 94 106 C 104 94 132 96 138 116 C 156 120 162 146 144 156 C 146 172 124 184 106 174 C 94 186 68 182 62 168 C 44 166 38 148 50 138 C 48 134 54 132 60 136 Z" fill="#fff6e8" stroke="#3a332c" stroke-width="5"/>',
    '  <path d="M 74 150 C 86 138 102 140 110 150 C 116 160 130 162 138 152" fill="none" stroke="#4d7ea8" stroke-width="4.4"/>',
    '  <path d="M 64 124 C 74 116 86 116 94 122" fill="none" stroke="#bce2f2" stroke-width="3.6"/>',
    '  ' + sparkle(170, 112, 4.6),
    '  ' + sparkle(30, 104, 4.2),
    '</g>'
  ].join('');

  /* =========================================================
     雪 — 甲骨文「雪」: 雨の下に、ほうき（彗）で掃くように降る雪の帯
     ========================================================= */
  var YUKI_SVG = [
    '<g stroke-linecap="round" stroke-linejoin="round">',
    '  <!-- 雨雲 -->',
    '  <path d="M 34 52 C 26 32 46 16 70 20 C 80 8 108 8 118 22 C 142 14 166 30 162 52 C 170 62 162 72 150 72 L 50 72 C 36 70 26 60 34 52 Z" fill="#bce2f2" stroke="#3a332c" stroke-width="5"/>',
    '  <path d="M 54 40 C 64 30 78 26 90 28 M 112 28 C 126 28 140 34 148 44" fill="none" stroke="#fff6e8" stroke-width="3.6"/>',
    '  <!-- 降る雪のかけら -->',
    '  ' + snowflake(60, 86, 9),
    '  ' + snowflake(100, 90, 10),
    '  ' + snowflake(140, 86, 9),
    '  <!-- 彗（ほうきで掃くような2本の大雪の帯） -->',
    '  <path d="M 86 100 C 74 120 62 148 56 174 C 52 188 74 194 78 180 C 84 152 94 124 104 108 Z" fill="#fff6e8" stroke="#3a332c" stroke-width="5"/>',
    '  <path d="M 114 106 C 126 124 138 150 146 174 C 150 188 172 184 168 170 C 158 144 146 120 132 100 Z" fill="#fff6e8" stroke="#3a332c" stroke-width="5"/>',
    '  <path d="M 82 122 C 76 142 72 160 70 176 M 130 124 C 136 142 144 160 152 174" fill="none" stroke="#9fc3e0" stroke-width="3.6"/>',
    '  ' + sparkle(24, 122, 4.4),
    '  ' + sparkle(176, 124, 4.4),
    '</g>'
  ].join('');

  /* =========================================================
     電 — 金文「電」: 雨雲の下に、申（いなずま）が走る
     ========================================================= */
  var DEN_SVG = [
    '<g stroke-linecap="round" stroke-linejoin="round">',
    '  <!-- 雨雲 -->',
    '  <path d="M 46 50 C 40 32 58 18 78 22 C 86 10 112 10 120 24 C 142 18 164 32 158 52 C 164 60 158 70 148 70 L 56 70 C 44 68 38 58 46 50 Z" fill="#bce2f2" stroke="#3a332c" stroke-width="5"/>',
    '  <path d="M 64 38 C 72 30 84 26 94 28 M 114 28 C 126 28 138 34 144 42" fill="none" stroke="#fff6e8" stroke-width="3.6"/>',
    '  <!-- 雨だれ -->',
    '  <path d="M 66 78 C 70 78 73 83 73 89 C 73 96 70 100 66 100 C 62 100 59 96 59 89 C 59 83 62 78 66 78 Z" fill="#5fa8cc" stroke="#3a332c" stroke-width="3.4"/>',
    '  <path d="M 134 78 C 138 78 141 83 141 89 C 141 96 138 100 134 100 C 130 100 127 96 127 89 C 127 83 130 78 134 78 Z" fill="#5fa8cc" stroke="#3a332c" stroke-width="3.4"/>',
    '  <!-- いなずま（申） -->',
    '  <path d="M 106 96 L 136 140 L 110 140 L 128 188 L 72 130 L 98 130 L 80 100 Z" fill="#fae39e" stroke="#3a332c" stroke-width="5"/>',
    '  <path d="M 104 112 L 114 130 M 102 148 L 98 162 M 112 164 L 116 176" fill="none" stroke="#e8b84b" stroke-width="3.8"/>',
    '  ' + sparkle(44, 132, 4.4),
    '  ' + sparkle(162, 108, 4.4),
    '</g>'
  ].join('');

  /* =========================================================
     岩 — 小篆「岩」: 山の下に大きな石が重なる
     ========================================================= */
  var IWA_SVG = [
    '<g stroke-linecap="round" stroke-linejoin="round">',
    '  <!-- 山（3つの峰） -->',
    '  <path d="M 28 96 L 56 42 C 60 34 68 34 72 42 L 82 60 L 100 20 C 104 12 114 12 118 20 L 136 60 L 146 44 C 150 36 158 36 162 44 L 174 96 Z" fill="#68a365" stroke="#3a332c" stroke-width="5"/>',
    '  <path d="M 100 30 L 108 44 L 100 52 L 92 44 Z" fill="#fff6e8" stroke="#3a332c" stroke-width="3.2"/>',
    '  <path d="M 56 52 L 63 64 L 56 70 L 49 64 Z" fill="#b5dcb0" stroke="#3a332c" stroke-width="3"/>',
    '  <path d="M 146 52 L 153 64 L 146 70 L 139 64 Z" fill="#b5dcb0" stroke="#3a332c" stroke-width="3"/>',
    '  <path d="M 74 78 C 84 82 94 86 100 92 M 126 78 C 118 82 108 86 102 92" fill="none" stroke="#3f7340" stroke-width="3.6"/>',
    '  <!-- 下の大きな石 -->',
    '  <path d="M 44 130 C 48 104 78 96 100 102 C 126 94 158 108 160 134 C 166 154 150 178 122 180 L 78 180 C 50 178 38 156 44 130 Z" fill="#8e9aa3" stroke="#3a332c" stroke-width="5"/>',
    '  <path d="M 76 130 C 86 122 118 122 128 132 C 134 140 130 158 120 160 L 84 160 C 72 158 68 138 76 130 Z" fill="#cbd4db" stroke="#3a332c" stroke-width="4.4"/>',
    '  <path d="M 54 146 C 60 152 66 156 74 158 M 148 128 C 152 136 152 146 150 154" fill="none" stroke="#5d6870" stroke-width="3.6"/>',
    '  ' + sparkle(34, 84, 4.2),
    '  ' + sparkle(168, 90, 4.2),
    '</g>'
  ].join('');

  /* =========================================================
     原 — 小篆「原」: 厂（がけ）の下から泉の水がわき出る
     ========================================================= */
  var HARA_SVG = [
    '<g stroke-linecap="round" stroke-linejoin="round">',
    '  <!-- 厂（がけ）の岩だな -->',
    '  <path d="M 26 38 C 26 24 38 18 52 18 L 170 18 C 186 18 186 36 172 38 L 64 38 C 58 38 56 42 56 50 L 56 172 C 56 188 34 188 34 172 Z" fill="#8e9aa3" stroke="#3a332c" stroke-width="5"/>',
    '  <path d="M 42 30 C 70 28 120 28 162 30 M 44 44 C 48 50 48 56 48 62" fill="none" stroke="#cbd4db" stroke-width="3.6"/>',
    '  <path d="M 46 84 C 42 96 42 108 46 118 M 46 140 C 42 150 42 160 46 168" fill="none" stroke="#5d6870" stroke-width="3.4"/>',
    '  <!-- わき出る泉（滝と水しぶき） -->',
    '  <path d="M 96 52 C 104 44 122 46 128 56 C 124 80 120 102 126 124 C 132 140 146 150 148 162 C 150 176 134 184 118 182 C 96 180 82 170 82 156 C 82 142 98 134 102 120 C 106 102 98 78 96 52 Z" fill="#bce2f2" stroke="#3a332c" stroke-width="5"/>',
    '  <path d="M 108 64 C 106 86 108 108 112 124 C 116 138 128 148 134 158 M 96 140 C 98 150 108 158 120 162" fill="none" stroke="#4d7ea8" stroke-width="3.8"/>',
    '  <circle cx="86" cy="98" r="7" fill="#5fa8cc" stroke="#3a332c" stroke-width="3.4"/>',
    '  <circle cx="76" cy="120" r="5" fill="#5fa8cc" stroke="#3a332c" stroke-width="3"/>',
    '  <circle cx="90" cy="126" r="4.5" fill="#5fa8cc" stroke="#3a332c" stroke-width="3"/>',
    '  <path d="M 118 170 C 128 166 138 166 146 170 C 154 174 152 182 142 182 C 130 182 116 182 106 180 C 98 178 104 170 112 172 Z" fill="#5fa8cc" stroke="#3a332c" stroke-width="4.2"/>',
    '  ' + sparkle(160, 78, 4.4),
    '  ' + sparkle(164, 142, 4.2),
    '</g>'
  ].join('');

  /* =========================================================
     谷 — 甲骨文「谷」: 山と山のあいだの谷口（V字の両壁と谷の口）
     ========================================================= */
  var TANI_SVG = [
    '<g stroke-linecap="round" stroke-linejoin="round">',
    '  <!-- 左の谷壁 -->',
    '  <path d="M 20 44 C 18 32 30 24 40 32 C 58 50 78 72 96 94 C 104 104 96 118 84 112 C 56 96 30 72 20 44 Z" fill="#68a365" stroke="#3a332c" stroke-width="5"/>',
    '  <path d="M 38 46 C 54 62 70 80 84 96" fill="none" stroke="#3f7340" stroke-width="3.6"/>',
    '  <!-- 右の谷壁 -->',
    '  <path d="M 180 44 C 182 32 170 24 160 32 C 142 50 122 72 104 94 C 96 104 104 118 116 112 C 144 96 170 72 180 44 Z" fill="#68a365" stroke="#3a332c" stroke-width="5"/>',
    '  <path d="M 162 46 C 146 62 130 80 116 96" fill="none" stroke="#3f7340" stroke-width="3.6"/>',
    '  <!-- 谷口（谷底の暗い口と流れこむ水） -->',
    '  <path d="M 100 104 C 94 116 96 124 100 132" fill="none" stroke="#5fa8cc" stroke-width="5"/>',
    '  <ellipse cx="100" cy="146" rx="34" ry="26" fill="#6b4527" stroke="#3a332c" stroke-width="5"/>',
    '  <ellipse cx="100" cy="148" rx="16" ry="11" fill="#bce2f2" stroke="#3a332c" stroke-width="3.8"/>',
    '  <path d="M 86 146 C 92 150 108 150 114 146" fill="none" stroke="#4d7ea8" stroke-width="3.2"/>',
    '  ' + sparkle(30, 108, 4.2),
    '  ' + sparkle(170, 108, 4.2),
    '</g>'
  ].join('');

  /* =========================================================
     池 — 小篆「池」: 氵（水）と也（ひらいた池のわく）
     ========================================================= */
  var IKE_SVG = [
    '<g stroke-linecap="round" stroke-linejoin="round">',
    '  <!-- 左の水（氵の3つのしずく） -->',
    '  <path d="M 40 44 C 45 50 48 60 48 68 C 48 78 44 84 38 84 C 32 84 28 78 28 70 C 28 60 33 50 40 44 Z" fill="#5fa8cc" stroke="#3a332c" stroke-width="4.4"/>',
    '  <path d="M 30 96 C 35 102 38 112 38 120 C 38 130 34 136 28 136 C 22 136 18 130 18 122 C 18 112 23 102 30 96 Z" fill="#5fa8cc" stroke="#3a332c" stroke-width="4.4"/>',
    '  <path d="M 40 146 C 45 152 48 162 48 170 C 48 180 44 186 38 186 C 32 186 28 180 28 172 C 28 162 33 152 40 146 Z" fill="#5fa8cc" stroke="#3a332c" stroke-width="4.4"/>',
    '  <!-- 右の池（也の形に立ち上がる水わくのある池） -->',
    '  <path d="M 78 98 C 68 84 64 66 72 50 C 78 40 92 40 94 52 C 88 66 86 82 90 94 Z" fill="#bce2f2" stroke="#3a332c" stroke-width="5"/>',
    '  <path d="M 108 50 C 138 44 168 62 174 90 C 180 120 170 150 146 166 C 122 182 88 176 72 156 C 58 138 62 114 74 96 C 84 80 92 56 108 50 Z" fill="#bce2f2" stroke="#3a332c" stroke-width="5"/>',
    '  <path d="M 82 112 C 100 124 128 128 154 122 M 78 136 C 98 150 128 154 156 148 M 90 160 C 108 168 130 168 150 162" fill="none" stroke="#4d7ea8" stroke-width="3.8"/>',
    '  <path d="M 132 88 C 142 80 158 82 162 94 C 166 106 156 116 144 114 C 132 112 124 98 132 88 Z" fill="#68a365" stroke="#3a332c" stroke-width="4.2"/>',
    '  <path d="M 134 96 C 142 90 152 92 156 98" fill="none" stroke="#3f7340" stroke-width="3"/>',
    '  <circle cx="160" cy="86" r="9" fill="#fad0d0" stroke="#3a332c" stroke-width="3.6"/>',
    '  <circle cx="160" cy="86" r="3.4" fill="#e8b84b" stroke="#3a332c" stroke-width="2.4"/>',
    '  <path d="M 100 66 C 116 66 132 74 142 86" fill="none" stroke="#9fc3e0" stroke-width="3.4"/>',
    '  ' + sparkle(172, 54, 4.4),
    '  ' + sparkle(64, 178, 4.2),
    '</g>'
  ].join('');

  /* =========================================================
     地 — 小篆「地」: 土（つち）と也（ひろがる大地のうねり）
     ========================================================= */
  var CHI_SVG = [
    '<g stroke-linecap="round" stroke-linejoin="round">',
    '  <!-- 左の土（つちの柱と芽） -->',
    '  <path d="M 54 32 C 54 24 66 24 66 32 L 66 66 L 92 66 C 100 66 100 80 92 80 L 66 80 L 66 150 L 96 150 C 104 150 104 164 96 164 L 30 164 C 22 164 22 150 30 150 L 54 150 L 54 80 L 24 80 C 16 80 16 66 24 66 L 54 66 Z" fill="#d4ab82" stroke="#3a332c" stroke-width="5"/>',
    '  <path d="M 60 32 C 54 20 54 12 60 6 C 66 12 68 22 66 32 Z" fill="#68a365" stroke="#3a332c" stroke-width="4"/>',
    '  <path d="M 60 20 C 68 12 78 8 88 8 C 84 18 74 26 66 28 Z" fill="#68a365" stroke="#3a332c" stroke-width="4"/>',
    '  <!-- 右の大地（也の形にうねる土の台地） -->',
    '  <path d="M 100 74 C 118 54 150 48 170 60 C 184 70 182 88 170 98 C 180 116 178 144 160 160 C 140 176 108 176 92 162 C 78 150 84 130 94 116 C 86 104 88 86 100 74 Z" fill="#f4dec2" stroke="#3a332c" stroke-width="5"/>',
    '  <path d="M 104 100 C 120 110 144 110 164 100 M 96 132 C 112 144 140 148 160 140 M 100 154 C 116 164 140 166 156 160" fill="none" stroke="#9e6d43" stroke-width="3.8"/>',
    '  <path d="M 120 76 C 118 66 124 58 132 54 C 134 64 132 72 128 80 Z" fill="#68a365" stroke="#3a332c" stroke-width="4"/>',
    '  <path d="M 150 84 C 152 76 160 70 168 68 C 168 78 162 86 154 90 Z" fill="#68a365" stroke="#3a332c" stroke-width="4"/>',
    '  <circle cx="136" cy="120" r="7" fill="#8e9aa3" stroke="#3a332c" stroke-width="3.4"/>',
    '  <circle cx="116" cy="146" r="5" fill="#8e9aa3" stroke="#3a332c" stroke-width="3"/>',
    '  ' + sparkle(36, 44, 4.2),
    '  ' + sparkle(178, 48, 4.2),
    '</g>'
  ].join('');

  /* =========================================================
     星 — 甲骨文「星」: 生（草の芽）のまわりに、きらめく星の粒
     ========================================================= */
  var HOSHI_SVG = [
    '<g stroke-linecap="round" stroke-linejoin="round">',
    '  <!-- 中央の生（芽ばえ） -->',
    '  <path d="M 94 32 C 94 24 106 24 106 32 L 106 148 C 118 146 130 146 138 150 C 144 153 142 163 134 162 C 122 160 112 162 102 166 L 90 168 C 82 169 79 157 87 154 L 94 152 Z" fill="#68a365" stroke="#3a332c" stroke-width="5"/>',
    '  <path d="M 94 78 C 80 72 68 62 60 50 C 56 42 68 34 74 42 C 82 54 90 62 96 66 Z" fill="#68a365" stroke="#3a332c" stroke-width="5"/>',
    '  <path d="M 106 66 C 116 58 126 46 132 36 C 136 28 148 34 144 44 C 138 58 126 72 114 82 Z" fill="#68a365" stroke="#3a332c" stroke-width="5"/>',
    '  <path d="M 100 40 L 100 144" fill="none" stroke="#3f7340" stroke-width="3.4"/>',
    '  <ellipse cx="100" cy="168" rx="34" ry="9" fill="#9e6d43" stroke="#3a332c" stroke-width="4.4"/>',
    '  <!-- 星の粒（5つ） -->',
    '  ' + gem(54, 100, 14),
    '  ' + gem(146, 90, 14, '#e8b84b'),
    '  ' + gem(64, 146, 12),
    '  ' + gem(142, 148, 13, '#e8b84b'),
    '  ' + gem(100, 178, 9),
    '  ' + sparkle(34, 62, 4.2),
    '  ' + sparkle(168, 56, 4.2),
    '</g>'
  ].join('');

  /* =========================================================
     風 — 甲骨文「風」: 鳳（おおとり）の冠・翼・ながい尾羽が風を呼ぶ
     ========================================================= */
  var KAZE_SVG = [
    '<g stroke-linecap="round" stroke-linejoin="round">',
    '  <!-- 尾羽（右下へ流れる3枚） -->',
    '  <path d="M 116 94 C 136 78 156 64 178 58 C 182 68 170 78 152 90 C 138 100 126 106 118 110 Z" fill="#b5dcb0" stroke="#3a332c" stroke-width="5"/>',
    '  <path d="M 120 110 C 142 102 164 100 184 104 C 184 116 166 118 146 120 C 132 122 122 120 118 116 Z" fill="#68a365" stroke="#3a332c" stroke-width="5"/>',
    '  <path d="M 112 124 C 134 128 154 140 170 156 C 164 166 148 158 130 148 C 118 142 110 136 108 130 Z" fill="#b5dcb0" stroke="#3a332c" stroke-width="5"/>',
    '  <path d="M 86 128 C 74 144 62 162 56 180 C 46 176 54 156 66 138 C 74 126 80 120 86 116 Z" fill="#68a365" stroke="#3a332c" stroke-width="5"/>',
    '  <!-- からだ -->',
    '  <path d="M 84 56 C 96 44 118 48 122 66 C 124 78 114 88 116 100 C 120 114 134 124 148 130 C 160 136 156 150 142 148 C 116 144 92 132 82 112 C 74 96 76 78 84 66 C 78 62 78 58 84 56 Z" fill="#5fa8cc" stroke="#3a332c" stroke-width="5"/>',
    '  <path d="M 92 116 C 104 126 122 134 142 138" fill="none" stroke="#357396" stroke-width="3.6"/>',
    '  <circle cx="99" cy="66" r="9" fill="#fff6e8" stroke="#3a332c" stroke-width="3.6"/>',
    '  <circle cx="100" cy="67" r="4" fill="#3a332c"/>',
    '  <path d="M 110 56 C 122 54 134 58 142 66 C 134 68 124 66 116 62 Z" fill="#fae39e" stroke="#3a332c" stroke-width="4"/>',
    '  <!-- 冠（3本のとさか） -->',
    '  <path d="M 82 52 C 74 38 72 22 78 12 C 84 24 88 38 88 50 Z" fill="#e88c8c" stroke="#3a332c" stroke-width="4.6"/>',
    '  <path d="M 94 48 C 92 32 96 18 104 12 C 102 26 100 40 98 52 Z" fill="#e8b84b" stroke="#3a332c" stroke-width="4.6"/>',
    '  <path d="M 106 54 C 112 40 122 30 132 26 C 124 38 118 48 112 58 Z" fill="#fae39e" stroke="#3a332c" stroke-width="4.6"/>',
    '  ' + sparkle(36, 124, 4.4),
    '  ' + sparkle(166, 170, 4.2),
    '</g>'
  ].join('');

  /* =========================================================
     光 — 甲骨文「光」: 人の頭の上で、たいまつの火が明るく燃える
     ========================================================= */
  var HIKARI_SVG = [
    '<g stroke-linecap="round" stroke-linejoin="round">',
    '  <!-- 頭の上の火（3つの炎） -->',
    '  <path d="M 72 58 C 62 46 64 30 76 20 C 74 32 80 40 86 34 C 84 24 90 14 100 10 C 98 22 104 30 110 34 C 112 24 118 16 128 14 C 124 26 128 40 124 54 C 120 62 112 66 100 66 C 88 66 78 64 72 58 Z" fill="#fae39e" stroke="#3a332c" stroke-width="5"/>',
    '  <path d="M 84 58 C 78 50 82 38 92 30 C 92 40 98 44 100 36 C 104 46 112 50 110 58 C 106 62 90 62 84 58 Z" fill="#e36846" stroke="#3a332c" stroke-width="3.6"/>',
    '  <path d="M 94 50 C 94 44 98 40 100 36 C 102 42 106 46 104 52 C 102 56 96 56 94 50 Z" fill="#fae39e" stroke="#3a332c" stroke-width="2.8"/>',
    '  <!-- からだ（白い衣のひと） -->',
    '  <path d="M 86 66 C 86 58 114 58 114 66 C 116 86 114 104 108 116 C 104 122 96 122 92 116 C 86 104 84 86 86 66 Z" fill="#fff6e8" stroke="#3a332c" stroke-width="5"/>',
    '  <path d="M 92 112 C 84 122 72 130 62 136 C 54 140 58 152 68 150 C 82 146 96 136 104 124 Z" fill="#fff6e8" stroke="#3a332c" stroke-width="5"/>',
    '  <path d="M 104 112 C 112 126 118 146 118 162 C 118 174 132 174 132 162 C 132 142 124 122 112 108 Z" fill="#fff6e8" stroke="#3a332c" stroke-width="5"/>',
    '  <path d="M 100 72 L 100 104" fill="none" stroke="#d4ab82" stroke-width="3.4"/>',
    '  ' + sparkle(48, 80, 4.4),
    '  ' + sparkle(152, 70, 4.4),
    '  ' + sparkle(148, 118, 3.8),
    '</g>'
  ].join('');

  /* =========================================================
     春 — 甲骨文「春」: 両側の若草と、中央に芽ばえる屯
     ========================================================= */
  var HARU_SVG = [
    '<g stroke-linecap="round" stroke-linejoin="round">',
    '  <!-- 左の若草 -->',
    '  <path d="M 52 26 C 52 18 64 18 64 26 L 64 156 C 64 166 52 166 52 156 Z" fill="#68a365" stroke="#3a332c" stroke-width="5"/>',
    '  <path d="M 56 58 C 44 50 34 40 28 28 C 36 24 46 32 58 46 Z" fill="#68a365" stroke="#3a332c" stroke-width="4.6"/>',
    '  <path d="M 60 96 C 70 88 78 78 84 68 C 88 76 80 88 60 106 Z" fill="#b5dcb0" stroke="#3a332c" stroke-width="4.6"/>',
    '  <!-- 右の若草 -->',
    '  <path d="M 136 26 C 136 18 148 18 148 26 L 148 156 C 148 166 136 166 136 156 Z" fill="#68a365" stroke="#3a332c" stroke-width="5"/>',
    '  <path d="M 144 58 C 156 50 166 40 172 28 C 164 24 154 32 142 46 Z" fill="#68a365" stroke="#3a332c" stroke-width="4.6"/>',
    '  <path d="M 140 96 C 130 88 122 78 116 68 C 112 76 120 88 140 106 Z" fill="#b5dcb0" stroke="#3a332c" stroke-width="4.6"/>',
    '  <!-- 中央の屯（若芽の輪） -->',
    '  <path d="M 100 88 C 86 74 88 52 100 44 C 112 36 122 46 116 58 C 110 68 112 78 106 90 Z" fill="#fae39e" stroke="#3a332c" stroke-width="4.8"/>',
    '  <path d="M 98 84 C 98 78 106 78 106 84 L 106 158 C 106 166 98 166 98 158 Z" fill="#68a365" stroke="#3a332c" stroke-width="5"/>',
    '  <path d="M 100 130 C 90 122 82 114 76 106 C 82 102 90 108 102 118 Z" fill="#b5dcb0" stroke="#3a332c" stroke-width="4.2"/>',
    '  <!-- 土のうね -->',
    '  <path d="M 32 162 C 60 152 140 152 168 162 C 174 166 170 178 160 178 C 120 172 80 172 40 178 C 30 178 26 168 32 162 Z" fill="#9e6d43" stroke="#3a332c" stroke-width="4.8"/>',
    '  ' + sparkle(34, 118, 4.2),
    '  ' + sparkle(166, 118, 4.2),
    '</g>'
  ].join('');

  /* =========================================================
     夏 — 小篆「夏」: 大きな頭とひろい袖、長い脚の人の形
     ========================================================= */
  var NATSU_SVG = [
    '<g stroke-linecap="round" stroke-linejoin="round">',
    '  <!-- 頭 -->',
    '  <path d="M 82 18 C 82 10 118 10 118 18 L 118 46 C 118 54 110 58 100 58 C 90 58 82 54 82 46 Z" fill="#f8b195" stroke="#3a332c" stroke-width="5"/>',
    '  <path d="M 92 32 C 98 30 104 30 110 32 M 96 42 C 99 44 102 44 105 42" fill="none" stroke="#3a332c" stroke-width="3.4"/>',
    '  <!-- ひろい袖（両腕） -->',
    '  <path d="M 40 70 C 50 56 150 56 160 70 C 166 78 158 90 146 90 L 54 90 C 42 90 34 78 40 70 Z" fill="#fff6e8" stroke="#3a332c" stroke-width="5"/>',
    '  <path d="M 62 74 C 80 68 120 68 138 74 M 58 82 C 78 78 122 78 142 82" fill="none" stroke="#d4ab82" stroke-width="3.4"/>',
    '  <!-- 衣（胴） -->',
    '  <path d="M 78 88 L 122 88 C 124 110 122 130 118 144 L 82 144 C 78 130 76 110 78 88 Z" fill="#bce2f2" stroke="#3a332c" stroke-width="5"/>',
    '  <path d="M 100 92 L 100 140 M 86 112 C 92 116 108 116 114 112" fill="none" stroke="#4d7ea8" stroke-width="3.4"/>',
    '  <!-- 長い脚 -->',
    '  <path d="M 84 140 C 80 158 74 172 70 182 C 68 190 82 192 86 184 C 92 170 98 154 100 142 Z" fill="#fff6e8" stroke="#3a332c" stroke-width="5"/>',
    '  <path d="M 116 140 C 120 158 126 172 130 182 C 132 190 118 192 114 184 C 108 170 102 154 100 142 Z" fill="#fff6e8" stroke="#3a332c" stroke-width="5"/>',
    '  <!-- 夏の太陽 -->',
    '  <circle cx="158" cy="44" r="14" fill="#fae39e" stroke="#3a332c" stroke-width="4.4"/>',
    '  <circle cx="158" cy="44" r="5" fill="#e8b84b" stroke="#3a332c" stroke-width="2.6"/>',
    '  ' + sparkle(42, 44, 4.4),
    '  ' + sparkle(166, 116, 4.2),
    '</g>'
  ].join('');

  /* =========================================================
     秋 — 甲骨文「秋」: いなかの虫（こうろぎ）の形。稲穂色と火の色で秋を表す
     ========================================================= */
  var AKI_SVG = [
    '<g stroke-linecap="round" stroke-linejoin="round">',
    '  <!-- 触角 -->',
    '  <path d="M 88 46 C 82 34 72 22 60 12 C 72 18 84 30 94 42 Z" fill="#d4ab82" stroke="#3a332c" stroke-width="4.4"/>',
    '  <path d="M 106 44 C 110 30 120 18 132 12 C 122 24 114 34 110 48 Z" fill="#d4ab82" stroke="#3a332c" stroke-width="4.4"/>',
    '  <!-- 頭 -->',
    '  <path d="M 78 44 C 78 36 122 36 122 44 L 122 66 C 122 74 112 78 100 78 C 88 78 78 74 78 66 Z" fill="#b5dcb0" stroke="#3a332c" stroke-width="5"/>',
    '  <path d="M 88 56 C 96 54 104 54 112 56" fill="none" stroke="#3a332c" stroke-width="3.6"/>',
    '  <circle cx="88" cy="50" r="3.4" fill="#3a332c"/>',
    '  <circle cx="112" cy="50" r="3.4" fill="#3a332c"/>',
    '  <!-- 体（稲穂色の羽） -->',
    '  <path d="M 100 76 C 126 84 136 112 130 146 C 126 166 112 176 100 176 C 88 176 74 166 70 146 C 64 112 74 84 100 76 Z" fill="#fae39e" stroke="#3a332c" stroke-width="5"/>',
    '  <path d="M 74 116 C 92 108 110 108 128 116 M 70 140 C 90 130 112 130 132 140 M 100 80 L 100 172" fill="none" stroke="#b58524" stroke-width="3.6"/>',
    '  <!-- 足 -->',
    '  <path d="M 72 122 C 58 118 46 110 36 100 M 68 148 C 54 150 42 148 32 140" fill="none" stroke="#3a332c" stroke-width="5"/>',
    '  <path d="M 128 122 C 142 118 152 110 160 102 M 132 146 C 144 150 154 150 162 144" fill="none" stroke="#3a332c" stroke-width="5"/>',
    '  <!-- 秋の火もえ（足もとの紅葉） -->',
    '  <path d="M 88 182 C 94 172 104 172 110 182 C 116 176 122 178 124 186 C 112 190 98 190 84 186 Z" fill="#e36846" stroke="#3a332c" stroke-width="4"/>',
    '  ' + sparkle(42, 62, 4.2),
    '  ' + sparkle(166, 70, 4.2),
    '</g>'
  ].join('');

  /* =========================================================
     冬 — 甲骨文「冬」: 糸の端を結んだ2つのしずく（氷のつらら）
     ========================================================= */
  var FUYU_SVG = [
    '<g stroke-linecap="round" stroke-linejoin="round">',
    '  <!-- 左のしずく -->',
    '  <path d="M 96 12 C 82 34 56 80 46 114 C 38 148 48 176 64 182 C 78 186 86 170 86 152 C 86 124 90 92 94 64 C 96 46 97 28 96 12 Z" fill="#bce2f2" stroke="#3a332c" stroke-width="5"/>',
    '  <path d="M 72 108 C 64 122 60 140 64 156 C 66 166 74 168 78 158 C 82 146 80 128 78 116 Z" fill="#fff6e8" stroke="#3a332c" stroke-width="4.6"/>',
    '  <!-- 右のしずく -->',
    '  <path d="M 104 12 C 118 34 144 80 154 114 C 162 148 152 176 136 182 C 122 186 114 170 114 152 C 114 124 110 92 106 64 C 104 46 103 28 104 12 Z" fill="#bce2f2" stroke="#3a332c" stroke-width="5"/>',
    '  <path d="M 128 108 C 136 122 140 140 136 156 C 134 166 126 168 122 158 C 118 146 120 128 122 116 Z" fill="#fff6e8" stroke="#3a332c" stroke-width="4.6"/>',
    '  <path d="M 98 24 C 96 36 98 46 100 54" fill="none" stroke="#4d7ea8" stroke-width="3.6"/>',
    '  <!-- 上でむすんだ結び目 -->',
    '  <circle cx="100" cy="14" r="8" fill="#e8b84b" stroke="#3a332c" stroke-width="4.2"/>',
    '  <!-- 氷のひかり -->',
    '  ' + sparkle(36, 84, 4.4),
    '  ' + sparkle(164, 90, 4.4),
    '  ' + sparkle(160, 44, 3.8),
    '</g>'
  ].join('');

  /* =========================================================
     朝 — 甲骨文「朝」: 草のあいだの朝日（日）と、空に残る月
     ========================================================= */
  var ASA_SVG = [
    '<g stroke-linecap="round" stroke-linejoin="round">',
    '  <!-- 草（上の若芽） -->',
    '  <path d="M 74 52 C 64 44 56 32 54 20 C 66 24 76 32 84 42 C 82 30 84 18 90 12 C 94 24 94 36 92 46 C 100 40 110 36 120 36 C 112 44 102 50 94 54 Z" fill="#68a365" stroke="#3a332c" stroke-width="4.6"/>',
    '  <!-- 朝日（日） -->',
    '  <path d="M 56 82 C 56 74 70 72 78 72 C 86 72 100 74 100 82 L 100 120 C 100 128 86 130 78 130 C 70 130 56 128 56 120 Z" fill="#fae39e" stroke="#3a332c" stroke-width="5"/>',
    '  <path d="M 68 101 C 74 99 82 99 88 101" fill="none" stroke="#e8b84b" stroke-width="5"/>',
    '  <path d="M 36 82 C 44 88 52 92 58 94 M 42 68 C 50 74 56 78 62 80 M 36 118 C 44 114 52 112 58 112" fill="none" stroke="#e8b84b" stroke-width="4.2"/>',
    '  <!-- 月（右に残る三日月） -->',
    '  <path d="M 142 44 C 174 62 184 104 168 136 C 156 160 132 170 112 168 C 136 150 150 124 148 98 C 146 76 144 60 142 44 Z" fill="#fff6e8" stroke="#3a332c" stroke-width="5"/>',
    '  <circle cx="146" cy="106" r="6" fill="#fae39e" stroke="#3a332c" stroke-width="3"/>',
    '  <!-- 草（下の若芽） -->',
    '  <path d="M 64 158 C 56 164 48 172 44 182 C 56 180 68 174 78 166 C 78 174 80 182 86 188 C 90 180 92 170 90 162 Z" fill="#68a365" stroke="#3a332c" stroke-width="4.6"/>',
    '  ' + sparkle(34, 44, 4.2),
    '  ' + sparkle(172, 60, 4.2),
    '</g>'
  ].join('');

  /* =========================================================
     夜 — 小篆「夜」: 大きな人（亦）のそばに、夕月がかたむく
     ========================================================= */
  var YORU_SVG = [
    '<g stroke-linecap="round" stroke-linejoin="round">',
    '  <!-- 人（大きなからだ） -->',
    '  <circle cx="90" cy="34" r="14" fill="#f8b195" stroke="#3a332c" stroke-width="5"/>',
    '  <path d="M 76 54 C 76 46 104 46 104 54 C 106 78 104 100 98 112 L 82 112 C 76 100 74 78 76 54 Z" fill="#fff6e8" stroke="#3a332c" stroke-width="5"/>',
    '  <path d="M 78 56 C 62 50 46 52 32 60 C 26 66 32 76 42 74 C 56 70 70 70 82 72 Z" fill="#fff6e8" stroke="#3a332c" stroke-width="5"/>',
    '  <path d="M 102 56 C 108 54 114 54 118 56" fill="none" stroke="#3a332c" stroke-width="5"/>',
    '  <path d="M 82 110 C 70 130 56 148 42 162 C 34 170 44 182 54 174 C 72 160 88 140 98 120 Z" fill="#fff6e8" stroke="#3a332c" stroke-width="5"/>',
    '  <path d="M 98 110 C 108 130 122 148 138 162 C 146 170 136 182 126 174 C 108 160 92 140 82 120 Z" fill="#fff6e8" stroke="#3a332c" stroke-width="5"/>',
    '  <circle cx="68" cy="80" r="5" fill="#bce2f2" stroke="#3a332c" stroke-width="3"/>',
    '  <!-- 夕月 -->',
    '  <path d="M 168 42 C 142 58 132 92 142 122 C 148 140 162 152 180 154 C 162 136 156 110 158 88 C 160 70 166 54 168 42 Z" fill="#fae39e" stroke="#3a332c" stroke-width="5"/>',
    '  <circle cx="154" cy="104" r="6" fill="#fff6e8" stroke="#3a332c" stroke-width="3"/>',
    '  ' + sparkle(34, 126, 4.2),
    '  ' + sparkle(170, 176, 4.2),
    '</g>'
  ].join('');

  /* =========================================================
     時 — 甲骨文「時」: 上に足（止）、下に太陽（日）の日だまり
     ========================================================= */
  var TOKI_SVG = [
    '<g stroke-linecap="round" stroke-linejoin="round">',
    '  <!-- 上の止（足あと） -->',
    '  <path d="M 54 90 C 54 82 146 82 146 90 C 150 98 142 104 132 102 L 68 102 C 58 104 50 98 54 90 Z" fill="#fff6e8" stroke="#3a332c" stroke-width="5"/>',
    '  <path d="M 56 88 C 48 70 44 52 48 38 C 56 34 64 44 64 60 L 66 86 Z" fill="#fff6e8" stroke="#3a332c" stroke-width="5"/>',
    '  <path d="M 94 86 C 88 64 86 40 92 26 C 102 22 110 36 108 52 L 106 86 Z" fill="#fff6e8" stroke="#3a332c" stroke-width="5"/>',
    '  <path d="M 132 86 C 134 66 138 50 146 40 C 156 42 156 56 152 70 L 144 90 Z" fill="#fff6e8" stroke="#3a332c" stroke-width="5"/>',
    '  <path d="M 64 68 L 62 82 M 100 58 L 100 78 M 144 62 L 140 80" fill="none" stroke="#d4ab82" stroke-width="3.4"/>',
    '  <!-- 下の日（太陽の枠） -->',
    '  <path d="M 52 118 C 52 110 140 110 148 118 L 148 176 C 148 186 140 190 130 188 L 70 188 C 58 190 52 182 52 174 Z" fill="#fae39e" stroke="#3a332c" stroke-width="5"/>',
    '  <ellipse cx="100" cy="150" rx="26" ry="12" fill="#e8b84b" stroke="#3a332c" stroke-width="4.4"/>',
    '  <path d="M 64 130 C 76 124 124 124 136 130" fill="none" stroke="#fae39e" stroke-width="3.6"/>',
    '  ' + sparkle(36, 46, 4.2),
    '  ' + sparkle(168, 154, 4.2),
    '</g>'
  ].join('');

  /* =========================================================
     昼 — 甲骨文・小篆「昼」: 上に手に持つ筆（聿）、下に高くのぼった太陽（日）
     composite（聿 box 34,10,132,94 / 日 box 56,102,88,86）の配置に一致
     ========================================================= */
  var HIRU_SVG = [
    '<g stroke-linecap="round" stroke-linejoin="round">',
    '  <!-- 上の聿（わかれ手とふで） -->',
    '  <path d="M 100 96 C 96 70 90 46 78 24 C 74 14 88 10 94 20 C 100 34 104 50 106 64 C 110 44 116 26 126 14 C 134 8 144 16 138 26 C 128 46 116 72 108 98 Z" fill="#fff6e8" stroke="#3a332c" stroke-width="5"/>',
    '  <path d="M 76 86 C 88 80 112 80 124 86 C 130 90 128 100 118 100 C 106 96 94 96 82 100 C 72 100 70 90 76 86 Z" fill="#9e6d43" stroke="#3a332c" stroke-width="5"/>',
    '  <path d="M 92 88 C 98 86 106 86 112 88" fill="none" stroke="#d4ab82" stroke-width="3.2"/>',
    '  <!-- 下の日（高い空の太陽） -->',
    '  <circle cx="100" cy="146" r="36" fill="#fae39e" stroke="#3a332c" stroke-width="5"/>',
    '  <circle cx="100" cy="146" r="11" fill="#e8b84b" stroke="#3a332c" stroke-width="3.4"/>',
    '  <path d="M 68 134 C 78 126 122 126 132 134" fill="none" stroke="#fff6e8" stroke-width="3.4"/>',
    '  ' + sparkle(48, 58, 4.2),
    '  ' + sparkle(154, 58, 4.2),
    '  ' + sparkle(164, 146, 4.2),
    '</g>'
  ].join('');

  /* =========================================================
     明 — 甲骨文「明」: 左の三日月（月）と、右の窓（囧）からさす光
     ========================================================= */
  var MEI_SVG = [
    '<g stroke-linecap="round" stroke-linejoin="round">',
    '  <!-- 左の月（大きい三日月） -->',
    '  <path d="M 82 26 C 48 40 28 72 28 104 C 28 140 48 168 82 180 C 60 158 48 132 48 104 C 48 76 60 50 82 26 Z" fill="#fae39e" stroke="#3a332c" stroke-width="5"/>',
    '  <path d="M 58 96 C 56 110 58 124 64 136" fill="none" stroke="#3a332c" stroke-width="3.6"/>',
    '  <!-- 右の窓（囧） -->',
    '  <path d="M 100 60 C 100 50 110 44 122 44 L 152 44 C 164 44 172 52 172 64 L 172 140 C 172 152 164 160 152 160 L 122 160 C 110 160 100 154 100 144 Z" fill="#fff6e8" stroke="#3a332c" stroke-width="5"/>',
    '  <ellipse cx="136" cy="102" rx="22" ry="14" fill="#fae39e" stroke="#3a332c" stroke-width="4.4"/>',
    '  <path d="M 124 102 C 130 99 142 99 148 102" fill="none" stroke="#e8b84b" stroke-width="4"/>',
    '  <path d="M 112 60 C 118 56 124 54 130 54 M 112 144 C 118 148 124 150 130 150" fill="none" stroke="#d4ab82" stroke-width="3.2"/>',
    '  <!-- さしこむ光 -->',
    '  ' + sparkle(170, 32, 4.4),
    '  ' + sparkle(182, 172, 4.2),
    '</g>'
  ].join('');

  /* =========================================================
     東 — 甲骨文「東」: 両端をしばった袋の中に、のぼる太陽
     ========================================================= */
  var HIGASHI_SVG = [
    '<g stroke-linecap="round" stroke-linejoin="round">',
    '  <!-- 上の結び目 -->',
    '  <path d="M 100 22 C 92 14 84 10 74 8 C 86 12 94 18 100 26 C 106 18 114 12 126 8 C 116 10 108 14 100 22 Z" fill="#9e6d43" stroke="#3a332c" stroke-width="4.6"/>',
    '  <!-- 袋 -->',
    '  <path d="M 100 26 C 132 34 152 68 150 102 C 148 138 128 166 100 174 C 72 166 52 138 50 102 C 48 68 68 34 100 26 Z" fill="#f4dec2" stroke="#3a332c" stroke-width="5"/>',
    '  <!-- しばる縄 -->',
    '  <path d="M 54 100 C 80 90 120 90 146 100 M 100 30 L 100 170" fill="none" stroke="#6b4527" stroke-width="3.8"/>',
    '  <!-- 袋の中の太陽 -->',
    '  <circle cx="100" cy="100" r="26" fill="#fae39e" stroke="#3a332c" stroke-width="4.8"/>',
    '  <circle cx="100" cy="100" r="10" fill="#e8b84b" stroke="#3a332c" stroke-width="3"/>',
    '  <path d="M 100 66 L 100 74 M 100 126 L 100 134 M 66 100 L 74 100 M 126 100 L 134 100" fill="none" stroke="#3a332c" stroke-width="3.4"/>',
    '  <!-- 下の結び目 -->',
    '  <path d="M 100 174 C 92 182 84 186 74 188 C 86 184 94 178 100 170 C 106 178 114 184 126 188 C 116 186 108 182 100 174 Z" fill="#9e6d43" stroke="#3a332c" stroke-width="4.6"/>',
    '  <path d="M 68 62 C 76 70 84 80 88 90 M 132 62 C 124 70 116 80 112 90" fill="none" stroke="#d4ab82" stroke-width="3.4"/>',
    '  ' + sparkle(34, 56, 4.2),
    '  ' + sparkle(166, 62, 4.2),
    '</g>'
  ].join('');

  /* =========================================================
     西 — 甲骨文「西」: 木の上に編まれた、鳥の巣のかご
     ========================================================= */
  var NISHI_SVG = [
    '<g stroke-linecap="round" stroke-linejoin="round">',
    '  <!-- 巣をとめる小枝 -->',
    '  <path d="M 100 36 C 102 24 108 14 118 8 C 110 18 106 28 106 38 Z" fill="#9e6d43" stroke="#3a332c" stroke-width="4.4"/>',
    '  <!-- かご（巣） -->',
    '  <path d="M 100 36 C 136 40 166 74 168 112 C 170 148 140 178 100 180 C 60 178 30 148 32 112 C 34 74 64 40 100 36 Z" fill="#d4ab82" stroke="#3a332c" stroke-width="5"/>',
    '  <!-- 編み目 -->',
    '  <path d="M 40 84 C 68 74 132 74 160 84 M 34 112 C 66 102 134 102 166 112 M 40 140 C 68 132 132 132 160 140" fill="none" stroke="#9e6d43" stroke-width="3.8"/>',
    '  <path d="M 74 46 C 62 78 58 120 66 162 M 100 40 C 94 78 94 130 100 172 M 126 46 C 138 78 142 120 134 162" fill="none" stroke="#6b4527" stroke-width="3.6"/>',
    '  <!-- 巣のふち -->',
    '  <path d="M 54 44 C 68 28 132 28 146 44 C 154 52 144 62 132 60 C 118 52 82 52 68 60 C 56 62 46 52 54 44 Z" fill="#9e6d43" stroke="#3a332c" stroke-width="4.8"/>',
    '  <path d="M 74 48 C 88 40 112 40 126 48" fill="none" stroke="#d4ab82" stroke-width="3.2"/>',
    '  <!-- 巣のまわりにさしこむ小枝 -->',
    '  <path d="M 84 40 C 78 30 72 22 64 16 M 116 40 C 122 30 128 22 136 16" fill="none" stroke="#3a332c" stroke-width="4.6"/>',
    '  <!-- 巣のなかの暗いす -->',
    '  <ellipse cx="100" cy="84" rx="32" ry="16" fill="#6b4527" stroke="#3a332c" stroke-width="4.4"/>',
    '  <path d="M 84 84 C 92 80 108 80 116 84" fill="none" stroke="#9e6d43" stroke-width="3.2"/>',
    '  ' + sparkle(34, 54, 4.2),
    '  ' + sparkle(166, 60, 4.2),
    '</g>'
  ].join('');

  /* =========================================================
     南 — 甲骨文「南」: 屋根のある幕舎（テント）の骨組み
     ========================================================= */
  var MINAMI_SVG = [
    '<g stroke-linecap="round" stroke-linejoin="round">',
    '  <!-- 交差する屋根の柱 -->',
    '  <path d="M 56 68 C 72 46 86 26 100 10 C 90 30 82 50 78 72 Z" fill="#9e6d43" stroke="#3a332c" stroke-width="4.8"/>',
    '  <path d="M 144 68 C 128 46 114 26 100 10 C 110 30 118 50 122 72 Z" fill="#9e6d43" stroke="#3a332c" stroke-width="4.8"/>',
    '  <!-- 横木 -->',
    '  <path d="M 52 66 C 80 60 120 60 148 66 C 154 70 152 80 144 80 C 118 76 82 76 56 80 C 48 80 46 70 52 66 Z" fill="#d4ab82" stroke="#3a332c" stroke-width="5"/>',
    '  <!-- 幕の天井 -->',
    '  <path d="M 66 80 C 80 76 120 76 134 80 C 130 98 118 108 100 108 C 82 108 70 98 66 80 Z" fill="#fff6e8" stroke="#3a332c" stroke-width="5"/>',
    '  <!-- 左右の幕柱 -->',
    '  <path d="M 68 80 L 92 80 L 88 174 C 86 184 72 184 70 176 Z" fill="#f4dec2" stroke="#3a332c" stroke-width="5"/>',
    '  <path d="M 108 80 L 132 80 L 130 176 C 128 184 114 184 112 174 Z" fill="#f4dec2" stroke="#3a332c" stroke-width="5"/>',
    '  <!-- 下の横木 -->',
    '  <path d="M 62 160 C 84 156 116 156 138 160 C 144 162 142 174 134 174 C 114 170 86 170 66 174 C 58 174 56 164 62 160 Z" fill="#d4ab82" stroke="#3a332c" stroke-width="4.8"/>',
    '  <path d="M 82 96 L 80 150 M 118 96 L 120 150" fill="none" stroke="#d4ab82" stroke-width="3.2"/>',
    '  ' + sparkle(36, 54, 4.2),
    '  ' + sparkle(164, 58, 4.2),
    '</g>'
  ].join('');

  /* =========================================================
     北 — 甲骨文「北」: 背中と背中を向け合って立つ二人
     ========================================================= */
  var KITA_SVG = [
    '<g stroke-linecap="round" stroke-linejoin="round">',
    '  <!-- 左のひと（左向き） -->',
    '  <circle cx="64" cy="34" r="14" fill="#f8b195" stroke="#3a332c" stroke-width="5"/>',
    '  <path d="M 50 54 C 50 46 78 46 78 56 C 80 82 74 106 66 124 C 58 142 58 162 60 178 C 60 188 44 188 44 178 C 42 160 42 140 50 122 C 40 132 30 146 24 160 C 20 168 10 164 14 154 C 22 134 36 114 48 100 C 44 84 46 66 50 54 Z" fill="#bce2f2" stroke="#3a332c" stroke-width="5"/>',
    '  <path d="M 56 70 C 52 84 52 98 56 110" fill="none" stroke="#4d7ea8" stroke-width="3.4"/>',
    '  <circle cx="60" cy="34" r="3.4" fill="#3a332c"/>',
    '  <!-- 右のひと（右向き） -->',
    '  <circle cx="136" cy="34" r="14" fill="#f8b195" stroke="#3a332c" stroke-width="5"/>',
    '  <path d="M 150 54 C 150 46 122 46 122 56 C 120 82 126 106 134 124 C 142 142 142 162 140 178 C 140 188 156 188 156 178 C 158 160 158 140 150 122 C 160 132 170 146 176 160 C 180 168 190 164 186 154 C 178 134 164 114 152 100 C 156 84 154 66 150 54 Z" fill="#b5dcb0" stroke="#3a332c" stroke-width="5"/>',
    '  <path d="M 144 70 C 148 84 148 98 144 110" fill="none" stroke="#3f7340" stroke-width="3.4"/>',
    '  <circle cx="140" cy="34" r="3.4" fill="#3a332c"/>',
    '  ' + sparkle(100, 154, 4.2),
    '  ' + sparkle(100, 14, 4.2),
    '</g>'
  ].join('');

  /* =========================================================
     方 — 甲骨文「方」: 左右に鉤のついた横木と、うねる旗竿
     ========================================================= */
  var HOU_SVG = [
    '<g stroke-linecap="round" stroke-linejoin="round">',
    '  <!-- 旗竿（下で左にうねる） -->',
    '  <path d="M 94 14 C 94 6 106 6 106 14 L 108 76 C 114 112 112 152 96 184 C 88 196 74 186 80 176 C 94 150 94 114 90 76 L 90 14 Z" fill="#9e6d43" stroke="#3a332c" stroke-width="5"/>',
    '  <path d="M 100 30 L 100 64" fill="none" stroke="#d4ab82" stroke-width="3.4"/>',
    '  <!-- 鉤のついた横木 -->',
    '  <path d="M 34 62 C 48 52 66 48 84 50 L 116 50 C 134 48 152 52 166 62 C 170 68 164 78 156 74 C 146 66 132 64 120 66 L 120 86 C 120 92 110 94 108 86 L 106 66 L 94 66 L 92 86 C 90 94 80 92 80 86 L 80 66 C 68 64 56 66 46 74 C 38 78 32 68 34 62 Z" fill="#d4ab82" stroke="#3a332c" stroke-width="5"/>',
    '  <path d="M 50 60 C 66 56 82 56 94 58 M 106 58 C 118 56 134 56 150 60" fill="none" stroke="#9e6d43" stroke-width="3.2"/>',
    '  <!-- 旗の房 -->',
    '  <path d="M 154 74 C 166 82 174 94 176 106 C 166 102 158 102 152 106 C 150 94 150 84 154 74 Z" fill="#e88c8c" stroke="#3a332c" stroke-width="4.2"/>',
    '  ' + sparkle(42, 130, 4.4),
    '  ' + sparkle(168, 140, 4.2),
    '</g>'
  ].join('');

  window.APP17_V2_ITEMS.push(
    /* 雲（形声: 雨＋云） */
    {
      char: '雲',
      mode: 'phono',
      components: [
        { glyph: '雨', label: 'あめかんむり（雨）' },
        { glyph: '云', label: 'ウン（音）' }
      ],
      illustrationSvg: KUMO_SVG
    },
    /* 雪（会意: 雨＋彗） */
    {
      char: '雪',
      mode: 'ideograph',
      components: [
        { glyph: '雨', label: 'あめかんむり（雨）' },
        { glyph: '彗', label: 'ほうき（彗）' }
      ],
      illustrationSvg: YUKI_SVG
    },
    /* 電（形声: 雨＋申） */
    {
      char: '電',
      mode: 'phono',
      components: [
        { glyph: '雨', label: 'あめかんむり（雨）' },
        { glyph: '申', label: 'デン（音）' }
      ],
      illustrationSvg: DEN_SVG
    },
    /* 岩（会意: 山＋石） */
    {
      char: '岩',
      mode: 'ideograph',
      components: [
        { glyph: '山', label: 'やま（山）' },
        { glyph: '石', label: 'いし（石）' }
      ],
      illustrationSvg: IWA_SVG
    },
    /* 原（会意: 厂＋泉） */
    {
      char: '原',
      mode: 'ideograph',
      components: [
        { glyph: '厂', label: 'がけ（厂）' },
        { glyph: '泉', label: 'いずみ（泉）' }
      ],
      illustrationSvg: HARA_SVG
    },
    /* 谷（象形） */
    {
      char: '谷',
      mode: 'pictograph',
      illustrationSvg: TANI_SVG
    },
    /* 池（形声: 氵＋也） */
    {
      char: '池',
      mode: 'phono',
      components: [
        { glyph: '氵', label: 'さんずい（氵）' },
        { glyph: '也', label: 'チ（音）' }
      ],
      illustrationSvg: IKE_SVG
    },
    /* 地（形声: 土＋也） */
    {
      char: '地',
      mode: 'phono',
      components: [
        { glyph: '土', label: 'つちへん（土）' },
        { glyph: '也', label: 'チ（音）' }
      ],
      illustrationSvg: CHI_SVG
    },
    /* 星（形声: 日＋生） */
    {
      char: '星',
      mode: 'phono',
      components: [
        { glyph: '日', label: 'ひかり（日）' },
        { glyph: '生', label: 'セイ（音）' }
      ],
      illustrationSvg: HOSHI_SVG
    },
    /* 風（形声: 虫＋凡） */
    {
      char: '風',
      mode: 'phono',
      components: [
        { glyph: '虫', label: 'かぜをはこぶ むし（虫）' },
        { glyph: '凡', label: 'フウ（音）' }
      ],
      illustrationSvg: KAZE_SVG
    },
    /* 光（会意） */
    {
      char: '光',
      mode: 'ideograph',
      illustrationSvg: HIKARI_SVG
    },
    /* 春（会意） */
    {
      char: '春',
      mode: 'ideograph',
      illustrationSvg: HARU_SVG
    },
    /* 夏（会意） */
    {
      char: '夏',
      mode: 'ideograph',
      illustrationSvg: NATSU_SVG
    },
    /* 秋（会意: 禾＋火） */
    {
      char: '秋',
      mode: 'ideograph',
      components: [
        { glyph: '禾', label: 'いね（禾）' },
        { glyph: '火', label: 'ひ（火）' }
      ],
      illustrationSvg: AKI_SVG
    },
    /* 冬（会意） */
    {
      char: '冬',
      mode: 'ideograph',
      illustrationSvg: FUYU_SVG
    },
    /* 朝（会意） */
    {
      char: '朝',
      mode: 'ideograph',
      illustrationSvg: ASA_SVG
    },
    /* 昼（会意: 聿＋日・古文字の配置に合わせた専用1枚絵） */
    {
      char: '昼',
      mode: 'ideograph',
      components: [
        { glyph: '聿', label: 'ふで（筆）' },
        { glyph: '日', label: 'たいよう（日）' }
      ],
      illustrationSvg: HIRU_SVG
    },
    /* 夜（会意） */
    {
      char: '夜',
      mode: 'ideograph',
      illustrationSvg: YORU_SVG
    },
    /* 時（形声: 日＋寺。甲骨文は止＋日） */
    {
      char: '時',
      mode: 'phono',
      components: [
        { glyph: '日', label: 'ひ（日）' },
        { glyph: '寺', label: 'ジ（音）' }
      ],
      illustrationSvg: TOKI_SVG
    },
    /* 曜（形声: 日＋翟・専用1枚絵） */
    {
      char: '曜',
      mode: 'phono',
      components: [
        { glyph: '日', label: 'たいよう（日）' },
        { glyph: '翟', label: 'ヨウ（音）' }
      ],
      illustrationSvg: (function () {
        return [
          '<g stroke-linecap="round" stroke-linejoin="round">',
          '  <!-- 左の太陽（日） -->',
          '  <circle cx="42" cy="100" r="30" fill="#fae39e" stroke="#3a332c" stroke-width="5"/>',
          '  <circle cx="42" cy="100" r="9" fill="#e8b84b" stroke="#3a332c" stroke-width="3.4"/>',
          '  <path d="M 42 62 L 42 54 M 42 138 L 42 146 M 12 100 L 20 100 M 68 100 L 74 100" fill="none" stroke="#e8b84b" stroke-width="4.2"/>',
          '  <!-- 右の翟（翼をひろげた鳥） -->',
          '  <path d="M 128 96 C 112 60 98 34 86 18 C 78 22 80 36 88 50 C 78 44 70 46 68 56 C 78 64 90 76 100 88 L 118 112 Z" fill="#b5dcb0" stroke="#3a332c" stroke-width="5"/>',
          '  <path d="M 140 96 C 152 64 168 38 184 24 C 190 34 182 48 172 60 C 184 56 190 64 184 74 C 172 80 158 90 148 108 Z" fill="#68a365" stroke="#3a332c" stroke-width="5"/>',
          '  <path d="M 102 66 C 106 62 112 60 118 60 M 156 68 C 160 62 166 58 174 56" fill="none" stroke="#3f7340" stroke-width="3.2"/>',
          '  <path d="M 124 88 C 132 76 152 78 158 90 C 162 104 156 116 144 122 L 130 122 C 122 114 120 98 124 88 Z" fill="#5fa8cc" stroke="#3a332c" stroke-width="5"/>',
          '  <circle cx="140" cy="96" r="5" fill="#fff6e8" stroke="#3a332c" stroke-width="3"/>',
          '  <circle cx="141" cy="96" r="2.2" fill="#3a332c"/>',
          '  <path d="M 132 120 C 126 142 122 164 126 182 C 132 190 144 188 148 180 C 144 162 148 142 152 122 Z" fill="#b5dcb0" stroke="#3a332c" stroke-width="5"/>',
          '  ' + sparkle(20, 52, 4.2),
          '  ' + sparkle(178, 166, 4.2),
          '</g>'
        ].join('');
      })()
    },
    /* 明（会意: 窓＋月） */
    {
      char: '明',
      mode: 'ideograph',
      illustrationSvg: MEI_SVG
    },
    /* 東（象形） */
    {
      char: '東',
      mode: 'pictograph',
      illustrationSvg: HIGASHI_SVG
    },
    /* 西（象形） */
    {
      char: '西',
      mode: 'pictograph',
      illustrationSvg: NISHI_SVG
    },
    /* 南（象形） */
    {
      char: '南',
      mode: 'pictograph',
      illustrationSvg: MINAMI_SVG
    },
    /* 北（会意） */
    {
      char: '北',
      mode: 'ideograph',
      illustrationSvg: KITA_SVG
    },
    /* 方（象形） */
    {
      char: '方',
      mode: 'pictograph',
      illustrationSvg: HOU_SVG
    },
    /* 海（形声: 氵＋毎・部品合成） */
    {
      char: '海',
      mode: 'phono',
      components: [
        { glyph: '氵', label: 'さんずい（氵）' },
        { glyph: '毎', label: 'マイ→カイ（音）' }
      ],
      illustrationParts: [
        { part: '氵', box: { x: 0, y: 22, w: 86, h: 176 }, preserveAspectRatio: 'none' },
        { part: '毎', box: { x: 74, y: 6, w: 122, h: 186 }, preserveAspectRatio: 'none' }
      ]
    },
    /* 晴（形声: 日＋青・部品合成） */
    {
      char: '晴',
      mode: 'phono',
      components: [
        { glyph: '日', label: 'たいよう（日）' },
        { glyph: '青', label: 'セイ（音）' }
      ],
      illustrationParts: [
        { part: '日', box: { x: 10, y: 34, w: 76, h: 132 } },
        { part: '青', box: { x: 88, y: 12, w: 102, h: 176 }, preserveAspectRatio: 'none' }
      ]
    }
  );

})();
