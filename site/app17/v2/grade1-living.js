/* app17 v2 小1 いきもの・ひと（バッチ 1-2: 18字）
 * 人・男・女・子・目・耳・口・手・力・犬・虫・貝・生・立・見・入・出・名
 * 各字の最古古文字（甲骨文・金文）の姿勢・向き・シルエットに一致させた図鑑トーンSVG。
 * 女は共通部首「女」、男は「田」（grade1-nature.js）＋「力」（同ファイル）のパーツ合成。
 * 統一パレット（和紙 / 水 / 葉 / 木・土 / 太陽 / 金 / 肌 / 岩 / 藍 / 桃）＋墨線 #3a332c。
 */
window.APP17_V2_ITEMS = window.APP17_V2_ITEMS || [];

(function () {
  'use strict';

  /* =========================================================
     人 — 横向きに立つ人（甲骨文「人」の横顔・前へ伸ばす腕・縦に長い姿勢に一致）
     ========================================================= */
  var HITO_SVG = [
    '<g stroke-linecap="round" stroke-linejoin="round">',
    '  <!-- 後ろ脚 -->',
    '  <path d="M 108 122 C 114 140 120 158 124 172 L 136 172 C 132 154 128 138 124 120 Z" fill="#2d5478" stroke="#3a332c" stroke-width="5"/>',
    '  <path d="M 120 174 C 126 170 138 170 144 174 C 146 178 142 182 136 182 L 122 182 C 116 182 116 176 120 174 Z" fill="#f4dec2" stroke="#3a332c" stroke-width="4.6"/>',
    '  <!-- 前脚（左へ踏み出す） -->',
    '  <path d="M 96 122 C 96 140 94 158 92 172 L 106 174 C 108 158 110 140 112 122 Z" fill="#2d5478" stroke="#3a332c" stroke-width="5"/>',
    '  <path d="M 88 174 C 92 170 104 170 110 174 C 112 178 108 182 102 182 L 86 182 C 80 182 82 176 88 174 Z" fill="#f4dec2" stroke="#3a332c" stroke-width="4.6"/>',
    '  <!-- 胴（藍の着物・やや前かがみ） -->',
    '  <path d="M 90 58 C 84 78 84 100 90 126 L 122 128 C 124 108 124 84 120 60 C 110 54 100 54 90 58 Z" fill="#4d7ea8" stroke="#3a332c" stroke-width="5.2"/>',
    '  <path d="M 96 64 C 94 82 95 100 100 120" fill="none" stroke="#9fc3e0" stroke-width="3.6"/>',
    '  <path d="M 114 64 C 116 84 116 104 114 122" fill="none" stroke="#2d5478" stroke-width="3"/>',
    '  <!-- 帯 -->',
    '  <path d="M 88 98 C 100 96 114 96 123 98 L 124 108 C 114 106 100 106 88 108 Z" fill="#e8b84b" stroke="#3a332c" stroke-width="4.2"/>',
    '  <!-- 手（前へ伸ばす） -->',
    '  <circle cx="66" cy="120" r="9" fill="#f4dec2" stroke="#3a332c" stroke-width="4.4"/>',
    '  <path d="M 96 66 C 86 82 76 100 68 114 L 80 122 C 90 108 100 90 108 72 Z" fill="#4d7ea8" stroke="#3a332c" stroke-width="5"/>',
    '  <path d="M 72 112 C 77 108 81 110 83 116" fill="none" stroke="#9fc3e0" stroke-width="3.2"/>',
    '  <!-- 首 -->',
    '  <rect x="97" y="48" width="14" height="16" rx="5" fill="#f4dec2" stroke="#3a332c" stroke-width="4.2"/>',
    '  <!-- 頭（左向きの横顔） -->',
    '  <circle cx="106" cy="35" r="17.5" fill="#f4dec2" stroke="#3a332c" stroke-width="5.2"/>',
    '  <path d="M 89 35 C 89 21 104 15 116 21 C 122 25 124 33 121 40 C 118 30 109 26 99 28 C 94 29 91 32 89 35 Z" fill="#3a332c" stroke="#3a332c" stroke-width="3.4"/>',
    '  <circle cx="97" cy="36" r="2.6" fill="#3a332c"/>',
    '  <path d="M 97 43 C 100 46 105 46 108 43" fill="none" stroke="#3a332c" stroke-width="2.8"/>',
    '  <ellipse cx="93" cy="43" rx="3.6" ry="2.4" fill="#f8b195"/>',
    '</g>'
  ].join('');

  /* =========================================================
     子 — 両手を広げた赤ちゃん（甲骨文「子」の大きな頭・上げた両腕・縦の体に一致）
     ========================================================= */
  var KO_SVG = [
    '<g stroke-linecap="round" stroke-linejoin="round">',
    '  <!-- 脚と足 -->',
    '  <path d="M 88 130 L 86 162" fill="none" stroke="#3a332c" stroke-width="23"/>',
    '  <path d="M 88 130 L 86 162" fill="none" stroke="#f4dec2" stroke-width="14"/>',
    '  <path d="M 114 130 L 118 162" fill="none" stroke="#3a332c" stroke-width="23"/>',
    '  <path d="M 114 130 L 118 162" fill="none" stroke="#f4dec2" stroke-width="14"/>',
    '  <ellipse cx="84" cy="170" rx="11" ry="6.5" fill="#f4dec2" stroke="#3a332c" stroke-width="4.6"/>',
    '  <ellipse cx="120" cy="170" rx="11" ry="6.5" fill="#f4dec2" stroke="#3a332c" stroke-width="4.6"/>',
    '  <!-- 両手を広げる腕 -->',
    '  <path d="M 84 82 C 72 78 62 66 58 52" fill="none" stroke="#3a332c" stroke-width="21"/>',
    '  <path d="M 84 82 C 72 78 62 66 58 52" fill="none" stroke="#fff6e8" stroke-width="12.5"/>',
    '  <path d="M 116 82 C 128 78 138 66 142 52" fill="none" stroke="#3a332c" stroke-width="21"/>',
    '  <path d="M 116 82 C 128 78 138 66 142 52" fill="none" stroke="#fff6e8" stroke-width="12.5"/>',
    '  <circle cx="58" cy="50" r="8.5" fill="#f4dec2" stroke="#3a332c" stroke-width="4.4"/>',
    '  <circle cx="142" cy="50" r="8.5" fill="#f4dec2" stroke="#3a332c" stroke-width="4.4"/>',
    '  <!-- 体（白い産着） -->',
    '  <path d="M 80 72 C 74 88 74 110 80 130 L 120 130 C 126 110 126 88 120 72 C 110 66 90 66 80 72 Z" fill="#fff6e8" stroke="#3a332c" stroke-width="5.2"/>',
    '  <path d="M 114 76 C 119 94 119 110 115 126" fill="none" stroke="#d6b692" stroke-width="3.4"/>',
    '  <path d="M 90 72 L 100 84 L 110 72" fill="none" stroke="#e36846" stroke-width="4"/>',
    '  <!-- 頭（大きな丸顔） -->',
    '  <rect x="72" y="18" width="56" height="52" rx="20" fill="#f4dec2" stroke="#3a332c" stroke-width="5.2"/>',
    '  <path d="M 95 20 C 98 14 108 14 110 20 C 106 18 99 18 95 20 Z" fill="#3a332c" stroke="#3a332c" stroke-width="3"/>',
    '  <path d="M 86 25 C 92 21 102 21 106 25" fill="none" stroke="#3a332c" stroke-width="3"/>',
    '  <circle cx="88" cy="44" r="3.4" fill="#3a332c"/>',
    '  <circle cx="112" cy="44" r="3.4" fill="#3a332c"/>',
    '  <path d="M 94 52 C 98 57 102 57 106 52" fill="none" stroke="#3a332c" stroke-width="3"/>',
    '  <ellipse cx="80" cy="51" rx="5" ry="3" fill="#f8b195"/>',
    '  <ellipse cx="120" cy="51" rx="5" ry="3" fill="#f8b195"/>',
    '</g>'
  ].join('');

  /* =========================================================
     目 — まぶたと黒目・瞳の目（甲骨文「目」の横長の目・右へ尖る目尻・瞳に一致）
     ========================================================= */
  var ME_SVG = [
    '<g stroke-linecap="round" stroke-linejoin="round">',
    '  <!-- 目のかたち（右へ尖る） -->',
    '  <path d="M 16 104 C 34 72 86 52 138 54 C 160 55 176 66 184 84 C 166 122 128 142 88 142 C 52 142 28 128 16 104 Z" fill="#fff6e8" stroke="#3a332c" stroke-width="5.5"/>',
    '  <path d="M 30 118 C 64 138 118 138 158 112 C 136 136 110 142 88 142 C 62 142 42 134 30 118 Z" fill="#f4dec2" opacity="0.65"/>',
    '  <!-- まぶたのしわ -->',
    '  <path d="M 38 66 C 76 44 132 40 174 60" fill="none" stroke="#63584d" stroke-width="3.4"/>',
    '  <!-- 黒目と瞳 -->',
    '  <circle cx="104" cy="98" r="28" fill="#9e6d43" stroke="#3a332c" stroke-width="4.8"/>',
    '  <circle cx="104" cy="98" r="19" fill="#d4ab82" opacity="0.55"/>',
    '  <circle cx="104" cy="98" r="13" fill="#3a332c"/>',
    '  <circle cx="95" cy="88" r="7.5" fill="#fff6e8"/>',
    '  <circle cx="113" cy="107" r="3.2" fill="#fff6e8"/>',
    '  <!-- まつげ -->',
    '  <path d="M 174 77 L 183 70" fill="none" stroke="#3a332c" stroke-width="4"/>',
    '  <path d="M 180 88 L 185 90" fill="none" stroke="#3a332c" stroke-width="4"/>',
    '  <path d="M 24 98 C 28 100 30 104 30 108" fill="none" stroke="#63584d" stroke-width="3"/>',
    '  <!-- きらめき -->',
    '  <path d="M 52 92 L 53.5 96 L 57.5 97.5 L 53.5 99 L 52 103 L 50.5 99 L 46.5 97.5 L 50.5 96 Z" fill="#fae39e" stroke="#3a332c" stroke-width="2"/>',
    '</g>'
  ].join('');

  /* =========================================================
     耳 — 耳たぶと耳の穴の耳（甲骨文「耳」の縦長カーブ・右側の切れ込みに一致）
     ========================================================= */
  var MIMI_SVG = [
    '<g stroke-linecap="round" stroke-linejoin="round">',
    '  <!-- 耳の外わく -->',
    '  <path d="M 132 22 C 114 12 88 16 70 38 C 50 62 46 98 58 130 C 70 160 96 182 126 184 C 142 185 152 174 146 162 C 140 152 126 150 112 146 C 98 142 88 132 84 118 C 96 122 110 116 118 104 C 124 94 126 82 122 72 C 110 76 98 70 94 60 C 104 56 116 46 124 34 C 128 28 132 24 132 22 Z" fill="#f4dec2" stroke="#3a332c" stroke-width="5.2"/>',
    '  <!-- 耳の内がわの影 -->',
    '  <path d="M 110 62 C 100 74 96 90 99 106 C 102 122 114 136 130 142" fill="none" stroke="#d6b692" stroke-width="10"/>',
    '  <!-- 耳の内側の折れ -->',
    '  <path d="M 120 56 C 110 68 104 84 104 100 C 104 118 114 132 128 140" fill="none" stroke="#3a332c" stroke-width="3.2"/>',
    '  <!-- 耳の穴 -->',
    '  <path d="M 110 92 C 104 98 103 108 108 116 C 113 122 121 122 126 116" fill="none" stroke="#3a332c" stroke-width="3.6"/>',
    '  <ellipse cx="116" cy="110" rx="5" ry="7.5" fill="#9e6d43" stroke="#3a332c" stroke-width="3"/>',
    '  <!-- 耳たぶ -->',
    '  <path d="M 128 162 C 136 164 142 170 140 177" fill="none" stroke="#d6b692" stroke-width="4.2"/>',
    '  <!-- ハイライト -->',
    '  <path d="M 68 48 C 56 72 55 104 66 128" fill="none" stroke="#fff6e8" stroke-width="4.4"/>',
    '</g>'
  ].join('');

  /* =========================================================
     口 — 大きく開いた口とくちびる（甲骨文「口」の上へ開くU字の縦長の形に一致）
     ========================================================= */
  var KUCHI_SVG = [
    '<g stroke-linecap="round" stroke-linejoin="round">',
    '  <!-- 口腔 -->',
    '  <path d="M 62 20 L 138 20 C 142 62 144 102 138 134 C 132 164 118 180 100 180 C 82 180 68 164 62 134 C 56 102 58 62 62 20 Z" fill="#c45c5c"/>',
    '  <!-- 舌 -->',
    '  <path d="M 74 146 C 84 138 116 138 126 146 C 132 158 122 172 100 172 C 78 172 68 158 74 146 Z" fill="#e88c8c" stroke="#3a332c" stroke-width="4.2"/>',
    '  <path d="M 100 150 L 100 166" fill="none" stroke="#c45c5c" stroke-width="3.2"/>',
    '  <!-- くちびる -->',
    '  <path d="M 54 18 C 48 58 44 104 52 136 C 60 168 78 184 100 184 C 122 184 140 168 148 136 C 156 104 152 58 146 18 L 126 18 C 130 58 132 100 126 130 C 121 154 112 166 100 166 C 88 166 79 154 74 130 C 68 100 70 58 74 18 Z" fill="#e88c8c" stroke="#3a332c" stroke-width="5.2"/>',
    '  <!-- くちびるの光と影 -->',
    '  <path d="M 62 34 C 56 70 56 106 62 132" fill="none" stroke="#fad0d0" stroke-width="4.4"/>',
    '  <path d="M 84 172 C 94 177 108 177 118 171" fill="none" stroke="#fad0d0" stroke-width="3.8"/>',
    '  <path d="M 140 36 C 146 74 146 108 138 136" fill="none" stroke="#c45c5c" stroke-width="3.4"/>',
    '</g>'
  ].join('');

  /* =========================================================
     手 — 5本の指を広げた手（金文「手」の枝分かれする指・縦長のシルエットに一致）
     ========================================================= */
  var TE_SVG = [
    '<g stroke-linecap="round" stroke-linejoin="round">',
    '  <!-- 5本の指 -->',
    '  <path d="M 80 126 C 66 118 54 104 50 88" fill="none" stroke="#3a332c" stroke-width="21"/>',
    '  <path d="M 80 126 C 66 118 54 104 50 88" fill="none" stroke="#f4dec2" stroke-width="12.5"/>',
    '  <path d="M 85 104 C 78 78 72 52 70 36" fill="none" stroke="#3a332c" stroke-width="21"/>',
    '  <path d="M 85 104 C 78 78 72 52 70 36" fill="none" stroke="#f4dec2" stroke-width="12.5"/>',
    '  <path d="M 99 96 C 98 66 100 40 102 24" fill="none" stroke="#3a332c" stroke-width="21"/>',
    '  <path d="M 99 96 C 98 66 100 40 102 24" fill="none" stroke="#f4dec2" stroke-width="12.5"/>',
    '  <path d="M 113 102 C 119 76 127 54 132 42" fill="none" stroke="#3a332c" stroke-width="21"/>',
    '  <path d="M 113 102 C 119 76 127 54 132 42" fill="none" stroke="#f4dec2" stroke-width="12.5"/>',
    '  <path d="M 120 124 C 134 118 148 104 154 94" fill="none" stroke="#3a332c" stroke-width="21"/>',
    '  <path d="M 120 124 C 134 118 148 104 154 94" fill="none" stroke="#f4dec2" stroke-width="12.5"/>',
    '  <!-- 手首 -->',
    '  <path d="M 100 146 L 100 170" fill="none" stroke="#3a332c" stroke-width="33"/>',
    '  <path d="M 100 146 L 100 170" fill="none" stroke="#f4dec2" stroke-width="24"/>',
    '  <!-- 手のひら -->',
    '  <path d="M 78 112 C 74 96 84 84 100 84 C 116 84 126 96 122 112 C 124 132 118 148 110 160 L 90 160 C 82 148 76 132 78 112 Z" fill="#f4dec2" stroke="#3a332c" stroke-width="5.2"/>',
    '  <path d="M 86 112 C 94 118 106 118 114 112" fill="none" stroke="#d6b692" stroke-width="3.4"/>',
    '  <path d="M 92 132 C 99 136 106 136 112 131" fill="none" stroke="#d6b692" stroke-width="3.4"/>',
    '  <path d="M 88 96 C 92 90 98 88 104 88" fill="none" stroke="#fff6e8" stroke-width="4"/>',
    '  <!-- 赤い組ひも -->',
    '  <path d="M 82 162 C 92 168 108 168 118 162 L 118 175 C 108 181 92 181 82 175 Z" fill="#e36846" stroke="#3a332c" stroke-width="4.2"/>',
    '</g>'
  ].join('');

  /* =========================================================
     力 — 田んぼを耕すすき（農具）（甲骨文「力」の長い柄＋交差する刃の形に一致）
     ========================================================= */
  var CHIKARA_SVG = [
    '<g stroke-linecap="round" stroke-linejoin="round" transform="translate(100 104) scale(1.12) translate(-100 -104)">',
    '  <!-- 石の刃 -->',
    '  <path d="M 78 88 C 84 88 87 92 88 98 C 94 124 102 152 112 174" fill="none" stroke="#3a332c" stroke-width="22"/>',
    '  <path d="M 78 88 C 84 88 87 92 88 98 C 94 124 102 152 112 174" fill="none" stroke="#8e9aa3" stroke-width="13.5"/>',
    '  <path d="M 80 98 C 86 122 94 148 104 170" fill="none" stroke="#cbd4db" stroke-width="3.6"/>',
    '  <path d="M 88 94 C 94 120 102 146 113 168" fill="none" stroke="#5d6870" stroke-width="2.8"/>',
    '  <!-- 木の柄 -->',
    '  <path d="M 136 30 C 136 70 126 106 106 138 C 94 156 80 168 66 176" fill="none" stroke="#3a332c" stroke-width="21"/>',
    '  <path d="M 136 30 C 136 70 126 106 106 138 C 94 156 80 168 66 176" fill="none" stroke="#9e6d43" stroke-width="12.5"/>',
    '  <path d="M 131 40 C 131 72 123 104 105 134 C 95 150 83 162 72 170" fill="none" stroke="#d4ab82" stroke-width="3.4"/>',
    '  <path d="M 140 46 C 140 74 132 106 116 132" fill="none" stroke="#6b4527" stroke-width="2.8"/>',
    '  <!-- しばり紐 -->',
    '  <path d="M 88 148 L 108 160" fill="none" stroke="#3a332c" stroke-width="9"/>',
    '  <path d="M 88 148 L 108 160" fill="none" stroke="#e8b84b" stroke-width="4.5"/>',
    '  <path d="M 90 141 L 110 153" fill="none" stroke="#3a332c" stroke-width="9"/>',
    '  <path d="M 90 141 L 110 153" fill="none" stroke="#e8b84b" stroke-width="4.5"/>',
    '</g>'
  ].join('');

  /* =========================================================
     犬 — 耳を立ててしっぽを巻いた犬（甲骨文「犬」の縦長の姿勢・巻いた尾に一致）
     ========================================================= */
  var INU_SVG = [
    '<g stroke-linecap="round" stroke-linejoin="round">',
    '  <!-- 巻いたしっぽ -->',
    '  <path d="M 134 146 C 154 150 166 136 160 120 C 156 110 144 110 140 120" fill="none" stroke="#3a332c" stroke-width="21"/>',
    '  <path d="M 134 146 C 154 150 166 136 160 120 C 156 110 144 110 140 120" fill="none" stroke="#d4ab82" stroke-width="12.5"/>',
    '  <path d="M 148 140 C 158 134 160 124 154 116" fill="none" stroke="#9e6d43" stroke-width="3"/>',
    '  <!-- からだ -->',
    '  <path d="M 84 62 C 74 86 74 118 82 146 C 88 164 104 172 122 170 C 140 168 148 150 146 128 C 144 106 134 82 124 62 C 112 56 96 56 84 62 Z" fill="#d4ab82" stroke="#3a332c" stroke-width="5.2"/>',
    '  <path d="M 90 84 C 84 106 86 132 96 150 C 104 162 118 160 124 146 C 118 120 114 96 118 72 C 108 70 96 74 90 84 Z" fill="#fff6e8"/>',
    '  <!-- 後ろ脚 -->',
    '  <ellipse cx="130" cy="148" rx="22" ry="24" fill="#d4ab82" stroke="#3a332c" stroke-width="5"/>',
    '  <path d="M 140 132 C 148 142 148 156 140 164" fill="none" stroke="#9e6d43" stroke-width="3.4"/>',
    '  <ellipse cx="124" cy="174" rx="18" ry="8" fill="#fff6e8" stroke="#3a332c" stroke-width="4.6"/>',
    '  <!-- 前脚 -->',
    '  <path d="M 108 142 L 106 168" fill="none" stroke="#3a332c" stroke-width="19"/>',
    '  <path d="M 108 142 L 106 168" fill="none" stroke="#9e6d43" stroke-width="10.5"/>',
    '  <ellipse cx="104" cy="174" rx="12" ry="7" fill="#fff6e8" stroke="#3a332c" stroke-width="4.4"/>',
    '  <path d="M 96 140 L 92 170" fill="none" stroke="#3a332c" stroke-width="21"/>',
    '  <path d="M 96 140 L 92 170" fill="none" stroke="#d4ab82" stroke-width="12.5"/>',
    '  <ellipse cx="88" cy="176" rx="13" ry="8" fill="#fff6e8" stroke="#3a332c" stroke-width="4.6"/>',
    '  <!-- 耳（耳を立てる） -->',
    '  <path d="M 84 34 C 80 24 82 16 88 17 C 94 20 100 28 103 36 Z" fill="#d4ab82" stroke="#3a332c" stroke-width="4.8"/>',
    '  <path d="M 112 34 C 118 22 130 16 136 20 C 136 28 130 36 124 40 Z" fill="#d4ab82" stroke="#3a332c" stroke-width="4.8"/>',
    '  <path d="M 87 30 C 86 25 87 22 89 22 C 92 25 96 30 98 34 Z" fill="#f4dec2"/>',
    '  <path d="M 118 33 C 122 26 128 22 131 23 C 131 28 127 33 123 36 Z" fill="#f4dec2"/>',
    '  <!-- 頭 -->',
    '  <circle cx="102" cy="46" r="22" fill="#d4ab82" stroke="#3a332c" stroke-width="5.2"/>',
    '  <ellipse cx="82" cy="54" rx="17" ry="13" fill="#fff6e8" stroke="#3a332c" stroke-width="4.8"/>',
    '  <ellipse cx="68" cy="50" rx="6.5" ry="4.8" transform="rotate(-15 68 50)" fill="#3a332c"/>',
    '  <path d="M 70 58 C 76 63 84 62 89 57" fill="none" stroke="#3a332c" stroke-width="3.2"/>',
    '  <path d="M 76 61 C 75 70 85 70 85 61 Z" fill="#e88c8c" stroke="#3a332c" stroke-width="3"/>',
    '  <circle cx="96" cy="43" r="3.6" fill="#3a332c"/>',
    '  <circle cx="95" cy="42" r="1.2" fill="#fff6e8"/>',
    '  <ellipse cx="94" cy="31" rx="3.2" ry="4.2" fill="#fff6e8"/>',
    '  <ellipse cx="107" cy="31" rx="3.2" ry="4.2" fill="#fff6e8"/>',
    '  <!-- 首輪 -->',
    '  <path d="M 82 68 C 94 76 112 76 124 68 L 122 78 C 110 84 94 84 84 78 Z" fill="#e36846" stroke="#3a332c" stroke-width="4.2"/>',
    '  <circle cx="101" cy="82" r="5" fill="#e8b84b" stroke="#3a332c" stroke-width="3.4"/>',
    '</g>'
  ].join('');

  /* =========================================================
     虫 — 頭を上に向けた三角の頭のマムシ（えりを広げ、S字の体に巻いた尾）
     ========================================================= */
  var MUSHI_SVG = [
    '<g stroke-linecap="round" stroke-linejoin="round">',
    '<!-- えりを広げたマムシの体（S字にうねる胴） -->',
    '<path d="M 98 66 C 98 78 94 88 90 100 C 85 114 83 126 85 140 C 87 154 93 162 100 164 C 107 166 113 158 115 148 C 117 140 119 136 121 132" fill="none" stroke="#3a332c" stroke-width="23"/>',
    '<path d="M 98 66 C 98 78 94 88 90 100 C 85 114 83 126 85 140 C 87 154 93 162 100 164 C 107 166 113 158 115 148 C 117 140 119 136 121 132" fill="none" stroke="#68a365" stroke-width="15"/>',
    '<!-- 背中のまだら模様 -->',
    '<path d="M 90 92 L 94 106 L 87 112 L 95 116 L 88 124" fill="none" stroke="#3f7340" stroke-width="3.6"/>',
    '<path d="M 86 136 L 94 140 L 88 148 L 96 152" fill="none" stroke="#3f7340" stroke-width="3.6"/>',
    '<ellipse cx="103" cy="158" rx="4.6" ry="3" transform="rotate(20 103 158)" fill="#3f7340" opacity="0.8"/>',
    '<ellipse cx="97" cy="120" rx="4.4" ry="2.8" transform="rotate(70 97 120)" fill="#3f7340" opacity="0.8"/>',
    '<!-- えり（左右に広げたフリル） -->',
    '<path d="M 94 60 C 88 66 74 80 62 99 C 74 103 86 96 92 84 Z" fill="#68a365" stroke="#3a332c" stroke-width="4.8"/>',
    '<path d="M 100 60 C 112 68 126 78 138 91 C 126 97 112 88 102 76 Z" fill="#68a365" stroke="#3a332c" stroke-width="4.8"/>',
    '<path d="M 88 70 C 80 80 72 90 66 96 C 76 97 84 90 88 82 Z" fill="#9ccf8f"/>',
    '<path d="M 104 68 C 114 74 124 82 132 89 C 124 90 114 84 104 76 Z" fill="#9ccf8f"/>',
    '<circle cx="79" cy="88" r="2.2" fill="#3f7340"/>',
    '<circle cx="117" cy="80" r="2.2" fill="#3f7340"/>',
    '<!-- 上を向いた三角の頭 -->',
    '<path d="M 86 24 C 93 30 102 38 106 46 C 109 53 104 59 97 59 C 90 59 82 53 80 46 C 78 39 82 30 86 24 Z" fill="#68a365" stroke="#3a332c" stroke-width="5"/>',
    '<path d="M 86 29 C 90 33 95 38 98 43" fill="none" stroke="#9ccf8f" stroke-width="3"/>',
    '<!-- 目と鼻先の表情 -->',
    '<circle cx="89" cy="47" r="4.4" fill="#fae39e" stroke="#3a332c" stroke-width="2.8"/>',
    '<circle cx="89" cy="47" r="1.8" fill="#3a332c"/>',
    '<circle cx="101" cy="49" r="4.4" fill="#fae39e" stroke="#3a332c" stroke-width="2.8"/>',
    '<circle cx="101" cy="49" r="1.8" fill="#3a332c"/>',
    '<path d="M 92 54 C 94 57 97 57 99 55" fill="none" stroke="#3a332c" stroke-width="2.4"/>',
    '<!-- ちょこんと出た二股の舌 -->',
    '<path d="M 95 56 C 91 60 89 62 85 65" fill="none" stroke="#3a332c" stroke-width="4"/>',
    '<path d="M 95 56 C 91 60 89 62 85 65" fill="none" stroke="#c45c5c" stroke-width="2"/>',
    '<path d="M 94 57 C 93 62 92 65 90 69" fill="none" stroke="#3a332c" stroke-width="4"/>',
    '<path d="M 94 57 C 93 62 92 65 90 69" fill="none" stroke="#c45c5c" stroke-width="2"/>',
    '<!-- 尾先の飾り -->',
    '<path d="M 119 138 C 122 134 125 130 127 125 C 128 132 125 138 120 141 Z" fill="#fae39e" stroke="#3a332c" stroke-width="3.4"/>',
    '</g>'
  ].join('');

  /* =========================================================
     貝 — 海のタカラガイ（子安貝）（甲骨文「貝」の二枚貝の縦長シルエット・中央の割れに一致）
     ========================================================= */
  var KAI_SVG = [
    '<g stroke-linecap="round" stroke-linejoin="round">',
    '  <!-- 貝がらの本体 -->',
    '  <path d="M 100 26 C 92 16 84 16 78 24 C 62 42 54 68 54 98 C 54 132 66 162 88 178 C 94 182 100 180 100 174 C 100 180 106 182 112 178 C 134 162 146 132 146 98 C 146 68 138 42 122 24 C 116 16 108 16 100 26 Z" fill="#fff6e8" stroke="#3a332c" stroke-width="5.2"/>',
    '  <!-- 内がわの筋 -->',
    '  <path d="M 82 44 C 70 66 66 96 74 128 C 80 150 90 164 98 172" fill="none" stroke="#d6b692" stroke-width="7"/>',
    '  <path d="M 118 44 C 130 66 134 96 126 128 C 120 150 110 164 102 172" fill="none" stroke="#d6b692" stroke-width="7"/>',
    '  <path d="M 80 52 C 70 72 68 98 75 126" fill="none" stroke="#9e6d43" stroke-width="2.8"/>',
    '  <path d="M 120 52 C 130 72 132 98 125 126" fill="none" stroke="#9e6d43" stroke-width="2.8"/>',
    '  <!-- 貝がらの口（歯） -->',
    '  <path d="M 100 92 C 105 114 105 146 100 170 C 95 146 95 114 100 92 Z" fill="#6b4527" stroke="#3a332c" stroke-width="4.2"/>',
    '  <path d="M 94 112 L 106 114" fill="none" stroke="#fff6e8" stroke-width="3.2"/>',
    '  <path d="M 94 126 L 106 128" fill="none" stroke="#fff6e8" stroke-width="3.2"/>',
    '  <path d="M 94 140 L 106 142" fill="none" stroke="#fff6e8" stroke-width="3.2"/>',
    '  <path d="M 95 154 L 105 156" fill="none" stroke="#fff6e8" stroke-width="3.2"/>',
    '  <!-- 光 -->',
    '  <path d="M 76 34 C 68 50 64 70 64 90" fill="none" stroke="#f4dec2" stroke-width="4" opacity="0.9"/>',
    '  <!-- きらめき -->',
    '  <path d="M 42 44 L 44 50 L 50 52 L 44 54 L 42 60 L 40 54 L 34 52 L 40 50 Z" fill="#fae39e" stroke="#3a332c" stroke-width="2.2"/>',
    '  <path d="M 158 118 L 159.5 122 L 164 123.5 L 159.5 125 L 158 129 L 156.5 125 L 152 123.5 L 156.5 122 Z" fill="#fae39e" stroke="#3a332c" stroke-width="2"/>',
    '</g>'
  ].join('');

  /* =========================================================
     生 — 土の上に芽がのび出す（甲骨文「生」の横の大地・まっすぐな茎・左右の芽に一致）
     ========================================================= */
  var SEI_SVG = [
    '<g stroke-linecap="round" stroke-linejoin="round">',
    '  <!-- 大地 -->',
    '  <path d="M 26 174 C 44 162 156 162 174 174 C 168 183 32 183 26 174 Z" fill="#9e6d43" stroke="#3a332c" stroke-width="5"/>',
    '  <path d="M 44 172 C 70 166 130 166 156 172" fill="none" stroke="#d4ab82" stroke-width="3.6"/>',
    '  <ellipse cx="60" cy="177" rx="3.2" ry="2" fill="#6b4527"/>',
    '  <ellipse cx="140" cy="177" rx="3.2" ry="2" fill="#6b4527"/>',
    '  <!-- 茎 -->',
    '  <path d="M 100 168 L 100 38" fill="none" stroke="#3a332c" stroke-width="22"/>',
    '  <path d="M 100 168 L 100 38" fill="none" stroke="#68a365" stroke-width="13"/>',
    '  <path d="M 97 54 L 97 158" fill="none" stroke="#b5dcb0" stroke-width="3.2"/>',
    '  <path d="M 104 54 L 104 158" fill="none" stroke="#3f7340" stroke-width="2.8"/>',
    '  <!-- 左右の芽 -->',
    '  <path d="M 96 136 C 86 118 70 104 50 100 C 54 120 72 138 96 144 Z" fill="#68a365" stroke="#3a332c" stroke-width="5"/>',
    '  <path d="M 90 134 C 78 120 66 110 58 106" fill="none" stroke="#3f7340" stroke-width="3.2"/>',
    '  <path d="M 104 136 C 114 118 130 104 150 100 C 146 120 128 138 104 144 Z" fill="#68a365" stroke="#3a332c" stroke-width="5"/>',
    '  <path d="M 110 134 C 122 120 134 110 142 106" fill="none" stroke="#3f7340" stroke-width="3.2"/>',
    '  <!-- 芽先 -->',
    '  <path d="M 100 18 C 111 27 111 42 100 52 C 89 42 89 27 100 18 Z" fill="#b5dcb0" stroke="#3a332c" stroke-width="4.6"/>',
    '</g>'
  ].join('');

  /* =========================================================
     立 — 地面の上に両足で立つ人（甲骨文「立」の八の字の腕・まっすぐな体・大地に一致）
     ========================================================= */
  var RITSU_SVG = [
    '<g stroke-linecap="round" stroke-linejoin="round">',
    '  <!-- 大地 -->',
    '  <path d="M 34 176 C 56 168 144 168 166 176 C 160 185 40 185 34 176 Z" fill="#9e6d43" stroke="#3a332c" stroke-width="5"/>',
    '  <path d="M 50 175 C 74 170 126 170 150 175" fill="none" stroke="#d4ab82" stroke-width="3.4"/>',
    '  <!-- 脚 -->',
    '  <path d="M 92 120 L 82 168" fill="none" stroke="#3a332c" stroke-width="23"/>',
    '  <path d="M 92 120 L 82 168" fill="none" stroke="#4d7ea8" stroke-width="14"/>',
    '  <path d="M 108 120 L 118 168" fill="none" stroke="#3a332c" stroke-width="23"/>',
    '  <path d="M 108 120 L 118 168" fill="none" stroke="#4d7ea8" stroke-width="14"/>',
    '  <ellipse cx="78" cy="173" rx="13" ry="7" fill="#6b4527" stroke="#3a332c" stroke-width="4.4"/>',
    '  <ellipse cx="122" cy="173" rx="13" ry="7" fill="#6b4527" stroke="#3a332c" stroke-width="4.4"/>',
    '  <!-- 腕（八の字に下ろす） -->',
    '  <path d="M 84 70 C 72 82 58 98 50 110" fill="none" stroke="#3a332c" stroke-width="20"/>',
    '  <path d="M 84 70 C 72 82 58 98 50 110" fill="none" stroke="#4d7ea8" stroke-width="11.5"/>',
    '  <path d="M 116 70 C 128 82 142 98 150 110" fill="none" stroke="#3a332c" stroke-width="20"/>',
    '  <path d="M 116 70 C 128 82 142 98 150 110" fill="none" stroke="#4d7ea8" stroke-width="11.5"/>',
    '  <circle cx="46" cy="118" r="8.5" fill="#f4dec2" stroke="#3a332c" stroke-width="4.4"/>',
    '  <circle cx="154" cy="118" r="8.5" fill="#f4dec2" stroke="#3a332c" stroke-width="4.4"/>',
    '  <!-- 胴 -->',
    '  <path d="M 80 64 C 76 82 78 104 84 124 L 116 124 C 122 104 124 82 120 64 C 110 58 90 58 80 64 Z" fill="#4d7ea8" stroke="#3a332c" stroke-width="5.2"/>',
    '  <path d="M 90 70 C 88 86 89 102 92 118" fill="none" stroke="#9fc3e0" stroke-width="3.4"/>',
    '  <path d="M 112 70 C 114 86 114 102 112 116" fill="none" stroke="#2d5478" stroke-width="3"/>',
    '  <!-- 帯 -->',
    '  <path d="M 80 100 C 92 98 108 98 121 100 L 122 110 C 108 108 92 108 80 110 Z" fill="#e8b84b" stroke="#3a332c" stroke-width="4.2"/>',
    '  <!-- 首と頭 -->',
    '  <rect x="93" y="52" width="14" height="14" rx="5" fill="#f4dec2" stroke="#3a332c" stroke-width="4.2"/>',
    '  <circle cx="100" cy="40" r="19" fill="#f4dec2" stroke="#3a332c" stroke-width="5.2"/>',
    '  <path d="M 82 36 C 84 20 104 14 116 24 C 122 30 120 40 116 44 C 112 32 98 28 88 32 Z" fill="#3a332c" stroke="#3a332c" stroke-width="3.4"/>',
    '  <circle cx="94" cy="42" r="2.7" fill="#3a332c"/>',
    '  <circle cx="106" cy="42" r="2.7" fill="#3a332c"/>',
    '  <path d="M 95 49 C 98 52 102 52 105 49" fill="none" stroke="#3a332c" stroke-width="2.8"/>',
    '  <ellipse cx="88" cy="48" rx="3.6" ry="2.2" fill="#f8b195"/>',
    '  <ellipse cx="112" cy="48" rx="3.6" ry="2.2" fill="#f8b195"/>',
    '</g>'
  ].join('');

  /* =========================================================
     見 — 大きな目をのせた、ひざまずく人（甲骨文「見」の目＋跪く人に一致）
     ========================================================= */
  var KEN_SVG = [
    '<g stroke-linecap="round" stroke-linejoin="round">',
    '  <!-- 目（頭の大きな目） -->',
    '  <path d="M 46 66 C 58 42 88 26 120 24 C 138 23 152 32 158 44 C 148 66 120 82 90 84 C 68 86 54 78 46 66 Z" fill="#fff6e8" stroke="#3a332c" stroke-width="5.2"/>',
    '  <path d="M 60 38 C 82 24 116 18 144 26" fill="none" stroke="#63584d" stroke-width="3.2"/>',
    '  <circle cx="98" cy="54" r="19" fill="#9e6d43" stroke="#3a332c" stroke-width="4.6"/>',
    '  <circle cx="98" cy="54" r="9.5" fill="#3a332c"/>',
    '  <circle cx="91" cy="47" r="5.5" fill="#fff6e8"/>',
    '  <circle cx="105" cy="61" r="2.4" fill="#fff6e8"/>',
    '  <!-- 首 -->',
    '  <path d="M 100 86 L 100 100" fill="none" stroke="#3a332c" stroke-width="20"/>',
    '  <path d="M 100 86 L 100 100" fill="none" stroke="#f4dec2" stroke-width="11"/>',
    '  <!-- 胴（藍の着物） -->',
    '  <path d="M 84 96 C 80 114 86 132 98 140 L 120 132 C 124 114 120 102 112 94 C 102 92 92 92 84 96 Z" fill="#4d7ea8" stroke="#3a332c" stroke-width="5.2"/>',
    '  <path d="M 90 102 C 88 116 90 126 96 134" fill="none" stroke="#9fc3e0" stroke-width="3.2"/>',
    '  <!-- 前へ伸ばす腕 -->',
    '  <path d="M 88 108 C 78 118 66 126 56 130" fill="none" stroke="#3a332c" stroke-width="19"/>',
    '  <path d="M 88 108 C 78 118 66 126 56 130" fill="none" stroke="#4d7ea8" stroke-width="10.5"/>',
    '  <circle cx="52" cy="133" r="8" fill="#f4dec2" stroke="#3a332c" stroke-width="4.2"/>',
    '  <!-- ひざまずく脚 -->',
    '  <path d="M 78 140 C 68 152 68 168 82 176 L 130 176 C 142 170 146 158 138 148 C 122 140 96 136 78 140 Z" fill="#2d5478" stroke="#3a332c" stroke-width="5.2"/>',
    '  <path d="M 86 150 C 98 144 116 144 128 150" fill="none" stroke="#4d7ea8" stroke-width="3.4"/>',
    '  <path d="M 128 172 C 136 166 150 168 154 176 C 146 181 134 181 128 178 Z" fill="#6b4527" stroke="#3a332c" stroke-width="4.2"/>',
    '</g>'
  ].join('');

  /* =========================================================
     入 — 三角の屋根・入り口の中へ入りこむ形（甲骨文「入」の∧字・開いた足元に一致）
     ========================================================= */
  var IRU_SVG = [
    '<g stroke-linecap="round" stroke-linejoin="round">',
    '  <!-- 入り口の奥（暗がり） -->',
    '  <path d="M 100 78 L 146 152 C 122 164 78 164 54 152 Z" fill="#6b4527" stroke="#3a332c" stroke-width="4.6"/>',
    '  <!-- わらの三角屋根 -->',
    '  <path d="M 100 28 C 106 28 110 32 114 39 L 182 150 C 185 156 181 162 175 160 L 161 155 C 165 149 163 141 159 134 L 103 46 C 101 43 99 43 97 46 L 41 134 C 37 141 35 149 39 155 L 25 160 C 19 162 15 156 18 150 L 86 39 C 90 32 94 28 100 28 Z" fill="#e8b84b" stroke="#3a332c" stroke-width="5.2"/>',
    '  <path d="M 92 58 L 46 136" fill="none" stroke="#b58524" stroke-width="3.2"/>',
    '  <path d="M 108 58 L 154 136" fill="none" stroke="#b58524" stroke-width="3.2"/>',
    '  <path d="M 100 44 L 100 66" fill="none" stroke="#b58524" stroke-width="3"/>',
    '  <path d="M 96 44 L 30 146" fill="none" stroke="#fae39e" stroke-width="3"/>',
    '  <path d="M 104 44 L 170 146" fill="none" stroke="#fae39e" stroke-width="3"/>',
    '  <!-- 中へ入っていく矢印 -->',
    '  <path d="M 100 96 L 119 124 L 106 120 L 106 166 C 104 171 96 171 94 166 L 94 120 L 81 124 Z" fill="#fae39e" stroke="#3a332c" stroke-width="4.4"/>',
    '</g>'
  ].join('');

  /* =========================================================
     出 — くぼみから足が外へ踏み出す（甲骨文「出」のU字のくぼみ＋上へ抜ける足に一致）
     ========================================================= */
  var DERU_SVG = [
    '<g stroke-linecap="round" stroke-linejoin="round">',
    '  <!-- くぼみの奥 -->',
    '  <path d="M 42 94 L 158 94 C 158 124 142 154 112 162 C 104 164 96 164 88 162 C 58 154 42 124 42 94 Z" fill="#6b4527" stroke="#3a332c" stroke-width="4.6"/>',
    '  <!-- くぼみのふち -->',
    '  <path d="M 24 90 C 20 90 16 98 18 108 C 24 140 40 166 66 176 C 86 183 114 183 134 176 C 160 166 176 140 182 108 C 184 98 180 90 176 90 L 160 90 C 156 98 158 108 156 118 C 150 144 136 160 114 166 C 104 168 96 168 86 166 C 64 160 50 144 44 118 C 42 108 44 98 40 90 Z" fill="#9e6d43" stroke="#3a332c" stroke-width="5.2"/>',
    '  <path d="M 32 108 C 40 136 54 160 76 170" fill="none" stroke="#d4ab82" stroke-width="3.6"/>',
    '  <!-- 踏み出す足あと -->',
    '  <ellipse cx="78" cy="44" rx="10" ry="12.5" transform="rotate(-14 78 44)" fill="#f4dec2" stroke="#3a332c" stroke-width="4.6"/>',
    '  <ellipse cx="94" cy="34" rx="8.5" ry="11" fill="#f4dec2" stroke="#3a332c" stroke-width="4.6"/>',
    '  <ellipse cx="108" cy="35" rx="7.8" ry="10" fill="#f4dec2" stroke="#3a332c" stroke-width="4.6"/>',
    '  <ellipse cx="120" cy="42" rx="7.2" ry="8.6" fill="#f4dec2" stroke="#3a332c" stroke-width="4.6"/>',
    '  <ellipse cx="130" cy="51" rx="6.2" ry="7.2" fill="#f4dec2" stroke="#3a332c" stroke-width="4.6"/>',
    '  <path d="M 100 52 C 82 52 72 70 72 98 C 72 120 79 142 87 156 C 91 163 96 168 100 168 C 104 168 109 163 113 156 C 121 142 128 120 128 98 C 128 70 118 52 100 52 Z" fill="#f4dec2" stroke="#3a332c" stroke-width="5.2"/>',
    '  <path d="M 88 112 C 94 126 100 142 100 156" fill="none" stroke="#d6b692" stroke-width="3.6"/>',
    '  <path d="M 92 146 C 96 152 104 152 108 146" fill="none" stroke="#d6b692" stroke-width="3.4"/>',
    '  <path d="M 94 64 C 88 74 86 86 86 98" fill="none" stroke="#fff6e8" stroke-width="4"/>',
    '  <!-- 踏み出す勢い -->',
    '  <path d="M 58 118 C 54 110 54 100 58 92" fill="none" stroke="#3a332c" stroke-width="7"/>',
    '  <path d="M 58 118 C 54 110 54 100 58 92" fill="none" stroke="#fae39e" stroke-width="3.4"/>',
    '  <path d="M 142 118 C 146 110 146 100 142 92" fill="none" stroke="#3a332c" stroke-width="7"/>',
    '  <path d="M 142 118 C 146 110 146 100 142 92" fill="none" stroke="#fae39e" stroke-width="3.4"/>',
    '</g>'
  ].join('');

  /* =========================================================
     名 — 夕暮れの三日月と口で名乗る（甲骨文「名」の右の三日月＋左の口に一致）
     ========================================================= */
  var NA_SVG = [
    '<g stroke-linecap="round" stroke-linejoin="round">',
    '  <!-- 夕暮れの三日月 -->',
    '  <path d="M 128 20 C 150 44 164 78 164 110 C 164 142 150 168 128 180 C 120 184 112 178 118 170 C 130 150 138 130 138 108 C 138 82 128 54 110 34 C 104 26 110 16 120 18 C 122 18 126 19 128 20 Z" fill="#fae39e" stroke="#3a332c" stroke-width="5.2"/>',
    '  <path d="M 142 44 C 156 68 158 92 156 112 C 154 138 144 158 132 174" fill="none" stroke="#e8b84b" stroke-width="5"/>',
    '  <path d="M 128 30 C 140 48 148 68 150 88" fill="none" stroke="#fff6e8" stroke-width="3.6"/>',
    '  <ellipse cx="148" cy="120" rx="5" ry="7" fill="#e8b84b" opacity="0.7"/>',
    '  <ellipse cx="150" cy="86" rx="3" ry="4" fill="#e8b84b" opacity="0.7"/>',
    '  <!-- 口（名乗る口） -->',
    '  <path d="M 38 92 C 32 104 32 122 40 132 C 52 140 72 138 80 128 C 86 118 84 100 80 90 Z" fill="#6b4527"/>',
    '  <ellipse cx="58" cy="122" rx="10" ry="6" fill="#e88c8c"/>',
    '  <path d="M 36 88 C 30 104 30 122 38 132 C 50 142 72 140 82 130 C 88 120 86 100 82 88 L 68 88 C 70 102 71 112 67 120 C 63 126 55 127 50 122 C 45 116 46 104 48 88 Z" fill="#e88c8c" stroke="#3a332c" stroke-width="5"/>',
    '  <!-- 名乗る声 -->',
    '  <path d="M 88 86 C 94 78 98 70 100 62" fill="none" stroke="#3a332c" stroke-width="6.4"/>',
    '  <path d="M 88 86 C 94 78 98 70 100 62" fill="none" stroke="#fae39e" stroke-width="3"/>',
    '  <path d="M 92 98 C 100 90 106 82 110 72" fill="none" stroke="#3a332c" stroke-width="6.4"/>',
    '  <path d="M 92 98 C 100 90 106 82 110 72" fill="none" stroke="#fae39e" stroke-width="3"/>',
    '  <!-- きらめき -->',
    '  <path d="M 34 38 L 36 44 L 42 46 L 36 48 L 34 54 L 32 48 L 26 46 L 32 44 Z" fill="#fae39e" stroke="#3a332c" stroke-width="2.2"/>',
    '  <path d="M 68 30 L 69.5 34 L 73.5 35.5 L 69.5 37 L 68 41 L 66.5 37 L 62.5 35.5 L 66.5 34 Z" fill="#fae39e" stroke="#3a332c" stroke-width="1.8"/>',
    '</g>'
  ].join('');

  window.APP17_V2_ITEMS.push(
    {
      char: '女',
      mode: 'pictograph',
      illustrationParts: [
        { part: '女', box: { x: 0, y: 0, w: 200, h: 200 } }
      ]
    },
    {
      char: '人',
      mode: 'pictograph',
      illustrationSvg: '<g transform="translate(37.487 8.3227) scale(0.62 0.9184)">' + HITO_SVG + '</g>'},
    {
      char: '男', originFit: 1,
      mode: 'ideograph',
      components: [
        { glyph: '田', label: 'た（田んぼ）' },
        { glyph: '力', label: 'ちから（すき）' }
      ],
      illustrationParts: [
        { part: '田', box: { x: 31.5, y: 15.5, w: 85.6, h: 96.5 }, preserveAspectRatio: 'none' },
        { part: '力', box: { x: 62.7, y: 7.8, w: 135.5, h: 181.7 }, preserveAspectRatio: 'none' }
      ]
    },
    {
      char: '子',
      mode: 'pictograph',
      illustrationSvg: KO_SVG
    },
    {
      char: '目',
      mode: 'pictograph',
      illustrationSvg: ME_SVG
    },
    {
      char: '耳',
      mode: 'pictograph',
      illustrationSvg: MIMI_SVG
    },
    {
      char: '口',
      mode: 'pictograph',
      illustrationSvg: KUCHI_SVG
    },
    {
      char: '手',
      mode: 'pictograph',
      illustrationSvg: TE_SVG
    },
    {
      char: '力',
      mode: 'pictograph',
      illustrationSvg: CHIKARA_SVG
    },
    {
      char: '犬',
      mode: 'pictograph',
      illustrationSvg: INU_SVG
    },
    {
      char: '虫',
      mode: 'pictograph',
      illustrationSvg: MUSHI_SVG
    },
    {
      char: '貝',
      mode: 'pictograph',
      illustrationSvg: KAI_SVG
    },
    {
      char: '生',
      mode: 'pictograph',
      illustrationSvg: SEI_SVG
    },
    {
      char: '立',
      mode: 'pictograph',
      illustrationSvg: RITSU_SVG
    },
    /* 見（目＋人・上下配置） */
    {
      char: '見',
      mode: 'ideograph',
      components: [
        { glyph: '目', label: 'め（大きな目）' },
        { glyph: '人', label: 'ひざまずく人' }
      ],
      illustrationParts: [
        { part: '目', box: { x: 56, y: -3.5, w: 88, h: 118 }, preserveAspectRatio: 'none' },
        { part: '人', box: { x: 14, y: 75.5, w: 172, h: 114 }, preserveAspectRatio: 'none' }
      ]
    },
    {
      char: '入',
      mode: 'pictograph',
      illustrationSvg: '<g data-origin-fit="1" transform="translate(14.1787 22.7275) scale(0.8582 0.78)">' + IRU_SVG + '</g>'},
    /* 出（止＋凵・上下配置） */
    {
      char: '出',
      mode: 'ideograph',
      components: [
        { glyph: '凵', label: 'くぼみ' },
        { glyph: '止', label: 'あし（足）' }
      ],
      illustrationParts: [
        { part: '止', box: { x: 50, y: 6, w: 100, h: 130 }, preserveAspectRatio: 'none' },
        { part: '凵', box: { x: 12, y: 80, w: 176, h: 110 }, preserveAspectRatio: 'none' }
      ]
    },
    /* 名（口＋夕・甲骨文の左右配置に一致） */
    {
      char: '名',
      mode: 'ideograph',
      components: [
        { glyph: '口', label: 'くち' },
        { glyph: '夕', label: 'ゆうべの三日月' }
      ],
      illustrationParts: [
        { part: '口', box: { x: -6, y: 86, w: 96, h: 100 }, preserveAspectRatio: 'none' },
        { part: '夕', box: { x: 75, y: 0, w: 122, h: 190 }, preserveAspectRatio: 'none' }
      ]
    }
  );
})();
