/* app17 v2 小4 社会・建物・人・草木（バッチ 4-3: 25字）
 * 形声: 郡・群・径・景・芸・結・健・験・固・功・候・康・佐・差・菜・埼・材・崎・昨
 * 会意: 建・好・香・最・札
 * 象形: 欠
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
     径 — 部品古文字「径」(彳+圣): 左に三筋の小道、右に手（又）と土
     ========================================================= */
  var MICHI_SVG = [
    '<g stroke-linecap="round" stroke-linejoin="round">',
    '  <!-- 彳: 左に三筋の小道 -->',
    '  <path d="M 64 42 C 50 38 36 32 24 26" fill="none" stroke="#3a332c" stroke-width="14"/>',
    '  <path d="M 64 42 C 50 38 36 32 24 26" fill="none" stroke="#d4ab82" stroke-width="7.8"/>',
    '  <path d="M 66 94 C 50 90 34 84 22 78" fill="none" stroke="#3a332c" stroke-width="14"/>',
    '  <path d="M 66 94 C 50 90 34 84 22 78" fill="none" stroke="#d4ab82" stroke-width="7.8"/>',
    '  <path d="M 68 146 C 52 156 38 166 26 178" fill="none" stroke="#3a332c" stroke-width="14"/>',
    '  <path d="M 68 146 C 52 156 38 166 26 178" fill="none" stroke="#d4ab82" stroke-width="7.8"/>',
    '  <circle cx="36" cy="54" r="4.4" fill="#e8b84b" stroke="#3a332c" stroke-width="2.6"/>',
    '  <circle cx="34" cy="114" r="4.4" fill="#e8b84b" stroke="#3a332c" stroke-width="2.6"/>',
    '  <!-- 圣: 右に手（又）と土 -->',
    '  <path d="M 132 20 C 116 40 102 68 104 94 C 120 106 148 106 164 96 C 166 70 154 42 140 20 C 138 16 134 16 132 20 Z" fill="#f4dec2" stroke="#3a332c" stroke-width="5"/>',
    '  <path d="M 130 24 C 126 48 124 72 126 96" fill="none" stroke="#3a332c" stroke-width="3.8"/>',
    '  <path d="M 140 24 C 146 48 148 72 146 96" fill="none" stroke="#3a332c" stroke-width="3.8"/>',
    '  <path d="M 110 66 C 118 62 128 62 134 66" fill="none" stroke="#d4ab82" stroke-width="3.2"/>',
    '  <path d="M 88 166 C 104 160 152 160 176 166 C 180 174 172 182 160 184 L 102 184 C 90 182 84 174 88 166 Z" fill="#c9915a" stroke="#3a332c" stroke-width="4.8"/>',
    '  <rect x="120" y="112" width="20" height="64" rx="8" fill="#d4ab82" stroke="#3a332c" stroke-width="4.8"/>',
    '  <path d="M 102 138 C 118 132 142 132 158 138" fill="none" stroke="#3a332c" stroke-width="11"/>',
    '  <path d="M 102 138 C 118 132 142 132 158 138" fill="none" stroke="#d4ab82" stroke-width="5.4"/>',
    '  <path d="M 130 112 C 128 100 122 92 112 88 C 112 98 118 106 130 112 Z" fill="#68a365" stroke="#3a332c" stroke-width="3.4"/>',
    '  ' + sparkle(178, 46, 4.2),
    '  ' + sparkle(84, 174, 4.0),
    '</g>'
  ].join('');

  /* =========================================================
     景 — 小篆「景」: 上に日、下に京（屋根・窓・三本足）
     ========================================================= */
  var KESHIKI_SVG = [
    '<g stroke-linecap="round" stroke-linejoin="round">',
    '  <!-- 日: てらす太陽 -->',
    '  <path d="M 100 14 C 118 14 132 26 132 43 C 132 60 118 73 100 73 C 82 73 68 60 68 43 C 68 26 82 14 100 14 Z" fill="#fae39e" stroke="#3a332c" stroke-width="5"/>',
    '  <path d="M 74 43 C 86 39 114 39 126 43" fill="none" stroke="#e8b84b" stroke-width="6"/>',
    '  <circle cx="88" cy="31" r="4.5" fill="#fff6e8"/>',
    '  <!-- 京: 屋根と窓と三本の足 -->',
    '  <rect x="94" y="76" width="12" height="16" rx="5" fill="#e36846" stroke="#3a332c" stroke-width="4"/>',
    '  <path d="M 34 106 C 56 96 80 88 100 86 C 120 88 144 96 166 106 C 172 110 168 120 158 116 C 138 106 118 100 100 100 C 82 100 62 106 42 116 C 32 120 28 110 34 106 Z" fill="#e36846" stroke="#3a332c" stroke-width="5"/>',
    '  <path d="M 52 106 C 70 98 86 93 100 92 C 114 93 130 98 148 106" fill="none" stroke="#f8b195" stroke-width="3.6"/>',
    '  <rect x="76" y="120" width="48" height="34" rx="8" fill="#fdfaf3" stroke="#3a332c" stroke-width="4.8"/>',
    '  <rect x="86" y="128" width="28" height="18" rx="4" fill="#6b4527" stroke="#3a332c" stroke-width="3.2"/>',
    '  <path d="M 92 130 C 94 136 94 138 92 144" fill="none" stroke="#fae39e" stroke-width="2.6"/>',
    '  <path d="M 100 154 C 100 166 100 176 100 184" fill="none" stroke="#3a332c" stroke-width="12"/>',
    '  <path d="M 100 154 C 100 166 100 176 100 184" fill="none" stroke="#9e6d43" stroke-width="6"/>',
    '  <path d="M 82 156 C 76 166 72 174 68 182" fill="none" stroke="#3a332c" stroke-width="12"/>',
    '  <path d="M 82 156 C 76 166 72 174 68 182" fill="none" stroke="#9e6d43" stroke-width="6"/>',
    '  <path d="M 118 156 C 124 166 128 174 132 182" fill="none" stroke="#3a332c" stroke-width="12"/>',
    '  <path d="M 118 156 C 124 166 128 174 132 182" fill="none" stroke="#9e6d43" stroke-width="6"/>',
    '  ' + sparkle(172, 36, 4.2),
    '  ' + sparkle(30, 150, 4.0),
    '</g>'
  ].join('');

  /* =========================================================
     芸 — 部品古文字「芸」(艹+云): 上に草、下にたなびく雲と渦
     ========================================================= */
  var KUSA_SVG = [
    '<g stroke-linecap="round" stroke-linejoin="round">',
    '  <!-- 艹: 上の草かんむり（二本の芽） -->',
    '  <path d="M 64 78 C 64 60 62 44 58 28" fill="none" stroke="#3f7340" stroke-width="6"/>',
    '  <path d="M 58 30 C 42 22 28 20 20 24 C 26 38 42 46 58 46 Z" fill="#68a365" stroke="#3a332c" stroke-width="4.4"/>',
    '  <path d="M 58 44 C 70 34 84 30 96 32 C 92 46 78 54 60 56 Z" fill="#8fbf6a" stroke="#3a332c" stroke-width="4.4"/>',
    '  <path d="M 136 78 C 136 60 138 44 142 28" fill="none" stroke="#3f7340" stroke-width="6"/>',
    '  <path d="M 142 30 C 158 22 172 20 180 24 C 174 38 158 46 142 46 Z" fill="#68a365" stroke="#3a332c" stroke-width="4.4"/>',
    '  <path d="M 142 44 C 130 34 116 30 104 32 C 108 46 122 54 140 56 Z" fill="#8fbf6a" stroke="#3a332c" stroke-width="4.4"/>',
    '  <!-- 云: たなびく雲と渦 -->',
    '  <path d="M 62 100 C 82 94 118 94 138 100" fill="none" stroke="#3a332c" stroke-width="14"/>',
    '  <path d="M 62 100 C 82 94 118 94 138 100" fill="none" stroke="#bce2f2" stroke-width="7.6"/>',
    '  <path d="M 34 128 C 66 120 122 120 166 128" fill="none" stroke="#3a332c" stroke-width="15"/>',
    '  <path d="M 34 128 C 66 120 122 120 166 128" fill="none" stroke="#5fa8cc" stroke-width="8.2"/>',
    '  <path d="M 150 148 C 130 140 96 140 76 154 C 62 166 72 182 96 180 C 116 178 124 162 114 154 C 102 148 88 158 94 168" fill="none" stroke="#3a332c" stroke-width="14"/>',
    '  <path d="M 150 148 C 130 140 96 140 76 154 C 62 166 72 182 96 180 C 116 178 124 162 114 154 C 102 148 88 158 94 168" fill="none" stroke="#5fa8cc" stroke-width="7.6"/>',
    '  <circle cx="104" cy="152" r="6" fill="#fdfaf3"/>',
    '  ' + sparkle(172, 72, 4.2),
    '  ' + sparkle(30, 158, 4.0),
    '</g>'
  ].join('');

  /* =========================================================
     欠 — 甲骨文「欠」: 口を大きく開けてあくびをする人
     ========================================================= */
  var AKUBI_SVG = [
    '<g stroke-linecap="round" stroke-linejoin="round">',
    '  <!-- 頭と髪 -->',
    '  <circle cx="104" cy="46" r="27" fill="#f4dec2" stroke="#3a332c" stroke-width="5"/>',
    '  <path d="M 78 42 C 77 26 94 15 112 18 C 126 20 134 27 133 36 C 121 29 104 29 92 34 C 86 37 80 42 78 42 Z" fill="#5a4636" stroke="#3a332c" stroke-width="4"/>',
    '  <path d="M 108 18 C 110 12 116 11 121 14" fill="none" stroke="#3a332c" stroke-width="4.4"/>',
    '  <!-- 閉じた目と大きく開いた口 -->',
    '  <path d="M 86 42 C 92 38 98 38 102 42" fill="none" stroke="#3a332c" stroke-width="3.8"/>',
    '  <path d="M 112 40 C 118 36 124 36 128 40" fill="none" stroke="#3a332c" stroke-width="3.8"/>',
    '  <ellipse cx="106" cy="66" rx="19" ry="15" fill="#6b3a3a" stroke="#3a332c" stroke-width="4.6"/>',
    '  <path d="M 94 74 C 102 68 112 68 120 74 C 116 82 100 82 94 74 Z" fill="#e88c8c" stroke="#3a332c" stroke-width="3"/>',
    '  <!-- パジャマの胴と伸びをする両腕 -->',
    '  <path d="M 84 78 C 74 94 70 120 74 144 C 88 152 116 152 132 144 C 136 120 132 94 124 78 Z" fill="#9fc3e0" stroke="#3a332c" stroke-width="4.8"/>',
    '  <path d="M 78 98 C 86 104 94 106 100 106 M 130 98 C 122 104 114 106 108 106" fill="none" stroke="#4d7ea8" stroke-width="3.2"/>',
    '  <path d="M 82 86 C 68 78 52 66 40 52 C 34 44 42 34 50 40 C 62 50 76 60 90 68 Z" fill="#9fc3e0" stroke="#3a332c" stroke-width="4.8"/>',
    '  <circle cx="44" cy="44" r="9" fill="#f4dec2" stroke="#3a332c" stroke-width="4.2"/>',
    '  <path d="M 128 88 C 144 100 158 116 166 132 C 172 142 160 150 152 142 C 140 128 128 114 118 102 Z" fill="#9fc3e0" stroke="#3a332c" stroke-width="4.8"/>',
    '  <circle cx="163" cy="138" r="9" fill="#f4dec2" stroke="#3a332c" stroke-width="4.2"/>',
    '  <!-- 膝を曲げた足 -->',
    '  <path d="M 78 142 C 68 154 68 168 78 178 C 92 186 112 184 118 174 C 110 162 108 150 112 142 Z" fill="#4d7ea8" stroke="#3a332c" stroke-width="4.8"/>',
    '  <path d="M 126 142 C 134 152 144 160 154 166 C 162 172 154 184 144 178 C 132 170 120 160 112 150 Z" fill="#4d7ea8" stroke="#3a332c" stroke-width="4.8"/>',
    '  <!-- あくびの息 -->',
    '  <path d="M 140 26 C 148 24 156 28 160 36" fill="none" stroke="#3a332c" stroke-width="3"/>',
    '  <path d="M 146 42 C 152 42 158 46 162 52" fill="none" stroke="#3a332c" stroke-width="3"/>',
    '  ' + sparkle(178, 70, 4.2),
    '  ' + sparkle(26, 120, 4.2),
    '</g>'
  ].join('');

  /* =========================================================
     結 — 部品古文字「結」(糸+吉): 左にねじれた絹糸、右に士と口（贈り物の箱）
     ========================================================= */
  var MUSUBI_SVG = [
    '<g stroke-linecap="round" stroke-linejoin="round">',
    '  <!-- 糸: 左にねじれた絹糸 -->',
    '  <path d="M 44 30 C 30 46 30 66 44 82 C 58 98 58 118 44 134 C 30 150 30 168 44 182" fill="none" stroke="#3a332c" stroke-width="14"/>',
    '  <path d="M 44 30 C 30 46 30 66 44 82 C 58 98 58 118 44 134 C 30 150 30 168 44 182" fill="none" stroke="#e88c8c" stroke-width="7.6"/>',
    '  <path d="M 26 52 C 36 60 52 60 62 52 M 62 100 C 52 108 36 108 26 100 M 26 148 C 36 156 52 156 62 148" fill="none" stroke="#3a332c" stroke-width="7"/>',
    '  <path d="M 26 52 C 36 60 52 60 62 52 M 62 100 C 52 108 36 108 26 100 M 26 148 C 36 156 52 156 62 148" fill="none" stroke="#fad0d0" stroke-width="3.6"/>',
    '  <circle cx="44" cy="24" r="10" fill="#fad0d0" stroke="#3a332c" stroke-width="4.4"/>',
    '  <path d="M 40 184 C 34 180 26 178 20 178" fill="none" stroke="#3a332c" stroke-width="9"/>',
    '  <path d="M 40 184 C 34 180 26 178 20 178" fill="none" stroke="#e88c8c" stroke-width="4.6"/>',
    '  <!-- 吉: 右に士と口 -->',
    '  <rect x="124" y="18" width="18" height="82" rx="8" fill="#f0c766" stroke="#3a332c" stroke-width="4.8"/>',
    '  <rect x="92" y="40" width="88" height="14" rx="7" fill="#e8b84b" stroke="#3a332c" stroke-width="4.8"/>',
    '  <rect x="108" y="78" width="56" height="12" rx="6" fill="#e8b84b" stroke="#3a332c" stroke-width="4.8"/>',
    '  <path d="M 136 36 C 120 20 104 22 108 34 C 112 44 128 42 136 36 Z" fill="#f4a6b8" stroke="#3a332c" stroke-width="3.8"/>',
    '  <path d="M 136 36 C 152 20 168 22 164 34 C 160 44 144 42 136 36 Z" fill="#f4a6b8" stroke="#3a332c" stroke-width="3.8"/>',
    '  <rect x="96" y="100" width="80" height="84" rx="12" fill="#fae39e" stroke="#3a332c" stroke-width="5"/>',
    '  <rect x="112" y="114" width="48" height="56" rx="8" fill="#fdfaf3" stroke="#3a332c" stroke-width="4"/>',
    '  <path d="M 136 100 C 136 130 136 158 136 184" fill="none" stroke="#3a332c" stroke-width="11"/>',
    '  <path d="M 136 100 C 136 130 136 158 136 184" fill="none" stroke="#e88c8c" stroke-width="6"/>',
    '  <path d="M 98 140 C 116 136 156 136 174 140" fill="none" stroke="#3a332c" stroke-width="11"/>',
    '  <path d="M 98 140 C 116 136 156 136 174 140" fill="none" stroke="#e88c8c" stroke-width="6"/>',
    '  ' + sparkle(78, 148, 4.2),
    '  ' + sparkle(84, 24, 4.0),
    '</g>'
  ].join('');

  /* =========================================================
     建 — 甲骨文「建」: 廴（のびる道）と、手に持った筆（聿）を立てる
     ========================================================= */
  var TATERU_SVG = [
    '<g stroke-linecap="round" stroke-linejoin="round">',
    '  <!-- 廴: 地面をのばす道 -->',
    '  <path d="M 56 26 C 36 48 24 76 28 104 C 32 132 64 152 100 164 C 128 172 154 176 178 174" fill="none" stroke="#3a332c" stroke-width="15"/>',
    '  <path d="M 56 26 C 36 48 24 76 28 104 C 32 132 64 152 100 164 C 128 172 154 176 178 174" fill="none" stroke="#d4ab82" stroke-width="8"/>',
    '  <circle cx="52" cy="118" r="5" fill="#e8b84b" stroke="#3a332c" stroke-width="2.6"/>',
    '  <circle cx="118" cy="172" r="5" fill="#e8b84b" stroke="#3a332c" stroke-width="2.6"/>',
    '  <!-- 聿: 手に持った筆を立てる -->',
    '  <rect x="98" y="14" width="20" height="126" rx="9" fill="#9e6d43" stroke="#3a332c" stroke-width="4.8"/>',
    '  <path d="M 104 24 C 103 56 103 96 104 126" fill="none" stroke="#d4ab82" stroke-width="3.6"/>',
    '  <rect x="78" y="62" width="52" height="38" rx="14" fill="#f4dec2" stroke="#3a332c" stroke-width="4.6"/>',
    '  <path d="M 90 68 C 88 78 88 86 90 94 M 102 68 C 100 78 100 86 102 94 M 118 70 C 124 76 126 84 122 92" fill="none" stroke="#3a332c" stroke-width="3.2"/>',
    '  <!-- 筆の穂先 -->',
    '  <path d="M 98 134 C 94 148 92 160 100 176 C 108 160 106 148 118 134 Z" fill="#5a4636" stroke="#3a332c" stroke-width="4.6"/>',
    '  <path d="M 104 140 C 102 150 102 160 100 170" fill="none" stroke="#e8b84b" stroke-width="3.2"/>',
    '  <path d="M 84 136 C 96 130 120 130 132 136" fill="none" stroke="#3a332c" stroke-width="10"/>',
    '  <path d="M 84 136 C 96 130 120 130 132 136" fill="none" stroke="#9e6d43" stroke-width="5"/>',
    '  ' + sparkle(162, 44, 4.2),
    '  ' + sparkle(170, 148, 4.0),
    '</g>'
  ].join('');

  /* =========================================================
     健 — 小篆「健」(亻+建): 左にすくっと立つ人、右に廴と聿
     ========================================================= */
  var SUKOYAKA_SVG = [
    '<g stroke-linecap="round" stroke-linejoin="round">',
    '  <!-- 亻: 左にすくっと立つ人 -->',
    '  <circle cx="40" cy="30" r="14" fill="#f4dec2" stroke="#3a332c" stroke-width="4.8"/>',
    '  <path d="M 27 26 C 28 16 40 12 52 15 C 58 17 60 23 57 28 C 50 21 38 21 31 28 Z" fill="#5a4636" stroke="#3a332c" stroke-width="3.4"/>',
    '  <path d="M 30 46 C 20 66 16 94 20 120 C 26 136 38 142 50 138 C 56 116 54 84 48 58 Z" fill="#4d7ea8" stroke="#3a332c" stroke-width="4.8"/>',
    '  <path d="M 26 140 C 22 154 22 168 26 178 L 38 178 C 38 164 40 152 44 140 Z" fill="#2d5478" stroke="#3a332c" stroke-width="4.4"/>',
    '  <path d="M 48 140 C 48 154 50 166 52 178 L 62 176 C 60 162 58 150 58 140 Z" fill="#2d5478" stroke="#3a332c" stroke-width="4.4"/>',
    '  <!-- 建: 右に廴と聿 -->',
    '  <path d="M 92 26 C 78 46 72 72 76 98 C 80 124 104 144 132 158 C 152 168 170 172 184 172" fill="none" stroke="#3a332c" stroke-width="13"/>',
    '  <path d="M 92 26 C 78 46 72 72 76 98 C 80 124 104 144 132 158 C 152 168 170 172 184 172" fill="none" stroke="#d4ab82" stroke-width="7"/>',
    '  <rect x="128" y="16" width="18" height="110" rx="8" fill="#9e6d43" stroke="#3a332c" stroke-width="4.6"/>',
    '  <rect x="114" y="54" width="48" height="36" rx="13" fill="#f4dec2" stroke="#3a332c" stroke-width="4.4"/>',
    '  <path d="M 126 60 C 124 68 124 76 126 84 M 138 60 C 136 68 136 76 138 84 M 152 62 C 158 68 158 76 154 82" fill="none" stroke="#3a332c" stroke-width="3"/>',
    '  <path d="M 128 126 C 124 140 124 152 132 164 C 140 152 138 140 146 126 Z" fill="#5a4636" stroke="#3a332c" stroke-width="4.4"/>',
    '  <path d="M 118 126 C 128 120 144 120 154 126" fill="none" stroke="#3a332c" stroke-width="9"/>',
    '  <path d="M 118 126 C 128 120 144 120 154 126" fill="none" stroke="#9e6d43" stroke-width="4.6"/>',
    '  ' + sparkle(72, 34, 4.2),
    '  ' + sparkle(176, 48, 4.2),
    '  ' + sparkle(64, 170, 4.0),
    '</g>'
  ].join('');

  /* =========================================================
     験 — 小篆「験」(馬+僉): 左に馬、右に屋根（亼）と二つの口と従う人
     ========================================================= */
  var KENSHOU_SVG = [
    '<g stroke-linecap="round" stroke-linejoin="round">',
    '  <!-- 馬: 左に馬の顔とたてがみ -->',
    '  <path d="M 30 24 L 34 12 L 44 22 Z" fill="#c08f5b" stroke="#3a332c" stroke-width="4"/>',
    '  <path d="M 52 24 L 58 12 L 62 24 Z" fill="#c08f5b" stroke="#3a332c" stroke-width="4"/>',
    '  <path d="M 30 24 C 44 18 62 24 66 44 C 68 58 64 70 56 76 C 44 82 30 78 24 66 C 18 52 20 34 30 24 Z" fill="#c08f5b" stroke="#3a332c" stroke-width="4.8"/>',
    '  <path d="M 26 58 C 34 54 44 56 50 62 C 44 72 32 72 26 66 Z" fill="#e7c98f" stroke="#3a332c" stroke-width="3.4"/>',
    '  <circle cx="34" cy="64" r="2.6" fill="#3a332c"/>',
    '  <circle cx="48" cy="42" r="4.2" fill="#3a332c"/>',
    '  <circle cx="49" cy="41" r="1.4" fill="#fff6e8"/>',
    '  <path d="M 62 28 C 74 36 78 52 74 68 C 70 84 70 100 76 112 C 66 112 60 104 60 92 C 54 82 54 64 58 50 Z" fill="#5a4636" stroke="#3a332c" stroke-width="4"/>',
    '  <path d="M 34 78 C 24 94 20 114 24 132 C 30 144 46 146 58 138 C 64 120 62 98 56 80 Z" fill="#c08f5b" stroke="#3a332c" stroke-width="4.8"/>',
    '  <path d="M 26 138 C 22 152 22 168 24 180 L 38 180 C 38 166 40 152 44 140 Z" fill="#9e6d43" stroke="#3a332c" stroke-width="4.4"/>',
    '  <path d="M 50 140 C 50 154 52 166 54 180 L 68 178 C 66 164 64 150 62 138 Z" fill="#9e6d43" stroke="#3a332c" stroke-width="4.4"/>',
    '  <path d="M 24 178 L 40 178 M 54 178 L 68 176" fill="none" stroke="#3a332c" stroke-width="6"/>',
    '  <!-- 僉: 右に屋根（亼）と二つの口と従う人 -->',
    '  <path d="M 140 10 C 136 20 122 30 108 42 C 100 50 92 56 92 60 C 92 68 104 68 112 62 C 122 54 132 50 140 50 C 148 50 158 54 168 62 C 176 68 188 68 188 60 C 188 56 180 50 172 42 C 158 30 144 20 140 10 Z" fill="#e36846" stroke="#3a332c" stroke-width="4.8"/>',
    '  <path d="M 112 44 C 126 34 156 34 170 46" fill="none" stroke="#f8b195" stroke-width="3.4"/>',
    '  <rect x="104" y="68" width="32" height="28" rx="7" fill="#fdfaf3" stroke="#3a332c" stroke-width="4.4"/>',
    '  <rect x="142" y="68" width="32" height="28" rx="7" fill="#fdfaf3" stroke="#3a332c" stroke-width="4.4"/>',
    '  <rect x="112" y="76" width="16" height="12" rx="3" fill="#6b4527"/>',
    '  <rect x="150" y="76" width="16" height="12" rx="3" fill="#6b4527"/>',
    '  <circle cx="122" cy="108" r="9" fill="#f4dec2" stroke="#3a332c" stroke-width="4"/>',
    '  <path d="M 112 118 C 108 132 106 146 108 158 L 136 158 C 138 146 136 130 132 118 Z" fill="#9fc3e0" stroke="#3a332c" stroke-width="4.2"/>',
    '  <path d="M 112 158 C 110 166 110 174 114 180 M 130 158 C 132 166 134 174 138 178" fill="none" stroke="#3a332c" stroke-width="8"/>',
    '  <path d="M 112 158 C 110 166 110 174 114 180 M 130 158 C 132 166 134 174 138 178" fill="none" stroke="#4d7ea8" stroke-width="4"/>',
    '  <circle cx="160" cy="108" r="9" fill="#f4dec2" stroke="#3a332c" stroke-width="4"/>',
    '  <path d="M 150 118 C 146 132 144 146 146 158 L 174 158 C 176 146 174 130 170 118 Z" fill="#f8b195" stroke="#3a332c" stroke-width="4.2"/>',
    '  <path d="M 150 158 C 148 166 148 174 152 180 M 168 158 C 170 166 172 174 176 178" fill="none" stroke="#3a332c" stroke-width="8"/>',
    '  <path d="M 150 158 C 148 166 148 174 152 180 M 168 158 C 170 166 172 174 176 178" fill="none" stroke="#c45c5c" stroke-width="4"/>',
    '  ' + sparkle(84, 34, 4.2),
    '  ' + sparkle(88, 160, 4.0),
    '</g>'
  ].join('');

  /* =========================================================
     固 — 金文・小篆「固」(囗+古): 石垣の囲いの中に十と口
     ========================================================= */
  var KATAMERU_SVG = [
    '<g stroke-linecap="round" stroke-linejoin="round">',
    '  <!-- 囗: 外側のくにがまえ（石垣の囲い） -->',
    '  <rect x="18" y="16" width="164" height="168" rx="20" fill="#8e9aa3" stroke="#3a332c" stroke-width="5"/>',
    '  <rect x="40" y="38" width="120" height="124" rx="12" fill="#fdfaf3" stroke="#3a332c" stroke-width="4.6"/>',
    '  <path d="M 30 52 L 30 148 M 170 52 L 170 148" fill="none" stroke="#cbd4db" stroke-width="4"/>',
    '  <path d="M 54 26 L 146 26 M 54 174 L 146 174" fill="none" stroke="#cbd4db" stroke-width="4"/>',
    '  <circle cx="36" cy="36" r="4" fill="#e8b84b"/>',
    '  <circle cx="164" cy="36" r="4" fill="#e8b84b"/>',
    '  <circle cx="36" cy="164" r="4" fill="#e8b84b"/>',
    '  <circle cx="164" cy="164" r="4" fill="#e8b84b"/>',
    '  <!-- 古: 十と口 -->',
    '  <rect x="94" y="46" width="12" height="58" rx="5" fill="#9e6d43" stroke="#3a332c" stroke-width="4.2"/>',
    '  <rect x="64" y="68" width="72" height="13" rx="6" fill="#d4ab82" stroke="#3a332c" stroke-width="4.2"/>',
    '  <rect x="68" y="106" width="64" height="48" rx="10" fill="#fae39e" stroke="#3a332c" stroke-width="4.6"/>',
    '  <rect x="82" y="118" width="36" height="24" rx="5" fill="#6b4527" stroke="#3a332c" stroke-width="3.2"/>',
    '  <path d="M 88 124 C 92 130 92 134 88 138" fill="none" stroke="#fae39e" stroke-width="3"/>',
    '  ' + sparkle(152, 152, 4.0),
    '</g>'
  ].join('');

  /* =========================================================
     功 — 大篆「功」(工+力): 左に木の台（工）、右に力こぶの腕（力）
     ========================================================= */
  var ISAO_SVG = [
    '<g stroke-linecap="round" stroke-linejoin="round">',
    '  <!-- 工: 左のI字形の木の台 -->',
    '  <rect x="22" y="46" width="68" height="18" rx="9" fill="#d4ab82" stroke="#3a332c" stroke-width="4.8"/>',
    '  <rect x="22" y="136" width="68" height="18" rx="9" fill="#d4ab82" stroke="#3a332c" stroke-width="4.8"/>',
    '  <rect x="46" y="60" width="20" height="80" rx="8" fill="#9e6d43" stroke="#3a332c" stroke-width="4.8"/>',
    '  <path d="M 32 52 L 80 52 M 32 142 L 80 142" fill="none" stroke="#e7c98f" stroke-width="3"/>',
    '  <path d="M 52 86 C 56 92 56 104 52 112" fill="none" stroke="#6b4527" stroke-width="3"/>',
    '  <!-- 力: 右に力こぶの腕 -->',
    '  <path d="M 100 172 C 92 148 98 118 114 98 C 122 88 124 74 122 60 C 120 44 130 28 146 28 C 162 28 174 44 172 62 C 170 78 160 86 154 96 C 150 104 150 112 156 120 C 170 134 176 154 166 170 C 156 184 132 186 116 182 C 108 180 102 176 100 172 Z" fill="#f4dec2" stroke="#3a332c" stroke-width="5"/>',
    '  <!-- 握りこぶし -->',
    '  <path d="M 132 30 C 132 38 132 46 134 52 M 144 28 C 144 38 144 46 145 52 M 156 30 C 156 38 156 46 155 52" fill="none" stroke="#3a332c" stroke-width="3"/>',
    '  <path d="M 128 60 C 138 67 150 67 160 60" fill="none" stroke="#3a332c" stroke-width="3.4"/>',
    '  <!-- 力こぶのふくらみ -->',
    '  <path d="M 112 118 C 122 106 138 104 150 114" fill="none" stroke="#d4ab82" stroke-width="4"/>',
    '  <path d="M 128 158 C 140 156 150 150 156 140" fill="none" stroke="#fff6e8" stroke-width="4"/>',
    '  <path d="M 100 152 C 102 166 110 178 122 182 L 134 166 C 122 160 114 148 110 136 Z" fill="#4d7ea8" stroke="#3a332c" stroke-width="4.4"/>',
    '  <path d="M 178 114 C 182 118 184 124 184 130" fill="none" stroke="#3a332c" stroke-width="3.4"/>',
    '  <path d="M 182 102 C 185 104 186 107 186 110" fill="none" stroke="#3a332c" stroke-width="3"/>',
    '  ' + sparkle(86, 102, 4.2),
    '  ' + sparkle(74, 166, 4.0),
    '</g>'
  ].join('');

  /* =========================================================
     好 — 甲骨文「好」: 左に子どもをかわいがる女、右に手をあげる子
     ========================================================= */
  var KONOMU_SVG = [
    '<g stroke-linecap="round" stroke-linejoin="round">',
    '  <!-- 女: 左にやさしくかがむ母 -->',
    '  <circle cx="50" cy="44" r="19" fill="#f4dec2" stroke="#3a332c" stroke-width="4.8"/>',
    '  <path d="M 33 38 C 34 24 48 18 62 22 C 70 25 72 34 68 40 C 60 32 46 32 38 40 Z" fill="#5a4636" stroke="#3a332c" stroke-width="3.6"/>',
    '  <circle cx="30" cy="28" r="8" fill="#5a4636" stroke="#3a332c" stroke-width="3.2"/>',
    '  <path d="M 44 44 C 48 42 52 42 55 45 M 60 44 C 64 42 68 43 70 46" fill="none" stroke="#3a332c" stroke-width="3"/>',
    '  <path d="M 52 56 C 56 58 60 58 64 56" fill="none" stroke="#3a332c" stroke-width="3"/>',
    '  <path d="M 28 66 C 14 84 14 112 26 132 C 36 148 50 158 66 162 C 78 164 86 154 80 146 C 68 138 58 128 54 114 C 58 96 62 80 70 68 C 58 60 40 60 28 66 Z" fill="#e88c8c" stroke="#3a332c" stroke-width="4.8"/>',
    '  <path d="M 30 96 C 38 112 50 124 64 132" fill="none" stroke="#fad0d0" stroke-width="4"/>',
    '  <path d="M 40 82 C 52 78 62 80 70 86 L 76 98 C 66 104 54 102 46 94 Z" fill="#f4dec2" stroke="#3a332c" stroke-width="3.8"/>',
    '  <!-- 子: 右に手をあげる子ども -->',
    '  <circle cx="142" cy="50" r="20" fill="#f4dec2" stroke="#3a332c" stroke-width="4.8"/>',
    '  <circle cx="142" cy="26" r="9" fill="#5a4636" stroke="#3a332c" stroke-width="3.6"/>',
    '  <path d="M 134 48 C 138 46 142 46 145 49 M 152 48 C 156 46 160 47 162 50" fill="none" stroke="#3a332c" stroke-width="3"/>',
    '  <path d="M 140 60 C 144 64 150 64 154 60" fill="none" stroke="#3a332c" stroke-width="3"/>',
    '  <path d="M 124 74 C 114 66 106 56 102 46 C 100 38 110 34 116 42 C 122 50 130 58 140 66 Z" fill="#fae39e" stroke="#3a332c" stroke-width="4.4"/>',
    '  <circle cx="106" cy="40" r="8" fill="#f4dec2" stroke="#3a332c" stroke-width="3.8"/>',
    '  <path d="M 158 74 C 168 66 176 56 180 46 C 182 38 172 34 166 42 C 160 50 152 58 142 66 Z" fill="#fae39e" stroke="#3a332c" stroke-width="4.4"/>',
    '  <circle cx="176" cy="40" r="8" fill="#f4dec2" stroke="#3a332c" stroke-width="3.8"/>',
    '  <path d="M 124 78 C 118 102 118 128 126 148 C 136 156 150 156 160 148 C 166 128 166 102 160 78 Z" fill="#fae39e" stroke="#3a332c" stroke-width="4.8"/>',
    '  <path d="M 132 148 C 128 160 126 170 128 180 L 142 180 C 142 168 144 158 146 150 Z" fill="#4d7ea8" stroke="#3a332c" stroke-width="4.2"/>',
    '  <path d="M 150 148 C 152 160 154 170 156 180 L 170 178 C 168 166 164 156 160 146 Z" fill="#4d7ea8" stroke="#3a332c" stroke-width="4.2"/>',
    '  <!-- やさしさのきらめき -->',
    '  <path d="M 94 100 C 100 94 108 94 112 100 C 108 108 100 108 94 100 Z" fill="#f4a6b8" stroke="#3a332c" stroke-width="3"/>',
    '  ' + sparkle(170, 86, 4.2),
    '  ' + sparkle(22, 154, 4.0),
    '</g>'
  ].join('');

  /* =========================================================
     香 — 甲骨文「香」: 上に穀物（禾）の穂、下に甘い器（甘）
     ========================================================= */
  var KAORI_SVG = [
    '<g stroke-linecap="round" stroke-linejoin="round">',
    '  <!-- 禾: 上の穀物の穂 -->',
    '  <path d="M 100 118 C 98 92 98 62 100 34" fill="none" stroke="#3a332c" stroke-width="11"/>',
    '  <path d="M 100 118 C 98 92 98 62 100 34" fill="none" stroke="#8fbf6a" stroke-width="5.6"/>',
    '  <path d="M 98 86 C 80 74 62 62 44 56 C 48 72 66 86 98 96 Z" fill="#68a365" stroke="#3a332c" stroke-width="4.4"/>',
    '  <path d="M 102 86 C 120 74 138 62 156 56 C 152 72 134 86 102 96 Z" fill="#8fbf6a" stroke="#3a332c" stroke-width="4.4"/>',
    '  <path d="M 98 62 C 84 50 72 40 60 34 C 66 48 80 58 98 66 Z" fill="#68a365" stroke="#3a332c" stroke-width="4"/>',
    '  <path d="M 102 62 C 116 50 128 40 140 34 C 134 48 120 58 102 66 Z" fill="#8fbf6a" stroke="#3a332c" stroke-width="4"/>',
    '  <!-- たわわに実る金の穂 -->',
    '  <path d="M 100 36 C 92 26 96 14 108 12 C 118 10 124 18 122 28 C 120 38 108 42 100 36 Z" fill="#f0c766" stroke="#3a332c" stroke-width="4"/>',
    '  <ellipse cx="132" cy="36" rx="9" ry="13" transform="rotate(28 132 36)" fill="#e8b84b" stroke="#3a332c" stroke-width="3.6"/>',
    '  <ellipse cx="70" cy="38" rx="9" ry="13" transform="rotate(-28 70 38)" fill="#f0c766" stroke="#3a332c" stroke-width="3.6"/>',
    '  <circle cx="152" cy="66" r="5" fill="#e8b84b" stroke="#3a332c" stroke-width="2.8"/>',
    '  <circle cx="46" cy="72" r="5" fill="#e8b84b" stroke="#3a332c" stroke-width="2.8"/>',
    '  <!-- 甘: 下の甘い器 -->',
    '  <path d="M 54 140 C 54 130 70 124 100 124 C 130 124 146 130 146 140 C 146 160 128 180 100 180 C 72 180 54 160 54 140 Z" fill="#e36846" stroke="#3a332c" stroke-width="5"/>',
    '  <path d="M 62 138 C 76 132 124 132 138 138" fill="none" stroke="#f8b195" stroke-width="4"/>',
    '  <path d="M 68 142 C 76 160 88 170 100 172 C 112 170 124 160 132 142 Z" fill="#fdfaf3" stroke="#3a332c" stroke-width="3.6"/>',
    '  <circle cx="100" cy="154" r="10" fill="#f0c766" stroke="#3a332c" stroke-width="3.6"/>',
    '  <!-- かぐわしい湯気 -->',
    '  <path d="M 76 114 C 70 106 72 98 78 92" fill="none" stroke="#e88c8c" stroke-width="4"/>',
    '  <path d="M 124 114 C 130 106 128 98 122 92" fill="none" stroke="#e88c8c" stroke-width="4"/>',
    '  ' + sparkle(164, 112, 4.2),
    '  ' + sparkle(32, 152, 4.0),
    '</g>'
  ].join('');

  /* =========================================================
     候 — 部品古文字「候」(亻+侯+丨): 左に棒を持つ見張りの人、右に屋根と矢を射る人
     ========================================================= */
  var UKAGAU_SVG = [
    '<g stroke-linecap="round" stroke-linejoin="round">',
    '  <!-- 亻: 左に長い棒を持つ見張りの人 -->',
    '  <circle cx="42" cy="26" r="12" fill="#f4dec2" stroke="#3a332c" stroke-width="4.6"/>',
    '  <path d="M 31 22 C 32 12 42 8 51 11 C 56 13 57 19 55 24 C 49 18 38 18 33 24 Z" fill="#5a4636" stroke="#3a332c" stroke-width="3.2"/>',
    '  <path d="M 32 40 C 24 58 22 82 26 106 C 32 120 42 124 50 120 C 54 100 52 74 48 50 Z" fill="#4d7ea8" stroke="#3a332c" stroke-width="4.6"/>',
    '  <path d="M 30 122 C 26 138 24 154 26 166 L 38 166 C 38 152 40 138 44 122 Z" fill="#2d5478" stroke="#3a332c" stroke-width="4.2"/>',
    '  <path d="M 46 122 C 46 138 48 152 50 166 L 62 164 C 60 150 58 136 56 122 Z" fill="#2d5478" stroke="#3a332c" stroke-width="4.2"/>',
    '  <path d="M 50 18 C 50 60 50 120 50 186" fill="none" stroke="#3a332c" stroke-width="10"/>',
    '  <path d="M 50 18 C 50 60 50 120 50 186" fill="none" stroke="#9e6d43" stroke-width="5"/>',
    '  <path d="M 50 18 C 44 15 39 14 34 15" fill="none" stroke="#3a332c" stroke-width="5"/>',
    '  <!-- 侯: 右に屋根と矢を構える人 -->',
    '  <path d="M 68 32 C 104 26 152 26 184 34 C 190 36 188 46 180 44 C 150 38 106 38 74 44 Z" fill="#9e6d43" stroke="#3a332c" stroke-width="4.8"/>',
    '  <path d="M 74 42 C 66 70 66 102 74 128 C 76 136 88 134 88 124 C 82 100 84 70 92 46 Z" fill="#9e6d43" stroke="#3a332c" stroke-width="4.6"/>',
    '  <path d="M 176 40 C 180 56 180 72 176 84 C 174 90 166 88 168 80 C 170 70 170 56 168 44 Z" fill="#e36846" stroke="#3a332c" stroke-width="4"/>',
    '  <circle cx="128" cy="58" r="13" fill="#f4dec2" stroke="#3a332c" stroke-width="4.4"/>',
    '  <path d="M 116 54 C 118 42 130 38 140 42 C 145 44 146 50 144 55 C 136 48 124 48 119 55 Z" fill="#5a4636" stroke="#3a332c" stroke-width="3.2"/>',
    '  <path d="M 116 70 C 108 90 106 112 112 132 C 122 140 136 140 146 132 C 150 112 146 88 138 70 Z" fill="#9fc3e0" stroke="#3a332c" stroke-width="4.6"/>',
    '  <path d="M 116 132 C 110 146 106 162 106 176 L 120 176 C 122 162 126 148 132 136 Z" fill="#4d7ea8" stroke="#3a332c" stroke-width="4.2"/>',
    '  <path d="M 138 134 C 146 146 154 160 160 174 L 172 168 C 166 154 156 140 146 130 Z" fill="#4d7ea8" stroke="#3a332c" stroke-width="4.2"/>',
    '  <!-- 弓と矢 -->',
    '  <path d="M 160 52 C 176 68 178 96 162 118" fill="none" stroke="#3a332c" stroke-width="10"/>',
    '  <path d="M 160 52 C 176 68 178 96 162 118" fill="none" stroke="#d4ab82" stroke-width="5"/>',
    '  <path d="M 160 52 C 148 76 148 96 162 118" fill="none" stroke="#3a332c" stroke-width="2.6"/>',
    '  <path d="M 108 86 C 132 84 152 84 170 84" fill="none" stroke="#3a332c" stroke-width="7"/>',
    '  <path d="M 108 86 C 132 84 152 84 170 84" fill="none" stroke="#e8b84b" stroke-width="3.4"/>',
    '  <path d="M 170 84 L 160 76 L 160 92 Z" fill="#cbd4db" stroke="#3a332c" stroke-width="3.4"/>',
    '  ' + sparkle(98, 150, 4.2),
    '  ' + sparkle(86, 24, 4.0),
    '</g>'
  ].join('');

  /* =========================================================
     康 — 金文・小篆「康」(广+隶): 屋根の下で手と杵で米をつく
     ========================================================= */
  var YASURAKA_SVG = [
    '<g stroke-linecap="round" stroke-linejoin="round">',
    '  <!-- 广: 大きくかぶさる屋根 -->',
    '  <path d="M 100 14 C 84 30 66 46 46 56 C 38 62 44 72 56 68 C 72 62 88 56 100 54 C 112 56 128 62 144 68 C 156 72 162 62 154 56 C 134 46 116 30 100 14 Z" fill="#9e6d43" stroke="#3a332c" stroke-width="5"/>',
    '  <path d="M 74 40 C 84 34 92 30 100 26 C 108 30 116 34 126 40" fill="none" stroke="#d4ab82" stroke-width="3.6"/>',
    '  <path d="M 54 66 C 48 100 46 138 48 176 C 50 184 62 184 64 176 C 62 138 64 100 70 70 Z" fill="#9e6d43" stroke="#3a332c" stroke-width="4.8"/>',
    '  <!-- 隶: 屋根の下で米をつく手と杵 -->',
    '  <rect x="112" y="82" width="16" height="62" rx="7" fill="#c9915a" stroke="#3a332c" stroke-width="4.4"/>',
    '  <path d="M 90 76 C 78 74 70 82 72 94 C 74 106 88 108 104 104 L 104 74 Z" fill="#f4dec2" stroke="#3a332c" stroke-width="4.4"/>',
    '  <path d="M 134 76 C 148 74 160 82 158 94 C 156 106 142 108 134 104 Z" fill="#f4dec2" stroke="#3a332c" stroke-width="4.4"/>',
    '  <path d="M 78 86 C 86 84 94 84 102 86 M 136 86 C 144 84 152 84 158 86" fill="none" stroke="#3a332c" stroke-width="2.8"/>',
    '  <!-- 臼と米 -->',
    '  <path d="M 64 144 C 64 136 78 132 100 132 C 122 132 138 136 138 144 C 138 162 124 180 100 180 C 76 180 64 162 64 144 Z" fill="#c9915a" stroke="#3a332c" stroke-width="4.8"/>',
    '  <path d="M 74 142 C 86 138 116 138 128 142" fill="none" stroke="#e7c98f" stroke-width="3.6"/>',
    '  <circle cx="86" cy="136" r="6" fill="#fae39e" stroke="#3a332c" stroke-width="3"/>',
    '  <circle cx="112" cy="134" r="6" fill="#fae39e" stroke="#3a332c" stroke-width="3"/>',
    '  <circle cx="100" cy="124" r="5" fill="#fae39e" stroke="#3a332c" stroke-width="2.8"/>',
    '  <path d="M 152 150 C 160 148 168 152 172 160" fill="none" stroke="#e8b84b" stroke-width="4"/>',
    '  ' + sparkle(176, 100, 4.2),
    '  ' + sparkle(52, 160, 4.0),
    '</g>'
  ].join('');

  /* =========================================================
     差 — 金文・小篆「差」(羊+左): 上に羊の顔、下に手（左）と工
     ========================================================= */
  var CHIGAI_SVG = [
    '<g stroke-linecap="round" stroke-linejoin="round">',
    '  <!-- 羊: 上の羊（つのと顔） -->',
    '  <path d="M 72 40 C 54 30 34 38 30 56 C 26 74 42 86 58 78 C 64 74 62 64 54 64 C 48 66 48 72 54 74" fill="none" stroke="#3a332c" stroke-width="13"/>',
    '  <path d="M 72 40 C 54 30 34 38 30 56 C 26 74 42 86 58 78 C 64 74 62 64 54 64 C 48 66 48 72 54 74" fill="none" stroke="#d4ab82" stroke-width="7"/>',
    '  <path d="M 128 40 C 146 30 166 38 170 56 C 174 74 158 86 142 78 C 136 74 138 64 146 64 C 152 66 152 72 146 74" fill="none" stroke="#3a332c" stroke-width="13"/>',
    '  <path d="M 128 40 C 146 30 166 38 170 56 C 174 74 158 86 142 78 C 136 74 138 64 146 64 C 152 66 152 72 146 74" fill="none" stroke="#d4ab82" stroke-width="7"/>',
    '  <path d="M 100 26 C 116 26 128 40 128 58 C 128 76 116 90 100 90 C 84 90 72 76 72 58 C 72 40 84 26 100 26 Z" fill="#fdfaf3" stroke="#3a332c" stroke-width="5"/>',
    '  <path d="M 100 26 L 100 52" fill="none" stroke="#d4ab82" stroke-width="4.6"/>',
    '  <path d="M 82 50 C 88 46 94 46 98 48 M 118 50 C 112 46 106 46 102 48" fill="none" stroke="#d4ab82" stroke-width="4"/>',
    '  <circle cx="86" cy="60" r="4.4" fill="#3a332c"/>',
    '  <circle cx="114" cy="60" r="4.4" fill="#3a332c"/>',
    '  <path d="M 100 68 L 100 76 M 92 78 C 96 82 104 82 108 78" fill="none" stroke="#3a332c" stroke-width="3.8"/>',
    '  <!-- 左: 下の手と工 -->',
    '  <path d="M 40 178 C 36 152 40 126 52 110 C 60 100 72 104 72 116 C 72 134 66 158 70 178 Z" fill="#9fc3e0" stroke="#3a332c" stroke-width="4.6"/>',
    '  <circle cx="72" cy="128" r="17" fill="#f4dec2" stroke="#3a332c" stroke-width="4.6"/>',
    '  <path d="M 74 114 C 86 110 96 114 102 122 M 82 128 C 92 128 98 132 102 138 M 78 144 C 88 144 94 148 98 154" fill="none" stroke="#3a332c" stroke-width="3.4"/>',
    '  <rect x="88" y="116" width="76" height="14" rx="7" fill="#d4ab82" stroke="#3a332c" stroke-width="4.6"/>',
    '  <rect x="118" y="126" width="20" height="44" rx="8" fill="#9e6d43" stroke="#3a332c" stroke-width="4.6"/>',
    '  <rect x="82" y="164" width="88" height="14" rx="7" fill="#d4ab82" stroke="#3a332c" stroke-width="4.6"/>',
    '  <path d="M 100 170 L 152 170" fill="none" stroke="#e7c98f" stroke-width="3"/>',
    '  ' + sparkle(170, 90, 4.2),
    '  ' + sparkle(30, 120, 4.0),
    '</g>'
  ].join('');

  /* =========================================================
     菜 — 小篆「菜」(艹+采): 上に草、中に手で実を摘む、下に木
     ========================================================= */
  var SAI_SVG = [
    '<g stroke-linecap="round" stroke-linejoin="round">',
    '  <!-- 艹: 上の草かんむり -->',
    '  <path d="M 66 62 C 66 48 64 36 60 26" fill="none" stroke="#3f7340" stroke-width="5.4"/>',
    '  <path d="M 60 28 C 46 20 34 18 26 22 C 32 34 46 42 60 42 Z" fill="#68a365" stroke="#3a332c" stroke-width="4.2"/>',
    '  <path d="M 60 40 C 70 32 82 28 92 30 C 88 42 76 50 62 52 Z" fill="#8fbf6a" stroke="#3a332c" stroke-width="4.2"/>',
    '  <path d="M 134 62 C 134 48 136 36 140 26" fill="none" stroke="#3f7340" stroke-width="5.4"/>',
    '  <path d="M 140 28 C 154 20 166 18 174 22 C 168 34 154 42 140 42 Z" fill="#68a365" stroke="#3a332c" stroke-width="4.2"/>',
    '  <path d="M 140 40 C 130 32 118 28 108 30 C 112 42 124 50 138 52 Z" fill="#8fbf6a" stroke="#3a332c" stroke-width="4.2"/>',
    '  <!-- 采: 木の実を手で摘み取る -->',
    '  <path d="M 104 120 C 94 110 84 104 72 102" fill="none" stroke="#3a332c" stroke-width="8"/>',
    '  <path d="M 104 120 C 94 110 84 104 72 102" fill="none" stroke="#b58524" stroke-width="4"/>',
    '  <path d="M 84 104 C 76 98 66 96 58 98 C 62 106 72 110 84 108 Z" fill="#68a365" stroke="#3a332c" stroke-width="3.4"/>',
    '  <circle cx="98" cy="90" r="9" fill="#e36846" stroke="#3a332c" stroke-width="3.6"/>',
    '  <circle cx="84" cy="104" r="7" fill="#e36846" stroke="#3a332c" stroke-width="3.2"/>',
    '  <path d="M 156 64 C 138 58 122 66 110 80 C 100 92 100 108 110 116 C 122 124 138 116 144 102 C 150 90 154 78 156 64 Z" fill="#f4dec2" stroke="#3a332c" stroke-width="4.4"/>',
    '  <path d="M 114 86 C 126 80 138 82 148 86 M 108 100 C 120 102 132 102 142 98" fill="none" stroke="#3a332c" stroke-width="3"/>',
    '  <!-- 木: 下の木 -->',
    '  <rect x="92" y="116" width="18" height="58" rx="8" fill="#9e6d43" stroke="#3a332c" stroke-width="4.6"/>',
    '  <path d="M 96 128 C 82 120 70 114 58 110 C 60 122 74 132 96 138 Z" fill="#68a365" stroke="#3a332c" stroke-width="4.2"/>',
    '  <path d="M 106 128 C 120 120 132 114 144 110 C 142 122 128 132 106 138 Z" fill="#8fbf6a" stroke="#3a332c" stroke-width="4.2"/>',
    '  <path d="M 96 172 C 86 178 76 182 66 184 M 106 172 C 116 178 126 182 136 184" fill="none" stroke="#3a332c" stroke-width="11"/>',
    '  <path d="M 96 172 C 86 178 76 182 66 184 M 106 172 C 116 178 126 182 136 184" fill="none" stroke="#d4ab82" stroke-width="5.6"/>',
    '  ' + sparkle(176, 150, 4.2),
    '  ' + sparkle(34, 146, 4.0),
    '</g>'
  ].join('');

  /* =========================================================
     最 — 甲骨文「最」(冃+取): 上に日の笠、下に耳と手
     ========================================================= */
  var MOTTOMO_SVG = [
    '<g stroke-linecap="round" stroke-linejoin="round">',
    '  <!-- 冃: 上のかぶりもの（日の笠） -->',
    '  <path d="M 44 92 L 44 46 C 44 24 70 12 100 12 C 130 12 156 24 156 46 L 156 92" fill="none" stroke="#3a332c" stroke-width="17"/>',
    '  <path d="M 44 92 L 44 46 C 44 24 70 12 100 12 C 130 12 156 24 156 46 L 156 92" fill="none" stroke="#e36846" stroke-width="9.6"/>',
    '  <path d="M 56 48 C 74 42 126 42 144 48" fill="none" stroke="#3a332c" stroke-width="13"/>',
    '  <path d="M 56 48 C 74 42 126 42 144 48" fill="none" stroke="#f8b195" stroke-width="7"/>',
    '  <path d="M 56 70 C 74 64 126 64 144 70" fill="none" stroke="#3a332c" stroke-width="13"/>',
    '  <path d="M 56 70 C 74 64 126 64 144 70" fill="none" stroke="#f8b195" stroke-width="7"/>',
    '  <!-- 取: 耳と手 -->',
    '  <path d="M 66 104 C 50 104 40 120 42 140 C 44 160 56 176 74 176 C 86 176 92 166 88 156 C 74 160 60 150 58 136 C 56 124 62 116 74 116 Z" fill="#f4dec2" stroke="#3a332c" stroke-width="5"/>',
    '  <path d="M 66 124 C 60 130 60 144 68 152 C 74 158 82 156 82 148 C 78 146 74 142 73 136 C 72 130 74 126 78 124 Z" fill="#e88c8c" stroke="#3a332c" stroke-width="3.6"/>',
    '  <path d="M 178 178 C 164 162 150 150 134 140 C 122 132 112 136 112 148 C 112 160 124 170 140 178 Z" fill="#9fc3e0" stroke="#3a332c" stroke-width="4.8"/>',
    '  <path d="M 112 134 C 98 128 84 130 78 138 C 74 144 80 150 88 148 C 98 146 108 146 118 148 Z" fill="#f4dec2" stroke="#3a332c" stroke-width="4.2"/>',
    '  <path d="M 86 142 C 96 144 106 144 114 142" fill="none" stroke="#3a332c" stroke-width="2.8"/>',
    '  <path d="M 120 122 C 116 116 108 114 102 116" fill="none" stroke="#3a332c" stroke-width="3.6"/>',
    '  <!-- 集めるきらめき -->',
    '  ' + sparkle(168, 110, 4.2),
    '  ' + sparkle(34, 160, 4.0),
    '</g>'
  ].join('');

  /* =========================================================
     昨 — 小篆「昨」(日+乍): 左に太陽、右に削った木と三日月
     ========================================================= */
  var SAKU_SVG = [
    '<g stroke-linecap="round" stroke-linejoin="round">',
    '  <!-- 日: 左の太陽 -->',
    '  <rect x="22" y="40" width="56" height="124" rx="28" fill="#fae39e" stroke="#3a332c" stroke-width="5"/>',
    '  <path d="M 28 102 C 44 98 60 98 72 102" fill="none" stroke="#e8b84b" stroke-width="6"/>',
    '  <path d="M 36 62 C 42 56 50 54 58 56" fill="none" stroke="#fff6e8" stroke-width="4"/>',
    '  <circle cx="40" cy="120" r="5" fill="#f8b195"/>',
    '  <circle cx="58" cy="146" r="5" fill="#f8b195"/>',
    '  <!-- 乍: 右に削った木と三日月 -->',
    '  <rect x="142" y="20" width="18" height="156" rx="8" fill="#9e6d43" stroke="#3a332c" stroke-width="4.8"/>',
    '  <path d="M 104 52 C 122 46 142 44 160 46" fill="none" stroke="#3a332c" stroke-width="14"/>',
    '  <path d="M 104 52 C 122 46 142 44 160 46" fill="none" stroke="#d4ab82" stroke-width="7.6"/>',
    '  <path d="M 96 96 C 118 88 142 86 162 88" fill="none" stroke="#3a332c" stroke-width="14"/>',
    '  <path d="M 96 96 C 118 88 142 86 162 88" fill="none" stroke="#d4ab82" stroke-width="7.6"/>',
    '  <path d="M 98 140 C 116 134 138 132 156 134" fill="none" stroke="#3a332c" stroke-width="11"/>',
    '  <path d="M 98 140 C 116 134 138 132 156 134" fill="none" stroke="#c9915a" stroke-width="5.6"/>',
    '  <path d="M 138 174 C 150 170 162 170 174 174" fill="none" stroke="#9e6d43" stroke-width="8"/>',
    '  <path d="M 170 18 C 180 22 186 32 184 44 C 176 38 168 36 162 40 C 168 32 170 24 168 16 Z" fill="#fae39e" stroke="#3a332c" stroke-width="4"/>',
    '  ' + sparkle(90, 170, 4.2),
    '  ' + sparkle(86, 30, 4.0),
    '</g>'
  ].join('');

  /* =========================================================
     札 — 小篆「札」(木+乚): 左に木、右に木の板を削る小刀と削りくず
     ========================================================= */
  var FUDA_SVG = [
    '<g stroke-linecap="round" stroke-linejoin="round">',
    '  <!-- 木: 左の木 -->',
    '  <path d="M 50 30 C 50 84 50 134 50 174" fill="none" stroke="#3a332c" stroke-width="13"/>',
    '  <path d="M 50 30 C 50 84 50 134 50 174" fill="none" stroke="#9e6d43" stroke-width="7"/>',
    '  <path d="M 48 82 C 36 70 26 58 18 46" fill="none" stroke="#3a332c" stroke-width="11"/>',
    '  <path d="M 48 82 C 36 70 26 58 18 46" fill="none" stroke="#9e6d43" stroke-width="5.4"/>',
    '  <path d="M 52 74 C 66 60 78 48 88 38" fill="none" stroke="#3a332c" stroke-width="11"/>',
    '  <path d="M 52 74 C 66 60 78 48 88 38" fill="none" stroke="#9e6d43" stroke-width="5.4"/>',
    '  <path d="M 48 170 C 36 174 26 180 18 184 M 52 170 C 64 174 74 180 82 182" fill="none" stroke="#3a332c" stroke-width="11"/>',
    '  <path d="M 48 170 C 36 174 26 180 18 184 M 52 170 C 64 174 74 180 82 182" fill="none" stroke="#9e6d43" stroke-width="5.4"/>',
    '  <path d="M 20 42 C 26 30 40 26 52 30 C 62 34 70 24 82 26 C 92 28 94 40 86 48 C 74 44 62 48 52 52 C 40 56 26 56 20 42 Z" fill="#68a365" stroke="#3a332c" stroke-width="4.4"/>',
    '  <!-- 乚: 木の板を削り取る小刀と削りくず -->',
    '  <path d="M 162 22 C 170 18 178 24 177 32 C 176 40 168 43 162 39 L 144 55 L 136 49 Z" fill="#9e6d43" stroke="#3a332c" stroke-width="4"/>',
    '  <path d="M 140 50 L 152 62 L 118 88 C 108 94 98 88 102 80 C 104 74 110 70 118 66 Z" fill="#cbd4db" stroke="#3a332c" stroke-width="4.6"/>',
    '  <path d="M 112 78 L 146 56" fill="none" stroke="#ffffff" stroke-width="3.2"/>',
    '  <path d="M 104 92 C 122 104 138 124 146 144 C 152 162 140 180 120 178 C 108 176 102 164 108 154 C 112 148 122 148 128 154 C 122 156 116 160 116 166 C 118 172 128 172 136 166 C 142 154 134 134 118 118 C 110 110 102 102 98 96 Z" fill="#e7c98f" stroke="#3a332c" stroke-width="4.6"/>',
    '  <path d="M 122 140 C 130 148 134 156 136 164" fill="none" stroke="#b58b5f" stroke-width="3.2"/>',
    '  ' + sparkle(172, 98, 4.2),
    '  ' + sparkle(94, 128, 4.0),
    '</g>'
  ].join('');

  window.APP17_V2_ITEMS.push(
    /* 郡（形声: 阝＋君・部品合成） */
    {
      char: '郡',
      mode: 'phono',
      components: [
        { glyph: '阝', label: 'こざとへん（阝）' },
        { glyph: '君', label: 'グン（音）' }
      ],
      illustrationParts: [
        { part: '君', box: { x: 6, y: 16, w: 120, h: 168 }, preserveAspectRatio: 'none' },
        { part: '阝', box: { x: 130, y: 10, w: 60, h: 180 }, preserveAspectRatio: 'none' }
      ]
    },
    /* 群（形声: 羊＋君・部品合成） */
    {
      char: '群',
      mode: 'phono',
      components: [
        { glyph: '羊', label: 'ひつじ（羊）' },
        { glyph: '君', label: 'グン（音）' }
      ],
      illustrationParts: [
        { part: '君', box: { x: 6, y: 14, w: 122, h: 170 }, preserveAspectRatio: 'none' },
        { part: '羊', box: { x: 130, y: 14, w: 64, h: 170 }, preserveAspectRatio: 'none' }
      ]
    },
    /* 径（形声: 彳＋圣） */
    {
      char: '径',
      mode: 'phono',
      components: [
        { glyph: '彳', label: 'ぎょうにんべん（彳）' },
        { glyph: '圣', label: 'ケイ（音）' }
      ],
      illustrationSvg: MICHI_SVG
    },
    /* 景（形声: 日＋京） */
    {
      char: '景',
      mode: 'phono',
      components: [
        { glyph: '日', label: 'たいよう（日）' },
        { glyph: '京', label: 'ケイ（音）' }
      ],
      illustrationSvg: KESHIKI_SVG
    },
    /* 芸（形声: 艹＋云） */
    {
      char: '芸',
      mode: 'phono',
      components: [
        { glyph: '艹', label: 'くさかんむり（艹）' },
        { glyph: '云', label: 'ゲイ（音）' }
      ],
      illustrationSvg: KUSA_SVG
    },
    /* 欠（象形） */
    {
      char: '欠',
      mode: 'pictograph',
      illustrationSvg: '<g data-origin-fit="1" transform="translate(20.455 11.9936) scale(0.78 0.9197)">' + AKUBI_SVG + '</g>'},
    /* 結（形声: 糸＋吉） */
    {
      char: '結',
      mode: 'phono',
      components: [
        { glyph: '糸', label: 'いとへん（糸）' },
        { glyph: '吉', label: 'ケツ（音）' }
      ],
      illustrationSvg: MUSUBI_SVG
    },
    /* 建（会意: 廴＋聿） */
    {
      char: '建',
      mode: 'ideograph',
      components: [
        { glyph: '廴', label: 'のびる道（廴）' },
        { glyph: '聿', label: '筆を持つ手（聿）' }
      ],
      illustrationSvg: '<g data-origin-fit="1" transform="translate(11.5511 2.0075) scale(0.8712 1.028)">' + TATERU_SVG + '</g>'},
    /* 健（形声: 亻＋建） */
    {
      char: '健',
      mode: 'phono',
      components: [
        { glyph: '亻', label: 'にんべん（亻）' },
        { glyph: '建', label: 'ケン（音）' }
      ],
      illustrationSvg: '<g data-origin-fit="1" transform="translate(21.9819 16.1203) scale(0.7873 0.929)">' + SUKOYAKA_SVG + '</g>'},
    /* 験（形声: 馬＋僉） */
    {
      char: '験',
      mode: 'phono',
      components: [
        { glyph: '馬', label: 'うまへん（馬）' },
        { glyph: '僉', label: 'ケン（音）' }
      ],
      illustrationSvg: KENSHOU_SVG
    },
    /* 固（形声: 囗＋古） */
    {
      char: '固',
      mode: 'phono',
      components: [
        { glyph: '囗', label: 'くにがまえ（囗）' },
        { glyph: '古', label: 'コ（音）' }
      ],
      illustrationSvg: KATAMERU_SVG
    },
    /* 功（形声: 力＋工） */
    {
      char: '功',
      mode: 'phono',
      components: [
        { glyph: '力', label: 'ちから（力）' },
        { glyph: '工', label: 'コウ（音）' }
      ],
      illustrationSvg: ISAO_SVG
    },
    /* 好（会意: 女＋子） */
    {
      char: '好',
      mode: 'ideograph',
      components: [
        { glyph: '女', label: 'おんな（女）' },
        { glyph: '子', label: 'こども（子）' }
      ],
      illustrationSvg: KONOMU_SVG
    },
    /* 香（会意: 禾＋甘） */
    {
      char: '香',
      mode: 'ideograph',
      components: [
        { glyph: '禾', label: '穀物（禾）' },
        { glyph: '甘', label: 'あまい味（甘）' }
      ],
      illustrationSvg: '<g data-origin-fit="1" transform="translate(23.482 13.8069) scale(0.78 0.8989)">' + KAORI_SVG + '</g>'},
    /* 候（形声: 亻＋侯） */
    {
      char: '候',
      mode: 'phono',
      components: [
        { glyph: '亻', label: 'にんべん（亻）' },
        { glyph: '侯', label: 'コウ（音）' }
      ],
      illustrationSvg: UKAGAU_SVG
    },
    /* 康（形声: 广＋隶） */
    {
      char: '康',
      mode: 'phono',
      components: [
        { glyph: '广', label: 'まだれ（广）' },
        { glyph: '隶', label: 'コウ（音）' }
      ],
      illustrationSvg: '<g data-origin-fit="1" transform="translate(6.576 2.685) scale(0.8441 0.9961)">' + YASURAKA_SVG + '</g>'},
    /* 佐（形声: 亻＋左・部品合成） */
    {
      char: '佐',
      mode: 'phono',
      components: [
        { glyph: '亻', label: 'にんべん（亻）' },
        { glyph: '左', label: 'サ（音）' }
      ],
      illustrationParts: [
        { part: '亻', box: { x: 6, y: 16, w: 48, h: 168 }, preserveAspectRatio: 'none' },
        { part: '左', box: { x: 58, y: 10, w: 132, h: 180 }, preserveAspectRatio: 'none' }
      ]
    },
    /* 差（形声: 羊＋左） */
    {
      char: '差',
      mode: 'phono',
      components: [
        { glyph: '羊', label: 'ひつじ（羊）' },
        { glyph: '左', label: 'サ（音）' }
      ],
      illustrationSvg: '<g data-origin-fit="1" transform="translate(15.6065 -1.4514) scale(0.8429 0.9947)">' + CHIGAI_SVG + '</g>'},
    /* 菜（形声: 艹＋采） */
    {
      char: '菜',
      mode: 'phono',
      components: [
        { glyph: '艹', label: 'くさかんむり（艹）' },
        { glyph: '采', label: 'サイ（音）' }
      ],
      illustrationSvg: '<g data-origin-fit="1" transform="translate(16.1274 2.0912) scale(0.8135 0.9599)">' + SAI_SVG + '</g>'},
    /* 最（会意: 日＋取） */
    {
      char: '最',
      mode: 'ideograph',
      components: [
        { glyph: '日', label: '日（ひ）' },
        { glyph: '取', label: '取る（取）' }
      ],
      illustrationSvg: MOTTOMO_SVG
    },
    /* 埼（形声: 土＋奇・部品合成） */
    {
      char: '埼',
      mode: 'phono',
      components: [
        { glyph: '土', label: 'つちへん（土）' },
        { glyph: '奇', label: 'キ（音）' }
      ],
      illustrationParts: [
        { part: '土', box: { x: 6, y: 16, w: 66, h: 168 }, preserveAspectRatio: 'none' },
        { part: '大', box: { x: 76, y: 4, w: 114, h: 82 }, preserveAspectRatio: 'none' },
        { part: '可', box: { x: 72, y: 90, w: 118, h: 102 }, preserveAspectRatio: 'none' }
      ]
    },
    /* 材（形声: 木＋才・部品合成） */
    {
      char: '材',
      mode: 'phono',
      components: [
        { glyph: '木', label: 'きへん（木）' },
        { glyph: '才', label: 'ザイ（音）' }
      ],
      illustrationParts: [
        { part: '木', box: { x: 6, y: 16, w: 72, h: 168 }, preserveAspectRatio: 'none' },
        { part: '才', box: { x: 82, y: 10, w: 108, h: 180 }, preserveAspectRatio: 'none' }
      ]
    },
    /* 崎（形声: 山＋奇・部品合成） */
    {
      char: '崎',
      mode: 'phono',
      components: [
        { glyph: '山', label: 'やまへん（山）' },
        { glyph: '奇', label: 'キ（音）' }
      ],
      illustrationParts: [
        { part: '山', box: { x: 6, y: 16, w: 60, h: 168 }, preserveAspectRatio: 'none' },
        { part: '大', box: { x: 70, y: 4, w: 120, h: 82 }, preserveAspectRatio: 'none' },
        { part: '可', box: { x: 66, y: 90, w: 124, h: 102 }, preserveAspectRatio: 'none' }
      ]
    },
    /* 昨（形声: 日＋乍） */
    {
      char: '昨',
      mode: 'phono',
      components: [
        { glyph: '日', label: 'ひへん（日）' },
        { glyph: '乍', label: 'サク（音）' }
      ],
      illustrationSvg: SAKU_SVG
    },
    /* 札（会意: 木＋乚） */
    {
      char: '札',
      mode: 'ideograph',
      components: [
        { glyph: '木', label: 'き（木）' },
        { glyph: '乚', label: '削り取る形（乚）' }
      ],
      illustrationSvg: FUDA_SVG
    }
  );

})();
