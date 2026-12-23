/* app17 v2 小6 漢字の成り立ち（バッチ 6-5: 24字）
 * 形声: 推・盛・誠・宣・専・洗・銭・窓・創・装・層・操・蔵・臓
 * 会意: 聖・舌・染・善・奏・存・尊・退
 * 象形・指事: 泉（象形）・寸（指事）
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

  function handLeft(ox) {
    // 左手（原形の左側に置く手）: ox は基準の x オフセット
    var s = ox || 0;
    return [
      '<g transform="translate(' + s + ' 0)">',
      '  <rect x="20" y="144" width="46" height="40" rx="10" fill="#4d7ea8" stroke="#3a332c" stroke-width="4.8"/>',
      '  <path d="M 26 160 L 60 160" fill="none" stroke="#9fc3e0" stroke-width="3.4"/>',
      '  <rect x="20" y="84" width="40" height="64" rx="14" fill="#f4dec2" stroke="#3a332c" stroke-width="4.8"/>',
      '  <path d="M 28 100 C 34 96 44 96 50 100" fill="none" stroke="#d4ab82" stroke-width="3.2"/>',
      '  <rect x="22" y="42" width="11" height="52" rx="5.5" fill="#f4dec2" stroke="#3a332c" stroke-width="4.4"/>',
      '  <rect x="34" y="32" width="11" height="62" rx="5.5" fill="#f4dec2" stroke="#3a332c" stroke-width="4.4"/>',
      '  <rect x="46" y="42" width="11" height="52" rx="5.5" fill="#f4dec2" stroke="#3a332c" stroke-width="4.4"/>',
      '  <rect x="12" y="98" width="11" height="34" rx="5.5" fill="#f4dec2" stroke="#3a332c" stroke-width="4.4" transform="rotate(-26 17 115)"/>',
      '</g>'
    ].join('');
  }

  /* =========================================================
     推 — 形声: 扌（手）＋隹（音）
     左手で押し出し、右に鳥（隹）が向き合う古文字の構図
     ========================================================= */
  var TUI_SVG = [
    '<g stroke-linecap="round" stroke-linejoin="round">',
    '  <!-- 押し出す手（扌） -->',
    handLeft(0),
    '  <path d="M 64 98 C 72 108 72 122 64 132" fill="none" stroke="#3a332c" stroke-width="3.4"/>',
    '  <path d="M 72 104 C 78 112 78 124 72 132" fill="none" stroke="#3a332c" stroke-width="3"/>',
    '  <!-- 木の枝 -->',
    '  <path d="M 80 172 C 108 164 142 166 174 176" fill="none" stroke="#3a332c" stroke-width="14"/>',
    '  <path d="M 80 172 C 108 164 142 166 174 176" fill="none" stroke="#9e6d43" stroke-width="7.6"/>',
    '  <!-- 鳥の尾羽（隹） -->',
    '  <path d="M 144 90 L 184 72 L 174 96 Z" fill="#9e6d43" stroke="#3a332c" stroke-width="4.6"/>',
    '  <path d="M 148 106 L 186 102 L 168 120 Z" fill="#9e6d43" stroke="#3a332c" stroke-width="4.6"/>',
    '  <path d="M 144 122 L 174 138 L 150 140 Z" fill="#9e6d43" stroke="#3a332c" stroke-width="4.6"/>',
    '  <!-- 鳥の足 -->',
    '  <path d="M 116 140 L 112 166" fill="none" stroke="#3a332c" stroke-width="7"/>',
    '  <path d="M 132 142 L 136 166" fill="none" stroke="#3a332c" stroke-width="7"/>',
    '  <path d="M 104 168 L 112 166 L 120 168 M 128 168 L 136 166 L 144 168" fill="none" stroke="#3a332c" stroke-width="4.2"/>',
    '  <!-- 鳥のからだ -->',
    '  <path d="M 96 64 C 122 58 152 80 154 110 C 156 134 136 148 116 146 C 98 144 90 122 90 100 Z" fill="#d4ab82" stroke="#3a332c" stroke-width="4.8"/>',
    '  <path d="M 104 112 C 112 130 130 138 144 128 C 140 142 116 148 102 132 Z" fill="#fff6e8"/>',
    '  <!-- 翼 -->',
    '  <path d="M 110 86 C 126 80 144 92 148 110 C 136 122 116 120 106 106 Z" fill="#9e6d43" stroke="#3a332c" stroke-width="4.4"/>',
    '  <path d="M 118 94 C 128 94 136 100 140 108 M 114 102 C 122 102 130 106 134 112" fill="none" stroke="#d4ab82" stroke-width="3.2"/>',
    '  <!-- 頭 -->',
    '  <path d="M 92 42 C 98 36 108 36 114 44" fill="none" stroke="#3a332c" stroke-width="4.4"/>',
    '  <circle cx="104" cy="54" r="17" fill="#d4ab82" stroke="#3a332c" stroke-width="4.8"/>',
    '  <path d="M 88 52 L 68 59 L 88 66 Z" fill="#e8b84b" stroke="#3a332c" stroke-width="4.2"/>',
    '  <circle cx="99" cy="51" r="3.6" fill="#3a332c"/>',
    '  <circle cx="100.4" cy="49.6" r="1.2" fill="#fff6e8"/>',
    '  <path d="M 102 64 C 108 68 112 70 116 70" fill="none" stroke="#3a332c" stroke-width="3.2"/>',
    '  <!-- きらめき -->',
    '  ' + sparkle(72, 54, 4.4),
    '  ' + sparkle(164, 46, 3.8),
    '</g>'
  ].join('');

  /* =========================================================
     寸 — 指事: 手（手）＋しるし（丶）
     手首の脈をとる所に赤い点を打ち、その長さを一寸と決めた
     ========================================================= */
  var SUN_SVG = [
    '<g stroke-linecap="round" stroke-linejoin="round">',
    '  <!-- そで -->',
    '  <rect x="64" y="152" width="72" height="34" rx="10" fill="#4d7ea8" stroke="#3a332c" stroke-width="4.8"/>',
    '  <path d="M 72 166 L 128 166" fill="none" stroke="#9fc3e0" stroke-width="3.4"/>',
    '  <!-- てのひら -->',
    '  <rect x="68" y="84" width="64" height="68" rx="20" fill="#f4dec2" stroke="#3a332c" stroke-width="4.8"/>',
    '  <path d="M 78 104 C 88 100 112 100 122 104" fill="none" stroke="#d4ab82" stroke-width="3.2"/>',
    '  <!-- 指 -->',
    '  <rect x="70" y="34" width="14" height="56" rx="7" fill="#f4dec2" stroke="#3a332c" stroke-width="4.6"/>',
    '  <rect x="86" y="24" width="14" height="66" rx="7" fill="#f4dec2" stroke="#3a332c" stroke-width="4.6"/>',
    '  <rect x="102" y="30" width="14" height="60" rx="7" fill="#f4dec2" stroke="#3a332c" stroke-width="4.6"/>',
    '  <rect x="118" y="40" width="14" height="52" rx="7" fill="#f4dec2" stroke="#3a332c" stroke-width="4.6"/>',
    '  <!-- おやゆび -->',
    '  <rect x="46" y="96" width="14" height="40" rx="7" fill="#f4dec2" stroke="#3a332c" stroke-width="4.6" transform="rotate(-30 53 116)"/>',
    '  <!-- 脈をとるしるし（丶） -->',
    '  <circle cx="100" cy="144" r="8" fill="#e36846" stroke="#3a332c" stroke-width="4.2"/>',
    '  <circle cx="97.6" cy="141.4" r="2.2" fill="#fad0d0"/>',
    '  <path d="M 134 132 C 144 140 144 156 134 164" fill="none" stroke="#e36846" stroke-width="3.6"/>',
    '  <path d="M 142 136 C 149 143 149 153 142 160" fill="none" stroke="#e36846" stroke-width="2.8"/>',
    '  <!-- きらめき -->',
    '  ' + sparkle(38, 54, 4.4),
    '  ' + sparkle(162, 98, 4.0),
    '</g>'
  ].join('');

  /* =========================================================
     盛 — 形声: 皿（器）＋成（音）
     皿に山のように食べ物を盛り、奥に戈（成）を立てる
     ========================================================= */
  var SEI_SVG = [
    '<g stroke-linecap="round" stroke-linejoin="round">',
    '  <!-- 戈（成の音） -->',
    '  <path d="M 158 22 L 132 124" fill="none" stroke="#3a332c" stroke-width="13"/>',
    '  <path d="M 158 22 L 132 124" fill="none" stroke="#9e6d43" stroke-width="6.4"/>',
    '  <path d="M 152 24 C 170 30 182 44 180 62 C 170 52 158 46 146 46 Z" fill="#cbd4db" stroke="#3a332c" stroke-width="4.6"/>',
    '  <path d="M 156 34 C 166 38 172 46 174 54" fill="none" stroke="#fff6e8" stroke-width="3"/>',
    '  <path d="M 132 80 L 168 70 L 166 86 L 136 96 Z" fill="#cbd4db" stroke="#3a332c" stroke-width="4.4"/>',
    '  <path d="M 148 32 C 142 40 142 50 148 58" fill="none" stroke="#e36846" stroke-width="4"/>',
    '  <!-- 山もりごはん -->',
    '  <path d="M 54 120 C 54 92 74 68 100 64 C 126 68 146 92 146 120 Z" fill="#fae39e" stroke="#3a332c" stroke-width="5"/>',
    '  <path d="M 70 108 C 74 96 82 88 90 84 M 100 78 C 108 82 116 90 120 98 M 88 112 C 96 108 104 108 112 112" fill="none" stroke="#e8b84b" stroke-width="3.6"/>',
    '  <path d="M 100 66 C 104 60 108 58 112 60" fill="none" stroke="#fff6e8" stroke-width="3.4"/>',
    '  <!-- 湯気 -->',
    '  <path d="M 80 54 C 74 48 74 42 80 36" fill="none" stroke="#8e9aa3" stroke-width="3.2"/>',
    '  <path d="M 100 48 C 94 42 94 36 100 30" fill="none" stroke="#8e9aa3" stroke-width="3.2"/>',
    '  <path d="M 120 54 C 114 48 114 42 120 36" fill="none" stroke="#8e9aa3" stroke-width="3.2"/>',
    '  <!-- 皿 -->',
    '  <rect x="34" y="118" width="132" height="16" rx="8" fill="#e36846" stroke="#3a332c" stroke-width="4.8"/>',
    '  <path d="M 42 134 C 44 162 60 178 100 178 C 140 178 156 162 158 134 Z" fill="#fff6e8" stroke="#3a332c" stroke-width="5"/>',
    '  <path d="M 58 146 C 70 158 130 158 142 146" fill="none" stroke="#4d7ea8" stroke-width="3.6"/>',
    '  <path d="M 70 160 C 82 168 118 168 130 160" fill="none" stroke="#9fc3e0" stroke-width="3.2"/>',
    '  <rect x="50" y="174" width="22" height="14" rx="5" fill="#e36846" stroke="#3a332c" stroke-width="4.4"/>',
    '  <rect x="128" y="174" width="22" height="14" rx="5" fill="#e36846" stroke="#3a332c" stroke-width="4.4"/>',
    '  <!-- きらめき -->',
    '  ' + sparkle(34, 54, 4.4),
    '  ' + sparkle(178, 142, 4.0),
    '</g>'
  ].join('');

  /* =========================================================
     聖 — 会意: 耳＋口＋王（壬）
     耳でよく聞き、口で正しく伝え、王のようにすぐれた人
     ========================================================= */
  var SEI2_SVG = [
    '<g stroke-linecap="round" stroke-linejoin="round">',
    '  <!-- 耳 -->',
    '  <path d="M 74 112 C 46 116 28 96 28 72 C 28 44 48 26 72 26 C 94 26 102 44 98 62 C 96 74 84 80 80 92 C 78 102 84 110 74 112 Z" fill="#f4dec2" stroke="#3a332c" stroke-width="5"/>',
    '  <path d="M 62 86 C 52 76 56 54 72 46 C 84 40 92 48 90 60" fill="none" stroke="#3a332c" stroke-width="3.6"/>',
    '  <path d="M 70 98 C 68 104 72 108 76 106" fill="none" stroke="#d4ab82" stroke-width="3.2"/>',
    '  <path d="M 60 64 C 68 60 78 60 86 66" fill="none" stroke="#d4ab82" stroke-width="3.2"/>',
    '  <!-- 口 -->',
    '  <path d="M 112 42 C 126 36 150 38 158 50 C 162 62 152 86 134 92 C 118 96 108 84 108 68 C 108 56 108 48 112 42 Z" fill="#e88c8c" stroke="#3a332c" stroke-width="4.8"/>',
    '  <path d="M 120 56 C 128 50 144 52 148 60 C 150 72 142 82 132 82 C 122 82 116 72 120 56 Z" fill="#c45c5c" stroke="#3a332c" stroke-width="3.6"/>',
    '  <path d="M 124 76 C 130 72 138 72 144 76 C 140 82 128 84 124 76 Z" fill="#f8b195"/>',
    '  <path d="M 100 50 C 104 56 104 64 100 70" fill="none" stroke="#3a332c" stroke-width="3"/>',
    '  <path d="M 94 56 C 96 60 96 64 94 68" fill="none" stroke="#3a332c" stroke-width="2.6"/>',
    '  <!-- 王のようにすぐれた人 -->',
    '  <circle cx="100" cy="124" r="15" fill="#f4dec2" stroke="#3a332c" stroke-width="4.8"/>',
    '  <path d="M 85 118 C 88 108 96 104 104 104 C 112 106 116 112 116 118 C 108 114 96 114 88 120 Z" fill="#5a4636" stroke="#3a332c" stroke-width="3.4"/>',
    '  <path d="M 84 112 L 88 100 L 95 108 L 100 98 L 105 108 L 112 100 L 116 112 Z" fill="#e8b84b" stroke="#3a332c" stroke-width="4"/>',
    '  <circle cx="94" cy="126" r="2.4" fill="#3a332c"/>',
    '  <circle cx="106" cy="126" r="2.4" fill="#3a332c"/>',
    '  <path d="M 94 133 C 98 136 102 136 106 133" fill="none" stroke="#3a332c" stroke-width="3"/>',
    '  <path d="M 78 144 C 92 136 108 136 122 144 L 132 178 L 68 178 Z" fill="#4d7ea8" stroke="#3a332c" stroke-width="4.8"/>',
    '  <path d="M 88 142 L 100 156 L 112 142" fill="none" stroke="#fff6e8" stroke-width="4.6"/>',
    '  <rect x="72" y="158" width="56" height="10" rx="5" fill="#e8b84b" stroke="#3a332c" stroke-width="4"/>',
    '  <path d="M 78 144 C 64 152 60 162 62 172" fill="none" stroke="#3a332c" stroke-width="12"/>',
    '  <path d="M 78 144 C 64 152 60 162 62 172" fill="none" stroke="#4d7ea8" stroke-width="6"/>',
    '  <path d="M 122 144 C 136 152 140 162 138 172" fill="none" stroke="#3a332c" stroke-width="12"/>',
    '  <path d="M 122 144 C 136 152 140 162 138 172" fill="none" stroke="#4d7ea8" stroke-width="6"/>',
    '  <rect x="56" y="176" width="88" height="9" rx="4.5" fill="#9e6d43" stroke="#3a332c" stroke-width="4"/>',
    '  <!-- きらめき -->',
    '  ' + sparkle(176, 62, 4.0),
    '  ' + sparkle(30, 140, 4.0),
    '</g>'
  ].join('');

  /* =========================================================
     誠 — 形声: 言（ことば）＋成（音）
     左に口とことばの旗、右に戈（成）を立てる
     ========================================================= */
  var SEI3_SVG = [
    '<g stroke-linecap="round" stroke-linejoin="round">',
    '  <!-- ことばの旗（言） -->',
    '  <rect x="30" y="44" width="32" height="80" rx="6" fill="#fff6e8" stroke="#3a332c" stroke-width="4.6"/>',
    '  <rect x="26" y="34" width="40" height="12" rx="6" fill="#e8b84b" stroke="#3a332c" stroke-width="4.2"/>',
    '  <path d="M 37 60 L 55 60 M 37 74 L 55 74 M 37 88 L 55 88" fill="none" stroke="#3a332c" stroke-width="3.4"/>',
    '  <!-- 口 -->',
    '  <path d="M 20 130 C 20 114 44 110 54 120 C 64 112 74 118 74 132 C 74 152 60 166 46 164 C 30 162 20 150 20 130 Z" fill="#e88c8c" stroke="#3a332c" stroke-width="4.8"/>',
    '  <ellipse cx="46" cy="138" rx="12" ry="9" fill="#c45c5c" stroke="#3a332c" stroke-width="3.4"/>',
    '  <path d="M 40 144 C 44 140 50 140 54 144 C 50 149 44 149 40 144 Z" fill="#f8b195"/>',
    '  <path d="M 74 116 C 80 122 80 130 76 136" fill="none" stroke="#3a332c" stroke-width="3"/>',
    '  <!-- 戈（成の音） -->',
    '  <path d="M 156 24 L 116 174" fill="none" stroke="#3a332c" stroke-width="13"/>',
    '  <path d="M 156 24 L 116 174" fill="none" stroke="#9e6d43" stroke-width="6.4"/>',
    '  <circle cx="156" cy="24" r="6" fill="#e8b84b" stroke="#3a332c" stroke-width="4"/>',
    '  <path d="M 152 26 C 172 30 184 46 182 66 C 172 54 160 46 146 44 Z" fill="#cbd4db" stroke="#3a332c" stroke-width="4.8"/>',
    '  <path d="M 156 36 C 166 40 172 48 174 56" fill="none" stroke="#fff6e8" stroke-width="3"/>',
    '  <path d="M 132 82 L 176 68 L 174 86 L 138 98 Z" fill="#cbd4db" stroke="#3a332c" stroke-width="4.6"/>',
    '  <path d="M 104 112 L 132 108" fill="none" stroke="#3a332c" stroke-width="11"/>',
    '  <path d="M 104 112 L 132 108" fill="none" stroke="#9e6d43" stroke-width="5.4"/>',
    '  <path d="M 104 132 C 118 122 134 128 134 144 C 134 158 120 166 110 158 C 102 152 100 140 104 132 Z" fill="#e36846" stroke="#3a332c" stroke-width="4.6"/>',
    '  <!-- きらめき -->',
    '  ' + sparkle(86, 54, 4.2),
    '  ' + sparkle(86, 166, 3.8),
    '  ' + sparkle(30, 96, 3.8),
    '</g>'
  ].join('');

  /* =========================================================
     舌 — 会意: 口（くち）＋舌
     大きく開いた口から、先のとがった舌を上へ出す
     ========================================================= */
  var ZETSU_SVG = [
    '<g stroke-linecap="round" stroke-linejoin="round">',
    '  <!-- 口 -->',
    '  <path d="M 44 134 C 44 120 62 120 72 128 L 128 128 C 138 120 156 120 156 134 C 156 162 134 184 100 184 C 66 184 44 162 44 134 Z" fill="#e88c8c" stroke="#3a332c" stroke-width="5"/>',
    '  <path d="M 60 142 C 74 134 126 134 140 142 C 142 160 126 172 100 172 C 74 172 58 160 60 142 Z" fill="#c45c5c" stroke="#3a332c" stroke-width="3.8"/>',
    '  <path d="M 72 166 C 86 158 114 158 128 166 C 120 176 80 176 72 166 Z" fill="#f8b195"/>',
    '  <!-- 舌 -->',
    '  <path d="M 84 146 C 82 108 80 72 86 46 C 88 34 96 28 100 40 C 104 28 112 34 114 46 C 120 72 118 108 116 146 Z" fill="#e88c8c" stroke="#3a332c" stroke-width="5"/>',
    '  <path d="M 100 44 L 100 78" fill="none" stroke="#c45c5c" stroke-width="3.4"/>',
    '  <path d="M 92 60 C 92 84 92 104 92 124" fill="none" stroke="#fad0d0" stroke-width="3.2"/>',
    '  <path d="M 108 68 C 108 88 108 104 108 118" fill="none" stroke="#fad0d0" stroke-width="2.6"/>',
    '  <!-- きらめき -->',
    '  ' + sparkle(52, 74, 4.2),
    '  ' + sparkle(148, 68, 4.2),
    '  ' + sparkle(160, 108, 3.2),
    '</g>'
  ].join('');

  /* =========================================================
     宣 — 形声: 宀（屋根）＋亘（音）
     屋根の下に、渦をまいて広がるうずまき（亘）を描く
     ========================================================= */
  var SEN_SVG = [
    '<g stroke-linecap="round" stroke-linejoin="round">',
    '  <!-- 屋根（宀） -->',
    '  <path d="M 100 26 C 104 26 108 28 112 32 L 168 76 C 176 84 172 100 160 102 L 142 102 L 100 68 L 58 102 L 40 102 C 28 100 24 84 32 76 L 88 32 C 92 28 96 26 100 26 Z" fill="#9e6d43" stroke="#3a332c" stroke-width="5"/>',
    '  <path d="M 98 46 L 46 86 M 102 46 L 154 86" fill="none" stroke="#d4ab82" stroke-width="3.4"/>',
    '  <path d="M 100 30 L 100 62" fill="none" stroke="#6b4527" stroke-width="4"/>',
    '  <circle cx="100" cy="28" r="7" fill="#e8b84b" stroke="#3a332c" stroke-width="4"/>',
    '  <!-- うずまき（亘） -->',
    '  <circle cx="100" cy="136" r="42" fill="#fff6e8" stroke="#3a332c" stroke-width="5"/>',
    '  <path d="M 100 136 C 100 126 112 124 116 132 C 122 144 110 156 98 152 C 82 146 80 124 94 114 C 112 102 132 116 130 138 C 128 162 104 176 82 166 C 66 158 60 142 64 126" fill="none" stroke="#4d7ea8" stroke-width="5"/>',
    '  <circle cx="100" cy="136" r="7" fill="#e8b84b" stroke="#3a332c" stroke-width="4"/>',
    '  <!-- 風のカール -->',
    '  <path d="M 30 126 C 22 134 24 146 34 150" fill="none" stroke="#3a332c" stroke-width="3.4"/>',
    '  <path d="M 170 142 C 178 150 176 160 166 164" fill="none" stroke="#3a332c" stroke-width="3.4"/>',
    '  <!-- きらめき -->',
    '  ' + sparkle(40, 56, 4.2),
    '  ' + sparkle(162, 170, 3.8),
    '</g>'
  ].join('');

  /* =========================================================
     専 — 形声: 寸（手）＋叀（音）
     手の平の上で、糸巻きの車（叀）をくるくる回す
     ========================================================= */
  var SEN2_SVG = [
    '<g stroke-linecap="round" stroke-linejoin="round">',
    '  <!-- 糸巻きの車（叀） -->',
    '  <path d="M 100 36 L 100 20" fill="none" stroke="#3a332c" stroke-width="10"/>',
    '  <path d="M 82 28 C 76 20 80 14 88 18 C 90 22 88 26 84 28 Z" fill="#e36846" stroke="#3a332c" stroke-width="4"/>',
    '  <path d="M 118 28 C 124 20 120 14 112 18 C 110 22 112 26 116 28 Z" fill="#e36846" stroke="#3a332c" stroke-width="4"/>',
    '  <circle cx="100" cy="62" r="34" fill="#fae39e" stroke="#3a332c" stroke-width="5"/>',
    '  <circle cx="100" cy="62" r="21" fill="none" stroke="#e8b84b" stroke-width="4.2"/>',
    '  <path d="M 100 32 L 100 42 M 100 82 L 100 92 M 70 62 L 80 62 M 120 62 L 130 62" fill="none" stroke="#3a332c" stroke-width="4"/>',
    '  <circle cx="100" cy="62" r="10" fill="#9e6d43" stroke="#3a332c" stroke-width="4.4"/>',
    '  <path d="M 68 64 C 72 88 128 88 132 58" fill="none" stroke="#e36846" stroke-width="3.6"/>',
    '  <path d="M 132 58 C 136 52 142 52 146 56" fill="none" stroke="#e36846" stroke-width="3.2"/>',
    '  <!-- 支える手（寸） -->',
    '  <rect x="50" y="160" width="100" height="26" rx="10" fill="#4d7ea8" stroke="#3a332c" stroke-width="4.8"/>',
    '  <path d="M 60 172 L 140 172" fill="none" stroke="#9fc3e0" stroke-width="3.4"/>',
    '  <path d="M 64 164 L 64 140 C 64 126 136 126 136 140 L 136 164 Z" fill="#f4dec2" stroke="#3a332c" stroke-width="4.8"/>',
    '  <rect x="66" y="104" width="14" height="46" rx="7" fill="#f4dec2" stroke="#3a332c" stroke-width="4.4"/>',
    '  <rect x="84" y="98" width="14" height="52" rx="7" fill="#f4dec2" stroke="#3a332c" stroke-width="4.4"/>',
    '  <rect x="102" y="98" width="14" height="52" rx="7" fill="#f4dec2" stroke="#3a332c" stroke-width="4.4"/>',
    '  <rect x="120" y="104" width="14" height="46" rx="7" fill="#f4dec2" stroke="#3a332c" stroke-width="4.4"/>',
    '  <rect x="134" y="130" width="13" height="34" rx="6.5" fill="#f4dec2" stroke="#3a332c" stroke-width="4.4" transform="rotate(28 140 147)"/>',
    '  <circle cx="100" cy="174" r="6" fill="#e36846" stroke="#3a332c" stroke-width="4"/>',
    '  <!-- きらめき -->',
    '  ' + sparkle(40, 46, 4.2),
    '  ' + sparkle(162, 104, 4.0),
    '</g>'
  ].join('');

  /* =========================================================
     泉 — 象形: 土の中からわき出る水
     岩の洞（泉の口）から水がふき出し、三すじに流れ落ちる
     ========================================================= */
  var SEN3_SVG = [
    '<g stroke-linecap="round" stroke-linejoin="round">',
    '  <!-- 岩のアーチ -->',
    '  <path d="M 34 106 C 28 74 48 46 78 34 C 88 30 112 30 122 34 C 152 46 172 74 166 106 Z" fill="#8e9aa3" stroke="#3a332c" stroke-width="5"/>',
    '  <path d="M 46 88 C 54 62 74 46 94 40 M 154 88 C 148 66 132 50 114 42" fill="none" stroke="#cbd4db" stroke-width="3.4"/>',
    '  <path d="M 62 54 L 70 44 M 142 60 L 134 48" fill="none" stroke="#3a332c" stroke-width="3"/>',
    '  <!-- 泉の口 -->',
    '  <path d="M 62 106 C 62 82 78 66 100 66 C 122 66 138 82 138 106 Z" fill="#5a4636" stroke="#3a332c" stroke-width="4.8"/>',
    '  <ellipse cx="100" cy="100" rx="27" ry="12" fill="#9fc3e0" stroke="#3a332c" stroke-width="4.4"/>',
    '  <!-- 流れ落ちる水 -->',
    '  <path d="M 86 106 C 78 128 94 148 84 172" fill="none" stroke="#3a332c" stroke-width="16"/>',
    '  <path d="M 86 106 C 78 128 94 148 84 172" fill="none" stroke="#9fc3e0" stroke-width="8.4"/>',
    '  <path d="M 100 110 C 94 132 108 152 100 178" fill="none" stroke="#3a332c" stroke-width="16"/>',
    '  <path d="M 100 110 C 94 132 108 152 100 178" fill="none" stroke="#9fc3e0" stroke-width="8.4"/>',
    '  <path d="M 116 106 C 124 128 108 150 118 172" fill="none" stroke="#3a332c" stroke-width="16"/>',
    '  <path d="M 116 106 C 124 128 108 150 118 172" fill="none" stroke="#9fc3e0" stroke-width="8.4"/>',
    '  <path d="M 84 118 C 82 134 88 148 84 160 M 100 124 C 98 140 102 154 100 166 M 118 118 C 118 134 114 148 118 160" fill="none" stroke="#fff6e8" stroke-width="2.8"/>',
    '  <!-- わき出るしぶき -->',
    '  <circle cx="58" cy="122" r="5" fill="#9fc3e0" stroke="#3a332c" stroke-width="3.2"/>',
    '  <circle cx="144" cy="128" r="5" fill="#9fc3e0" stroke="#3a332c" stroke-width="3.2"/>',
    '  <circle cx="64" cy="146" r="4" fill="#bce2f2" stroke="#3a332c" stroke-width="3"/>',
    '  <!-- 下の池 -->',
    '  <ellipse cx="100" cy="180" rx="58" ry="11" fill="#9fc3e0" stroke="#3a332c" stroke-width="4.8"/>',
    '  <path d="M 72 178 C 86 174 114 174 128 178" fill="none" stroke="#bce2f2" stroke-width="3.2"/>',
    '  <!-- きらめき -->',
    '  ' + sparkle(42, 46, 4.2),
    '  ' + sparkle(160, 54, 4.0),
    '</g>'
  ].join('');

  /* =========================================================
     染 — 会意: 氵（水）＋木（色をとる木）＋九（くり返す）
     左に水、右に染める木、下の染め桶で何度も布をひたす
     ========================================================= */
  var SEN5_SVG = [
    '<g stroke-linecap="round" stroke-linejoin="round">',
    '  <!-- 水（氵） -->',
    '  <path d="M 30 42 C 24 50 24 58 30 66 C 36 58 36 50 30 42 Z" fill="#4d7ea8" stroke="#3a332c" stroke-width="4"/>',
    '  <path d="M 22 78 C 16 86 16 94 22 102 C 28 94 28 86 22 78 Z" fill="#4d7ea8" stroke="#3a332c" stroke-width="4"/>',
    '  <path d="M 42 70 C 36 78 36 86 42 94 C 48 86 48 78 42 70 Z" fill="#9fc3e0" stroke="#3a332c" stroke-width="4"/>',
    '  <path d="M 36 104 C 32 118 34 132 32 146" fill="none" stroke="#3a332c" stroke-width="14"/>',
    '  <path d="M 36 104 C 32 118 34 132 32 146" fill="none" stroke="#9fc3e0" stroke-width="7.2"/>',
    '  <path d="M 16 158 C 16 146 36 140 46 146 C 56 138 78 142 78 154 C 90 158 92 172 78 180 L 30 180 C 16 178 12 166 16 158 Z" fill="#9fc3e0" stroke="#3a332c" stroke-width="4.8"/>',
    '  <path d="M 34 162 C 44 158 62 158 70 164" fill="none" stroke="#fff6e8" stroke-width="3.2"/>',
    '  <!-- 木（色をとり出す木） -->',
    '  <path d="M 114 176 C 112 146 110 118 114 94 L 128 96 C 130 120 126 148 128 176 Z" fill="#9e6d43" stroke="#3a332c" stroke-width="4.8"/>',
    '  <path d="M 120 112 C 106 100 94 90 86 76" fill="none" stroke="#3a332c" stroke-width="12"/>',
    '  <path d="M 120 112 C 106 100 94 90 86 76" fill="none" stroke="#9e6d43" stroke-width="6"/>',
    '  <path d="M 122 108 C 136 98 146 88 152 78" fill="none" stroke="#3a332c" stroke-width="12"/>',
    '  <path d="M 122 108 C 136 98 146 88 152 78" fill="none" stroke="#9e6d43" stroke-width="6"/>',
    '  <path d="M 104 174 C 112 168 130 168 136 174" fill="none" stroke="#9e6d43" stroke-width="5"/>',
    '  <circle cx="86" cy="64" r="19" fill="#68a365" stroke="#3a332c" stroke-width="4.8"/>',
    '  <circle cx="114" cy="46" r="21" fill="#68a365" stroke="#3a332c" stroke-width="4.8"/>',
    '  <circle cx="142" cy="64" r="17" fill="#b5dcb0" stroke="#3a332c" stroke-width="4.8"/>',
    '  <path d="M 78 58 C 84 52 92 50 98 52 M 106 40 C 114 34 124 34 130 38" fill="none" stroke="#b5dcb0" stroke-width="3.2"/>',
    '  <circle cx="96" cy="66" r="6" fill="#e88c8c" stroke="#3a332c" stroke-width="3.4"/>',
    '  <circle cx="120" cy="52" r="6" fill="#e88c8c" stroke="#3a332c" stroke-width="3.4"/>',
    '  <circle cx="138" cy="68" r="5" fill="#c45c5c" stroke="#3a332c" stroke-width="3.2"/>',
    '  <!-- 染料のしずく -->',
    '  <path d="M 136 112 C 132 120 132 126 136 132 C 140 126 140 120 136 112 Z" fill="#e88c8c" stroke="#3a332c" stroke-width="3.4"/>',
    '  <path d="M 150 120 C 147 126 147 132 150 136 C 153 132 153 126 150 120 Z" fill="#c45c5c" stroke="#3a332c" stroke-width="3"/>',
    '  <!-- 染め桶 -->',
    '  <path d="M 126 146 L 182 146 L 176 178 C 174 184 136 184 132 178 Z" fill="#9e6d43" stroke="#3a332c" stroke-width="4.8"/>',
    '  <ellipse cx="154" cy="146" rx="26" ry="8" fill="#e88c8c" stroke="#3a332c" stroke-width="4.2"/>',
    '  <path d="M 132 158 L 176 158" fill="none" stroke="#6b4527" stroke-width="3.2"/>',
    '  <!-- くり返しひたす布（九） -->',
    '  <path d="M 134 148 C 124 130 130 110 146 102 C 160 96 172 106 170 122" fill="none" stroke="#3a332c" stroke-width="13"/>',
    '  <path d="M 134 148 C 124 130 130 110 146 102 C 160 96 172 106 170 122" fill="none" stroke="#fff6e8" stroke-width="7"/>',
    '  <path d="M 166 116 C 168 118 170 122 170 126" fill="none" stroke="#e88c8c" stroke-width="5"/>',
    '  <path d="M 118 140 C 112 152 114 166 126 176" fill="none" stroke="#3a332c" stroke-width="3.2"/>',
    '  <path d="M 118 140 L 112 144 M 118 140 L 124 146" fill="none" stroke="#3a332c" stroke-width="3.2"/>',
    '  <!-- きらめき -->',
    '  ' + sparkle(56, 34, 4.0),
    '  ' + sparkle(160, 100, 3.8),
    '</g>'
  ].join('');

  /* =========================================================
     銭 — 形声: 金（金属）＋戔（音）
     左に穴あきの古銭をつるした束、右に二本の戈（戔）
     ========================================================= */
  var SEN6_SVG = [
    '<g stroke-linecap="round" stroke-linejoin="round">',
    '  <!-- 銭のひも -->',
    '  <path d="M 44 30 L 44 164" fill="none" stroke="#3a332c" stroke-width="4.6"/>',
    '  <path d="M 24 24 C 32 14 44 18 44 28 C 44 18 56 14 64 24 C 56 30 48 30 44 34 C 40 30 32 30 24 24 Z" fill="#c45c5c" stroke="#3a332c" stroke-width="4"/>',
    '  <!-- 古銭（金） -->',
    '  <circle cx="44" cy="58" r="23" fill="#e8b84b" stroke="#3a332c" stroke-width="4.8"/>',
    '  <rect x="38" y="52" width="12" height="12" rx="2" fill="#fdfaf3" stroke="#3a332c" stroke-width="3.4"/>',
    '  <path d="M 28 50 C 32 42 42 38 50 40" fill="none" stroke="#fae39e" stroke-width="3.2"/>',
    '  <circle cx="44" cy="98" r="23" fill="#e8b84b" stroke="#3a332c" stroke-width="4.8"/>',
    '  <rect x="38" y="92" width="12" height="12" rx="2" fill="#fdfaf3" stroke="#3a332c" stroke-width="3.4"/>',
    '  <path d="M 28 90 C 32 82 42 78 50 80" fill="none" stroke="#fae39e" stroke-width="3.2"/>',
    '  <circle cx="44" cy="138" r="23" fill="#e8b84b" stroke="#3a332c" stroke-width="4.8"/>',
    '  <rect x="38" y="132" width="12" height="12" rx="2" fill="#fdfaf3" stroke="#3a332c" stroke-width="3.4"/>',
    '  <path d="M 28 130 C 32 122 42 118 50 120" fill="none" stroke="#fae39e" stroke-width="3.2"/>',
    '  <path d="M 24 174 C 30 160 58 160 64 174 Z" fill="#b58524" stroke="#3a332c" stroke-width="4.4"/>',
    '  <path d="M 34 168 L 54 168" fill="none" stroke="#fae39e" stroke-width="3"/>',
    '  <!-- 戈（上の戔） -->',
    '  <path d="M 160 24 L 134 94" fill="none" stroke="#3a332c" stroke-width="12"/>',
    '  <path d="M 160 24 L 134 94" fill="none" stroke="#9e6d43" stroke-width="5.8"/>',
    '  <path d="M 154 26 C 172 32 182 48 180 66 C 170 54 158 46 146 44 Z" fill="#cbd4db" stroke="#3a332c" stroke-width="4.6"/>',
    '  <path d="M 132 70 L 168 58 L 166 76 L 138 86 Z" fill="#cbd4db" stroke="#3a332c" stroke-width="4.4"/>',
    '  <path d="M 154 32 C 148 40 148 48 154 56" fill="none" stroke="#e36846" stroke-width="3.8"/>',
    '  <!-- 戈（下の戔） -->',
    '  <path d="M 166 104 L 140 176" fill="none" stroke="#3a332c" stroke-width="12"/>',
    '  <path d="M 166 104 L 140 176" fill="none" stroke="#9e6d43" stroke-width="5.8"/>',
    '  <path d="M 160 106 C 178 112 186 126 184 142 C 174 132 162 124 152 122 Z" fill="#cbd4db" stroke="#3a332c" stroke-width="4.6"/>',
    '  <path d="M 138 148 L 174 136 L 172 154 L 144 164 Z" fill="#cbd4db" stroke="#3a332c" stroke-width="4.4"/>',
    '  <path d="M 160 112 C 154 120 154 128 160 136" fill="none" stroke="#e36846" stroke-width="3.8"/>',
    '  <!-- きらめき -->',
    '  ' + sparkle(84, 44, 4.0),
    '  ' + sparkle(84, 162, 3.8),
    '</g>'
  ].join('');

  /* =========================================================
     善 — 会意: 羊（神にささげるよい羊）＋言＋言
     上にやさしい羊の顔、下に二つの口がよいことばを重ねる
     ========================================================= */
  var ZEN_SVG = [
    '<g stroke-linecap="round" stroke-linejoin="round">',
    '  <!-- 羊の角 -->',
    '  <path d="M 66 56 C 46 52 38 38 46 28 C 56 20 70 28 70 40" fill="none" stroke="#3a332c" stroke-width="12"/>',
    '  <path d="M 66 56 C 46 52 38 38 46 28 C 56 20 70 28 70 40" fill="none" stroke="#d4ab82" stroke-width="6"/>',
    '  <path d="M 134 56 C 154 52 162 38 154 28 C 144 20 130 28 130 40" fill="none" stroke="#3a332c" stroke-width="12"/>',
    '  <path d="M 134 56 C 154 52 162 38 154 28 C 144 20 130 28 130 40" fill="none" stroke="#d4ab82" stroke-width="6"/>',
    '  <!-- 羊の毛 -->',
    '  <path d="M 72 52 C 60 44 64 26 80 28 C 82 14 100 10 108 22 C 122 16 136 28 130 42 C 140 50 132 64 120 62 Z" fill="#fff6e8" stroke="#3a332c" stroke-width="4.8"/>',
    '  <!-- 羊の顔 -->',
    '  <path d="M 66 64 C 78 54 122 54 134 64 C 130 58 122 54 112 52 L 88 52 C 78 54 70 58 66 64 Z" fill="#d4ab82" stroke="#3a332c" stroke-width="4.2"/>',
    '  <path d="M 80 62 C 80 50 120 50 120 62 C 124 82 112 100 100 100 C 88 100 76 82 80 62 Z" fill="#f4dec2" stroke="#3a332c" stroke-width="4.8"/>',
    '  <circle cx="90" cy="72" r="2.8" fill="#3a332c"/>',
    '  <circle cx="110" cy="72" r="2.8" fill="#3a332c"/>',
    '  <path d="M 100 78 L 100 86 M 94 88 C 97 91 103 91 106 88" fill="none" stroke="#3a332c" stroke-width="3.4"/>',
    '  <!-- 二つの口（言を重ねる） -->',
    '  <path d="M 40 132 C 40 120 54 118 62 124 C 70 118 84 120 84 132 C 84 150 74 164 62 164 C 50 164 40 150 40 132 Z" fill="#e88c8c" stroke="#3a332c" stroke-width="4.8"/>',
    '  <ellipse cx="62" cy="142" rx="12" ry="9" fill="#c45c5c" stroke="#3a332c" stroke-width="3.6"/>',
    '  <path d="M 56 148 C 60 145 64 145 68 148 C 64 153 60 153 56 148 Z" fill="#f8b195"/>',
    '  <path d="M 116 132 C 116 120 130 118 138 124 C 146 118 160 120 160 132 C 160 150 150 164 138 164 C 126 164 116 150 116 132 Z" fill="#e88c8c" stroke="#3a332c" stroke-width="4.8"/>',
    '  <ellipse cx="138" cy="142" rx="12" ry="9" fill="#c45c5c" stroke="#3a332c" stroke-width="3.6"/>',
    '  <path d="M 132 148 C 136 145 140 145 144 148 C 140 153 136 153 132 148 Z" fill="#f8b195"/>',
    '  <path d="M 100 108 L 100 122" fill="none" stroke="#e8b84b" stroke-width="4.4"/>',
    '  <path d="M 62 108 C 62 114 62 116 62 120 M 138 108 C 138 114 138 116 138 120" fill="none" stroke="#3a332c" stroke-width="3"/>',
    '  <!-- きらめき -->',
    '  ' + sparkle(30, 58, 4.2),
    '  ' + sparkle(170, 58, 4.2),
    '  ' + sparkle(100, 130, 3.2),
    '</g>'
  ].join('');

  /* =========================================================
     奏 — 会意: 両手（廾）で物（屮）を高くささげる
     下の左右から両手を上げ、中央の供え物を高々と差し出す
     ========================================================= */
  var SOU_SVG = [
    '<g stroke-linecap="round" stroke-linejoin="round">',
    '  <!-- 左の手 -->',
    '  <g>',
    '    <rect x="16" y="158" width="52" height="26" rx="10" fill="#4d7ea8" stroke="#3a332c" stroke-width="4.8"/>',
    '    <path d="M 24 170 L 60 170" fill="none" stroke="#9fc3e0" stroke-width="3.2"/>',
    '    <path d="M 26 160 C 18 144 28 128 44 126 C 60 124 74 134 74 150 C 74 162 62 170 46 170 C 34 170 28 166 26 160 Z" fill="#f4dec2" stroke="#3a332c" stroke-width="4.8"/>',
    '    <rect x="60" y="102" width="12" height="34" rx="6" fill="#f4dec2" stroke="#3a332c" stroke-width="4.4" transform="rotate(28 66 119)"/>',
    '    <rect x="48" y="94" width="12" height="36" rx="6" fill="#f4dec2" stroke="#3a332c" stroke-width="4.4" transform="rotate(14 54 112)"/>',
    '    <rect x="36" y="92" width="12" height="36" rx="6" fill="#f4dec2" stroke="#3a332c" stroke-width="4.4" transform="rotate(2 42 110)"/>',
    '    <rect x="24" y="98" width="12" height="34" rx="6" fill="#f4dec2" stroke="#3a332c" stroke-width="4.4" transform="rotate(-12 30 115)"/>',
    '    <rect x="68" y="132" width="12" height="28" rx="6" fill="#f4dec2" stroke="#3a332c" stroke-width="4.4" transform="rotate(58 74 146)"/>',
    '  </g>',
    '  <!-- 右の手 -->',
    '  <g transform="translate(200 0) scale(-1 1)">',
    '    <rect x="16" y="158" width="52" height="26" rx="10" fill="#4d7ea8" stroke="#3a332c" stroke-width="4.8"/>',
    '    <path d="M 24 170 L 60 170" fill="none" stroke="#9fc3e0" stroke-width="3.2"/>',
    '    <path d="M 26 160 C 18 144 28 128 44 126 C 60 124 74 134 74 150 C 74 162 62 170 46 170 C 34 170 28 166 26 160 Z" fill="#f4dec2" stroke="#3a332c" stroke-width="4.8"/>',
    '    <rect x="60" y="102" width="12" height="34" rx="6" fill="#f4dec2" stroke="#3a332c" stroke-width="4.4" transform="rotate(28 66 119)"/>',
    '    <rect x="48" y="94" width="12" height="36" rx="6" fill="#f4dec2" stroke="#3a332c" stroke-width="4.4" transform="rotate(14 54 112)"/>',
    '    <rect x="36" y="92" width="12" height="36" rx="6" fill="#f4dec2" stroke="#3a332c" stroke-width="4.4" transform="rotate(2 42 110)"/>',
    '    <rect x="24" y="98" width="12" height="34" rx="6" fill="#f4dec2" stroke="#3a332c" stroke-width="4.4" transform="rotate(-12 30 115)"/>',
    '    <rect x="68" y="132" width="12" height="28" rx="6" fill="#f4dec2" stroke="#3a332c" stroke-width="4.4" transform="rotate(58 74 146)"/>',
    '  </g>',
    '  <!-- 供え物（屮） -->',
    '  <path d="M 100 86 L 100 34" fill="none" stroke="#3a332c" stroke-width="10"/>',
    '  <path d="M 100 86 L 100 34" fill="none" stroke="#68a365" stroke-width="4.8"/>',
    '  <path d="M 100 56 C 88 54 76 46 70 34 C 84 34 96 42 100 52 Z" fill="#68a365" stroke="#3a332c" stroke-width="4.4"/>',
    '  <path d="M 100 50 C 112 48 124 40 130 28 C 116 28 104 36 100 46 Z" fill="#b5dcb0" stroke="#3a332c" stroke-width="4.4"/>',
    '  <path d="M 100 30 C 94 22 96 14 104 12 C 110 18 108 26 102 30 Z" fill="#68a365" stroke="#3a332c" stroke-width="4.2"/>',
    '  <!-- 供え物の台とおにぎり -->',
    '  <path d="M 82 122 C 82 104 90 88 100 84 C 110 88 118 104 118 122 Z" fill="#fff6e8" stroke="#3a332c" stroke-width="4.6"/>',
    '  <path d="M 92 104 L 98 100 M 108 104 L 102 100 M 100 112 L 100 104" fill="none" stroke="#e8b84b" stroke-width="3"/>',
    '  <rect x="66" y="120" width="68" height="12" rx="6" fill="#e36846" stroke="#3a332c" stroke-width="4.4"/>',
    '  <!-- 音楽のしるし -->',
    '  <circle cx="62" cy="66" r="6" fill="#e8b84b" stroke="#3a332c" stroke-width="3.4"/>',
    '  <path d="M 68 66 L 68 46 L 78 42" fill="none" stroke="#3a332c" stroke-width="3.4"/>',
    '  <circle cx="138" cy="54" r="6" fill="#e8b84b" stroke="#3a332c" stroke-width="3.4"/>',
    '  <path d="M 144 54 L 144 34 L 154 30" fill="none" stroke="#3a332c" stroke-width="3.4"/>',
    '  <!-- きらめき -->',
    '  ' + sparkle(100, 18, 3.8),
    '  ' + sparkle(178, 150, 4.0),
    '</g>'
  ].join('');

  /* =========================================================
     創 — 形声: 刀（刀）＋倉（音）
     左に屋根つきの倉（くら）、右に大きな包丁（刀）
     ========================================================= */
  var SOU3_SVG = [
    '<g stroke-linecap="round" stroke-linejoin="round">',
    '  <!-- 倉の屋根 -->',
    '  <path d="M 18 76 L 64 26 L 110 76 Z" fill="#9e6d43" stroke="#3a332c" stroke-width="5"/>',
    '  <path d="M 34 68 L 62 38 M 94 68 L 66 38" fill="none" stroke="#d4ab82" stroke-width="3.2"/>',
    '  <circle cx="64" cy="26" r="6" fill="#e8b84b" stroke="#3a332c" stroke-width="4"/>',
    '  <!-- 倉の壁 -->',
    '  <rect x="28" y="76" width="72" height="94" rx="6" fill="#fff6e8" stroke="#3a332c" stroke-width="4.8"/>',
    '  <path d="M 34 82 L 34 164 M 94 82 L 94 164" fill="none" stroke="#9e6d43" stroke-width="6"/>',
    '  <path d="M 34 100 L 94 100" fill="none" stroke="#9e6d43" stroke-width="5"/>',
    '  <!-- まどの口 -->',
    '  <circle cx="64" cy="116" r="15" fill="#4d7ea8" stroke="#3a332c" stroke-width="4.6"/>',
    '  <path d="M 49 116 L 79 116 M 64 101 L 64 131" fill="none" stroke="#fff6e8" stroke-width="3"/>',
    '  <!-- 米ぶくろ -->',
    '  <path d="M 40 144 C 34 144 32 158 38 166 L 58 166 C 64 158 60 144 54 144 C 52 140 44 140 40 144 Z" fill="#fae39e" stroke="#3a332c" stroke-width="4.2"/>',
    '  <path d="M 46 152 L 50 152 M 44 158 L 52 158" fill="none" stroke="#e8b84b" stroke-width="2.8"/>',
    '  <path d="M 74 140 C 68 140 66 154 72 162 L 92 162 C 98 154 94 140 88 140 C 86 136 78 136 74 140 Z" fill="#fae39e" stroke="#3a332c" stroke-width="4.2"/>',
    '  <path d="M 80 148 L 84 148 M 78 154 L 86 154" fill="none" stroke="#e8b84b" stroke-width="2.8"/>',
    '  <rect x="22" y="166" width="84" height="9" rx="4.5" fill="#9e6d43" stroke="#3a332c" stroke-width="4.2"/>',
    '  <!-- 包丁（刀） -->',
    '  <rect x="138" y="26" width="18" height="42" rx="8" fill="#9e6d43" stroke="#3a332c" stroke-width="4.8"/>',
    '  <path d="M 140 44 L 154 44" fill="none" stroke="#e8b84b" stroke-width="4"/>',
    '  <path d="M 134 64 C 164 66 182 96 178 128 C 174 152 158 170 136 182 L 120 166 C 136 148 142 116 128 88 Z" fill="#cbd4db" stroke="#3a332c" stroke-width="5"/>',
    '  <path d="M 138 82 C 156 92 166 114 162 138 C 158 156 148 168 138 174" fill="none" stroke="#fff6e8" stroke-width="3.4"/>',
    '  <circle cx="146" cy="74" r="4" fill="#8e9aa3" stroke="#3a332c" stroke-width="3"/>',
    '  <!-- きらめき -->',
    '  ' + sparkle(26, 44, 4.2),
    '  ' + sparkle(168, 160, 3.8),
    '</g>'
  ].join('');

  /* =========================================================
     装 — 形声: 衣（衣服）＋壮（音）
     上左に木の台（爿）、上右に強い人（士）、下に衣（ころも）
     ========================================================= */
  var SOU4_SVG = [
    '<g stroke-linecap="round" stroke-linejoin="round">',
    '  <!-- 爿（木の台） -->',
    '  <rect x="30" y="16" width="20" height="70" rx="6" fill="#9e6d43" stroke="#3a332c" stroke-width="4.8"/>',
    '  <path d="M 40 24 L 40 78" fill="none" stroke="#6b4527" stroke-width="3.2"/>',
    '  <rect x="50" y="28" width="28" height="12" rx="5" fill="#9e6d43" stroke="#3a332c" stroke-width="4.4"/>',
    '  <rect x="50" y="56" width="28" height="12" rx="5" fill="#9e6d43" stroke="#3a332c" stroke-width="4.4"/>',
    '  <!-- 士（強い人） -->',
    '  <circle cx="130" cy="26" r="12" fill="#f4dec2" stroke="#3a332c" stroke-width="4.6"/>',
    '  <path d="M 120 22 C 122 12 138 12 140 22 C 134 18 126 18 120 22 Z" fill="#5a4636" stroke="#3a332c" stroke-width="3.2"/>',
    '  <path d="M 126 16 L 130 8 L 134 16" fill="none" stroke="#3a332c" stroke-width="3.4"/>',
    '  <circle cx="126" cy="27" r="2" fill="#3a332c"/>',
    '  <circle cx="134" cy="27" r="2" fill="#3a332c"/>',
    '  <path d="M 126 32 C 128 34 132 34 134 32" fill="none" stroke="#3a332c" stroke-width="2.6"/>',
    '  <path d="M 112 42 C 122 36 138 36 148 42 L 158 86 L 102 86 Z" fill="#4d7ea8" stroke="#3a332c" stroke-width="4.8"/>',
    '  <path d="M 122 42 L 130 54 L 138 42" fill="none" stroke="#fff6e8" stroke-width="4"/>',
    '  <rect x="106" y="72" width="48" height="10" rx="5" fill="#e8b84b" stroke="#3a332c" stroke-width="4"/>',
    '  <rect x="94" y="54" width="12" height="32" rx="6" fill="#f4dec2" stroke="#3a332c" stroke-width="4.2" transform="rotate(-32 100 70)"/>',
    '  <rect x="154" y="54" width="12" height="32" rx="6" fill="#f4dec2" stroke="#3a332c" stroke-width="4.2" transform="rotate(32 160 70)"/>',
    '  <!-- 衣（ころも） -->',
    '  <path d="M 100 96 L 62 108 C 54 132 48 152 46 168 L 68 172 L 70 184 L 130 184 L 132 172 L 154 168 C 152 152 146 132 138 108 Z" fill="#4d7ea8" stroke="#3a332c" stroke-width="5"/>',
    '  <path d="M 100 98 L 82 122 L 100 142 L 118 122 Z" fill="#fff6e8" stroke="#3a332c" stroke-width="4.4"/>',
    '  <path d="M 100 98 L 100 138" fill="none" stroke="#3a332c" stroke-width="3.2"/>',
    '  <rect x="60" y="142" width="80" height="14" rx="7" fill="#e8b84b" stroke="#3a332c" stroke-width="4.4"/>',
    '  <path d="M 54 126 C 64 120 76 118 84 120 M 146 126 C 136 120 124 118 116 120" fill="none" stroke="#9fc3e0" stroke-width="3.2"/>',
    '  <path d="M 76 162 C 84 166 92 168 100 168 M 124 162 C 116 166 108 168 100 168" fill="none" stroke="#9fc3e0" stroke-width="3"/>',
    '  <!-- きらめき -->',
    '  ' + sparkle(176, 34, 4.0),
    '  ' + sparkle(26, 116, 3.8),
    '</g>'
  ].join('');

  /* =========================================================
     層 — 形声: 尸（からだ）＋曽（音）
     上にしりもちをつく人（尸）、下に重ねた層（曽）
     ========================================================= */
  var SOU5_SVG = [
    '<g stroke-linecap="round" stroke-linejoin="round">',
    '  <!-- しりもちをつく人（尸） -->',
    '  <path d="M 34 74 C 34 44 58 22 92 20 C 124 18 156 34 164 62 L 152 76 C 140 54 118 42 94 42 C 70 44 54 58 52 78 Z" fill="#4d7ea8" stroke="#3a332c" stroke-width="5"/>',
    '  <path d="M 52 66 C 58 44 78 32 100 30" fill="none" stroke="#9fc3e0" stroke-width="3.4"/>',
    '  <circle cx="58" cy="56" r="15" fill="#f4dec2" stroke="#3a332c" stroke-width="4.8"/>',
    '  <path d="M 44 52 C 44 38 72 36 74 50 C 66 46 56 48 52 58 Z" fill="#3a332c"/>',
    '  <circle cx="54" cy="58" r="2.2" fill="#3a332c"/>',
    '  <circle cx="64" cy="58" r="2.2" fill="#3a332c"/>',
    '  <path d="M 56 64 C 58 66 60 66 62 64" fill="none" stroke="#3a332c" stroke-width="2.8"/>',
    '  <path d="M 64 68 C 56 80 58 92 68 100" fill="none" stroke="#3a332c" stroke-width="12"/>',
    '  <path d="M 64 68 C 56 80 58 92 68 100" fill="none" stroke="#4d7ea8" stroke-width="6"/>',
    '  <circle cx="70" cy="104" r="6" fill="#f4dec2" stroke="#3a332c" stroke-width="3.8"/>',
    '  <path d="M 142 60 C 154 70 158 86 150 98" fill="none" stroke="#3a332c" stroke-width="12"/>',
    '  <path d="M 142 60 C 154 70 158 86 150 98" fill="none" stroke="#4d7ea8" stroke-width="6"/>',
    '  <path d="M 144 100 L 160 104 L 156 112 L 140 108 Z" fill="#f4dec2" stroke="#3a332c" stroke-width="3.8"/>',
    '  <!-- 重ねた層（曽） -->',
    '  <rect x="62" y="102" width="76" height="24" rx="8" fill="#fff6e8" stroke="#3a332c" stroke-width="4.8"/>',
    '  <circle cx="100" cy="114" r="7" fill="#e8b84b" stroke="#3a332c" stroke-width="3.6"/>',
    '  <path d="M 76 114 L 88 114 M 112 114 L 124 114" fill="none" stroke="#3a332c" stroke-width="3.2"/>',
    '  <rect x="52" y="130" width="96" height="24" rx="8" fill="#fae39e" stroke="#3a332c" stroke-width="4.8"/>',
    '  <path d="M 64 142 C 68 136 76 136 78 142 C 72 144 66 144 64 142 Z M 136 142 C 132 136 124 136 122 142 C 128 144 134 144 136 142 Z" fill="#e8b84b" stroke="#3a332c" stroke-width="3"/>',
    '  <path d="M 84 142 L 116 142" fill="none" stroke="#e8b84b" stroke-width="3.2"/>',
    '  <rect x="42" y="158" width="116" height="24" rx="8" fill="#fff6e8" stroke="#3a332c" stroke-width="4.8"/>',
    '  <path d="M 58 170 L 142 170" fill="none" stroke="#9e6d43" stroke-width="4"/>',
    '  <!-- きらめき -->',
    '  ' + sparkle(28, 34, 4.0),
    '  ' + sparkle(170, 138, 3.8),
    '</g>'
  ].join('');

  /* =========================================================
     操 — 形声: 扌（手）＋喿（音）
     左に手、右に木の上で三羽の小鳥がさえずる（喿）
     ========================================================= */
  var SOU6_SVG = [
    '<g stroke-linecap="round" stroke-linejoin="round">',
    '  <!-- 手（扌） -->',
    handLeft(0),
    '  <path d="M 64 100 C 72 110 72 122 64 132" fill="none" stroke="#3a332c" stroke-width="3.4"/>',
    '  <path d="M 72 104 C 78 112 78 122 72 130" fill="none" stroke="#3a332c" stroke-width="3"/>',
    '  <!-- 木 -->',
    '  <path d="M 116 178 C 116 150 114 122 118 98 L 134 98 C 138 122 136 150 136 178 Z" fill="#9e6d43" stroke="#3a332c" stroke-width="4.8"/>',
    '  <path d="M 118 120 C 104 110 94 100 88 88" fill="none" stroke="#3a332c" stroke-width="12"/>',
    '  <path d="M 118 120 C 104 110 94 100 88 88" fill="none" stroke="#9e6d43" stroke-width="5.8"/>',
    '  <path d="M 134 120 C 148 110 158 100 164 88" fill="none" stroke="#3a332c" stroke-width="12"/>',
    '  <path d="M 134 120 C 148 110 158 100 164 88" fill="none" stroke="#9e6d43" stroke-width="5.8"/>',
    '  <path d="M 106 174 C 114 168 130 168 138 174" fill="none" stroke="#9e6d43" stroke-width="5"/>',
    '  <path d="M 82 84 C 72 78 70 66 80 62 C 90 60 94 70 88 78 Z" fill="#68a365" stroke="#3a332c" stroke-width="4.2"/>',
    '  <path d="M 168 84 C 178 78 180 66 170 62 C 160 60 156 70 162 78 Z" fill="#68a365" stroke="#3a332c" stroke-width="4.2"/>',
    '  <!-- 三羽の小鳥（品） -->',
    '  <g>',
    '    <circle cx="122" cy="40" r="17" fill="#fae39e" stroke="#3a332c" stroke-width="4.8"/>',
    '    <path d="M 108 34 C 114 26 130 26 136 34" fill="none" stroke="#e8b84b" stroke-width="4"/>',
    '    <path d="M 136 36 L 150 40 L 137 47 Z" fill="#e36846" stroke="#3a332c" stroke-width="3.6"/>',
    '    <circle cx="124" cy="36" r="3" fill="#3a332c"/>',
    '    <circle cx="125.2" cy="34.8" r="1" fill="#fff6e8"/>',
    '    <path d="M 110 48 C 116 54 128 54 134 48" fill="none" stroke="#9e6d43" stroke-width="3.4"/>',
    '    <path d="M 150 28 C 156 32 158 38 156 44" fill="none" stroke="#3a332c" stroke-width="2.8"/>',
    '    <path d="M 156 26 C 164 30 166 36 164 44" fill="none" stroke="#3a332c" stroke-width="2.4"/>',
    '  </g>',
    '  <g>',
    '    <circle cx="90" cy="74" r="15" fill="#fae39e" stroke="#3a332c" stroke-width="4.6"/>',
    '    <path d="M 78 68 C 84 62 96 62 102 68" fill="none" stroke="#e8b84b" stroke-width="3.6"/>',
    '    <path d="M 102 70 L 114 73 L 103 80 Z" fill="#e36846" stroke="#3a332c" stroke-width="3.4"/>',
    '    <circle cx="92" cy="70" r="2.8" fill="#3a332c"/>',
    '    <path d="M 78 82 C 84 86 94 86 100 82" fill="none" stroke="#9e6d43" stroke-width="3.2"/>',
    '  </g>',
    '  <g>',
    '    <circle cx="156" cy="74" r="15" fill="#fae39e" stroke="#3a332c" stroke-width="4.6"/>',
    '    <path d="M 144 68 C 150 62 162 62 168 68" fill="none" stroke="#e8b84b" stroke-width="3.6"/>',
    '    <path d="M 156 70 L 144 73 L 155 80 Z" fill="#e36846" stroke="#3a332c" stroke-width="3.4"/>',
    '    <circle cx="162" cy="70" r="2.8" fill="#3a332c"/>',
    '    <path d="M 146 82 C 152 86 162 86 168 82" fill="none" stroke="#9e6d43" stroke-width="3.2"/>',
    '    <path d="M 120 74 C 128 72 134 72 140 74" fill="none" stroke="#c45c5c" stroke-width="3"/>',
    '  </g>',
    '  <!-- きらめき -->',
    '  ' + sparkle(66, 56, 4.0),
    '  ' + sparkle(176, 34, 3.8),
    '</g>'
  ].join('');

  /* =========================================================
     蔵 — 形声: 艹（草）＋臧（音）
     上の草むらの下に、宝箱（臣）と戈（臧）を隠す
     ========================================================= */
  var ZOU_SVG = [
    '<g stroke-linecap="round" stroke-linejoin="round">',
    '  <!-- 草（艹） -->',
    '  <path d="M 54 64 C 50 46 54 30 62 20 C 66 34 68 48 66 64 Z" fill="#68a365" stroke="#3a332c" stroke-width="4.4"/>',
    '  <path d="M 70 64 C 72 44 82 30 94 24 C 92 40 84 54 76 64 Z" fill="#b5dcb0" stroke="#3a332c" stroke-width="4.4"/>',
    '  <path d="M 146 64 C 150 46 146 30 138 20 C 134 34 132 48 134 64 Z" fill="#68a365" stroke="#3a332c" stroke-width="4.4"/>',
    '  <path d="M 130 64 C 128 44 118 30 106 24 C 108 40 116 54 124 64 Z" fill="#b5dcb0" stroke="#3a332c" stroke-width="4.4"/>',
    '  <path d="M 66 56 C 66 68 74 76 82 80 M 134 56 C 134 68 126 76 118 80" fill="none" stroke="#3a332c" stroke-width="4"/>',
    '  <!-- 宝箱（臣） -->',
    '  <rect x="30" y="86" width="46" height="88" rx="10" fill="#9e6d43" stroke="#3a332c" stroke-width="4.8"/>',
    '  <rect x="30" y="100" width="46" height="10" rx="4" fill="#e8b84b" stroke="#3a332c" stroke-width="3.6"/>',
    '  <rect x="30" y="152" width="46" height="10" rx="4" fill="#e8b84b" stroke="#3a332c" stroke-width="3.6"/>',
    '  <ellipse cx="53" cy="130" rx="15" ry="9" fill="#5a4636" stroke="#3a332c" stroke-width="3.6"/>',
    '  <circle cx="53" cy="130" r="4" fill="#e8b84b" stroke="#3a332c" stroke-width="2.8"/>',
    '  <path d="M 40 114 C 46 110 56 110 62 114 M 40 160 C 46 156 56 156 62 160" fill="none" stroke="#d4ab82" stroke-width="3"/>',
    '  <!-- 木の板（爿） -->',
    '  <rect x="82" y="84" width="14" height="92" rx="6" fill="#9e6d43" stroke="#3a332c" stroke-width="4.6"/>',
    '  <rect x="94" y="100" width="18" height="10" rx="4" fill="#9e6d43" stroke="#3a332c" stroke-width="4.2"/>',
    '  <rect x="94" y="132" width="18" height="10" rx="4" fill="#9e6d43" stroke="#3a332c" stroke-width="4.2"/>',
    '  <!-- 戈（臧） -->',
    '  <path d="M 164 76 L 130 178" fill="none" stroke="#3a332c" stroke-width="12"/>',
    '  <path d="M 164 76 L 130 178" fill="none" stroke="#9e6d43" stroke-width="5.8"/>',
    '  <path d="M 158 78 C 176 84 184 98 182 116 C 172 106 160 98 148 96 Z" fill="#cbd4db" stroke="#3a332c" stroke-width="4.6"/>',
    '  <path d="M 132 128 L 168 116 L 166 134 L 138 144 Z" fill="#cbd4db" stroke="#3a332c" stroke-width="4.4"/>',
    '  <path d="M 158 86 C 151 94 151 104 158 112" fill="none" stroke="#e36846" stroke-width="3.8"/>',
    '  <rect x="26" y="172" width="98" height="9" rx="4.5" fill="#9e6d43" stroke="#3a332c" stroke-width="4.2"/>',
    '  <!-- きらめき -->',
    '  ' + sparkle(32, 44, 4.0),
    '  ' + sparkle(172, 158, 3.8),
    '</g>'
  ].join('');

  /* =========================================================
     臓 — 形声: 月（にくづき）＋蔵（音）
     左に体の臓物（肉）、右に草むらの下の蔵（宝箱と戈）
     ========================================================= */
  var ZOU2_SVG = [
    '<g stroke-linecap="round" stroke-linejoin="round">',
    '  <!-- 臓物（月＝肉） -->',
    '  <path d="M 34 36 C 26 26 40 18 48 26" fill="none" stroke="#3a332c" stroke-width="12"/>',
    '  <path d="M 34 36 C 26 26 40 18 48 26" fill="none" stroke="#e88c8c" stroke-width="6"/>',
    '  <path d="M 28 42 C 44 32 62 40 64 60 C 66 82 58 104 62 128 C 66 150 56 172 40 180 C 26 186 16 174 20 158 C 24 140 32 126 26 106 C 20 86 18 56 28 42 Z" fill="#e88c8c" stroke="#3a332c" stroke-width="5"/>',
    '  <path d="M 34 58 C 40 72 38 90 34 104 M 44 120 C 50 136 46 152 40 166" fill="none" stroke="#c45c5c" stroke-width="3.6"/>',
    '  <path d="M 40 48 C 48 46 54 52 54 60" fill="none" stroke="#fad0d0" stroke-width="3.6"/>',
    '  <path d="M 30 140 C 32 152 30 162 28 170" fill="none" stroke="#fad0d0" stroke-width="3"/>',
    '  <!-- 草（艹） -->',
    '  <path d="M 94 48 C 92 34 96 22 102 14 C 106 26 106 38 104 48 Z" fill="#68a365" stroke="#3a332c" stroke-width="4.2"/>',
    '  <path d="M 106 48 C 108 32 116 20 126 16 C 124 30 118 40 112 48 Z" fill="#b5dcb0" stroke="#3a332c" stroke-width="4.2"/>',
    '  <path d="M 146 48 C 148 34 144 22 138 14 C 134 26 134 38 136 48 Z" fill="#68a365" stroke="#3a332c" stroke-width="4.2"/>',
    '  <path d="M 134 48 C 132 32 124 20 114 16 C 116 30 122 40 128 48 Z" fill="#b5dcb0" stroke="#3a332c" stroke-width="4.2"/>',
    '  <!-- 宝箱（臣） -->',
    '  <rect x="84" y="66" width="34" height="76" rx="8" fill="#9e6d43" stroke="#3a332c" stroke-width="4.6"/>',
    '  <rect x="84" y="78" width="34" height="8" rx="3.5" fill="#e8b84b" stroke="#3a332c" stroke-width="3.4"/>',
    '  <rect x="84" y="130" width="34" height="8" rx="3.5" fill="#e8b84b" stroke="#3a332c" stroke-width="3.4"/>',
    '  <ellipse cx="101" cy="102" rx="11" ry="7" fill="#5a4636" stroke="#3a332c" stroke-width="3.4"/>',
    '  <circle cx="101" cy="102" r="3" fill="#e8b84b" stroke="#3a332c" stroke-width="2.4"/>',
    '  <!-- 木の板（爿） -->',
    '  <rect x="122" y="64" width="11" height="84" rx="5" fill="#9e6d43" stroke="#3a332c" stroke-width="4.4"/>',
    '  <rect x="131" y="80" width="14" height="8" rx="3.5" fill="#9e6d43" stroke="#3a332c" stroke-width="4"/>',
    '  <rect x="131" y="108" width="14" height="8" rx="3.5" fill="#9e6d43" stroke="#3a332c" stroke-width="4"/>',
    '  <!-- 戈 -->',
    '  <path d="M 174 56 L 146 174" fill="none" stroke="#3a332c" stroke-width="12"/>',
    '  <path d="M 174 56 L 146 174" fill="none" stroke="#9e6d43" stroke-width="5.8"/>',
    '  <path d="M 168 58 C 184 64 188 80 186 96 C 176 86 166 76 156 74 Z" fill="#cbd4db" stroke="#3a332c" stroke-width="4.6"/>',
    '  <path d="M 146 118 L 176 106 L 174 124 L 152 134 Z" fill="#cbd4db" stroke="#3a332c" stroke-width="4.4"/>',
    '  <path d="M 168 66 C 162 74 162 82 168 90" fill="none" stroke="#e36846" stroke-width="3.6"/>',
    '  <rect x="80" y="168" width="102" height="8" rx="4" fill="#9e6d43" stroke="#3a332c" stroke-width="4"/>',
    '  <!-- きらめき -->',
    '  ' + sparkle(160, 28, 3.8),
    '  ' + sparkle(72, 44, 3.8),
    '</g>'
  ].join('');

  /* =========================================================
     尊 — 会意: 酋（神にささげる器）＋寸（両手）
     両手で神にささげる酒だる（酋）を高くかかげる
     ========================================================= */
  var SON2_SVG = [
    '<g stroke-linecap="round" stroke-linejoin="round">',
    '  <!-- 器の口と取っ手 -->',
    '  <path d="M 50 26 C 34 24 28 36 34 46 C 38 52 46 52 50 46" fill="none" stroke="#3a332c" stroke-width="11"/>',
    '  <path d="M 50 26 C 34 24 28 36 34 46 C 38 52 46 52 50 46" fill="none" stroke="#9e6d43" stroke-width="5.4"/>',
    '  <path d="M 150 26 C 166 24 172 36 166 46 C 162 52 154 52 150 46" fill="none" stroke="#3a332c" stroke-width="11"/>',
    '  <path d="M 150 26 C 166 24 172 36 166 46 C 162 52 154 52 150 46" fill="none" stroke="#9e6d43" stroke-width="5.4"/>',
    '  <rect x="86" y="12" width="28" height="12" rx="6" fill="#9e6d43" stroke="#3a332c" stroke-width="4.2"/>',
    '  <rect x="50" y="22" width="100" height="14" rx="7" fill="#e8b84b" stroke="#3a332c" stroke-width="4.8"/>',
    '  <!-- 器のからだ（酋） -->',
    '  <path d="M 60 36 C 42 58 42 100 58 118 C 70 130 130 130 142 118 C 158 100 158 58 140 36 Z" fill="#9e6d43" stroke="#3a332c" stroke-width="5"/>',
    '  <path d="M 66 48 C 56 62 54 82 58 98" fill="none" stroke="#d4ab82" stroke-width="3.6"/>',
    '  <rect x="54" y="66" width="92" height="14" rx="7" fill="#e8b84b" stroke="#3a332c" stroke-width="4.4"/>',
    '  <path d="M 78 73 L 84 68 L 90 73 L 84 78 Z M 94 73 L 100 68 L 106 73 L 100 78 Z M 110 73 L 116 68 L 122 73 L 116 78 Z" fill="#fff6e8" stroke="#3a332c" stroke-width="2.6"/>',
    '  <rect x="78" y="122" width="44" height="12" rx="6" fill="#e8b84b" stroke="#3a332c" stroke-width="4.2"/>',
    '  <path d="M 74 100 C 84 108 116 108 126 100" fill="none" stroke="#6b4527" stroke-width="3.4"/>',
    '  <!-- 左の手 -->',
    '  <g>',
    '    <rect x="16" y="158" width="46" height="28" rx="10" fill="#4d7ea8" stroke="#3a332c" stroke-width="4.8"/>',
    '    <path d="M 24 171 L 58 171" fill="none" stroke="#9fc3e0" stroke-width="3.2"/>',
    '    <rect x="24" y="118" width="40" height="48" rx="14" fill="#f4dec2" stroke="#3a332c" stroke-width="4.8"/>',
    '    <rect x="25" y="98" width="11" height="34" rx="5.5" fill="#f4dec2" stroke="#3a332c" stroke-width="4.4"/>',
    '    <rect x="37" y="92" width="11" height="40" rx="5.5" fill="#f4dec2" stroke="#3a332c" stroke-width="4.4"/>',
    '    <rect x="49" y="98" width="11" height="34" rx="5.5" fill="#f4dec2" stroke="#3a332c" stroke-width="4.4"/>',
    '    <rect x="58" y="128" width="11" height="28" rx="5.5" fill="#f4dec2" stroke="#3a332c" stroke-width="4.4" transform="rotate(50 63 142)"/>',
    '  </g>',
    '  <!-- 右の手 -->',
    '  <g transform="translate(200 0) scale(-1 1)">',
    '    <rect x="16" y="158" width="46" height="28" rx="10" fill="#4d7ea8" stroke="#3a332c" stroke-width="4.8"/>',
    '    <path d="M 24 171 L 58 171" fill="none" stroke="#9fc3e0" stroke-width="3.2"/>',
    '    <rect x="24" y="118" width="40" height="48" rx="14" fill="#f4dec2" stroke="#3a332c" stroke-width="4.8"/>',
    '    <rect x="25" y="98" width="11" height="34" rx="5.5" fill="#f4dec2" stroke="#3a332c" stroke-width="4.4"/>',
    '    <rect x="37" y="92" width="11" height="40" rx="5.5" fill="#f4dec2" stroke="#3a332c" stroke-width="4.4"/>',
    '    <rect x="49" y="98" width="11" height="34" rx="5.5" fill="#f4dec2" stroke="#3a332c" stroke-width="4.4"/>',
    '    <rect x="58" y="128" width="11" height="28" rx="5.5" fill="#f4dec2" stroke="#3a332c" stroke-width="4.4" transform="rotate(50 63 142)"/>',
    '  </g>',
    '  <!-- きらめき -->',
    '  ' + sparkle(32, 56, 4.0),
    '  ' + sparkle(168, 56, 4.0),
    '</g>'
  ].join('');

  /* =========================================================
     退 — 会意: 辶（歩く道）＋艮（しりぞく足）
     左下に道（辶）、右に後ろへさがる足（艮）と矢印
     ========================================================= */
  var TAI_SVG = [
    '<g stroke-linecap="round" stroke-linejoin="round">',
    '  <!-- 歩く道（辶） -->',
    '  <path d="M 28 106 C 20 134 32 158 62 168 L 146 170 L 146 188 L 54 186 C 18 174 8 138 16 106 Z" fill="#d4ab82" stroke="#3a332c" stroke-width="4.8"/>',
    '  <path d="M 36 124 L 32 136 M 44 148 L 48 160 M 66 168 L 82 170 M 98 172 L 116 174" fill="none" stroke="#fff6e8" stroke-width="3.4"/>',
    '  <!-- さがる足（艮） -->',
    '  <path d="M 150 32 C 160 60 154 86 130 102" fill="none" stroke="#3a332c" stroke-width="22"/>',
    '  <path d="M 150 32 C 160 60 154 86 130 102" fill="none" stroke="#4d7ea8" stroke-width="13"/>',
    '  <path d="M 150 40 C 154 58 152 74 144 86" fill="none" stroke="#9fc3e0" stroke-width="3.2"/>',
    '  <path d="M 132 94 L 146 88 L 150 104 L 136 110 Z" fill="#4d7ea8" stroke="#3a332c" stroke-width="4"/>',
    '  <path d="M 128 94 C 112 90 94 94 82 100 C 72 106 66 114 72 122 C 78 130 92 131 104 128 C 120 124 138 122 146 112 C 152 104 142 96 128 94 Z" fill="#f4dec2" stroke="#3a332c" stroke-width="4.8"/>',
    '  <path d="M 76 106 C 80 108 82 112 82 116 M 74 113 C 78 115 80 119 80 123 M 78 120 C 82 122 84 124 86 127" fill="none" stroke="#d4ab82" stroke-width="3"/>',
    '  <path d="M 118 104 C 126 102 136 104 142 108" fill="none" stroke="#d4ab82" stroke-width="3.2"/>',
    '  <!-- 後ろへさがる矢印 -->',
    '  <path d="M 82 146 C 104 156 132 154 152 142" fill="none" stroke="#e36846" stroke-width="4.4"/>',
    '  <path d="M 152 142 L 140 140 M 152 142 L 146 154" fill="none" stroke="#e36846" stroke-width="4.4"/>',
    '  <path d="M 148 164 C 136 168 120 170 104 168" fill="none" stroke="#e36846" stroke-width="3.6"/>',
    '  <path d="M 104 168 L 114 162 M 104 168 L 114 174" fill="none" stroke="#e36846" stroke-width="3.6"/>',
    '  <!-- 土ぼこり -->',
    '  <circle cx="64" cy="138" r="5" fill="#fff6e8" stroke="#3a332c" stroke-width="3"/>',
    '  <circle cx="166" cy="150" r="4" fill="#fff6e8" stroke="#3a332c" stroke-width="2.8"/>',
    '  <!-- きらめき -->',
    '  ' + sparkle(174, 48, 4.0),
    '  ' + sparkle(28, 74, 3.8),
    '</g>'
  ].join('');

  window.APP17_V2_ITEMS.push(
    /* 推（形声: 扌＋隹） */
    {
      char: '推',
      mode: 'phono',
      components: [
        { glyph: '扌', label: 'てへん（扌）' },
        { glyph: '隹', label: 'スイ（音）' }
      ],
      illustrationSvg: TUI_SVG
    },
    /* 寸（指事: 手＋丶） */
    {
      char: '寸',
      mode: 'pictograph',
      components: [
        { glyph: '手', label: 'て（手）' },
        { glyph: '丶', label: '脈をとるしるし（丶）' }
      ],
      illustrationSvg: SUN_SVG
    },
    /* 盛（形声: 皿＋成） */
    {
      char: '盛',
      mode: 'phono',
      components: [
        { glyph: '皿', label: 'さら（皿）' },
        { glyph: '成', label: 'セイ（音）' }
      ],
      illustrationSvg: SEI_SVG
    },
    /* 聖（会意: 耳＋口＋王） */
    {
      char: '聖',
      mode: 'ideograph',
      components: [
        { glyph: '耳', label: 'よく聞く耳（耳）' },
        { glyph: '口', label: '正しく伝える口（口）' },
        { glyph: '王', label: 'すぐれた人（王）' }
      ],
      illustrationSvg: SEI2_SVG
    },
    /* 誠（形声: 言＋成） */
    {
      char: '誠',
      mode: 'phono',
      components: [
        { glyph: '言', label: 'ごんべん（言）' },
        { glyph: '成', label: 'セイ（音）' }
      ],
      illustrationSvg: SEI3_SVG
    },
    /* 舌（会意: 口＋舌） */
    {
      char: '舌',
      mode: 'ideograph',
      components: [
        { glyph: '口', label: 'くち（口）' },
        { glyph: '舌', label: 'さきのとがった舌（舌）' }
      ],
      illustrationSvg: ZETSU_SVG
    },
    /* 宣（形声: 宀＋亘） */
    {
      char: '宣',
      mode: 'phono',
      components: [
        { glyph: '宀', label: 'うかんむり（宀）' },
        { glyph: '亘', label: 'セン（音）' }
      ],
      illustrationSvg: SEN_SVG
    },
    /* 専（形声: 寸＋叀） */
    {
      char: '専',
      mode: 'phono',
      components: [
        { glyph: '寸', label: 'て（寸）' },
        { glyph: '叀', label: 'セン（音）' }
      ],
      illustrationSvg: '<g data-origin-fit="1" transform="translate(15.2108 -0.6489) scale(0.8405 0.9918)">' + SEN2_SVG + '</g>'},
    /* 泉（象形） */
    {
      char: '泉',
      mode: 'pictograph',
      components: [
        { glyph: '水', label: 'わき出る水（水）' }
      ],
      illustrationSvg: SEN3_SVG
    },
    /* 洗（形声: 氵＋先・部品合成） */
    {
      char: '洗',
      mode: 'phono',
      components: [
        { glyph: '氵', label: 'さんずい（氵）' },
        { glyph: '先', label: 'セン（音）' }
      ],
      illustrationParts: [
        { part: '氵', box: { x: 6, y: 16, w: 48, h: 168 }, preserveAspectRatio: 'none' },
        { part: '先', box: { x: 58, y: 10, w: 132, h: 180 }, preserveAspectRatio: 'none' }
      ]
    },
    /* 染（会意: 氵＋木＋九） */
    {
      char: '染',
      mode: 'ideograph',
      components: [
        { glyph: '氵', label: 'さんずい（氵）' },
        { glyph: '木', label: '色をとり出す木（木）' },
        { glyph: '九', label: 'くり返す九（九）' }
      ],
      illustrationSvg: SEN5_SVG
    },
    /* 銭（形声: 金＋戔） */
    {
      char: '銭',
      mode: 'phono',
      components: [
        { glyph: '金', label: 'かねへん（金）' },
        { glyph: '戔', label: 'セン（音）' }
      ],
      illustrationSvg: SEN6_SVG
    },
    /* 善（会意: 羊＋言＋言） */
    {
      char: '善',
      mode: 'ideograph',
      components: [
        { glyph: '羊', label: '神にささげるよい羊（羊）' },
        { glyph: '言', label: 'よいことば（言）' },
        { glyph: '言', label: 'よいことば（言）' }
      ],
      illustrationSvg: ZEN_SVG
    },
    /* 奏（会意: 廾＋屮） */
    {
      char: '奏',
      mode: 'ideograph',
      components: [
        { glyph: '廾', label: '両手（廾）' },
        { glyph: '屮', label: '高くささげる物（屮）' }
      ],
      illustrationSvg: SOU_SVG
    },
    /* 窓（形声: 穴＋悤・部品合成） */
    {
      char: '窓',
      mode: 'phono',
      components: [
        { glyph: '穴', label: 'あなかんむり（穴）' },
        { glyph: '悤', label: 'ソウ（音）' }
      ],
      illustrationParts: [
        { part: '穴', box: { x: 16, y: 2, w: 168, h: 62 }, preserveAspectRatio: 'none' },
        { part: '厶', box: { x: 68, y: 68, w: 64, h: 52 }, preserveAspectRatio: 'none' },
        { part: '心', box: { x: 36, y: 124, w: 128, h: 68 }, preserveAspectRatio: 'none' }
      ]
    },
    /* 創（形声: 刀＋倉） */
    {
      char: '創',
      mode: 'phono',
      components: [
        { glyph: '刀', label: 'りっとう（刀）' },
        { glyph: '倉', label: 'ソウ（音）' }
      ],
      illustrationSvg: SOU3_SVG
    },
    /* 装（形声: 衣＋壮） */
    {
      char: '装',
      mode: 'phono',
      components: [
        { glyph: '衣', label: 'ころも（衣）' },
        { glyph: '壮', label: 'ソウ（音）' }
      ],
      illustrationSvg: SOU4_SVG
    },
    /* 層（形声: 尸＋曽） */
    {
      char: '層',
      mode: 'phono',
      components: [
        { glyph: '尸', label: 'からだ（尸）' },
        { glyph: '曽', label: 'ソウ（音）' }
      ],
      illustrationSvg: SOU5_SVG
    },
    /* 操（形声: 扌＋喿） */
    {
      char: '操',
      mode: 'phono',
      components: [
        { glyph: '扌', label: 'てへん（扌）' },
        { glyph: '喿', label: 'ソウ（音）' }
      ],
      illustrationSvg: '<g data-origin-fit="1" transform="translate(19.29 -4.3786) scale(0.8544 1.0082)">' + SOU6_SVG + '</g>'},
    /* 蔵（形声: 艹＋臧） */
    {
      char: '蔵',
      mode: 'phono',
      components: [
        { glyph: '艹', label: 'くさかんむり（艹）' },
        { glyph: '臧', label: 'ゾウ（音）' }
      ],
      illustrationSvg: ZOU_SVG
    },
    /* 臓（形声: 月＋蔵） */
    {
      char: '臓',
      mode: 'phono',
      components: [
        { glyph: '月', label: 'にくづき（月）' },
        { glyph: '蔵', label: 'ゾウ（音）' }
      ],
      illustrationSvg: ZOU2_SVG
    },
    /* 存（会意: 才＋子・部品合成） */
    {
      char: '存',
      mode: 'ideograph',
      components: [
        { glyph: '才', label: 'しっかりあるしるし（才）' },
        { glyph: '子', label: '生まれた子（子）' }
      ],
      illustrationParts: [
        { part: '才', box: { x: 26, y: 8, w: 128, h: 82 }, preserveAspectRatio: 'none' },
        { part: '子', box: { x: 48, y: 82, w: 104, h: 112 }, preserveAspectRatio: 'none' }
      ]
    },
    /* 尊（会意: 酋＋寸） */
    {
      char: '尊',
      mode: 'ideograph',
      components: [
        { glyph: '酋', label: '神にささげる器（酋）' },
        { glyph: '寸', label: '両手（寸）' }
      ],
      illustrationSvg: SON2_SVG
    },
    /* 退（会意: 辶＋艮） */
    {
      char: '退',
      mode: 'ideograph',
      components: [
        { glyph: '辶', label: '歩く道（辶）' },
        { glyph: '艮', label: 'しりぞく足（艮）' }
      ],
      illustrationSvg: TAI_SVG
    }
  );
})();
