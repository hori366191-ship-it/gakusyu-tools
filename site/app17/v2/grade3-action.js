/* app17 v2 小3 はたらき・しわざ・あつかう（バッチ 3-7: 25字）
 * 形声: 決・始・持・拾・終・勝・整・打・注・定・投・物・油
 * 会意: 開・事・取・受・商・対・着・農・反・表・品
 * 象形: 業
 *   （始＝女+台、持＝扌+寺、表＝一+十+毛 は共通パーツ合成（古文字 composite box に一致）。
 *     他は古代 composite の box 位置に合わせた専用1枚絵）
 * 各字の最古古文字（甲骨文・金文・小篆・部品古文字）の姿勢・重心・シルエットに
 * 一致させた図鑑トーンSVG。統一パレット（和紙 / 水 / 葉 / 木・土 / 太陽 / 金 / 肌 / 岩 / 藍 / 桃）＋墨線 #3a332c。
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
     開 — 小篆「開」: 両開きの門（門）とかんぬきを外す形（开）
     ========================================================= */
  var KAI_SVG = [
    '<g stroke-linecap="round" stroke-linejoin="round">',
    '  <!-- 左の門（扉） -->',
    '  <path d="M 32 182 L 32 44 C 32 28 42 18 58 18 L 80 18 C 84 22 86 32 86 44 L 86 182 L 70 182 L 70 54 L 50 54 L 50 182 Z" fill="#9e6d43" stroke="#3a332c" stroke-width="5"/>',
    '  <!-- 左の窓（格子） -->',
    '  <path d="M 44 34 L 76 34 L 76 78 L 44 78 Z" fill="#bce2f2" stroke="#3a332c" stroke-width="4.2"/>',
    '  <path d="M 60 34 L 60 78 M 44 56 L 76 56" fill="none" stroke="#6b4527" stroke-width="4"/>',
    '  <!-- 左の板目 -->',
    '  <path d="M 42 104 L 78 104 M 42 132 L 78 132 M 42 160 L 78 160" fill="none" stroke="#6b4527" stroke-width="3.6"/>',
    '  <!-- 右の門（扉・左右対称） -->',
    '  <path d="M 168 182 L 168 44 C 168 28 158 18 142 18 L 120 18 C 116 22 114 32 114 44 L 114 182 L 130 182 L 130 54 L 150 54 L 150 182 Z" fill="#9e6d43" stroke="#3a332c" stroke-width="5"/>',
    '  <path d="M 156 34 L 124 34 L 124 78 L 156 78 Z" fill="#bce2f2" stroke="#3a332c" stroke-width="4.2"/>',
    '  <path d="M 140 34 L 140 78 M 124 56 L 156 56" fill="none" stroke="#6b4527" stroke-width="4"/>',
    '  <path d="M 122 104 L 158 104 M 122 132 L 158 132 M 122 160 L 158 160" fill="none" stroke="#6b4527" stroke-width="3.6"/>',
    '  <!-- 開いた向こう側の空（扉のあいだ） -->',
    '  <path d="M 86 34 L 114 34 L 114 182 L 86 182 Z" fill="#eef0ec" stroke="#3a332c" stroke-width="4.4"/>',
    '  <path d="M 96 44 L 96 168 M 104 44 L 104 168" fill="none" stroke="#9fc3e0" stroke-width="4"/>',
    '  <!-- かんぬき（掛け金）を外した金具 -->',
    '  <path d="M 78 78 L 92 78 L 92 112 L 78 112 Z" fill="#e8b84b" stroke="#3a332c" stroke-width="4.4"/>',
    '  <path d="M 108 78 L 122 78 L 122 112 L 108 112 Z" fill="#e8b84b" stroke="#3a332c" stroke-width="4.4"/>',
    '  <!-- 外して置いたかんぬきの棒 -->',
    '  <path d="M 66 156 L 134 150 L 134 166 L 66 172 Z" fill="#e8b84b" stroke="#3a332c" stroke-width="4.8"/>',
    '  <path d="M 78 160 L 122 156" fill="none" stroke="#fae39e" stroke-width="4"/>',
    '  <circle cx="128" cy="158" r="9" fill="none" stroke="#3a332c" stroke-width="4.4"/>',
    '  <!-- 開いた勢いの線 -->',
    '  <path d="M 100 128 C 96 120 94 114 94 108 M 100 124 C 106 118 108 112 108 106" fill="none" stroke="#e8b84b" stroke-width="4.2"/>',
    '  ' + sparkle(26, 30, 4.4),
    '  ' + sparkle(172, 32, 4.2),
    '</g>'
  ].join('');

  /* =========================================================
     業 — 金文「業」: 飾りを付けた楽器の台（大板）の形
     ========================================================= */
  var GYOU_SVG = [
    '<g stroke-linecap="round" stroke-linejoin="round">',
    '  <!-- 上の飾り（左：三つまたの楽器飾り） -->',
    '  <path d="M 42 16 L 56 16 L 56 66 L 42 66 Z" fill="#c08f5b" stroke="#3a332c" stroke-width="4.4"/>',
    '  <path d="M 60 12 L 74 12 L 74 66 L 60 66 Z" fill="#c08f5b" stroke="#3a332c" stroke-width="4.4"/>',
    '  <path d="M 78 16 L 92 16 L 92 66 L 78 66 Z" fill="#c08f5b" stroke="#3a332c" stroke-width="4.4"/>',
    '  <path d="M 34 58 L 98 58 L 98 72 L 34 72 Z" fill="#9e6d43" stroke="#3a332c" stroke-width="4.6"/>',
    '  <circle cx="49" cy="64" r="5" fill="#e8b84b" stroke="#3a332c" stroke-width="3.2"/>',
    '  <circle cx="67" cy="64" r="5" fill="#e8b84b" stroke="#3a332c" stroke-width="3.2"/>',
    '  <circle cx="85" cy="64" r="5" fill="#e8b84b" stroke="#3a332c" stroke-width="3.2"/>',
    '  <!-- 上の飾り（右：三つまたの楽器飾り） -->',
    '  <path d="M 108 16 L 122 16 L 122 66 L 108 66 Z" fill="#c08f5b" stroke="#3a332c" stroke-width="4.4"/>',
    '  <path d="M 126 12 L 140 12 L 140 66 L 126 66 Z" fill="#c08f5b" stroke="#3a332c" stroke-width="4.4"/>',
    '  <path d="M 144 16 L 158 16 L 158 66 L 144 66 Z" fill="#c08f5b" stroke="#3a332c" stroke-width="4.4"/>',
    '  <path d="M 102 58 L 166 58 L 166 72 L 102 72 Z" fill="#9e6d43" stroke="#3a332c" stroke-width="4.6"/>',
    '  <circle cx="115" cy="64" r="5" fill="#e8b84b" stroke="#3a332c" stroke-width="3.2"/>',
    '  <circle cx="133" cy="64" r="5" fill="#e8b84b" stroke="#3a332c" stroke-width="3.2"/>',
    '  <circle cx="151" cy="64" r="5" fill="#e8b84b" stroke="#3a332c" stroke-width="3.2"/>',
    '  <!-- 大板の横木（共鳴板） -->',
    '  <path d="M 22 78 L 178 78 L 178 98 L 22 98 Z" fill="#9e6d43" stroke="#3a332c" stroke-width="5"/>',
    '  <path d="M 38 86 L 162 86" fill="none" stroke="#d4ab82" stroke-width="4"/>',
    '  <!-- 下の彫り飾り（左） -->',
    '  <path d="M 34 106 L 84 106 L 68 126 L 88 144 L 64 164 L 44 164 L 66 144 L 46 126 Z" fill="#c08f5b" stroke="#3a332c" stroke-width="4.4"/>',
    '  <!-- 下の彫り飾り（右） -->',
    '  <path d="M 166 106 L 116 106 L 132 126 L 112 144 L 136 164 L 156 164 L 134 144 L 154 126 Z" fill="#c08f5b" stroke="#3a332c" stroke-width="4.4"/>',
    '  <!-- 左右の房飾り -->',
    '  <path d="M 30 98 C 20 108 18 122 24 134 C 30 124 34 112 36 100 Z" fill="#e36846" stroke="#3a332c" stroke-width="4.2"/>',
    '  <path d="M 170 98 C 180 108 182 122 176 134 C 170 124 166 112 164 100 Z" fill="#e36846" stroke="#3a332c" stroke-width="4.2"/>',
    '  <!-- 中央の台座（U字の受け） -->',
    '  <path d="M 84 152 L 84 170 C 84 182 92 188 100 188 C 108 188 116 182 116 170 L 116 152" fill="none" stroke="#3a332c" stroke-width="16"/>',
    '  <path d="M 84 152 L 84 170 C 84 182 92 188 100 188 C 108 188 116 182 116 170 L 116 152" fill="none" stroke="#e8b84b" stroke-width="9"/>',
    '  <!-- 台座の横桟 -->',
    '  <path d="M 70 174 L 130 174" fill="none" stroke="#3a332c" stroke-width="11"/>',
    '  <path d="M 70 174 L 130 174" fill="none" stroke="#9e6d43" stroke-width="5.5"/>',
    '  ' + sparkle(24, 34, 4.2),
    '  ' + sparkle(176, 32, 4.4),
    '</g>'
  ].join('');

  /* =========================================================
     決 — 小篆「決」: 水（氵）が割れた岩のあいだから流れ出る
     ========================================================= */
  var KETSU_SVG = [
    '<g stroke-linecap="round" stroke-linejoin="round">',
    '  <!-- 左上に落ちる水のしずく（氵） -->',
    '  <path d="M 38 16 C 56 38 64 54 64 68 C 64 84 52 94 38 94 C 24 94 12 84 12 68 C 12 54 22 38 38 16 Z" fill="#5fa8cc" stroke="#3a332c" stroke-width="4.8"/>',
    '  <path d="M 26 60 C 26 50 31 42 38 34" fill="none" stroke="#ffffff" stroke-width="5"/>',
    '  <!-- 中のしずく -->',
    '  <path d="M 30 104 C 44 122 52 134 52 146 C 52 160 42 170 30 170 C 18 170 8 160 8 146 C 8 134 18 122 30 104 Z" fill="#5fa8cc" stroke="#3a332c" stroke-width="4.6"/>',
    '  <path d="M 18 140 C 18 132 22 126 28 120" fill="none" stroke="#ffffff" stroke-width="4.4"/>',
    '  <!-- 右の小さなしずく -->',
    '  <path d="M 70 130 C 80 142 86 150 86 158 C 86 168 78 174 70 174 C 62 174 54 168 54 158 C 54 150 60 142 70 130 Z" fill="#bce2f2" stroke="#3a332c" stroke-width="4.2"/>',
    '  <!-- 割れ目のあいだを噴き出す水 -->',
    '  <path d="M 130 18 L 128 56 L 138 96 L 124 132 L 132 162 L 126 186 L 140 186 L 146 162 L 138 132 L 152 96 L 142 56 L 144 18 Z" fill="#5fa8cc" stroke="#3a332c" stroke-width="4.4"/>',
    '  <!-- 岩の堰（左半分） -->',
    '  <path d="M 102 186 L 98 70 C 97 44 112 22 130 18 L 128 56 L 138 96 L 124 132 L 132 162 L 126 186 Z" fill="#8e9aa3" stroke="#3a332c" stroke-width="5"/>',
    '  <path d="M 108 62 C 108 46 116 34 126 28 M 112 116 L 132 120" fill="none" stroke="#cbd4db" stroke-width="3.8"/>',
    '  <!-- 岩の堰（右半分） -->',
    '  <path d="M 140 186 L 146 162 L 138 132 L 152 96 L 142 56 L 144 18 C 164 22 180 44 178 70 L 176 186 Z" fill="#8e9aa3" stroke="#3a332c" stroke-width="5"/>',
    '  <path d="M 168 60 C 168 46 162 34 152 28 M 162 118 L 170 124" fill="none" stroke="#cbd4db" stroke-width="3.8"/>',
    '  <!-- 岩の底の水しぶき -->',
    '  <circle cx="118" cy="176" r="6" fill="#fdfaf3" stroke="#3a332c" stroke-width="3.6"/>',
    '  <circle cx="156" cy="170" r="5" fill="#fdfaf3" stroke="#3a332c" stroke-width="3.4"/>',
    '  <path d="M 146 186 C 152 176 164 174 170 180 C 164 184 156 188 146 186 Z" fill="#bce2f2" stroke="#3a332c" stroke-width="3.6"/>',
    '  ' + sparkle(92, 28, 4.2),
    '  ' + sparkle(172, 92, 4.4),
    '</g>'
  ].join('');

  /* =========================================================
     事 — 甲骨文「事」: 手に職務のしるしの旗を持つ役人の姿
     ========================================================= */
  var JI_SVG = [
    '<g stroke-linecap="round" stroke-linejoin="round">',
    '  <!-- 旗竿（上から右下へ） -->',
    '  <path d="M 116 18 C 122 70 134 130 148 186" fill="none" stroke="#3a332c" stroke-width="14"/>',
    '  <path d="M 116 18 C 122 70 134 130 148 186" fill="none" stroke="#9e6d43" stroke-width="8"/>',
    '  <!-- 職務のしるしの旗 -->',
    '  <path d="M 118 22 C 140 26 160 34 176 44 C 160 52 142 58 122 58 Z" fill="#e36846" stroke="#3a332c" stroke-width="4.6"/>',
    '  <path d="M 132 34 C 144 36 154 40 164 44" fill="none" stroke="#f8b195" stroke-width="3.6"/>',
    '  <!-- 旗の先の房 -->',
    '  <path d="M 176 44 C 180 48 184 54 186 62 C 180 60 176 58 174 60 Z" fill="#e8b84b" stroke="#3a332c" stroke-width="4"/>',
    '  <!-- しごとの札（口の印） -->',
    '  <path d="M 98 118 L 130 118 L 130 148 L 98 148 Z" fill="#e8b84b" stroke="#3a332c" stroke-width="4.4"/>',
    '  <path d="M 106 126 L 122 126 L 122 140 L 106 140 Z" fill="#fff6e8" stroke="#3a332c" stroke-width="3.4"/>',
    '  <!-- 袖（青） -->',
    '  <path d="M 26 78 C 42 68 62 68 78 76 L 82 114 C 66 122 44 122 30 112 Z" fill="#4d7ea8" stroke="#3a332c" stroke-width="4.8"/>',
    '  <path d="M 40 84 C 50 80 62 80 72 84" fill="none" stroke="#9fc3e0" stroke-width="4"/>',
    '  <!-- 竿をにぎる手 -->',
    '  <path d="M 74 66 C 94 58 120 62 130 78 C 138 92 134 112 118 120 C 100 128 80 122 72 108 Z" fill="#f4dec2" stroke="#3a332c" stroke-width="4.8"/>',
    '  <path d="M 90 74 C 106 76 118 86 122 100 M 84 88 C 100 90 112 100 116 112 M 80 102 C 94 104 106 112 110 122" fill="none" stroke="#3a332c" stroke-width="3.8"/>',
    '  <path d="M 102 66 C 112 56 126 58 130 68 C 132 78 122 84 112 82 Z" fill="#f4dec2" stroke="#3a332c" stroke-width="4.4"/>',
    '  <!-- 足もとの土 -->',
    '  <path d="M 128 182 C 144 176 166 178 178 184 C 164 190 142 190 128 182 Z" fill="#d4ab82" stroke="#3a332c" stroke-width="4.2"/>',
    '  ' + sparkle(34, 48, 4.2),
    '  ' + sparkle(170, 106, 4.2),
    '</g>'
  ].join('');

  /* =========================================================
     取 — 甲骨文「取」: 耳（耳）を手（又）でつかんで取る
     ========================================================= */
  var TORU_SVG = [
    '<g stroke-linecap="round" stroke-linejoin="round">',
    '  <!-- 甲骨文「取」: 左の縦長の耳（耳）を、右の手がすぐ隣でつかむ一体化した縦構図 -->',
    '  <!-- 左の耳（外わく） -->',
    '  <path d="M 90 22 C 78 30 70 44 69.5 60 C 69.5 80 74 98 76 114 C 78 128 84 140 92 142 C 100 142 106 132 106 118 C 106 104 98 94 98 78 C 98 66 104 56 106 48 C 104 38 98 30 90 22 Z" fill="#f4dec2" stroke="#3a332c" stroke-width="4.8"/>',
    '  <!-- 耳の内がわのひだ -->',
    '  <path d="M 87 40 C 80 50 80 64 86 76 C 92 86 96 96 94 108" fill="none" stroke="#e88c8c" stroke-width="4.4"/>',
    '  <path d="M 92 52 C 98 62 96 74 90 84" fill="none" stroke="#e88c8c" stroke-width="3.6"/>',
    '  <!-- 耳の穴 -->',
    '  <path d="M 82 104 C 88 98 96 102 96 112 C 96 122 88 128 82 124 C 76 120 76 110 82 104 Z" fill="#c45c5c" stroke="#3a332c" stroke-width="4"/>',
    '  <path d="M 84 110 C 86 108 90 108 92 112" fill="none" stroke="#fad0d0" stroke-width="2.6"/>',
    '  <!-- 下から上へのびる腕（青い袖） -->',
    '  <path d="M 110 178 C 108 152 108 126 110 102 L 122 102 C 124 128 124 154 121 178 Z" fill="#4d7ea8" stroke="#3a332c" stroke-width="4.6"/>',
    '  <path d="M 110 114 C 114 116 118 116 122 114" fill="none" stroke="#e8b84b" stroke-width="4"/>',
    '  <path d="M 116 128 C 117 144 117 160 116 172" fill="none" stroke="#9fc3e0" stroke-width="3.2"/>',
    '  <!-- 手のひら -->',
    '  <path d="M 106 76 C 108 60 119 54 126 60 C 131 66 130 78 126 86 C 130 94 127 104 118 106 L 108 102 Z" fill="#f8b195" stroke="#3a332c" stroke-width="4.6"/>',
    '  <!-- 耳をにぎる指（3本） -->',
    '  <path d="M 114 63 C 106 57 98 55 93 59 C 94 65 104 69 114 71 Z" fill="#f8b195" stroke="#3a332c" stroke-width="4.2"/>',
    '  <path d="M 112 78 C 102 74 94 76 92 82 C 96 88 106 88 114 86 Z" fill="#f8b195" stroke="#3a332c" stroke-width="4.2"/>',
    '  <path d="M 114 94 C 106 92 99 96 99 102 C 105 106 113 104 120 100 Z" fill="#f8b195" stroke="#3a332c" stroke-width="4.2"/>',
    '  <path d="M 120 68 C 124 70 126 74 124 78" fill="none" stroke="#c45c5c" stroke-width="2.8"/>',
    '  <!-- つよくつかむ小さなきらめき -->',
    '  <path d="M 100 34 L 102 40 L 108 42 L 102 44 L 100 50 L 98 44 L 92 42 L 98 40 Z" fill="#fae39e" stroke="#3a332c" stroke-width="2.6"/>',
    '</g>'
  ].join('');

  /* =========================================================
     受 — 甲骨文「受」: 上の手（爪）から下の手（又）へ器を受け渡す
     ========================================================= */
  var UKERU_SVG = [
    '<g stroke-linecap="round" stroke-linejoin="round">',
    '  <!-- 上の手の袖 -->',
    '  <path d="M 18 26 C 24 12 42 8 56 14 L 72 24 L 52 44 C 38 40 26 36 18 26 Z" fill="#4d7ea8" stroke="#3a332c" stroke-width="4.8"/>',
    '  <!-- 上の手（爪・下向き） -->',
    '  <path d="M 48 18 C 68 8 94 12 106 28 C 114 40 110 54 98 60 C 82 68 62 62 48 52 Z" fill="#f4dec2" stroke="#3a332c" stroke-width="4.8"/>',
    '  <path d="M 56 50 C 54 62 60 72 70 74 C 80 76 86 68 84 58 Z" fill="#f4dec2" stroke="#3a332c" stroke-width="4.4"/>',
    '  <path d="M 72 54 C 72 66 78 76 88 78 C 98 80 104 72 102 60 Z" fill="#f4dec2" stroke="#3a332c" stroke-width="4.4"/>',
    '  <path d="M 90 54 C 92 64 98 72 108 72 C 116 72 120 64 116 54 Z" fill="#f4dec2" stroke="#3a332c" stroke-width="4.4"/>',
    '  <!-- 手渡す器（うけざら） -->',
    '  <path d="M 46 96 C 50 126 74 140 104 140 C 134 140 158 126 162 96 C 148 106 128 110 104 110 C 80 110 58 106 46 96 Z" fill="#e7c98f" stroke="#3a332c" stroke-width="4.8"/>',
    '  <ellipse cx="104" cy="94" rx="58" ry="15" fill="#fff6e8" stroke="#3a332c" stroke-width="4.8"/>',
    '  <ellipse cx="104" cy="95" rx="44" ry="9" fill="#bce2f2" stroke="#3a332c" stroke-width="3.6"/>',
    '  <path d="M 74 88 C 86 84 98 84 108 86" fill="none" stroke="#ffffff" stroke-width="3.8"/>',
    '  <path d="M 84 136 C 92 132 116 132 124 136" fill="none" stroke="#c08f5b" stroke-width="4"/>',
    '  <!-- 下の手のひら（又・上向きに受ける） -->',
    '  <path d="M 56 154 C 72 142 100 140 120 148 L 150 162 C 160 168 158 182 142 186 L 84 190 C 64 188 50 172 56 154 Z" fill="#f4dec2" stroke="#3a332c" stroke-width="4.8"/>',
    '  <path d="M 60 150 C 60 138 68 130 78 132 C 88 134 88 146 82 154 Z" fill="#f4dec2" stroke="#3a332c" stroke-width="4.4"/>',
    '  <path d="M 78 148 C 78 136 86 128 96 130 C 106 132 106 144 100 152 Z" fill="#f4dec2" stroke="#3a332c" stroke-width="4.4"/>',
    '  <path d="M 98 148 C 100 138 108 132 118 134 C 128 136 126 148 120 154 Z" fill="#f4dec2" stroke="#3a332c" stroke-width="4.4"/>',
    '  <!-- 下の袖 -->',
    '  <path d="M 146 156 C 164 158 178 168 184 184 C 172 190 158 188 146 182 L 134 176 Z" fill="#4d7ea8" stroke="#3a332c" stroke-width="4.8"/>',
    '  <!-- 受け渡す流れの弧 -->',
    '  <path d="M 168 70 C 178 84 182 100 178 116" fill="none" stroke="#e8b84b" stroke-width="4.2"/>',
    '  <path d="M 36 96 C 28 110 28 124 36 136" fill="none" stroke="#e8b84b" stroke-width="4.2"/>',
    '  ' + sparkle(160, 36, 4.4),
    '  ' + sparkle(28, 170, 4.2),
    '</g>'
  ].join('');

  /* =========================================================
     拾 — 小篆「拾」: 手（扌）で散らばった金物を拾い集め、器（合）に納める
     ========================================================= */
  var HIROU_SVG = [
    '<g stroke-linecap="round" stroke-linejoin="round">',
    '  <!-- 袖（青・左下） -->',
    '  <path d="M 14 186 L 18 152 C 20 136 32 128 48 130 L 76 136 C 88 140 92 154 88 168 L 84 186 Z" fill="#4d7ea8" stroke="#3a332c" stroke-width="4.8"/>',
    '  <path d="M 30 160 C 36 150 44 144 54 140" fill="none" stroke="#9fc3e0" stroke-width="4"/>',
    '  <!-- 左手（扌・上からのばす） -->',
    '  <path d="M 32 132 C 26 102 32 72 48 50 C 54 40 68 42 70 52 L 74 86 C 82 78 94 80 96 90 L 100 132 Z" fill="#f4dec2" stroke="#3a332c" stroke-width="4.8"/>',
    '  <path d="M 52 60 C 54 78 56 96 54 112 M 64 54 C 68 72 70 90 68 106" fill="none" stroke="#3a332c" stroke-width="3.6"/>',
    '  <path d="M 74 88 C 82 82 92 86 92 96" fill="none" stroke="#3a332c" stroke-width="3.6"/>',
    '  <!-- 拾い上げる金の玉 -->',
    '  <circle cx="104" cy="104" r="14" fill="#e8b84b" stroke="#3a332c" stroke-width="4.6"/>',
    '  <path d="M 98 104 L 110 104 M 104 98 L 104 110" fill="none" stroke="#fff6e8" stroke-width="3.6"/>',
    '  <!-- 拾う動きの弧 -->',
    '  <path d="M 84 122 C 92 128 100 128 108 124" fill="none" stroke="#f8b195" stroke-width="4"/>',
    '  <!-- 右の器「合」のふた（屋根形） -->',
    '  <path d="M 100 92 L 132 48 C 138 40 152 40 158 48 L 190 92 C 192 98 188 102 182 102 L 108 102 C 102 102 98 98 100 92 Z" fill="#f4a6b8" stroke="#3a332c" stroke-width="4.8"/>',
    '  <path d="M 122 68 L 168 68" fill="none" stroke="#fad0d0" stroke-width="4"/>',
    '  <circle cx="145" cy="42" r="9" fill="#e8b84b" stroke="#3a332c" stroke-width="4.2"/>',
    '  <!-- 右の器「合」の箱 -->',
    '  <path d="M 122 104 L 170 104 C 178 104 184 110 184 118 L 184 164 C 184 174 178 182 168 182 L 126 182 C 116 182 110 176 110 166 L 110 118 C 110 110 114 104 122 104 Z" fill="#fff6e8" stroke="#3a332c" stroke-width="4.8"/>',
    '  <!-- 箱の「口」の印 -->',
    '  <path d="M 132 124 L 162 124 L 162 152 L 132 152 Z" fill="#fae39e" stroke="#3a332c" stroke-width="4.2"/>',
    '  <path d="M 140 132 L 154 132 L 154 144 L 140 144 Z" fill="#9e6d43" stroke="#3a332c" stroke-width="3.2"/>',
    '  <!-- 拾った物が集まるきらめき -->',
    '  ' + sparkle(98, 152, 4.2),
    '  ' + sparkle(180, 120, 3.8),
    '</g>'
  ].join('');

  /* =========================================================
     終 — 甲骨文「終」: 糸の端を結んで二つの輪にした「おわり」の形
     ========================================================= */
  var OWARU_SVG = [
    '<g stroke-linecap="round" stroke-linejoin="round">',
    '  <!-- 左の糸の輪 -->',
    '  <path d="M 96 32 C 70 52 34 100 30 144 C 28 172 52 186 70 174 C 92 160 82 122 98 88 Z" fill="#e88c8c" stroke="#3a332c" stroke-width="4.8"/>',
    '  <path d="M 54 120 C 44 134 42 154 52 164 C 62 172 72 162 72 148 C 72 136 64 126 54 120 Z" fill="#fdfaf3" stroke="#3a332c" stroke-width="3.8"/>',
    '  <path d="M 42 112 C 34 128 32 146 38 160 M 52 100 C 44 112 38 124 36 136" fill="none" stroke="#c45c5c" stroke-width="3.6"/>',
    '  <!-- 右の糸の輪 -->',
    '  <path d="M 104 32 C 130 52 166 100 170 144 C 172 172 148 186 130 174 C 108 160 118 122 102 88 Z" fill="#e88c8c" stroke="#3a332c" stroke-width="4.8"/>',
    '  <path d="M 146 120 C 156 134 158 154 148 164 C 138 172 128 162 128 148 C 128 136 136 126 146 120 Z" fill="#fdfaf3" stroke="#3a332c" stroke-width="3.8"/>',
    '  <path d="M 158 112 C 166 128 168 146 162 160 M 148 100 C 156 112 162 124 164 136" fill="none" stroke="#c45c5c" stroke-width="3.6"/>',
    '  <!-- 上の結び目 -->',
    '  <circle cx="100" cy="26" r="13" fill="#f4a6b8" stroke="#3a332c" stroke-width="4.8"/>',
    '  <path d="M 90 16 C 78 10 66 12 58 20 M 110 16 C 122 10 134 12 142 20" fill="none" stroke="#3a332c" stroke-width="10"/>',
    '  <path d="M 90 16 C 78 10 66 12 58 20 M 110 16 C 122 10 134 12 142 20" fill="none" stroke="#e88c8c" stroke-width="5"/>',
    '  <path d="M 94 24 C 100 30 108 30 112 24" fill="none" stroke="#fff6e8" stroke-width="3.4"/>',
    '  <!-- ほどけ止めの金の結び -->',
    '  <circle cx="100" cy="48" r="7" fill="#e8b84b" stroke="#3a332c" stroke-width="3.8"/>',
    '  ' + sparkle(26, 72, 4.2),
    '  ' + sparkle(174, 74, 4.4),
    '</g>'
  ].join('');

  /* =========================================================
     商 — 甲骨文「商」: 祭りの台と口、品物を売り買いするにぎわい
     ========================================================= */
  var SHOU_SVG = [
    '<g stroke-linecap="round" stroke-linejoin="round">',
    '  <!-- 上の横木と飾り柱 -->',
    '  <path d="M 84 16 L 96 16 L 96 34 L 84 34 Z" fill="#e8b84b" stroke="#3a332c" stroke-width="4.2"/>',
    '  <path d="M 104 16 L 116 16 L 116 34 L 104 34 Z" fill="#e8b84b" stroke="#3a332c" stroke-width="4.2"/>',
    '  <path d="M 40 34 C 60 24 140 24 160 34 C 168 38 166 48 156 48 L 44 48 C 34 48 32 38 40 34 Z" fill="#9e6d43" stroke="#3a332c" stroke-width="5"/>',
    '  <path d="M 56 38 C 78 32 122 32 144 38" fill="none" stroke="#d4ab82" stroke-width="4"/>',
    '  <!-- 下がる紅の幕 -->',
    '  <path d="M 60 48 C 62 60 68 68 76 70 C 70 62 68 56 68 48 Z" fill="#e36846" stroke="#3a332c" stroke-width="4"/>',
    '  <path d="M 140 48 C 138 60 132 68 124 70 C 130 62 132 56 132 48 Z" fill="#e36846" stroke="#3a332c" stroke-width="4"/>',
    '  <!-- 祭りの台（売り台） -->',
    '  <path d="M 78 62 L 122 62 L 130 98 L 70 98 Z" fill="#e7c98f" stroke="#3a332c" stroke-width="4.8"/>',
    '  <!-- 台の上の口（売り声・品物の口） -->',
    '  <path d="M 88 68 L 112 68 L 112 92 L 88 92 Z" fill="#5a4636" stroke="#3a332c" stroke-width="4"/>',
    '  <path d="M 88 80 L 112 80" fill="none" stroke="#fae39e" stroke-width="3.6"/>',
    '  <!-- 左右の台の柱と棚 -->',
    '  <path d="M 52 100 L 68 100 L 62 184 L 42 184 Z" fill="#9e6d43" stroke="#3a332c" stroke-width="4.8"/>',
    '  <path d="M 132 100 L 148 100 L 158 184 L 138 184 Z" fill="#9e6d43" stroke="#3a332c" stroke-width="4.8"/>',
    '  <path d="M 46 104 L 154 104 L 154 122 L 46 122 Z" fill="#c08f5b" stroke="#3a332c" stroke-width="4.8"/>',
    '  <!-- 台を支える交差の脚 -->',
    '  <path d="M 64 132 L 138 176 M 138 132 L 64 176" fill="none" stroke="#3a332c" stroke-width="12"/>',
    '  <path d="M 64 132 L 138 176 M 138 132 L 64 176" fill="none" stroke="#9e6d43" stroke-width="6"/>',
    '  <!-- ならべた品物（金の玉と壺） -->',
    '  <circle cx="64" cy="94" r="9" fill="#e8b84b" stroke="#3a332c" stroke-width="4"/>',
    '  <circle cx="138" cy="94" r="9" fill="#e8b84b" stroke="#3a332c" stroke-width="4"/>',
    '  <path d="M 90 150 C 92 140 108 140 110 150 L 112 170 L 88 170 Z" fill="#bce2f2" stroke="#3a332c" stroke-width="4"/>',
    '  <!-- 売り買いのにぎわいの弧 -->',
    '  <path d="M 26 68 C 22 82 22 96 26 108 M 174 68 C 178 82 178 96 174 108" fill="none" stroke="#e8b84b" stroke-width="4.2"/>',
    '  ' + sparkle(100, 136, 4.4),
    '  ' + sparkle(176, 30, 4.2),
    '</g>'
  ].join('');

  /* =========================================================
     勝 — 小篆「勝」: 力（ちから）＋朕（舟の上で両手に火をささげる）
     ========================================================= */
  var KATSU_SVG = [
    '<g stroke-linecap="round" stroke-linejoin="round">',
    '  <!-- 左の力（曲がる腕の形） -->',
    '  <path d="M 62 22 C 42 44 28 74 28 108 C 28 142 40 168 62 186 L 82 172 C 62 156 54 134 54 110 C 54 84 66 58 82 40 C 84 32 76 22 66 22 Z" fill="#9e6d43" stroke="#3a332c" stroke-width="4.8"/>',
    '  <path d="M 38 104 C 44 90 52 76 62 64" fill="none" stroke="#d4ab82" stroke-width="4"/>',
    '  <path d="M 30 132 C 46 142 62 144 78 140" fill="none" stroke="#e8b84b" stroke-width="5"/>',
    '  <!-- 右の舟（朕の舟） -->',
    '  <path d="M 114 122 C 104 144 106 170 118 188 L 170 188 C 182 170 184 144 174 122 Z" fill="#c08f5b" stroke="#3a332c" stroke-width="4.8"/>',
    '  <ellipse cx="144" cy="122" rx="30" ry="9" fill="#e7c98f" stroke="#3a332c" stroke-width="4.2"/>',
    '  <path d="M 112 146 C 128 154 160 154 176 146 M 114 166 C 130 174 158 174 174 166" fill="none" stroke="#6b4527" stroke-width="4"/>',
    '  <path d="M 144 130 L 144 186" fill="none" stroke="#6b4527" stroke-width="3.6"/>',
    '  <!-- 舟の舞う水 -->',
    '  <path d="M 98 186 C 108 178 120 176 130 180 M 160 182 C 170 176 180 176 188 180" fill="none" stroke="#5fa8cc" stroke-width="4.6"/>',
    '  <!-- ささげる火（朕の火） -->',
    '  <path d="M 144 28 C 158 46 168 60 168 74 C 168 90 157 100 144 100 C 130 100 118 90 118 74 C 118 60 130 46 144 28 Z" fill="#e8b84b" stroke="#3a332c" stroke-width="4.8"/>',
    '  <path d="M 144 52 C 152 64 157 72 157 80 C 157 88 151 94 144 94 C 136 94 130 88 130 80 C 130 72 137 64 144 52 Z" fill="#e36846" stroke="#3a332c" stroke-width="3.8"/>',
    '  <path d="M 144 68 C 148 74 150 78 150 82 C 150 87 147 90 144 90 C 140 90 137 87 137 82 C 137 78 140 74 144 68 Z" fill="#fae39e"/>',
    '  <!-- 火をささげる左手 -->',
    '  <path d="M 94 122 C 90 108 96 96 106 92 C 118 88 130 94 134 106 L 136 124 C 130 136 112 140 100 134 Z" fill="#f4dec2" stroke="#3a332c" stroke-width="4.2"/>',
    '  <path d="M 100 96 C 96 86 100 76 108 78 C 114 80 114 90 110 98 Z" fill="#f4dec2" stroke="#3a332c" stroke-width="4"/>',
    '  <path d="M 112 92 C 110 80 116 72 124 76 C 130 80 128 90 122 96 Z" fill="#f4dec2" stroke="#3a332c" stroke-width="4"/>',
    '  <path d="M 124 96 C 124 86 130 80 136 84 C 140 88 138 98 132 102 Z" fill="#f4dec2" stroke="#3a332c" stroke-width="4"/>',
    '  <!-- 火をささげる右手 -->',
    '  <path d="M 158 122 C 156 108 162 96 172 92 C 180 88 188 94 190 104 L 190 120 C 186 132 172 136 162 132 Z" fill="#f4dec2" stroke="#3a332c" stroke-width="4.2"/>',
    '  <path d="M 182 96 C 186 86 182 76 174 78 C 168 80 168 90 172 98 Z" fill="#f4dec2" stroke="#3a332c" stroke-width="4"/>',
    '  <path d="M 170 92 C 172 80 166 72 158 76 C 152 80 154 90 160 96 Z" fill="#f4dec2" stroke="#3a332c" stroke-width="4"/>',
    '  <path d="M 158 96 C 158 86 152 80 146 84 C 142 88 144 98 150 102 Z" fill="#f4dec2" stroke="#3a332c" stroke-width="4"/>',
    '  <!-- 勝利のきらめき -->',
    '  ' + sparkle(96, 44, 4.4),
    '  ' + sparkle(184, 56, 4.2),
    '</g>'
  ].join('');

  /* =========================================================
     整 — 部品古文字「整」: 束ねた竹を打ち（敕）、足で正しくそろえる（正）
     ========================================================= */
  var TOTONOU_SVG = [
    '<g stroke-linecap="round" stroke-linejoin="round">',
    '  <!-- 上：束ねた竹（束） -->',
    '  <path d="M 50 16 L 68 16 L 68 88 L 50 88 Z" fill="#c08f5b" stroke="#3a332c" stroke-width="4.4"/>',
    '  <path d="M 70 12 L 88 12 L 88 88 L 70 88 Z" fill="#c08f5b" stroke="#3a332c" stroke-width="4.4"/>',
    '  <path d="M 90 16 L 108 16 L 108 88 L 90 88 Z" fill="#c08f5b" stroke="#3a332c" stroke-width="4.4"/>',
    '  <path d="M 56 34 L 56 84 M 78 30 L 78 84 M 98 34 L 98 84" fill="none" stroke="#9e6d43" stroke-width="3.4"/>',
    '  <!-- 竹をしばる紅の縄 -->',
    '  <path d="M 44 50 C 66 44 96 44 114 50 L 114 64 C 96 70 66 70 44 64 Z" fill="#e36846" stroke="#3a332c" stroke-width="4.4"/>',
    '  <path d="M 50 64 C 44 74 46 82 54 88 M 108 64 C 114 72 112 80 104 86" fill="none" stroke="#e36846" stroke-width="4.8"/>',
    '  <!-- 上右：打ち付ける木づち（攵） -->',
    '  <path d="M 136 18 L 172 24 C 180 26 184 38 178 46 L 144 42 C 134 40 130 28 136 18 Z" fill="#9e6d43" stroke="#3a332c" stroke-width="4.6"/>',
    '  <path d="M 158 42 L 134 88" fill="none" stroke="#3a332c" stroke-width="12"/>',
    '  <path d="M 158 42 L 134 88" fill="none" stroke="#9e6d43" stroke-width="6"/>',
    '  <path d="M 170 48 C 178 54 182 62 182 72 M 166 54 C 172 60 174 66 174 74" fill="none" stroke="#e8b84b" stroke-width="4"/>',
    '  <!-- 下：正の赤いわく -->',
    '  <path d="M 80 104 L 124 104 C 130 104 134 108 134 114 L 134 128 C 134 134 130 138 124 138 L 80 138 C 74 138 70 134 70 128 L 70 114 C 70 108 74 104 80 104 Z" fill="#e36846" stroke="#3a332c" stroke-width="4.6"/>',
    '  <path d="M 88 114 L 116 114 L 116 128 L 88 128 Z" fill="#fff6e8" stroke="#3a332c" stroke-width="3.6"/>',
    '  <!-- 下：そろえて立つ足（正の止） -->',
    '  <path d="M 88 148 C 84 148 82 152 82 158 L 82 170 C 82 180 90 188 102 188 L 140 188 C 150 188 156 182 156 174 C 156 164 146 160 136 158 L 118 154 L 118 148 Z" fill="#f4dec2" stroke="#3a332c" stroke-width="4.8"/>',
    '  <path d="M 84 148 L 120 148 L 120 158 L 86 160 Z" fill="#e8b84b" stroke="#3a332c" stroke-width="4"/>',
    '  <path d="M 82 178 L 156 178" fill="none" stroke="#3a332c" stroke-width="4.4"/>',
    '  <path d="M 100 168 L 136 168" fill="none" stroke="#3a332c" stroke-width="3.4"/>',
    '  <!-- そろった印のきらめき -->',
    '  ' + sparkle(40, 112, 4.2),
    '  ' + sparkle(168, 112, 4.4),
    '</g>'
  ].join('');

  /* =========================================================
     打 — 小篆「打」: 手（扌）に持った木づちで釘（丁）をたたく
     ========================================================= */
  var UTSU_SVG = [
    '<g stroke-linecap="round" stroke-linejoin="round">',
    '  <!-- 袖（青・左下） -->',
    '  <path d="M 10 186 L 12 156 C 14 140 26 130 42 132 L 64 136 C 76 140 80 152 76 166 L 72 186 Z" fill="#4d7ea8" stroke="#3a332c" stroke-width="4.8"/>',
    '  <path d="M 24 164 C 30 154 38 148 48 144" fill="none" stroke="#9fc3e0" stroke-width="4"/>',
    '  <!-- 左手（にぎる） -->',
    '  <path d="M 28 134 C 24 110 30 88 44 76 C 54 68 68 70 70 84 L 72 98 C 80 92 90 96 88 108 L 86 134 Z" fill="#f4dec2" stroke="#3a332c" stroke-width="4.8"/>',
    '  <path d="M 42 84 C 44 98 46 112 44 124 M 54 80 C 58 94 60 108 58 120" fill="none" stroke="#3a332c" stroke-width="3.6"/>',
    '  <!-- 木づちの柄 -->',
    '  <path d="M 62 92 L 116 44" fill="none" stroke="#3a332c" stroke-width="14"/>',
    '  <path d="M 62 92 L 116 44" fill="none" stroke="#9e6d43" stroke-width="7.5"/>',
    '  <!-- 木づちの頭 -->',
    '  <path d="M 104 16 L 152 16 C 162 16 168 24 166 34 C 164 44 156 48 146 48 L 104 48 C 94 48 88 40 90 30 C 92 20 96 16 104 16 Z" fill="#c08f5b" stroke="#3a332c" stroke-width="4.8"/>',
    '  <path d="M 104 28 L 152 28" fill="none" stroke="#e7c98f" stroke-width="4"/>',
    '  <!-- 右の釘（丁）のかしらと軸 -->',
    '  <path d="M 114 60 C 114 52 120 48 128 48 L 174 48 C 184 48 190 54 188 64 C 186 72 178 76 168 76 L 126 76 C 116 76 112 68 114 60 Z" fill="#cbd4db" stroke="#3a332c" stroke-width="4.8"/>',
    '  <path d="M 140 76 L 162 76 L 160 176 C 160 184 154 188 150 188 C 146 188 140 184 140 176 Z" fill="#cbd4db" stroke="#3a332c" stroke-width="4.8"/>',
    '  <path d="M 140 90 L 160 90 L 160 104 L 140 104 Z" fill="#e8b84b" stroke="#3a332c" stroke-width="3.8"/>',
    '  <path d="M 147 112 L 147 168" fill="none" stroke="#8e9aa3" stroke-width="3.6"/>',
    '  <!-- たたいた衝撃のきらめき -->',
    '  <path d="M 120 44 L 126 34 M 140 46 L 146 34 M 160 44 L 170 34" fill="none" stroke="#e8b84b" stroke-width="4.6"/>',
    '  ' + sparkle(88, 20, 4),
    '  ' + sparkle(184, 108, 4.2),
    '</g>'
  ].join('');

  /* =========================================================
     対 — 甲骨文「對」: 向かい合う二つのかたち（左手に掲げる杯と右の鳥）
     ========================================================= */
  var TAI_SVG = [
    '<g stroke-linecap="round" stroke-linejoin="round">',
    '  <!-- 甲骨文「対」: 上に広がる枝の燭台（左・上）と、それを右手で支える縦長の構図 -->',
    '  <!-- 台座 -->',
    '  <ellipse cx="96" cy="171" rx="28" ry="4.8" fill="#9e6d43" stroke="#3a332c" stroke-width="4.6"/>',
    '  <path d="M 78 171 C 88 169 104 169 114 171" fill="none" stroke="#e8b84b" stroke-width="3.2"/>',
    '  <!-- 燭台の幹 -->',
    '  <path d="M 96 170 C 102 146 90 118 95 92 L 98 72" fill="none" stroke="#3a332c" stroke-width="12"/>',
    '  <path d="M 96 170 C 102 146 90 118 95 92 L 98 72" fill="none" stroke="#9e6d43" stroke-width="6.5"/>',
    '  <path d="M 92 114 L 101 114 M 92 138 L 101 138" fill="none" stroke="#e8b84b" stroke-width="3.4"/>',
    '  <!-- 横にのびる枝 -->',
    '  <path d="M 63 67 C 78 71 94 71 105 67" fill="none" stroke="#3a332c" stroke-width="11"/>',
    '  <path d="M 63 67 C 78 71 94 71 105 67" fill="none" stroke="#9e6d43" stroke-width="5.6"/>',
    '  <!-- 上へ広がる3本の枝先 -->',
    '  <path d="M 63 67 C 62 58 63 48 65 39" fill="none" stroke="#3a332c" stroke-width="9.5"/>',
    '  <path d="M 63 67 C 62 58 63 48 65 39" fill="none" stroke="#9e6d43" stroke-width="4.8"/>',
    '  <path d="M 79 69 C 78 58 79 48 80 41" fill="none" stroke="#3a332c" stroke-width="9.5"/>',
    '  <path d="M 79 69 C 78 58 79 48 80 41" fill="none" stroke="#9e6d43" stroke-width="4.8"/>',
    '  <path d="M 96 69 C 96 58 97 48 98 41" fill="none" stroke="#3a332c" stroke-width="9.5"/>',
    '  <path d="M 96 69 C 96 58 97 48 98 41" fill="none" stroke="#9e6d43" stroke-width="4.8"/>',
    '  <!-- ともしび -->',
    '  <path d="M 65 36 C 61 33 62 28 65 25 C 68 28 69 33 65 36 Z" fill="#e8b84b" stroke="#3a332c" stroke-width="3.6"/>',
    '  <path d="M 80 40 C 76 37 77 32 80 29 C 83 32 84 37 80 40 Z" fill="#e8b84b" stroke="#3a332c" stroke-width="3.6"/>',
    '  <path d="M 98 40 C 94 37 95 32 98 29 C 101 32 102 37 98 40 Z" fill="#e8b84b" stroke="#3a332c" stroke-width="3.6"/>',
    '  <!-- 右へさしのびる枝を、右手がつかむ -->',
    '  <path d="M 104 67 C 112 78 116 88 118 98" fill="none" stroke="#3a332c" stroke-width="9"/>',
    '  <path d="M 104 67 C 112 78 116 88 118 98" fill="none" stroke="#9e6d43" stroke-width="4.6"/>',
    '  <!-- 袖（右） -->',
    '  <path d="M 136 32 C 128 42 124 52 122 62 L 131 70 C 133 58 135 48 136 38 Z" fill="#4d7ea8" stroke="#3a332c" stroke-width="4.6"/>',
    '  <path d="M 128 86 C 134 96 134 106 130 116 L 118 114 C 122 104 122 96 118 88 Z" fill="#4d7ea8" stroke="#3a332c" stroke-width="4.4"/>',
    '  <!-- 手のひら -->',
    '  <path d="M 118 58 C 126 56 132 62 132 70 C 132 78 128 82 122 84 L 112 82 C 108 76 108 70 112 66 Z" fill="#f8b195" stroke="#3a332c" stroke-width="4.4"/>',
    '  <!-- 枝をにぎる指 -->',
    '  <path d="M 114 62 C 106 56 98 54 94 58 C 96 64 106 68 116 70 Z" fill="#f8b195" stroke="#3a332c" stroke-width="4.2"/>',
    '  <path d="M 116 76 C 106 72 98 74 96 80 C 100 86 110 86 120 84 Z" fill="#f8b195" stroke="#3a332c" stroke-width="4.2"/>',
    '  <path d="M 120 88 C 112 86 104 90 102 96 C 106 102 116 100 124 94 Z" fill="#f8b195" stroke="#3a332c" stroke-width="4.2"/>',
    '  <path d="M 120 68 C 124 68 126 72 124 76" fill="none" stroke="#c45c5c" stroke-width="2.8"/>',
    '</g>'
  ].join('');

  /* =========================================================
     着 — 部品古文字「着」: 上に羊（ひつじ）の角と毛、下に目（め）
     ========================================================= */
  var CHAKU_SVG = [
    '<g stroke-linecap="round" stroke-linejoin="round">',
    '  <!-- 羊のからだ（雲のような毛） -->',
    '  <path d="M 34 62 C 22 52 24 34 40 28 C 42 12 64 6 80 14 C 90 6 110 6 120 14 C 138 6 160 12 162 28 C 178 34 180 52 168 62 C 172 74 164 86 150 86 L 50 86 C 36 86 28 74 34 62 Z" fill="#fff6e8" stroke="#3a332c" stroke-width="5"/>',
    '  <path d="M 62 32 C 70 24 82 22 92 26 M 112 26 C 122 22 134 24 142 32" fill="none" stroke="#e5dac6" stroke-width="4"/>',
    '  <!-- 羊の角（左右にぐるり） -->',
    '  <path d="M 64 34 C 44 26 26 36 28 54 C 30 66 46 68 50 56" fill="none" stroke="#3a332c" stroke-width="11"/>',
    '  <path d="M 64 34 C 44 26 26 36 28 54 C 30 66 46 68 50 56" fill="none" stroke="#e8b84b" stroke-width="6"/>',
    '  <path d="M 136 34 C 156 26 174 36 172 54 C 170 66 154 68 150 56" fill="none" stroke="#3a332c" stroke-width="11"/>',
    '  <path d="M 136 34 C 156 26 174 36 172 54 C 170 66 154 68 150 56" fill="none" stroke="#e8b84b" stroke-width="6"/>',
    '  <!-- 羊の耳と顔 -->',
    '  <path d="M 46 46 C 36 44 30 50 34 58 C 38 64 48 62 52 56 Z" fill="#f4dec2" stroke="#3a332c" stroke-width="4"/>',
    '  <path d="M 154 46 C 164 44 170 50 166 58 C 162 64 152 62 148 56 Z" fill="#f4dec2" stroke="#3a332c" stroke-width="4"/>',
    '  <circle cx="84" cy="52" r="4.6" fill="#3a332c"/>',
    '  <circle cx="116" cy="52" r="4.6" fill="#3a332c"/>',
    '  <path d="M 92 64 C 98 70 106 70 112 64" fill="none" stroke="#3a332c" stroke-width="4"/>',
    '  <!-- 下の目（め） -->',
    '  <path d="M 40 142 C 56 110 88 98 100 98 C 112 98 144 110 160 142 C 144 166 114 180 100 180 C 86 180 56 166 40 142 Z" fill="#fff6e8" stroke="#3a332c" stroke-width="5"/>',
    '  <circle cx="100" cy="140" r="27" fill="#b58524" stroke="#3a332c" stroke-width="4.8"/>',
    '  <circle cx="100" cy="140" r="13" fill="#3a332c"/>',
    '  <circle cx="90" cy="130" r="6.5" fill="#fff6e8"/>',
    '  <path d="M 48 128 C 62 110 84 102 100 102 C 116 102 138 110 152 128" fill="none" stroke="#3a332c" stroke-width="4"/>',
    '  <path d="M 66 160 C 78 170 90 174 100 174 C 110 174 122 170 134 160" fill="none" stroke="#d4ab82" stroke-width="3.8"/>',
    '  <!-- きらめき -->',
    '  ' + sparkle(26, 108, 4.2),
    '  ' + sparkle(176, 112, 4.4),
    '</g>'
  ].join('');

  /* =========================================================
     注 — 小篆「注」: 水（氵）を細い口から注ぎ入れる、右に主（灯台）
     ========================================================= */
  var SOSOGU_SVG = [
    '<g stroke-linecap="round" stroke-linejoin="round">',
    '  <!-- 左の水（氵） -->',
    '  <path d="M 36 30 C 52 52 58 66 58 78 C 58 94 48 104 36 104 C 24 104 14 94 14 78 C 14 66 22 52 36 30 Z" fill="#5fa8cc" stroke="#3a332c" stroke-width="4.6"/>',
    '  <path d="M 24 74 C 24 62 29 52 36 42" fill="none" stroke="#ffffff" stroke-width="4.6"/>',
    '  <path d="M 28 112 C 42 130 48 142 48 154 C 48 168 40 176 28 176 C 16 176 8 168 8 154 C 8 142 16 130 28 112 Z" fill="#5fa8cc" stroke="#3a332c" stroke-width="4.4"/>',
    '  <path d="M 18 150 C 18 142 22 136 26 130" fill="none" stroke="#ffffff" stroke-width="4"/>',
    '  <path d="M 62 138 C 72 150 78 158 78 166 C 78 176 70 182 62 182 C 54 182 46 176 46 166 C 46 158 52 150 62 138 Z" fill="#bce2f2" stroke="#3a332c" stroke-width="4.2"/>',
    '  <!-- 注ぎ口から落ちるしずく -->',
    '  <path d="M 100 100 C 106 108 110 114 110 120 C 110 128 104 132 98 132 C 92 132 86 128 86 120 C 86 114 92 108 100 100 Z" fill="#5fa8cc" stroke="#3a332c" stroke-width="4"/>',
    '  <!-- 右の主（灯台）の炎 -->',
    '  <path d="M 132 12 C 144 28 152 40 152 52 C 152 66 142 74 132 74 C 120 74 110 66 110 52 C 110 40 120 28 132 12 Z" fill="#e8b84b" stroke="#3a332c" stroke-width="4.6"/>',
    '  <path d="M 132 32 C 138 42 142 48 142 54 C 142 62 136 66 132 66 C 126 66 120 62 120 54 C 120 48 126 42 132 32 Z" fill="#e36846" stroke="#3a332c" stroke-width="3.4"/>',
    '  <!-- 灯台の上の皿 -->',
    '  <ellipse cx="134" cy="84" rx="52" ry="13" fill="#e8b84b" stroke="#3a332c" stroke-width="4.8"/>',
    '  <path d="M 100 82 C 116 76 152 76 168 82" fill="none" stroke="#fae39e" stroke-width="4"/>',
    '  <!-- 灯台の柱 -->',
    '  <path d="M 124 92 L 142 92 L 138 166 L 120 166 Z" fill="#9e6d43" stroke="#3a332c" stroke-width="4.8"/>',
    '  <path d="M 122 108 L 140 108 L 140 120 L 122 120 Z" fill="#e8b84b" stroke="#3a332c" stroke-width="3.8"/>',
    '  <!-- 灯台の台座 -->',
    '  <path d="M 90 176 C 92 164 108 158 132 158 C 156 158 172 164 174 176 C 174 184 160 188 132 188 C 104 188 90 184 90 176 Z" fill="#9e6d43" stroke="#3a332c" stroke-width="4.8"/>',
    '  <path d="M 104 174 C 116 168 148 168 160 174" fill="none" stroke="#d4ab82" stroke-width="4"/>',
    '  ' + sparkle(90, 44, 4.2),
    '  ' + sparkle(182, 132, 4.2),
    '</g>'
  ].join('');

  /* =========================================================
     定 — 小篆「定」: 屋根（宀）の下でまっすぐ落ち着く（正）
     ========================================================= */
  var SADAMARU_SVG = [
    '<g stroke-linecap="round" stroke-linejoin="round">',
    '  <!-- 屋根（宀） -->',
    '  <path d="M 26 96 C 34 84 60 44 92 16 C 97 12 103 12 108 16 C 140 44 166 84 174 96 C 178 102 174 108 166 108 C 130 100 70 100 34 108 C 26 108 22 102 26 96 Z" fill="#9e6d43" stroke="#3a332c" stroke-width="5"/>',
    '  <path d="M 46 86 C 58 66 78 44 96 28" fill="none" stroke="#c08f5b" stroke-width="4"/>',
    '  <circle cx="100" cy="14" r="7" fill="#e8b84b" stroke="#3a332c" stroke-width="4"/>',
    '  <path d="M 36 100 C 76 92 124 92 164 100" fill="none" stroke="#6b4527" stroke-width="3.8"/>',
    '  <!-- 屋根を支える左右の柱 -->',
    '  <path d="M 28 100 L 44 100 L 44 122 L 28 122 Z" fill="#9e6d43" stroke="#3a332c" stroke-width="4.6"/>',
    '  <path d="M 156 100 L 172 100 L 172 122 L 156 122 Z" fill="#9e6d43" stroke="#3a332c" stroke-width="4.6"/>',
    '  <!-- 正の赤いわく -->',
    '  <path d="M 78 116 L 122 116 C 128 116 132 120 132 126 L 132 136 C 132 142 128 146 122 146 L 78 146 C 72 146 68 142 68 136 L 68 126 C 68 120 72 116 78 116 Z" fill="#e36846" stroke="#3a332c" stroke-width="4.6"/>',
    '  <path d="M 86 124 L 114 124 L 114 138 L 86 138 Z" fill="#fff6e8" stroke="#3a332c" stroke-width="3.6"/>',
    '  <!-- 落ち着いて立つ足（正の止） -->',
    '  <path d="M 88 152 C 84 152 82 156 82 162 L 82 172 C 82 182 90 188 102 188 L 140 188 C 150 188 156 182 156 174 C 156 164 146 160 136 158 L 118 154 L 118 152 Z" fill="#f4dec2" stroke="#3a332c" stroke-width="4.8"/>',
    '  <path d="M 84 152 L 120 152 L 120 162 L 86 163 Z" fill="#e36846" stroke="#3a332c" stroke-width="4"/>',
    '  <path d="M 82 180 L 156 180" fill="none" stroke="#3a332c" stroke-width="4.4"/>',
    '  <path d="M 100 170 L 136 170" fill="none" stroke="#3a332c" stroke-width="3.4"/>',
    '  <!-- きらめき -->',
    '  ' + sparkle(36, 60, 4.2),
    '  ' + sparkle(172, 58, 4.4),
    '</g>'
  ].join('');

  /* =========================================================
     投 — 小篆「投」: 手（扌）に持った棒を振り上げて投げる
     ========================================================= */
  var NAGERU_SVG = [
    '<g stroke-linecap="round" stroke-linejoin="round">',
    '  <!-- 袖（青・左下） -->',
    '  <path d="M 10 186 L 12 156 C 14 140 26 130 42 132 L 64 136 C 76 140 80 152 76 166 L 72 186 Z" fill="#4d7ea8" stroke="#3a332c" stroke-width="4.8"/>',
    '  <path d="M 24 164 C 30 154 38 148 48 144" fill="none" stroke="#9fc3e0" stroke-width="4"/>',
    '  <!-- 左手（振り上げる） -->',
    '  <path d="M 28 134 C 24 106 30 76 46 54 C 52 44 66 46 68 58 L 72 88 C 82 80 94 84 94 96 L 96 134 Z" fill="#f4dec2" stroke="#3a332c" stroke-width="4.8"/>',
    '  <path d="M 48 64 C 50 80 52 96 50 110 M 60 58 C 64 74 66 90 64 104" fill="none" stroke="#3a332c" stroke-width="3.6"/>',
    '  <path d="M 74 90 C 82 84 92 88 92 98" fill="none" stroke="#3a332c" stroke-width="3.6"/>',
    '  <!-- 投げた棒（右上へ） -->',
    '  <path d="M 98 146 L 160 50" fill="none" stroke="#3a332c" stroke-width="15"/>',
    '  <path d="M 98 146 L 160 50" fill="none" stroke="#9e6d43" stroke-width="8"/>',
    '  <path d="M 124 104 L 136 94 L 146 110 L 134 120 Z" fill="#e8b84b" stroke="#3a332c" stroke-width="3.8"/>',
    '  <!-- 棒の先の石の穂先 -->',
    '  <path d="M 170 30 L 186 36 L 168 66 L 154 52 Z" fill="#8e9aa3" stroke="#3a332c" stroke-width="4.6"/>',
    '  <path d="M 170 40 L 176 42" fill="none" stroke="#cbd4db" stroke-width="4"/>',
    '  <!-- 投げた動きの弧 -->',
    '  <path d="M 70 152 C 94 148 120 136 142 118 M 84 172 C 108 168 132 158 152 142" fill="none" stroke="#cbd4db" stroke-width="4.4"/>',
    '  <!-- 小石 -->',
    '  <circle cx="176" cy="112" r="8" fill="#8e9aa3" stroke="#3a332c" stroke-width="4"/>',
    '  ' + sparkle(40, 34, 4.4),
    '  ' + sparkle(182, 80, 4),
    '</g>'
  ].join('');

  /* =========================================================
     農 — 甲骨文「農」: 草木の並ぶ畑を貝の農具「辰」で耕す
     ========================================================= */
  var NOU_SVG = [
    '<g stroke-linecap="round" stroke-linejoin="round">',
    '  <!-- 左上の芽（草木） -->',
    '  <path d="M 62 64 C 54 46 40 36 26 34 C 36 28 52 30 62 42 C 64 28 74 18 88 14 C 86 28 78 42 66 52 Z" fill="#8fbf6a" stroke="#3a332c" stroke-width="4.4"/>',
    '  <path d="M 58 54 C 52 42 42 36 34 34" fill="none" stroke="#3f7340" stroke-width="3.4"/>',
    '  <!-- 右上の芽（草木） -->',
    '  <path d="M 138 64 C 130 46 116 36 102 34 C 112 28 128 30 138 42 C 140 28 150 18 164 14 C 162 28 154 42 142 52 Z" fill="#68a365" stroke="#3a332c" stroke-width="4.4"/>',
    '  <path d="M 142 54 C 148 42 158 36 166 34" fill="none" stroke="#3f7340" stroke-width="3.4"/>',
    '  <!-- 貝の農具「辰」の穂先 -->',
    '  <path d="M 78 92 C 84 68 112 54 140 62 C 132 86 110 104 86 108 Z" fill="#8e9aa3" stroke="#3a332c" stroke-width="4.8"/>',
    '  <path d="M 92 88 C 102 76 120 68 134 68 M 96 98 C 106 86 122 78 136 78" fill="none" stroke="#cbd4db" stroke-width="3.6"/>',
    '  <!-- 農具の柄 -->',
    '  <path d="M 118 70 L 154 28" fill="none" stroke="#3a332c" stroke-width="12"/>',
    '  <path d="M 118 70 L 154 28" fill="none" stroke="#9e6d43" stroke-width="6"/>',
    '  <!-- 耕す畑の土 -->',
    '  <path d="M 24 186 L 24 132 C 24 118 38 110 58 110 L 142 110 C 162 110 176 118 176 132 L 176 186 Z" fill="#9e6d43" stroke="#3a332c" stroke-width="5"/>',
    '  <path d="M 40 132 C 76 124 124 124 160 132" fill="none" stroke="#6b4527" stroke-width="4"/>',
    '  <path d="M 64 138 L 64 178 M 100 134 L 100 182 M 136 138 L 136 178" fill="none" stroke="#6b4527" stroke-width="4"/>',
    '  <path d="M 40 160 C 70 154 130 154 160 160" fill="none" stroke="#c08f5b" stroke-width="3.6"/>',
    '  <!-- 土のきらめき -->',
    '  ' + sparkle(156, 150, 4.2),
    '  ' + sparkle(44, 148, 4),
    '</g>'
  ].join('');

  /* =========================================================
     反 — 甲骨文「反」: 崖（厂）を手（又）で押し返す
     ========================================================= */
  var KAESU_SVG = [
    '<g stroke-linecap="round" stroke-linejoin="round">',
    '  <!-- 左のがけ（厂） -->',
    '  <path d="M 20 186 L 24 30 L 72 24 L 68 66 L 96 88 L 80 104 L 98 126 L 82 144 L 92 186 Z" fill="#8e9aa3" stroke="#3a332c" stroke-width="5"/>',
    '  <path d="M 34 42 L 60 38 L 58 64 M 62 98 L 82 104 L 76 122" fill="none" stroke="#cbd4db" stroke-width="3.8"/>',
    '  <path d="M 28 168 L 80 168" fill="none" stroke="#5d6870" stroke-width="4"/>',
    '  <!-- 右からのばす手のひら（押し返す） -->',
    '  <path d="M 104 92 C 116 76 140 72 160 82 C 176 92 182 112 176 132 C 170 150 152 162 132 162 C 114 162 100 148 98 132 C 96 116 98 102 104 92 Z" fill="#f4dec2" stroke="#3a332c" stroke-width="4.8"/>',
    '  <!-- がけに当てる指（3本） -->',
    '  <path d="M 102 86 C 100 72 108 62 118 64 C 128 66 130 78 124 88 Z" fill="#f4dec2" stroke="#3a332c" stroke-width="4.4"/>',
    '  <path d="M 98 110 C 94 96 102 86 112 88 C 122 90 124 102 118 112 Z" fill="#f4dec2" stroke="#3a332c" stroke-width="4.4"/>',
    '  <path d="M 102 134 C 98 122 104 112 114 114 C 124 116 126 128 120 138 Z" fill="#f4dec2" stroke="#3a332c" stroke-width="4.4"/>',
    '  <!-- 押し返す親指 -->',
    '  <path d="M 126 146 C 136 136 154 136 166 144 C 174 150 172 162 160 164 L 136 166 C 126 162 122 154 126 146 Z" fill="#f4dec2" stroke="#3a332c" stroke-width="4.4"/>',
    '  <!-- 袖（青・右下） -->',
    '  <path d="M 184 140 C 178 156 166 168 150 174 L 128 170 C 138 152 154 138 172 130 L 182 126 Z" fill="#4d7ea8" stroke="#3a332c" stroke-width="4.8"/>',
    '  <!-- 押し返す動きの弧 -->',
    '  <path d="M 180 82 C 186 98 188 116 184 134 M 172 68 C 178 78 182 90 184 102" fill="none" stroke="#e8b84b" stroke-width="4.2"/>',
    '  <!-- がけの小石 -->',
    '  <circle cx="108" cy="178" r="6" fill="#8e9aa3" stroke="#3a332c" stroke-width="3.6"/>',
    '  ' + sparkle(38, 128, 4.2),
    '  ' + sparkle(150, 40, 4.4),
    '</g>'
  ].join('');

  /* =========================================================
     品 — 甲骨文「品」: 三つの口（器）を三角に並べて品物を表す
     ========================================================= */
  var HIN_SVG = [
    '<g stroke-linecap="round" stroke-linejoin="round">',
    '  <!-- 上の器 -->',
    '  <path d="M 66 46 C 68 74 80 90 100 90 C 120 90 132 74 134 46 Z" fill="#e7c98f" stroke="#3a332c" stroke-width="4.8"/>',
    '  <ellipse cx="100" cy="44" rx="36" ry="12" fill="#fff6e8" stroke="#3a332c" stroke-width="4.8"/>',
    '  <ellipse cx="100" cy="44" rx="25" ry="8" fill="#5a4636" stroke="#3a332c" stroke-width="3.8"/>',
    '  <path d="M 70 64 C 86 72 114 72 130 64" fill="none" stroke="#e8b84b" stroke-width="5"/>',
    '  <ellipse cx="100" cy="90" rx="16" ry="5" fill="#c08f5b" stroke="#3a332c" stroke-width="4"/>',
    '  <!-- 左下の器 -->',
    '  <path d="M 24 118 C 26 146 38 164 56 164 C 74 164 86 146 88 118 Z" fill="#9fc3e0" stroke="#3a332c" stroke-width="4.8"/>',
    '  <ellipse cx="56" cy="116" rx="32" ry="11" fill="#fff6e8" stroke="#3a332c" stroke-width="4.8"/>',
    '  <ellipse cx="56" cy="116" rx="22" ry="7" fill="#5a4636" stroke="#3a332c" stroke-width="3.6"/>',
    '  <path d="M 28 136 C 42 144 70 144 84 136" fill="none" stroke="#e8b84b" stroke-width="4.6"/>',
    '  <ellipse cx="56" cy="164" rx="14" ry="4.5" fill="#4d7ea8" stroke="#3a332c" stroke-width="4"/>',
    '  <!-- 右下の器 -->',
    '  <path d="M 112 114 C 114 142 126 160 144 160 C 162 160 174 142 176 114 Z" fill="#fae39e" stroke="#3a332c" stroke-width="4.8"/>',
    '  <ellipse cx="144" cy="112" rx="32" ry="11" fill="#fff6e8" stroke="#3a332c" stroke-width="4.8"/>',
    '  <ellipse cx="144" cy="112" rx="22" ry="7" fill="#5a4636" stroke="#3a332c" stroke-width="3.6"/>',
    '  <path d="M 116 132 C 130 140 158 140 172 132" fill="none" stroke="#e36846" stroke-width="4.6"/>',
    '  <ellipse cx="144" cy="160" rx="14" ry="4.5" fill="#b58524" stroke="#3a332c" stroke-width="4"/>',
    '  <!-- 品物のきらめき -->',
    '  ' + sparkle(100, 104, 4.4),
    '  ' + sparkle(178, 68, 4),
    '</g>'
  ].join('');

  /* =========================================================
     物 — 甲骨文「物」: 牛（牛）の頭と、旗をはためかせる勿（勿）
     ========================================================= */
  var BUTSU_SVG = [
    '<g stroke-linecap="round" stroke-linejoin="round">',
    '  <!-- 甲骨文「物」: 左に縦長の角ある牛、右に刃と切れ込み（勿）が寄り添う -->',
    '  <!-- 牛の角（上へまっすぐ） -->',
    '  <path d="M 62 20 C 60 34 60 52 64 70 L 71 72 C 69 52 69 34 67 20 Z" fill="#f4dec2" stroke="#3a332c" stroke-width="4.2"/>',
    '  <path d="M 77 68 C 78 54 80 42 84 31 C 88 36 88 50 86 70 Z" fill="#f4dec2" stroke="#3a332c" stroke-width="4.2"/>',
    '  <!-- 牛の耳 -->',
    '  <path d="M 62 88 C 55 84 53 90 55 97 C 58 103 63 104 66 100 Z" fill="#c08f5b" stroke="#3a332c" stroke-width="4"/>',
    '  <path d="M 86 86 C 92 82 98 86 96 93 C 94 99 88 100 84 96 Z" fill="#c08f5b" stroke="#3a332c" stroke-width="4"/>',
    '  <!-- 縦長の牛の頭と長い首 -->',
    '  <path d="M 64 66 C 60 82 57 102 58 122 C 59 142 62 158 66 172 C 70 178 78 178 82 172 C 88 158 92 140 94 122 C 96 102 92 82 86 68 C 80 64 70 64 64 66 Z" fill="#9e6d43" stroke="#3a332c" stroke-width="4.8"/>',
    '  <path d="M 66 72 C 64 90 62 110 63 130" fill="none" stroke="#d4ab82" stroke-width="3"/>',
    '  <!-- 牛の目 -->',
    '  <circle cx="68" cy="108" r="5.2" fill="#fff6e8" stroke="#3a332c" stroke-width="3.2"/>',
    '  <circle cx="84" cy="108" r="5.2" fill="#fff6e8" stroke="#3a332c" stroke-width="3.2"/>',
    '  <circle cx="67" cy="109" r="2.4" fill="#3a332c"/><circle cx="85" cy="109" r="2.4" fill="#3a332c"/>',
    '  <circle cx="64" cy="120" r="3.4" fill="#f4a6b8"/><circle cx="88" cy="120" r="3.4" fill="#f4a6b8"/>',
    '  <path d="M 66 128 C 72 124 82 124 88 128" fill="none" stroke="#6b4527" stroke-width="3"/>',
    '  <!-- 牛の鼻づら -->',
    '  <ellipse cx="72" cy="152" rx="10.5" ry="12" fill="#f4dec2" stroke="#3a332c" stroke-width="4"/>',
    '  <circle cx="68" cy="152" r="2.4" fill="#3a332c"/><circle cx="76" cy="152" r="2.4" fill="#3a332c"/>',
    '  <path d="M 68 160 C 72 164 76 164 79 160" fill="none" stroke="#3a332c" stroke-width="2.8"/>',
    '  <path d="M 64 168 C 68 174 76 176 82 172 C 84 166 86 158 88 150" fill="none" stroke="#6b4527" stroke-width="3"/>',
    '  <!-- 右の勿: 縦に構えた大きな刃 -->',
    '  <path d="M 102 62 C 108 58 114 64 116 76 C 124 92 132 110 136 132 C 140 148 138 166 130 181 C 126 172 122 162 116 154 C 108 142 104 126 102 110 C 100 96 98 80 102 62 Z" fill="#cbd4db" stroke="#3a332c" stroke-width="4.6"/>',
    '  <path d="M 110 84 C 118 102 124 118 128 132" fill="none" stroke="#fff6e8" stroke-width="3.4"/>',
    '  <path d="M 105 96 L 108 108" fill="none" stroke="#fff6e8" stroke-width="3"/>',
    '  <!-- 刃の切れ込み（左と右のとがり） -->',
    '  <path d="M 103 120 C 95 108 92 94 97 80 C 105 88 110 102 112 116 Z" fill="#9fc3e0" stroke="#3a332c" stroke-width="4.2"/>',
    '  <path d="M 130 110 C 137 96 142 80 140 64 C 132 74 126 92 124 108 Z" fill="#bce2f2" stroke="#3a332c" stroke-width="4.2"/>',
    '  <path d="M 136 156 C 141 150 143.5 142 143.5 134 C 138 138 135 146 134 154 Z" fill="#9fc3e0" stroke="#3a332c" stroke-width="3.8"/>',
    '  <!-- 刃の持ち手（金具と木の柄） -->',
    '  <path d="M 112 132 L 140 128 L 140 137 L 113 141 Z" fill="#e8b84b" stroke="#3a332c" stroke-width="4.2"/>',
    '  <path d="M 121 141 C 126 154 130 168 128 181 L 116 181 C 116 168 114 154 112 141 Z" fill="#9e6d43" stroke="#3a332c" stroke-width="4.4"/>',
    '  <path d="M 117 154 L 127 152 M 118 168 L 128 166" fill="none" stroke="#6b4527" stroke-width="3"/>',
    '</g>'
  ].join('');

  /* =========================================================
     油 — 小篆「油」: 水（氵）と、油をしぼり出す器（由）
     ========================================================= */
  var ABURA_SVG = [
    '<g stroke-linecap="round" stroke-linejoin="round">',
    '  <!-- 左の水（氵） -->',
    '  <path d="M 38 28 C 54 50 60 64 60 76 C 60 92 50 102 38 102 C 26 102 16 92 16 76 C 16 64 24 50 38 28 Z" fill="#5fa8cc" stroke="#3a332c" stroke-width="4.6"/>',
    '  <path d="M 26 72 C 26 60 31 50 38 40" fill="none" stroke="#ffffff" stroke-width="4.6"/>',
    '  <path d="M 28 112 C 42 130 48 142 48 154 C 48 168 40 176 28 176 C 16 176 8 168 8 154 C 8 142 16 130 28 112 Z" fill="#5fa8cc" stroke="#3a332c" stroke-width="4.4"/>',
    '  <path d="M 18 150 C 18 142 22 136 26 130" fill="none" stroke="#ffffff" stroke-width="4"/>',
    '  <path d="M 62 132 C 72 144 78 152 78 160 C 78 170 70 176 62 176 C 54 176 46 170 46 160 C 46 152 52 144 62 132 Z" fill="#bce2f2" stroke="#3a332c" stroke-width="4.2"/>',
    '  <!-- 右の「由」＝油をしぼり出す器 -->',
    '  <!-- 上の注ぎ口 -->',
    '  <path d="M 130 14 L 150 14 L 150 52 L 130 52 Z" fill="#e8b84b" stroke="#3a332c" stroke-width="4.6"/>',
    '  <!-- 器の外わく -->',
    '  <path d="M 108 52 L 172 52 C 180 52 186 58 186 66 L 186 164 C 186 174 180 180 170 180 L 110 180 C 100 180 94 174 94 164 L 94 66 C 94 58 100 52 108 52 Z" fill="#c08f5b" stroke="#3a332c" stroke-width="4.8"/>',
    '  <!-- 器の中の油（光る油だめ） -->',
    '  <path d="M 110 94 L 170 94 L 170 158 C 170 164 166 168 160 168 L 120 168 C 114 168 110 164 110 158 Z" fill="#fae39e" stroke="#3a332c" stroke-width="4"/>',
    '  <path d="M 122 112 C 134 106 148 106 158 112" fill="none" stroke="#ffffff" stroke-width="4"/>',
    '  <!-- 中央の軸（押し出す縦棒） -->',
    '  <path d="M 133 52 L 147 52 L 145 172 L 135 172 Z" fill="#9e6d43" stroke="#3a332c" stroke-width="4.2"/>',
    '  <!-- 横木 -->',
    '  <path d="M 104 76 L 176 76" fill="none" stroke="#3a332c" stroke-width="10"/>',
    '  <path d="M 104 76 L 176 76" fill="none" stroke="#e8b84b" stroke-width="5"/>',
    '  <!-- しぼり出た油のしずく -->',
    '  <path d="M 176 100 C 184 110 188 118 186 124 C 184 132 176 134 170 128 C 166 124 166 116 170 108 Z" fill="#e8b84b" stroke="#3a332c" stroke-width="4"/>',
    '  <path d="M 86 128 C 92 136 94 142 92 148 C 90 154 84 156 80 152 C 76 148 76 142 80 136 Z" fill="#e8b84b" stroke="#3a332c" stroke-width="4"/>',
    '  ' + sparkle(150, 34, 4.2),
    '  ' + sparkle(168, 44, 3.6),
    '</g>'
  ].join('');

  window.APP17_V2_ITEMS.push(
    /* 開（会意: 門＋开） */
    {
      char: '開',
      mode: 'ideograph',
      components: [
        { glyph: '門', label: 'もんがまえ（門）' },
        { glyph: '开', label: 'かんぬきを外す形（开）' }
      ],
      illustrationSvg: KAI_SVG
    },
    /* 業（象形） */
    {
      char: '業',
      mode: 'pictograph',
      illustrationSvg: GYOU_SVG
    },
    /* 決（形声: 氵＋夬） */
    {
      char: '決',
      mode: 'phono',
      components: [
        { glyph: '氵', label: 'さんずい（氵）' },
        { glyph: '夬', label: 'ケツ（音）' }
      ],
      illustrationSvg: KETSU_SVG
    },
    /* 始（形声: 女＋台・部品合成） */
    {
      char: '始',
      mode: 'phono',
      components: [
        { glyph: '女', label: 'おんなへん（女）' },
        { glyph: '台', label: 'シ（音）' }
      ],
      illustrationParts: [
        { part: '女', box: { x: 8, y: 18, w: 86, h: 166 }, preserveAspectRatio: 'none' },
        { part: '台', box: { x: 96, y: 20, w: 96, h: 160 }, preserveAspectRatio: 'none' }
      ]
    },
    /* 事（会意: 又＋旗） */
    {
      char: '事',
      mode: 'ideograph',
      components: [
        { glyph: '又', label: 'て（又）' },
        { glyph: '旗', label: 'しごとのしるしの旗' }
      ],
      illustrationSvg: JI_SVG
    },
    /* 持（形声: 扌＋寺・部品合成） */
    {
      char: '持',
      mode: 'phono',
      components: [
        { glyph: '扌', label: 'てへん（扌）' },
        { glyph: '寺', label: 'ジ（音）' }
      ],
      illustrationParts: [
        { part: '扌', box: { x: 6, y: 16, w: 66, h: 168 }, preserveAspectRatio: 'none' },
        { part: '寺', box: { x: 76, y: 14, w: 118, h: 172 }, preserveAspectRatio: 'none' }
      ]
    },
    /* 取（会意: 耳＋又） */
    {
      char: '取',
      mode: 'ideograph',
      components: [
        { glyph: '耳', label: 'みみ（耳）' },
        { glyph: '又', label: 'て（又）' }
      ],
      illustrationSvg: TORU_SVG
    },
    /* 受（会意: 爪＋舟＋又） */
    {
      char: '受',
      mode: 'ideograph',
      components: [
        { glyph: '爪', label: 'うえのて（爪）' },
        { glyph: '舟', label: 'うけざら（舟）' },
        { glyph: '又', label: 'したのて（又）' }
      ],
      illustrationSvg: '<g data-origin-fit="1" transform="translate(25.18 24.17) scale(0.78 0.78)">' + UKERU_SVG + '</g>'},
    /* 拾（形声: 扌＋合） */
    {
      char: '拾',
      mode: 'phono',
      components: [
        { glyph: '扌', label: 'てへん（扌）' },
        { glyph: '合', label: 'シュウ（音）' }
      ],
      illustrationSvg: '<g data-origin-fit="1" transform="translate(14.3576 -8.2365) scale(0.8376 0.9884)">' + HIROU_SVG + '</g>'},
    /* 終（形声: 糸＋冬） */
    {
      char: '終',
      mode: 'phono',
      components: [
        { glyph: '糸', label: 'いとへん（糸）' },
        { glyph: '冬', label: 'シュウ（音）' }
      ],
      illustrationSvg: OWARU_SVG
    },
    /* 商（会意: 台＋口） */
    {
      char: '商',
      mode: 'ideograph',
      components: [
        { glyph: '台', label: 'まつりの台（台）' },
        { glyph: '口', label: 'くち（口）' }
      ],
      illustrationSvg: '<g data-origin-fit="1" transform="translate(20.747 10.0048) scale(0.78 0.8997)">' + SHOU_SVG + '</g>'},
    /* 勝（形声: 力＋朕） */
    {
      char: '勝',
      mode: 'phono',
      components: [
        { glyph: '力', label: 'ちから（力）' },
        { glyph: '朕', label: 'ショウ（音）' }
      ],
      illustrationSvg: KATSU_SVG
    },
    /* 整（形声: 敕＋正） */
    {
      char: '整',
      mode: 'phono',
      components: [
        { glyph: '敕', label: 'たばねて正す（敕）' },
        { glyph: '正', label: 'セイ（音）' }
      ],
      illustrationSvg: TOTONOU_SVG
    },
    /* 打（形声: 扌＋丁） */
    {
      char: '打',
      mode: 'phono',
      components: [
        { glyph: '扌', label: 'てへん（扌）' },
        { glyph: '丁', label: 'ダ（音）' }
      ],
      illustrationSvg: '<g data-origin-fit="1" transform="translate(18.2528 10.7091) scale(0.78 0.8651)">' + UTSU_SVG + '</g>'},
    /* 対（会意: 文＋寸） */
    {
      char: '対',
      mode: 'ideograph',
      components: [
        { glyph: '文', label: 'かざりもよう（文）' },
        { glyph: '寸', label: 'はかるて（寸）' }
      ],
      illustrationSvg: TAI_SVG
    },
    /* 着（会意: 羊＋目） */
    {
      char: '着',
      mode: 'ideograph',
      components: [
        { glyph: '羊', label: 'ひつじ（羊）' },
        { glyph: '目', label: 'め（目）' }
      ],
      illustrationSvg: CHAKU_SVG
    },
    /* 注（形声: 氵＋主） */
    {
      char: '注',
      mode: 'phono',
      components: [
        { glyph: '氵', label: 'さんずい（氵）' },
        { glyph: '主', label: 'チュウ（音）' }
      ],
      illustrationSvg: SOSOGU_SVG
    },
    /* 定（形声: 宀＋正） */
    {
      char: '定',
      mode: 'phono',
      components: [
        { glyph: '宀', label: 'うかんむり（宀）' },
        { glyph: '正', label: 'テイ（音）' }
      ],
      illustrationSvg: '<g data-origin-fit="1" transform="translate(23.4018 15.7346) scale(0.78 0.8293)">' + SADAMARU_SVG + '</g>'},
    /* 投（形声: 扌＋殳） */
    {
      char: '投',
      mode: 'phono',
      components: [
        { glyph: '扌', label: 'てへん（扌）' },
        { glyph: '殳', label: 'トウ（音）' }
      ],
      illustrationSvg: '<g data-origin-fit="1" transform="translate(11.1396 -11.8058) scale(0.8788 1.037)">' + NAGERU_SVG + '</g>'},
    /* 農（会意: 辰＋畑） */
    {
      char: '農',
      mode: 'ideograph',
      components: [
        { glyph: '辰', label: 'かいの農具（辰）' },
        { glyph: '畑', label: 'たんぼ（畑）' }
      ],
      illustrationSvg: '<g data-origin-fit="1" transform="translate(22.32 14.62) scale(0.78 0.78)">' + NOU_SVG + '</g>'},
    /* 反（会意: 厂＋又） */
    {
      char: '反',
      mode: 'ideograph',
      components: [
        { glyph: '厂', label: 'がけ（厂）' },
        { glyph: '又', label: 'て（又）' }
      ],
      illustrationSvg: '<g data-origin-fit="1" transform="translate(15.4999 -1.5737) scale(0.82 0.9677)">' + KAESU_SVG + '</g>'},
    /* 表（会意: 衣＋毛・部品合成） */
    {
      char: '表',
      mode: 'ideograph',
      components: [
        { glyph: '衣', label: 'ころも（衣）' },
        { glyph: '毛', label: 'け（毛）' }
      ],
      illustrationParts: [
        { part: '一', box: { x: 24, y: 10, w: 152, h: 20 }, preserveAspectRatio: 'none' },
        { part: '十', box: { x: 64, y: 28, w: 72, h: 56 }, preserveAspectRatio: 'none' },
        { part: '毛', box: { x: 40, y: 78, w: 120, h: 112 }, preserveAspectRatio: 'none' }
      ]
    },
    /* 品（会意: 口×3） */
    {
      char: '品',
      mode: 'ideograph',
      components: [
        { glyph: '口', label: 'くち（口）' }
      ],
      illustrationSvg: HIN_SVG
    },
    /* 物（形声: 牛＋勿） */
    {
      char: '物',
      mode: 'phono',
      components: [
        { glyph: '牛', label: 'うしへん（牛）' },
        { glyph: '勿', label: 'ブツ（音）' }
      ],
      illustrationSvg: BUTSU_SVG
    },
    /* 油（形声: 氵＋由） */
    {
      char: '油',
      mode: 'phono',
      components: [
        { glyph: '氵', label: 'さんずい（氵）' },
        { glyph: '由', label: 'ユ（音）' }
      ],
      illustrationSvg: '<g data-origin-fit="1" transform="translate(23.5614 23.3469) scale(0.78 0.8288)">' + ABURA_SVG + '</g>'}
  );
})();
