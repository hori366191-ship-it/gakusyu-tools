/* app17 v2 小2 からだ・こころ・ことば・かず（バッチ 2-3: 26字）
 * 象形: 首・心・長・高・丸・言
 * 会意: 体・色・声・多・思・考・知・教・算（太・少は指事＝ideograph）
 * 形声: 顔・形・語・計・記・読・話・答・聞
 *   （思・知・語・話・聞 は共通パーツ合成＋部品古文字、他は専用1枚絵）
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
     顔 — 金文「顔」: 左に流れる髪、右に大きな顔（顔色・表情）
     ========================================================= */
  var GAN_SVG = [
    '<g stroke-linecap="round" stroke-linejoin="round">',
    '  <!-- 肩と首 -->',
    '  <path d="M 58 190 C 62 172 82 164 100 164 L 136 164 C 156 164 170 174 172 190 Z" fill="#4d7ea8" stroke="#3a332c" stroke-width="5"/>',
    '  <path d="M 92 154 L 124 154 L 124 170 C 114 176 102 176 92 170 Z" fill="#f4dec2" stroke="#3a332c" stroke-width="4.6"/>',
    '  <!-- 顔の輪郭 -->',
    '  <path d="M 118 44 C 148 44 170 68 170 106 C 170 146 150 176 118 178 C 90 178 70 156 68 116 C 66 78 88 44 118 44 Z" fill="#f4dec2" stroke="#3a332c" stroke-width="5.2"/>',
    '  <!-- 耳 -->',
    '  <ellipse cx="170" cy="112" rx="8" ry="13" fill="#f4dec2" stroke="#3a332c" stroke-width="4.4"/>',
    '  <!-- 目・眉・鼻・口・ほお -->',
    '  <ellipse cx="102" cy="112" rx="9" ry="11" fill="#fdfaf3" stroke="#3a332c" stroke-width="4.4"/>',
    '  <ellipse cx="140" cy="110" rx="9" ry="11" fill="#fdfaf3" stroke="#3a332c" stroke-width="4.4"/>',
    '  <circle cx="104" cy="113" r="4.6" fill="#3a332c"/>',
    '  <circle cx="142" cy="111" r="4.6" fill="#3a332c"/>',
    '  <circle cx="102" cy="110" r="1.8" fill="#fff6e8"/>',
    '  <circle cx="140" cy="108" r="1.8" fill="#fff6e8"/>',
    '  <path d="M 90 94 C 98 88 108 88 114 92" fill="none" stroke="#3a332c" stroke-width="4.4"/>',
    '  <path d="M 130 90 C 138 86 148 88 154 94" fill="none" stroke="#3a332c" stroke-width="4.4"/>',
    '  <path d="M 122 124 C 126 132 126 136 120 138" fill="none" stroke="#3a332c" stroke-width="4.2"/>',
    '  <path d="M 112 152 C 120 162 134 162 144 150" fill="none" stroke="#3a332c" stroke-width="4.8"/>',
    '  <circle cx="92" cy="136" r="8" fill="#f4a6b8" opacity="0.75"/>',
    '  <circle cx="154" cy="134" r="8" fill="#f4a6b8" opacity="0.75"/>',
    '  <!-- 髪（左へ流れる毛束） -->',
    '  <path d="M 56 128 C 46 98 56 60 76 36 C 86 22 98 12 112 10 C 126 10 138 20 144 34 C 134 36 124 40 116 48 C 104 60 98 78 96 98 C 94 120 98 140 104 156 C 92 152 82 140 78 122 C 72 142 64 142 56 128 Z" fill="#6b4f3a" stroke="#3a332c" stroke-width="5"/>',
    '  <path d="M 60 48 C 40 72 30 100 32 130 C 42 122 50 106 54 88 Z" fill="#6b4f3a" stroke="#3a332c" stroke-width="4.6"/>',
    '  <path d="M 78 62 C 62 86 54 112 58 148 C 66 136 74 118 78 98 Z" fill="#6b4f3a" stroke="#3a332c" stroke-width="4.6"/>',
    '  <path d="M 88 84 C 78 102 76 126 82 152 C 90 138 94 118 92 98 Z" fill="#6b4f3a" stroke="#3a332c" stroke-width="4.4"/>',
    '  <path d="M 86 64 C 100 50 118 42 136 42 C 146 44 152 50 152 56 C 140 62 126 60 112 62 C 102 64 94 70 86 78 Z" fill="#6b4f3a" stroke="#3a332c" stroke-width="4.6"/>',
    '  <!-- 結い上げた髪と赤い組みひも -->',
    '  <path d="M 84 26 C 88 12 104 6 116 14 C 120 20 116 30 106 34 C 98 38 88 34 84 26 Z" fill="#6b4f3a" stroke="#3a332c" stroke-width="4.6"/>',
    '  <path d="M 88 28 C 98 24 108 26 118 32" fill="none" stroke="#e36846" stroke-width="4"/>',
    '  ' + sparkle(42, 46, 4.4),
    '  ' + sparkle(176, 68, 4),
    '</g>'
  ].join('');

  /* =========================================================
     首 — 甲骨文「首」: 逆立つ髪と大きな目、下に首すじ
     ========================================================= */
  var KUBI_SVG = [
    '<g stroke-linecap="round" stroke-linejoin="round">',
    '  <!-- 肩と衣 -->',
    '  <path d="M 46 190 C 50 172 70 162 100 162 C 130 162 150 172 154 190 Z" fill="#4d7ea8" stroke="#3a332c" stroke-width="5"/>',
    '  <path d="M 78 170 C 86 180 94 184 100 184 C 106 184 114 180 122 170" fill="none" stroke="#fae39e" stroke-width="4.2"/>',
    '  <!-- 首すじ -->',
    '  <path d="M 86 138 L 114 138 L 114 166 L 86 166 Z" fill="#f4dec2" stroke="#3a332c" stroke-width="4.6"/>',
    '  <!-- 耳 -->',
    '  <ellipse cx="50" cy="106" rx="8" ry="13" fill="#f4dec2" stroke="#3a332c" stroke-width="4.4"/>',
    '  <ellipse cx="150" cy="106" rx="8" ry="13" fill="#f4dec2" stroke="#3a332c" stroke-width="4.4"/>',
    '  <!-- 顔の輪郭 -->',
    '  <path d="M 100 42 C 132 42 150 66 150 100 C 150 134 128 158 100 158 C 72 158 50 134 50 100 C 50 66 68 42 100 42 Z" fill="#f4dec2" stroke="#3a332c" stroke-width="5.2"/>',
    '  <!-- 逆立つ髪 -->',
    '  <path d="M 54 86 C 48 66 52 46 62 30 C 66 42 70 50 76 56 C 72 40 76 26 84 14 C 90 28 94 40 96 50 C 100 34 108 20 118 12 C 118 28 116 42 114 52 C 124 38 136 30 148 28 C 144 44 138 56 132 66 C 140 58 148 54 156 54 C 148 72 136 84 122 90 C 112 74 94 70 78 76 C 70 80 62 84 54 86 Z" fill="#5a4636" stroke="#3a332c" stroke-width="5"/>',
    '  <path d="M 74 46 C 82 54 88 62 90 70" fill="none" stroke="#9e7350" stroke-width="3.2"/>',
    '  <path d="M 104 42 C 102 52 100 60 96 68" fill="none" stroke="#9e7350" stroke-width="3.2"/>',
    '  <!-- 目・眉・鼻・口・ほお -->',
    '  <ellipse cx="81" cy="104" rx="9" ry="11" fill="#fdfaf3" stroke="#3a332c" stroke-width="4.4"/>',
    '  <ellipse cx="121" cy="104" rx="9" ry="11" fill="#fdfaf3" stroke="#3a332c" stroke-width="4.4"/>',
    '  <circle cx="83" cy="105" r="4.6" fill="#3a332c"/>',
    '  <circle cx="123" cy="105" r="4.6" fill="#3a332c"/>',
    '  <circle cx="81" cy="102" r="1.8" fill="#fff6e8"/>',
    '  <circle cx="121" cy="102" r="1.8" fill="#fff6e8"/>',
    '  <path d="M 70 88 C 76 83 88 83 93 87" fill="none" stroke="#3a332c" stroke-width="4"/>',
    '  <path d="M 109 87 C 114 83 126 83 132 88" fill="none" stroke="#3a332c" stroke-width="4"/>',
    '  <path d="M 100 116 C 103 123 103 126 98 128" fill="none" stroke="#3a332c" stroke-width="4"/>',
    '  <path d="M 88 140 C 94 148 106 148 112 140" fill="none" stroke="#3a332c" stroke-width="4.6"/>',
    '  <circle cx="64" cy="128" r="6" fill="#f4a6b8" opacity="0.75"/>',
    '  <circle cx="138" cy="128" r="6" fill="#f4a6b8" opacity="0.75"/>',
    '  ' + sparkle(34, 60, 4),
    '  ' + sparkle(168, 122, 4),
    '</g>'
  ].join('');

  /* =========================================================
     心 — 甲骨文「心」: 二つのふくらみと底の尖り、内側のうす
     ========================================================= */
  var KOKORO_SVG = [
    '<g stroke-linecap="round" stroke-linejoin="round">',
    '  <path d="M 100 56 C 94 30 66 16 46 36 C 26 58 30 96 52 126 C 70 150 90 168 108 186 C 126 170 146 150 164 126 C 186 96 190 58 168 36 C 148 16 108 28 100 56 Z" fill="#e9899b" stroke="#3a332c" stroke-width="5.2"/>',
    '  <path d="M 152 52 C 168 68 170 96 156 122 C 144 144 126 162 110 180" fill="none" stroke="#d06a82" stroke-width="5"/>',
    '  <path d="M 66 42 C 52 56 48 78 56 100" fill="none" stroke="#f9c6cf" stroke-width="4"/>',
    '  <path d="M 122 38 C 136 44 146 56 150 70" fill="none" stroke="#f9c6cf" stroke-width="4"/>',
    '  <path d="M 100 68 C 92 94 78 110 62 122" fill="none" stroke="#b8556d" stroke-width="4.6"/>',
    '  <path d="M 100 68 C 108 96 122 112 140 124" fill="none" stroke="#b8556d" stroke-width="4.6"/>',
    '  <path d="M 100 68 C 96 84 96 100 100 114" fill="none" stroke="#d06a82" stroke-width="4.2"/>',
    '  <path d="M 178 74 C 184 84 184 96 178 106" fill="none" stroke="#e36846" stroke-width="3.6"/>',
    '  <path d="M 22 74 C 16 84 16 96 22 106" fill="none" stroke="#e36846" stroke-width="3.6"/>',
    '  ' + sparkle(30, 38, 4.4),
    '  ' + sparkle(172, 152, 4.2),
    '</g>'
  ].join('');

  /* =========================================================
     体 — 金文「體」: 左に立つ人のからだ（亻）、右に根をはった器（本）
     ========================================================= */
  var KARADA_SVG = [
    '<g stroke-linecap="round" stroke-linejoin="round">',
    '  <!-- 左: 立つ人（亻）の髪 -->',
    '  <path d="M 66 40 C 62 26 68 14 78 10 C 80 18 82 24 84 28 C 88 16 96 10 104 10 C 102 20 100 28 98 34 C 104 30 110 30 114 32 C 108 42 100 48 94 50 Z" fill="#5a4636" stroke="#3a332c" stroke-width="4.6"/>',
    '  <!-- 顔 -->',
    '  <circle cx="82" cy="52" r="15" fill="#f4dec2" stroke="#3a332c" stroke-width="4.8"/>',
    '  <circle cx="88" cy="50" r="2.2" fill="#3a332c"/>',
    '  <path d="M 84 58 C 88 62 92 62 94 58" fill="none" stroke="#3a332c" stroke-width="3.6"/>',
    '  <circle cx="78" cy="58" r="4.4" fill="#f4a6b8" opacity="0.75"/>',
    '  <!-- 胴と伸ばした腕 -->',
    '  <path d="M 74 68 C 66 82 64 96 68 112 L 98 112 C 100 98 100 84 96 72 C 90 68 80 68 74 68 Z" fill="#4d7ea8" stroke="#3a332c" stroke-width="4.8"/>',
    '  <path d="M 94 76 C 102 80 110 86 116 92 L 112 102 C 104 96 96 90 88 86 Z" fill="#4d7ea8" stroke="#3a332c" stroke-width="4.6"/>',
    '  <circle cx="118" cy="96" r="6" fill="#f4dec2" stroke="#3a332c" stroke-width="4.2"/>',
    '  <!-- 帯 -->',
    '  <path d="M 66 104 L 99 104 L 99 113 L 66 113 Z" fill="#e8b84b" stroke="#3a332c" stroke-width="4"/>',
    '  <!-- 脚と靴 -->',
    '  <path d="M 70 113 L 98 113 L 96 170 L 98 180 L 72 180 L 74 166 Z" fill="#2d5478" stroke="#3a332c" stroke-width="4.8"/>',
    '  <path d="M 70 180 C 70 174 98 174 102 180 C 102 188 70 188 70 180 Z" fill="#9e6d43" stroke="#3a332c" stroke-width="4.4"/>',
    '  <!-- 右: 器のふたと若芽（豊の上部） -->',
    '  <path d="M 112 68 C 106 54 106 38 112 24 C 120 28 124 40 126 54 L 134 66 Z" fill="#8fbf6a" stroke="#3a332c" stroke-width="4.6"/>',
    '  <path d="M 150 68 C 156 54 156 38 150 24 C 142 28 138 40 136 54 L 128 66 Z" fill="#8fbf6a" stroke="#3a332c" stroke-width="4.6"/>',
    '  <circle cx="131" cy="58" r="7" fill="#f0c766" stroke="#3a332c" stroke-width="4"/>',
    '  <path d="M 106 68 C 120 62 144 62 158 68 C 156 78 144 82 132 82 C 120 82 108 78 106 68 Z" fill="#e8b84b" stroke="#3a332c" stroke-width="4.8"/>',
    '  <!-- 器のうつわ -->',
    '  <path d="M 102 86 C 120 80 146 80 164 86 C 162 104 152 116 142 120 L 122 120 C 112 116 104 104 102 86 Z" fill="#e8b84b" stroke="#3a332c" stroke-width="5"/>',
    '  <path d="M 112 92 C 124 88 144 88 156 92" fill="none" stroke="#fae39e" stroke-width="3.4"/>',
    '  <path d="M 126 104 C 132 106 140 106 146 102" fill="none" stroke="#b8862f" stroke-width="3.2"/>',
    '  <!-- 台座と根 -->',
    '  <path d="M 124 120 C 122 134 122 146 126 154 L 140 154 C 144 146 144 132 142 120 Z" fill="#f0c766" stroke="#3a332c" stroke-width="4.8"/>',
    '  <ellipse cx="132" cy="136" rx="10" ry="7" fill="#e8b84b" stroke="#3a332c" stroke-width="4.2"/>',
    '  <path d="M 108 156 C 122 152 144 152 162 156 C 164 164 162 170 156 172 L 112 172 C 106 170 106 162 108 156 Z" fill="#9e6d43" stroke="#3a332c" stroke-width="4.8"/>',
    '  <path d="M 114 166 C 108 168 104 172 102 176" fill="none" stroke="#68a365" stroke-width="3.8"/>',
    '  <path d="M 152 166 C 158 168 162 172 164 176" fill="none" stroke="#68a365" stroke-width="3.8"/>',
    '  ' + sparkle(38, 86, 4.2),
    '  ' + sparkle(178, 96, 4),
    '</g>'
  ].join('');

  /* =========================================================
     色 — 小篆「色」: 頭を右に傾け、色とりどりの着物で正座する子
     ========================================================= */
  var IRO_SVG = [
    '<g stroke-linecap="round" stroke-linejoin="round">',
    '  <!-- 着物（正座した一体のシルエット） -->',
    '  <path d="M 90 74 C 78 82 70 98 72 116 C 73 128 80 138 90 144 C 76 150 64 158 62 172 C 60 180 68 186 80 186 L 140 186 C 152 186 160 176 158 164 C 155 150 146 140 140 128 C 146 116 148 100 144 84 C 136 74 116 70 102 74 Z" fill="#f4a6b8" stroke="#3a332c" stroke-width="5.2"/>',
    '  <path d="M 76 106 C 94 98 120 98 144 106 L 146 118 C 122 110 94 110 72 120 Z" fill="#fae39e" stroke="#3a332c" stroke-width="3.8"/>',
    '  <path d="M 78 132 C 96 126 122 128 142 140 L 146 152 C 122 140 100 138 80 144 Z" fill="#7fb2d8" stroke="#3a332c" stroke-width="3.8"/>',
    '  <path d="M 68 158 C 92 152 124 154 152 166 L 150 178 C 124 168 94 166 68 172 Z" fill="#8fbf6a" stroke="#3a332c" stroke-width="3.8"/>',
    '  <!-- 袖と手（体とつながる） -->',
    '  <path d="M 128 92 C 142 98 150 110 146 124 C 142 134 134 140 128 144 C 124 134 126 122 132 112 C 134 104 132 98 128 92 Z" fill="#9fc3e0" stroke="#3a332c" stroke-width="4.4"/>',
    '  <circle cx="128" cy="146" r="9" fill="#f4dec2" stroke="#3a332c" stroke-width="4.4"/>',
    '  <!-- 足先（裾から覗く） -->',
    '  <ellipse cx="72" cy="182" rx="12" ry="8" fill="#f4dec2" stroke="#3a332c" stroke-width="4.4"/>',
    '  <ellipse cx="142" cy="182" rx="11" ry="7" fill="#f4dec2" stroke="#3a332c" stroke-width="4.4"/>',
    '  <!-- 顔 -->',
    '  <circle cx="100" cy="54" r="24" fill="#f4dec2" stroke="#3a332c" stroke-width="5"/>',
    '  <ellipse cx="88" cy="52" rx="4.4" ry="5.6" fill="#3a332c"/>',
    '  <circle cx="86" cy="50" r="1.8" fill="#fff6e8"/>',
    '  <path d="M 80 44 C 86 40 92 40 96 42" fill="none" stroke="#3a332c" stroke-width="4"/>',
    '  <path d="M 84 66 C 90 72 98 72 104 68" fill="none" stroke="#3a332c" stroke-width="4.4"/>',
    '  <circle cx="78" cy="64" r="7" fill="#f4a6b8" opacity="0.9"/>',
    '  <!-- 髪 -->',
    '  <path d="M 62 38 C 64 22 78 14 96 14 C 112 12 128 20 136 32 C 142 40 144 48 140 56 C 132 48 122 44 112 44 C 100 44 90 46 82 52 C 74 58 68 62 62 62 C 58 54 58 46 62 38 Z" fill="#5a4636" stroke="#3a332c" stroke-width="5"/>',
    '  <path d="M 132 42 C 148 46 158 58 160 74 C 152 72 144 64 136 58 Z" fill="#5a4636" stroke="#3a332c" stroke-width="4.6"/>',
    '  <path d="M 124 38 C 132 36 140 38 146 44" fill="none" stroke="#e36846" stroke-width="4"/>',
    '  ' + sparkle(38, 116, 4),
    '  ' + sparkle(168, 140, 4.2),
    '</g>'
  ].join('');

  /* =========================================================
     形 — 小篆「形」: 左に二本柱の枠（开）、右に三枚の羽根（彡）
     ========================================================= */
  var KATACHI_SVG = [
    '<g stroke-linecap="round" stroke-linejoin="round">',
    '  <!-- 左: 二本の柱と横木 -->',
    '  <path d="M 56 40 C 56 34 74 34 74 40 L 74 178 C 74 186 56 186 56 178 Z" fill="#d4ab82" stroke="#3a332c" stroke-width="5"/>',
    '  <path d="M 46 30 C 46 22 84 22 84 30 C 84 38 46 38 46 30 Z" fill="#9e6d43" stroke="#3a332c" stroke-width="4.6"/>',
    '  <path d="M 94 38 C 94 32 112 32 112 38 L 112 176 C 112 184 94 184 94 176 Z" fill="#d4ab82" stroke="#3a332c" stroke-width="5"/>',
    '  <path d="M 84 28 C 84 20 122 20 122 28 C 122 36 84 36 84 28 Z" fill="#9e6d43" stroke="#3a332c" stroke-width="4.6"/>',
    '  <path d="M 44 58 C 44 52 132 52 132 58 C 132 68 44 68 44 58 Z" fill="#9e6d43" stroke="#3a332c" stroke-width="4.8"/>',
    '  <path d="M 62 86 C 62 108 62 130 62 152" fill="none" stroke="#b58b5f" stroke-width="3.2"/>',
    '  <path d="M 102 84 C 102 106 102 128 102 150" fill="none" stroke="#b58b5f" stroke-width="3.2"/>',
    '  <!-- 右: 三枚の羽根（彡） -->',
    '  <path d="M 158 12 C 166 22 162 40 150 58 C 142 68 132 76 124 82 C 116 78 112 70 116 62 C 126 46 140 26 150 12 C 152 10 156 10 158 12 Z" fill="#e36846" stroke="#3a332c" stroke-width="4.4"/>',
    '  <path d="M 154 18 C 144 38 132 58 120 76" fill="none" stroke="#f9c6cf" stroke-width="2.8"/>',
    '  <path d="M 166 52 C 174 62 168 82 154 100 C 146 112 134 122 126 128 C 118 124 114 116 118 108 C 130 90 144 68 156 52 C 160 50 163 50 166 52 Z" fill="#f0c766" stroke="#3a332c" stroke-width="4.4"/>',
    '  <path d="M 162 58 C 150 78 136 100 122 122" fill="none" stroke="#fff1c2" stroke-width="2.8"/>',
    '  <path d="M 162 98 C 170 108 166 130 152 150 C 144 162 134 174 126 184 C 118 180 114 172 118 164 C 128 146 142 122 152 100 C 156 96 159 96 162 98 Z" fill="#5fa8cc" stroke="#3a332c" stroke-width="4.4"/>',
    '  <path d="M 158 104 C 146 126 134 148 122 174" fill="none" stroke="#cbeaf7" stroke-width="2.8"/>',
    '  ' + sparkle(32, 96, 4.2),
    '  ' + sparkle(182, 148, 3.8),
    '</g>'
  ].join('');

  /* =========================================================
     声 — 甲骨文「声/聲」: 左に打ち棒と若葉、右下に打ち鳴らす石の楽器（磬）
     ========================================================= */
  var KOE_SVG = [
    '<g stroke-linecap="round" stroke-linejoin="round">',
    '  <!-- 打ち棒（柱） -->',
    '  <path d="M 86 20 C 86 14 102 14 102 20 L 102 182 C 102 190 86 190 86 182 Z" fill="#d4ab82" stroke="#3a332c" stroke-width="5"/>',
    '  <path d="M 94 54 C 94 90 94 128 94 166" fill="none" stroke="#b58b5f" stroke-width="3"/>',
    '  <!-- 先端の若葉 -->',
    '  <path d="M 94 62 C 78 52 68 36 66 18 C 80 20 92 34 96 50 Z" fill="#8fbf6a" stroke="#3a332c" stroke-width="4.6"/>',
    '  <path d="M 96 62 C 110 50 122 34 126 16 C 112 20 100 36 94 50 Z" fill="#8fbf6a" stroke="#3a332c" stroke-width="4.6"/>',
    '  <path d="M 94 46 C 92 32 96 20 100 14 C 106 24 106 38 102 48 Z" fill="#68a365" stroke="#3a332c" stroke-width="4.4"/>',
    '  <!-- 腕木と赤いひも -->',
    '  <path d="M 76 78 C 76 72 114 72 114 78 C 114 86 76 86 76 78 Z" fill="#9e6d43" stroke="#3a332c" stroke-width="4.4"/>',
    '  <path d="M 108 82 C 118 86 126 92 132 98" fill="none" stroke="#e36846" stroke-width="3.6"/>',
    '  <!-- 石の楽器（磬） -->',
    '  <path d="M 118 104 C 146 102 168 124 170 152 C 170 170 158 184 140 184 C 124 184 112 174 110 162 C 126 168 144 164 154 152 C 160 144 160 132 152 122 C 144 112 130 108 118 104 Z" fill="#8fbf6a" stroke="#3a332c" stroke-width="5"/>',
    '  <path d="M 132 116 C 148 122 158 136 158 152" fill="none" stroke="#b5dcb0" stroke-width="3.4"/>',
    '  <path d="M 138 132 L 152 144 L 140 158 L 126 146 Z" fill="#2d5478" stroke="#3a332c" stroke-width="4.2"/>',
    '  <path d="M 138 138 L 144 143 L 140 150 L 134 145 Z" fill="#9fc3e0" opacity="0.7"/>',
    '  <!-- ひびきの音波 -->',
    '  <path d="M 158 92 C 168 98 174 108 176 120" fill="none" stroke="#f0c766" stroke-width="3.8"/>',
    '  <path d="M 150 80 C 164 86 174 96 180 108" fill="none" stroke="#f0c766" stroke-width="3.4"/>',
    '  ' + sparkle(42, 116, 4.2),
    '  ' + sparkle(60, 42, 3.8),
    '</g>'
  ].join('');

  /* =========================================================
     長 — 甲骨文「長」: 長い白髪を右へなびかせる老人と杖
     ========================================================= */
  var NAGAI_SVG = [
    '<g stroke-linecap="round" stroke-linejoin="round">',
    '  <!-- 杖 -->',
    '  <path d="M 64 104 C 64 98 80 98 80 104 L 80 186 C 80 192 64 192 64 186 Z" fill="#9e6d43" stroke="#3a332c" stroke-width="4.8"/>',
    '  <circle cx="72" cy="98" r="7" fill="#e8b84b" stroke="#3a332c" stroke-width="4"/>',
    '  <!-- 衣と体 -->',
    '  <path d="M 82 86 C 94 84 104 90 108 102 C 110 126 112 150 106 170 C 98 182 78 186 66 180 C 62 164 66 142 72 124 C 74 110 76 96 82 86 Z" fill="#4d7ea8" stroke="#3a332c" stroke-width="5.2"/>',
    '  <path d="M 68 120 C 84 114 98 116 110 122 L 110 132 C 98 126 84 124 68 130 Z" fill="#e8b84b" stroke="#3a332c" stroke-width="3.8"/>',
    '  <path d="M 82 100 C 78 118 76 138 78 158" fill="none" stroke="#9fc3e0" stroke-width="3.2"/>',
    '  <!-- 袖と手 -->',
    '  <path d="M 88 92 C 96 106 96 120 88 130 C 80 126 76 112 78 100 Z" fill="#9fc3e0" stroke="#3a332c" stroke-width="4.4"/>',
    '  <ellipse cx="78" cy="116" rx="7" ry="8" fill="#f4dec2" stroke="#3a332c" stroke-width="4.2"/>',
    '  <!-- 顔 -->',
    '  <circle cx="98" cy="60" r="18" fill="#f4dec2" stroke="#3a332c" stroke-width="5"/>',
    '  <circle cx="105" cy="58" r="2.4" fill="#3a332c"/>',
    '  <path d="M 100 54 C 106 52 110 54 112 58" fill="none" stroke="#3a332c" stroke-width="3.6"/>',
    '  <path d="M 100 68 C 104 72 110 72 112 68" fill="none" stroke="#3a332c" stroke-width="4"/>',
    '  <circle cx="90" cy="66" r="5" fill="#f4a6b8" opacity="0.75"/>',
    '  <!-- 白髪の逆立ちと流れる髪 -->',
    '  <path d="M 90 46 C 86 32 84 20 86 10 C 96 14 102 28 100 44 Z" fill="#eef0ec" stroke="#3a332c" stroke-width="4.6"/>',
    '  <path d="M 106 44 C 112 30 118 18 126 12 C 130 24 124 38 114 48 Z" fill="#eef0ec" stroke="#3a332c" stroke-width="4.6"/>',
    '  <path d="M 80 54 C 78 42 86 32 98 30 C 112 30 122 40 124 52 C 114 46 102 44 92 48 Z" fill="#eef0ec" stroke="#3a332c" stroke-width="4.6"/>',
    '  <path d="M 102 74 C 118 84 130 102 134 124 C 138 144 144 162 154 176 C 160 182 156 190 148 188 C 132 182 122 166 116 148 C 110 128 102 108 88 96 Z" fill="#eef0ec" stroke="#3a332c" stroke-width="5"/>',
    '  <path d="M 112 92 C 122 108 128 128 132 148" fill="none" stroke="#c3d0d6" stroke-width="3.4"/>',
    '  <path d="M 124 160 C 132 170 140 178 148 182" fill="none" stroke="#c3d0d6" stroke-width="3.2"/>',
    '  ' + sparkle(40, 48, 4.2),
    '  ' + sparkle(160, 50, 4),
    '</g>'
  ].join('');

  /* =========================================================
     高 — 甲骨文「高」: 屋根・二階・門とアーチのある高い楼門
     ========================================================= */
  var TAKAI_SVG = [
    '<g stroke-linecap="round" stroke-linejoin="round">',
    '  <!-- 屋根 -->',
    '  <path d="M 100 12 C 88 16 74 36 54 50 C 48 54 52 62 60 60 C 76 56 90 54 100 54 C 110 54 124 56 140 60 C 148 62 152 54 146 50 C 126 36 112 16 100 12 Z" fill="#e8b84b" stroke="#3a332c" stroke-width="5.2"/>',
    '  <path d="M 84 34 C 90 26 96 20 100 18" fill="none" stroke="#fae39e" stroke-width="3.6"/>',
    '  <path d="M 56 58 C 74 62 126 62 144 58" fill="none" stroke="#b8862f" stroke-width="3.4"/>',
    '  <!-- 二階の壁と柱 -->',
    '  <rect x="72" y="64" width="56" height="40" rx="4" fill="#f4ead2" stroke="#3a332c" stroke-width="4.8"/>',
    '  <rect x="80" y="68" width="8" height="32" fill="#9e6d43" stroke="#3a332c" stroke-width="3.6"/>',
    '  <rect x="112" y="68" width="8" height="32" fill="#9e6d43" stroke="#3a332c" stroke-width="3.6"/>',
    '  <circle cx="100" cy="84" r="8" fill="#fae39e" stroke="#3a332c" stroke-width="3.6"/>',
    '  <!-- 下の大屋根（ひさし） -->',
    '  <path d="M 42 110 C 44 100 58 98 74 98 L 126 98 C 142 98 156 100 158 110 C 152 116 140 118 126 118 L 74 118 C 60 118 48 116 42 110 Z" fill="#e8b84b" stroke="#3a332c" stroke-width="4.8"/>',
    '  <!-- 柱 -->',
    '  <path d="M 56 116 L 70 116 L 68 176 L 58 176 Z" fill="#d4ab82" stroke="#3a332c" stroke-width="4.8"/>',
    '  <path d="M 130 116 L 144 116 L 142 176 L 132 176 Z" fill="#d4ab82" stroke="#3a332c" stroke-width="4.8"/>',
    '  <!-- 中央のアーチ門 -->',
    '  <path d="M 82 176 L 82 128 C 82 112 90 106 100 106 C 110 106 118 112 118 128 L 118 176 Z" fill="#2d5478" stroke="#3a332c" stroke-width="4.8"/>',
    '  <path d="M 88 176 L 88 130 C 88 118 93 112 100 112 C 107 112 112 118 112 130 L 112 176 Z" fill="#fae39e" stroke="#3a332c" stroke-width="3.4"/>',
    '  <path d="M 100 112 L 100 176" fill="none" stroke="#9e6d43" stroke-width="3.2"/>',
    '  <!-- 土台 -->',
    '  <path d="M 44 176 C 60 172 140 172 156 176 C 160 182 156 188 148 188 L 52 188 C 44 188 40 182 44 176 Z" fill="#cbd4db" stroke="#3a332c" stroke-width="4.8"/>',
    '  ' + sparkle(32, 88, 4.2),
    '  ' + sparkle(170, 72, 4),
    '</g>'
  ].join('');

  /* =========================================================
     太 — 小篆「泰」: 大きく手足を広げた人、胸に赤い点、足もとに水の流れ
     ========================================================= */
  var FUTOI_SVG = [
    '<g stroke-linecap="round" stroke-linejoin="round">',
    '  <!-- 頭 -->',
    '  <circle cx="100" cy="38" r="17" fill="#f4dec2" stroke="#3a332c" stroke-width="5"/>',
    '  <path d="M 83 34 C 84 22 94 16 102 16 C 112 16 118 24 118 36 C 110 30 100 28 90 32 Z" fill="#5a4636" stroke="#3a332c" stroke-width="4.6"/>',
    '  <circle cx="94" cy="38" r="2.6" fill="#3a332c"/>',
    '  <circle cx="106" cy="38" r="2.6" fill="#3a332c"/>',
    '  <path d="M 94 46 C 98 50 102 50 106 46" fill="none" stroke="#3a332c" stroke-width="4"/>',
    '  <!-- 胴 -->',
    '  <path d="M 82 56 C 92 52 110 52 120 58 C 124 74 124 92 122 108 L 80 108 C 78 92 78 72 82 56 Z" fill="#4d7ea8" stroke="#3a332c" stroke-width="5"/>',
    '  <path d="M 80 100 L 122 100 L 122 110 L 80 110 Z" fill="#e8b84b" stroke="#3a332c" stroke-width="4"/>',
    '  <!-- 大きく広げた腕と手 -->',
    '  <path d="M 82 62 C 68 64 56 68 46 76 C 42 80 44 88 50 92 C 60 86 72 82 84 82 Z" fill="#4d7ea8" stroke="#3a332c" stroke-width="4.8"/>',
    '  <circle cx="48" cy="94" r="10" fill="#f4dec2" stroke="#3a332c" stroke-width="4.6"/>',
    '  <path d="M 120 62 C 134 64 146 68 156 76 C 160 80 158 88 152 92 C 142 86 130 82 118 82 Z" fill="#4d7ea8" stroke="#3a332c" stroke-width="4.8"/>',
    '  <circle cx="152" cy="94" r="10" fill="#f4dec2" stroke="#3a332c" stroke-width="4.6"/>',
    '  <!-- 胸の大きな赤い点（指事） -->',
    '  <circle cx="100" cy="80" r="10" fill="#e36846" stroke="#3a332c" stroke-width="4.2"/>',
    '  <circle cx="96" cy="76" r="3" fill="#fff6e8"/>',
    '  <!-- 水の流れ -->',
    '  <path d="M 62 112 C 54 132 56 152 60 174 C 62 184 74 184 72 172 C 68 152 66 132 72 114 Z" fill="#bce2f2" stroke="#3a332c" stroke-width="4.6"/>',
    '  <path d="M 94 112 C 90 134 92 156 96 178 C 98 188 112 188 112 176 C 108 156 106 134 108 114 Z" fill="#5fa8cc" stroke="#3a332c" stroke-width="4.8"/>',
    '  <path d="M 128 114 C 134 132 132 152 136 172 C 138 184 152 182 150 170 C 146 150 142 132 140 114 Z" fill="#bce2f2" stroke="#3a332c" stroke-width="4.6"/>',
    '  <path d="M 64 128 C 62 146 64 160 66 170" fill="none" stroke="#eaf6fb" stroke-width="3.2"/>',
    '  <path d="M 102 130 C 100 148 102 164 104 176" fill="none" stroke="#eaf6fb" stroke-width="3.2"/>',
    '  <path d="M 140 128 C 142 146 142 160 144 170" fill="none" stroke="#eaf6fb" stroke-width="3.2"/>',
    '  <circle cx="46" cy="140" r="5" fill="#bce2f2" stroke="#3a332c" stroke-width="3.6"/>',
    '  <circle cx="160" cy="148" r="5" fill="#bce2f2" stroke="#3a332c" stroke-width="3.6"/>',
    '  ' + sparkle(36, 40, 4),
    '  ' + sparkle(164, 42, 4),
    '</g>'
  ].join('');

  /* =========================================================
     丸 — 小篆「丸」: 体を丸めて宙返りする子（横向きの胴・三本の手足）
     ========================================================= */
  var MARUI_SVG = [
    '<g stroke-linecap="round" stroke-linejoin="round">',
    '  <!-- 横向きの胴 -->',
    '  <path d="M 56 28 C 82 22 116 22 142 28 C 150 32 150 46 140 50 C 114 54 84 54 58 50 C 48 46 48 32 56 28 Z" fill="#4d7ea8" stroke="#3a332c" stroke-width="5.2"/>',
    '  <path d="M 118 26 L 132 26 L 132 50 L 118 50 Z" fill="#e8b84b" stroke="#3a332c" stroke-width="3.8"/>',
    '  <!-- 頭 -->',
    '  <circle cx="154" cy="38" r="16" fill="#f4dec2" stroke="#3a332c" stroke-width="5"/>',
    '  <path d="M 142 26 C 150 16 166 16 174 26 C 176 34 172 40 166 40 C 158 30 148 28 142 26 Z" fill="#5a4636" stroke="#3a332c" stroke-width="4.8"/>',
    '  <circle cx="158" cy="38" r="2.4" fill="#3a332c"/>',
    '  <path d="M 156 46 C 160 49 164 49 166 46" fill="none" stroke="#3a332c" stroke-width="3.8"/>',
    '  <circle cx="150" cy="46" r="4.6" fill="#f4a6b8" opacity="0.75"/>',
    '  <!-- 左脚 -->',
    '  <path d="M 52 50 C 44 58 40 74 42 92 C 44 120 42 148 40 170 C 40 180 56 182 58 172 C 62 150 64 122 62 96 C 62 78 62 62 62 50 Z" fill="#2d5478" stroke="#3a332c" stroke-width="5"/>',
    '  <ellipse cx="48" cy="180" rx="11" ry="8" fill="#9e6d43" stroke="#3a332c" stroke-width="4.5"/>',
    '  <!-- 中央の腕 -->',
    '  <path d="M 96 50 C 90 64 88 86 92 108 C 94 130 96 150 98 162 C 100 172 114 172 114 160 C 112 140 112 116 110 96 C 110 78 110 62 110 50 Z" fill="#7fb2d8" stroke="#3a332c" stroke-width="4.8"/>',
    '  <circle cx="106" cy="164" r="8" fill="#f4dec2" stroke="#3a332c" stroke-width="4.4"/>',
    '  <!-- 右脚 -->',
    '  <path d="M 134 50 C 146 60 152 76 144 96 C 132 120 124 136 132 156 C 138 168 148 176 160 180 C 164 172 160 162 154 156 C 146 144 146 132 156 116 C 168 96 168 68 148 50 Z" fill="#2d5478" stroke="#3a332c" stroke-width="5"/>',
    '  <ellipse cx="158" cy="178" rx="11" ry="8" fill="#9e6d43" stroke="#3a332c" stroke-width="4.5"/>',
    '  <!-- 回転のきらめき -->',
    '  <path d="M 28 100 C 24 124 28 148 40 164" fill="none" stroke="#f0c766" stroke-width="3.8"/>',
    '  <path d="M 170 108 C 176 128 172 150 160 166" fill="none" stroke="#f0c766" stroke-width="3.8"/>',
    '  ' + sparkle(30, 70, 4),
    '  ' + sparkle(176, 62, 4),
    '</g>'
  ].join('');

  /* =========================================================
     少 — 甲骨文「少」: 小さな粒を四つ散らした点（小に印を加えた形）
     ========================================================= */
  var SUKOSHI_SVG = [
    '<g stroke-linecap="round" stroke-linejoin="round">',
    '  <path d="M 100 14 C 110 28 112 48 108 62 C 104 70 96 70 92 62 C 88 48 90 28 100 14 Z" fill="#f0c766" stroke="#3a332c" stroke-width="4.8"/>',
    '  <path d="M 100 22 C 104 34 104 46 102 56" fill="none" stroke="#fff1c2" stroke-width="3"/>',
    '  <path d="M 62 74 C 72 84 74 100 70 116 C 66 124 58 124 54 116 C 50 100 52 84 62 74 Z" fill="#fae39e" stroke="#3a332c" stroke-width="4.8"/>',
    '  <path d="M 62 82 C 66 92 66 102 64 110" fill="none" stroke="#fff6e8" stroke-width="3"/>',
    '  <path d="M 140 70 C 150 80 152 96 148 112 C 144 120 136 120 132 112 C 128 96 130 80 140 70 Z" fill="#fae39e" stroke="#3a332c" stroke-width="4.8"/>',
    '  <path d="M 140 78 C 144 88 144 98 142 106" fill="none" stroke="#fff6e8" stroke-width="3"/>',
    '  <path d="M 100 118 C 110 132 112 154 106 170 C 102 178 92 178 88 170 C 82 154 86 132 100 118 Z" fill="#f0c766" stroke="#3a332c" stroke-width="4.8"/>',
    '  <path d="M 100 126 C 104 140 104 154 100 164" fill="none" stroke="#fff1c2" stroke-width="3"/>',
    '  <!-- わずかな印 -->',
    '  <circle cx="126" cy="132" r="5" fill="#e36846" stroke="#3a332c" stroke-width="3.2"/>',
    '  ' + sparkle(36, 46, 4),
    '  ' + sparkle(164, 144, 4),
    '</g>'
  ].join('');

  /* =========================================================
     多 — 甲骨文「多」: 肉の塊を二つ上下に重ねた形
     ========================================================= */
  var OOI_SVG = [
    '<g stroke-linecap="round" stroke-linejoin="round">',
    '  <!-- 上の肉 -->',
    '  <path d="M 66 18 C 86 12 116 12 136 18 C 146 24 150 44 148 62 C 146 82 140 94 128 98 C 108 102 82 100 66 94 C 58 86 56 66 58 48 C 60 32 62 22 66 18 Z" fill="#f9e3c8" stroke="#3a332c" stroke-width="5"/>',
    '  <path d="M 74 28 C 90 24 114 24 130 28 C 138 34 140 50 138 64 C 136 78 130 86 122 88 C 104 90 86 88 74 84 C 68 76 68 58 70 44 C 70 36 72 30 74 28 Z" fill="#e07a95" stroke="#3a332c" stroke-width="4.2"/>',
    '  <path d="M 82 42 C 96 36 112 36 124 42" fill="none" stroke="#f9d4dd" stroke-width="3.4"/>',
    '  <path d="M 80 62 C 96 56 114 56 128 62" fill="none" stroke="#f9d4dd" stroke-width="3.4"/>',
    '  <circle cx="122" cy="74" r="7" fill="#f9e3c8" stroke="#3a332c" stroke-width="3.6"/>',
    '  <!-- 下の肉 -->',
    '  <path d="M 64 108 C 86 102 120 102 142 108 C 152 114 154 136 152 154 C 150 172 142 184 130 188 C 108 192 80 190 62 184 C 54 176 52 154 54 136 C 56 122 60 112 64 108 Z" fill="#f9e3c8" stroke="#3a332c" stroke-width="5"/>',
    '  <path d="M 72 118 C 90 114 116 114 134 118 C 142 124 144 142 142 156 C 140 168 134 176 124 178 C 104 180 84 178 72 174 C 66 166 64 148 66 134 C 66 126 68 120 72 118 Z" fill="#e07a95" stroke="#3a332c" stroke-width="4.2"/>',
    '  <path d="M 80 132 C 96 126 114 126 128 132" fill="none" stroke="#f9d4dd" stroke-width="3.4"/>',
    '  <path d="M 78 154 C 96 148 116 148 132 154" fill="none" stroke="#f9d4dd" stroke-width="3.4"/>',
    '  <circle cx="120" cy="166" r="8" fill="#f9e3c8" stroke="#3a332c" stroke-width="3.6"/>',
    '  ' + sparkle(32, 52, 4.2),
    '  ' + sparkle(168, 148, 4),
    '</g>'
  ].join('');

  /* =========================================================
     考 — 甲骨文「考」: 長い白髪の老人が杖をつき、腰をかがめる姿
     ========================================================= */
  var KANGAE_SVG = [
    '<g stroke-linecap="round" stroke-linejoin="round">',
    '  <!-- 衣（かがんだ背中） -->',
    '  <path d="M 44 128 C 48 108 72 96 98 92 C 124 92 148 104 156 124 C 160 142 158 162 152 178 C 146 186 134 184 132 174 C 134 160 136 146 128 134 C 118 120 104 116 90 118 C 78 120 68 128 64 140 C 62 154 64 168 60 178 C 56 186 44 184 42 174 C 40 158 42 142 44 128 Z" fill="#4d7ea8" stroke="#3a332c" stroke-width="5.2"/>',
    '  <path d="M 66 136 C 84 128 106 126 126 134" fill="none" stroke="#e8b84b" stroke-width="5"/>',
    '  <path d="M 84 150 C 82 160 82 168 84 174" fill="none" stroke="#9fc3e0" stroke-width="3.2"/>',
    '  <!-- 足 -->',
    '  <ellipse cx="52" cy="180" rx="12" ry="8" fill="#9e6d43" stroke="#3a332c" stroke-width="4.4"/>',
    '  <ellipse cx="148" cy="182" rx="12" ry="8" fill="#9e6d43" stroke="#3a332c" stroke-width="4.4"/>',
    '  <!-- 杖と手 -->',
    '  <path d="M 146 96 C 146 90 160 90 160 96 L 156 184 C 156 190 142 190 142 184 Z" fill="#9e6d43" stroke="#3a332c" stroke-width="4.8"/>',
    '  <circle cx="146" cy="118" r="8" fill="#f4dec2" stroke="#3a332c" stroke-width="4.2"/>',
    '  <path d="M 128 114 C 136 110 144 112 148 118 L 146 128 C 138 124 130 122 124 122 Z" fill="#7fb2d8" stroke="#3a332c" stroke-width="4.2"/>',
    '  <!-- 頭 -->',
    '  <circle cx="100" cy="60" r="18" fill="#f4dec2" stroke="#3a332c" stroke-width="5"/>',
    '  <circle cx="96" cy="58" r="2.4" fill="#3a332c"/>',
    '  <path d="M 90 54 C 96 52 102 54 106 58" fill="none" stroke="#3a332c" stroke-width="3.6"/>',
    '  <path d="M 96 68 C 100 70 104 70 108 66" fill="none" stroke="#3a332c" stroke-width="4"/>',
    '  <circle cx="84" cy="64" r="5" fill="#f4a6b8" opacity="0.75"/>',
    '  <!-- 逆立つ白髪 -->',
    '  <path d="M 94 44 C 92 30 92 16 96 8 C 104 10 108 24 106 42 Z" fill="#eef0ec" stroke="#3a332c" stroke-width="4.8"/>',
    '  <path d="M 86 50 C 72 42 58 34 46 28 C 58 26 74 32 88 42 Z" fill="#eef0ec" stroke="#3a332c" stroke-width="4.6"/>',
    '  <path d="M 112 48 C 126 38 142 28 156 24 C 148 34 134 44 120 52 Z" fill="#eef0ec" stroke="#3a332c" stroke-width="4.6"/>',
    '  <path d="M 78 58 C 70 58 64 64 62 72 C 70 72 78 68 82 62 Z" fill="#eef0ec" stroke="#3a332c" stroke-width="4.4"/>',
    '  <!-- 長い白いひげ -->',
    '  <path d="M 94 76 C 92 94 96 112 100 128 C 102 144 96 160 104 172 C 112 180 124 178 126 170 C 128 158 118 150 116 136 C 114 120 118 104 114 86 C 110 78 100 74 94 76 Z" fill="#eef0ec" stroke="#3a332c" stroke-width="4.8"/>',
    '  <path d="M 102 92 C 102 112 108 130 108 148" fill="none" stroke="#c3d0d6" stroke-width="3.2"/>',
    '  ' + sparkle(34, 76, 4.2),
    '  ' + sparkle(176, 88, 4),
    '</g>'
  ].join('');

  /* =========================================================
     言 — 甲骨文「言」: 下に口、上に立てた舌・笛とことばのひびき
     ========================================================= */
  var KOTO_SVG = [
    '<g stroke-linecap="round" stroke-linejoin="round">',
    '  <!-- 口 -->',
    '  <path d="M 72 124 C 62 134 60 166 72 178 C 84 186 116 186 128 178 C 140 166 138 134 128 124 C 116 120 84 120 72 124 Z" fill="#e07a95" stroke="#3a332c" stroke-width="5"/>',
    '  <path d="M 82 136 C 76 146 78 162 86 168 C 94 174 106 174 114 168 C 122 162 124 146 118 136 C 108 132 92 132 82 136 Z" fill="#6b3a3a" stroke="#3a332c" stroke-width="3.6"/>',
    '  <path d="M 88 158 C 94 150 108 150 114 158 C 112 166 104 170 100 170 C 94 170 88 166 88 158 Z" fill="#f4a6b8" stroke="#3a332c" stroke-width="3.4"/>',
    '  <!-- 舌の柱 -->',
    '  <path d="M 92 72 C 92 66 108 66 108 72 L 108 128 L 92 128 Z" fill="#f0c766" stroke="#3a332c" stroke-width="4.8"/>',
    '  <path d="M 86 80 C 86 74 114 74 114 80 C 114 88 86 88 86 80 Z" fill="#e36846" stroke="#3a332c" stroke-width="4"/>',
    '  <!-- 二股に立つ舌・笛 -->',
    '  <path d="M 100 74 C 86 66 76 48 76 18 C 84 16 92 24 94 42 C 96 54 98 64 102 70 Z" fill="#f0c766" stroke="#3a332c" stroke-width="4.8"/>',
    '  <path d="M 100 74 C 114 66 124 48 124 18 C 116 16 108 24 106 42 C 104 54 102 64 98 70 Z" fill="#f0c766" stroke="#3a332c" stroke-width="4.8"/>',
    '  <path d="M 88 62 C 80 60 72 56 66 52 C 74 50 82 52 90 56 Z" fill="#f0c766" stroke="#3a332c" stroke-width="4"/>',
    '  <path d="M 112 62 C 120 60 128 56 134 52 C 126 50 118 52 110 56 Z" fill="#f0c766" stroke="#3a332c" stroke-width="4"/>',
    '  <circle cx="100" cy="36" r="7" fill="#8fbf6a" stroke="#3a332c" stroke-width="4.2"/>',
    '  <!-- ことばのひびき -->',
    '  <path d="M 140 108 C 146 116 146 128 140 136" fill="none" stroke="#5fa8cc" stroke-width="3.6"/>',
    '  <path d="M 148 100 C 156 112 156 132 148 144" fill="none" stroke="#5fa8cc" stroke-width="3.2"/>',
    '  ' + sparkle(42, 44, 4.2),
    '  ' + sparkle(160, 70, 4),
    '</g>'
  ].join('');

  /* =========================================================
     計 — 小篆「計」: 言（ことば）＋十（算える十字の木）
     ========================================================= */
  function yanCompact() {
    return [
      '  <path d="M 52 126 C 44 134 42 164 52 176 C 62 182 88 182 98 176 C 108 164 106 134 98 126 C 88 122 62 122 52 126 Z" fill="#e07a95" stroke="#3a332c" stroke-width="4.8"/>',
      '  <path d="M 60 136 C 56 146 58 160 64 166 C 70 170 80 170 86 166 C 92 160 94 146 88 136 C 80 132 68 132 60 136 Z" fill="#6b3a3a" stroke="#3a332c" stroke-width="3.4"/>',
      '  <path d="M 66 158 C 70 152 80 152 84 158 C 82 164 76 168 75 168 C 72 168 66 164 66 158 Z" fill="#f4a6b8" stroke="#3a332c" stroke-width="3.2"/>',
      '  <path d="M 68 72 C 68 66 82 66 82 72 L 82 130 L 68 130 Z" fill="#f0c766" stroke="#3a332c" stroke-width="4.4"/>',
      '  <path d="M 64 80 C 64 74 86 74 86 80 C 86 87 64 87 64 80 Z" fill="#e36846" stroke="#3a332c" stroke-width="3.8"/>',
      '  <path d="M 75 74 C 62 66 54 48 54 20 C 62 18 68 26 70 42 C 72 54 74 64 78 70 Z" fill="#f0c766" stroke="#3a332c" stroke-width="4.6"/>',
      '  <path d="M 75 74 C 88 66 96 48 96 20 C 88 18 82 26 80 42 C 78 54 76 64 72 70 Z" fill="#f0c766" stroke="#3a332c" stroke-width="4.6"/>'
    ].join('');
  }

  var HAKARU_SVG = [
    '<g stroke-linecap="round" stroke-linejoin="round">',
    '  <!-- 言 -->',
    yanCompact(),
    '  <!-- 十（太い十字の測り棒） -->',
    '  <path d="M 130 22 C 130 14 148 14 148 22 L 148 182 C 148 190 130 190 130 182 Z" fill="#d4ab82" stroke="#3a332c" stroke-width="5"/>',
    '  <path d="M 104 90 C 104 82 172 82 172 90 C 172 102 104 102 104 90 Z" fill="#9e6d43" stroke="#3a332c" stroke-width="4.8"/>',
    '  <ellipse cx="139" cy="96" rx="11" ry="9" fill="#e36846" stroke="#3a332c" stroke-width="4"/>',
    '  <path d="M 141 132 L 137 132 M 142 156 L 138 156" fill="none" stroke="#7a5333" stroke-width="3.6"/>',
    '  <path d="M 139 34 C 139 50 139 64 139 78" fill="none" stroke="#b58b5f" stroke-width="3"/>',
    '  ' + sparkle(34, 64, 4),
    '  ' + sparkle(178, 142, 4),
    '</g>'
  ].join('');

  /* =========================================================
     記 — 小篆「記」: 言（ことば）＋己（うずまきに伸びる巻物）
     ========================================================= */
  var SHIRUSU_SVG = [
    '<g stroke-linecap="round" stroke-linejoin="round">',
    '  <!-- 言 -->',
    yanCompact(),
    '  <!-- 己（うずまく巻物） -->',
    '  <path d="M 136 34 C 150 28 164 30 166 40 C 168 50 158 56 146 58 C 134 60 126 68 128 80 C 130 92 144 98 156 102 C 170 108 174 122 170 138 C 166 152 154 162 140 169 C 132 174 130 180 138 182 C 148 184 160 182 170 178" fill="none" stroke="#3a332c" stroke-width="16"/>',
    '  <path d="M 136 34 C 150 28 164 30 166 40 C 168 50 158 56 146 58 C 134 60 126 68 128 80 C 130 92 144 98 156 102 C 170 108 174 122 170 138 C 166 152 154 162 140 169 C 132 174 130 180 138 182 C 148 184 160 182 170 178" fill="none" stroke="#fff6e8" stroke-width="9.6"/>',
    '  <path d="M 140 42 C 148 40 156 40 160 42" fill="none" stroke="#9e6d43" stroke-width="3.4"/>',
    '  <path d="M 134 80 C 140 84 148 86 154 88" fill="none" stroke="#9e6d43" stroke-width="3.4"/>',
    '  <path d="M 164 124 C 162 132 156 141 148 149" fill="none" stroke="#9e6d43" stroke-width="3.4"/>',
    '  <path d="M 144 182 C 152 182 160 180 166 178" fill="none" stroke="#9e6d43" stroke-width="3.4"/>',
    '  <!-- 筆 -->',
    '  <path d="M 178 14 C 176 12 172 16 168 20 L 160 30" fill="none" stroke="#9e6d43" stroke-width="5"/>',
    '  <path d="M 162 28 C 156 32 152 38 152 42 C 158 42 164 38 168 32 Z" fill="#e36846" stroke="#3a332c" stroke-width="3.4"/>',
    '  ' + sparkle(36, 64, 4),
    '  ' + sparkle(178, 66, 3.8),
    '</g>'
  ].join('');

  /* =========================================================
     読 — 小篆「讀」: 言（ことば）＋売（読書する本・眼鏡・しおり）
     ========================================================= */
  var YOMU_SVG = [
    '<g stroke-linecap="round" stroke-linejoin="round">',
    '  <!-- 言 -->',
    yanCompact(),
    '  <!-- 士（本立ての上の十字） -->',
    '  <path d="M 146 22 L 158 22 L 158 62 L 146 62 Z" fill="#9e6d43" stroke="#3a332c" stroke-width="4.4"/>',
    '  <path d="M 130 32 C 130 26 174 26 174 32 C 174 40 130 40 130 32 Z" fill="#9e6d43" stroke="#3a332c" stroke-width="4.2"/>',
    '  <!-- 罒（読む眼鏡） -->',
    '  <circle cx="136" cy="84" r="15" fill="#bce2f2" stroke="#3a332c" stroke-width="4.8"/>',
    '  <circle cx="164" cy="84" r="15" fill="#bce2f2" stroke="#3a332c" stroke-width="4.8"/>',
    '  <path d="M 150 82 C 154 80 158 82 156 86 L 144 86 C 142 82 146 80 150 82 Z" fill="#bce2f2" stroke="#3a332c" stroke-width="3.6"/>',
    '  <path d="M 128 78 C 132 72 140 72 144 76" fill="none" stroke="#ffffff" stroke-width="3"/>',
    '  <path d="M 156 78 C 160 72 168 72 172 76" fill="none" stroke="#ffffff" stroke-width="3"/>',
    '  <!-- 貝（開いた本と脚） -->',
    '  <path d="M 120 112 C 134 106 148 106 154 112 L 154 170 C 144 164 132 164 120 170 Z" fill="#fff6e8" stroke="#3a332c" stroke-width="4.8"/>',
    '  <path d="M 154 112 C 168 106 180 106 184 112 L 184 170 C 172 164 160 164 154 170 Z" fill="#f4ead2" stroke="#3a332c" stroke-width="4.8"/>',
    '  <path d="M 128 124 C 134 122 140 122 146 124 M 128 138 C 134 136 140 136 146 138 M 128 152 C 134 150 140 150 146 152" fill="none" stroke="#9e6d43" stroke-width="3.2"/>',
    '  <path d="M 160 124 C 166 122 172 122 178 124 M 160 138 C 166 136 172 136 178 138 M 160 152 C 166 150 172 150 178 152" fill="none" stroke="#9e6d43" stroke-width="3.2"/>',
    '  <path d="M 150 108 L 158 108 L 158 132 L 154 127 L 150 132 Z" fill="#e36846" stroke="#3a332c" stroke-width="3.4"/>',
    '  <path d="M 124 170 L 134 170 L 130 186 L 120 186 Z" fill="#9e6d43" stroke="#3a332c" stroke-width="4"/>',
    '  <path d="M 164 170 L 174 170 L 176 186 L 166 186 Z" fill="#9e6d43" stroke="#3a332c" stroke-width="4"/>',
    '  ' + sparkle(36, 64, 4),
    '  ' + sparkle(180, 52, 3.8),
    '</g>'
  ].join('');

  /* =========================================================
     答 — 小篆「荅」: 上の若芽＋屋根（合）＋答える口
     ========================================================= */
  var KOTAERU_SVG = [
    '<g stroke-linecap="round" stroke-linejoin="round">',
    '  <!-- 上の若芽 -->',
    '  <path d="M 78 60 C 66 50 60 34 62 16 C 74 20 82 34 84 50 Z" fill="#68a365" stroke="#3a332c" stroke-width="4.6"/>',
    '  <path d="M 76 58 C 64 56 54 50 48 42 C 58 40 70 44 78 52 Z" fill="#8fbf6a" stroke="#3a332c" stroke-width="4.2"/>',
    '  <path d="M 122 60 C 134 50 140 34 138 16 C 126 20 118 34 116 50 Z" fill="#68a365" stroke="#3a332c" stroke-width="4.6"/>',
    '  <path d="M 124 58 C 136 56 146 50 152 42 C 142 40 130 44 122 52 Z" fill="#8fbf6a" stroke="#3a332c" stroke-width="4.2"/>',
    '  <!-- 三角の屋根 -->',
    '  <path d="M 100 68 C 86 82 66 108 46 134 C 42 140 48 148 56 144 C 72 138 86 134 100 134 C 114 134 128 138 144 144 C 152 148 158 140 154 134 C 134 108 114 82 100 68 Z" fill="#e8b84b" stroke="#3a332c" stroke-width="4.8"/>',
    '  <path d="M 100 74 C 90 84 78 98 68 112" fill="none" stroke="#fae39e" stroke-width="3.4"/>',
    '  <path d="M 58 140 C 78 134 122 134 142 140" fill="none" stroke="#9e6d43" stroke-width="4.2"/>',
    '  <!-- 答える口 -->',
    '  <path d="M 74 130 C 66 138 64 166 74 178 C 86 186 114 186 126 178 C 136 166 134 138 126 130 C 114 126 86 126 74 130 Z" fill="#e07a95" stroke="#3a332c" stroke-width="4.8"/>',
    '  <path d="M 84 142 C 78 150 80 164 88 170 C 94 174 106 174 112 170 C 120 164 122 150 116 142 C 106 138 94 138 84 142 Z" fill="#6b3a3a" stroke="#3a332c" stroke-width="3.4"/>',
    '  <path d="M 90 160 C 96 152 106 152 112 160 C 110 166 104 170 100 170 C 94 170 90 166 90 160 Z" fill="#f4a6b8" stroke="#3a332c" stroke-width="3.2"/>',
    '  <!-- 返事のひびき -->',
    '  <path d="M 144 150 C 150 156 152 166 148 174" fill="none" stroke="#5fa8cc" stroke-width="3.6"/>',
    '  <path d="M 52 150 C 46 156 44 166 48 174" fill="none" stroke="#5fa8cc" stroke-width="3.6"/>',
    '  ' + sparkle(38, 58, 4.2),
    '  ' + sparkle(164, 66, 4),
    '</g>'
  ].join('');

  /* =========================================================
     教 — 甲骨文「教」: 爻（二つの×）と子に、手にした枝のむちで教える
     ========================================================= */
  function stickPath(d) {
    return '<path d="' + d + '" fill="none" stroke="#3a332c" stroke-width="12"/>' +
      '<path d="' + d + '" fill="none" stroke="#f0c766" stroke-width="6"/>';
  }

  var OSHIERU_SVG = [
    '<g stroke-linecap="round" stroke-linejoin="round">',
    '  <!-- 爻（二つの×） -->',
    '  ' + stickPath('M 82 22 C 88 30 96 42 106 54'),
    '  ' + stickPath('M 106 22 C 98 34 90 46 82 56'),
    '  ' + stickPath('M 82 66 C 88 74 96 86 106 98'),
    '  ' + stickPath('M 106 66 C 98 78 90 90 82 100'),
    '  <!-- 子（教わる子） -->',
    '  <circle cx="94" cy="118" r="13" fill="#f4dec2" stroke="#3a332c" stroke-width="4.6"/>',
    '  <path d="M 86 110 C 88 102 98 100 104 106 C 100 106 96 108 94 112 Z" fill="#5a4636" stroke="#3a332c" stroke-width="3.8"/>',
    '  <circle cx="98" cy="118" r="2.2" fill="#3a332c"/>',
    '  <path d="M 96 126 C 100 128 104 128 106 126" fill="none" stroke="#3a332c" stroke-width="3.6"/>',
    '  <path d="M 82 130 C 82 140 84 152 88 164 L 100 164 C 104 152 106 140 106 130 Z" fill="#f4a6b8" stroke="#3a332c" stroke-width="4.6"/>',
    '  <path d="M 84 136 C 76 132 70 124 68 116" fill="none" stroke="#f4dec2" stroke-width="5"/>',
    '  <circle cx="68" cy="114" r="5" fill="#f4dec2" stroke="#3a332c" stroke-width="4"/>',
    '  <path d="M 104 136 C 114 134 122 130 128 124" fill="none" stroke="#f4dec2" stroke-width="5"/>',
    '  <circle cx="130" cy="122" r="5" fill="#f4dec2" stroke="#3a332c" stroke-width="4"/>',
    '  <path d="M 90 164 L 88 178 M 98 164 L 100 178" fill="none" stroke="#2d5478" stroke-width="5"/>',
    '  <ellipse cx="86" cy="182" rx="8" ry="5" fill="#9e6d43" stroke="#3a332c" stroke-width="4"/>',
    '  <ellipse cx="102" cy="182" rx="8" ry="5" fill="#9e6d43" stroke="#3a332c" stroke-width="4"/>',
    '  <!-- 攵（枝のむちを持つ手） -->',
    '  <path d="M 142 28 C 146 70 148 120 152 180" fill="none" stroke="#3a332c" stroke-width="10"/>',
    '  <path d="M 142 28 C 146 70 148 120 152 180" fill="none" stroke="#9e6d43" stroke-width="5"/>',
    '  <path d="M 142 34 C 132 28 124 20 120 12 C 130 12 140 20 146 28 Z" fill="#8fbf6a" stroke="#3a332c" stroke-width="4"/>',
    '  <path d="M 144 36 C 154 30 164 24 170 16 C 160 14 150 20 142 28 Z" fill="#8fbf6a" stroke="#3a332c" stroke-width="4"/>',
    '  <path d="M 112 106 C 122 104 132 108 138 112 L 136 124 C 128 120 118 118 112 118 Z" fill="#4d7ea8" stroke="#3a332c" stroke-width="4.2"/>',
    '  <circle cx="138" cy="116" r="9" fill="#f4dec2" stroke="#3a332c" stroke-width="4.4"/>',
    '  ' + sparkle(40, 118, 4.2),
    '  ' + sparkle(180, 58, 3.8),
    '</g>'
  ].join('');

  /* =========================================================
     算 — 小篆「算」: 上の竹、枠に並べた算木、下の両手
     ========================================================= */
  var KAZOERU_SVG = [
    '<g stroke-linecap="round" stroke-linejoin="round">',
    '  <!-- 竹の芽 -->',
    '  <path d="M 88 62 C 76 50 68 32 70 12 C 82 16 92 32 96 50 Z" fill="#68a365" stroke="#3a332c" stroke-width="4.6"/>',
    '  <path d="M 84 58 C 74 56 64 50 58 42 C 68 40 80 44 88 52 Z" fill="#8fbf6a" stroke="#3a332c" stroke-width="4.2"/>',
    '  <path d="M 112 62 C 124 50 132 32 130 12 C 118 16 108 32 104 50 Z" fill="#68a365" stroke="#3a332c" stroke-width="4.6"/>',
    '  <path d="M 116 58 C 126 56 136 50 142 42 C 132 40 120 44 112 52 Z" fill="#8fbf6a" stroke="#3a332c" stroke-width="4.2"/>',
    '  <!-- 算木の枠 -->',
    '  <rect x="58" y="56" width="84" height="62" rx="10" fill="#d4ab82" stroke="#3a332c" stroke-width="5"/>',
    '  <rect x="66" y="64" width="68" height="46" rx="6" fill="#fff6e8" stroke="#3a332c" stroke-width="3.6"/>',
    '  <rect x="73" y="70" width="7" height="15" rx="2" fill="#f0c766" stroke="#3a332c" stroke-width="2.6"/>',
    '  <rect x="87" y="70" width="7" height="15" rx="2" fill="#f0c766" stroke="#3a332c" stroke-width="2.6"/>',
    '  <rect x="101" y="70" width="7" height="15" rx="2" fill="#f0c766" stroke="#3a332c" stroke-width="2.6"/>',
    '  <rect x="115" y="70" width="7" height="15" rx="2" fill="#f0c766" stroke="#3a332c" stroke-width="2.6"/>',
    '  <rect x="78" y="90" width="7" height="15" rx="2" fill="#e8b84b" stroke="#3a332c" stroke-width="2.6"/>',
    '  <rect x="92" y="90" width="7" height="15" rx="2" fill="#e8b84b" stroke="#3a332c" stroke-width="2.6"/>',
    '  <rect x="106" y="90" width="7" height="15" rx="2" fill="#e8b84b" stroke="#3a332c" stroke-width="2.6"/>',
    '  <rect x="120" y="90" width="7" height="15" rx="2" fill="#e8b84b" stroke="#3a332c" stroke-width="2.6"/>',
    '  <!-- 袖と両手 -->',
    '  <path d="M 48 178 C 52 162 60 152 68 146 L 78 156 C 70 164 64 174 62 186 Z" fill="#4d7ea8" stroke="#3a332c" stroke-width="4.8"/>',
    '  <path d="M 152 178 C 148 162 140 152 132 146 L 122 156 C 130 164 136 174 138 186 Z" fill="#4d7ea8" stroke="#3a332c" stroke-width="4.8"/>',
    '  <circle cx="70" cy="148" r="12" fill="#f4dec2" stroke="#3a332c" stroke-width="4.6"/>',
    '  <circle cx="130" cy="148" r="12" fill="#f4dec2" stroke="#3a332c" stroke-width="4.6"/>',
    '  <path d="M 64 146 C 68 142 74 144 76 150 M 136 146 C 132 142 126 144 124 150" fill="none" stroke="#3a332c" stroke-width="3.4"/>',
    '  <!-- 手に取る算木 -->',
    '  <path d="M 84 160 L 116 156" fill="none" stroke="#3a332c" stroke-width="9"/>',
    '  <path d="M 84 160 L 116 156" fill="none" stroke="#f0c766" stroke-width="5"/>',
    '  ' + sparkle(36, 90, 4.2),
    '  ' + sparkle(168, 96, 4),
    '</g>'
  ].join('');

  window.APP17_V2_ITEMS.push(
    /* 顔（頁＋彦） */
    {
      char: '顔',
      mode: 'phono',
      components: [
        { glyph: '頁', label: 'かお・あたま（頁）' },
        { glyph: '彦', label: 'ガン（音）' }
      ],
      illustrationSvg: '<g data-origin-fit="1" transform="translate(17.3436 16.7311) scale(0.78 0.8329)">' + GAN_SVG + '</g>'},
    /* 首 */
    {
      char: '首',
      mode: 'pictograph',
      illustrationSvg: KUBI_SVG
    },
    /* 心 */
    {
      char: '心',
      mode: 'pictograph',
      illustrationSvg: KOKORO_SVG
    },
    /* 体（亻＋本） */
    {
      char: '体',
      mode: 'ideograph',
      components: [
        { glyph: '亻', label: 'ひと（亻）' },
        { glyph: '本', label: 'きのねもと（本）' }
      ],
      illustrationSvg: '<g data-origin-fit="1" transform="translate(14.7058 8.6427) scale(0.7904 0.9327)">' + KARADA_SVG + '</g>'},
    /* 色 */
    {
      char: '色',
      mode: 'ideograph',
      components: [
        { glyph: '人', label: 'ひとの姿（人）' },
        { glyph: '卩', label: 'ひざまずく人（卩）' }
      ],
      illustrationSvg: IRO_SVG
    },
    /* 形（彡＋开） */
    {
      char: '形',
      mode: 'phono',
      components: [
        { glyph: '彡', label: 'かざり・もよう（彡）' },
        { glyph: '开', label: 'ケイ（音）' }
      ],
      illustrationSvg: KATACHI_SVG
    },
    /* 声 */
    {
      char: '声',
      mode: 'ideograph',
      components: [
        { glyph: '磬', label: 'うつ石の楽器（磬）' },
        { glyph: '耳', label: 'きく耳（耳）' }
      ],
      illustrationSvg: '<g data-origin-fit="1" transform="translate(15.058 12.3649) scale(0.78 0.8682)">' + KOE_SVG + '</g>'},
    /* 長 */
    {
      char: '長',
      mode: 'pictograph',
      illustrationSvg: '<g data-origin-fit="1" transform="translate(22.093 16.0977) scale(0.78 0.8372)">' + NAGAI_SVG + '</g>'},
    /* 高 */
    {
      char: '高',
      mode: 'pictograph',
      illustrationSvg: '<g data-origin-fit="1" transform="translate(21.288 14.1409) scale(0.78 0.8591)">' + TAKAI_SVG + '</g>'},
    /* 太（指事: 大＋点） */
    {
      char: '太',
      mode: 'ideograph',
      components: [
        { glyph: '大', label: 'ひとの大（大）' },
        { glyph: '・', label: 'はなはだしい印の点' }
      ],
      illustrationSvg: FUTOI_SVG
    },
    /* 丸 */
    {
      char: '丸',
      mode: 'pictograph',
      illustrationSvg: MARUI_SVG
    },
    /* 少（指事: 小＋印） */
    {
      char: '少',
      mode: 'ideograph',
      components: [
        { glyph: '小', label: '小さな粒（小）' },
        { glyph: '・', label: 'わずかの印の点' }
      ],
      illustrationSvg: SUKOSHI_SVG
    },
    /* 多（肉＋肉） */
    {
      char: '多',
      mode: 'ideograph',
      components: [
        { glyph: '肉', label: 'にく（上）' },
        { glyph: '肉', label: 'にく（下）' }
      ],
      illustrationSvg: OOI_SVG
    },
    /* 思（囟＋心・部品合成: 田＋心） */
    {
      char: '思',
      mode: 'ideograph',
      components: [
        { glyph: '囟', label: 'あたま（囟）' },
        { glyph: '心', label: 'こころ（心）' }
      ],
      illustrationParts: [
        { part: '田', box: { x: 50, y: 14, w: 104, h: 101 }, preserveAspectRatio: 'none' },
        { part: '心', box: { x: 46, y: 93, w: 124, h: 92 }, preserveAspectRatio: 'none' }
      ]
    },
    /* 考 */
    {
      char: '考',
      mode: 'ideograph',
      illustrationSvg: KANGAE_SVG
    },
    /* 知（矢＋口・部品合成） */
    {
      char: '知', originFit: 1,
      mode: 'ideograph',
      components: [
        { glyph: '矢', label: 'や（矢）' },
        { glyph: '口', label: 'くち（口）' }
      ],
      illustrationParts: [
        { part: '矢', box: { x: 11.6, y: 16.5, w: 127.1, h: 170.7 }, preserveAspectRatio: 'none' },
        { part: '口', box: { x: 96.7, y: 76, w: 74.1, h: 96 }, preserveAspectRatio: 'none' }
      ]
    },
    /* 言 */
    {
      char: '言',
      mode: 'pictograph',
      illustrationSvg: KOTO_SVG
    },
    /* 語（言＋吾＝五＋口・部品合成） */
    {
      char: '語', originFit: 1,
      mode: 'phono',
      components: [
        { glyph: '言', label: 'ことば（言）' },
        { glyph: '吾', label: 'ゴ（音）' }
      ],
      illustrationParts: [
        { part: '言', box: { x: 25.5, y: 12.8, w: 79.1, h: 171 }, preserveAspectRatio: 'none' },
        { part: '五', box: { x: 89.8, y: 18.5, w: 79.1, h: 85.5 }, preserveAspectRatio: 'none' },
        { part: '口', box: { x: 79.4, y: 102.1, w: 105.1, h: 76 }, preserveAspectRatio: 'none' }
      ]
    },
    /* 計（言＋十） */
    {
      char: '計',
      mode: 'phono',
      components: [
        { glyph: '言', label: 'ことば（言）' },
        { glyph: '十', label: 'ケイ（音）' }
      ],
      illustrationSvg: HAKARU_SVG
    },
    /* 記（言＋己） */
    {
      char: '記',
      mode: 'phono',
      components: [
        { glyph: '言', label: 'ことば（言）' },
        { glyph: '己', label: 'キ（音）' }
      ],
      illustrationSvg: SHIRUSU_SVG
    },
    /* 読（言＋売） */
    {
      char: '読',
      mode: 'phono',
      components: [
        { glyph: '言', label: 'ことば（言）' },
        { glyph: '売', label: 'ドク（音）' }
      ],
      illustrationSvg: YOMU_SVG
    },
    /* 話（言＋舌・部品合成） */
    {
      char: '話',
      mode: 'phono',
      components: [
        { glyph: '言', label: 'ことば（言）' },
        { glyph: '舌', label: 'ワ（音）' }
      ],
      illustrationParts: [
        { part: '言', box: { x: 31, y: 14, w: 91, h: 180 }, preserveAspectRatio: 'none' },
        { part: '舌', box: { x: 90, y: 16, w: 126, h: 179 }, preserveAspectRatio: 'none' }
      ]
    },
    /* 答（竹＋合） */
    {
      char: '答',
      mode: 'phono',
      components: [
        { glyph: '竹', label: 'たけ（竹）' },
        { glyph: '合', label: 'トウ（音）' }
      ],
      illustrationSvg: KOTAERU_SVG
    },
    /* 聞（耳＋門・部品合成） */
    {
      char: '聞',
      mode: 'phono',
      components: [
        { glyph: '耳', label: 'きく耳（耳）' },
        { glyph: '門', label: 'ブン（音）' }
      ],
      illustrationParts: [
        { part: '門', box: { x: 15, y: 0, w: 96, h: 198 }, preserveAspectRatio: 'none' },
        { part: '耳', box: { x: 109, y: 13, w: 88, h: 169 }, preserveAspectRatio: 'none' }
      ]
    },
    /* 教（爻＋子＋攵） */
    {
      char: '教',
      mode: 'ideograph',
      components: [
        { glyph: '爻', label: '交差した手本（爻）' },
        { glyph: '子', label: 'こ（子）' },
        { glyph: '攵', label: 'てでうつむち（攵）' }
      ],
      illustrationSvg: '<g data-origin-fit="1" transform="translate(14.346 14.0306) scale(0.78 0.8641)">' + OSHIERU_SVG + '</g>'},
    /* 算（竹＋廾） */
    {
      char: '算',
      mode: 'ideograph',
      components: [
        { glyph: '竹', label: 'たけ（竹）' },
        { glyph: '廾', label: 'りょうての手（廾）' }
      ],
      illustrationSvg: KAZOERU_SVG
    }
  );
})();
