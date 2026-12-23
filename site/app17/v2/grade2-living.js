/* app17 v2 小2 いきもの・食べもの・家族（grade2-living: 25字）
 * 象形: 羽・角・牛・鳥・肉・毛・麦・米・弟・父・母・自・馬
 * 会意: 鳴・科・番・食・里・兄・毎・友
 * 形声: 茶・野・妹・何（鳴・野・何は共通パーツ合成＋部品古文字、他は専用1枚絵）
 * 各字の最古古文字（甲骨文・金文・小篆）の姿勢・向き・シルエットに一致させた図鑑トーンSVG。
 * 統一パレット（和紙 / 水 / 葉 / 木・土 / 太陽 / 金 / 肌 / 岩 / 藍 / 桃）＋墨線 #3a332c。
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
     羽 — 左右に広げた鳥のつばさ（甲骨文「羽」の羽軸と羽枝に一致）
     ========================================================= */
  var HANE_SVG = [
    '<g stroke-linecap="round" stroke-linejoin="round">',
    '  <!-- 奥のつばさ（右） -->',
    '  <path d="M 126 30 C 150 26 172 46 177 78 C 181 108 170 140 148 158 C 152 132 155 106 149 82 C 144 62 136 44 126 30 Z" fill="#bce2f2" stroke="#3a332c" stroke-width="4.8"/>',
    '  <path d="M 140 48 C 156 52 168 64 172 82" fill="none" stroke="#5fa8cc" stroke-width="3"/>',
    '  <path d="M 144 76 C 156 84 162 98 164 114" fill="none" stroke="#5fa8cc" stroke-width="3"/>',
    '  <!-- 手前の大きなつばさ（羽軸を右、羽枝を左へ） -->',
    '  <path d="M 116 16 C 134 22 146 44 146 74 C 146 106 140 138 130 162 C 124 176 114 184 104 184 C 100 170 92 158 82 148 C 70 136 62 120 60 104 C 58 82 68 54 86 30 C 96 20 106 15 116 16 Z" fill="#fff6e8" stroke="#3a332c" stroke-width="5.2"/>',
    '  <path d="M 84 34 C 100 52 120 62 143 66 C 138 76 128 80 116 78 C 100 74 84 64 70 50 C 74 44 78 38 84 34 Z" fill="#fae39e" stroke="#3a332c" stroke-width="3.6"/>',
    '  <path d="M 68 54 C 86 74 108 86 140 90 C 138 100 130 106 118 104 C 98 100 76 88 62 70 C 63 64 65 58 68 54 Z" fill="#f4dec2" stroke="#3a332c" stroke-width="3.6"/>',
    '  <path d="M 60 76 C 78 98 102 112 136 116 C 132 126 124 132 112 130 C 90 126 72 112 58 92 C 58 86 59 80 60 76 Z" fill="#bce2f2" stroke="#3a332c" stroke-width="3.6"/>',
    '  <path d="M 60 106 C 76 124 96 138 124 148 C 118 158 108 162 98 160 C 82 156 70 144 62 126 C 60 118 60 112 60 106 Z" fill="#fae39e" stroke="#3a332c" stroke-width="3.6"/>',
    '  <path d="M 120 26 C 132 40 140 62 140 88 C 140 112 134 140 126 162" fill="none" stroke="#ffe9b8" stroke-width="4"/>',
    '  ' + sparkle(158, 34, 5),
    '  ' + sparkle(42, 148, 4.2),
    '</g>'
  ].join('');

  /* =========================================================
     角 — 大きな角の生えた動物の頭（甲骨文「角」の角の形に一致）
     ========================================================= */
  var TSUNO_SVG = [
    '<g stroke-linecap="round" stroke-linejoin="round">',
    '  <!-- 大きな角（中央上へ） -->',
    '  <path d="M 100 10 C 108 46 114 84 122 122 C 126 138 132 152 140 162 C 128 168 114 166 104 156 C 100 132 94 108 88 82 C 82 56 84 32 100 10 Z" fill="#fae39e" stroke="#3a332c" stroke-width="5.2"/>',
    '  <path d="M 98 26 C 102 52 110 86 118 118 C 122 136 128 150 134 158" fill="none" stroke="#fff6e8" stroke-width="4"/>',
    '  <path d="M 88 92 C 96 98 106 100 116 98" fill="none" stroke="#b58524" stroke-width="3.4"/>',
    '  <path d="M 84 116 C 94 124 108 126 122 122" fill="none" stroke="#b58524" stroke-width="3.4"/>',
    '  <!-- 動物の頭（下部） -->',
    '  <path d="M 62 148 C 56 132 64 120 78 124 C 84 116 96 112 104 118 C 114 112 132 118 138 130 C 148 128 152 144 142 154 C 138 172 122 186 100 186 C 78 186 64 170 62 148 Z" fill="#d4ab82" stroke="#3a332c" stroke-width="5"/>',
    '  <path d="M 78 142 C 86 136 96 136 102 142 C 108 136 118 138 124 144" fill="none" stroke="#6b4527" stroke-width="3.6"/>',
    '  <circle cx="82" cy="152" r="5.5" fill="#3a332c"/><circle cx="80.5" cy="150.5" r="2" fill="#fff6e8"/>',
    '  <circle cx="120" cy="152" r="5.5" fill="#3a332c"/><circle cx="118.5" cy="150.5" r="2" fill="#fff6e8"/>',
    '  <ellipse cx="100" cy="172" rx="20" ry="12" fill="#f4dec2" stroke="#3a332c" stroke-width="4.4"/>',
    '  <ellipse cx="92" cy="171" rx="4" ry="5" fill="#6b4527"/><ellipse cx="108" cy="171" rx="4" ry="5" fill="#6b4527"/>',
    '  <ellipse cx="68" cy="138" rx="9" ry="6" transform="rotate(-30 68 138)" fill="#d4ab82" stroke="#3a332c" stroke-width="4"/>',
    '  <ellipse cx="136" cy="132" rx="9" ry="6" transform="rotate(28 136 132)" fill="#d4ab82" stroke="#3a332c" stroke-width="4"/>',
    '  <path d="M 76 128 C 90 120 112 120 126 130" fill="none" stroke="#b58524" stroke-width="4.2"/>',
    '  ' + sparkle(146, 56, 4.4),
    '</g>'
  ].join('');

  /* =========================================================
     牛 — 角を左右に立てた牛の顔（甲骨文「牛」の角・顔の縦線に一致）
     ========================================================= */
  var USHI_SVG = [
    '<g stroke-linecap="round" stroke-linejoin="round">',
    '  <!-- 左右に立つ角 -->',
    '  <path d="M 74 70 C 62 48 56 30 60 14 C 66 10 72 14 74 22 C 78 40 84 56 92 68 Z" fill="#fae39e" stroke="#3a332c" stroke-width="5"/>',
    '  <path d="M 126 70 C 138 48 144 30 140 14 C 134 10 128 14 126 22 C 122 40 116 56 108 68 Z" fill="#fae39e" stroke="#3a332c" stroke-width="5"/>',
    '  <path d="M 66 22 C 66 38 70 54 80 66" fill="none" stroke="#fff6e8" stroke-width="3.4"/>',
    '  <path d="M 134 22 C 134 38 130 54 120 66" fill="none" stroke="#fff6e8" stroke-width="3.4"/>',
    '  <!-- 耳 -->',
    '  <path d="M 52 98 C 36 88 30 104 40 118 C 46 124 56 122 62 114 Z" fill="#9e6d43" stroke="#3a332c" stroke-width="4.8"/>',
    '  <path d="M 148 98 C 164 88 170 104 160 118 C 154 124 144 122 138 114 Z" fill="#9e6d43" stroke="#3a332c" stroke-width="4.8"/>',
    '  <!-- 頭（正面） -->',
    '  <path d="M 68 64 C 64 92 62 118 68 140 C 76 162 92 178 100 186 C 108 178 124 162 132 140 C 138 118 136 92 132 64 C 118 54 82 54 68 64 Z" fill="#9e6d43" stroke="#3a332c" stroke-width="5.4"/>',
    '  <path d="M 86 62 C 88 92 88 118 84 142" fill="none" stroke="#6b4527" stroke-width="3.6"/>',
    '  <path d="M 114 62 C 112 92 112 118 116 142" fill="none" stroke="#6b4527" stroke-width="3.6"/>',
    '  <path d="M 100 58 C 100 88 100 112 100 134" fill="none" stroke="#fae39e" stroke-width="5"/>',
    '  <!-- 目 -->',
    '  <circle cx="82" cy="104" r="7" fill="#fff6e8" stroke="#3a332c" stroke-width="3.4"/><circle cx="83" cy="105" r="3.6" fill="#3a332c"/>',
    '  <circle cx="118" cy="104" r="7" fill="#fff6e8" stroke="#3a332c" stroke-width="3.4"/><circle cx="117" cy="105" r="3.6" fill="#3a332c"/>',
    '  <!-- 鼻ずら -->',
    '  <ellipse cx="100" cy="150" rx="27" ry="20" fill="#f4dec2" stroke="#3a332c" stroke-width="4.8"/>',
    '  <ellipse cx="90" cy="148" rx="4.4" ry="5.4" fill="#6b4527"/><ellipse cx="110" cy="148" rx="4.4" ry="5.4" fill="#6b4527"/>',
    '  <path d="M 88 162 C 96 166 104 166 112 162" fill="none" stroke="#3a332c" stroke-width="3.2"/>',
    '  ' + sparkle(160, 64, 4.2),
    '</g>'
  ].join('');

  /* =========================================================
     鳥 — くちばしと羽、とまる足の小鳥（甲骨文「鳥」の横向きの姿勢に一致）
     ========================================================= */
  var TORI_SVG = [
    '<g stroke-linecap="round" stroke-linejoin="round">',
    '  <!-- 尾羽 -->',
    '  <path d="M 92 138 C 82 156 74 170 70 184 C 82 180 92 172 100 160 C 104 172 112 180 122 184 C 122 166 116 146 108 132 Z" fill="#357396" stroke="#3a332c" stroke-width="4.8"/>',
    '  <!-- 足 -->',
    '  <path d="M 86 172 C 86 180 84 184 80 186 M 86 180 C 92 184 98 184 102 180" fill="none" stroke="#b58524" stroke-width="4"/>',
    '  <path d="M 112 170 C 112 178 112 182 108 185 M 112 178 C 118 182 124 182 128 178" fill="none" stroke="#b58524" stroke-width="4"/>',
    '  <!-- 体 -->',
    '  <path d="M 82 48 C 66 54 56 70 58 90 C 62 92 66 92 70 88 C 66 106 68 128 78 144 C 86 156 100 162 114 158 C 130 152 140 134 138 112 C 136 98 128 86 120 78 C 124 66 118 54 104 48 C 96 44 88 44 82 48 Z" fill="#5fa8cc" stroke="#3a332c" stroke-width="5.2"/>',
    '  <!-- おなか -->',
    '  <path d="M 76 104 C 74 122 80 140 94 150 C 104 154 114 152 122 144 C 122 128 118 114 110 104 C 100 96 86 96 76 104 Z" fill="#fff6e8" stroke="#3a332c" stroke-width="4.2"/>',
    '  <!-- 翼 -->',
    '  <path d="M 104 84 C 118 86 130 96 134 112 C 122 120 108 118 98 108 C 96 100 98 90 104 84 Z" fill="#357396" stroke="#3a332c" stroke-width="4.4"/>',
    '  <path d="M 108 94 C 116 98 122 104 124 112" fill="none" stroke="#9fc3e0" stroke-width="3"/>',
    '  <!-- 頭 -->',
    '  <circle cx="88" cy="62" r="26" fill="#5fa8cc" stroke="#3a332c" stroke-width="5.2"/>',
    '  <!-- 冠羽 -->',
    '  <path d="M 92 40 C 98 28 110 24 120 28 C 112 34 106 40 102 48 Z" fill="#357396" stroke="#3a332c" stroke-width="4.4"/>',
    '  <!-- くちばし -->',
    '  <path d="M 64 58 C 50 58 42 64 38 70 C 48 74 58 74 68 70 Z" fill="#e8b84b" stroke="#3a332c" stroke-width="4.6"/>',
    '  <path d="M 42 70 C 52 70 60 70 68 68" fill="none" stroke="#b58524" stroke-width="2.8"/>',
    '  <!-- 目 -->',
    '  <circle cx="82" cy="56" r="8.5" fill="#fff6e8" stroke="#3a332c" stroke-width="3.4"/>',
    '  <circle cx="80" cy="57" r="4.4" fill="#3a332c"/><circle cx="78.5" cy="55.5" r="1.6" fill="#fff6e8"/>',
    '  <ellipse cx="96" cy="72" rx="7" ry="4.4" fill="#f8b195" opacity="0.85"/>',
    '  ' + sparkle(146, 40, 4.2),
    '</g>'
  ].join('');

  /* =========================================================
     肉 — 骨つきの肉の切り身（甲骨文「肉」の縦長の切り身の形に一致）
     ========================================================= */
  var NIKU_SVG = [
    '<g stroke-linecap="round" stroke-linejoin="round">',
    '  <!-- 脂肪の縁 -->',
    '  <path d="M 98 16 C 122 20 134 46 132 78 C 130 112 122 146 110 170 C 104 182 92 188 82 182 C 82 164 80 148 82 132 C 76 128 70 118 72 106 C 74 96 82 90 88 86 C 86 62 86 40 90 26 C 92 20 95 16 98 16 Z" fill="#fff6e8" stroke="#3a332c" stroke-width="5"/>',
    '  <!-- 赤身 -->',
    '  <path d="M 99 30 C 114 36 122 56 122 80 C 122 108 114 138 104 160 C 100 168 94 172 88 170 C 88 154 88 140 90 126 C 84 122 80 114 82 106 C 84 98 90 94 96 92 C 94 70 94 48 97 36 Z" fill="#e88c8c" stroke="#3a332c" stroke-width="4.2"/>',
    '  <!-- 赤身の陰影 -->',
    '  <path d="M 118 54 C 121 78 119 104 110 130 C 104 146 98 156 92 162 C 101 158 109 146 115 128 C 123 104 125 78 119 56 Z" fill="#c45c5c" opacity="0.55"/>',
    '  <!-- サシ（脂の筋） -->',
    '  <path d="M 104 44 C 108 58 108 76 106 92" fill="none" stroke="#fad0d0" stroke-width="4"/>',
    '  <path d="M 96 102 C 102 116 102 132 98 148" fill="none" stroke="#fad0d0" stroke-width="4"/>',
    '  <path d="M 100 60 C 104 68 104 78 103 86" fill="none" stroke="#fad0d0" stroke-width="2.8"/>',
    '  <!-- 骨 -->',
    '  <circle cx="102" cy="104" r="14" fill="#fff6e8" stroke="#3a332c" stroke-width="4.4"/>',
    '  <path d="M 98 114 C 94 128 92 142 94 156 C 96 162 104 162 108 156 C 110 140 110 126 108 114 Z" fill="#fff6e8" stroke="#3a332c" stroke-width="4.4"/>',
    '  <circle cx="96" cy="100" r="3" fill="#d6b692"/><circle cx="108" cy="108" r="2.6" fill="#d6b692"/>',
    '  <!-- ハイライト -->',
    '  <path d="M 97 38 C 92 58 92 76 94 88" fill="none" stroke="#f8b195" stroke-width="3.4"/>',
    '  <!-- 添えのハーブ -->',
    '  <path d="M 136 160 C 144 154 152 148 156 138 C 146 142 138 150 134 158 Z" fill="#68a365" stroke="#3a332c" stroke-width="3.6"/>',
    '  <path d="M 132 150 C 136 144 140 140 146 138 C 142 146 138 152 134 156 Z" fill="#68a365" stroke="#3a332c" stroke-width="3.2"/>',
    '  ' + sparkle(146, 60, 4.4),
    '  ' + sparkle(62, 142, 3.8),
    '</g>'
  ].join('');

  /* =========================================================
     毛 — ふさふさと生えた毛の束（金文「毛」の5房の毛流れに一致）
     ========================================================= */
  var KE_SVG = [
    '<g stroke-linecap="round" stroke-linejoin="round">',
    '  <!-- 奥の毛束 -->',
    '  <path d="M 96 174 C 72 168 48 150 42 118 C 40 102 48 90 60 88 C 58 108 68 128 88 142 Z" fill="#d4ab82" stroke="#3a332c" stroke-width="4.8"/>',
    '  <path d="M 104 174 C 128 168 152 150 158 118 C 160 102 152 90 140 88 C 142 108 132 128 112 142 Z" fill="#d4ab82" stroke="#3a332c" stroke-width="4.8"/>',
    '  <!-- 上の二房 -->',
    '  <path d="M 100 168 C 78 140 56 108 48 74 C 44 56 48 42 58 34 C 68 48 72 66 78 84 C 84 102 92 118 104 130 Z" fill="#e8b84b" stroke="#3a332c" stroke-width="4.8"/>',
    '  <path d="M 100 168 C 122 140 144 108 152 74 C 156 56 152 42 142 34 C 132 48 128 66 122 84 C 116 102 108 118 96 130 Z" fill="#e8b84b" stroke="#3a332c" stroke-width="4.8"/>',
    '  <!-- 中央の長い毛 -->',
    '  <path d="M 100 184 C 82 158 76 126 80 96 C 82 66 88 40 100 16 C 112 40 118 66 120 96 C 124 126 118 158 100 184 Z" fill="#fae39e" stroke="#3a332c" stroke-width="5.2"/>',
    '  <path d="M 100 168 C 92 144 88 118 90 92 C 92 66 96 44 100 30" fill="none" stroke="#fff6e8" stroke-width="4"/>',
    '  <!-- 毛流れの線 -->',
    '  <path d="M 62 62 C 66 90 82 124 96 146" fill="none" stroke="#b58524" stroke-width="3.2"/>',
    '  <path d="M 138 62 C 134 90 118 124 104 146" fill="none" stroke="#b58524" stroke-width="3.2"/>',
    '  <path d="M 52 116 C 68 132 82 144 94 152" fill="none" stroke="#9e6d43" stroke-width="3"/>',
    '  <path d="M 148 116 C 132 132 118 144 106 152" fill="none" stroke="#9e6d43" stroke-width="3"/>',
    '  <!-- 根元を結ぶ赤いひも -->',
    '  <path d="M 82 164 C 94 170 106 170 118 164 L 120 178 C 108 184 92 184 80 178 Z" fill="#e36846" stroke="#3a332c" stroke-width="4.4"/>',
    '  <path d="M 86 171 C 96 175 104 175 114 171" fill="none" stroke="#f8b195" stroke-width="3"/>',
    '  <path d="M 116 176 C 126 182 132 182 136 178 C 128 174 124 170 122 166 Z" fill="#e36846" stroke="#3a332c" stroke-width="3.8"/>',
    '  ' + sparkle(160, 48, 4),
    '  ' + sparkle(38, 100, 3.6),
    '</g>'
  ].join('');

  /* =========================================================
     科 — 稲の株（禾）と、はかる升（斗）（小篆「科」の左右構成に一致）
     ========================================================= */
  var KA_SVG = [
    '<g stroke-linecap="round" stroke-linejoin="round">',
    '  <!-- 稲の株（禾） -->',
    '  <path d="M 62 186 C 62 154 62 120 62 88 C 62 64 56 44 42 32 C 52 30 66 34 76 48 C 78 58 78 68 78 80 C 80 116 82 152 84 186 Z" fill="#68a365" stroke="#3a332c" stroke-width="5"/>',
    '  <path d="M 42 32 C 34 48 34 68 44 84 C 52 76 54 58 52 44 C 50 38 46 34 42 32 Z" fill="#e8b84b" stroke="#3a332c" stroke-width="4.6"/>',
    '  <ellipse cx="42" cy="50" rx="6" ry="4.4" transform="rotate(-24 42 50)" fill="#fae39e" stroke="#3a332c" stroke-width="3"/>',
    '  <ellipse cx="44" cy="62" rx="6" ry="4.4" transform="rotate(-10 44 62)" fill="#fae39e" stroke="#3a332c" stroke-width="3"/>',
    '  <ellipse cx="48" cy="74" rx="5.6" ry="4.2" transform="rotate(14 48 74)" fill="#fae39e" stroke="#3a332c" stroke-width="3"/>',
    '  <path d="M 76 68 C 90 58 100 44 104 28 C 112 34 112 50 102 64 C 94 74 86 78 76 80 Z" fill="#68a365" stroke="#3a332c" stroke-width="4.4"/>',
    '  <path d="M 66 112 C 50 108 38 98 30 84 C 42 82 58 88 68 100 Z" fill="#68a365" stroke="#3a332c" stroke-width="4.4"/>',
    '  <path d="M 78 132 C 92 132 104 126 114 116 C 110 130 98 140 82 142 Z" fill="#68a365" stroke="#3a332c" stroke-width="4.4"/>',
    '  <path d="M 70 186 C 68 150 68 112 70 78" fill="none" stroke="#b5dcb0" stroke-width="3.4"/>',
    '  <!-- はかりの升（斗） -->',
    '  <path d="M 112 58 C 126 52 146 54 154 64 C 154 84 150 104 140 116 C 128 122 118 118 112 110 C 112 92 110 74 112 58 Z" fill="#9e6d43" stroke="#3a332c" stroke-width="5"/>',
    '  <path d="M 114 58 C 126 52 144 54 152 64 C 144 72 128 72 114 66 Z" fill="#fae39e" stroke="#3a332c" stroke-width="3.6"/>',
    '  <ellipse cx="124" cy="62" rx="4.4" ry="2.6" transform="rotate(-14 124 62)" fill="#fff6e8" stroke="#3a332c" stroke-width="2.2"/>',
    '  <ellipse cx="133" cy="60" rx="4.4" ry="2.6" transform="rotate(10 133 60)" fill="#fff6e8" stroke="#3a332c" stroke-width="2.2"/>',
    '  <ellipse cx="139" cy="65" rx="4.2" ry="2.4" transform="rotate(26 139 65)" fill="#fff6e8" stroke="#3a332c" stroke-width="2.2"/>',
    '  <ellipse cx="127" cy="67" rx="4.2" ry="2.4" transform="rotate(-6 127 67)" fill="#fff6e8" stroke="#3a332c" stroke-width="2.2"/>',
    '  <path d="M 118 82 C 128 82 140 84 148 90 M 118 96 C 128 96 138 98 144 102" fill="none" stroke="#6b4527" stroke-width="3.2"/>',
    '  <!-- 斗の長い柄 -->',
    '  <path d="M 138 112 C 144 134 144 158 136 186 L 148 186 C 156 158 156 132 148 108 Z" fill="#9e6d43" stroke="#3a332c" stroke-width="4.8"/>',
    '  <path d="M 144 120 C 148 142 148 162 142 180" fill="none" stroke="#d4ab82" stroke-width="3.2"/>',
    '  <!-- こぼれる米粒 -->',
    '  <ellipse cx="104" cy="120" rx="6" ry="4" transform="rotate(-28 104 120)" fill="#fae39e" stroke="#3a332c" stroke-width="3"/>',
    '  <ellipse cx="92" cy="146" rx="6" ry="4" transform="rotate(24 92 146)" fill="#fae39e" stroke="#3a332c" stroke-width="3"/>',
    '  ' + sparkle(164, 44, 4.2),
    '</g>'
  ].join('');

  /* =========================================================
     茶 — 茶の若芽と茶の木（小篆「荼」の艹＋余＋木の構成に一致）
     ========================================================= */
  var CHA_SVG = [
    '<g stroke-linecap="round" stroke-linejoin="round">',
    '  <!-- 上の二つの若芽（艹） -->',
    '  <path d="M 58 58 C 54 44 54 32 58 20 C 62 32 64 44 66 56 C 68 42 74 32 82 24 C 82 38 78 50 70 60 Z" fill="#68a365" stroke="#3a332c" stroke-width="4.6"/>',
    '  <path d="M 118 56 C 118 42 122 30 130 20 C 132 32 130 44 126 56 C 132 44 142 36 152 32 C 148 44 140 54 128 60 Z" fill="#68a365" stroke="#3a332c" stroke-width="4.6"/>',
    '  <!-- 屋根のように広がる茶葉 -->',
    '  <path d="M 100 62 C 76 68 48 86 26 112 C 48 116 76 106 100 88 C 124 106 152 116 174 112 C 152 86 124 68 100 62 Z" fill="#68a365" stroke="#3a332c" stroke-width="5"/>',
    '  <path d="M 100 72 C 80 80 58 92 40 106" fill="none" stroke="#b5dcb0" stroke-width="3.2"/>',
    '  <path d="M 100 72 C 120 80 142 92 160 106" fill="none" stroke="#b5dcb0" stroke-width="3.2"/>',
    '  <path d="M 100 62 C 100 76 100 86 100 94" fill="none" stroke="#3f7340" stroke-width="3.4"/>',
    '  <!-- 茶の木の幹と枝 -->',
    '  <path d="M 100 92 C 98 120 98 152 100 186 L 112 186 C 112 152 112 120 114 92 Z" fill="#9e6d43" stroke="#3a332c" stroke-width="5"/>',
    '  <path d="M 100 128 C 82 120 64 120 50 128 C 64 138 84 140 100 136 Z" fill="#68a365" stroke="#3a332c" stroke-width="4.4"/>',
    '  <path d="M 112 132 C 130 122 150 122 164 130 C 150 142 130 144 112 140 Z" fill="#68a365" stroke="#3a332c" stroke-width="4.4"/>',
    '  <path d="M 100 108 C 100 136 100 162 102 180" fill="none" stroke="#d4ab82" stroke-width="3.2"/>',
    '  <!-- 茶の花 -->',
    '  <g transform="translate(74 104)">',
    '    <circle cx="0" cy="-7" r="6" fill="#fff6e8" stroke="#3a332c" stroke-width="3"/>',
    '    <circle cx="7" cy="2" r="6" fill="#fff6e8" stroke="#3a332c" stroke-width="3"/>',
    '    <circle cx="-7" cy="2" r="6" fill="#fff6e8" stroke="#3a332c" stroke-width="3"/>',
    '    <circle cx="0" cy="3" r="4" fill="#e8b84b" stroke="#3a332c" stroke-width="2.6"/>',
    '  </g>',
    '  <g transform="translate(134 100)">',
    '    <circle cx="0" cy="-7" r="6" fill="#fff6e8" stroke="#3a332c" stroke-width="3"/>',
    '    <circle cx="7" cy="2" r="6" fill="#fff6e8" stroke="#3a332c" stroke-width="3"/>',
    '    <circle cx="-7" cy="2" r="6" fill="#fff6e8" stroke="#3a332c" stroke-width="3"/>',
    '    <circle cx="0" cy="3" r="4" fill="#e8b84b" stroke="#3a332c" stroke-width="2.6"/>',
    '  </g>',
    '  <!-- 根 -->',
    '  <path d="M 92 186 C 82 178 74 172 64 170 M 110 186 C 120 178 128 172 138 170" fill="none" stroke="#6b4527" stroke-width="4"/>',
    '  ' + sparkle(160, 40, 4.2),
    '</g>'
  ].join('');

  /* =========================================================
     麦 — 穂と葉・根を描いた麦（甲骨文「麥」の穂・葉・根の形に一致）
     ========================================================= */
  var MUGI_SVG = [
    '<g stroke-linecap="round" stroke-linejoin="round">',
    '  <!-- 麦の穂（上部） -->',
    '  <path d="M 100 14 C 94 34 94 58 98 82 C 102 86 108 86 112 82 C 116 58 116 34 110 14 C 106 10 104 10 100 14 Z" fill="#fae39e" stroke="#3a332c" stroke-width="5"/>',
    '  <g fill="#e8b84b" stroke="#3a332c" stroke-width="3.4">',
    '    <ellipse cx="92" cy="34" rx="10" ry="6" transform="rotate(-32 92 34)"/>',
    '    <ellipse cx="110" cy="34" rx="10" ry="6" transform="rotate(32 110 34)"/>',
    '    <ellipse cx="91" cy="52" rx="10" ry="6" transform="rotate(-32 91 52)"/>',
    '    <ellipse cx="110" cy="52" rx="10" ry="6" transform="rotate(32 110 52)"/>',
    '    <ellipse cx="92" cy="70" rx="10" ry="6" transform="rotate(-28 92 70)"/>',
    '    <ellipse cx="110" cy="70" rx="10" ry="6" transform="rotate(28 110 70)"/>',
    '  </g>',
    '  <!-- 芒（のぎ） -->',
    '  <path d="M 100 18 C 92 8 82 6 72 10 M 102 18 C 110 8 122 6 132 10" fill="none" stroke="#b58524" stroke-width="3.4"/>',
    '  <!-- 茎 -->',
    '  <path d="M 98 84 C 98 110 99 142 99 170 L 108 170 C 108 142 108 110 109 84 Z" fill="#68a365" stroke="#3a332c" stroke-width="4.8"/>',
    '  <!-- 左右に垂れる葉 -->',
    '  <path d="M 100 98 C 82 92 62 84 44 66 C 62 66 82 74 100 88 Z" fill="#68a365" stroke="#3a332c" stroke-width="4.6"/>',
    '  <path d="M 106 104 C 124 96 144 88 160 74 C 146 92 128 104 106 112 Z" fill="#68a365" stroke="#3a332c" stroke-width="4.6"/>',
    '  <!-- 根 -->',
    '  <path d="M 100 166 C 86 174 74 180 62 184 C 76 170 88 166 100 162 Z" fill="#9e6d43" stroke="#3a332c" stroke-width="4.2"/>',
    '  <path d="M 106 166 C 120 174 132 180 144 184 C 130 170 118 166 106 162 Z" fill="#9e6d43" stroke="#3a332c" stroke-width="4.2"/>',
    '  <path d="M 104 116 C 104 138 104 156 104 168" fill="none" stroke="#b5dcb0" stroke-width="3"/>',
    '  ' + sparkle(160, 40, 4.2),
    '  ' + sparkle(40, 116, 3.6),
    '</g>'
  ].join('');

  /* =========================================================
     米 — 四方に散る米の実（甲骨文「米」の斜めの軸と6粒に一致）
     ========================================================= */
  var KOME_SVG = [
    '<g stroke-linecap="round" stroke-linejoin="round">',
    '  <!-- 稲穂の軸（左下から右上へ） -->',
    '  <path d="M 48 168 C 66 140 94 106 128 70 C 138 58 146 46 150 36 C 154 42 152 56 144 70 C 104 122 96 136 68 166 Z" fill="#68a365" stroke="#3a332c" stroke-width="4.8"/>',
    '  <path d="M 60 154 C 82 128 108 98 138 66" fill="none" stroke="#b5dcb0" stroke-width="3.2"/>',
    '  <!-- 米の実（四方に散る6粒） -->',
    '  <g fill="#fae39e" stroke="#3a332c" stroke-width="4.2">',
    '    <ellipse cx="72" cy="54" rx="11" ry="16" transform="rotate(-18 72 54)"/>',
    '    <ellipse cx="102" cy="36" rx="10" ry="15" transform="rotate(12 102 36)"/>',
    '    <ellipse cx="134" cy="28" rx="10" ry="15" transform="rotate(30 134 28)"/>',
    '    <ellipse cx="62" cy="136" rx="10" ry="15" transform="rotate(-22 62 136)"/>',
    '    <ellipse cx="88" cy="152" rx="10" ry="15" transform="rotate(-44 88 152)"/>',
    '    <ellipse cx="124" cy="146" rx="10" ry="15" transform="rotate(22 124 146)"/>',
    '  </g>',
    '  <path d="M 69 46 C 68 52 68 58 70 64" fill="none" stroke="#fff6e8" stroke-width="3"/>',
    '  <path d="M 100 28 C 99 34 100 40 102 46" fill="none" stroke="#fff6e8" stroke-width="3"/>',
    '  <path d="M 132 20 C 132 26 134 32 136 36" fill="none" stroke="#fff6e8" stroke-width="3"/>',
    '  <!-- 葉 -->',
    '  <path d="M 54 160 C 40 162 28 154 22 140 C 36 140 50 146 60 154 Z" fill="#68a365" stroke="#3a332c" stroke-width="4.4"/>',
    '  <path d="M 78 170 C 86 176 98 178 110 176 C 102 186 86 186 76 178 Z" fill="#68a365" stroke="#3a332c" stroke-width="4.4"/>',
    '  ' + sparkle(162, 104, 4.4),
    '</g>'
  ].join('');

  /* =========================================================
     番 — 獣の足あとと見張り番の田（金文「番」の上部の足あと＋田に一致）
     ========================================================= */
  var BAN_SVG = [
    '<g stroke-linecap="round" stroke-linejoin="round">',
    '  <!-- 獣の足あと（上・肉球と4本の指） -->',
    '  <path d="M 76 84 C 74 68 88 56 102 58 C 120 60 134 74 132 92 C 130 108 116 116 100 114 C 84 112 72 100 76 84 Z" fill="#6b4527" stroke="#3a332c" stroke-width="4.8"/>',
    '  <path d="M 86 86 C 86 76 94 68 104 68 C 114 70 122 78 122 88" fill="none" stroke="#9e6d43" stroke-width="3.4"/>',
    '  <ellipse cx="52" cy="64" rx="11" ry="7" transform="rotate(-38 52 64)" fill="#6b4527" stroke="#3a332c" stroke-width="4"/>',
    '  <ellipse cx="74" cy="40" rx="11" ry="7" transform="rotate(-16 74 40)" fill="#6b4527" stroke="#3a332c" stroke-width="4"/>',
    '  <ellipse cx="104" cy="32" rx="11" ry="7" transform="rotate(4 104 32)" fill="#6b4527" stroke="#3a332c" stroke-width="4"/>',
    '  <ellipse cx="132" cy="44" rx="11" ry="7" transform="rotate(26 132 44)" fill="#6b4527" stroke="#3a332c" stroke-width="4"/>',
    '  <!-- 爪のあと -->',
    '  <path d="M 42 54 C 38 48 34 44 30 42 M 68 28 C 66 22 66 18 66 14 M 108 20 C 110 14 112 10 116 8 M 144 36 C 148 32 152 30 156 28" fill="none" stroke="#6b4527" stroke-width="3.4"/>',
    '  <!-- 見張り番をする田んぼ -->',
    '  <rect x="76" y="102" width="92" height="82" rx="16" fill="#b5dcb0" stroke="#3a332c" stroke-width="5"/>',
    '  <rect x="84" y="110" width="34" height="30" rx="7" fill="#5fa8cc" stroke="#3a332c" stroke-width="3.6"/>',
    '  <rect x="126" y="110" width="34" height="30" rx="7" fill="#5fa8cc" stroke="#3a332c" stroke-width="3.6"/>',
    '  <rect x="84" y="146" width="34" height="30" rx="7" fill="#5fa8cc" stroke="#3a332c" stroke-width="3.6"/>',
    '  <rect x="126" y="146" width="34" height="30" rx="7" fill="#5fa8cc" stroke="#3a332c" stroke-width="3.6"/>',
    '  <!-- 稲の芽 -->',
    '  <g stroke="#3f7340" stroke-width="3.2" fill="none">',
    '    <path d="M 96 128 C 96 120 98 116 102 112 M 96 128 C 92 122 90 118 88 116"/>',
    '    <path d="M 138 128 C 138 120 140 116 144 112 M 138 128 C 134 122 132 118 130 116"/>',
    '    <path d="M 96 164 C 96 156 98 152 102 148 M 96 164 C 92 158 90 154 88 152"/>',
    '    <path d="M 138 164 C 138 156 140 152 144 148 M 138 164 C 134 158 132 154 130 152"/>',
    '  </g>',
    '  <!-- 小さな足あと -->',
    '  <circle cx="60" cy="112" r="5" fill="#6b4527" stroke="#3a332c" stroke-width="3"/>',
    '  <circle cx="70" cy="128" r="4.4" fill="#6b4527" stroke="#3a332c" stroke-width="3"/>',
    '  <circle cx="52" cy="140" r="4" fill="#6b4527" stroke="#3a332c" stroke-width="3"/>',
    '  ' + sparkle(166, 110, 4),
    '</g>'
  ].join('');

  /* =========================================================
     食 — ふたのある高坏に盛った食べ物（甲骨文「食」の屋根形と器に一致）
     ========================================================= */
  var SHOKU_SVG = [
    '<g stroke-linecap="round" stroke-linejoin="round">',
    '  <!-- ふた（屋根形） -->',
    '  <path d="M 100 12 C 88 32 72 56 58 80 C 76 86 124 86 142 80 C 128 56 112 32 100 12 Z" fill="#e36846" stroke="#3a332c" stroke-width="5.2"/>',
    '  <path d="M 100 22 C 90 40 78 58 68 74" fill="none" stroke="#f8b195" stroke-width="4"/>',
    '  <circle cx="100" cy="20" r="7" fill="#e8b84b" stroke="#3a332c" stroke-width="4"/>',
    '  <path d="M 62 80 C 82 86 118 86 138 80" fill="none" stroke="#b34224" stroke-width="3.4"/>',
    '  <!-- 器のふたの縁 -->',
    '  <rect x="58" y="80" width="84" height="12" rx="6" fill="#f4dec2" stroke="#3a332c" stroke-width="4.6"/>',
    '  <!-- 食べ物（ごはんの山とおにぎり） -->',
    '  <path d="M 66 104 C 72 86 88 80 100 80 C 112 80 128 86 134 104 Z" fill="#fae39e" stroke="#3a332c" stroke-width="4.4"/>',
    '  <path d="M 100 74 C 108 74 120 90 120 102 L 80 102 C 80 90 92 74 100 74 Z" fill="#fff6e8" stroke="#3a332c" stroke-width="4.2"/>',
    '  <rect x="91" y="92" width="18" height="11" rx="3" fill="#3f7340" stroke="#3a332c" stroke-width="3"/>',
    '  <circle cx="94" cy="86" r="2.6" fill="#3a332c"/><circle cx="106" cy="86" r="2.6" fill="#3a332c"/>',
    '  <path d="M 96 91 C 99 93 101 93 104 91" fill="none" stroke="#3a332c" stroke-width="2.4"/>',
    '  <!-- 器の本体 -->',
    '  <path d="M 68 100 C 60 122 66 148 86 160 L 114 160 C 134 148 140 122 132 100 C 112 106 88 106 68 100 Z" fill="#5fa8cc" stroke="#3a332c" stroke-width="5.2"/>',
    '  <path d="M 74 114 C 86 120 114 120 126 114" fill="none" stroke="#bce2f2" stroke-width="3.6"/>',
    '  <path d="M 78 132 C 88 138 112 138 122 132" fill="none" stroke="#357396" stroke-width="3.4"/>',
    '  <!-- 台の軸 -->',
    '  <path d="M 88 160 C 86 168 82 174 74 180 L 126 180 C 118 174 114 168 112 160 Z" fill="#9e6d43" stroke="#3a332c" stroke-width="4.8"/>',
    '  <path d="M 66 180 C 84 184 116 184 134 180 C 130 188 70 188 66 180 Z" fill="#9e6d43" stroke="#3a332c" stroke-width="4.2"/>',
    '  <path d="M 94 164 C 94 172 92 178 88 182" fill="none" stroke="#d4ab82" stroke-width="3"/>',
    '  <!-- 湯気 -->',
    '  <path d="M 46 46 C 42 38 46 30 52 26 M 154 46 C 158 38 154 30 148 26" fill="none" stroke="#8e9aa3" stroke-width="3.4"/>',
    '  ' + sparkle(166, 66, 4.2),
    '</g>'
  ].join('');

  /* =========================================================
     里 — 田んぼと土のむら（金文「里」の田＋土の形に一致）
     ========================================================= */
  var SATO_SVG = [
    '<g stroke-linecap="round" stroke-linejoin="round">',
    '  <!-- 田んぼ（上部） -->',
    '  <path d="M 46 22 C 46 16 52 12 62 12 L 142 12 C 152 12 158 18 158 26 L 156 78 C 156 88 150 94 140 94 L 60 94 C 50 94 44 88 44 78 Z" fill="#b5dcb0" stroke="#3a332c" stroke-width="5.2"/>',
    '  <rect x="56" y="24" width="38" height="26" rx="7" fill="#5fa8cc" stroke="#3a332c" stroke-width="3.8"/>',
    '  <rect x="106" y="24" width="38" height="26" rx="7" fill="#5fa8cc" stroke="#3a332c" stroke-width="3.8"/>',
    '  <rect x="56" y="58" width="38" height="26" rx="7" fill="#5fa8cc" stroke="#3a332c" stroke-width="3.8"/>',
    '  <rect x="106" y="58" width="38" height="26" rx="7" fill="#5fa8cc" stroke="#3a332c" stroke-width="3.8"/>',
    '  <g stroke="#3f7340" stroke-width="3.2" fill="none">',
    '    <path d="M 72 44 C 72 36 74 32 78 28 M 72 44 C 68 38 66 34 64 32"/>',
    '    <path d="M 122 44 C 122 36 124 32 128 28 M 122 44 C 118 38 116 34 114 32"/>',
    '    <path d="M 72 78 C 72 70 74 66 78 62 M 72 78 C 68 72 66 68 64 66"/>',
    '    <path d="M 122 78 C 122 70 124 66 128 62 M 122 78 C 118 72 116 68 114 66"/>',
    '  </g>',
    '  <!-- 土（下部の台地） -->',
    '  <path d="M 100 92 C 96 108 94 122 96 134 C 82 140 68 152 56 170 C 70 180 86 184 100 184 C 114 184 130 180 144 170 C 132 152 118 140 104 134 C 106 122 104 108 100 92 Z" fill="#9e6d43" stroke="#3a332c" stroke-width="5.2"/>',
    '  <path d="M 100 100 C 99 112 99 124 100 134" fill="none" stroke="#d4ab82" stroke-width="3.6"/>',
    '  <path d="M 74 160 C 82 158 90 156 98 154 M 126 160 C 118 158 110 156 102 154" fill="none" stroke="#6b4527" stroke-width="3.4"/>',
    '  <path d="M 78 172 C 86 174 96 174 104 170" fill="none" stroke="#d4ab82" stroke-width="3.2"/>',
    '  <!-- 草地の芽 -->',
    '  <path d="M 58 168 C 56 160 58 154 62 150 M 58 168 C 64 162 68 160 72 158" fill="none" stroke="#68a365" stroke-width="3.4"/>',
    '  <path d="M 140 166 C 142 158 140 152 136 148 M 140 166 C 134 160 130 158 126 156" fill="none" stroke="#68a365" stroke-width="3.4"/>',
    '  <!-- 小さな家（むら） -->',
    '  <path d="M 116 150 L 132 138 L 148 150 Z" fill="#e36846" stroke="#3a332c" stroke-width="4"/>',
    '  <rect x="120" y="150" width="24" height="20" fill="#f4dec2" stroke="#3a332c" stroke-width="4"/>',
    '  <rect x="128" y="158" width="8" height="12" fill="#9e6d43" stroke="#3a332c" stroke-width="3"/>',
    '  ' + sparkle(172, 44, 4.2),
    '  ' + sparkle(32, 128, 3.6),
    '</g>'
  ].join('');

  /* =========================================================
     兄 — 大きな口をあけて笑うおにいさん（甲骨文「兄」の口＋人に一致）
     ========================================================= */
  var ANI_SVG = [
    '<g stroke-linecap="round" stroke-linejoin="round">',
    '  <!-- からだ（ひざまずく） -->',
    '  <path d="M 76 108 C 66 124 64 146 72 162 C 82 174 98 180 114 178 C 132 176 146 164 146 148 C 146 132 134 116 120 108 Z" fill="#4d7ea8" stroke="#3a332c" stroke-width="5.2"/>',
    '  <path d="M 86 122 C 92 140 108 148 126 146" fill="none" stroke="#9fc3e0" stroke-width="3.6"/>',
    '  <!-- 左右に広げた腕 -->',
    '  <path d="M 72 116 C 56 110 40 112 28 120 L 34 134 C 48 126 62 128 74 136 Z" fill="#4d7ea8" stroke="#3a332c" stroke-width="5"/>',
    '  <path d="M 128 116 C 144 110 160 112 172 120 L 166 134 C 152 126 138 128 126 136 Z" fill="#4d7ea8" stroke="#3a332c" stroke-width="5"/>',
    '  <circle cx="28" cy="126" r="10" fill="#f4dec2" stroke="#3a332c" stroke-width="4.4"/>',
    '  <circle cx="172" cy="126" r="10" fill="#f4dec2" stroke="#3a332c" stroke-width="4.4"/>',
    '  <!-- ひざ・足 -->',
    '  <path d="M 68 158 C 54 156 44 164 42 176 C 46 184 60 186 72 180 C 80 174 80 164 74 158 Z" fill="#4d7ea8" stroke="#3a332c" stroke-width="4.8"/>',
    '  <path d="M 138 156 C 150 154 160 162 162 174 C 158 182 144 184 132 178 C 124 172 126 162 132 156 Z" fill="#4d7ea8" stroke="#3a332c" stroke-width="4.8"/>',
    '  <ellipse cx="42" cy="178" rx="10" ry="6" transform="rotate(-12 42 178)" fill="#f4dec2" stroke="#3a332c" stroke-width="4"/>',
    '  <ellipse cx="162" cy="176" rx="10" ry="6" transform="rotate(12 162 176)" fill="#f4dec2" stroke="#3a332c" stroke-width="4"/>',
    '  <!-- 頭 -->',
    '  <circle cx="100" cy="64" r="42" fill="#f4dec2" stroke="#3a332c" stroke-width="5.2"/>',
    '  <!-- 髪 -->',
    '  <path d="M 62 52 C 64 24 88 12 110 18 C 128 22 140 36 140 56 C 128 48 118 44 108 44 C 96 42 84 46 74 54 C 70 58 66 60 62 52 Z" fill="#3a332c" stroke="#3a332c" stroke-width="3.6"/>',
    '  <!-- 大きな口（あけて笑う） -->',
    '  <path d="M 74 68 C 86 62 114 62 126 68 C 126 92 114 104 100 104 C 86 104 74 92 74 68 Z" fill="#b34224" stroke="#3a332c" stroke-width="4.8"/>',
    '  <path d="M 84 94 C 92 86 108 86 116 94 C 110 102 90 102 84 94 Z" fill="#f8b195" stroke="#3a332c" stroke-width="3"/>',
    '  <!-- 目 -->',
    '  <path d="M 72 58 C 78 52 86 52 92 56" fill="none" stroke="#3a332c" stroke-width="4"/>',
    '  <path d="M 108 56 C 114 52 122 52 128 58" fill="none" stroke="#3a332c" stroke-width="4"/>',
    '  <!-- ほお -->',
    '  <ellipse cx="66" cy="78" rx="7" ry="4.4" fill="#f8b195" opacity="0.85"/>',
    '  <ellipse cx="134" cy="78" rx="7" ry="4.4" fill="#f8b195" opacity="0.85"/>',
    '  <!-- 声のひびき -->',
    '  <path d="M 150 64 C 156 68 160 74 162 82 M 156 50 C 164 56 170 64 174 74" fill="none" stroke="#5fa8cc" stroke-width="4"/>',
    '  ' + sparkle(168, 112, 4),
    '</g>'
  ].join('');

  /* =========================================================
     弟 — 柄に皮のひもを巻きつけた矢（金文「弟」の巻きつけの形に一致）
     ========================================================= */
  var OTOUTO_SVG = [
    '<g stroke-linecap="round" stroke-linejoin="round">',
    '  <!-- やじりの先（石の穂先） -->',
    '  <path d="M 100 10 C 112 22 122 38 124 54 C 116 52 108 50 100 50 C 92 50 84 52 76 54 C 78 38 88 22 100 10 Z" fill="#8e9aa3" stroke="#3a332c" stroke-width="5"/>',
    '  <path d="M 100 20 C 106 30 112 40 114 48" fill="none" stroke="#cbd4db" stroke-width="3.4"/>',
    '  <!-- 矢柄 -->',
    '  <path d="M 94 48 C 96 88 96 136 94 186 L 108 186 C 108 136 108 88 108 48 Z" fill="#9e6d43" stroke="#3a332c" stroke-width="5"/>',
    '  <path d="M 100 56 C 101 92 101 140 100 178" fill="none" stroke="#d4ab82" stroke-width="3.4"/>',
    '  <!-- 巻きつけた皮のひも（上） -->',
    '  <path d="M 70 74 C 84 64 112 64 130 76 C 136 82 130 94 118 94 C 100 88 84 90 72 98 C 62 98 64 82 70 74 Z" fill="#e36846" stroke="#3a332c" stroke-width="4.8"/>',
    '  <path d="M 78 80 C 92 74 108 74 122 82" fill="none" stroke="#f8b195" stroke-width="3"/>',
    '  <!-- 巻きつけた皮のひも（下） -->',
    '  <path d="M 132 108 C 116 98 86 98 66 110 C 60 118 66 132 80 132 C 98 126 116 128 128 136 C 140 134 140 116 132 108 Z" fill="#e36846" stroke="#3a332c" stroke-width="4.8"/>',
    '  <path d="M 124 114 C 108 108 90 108 74 116" fill="none" stroke="#f8b195" stroke-width="3"/>',
    '  <!-- ひもの垂れ -->',
    '  <path d="M 132 92 C 148 100 156 114 154 130 C 146 122 138 114 128 108 Z" fill="#e36846" stroke="#3a332c" stroke-width="4.4"/>',
    '  <path d="M 68 126 C 56 136 52 150 56 164 C 64 152 72 144 80 136 Z" fill="#e36846" stroke="#3a332c" stroke-width="4.4"/>',
    '  <!-- 結び目 -->',
    '  <circle cx="100" cy="98" r="9" fill="#f8b195" stroke="#3a332c" stroke-width="4"/>',
    '  <path d="M 96 98 L 104 98 M 100 94 L 100 102" fill="none" stroke="#3a332c" stroke-width="2.6"/>',
    '  ' + sparkle(160, 56, 4.2),
    '</g>'
  ].join('');

  /* =========================================================
     妹 — リボンをつけた妹と未の若木（甲骨文「妹」の女＋未に一致）
     ========================================================= */
  var IMOUTO_SVG = [
    '<g stroke-linecap="round" stroke-linejoin="round">',
    '  <!-- 未の木（右） -->',
    '  <path d="M 132 186 C 132 150 132 116 134 84 C 134 72 138 60 144 50 C 148 56 146 70 142 84 C 147 78 154 76 158 78 C 156 90 146 100 138 106 C 138 130 138 160 140 186 Z" fill="#9e6d43" stroke="#3a332c" stroke-width="5"/>',
    '  <path d="M 134 92 C 118 84 104 72 96 56 C 112 58 126 68 136 82 Z" fill="#68a365" stroke="#3a332c" stroke-width="4.4"/>',
    '  <path d="M 140 118 C 156 110 170 98 178 82 C 162 84 148 94 138 108 Z" fill="#68a365" stroke="#3a332c" stroke-width="4.4"/>',
    '  <path d="M 134 72 C 126 62 120 48 118 34 C 130 42 138 56 140 70 Z" fill="#68a365" stroke="#3a332c" stroke-width="4.4"/>',
    '  <!-- 木に結んだリボン -->',
    '  <path d="M 122 124 C 112 118 102 120 96 128 C 106 132 116 132 124 130 Z" fill="#e88c8c" stroke="#3a332c" stroke-width="4"/>',
    '  <path d="M 142 124 C 152 118 162 120 168 128 C 158 132 148 132 140 130 Z" fill="#e88c8c" stroke="#3a332c" stroke-width="4"/>',
    '  <circle cx="133" cy="126" r="7" fill="#e88c8c" stroke="#3a332c" stroke-width="4"/>',
    '  <!-- 妹（左・ひざまずく女の子） -->',
    '  <path d="M 68 118 C 54 138 48 158 52 174 C 62 184 86 184 98 174 C 102 156 100 136 92 118 Z" fill="#e88c8c" stroke="#3a332c" stroke-width="5"/>',
    '  <path d="M 70 136 C 66 152 66 164 68 174" fill="none" stroke="#fad0d0" stroke-width="3.4"/>',
    '  <ellipse cx="58" cy="178" rx="11" ry="6" transform="rotate(-10 58 178)" fill="#f4dec2" stroke="#3a332c" stroke-width="4"/>',
    '  <path d="M 68 88 C 62 100 62 116 70 124 C 80 130 94 128 102 120 C 104 106 100 94 92 88 Z" fill="#fad0d0" stroke="#3a332c" stroke-width="4.8"/>',
    '  <path d="M 94 98 C 108 102 120 110 126 118" fill="none" stroke="#3a332c" stroke-width="16"/>',
    '  <path d="M 94 98 C 108 102 120 110 126 118" fill="none" stroke="#f4dec2" stroke-width="9"/>',
    '  <circle cx="128" cy="120" r="8" fill="#f4dec2" stroke="#3a332c" stroke-width="4"/>',
    '  <!-- 頭 -->',
    '  <circle cx="86" cy="66" r="28" fill="#f4dec2" stroke="#3a332c" stroke-width="5"/>',
    '  <!-- 髪とリボン -->',
    '  <path d="M 60 62 C 60 40 76 28 96 32 C 110 36 118 50 114 66 C 108 56 98 52 88 52 C 78 52 70 56 66 66 Z" fill="#3a332c" stroke="#3a332c" stroke-width="3.6"/>',
    '  <path d="M 106 36 C 114 28 128 28 134 34 C 126 40 120 46 118 54 C 112 50 108 44 106 36 Z" fill="#e88c8c" stroke="#3a332c" stroke-width="4"/>',
    '  <path d="M 104 40 C 96 30 84 26 76 28 C 84 36 92 42 100 48 Z" fill="#e88c8c" stroke="#3a332c" stroke-width="4"/>',
    '  <circle cx="108" cy="42" r="6" fill="#fad0d0" stroke="#3a332c" stroke-width="3.4"/>',
    '  <!-- 顔 -->',
    '  <circle cx="78" cy="68" r="3.6" fill="#3a332c"/>',
    '  <circle cx="98" cy="68" r="3.6" fill="#3a332c"/>',
    '  <path d="M 84 78 C 88 82 94 82 98 78" fill="none" stroke="#3a332c" stroke-width="3"/>',
    '  <ellipse cx="72" cy="76" rx="6" ry="4" fill="#f8b195" opacity="0.85"/>',
    '  <ellipse cx="104" cy="76" rx="6" ry="4" fill="#f8b195" opacity="0.85"/>',
    '  ' + sparkle(52, 54, 4),
    '  ' + sparkle(164, 52, 4),
    '</g>'
  ].join('');

  /* =========================================================
     父 — 手でしっかり握った大きな石の斧（甲骨文「父」の手＋斧に一致）
     ========================================================= */
  var CHICHI_SVG = [
    '<g stroke-linecap="round" stroke-linejoin="round">',
    '  <!-- 石斧の刃 -->',
    '  <path d="M 86 16 C 66 22 52 40 52 62 C 66 68 86 70 106 66 C 106 46 100 28 86 16 Z" fill="#8e9aa3" stroke="#3a332c" stroke-width="5.2"/>',
    '  <path d="M 78 28 C 68 36 62 48 62 60" fill="none" stroke="#cbd4db" stroke-width="4"/>',
    '  <path d="M 96 30 C 100 42 100 54 98 64" fill="none" stroke="#5d6870" stroke-width="3.4"/>',
    '  <!-- 柄に結んだ紐 -->',
    '  <path d="M 74 58 C 86 64 102 64 116 58 C 118 66 116 74 110 78 C 98 74 84 74 72 78 C 68 72 68 64 74 58 Z" fill="#e36846" stroke="#3a332c" stroke-width="4.4"/>',
    '  <path d="M 82 64 C 92 68 100 68 108 64" fill="none" stroke="#f8b195" stroke-width="2.8"/>',
    '  <!-- 木の柄 -->',
    '  <path d="M 98 66 C 100 104 98 146 92 186 L 106 186 C 112 146 114 104 112 66 Z" fill="#9e6d43" stroke="#3a332c" stroke-width="5"/>',
    '  <path d="M 104 76 C 104 112 102 150 98 178" fill="none" stroke="#d4ab82" stroke-width="3.4"/>',
    '  <!-- 握る手 -->',
    '  <path d="M 56 106 C 70 98 86 96 100 102 C 112 106 114 118 104 124 C 90 128 74 126 62 118 Z" fill="#f4dec2" stroke="#3a332c" stroke-width="4.8"/>',
    '  <path d="M 76 102 C 74 110 74 118 78 124 M 88 100 C 86 108 86 118 90 124 M 100 102 C 98 110 98 118 102 124" fill="none" stroke="#3a332c" stroke-width="3.4"/>',
    '  <path d="M 64 116 C 58 118 54 124 54 132 L 66 136 C 70 128 74 122 82 120 Z" fill="#f4dec2" stroke="#3a332c" stroke-width="4.4"/>',
    '  <!-- 袖 -->',
    '  <path d="M 50 104 C 32 110 22 126 22 144 C 34 150 52 146 64 134 C 66 122 62 112 50 104 Z" fill="#4d7ea8" stroke="#3a332c" stroke-width="5"/>',
    '  <path d="M 42 118 C 36 126 34 134 34 140" fill="none" stroke="#9fc3e0" stroke-width="3.2"/>',
    '  <!-- 木くず -->',
    '  <path d="M 132 36 C 136 40 138 46 138 52 M 142 28 C 148 34 152 42 154 50" fill="none" stroke="#b58524" stroke-width="3.4"/>',
    '  ' + sparkle(58, 26, 4.2),
    '  ' + sparkle(142, 86, 4),
    '</g>'
  ].join('');

  /* =========================================================
     母 — 髪かざりをつけ授乳の2点がある母（甲骨文「母」の座った姿に一致）
     ========================================================= */
  var HAHA_SVG = [
    '<g stroke-linecap="round" stroke-linejoin="round">',
    '  <!-- ひざまずく母のからだ -->',
    '  <path d="M 62 154 C 48 158 44 174 56 184 C 76 188 116 188 134 180 C 144 170 142 154 128 148 C 108 142 82 144 62 154 Z" fill="#e88c8c" stroke="#3a332c" stroke-width="5.2"/>',
    '  <path d="M 72 170 C 90 178 112 178 130 170" fill="none" stroke="#fad0d0" stroke-width="3.6"/>',
    '  <!-- 胴 -->',
    '  <path d="M 72 78 C 60 92 58 118 66 140 C 80 150 102 150 116 142 C 124 122 122 98 112 82 Z" fill="#fad0d0" stroke="#3a332c" stroke-width="5"/>',
    '  <!-- 帯 -->',
    '  <path d="M 64 126 C 82 134 106 134 122 126 L 120 142 C 104 150 82 150 66 142 Z" fill="#e36846" stroke="#3a332c" stroke-width="4.4"/>',
    '  <!-- 授乳の2点 -->',
    '  <circle cx="82" cy="104" r="8.5" fill="#fff6e8" stroke="#3a332c" stroke-width="4"/>',
    '  <circle cx="102" cy="102" r="8.5" fill="#fff6e8" stroke="#3a332c" stroke-width="4"/>',
    '  <!-- 腕と赤ちゃん -->',
    '  <path d="M 70 96 C 50 108 40 128 44 146" fill="none" stroke="#3a332c" stroke-width="17"/>',
    '  <path d="M 70 96 C 50 108 40 128 44 146" fill="none" stroke="#f4dec2" stroke-width="10"/>',
    '  <path d="M 48 122 C 34 118 22 126 20 140 C 30 150 46 148 56 138 C 58 132 56 126 48 122 Z" fill="#fff6e8" stroke="#3a332c" stroke-width="4.8"/>',
    '  <circle cx="40" cy="132" r="11" fill="#f4dec2" stroke="#3a332c" stroke-width="4"/>',
    '  <circle cx="36" cy="131" r="2.2" fill="#3a332c"/><circle cx="44" cy="131" r="2.2" fill="#3a332c"/>',
    '  <path d="M 37 137 C 39 139 41 139 43 137" fill="none" stroke="#3a332c" stroke-width="2.4"/>',
    '  <!-- 頭 -->',
    '  <circle cx="94" cy="52" r="32" fill="#f4dec2" stroke="#3a332c" stroke-width="5.2"/>',
    '  <!-- 髪と髪かざり -->',
    '  <path d="M 64 48 C 64 28 84 18 104 22 C 120 26 130 40 126 58 C 118 46 106 42 94 44 C 82 46 72 52 68 62 Z" fill="#3a332c" stroke="#3a332c" stroke-width="3.6"/>',
    '  <path d="M 108 24 C 116 16 130 14 142 18 C 134 22 126 28 122 36 Z" fill="#e8b84b" stroke="#3a332c" stroke-width="4"/>',
    '  <circle cx="106" cy="26" r="5" fill="#fae39e" stroke="#3a332c" stroke-width="3"/>',
    '  <!-- やさしい目・口 -->',
    '  <path d="M 76 52 C 80 48 86 48 90 50" fill="none" stroke="#3a332c" stroke-width="3.8"/>',
    '  <path d="M 100 50 C 104 48 110 48 114 52" fill="none" stroke="#3a332c" stroke-width="3.8"/>',
    '  <path d="M 88 66 C 92 70 100 70 104 66" fill="none" stroke="#3a332c" stroke-width="3.2"/>',
    '  <ellipse cx="76" cy="62" rx="6" ry="4" fill="#f8b195" opacity="0.85"/>',
    '  <ellipse cx="112" cy="62" rx="6" ry="4" fill="#f8b195" opacity="0.85"/>',
    '  ' + sparkle(156, 116, 4),
    '  ' + sparkle(26, 98, 3.6),
    '</g>'
  ].join('');

  /* =========================================================
     毎 — 草の芽を飾った母（甲骨文「每」の艹＋母の形に一致）
     ========================================================= */
  var MAI_SVG = [
    '<g stroke-linecap="round" stroke-linejoin="round">',
    '  <!-- 流れるスカート -->',
    '  <path d="M 62 132 C 42 142 30 158 34 174 C 46 184 74 186 96 178 C 120 184 146 180 158 166 C 156 150 140 136 118 130 Z" fill="#4d7ea8" stroke="#3a332c" stroke-width="5.2"/>',
    '  <path d="M 54 156 C 76 166 102 168 128 162" fill="none" stroke="#9fc3e0" stroke-width="3.6"/>',
    '  <path d="M 46 170 C 62 176 78 178 92 176" fill="none" stroke="#2d5478" stroke-width="3.2"/>',
    '  <!-- 胴と帯 -->',
    '  <path d="M 76 82 C 64 96 62 118 70 136 C 84 144 106 144 120 136 C 126 118 122 96 112 84 Z" fill="#e88c8c" stroke="#3a332c" stroke-width="5"/>',
    '  <path d="M 68 122 C 86 130 108 130 122 122 L 122 138 C 106 146 84 146 68 138 Z" fill="#fae39e" stroke="#3a332c" stroke-width="4.4"/>',
    '  <!-- 授乳の2点 -->',
    '  <circle cx="86" cy="102" r="8" fill="#fff6e8" stroke="#3a332c" stroke-width="3.8"/>',
    '  <circle cx="106" cy="100" r="8" fill="#fff6e8" stroke="#3a332c" stroke-width="3.8"/>',
    '  <!-- 両腕 -->',
    '  <path d="M 68 94 C 50 102 40 116 40 132" fill="none" stroke="#3a332c" stroke-width="16"/>',
    '  <path d="M 68 94 C 50 102 40 116 40 132" fill="none" stroke="#f4dec2" stroke-width="9"/>',
    '  <path d="M 116 94 C 134 102 146 114 148 130" fill="none" stroke="#3a332c" stroke-width="16"/>',
    '  <path d="M 116 94 C 134 102 146 114 148 130" fill="none" stroke="#f4dec2" stroke-width="9"/>',
    '  <circle cx="40" cy="134" r="8" fill="#f4dec2" stroke="#3a332c" stroke-width="4"/>',
    '  <circle cx="148" cy="132" r="8" fill="#f4dec2" stroke="#3a332c" stroke-width="4"/>',
    '  <!-- 頭 -->',
    '  <circle cx="94" cy="58" r="30" fill="#f4dec2" stroke="#3a332c" stroke-width="5.2"/>',
    '  <!-- 髪と髪かざり -->',
    '  <path d="M 66 54 C 66 32 84 22 104 26 C 118 30 126 44 124 60 C 116 48 104 44 92 46 C 82 48 74 54 70 64 Z" fill="#3a332c" stroke="#3a332c" stroke-width="3.6"/>',
    '  <path d="M 116 30 C 126 22 140 22 150 28 C 140 34 132 40 128 48 Z" fill="#e8b84b" stroke="#3a332c" stroke-width="4"/>',
    '  <!-- 顔 -->',
    '  <circle cx="84" cy="60" r="3.6" fill="#3a332c"/>',
    '  <circle cx="104" cy="60" r="3.6" fill="#3a332c"/>',
    '  <path d="M 90 70 C 93 74 99 74 102 70" fill="none" stroke="#3a332c" stroke-width="3"/>',
    '  <ellipse cx="78" cy="68" rx="6" ry="4" fill="#f8b195" opacity="0.85"/>',
    '  <ellipse cx="110" cy="68" rx="6" ry="4" fill="#f8b195" opacity="0.85"/>',
    '  <!-- 草の芽（上の2房） -->',
    '  <path d="M 74 46 C 70 34 70 22 74 12 C 78 22 80 34 82 44 C 86 34 94 26 102 22 C 100 34 94 44 84 50 Z" fill="#68a365" stroke="#3a332c" stroke-width="4.4"/>',
    '  <path d="M 118 46 C 116 34 118 22 124 12 C 126 22 126 34 124 44 C 130 34 140 26 150 24 C 146 36 138 44 128 50 Z" fill="#68a365" stroke="#3a332c" stroke-width="4.4"/>',
    '  ' + sparkle(154, 60, 4),
    '  ' + sparkle(36, 66, 3.6),
    '</g>'
  ].join('');

  /* =========================================================
     友 — 同じ向きに並んで差し出す2本の手（甲骨文「友」の2つの手に一致）
     ========================================================= */
  var TOMO_SVG = [
    '<g stroke-linecap="round" stroke-linejoin="round">',
    '<!-- 左の手: うで（そで） -->',
    '<path d="M 60 152 C 64 136 70 120 76 106" fill="none" stroke="#3a332c" stroke-width="15"/>',
    '<path d="M 60 152 C 64 136 70 120 76 106" fill="none" stroke="#f0a24a" stroke-width="9"/>',
    '<path d="M 61 146 C 64 137 68 127 72 118" fill="none" stroke="#f6c85f" stroke-width="3"/>',
    '<path d="M 68 112 C 74 114 80 112 84 106" fill="none" stroke="#3a332c" stroke-width="5.4"/>',
    '<!-- 左の手: 手のひら -->',
    '<ellipse cx="79" cy="97" rx="15" ry="13.6" transform="rotate(-22 79 97)" fill="#f4dec2" stroke="#3a332c" stroke-width="4.8"/>',
    '<!-- 左の手: 指（上へ・右上へ）と親指 -->',
    '<path d="M 76 88 C 82 74 88 60 94 45" fill="none" stroke="#3a332c" stroke-width="12"/>',
    '<path d="M 76 88 C 82 74 88 60 94 45" fill="none" stroke="#f4dec2" stroke-width="6.2"/>',
    '<path d="M 86 96 C 93 90 102 80 112 68" fill="none" stroke="#3a332c" stroke-width="11.6"/>',
    '<path d="M 86 96 C 93 90 102 80 112 68" fill="none" stroke="#f4dec2" stroke-width="6"/>',
    '<path d="M 82 104 C 86 112 89 118 92 126" fill="none" stroke="#3a332c" stroke-width="11.6"/>',
    '<path d="M 82 104 C 86 112 89 118 92 126" fill="none" stroke="#f4dec2" stroke-width="6"/>',
    '<!-- 手のひらのしわ -->',
    '<path d="M 72 100 C 78 102 84 100 88 96" fill="none" stroke="#d8b894" stroke-width="2.6"/>',
    '<!-- 右の手（同じ向きで並ぶ） -->',
    '<g transform="translate(48 7)">',
    '<path d="M 60 152 C 64 136 70 120 76 106" fill="none" stroke="#3a332c" stroke-width="15"/>',
    '<path d="M 60 152 C 64 136 70 120 76 106" fill="none" stroke="#4fa7a0" stroke-width="9"/>',
    '<path d="M 61 146 C 64 137 68 127 72 118" fill="none" stroke="#9fd8d2" stroke-width="3"/>',
    '<path d="M 68 112 C 74 114 80 112 84 106" fill="none" stroke="#3a332c" stroke-width="5.4"/>',
    '<ellipse cx="79" cy="97" rx="15" ry="13.6" transform="rotate(-22 79 97)" fill="#f4dec2" stroke="#3a332c" stroke-width="4.8"/>',
    '<path d="M 76 88 C 82 74 88 60 94 45" fill="none" stroke="#3a332c" stroke-width="12"/>',
    '<path d="M 76 88 C 82 74 88 60 94 45" fill="none" stroke="#f0c9a2" stroke-width="6.2"/>',
    '<path d="M 86 96 C 93 90 102 80 112 68" fill="none" stroke="#3a332c" stroke-width="11.6"/>',
    '<path d="M 86 96 C 93 90 102 80 112 68" fill="none" stroke="#f0c9a2" stroke-width="6"/>',
    '<path d="M 82 104 C 86 112 89 118 92 126" fill="none" stroke="#3a332c" stroke-width="11.6"/>',
    '<path d="M 82 104 C 86 112 89 118 92 126" fill="none" stroke="#f0c9a2" stroke-width="6"/>',
    '<path d="M 72 100 C 78 102 84 100 88 96" fill="none" stroke="#d8b894" stroke-width="2.6"/>',
    '</g>',
    '<!-- 二人のあいだのハート -->',
    '<path d="M 100 128 C 96 123 93 121 95 117 C 97 114 100 116 100 119 C 100 116 103 114 105 117 C 107 121 104 123 100 128 Z" fill="#e36846" stroke="#3a332c" stroke-width="3"/>',
    '<!-- きらめき -->',
    '<path d="M 128 150 L 130 155 L 135 157 L 130 159 L 128 164 L 126 159 L 121 157 L 126 155 Z" fill="#fae39e"/>',
    '</g>'
  ].join('');

  /* =========================================================
     自 — 鼻すじと小鼻・鼻の穴の正面形（甲骨文「自」の鼻の形に一致）
     ========================================================= */
  var JI_SVG = [
    '<g stroke-linecap="round" stroke-linejoin="round">',
    '  <!-- 鼻の外形（正面） -->',
    '  <path d="M 100 12 C 110 38 122 72 134 108 C 144 126 146 150 132 166 C 122 178 110 186 100 188 C 90 186 78 178 68 166 C 54 150 56 126 66 108 C 78 72 90 38 100 12 Z" fill="#f4dec2" stroke="#3a332c" stroke-width="5.2"/>',
    '  <!-- 鼻すじのハイライト -->',
    '  <path d="M 100 26 C 102 52 100 78 92 106" fill="none" stroke="#fff6e8" stroke-width="5"/>',
    '  <!-- 小鼻のふくらみ -->',
    '  <path d="M 68 126 C 58 122 50 130 52 144 C 54 158 66 168 80 168 C 86 160 86 148 80 138 Z" fill="#f4dec2" stroke="#3a332c" stroke-width="4.8"/>',
    '  <path d="M 132 126 C 142 122 150 130 148 144 C 146 158 134 168 120 168 C 114 160 114 148 120 138 Z" fill="#f4dec2" stroke="#3a332c" stroke-width="4.8"/>',
    '  <!-- 鼻の穴 -->',
    '  <ellipse cx="80" cy="158" rx="12" ry="8" transform="rotate(-16 80 158)" fill="#6b4527" stroke="#3a332c" stroke-width="3.8"/>',
    '  <ellipse cx="120" cy="158" rx="12" ry="8" transform="rotate(16 120 158)" fill="#6b4527" stroke="#3a332c" stroke-width="3.8"/>',
    '  <ellipse cx="76" cy="154" rx="5" ry="2.6" transform="rotate(-16 76 154)" fill="#d4ab82"/>',
    '  <ellipse cx="116" cy="154" rx="5" ry="2.6" transform="rotate(16 116 154)" fill="#d4ab82"/>',
    '  <!-- 鼻の横のしわ -->',
    '  <path d="M 84 118 C 78 124 72 128 64 130 M 116 118 C 122 124 128 128 136 130" fill="none" stroke="#d6b692" stroke-width="3.4"/>',
    '  <!-- 鼻先のツヤ -->',
    '  <ellipse cx="100" cy="132" rx="14" ry="10" fill="#fff6e8" opacity="0.7"/>',
    '  <path d="M 92 130 C 96 126 104 126 108 130" fill="none" stroke="#fff6e8" stroke-width="3.6"/>',
    '  ' + sparkle(156, 62, 4.4),
    '  ' + sparkle(42, 88, 3.8),
    '</g>'
  ].join('');

  /* =========================================================
     馬 — たてがみをなびかせて立つ馬（甲骨文「馬」の横向きの姿に一致）
     ========================================================= */
  var UMA_SVG = [
    '<g stroke-linecap="round" stroke-linejoin="round">',
    '  <!-- しっぽ -->',
    '  <path d="M 140 104 C 158 100 172 112 174 132 C 162 124 150 122 138 126 Z" fill="#3a332c" stroke="#3a332c" stroke-width="4"/>',
    '  <!-- 後ろ脚 -->',
    '  <path d="M 124 132 C 134 148 142 166 144 182 L 158 182 C 154 162 146 142 136 126 Z" fill="#9e6d43" stroke="#3a332c" stroke-width="5"/>',
    '  <path d="M 110 134 C 114 150 116 166 114 182 L 128 182 C 130 166 128 148 122 132 Z" fill="#9e6d43" stroke="#3a332c" stroke-width="5"/>',
    '  <!-- 前脚 -->',
    '  <path d="M 86 130 C 82 148 78 164 74 180 L 88 182 C 92 166 96 150 100 134 Z" fill="#9e6d43" stroke="#3a332c" stroke-width="5"/>',
    '  <path d="M 106 132 C 104 148 104 164 106 180 L 120 180 C 118 164 118 148 120 132 Z" fill="#9e6d43" stroke="#3a332c" stroke-width="5"/>',
    '  <!-- ひづめ -->',
    '  <path d="M 70 180 L 90 182 L 88 188 L 70 186 Z" fill="#3a332c"/>',
    '  <path d="M 102 180 L 122 180 L 120 186 L 102 186 Z" fill="#3a332c"/>',
    '  <path d="M 112 182 L 130 182 L 128 188 L 112 188 Z" fill="#3a332c"/>',
    '  <path d="M 142 182 L 160 182 L 158 188 L 142 188 Z" fill="#3a332c"/>',
    '  <!-- 胴 -->',
    '  <path d="M 78 98 C 76 116 88 132 108 138 C 128 142 148 136 152 120 C 154 106 144 94 128 90 C 110 86 90 86 78 98 Z" fill="#9e6d43" stroke="#3a332c" stroke-width="5.4"/>',
    '  <path d="M 92 108 C 106 116 126 118 142 112" fill="none" stroke="#d4ab82" stroke-width="3.6"/>',
    '  <!-- 首とたてがみ -->',
    '  <path d="M 70 104 C 64 80 62 56 70 36 C 80 26 96 24 106 34 C 112 50 112 72 108 94 Z" fill="#9e6d43" stroke="#3a332c" stroke-width="5.2"/>',
    '  <path d="M 104 30 C 120 32 132 44 136 60 C 128 58 120 62 114 70 C 116 58 112 46 102 40 Z" fill="#3a332c" stroke="#3a332c" stroke-width="3.6"/>',
    '  <path d="M 110 66 C 122 72 132 82 138 96 C 128 92 118 94 110 100 Z" fill="#3a332c" stroke="#3a332c" stroke-width="3.6"/>',
    '  <path d="M 112 52 C 124 54 134 64 140 76" fill="none" stroke="#6b4527" stroke-width="3.4"/>',
    '  <!-- 頭 -->',
    '  <path d="M 40 52 C 44 34 64 26 84 32 C 96 38 100 52 96 66 C 88 80 70 88 54 84 C 42 80 36 68 40 52 Z" fill="#9e6d43" stroke="#3a332c" stroke-width="5.2"/>',
    '  <path d="M 40 54 C 36 62 36 72 42 80 C 50 86 62 86 72 80 C 60 76 50 66 48 56 Z" fill="#f4dec2" stroke="#3a332c" stroke-width="4.4"/>',
    '  <!-- 耳 -->',
    '  <path d="M 62 32 C 60 20 66 12 76 10 C 78 20 76 28 72 36 Z" fill="#9e6d43" stroke="#3a332c" stroke-width="4.4"/>',
    '  <path d="M 82 34 C 84 22 92 16 100 16 C 98 26 94 34 88 40 Z" fill="#9e6d43" stroke="#3a332c" stroke-width="4.4"/>',
    '  <!-- 目 -->',
    '  <circle cx="68" cy="50" r="8.5" fill="#fff6e8" stroke="#3a332c" stroke-width="3.6"/>',
    '  <circle cx="66" cy="51" r="4.4" fill="#3a332c"/><circle cx="64.5" cy="49.5" r="1.6" fill="#fff6e8"/>',
    '  <!-- 鼻息 -->',
    '  <circle cx="46" cy="74" r="3.4" fill="#3a332c"/>',
    '  <path d="M 36 86 C 40 88 44 88 48 86" fill="none" stroke="#3a332c" stroke-width="3.2"/>',
    '  <path d="M 104 38 C 114 40 122 46 128 56" fill="none" stroke="#d4ab82" stroke-width="3.2"/>',
    '  ' + sparkle(166, 60, 4.2),
    '  ' + sparkle(30, 106, 3.8),
    '</g>'
  ].join('');

  /* =========================================================
     何 — 1人で戈（ほこ）を肩にかついで立つ姿（甲骨文「何」に一致）
     ========================================================= */
  var NANI_SVG = [
    '<g stroke-linecap="round" stroke-linejoin="round">',
    '<!-- 戈（ほこ）: 長い柄 -->',
    '<path d="M 62 80 L 135 45" fill="none" stroke="#3a332c" stroke-width="13"/>',
    '<path d="M 62 80 L 135 45" fill="none" stroke="#c98f52" stroke-width="7"/>',
    '<path d="M 66 77 L 130 46" fill="none" stroke="#ecc28c" stroke-width="2.6"/>',
    '<!-- 戈の刃（ほこの刃） -->',
    '<path d="M 131 24 C 134 19 141 20 140 30 C 139 44 140 58 137 70 C 135 77 129 76 129 68 C 131 56 130 40 131 24 Z" fill="#b9c7d1" stroke="#3a332c" stroke-width="4.6"/>',
    '<path d="M 134 32 C 135 43 134 54 133 64" fill="none" stroke="#e7eef3" stroke-width="3"/>',
    '<!-- 刃の横の突起（とげ） -->',
    '<path d="M 140 40 C 144 40 147 37 148 33 C 149 40 146 46 140 47 Z" fill="#b9c7d1" stroke="#3a332c" stroke-width="3.8"/>',
    '<!-- 柄の赤いふさ -->',
    '<path d="M 126 50 C 130 58 128 66 122 70 C 124 62 123 55 126 50 Z" fill="#e36846" stroke="#3a332c" stroke-width="3.4"/>',
    '<!-- 人: 体（縦長の衣） -->',
    '<path d="M 92 56 C 88 80 84 110 82 140 C 81 154 80 166 80 175 L 108 175 C 110 152 113 122 116 92 C 117 78 114 64 108 56 Z" fill="#6f9ec9" stroke="#3a332c" stroke-width="4.8"/>',
    '<path d="M 100 60 L 98 172" fill="none" stroke="#4d7ea8" stroke-width="2.8"/>',
    '<!-- 帯 -->',
    '<path d="M 84 100 C 94 104 104 104 114 100 L 114 112 C 104 116 94 116 84 112 Z" fill="#f6c85f" stroke="#3a332c" stroke-width="4.2"/>',
    '<!-- 手（ほこの柄をにぎる） -->',
    '<path d="M 94 66 C 86 70 78 74 70 78" fill="none" stroke="#3a332c" stroke-width="12"/>',
    '<path d="M 94 66 C 86 70 78 74 70 78" fill="none" stroke="#6f9ec9" stroke-width="6.4"/>',
    '<circle cx="68" cy="79" r="6.6" fill="#f4dec2" stroke="#3a332c" stroke-width="4.2"/>',
    '<!-- 頭と顔（左向き） -->',
    '<circle cx="104" cy="42" r="12.4" fill="#f4dec2" stroke="#3a332c" stroke-width="4.8"/>',
    '<path d="M 92 40 C 92 30 100 26 108 28 C 115 30 118 38 116 46 C 112 38 102 36 92 40 Z" fill="#3a332c" stroke="#3a332c" stroke-width="3"/>',
    '<circle cx="97" cy="45" r="2.4" fill="#3a332c"/>',
    '<circle cx="106" cy="45" r="2.4" fill="#3a332c"/>',
    '<path d="M 98 50 C 101 53 105 53 108 50" fill="none" stroke="#3a332c" stroke-width="2.6"/>',
    '<!-- 足 -->',
    '<path d="M 88 175 C 88 179 92 180 96 178" fill="none" stroke="#8a5a3a" stroke-width="5"/>',
    '<path d="M 102 175 C 102 179 106 180 110 178" fill="none" stroke="#8a5a3a" stroke-width="5"/>',
    '<!-- きらめき -->',
    '<path d="M 118 88 L 120 93 L 125 95 L 120 97 L 118 102 L 116 97 L 111 95 L 116 93 Z" fill="#fae39e"/>',
    '</g>'
  ].join('');

  window.APP17_V2_ITEMS.push(
    {
      char: '羽',
      mode: 'pictograph',
      illustrationSvg: '<g data-origin-fit="1" transform="translate(21.1683 15.4347) scale(0.78 0.8418)">' + HANE_SVG + '</g>'},
    {
      char: '角',
      mode: 'pictograph',
      illustrationSvg: TSUNO_SVG
    },
    {
      char: '牛',
      mode: 'pictograph',
      illustrationSvg: '<g data-origin-fit="1" transform="translate(22.02 13.6065) scale(0.78 0.871)">' + USHI_SVG + '</g>'},
    {
      char: '鳥',
      mode: 'pictograph',
      illustrationSvg: TORI_SVG
    },
    {
      char: '肉',
      mode: 'pictograph',
      illustrationSvg: '<g data-origin-fit="1" transform="translate(16.462 10.03) scale(0.78 0.8988)">' + NIKU_SVG + '</g>'},
    {
      char: '毛',
      mode: 'pictograph',
      illustrationSvg: KE_SVG
    },
    /* 鳴（口＋鳥・部品古文字と同一 box 合成） */
    {
      char: '鳴', originFit: 1,
      mode: 'ideograph',
      components: [
        { glyph: '口', label: 'くち' },
        { glyph: '鳥', label: 'なく鳥' }
      ],
      illustrationParts: [
        { part: '口', box: { x: -14.7, y: 30.1, w: 95.3, h: 107.9 }, preserveAspectRatio: 'none' },
        { part: '鳥', box: { x: 80.6, y: -20.1, w: 148.3, h: 225.9 }, preserveAspectRatio: 'none' }
      ]
    },
    {
      char: '科',
      mode: 'ideograph',
      components: [
        { glyph: '禾', label: 'いね（稲の株）' },
        { glyph: '斗', label: 'ます（はかる斗）' }
      ],
      illustrationSvg: KA_SVG
    },
    {
      char: '茶',
      mode: 'phono',
      components: [
        { glyph: '艹', label: 'くさの芽（草）' },
        { glyph: '余', label: 'ヨ（音）' }
      ],
      illustrationSvg: CHA_SVG
    },
    {
      char: '麦',
      mode: 'pictograph',
      illustrationSvg: MUGI_SVG
    },
    {
      char: '米',
      mode: 'pictograph',
      illustrationSvg: KOME_SVG
    },
    {
      char: '番',
      mode: 'ideograph',
      components: [
        { glyph: '釆', label: '獣の足あと' },
        { glyph: '田', label: '見張り番をする田' }
      ],
      illustrationSvg: BAN_SVG
    },
    {
      char: '食',
      mode: 'ideograph',
      components: [
        { glyph: '亼', label: '屋根のふた' },
        { glyph: '皀', label: '食べ物を盛った器（高坏）' }
      ],
      illustrationSvg: '<g data-origin-fit="1" transform="translate(16.2937 13.9724) scale(0.78 0.869)">' + SHOKU_SVG + '</g>'},
    {
      char: '里',
      mode: 'ideograph',
      components: [
        { glyph: '田', label: 'たんぼ（田）' },
        { glyph: '土', label: 'つち（土）' }
      ],
      illustrationSvg: SATO_SVG
    },
    /* 野（里＋予・部品古文字と同一 box 合成） */
    {
      char: '野', originFit: 1,
      mode: 'phono',
      components: [
        { glyph: '里', label: 'さと（田畑と集落）' },
        { glyph: '予', label: 'ヨ（音）' }
      ],
      illustrationParts: [
        { part: '里', box: { x: -7.7, y: 6.8, w: 110.7, h: 186.6 }, preserveAspectRatio: 'none' },
        { part: '予', box: { x: 105.5, y: 4.5, w: 123.5, h: 191.3 }, preserveAspectRatio: 'none' }
      ]
    },
    {
      char: '兄',
      mode: 'ideograph',
      components: [
        { glyph: '口', label: '大きな口' },
        { glyph: '儿', label: '両足を広げた人' }
      ],
      illustrationSvg: '<g data-origin-fit="1" transform="translate(17.6512 9.4066) scale(0.7813 0.9219)">' + ANI_SVG + '</g>'},
    {
      char: '弟',
      mode: 'pictograph',
      illustrationSvg: OTOUTO_SVG
    },
    {
      char: '妹',
      mode: 'phono',
      components: [
        { glyph: '女', label: 'おんな（女性）' },
        { glyph: '未', label: 'ミ（音）' }
      ],
      illustrationSvg: IMOUTO_SVG
    },
    {
      char: '父',
      mode: 'pictograph',
      illustrationSvg: '<g data-origin-fit="1" transform="translate(31.35 10.1722) scale(0.78 0.8892)">' + CHICHI_SVG + '</g>'},
    {
      char: '母',
      mode: 'pictograph',
      illustrationSvg: '<g data-origin-fit="1" transform="translate(29.8 10.2127) scale(0.78 0.8867)">' + HAHA_SVG + '</g>'},
    {
      char: '毎',
      mode: 'ideograph',
      components: [
        { glyph: '母', label: 'はは（母）' },
        { glyph: '艹', label: 'くさの芽' }
      ],
      illustrationSvg: MAI_SVG
    },
    {
      char: '友',
      mode: 'ideograph',
      components: [
        { glyph: '又', label: '上に重ねた手' },
        { glyph: '又', label: '下に重ねた手' }
      ],
      illustrationSvg: TOMO_SVG
    },
    /* 何（1人で戈を肩にかつぐ姿・1枚絵） */
    {
      char: '何',
      mode: 'phono',
      components: [
        { glyph: '亻', label: 'ひと（人）' },
        { glyph: '可', label: 'カ（音）' }
      ],
      illustrationSvg: NANI_SVG
    },
    {
      char: '自',
      mode: 'pictograph',
      illustrationSvg: '<g data-origin-fit="1" transform="translate(19.1655 14.0809) scale(0.814 0.8591)">' + JI_SVG + '</g>'},
    {
      char: '馬',
      mode: 'pictograph',
      illustrationSvg: '<g data-origin-fit="1" transform="translate(24.107 15.6525) scale(0.78 0.8578)">' + UMA_SVG + '</g>'}
  );
})();
