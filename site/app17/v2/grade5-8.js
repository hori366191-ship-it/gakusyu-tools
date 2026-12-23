/* app17 v2 小5 バッチ 5-8（24字・配当順）
 * 収録字: 複 仏 粉 編 弁 保 墓 報 豊 防 貿 暴 脈 務 夢 迷 綿 輸 余 容 略 留 領 歴
 * 形声: 複・仏・粉・編・墓・防・貿・脈・務・迷・輸・容・略・留・領・歴（16字）
 * 会意: 報・豊・暴・綿（4字）
 * 象形: 弁・保・夢・余（4字）
 * 各字の最古古文字（甲骨文・金文・小篆・部品古文字）の姿勢・重心・シルエットに一致させた
 * 図鑑トーンSVG。統一パレット（和紙 / 水 / 葉 / 木・土 / 太陽 / 金 / 肌 / 岩 / 藍 / 桃）＋墨線 #3a332c。
 * 防・脈は既存の共通部首パーツおよび小1〜小4単体字で部品古文字の配置に一致させて合成（illustrationParts）。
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
     複 — 小篆「複」: 左に衣服の「衤」、右に音の「复」（日＋夂）
     ========================================================= */
  var FUKU_SVG = [
    '<g stroke-linecap="round" stroke-linejoin="round">',
    '  <!-- 衤: ころも -->',
    '  <path d="M 24 76 C 14 94 12 120 18 140 C 26 146 36 144 44 136" fill="#4d7ea8" stroke="#3a332c" stroke-width="4.8"/>',
    '  <path d="M 78 74 C 90 90 92 114 86 134 C 78 140 70 138 64 130" fill="#5fa8cc" stroke="#3a332c" stroke-width="4.8"/>',
    '  <path d="M 36 58 L 52 28 L 70 58 L 60 64 L 52 44 L 44 64 Z" fill="#fff6e8" stroke="#3a332c" stroke-width="4.6"/>',
    '  <path d="M 34 60 C 30 88 28 132 30 168 C 36 178 70 178 78 168 C 80 132 76 88 70 60 C 60 56 44 56 34 60 Z" fill="#4d7ea8" stroke="#3a332c" stroke-width="5"/>',
    '  <path d="M 52 66 L 52 164" fill="none" stroke="#3a332c" stroke-width="3.6"/>',
    '  <rect x="34" y="112" width="38" height="12" rx="6" fill="#e8b84b" stroke="#3a332c" stroke-width="4.2"/>',
    '  <path d="M 40 74 C 38 96 38 122 40 150" fill="none" stroke="#9fc3e0" stroke-width="3.6"/>',
    '  <!-- 复: 日 + 夂（歩む足） -->',
    '  <rect x="112" y="26" width="58" height="44" rx="14" fill="#fae39e" stroke="#3a332c" stroke-width="5"/>',
    '  <path d="M 118 48 L 164 48" fill="none" stroke="#3a332c" stroke-width="4"/>',
    '  <path d="M 118 82 C 136 90 152 106 158 124 L 144 130 C 138 114 126 102 112 94 Z" fill="#d4ab82" stroke="#3a332c" stroke-width="4.8"/>',
    '  <path d="M 142 126 C 160 138 172 158 172 178 L 154 178 C 154 162 146 146 132 136 Z" fill="#c9915a" stroke="#3a332c" stroke-width="4.8"/>',
    '  <path d="M 156 150 C 158 162 160 170 162 174" fill="none" stroke="#fff6e8" stroke-width="3.2"/>',
    '  ' + sparkle(178, 36, 4.4),
    '  ' + sparkle(96, 168, 4),
    '</g>'
  ].join('');

  /* =========================================================
     仏 — 小篆「佛」: 左に人「亻」、右に音の「弗」（二本の木を結ぶひも）
     ========================================================= */
  var HOTOKE_SVG = [
    '<g stroke-linecap="round" stroke-linejoin="round">',
    '  <!-- 亻: 人 -->',
    '  <circle cx="52" cy="42" r="18" fill="#f4dec2" stroke="#3a332c" stroke-width="4.8"/>',
    '  <path d="M 34 42 C 34 24 46 18 54 18 C 68 18 76 28 74 44 C 64 34 46 34 34 42 Z" fill="#6b4527" stroke="#3a332c" stroke-width="4.4"/>',
    '  <circle cx="46" cy="44" r="2.4" fill="#3a332c"/>',
    '  <circle cx="60" cy="44" r="2.4" fill="#3a332c"/>',
    '  <path d="M 48 52 C 52 56 58 56 62 52" fill="none" stroke="#3a332c" stroke-width="3.4"/>',
    '  <path d="M 34 64 C 28 96 26 134 28 170 C 34 180 68 180 74 170 C 76 134 72 96 66 64 C 58 60 42 60 34 64 Z" fill="#4d7ea8" stroke="#3a332c" stroke-width="5"/>',
    '  <path d="M 38 74 C 34 100 34 130 36 156" fill="none" stroke="#9fc3e0" stroke-width="3.6"/>',
    '  <!-- 弗: 二本の木を結ぶひも -->',
    '  <rect x="98" y="24" width="18" height="156" rx="9" fill="#e8c9a0" stroke="#3a332c" stroke-width="4.8"/>',
    '  <rect x="132" y="24" width="18" height="156" rx="9" fill="#e8c9a0" stroke="#3a332c" stroke-width="4.8"/>',
    '  <path d="M 94 86 C 112 70 138 74 152 90 C 166 106 158 128 138 130 C 120 132 106 120 110 108 C 114 98 128 96 140 104" fill="none" stroke="#3a332c" stroke-width="12"/>',
    '  <path d="M 94 86 C 112 70 138 74 152 90 C 166 106 158 128 138 130 C 120 132 106 120 110 108 C 114 98 128 96 140 104" fill="none" stroke="#e36846" stroke-width="5.6"/>',
    '  <path d="M 107 52 L 107 78 M 141 140 L 141 166" fill="none" stroke="#9e6d43" stroke-width="3.6"/>',
    '  ' + sparkle(84, 156, 4),
    '  ' + sparkle(172, 50, 4),
    '</g>'
  ].join('');

  /* =========================================================
     粉 — 小篆「粉」: 左に米、右に音の「分」（八＋刀）
     ========================================================= */
  var KONA_SVG = [
    '<g stroke-linecap="round" stroke-linejoin="round">',
    '  <!-- 米: こめつぶ -->',
    '  <ellipse cx="42" cy="58" rx="9" ry="15" transform="rotate(-24 42 58)" fill="#fff6e8" stroke="#3a332c" stroke-width="4.2"/>',
    '  <ellipse cx="62" cy="56" rx="9" ry="15" transform="rotate(20 62 56)" fill="#fff6e8" stroke="#3a332c" stroke-width="4.2"/>',
    '  <rect x="47" y="40" width="12" height="122" rx="6" fill="#d4ab82" stroke="#3a332c" stroke-width="4.4"/>',
    '  <rect x="26" y="84" width="56" height="12" rx="6" fill="#e8b84b" stroke="#3a332c" stroke-width="4.2"/>',
    '  <ellipse cx="36" cy="112" rx="9" ry="14" transform="rotate(-28 36 112)" fill="#fff6e8" stroke="#3a332c" stroke-width="4.2"/>',
    '  <ellipse cx="72" cy="112" rx="9" ry="14" transform="rotate(28 72 112)" fill="#fff6e8" stroke="#3a332c" stroke-width="4.2"/>',
    '  <path d="M 48 140 C 40 150 34 160 30 172 L 44 176 C 46 164 52 154 60 146 Z" fill="#b58524" stroke="#3a332c" stroke-width="4.4"/>',
    '  <path d="M 58 140 C 66 150 72 160 76 172 L 62 176 C 60 164 54 154 46 146 Z" fill="#b58524" stroke="#3a332c" stroke-width="4.4"/>',
    '  <!-- 分: 八 + 刀 -->',
    '  <path d="M 138 28 C 126 44 110 60 94 70 C 112 74 128 66 142 48 Z" fill="#fff6e8" stroke="#3a332c" stroke-width="4.8"/>',
    '  <path d="M 138 28 C 150 44 166 60 182 70 C 164 74 148 66 134 48 Z" fill="#fff6e8" stroke="#3a332c" stroke-width="4.8"/>',
    '  <path d="M 112 104 C 136 96 160 102 170 114 C 174 128 172 142 164 154 C 146 160 124 154 110 144 C 116 132 116 116 112 104 Z" fill="#cbd4db" stroke="#3a332c" stroke-width="5"/>',
    '  <path d="M 118 116 C 134 110 150 112 162 120" fill="none" stroke="#8e9aa3" stroke-width="3.6"/>',
    '  <rect x="128" y="150" width="18" height="30" rx="8" fill="#9e6d43" stroke="#3a332c" stroke-width="4.6"/>',
    '  <circle cx="96" cy="124" r="6" fill="#fff6e8" stroke="#3a332c" stroke-width="3.4"/>',
    '  <circle cx="90" cy="142" r="5" fill="#fff6e8" stroke="#3a332c" stroke-width="3.4"/>',
    '  <circle cx="100" cy="158" r="6" fill="#fff6e8" stroke="#3a332c" stroke-width="3.4"/>',
    '  ' + sparkle(180, 44, 4),
    '  ' + sparkle(92, 40, 3.6),
    '</g>'
  ].join('');

  /* =========================================================
     編 — 甲骨文・小篆「編」: 左に糸、右に音の「扁」（戸＋冊）
     ========================================================= */
  var HEN_SVG = [
    '<g stroke-linecap="round" stroke-linejoin="round">',
    '  <!-- 糸: いと -->',
    '  <circle cx="54" cy="34" r="8" fill="#e36846" stroke="#3a332c" stroke-width="4.2"/>',
    '  <ellipse cx="54" cy="62" rx="25" ry="19" fill="#fad0d0" stroke="#3a332c" stroke-width="4.8"/>',
    '  <ellipse cx="54" cy="104" rx="25" ry="19" fill="#f8b195" stroke="#3a332c" stroke-width="4.8"/>',
    '  <path d="M 40 58 C 48 52 60 52 68 58" fill="none" stroke="#fff6e8" stroke-width="3.4"/>',
    '  <path d="M 40 100 C 48 94 60 94 68 100" fill="none" stroke="#fff6e8" stroke-width="3.4"/>',
    '  <path d="M 40 118 C 34 138 44 156 38 176" fill="none" stroke="#3a332c" stroke-width="11"/>',
    '  <path d="M 40 118 C 34 138 44 156 38 176" fill="none" stroke="#f8b195" stroke-width="5"/>',
    '  <path d="M 54 122 C 56 144 50 162 54 180" fill="none" stroke="#3a332c" stroke-width="11"/>',
    '  <path d="M 54 122 C 56 144 50 162 54 180" fill="none" stroke="#e88c8c" stroke-width="5"/>',
    '  <path d="M 68 118 C 74 138 64 156 70 176" fill="none" stroke="#3a332c" stroke-width="11"/>',
    '  <path d="M 68 118 C 74 138 64 156 70 176" fill="none" stroke="#f8b195" stroke-width="5"/>',
    '  <!-- 扁: 戸 + 冊 -->',
    '  <rect x="96" y="20" width="84" height="13" rx="6" fill="#9e6d43" stroke="#3a332c" stroke-width="4.6"/>',
    '  <rect x="102" y="33" width="72" height="40" rx="9" fill="#e7c98f" stroke="#3a332c" stroke-width="4.8"/>',
    '  <path d="M 138 37 L 138 69" fill="none" stroke="#3a332c" stroke-width="4"/>',
    '  <circle cx="126" cy="54" r="4.4" fill="#6b4527"/>',
    '  <circle cx="150" cy="54" r="4.4" fill="#6b4527"/>',
    '  <rect x="104" y="82" width="14" height="94" rx="7" fill="#e8c9a0" stroke="#3a332c" stroke-width="4.6"/>',
    '  <rect x="123" y="82" width="14" height="94" rx="7" fill="#e8c9a0" stroke="#3a332c" stroke-width="4.6"/>',
    '  <rect x="142" y="82" width="14" height="94" rx="7" fill="#e8c9a0" stroke="#3a332c" stroke-width="4.6"/>',
    '  <rect x="161" y="82" width="14" height="94" rx="7" fill="#e8c9a0" stroke="#3a332c" stroke-width="4.6"/>',
    '  <rect x="98" y="106" width="76" height="11" rx="5" fill="#e36846" stroke="#3a332c" stroke-width="4.2"/>',
    '  <rect x="98" y="146" width="76" height="11" rx="5" fill="#e36846" stroke="#3a332c" stroke-width="4.2"/>',
    '  ' + sparkle(178, 78, 4),
    '  ' + sparkle(92, 30, 3.6),
    '</g>'
  ].join('');

  /* =========================================================
     弁 — 部品古文字（厶＋廾）: 上の冠の渦と、両手を打ち合わせる様子
     ========================================================= */
  var BEN_SVG = [
    '<g stroke-linecap="round" stroke-linejoin="round">',
    '  <!-- 厶: 冠・結び紐の渦 -->',
    '  <path d="M 68 42 C 60 26 82 18 100 22 C 122 26 136 42 130 58 C 124 72 104 80 88 72 C 74 66 74 52 88 44 C 102 36 122 42 130 54" fill="none" stroke="#3a332c" stroke-width="14"/>',
    '  <path d="M 68 42 C 60 26 82 18 100 22 C 122 26 136 42 130 58 C 124 72 104 80 88 72 C 74 66 74 52 88 44 C 102 36 122 42 130 54" fill="none" stroke="#5fa8cc" stroke-width="6.6"/>',
    '  <circle cx="68" cy="42" r="5" fill="#e8b84b" stroke="#3a332c" stroke-width="3.4"/>',
    '  <circle cx="130" cy="54" r="5" fill="#e8b84b" stroke="#3a332c" stroke-width="3.4"/>',
    '  <!-- 廾: 両手を打ち合わせる -->',
    '  <g transform="rotate(14 66 146)">',
    '    <rect x="36" y="158" width="52" height="24" rx="10" fill="#68a365" stroke="#3a332c" stroke-width="4.8"/>',
    '    <rect x="34" y="118" width="46" height="44" rx="16" fill="#f4dec2" stroke="#3a332c" stroke-width="4.8"/>',
    '    <rect x="42" y="92" width="12" height="36" rx="6" fill="#f4dec2" stroke="#3a332c" stroke-width="4.2"/>',
    '    <rect x="56" y="88" width="12" height="40" rx="6" fill="#f4dec2" stroke="#3a332c" stroke-width="4.2"/>',
    '    <rect x="70" y="94" width="11" height="34" rx="5.5" fill="#f4dec2" stroke="#3a332c" stroke-width="4.2"/>',
    '    <path d="M 42 136 C 54 140 64 140 74 136" fill="none" stroke="#c9915a" stroke-width="3.4"/>',
    '  </g>',
    '  <g transform="rotate(-14 134 146)">',
    '    <rect x="112" y="158" width="52" height="24" rx="10" fill="#4d7ea8" stroke="#3a332c" stroke-width="4.8"/>',
    '    <rect x="120" y="118" width="46" height="44" rx="16" fill="#f4dec2" stroke="#3a332c" stroke-width="4.8"/>',
    '    <rect x="146" y="92" width="12" height="36" rx="6" fill="#f4dec2" stroke="#3a332c" stroke-width="4.2"/>',
    '    <rect x="132" y="88" width="12" height="40" rx="6" fill="#f4dec2" stroke="#3a332c" stroke-width="4.2"/>',
    '    <rect x="119" y="94" width="11" height="34" rx="5.5" fill="#f4dec2" stroke="#3a332c" stroke-width="4.2"/>',
    '    <path d="M 126 136 C 136 140 146 140 158 136" fill="none" stroke="#c9915a" stroke-width="3.4"/>',
    '  </g>',
    '  <!-- 手を打つ音 -->',
    '  <path d="M 96 104 L 88 92 M 104 104 L 112 92" fill="none" stroke="#e8b84b" stroke-width="4.6"/>',
    '  ' + sparkle(28, 96, 4),
    '  ' + sparkle(174, 100, 4),
    '</g>'
  ].join('');

  /* =========================================================
     保 — 甲骨文「保」: 人が子どもを背負う様子
     ========================================================= */
  var TAMOTSU_SVG = [
    '<g stroke-linecap="round" stroke-linejoin="round">',
    '  <!-- 大人: 子どもを背負う -->',
    '  <circle cx="56" cy="44" r="19" fill="#f4dec2" stroke="#3a332c" stroke-width="4.8"/>',
    '  <path d="M 37 44 C 37 26 48 18 58 18 C 72 18 80 30 77 46 C 66 36 50 36 37 44 Z" fill="#6b4527" stroke="#3a332c" stroke-width="4.4"/>',
    '  <circle cx="50" cy="46" r="2.4" fill="#3a332c"/>',
    '  <circle cx="64" cy="46" r="2.4" fill="#3a332c"/>',
    '  <path d="M 52 54 C 56 58 62 58 66 54" fill="none" stroke="#3a332c" stroke-width="3.4"/>',
    '  <path d="M 34 68 C 24 96 24 132 32 168 L 82 168 C 88 132 86 96 76 68 C 66 62 44 62 34 68 Z" fill="#4d7ea8" stroke="#3a332c" stroke-width="5"/>',
    '  <path d="M 38 82 C 32 108 32 136 36 158" fill="none" stroke="#9fc3e0" stroke-width="3.6"/>',
    '  <rect x="28" y="160" width="30" height="16" rx="8" fill="#6b4527" stroke="#3a332c" stroke-width="4.2"/>',
    '  <rect x="58" y="160" width="30" height="16" rx="8" fill="#6b4527" stroke="#3a332c" stroke-width="4.2"/>',
    '  <!-- 子: 背負われた子ども -->',
    '  <path d="M 104 96 C 98 78 108 60 128 58 C 148 56 164 68 162 88 C 160 108 144 120 126 118 C 114 116 106 108 104 96 Z" fill="#f8b195" stroke="#3a332c" stroke-width="5"/>',
    '  <circle cx="130" cy="52" r="18" fill="#f4dec2" stroke="#3a332c" stroke-width="4.8"/>',
    '  <path d="M 113 46 C 116 32 128 28 136 30 C 146 32 150 40 148 50 C 138 42 124 42 113 46 Z" fill="#6b4527" stroke="#3a332c" stroke-width="4.2"/>',
    '  <circle cx="124" cy="54" r="2.4" fill="#3a332c"/>',
    '  <circle cx="138" cy="54" r="2.4" fill="#3a332c"/>',
    '  <path d="M 126 62 C 130 66 134 66 138 62" fill="none" stroke="#3a332c" stroke-width="3.4"/>',
    '  <!-- 大人の腕 -->',
    '  <path d="M 72 84 C 88 92 104 88 118 76" fill="none" stroke="#3a332c" stroke-width="15"/>',
    '  <path d="M 72 84 C 88 92 104 88 118 76" fill="none" stroke="#4d7ea8" stroke-width="7.6"/>',
    '  <circle cx="124" cy="74" r="9" fill="#f4dec2" stroke="#3a332c" stroke-width="4"/>',
    '  <path d="M 106 112 C 118 114 132 112 144 106" fill="none" stroke="#c9915a" stroke-width="3.6"/>',
    '  ' + sparkle(166, 38, 4.4),
    '  ' + sparkle(26, 136, 3.8),
    '</g>'
  ].join('');

  /* =========================================================
     墓 — 小篆「墓」: 艸＋日＋大の「莫」と、下の「土」
     ========================================================= */
  var HAKA_SVG = [
    '<g stroke-linecap="round" stroke-linejoin="round">',
    '  <!-- 艸: くさ -->',
    '  <path d="M 58 58 C 56 42 54 32 52 24 C 60 32 66 44 68 58 Z" fill="#68a365" stroke="#3a332c" stroke-width="4.4"/>',
    '  <path d="M 68 58 C 74 44 82 34 92 28 C 88 42 82 52 76 58 Z" fill="#68a365" stroke="#3a332c" stroke-width="4.4"/>',
    '  <path d="M 50 58 C 42 48 36 40 34 32 C 44 38 54 46 60 58 Z" fill="#b5dcb0" stroke="#3a332c" stroke-width="4.4"/>',
    '  <path d="M 142 58 C 144 42 146 32 148 24 C 140 32 134 44 132 58 Z" fill="#68a365" stroke="#3a332c" stroke-width="4.4"/>',
    '  <path d="M 132 58 C 126 44 118 34 108 28 C 112 42 118 52 124 58 Z" fill="#68a365" stroke="#3a332c" stroke-width="4.4"/>',
    '  <path d="M 150 58 C 158 48 164 40 166 32 C 156 38 146 46 140 58 Z" fill="#b5dcb0" stroke="#3a332c" stroke-width="4.4"/>',
    '  <!-- 日 -->',
    '  <rect x="62" y="50" width="76" height="44" rx="16" fill="#fae39e" stroke="#3a332c" stroke-width="5"/>',
    '  <path d="M 68 72 L 132 72" fill="none" stroke="#3a332c" stroke-width="4.2"/>',
    '  <!-- 大 -->',
    '  <path d="M 100 94 C 78 106 58 122 44 142 L 58 148 C 72 132 86 120 100 112 C 114 120 128 132 142 148 L 156 142 C 142 122 122 106 100 94 Z" fill="#68a365" stroke="#3a332c" stroke-width="4.8"/>',
    '  <rect x="93" y="98" width="14" height="52" rx="7" fill="#4f8a52" stroke="#3a332c" stroke-width="4.4"/>',
    '  <!-- 土 -->',
    '  <path d="M 58 176 C 60 160 76 150 100 150 C 124 150 140 160 142 176 Z" fill="#c9915a" stroke="#3a332c" stroke-width="4.8"/>',
    '  <rect x="44" y="170" width="112" height="14" rx="7" fill="#9e6d43" stroke="#3a332c" stroke-width="4.8"/>',
    '  <path d="M 100 150 C 96 140 98 132 102 126 C 106 134 106 142 104 150 Z" fill="#b5dcb0" stroke="#3a332c" stroke-width="4"/>',
    '  <path d="M 100 150 C 108 142 116 138 122 138 C 118 146 110 150 100 150 Z" fill="#68a365" stroke="#3a332c" stroke-width="4"/>',
    '  ' + sparkle(178, 48, 4.4),
    '  ' + sparkle(24, 96, 4),
    '</g>'
  ].join('');

  /* =========================================================
     報 — 金文「報」: 左に罪人を裁く手の形「幸」、右にひざまずく人「卩」と応える手「又」
     ========================================================= */
  var MUKUIRU_SVG = [
    '<g stroke-linecap="round" stroke-linejoin="round">',
    '  <!-- 幸: 罪人を裁く手の形（木のさおと手かせ） -->',
    '  <rect x="46" y="24" width="54" height="16" rx="8" fill="#e8c9a0" stroke="#3a332c" stroke-width="4.6"/>',
    '  <rect x="58" y="22" width="16" height="156" rx="8" fill="#d4ab82" stroke="#3a332c" stroke-width="5"/>',
    '  <path d="M 66 68 C 50 74 38 84 30 96" fill="none" stroke="#3a332c" stroke-width="12"/>',
    '  <path d="M 66 68 C 50 74 38 84 30 96" fill="none" stroke="#d4ab82" stroke-width="5.6"/>',
    '  <path d="M 70 68 C 86 74 98 84 106 96" fill="none" stroke="#3a332c" stroke-width="12"/>',
    '  <path d="M 70 68 C 86 74 98 84 106 96" fill="none" stroke="#d4ab82" stroke-width="5.6"/>',
    '  <rect x="32" y="104" width="78" height="30" rx="15" fill="#e8c9a0" stroke="#3a332c" stroke-width="4.8"/>',
    '  <circle cx="50" cy="119" r="9" fill="#fff6e8" stroke="#3a332c" stroke-width="4"/>',
    '  <circle cx="92" cy="119" r="9" fill="#fff6e8" stroke="#3a332c" stroke-width="4"/>',
    '  <rect x="36" y="146" width="70" height="14" rx="7" fill="#d4ab82" stroke="#3a332c" stroke-width="4.4"/>',
    '  <rect x="44" y="170" width="54" height="12" rx="6" fill="#9e6d43" stroke="#3a332c" stroke-width="4.4"/>',
    '  <!-- 卩: ひざまずく人 -->',
    '  <circle cx="128" cy="54" r="16" fill="#f4dec2" stroke="#3a332c" stroke-width="4.6"/>',
    '  <path d="M 111 54 C 111 38 122 32 130 32 C 142 32 148 44 145 58 C 136 48 122 48 111 54 Z" fill="#6b4527" stroke="#3a332c" stroke-width="4.2"/>',
    '  <circle cx="122" cy="56" r="2.2" fill="#3a332c"/>',
    '  <circle cx="134" cy="56" r="2.2" fill="#3a332c"/>',
    '  <path d="M 126 63 C 129 66 132 66 135 63" fill="none" stroke="#3a332c" stroke-width="3.2"/>',
    '  <path d="M 114 74 C 104 94 104 118 114 140 L 152 140 C 158 118 154 92 142 74 C 134 70 122 70 114 74 Z" fill="#68a365" stroke="#3a332c" stroke-width="5"/>',
    '  <rect x="112" y="134" width="52" height="18" rx="9" fill="#4f8a52" stroke="#3a332c" stroke-width="4.4"/>',
    '  <path d="M 118 84 C 112 102 112 118 116 132" fill="none" stroke="#b5dcb0" stroke-width="3.6"/>',
    '  <!-- 又: 応える手 -->',
    '  <path d="M 146 92 C 160 100 168 114 172 134" fill="none" stroke="#3a332c" stroke-width="15"/>',
    '  <path d="M 146 92 C 160 100 168 114 172 134" fill="none" stroke="#68a365" stroke-width="7.6"/>',
    '  <rect x="162" y="116" width="10" height="22" rx="5" fill="#f4dec2" stroke="#3a332c" stroke-width="4"/>',
    '  <rect x="173" y="118" width="10" height="22" rx="5" fill="#f4dec2" stroke="#3a332c" stroke-width="4"/>',
    '  <circle cx="172" cy="146" r="11" fill="#f4dec2" stroke="#3a332c" stroke-width="4.4"/>',
    '  <!-- 応える声 -->',
    '  <path d="M 150 34 C 158 34 164 38 168 44 M 152 46 C 158 46 162 48 164 52" fill="none" stroke="#e8b84b" stroke-width="4.4"/>',
    '  ' + sparkle(172, 24, 4),
    '  ' + sparkle(24, 160, 4),
    '</g>'
  ].join('');

  /* =========================================================
     豊 — 甲骨文「豊」: 上に二つの玉、下に太鼓「壴」と台
     ========================================================= */
  var YUTAKA_SVG = [
    '<g stroke-linecap="round" stroke-linejoin="round">',
    '  <!-- 玉: 二つの玉 -->',
    '  <path d="M 100 92 C 86 80 70 68 54 56" fill="none" stroke="#3a332c" stroke-width="12"/>',
    '  <path d="M 100 92 C 86 80 70 68 54 56" fill="none" stroke="#68a365" stroke-width="5.6"/>',
    '  <path d="M 100 92 C 114 80 130 68 146 56" fill="none" stroke="#3a332c" stroke-width="12"/>',
    '  <path d="M 100 92 C 114 80 130 68 146 56" fill="none" stroke="#68a365" stroke-width="5.6"/>',
    '  <path d="M 40 38 C 52 30 66 34 68 48 C 70 62 58 74 44 70 C 54 62 56 50 40 38 Z" fill="#b5dcb0" stroke="#3a332c" stroke-width="4.6"/>',
    '  <path d="M 160 38 C 148 30 134 34 132 48 C 130 62 142 74 156 70 C 146 62 144 50 160 38 Z" fill="#b5dcb0" stroke="#3a332c" stroke-width="4.6"/>',
    '  <circle cx="54" cy="52" r="4" fill="#fdfaf3" stroke="#3a332c" stroke-width="3"/>',
    '  <circle cx="146" cy="52" r="4" fill="#fdfaf3" stroke="#3a332c" stroke-width="3"/>',
    '  <circle cx="100" cy="96" r="8" fill="#e8b84b" stroke="#3a332c" stroke-width="4"/>',
    '  <!-- 壴: 太鼓と台 -->',
    '  <rect x="56" y="110" width="88" height="46" rx="22" fill="#e36846" stroke="#3a332c" stroke-width="5"/>',
    '  <ellipse cx="100" cy="110" rx="44" ry="11" fill="#fae39e" stroke="#3a332c" stroke-width="4.8"/>',
    '  <path d="M 64 138 C 80 144 120 144 136 138" fill="none" stroke="#fad0d0" stroke-width="3.6"/>',
    '  <circle cx="66" cy="130" r="3.4" fill="#fae39e" stroke="#3a332c" stroke-width="2.4"/>',
    '  <circle cx="134" cy="130" r="3.4" fill="#fae39e" stroke="#3a332c" stroke-width="2.4"/>',
    '  <rect x="68" y="154" width="14" height="24" rx="7" fill="#9e6d43" stroke="#3a332c" stroke-width="4.4"/>',
    '  <rect x="118" y="154" width="14" height="24" rx="7" fill="#9e6d43" stroke="#3a332c" stroke-width="4.4"/>',
    '  <rect x="54" y="170" width="92" height="12" rx="6" fill="#9e6d43" stroke="#3a332c" stroke-width="4.8"/>',
    '  ' + sparkle(178, 42, 4.2),
    '  ' + sparkle(24, 72, 4),
    '</g>'
  ].join('');

  /* =========================================================
     貿 — 部品古文字（卯＋貝）: 上に開いた戸の「卯」、下に貝の「貝」
     ========================================================= */
  var BOUEKI_SVG = [
    '<g stroke-linecap="round" stroke-linejoin="round">',
    '  <!-- 卯: 開いた戸の二枚 -->',
    '  <path d="M 94 18 C 76 24 56 36 42 52 C 56 66 74 80 92 88 C 86 70 86 44 94 18 Z" fill="#e8c9a0" stroke="#3a332c" stroke-width="5"/>',
    '  <path d="M 106 18 C 124 24 144 36 158 52 C 144 66 126 80 108 88 C 114 70 114 44 106 18 Z" fill="#e8c9a0" stroke="#3a332c" stroke-width="5"/>',
    '  <circle cx="62" cy="54" r="5" fill="#6b4527" stroke="#3a332c" stroke-width="2.8"/>',
    '  <circle cx="138" cy="54" r="5" fill="#6b4527" stroke="#3a332c" stroke-width="2.8"/>',
    '  <path d="M 100 16 L 100 88" fill="none" stroke="#3a332c" stroke-width="4.4"/>',
    '  <circle cx="100" cy="26" r="6" fill="#e8b84b" stroke="#3a332c" stroke-width="3.4"/>',
    '  <!-- 貝: かいがら -->',
    '  <path d="M 100 98 C 132 98 160 116 162 142 C 164 166 138 184 100 184 C 62 184 36 166 38 142 C 40 116 68 98 100 98 Z" fill="#f8b195" stroke="#3a332c" stroke-width="5"/>',
    '  <path d="M 100 110 C 120 110 136 124 136 142 C 136 160 120 172 100 172 C 80 172 64 160 64 142 C 64 124 80 110 100 110 Z" fill="#fad0d0" stroke="#3a332c" stroke-width="4"/>',
    '  <path d="M 100 114 L 100 168" fill="none" stroke="#3a332c" stroke-width="4.6"/>',
    '  <path d="M 91 124 L 109 124 M 89 136 L 111 136 M 89 148 L 111 148 M 91 160 L 109 160" fill="none" stroke="#3a332c" stroke-width="3.6"/>',
    '  <path d="M 56 126 C 50 134 48 144 50 154 M 144 126 C 150 134 152 144 150 154" fill="none" stroke="#c9915a" stroke-width="3.6"/>',
    '  ' + sparkle(176, 94, 4),
    '  ' + sparkle(24, 98, 4),
    '</g>'
  ].join('');

  /* =========================================================
     暴 — 甲骨文「暴」: 上に太陽「日」、両手「廾」、下に日にさらす米「米」
     ========================================================= */
  /* =========================================================
     暴 — 甲骨文「暴」: 左上に縦長の太陽「日」、右に両手と米「米」
     ========================================================= */
  /* =========================================================
     暴 — 甲骨文「暴」: 左上に縦長の太陽「日」、右に両手と米「米」
     ========================================================= */
  var ABARERU_SVG = [
    '<g stroke-linecap="round" stroke-linejoin="round">',
    '  <!-- 日: 縦長の太陽 -->',
    '  <rect x="79" y="32" width="14" height="46" rx="7" fill="#e8b84b" stroke="#3a332c" stroke-width="4.6"/>',
    '  <rect x="75" y="25" width="25" height="8" rx="4" fill="#f0c766" stroke="#3a332c" stroke-width="4.2"/>',
    '  <rect x="74" y="77" width="26" height="8" rx="4" fill="#f0c766" stroke="#3a332c" stroke-width="4.2"/>',
    '  <circle cx="83" cy="50" r="2" fill="#3a332c"/>',
    '  <circle cx="89" cy="50" r="2" fill="#3a332c"/>',
    '  <path d="M 83 58 C 85 61 88 61 90 58" fill="none" stroke="#3a332c" stroke-width="3"/>',
    '  <!-- 左の手: 米をすくい上げる -->',
    '  <rect x="92" y="58" width="7" height="26" rx="3.5" fill="#f4dec2" stroke="#3a332c" stroke-width="3.8"/>',
    '  <rect x="99" y="54" width="7" height="30" rx="3.5" fill="#f4dec2" stroke="#3a332c" stroke-width="3.8"/>',
    '  <rect x="106" y="58" width="7" height="26" rx="3.5" fill="#f4dec2" stroke="#3a332c" stroke-width="3.8"/>',
    '  <path d="M 88 94 C 86 82 94 74 103 76 C 110 78 113 86 110 94 C 106 102 92 102 88 94 Z" fill="#f4dec2" stroke="#3a332c" stroke-width="4.4"/>',
    '  <!-- 右の手: もう片方の手をそえる -->',
    '  <rect x="112" y="60" width="6.5" height="28" rx="3.2" fill="#f4dec2" stroke="#3a332c" stroke-width="3.8"/>',
    '  <rect x="119" y="56" width="6.5" height="32" rx="3.2" fill="#f4dec2" stroke="#3a332c" stroke-width="3.8"/>',
    '  <rect x="125.5" y="62" width="6.5" height="26" rx="3.2" fill="#f4dec2" stroke="#3a332c" stroke-width="3.8"/>',
    '  <path d="M 108 96 C 106 84 115 76 124 79 C 132 82 134 92 130 98 C 124 106 112 104 108 96 Z" fill="#f4dec2" stroke="#3a332c" stroke-width="4.4"/>',
    '  <!-- 米: 縦に連なる米つぶ -->',
    '  <path d="M 104 102 C 106 118 104 138 100 156" fill="none" stroke="#68a365" stroke-width="7"/>',
    '  <ellipse cx="96" cy="112" rx="7" ry="10" fill="#fae39e" stroke="#3a332c" stroke-width="4" transform="rotate(-18 96 112)"/>',
    '  <ellipse cx="117" cy="116" rx="7" ry="10" fill="#fae39e" stroke="#3a332c" stroke-width="4" transform="rotate(18 117 116)"/>',
    '  <ellipse cx="95" cy="130" rx="7" ry="10" fill="#fae39e" stroke="#3a332c" stroke-width="4" transform="rotate(-18 95 130)"/>',
    '  <ellipse cx="114" cy="134" rx="7" ry="10" fill="#f0c766" stroke="#3a332c" stroke-width="4" transform="rotate(18 114 134)"/>',
    '  <ellipse cx="96" cy="148" rx="6.4" ry="9" fill="#fae39e" stroke="#3a332c" stroke-width="3.8" transform="rotate(-14 96 148)"/>',
    '  <ellipse cx="110" cy="151" rx="6.4" ry="9" fill="#f0c766" stroke="#3a332c" stroke-width="3.8" transform="rotate(14 110 151)"/>',
    '  <path d="M 98 158 C 92 164 90 170 92 175 C 100 174 108 168 110 160 Z" fill="#8fbf6a" stroke="#3a332c" stroke-width="4"/>',
    '  <path d="M 104 158 C 110 164 112 170 110 175 C 104 174 100 168 100 160 Z" fill="#68a365" stroke="#3a332c" stroke-width="4"/>',
    '</g>'
  ].join('');

  /* =========================================================
     務 — 金文「務」: 左に矛「矛」、右に音の「敄」（手に道具＋力）
     ========================================================= */
  var TSUTOMERU_SVG = [
    '<g stroke-linecap="round" stroke-linejoin="round">',
    '  <!-- 矛: ほこ（穂先と飾り紐） -->',
    '  <path d="M 68 14 L 84 34 L 68 48 L 52 34 Z" fill="#cbd4db" stroke="#3a332c" stroke-width="4.6"/>',
    '  <rect x="61" y="44" width="14" height="134" rx="7" fill="#d4ab82" stroke="#3a332c" stroke-width="5"/>',
    '  <rect x="42" y="60" width="52" height="11" rx="5.5" fill="#9e6d43" stroke="#3a332c" stroke-width="4.2"/>',
    '  <ellipse cx="40" cy="86" rx="13" ry="10" fill="#fae39e" stroke="#3a332c" stroke-width="4.4"/>',
    '  <ellipse cx="96" cy="86" rx="13" ry="10" fill="#fae39e" stroke="#3a332c" stroke-width="4.4"/>',
    '  <path d="M 40 96 C 40 106 44 114 50 120 M 96 96 C 96 106 92 114 86 120" fill="none" stroke="#e36846" stroke-width="5"/>',
    '  <circle cx="68" cy="112" r="9" fill="#e36846" stroke="#3a332c" stroke-width="4"/>',
    '  <path d="M 64 120 C 58 130 54 138 52 146 M 72 120 C 78 130 82 138 84 146" fill="none" stroke="#e36846" stroke-width="5"/>',
    '  <!-- 攵・力: 道具を持つ手と力こぶ -->',
    '  <rect x="122" y="26" width="50" height="24" rx="10" transform="rotate(-12 147 38)" fill="#c9915a" stroke="#3a332c" stroke-width="4.8"/>',
    '  <path d="M 148 52 C 150 78 152 104 154 130" fill="none" stroke="#3a332c" stroke-width="17"/>',
    '  <path d="M 148 52 C 150 78 152 104 154 130" fill="none" stroke="#9e6d43" stroke-width="9"/>',
    '  <path d="M 176 178 C 170 152 160 132 150 114 L 134 122 C 146 142 156 162 160 182 Z" fill="#68a365" stroke="#3a332c" stroke-width="4.8"/>',
    '  <circle cx="148" cy="112" r="14" fill="#f4dec2" stroke="#3a332c" stroke-width="4.6"/>',
    '  <path d="M 138 104 C 142 98 152 98 156 104 M 136 112 C 142 108 154 108 160 112" fill="none" stroke="#3a332c" stroke-width="3.4"/>',
    '  <path d="M 144 122 C 148 126 154 126 158 122" fill="none" stroke="#c9915a" stroke-width="3.4"/>',
    '  <path d="M 160 140 C 166 148 170 156 172 164" fill="none" stroke="#b5dcb0" stroke-width="3.6"/>',
    '  ' + sparkle(178, 60, 4.2),
    '  ' + sparkle(28, 150, 4),
    '</g>'
  ].join('');

  /* =========================================================
     夢 — 甲骨文「夢」: 寝台の上で人が寝ている様子と夢の雲
     ========================================================= */
  var YUME_SVG = [
    '<g stroke-linecap="round" stroke-linejoin="round">',
    '  <!-- 寝台（爿） -->',
    '  <rect x="156" y="40" width="16" height="140" rx="8" fill="#9e6d43" stroke="#3a332c" stroke-width="4.8"/>',
    '  <rect x="130" y="62" width="40" height="12" rx="6" fill="#d4ab82" stroke="#3a332c" stroke-width="4.4"/>',
    '  <rect x="130" y="118" width="40" height="12" rx="6" fill="#d4ab82" stroke="#3a332c" stroke-width="4.4"/>',
    '  <!-- 寝具 -->',
    '  <path d="M 36 118 C 58 104 122 126 166 166 C 150 184 68 184 40 164 Z" fill="#9fc3e0" stroke="#3a332c" stroke-width="4.8"/>',
    '  <path d="M 46 126 C 70 118 112 136 148 166" fill="none" stroke="#bce2f2" stroke-width="3.8"/>',
    '  <!-- 寝ている人 -->',
    '  <circle cx="64" cy="98" r="20" fill="#f4dec2" stroke="#3a332c" stroke-width="4.8"/>',
    '  <path d="M 44 94 C 44 74 56 66 66 66 C 80 66 88 78 86 96 C 76 84 58 84 44 94 Z" fill="#6b4527" stroke="#3a332c" stroke-width="4.4"/>',
    '  <path d="M 54 100 C 58 104 64 104 68 100" fill="none" stroke="#3a332c" stroke-width="3.6"/>',
    '  <path d="M 58 110 C 62 113 68 113 72 110" fill="none" stroke="#3a332c" stroke-width="3.2"/>',
    '  <path d="M 80 98 C 102 100 130 124 150 160 C 136 174 106 178 82 164 C 66 148 64 116 80 98 Z" fill="#f8b195" stroke="#3a332c" stroke-width="5"/>',
    '  <path d="M 90 116 C 104 120 118 130 130 144" fill="none" stroke="#fad0d0" stroke-width="3.8"/>',
    '  <path d="M 88 136 C 100 140 112 148 122 158" fill="none" stroke="#fad0d0" stroke-width="3.8"/>',
    '  <!-- 夢の雲 -->',
    '  <path d="M 50 52 C 38 52 32 40 38 30 C 44 20 58 18 66 26 C 72 14 92 14 98 26 C 110 22 122 32 118 44 C 130 48 130 64 116 68 C 102 72 88 68 82 60 C 72 70 52 66 48 58 C 46 56 46 54 50 52 Z" fill="#fdfaf3" stroke="#3a332c" stroke-width="4.4"/>',
    '  <circle cx="74" cy="80" r="5" fill="#fdfaf3" stroke="#3a332c" stroke-width="3.4"/>',
    '  <circle cx="80" cy="92" r="3.4" fill="#fdfaf3" stroke="#3a332c" stroke-width="3"/>',
    '  ' + sparkle(94, 40, 8),
    '  ' + sparkle(178, 30, 4),
    '</g>'
  ].join('');

  /* =========================================================
     迷 — 小篆「迷」: 曲がりくねった道「辶」と音の「米」
     ========================================================= */
  var MAYOU_SVG = [
    '<g stroke-linecap="round" stroke-linejoin="round">',
    '  <!-- 辶: 曲がりくねった道 -->',
    '  <path d="M 56 30 C 38 52 38 80 54 102 C 68 122 66 144 52 160 C 68 174 100 180 136 176 C 156 174 170 166 176 156" fill="none" stroke="#3a332c" stroke-width="22"/>',
    '  <path d="M 56 30 C 38 52 38 80 54 102 C 68 122 66 144 52 160 C 68 174 100 180 136 176 C 156 174 170 166 176 156" fill="none" stroke="#e8c9a0" stroke-width="13"/>',
    '  <path d="M 56 30 C 38 52 38 80 54 102 C 68 122 66 144 52 160 C 68 174 100 180 136 176 C 156 174 170 166 176 156" fill="none" stroke="#fff6e8" stroke-width="3" stroke-dasharray="7 9"/>',
    '  <!-- 米 -->',
    '  <rect x="128" y="34" width="11" height="88" rx="5.5" fill="#b58524" stroke="#3a332c" stroke-width="4.2"/>',
    '  <rect x="102" y="70" width="62" height="11" rx="5.5" fill="#b58524" stroke="#3a332c" stroke-width="4.2"/>',
    '  <ellipse cx="114" cy="48" rx="8" ry="14" transform="rotate(-26 114 48)" fill="#fff6e8" stroke="#3a332c" stroke-width="4"/>',
    '  <ellipse cx="154" cy="48" rx="8" ry="14" transform="rotate(26 154 48)" fill="#fff6e8" stroke="#3a332c" stroke-width="4"/>',
    '  <ellipse cx="112" cy="98" rx="8" ry="14" transform="rotate(-26 112 98)" fill="#fff6e8" stroke="#3a332c" stroke-width="4"/>',
    '  <ellipse cx="156" cy="98" rx="8" ry="14" transform="rotate(26 156 98)" fill="#fff6e8" stroke="#3a332c" stroke-width="4"/>',
    '  <path d="M 130 118 C 122 128 114 136 106 142 L 118 148 C 124 140 132 132 140 122 Z" fill="#b58524" stroke="#3a332c" stroke-width="4.2"/>',
    '  <path d="M 138 118 C 146 128 154 136 162 142 L 150 148 C 144 140 136 132 128 122 Z" fill="#b58524" stroke="#3a332c" stroke-width="4.2"/>',
    '  <!-- 迷いの渦 -->',
    '  <path d="M 170 30 C 180 36 182 48 174 54 C 168 58 160 56 158 50 C 158 44 164 42 168 44" fill="none" stroke="#e8b84b" stroke-width="4.4"/>',
    '  ' + sparkle(88, 50, 4),
    '  ' + sparkle(100, 146, 3.6),
    '</g>'
  ].join('');

  /* =========================================================
     綿 — 小篆「綿」: 左に糸、右に白い絹布「帛」（白＋巾）
     ========================================================= */
  var WATA_SVG = [
    '<g stroke-linecap="round" stroke-linejoin="round">',
    '  <!-- 糸: いと -->',
    '  <circle cx="54" cy="32" r="8" fill="#e36846" stroke="#3a332c" stroke-width="4.2"/>',
    '  <ellipse cx="54" cy="58" rx="25" ry="19" fill="#fad0d0" stroke="#3a332c" stroke-width="4.8"/>',
    '  <ellipse cx="54" cy="100" rx="25" ry="19" fill="#f8b195" stroke="#3a332c" stroke-width="4.8"/>',
    '  <path d="M 40 54 C 48 48 60 48 68 54" fill="none" stroke="#fff6e8" stroke-width="3.4"/>',
    '  <path d="M 40 96 C 48 90 60 90 68 96" fill="none" stroke="#fff6e8" stroke-width="3.4"/>',
    '  <path d="M 40 114 C 34 134 44 152 38 174" fill="none" stroke="#3a332c" stroke-width="11"/>',
    '  <path d="M 40 114 C 34 134 44 152 38 174" fill="none" stroke="#f8b195" stroke-width="5"/>',
    '  <path d="M 54 118 C 56 140 50 158 54 178" fill="none" stroke="#3a332c" stroke-width="11"/>',
    '  <path d="M 54 118 C 56 140 50 158 54 178" fill="none" stroke="#e88c8c" stroke-width="5"/>',
    '  <path d="M 68 114 C 74 134 64 152 70 174" fill="none" stroke="#3a332c" stroke-width="11"/>',
    '  <path d="M 68 114 C 74 134 64 152 70 174" fill="none" stroke="#f8b195" stroke-width="5"/>',
    '  <!-- 帛: 白い絹布 -->',
    '  <path d="M 132 28 C 128 20 134 14 142 18" fill="none" stroke="#e36846" stroke-width="4.4"/>',
    '  <rect x="106" y="28" width="66" height="56" rx="16" fill="#fdfaf3" stroke="#3a332c" stroke-width="5"/>',
    '  <path d="M 114 54 L 164 54" fill="none" stroke="#3a332c" stroke-width="4.2"/>',
    '  <path d="M 104 94 L 176 94 L 176 164 C 166 180 148 182 140 170 C 136 180 116 184 104 172 Z" fill="#fdfaf3" stroke="#3a332c" stroke-width="4.8"/>',
    '  <path d="M 140 96 L 140 174" fill="none" stroke="#3a332c" stroke-width="4"/>',
    '  <path d="M 118 100 C 114 124 114 146 118 164 M 162 100 C 166 124 166 146 162 164" fill="none" stroke="#e8c9a0" stroke-width="3.6"/>',
    '  <circle cx="170" cy="152" r="11" fill="#fff6e8" stroke="#3a332c" stroke-width="4"/>',
    '  <circle cx="176" cy="162" r="9" fill="#fff6e8" stroke="#3a332c" stroke-width="4"/>',
    '  <path d="M 166 162 C 162 168 160 174 160 180" fill="none" stroke="#68a365" stroke-width="4"/>',
    '  ' + sparkle(94, 162, 4),
    '  ' + sparkle(96, 28, 3.6),
    '</g>'
  ].join('');

  /* =========================================================
     輸 — 小篆「輸」: 左に車、右に音の「俞」（亼＋舟＋刂）
     ========================================================= */
  var OKURU_SVG = [
    '<g stroke-linecap="round" stroke-linejoin="round">',
    '  <!-- 車 -->',
    '  <rect x="54" y="22" width="12" height="48" rx="6" fill="#9e6d43" stroke="#3a332c" stroke-width="4.4"/>',
    '  <rect x="34" y="38" width="52" height="11" rx="5.5" fill="#d4ab82" stroke="#3a332c" stroke-width="4.2"/>',
    '  <rect x="32" y="66" width="56" height="11" rx="5.5" fill="#d4ab82" stroke="#3a332c" stroke-width="4.2"/>',
    '  <circle cx="60" cy="104" r="31" fill="#e8c9a0" stroke="#3a332c" stroke-width="5"/>',
    '  <circle cx="60" cy="104" r="20" fill="#fff6e8" stroke="#3a332c" stroke-width="4.2"/>',
    '  <path d="M 60 84 L 60 124 M 40 104 L 80 104 M 46 90 L 74 118 M 74 90 L 46 118" fill="none" stroke="#3a332c" stroke-width="3.6"/>',
    '  <circle cx="60" cy="104" r="6" fill="#9e6d43" stroke="#3a332c" stroke-width="3.4"/>',
    '  <rect x="54" y="132" width="12" height="44" rx="6" fill="#9e6d43" stroke="#3a332c" stroke-width="4.4"/>',
    '  <rect x="34" y="162" width="52" height="12" rx="6" fill="#d4ab82" stroke="#3a332c" stroke-width="4.6"/>',
    '  <!-- 俞: 亼 + 舟 + 刂 -->',
    '  <path d="M 140 22 L 180 48 L 166 62 L 140 46 L 114 62 L 100 48 Z" fill="#e8b84b" stroke="#3a332c" stroke-width="4.8"/>',
    '  <rect x="122" y="64" width="36" height="9" rx="4.5" fill="#b58524" stroke="#3a332c" stroke-width="3.8"/>',
    '  <path d="M 114 78 C 106 96 106 122 114 144 C 128 154 148 154 160 144 C 168 122 168 96 160 78 C 148 72 126 72 114 78 Z" fill="#9fc3e0" stroke="#3a332c" stroke-width="5"/>',
    '  <path d="M 112 96 L 162 96" fill="none" stroke="#3a332c" stroke-width="4"/>',
    '  <path d="M 132 80 C 130 104 130 124 132 148 M 144 80 C 146 104 146 124 144 148" fill="none" stroke="#3a332c" stroke-width="3.6"/>',
    '  <rect x="162" y="84" width="9" height="88" rx="4.5" fill="#cbd4db" stroke="#3a332c" stroke-width="4"/>',
    '  <rect x="174" y="96" width="9" height="70" rx="4.5" fill="#cbd4db" stroke="#3a332c" stroke-width="4"/>',
    '  ' + sparkle(90, 164, 4),
    '  ' + sparkle(176, 32, 4),
    '</g>'
  ].join('');

  /* =========================================================
     余 — 甲骨文「余」: 屋根の下に柱を立てた形と、余った米の俵
     ========================================================= */
  var AMARI_SVG = [
    '<g stroke-linecap="round" stroke-linejoin="round">',
    '  <!-- 屋根 -->',
    '  <path d="M 100 18 C 122 30 152 52 178 76 C 160 86 140 88 124 84 L 100 66 L 76 84 C 60 88 40 86 22 76 C 48 52 78 30 100 18 Z" fill="#e8b84b" stroke="#3a332c" stroke-width="5"/>',
    '  <path d="M 60 58 C 78 42 92 32 100 28 M 140 58 C 122 42 108 32 100 28" fill="none" stroke="#b58524" stroke-width="3.6"/>',
    '  <path d="M 44 72 C 62 62 82 62 96 70 M 156 72 C 138 62 118 62 104 70" fill="none" stroke="#b58524" stroke-width="3.6"/>',
    '  <!-- 柱 -->',
    '  <rect x="90" y="62" width="20" height="110" rx="8" fill="#d4ab82" stroke="#3a332c" stroke-width="5"/>',
    '  <path d="M 96 74 C 94 100 94 132 96 160" fill="none" stroke="#e8c9a0" stroke-width="3.6"/>',
    '  <path d="M 100 140 C 82 150 66 162 54 176" fill="none" stroke="#3a332c" stroke-width="13"/>',
    '  <path d="M 100 140 C 82 150 66 162 54 176" fill="none" stroke="#d4ab82" stroke-width="6.4"/>',
    '  <path d="M 100 140 C 118 150 134 162 146 176" fill="none" stroke="#3a332c" stroke-width="13"/>',
    '  <path d="M 100 140 C 118 150 134 162 146 176" fill="none" stroke="#d4ab82" stroke-width="6.4"/>',
    '  <rect x="42" y="172" width="116" height="13" rx="6.5" fill="#9e6d43" stroke="#3a332c" stroke-width="4.8"/>',
    '  <!-- 余った米の俵 -->',
    '  <path d="M 148 150 C 158 144 172 146 176 154 C 176 164 172 172 164 174 C 154 174 148 168 148 160 Z" fill="#e8c9a0" stroke="#3a332c" stroke-width="4.4"/>',
    '  <path d="M 150 152 C 158 148 166 150 172 154" fill="none" stroke="#fff6e8" stroke-width="3.6"/>',
    '  ' + sparkle(176, 36, 4.2),
    '  ' + sparkle(28, 106, 4),
    '</g>'
  ].join('');

  /* =========================================================
     容 — 金文「容」: 屋根「宀」の下に、谷の入口「谷」
     ========================================================= */
  var YOUSURU_SVG = [
    '<g stroke-linecap="round" stroke-linejoin="round">',
    '  <!-- 宀: 屋根 -->',
    '  <path d="M 100 18 C 120 30 152 48 182 62 C 176 76 162 82 148 82 C 132 70 116 64 100 60 C 84 64 68 70 52 82 C 38 82 24 76 18 62 C 48 48 80 30 100 18 Z" fill="#e36846" stroke="#3a332c" stroke-width="5"/>',
    '  <path d="M 100 26 C 84 38 64 50 44 64 M 100 26 C 116 38 136 50 156 64" fill="none" stroke="#f8b195" stroke-width="3.6"/>',
    '  <path d="M 56 74 C 70 68 84 68 96 74 M 144 74 C 130 68 116 68 104 74" fill="none" stroke="#f8b195" stroke-width="3.6"/>',
    '  <!-- 谷: 谷川 -->',
    '  <path d="M 100 86 C 80 90 56 104 38 124 C 52 132 68 130 82 122 C 90 112 96 100 100 92 Z" fill="#68a365" stroke="#3a332c" stroke-width="4.8"/>',
    '  <path d="M 100 86 C 120 90 144 104 162 124 C 148 132 132 130 118 122 C 110 112 104 100 100 92 Z" fill="#4f8a52" stroke="#3a332c" stroke-width="4.8"/>',
    '  <circle cx="100" cy="136" r="30" fill="#4d7ea8" stroke="#3a332c" stroke-width="5"/>',
    '  <circle cx="100" cy="136" r="20" fill="#9fc3e0" stroke="#3a332c" stroke-width="4"/>',
    '  <path d="M 88 136 C 94 128 100 132 100 138 C 100 144 108 146 114 138" fill="none" stroke="#4d7ea8" stroke-width="3.8"/>',
    '  <path d="M 100 150 C 104 154 108 158 110 164 C 102 164 96 160 94 154 Z" fill="#bce2f2" stroke="#3a332c" stroke-width="3.6"/>',
    '  ' + sparkle(178, 40, 4),
    '  ' + sparkle(24, 44, 4),
    '</g>'
  ].join('');

  /* =========================================================
     略 — 小篆「略」: 左に田、右に音の「各」（夂＋口）
     ========================================================= */
  var RYAKU_SVG = [
    '<g stroke-linecap="round" stroke-linejoin="round">',
    '  <!-- 田 -->',
    '  <rect x="30" y="54" width="80" height="102" rx="15" fill="#e8c9a0" stroke="#3a332c" stroke-width="5"/>',
    '  <path d="M 34 105 L 106 105 M 70 58 L 70 152" fill="none" stroke="#3a332c" stroke-width="4.4"/>',
    '  <path d="M 48 84 C 44 76 46 68 50 62 C 54 70 54 78 50 86 Z" fill="#68a365" stroke="#3a332c" stroke-width="3.6"/>',
    '  <path d="M 90 84 C 86 76 88 68 92 62 C 96 70 96 78 92 86 Z" fill="#68a365" stroke="#3a332c" stroke-width="3.6"/>',
    '  <path d="M 48 132 C 44 124 46 116 50 110 C 54 118 54 126 50 134 Z" fill="#68a365" stroke="#3a332c" stroke-width="3.6"/>',
    '  <path d="M 90 132 C 86 124 88 116 92 110 C 96 118 96 126 92 134 Z" fill="#68a365" stroke="#3a332c" stroke-width="3.6"/>',
    '  <circle cx="40" cy="64" r="2.6" fill="#9e6d43"/>',
    '  <circle cx="100" cy="146" r="2.6" fill="#9e6d43"/>',
    '  <!-- 各: 夂（歩む足） + 口 -->',
    '  <path d="M 122 34 C 138 34 154 44 164 58 C 172 70 174 84 172 98 C 162 104 148 102 140 92 C 130 78 122 66 110 58 C 112 46 116 38 122 34 Z" fill="#f4dec2" stroke="#3a332c" stroke-width="4.8"/>',
    '  <path d="M 126 46 C 140 48 152 58 160 70" fill="none" stroke="#c9915a" stroke-width="3.6"/>',
    '  <path d="M 136 78 C 144 86 152 94 160 98" fill="none" stroke="#3a332c" stroke-width="3.6"/>',
    '  <path d="M 112 42 C 102 44 94 50 88 58" fill="none" stroke="#e8b84b" stroke-width="4.4"/>',
    '  <rect x="114" y="110" width="54" height="58" rx="13" fill="#d4ab82" stroke="#3a332c" stroke-width="4.8"/>',
    '  <rect x="124" y="120" width="34" height="38" rx="9" fill="#6b4527" stroke="#3a332c" stroke-width="4"/>',
    '  <path d="M 128 132 C 134 130 140 130 146 132" fill="none" stroke="#c9915a" stroke-width="3.4"/>',
    '  ' + sparkle(180, 104, 4),
    '  ' + sparkle(24, 172, 4),
    '</g>'
  ].join('');

  /* =========================================================
     留 — 小篆「留」: 上に音の「卯」（開いた戸）、下に田
     ========================================================= */
  var TODOMARU_SVG = [
    '<g stroke-linecap="round" stroke-linejoin="round">',
    '  <!-- 卯: 開いた戸 -->',
    '  <rect x="46" y="20" width="108" height="14" rx="7" fill="#9e6d43" stroke="#3a332c" stroke-width="4.6"/>',
    '  <path d="M 92 34 C 76 40 60 50 48 62 C 60 74 76 82 92 88 C 86 70 86 50 92 34 Z" fill="#e8c9a0" stroke="#3a332c" stroke-width="4.8"/>',
    '  <path d="M 108 34 C 124 40 140 50 152 62 C 140 74 124 82 108 88 C 114 70 114 50 108 34 Z" fill="#e8c9a0" stroke="#3a332c" stroke-width="4.8"/>',
    '  <circle cx="64" cy="60" r="5" fill="#6b4527" stroke="#3a332c" stroke-width="2.8"/>',
    '  <circle cx="136" cy="60" r="5" fill="#6b4527" stroke="#3a332c" stroke-width="2.8"/>',
    '  <circle cx="100" cy="30" r="6" fill="#e8b84b" stroke="#3a332c" stroke-width="3.4"/>',
    '  <!-- 田 -->',
    '  <rect x="44" y="98" width="112" height="82" rx="16" fill="#e8c9a0" stroke="#3a332c" stroke-width="5"/>',
    '  <path d="M 48 139 L 152 139 M 100 102 L 100 176" fill="none" stroke="#3a332c" stroke-width="4.4"/>',
    '  <path d="M 64 124 C 60 114 62 106 66 100 C 72 108 72 118 68 126 Z" fill="#68a365" stroke="#3a332c" stroke-width="3.8"/>',
    '  <path d="M 132 124 C 128 114 130 106 134 100 C 140 108 140 118 136 126 Z" fill="#68a365" stroke="#3a332c" stroke-width="3.8"/>',
    '  <path d="M 64 166 C 60 156 62 148 66 142 C 72 150 72 160 68 168 Z" fill="#68a365" stroke="#3a332c" stroke-width="3.8"/>',
    '  <path d="M 132 166 C 128 156 130 148 134 142 C 140 150 140 160 136 168 Z" fill="#68a365" stroke="#3a332c" stroke-width="3.8"/>',
    '  <circle cx="56" cy="108" r="2.6" fill="#9e6d43"/>',
    '  <circle cx="144" cy="168" r="2.6" fill="#9e6d43"/>',
    '  ' + sparkle(178, 38, 4),
    '  ' + sparkle(24, 150, 4),
    '</g>'
  ].join('');

  /* =========================================================
     領 — 小篆「領」: 左に音の「令」（冠の札とひざまずく人）、右に頭「頁」
     ========================================================= */
  var ERABU_SVG = [
    '<g stroke-linecap="round" stroke-linejoin="round">',
    '  <!-- 令: 命令の札とひざまずく人 -->',
    '  <path d="M 56 22 L 88 54 L 74 64 L 56 46 L 38 64 L 24 54 Z" fill="#e8b84b" stroke="#3a332c" stroke-width="4.6"/>',
    '  <circle cx="56" cy="84" r="15" fill="#f4dec2" stroke="#3a332c" stroke-width="4.6"/>',
    '  <path d="M 41 84 C 41 68 50 62 58 62 C 70 62 76 74 73 88 C 64 78 50 78 41 84 Z" fill="#6b4527" stroke="#3a332c" stroke-width="4.2"/>',
    '  <circle cx="50" cy="86" r="2.2" fill="#3a332c"/>',
    '  <circle cx="62" cy="86" r="2.2" fill="#3a332c"/>',
    '  <path d="M 52 94 C 55 97 59 97 62 94" fill="none" stroke="#3a332c" stroke-width="3.2"/>',
    '  <path d="M 40 106 C 34 126 36 154 44 172 L 72 172 C 78 150 78 122 70 106 C 64 102 46 102 40 106 Z" fill="#5fa8cc" stroke="#3a332c" stroke-width="4.8"/>',
    '  <rect x="38" y="160" width="46" height="16" rx="8" fill="#4d7ea8" stroke="#3a332c" stroke-width="4.2"/>',
    '  <path d="M 44 118 C 40 134 40 148 42 158" fill="none" stroke="#bce2f2" stroke-width="3.6"/>',
    '  <!-- 頁: あたま -->',
    '  <rect x="100" y="22" width="74" height="14" rx="7" fill="#6b4527" stroke="#3a332c" stroke-width="4.4"/>',
    '  <rect x="104" y="36" width="66" height="78" rx="26" fill="#f4dec2" stroke="#3a332c" stroke-width="5"/>',
    '  <circle cx="122" cy="66" r="3" fill="#3a332c"/>',
    '  <circle cx="150" cy="66" r="3" fill="#3a332c"/>',
    '  <path d="M 130 84 C 134 88 140 88 144 84" fill="none" stroke="#3a332c" stroke-width="3.6"/>',
    '  <path d="M 116 98 C 122 102 130 104 137 104 C 144 104 152 102 158 98" fill="none" stroke="#e8b84b" stroke-width="4"/>',
    '  <path d="M 118 114 C 112 132 110 152 112 176 L 128 176 C 128 152 132 134 140 118 Z" fill="#5fa8cc" stroke="#3a332c" stroke-width="4.8"/>',
    '  <path d="M 150 116 C 160 134 164 154 164 176 L 148 176 C 148 152 144 132 138 118 Z" fill="#4d7ea8" stroke="#3a332c" stroke-width="4.8"/>',
    '  <rect x="108" y="170" width="24" height="11" rx="5.5" fill="#6b4527" stroke="#3a332c" stroke-width="3.8"/>',
    '  <rect x="146" y="170" width="24" height="11" rx="5.5" fill="#6b4527" stroke="#3a332c" stroke-width="3.8"/>',
    '  ' + sparkle(178, 42, 4),
    '  ' + sparkle(22, 130, 3.8),
    '</g>'
  ].join('');

  /* =========================================================
     歴 — 小篆「歷」: 崖「厂」の中に二本の稲「厤」と足あと「止」
     ========================================================= */
  var REKI_SVG = [
    '<g stroke-linecap="round" stroke-linejoin="round">',
    '  <!-- 厂: がけ -->',
    '  <path d="M 22 182 L 26 44 C 28 30 42 20 62 20 L 178 24 L 178 40 L 66 38 C 52 38 44 46 42 60 L 38 182 Z" fill="#c9915a" stroke="#3a332c" stroke-width="5"/>',
    '  <path d="M 34 70 L 36 162" fill="none" stroke="#9e6d43" stroke-width="3.6"/>',
    '  <!-- 厤: 二本の稲 -->',
    '  <g>',
    '    <rect x="64" y="52" width="11" height="90" rx="5.5" fill="#b58524" stroke="#3a332c" stroke-width="4.2"/>',
    '    <path d="M 69 52 C 56 50 48 42 46 32 C 58 34 68 42 74 52 Z" fill="#fae39e" stroke="#3a332c" stroke-width="4"/>',
    '    <ellipse cx="54" cy="42" rx="7" ry="4" transform="rotate(-28 54 42)" fill="#fae39e" stroke="#3a332c" stroke-width="3.2"/>',
    '    <ellipse cx="62" cy="50" rx="7" ry="4" transform="rotate(-18 62 50)" fill="#fae39e" stroke="#3a332c" stroke-width="3.2"/>',
    '    <path d="M 64 82 C 52 78 44 82 38 90 C 48 94 58 94 68 90 Z" fill="#68a365" stroke="#3a332c" stroke-width="3.8"/>',
    '    <path d="M 76 104 C 86 100 94 102 100 108 C 90 114 80 114 72 110 Z" fill="#68a365" stroke="#3a332c" stroke-width="3.8"/>',
    '  </g>',
    '  <g>',
    '    <rect x="118" y="52" width="11" height="90" rx="5.5" fill="#b58524" stroke="#3a332c" stroke-width="4.2"/>',
    '    <path d="M 123 52 C 136 50 144 42 146 32 C 134 34 124 42 118 52 Z" fill="#fae39e" stroke="#3a332c" stroke-width="4"/>',
    '    <ellipse cx="138" cy="42" rx="7" ry="4" transform="rotate(28 138 42)" fill="#fae39e" stroke="#3a332c" stroke-width="3.2"/>',
    '    <ellipse cx="130" cy="50" rx="7" ry="4" transform="rotate(18 130 50)" fill="#fae39e" stroke="#3a332c" stroke-width="3.2"/>',
    '    <path d="M 118 82 C 106 78 98 82 92 90 C 102 94 112 94 122 90 Z" fill="#68a365" stroke="#3a332c" stroke-width="3.8"/>',
    '    <path d="M 130 104 C 140 100 150 102 156 108 C 146 114 136 114 126 110 Z" fill="#68a365" stroke="#3a332c" stroke-width="3.8"/>',
    '  </g>',
    '  <!-- 止: 足あと -->',
    '  <path d="M 102 176 C 96 166 100 154 114 148 C 132 140 154 142 166 152 C 176 162 172 176 158 178 C 140 180 118 180 102 176 Z" fill="#f4dec2" stroke="#3a332c" stroke-width="4.8"/>',
    '  <ellipse cx="102" cy="152" rx="6.5" ry="8" transform="rotate(-24 102 152)" fill="#f4dec2" stroke="#3a332c" stroke-width="3.8"/>',
    '  <ellipse cx="114" cy="141" rx="6.5" ry="8" transform="rotate(-12 114 141)" fill="#f4dec2" stroke="#3a332c" stroke-width="3.8"/>',
    '  <ellipse cx="128" cy="137" rx="6.5" ry="8" fill="#f4dec2" stroke="#3a332c" stroke-width="3.8"/>',
    '  <ellipse cx="142" cy="140" rx="5.5" ry="7" transform="rotate(14 142 140)" fill="#f4dec2" stroke="#3a332c" stroke-width="3.6"/>',
    '  <path d="M 126 152 C 136 150 148 152 156 158" fill="none" stroke="#c9915a" stroke-width="3.6"/>',
    '  <path d="M 44 178 L 176 178" fill="none" stroke="#3a332c" stroke-width="4.4"/>',
    '  ' + sparkle(172, 70, 4),
    '  ' + sparkle(48, 130, 4),
    '</g>'
  ].join('');

  window.APP17_V2_ITEMS.push(
    /* 複（形声: 衤＋复） */
    {
      char: '複',
      mode: 'phono',
      components: [
        { glyph: '衤', label: 'ころもへん（衤）' },
        { glyph: '复', label: 'フク（音）' }
      ],
      illustrationSvg: FUKU_SVG
    },
    /* 仏（形声: 亻＋弗） */
    {
      char: '仏',
      mode: 'phono',
      components: [
        { glyph: '亻', label: 'にんべん（亻）' },
        { glyph: '弗', label: 'ブツ（音）' }
      ],
      illustrationSvg: HOTOKE_SVG
    },
    /* 粉（形声: 米＋分） */
    {
      char: '粉',
      mode: 'phono',
      components: [
        { glyph: '米', label: 'こめへん（米）' },
        { glyph: '分', label: 'フン（音）' }
      ],
      illustrationSvg: KONA_SVG
    },
    /* 編（形声: 糸＋扁） */
    {
      char: '編',
      mode: 'phono',
      components: [
        { glyph: '糸', label: 'いとへん（糸）' },
        { glyph: '扁', label: 'ヘン（音）' }
      ],
      illustrationSvg: '<g data-origin-fit="1" transform="translate(14.2586 4.125) scale(0.8125 0.9588)">' + HEN_SVG + '</g>'},
    /* 弁（象形） */
    {
      char: '弁',
      mode: 'pictograph',
      illustrationSvg: BEN_SVG
    },
    /* 保（象形） */
    {
      char: '保',
      mode: 'pictograph',
      illustrationSvg: '<g data-origin-fit="1" transform="translate(22.0155 7.2375) scale(0.8099 0.9557)">' + TAMOTSU_SVG + '</g>'},
    /* 墓（形声: 土＋莫） */
    {
      char: '墓',
      mode: 'phono',
      components: [
        { glyph: '土', label: 'つち（土）' },
        { glyph: '莫', label: 'ボ（音）' }
      ],
      illustrationSvg: HAKA_SVG
    },
    /* 報（会意: 幸＋卩＋又） */
    {
      char: '報',
      mode: 'ideograph',
      components: [
        { glyph: '幸', label: '罪人を裁く手（幸）' },
        { glyph: '卩', label: 'ひざまずく人（卩）' },
        { glyph: '又', label: '両手を合わせる（又）' }
      ],
      illustrationSvg: MUKUIRU_SVG
    },
    /* 豊（会意: 玉＋壴） */
    {
      char: '豊',
      mode: 'ideograph',
      components: [
        { glyph: '玉', label: 'たま（玉）' },
        { glyph: '壴', label: 'たいこ（壴）' }
      ],
      illustrationSvg: '<g data-origin-fit="1" transform="translate(12.5315 -10.233) scale(0.8651 1.0208)">' + YUTAKA_SVG + '</g>'},
    /* 防（形声: 阝＋方・部品合成） */
    {
      char: '防',
      mode: 'phono',
      components: [
        { glyph: '阝', label: 'こざとへん（阝）' },
        { glyph: '方', label: 'ホウ（音）' }
      ],
      illustrationParts: [
        { part: '阝', box: { x: 6, y: 16, w: 54, h: 168 }, preserveAspectRatio: 'none' },
        { part: '方', box: { x: 64, y: 10, w: 126, h: 180 }, preserveAspectRatio: 'none' }
      ]
    },
    /* 貿（形声: 貝＋卯） */
    {
      char: '貿',
      mode: 'phono',
      components: [
        { glyph: '貝', label: 'かい（貝）' },
        { glyph: '卯', label: 'ボウ（音）' }
      ],
      illustrationSvg: BOUEKI_SVG
    },
    /* 暴（会意: 日＋米＋廾） */
    {
      char: '暴',
      mode: 'ideograph',
      components: [
        { glyph: '日', label: 'たいよう（日）' },
        { glyph: '米', label: 'こめ（米）' },
        { glyph: '廾', label: 'りょうて（廾）' }
      ],
      illustrationSvg: ABARERU_SVG
    },
    /* 脈（形声: 月＋𠂢・部品合成） */
    {
      char: '脈',
      mode: 'phono',
      components: [
        { glyph: '月', label: 'にくづき（月）' },
        { glyph: '𠂢', label: 'ミャク（音）' }
      ],
      illustrationParts: [
        { part: '月', box: { x: 6, y: 16, w: 58, h: 168 }, preserveAspectRatio: 'none' },
        { part: '永', box: { x: 68, y: 10, w: 122, h: 180 }, preserveAspectRatio: 'none' }
      ]
    },
    /* 務（形声: 力＋敄） */
    {
      char: '務',
      mode: 'phono',
      components: [
        { glyph: '力', label: 'ちから（力）' },
        { glyph: '敄', label: 'ム（音）' }
      ],
      illustrationSvg: '<g data-origin-fit="1" transform="translate(16.5907 6.4775) scale(0.8089 0.9545)">' + TSUTOMERU_SVG + '</g>'},
    /* 夢（象形） */
    {
      char: '夢',
      mode: 'pictograph',
      illustrationSvg: YUME_SVG
    },
    /* 迷（形声: 辶＋米） */
    {
      char: '迷',
      mode: 'phono',
      components: [
        { glyph: '辶', label: 'しんにょう（辶）' },
        { glyph: '米', label: 'メイ（音）' }
      ],
      illustrationSvg: MAYOU_SVG
    },
    /* 綿（会意: 糸＋帛） */
    {
      char: '綿',
      mode: 'ideograph',
      components: [
        { glyph: '糸', label: 'いと（糸）' },
        { glyph: '帛', label: '白い絹布（帛）' }
      ],
      illustrationSvg: '<g data-origin-fit="1" transform="translate(8.9336 1.2062) scale(0.8509 1.004)">' + WATA_SVG + '</g>'},
    /* 輸（形声: 車＋俞） */
    {
      char: '輸',
      mode: 'phono',
      components: [
        { glyph: '車', label: 'くるまへん（車）' },
        { glyph: '俞', label: 'ユ（音）' }
      ],
      illustrationSvg: OKURU_SVG
    },
    /* 余（象形） */
    {
      char: '余',
      mode: 'pictograph',
      illustrationSvg: '<g data-origin-fit="1" transform="translate(21.137 8.1041) scale(0.78 0.9053)">' + AMARI_SVG + '</g>'},
    /* 容（形声: 宀＋谷） */
    {
      char: '容',
      mode: 'phono',
      components: [
        { glyph: '宀', label: 'うかんむり（宀）' },
        { glyph: '谷', label: 'ヨウ（音）' }
      ],
      illustrationSvg: YOUSURU_SVG
    },
    /* 略（形声: 田＋各） */
    {
      char: '略',
      mode: 'phono',
      components: [
        { glyph: '田', label: 'たへん（田）' },
        { glyph: '各', label: 'リャク（音）' }
      ],
      illustrationSvg: RYAKU_SVG
    },
    /* 留（形声: 田＋卯） */
    {
      char: '留',
      mode: 'phono',
      components: [
        { glyph: '田', label: 'た（田）' },
        { glyph: '卯', label: 'リュウ（音）' }
      ],
      illustrationSvg: TODOMARU_SVG
    },
    /* 領（形声: 頁＋令） */
    {
      char: '領',
      mode: 'phono',
      components: [
        { glyph: '頁', label: 'おおがい（頁）' },
        { glyph: '令', label: 'レイ（音）' }
      ],
      illustrationSvg: '<g data-origin-fit="1" transform="translate(20.5824 2.0201) scale(0.812 0.9582)">' + ERABU_SVG + '</g>'},
    /* 歴（形声: 止＋厤） */
    {
      char: '歴',
      mode: 'phono',
      components: [
        { glyph: '止', label: 'あし・歩み（止）' },
        { glyph: '厤', label: 'レキ（音）' }
      ],
      illustrationSvg: REKI_SVG
    }
  );
})();
