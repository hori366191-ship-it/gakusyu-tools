/* app17 v2 小3 まなび・ことば・きまり（バッチ 3-5: 25字）
 * 形声: 究・級・球・研・詩・次・式・第・題・談・調・等・倍・秒・問・練
 * 会意: 号・写・習・章・度・筆
 * 象形: 曲・申・丁
 *   （第＝竹+弟、等＝竹+寺、秒＝禾+少、筆＝竹+聿 は共通パーツ合成。
 *     式・談・調・倍 は古代 composite の box 位置に合わせた専用1枚絵、他も専用1枚絵）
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
     究 — 小篆「究」: 洞穴（穴）の奥へ、九の形に曲がる道がつづく
     ========================================================= */
  var KYU_SVG = [
    '<g stroke-linecap="round" stroke-linejoin="round">',
    '  <!-- 洞口の岩（穴） -->',
    '  <path d="M 24 180 L 24 98 C 24 46 56 18 100 18 C 144 18 176 46 176 98 L 176 180 L 146 180 L 146 106 C 146 76 126 58 100 58 C 74 58 54 76 54 106 L 54 180 Z" fill="#8e9aa3" stroke="#3a332c" stroke-width="5"/>',
    '  <path d="M 38 110 C 42 72 64 46 92 36 M 162 112 C 160 80 146 54 124 40" fill="none" stroke="#cbd4db" stroke-width="3.8"/>',
    '  <!-- 洞の奥（くらい入口） -->',
    '  <path d="M 54 180 L 54 106 C 54 76 74 58 100 58 C 126 58 146 76 146 106 L 146 180 Z" fill="#5d6870" stroke="#3a332c" stroke-width="4.6"/>',
    '  <!-- 奥へつづく九の道 -->',
    '  <path d="M 102 70 C 126 88 104 110 90 126 C 76 142 84 162 106 168 C 120 172 132 166 136 156" fill="none" stroke="#3a332c" stroke-width="15"/>',
    '  <path d="M 102 70 C 126 88 104 110 90 126 C 76 142 84 162 106 168 C 120 172 132 166 136 156" fill="none" stroke="#fae39e" stroke-width="8"/>',
    '  <!-- 奥のかがり火 -->',
    '  <circle cx="134" cy="154" r="12" fill="#e8b84b" stroke="#3a332c" stroke-width="4.2"/>',
    '  <circle cx="134" cy="154" r="5.5" fill="#fff6e8" stroke="#3a332c" stroke-width="2.6"/>',
    '  <!-- しょうにゅう石 -->',
    '  <path d="M 68 58 L 74 84 L 80 60 Z" fill="#cbd4db" stroke="#3a332c" stroke-width="3.2"/>',
    '  <path d="M 120 58 L 126 80 L 132 58 Z" fill="#cbd4db" stroke="#3a332c" stroke-width="3.2"/>',
    '  <!-- 小さな岩 -->',
    '  <path d="M 168 172 C 166 162 176 156 184 162 C 190 166 188 176 180 178 Z" fill="#8e9aa3" stroke="#3a332c" stroke-width="4"/>',
    '  ' + sparkle(38, 56, 4.4),
    '  ' + sparkle(170, 72, 4.2),
    '</g>'
  ].join('');

  /* =========================================================
     級 — 小篆「級」: 左の糸（より糸のたま）と、右の及（のばす手）
     ========================================================= */
  var KYUU_SVG = [
    '<g stroke-linecap="round" stroke-linejoin="round">',
    '  <!-- 左の糸（糸へん） -->',
    '  <path d="M 44 22 C 56 22 62 32 56 42 C 50 50 36 50 32 40 C 28 32 34 22 44 22 Z" fill="#f4a6b8" stroke="#3a332c" stroke-width="4.4"/>',
    '  <ellipse cx="44" cy="76" rx="26" ry="27" fill="#f4a6b8" stroke="#3a332c" stroke-width="4.8"/>',
    '  <ellipse cx="44" cy="122" rx="22" ry="21" fill="#f4a6b8" stroke="#3a332c" stroke-width="4.8"/>',
    '  <path d="M 22 72 C 36 64 52 64 66 72 M 20 84 C 36 92 52 92 66 84 M 26 116 C 38 108 52 108 62 116 M 26 128 C 38 136 52 136 62 128" fill="none" stroke="#c45c5c" stroke-width="3.2"/>',
    '  <path d="M 36 52 C 34 60 34 66 38 72 M 52 54 C 54 60 54 66 50 72" fill="none" stroke="#fff6e8" stroke-width="3"/>',
    '  <path d="M 28 140 C 22 154 22 166 26 176 M 44 144 C 42 156 42 166 44 176 M 60 140 C 66 154 66 166 62 176" fill="none" stroke="#3a332c" stroke-width="7"/>',
    '  <path d="M 28 140 C 22 154 22 166 26 176 M 44 144 C 42 156 42 166 44 176 M 60 140 C 66 154 66 166 62 176" fill="none" stroke="#f4a6b8" stroke-width="3.4"/>',
    '  <!-- 右の及（手をのばして糸をつかむ） -->',
    '  <path d="M 136 104 C 158 116 172 142 164 170 C 160 180 146 178 144 168" fill="none" stroke="#3a332c" stroke-width="12"/>',
    '  <path d="M 136 104 C 158 116 172 142 164 170 C 160 180 146 178 144 168" fill="none" stroke="#9fc3e0" stroke-width="6.4"/>',
    '  <path d="M 186 30 C 168 36 150 50 138 68 C 132 78 136 90 148 90 C 160 90 174 78 186 62 Z" fill="#5fa8cc" stroke="#3a332c" stroke-width="5"/>',
    '  <path d="M 152 62 C 158 70 160 80 156 88" fill="none" stroke="#bce2f2" stroke-width="3.4"/>',
    '  <path d="M 110 80 L 90 82 M 106 87 L 86 92 M 108 95 L 88 102 M 120 76 C 114 68 106 64 98 66" fill="none" stroke="#3a332c" stroke-width="11"/>',
    '  <path d="M 110 80 L 90 82 M 106 87 L 86 92 M 108 95 L 88 102 M 120 76 C 114 68 106 64 98 66" fill="none" stroke="#f8b195" stroke-width="5.6"/>',
    '  <ellipse cx="124" cy="88" rx="16" ry="14" fill="#f8b195" stroke="#3a332c" stroke-width="4.6"/>',
    '  <path d="M 118 82 C 124 86 130 86 134 84" fill="none" stroke="#c45c5c" stroke-width="2.6"/>',
    '  <path d="M 58 108 C 72 102 82 96 88 92" fill="none" stroke="#c45c5c" stroke-width="3.6"/>',
    '  ' + sparkle(30, 126, 4.2),
    '  ' + sparkle(176, 58, 4.2),
    '</g>'
  ].join('');

  /* =========================================================
     球 — 小篆「球」: 左の王（玉の首飾り）と、右の求（玉をさがす法杖と玉）
     ========================================================= */
  var KYU_BALL_SVG = [
    '<g stroke-linecap="round" stroke-linejoin="round">',
    '  <!-- 左の王（玉の首かざり） -->',
    '  <path d="M 52 40 L 52 170" fill="none" stroke="#3a332c" stroke-width="9"/>',
    '  <path d="M 52 40 L 52 170" fill="none" stroke="#9e6d43" stroke-width="4.4"/>',
    '  <rect x="22" y="48" width="60" height="19" rx="9.5" fill="#68a365" stroke="#3a332c" stroke-width="4.6"/>',
    '  <rect x="28" y="92" width="48" height="19" rx="9.5" fill="#68a365" stroke="#3a332c" stroke-width="4.6"/>',
    '  <rect x="18" y="142" width="68" height="19" rx="9.5" fill="#68a365" stroke="#3a332c" stroke-width="4.6"/>',
    '  <path d="M 30 55 C 40 52 54 52 72 55 M 36 99 C 44 96 56 96 68 99 M 26 149 C 40 146 56 146 78 149" fill="none" stroke="#b5dcb0" stroke-width="3.2"/>',
    '  <path d="M 40 162 C 34 172 34 180 42 184 M 56 162 C 62 172 62 180 54 184" fill="none" stroke="#e88c8c" stroke-width="4.4"/>',
    '  <!-- 右の求（曲がる法杖） -->',
    '  <path d="M 152 16 C 156 46 150 72 136 90" fill="none" stroke="#3a332c" stroke-width="13"/>',
    '  <path d="M 152 16 C 156 46 150 72 136 90" fill="none" stroke="#d4ab82" stroke-width="7"/>',
    '  <path d="M 104 92 C 128 86 154 86 184 90" fill="none" stroke="#3a332c" stroke-width="13"/>',
    '  <path d="M 104 92 C 128 86 154 86 184 90" fill="none" stroke="#d4ab82" stroke-width="7"/>',
    '  <path d="M 180 84 C 190 114 186 148 166 172 C 158 182 144 178 146 166" fill="none" stroke="#3a332c" stroke-width="12"/>',
    '  <path d="M 180 84 C 190 114 186 148 166 172 C 158 182 144 178 146 166" fill="none" stroke="#d4ab82" stroke-width="6"/>',
    '  <!-- 探しあてた玉（球） -->',
    '  <circle cx="124" cy="134" r="33" fill="#5fa8cc" stroke="#3a332c" stroke-width="5"/>',
    '  <path d="M 100 122 C 108 108 122 102 136 106" fill="none" stroke="#fff6e8" stroke-width="5"/>',
    '  <circle cx="112" cy="116" r="5" fill="#fff6e8"/>',
    '  <path d="M 94 142 C 112 154 140 156 158 144" fill="none" stroke="#4d7ea8" stroke-width="3.6"/>',
    '  <path d="M 112 66 C 118 60 126 60 130 66 C 124 72 116 72 112 66 Z" fill="#fae39e" stroke="#3a332c" stroke-width="3.6"/>',
    '  <path d="M 172 52 C 178 46 186 46 190 52 C 184 58 176 58 172 52 Z" fill="#fae39e" stroke="#3a332c" stroke-width="3.6"/>',
    '  ' + sparkle(178, 126, 4.2),
    '  ' + sparkle(84, 72, 4.2),
    '</g>'
  ].join('');

  /* =========================================================
     研 — 小篆「研」: 左の石（いし）と、右の开（石をみがくやぐら）
     ========================================================= */
  var KEN_SVG = [
    '<g stroke-linecap="round" stroke-linejoin="round">',
    '  <!-- 左の石 -->',
    '  <path d="M 22 180 L 22 88 C 22 58 40 36 64 36 C 86 36 100 56 100 84 L 100 180 Z" fill="#8e9aa3" stroke="#3a332c" stroke-width="5"/>',
    '  <path d="M 34 96 C 36 70 48 54 66 50" fill="none" stroke="#cbd4db" stroke-width="3.8"/>',
    '  <path d="M 86 102 L 86 168" fill="none" stroke="#5d6870" stroke-width="3.4"/>',
    '  <rect x="42" y="100" width="34" height="34" rx="7" fill="#5d6870" stroke="#3a332c" stroke-width="4.4"/>',
    '  <path d="M 48 108 C 54 104 62 104 68 106" fill="none" stroke="#cbd4db" stroke-width="3"/>',
    '  <!-- 右の开（みがき台） -->',
    '  <path d="M 112 44 L 184 44" fill="none" stroke="#3a332c" stroke-width="13"/>',
    '  <path d="M 112 44 L 184 44" fill="none" stroke="#d4ab82" stroke-width="7"/>',
    '  <path d="M 132 54 C 128 94 124 138 118 176" fill="none" stroke="#3a332c" stroke-width="13"/>',
    '  <path d="M 132 54 C 128 94 124 138 118 176" fill="none" stroke="#d4ab82" stroke-width="7"/>',
    '  <path d="M 166 54 C 170 94 174 138 180 176" fill="none" stroke="#3a332c" stroke-width="13"/>',
    '  <path d="M 166 54 C 170 94 174 138 180 176" fill="none" stroke="#d4ab82" stroke-width="7"/>',
    '  <path d="M 138 44 L 146 34 L 160 34 L 162 44 M 170 44 L 178 34 L 184 36" fill="none" stroke="#9e6d43" stroke-width="3.2"/>',
    '  <!-- みがき上げた石のかがやき -->',
    '  <path d="M 130 132 C 140 122 154 122 164 132 C 154 142 140 142 130 132 Z" fill="#bce2f2" stroke="#3a332c" stroke-width="4.4"/>',
    '  <path d="M 138 132 C 144 128 150 128 156 132" fill="none" stroke="#fff6e8" stroke-width="3.4"/>',
    '  <path d="M 116 118 C 124 114 132 114 138 116 M 170 116 C 162 112 154 112 148 114" fill="none" stroke="#4d7ea8" stroke-width="3"/>',
    '  ' + sparkle(146, 90, 4.4),
    '  ' + sparkle(104, 130, 4),
    '  ' + sparkle(180, 150, 4),
    '</g>'
  ].join('');

  /* =========================================================
     詩 — 小篆「詩」: 左の言（ことばの巻物と筆）と、右の寺（鐘のあるお寺）
     ========================================================= */
  var SHI_SVG = [
    '<g stroke-linecap="round" stroke-linejoin="round">',
    '  <!-- 左の言（ことばの巻物） -->',
    '  <rect x="24" y="58" width="58" height="112" rx="6" fill="#fff6e8" stroke="#3a332c" stroke-width="4.8"/>',
    '  <rect x="20" y="52" width="66" height="14" rx="7" fill="#9e6d43" stroke="#3a332c" stroke-width="4"/>',
    '  <rect x="20" y="164" width="66" height="14" rx="7" fill="#9e6d43" stroke="#3a332c" stroke-width="4"/>',
    '  <path d="M 34 84 C 46 82 60 82 72 84 M 34 104 C 48 102 60 102 72 104 M 34 124 C 44 122 52 122 62 124" fill="none" stroke="#5a4636" stroke-width="3.4"/>',
    '  <rect x="56" y="140" width="14" height="14" rx="3" fill="#e36846" stroke="#3a332c" stroke-width="3"/>',
    '  <path d="M 70 22 L 96 58" fill="none" stroke="#3a332c" stroke-width="11"/>',
    '  <path d="M 70 22 L 96 58" fill="none" stroke="#d4ab82" stroke-width="5.6"/>',
    '  <path d="M 94 56 L 104 74 L 84 66 Z" fill="#3a332c" stroke="#3a332c" stroke-width="3"/>',
    '  <!-- 右の寺（お寺と鐘） -->',
    '  <path d="M 94 80 C 108 62 124 44 140 32 C 156 44 172 62 186 80 C 172 76 158 72 140 72 C 122 72 108 76 94 80 Z" fill="#c45c5c" stroke="#3a332c" stroke-width="5"/>',
    '  <path d="M 110 68 C 122 56 132 46 140 38 C 148 46 158 56 170 68" fill="none" stroke="#f8b195" stroke-width="3.6"/>',
    '  <circle cx="140" cy="32" r="6" fill="#e8b84b" stroke="#3a332c" stroke-width="3.4"/>',
    '  <rect x="112" y="78" width="13" height="76" rx="4" fill="#d4ab82" stroke="#3a332c" stroke-width="4.2"/>',
    '  <rect x="155" y="78" width="13" height="76" rx="4" fill="#d4ab82" stroke="#3a332c" stroke-width="4.2"/>',
    '  <path d="M 140 78 L 140 88" fill="none" stroke="#3a332c" stroke-width="3.4"/>',
    '  <path d="M 132 88 L 148 88 L 152 112 C 152 120 146 126 140 126 C 134 126 128 120 128 112 Z" fill="#e8b84b" stroke="#3a332c" stroke-width="4"/>',
    '  <circle cx="140" cy="130" r="4.5" fill="#b58524" stroke="#3a332c" stroke-width="2.8"/>',
    '  <rect x="100" y="152" width="80" height="18" rx="6" fill="#8e9aa3" stroke="#3a332c" stroke-width="4.6"/>',
    '  <path d="M 112 162 C 126 160 154 160 168 162" fill="none" stroke="#cbd4db" stroke-width="3.2"/>',
    '  ' + sparkle(100, 42, 4.2),
    '  ' + sparkle(176, 46, 4.2),
    '</g>'
  ].join('');

  /* =========================================================
     次 — 甲骨文「次」: 左の二（とりいれる冷たい息ふたつ）と、右の欠（大きく口をあける人）
     ========================================================= */
  var JI_SVG = [
    '<g stroke-linecap="round" stroke-linejoin="round">',
    '  <!-- 甲骨文「欠」: 左を向いて口をあけ、ひざまずく人（左の二＝息はまだ無い） -->',
    '  <!-- 床の線 -->',
    '  <path d="M 62 180 C 84 177 120 177 140 180" fill="none" stroke="#3a332c" stroke-width="5"/>',
    '  <path d="M 62 180 C 84 177 120 177 140 180" fill="none" stroke="#d4ab82" stroke-width="2.2"/>',
    '  <!-- ひざまずいた脚（曲げたひざと足） -->',
    '  <path d="M 106 126 C 92 130 80 140 78 150 C 78 160 90 166 104 170 C 114 172 124 174 130 176 C 134 170 130 164 122 163 C 112 161 102 157 98 151 C 106 148 116 144 124 138 Z" fill="#4d7ea8" stroke="#3a332c" stroke-width="4.8"/>',
    '  <path d="M 88 148 C 96 146 106 144 114 140" fill="none" stroke="#9fc3e0" stroke-width="3.4"/>',
    '  <ellipse cx="128" cy="175" rx="8" ry="5.5" fill="#e8b84b" stroke="#3a332c" stroke-width="3.8"/>',
    '  <!-- 上着（青い服）の背中とおなか -->',
    '  <path d="M 108 66 C 122 70 130 84 126 100 C 122 114 112 122 102 132 L 90 122 C 99 112 104 102 103 88 C 102 78 104 70 108 66 Z" fill="#5fa8cc" stroke="#3a332c" stroke-width="4.8"/>',
    '  <path d="M 118 80 C 122 90 120 102 114 112" fill="none" stroke="#bce2f2" stroke-width="3.6"/>',
    '  <!-- 前にのばした腕 -->',
    '  <path d="M 106 80 C 98 88 90 98 87 108 C 91 116 99 118 104 114 C 104 104 108 94 112 88 Z" fill="#5fa8cc" stroke="#3a332c" stroke-width="4.6"/>',
    '  <circle cx="90" cy="116" r="6.5" fill="#f8b195" stroke="#3a332c" stroke-width="3.6"/>',
    '  <!-- 頭（左向き・口を大きくあける） -->',
    '  <ellipse cx="112" cy="43" rx="27" ry="24" fill="#f8b195" stroke="#3a332c" stroke-width="4.8"/>',
    '  <path d="M 88 40 C 90 24 106 20 116 20 C 128 20 138 28 139 42 C 132 38 124 34 114 34 C 102 34 94 38 88 40 Z" fill="#6b4527" stroke="#3a332c" stroke-width="4.2"/>',
    '  <path d="M 94 47 C 98 42 104 42 108 46" fill="none" stroke="#3a332c" stroke-width="3.6"/>',
    '  <circle cx="109" cy="57" r="4.2" fill="#f4a6b8"/>',
    '  <!-- あいた口と、たらす息・よだれ -->',
    '  <path d="M 96 54 C 88 52 82 56 82 62 C 86 68 96 66 100 60 Z" fill="#c45c5c" stroke="#3a332c" stroke-width="3.6"/>',
    '  <path d="M 90 62 C 90 66 92 68 95 67" fill="none" stroke="#f4a6b8" stroke-width="2.8"/>',
    '  <path d="M 86 69 C 82 77 82 83 86 85 C 90 83 90 77 86 69 Z" fill="#bce2f2" stroke="#3a332c" stroke-width="3.4"/>',
    '</g>'
  ].join('');

  /* =========================================================
     式 — 部品古文字「式」(工+弋): 左下に道具の工、右に鉤のついたいしずえ弋
     ========================================================= */
  var SHIKI_SVG = [
    '<g stroke-linecap="round" stroke-linejoin="round">',
    '  <!-- 左下の工（手に持つ道具） -->',
    '  <rect x="24" y="64" width="104" height="21" rx="10" fill="#d4ab82" stroke="#3a332c" stroke-width="5"/>',
    '  <rect x="62" y="84" width="27" height="62" rx="8" fill="#d4ab82" stroke="#3a332c" stroke-width="5"/>',
    '  <rect x="22" y="144" width="112" height="21" rx="10" fill="#d4ab82" stroke="#3a332c" stroke-width="5"/>',
    '  <path d="M 34 72 C 56 69 84 69 116 72 M 72 94 L 72 138 M 32 152 C 58 149 90 149 124 152" fill="none" stroke="#9e6d43" stroke-width="3.2"/>',
    '  <circle cx="36" cy="74" r="4" fill="#e8b84b" stroke="#3a332c" stroke-width="2.4"/>',
    '  <circle cx="116" cy="74" r="4" fill="#e8b84b" stroke="#3a332c" stroke-width="2.4"/>',
    '  <circle cx="34" cy="154" r="4" fill="#e8b84b" stroke="#3a332c" stroke-width="2.4"/>',
    '  <circle cx="122" cy="154" r="4" fill="#e8b84b" stroke="#3a332c" stroke-width="2.4"/>',
    '  <!-- 右の弋（鉤のついた長いさお） -->',
    '  <path d="M 150 18 C 152 66 148 126 142 180" fill="none" stroke="#3a332c" stroke-width="13"/>',
    '  <path d="M 150 18 C 152 66 148 126 142 180" fill="none" stroke="#9e6d43" stroke-width="7"/>',
    '  <path d="M 150 18 C 166 22 180 34 186 54 C 176 48 164 44 152 42 Z" fill="#cbd4db" stroke="#3a332c" stroke-width="4.6"/>',
    '  <path d="M 156 28 C 166 32 174 40 178 48" fill="none" stroke="#fff6e8" stroke-width="3"/>',
    '  <path d="M 108 98 C 132 92 162 90 182 92" fill="none" stroke="#3a332c" stroke-width="13"/>',
    '  <path d="M 108 98 C 132 92 162 90 182 92" fill="none" stroke="#d4ab82" stroke-width="7"/>',
    '  <path d="M 142 104 C 136 118 136 130 144 138 C 152 130 154 118 148 106 Z" fill="#e88c8c" stroke="#3a332c" stroke-width="4"/>',
    '  <path d="M 156 148 C 162 154 162 164 156 170" fill="none" stroke="#9e6d43" stroke-width="3.4"/>',
    '  ' + sparkle(186, 120, 4.2),
    '  ' + sparkle(100, 48, 4.2),
    '</g>'
  ].join('');

  /* =========================================================
     第 — 部品古文字「第」(竹+弟): 上部にたけかんむり竹、下部に弟（ひもを巻いた札）
     （illustrationParts: 竹 + 弟 を古代 composite の box に一致させて合成）
     ========================================================= */

  /* =========================================================
     題 — 小篆「題」: 左の是（太陽と正しいしるし）と、右の頁（大きなあたま）
     ========================================================= */
  var DAI_SVG = [
    '<g stroke-linecap="round" stroke-linejoin="round">',
    '  <!-- 左の是（たいよう） -->',
    '  <circle cx="42" cy="46" r="19" fill="#fae39e" stroke="#3a332c" stroke-width="4.8"/>',
    '  <circle cx="42" cy="46" r="8" fill="#fff6e8" stroke="#e8b84b" stroke-width="3"/>',
    '  <path d="M 42 14 L 42 20 M 42 72 L 42 78 M 12 46 L 18 46 M 66 46 L 72 46 M 20 24 L 24 28 M 60 64 L 64 68 M 64 24 L 60 28 M 24 64 L 20 68" fill="none" stroke="#e8b84b" stroke-width="4"/>',
    '  <rect x="14" y="84" width="64" height="96" rx="8" fill="#fff6e8" stroke="#3a332c" stroke-width="4.8"/>',
    '  <path d="M 26 104 C 38 102 52 102 66 104 M 26 120 C 36 118 46 118 56 120" fill="none" stroke="#8e9aa3" stroke-width="3.2"/>',
    '  <path d="M 24 152 L 38 166 L 66 128" fill="none" stroke="#3a332c" stroke-width="11"/>',
    '  <path d="M 24 152 L 38 166 L 66 128" fill="none" stroke="#e36846" stroke-width="6"/>',
    '  <!-- 右の頁（あたま） -->',
    '  <ellipse cx="140" cy="84" rx="38" ry="42" fill="#f8b195" stroke="#3a332c" stroke-width="5"/>',
    '  <path d="M 103 80 C 100 44 122 24 146 26 C 170 28 182 48 178 80 C 170 62 156 52 140 52 C 124 52 110 62 106 84 Z" fill="#6b4527" stroke="#3a332c" stroke-width="4.6"/>',
    '  <path d="M 120 82 C 126 76 134 76 140 82 M 152 82 C 158 76 166 76 172 82" fill="none" stroke="#3a332c" stroke-width="3.6"/>',
    '  <path d="M 130 100 C 138 106 152 106 160 100" fill="none" stroke="#3a332c" stroke-width="3.6"/>',
    '  <circle cx="118" cy="96" r="6" fill="#f4a6b8" stroke="#3a332c" stroke-width="2.6"/>',
    '  <circle cx="164" cy="96" r="6" fill="#f4a6b8" stroke="#3a332c" stroke-width="2.6"/>',
    '  <path d="M 128 122 L 128 142 L 152 142 L 152 122" fill="#f8b195" stroke="#3a332c" stroke-width="4.4"/>',
    '  <path d="M 98 180 C 104 152 122 142 140 142 C 158 142 178 152 184 180 Z" fill="#5fa8cc" stroke="#3a332c" stroke-width="5"/>',
    '  <path d="M 118 164 C 130 156 150 156 162 164" fill="none" stroke="#bce2f2" stroke-width="3.6"/>',
    '  ' + sparkle(96, 30, 4.2),
    '  ' + sparkle(182, 126, 4.2),
    '</g>'
  ].join('');

  /* =========================================================
     談 — 部品古文字「談」(言+炎): 左にことばの口（言）、右に二つ重なる炎（炎）
     ========================================================= */
  var DAN_SVG = [
    '<g stroke-linecap="round" stroke-linejoin="round">',
    '  <!-- 左の言（はなす口） -->',
    '  <path d="M 32 98 C 26 76 32 52 46 34 C 54 54 54 78 48 98 Z" fill="#fae39e" stroke="#3a332c" stroke-width="4.2"/>',
    '  <path d="M 50 90 C 50 62 58 40 70 24 C 76 46 72 72 64 92 Z" fill="#fae39e" stroke="#3a332c" stroke-width="4.2"/>',
    '  <path d="M 20 104 C 26 84 34 74 44 68 C 42 82 38 94 32 106 Z" fill="#fae39e" stroke="#3a332c" stroke-width="4"/>',
    '  <path d="M 24 118 C 24 108 34 102 46 104 L 72 108 C 82 110 86 120 84 132 C 82 150 70 162 52 162 C 34 162 22 150 20 134 Z" fill="#f4a6b8" stroke="#3a332c" stroke-width="4.8"/>',
    '  <path d="M 32 126 C 44 122 64 124 74 132 C 68 146 56 152 46 152 C 36 152 30 142 32 126 Z" fill="#c45c5c" stroke="#3a332c" stroke-width="3.4"/>',
    '  <path d="M 38 146 C 44 140 56 140 62 146 C 56 152 44 152 38 146 Z" fill="#f8b195" stroke="#3a332c" stroke-width="2.8"/>',
    '  <path d="M 12 120 C 8 130 8 140 12 148" fill="none" stroke="#4d7ea8" stroke-width="3.6"/>',
    '  <!-- 右の炎（上の火） -->',
    '  <path d="M 142 14 C 134 32 120 42 122 62 C 124 80 138 90 152 86 C 166 82 174 68 168 52 C 164 42 158 36 152 30 C 152 40 146 44 144 42 C 144 32 144 22 142 14 Z" fill="#e36846" stroke="#3a332c" stroke-width="5"/>',
    '  <path d="M 142 44 C 138 56 134 64 138 74 C 142 82 152 82 156 74 C 160 64 152 54 146 46 Z" fill="#fae39e" stroke="#3a332c" stroke-width="3.2"/>',
    '  <!-- 右の炎（下の火） -->',
    '  <path d="M 136 78 C 122 98 100 110 102 138 C 104 162 122 176 142 174 C 164 172 182 156 180 132 C 178 114 164 102 158 90 C 156 102 148 108 144 104 C 142 94 140 86 136 78 Z" fill="#e36846" stroke="#3a332c" stroke-width="5"/>',
    '  <path d="M 140 116 C 130 128 124 140 128 154 C 132 166 148 168 156 158 C 164 146 156 132 148 118 Z" fill="#e8b84b" stroke="#3a332c" stroke-width="3.4"/>',
    '  <path d="M 142 138 C 138 146 140 154 146 156 C 152 154 154 146 148 140 Z" fill="#fff6e8"/>',
    '  <path d="M 112 60 C 118 56 124 58 128 64 C 122 68 116 66 112 60 Z" fill="#e8b84b" stroke="#3a332c" stroke-width="3"/>',
    '  <path d="M 174 84 C 180 80 186 84 188 90 C 182 94 176 90 174 84 Z" fill="#e8b84b" stroke="#3a332c" stroke-width="3"/>',
    '  ' + sparkle(108, 176, 4),
    '  ' + sparkle(178, 48, 4),
    '</g>'
  ].join('');

  /* =========================================================
     調 — 部品古文字「調」(言+周): 左にことば（言）、右に四つの点のある周のわく（チューニング盤）
     ========================================================= */
  var CHOU_SVG = [
    '<g stroke-linecap="round" stroke-linejoin="round">',
    '  <!-- 左の言（ことばのふきだし） -->',
    '  <path d="M 18 40 C 18 30 26 24 38 24 L 62 24 C 74 24 82 30 82 40 L 82 122 C 82 132 74 138 62 138 L 40 138 L 24 156 L 28 138 C 22 136 18 130 18 122 Z" fill="#fff6e8" stroke="#3a332c" stroke-width="4.8"/>',
    '  <path d="M 30 50 C 42 48 56 48 68 50 M 30 68 C 44 66 58 66 70 68 M 30 86 C 40 84 54 84 64 86" fill="none" stroke="#5a4636" stroke-width="3.4"/>',
    '  <ellipse cx="46" cy="114" rx="14" ry="9" fill="#f4a6b8" stroke="#3a332c" stroke-width="3.2"/>',
    '  <path d="M 10 68 C 4 78 4 90 10 100 M 88 68 C 94 78 94 90 88 100" fill="none" stroke="#4d7ea8" stroke-width="3.6"/>',
    '  <!-- 右の周（四つの点があるわく） -->',
    '  <path d="M 143 46 L 143 34" fill="none" stroke="#3a332c" stroke-width="9"/>',
    '  <circle cx="143" cy="24" r="11" fill="#e8b84b" stroke="#3a332c" stroke-width="4.4"/>',
    '  <rect x="98" y="48" width="88" height="132" rx="14" fill="#f4dec2" stroke="#3a332c" stroke-width="5"/>',
    '  <rect x="112" y="64" width="60" height="100" rx="9" fill="#fff6e8" stroke="#3a332c" stroke-width="4"/>',
    '  <path d="M 142 64 L 142 164 M 112 114 L 172 114" fill="none" stroke="#9e6d43" stroke-width="2.8"/>',
    '  <circle cx="127" cy="88" r="9" fill="#e8b84b" stroke="#3a332c" stroke-width="3.8"/>',
    '  <circle cx="157" cy="88" r="9" fill="#e8b84b" stroke="#3a332c" stroke-width="3.8"/>',
    '  <circle cx="127" cy="140" r="9" fill="#e8b84b" stroke="#3a332c" stroke-width="3.8"/>',
    '  <circle cx="157" cy="140" r="9" fill="#e8b84b" stroke="#3a332c" stroke-width="3.8"/>',
    '  <path d="M 123 84 C 125 82 129 82 131 84 M 153 84 C 155 82 159 82 161 84 M 123 136 C 125 134 129 134 131 136 M 153 136 C 155 134 159 134 161 136" fill="none" stroke="#fff6e8" stroke-width="2.6"/>',
    '  <path d="M 190 94 C 194 104 194 122 190 132 M 92 94 C 86 104 86 122 92 132" fill="none" stroke="#4d7ea8" stroke-width="3.6"/>',
    '  ' + sparkle(110, 34, 4),
    '  ' + sparkle(178, 30, 4),
    '</g>'
  ].join('');

  /* =========================================================
     等 — 部品古文字「等」(竹+寺): 上部に竹、下部に寺
     （illustrationParts: 竹 + 寺 を古代 composite の box に一致させて合成）
     ========================================================= */

  /* =========================================================
     倍 — 部品古文字「倍」(亻+咅): 左に立つ人（亻）、右に立（台座）と口（大きな口の壺）
     ========================================================= */
  var BAI_SVG = [
    '<g stroke-linecap="round" stroke-linejoin="round">',
    '  <!-- 左の亻（人） -->',
    '  <circle cx="38" cy="42" r="16" fill="#f8b195" stroke="#3a332c" stroke-width="4.8"/>',
    '  <path d="M 24 34 C 28 22 48 20 56 30 C 48 30 38 32 32 40 Z" fill="#6b4527" stroke="#3a332c" stroke-width="3.8"/>',
    '  <path d="M 24 60 C 36 54 50 56 58 66 C 64 88 68 120 64 152 L 26 152 C 22 120 20 88 24 60 Z" fill="#5fa8cc" stroke="#3a332c" stroke-width="5"/>',
    '  <path d="M 34 72 C 34 98 34 122 32 144" fill="none" stroke="#bce2f2" stroke-width="3.4"/>',
    '  <path d="M 52 74 C 68 78 78 88 84 102" fill="none" stroke="#3a332c" stroke-width="13"/>',
    '  <path d="M 52 74 C 68 78 78 88 84 102" fill="none" stroke="#5fa8cc" stroke-width="7"/>',
    '  <circle cx="88" cy="106" r="8" fill="#f8b195" stroke="#3a332c" stroke-width="3.6"/>',
    '  <path d="M 30 152 L 26 178 L 40 178 L 42 152 Z" fill="#4d7ea8" stroke="#3a332c" stroke-width="4.4"/>',
    '  <path d="M 50 152 L 54 178 L 68 178 L 62 152 Z" fill="#4d7ea8" stroke="#3a332c" stroke-width="4.4"/>',
    '  <path d="M 18 182 C 24 176 34 176 38 182 Z M 50 182 C 56 176 68 176 74 182 Z" fill="#6b4527" stroke="#3a332c" stroke-width="3.4"/>',
    '  <!-- 右の咅（立つ台座） -->',
    '  <rect x="112" y="34" width="58" height="17" rx="8.5" fill="#d4ab82" stroke="#3a332c" stroke-width="4.6"/>',
    '  <rect x="132" y="50" width="18" height="46" rx="6" fill="#d4ab82" stroke="#3a332c" stroke-width="4.6"/>',
    '  <rect x="102" y="94" width="78" height="17" rx="8.5" fill="#d4ab82" stroke="#3a332c" stroke-width="4.6"/>',
    '  <path d="M 122 42 C 134 40 150 40 160 42 M 140 58 L 140 88 M 112 102 C 128 100 152 100 170 102" fill="none" stroke="#9e6d43" stroke-width="3"/>',
    '  <!-- 右の口（大きな口の壺） -->',
    '  <path d="M 94 132 C 94 120 106 112 122 112 L 158 112 C 174 112 186 120 186 132 C 186 158 168 178 140 178 C 112 178 94 158 94 132 Z" fill="#f4a6b8" stroke="#3a332c" stroke-width="5"/>',
    '  <path d="M 108 136 C 108 128 116 124 126 124 L 154 124 C 164 124 172 128 172 136 C 172 152 158 164 140 164 C 122 164 108 152 108 136 Z" fill="#c45c5c" stroke="#3a332c" stroke-width="3.6"/>',
    '  <path d="M 122 156 C 130 148 150 148 158 156 C 150 164 130 164 122 156 Z" fill="#f8b195" stroke="#3a332c" stroke-width="3"/>',
    '  <circle cx="102" cy="62" r="7" fill="#e8b84b" stroke="#3a332c" stroke-width="3.4"/>',
    '  <circle cx="180" cy="62" r="7" fill="#e8b84b" stroke="#3a332c" stroke-width="3.4"/>',
    '  ' + sparkle(88, 34, 4),
    '  ' + sparkle(168, 24, 4),
    '</g>'
  ].join('');

  /* =========================================================
     秒 — 部品古文字「秒」(禾+少): 左に稲の禾、右に小さなつぶの少
     （illustrationParts: 禾 + 少 を古代 composite の box に一致させて合成）
     ========================================================= */

  /* =========================================================
     問 — 小篆「問」: 門（両開きの門）の内側に口（たずねる口）
     ========================================================= */
  var MON_SVG = [
    '<g stroke-linecap="round" stroke-linejoin="round">',
    '  <!-- 門のわく -->',
    '  <rect x="18" y="20" width="164" height="19" rx="9" fill="#d4ab82" stroke="#3a332c" stroke-width="4.8"/>',
    '  <rect x="24" y="30" width="18" height="152" rx="7" fill="#9e6d43" stroke="#3a332c" stroke-width="4.6"/>',
    '  <rect x="158" y="30" width="18" height="152" rx="7" fill="#9e6d43" stroke="#3a332c" stroke-width="4.6"/>',
    '  <rect x="22" y="168" width="156" height="15" rx="7" fill="#9e6d43" stroke="#3a332c" stroke-width="4.4"/>',
    '  <!-- 左右のとびら -->',
    '  <rect x="42" y="42" width="36" height="122" rx="7" fill="#d4ab82" stroke="#3a332c" stroke-width="4.8"/>',
    '  <rect x="122" y="42" width="36" height="122" rx="7" fill="#d4ab82" stroke="#3a332c" stroke-width="4.8"/>',
    '  <path d="M 54 52 L 54 154 M 66 52 L 66 154 M 134 52 L 134 154 M 146 52 L 146 154" fill="none" stroke="#9e6d43" stroke-width="3"/>',
    '  <circle cx="56" cy="74" r="5" fill="#e8b84b" stroke="#3a332c" stroke-width="2.8"/>',
    '  <circle cx="56" cy="140" r="5" fill="#e8b84b" stroke="#3a332c" stroke-width="2.8"/>',
    '  <circle cx="144" cy="74" r="5" fill="#e8b84b" stroke="#3a332c" stroke-width="2.8"/>',
    '  <circle cx="144" cy="140" r="5" fill="#e8b84b" stroke="#3a332c" stroke-width="2.8"/>',
    '  <!-- 中央の口（たずねる口） -->',
    '  <rect x="80" y="82" width="40" height="44" rx="12" fill="#f4a6b8" stroke="#3a332c" stroke-width="4.8"/>',
    '  <rect x="88" y="90" width="24" height="28" rx="8" fill="#c45c5c" stroke="#3a332c" stroke-width="3.2"/>',
    '  <path d="M 94 112 C 98 106 106 106 110 112 C 106 116 98 116 94 112 Z" fill="#f8b195" stroke="#3a332c" stroke-width="2.6"/>',
    '  <path d="M 96 62 C 96 54 108 52 110 60 C 112 66 102 68 102 74" fill="none" stroke="#e8b84b" stroke-width="4.4"/>',
    '  <circle cx="100" cy="80" r="3.4" fill="#e8b84b" stroke="#3a332c" stroke-width="2.2"/>',
    '  ' + sparkle(16, 64, 4),
    '  ' + sparkle(184, 140, 4),
    '</g>'
  ].join('');

  /* =========================================================
     練 — 小篆「練」: 左の糸（より糸のたま）と、右の柬（ひもでしばった袋と針）
     ========================================================= */
  var REN_SVG = [
    '<g stroke-linecap="round" stroke-linejoin="round">',
    '  <!-- 左の糸（糸へん） -->',
    '  <path d="M 44 22 C 56 22 62 32 56 42 C 50 50 36 50 32 40 C 28 32 34 22 44 22 Z" fill="#f4a6b8" stroke="#3a332c" stroke-width="4.4"/>',
    '  <ellipse cx="44" cy="76" rx="26" ry="27" fill="#f4a6b8" stroke="#3a332c" stroke-width="4.8"/>',
    '  <ellipse cx="44" cy="122" rx="22" ry="21" fill="#f4a6b8" stroke="#3a332c" stroke-width="4.8"/>',
    '  <path d="M 22 72 C 36 64 52 64 66 72 M 20 84 C 36 92 52 92 66 84 M 26 116 C 38 108 52 108 62 116 M 26 128 C 38 136 52 136 62 128" fill="none" stroke="#c45c5c" stroke-width="3.2"/>',
    '  <path d="M 36 52 C 34 60 34 66 38 72 M 52 54 C 54 60 54 66 50 72" fill="none" stroke="#fff6e8" stroke-width="3"/>',
    '  <path d="M 28 140 C 22 154 22 166 26 176 M 44 144 C 42 156 42 166 44 176 M 60 140 C 66 154 66 166 62 176" fill="none" stroke="#3a332c" stroke-width="7"/>',
    '  <path d="M 28 140 C 22 154 22 166 26 176 M 44 144 C 42 156 42 166 44 176 M 60 140 C 66 154 66 166 62 176" fill="none" stroke="#f4a6b8" stroke-width="3.4"/>',
    '  <path d="M 62 112 C 76 110 88 108 98 102" fill="none" stroke="#c45c5c" stroke-width="3.6"/>',
    '  <!-- 右の柬（しばった袋） -->',
    '  <path d="M 140 66 C 166 66 184 88 184 116 C 184 148 166 170 140 170 C 114 170 96 148 96 116 C 96 88 114 66 140 66 Z" fill="#e7c98f" stroke="#3a332c" stroke-width="5"/>',
    '  <path d="M 128 68 C 124 52 132 38 140 30 C 148 38 156 52 152 68 Z" fill="#f4a6b8" stroke="#3a332c" stroke-width="4.8"/>',
    '  <rect x="120" y="64" width="40" height="15" rx="7.5" fill="#e88c8c" stroke="#3a332c" stroke-width="4.2"/>',
    '  <path d="M 100 100 C 120 94 160 94 180 100 M 100 138 C 120 144 160 144 180 138" fill="none" stroke="#3a332c" stroke-width="8"/>',
    '  <path d="M 100 100 C 120 94 160 94 180 100 M 100 138 C 120 144 160 144 180 138" fill="none" stroke="#e88c8c" stroke-width="4.2"/>',
    '  <circle cx="140" cy="97" r="7" fill="#f4a6b8" stroke="#3a332c" stroke-width="3.2"/>',
    '  <circle cx="140" cy="141" r="7" fill="#f4a6b8" stroke="#3a332c" stroke-width="3.2"/>',
    '  <path d="M 114 88 C 120 78 132 72 144 72" fill="none" stroke="#fff6e8" stroke-width="3.6"/>',
    '  <!-- 針と糸 -->',
    '  <path d="M 158 34 L 184 60" fill="none" stroke="#3a332c" stroke-width="8"/>',
    '  <path d="M 158 34 L 184 60" fill="none" stroke="#cbd4db" stroke-width="4"/>',
    '  <circle cx="156" cy="32" r="5" fill="none" stroke="#3a332c" stroke-width="3"/>',
    '  ' + sparkle(84, 42, 4.2),
    '  ' + sparkle(184, 164, 4),
    '</g>'
  ].join('');

  /* =========================================================
     号 — 小篆「号」(號): 上に大きくあけた口、下に声のカー部の鉤（丂）
     ========================================================= */
  var GOU_SVG = [
    '<g stroke-linecap="round" stroke-linejoin="round">',
    '  <!-- 上のおおきな口（さけぶ） -->',
    '  <path d="M 44 30 C 44 20 54 16 68 16 L 132 16 C 146 16 156 22 156 32 L 156 74 C 156 86 144 92 128 92 L 72 92 C 56 92 44 86 44 74 Z" fill="#f4a6b8" stroke="#3a332c" stroke-width="5"/>',
    '  <path d="M 56 34 C 56 28 64 26 74 26 L 140 26 C 146 26 144 32 138 32 L 70 32 C 64 32 60 36 60 42 L 60 74 C 60 80 56 84 56 78 Z" fill="#fff6e8"/>',
    '  <rect x="58" y="38" width="84" height="38" rx="14" fill="#c45c5c" stroke="#3a332c" stroke-width="3.6"/>',
    '  <path d="M 74 68 C 86 58 114 58 126 68 C 118 78 82 78 74 68 Z" fill="#f8b195" stroke="#3a332c" stroke-width="3"/>',
    '  <path d="M 30 38 C 22 50 22 62 30 74 M 170 38 C 178 50 178 62 170 74" fill="none" stroke="#4d7ea8" stroke-width="4"/>',
    '  <!-- 下の丂（こえの鉤） -->',
    '  <path d="M 134 98 C 130 116 104 124 84 134 C 64 144 62 164 84 174 C 108 184 146 176 166 156 C 176 146 178 136 172 128" fill="none" stroke="#3a332c" stroke-width="15"/>',
    '  <path d="M 134 98 C 130 116 104 124 84 134 C 64 144 62 164 84 174 C 108 184 146 176 166 156 C 176 146 178 136 172 128" fill="none" stroke="#bce2f2" stroke-width="8"/>',
    '  <circle cx="152" cy="118" r="7" fill="#bce2f2" stroke="#3a332c" stroke-width="3.4"/>',
    '  <circle cx="168" cy="140" r="5" fill="#bce2f2" stroke="#3a332c" stroke-width="3"/>',
    '  ' + sparkle(34, 108, 4.2),
    '  ' + sparkle(178, 104, 4.2),
    '</g>'
  ].join('');

  /* =========================================================
     写 — 小篆「写」: 宀（やね）の下に、鳥を移し置く籠（与）
     ========================================================= */
  var SHA_SVG = [
    '<g stroke-linecap="round" stroke-linejoin="round">',
    '  <!-- 宀（やね） -->',
    '  <path d="M 16 66 C 40 34 70 20 100 20 C 130 20 160 34 184 66 C 168 70 156 62 148 54 L 52 54 C 44 62 32 70 16 66 Z" fill="#c45c5c" stroke="#3a332c" stroke-width="5"/>',
    '  <path d="M 66 36 C 84 28 116 28 134 36" fill="none" stroke="#f8b195" stroke-width="3.8"/>',
    '  <path d="M 70 46 C 74 42 78 40 82 38 M 130 46 C 126 42 122 40 118 38" fill="none" stroke="#f8b195" stroke-width="3"/>',
    '  <!-- 鳥（いどうする小鳥） -->',
    '  <path d="M 66 80 C 56 76 50 78 46 86 C 54 90 62 88 70 86 Z" fill="#4d7ea8" stroke="#3a332c" stroke-width="3.8"/>',
    '  <ellipse cx="100" cy="82" rx="30" ry="22" fill="#5fa8cc" stroke="#3a332c" stroke-width="4.8"/>',
    '  <circle cx="128" cy="68" r="15" fill="#5fa8cc" stroke="#3a332c" stroke-width="4.6"/>',
    '  <path d="M 142 66 L 156 72 L 142 76 Z" fill="#e8b84b" stroke="#3a332c" stroke-width="3.4"/>',
    '  <circle cx="132" cy="64" r="3" fill="#3a332c"/>',
    '  <ellipse cx="96" cy="84" rx="16" ry="12" fill="#bce2f2" stroke="#3a332c" stroke-width="3.4"/>',
    '  <path d="M 88 80 C 94 86 100 88 106 84" fill="none" stroke="#4d7ea8" stroke-width="3"/>',
    '  <path d="M 88 100 L 86 110 M 112 100 L 114 110" fill="none" stroke="#3a332c" stroke-width="3.6"/>',
    '  <path d="M 34 82 C 28 90 28 98 34 104 M 166 82 C 172 90 172 98 166 104" fill="none" stroke="#8e9aa3" stroke-width="3.6"/>',
    '  <!-- 与（移し置く籠） -->',
    '  <path d="M 46 106 C 40 132 52 172 88 176 L 112 176 C 148 172 160 132 154 106 Z" fill="#d4ab82" stroke="#3a332c" stroke-width="5"/>',
    '  <path d="M 58 122 C 58 146 66 164 86 168 M 142 122 C 142 146 134 164 114 168" fill="none" stroke="#9e6d43" stroke-width="3.2"/>',
    '  <path d="M 52 140 C 80 146 120 146 148 140" fill="none" stroke="#9e6d43" stroke-width="3.4"/>',
    '  <rect x="40" y="96" width="120" height="16" rx="8" fill="#9e6d43" stroke="#3a332c" stroke-width="4.6"/>',
    '  ' + sparkle(26, 34, 4),
    '  ' + sparkle(176, 34, 4),
    '</g>'
  ].join('');

  /* =========================================================
     習 — 甲骨文「習」: 上に羽ばたく羽（羽）、下に白いひな鳥のからだ（白）
     ========================================================= */
  var SHUU_SVG = [
    '<g stroke-linecap="round" stroke-linejoin="round">',
    '  <!-- 左の羽 -->',
    '  <path d="M 90 102 C 72 78 54 48 42 20 C 58 26 76 48 90 76 C 94 86 94 96 90 102 Z" fill="#fff6e8" stroke="#3a332c" stroke-width="4.8"/>',
    '  <path d="M 94 104 C 76 86 54 68 30 56 C 48 52 76 64 94 84 C 98 92 98 100 94 104 Z" fill="#fff6e8" stroke="#3a332c" stroke-width="4.8"/>',
    '  <path d="M 98 106 C 82 96 62 88 40 86 C 58 78 82 84 98 94 Z" fill="#bce2f2" stroke="#3a332c" stroke-width="4.4"/>',
    '  <path d="M 78 74 C 68 60 58 44 50 30 M 72 84 C 58 72 46 64 36 60 M 80 94 C 68 88 58 86 48 86" fill="none" stroke="#9fc3e0" stroke-width="3.2"/>',
    '  <!-- 右の羽 -->',
    '  <path d="M 110 102 C 128 78 146 48 158 20 C 142 26 124 48 110 76 C 106 86 106 96 110 102 Z" fill="#fff6e8" stroke="#3a332c" stroke-width="4.8"/>',
    '  <path d="M 106 104 C 124 86 146 68 170 56 C 152 52 124 64 106 84 C 102 92 102 100 106 104 Z" fill="#fff6e8" stroke="#3a332c" stroke-width="4.8"/>',
    '  <path d="M 102 106 C 118 96 138 88 160 86 C 142 78 118 84 102 94 Z" fill="#bce2f2" stroke="#3a332c" stroke-width="4.4"/>',
    '  <path d="M 122 74 C 132 60 142 44 150 30 M 128 84 C 142 72 154 64 164 60 M 120 94 C 132 88 142 86 152 86" fill="none" stroke="#9fc3e0" stroke-width="3.2"/>',
    '  <ellipse cx="100" cy="106" rx="12" ry="9" fill="#fae39e" stroke="#3a332c" stroke-width="3.8"/>',
    '  <!-- 下の白（ひな鳥） -->',
    '  <ellipse cx="100" cy="146" rx="33" ry="32" fill="#fff6e8" stroke="#3a332c" stroke-width="5"/>',
    '  <path d="M 78 134 C 88 130 112 130 122 134" fill="none" stroke="#e5dac6" stroke-width="3.4"/>',
    '  <circle cx="88" cy="140" r="3.6" fill="#3a332c"/>',
    '  <circle cx="112" cy="140" r="3.6" fill="#3a332c"/>',
    '  <path d="M 100 146 L 92 152 L 108 152 Z" fill="#e8b84b" stroke="#3a332c" stroke-width="3"/>',
    '  <circle cx="78" cy="152" r="5" fill="#fad0d0"/>',
    '  <circle cx="122" cy="152" r="5" fill="#fad0d0"/>',
    '  <path d="M 68 154 C 56 158 50 166 48 174 M 132 154 C 144 158 150 166 152 174" fill="none" stroke="#3a332c" stroke-width="4"/>',
    '  <path d="M 28 96 C 22 88 22 76 28 68 M 172 96 C 178 88 178 76 172 68" fill="none" stroke="#e8b84b" stroke-width="3.8"/>',
    '  ' + sparkle(34, 36, 4.2),
    '  ' + sparkle(166, 36, 4.2),
    '</g>'
  ].join('');

  /* =========================================================
     章 — 金文「章」: 音（おんがく）の青銅の鐘と、区切りのしるし十
     ========================================================= */
  var SHOU_SVG = [
    '<g stroke-linecap="round" stroke-linejoin="round">',
    '  <!-- 上の横木と吊り輪 -->',
    '  <circle cx="100" cy="16" r="8" fill="none" stroke="#3a332c" stroke-width="6"/>',
    '  <circle cx="100" cy="16" r="8" fill="none" stroke="#e8b84b" stroke-width="2.6"/>',
    '  <rect x="18" y="27" width="164" height="20" rx="10" fill="#b58524" stroke="#3a332c" stroke-width="5"/>',
    '  <path d="M 30 34 C 62 31 138 31 170 34" fill="none" stroke="#e8b84b" stroke-width="3.4"/>',
    '  <!-- 鐘の胴（音） -->',
    '  <path d="M 64 50 C 46 64 42 96 54 124 C 62 142 80 150 100 150 C 120 150 138 142 146 124 C 158 96 154 64 136 50 Z" fill="#e7c98f" stroke="#3a332c" stroke-width="5"/>',
    '  <path d="M 136 54 C 150 72 152 100 142 122 C 136 138 122 144 110 146 C 126 140 138 128 142 110 C 146 88 142 68 136 54 Z" fill="#b58524"/>',
    '  <path d="M 60 78 C 60 68 66 60 74 56" fill="none" stroke="#fff6e8" stroke-width="3.8"/>',
    '  <path d="M 66 66 C 84 62 116 62 134 66 M 60 134 C 80 140 120 140 140 134" fill="none" stroke="#b58524" stroke-width="3.6"/>',
    '  <circle cx="78" cy="94" r="12" fill="#6b4527" stroke="#3a332c" stroke-width="4.2"/>',
    '  <circle cx="122" cy="94" r="12" fill="#6b4527" stroke="#3a332c" stroke-width="4.2"/>',
    '  <circle cx="78" cy="94" r="4" fill="#fae39e"/>',
    '  <circle cx="122" cy="94" r="4" fill="#fae39e"/>',
    '  <circle cx="64" cy="118" r="5" fill="#b58524" stroke="#3a332c" stroke-width="2.8"/>',
    '  <circle cx="136" cy="118" r="5" fill="#b58524" stroke="#3a332c" stroke-width="2.8"/>',
    '  <!-- 下の十（区切りのしるし） -->',
    '  <rect x="92" y="146" width="16" height="40" rx="7" fill="#b58524" stroke="#3a332c" stroke-width="4.8"/>',
    '  <rect x="68" y="162" width="64" height="15" rx="7.5" fill="#b58524" stroke="#3a332c" stroke-width="4.6"/>',
    '  <path d="M 78 169 C 88 167 112 167 122 169" fill="none" stroke="#e8b84b" stroke-width="3"/>',
    '  <!-- おんぷ -->',
    '  <path d="M 34 82 L 34 62 L 46 66 L 46 72 L 37 69 L 37 82 Z" fill="#e8b84b" stroke="#3a332c" stroke-width="3"/>',
    '  <ellipse cx="31" cy="84" rx="6" ry="4.4" fill="#e8b84b" stroke="#3a332c" stroke-width="3"/>',
    '  <path d="M 174 96 L 174 76 L 162 80 L 162 86 L 171 83 L 171 96 Z" fill="#e8b84b" stroke="#3a332c" stroke-width="3"/>',
    '  <ellipse cx="177" cy="98" rx="6" ry="4.4" fill="#e8b84b" stroke="#3a332c" stroke-width="3"/>',
    '  ' + sparkle(34, 42, 3.8),
    '  ' + sparkle(170, 42, 3.8),
    '</g>'
  ].join('');

  /* =========================================================
     度 — 小篆「度」: 广（やね）の下で、両手（廿）ではかり竿を使って長さを測る
     ========================================================= */
  var DO_SVG = [
    '<g stroke-linecap="round" stroke-linejoin="round">',
    '  <!-- 广（やね） -->',
    '  <path d="M 32 182 L 32 62 C 32 34 48 20 74 20 L 178 20 C 190 20 190 42 176 42 L 76 42 C 66 42 58 50 58 64 L 58 182 Z" fill="#9e6d43" stroke="#3a332c" stroke-width="5"/>',
    '  <path d="M 46 52 C 70 46 120 46 172 48" fill="none" stroke="#d4ab82" stroke-width="3.8"/>',
    '  <path d="M 42 72 C 40 94 40 124 42 164" fill="none" stroke="#d4ab82" stroke-width="3.6"/>',
    '  <path d="M 26 60 C 24 54 28 48 36 46" fill="none" stroke="#3a332c" stroke-width="3.4"/>',
    '  <!-- はかり竿 -->',
    '  <rect x="58" y="88" width="118" height="20" rx="6" fill="#fae39e" stroke="#3a332c" stroke-width="4.8"/>',
    '  <path d="M 72 92 L 72 104 M 86 92 L 86 104 M 100 92 L 100 104 M 114 92 L 114 104 M 128 92 L 128 104 M 142 92 L 142 104 M 156 92 L 156 104 M 168 92 L 168 104" fill="none" stroke="#9e6d43" stroke-width="2.8"/>',
    '  <path d="M 60 98 L 50 98 M 174 98 L 184 98" fill="none" stroke="#3a332c" stroke-width="4.4"/>',
    '  <!-- 左の手（廿） -->',
    '  <ellipse cx="78" cy="116" rx="15" ry="11" fill="#f8b195" stroke="#3a332c" stroke-width="4.4"/>',
    '  <rect x="68" y="80" width="8" height="24" rx="4" fill="#f8b195" stroke="#3a332c" stroke-width="3.2"/>',
    '  <rect x="78" y="80" width="8" height="24" rx="4" fill="#f8b195" stroke="#3a332c" stroke-width="3.2"/>',
    '  <rect x="88" y="82" width="8" height="22" rx="4" fill="#f8b195" stroke="#3a332c" stroke-width="3.2"/>',
    '  <!-- 右の手（又） -->',
    '  <ellipse cx="158" cy="116" rx="15" ry="11" fill="#f8b195" stroke="#3a332c" stroke-width="4.4"/>',
    '  <rect x="146" y="80" width="8" height="24" rx="4" fill="#f8b195" stroke="#3a332c" stroke-width="3.2"/>',
    '  <rect x="156" y="80" width="8" height="24" rx="4" fill="#f8b195" stroke="#3a332c" stroke-width="3.2"/>',
    '  <rect x="166" y="82" width="8" height="22" rx="4" fill="#f8b195" stroke="#3a332c" stroke-width="3.2"/>',
    '  <path d="M 132 128 C 138 142 132 154 120 162" fill="none" stroke="#e36846" stroke-width="4.6"/>',
    '  <path d="M 152 128 C 160 136 162 148 156 158" fill="none" stroke="#e36846" stroke-width="3.8"/>',
    '  ' + sparkle(102, 148, 4.2),
    '  ' + sparkle(174, 88, 4),
    '</g>'
  ].join('');

  /* =========================================================
     筆 — 部品古文字「筆」(竹+聿): 上部にたけかんむり竹、下部に手で持つふで（聿）
     （illustrationParts: 竹 + 聿 を古代 composite の box に一致させて合成）
     ========================================================= */

  /* =========================================================
     曲 — 甲骨文「曲」: 曲げた竹かご・曲がり定規（太い竹ひもの鉤形）
     ========================================================= */
  var KYOKU_SVG = [
    '<g stroke-linecap="round" stroke-linejoin="round">',
    '  <!-- 曲げた竹ひも -->',
    '  <path d="M 148 34 L 64 96 L 148 162" fill="none" stroke="#3a332c" stroke-width="35" stroke-linecap="round" stroke-linejoin="round"/>',
    '  <path d="M 148 34 L 64 96 L 148 162" fill="none" stroke="#e7c98f" stroke-width="27" stroke-linecap="round" stroke-linejoin="round"/>',
    '  <path d="M 148 34 L 64 96 L 148 162" fill="none" stroke="#fff6e8" stroke-width="8" stroke-linecap="round" stroke-linejoin="round"/>',
    '  <!-- 竹の節 -->',
    '  <path d="M 130 46 L 146 62 M 108 62 L 124 78 M 86 78 L 102 94 M 78 104 L 94 120 M 100 119 L 116 135 M 124 136 L 140 152 M 138 148 L 154 164" fill="none" stroke="#9e6d43" stroke-width="3.6"/>',
    '  <!-- 竹の葉 -->',
    '  <path d="M 52 84 C 38 74 24 76 16 88 C 30 94 42 94 52 94 Z" fill="#8fbf6a" stroke="#3a332c" stroke-width="4"/>',
    '  <path d="M 46 112 C 32 110 22 118 16 130 C 30 130 40 126 48 122 Z" fill="#8fbf6a" stroke="#3a332c" stroke-width="4"/>',
    '  <path d="M 160 26 C 172 24 182 30 186 40 C 174 42 164 38 158 34 Z" fill="#8fbf6a" stroke="#3a332c" stroke-width="3.8"/>',
    '  ' + sparkle(170, 54, 4.2),
    '  ' + sparkle(176, 140, 4.2),
    '  ' + sparkle(34, 148, 4),
    '</g>'
  ].join('');

  /* =========================================================
     申 — 甲骨文「申」: 雲の間を走る稲妻の光（うねる光の筋）
     ========================================================= */
  var SHIN_SVG = [
    '<g stroke-linecap="round" stroke-linejoin="round">',
    '  <!-- 雲のかけら -->',
    '  <path d="M 32 42 C 28 30 40 20 54 24 C 60 14 78 14 84 26 C 94 26 98 38 90 44 C 80 48 44 48 32 42 Z" fill="#cbd4db" stroke="#3a332c" stroke-width="4.2"/>',
    '  <path d="M 46 32 C 52 26 60 24 68 26" fill="none" stroke="#fff6e8" stroke-width="3"/>',
    '  <!-- 稲妻の光 -->',
    '  <path d="M 92 18 C 128 22 140 48 116 66 C 100 78 88 86 92 100 C 96 116 132 112 138 132 C 142 148 124 162 112 174 C 106 180 100 184 96 182" fill="none" stroke="#3a332c" stroke-width="19" stroke-linecap="round"/>',
    '  <path d="M 92 18 C 128 22 140 48 116 66 C 100 78 88 86 92 100 C 96 116 132 112 138 132 C 142 148 124 162 112 174 C 106 180 100 184 96 182" fill="none" stroke="#fae39e" stroke-width="11" stroke-linecap="round"/>',
    '  <path d="M 100 30 C 116 36 124 48 118 60" fill="none" stroke="#fff6e8" stroke-width="4" stroke-linecap="round"/>',
    '  <path d="M 104 122 C 118 128 126 134 130 142" fill="none" stroke="#fff6e8" stroke-width="4" stroke-linecap="round"/>',
    '  <!-- 小さなひかり -->',
    '  <path d="M 64 108 C 72 102 82 102 88 108 C 80 114 72 114 64 108 Z" fill="#fae39e" stroke="#3a332c" stroke-width="3.4"/>',
    '  <path d="M 152 96 C 160 90 170 92 174 100 C 166 104 158 104 152 96 Z" fill="#fae39e" stroke="#3a332c" stroke-width="3.4"/>',
    '  ' + sparkle(64, 70, 4.4),
    '  ' + sparkle(170, 136, 4.2),
    '  ' + sparkle(60, 152, 4),
    '</g>'
  ].join('');

  /* =========================================================
     丁 — 甲骨文「丁」: くぎの頭を真上から見た形（四角い頭）
     ========================================================= */
  var TEI_SVG = [
    '<g stroke-linecap="round" stroke-linejoin="round">',
    '  <!-- くぎの頭（真上から見た四角） -->',
    '  <rect x="40" y="40" width="120" height="120" rx="16" fill="#8e9aa3" stroke="#3a332c" stroke-width="5.2"/>',
    '  <rect x="54" y="54" width="92" height="92" rx="12" fill="#cbd4db" stroke="#3a332c" stroke-width="4.6"/>',
    '  <path d="M 62 80 C 64 68 74 62 88 60" fill="none" stroke="#fff6e8" stroke-width="4.6"/>',
    '  <path d="M 138 120 C 134 134 122 142 108 144" fill="none" stroke="#5d6870" stroke-width="4.4"/>',
    '  <!-- 中心のくぼみ -->',
    '  <circle cx="100" cy="100" r="14" fill="#5d6870" stroke="#3a332c" stroke-width="3.8"/>',
    '  <circle cx="95" cy="95" r="4.6" fill="#eef0ec"/>',
    '  <!-- 四すみの小ねじ -->',
    '  <circle cx="52" cy="52" r="4.4" fill="#eef0ec" stroke="#3a332c" stroke-width="2.6"/>',
    '  <circle cx="148" cy="52" r="4.4" fill="#eef0ec" stroke="#3a332c" stroke-width="2.6"/>',
    '  <circle cx="52" cy="148" r="4.4" fill="#eef0ec" stroke="#3a332c" stroke-width="2.6"/>',
    '  <circle cx="148" cy="148" r="4.4" fill="#eef0ec" stroke="#3a332c" stroke-width="2.6"/>',
    '  ' + sparkle(154, 40, 4.4),
    '  ' + sparkle(34, 148, 4),
    '</g>'
  ].join('');

  window.APP17_V2_ITEMS.push(
    /* 究（形声: 穴＋九） */
    {
      char: '究',
      mode: 'phono',
      components: [
        { glyph: '穴', label: 'あな・どうくつ（穴）' },
        { glyph: '九', label: 'キュウ（音）' }
      ],
      illustrationSvg: '<g data-origin-fit="1" transform="translate(16.3809 7.1489) scale(0.7887 0.9306)">' + KYU_SVG + '</g>'},
    /* 級（形声: 糸＋及） */
    {
      char: '級',
      mode: 'phono',
      components: [
        { glyph: '糸', label: 'いとへん（糸）' },
        { glyph: '及', label: 'キュウ（音）' }
      ],
      illustrationSvg: '<g data-origin-fit="1" transform="translate(13.1011 0.2247) scale(0.8519 1.0052)">' + KYUU_SVG + '</g>'},
    /* 球（形声: 王＋求） */
    {
      char: '球',
      mode: 'phono',
      components: [
        { glyph: '王', label: 'たまへん（王）' },
        { glyph: '求', label: 'キュウ（音）' }
      ],
      illustrationSvg: KYU_BALL_SVG
    },
    /* 研（形声: 石＋开） */
    {
      char: '研',
      mode: 'phono',
      components: [
        { glyph: '石', label: 'いしへん（石）' },
        { glyph: '开', label: 'ケン（音）' }
      ],
      illustrationSvg: '<g data-origin-fit="1" transform="translate(15.3674 -3.7337) scale(0.8216 0.9695)">' + KEN_SVG + '</g>'},
    /* 詩（形声: 言＋寺） */
    {
      char: '詩',
      mode: 'phono',
      components: [
        { glyph: '言', label: 'ごんべん（言）' },
        { glyph: '寺', label: 'シ（音）' }
      ],
      illustrationSvg: SHI_SVG
    },
    /* 次（形声: 欠＋二） */
    {
      char: '次',
      mode: 'phono',
      components: [
        { glyph: '欠', label: 'あくびをする人（欠）' },
        { glyph: '二', label: 'ジ（音）ふたつの息' }
      ],
      illustrationSvg: JI_SVG
    },
    /* 式（形声: 工＋弋） */
    {
      char: '式',
      mode: 'phono',
      components: [
        { glyph: '工', label: '手に持つ道具（工）' },
        { glyph: '弋', label: 'シキ（音）' }
      ],
      illustrationSvg: SHIKI_SVG
    },
    /* 第（形声: 竹＋弟・部品合成） */
    {
      char: '第',
      mode: 'phono',
      components: [
        { glyph: '竹', label: 'たけかんむり（竹）' },
        { glyph: '弟', label: 'ダイ（音）' }
      ],
      illustrationParts: [
        { part: '竹', box: { x: 20, y: 4, w: 160, h: 76 }, preserveAspectRatio: 'none' },
        { part: '弟', box: { x: 30, y: 82, w: 140, h: 114 }, preserveAspectRatio: 'none' }
      ]
    },
    /* 題（形声: 頁＋是） */
    {
      char: '題',
      mode: 'phono',
      components: [
        { glyph: '頁', label: 'あたま（頁）' },
        { glyph: '是', label: 'ダイ（音）' }
      ],
      illustrationSvg: DAI_SVG
    },
    /* 談（形声: 言＋炎） */
    {
      char: '談',
      mode: 'phono',
      components: [
        { glyph: '言', label: 'ごんべん（言）' },
        { glyph: '炎', label: 'ダン（音）' }
      ],
      illustrationSvg: DAN_SVG
    },
    /* 調（形声: 言＋周） */
    {
      char: '調',
      mode: 'phono',
      components: [
        { glyph: '言', label: 'ごんべん（言）' },
        { glyph: '周', label: 'チョウ（音）' }
      ],
      illustrationSvg: CHOU_SVG
    },
    /* 等（形声: 竹＋寺・部品合成） */
    {
      char: '等',
      mode: 'phono',
      components: [
        { glyph: '竹', label: 'たけかんむり（竹）' },
        { glyph: '寺', label: 'トウ（音）' }
      ],
      illustrationParts: [
        { part: '竹', box: { x: 20, y: 4, w: 160, h: 76 }, preserveAspectRatio: 'none' },
        { part: '寺', box: { x: 26, y: 82, w: 148, h: 114 }, preserveAspectRatio: 'none' }
      ]
    },
    /* 倍（形声: 亻＋咅） */
    {
      char: '倍',
      mode: 'phono',
      components: [
        { glyph: '亻', label: 'にんべん（亻）' },
        { glyph: '咅', label: 'バイ（音）' }
      ],
      illustrationSvg: '<g data-origin-fit="1" transform="translate(-11.9962 -6.0128) scale(0.8887 1.0486)">' + BAI_SVG + '</g>'},
    /* 秒（形声: 禾＋少・部品合成） */
    {
      char: '秒',
      mode: 'phono',
      components: [
        { glyph: '禾', label: 'のぎへん（禾）' },
        { glyph: '少', label: 'ビョウ（音）' }
      ],
      illustrationParts: [
        { part: '禾', box: { x: 8, y: 18, w: 88, h: 164 }, preserveAspectRatio: 'none' },
        { part: '少', box: { x: 100, y: 16, w: 90, h: 168 }, preserveAspectRatio: 'none' }
      ]
    },
    /* 問（形声: 口＋門） */
    {
      char: '問',
      mode: 'phono',
      components: [
        { glyph: '口', label: 'たずねる口（口）' },
        { glyph: '門', label: 'モン（音）' }
      ],
      illustrationSvg: '<g data-origin-fit="1" transform="translate(16.0341 -0.566) scale(0.8397 0.9908)">' + MON_SVG + '</g>'},
    /* 練（形声: 糸＋柬） */
    {
      char: '練',
      mode: 'phono',
      components: [
        { glyph: '糸', label: 'いとへん（糸）' },
        { glyph: '柬', label: 'レン（音）' }
      ],
      illustrationSvg: REN_SVG
    },
    /* 号（会意: 口＋丂） */
    {
      char: '号',
      mode: 'ideograph',
      components: [
        { glyph: '口', label: 'さけぶ口（口）' },
        { glyph: '丂', label: 'こえの鉤（丂）' }
      ],
      illustrationSvg: GOU_SVG
    },
    /* 写（会意: 宀＋与） */
    {
      char: '写',
      mode: 'ideograph',
      components: [
        { glyph: '宀', label: 'やね（宀）' },
        { glyph: '与', label: '鳥を移し置く籠（与）' }
      ],
      illustrationSvg: SHA_SVG
    },
    /* 習（会意: 羽＋白） */
    {
      char: '習',
      mode: 'ideograph',
      components: [
        { glyph: '羽', label: 'ふたつのつばさ（羽）' },
        { glyph: '白', label: 'ひな鳥の白いからだ（白）' }
      ],
      illustrationSvg: '<g data-origin-fit="1" transform="translate(11.6954 1.9537) scale(0.8651 1.0208)">' + SHUU_SVG + '</g>'},
    /* 章（会意: 音＋十） */
    {
      char: '章',
      mode: 'ideograph',
      components: [
        { glyph: '音', label: 'おんがくの鐘（音）' },
        { glyph: '十', label: '区切りのしるし（十）' }
      ],
      illustrationSvg: SHOU_SVG
    },
    /* 度（会意: 广＋廿＋又） */
    {
      char: '度',
      mode: 'ideograph',
      components: [
        { glyph: '广', label: 'やね（广）' },
        { glyph: '廿', label: 'りょうて（廿）' },
        { glyph: '又', label: 'はかる手（又）' }
      ],
      illustrationSvg: DO_SVG
    },
    /* 筆（会意: 竹＋聿・部品合成） */
    {
      char: '筆',
      mode: 'ideograph',
      components: [
        { glyph: '竹', label: 'たけかんむり（竹）' },
        { glyph: '聿', label: '手で持つふで（聿）' }
      ],
      illustrationParts: [
        { part: '竹', box: { x: 20, y: 4, w: 160, h: 76 }, preserveAspectRatio: 'none' },
        { part: '聿', box: { x: 46, y: 84, w: 108, h: 112 }, preserveAspectRatio: 'none' }
      ]
    },
    /* 曲（象形） */
    {
      char: '曲',
      mode: 'pictograph',
      illustrationSvg: '<g data-origin-fit="1" transform="translate(14.8956 4.3127) scale(0.8669 1.023)">' + KYOKU_SVG + '</g>'},
    /* 申（象形） */
    {
      char: '申',
      mode: 'pictograph',
      illustrationSvg: '<g data-origin-fit="1" transform="translate(14.6928 2.4764) scale(0.8299 0.9793)">' + SHIN_SVG + '</g>'},
    /* 丁（象形） */
    {
      char: '丁',
      mode: 'pictograph',
      illustrationSvg: '<g data-origin-fit="1" transform="translate(27.71 24.276) scale(0.78 0.78)">' + TEI_SVG + '</g>'}
  );
})();
