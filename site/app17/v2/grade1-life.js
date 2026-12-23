/* app17 v2 小1 くらし・学校・色（バッチ 1-4: 20字）
 * 象形: 夕・文・玉・王・車・糸・白
 * 指事: 音・本
 * 会意: 学・先・青・赤・正
 * 形声: 年・字・校・町・村（年は甲骨文一体、字・校・町・村は部品合成＋部品古文字）
 * 各字の最古古文字（甲骨文・金文・小篆）の姿勢・シルエットに一致させた図鑑トーンSVG。
 * 統一パレット（和紙 / 水 / 葉 / 木・土 / 太陽 / 金 / 肌 / 岩 / 藍 / 桃）＋墨線 #3a332c。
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
     年 — 稲穂を背に載せて運ぶ人（甲骨文「年」の禾＋人に一致）
     ========================================================= */
  var NEN_SVG = [
    '<g stroke-linecap="round" stroke-linejoin="round">',
    '<!-- 稲穂の茎 -->',
    '<path d="M 96 26 C 99 46 101 70 100 94 L 100 112" fill="none" stroke="#3a332c" stroke-width="6"/>',
    '<path d="M 96 26 C 99 46 101 70 100 94 L 100 112" fill="none" stroke="#c9973c" stroke-width="2.6"/>',
    '<!-- 穂先 -->',
    '<path d="M 96 24 C 101 30 101 36 98 41 C 93 36 93 30 96 24 Z" fill="#f0c25a" stroke="#3a332c" stroke-width="3.2"/>',
    '<!-- たわわな実（左） -->',
    '<g transform="translate(96 34) rotate(32)"><path d="M 0 0 C -5 5 -5 14 0 19 C 5 14 5 5 0 0 Z" fill="#e8b84b" stroke="#3a332c" stroke-width="2.8"/></g>',
    '<g transform="translate(96 50) rotate(32)"><path d="M 0 0 C -5 5 -5 14 0 19 C 5 14 5 5 0 0 Z" fill="#e8b84b" stroke="#3a332c" stroke-width="2.8"/></g>',
    '<g transform="translate(96 66) rotate(32)"><path d="M 0 0 C -5 5 -5 14 0 19 C 5 14 5 5 0 0 Z" fill="#e8b84b" stroke="#3a332c" stroke-width="2.8"/></g>',
    '<g transform="translate(96 82) rotate(32)"><path d="M 0 0 C -5 5 -5 13 0 18 C 5 13 5 5 0 0 Z" fill="#e8b84b" stroke="#3a332c" stroke-width="2.8"/></g>',
    '<!-- たわわな実（右） -->',
    '<g transform="translate(101 42) rotate(-32)"><path d="M 0 0 C -5 5 -5 14 0 19 C 5 14 5 5 0 0 Z" fill="#f0c25a" stroke="#3a332c" stroke-width="2.8"/></g>',
    '<g transform="translate(101 58) rotate(-32)"><path d="M 0 0 C -5 5 -5 14 0 19 C 5 14 5 5 0 0 Z" fill="#f0c25a" stroke="#3a332c" stroke-width="2.8"/></g>',
    '<g transform="translate(101 74) rotate(-32)"><path d="M 0 0 C -5 5 -5 14 0 19 C 5 14 5 5 0 0 Z" fill="#f0c25a" stroke="#3a332c" stroke-width="2.8"/></g>',
    '<g transform="translate(101 88) rotate(-32)"><path d="M 0 0 C -5 5 -5 13 0 18 C 5 13 5 5 0 0 Z" fill="#f0c25a" stroke="#3a332c" stroke-width="2.8"/></g>',
    '<!-- 茎の根元の葉 -->',
    '<path d="M 100 96 C 92 98 88 104 88 110 C 94 110 99 104 100 96 Z" fill="#8cb85f" stroke="#3a332c" stroke-width="2.8"/>',
    '<path d="M 100 102 C 107 103 112 108 113 114 C 107 114 101 110 100 102 Z" fill="#8cb85f" stroke="#3a332c" stroke-width="2.8"/>',
    '<!-- 稲穂を背負って立つ人（頭） -->',
    '<circle cx="100" cy="120" r="10" fill="#f4dec2" stroke="#3a332c" stroke-width="4.6"/>',
    '<path d="M 90 118 C 90 110 96 106 102 107 C 108 108 111 113 110 121 C 106 116 98 114 90 118 Z" fill="#3a332c" stroke="#3a332c" stroke-width="3"/>',
    '<circle cx="96" cy="124" r="2.2" fill="#3a332c"/>',
    '<circle cx="104" cy="124" r="2.2" fill="#3a332c"/>',
    '<path d="M 97 128 C 99 131 102 131 104 128" fill="none" stroke="#3a332c" stroke-width="2.2"/>',
    '<!-- 体（縦長の衣） -->',
    '<path d="M 92 131 C 89 140 88 150 88 160 L 112 160 C 112 150 111 140 108 131 Z" fill="#6f9ec9" stroke="#3a332c" stroke-width="4.4"/>',
    '<path d="M 100 133 L 100 158" fill="none" stroke="#4d7ea8" stroke-width="2.4"/>',
    '<!-- 稲穂を支える手 -->',
    '<path d="M 91 134 C 91 127 92 121 93 117" fill="none" stroke="#3a332c" stroke-width="5.4"/>',
    '<path d="M 91 134 C 91 127 92 121 93 117" fill="none" stroke="#f4dec2" stroke-width="2.8"/>',
    '<path d="M 109 134 C 109 127 108 121 107 117" fill="none" stroke="#3a332c" stroke-width="5.4"/>',
    '<path d="M 109 134 C 109 127 108 121 107 117" fill="none" stroke="#f4dec2" stroke-width="2.8"/>',
    '<!-- 足 -->',
    '<path d="M 96 160 L 96 171" fill="none" stroke="#3a332c" stroke-width="7"/>',
    '<path d="M 96 160 L 96 171" fill="none" stroke="#f4dec2" stroke-width="3.4"/>',
    '<path d="M 104 160 L 104 171" fill="none" stroke="#3a332c" stroke-width="7"/>',
    '<path d="M 104 160 L 104 171" fill="none" stroke="#f4dec2" stroke-width="3.4"/>',
    '<path d="M 92 175 C 94 172 99 172 101 175 C 99 178 94 178 92 175 Z" fill="#8a5a3a" stroke="#3a332c" stroke-width="2.8"/>',
    '<path d="M 101 175 C 103 172 108 172 110 175 C 108 178 103 178 101 175 Z" fill="#8a5a3a" stroke="#3a332c" stroke-width="2.8"/>',
    '</g>'
  ].join('');

  /* =========================================================
     夕 — 宵の三日月（甲骨文「夕」の開いた三日月の向きに一致）
     ========================================================= */
  var YU_SVG = [
    '<g stroke-linecap="round" stroke-linejoin="round">',
    '  <!-- 三日月 -->',
    '  <path d="M 88 16 C 132 26 162 62 158 106 C 154 150 118 180 70 186 C 94 164 112 138 112 106 C 112 76 102 44 88 16 Z" fill="#e8b84b" stroke="#3a332c" stroke-width="5.5"/>',
    '  <path d="M 124 38 C 146 64 152 98 144 128 C 138 148 122 166 100 178" fill="none" stroke="#fae39e" stroke-width="5"/>',
    '  <path d="M 104 44 C 118 72 124 104 118 134 C 114 152 104 168 92 178" fill="none" stroke="#b58524" stroke-width="3.4"/>',
    '  <!-- 宵の星 -->',
    '  ' + sparkle(54, 52, 6),
    '  ' + sparkle(162, 44, 5),
    '  ' + sparkle(44, 146, 4.6),
    '</g>'
  ].join('');

  /* =========================================================
     文 — 文様をまとう人（甲骨文「文」の胸の交差文様・広げた腕に一致）
     ========================================================= */
  var BUN_SVG = [
    '<g stroke-linecap="round" stroke-linejoin="round">',
    '  <!-- 脚（左右へ開く） -->',
    '  <path d="M 86 132 C 80 148 76 162 74 175 L 90 177 C 92 164 96 152 102 140 Z" fill="#4d7ea8" stroke="#3a332c" stroke-width="5"/>',
    '  <path d="M 114 132 C 120 148 126 162 130 175 L 146 173 C 142 158 134 144 126 132 Z" fill="#4d7ea8" stroke="#3a332c" stroke-width="5"/>',
    '  <ellipse cx="76" cy="179" rx="12" ry="6.2" fill="#f4dec2" stroke="#3a332c" stroke-width="4.4"/>',
    '  <ellipse cx="140" cy="178" rx="12" ry="6.2" fill="#f4dec2" stroke="#3a332c" stroke-width="4.4"/>',
    '  <!-- 両腕（左右下へ広げる） -->',
    '  <path d="M 84 76 C 72 82 56 94 42 108 C 36 114 44 122 52 116 C 66 106 80 96 92 90 Z" fill="#4d7ea8" stroke="#3a332c" stroke-width="4.8"/>',
    '  <circle cx="44" cy="113" r="8.5" fill="#f4dec2" stroke="#3a332c" stroke-width="4.2"/>',
    '  <path d="M 116 76 C 128 82 144 94 158 108 C 164 114 156 122 148 116 C 134 106 120 96 108 90 Z" fill="#4d7ea8" stroke="#3a332c" stroke-width="4.8"/>',
    '  <circle cx="156" cy="113" r="8.5" fill="#f4dec2" stroke="#3a332c" stroke-width="4.2"/>',
    '  <!-- 文様のある胴 -->',
    '  <path d="M 82 68 C 94 62 108 62 118 70 C 124 88 124 110 118 136 L 84 136 C 78 110 76 88 82 68 Z" fill="#4d7ea8" stroke="#3a332c" stroke-width="5.2"/>',
    '  <path d="M 120 80 C 122 96 121 114 117 130" fill="none" stroke="#2d5478" stroke-width="3.4"/>',
    '  <path d="M 87 74 C 85 92 86 110 90 126" fill="none" stroke="#9fc3e0" stroke-width="3.6"/>',
    '  <!-- 胸の文様（菱形と交差線） -->',
    '  <path d="M 100 82 L 120 104 L 100 126 L 80 104 Z" fill="#fff6e8" stroke="#3a332c" stroke-width="4"/>',
    '  <path d="M 86 88 L 114 120 M 114 88 L 86 120" fill="none" stroke="#e36846" stroke-width="4.4"/>',
    '  <circle cx="100" cy="104" r="7" fill="#e8b84b" stroke="#3a332c" stroke-width="3.4"/>',
    '  <!-- 頭と交差した髪飾り -->',
    '  <path d="M 78 30 L 122 48 M 122 30 L 78 48" fill="none" stroke="#3a332c" stroke-width="10"/>',
    '  <path d="M 78 30 L 122 48 M 122 30 L 78 48" fill="none" stroke="#9e6d43" stroke-width="5.2"/>',
    '  <circle cx="100" cy="42" r="15" fill="#f4dec2" stroke="#3a332c" stroke-width="4.8"/>',
    '  <path d="M 86 38 C 88 22 112 22 114 38 C 106 30 94 30 86 38 Z" fill="#3a332c" stroke="#3a332c" stroke-width="3.6"/>',
    '  <circle cx="94" cy="43" r="2.4" fill="#3a332c"/>',
    '  <circle cx="106" cy="43" r="2.4" fill="#3a332c"/>',
    '  <path d="M 95 51 C 98 54 102 54 105 51" fill="none" stroke="#3a332c" stroke-width="2.6"/>',
    '  <ellipse cx="88" cy="49" rx="4" ry="2.6" fill="#f8b195"/>',
    '  <ellipse cx="112" cy="49" rx="4" ry="2.6" fill="#f8b195"/>',
    '  ' + sparkle(38, 68, 4.4),
    '  ' + sparkle(162, 74, 4.4),
    '</g>'
  ].join('');

  /* =========================================================
     先 — 足あとを頭に頂き先へ歩む人（甲骨文「先」の止＋人に一致）
     ========================================================= */
  var SEN_SVG = [
    '<g stroke-linecap="round" stroke-linejoin="round">',
    '  <!-- 上に載る足（甲骨文「先」の止） -->',
    '  <path d="M 100 18 C 108 18 112 28 110 42 C 116 30 124 24 130 28 C 136 32 134 44 126 54 C 122 60 122 68 124 76 C 126 84 120 92 112 92 L 88 92 C 80 92 74 86 74 78 C 74 68 78 58 86 50 C 88 44 90 34 92 28 C 94 21 96 18 100 18 Z" fill="#f4dec2" stroke="#3a332c" stroke-width="5"/>',
    '  <path d="M 92 52 C 96 48 102 48 106 52" fill="none" stroke="#d6b692" stroke-width="3.2"/>',
    '  <path d="M 78 82 C 90 78 110 78 122 82" fill="none" stroke="#e36846" stroke-width="4.6"/>',
    '  <circle cx="100" cy="60" r="4" fill="#f8b195"/>',
    '  <!-- 先を歩く人 -->',
    '  <path d="M 78 100 C 62 102 46 106 34 110 C 28 112 30 122 38 120 C 54 116 68 114 84 112 Z" fill="#4d7ea8" stroke="#3a332c" stroke-width="4.8"/>',
    '  <circle cx="34" cy="114" r="8" fill="#f4dec2" stroke="#3a332c" stroke-width="4.2"/>',
    '  <path d="M 122 100 C 138 102 154 106 166 110 C 172 112 170 122 162 120 C 146 116 132 114 116 112 Z" fill="#4d7ea8" stroke="#3a332c" stroke-width="4.8"/>',
    '  <circle cx="166" cy="114" r="8" fill="#f4dec2" stroke="#3a332c" stroke-width="4.2"/>',
    '  <path d="M 88 100 C 100 96 112 98 118 108 C 122 124 122 142 118 154 L 86 154 C 82 138 82 118 88 100 Z" fill="#4d7ea8" stroke="#3a332c" stroke-width="5.2"/>',
    '  <path d="M 94 108 C 92 122 93 138 97 148" fill="none" stroke="#9fc3e0" stroke-width="3.6"/>',
    '  <!-- 前に踏み出す脚 -->',
    '  <path d="M 106 150 C 114 162 122 170 132 177 L 142 169 C 132 160 124 150 118 140 Z" fill="#4d7ea8" stroke="#3a332c" stroke-width="5"/>',
    '  <ellipse cx="138" cy="175" rx="12" ry="6.2" transform="rotate(18 138 175)" fill="#f4dec2" stroke="#3a332c" stroke-width="4.4"/>',
    '  <path d="M 92 150 C 86 162 80 170 72 177 L 62 169 C 72 160 80 150 86 140 Z" fill="#4d7ea8" stroke="#3a332c" stroke-width="5"/>',
    '  <ellipse cx="66" cy="175" rx="12" ry="6.2" transform="rotate(-18 66 175)" fill="#f4dec2" stroke="#3a332c" stroke-width="4.4"/>',
    '  <!-- 頭 -->',
    '  <circle cx="102" cy="118" r="14" fill="#f4dec2" stroke="#3a332c" stroke-width="4.8"/>',
    '  <path d="M 88 114 C 90 98 114 98 116 114 C 108 106 96 106 88 114 Z" fill="#3a332c" stroke="#3a332c" stroke-width="3.6"/>',
    '  <circle cx="98" cy="118" r="2.4" fill="#3a332c"/>',
    '  <circle cx="108" cy="118" r="2.4" fill="#3a332c"/>',
    '  <path d="M 98 126 C 101 129 105 129 108 126" fill="none" stroke="#3a332c" stroke-width="2.6"/>',
    '  ' + sparkle(46, 42, 4.6),
    '  ' + sparkle(156, 44, 4.2),
    '  ' + sparkle(40, 154, 4),
    '</g>'
  ].join('');

  /* =========================================================
     本 — 根元に金の印を打った大木（金文「本」の根の強調に一致）
     ========================================================= */
  var HON_SVG = [
    '<g stroke-linecap="round" stroke-linejoin="round">',
    '  <!-- 左右に伸びる枝 -->',
    '  <path d="M 90 118 C 80 98 68 76 58 56 C 54 48 64 42 70 50 C 82 68 94 88 102 106 Z" fill="#9e6d43" stroke="#3a332c" stroke-width="4.8"/>',
    '  <path d="M 110 118 C 120 98 132 76 142 56 C 146 48 136 42 130 50 C 118 68 106 88 98 106 Z" fill="#9e6d43" stroke="#3a332c" stroke-width="4.8"/>',
    '  <!-- 幹 -->',
    '  <path d="M 88 62 C 88 90 88 116 90 142 L 110 142 C 112 116 112 90 112 62 C 108 56 92 56 88 62 Z" fill="#9e6d43" stroke="#3a332c" stroke-width="5"/>',
    '  <path d="M 96 72 C 95 94 95 116 96 136" fill="none" stroke="#d4ab82" stroke-width="3.6"/>',
    '  <path d="M 104 72 C 105 94 105 116 104 136" fill="none" stroke="#6b4527" stroke-width="2.8"/>',
    '  <!-- 葉のクラウン -->',
    '  <ellipse cx="100" cy="34" rx="24" ry="20" fill="#68a365" stroke="#3a332c" stroke-width="5"/>',
    '  <ellipse cx="66" cy="42" rx="19" ry="17" transform="rotate(-20 66 42)" fill="#68a365" stroke="#3a332c" stroke-width="5"/>',
    '  <ellipse cx="134" cy="42" rx="19" ry="17" transform="rotate(20 134 42)" fill="#68a365" stroke="#3a332c" stroke-width="5"/>',
    '  <ellipse cx="82" cy="64" rx="13" ry="12" fill="#68a365" stroke="#3a332c" stroke-width="4.6"/>',
    '  <ellipse cx="118" cy="64" rx="13" ry="12" fill="#68a365" stroke="#3a332c" stroke-width="4.6"/>',
    '  <ellipse cx="97" cy="27" rx="13" ry="6" fill="#b5dcb0"/>',
    '  <ellipse cx="59" cy="36" rx="9" ry="5" transform="rotate(-20 59 36)" fill="#b5dcb0"/>',
    '  <path d="M 100 24 C 100 36 100 46 100 56 M 76 44 C 84 46 90 48 94 52 M 124 44 C 116 46 110 48 106 52" fill="none" stroke="#3f7340" stroke-width="2.8"/>',
    '  <!-- 大きく張り出す根 -->',
    '  <path d="M 92 140 C 78 150 64 162 54 176 C 48 183 58 188 66 182 C 78 172 90 162 102 154 Z" fill="#9e6d43" stroke="#3a332c" stroke-width="4.8"/>',
    '  <path d="M 108 140 C 122 150 136 162 146 176 C 152 183 142 188 134 182 C 122 172 110 162 98 154 Z" fill="#9e6d43" stroke="#3a332c" stroke-width="4.8"/>',
    '  <path d="M 96 148 C 96 160 96 172 98 182 C 99 187 109 187 108 182 C 106 172 106 160 104 148 Z" fill="#9e6d43" stroke="#3a332c" stroke-width="4.4"/>',
    '  <path d="M 60 176 C 72 168 84 160 94 152" fill="none" stroke="#d4ab82" stroke-width="3.2"/>',
    '  <path d="M 140 176 C 128 168 116 160 106 152" fill="none" stroke="#6b4527" stroke-width="2.8"/>',
    '  <!-- 根元の金の印 -->',
    '  <circle cx="100" cy="146" r="12" fill="#e8b84b" stroke="#3a332c" stroke-width="4.4"/>',
    '  <circle cx="100" cy="146" r="5" fill="#fae39e" stroke="#3a332c" stroke-width="2.8"/>',
    '  <path d="M 100 130 L 100 122 M 88 135 L 82 129 M 112 135 L 118 129" fill="none" stroke="#e8b84b" stroke-width="4.4"/>',
    '  ' + sparkle(42, 86, 4.4),
    '  ' + sparkle(158, 90, 4.2),
    '</g>'
  ].join('');

  /* =========================================================
     玉 — 朱の紐に連なる三つの翡翠（甲骨文「玉」の三横画＋縦の紐に一致）
     ========================================================= */
  var GYOKU_SVG = [
    '<g stroke-linecap="round" stroke-linejoin="round">',
    '  <!-- 朱の紐（縦の一本） -->',
    '  <path d="M 100 22 L 100 180" fill="none" stroke="#3a332c" stroke-width="12"/>',
    '  <path d="M 100 22 L 100 180" fill="none" stroke="#e36846" stroke-width="6"/>',
    '  <path d="M 98 26 L 98 176" fill="none" stroke="#f8b195" stroke-width="2"/>',
    '  <!-- 上の翡翠 -->',
    '  <path d="M 38 54 C 66 48 134 48 162 54 C 170 56 170 70 162 72 C 134 78 66 78 38 72 C 30 70 30 56 38 54 Z" fill="#68a365" stroke="#3a332c" stroke-width="5.2"/>',
    '  <path d="M 48 60 C 74 55 126 55 152 60" fill="none" stroke="#b5dcb0" stroke-width="4"/>',
    '  <path d="M 46 68 C 74 73 126 73 154 68" fill="none" stroke="#3f7340" stroke-width="2.8"/>',
    '  <!-- 中の翡翠（少し小さい） -->',
    '  <path d="M 52 96 C 76 91 124 91 148 96 C 156 98 156 110 148 112 C 124 117 76 117 52 112 C 44 110 44 98 52 96 Z" fill="#68a365" stroke="#3a332c" stroke-width="5"/>',
    '  <path d="M 60 101 C 82 97 118 97 140 101" fill="none" stroke="#b5dcb0" stroke-width="3.6"/>',
    '  <!-- 下の翡翠 -->',
    '  <path d="M 42 136 C 68 130 132 130 158 136 C 166 138 166 152 158 154 C 132 160 68 160 42 154 C 34 152 34 138 42 136 Z" fill="#68a365" stroke="#3a332c" stroke-width="5.2"/>',
    '  <path d="M 52 142 C 78 137 122 137 148 142" fill="none" stroke="#b5dcb0" stroke-width="4"/>',
    '  <path d="M 50 150 C 78 155 122 155 150 150" fill="none" stroke="#3f7340" stroke-width="2.8"/>',
    '  <!-- 紐の結びと房 -->',
    '  <circle cx="100" cy="22" r="8" fill="#e8b84b" stroke="#3a332c" stroke-width="4"/>',
    '  <path d="M 96 20 L 100 25 L 104 20" fill="none" stroke="#fae39e" stroke-width="2.6"/>',
    '  <path d="M 100 168 C 94 174 90 180 88 186 M 100 168 C 106 174 110 180 112 186 M 100 168 L 100 186" fill="none" stroke="#e36846" stroke-width="5.2"/>',
    '  <path d="M 100 168 C 94 174 90 180 88 186 M 100 168 C 106 174 110 180 112 186 M 100 168 L 100 186" fill="none" stroke="#f8b195" stroke-width="1.8"/>',
    '  ' + sparkle(34, 92, 4.4),
    '  ' + sparkle(166, 112, 4.4),
    '  ' + sparkle(168, 42, 4),
    '</g>'
  ].join('');

  /* =========================================================
     王 — 刃を下にした青銅の大斧（甲骨文「王」の三角＋横の結びに一致）
     ========================================================= */
  var OU_SVG = [
    '<g stroke-linecap="round" stroke-linejoin="round">',
    '  <!-- 青銅の大斧 -->',
    '  <path d="M 100 16 C 106 16 110 24 114 38 L 148 154 C 154 166 150 176 138 178 L 62 178 C 50 176 46 166 52 154 L 86 38 C 90 24 94 16 100 16 Z" fill="#8e9aa3" stroke="#3a332c" stroke-width="5.5"/>',
    '  <path d="M 100 32 L 100 164" fill="none" stroke="#5d6870" stroke-width="4"/>',
    '  <path d="M 96 46 L 70 148" fill="none" stroke="#cbd4db" stroke-width="4.2"/>',
    '  <path d="M 104 46 L 130 148" fill="none" stroke="#5d6870" stroke-width="3.2"/>',
    '  <path d="M 58 170 C 78 176 122 176 142 170" fill="none" stroke="#cbd4db" stroke-width="4.4"/>',
    '  <!-- 木の柄と赤い結び -->',
    '  <path d="M 66 56 C 82 52 118 52 134 56 C 140 58 140 70 134 72 C 118 76 82 76 66 72 C 60 70 60 58 66 56 Z" fill="#9e6d43" stroke="#3a332c" stroke-width="5"/>',
    '  <path d="M 74 60 C 88 57 112 57 126 60" fill="none" stroke="#d4ab82" stroke-width="3.4"/>',
    '  <path d="M 84 54 L 84 74 M 100 52 L 100 76 M 116 54 L 116 74" fill="none" stroke="#e36846" stroke-width="4"/>',
    '  <circle cx="100" cy="20" r="8" fill="#e8b84b" stroke="#3a332c" stroke-width="4"/>',
    '  <circle cx="98" cy="18" r="2.6" fill="#fae39e"/>',
    '  ' + sparkle(38, 84, 4.4),
    '  ' + sparkle(162, 96, 4.4),
    '</g>'
  ].join('');

  /* =========================================================
     車 — 反り屋根と二つの車輪の荷車（甲骨文「車」の屋根＋輪＋軸に一致）
     ========================================================= */
  var SHA_SVG = [
    '<g stroke-linecap="round" stroke-linejoin="round">',
    '  <!-- 車の屋根（上の横木・両端反り上がる） -->',
    '  <path d="M 22 64 C 40 50 60 42 80 42 L 120 42 C 140 42 160 50 178 64 C 184 68 178 78 170 74 C 150 62 130 56 112 56 L 88 56 C 70 56 50 62 30 74 C 22 78 16 68 22 64 Z" fill="#9e6d43" stroke="#3a332c" stroke-width="5.2"/>',
    '  <path d="M 36 64 C 54 52 76 46 100 46 C 124 46 146 52 164 64" fill="none" stroke="#d4ab82" stroke-width="3.8"/>',
    '  <!-- 車軸の柱 -->',
    '  <path d="M 94 26 C 98 22 102 22 106 26 L 106 182 C 102 186 98 186 94 182 Z" fill="#9e6d43" stroke="#3a332c" stroke-width="5"/>',
    '  <path d="M 99 34 L 99 176" fill="none" stroke="#d4ab82" stroke-width="3.2"/>',
    '  <path d="M 103 34 L 103 176" fill="none" stroke="#6b4527" stroke-width="2.4"/>',
    '  <circle cx="100" cy="24" r="8" fill="#e8b84b" stroke="#3a332c" stroke-width="4"/>',
    '  <!-- 左の車輪 -->',
    '  <circle cx="58" cy="144" r="30" fill="#9e6d43" stroke="#3a332c" stroke-width="5.2"/>',
    '  <circle cx="58" cy="144" r="20" fill="#fff6e8" stroke="#3a332c" stroke-width="4"/>',
    '  <path d="M 58 126 L 58 162 M 40 144 L 76 144" fill="none" stroke="#9e6d43" stroke-width="7"/>',
    '  <path d="M 58 126 L 58 162 M 40 144 L 76 144" fill="none" stroke="#d4ab82" stroke-width="2.8"/>',
    '  <circle cx="58" cy="144" r="7" fill="#8e9aa3" stroke="#3a332c" stroke-width="3.6"/>',
    '  <!-- 右の車輪 -->',
    '  <circle cx="142" cy="144" r="30" fill="#9e6d43" stroke="#3a332c" stroke-width="5.2"/>',
    '  <circle cx="142" cy="144" r="20" fill="#fff6e8" stroke="#3a332c" stroke-width="4"/>',
    '  <path d="M 142 126 L 142 162 M 124 144 L 160 144" fill="none" stroke="#9e6d43" stroke-width="7"/>',
    '  <path d="M 142 126 L 142 162 M 124 144 L 160 144" fill="none" stroke="#d4ab82" stroke-width="2.8"/>',
    '  <circle cx="142" cy="144" r="7" fill="#8e9aa3" stroke="#3a332c" stroke-width="3.6"/>',
    '  <!-- 横の車軸 -->',
    '  <path d="M 28 138 C 34 134 44 134 52 136 L 148 136 C 156 134 166 134 172 138 C 176 142 174 148 168 150 C 156 152 44 152 32 150 C 26 148 24 142 28 138 Z" fill="#6b4527" stroke="#3a332c" stroke-width="4.8"/>',
    '  <path d="M 40 141 C 70 139 130 139 160 141" fill="none" stroke="#d4ab82" stroke-width="2.8"/>',
    '  <!-- 屋根の飾り房 -->',
    '  <path d="M 30 74 C 26 82 26 90 30 96 M 170 74 C 174 82 174 90 170 96" fill="none" stroke="#e36846" stroke-width="4.4"/>',
    '  ' + sparkle(48, 34, 4.4),
    '  ' + sparkle(154, 32, 4.2),
    '</g>'
  ].join('');

  /* =========================================================
     糸 — 撚り合う二つの環の絹糸（甲骨文「糸」の撚り糸の姿に一致）
     ========================================================= */
  var ITO_SVG = [
    '<g stroke-linecap="round" stroke-linejoin="round">',
    '  <!-- 上に分かれる三本の糸端 -->',
    '  <path d="M 100 24 C 98 38 98 52 100 66" fill="none" stroke="#3a332c" stroke-width="15"/>',
    '  <path d="M 100 24 C 98 38 98 52 100 66" fill="none" stroke="#e88c8c" stroke-width="8"/>',
    '  <path d="M 72 40 C 80 46 90 56 98 70" fill="none" stroke="#3a332c" stroke-width="15"/>',
    '  <path d="M 72 40 C 80 46 90 56 98 70" fill="none" stroke="#e88c8c" stroke-width="8"/>',
    '  <path d="M 128 40 C 120 46 110 56 102 70" fill="none" stroke="#3a332c" stroke-width="15"/>',
    '  <path d="M 128 40 C 120 46 110 56 102 70" fill="none" stroke="#e88c8c" stroke-width="8"/>',
    '  <!-- 撚り合う上の環 -->',
    '  <path d="M 100 62 C 126 70 136 94 122 114 C 114 124 106 128 100 128 C 94 128 86 124 78 114 C 64 94 74 70 100 62 Z" fill="#e88c8c" stroke="#3a332c" stroke-width="5.2"/>',
    '  <path d="M 78 84 C 88 92 112 100 122 112" fill="none" stroke="#c45c5c" stroke-width="3.8"/>',
    '  <path d="M 122 84 C 112 92 88 100 78 112" fill="none" stroke="#c45c5c" stroke-width="3.8"/>',
    '  <path d="M 84 82 C 92 76 104 70 112 68" fill="none" stroke="#fad0d0" stroke-width="4"/>',
    '  <!-- 撚り合う下の環 -->',
    '  <path d="M 100 122 C 122 130 130 150 118 166 C 112 174 106 178 100 178 C 94 178 88 174 82 166 C 70 150 78 130 100 122 Z" fill="#e88c8c" stroke="#3a332c" stroke-width="5"/>',
    '  <path d="M 82 140 C 90 148 110 154 118 162" fill="none" stroke="#c45c5c" stroke-width="3.4"/>',
    '  <path d="M 118 140 C 110 148 90 154 82 162" fill="none" stroke="#c45c5c" stroke-width="3.4"/>',
    '  <path d="M 86 138 C 94 132 104 128 112 126" fill="none" stroke="#fad0d0" stroke-width="3.6"/>',
    '  <!-- 糸端の玉 -->',
    '  <circle cx="100" cy="22" r="6" fill="#e88c8c" stroke="#3a332c" stroke-width="3.6"/>',
    '  <circle cx="70" cy="38" r="6" fill="#e88c8c" stroke="#3a332c" stroke-width="3.6"/>',
    '  <circle cx="130" cy="38" r="6" fill="#e88c8c" stroke="#3a332c" stroke-width="3.6"/>',
    '  <!-- 下端の撚り -->',
    '  <path d="M 100 176 C 96 180 94 183 92 186 M 100 176 C 104 180 106 183 108 186" fill="none" stroke="#e88c8c" stroke-width="6"/>',
    '  ' + sparkle(52, 110, 4.4),
    '  ' + sparkle(150, 92, 4.2),
    '</g>'
  ].join('');

  /* =========================================================
     青 — 芽生える草（生）と、澄んだ水・丹砂の井戸（丹）（金文「青」の生＋丹に一致）
     ========================================================= */
  var AO_SVG = [
    '<g stroke-linecap="round" stroke-linejoin="round">',
    '  <!-- 芽生える青草（生の部分） -->',
    '  <path d="M 100 62 C 98 48 98 34 100 20 C 102 34 102 48 100 62 Z" fill="#68a365" stroke="#3a332c" stroke-width="4.8"/>',
    '  <path d="M 98 54 C 86 42 72 32 58 28 C 56 38 64 48 78 56 C 86 60 94 64 98 68 Z" fill="#68a365" stroke="#3a332c" stroke-width="4.8"/>',
    '  <path d="M 102 54 C 114 42 128 32 142 28 C 144 38 136 48 122 56 C 114 60 106 64 102 68 Z" fill="#68a365" stroke="#3a332c" stroke-width="4.8"/>',
    '  <path d="M 100 26 L 100 56" fill="none" stroke="#b5dcb0" stroke-width="3"/>',
    '  <path d="M 68 36 C 78 42 88 50 96 58" fill="none" stroke="#b5dcb0" stroke-width="3"/>',
    '  <!-- 土台の二本の横木（生の中ほど） -->',
    '  <path d="M 76 68 C 88 64 112 64 124 68 C 130 70 130 80 124 82 C 112 86 88 86 76 82 C 70 80 70 70 76 68 Z" fill="#9e6d43" stroke="#3a332c" stroke-width="4.8"/>',
    '  <path d="M 64 86 C 86 80 114 80 136 86 C 142 88 142 100 136 102 C 114 108 86 108 64 102 C 58 100 58 88 64 86 Z" fill="#9e6d43" stroke="#3a332c" stroke-width="5"/>',
    '  <path d="M 74 91 C 92 87 108 87 126 91" fill="none" stroke="#d4ab82" stroke-width="3.2"/>',
    '  <!-- 井戸の枠（丹の井戸） -->',
    '  <rect x="50" y="112" width="100" height="72" rx="12" fill="#8e9aa3" stroke="#3a332c" stroke-width="5"/>',
    '  <!-- 澄んだ井戸の水 -->',
    '  <rect x="64" y="128" width="72" height="44" rx="8" fill="#5fa8cc" stroke="#3a332c" stroke-width="4.4"/>',
    '  <path d="M 72 138 C 84 134 100 134 112 138" fill="none" stroke="#bce2f2" stroke-width="4"/>',
    '  <path d="M 78 150 C 86 148 92 148 98 150" fill="none" stroke="#bce2f2" stroke-width="3"/>',
    '  <!-- 水底の丹砂（赤い鉱物） -->',
    '  <path d="M 88 160 C 94 150 108 150 114 160 C 110 168 92 168 88 160 Z" fill="#e36846" stroke="#3a332c" stroke-width="3.8"/>',
    '  <circle cx="97" cy="157" r="2.8" fill="#f8b195"/>',
    '  <!-- 井戸枠のハイライトと留め具 -->',
    '  <path d="M 58 118 C 78 114 122 114 142 118" fill="none" stroke="#cbd4db" stroke-width="3.8"/>',
    '  <path d="M 58 176 C 78 180 122 180 142 176" fill="none" stroke="#5c6770" stroke-width="3.4"/>',
    '  <circle cx="58" cy="148" r="4.2" fill="#cbd4db" stroke="#3a332c" stroke-width="3"/>',
    '  <circle cx="142" cy="148" r="4.2" fill="#cbd4db" stroke="#3a332c" stroke-width="3"/>',
    '  ' + sparkle(32, 62, 4.4),
    '  ' + sparkle(168, 52, 4.2),
    '</g>'
  ].join('');

  /* =========================================================
     赤 — 赤い衣の人が下の火を覆う（甲骨文「赤」の大＋火に一致）
     ========================================================= */
  var SEKI_SVG = [
    '<g stroke-linecap="round" stroke-linejoin="round">',
    '  <!-- 赤い衣の大（人）の脚 -->',
    '  <path d="M 88 126 C 80 142 74 156 72 166 L 88 170 C 92 156 96 142 102 132 Z" fill="#e36846" stroke="#3a332c" stroke-width="5"/>',
    '  <path d="M 112 126 C 120 142 126 156 128 166 L 112 170 C 108 156 104 142 98 132 Z" fill="#e36846" stroke="#3a332c" stroke-width="5"/>',
    '  <!-- 下の火（甲骨文「赤」の火） -->',
    '  <path d="M 62 158 C 68 176 84 186 100 186 C 116 186 132 176 138 158 C 140 152 132 148 128 154 C 122 166 112 172 100 172 C 88 172 78 166 72 154 C 68 148 60 152 62 158 Z" fill="#e36846" stroke="#3a332c" stroke-width="5"/>',
    '  <path d="M 82 166 C 78 156 82 148 88 138 C 90 148 96 152 98 160 C 100 168 96 176 88 176 C 84 176 83 172 82 166 Z" fill="#e8b84b" stroke="#3a332c" stroke-width="4.2"/>',
    '  <path d="M 116 166 C 120 156 116 148 110 138 C 108 148 102 152 100 160 C 98 168 102 176 110 176 C 114 176 115 172 116 166 Z" fill="#e8b84b" stroke="#3a332c" stroke-width="4.2"/>',
    '  <path d="M 76 164 C 84 174 92 178 100 178" fill="none" stroke="#f8b195" stroke-width="3.4"/>',
    '  <!-- 胴 -->',
    '  <path d="M 82 66 C 96 60 108 60 118 68 C 126 88 126 112 120 134 L 80 134 C 74 112 74 86 82 66 Z" fill="#e36846" stroke="#3a332c" stroke-width="5.2"/>',
    '  <path d="M 120 86 C 122 102 121 118 116 130" fill="none" stroke="#b34224" stroke-width="3.4"/>',
    '  <path d="M 88 74 C 86 92 87 110 91 126" fill="none" stroke="#f8b195" stroke-width="3.8"/>',
    '  <rect x="82" y="118" width="40" height="10" rx="5" fill="#e8b84b" stroke="#3a332c" stroke-width="4"/>',
    '  <!-- 下へ広げる両腕 -->',
    '  <path d="M 84 76 C 72 82 56 94 42 108 C 36 114 44 122 52 116 C 66 106 80 96 92 90 Z" fill="#e36846" stroke="#3a332c" stroke-width="4.8"/>',
    '  <circle cx="44" cy="113" r="8.5" fill="#f4dec2" stroke="#3a332c" stroke-width="4.2"/>',
    '  <path d="M 116 76 C 128 82 144 94 158 108 C 164 114 156 122 148 116 C 134 106 120 96 108 90 Z" fill="#e36846" stroke="#3a332c" stroke-width="4.8"/>',
    '  <circle cx="156" cy="113" r="8.5" fill="#f4dec2" stroke="#3a332c" stroke-width="4.2"/>',
    '  <!-- 頭 -->',
    '  <path d="M 100 20 C 102 28 100 34 99 40" fill="none" stroke="#3a332c" stroke-width="9"/>',
    '  <circle cx="100" cy="44" r="15" fill="#f4dec2" stroke="#3a332c" stroke-width="4.8"/>',
    '  <path d="M 86 40 C 88 24 112 24 114 40 C 106 32 94 32 86 40 Z" fill="#3a332c" stroke="#3a332c" stroke-width="3.6"/>',
    '  <circle cx="94" cy="45" r="2.4" fill="#3a332c"/>',
    '  <circle cx="106" cy="45" r="2.4" fill="#3a332c"/>',
    '  <path d="M 95 53 C 98 56 102 56 105 53" fill="none" stroke="#3a332c" stroke-width="2.6"/>',
    '  <ellipse cx="88" cy="51" rx="4" ry="2.6" fill="#f8b195"/>',
    '  <ellipse cx="112" cy="51" rx="4" ry="2.6" fill="#f8b195"/>',
    '  ' + sparkle(42, 60, 4.4),
    '  ' + sparkle(158, 74, 4.2),
    '</g>'
  ].join('');

  /* =========================================================
     白 — どんぐりの実（台座の殻斗と白い実。甲骨文「白」の尖った楕円＋横線に一致）
     ========================================================= */
  var HAKU_SVG = [
    '<g stroke-linecap="round" stroke-linejoin="round" transform="translate(30.05 37.52) scale(0.756)">',
    '  <!-- 白い実（どんぐりの実） -->',
    '  <path d="M 56 78 C 52 112 62 150 100 186 C 138 150 148 112 144 78 Z" fill="#fff6e8" stroke="#3a332c" stroke-width="5.5"/>',
    '  <!-- 実の右側の淡い陰 -->',
    '  <path d="M 128 86 C 136 112 130 142 104 176 C 124 152 132 122 128 86 Z" fill="#e6d2b5"/>',
    '  <!-- 台座（どんぐりの殻斗） -->',
    '  <path d="M 44 80 C 44 50 68 28 100 28 C 132 28 156 50 156 80 C 140 92 120 96 100 96 C 80 96 60 92 44 80 Z" fill="#9e6d43" stroke="#3a332c" stroke-width="5.2"/>',
    '  <!-- 殻斗の鱗模様 -->',
    '  <path d="M 60 72 C 68 62 76 54 84 48 M 84 78 C 92 66 100 56 110 46 M 108 80 C 116 68 124 58 132 50" fill="none" stroke="#d4ab82" stroke-width="3.2"/>',
    '  <path d="M 100 36 C 100 50 100 64 100 80 M 70 48 C 78 58 86 68 94 80 M 130 48 C 122 58 114 68 106 80" fill="none" stroke="#6b4527" stroke-width="2.6" opacity="0.8"/>',
    '  <!-- 殻斗のふちの帯 -->',
    '  <path d="M 48 78 C 64 90 80 94 100 94 C 120 94 136 90 152 78 C 152 86 138 100 100 100 C 62 100 48 86 48 78 Z" fill="#b58524" stroke="#3a332c" stroke-width="4"/>',
    '  <!-- へたの短い柄 -->',
    '  <path d="M 97 28 C 96 20 100 12 106 8 C 110 14 109 22 104 28 Z" fill="#6b4527" stroke="#3a332c" stroke-width="3.8"/>',
    '  <!-- 実のつや -->',
    '  <path d="M 76 104 C 70 124 72 146 86 166" fill="none" stroke="#ffffff" stroke-width="5"/>',
    '  <path d="M 90 106 C 88 116 88 126 90 136" fill="none" stroke="#ffffff" stroke-width="3.6"/>',
    '</g>'
  ].join('');

  /* =========================================================
     正 — 城郭・目標の囲いへまっすぐ踏み出す足（甲骨文「正」の囗＋止に一致）
     ========================================================= */
  var TADASHI_SVG = [
    '<g stroke-linecap="round" stroke-linejoin="round">',
    '  <!-- 朱の印（正しさのめあて） -->',
    '  <g transform="rotate(-4 100 44)">',
    '    <rect x="66" y="18" width="68" height="48" rx="9" fill="#e36846" stroke="#3a332c" stroke-width="5.2"/>',
    '    <rect x="79" y="30" width="42" height="24" rx="5" fill="#fff6e8" stroke="#3a332c" stroke-width="4"/>',
    '    <path d="M 72 25 C 86 21 114 21 128 25" fill="none" stroke="#f8b195" stroke-width="3.4"/>',
    '    <path d="M 86 55 C 94 53 106 53 114 55" fill="none" stroke="#f8b195" stroke-width="2.6"/>',
    '  </g>',
    '  <!-- まっすぐ踏み出す足 -->',
    '  <path d="M 112 84 C 122 80 134 86 136 96 L 138 166 C 142 176 138 186 126 186 L 76 186 C 64 186 58 176 62 166 C 66 158 76 154 88 152 C 96 144 100 128 100 112 L 100 96 C 100 88 104 86 112 84 Z" fill="#f4dec2" stroke="#3a332c" stroke-width="5.2"/>',
    '  <!-- 足の甲のハイライト -->',
    '  <path d="M 108 98 C 108 116 106 134 102 146" fill="none" stroke="#fff6e8" stroke-width="4"/>',
    '  <path d="M 76 160 C 88 156 102 154 114 154" fill="none" stroke="#d6b692" stroke-width="3.2"/>',
    '  <!-- 朱の草履と足首の帯 -->',
    '  <path d="M 66 174 C 88 170 116 170 138 174 C 142 178 140 186 134 186 L 72 186 C 64 186 60 178 66 174 Z" fill="#e36846" stroke="#3a332c" stroke-width="4.4"/>',
    '  <path d="M 104 92 C 114 88 128 90 136 96 L 136 108 C 126 102 112 102 102 106 Z" fill="#e8b84b" stroke="#3a332c" stroke-width="4.2"/>',
    '  <path d="M 84 166 C 88 174 90 180 90 184 M 106 164 C 108 172 108 180 108 184" fill="none" stroke="#3a332c" stroke-width="3"/>',
    '  ' + sparkle(42, 94, 4.6),
    '  ' + sparkle(164, 70, 4.2),
    '  ' + sparkle(38, 154, 4),
    '</g>'
  ].join('');

  /* =========================================================
     登録（小1 バッチ 1-4: 20字）
     ========================================================= */
  window.APP17_V2_ITEMS.push(
    /* 年（会意: 稲穂禾を人が背負う・禾＋人） */
    {
      char: '年',
      mode: 'ideograph',
      components: [
        { glyph: '禾', label: 'いね（稲穂）' },
        { glyph: '人', label: 'ひと（運ぶ人）' }
      ],
      illustrationParts: [
        { part: '禾', box: { x: 46.1, y: 12.7, w: 107.3, h: 107.3 }, preserveAspectRatio: 'none' },
        { part: '人', box: { x: 43.8, y: 78.4, w: 112.4, h: 110.7 }, preserveAspectRatio: 'none' }
      ]
    },
    /* 早（既存の共通部首「早」を再利用） */
    {
      char: '早',
      mode: 'ideograph',
      illustrationParts: [
        { part: '早', box: { x: 0, y: 0, w: 200, h: 200 } }
      ]
    },
    {
      char: '夕',
      mode: 'pictograph',
      illustrationSvg: YU_SVG
    },
    {
      char: '音',
      mode: 'ideograph',
      components: [
        { glyph: '言', label: 'ことば（言）' },
        { glyph: '指事点', label: '口の中の音の印' }
      ],
      illustrationParts: [
        { part: '言', box: { x: 0, y: 0, w: 200, h: 200 } },
        { part: '指事点', box: { x: 66, y: 130, w: 68, h: 40 } }
      ]
    },
    {
      char: '文',
      mode: 'pictograph',
      illustrationSvg: BUN_SVG
    },
    /* 字（宀＋子・上下配置） */
    {
      char: '字',
      mode: 'phono',
      components: [
        { glyph: '宀', label: 'うかんむり（家）' },
        { glyph: '子', label: 'こ（音）' }
      ],
      illustrationParts: [
        { part: '宀', box: { x: 14, y: 10, w: 172, h: 96 }, preserveAspectRatio: 'none' },
        { part: '子', box: { x: 46, y: 76, w: 108, h: 110 }, preserveAspectRatio: 'none' }
      ]
    },
    /* 学（爻＋宀＋子・木組みの算木と屋根と学ぶ子） */
    {
      char: '学',
      mode: 'ideograph',
      components: [
        { glyph: '爻', label: '交差する木組み・算木（爻）' },
        { glyph: '子', label: '学ぶ子ども' }
      ],
      illustrationParts: [
        { part: '爻', box: { x: 44, y: 34, w: 112, h: 84 }, preserveAspectRatio: 'none' },
        { part: '宀', box: { x: 16.5, y: 20.4, w: 167, h: 90 }, preserveAspectRatio: 'none' },
        { part: '子', box: { x: 42, y: 84, w: 116, h: 104 }, preserveAspectRatio: 'none' }
      ]
    },    /* 校（木＋交・左右配置） */
    {
      char: '校',
      mode: 'phono',
      components: [
        { glyph: '木', label: 'きへん（木）' },
        { glyph: '交', label: 'コウ（音）' }
      ],
      illustrationParts: [
        { part: '木', box: { x: 6, y: 12, w: 100, h: 176 }, preserveAspectRatio: 'none' },
        { part: '交', box: { x: 92, y: 12, w: 104, h: 176 }, preserveAspectRatio: 'none' }
      ]
    },
    {
      char: '先',
      mode: 'ideograph',
      components: [
        { glyph: '止', label: 'あし（足あと）' },
        { glyph: '人', label: 'ひと（歩む人）' }
      ],
      illustrationParts: [
        { part: '止', box: { x: 53.3, y: 13.7, w: 90.5, h: 75.6 }, preserveAspectRatio: 'none' },
        { part: '人', box: { x: 37.2, y: 76.5, w: 125.7, h: 110.5 }, preserveAspectRatio: 'none' }
      ]
    },
    {
      char: '本',
      mode: 'ideograph',
      components: [
        { glyph: '木', label: 'き（木）' },
        { glyph: '指事横線', label: '根もとの印' }
      ],
      illustrationParts: [
        { part: '木', box: { x: 4, y: 6, w: 192, h: 188 }, preserveAspectRatio: 'none' },
        { part: '指事横線', box: { x: 44, y: 136, w: 112, h: 46 }, preserveAspectRatio: 'none' }
      ]
    },
    {
      char: '玉',
      mode: 'pictograph',
      illustrationSvg: '<g data-origin-fit="1" transform="translate(21.366 12.0706) scale(0.78 0.8792)">' + GYOKU_SVG + '</g>'},
    {
      char: '王',
      mode: 'pictograph',
      illustrationSvg: OU_SVG
    },
    {
      char: '車',
      mode: 'pictograph',
      illustrationSvg: SHA_SVG
    },
    {
      char: '糸',
      mode: 'pictograph',
      illustrationSvg: '<g data-origin-fit="1" transform="translate(21.308 10.1932) scale(0.78 0.8892)">' + ITO_SVG + '</g>'},
    /* 町（田＋丁・左右配置） */
    {
      char: '町', originFit: 1,
      mode: 'phono',
      components: [
        { glyph: '田', label: 'たんぼ（田）' },
        { glyph: '丁', label: 'チョウ（音）' }
      ],
      illustrationParts: [
        { part: '田', box: { x: -2.1, y: 18.9, w: 113.3, h: 123.8 }, preserveAspectRatio: 'none' },
        { part: '丁', box: { x: 108.8, y: -25.3, w: 110.9, h: 243.1 }, preserveAspectRatio: 'none' }
      ]
    },
    /* 村（木＋寸・左右配置） */
    {
      char: '村',
      mode: 'phono',
      components: [
        { glyph: '木', label: 'きへん（木）' },
        { glyph: '寸', label: 'ソン（音）' }
      ],
      illustrationParts: [
        { part: '木', box: { x: 6, y: 12, w: 100, h: 176 }, preserveAspectRatio: 'none' },
        { part: '寸', box: { x: 92, y: 10, w: 104, h: 184 }, preserveAspectRatio: 'none' }
      ]
    },
    {
      char: '青',
      mode: 'ideograph',
      components: [
        { glyph: '生', label: '芽生える草' },
        { glyph: '丹', label: '井戸・丹砂（丹）' }
      ],
      illustrationSvg: AO_SVG
    },
    /* 赤（大＋火・上下配置） */
    {
      char: '赤',
      mode: 'ideograph',
      components: [
        { glyph: '大', label: 'ひと（大）' },
        { glyph: '火', label: 'ひ（火）' }
      ],
      illustrationParts: [
        { part: '大', box: { x: 44.4, y: 10.8, w: 110.5, h: 107.3 }, preserveAspectRatio: 'none' },
        { part: '火', box: { x: 60.1, y: 84.0, w: 79.8, h: 100.1 }, preserveAspectRatio: 'none' }
      ]
    },
    {
      char: '白',
      mode: 'pictograph',
      illustrationSvg: HAKU_SVG
    },
    /* 正（囗＋止・上下配置） */
    {
      char: '正',
      mode: 'ideograph',
      components: [
        { glyph: '囗', label: 'まち・めあての囲い（囗）' },
        { glyph: '止', label: 'あし（足）' }
      ],
      illustrationParts: [
        { part: '囗', box: { x: 34, y: -6, w: 132, h: 82 }, preserveAspectRatio: 'none' },
        { part: '止', box: { x: 8, y: 76, w: 184, h: 120 }, preserveAspectRatio: 'none' }
      ]
    }
  );
})();
