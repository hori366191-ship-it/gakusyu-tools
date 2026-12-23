/* app17 v2 小6 バッチ 6-1（24字）
 * 形声: 遺・域・宇・映・沿・恩・拡・閣・割・株・巻・簡・机・揮・貴
 * 会意: 胃・異・延・灰・看・危
 * 象形: 我・革・干
 * 各字の最古古文字（甲骨文・金文・小篆・部品古文字）の姿勢・重心・シルエットに一致させた
 * 図鑑トーンSVG。統一パレット（和紙 / 水 / 葉 / 木・土 / 太陽 / 金 / 肌 / 岩 / 藍 / 桃）＋墨線 #3a332c。
 * 小4〜小6の部品古文字は共通パーツ未登録のため、全字を専用1枚絵（illustrationSvg）で描く。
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

  /* しずく形（左下がふくらんだ水滴） */
  function drop(cx, top, h) {
    var w = +(h * 0.42).toFixed(1);
    var b = top + h;
    var cy = +(top + h * 0.66).toFixed(1);
    return '<path d="M ' + cx + ' ' + top +
      ' C ' + (cx + w) + ' ' + (top + h * 0.34) + ' ' + (cx + w) + ' ' + (top + h * 0.56) + ' ' + (cx + w * 0.62) + ' ' + (top + h * 0.76) +
      ' C ' + (cx + w * 0.2) + ' ' + (b + 1) + ' ' + (cx - w * 0.82) + ' ' + (b - 2) + ' ' + (cx - w * 0.86) + ' ' + cy +
      ' C ' + (cx - w * 0.9) + ' ' + (top + h * 0.42) + ' ' + (cx - w * 0.36) + ' ' + (top + h * 0.2) + ' ' + cx + ' ' + top + ' Z" fill="#5fa8cc" stroke="#3a332c" stroke-width="4.2"/>';
  }

  /* =========================================================
     胃 — 金文「胃」: 食べ物をためる袋（田の格子）と、下に垂れる肉
     ========================================================= */
  var I_SVG = [
    '<g stroke-linecap="round" stroke-linejoin="round">',
    '  <!-- 胃袋: 上のふくらみ -->',
    '  <path d="M 100 16 C 124 38 138 64 138 86 C 138 104 122 112 100 112 C 78 112 62 104 62 86 C 62 64 76 38 100 16 Z" fill="#f8b195" stroke="#3a332c" stroke-width="5"/>',
    '  <!-- 田: 食べ物をためる格子 -->',
    '  <rect x="70" y="48" width="60" height="50" rx="12" fill="#fdfaf3" stroke="#3a332c" stroke-width="4.2"/>',
    '  <path d="M 100 50 L 100 96 M 72 73 L 128 73" fill="none" stroke="#3a332c" stroke-width="3.4"/>',
    '  <!-- 肉: 下にのびる胃袋の肉 -->',
    '  <path d="M 104 112 C 122 124 128 144 120 160 C 110 176 90 182 72 180 C 88 168 98 150 100 130 Z" fill="#e88c8c" stroke="#3a332c" stroke-width="4.8"/>',
    '  <path d="M 112 130 C 108 146 100 160 86 172 M 119 142 C 114 154 106 164 96 172" fill="none" stroke="#c45c5c" stroke-width="3"/>',
    '  ' + sparkle(160, 132, 4.6),
    '  ' + sparkle(40, 118, 4),
    '</g>'
  ].join('');

  /* =========================================================
     異 — 甲骨文「異」: 二つの穴のあいた頭（田）を両手で高くささげる人
     ========================================================= */
  var I_SVG_2 = [
    '<g stroke-linecap="round" stroke-linejoin="round">',
    '  <!-- 頭（田）: 二つの穴のあいた面 -->',
    '  <rect x="62" y="16" width="76" height="64" rx="18" fill="#f4dec2" stroke="#3a332c" stroke-width="5"/>',
    '  <ellipse cx="86" cy="36" rx="8" ry="8" fill="#fdfaf3" stroke="#3a332c" stroke-width="3.4"/>',
    '  <ellipse cx="114" cy="36" rx="8" ry="8" fill="#fdfaf3" stroke="#3a332c" stroke-width="3.4"/>',
    '  <ellipse cx="86" cy="58" rx="8" ry="8" fill="#fdfaf3" stroke="#3a332c" stroke-width="3.4"/>',
    '  <ellipse cx="114" cy="58" rx="8" ry="8" fill="#fdfaf3" stroke="#3a332c" stroke-width="3.4"/>',
    '  <!-- 両手で高くささげる -->',
    '  <path d="M 88 100 C 72 96 58 90 46 82" fill="none" stroke="#3a332c" stroke-width="12"/>',
    '  <path d="M 88 100 C 72 96 58 90 46 82" fill="none" stroke="#f4dec2" stroke-width="6"/>',
    '  <path d="M 112 100 C 128 96 142 92 154 86" fill="none" stroke="#3a332c" stroke-width="12"/>',
    '  <path d="M 112 100 C 128 96 142 92 154 86" fill="none" stroke="#f4dec2" stroke-width="6"/>',
    '  <circle cx="42" cy="80" r="9" fill="#f4dec2" stroke="#3a332c" stroke-width="4.4"/>',
    '  <circle cx="158" cy="83" r="9" fill="#f4dec2" stroke="#3a332c" stroke-width="4.4"/>',
    '  <!-- 胴と脚 -->',
    '  <path d="M 100 76 L 100 126" fill="none" stroke="#3a332c" stroke-width="12"/>',
    '  <path d="M 100 76 L 100 126" fill="none" stroke="#f4dec2" stroke-width="6"/>',
    '  <path d="M 100 124 C 92 144 84 160 76 176" fill="none" stroke="#3a332c" stroke-width="12"/>',
    '  <path d="M 100 124 C 92 144 84 160 76 176" fill="none" stroke="#f4dec2" stroke-width="6"/>',
    '  <path d="M 100 124 C 108 144 116 160 124 176" fill="none" stroke="#3a332c" stroke-width="12"/>',
    '  <path d="M 100 124 C 108 144 116 160 124 176" fill="none" stroke="#f4dec2" stroke-width="6"/>',
    '  <path d="M 70 177 L 84 178 M 118 178 L 132 177" fill="none" stroke="#3a332c" stroke-width="3.6"/>',
    '  ' + sparkle(176, 122, 4.4),
    '  ' + sparkle(24, 138, 4),
    '</g>'
  ].join('');

  /* =========================================================
     遺 — 部品古文字「辶＋貴」: 曲がりくねった道と、両手で運ぶ宝（貝）
     ========================================================= */
  var I_SVG_3 = [
    '<g stroke-linecap="round" stroke-linejoin="round">',
    '  <!-- 辶: 曲がりくねった道 -->',
    '  <path d="M 152 64 C 116 70 62 76 30 86" fill="none" stroke="#3a332c" stroke-width="19"/>',
    '  <path d="M 152 64 C 116 70 62 76 30 86" fill="none" stroke="#d4ab82" stroke-width="11"/>',
    '  <path d="M 96 72 C 68 84 44 96 22 104" fill="none" stroke="#3a332c" stroke-width="19"/>',
    '  <path d="M 96 72 C 68 84 44 96 22 104" fill="none" stroke="#d4ab82" stroke-width="11"/>',
    '  <path d="M 74 102 C 70 124 70 146 74 160 C 80 172 98 178 126 181 C 144 183 156 182 166 178" fill="none" stroke="#3a332c" stroke-width="19"/>',
    '  <path d="M 74 102 C 70 124 70 146 74 160 C 80 172 98 178 126 181 C 144 183 156 182 166 178" fill="none" stroke="#d4ab82" stroke-width="11"/>',
    '  <path d="M 74 102 C 70 124 70 146 74 160 C 80 172 98 178 126 181 C 144 183 156 182 166 178" fill="none" stroke="#fff6e8" stroke-width="2.8" stroke-dasharray="8 12"/>',
    '  <!-- 貴の上: 両手ですくう（臾） -->',
    '  <path d="M 100 56 C 98 40 104 28 116 24 C 126 22 132 30 128 40 C 124 48 114 54 106 58 Z" fill="#f4dec2" stroke="#3a332c" stroke-width="4.6"/>',
    '  <path d="M 114 31 C 118 33 122 36 125 41" fill="none" stroke="#3a332c" stroke-width="3"/>',
    '  <path d="M 170 56 C 172 40 166 28 154 24 C 144 22 138 30 142 40 C 146 48 156 54 164 58 Z" fill="#f4dec2" stroke="#3a332c" stroke-width="4.6"/>',
    '  <path d="M 156 31 C 152 33 148 36 145 41" fill="none" stroke="#3a332c" stroke-width="3"/>',
    '  <path d="M 104 62 C 118 54 152 54 166 62" fill="none" stroke="#3a332c" stroke-width="12"/>',
    '  <path d="M 104 62 C 118 54 152 54 166 62" fill="none" stroke="#e8b84b" stroke-width="6.4"/>',
    '  <!-- 貴の下: 宝物の貝がら（貝） -->',
    '  <rect x="112" y="72" width="50" height="82" rx="16" fill="#fae39e" stroke="#3a332c" stroke-width="5"/>',
    '  <path d="M 118 98 H 156 M 118 122 H 156" fill="none" stroke="#b58524" stroke-width="3.4"/>',
    '  <path d="M 126 152 L 122 170 M 148 152 L 152 170" fill="none" stroke="#3a332c" stroke-width="12"/>',
    '  <path d="M 126 152 L 122 170 M 148 152 L 152 170" fill="none" stroke="#fae39e" stroke-width="6.5"/>',
    '  ' + sparkle(40, 146, 4.4),
    '  ' + sparkle(172, 146, 4.4),
    '</g>'
  ].join('');

  /* =========================================================
     域 — 小篆「域」: 左に土を盛った柱（土）、右に口を戈で守る（或）
     ========================================================= */
  var I_SVG_4 = [
    '<g stroke-linecap="round" stroke-linejoin="round">',
    '  <!-- 土: 土を盛った柱 -->',
    '  <rect x="52" y="26" width="28" height="144" rx="14" fill="#9e6d43" stroke="#3a332c" stroke-width="5"/>',
    '  <path d="M 42 66 L 90 66 M 40 110 L 92 110" fill="none" stroke="#3a332c" stroke-width="12"/>',
    '  <path d="M 42 66 L 90 66 M 40 110 L 92 110" fill="none" stroke="#d4ab82" stroke-width="6.4"/>',
    '  <path d="M 58 28 C 56 20 62 12 68 10 C 72 18 68 24 64 30" fill="#68a365" stroke="#3a332c" stroke-width="4"/>',
    '  <!-- 口: 区画の囲い -->',
    '  <rect x="92" y="66" width="34" height="42" rx="8" fill="#fae39e" stroke="#3a332c" stroke-width="4.8"/>',
    '  <path d="M 86 112 L 130 112" fill="none" stroke="#b58524" stroke-width="5"/>',
    '  <!-- 戈: 区画を守るほこ -->',
    '  <path d="M 130 22 C 134 70 136 120 134 176" fill="none" stroke="#3a332c" stroke-width="14"/>',
    '  <path d="M 130 22 C 134 70 136 120 134 176" fill="none" stroke="#8e9aa3" stroke-width="7.5"/>',
    '  <path d="M 130 20 C 150 22 162 38 158 58 C 144 54 134 42 128 30 Z" fill="#cbd4db" stroke="#3a332c" stroke-width="4.8"/>',
    '  <path d="M 132 62 C 144 56 156 56 168 62 C 160 78 152 92 144 104" fill="none" stroke="#3a332c" stroke-width="12"/>',
    '  <path d="M 132 62 C 144 56 156 56 168 62 C 160 78 152 92 144 104" fill="none" stroke="#8e9aa3" stroke-width="6.4"/>',
    '  <path d="M 134 124 C 142 142 146 158 148 174" fill="none" stroke="#3a332c" stroke-width="12"/>',
    '  <path d="M 134 124 C 142 142 146 158 148 174" fill="none" stroke="#8e9aa3" stroke-width="6.4"/>',
    '</g>'
  ].join('');

  /* =========================================================
     宇 — 部品古文字「宀＋于」: 屋根と、その下でのびる曲がった梁
     ========================================================= */
  var I_SVG_5 = [
    '<g stroke-linecap="round" stroke-linejoin="round">',
    '  <!-- 宀: 屋根 -->',
    '  <path d="M 74 74 L 74 48 C 82 34 92 22 100 12 C 108 22 118 34 126 48 L 126 74" fill="none" stroke="#3a332c" stroke-width="16"/>',
    '  <path d="M 74 74 L 74 48 C 82 34 92 22 100 12 C 108 22 118 34 126 48 L 126 74" fill="none" stroke="#9e6d43" stroke-width="9"/>',
    '  <path d="M 100 14 L 100 28" fill="none" stroke="#6b4527" stroke-width="3.2"/>',
    '  <rect x="88" y="80" width="24" height="10" rx="5" fill="#e8b84b" stroke="#3a332c" stroke-width="4.4"/>',
    '  <!-- 于: 屋根の下の曲がった梁 -->',
    '  <path d="M 68 98 C 92 100 118 102 142 106" fill="none" stroke="#3a332c" stroke-width="14"/>',
    '  <path d="M 68 98 C 92 100 118 102 142 106" fill="none" stroke="#9fc3e0" stroke-width="7.6"/>',
    '  <path d="M 62 118 C 90 122 120 126 148 130" fill="none" stroke="#3a332c" stroke-width="14"/>',
    '  <path d="M 62 118 C 90 122 120 126 148 130" fill="none" stroke="#9fc3e0" stroke-width="7.6"/>',
    '  <path d="M 104 102 C 104 118 106 132 112 146 C 118 162 126 174 138 184" fill="none" stroke="#3a332c" stroke-width="14"/>',
    '  <path d="M 104 102 C 104 118 106 132 112 146 C 118 162 126 174 138 184" fill="none" stroke="#9fc3e0" stroke-width="7.6"/>',
    '  ' + sparkle(44, 148, 4.4),
    '  ' + sparkle(166, 140, 4),
    '</g>'
  ].join('');

  /* =========================================================
     映 — 部品古文字「日＋央」: 左に小さな太陽、右にえり（よこぎ）を着た人
     ========================================================= */
  var I_SVG_6 = [
    '<g stroke-linecap="round" stroke-linejoin="round">',
    '  <!-- 日: たいよう -->',
    '  <path d="M 40 68 L 40 58 M 40 124 L 40 134 M 22 96 L 16 96 M 26 78 L 20 72 M 26 114 L 20 120" fill="none" stroke="#e8b84b" stroke-width="4.4"/>',
    '  <circle cx="40" cy="96" r="22" fill="#e36846" stroke="#3a332c" stroke-width="5"/>',
    '  <circle cx="40" cy="96" r="7" fill="#fae39e" stroke="#3a332c" stroke-width="3.2"/>',
    '  <!-- 央: えりのある服を着た人 -->',
    '  <path d="M 104 74 C 98 58 100 42 112 30" fill="none" stroke="#3a332c" stroke-width="13"/>',
    '  <path d="M 104 74 C 98 58 100 42 112 30" fill="none" stroke="#9fc3e0" stroke-width="7"/>',
    '  <path d="M 152 76 C 158 60 156 44 144 30" fill="none" stroke="#3a332c" stroke-width="13"/>',
    '  <path d="M 152 76 C 158 60 156 44 144 30" fill="none" stroke="#9fc3e0" stroke-width="7"/>',
    '  <path d="M 106 68 C 118 64 130 64 142 68" fill="none" stroke="#3a332c" stroke-width="13"/>',
    '  <path d="M 106 68 C 118 64 130 64 142 68" fill="none" stroke="#9fc3e0" stroke-width="7"/>',
    '  <circle cx="125" cy="54" r="13" fill="#f4dec2" stroke="#3a332c" stroke-width="4.8"/>',
    '  <path d="M 125 70 C 110 80 96 90 84 102" fill="none" stroke="#3a332c" stroke-width="12"/>',
    '  <path d="M 125 70 C 110 80 96 90 84 102" fill="none" stroke="#9fc3e0" stroke-width="6"/>',
    '  <path d="M 125 70 C 140 80 154 92 164 106" fill="none" stroke="#3a332c" stroke-width="12"/>',
    '  <path d="M 125 70 C 140 80 154 92 164 106" fill="none" stroke="#9fc3e0" stroke-width="6"/>',
    '  <path d="M 125 70 L 125 116" fill="none" stroke="#3a332c" stroke-width="13"/>',
    '  <path d="M 125 70 L 125 116" fill="none" stroke="#9fc3e0" stroke-width="7"/>',
    '  <path d="M 125 114 C 116 132 106 148 96 162" fill="none" stroke="#3a332c" stroke-width="12"/>',
    '  <path d="M 125 114 C 116 132 106 148 96 162" fill="none" stroke="#9fc3e0" stroke-width="6"/>',
    '  <path d="M 125 114 C 134 132 142 148 150 162" fill="none" stroke="#3a332c" stroke-width="12"/>',
    '  <path d="M 125 114 C 134 132 142 148 150 162" fill="none" stroke="#9fc3e0" stroke-width="6"/>',
    '</g>'
  ].join('');

  /* =========================================================
     延 — 金文「延」: 長くのびる道（廴）と、進む足あと（正）
     ========================================================= */
  var I_SVG_7 = [
    '<g stroke-linecap="round" stroke-linejoin="round">',
    '  <!-- 止: 踏み出す足あと -->',
    '  <path d="M 63 29 C 58 32 53.28 45 54.2 56 C 54.9 63 57.5 68 60.5 67.6 C 63.8 64 67.3 53 67.4 44 C 67.5 36 65.8 31 63 29 Z" fill="#f4a6b8" stroke="#3a332c" stroke-width="4.6"/>',
    '  <path d="M 61.5 38 C 58.5 42 56.5 50 57 57 C 57.6 61 59.5 63.5 61 63 C 63 60 65 52 65 45 C 65 41 63.5 38.5 61.5 38 Z" fill="#fad0d0"/>',
    '  <circle cx="60.5" cy="36" r="2.2" fill="#fff6e8" stroke="#c45c5c" stroke-width="2"/>',
    '  <circle cx="63" cy="40" r="2.2" fill="#fff6e8" stroke="#c45c5c" stroke-width="2"/>',
    '  <circle cx="64.5" cy="44.5" r="2" fill="#fff6e8" stroke="#c45c5c" stroke-width="2"/>',
    '  <!-- 廴: のびていく道すじ -->',
    '  <path d="M 78 18.85 C 79 36 81 54 84 70" fill="none" stroke="#3a332c" stroke-width="14"/>',
    '  <path d="M 78 18.85 C 79 36 81 54 84 70" fill="none" stroke="#f0c766" stroke-width="8"/>',
    '  <path d="M 106 27 C 99 42 91 57 84 70" fill="none" stroke="#3a332c" stroke-width="14"/>',
    '  <path d="M 106 27 C 99 42 91 57 84 70" fill="none" stroke="#f0c766" stroke-width="8"/>',
    '  <path d="M 84 70 C 87 90 90 110 94 128 C 96 136 100 142 106 146" fill="none" stroke="#3a332c" stroke-width="15"/>',
    '  <path d="M 84 70 C 87 90 90 110 94 128 C 96 136 100 142 106 146" fill="none" stroke="#f0c766" stroke-width="8.8"/>',
    '  <path d="M 66.5 96 C 73 113 84 128 98 141 C 112 152 130 158.5 146.7 158.9" fill="none" stroke="#3a332c" stroke-width="16"/>',
    '  <path d="M 66.5 96 C 73 113 84 128 98 141 C 112 152 130 158.5 146.7 158.9" fill="none" stroke="#f0c766" stroke-width="9.4"/>',
    '  <path d="M 71 149 C 80 158 94 166 110 170 C 124 173 138 169 145 163" fill="none" stroke="#3a332c" stroke-width="15"/>',
    '  <path d="M 71 149 C 80 158 94 166 110 170 C 124 173 138 169 145 163" fill="none" stroke="#f0c766" stroke-width="8.8"/>',
    '  <path d="M 69 125 C 67 140 68 160 70.5 181.15" fill="none" stroke="#3a332c" stroke-width="14"/>',
    '  <path d="M 69 125 C 67 140 68 160 70.5 181.15" fill="none" stroke="#f0c766" stroke-width="8"/>',
    '  <!-- 道の中央線（白い破線） -->',
    '  <path d="M 84 74 C 87 94 90 112 94 130 M 70 100 C 77 118 89 134 104 146 C 118 156 132 160 143 160 M 74 152 C 84 161 98 167 112 170 M 69 130 C 68 146 69 163 70.5 178" fill="none" stroke="#fff6e8" stroke-width="2.6" stroke-dasharray="6 8"/>',
    '  <!-- 足あとのまわりの陽だまり -->',
    '  ' + sparkle(120, 40, 3.6),
    '  ' + sparkle(58, 92, 3.2),
    '</g>',
  ].join('');

  /* =========================================================
     沿 — 部品古文字「氵＋八＋口」: 水のしずく、谷の八、水をたたえる口
     ========================================================= */
  var I_SVG_8 = [
    '<g stroke-linecap="round" stroke-linejoin="round">',
    '  <!-- 氵: 三つのしずく -->',
    '  ' + drop(31, 64, 26),
    '  ' + drop(33, 92, 26),
    '  ' + drop(29, 120, 26),
    '  <!-- 八: 谷の分かれ道 -->',
    '  <path d="M 104 14 C 108 32 114 50 122 66" fill="none" stroke="#3a332c" stroke-width="14"/>',
    '  <path d="M 104 14 C 108 32 114 50 122 66" fill="none" stroke="#5fa8cc" stroke-width="8"/>',
    '  <path d="M 140 14 C 137 32 132 50 126 66" fill="none" stroke="#3a332c" stroke-width="14"/>',
    '  <path d="M 140 14 C 137 32 132 50 126 66" fill="none" stroke="#5fa8cc" stroke-width="8"/>',
    '  <!-- 口: 水をたたえる河口 -->',
    '  <path d="M 100 90 L 100 156 C 100 172 112 180 128 180 C 144 180 156 172 156 156 L 156 90" fill="#bce2f2" stroke="#3a332c" stroke-width="5"/>',
    '  <path d="M 102 134 L 154 134" fill="none" stroke="#3a332c" stroke-width="11"/>',
    '  <path d="M 102 134 L 154 134" fill="none" stroke="#bce2f2" stroke-width="5.8"/>',
    '  <path d="M 112 110 C 122 106 134 106 144 110" fill="none" stroke="#357396" stroke-width="3.2"/>',
    '  <path d="M 112 158 C 122 162 134 162 144 158" fill="none" stroke="#357396" stroke-width="3.2"/>',
    '</g>'
  ].join('');

  /* =========================================================
     恩 — 部品古文字「因＋心」: むしろの上の人と、下のこころ
     ========================================================= */
  var I_SVG_9 = [
    '<g stroke-linecap="round" stroke-linejoin="round">',
    '  <!-- 因: むしろの上の人 -->',
    '  <rect x="58" y="10" width="84" height="90" rx="18" fill="#fae39e" stroke="#3a332c" stroke-width="5"/>',
    '  <path d="M 68 32 C 84 26 116 26 132 32 M 68 76 C 84 82 116 82 132 76" fill="none" stroke="#b58524" stroke-width="3"/>',
    '  <circle cx="100" cy="34" r="11" fill="#f4dec2" stroke="#3a332c" stroke-width="4.4"/>',
    '  <path d="M 100 48 C 88 46 76 42 66 38" fill="none" stroke="#3a332c" stroke-width="10"/>',
    '  <path d="M 100 48 C 88 46 76 42 66 38" fill="none" stroke="#f4dec2" stroke-width="5.2"/>',
    '  <path d="M 100 48 C 112 46 124 42 134 38" fill="none" stroke="#3a332c" stroke-width="10"/>',
    '  <path d="M 100 48 C 112 46 124 42 134 38" fill="none" stroke="#f4dec2" stroke-width="5.2"/>',
    '  <path d="M 100 48 L 100 88" fill="none" stroke="#3a332c" stroke-width="11"/>',
    '  <path d="M 100 48 L 100 88" fill="none" stroke="#f4dec2" stroke-width="5.8"/>',
    '  <path d="M 100 86 C 92 90 84 94 76 96" fill="none" stroke="#3a332c" stroke-width="10"/>',
    '  <path d="M 100 86 C 92 90 84 94 76 96" fill="none" stroke="#f4dec2" stroke-width="5.2"/>',
    '  <path d="M 100 86 C 108 90 116 94 124 96" fill="none" stroke="#3a332c" stroke-width="10"/>',
    '  <path d="M 100 86 C 108 90 116 94 124 96" fill="none" stroke="#f4dec2" stroke-width="5.2"/>',
    '  <!-- 心: こころ -->',
    '  <path d="M 100 104 C 86 126 56 130 54 152 C 52 170 78 178 100 182 C 122 178 148 170 146 152 C 144 130 114 126 100 104 Z" fill="#e36846" stroke="#3a332c" stroke-width="5"/>',
    '  <path d="M 80 146 C 88 138 98 136 108 140" fill="none" stroke="#f8b195" stroke-width="4.2"/>',
    '  ' + sparkle(36, 140, 4.2),
    '  ' + sparkle(166, 136, 4.2),
    '</g>'
  ].join('');

  /* =========================================================
     我 — 甲骨文「我」: 刃がぎざぎざに欠けた、大ぶりの武器（ほこ）
     ========================================================= */
  var I_SVG_10 = [
    '<g stroke-linecap="round" stroke-linejoin="round">',
    '  <!-- 柄 -->',
    '  <path d="M 118 22 C 118 70 116 130 112 182" fill="none" stroke="#3a332c" stroke-width="17"/>',
    '  <path d="M 118 22 C 118 70 116 130 112 182" fill="none" stroke="#9e6d43" stroke-width="9.5"/>',
    '  <path d="M 118 26 C 132 20 146 16 158 14" fill="none" stroke="#3a332c" stroke-width="13"/>',
    '  <path d="M 118 26 C 132 20 146 16 158 14" fill="none" stroke="#9e6d43" stroke-width="6.8"/>',
    '  <!-- 刃: 三つの歯 -->',
    '  <path d="M 112 36 C 86 30 58 32 34 38 C 34 46 58 50 84 50 C 96 50 106 48 112 46 Z" fill="#8e9aa3" stroke="#3a332c" stroke-width="4.8"/>',
    '  <path d="M 112 76 C 84 70 56 72 30 80 C 30 88 56 92 82 92 C 96 92 106 90 112 88 Z" fill="#8e9aa3" stroke="#3a332c" stroke-width="4.8"/>',
    '  <path d="M 110 114 C 82 108 56 112 32 120 C 32 128 56 132 80 130 C 94 128 104 126 110 124 Z" fill="#8e9aa3" stroke="#3a332c" stroke-width="4.8"/>',
    '  <path d="M 100 40 C 78 38 58 38 42 42 M 100 80 C 76 78 56 80 40 84" fill="none" stroke="#cbd4db" stroke-width="3"/>',
    '  <ellipse cx="112" cy="176" rx="16" ry="8" fill="#9e6d43" stroke="#3a332c" stroke-width="4.4"/>',
    '  ' + sparkle(176, 104, 4.4),
    '  ' + sparkle(24, 158, 4),
    '</g>'
  ].join('');

  /* =========================================================
     灰 — 小篆「灰」: がけ（厂）の下で燃える火
     ========================================================= */
  var I_SVG_11 = [
    '<g stroke-linecap="round" stroke-linejoin="round">',
    '  <!-- 厂: がけ -->',
    '  <path d="M 38 26 C 70 14 124 12 172 22 C 180 24 184 34 178 42 C 170 50 156 46 144 42 C 116 36 86 36 64 44 C 54 48 44 54 36 58 C 28 48 30 34 38 26 Z" fill="#8e9aa3" stroke="#3a332c" stroke-width="5"/>',
    '  <path d="M 32 70 C 52 62 72 64 90 78 C 74 90 50 94 30 86 Z" fill="#cbd4db" stroke="#3a332c" stroke-width="4.6"/>',
    '  <!-- 火: 燃える火 -->',
    '  <path d="M 96 186 C 72 176 64 152 78 130 C 76 146 84 154 92 156 C 84 134 94 110 114 98 C 106 116 114 128 122 134 C 132 124 146 122 154 128 C 142 134 138 146 140 156 C 154 152 164 162 158 174 C 152 184 128 188 96 186 Z" fill="#e36846" stroke="#3a332c" stroke-width="5"/>',
    '  <path d="M 98 174 C 86 168 82 156 90 146 C 90 154 96 158 102 158 C 100 148 108 138 120 134 C 116 144 122 152 128 154 C 136 148 144 152 144 160 C 138 170 120 176 98 174 Z" fill="#e8b84b" stroke="#3a332c" stroke-width="3.6"/>',
    '  <!-- 灰の粉 -->',
    '  <path d="M 46 180 C 52 174 64 174 70 180 M 148 180 C 154 174 164 174 170 180" fill="none" stroke="#fdfaf3" stroke-width="4"/>',
    '  ' + sparkle(176, 52, 4.2),
    '</g>'
  ].join('');

  /* =========================================================
     拡 — 部品古文字「扌＋広」: 手をひろげ、屋根（崖）を広げる
     ========================================================= */
  var I_SVG_12 = [
    '<g stroke-linecap="round" stroke-linejoin="round">',
    '  <!-- 扌: 手 -->',
    '  <path d="M 34 58 C 24 48 18 38 16 26" fill="none" stroke="#3a332c" stroke-width="12"/>',
    '  <path d="M 34 58 C 24 48 18 38 16 26" fill="none" stroke="#f4dec2" stroke-width="6.4"/>',
    '  <path d="M 34 56 C 34 40 36 28 40 16" fill="none" stroke="#3a332c" stroke-width="12"/>',
    '  <path d="M 34 56 C 34 40 36 28 40 16" fill="none" stroke="#f4dec2" stroke-width="6.4"/>',
    '  <path d="M 36 60 C 46 50 52 38 55 26" fill="none" stroke="#3a332c" stroke-width="12"/>',
    '  <path d="M 36 60 C 46 50 52 38 55 26" fill="none" stroke="#f4dec2" stroke-width="6.4"/>',
    '  <circle cx="34" cy="60" r="12" fill="#f4dec2" stroke="#3a332c" stroke-width="4.6"/>',
    '  <path d="M 34 72 C 32 100 32 134 34 172" fill="none" stroke="#3a332c" stroke-width="15"/>',
    '  <path d="M 34 72 C 32 100 32 134 34 172" fill="none" stroke="#f4dec2" stroke-width="8"/>',
    '  <!-- 広: 大きく広がる屋根 -->',
    '  <path d="M 124 32 C 140 54 152 80 158 112 C 152 122 144 134 142 150 C 132 150 122 146 116 140 C 112 130 112 120 114 110 C 106 96 100 78 98 58 C 106 48 116 40 124 32 Z" fill="#9e6d43" stroke="#3a332c" stroke-width="5"/>',
    '  <path d="M 124 52 C 122 74 120 94 118 110" fill="none" stroke="#6b4527" stroke-width="3.2"/>',
    '  <!-- 厶: 屋根の下の小さなくるり -->',
    '  <path d="M 138 62 C 126 68 118 78 122 88 C 126 96 136 92 140 82 C 136 100 128 122 122 142 C 116 154 110 162 106 170" fill="none" stroke="#3a332c" stroke-width="13"/>',
    '  <path d="M 138 62 C 126 68 118 78 122 88 C 126 96 136 92 140 82 C 136 100 128 122 122 142 C 116 154 110 162 106 170" fill="none" stroke="#9fc3e0" stroke-width="7.4"/>',
    '  ' + sparkle(64, 108, 4.2),
    '</g>'
  ].join('');

  /* =========================================================
     革 — 甲骨文「革」: 角のある獣の皮を広げ、毛を取ってなめす形
     ========================================================= */
  var I_SVG_13 = [
    '<g stroke-linecap="round" stroke-linejoin="round">',
    '  <!-- 皮を広げた形 -->',
    '  <path d="M 100 22 C 90 12 78 14 76 26 C 68 22 58 26 58 36 C 58 46 66 50 74 52 C 58 56 48 66 48 78 C 48 90 58 96 70 96 C 66 110 68 126 78 138 C 70 150 62 162 50 172 C 70 180 88 176 100 162 C 112 176 130 180 150 172 C 138 162 130 150 122 138 C 132 126 134 110 130 96 C 142 96 152 90 152 78 C 152 66 142 56 126 52 C 134 50 142 46 142 36 C 142 26 132 22 124 26 C 122 14 110 12 100 22 Z" fill="#d4ab82" stroke="#3a332c" stroke-width="5"/>',
    '  <!-- 角（頭） -->',
    '  <path d="M 86 28 C 82 22 88 17 94 22 M 114 28 C 118 22 112 17 106 22" fill="none" stroke="#3a332c" stroke-width="8.4"/>',
    '  <path d="M 86 28 C 82 22 88 17 94 22 M 114 28 C 118 22 112 17 106 22" fill="none" stroke="#d4ab82" stroke-width="4.2"/>',
    '  <!-- 皮の穴（左右） -->',
    '  <ellipse cx="86" cy="76" rx="9" ry="13" fill="#fdfaf3" stroke="#3a332c" stroke-width="4.2"/>',
    '  <ellipse cx="114" cy="76" rx="9" ry="13" fill="#fdfaf3" stroke="#3a332c" stroke-width="4.2"/>',
    '  <path d="M 100 50 L 100 150" fill="none" stroke="#9e6d43" stroke-width="3.4"/>',
    '  <path d="M 90 114 C 96 110 104 110 110 114" fill="none" stroke="#9e6d43" stroke-width="3.2"/>',
    '  <!-- 尾 -->',
    '  <path d="M 100 162 C 112 170 122 176 134 181" fill="none" stroke="#3a332c" stroke-width="11"/>',
    '  <path d="M 100 162 C 112 170 122 176 134 181" fill="none" stroke="#d4ab82" stroke-width="5.8"/>',
    '  ' + sparkle(168, 112, 4.2),
    '</g>'
  ].join('');

  /* =========================================================
     閣 — 小篆「閣」: 左の扉と右の扉（門）のなかの「各」
     ========================================================= */
  var I_SVG_14 = [
    '<g stroke-linecap="round" stroke-linejoin="round">',
    '  <!-- 門: 門柱 -->',
    '  <rect x="60" y="20" width="16" height="164" rx="8" fill="#9e6d43" stroke="#3a332c" stroke-width="5"/>',
    '  <rect x="134" y="20" width="16" height="164" rx="8" fill="#9e6d43" stroke="#3a332c" stroke-width="5"/>',
    '  <!-- 門: 左右の扉 -->',
    '  <rect x="38" y="30" width="30" height="62" rx="9" fill="#d4ab82" stroke="#3a332c" stroke-width="4.8"/>',
    '  <rect x="142" y="30" width="30" height="62" rx="9" fill="#d4ab82" stroke="#3a332c" stroke-width="4.8"/>',
    '  <path d="M 42 52 H 64 M 42 74 H 64 M 146 52 H 168 M 146 74 H 168" fill="none" stroke="#6b4527" stroke-width="3.2"/>',
    '  <!-- 各: 夂と口 -->',
    '  <path d="M 116 92 C 106 108 94 118 82 124" fill="none" stroke="#3a332c" stroke-width="12"/>',
    '  <path d="M 116 92 C 106 108 94 118 82 124" fill="none" stroke="#e88c8c" stroke-width="6.4"/>',
    '  <path d="M 84 118 C 100 130 116 134 130 130" fill="none" stroke="#3a332c" stroke-width="12"/>',
    '  <path d="M 84 118 C 100 130 116 134 130 130" fill="none" stroke="#e88c8c" stroke-width="6.4"/>',
    '  <rect x="88" y="138" width="38" height="40" rx="8" fill="#fae39e" stroke="#3a332c" stroke-width="4.8"/>',
    '  ' + sparkle(24, 116, 4),
    '  ' + sparkle(176, 116, 4),
    '</g>'
  ].join('');

  /* =========================================================
     割 — 小篆「割」: 屋根の下に積んだ刀（害）と、横にのびる刀（刂）
     ========================================================= */
  var I_SVG_15 = [
    '<g stroke-linecap="round" stroke-linejoin="round">',
    '  <!-- 宀: 屋根 -->',
    '  <path d="M 84 14 C 104 14 122 20 134 30 C 138 36 140 44 136 50 C 130 46 122 44 114 42 C 104 40 94 40 84 40 C 74 40 64 40 54 42 C 46 44 38 46 32 50 C 28 44 30 36 34 30 C 46 20 64 14 84 14 Z" fill="#9e6d43" stroke="#3a332c" stroke-width="4.8"/>',
    '  <!-- 害: 縦の柱と三つの横木 -->',
    '  <path d="M 84 48 L 84 112" fill="none" stroke="#3a332c" stroke-width="12"/>',
    '  <path d="M 84 48 L 84 112" fill="none" stroke="#d4ab82" stroke-width="6.4"/>',
    '  <path d="M 58 62 L 110 62 M 62 82 L 106 82 M 66 102 L 102 102" fill="none" stroke="#3a332c" stroke-width="11"/>',
    '  <path d="M 58 62 L 110 62 M 62 82 L 106 82 M 66 102 L 102 102" fill="none" stroke="#d4ab82" stroke-width="5.8"/>',
    '  <rect x="62" y="112" width="44" height="42" rx="8" fill="#d4ab82" stroke="#3a332c" stroke-width="4.8"/>',
    '  <!-- 刂: 刀 -->',
    '  <path d="M 130 170 C 134 130 136 84 136 40 C 144 52 146 68 144 90 C 142 120 140 150 138 172 Z" fill="#cbd4db" stroke="#3a332c" stroke-width="4.6"/>',
    '  <path d="M 160 56 C 164 94 164 136 156 174" fill="none" stroke="#3a332c" stroke-width="13"/>',
    '  <path d="M 160 56 C 164 94 164 136 156 174" fill="none" stroke="#cbd4db" stroke-width="7"/>',
    '  ' + sparkle(28, 150, 4.2),
    '</g>'
  ].join('');

  /* =========================================================
     株 — 部品古文字「木＋朱」: ふつうの木と、赤い心材の木
     ========================================================= */
  var I_SVG_16 = [
    '<g stroke-linecap="round" stroke-linejoin="round">',
    '  <!-- 木: 木 -->',
    '  <path d="M 38 62 C 34 100 34 142 38 182" fill="none" stroke="#3a332c" stroke-width="15"/>',
    '  <path d="M 38 62 C 34 100 34 142 38 182" fill="none" stroke="#9e6d43" stroke-width="8.5"/>',
    '  <path d="M 38 74 C 28 60 20 48 16 34" fill="none" stroke="#3a332c" stroke-width="12"/>',
    '  <path d="M 38 74 C 28 60 20 48 16 34" fill="none" stroke="#9e6d43" stroke-width="6.4"/>',
    '  <path d="M 38 74 C 46 58 56 46 64 34" fill="none" stroke="#3a332c" stroke-width="12"/>',
    '  <path d="M 38 74 C 46 58 56 46 64 34" fill="none" stroke="#9e6d43" stroke-width="6.4"/>',
    '  <path d="M 38 166 C 28 174 20 178 12 182" fill="none" stroke="#3a332c" stroke-width="12"/>',
    '  <path d="M 38 166 C 28 174 20 178 12 182" fill="none" stroke="#9e6d43" stroke-width="6.4"/>',
    '  <path d="M 38 166 C 46 174 54 178 62 182" fill="none" stroke="#3a332c" stroke-width="12"/>',
    '  <path d="M 38 166 C 46 174 54 178 62 182" fill="none" stroke="#9e6d43" stroke-width="6.4"/>',
    '  <circle cx="18" cy="30" r="8" fill="#68a365" stroke="#3a332c" stroke-width="4"/>',
    '  <circle cx="62" cy="30" r="8" fill="#68a365" stroke="#3a332c" stroke-width="4"/>',
    '  <!-- 朱: 赤い心材の木 -->',
    '  <path d="M 136 48 C 132 92 134 142 140 182" fill="none" stroke="#3a332c" stroke-width="15"/>',
    '  <path d="M 136 48 C 132 92 134 142 140 182" fill="none" stroke="#c4452b" stroke-width="8.5"/>',
    '  <path d="M 136 78 C 124 62 114 50 106 36" fill="none" stroke="#3a332c" stroke-width="12"/>',
    '  <path d="M 136 78 C 124 62 114 50 106 36" fill="none" stroke="#c4452b" stroke-width="6.4"/>',
    '  <path d="M 136 78 C 148 62 158 52 172 42" fill="none" stroke="#3a332c" stroke-width="12"/>',
    '  <path d="M 136 78 C 148 62 158 52 172 42" fill="none" stroke="#c4452b" stroke-width="6.4"/>',
    '  <path d="M 136 18 C 150 28 156 40 148 50 C 138 54 128 50 122 44 C 118 34 124 24 136 18 Z" fill="#e36846" stroke="#3a332c" stroke-width="4.8"/>',
    '  <path d="M 138 168 C 126 176 114 180 104 184" fill="none" stroke="#3a332c" stroke-width="12"/>',
    '  <path d="M 138 168 C 126 176 114 180 104 184" fill="none" stroke="#c4452b" stroke-width="6.4"/>',
    '  <path d="M 138 168 C 150 176 162 180 174 184" fill="none" stroke="#3a332c" stroke-width="12"/>',
    '  <path d="M 138 168 C 150 176 162 180 174 184" fill="none" stroke="#c4452b" stroke-width="6.4"/>',
    '  ' + sparkle(100, 140, 4),
    '</g>'
  ].join('');

  /* =========================================================
     干 — 甲骨文「干」: 両はしに横木をつけた、身を守るほこ（盾）
     ========================================================= */
  var I_SVG_17 = [
    '<g stroke-linecap="round" stroke-linejoin="round">',
    '  <!-- 二股の先 -->',
    '  <path d="M 96 80 C 82 62 68 42 58 22" fill="none" stroke="#3a332c" stroke-width="16"/>',
    '  <path d="M 96 80 C 82 62 68 42 58 22" fill="none" stroke="#9e6d43" stroke-width="9"/>',
    '  <path d="M 96 80 C 110 62 126 44 142 24" fill="none" stroke="#3a332c" stroke-width="16"/>',
    '  <path d="M 96 80 C 110 62 126 44 142 24" fill="none" stroke="#9e6d43" stroke-width="9"/>',
    '  <!-- 横木 -->',
    '  <path d="M 62 100 C 84 94 110 94 130 100" fill="none" stroke="#3a332c" stroke-width="15"/>',
    '  <path d="M 62 100 C 84 94 110 94 130 100" fill="none" stroke="#d4ab82" stroke-width="8.4"/>',
    '  <!-- 柄 -->',
    '  <path d="M 96 78 L 98 180" fill="none" stroke="#3a332c" stroke-width="17"/>',
    '  <path d="M 96 78 L 98 180" fill="none" stroke="#9e6d43" stroke-width="9.5"/>',
    '  <path d="M 94 86 C 92 118 92 150 95 174" fill="none" stroke="#d4ab82" stroke-width="2.8"/>',
    '  <ellipse cx="98" cy="180" rx="14" ry="6" fill="#9e6d43" stroke="#3a332c" stroke-width="4"/>',
    '  ' + sparkle(160, 118, 4.4),
    '  ' + sparkle(32, 140, 4),
    '</g>'
  ].join('');

  /* =========================================================
     巻 — 部品古文字「八＋夫＋己」: 結びひもの両端、巻物の軸、巻き終わりのくるり
     ========================================================= */
  var I_SVG_18 = [
    '<g stroke-linecap="round" stroke-linejoin="round">',
    '  <!-- 八: 結びひもの両端 -->',
    '  <path d="M 100 50 C 96 38 92 28 90 16" fill="none" stroke="#3a332c" stroke-width="11"/>',
    '  <path d="M 100 50 C 96 38 92 28 90 16" fill="none" stroke="#e88c8c" stroke-width="5.8"/>',
    '  <path d="M 104 50 C 110 38 116 28 120 16" fill="none" stroke="#3a332c" stroke-width="11"/>',
    '  <path d="M 104 50 C 110 38 116 28 120 16" fill="none" stroke="#e88c8c" stroke-width="5.8"/>',
    '  <!-- 夫: 巻物 -->',
    '  <rect x="58" y="56" width="86" height="58" rx="16" fill="#fae39e" stroke="#3a332c" stroke-width="5"/>',
    '  <path d="M 68 72 H 134 M 68 98 H 134" fill="none" stroke="#b58524" stroke-width="3.2"/>',
    '  <rect x="92" y="52" width="18" height="66" rx="6" fill="#e88c8c" stroke="#3a332c" stroke-width="4.2"/>',
    '  <circle cx="101" cy="52" r="9" fill="#e88c8c" stroke="#3a332c" stroke-width="4"/>',
    '  <!-- 己: 巻き終わりのくるり -->',
    '  <path d="M 136 134 C 120 126 92 128 78 138 C 68 146 74 158 90 162 L 128 162 C 138 162 142 172 132 178 C 118 186 92 186 78 180" fill="none" stroke="#3a332c" stroke-width="16"/>',
    '  <path d="M 136 134 C 120 126 92 128 78 138 C 68 146 74 158 90 162 L 128 162 C 138 162 142 172 132 178 C 118 186 92 186 78 180" fill="none" stroke="#fae39e" stroke-width="8.8"/>',
    '  ' + sparkle(30, 96, 4.2),
    '  ' + sparkle(172, 100, 4.2),
    '</g>'
  ].join('');

  /* =========================================================
     看 — 小篆「看」: 手をかざして、遠くのもの（目）をじっと見る
     ========================================================= */
  var I_SVG_19 = [
    '<g stroke-linecap="round" stroke-linejoin="round">',
    '  <!-- 手: 目にかざす手 -->',
    '  <path d="M 92 64 C 84 50 78 36 76 18" fill="none" stroke="#3a332c" stroke-width="12"/>',
    '  <path d="M 92 64 C 84 50 78 36 76 18" fill="none" stroke="#f4dec2" stroke-width="6.4"/>',
    '  <path d="M 100 60 C 100 42 104 26 112 12" fill="none" stroke="#3a332c" stroke-width="12"/>',
    '  <path d="M 100 60 C 100 42 104 26 112 12" fill="none" stroke="#f4dec2" stroke-width="6.4"/>',
    '  <path d="M 110 66 C 122 52 134 40 146 30" fill="none" stroke="#3a332c" stroke-width="12"/>',
    '  <path d="M 110 66 C 122 52 134 40 146 30" fill="none" stroke="#f4dec2" stroke-width="6.4"/>',
    '  <path d="M 88 82 C 74 78 60 72 48 64" fill="none" stroke="#3a332c" stroke-width="12"/>',
    '  <path d="M 88 82 C 74 78 60 72 48 64" fill="none" stroke="#f4dec2" stroke-width="6.4"/>',
    '  <circle cx="104" cy="78" r="17" fill="#f4dec2" stroke="#3a332c" stroke-width="4.8"/>',
    '  <path d="M 104 94 C 106 100 108 104 112 108" fill="none" stroke="#3a332c" stroke-width="13"/>',
    '  <path d="M 104 94 C 106 100 108 104 112 108" fill="none" stroke="#f4dec2" stroke-width="7"/>',
    '  <!-- 目: じっと見る目 -->',
    '  <ellipse cx="112" cy="136" rx="24" ry="32" fill="#fdfaf3" stroke="#3a332c" stroke-width="5"/>',
    '  <circle cx="112" cy="138" r="10" fill="#3a332c"/>',
    '  <circle cx="108" cy="134" r="3.6" fill="#fdfaf3"/>',
    '  <path d="M 92 122 C 104 116 120 116 132 122" fill="none" stroke="#3a332c" stroke-width="3.4"/>',
    '  ' + sparkle(168, 78, 4.4),
    '</g>'
  ].join('');

  /* =========================================================
     簡 — 小篆「簡」: 上の竹と、門の中の日（間）
     ========================================================= */
  var I_SVG_20 = [
    '<g stroke-linecap="round" stroke-linejoin="round">',
    '  <!-- 竹: 竹の葉 -->',
    '  <path d="M 76 44 C 70 36 62 26 56 16" fill="none" stroke="#3a332c" stroke-width="10"/>',
    '  <path d="M 76 44 C 70 36 62 26 56 16" fill="none" stroke="#68a365" stroke-width="5.4"/>',
    '  <path d="M 72 40 C 62 44 50 42 40 34 C 52 28 64 32 76 38 Z" fill="#68a365" stroke="#3a332c" stroke-width="4.4"/>',
    '  <path d="M 76 44 C 80 32 84 22 92 14 C 96 26 92 38 84 48 Z" fill="#68a365" stroke="#3a332c" stroke-width="4.4"/>',
    '  <path d="M 124 44 C 130 36 138 26 144 16" fill="none" stroke="#3a332c" stroke-width="10"/>',
    '  <path d="M 124 44 C 130 36 138 26 144 16" fill="none" stroke="#68a365" stroke-width="5.4"/>',
    '  <path d="M 128 40 C 138 44 150 42 160 34 C 148 28 136 32 124 38 Z" fill="#68a365" stroke="#3a332c" stroke-width="4.4"/>',
    '  <path d="M 124 44 C 120 32 116 22 108 14 C 104 26 108 38 116 48 Z" fill="#68a365" stroke="#3a332c" stroke-width="4.4"/>',
    '  <!-- 門: 門柱と扉 -->',
    '  <rect x="64" y="48" width="16" height="134" rx="8" fill="#9e6d43" stroke="#3a332c" stroke-width="5"/>',
    '  <rect x="134" y="48" width="16" height="134" rx="8" fill="#9e6d43" stroke="#3a332c" stroke-width="5"/>',
    '  <rect x="44" y="54" width="32" height="44" rx="9" fill="#d4ab82" stroke="#3a332c" stroke-width="4.6"/>',
    '  <rect x="138" y="54" width="32" height="44" rx="9" fill="#d4ab82" stroke="#3a332c" stroke-width="4.6"/>',
    '  <path d="M 48 76 H 72 M 142 76 H 166" fill="none" stroke="#6b4527" stroke-width="3.2"/>',
    '  <!-- 間の中の日 -->',
    '  <ellipse cx="106" cy="138" rx="22" ry="34" fill="#e36846" stroke="#3a332c" stroke-width="4.8"/>',
    '  <path d="M 90 138 H 122" fill="none" stroke="#3a332c" stroke-width="3.6"/>',
    '  ' + sparkle(30, 108, 4),
    '  ' + sparkle(176, 108, 4),
    '</g>'
  ].join('');

  /* =========================================================
     危 — 甲骨文「危」: がけの上で体をかがめ、下をのぞきこむ人
     ========================================================= */
  var I_SVG_21 = [
    '<g stroke-linecap="round" stroke-linejoin="round">',
    '  <!-- 厂: 反り返る崖 -->',
    '  <path d="M 39.87 123 C 48 112 55 102 61 96.5 C 65 93.8 69 98 72 105 C 75 112 80 118 88 117.5 C 95 117 101 114.5 106 113.5" fill="none" stroke="#3a332c" stroke-width="15"/>',
    '  <path d="M 39.87 123 C 48 112 55 102 61 96.5 C 65 93.8 69 98 72 105 C 75 112 80 118 88 117.5 C 95 117 101 114.5 106 113.5" fill="none" stroke="#8e9aa3" stroke-width="9"/>',
    '  <path d="M 64 124 C 72 128 82 135 93 143 C 104 151 116 158 128 164 C 136 168 142 171.5 146.2 173.8" fill="none" stroke="#3a332c" stroke-width="16"/>',
    '  <path d="M 64 124 C 72 128 82 135 93 143 C 104 151 116 158 128 164 C 136 168 142 171.5 146.2 173.8" fill="none" stroke="#8e9aa3" stroke-width="9.6"/>',
    '  <path d="M 115 113 C 119 102 124 88 130 80.5 C 133 78 136 82 140 88 C 146 95 151 102 157.34 110" fill="none" stroke="#3a332c" stroke-width="15"/>',
    '  <path d="M 115 113 C 119 102 124 88 130 80.5 C 133 78 136 82 140 88 C 146 95 151 102 157.34 110" fill="none" stroke="#8e9aa3" stroke-width="9"/>',
    '  <path d="M 130 80.5 C 127 93 124 106 121.5 118 C 119.5 128 118 136 121 143 C 126 150 137 157 146 163 C 150 166 152 169 151 171" fill="none" stroke="#3a332c" stroke-width="15"/>',
    '  <path d="M 130 80.5 C 127 93 124 106 121.5 118 C 119.5 128 118 136 121 143 C 126 150 137 157 146 163 C 150 166 152 169 151 171" fill="none" stroke="#8e9aa3" stroke-width="9"/>',
    '  <!-- 崖の岩目 -->',
    '  <path d="M 54 112 C 58 108 62 106 66 106 M 76 126 C 82 130 88 134 92 138 M 100 152 C 106 156 112 160 118 162 M 134 160 C 138 162 142 164 145 166" fill="none" stroke="#5d6870" stroke-width="3.2"/>',
    '  <!-- 危: 崖の上からのぞきこむ人 -->',
    '  <path d="M 99.5 25.74 C 96 36 88 50 85 64 C 82.5 77 83 91 87 102 C 89.5 109 95 113.5 101 114" fill="none" stroke="#3a332c" stroke-width="15"/>',
    '  <path d="M 99.5 25.74 C 96 36 88 50 85 64 C 82.5 77 83 91 87 102 C 89.5 109 95 113.5 101 114" fill="none" stroke="#f0c766" stroke-width="9"/>',
    '  <path d="M 99.5 25.74 C 106 32 117 43 126.5 55" fill="none" stroke="#3a332c" stroke-width="13"/>',
    '  <path d="M 99.5 25.74 C 106 32 117 43 126.5 55" fill="none" stroke="#f0c766" stroke-width="7.4"/>',
    '  <circle cx="99" cy="34.5" r="8.2" fill="#f9e3c8" stroke="#3a332c" stroke-width="4.2"/>',
    '  <path d="M 91.5 31 C 93 25 102 23.5 107 28 C 108.5 30 107 32 104 31.4 C 99 29.6 95 30.4 93.5 33.5 Z" fill="#5a4636" stroke="#3a332c" stroke-width="3.2"/>',
    '  <circle cx="96" cy="35.5" r="1.9" fill="#3a332c"/>',
    '  <circle cx="104" cy="35" r="1.9" fill="#3a332c"/>',
    '  <ellipse cx="100" cy="40.6" rx="2.1" ry="2.6" fill="#3a332c"/>',
    '  <path d="M 111 34 C 112 37 113 39 113 40.6 C 113 42 111.8 42.8 110.6 42.2 C 109.4 41.6 109.2 40 110 38.4 Z" fill="#9fc3e0" stroke="#3a332c" stroke-width="1.8"/>',
    '  <circle cx="127" cy="56.5" r="4.2" fill="#f9e3c8" stroke="#3a332c" stroke-width="3.2"/>',
    '  ' + sparkle(94, 150, 3.4),
    '  ' + sparkle(70, 106, 3.0),
    '</g>',
  ].join('');

  /* =========================================================
     机 — 部品古文字「木＋几」: 木と、小さな机（几）
     ========================================================= */
  var I_SVG_22 = [
    '<g stroke-linecap="round" stroke-linejoin="round">',
    '  <!-- 木: 木 -->',
    '  <path d="M 36 62 C 32 100 32 142 36 180" fill="none" stroke="#3a332c" stroke-width="15"/>',
    '  <path d="M 36 62 C 32 100 32 142 36 180" fill="none" stroke="#9e6d43" stroke-width="8.5"/>',
    '  <path d="M 36 74 C 26 60 18 48 14 34" fill="none" stroke="#3a332c" stroke-width="12"/>',
    '  <path d="M 36 74 C 26 60 18 48 14 34" fill="none" stroke="#9e6d43" stroke-width="6.4"/>',
    '  <path d="M 36 74 C 44 58 54 46 62 34" fill="none" stroke="#3a332c" stroke-width="12"/>',
    '  <path d="M 36 74 C 44 58 54 46 62 34" fill="none" stroke="#9e6d43" stroke-width="6.4"/>',
    '  <path d="M 36 166 C 26 174 18 178 12 182" fill="none" stroke="#3a332c" stroke-width="12"/>',
    '  <path d="M 36 166 C 26 174 18 178 12 182" fill="none" stroke="#9e6d43" stroke-width="6.4"/>',
    '  <path d="M 36 166 C 44 174 52 178 60 182" fill="none" stroke="#3a332c" stroke-width="12"/>',
    '  <path d="M 36 166 C 44 174 52 178 60 182" fill="none" stroke="#9e6d43" stroke-width="6.4"/>',
    '  <circle cx="16" cy="30" r="8" fill="#68a365" stroke="#3a332c" stroke-width="4"/>',
    '  <circle cx="60" cy="30" r="8" fill="#68a365" stroke="#3a332c" stroke-width="4"/>',
    '  <!-- 几: 小さな机 -->',
    '  <path d="M 122 152 L 120 78 C 120 54 132 42 146 42 C 160 42 170 54 170 78 L 168 152" fill="none" stroke="#3a332c" stroke-width="16"/>',
    '  <path d="M 122 152 L 120 78 C 120 54 132 42 146 42 C 160 42 170 54 170 78 L 168 152" fill="none" stroke="#9e6d43" stroke-width="9"/>',
    '  <path d="M 132 58 C 140 52 152 52 160 58" fill="none" stroke="#d4ab82" stroke-width="3.2"/>',
    '  ' + sparkle(168, 120, 4.2),
    '</g>'
  ].join('');

  /* =========================================================
     揮 — 小篆「揮」: 手（扌）と、とりまく旗・車（軍）
     ========================================================= */
  var I_SVG_23 = [
    '<g stroke-linecap="round" stroke-linejoin="round">',
    '  <!-- 扌: 手 -->',
    '  <path d="M 56 62 C 46 52 42 42 40 30" fill="none" stroke="#3a332c" stroke-width="12"/>',
    '  <path d="M 56 62 C 46 52 42 42 40 30" fill="none" stroke="#f4dec2" stroke-width="6.4"/>',
    '  <path d="M 56 60 C 56 44 58 32 62 20" fill="none" stroke="#3a332c" stroke-width="12"/>',
    '  <path d="M 56 60 C 56 44 58 32 62 20" fill="none" stroke="#f4dec2" stroke-width="6.4"/>',
    '  <path d="M 58 64 C 68 54 74 42 77 30" fill="none" stroke="#3a332c" stroke-width="12"/>',
    '  <path d="M 58 64 C 68 54 74 42 77 30" fill="none" stroke="#f4dec2" stroke-width="6.4"/>',
    '  <circle cx="56" cy="64" r="12" fill="#f4dec2" stroke="#3a332c" stroke-width="4.6"/>',
    '  <path d="M 56 76 C 54 104 54 138 56 176" fill="none" stroke="#3a332c" stroke-width="15"/>',
    '  <path d="M 56 76 C 54 104 54 138 56 176" fill="none" stroke="#f4dec2" stroke-width="8"/>',
    '  <!-- 軍: とりまく屋根 -->',
    '  <path d="M 100 58 C 102 34 118 18 140 18 C 162 18 176 32 178 56" fill="none" stroke="#3a332c" stroke-width="16"/>',
    '  <path d="M 100 58 C 102 34 118 18 140 18 C 162 18 176 32 178 56" fill="none" stroke="#9e6d43" stroke-width="8.8"/>',
    '  <path d="M 100 58 C 96 80 94 100 94 122" fill="none" stroke="#3a332c" stroke-width="13"/>',
    '  <path d="M 100 58 C 96 80 94 100 94 122" fill="none" stroke="#9e6d43" stroke-width="7"/>',
    '  <path d="M 178 56 C 176 98 170 140 158 178" fill="none" stroke="#3a332c" stroke-width="13"/>',
    '  <path d="M 178 56 C 176 98 170 140 158 178" fill="none" stroke="#9e6d43" stroke-width="7"/>',
    '  <path d="M 140 8 L 140 26" fill="none" stroke="#3a332c" stroke-width="11"/>',
    '  <path d="M 140 8 L 140 26" fill="none" stroke="#9e6d43" stroke-width="6"/>',
    '  <!-- 車: 戦車 -->',
    '  <rect x="104" y="60" width="54" height="46" rx="10" fill="#d4ab82" stroke="#3a332c" stroke-width="5"/>',
    '  <path d="M 131 48 L 131 130" fill="none" stroke="#3a332c" stroke-width="12"/>',
    '  <path d="M 131 48 L 131 130" fill="none" stroke="#e8b84b" stroke-width="6.4"/>',
    '  <path d="M 110 84 H 152" fill="none" stroke="#3a332c" stroke-width="9"/>',
    '  <circle cx="120" cy="84" r="6" fill="#fdfaf3" stroke="#3a332c" stroke-width="3.4"/>',
    '  <circle cx="142" cy="84" r="6" fill="#fdfaf3" stroke="#3a332c" stroke-width="3.4"/>',
    '  <path d="M 131 130 C 120 134 108 136 98 136" fill="none" stroke="#3a332c" stroke-width="12"/>',
    '  <path d="M 131 130 C 120 134 108 136 98 136" fill="none" stroke="#9e6d43" stroke-width="6.4"/>',
    '  <path d="M 131 130 L 129 172" fill="none" stroke="#3a332c" stroke-width="12"/>',
    '  <path d="M 131 130 L 129 172" fill="none" stroke="#9e6d43" stroke-width="6.4"/>',
    '  <ellipse cx="129" cy="174" rx="14" ry="6" fill="#9e6d43" stroke="#3a332c" stroke-width="4"/>',
    '  ' + sparkle(84, 152, 4.2),
    '</g>'
  ].join('');

  /* =========================================================
     貴 — 小篆「貴」: 両手ですくい上げる、宝の貝がら（臾＋貝）
     ========================================================= */
  var I_SVG_24 = [
    '<g stroke-linecap="round" stroke-linejoin="round">',
    '  <!-- 臾: 両手ですくう -->',
    '  <path d="M 86 52 C 78 36 84 18 100 14 C 114 12 124 24 120 36 C 116 48 102 56 88 56 Z" fill="#f4dec2" stroke="#3a332c" stroke-width="4.8"/>',
    '  <path d="M 98 22 C 106 24 114 30 118 38" fill="none" stroke="#3a332c" stroke-width="3.2"/>',
    '  <path d="M 168 52 C 176 36 170 18 154 14 C 140 12 130 24 134 36 C 138 48 152 56 166 56 Z" fill="#f4dec2" stroke="#3a332c" stroke-width="4.8"/>',
    '  <path d="M 156 22 C 148 24 140 30 136 38" fill="none" stroke="#3a332c" stroke-width="3.2"/>',
    '  <path d="M 100 56 C 112 48 140 48 154 56" fill="none" stroke="#3a332c" stroke-width="12"/>',
    '  <path d="M 100 56 C 112 48 140 48 154 56" fill="none" stroke="#e8b84b" stroke-width="6.4"/>',
    '  <!-- 貝: 宝物の貝がら -->',
    '  <rect x="96" y="66" width="54" height="88" rx="18" fill="#fae39e" stroke="#3a332c" stroke-width="5"/>',
    '  <path d="M 104 94 H 142 M 104 120 H 142" fill="none" stroke="#b58524" stroke-width="3.6"/>',
    '  <path d="M 110 154 C 108 164 106 172 104 180 M 134 154 C 136 164 138 172 140 180" fill="none" stroke="#3a332c" stroke-width="12"/>',
    '  <path d="M 110 154 C 108 164 106 172 104 180 M 134 154 C 136 164 138 172 140 180" fill="none" stroke="#fae39e" stroke-width="6.5"/>',
    '  <path d="M 110 80 C 118 76 128 76 136 80" fill="none" stroke="#fff6e8" stroke-width="3.6"/>',
    '  ' + sparkle(48, 100, 4.6),
    '  ' + sparkle(176, 120, 4.6),
    '  ' + sparkle(150, 164, 4),
    '</g>'
  ].join('');

  window.APP17_V2_ITEMS.push(
    /* 胃（会意: 田＋肉） */
    {
      char: '胃',
      mode: 'ideograph',
      components: [
        { glyph: '田', label: '食べ物をためる胃袋（田）' },
        { glyph: '肉', label: '体の肉（肉）' }
      ],
      illustrationSvg: '<g data-origin-fit="1" transform="translate(13.6427 -0.2946) scale(0.8652 1.0209)">' + I_SVG + '</g>'},
    /* 異（会意: 田＋共） */
    {
      char: '異',
      mode: 'ideograph',
      components: [
        { glyph: '田', label: 'あたま（田）' },
        { glyph: '共', label: '両手を高く上げる（共）' }
      ],
      illustrationSvg: I_SVG_2
    },
    /* 遺（形声: 辶＋貴） */
    {
      char: '遺',
      mode: 'phono',
      components: [
        { glyph: '辶', label: 'しんにょう（辶）' },
        { glyph: '貴', label: 'イ（音）' }
      ],
      illustrationSvg: I_SVG_3
    },
    /* 域（形声: 土＋或） */
    {
      char: '域',
      mode: 'phono',
      components: [
        { glyph: '土', label: 'つちへん（土）' },
        { glyph: '或', label: 'イキ（音）' }
      ],
      illustrationSvg: I_SVG_4
    },
    /* 宇（形声: 宀＋于） */
    {
      char: '宇',
      mode: 'phono',
      components: [
        { glyph: '宀', label: 'やね（宀）' },
        { glyph: '于', label: 'ウ（音）' }
      ],
      illustrationSvg: I_SVG_5
    },
    /* 映（形声: 日＋央） */
    {
      char: '映',
      mode: 'phono',
      components: [
        { glyph: '日', label: 'たいよう（日）' },
        { glyph: '央', label: 'エイ（音）' }
      ],
      illustrationSvg: I_SVG_6
    },
    /* 延（会意: 廴＋正） */
    {
      char: '延',
      mode: 'ideograph',
      components: [
        { glyph: '廴', label: 'のびる道（廴）' },
        { glyph: '正', label: '進む足あと（正）' }
      ],
      illustrationSvg: I_SVG_7
    },
    /* 沿（形声: 氵＋㕣） */
    {
      char: '沿',
      mode: 'phono',
      components: [
        { glyph: '氵', label: 'さんずい（氵）' },
        { glyph: '㕣', label: 'エン（音）' }
      ],
      illustrationSvg: I_SVG_8
    },
    /* 恩（形声: 心＋因） */
    {
      char: '恩',
      mode: 'phono',
      components: [
        { glyph: '心', label: 'こころ（心）' },
        { glyph: '因', label: 'オン（音）' }
      ],
      illustrationSvg: I_SVG_9
    },
    /* 我（象形） */
    {
      char: '我',
      mode: 'pictograph',
      illustrationSvg: I_SVG_10
    },
    /* 灰（会意: 厂＋火） */
    {
      char: '灰',
      mode: 'ideograph',
      components: [
        { glyph: '厂', label: 'がけ（厂）' },
        { glyph: '火', label: '火（火）' }
      ],
      illustrationSvg: '<g data-origin-fit="1" transform="translate(17.7783 7.1824) scale(0.78 0.9173)">' + I_SVG_11 + '</g>'},
    /* 拡（形声: 扌＋広） */
    {
      char: '拡',
      mode: 'phono',
      components: [
        { glyph: '扌', label: 'てへん（扌）' },
        { glyph: '広', label: 'カク（音）' }
      ],
      illustrationSvg: I_SVG_12
    },
    /* 革（象形） */
    {
      char: '革',
      mode: 'pictograph',
      illustrationSvg: '<g data-origin-fit="1" transform="translate(5.6019 0.4017) scale(0.8592 1.0139)">' + I_SVG_13 + '</g>'},
    /* 閣（形声: 門＋各） */
    {
      char: '閣',
      mode: 'phono',
      components: [
        { glyph: '門', label: 'もんがまえ（門）' },
        { glyph: '各', label: 'カク（音）' }
      ],
      illustrationSvg: I_SVG_14
    },
    /* 割（形声: 刀＋害） */
    {
      char: '割',
      mode: 'phono',
      components: [
        { glyph: '刀', label: 'りっとう（刀）' },
        { glyph: '害', label: 'カツ（音）' }
      ],
      illustrationSvg: I_SVG_15
    },
    /* 株（形声: 木＋朱） */
    {
      char: '株',
      mode: 'phono',
      components: [
        { glyph: '木', label: 'きへん（木）' },
        { glyph: '朱', label: 'シュ→カブ（音）' }
      ],
      illustrationSvg: I_SVG_16
    },
    /* 干（象形） */
    {
      char: '干',
      mode: 'pictograph',
      illustrationSvg: '<g data-origin-fit="1" transform="translate(20.3459 -2.7414) scale(0.8379 0.9887)">' + I_SVG_17 + '</g>'},
    /* 巻（形声: 己＋𠔉） */
    {
      char: '巻',
      mode: 'phono',
      components: [
        { glyph: '己', label: 'みずから（己）' },
        { glyph: '𠔉', label: 'カン（音）' }
      ],
      illustrationSvg: I_SVG_18
    },
    /* 看（会意: 手＋目） */
    {
      char: '看',
      mode: 'ideograph',
      components: [
        { glyph: '手', label: '手をかざす（手）' },
        { glyph: '目', label: '目（目）' }
      ],
      illustrationSvg: I_SVG_19
    },
    /* 簡（形声: 竹＋間） */
    {
      char: '簡',
      mode: 'phono',
      components: [
        { glyph: '竹', label: 'たけかんむり（竹）' },
        { glyph: '間', label: 'カン（音）' }
      ],
      illustrationSvg: I_SVG_20
    },
    /* 危（会意: 人＋厂） */
    {
      char: '危',
      mode: 'ideograph',
      components: [
        { glyph: '人', label: '人（人）' },
        { glyph: '厂', label: 'がけ（厂）' }
      ],
      illustrationSvg: I_SVG_21
    },
    /* 机（形声: 木＋几） */
    {
      char: '机',
      mode: 'phono',
      components: [
        { glyph: '木', label: 'きへん（木）' },
        { glyph: '几', label: 'キ（音）' }
      ],
      illustrationSvg: I_SVG_22
    },
    /* 揮（形声: 扌＋軍） */
    {
      char: '揮',
      mode: 'phono',
      components: [
        { glyph: '扌', label: 'てへん（扌）' },
        { glyph: '軍', label: 'キ（音）' }
      ],
      illustrationSvg: I_SVG_23
    },
    /* 貴（形声: 貝＋臾） */
    {
      char: '貴',
      mode: 'phono',
      components: [
        { glyph: '貝', label: 'かいへん（貝）' },
        { glyph: '臾', label: 'キ（音）' }
      ],
      illustrationSvg: I_SVG_24
    }
  );
})();
