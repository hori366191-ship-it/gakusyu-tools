/* app17 v2 小2 からだ・こころ・ことば・かず（バッチ 2-3: 26字）
 * 象形: 首・心・長・高・丸・言
 * 会意: 色・声・太・多・思・考・知・計・教・算（少は指事＝ideograph）
 * 形声: 顔・体・形・語・記・読・話・答・聞
 *   （顔・体・色・形・多・思・知・語・計・記・読・話・答・聞・教・算 は共通パーツ合成）
 * 各字の最古古文字（甲骨文・金文・小篆・部品古文字）の姿勢・重心・シルエットに一致させた
 * 図鑑トーンSVG。統一パレット（和紙 / 水 / 葉 / 木・土 / 太陽 / 金 / 肌 / 岩 / 藍 / 桃）＋墨線 #3a332c。
 */
window.APP17_V2_ITEMS = window.APP17_V2_ITEMS || [];

(function () {
  'use strict';

  /* =========================================================
     首 — 甲骨文「首」: 長い髪がなびく古代の人の頭部と大きな目（図鑑トーン）
     ※「道」からも直接参照されるため、単体でも合成でも古代の頭部と即判別できる輪郭
     ========================================================= */
  var KUBI_SVG = [
    '<g stroke-linecap="round" stroke-linejoin="round">',
    '  <!-- 頭頂からゆるやかにうねりながら上・後ろへなびく長い黒髪（甲骨文「首」上部の三筋の波髪に一致） -->',
    '  <path d="M 56 88 C 48 70 50 48 64 30 C 70 22 76 26 74 36 C 72 48 74 58 80 66 C 80 46 90 24 106 16 C 114 13 118 22 114 32 C 110 42 108 54 110 64 C 118 46 130 30 144 26 C 150 26 150 38 144 50 C 138 62 132 70 128 78 C 142 78 150 90 148 108 C 146 126 138 142 126 152 L 114 134 C 122 118 122 98 114 86 C 96 80 74 82 56 88 Z" fill="#3a332c" stroke="#3a332c" stroke-width="4.6"/>',
    '  <!-- なびく長い髪のやわらかな毛流れ（図鑑トーン） -->',
    '  <path d="M 66 36 C 60 50 61 64 66 76 M 106 24 C 98 38 94 54 94 68 M 140 36 C 131 50 124 64 118 76 M 138 94 C 138 110 132 126 122 138" fill="none" stroke="#63584d" stroke-width="2.8"/>',
    '  <!-- 首すじ（衣は描かず頭部・首の象形に徹する） -->',
    '  <path d="M 88 158 L 118 156 L 122 180 C 110 184 94 184 84 178 Z" fill="#f4dec2" stroke="#3a332c" stroke-width="4.6"/>',
    '  <path d="M 112 160 L 114 177" fill="none" stroke="#d6b692" stroke-width="3.4"/>',
    '  <!-- 古代の人の頭部輪郭（甲骨文「首」の頭形に沿う落ち着いた彫像的シルエット） -->',
    '  <path d="M 60 88 C 72 74 102 72 122 82 C 136 90 142 108 138 128 C 134 148 120 162 102 166 C 84 168 68 162 60 150 C 56 144 56 138 54 134 C 50 130 50 124 54 121 C 49 116 49 110 54 104 C 56 98 58 92 60 88 Z" fill="#f4dec2" stroke="#3a332c" stroke-width="5"/>',
    '  <!-- 顔の柔らかな立体陰影 -->',
    '  <path d="M 64 96 C 61 104 59 112 57 120" fill="none" stroke="#fff6e8" stroke-width="3.2"/>',
    '  <path d="M 122 142 C 110 156 94 161 78 158" fill="none" stroke="#d6b692" stroke-width="3.8"/>',
    '  <!-- 額の細い古代の髪紐（甲骨文の額の横線に一致） -->',
    '  <path d="M 59 86 C 78 78 108 78 132 88 L 133 95 C 108 86 78 86 58 93 Z" fill="#9e6d43" stroke="#3a332c" stroke-width="3.6"/>',
    '  <path d="M 66 88 C 86 82 108 82 126 90" fill="none" stroke="#e8b84b" stroke-width="2.2"/>',
    '  <!-- 右側の耳 -->',
    '  <path d="M 124 114 C 134 110 140 116 138 128 C 136 138 128 142 120 138" fill="#f4dec2" stroke="#3a332c" stroke-width="4"/>',
    '  <path d="M 127 120 C 132 120 132 128 127 132" fill="none" stroke="#9e6d43" stroke-width="2.6"/>',
    '  <!-- 甲骨文「首」の象徴となる大きな目（白目・アニメ表現なしの図鑑トーン） -->',
    '  <path d="M 64 118 C 76 104 98 104 110 118 C 98 132 76 132 64 118 Z" fill="#e8c9a0" stroke="#3a332c" stroke-width="4.4"/>',
    '  <ellipse cx="86" cy="118" rx="8.5" ry="8.5" fill="#3a332c"/>',
    '  <path d="M 64 106 C 78 98 98 98 112 106" fill="none" stroke="#3a332c" stroke-width="3.6"/>',
    '  <!-- 落ち着いた鼻すじと口もと -->',
    '  <path d="M 60 124 C 64 126 67 128 66 132" fill="none" stroke="#9e6d43" stroke-width="2.4"/>',
    '  <path d="M 61 146 C 68 147 75 146 80 144" fill="none" stroke="#3a332c" stroke-width="3.2"/>',
    '</g>'
  ].join('');

  /* =========================================================
     心 — 甲骨文・小篆「心」: 心室と上部の大動脈の輪郭（図鑑トーン）
     ========================================================= */
  var KOKORO_SVG = [
    '<g stroke-linecap="round" stroke-linejoin="round">',
    '  <!-- 上部の大動脈・静脈の管（甲骨文の上端の開きに一致） -->',
    '  <path d="M 90 66 C 86 48 86 30 92 22 C 98 18 106 20 110 28 C 114 38 112 52 108 66 Z" fill="#b8554d" stroke="#3a332c" stroke-width="4.8"/>',
    '  <path d="M 74 74 C 66 56 62 42 64 32 C 70 28 78 32 82 42 C 86 52 88 64 88 74 Z" fill="#c9685e" stroke="#3a332c" stroke-width="4.6"/>',
    '  <path d="M 114 70 C 122 54 128 40 134 34 C 140 36 142 46 138 56 C 134 66 128 74 122 80 Z" fill="#c9685e" stroke="#3a332c" stroke-width="4.6"/>',
    '  <!-- 心臓本体の輪郭（左右の心室と下へすぼまる心尖） -->',
    '  <path d="M 66 64 C 54 78 52 106 60 130 C 68 152 84 168 102 178 C 120 168 136 150 144 126 C 150 104 146 78 134 66 C 122 56 108 58 100 62 C 90 58 76 56 66 64 Z" fill="#d4736a" stroke="#3a332c" stroke-width="5.2"/>',
    '  <!-- 外壁の陰影とハイライト -->',
    '  <path d="M 64 84 C 60 102 64 124 72 142" fill="none" stroke="#eca69e" stroke-width="4"/>',
    '  <path d="M 136 86 C 140 108 134 134 118 156 C 112 164 106 170 102 172" fill="none" stroke="#9e433b" stroke-width="4.6"/>',
    '  <!-- 心室の仕切り（中隔）と冠状血管の筋（甲骨文の内側の骨格に一致） -->',
    '  <path d="M 98 66 C 96 90 96 116 100 144 C 102 154 104 162 102 170" fill="none" stroke="#8f3e37" stroke-width="4.4"/>',
    '  <path d="M 76 92 C 82 106 88 118 96 126" fill="none" stroke="#8f3e37" stroke-width="3.6"/>',
    '  <path d="M 124 92 C 118 108 112 120 102 130" fill="none" stroke="#8f3e37" stroke-width="3.6"/>',
    '  <!-- 血管口の縁 -->',
    '  <ellipse cx="99" cy="24" rx="7" ry="3.5" fill="#8f3e37" stroke="#3a332c" stroke-width="3"/>',
    '  <ellipse cx="72" cy="34" rx="6" ry="3" transform="rotate(-18 72 34)" fill="#8f3e37" stroke="#3a332c" stroke-width="2.8"/>',
    '  <ellipse cx="134" cy="38" rx="6" ry="3" transform="rotate(24 134 38)" fill="#8f3e37" stroke="#3a332c" stroke-width="2.8"/>',
    '</g>'
  ].join('');

  /* =========================================================
     声 — 甲骨文「聲」: 吊るした石の楽器（磬）とバチを持つ手、音を聞く耳
     ========================================================= */
  var KOE_SVG = [
    '<g stroke-linecap="round" stroke-linejoin="round">',
    '  <!-- 石の楽器を吊るす木の枠組み（柱と横木） -->',
    '  <path d="M 74 22 L 88 22 L 88 124 L 74 124 Z" fill="#9e6d43" stroke="#3a332c" stroke-width="4.8"/>',
    '  <path d="M 60 22 L 136 22 C 142 22 144 34 136 36 L 60 36 C 54 34 54 22 60 22 Z" fill="#9e6d43" stroke="#3a332c" stroke-width="4.8"/>',
    '  <path d="M 68 27 L 128 27" fill="none" stroke="#d4ab82" stroke-width="2.8"/>',
    '  <!-- 吊りひも -->',
    '  <path d="M 102 36 L 102 52" fill="none" stroke="#3a332c" stroke-width="4.6"/>',
    '  <!-- への字の石の打楽器（磬） -->',
    '  <path d="M 102 48 L 134 74 L 122 92 L 102 74 L 78 96 L 66 78 Z" fill="#8e9aa3" stroke="#3a332c" stroke-width="5"/>',
    '  <path d="M 102 56 L 76 78" fill="none" stroke="#cbd4db" stroke-width="3.4"/>',
    '  <circle cx="102" cy="58" r="3.5" fill="#fdfaf3" stroke="#3a332c" stroke-width="2.6"/>',
    '  <!-- 磬を打つバチと握る手（殸の右側） -->',
    '  <path d="M 118 82 L 146 112" fill="none" stroke="#3a332c" stroke-width="11"/>',
    '  <path d="M 118 82 L 146 112" fill="none" stroke="#d4ab82" stroke-width="5.5"/>',
    '  <circle cx="118" cy="82" r="7" fill="#e8b84b" stroke="#3a332c" stroke-width="3.8"/>',
    '  <path d="M 132 104 C 140 98 150 100 154 108 C 156 116 148 124 140 122 C 132 120 128 112 132 104 Z" fill="#f4dec2" stroke="#3a332c" stroke-width="4.4"/>',
    '  <!-- 下部: 澄んだ響きを聞く耳（耳） -->',
    '  <path d="M 78 124 C 72 114 82 102 98 102 C 116 102 128 114 126 134 C 124 152 116 168 106 176 C 98 182 88 180 86 172 C 84 166 88 160 92 156 C 84 150 78 138 78 124 Z" fill="#f4dec2" stroke="#3a332c" stroke-width="5"/>',
    '  <path d="M 88 116 C 96 110 110 112 114 124 C 118 136 112 150 104 160" fill="none" stroke="#9e6d43" stroke-width="3.8"/>',
    '  <path d="M 94 126 C 102 124 108 130 104 140 C 102 146 96 148 92 144" fill="none" stroke="#3a332c" stroke-width="3.4"/>',
    '  <path d="M 84 120 C 86 112 94 108 104 108" fill="none" stroke="#fff6e8" stroke-width="3"/>',
    '</g>'
  ].join('');

  /* =========================================================
     長 — 甲骨文「長」: 長い髪をたなびかせ杖をつき、少し背を丸めた老人（考と同系の図鑑トーン）
     ========================================================= */
  var NAGAI_SVG = [
    '<g stroke-linecap="round" stroke-linejoin="round">',
    '  <!-- 頭頂から右後ろへしなやかに長くたなびき垂れる白髪の束（甲骨文「長」上部の長い髪の骨格に一致） -->',
    '  <path d="M 88 38 C 88 22 104 14 124 20 C 132 22 138 28 140 34 C 131 32 123 32 115 36 C 127 38 136 46 138 58 C 130 56 122 54 114 54 C 126 62 134 78 134 100 C 134 112 130 122 124 128 C 120 116 116 100 108 84 L 94 54 Z" fill="#eef0ec" stroke="#3a332c" stroke-width="4.4"/>',
    '  <path d="M 96 26 C 110 22 122 24 132 30 M 102 41 C 116 41 126 46 132 54 M 110 62 C 122 76 126 94 125 116" fill="none" stroke="#b6c2c8" stroke-width="2.6"/>',
    '  <!-- 少し前へ傾いた老人の頭と横顔（左向き・落ち着いた図鑑トーン） -->',
    '  <path d="M 88 38 C 77 40 73 50 75 60 C 75 64 72 66 73 68 C 74 70 77 72 79 74 C 83 78 90 80 98 76 C 106 72 108 60 104 48 C 101 40 94 37 88 38 Z" fill="#f4dec2" stroke="#3a332c" stroke-width="4.6"/>',
    '  <path d="M 79 44 C 85 34 99 34 107 44 C 101 42 91 42 79 44 Z" fill="#eef0ec" stroke="#3a332c" stroke-width="3.4"/>',
    '  <path d="M 79 51 L 88 52" fill="none" stroke="#3a332c" stroke-width="2.4"/>',
    '  <circle cx="83" cy="57" r="2.2" fill="#3a332c"/>',
    '  <path d="M 78 67 L 84 67" fill="none" stroke="#3a332c" stroke-width="2.2"/>',
    '  <!-- 老人の長い白いひげ -->',
    '  <path d="M 77 70 C 73 82 75 94 81 102 C 87 96 89 84 89 74 Z" fill="#eef0ec" stroke="#3a332c" stroke-width="3.8"/>',
    '  <!-- 少し背を丸めて前かがみに歩く老人の藍衣（甲骨文の湾曲する細い縦シルエットに一致） -->',
    '  <path d="M 88 74 C 102 72 115 80 122 96 C 127 112 126 132 120 150 L 88 150 C 83 132 82 114 84 96 C 85 86 86 78 88 74 Z" fill="#4d7ea8" stroke="#3a332c" stroke-width="4.8"/>',
    '  <path d="M 90 76 L 98 84 L 90 102 L 84 94 Z" fill="#fdfaf3" stroke="#3a332c" stroke-width="3.2"/>',
    '  <path d="M 114 92 C 119 108 119 126 115 142" fill="none" stroke="#2d5478" stroke-width="3.4"/>',
    '  <path d="M 92 98 C 90 114 90 128 92 142" fill="none" stroke="#9fc3e0" stroke-width="3.2"/>',
    '  <!-- 金の帯 -->',
    '  <path d="M 84 122 C 97 128 112 128 123 122 L 122 132 C 111 138 97 138 85 132 Z" fill="#e8b84b" stroke="#3a332c" stroke-width="3.8"/>',
    '  <!-- 前についた木の杖（上部がわずかに曲がる老人の杖） -->',
    '  <path d="M 69 96 C 69 86 81 84 82 92 L 76 178 C 76 182 68 182 68 178 Z" fill="#9e6d43" stroke="#3a332c" stroke-width="4.4"/>',
    '  <path d="M 74 98 L 72 172" fill="none" stroke="#d4ab82" stroke-width="2.4"/>',
    '  <!-- 杖を前へ伸ばして握る腕と手 -->',
    '  <path d="M 96 88 C 87 94 79 102 74 110 L 80 118 C 87 112 95 106 102 98 Z" fill="#7fb2d8" stroke="#3a332c" stroke-width="4.2"/>',
    '  <circle cx="74" cy="112" r="6.2" fill="#f4dec2" stroke="#3a332c" stroke-width="4"/>',
    '  <!-- 少しひざを曲げて歩む脚と素足 -->',
    '  <path d="M 90 150 C 87 160 86 168 86 176 L 96 176 C 98 168 100 158 103 150 Z" fill="#4d7ea8" stroke="#3a332c" stroke-width="4.4"/>',
    '  <path d="M 106 150 C 109 160 112 168 116 176 L 125 174 C 122 166 120 158 118 150 Z" fill="#4d7ea8" stroke="#3a332c" stroke-width="4.4"/>',
    '  <ellipse cx="89" cy="179" rx="8" ry="4.5" fill="#f4dec2" stroke="#3a332c" stroke-width="3.8"/>',
    '  <ellipse cx="121" cy="178" rx="8" ry="4.5" fill="#f4dec2" stroke="#3a332c" stroke-width="3.8"/>',
    '</g>'
  ].join('');

  /* =========================================================
     高 — 甲骨文「高」: 高い土台の上に屋根つきの楼閣が建つ形（図鑑トーン）
     ========================================================= */
  var TAKAI_SVG = [
    '<g stroke-linecap="round" stroke-linejoin="round">',
    '  <!-- 上層の三角屋根 -->',
    '  <path d="M 100 18 C 90 24 76 42 58 56 C 54 60 58 66 64 64 C 78 60 90 58 100 58 C 110 58 122 60 136 64 C 142 66 146 60 142 56 C 124 42 110 24 100 18 Z" fill="#9e6d43" stroke="#3a332c" stroke-width="5"/>',
    '  <path d="M 98 26 C 88 36 76 46 66 56" fill="none" stroke="#d4ab82" stroke-width="3.4"/>',
    '  <path d="M 64 62 C 80 65 120 65 136 62" fill="none" stroke="#6b4527" stroke-width="3"/>',
    '  <!-- 二階の望楼（木の柱と格子窓） -->',
    '  <rect x="74" y="64" width="52" height="38" rx="4" fill="#f4ead2" stroke="#3a332c" stroke-width="4.6"/>',
    '  <rect x="82" y="68" width="8" height="30" fill="#9e6d43" stroke="#3a332c" stroke-width="3.4"/>',
    '  <rect x="110" y="68" width="8" height="30" fill="#9e6d43" stroke="#3a332c" stroke-width="3.4"/>',
    '  <rect x="93" y="74" width="14" height="18" rx="2" fill="#6b4527" stroke="#3a332c" stroke-width="3.2"/>',
    '  <path d="M 100 74 L 100 92 M 93 83 L 107 83" fill="none" stroke="#d4ab82" stroke-width="2.2"/>',
    '  <!-- 下層のひさし -->',
    '  <path d="M 48 108 C 50 100 62 98 76 98 L 124 98 C 138 98 150 100 152 108 C 146 114 136 116 124 116 L 76 116 C 64 116 54 114 48 108 Z" fill="#9e6d43" stroke="#3a332c" stroke-width="4.8"/>',
    '  <path d="M 60 105 L 140 105" fill="none" stroke="#d4ab82" stroke-width="3"/>',
    '  <!-- 下層の柱 -->',
    '  <path d="M 60 116 L 72 116 L 70 170 L 62 170 Z" fill="#d4ab82" stroke="#3a332c" stroke-width="4.6"/>',
    '  <path d="M 128 116 L 140 116 L 138 170 L 130 170 Z" fill="#d4ab82" stroke="#3a332c" stroke-width="4.6"/>',
    '  <!-- 中央の楼門入口 -->',
    '  <path d="M 84 170 L 84 128 C 84 116 91 112 100 112 C 109 112 116 116 116 128 L 116 170 Z" fill="#6b4527" stroke="#3a332c" stroke-width="4.6"/>',
    '  <path d="M 90 170 L 90 130 C 90 120 94 116 100 116 C 106 116 110 120 110 130 L 110 170 Z" fill="#e8c9a0" stroke="#3a332c" stroke-width="3.2"/>',
    '  <path d="M 100 116 L 100 170" fill="none" stroke="#9e6d43" stroke-width="3"/>',
    '  <!-- 高い石の土台 -->',
    '  <path d="M 50 170 C 66 166 134 166 150 170 C 154 176 150 182 142 182 L 58 182 C 50 182 46 176 50 170 Z" fill="#8e9aa3" stroke="#3a332c" stroke-width="4.8"/>',
    '  <path d="M 62 174 L 138 174" fill="none" stroke="#cbd4db" stroke-width="3"/>',
    '</g>'
  ].join('');

  /* =========================================================
     太 — 小篆「泰」: 手足を広げた人（大・暖色古代衣）＋添える両手（廾）＋下に広がる澄んだ水の流れ・波紋（氺）
     ※人体の脚と水の色・輪郭を明確に分離し、4本足に見えない構成
     ========================================================= */
  var FUTOI_SVG = [
    '<g stroke-linecap="round" stroke-linejoin="round">',
    '  <!-- 上部: 手足を大きく広げた人（大・暖色の古代麻衣で水と明確に色分離） -->',
    '  <circle cx="100" cy="30" r="13.5" fill="#f4dec2" stroke="#3a332c" stroke-width="4.6"/>',
    '  <path d="M 86.5 27 C 88.5 16 111.5 16 113.5 27 C 106 22 94 22 86.5 27 Z" fill="#3a332c" stroke="#3a332c" stroke-width="3.6"/>',
    '  <circle cx="95.5" cy="30.5" r="2" fill="#3a332c"/>',
    '  <circle cx="104.5" cy="30.5" r="2" fill="#3a332c"/>',
    '  <path d="M 96.5 37 L 103.5 37" fill="none" stroke="#3a332c" stroke-width="2.4"/>',
    '  <!-- 左右に広げた両腕（暖色の袖＋肌の手） -->',
    '  <path d="M 86 46 C 70 46 56 52 44 60 C 40 64 42 72 48 72 C 60 66 72 62 86 62 Z" fill="#c98f52" stroke="#3a332c" stroke-width="4.4"/>',
    '  <circle cx="44" cy="67" r="6.8" fill="#f4dec2" stroke="#3a332c" stroke-width="4"/>',
    '  <path d="M 114 46 C 130 46 144 52 156 60 C 160 64 158 72 152 72 C 140 66 128 62 114 62 Z" fill="#c98f52" stroke="#3a332c" stroke-width="4.4"/>',
    '  <circle cx="156" cy="67" r="6.8" fill="#f4dec2" stroke="#3a332c" stroke-width="4"/>',
    '  <!-- 胴と古代衣の裾（朱茶・帯つき） -->',
    '  <path d="M 86 44 C 94 41 106 41 114 44 L 118 78 L 82 78 Z" fill="#c98f52" stroke="#3a332c" stroke-width="4.6"/>',
    '  <path d="M 92 44 L 100 54 L 108 44" fill="#fdfaf3" stroke="#3a332c" stroke-width="3"/>',
    '  <path d="M 83 68 L 117 68 L 118 76 L 82 76 Z" fill="#e36846" stroke="#3a332c" stroke-width="3.4"/>',
    '  <!-- 大の字にしっかり開いた二本の素足（水・両手の手前で明確に完結） -->',
    '  <path d="M 88 78 L 76 96 L 85 99 L 96 78 Z" fill="#f4dec2" stroke="#3a332c" stroke-width="4.2"/>',
    '  <path d="M 112 78 L 124 96 L 115 99 L 104 78 Z" fill="#f4dec2" stroke="#3a332c" stroke-width="4.2"/>',
    '  <ellipse cx="78" cy="99" rx="6.8" ry="3.6" fill="#f4dec2" stroke="#3a332c" stroke-width="3.4"/>',
    '  <ellipse cx="122" cy="99" rx="6.8" ry="3.6" fill="#f4dec2" stroke="#3a332c" stroke-width="3.4"/>',
    '  <!-- 中段: 左右から中央の水へ添える両手（廾・袖口＋親指＋指が明快な両手） -->',
    '  <path d="M 30 116 L 48 112 L 48 130 L 30 132 Z" fill="#c98f52" stroke="#3a332c" stroke-width="4"/>',
    '  <path d="M 46 112 L 62 104 C 68 102 72 106 68 111 L 60 115 L 78 113 C 83 113 84 118 78 120 L 66 121 L 78 122 C 82 123 82 128 76 128 L 62 128 L 72 130 C 75 132 73 136 68 135 L 46 130 Z" fill="#f4dec2" stroke="#3a332c" stroke-width="4.2"/>',
    '  <path d="M 170 116 L 152 112 L 152 130 L 170 132 Z" fill="#c98f52" stroke="#3a332c" stroke-width="4"/>',
    '  <path d="M 154 112 L 138 104 C 132 102 128 106 132 111 L 140 115 L 122 113 C 117 113 116 118 122 120 L 134 121 L 122 122 C 118 123 118 128 124 128 L 138 128 L 128 130 C 125 132 127 136 132 135 L 154 130 Z" fill="#f4dec2" stroke="#3a332c" stroke-width="4.2"/>',
    '  <!-- 下段: 両手のもとから豊かに流れ広がる澄んだ水と波紋（氺） -->',
    '  <!-- 中央を流れ落ちる清流 -->',
    '  <path d="M 92 108 C 90 122 90 138 92 152 L 108 152 C 110 138 110 122 108 108 Z" fill="#5fa8cc" stroke="#3a332c" stroke-width="4.2"/>',
    '  <path d="M 99 114 L 99 144" fill="none" stroke="#fdfaf3" stroke-width="3"/>',
    '  <!-- 左右へ豊かに広がる波と水面 -->',
    '  <path d="M 38 150 C 52 138 72 140 86 148 C 94 152 106 152 114 148 C 128 140 148 138 162 150 C 168 158 164 176 148 182 C 122 188 78 188 52 182 C 36 176 32 158 38 150 Z" fill="#5fa8cc" stroke="#3a332c" stroke-width="4.8"/>',
    '  <!-- 波紋の段と白い波がしら -->',
    '  <path d="M 48 160 C 64 152 82 154 100 160 C 118 154 136 152 152 160" fill="none" stroke="#bce2f2" stroke-width="5"/>',
    '  <path d="M 54 173 C 72 166 88 168 100 173 C 112 168 128 166 146 173" fill="none" stroke="#fdfaf3" stroke-width="3.6"/>',
    '  <path d="M 64 180 C 84 184 116 184 136 180" fill="none" stroke="#357396" stroke-width="3.2"/>',
    '  <!-- 両側へはねる水しぶきの雫（小篆「氺」の左右の点に一致） -->',
    '  <path d="M 76 138 C 70 143 68 148 73 151 C 78 152 82 147 80 141 Z" fill="#bce2f2" stroke="#3a332c" stroke-width="3.2"/>',
    '  <path d="M 124 138 C 130 143 132 148 127 151 C 122 152 118 147 120 141 Z" fill="#bce2f2" stroke="#3a332c" stroke-width="3.2"/>',
    '</g>'
  ].join('');

  /* =========================================================
     丸 — 小篆「丸」: 人が体を丸めてかがみ込み、くるりと傾き転がる自然な曲線シルエット（図鑑トーン）
     ※頭→丸めた背中→膝を抱える腕→折り曲げた脚と足先が解剖学的に自然につながる構図
     ========================================================= */
  var MARUI_SVG = [
    '<g stroke-linecap="round" stroke-linejoin="round">',
    '  <!-- くるりと丸くかがんで傾く古代の人の後ろ脚（小篆「丸」右側の反り曲がる線に一致） -->',
    '  <path d="M 114 96 C 128 100 138 114 138 134 C 138 148 144 162 156 170 C 160 172 162 166 158 160 C 150 152 148 140 150 124 C 152 104 142 84 122 76 Z" fill="#4d7ea8" stroke="#3a332c" stroke-width="4.8"/>',
    '  <ellipse cx="158" cy="171" rx="8.5" ry="4.8" transform="rotate(14 158 171)" fill="#f4dec2" stroke="#3a332c" stroke-width="3.8"/>',
    '  <!-- 胸の前へ引き寄せた前脚（小篆「丸」中央の曲線に一致） -->',
    '  <path d="M 104 98 C 94 112 90 130 92 150 C 92 160 104 162 108 152 C 110 136 112 120 120 106 Z" fill="#3e6b94" stroke="#3a332c" stroke-width="4.6"/>',
    '  <ellipse cx="99" cy="158" rx="9" ry="4.8" fill="#f4dec2" stroke="#3a332c" stroke-width="3.8"/>',
    '  <!-- 背中を大きく丸めて前へ傾く胴体（自然な弓なり曲線・90度折れなし） -->',
    '  <path d="M 78 58 C 96 36 128 36 142 58 C 152 74 148 96 134 108 C 120 116 104 110 92 98 C 82 88 74 74 78 58 Z" fill="#4d7ea8" stroke="#3a332c" stroke-width="5"/>',
    '  <path d="M 90 54 C 106 42 128 46 138 66" fill="none" stroke="#9fc3e0" stroke-width="3.8"/>',
    '  <path d="M 108 66 C 118 76 124 88 126 102" fill="none" stroke="#e8b84b" stroke-width="7"/>',
    '  <path d="M 108 66 C 118 76 124 88 126 102" fill="none" stroke="#3a332c" stroke-width="2.2"/>',
    '  <!-- あごを引いて下へ丸くかがみ込む頭（左前・首から背中へ自然につながる） -->',
    '  <circle cx="72" cy="70" r="15.5" fill="#f4dec2" stroke="#3a332c" stroke-width="4.8"/>',
    '  <path d="M 60 60 C 66 50 82 50 87 62 C 88 68 85 72 80 74 C 78 64 70 60 60 60 Z" fill="#3a332c" stroke="#3a332c" stroke-width="3.6"/>',
    '  <circle cx="67" cy="73" r="2.2" fill="#3a332c"/>',
    '  <path d="M 64 80 L 70 81" fill="none" stroke="#3a332c" stroke-width="2.2"/>',
    '  <!-- 前へ伸ばして体を丸く支える腕と手（小篆「丸」左側の長い垂れ曲線に一致） -->',
    '  <path d="M 86 78 C 66 90 52 114 48 148 C 46 160 58 164 62 152 C 66 126 74 106 94 92 Z" fill="#7fb2d8" stroke="#3a332c" stroke-width="4.6"/>',
    '  <path d="M 74 96 C 64 112 58 130 55 148" fill="none" stroke="#bce2f2" stroke-width="3"/>',
    '  <path d="M 48 154 C 44 159 46 168 54 168 C 60 168 64 164 63 158 L 59 152 Z" fill="#f4dec2" stroke="#3a332c" stroke-width="4"/>',
    '</g>'
  ].join('');

  /* =========================================================
     少 — 甲骨文「少」: わずかな小さな砂粒を四つ描いた形（図鑑トーン）
     ========================================================= */
  var SUKOSHI_SVG = [
    '<g stroke-linecap="round" stroke-linejoin="round">',
    '  <!-- 上の砂粒 -->',
    '  <path d="M 100 22 C 109 34 111 52 107 66 C 103 74 97 74 93 66 C 89 52 91 34 100 22 Z" fill="#e8b84b" stroke="#3a332c" stroke-width="4.8"/>',
    '  <path d="M 100 30 C 104 40 104 52 102 60" fill="none" stroke="#fae39e" stroke-width="3"/>',
    '  <!-- 左の砂粒 -->',
    '  <path d="M 66 76 C 75 86 77 102 73 116 C 69 124 63 124 59 116 C 55 102 57 86 66 76 Z" fill="#d4ab82" stroke="#3a332c" stroke-width="4.8"/>',
    '  <path d="M 66 84 C 70 94 70 104 68 110" fill="none" stroke="#f4dec2" stroke-width="3"/>',
    '  <!-- 右の砂粒 -->',
    '  <path d="M 136 74 C 145 84 147 100 143 114 C 139 122 133 122 129 114 C 125 100 127 84 136 74 Z" fill="#d4ab82" stroke="#3a332c" stroke-width="4.8"/>',
    '  <path d="M 136 82 C 140 92 140 102 138 108" fill="none" stroke="#f4dec2" stroke-width="3"/>',
    '  <!-- 下の砂粒（四つ目のわずかな粒） -->',
    '  <path d="M 100 120 C 109 134 111 154 106 170 C 102 178 94 178 90 170 C 85 154 89 134 100 120 Z" fill="#e8b84b" stroke="#3a332c" stroke-width="4.8"/>',
    '  <path d="M 100 128 C 104 142 104 154 100 164" fill="none" stroke="#fae39e" stroke-width="3"/>',
    '</g>'
  ].join('');

  /* =========================================================
     考 — 甲骨文「考」: 長い白髪の老人が杖をつき腰をかがめる姿（素足・図鑑トーン）
     ========================================================= */
  var KANGAE_SVG = [
    '<g stroke-linecap="round" stroke-linejoin="round">',
    '  <!-- かがんだ背中の古代衣 -->',
    '  <path d="M 48 126 C 52 108 74 96 98 92 C 122 92 144 104 150 124 C 154 140 152 158 146 172 C 140 178 130 176 128 168 C 130 156 132 144 124 132 C 116 120 102 116 90 118 C 78 120 70 128 66 140 C 64 152 66 164 62 172 C 58 178 48 176 46 168 C 44 154 46 140 48 126 Z" fill="#4d7ea8" stroke="#3a332c" stroke-width="5"/>',
    '  <path d="M 68 134 C 84 126 106 126 124 134" fill="none" stroke="#e8b84b" stroke-width="4.6"/>',
    '  <!-- 素足 -->',
    '  <ellipse cx="54" cy="176" rx="10" ry="5.5" fill="#f4dec2" stroke="#3a332c" stroke-width="4.2"/>',
    '  <ellipse cx="142" cy="176" rx="10" ry="5.5" fill="#f4dec2" stroke="#3a332c" stroke-width="4.2"/>',
    '  <!-- 杖と握る手 -->',
    '  <path d="M 142 98 C 142 92 154 92 154 98 L 150 178 C 150 184 138 184 138 178 Z" fill="#9e6d43" stroke="#3a332c" stroke-width="4.6"/>',
    '  <path d="M 148 106 L 145 170" fill="none" stroke="#d4ab82" stroke-width="2.6"/>',
    '  <path d="M 124 114 C 132 110 140 112 144 118 L 142 126 C 134 122 126 122 120 122 Z" fill="#7fb2d8" stroke="#3a332c" stroke-width="4.2"/>',
    '  <circle cx="142" cy="118" r="7.5" fill="#f4dec2" stroke="#3a332c" stroke-width="4.2"/>',
    '  <!-- 頭と落ち着いた表情 -->',
    '  <circle cx="100" cy="60" r="17" fill="#f4dec2" stroke="#3a332c" stroke-width="4.8"/>',
    '  <circle cx="96" cy="59" r="2.2" fill="#3a332c"/>',
    '  <path d="M 90 54 L 104 55" fill="none" stroke="#3a332c" stroke-width="3"/>',
    '  <path d="M 94 68 L 104 68" fill="none" stroke="#3a332c" stroke-width="3"/>',
    '  <!-- なびく長い白髪 -->',
    '  <path d="M 94 44 C 92 32 92 20 96 14 C 104 16 108 28 106 42 Z" fill="#eef0ec" stroke="#3a332c" stroke-width="4.6"/>',
    '  <path d="M 86 50 C 74 42 60 36 50 30 C 62 28 76 34 88 42 Z" fill="#eef0ec" stroke="#3a332c" stroke-width="4.4"/>',
    '  <path d="M 112 48 C 124 40 138 32 150 28 C 142 38 130 46 118 52 Z" fill="#eef0ec" stroke="#3a332c" stroke-width="4.4"/>',
    '  <path d="M 80 58 C 72 58 66 64 64 72 C 72 72 78 68 84 62 Z" fill="#eef0ec" stroke="#3a332c" stroke-width="4.2"/>',
    '  <!-- 長い白いひげ -->',
    '  <path d="M 94 76 C 92 94 96 112 100 128 C 102 142 98 156 104 168 C 112 174 122 172 124 164 C 126 154 116 146 114 134 C 112 118 116 104 112 86 C 108 78 100 74 94 76 Z" fill="#eef0ec" stroke="#3a332c" stroke-width="4.6"/>',
    '  <path d="M 102 92 C 102 110 106 128 106 146" fill="none" stroke="#c3d0d6" stroke-width="3"/>',
    '</g>'
  ].join('');

  /* =========================================================
     言 — 甲骨文「言」: 口の上に大きな針・刃器（辛）を置いた誓いの言葉（radicals.js['言'] と完全統一）
     ========================================================= */
  var KOTO_SVG = (window.APP17_V2_RADICALS || {})['言'] || '';

  window.APP17_V2_ITEMS.push(
    /* 顔（頁＋彦・部品合成・小篆「顔」に最適整合） */
    {
      char: '顔',
      mode: 'phono',
      components: [
        { glyph: '頁', label: '人の頭・顔（頁）' },
        { glyph: '彦', label: 'ゲン→ガン（音）' }
      ],
      illustrationParts: [
        { part: '彦', box: { x: 40, y: 20, w: 72, h: 160 }, preserveAspectRatio: 'none' },
        { part: '頁', box: { x: 88, y: 18, w: 72, h: 164 }, preserveAspectRatio: 'none' }
      ]
    },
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
    /* 体（旧字: 體＝骨＋豊・部品合成） */
    {
      char: '体',
      mode: 'phono',
      components: [
        { glyph: '骨', label: 'ほね（骨）' },
        { glyph: '豊', label: 'レイ→タイ（音）' }
      ],
      illustrationParts: [
        { part: '骨', box: { x: 26, y: 16, w: 80, h: 168 }, preserveAspectRatio: 'none' },
        { part: '豊', box: { x: 92, y: 16, w: 82, h: 168 }, preserveAspectRatio: 'none' }
      ]
    },
    /* 色（人＋卩・部品合成：後ろに立つ人と前でひざまずく人が寄り添う自然な構図） */
    {
      char: '色',
      mode: 'ideograph',
      components: [
        { glyph: '亻', label: 'ひと（人）' },
        { glyph: '卩', label: 'ひざまずく人（卩）' }
      ],
      illustrationParts: [
        { part: '亻', box: { x: 58, y: 12, w: 112, h: 162 }, preserveAspectRatio: 'xMidYMid meet' },
        { part: '卩', box: { x: 32, y: 70, w: 118, h: 114 }, preserveAspectRatio: 'xMidYMid meet' }
      ]
    },
    /* 形（开＋彡・部品合成） */
    {
      char: '形',
      mode: 'phono',
      components: [
        { glyph: '彡', label: '美しい文様・線飾り（彡）' },
        { glyph: '开', label: 'ケイ（音）' }
      ],
      illustrationParts: [
        { part: '开', box: { x: 26, y: 10, w: 80, h: 176 }, preserveAspectRatio: 'none' },
        { part: '彡', box: { x: 92, y: 12, w: 82, h: 176 }, preserveAspectRatio: 'none' }
      ]
    },
    /* 声（旧字: 聲＝磬＋耳） */
    {
      char: '声',
      mode: 'ideograph',
      components: [
        { glyph: '磬', label: '吊るした石の楽器（磬）' },
        { glyph: '耳', label: '音を聞く耳（耳）' }
      ],
      illustrationSvg: KOE_SVG
    },
    /* 長 */
    {
      char: '長',
      mode: 'pictograph',
      illustrationSvg: NAGAI_SVG
    },
    /* 高 */
    {
      char: '高',
      mode: 'pictograph',
      illustrationSvg: TAKAI_SVG
    },
    /* 太（本字: 泰＝大＋両手＋水） */
    {
      char: '太',
      mode: 'ideograph',
      components: [
        { glyph: '大', label: '手足を広げた人（大）' },
        { glyph: '廾', label: '両手（廾）' },
        { glyph: '氺', label: '流れ出る水（氺）' }
      ],
      illustrationSvg: FUTOI_SVG
    },
    /* 丸 */
    {
      char: '丸',
      mode: 'pictograph',
      illustrationSvg: MARUI_SVG
    },
    /* 少（指事: 小さな砂粒四つ） */
    {
      char: '少',
      mode: 'ideograph',
      components: [
        { glyph: '小', label: '小さな砂粒（小）' },
        { glyph: '・', label: 'わずかな印の粒' }
      ],
      illustrationSvg: SUKOSHI_SVG
    },
    /* 多（肉＋肉・部品合成：甲骨文「多」の上下2段横向きシルエットに一致） */
    {
      char: '多',
      mode: 'ideograph',
      components: [
        { glyph: '肉', label: 'にく（上）' },
        { glyph: '肉', label: 'にく（下）' }
      ],
      illustrationParts: [
        { part: '肉', box: { x: 2, y: -26, w: 196, h: 164 }, preserveAspectRatio: 'none', rotate: 88 },
        { part: '肉', box: { x: 2, y: 64, w: 196, h: 164 }, preserveAspectRatio: 'none', rotate: 88 }
      ]
    },
    /* 思（囟＋心・部品合成） */
    {
      char: '思',
      mode: 'ideograph',
      components: [
        { glyph: '囟', label: 'あたま・頭蓋骨（囟）' },
        { glyph: '心', label: 'こころ・心臓（心）' }
      ],
      illustrationParts: [
        { part: '囟', box: { x: 44, y: 14, w: 112, h: 92 }, preserveAspectRatio: 'none' },
        { part: '心', box: { x: 40, y: 98, w: 120, h: 88 }, preserveAspectRatio: 'none' }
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
        { part: '言', box: { x: 12, y: 12, w: 102, h: 176 }, preserveAspectRatio: 'none' },
        { part: '五', box: { x: 82, y: 14, w: 104, h: 88 }, preserveAspectRatio: 'none' },
        { part: '口', box: { x: 82, y: 98, w: 104, h: 84 }, preserveAspectRatio: 'none' }
      ]
    },
    /* 計（言＋十・部品合成） */
    {
      char: '計',
      mode: 'ideograph',
      components: [
        { glyph: '言', label: 'ことば（言）' },
        { glyph: '十', label: '数のまとまり（十）' }
      ],
      illustrationParts: [
        { part: '言', box: { x: 24, y: 14, w: 100, h: 172 }, preserveAspectRatio: 'none' },
        { part: '十', box: { x: 82, y: 14, w: 104, h: 172 }, preserveAspectRatio: 'none' }
      ]
    },
    /* 記（言＋己・部品合成） */
    {
      char: '記',
      mode: 'phono',
      components: [
        { glyph: '言', label: 'ことば（言）' },
        { glyph: '己', label: 'キ（音）' }
      ],
      illustrationParts: [
        { part: '言', box: { x: 12, y: 10, w: 100, h: 180 }, preserveAspectRatio: 'none' },
        { part: '己', box: { x: 80, y: 18, w: 92, h: 166 }, preserveAspectRatio: 'none' }
      ]
    },
    /* 読（旧字: 讀＝言＋賣・部品合成） */
    {
      char: '読',
      mode: 'phono',
      components: [
        { glyph: '言', label: 'ことば（言）' },
        { glyph: '賣', label: 'トク・イク（音）' }
      ],
      illustrationParts: [
        { part: '言', box: { x: 14, y: 10, w: 94, h: 180 }, preserveAspectRatio: 'none' },
        { part: '賣', box: { x: 74, y: 8, w: 112, h: 184 }, preserveAspectRatio: 'none' }
      ]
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
        { part: '言', box: { x: 10, y: 10, w: 106, h: 180 }, preserveAspectRatio: 'none' },
        { part: '舌', box: { x: 66, y: 10, w: 122, h: 180 }, preserveAspectRatio: 'none' }
      ]
    },
    /* 答（本字: 荅＝艹＋合・部品合成） */
    {
      char: '答',
      mode: 'phono',
      components: [
        { glyph: '艹', label: 'くさ（艹）' },
        { glyph: '合', label: 'ゴウ→トウ（音）' }
      ],
      illustrationParts: [
        { part: '艹', box: { x: 10, y: 8, w: 180, h: 68 }, preserveAspectRatio: 'none' },
        { part: '合', box: { x: 4, y: 66, w: 192, h: 126 }, preserveAspectRatio: 'none' }
      ]
    },
    /* 聞（耳＋門・部品合成：門の両扉のすき間中央下部に耳を配置し Stage 1 と一致） */
    {
      char: '聞',
      mode: 'phono',
      components: [
        { glyph: '耳', label: 'きく耳（耳）' },
        { glyph: '門', label: 'ブン（音）' }
      ],
      illustrationParts: [
        { part: '門', box: { x: -10, y: 2, w: 220, h: 186 }, preserveAspectRatio: 'none' },
        { part: '耳', box: { x: 58, y: 80, w: 84, h: 102 }, preserveAspectRatio: 'xMidYMid meet' }
      ]
    },
    /* 教（爻＋子＋攵・部品合成） */
    {
      char: '教',
      mode: 'ideograph',
      components: [
        { glyph: '爻', label: '交差する算木（爻）' },
        { glyph: '子', label: '子ども（子）' },
        { glyph: '攵', label: 'むちを持つ手（攵）' }
      ],
      illustrationParts: [
        { part: '爻', box: { x: 34, y: 16, w: 72, h: 78 }, preserveAspectRatio: 'none' },
        { part: '子', box: { x: 34, y: 88, w: 72, h: 96 }, preserveAspectRatio: 'none' },
        { part: '攵', box: { x: 90, y: 20, w: 76, h: 162 }, preserveAspectRatio: 'none' }
      ]
    },
    /* 算（竹＋具・部品合成） */
    {
      char: '算',
      mode: 'ideograph',
      components: [
        { glyph: '竹', label: '竹製の算木（竹）' },
        { glyph: '具', label: '計算枠と両手（具）' }
      ],
      illustrationParts: [
        { part: '竹', box: { x: 40, y: 6, w: 120, h: 68 }, preserveAspectRatio: 'none' },
        { part: '具', box: { x: 36, y: 72, w: 128, h: 120 }, preserveAspectRatio: 'none' }
      ]
    }
  );
})();
