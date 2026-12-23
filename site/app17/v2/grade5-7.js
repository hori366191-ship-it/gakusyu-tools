/* app17 v2 小5 バッチ 5-7（24字）
 * 収録字: 堂 銅 導 得 毒 独 任 燃 能 破 犯 判 版 比 肥 非 費 備 評 貧 布 婦 武 復
 * 形声: 堂・銅・導・得・独・任・燃・破・犯・判・版・肥・費・備・評・貧・布・婦・復（19字）
 * 会意: 比・武（2字）
 * 象形: 毒・能・非（3字）
 * 各字の最古古文字（甲骨文・金文・小篆・大篆・部品古文字）の姿勢・重心・シルエットに一致させた
 * 図鑑トーンSVG。統一パレット（和紙 / 水 / 葉 / 木・土 / 太陽 / 金 / 肌 / 岩 / 藍 / 桃）＋墨線 #3a332c。
 * 燃・破・評は既存の単体字イラスト（火＋然・石＋皮・言＋平）で部品古文字ボックスどおりに合成（illustrationParts）。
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
     堂 — 金文「堂」: 二つの飾りをのせた屋根（尚）と土の台（土）
     ========================================================= */
  var DOU_HALL_SVG = [
    '<g stroke-linecap="round" stroke-linejoin="round">',
    '  <!-- 尚: 屋根の上の二つの飾り -->',
    '  <path d="M 76 26 C 82 40 78 54 64 62" fill="none" stroke="#3a332c" stroke-width="12"/>',
    '  <path d="M 76 26 C 82 40 78 54 64 62" fill="none" stroke="#f4dec2" stroke-width="6"/>',
    '  <path d="M 130 26 C 128 40 134 54 148 60" fill="none" stroke="#3a332c" stroke-width="12"/>',
    '  <path d="M 130 26 C 128 40 134 54 148 60" fill="none" stroke="#f4dec2" stroke-width="6"/>',
    '  <!-- 尚: 大きな屋根（冖） -->',
    '  <path d="M 42 100 C 46 82 62 70 86 68 L 116 68 C 140 70 156 82 160 100 C 164 124 168 146 172 164 C 162 170 150 170 142 164 C 140 140 136 118 130 104 C 114 100 88 100 72 104 C 66 118 62 140 60 164 C 52 170 40 170 30 164 C 34 146 38 124 42 100 Z" fill="#c9915a" stroke="#3a332c" stroke-width="4.8"/>',
    '  <path d="M 68 86 C 86 80 114 80 132 86" fill="none" stroke="#6b4527" stroke-width="4.4"/>',
    '  <!-- 尚: 中の口（窓） -->',
    '  <rect x="80" y="106" width="42" height="34" rx="10" fill="#fae39e" stroke="#3a332c" stroke-width="4.4"/>',
    '  <path d="M 90 123 L 112 123" fill="none" stroke="#b58524" stroke-width="4"/>',
    '  <!-- 土: 土の台 -->',
    '  <path d="M 34 170 C 34 160 58 152 100 152 C 142 152 166 160 166 170 C 166 180 142 186 100 186 C 58 186 34 180 34 170 Z" fill="#d4ab82" stroke="#3a332c" stroke-width="4.8"/>',
    '  <path d="M 60 162 L 140 162" fill="none" stroke="#f4dec2" stroke-width="4.4"/>',
    '  <path d="M 100 144 L 100 172" fill="none" stroke="#3a332c" stroke-width="5"/>',
    '  ' + sparkle(30, 112, 5),
    '  ' + sparkle(172, 108, 4.6),
    '</g>'
  ].join('');

  /* =========================================================
     銅 — 小篆「銅」: 左に金のインゴット（金）、右に丸い囲いと口（同）
     ========================================================= */
  var DOU_COPPER_SVG = [
    '<g stroke-linecap="round" stroke-linejoin="round">',
    '  <!-- 金: 金のインゴット -->',
    '  <path d="M 60 28 L 96 86 L 24 86 Z" fill="#f0c766" stroke="#3a332c" stroke-width="4.8"/>',
    '  <path d="M 60 44 L 78 74 L 42 74 Z" fill="#fae39e" stroke="#3a332c" stroke-width="3.6"/>',
    '  <circle cx="30" cy="100" r="13" fill="#e8b84b" stroke="#3a332c" stroke-width="4.4"/>',
    '  <circle cx="28" cy="124" r="12" fill="#e8b84b" stroke="#3a332c" stroke-width="4.4"/>',
    '  <rect x="42" y="90" width="58" height="14" rx="7" fill="#e8b84b" stroke="#3a332c" stroke-width="4.4"/>',
    '  <rect x="38" y="108" width="66" height="14" rx="7" fill="#f0c766" stroke="#3a332c" stroke-width="4.4"/>',
    '  <rect x="44" y="126" width="54" height="14" rx="7" fill="#e8b84b" stroke="#3a332c" stroke-width="4.4"/>',
    '  <!-- 同: 丸い囲いと口 -->',
    '  <path d="M 114 180 L 114 66 C 114 50 128 40 148 40 C 168 40 182 50 182 66 L 182 180 C 182 186 174 188 166 184 L 148 176 L 130 184 C 120 188 114 186 114 180 Z" fill="#c9915a" stroke="#3a332c" stroke-width="4.8"/>',
    '  <path d="M 128 72 C 128 62 136 56 148 56 C 160 56 168 62 168 72 L 168 160 L 148 168 L 128 160 Z" fill="#fff6e8" stroke="#3a332c" stroke-width="4.2"/>',
    '  <rect x="136" y="96" width="24" height="26" rx="8" fill="#e88c8c" stroke="#3a332c" stroke-width="4.2"/>',
    '  ' + sparkle(22, 60, 5),
    '  ' + sparkle(178, 150, 4.4),
    '</g>'
  ].join('');

  /* =========================================================
     導 — 小篆「導」: 左に道しるべの頭（道＝辶＋首）、右に手ではかる寸
     ========================================================= */
  var DOU_GUIDE_SVG = [
    '<g stroke-linecap="round" stroke-linejoin="round">',
    '  <!-- 道: 首（あたま） -->',
    '  <path d="M 62 44 C 64 30 76 22 84 20 C 92 22 104 30 106 44" fill="none" stroke="#3a332c" stroke-width="7"/>',
    '  <circle cx="84" cy="62" r="28" fill="#f4dec2" stroke="#3a332c" stroke-width="4.8"/>',
    '  <path d="M 58 50 C 66 34 102 32 112 50 C 104 44 94 42 86 44 C 76 42 66 44 58 50 Z" fill="#5a4636" stroke="#3a332c" stroke-width="4.2"/>',
    '  <path d="M 84 32 C 82 40 82 48 84 54" fill="none" stroke="#3a332c" stroke-width="3.6"/>',
    '  <path d="M 70 62 C 78 56 90 56 98 62 C 90 68 78 68 70 62 Z" fill="#fdfaf3" stroke="#3a332c" stroke-width="3.6"/>',
    '  <circle cx="84" cy="62" r="4" fill="#3a332c"/>',
    '  <path d="M 70 80 C 78 86 90 86 98 80" fill="none" stroke="#9e6d43" stroke-width="4"/>',
    '  <!-- 辶: 曲がり道 -->',
    '  <path d="M 16 170 C 42 168 58 152 62 130 C 66 108 78 96 96 90" fill="none" stroke="#3a332c" stroke-width="15"/>',
    '  <path d="M 16 170 C 42 168 58 152 62 130 C 66 108 78 96 96 90" fill="none" stroke="#f4dec2" stroke-width="8"/>',
    '  <path d="M 26 164 C 46 160 60 146 64 128 C 68 110 78 98 94 92" fill="none" stroke="#d4ab82" stroke-width="3.2"/>',
    '  <path d="M 32 156 C 30 150 32 144 38 142 M 40 140 C 38 134 40 128 46 126" fill="none" stroke="#6b4527" stroke-width="4"/>',
    '  <!-- 寸: 手ではかる -->',
    '  <rect x="132" y="94" width="48" height="54" rx="16" fill="#d4ab82" stroke="#3a332c" stroke-width="4.8"/>',
    '  <rect x="134" y="70" width="12" height="32" rx="6" fill="#d4ab82" stroke="#3a332c" stroke-width="4.2"/>',
    '  <rect x="150" y="62" width="12" height="40" rx="6" fill="#d4ab82" stroke="#3a332c" stroke-width="4.2"/>',
    '  <rect x="166" y="70" width="12" height="32" rx="6" fill="#d4ab82" stroke="#3a332c" stroke-width="4.2"/>',
    '  <rect x="138" y="146" width="36" height="16" rx="8" fill="#5fa8cc" stroke="#3a332c" stroke-width="4.4"/>',
    '  <path d="M 156 150 L 156 166" fill="none" stroke="#e36846" stroke-width="4"/>',
    '  ' + sparkle(126, 44, 4.6),
    '  ' + sparkle(178, 176, 4.2),
    '</g>'
  ].join('');

  /* =========================================================
     得 — 甲骨文「得」: 左に歩く三本の足あと（彳）、右に目と手（㝵）
     ========================================================= */
  /* =========================================================
     得 — 甲骨文「得」: 左に細い道すじ（足あと）、右に貝を掴む手
     ========================================================= */
  /* =========================================================
     得 — 甲骨文「得」: 左に細い道すじ（足あと）、右に貝を掴む手
     ========================================================= */
  var TOKU_GAIN_SVG = [
    '<g stroke-linecap="round" stroke-linejoin="round">',
    '  <!-- 左: 細い道すじをたどる足あと -->',
    '  <ellipse cx="77" cy="40" rx="5.4" ry="15" fill="#f4dec2" stroke="#3a332c" stroke-width="4.2" transform="rotate(6 77 40)"/>',
    '  <ellipse cx="64" cy="80" rx="8.4" ry="17" fill="#f4dec2" stroke="#3a332c" stroke-width="4.2" transform="rotate(-14 64 80)"/>',
    '  <ellipse cx="74" cy="122" rx="5.6" ry="21" fill="#f4dec2" stroke="#3a332c" stroke-width="4.2" transform="rotate(4 74 122)"/>',
    '  <circle cx="74" cy="31" r="2.6" fill="#3a332c"/>',
    '  <circle cx="70" cy="70" r="3" fill="#3a332c"/>',
    '  <circle cx="74" cy="108" r="2.6" fill="#3a332c"/>',
    '  <!-- 右: 貝（かい）の貝がら -->',
    '  <path d="M 106 58 C 102 50 105 43 110 43 C 115 45 116 52 114 58 Z" fill="#fad0d0" stroke="#3a332c" stroke-width="4"/>',
    '  <path d="M 126 56 C 126 47 131 42 136 44 C 141 48 140 55 136 61 Z" fill="#fad0d0" stroke="#3a332c" stroke-width="4"/>',
    '  <path d="M 97 94 C 97 68 106 48 120 44 C 136 48 145 68 145 94 C 132 100 110 100 97 94 Z" fill="#fad0d0" stroke="#3a332c" stroke-width="4.6"/>',
    '  <path d="M 109 58 C 105 68 104 80 104 92 M 120 46 L 120 93 M 133 58 C 139 68 140 80 140 92" fill="none" stroke="#e88c8c" stroke-width="3.4"/>',
    '  <!-- 貝を掴む手 -->',
    '  <rect x="98" y="84" width="11" height="30" rx="5.5" fill="#f8b195" stroke="#3a332c" stroke-width="4.2"/>',
    '  <rect x="113" y="82" width="11" height="32" rx="5.5" fill="#f8b195" stroke="#3a332c" stroke-width="4.2"/>',
    '  <rect x="128" y="86" width="11" height="28" rx="5.5" fill="#f8b195" stroke="#3a332c" stroke-width="4.2"/>',
    '  <path d="M 92 98 C 86 108 88 122 96 128" fill="none" stroke="#3a332c" stroke-width="9"/>',
    '  <path d="M 92 98 C 86 108 88 122 96 128" fill="none" stroke="#f8b195" stroke-width="4.6"/>',
    '  <path d="M 88 98 C 100 90 120 90 134 98 C 146 106 148 124 140 134 C 130 144 106 144 96 136 C 86 126 82 108 88 98 Z" fill="#f8b195" stroke="#3a332c" stroke-width="4.6"/>',
    '  <path d="M 104 140 C 104 152 106 164 109 173 L 122 173 C 125 164 127 152 128 140 Z" fill="#f8b195" stroke="#3a332c" stroke-width="4.6"/>',
    '  <path d="M 106 150 C 114 154 122 154 128 150" fill="none" stroke="#3a332c" stroke-width="3.8"/>',
    '  ' + sparkle(60, 158, 4.2),
    '</g>'
  ].join('');

  /* =========================================================
     毒 — 小篆「毒」: 頭に飾りをつけた女性（母）と頭の上に生えた若芽（生）
     ========================================================= */
  var DOKU_POISON_SVG = [
    '<g stroke-linecap="round" stroke-linejoin="round">',
    '  <!-- 生: 頭の上の若芽 -->',
    '  <path d="M 100 66 C 98 52 98 40 100 26" fill="none" stroke="#3a332c" stroke-width="9"/>',
    '  <path d="M 100 66 C 98 52 98 40 100 26" fill="none" stroke="#68a365" stroke-width="4.6"/>',
    '  <path d="M 100 50 C 84 44 74 32 74 20 C 88 20 98 32 100 44 Z" fill="#68a365" stroke="#3a332c" stroke-width="4.2"/>',
    '  <path d="M 100 50 C 116 44 126 32 126 20 C 112 20 102 32 100 44 Z" fill="#8fbf6a" stroke="#3a332c" stroke-width="4.2"/>',
    '  <!-- 母: 飾りをつけた女性 -->',
    '  <circle cx="100" cy="104" r="30" fill="#f4dec2" stroke="#3a332c" stroke-width="4.8"/>',
    '  <path d="M 70 96 C 74 74 92 66 112 68 C 128 70 134 84 132 96 C 122 84 108 80 92 82 C 84 84 76 88 70 96 Z" fill="#5a4636" stroke="#3a332c" stroke-width="4.2"/>',
    '  <path d="M 84 102 C 88 98 94 98 98 102 M 110 102 C 114 98 120 98 124 102" fill="none" stroke="#3a332c" stroke-width="3.6"/>',
    '  <path d="M 96 118 C 102 124 112 124 118 116" fill="none" stroke="#e36846" stroke-width="4"/>',
    '  <circle cx="64" cy="80" r="9" fill="#e88c8c" stroke="#3a332c" stroke-width="4"/>',
    '  <circle cx="136" cy="80" r="9" fill="#e88c8c" stroke="#3a332c" stroke-width="4"/>',
    '  <!-- 着物 -->',
    '  <path d="M 66 184 C 64 158 80 138 100 138 C 120 138 136 158 134 184 Z" fill="#f4a6b8" stroke="#3a332c" stroke-width="4.8"/>',
    '  <path d="M 84 140 L 100 160 L 116 140" fill="none" stroke="#3a332c" stroke-width="4"/>',
    '  <path d="M 100 160 L 100 182" fill="none" stroke="#e36846" stroke-width="4"/>',
    '  ' + sparkle(34, 130, 4.6),
    '  ' + sparkle(166, 130, 4.4),
    '</g>'
  ].join('');

  /* =========================================================
     独 — 小篆「独」: 左に犬（⺨）、右に目のある網と虫（蜀）
     ========================================================= */
  var DOKU_ALONE_SVG = [
    '<g stroke-linecap="round" stroke-linejoin="round">',
    '  <!-- ⺨: 犬 -->',
    '  <rect x="42" y="102" width="64" height="50" rx="22" fill="#c9915a" stroke="#3a332c" stroke-width="4.8"/>',
    '  <circle cx="54" cy="88" r="24" fill="#c9915a" stroke="#3a332c" stroke-width="4.8"/>',
    '  <ellipse cx="32" cy="94" rx="14" ry="10" fill="#f4dec2" stroke="#3a332c" stroke-width="4.2"/>',
    '  <circle cx="24" cy="92" r="4.4" fill="#3a332c"/>',
    '  <circle cx="50" cy="82" r="4.4" fill="#3a332c"/>',
    '  <path d="M 58 64 C 66 54 78 56 80 66 C 72 68 64 70 58 74 Z" fill="#6b4527" stroke="#3a332c" stroke-width="4"/>',
    '  <rect x="46" y="150" width="16" height="30" rx="8" fill="#c9915a" stroke="#3a332c" stroke-width="4.4"/>',
    '  <rect x="86" y="150" width="16" height="30" rx="8" fill="#c9915a" stroke="#3a332c" stroke-width="4.4"/>',
    '  <path d="M 100 120 C 110 118 116 110 116 100" fill="none" stroke="#3a332c" stroke-width="11"/>',
    '  <path d="M 100 120 C 110 118 116 110 116 100" fill="none" stroke="#c9915a" stroke-width="6"/>',
    '  <!-- 蜀: 罒（あみ）と虫 -->',
    '  <rect x="112" y="40" width="66" height="36" rx="10" fill="#fdfaf3" stroke="#3a332c" stroke-width="4.6"/>',
    '  <path d="M 134 46 L 134 70 M 156 46 L 156 70" fill="none" stroke="#3a332c" stroke-width="3.8"/>',
    '  <path d="M 146 76 C 158 86 158 100 146 108 C 134 116 130 130 140 140 C 152 152 170 148 174 134" fill="none" stroke="#3a332c" stroke-width="16"/>',
    '  <path d="M 146 76 C 158 86 158 100 146 108 C 134 116 130 130 140 140 C 152 152 170 148 174 134" fill="none" stroke="#68a365" stroke-width="9"/>',
    '  <circle cx="145" cy="80" r="11" fill="#68a365" stroke="#3a332c" stroke-width="4.2"/>',
    '  <circle cx="141" cy="78" r="3.4" fill="#3a332c"/>',
    '  <circle cx="176" cy="106" r="6" fill="#68a365" stroke="#3a332c" stroke-width="3.6"/>',
    '</g>'
  ].join('');

  /* =========================================================
     任 — 甲骨文「任」: 左に立つ人（亻）、右に工の形の突き棒（壬）
     ========================================================= */
  var NIN_DUTY_SVG = [
    '<g stroke-linecap="round" stroke-linejoin="round">',
    '  <!-- 亻: 人 -->',
    '  <circle cx="54" cy="46" r="20" fill="#f4dec2" stroke="#3a332c" stroke-width="4.8"/>',
    '  <path d="M 36 40 C 40 28 54 22 68 26 C 76 30 78 40 76 46 C 68 36 54 34 44 38 Z" fill="#5a4636" stroke="#3a332c" stroke-width="4.2"/>',
    '  <circle cx="44" cy="48" r="3.4" fill="#3a332c"/>',
    '  <circle cx="60" cy="48" r="3.4" fill="#3a332c"/>',
    '  <path d="M 46 58 C 50 62 56 62 60 58" fill="none" stroke="#3a332c" stroke-width="3.6"/>',
    '  <rect x="34" y="70" width="42" height="54" rx="14" fill="#5fa8cc" stroke="#3a332c" stroke-width="4.8"/>',
    '  <path d="M 74 82 C 88 84 96 92 100 102" fill="none" stroke="#3a332c" stroke-width="12"/>',
    '  <path d="M 74 82 C 88 84 96 92 100 102" fill="none" stroke="#f4dec2" stroke-width="6"/>',
    '  <rect x="40" y="122" width="15" height="46" rx="7.5" fill="#4d7ea8" stroke="#3a332c" stroke-width="4.4"/>',
    '  <rect x="58" y="122" width="15" height="46" rx="7.5" fill="#4d7ea8" stroke="#3a332c" stroke-width="4.4"/>',
    '  <!-- 壬: 上と下に横木のある突き棒 -->',
    '  <rect x="112" y="58" width="70" height="16" rx="8" fill="#c9915a" stroke="#3a332c" stroke-width="4.8"/>',
    '  <rect x="138" y="70" width="18" height="88" rx="8" fill="#c9915a" stroke="#3a332c" stroke-width="4.8"/>',
    '  <rect x="106" y="152" width="78" height="18" rx="9" fill="#9e6d43" stroke="#3a332c" stroke-width="4.8"/>',
    '  <path d="M 126 66 L 126 152 M 168 66 L 168 152" fill="none" stroke="#6b4527" stroke-width="3.6"/>',
    '  ' + sparkle(180, 44, 5),
    '  ' + sparkle(96, 82, 4.2),
    '</g>'
  ].join('');

  /* =========================================================
     能 — 甲骨文「能」: 角のある熊に似た動物
     ========================================================= */
  var NOU_BEAR_SVG = [
    '<g stroke-linecap="round" stroke-linejoin="round">',
    '  <!-- 角（枝分かれしたつの） -->',
    '  <path d="M 62 72 C 54 58 44 48 32 42 M 50 56 C 56 46 60 36 60 24 M 66 72 C 74 56 84 46 96 40 M 80 54 C 78 44 80 34 86 26" fill="none" stroke="#3a332c" stroke-width="9"/>',
    '  <!-- からだ -->',
    '  <path d="M 62 96 C 78 78 118 74 144 84 C 164 92 174 112 172 136 C 170 152 158 162 140 164 L 72 164 C 56 164 44 152 46 132 C 48 116 52 104 62 96 Z" fill="#c9915a" stroke="#3a332c" stroke-width="4.8"/>',
    '  <ellipse cx="118" cy="132" rx="34" ry="20" fill="#f4dec2"/>',
    '  <!-- あし -->',
    '  <rect x="54" y="152" width="20" height="30" rx="10" fill="#c9915a" stroke="#3a332c" stroke-width="4.6"/>',
    '  <rect x="84" y="156" width="20" height="26" rx="10" fill="#9e6d43" stroke="#3a332c" stroke-width="4.6"/>',
    '  <rect x="124" y="156" width="20" height="26" rx="10" fill="#9e6d43" stroke="#3a332c" stroke-width="4.6"/>',
    '  <rect x="150" y="150" width="18" height="30" rx="9" fill="#c9915a" stroke="#3a332c" stroke-width="4.6"/>',
    '  <!-- あたま -->',
    '  <circle cx="56" cy="106" r="30" fill="#c9915a" stroke="#3a332c" stroke-width="4.8"/>',
    '  <ellipse cx="32" cy="114" rx="15" ry="11" fill="#f4dec2" stroke="#3a332c" stroke-width="4.2"/>',
    '  <ellipse cx="20" cy="112" rx="6" ry="5" fill="#3a332c"/>',
    '  <circle cx="50" cy="98" r="5" fill="#3a332c"/>',
    '  <circle cx="48" cy="96" r="1.8" fill="#fdfaf3"/>',
    '  <circle cx="66" cy="82" r="12" fill="#9e6d43" stroke="#3a332c" stroke-width="4.2"/>',
    '  <!-- しっぽ -->',
    '  <path d="M 168 104 C 180 108 184 122 180 136" fill="none" stroke="#3a332c" stroke-width="10"/>',
    '  <path d="M 168 104 C 180 108 184 122 180 136" fill="none" stroke="#9e6d43" stroke-width="5"/>',
    '  ' + sparkle(180, 56, 4.6),
    '  ' + sparkle(28, 152, 4.4),
    '</g>'
  ].join('');

  /* =========================================================
     犯 — 小篆「犯」: 左に犬（⺨）、右にひざまずく人（㔾）
     ========================================================= */
  var HAN_OFFEND_SVG = [
    '<g stroke-linecap="round" stroke-linejoin="round">',
    '  <!-- ⺨: 犬 -->',
    '  <rect x="22" y="102" width="66" height="50" rx="22" fill="#c9915a" stroke="#3a332c" stroke-width="4.8"/>',
    '  <circle cx="86" cy="86" r="24" fill="#c9915a" stroke="#3a332c" stroke-width="4.8"/>',
    '  <ellipse cx="108" cy="92" rx="14" ry="10" fill="#f4dec2" stroke="#3a332c" stroke-width="4.2"/>',
    '  <circle cx="116" cy="91" r="4.4" fill="#3a332c"/>',
    '  <circle cx="90" cy="80" r="4.4" fill="#3a332c"/>',
    '  <path d="M 78 62 C 70 52 58 54 56 64 C 64 66 72 68 78 72 Z" fill="#6b4527" stroke="#3a332c" stroke-width="4"/>',
    '  <path d="M 92 104 C 96 108 104 108 108 104" fill="none" stroke="#e36846" stroke-width="4"/>',
    '  <path d="M 34 106 C 20 100 14 88 18 76" fill="none" stroke="#3a332c" stroke-width="11"/>',
    '  <path d="M 34 106 C 20 100 14 88 18 76" fill="none" stroke="#c9915a" stroke-width="6"/>',
    '  <rect x="30" y="150" width="16" height="30" rx="8" fill="#c9915a" stroke="#3a332c" stroke-width="4.4"/>',
    '  <rect x="68" y="150" width="16" height="30" rx="8" fill="#c9915a" stroke="#3a332c" stroke-width="4.4"/>',
    '  <!-- 㔾: ひざまずく人 -->',
    '  <circle cx="150" cy="52" r="21" fill="#f4dec2" stroke="#3a332c" stroke-width="4.8"/>',
    '  <path d="M 132 46 C 136 32 152 26 166 32 C 176 36 180 46 176 54 C 170 42 158 38 146 40 C 140 42 136 44 132 46 Z" fill="#5a4636" stroke="#3a332c" stroke-width="4.2"/>',
    '  <circle cx="142" cy="54" r="3.4" fill="#3a332c"/>',
    '  <circle cx="158" cy="54" r="3.4" fill="#3a332c"/>',
    '  <path d="M 130 168 C 126 142 134 116 148 98 C 154 90 164 90 170 98 C 182 112 186 140 184 166 C 172 178 146 178 130 168 Z" fill="#5fa8cc" stroke="#3a332c" stroke-width="4.8"/>',
    '  <path d="M 134 166 C 146 154 168 154 184 164 C 178 178 150 184 134 166 Z" fill="#4d7ea8" stroke="#3a332c" stroke-width="4.2"/>',
    '  <path d="M 140 126 C 136 134 136 142 140 150" fill="none" stroke="#3a332c" stroke-width="10"/>',
    '  <path d="M 140 126 C 136 134 136 142 140 150" fill="none" stroke="#f4dec2" stroke-width="5"/>',
    '  ' + sparkle(124, 66, 4.4),
    '  ' + sparkle(179, 96, 4.4),
    '</g>'
  ].join('');

  /* =========================================================
     判 — 部品古文字「判」: 左に真ん中で割った木（半）、右に立った包丁（刀）
     ========================================================= */
  var HAN_JUDGE_SVG = [
    '<g stroke-linecap="round" stroke-linejoin="round">',
    '  <!-- 半: 真ん中で割った木 -->',
    '  <path d="M 30 44 C 48 28 104 28 122 44 L 112 88 C 90 80 62 80 40 88 Z" fill="#c9915a" stroke="#3a332c" stroke-width="4.8"/>',
    '  <path d="M 46 56 C 64 48 92 48 110 56" fill="none" stroke="#6b4527" stroke-width="4"/>',
    '  <path d="M 40 112 C 62 104 90 104 112 112 L 122 156 C 104 172 48 172 30 156 Z" fill="#c9915a" stroke="#3a332c" stroke-width="4.8"/>',
    '  <path d="M 46 144 C 64 152 92 152 110 144" fill="none" stroke="#6b4527" stroke-width="4"/>',
    '  <path d="M 78 24 L 78 178" fill="none" stroke="#3a332c" stroke-width="5"/>',
    '  <path d="M 78 24 L 78 178" fill="none" stroke="#e8b84b" stroke-width="2"/>',
    '  <!-- 刀: 立った包丁 -->',
    '  <rect x="158" y="16" width="16" height="24" rx="6" fill="#6b4527" stroke="#3a332c" stroke-width="4.4"/>',
    '  <path d="M 150 42 L 182 42 L 182 168 C 176 182 154 182 148 168 Z" fill="#cbd4db" stroke="#3a332c" stroke-width="4.8"/>',
    '  <path d="M 160 54 L 160 156" fill="none" stroke="#fdfaf3" stroke-width="4"/>',
    '  ' + sparkle(142, 98, 5),
    '  ' + sparkle(178, 88, 4.2),
    '</g>'
  ].join('');

  /* =========================================================
     版 — 小篆「版」: 左に木を割った板（片）、右にがけと手（反）
     ========================================================= */
  var HAN_PRINT_SVG = [
    '<g stroke-linecap="round" stroke-linejoin="round">',
    '  <!-- 片: 木を割った板 -->',
    '  <rect x="20" y="24" width="34" height="152" rx="12" fill="#c9915a" stroke="#3a332c" stroke-width="4.8"/>',
    '  <path d="M 30 46 C 28 90 28 130 32 164" fill="none" stroke="#6b4527" stroke-width="3.6"/>',
    '  <path d="M 54 46 C 66 40 78 42 86 52 C 76 60 64 64 54 66 Z" fill="#9e6d43" stroke="#3a332c" stroke-width="4.4"/>',
    '  <path d="M 54 124 C 64 126 76 132 86 142 C 76 152 64 156 54 156 Z" fill="#9e6d43" stroke="#3a332c" stroke-width="4.4"/>',
    '  <!-- 反: 岩のがけと手 -->',
    '  <path d="M 98 42 C 110 30 160 26 184 40 L 184 70 C 150 62 124 66 104 82 Z" fill="#8e9aa3" stroke="#3a332c" stroke-width="4.8"/>',
    '  <path d="M 112 48 C 132 42 154 42 174 48" fill="none" stroke="#cbd4db" stroke-width="4"/>',
    '  <rect x="120" y="96" width="54" height="52" rx="16" fill="#d4ab82" stroke="#3a332c" stroke-width="4.8"/>',
    '  <rect x="124" y="72" width="14" height="32" rx="7" fill="#d4ab82" stroke="#3a332c" stroke-width="4.4"/>',
    '  <rect x="144" y="64" width="14" height="40" rx="7" fill="#d4ab82" stroke="#3a332c" stroke-width="4.4"/>',
    '  <rect x="164" y="72" width="14" height="32" rx="7" fill="#d4ab82" stroke="#3a332c" stroke-width="4.4"/>',
    '  <rect x="128" y="148" width="40" height="16" rx="8" fill="#5fa8cc" stroke="#3a332c" stroke-width="4.4"/>',
    '  ' + sparkle(104, 102, 4.6),
    '  ' + sparkle(182, 120, 4.4),
    '</g>'
  ].join('');

  /* =========================================================
     比 — 甲骨文「比」: 二人が並んで背をくらべ合う
     ========================================================= */
  /* =========================================================
     比 — 甲骨文「比」: 同じ方向（右）を向いて肩を並べる二人
     ========================================================= */
  /* =========================================================
     比 — 甲骨文「比」: 同じ方向（右）を向いて肩を並べる二人
     ========================================================= */
  var HI_COMPARE_SVG = [
    '<g stroke-linecap="round" stroke-linejoin="round">',
    '  <!-- 左の人（背をのばして前を向く） -->',
    '  <path d="M 66 70 C 64 55 75 49 87 53 C 89 57 88 61 85 63 C 79 57 70 60 68 70 Z" fill="#5a4636" stroke="#3a332c" stroke-width="4.2"/>',
    '  <circle cx="77" cy="66" r="11" fill="#f4dec2" stroke="#3a332c" stroke-width="4.6"/>',
    '  <circle cx="83" cy="67" r="2.6" fill="#3a332c"/>',
    '  <path d="M 81 74 C 84 77 88 76 90 73" fill="none" stroke="#3a332c" stroke-width="3.2"/>',
    '  <path d="M 73 78 C 81 76 87 82 86 92 C 86 100 82 106 80 112 L 66 112 C 64 106 60 102 61 96 C 62 88 66 81 73 78 Z" fill="#5fa8cc" stroke="#3a332c" stroke-width="4.6"/>',
    '  <path d="M 82 85 C 87 83 91 81 94 78" fill="none" stroke="#3a332c" stroke-width="9"/>',
    '  <path d="M 82 85 C 87 83 91 81 94 78" fill="none" stroke="#f4dec2" stroke-width="4.6"/>',
    '  <circle cx="95" cy="77" r="4.2" fill="#f4dec2" stroke="#3a332c" stroke-width="3.4"/>',
    '  <path d="M 69 110 L 67 142 C 67 152 71 159 76 165 L 86 164 C 84 152 84 142 85 130 L 86 110 Z" fill="#4d7ea8" stroke="#3a332c" stroke-width="4.4"/>',
    '  <path d="M 76 164 C 71 165 69 169 71 171 L 88 171 C 89 168 87 165 85 164 Z" fill="#5a4636" stroke="#3a332c" stroke-width="4"/>',
    '  <!-- 右の人（少し低く、手をのばして指さす） -->',
    '  <path d="M 94 95 C 92 81 102 75 113 79 C 115 83 114 87 111 89 C 104 83 97 87 95 95 Z" fill="#5a4636" stroke="#3a332c" stroke-width="4.2"/>',
    '  <circle cx="103" cy="93" r="10.5" fill="#f4dec2" stroke="#3a332c" stroke-width="4.6"/>',
    '  <circle cx="109" cy="94" r="2.6" fill="#3a332c"/>',
    '  <path d="M 107 100 C 110 103 114 102 116 99" fill="none" stroke="#3a332c" stroke-width="3.2"/>',
    '  <path d="M 97 104 C 105 102 111 108 111 118 C 111 126 107 132 105 138 L 92 138 C 90 132 89 120 91 110 C 92 106 95 105 97 104 Z" fill="#f4a6b8" stroke="#3a332c" stroke-width="4.6"/>',
    '  <path d="M 108 110 C 115 102 124 95 133 88" fill="none" stroke="#3a332c" stroke-width="9"/>',
    '  <path d="M 108 110 C 115 102 124 95 133 88" fill="none" stroke="#f4dec2" stroke-width="4.6"/>',
    '  <circle cx="135" cy="86" r="4.2" fill="#f4dec2" stroke="#3a332c" stroke-width="3.4"/>',
    '  <path d="M 95 136 L 96 158 C 96 164 99 168 102 171 L 110 170 C 108 164 107 158 107 152 L 106 136 Z" fill="#e88c8c" stroke="#3a332c" stroke-width="4.4"/>',
    '  <path d="M 101 170 C 97 171 95 174 97 176 L 112 175 C 113 172 111 170 109 170 Z" fill="#5a4636" stroke="#3a332c" stroke-width="4"/>',
    '</g>'
  ].join('');

  /* =========================================================
     肥 — 大篆「肥」: 左に肉（月）、右にとぐろを巻く虫（巴）
     ========================================================= */
  var HI_FERTILE_SVG = [
    '<g stroke-linecap="round" stroke-linejoin="round">',
    '  <!-- 月（肉）: 骨つきの肉 -->',
    '  <path d="M 64 48 C 84 56 94 76 92 100 C 90 124 76 144 54 148 C 36 150 24 136 24 112 C 24 86 38 54 64 48 Z" fill="#e88c8c" stroke="#3a332c" stroke-width="4.8"/>',
    '  <rect x="44" y="24" width="24" height="28" rx="10" fill="#fdfaf3" stroke="#3a332c" stroke-width="4.4"/>',
    '  <circle cx="52" cy="32" r="5" fill="#fad0d0" stroke="#3a332c" stroke-width="3.2"/>',
    '  <path d="M 40 84 C 54 88 66 98 72 112" fill="none" stroke="#fad0d0" stroke-width="5"/>',
    '  <path d="M 38 112 C 48 116 56 122 60 132" fill="none" stroke="#fad0d0" stroke-width="5"/>',
    '  <!-- 巴: とぐろを巻く虫 -->',
    '  <path d="M 146 46 C 172 46 184 68 172 90 C 160 110 128 108 124 132 C 120 154 140 172 160 168 C 174 164 180 152 176 140" fill="none" stroke="#3a332c" stroke-width="20"/>',
    '  <path d="M 146 46 C 172 46 184 68 172 90 C 160 110 128 108 124 132 C 120 154 140 172 160 168 C 174 164 180 152 176 140" fill="none" stroke="#68a365" stroke-width="12"/>',
    '  <circle cx="142" cy="48" r="17" fill="#68a365" stroke="#3a332c" stroke-width="4.4"/>',
    '  <circle cx="136" cy="44" r="4.4" fill="#3a332c"/>',
    '  <path d="M 150 56 C 158 60 164 60 170 54" fill="none" stroke="#3a332c" stroke-width="3.6"/>',
    '  ' + sparkle(106, 52, 4.6),
    '  ' + sparkle(104, 160, 4.4),
    '</g>'
  ].join('');

  /* =========================================================
     非 — 甲骨文「非」: 鳥の左右に分かれた二枚の羽
     ========================================================= */
  var HI_WING_SVG = [
    '<g stroke-linecap="round" stroke-linejoin="round">',
    '  <!-- 左の羽 -->',
    '  <path d="M 76 28 C 56 22 38 28 30 42 C 46 50 64 46 76 34 Z" fill="#fdfaf3" stroke="#3a332c" stroke-width="4.4"/>',
    '  <path d="M 68 58 C 46 54 28 62 22 78 C 40 84 58 78 68 66 Z" fill="#fdfaf3" stroke="#3a332c" stroke-width="4.4"/>',
    '  <path d="M 62 90 C 40 88 24 98 20 114 C 38 118 56 110 64 98 Z" fill="#fdfaf3" stroke="#3a332c" stroke-width="4.4"/>',
    '  <path d="M 60 122 C 40 122 26 132 22 148 C 40 150 56 142 62 132 Z" fill="#fdfaf3" stroke="#3a332c" stroke-width="4.4"/>',
    '  <path d="M 62 152 C 46 154 34 164 30 178 C 46 178 60 170 66 160 Z" fill="#fdfaf3" stroke="#3a332c" stroke-width="4.4"/>',
    '  <path d="M 78 22 C 74 56 70 92 70 118 C 70 148 74 170 80 184" fill="none" stroke="#3a332c" stroke-width="10"/>',
    '  <path d="M 78 22 C 74 56 70 92 70 118 C 70 148 74 170 80 184" fill="none" stroke="#d4ab82" stroke-width="5"/>',
    '  <!-- 右の羽 -->',
    '  <path d="M 124 28 C 144 22 162 28 170 42 C 154 50 136 46 124 34 Z" fill="#fdfaf3" stroke="#3a332c" stroke-width="4.4"/>',
    '  <path d="M 132 58 C 154 54 172 62 178 78 C 160 84 142 78 132 66 Z" fill="#fdfaf3" stroke="#3a332c" stroke-width="4.4"/>',
    '  <path d="M 138 90 C 160 88 176 98 180 114 C 162 118 144 110 136 98 Z" fill="#fdfaf3" stroke="#3a332c" stroke-width="4.4"/>',
    '  <path d="M 140 122 C 160 122 174 132 178 148 C 160 150 144 142 138 132 Z" fill="#fdfaf3" stroke="#3a332c" stroke-width="4.4"/>',
    '  <path d="M 138 152 C 154 154 166 164 170 178 C 154 178 140 170 134 160 Z" fill="#fdfaf3" stroke="#3a332c" stroke-width="4.4"/>',
    '  <path d="M 122 22 C 126 56 130 92 130 118 C 130 148 126 170 120 184" fill="none" stroke="#3a332c" stroke-width="10"/>',
    '  <path d="M 122 22 C 126 56 130 92 130 118 C 130 148 126 170 120 184" fill="none" stroke="#d4ab82" stroke-width="5"/>',
    '</g>'
  ].join('');

  /* =========================================================
     費 — 部品古文字「費」: 上に二本の棒をしばる弗、下に貝がらの貝
     ========================================================= */
  var HI_COST_SVG = [
    '<g stroke-linecap="round" stroke-linejoin="round">',
    '  <!-- 弗: 二本の棒をひもでしばる -->',
    '  <path d="M 52 16 C 56 40 62 64 70 86" fill="none" stroke="#3a332c" stroke-width="16"/>',
    '  <path d="M 52 16 C 56 40 62 64 70 86" fill="none" stroke="#c9915a" stroke-width="9"/>',
    '  <path d="M 148 16 C 144 40 138 64 130 86" fill="none" stroke="#3a332c" stroke-width="16"/>',
    '  <path d="M 148 16 C 144 40 138 64 130 86" fill="none" stroke="#c9915a" stroke-width="9"/>',
    '  <path d="M 38 40 C 58 30 84 32 100 42 C 116 32 142 30 162 40" fill="none" stroke="#3a332c" stroke-width="11"/>',
    '  <path d="M 38 40 C 58 30 84 32 100 42 C 116 32 142 30 162 40" fill="none" stroke="#e8b84b" stroke-width="5"/>',
    '  <path d="M 38 66 C 58 56 84 58 100 68 C 116 58 142 56 162 66" fill="none" stroke="#3a332c" stroke-width="11"/>',
    '  <path d="M 38 66 C 58 56 84 58 100 68 C 116 58 142 56 162 66" fill="none" stroke="#e8b84b" stroke-width="5"/>',
    '  <!-- 貝: 貝がら -->',
    '  <path d="M 100 102 C 132 102 156 122 156 146 C 156 170 132 186 100 186 C 68 186 44 170 44 146 C 44 122 68 102 100 102 Z" fill="#fdfaf3" stroke="#3a332c" stroke-width="4.8"/>',
    '  <path d="M 100 108 L 100 180" fill="none" stroke="#3a332c" stroke-width="5"/>',
    '  <path d="M 80 122 C 72 136 72 154 80 168 M 120 122 C 128 136 128 154 120 168" fill="none" stroke="#9e6d43" stroke-width="4"/>',
    '  ' + sparkle(30, 24, 4.6),
    '  ' + sparkle(172, 24, 4.4),
    '</g>'
  ].join('');

  /* =========================================================
     備 — 甲骨文「備」: 左に立つ人（亻）、右に矢のささった大きな袋（𤰈）
     ========================================================= */
  var BI_PREPARE_SVG = [
    '<g stroke-linecap="round" stroke-linejoin="round">',
    '  <!-- 亻: 人 -->',
    '  <circle cx="46" cy="46" r="20" fill="#f4dec2" stroke="#3a332c" stroke-width="4.8"/>',
    '  <path d="M 28 40 C 32 28 46 22 60 26 C 68 30 70 40 68 46 C 60 36 46 34 36 38 Z" fill="#5a4636" stroke="#3a332c" stroke-width="4.2"/>',
    '  <circle cx="36" cy="48" r="3.4" fill="#3a332c"/>',
    '  <circle cx="52" cy="48" r="3.4" fill="#3a332c"/>',
    '  <path d="M 38 58 C 42 62 48 62 52 58" fill="none" stroke="#3a332c" stroke-width="3.6"/>',
    '  <rect x="26" y="70" width="42" height="54" rx="14" fill="#5fa8cc" stroke="#3a332c" stroke-width="4.8"/>',
    '  <path d="M 66 82 C 80 84 88 92 92 102" fill="none" stroke="#3a332c" stroke-width="12"/>',
    '  <path d="M 66 82 C 80 84 88 92 92 102" fill="none" stroke="#f4dec2" stroke-width="6"/>',
    '  <rect x="32" y="122" width="15" height="46" rx="7.5" fill="#4d7ea8" stroke="#3a332c" stroke-width="4.4"/>',
    '  <rect x="50" y="122" width="15" height="46" rx="7.5" fill="#4d7ea8" stroke="#3a332c" stroke-width="4.4"/>',
    '  <!-- 𤰈: 矢のささった袋 -->',
    '  <path d="M 96 78 C 120 66 160 66 182 78 L 184 166 C 184 178 168 184 140 184 C 112 184 94 178 94 166 Z" fill="#c9915a" stroke="#3a332c" stroke-width="4.8"/>',
    '  <path d="M 96 78 C 120 66 160 66 182 78 L 172 104 C 150 96 124 96 104 104 Z" fill="#9e6d43" stroke="#3a332c" stroke-width="4.4"/>',
    '  <rect x="116" y="30" width="10" height="44" rx="5" fill="#d4ab82" stroke="#3a332c" stroke-width="4"/>',
    '  <path d="M 106 32 L 121 18 L 136 32 Z" fill="#8e9aa3" stroke="#3a332c" stroke-width="4"/>',
    '  <rect x="152" y="30" width="10" height="44" rx="5" fill="#d4ab82" stroke="#3a332c" stroke-width="4"/>',
    '  <path d="M 142 32 L 157 18 L 172 32 Z" fill="#8e9aa3" stroke="#3a332c" stroke-width="4"/>',
    '  <path d="M 114 124 C 136 118 156 118 174 124" fill="none" stroke="#6b4527" stroke-width="4"/>',
    '  ' + sparkle(132, 54, 4.2),
    '  ' + sparkle(182, 118, 4.2),
    '</g>'
  ].join('');

  /* =========================================================
     貧 — 小篆「貧」: 上に二つに分かれる八と刀（分）、下に貝がら（貝）
     ========================================================= */
  var HIN_POOR_SVG = [
    '<g stroke-linecap="round" stroke-linejoin="round">',
    '  <!-- 分: 八と刀 -->',
    '  <path d="M 60 26 C 48 40 36 52 24 60" fill="none" stroke="#3a332c" stroke-width="14"/>',
    '  <path d="M 60 26 C 48 40 36 52 24 60" fill="none" stroke="#d4ab82" stroke-width="8"/>',
    '  <path d="M 140 26 C 152 40 164 52 176 60" fill="none" stroke="#3a332c" stroke-width="14"/>',
    '  <path d="M 140 26 C 152 40 164 52 176 60" fill="none" stroke="#d4ab82" stroke-width="8"/>',
    '  <path d="M 100 20 L 112 30 L 106 64 L 100 74 L 94 64 L 88 30 Z" fill="#cbd4db" stroke="#3a332c" stroke-width="4.4"/>',
    '  <path d="M 100 34 L 100 58" fill="none" stroke="#fdfaf3" stroke-width="3.6"/>',
    '  <!-- 貝: 貝がら -->',
    '  <path d="M 100 94 C 128 94 148 110 148 132 C 148 154 128 168 100 168 C 72 168 52 154 52 132 C 52 110 72 94 100 94 Z" fill="#fdfaf3" stroke="#3a332c" stroke-width="4.8"/>',
    '  <path d="M 100 100 L 100 162" fill="none" stroke="#3a332c" stroke-width="5"/>',
    '  <path d="M 82 110 C 76 122 76 138 82 150 M 118 110 C 124 122 124 138 118 150" fill="none" stroke="#9e6d43" stroke-width="4"/>',
    '  <path d="M 86 178 L 114 178" fill="none" stroke="#3a332c" stroke-width="5"/>',
    '  ' + sparkle(36, 92, 4.6),
    '  ' + sparkle(166, 92, 4.4),
    '</g>'
  ].join('');

  /* =========================================================
     布 — 金文「布」: 上に手に持った斧（父）、下にたれ下がる布（巾）
     ========================================================= */
  var FU_CLOTH_SVG = [
    '<g stroke-linecap="round" stroke-linejoin="round">',
    '  <!-- 父: 手に持った斧 -->',
    '  <rect x="88" y="16" width="16" height="82" rx="8" fill="#c9915a" stroke="#3a332c" stroke-width="4.6"/>',
    '  <path d="M 88 20 L 44 32 C 36 50 38 70 48 84 L 90 70 Z" fill="#8e9aa3" stroke="#3a332c" stroke-width="4.8"/>',
    '  <path d="M 58 38 C 52 48 52 62 58 72" fill="none" stroke="#cbd4db" stroke-width="4"/>',
    '  <rect x="104" y="46" width="34" height="44" rx="14" fill="#d4ab82" stroke="#3a332c" stroke-width="4.8"/>',
    '  <rect x="108" y="36" width="12" height="24" rx="6" fill="#d4ab82" stroke="#3a332c" stroke-width="4.2"/>',
    '  <rect x="126" y="40" width="12" height="22" rx="6" fill="#d4ab82" stroke="#3a332c" stroke-width="4.2"/>',
    '  <rect x="110" y="86" width="34" height="14" rx="7" fill="#5fa8cc" stroke="#3a332c" stroke-width="4.2"/>',
    '  <!-- 巾: たれ下がる布 -->',
    '  <rect x="38" y="106" width="124" height="16" rx="8" fill="#9e6d43" stroke="#3a332c" stroke-width="4.8"/>',
    '  <path d="M 44 122 L 156 122 L 156 168 C 156 180 140 186 128 180 L 100 168 L 72 180 C 58 186 44 180 44 168 Z" fill="#fdfaf3" stroke="#3a332c" stroke-width="4.8"/>',
    '  <path d="M 62 128 L 62 170 M 100 128 L 100 162 M 138 128 L 138 170" fill="none" stroke="#c9915a" stroke-width="4"/>',
    '  ' + sparkle(30, 112, 4.6),
    '  ' + sparkle(176, 48, 4.4),
    '</g>'
  ].join('');

  /* =========================================================
     婦 — 甲骨文「婦」: 左にすわる女（女）、右にほうき（帚）
     ========================================================= */
  var FU_WOMAN_SVG = [
    '<g stroke-linecap="round" stroke-linejoin="round">',
    '  <!-- 女: おんな -->',
    '  <circle cx="56" cy="52" r="21" fill="#f4dec2" stroke="#3a332c" stroke-width="4.8"/>',
    '  <path d="M 40 46 C 42 30 60 22 76 28 C 84 32 86 44 82 52 C 74 40 58 38 46 44 Z" fill="#5a4636" stroke="#3a332c" stroke-width="4.2"/>',
    '  <circle cx="50" cy="54" r="3.4" fill="#3a332c"/>',
    '  <circle cx="66" cy="54" r="3.4" fill="#3a332c"/>',
    '  <path d="M 54 64 C 58 68 62 68 64 64" fill="none" stroke="#3a332c" stroke-width="3.4"/>',
    '  <path d="M 28 176 C 26 138 38 84 56 80 C 76 82 88 138 86 176 Z" fill="#f4a6b8" stroke="#3a332c" stroke-width="4.8"/>',
    '  <path d="M 34 122 C 52 130 66 130 82 122" fill="none" stroke="#e36846" stroke-width="5"/>',
    '  <path d="M 56 128 C 50 146 46 160 46 174" fill="none" stroke="#3a332c" stroke-width="3.6"/>',
    '  <!-- 帚: ほうき -->',
    '  <rect x="124" y="20" width="14" height="98" rx="7" fill="#c9915a" stroke="#3a332c" stroke-width="4.4"/>',
    '  <path d="M 104 124 C 120 112 142 112 158 124 L 168 174 C 148 184 112 184 94 174 Z" fill="#fae39e" stroke="#3a332c" stroke-width="4.8"/>',
    '  <path d="M 114 130 L 106 172 M 131 126 L 131 178 M 148 130 L 156 172" fill="none" stroke="#b58524" stroke-width="4"/>',
    '  <rect x="106" y="112" width="50" height="16" rx="8" fill="#e36846" stroke="#3a332c" stroke-width="4.2"/>',
    '  ' + sparkle(102, 44, 4.6),
    '  ' + sparkle(178, 88, 4.4),
    '</g>'
  ].join('');

  /* =========================================================
     武 — 甲骨文「武」: 上にほこ（戈）、下に足（止）
     ========================================================= */
  var BU_MARTIAL_SVG = [
    '<g stroke-linecap="round" stroke-linejoin="round">',
    '  <!-- 戈: ほこ -->',
    '  <path d="M 104 18 C 102 62 100 106 98 146" fill="none" stroke="#3a332c" stroke-width="14"/>',
    '  <path d="M 104 18 C 102 62 100 106 98 146" fill="none" stroke="#c9915a" stroke-width="8"/>',
    '  <path d="M 102 30 C 128 24 152 36 160 62 C 140 56 120 60 104 70 Z" fill="#cbd4db" stroke="#3a332c" stroke-width="4.8"/>',
    '  <path d="M 120 42 C 134 40 146 46 152 56" fill="none" stroke="#fdfaf3" stroke-width="4"/>',
    '  <path d="M 66 78 C 88 86 112 88 138 82" fill="none" stroke="#3a332c" stroke-width="12"/>',
    '  <path d="M 66 78 C 88 86 112 88 138 82" fill="none" stroke="#9e6d43" stroke-width="6"/>',
    '  <path d="M 76 92 C 74 100 74 108 76 116 M 88 94 C 86 102 86 110 88 118" fill="none" stroke="#e36846" stroke-width="4"/>',
    '  <!-- 止: 足 -->',
    '  <ellipse cx="106" cy="158" rx="22" ry="26" fill="#f4dec2" stroke="#3a332c" stroke-width="4.6"/>',
    '  <circle cx="86" cy="132" r="7" fill="#f4dec2" stroke="#3a332c" stroke-width="3.8"/>',
    '  <circle cx="99" cy="126" r="7.4" fill="#f4dec2" stroke="#3a332c" stroke-width="3.8"/>',
    '  <circle cx="113" cy="127" r="7" fill="#f4dec2" stroke="#3a332c" stroke-width="3.8"/>',
    '  <circle cx="126" cy="134" r="6.2" fill="#f4dec2" stroke="#3a332c" stroke-width="3.8"/>',
    '  <path d="M 96 166 C 104 172 114 172 122 166" fill="none" stroke="#d4ab82" stroke-width="4"/>',
    '  ' + sparkle(176, 92, 4.6),
    '  ' + sparkle(148, 168, 4.4),
    '</g>'
  ].join('');

  /* =========================================================
     復 — 甲骨文「復」: 左に歩く足あと（彳）、右に行って帰る器（复）
     ========================================================= */
  /* =========================================================
     復 — 甲骨文「復」: 行って帰る壺（首・胴・台）と歩く二本の足
     ========================================================= */
  var FUKU_RETURN_SVG = [
    '<g stroke-linecap="round" stroke-linejoin="round">',
    '  <!-- 壺の首: 上広がりの台形 -->',
    '  <path d="M 87 25 L 105 25 C 104 34 103 43 102 51 L 90 51 C 89 43 88 34 87 25 Z" fill="#c9915a" stroke="#3a332c" stroke-width="4.8"/>',
    '  <path d="M 91 32 L 101 32" fill="none" stroke="#e7c98f" stroke-width="3.6"/>',
    '  <!-- 壺の胴: まるみのある四角 -->',
    '  <rect x="79.4" y="51" width="41.2" height="54" rx="8" fill="#c9915a" stroke="#3a332c" stroke-width="4.8"/>',
    '  <path d="M 85 64 C 94 59 106 59 115 64" fill="none" stroke="#e7c98f" stroke-width="4"/>',
    '  <circle cx="91" cy="78" r="3.4" fill="#3a332c"/>',
    '  <circle cx="109" cy="78" r="3.4" fill="#3a332c"/>',
    '  <path d="M 94 87 C 97 92 103 92 106 87" fill="none" stroke="#3a332c" stroke-width="3.6"/>',
    '  <circle cx="86" cy="87" r="3" fill="#e88c8c"/>',
    '  <circle cx="114" cy="87" r="3" fill="#e88c8c"/>',
    '  <!-- 台: 下すぼまりの台形 -->',
    '  <path d="M 92 108 L 111 108 L 113 128 C 113 131 111 133 108 133 L 95 133 C 92 133 90 131 90 128 Z" fill="#9e6d43" stroke="#3a332c" stroke-width="4.4"/>',
    '  <path d="M 97 118 L 107 118" fill="none" stroke="#c9915a" stroke-width="3.6"/>',
    '  <!-- 足: 歩き出す二本の脚 -->',
    '  <path d="M 101 133 C 101 144 98 153 93 161" fill="none" stroke="#3a332c" stroke-width="5.6"/>',
    '  <path d="M 103 133 C 104 144 108 154 113 162" fill="none" stroke="#3a332c" stroke-width="5.6"/>',
    '  <path d="M 92 160 C 86 162 84 168 87 172 C 90 176 96 175 98 171 Z" fill="#e8b84b" stroke="#3a332c" stroke-width="4"/>',
    '  <path d="M 113 161 C 108 164 106 170 109 173 C 113 177 119 175 120 171 Z" fill="#e8b84b" stroke="#3a332c" stroke-width="4"/>',
    '</g>'
  ].join('');

  window.APP17_V2_ITEMS.push(
    /* 堂（形声: 土＋尚） */
    {
      char: '堂',
      mode: 'phono',
      components: [
        { glyph: '土', label: 'つち（土）' },
        { glyph: '尚', label: 'ドウ（音）' }
      ],
      illustrationSvg: DOU_HALL_SVG
    },
    /* 銅（形声: 金＋同） */
    {
      char: '銅',
      mode: 'phono',
      components: [
        { glyph: '金', label: 'かねへん（金）' },
        { glyph: '同', label: 'ドウ（音）' }
      ],
      illustrationSvg: DOU_COPPER_SVG
    },
    /* 導（形声: 寸＋道） */
    {
      char: '導',
      mode: 'phono',
      components: [
        { glyph: '寸', label: 'まとめる手（寸）' },
        { glyph: '道', label: 'ドウ（音）' }
      ],
      illustrationSvg: DOU_GUIDE_SVG
    },
    /* 得（形声: 彳＋㝵） */
    {
      char: '得',
      mode: 'phono',
      components: [
        { glyph: '彳', label: 'ぎょうにんべん（彳）' },
        { glyph: '㝵', label: 'トク（音）' }
      ],
      illustrationSvg: TOKU_GAIN_SVG
    },
    /* 毒（象形） */
    {
      char: '毒',
      mode: 'pictograph',
      illustrationSvg: DOKU_POISON_SVG
    },
    /* 独（形声: ⺨＋蜀） */
    {
      char: '独',
      mode: 'phono',
      components: [
        { glyph: '⺨', label: 'けものへん（⺨）' },
        { glyph: '蜀', label: 'ドク（音）' }
      ],
      illustrationSvg: DOKU_ALONE_SVG
    },
    /* 任（形声: 亻＋壬） */
    {
      char: '任',
      mode: 'phono',
      components: [
        { glyph: '亻', label: 'にんべん（亻）' },
        { glyph: '壬', label: 'ニン（音）' }
      ],
      illustrationSvg: NIN_DUTY_SVG
    },
    /* 燃（形声: 火＋然・部品合成） */
    {
      char: '燃',
      mode: 'phono',
      components: [
        { glyph: '火', label: 'ひへん（火）' },
        { glyph: '然', label: 'ネン（音）' }
      ],
      illustrationParts: [
        { part: '火', box: { x: 6, y: 16, w: 64, h: 168 }, preserveAspectRatio: 'none' },
        { part: '然', box: { x: 74, y: 10, w: 116, h: 180 }, preserveAspectRatio: 'none' }
      ]
    },
    /* 能（象形） */
    {
      char: '能',
      mode: 'pictograph',
      illustrationSvg: NOU_BEAR_SVG
    },
    /* 破（形声: 石＋皮・部品合成） */
    {
      char: '破',
      mode: 'phono',
      components: [
        { glyph: '石', label: 'いしへん（石）' },
        { glyph: '皮', label: 'ハ（音）' }
      ],
      illustrationParts: [
        { part: '石', box: { x: 6, y: 16, w: 66, h: 168 }, preserveAspectRatio: 'none' },
        { part: '皮', box: { x: 76, y: 10, w: 114, h: 180 }, preserveAspectRatio: 'none' }
      ]
    },
    /* 犯（形声: ⺨＋㔾） */
    {
      char: '犯',
      mode: 'phono',
      components: [
        { glyph: '⺨', label: 'けものへん（⺨）' },
        { glyph: '㔾', label: 'ハン（音）' }
      ],
      illustrationSvg: HAN_OFFEND_SVG
    },
    /* 判（形声: 刀＋半） */
    {
      char: '判',
      mode: 'phono',
      components: [
        { glyph: '刀', label: 'かたな（刀）' },
        { glyph: '半', label: 'ハン（音）' }
      ],
      illustrationSvg: HAN_JUDGE_SVG
    },
    /* 版（形声: 片＋反） */
    {
      char: '版',
      mode: 'phono',
      components: [
        { glyph: '片', label: 'かた（片）' },
        { glyph: '反', label: 'ハン（音）' }
      ],
      illustrationSvg: HAN_PRINT_SVG
    },
    /* 比（会意: 人＋人） */
    {
      char: '比',
      mode: 'ideograph',
      components: [
        { glyph: '人', label: 'くらべる人（人）' },
        { glyph: '人', label: 'ならぶ人（人）' }
      ],
      illustrationSvg: HI_COMPARE_SVG
    },
    /* 肥（形声: 月＋巴） */
    {
      char: '肥',
      mode: 'phono',
      components: [
        { glyph: '月', label: 'にくづき（月）' },
        { glyph: '巴', label: 'ヒ（音）' }
      ],
      illustrationSvg: HI_FERTILE_SVG
    },
    /* 非（象形） */
    {
      char: '非',
      mode: 'pictograph',
      illustrationSvg: '<g data-origin-fit="1" transform="translate(19.4494 2.1178) scale(0.8056 0.9506)">' + HI_WING_SVG + '</g>'},
    /* 費（形声: 貝＋弗） */
    {
      char: '費',
      mode: 'phono',
      components: [
        { glyph: '貝', label: 'かい（貝）' },
        { glyph: '弗', label: 'ヒ（音）' }
      ],
      illustrationSvg: HI_COST_SVG
    },
    /* 備（形声: 亻＋𤰈） */
    {
      char: '備',
      mode: 'phono',
      components: [
        { glyph: '亻', label: 'にんべん（亻）' },
        { glyph: '𤰈', label: 'ビ（音）' }
      ],
      illustrationSvg: BI_PREPARE_SVG
    },
    /* 評（形声: 言＋平・部品合成） */
    {
      char: '評',
      mode: 'phono',
      components: [
        { glyph: '言', label: 'ごんべん（言）' },
        { glyph: '平', label: 'ヒョウ（音）' }
      ],
      illustrationParts: [
        { part: '言', box: { x: 6, y: 16, w: 74, h: 168 }, preserveAspectRatio: 'none' },
        { part: '平', box: { x: 84, y: 10, w: 106, h: 180 }, preserveAspectRatio: 'none' }
      ]
    },
    /* 貧（形声: 貝＋分） */
    {
      char: '貧',
      mode: 'phono',
      components: [
        { glyph: '貝', label: 'かい（貝）' },
        { glyph: '分', label: 'ヒン（音）' }
      ],
      illustrationSvg: '<g data-origin-fit="1" transform="translate(9.8586 -1.4837) scale(0.8557 1.0097)">' + HIN_POOR_SVG + '</g>'},
    /* 布（形声: 巾＋父） */
    {
      char: '布',
      mode: 'phono',
      components: [
        { glyph: '巾', label: 'はば（巾）' },
        { glyph: '父', label: 'フ（音）' }
      ],
      illustrationSvg: FU_CLOTH_SVG
    },
    /* 婦（形声: 女＋帚） */
    {
      char: '婦',
      mode: 'phono',
      components: [
        { glyph: '女', label: 'おんな（女）' },
        { glyph: '帚', label: 'フ（音）' }
      ],
      illustrationSvg: FU_WOMAN_SVG
    },
    /* 武（会意: 戈＋止） */
    {
      char: '武',
      mode: 'ideograph',
      components: [
        { glyph: '戈', label: 'ほこ（戈）' },
        { glyph: '止', label: '足（止）' }
      ],
      illustrationSvg: '<g data-origin-fit="1" transform="translate(3.816 8.0158) scale(0.78 0.9108)">' + BU_MARTIAL_SVG + '</g>'},
    /* 復（形声: 彳＋复） */
    {
      char: '復',
      mode: 'phono',
      components: [
        { glyph: '彳', label: 'ぎょうにんべん（彳）' },
        { glyph: '复', label: 'フク（音）' }
      ],
      illustrationSvg: FUKU_RETURN_SVG
    }
  );
})();
