/* app17 v2 小4 かんむり・がけ・こころ（バッチ 4-2: 26字）
 * 形声: 完・管・関・観・願・岐・旗・機・議・泣・給・挙・漁・協・鏡・極・熊・訓
 * 会意: 官・希・季・器・共・競・軍
 * 象形: 求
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

  /* =========================================================
     完 — 部品古文字「完」: 上に屋根（宀）、下に元（二本の横棒と走る人）
     ========================================================= */
  var KAN_A_SVG = [
    '<g stroke-linecap="round" stroke-linejoin="round">',
    '  <!-- 宀: 棟に小さな飾り -->',
    '  <path d="M 100 13 C 106 19 110 27 110 37" fill="none" stroke="#3a332c" stroke-width="5.2"/>',
    '  <!-- 宀: 大きくかぶさる家の屋根 -->',
    '  <path d="M 14 70 C 30 46 60 28 92 22 C 98 21 102 21 108 22 C 140 28 170 46 186 70 C 192 80 180 88 168 80 C 150 66 128 60 100 60 C 72 60 50 66 32 80 C 20 88 8 80 14 70 Z" fill="#9e6d43" stroke="#3a332c" stroke-width="5"/>',
    '  <path d="M 36 66 C 58 44 86 33 112 34 C 130 35 148 43 162 58" fill="none" stroke="#d4ab82" stroke-width="4"/>',
    '  <!-- 元: 二本の横棒 -->',
    '  <path d="M 58 88 C 84 83 118 83 142 88" fill="none" stroke="#3a332c" stroke-width="5.6"/>',
    '  <path d="M 72 106 C 90 102 112 102 130 106" fill="none" stroke="#3a332c" stroke-width="5.6"/>',
    '  <!-- 元: 頭をのばして走る子 -->',
    '  <circle cx="100" cy="124" r="15" fill="#f4dec2" stroke="#3a332c" stroke-width="4.8"/>',
    '  <path d="M 88 137 C 78 152 66 166 52 176 C 44 182 52 191 62 187 C 80 178 96 160 100 146 Z" fill="#9fc3e0" stroke="#3a332c" stroke-width="4.6"/>',
    '  <path d="M 112 137 C 122 152 134 166 148 176 C 156 182 148 191 138 187 C 120 178 104 160 100 146 Z" fill="#9fc3e0" stroke="#3a332c" stroke-width="4.6"/>',
    '  <path d="M 92 143 C 96 141 104 141 108 143" fill="none" stroke="#4d7ea8" stroke-width="3"/>',
    '  ' + sparkle(160, 106, 4.6),
    '  ' + sparkle(38, 118, 4.2),
    '</g>'
  ].join('');

  /* =========================================================
     官 — 部品古文字「官」: 屋根（宀）の下に、くるりと巻いた役所の廊下（㠯）
     ========================================================= */
  var KAN_B_SVG = [
    '<g stroke-linecap="round" stroke-linejoin="round">',
    '  <!-- 宀: 棟の飾り -->',
    '  <path d="M 100 12 C 106 18 110 26 110 36" fill="none" stroke="#3a332c" stroke-width="5.2"/>',
    '  <!-- 宀: 広い屋根 -->',
    '  <path d="M 12 70 C 28 44 58 26 90 20 C 96 19 104 19 110 20 C 142 26 172 44 188 70 C 194 80 182 88 170 80 C 152 66 128 60 100 60 C 72 60 48 66 30 80 C 18 88 6 80 12 70 Z" fill="#9e6d43" stroke="#3a332c" stroke-width="5"/>',
    '  <path d="M 34 66 C 56 44 84 31 110 32 C 128 33 148 41 162 56" fill="none" stroke="#d4ab82" stroke-width="4"/>',
    '  <!-- 㠯: 役所のくるりと巻いた廊下 -->',
    '  <path d="M 100 70 C 100 78 100 84 96 92 C 84 104 68 112 68 130 C 68 150 82 164 100 164 C 118 164 132 150 132 130 C 132 112 116 102 102 96" fill="none" stroke="#3a332c" stroke-width="20"/>',
    '  <path d="M 100 70 C 100 78 100 84 96 92 C 84 104 68 112 68 130 C 68 150 82 164 100 164 C 118 164 132 150 132 130 C 132 112 116 102 102 96" fill="none" stroke="#d4ab82" stroke-width="10"/>',
    '  <path d="M 100 164 C 100 172 98 178 93 183" fill="none" stroke="#3a332c" stroke-width="14"/>',
    '  <path d="M 100 164 C 100 172 98 178 93 183" fill="none" stroke="#d4ab82" stroke-width="5.5"/>',
    '  <!-- 廊下の丸い窓と、底のしるし -->',
    '  <circle cx="100" cy="130" r="14" fill="#fdfaf3" stroke="#3a332c" stroke-width="3.6"/>',
    '  <circle cx="93" cy="185" r="6" fill="#b58524" stroke="#3a332c" stroke-width="4"/>',
    '  <path d="M 116 100 C 122 108 124 116 124 124" fill="none" stroke="#f4dec2" stroke-width="3.2"/>',
    '  ' + sparkle(160, 132, 4.4),
    '  ' + sparkle(34, 138, 4.0),
    '</g>'
  ].join('');

  /* =========================================================
     管 — 部品古文字「管」: 上に竹（たけかんむり）、下に官（屋根＋巻いた廊下）
     ========================================================= */
  var KAN_C_SVG = [
    '<g stroke-linecap="round" stroke-linejoin="round">',
    '  <!-- 竹: 左右にたれさがる葉 -->',
    '  <path d="M 96 9 C 90 21 78 33 60 39" fill="none" stroke="#3f7340" stroke-width="5.6"/>',
    '  <path d="M 104 9 C 110 21 122 33 140 39" fill="none" stroke="#3f7340" stroke-width="5.6"/>',
    '  <path d="M 72 21 C 56 15 38 21 28 33 C 44 41 62 39 72 31 Z" fill="#68a365" stroke="#3a332c" stroke-width="4.4"/>',
    '  <path d="M 128 21 C 144 15 162 21 172 33 C 156 41 138 39 128 31 Z" fill="#b5dcb0" stroke="#3a332c" stroke-width="4.4"/>',
    '  <path d="M 88 27 C 76 31 64 41 56 53 C 70 55 84 45 90 35 Z" fill="#b5dcb0" stroke="#3a332c" stroke-width="4.2"/>',
    '  <path d="M 112 27 C 124 31 136 41 144 53 C 130 55 116 45 110 35 Z" fill="#68a365" stroke="#3a332c" stroke-width="4.2"/>',
    '  <!-- 官: 屋根 -->',
    '  <path d="M 100 58 C 104 62 106 68 106 74" fill="none" stroke="#3a332c" stroke-width="4.6"/>',
    '  <path d="M 32 108 C 44 86 68 72 92 68 C 96 67 104 67 108 68 C 132 72 156 86 168 108 C 172 116 162 122 152 116 C 138 104 120 98 100 98 C 80 98 62 104 48 116 C 38 122 28 116 32 108 Z" fill="#9e6d43" stroke="#3a332c" stroke-width="4.8"/>',
    '  <path d="M 50 104 C 64 88 84 79 104 80 C 118 81 132 87 142 98" fill="none" stroke="#d4ab82" stroke-width="3.6"/>',
    '  <!-- 官: 巻いた廊下 -->',
    '  <path d="M 100 110 C 100 116 100 121 97 127 C 86 137 76 143 76 157 C 76 171 87 180 100 180 C 113 180 124 171 124 157 C 124 143 112 135 101 129" fill="none" stroke="#3a332c" stroke-width="16"/>',
    '  <path d="M 100 110 C 100 116 100 121 97 127 C 86 137 76 143 76 157 C 76 171 87 180 100 180 C 113 180 124 171 124 157 C 124 143 112 135 101 129" fill="none" stroke="#d4ab82" stroke-width="8"/>',
    '  <circle cx="100" cy="157" r="9" fill="#fdfaf3" stroke="#3a332c" stroke-width="3.2"/>',
    '  <circle cx="100" cy="187" r="6" fill="#b58524" stroke="#3a332c" stroke-width="3.6"/>',
    '  ' + sparkle(170, 152, 4.0),
    '  ' + sparkle(28, 148, 3.8),
    '</g>'
  ].join('');

  /* =========================================================
     関 — 部品古文字「関」: 大きな門扉（門）の中央に、とじ具の关
     ========================================================= */
  var KAN_D_SVG = [
    '<g stroke-linecap="round" stroke-linejoin="round">',
    '  <!-- 門: 左右の分厚い扉 -->',
    '  <rect x="16" y="26" width="72" height="158" rx="10" fill="#d4ab82" stroke="#3a332c" stroke-width="5"/>',
    '  <rect x="112" y="26" width="72" height="158" rx="10" fill="#d4ab82" stroke="#3a332c" stroke-width="5"/>',
    '  <!-- 扉の板 -->',
    '  <rect x="30" y="42" width="44" height="54" rx="6" fill="#9e6d43" stroke="#3a332c" stroke-width="4.2"/>',
    '  <rect x="126" y="42" width="44" height="54" rx="6" fill="#9e6d43" stroke="#3a332c" stroke-width="4.2"/>',
    '  <rect x="30" y="112" width="44" height="56" rx="6" fill="#9e6d43" stroke="#3a332c" stroke-width="4.2"/>',
    '  <rect x="126" y="112" width="44" height="56" rx="6" fill="#9e6d43" stroke="#3a332c" stroke-width="4.2"/>',
    '  <!-- 取っ手の金環 -->',
    '  <circle cx="86" cy="104" r="7" fill="#e8b84b" stroke="#3a332c" stroke-width="3.4"/>',
    '  <circle cx="114" cy="104" r="7" fill="#e8b84b" stroke="#3a332c" stroke-width="3.4"/>',
    '  <!-- 門のひさし -->',
    '  <path d="M 8 26 C 32 15 68 10 100 10 C 132 10 168 15 192 26 C 194 30 192 34 188 34 L 12 34 C 8 34 6 30 8 26 Z" fill="#b58524" stroke="#3a332c" stroke-width="4.6"/>',
    '  <!-- 关: 門をとじる横棒と交差した糸 -->',
    '  <path d="M 76 62 C 88 57 112 57 124 62" fill="none" stroke="#3a332c" stroke-width="5"/>',
    '  <path d="M 80 80 C 92 75 108 75 120 80" fill="none" stroke="#3a332c" stroke-width="5"/>',
    '  <path d="M 100 56 C 98 86 98 122 100 152" fill="none" stroke="#3a332c" stroke-width="6"/>',
    '  <path d="M 100 100 C 90 120 80 138 68 154" fill="none" stroke="#3a332c" stroke-width="5"/>',
    '  <path d="M 100 100 C 110 120 120 138 132 154" fill="none" stroke="#3a332c" stroke-width="5"/>',
    '  ' + sparkle(100, 178, 4.2),
    '</g>'
  ].join('');

  /* =========================================================
     観 — 小篆「観」: 左に大きな目の水鳥（雚）、右に目と足（見）
     ========================================================= */
  var KAN_E_SVG = [
    '<g stroke-linecap="round" stroke-linejoin="round">',
    '  <!-- 雚: 二つの大きな目 -->',
    '  <ellipse cx="38" cy="30" rx="18" ry="13" fill="#fae39e" stroke="#3a332c" stroke-width="4.4"/>',
    '  <ellipse cx="38" cy="30" rx="6" ry="5" fill="#3a332c"/>',
    '  <ellipse cx="76" cy="30" rx="18" ry="13" fill="#fae39e" stroke="#3a332c" stroke-width="4.4"/>',
    '  <ellipse cx="76" cy="30" rx="6" ry="5" fill="#3a332c"/>',
    '  <!-- 雚: くちばし -->',
    '  <path d="M 54 40 C 60 46 64 54 66 62 C 58 60 52 52 50 44 Z" fill="#e36846" stroke="#3a332c" stroke-width="3.6"/>',
    '  <!-- 雚: 水鳥のからだと羽 -->',
    '  <path d="M 34 54 C 52 46 80 46 94 54 C 102 60 104 74 98 86 C 92 100 76 108 58 108 C 42 108 28 98 26 82 C 24 70 26 60 34 54 Z" fill="#9fc3e0" stroke="#3a332c" stroke-width="4.8"/>',
    '  <path d="M 40 66 C 58 60 76 60 92 66 M 38 78 C 56 72 76 72 94 78 M 42 90 C 58 86 74 86 88 90" fill="none" stroke="#4d7ea8" stroke-width="3.2"/>',
    '  <!-- 雚: 長い二本足 -->',
    '  <path d="M 52 106 C 50 128 44 154 36 174 C 32 183 22 178 28 168 C 38 146 42 124 42 108 Z" fill="#e8b84b" stroke="#3a332c" stroke-width="4.2"/>',
    '  <path d="M 76 106 C 80 128 86 154 94 172 C 99 181 88 188 82 176 C 72 154 66 128 64 108 Z" fill="#e8b84b" stroke="#3a332c" stroke-width="4.2"/>',
    '  <!-- 見: 大きな目 -->',
    '  <path d="M 122 32 C 134 22 158 20 174 30 C 186 38 190 54 182 68 C 172 86 148 96 130 94 C 114 92 108 78 112 62 C 114 50 116 40 122 32 Z" fill="#fff6e8" stroke="#3a332c" stroke-width="5"/>',
    '  <circle cx="148" cy="54" r="17" fill="#4d7ea8" stroke="#3a332c" stroke-width="4.4"/>',
    '  <circle cx="152" cy="50" r="6" fill="#fdfaf3"/>',
    '  <!-- 見: 二人の足 -->',
    '  <path d="M 130 96 C 126 118 120 146 112 166 C 108 176 98 171 105 161 C 115 140 120 114 122 96 Z" fill="#e8b84b" stroke="#3a332c" stroke-width="4.2"/>',
    '  <path d="M 166 94 C 172 116 180 144 189 162 C 195 172 183 180 175 168 C 163 146 157 116 155 96 Z" fill="#e8b84b" stroke="#3a332c" stroke-width="4.2"/>',
    '  ' + sparkle(108, 120, 4.0),
    '  ' + sparkle(184, 108, 3.8),
    '</g>'
  ].join('');

  /* =========================================================
     願 — 小篆「願」: 左にがけと泉（原）、右に大きな頭（頁）
     ========================================================= */
  var GAN_SVG = [
    '<g stroke-linecap="round" stroke-linejoin="round">',
    '  <!-- 原: がけ（厂）の横木と、切り立った岩 -->',
    '  <path d="M 10 20 C 36 16 62 14 88 14 C 94 14 96 18 96 24 L 92 76 C 90 88 76 88 76 76 L 80 30 C 56 31 32 33 12 36 Z" fill="#8e9aa3" stroke="#3a332c" stroke-width="4.6"/>',
    '  <path d="M 24 26 C 36 24 50 23 66 22" fill="none" stroke="#cbd4db" stroke-width="3.2"/>',
    '  <!-- 原: わき出る泉 -->',
    '  <circle cx="46" cy="48" r="11" fill="#bce2f2" stroke="#3a332c" stroke-width="4"/>',
    '  <path d="M 46 60 C 42 86 44 126 38 172 C 36 182 26 180 28 170 C 32 130 32 88 36 60 Z" fill="#5fa8cc" stroke="#3a332c" stroke-width="4"/>',
    '  <path d="M 58 62 C 56 90 60 132 56 178 C 55 188 45 186 46 176 C 48 134 46 92 48 62 Z" fill="#5fa8cc" stroke="#3a332c" stroke-width="4"/>',
    '  <path d="M 70 58 C 72 88 70 130 74 172 C 75 182 65 184 64 174 C 60 132 62 90 60 60 Z" fill="#bce2f2" stroke="#3a332c" stroke-width="4"/>',
    '  <path d="M 30 64 C 42 56 62 54 78 60" fill="none" stroke="#3a332c" stroke-width="4.6"/>',
    '  <!-- 頁: 大きな頭と髪 -->',
    '  <path d="M 112 32 C 122 20 150 16 170 24 C 184 30 190 46 184 60 C 176 78 156 86 138 82 C 122 78 112 64 112 52 Z" fill="#3a332c" stroke="#3a332c" stroke-width="4.6"/>',
    '  <ellipse cx="148" cy="66" rx="34" ry="38" fill="#f4dec2" stroke="#3a332c" stroke-width="5"/>',
    '  <path d="M 116 54 C 132 38 162 36 180 50 C 168 46 136 46 122 58 Z" fill="#3a332c"/>',
    '  <circle cx="136" cy="64" r="5" fill="#3a332c"/>',
    '  <circle cx="162" cy="64" r="5" fill="#3a332c"/>',
    '  <path d="M 138 86 C 146 92 154 92 160 86" fill="none" stroke="#3a332c" stroke-width="4"/>',
    '  <!-- 頁: 二人の足 -->',
    '  <path d="M 128 104 C 122 126 114 148 102 166 C 96 176 84 170 92 160 C 106 140 114 120 118 104 Z" fill="#e8b84b" stroke="#3a332c" stroke-width="4.2"/>',
    '  <path d="M 168 104 C 174 124 182 146 191 162 C 197 172 185 180 177 168 C 164 146 156 122 152 106 Z" fill="#e8b84b" stroke="#3a332c" stroke-width="4.2"/>',
    '  ' + sparkle(102, 118, 4.0),
    '</g>'
  ].join('');

  /* =========================================================
     岐 — 小篆「岐」: 左に三つの峰の山（山）、右に手に枝を持つ支
     ========================================================= */
  var KI_A_SVG = [
    '<g stroke-linecap="round" stroke-linejoin="round">',
    '  <!-- 山: 三つの峰 -->',
    '  <path d="M 8 178 C 14 148 26 106 36 66 C 40 54 52 54 56 66 C 62 84 72 104 80 120 C 84 100 90 78 96 60 C 100 48 112 48 116 60 C 122 80 134 110 146 134 C 152 116 156 100 158 88 C 160 76 172 76 176 88 C 182 110 186 146 190 178 Z" fill="#68a365" stroke="#3a332c" stroke-width="5"/>',
    '  <path d="M 40 60 C 42 48 54 46 56 58 C 52 52 46 52 40 60 Z" fill="#fdfaf3"/>',
    '  <path d="M 100 54 C 102 42 114 42 116 54 C 112 48 106 48 100 54 Z" fill="#fdfaf3"/>',
    '  <path d="M 22 150 C 60 138 130 138 176 150 C 182 152 180 160 172 158 C 128 148 62 148 22 158 Z" fill="#3f7340"/>',
    '  <!-- 支: 手にした枝 -->',
    '  <path d="M 120 18 C 132 14 144 20 148 32 C 150 42 144 50 136 52" fill="none" stroke="#3f7340" stroke-width="5.4"/>',
    '  <path d="M 124 24 C 112 18 98 22 88 34 C 100 40 114 38 126 32 Z" fill="#68a365" stroke="#3a332c" stroke-width="4.2"/>',
    '  <path d="M 138 36 C 148 34 158 38 166 46 C 154 50 142 46 136 40 Z" fill="#b5dcb0" stroke="#3a332c" stroke-width="4.2"/>',
    '  <path d="M 150 54 C 148 80 152 104 158 124" fill="none" stroke="#3a332c" stroke-width="8"/>',
    '  <path d="M 150 54 C 148 80 152 104 158 124" fill="none" stroke="#9e6d43" stroke-width="3.6"/>',
    '  <!-- 支: 枝をにぎる手 -->',
    '  <path d="M 132 118 C 122 126 108 132 98 130 C 88 128 86 140 96 142 C 110 146 126 140 138 130 Z" fill="#f4dec2" stroke="#3a332c" stroke-width="4.4"/>',
    '  <path d="M 152 118 C 162 120 170 128 174 136 C 178 146 166 152 160 144 C 156 136 150 130 144 126 Z" fill="#f4dec2" stroke="#3a332c" stroke-width="4.4"/>',
    '  <path d="M 120 140 C 132 150 148 154 160 152 C 170 150 172 162 162 164 C 146 170 124 162 108 148 Z" fill="#f4dec2" stroke="#3a332c" stroke-width="4.4"/>',
    '  ' + sparkle(28, 46, 4.0),
    '  ' + sparkle(172, 76, 3.8),
    '</g>'
  ].join('');

  /* =========================================================
     希 — 大篆「希」: 上に交差した織り糸（爻）、下に垂れ下がる布（巾）
     ========================================================= */
  var KI_B_SVG = [
    '<g stroke-linecap="round" stroke-linejoin="round">',
    '  <!-- 爻: 交差した二本の織り糸 -->',
    '  <path d="M 40 106 C 60 74 90 40 122 14" fill="none" stroke="#3a332c" stroke-width="14"/>',
    '  <path d="M 40 106 C 60 74 90 40 122 14" fill="none" stroke="#e88c8c" stroke-width="6"/>',
    '  <path d="M 160 106 C 140 74 110 40 78 14" fill="none" stroke="#3a332c" stroke-width="14"/>',
    '  <path d="M 160 106 C 140 74 110 40 78 14" fill="none" stroke="#9fc3e0" stroke-width="6"/>',
    '  <!-- 爻: 糸の両端の留め -->',
    '  <path d="M 22 112 C 50 100 82 96 108 98" fill="none" stroke="#3a332c" stroke-width="11"/>',
    '  <path d="M 22 112 C 50 100 82 96 108 98" fill="none" stroke="#d4ab82" stroke-width="4.4"/>',
    '  <path d="M 178 112 C 150 100 118 96 92 98" fill="none" stroke="#3a332c" stroke-width="11"/>',
    '  <path d="M 178 112 C 150 100 118 96 92 98" fill="none" stroke="#d4ab82" stroke-width="4.4"/>',
    '  <!-- 巾: 垂れ下がる布 -->',
    '  <path d="M 44 116 C 68 108 132 108 156 116 L 166 180 C 148 190 130 186 124 178 C 114 190 92 190 80 178 C 70 186 52 190 34 180 Z" fill="#bce2f2" stroke="#3a332c" stroke-width="5"/>',
    '  <!-- 布の織り目のたてとじ -->',
    '  <path d="M 100 112 C 100 134 100 158 100 186" fill="none" stroke="#3a332c" stroke-width="6"/>',
    '  <path d="M 70 122 C 68 144 68 166 72 182" fill="none" stroke="#5fa8cc" stroke-width="3.2"/>',
    '  <path d="M 130 122 C 132 144 132 166 128 182" fill="none" stroke="#5fa8cc" stroke-width="3.2"/>',
    '  <path d="M 56 128 C 74 122 92 120 108 122" fill="none" stroke="#5fa8cc" stroke-width="3"/>',
    '  ' + sparkle(24, 130, 4.0),
    '  ' + sparkle(176, 134, 4.0),
    '</g>'
  ].join('');

  /* =========================================================
     季 — 甲骨文「季」: 上に実った稲（禾）、下に子ども（子）
     ========================================================= */
  var KI_C_SVG = [
    '<g stroke-linecap="round" stroke-linejoin="round">',
    '  <!-- 禾: たわわに垂れた穂 -->',
    '  <path d="M 96 24 C 104 10 128 8 140 20 C 150 30 146 46 132 48 C 122 50 112 42 114 32 C 106 30 100 28 96 24 Z" fill="#fae39e" stroke="#3a332c" stroke-width="4.6"/>',
    '  <path d="M 116 28 C 124 24 134 26 140 32 M 118 40 C 126 38 134 38 140 40" fill="none" stroke="#b58524" stroke-width="3"/>',
    '  <!-- 禾: まっすぐな茎と二枚の葉 -->',
    '  <path d="M 100 30 C 96 48 96 70 100 96" fill="none" stroke="#3a332c" stroke-width="10"/>',
    '  <path d="M 100 30 C 96 48 96 70 100 96" fill="none" stroke="#68a365" stroke-width="4.4"/>',
    '  <path d="M 96 58 C 80 62 62 74 48 90 C 66 96 86 84 98 68 Z" fill="#68a365" stroke="#3a332c" stroke-width="4.2"/>',
    '  <path d="M 100 56 C 118 60 136 72 150 88 C 132 94 112 82 100 66 Z" fill="#b5dcb0" stroke="#3a332c" stroke-width="4.2"/>',
    '  <!-- 子: まるい頭 -->',
    '  <circle cx="100" cy="112" r="22" fill="#f4dec2" stroke="#3a332c" stroke-width="5"/>',
    '  <path d="M 82 106 C 92 96 110 96 120 106 C 112 102 90 102 82 106 Z" fill="#3a332c"/>',
    '  <!-- 子: 左右にのばした手 -->',
    '  <path d="M 80 128 C 62 132 44 140 30 150 C 24 156 30 166 40 160 C 56 154 72 146 86 142 Z" fill="#f4dec2" stroke="#3a332c" stroke-width="4.4"/>',
    '  <path d="M 120 128 C 138 132 156 140 170 150 C 176 156 170 166 160 160 C 144 154 128 146 114 142 Z" fill="#f4dec2" stroke="#3a332c" stroke-width="4.4"/>',
    '  <!-- 子: 踏ん張る足 -->',
    '  <path d="M 92 140 C 88 158 82 172 72 182 C 64 189 74 196 84 190 C 96 180 102 162 104 146 Z" fill="#9fc3e0" stroke="#3a332c" stroke-width="4.4"/>',
    '  <path d="M 108 140 C 114 158 122 172 134 182 C 142 189 132 196 122 190 C 108 178 100 160 96 146 Z" fill="#9fc3e0" stroke="#3a332c" stroke-width="4.4"/>',
    '  ' + sparkle(170, 52, 4.4),
    '  ' + sparkle(26, 70, 4.0),
    '</g>'
  ].join('');

  /* =========================================================
     旗 — 小篆「旗」: 左に旗ざおと三本の房（㫃）、右にあみかご（其）
     ========================================================= */
  var KI_D_SVG = [
    '<g stroke-linecap="round" stroke-linejoin="round">',
    '  <!-- 㫃: 旗ざお -->',
    '  <path d="M 36 16 C 36 70 36 130 36 188" fill="none" stroke="#3a332c" stroke-width="12"/>',
    '  <path d="M 36 16 C 36 70 36 130 36 188" fill="none" stroke="#9e6d43" stroke-width="5.6"/>',
    '  <circle cx="36" cy="17" r="6.5" fill="#b58524" stroke="#3a332c" stroke-width="4"/>',
    '  <!-- 㫃: なびく旗と三本の房 -->',
    '  <path d="M 40 26 C 58 22 70 30 72 44 C 62 56 46 56 40 46 Z" fill="#e88c8c" stroke="#3a332c" stroke-width="4.4"/>',
    '  <path d="M 48 52 C 44 76 46 96 50 114 C 52 124 40 126 38 116 C 34 96 34 74 38 54 Z" fill="#e88c8c" stroke="#3a332c" stroke-width="4"/>',
    '  <path d="M 60 52 C 58 76 60 98 64 116 C 66 126 54 128 52 118 C 48 98 48 74 50 54 Z" fill="#f8b195" stroke="#3a332c" stroke-width="4"/>',
    '  <path d="M 70 46 C 70 70 72 92 76 110 C 78 120 66 122 64 112 C 60 92 60 70 62 48 Z" fill="#e88c8c" stroke="#3a332c" stroke-width="4"/>',
    '  <!-- 其: あみかご -->',
    '  <path d="M 104 42 C 118 34 158 34 172 42 L 176 118 C 164 126 118 126 100 118 Z" fill="#d4ab82" stroke="#3a332c" stroke-width="4.8"/>',
    '  <path d="M 108 46 C 120 40 156 40 168 46" fill="none" stroke="#f4dec2" stroke-width="3"/>',
    '  <path d="M 100 50 C 128 44 150 44 176 50" fill="none" stroke="#9e6d43" stroke-width="4.4"/>',
    '  <!-- 其: かごの網目 -->',
    '  <path d="M 112 58 C 126 74 140 90 156 104 M 162 58 C 148 74 132 90 114 104" fill="none" stroke="#3a332c" stroke-width="4"/>',
    '  <!-- 其: 二本の足 -->',
    '  <path d="M 108 122 C 104 140 98 160 90 178 C 86 188 96 192 102 182 C 112 162 118 140 120 124 Z" fill="#9e6d43" stroke="#3a332c" stroke-width="4.4"/>',
    '  <path d="M 168 122 C 172 140 178 160 186 178 C 190 188 180 192 174 182 C 164 162 158 140 156 124 Z" fill="#9e6d43" stroke="#3a332c" stroke-width="4.4"/>',
    '  ' + sparkle(174, 26, 4.2),
    '  ' + sparkle(12, 148, 4.0),
    '</g>'
  ].join('');

  /* =========================================================
     器 — 金文「器」: 四つのうつわ（口）と、まんなかにすわる犬
     ========================================================= */
  var KI_E_SVG = [
    '<g stroke-linecap="round" stroke-linejoin="round">',
    '  <!-- 器: 四つのうつわ -->',
    '  <path d="M 10 22 C 24 18 48 18 62 22 L 58 62 C 52 70 22 70 14 62 Z" fill="#fae39e" stroke="#3a332c" stroke-width="4.6"/>',
    '  <ellipse cx="36" cy="24" rx="26" ry="9" fill="#fae39e" stroke="#3a332c" stroke-width="3.6"/>',
    '  <ellipse cx="36" cy="26" rx="17" ry="5" fill="#d4ab82" stroke="#3a332c" stroke-width="2.6"/>',
    '  <path d="M 138 22 C 152 18 176 18 190 22 L 186 62 C 180 70 150 70 142 62 Z" fill="#fae39e" stroke="#3a332c" stroke-width="4.6"/>',
    '  <ellipse cx="164" cy="24" rx="26" ry="9" fill="#fae39e" stroke="#3a332c" stroke-width="3.6"/>',
    '  <ellipse cx="164" cy="26" rx="17" ry="5" fill="#d4ab82" stroke="#3a332c" stroke-width="2.6"/>',
    '  <path d="M 10 144 C 24 140 48 140 62 144 L 58 178 C 52 188 22 188 14 178 Z" fill="#fae39e" stroke="#3a332c" stroke-width="4.6"/>',
    '  <ellipse cx="36" cy="146" rx="26" ry="9" fill="#fae39e" stroke="#3a332c" stroke-width="3.6"/>',
    '  <ellipse cx="36" cy="148" rx="17" ry="5" fill="#d4ab82" stroke="#3a332c" stroke-width="2.6"/>',
    '  <path d="M 138 144 C 152 140 176 140 190 144 L 186 178 C 180 188 150 188 142 178 Z" fill="#fae39e" stroke="#3a332c" stroke-width="4.6"/>',
    '  <ellipse cx="164" cy="146" rx="26" ry="9" fill="#fae39e" stroke="#3a332c" stroke-width="3.6"/>',
    '  <ellipse cx="164" cy="148" rx="17" ry="5" fill="#d4ab82" stroke="#3a332c" stroke-width="2.6"/>',
    '  <!-- 犬: まんなかにすわる子犬 -->',
    '  <path d="M 76 34 C 68 24 70 14 82 16 C 92 18 96 26 96 34 Z" fill="#9e6d43" stroke="#3a332c" stroke-width="4"/>',
    '  <path d="M 124 34 C 132 24 130 14 118 16 C 108 18 104 26 104 34 Z" fill="#9e6d43" stroke="#3a332c" stroke-width="4"/>',
    '  <circle cx="100" cy="48" r="24" fill="#d4ab82" stroke="#3a332c" stroke-width="4.8"/>',
    '  <ellipse cx="100" cy="58" rx="12" ry="8" fill="#f4dec2" stroke="#3a332c" stroke-width="3.6"/>',
    '  <circle cx="100" cy="54" r="4" fill="#3a332c"/>',
    '  <circle cx="88" cy="42" r="4" fill="#3a332c"/>',
    '  <circle cx="112" cy="42" r="4" fill="#3a332c"/>',
    '  <path d="M 80 70 C 74 92 70 118 74 138 C 78 148 92 148 94 136 C 96 116 100 98 102 76 Z" fill="#d4ab82" stroke="#3a332c" stroke-width="4.6"/>',
    '  <path d="M 120 70 C 126 92 130 118 126 138 C 122 148 108 148 106 136 C 104 116 100 98 98 76 Z" fill="#d4ab82" stroke="#3a332c" stroke-width="4.6"/>',
    '  <path d="M 124 96 C 138 96 148 104 152 116 C 154 126 144 130 140 120 C 136 112 130 108 122 108 Z" fill="#9e6d43" stroke="#3a332c" stroke-width="4"/>',
    '  ' + sparkle(100, 118, 4.0),
    '</g>'
  ].join('');

  /* =========================================================
     機 — 小篆「機」: 左に木（木へん）、右に糸巻きと織り機（幾）
     ========================================================= */
  var KI_F_SVG = [
    '<g stroke-linecap="round" stroke-linejoin="round">',
    '  <!-- 木: 木へんの立ち木 -->',
    '  <path d="M 32 12 C 32 70 32 130 32 188" fill="none" stroke="#3a332c" stroke-width="14"/>',
    '  <path d="M 32 12 C 32 70 32 130 32 188" fill="none" stroke="#9e6d43" stroke-width="7"/>',
    '  <path d="M 32 44 C 24 36 16 30 10 24 C 16 42 24 52 32 58" fill="#68a365" stroke="#3a332c" stroke-width="4.2"/>',
    '  <path d="M 32 44 C 42 36 52 30 58 24 C 52 40 44 50 32 56" fill="#b5dcb0" stroke="#3a332c" stroke-width="4.2"/>',
    '  <path d="M 32 166 C 22 174 14 180 8 186 C 18 184 26 178 32 172" fill="#9e6d43" stroke="#3a332c" stroke-width="4"/>',
    '  <!-- 幾: 二つの糸巻き -->',
    '  <circle cx="120" cy="48" r="23" fill="#f8b195" stroke="#3a332c" stroke-width="4.8"/>',
    '  <circle cx="120" cy="48" r="8" fill="#fdfaf3" stroke="#3a332c" stroke-width="3.6"/>',
    '  <path d="M 102 36 C 112 40 128 40 138 36 M 100 54 C 110 60 130 60 140 54" fill="none" stroke="#c45c5c" stroke-width="3"/>',
    '  <circle cx="162" cy="48" r="23" fill="#bce2f2" stroke="#3a332c" stroke-width="4.8"/>',
    '  <circle cx="162" cy="48" r="8" fill="#fdfaf3" stroke="#3a332c" stroke-width="3.6"/>',
    '  <path d="M 144 36 C 154 40 170 40 180 36 M 142 54 C 152 60 172 60 182 54" fill="none" stroke="#5fa8cc" stroke-width="3"/>',
    '  <!-- 幾: 織り機の横の梁 -->',
    '  <path d="M 88 88 C 118 82 160 82 188 88" fill="none" stroke="#3a332c" stroke-width="12"/>',
    '  <path d="M 88 88 C 118 82 160 82 188 88" fill="none" stroke="#d4ab82" stroke-width="5"/>',
    '  <!-- 幾: たらした縦糸 -->',
    '  <path d="M 102 92 C 100 112 100 130 102 146 M 120 92 C 120 112 120 130 120 146 M 138 92 C 138 112 138 130 138 146 M 156 92 C 156 112 156 130 156 146 M 174 92 C 176 112 176 130 174 146" fill="none" stroke="#3a332c" stroke-width="5"/>',
    '  <!-- 幾: 織り上がった布と杼（ひ） -->',
    '  <path d="M 94 146 C 114 140 154 140 180 146 L 180 172 C 150 178 112 178 94 172 Z" fill="#fae39e" stroke="#3a332c" stroke-width="4.6"/>',
    '  <path d="M 112 146 C 112 156 112 166 112 176 M 132 144 C 132 156 132 166 132 176 M 152 144 C 152 156 152 166 152 176" fill="none" stroke="#b58524" stroke-width="3"/>',
    '  <path d="M 118 180 C 132 176 150 176 164 180 C 158 190 126 190 118 180 Z" fill="#d4ab82" stroke="#3a332c" stroke-width="4"/>',
    '  <!-- 幾: 木づち -->',
    '  <path d="M 88 116 C 74 124 64 136 56 150 C 52 160 64 164 68 154 C 76 140 86 130 98 124 Z" fill="#9e6d43" stroke="#3a332c" stroke-width="4.2"/>',
    '  ' + sparkle(14, 112, 4.0),
    '  ' + sparkle(182, 70, 4.0),
    '</g>'
  ].join('');

  /* =========================================================
     議 — 小篆「議」: 左に言葉（言）、右に羊と手にした戈（義）
     ========================================================= */
  var GI_SVG = [
    '<g stroke-linecap="round" stroke-linejoin="round">',
    '  <!-- 言: しるしの点と三条の横線 -->',
    '  <circle cx="50" cy="20" r="7" fill="#3a332c"/>',
    '  <path d="M 16 38 C 38 34 66 34 86 38" fill="none" stroke="#3a332c" stroke-width="6"/>',
    '  <path d="M 20 56 C 38 52 62 52 82 56" fill="none" stroke="#3a332c" stroke-width="6"/>',
    '  <path d="M 24 74 C 38 70 58 70 74 74" fill="none" stroke="#3a332c" stroke-width="6"/>',
    '  <!-- 言: 言葉をはく口 -->',
    '  <rect x="22" y="88" width="56" height="46" rx="10" fill="#fff6e8" stroke="#3a332c" stroke-width="5"/>',
    '  <path d="M 36 108 C 44 104 56 104 64 108" fill="none" stroke="#e36846" stroke-width="4"/>',
    '  <!-- 義: 羊のつの -->',
    '  <path d="M 124 38 C 114 32 114 20 124 20 C 132 20 134 28 130 34" fill="none" stroke="#3a332c" stroke-width="8"/>',
    '  <path d="M 124 38 C 114 32 114 20 124 20 C 132 20 134 28 130 34" fill="none" stroke="#fae39e" stroke-width="3.4"/>',
    '  <path d="M 162 38 C 172 32 172 20 162 20 C 154 20 152 28 156 34" fill="none" stroke="#3a332c" stroke-width="8"/>',
    '  <path d="M 162 38 C 172 32 172 20 162 20 C 154 20 152 28 156 34" fill="none" stroke="#fae39e" stroke-width="3.4"/>',
    '  <!-- 義: 羊の顔 -->',
    '  <ellipse cx="143" cy="48" rx="21" ry="24" fill="#fdfaf3" stroke="#3a332c" stroke-width="4.8"/>',
    '  <circle cx="134" cy="46" r="4" fill="#3a332c"/>',
    '  <circle cx="152" cy="46" r="4" fill="#3a332c"/>',
    '  <path d="M 138 60 C 142 64 146 64 150 60" fill="none" stroke="#3a332c" stroke-width="3.4"/>',
    '  <!-- 義: 手にした戈（ほこ） -->',
    '  <path d="M 172 72 C 158 102 138 142 118 180" fill="none" stroke="#3a332c" stroke-width="9"/>',
    '  <path d="M 172 72 C 158 102 138 142 118 180" fill="none" stroke="#b58524" stroke-width="4"/>',
    '  <path d="M 156 98 C 142 92 124 92 108 98 C 122 110 140 114 158 110 Z" fill="#8e9aa3" stroke="#3a332c" stroke-width="4"/>',
    '  <path d="M 130 134 C 118 122 108 124 104 132 C 100 144 112 152 126 150 C 140 150 150 144 152 134 Z" fill="#f4dec2" stroke="#3a332c" stroke-width="4.2"/>',
    '  <path d="M 120 134 C 128 132 136 132 144 136" fill="none" stroke="#3a332c" stroke-width="3"/>',
    '  ' + sparkle(90, 16, 4.0),
    '  ' + sparkle(10, 152, 4.0),
    '</g>'
  ].join('');

  /* =========================================================
     求 — 甲骨文「求」: 交差した角と、たくさんの足のある虫
     ========================================================= */
  var KYUU_A_SVG = [
    '<g stroke-linecap="round" stroke-linejoin="round">',
    '  <!-- 求: 交差する二本の角 -->',
    '  <path d="M 74 18 C 88 32 102 46 118 56" fill="none" stroke="#3a332c" stroke-width="9"/>',
    '  <path d="M 74 18 C 88 32 102 46 118 56" fill="none" stroke="#b5dcb0" stroke-width="4"/>',
    '  <path d="M 126 18 C 112 32 98 46 82 56" fill="none" stroke="#3a332c" stroke-width="9"/>',
    '  <path d="M 126 18 C 112 32 98 46 82 56" fill="none" stroke="#b5dcb0" stroke-width="4"/>',
    '  <!-- 求: 虫の頭 -->',
    '  <circle cx="100" cy="56" r="17" fill="#68a365" stroke="#3a332c" stroke-width="4.8"/>',
    '  <circle cx="94" cy="52" r="4" fill="#3a332c"/>',
    '  <circle cx="108" cy="52" r="4" fill="#3a332c"/>',
    '  <!-- 求: 六本の足 -->',
    '  <path d="M 82 72 C 66 78 52 86 42 96" fill="none" stroke="#3a332c" stroke-width="8"/>',
    '  <path d="M 82 72 C 66 78 52 86 42 96" fill="none" stroke="#68a365" stroke-width="3.4"/>',
    '  <path d="M 118 72 C 134 78 148 86 158 96" fill="none" stroke="#3a332c" stroke-width="8"/>',
    '  <path d="M 118 72 C 134 78 148 86 158 96" fill="none" stroke="#68a365" stroke-width="3.4"/>',
    '  <path d="M 78 90 C 62 96 48 106 36 118" fill="none" stroke="#3a332c" stroke-width="8"/>',
    '  <path d="M 78 90 C 62 96 48 106 36 118" fill="none" stroke="#68a365" stroke-width="3.4"/>',
    '  <path d="M 122 90 C 138 96 152 106 164 118" fill="none" stroke="#3a332c" stroke-width="8"/>',
    '  <path d="M 122 90 C 138 96 152 106 164 118" fill="none" stroke="#68a365" stroke-width="3.4"/>',
    '  <path d="M 78 108 C 64 116 52 128 42 142" fill="none" stroke="#3a332c" stroke-width="8"/>',
    '  <path d="M 78 108 C 64 116 52 128 42 142" fill="none" stroke="#68a365" stroke-width="3.4"/>',
    '  <path d="M 122 108 C 136 116 148 128 158 142" fill="none" stroke="#3a332c" stroke-width="8"/>',
    '  <path d="M 122 108 C 136 116 148 128 158 142" fill="none" stroke="#68a365" stroke-width="3.4"/>',
    '  <!-- 求: 長いからだとしっぽ -->',
    '  <ellipse cx="100" cy="112" rx="24" ry="34" fill="#b5dcb0" stroke="#3a332c" stroke-width="4.8"/>',
    '  <path d="M 78 100 C 92 104 108 104 122 100 M 76 118 C 92 122 108 122 124 118" fill="none" stroke="#68a365" stroke-width="3.4"/>',
    '  <path d="M 94 146 C 92 164 90 176 88 186 C 96 180 100 168 100 150 Z" fill="#68a365" stroke="#3a332c" stroke-width="3.8"/>',
    '  <path d="M 106 146 C 108 164 110 176 112 186 C 104 180 100 168 100 150 Z" fill="#68a365" stroke="#3a332c" stroke-width="3.8"/>',
    '  ' + sparkle(174, 42, 4.2),
    '  ' + sparkle(24, 56, 4.0),
    '</g>'
  ].join('');

  /* =========================================================
     泣 — 小篆「泣」: 左に流れる水（氵）、右に立ってなく子（立）
     ========================================================= */
  var KYUU_B_SVG = [
    '<g stroke-linecap="round" stroke-linejoin="round">',
    '  <!-- 氵: 三すじの流れ -->',
    '  <path d="M 22 26 C 34 40 38 56 34 74 C 26 68 18 46 22 26 Z" fill="#5fa8cc" stroke="#3a332c" stroke-width="4.2"/>',
    '  <path d="M 14 96 C 30 104 40 120 36 138 C 24 132 14 116 14 96 Z" fill="#5fa8cc" stroke="#3a332c" stroke-width="4.2"/>',
    '  <path d="M 22 158 C 36 164 44 178 40 192 C 28 186 20 174 22 158 Z" fill="#bce2f2" stroke="#3a332c" stroke-width="4.2"/>',
    '  <!-- 立: 頭 -->',
    '  <circle cx="128" cy="46" r="22" fill="#f4dec2" stroke="#3a332c" stroke-width="5"/>',
    '  <path d="M 108 42 C 118 32 140 32 150 42 C 140 38 118 38 108 42 Z" fill="#3a332c"/>',
    '  <!-- 立: ほおをつたうなみだ -->',
    '  <path d="M 118 62 C 114 72 114 82 118 90 C 122 82 122 72 118 62 Z" fill="#5fa8cc" stroke="#3a332c" stroke-width="3"/>',
    '  <path d="M 138 62 C 134 72 134 82 138 90 C 142 82 142 72 138 62 Z" fill="#5fa8cc" stroke="#3a332c" stroke-width="3"/>',
    '  <!-- 立: まっすぐ立つからだと手 -->',
    '  <path d="M 114 68 C 108 84 108 104 112 122 L 144 122 C 148 104 148 84 142 68 Z" fill="#9fc3e0" stroke="#3a332c" stroke-width="4.6"/>',
    '  <path d="M 112 78 C 96 84 82 94 70 106 C 64 112 70 122 80 116 C 94 108 106 100 114 94 Z" fill="#f4dec2" stroke="#3a332c" stroke-width="4.2"/>',
    '  <path d="M 144 78 C 160 84 174 94 186 106 C 192 112 186 122 176 116 C 162 108 150 100 142 94 Z" fill="#f4dec2" stroke="#3a332c" stroke-width="4.2"/>',
    '  <!-- 立: 二本の足と地面 -->',
    '  <path d="M 116 122 C 112 140 108 158 102 172 L 118 176 C 124 160 128 142 130 124 Z" fill="#9fc3e0" stroke="#3a332c" stroke-width="4.4"/>',
    '  <path d="M 140 122 C 144 140 148 158 154 172 L 138 176 C 132 160 128 142 126 124 Z" fill="#9fc3e0" stroke="#3a332c" stroke-width="4.4"/>',
    '  <path d="M 76 180 C 112 174 152 174 186 180" fill="none" stroke="#3a332c" stroke-width="5.4"/>',
    '  ' + sparkle(172, 44, 4.2),
    '</g>'
  ].join('');

  /* =========================================================
     給 — 小篆「給」: 左に糸巻き（糸）、右にふた付きの器（合）
     ========================================================= */
  var KYUU_C_SVG = [
    '<g stroke-linecap="round" stroke-linejoin="round">',
    '  <!-- 糸: 上と中の糸わ -->',
    '  <ellipse cx="46" cy="46" rx="21" ry="25" fill="none" stroke="#3a332c" stroke-width="13"/>',
    '  <ellipse cx="46" cy="46" rx="21" ry="25" fill="none" stroke="#f8b195" stroke-width="5.5"/>',
    '  <ellipse cx="46" cy="94" rx="21" ry="25" fill="none" stroke="#3a332c" stroke-width="13"/>',
    '  <ellipse cx="46" cy="94" rx="21" ry="25" fill="none" stroke="#f8b195" stroke-width="5.5"/>',
    '  <!-- 糸: たれさがる三本の糸 -->',
    '  <path d="M 46 118 C 44 142 40 162 34 180" fill="none" stroke="#3a332c" stroke-width="9"/>',
    '  <path d="M 46 118 C 44 142 40 162 34 180" fill="none" stroke="#e88c8c" stroke-width="4"/>',
    '  <path d="M 48 118 C 48 144 48 164 48 184" fill="none" stroke="#3a332c" stroke-width="9"/>',
    '  <path d="M 48 118 C 48 144 48 164 48 184" fill="none" stroke="#e88c8c" stroke-width="4"/>',
    '  <path d="M 50 118 C 54 142 60 162 68 180" fill="none" stroke="#3a332c" stroke-width="9"/>',
    '  <path d="M 50 118 C 54 142 60 162 68 180" fill="none" stroke="#e88c8c" stroke-width="4"/>',
    '  <!-- 合: ふた（亼） -->',
    '  <path d="M 144 26 C 160 50 176 70 190 84 L 98 84 C 112 70 128 50 144 26 Z" fill="#d4ab82" stroke="#3a332c" stroke-width="5"/>',
    '  <path d="M 144 40 C 152 54 162 68 172 78" fill="none" stroke="#f4dec2" stroke-width="3.4"/>',
    '  <!-- 合: 口の器 -->',
    '  <path d="M 112 92 C 130 88 158 88 176 92 L 172 170 C 166 182 122 182 116 170 Z" fill="#fae39e" stroke="#3a332c" stroke-width="4.8"/>',
    '  <path d="M 122 100 C 136 96 152 96 166 100" fill="none" stroke="#fff6e8" stroke-width="3.2"/>',
    '  ' + sparkle(160, 32, 4.2),
    '  ' + sparkle(16, 132, 4.0),
    '</g>'
  ].join('');

  /* =========================================================
     挙 — 金文「挙」: 両手で物をささげ持つ（與）
     ========================================================= */
  var KYO_A_SVG = [
    '<g stroke-linecap="round" stroke-linejoin="round">',
    '  <!-- 與: ささげる丸い器 -->',
    '  <path d="M 66 54 C 70 76 84 92 100 92 C 116 92 130 76 134 54 Z" fill="#f8b195" stroke="#3a332c" stroke-width="4.8"/>',
    '  <ellipse cx="100" cy="54" rx="34" ry="11" fill="#fae39e" stroke="#3a332c" stroke-width="4.6"/>',
    '  <circle cx="100" cy="34" r="13" fill="#fae39e" stroke="#3a332c" stroke-width="4.2"/>',
    '  <path d="M 92 32 C 96 28 104 28 108 32" fill="none" stroke="#fff6e8" stroke-width="3"/>',
    '  <!-- 與: 器をささえる両手 -->',
    '  <path d="M 60 82 C 48 82 38 92 40 102 C 44 112 58 112 68 104 Z" fill="#f4dec2" stroke="#3a332c" stroke-width="4.2"/>',
    '  <path d="M 140 82 C 152 82 162 92 160 102 C 156 112 142 112 132 104 Z" fill="#f4dec2" stroke="#3a332c" stroke-width="4.2"/>',
    '  <path d="M 44 94 C 50 92 56 92 62 94 M 156 94 C 150 92 144 92 138 94" fill="none" stroke="#3a332c" stroke-width="3"/>',
    '  <!-- 與: 両腕（そで） -->',
    '  <path d="M 50 108 C 40 132 34 156 34 176 C 34 188 50 190 54 178 C 58 158 64 134 72 116 Z" fill="#9fc3e0" stroke="#3a332c" stroke-width="4.8"/>',
    '  <path d="M 150 108 C 160 132 166 156 166 176 C 166 188 150 190 146 178 C 142 158 136 134 128 116 Z" fill="#9fc3e0" stroke="#3a332c" stroke-width="4.8"/>',
    '  <!-- そでのそり -->',
    '  <path d="M 58 124 C 50 142 44 162 42 180 M 142 124 C 150 142 156 162 158 180" fill="none" stroke="#4d7ea8" stroke-width="3.2"/>',
    '  ' + sparkle(100, 12, 4.4),
    '  ' + sparkle(24, 52, 4.0),
    '  ' + sparkle(176, 58, 4.0),
    '</g>'
  ].join('');

  /* =========================================================
     漁 — 小篆「漁」: 左に流れる水（氵）、右に縦に身を起こした魚（魚）
     ========================================================= */
  var GYO_SVG = [
    '<g stroke-linecap="round" stroke-linejoin="round">',
    '  <!-- 氵: 水の流れ -->',
    '  <path d="M 20 20 C 34 34 38 52 34 70 C 26 64 16 42 20 20 Z" fill="#5fa8cc" stroke="#3a332c" stroke-width="4.2"/>',
    '  <path d="M 12 92 C 30 100 42 116 38 136 C 24 130 12 112 12 92 Z" fill="#5fa8cc" stroke="#3a332c" stroke-width="4.2"/>',
    '  <path d="M 20 156 C 36 162 46 178 42 190 C 28 184 18 172 20 156 Z" fill="#bce2f2" stroke="#3a332c" stroke-width="4.2"/>',
    '  <!-- 魚: 頭 -->',
    '  <path d="M 126 16 C 116 26 112 40 114 54 L 140 56 C 156 46 162 32 158 20 C 150 16 138 14 126 16 Z" fill="#9fc3e0" stroke="#3a332c" stroke-width="4.8"/>',
    '  <circle cx="140" cy="34" r="5" fill="#3a332c"/>',
    '  <!-- 魚: うろこのからだ -->',
    '  <path d="M 114 56 C 104 82 106 114 120 138 L 156 138 C 170 114 172 82 160 58 Z" fill="#9fc3e0" stroke="#3a332c" stroke-width="4.8"/>',
    '  <path d="M 118 72 C 130 80 144 80 156 72 M 116 92 C 130 100 144 100 160 92 M 118 112 C 130 120 144 120 154 112 M 124 66 C 132 84 132 112 126 134 M 140 64 C 146 84 146 112 142 134 M 154 68 C 156 88 154 112 148 132" fill="none" stroke="#4d7ea8" stroke-width="3"/>',
    '  <!-- 魚: 尾びれ -->',
    '  <path d="M 122 140 C 108 154 98 168 92 184 C 106 182 118 168 128 150 Z" fill="#5fa8cc" stroke="#3a332c" stroke-width="4.2"/>',
    '  <path d="M 148 140 C 160 154 168 168 172 184 C 158 182 146 168 138 150 Z" fill="#5fa8cc" stroke="#3a332c" stroke-width="4.2"/>',
    '  <path d="M 132 144 C 128 158 126 170 124 182 L 140 182 C 140 170 138 158 138 144 Z" fill="#bce2f2" stroke="#3a332c" stroke-width="4"/>',
    '  <!-- 魚: ひれ -->',
    '  <path d="M 108 78 C 92 70 80 64 70 62 C 78 76 92 86 108 92 Z" fill="#5fa8cc" stroke="#3a332c" stroke-width="4"/>',
    '  ' + sparkle(176, 42, 4.0),
    '  ' + sparkle(74, 150, 4.0),
    '</g>'
  ].join('');

  /* =========================================================
     共 — 甲骨文「共」: 両手（廾）であげ持つ、四角い器
     ========================================================= */
  var KYO_B_SVG = [
    '<g stroke-linecap="round" stroke-linejoin="round">',
    '  <!-- 口: 両手でささげる四角い器 -->',
    '  <path d="M 62 34 C 82 28 118 28 138 34 L 142 102 C 124 110 78 110 58 102 Z" fill="#d4ab82" stroke="#3a332c" stroke-width="5"/>',
    '  <path d="M 70 40 C 86 35 114 35 130 40" fill="none" stroke="#f4dec2" stroke-width="3.4"/>',
    '  <path d="M 74 52 C 60 60 46 72 36 86" fill="none" stroke="#9e6d43" stroke-width="4"/>',
    '  <!-- 左手 -->',
    '  <path d="M 56 68 C 40 62 22 66 14 80 C 8 92 20 106 36 100 C 50 96 60 86 64 78 Z" fill="#f4dec2" stroke="#3a332c" stroke-width="4.6"/>',
    '  <path d="M 30 82 C 40 78 50 76 60 78 M 30 92 C 42 88 52 86 60 88" fill="none" stroke="#3a332c" stroke-width="3"/>',
    '  <!-- 右手 -->',
    '  <path d="M 144 68 C 160 62 178 66 186 80 C 192 92 180 106 164 100 C 150 96 140 86 136 78 Z" fill="#f4dec2" stroke="#3a332c" stroke-width="4.6"/>',
    '  <path d="M 170 82 C 160 78 150 76 140 78 M 170 92 C 158 88 148 86 140 88" fill="none" stroke="#3a332c" stroke-width="3"/>',
    '  <!-- 両腕 -->',
    '  <path d="M 14 86 C 12 112 14 146 18 170 C 20 182 34 184 34 170 C 32 144 30 114 32 96 Z" fill="#9fc3e0" stroke="#3a332c" stroke-width="4.8"/>',
    '  <path d="M 186 86 C 188 112 186 146 182 170 C 180 182 166 184 166 170 C 168 144 170 114 168 96 Z" fill="#9fc3e0" stroke="#3a332c" stroke-width="4.8"/>',
    '  ' + sparkle(100, 18, 4.2),
    '  ' + sparkle(100, 130, 4.0),
    '</g>'
  ].join('');

  /* =========================================================
     協 — 小篆「協」: 左に十、右に三本の力（劦）
     ========================================================= */
  var KYO_C_SVG = [
    '<g stroke-linecap="round" stroke-linejoin="round">',
    '  <!-- 十: 木の十字 -->',
    '  <path d="M 36 16 C 36 70 36 130 36 186" fill="none" stroke="#3a332c" stroke-width="14"/>',
    '  <path d="M 36 16 C 36 70 36 130 36 186" fill="none" stroke="#9e6d43" stroke-width="7"/>',
    '  <path d="M 12 100 C 24 95 48 95 62 100" fill="none" stroke="#3a332c" stroke-width="14"/>',
    '  <path d="M 12 100 C 24 95 48 95 62 100" fill="none" stroke="#9e6d43" stroke-width="7"/>',
    '  <!-- 劦: 三本の力（力を合わせる腕） -->',
    '  <path d="M 96 44 C 116 26 150 22 176 34 C 188 40 186 56 172 54 C 152 46 126 48 108 60 C 98 68 88 54 96 44 Z" fill="#9fc3e0" stroke="#3a332c" stroke-width="4.6"/>',
    '  <path d="M 150 36 C 140 52 122 66 104 76 C 94 82 102 94 114 88 C 134 78 152 62 164 44 Z" fill="#9fc3e0" stroke="#3a332c" stroke-width="4.6"/>',
    '  <path d="M 96 98 C 116 80 150 76 176 88 C 188 94 186 110 172 108 C 152 100 126 102 108 114 C 98 122 88 108 96 98 Z" fill="#b5dcb0" stroke="#3a332c" stroke-width="4.6"/>',
    '  <path d="M 150 90 C 140 106 122 120 104 130 C 94 136 102 148 114 142 C 134 132 152 116 164 98 Z" fill="#b5dcb0" stroke="#3a332c" stroke-width="4.6"/>',
    '  <path d="M 96 152 C 116 134 150 130 176 142 C 188 148 186 164 172 162 C 152 154 126 156 108 168 C 98 176 88 162 96 152 Z" fill="#f8b195" stroke="#3a332c" stroke-width="4.6"/>',
    '  <path d="M 150 144 C 140 160 122 174 104 184 C 94 190 102 196 114 190 C 134 180 152 164 164 146 Z" fill="#f8b195" stroke="#3a332c" stroke-width="4.6"/>',
    '  ' + sparkle(178, 66, 4.0),
    '  ' + sparkle(178, 122, 4.0),
    '</g>'
  ].join('');

  /* =========================================================
     鏡 — 小篆「鏡」: 左に金属のかたまり（金）、右に丸い鏡と足（竟）
     ========================================================= */
  var KYO_D_SVG = [
    '<g stroke-linecap="round" stroke-linejoin="round">',
    '  <!-- 金: 屋根形のふた -->',
    '  <path d="M 14 58 C 24 36 38 22 50 14 C 62 22 76 36 86 58 Z" fill="#e8b84b" stroke="#3a332c" stroke-width="4.8"/>',
    '  <path d="M 34 40 C 42 30 50 24 50 24 C 58 30 66 40 70 48" fill="none" stroke="#fae39e" stroke-width="3.2"/>',
    '  <!-- 金: 三本の横棒とたて -->',
    '  <path d="M 20 74 C 34 70 66 70 80 74" fill="none" stroke="#3a332c" stroke-width="5.6"/>',
    '  <path d="M 24 98 C 36 94 64 94 76 98" fill="none" stroke="#3a332c" stroke-width="5.6"/>',
    '  <path d="M 14 124 C 32 120 68 120 86 124" fill="none" stroke="#3a332c" stroke-width="5.6"/>',
    '  <path d="M 50 74 C 50 96 50 122 50 150" fill="none" stroke="#3a332c" stroke-width="5.6"/>',
    '  <!-- 金: 二つの点 -->',
    '  <circle cx="30" cy="148" r="7" fill="#b58524" stroke="#3a332c" stroke-width="3.6"/>',
    '  <circle cx="70" cy="148" r="7" fill="#b58524" stroke="#3a332c" stroke-width="3.6"/>',
    '  <path d="M 22 170 C 38 164 62 164 78 170" fill="none" stroke="#3a332c" stroke-width="5"/>',
    '  <!-- 竟: 丸い鏡のふち -->',
    '  <circle cx="142" cy="66" r="42" fill="#d4ab82" stroke="#3a332c" stroke-width="5"/>',
    '  <circle cx="142" cy="66" r="30" fill="#fff6e8" stroke="#3a332c" stroke-width="4.4"/>',
    '  <path d="M 124 52 C 130 44 142 42 152 46" fill="none" stroke="#cbd4db" stroke-width="4"/>',
    '  <path d="M 150 62 C 146 74 138 82 128 84" fill="none" stroke="#cbd4db" stroke-width="3.4"/>',
    '  <!-- 竟: 鏡をささえる台 -->',
    '  <path d="M 122 112 C 120 134 114 158 104 176 C 100 186 112 192 118 180 C 128 162 134 138 136 114 Z" fill="#b58524" stroke="#3a332c" stroke-width="4.6"/>',
    '  <path d="M 162 112 C 164 134 172 158 182 176 C 186 186 174 192 168 180 C 158 162 150 138 148 114 Z" fill="#b58524" stroke="#3a332c" stroke-width="4.6"/>',
    '  <path d="M 104 114 C 124 108 160 108 180 114" fill="none" stroke="#3a332c" stroke-width="6"/>',
    '  ' + sparkle(182, 30, 4.2),
    '  ' + sparkle(17, 86, 4.0),
    '</g>'
  ].join('');

  /* =========================================================
     競 — 甲骨文「競」: ならんで走る二人
     ========================================================= */
  var KYO_E_SVG = [
    '<g stroke-linecap="round" stroke-linejoin="round">',
    '  <!-- 競: 左の走る人 -->',
    '  <circle cx="54" cy="36" r="20" fill="#f4dec2" stroke="#3a332c" stroke-width="4.8"/>',
    '  <path d="M 34 32 C 44 22 66 22 74 32 C 64 28 44 28 34 32 Z" fill="#3a332c"/>',
    '  <path d="M 38 54 C 32 78 32 106 40 128 L 74 124 C 76 102 74 78 68 56 Z" fill="#9fc3e0" stroke="#3a332c" stroke-width="4.8"/>',
    '  <path d="M 42 70 C 30 78 20 90 13 104 C 8 114 17 122 24 112 C 33 100 42 90 50 84 Z" fill="#f4dec2" stroke="#3a332c" stroke-width="4.2"/>',
    '  <path d="M 68 66 C 84 68 98 74 108 82 C 116 90 108 100 98 94 C 86 86 74 82 62 82 Z" fill="#f4dec2" stroke="#3a332c" stroke-width="4.2"/>',
    '  <path d="M 42 126 C 36 148 28 164 18 176 C 12 184 22 192 32 184 C 46 170 56 148 60 128 Z" fill="#4d7ea8" stroke="#3a332c" stroke-width="4.4"/>',
    '  <path d="M 62 126 C 70 144 82 158 96 170 C 104 178 96 188 86 180 C 70 166 56 148 48 128 Z" fill="#4d7ea8" stroke="#3a332c" stroke-width="4.4"/>',
    '  <!-- 競: 右の走る人 -->',
    '  <circle cx="138" cy="46" r="22" fill="#f4dec2" stroke="#3a332c" stroke-width="4.8"/>',
    '  <path d="M 116 42 C 126 30 150 30 160 42 C 148 36 126 36 116 42 Z" fill="#3a332c"/>',
    '  <path d="M 120 66 C 114 92 114 120 122 140 L 158 136 C 160 112 158 88 152 68 Z" fill="#f8b195" stroke="#3a332c" stroke-width="4.8"/>',
    '  <path d="M 124 84 C 108 92 96 104 88 118 C 82 128 92 136 100 126 C 110 114 122 104 132 98 Z" fill="#f4dec2" stroke="#3a332c" stroke-width="4.2"/>',
    '  <path d="M 152 80 C 166 82 178 88 185 96 C 190 104 182 112 172 106 C 160 98 152 96 144 96 Z" fill="#f4dec2" stroke="#3a332c" stroke-width="4.2"/>',
    '  <path d="M 124 138 C 118 158 110 172 100 184 C 94 190 104 196 114 190 C 128 176 138 156 142 140 Z" fill="#c45c5c" stroke="#3a332c" stroke-width="4.4"/>',
    '  <path d="M 146 138 C 154 154 166 168 180 178 C 188 184 180 194 170 186 C 154 174 140 156 132 140 Z" fill="#c45c5c" stroke="#3a332c" stroke-width="4.4"/>',
    '  ' + sparkle(100, 16, 4.4),
    '  ' + sparkle(184, 60, 4.0),
    '</g>'
  ].join('');

  /* =========================================================
     極 — 小篆「極」: 左に木（木へん）、右に天井に手をのばす人（亟）
     ========================================================= */
  var KYOKU_SVG = [
    '<g stroke-linecap="round" stroke-linejoin="round">',
    '  <!-- 木: 木へんの木 -->',
    '  <path d="M 30 12 C 30 70 30 130 30 186" fill="none" stroke="#3a332c" stroke-width="14"/>',
    '  <path d="M 30 12 C 30 70 30 130 30 186" fill="none" stroke="#9e6d43" stroke-width="7"/>',
    '  <path d="M 30 46 C 22 38 15 32 10 26 C 15 42 22 52 30 58" fill="#68a365" stroke="#3a332c" stroke-width="4.2"/>',
    '  <path d="M 30 46 C 40 38 48 32 54 26 C 48 42 40 52 30 58" fill="#b5dcb0" stroke="#3a332c" stroke-width="4.2"/>',
    '  <path d="M 30 166 C 22 174 14 180 9 186 C 18 184 25 178 30 172" fill="#9e6d43" stroke="#3a332c" stroke-width="4"/>',
    '  <!-- 亟: てっぺんの横棒 -->',
    '  <path d="M 90 20 C 118 16 164 16 190 20" fill="none" stroke="#3a332c" stroke-width="6"/>',
    '  <!-- 亟: 手をのばす人 -->',
    '  <path d="M 138 42 C 126 56 112 78 100 104" fill="none" stroke="#3a332c" stroke-width="9"/>',
    '  <path d="M 138 42 C 126 56 112 78 100 104" fill="none" stroke="#f8b195" stroke-width="4"/>',
    '  <path d="M 150 42 C 156 60 162 80 164 98" fill="none" stroke="#3a332c" stroke-width="9"/>',
    '  <path d="M 150 42 C 156 60 162 80 164 98" fill="none" stroke="#f8b195" stroke-width="4"/>',
    '  <circle cx="142" cy="70" r="20" fill="#f4dec2" stroke="#3a332c" stroke-width="4.8"/>',
    '  <path d="M 124 66 C 132 58 152 58 160 66 C 150 62 132 62 124 66 Z" fill="#3a332c"/>',
    '  <path d="M 128 90 C 120 110 118 136 122 160 L 158 158 C 162 134 158 108 150 90 Z" fill="#9fc3e0" stroke="#3a332c" stroke-width="4.8"/>',
    '  <!-- 亟: 口の形の窓 -->',
    '  <rect x="120" y="98" width="40" height="30" rx="8" fill="#fae39e" stroke="#3a332c" stroke-width="4.2"/>',
    '  <!-- 亟: 地面の一文字 -->',
    '  <path d="M 88 176 C 118 170 166 170 190 176" fill="none" stroke="#3a332c" stroke-width="6"/>',
    '  <path d="M 122 162 C 118 170 112 176 104 180 L 126 184 C 130 176 134 170 136 164 Z" fill="#4d7ea8" stroke="#3a332c" stroke-width="4"/>',
    '  <path d="M 158 160 C 162 170 170 178 180 184 L 160 186 C 154 178 148 170 144 164 Z" fill="#4d7ea8" stroke="#3a332c" stroke-width="4"/>',
    '  ' + sparkle(78, 60, 4.0),
    '  ' + sparkle(178, 132, 4.0),
    '</g>'
  ].join('');

  /* =========================================================
     熊 — 小篆「熊」: くま（能）と四つの火の点（灬）
     ========================================================= */
  var YUU_SVG = [
    '<g stroke-linecap="round" stroke-linejoin="round">',
    '  <!-- 能: くまの耳 -->',
    '  <circle cx="52" cy="34" r="14" fill="#9e6d43" stroke="#3a332c" stroke-width="4.4"/>',
    '  <circle cx="80" cy="28" r="14" fill="#9e6d43" stroke="#3a332c" stroke-width="4.4"/>',
    '  <!-- 能: くまの頭 -->',
    '  <ellipse cx="66" cy="60" rx="34" ry="30" fill="#9e6d43" stroke="#3a332c" stroke-width="5"/>',
    '  <ellipse cx="54" cy="68" rx="16" ry="12" fill="#f4dec2" stroke="#3a332c" stroke-width="3.8"/>',
    '  <circle cx="50" cy="64" r="5" fill="#3a332c"/>',
    '  <circle cx="74" cy="54" r="5" fill="#3a332c"/>',
    '  <!-- 能: まるいからだ -->',
    '  <path d="M 24 132 C 16 92 48 70 96 72 C 144 74 178 98 174 132 C 170 150 140 156 100 156 C 60 156 30 150 24 132 Z" fill="#9e6d43" stroke="#3a332c" stroke-width="5"/>',
    '  <path d="M 60 82 C 92 74 130 78 154 96" fill="none" stroke="#d4ab82" stroke-width="4"/>',
    '  <!-- 能: 四本の足 -->',
    '  <path d="M 44 144 C 36 156 34 164 36 170 L 60 170 C 60 162 62 154 68 146 Z" fill="#6b4527" stroke="#3a332c" stroke-width="4.4"/>',
    '  <path d="M 86 150 C 82 160 80 166 82 170 L 104 170 C 104 162 106 154 110 148 Z" fill="#6b4527" stroke="#3a332c" stroke-width="4.4"/>',
    '  <path d="M 124 150 C 122 160 122 166 124 170 L 146 170 C 146 162 148 154 150 148 Z" fill="#6b4527" stroke="#3a332c" stroke-width="4.4"/>',
    '  <path d="M 158 142 C 162 154 166 164 166 170 L 184 168 C 180 158 174 146 168 136 Z" fill="#6b4527" stroke="#3a332c" stroke-width="4.4"/>',
    '  <!-- 灬: 四つの火の点 -->',
    '  <circle cx="44" cy="184" r="9" fill="#e36846" stroke="#3a332c" stroke-width="4"/>',
    '  <circle cx="82" cy="184" r="9" fill="#e36846" stroke="#3a332c" stroke-width="4"/>',
    '  <circle cx="120" cy="184" r="9" fill="#e36846" stroke="#3a332c" stroke-width="4"/>',
    '  <circle cx="158" cy="184" r="9" fill="#e36846" stroke="#3a332c" stroke-width="4"/>',
    '  ' + sparkle(176, 46, 4.2),
    '  ' + sparkle(16, 78, 4.0),
    '</g>'
  ].join('');

  /* =========================================================
     訓 — 部品古文字「訓」: 左に言葉（言）、右に三すじの川（川）
     ========================================================= */
  var KUN_SVG = [
    '<g stroke-linecap="round" stroke-linejoin="round">',
    '  <!-- 言: しるしの点と横線 -->',
    '  <circle cx="48" cy="22" r="7" fill="#3a332c"/>',
    '  <path d="M 14 40 C 36 36 64 36 84 40" fill="none" stroke="#3a332c" stroke-width="6"/>',
    '  <path d="M 18 58 C 36 54 60 54 80 58" fill="none" stroke="#3a332c" stroke-width="6"/>',
    '  <path d="M 22 76 C 36 72 56 72 72 76" fill="none" stroke="#3a332c" stroke-width="6"/>',
    '  <!-- 言: 言葉をはく口 -->',
    '  <rect x="20" y="92" width="52" height="46" rx="10" fill="#fff6e8" stroke="#3a332c" stroke-width="5"/>',
    '  <path d="M 34 112 C 42 108 50 108 58 112" fill="none" stroke="#e36846" stroke-width="4"/>',
    '  <path d="M 12 156 C 36 150 60 150 82 156" fill="none" stroke="#3a332c" stroke-width="4.4"/>',
    '  <path d="M 18 172 C 38 166 58 166 74 172" fill="none" stroke="#3a332c" stroke-width="4"/>',
    '  <!-- 川: 三すじの流れ -->',
    '  <path d="M 112 20 C 104 56 108 96 100 140 C 98 154 110 158 114 144 C 120 102 116 60 124 24 Z" fill="#5fa8cc" stroke="#3a332c" stroke-width="4.8"/>',
    '  <path d="M 142 16 C 150 52 144 96 150 140 C 152 154 164 150 162 136 C 158 96 162 54 154 18 Z" fill="#bce2f2" stroke="#3a332c" stroke-width="4.8"/>',
    '  <path d="M 178 26 C 172 60 176 100 170 144 C 168 158 180 162 182 148 C 188 104 184 64 190 28 Z" fill="#5fa8cc" stroke="#3a332c" stroke-width="4.8"/>',
    '  <path d="M 116 72 C 124 68 132 68 138 72 M 152 102 C 160 98 168 98 174 102" fill="none" stroke="#fdfaf3" stroke-width="3.4"/>',
    '  ' + sparkle(100, 30, 4.0),
    '  ' + sparkle(156, 176, 4.0),
    '</g>'
  ].join('');

  /* =========================================================
     軍 — 金文「軍」: 車をぐるりと包みこむ陣営の形（勹）
     ========================================================= */
  var GUN_SVG = [
    '<g stroke-linecap="round" stroke-linejoin="round">',
    '  <!-- 車: 左の大きな車輪 -->',
    '  <path d="M 56 112 C 56 82 78 58 104 56 C 130 58 152 82 152 112 C 152 142 130 166 104 168 C 78 166 56 142 56 112 Z" fill="none" stroke="#3a332c" stroke-width="12"/>',
    '  <path d="M 56 112 C 56 82 78 58 104 56 C 130 58 152 82 152 112 C 152 142 130 166 104 168 C 78 166 56 142 56 112 Z" fill="none" stroke="#b58524" stroke-width="5.6"/>',
    '  <!-- 車: 車輪のやと車軸 -->',
    '  <path d="M 104 60 C 102 90 102 130 104 164 M 60 112 C 84 110 124 110 150 112" fill="none" stroke="#3a332c" stroke-width="5"/>',
    '  <path d="M 70 78 C 86 86 122 86 138 78 M 70 146 C 86 138 122 138 138 146" fill="none" stroke="#3a332c" stroke-width="5"/>',
    '  <circle cx="104" cy="112" r="14" fill="#e8b84b" stroke="#3a332c" stroke-width="4.4"/>',
    '  <!-- 車: 上の荷台 -->',
    '  <path d="M 62 44 C 80 38 128 38 146 44 L 142 62 C 126 68 82 68 66 62 Z" fill="#d4ab82" stroke="#3a332c" stroke-width="4.8"/>',
    '  <path d="M 84 44 C 84 34 86 26 88 20 L 120 20 C 122 26 124 34 124 44 Z" fill="#9fc3e0" stroke="#3a332c" stroke-width="4.4"/>',
    '  <!-- 勹: 車をぐるりと包む陣の旗 -->',
    '  <path d="M 70 18 C 110 6 158 16 178 50 C 194 80 190 122 178 152 C 172 168 156 166 160 150 C 170 122 172 86 160 60 C 146 32 112 22 78 30 Z" fill="#e88c8c" stroke="#3a332c" stroke-width="5"/>',
    '  <path d="M 100 14 C 134 12 164 26 178 52" fill="none" stroke="#f8b195" stroke-width="3.4"/>',
    '  <!-- 旗の横棒 -->',
    '  <path d="M 40 22 C 64 16 96 14 132 16" fill="none" stroke="#3a332c" stroke-width="5.4"/>',
    '  ' + sparkle(28, 66, 4.0),
    '  ' + sparkle(186, 116, 4.0),
    '</g>'
  ].join('');

  window.APP17_V2_ITEMS.push(
    /* 完（形声: 宀＋元） */
    {
      char: '完',
      mode: 'phono',
      components: [
        { glyph: '宀', label: '屋根（宀）' },
        { glyph: '元', label: 'カン（音）' }
      ],
      illustrationSvg: KAN_A_SVG
    },
    /* 官（会意: 宀＋㠯） */
    {
      char: '官',
      mode: 'ideograph',
      components: [
        { glyph: '宀', label: '屋根（宀）' },
        { glyph: '㠯', label: '役所の部屋（㠯）' }
      ],
      illustrationSvg: '<g data-origin-fit="1" transform="translate(10.3071 -6.7012) scale(0.897 1.0584)">' + KAN_B_SVG + '</g>'},
    /* 管（形声: 竹＋官） */
    {
      char: '管',
      mode: 'phono',
      components: [
        { glyph: '竹', label: 'たけかんむり（竹）' },
        { glyph: '官', label: 'カン（音）' }
      ],
      illustrationSvg: KAN_C_SVG
    },
    /* 関（形声: 門＋关） */
    {
      char: '関',
      mode: 'phono',
      components: [
        { glyph: '門', label: 'もんがまえ（門）' },
        { glyph: '关', label: 'カン（音）' }
      ],
      illustrationSvg: KAN_D_SVG
    },
    /* 観（形声: 見＋雚） */
    {
      char: '観',
      mode: 'phono',
      components: [
        { glyph: '見', label: 'みる（見）' },
        { glyph: '雚', label: 'カン（音）' }
      ],
      illustrationSvg: '<g data-origin-fit="1" transform="translate(14.0585 6.1017) scale(0.78 0.9173)">' + KAN_E_SVG + '</g>'},
    /* 願（形声: 頁＋原） */
    {
      char: '願',
      mode: 'phono',
      components: [
        { glyph: '頁', label: 'おおがい（頁）' },
        { glyph: '原', label: 'ガン（音）' }
      ],
      illustrationSvg: GAN_SVG
    },
    /* 岐（形声: 山＋支） */
    {
      char: '岐',
      mode: 'phono',
      components: [
        { glyph: '山', label: 'やまへん（山）' },
        { glyph: '支', label: 'キ（音）' }
      ],
      illustrationSvg: '<g data-origin-fit="1" transform="translate(17.4398 4.9447) scale(0.8268 0.9756)">' + KI_A_SVG + '</g>'},
    /* 希（会意: 爻＋巾） */
    {
      char: '希',
      mode: 'ideograph',
      components: [
        { glyph: '爻', label: '交差した織り糸（爻）' },
        { glyph: '巾', label: '布（巾）' }
      ],
      illustrationSvg: KI_B_SVG
    },
    /* 季（会意: 禾＋子） */
    {
      char: '季',
      mode: 'ideograph',
      components: [
        { glyph: '禾', label: 'のぎへん（禾）' },
        { glyph: '子', label: 'こ（子）' }
      ],
      illustrationSvg: '<g data-origin-fit="1" transform="translate(23.4464 4.8327) scale(0.7899 0.932)">' + KI_C_SVG + '</g>'},
    /* 旗（形声: 方＋其） */
    {
      char: '旗',
      mode: 'phono',
      components: [
        { glyph: '方', label: 'はた（方）' },
        { glyph: '其', label: 'キ（音）' }
      ],
      illustrationSvg: KI_D_SVG
    },
    /* 器（会意: 口×4＋犬） */
    {
      char: '器',
      mode: 'ideograph',
      components: [
        { glyph: '口', label: '四つのうつわ（口）' },
        { glyph: '犬', label: 'いぬ（犬）' }
      ],
      illustrationSvg: KI_E_SVG
    },
    /* 機（形声: 木＋幾） */
    {
      char: '機',
      mode: 'phono',
      components: [
        { glyph: '木', label: 'きへん（木）' },
        { glyph: '幾', label: 'キ（音）' }
      ],
      illustrationSvg: KI_F_SVG
    },
    /* 議（形声: 言＋義） */
    {
      char: '議',
      mode: 'phono',
      components: [
        { glyph: '言', label: 'ごんべん（言）' },
        { glyph: '義', label: 'ギ（音）' }
      ],
      illustrationSvg: GI_SVG
    },
    /* 求（象形） */
    {
      char: '求',
      mode: 'pictograph',
      illustrationSvg: '<g data-origin-fit="1" transform="translate(22.697 8.1482) scale(0.78 0.9007)">' + KYUU_A_SVG + '</g>'},
    /* 泣（形声: 氵＋立） */
    {
      char: '泣',
      mode: 'phono',
      components: [
        { glyph: '氵', label: 'さんずい（氵）' },
        { glyph: '立', label: 'キュウ（音）' }
      ],
      illustrationSvg: '<g data-origin-fit="1" transform="translate(20.5394 3.8863) scale(0.78 0.8718)">' + KYUU_B_SVG + '</g>'},
    /* 給（形声: 糸＋合） */
    {
      char: '給',
      mode: 'phono',
      components: [
        { glyph: '糸', label: 'いとへん（糸）' },
        { glyph: '合', label: 'キュウ（音）' }
      ],
      illustrationSvg: KYUU_C_SVG
    },
    /* 挙（形声: 手＋與） */
    {
      char: '挙',
      mode: 'phono',
      components: [
        { glyph: '手', label: 'て（手）' },
        { glyph: '與', label: 'キョ（音）' }
      ],
      illustrationSvg: '<g data-origin-fit="1" transform="translate(22.01 13.5637) scale(0.78 0.8929)">' + KYO_A_SVG + '</g>'},
    /* 漁（形声: 氵＋魚） */
    {
      char: '漁',
      mode: 'phono',
      components: [
        { glyph: '氵', label: 'さんずい（氵）' },
        { glyph: '魚', label: 'ギョ（音）' }
      ],
      illustrationSvg: GYO_SVG
    },
    /* 共（会意: 廾＋口） */
    {
      char: '共',
      mode: 'ideograph',
      components: [
        { glyph: '廾', label: '両手（廾）' },
        { glyph: '口', label: 'ささげる器（口）' }
      ],
      illustrationSvg: KYO_B_SVG
    },
    /* 協（形声: 十＋劦） */
    {
      char: '協',
      mode: 'phono',
      components: [
        { glyph: '十', label: '十（十）' },
        { glyph: '劦', label: 'キョウ（音）' }
      ],
      illustrationSvg: '<g data-origin-fit="1" transform="translate(23.6775 5.9674) scale(0.78 0.9027)">' + KYO_C_SVG + '</g>'},
    /* 鏡（形声: 金＋竟） */
    {
      char: '鏡',
      mode: 'phono',
      components: [
        { glyph: '金', label: 'かねへん（金）' },
        { glyph: '竟', label: 'キョウ（音）' }
      ],
      illustrationSvg: '<g data-origin-fit="1" transform="translate(20.232 8.967) scale(0.78 0.9059)">' + KYO_D_SVG + '</g>'},
    /* 競（会意: 立＋兄） */
    {
      char: '競',
      mode: 'ideograph',
      components: [
        { glyph: '立', label: 'ならんで立つ人（立）' },
        { glyph: '兄', label: '走る人（兄）' }
      ],
      illustrationSvg: KYO_E_SVG
    },
    /* 極（形声: 木＋亟） */
    {
      char: '極',
      mode: 'phono',
      components: [
        { glyph: '木', label: 'きへん（木）' },
        { glyph: '亟', label: 'キョク（音）' }
      ],
      illustrationSvg: '<g data-origin-fit="1" transform="translate(21.866 8.2928) scale(0.7851 0.9264)">' + KYOKU_SVG + '</g>'},
    /* 熊（形声: 能＋灬） */
    {
      char: '熊',
      mode: 'phono',
      components: [
        { glyph: '能', label: 'くま（能）' },
        { glyph: '灬', label: 'ユウ（音）' }
      ],
      illustrationSvg: '<g data-origin-fit="1" transform="translate(25.645 12.4338) scale(0.78 0.8579)">' + YUU_SVG + '</g>'},
    /* 訓（形声: 言＋川） */
    {
      char: '訓',
      mode: 'phono',
      components: [
        { glyph: '言', label: 'ごんべん（言）' },
        { glyph: '川', label: 'クン（音）' }
      ],
      illustrationSvg: KUN_SVG
    },
    /* 軍（会意: 車＋勹） */
    {
      char: '軍',
      mode: 'ideograph',
      components: [
        { glyph: '車', label: 'くるま（車）' },
        { glyph: '勹', label: 'つつむ（勹）' }
      ],
      illustrationSvg: GUN_SVG
    }
  );

})();
