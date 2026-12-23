/* app17 v2 小6 バッチ 6-8（23字）
 * 形声: 忘・棒・幕・密・盟・模・訳・郵・優・預・欲・翌・覧・律・朗・論
 * 会意: 亡・枚・幼・乱・裏・臨
 * 象形: 卵
 *   （枚＝木+攵、預＝予+頁、翌＝羽+立、律＝彳+聿 は古文字 composite box に一致させた部品合成。
 *     他は古文字の配置・姿勢に合わせた専用1枚絵）
 * 各字の最古古文字（甲骨文・金文・小篆・部品古文字）の姿勢・重心・シルエットに一致させた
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
     亡 — 甲骨文「亡」: 人がかくしがまえ（匸）の中に身を隠す
     ========================================================= */
  var I_SVG = [
    '<g stroke-linecap="round" stroke-linejoin="round">',
    '  <!-- かくしがまえ（匸）: 身をかくす覆い -->',
    '  <path d="M 146 36 C 110 26 70 28 50 44 C 42 52 42 110 48 160 L 78 160 C 74 116 74 78 84 66 C 100 52 122 52 148 58 Z" fill="#d4ab82" stroke="#3a332c" stroke-width="5"/>',
    '  <path d="M 58 54 C 54 84 54 120 58 150 M 72 56 C 72 82 72 110 76 142" fill="none" stroke="#9e6d43" stroke-width="3.4"/>',
    '  <!-- 隠れる人 -->',
    '  <path d="M 108 108 C 102 130 106 150 122 168 C 130 176 144 176 150 166" fill="none" stroke="#3a332c" stroke-width="17"/>',
    '  <path d="M 108 108 C 102 130 106 150 122 168 C 130 176 144 176 150 166" fill="none" stroke="#f4dec2" stroke-width="9"/>',
    '  <circle cx="110" cy="92" r="16" fill="#f4dec2" stroke="#3a332c" stroke-width="4.6"/>',
    '  <path d="M 96 86 C 98 74 112 70 124 74 C 126 82 122 88 116 88 C 110 82 102 82 96 86 Z" fill="#5a4636" stroke="#3a332c" stroke-width="3.4"/>',
    '  <circle cx="120" cy="94" r="2.6" fill="#3a332c"/>',
    '  <path d="M 118 100 C 122 102 126 102 130 100" fill="none" stroke="#3a332c" stroke-width="3.2"/>',
    '  ' + sparkle(166, 124, 4.4),
    '  ' + sparkle(32, 132, 4),
    '</g>'
  ].join('');

  /* =========================================================
     忘 — 形声（心＋亡）小篆: 上に「亡」、下に「心」
     ========================================================= */
  var I_SVG_2 = [
    '<g stroke-linecap="round" stroke-linejoin="round">',
    '  <!-- 亡: かくしがまえの覆い -->',
    '  <path d="M 142 22 C 112 14 78 16 62 28 C 54 34 54 52 56 64 L 82 64 C 80 54 80 46 86 42 C 98 34 118 34 142 38 Z" fill="#d4ab82" stroke="#3a332c" stroke-width="4.8"/>',
    '  <!-- 隠れる人 -->',
    '  <path d="M 110 48 C 106 60 108 70 120 78 C 126 82 136 82 140 76" fill="none" stroke="#3a332c" stroke-width="14"/>',
    '  <path d="M 110 48 C 106 60 108 70 120 78 C 126 82 136 82 140 76" fill="none" stroke="#f4dec2" stroke-width="7"/>',
    '  <circle cx="112" cy="42" r="11" fill="#f4dec2" stroke="#3a332c" stroke-width="4.2"/>',
    '  <circle cx="118" cy="43" r="2.2" fill="#3a332c"/>',
    '  <!-- 心: こころ -->',
    '  <path d="M 100 188 C 64 160 34 136 36 106 C 38 84 56 74 74 78 C 88 82 96 92 100 102 C 104 92 112 82 126 78 C 144 74 162 84 164 106 C 166 136 136 160 100 188 Z" fill="#f4a6b8" stroke="#3a332c" stroke-width="5"/>',
    '  <path d="M 60 106 C 64 98 72 96 78 100" fill="none" stroke="#fdfaf3" stroke-width="4.2"/>',
    '  <path d="M 100 112 C 94 128 94 148 100 162 M 114 116 C 126 128 132 142 130 156" fill="none" stroke="#e07a95" stroke-width="3.4"/>',
    '  ' + sparkle(174, 176, 4.2),
    '  ' + sparkle(28, 62, 4),
    '</g>'
  ].join('');

  /* =========================================================
     棒 — 形声（木＋奉）部品古文字: 左に木、右に両手で枝をささげる人
     ========================================================= */
  var I_SVG_3 = [
    '<g stroke-linecap="round" stroke-linejoin="round">',
    '  <!-- 木: 木の枝 -->',
    '  <path d="M 48 34 C 44 76 44 124 42 176" fill="none" stroke="#3a332c" stroke-width="18"/>',
    '  <path d="M 48 34 C 44 76 44 124 42 176" fill="none" stroke="#9e6d43" stroke-width="10"/>',
    '  <path d="M 46 96 C 34 84 26 72 22 58 M 46 116 C 58 108 66 100 72 90" fill="none" stroke="#3a332c" stroke-width="12"/>',
    '  <path d="M 46 96 C 34 84 26 72 22 58 M 46 116 C 58 108 66 100 72 90" fill="none" stroke="#9e6d43" stroke-width="6"/>',
    '  <circle cx="46" cy="34" r="22" fill="#68a365" stroke="#3a332c" stroke-width="4.6"/>',
    '  <path d="M 34 30 C 40 22 52 20 60 26 M 30 42 C 40 48 52 48 62 42" fill="none" stroke="#3f7340" stroke-width="3.2"/>',
    '  <!-- 奉: ささげる枝（丰） -->',
    '  <rect x="96" y="26" width="78" height="12" rx="6" fill="#8fbf6a" stroke="#3a332c" stroke-width="4.2"/>',
    '  <rect x="102" y="44" width="70" height="11" rx="5.5" fill="#8fbf6a" stroke="#3a332c" stroke-width="4"/>',
    '  <rect x="108" y="60" width="58" height="10" rx="5" fill="#b5dcb0" stroke="#3a332c" stroke-width="3.8"/>',
    '  <path d="M 132 24 C 124 16 112 14 104 18 M 152 24 C 160 18 170 18 176 22" fill="none" stroke="#3f7340" stroke-width="3.4"/>',
    '  <!-- 人: 枝を高くささげる人 -->',
    '  <circle cx="136" cy="96" r="15" fill="#f4dec2" stroke="#3a332c" stroke-width="4.6"/>',
    '  <path d="M 128 86 C 130 76 142 72 152 76 C 154 84 150 90 144 90 C 140 84 134 84 128 86 Z" fill="#5a4636" stroke="#3a332c" stroke-width="3.2"/>',
    '  <path d="M 136 108 L 136 144" fill="none" stroke="#3a332c" stroke-width="22"/>',
    '  <path d="M 136 108 L 136 144" fill="none" stroke="#5fa8cc" stroke-width="13"/>',
    '  <path d="M 136 118 C 118 114 106 106 98 94" fill="none" stroke="#3a332c" stroke-width="13"/>',
    '  <path d="M 136 118 C 118 114 106 106 98 94" fill="none" stroke="#f4dec2" stroke-width="6.5"/>',
    '  <path d="M 136 118 C 154 114 166 106 174 94" fill="none" stroke="#3a332c" stroke-width="13"/>',
    '  <path d="M 136 118 C 154 114 166 106 174 94" fill="none" stroke="#f4dec2" stroke-width="6.5"/>',
    '  <circle cx="97" cy="90" r="8" fill="#f4dec2" stroke="#3a332c" stroke-width="4"/>',
    '  <circle cx="175" cy="90" r="8" fill="#f4dec2" stroke="#3a332c" stroke-width="4"/>',
    '  <path d="M 136 142 C 128 158 122 170 116 182 M 136 142 C 144 158 150 170 156 182" fill="none" stroke="#3a332c" stroke-width="13"/>',
    '  <path d="M 136 142 C 128 158 122 170 116 182 M 136 142 C 144 158 150 170 156 182" fill="none" stroke="#4d7ea8" stroke-width="7"/>',
    '  ' + sparkle(28, 138, 4),
    '  ' + sparkle(180, 144, 4.2),
    '</g>'
  ].join('');

  /* =========================================================
     幕 — 形声（巾＋莫）小篆: 上に草・夕日・大（莫）、下に布の巾
     ========================================================= */
  var I_SVG_4 = [
    '<g stroke-linecap="round" stroke-linejoin="round">',
    '  <!-- 莫: 草の上に夕日がしずむ -->',
    '  <path d="M 72 16 C 76 30 84 38 94 42 M 128 16 C 124 30 116 38 106 42" fill="none" stroke="#3a332c" stroke-width="12"/>',
    '  <path d="M 72 16 C 76 30 84 38 94 42 M 128 16 C 124 30 116 38 106 42" fill="none" stroke="#68a365" stroke-width="6.5"/>',
    '  <circle cx="100" cy="52" r="20" fill="#e8b84b" stroke="#3a332c" stroke-width="4.8"/>',
    '  <path d="M 100 24 L 100 18 M 74 38 L 68 32 M 126 38 L 132 32" fill="none" stroke="#3a332c" stroke-width="3.6"/>',
    '  <path d="M 90 46 C 94 42 100 42 104 46" fill="none" stroke="#fae39e" stroke-width="3.4"/>',
    '  <!-- 大: 夕日をうける広がる枝 -->',
    '  <path d="M 100 72 L 100 102 M 100 82 C 82 84 66 90 54 100 M 100 82 C 118 84 134 90 146 100" fill="none" stroke="#3a332c" stroke-width="14"/>',
    '  <path d="M 100 72 L 100 102 M 100 82 C 82 84 66 90 54 100 M 100 82 C 118 84 134 90 146 100" fill="none" stroke="#9e6d43" stroke-width="7"/>',
    '  <!-- 巾: 布をかぶせた幕 -->',
    '  <path d="M 40 108 L 160 108" fill="none" stroke="#3a332c" stroke-width="14"/>',
    '  <path d="M 40 108 L 160 108" fill="none" stroke="#6b4527" stroke-width="7"/>',
    '  <circle cx="40" cy="108" r="7" fill="#d4ab82" stroke="#3a332c" stroke-width="3.6"/>',
    '  <circle cx="160" cy="108" r="7" fill="#d4ab82" stroke="#3a332c" stroke-width="3.6"/>',
    '  <path d="M 62 114 L 138 114 L 142 170 C 130 180 116 172 100 180 C 84 172 70 180 58 170 Z" fill="#bce2f2" stroke="#3a332c" stroke-width="5"/>',
    '  <path d="M 100 116 L 100 178 M 78 118 C 80 140 80 156 78 172 M 122 118 C 120 140 120 156 122 172" fill="none" stroke="#5fa8cc" stroke-width="3.4"/>',
    '  <path d="M 66 132 C 72 128 78 128 84 132 M 116 132 C 122 128 128 128 134 132" fill="none" stroke="#fdfaf3" stroke-width="3.2"/>',
    '  ' + sparkle(24, 74, 4),
    '  ' + sparkle(176, 74, 4.2),
    '</g>'
  ].join('');

  /* =========================================================
     密 — 形声（山＋宓）部品古文字: 屋根（宀）・いましめる刃（必）・山
     ========================================================= */
  var I_SVG_5 = [
    '<g stroke-linecap="round" stroke-linejoin="round">',
    '  <!-- 宀: 屋根 -->',
    '  <path d="M 34 56 C 52 40 76 26 100 18 C 124 26 148 40 166 56 L 150 62 C 132 50 116 44 100 40 C 84 44 68 50 50 62 Z" fill="#9e6d43" stroke="#3a332c" stroke-width="5"/>',
    '  <circle cx="100" cy="18" r="7" fill="#d4ab82" stroke="#3a332c" stroke-width="3.6"/>',
    '  <!-- 必: 物をいましめる刃 -->',
    '  <path d="M 100 60 L 100 118" fill="none" stroke="#3a332c" stroke-width="15"/>',
    '  <path d="M 100 60 L 100 118" fill="none" stroke="#cbd4db" stroke-width="8"/>',
    '  <path d="M 72 72 C 78 88 82 100 82 112 M 128 72 C 122 88 118 100 118 112" fill="none" stroke="#3a332c" stroke-width="13"/>',
    '  <path d="M 72 72 C 78 88 82 100 82 112 M 128 72 C 122 88 118 100 118 112" fill="none" stroke="#cbd4db" stroke-width="7"/>',
    '  <path d="M 68 70 L 76 62 M 132 70 L 124 62" fill="none" stroke="#3a332c" stroke-width="3.6"/>',
    '  <circle cx="86" cy="104" r="5" fill="#8e9aa3" stroke="#3a332c" stroke-width="3.2"/>',
    '  <circle cx="114" cy="104" r="5" fill="#8e9aa3" stroke="#3a332c" stroke-width="3.2"/>',
    '  <!-- 山: 深い山 -->',
    '  <path d="M 34 184 L 66 130 L 84 156 L 100 120 L 116 156 L 134 130 L 166 184 Z" fill="#68a365" stroke="#3a332c" stroke-width="5"/>',
    '  <path d="M 100 120 L 100 184 M 66 130 L 74 144 M 134 130 L 126 144" fill="none" stroke="#3f7340" stroke-width="3.4"/>',
    '  <path d="M 84 158 L 92 148 M 116 158 L 108 148" fill="none" stroke="#3f7340" stroke-width="3"/>',
    '  ' + sparkle(24, 96, 4),
    '  ' + sparkle(176, 100, 4.2),
    '</g>'
  ].join('');

  /* =========================================================
     盟 — 甲骨文「盟」: 誓いのうつわ（皿）に日と月（明）をうつす
     ========================================================= */
  var I_SVG_6 = [
    '<g stroke-linecap="round" stroke-linejoin="round">',
    '  <!-- 明: 日と月 -->',
    '  <circle cx="76" cy="60" r="19" fill="#e8b84b" stroke="#3a332c" stroke-width="4.8"/>',
    '  <path d="M 76 34 L 76 28 M 54 44 L 49 38 M 98 44 L 103 38 M 50 60 L 44 60 M 102 60 L 108 60" fill="none" stroke="#3a332c" stroke-width="3.4"/>',
    '  <circle cx="70" cy="55" r="4" fill="#fdfaf3"/>',
    '  <path d="M 132 38 C 112 42 102 58 102 74 C 102 92 116 104 136 104 C 124 94 120 84 120 72 C 120 58 124 48 132 38 Z" fill="#fae39e" stroke="#3a332c" stroke-width="4.6"/>',
    '  <!-- 皿: 誓いのうつわ -->',
    '  <path d="M 40 114 C 26 102 24 88 32 78 C 36 94 44 106 56 114 Z" fill="#d4ab82" stroke="#3a332c" stroke-width="4.6"/>',
    '  <path d="M 160 114 C 174 102 176 88 168 78 C 164 94 156 106 144 114 Z" fill="#d4ab82" stroke="#3a332c" stroke-width="4.6"/>',
    '  <path d="M 40 114 L 160 114 C 158 148 136 172 100 172 C 64 172 42 148 40 114 Z" fill="#cbd4db" stroke="#3a332c" stroke-width="5"/>',
    '  <path d="M 54 126 C 62 144 78 154 100 156 C 122 154 138 144 146 126" fill="none" stroke="#8e9aa3" stroke-width="3.4"/>',
    '  <path d="M 62 170 L 58 184 L 76 184 L 80 174 M 138 170 L 142 184 L 124 184 L 120 174" fill="#cbd4db" stroke="#3a332c" stroke-width="4"/>',
    '  ' + sparkle(26, 54, 4),
    '  ' + sparkle(174, 52, 4.2),
    '</g>'
  ].join('');

  /* =========================================================
     模 — 形声（木＋莫）小篆: 左に木、右に草・夕日・大（莫）
     ========================================================= */
  var I_SVG_7 = [
    '<g stroke-linecap="round" stroke-linejoin="round">',
    '  <!-- 木: きへん -->',
    '  <path d="M 44 34 C 40 78 40 126 38 178" fill="none" stroke="#3a332c" stroke-width="18"/>',
    '  <path d="M 44 34 C 40 78 40 126 38 178" fill="none" stroke="#9e6d43" stroke-width="10"/>',
    '  <path d="M 42 96 C 30 84 24 72 20 58 M 42 116 C 54 108 62 100 68 90" fill="none" stroke="#3a332c" stroke-width="12"/>',
    '  <path d="M 42 96 C 30 84 24 72 20 58 M 42 116 C 54 108 62 100 68 90" fill="none" stroke="#9e6d43" stroke-width="6"/>',
    '  <circle cx="42" cy="34" r="21" fill="#68a365" stroke="#3a332c" stroke-width="4.6"/>',
    '  <path d="M 31 30 C 37 22 49 20 57 26 M 27 42 C 37 48 49 48 59 42" fill="none" stroke="#3f7340" stroke-width="3.2"/>',
    '  <!-- 莫: 草・夕日・大 -->',
    '  <path d="M 108 16 C 112 30 122 38 134 42 M 170 16 C 166 30 156 38 144 42" fill="none" stroke="#3a332c" stroke-width="12"/>',
    '  <path d="M 108 16 C 112 30 122 38 134 42 M 170 16 C 166 30 156 38 144 42" fill="none" stroke="#68a365" stroke-width="6.5"/>',
    '  <circle cx="138" cy="68" r="21" fill="#e8b84b" stroke="#3a332c" stroke-width="4.8"/>',
    '  <path d="M 128 62 C 132 56 140 54 146 58" fill="none" stroke="#fae39e" stroke-width="3.6"/>',
    '  <path d="M 138 90 L 138 114 M 138 114 C 122 134 110 156 100 176 M 138 114 C 154 134 166 156 176 176 M 92 148 C 114 136 162 136 184 148" fill="none" stroke="#3a332c" stroke-width="16"/>',
    '  <path d="M 138 90 L 138 114 M 138 114 C 122 134 110 156 100 176 M 138 114 C 154 134 166 156 176 176 M 92 148 C 114 136 162 136 184 148" fill="none" stroke="#9e6d43" stroke-width="8"/>',
    '  ' + sparkle(184, 62, 3.8),
    '  ' + sparkle(72, 150, 4),
    '</g>'
  ].join('');

  /* =========================================================
     訳 — 形声（言＋尺）部品古文字: 左にことば（言）、右にはかる人（尺）
     ========================================================= */
  var I_SVG_8 = [
    '<g stroke-linecap="round" stroke-linejoin="round">',
    '  <!-- 言: 口とことばの線 -->',
    '  <path d="M 52 90 L 52 120" fill="none" stroke="#3a332c" stroke-width="14"/>',
    '  <path d="M 52 90 L 52 120" fill="none" stroke="#fff6e8" stroke-width="7"/>',
    '  <rect x="26" y="58" width="52" height="10" rx="5" fill="#fff6e8" stroke="#3a332c" stroke-width="3.8"/>',
    '  <rect x="26" y="74" width="52" height="10" rx="5" fill="#fff6e8" stroke="#3a332c" stroke-width="3.8"/>',
    '  <path d="M 32 122 L 76 122 C 80 140 78 156 74 168 L 34 168 C 28 156 26 140 32 122 Z" fill="#f4a6b8" stroke="#3a332c" stroke-width="4.8"/>',
    '  <path d="M 38 136 C 46 130 62 130 70 136" fill="none" stroke="#fdfaf3" stroke-width="3.4"/>',
    '  <path d="M 86 84 C 94 90 94 102 86 108 M 92 74 C 104 84 104 108 92 118" fill="none" stroke="#4d7ea8" stroke-width="3.4"/>',
    '  <!-- 尺: はかる人 -->',
    '  <circle cx="134" cy="46" r="15" fill="#f4dec2" stroke="#3a332c" stroke-width="4.6"/>',
    '  <path d="M 126 38 C 130 28 142 26 150 30 C 152 38 148 44 142 44 C 138 38 132 38 126 38 Z" fill="#5a4636" stroke="#3a332c" stroke-width="3.2"/>',
    '  <path d="M 132 60 C 120 82 116 106 122 128" fill="none" stroke="#3a332c" stroke-width="20"/>',
    '  <path d="M 132 60 C 120 82 116 106 122 128" fill="none" stroke="#4d7ea8" stroke-width="12"/>',
    '  <path d="M 128 84 C 146 80 162 84 172 96" fill="none" stroke="#3a332c" stroke-width="13"/>',
    '  <path d="M 128 84 C 146 80 162 84 172 96" fill="none" stroke="#f4dec2" stroke-width="6.5"/>',
    '  <rect x="146" y="92" width="34" height="12" rx="4" fill="#e8b84b" stroke="#3a332c" stroke-width="3.6"/>',
    '  <path d="M 154 94 L 154 102 M 162 94 L 162 102" fill="none" stroke="#b58524" stroke-width="2.6"/>',
    '  <path d="M 122 126 C 136 138 150 156 152 178" fill="none" stroke="#3a332c" stroke-width="17"/>',
    '  <path d="M 122 126 C 136 138 150 156 152 178" fill="none" stroke="#4d7ea8" stroke-width="9"/>',
    '  <path d="M 152 176 L 174 180" fill="none" stroke="#3a332c" stroke-width="11"/>',
    '  ' + sparkle(24, 134, 4),
    '  ' + sparkle(178, 56, 4),
    '</g>'
  ].join('');

  /* =========================================================
     郵 — 小篆「郵」: 左にたれ下がる枝（垂）と手紙、右に村の郵便局（阝）
     ========================================================= */
  var I_SVG_9 = [
    '<g stroke-linecap="round" stroke-linejoin="round">',
    '  <!-- 垂: たれ下がる枝 -->',
    '  <path d="M 46 18 C 44 62 46 108 50 144" fill="none" stroke="#3a332c" stroke-width="15"/>',
    '  <path d="M 46 18 C 44 62 46 108 50 144" fill="none" stroke="#9e6d43" stroke-width="8"/>',
    '  <path d="M 46 40 C 32 46 24 56 22 68 M 46 62 C 34 72 28 84 28 96 M 46 84 C 36 94 32 104 34 114 M 46 40 C 58 46 66 56 68 68 M 46 62 C 56 72 62 84 62 96 M 46 84 C 54 94 60 104 60 114" fill="none" stroke="#3a332c" stroke-width="10"/>',
    '  <path d="M 46 40 C 32 46 24 56 22 68 M 46 62 C 34 72 28 84 28 96 M 46 84 C 36 94 32 104 34 114 M 46 40 C 58 46 66 56 68 68 M 46 62 C 56 72 62 84 62 96 M 46 84 C 54 94 60 104 60 114" fill="none" stroke="#68a365" stroke-width="5"/>',
    '  <!-- 手紙 -->',
    '  <rect x="22" y="128" width="58" height="42" rx="6" fill="#fff6e8" stroke="#3a332c" stroke-width="4.4"/>',
    '  <path d="M 24 132 L 51 152 L 78 132" fill="none" stroke="#3a332c" stroke-width="3.6"/>',
    '  <circle cx="51" cy="150" r="5" fill="#e36846" stroke="#3a332c" stroke-width="2.8"/>',
    '  <!-- 阝: 村の郵便局 -->',
    '  <path d="M 108 84 C 108 58 124 44 144 44 C 164 44 178 60 178 84 L 178 134 L 142 134 L 142 178 L 114 178 L 114 134 L 108 134 Z" fill="#e88c8c" stroke="#3a332c" stroke-width="5"/>',
    '  <rect x="120" y="74" width="48" height="11" rx="5.5" fill="#3a332c"/>',
    '  <path d="M 146 40 L 146 22 L 168 28 L 146 36" fill="#e8b84b" stroke="#3a332c" stroke-width="3.6"/>',
    '  <path d="M 128 120 C 136 116 152 116 160 120" fill="none" stroke="#fdfaf3" stroke-width="3.4"/>',
    '  ' + sparkle(86, 52, 3.8),
    '  ' + sparkle(172, 156, 4),
    '</g>'
  ].join('');

  /* =========================================================
     優 — 形声（亻＋憂）部品古文字: 左に人（亻）、右に頭をかかえる人（憂）
     ========================================================= */
  var I_SVG_10 = [
    '<g stroke-linecap="round" stroke-linejoin="round">',
    '  <g transform="translate(-6 0)">',
    '  <!-- 亻: やさしい人 -->',
    '  <circle cx="42" cy="48" r="15" fill="#f4dec2" stroke="#3a332c" stroke-width="4.6"/>',
    '  <path d="M 34 40 C 36 30 48 26 58 30 C 60 38 56 44 50 44 C 46 38 40 38 34 40 Z" fill="#5a4636" stroke="#3a332c" stroke-width="3.2"/>',
    '  <path d="M 46 62 C 44 98 42 134 42 170" fill="none" stroke="#3a332c" stroke-width="20"/>',
    '  <path d="M 46 62 C 44 98 42 134 42 170" fill="none" stroke="#68a365" stroke-width="12"/>',
    '  <path d="M 46 84 C 58 90 66 98 72 108" fill="none" stroke="#3a332c" stroke-width="12"/>',
    '  <path d="M 46 84 C 58 90 66 98 72 108" fill="none" stroke="#68a365" stroke-width="6"/>',
    '  <circle cx="75" cy="112" r="7" fill="#f4dec2" stroke="#3a332c" stroke-width="3.8"/>',
    '  <path d="M 42 168 C 34 172 26 176 20 182 M 42 168 C 50 172 58 178 64 182" fill="none" stroke="#3a332c" stroke-width="12"/>',
    '  <path d="M 42 168 C 34 172 26 176 20 182 M 42 168 C 50 172 58 178 64 182" fill="none" stroke="#68a365" stroke-width="6.5"/>',
    '  </g>',
    '  <!-- 憂: 頭をかかえる人 -->',
    '  <circle cx="130" cy="52" r="18" fill="#f4dec2" stroke="#3a332c" stroke-width="4.8"/>',
    '  <path d="M 114 44 C 118 28 136 24 148 32 C 150 42 144 48 138 46 C 132 38 122 38 114 44 Z" fill="#5a4636" stroke="#3a332c" stroke-width="3.4"/>',
    '  <path d="M 120 46 L 127 50 M 140 46 L 133 50" fill="none" stroke="#3a332c" stroke-width="3.2"/>',
    '  <path d="M 124 60 C 128 56 132 56 136 60" fill="none" stroke="#3a332c" stroke-width="3.2"/>',
    '  <!-- 頭をかかえる両手 -->',
    '  <path d="M 112 70 C 96 58 94 38 108 28" fill="none" stroke="#3a332c" stroke-width="13"/>',
    '  <path d="M 112 70 C 96 58 94 38 108 28" fill="none" stroke="#f4dec2" stroke-width="6.5"/>',
    '  <path d="M 148 70 C 164 58 166 38 152 28" fill="none" stroke="#3a332c" stroke-width="13"/>',
    '  <path d="M 148 70 C 164 58 166 38 152 28" fill="none" stroke="#f4dec2" stroke-width="6.5"/>',
    '  <circle cx="108" cy="26" r="8" fill="#f4dec2" stroke="#3a332c" stroke-width="4"/>',
    '  <circle cx="152" cy="26" r="8" fill="#f4dec2" stroke="#3a332c" stroke-width="4"/>',
    '  <!-- 体と心 -->',
    '  <rect x="108" y="72" width="44" height="58" rx="16" fill="#f4a6b8" stroke="#3a332c" stroke-width="4.8"/>',
    '  <path d="M 130 98 C 121 90 114 86 116 80 C 118 76 124 76 128 80 C 130 82 131 84 132 86 C 133 84 134 82 136 80 C 140 76 146 76 148 80 C 150 86 143 90 134 98 Z" fill="#e88c8c" stroke="#3a332c" stroke-width="3"/>',
    '  <path d="M 118 130 C 108 148 106 164 112 180 M 142 130 C 152 148 154 164 148 180" fill="none" stroke="#3a332c" stroke-width="15"/>',
    '  <path d="M 118 130 C 108 148 106 164 112 180 M 142 130 C 152 148 154 164 148 180" fill="none" stroke="#f4a6b8" stroke-width="8"/>',
    '  <!-- 心配のしずく -->',
    '  <path d="M 174 44 C 180 52 180 60 174 64 C 168 60 168 52 174 44 Z" fill="#9fc3e0" stroke="#3a332c" stroke-width="3.4"/>',
    '  ' + sparkle(90, 160, 3.8),
    '</g>'
  ].join('');

  /* =========================================================
     幼 — 甲骨文「幼」: 細い糸（幺）と力の弱い子ども（力）
     ========================================================= */
  var I_SVG_11 = [
    '<g stroke-linecap="round" stroke-linejoin="round">',
    '  <!-- 幺: 細い糸 -->',
    '  <path d="M 58 34 C 38 44 38 62 54 72 C 34 82 34 104 54 114 C 36 124 34 146 54 156 C 64 162 72 156 72 146" fill="none" stroke="#3a332c" stroke-width="14"/>',
    '  <path d="M 58 34 C 38 44 38 62 54 72 C 34 82 34 104 54 114 C 36 124 34 146 54 156 C 64 162 72 156 72 146" fill="none" stroke="#e88c8c" stroke-width="7"/>',
    '  <path d="M 52 76 C 62 78 68 84 70 92 M 52 118 C 62 120 68 126 70 134" fill="none" stroke="#c45c5c" stroke-width="3.2"/>',
    '  <path d="M 70 146 C 88 144 102 134 114 120" fill="none" stroke="#3a332c" stroke-width="9"/>',
    '  <path d="M 70 146 C 88 144 102 134 114 120" fill="none" stroke="#e88c8c" stroke-width="4"/>',
    '  <!-- 力: 力の弱い子ども -->',
    '  <circle cx="132" cy="66" r="16" fill="#f4dec2" stroke="#3a332c" stroke-width="4.6"/>',
    '  <path d="M 122 58 C 124 46 138 42 148 46 C 150 56 146 62 140 62 C 136 54 128 54 122 58 Z" fill="#5a4636" stroke="#3a332c" stroke-width="3.2"/>',
    '  <path d="M 132 82 C 132 104 130 124 128 144" fill="none" stroke="#3a332c" stroke-width="20"/>',
    '  <path d="M 132 82 C 132 104 130 124 128 144" fill="none" stroke="#e36846" stroke-width="12"/>',
    '  <path d="M 130 94 C 120 102 110 108 102 112" fill="none" stroke="#3a332c" stroke-width="12"/>',
    '  <path d="M 130 94 C 120 102 110 108 102 112" fill="none" stroke="#f4dec2" stroke-width="6"/>',
    '  <circle cx="98" cy="113" r="7" fill="#f4dec2" stroke="#3a332c" stroke-width="3.8"/>',
    '  <path d="M 128 144 C 120 158 112 168 104 178 M 128 144 C 136 158 144 168 152 178" fill="none" stroke="#3a332c" stroke-width="14"/>',
    '  <path d="M 128 144 C 120 158 112 168 104 178 M 128 144 C 136 158 144 168 152 178" fill="none" stroke="#e36846" stroke-width="8"/>',
    '  <path d="M 96 128 L 108 122 L 112 134" fill="none" stroke="#fdfaf3" stroke-width="3.6"/>',
    '  ' + sparkle(168, 44, 4),
    '  ' + sparkle(30, 180, 3.8),
    '</g>'
  ].join('');

  /* =========================================================
     欲 — 小篆「欲」: 左に谷を流れる水（谷）、右にあくびする人（欠）
     ========================================================= */
  var I_SVG_12 = [
    '<g stroke-linecap="round" stroke-linejoin="round">',
    '  <!-- 谷: 谷からわき出る水 -->',
    '  <path d="M 24 40 C 40 54 54 72 62 92 C 50 84 36 76 20 72 Z" fill="#68a365" stroke="#3a332c" stroke-width="4.8"/>',
    '  <path d="M 100 40 C 84 54 70 72 62 92 C 74 84 88 76 104 72 Z" fill="#68a365" stroke="#3a332c" stroke-width="4.8"/>',
    '  <path d="M 62 56 C 66 78 66 104 62 128" fill="none" stroke="#3a332c" stroke-width="16"/>',
    '  <path d="M 62 56 C 66 78 66 104 62 128" fill="none" stroke="#5fa8cc" stroke-width="9"/>',
    '  <ellipse cx="62" cy="148" rx="34" ry="24" fill="#5fa8cc" stroke="#3a332c" stroke-width="4.8"/>',
    '  <path d="M 44 144 C 52 138 62 138 70 142" fill="none" stroke="#bce2f2" stroke-width="4"/>',
    '  <path d="M 48 158 C 58 152 68 154 76 158" fill="none" stroke="#bce2f2" stroke-width="3.2"/>',
    '  <!-- 欠: あくびをする人 -->',
    '  <circle cx="140" cy="58" r="21" fill="#f4dec2" stroke="#3a332c" stroke-width="4.8"/>',
    '  <path d="M 124 44 C 130 32 148 30 158 38 C 160 48 154 54 148 52 C 142 44 132 44 124 44 Z" fill="#5a4636" stroke="#3a332c" stroke-width="3.4"/>',
    '  <path d="M 130 52 C 135 49 141 49 145 52" fill="none" stroke="#3a332c" stroke-width="3"/>',
    '  <ellipse cx="148" cy="66" rx="8" ry="10" fill="#6b3a3a" stroke="#3a332c" stroke-width="3.6"/>',
    '  <path d="M 164 58 C 176 54 182 60 178 68 C 174 74 166 72 164 68" fill="none" stroke="#5fa8cc" stroke-width="4.4"/>',
    '  <path d="M 138 80 C 128 96 120 114 116 132" fill="none" stroke="#3a332c" stroke-width="20"/>',
    '  <path d="M 138 80 C 128 96 120 114 116 132" fill="none" stroke="#4d7ea8" stroke-width="12"/>',
    '  <path d="M 134 104 C 148 104 160 112 168 124" fill="none" stroke="#3a332c" stroke-width="12"/>',
    '  <path d="M 134 104 C 148 104 160 112 168 124" fill="none" stroke="#4d7ea8" stroke-width="6.5"/>',
    '  <path d="M 116 130 C 104 144 92 160 84 178 M 116 130 C 124 148 134 164 144 178" fill="none" stroke="#3a332c" stroke-width="16"/>',
    '  <path d="M 116 130 C 104 144 92 160 84 178 M 116 130 C 124 148 134 164 144 178" fill="none" stroke="#4d7ea8" stroke-width="9"/>',
    '  ' + sparkle(26, 160, 3.8),
    '  ' + sparkle(172, 158, 4),
    '</g>'
  ].join('');

  /* =========================================================
     乱 — 部品古文字「乱」: 糸をたぐる手（舌）と、糸をとかす道具（乙）
     ========================================================= */
  var I_SVG_13 = [
    '<g stroke-linecap="round" stroke-linejoin="round">',
    '  <!-- 舌: 糸をたぐる手 -->',
    '  <path d="M 56 104 L 56 66 M 56 66 C 46 56 40 44 38 32 M 56 66 C 66 56 72 44 74 32" fill="none" stroke="#3a332c" stroke-width="14"/>',
    '  <path d="M 56 104 L 56 66 M 56 66 C 46 56 40 44 38 32 M 56 66 C 66 56 72 44 74 32" fill="none" stroke="#f4dec2" stroke-width="7"/>',
    '  <circle cx="38" cy="30" r="7" fill="#f4dec2" stroke="#3a332c" stroke-width="3.8"/>',
    '  <circle cx="74" cy="30" r="7" fill="#f4dec2" stroke="#3a332c" stroke-width="3.8"/>',
    '  <rect x="30" y="104" width="52" height="46" rx="10" fill="#fff6e8" stroke="#3a332c" stroke-width="4.8"/>',
    '  <path d="M 40 127 C 48 122 64 122 72 127" fill="none" stroke="#3a332c" stroke-width="3.4"/>',
    '  <!-- 乙: 糸をとかす道具 -->',
    '  <path d="M 150 28 C 128 48 118 76 122 104 C 126 134 140 156 160 172 C 166 176 174 176 178 170" fill="none" stroke="#3a332c" stroke-width="16"/>',
    '  <path d="M 150 28 C 128 48 118 76 122 104 C 126 134 140 156 160 172 C 166 176 174 176 178 170" fill="none" stroke="#cbd4db" stroke-width="9"/>',
    '  <!-- からまる糸 -->',
    '  <path d="M 82 128 C 102 112 118 136 104 152 C 94 162 104 176 120 168 C 136 160 140 140 128 126" fill="none" stroke="#e88c8c" stroke-width="6"/>',
    '  <path d="M 50 160 C 70 174 96 176 116 164" fill="none" stroke="#e88c8c" stroke-width="5"/>',
    '  <path d="M 138 96 C 154 90 168 96 172 110" fill="none" stroke="#e88c8c" stroke-width="4.6"/>',
    '  ' + sparkle(26, 64, 4),
    '  ' + sparkle(174, 56, 4),
    '</g>'
  ].join('');

  /* =========================================================
     卵 — 金文「卵」: 二つ並んでわれそうな卵
     ========================================================= */
  var I_SVG_14 = [
    '<g stroke-linecap="round" stroke-linejoin="round">',
    '  <!-- 左の卵 -->',
    '  <path d="M 56 22 C 82 26 96 62 94 108 C 92 146 80 170 60 182 C 44 174 32 152 28 116 C 24 72 34 30 56 22 Z" fill="#fff6e8" stroke="#3a332c" stroke-width="5"/>',
    '  <path d="M 52 34 C 68 46 76 74 72 108" fill="none" stroke="#f4dec2" stroke-width="4"/>',
    '  <path d="M 40 92 L 48 100 L 42 110 L 52 118 L 46 128" fill="none" stroke="#b58524" stroke-width="3.2"/>',
    '  <circle cx="68" cy="68" r="5" fill="#fae39e" stroke="#b58524" stroke-width="2.6"/>',
    '  <circle cx="60" cy="150" r="8" fill="#e8b84b" stroke="#3a332c" stroke-width="3"/>',
    '  <!-- 右の卵 -->',
    '  <path d="M 144 22 C 168 30 178 72 174 114 C 170 152 156 174 138 182 C 120 174 108 152 106 112 C 102 66 116 28 144 22 Z" fill="#fff6e8" stroke="#3a332c" stroke-width="5"/>',
    '  <path d="M 138 36 C 154 48 162 78 158 112" fill="none" stroke="#f4dec2" stroke-width="4"/>',
    '  <path d="M 146 98 L 154 106 L 148 116 L 158 124 L 152 134" fill="none" stroke="#b58524" stroke-width="3.2"/>',
    '  <circle cx="160" cy="70" r="5" fill="#fae39e" stroke="#b58524" stroke-width="2.6"/>',
    '  <circle cx="140" cy="146" r="7" fill="#e8b84b" stroke="#3a332c" stroke-width="3"/>',
    '  ' + sparkle(176, 44, 4),
    '  ' + sparkle(20, 158, 3.6),
    '</g>'
  ].join('');

  /* =========================================================
     覧 — 小篆「覧」: 上に水を見おろす人（監）、下に大きな目と足（見）
     ========================================================= */
  var I_SVG_15 = [
    '<g stroke-linecap="round" stroke-linejoin="round">',
    '  <!-- 監: 水を見おろす人と目 -->',
    '  <ellipse cx="50" cy="48" rx="20" ry="24" fill="#fdfaf3" stroke="#3a332c" stroke-width="4.4"/>',
    '  <circle cx="56" cy="50" r="9" fill="#6b4527" stroke="#3a332c" stroke-width="3.2"/>',
    '  <circle cx="59" cy="47" r="2.6" fill="#fdfaf3"/>',
    '  <circle cx="134" cy="34" r="14" fill="#f4dec2" stroke="#3a332c" stroke-width="4.4"/>',
    '  <path d="M 126 26 C 130 18 140 16 148 20 C 150 28 146 32 140 32 C 136 26 130 26 126 26 Z" fill="#5a4636" stroke="#3a332c" stroke-width="3"/>',
    '  <path d="M 138 48 C 148 60 150 72 144 82" fill="none" stroke="#3a332c" stroke-width="15"/>',
    '  <path d="M 138 48 C 148 60 150 72 144 82" fill="none" stroke="#4d7ea8" stroke-width="8"/>',
    '  <path d="M 130 58 C 118 68 108 76 96 80" fill="none" stroke="#3a332c" stroke-width="11"/>',
    '  <path d="M 130 58 C 118 68 108 76 96 80" fill="none" stroke="#f4dec2" stroke-width="5.5"/>',
    '  <path d="M 58 84 C 58 100 74 110 100 110 C 126 110 142 100 142 84 Z" fill="#cbd4db" stroke="#3a332c" stroke-width="4.6"/>',
    '  <ellipse cx="100" cy="86" rx="38" ry="10" fill="#9fc3e0" stroke="#3a332c" stroke-width="3.4"/>',
    '  <path d="M 76 86 C 88 90 104 90 118 86" fill="none" stroke="#bce2f2" stroke-width="3.2"/>',
    '  <!-- 見: 大きな目 -->',
    '  <path d="M 42 134 C 62 112 138 112 158 134 C 142 156 118 164 100 164 C 82 164 58 156 42 134 Z" fill="#fdfaf3" stroke="#3a332c" stroke-width="5"/>',
    '  <circle cx="100" cy="138" r="17" fill="#9e6d43" stroke="#3a332c" stroke-width="4.2"/>',
    '  <circle cx="100" cy="138" r="7" fill="#3a332c"/>',
    '  <circle cx="106" cy="131" r="3.4" fill="#fdfaf3"/>',
    '  <path d="M 86 160 C 80 168 76 174 72 182 M 114 160 C 120 168 124 174 128 182" fill="none" stroke="#3a332c" stroke-width="13"/>',
    '  <path d="M 86 160 C 80 168 76 174 72 182 M 114 160 C 120 168 124 174 128 182" fill="none" stroke="#f4dec2" stroke-width="7"/>',
    '  <path d="M 64 184 L 82 184 M 118 184 L 136 184" fill="none" stroke="#3a332c" stroke-width="3.6"/>',
    '  ' + sparkle(24, 110, 3.8),
    '  ' + sparkle(174, 108, 4),
    '</g>'
  ].join('');

  /* =========================================================
     裏 — 部品古文字「裏」: 着物（衣）の内側に、模様（里）がかくれている
     ========================================================= */
  var I_SVG_16 = [
    '<g stroke-linecap="round" stroke-linejoin="round">',
    '  <!-- 衣: うちがわを見せる着物 -->',
    '  <path d="M 100 18 L 80 38 L 100 54 L 120 38 Z" fill="#bce2f2" stroke="#3a332c" stroke-width="4.6"/>',
    '  <path d="M 64 44 C 44 58 30 84 22 116 C 34 122 48 120 58 112 L 62 174 C 80 182 120 182 138 174 L 142 112 C 152 120 166 122 178 116 C 170 84 156 58 136 44 C 124 56 112 60 100 60 C 88 60 76 56 64 44 Z" fill="#bce2f2" stroke="#3a332c" stroke-width="5"/>',
    '  <path d="M 40 112 C 46 96 54 78 66 60" fill="none" stroke="#5fa8cc" stroke-width="3.4"/>',
    '  <path d="M 160 112 C 154 96 146 78 134 60" fill="none" stroke="#5fa8cc" stroke-width="3.4"/>',
    '  <!-- 里: 裏地のかくれた模様 -->',
    '  <path d="M 78 62 L 122 62 L 122 140 L 78 140 Z" fill="#fae39e" stroke="#3a332c" stroke-width="4"/>',
    '  <path d="M 100 62 L 100 140 M 78 101 L 122 101" fill="none" stroke="#3a332c" stroke-width="3.4"/>',
    '  <path d="M 100 140 L 100 168 M 84 150 L 116 150 M 78 166 L 122 166" fill="none" stroke="#3a332c" stroke-width="3.8"/>',
    '  <path d="M 60 172 C 78 178 122 178 140 172" fill="none" stroke="#5fa8cc" stroke-width="3.4"/>',
    '  ' + sparkle(30, 64, 4),
    '  ' + sparkle(172, 168, 4),
    '</g>'
  ].join('');

  /* =========================================================
     臨 — 小篆「臨」: ふり返って見る目（臣）と、下を見おろす人・三つの口（品）
     ========================================================= */
  var I_SVG_17 = [
    '<g stroke-linecap="round" stroke-linejoin="round">',
    '  <!-- 臣: ふり返って見る大きな目 -->',
    '  <path d="M 26 44 C 48 38 72 46 78 68 L 78 148 C 78 166 60 178 34 174 C 40 156 40 132 36 110 C 30 88 24 66 26 44 Z" fill="#fdfaf3" stroke="#3a332c" stroke-width="5"/>',
    '  <path d="M 34 66 L 64 70 M 38 136 L 72 138" fill="none" stroke="#8e9aa3" stroke-width="3.2"/>',
    '  <ellipse cx="52" cy="104" rx="15" ry="18" fill="#6b4527" stroke="#3a332c" stroke-width="3.6"/>',
    '  <circle cx="57" cy="99" r="4" fill="#fdfaf3"/>',
    '  <!-- 人: 下を見おろす人 -->',
    '  <circle cx="136" cy="42" r="15" fill="#f4dec2" stroke="#3a332c" stroke-width="4.6"/>',
    '  <path d="M 128 34 C 132 24 144 22 152 26 C 154 34 150 40 144 40 C 140 34 134 34 128 34 Z" fill="#5a4636" stroke="#3a332c" stroke-width="3.2"/>',
    '  <path d="M 132 56 C 146 64 156 78 158 96" fill="none" stroke="#3a332c" stroke-width="18"/>',
    '  <path d="M 132 56 C 146 64 156 78 158 96" fill="none" stroke="#4d7ea8" stroke-width="10"/>',
    '  <path d="M 140 70 C 128 84 118 96 108 104" fill="none" stroke="#3a332c" stroke-width="12"/>',
    '  <path d="M 140 70 C 128 84 118 96 108 104" fill="none" stroke="#f4dec2" stroke-width="6"/>',
    '  <!-- 品: 三つの口 -->',
    '  <rect x="86" y="106" width="36" height="30" rx="8" fill="#fff6e8" stroke="#3a332c" stroke-width="4.4"/>',
    '  <rect x="130" y="106" width="36" height="30" rx="8" fill="#fff6e8" stroke="#3a332c" stroke-width="4.4"/>',
    '  <rect x="108" y="144" width="36" height="30" rx="8" fill="#fff6e8" stroke="#3a332c" stroke-width="4.4"/>',
    '  <path d="M 94 121 L 114 121 M 138 121 L 158 121 M 116 159 L 136 159" fill="none" stroke="#c45c5c" stroke-width="3.4"/>',
    '  ' + sparkle(180, 130, 3.8),
    '  ' + sparkle(18, 152, 3.6),
    '</g>'
  ].join('');

  /* =========================================================
     朗 — 小篆「朗」: 左に清らかな米とぎ台（良）、右に明るい月（月）
     ========================================================= */
  var I_SVG_18 = [
    '<g stroke-linecap="round" stroke-linejoin="round">',
    '  <!-- 良: 清らかな米とぎ台 -->',
    '  <rect x="30" y="40" width="64" height="56" rx="18" fill="#fff6e8" stroke="#3a332c" stroke-width="4.8"/>',
    '  <path d="M 42 58 C 52 50 72 50 82 58 M 42 74 C 54 68 70 68 82 74" fill="none" stroke="#9e6d43" stroke-width="3.2"/>',
    '  <circle cx="50" cy="48" r="4" fill="#fdfaf3" stroke="#3a332c" stroke-width="2.4"/>',
    '  <circle cx="70" cy="46" r="4" fill="#fdfaf3" stroke="#3a332c" stroke-width="2.4"/>',
    '  <path d="M 40 98 L 40 168 M 84 98 L 84 168" fill="none" stroke="#3a332c" stroke-width="14"/>',
    '  <path d="M 40 98 L 40 168 M 84 98 L 84 168" fill="none" stroke="#9e6d43" stroke-width="7"/>',
    '  <path d="M 42 122 L 82 122 M 42 146 L 82 146" fill="none" stroke="#3a332c" stroke-width="10"/>',
    '  <path d="M 42 122 L 82 122 M 42 146 L 82 146" fill="none" stroke="#9e6d43" stroke-width="5"/>',
    '  <path d="M 30 170 L 94 170" fill="none" stroke="#3a332c" stroke-width="11"/>',
    '  <path d="M 30 170 L 94 170" fill="none" stroke="#9e6d43" stroke-width="5.5"/>',
    '  <!-- 月: 明るい月 -->',
    '  <path d="M 158 34 C 128 44 112 68 114 98 C 116 130 134 156 162 168 C 146 148 140 124 142 100 C 144 74 150 52 158 34 Z" fill="#e8b84b" stroke="#3a332c" stroke-width="4.8"/>',
    '  <path d="M 152 58 C 140 78 138 106 146 130" fill="none" stroke="#fae39e" stroke-width="4"/>',
    '  ' + sparkle(176, 42, 4.2),
    '  ' + sparkle(168, 182, 3.8),
    '  ' + sparkle(22, 30, 4),
    '</g>'
  ].join('');

  /* =========================================================
     論 — 形声（言＋侖）金文: 左にことば（言）、右に竹簡を並べた侖
     ========================================================= */
  var I_SVG_19 = [
    '<g stroke-linecap="round" stroke-linejoin="round">',
    '  <!-- 亼: 竹簡をまとめる屋根 -->',
    '  <path d="M 98 19.42 C 103 24 112 36 120 47 C 127 56 132 64 133.62 71.6 C 129 70 124 65 118 58 C 110 48 103 38 98 32 C 93 39 86 50 78 60 C 72 66 68 70 66.8 72.5 C 69 65 76 54 84 43 C 90 34 95 25 98 19.42 Z" fill="#e8b84b" stroke="#3a332c" stroke-width="4.6"/>',
    '  <path d="M 81 58 C 91 54.5 105 54.5 114 57.5" fill="none" stroke="#3a332c" stroke-width="9.5"/>',
    '  <path d="M 81 58 C 91 54.5 105 54.5 114 57.5" fill="none" stroke="#d4ab82" stroke-width="5.2"/>',
    '  <!-- 冊: ひもで束ねた竹簡 -->',
    '  <path d="M 86 53 C 87 64 87 76 86 86 M 106 53 C 107 64 107 76 106 86" fill="none" stroke="#3a332c" stroke-width="10"/>',
    '  <path d="M 86 53 C 87 64 87 76 86 86 M 106 53 C 107 64 107 76 106 86" fill="none" stroke="#fae39e" stroke-width="5.4"/>',
    '  <path d="M 74.5 79 C 73.5 92 72 106 70 117 C 68.5 122 67.3 126 66.4 129.5 M 121.5 79 C 122.5 92 123.5 104 124.5 114 C 126 122 128 127 130.5 131.5" fill="none" stroke="#3a332c" stroke-width="10.5"/>',
    '  <path d="M 74.5 79 C 73.5 92 72 106 70 117 C 68.5 122 67.3 126 66.4 129.5 M 121.5 79 C 122.5 92 123.5 104 124.5 114 C 126 122 128 127 130.5 131.5" fill="none" stroke="#fae39e" stroke-width="5.8"/>',
    '  <path d="M 83.5 84 C 84 104 84.5 124 85 144 C 85.3 158 85 170 84.5 180.58 M 109.5 84 C 110 104 110.5 124 111 144 C 111.3 158 111.3 170 110.8 180.5" fill="none" stroke="#3a332c" stroke-width="10.5"/>',
    '  <path d="M 83.5 84 C 84 104 84.5 124 85 144 C 85.3 158 85 170 84.5 180.58 M 109.5 84 C 110 104 110.5 124 111 144 C 111.3 158 111.3 170 110.8 180.5" fill="none" stroke="#fae39e" stroke-width="5.8"/>',
    '  <path d="M 97 82 C 97 94 97 106 96.5 116 C 96.3 119 96 121 96 121.5" fill="none" stroke="#3a332c" stroke-width="10.5"/>',
    '  <path d="M 97 82 C 97 94 97 106 96.5 116 C 96.3 119 96 121 96 121.5" fill="none" stroke="#fae39e" stroke-width="5.8"/>',
    '  <path d="M 75 90.5 L 121 90.5 M 74 100.5 L 122 100.5" fill="none" stroke="#3a332c" stroke-width="9.5"/>',
    '  <path d="M 75 90.5 L 121 90.5 M 74 100.5 L 122 100.5" fill="none" stroke="#c45c5c" stroke-width="5"/>',
    '  <!-- 竹簡のつや -->',
    '  <path d="M 84.5 108 L 85 136 M 110.5 108 L 111 136" fill="none" stroke="#fff6e8" stroke-width="1.8"/>',
    '  ' + sparkle(78, 32, 3.2),
    '  ' + sparkle(124, 30, 3.2),
    '</g>',
  ].join('');

  window.APP17_V2_ITEMS.push(
    /* 亡（会意） */
    {
      char: '亡',
      mode: 'ideograph',
      components: [
        { glyph: '人', label: '身を隠す人（人）' },
        { glyph: '匸', label: 'かくしがまえ（匸）' }
      ],
      illustrationSvg: '<g data-origin-fit="1" transform="translate(24.099 20.3743) scale(0.78 0.8528)">' + I_SVG + '</g>'},
    /* 忘（形声: 心＋亡） */
    {
      char: '忘',
      mode: 'phono',
      components: [
        { glyph: '心', label: 'こころ（心）' },
        { glyph: '亡', label: 'ボウ（音）' }
      ],
      illustrationSvg: I_SVG_2
    },
    /* 棒（形声: 木＋奉） */
    {
      char: '棒',
      mode: 'phono',
      components: [
        { glyph: '木', label: 'きへん（木）' },
        { glyph: '奉', label: 'ボウ（音）' }
      ],
      illustrationSvg: I_SVG_3
    },
    /* 枚（会意: 木＋攵・部品合成） */
    {
      char: '枚',
      mode: 'ideograph',
      components: [
        { glyph: '木', label: '木の枝（木）' },
        { glyph: '攵', label: '手に棒を持つ（攵）' }
      ],
      illustrationParts: [
        { part: '木', box: { x: 6, y: 16, w: 72, h: 168 }, preserveAspectRatio: 'none' },
        { part: '攵', box: { x: 82, y: 10, w: 108, h: 180 }, preserveAspectRatio: 'none' }
      ]
    },
    /* 幕（形声: 巾＋莫） */
    {
      char: '幕',
      mode: 'phono',
      components: [
        { glyph: '巾', label: 'ぬの（巾）' },
        { glyph: '莫', label: 'マク（音）' }
      ],
      illustrationSvg: I_SVG_4
    },
    /* 密（形声: 山＋宓） */
    {
      char: '密',
      mode: 'phono',
      components: [
        { glyph: '山', label: 'やま（山）' },
        { glyph: '宓', label: 'ミツ（音）' }
      ],
      illustrationSvg: '<g data-origin-fit="1" transform="translate(5.8378 -8.2081) scale(0.9405 1.1098)">' + I_SVG_5 + '</g>'},
    /* 盟（形声: 皿＋明） */
    {
      char: '盟',
      mode: 'phono',
      components: [
        { glyph: '皿', label: 'うつわ（皿）' },
        { glyph: '明', label: 'メイ（音）' }
      ],
      illustrationSvg: I_SVG_6
    },
    /* 模（形声: 木＋莫） */
    {
      char: '模',
      mode: 'phono',
      components: [
        { glyph: '木', label: 'きへん（木）' },
        { glyph: '莫', label: 'モ（音）' }
      ],
      illustrationSvg: '<g data-origin-fit="1" transform="translate(14.5328 11.9736) scale(0.7866 0.9282)">' + I_SVG_7 + '</g>'},
    /* 訳（形声: 言＋尺） */
    {
      char: '訳',
      mode: 'phono',
      components: [
        { glyph: '言', label: 'ことば（言）' },
        { glyph: '尺', label: 'ヤク（音）' }
      ],
      illustrationSvg: I_SVG_8
    },
    /* 郵（形声: 阝＋垂） */
    {
      char: '郵',
      mode: 'phono',
      components: [
        { glyph: '阝', label: 'むら・土地（阝）' },
        { glyph: '垂', label: 'ユウ（音）' }
      ],
      illustrationSvg: I_SVG_9
    },
    /* 優（形声: 亻＋憂） */
    {
      char: '優',
      mode: 'phono',
      components: [
        { glyph: '亻', label: 'ひと（亻）' },
        { glyph: '憂', label: 'ユウ（音）' }
      ],
      illustrationSvg: I_SVG_10
    },
    /* 預（形声: 頁＋予・部品合成） */
    {
      char: '預',
      mode: 'phono',
      components: [
        { glyph: '頁', label: 'あたま（頁）' },
        { glyph: '予', label: 'ヨ（音）' }
      ],
      illustrationParts: [
        { part: '予', box: { x: 6, y: 16, w: 76, h: 168 }, preserveAspectRatio: 'none' },
        { part: '頁', box: { x: 86, y: 10, w: 104, h: 180 }, preserveAspectRatio: 'none' }
      ]
    },
    /* 幼（会意: 幺＋力） */
    {
      char: '幼',
      mode: 'ideograph',
      components: [
        { glyph: '幺', label: '細い糸（幺）' },
        { glyph: '力', label: '力の弱い子ども（力）' }
      ],
      illustrationSvg: '<g data-origin-fit="1" transform="translate(12.5102 -17.9026) scale(0.9181 1.0833)">' + I_SVG_11 + '</g>'},
    /* 欲（形声: 欠＋谷） */
    {
      char: '欲',
      mode: 'phono',
      components: [
        { glyph: '欠', label: '息をつく人（欠）' },
        { glyph: '谷', label: 'ヨク（音）' }
      ],
      illustrationSvg: I_SVG_12
    },
    /* 翌（形声: 立＋羽・部品合成） */
    {
      char: '翌',
      mode: 'phono',
      components: [
        { glyph: '立', label: '立つ（立）' },
        { glyph: '羽', label: 'ヨク（音）' }
      ],
      illustrationParts: [
        { part: '羽', box: { x: 16, y: 2, w: 168, h: 88 }, preserveAspectRatio: 'none' },
        { part: '立', box: { x: 22, y: 94, w: 156, h: 100 }, preserveAspectRatio: 'none' }
      ]
    },
    /* 乱（会意: 舌＋乙） */
    {
      char: '乱',
      mode: 'ideograph',
      components: [
        { glyph: '舌', label: '糸をたぐる手（舌）' },
        { glyph: '乙', label: '糸をとかす道具（乙）' }
      ],
      illustrationSvg: I_SVG_13
    },
    /* 卵（象形） */
    {
      char: '卵',
      mode: 'pictograph',
      illustrationSvg: I_SVG_14
    },
    /* 覧（形声: 見＋監） */
    {
      char: '覧',
      mode: 'phono',
      components: [
        { glyph: '見', label: 'みる（見）' },
        { glyph: '監', label: 'ラン（音）' }
      ],
      illustrationSvg: '<g data-origin-fit="1" transform="translate(21.0003 4.9981) scale(0.7972 0.9407)">' + I_SVG_15 + '</g>'},
    /* 裏（会意: 衣＋里） */
    {
      char: '裏',
      mode: 'ideograph',
      components: [
        { glyph: '衣', label: '衣服（衣）' },
        { glyph: '里', label: '内側の模様（里）' }
      ],
      illustrationSvg: I_SVG_16
    },
    /* 律（形声: 彳＋聿・部品合成） */
    {
      char: '律',
      mode: 'phono',
      components: [
        { glyph: '彳', label: 'ぎょうにんべん（彳）' },
        { glyph: '聿', label: 'リツ（音）' }
      ],
      illustrationParts: [
        { part: '彳', box: { x: 6, y: 16, w: 52, h: 168 }, preserveAspectRatio: 'none' },
        { part: '聿', box: { x: 62, y: 10, w: 128, h: 180 }, preserveAspectRatio: 'none' }
      ]
    },
    /* 臨（会意: 臣＋人＋品） */
    {
      char: '臨',
      mode: 'ideograph',
      components: [
        { glyph: '臣', label: 'ふり返って見る目（臣）' },
        { glyph: '人', label: '下を見おろす人（人）' },
        { glyph: '品', label: '並んだ口（品）' }
      ],
      illustrationSvg: '<g data-origin-fit="1" transform="translate(13.1111 -2.8385) scale(0.8768 1.0347)">' + I_SVG_17 + '</g>'},
    /* 朗（形声: 月＋良） */
    {
      char: '朗',
      mode: 'phono',
      components: [
        { glyph: '月', label: 'つき（月）' },
        { glyph: '良', label: 'ロウ（音）' }
      ],
      illustrationSvg: '<g data-origin-fit="1" transform="translate(17.9242 -3.4926) scale(0.8283 0.9774)">' + I_SVG_18 + '</g>'},
    /* 論（形声: 言＋侖） */
    {
      char: '論',
      mode: 'phono',
      components: [
        { glyph: '言', label: 'ことば（言）' },
        { glyph: '侖', label: 'ロン（音）' }
      ],
      illustrationSvg: I_SVG_19
    }
  );

})();
