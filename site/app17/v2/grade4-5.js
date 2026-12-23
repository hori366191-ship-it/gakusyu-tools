/* app17 v2 小4 バッチ 4-5（25字・配当順）
 * 収録字: 照 城 縄 臣 信 井 成 省 清 静 席 積 折 節 説 浅 戦 選 然 争 倉 巣 束 側 続
 * 形声: 照・城・縄・成・省・清・静・積・節・説・浅・戦・選・然・側・続（16字）
 * 会意: 信・席・折・争（4字）
 * 象形: 臣・井・倉・巣・束（5字）
 * 清（氵＋青）・信（亻＋言）は共通パーツ／既存小2・小3単体字の合成（古文字 composite box に一致）。
 * その他は専用1枚絵。各字の最古古文字（甲骨文・金文・小篆・部品古文字）の姿勢・重心・シルエットに一致させた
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

  /* =========================================================
     照 — 金文「照」: 左上に太陽（日）のひかりと火（灬）、右に召（刀＋口）
     ========================================================= */
  var TERU_SVG = [
    '<g stroke-linecap="round" stroke-linejoin="round">',
    '  <!-- 日と火: 左上の太陽と下の炎 -->',
    '  <path d="M 50 26 C 34 26 24 40 24 56 C 24 73 36 85 52 85 C 68 85 80 73 80 57 C 80 40 68 26 50 26 Z" fill="#e8b84b" stroke="#3a332c" stroke-width="4.8"/>',
    '  <path d="M 38 52 C 40 42 50 38 58 44 C 64 50 62 60 54 64 C 46 68 38 62 38 52 Z" fill="#fae39e"/>',
    '  <path d="M 50 20 L 50 14 M 26 28 L 20 22 M 76 28 L 82 22" fill="none" stroke="#e8b84b" stroke-width="4"/>',
    '  <path d="M 58 176 C 42 160 38 138 48 118 C 52 132 56 136 58 128 C 64 148 72 160 58 176 Z" fill="#e36846" stroke="#3a332c" stroke-width="4.6"/>',
    '  <path d="M 56 160 C 50 150 50 138 54 130 C 58 142 62 148 56 160 Z" fill="#fae39e"/>',
    '  <path d="M 34 180 C 24 168 24 152 32 138 C 36 150 44 154 44 164 C 46 174 40 180 34 180 Z" fill="#f8b195" stroke="#3a332c" stroke-width="4.4"/>',
    '  <path d="M 82 180 C 72 168 72 152 80 138 C 84 150 92 154 92 164 C 94 174 88 180 82 180 Z" fill="#f8b195" stroke="#3a332c" stroke-width="4.4"/>',
    '  <!-- 召の刀: 右上の大きな刃 -->',
    '  <path d="M 110 36 C 134 26 160 28 178 40 C 180 52 172 62 158 62 C 142 64 126 58 114 50 C 108 46 106 40 110 36 Z" fill="#cbd4db" stroke="#3a332c" stroke-width="4.8"/>',
    '  <path d="M 120 42 C 138 36 154 36 168 42" fill="none" stroke="#fdfaf3" stroke-width="3.6"/>',
    '  <path d="M 116 54 C 108 70 106 92 112 110 C 118 120 132 118 134 106 C 132 88 136 72 142 60 Z" fill="#9e6d43" stroke="#3a332c" stroke-width="4.6"/>',
    '  <circle cx="123" cy="106" r="5" fill="#fae39e" stroke="#3a332c" stroke-width="3.2"/>',
    '  <!-- 召の口: 右下の赤い器 -->',
    '  <path d="M 110 126 C 126 120 150 120 164 126 L 166 174 C 150 182 124 182 108 174 Z" fill="#e36846" stroke="#3a332c" stroke-width="4.8"/>',
    '  <path d="M 122 136 C 134 132 146 132 156 136 L 156 164 C 144 170 132 170 122 164 Z" fill="#5a4636" stroke="#3a332c" stroke-width="3.8"/>',
    '  <path d="M 116 130 C 126 126 138 126 146 128" fill="none" stroke="#f8b195" stroke-width="3.4"/>',
    '  ' + sparkle(22, 102, 4.2),
    '  ' + sparkle(172, 102, 4.0),
    '  ' + sparkle(92, 34, 3.8),
    '</g>'
  ].join('');

  /* =========================================================
     城 — 金文「城」: 左下に土の盛り土、右上に成（屋根・丁・戈）
     ========================================================= */
  var SHIRO_SVG = [
    '<g stroke-linecap="round" stroke-linejoin="round">',
    '  <!-- 成の屋根と左の城壁 -->',
    '  <path d="M 54 68 C 86 48 132 42 176 52 L 180 70 C 140 62 102 68 84 82 L 82 150 L 62 150 L 64 82 Z" fill="#d4ab82" stroke="#3a332c" stroke-width="5"/>',
    '  <path d="M 72 68 C 100 54 134 50 164 54" fill="none" stroke="#f4dec2" stroke-width="3.8"/>',
    '  <!-- 丁: 青銅の柱と足 -->',
    '  <path d="M 112 92 L 128 92 L 128 160 L 112 160 Z" fill="#e8b84b" stroke="#3a332c" stroke-width="4.4"/>',
    '  <path d="M 96 160 C 116 156 138 156 158 160 L 160 174 C 140 178 114 178 94 174 Z" fill="#b58524" stroke="#3a332c" stroke-width="4.8"/>',
    '  <path d="M 104 88 C 118 84 132 84 144 88 L 144 100 L 104 100 Z" fill="#fae39e" stroke="#3a332c" stroke-width="4.2"/>',
    '  <!-- 戈: 右上から斜めに走るほこ -->',
    '  <path d="M 146 36 C 164 30 178 36 184 48 C 180 60 166 64 150 58 C 142 52 140 42 146 36 Z" fill="#cbd4db" stroke="#3a332c" stroke-width="4.8"/>',
    '  <path d="M 154 42 C 164 38 172 40 178 46" fill="none" stroke="#fdfaf3" stroke-width="3.4"/>',
    '  <path d="M 152 56 C 150 92 146 130 136 162 C 132 174 122 180 114 176 C 110 170 114 162 120 158 C 128 130 132 92 134 58 Z" fill="#9e6d43" stroke="#3a332c" stroke-width="4.6"/>',
    '  <path d="M 156 62 C 166 72 168 86 160 96 C 152 86 150 74 156 62 Z" fill="#e36846" stroke="#3a332c" stroke-width="4"/>',
    '  <!-- 土: 左下の盛り土と若芽 -->',
    '  <path d="M 22 152 C 28 132 44 128 54 136 C 64 128 78 134 82 150 C 88 164 78 180 54 180 C 30 180 16 168 22 152 Z" fill="#9e6d43" stroke="#3a332c" stroke-width="4.8"/>',
    '  <path d="M 44 138 L 44 172 M 28 156 L 62 156" fill="none" stroke="#6b4527" stroke-width="4.2"/>',
    '  <path d="M 44 136 C 38 124 38 110 44 98 C 52 110 52 124 46 136 Z" fill="#68a365" stroke="#3a332c" stroke-width="4"/>',
    '  <path d="M 46 128 C 56 120 68 118 78 122 C 70 132 58 136 48 134 Z" fill="#b5dcb0" stroke="#3a332c" stroke-width="3.8"/>',
    '  ' + sparkle(26, 94, 4.0),
    '  ' + sparkle(170, 112, 4.2),
    '  ' + sparkle(98, 30, 3.8),
    '</g>'
  ].join('');

  /* =========================================================
     縄 — 小篆「縄」: 左に糸（より糸の輪と房）、右に黽（網目模様の蛙）
     ========================================================= */
  var NAWA_SVG = [
    '<g stroke-linecap="round" stroke-linejoin="round">',
    '  <!-- 糸: ふたつの輪と垂れる糸 -->',
    '  <path d="M 44 20 C 58 20 66 32 66 44 C 66 58 56 66 44 66 C 32 66 22 58 22 44 C 22 32 30 20 44 20 Z" fill="#fad0d0" stroke="#3a332c" stroke-width="4.6"/>',
    '  <path d="M 44 28 C 51 28 56 35 56 44 C 56 53 50 58 44 58 C 38 58 32 53 32 44 C 32 35 37 28 44 28 Z" fill="#e88c8c"/>',
    '  <path d="M 44 64 C 60 64 70 78 70 94 C 70 110 58 120 44 120 C 30 120 18 110 18 94 C 18 78 28 64 44 64 Z" fill="#fad0d0" stroke="#3a332c" stroke-width="4.8"/>',
    '  <path d="M 44 74 C 52 74 58 82 58 94 C 58 106 52 112 44 112 C 36 112 30 106 30 94 C 30 82 36 74 44 74 Z" fill="#e88c8c"/>',
    '  <path d="M 34 134 C 44 128 58 132 62 144 C 64 154 56 162 44 162 C 32 162 24 154 28 144 C 30 138 31 136 34 134 Z" fill="#e88c8c" stroke="#3a332c" stroke-width="4.4"/>',
    '  <path d="M 32 158 C 28 168 26 176 28 184 M 46 162 C 46 172 44 180 44 186 M 58 158 C 62 168 64 176 62 184" fill="none" stroke="#3a332c" stroke-width="4.4"/>',
    '  <path d="M 42 166 L 40 180 M 50 166 L 52 180" fill="none" stroke="#fad0d0" stroke-width="3"/>',
    '  <!-- 黽: 網目模様の蛙 -->',
    '  <ellipse cx="132" cy="112" rx="46" ry="50" fill="#68a365" stroke="#3a332c" stroke-width="5"/>',
    '  <circle cx="110" cy="64" r="15" fill="#b5dcb0" stroke="#3a332c" stroke-width="4.6"/>',
    '  <circle cx="154" cy="64" r="15" fill="#b5dcb0" stroke="#3a332c" stroke-width="4.6"/>',
    '  <circle cx="110" cy="64" r="5" fill="#3a332c"/>',
    '  <circle cx="154" cy="64" r="5" fill="#3a332c"/>',
    '  <path d="M 102 112 C 102 92 152 92 154 112 C 156 138 144 152 128 152 C 110 152 100 136 102 112 Z" fill="#fdfaf3" stroke="#3a332c" stroke-width="4.4"/>',
    '  <path d="M 104 106 L 152 106 M 104 122 L 152 122 M 104 138 L 150 138 M 118 96 L 118 148 M 130 94 L 130 150 M 142 96 L 142 148" fill="none" stroke="#68a365" stroke-width="3.6"/>',
    '  <path d="M 116 162 C 102 172 88 178 78 176 C 74 170 80 162 90 160 C 100 156 110 154 118 152 Z" fill="#68a365" stroke="#3a332c" stroke-width="4.6"/>',
    '  <path d="M 152 152 C 166 158 178 168 180 180 C 174 186 164 182 158 174 C 152 166 148 160 146 156 Z" fill="#68a365" stroke="#3a332c" stroke-width="4.6"/>',
    '  <path d="M 84 176 C 80 180 74 182 68 180 M 176 180 C 178 184 176 188 170 186" fill="none" stroke="#3a332c" stroke-width="4"/>',
    '  <path d="M 100 90 C 100 84 104 78 108 76" fill="none" stroke="#b5dcb0" stroke-width="3.6"/>',
    '  ' + sparkle(36, 186, 3.4),
    '  ' + sparkle(174, 40, 4.2),
    '  ' + sparkle(182, 118, 3.6),
    '</g>'
  ].join('');

  /* =========================================================
     臣 — 甲骨文「臣」: 下を向いた縦長の目
     ========================================================= */
  var OMI_SVG = [
    '<g stroke-linecap="round" stroke-linejoin="round">',
    '  <!-- 下を向いた大きな目 -->',
    '  <path d="M 118 40 C 134 68 150 90 154 114 C 158 142 142 168 114 172 C 90 174 76 152 78 124 C 80 94 98 66 118 40 Z" fill="#f4dec2" stroke="#3a332c" stroke-width="5"/>',
    '  <path d="M 100 62 C 118 76 134 98 140 120" fill="none" stroke="#d4ab82" stroke-width="3.8"/>',
    '  <circle cx="108" cy="116" r="22" fill="#5fa8cc" stroke="#3a332c" stroke-width="4.6"/>',
    '  <ellipse cx="105" cy="120" rx="10" ry="12" fill="#3a332c"/>',
    '  <circle cx="100" cy="113" r="4.2" fill="#fdfaf3"/>',
    '  <path d="M 88 144 C 98 158 114 164 130 160" fill="none" stroke="#b5dcb0" stroke-width="3.8"/>',
    '  <path d="M 92 164 C 102 170 118 170 130 166" fill="none" stroke="#d4ab82" stroke-width="3.6"/>',
    '  <!-- まなざしの小さな雫 -->',
    '  <path d="M 146 134 C 153 144 155 154 150 162 C 143 156 142 144 146 134 Z" fill="#9fc3e0" stroke="#3a332c" stroke-width="3.8"/>',
    '  ' + sparkle(42, 62, 4.4),
    '  ' + sparkle(44, 144, 4.0),
    '  ' + sparkle(168, 70, 3.6),
    '</g>'
  ].join('');

  /* =========================================================
     信 — 会意「信」: 人（亻）と ことば（言）。古文字 composite box に一致
     ========================================================= */
  var MAKOTO_PARTS = [
    { part: '亻', box: { x: 6, y: 16, w: 48, h: 168 }, preserveAspectRatio: 'none' },
    { part: '言', box: { x: 58, y: 10, w: 132, h: 180 }, preserveAspectRatio: 'none' }
  ];

  /* =========================================================
     井 — 甲骨文「井」: 井戸の木の枠（横木二本・縦木二本）
     ========================================================= */
  var IDO_SVG = [
    '<g stroke-linecap="round" stroke-linejoin="round">',
    '  <!-- 奥の縦木ふた本 -->',
    '  <path d="M 50 26 C 58 24 64 28 64 36 L 62 176 C 60 184 48 184 46 176 L 48 36 Z" fill="#9e6d43" stroke="#3a332c" stroke-width="5"/>',
    '  <path d="M 132 26 C 140 24 146 28 146 36 L 144 176 C 142 184 130 184 128 176 L 130 36 Z" fill="#9e6d43" stroke="#3a332c" stroke-width="5"/>',
    '  <path d="M 54 52 L 53 164 M 136 52 L 135 164" fill="none" stroke="#6b4527" stroke-width="3.6"/>',
    '  <!-- 井戸の水面 -->',
    '  <path d="M 58 78 C 84 74 112 74 138 78 L 138 128 C 112 132 84 132 58 128 Z" fill="#5fa8cc" stroke="#3a332c" stroke-width="4.4"/>',
    '  <path d="M 68 90 C 86 86 108 86 126 90 M 70 110 C 90 106 108 106 126 110" fill="none" stroke="#bce2f2" stroke-width="3.6"/>',
    '  <path d="M 92 100 C 96 96 104 96 108 100" fill="none" stroke="#fdfaf3" stroke-width="3.2"/>',
    '  <!-- 手前の横木ふた本 -->',
    '  <path d="M 20 62 C 60 54 140 54 180 62 C 186 66 186 76 180 80 C 140 74 60 74 20 80 C 12 76 12 66 20 62 Z" fill="#b58524" stroke="#3a332c" stroke-width="5"/>',
    '  <path d="M 28 68 C 66 62 134 62 172 68" fill="none" stroke="#fae39e" stroke-width="3.4"/>',
    '  <path d="M 20 126 C 60 118 140 118 180 126 C 186 130 186 140 180 144 C 140 138 60 138 20 144 C 12 140 12 130 20 126 Z" fill="#b58524" stroke="#3a332c" stroke-width="5"/>',
    '  <path d="M 28 132 C 66 126 134 126 172 132" fill="none" stroke="#fae39e" stroke-width="3.4"/>',
    '  <!-- 結びの縄 -->',
    '  <path d="M 42 58 C 52 66 54 76 44 84 M 158 58 C 148 66 146 76 156 84" fill="none" stroke="#e88c8c" stroke-width="4.4"/>',
    '  <!-- 井戸ばたの草と小石 -->',
    '  <path d="M 26 172 C 22 162 24 154 30 146 C 36 156 36 166 32 174 Z" fill="#68a365" stroke="#3a332c" stroke-width="3.8"/>',
    '  <path d="M 172 172 C 176 162 174 154 168 146 C 162 156 162 166 166 174 Z" fill="#68a365" stroke="#3a332c" stroke-width="3.8"/>',
    '  <path d="M 86 178 C 92 168 108 166 116 174 C 122 184 110 190 98 188 C 88 188 82 184 86 178 Z" fill="#cbd4db" stroke="#3a332c" stroke-width="4"/>',
    '  ' + sparkle(36, 36, 4.0),
    '  ' + sparkle(166, 40, 3.8),
    '  ' + sparkle(100, 34, 3.4),
    '</g>'
  ].join('');

  /* =========================================================
     成 — 甲骨文「成」: 左下に丁（青銅の箱）、右に戈（ほこと長い柄）
     ========================================================= */
  var NARU_SVG = [
    '<g stroke-linecap="round" stroke-linejoin="round">',
    '  <!-- 丁: 左下の青銅の箱と釘の頭 -->',
    '  <path d="M 46 96 C 56 92 68 92 76 96 L 76 110 L 46 110 Z" fill="#b58524" stroke="#3a332c" stroke-width="4.4"/>',
    '  <path d="M 54 108 L 68 108 L 68 120 L 54 120 Z" fill="#9e6d43" stroke="#3a332c" stroke-width="4"/>',
    '  <path d="M 32 118 C 50 112 72 112 90 118 L 90 168 C 72 174 50 174 32 168 Z" fill="#e8b84b" stroke="#3a332c" stroke-width="4.8"/>',
    '  <path d="M 44 130 C 56 126 68 126 78 130 L 78 154 C 68 158 56 158 44 154 Z" fill="#fae39e" stroke="#3a332c" stroke-width="3.8"/>',
    '  <!-- 戈: 長い柄と先の叉（ほこ） -->',
    '  <path d="M 110 58 C 112 94 110 140 110 170 L 130 170 C 128 140 130 96 134 62 Z" fill="#9e6d43" stroke="#3a332c" stroke-width="4.8"/>',
    '  <path d="M 90 172 C 112 166 138 166 156 172 L 160 186 C 138 190 110 190 86 186 Z" fill="#e8b84b" stroke="#3a332c" stroke-width="4.6"/>',
    '  <path d="M 92 50 L 174 42 L 176 60 L 94 68 Z" fill="#b58524" stroke="#3a332c" stroke-width="4.8"/>',
    '  <path d="M 96 24 C 108 24 118 36 118 52 L 98 52 Z" fill="#cbd4db" stroke="#3a332c" stroke-width="4.6"/>',
    '  <path d="M 130 28 C 152 20 172 26 182 40 C 178 54 162 60 144 54 C 132 50 126 40 130 28 Z" fill="#cbd4db" stroke="#3a332c" stroke-width="4.8"/>',
    '  <path d="M 140 36 C 152 30 164 32 172 38" fill="none" stroke="#fdfaf3" stroke-width="3.4"/>',
    '  <path d="M 136 60 C 146 70 148 84 140 94 C 132 84 130 72 136 60 Z" fill="#e36846" stroke="#3a332c" stroke-width="4"/>',
    '  <!-- 柄の上の小さな刃先 -->',
    '  <path d="M 92 24 L 100 24 L 100 58 L 92 58 Z" fill="#b58524" stroke="#3a332c" stroke-width="4"/>',
    '  ' + sparkle(34, 82, 4.2),
    '  ' + sparkle(172, 102, 4.0),
    '  ' + sparkle(74, 182, 3.4),
    '</g>'
  ].join('');

  /* =========================================================
     省 — 甲骨文「省」: 上の若芽（少）と、斜めに傾いた目（目）
     ========================================================= */
  var KAERIMIRU_SVG = [
    '<g stroke-linecap="round" stroke-linejoin="round">',
    '  <!-- 少: 上の若芽 -->',
    '  <path d="M 94 104 L 94 46 C 94 36 110 36 110 46 L 110 104 Z" fill="#68a365" stroke="#3a332c" stroke-width="4.8"/>',
    '  <path d="M 100 70 C 82 62 70 46 66 28 C 84 32 98 46 102 62 Z" fill="#68a365" stroke="#3a332c" stroke-width="4.6"/>',
    '  <path d="M 108 62 C 122 48 140 36 152 26 C 152 46 138 62 112 72 Z" fill="#b5dcb0" stroke="#3a332c" stroke-width="4.6"/>',
    '  <path d="M 102 48 C 110 38 120 32 130 28" fill="none" stroke="#fdfaf3" stroke-width="3.4"/>',
    '  <path d="M 74 92 C 82 86 90 84 96 84" fill="none" stroke="#e36846" stroke-width="4.4"/>',
    '  <!-- 目: 斜めに傾いた大きな目 -->',
    '  <g transform="rotate(-31 110 136)">',
    '    <path d="M 52 136 C 70 114 90 108 110 108 C 136 108 156 118 168 136 C 150 154 132 164 110 164 C 86 164 68 156 52 136 Z" fill="#f4dec2" stroke="#3a332c" stroke-width="5"/>',
    '    <circle cx="110" cy="133" r="20" fill="#5fa8cc" stroke="#3a332c" stroke-width="4.6"/>',
    '    <ellipse cx="110" cy="134" rx="9" ry="11" fill="#3a332c"/>',
    '    <circle cx="106" cy="128" r="3.8" fill="#fdfaf3"/>',
    '    <path d="M 62 128 C 78 116 92 112 106 112" fill="none" stroke="#fdfaf3" stroke-width="3.6"/>',
    '  </g>',
    '  ' + sparkle(30, 46, 4.2),
    '  ' + sparkle(174, 86, 4.0),
    '  ' + sparkle(34, 168, 3.8),
    '</g>'
  ].join('');

  /* =========================================================
     清 — 形声「清」: 水（氵）＋ セイ（青）。古文字 composite box に一致
     ========================================================= */
  var KIYOI_PARTS = [
    { part: '氵', box: { x: 6, y: 16, w: 48, h: 168 }, preserveAspectRatio: 'none' },
    { part: '青', box: { x: 58, y: 10, w: 132, h: 180 }, preserveAspectRatio: 'none' }
  ];

  /* =========================================================
     静 — 小篆「静」: 左に青（若芽＋丹のつぼ）、右に争（棒を取るふたつの手）
     ========================================================= */
  var SHIZUKA_SVG = [
    '<g stroke-linecap="round" stroke-linejoin="round">',
    '  <!-- 青: 左の若芽と青い丹つぼ -->',
    '  <path d="M 46 74 C 38 58 38 38 46 22 C 56 38 56 58 48 74 Z" fill="#68a365" stroke="#3a332c" stroke-width="4.6"/>',
    '  <path d="M 44 66 C 28 58 18 44 16 30 C 32 34 44 46 48 62 Z" fill="#b5dcb0" stroke="#3a332c" stroke-width="4.4"/>',
    '  <path d="M 50 64 C 62 50 76 40 86 34 C 84 52 70 66 56 72 Z" fill="#68a365" stroke="#3a332c" stroke-width="4.4"/>',
    '  <path d="M 40 76 L 54 76 L 54 102 L 40 102 Z" fill="#e8b84b" stroke="#3a332c" stroke-width="4.2"/>',
    '  <path d="M 26 84 C 38 78 58 78 70 84 L 70 98 C 58 92 38 92 26 98 Z" fill="#4d7ea8" stroke="#3a332c" stroke-width="4.4"/>',
    '  <path d="M 22 106 C 34 100 60 100 72 106 L 72 120 C 60 114 34 114 22 120 Z" fill="#4d7ea8" stroke="#3a332c" stroke-width="4.4"/>',
    '  <path d="M 24 128 C 42 122 60 122 78 128 L 76 170 C 62 180 40 180 26 170 Z" fill="#5fa8cc" stroke="#3a332c" stroke-width="4.8"/>',
    '  <path d="M 38 136 C 48 132 54 132 64 136 C 66 150 60 160 50 162 C 38 160 34 150 38 136 Z" fill="#bce2f2"/>',
    '  <path d="M 30 130 C 40 126 60 126 72 130" fill="none" stroke="#fdfaf3" stroke-width="3.2"/>',
    '  <!-- 争: 右で棒を取り合う手 -->',
    '  <path d="M 126 24 C 134 22 140 26 140 34 L 154 168 C 156 178 144 182 138 174 L 120 36 C 118 28 120 24 126 24 Z" fill="#9e6d43" stroke="#3a332c" stroke-width="4.8"/>',
    '  <path d="M 96 60 C 106 52 118 48 128 52 C 134 58 134 68 126 74 C 116 80 104 82 96 76 Z" fill="#f4dec2" stroke="#3a332c" stroke-width="4.6"/>',
    '  <path d="M 112 46 C 120 44 128 48 132 56 M 114 66 C 122 68 128 66 132 60" fill="none" stroke="#3a332c" stroke-width="3.8"/>',
    '  <path d="M 180 122 C 168 112 156 110 146 116 C 140 122 142 132 150 138 C 160 144 172 144 180 138 Z" fill="#f4dec2" stroke="#3a332c" stroke-width="4.6"/>',
    '  <path d="M 164 108 C 156 112 150 118 148 126 M 162 140 C 154 138 148 132 146 124" fill="none" stroke="#3a332c" stroke-width="3.8"/>',
    '  <path d="M 118 92 C 124 98 126 106 122 114 M 152 78 C 158 86 158 96 152 102" fill="none" stroke="#e8b84b" stroke-width="3.8"/>',
    '  ' + sparkle(20, 56, 4.0),
    '  ' + sparkle(170, 42, 4.2),
    '  ' + sparkle(86, 168, 4.0),
    '  ' + sparkle(18, 146, 3.6),
    '</g>'
  ].join('');

  /* =========================================================
     席 — 会意「席」: 屋根（广）の中に敷くむしろ（巾）と廿のござ
     ========================================================= */
  var SEKI_SVG = [
    '<g stroke-linecap="round" stroke-linejoin="round">',
    '  <!-- 广: わらの大きな屋根と左の柱 -->',
    '  <path d="M 16 48 C 58 34 142 34 184 48 L 184 66 C 142 54 58 54 16 66 Z" fill="#e8b84b" stroke="#3a332c" stroke-width="5"/>',
    '  <path d="M 30 62 C 70 52 130 52 170 62" fill="none" stroke="#fae39e" stroke-width="3.8"/>',
    '  <path d="M 26 58 C 24 94 24 138 28 170 C 30 182 48 182 50 170 C 48 136 46 96 48 58 Z" fill="#b58524" stroke="#3a332c" stroke-width="4.8"/>',
    '  <path d="M 33 70 C 32 104 32 134 35 164" fill="none" stroke="#fae39e" stroke-width="3.4"/>',
    '  <path d="M 40 64 C 48 74 50 84 44 94 M 160 64 C 152 74 150 84 156 94" fill="none" stroke="#9e6d43" stroke-width="3.6"/>',
    '  <!-- 廿: 屋根の下に置いた巻きござ -->',
    '  <path d="M 62 80 C 70 62 96 56 124 60 C 138 64 148 72 150 82 C 128 90 86 90 62 80 Z" fill="#e8c9a0" stroke="#3a332c" stroke-width="4.6"/>',
    '  <path d="M 78 66 C 78 76 78 82 80 88 M 132 66 C 132 76 132 82 130 88" fill="none" stroke="#9e6d43" stroke-width="3.6"/>',
    '  <!-- 巾: 中央に垂れるむしろ -->',
    '  <path d="M 66 100 C 88 94 122 94 144 100 L 150 170 C 138 180 122 182 110 176 C 106 182 86 184 66 172 Z" fill="#e88c8c" stroke="#3a332c" stroke-width="5"/>',
    '  <path d="M 72 110 C 88 106 122 106 138 110" fill="none" stroke="#fad0d0" stroke-width="3.8"/>',
    '  <path d="M 106 108 C 104 132 102 154 104 172" fill="none" stroke="#3a332c" stroke-width="4.2"/>',
    '  <path d="M 84 124 C 82 142 82 158 84 170 M 126 124 C 128 142 128 158 124 170" fill="none" stroke="#fad0d0" stroke-width="3.4"/>',
    '  <path d="M 66 158 C 78 166 92 170 106 170 C 120 170 138 166 150 158" fill="none" stroke="#f8b195" stroke-width="3.6"/>',
    '  <!-- 床のしきり -->',
    '  <path d="M 100 178 C 124 176 154 176 180 180" fill="none" stroke="#b58524" stroke-width="4"/>',
    '  ' + sparkle(172, 84, 4.2),
    '  ' + sparkle(28, 100, 4.0),
    '  ' + sparkle(166, 150, 3.6),
    '</g>'
  ].join('');

  /* =========================================================
     積 — 小篆「積」: 左に禾（稲）、右上に丰（穂先）、右下に貝（貝殻）
     ========================================================= */
  var TSUMU_SVG = [
    '<g stroke-linecap="round" stroke-linejoin="round">',
    '  <!-- 禾: 左の稲の茎と垂れる穂 -->',
    '  <path d="M 40 176 C 44 132 46 88 48 44 L 60 44 C 58 88 56 132 54 176 Z" fill="#b58524" stroke="#3a332c" stroke-width="4.6"/>',
    '  <path d="M 54 44 C 66 40 80 46 86 58 C 84 70 72 76 60 72 C 52 66 50 54 54 44 Z" fill="#e8b84b" stroke="#3a332c" stroke-width="4.4"/>',
    '  <ellipse cx="62" cy="54" rx="5" ry="7" transform="rotate(-20 62 54)" fill="#fae39e" stroke="#3a332c" stroke-width="3"/>',
    '  <ellipse cx="74" cy="62" rx="5" ry="7" transform="rotate(20 74 62)" fill="#fae39e" stroke="#3a332c" stroke-width="3"/>',
    '  <path d="M 48 108 C 34 100 24 88 20 74 C 34 78 46 90 50 104 Z" fill="#68a365" stroke="#3a332c" stroke-width="4.2"/>',
    '  <path d="M 54 138 C 68 132 80 122 86 110 C 86 126 76 140 58 148 Z" fill="#b5dcb0" stroke="#3a332c" stroke-width="4.2"/>',
    '  <path d="M 44 176 C 34 178 26 182 22 186 M 50 178 C 48 182 46 186 42 188 M 54 176 C 62 178 68 182 72 186" fill="none" stroke="#9e6d43" stroke-width="4"/>',
    '  <!-- 丰: 右の穂先 -->',
    '  <path d="M 128 34 L 140 34 L 140 82 L 128 82 Z" fill="#b58524" stroke="#3a332c" stroke-width="4.4"/>',
    '  <path d="M 102 46 C 118 38 146 38 164 46 L 164 58 C 144 52 120 52 102 58 Z" fill="#e8b84b" stroke="#3a332c" stroke-width="4.4"/>',
    '  <path d="M 108 62 C 122 56 144 56 158 62 L 158 72 C 142 68 124 68 108 72 Z" fill="#e8b84b" stroke="#3a332c" stroke-width="4.2"/>',
    '  <path d="M 116 24 C 126 18 138 18 146 24 C 140 32 124 32 116 24 Z" fill="#fae39e" stroke="#3a332c" stroke-width="4"/>',
    '  <!-- 貝: 右下の貝殻 -->',
    '  <path d="M 128 86 C 150 100 168 122 174 146 C 178 162 166 172 148 168 C 140 166 134 164 128 160 C 120 166 112 168 104 170 C 86 174 78 162 82 146 C 88 120 106 98 128 86 Z" fill="#fae39e" stroke="#3a332c" stroke-width="5"/>',
    '  <path d="M 128 96 C 112 112 100 130 96 150 C 110 154 122 152 128 146 C 136 152 148 154 160 150 C 156 128 144 110 128 96 Z" fill="#fdfaf3"/>',
    '  <path d="M 106 120 C 120 124 138 124 152 120 M 98 140 C 112 146 144 146 158 140" fill="none" stroke="#b58524" stroke-width="3.8"/>',
    '  <path d="M 128 96 L 128 148" fill="none" stroke="#b58524" stroke-width="3.6"/>',
    '  <path d="M 92 172 C 86 180 84 186 88 190 L 108 190 C 106 182 106 176 104 170 Z" fill="#e8b84b" stroke="#3a332c" stroke-width="4.4"/>',
    '  <path d="M 150 168 C 154 176 154 184 152 190 L 170 190 C 168 180 168 174 170 162 Z" fill="#e8b84b" stroke="#3a332c" stroke-width="4.4"/>',
    '  ' + sparkle(26, 36, 4.2),
    '  ' + sparkle(172, 92, 4.0),
    '  ' + sparkle(76, 176, 3.6),
    '</g>'
  ].join('');

  /* =========================================================
     折 — 甲骨文「折」: 左手（扌）で木を押さえ、右の斧（斤）で折る
     ========================================================= */
  var ORU_SVG = [
    '<g stroke-linecap="round" stroke-linejoin="round">',
    '  <!-- 折られる木の枝 -->',
    '  <path d="M 84 170 C 104 160 128 160 148 168 C 152 176 144 184 130 184 C 110 184 90 182 78 180 Z" fill="#9e6d43" stroke="#3a332c" stroke-width="4.8"/>',
    '  <path d="M 94 172 C 110 166 128 166 142 172" fill="none" stroke="#d4ab82" stroke-width="3.6"/>',
    '  <!-- 扌: 左上から伸びる手 -->',
    '  <path d="M 28 158 C 34 128 44 100 58 78 L 74 88 C 62 112 54 138 50 166 C 46 176 30 172 28 158 Z" fill="#9fc3e0" stroke="#3a332c" stroke-width="4.8"/>',
    '  <path d="M 58 78 C 66 64 80 54 94 54 C 102 56 106 64 102 72 C 92 86 78 94 68 96 Z" fill="#f4dec2" stroke="#3a332c" stroke-width="4.8"/>',
    '  <path d="M 72 86 C 82 72 94 64 106 64 M 66 98 C 78 92 90 88 100 88" fill="none" stroke="#3a332c" stroke-width="4"/>',
    '  <path d="M 80 76 C 90 68 98 64 104 64" fill="none" stroke="#d4ab82" stroke-width="3.2"/>',
    '  <!-- 斤: 右上の大きな斧 -->',
    '  <path d="M 160 34 C 132 26 106 38 94 62 C 106 82 132 90 158 80 C 166 64 168 46 160 34 Z" fill="#cbd4db" stroke="#3a332c" stroke-width="5"/>',
    '  <path d="M 102 58 C 116 48 136 44 152 46" fill="none" stroke="#fdfaf3" stroke-width="3.8"/>',
    '  <path d="M 156 62 C 152 100 146 138 138 168 C 134 182 118 184 114 170 C 122 138 130 98 136 60 Z" fill="#b58524" stroke="#3a332c" stroke-width="4.8"/>',
    '  <path d="M 142 72 C 138 106 132 138 126 164" fill="none" stroke="#fae39e" stroke-width="3.4"/>',
    '  <!-- 木くず -->',
    '  <path d="M 104 108 C 112 102 120 102 126 108 C 118 114 110 114 104 108 Z" fill="#fae39e" stroke="#3a332c" stroke-width="3.6"/>',
    '  <path d="M 118 138 C 126 132 134 132 140 138 C 132 144 124 144 118 138 Z" fill="#fae39e" stroke="#3a332c" stroke-width="3.6"/>',
    '  <path d="M 86 122 C 92 118 98 118 102 122 C 96 128 90 128 86 122 Z" fill="#e8b84b" stroke="#3a332c" stroke-width="3.6"/>',
    '  ' + sparkle(28, 48, 4.2),
    '  ' + sparkle(176, 108, 4.0),
    '  ' + sparkle(66, 140, 3.8),
    '</g>'
  ].join('');

  /* =========================================================
     節 — 小篆「節」: 上に竹（二本の竹の葉）、左下に皀（食器）、右下に卩（ひざまずく人）
     ========================================================= */
  var FUSHI_SVG = [
    '<g stroke-linecap="round" stroke-linejoin="round">',
    '  <!-- 竹: 上の竹かんむり -->',
    '  <path d="M 58 72 C 52 56 48 40 50 22 C 60 32 68 46 70 64 Z" fill="#68a365" stroke="#3a332c" stroke-width="4.6"/>',
    '  <path d="M 60 50 C 44 44 34 34 30 22 C 44 24 58 34 64 46 Z" fill="#b5dcb0" stroke="#3a332c" stroke-width="4.4"/>',
    '  <path d="M 68 48 C 80 38 94 30 106 28 C 102 42 88 54 72 60 Z" fill="#68a365" stroke="#3a332c" stroke-width="4.4"/>',
    '  <path d="M 142 72 C 148 56 152 40 150 22 C 140 32 132 46 130 64 Z" fill="#68a365" stroke="#3a332c" stroke-width="4.6"/>',
    '  <path d="M 140 50 C 156 44 166 34 170 22 C 156 24 142 34 136 46 Z" fill="#b5dcb0" stroke="#3a332c" stroke-width="4.4"/>',
    '  <path d="M 132 48 C 120 38 106 30 94 28 C 98 42 112 54 128 60 Z" fill="#68a365" stroke="#3a332c" stroke-width="4.4"/>',
    '  <path d="M 62 62 C 60 68 58 72 54 76 M 138 62 C 140 68 142 72 146 76" fill="none" stroke="#3a332c" stroke-width="4"/>',
    '  <!-- 皀: 左下の食器 -->',
    '  <path d="M 68 92 C 74 82 86 78 98 80 C 104 84 108 90 108 96" fill="none" stroke="#f8b195" stroke-width="4.2"/>',
    '  <path d="M 44 100 C 60 92 94 92 110 100 C 110 132 96 156 76 160 C 56 156 44 132 44 100 Z" fill="#d4ab82" stroke="#3a332c" stroke-width="4.8"/>',
    '  <path d="M 42 98 C 58 88 96 88 112 98 C 96 108 58 108 42 98 Z" fill="#fae39e" stroke="#3a332c" stroke-width="4.6"/>',
    '  <ellipse cx="78" cy="128" rx="14" ry="10" fill="#e8b84b" stroke="#3a332c" stroke-width="3.8"/>',
    '  <path d="M 58 156 L 96 156 L 94 168 L 60 168 Z" fill="#9e6d43" stroke="#3a332c" stroke-width="4"/>',
    '  <!-- 卩: 右下にひざまずく人 -->',
    '  <circle cx="140" cy="108" r="14" fill="#f4dec2" stroke="#3a332c" stroke-width="4.6"/>',
    '  <path d="M 138 124 C 152 124 164 136 168 152 L 172 178 L 148 178 C 148 166 140 156 126 148 C 124 136 130 126 138 124 Z" fill="#9fc3e0" stroke="#3a332c" stroke-width="4.8"/>',
    '  <path d="M 130 158 C 138 164 144 172 146 178" fill="none" stroke="#4d7ea8" stroke-width="3.6"/>',
    '  <circle cx="144" cy="106" r="2.6" fill="#3a332c"/>',
    '  ' + sparkle(22, 88, 4.0),
    '  ' + sparkle(180, 96, 4.2),
    '  ' + sparkle(166, 42, 3.6),
    '</g>'
  ].join('');

  /* =========================================================
     説 — 小篆「説」: 左に言（ことばの積み重ね）、右に兌（八の角と兄）
     ========================================================= */
  var TOKU_SVG = [
    '<g stroke-linecap="round" stroke-linejoin="round">',
    '  <!-- 言: 左の音ことば -->',
    '  <path d="M 30 42 C 46 36 68 36 84 42 L 84 56 C 68 50 46 50 30 56 Z" fill="#e88c8c" stroke="#3a332c" stroke-width="4.6"/>',
    '  <path d="M 40 66 C 54 62 64 62 78 66 L 78 80 C 64 76 54 76 40 80 Z" fill="#e88c8c" stroke="#3a332c" stroke-width="4.4"/>',
    '  <path d="M 36 92 C 52 86 64 86 80 92 L 80 106 C 64 100 52 100 36 106 Z" fill="#e88c8c" stroke="#3a332c" stroke-width="4.4"/>',
    '  <path d="M 26 120 C 46 112 72 112 90 120 L 90 176 C 72 184 46 184 26 176 Z" fill="#e88c8c" stroke="#3a332c" stroke-width="4.8"/>',
    '  <path d="M 42 136 C 54 132 64 132 74 136 L 74 164 C 64 168 54 168 42 164 Z" fill="#fad0d0" stroke="#3a332c" stroke-width="3.8"/>',
    '  <path d="M 50 150 C 54 146 62 146 66 152" fill="none" stroke="#c45c5c" stroke-width="3.8"/>',
    '  <path d="M 34 124 C 46 118 68 118 82 122" fill="none" stroke="#fad0d0" stroke-width="3.4"/>',
    '  <!-- 兌: 右上の八（つの）と下の兄 -->',
    '  <path d="M 130 66 C 116 52 108 36 112 22 C 126 28 138 46 142 62 Z" fill="#f4dec2" stroke="#3a332c" stroke-width="4.6"/>',
    '  <path d="M 148 66 C 162 52 174 38 180 26 C 164 26 150 40 140 60 Z" fill="#f4dec2" stroke="#3a332c" stroke-width="4.6"/>',
    '  <circle cx="150" cy="94" r="17" fill="#f4dec2" stroke="#3a332c" stroke-width="4.8"/>',
    '  <circle cx="144" cy="92" r="2.6" fill="#3a332c"/>',
    '  <circle cx="156" cy="92" r="2.6" fill="#3a332c"/>',
    '  <path d="M 143 102 C 148 106 154 106 159 102" fill="none" stroke="#3a332c" stroke-width="3.4"/>',
    '  <path d="M 132 112 C 146 108 158 108 170 114 C 176 134 178 156 172 176 L 154 176 C 156 158 152 138 146 126 C 142 138 138 156 138 176 L 122 176 C 116 154 120 128 132 112 Z" fill="#9fc3e0" stroke="#3a332c" stroke-width="4.8"/>',
    '  <path d="M 148 124 C 150 138 150 152 150 164" fill="none" stroke="#4d7ea8" stroke-width="3.6"/>',
    '  <!-- ことばの水滴 -->',
    '  <path d="M 92 56 C 98 50 104 50 108 56 C 104 62 98 62 92 56 Z" fill="#fae39e" stroke="#3a332c" stroke-width="3.6"/>',
    '  ' + sparkle(20, 78, 4.0),
    '  ' + sparkle(176, 78, 3.8),
    '  ' + sparkle(28, 152, 3.8),
    '</g>'
  ].join('');

  /* =========================================================
     浅 — 小篆「浅」: 左に氵（水）、右に戔（二つの戈を重ねたほこ）
     ========================================================= */
  var ASAI_SVG = [
    '<g stroke-linecap="round" stroke-linejoin="round">',
    '  <!-- 氵: 左の水しぶき -->',
    '  <path d="M 34 40 C 42 32 48 32 52 40 C 46 50 36 50 34 40 Z" fill="#5fa8cc" stroke="#3a332c" stroke-width="4.2"/>',
    '  <path d="M 24 88 C 34 78 42 78 46 88 C 40 100 28 100 24 88 Z" fill="#5fa8cc" stroke="#3a332c" stroke-width="4.2"/>',
    '  <path d="M 30 134 C 40 124 48 124 52 134 C 46 146 34 146 30 134 Z" fill="#5fa8cc" stroke="#3a332c" stroke-width="4.2"/>',
    '  <path d="M 16 166 C 28 160 42 160 54 166 C 42 174 28 174 16 166 Z" fill="#9fc3e0" stroke="#3a332c" stroke-width="4"/>',
    '  <path d="M 28 92 C 32 86 36 86 40 92" fill="none" stroke="#fdfaf3" stroke-width="3"/>',
    '  <!-- 戔: 上のおおきな戈 -->',
    '  <path d="M 142 22 C 156 18 170 22 176 34 C 172 48 158 54 144 48 C 136 42 136 30 142 22 Z" fill="#cbd4db" stroke="#3a332c" stroke-width="4.8"/>',
    '  <path d="M 148 30 C 156 26 164 28 168 34" fill="none" stroke="#fdfaf3" stroke-width="3.2"/>',
    '  <path d="M 140 44 C 138 66 136 90 134 106 L 150 106 C 152 88 154 66 156 46 Z" fill="#9e6d43" stroke="#3a332c" stroke-width="4.6"/>',
    '  <path d="M 112 68 C 128 62 150 62 168 68 L 168 82 C 150 76 128 76 112 82 Z" fill="#e8b84b" stroke="#3a332c" stroke-width="4.4"/>',
    '  <path d="M 148 48 C 158 56 160 68 152 78 C 144 68 142 58 148 48 Z" fill="#e36846" stroke="#3a332c" stroke-width="4"/>',
    '  <!-- 戔: 下の戈 -->',
    '  <path d="M 116 108 C 134 102 154 104 164 116 C 156 130 134 134 114 126 Z" fill="#cbd4db" stroke="#3a332c" stroke-width="4.8"/>',
    '  <path d="M 122 114 C 134 110 146 110 156 114" fill="none" stroke="#fdfaf3" stroke-width="3.2"/>',
    '  <path d="M 108 104 C 108 130 110 158 112 178 L 128 178 C 126 156 126 130 128 106 Z" fill="#9e6d43" stroke="#3a332c" stroke-width="4.6"/>',
    '  <path d="M 84 144 C 100 138 122 138 140 144 L 140 158 C 122 152 100 152 84 158 Z" fill="#e8b84b" stroke="#3a332c" stroke-width="4.4"/>',
    '  <path d="M 120 126 C 130 134 132 146 124 156 C 116 146 114 136 120 126 Z" fill="#e36846" stroke="#3a332c" stroke-width="4"/>',
    '  <path d="M 86 176 C 108 170 132 170 152 176 L 154 188 C 132 190 106 190 84 188 Z" fill="#b58524" stroke="#3a332c" stroke-width="4.4"/>',
    '  <!-- 浅瀬の波 -->',
    '  <path d="M 58 178 C 68 170 82 170 90 178 M 66 186 C 76 180 88 180 96 186" fill="none" stroke="#4d7ea8" stroke-width="3.8"/>',
    '  ' + sparkle(70, 42, 4.0),
    '  ' + sparkle(180, 78, 3.8),
    '  ' + sparkle(66, 112, 3.8),
    '</g>'
  ].join('');

  /* =========================================================
     戦 — 小篆「戦」: 左に単（二つの口・太鼓・十字の柱）、右に戈（ほこ）
     ========================================================= */
  var TATAKAU_SVG = [
    '<g stroke-linecap="round" stroke-linejoin="round">',
    '  <!-- 単: 左上の二つの箱（口） -->',
    '  <path d="M 38 38 C 50 34 64 34 76 38 L 76 74 C 64 80 50 80 38 74 Z" fill="#e8b84b" stroke="#3a332c" stroke-width="4.6"/>',
    '  <path d="M 48 48 C 54 46 60 46 66 48 L 66 64 C 60 66 54 66 48 64 Z" fill="#fae39e" stroke="#3a332c" stroke-width="3.4"/>',
    '  <path d="M 86 38 C 98 34 112 34 124 38 L 124 74 C 112 80 98 80 86 74 Z" fill="#e8b84b" stroke="#3a332c" stroke-width="4.6"/>',
    '  <path d="M 96 48 C 102 46 108 46 114 48 L 114 64 C 108 66 102 66 96 64 Z" fill="#fae39e" stroke="#3a332c" stroke-width="3.4"/>',
    '  <!-- 単: 中央の太鼓（田） -->',
    '  <ellipse cx="82" cy="110" rx="36" ry="26" fill="#e88c8c" stroke="#3a332c" stroke-width="4.8"/>',
    '  <ellipse cx="82" cy="110" rx="22" ry="15" fill="#fad0d0" stroke="#3a332c" stroke-width="3.8"/>',
    '  <path d="M 82 84 L 82 136 M 48 110 L 116 110" fill="none" stroke="#3a332c" stroke-width="4"/>',
    '  <circle cx="82" cy="110" r="5" fill="#e36846" stroke="#3a332c" stroke-width="3"/>',
    '  <!-- 単: 下の十字の柱 -->',
    '  <path d="M 74 134 L 90 134 L 90 184 L 74 184 Z" fill="#9e6d43" stroke="#3a332c" stroke-width="4.6"/>',
    '  <path d="M 40 150 C 58 144 104 144 122 150 L 122 164 C 104 158 58 158 40 164 Z" fill="#b58524" stroke="#3a332c" stroke-width="4.4"/>',
    '  <!-- 戈: 右の大きなほこ -->',
    '  <path d="M 152 34 C 166 28 178 32 184 44 C 180 58 166 62 152 56 C 144 50 144 40 152 34 Z" fill="#cbd4db" stroke="#3a332c" stroke-width="4.8"/>',
    '  <path d="M 156 42 C 164 38 172 40 176 44" fill="none" stroke="#fdfaf3" stroke-width="3.2"/>',
    '  <path d="M 152 54 C 150 92 148 136 146 176 L 162 176 C 164 136 164 92 168 56 Z" fill="#9e6d43" stroke="#3a332c" stroke-width="4.8"/>',
    '  <path d="M 130 74 C 148 68 168 68 184 74 L 184 88 C 168 82 148 82 130 88 Z" fill="#e8b84b" stroke="#3a332c" stroke-width="4.4"/>',
    '  <path d="M 160 60 C 170 68 172 80 164 90 C 156 80 154 70 160 60 Z" fill="#e36846" stroke="#3a332c" stroke-width="4"/>',
    '  <path d="M 144 180 L 158 180 L 160 188 L 140 188 Z" fill="#b58524" stroke="#3a332c" stroke-width="3.8"/>',
    '  ' + sparkle(28, 94, 4.0),
    '  ' + sparkle(130, 122, 3.8),
    '  ' + sparkle(176, 110, 4.0),
    '  ' + sparkle(30, 176, 3.6),
    '</g>'
  ].join('');

  /* =========================================================
     選 — 小篆「選」: 辶（道）が左下を包み、巽（二つの巳巻き・共・脚）
     ========================================================= */
  var ERABU_SVG = [
    '<g stroke-linecap="round" stroke-linejoin="round">',
    '  <!-- 辶: 左下をめぐる道 -->',
    '  <path d="M 18 34 C 36 28 50 40 44 58 C 38 74 22 82 24 102 C 26 122 40 134 38 154 C 36 168 50 178 72 178 L 178 176 L 178 188 L 70 190 C 40 190 22 176 24 154 C 26 134 12 122 12 100 C 12 80 26 70 30 56 C 32 48 28 42 18 46 Z" fill="#d4ab82" stroke="#3a332c" stroke-width="4.6"/>',
    '  <path d="M 46 176 C 70 168 104 168 130 176 M 140 176 C 152 172 164 172 172 176" fill="none" stroke="#fae39e" stroke-width="3.8"/>',
    '  <!-- 巽: 上の二つの巳巻き -->',
    '  <path d="M 96 34 C 110 30 124 38 124 54 C 124 70 112 80 98 78 C 86 76 80 66 84 56 C 88 48 98 46 104 50 C 108 54 106 60 100 60" fill="#9fc3e0" stroke="#3a332c" stroke-width="4.6"/>',
    '  <path d="M 152 34 C 166 30 180 38 180 54 C 180 70 168 80 154 78 C 142 76 136 66 140 56 C 144 48 154 46 160 50 C 164 54 162 60 156 60" fill="#9fc3e0" stroke="#3a332c" stroke-width="4.6"/>',
    '  <!-- 巽: 中央の共（両手と横木） -->',
    '  <path d="M 80 96 C 104 88 144 88 168 96 L 168 110 C 144 102 104 102 80 110 Z" fill="#e88c8c" stroke="#3a332c" stroke-width="4.6"/>',
    '  <path d="M 92 88 C 100 82 112 82 120 88 L 120 112 L 100 112 L 92 104 Z" fill="#f4dec2" stroke="#3a332c" stroke-width="4.2"/>',
    '  <path d="M 130 88 C 138 82 150 82 158 88 L 156 104 L 148 112 L 130 112 Z" fill="#f4dec2" stroke="#3a332c" stroke-width="4.2"/>',
    '  <!-- 巽: 下の脚 -->',
    '  <path d="M 98 114 C 94 136 90 158 90 174 C 92 184 108 182 108 172 C 110 156 114 136 118 116 Z" fill="#68a365" stroke="#3a332c" stroke-width="4.6"/>',
    '  <path d="M 132 114 C 136 136 140 158 140 174 C 138 184 154 182 154 172 C 152 156 148 136 146 114 Z" fill="#68a365" stroke="#3a332c" stroke-width="4.6"/>',
    '  <path d="M 100 130 C 99 144 98 158 98 170 M 148 130 C 149 144 150 158 150 170" fill="none" stroke="#b5dcb0" stroke-width="3.2"/>',
    '  ' + sparkle(60, 36, 4.0),
    '  ' + sparkle(178, 118, 3.8),
    '  ' + sparkle(64, 110, 3.8),
    '</g>'
  ].join('');

  /* =========================================================
     然 — 小篆「然」: 左に肉（にく）、右に犬、下に灬（火）
     ========================================================= */
  var SHIKASHI_SVG = [
    '<g stroke-linecap="round" stroke-linejoin="round">',
    '  <!-- 肉: 左の肉の塊 -->',
    '  <path d="M 34 34 C 56 26 78 34 84 54 C 90 74 80 92 74 108 C 70 126 74 144 62 152 C 48 158 34 148 34 130 C 34 106 44 86 42 66 C 40 52 34 44 34 34 Z" fill="#e88c8c" stroke="#3a332c" stroke-width="4.8"/>',
    '  <path d="M 44 50 C 56 46 68 50 72 62 M 42 90 C 54 86 64 90 68 100 M 40 126 C 50 122 60 126 64 134" fill="none" stroke="#fad0d0" stroke-width="3.8"/>',
    '  <path d="M 56 38 C 60 30 68 28 74 32" fill="none" stroke="#f8b195" stroke-width="3.6"/>',
    '  <!-- 犬: 右の犬 -->',
    '  <path d="M 112 78 C 126 64 146 64 158 76 C 168 88 170 112 166 132 C 162 150 148 158 132 156 L 132 168 L 114 168 L 118 148 C 108 140 104 128 106 116 Z" fill="#f4dec2" stroke="#3a332c" stroke-width="4.8"/>',
    '  <circle cx="118" cy="68" r="20" fill="#e8c9a0" stroke="#3a332c" stroke-width="4.8"/>',
    '  <path d="M 104 52 C 94 48 88 54 90 64 C 92 72 100 76 108 72 Z" fill="#9e6d43" stroke="#3a332c" stroke-width="4.4"/>',
    '  <path d="M 100 72 C 92 74 86 80 86 86 C 94 90 104 86 108 80 Z" fill="#f4dec2" stroke="#3a332c" stroke-width="4.2"/>',
    '  <circle cx="114" cy="64" r="3" fill="#3a332c"/>',
    '  <ellipse cx="90" cy="82" rx="4.4" ry="3.4" fill="#3a332c"/>',
    '  <path d="M 110 56 C 122 54 132 60 138 68" fill="none" stroke="#9e6d43" stroke-width="4"/>',
    '  <path d="M 168 92 C 178 74 182 60 176 48 C 170 62 164 76 164 92 Z" fill="#9e6d43" stroke="#3a332c" stroke-width="4.4"/>',
    '  <path d="M 112 154 C 108 164 108 174 112 180 L 126 180 C 124 172 124 164 126 156 M 152 154 C 154 164 154 174 152 180 L 166 180 C 168 170 168 162 166 150" fill="#f4dec2" stroke="#3a332c" stroke-width="4.4"/>',
    '  <path d="M 132 88 C 142 82 152 84 158 92 C 150 102 138 102 132 96 Z" fill="#fae39e" stroke="#3a332c" stroke-width="3.6"/>',
    '  <!-- 灬: 下の火 -->',
    '  <path d="M 44 184 C 32 172 32 156 40 144 C 46 158 54 162 54 170 C 56 178 50 184 44 184 Z" fill="#e36846" stroke="#3a332c" stroke-width="4.4"/>',
    '  <path d="M 82 186 C 70 172 70 154 78 140 C 84 156 94 160 94 170 C 96 180 90 186 82 186 Z" fill="#e36846" stroke="#3a332c" stroke-width="4.4"/>',
    '  <path d="M 120 186 C 108 172 108 154 116 140 C 122 156 132 160 132 170 C 134 180 128 186 120 186 Z" fill="#e36846" stroke="#3a332c" stroke-width="4.4"/>',
    '  <path d="M 156 184 C 144 172 144 156 152 144 C 158 158 166 162 166 172 C 168 180 162 184 156 184 Z" fill="#e36846" stroke="#3a332c" stroke-width="4.4"/>',
    '  <path d="M 42 176 C 38 168 38 158 42 150 M 80 178 C 76 168 76 158 80 150 M 118 178 C 114 168 114 158 118 150 M 154 176 C 150 168 150 158 154 150" fill="none" stroke="#fae39e" stroke-width="3.2"/>',
    '  ' + sparkle(24, 72, 4.0),
    '  ' + sparkle(178, 130, 3.8),
    '  ' + sparkle(100, 34, 3.8),
    '</g>'
  ].join('');

  /* =========================================================
     争 — 甲骨文「争」: 斜めの棒を二つの手（爪）で取り合う
     ========================================================= */
  var ARASOU_SVG = [
    '<g stroke-linecap="round" stroke-linejoin="round">',
    '  <!-- 取り合う棒 -->',
    '  <path d="M 82 26 C 90 22 98 26 102 34 L 156 164 C 160 174 148 182 140 172 L 76 40 C 74 32 76 28 82 26 Z" fill="#9e6d43" stroke="#3a332c" stroke-width="4.8"/>',
    '  <path d="M 88 42 L 146 170" fill="none" stroke="#d4ab82" stroke-width="3.4"/>',
    '  <!-- 左上の手（爪） -->',
    '  <path d="M 22 74 C 34 60 52 54 70 58 C 82 60 90 66 94 74 C 90 82 80 86 68 86 C 52 86 36 90 26 90 Z" fill="#f4dec2" stroke="#3a332c" stroke-width="4.8"/>',
    '  <path d="M 64 50 C 74 46 86 48 94 56 C 92 64 84 66 74 62 Z" fill="#f4dec2" stroke="#3a332c" stroke-width="4.4"/>',
    '  <path d="M 58 74 C 70 70 84 70 96 74 M 56 88 C 70 86 84 86 94 90" fill="none" stroke="#3a332c" stroke-width="4"/>',
    '  <path d="M 38 82 C 46 70 54 62 62 58" fill="none" stroke="#d4ab82" stroke-width="3.2"/>',
    '  <!-- 右下の手 -->',
    '  <path d="M 184 126 C 172 112 154 106 136 110 C 124 112 116 118 112 126 C 116 134 126 138 138 138 C 154 138 170 142 180 142 Z" fill="#d4ab82" stroke="#3a332c" stroke-width="4.8"/>',
    '  <path d="M 142 102 C 132 98 120 100 112 108 C 114 116 122 118 132 114 Z" fill="#d4ab82" stroke="#3a332c" stroke-width="4.4"/>',
    '  <path d="M 148 126 C 136 122 122 122 110 126 M 150 140 C 136 138 122 138 112 142" fill="none" stroke="#3a332c" stroke-width="4"/>',
    '  <path d="M 168 134 C 160 122 152 114 144 110" fill="none" stroke="#d4ab82" stroke-width="3.2"/>',
    '  <!-- 力くらべの火花 -->',
    '  <path d="M 106 96 L 116 102 M 114 88 L 120 98 M 98 104 L 110 106" fill="none" stroke="#e8b84b" stroke-width="4"/>',
    '  <path d="M 60 124 C 70 118 84 118 94 124 C 84 132 70 132 60 124 Z" fill="#fae39e" stroke="#3a332c" stroke-width="3.6"/>',
    '  ' + sparkle(32, 38, 4.2),
    '  ' + sparkle(174, 54, 4.0),
    '  ' + sparkle(40, 146, 3.8),
    '  ' + sparkle(164, 168, 3.6),
    '</g>'
  ].join('');

  /* =========================================================
     倉 — 甲骨文「倉」: とがった屋根の高床の蔵
     ========================================================= */
  var KURA_SVG = [
    '<g stroke-linecap="round" stroke-linejoin="round">',
    '  <!-- 屋根: とがったわら屋根 -->',
    '  <path d="M 100 18 C 80 40 54 68 34 84 C 62 92 138 92 166 84 C 146 68 120 40 100 18 Z" fill="#e8b84b" stroke="#3a332c" stroke-width="5.2"/>',
    '  <path d="M 100 32 C 88 48 74 64 62 76 M 100 32 C 112 48 126 64 138 76 M 86 72 C 98 76 112 76 124 70" fill="none" stroke="#b58524" stroke-width="3.8"/>',
    '  <path d="M 38 80 C 44 74 48 68 50 60 M 162 80 C 156 74 152 68 150 60" fill="none" stroke="#9e6d43" stroke-width="4"/>',
    '  <!-- 蔵の胴: 高床の板壁 -->',
    '  <path d="M 66 86 C 86 80 114 80 134 86 L 132 164 C 114 170 86 170 68 164 Z" fill="#d4ab82" stroke="#3a332c" stroke-width="4.8"/>',
    '  <path d="M 72 104 C 86 100 114 100 128 104 M 72 124 C 86 120 114 120 128 124 M 72 144 C 86 140 114 140 128 144" fill="none" stroke="#9e6d43" stroke-width="3.8"/>',
    '  <path d="M 86 108 C 90 104 110 104 114 108 L 114 154 C 110 160 90 160 86 154 Z" fill="#fae39e" stroke="#3a332c" stroke-width="4"/>',
    '  <path d="M 90 124 L 110 124 M 90 138 L 110 138" fill="none" stroke="#b58524" stroke-width="3.4"/>',
    '  <!-- 高床の台 -->',
    '  <path d="M 54 162 C 78 154 122 154 146 162 C 150 172 138 180 122 180 L 78 180 C 62 180 50 172 54 162 Z" fill="#9e6d43" stroke="#3a332c" stroke-width="4.8"/>',
    '  <path d="M 68 166 C 86 162 114 162 132 166" fill="none" stroke="#d4ab82" stroke-width="3.6"/>',
    '  <!-- こぼれた穀物 -->',
    '  <ellipse cx="44" cy="168" rx="8" ry="5" transform="rotate(-20 44 168)" fill="#e8b84b" stroke="#3a332c" stroke-width="3.4"/>',
    '  <ellipse cx="158" cy="170" rx="8" ry="5" transform="rotate(20 158 170)" fill="#e8b84b" stroke="#3a332c" stroke-width="3.4"/>',
    '  <path d="M 44 160 C 40 154 40 148 44 142 M 156 162 C 160 156 160 150 156 144" fill="none" stroke="#68a365" stroke-width="3.8"/>',
    '  ' + sparkle(26, 58, 4.2),
    '  ' + sparkle(174, 54, 4.0),
    '  ' + sparkle(128, 36, 3.6),
    '</g>'
  ].join('');

  /* =========================================================
     巣 — 小篆「巣」: 木の上の巣に三羽のひな、下に木の根
     ========================================================= */
  var SU_SVG = [
    '<g stroke-linecap="round" stroke-linejoin="round">',
    '  <!-- 三羽のひな -->',
    '  <path d="M 66 84 C 64 68 70 58 80 58 C 90 58 96 68 94 84 Z" fill="#fae39e" stroke="#3a332c" stroke-width="4.4"/>',
    '  <path d="M 68 60 C 62 50 62 42 68 36 C 74 42 76 50 74 58 Z" fill="#e8b84b" stroke="#3a332c" stroke-width="4"/>',
    '  <path d="M 92 60 C 98 50 98 42 92 36 C 86 42 84 50 86 58 Z" fill="#e8b84b" stroke="#3a332c" stroke-width="4"/>',
    '  <circle cx="76" cy="72" r="2.6" fill="#3a332c"/>',
    '  <circle cx="86" cy="72" r="2.6" fill="#3a332c"/>',
    '  <path d="M 98 78 C 96 62 102 52 112 52 C 122 52 128 62 126 78 Z" fill="#fae39e" stroke="#3a332c" stroke-width="4.4"/>',
    '  <circle cx="108" cy="66" r="2.6" fill="#3a332c"/>',
    '  <circle cx="118" cy="66" r="2.6" fill="#3a332c"/>',
    '  <path d="M 104 52 C 102 42 106 34 112 30 C 116 36 116 44 112 50 Z" fill="#e8b84b" stroke="#3a332c" stroke-width="4"/>',
    '  <path d="M 130 84 C 128 68 134 58 144 58 C 154 58 160 68 158 84 Z" fill="#fae39e" stroke="#3a332c" stroke-width="4.4"/>',
    '  <path d="M 132 60 C 126 50 126 42 132 36 C 138 42 140 50 138 58 Z" fill="#e8b84b" stroke="#3a332c" stroke-width="4"/>',
    '  <path d="M 156 60 C 162 50 162 42 156 36 C 150 42 148 50 150 58 Z" fill="#e8b84b" stroke="#3a332c" stroke-width="4"/>',
    '  <circle cx="140" cy="72" r="2.6" fill="#3a332c"/>',
    '  <circle cx="150" cy="72" r="2.6" fill="#3a332c"/>',
    '  <!-- 巣: 編み籠の巣 -->',
    '  <path d="M 40 98 C 58 84 142 84 160 98 C 142 112 58 112 40 98 Z" fill="#b58524" stroke="#3a332c" stroke-width="4.8"/>',
    '  <path d="M 44 102 C 52 122 74 134 100 134 C 126 134 148 122 156 102 C 132 114 68 114 44 102 Z" fill="#9e6d43" stroke="#3a332c" stroke-width="4.8"/>',
    '  <path d="M 58 106 C 70 112 86 116 100 116 C 120 116 140 110 150 104 M 68 120 C 80 126 90 128 100 128 C 114 128 130 124 142 118" fill="none" stroke="#6b4527" stroke-width="3.6"/>',
    '  <!-- 木: 幹と三本の根 -->',
    '  <path d="M 88 132 C 88 146 86 158 82 168 C 72 174 60 176 48 174 C 46 182 58 188 72 186 C 84 184 92 178 96 170 L 104 170 C 108 178 116 184 128 186 C 142 188 154 182 152 174 C 140 176 128 174 118 168 C 114 158 112 146 112 132 Z" fill="#9e6d43" stroke="#3a332c" stroke-width="4.8"/>',
    '  <path d="M 100 136 L 100 172 M 94 152 C 84 160 72 164 60 166 M 106 152 C 116 160 128 164 140 166" fill="none" stroke="#6b4527" stroke-width="3.8"/>',
    '  <path d="M 64 154 C 52 148 42 148 34 154 C 42 162 56 164 66 160 Z" fill="#68a365" stroke="#3a332c" stroke-width="4"/>',
    '  <path d="M 136 154 C 148 148 158 148 166 154 C 158 162 144 164 134 160 Z" fill="#68a365" stroke="#3a332c" stroke-width="4"/>',
    '  ' + sparkle(28, 80, 4.0),
    '  ' + sparkle(172, 86, 4.0),
    '  ' + sparkle(100, 20, 3.4),
    '</g>'
  ].join('');

  /* =========================================================
     束 — 甲骨文「束」: 木を縦にたばね、二本の縄でしばった形
     ========================================================= */
  var TABANERU_SVG = [
    '<g stroke-linecap="round" stroke-linejoin="round">',
    '  <!-- たばねた木の棒 -->',
    '  <path d="M 94 14 L 106 14 L 106 186 L 94 186 Z" fill="#9e6d43" stroke="#3a332c" stroke-width="4.6"/>',
    '  <path d="M 78 30 C 70 62 66 94 68 122 C 70 148 80 168 94 180 L 96 146 C 86 132 82 112 84 90 C 86 68 90 48 94 32 Z" fill="#b58524" stroke="#3a332c" stroke-width="4.8"/>',
    '  <path d="M 122 30 C 130 62 134 94 132 122 C 130 148 120 168 106 180 L 104 146 C 114 132 118 112 116 90 C 114 68 110 48 106 32 Z" fill="#b58524" stroke="#3a332c" stroke-width="4.8"/>',
    '  <path d="M 88 40 C 84 66 82 92 84 116 M 112 40 C 116 66 118 92 116 116" fill="none" stroke="#fae39e" stroke-width="3.4"/>',
    '  <path d="M 76 30 C 86 22 100 20 112 26 M 88 178 C 98 184 110 182 120 176" fill="none" stroke="#6b4527" stroke-width="3.8"/>',
    '  <!-- 上の縄 -->',
    '  <path d="M 42 54 C 64 48 134 48 158 54 C 164 60 164 70 158 76 C 134 70 64 70 42 76 C 34 70 34 60 42 54 Z" fill="#e88c8c" stroke="#3a332c" stroke-width="4.8"/>',
    '  <path d="M 50 62 C 74 58 126 58 150 62" fill="none" stroke="#fad0d0" stroke-width="3.4"/>',
    '  <circle cx="100" cy="64" r="10" fill="#c45c5c" stroke="#3a332c" stroke-width="4"/>',
    '  <path d="M 96 58 C 102 62 104 68 100 72" fill="none" stroke="#fad0d0" stroke-width="3"/>',
    '  <!-- 下の縄 -->',
    '  <path d="M 42 132 C 64 126 134 126 158 132 C 164 138 164 148 158 154 C 134 148 64 148 42 154 C 34 148 34 138 42 132 Z" fill="#e88c8c" stroke="#3a332c" stroke-width="4.8"/>',
    '  <path d="M 50 140 C 74 136 126 136 150 140" fill="none" stroke="#fad0d0" stroke-width="3.4"/>',
    '  <circle cx="100" cy="142" r="10" fill="#c45c5c" stroke="#3a332c" stroke-width="4"/>',
    '  <path d="M 96 136 C 102 140 104 146 100 150" fill="none" stroke="#fad0d0" stroke-width="3"/>',
    '  <!-- はみ出した縄の端 -->',
    '  <path d="M 38 60 C 28 66 22 74 20 84 M 162 60 C 172 66 178 74 180 84 M 38 146 C 28 152 22 160 20 170 M 162 146 C 172 152 178 160 180 170" fill="none" stroke="#c45c5c" stroke-width="4.2"/>',
    '  ' + sparkle(30, 36, 4.0),
    '  ' + sparkle(170, 36, 4.0),
    '  ' + sparkle(30, 110, 3.6),
    '  ' + sparkle(170, 110, 3.6),
    '</g>'
  ].join('');

  /* =========================================================
     側 — 小篆「側」: 左に亻（人）、中に貝、右に刂（刀）
     ========================================================= */
  var SOBA_SVG = [
    '<g stroke-linecap="round" stroke-linejoin="round">',
    '  <!-- 亻: 左に立つ人 -->',
    '  <circle cx="34" cy="44" r="14" fill="#f4dec2" stroke="#3a332c" stroke-width="4.6"/>',
    '  <path d="M 40 58 C 48 76 46 104 40 132 C 36 150 30 164 26 176 L 44 182 C 48 162 54 142 58 122 C 62 102 60 78 54 60 Z" fill="#9fc3e0" stroke="#3a332c" stroke-width="4.8"/>',
    '  <path d="M 42 84 C 46 104 44 128 38 148" fill="none" stroke="#4d7ea8" stroke-width="3.6"/>',
    '  <path d="M 30 62 C 36 68 40 76 42 84" fill="none" stroke="#3a332c" stroke-width="4"/>',
    '  <!-- 貝: 中央の貝殻 -->',
    '  <path d="M 96 20 C 112 34 126 56 130 84 C 134 114 124 140 108 152 L 108 176 L 90 176 L 90 154 C 74 146 62 124 64 96 C 66 66 78 40 96 20 Z" fill="#fae39e" stroke="#3a332c" stroke-width="5"/>',
    '  <path d="M 96 38 C 84 58 78 80 78 104 C 78 124 84 138 96 146 C 108 138 116 124 116 104 C 116 80 110 58 96 38 Z" fill="#fdfaf3"/>',
    '  <path d="M 82 76 C 92 80 102 80 112 76 M 76 100 C 88 106 106 106 118 100 M 80 126 C 90 132 104 132 114 126" fill="none" stroke="#b58524" stroke-width="3.8"/>',
    '  <path d="M 96 44 L 96 146" fill="none" stroke="#b58524" stroke-width="3.6"/>',
    '  <path d="M 74 160 C 68 168 64 176 66 182 L 86 182 C 84 174 84 166 86 158 Z" fill="#e8b84b" stroke="#3a332c" stroke-width="4.4"/>',
    '  <path d="M 118 158 C 120 166 120 174 118 182 L 138 182 C 140 176 136 168 130 160 Z" fill="#e8b84b" stroke="#3a332c" stroke-width="4.4"/>',
    '  <!-- 刂: 右の刀 -->',
    '  <path d="M 150 40 C 166 36 178 46 178 60 L 174 170 C 172 180 158 184 150 174 Z" fill="#cbd4db" stroke="#3a332c" stroke-width="4.8"/>',
    '  <path d="M 160 54 L 164 162" fill="none" stroke="#fdfaf3" stroke-width="3.8"/>',
    '  <path d="M 146 18 C 158 16 168 20 174 28 L 174 42 C 164 38 154 38 144 42 Z" fill="#9e6d43" stroke="#3a332c" stroke-width="4.4"/>',
    '  <path d="M 140 170 C 144 176 150 180 158 180" fill="none" stroke="#3a332c" stroke-width="4"/>',
    '  ' + sparkle(22, 100, 4.0),
    '  ' + sparkle(178, 116, 3.8),
    '  ' + sparkle(130, 28, 3.6),
    '</g>'
  ].join('');

  /* =========================================================
     続 — 甲骨文「續」: 上に糸の結び、中に帯と網目、下に貝のV形
     ========================================================= */
  var TSUZUKU_SVG = [
    '<g stroke-linecap="round" stroke-linejoin="round">',
    '  <!-- 糸: 上の結び目 -->',
    '  <path d="M 100 52 C 90 40 74 34 70 22 C 80 16 96 22 100 38 C 106 22 122 16 132 22 C 128 34 110 40 100 52 Z" fill="#fad0d0" stroke="#3a332c" stroke-width="4.8"/>',
    '  <path d="M 100 44 L 100 66" fill="none" stroke="#3a332c" stroke-width="4.6"/>',
    '  <path d="M 82 56 C 74 64 66 72 62 82 M 118 56 C 126 64 134 72 138 82" fill="none" stroke="#e88c8c" stroke-width="4.4"/>',
    '  <circle cx="100" cy="58" r="9" fill="#e88c8c" stroke="#3a332c" stroke-width="4"/>',
    '  <!-- 売: 中ほどの帯 -->',
    '  <path d="M 56 80 C 78 74 122 74 144 80 L 144 104 C 122 98 78 98 56 104 Z" fill="#e8b84b" stroke="#3a332c" stroke-width="4.8"/>',
    '  <circle cx="80" cy="90" r="5.4" fill="#fdfaf3" stroke="#3a332c" stroke-width="3.2"/>',
    '  <circle cx="120" cy="90" r="5.4" fill="#fdfaf3" stroke="#3a332c" stroke-width="3.2"/>',
    '  <!-- 売: 網目の袋 -->',
    '  <path d="M 68 102 C 88 96 112 96 132 102 C 134 122 126 138 112 146 L 88 146 C 74 138 66 122 68 102 Z" fill="#fae39e" stroke="#3a332c" stroke-width="4.8"/>',
    '  <path d="M 78 112 C 90 108 110 108 122 112 M 92 102 L 92 142 M 108 102 L 108 142 M 84 126 C 94 130 106 130 116 126" fill="none" stroke="#b58524" stroke-width="3.6"/>',
    '  <!-- 下のV形（貝の脚） -->',
    '  <path d="M 64 142 C 78 148 92 158 100 176 C 108 158 122 148 136 142 C 134 166 120 186 100 186 C 80 186 66 166 64 142 Z" fill="#e88c8c" stroke="#3a332c" stroke-width="4.8"/>',
    '  <path d="M 76 152 C 86 160 94 168 100 180 C 106 168 114 160 124 152" fill="none" stroke="#fad0d0" stroke-width="3.8"/>',
    '  <path d="M 100 156 L 100 178" fill="none" stroke="#3a332c" stroke-width="4"/>',
    '  ' + sparkle(36, 62, 4.0),
    '  ' + sparkle(166, 60, 4.0),
    '  ' + sparkle(30, 130, 3.8),
    '  ' + sparkle(170, 132, 3.8),
    '</g>'
  ].join('');

  window.APP17_V2_ITEMS.push(
    /* 照（形声: 灬＋昭） */
    {
      char: '照',
      mode: 'phono',
      components: [
        { glyph: '灬', label: 'れんが（灬）' },
        { glyph: '昭', label: 'ショウ（音）' }
      ],
      illustrationSvg: TERU_SVG
    },
    /* 城（形声: 土＋成） */
    {
      char: '城',
      mode: 'phono',
      components: [
        { glyph: '土', label: 'つちへん（土）' },
        { glyph: '成', label: 'ジョウ（音）' }
      ],
      illustrationSvg: SHIRO_SVG
    },
    /* 縄（形声: 糸＋黽） */
    {
      char: '縄',
      mode: 'phono',
      components: [
        { glyph: '糸', label: 'いとへん（糸）' },
        { glyph: '黽', label: 'ジョウ（音）' }
      ],
      illustrationSvg: NAWA_SVG
    },
    /* 臣（象形） */
    {
      char: '臣',
      mode: 'pictograph',
      illustrationSvg: '<g data-origin-fit="1" transform="translate(20.347 19.1964) scale(0.78 0.8791)">' + OMI_SVG + '</g>'},
    /* 信（会意: 亻＋言・部品合成） */
    {
      char: '信',
      mode: 'ideograph',
      components: [
        { glyph: '亻', label: 'にんべん（亻）' },
        { glyph: '言', label: 'ことば（言）' }
      ],
      illustrationParts: MAKOTO_PARTS
    },
    /* 井（象形） */
    {
      char: '井',
      mode: 'pictograph',
      illustrationSvg: IDO_SVG
    },
    /* 成（形声: 戈＋丁） */
    {
      char: '成',
      mode: 'phono',
      components: [
        { glyph: '戈', label: 'ほこ（戈）' },
        { glyph: '丁', label: 'セイ（音）' }
      ],
      illustrationSvg: NARU_SVG
    },
    /* 省（形声: 目＋少） */
    {
      char: '省',
      mode: 'phono',
      components: [
        { glyph: '目', label: 'め（目）' },
        { glyph: '少', label: 'セイ（音）' }
      ],
      illustrationSvg: '<g data-origin-fit="1" transform="translate(2.1098 -12.4381) scale(0.9686 1.143)">' + KAERIMIRU_SVG + '</g>'},
    /* 清（形声: 氵＋青・部品合成） */
    {
      char: '清',
      mode: 'phono',
      components: [
        { glyph: '氵', label: 'さんずい（氵）' },
        { glyph: '青', label: 'セイ（音）' }
      ],
      illustrationParts: KIYOI_PARTS
    },
    /* 静（形声: 争＋青） */
    {
      char: '静',
      mode: 'phono',
      components: [
        { glyph: '争', label: 'あらそう（争）' },
        { glyph: '青', label: 'セイ（音）' }
      ],
      illustrationSvg: SHIZUKA_SVG
    },
    /* 席（会意: 广＋巾） */
    {
      char: '席',
      mode: 'ideograph',
      components: [
        { glyph: '广', label: 'やね（广）' },
        { glyph: '巾', label: 'むしろ（巾）' }
      ],
      illustrationSvg: SEKI_SVG
    },
    /* 積（形声: 禾＋責） */
    {
      char: '積',
      mode: 'phono',
      components: [
        { glyph: '禾', label: 'いねへん（禾）' },
        { glyph: '責', label: 'セキ（音）' }
      ],
      illustrationSvg: TSUMU_SVG
    },
    /* 折（会意: 扌＋斤） */
    {
      char: '折',
      mode: 'ideograph',
      components: [
        { glyph: '扌', label: 'てへん（扌）' },
        { glyph: '斤', label: 'おの（斤）' }
      ],
      illustrationSvg: ORU_SVG
    },
    /* 節（形声: 竹＋即） */
    {
      char: '節',
      mode: 'phono',
      components: [
        { glyph: '竹', label: 'たけかんむり（竹）' },
        { glyph: '即', label: 'セツ（音）' }
      ],
      illustrationSvg: FUSHI_SVG
    },
    /* 説（形声: 言＋兌） */
    {
      char: '説',
      mode: 'phono',
      components: [
        { glyph: '言', label: 'ことば（言）' },
        { glyph: '兌', label: 'セツ（音）' }
      ],
      illustrationSvg: TOKU_SVG
    },
    /* 浅（形声: 氵＋戔） */
    {
      char: '浅',
      mode: 'phono',
      components: [
        { glyph: '氵', label: 'さんずい（氵）' },
        { glyph: '戔', label: 'セン（音）' }
      ],
      illustrationSvg: ASAI_SVG
    },
    /* 戦（形声: 戈＋単） */
    {
      char: '戦',
      mode: 'phono',
      components: [
        { glyph: '戈', label: 'ほこ（戈）' },
        { glyph: '単', label: 'セン（音）' }
      ],
      illustrationSvg: '<g data-origin-fit="1" transform="translate(14.9856 -5.7523) scale(0.8174 0.9646)">' + TATAKAU_SVG + '</g>'},
    /* 選（形声: 辶＋巽） */
    {
      char: '選',
      mode: 'phono',
      components: [
        { glyph: '辶', label: 'しんにょう（辶）' },
        { glyph: '巽', label: 'セン（音）' }
      ],
      illustrationSvg: ERABU_SVG
    },
    /* 然（形声: 灬＋肰） */
    {
      char: '然',
      mode: 'phono',
      components: [
        { glyph: '灬', label: 'れんが（灬）' },
        { glyph: '肰', label: 'ゼン（音）' }
      ],
      illustrationSvg: SHIKASHI_SVG
    },
    /* 争（会意: 爪＋又） */
    {
      char: '争',
      mode: 'ideograph',
      components: [
        { glyph: '爪', label: '手（爪）' },
        { glyph: '又', label: '手（又）' }
      ],
      illustrationSvg: '<g data-origin-fit="1" transform="translate(24.185 21.6885) scale(0.78 0.784)">' + ARASOU_SVG + '</g>'},
    /* 倉（象形） */
    {
      char: '倉',
      mode: 'pictograph',
      illustrationSvg: '<g data-origin-fit="1" transform="translate(21.0414 7.7367) scale(0.7902 0.9324)">' + KURA_SVG + '</g>'},
    /* 巣（象形） */
    {
      char: '巣',
      mode: 'pictograph',
      illustrationSvg: '<g data-origin-fit="1" transform="translate(18.6489 2.9186) scale(0.8103 0.9561)">' + SU_SVG + '</g>'},
    /* 束（象形） */
    {
      char: '束',
      mode: 'pictograph',
      illustrationSvg: '<g data-origin-fit="1" transform="translate(20.1181 5.7244) scale(0.7994 0.9433)">' + TABANERU_SVG + '</g>'},
    /* 側（形声: 亻＋則） */
    {
      char: '側',
      mode: 'phono',
      components: [
        { glyph: '亻', label: 'にんべん（亻）' },
        { glyph: '則', label: 'ソク（音）' }
      ],
      illustrationSvg: SOBA_SVG
    },
    /* 続（形声: 糸＋売） */
    {
      char: '続',
      mode: 'phono',
      components: [
        { glyph: '糸', label: 'いとへん（糸）' },
        { glyph: '売', label: 'ゾク（音）' }
      ],
      illustrationSvg: '<g data-origin-fit="1" transform="translate(11.9319 -0.0512) scale(0.8149 0.9616)">' + TSUZUKU_SVG + '</g>'}
  );

})();
