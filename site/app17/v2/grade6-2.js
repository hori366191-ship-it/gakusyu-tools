/* app17 v2 小6 パート2（バッチ 6-2: 24字）
 * 形声: 吸・供・胸・郷・勤・警・劇・激・券・絹・権・源・厳・呼・誤
 * 会意: 疑・筋・系・敬・憲・后・孝
 * 象形: 穴・己
 *   （源＝氵+原 は共通パーツ合成（古文字 composite box に一致）、他は専用1枚絵）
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
      ' Z" fill="#fdfaf3" stroke="#3a332c" stroke-width="2.4"/>';
  }

  function drop(cx, cy, r, fill) {
    var top = +(cy - r * 1.55).toFixed(1);
    var f = function (v) { return +v.toFixed(1); };
    return '<path d="M ' + cx + ' ' + top +
      ' C ' + f(cx + r * 0.9) + ' ' + f(cy - r * 0.4) +
      ' ' + f(cx + r) + ' ' + f(cy + r * 0.2) + ' ' + cx + ' ' + f(cy + r) +
      ' C ' + f(cx - r) + ' ' + f(cy + r * 0.2) +
      ' ' + f(cx - r * 0.9) + ' ' + f(cy - r * 0.4) + ' ' + cx + ' ' + top +
      ' Z" fill="' + fill + '" stroke="#3a332c" stroke-width="3.6"/>';
  }

  function heart(cx, cy, s, fill) {
    var f = function (v) { return +v.toFixed(1); };
    return '<path d="M ' + cx + ' ' + f(cy + s * 0.75) +
      ' C ' + f(cx - s * 0.9) + ' ' + f(cy + s * 0.1) +
      ' ' + f(cx - s * 1.05) + ' ' + f(cy - s * 0.55) + ' ' + f(cx - s * 0.6) + ' ' + f(cy - s * 0.87) +
      ' C ' + f(cx - s * 0.28) + ' ' + f(cy - s * 1.05) + ' ' + cx + ' ' + f(cy - s * 0.82) + ' ' + cx + ' ' + f(cy - s * 0.55) +
      ' C ' + cx + ' ' + f(cy - s * 0.82) + ' ' + f(cx + s * 0.28) + ' ' + f(cy - s * 1.05) + ' ' + f(cx + s * 0.6) + ' ' + f(cy - s * 0.87) +
      ' C ' + f(cx + s * 1.05) + ' ' + f(cy - s * 0.55) + ' ' + f(cx + s * 0.9) + ' ' + f(cy + s * 0.1) + ' ' + cx + ' ' + f(cy + s * 0.75) +
      ' Z" fill="' + fill + '" stroke="#3a332c" stroke-width="' + (s > 16 ? '4.6' : '3.6') + '"/>';
  }

  /* =========================================================
     疑 — 甲骨文「疑」: 道で立ち止まり、杖をついて迷う人
     ========================================================= */
  var GI_SVG = [
    '<g stroke-linecap="round" stroke-linejoin="round">',
    '  <!-- 立ち止まる道 -->',
    '  <path d="M 10 173 C 46 165 92 175 132 169 C 156 165 174 169 190 175 L 190 187 L 10 187 Z" fill="#e7c98f" stroke="#3a332c" stroke-width="4.4"/>',
    '  <path d="M 30 180 C 62 176 96 181 128 176" fill="none" stroke="#c08f5b" stroke-width="3"/>',
    '  <!-- 迷う人の杖（右） -->',
    '  <path d="M 142 44 C 154 38 162 46 158 58 C 154 70 148 80 148 94 L 150 177" fill="none" stroke="#3a332c" stroke-width="11"/>',
    '  <path d="M 142 44 C 154 38 162 46 158 58 C 154 70 148 80 148 94 L 150 177" fill="none" stroke="#c08f5b" stroke-width="5.6"/>',
    '  <!-- 足を交差させて止まる -->',
    '  <path d="M 76 136 L 64 160 L 46 168 C 42 176 52 180 62 179 L 84 175 L 92 150 Z" fill="#4d7ea8" stroke="#3a332c" stroke-width="4.6"/>',
    '  <path d="M 102 136 L 116 154 L 128 164 C 134 172 124 178 114 177 L 96 173 L 94 148 Z" fill="#4d7ea8" stroke="#3a332c" stroke-width="4.6"/>',
    '  <path d="M 50 176 C 60 177 72 176 82 173 M 100 171 C 110 174 120 174 128 172" fill="none" stroke="#3a332c" stroke-width="3"/>',
    '  <!-- 青い着物の体 -->',
    '  <path d="M 70 80 C 78 68 100 68 108 80 L 118 138 C 112 148 66 148 62 138 Z" fill="#9fc3e0" stroke="#3a332c" stroke-width="4.8"/>',
    '  <path d="M 66 116 C 80 124 100 124 114 116" fill="none" stroke="#e36846" stroke-width="7"/>',
    '  <!-- 左腕（力を抜いて下ろす） -->',
    '  <path d="M 72 84 C 60 98 56 114 58 128" fill="none" stroke="#3a332c" stroke-width="13"/>',
    '  <path d="M 72 84 C 60 98 56 114 58 128" fill="none" stroke="#9fc3e0" stroke-width="7"/>',
    '  <circle cx="57" cy="134" r="7" fill="#f9e3c8" stroke="#3a332c" stroke-width="4"/>',
    '  <!-- 右腕（あごに当てて考える） -->',
    '  <path d="M 106 86 C 116 94 120 102 112 110" fill="none" stroke="#3a332c" stroke-width="13"/>',
    '  <path d="M 106 86 C 116 94 120 102 112 110" fill="none" stroke="#9fc3e0" stroke-width="7"/>',
    '  <circle cx="108" cy="106" r="7" fill="#f9e3c8" stroke="#3a332c" stroke-width="4"/>',
    '  <!-- 頭（小首をかしげる） -->',
    '  <circle cx="90" cy="46" r="21" fill="#f9e3c8" stroke="#3a332c" stroke-width="4.8"/>',
    '  <path d="M 70 42 C 72 24 94 18 110 28 C 116 32 116 40 110 42 C 100 34 82 34 74 46 Z" fill="#5a4636" stroke="#3a332c" stroke-width="4.2"/>',
    '  <circle cx="83" cy="48" r="2.6" fill="#3a332c"/>',
    '  <circle cx="98" cy="48" r="2.6" fill="#3a332c"/>',
    '  <path d="M 86 60 C 90 56 94 58 98 60" fill="none" stroke="#3a332c" stroke-width="3.4"/>',
    '  <!-- 迷いの渦 -->',
    '  <path d="M 122 22 C 132 16 146 20 146 30 C 146 40 134 42 130 35 C 127 30 132 26 137 29" fill="none" stroke="#e8b84b" stroke-width="4.4"/>',
    '  <path d="M 164 78 C 170 84 170 94 164 100" fill="none" stroke="#e8b84b" stroke-width="4"/>',
    '</g>'
  ].join('');

  /* =========================================================
     吸 — 部品古文字「吸」: 左の口（すいこむ口）と、右の及（身をかがめて手を伸ばす人）
     ========================================================= */
  var KYUU_SVG = [
    '<g stroke-linecap="round" stroke-linejoin="round">',
    '  <!-- 左：空気をすいこむ口 -->',
    '  <path d="M 28 102 C 26 78 42 64 58 68 C 76 72 84 90 80 108 C 76 128 60 140 44 136 C 32 132 28 118 28 102 Z" fill="#e88c8c" stroke="#3a332c" stroke-width="5"/>',
    '  <path d="M 40 102 C 40 88 48 80 58 82 C 68 84 72 94 70 106 C 68 118 58 126 50 124 C 42 122 40 112 40 102 Z" fill="#6b3a3a" stroke="#3a332c" stroke-width="3.6"/>',
    '  <path d="M 52 116 C 58 112 64 114 66 120 C 62 124 56 124 52 116 Z" fill="#f4a6b8" stroke="#3a332c" stroke-width="2.6"/>',
    '  <path d="M 32 84 C 38 74 48 70 58 72" fill="none" stroke="#fad0d0" stroke-width="3.4"/>',
    '  <!-- すいこまれる空気の流れ -->',
    '  <path d="M 118 82 C 104 86 94 92 86 98" fill="none" stroke="#5fa8cc" stroke-width="4.4"/>',
    '  <path d="M 122 104 C 108 104 98 104 88 104" fill="none" stroke="#5fa8cc" stroke-width="4.4"/>',
    '  <path d="M 118 126 C 104 122 96 116 88 112" fill="none" stroke="#5fa8cc" stroke-width="4.4"/>',
    '  <path d="M 102 88 C 106 90 108 92 106 96" fill="none" stroke="#bce2f2" stroke-width="3"/>',
    '  <path d="M 104 118 C 108 116 110 114 108 110" fill="none" stroke="#bce2f2" stroke-width="3"/>',
    '  <!-- 右：身をかがめて手を伸ばす人（及） -->',
    '  <path d="M 136 122 L 155 120 L 142 150 L 124 168 L 111 158 L 130 142 Z" fill="#4d7ea8" stroke="#3a332c" stroke-width="4.6"/>',
    '  <path d="M 152 124 L 168 130 L 175 154 L 182 170 L 168 177 L 158 154 Z" fill="#4d7ea8" stroke="#3a332c" stroke-width="4.6"/>',
    '  <path d="M 104 160 C 110 156 122 154 132 158 L 128 172 C 120 170 112 170 104 174 Z" fill="#5a4636" stroke="#3a332c" stroke-width="4.2"/>',
    '  <path d="M 166 174 C 172 170 178 168 184 170 L 182 180 L 164 180 Z" fill="#5a4636" stroke="#3a332c" stroke-width="4.2"/>',
    '  <path d="M 136 70 C 148 62 164 66 168 80 C 172 96 170 112 164 126 L 140 122 C 148 108 146 92 136 84 Z" fill="#8fbf6a" stroke="#3a332c" stroke-width="4.8"/>',
    '  <path d="M 138 80 C 126 86 114 94 104 102" fill="none" stroke="#3a332c" stroke-width="13"/>',
    '  <path d="M 138 80 C 126 86 114 94 104 102" fill="none" stroke="#8fbf6a" stroke-width="7"/>',
    '  <circle cx="100" cy="104" r="7.5" fill="#f9e3c8" stroke="#3a332c" stroke-width="4"/>',
    '  <circle cx="153" cy="52" r="19" fill="#f9e3c8" stroke="#3a332c" stroke-width="4.8"/>',
    '  <path d="M 136 46 C 138 28 158 22 172 32 C 176 38 172 44 166 44 C 158 38 148 38 142 48 Z" fill="#5a4636" stroke="#3a332c" stroke-width="4.2"/>',
    '  <circle cx="145" cy="52" r="2.6" fill="#3a332c"/>',
    '  <ellipse cx="137" cy="59" rx="4" ry="3" fill="#6b3a3a" stroke="#3a332c" stroke-width="2.2"/>',
    '  <circle cx="158" cy="60" r="4.5" fill="#f4a6b8"/>',
    '</g>'
  ].join('');

  /* =========================================================
     供 — 小篆「供」: 左の亻（人）と、右の共（両手で品を高くささげ持つ）
     ========================================================= */
  var KYOU_SVG = [
    '<g stroke-linecap="round" stroke-linejoin="round">',
    '  <!-- 左：そなえる人（亻） -->',
    '  <circle cx="48" cy="46" r="19" fill="#f9e3c8" stroke="#3a332c" stroke-width="4.8"/>',
    '  <path d="M 30 42 C 32 24 52 18 64 28 C 68 32 66 40 60 40 C 52 34 42 34 36 44 Z" fill="#5a4636" stroke="#3a332c" stroke-width="4.2"/>',
    '  <circle cx="54" cy="48" r="2.6" fill="#3a332c"/>',
    '  <path d="M 50 58 C 54 56 58 58 60 60" fill="none" stroke="#3a332c" stroke-width="3.2"/>',
    '  <path d="M 30 68 C 40 60 62 60 70 70 C 74 88 72 116 68 138 L 32 138 C 28 114 26 88 30 68 Z" fill="#9fc3e0" stroke="#3a332c" stroke-width="4.8"/>',
    '  <path d="M 30 112 C 42 118 58 118 70 112" fill="none" stroke="#e36846" stroke-width="7"/>',
    '  <path d="M 34 138 L 30 170 L 42 172 L 46 142 Z" fill="#4d7ea8" stroke="#3a332c" stroke-width="4.4"/>',
    '  <path d="M 56 140 L 58 172 L 70 172 L 68 138 Z" fill="#4d7ea8" stroke="#3a332c" stroke-width="4.4"/>',
    '  <path d="M 26 172 C 32 168 42 168 46 172 L 46 180 L 24 180 Z" fill="#5a4636" stroke="#3a332c" stroke-width="4"/>',
    '  <path d="M 56 174 C 62 170 72 170 76 174 L 76 182 L 56 182 Z" fill="#5a4636" stroke="#3a332c" stroke-width="4"/>',
    '  <path d="M 66 84 C 76 90 84 96 90 102" fill="none" stroke="#3a332c" stroke-width="13"/>',
    '  <path d="M 66 84 C 76 90 84 96 90 102" fill="none" stroke="#9fc3e0" stroke-width="7"/>',
    '  <circle cx="94" cy="104" r="7" fill="#f9e3c8" stroke="#3a332c" stroke-width="4"/>',
    '  <!-- 右：両手でささげ持つ器（共） -->',
    '  <path d="M 102 176 C 106 150 112 126 122 104" fill="none" stroke="#3a332c" stroke-width="14"/>',
    '  <path d="M 102 176 C 106 150 112 126 122 104" fill="none" stroke="#c45c5c" stroke-width="8"/>',
    '  <path d="M 174 176 C 170 150 164 126 154 104" fill="none" stroke="#3a332c" stroke-width="14"/>',
    '  <path d="M 174 176 C 170 150 164 126 154 104" fill="none" stroke="#e8b84b" stroke-width="8"/>',
    '  <circle cx="122" cy="100" r="9" fill="#f9e3c8" stroke="#3a332c" stroke-width="4.2"/>',
    '  <circle cx="154" cy="100" r="9" fill="#f9e3c8" stroke="#3a332c" stroke-width="4.2"/>',
    '  <path d="M 108 92 C 106 74 120 62 138 62 C 156 62 170 74 168 92 C 166 104 152 110 138 110 C 124 110 110 104 108 92 Z" fill="#fae39e" stroke="#3a332c" stroke-width="4.8"/>',
    '  <path d="M 120 80 C 128 72 148 72 156 80" fill="none" stroke="#fff6e8" stroke-width="3.6"/>',
    '  <path d="M 132 60 C 130 50 136 44 142 48 C 148 40 156 48 150 56" fill="none" stroke="#f0c766" stroke-width="4"/>',
    '  ' + sparkle(124, 38, 5),
    '  ' + sparkle(158, 42, 4.4),
    '  <path d="M 96 22 C 102 30 102 40 96 48" fill="none" stroke="#e8b84b" stroke-width="3.6"/>',
    '  <path d="M 178 22 C 172 30 172 40 178 48" fill="none" stroke="#e8b84b" stroke-width="3.6"/>',
    '</g>'
  ].join('');

  /* =========================================================
     胸 — 小篆「胸」: 左の月（肉）と、右の匈（体を包みこむ胸）
     ========================================================= */
  var KYOU_MUNE_SVG = [
    '<g stroke-linecap="round" stroke-linejoin="round">',
    '  <!-- 左：月（肉）の切身 -->',
    '  <path d="M 22 68 C 36 56 60 58 70 72 C 78 86 76 132 66 148 C 54 162 32 160 22 144 C 14 130 14 82 22 68 Z" fill="#f4dec2" stroke="#3a332c" stroke-width="4.8"/>',
    '  <path d="M 30 76 C 40 68 56 70 62 80 C 68 92 66 128 58 140 C 50 150 34 148 28 138 C 22 126 22 86 30 76 Z" fill="#e88c8c" stroke="#3a332c" stroke-width="3.8"/>',
    '  <path d="M 32 94 C 44 98 52 98 62 94 M 30 112 C 44 116 52 116 62 112 M 32 130 C 42 134 50 134 58 130" fill="none" stroke="#fad0d0" stroke-width="3.4"/>',
    '  <circle cx="44" cy="76" r="8" fill="#fff6e8" stroke="#3a332c" stroke-width="3.4"/>',
    '  <!-- 右：胸を包みこむ人（匈） -->',
    '  <path d="M 102 70 C 116 60 156 60 170 72 C 174 100 176 136 172 160 C 166 176 108 176 98 160 C 94 134 96 100 102 70 Z" fill="#fff6e8" stroke="#3a332c" stroke-width="4.8"/>',
    '  <path d="M 124 68 L 136 84 L 148 68" fill="none" stroke="#3a332c" stroke-width="3.8"/>',
    '  <path d="M 110 104 L 164 150 M 164 104 L 110 150" fill="none" stroke="#3a332c" stroke-width="11"/>',
    '  <path d="M 110 104 L 164 150 M 164 104 L 110 150" fill="none" stroke="#c45c5c" stroke-width="6"/>',
    '  ' + heart(137, 112, 15, '#c45c5c'),
    '  <path d="M 128 100 C 132 96 142 96 146 100" fill="none" stroke="#fad0d0" stroke-width="3"/>',
    '  <!-- 胸に回した腕（勹） -->',
    '  <path d="M 176 90 C 168 118 146 140 118 150" fill="none" stroke="#3a332c" stroke-width="15"/>',
    '  <path d="M 176 90 C 168 118 146 140 118 150" fill="none" stroke="#9fc3e0" stroke-width="8.6"/>',
    '  <circle cx="112" cy="152" r="8" fill="#f9e3c8" stroke="#3a332c" stroke-width="4.2"/>',
    '  <!-- 頭 -->',
    '  <circle cx="136" cy="44" r="20" fill="#f9e3c8" stroke="#3a332c" stroke-width="4.8"/>',
    '  <path d="M 116 40 C 118 22 138 16 154 26 C 160 30 158 38 152 38 C 142 32 130 32 124 42 Z" fill="#5a4636" stroke="#3a332c" stroke-width="4.2"/>',
    '  <path d="M 125 44 C 128 42 131 42 133 44 M 140 44 C 143 42 146 42 148 44" fill="none" stroke="#3a332c" stroke-width="3"/>',
    '  <path d="M 132 56 C 135 54 138 54 141 56" fill="none" stroke="#3a332c" stroke-width="3.2"/>',
    '  <!-- 痛みのしるし -->',
    '  <path d="M 172 60 L 180 52 M 174 72 L 184 68" fill="none" stroke="#e36846" stroke-width="4"/>',
    '</g>'
  ].join('');

  /* =========================================================
     郷 — 甲骨文「卿」: 向かい合って食卓をかこむ二人と、村の土地（阝）
     ========================================================= */
  var KYOU_SATO_SVG = [
    '<g stroke-linecap="round" stroke-linejoin="round">',
    '  <!-- 下の村の丘 -->',
    '  <path d="M 10 178 C 26 158 52 154 74 166 C 92 152 122 152 140 166 C 160 154 180 162 190 178 Z" fill="#b5dcb0" stroke="#3a332c" stroke-width="4.4"/>',
    '  <path d="M 34 172 L 48 156 L 62 172" fill="#fff6e8" stroke="#3a332c" stroke-width="3.6"/>',
    '  <path d="M 38 158 L 48 148 L 58 158" fill="#c45c5c" stroke="#3a332c" stroke-width="3.4"/>',
    '  <path d="M 144 172 L 158 158 L 172 172" fill="#fff6e8" stroke="#3a332c" stroke-width="3.6"/>',
    '  <path d="M 148 160 L 158 150 L 168 160" fill="#c45c5c" stroke="#3a332c" stroke-width="3.4"/>',
    '  <path d="M 96 174 L 104 162 L 112 174" fill="none" stroke="#3f7340" stroke-width="3.4"/>',
    '  <!-- 中央の食卓と器 -->',
    '  <rect x="62" y="128" width="76" height="16" rx="7" fill="#c08f5b" stroke="#3a332c" stroke-width="4.4"/>',
    '  <path d="M 74 144 L 70 170 L 82 170 L 84 144 Z M 116 144 L 118 170 L 130 170 L 126 144 Z" fill="#9e6d43" stroke="#3a332c" stroke-width="4"/>',
    '  <path d="M 100 86 C 118 86 128 98 126 112 C 124 124 112 130 100 130 C 88 130 76 124 74 112 C 72 98 82 86 100 86 Z" fill="#fae39e" stroke="#3a332c" stroke-width="4.6"/>',
    '  <path d="M 86 108 C 94 104 106 104 114 108" fill="none" stroke="#b58524" stroke-width="3.4"/>',
    '  <path d="M 90 70 C 94 60 90 52 96 44 M 108 74 C 112 64 108 56 114 48" fill="none" stroke="#d6b692" stroke-width="4"/>',
    '  <!-- 左の人のお辞儀（向かい合って食べる） -->',
    '  <path d="M 28 106 C 26 128 34 148 52 158 C 62 164 74 160 80 170 C 80 178 56 182 40 174 C 22 164 16 138 20 112 Z" fill="#c45c5c" stroke="#3a332c" stroke-width="4.6"/>',
    '  <path d="M 44 92 C 48 114 58 132 74 144 L 84 132 C 70 122 62 108 58 90 Z" fill="#c45c5c" stroke="#3a332c" stroke-width="4.6"/>',
    '  <circle cx="50" cy="62" r="18" fill="#f9e3c8" stroke="#3a332c" stroke-width="4.8"/>',
    '  <path d="M 36 54 C 38 38 54 32 66 40 C 70 44 68 50 62 50 C 54 46 44 46 40 58 Z" fill="#5a4636" stroke="#3a332c" stroke-width="4"/>',
    '  <circle cx="58" cy="64" r="2.6" fill="#3a332c"/>',
    '  <path d="M 60 74 C 64 72 68 74 70 76" fill="none" stroke="#3a332c" stroke-width="3.2"/>',
    '  <path d="M 66 102 C 74 108 82 116 88 126" fill="none" stroke="#3a332c" stroke-width="12"/>',
    '  <path d="M 66 102 C 74 108 82 116 88 126" fill="none" stroke="#c45c5c" stroke-width="6.4"/>',
    '  <circle cx="92" cy="128" r="6.4" fill="#f9e3c8" stroke="#3a332c" stroke-width="3.8"/>',
    '  <!-- 右の人のお辞儀 -->',
    '  <path d="M 172 106 C 174 128 166 148 148 158 C 138 164 126 160 120 170 C 120 178 144 182 160 174 C 176 164 184 138 180 112 Z" fill="#68a365" stroke="#3a332c" stroke-width="4.6"/>',
    '  <path d="M 156 92 C 152 114 142 132 126 144 L 116 132 C 130 122 138 108 142 90 Z" fill="#68a365" stroke="#3a332c" stroke-width="4.6"/>',
    '  <circle cx="150" cy="62" r="18" fill="#f9e3c8" stroke="#3a332c" stroke-width="4.8"/>',
    '  <path d="M 164 54 C 162 38 146 32 134 40 C 130 44 132 50 138 50 C 146 46 156 46 160 58 Z" fill="#5a4636" stroke="#3a332c" stroke-width="4"/>',
    '  <circle cx="142" cy="64" r="2.6" fill="#3a332c"/>',
    '  <path d="M 130 76 C 126 78 124 80 122 82" fill="none" stroke="#3a332c" stroke-width="3.2"/>',
    '  <path d="M 134 102 C 126 108 118 116 112 126" fill="none" stroke="#3a332c" stroke-width="12"/>',
    '  <path d="M 134 102 C 126 108 118 116 112 126" fill="none" stroke="#68a365" stroke-width="6.4"/>',
    '  <circle cx="108" cy="128" r="6.4" fill="#f9e3c8" stroke="#3a332c" stroke-width="3.8"/>',
    '</g>'
  ].join('');

  /* =========================================================
     勤 — 部品古文字「勤」: 左の菫（土と火のそばで働く人）と、右の力（ちからこぶの腕）
     ========================================================= */
  var KIN_SVG = [
    '<g stroke-linecap="round" stroke-linejoin="round">',
    '  <!-- 左：土の上に立つ人と火（菫） -->',
    '  <path d="M 20 176 C 34 152 106 152 120 176 Z" fill="#c08f5b" stroke="#3a332c" stroke-width="4.6"/>',
    '  <path d="M 40 168 C 52 162 88 162 100 168" fill="none" stroke="#9e6d43" stroke-width="3.4"/>',
    '  <!-- 火 -->',
    '  <path d="M 72 92 C 82 104 94 110 94 128 C 94 144 84 154 72 154 C 60 154 50 144 50 128 C 50 114 62 108 72 92 Z" fill="#f0c766" stroke="#3a332c" stroke-width="4.6"/>',
    '  <path d="M 72 118 C 78 126 82 130 82 138 C 82 146 78 150 72 150 C 66 150 62 146 62 138 C 62 130 68 126 72 118 Z" fill="#e36846" stroke="#3a332c" stroke-width="3.4"/>',
    '  <path d="M 48 96 C 42 88 44 78 52 74 M 96 98 C 102 90 100 80 92 76" fill="none" stroke="#e8b84b" stroke-width="3.6"/>',
    '  <!-- 菫の人の頭と体 -->',
    '  <path d="M 46 48 C 54 28 90 28 98 48 C 82 42 62 42 46 48 Z" fill="#e7c98f" stroke="#3a332c" stroke-width="4.6"/>',
    '  <circle cx="72" cy="50" r="16" fill="#f9e3c8" stroke="#3a332c" stroke-width="4.6"/>',
    '  <circle cx="66" cy="52" r="2.4" fill="#3a332c"/>',
    '  <circle cx="78" cy="52" r="2.4" fill="#3a332c"/>',
    '  <path d="M 68 60 C 71 62 74 62 76 60" fill="none" stroke="#3a332c" stroke-width="3"/>',
    '  <path d="M 54 66 C 60 62 84 62 90 66 L 88 88 C 80 94 64 94 56 88 Z" fill="#9fc3e0" stroke="#3a332c" stroke-width="4.6"/>',
    '  <path d="M 56 74 C 50 80 46 86 44 92 M 88 74 C 94 80 98 84 100 90" fill="none" stroke="#3a332c" stroke-width="12"/>',
    '  <path d="M 56 74 C 50 80 46 86 44 92 M 88 74 C 94 80 98 84 100 90" fill="none" stroke="#9fc3e0" stroke-width="6.4"/>',
    '  <circle cx="43" cy="94" r="6" fill="#f9e3c8" stroke="#3a332c" stroke-width="3.8"/>',
    '  <circle cx="101" cy="92" r="6" fill="#f9e3c8" stroke="#3a332c" stroke-width="3.8"/>',
    '  <!-- 右：力（ちからこぶの腕） -->',
    '  <path d="M 132 176 C 128 154 130 138 138 126 C 146 114 162 114 166 128 C 170 142 168 160 162 176 Z" fill="#f9e3c8" stroke="#3a332c" stroke-width="4.8"/>',
    '  <path d="M 158 122 C 148 122 142 128 140 136" fill="none" stroke="#f9e3c8" stroke-width="3.4"/>',
    '  <path d="M 138 130 C 140 114 150 100 162 90 L 176 102 C 164 112 158 124 158 138 Z" fill="#f9e3c8" stroke="#3a332c" stroke-width="4.8"/>',
    '  <circle cx="168" cy="88" r="11" fill="#f9e3c8" stroke="#3a332c" stroke-width="4.4"/>',
    '  <path d="M 174 80 C 180 76 184 76 184 80 C 182 84 178 86 174 86" fill="#f9e3c8" stroke="#3a332c" stroke-width="3.6"/>',
    '  <path d="M 154 104 C 160 100 168 100 172 104" fill="none" stroke="#e36846" stroke-width="6"/>',
    '  <path d="M 144 66 C 138 60 136 52 138 44 M 140 80 C 132 76 126 68 124 60" fill="none" stroke="#e8b84b" stroke-width="3.6"/>',
    '  ' + sparkle(158, 42, 4.6),
    '</g>'
  ].join('');

  /* =========================================================
     筋 — 小篆「筋」: 上の竹（しなやかな竹）と、下の肋（肉と力）
     ========================================================= */
  var SUJI_SVG = [
    '<g stroke-linecap="round" stroke-linejoin="round">',
    '  <!-- 上の竹 -->',
    '  <path d="M 54 84 C 52 62 50 42 48 22 L 62 22 C 64 42 66 62 68 84 Z" fill="#8fbf6a" stroke="#3a332c" stroke-width="4.8"/>',
    '  <path d="M 50 44 L 66 44 M 51 64 L 67 64" fill="none" stroke="#3a332c" stroke-width="3.6"/>',
    '  <path d="M 112 84 C 120 62 130 42 140 22 L 153 28 C 142 46 132 66 124 86 Z" fill="#68a365" stroke="#3a332c" stroke-width="4.8"/>',
    '  <path d="M 128 44 L 144 50 M 120 64 L 136 70" fill="none" stroke="#3a332c" stroke-width="3.6"/>',
    '  <path d="M 48 22 C 34 18 26 22 20 30 C 30 36 42 34 50 28 Z" fill="#3f7340" stroke="#3a332c" stroke-width="4.2"/>',
    '  <path d="M 48 26 C 56 14 68 10 78 12 C 74 22 64 30 52 30 Z" fill="#8fbf6a" stroke="#3a332c" stroke-width="4.2"/>',
    '  <path d="M 148 24 C 160 14 172 12 182 16 C 176 26 164 32 152 30 Z" fill="#3f7340" stroke="#3a332c" stroke-width="4.2"/>',
    '  <path d="M 146 26 C 140 16 130 10 120 12 C 124 22 134 30 146 32 Z" fill="#8fbf6a" stroke="#3a332c" stroke-width="4.2"/>',
    '  <!-- 下左：肉（すじの走る赤い身） -->',
    '  <path d="M 24 108 C 38 94 56 96 66 108 C 74 120 68 136 76 148 C 84 160 80 176 64 178 C 48 180 38 168 40 152 C 42 138 30 128 26 118 Z" fill="#e88c8c" stroke="#3a332c" stroke-width="4.8"/>',
    '  <path d="M 34 108 C 46 102 56 104 62 112 C 68 122 62 138 70 150 C 76 160 72 170 62 172 C 52 174 46 164 48 152 C 50 140 40 130 34 120" fill="none" stroke="#fad0d0" stroke-width="3.6"/>',
    '  <path d="M 52 100 C 56 104 58 108 56 112 M 46 128 C 50 132 52 136 50 140 M 58 156 C 62 160 64 164 62 168" fill="none" stroke="#3a332c" stroke-width="2.6"/>',
    '  <!-- 下右：力（曲げた腕） -->',
    '  <path d="M 116 176 C 112 152 116 128 128 114 C 134 106 146 104 152 112 C 158 120 156 132 148 142 L 142 176 Z" fill="#f9e3c8" stroke="#3a332c" stroke-width="4.8"/>',
    '  <path d="M 128 114 C 124 100 128 86 138 78 C 146 72 158 76 160 86 C 162 96 156 106 148 112" fill="#f9e3c8" stroke="#3a332c" stroke-width="4.8"/>',
    '  <path d="M 152 74 C 158 68 166 66 170 68 C 168 76 164 82 158 86 Z" fill="#f9e3c8" stroke="#3a332c" stroke-width="4.2"/>',
    '  <path d="M 142 102 C 148 100 154 102 156 108" fill="none" stroke="#e36846" stroke-width="6"/>',
    '  <path d="M 168 52 C 174 58 174 66 168 72 M 180 60 C 184 66 182 74 176 78" fill="none" stroke="#e8b84b" stroke-width="3.6"/>',
    '  ' + sparkle(150, 50, 4.4),
    '</g>'
  ].join('');

  /* =========================================================
     系 — 甲骨文「系」: 手でつかんだ糸を、二筋たらしてたぐりよせる
     ========================================================= */
  var KEI_SVG = [
    '<g stroke-linecap="round" stroke-linejoin="round">',
    '  <!-- 上から伸びる手と袖 -->',
    '  <path d="M 184 14 C 160 18 138 28 122 42 L 134 58 C 150 46 170 38 186 36 Z" fill="#9fc3e0" stroke="#3a332c" stroke-width="4.8"/>',
    '  <path d="M 122 42 C 112 34 100 36 96 44 C 92 52 98 62 110 64 C 118 64 126 60 132 56 Z" fill="#f9e3c8" stroke="#3a332c" stroke-width="4.6"/>',
    '  <path d="M 98 48 C 104 50 110 52 118 52 M 100 54 C 106 56 112 58 120 58" fill="none" stroke="#3a332c" stroke-width="3"/>',
    '  <!-- 左にたらす糸と輪 -->',
    '  <path d="M 108 62 C 92 78 82 96 84 116 C 86 136 76 150 64 162" fill="none" stroke="#3a332c" stroke-width="7"/>',
    '  <path d="M 108 62 C 92 78 82 96 84 116 C 86 136 76 150 64 162" fill="none" stroke="#fff6e8" stroke-width="3.4"/>',
    '  <path d="M 88 90 C 70 82 60 102 76 112 C 90 120 100 102 88 90 Z" fill="#fad0d0" stroke="#3a332c" stroke-width="4.4"/>',
    '  <path d="M 82 116 C 64 110 54 130 70 140 C 84 148 96 130 82 116 Z" fill="#fad0d0" stroke="#3a332c" stroke-width="4.4"/>',
    '  <path d="M 72 148 C 54 144 48 162 62 170 C 74 176 84 164 72 148 Z" fill="#fad0d0" stroke="#3a332c" stroke-width="4.4"/>',
    '  <!-- 右にたらす糸と輪 -->',
    '  <path d="M 116 62 C 128 80 138 98 134 118 C 132 136 140 150 150 162" fill="none" stroke="#3a332c" stroke-width="7"/>',
    '  <path d="M 116 62 C 128 80 138 98 134 118 C 132 136 140 150 150 162" fill="none" stroke="#fff6e8" stroke-width="3.4"/>',
    '  <path d="M 136 84 C 152 76 164 94 150 104 C 136 112 126 96 136 84 Z" fill="#fad0d0" stroke="#3a332c" stroke-width="4.4"/>',
    '  <path d="M 138 112 C 154 106 166 124 152 134 C 138 142 126 126 138 112 Z" fill="#fad0d0" stroke="#3a332c" stroke-width="4.4"/>',
    '  <path d="M 148 140 C 164 136 174 152 162 162 C 150 170 138 156 148 140 Z" fill="#fad0d0" stroke="#3a332c" stroke-width="4.4"/>',
    '  <!-- 糸の結び目 -->',
    '  <circle cx="110" cy="64" r="7" fill="#fff6e8" stroke="#3a332c" stroke-width="4"/>',
    '  ' + sparkle(54, 52, 4.4),
    '  ' + sparkle(168, 62, 4.4),
    '</g>'
  ].join('');

  /* =========================================================
     敬 — 金文「敬」: 左の苟（目を大きく見ひらく人）と、右の攵（むちを持つ手）
     ========================================================= */
  var KEI_UYAMAU_SVG = [
    '<g stroke-linecap="round" stroke-linejoin="round">',
    '  <!-- 左：目を大きく見ひらく人（苟） -->',
    '  <path d="M 44 34 C 28 24 28 10 44 12 C 40 18 44 26 52 30 Z" fill="#e7c98f" stroke="#3a332c" stroke-width="4.2"/>',
    '  <path d="M 72 34 C 88 24 88 10 72 12 C 76 18 72 26 64 30 Z" fill="#e7c98f" stroke="#3a332c" stroke-width="4.2"/>',
    '  <circle cx="58" cy="52" r="20" fill="#f9e3c8" stroke="#3a332c" stroke-width="4.8"/>',
    '  <circle cx="51" cy="50" r="6.4" fill="#ffffff" stroke="#3a332c" stroke-width="3.2"/>',
    '  <circle cx="67" cy="50" r="6.4" fill="#ffffff" stroke="#3a332c" stroke-width="3.2"/>',
    '  <circle cx="51" cy="50" r="2.6" fill="#3a332c"/>',
    '  <circle cx="67" cy="50" r="2.6" fill="#3a332c"/>',
    '  <path d="M 44 40 C 48 36 54 36 58 38 M 62 38 C 66 36 72 36 76 40" fill="none" stroke="#3a332c" stroke-width="3.2"/>',
    '  <path d="M 54 63 L 64 63" fill="none" stroke="#3a332c" stroke-width="3.4"/>',
    '  <!-- 正座して気を引きしめる体 -->',
    '  <path d="M 42 72 C 52 64 66 64 76 72 L 84 122 C 74 130 44 130 34 122 Z" fill="#c08f5b" stroke="#3a332c" stroke-width="4.8"/>',
    '  <path d="M 38 108 C 50 114 68 114 80 108" fill="none" stroke="#e36846" stroke-width="6"/>',
    '  <path d="M 44 80 C 34 92 28 104 28 116 M 74 80 C 84 92 90 104 90 116" fill="none" stroke="#3a332c" stroke-width="12"/>',
    '  <path d="M 44 80 C 34 92 28 104 28 116 M 74 80 C 84 92 90 104 90 116" fill="none" stroke="#c08f5b" stroke-width="6.4"/>',
    '  <path d="M 34 128 C 22 136 18 150 24 162 C 30 174 52 174 58 162 C 64 150 60 132 56 126 Z" fill="#9e6d43" stroke="#3a332c" stroke-width="4.8"/>',
    '  <path d="M 66 126 C 62 132 58 150 64 162 C 70 174 92 174 98 162 C 104 150 100 136 88 128 Z" fill="#9e6d43" stroke="#3a332c" stroke-width="4.8"/>',
    '  <path d="M 28 156 C 34 150 48 150 54 156 M 68 156 C 74 150 88 150 94 156" fill="none" stroke="#e7c98f" stroke-width="3.4"/>',
    '  <circle cx="28" cy="120" r="7.5" fill="#f9e3c8" stroke="#3a332c" stroke-width="4"/>',
    '  <circle cx="90" cy="120" r="7.5" fill="#f9e3c8" stroke="#3a332c" stroke-width="4"/>',
    '  <!-- 右：むちを持つ手（攵） -->',
    '  <path d="M 178 178 C 158 166 144 152 136 132 L 152 120 C 160 138 172 150 184 158 Z" fill="#9fc3e0" stroke="#3a332c" stroke-width="4.8"/>',
    '  <circle cx="140" cy="120" r="9" fill="#f9e3c8" stroke="#3a332c" stroke-width="4.2"/>',
    '  <path d="M 152 34 C 146 62 138 90 132 118" fill="none" stroke="#3a332c" stroke-width="10"/>',
    '  <path d="M 152 34 C 146 62 138 90 132 118" fill="none" stroke="#c08f5b" stroke-width="5"/>',
    '  <path d="M 148 34 C 142 24 144 16 152 12 M 154 36 C 160 26 168 22 176 22" fill="none" stroke="#e36846" stroke-width="3.8"/>',
    '  <!-- 引きしめるしるし -->',
    '  <path d="M 100 38 C 108 34 114 26 116 16" fill="none" stroke="#e8b84b" stroke-width="3.8"/>',
    '  <path d="M 104 54 C 112 52 120 48 126 42" fill="none" stroke="#e8b84b" stroke-width="3.8"/>',
    '</g>'
  ].join('');

  /* =========================================================
     警 — 小篆「警」: 上の敬（見はりの人と鐘）と、下の言（ことばの巻物）
     ========================================================= */
  var KEI_KEI_SVG = [
    '<g stroke-linecap="round" stroke-linejoin="round">',
    '  <!-- 上左：見はりを立てる人 -->',
    '  <path d="M 34 34 C 22 26 24 16 36 18 C 34 24 38 30 44 32 Z" fill="#e7c98f" stroke="#3a332c" stroke-width="4"/>',
    '  <path d="M 78 34 C 90 26 88 16 76 18 C 78 24 74 30 68 32 Z" fill="#e7c98f" stroke="#3a332c" stroke-width="4"/>',
    '  <circle cx="56" cy="48" r="17" fill="#f9e3c8" stroke="#3a332c" stroke-width="4.6"/>',
    '  <circle cx="50" cy="47" r="5.4" fill="#ffffff" stroke="#3a332c" stroke-width="3"/>',
    '  <circle cx="63" cy="47" r="5.4" fill="#ffffff" stroke="#3a332c" stroke-width="3"/>',
    '  <circle cx="50" cy="47" r="2.4" fill="#3a332c"/>',
    '  <circle cx="63" cy="47" r="2.4" fill="#3a332c"/>',
    '  <path d="M 52 59 L 60 59" fill="none" stroke="#3a332c" stroke-width="3.2"/>',
    '  <path d="M 40 68 C 48 62 64 62 72 68 L 76 92 C 66 98 46 98 36 92 Z" fill="#c08f5b" stroke="#3a332c" stroke-width="4.4"/>',
    '  <!-- 上右：うち鳴らす鐘 -->',
    '  <path d="M 130 30 C 130 22 154 22 154 30" fill="none" stroke="#3a332c" stroke-width="5"/>',
    '  <path d="M 122 66 C 122 46 132 34 142 34 C 152 34 162 46 162 66 C 156 74 128 74 122 66 Z" fill="#fae39e" stroke="#3a332c" stroke-width="4.6"/>',
    '  <path d="M 132 50 C 132 44 136 40 142 40" fill="none" stroke="#fff6e8" stroke-width="3.4"/>',
    '  <circle cx="142" cy="78" r="5" fill="#b58524" stroke="#3a332c" stroke-width="3.2"/>',
    '  <path d="M 178 20 L 156 46" fill="none" stroke="#3a332c" stroke-width="9"/>',
    '  <path d="M 178 20 L 156 46" fill="none" stroke="#c08f5b" stroke-width="4.4"/>',
    '  <path d="M 118 40 C 110 46 108 56 112 64 M 168 34 C 178 40 182 50 178 60" fill="none" stroke="#e36846" stroke-width="3.8"/>',
    '  <path d="M 126 28 C 122 22 124 16 130 14 M 164 26 C 168 20 166 14 160 12" fill="none" stroke="#e8b84b" stroke-width="3.4"/>',
    '  <!-- 下：ことばの巻物（言） -->',
    '  <rect x="34" y="98" width="132" height="14" rx="7" fill="#9e6d43" stroke="#3a332c" stroke-width="4.4"/>',
    '  <rect x="42" y="112" width="116" height="60" rx="4" fill="#fff6e8" stroke="#3a332c" stroke-width="4.8"/>',
    '  <rect x="34" y="172" width="132" height="14" rx="7" fill="#9e6d43" stroke="#3a332c" stroke-width="4.4"/>',
    '  <rect x="88" y="118" width="24" height="13" rx="4" fill="#f4dec2" stroke="#3a332c" stroke-width="3.2"/>',
    '  <path d="M 56 142 L 144 142 M 56 152 L 144 152 M 56 162 L 128 162" fill="none" stroke="#5a4636" stroke-width="4"/>',
    '  <circle cx="140" cy="127" r="5.5" fill="#c45c5c" stroke="#3a332c" stroke-width="2.6"/>',
    '</g>'
  ].join('');

  /* =========================================================
     劇 — 部品古文字「劇」: 左の豦（虎といのししの激突）と、右の刂（二本の刀）
     ========================================================= */
  var GEKI_SVG = [
    '<g stroke-linecap="round" stroke-linejoin="round">',
    '  <!-- 左：トラ（上・正面の顔） -->',
    '  <path d="M 36 32 L 32 14 L 52 22 Z" fill="#f0c766" stroke="#3a332c" stroke-width="4.2"/>',
    '  <path d="M 76 22 L 96 14 L 92 32 Z" fill="#f0c766" stroke="#3a332c" stroke-width="4.2"/>',
    '  <path d="M 30 44 C 30 26 46 16 64 16 C 82 16 98 26 98 44 C 98 62 84 72 64 72 C 44 72 30 62 30 44 Z" fill="#f0c766" stroke="#3a332c" stroke-width="4.8"/>',
    '  <path d="M 52 22 L 52 34 M 64 18 L 64 34 M 76 22 L 76 34" fill="none" stroke="#3a332c" stroke-width="3.6"/>',
    '  <path d="M 32 46 L 42 48 M 30 56 L 40 54 M 96 46 L 86 48 M 98 56 L 88 54" fill="none" stroke="#3a332c" stroke-width="3.4"/>',
    '  <path d="M 46 40 L 56 43 M 82 40 L 72 43" fill="none" stroke="#3a332c" stroke-width="3"/>',
    '  <circle cx="52" cy="47" r="3.2" fill="#3a332c"/>',
    '  <circle cx="76" cy="47" r="3.2" fill="#3a332c"/>',
    '  <path d="M 56 56 C 60 53 68 53 72 56 C 74 62 70 68 64 68 C 58 68 54 62 56 56 Z" fill="#fff6e8" stroke="#3a332c" stroke-width="3.2"/>',
    '  <path d="M 59 57 L 69 57 L 64 62 Z" fill="#3a332c"/>',
    '  <path d="M 64 62 L 64 66 M 58 64 C 61 68 67 68 70 64" fill="none" stroke="#3a332c" stroke-width="3"/>',
    '  <path d="M 54 60 L 43 58 M 54 64 L 44 66 M 74 60 L 85 58 M 74 64 L 84 66" fill="none" stroke="#3a332c" stroke-width="2.6"/>',
    '  <!-- 左：イノシシ（下・正面の顔） -->',
    '  <path d="M 36 102 L 30 86 L 50 94 Z" fill="#9e6d43" stroke="#3a332c" stroke-width="4.2"/>',
    '  <path d="M 78 94 L 98 86 L 92 102 Z" fill="#9e6d43" stroke="#3a332c" stroke-width="4.2"/>',
    '  <path d="M 28 116 C 28 98 44 88 64 88 C 84 88 100 98 100 116 C 100 136 86 148 64 148 C 42 148 28 136 28 116 Z" fill="#b07a4a" stroke="#3a332c" stroke-width="4.8"/>',
    '  <path d="M 56 89 L 54 81 M 64 87 L 64 79 M 72 89 L 74 81" fill="none" stroke="#3a332c" stroke-width="3.4"/>',
    '  <path d="M 46 108 L 56 112 M 82 108 L 72 112" fill="none" stroke="#3a332c" stroke-width="3.4"/>',
    '  <circle cx="52" cy="114" r="2.8" fill="#3a332c"/>',
    '  <circle cx="76" cy="114" r="2.8" fill="#3a332c"/>',
    '  <ellipse cx="64" cy="128" rx="16" ry="11" fill="#e7c98f" stroke="#3a332c" stroke-width="3.4"/>',
    '  <ellipse cx="58" cy="128" rx="3" ry="4" fill="#3a332c"/>',
    '  <ellipse cx="70" cy="128" rx="3" ry="4" fill="#3a332c"/>',
    '  <path d="M 44 132 C 38 124 38 114 44 108 C 48 118 50 126 52 132 Z" fill="#ffffff" stroke="#3a332c" stroke-width="3"/>',
    '  <path d="M 84 132 C 90 124 90 114 84 108 C 80 118 78 126 76 132 Z" fill="#ffffff" stroke="#3a332c" stroke-width="3"/>',
    '  <!-- 激突のひらめき -->',
    '  ' + sparkle(114, 82, 8),
    '  <path d="M 108 58 L 118 50 M 110 100 L 120 104" fill="none" stroke="#e36846" stroke-width="3.8"/>',
    '  <!-- 右：二本の刀（刂） -->',
    '  <path d="M 148 34 L 156 34 L 156 120 L 152 134 L 148 120 Z" fill="#cbd4db" stroke="#3a332c" stroke-width="4.4"/>',
    '  <path d="M 152 44 L 152 116" fill="none" stroke="#ffffff" stroke-width="3"/>',
    '  <rect x="146" y="132" width="14" height="10" rx="3" fill="#e8b84b" stroke="#3a332c" stroke-width="3.4"/>',
    '  <rect x="146" y="142" width="14" height="26" rx="5" fill="#9e6d43" stroke="#3a332c" stroke-width="4"/>',
    '  <path d="M 174 54 L 182 54 L 182 124 L 178 136 L 174 124 Z" fill="#cbd4db" stroke="#3a332c" stroke-width="4.4"/>',
    '  <path d="M 178 62 L 178 120" fill="none" stroke="#ffffff" stroke-width="3"/>',
    '  <rect x="172" y="134" width="14" height="10" rx="3" fill="#e8b84b" stroke="#3a332c" stroke-width="3.4"/>',
    '  <rect x="172" y="144" width="14" height="24" rx="5" fill="#9e6d43" stroke="#3a332c" stroke-width="4"/>',
    '</g>'
  ].join('');

  /* =========================================================
     激 — 部品古文字「激」: 左の氵（水しぶき）と、右の敫（光を浴びてこらえる人）
     ========================================================= */
  var GEKI_SHIRE_SVG = [
    '<g stroke-linecap="round" stroke-linejoin="round">',
    '  <!-- 左：水しぶき（氵） -->',
    '  <path d="M 16 178 C 14 152 26 134 44 126 C 34 110 38 86 54 74 C 50 98 56 112 64 120 L 60 178 Z" fill="#5fa8cc" stroke="#3a332c" stroke-width="4.8"/>',
    '  <path d="M 26 162 C 32 148 42 138 52 134" fill="none" stroke="#bce2f2" stroke-width="4"/>',
    '  <path d="M 42 96 C 46 88 52 82 58 80" fill="none" stroke="#bce2f2" stroke-width="3.6"/>',
    '  ' + drop(34, 54, 9, '#5fa8cc'),
    '  ' + drop(54, 34, 8, '#bce2f2'),
    '  ' + drop(22, 102, 6, '#bce2f2'),
    '  <path d="M 68 148 C 78 140 84 132 86 122" fill="none" stroke="#5fa8cc" stroke-width="4"/>',
    '  ' + drop(78, 112, 6, '#5fa8cc'),
    '  <!-- 右上：光のしるし（敫の白） -->',
    '  <circle cx="160" cy="48" r="16" fill="#fae39e" stroke="#3a332c" stroke-width="4.6"/>',
    '  <circle cx="160" cy="48" r="7" fill="#fff6e8" stroke="#3a332c" stroke-width="3"/>',
    '  <path d="M 160 24 L 160 15 M 178 34 L 185 29 M 138 34 L 131 29 M 181 62 L 187 66" fill="none" stroke="#e8b84b" stroke-width="4"/>',
    '  <path d="M 126 48 C 118 56 114 66 116 76" fill="none" stroke="#e8b84b" stroke-width="3.6"/>',
    '  <!-- 右：水しぶきをこらえる人 -->',
    '  <path d="M 118 174 L 132 136 L 150 142 L 166 174 L 154 178 L 136 156 L 128 178 Z" fill="#4d7ea8" stroke="#3a332c" stroke-width="4.6"/>',
    '  <path d="M 122 94 C 134 86 152 88 158 100 C 164 114 162 132 154 144 L 130 138 C 138 124 136 108 122 102 Z" fill="#c45c5c" stroke="#3a332c" stroke-width="4.8"/>',
    '  <path d="M 124 100 C 110 96 98 96 88 100" fill="none" stroke="#3a332c" stroke-width="13"/>',
    '  <path d="M 124 100 C 110 96 98 96 88 100" fill="none" stroke="#c45c5c" stroke-width="7"/>',
    '  <circle cx="84" cy="102" r="7.5" fill="#f9e3c8" stroke="#3a332c" stroke-width="4"/>',
    '  <path d="M 148 92 C 158 84 162 72 158 62" fill="none" stroke="#3a332c" stroke-width="13"/>',
    '  <path d="M 148 92 C 158 84 162 72 158 62" fill="none" stroke="#c45c5c" stroke-width="7"/>',
    '  <circle cx="156" cy="58" r="7" fill="#f9e3c8" stroke="#3a332c" stroke-width="4"/>',
    '  <circle cx="132" cy="72" r="18" fill="#f9e3c8" stroke="#3a332c" stroke-width="4.8"/>',
    '  <path d="M 114 68 C 116 52 132 46 146 54 C 150 58 148 64 142 64 C 134 58 124 60 120 70 Z" fill="#5a4636" stroke="#3a332c" stroke-width="4"/>',
    '  <path d="M 122 72 C 125 70 128 70 130 72 M 136 72 C 139 70 142 70 144 72" fill="none" stroke="#3a332c" stroke-width="3"/>',
    '  <path d="M 128 82 C 132 80 135 82 137 84" fill="none" stroke="#3a332c" stroke-width="3"/>',
    '  <path d="M 106 132 C 112 138 118 142 126 144" fill="none" stroke="#5fa8cc" stroke-width="4"/>',
    '  ' + sparkle(102, 46, 4.6),
    '  ' + sparkle(96, 76, 4),
    '</g>'
  ].join('');

  /* =========================================================
     穴 — 小篆「穴」: 屋根の下に、人の通れるほら穴の口が開く
     ========================================================= */
  var ANA_SVG = [
    '<g stroke-linecap="round" stroke-linejoin="round">',
    '  <!-- 岩山のアーチ -->',
    '  <path d="M 30 178 C 26 124 34 70 62 40 C 74 28 88 22 100 20 C 112 22 126 28 138 40 C 166 70 174 124 170 178 Z" fill="#d6b692" stroke="#3a332c" stroke-width="5"/>',
    '  <path d="M 44 166 C 40 122 48 80 70 54 C 80 42 90 38 100 36 C 110 38 120 42 130 54 C 152 80 160 122 156 166" fill="none" stroke="#b58b5f" stroke-width="4"/>',
    '  <!-- ほら穴の口 -->',
    '  <path d="M 60 178 C 58 142 62 104 82 84 C 92 74 108 74 118 84 C 138 104 142 142 140 178 Z" fill="#4a3d34" stroke="#3a332c" stroke-width="5"/>',
    '  <path d="M 78 178 C 76 150 80 122 94 108 C 100 102 108 104 112 110" fill="none" stroke="#8a6a4a" stroke-width="4"/>',
    '  <path d="M 70 100 C 74 90 82 84 90 80 M 110 78 C 118 82 126 90 130 100" fill="none" stroke="#b58b5f" stroke-width="4"/>',
    '  <!-- 屋根の上の草と石 -->',
    '  <path d="M 70 44 C 66 32 68 24 74 18 M 78 40 C 78 30 82 24 88 20 M 122 40 C 124 30 128 24 134 20 M 130 46 C 136 34 138 28 138 20" fill="none" stroke="#3f7340" stroke-width="4"/>',
    '  <circle cx="60" cy="60" r="7" fill="#b8b2a6" stroke="#3a332c" stroke-width="3.6"/>',
    '  <circle cx="142" cy="58" r="6" fill="#b8b2a6" stroke="#3a332c" stroke-width="3.6"/>',
    '  <!-- 足もとの石と草 -->',
    '  <path d="M 14 178 C 26 168 44 166 56 178 Z" fill="#b8b2a6" stroke="#3a332c" stroke-width="4.4"/>',
    '  <path d="M 144 178 C 156 166 174 168 186 178 Z" fill="#b8b2a6" stroke="#3a332c" stroke-width="4.4"/>',
    '  <path d="M 24 176 C 18 168 16 160 18 152 M 32 176 C 32 166 34 160 38 154 M 166 176 C 172 168 176 162 174 154" fill="none" stroke="#3f7340" stroke-width="4"/>',
    '  <path d="M 40 182 C 76 178 124 178 160 182" fill="none" stroke="#b58b5f" stroke-width="4"/>',
    '</g>'
  ].join('');

  /* =========================================================
     券 — 小篆「券」: 上の龹（両手で持つ券）と、下の刀（曲がったかたな）
     ========================================================= */
  var KEN_TICKET_SVG = [
    '<g stroke-linecap="round" stroke-linejoin="round">',
    '  <!-- 上の券（半券つきの紙） -->',
    '  <path d="M 46 34 L 154 34 C 160 34 164 38 164 44 L 164 96 C 164 102 160 106 154 106 L 46 106 C 40 106 36 102 36 96 L 36 44 C 36 38 40 34 46 34 Z" fill="#fff6e8" stroke="#3a332c" stroke-width="4.8"/>',
    '  <path d="M 124 34 L 124 106" fill="none" stroke="#9e6d43" stroke-width="3.4" stroke-dasharray="7 6"/>',
    '  <path d="M 52 54 L 112 54 M 52 68 L 112 68 M 52 82 L 104 82" fill="none" stroke="#5a4636" stroke-width="3.8"/>',
    '  <circle cx="92" cy="90" r="8" fill="#e88c8c" stroke="#3a332c" stroke-width="3.2"/>',
    '  <path d="M 140 52 L 152 52 L 152 64 L 140 64 Z" fill="#fae39e" stroke="#3a332c" stroke-width="3"/>',
    '  <!-- 券をはさむ両手 -->',
    '  <path d="M 14 132 C 20 112 28 100 38 92 L 50 104 C 42 112 36 122 32 138 Z" fill="#9fc3e0" stroke="#3a332c" stroke-width="4.6"/>',
    '  <path d="M 184 132 C 178 112 170 100 160 92 L 148 104 C 156 112 162 122 166 138 Z" fill="#9fc3e0" stroke="#3a332c" stroke-width="4.6"/>',
    '  <circle cx="39" cy="92" r="9" fill="#f9e3c8" stroke="#3a332c" stroke-width="4"/>',
    '  <circle cx="159" cy="92" r="9" fill="#f9e3c8" stroke="#3a332c" stroke-width="4"/>',
    '  <!-- 上のリボン（龹の丷） -->',
    '  <path d="M 62 30 C 54 20 56 14 64 12 C 66 18 68 24 72 30" fill="#e8b84b" stroke="#3a332c" stroke-width="3.8"/>',
    '  <path d="M 138 30 C 146 20 144 14 136 12 C 134 18 132 24 128 30" fill="#e8b84b" stroke="#3a332c" stroke-width="3.8"/>',
    '  <!-- 下：曲がった刀 -->',
    '  <path d="M 30 142 C 56 128 104 124 142 132 C 150 140 150 150 142 158 C 108 164 70 166 46 162 C 34 160 26 150 30 142 Z" fill="#cbd4db" stroke="#3a332c" stroke-width="4.8"/>',
    '  <path d="M 46 148 C 76 136 112 134 140 142" fill="none" stroke="#ffffff" stroke-width="3.6"/>',
    '  <path d="M 54 156 C 80 150 108 148 132 150" fill="none" stroke="#8e9aa3" stroke-width="3"/>',
    '  <path d="M 138 130 C 156 134 170 144 178 156 L 160 170 C 152 160 140 150 126 146 Z" fill="#9e6d43" stroke="#3a332c" stroke-width="4.6"/>',
    '  <circle cx="152" cy="154" r="4" fill="#fae39e" stroke="#3a332c" stroke-width="2.8"/>',
    '  <path d="M 32 144 C 24 142 18 146 16 152" fill="none" stroke="#3a332c" stroke-width="4"/>',
    '  <!-- ひらめき -->',
    '  ' + sparkle(184, 50, 4.4),
    '  ' + sparkle(16, 62, 4.0),
    '</g>'
  ].join('');

  /* =========================================================
     絹 — 部品古文字「絹」: 左の糸（絹糸の束）と、右の肙（口＋月の絹布）
     ========================================================= */
  var KEN_KINU_SVG = [
    '<g stroke-linecap="round" stroke-linejoin="round">',
    '  <!-- 左：糸の束 -->',
    '  <path d="M 26 44 L 72 44 C 78 44 78 54 72 54 L 26 54 C 20 54 20 44 26 44 Z" fill="#c08f5b" stroke="#3a332c" stroke-width="4.4"/>',
    '  <path d="M 48 54 C 24 72 24 104 48 112 C 72 104 72 72 48 54 Z" fill="#fad0d0" stroke="#3a332c" stroke-width="4.6"/>',
    '  <path d="M 48 108 C 24 126 24 156 48 164 C 72 156 72 126 48 108 Z" fill="#fad0d0" stroke="#3a332c" stroke-width="4.6"/>',
    '  <path d="M 48 86 C 38 80 34 74 36 66 M 48 86 C 58 80 62 74 60 66 M 48 138 C 38 132 34 126 36 118 M 48 138 C 58 132 62 126 60 118" fill="none" stroke="#3a332c" stroke-width="3"/>',
    '  <path d="M 40 164 C 34 172 26 178 18 180" fill="none" stroke="#3a332c" stroke-width="5"/>',
    '  <path d="M 40 164 C 34 172 26 178 18 180" fill="none" stroke="#fff6e8" stroke-width="2.6"/>',
    '  <!-- 右：掛けられた絹布と口（肙） -->',
    '  <rect x="92" y="56" width="88" height="12" rx="6" fill="#9e6d43" stroke="#3a332c" stroke-width="4.4"/>',
    '  <circle cx="92" cy="62" r="7" fill="#c08f5b" stroke="#3a332c" stroke-width="3.6"/>',
    '  <circle cx="180" cy="62" r="7" fill="#c08f5b" stroke="#3a332c" stroke-width="3.6"/>',
    '  <path d="M 104 68 C 102 106 100 146 104 168 C 116 176 164 176 174 168 C 176 146 174 106 172 68 Z" fill="#f4a6b8" stroke="#3a332c" stroke-width="4.8"/>',
    '  <path d="M 118 84 C 114 110 114 140 118 158 M 136 82 C 134 110 134 142 136 160 M 154 84 C 158 110 158 140 154 158" fill="none" stroke="#e07a95" stroke-width="3.6"/>',
    '  <path d="M 108 146 C 120 152 130 144 140 150 C 150 156 162 148 172 152" fill="none" stroke="#fff6e8" stroke-width="3.6"/>',
    '  <rect x="120" y="24" width="42" height="30" rx="8" fill="#fff6e8" stroke="#3a332c" stroke-width="4.4"/>',
    '  <path d="M 130 34 L 152 34" fill="none" stroke="#e07a95" stroke-width="3.4"/>',
    '  <path d="M 104 68 C 108 58 114 50 120 44 M 172 68 C 168 58 164 50 160 44" fill="none" stroke="#3a332c" stroke-width="4"/>',
    '  ' + sparkle(102, 38, 4.4),
    '  ' + sparkle(178, 34, 4.4),
    '</g>'
  ].join('');

  /* =========================================================
     権 — 小篆「権」: 左の木（木）と、右の雚（二羽のひなを連れた水鳥）
     ========================================================= */
  var KEN_SVG = [
    '<g stroke-linecap="round" stroke-linejoin="round">',
    '  <!-- 左：木 -->',
    '  <path d="M 38 178 C 44 142 44 108 42 80 L 60 80 C 58 108 58 142 64 178 Z" fill="#c08f5b" stroke="#3a332c" stroke-width="4.6"/>',
    '  <path d="M 50 108 C 36 96 28 82 26 68 M 52 100 C 68 86 78 74 82 60" fill="none" stroke="#3a332c" stroke-width="11"/>',
    '  <path d="M 50 108 C 36 96 28 82 26 68 M 52 100 C 68 86 78 74 82 60" fill="none" stroke="#c08f5b" stroke-width="5.6"/>',
    '  <circle cx="32" cy="58" r="18" fill="#8fbf6a" stroke="#3a332c" stroke-width="4.8"/>',
    '  <circle cx="76" cy="48" r="20" fill="#68a365" stroke="#3a332c" stroke-width="4.8"/>',
    '  <circle cx="48" cy="36" r="19" fill="#8fbf6a" stroke="#3a332c" stroke-width="4.8"/>',
    '  <path d="M 38 168 C 30 172 24 174 18 174 M 62 168 C 70 172 76 174 82 174" fill="none" stroke="#3a332c" stroke-width="4"/>',
    '  <!-- 右：二羽のひな（雚の二つの口） -->',
    '  <circle cx="108" cy="32" r="13" fill="#fae39e" stroke="#3a332c" stroke-width="4.2"/>',
    '  <path d="M 96 34 C 90 34 88 38 88 42 C 94 44 100 42 102 38 Z" fill="#e8b84b" stroke="#3a332c" stroke-width="3"/>',
    '  <circle cx="112" cy="28" r="2.2" fill="#3a332c"/>',
    '  <circle cx="158" cy="28" r="13" fill="#fae39e" stroke="#3a332c" stroke-width="4.2"/>',
    '  <path d="M 170 30 C 176 30 178 34 178 38 C 172 40 166 38 164 34 Z" fill="#e8b84b" stroke="#3a332c" stroke-width="3"/>',
    '  <circle cx="154" cy="24" r="2.2" fill="#3a332c"/>',
    '  <!-- 右：親鳥（くちばしの長い水鳥） -->',
    '  <path d="M 124 154 C 122 132 132 116 148 112 C 164 108 178 118 180 134 C 182 150 170 162 154 164 C 142 166 130 162 124 154 Z" fill="#eef0ec" stroke="#3a332c" stroke-width="4.8"/>',
    '  <path d="M 144 136 C 154 130 166 132 172 140" fill="none" stroke="#8e9aa3" stroke-width="3.6"/>',
    '  <path d="M 140 118 C 144 104 142 94 132 86" fill="none" stroke="#3a332c" stroke-width="13"/>',
    '  <path d="M 140 118 C 144 104 142 94 132 86" fill="none" stroke="#eef0ec" stroke-width="7"/>',
    '  <circle cx="128" cy="82" r="12" fill="#eef0ec" stroke="#3a332c" stroke-width="4.4"/>',
    '  <path d="M 120 80 L 86 92 L 120 88 Z" fill="#e8b84b" stroke="#3a332c" stroke-width="4"/>',
    '  <circle cx="124" cy="78" r="2.2" fill="#3a332c"/>',
    '  <path d="M 140 162 L 136 178 M 160 162 L 164 178" fill="none" stroke="#3a332c" stroke-width="4.6"/>',
    '  <path d="M 128 178 L 144 178 M 156 178 L 172 178" fill="none" stroke="#3a332c" stroke-width="4.2"/>',
    '  <path d="M 112 176 C 130 168 156 168 178 176" fill="none" stroke="#5fa8cc" stroke-width="5"/>',
    '  <ellipse cx="146" cy="180" rx="34" ry="6" fill="#bce2f2" stroke="#3a332c" stroke-width="3.2"/>',
    '  ' + sparkle(176, 90, 4.0),
    '</g>'
  ].join('');

  /* =========================================================
     憲 — 部品古文字「憲」: 屋根（宀）・筆（丰）・網の法文（网）・心（心）の縦積み
     ========================================================= */
  var KEN_LAW_SVG = [
    '<g stroke-linecap="round" stroke-linejoin="round">',
    '  <!-- 屋根（宀） -->',
    '  <path d="M 42 46 C 56 26 76 18 100 18 C 124 18 144 26 158 46 C 150 50 142 48 136 44 L 64 44 C 58 48 50 50 42 46 Z" fill="#c45c5c" stroke="#3a332c" stroke-width="4.8"/>',
    '  <path d="M 100 18 L 100 10" fill="none" stroke="#3a332c" stroke-width="5"/>',
    '  <path d="M 92 44 L 108 44" fill="none" stroke="#f8b195" stroke-width="3.2"/>',
    '  <!-- 筆（丰） -->',
    '  <rect x="96" y="52" width="9" height="30" rx="4" fill="#c08f5b" stroke="#3a332c" stroke-width="3.6"/>',
    '  <path d="M 76 58 L 124 58 M 80 70 L 120 70 M 84 82 L 116 82" fill="none" stroke="#3a332c" stroke-width="5.6"/>',
    '  <path d="M 96 82 L 100 94 L 104 82 Z" fill="#5a4636" stroke="#3a332c" stroke-width="3"/>',
    '  <!-- 網の法文（网） -->',
    '  <rect x="46" y="98" width="108" height="42" rx="6" fill="#f4dec2" stroke="#3a332c" stroke-width="4.8"/>',
    '  <path d="M 82 100 L 82 138 M 118 100 L 118 138 M 48 119 L 152 119" fill="none" stroke="#5a4636" stroke-width="3.6"/>',
    '  <path d="M 60 108 L 74 108 M 96 108 L 112 108 M 132 108 L 144 108" fill="none" stroke="#5a4636" stroke-width="3"/>',
    '  <circle cx="100" cy="119" r="5" fill="#e88c8c" stroke="#3a332c" stroke-width="2.6"/>',
    '  <!-- 心（心） -->',
    '  ' + heart(100, 161, 26, '#e88c8c'),
    '  <path d="M 92 150 C 94 144 100 140 106 142" fill="none" stroke="#fad0d0" stroke-width="3.4"/>',
    '  <path d="M 56 158 C 48 162 44 170 46 178 M 144 158 C 152 162 156 170 154 178" fill="none" stroke="#e36846" stroke-width="3.8"/>',
    '  ' + sparkle(38, 114, 4.0),
    '  ' + sparkle(164, 114, 4.0),
    '</g>'
  ].join('');

  /* =========================================================
     厳 — 金文「厳」: 上の三つの口（吅＋口）と、下の敢（道具を手に進む勇士）
     ========================================================= */
  var GEN_SVG = [
    '<g stroke-linecap="round" stroke-linejoin="round">',
    '  <!-- 上の口（三つ） -->',
    '  <path d="M 26 22 L 24 44 C 24 50 30 54 40 54 C 50 54 56 50 56 44 L 54 22 L 44 22 L 44 42 L 36 42 L 36 22 Z" fill="#fff6e8" stroke="#3a332c" stroke-width="4.4"/>',
    '  <ellipse cx="40" cy="38" rx="8" ry="9" fill="#6b3a3a" stroke="#3a332c" stroke-width="3"/>',
    '  <ellipse cx="40" cy="44" rx="5" ry="3" fill="#f4a6b8"/>',
    '  <path d="M 86 18 L 84 40 C 84 46 90 50 100 50 C 110 50 116 46 116 40 L 114 18 L 104 18 L 104 38 L 96 38 L 96 18 Z" fill="#fff6e8" stroke="#3a332c" stroke-width="4.4"/>',
    '  <ellipse cx="100" cy="34" rx="8" ry="9" fill="#6b3a3a" stroke="#3a332c" stroke-width="3"/>',
    '  <ellipse cx="100" cy="40" rx="5" ry="3" fill="#f4a6b8"/>',
    '  <path d="M 146 22 L 144 44 C 144 50 150 54 160 54 C 170 54 176 50 176 44 L 174 22 L 164 22 L 164 42 L 156 42 L 156 22 Z" fill="#fff6e8" stroke="#3a332c" stroke-width="4.4"/>',
    '  <ellipse cx="160" cy="38" rx="8" ry="9" fill="#6b3a3a" stroke="#3a332c" stroke-width="3"/>',
    '  <ellipse cx="160" cy="44" rx="5" ry="3" fill="#f4a6b8"/>',
    '  <!-- 下：勇士（敢） -->',
    '  <circle cx="100" cy="88" r="17" fill="#f9e3c8" stroke="#3a332c" stroke-width="4.8"/>',
    '  <path d="M 84 82 C 86 68 100 62 114 70 C 118 74 116 80 110 80 C 104 74 94 74 90 84 Z" fill="#5a4636" stroke="#3a332c" stroke-width="4"/>',
    '  <path d="M 92 86 L 98 84 M 104 86 L 110 84" fill="none" stroke="#3a332c" stroke-width="3.4"/>',
    '  <path d="M 92 98 L 108 98" fill="none" stroke="#3a332c" stroke-width="3.4"/>',
    '  <path d="M 74 106 C 84 98 116 98 126 106 L 132 150 L 68 150 Z" fill="#4d7ea8" stroke="#3a332c" stroke-width="4.8"/>',
    '  <path d="M 86 108 L 86 146 M 100 108 L 100 146 M 114 108 L 114 146" fill="none" stroke="#2d5478" stroke-width="3.2"/>',
    '  <path d="M 72 150 L 66 176 L 84 178 L 90 152 Z" fill="#2d5478" stroke="#3a332c" stroke-width="4.4"/>',
    '  <path d="M 110 152 L 116 178 L 134 176 L 128 150 Z" fill="#2d5478" stroke="#3a332c" stroke-width="4.4"/>',
    '  <!-- 道具を構える腕 -->',
    '  <path d="M 124 112 C 138 106 150 100 158 92" fill="none" stroke="#3a332c" stroke-width="13"/>',
    '  <path d="M 124 112 C 138 106 150 100 158 92" fill="none" stroke="#4d7ea8" stroke-width="7"/>',
    '  <circle cx="160" cy="90" r="8" fill="#f9e3c8" stroke="#3a332c" stroke-width="4"/>',
    '  <path d="M 158 90 L 178 46" fill="none" stroke="#3a332c" stroke-width="9"/>',
    '  <path d="M 158 90 L 178 46" fill="none" stroke="#c08f5b" stroke-width="4.6"/>',
    '  <path d="M 172 36 L 186 44 L 178 66 L 164 56 Z" fill="#8e9aa3" stroke="#3a332c" stroke-width="4.2"/>',
    '  <!-- 左手の盾 -->',
    '  <circle cx="56" cy="136" r="17" fill="#fae39e" stroke="#3a332c" stroke-width="4.8"/>',
    '  <circle cx="56" cy="136" r="8" fill="#e36846" stroke="#3a332c" stroke-width="3.2"/>',
    '  <path d="M 74 118 C 66 120 60 124 56 130" fill="none" stroke="#3a332c" stroke-width="12"/>',
    '  <path d="M 74 118 C 66 120 60 124 56 130" fill="none" stroke="#4d7ea8" stroke-width="6.4"/>',
    '</g>'
  ].join('');

  /* =========================================================
     己 — 甲骨文「己」: くねって曲がった糸巻きの道具
     ========================================================= */
  var KI_SVG = [
    '<g stroke-linecap="round" stroke-linejoin="round">',
    '  <!-- 糸巻き道具の上バー（右上へ） -->',
    '  <path d="M 50 22 C 86 24 132 34 174 48" fill="none" stroke="#3a332c" stroke-width="17"/>',
    '  <path d="M 50 22 C 86 24 132 34 174 48" fill="none" stroke="#c08f5b" stroke-width="10"/>',
    '  <path d="M 62 24 C 96 27 132 36 164 46" fill="none" stroke="#e7c98f" stroke-width="3.2"/>',
    '  <!-- つりさがった軸 -->',
    '  <path d="M 130 38 C 128 62 126 88 124 112" fill="none" stroke="#3a332c" stroke-width="17"/>',
    '  <path d="M 130 38 C 128 62 126 88 124 112" fill="none" stroke="#c08f5b" stroke-width="10"/>',
    '  <path d="M 127 46 C 126 66 124 86 122 106" fill="none" stroke="#e7c98f" stroke-width="3"/>',
    '  <!-- 下のコの字の枠 -->',
    '  <path d="M 36 106 C 36 100 40 98 46 98 L 114 108" fill="none" stroke="#3a332c" stroke-width="17"/>',
    '  <path d="M 36 106 C 36 100 40 98 46 98 L 114 108" fill="none" stroke="#c08f5b" stroke-width="10"/>',
    '  <path d="M 38 104 C 38 122 38 146 40 164 L 142 170" fill="none" stroke="#3a332c" stroke-width="17"/>',
    '  <path d="M 38 104 C 38 122 38 146 40 164 L 142 170" fill="none" stroke="#c08f5b" stroke-width="10"/>',
    '  <path d="M 44 108 C 44 126 44 146 46 160 L 132 164" fill="none" stroke="#e7c98f" stroke-width="3"/>',
    '  <!-- 巻き取られた糸 -->',
    '  <ellipse cx="92" cy="136" rx="26" ry="20" fill="#fad0d0" stroke="#3a332c" stroke-width="4.4"/>',
    '  <path d="M 72 130 C 82 122 102 120 112 128 M 70 140 C 80 132 104 130 116 138 M 76 148 C 88 142 104 142 114 146" fill="none" stroke="#e07a95" stroke-width="3.2"/>',
    '  <path d="M 118 140 C 132 142 148 148 158 158 C 164 164 160 172 152 170" fill="none" stroke="#3a332c" stroke-width="5"/>',
    '  <path d="M 118 140 C 132 142 148 148 158 158 C 164 164 160 172 152 170" fill="none" stroke="#fff6e8" stroke-width="2.6"/>',
    '  <!-- 取っ手 -->',
    '  <circle cx="176" cy="50" r="7" fill="#9e6d43" stroke="#3a332c" stroke-width="3.8"/>',
    '  ' + sparkle(66, 62, 4.2),
    '  ' + sparkle(166, 116, 4.2),
    '</g>'
  ].join('');

  /* =========================================================
     呼 — 部品古文字「呼」: 左の口（よびかける口）と、右の乎（吐き出した息のしるし）
     ========================================================= */
  var KO_SVG = [
    '<g stroke-linecap="round" stroke-linejoin="round">',
    '  <!-- 左：よびかける口 -->',
    '  <path d="M 22 100 C 20 74 36 58 56 62 C 78 66 88 86 84 108 C 80 132 62 146 42 142 C 28 138 22 122 22 100 Z" fill="#e88c8c" stroke="#3a332c" stroke-width="5"/>',
    '  <path d="M 36 102 C 36 84 46 74 58 76 C 70 78 76 90 72 106 C 70 122 58 132 48 130 C 40 128 36 116 36 102 Z" fill="#6b3a3a" stroke="#3a332c" stroke-width="3.8"/>',
    '  <path d="M 52 122 C 60 116 68 118 70 126 C 64 132 56 130 52 122 Z" fill="#f4a6b8" stroke="#3a332c" stroke-width="2.8"/>',
    '  <path d="M 26 84 C 32 72 44 66 56 68" fill="none" stroke="#fad0d0" stroke-width="3.6"/>',
    '  <!-- 右：ふき出した息の雲（乎） -->',
    '  ' + drop(116, 42, 8, '#bce2f2'),
    '  ' + drop(146, 38, 8, '#bce2f2'),
    '  <path d="M 104 96 C 96 78 110 62 132 64 C 148 54 172 64 176 84 C 188 96 182 120 160 124 C 150 136 124 134 118 120 C 104 114 98 106 104 96 Z" fill="#bce2f2" stroke="#3a332c" stroke-width="4.8"/>',
    '  <path d="M 118 88 C 128 80 144 80 154 88 M 120 104 C 132 110 148 110 160 104" fill="none" stroke="#5fa8cc" stroke-width="4"/>',
    '  <path d="M 136 124 C 132 140 132 154 136 168" fill="none" stroke="#3a332c" stroke-width="5"/>',
    '  <path d="M 136 124 C 132 140 132 154 136 168" fill="none" stroke="#bce2f2" stroke-width="2.6"/>',
    '  <path d="M 100 94 C 94 98 90 104 90 110 M 100 116 C 94 118 90 122 88 128" fill="none" stroke="#5fa8cc" stroke-width="4"/>',
    '  <!-- 声のにじみ -->',
    '  <path d="M 92 68 C 98 64 104 64 110 68" fill="none" stroke="#e8b84b" stroke-width="3.6"/>',
    '  ' + sparkle(172, 48, 4.4),
    '  ' + sparkle(64, 32, 4.0),
    '</g>'
  ].join('');

  /* =========================================================
     誤 — 部品古文字「誤」: 左の言（ことばの札）と、右の呉（大きな口を開けてわめく人）
     ========================================================= */
  var GO_SVG = [
    '<g stroke-linecap="round" stroke-linejoin="round">',
    '  <!-- 左：ことばの札（言） -->',
    '  <rect x="28" y="38" width="48" height="12" rx="6" fill="#9e6d43" stroke="#3a332c" stroke-width="4.2"/>',
    '  <rect x="32" y="50" width="40" height="112" rx="4" fill="#fff6e8" stroke="#3a332c" stroke-width="4.6"/>',
    '  <rect x="28" y="162" width="48" height="12" rx="6" fill="#9e6d43" stroke="#3a332c" stroke-width="4.2"/>',
    '  <rect x="42" y="58" width="20" height="14" rx="4" fill="#f4dec2" stroke="#3a332c" stroke-width="3"/>',
    '  <path d="M 40 86 L 64 86 M 40 100 L 64 100 M 40 114 L 64 114 M 42 130 C 50 126 56 126 62 130 M 40 144 L 64 144" fill="none" stroke="#5a4636" stroke-width="3.4"/>',
    '  <circle cx="52" cy="154" r="5" fill="#c45c5c" stroke="#3a332c" stroke-width="2.6"/>',
    '  <!-- 右：大きくわめく人（呉） -->',
    '  <circle cx="138" cy="42" r="23" fill="#f9e3c8" stroke="#3a332c" stroke-width="4.8"/>',
    '  <path d="M 116 36 C 118 18 140 10 158 20 C 164 24 162 32 156 32 C 146 26 132 26 124 38 Z" fill="#5a4636" stroke="#3a332c" stroke-width="4.2"/>',
    '  <circle cx="128" cy="30" r="2.6" fill="#3a332c"/>',
    '  <circle cx="148" cy="30" r="2.6" fill="#3a332c"/>',
    '  <path d="M 122 48 C 126 42 150 42 154 48 C 158 58 152 68 138 68 C 124 68 118 58 122 48 Z" fill="#6b3a3a" stroke="#3a332c" stroke-width="3.6"/>',
    '  <path d="M 132 62 C 136 58 142 58 146 62 C 142 66 136 66 132 62 Z" fill="#f4a6b8"/>',
    '  <!-- 大の字に手を広げる体（天） -->',
    '  <path d="M 112 82 C 124 76 156 76 168 82 L 172 128 C 158 134 122 134 108 128 Z" fill="#8fbf6a" stroke="#3a332c" stroke-width="4.6"/>',
    '  <path d="M 114 90 C 104 100 94 108 84 114" fill="none" stroke="#3a332c" stroke-width="13"/>',
    '  <path d="M 114 90 C 104 100 94 108 84 114" fill="none" stroke="#8fbf6a" stroke-width="7"/>',
    '  <circle cx="80" cy="116" r="8" fill="#f9e3c8" stroke="#3a332c" stroke-width="4"/>',
    '  <path d="M 166 90 C 172 98 176 104 178 108" fill="none" stroke="#3a332c" stroke-width="13"/>',
    '  <path d="M 166 90 C 172 98 176 104 178 108" fill="none" stroke="#8fbf6a" stroke-width="7"/>',
    '  <circle cx="177" cy="112" r="7.5" fill="#f9e3c8" stroke="#3a332c" stroke-width="4"/>',
    '  <path d="M 114 130 L 106 170 L 122 172 L 128 132 Z" fill="#4d7ea8" stroke="#3a332c" stroke-width="4.4"/>',
    '  <path d="M 122 132 L 130 172 L 146 170 L 136 130 Z" fill="#4d7ea8" stroke="#3a332c" stroke-width="4.4"/>',
    '  <path d="M 100 172 L 122 172 M 130 172 L 152 172" fill="none" stroke="#3a332c" stroke-width="5"/>',
    '  <!-- 間違いのしるし -->',
    '  <path d="M 158 60 L 172 74 M 172 60 L 158 74" fill="none" stroke="#c45c5c" stroke-width="5"/>',
    '  ' + drop(128, 76, 6, '#5fa8cc'),
    '</g>'
  ].join('');

  /* =========================================================
     后 — 甲骨文「后」: 人の体（尸）に、大きく開いた口を添えて命令を下す
     ========================================================= */
  var KO_GO_SVG = [
    '<g stroke-linecap="round" stroke-linejoin="round">',
    '  <!-- 尸: からだを丸めてかがむ母 -->',
    '  <path d="M 97 55.5 C 88 58 82 69 78 82 C 74.5 93 71.8 105 71.8 115 C 71.6 123 75 129 80 133.5" fill="none" stroke="#3a332c" stroke-width="14"/>',
    '  <path d="M 97 55.5 C 88 58 82 69 78 82 C 74.5 93 71.8 105 71.8 115 C 71.6 123 75 129 80 133.5" fill="none" stroke="#c45c5c" stroke-width="8.4"/>',
    '  <path d="M 79 88 C 86 83 94 80 102 77 C 101 81 96 85 90 88 C 86 90 82 90 79 88 Z" fill="#c45c5c" stroke="#3a332c" stroke-width="4.2"/>',
    '  <circle cx="102.5" cy="77" r="4" fill="#f9e3c8" stroke="#3a332c" stroke-width="3.4"/>',
    '  <circle cx="91.5" cy="61.6" r="10.2" fill="#f9e3c8" stroke="#3a332c" stroke-width="4.4"/>',
    '  <path d="M 83 60 C 84 53 93 50 101 54 C 103 55 102 58 99 58 C 93 56 88 57 86 62 Z" fill="#5a4636" stroke="#3a332c" stroke-width="3.4"/>',
    '  <circle cx="89" cy="63" r="1.8" fill="#3a332c"/>',
    '  <circle cx="97" cy="62.5" r="1.8" fill="#3a332c"/>',
    '  <path d="M 90.5 67 C 92.5 68.6 95 68.6 97 66.8" fill="none" stroke="#3a332c" stroke-width="2.2"/>',
    '  <!-- 口: 生まれたばかりの赤ちゃん（まるい口） -->',
    '  <path d="M 94.5 118 C 94.2 112 98 108 103.5 108.5 C 108 113 113 116.5 119 117 C 124 117.2 128.5 113.5 132.8 109.5 C 136.5 113 140.3 118 140.8 125 C 141 132 139.5 139 135 142.5 C 129 145.6 118 145.21 109 145.21 C 100 145.21 95 141 94.2 134 C 94 128 94.2 122 94.5 118 Z" fill="#f4a6b8" stroke="#3a332c" stroke-width="4.8"/>',
    '  <path d="M 100 113 C 102 111 104.5 110 107 110.4" fill="none" stroke="#fad0d0" stroke-width="3"/>',
    '  <circle cx="107" cy="124.5" r="2.1" fill="#3a332c"/>',
    '  <circle cx="121" cy="124.5" r="2.1" fill="#3a332c"/>',
    '  <path d="M 102 135 C 108 131.8 118 131.8 124 135 C 118 138.6 108 138.6 102 135 Z" fill="#fff6e8" stroke="#3a332c" stroke-width="3.2"/>',
    '  <circle cx="100" cy="129" r="3.2" fill="#f28ba0"/>',
    '  <circle cx="128" cy="129" r="3.2" fill="#f28ba0"/>',
    '  ' + sparkle(126, 64, 3.4),
    '</g>',
  ].join('');

  /* =========================================================
     孝 — 金文「孝」: 老いた人（老）を、下の子（子）が背負って支える
     ========================================================= */
  var KOU_SVG = [
    '<g stroke-linecap="round" stroke-linejoin="round">',
    '  <!-- 上：おいたの頭と長い白髪（老） -->',
    '  <circle cx="98" cy="40" r="19" fill="#f9e3c8" stroke="#3a332c" stroke-width="4.8"/>',
    '  <path d="M 78 36 C 80 18 102 12 118 22 C 124 26 122 34 116 34 C 106 28 92 28 86 40 Z" fill="#eef0ec" stroke="#3a332c" stroke-width="4.2"/>',
    '  <path d="M 88 38 C 100 32 112 34 120 40" fill="none" stroke="#3a332c" stroke-width="3.2"/>',
    '  <path d="M 86 46 C 90 44 93 44 95 46 M 102 46 C 105 44 108 44 110 46" fill="none" stroke="#3a332c" stroke-width="3"/>',
    '  <path d="M 92 56 C 96 54 100 54 104 56" fill="none" stroke="#3a332c" stroke-width="3"/>',
    '  <!-- おいたの体（前にかがむ） -->',
    '  <path d="M 78 62 C 88 54 112 54 122 64 C 126 84 124 104 118 120 L 82 118 C 78 100 76 80 78 62 Z" fill="#c08f5b" stroke="#3a332c" stroke-width="4.8"/>',
    '  <path d="M 80 92 C 92 98 110 98 122 92" fill="none" stroke="#e7c98f" stroke-width="4"/>',
    '  <!-- おいたの杖 -->',
    '  <path d="M 148 58 C 152 52 160 54 160 64 C 158 92 158 122 160 150" fill="none" stroke="#3a332c" stroke-width="11"/>',
    '  <path d="M 148 58 C 152 52 160 54 160 64 C 158 92 158 122 160 150" fill="none" stroke="#c08f5b" stroke-width="5.6"/>',
    '  <path d="M 126 78 C 138 76 148 72 154 66" fill="none" stroke="#3a332c" stroke-width="12"/>',
    '  <path d="M 126 78 C 138 76 148 72 154 66" fill="none" stroke="#c08f5b" stroke-width="6.4"/>',
    '  <circle cx="156" cy="64" r="6.5" fill="#f9e3c8" stroke="#3a332c" stroke-width="4"/>',
    '  <!-- 下：背負う子（子） -->',
    '  <circle cx="92" cy="130" r="18" fill="#f9e3c8" stroke="#3a332c" stroke-width="4.8"/>',
    '  <path d="M 74 124 C 76 108 96 102 110 110 C 114 114 112 120 106 120 C 98 114 86 114 82 126 Z" fill="#5a4636" stroke="#3a332c" stroke-width="4.2"/>',
    '  <path d="M 84 132 C 87 130 90 130 92 132 M 98 132 C 101 130 104 130 106 132" fill="none" stroke="#3a332c" stroke-width="3"/>',
    '  <path d="M 86 141 C 90 144 96 144 100 140" fill="none" stroke="#3a332c" stroke-width="3.2"/>',
    '  <path d="M 72 150 C 82 144 106 144 116 152 L 118 176 C 104 184 78 184 64 174 Z" fill="#9fc3e0" stroke="#3a332c" stroke-width="4.8"/>',
    '  <path d="M 72 152 C 62 146 56 138 58 128 M 114 150 C 122 142 126 134 124 126" fill="none" stroke="#3a332c" stroke-width="12"/>',
    '  <path d="M 72 152 C 62 146 56 138 58 128 M 114 150 C 122 142 126 134 124 126" fill="none" stroke="#9fc3e0" stroke-width="6.4"/>',
    '  <circle cx="58" cy="124" r="6.5" fill="#f9e3c8" stroke="#3a332c" stroke-width="4"/>',
    '  <circle cx="124" cy="122" r="6.5" fill="#f9e3c8" stroke="#3a332c" stroke-width="4"/>',
    '  <path d="M 98 122 L 98 144" fill="none" stroke="#3a332c" stroke-width="5"/>',
    '  <!-- やさしさの光 -->',
    '  ' + sparkle(40, 56, 4.4),
    '  ' + sparkle(170, 116, 4.4),
    '</g>'
  ].join('');

  /* =========================================================
     エントリ登録（24字）
     ========================================================= */
  window.APP17_V2_ITEMS.push(
    /* 疑（会意） */
    {
      char: '疑',
      mode: 'ideograph',
      components: [
        { glyph: '人', label: 'ひと' },
        { glyph: '止', label: '立ち止まる' },
        { glyph: '道', label: '道' }
      ],
      illustrationSvg: '<g data-origin-fit="1" transform="translate(20.7416 5.8918) scale(0.7919 0.9345)">' + GI_SVG + '</g>'},
    /* 吸（形声: 口＋及） */
    {
      char: '吸',
      mode: 'phono',
      components: [
        { glyph: '口', label: 'くちへん（口）' },
        { glyph: '及', label: 'キュウ（音）' }
      ],
      illustrationSvg: KYUU_SVG
    },
    /* 供（形声: 亻＋共） */
    {
      char: '供',
      mode: 'phono',
      components: [
        { glyph: '亻', label: 'にんべん（亻）' },
        { glyph: '共', label: 'キョウ（音）' }
      ],
      illustrationSvg: KYOU_SVG
    },
    /* 胸（形声: 月＋匈） */
    {
      char: '胸',
      mode: 'phono',
      components: [
        { glyph: '月', label: 'にくづき（月）' },
        { glyph: '匈', label: 'キョウ（音）' }
      ],
      illustrationSvg: '<g data-origin-fit="1" transform="translate(13.9505 -3.9698) scale(0.9124 1.0767)">' + KYOU_MUNE_SVG + '</g>'},
    /* 郷（形声: 阝＋卿） */
    {
      char: '郷',
      mode: 'phono',
      components: [
        { glyph: '阝', label: 'むらざとへん（阝）' },
        { glyph: '卿', label: 'キョウ（音）' }
      ],
      illustrationSvg: KYOU_SATO_SVG
    },
    /* 勤（形声: 力＋菫） */
    {
      char: '勤',
      mode: 'phono',
      components: [
        { glyph: '力', label: 'ちから（力）' },
        { glyph: '菫', label: 'キン（音）' }
      ],
      illustrationSvg: '<g data-origin-fit="1" transform="translate(-16.439 -31.4969) scale(1.122 1.2575)">' + KIN_SVG + '</g>'},
    /* 筋（会意: 竹＋肉＋力） */
    {
      char: '筋',
      mode: 'ideograph',
      components: [
        { glyph: '竹', label: 'たけかんむり（竹）' },
        { glyph: '月', label: 'にく（肉）' },
        { glyph: '力', label: 'ちから（力）' }
      ],
      illustrationSvg: SUJI_SVG
    },
    /* 系（会意: 手＋糸） */
    {
      char: '系',
      mode: 'ideograph',
      components: [
        { glyph: '手', label: 'て' },
        { glyph: '糸', label: 'いと（糸）' }
      ],
      illustrationSvg: '<g data-origin-fit="1" transform="translate(-18.1429 1.9021) scale(0.8994 1.0613)">' + KEI_SVG + '</g>'},
    /* 敬（会意: 苟＋攵） */
    {
      char: '敬',
      mode: 'ideograph',
      components: [
        { glyph: '苟', label: '目を見ひらく（苟）' },
        { glyph: '攵', label: 'むちを持つ手（攵）' }
      ],
      illustrationSvg: KEI_UYAMAU_SVG
    },
    /* 警（形声: 言＋敬） */
    {
      char: '警',
      mode: 'phono',
      components: [
        { glyph: '言', label: 'ことば（言）' },
        { glyph: '敬', label: 'ケイ（音）' }
      ],
      illustrationSvg: KEI_KEI_SVG
    },
    /* 劇（形声: 刀＋豦） */
    {
      char: '劇',
      mode: 'phono',
      components: [
        { glyph: '刀', label: 'かたな（刀）' },
        { glyph: '豦', label: 'ゲキ（音）' }
      ],
      illustrationSvg: GEKI_SVG
    },
    /* 激（形声: 氵＋敫） */
    {
      char: '激',
      mode: 'phono',
      components: [
        { glyph: '氵', label: 'さんずい（氵）' },
        { glyph: '敫', label: 'ゲキ（音）' }
      ],
      illustrationSvg: GEKI_SHIRE_SVG
    },
    /* 穴（象形） */
    {
      char: '穴',
      mode: 'pictograph',
      illustrationSvg: '<g data-origin-fit="1" transform="translate(21.8735 7.8049) scale(0.7813 0.922)">' + ANA_SVG + '</g>'},
    /* 券（形声: 刀＋𠔉） */
    {
      char: '券',
      mode: 'phono',
      components: [
        { glyph: '刀', label: 'かたな（刀）' },
        { glyph: '𠔉', label: 'ケン（音）' }
      ],
      illustrationSvg: '<g data-origin-fit="1" transform="translate(10.8796 4.5314) scale(0.889 1.0491)">' + KEN_TICKET_SVG + '</g>'},
    /* 絹（形声: 糸＋肙） */
    {
      char: '絹',
      mode: 'phono',
      components: [
        { glyph: '糸', label: 'いとへん（糸）' },
        { glyph: '肙', label: 'ケン（音）' }
      ],
      illustrationSvg: KEN_KINU_SVG
    },
    /* 権（形声: 木＋雚） */
    {
      char: '権',
      mode: 'phono',
      components: [
        { glyph: '木', label: 'きへん（木）' },
        { glyph: '雚', label: 'ケン（音）' }
      ],
      illustrationSvg: KEN_SVG
    },
    /* 憲（会意: 宀＋丰＋网＋心） */
    {
      char: '憲',
      mode: 'ideograph',
      components: [
        { glyph: '宀', label: 'うかんむり（宀）' },
        { glyph: '丰', label: '法律の文' },
        { glyph: '网', label: '網のしるし' },
        { glyph: '心', label: 'こころ（心）' }
      ],
      illustrationSvg: '<g data-origin-fit="1" transform="translate(3.6837 -7.2557) scale(0.9539 1.1256)">' + KEN_LAW_SVG + '</g>'},
    /* 源（形声: 氵＋原・部品合成） */
    {
      char: '源',
      mode: 'phono',
      components: [
        { glyph: '氵', label: 'さんずい（氵）' },
        { glyph: '原', label: 'ゲン（音）' }
      ],
      illustrationParts: [
        { part: '氵', box: { x: 6, y: 16, w: 46, h: 168 }, preserveAspectRatio: 'none' },
        { part: '原', box: { x: 56, y: 10, w: 134, h: 180 }, preserveAspectRatio: 'none' }
      ]
    },
    /* 厳（形声: 吅＋敢） */
    {
      char: '厳',
      mode: 'phono',
      components: [
        { glyph: '吅', label: 'くち二つ（吅）' },
        { glyph: '敢', label: 'ゲン（音）' }
      ],
      illustrationSvg: GEN_SVG
    },
    /* 己（象形） */
    {
      char: '己',
      mode: 'pictograph',
      illustrationSvg: KI_SVG
    },
    /* 呼（形声: 口＋乎） */
    {
      char: '呼',
      mode: 'phono',
      components: [
        { glyph: '口', label: 'くちへん（口）' },
        { glyph: '乎', label: 'コ（音）' }
      ],
      illustrationSvg: KO_SVG
    },
    /* 誤（形声: 言＋呉） */
    {
      char: '誤',
      mode: 'phono',
      components: [
        { glyph: '言', label: 'ごんべん（言）' },
        { glyph: '呉', label: 'ゴ（音）' }
      ],
      illustrationSvg: GO_SVG
    },
    /* 后（会意: 尸＋口） */
    {
      char: '后',
      mode: 'ideograph',
      components: [
        { glyph: '尸', label: 'からだ（尸）' },
        { glyph: '口', label: '大きく開いた口' }
      ],
      illustrationSvg: KO_GO_SVG
    },
    /* 孝（会意: 老＋子） */
    {
      char: '孝',
      mode: 'ideograph',
      components: [
        { glyph: '老', label: 'おいた（老）' },
        { glyph: '子', label: 'こ（子）' }
      ],
      illustrationSvg: '<g data-origin-fit="1" transform="translate(18.125 8.6436) scale(0.78 0.9186)">' + KOU_SVG + '</g>'}
  );

})();
