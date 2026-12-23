/* app17 v2 小5 人・心・道具・自然（バッチ 5-2: 24字）
 * 収録字: 幹 慣 眼 紀 基 寄 規 喜 技 義 逆 久 旧 救 居 許 境 均 禁 句 型 経 潔 件
 * 形声: 幹・慣・眼・紀・基・寄・規・技・義・逆・救・居・許・境・均・禁・句・型・経・潔（20字）
 * 会意: 件（1字） / 象形・指事: 喜・久・旧（3字）
 * 各字の最古古文字（甲骨文・金文・小篆・楚文字・部品古文字）の姿勢・重心・シルエットに一致させた
 * 図鑑トーンSVG。統一パレット（和紙 / 水 / 葉 / 木・土 / 太陽 / 金 / 肌 / 岩 / 藍 / 桃）＋墨線 #3a332c。
 * 寄・許は既存の小1〜小3単体字および共通部首パーツで綺麗に合成（illustrationParts）。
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
     幹 — 部品古文字「倝＋干」: 左に旗ざお（十・日・十）、右に人と干
     ========================================================= */
  var SVG_MIKI = [
    '<g stroke-linecap="round" stroke-linejoin="round">',
    '  <!-- 倝: 旗ざおの上部（十） -->',
    '  <rect x="47" y="12" width="14" height="42" rx="7" fill="#d4ab82" stroke="#3a332c" stroke-width="4.8"/>',
    '  <rect x="26" y="22" width="58" height="14" rx="7" fill="#d4ab82" stroke="#3a332c" stroke-width="4.8"/>',
    '  <path d="M 54 18 L 54 42" fill="none" stroke="#f4dec2" stroke-width="3.2"/>',
    '  <!-- 倝: 日の丸（日） -->',
    '  <ellipse cx="54" cy="80" rx="34" ry="27" fill="#fae39e" stroke="#3a332c" stroke-width="4.8"/>',
    '  <path d="M 26 80 L 82 80" fill="none" stroke="#b58524" stroke-width="3.6"/>',
    '  <circle cx="54" cy="80" r="6" fill="#e8b84b" stroke="#3a332c" stroke-width="3.2"/>',
    '  <!-- 倝: 旗ざおの下部（十） -->',
    '  <rect x="48" y="118" width="14" height="56" rx="7" fill="#d4ab82" stroke="#3a332c" stroke-width="4.8"/>',
    '  <rect x="30" y="136" width="50" height="13" rx="6" fill="#d4ab82" stroke="#3a332c" stroke-width="4.8"/>',
    '  <!-- 人: 右の旗手（人） -->',
    '  <circle cx="147" cy="28" r="13" fill="#f4dec2" stroke="#3a332c" stroke-width="4.6"/>',
    '  <path d="M 146 42 C 130 54 118 68 112 86 C 128 84 140 78 146 70 C 152 80 166 86 182 86 C 176 68 162 52 148 42 Z" fill="#f8b195" stroke="#3a332c" stroke-width="4.8"/>',
    '  <path d="M 132 70 C 138 66 142 62 146 56" fill="none" stroke="#e36846" stroke-width="3.2"/>',
    '  <!-- 干: 右の盾（干） -->',
    '  <path d="M 142 104 C 130 98 120 96 112 96 C 120 110 130 118 142 122 Z" fill="#cbd4db" stroke="#3a332c" stroke-width="4.6"/>',
    '  <path d="M 162 104 C 174 98 184 96 190 98 C 186 110 176 118 164 122 Z" fill="#cbd4db" stroke="#3a332c" stroke-width="4.6"/>',
    '  <rect x="142" y="106" width="14" height="78" rx="7" fill="#d4ab82" stroke="#3a332c" stroke-width="4.8"/>',
    '  <rect x="118" y="122" width="64" height="14" rx="7" fill="#e8b84b" stroke="#3a332c" stroke-width="4.8"/>',
    '  <path d="M 149 148 L 149 176" fill="none" stroke="#f4dec2" stroke-width="3.2"/>',
    '  ' + sparkle(94, 36, 4),
    '  ' + sparkle(182, 160, 4.2),
    '</g>'
  ].join('');

  /* =========================================================
     慣 — 部品古文字「忄＋貫」: 左に心、右上に母（貫く）、右下に貝
     ========================================================= */
  var SVG_NARE = [
    '<g stroke-linecap="round" stroke-linejoin="round">',
    '  <!-- 忄: 心 -->',
    '  <path d="M 32 108 C 10 90 10 68 22 62 C 30 58 35 64 36 70 C 37 62 44 58 50 64 C 60 78 48 98 32 108 Z" fill="#e88c8c" stroke="#3a332c" stroke-width="4.6"/>',
    '  <path d="M 34 110 L 34 166" fill="none" stroke="#3a332c" stroke-width="4.8"/>',
    '  <circle cx="34" cy="170" r="5" fill="#f4dec2" stroke="#3a332c" stroke-width="3.4"/>',
    '  <!-- 貫の上部: 母（貫き通す織り枠） -->',
    '  <rect x="78" y="20" width="98" height="60" rx="11" fill="#e8b84b" stroke="#3a332c" stroke-width="4.8"/>',
    '  <path d="M 104 24 L 104 76 M 128 24 L 128 76 M 152 24 L 152 76" fill="none" stroke="#9e6d43" stroke-width="3.6"/>',
    '  <path d="M 84 40 L 170 40 M 84 60 L 170 60" fill="none" stroke="#9e6d43" stroke-width="3.6"/>',
    '  <circle cx="140" cy="50" r="5" fill="#e36846" stroke="#3a332c" stroke-width="3"/>',
    '  <!-- 貫の下部: 貝（かいがら） -->',
    '  <path d="M 124 182 C 74 170 62 122 90 100 C 110 86 142 88 158 104 C 184 128 174 170 124 182 Z" fill="#f8b195" stroke="#3a332c" stroke-width="4.8"/>',
    '  <path d="M 124 176 C 102 156 94 130 100 106 M 124 176 C 124 150 124 126 126 102 M 124 176 C 146 156 154 130 148 106" fill="none" stroke="#c9915a" stroke-width="3.2"/>',
    '  <circle cx="124" cy="170" r="9" fill="#fff6e8" stroke="#3a332c" stroke-width="3.8"/>',
    '  ' + sparkle(68, 28, 4),
    '  ' + sparkle(182, 160, 4),
    '</g>'
  ].join('');

  /* =========================================================
     眼 — 部品古文字「目＋艮」: 左に横長の目、右に目とひざまずく人
     ========================================================= */
  var SVG_MANAKO = [
    '<g stroke-linecap="round" stroke-linejoin="round">',
    '  <!-- 目: 左の大きな目 -->',
    '  <path d="M 8 100 C 24 74 52 74 68 100 C 52 126 24 126 8 100 Z" fill="#fff6e8" stroke="#3a332c" stroke-width="4.8"/>',
    '  <circle cx="36" cy="100" r="15" fill="#4d7ea8" stroke="#3a332c" stroke-width="4"/>',
    '  <circle cx="31" cy="94" r="4" fill="#fdfaf3"/>',
    '  <!-- 艮: 右上の目 -->',
    '  <path d="M 92 52 C 108 24 154 24 172 52 C 154 80 108 80 92 52 Z" fill="#fff6e8" stroke="#3a332c" stroke-width="4.8"/>',
    '  <circle cx="132" cy="52" r="15" fill="#2d5478" stroke="#3a332c" stroke-width="4"/>',
    '  <circle cx="127" cy="46" r="4" fill="#fdfaf3"/>',
    '  <!-- 艮: ひざまずく人のからだ -->',
    '  <path d="M 102 98 C 106 84 126 80 142 86 C 160 92 174 108 178 132 C 180 150 168 164 148 170 L 162 184 C 150 190 128 190 118 184 C 122 166 108 148 102 128 C 98 116 98 106 102 98 Z" fill="#f4dec2" stroke="#3a332c" stroke-width="4.8"/>',
    '  <path d="M 128 96 C 142 104 156 118 164 136 M 116 128 C 128 140 142 150 158 156" fill="none" stroke="#d4ab82" stroke-width="3.4"/>',
    '  <path d="M 150 170 C 160 166 166 158 170 148" fill="none" stroke="#3a332c" stroke-width="4.2"/>',
    '  <circle cx="160" cy="145" r="7" fill="#f4dec2" stroke="#3a332c" stroke-width="3.4"/>',
    '  ' + sparkle(172, 26, 4),
    '  ' + sparkle(20, 160, 4.2),
    '</g>'
  ].join('');

  /* =========================================================
     紀 — 部品古文字「糸＋己」: 左に絹糸の束、右に折れ曲がる測り縄
     ========================================================= */
  var SVG_KI = [
    '<g stroke-linecap="round" stroke-linejoin="round">',
    '  <!-- 糸: 撚り合わせた絹糸 -->',
    '  <path d="M 38 28 L 38 174" fill="none" stroke="#e88c8c" stroke-width="3.6"/>',
    '  <ellipse cx="38" cy="54" rx="22" ry="17" fill="#fad0d0" stroke="#3a332c" stroke-width="4.4"/>',
    '  <ellipse cx="38" cy="92" rx="22" ry="17" fill="#fad0d0" stroke="#3a332c" stroke-width="4.4"/>',
    '  <ellipse cx="38" cy="130" rx="22" ry="17" fill="#fad0d0" stroke="#3a332c" stroke-width="4.4"/>',
    '  <ellipse cx="38" cy="164" rx="18" ry="13" fill="#fad0d0" stroke="#3a332c" stroke-width="4.4"/>',
    '  <circle cx="38" cy="22" r="9" fill="#e8b84b" stroke="#3a332c" stroke-width="4"/>',
    '  <!-- 己: 折れ曲がる縄 -->',
    '  <path d="M 156 44 C 124 38 102 54 102 80 L 102 146 C 102 170 128 184 152 176 C 170 170 176 152 168 138 C 160 124 138 120 120 128" fill="none" stroke="#3a332c" stroke-width="17"/>',
    '  <path d="M 156 44 C 124 38 102 54 102 80 L 102 146 C 102 170 128 184 152 176 C 170 170 176 152 168 138 C 160 124 138 120 120 128" fill="none" stroke="#e8b84b" stroke-width="9"/>',
    '  <path d="M 156 44 C 124 38 102 54 102 80 L 102 146 C 102 170 128 184 152 176 C 170 170 176 152 168 138 C 160 124 138 120 120 128" fill="none" stroke="#fae39e" stroke-width="3" stroke-dasharray="7 12"/>',
    '  ' + sparkle(182, 34, 4),
    '  ' + sparkle(82, 174, 4),
    '</g>'
  ].join('');

  /* =========================================================
     基 — 甲骨文「基」: 其（箕）の上に土台を置いた形
     ========================================================= */
  var SVG_MOTO = [
    '<g stroke-linecap="round" stroke-linejoin="round">',
    '  <!-- その箕（あおり） -->',
    '  <rect x="38" y="24" width="124" height="18" rx="9" fill="#c9915a" stroke="#3a332c" stroke-width="4.8"/>',
    '  <path d="M 46 42 C 46 30 154 30 154 42 L 146 120 C 142 142 58 142 54 120 Z" fill="#d4ab82" stroke="#3a332c" stroke-width="4.8"/>',
    '  <path d="M 54 62 L 146 62 M 52 84 L 148 84 M 54 106 L 146 106" fill="none" stroke="#9e6d43" stroke-width="3.4"/>',
    '  <path d="M 80 42 L 76 132 M 100 42 L 100 134 M 120 42 L 124 132" fill="none" stroke="#9e6d43" stroke-width="3.4"/>',
    '  <!-- 穀物の粒 -->',
    '  <circle cx="70" cy="54" r="4" fill="#e8b84b" stroke="#3a332c" stroke-width="2.8"/>',
    '  <circle cx="130" cy="74" r="4" fill="#e8b84b" stroke="#3a332c" stroke-width="2.8"/>',
    '  <circle cx="86" cy="98" r="4" fill="#e8b84b" stroke="#3a332c" stroke-width="2.8"/>',
    '  <!-- 土台（土） -->',
    '  <path d="M 26 152 C 42 136 158 136 174 152 L 180 172 C 156 186 44 186 20 172 Z" fill="#c9915a" stroke="#3a332c" stroke-width="4.8"/>',
    '  <path d="M 54 150 C 50 138 54 128 64 122 C 66 134 64 144 58 152 Z" fill="#68a365" stroke="#3a332c" stroke-width="3.6"/>',
    '  <path d="M 144 150 C 148 138 144 128 134 122 C 132 134 134 144 140 152 Z" fill="#68a365" stroke="#3a332c" stroke-width="3.6"/>',
    '  ' + sparkle(24, 54, 4),
    '  ' + sparkle(176, 100, 4),
    '</g>'
  ].join('');

  /* =========================================================
     規 — 小篆「規」: 左に定規（夫）、右に目とひざまずく人（見）
     ========================================================= */
  var SVG_NORI = [
    '<g stroke-linecap="round" stroke-linejoin="round">',
    '  <!-- 夫: 定規（T字のものさし） -->',
    '  <circle cx="44" cy="24" r="10" fill="#e8b84b" stroke="#3a332c" stroke-width="4.2"/>',
    '  <rect x="36" y="34" width="16" height="140" rx="7" fill="#d4ab82" stroke="#3a332c" stroke-width="4.8"/>',
    '  <rect x="16" y="44" width="58" height="14" rx="7" fill="#d4ab82" stroke="#3a332c" stroke-width="4.8"/>',
    '  <rect x="22" y="116" width="46" height="14" rx="7" fill="#c9915a" stroke="#3a332c" stroke-width="4.6"/>',
    '  <path d="M 44 54 L 44 164" fill="none" stroke="#f4dec2" stroke-width="3.2"/>',
    '  <path d="M 62 62 L 62 74 M 62 88 L 62 100 M 62 114 L 62 126 M 62 140 L 62 152" fill="none" stroke="#9e6d43" stroke-width="3.2"/>',
    '  <!-- 見: 右上の目 -->',
    '  <path d="M 102 56 C 118 28 166 28 184 56 C 166 84 118 84 102 56 Z" fill="#fff6e8" stroke="#3a332c" stroke-width="4.8"/>',
    '  <circle cx="143" cy="56" r="15" fill="#4d7ea8" stroke="#3a332c" stroke-width="4"/>',
    '  <circle cx="138" cy="50" r="4" fill="#fdfaf3"/>',
    '  <!-- 見: ひざまずく人のからだ -->',
    '  <path d="M 112 98 C 112 86 128 80 144 84 C 162 88 176 102 180 122 C 182 140 172 158 154 170 L 168 182 C 154 188 128 186 116 176 C 122 160 112 144 108 124 C 106 112 108 102 112 98 Z" fill="#f4dec2" stroke="#3a332c" stroke-width="4.8"/>',
    '  <path d="M 124 102 C 136 112 150 126 156 144 M 132 166 C 140 160 146 154 150 146" fill="none" stroke="#d4ab82" stroke-width="3.4"/>',
    '  ' + sparkle(82, 24, 4),
    '  ' + sparkle(30, 168, 4.2),
    '</g>'
  ].join('');

  /* =========================================================
     喜 — 甲骨文「喜」: 太鼓（壴）をたたいて喜ぶ口
     ========================================================= */
  var SVG_YOROKOBI = [
    '<g stroke-linecap="round" stroke-linejoin="round">',
    '  <!-- ばちを交差させる -->',
    '  <path d="M 82 38 L 98 16" fill="none" stroke="#3a332c" stroke-width="11"/>',
    '  <path d="M 82 38 L 98 16" fill="none" stroke="#e36846" stroke-width="5"/>',
    '  <path d="M 118 38 L 102 16" fill="none" stroke="#3a332c" stroke-width="11"/>',
    '  <path d="M 118 38 L 102 16" fill="none" stroke="#e36846" stroke-width="5"/>',
    '  <!-- 壴: 太鼓 -->',
    '  <ellipse cx="100" cy="58" rx="48" ry="16" fill="#fff6e8" stroke="#3a332c" stroke-width="4.8"/>',
    '  <path d="M 52 58 C 52 78 56 96 62 108 L 138 108 C 144 96 148 78 148 58 C 136 70 64 70 52 58 Z" fill="#e8b84b" stroke="#3a332c" stroke-width="4.8"/>',
    '  <circle cx="66" cy="70" r="4.5" fill="#e36846" stroke="#3a332c" stroke-width="2.8"/>',
    '  <circle cx="86" cy="76" r="4.5" fill="#e36846" stroke="#3a332c" stroke-width="2.8"/>',
    '  <circle cx="114" cy="76" r="4.5" fill="#e36846" stroke="#3a332c" stroke-width="2.8"/>',
    '  <circle cx="134" cy="70" r="4.5" fill="#e36846" stroke="#3a332c" stroke-width="2.8"/>',
    '  <!-- 鼓の台 -->',
    '  <path d="M 76 108 L 68 132 M 124 108 L 132 132" fill="none" stroke="#3a332c" stroke-width="11"/>',
    '  <path d="M 76 108 L 68 132 M 124 108 L 132 132" fill="none" stroke="#9e6d43" stroke-width="5"/>',
    '  <path d="M 70 122 L 130 122" fill="none" stroke="#3a332c" stroke-width="9"/>',
    '  <path d="M 70 122 L 130 122" fill="none" stroke="#9e6d43" stroke-width="4"/>',
    '  <!-- 口: よろこびの口 -->',
    '  <rect x="66" y="142" width="68" height="44" rx="14" fill="#fff6e8" stroke="#3a332c" stroke-width="4.8"/>',
    '  <ellipse cx="100" cy="166" rx="22" ry="12" fill="#e88c8c" stroke="#3a332c" stroke-width="3.6"/>',
    '  <path d="M 90 172 C 96 168 104 168 110 172" fill="none" stroke="#e36846" stroke-width="3.2"/>',
    '  ' + sparkle(30, 82, 4.2),
    '  ' + sparkle(172, 76, 4),
    '</g>'
  ].join('');

  /* =========================================================
     技 — 小篆「技」: 左に手（扌）、右に枝を持つ手（支）
     ========================================================= */
  var SVG_WAZA = [
    '<g stroke-linecap="round" stroke-linejoin="round">',
    '  <!-- 扌: 三本指の手 -->',
    '  <rect x="22" y="52" width="11" height="46" rx="5.5" fill="#f4dec2" stroke="#3a332c" stroke-width="4.2"/>',
    '  <rect x="36" y="46" width="11" height="52" rx="5.5" fill="#f4dec2" stroke="#3a332c" stroke-width="4.2"/>',
    '  <rect x="50" y="54" width="11" height="44" rx="5.5" fill="#f4dec2" stroke="#3a332c" stroke-width="4.2"/>',
    '  <rect x="16" y="94" width="48" height="48" rx="16" fill="#f4dec2" stroke="#3a332c" stroke-width="4.8"/>',
    '  <ellipse cx="64" cy="108" rx="8" ry="14" fill="#f4dec2" stroke="#3a332c" stroke-width="4.2"/>',
    '  <path d="M 30 108 C 38 106 44 106 52 110" fill="none" stroke="#d4ab82" stroke-width="3.2"/>',
    '  <rect x="18" y="142" width="44" height="20" rx="8" fill="#68a365" stroke="#3a332c" stroke-width="4.6"/>',
    '  <rect x="16" y="160" width="48" height="22" rx="8" fill="#b5dcb0" stroke="#3a332c" stroke-width="4.4"/>',
    '  <!-- 支: 枝 -->',
    '  <path d="M 178 46 C 152 64 130 86 116 110" fill="none" stroke="#3a332c" stroke-width="15"/>',
    '  <path d="M 178 46 C 152 64 130 86 116 110" fill="none" stroke="#9e6d43" stroke-width="8"/>',
    '  <path d="M 156 66 C 166 56 176 50 184 48" fill="none" stroke="#3a332c" stroke-width="11"/>',
    '  <path d="M 156 66 C 166 56 176 50 184 48" fill="none" stroke="#9e6d43" stroke-width="5"/>',
    '  <path d="M 148 58 C 158 42 174 38 184 44 C 178 60 162 68 148 58 Z" fill="#68a365" stroke="#3a332c" stroke-width="4"/>',
    '  <!-- 支: 枝を握る手 -->',
    '  <ellipse cx="122" cy="126" rx="22" ry="18" fill="#f4dec2" stroke="#3a332c" stroke-width="4.8"/>',
    '  <path d="M 108 122 C 116 124 124 126 132 124 M 108 132 C 116 134 122 134 130 132" fill="none" stroke="#d4ab82" stroke-width="3.2"/>',
    '  <path d="M 104 142 C 98 158 100 176 116 184 L 160 184 C 174 174 176 156 164 140 Z" fill="#4d7ea8" stroke="#3a332c" stroke-width="4.8"/>',
    '  <path d="M 118 166 C 130 162 144 162 154 166" fill="none" stroke="#2d5478" stroke-width="3.4"/>',
    '  ' + sparkle(170, 134, 4),
    '  ' + sparkle(34, 34, 4),
    '</g>'
  ].join('');

  /* =========================================================
     義 — 甲骨文「義」: 羊（いけにえ）と戈（我）
     ========================================================= */
  var SVG_GI = [
    '<g stroke-linecap="round" stroke-linejoin="round">',
    '  <!-- 羊: 左右の渦巻きの角 -->',
    '  <path d="M 68 56 C 44 50 38 28 54 20 C 70 14 82 28 72 42" fill="none" stroke="#3a332c" stroke-width="13"/>',
    '  <path d="M 68 56 C 44 50 38 28 54 20 C 70 14 82 28 72 42" fill="none" stroke="#d4ab82" stroke-width="7"/>',
    '  <path d="M 132 56 C 156 50 162 28 146 20 C 130 14 118 28 128 42" fill="none" stroke="#3a332c" stroke-width="13"/>',
    '  <path d="M 132 56 C 156 50 162 28 146 20 C 130 14 118 28 128 42" fill="none" stroke="#d4ab82" stroke-width="7"/>',
    '  <!-- 羊: 耳と顔 -->',
    '  <ellipse cx="62" cy="62" rx="11" ry="6" fill="#f4dec2" stroke="#3a332c" stroke-width="4.2"/>',
    '  <ellipse cx="138" cy="62" rx="11" ry="6" fill="#f4dec2" stroke="#3a332c" stroke-width="4.2"/>',
    '  <ellipse cx="100" cy="58" rx="27" ry="31" fill="#fff6e8" stroke="#3a332c" stroke-width="4.8"/>',
    '  <circle cx="89" cy="52" r="3.6" fill="#3a332c"/>',
    '  <circle cx="111" cy="52" r="3.6" fill="#3a332c"/>',
    '  <path d="M 94 66 C 98 70 102 70 106 66 M 100 58 L 100 64" fill="none" stroke="#3a332c" stroke-width="3.4"/>',
    '  <!-- 羊: ふわふわの毛（頭のてっぺんと襟） -->',
    '  <path d="M 70 44 C 64 28 78 16 92 22 C 98 10 116 10 122 22 C 138 16 152 30 144 46 C 132 36 80 36 70 44 Z" fill="#fdfaf3" stroke="#3a332c" stroke-width="4.4"/>',
    '  <path d="M 68 86 C 64 102 78 112 90 104 C 96 114 114 114 120 104 C 132 112 144 100 136 86 C 124 94 78 94 68 86 Z" fill="#fdfaf3" stroke="#3a332c" stroke-width="4.4"/>',
    '  <!-- 我: ほこの柄と刃 -->',
    '  <path d="M 54 182 L 148 102" fill="none" stroke="#3a332c" stroke-width="14"/>',
    '  <path d="M 54 182 L 148 102" fill="none" stroke="#9e6d43" stroke-width="7"/>',
    '  <path d="M 130 88 C 148 78 170 86 176 108 C 160 112 142 106 128 96 Z" fill="#cbd4db" stroke="#3a332c" stroke-width="4.6"/>',
    '  <path d="M 140 96 C 150 96 160 100 166 106" fill="none" stroke="#fdfaf3" stroke-width="3.2"/>',
    '  <path d="M 120 112 C 132 118 140 128 144 140" fill="none" stroke="#3a332c" stroke-width="10"/>',
    '  <path d="M 120 112 C 132 118 140 128 144 140" fill="none" stroke="#e36846" stroke-width="5"/>',
    '  <path d="M 124 132 C 130 140 132 150 130 160" fill="none" stroke="#e36846" stroke-width="4"/>',
    '  ' + sparkle(26, 100, 4.2),
    '  ' + sparkle(170, 44, 4),
    '</g>'
  ].join('');

  /* =========================================================
     逆 — 小篆「逆」: 逆さまの人（屰）と道（辶）
     ========================================================= */
  var SVG_SAKA = [
    '<g stroke-linecap="round" stroke-linejoin="round">',
    '  <!-- 屰: 逆さまの人の足（上） -->',
    '  <rect x="120" y="16" width="14" height="52" rx="7" fill="#f4dec2" stroke="#3a332c" stroke-width="4.6"/>',
    '  <rect x="146" y="16" width="14" height="52" rx="7" fill="#f4dec2" stroke="#3a332c" stroke-width="4.6"/>',
    '  <ellipse cx="140" cy="76" rx="27" ry="18" fill="#f8b195" stroke="#3a332c" stroke-width="4.8"/>',
    '  <!-- 屰: 胴と逆さまの頭 -->',
    '  <path d="M 118 90 C 118 104 122 116 132 126 L 148 126 C 158 116 162 104 162 90 Z" fill="#e88c8c" stroke="#3a332c" stroke-width="4.8"/>',
    '  <circle cx="140" cy="144" r="17" fill="#f4dec2" stroke="#3a332c" stroke-width="4.8"/>',
    '  <path d="M 128 138 C 132 132 138 130 146 132 M 146 156 C 152 156 156 152 158 148" fill="none" stroke="#d4ab82" stroke-width="3.2"/>',
    '  <path d="M 120 96 C 104 102 94 114 88 128" fill="none" stroke="#3a332c" stroke-width="13"/>',
    '  <path d="M 120 96 C 104 102 94 114 88 128" fill="none" stroke="#f4dec2" stroke-width="7"/>',
    '  <path d="M 160 96 C 172 104 180 116 184 130" fill="none" stroke="#3a332c" stroke-width="13"/>',
    '  <path d="M 160 96 C 172 104 180 116 184 130" fill="none" stroke="#f4dec2" stroke-width="7"/>',
    '  <!-- 辶: 道を曲がり行く -->',
    '  <path d="M 26 108 C 40 142 62 166 96 178 C 124 188 154 182 178 166" fill="none" stroke="#3a332c" stroke-width="19"/>',
    '  <path d="M 26 108 C 40 142 62 166 96 178 C 124 188 154 182 178 166" fill="none" stroke="#d4ab82" stroke-width="11"/>',
    '  <ellipse cx="32" cy="88" rx="11" ry="6" fill="#4d7ea8" stroke="#3a332c" stroke-width="3.4" transform="rotate(-32 32 88)"/>',
    '  <ellipse cx="54" cy="110" rx="11" ry="6" fill="#4d7ea8" stroke="#3a332c" stroke-width="3.4" transform="rotate(-18 54 110)"/>',
    '  <ellipse cx="74" cy="130" rx="11" ry="6" fill="#4d7ea8" stroke="#3a332c" stroke-width="3.4" transform="rotate(-6 74 130)"/>',
    '  ' + sparkle(174, 40, 4),
    '  ' + sparkle(40, 150, 4),
    '</g>'
  ].join('');

  /* =========================================================
     久 — 小篆「久」: 支えに寄りかかり長く続く人
     ========================================================= */
  var SVG_HISA = [
    '<g stroke-linecap="round" stroke-linejoin="round">',
    '  <!-- 支えの木 -->',
    '  <rect x="42" y="136" width="14" height="34" rx="6" fill="#d4ab82" stroke="#3a332c" stroke-width="4.6"/>',
    '  <rect x="24" y="162" width="54" height="14" rx="7" fill="#c9915a" stroke="#3a332c" stroke-width="4.8"/>',
    '  <!-- 寄りかかる人 -->',
    '  <circle cx="124" cy="44" r="17" fill="#f4dec2" stroke="#3a332c" stroke-width="4.8"/>',
    '  <path d="M 112 34 C 116 24 132 20 140 28 C 132 28 122 30 116 36 Z" fill="#5a4636" stroke="#3a332c" stroke-width="3.4"/>',
    '  <path d="M 116 62 C 100 74 84 96 74 120 C 66 140 72 160 92 168 C 106 172 120 164 126 150 C 132 136 130 118 122 102 C 134 92 140 78 138 64 Z" fill="#fae39e" stroke="#3a332c" stroke-width="4.8"/>',
    '  <path d="M 110 82 C 100 96 92 112 88 130 M 118 112 C 112 124 102 134 92 140" fill="none" stroke="#b58524" stroke-width="3.4"/>',
    '  <path d="M 96 112 C 84 126 76 142 76 156" fill="none" stroke="#3a332c" stroke-width="13"/>',
    '  <path d="M 96 112 C 84 126 76 142 76 156" fill="none" stroke="#f4dec2" stroke-width="7"/>',
    '  <ellipse cx="74" cy="158" rx="9" ry="6" fill="#f4dec2" stroke="#3a332c" stroke-width="3.4"/>',
    '  <!-- 長く続く時の輪 -->',
    '  <circle cx="162" cy="92" r="16" fill="#fae39e" stroke="#3a332c" stroke-width="4.2"/>',
    '  <path d="M 162 84 L 162 92 L 168 96" fill="none" stroke="#b58524" stroke-width="3.2"/>',
    '  ' + sparkle(36, 34, 4),
    '  ' + sparkle(172, 158, 4.2),
    '</g>'
  ].join('');

  /* =========================================================
     旧 — 甲骨文「旧」: 木に止まるふくろう（舊の原形）
     ========================================================= */
  var SVG_FURU = [
    '<g stroke-linecap="round" stroke-linejoin="round">',
    '  <!-- 尾羽（下） -->',
    '  <path d="M 88 150 L 78 184 L 100 172 L 122 184 L 112 150 Z" fill="#c9915a" stroke="#3a332c" stroke-width="4.6"/>',
    '  <!-- 胴と翼 -->',
    '  <ellipse cx="100" cy="106" rx="44" ry="54" fill="#d4ab82" stroke="#3a332c" stroke-width="4.8"/>',
    '  <path d="M 102 76 C 132 82 148 106 146 134 C 132 128 112 116 100 100 Z" fill="#c9915a" stroke="#3a332c" stroke-width="4.6"/>',
    '  <path d="M 112 92 C 124 102 132 116 134 130 M 104 104 C 112 112 120 122 124 134" fill="none" stroke="#6b4527" stroke-width="3.2"/>',
    '  <!-- 頭と耳羽 -->',
    '  <path d="M 70 34 L 80 12 L 92 32 Z" fill="#9e6d43" stroke="#3a332c" stroke-width="4.4"/>',
    '  <path d="M 130 34 L 120 12 L 108 32 Z" fill="#9e6d43" stroke="#3a332c" stroke-width="4.4"/>',
    '  <circle cx="100" cy="56" r="34" fill="#d4ab82" stroke="#3a332c" stroke-width="4.8"/>',
    '  <circle cx="86" cy="52" r="15" fill="#fff6e8" stroke="#3a332c" stroke-width="4.2"/>',
    '  <circle cx="114" cy="52" r="15" fill="#fff6e8" stroke="#3a332c" stroke-width="4.2"/>',
    '  <circle cx="86" cy="52" r="7" fill="#3a332c"/>',
    '  <circle cx="114" cy="52" r="7" fill="#3a332c"/>',
    '  <path d="M 100 60 L 91 74 L 109 74 Z" fill="#e8b84b" stroke="#3a332c" stroke-width="4"/>',
    '  <!-- 止まり木とつめ -->',
    '  <path d="M 30 168 C 70 158 130 158 172 168" fill="none" stroke="#3a332c" stroke-width="14"/>',
    '  <path d="M 30 168 C 70 158 130 158 172 168" fill="none" stroke="#9e6d43" stroke-width="7"/>',
    '  <path d="M 78 148 L 88 160 M 90 148 L 82 160 M 122 148 L 112 160 M 110 148 L 118 160" fill="none" stroke="#3a332c" stroke-width="8"/>',
    '  <path d="M 78 148 L 88 160 M 90 148 L 82 160 M 122 148 L 112 160 M 110 148 L 118 160" fill="none" stroke="#e8b84b" stroke-width="4"/>',
    '  ' + sparkle(32, 46, 4),
    '  ' + sparkle(170, 42, 4.2),
    '</g>'
  ].join('');

  /* =========================================================
     救 — 小篆「救」: 左に求め集める手（求）、右に打つ手（攵）
     ========================================================= */
  var SVG_SUKUI = [
    '<g stroke-linecap="round" stroke-linejoin="round">',
    '  <!-- 求: 毛皮の束と柱 -->',
    '  <rect x="54" y="28" width="14" height="146" rx="7" fill="#d4ab82" stroke="#3a332c" stroke-width="4.8"/>',
    '  <path d="M 30 42 C 38 18 86 18 94 42 C 94 58 80 68 62 70 C 44 68 30 58 30 42 Z" fill="#c9915a" stroke="#3a332c" stroke-width="4.8"/>',
    '  <path d="M 44 36 C 48 46 62 46 66 36 M 70 34 C 74 44 84 44 86 36" fill="none" stroke="#6b4527" stroke-width="3.2"/>',
    '  <rect x="30" y="102" width="64" height="14" rx="7" fill="#d4ab82" stroke="#3a332c" stroke-width="4.8"/>',
    '  <path d="M 28 100 C 14 106 10 120 18 132 C 26 128 32 118 34 108 Z" fill="#9fc3e0" stroke="#3a332c" stroke-width="3.8"/>',
    '  <path d="M 94 86 C 100 96 98 110 88 118 C 82 108 84 96 94 86 Z" fill="#9fc3e0" stroke="#3a332c" stroke-width="3.8"/>',
    '  <path d="M 24 148 C 22 160 30 170 42 170 C 42 158 36 148 24 148 Z" fill="#5fa8cc" stroke="#3a332c" stroke-width="3.8"/>',
    '  <path d="M 90 142 C 102 144 108 156 104 168 C 92 164 86 154 90 142 Z" fill="#5fa8cc" stroke="#3a332c" stroke-width="3.8"/>',
    '  <!-- 攵: 打つ手（木槌） -->',
    '  <rect x="128" y="26" width="46" height="28" rx="9" fill="#9e6d43" stroke="#3a332c" stroke-width="4.8"/>',
    '  <path d="M 136 36 L 166 36 M 136 46 L 166 46" fill="none" stroke="#6b4527" stroke-width="3.2"/>',
    '  <path d="M 148 56 C 142 78 132 102 120 122" fill="none" stroke="#3a332c" stroke-width="14"/>',
    '  <path d="M 148 56 C 142 78 132 102 120 122" fill="none" stroke="#d4ab82" stroke-width="7"/>',
    '  <ellipse cx="116" cy="132" rx="22" ry="18" fill="#f4dec2" stroke="#3a332c" stroke-width="4.8"/>',
    '  <path d="M 102 128 C 112 132 122 132 130 128 M 104 138 C 112 140 120 140 128 138" fill="none" stroke="#d4ab82" stroke-width="3.2"/>',
    '  <path d="M 100 148 C 92 164 98 180 114 186 L 160 186 C 172 176 174 158 164 144 Z" fill="#e36846" stroke="#3a332c" stroke-width="4.8"/>',
    '  <path d="M 114 168 C 128 164 142 164 154 168" fill="none" stroke="#b5372a" stroke-width="3.4"/>',
    '  <path d="M 178 74 C 186 84 188 98 182 110" fill="none" stroke="#e8b84b" stroke-width="4"/>',
    '  ' + sparkle(178, 152, 4.2),
    '  ' + sparkle(36, 182, 3.8),
    '</g>'
  ].join('');

  /* =========================================================
     居 — 小篆「居」: 屋根のように人が屈み、中に古（古いかまど）
     ========================================================= */
  var SVG_I = [
    '<g stroke-linecap="round" stroke-linejoin="round">',
    '  <!-- 尸: 家の屋根と人のからだ -->',
    '  <path d="M 44 26 C 44 16 60 12 100 12 C 140 12 164 16 166 34 L 170 154 C 172 172 160 184 140 184 L 64 184 C 48 184 36 172 38 156 L 46 62 Z" fill="#d4ab82" stroke="#3a332c" stroke-width="4.8"/>',
    '  <path d="M 52 34 C 76 28 124 28 156 34" fill="none" stroke="#f4dec2" stroke-width="3.4"/>',
    '  <path d="M 56 168 C 72 176 128 176 152 168" fill="none" stroke="#9e6d43" stroke-width="3.4"/>',
    '  <!-- 古: 十字の柱と囲い -->',
    '  <rect x="64" y="46" width="74" height="112" rx="14" fill="#fdfaf3" stroke="#3a332c" stroke-width="4.4"/>',
    '  <rect x="94" y="56" width="13" height="44" rx="6" fill="#c9915a" stroke="#3a332c" stroke-width="4.2"/>',
    '  <rect x="74" y="70" width="52" height="13" rx="6" fill="#c9915a" stroke="#3a332c" stroke-width="4.2"/>',
    '  <rect x="74" y="102" width="54" height="42" rx="10" fill="#e8b84b" stroke="#3a332c" stroke-width="4.6"/>',
    '  <path d="M 84 114 L 118 114 M 84 132 L 118 132" fill="none" stroke="#9e6d43" stroke-width="3.4"/>',
    '  <!-- 座布団 -->',
    '  <ellipse cx="100" cy="164" rx="28" ry="9" fill="#68a365" stroke="#3a332c" stroke-width="4"/>',
    '  ' + sparkle(26, 92, 4),
    '  ' + sparkle(178, 62, 4.2),
    '</g>'
  ].join('');

  /* =========================================================
     境 — 小篆「境」: 左に土の境界、右に竟（音＋儿）
     ========================================================= */
  var SVG_SAKAI = [
    '<g stroke-linecap="round" stroke-linejoin="round">',
    '  <!-- 土へん: 土の盛り -->',
    '  <path d="M 16 162 C 22 132 42 122 48 122 C 54 122 72 132 78 162 L 74 178 C 58 184 34 184 20 178 Z" fill="#c9915a" stroke="#3a332c" stroke-width="4.8"/>',
    '  <path d="M 26 146 L 68 146 M 22 164 L 72 164" fill="none" stroke="#9e6d43" stroke-width="3.4"/>',
    '  <path d="M 48 122 C 46 106 52 94 64 88 C 64 102 60 114 54 122 Z" fill="#68a365" stroke="#3a332c" stroke-width="3.6"/>',
    '  <!-- 竟: 音の上部 -->',
    '  <circle cx="134" cy="14" r="7" fill="#e8b84b" stroke="#3a332c" stroke-width="3.8"/>',
    '  <rect x="102" y="24" width="64" height="13" rx="6" fill="#e8b84b" stroke="#3a332c" stroke-width="4.4"/>',
    '  <circle cx="106" cy="50" r="7" fill="#e8b84b" stroke="#3a332c" stroke-width="3.8"/>',
    '  <circle cx="162" cy="50" r="7" fill="#e8b84b" stroke="#3a332c" stroke-width="3.8"/>',
    '  <!-- 竟: 日の箱 -->',
    '  <rect x="98" y="60" width="72" height="62" rx="12" fill="#fff6e8" stroke="#3a332c" stroke-width="4.8"/>',
    '  <path d="M 104 91 L 164 91" fill="none" stroke="#e8b84b" stroke-width="4"/>',
    '  <circle cx="134" cy="76" r="8" fill="#fae39e" stroke="#3a332c" stroke-width="3.4"/>',
    '  <!-- 竟: 儿の二本脚 -->',
    '  <path d="M 110 128 C 102 144 98 162 104 178 L 126 182 C 122 162 124 144 130 130 Z" fill="#f4dec2" stroke="#3a332c" stroke-width="4.6"/>',
    '  <path d="M 158 128 C 166 144 170 162 164 178 L 142 182 C 146 162 144 144 138 130 Z" fill="#f4dec2" stroke="#3a332c" stroke-width="4.6"/>',
    '  <ellipse cx="112" cy="184" rx="12" ry="6" fill="#9e6d43" stroke="#3a332c" stroke-width="3.8"/>',
    '  <ellipse cx="156" cy="184" rx="12" ry="6" fill="#9e6d43" stroke="#3a332c" stroke-width="3.8"/>',
    '  ' + sparkle(86, 40, 4),
    '  ' + sparkle(182, 160, 4.2),
    '</g>'
  ].join('');

  /* =========================================================
     均 — 部品古文字「土＋勹＋冫」: 土を平らにする柄杓（匀）
     ========================================================= */
  var SVG_HITOSHI = [
    '<g stroke-linecap="round" stroke-linejoin="round">',
    '  <!-- 土: 盛られた土 -->',
    '  <path d="M 18 174 L 16 102 C 16 86 68 86 68 102 L 66 174 C 52 182 32 182 18 174 Z" fill="#c9915a" stroke="#3a332c" stroke-width="4.8"/>',
    '  <ellipse cx="42" cy="100" rx="26" ry="11" fill="#d4ab82" stroke="#3a332c" stroke-width="4.4"/>',
    '  <path d="M 20 126 L 64 126 M 20 150 L 64 150" fill="none" stroke="#9e6d43" stroke-width="3.4"/>',
    '  <path d="M 42 88 C 38 72 44 60 58 54 C 58 70 52 82 46 88 Z" fill="#68a365" stroke="#3a332c" stroke-width="3.6"/>',
    '  <!-- 勹: 包み込む柄杓 -->',
    '  <path d="M 108 52 C 136 40 168 44 176 62 L 176 132 C 176 158 154 176 126 176" fill="none" stroke="#3a332c" stroke-width="19"/>',
    '  <path d="M 108 52 C 136 40 168 44 176 62 L 176 132 C 176 158 154 176 126 176" fill="none" stroke="#d4ab82" stroke-width="11"/>',
    '  <path d="M 110 54 C 136 44 164 46 172 62" fill="none" stroke="#f4dec2" stroke-width="3.2"/>',
    '  <!-- 冫: 中の二つのしずく -->',
    '  <path d="M 112 78 C 122 92 124 106 114 116 C 104 108 104 92 112 78 Z" fill="#9fc3e0" stroke="#3a332c" stroke-width="3.8"/>',
    '  <path d="M 130 112 C 140 126 142 140 132 150 C 122 142 122 126 130 112 Z" fill="#5fa8cc" stroke="#3a332c" stroke-width="3.8"/>',
    '  <circle cx="112" cy="100" r="2.6" fill="#fdfaf3"/>',
    '  ' + sparkle(94, 154, 4),
    '  ' + sparkle(170, 132, 4.2),
    '</g>'
  ].join('');

  /* =========================================================
     禁 — 部品古文字「林＋示」: 上の二本の木と下の祭壇
     ========================================================= */
  var SVG_KIN = [
    '<g stroke-linecap="round" stroke-linejoin="round">',
    '  <!-- 林: 左の木 -->',
    '  <rect x="40" y="56" width="13" height="36" rx="6" fill="#9e6d43" stroke="#3a332c" stroke-width="4.4"/>',
    '  <path d="M 30 60 C 20 48 24 32 38 28 C 44 16 64 14 72 26 C 84 28 88 44 80 56 C 72 64 58 64 50 58 C 44 64 34 64 30 60 Z" fill="#68a365" stroke="#3a332c" stroke-width="4.6"/>',
    '  <circle cx="40" cy="42" r="4" fill="#fad0d0" stroke="#3a332c" stroke-width="2.6"/>',
    '  <circle cx="66" cy="46" r="4" fill="#fad0d0" stroke="#3a332c" stroke-width="2.6"/>',
    '  <!-- 林: 右の木 -->',
    '  <rect x="134" y="56" width="13" height="36" rx="6" fill="#9e6d43" stroke="#3a332c" stroke-width="4.4"/>',
    '  <path d="M 112 60 C 102 48 106 32 120 28 C 126 16 146 14 154 26 C 166 28 170 44 162 56 C 154 64 140 64 132 58 C 126 64 116 64 112 60 Z" fill="#68a365" stroke="#3a332c" stroke-width="4.6"/>',
    '  <circle cx="122" cy="42" r="4" fill="#fad0d0" stroke="#3a332c" stroke-width="2.6"/>',
    '  <circle cx="148" cy="46" r="4" fill="#fad0d0" stroke="#3a332c" stroke-width="2.6"/>',
    '  <!-- 示: 祭壇（台と柱と横木） -->',
    '  <rect x="26" y="156" width="148" height="20" rx="8" fill="#cbd4db" stroke="#3a332c" stroke-width="4.8"/>',
    '  <rect x="58" y="120" width="16" height="40" rx="6" fill="#cbd4db" stroke="#3a332c" stroke-width="4.6"/>',
    '  <rect x="126" y="120" width="16" height="40" rx="6" fill="#cbd4db" stroke="#3a332c" stroke-width="4.6"/>',
    '  <rect x="38" y="102" width="124" height="16" rx="8" fill="#e36846" stroke="#3a332c" stroke-width="4.8"/>',
    '  <path d="M 84 110 C 82 128 118 128 116 110 Z" fill="#e8b84b" stroke="#3a332c" stroke-width="4.2"/>',
    '  <path d="M 92 96 C 96 86 104 86 108 96" fill="none" stroke="#cbd4db" stroke-width="4"/>',
    '  ' + sparkle(24, 88, 4),
    '  ' + sparkle(178, 90, 4.2),
    '</g>'
  ].join('');

  /* =========================================================
     句 — 甲骨文「句」: 曲がった縄（丩）が口を包む
     ========================================================= */
  var SVG_KU = [
    '<g stroke-linecap="round" stroke-linejoin="round">',
    '  <!-- 口: 小さな口 -->',
    '  <rect x="74" y="76" width="58" height="54" rx="14" fill="#fff6e8" stroke="#3a332c" stroke-width="4.8"/>',
    '  <ellipse cx="103" cy="103" rx="18" ry="13" fill="#e88c8c" stroke="#3a332c" stroke-width="3.6"/>',
    '  <ellipse cx="103" cy="108" rx="8" ry="5" fill="#e36846"/>',
    '  <!-- 丩: 大きく巻く縄 -->',
    '  <path d="M 156 38 C 110 20 66 34 46 68 C 26 102 34 146 70 170 C 104 192 150 180 170 150 C 182 130 180 104 162 88" fill="none" stroke="#3a332c" stroke-width="21"/>',
    '  <path d="M 156 38 C 110 20 66 34 46 68 C 26 102 34 146 70 170 C 104 192 150 180 170 150 C 182 130 180 104 162 88" fill="none" stroke="#e8b84b" stroke-width="12"/>',
    '  <path d="M 156 38 C 110 20 66 34 46 68 C 26 102 34 146 70 170 C 104 192 150 180 170 150 C 182 130 180 104 162 88" fill="none" stroke="#b58524" stroke-width="3.4" stroke-dasharray="8 14"/>',
    '  <path d="M 156 38 C 170 32 180 38 184 50" fill="none" stroke="#3a332c" stroke-width="15"/>',
    '  <path d="M 156 38 C 170 32 180 38 184 50" fill="none" stroke="#e8b84b" stroke-width="8"/>',
    '  ' + sparkle(38, 36, 4),
    '  ' + sparkle(174, 170, 4.2),
    '</g>'
  ].join('');

  /* =========================================================
     型 — 楚文字「型」: 刃物（刑）で土を型どる
     ========================================================= */
  var SVG_KATA = [
    '<g stroke-linecap="round" stroke-linejoin="round">',
    '  <!-- 刑: 左右の柱 -->',
    '  <rect x="48" y="22" width="16" height="80" rx="7" fill="#d4ab82" stroke="#3a332c" stroke-width="4.8"/>',
    '  <rect x="136" y="22" width="16" height="80" rx="7" fill="#d4ab82" stroke="#3a332c" stroke-width="4.8"/>',
    '  <rect x="34" y="46" width="132" height="14" rx="7" fill="#c9915a" stroke="#3a332c" stroke-width="4.6"/>',
    '  <!-- 刀: 横に走る刃 -->',
    '  <path d="M 58 112 C 84 96 124 92 158 100 L 162 120 C 128 114 92 120 66 134 Z" fill="#cbd4db" stroke="#3a332c" stroke-width="4.8"/>',
    '  <rect x="152" y="92" width="26" height="18" rx="7" fill="#9e6d43" stroke="#3a332c" stroke-width="4.4"/>',
    '  <path d="M 84 108 C 104 102 126 102 146 106" fill="none" stroke="#fdfaf3" stroke-width="3.2"/>',
    '  <!-- 土: 型の土台 -->',
    '  <path d="M 30 168 C 44 140 156 140 170 168 L 160 184 C 136 190 64 190 40 184 Z" fill="#c9915a" stroke="#3a332c" stroke-width="4.8"/>',
    '  <path d="M 100 144 C 96 132 100 120 112 114 C 114 128 110 138 104 146 Z" fill="#68a365" stroke="#3a332c" stroke-width="3.6"/>',
    '  ' + sparkle(28, 82, 4),
    '  ' + sparkle(176, 60, 4.2),
    '</g>'
  ].join('');

  /* =========================================================
     経 — 部品古文字「糸＋圣」: 左に糸の束、右に手と土
     ========================================================= */
  var SVG_HERU = [
    '<g stroke-linecap="round" stroke-linejoin="round">',
    '  <!-- 糸: 撚った糸 -->',
    '  <path d="M 38 30 L 38 170" fill="none" stroke="#e88c8c" stroke-width="3.6"/>',
    '  <ellipse cx="38" cy="52" rx="20" ry="16" fill="#fad0d0" stroke="#3a332c" stroke-width="4.4"/>',
    '  <ellipse cx="38" cy="88" rx="20" ry="16" fill="#fad0d0" stroke="#3a332c" stroke-width="4.4"/>',
    '  <ellipse cx="38" cy="124" rx="20" ry="16" fill="#fad0d0" stroke="#3a332c" stroke-width="4.4"/>',
    '  <ellipse cx="38" cy="158" rx="16" ry="12" fill="#fad0d0" stroke="#3a332c" stroke-width="4.4"/>',
    '  <circle cx="38" cy="22" r="8" fill="#e8b84b" stroke="#3a332c" stroke-width="4"/>',
    '  <!-- 圣: 手（又） -->',
    '  <path d="M 98 46 C 112 26 142 20 166 28 C 178 32 180 46 170 56 C 162 66 148 70 136 70 C 148 80 154 92 152 106 C 148 122 130 132 112 126 C 104 114 98 100 98 84 C 98 70 100 58 98 46 Z" fill="#f4dec2" stroke="#3a332c" stroke-width="4.8"/>',
    '  <path d="M 118 44 C 130 44 142 48 150 54 M 116 100 C 124 106 134 112 142 122" fill="none" stroke="#d4ab82" stroke-width="3.2"/>',
    '  <!-- 圣: 土の盛り -->',
    '  <path d="M 76 158 C 92 138 174 138 188 158 L 180 180 C 156 188 102 188 82 180 Z" fill="#c9915a" stroke="#3a332c" stroke-width="4.8"/>',
    '  <path d="M 106 152 C 102 140 106 128 118 122 C 120 136 116 146 110 154 Z" fill="#68a365" stroke="#3a332c" stroke-width="3.6"/>',
    '  ' + sparkle(30, 184, 3.8),
    '  ' + sparkle(176, 62, 4.2),
    '</g>'
  ].join('');

  /* =========================================================
     潔 — 部品古文字「氵＋㓞＋糸」: 左に水、右上に刃、右下に糸
     ========================================================= */
  var SVG_KIYOME = [
    '<g stroke-linecap="round" stroke-linejoin="round">',
    '  <!-- 氵: 三つの水滴 -->',
    '  <path d="M 30 28 C 42 46 46 60 38 72 C 30 80 18 78 14 68 C 10 58 18 44 30 28 Z" fill="#9fc3e0" stroke="#3a332c" stroke-width="4.2"/>',
    '  <path d="M 20 92 C 30 106 32 120 24 130 C 16 136 8 132 6 122 C 4 112 10 102 20 92 Z" fill="#5fa8cc" stroke="#3a332c" stroke-width="4.2"/>',
    '  <path d="M 32 142 C 44 158 46 172 38 182 C 30 190 18 186 16 176 C 14 166 22 154 32 142 Z" fill="#4d7ea8" stroke="#3a332c" stroke-width="4.2"/>',
    '  <circle cx="28" cy="54" r="2.8" fill="#fdfaf3"/>',
    '  <circle cx="18" cy="114" r="2.6" fill="#fdfaf3"/>',
    '  <!-- 㓞: 右上の刃 -->',
    '  <path d="M 64 34 C 88 18 124 18 152 28 L 172 44 C 160 56 132 64 104 64 C 84 64 70 56 64 46 Z" fill="#cbd4db" stroke="#3a332c" stroke-width="4.8"/>',
    '  <rect x="150" y="28" width="30" height="18" rx="7" fill="#9e6d43" stroke="#3a332c" stroke-width="4.4"/>',
    '  <path d="M 82 40 C 100 34 122 34 140 36 M 104 50 L 104 58 M 122 48 L 122 58" fill="none" stroke="#4d7ea8" stroke-width="3.2"/>',
    '  <!-- 糸: 右下の糸束 -->',
    '  <ellipse cx="116" cy="108" rx="25" ry="17" fill="#fad0d0" stroke="#3a332c" stroke-width="4.4"/>',
    '  <ellipse cx="140" cy="140" rx="27" ry="18" fill="#fad0d0" stroke="#3a332c" stroke-width="4.4"/>',
    '  <ellipse cx="112" cy="170" rx="25" ry="15" fill="#fad0d0" stroke="#3a332c" stroke-width="4.4"/>',
    '  <path d="M 116 122 C 128 130 138 140 142 152 M 138 154 C 130 160 120 166 112 172" fill="none" stroke="#e88c8c" stroke-width="3.4"/>',
    '  <circle cx="104" cy="96" r="8" fill="#e8b84b" stroke="#3a332c" stroke-width="3.8"/>',
    '  ' + sparkle(76, 88, 3.8),
    '  ' + sparkle(174, 88, 4),
    '</g>'
  ].join('');

  /* =========================================================
     件 — 小篆「件」: 人（亻）と牛を並べて分ける
     ========================================================= */
  var SVG_KEN = [
    '<g stroke-linecap="round" stroke-linejoin="round">',
    '  <!-- 亻: 立つ人 -->',
    '  <circle cx="46" cy="42" r="17" fill="#f4dec2" stroke="#3a332c" stroke-width="4.8"/>',
    '  <path d="M 30 38 C 32 22 52 18 62 28 C 54 26 46 28 40 34 Z" fill="#5a4636" stroke="#3a332c" stroke-width="3.6"/>',
    '  <path d="M 32 62 C 24 88 22 118 30 144 L 34 170 C 48 176 60 172 66 166 L 64 140 C 72 118 70 86 58 62 Z" fill="#4d7ea8" stroke="#3a332c" stroke-width="4.8"/>',
    '  <path d="M 36 84 C 48 94 58 102 64 112" fill="none" stroke="#3a332c" stroke-width="12"/>',
    '  <path d="M 36 84 C 48 94 58 102 64 112" fill="none" stroke="#4d7ea8" stroke-width="6"/>',
    '  <path d="M 40 84 C 34 108 34 130 40 150" fill="none" stroke="#2d5478" stroke-width="3.2"/>',
    '  <ellipse cx="40" cy="180" rx="11" ry="6" fill="#9e6d43" stroke="#3a332c" stroke-width="3.6"/>',
    '  <ellipse cx="60" cy="180" rx="11" ry="6" fill="#9e6d43" stroke="#3a332c" stroke-width="3.6"/>',
    '  <!-- 牛: 角のある牛 -->',
    '  <path d="M 132 50 C 120 38 120 24 132 16" fill="none" stroke="#3a332c" stroke-width="13"/>',
    '  <path d="M 132 50 C 120 38 120 24 132 16" fill="none" stroke="#fff6e8" stroke-width="6"/>',
    '  <path d="M 166 50 C 178 38 178 24 168 16" fill="none" stroke="#3a332c" stroke-width="13"/>',
    '  <path d="M 166 50 C 178 38 178 24 168 16" fill="none" stroke="#fff6e8" stroke-width="6"/>',
    '  <ellipse cx="150" cy="68" rx="27" ry="23" fill="#d4ab82" stroke="#3a332c" stroke-width="4.8"/>',
    '  <ellipse cx="130" cy="58" rx="9" ry="6" fill="#c9915a" stroke="#3a332c" stroke-width="3.6"/>',
    '  <ellipse cx="170" cy="58" rx="9" ry="6" fill="#c9915a" stroke="#3a332c" stroke-width="3.6"/>',
    '  <ellipse cx="142" cy="80" rx="14" ry="11" fill="#f8b195" stroke="#3a332c" stroke-width="4"/>',
    '  <circle cx="156" cy="64" r="3.6" fill="#3a332c"/>',
    '  <!-- 牛: 胴と脚 -->',
    '  <ellipse cx="138" cy="114" rx="42" ry="30" fill="#c9915a" stroke="#3a332c" stroke-width="4.8"/>',
    '  <path d="M 126 88 C 140 96 158 96 172 88" fill="none" stroke="#3a332c" stroke-width="10"/>',
    '  <path d="M 126 88 C 140 96 158 96 172 88" fill="none" stroke="#e8b84b" stroke-width="5"/>',
    '  <rect x="106" y="138" width="13" height="38" rx="6" fill="#c9915a" stroke="#3a332c" stroke-width="4.6"/>',
    '  <rect x="126" y="140" width="13" height="36" rx="6" fill="#c9915a" stroke="#3a332c" stroke-width="4.6"/>',
    '  <rect x="148" y="140" width="13" height="36" rx="6" fill="#c9915a" stroke="#3a332c" stroke-width="4.6"/>',
    '  <rect x="166" y="138" width="13" height="38" rx="6" fill="#c9915a" stroke="#3a332c" stroke-width="4.6"/>',
    '  <path d="M 104 168 L 120 168 M 124 168 L 140 168 M 146 168 L 162 168 M 164 168 L 180 168" fill="none" stroke="#3a332c" stroke-width="7"/>',
    '  <path d="M 177 108 C 184 122 186 138 184 152" fill="none" stroke="#3a332c" stroke-width="10"/>',
    '  <path d="M 177 108 C 184 122 186 138 184 152" fill="none" stroke="#9e6d43" stroke-width="5"/>',
    '  ' + sparkle(96, 30, 4),
    '  ' + sparkle(24, 150, 4.2),
    '</g>'
  ].join('');

  window.APP17_V2_ITEMS.push(
    /* 幹（形声: 倝＋干） */
    {
      char: '幹',
      mode: 'phono',
      components: [
        { glyph: '倝', label: 'はたざお（倝）' },
        { glyph: '干', label: 'カン（音）' }
      ],
      illustrationSvg: SVG_MIKI
    },
    /* 慣（形声: 忄＋貫） */
    {
      char: '慣',
      mode: 'phono',
      components: [
        { glyph: '忄', label: 'りっしんべん（忄）' },
        { glyph: '貫', label: 'カン（音）' }
      ],
      illustrationSvg: SVG_NARE
    },
    /* 眼（形声: 目＋艮） */
    {
      char: '眼',
      mode: 'phono',
      components: [
        { glyph: '目', label: 'めへん（目）' },
        { glyph: '艮', label: 'ガン（音）' }
      ],
      illustrationSvg: SVG_MANAKO
    },
    /* 紀（形声: 糸＋己） */
    {
      char: '紀',
      mode: 'phono',
      components: [
        { glyph: '糸', label: 'いとへん（糸）' },
        { glyph: '己', label: 'キ（音）' }
      ],
      illustrationSvg: SVG_KI
    },
    /* 基（形声: 土＋其） */
    {
      char: '基',
      mode: 'phono',
      components: [
        { glyph: '土', label: 'つち（土）' },
        { glyph: '其', label: 'キ（音）' }
      ],
      illustrationSvg: SVG_MOTO
    },
    /* 寄（形声: 宀＋奇・部品合成） */
    {
      char: '寄',
      mode: 'phono',
      components: [
        { glyph: '宀', label: 'うかんむり（宀）' },
        { glyph: '奇', label: 'キ（音）' }
      ],
      illustrationParts: [
        { part: '宀', box: { x: 38, y: 2, w: 124, h: 46 }, preserveAspectRatio: 'none' },
        { part: '大', box: { x: 44, y: 48, w: 112, h: 66 }, preserveAspectRatio: 'none' },
        { part: '可', box: { x: 42, y: 110, w: 116, h: 84 }, preserveAspectRatio: 'none' }
      ]
    },
    /* 規（形声: 夫＋見） */
    {
      char: '規',
      mode: 'phono',
      components: [
        { glyph: '夫', label: 'ものさし（夫）' },
        { glyph: '見', label: 'キ（音）' }
      ],
      illustrationSvg: SVG_NORI
    },
    /* 喜（指事: 壴＋口） */
    {
      char: '喜',
      mode: 'pictograph',
      components: [
        { glyph: '壴', label: 'たいこ（壴）' },
        { glyph: '口', label: 'くち（口）' }
      ],
      illustrationSvg: '<g data-origin-fit="1" transform="translate(19.795 0.4345) scale(0.825 0.9735)">' + SVG_YOROKOBI + '</g>'},
    /* 技（形声: 扌＋支） */
    {
      char: '技',
      mode: 'phono',
      components: [
        { glyph: '扌', label: 'てへん（扌）' },
        { glyph: '支', label: 'ギ（音）' }
      ],
      illustrationSvg: '<g data-origin-fit="1" transform="translate(11.284 -9.0538) scale(0.871 1.0278)">' + SVG_WAZA + '</g>'},
    /* 義（形声: 羊＋我） */
    {
      char: '義',
      mode: 'phono',
      components: [
        { glyph: '羊', label: 'ひつじ（羊）' },
        { glyph: '我', label: 'ギ（音）' }
      ],
      illustrationSvg: SVG_GI
    },
    /* 逆（形声: 辶＋屰） */
    {
      char: '逆',
      mode: 'phono',
      components: [
        { glyph: '辶', label: 'しんにょう（辶）' },
        { glyph: '屰', label: 'ギャク（音）' }
      ],
      illustrationSvg: SVG_SAKA
    },
    /* 久（象形） */
    {
      char: '久',
      mode: 'pictograph',
      illustrationSvg: '<g data-origin-fit="1" transform="translate(15.8358 10.1192) scale(0.8226 0.9707)">' + SVG_HISA + '</g>'},
    /* 旧（象形） */
    {
      char: '旧',
      mode: 'pictograph',
      illustrationSvg: '<g data-origin-fit="1" transform="translate(16.7391 4.4844) scale(0.8267 0.9755)">' + SVG_FURU + '</g>'},
    /* 救（形声: 攵＋求） */
    {
      char: '救',
      mode: 'phono',
      components: [
        { glyph: '攵', label: 'ぼくづくり（攵）' },
        { glyph: '求', label: 'キュウ（音）' }
      ],
      illustrationSvg: SVG_SUKUI
    },
    /* 居（形声: 尸＋古） */
    {
      char: '居',
      mode: 'phono',
      components: [
        { glyph: '尸', label: 'しかばね（尸）' },
        { glyph: '古', label: 'キョ（音）' }
      ],
      illustrationSvg: SVG_I
    },
    /* 許（形声: 言＋午・部品合成） */
    {
      char: '許',
      mode: 'phono',
      components: [
        { glyph: '言', label: 'ごんべん（言）' },
        { glyph: '午', label: 'キョ（音）' }
      ],
      illustrationParts: [
        { part: '言', box: { x: 6, y: 16, w: 74, h: 168 }, preserveAspectRatio: 'none' },
        { part: '午', box: { x: 84, y: 10, w: 106, h: 180 }, preserveAspectRatio: 'none' }
      ]
    },
    /* 境（形声: 土＋竟） */
    {
      char: '境',
      mode: 'phono',
      components: [
        { glyph: '土', label: 'つちへん（土）' },
        { glyph: '竟', label: 'キョウ（音）' }
      ],
      illustrationSvg: SVG_SAKAI
    },
    /* 均（形声: 土＋匀） */
    {
      char: '均',
      mode: 'phono',
      components: [
        { glyph: '土', label: 'つちへん（土）' },
        { glyph: '匀', label: 'キン（音）' }
      ],
      illustrationSvg: SVG_HITOSHI
    },
    /* 禁（形声: 示＋林） */
    {
      char: '禁',
      mode: 'phono',
      components: [
        { glyph: '示', label: 'しめす（示）' },
        { glyph: '林', label: 'キン（音）' }
      ],
      illustrationSvg: SVG_KIN
    },
    /* 句（形声: 口＋丩） */
    {
      char: '句',
      mode: 'phono',
      components: [
        { glyph: '口', label: 'くち（口）' },
        { glyph: '丩', label: 'ク（音）' }
      ],
      illustrationSvg: '<g data-origin-fit="1" transform="translate(7.6125 -5.8448) scale(0.8484 1.0011)">' + SVG_KU + '</g>'},
    /* 型（形声: 土＋刑） */
    {
      char: '型',
      mode: 'phono',
      components: [
        { glyph: '土', label: 'つち（土）' },
        { glyph: '刑', label: 'ケイ（音）' }
      ],
      illustrationSvg: SVG_KATA
    },
    /* 経（形声: 糸＋圣） */
    {
      char: '経',
      mode: 'phono',
      components: [
        { glyph: '糸', label: 'いとへん（糸）' },
        { glyph: '圣', label: 'ケイ（音）' }
      ],
      illustrationSvg: SVG_HERU
    },
    /* 潔（形声: 氵＋絜） */
    {
      char: '潔',
      mode: 'phono',
      components: [
        { glyph: '氵', label: 'さんずい（氵）' },
        { glyph: '絜', label: 'ケツ（音）' }
      ],
      illustrationSvg: SVG_KIYOME
    },
    /* 件（会意: 亻＋牛） */
    {
      char: '件',
      mode: 'ideograph',
      components: [
        { glyph: '亻', label: 'にんべん（亻）' },
        { glyph: '牛', label: 'うし（牛）' }
      ],
      illustrationSvg: '<g data-origin-fit="1" transform="translate(20.8248 17.268) scale(0.78 0.882)">' + SVG_KEN + '</g>'}
  );
})();
