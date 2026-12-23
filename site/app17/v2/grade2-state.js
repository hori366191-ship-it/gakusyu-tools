/* app17 v2 小2 ようす・かず・ことば（バッチ 2-6: 26字）
 * 象形: 楽・午・黄・才・万
 * 指事: 元・今（既存準拠で ideograph）
 * 会意: 外・古・公・黒・弱・直・同・内・半
 * 形声: 歌・汽・強・書・新・親・数・点・頭・理
 *   （数・理 は古代 composite の box 位置に合わせた部品合成、他は専用1枚絵）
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
     歌 — 左に重なる二つの口（哥）、右に声をあげて歌う人（欠）
     ========================================================= */
  var KA_SVG = [
    '<g stroke-linecap="round" stroke-linejoin="round">',
    '  <!-- 哥：上の横棒と口 -->',
    '  <path d="M 42 16 L 92 16" fill="none" stroke="#3a332c" stroke-width="14"/>',
    '  <path d="M 42 16 L 92 16" fill="none" stroke="#e8b84b" stroke-width="6.5"/>',
    '  <rect x="42" y="26" width="44" height="38" rx="13" fill="#fff6e8" stroke="#3a332c" stroke-width="4.8"/>',
    '  <ellipse cx="64" cy="45" rx="12" ry="9" fill="#f4a6b8" stroke="#3a332c" stroke-width="3.4"/>',
    '  <path d="M 90 16 C 92 38 92 56 88 70" fill="none" stroke="#3a332c" stroke-width="12"/>',
    '  <path d="M 90 16 C 92 38 92 56 88 70" fill="none" stroke="#e8b84b" stroke-width="5"/>',
    '  <!-- 哥：下の横棒と口 -->',
    '  <path d="M 38 78 L 92 78" fill="none" stroke="#3a332c" stroke-width="14"/>',
    '  <path d="M 38 78 L 92 78" fill="none" stroke="#f0c766" stroke-width="6.5"/>',
    '  <rect x="42" y="88" width="44" height="38" rx="13" fill="#fff6e8" stroke="#3a332c" stroke-width="4.8"/>',
    '  <ellipse cx="64" cy="107" rx="12" ry="9" fill="#f4a6b8" stroke="#3a332c" stroke-width="3.4"/>',
    '  <path d="M 88 78 C 92 112 90 142 78 164" fill="none" stroke="#3a332c" stroke-width="12"/>',
    '  <path d="M 88 78 C 92 112 90 142 78 164" fill="none" stroke="#f0c766" stroke-width="5"/>',
    '  <!-- 欠：うたう人の頭（横顔） -->',
    '  <circle cx="142" cy="46" r="23" fill="#f8b195" stroke="#3a332c" stroke-width="5"/>',
    '  <path d="M 124 34 C 130 20 150 18 162 28 C 172 38 168 58 160 68 C 162 54 156 44 146 40 C 138 38 130 40 124 34 Z" fill="#5a4636" stroke="#3a332c" stroke-width="4.6"/>',
    '  <path d="M 122 48 C 116 52 116 60 122 64 C 126 60 126 52 122 48 Z" fill="#3a332c"/>',
    '  <ellipse cx="136" cy="48" rx="4.2" ry="5" fill="#3a332c"/>',
    '  <circle cx="137" cy="46" r="1.6" fill="#fff6e8"/>',
    '  <circle cx="130" cy="60" r="5" fill="#e88c8c" opacity="0.8"/>',
    '  <!-- 欠：流れる衣と足 -->',
    '  <path d="M 138 68 C 160 80 174 108 172 140 C 170 160 176 172 182 182 L 162 188 C 154 174 152 156 152 138 C 152 116 140 100 124 94 Z" fill="#4d7ea8" stroke="#3a332c" stroke-width="5"/>',
    '  <path d="M 140 116 C 132 140 122 162 108 180 L 124 188 C 138 170 148 146 154 124 Z" fill="#4d7ea8" stroke="#3a332c" stroke-width="4.8"/>',
    '  <path d="M 124 98 C 134 104 142 112 146 122" fill="none" stroke="#fae39e" stroke-width="3.6"/>',
    '  <!-- うたう音符 -->',
    '  ' + sparkle(30, 62, 4.4),
    '  ' + sparkle(168, 26, 4.2),
    '  <circle cx="156" cy="20" r="3.6" fill="#e8b84b" stroke="#3a332c" stroke-width="2.4"/>',
    '</g>'
  ].join('');

  /* =========================================================
     外 — たて長の三日月（夕）と、斜めに立つ卜の骨
     ========================================================= */
  var GAI_SVG = [
    '<g stroke-linecap="round" stroke-linejoin="round">',
    '  <!-- 卜の骨（右上へ） -->',
    '  <path d="M 100 108 C 112 86 134 58 162 34 C 168 28 176 36 168 44 C 140 68 120 92 112 116 Z" fill="#f4dec2" stroke="#3a332c" stroke-width="4.8"/>',
    '  <path d="M 118 88 C 130 74 142 60 154 48" fill="none" stroke="#9e6d43" stroke-width="3.4"/>',
    '  <path d="M 126 88 L 133 99" fill="none" stroke="#9e6d43" stroke-width="3.2"/>',
    '  <!-- 三日月（夕） -->',
    '  <path d="M 120 22 C 92 44 78 82 80 118 C 82 152 94 178 114 188 C 104 168 98 142 98 112 C 98 82 106 52 120 22 Z" fill="#e8b84b" stroke="#3a332c" stroke-width="5"/>',
    '  <path d="M 108 56 C 100 84 98 112 100 138 C 102 156 106 170 110 180" fill="none" stroke="#b58524" stroke-width="3.4"/>',
    '  <path d="M 90 78 C 88 92 87 102 88 112" fill="none" stroke="#fae39e" stroke-width="3.6"/>',
    '  <!-- 夜のきらめき -->',
    '  ' + sparkle(142, 146, 4.2),
    '  <circle cx="40" cy="56" r="5" fill="#fdfaf3" stroke="#3a332c" stroke-width="2.2"/>',
    '  <circle cx="46" cy="152" r="4" fill="#fdfaf3" stroke="#3a332c" stroke-width="2.2"/>',
    '</g>'
  ].join('');

  /* =========================================================
     楽 — 木の台の上に、二つの絹糸の輪（幺幺）と鈴
     ========================================================= */
  var RAKU_SVG = [
    '<g stroke-linecap="round" stroke-linejoin="round">',
    '  <!-- 木の台の幹 -->',
    '  <path d="M 92 76 L 108 76 L 108 186 C 108 194 92 194 92 186 Z" fill="#9e6d43" stroke="#3a332c" stroke-width="4.8"/>',
    '  <!-- 枝（左右上へ） -->',
    '  <path d="M 100 114 C 88 98 74 84 58 72 C 54 68 58 62 64 64 C 82 74 96 88 108 102 Z" fill="#9e6d43" stroke="#3a332c" stroke-width="4.6"/>',
    '  <path d="M 100 114 C 112 98 126 84 142 72 C 146 68 142 62 136 64 C 118 74 104 88 92 102 Z" fill="#9e6d43" stroke="#3a332c" stroke-width="4.6"/>',
    '  <!-- 根（左右下へ） -->',
    '  <path d="M 100 140 C 88 156 74 170 58 182 C 54 186 60 192 66 188 C 82 176 96 162 108 148 Z" fill="#9e6d43" stroke="#3a332c" stroke-width="4.6"/>',
    '  <path d="M 100 140 C 112 156 126 170 142 182 C 146 186 140 192 134 188 C 118 176 104 162 92 148 Z" fill="#9e6d43" stroke="#3a332c" stroke-width="4.6"/>',
    '  <!-- 絹糸の輪（左上） -->',
    '  <ellipse cx="76" cy="34" rx="14" ry="18" fill="#f4a6b8" stroke="#3a332c" stroke-width="4.6"/>',
    '  <ellipse cx="76" cy="62" rx="14" ry="16" fill="#f4a6b8" stroke="#3a332c" stroke-width="4.6"/>',
    '  <ellipse cx="76" cy="32" rx="5" ry="7" fill="#fad0d0"/>',
    '  <!-- 絹糸の輪（右上） -->',
    '  <ellipse cx="124" cy="34" rx="14" ry="18" fill="#f4a6b8" stroke="#3a332c" stroke-width="4.6"/>',
    '  <ellipse cx="124" cy="62" rx="14" ry="16" fill="#f4a6b8" stroke="#3a332c" stroke-width="4.6"/>',
    '  <ellipse cx="124" cy="32" rx="5" ry="7" fill="#fad0d0"/>',
    '  <!-- 鈴 -->',
    '  <circle cx="100" cy="64" r="10" fill="#e8b84b" stroke="#3a332c" stroke-width="4.2"/>',
    '  <path d="M 95 64 L 105 64 M 100 64 L 100 72" fill="none" stroke="#3a332c" stroke-width="3"/>',
    '  <!-- なっている音のきらめき -->',
    '  ' + sparkle(34, 116, 4.4),
    '  ' + sparkle(166, 116, 4.4),
    '</g>'
  ].join('');

  /* =========================================================
     汽 — 左に三本の水の流れ（氵）、右に立ちのぼる湯気（气）
     ========================================================= */
  var KI_SVG = [
    '<g stroke-linecap="round" stroke-linejoin="round">',
    '  <!-- 氵 左の流れ -->',
    '  <path d="M 40 50 C 30 70 40 90 34 112 C 30 128 34 142 40 152" fill="none" stroke="#3a332c" stroke-width="12"/>',
    '  <path d="M 40 50 C 30 70 40 90 34 112 C 30 128 34 142 40 152" fill="none" stroke="#5fa8cc" stroke-width="6.5"/>',
    '  <!-- 氵 中の流れ -->',
    '  <path d="M 56 32 C 46 60 58 90 50 124 C 46 146 52 166 58 180" fill="none" stroke="#3a332c" stroke-width="12"/>',
    '  <path d="M 56 32 C 46 60 58 90 50 124 C 46 146 52 166 58 180" fill="none" stroke="#5fa8cc" stroke-width="6.5"/>',
    '  <!-- 氵 右の流れ -->',
    '  <path d="M 74 56 C 66 78 76 98 70 124 C 66 144 72 164 78 176" fill="none" stroke="#3a332c" stroke-width="12"/>',
    '  <path d="M 74 56 C 66 78 76 98 70 124 C 66 144 72 164 78 176" fill="none" stroke="#5fa8cc" stroke-width="6.5"/>',
    '  <!-- 水のしずく -->',
    '  <ellipse cx="41" cy="36" rx="6.5" ry="8.5" fill="#5fa8cc" stroke="#3a332c" stroke-width="4"/>',
    '  <ellipse cx="56" cy="19" rx="6.5" ry="8.5" fill="#5fa8cc" stroke="#3a332c" stroke-width="4"/>',
    '  <ellipse cx="75" cy="44" rx="6" ry="8" fill="#5fa8cc" stroke="#3a332c" stroke-width="4"/>',
    '  <ellipse cx="57" cy="22" rx="2" ry="3" fill="#bce2f2"/>',
    '  <!-- 气：立ちのぼる湯気 -->',
    '  <path d="M 108 42 C 112 24 146 18 158 32 C 170 46 160 60 146 66 C 132 72 122 84 128 98 C 134 112 152 114 158 132 C 166 154 154 182 130 186 C 114 188 104 176 112 164 C 120 152 138 150 144 134 C 150 118 134 108 120 98 C 104 86 98 70 104 54 C 106 48 106 46 108 42 Z" fill="#fdfaf3" stroke="#3a332c" stroke-width="5"/>',
    '  <path d="M 120 44 C 130 32 146 30 154 40" fill="none" stroke="#bce2f2" stroke-width="4"/>',
    '  <path d="M 136 130 C 144 144 142 162 130 174" fill="none" stroke="#bce2f2" stroke-width="4"/>',
    '  ' + sparkle(96, 28, 4.2),
    '</g>'
  ].join('');

  /* =========================================================
     強 — 左に弓（弓）、右に角のある力強い虫（虫・弘）
     ========================================================= */
  var KYO_SVG = [
    '<g stroke-linecap="round" stroke-linejoin="round">',
    '  <!-- 弓 -->',
    '  <path d="M 84 16 C 48 42 36 72 38 100 C 40 130 54 164 80 186 L 94 173 C 70 154 58 124 56 100 C 54 74 64 46 94 27 Z" fill="#d4ab82" stroke="#3a332c" stroke-width="5"/>',
    '  <path d="M 88 20 Q 78 100 87 181" fill="none" stroke="#3a332c" stroke-width="5.5"/>',
    '  <path d="M 88 20 Q 78 100 87 181" fill="none" stroke="#fff6e8" stroke-width="2.4"/>',
    '  <path d="M 37 88 L 58 82 L 60 112 L 40 118 Z" fill="#e8b84b" stroke="#3a332c" stroke-width="4"/>',
    '  <path d="M 42 92 L 54 89" fill="none" stroke="#fae39e" stroke-width="3"/>',
    '  <!-- 虫：つの -->',
    '  <path d="M 138 52 C 150 34 166 24 174 32 C 180 40 168 44 160 52" fill="none" stroke="#3a332c" stroke-width="11"/>',
    '  <path d="M 138 52 C 150 34 166 24 174 32 C 180 40 168 44 160 52" fill="none" stroke="#8fbf6a" stroke-width="4.6"/>',
    '  <!-- 虫：あたま -->',
    '  <circle cx="130" cy="68" r="20" fill="#8fbf6a" stroke="#3a332c" stroke-width="4.8"/>',
    '  <ellipse cx="123" cy="64" rx="4" ry="5" fill="#3a332c"/>',
    '  <ellipse cx="138" cy="64" rx="4" ry="5" fill="#3a332c"/>',
    '  <circle cx="124" cy="62" r="1.6" fill="#fff6e8"/>',
    '  <circle cx="139" cy="62" r="1.6" fill="#fff6e8"/>',
    '  <!-- 虫：からだ -->',
    '  <ellipse cx="127" cy="118" rx="28" ry="36" fill="#68a365" stroke="#3a332c" stroke-width="5"/>',
    '  <path d="M 102 104 C 118 112 137 112 152 104" fill="none" stroke="#e8b84b" stroke-width="4.4"/>',
    '  <path d="M 99 120 C 118 130 137 130 155 120" fill="none" stroke="#e8b84b" stroke-width="4.4"/>',
    '  <path d="M 104 136 C 118 144 137 144 150 136" fill="none" stroke="#e8b84b" stroke-width="4.4"/>',
    '  <ellipse cx="116" cy="108" rx="9" ry="14" fill="#b5dcb0" opacity="0.8"/>',
    '  <!-- 虫：あし -->',
    '  <path d="M 102 104 C 94 98 88 92 82 84" fill="none" stroke="#3a332c" stroke-width="9"/>',
    '  <path d="M 102 104 C 94 98 88 92 82 84" fill="none" stroke="#8fbf6a" stroke-width="3.8"/>',
    '  <path d="M 152 112 C 160 108 166 104 170 98" fill="none" stroke="#3a332c" stroke-width="9"/>',
    '  <path d="M 152 112 C 160 108 166 104 170 98" fill="none" stroke="#8fbf6a" stroke-width="3.8"/>',
    '  <path d="M 150 132 C 158 136 164 140 168 146" fill="none" stroke="#3a332c" stroke-width="9"/>',
    '  <path d="M 150 132 C 158 136 164 140 168 146" fill="none" stroke="#8fbf6a" stroke-width="3.8"/>',
    '  <!-- 虫：しっぽ -->',
    '  <path d="M 118 150 C 110 170 122 186 138 184 C 150 182 156 172 150 164" fill="none" stroke="#3a332c" stroke-width="11"/>',
    '  <path d="M 118 150 C 110 170 122 186 138 184 C 150 182 156 172 150 164" fill="none" stroke="#68a365" stroke-width="4.6"/>',
    '  ' + sparkle(154, 76, 4.2),
    '</g>'
  ].join('');

  /* =========================================================
     元 — 二本の強調の棒の下に、大きな頭の子（人の頭を強調）
     ========================================================= */
  var GEN_SVG = [
    '<g stroke-linecap="round" stroke-linejoin="round">',
    '  <!-- 頭を強調する二本の帯 -->',
    '  <rect x="66" y="32" width="68" height="16" rx="8" fill="#e8b84b" stroke="#3a332c" stroke-width="4.6"/>',
    '  <rect x="38" y="60" width="124" height="17" rx="8.5" fill="#f0c766" stroke="#3a332c" stroke-width="4.8"/>',
    '  <path d="M 50 66 L 100 66" fill="none" stroke="#fae39e" stroke-width="3.6"/>',
    '  <!-- からだ -->',
    '  <path d="M 82 140 C 70 154 66 172 70 190 L 130 190 C 134 172 130 154 118 140 Z" fill="#4d7ea8" stroke="#3a332c" stroke-width="4.8"/>',
    '  <path d="M 100 144 L 100 190" fill="none" stroke="#2d5478" stroke-width="3.4"/>',
    '  <path d="M 122 144 C 134 146 144 152 148 162 C 150 168 142 174 136 168 C 132 162 126 158 120 156 Z" fill="#4d7ea8" stroke="#3a332c" stroke-width="4.4"/>',
    '  <!-- 大きな頭 -->',
    '  <circle cx="100" cy="114" r="32" fill="#f8b195" stroke="#3a332c" stroke-width="5"/>',
    '  <path d="M 70 106 C 70 86 84 76 100 76 C 116 76 130 86 130 106 C 120 96 112 94 100 94 C 88 94 80 96 70 106 Z" fill="#5a4636" stroke="#3a332c" stroke-width="4.6"/>',
    '  <ellipse cx="88" cy="116" rx="7.5" ry="8.5" fill="#fdfaf3" stroke="#3a332c" stroke-width="3.6"/>',
    '  <ellipse cx="112" cy="116" rx="7.5" ry="8.5" fill="#fdfaf3" stroke="#3a332c" stroke-width="3.6"/>',
    '  <circle cx="89" cy="117" r="4" fill="#3a332c"/>',
    '  <circle cx="113" cy="117" r="4" fill="#3a332c"/>',
    '  <circle cx="87.5" cy="115" r="1.6" fill="#fff6e8"/>',
    '  <circle cx="111.5" cy="115" r="1.6" fill="#fff6e8"/>',
    '  <path d="M 90 132 Q 100 140 110 132" fill="none" stroke="#3a332c" stroke-width="4.4"/>',
    '  <circle cx="76" cy="126" r="5.5" fill="#f4a6b8" opacity="0.8"/>',
    '  <circle cx="124" cy="126" r="5.5" fill="#f4a6b8" opacity="0.8"/>',
    '  ' + sparkle(166, 44, 4.2),
    '</g>'
  ].join('');

  /* =========================================================
     古 — 上に十の刻まれた古い石の板、下に水をたたえた石の鉢
     ========================================================= */
  var KO_SVG = [
    '<g stroke-linecap="round" stroke-linejoin="round">',
    '  <!-- 古い石の板 -->',
    '  <rect x="58" y="24" width="84" height="62" rx="12" fill="#cbd4db" stroke="#3a332c" stroke-width="5"/>',
    '  <path d="M 100 12 L 100 100" fill="none" stroke="#3a332c" stroke-width="13"/>',
    '  <path d="M 100 12 L 100 100" fill="none" stroke="#b58524" stroke-width="4.6"/>',
    '  <path d="M 72 36 C 78 32 88 34 90 40" fill="none" stroke="#8e9aa3" stroke-width="3.4"/>',
    '  <circle cx="70" cy="34" r="6" fill="#8fbf6a" opacity="0.9"/>',
    '  <circle cx="132" cy="76" r="5" fill="#8fbf6a" opacity="0.9"/>',
    '  <!-- 石の鉢（U字） -->',
    '  <path d="M 56 106 L 56 160 C 56 178 76 188 100 188 C 124 188 144 178 144 160 L 144 106 L 128 106 L 128 156 C 128 168 116 174 100 174 C 84 174 72 168 72 156 L 72 106 Z" fill="#8e9aa3" stroke="#3a332c" stroke-width="5"/>',
    '  <!-- 水 -->',
    '  <path d="M 72 136 C 84 130 116 130 128 136 L 128 156 C 128 168 116 174 100 174 C 84 174 72 168 72 156 Z" fill="#5fa8cc" stroke="#3a332c" stroke-width="4"/>',
    '  <path d="M 82 144 C 92 140 108 140 118 144" fill="none" stroke="#bce2f2" stroke-width="3.6"/>',
    '  <path d="M 70 118 L 118 118" fill="none" stroke="#cbd4db" stroke-width="3.4"/>',
    '  ' + sparkle(38, 66, 4.2),
    '</g>'
  ].join('');

  /* =========================================================
     午 — たてに立つ木の杵（きね）
     ========================================================= */
  var GO_SVG = [
    '<g stroke-linecap="round" stroke-linejoin="round">',
    '  <path d="M 86 26 C 86 14 114 14 114 26 L 112 88 C 110 98 122 104 124 118 C 126 134 114 146 108 158 C 104 168 104 178 104 186 C 104 194 96 194 96 186 C 96 178 96 168 92 158 C 86 146 74 134 76 118 C 78 104 90 98 88 88 Z" fill="#d4ab82" stroke="#3a332c" stroke-width="5"/>',
    '  <path d="M 94 28 L 92 86" fill="none" stroke="#f4dec2" stroke-width="4"/>',
    '  <path d="M 104 108 C 110 118 110 130 106 140" fill="none" stroke="#9e6d43" stroke-width="3.4"/>',
    '  <path d="M 88 120 C 94 116 106 116 112 120" fill="none" stroke="#9e6d43" stroke-width="3"/>',
    '  <path d="M 82 36 L 118 36" fill="none" stroke="#9e6d43" stroke-width="3.6"/>',
    '  <path d="M 94 168 L 102 172" fill="none" stroke="#9e6d43" stroke-width="3"/>',
    '  ' + sparkle(152, 62, 4.4),
    '  ' + sparkle(48, 140, 4),
    '</g>'
  ].join('');

  /* =========================================================
     公 — 上の二枚の斜め板（八）と、下の共有の井戸の箱（厶）
     ========================================================= */
  var KO_OPEN_SVG = [
    '<g stroke-linecap="round" stroke-linejoin="round">',
    '  <!-- 八：左の斜め板 -->',
    '  <path d="M 68 16 C 76 14 82 20 78 28 C 71 54 60 82 48 102 C 42 108 32 102 35 94 C 46 74 54 44 62 20 Z" fill="#d4ab82" stroke="#3a332c" stroke-width="4.8"/>',
    '  <path d="M 62 30 C 55 52 46 76 38 94" fill="none" stroke="#9e6d43" stroke-width="3.2"/>',
    '  <!-- 八：右の斜め板 -->',
    '  <path d="M 132 16 C 124 14 118 20 122 28 C 129 54 140 82 152 102 C 158 108 168 102 165 94 C 154 74 146 44 138 20 Z" fill="#d4ab82" stroke="#3a332c" stroke-width="4.8"/>',
    '  <path d="M 138 30 C 145 52 154 76 162 94" fill="none" stroke="#9e6d43" stroke-width="3.2"/>',
    '  <!-- 共有の井戸の箱 -->',
    '  <rect x="72" y="108" width="56" height="62" rx="15" fill="#cbd4db" stroke="#3a332c" stroke-width="5"/>',
    '  <ellipse cx="100" cy="128" rx="19" ry="8.5" fill="#5fa8cc" stroke="#3a332c" stroke-width="4"/>',
    '  <path d="M 87 126 C 94 122 106 122 113 126" fill="none" stroke="#bce2f2" stroke-width="3.2"/>',
    '  <path d="M 84 154 L 116 154" fill="none" stroke="#8e9aa3" stroke-width="3.6"/>',
    '  <path d="M 89 140 L 89 166" fill="none" stroke="#8e9aa3" stroke-width="3"/>',
    '  ' + sparkle(44, 134, 4.2),
    '  ' + sparkle(158, 132, 4),
    '</g>'
  ].join('');

  /* =========================================================
     黄 — 光を放つ金色のツバサ、中央に玉飾り、下に踏ん張る足
     ========================================================= */
  var KO_GOLD_SVG = [
    '<g stroke-linecap="round" stroke-linejoin="round">',
    '  <!-- 光のツバサ（左） -->',
    '  <path d="M 100 30 C 78 34 54 50 32 76 C 26 84 36 94 46 88 C 66 72 86 58 106 54 C 114 52 114 34 100 30 Z" fill="#e8b84b" stroke="#3a332c" stroke-width="4.8"/>',
    '  <path d="M 96 40 C 74 48 54 62 40 78" fill="none" stroke="#fae39e" stroke-width="3.6"/>',
    '  <!-- 光のツバサ（右） -->',
    '  <path d="M 100 30 C 122 34 146 50 168 76 C 174 84 164 94 154 88 C 134 72 114 58 94 54 C 86 52 86 34 100 30 Z" fill="#e8b84b" stroke="#3a332c" stroke-width="4.8"/>',
    '  <path d="M 104 40 C 126 48 146 62 160 78" fill="none" stroke="#fae39e" stroke-width="3.6"/>',
    '  <!-- 玉飾り -->',
    '  <rect x="58" y="74" width="84" height="58" rx="14" fill="#f0c766" stroke="#3a332c" stroke-width="5"/>',
    '  <path d="M 100 78 L 100 128 M 62 103 L 138 103" fill="none" stroke="#b58524" stroke-width="4.4"/>',
    '  <rect x="68" y="82" width="24" height="15" rx="5" fill="#fae39e"/>',
    '  <rect x="108" y="110" width="24" height="15" rx="5" fill="#fae39e"/>',
    '  <!-- 足 -->',
    '  <path d="M 88 132 C 82 152 74 168 64 180 C 58 186 68 190 74 184 C 86 174 94 156 100 140 Z" fill="#4d7ea8" stroke="#3a332c" stroke-width="4.8"/>',
    '  <path d="M 112 132 C 118 152 126 168 136 180 C 142 186 132 190 126 184 C 114 174 106 156 100 140 Z" fill="#4d7ea8" stroke="#3a332c" stroke-width="4.8"/>',
    '  <ellipse cx="64" cy="184" rx="14" ry="6.5" fill="#9e6d43" stroke="#3a332c" stroke-width="4.4"/>',
    '  <ellipse cx="136" cy="184" rx="14" ry="6.5" fill="#9e6d43" stroke="#3a332c" stroke-width="4.4"/>',
    '  ' + sparkle(36, 40, 4.4),
    '  ' + sparkle(164, 42, 4.4),
    '</g>'
  ].join('');

  /* =========================================================
     黒 — 煤の窓（囱）と、下で燃える火と炭の手足
     ========================================================= */
  var KOKU_SVG = [
    '<g stroke-linecap="round" stroke-linejoin="round">',
    '  <!-- 手足（炭の棒） -->',
    '  <path d="M 94 110 C 80 114 68 122 58 134 C 52 140 60 148 67 143 C 78 132 88 126 98 126 Z" fill="#6b4527" stroke="#3a332c" stroke-width="4.6"/>',
    '  <path d="M 106 110 C 120 114 132 122 142 134 C 148 140 140 148 133 143 C 122 132 112 126 102 126 Z" fill="#6b4527" stroke="#3a332c" stroke-width="4.6"/>',
    '  <path d="M 92 150 C 86 166 82 176 78 186 C 74 192 86 192 90 184 C 96 172 100 162 102 152 Z" fill="#6b4527" stroke="#3a332c" stroke-width="4.6"/>',
    '  <path d="M 108 150 C 114 166 118 176 122 186 C 126 192 114 192 110 184 C 104 172 100 162 98 152 Z" fill="#6b4527" stroke="#3a332c" stroke-width="4.6"/>',
    '  <!-- 火 -->',
    '  <path d="M 100 104 C 114 118 126 132 126 150 C 126 168 114 180 100 184 C 86 180 74 168 74 150 C 74 132 86 118 100 104 Z" fill="#e36846" stroke="#3a332c" stroke-width="4.8"/>',
    '  <path d="M 100 126 C 108 136 112 146 112 154 C 112 164 106 172 100 174 C 94 172 88 164 88 154 C 88 146 92 136 100 126 Z" fill="#f0c766" stroke="#3a332c" stroke-width="3.6"/>',
    '  <!-- 窓（囱）のひし形 -->',
    '  <path d="M 100 22 C 105 22 118 36 132 50 C 138 56 138 66 132 72 C 118 86 105 98 100 100 C 95 98 82 86 68 72 C 62 66 62 56 68 50 C 82 36 95 22 100 22 Z" fill="#5d6870" stroke="#3a332c" stroke-width="5"/>',
    '  <path d="M 100 34 L 100 90" fill="none" stroke="#cbd4db" stroke-width="4"/>',
    '  <circle cx="86" cy="60" r="6.5" fill="#f0c766" stroke="#3a332c" stroke-width="3"/>',
    '  <circle cx="114" cy="60" r="6.5" fill="#f0c766" stroke="#3a332c" stroke-width="3"/>',
    '  <!-- すすけの粒 -->',
    '  <circle cx="50" cy="60" r="4.5" fill="#5d6870" stroke="#3a332c" stroke-width="2.6"/>',
    '  <circle cx="152" cy="54" r="4" fill="#5d6870" stroke="#3a332c" stroke-width="2.6"/>',
    '  ' + sparkle(162, 92, 4.2),
    '</g>'
  ].join('');

  /* =========================================================
     今 — 茅ぶきの屋根（亼）と、口にふくむ飴玉
     ========================================================= */
  var KON_SVG = [
    '<g stroke-linecap="round" stroke-linejoin="round">',
    '  <!-- 屋根（左なだらか） -->',
    '  <path d="M 100 30 C 78 68 54 118 32 166" fill="none" stroke="#3a332c" stroke-width="27"/>',
    '  <path d="M 100 30 C 78 68 54 118 32 166" fill="none" stroke="#d4ab82" stroke-width="17"/>',
    '  <!-- 屋根（右なだらか） -->',
    '  <path d="M 100 30 C 122 68 146 118 168 166" fill="none" stroke="#3a332c" stroke-width="27"/>',
    '  <path d="M 100 30 C 122 68 146 118 168 166" fill="none" stroke="#d4ab82" stroke-width="17"/>',
    '  <!-- 茅の編み目 -->',
    '  <path d="M 84 64 L 96 54 M 70 96 L 82 86 M 56 128 L 68 118" fill="none" stroke="#9e6d43" stroke-width="3.2"/>',
    '  <path d="M 116 64 L 104 54 M 130 96 L 118 86 M 144 128 L 132 118" fill="none" stroke="#9e6d43" stroke-width="3.2"/>',
    '  <!-- 口にふくむ棒 -->',
    '  <rect x="60" y="116" width="80" height="20" rx="10" fill="#f8b195" stroke="#3a332c" stroke-width="4.6"/>',
    '  <!-- 飴玉 -->',
    '  <circle cx="100" cy="110" r="12" fill="#e88c8c" stroke="#3a332c" stroke-width="4.2"/>',
    '  <circle cx="96" cy="106" r="3.4" fill="#fad0d0"/>',
    '  <path d="M 94 110 C 98 114 104 114 108 110" fill="none" stroke="#3a332c" stroke-width="3"/>',
    '  <!-- 下の短い横棒 -->',
    '  <rect x="74" y="154" width="52" height="16" rx="8" fill="#9e6d43" stroke="#3a332c" stroke-width="4.6"/>',
    '  <path d="M 84 160 L 116 160" fill="none" stroke="#d4ab82" stroke-width="3"/>',
    '  ' + sparkle(158, 52, 4.2),
    '</g>'
  ].join('');

  /* =========================================================
     才 — 地面から出た若い芽（標木のように立つ茎と双葉）
     ========================================================= */
  var SAI_SVG = [
    '<g stroke-linecap="round" stroke-linejoin="round">',
    '  <!-- 上の若い茎 -->',
    '  <path d="M 100 14 C 106 14 109 20 109 28 L 109 44 L 91 44 L 91 28 C 91 20 94 14 100 14 Z" fill="#8fbf6a" stroke="#3a332c" stroke-width="4.4"/>',
    '  <!-- 左右の双葉（横棒のシルエット） -->',
    '  <path d="M 100 46 C 80 39 60 39 45 44 C 37 47 37 59 46 61 C 64 65 82 63 100 58 Z" fill="#8fbf6a" stroke="#3a332c" stroke-width="4.8"/>',
    '  <path d="M 100 46 C 120 39 140 39 155 44 C 163 47 163 59 154 61 C 136 65 118 63 100 58 Z" fill="#8fbf6a" stroke="#3a332c" stroke-width="4.8"/>',
    '  <path d="M 90 52 C 74 48 62 48 50 52" fill="none" stroke="#b5dcb0" stroke-width="3.2"/>',
    '  <path d="M 110 52 C 126 48 138 48 150 52" fill="none" stroke="#b5dcb0" stroke-width="3.2"/>',
    '  <!-- 下向きの若葉 -->',
    '  <path d="M 100 62 C 118 74 124 88 115 98 C 108 106 92 106 85 98 C 76 88 82 74 100 62 Z" fill="#b5dcb0" stroke="#3a332c" stroke-width="4.4"/>',
    '  <path d="M 100 70 L 100 94" fill="none" stroke="#68a365" stroke-width="3"/>',
    '  <!-- 根（下へ細くなる） -->',
    '  <path d="M 90 102 C 80 122 78 148 88 170 C 92 180 98 188 100 190 C 102 188 108 180 112 170 C 122 148 120 122 110 102 C 105 96 95 96 90 102 Z" fill="#d4ab82" stroke="#3a332c" stroke-width="4.8"/>',
    '  <path d="M 100 112 C 100 136 100 158 100 180" fill="none" stroke="#9e6d43" stroke-width="3"/>',
    '  ' + sparkle(164, 100, 4),
    '</g>'
  ].join('');

  /* =========================================================
     弱 — 左右に反った二本の弓に、羽根飾り（しなやかな弱々しさ）
     ========================================================= */
  var JAKU_SVG = [
    '<g stroke-linecap="round" stroke-linejoin="round">',
    '  <!-- 左の弓 -->',
    '  <path d="M 84 16 C 70 40 66 64 74 92 C 82 118 68 148 82 186" fill="none" stroke="#3a332c" stroke-width="15"/>',
    '  <path d="M 84 16 C 70 40 66 64 74 92 C 82 118 68 148 82 186" fill="none" stroke="#d4ab82" stroke-width="8"/>',
    '  <path d="M 78 88 L 82 108" fill="none" stroke="#e8b84b" stroke-width="5"/>',
    '  <!-- 左の羽根 -->',
    '  <path d="M 72 58 C 62 51 50 49 40 52 C 47 59 59 65 70 66 Z" fill="#f4a6b8" stroke="#3a332c" stroke-width="4"/>',
    '  <path d="M 74 84 C 64 79 50 77 38 80 C 45 87 59 93 72 92 Z" fill="#f4a6b8" stroke="#3a332c" stroke-width="4"/>',
    '  <path d="M 74 112 C 64 107 50 105 40 108 C 47 115 59 121 74 120 Z" fill="#f4a6b8" stroke="#3a332c" stroke-width="4"/>',
    '  <path d="M 74 140 C 64 135 52 135 42 138 C 49 145 61 149 74 148 Z" fill="#f4a6b8" stroke="#3a332c" stroke-width="4"/>',
    '  <path d="M 66 60 L 48 56 M 68 86 L 46 84 M 68 114 L 48 112 M 66 142 L 50 140" fill="none" stroke="#fad0d0" stroke-width="2.8"/>',
    '  <!-- 右の弓 -->',
    '  <path d="M 116 16 C 130 40 134 64 126 92 C 118 118 132 148 118 186" fill="none" stroke="#3a332c" stroke-width="15"/>',
    '  <path d="M 116 16 C 130 40 134 64 126 92 C 118 118 132 148 118 186" fill="none" stroke="#d4ab82" stroke-width="8"/>',
    '  <path d="M 122 88 L 118 108" fill="none" stroke="#e8b84b" stroke-width="5"/>',
    '  <!-- 右の羽根 -->',
    '  <path d="M 128 58 C 138 51 150 49 160 52 C 153 59 141 65 130 66 Z" fill="#f4a6b8" stroke="#3a332c" stroke-width="4"/>',
    '  <path d="M 126 84 C 136 79 150 77 162 80 C 155 87 141 93 128 92 Z" fill="#f4a6b8" stroke="#3a332c" stroke-width="4"/>',
    '  <path d="M 126 112 C 136 107 150 105 160 108 C 153 115 141 121 126 120 Z" fill="#f4a6b8" stroke="#3a332c" stroke-width="4"/>',
    '  <path d="M 126 140 C 136 135 148 135 158 138 C 151 145 139 149 126 148 Z" fill="#f4a6b8" stroke="#3a332c" stroke-width="4"/>',
    '  <path d="M 134 60 L 152 56 M 132 86 L 154 84 M 132 114 L 152 112 M 134 142 L 150 140" fill="none" stroke="#fad0d0" stroke-width="2.8"/>',
    '  ' + sparkle(100, 26, 4.4),
    '</g>'
  ].join('');

  /* =========================================================
     書 — 筆（聿）と、それをにぎる手、下に書きつけの板（者）
     ========================================================= */
  var SHO_SVG = [
    '<g stroke-linecap="round" stroke-linejoin="round">',
    '  <!-- 筆の軸 -->',
    '  <path d="M 100 12 L 100 100" fill="none" stroke="#3a332c" stroke-width="16"/>',
    '  <path d="M 100 12 L 100 100" fill="none" stroke="#d4ab82" stroke-width="8"/>',
    '  <!-- 書いた三本の線（上の段） -->',
    '  <path d="M 58 26 L 142 26" fill="none" stroke="#3a332c" stroke-width="7.5"/>',
    '  <path d="M 58 52 L 142 52" fill="none" stroke="#3a332c" stroke-width="7.5"/>',
    '  <path d="M 58 78 L 142 78" fill="none" stroke="#3a332c" stroke-width="7.5"/>',
    '  <path d="M 66 24 L 100 24" fill="none" stroke="#5d6870" stroke-width="2.4"/>',
    '  <!-- 筆の穂先 -->',
    '  <path d="M 92 94 C 86 112 86 130 100 146 C 114 130 114 112 108 94 Z" fill="#3a332c" stroke="#3a332c" stroke-width="4.6"/>',
    '  <path d="M 100 104 C 98 118 98 130 100 140" fill="none" stroke="#5d6870" stroke-width="3"/>',
    '  <!-- にぎる手 -->',
    '  <path d="M 112 102 C 130 98 148 106 150 120 C 152 136 136 146 118 142 C 108 140 102 130 104 120 Z" fill="#f8b195" stroke="#3a332c" stroke-width="4.8"/>',
    '  <path d="M 114 110 C 126 108 138 112 144 120 M 112 122 C 124 122 134 126 140 132" fill="none" stroke="#3a332c" stroke-width="3.6"/>',
    '  <!-- 下の書きつけ板 -->',
    '  <rect x="66" y="148" width="68" height="42" rx="11" fill="#fff6e8" stroke="#3a332c" stroke-width="4.8"/>',
    '  <path d="M 78 164 L 122 164" fill="none" stroke="#3a332c" stroke-width="4.4"/>',
    '  <path d="M 78 178 L 104 178" fill="none" stroke="#3a332c" stroke-width="4.4"/>',
    '  <rect x="112" y="170" width="12" height="12" rx="2" fill="#c45c5c"/>',
    '  ' + sparkle(46, 104, 4),
    '</g>'
  ].join('');

  /* =========================================================
     新 — 左に木と金の刃（亲）、右に振りかざす斧（斤）
     ========================================================= */
  var SHIN_SVG = [
    '<g stroke-linecap="round" stroke-linejoin="round">',
    '  <!-- 親：上の横木 -->',
    '  <rect x="34" y="20" width="66" height="14" rx="7" fill="#9e6d43" stroke="#3a332c" stroke-width="4.4"/>',
    '  <!-- 親：みどりのこずえ -->',
    '  <path d="M 67 34 C 88 42 98 60 90 74 C 82 84 52 84 44 74 C 36 60 46 42 67 34 Z" fill="#8fbf6a" stroke="#3a332c" stroke-width="4.4"/>',
    '  <path d="M 67 42 L 67 74" fill="none" stroke="#68a365" stroke-width="3"/>',
    '  <!-- 親：幹と根 -->',
    '  <path d="M 59 74 L 75 74 L 75 138 L 59 138 Z" fill="#9e6d43" stroke="#3a332c" stroke-width="4.4"/>',
    '  <path d="M 67 136 C 58 154 48 170 40 180 C 36 184 42 190 48 186 C 62 174 70 160 76 144 Z" fill="#9e6d43" stroke="#3a332c" stroke-width="4.4"/>',
    '  <path d="M 67 136 C 76 154 88 170 102 182 C 106 186 100 192 94 188 C 78 176 66 160 58 144 Z" fill="#9e6d43" stroke="#3a332c" stroke-width="4.4"/>',
    '  <!-- 亲：金の刃 -->',
    '  <path d="M 67 44 L 80 58 L 67 76 L 54 58 Z" fill="#e8b84b" stroke="#3a332c" stroke-width="4.2"/>',
    '  <path d="M 67 52 L 67 68" fill="none" stroke="#fae39e" stroke-width="3"/>',
    '  <!-- 斤：斧の柄 -->',
    '  <path d="M 136 44 C 152 78 160 118 160 152 C 160 170 158 180 154 188" fill="none" stroke="#3a332c" stroke-width="16"/>',
    '  <path d="M 136 44 C 152 78 160 118 160 152 C 160 170 158 180 154 188" fill="none" stroke="#d4ab82" stroke-width="8"/>',
    '  <!-- 斤：刃 -->',
    '  <path d="M 136 42 C 126 46 112 62 106 84 C 102 96 110 106 120 100 C 132 92 144 78 150 62 C 152 52 146 40 136 42 Z" fill="#8e9aa3" stroke="#3a332c" stroke-width="4.8"/>',
    '  <path d="M 114 86 C 122 70 132 56 144 48" fill="none" stroke="#cbd4db" stroke-width="3.6"/>',
    '  <!-- 斤：うしろの角 -->',
    '  <path d="M 136 42 C 144 30 154 26 162 32 C 158 40 150 46 144 56 Z" fill="#8e9aa3" stroke="#3a332c" stroke-width="4.4"/>',
    '  ' + sparkle(110, 24, 4.2),
    '</g>'
  ].join('');

  /* =========================================================
     親 — 左に木（亲）、右に大きな目と見つめる人のからだ（見）
     ========================================================= */
  var SHIN_OYA_SVG = [
    '<g stroke-linecap="round" stroke-linejoin="round">',
    '  <!-- 親：上の横木 -->',
    '  <rect x="38" y="22" width="70" height="14" rx="7" fill="#9e6d43" stroke="#3a332c" stroke-width="4.4"/>',
    '  <!-- 親：こずえ -->',
    '  <path d="M 72 34 C 94 42 104 60 96 74 C 88 84 58 84 50 74 C 42 60 52 42 72 34 Z" fill="#8fbf6a" stroke="#3a332c" stroke-width="4.4"/>',
    '  <path d="M 72 42 L 72 74" fill="none" stroke="#68a365" stroke-width="3"/>',
    '  <!-- 親：幹 -->',
    '  <path d="M 64 74 L 80 74 L 80 142 L 64 142 Z" fill="#9e6d43" stroke="#3a332c" stroke-width="4.4"/>',
    '  <!-- 親：枝 -->',
    '  <path d="M 72 104 C 62 94 50 88 36 86 C 32 86 34 78 40 78 C 54 82 66 90 76 100 Z" fill="#9e6d43" stroke="#3a332c" stroke-width="4.2"/>',
    '  <path d="M 72 112 C 82 104 94 100 106 98 C 110 98 108 90 102 90 C 90 92 78 98 68 106 Z" fill="#9e6d43" stroke="#3a332c" stroke-width="4.2"/>',
    '  <!-- 親：根 -->',
    '  <path d="M 72 140 C 65 158 55 172 44 184 C 40 188 46 192 52 188 C 64 176 74 162 80 146 Z" fill="#9e6d43" stroke="#3a332c" stroke-width="4.4"/>',
    '  <path d="M 72 140 C 79 158 89 172 100 184 C 104 188 98 192 92 188 C 80 176 70 162 64 146 Z" fill="#9e6d43" stroke="#3a332c" stroke-width="4.4"/>',
    '  <!-- 見：大きな目 -->',
    '  <path d="M 148 62 C 172 60 188 72 190 86 C 188 100 170 114 146 114 C 122 114 108 100 108 88 C 108 74 126 64 148 62 Z" fill="#fdfaf3" stroke="#3a332c" stroke-width="5"/>',
    '  <circle cx="150" cy="88" r="17" fill="#4d7ea8" stroke="#3a332c" stroke-width="4.2"/>',
    '  <circle cx="150" cy="88" r="7.5" fill="#3a332c"/>',
    '  <circle cx="145" cy="83" r="3.6" fill="#fff6e8"/>',
    '  <path d="M 126 68 C 140 60 160 60 172 66" fill="none" stroke="#3a332c" stroke-width="4.2"/>',
    '  <!-- 見：見つめるからだ -->',
    '  <path d="M 142 114 C 138 134 134 150 128 166 C 124 178 116 184 108 188 L 126 190 C 138 184 146 170 150 154 C 154 138 156 126 158 114 Z" fill="#4d7ea8" stroke="#3a332c" stroke-width="4.8"/>',
    '  <ellipse cx="112" cy="186" rx="12" ry="6" fill="#9e6d43" stroke="#3a332c" stroke-width="4"/>',
    '  <path d="M 148 150 C 154 164 154 176 150 188 L 164 188 C 168 174 166 160 160 146 Z" fill="#4d7ea8" stroke="#3a332c" stroke-width="4.4"/>',
    '  ' + sparkle(118, 40, 4.2),
    '</g>'
  ].join('');

  /* =========================================================
     直 — まっすぐな縦の測り綱（丨）と、斜めに構えた目（目）
     ========================================================= */
  var CHOKU_SVG = [
    '<g stroke-linecap="round" stroke-linejoin="round">',
    '  <!-- まっすぐな縦の綱 -->',
    '  <path d="M 98 20 L 94 100" fill="none" stroke="#3a332c" stroke-width="15"/>',
    '  <path d="M 98 20 L 94 100" fill="none" stroke="#e8b84b" stroke-width="7"/>',
    '  <circle cx="98" cy="18" r="8" fill="#e8b84b" stroke="#3a332c" stroke-width="4"/>',
    '  <!-- 斜めの目 -->',
    '  <path d="M 58 188 C 52 172 54 152 64 136 C 88 108 132 84 176 68 C 186 64 190 76 180 84 C 156 100 128 118 100 138 C 84 148 72 158 68 168 C 64 176 60 184 58 188 Z" fill="#fdfaf3" stroke="#3a332c" stroke-width="5"/>',
    '  <path d="M 66 132 C 90 104 134 82 176 68" fill="none" stroke="#3a332c" stroke-width="5"/>',
    '  <!-- ひとみ -->',
    '  <circle cx="122" cy="110" r="17" fill="#4d7ea8" stroke="#3a332c" stroke-width="4.2"/>',
    '  <circle cx="122" cy="110" r="7.5" fill="#3a332c"/>',
    '  <circle cx="117" cy="105" r="3.6" fill="#fff6e8"/>',
    '  <!-- まつげ -->',
    '  <path d="M 72 136 C 80 128 88 122 95 117" fill="none" stroke="#3a332c" stroke-width="4"/>',
    '  <path d="M 68 156 C 74 148 80 142 86 138" fill="none" stroke="#3a332c" stroke-width="3.6"/>',
    '  ' + sparkle(160, 132, 4.2),
    '</g>'
  ].join('');

  /* =========================================================
     点 — 左に窓と火（黒）、右にうらない占いの柱と器（占）
     ========================================================= */
  var TEN_SVG = [
    '<g stroke-linecap="round" stroke-linejoin="round">',
    '  <!-- 黒（左）：窓のわく -->',
    '  <rect x="44" y="16" width="60" height="42" rx="12" fill="#5d6870" stroke="#3a332c" stroke-width="4.8"/>',
    '  <path d="M 60 20 L 60 54 M 76 20 L 76 54 M 92 20 L 92 54" fill="none" stroke="#cbd4db" stroke-width="4"/>',
    '  <!-- 黒：火の舌 -->',
    '  <path d="M 74 70 C 62 78 50 88 42 100 C 54 104 66 98 74 88 Z" fill="#e36846" stroke="#3a332c" stroke-width="4"/>',
    '  <path d="M 76 70 C 88 78 100 88 108 100 C 96 104 84 98 76 88 Z" fill="#e36846" stroke="#3a332c" stroke-width="4"/>',
    '  <path d="M 62 118 C 52 128 46 138 44 150 C 54 152 64 144 70 132 Z" fill="#e36846" stroke="#3a332c" stroke-width="4"/>',
    '  <path d="M 88 118 C 98 128 104 138 106 150 C 96 152 86 144 80 132 Z" fill="#e36846" stroke="#3a332c" stroke-width="4"/>',
    '  <path d="M 75 74 C 83 90 87 108 84 128 C 82 142 78 152 75 158 C 72 152 68 142 66 128 C 63 108 67 90 75 74 Z" fill="#f0c766" stroke="#3a332c" stroke-width="4"/>',
    '  <!-- 黒：下の炭の台 -->',
    '  <path d="M 75 156 C 67 168 56 178 44 186 C 38 190 46 194 52 190 C 62 184 72 174 80 162 Z" fill="#5d6870" stroke="#3a332c" stroke-width="4.4"/>',
    '  <path d="M 75 156 C 83 168 94 178 106 186 C 112 190 104 194 98 190 C 88 184 78 174 70 162 Z" fill="#5d6870" stroke="#3a332c" stroke-width="4.4"/>',
    '  <!-- 占（右）：柱と横棒 -->',
    '  <path d="M 144 18 L 144 108" fill="none" stroke="#3a332c" stroke-width="15"/>',
    '  <path d="M 144 18 L 144 108" fill="none" stroke="#d4ab82" stroke-width="7"/>',
    '  <path d="M 144 46 L 174 46" fill="none" stroke="#3a332c" stroke-width="14"/>',
    '  <path d="M 144 46 L 174 46" fill="none" stroke="#d4ab82" stroke-width="6.5"/>',
    '  <!-- 占：下のうらないの器 -->',
    '  <rect x="118" y="108" width="58" height="70" rx="15" fill="#f4dec2" stroke="#3a332c" stroke-width="5"/>',
    '  <path d="M 132 130 L 160 130 M 132 152 L 160 152" fill="none" stroke="#9e6d43" stroke-width="4"/>',
    '  <path d="M 146 136 L 154 146" fill="none" stroke="#9e6d43" stroke-width="3.2"/>',
    '  <!-- 点の火の粉 -->',
    '  ' + sparkle(30, 48, 4.2),
    '  ' + sparkle(112, 30, 4.4),
    '  <circle cx="100" cy="106" r="4.2" fill="#f0c766" stroke="#3a332c" stroke-width="2.4"/>',
    '</g>'
  ].join('');

  /* =========================================================
     頭 — 左に金のたかつき（豆）、右に大きな頭と流れるからだ（頁）
     ========================================================= */
  var TO_SVG = [
    '<g stroke-linecap="round" stroke-linejoin="round">',
    '  <!-- 豆：上の器 -->',
    '  <ellipse cx="67" cy="44" rx="31" ry="15" fill="#e8b84b" stroke="#3a332c" stroke-width="4.8"/>',
    '  <ellipse cx="67" cy="42" rx="20" ry="8" fill="#fae39e"/>',
    '  <path d="M 46 44 C 50 50 58 52 65 52" fill="none" stroke="#b58524" stroke-width="3"/>',
    '  <!-- 豆：二本の柱 -->',
    '  <path d="M 50 60 L 64 60 L 64 150 L 50 150 Z" fill="#d4ab82" stroke="#3a332c" stroke-width="4.6"/>',
    '  <path d="M 72 60 L 86 60 L 86 150 L 72 150 Z" fill="#d4ab82" stroke="#3a332c" stroke-width="4.6"/>',
    '  <!-- 豆：受け皿 -->',
    '  <rect x="36" y="150" width="64" height="18" rx="8" fill="#9e6d43" stroke="#3a332c" stroke-width="4.8"/>',
    '  <path d="M 46 158 L 90 158" fill="none" stroke="#d4ab82" stroke-width="3"/>',
    '  <!-- 頁：あたま -->',
    '  <circle cx="141" cy="68" r="34" fill="#f8b195" stroke="#3a332c" stroke-width="5"/>',
    '  <path d="M 109 60 C 111 40 124 28 141 28 C 158 28 172 40 174 60 C 164 47 153 43 141 43 C 129 43 119 47 109 60 Z" fill="#5a4636" stroke="#3a332c" stroke-width="4.8"/>',
    '  <ellipse cx="127" cy="70" rx="7.5" ry="8.5" fill="#fdfaf3" stroke="#3a332c" stroke-width="3.6"/>',
    '  <ellipse cx="155" cy="70" rx="7.5" ry="8.5" fill="#fdfaf3" stroke="#3a332c" stroke-width="3.6"/>',
    '  <circle cx="128" cy="71" r="4" fill="#3a332c"/>',
    '  <circle cx="156" cy="71" r="4" fill="#3a332c"/>',
    '  <circle cx="126.5" cy="69" r="1.6" fill="#fff6e8"/>',
    '  <circle cx="154.5" cy="69" r="1.6" fill="#fff6e8"/>',
    '  <path d="M 131 86 Q 141 94 151 86" fill="none" stroke="#3a332c" stroke-width="4.4"/>',
    '  <circle cx="116" cy="80" r="5.5" fill="#f4a6b8" opacity="0.8"/>',
    '  <circle cx="166" cy="80" r="5.5" fill="#f4a6b8" opacity="0.8"/>',
    '  <!-- 頁：からだ -->',
    '  <path d="M 131 102 C 129 124 132 146 144 162 C 154 174 166 182 172 188 L 154 188 C 142 176 130 164 122 146 C 116 128 114 114 112 102 Z" fill="#4d7ea8" stroke="#3a332c" stroke-width="4.8"/>',
    '  <path d="M 135 118 C 137 134 141 148 149 160" fill="none" stroke="#fae39e" stroke-width="3.4"/>',
    '  ' + sparkle(104, 110, 4.2),
    '</g>'
  ].join('');

  /* =========================================================
     同 — 屋根のわく（凡）の下で、みんなが口をそろえる（口）
     ========================================================= */
  var DOU_SVG = [
    '<g stroke-linecap="round" stroke-linejoin="round">',
    '<!-- 台形のふた・器（凡）: 左右の角が上へ反る -->',
    '<path d="M 73 42 C 78 46 84 50 90 51 C 98 53 106 52 114 49 C 121 46 127 39 131 32 C 135 42 135 54 135 64 C 136 82 139 102 143 118 C 147 132 150 142 152 146 C 142 149 132 150 122 152 C 110 156 96 156 84 152 C 74 149 66 144 62 140 C 68 122 70 100 70 78 C 70 62 70 50 73 42 Z" fill="#a9bfd0" stroke="#3a332c" stroke-width="5"/>',
    '<!-- ふたの板（木） -->',
    '<path d="M 70 46 C 80 52 96 55 112 52 C 122 50 130 44 135 38 L 137 60 C 131 68 120 72 108 73 C 94 74 80 70 70 64 Z" fill="#c98f52" stroke="#3a332c" stroke-width="4.6"/>',
    '<path d="M 78 52 C 88 56 102 57 114 55" fill="none" stroke="#ecc28c" stroke-width="3"/>',
    '<!-- 器の影と照り -->',
    '<path d="M 74 82 C 73 100 71 120 66 136" fill="none" stroke="#8ba3b6" stroke-width="4"/>',
    '<path d="M 140 108 C 144 122 147 132 149 140" fill="none" stroke="#7f97aa" stroke-width="3.6"/>',
    '<path d="M 132 74 C 133 90 135 104 138 116" fill="none" stroke="#cfe0ec" stroke-width="3.6"/>',
    '<!-- 上の小穴（なかまのしるし） -->',
    '<ellipse cx="86" cy="64" rx="9" ry="4.8" fill="#fdf3dc" stroke="#3a332c" stroke-width="3.6"/>',
    '<!-- 中央の口（口）: 大きく開いた元気な口 -->',
    '<path d="M 78 84 C 90 81 99 86 100 97 C 101 107 96 115 86 115 C 76 115 69 107 69 97 C 69 89 72 85 78 84 Z" fill="#fdf3dc" stroke="#3a332c" stroke-width="4.6"/>',
    '<path d="M 73 99 C 78 95 86 94 97 97 C 98 106 94 112 86 112 C 78 112 73 106 73 99 Z" fill="#e36846" stroke="#3a332c" stroke-width="3.6"/>',
    '<path d="M 80 107 C 84 103 90 103 93 106 C 90 110 84 111 80 107 Z" fill="#f4a58a"/>',
    '<path d="M 76 92 C 80 90 86 89 92 91" fill="none" stroke="#3a332c" stroke-width="2.6"/>',
    '<!-- 下の小穴 -->',
    '<ellipse cx="86" cy="136" rx="9" ry="5" fill="#fdf3dc" stroke="#3a332c" stroke-width="3.6"/>',
    '<!-- きらめき -->',
    '<path d="M 120 96 L 122 101 L 127 103 L 122 105 L 120 110 L 118 105 L 113 103 L 118 101 Z" fill="#fae39e"/>',
    '</g>'
  ].join('');

  /* =========================================================
     内 — 屋根のわく（冂）の中へ、人が入っていく（入）
     ========================================================= */
  var DAI_SVG = [
    '<g stroke-linecap="round" stroke-linejoin="round">',
    '  <!-- 屋根のわく（冂） -->',
    '  <path d="M 32 176 L 32 68 C 32 44 62 30 100 30 C 138 30 168 44 168 68 L 168 176" fill="none" stroke="#3a332c" stroke-width="24"/>',
    '  <path d="M 32 176 L 32 68 C 32 44 62 30 100 30 C 138 30 168 44 168 68 L 168 176" fill="none" stroke="#9e6d43" stroke-width="14.5"/>',
    '  <path d="M 38 110 C 36 90 38 72 46 58" fill="none" stroke="#d4ab82" stroke-width="3.4"/>',
    '  <path d="M 162 110 C 164 90 162 72 154 58" fill="none" stroke="#d4ab82" stroke-width="3.4"/>',
    '  <!-- 入っていく人（後ろ姿） -->',
    '  <circle cx="100" cy="72" r="19" fill="#5a4636" stroke="#3a332c" stroke-width="4.8"/>',
    '  <path d="M 92 66 C 96 62 104 62 108 66" fill="none" stroke="#9e7350" stroke-width="3.2"/>',
    '  <path d="M 100 90 C 88 100 74 128 58 166 L 76 172 C 88 148 98 130 110 118 C 120 130 130 148 140 172 L 158 166 C 142 128 130 100 118 90 Z" fill="#4d7ea8" stroke="#3a332c" stroke-width="4.8"/>',
    '  <path d="M 92 160 L 82 186 L 98 188 L 102 162 Z" fill="#2d5478" stroke="#3a332c" stroke-width="4.4"/>',
    '  <path d="M 108 160 L 118 186 L 102 188 L 98 162 Z" fill="#2d5478" stroke="#3a332c" stroke-width="4.4"/>',
    '  <ellipse cx="84" cy="186" rx="10" ry="5" fill="#9e6d43" stroke="#3a332c" stroke-width="3.6"/>',
    '  <ellipse cx="116" cy="186" rx="10" ry="5" fill="#9e6d43" stroke="#3a332c" stroke-width="3.6"/>',
    '  ' + sparkle(100, 136, 4.2),
    '</g>'
  ].join('');

  /* =========================================================
     半 — 上の二枚の鋼の刃（八）と、横木にかけた牛の角（牛）
     ========================================================= */
  var HAN_SVG = [
    '<g stroke-linecap="round" stroke-linejoin="round">',
    '  <!-- 上の刃（左） -->',
    '  <path d="M 96 22 C 104 22 104 34 96 44 C 82 66 60 90 40 106 C 30 114 20 102 28 92 C 50 72 72 46 86 26 C 90 22 94 22 96 22 Z" fill="#8e9aa3" stroke="#3a332c" stroke-width="4.8"/>',
    '  <path d="M 86 36 C 70 58 50 82 32 98" fill="none" stroke="#cbd4db" stroke-width="3.6"/>',
    '  <!-- 上の刃（右） -->',
    '  <path d="M 104 22 C 96 22 96 34 104 44 C 118 66 140 90 160 106 C 170 114 180 102 172 92 C 150 72 128 46 114 26 C 110 22 106 22 104 22 Z" fill="#8e9aa3" stroke="#3a332c" stroke-width="4.8"/>',
    '  <path d="M 114 36 C 130 58 150 82 168 98" fill="none" stroke="#cbd4db" stroke-width="3.6"/>',
    '  <!-- 牛の角 -->',
    '  <path d="M 99 128 C 89 127 76 114 68 94 C 64 84 74 79 79 88 C 85 100 92 108 102 110 Z" fill="#fae39e" stroke="#3a332c" stroke-width="4.6"/>',
    '  <path d="M 101 128 C 111 127 124 114 132 94 C 136 84 126 79 121 88 C 115 100 108 108 98 110 Z" fill="#fae39e" stroke="#3a332c" stroke-width="4.6"/>',
    '  <path d="M 72 92 C 76 102 82 110 89 116" fill="none" stroke="#e8b84b" stroke-width="3.2"/>',
    '  <path d="M 128 92 C 124 102 118 110 111 116" fill="none" stroke="#e8b84b" stroke-width="3.2"/>',
    '  <!-- 横木 -->',
    '  <rect x="36" y="124" width="128" height="16" rx="8" fill="#9e6d43" stroke="#3a332c" stroke-width="4.8"/>',
    '  <path d="M 48 132 L 152 132" fill="none" stroke="#d4ab82" stroke-width="3.2"/>',
    '  <!-- 中央の柱 -->',
    '  <path d="M 93 78 L 107 78 L 107 188 C 107 194 93 194 93 188 Z" fill="#d4ab82" stroke="#3a332c" stroke-width="4.8"/>',
    '  <path d="M 100 84 L 100 186" fill="none" stroke="#9e6d43" stroke-width="3"/>',
    '  ' + sparkle(100, 48, 4.2),
    '</g>'
  ].join('');

  /* =========================================================
     万 — はさみと曲がった尾をもつサソリ
     ========================================================= */
  var MAN_SVG = [
    '<g stroke-linecap="round" stroke-linejoin="round">',
    '  <!-- 左のはさみ -->',
    '  <path d="M 84 102 C 74 84 70 62 70 42" fill="none" stroke="#3a332c" stroke-width="14"/>',
    '  <path d="M 84 102 C 74 84 70 62 70 42" fill="none" stroke="#e8b84b" stroke-width="7"/>',
    '  <path d="M 70 40 C 60 31 50 33 46 44 C 54 42 62 46 67 54 Z" fill="#e8b84b" stroke="#3a332c" stroke-width="4.4"/>',
    '  <path d="M 72 38 C 74 27 82 22 91 24 C 85 32 82 41 80 50 Z" fill="#e8b84b" stroke="#3a332c" stroke-width="4.4"/>',
    '  <!-- 右のはさみ -->',
    '  <path d="M 116 102 C 126 84 130 62 130 42" fill="none" stroke="#3a332c" stroke-width="14"/>',
    '  <path d="M 116 102 C 126 84 130 62 130 42" fill="none" stroke="#e8b84b" stroke-width="7"/>',
    '  <path d="M 130 40 C 140 31 150 33 154 44 C 146 42 138 46 133 54 Z" fill="#e8b84b" stroke="#3a332c" stroke-width="4.4"/>',
    '  <path d="M 128 38 C 126 27 118 22 109 24 C 115 32 118 41 120 50 Z" fill="#e8b84b" stroke="#3a332c" stroke-width="4.4"/>',
    '  <!-- 尾 -->',
    '  <path d="M 100 160 C 100 176 94 188 80 190 C 66 192 58 180 64 168" fill="none" stroke="#3a332c" stroke-width="14"/>',
    '  <path d="M 100 160 C 100 176 94 188 80 190 C 66 192 58 180 64 168" fill="none" stroke="#e8b84b" stroke-width="7"/>',
    '  <path d="M 64 168 C 58 160 62 148 72 146 C 68 154 68 162 72 168 Z" fill="#e36846" stroke="#3a332c" stroke-width="4.2"/>',
    '  <!-- からだ（節のある楕円） -->',
    '  <ellipse cx="100" cy="122" rx="26" ry="40" fill="#f0c766" stroke="#3a332c" stroke-width="5"/>',
    '  <path d="M 77 106 C 91 112 109 112 123 106" fill="none" stroke="#b58524" stroke-width="4"/>',
    '  <path d="M 75 124 C 90 132 110 132 125 124" fill="none" stroke="#b58524" stroke-width="4"/>',
    '  <path d="M 80 142 C 93 148 107 148 120 142" fill="none" stroke="#b58524" stroke-width="4"/>',
    '  <path d="M 100 86 L 100 160" fill="none" stroke="#b58524" stroke-width="3.4"/>',
    '  <ellipse cx="89" cy="108" rx="8" ry="14" fill="#fae39e" opacity="0.85"/>',
    '  <circle cx="90" cy="90" r="3.4" fill="#3a332c"/>',
    '  <circle cx="110" cy="90" r="3.4" fill="#3a332c"/>',
    '  ' + sparkle(44, 96, 4),
    '</g>'
  ].join('');

  window.APP17_V2_ITEMS.push(
    /* 歌（哥＋欠／形声） */
    {
      char: '歌',
      mode: 'phono',
      components: [
        { glyph: '哥', label: 'カ（音）' },
        { glyph: '欠', label: '声を出す（欠）' }
      ],
      illustrationSvg: KA_SVG
    },
    /* 外（夕＋卜／会意） */
    {
      char: '外',
      mode: 'ideograph',
      components: [
        { glyph: '夕', label: '夜の月（夕）' },
        { glyph: '卜', label: 'うらなう骨（卜）' }
      ],
      illustrationSvg: '<g data-origin-fit="1" transform="translate(19.52 4.2716) scale(0.78 0.9117)">' + GAI_SVG + '</g>'},
    /* 楽（象形） */
    {
      char: '楽',
      mode: 'pictograph',
      illustrationSvg: '<g data-origin-fit="1" transform="translate(22.005 10.5853) scale(0.78 0.8593)">' + RAKU_SVG + '</g>'},
    /* 汽（氵＋气／形声） */
    {
      char: '汽',
      mode: 'phono',
      components: [
        { glyph: '氵', label: '水（氵）' },
        { glyph: '气', label: 'キ（音）' }
      ],
      illustrationSvg: KI_SVG
    },
    /* 強（弓＋虫／形声） */
    {
      char: '強',
      mode: 'phono',
      components: [
        { glyph: '虫', label: '力強い虫（虫）' },
        { glyph: '弓', label: 'キョウ（音）' }
      ],
      illustrationSvg: KYO_SVG
    },
    /* 元（指事） */
    {
      char: '元',
      mode: 'ideograph',
      components: [
        { glyph: '二', label: '頭を強調する二本の帯' },
        { glyph: '儿', label: '人（からだ）' }
      ],
      illustrationSvg: GEN_SVG
    },
    /* 古（十＋口／会意） */
    {
      char: '古',
      mode: 'ideograph',
      components: [
        { glyph: '十', label: '長い年月（十）' },
        { glyph: '口', label: '語り伝える口（口）' }
      ],
      illustrationSvg: KO_SVG
    },
    /* 午（象形） */
    {
      char: '午',
      mode: 'pictograph',
      illustrationSvg: '<g data-origin-fit="1" transform="translate(21.834 10.3808) scale(0.78 0.8576)">' + GO_SVG + '</g>'},
    /* 公（八＋厶／会意） */
    {
      char: '公',
      mode: 'ideograph',
      components: [
        { glyph: '八', label: '左右に分ける（八）' },
        { glyph: '厶', label: 'みんなの井戸（厶）' }
      ],
      illustrationSvg: KO_OPEN_SVG
    },
    /* 黄（象形） */
    {
      char: '黄',
      mode: 'pictograph',
      illustrationSvg: KO_GOLD_SVG
    },
    /* 黒（囱＋火／会意） */
    {
      char: '黒',
      mode: 'ideograph',
      components: [
        { glyph: '囱', label: '煙突の窓（囱）' },
        { glyph: '火', label: 'すすの火（火）' }
      ],
      illustrationSvg: '<g data-origin-fit="1" transform="translate(17.362 4.636) scale(0.78 0.8984)">' + KOKU_SVG + '</g>'},
    /* 今（指事） */
    {
      char: '今',
      mode: 'ideograph',
      components: [
        { glyph: '亼', label: '上からおおう屋根（亼）' },
        { glyph: '・', label: '口にふくむ印' }
      ],
      illustrationSvg: KON_SVG
    },
    /* 才（象形） */
    {
      char: '才',
      mode: 'pictograph',
      illustrationSvg: '<g data-origin-fit="1" transform="translate(19.2113 10.2956) scale(0.78 0.8796)">' + SAI_SVG + '</g>'},
    /* 弱（弓＋弓＋彡／会意） */
    {
      char: '弱',
      mode: 'ideograph',
      components: [
        { glyph: '弓', label: 'しなやかな弓（左）' },
        { glyph: '弓', label: 'しなやかな弓（右）' },
        { glyph: '彡', label: '弱々しい羽根飾り' }
      ],
      illustrationSvg: JAKU_SVG
    },
    /* 書（聿＋者／形声） */
    {
      char: '書',
      mode: 'phono',
      components: [
        { glyph: '聿', label: '筆を持つ手（聿）' },
        { glyph: '者', label: 'ショ（音）' }
      ],
      illustrationSvg: '<g data-origin-fit="1" transform="translate(26.235 10.7918) scale(0.78 0.9065)">' + SHO_SVG + '</g>'},
    /* 新（亲＋斤／形声） */
    {
      char: '新',
      mode: 'phono',
      components: [
        { glyph: '亲', label: 'シン（音）' },
        { glyph: '斤', label: '斧（斤）' }
      ],
      illustrationSvg: SHIN_SVG
    },
    /* 親（亲＋見／形声） */
    {
      char: '親',
      mode: 'phono',
      components: [
        { glyph: '亲', label: 'シン（音）' },
        { glyph: '見', label: '見つめる（見）' }
      ],
      illustrationSvg: SHIN_OYA_SVG
    },
    /* 数（米＋女＋攵／形声・部品合成） */
    {
      char: '数',
      mode: 'phono',
      components: [
        { glyph: '米', label: 'こめ（婁）' },
        { glyph: '女', label: 'おんな（婁）' },
        { glyph: '攵', label: 'てでうつ（攵）' }
      ],
      illustrationParts: [
        { part: '米', box: { x: 16, y: 14, w: 76, h: 72 }, preserveAspectRatio: 'none' },
        { part: '女', box: { x: 16, y: 84, w: 78, h: 100 }, preserveAspectRatio: 'none' },
        { part: '攵', box: { x: 100, y: 18, w: 90, h: 164 }, preserveAspectRatio: 'none' }
      ]
    },
    /* 直（目＋丨／会意） */
    {
      char: '直',
      mode: 'ideograph',
      components: [
        { glyph: '目', label: 'まっすぐ見る目（目）' },
        { glyph: '丨', label: 'たての測り綱（丨）' }
      ],
      illustrationSvg: '<g data-origin-fit="1" transform="translate(-5.8122 19.2427) scale(0.8995 0.8349)">' + CHOKU_SVG + '</g>'},
    /* 点（黒＋占／形声） */
    {
      char: '点',
      mode: 'phono',
      components: [
        { glyph: '灬', label: '火の点（灬）' },
        { glyph: '占', label: 'テン（音）' }
      ],
      illustrationSvg: TEN_SVG
    },
    /* 頭（豆＋頁／形声） */
    {
      char: '頭',
      mode: 'phono',
      components: [
        { glyph: '頁', label: 'あたま（頁）' },
        { glyph: '豆', label: 'トウ（音）' }
      ],
      illustrationSvg: TO_SVG
    },
    /* 同（凡＋口／会意） */
    {
      char: '同',
      mode: 'ideograph',
      components: [
        { glyph: '凡', label: '屋根のわく（凡）' },
        { glyph: '口', label: 'そろった口（口）' }
      ],
      illustrationSvg: DOU_SVG
    },
    /* 内（冂＋入／会意） */
    {
      char: '内',
      mode: 'ideograph',
      components: [
        { glyph: '冂', label: '屋根のわく（冂）' },
        { glyph: '入', label: '中へ入る人（入）' }
      ],
      illustrationSvg: DAI_SVG
    },
    /* 半（八＋牛／会意） */
    {
      char: '半',
      mode: 'ideograph',
      components: [
        { glyph: '八', label: '左右に分ける刃（八）' },
        { glyph: '牛', label: '牛の角と横木（牛）' }
      ],
      illustrationSvg: HAN_SVG
    },
    /* 万（象形） */
    {
      char: '万',
      mode: 'pictograph',
      illustrationSvg: '<g data-origin-fit="1" transform="translate(24.35 3.0034) scale(0.78 0.9079)">' + MAN_SVG + '</g>'},
    /* 理（王＋里／形声・部品合成） */
    {
      char: '理',
      mode: 'phono',
      components: [
        { glyph: '王', label: '玉（王）' },
        { glyph: '里', label: 'リ（音）' }
      ],
      illustrationParts: [
        { part: '王', box: { x: 8, y: 30, w: 76, h: 140 }, preserveAspectRatio: 'none' },
        { part: '里', box: { x: 86, y: 16, w: 104, h: 168 }, preserveAspectRatio: 'none' }
      ]
    }
  );
})();
