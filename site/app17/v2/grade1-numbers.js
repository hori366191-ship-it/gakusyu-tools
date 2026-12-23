/* app17 v2 小1 数・位置・大小（バッチ 1-3: 20字）
 * 象形: 四・六・八・九・円・中・大・小
 * 指事: 一・二・三・五・七・十・百・千・上・下
 * 会意: 左・右
 * 各字の最古古文字（甲骨文・小篆）の姿勢・シルエットに一致させた図鑑トーンSVG。
 * 統一パレット（和紙 / 木・土 / 金・わら / 太陽・朱 / 藍 / 肌 / 葉）＋墨線 #3a332c。
 */
window.APP17_V2_ITEMS = window.APP17_V2_ITEMS || [];

(function () {
  'use strict';

  /* =========================================================
     共通パーツ: 算木（木の棒）・朱の数珠玉・きらめき
     ========================================================= */
  function rod(d, w) {
    var hl = Math.max(2.6, w * 0.24).toFixed(1);
    return (
      '<path d="' + d + '" fill="none" stroke="#3a332c" stroke-width="' + (w + 9) + '"/>' +
      '<path d="' + d + '" fill="none" stroke="#d4ab82" stroke-width="' + w + '"/>' +
      '<path d="' + d + '" fill="none" stroke="#fae39e" stroke-width="' + hl + '"/>'
    );
  }

  function rodDark(d, w) {
    var hl = Math.max(2.4, w * 0.22).toFixed(1);
    return (
      '<path d="' + d + '" fill="none" stroke="#3a332c" stroke-width="' + (w + 9) + '"/>' +
      '<path d="' + d + '" fill="none" stroke="#9e6d43" stroke-width="' + w + '"/>' +
      '<path d="' + d + '" fill="none" stroke="#d4ab82" stroke-width="' + hl + '"/>'
    );
  }

  function bead(cx, cy, r) {
    var hx = (cx - r * 0.28).toFixed(1);
    var hy = (cy - r * 0.32).toFixed(1);
    var hr = (r * 0.3).toFixed(1);
    var sw = Math.max(1.6, r * 0.18).toFixed(1);
    return (
      '<circle cx="' + cx + '" cy="' + cy + '" r="' + r + '" fill="#e36846" stroke="#3a332c" stroke-width="3.2"/>' +
      '<circle cx="' + hx + '" cy="' + hy + '" r="' + hr + '" fill="#f8b195"/>' +
      '<path d="M ' + (cx + r * 0.2).toFixed(1) + ' ' + (cy + r * 0.5).toFixed(1) +
        ' C ' + (cx + r * 0.62).toFixed(1) + ' ' + (cy + r * 0.3).toFixed(1) +
        ' ' + (cx + r * 0.66).toFixed(1) + ' ' + (cy - r * 0.05).toFixed(1) +
        ' ' + (cx + r * 0.5).toFixed(1) + ' ' + (cy - r * 0.3).toFixed(1) +
        '" fill="none" stroke="#b34224" stroke-width="' + sw + '"/>'
    );
  }

  function sparkle(cx, cy, s) {
    var k = +(s * 0.26).toFixed(1);
    var pts = [
      [cx, cy - s], [cx + k, cy - k], [cx + s, cy], [cx + k, cy + k],
      [cx, cy + s], [cx - k, cy + k], [cx - s, cy], [cx - k, cy - k]
    ];
    return '<path d="M ' + pts.map(function (p) { return p[0] + ' ' + p[1]; }).join(' L ') +
      ' Z" fill="#fdfaf3" stroke="#3a332c" stroke-width="2.2"/>';
  }

  function skinLayers(paths, w) {
    var ink = '';
    var fill = '';
    var hl = '';
    paths.forEach(function (d) {
      ink += '<path d="' + d + '" fill="none" stroke="#3a332c" stroke-width="' + (w + 9) + '"/>';
    });
    paths.forEach(function (d) {
      fill += '<path d="' + d + '" fill="none" stroke="#f4dec2" stroke-width="' + w + '"/>';
    });
    paths.forEach(function (d) {
      hl += '<path d="' + d + '" fill="none" stroke="#fff6e8" stroke-width="' + (w * 0.26).toFixed(1) + '"/>';
    });
    return ink + fill + hl;
  }

  /* =========================================================
     一 — 一本の算木（甲骨文「一」の横画に一致）＋朱の珠ひとつ
     ========================================================= */
  var ICHI_SVG = [
    '<g stroke-linecap="round" stroke-linejoin="round">',
    '  <!-- 一本の横木 -->',
    '  ' + rod('M 21 100 C 62 88 138 112 179 100', 13),
    '  <path d="M 38 100 C 50 98 60 98 70 99" fill="none" stroke="#9e6d43" stroke-width="2.6"/>',
    '  <path d="M 130 103 C 142 104 152 104 162 102" fill="none" stroke="#9e6d43" stroke-width="2.6"/>',
    '</g>'
  ].join('');

  /* =========================================================
     二 — 二本の算木（甲骨文「二」の二横画に一致）＋朱の珠ふたつ
     ========================================================= */
  var NI_SVG = [
    '<g stroke-linecap="round" stroke-linejoin="round">',
    '  <!-- 上の横木 -->',
    '  ' + rod('M 20 73 C 58 67 140 62 180 60', 15),
    '  <path d="M 34 72 C 46 70 56 69 66 68" fill="none" stroke="#9e6d43" stroke-width="2.6"/>',
    '  <path d="M 130 66 C 142 64 152 63 162 62" fill="none" stroke="#9e6d43" stroke-width="2.6"/>',
    '  <!-- 下の横木 -->',
    '  ' + rod('M 20 140 C 58 136 140 129 180 127', 15),
    '  <path d="M 34 139 C 46 137 56 136 68 135" fill="none" stroke="#9e6d43" stroke-width="2.6"/>',
    '  <path d="M 134 132 C 146 131 156 130 166 129" fill="none" stroke="#9e6d43" stroke-width="2.6"/>',
    '</g>'
  ].join('');

  /* =========================================================
     三 — 三本の算木（甲骨文「三」の三横画に一致）＋朱の珠みっつ
     ========================================================= */
  var SAN_SVG = [
    '<g stroke-linecap="round" stroke-linejoin="round">',
    '  <!-- 上の横木 -->',
    '  ' + rod('M 34 52 C 66 46 136 40 166 39', 15),
    '  <path d="M 46 50 C 58 48 68 47 78 46" fill="none" stroke="#9e6d43" stroke-width="2.5"/>',
    '  <path d="M 126 44 C 138 43 146 42 156 42" fill="none" stroke="#9e6d43" stroke-width="2.5"/>',
    '  <!-- 中の横木 -->',
    '  ' + rod('M 26 108 C 60 104 140 94 174 92', 15),
    '  <path d="M 40 106 C 52 105 62 104 72 103" fill="none" stroke="#9e6d43" stroke-width="2.5"/>',
    '  <path d="M 132 98 C 144 97 152 96 162 95" fill="none" stroke="#9e6d43" stroke-width="2.5"/>',
    '  <!-- 下の横木 -->',
    '  ' + rod('M 22 162 C 58 158 146 148 178 144', 15),
    '  <path d="M 34 161 C 46 160 58 159 68 158" fill="none" stroke="#9e6d43" stroke-width="2.5"/>',
    '  <path d="M 136 152 C 148 151 158 150 168 148" fill="none" stroke="#9e6d43" stroke-width="2.5"/>',
    '</g>'
  ].join('');

  /* =========================================================
     四 — 四本の横木（もとの字「亖」の四横画に一致）
     ========================================================= */
  var SHI_SVG = [
    '<g stroke-linecap="round" stroke-linejoin="round">',
    '  <!-- 一段目 -->',
    '  ' + rod('M 38 48 C 70 44 128 44 160 46', 14),
    '  <!-- 二段目 -->',
    '  ' + rod('M 30 88 C 66 84 136 84 168 86', 14),
    '  <!-- 三段目 -->',
    '  ' + rod('M 34 128 C 68 124 134 124 166 126', 14),
    '  <!-- 四段目 -->',
    '  ' + rod('M 32 166 C 64 162 130 162 162 164', 14),
    '  <path d="M 44 49 C 52 48 60 48 68 48" fill="none" stroke="#9e6d43" stroke-width="2.4"/>',
    '  <path d="M 132 47 C 140 47 146 47 154 48" fill="none" stroke="#9e6d43" stroke-width="2.4"/>',
    '  <path d="M 40 89 C 48 88 56 88 64 88" fill="none" stroke="#9e6d43" stroke-width="2.4"/>',
    '  <path d="M 138 87 C 146 87 152 87 160 88" fill="none" stroke="#9e6d43" stroke-width="2.4"/>',
    '  <path d="M 44 129 C 52 128 60 128 68 128" fill="none" stroke="#9e6d43" stroke-width="2.4"/>',
    '  <path d="M 140 127 C 148 127 154 127 160 128" fill="none" stroke="#9e6d43" stroke-width="2.4"/>',
    '  <path d="M 42 167 C 50 166 58 166 66 166" fill="none" stroke="#9e6d43" stroke-width="2.4"/>',
    '  <path d="M 134 165 C 142 165 148 165 154 166" fill="none" stroke="#9e6d43" stroke-width="2.4"/>',
    '</g>'
  ].join('');

  /* =========================================================
     五 — 上下の横木と交差する二本の算木（甲骨文「五」の骨格に一致）
     ========================================================= */
  var GO_SVG = [
    '<g stroke-linecap="round" stroke-linejoin="round">',
    '  <!-- 上の横木 -->',
    '  ' + rod('M 48 35 C 74 27 126 25 152 30', 15),
    '  <!-- 下の横木 -->',
    '  ' + rod('M 48 165 C 74 173 126 175 152 170', 15),
    '  <!-- 交差する二本の算木（X） -->',
    '  ' + rodDark('M 62 34 C 86 72 118 122 141 166', 13),
    '  ' + rodDark('M 138 34 C 114 72 82 122 59 166', 13),
    '  <!-- 交差を留める金の紐 -->',
    '  <rect x="89" y="89" width="28" height="20" rx="9" fill="#e8b84b" stroke="#3a332c" stroke-width="4"/>',
    '  <path d="M 95 95 C 100 98 106 98 111 95" fill="none" stroke="#fae39e" stroke-width="3"/>',
    '  <path d="M 103 109 C 100 117 96 121 90 125" fill="none" stroke="#3a332c" stroke-width="5"/>',
    '  <path d="M 103 109 C 106 117 110 121 116 125" fill="none" stroke="#3a332c" stroke-width="5"/>',
    '  <path d="M 103 109 C 100 117 96 121 90 125" fill="none" stroke="#e8b84b" stroke-width="2.6"/>',
    '  <path d="M 103 109 C 106 117 110 121 116 125" fill="none" stroke="#e8b84b" stroke-width="2.6"/>',
    '</g>'
  ].join('');

  /* =========================================================
     六 — 屋根と二本の柱の小屋（甲骨文「六」の屋根形に一致）
     ========================================================= */
  var ROKU_SVG = [
    '<g stroke-linecap="round" stroke-linejoin="round">',
    '  <!-- 二本の柱（小屋の脚） -->',
    '  ' + rodDark('M 68 86 C 64 114 58 142 54 170', 13),
    '  ' + rodDark('M 134 90 C 138 118 143 144 146 170', 13),
    '  <!-- 茅葺きの屋根（∧形） -->',
    '  <path d="M 100 24 C 82 44 56 74 36 94" fill="none" stroke="#3a332c" stroke-width="26"/>',
    '  <path d="M 100 24 C 118 44 144 76 164 98" fill="none" stroke="#3a332c" stroke-width="26"/>',
    '  <path d="M 100 24 C 82 44 56 74 36 94" fill="none" stroke="#e8b84b" stroke-width="17"/>',
    '  <path d="M 100 24 C 118 44 144 76 164 98" fill="none" stroke="#e8b84b" stroke-width="17"/>',
    '  <path d="M 98 28 C 82 46 58 74 40 92" fill="none" stroke="#fae39e" stroke-width="4.5"/>',
    '  <path d="M 102 28 C 118 46 142 76 160 96" fill="none" stroke="#fae39e" stroke-width="4.5"/>',
    '  <!-- 茅の束ね目 -->',
    '  <path d="M 78 58 C 76 63 74 67 72 70" fill="none" stroke="#b58524" stroke-width="2.8"/>',
    '  <path d="M 62 76 C 60 81 58 85 56 88" fill="none" stroke="#b58524" stroke-width="2.8"/>',
    '  <path d="M 122 58 C 124 63 126 67 128 70" fill="none" stroke="#b58524" stroke-width="2.8"/>',
    '  <path d="M 138 78 C 140 82 142 86 144 90" fill="none" stroke="#b58524" stroke-width="2.8"/>',
    '  <!-- 頂点の結び紐 -->',
    '  <path d="M 91 34 C 97 38 103 38 109 34" fill="none" stroke="#3a332c" stroke-width="6"/>',
    '  <path d="M 91 34 C 97 38 103 38 109 34" fill="none" stroke="#b58524" stroke-width="3"/>',
    '  <!-- 軒先の垂れ茅 -->',
    '  <path d="M 38 95 C 35 98 33 100 32 103" fill="none" stroke="#3a332c" stroke-width="6.5"/>',
    '  <path d="M 38 95 C 35 98 33 100 32 103" fill="none" stroke="#e8b84b" stroke-width="3.4"/>',
    '  <path d="M 162 100 C 165 103 167 105 168 108" fill="none" stroke="#3a332c" stroke-width="6.5"/>',
    '  <path d="M 162 100 C 165 103 167 105 168 108" fill="none" stroke="#e8b84b" stroke-width="3.4"/>',
    '  ' + sparkle(50, 46, 4.5),
    '  ' + sparkle(154, 56, 4.5),
    '</g>'
  ].join('');

  /* =========================================================
     七 — 縦木と横木の交差（甲骨文「七」の切断の印・十字形に一致）
     ========================================================= */
  var SHICHI_SVG = [
    '<g stroke-linecap="round" stroke-linejoin="round">',
    '  <!-- 縦木 -->',
    '  ' + rod('M 105 24 C 102 68 102 126 104 172', 14),
    '  <path d="M 102 40 C 101 50 101 60 101 70" fill="none" stroke="#9e6d43" stroke-width="2.5"/>',
    '  <path d="M 104 146 C 104 154 104 162 105 168" fill="none" stroke="#9e6d43" stroke-width="2.5"/>',
    '  <!-- 横木 -->',
    '  ' + rod('M 22 102 C 60 100 140 100 178 99', 15),
    '  <path d="M 34 102 C 44 101 54 101 64 101" fill="none" stroke="#9e6d43" stroke-width="2.5"/>',
    '  <path d="M 144 100 C 154 100 162 100 170 100" fill="none" stroke="#9e6d43" stroke-width="2.5"/>',
    '  <!-- 交差を留める金の紐 -->',
    '  <rect x="88" y="91" width="30" height="20" rx="9" fill="#e8b84b" stroke="#3a332c" stroke-width="4"/>',
    '  <path d="M 94 97 C 100 100 106 100 112 97" fill="none" stroke="#fae39e" stroke-width="3"/>',
    '  ' + sparkle(64, 56, 4.2),
    '  ' + sparkle(142, 152, 4.2),
    '</g>'
  ].join('');

  /* =========================================================
     八 — 左右に分かれ開く二本の線（甲骨文「八」の二画に一致）
     ========================================================= */
  var HACHI_SVG = [
    '<g stroke-linecap="round" stroke-linejoin="round">',
    '  <!-- 左の木（外へ反る） -->',
    '  ' + rod('M 64 28 C 72 58 74 88 68 112 C 62 138 54 158 50 172', 15),
    '  <!-- 右の木（外へ反る） -->',
    '  ' + rod('M 136 28 C 128 58 124 88 128 112 C 134 138 142 158 146 172', 15),
    '  <!-- 木目 -->',
    '  <path d="M 67 66 C 68 76 68 86 66 96" fill="none" stroke="#9e6d43" stroke-width="2.5"/>',
    '  <path d="M 133 66 C 132 76 132 86 134 96" fill="none" stroke="#9e6d43" stroke-width="2.5"/>',
    '  <path d="M 60 140 C 58 148 56 154 54 160" fill="none" stroke="#9e6d43" stroke-width="2.5"/>',
    '  <path d="M 140 140 C 142 148 144 154 146 160" fill="none" stroke="#9e6d43" stroke-width="2.5"/>',
    '</g>'
  ].join('');

  /* =========================================================
     九 — ひじを曲げた腕と手（甲骨文「九」の骨格に一致）
     ========================================================= */
  var KYU_SVG = [
    '<g stroke-linecap="round" stroke-linejoin="round">',
    '  <!-- ひじを曲げた腕と手（甲骨文「九」の骨格に一致） -->',
    '  <!-- 上腕（肩からひじへ） -->',
    '  <path d="M 140 38 C 120 60 98 88 76 124" fill="none" stroke="#3a332c" stroke-width="34"/>',
    '  <path d="M 140 38 C 120 60 98 88 76 124" fill="none" stroke="#f4dec2" stroke-width="23"/>',
    '  <path d="M 134 46 C 116 66 98 90 82 118" fill="none" stroke="#fff6e8" stroke-width="5.5" opacity="0.9"/>',
    '  <!-- 前腕（ひじから手首へ） -->',
    '  <path d="M 76 124 C 94 152 128 156 146 130 C 152 120 154 108 152 96" fill="none" stroke="#3a332c" stroke-width="34"/>',
    '  <path d="M 76 124 C 94 152 128 156 146 130 C 152 120 154 108 152 96" fill="none" stroke="#f4dec2" stroke-width="23"/>',
    '  <path d="M 88 138 C 106 148 128 146 140 130" fill="none" stroke="#d6b692" stroke-width="4"/>',
    '  <!-- ひじのしわ -->',
    '  <path d="M 86 118 C 98 122 108 118 114 108" fill="none" stroke="#d6b692" stroke-width="3.4"/>',
    '  <!-- 手のひら -->',
    '  <circle cx="152" cy="86" r="18" fill="#f4dec2" stroke="#3a332c" stroke-width="5"/>',
    '  <!-- 五本の指 -->',
    '  <path d="M 141 76 C 134 64 128 54 124 44" fill="none" stroke="#3a332c" stroke-width="17"/>',
    '  <path d="M 141 76 C 134 64 128 54 124 44" fill="none" stroke="#f4dec2" stroke-width="9"/>',
    '  <path d="M 149 72 C 146 58 145 48 146 36" fill="none" stroke="#3a332c" stroke-width="17"/>',
    '  <path d="M 149 72 C 146 58 145 48 146 36" fill="none" stroke="#f4dec2" stroke-width="9"/>',
    '  <path d="M 158 74 C 162 62 168 52 176 44" fill="none" stroke="#3a332c" stroke-width="17"/>',
    '  <path d="M 158 74 C 162 62 168 52 176 44" fill="none" stroke="#f4dec2" stroke-width="9"/>',
    '  <path d="M 165 84 C 174 80 182 78 188 78" fill="none" stroke="#3a332c" stroke-width="16"/>',
    '  <path d="M 165 84 C 174 80 182 78 188 78" fill="none" stroke="#f4dec2" stroke-width="8.5"/>',
    '  <path d="M 139 94 C 130 96 120 100 112 106" fill="none" stroke="#3a332c" stroke-width="16"/>',
    '  <path d="M 139 94 C 130 96 120 100 112 106" fill="none" stroke="#f4dec2" stroke-width="8.5"/>',
    '  <!-- ひじの丸みハイライト -->',
    '  <path d="M 68 120 C 74 126 80 130 88 132" fill="none" stroke="#fff6e8" stroke-width="4"/>',
    '  ' + sparkle(48, 62, 4.2),
    '  ' + sparkle(174, 150, 4.2),
    '</g>'
  ].join('');

  /* =========================================================
     十 — 縦の棒1本（甲骨文「十」の縦画「｜」に一致）
     ========================================================= */
  var JU_SVG = [
    '<g stroke-linecap="round" stroke-linejoin="round">',
    '  <!-- 縦の棒1本（10のまとまりを表す） -->',
    '  ' + rod('M 100 25 C 88 70 112 130 100 175', 11),
    '  <path d="M 97 48 C 96 60 97 72 97 84" fill="none" stroke="#9e6d43" stroke-width="2.6"/>',
    '  <path d="M 101 126 C 102 136 102 146 101 154" fill="none" stroke="#9e6d43" stroke-width="2.6"/>',
    '</g>'
  ].join('');

  /* =========================================================
     百 — 横木に吊るした穀物袋（甲骨文「百」の袋と三角の骨格に一致）
     ========================================================= */
  var HYAKU_SVG = [
    '<g stroke-linecap="round" stroke-linejoin="round">',
    '  <!-- 上の横木 -->',
    '  ' + rod('M 34 30 C 60 24 140 26 166 32', 13),
    '  <!-- 穀物袋（涙型の袋） -->',
    '  <path d="M 80 44 C 66 76 56 106 60 132 C 64 156 84 174 101 182 C 119 174 140 156 145 132 C 151 104 142 74 122 44 Z" fill="#f4dec2" stroke="#3a332c" stroke-width="5.5"/>',
    '  <path d="M 77 62 C 69 88 65 112 69 134 C 73 150 84 164 94 172" fill="none" stroke="#fff6e8" stroke-width="6"/>',
    '  <path d="M 127 64 C 137 90 139 114 135 136 C 131 152 120 166 110 174" fill="none" stroke="#d6b692" stroke-width="5"/>',
    '  <!-- 袋の結び目（金の紐） -->',
    '  <rect x="82" y="42" width="36" height="12" rx="6" fill="#e8b84b" stroke="#3a332c" stroke-width="4"/>',
    '  <path d="M 88 48 C 95 51 105 51 112 48" fill="none" stroke="#fae39e" stroke-width="2.8"/>',
    '  <!-- 袋の三角文様（甲骨文「百」の山形＋横線） -->',
    '  <path d="M 100 86 L 72 140 M 100 86 L 128 140" fill="none" stroke="#3a332c" stroke-width="6"/>',
    '  <path d="M 64 140 C 86 143 114 143 136 140" fill="none" stroke="#3a332c" stroke-width="6"/>',
    '  <path d="M 100 86 L 72 140 M 100 86 L 128 140" fill="none" stroke="#e8b84b" stroke-width="2.4" stroke-dasharray="5 4"/>',
    '  <path d="M 64 140 C 86 143 114 143 136 140" fill="none" stroke="#e8b84b" stroke-width="2.4" stroke-dasharray="5 4"/>',
    '  <!-- 袋の底にたまった黄金の穀粒 -->',
    '  <ellipse cx="86" cy="156" rx="5" ry="3.2" transform="rotate(-24 86 156)" fill="#e8b84b" stroke="#3a332c" stroke-width="2"/>',
    '  <ellipse cx="100" cy="152" rx="5" ry="3.2" fill="#e8b84b" stroke="#3a332c" stroke-width="2"/>',
    '  <ellipse cx="114" cy="156" rx="5" ry="3.2" transform="rotate(24 114 156)" fill="#e8b84b" stroke="#3a332c" stroke-width="2"/>',
    '  <ellipse cx="93" cy="168" rx="4.6" ry="3" transform="rotate(-12 93 168)" fill="#fae39e" stroke="#3a332c" stroke-width="2"/>',
    '  <ellipse cx="108" cy="168" rx="4.6" ry="3" transform="rotate(12 108 168)" fill="#fae39e" stroke="#3a332c" stroke-width="2"/>',
    '  ' + sparkle(46, 56, 4.5),
    '  ' + sparkle(158, 60, 4.2),
    '</g>'
  ].join('');

  /* =========================================================
     千 — 人の形の木と横木（甲骨文「千」の人＋横線に一致）
     ========================================================= */
  var SEN_SVG = [
    '<g stroke-linecap="round" stroke-linejoin="round">',
    '  <!-- 斜めに垂れる木（人の左画） -->',
    '  ' + rod('M 116 26 C 98 50 78 74 58 94', 13),
    '  <!-- 曲がって立つ木（人の右画〜胴） -->',
    '  ' + rod('M 118 26 C 132 46 134 66 122 86 C 114 100 112 110 112 124 C 111 142 111 158 112 172', 14),
    '  <!-- 横木 -->',
    '  ' + rodDark('M 54 122 C 90 120 134 118 170 116', 13),
    '  <!-- 交差を留める金の紐と朱の珠 -->',
    '  <rect x="99" y="110" width="26" height="18" rx="8" fill="#e8b84b" stroke="#3a332c" stroke-width="4"/>',
    '  <path d="M 104 115 C 109 118 115 118 120 115" fill="none" stroke="#fae39e" stroke-width="2.8"/>',
    '  ' + bead(112, 119, 7.8),
    '  <!-- 木目 -->',
    '  <path d="M 92 56 C 88 62 84 68 80 74" fill="none" stroke="#9e6d43" stroke-width="2.5"/>',
    '  <path d="M 66 130 C 62 136 58 142 54 148" fill="none" stroke="#d4ab82" stroke-width="2.4"/>',
    '  <path d="M 142 126 C 146 132 150 138 152 144" fill="none" stroke="#d4ab82" stroke-width="2.4"/>',
    '  ' + sparkle(48, 48, 4.5),
    '  ' + sparkle(156, 76, 4.5),
    '</g>'
  ].join('');

  /* =========================================================
     円（圓） — 小篆「圓」の丸い囲み（囗）と丸い器（員）
     ========================================================= */
  var EN_SVG = [
    '<g stroke-linecap="round" stroke-linejoin="round">',
    '  <!-- 丸い囲み（囗） -->',
    '  <circle cx="100" cy="100" r="82" fill="#fae39e" stroke="#3a332c" stroke-width="5.5"/>',
    '  <circle cx="100" cy="100" r="68" fill="#fff6e8" stroke="#3a332c" stroke-width="4.5"/>',
    '  <path d="M 48 62 C 58 42 78 28 100 24" fill="none" stroke="#ffffff" stroke-width="5"/>',
    '  <!-- 上の丸い口（員の口） -->',
    '  <circle cx="100" cy="66" r="22" fill="#e8b84b" stroke="#3a332c" stroke-width="4.6"/>',
    '  <circle cx="100" cy="66" r="11" fill="#fff6e8" stroke="#3a332c" stroke-width="3.6"/>',
    '  <!-- 下の丸い器（貝・鼎の丸い形） -->',
    '  <ellipse cx="100" cy="126" rx="34" ry="28" fill="#e8b84b" stroke="#3a332c" stroke-width="4.8"/>',
    '  <path d="M 74 120 C 86 114 114 114 126 120" fill="none" stroke="#b58524" stroke-width="4"/>',
    '  <path d="M 76 134 C 88 140 112 140 124 134" fill="none" stroke="#b58524" stroke-width="4"/>',
    '  <path d="M 78 112 C 86 108 94 106 102 106" fill="none" stroke="#fae39e" stroke-width="3.4"/>',
    '  <!-- 器の足（丸い支え） -->',
    '  <path d="M 84 150 L 80 164" fill="none" stroke="#3a332c" stroke-width="11"/>',
    '  <path d="M 84 150 L 80 164" fill="none" stroke="#e8b84b" stroke-width="5"/>',
    '  <path d="M 116 150 L 120 164" fill="none" stroke="#3a332c" stroke-width="11"/>',
    '  <path d="M 116 150 L 120 164" fill="none" stroke="#e8b84b" stroke-width="5"/>',
    '  <!-- きらめき -->',
    '  ' + sparkle(164, 42, 5),
    '  ' + sparkle(44, 154, 4.2),
    '</g>'
  ].join('');

  /* =========================================================
     上 — 大地の梁と、その上に置かれた目印（甲骨文「上」の骨格に一致）
     ========================================================= */
  var JO_SVG = [
    '<g stroke-linecap="round" stroke-linejoin="round">',
    '  <!-- 大地の梁（長い下の横木） -->',
    '  ' + rodDark('M 24 132 C 66 130 134 122 176 112', 16),
    '  <path d="M 38 133 C 50 132 62 131 74 129" fill="none" stroke="#d4ab82" stroke-width="2.6"/>',
    '  <path d="M 124 120 C 138 117 150 115 162 113" fill="none" stroke="#d4ab82" stroke-width="2.6"/>',
    '  <!-- 大地の若草 -->',
    '  <path d="M 62 116 C 60 108 57 104 53 102 C 59 106 62 110 64 115 Z" fill="#68a365" stroke="#3a332c" stroke-width="2.6"/>',
    '  <path d="M 64 116 C 66 109 69 106 73 105 C 68 109 66 112 66 116 Z" fill="#68a365" stroke="#3a332c" stroke-width="2.6"/>',
    '  <path d="M 142 106 C 140 98 137 94 133 92 C 139 96 142 100 144 105 Z" fill="#68a365" stroke="#3a332c" stroke-width="2.6"/>',
    '  <path d="M 144 106 C 146 99 149 96 153 95 C 148 99 146 102 146 106 Z" fill="#68a365" stroke="#3a332c" stroke-width="2.6"/>',
    '  <!-- 上に置かれた短い目印 -->',
    '  ' + rod('M 46 84 C 64 80 96 74 120 70', 15),
    '  <path d="M 56 83 C 64 81 72 80 80 78" fill="none" stroke="#9e6d43" stroke-width="2.5"/>',
    '  ' + bead(82, 77, 9.5),
    '  <!-- 上向きの金の矢印 -->',
    '  <path d="M 90 104 L 104 90 L 118 104" fill="none" stroke="#3a332c" stroke-width="11"/>',
    '  <path d="M 90 104 L 104 90 L 118 104" fill="none" stroke="#e8b84b" stroke-width="5.5"/>',
    '  ' + sparkle(150, 62, 4.5),
    '  ' + sparkle(38, 60, 4.2),
    '</g>'
  ].join('');

  /* =========================================================
     下 — 天井の梁と、その下に置かれた目印（甲骨文「下」の骨格に一致）
     ========================================================= */
  var KA_SVG = [
    '<g stroke-linecap="round" stroke-linejoin="round">',
    '  <!-- 天井の梁（反り上がる上の横木） -->',
    '  ' + rodDark('M 24 116 C 54 92 140 86 176 108', 16),
    '  <path d="M 40 110 C 52 100 66 94 80 92" fill="none" stroke="#d4ab82" stroke-width="2.6"/>',
    '  <path d="M 126 92 C 140 94 152 98 162 102" fill="none" stroke="#d4ab82" stroke-width="2.6"/>',
    '  <!-- 梁の留め金 -->',
    '  <circle cx="54" cy="101" r="3.2" fill="#b58524" stroke="#3a332c" stroke-width="2.4"/>',
    '  <circle cx="100" cy="88" r="3.2" fill="#b58524" stroke="#3a332c" stroke-width="2.4"/>',
    '  <circle cx="148" cy="96" r="3.2" fill="#b58524" stroke="#3a332c" stroke-width="2.4"/>',
    '  <!-- 下に置かれた短い目印 -->',
    '  ' + rod('M 60 146 C 80 144 112 140 132 137', 15),
    '  <path d="M 70 145 C 78 144 86 143 94 141" fill="none" stroke="#9e6d43" stroke-width="2.5"/>',
    '  ' + bead(97, 140, 9.5),
    '  <!-- 下向きの金の矢印 -->',
    '  <path d="M 86 112 L 100 126 L 114 112" fill="none" stroke="#3a332c" stroke-width="11"/>',
    '  <path d="M 86 112 L 100 126 L 114 112" fill="none" stroke="#e8b84b" stroke-width="5.5"/>',
    '  ' + sparkle(152, 154, 4.5),
    '  ' + sparkle(38, 148, 4.2),
    '</g>'
  ].join('');

  /* =========================================================
     左 — 左手（甲骨文「左」の手の骨格に一致、藍の腕輪）
     ========================================================= */
  var HIDARI_SVG = [
    '<g stroke-linecap="round" stroke-linejoin="round">',
    '  <!-- 手のひらと指（甲骨文「左」の骨格） -->',
    '  ' + skinLayers([
        'M 100 30 C 96 56 91 82 85 106 C 77 132 68 152 62 170',
        'M 94 100 C 102 90 110 78 118 64',
        'M 96 108 C 104 122 112 138 118 152'
      ], 18),
    '  <!-- 指先のつめ -->',
    '  <ellipse cx="115" cy="69" rx="3.2" ry="4.6" transform="rotate(34 115 69)" fill="#fff6e8" stroke="#3a332c" stroke-width="2.2"/>',
    '  <ellipse cx="115" cy="147" rx="3.2" ry="4.6" transform="rotate(-34 115 147)" fill="#fff6e8" stroke="#3a332c" stroke-width="2.2"/>',
    '  <!-- 手のひらのしわ -->',
    '  <path d="M 90 96 C 95 100 99 106 100 114" fill="none" stroke="#d6b692" stroke-width="3"/>',
    '  <path d="M 82 116 C 88 120 93 124 96 130" fill="none" stroke="#d6b692" stroke-width="3"/>',
    '  <!-- 藍の腕輪 -->',
    '  <rect x="-12" y="-5.5" width="24" height="11" rx="5.5" transform="translate(74 146) rotate(20)" fill="#4d7ea8" stroke="#3a332c" stroke-width="3.6"/>',
    '  <path d="M -7 -2 L 7 -2" transform="translate(74 146) rotate(20)" fill="none" stroke="#9fc3e0" stroke-width="2.6"/>',
    '  <!-- 手の甲の小さな朱のしるし -->',
    '  <circle cx="92" cy="72" r="4.2" fill="#e36846" stroke="#3a332c" stroke-width="2.6"/>',
    '  ' + sparkle(56, 52, 4.5),
    '  ' + sparkle(136, 118, 4.2),
    '</g>'
  ].join('');

  /* =========================================================
     右 — 右手（甲骨文「右」の手の骨格に一致、朱の腕輪）
     ========================================================= */
  var MIGI_SVG = [
    '<g stroke-linecap="round" stroke-linejoin="round">',
    '  <!-- 手のひらと指（甲骨文「右」の骨格） -->',
    '  ' + skinLayers([
        'M 88 30 C 100 44 104 62 100 78 C 96 92 88 100 92 114 C 98 136 108 156 114 170',
        'M 62 74 C 72 86 82 98 92 110',
        'M 90 106 C 86 116 82 126 78 136'
      ], 18),
    '  <!-- 指先のつめ -->',
    '  <ellipse cx="65" cy="79" rx="3.2" ry="4.6" transform="rotate(-40 65 79)" fill="#fff6e8" stroke="#3a332c" stroke-width="2.2"/>',
    '  <ellipse cx="81" cy="131" rx="3" ry="4.2" transform="rotate(30 81 131)" fill="#fff6e8" stroke="#3a332c" stroke-width="2.2"/>',
    '  <!-- 手のひらのしわ -->',
    '  <path d="M 93 96 C 92 104 92 112 94 120" fill="none" stroke="#d6b692" stroke-width="3"/>',
    '  <path d="M 98 136 C 100 142 102 148 104 154" fill="none" stroke="#d6b692" stroke-width="3"/>',
    '  <!-- 朱の腕輪 -->',
    '  <rect x="-12" y="-5.5" width="24" height="11" rx="5.5" transform="translate(104 148) rotate(-22)" fill="#e36846" stroke="#3a332c" stroke-width="3.6"/>',
    '  <path d="M -7 -2 L 7 -2" transform="translate(104 148) rotate(-22)" fill="none" stroke="#f8b195" stroke-width="2.6"/>',
    '  <!-- 手の甲の小さな藍のしるし -->',
    '  <circle cx="101" cy="68" r="4.2" fill="#4d7ea8" stroke="#3a332c" stroke-width="2.6"/>',
    '  ' + sparkle(146, 54, 4.5),
    '  ' + sparkle(58, 118, 4.2),
    '</g>'
  ].join('');

  /* =========================================================
     中 — 旗竿に二対の吹き流しと菱形の旗（甲骨文「中」の骨格に一致）
     ========================================================= */
  var CHU_SVG = [
    '<g stroke-linecap="round" stroke-linejoin="round">',
    '  <!-- 旗竿 -->',
    '  ' + rodDark('M 84 18 C 82 62 82 124 82 178', 13),
    '  <!-- 上の吹き流し（二筋） -->',
    '  <path d="M 86 44 C 100 44 110 54 118 68 C 126 80 134 84 142 90 C 130 92 118 84 110 72 C 102 60 94 54 86 54 Z" fill="#e36846" stroke="#3a332c" stroke-width="4.4"/>',
    '  <path d="M 86 64 C 98 64 108 74 116 86 C 124 96 132 102 140 110 C 128 112 116 104 108 92 C 100 80 94 74 86 74 Z" fill="#e36846" stroke="#3a332c" stroke-width="4.4"/>',
    '  <path d="M 94 50 C 104 56 112 66 120 78" fill="none" stroke="#f8b195" stroke-width="3"/>',
    '  <path d="M 94 70 C 104 76 112 86 120 98" fill="none" stroke="#f8b195" stroke-width="3"/>',
    '  <!-- 下の吹き流し（二筋） -->',
    '  <path d="M 86 116 C 98 116 108 124 118 136 C 126 146 134 152 142 158 C 130 160 118 154 108 144 C 100 136 94 128 86 128 Z" fill="#4d7ea8" stroke="#3a332c" stroke-width="4.4"/>',
    '  <path d="M 85 144 C 96 144 106 152 116 164 C 124 174 132 180 140 184 C 128 186 116 180 106 170 C 98 162 92 156 85 156 Z" fill="#4d7ea8" stroke="#3a332c" stroke-width="4.4"/>',
    '  <path d="M 94 122 C 104 128 112 136 120 146" fill="none" stroke="#9fc3e0" stroke-width="3"/>',
    '  <path d="M 93 150 C 102 156 110 164 118 174" fill="none" stroke="#9fc3e0" stroke-width="3"/>',
    '  <!-- 旗竿に結ばれた菱形の旗（左の輪） -->',
    '  <path d="M 84 82 L 50 94 L 72 122 L 84 110 Z" fill="#fae39e" stroke="#3a332c" stroke-width="4.6"/>',
    '  <path d="M 74 92 L 62 96 L 72 108 L 78 102 Z" fill="#fff6e8" stroke="#3a332c" stroke-width="3"/>',
    '  <!-- 竿の金の結びと頂の朱の珠 -->',
    '  <rect x="74" y="86" width="20" height="12" rx="5" fill="#e8b84b" stroke="#3a332c" stroke-width="3.6"/>',
    '  ' + bead(84, 22, 8),
    '  ' + sparkle(154, 44, 4.5),
    '  ' + sparkle(160, 122, 4.2),
    '</g>'
  ].join('');

  /* =========================================================
     大 — 手足を大きく広げて立つ人（甲骨文「大」の骨格に一致）
     ========================================================= */
  var DAI_SVG = [
    '<g stroke-linecap="round" stroke-linejoin="round">',
    '  <!-- 頭と髪 -->',
    '  <circle cx="100" cy="52" r="14" fill="#f4dec2" stroke="#3a332c" stroke-width="4.8"/>',
    '  <path d="M 86 50 C 86 34 114 34 114 50 C 108 42 92 42 86 50 Z" fill="#3a332c" stroke="#3a332c" stroke-width="3.4"/>',
    '  <circle cx="100" cy="32" r="6.5" fill="#3a332c" stroke="#3a332c" stroke-width="3.4"/>',
    '  <!-- 顔 -->',
    '  <circle cx="95" cy="53" r="1.9" fill="#3a332c"/>',
    '  <circle cx="105" cy="53" r="1.9" fill="#3a332c"/>',
    '  <path d="M 96 60 C 98 62.5 102 62.5 104 60" fill="none" stroke="#3a332c" stroke-width="2.4"/>',
    '  <circle cx="89.5" cy="58.5" r="3.4" fill="#f8b195"/>',
    '  <circle cx="110.5" cy="58.5" r="3.4" fill="#f8b195"/>',
    '  <!-- 両腕（斜め下へ大きく広げる） -->',
    '  <path d="M 90 74 C 78 82 62 94 48 104 C 42 108 46 116 54 112 C 70 104 84 92 96 84 Z" fill="#4d7ea8" stroke="#3a332c" stroke-width="4.8"/>',
    '  <circle cx="48" cy="110" r="7" fill="#f4dec2" stroke="#3a332c" stroke-width="4"/>',
    '  <path d="M 110 74 C 122 82 138 94 152 104 C 158 108 154 116 146 112 C 130 104 116 92 104 84 Z" fill="#4d7ea8" stroke="#3a332c" stroke-width="4.8"/>',
    '  <circle cx="152" cy="110" r="7" fill="#f4dec2" stroke="#3a332c" stroke-width="4"/>',
    '  <!-- 胴体 -->',
    '  <path d="M 100 66 C 110 66 115 76 115 90 C 115 106 112 120 108 130 L 92 130 C 88 120 85 106 85 90 C 85 76 90 66 100 66 Z" fill="#4d7ea8" stroke="#3a332c" stroke-width="5"/>',
    '  <path d="M 94 74 C 92 88 93 104 96 118" fill="none" stroke="#9fc3e0" stroke-width="3.6"/>',
    '  <!-- 金の帯 -->',
    '  <path d="M 87 122 C 96 126 104 126 113 122 L 112 130 C 104 134 96 134 88 130 Z" fill="#e8b84b" stroke="#3a332c" stroke-width="3.6"/>',
    '  <path d="M 92 125 C 97 127 103 127 108 125" fill="none" stroke="#fae39e" stroke-width="2.4"/>',
    '  <!-- 脚（左右に踏ん張る） -->',
    '  <path d="M 94 128 C 88 144 80 160 74 172 C 71 178 80 180 84 174 C 92 160 98 146 102 132 Z" fill="#4d7ea8" stroke="#3a332c" stroke-width="4.8"/>',
    '  <path d="M 106 128 C 112 144 120 160 126 172 C 129 178 120 180 116 174 C 108 160 102 146 98 132 Z" fill="#4d7ea8" stroke="#3a332c" stroke-width="4.8"/>',
    '  <ellipse cx="78" cy="176" rx="8.5" ry="5" fill="#f4dec2" stroke="#3a332c" stroke-width="4"/>',
    '  <ellipse cx="122" cy="176" rx="8.5" ry="5" fill="#f4dec2" stroke="#3a332c" stroke-width="4"/>',
    '  <!-- きらめき -->',
    '  ' + sparkle(46, 56, 4.5),
    '  ' + sparkle(156, 60, 4.5),
    '</g>'
  ].join('');

  /* =========================================================
     小 — 三つの小さな粒（甲骨文「小」の三つの点に一致）
     ========================================================= */
  var SHO_SVG = [
    '<g stroke-linecap="round" stroke-linejoin="round">',
    '  <!-- 左の粒 -->',
    '  <ellipse cx="46" cy="144" rx="11" ry="35" fill="#e8b84b" stroke="#3a332c" stroke-width="4.8"/>',
    '  <ellipse cx="42" cy="128" rx="3.4" ry="13" fill="#fae39e"/>',
    '  <path d="M 47 158 C 48 166 48 172 46 176" fill="none" stroke="#b58524" stroke-width="3"/>',
    '  <!-- 中央の粒（いちばん上） -->',
    '  <ellipse cx="98" cy="62" rx="11" ry="36" fill="#e8b84b" stroke="#3a332c" stroke-width="4.8"/>',
    '  <ellipse cx="94" cy="46" rx="3.4" ry="13" fill="#fae39e"/>',
    '  <path d="M 99 78 C 100 84 100 90 98 94" fill="none" stroke="#b58524" stroke-width="3"/>',
    '  <!-- 右の粒 -->',
    '  <ellipse cx="148" cy="140" rx="11" ry="34" fill="#e8b84b" stroke="#3a332c" stroke-width="4.8"/>',
    '  <ellipse cx="144" cy="124" rx="3.4" ry="12" fill="#fae39e"/>',
    '  <path d="M 149 154 C 150 160 150 166 148 170" fill="none" stroke="#b58524" stroke-width="3"/>',
    '  <!-- きらめき -->',
    '  ' + sparkle(70, 44, 4.5),
    '  ' + sparkle(124, 100, 4.2),
    '  ' + sparkle(80, 164, 4.2),
    '</g>'
  ].join('');

  /* =========================================================
     登録（小1 バッチ 1-3: 20字）
     ========================================================= */
  window.APP17_V2_ITEMS.push(
    { char: '一', mode: 'ideograph', illustrationSvg: ICHI_SVG },
    { char: '二', mode: 'ideograph', illustrationSvg: NI_SVG },
    { char: '三', mode: 'ideograph', illustrationSvg: SAN_SVG },
    { char: '四', mode: 'pictograph', illustrationSvg: SHI_SVG },
    { char: '五', mode: 'ideograph', illustrationSvg: GO_SVG },
    { char: '六', mode: 'pictograph', illustrationSvg: ROKU_SVG },
    { char: '七', mode: 'ideograph', illustrationSvg: SHICHI_SVG },
    { char: '八', mode: 'pictograph', illustrationSvg: HACHI_SVG },
    { char: '九', mode: 'pictograph', illustrationSvg: '<g transform="translate(-6.008 -21.645) scale(0.9146 1.279)">' + KYU_SVG + '</g>'},
    { char: '十', mode: 'ideograph', illustrationSvg: JU_SVG },
    /* 百（一＋白・上下配置） */
    { char: '百', mode: 'ideograph',
      components: [
        { glyph: '一', label: '横線（一）' },
        { glyph: '白', label: 'どんぐりの実（白）' }
      ],
      illustrationParts: [
        { part: '一', box: { x: 22, y: 18, w: 156, h: 34 }, preserveAspectRatio: 'none' },
        { part: '白', box: { x: 28, y: 54, w: 144, h: 140 }, preserveAspectRatio: 'none' }
      ] },
    /* 千（人＋一・人を横切る横線） */
    { char: '千', mode: 'ideograph',
      components: [
        { glyph: '人', label: '横向きに立つ人（人）' },
        { glyph: '一', label: '横線（一）' }
      ],
      illustrationParts: [
        { part: '人', box: { x: 6, y: 0, w: 188, h: 200 }, preserveAspectRatio: 'none' },
        { part: '一', box: { x: 59.5, y: 83, w: 81, h: 32 }, preserveAspectRatio: 'none' }
      ] },
    /* 円（舊字 圓: 囗＋員） */
    { char: '円', mode: 'phono',
      components: [
        { glyph: '囗', label: '丸い囲み（囗）' },
        { glyph: '員', label: '丸い器（員）' }
      ],
      illustrationSvg: EN_SVG },
    { char: '上', mode: 'ideograph', illustrationSvg: JO_SVG },
    { char: '下', mode: 'ideograph', illustrationSvg: '<g data-origin-fit="1" transform="translate(-4.2837 -7.3376) scale(1.0422 0.8833)">' + KA_SVG + '</g>'},
    { char: '左', mode: 'ideograph', illustrationSvg: '<g data-origin-fit="1" transform="translate(12.2903 -7.9936) scale(0.9151 1.0798)">' + HIDARI_SVG + '</g>'},
    { char: '右', mode: 'ideograph', illustrationSvg: '<g data-origin-fit="1" transform="translate(3.1183 -11.9743) scale(0.9484 1.1191)">' + MIGI_SVG + '</g>'},
    { char: '中', mode: 'pictograph', illustrationSvg: CHU_SVG },
    { char: '大', mode: 'pictograph', illustrationSvg: DAI_SVG },
    { char: '小', mode: 'pictograph', illustrationSvg: SHO_SVG }
  );

})();
