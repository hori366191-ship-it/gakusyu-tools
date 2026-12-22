/* app17 v2 共通部首・音パーツ SVG ライブラリ（小2以降の追加分）
 * window.APP17_V2_RADICALS[key] = viewBox="0 0 200 200" 空間のSVG内側マークアップ文字列
 * radicals.js の直後に読み込まれる。
 * 方針: 不透明ベース塗り＋ハイライト／影＋輪郭線(#3a332c, 4.8, round join)
 *       各イラストは ancient-glyphs-g2.js 等の最古古文字（eras[0] または top-level）の
 *       姿勢・向き・骨格に一致させて作図。
 * パレット: 和紙 #fdfaf3 / 墨 #3a332c / 水 #5fa8cc / 葉 #68a365 / 木 #9e6d43 / 炎 #e36846
 *           金 #e8b84b / 肌 #f4dec2 / 岩 #8e9aa3 / 藍 #4d7ea8 / 桃 #e88c8c
 */

window.APP17_V2_RADICALS = window.APP17_V2_RADICALS || {};

/* 辶（しんにょう・道を歩く）: 小篆「辵」の骨格（右上がりの斜め三段＋下の足「止」）に一致
 * 上段は金の縁取りがついた石畳の街道、下段は草履の鼻緒をかけた足が一歩を踏み出す。 */
window.APP17_V2_RADICALS['辶'] = `
<g stroke-linecap="round" stroke-linejoin="round">
  <!-- 斜め三段の石畳（一段目・右端は金の道しるべ石） -->
  <g transform="rotate(-18 92 42)">
    <rect x="50" y="35" width="25" height="15" rx="6" fill="#d4ab82" stroke="#3a332c" stroke-width="4.4"/>
    <rect x="78" y="35" width="25" height="15" rx="6" fill="#d4ab82" stroke="#3a332c" stroke-width="4.4"/>
    <rect x="106" y="35" width="25" height="15" rx="6" fill="#e8b84b" stroke="#3a332c" stroke-width="4.4"/>
    <path d="M 55 40 C 80 38 108 38 128 40" fill="none" stroke="#f4dec2" stroke-width="3"/>
    <path d="M 84 41 L 87 45 M 112 42 L 115 45" fill="none" stroke="#9e6d43" stroke-width="2.2"/>
  </g>

  <!-- 斜め三段の石畳（二段目） -->
  <g transform="rotate(-16 91 66)">
    <rect x="49" y="59" width="25" height="15" rx="6" fill="#d4ab82" stroke="#3a332c" stroke-width="4.4"/>
    <rect x="77" y="59" width="25" height="15" rx="6" fill="#d4ab82" stroke="#3a332c" stroke-width="4.4"/>
    <rect x="105" y="59" width="25" height="15" rx="6" fill="#e8b84b" stroke="#3a332c" stroke-width="4.4"/>
    <path d="M 54 64 C 79 62 107 62 127 64" fill="none" stroke="#f4dec2" stroke-width="3"/>
    <path d="M 83 65 L 86 69 M 111 66 L 114 69" fill="none" stroke="#9e6d43" stroke-width="2.2"/>
  </g>

  <!-- 斜め三段の石畳（三段目） -->
  <g transform="rotate(-17 89 92)">
    <rect x="46" y="85" width="25" height="15" rx="6" fill="#d4ab82" stroke="#3a332c" stroke-width="4.4"/>
    <rect x="74" y="85" width="25" height="15" rx="6" fill="#d4ab82" stroke="#3a332c" stroke-width="4.4"/>
    <rect x="102" y="85" width="25" height="15" rx="6" fill="#e8b84b" stroke="#3a332c" stroke-width="4.4"/>
    <path d="M 51 90 C 76 88 104 88 124 90" fill="none" stroke="#f4dec2" stroke-width="3"/>
    <path d="M 80 91 L 83 95 M 108 92 L 111 95" fill="none" stroke="#9e6d43" stroke-width="2.2"/>
  </g>

  <!-- 踏み出す足の下: 草履の底と蹴り上げる砂ぼこり -->
  <path d="M 74 160 C 96 168 124 172 150 168 C 160 166 166 172 160 178 C 146 184 120 184 98 178 C 84 174 72 168 71 163 C 71 160 72 159 74 160 Z" fill="#d4ab82" stroke="#3a332c" stroke-width="4.8"/>
  <path d="M 84 168 C 102 174 126 177 148 173" fill="none" stroke="#9e6d43" stroke-width="3"/>
  <path d="M 92 174 C 108 178 128 180 146 177" fill="none" stroke="#9e6d43" stroke-width="2.4"/>
  <circle cx="158" cy="168" r="4" fill="#f4dec2" stroke="#3a332c" stroke-width="3"/>
  <circle cx="165" cy="160" r="2.8" fill="#f4dec2" stroke="#3a332c" stroke-width="2.4"/>

  <!-- 素足（かかと〜甲〜指先） -->
  <path d="M 86 150 C 76 146 74 132 80 124 C 86 116 96 112 104 116 C 112 122 118 132 126 140 C 134 146 142 148 148 152 C 154 154 156 158 152 162 C 150 166 144 166 138 164 C 124 166 106 164 94 162 C 88 160 84 154 86 150 Z" fill="#f4dec2" stroke="#3a332c" stroke-width="5"/>
  <path d="M 86 130 C 92 120 102 115 110 120" fill="none" stroke="#fff6e8" stroke-width="3.4"/>
  <path d="M 100 122 C 104 126 106 132 106 138" fill="none" stroke="#d6b692" stroke-width="2.6"/>
  <!-- 足の指の区切り -->
  <path d="M 138 152 C 142 154 145 158 143 162" fill="none" stroke="#3a332c" stroke-width="3"/>
  <path d="M 128 152 C 132 156 134 160 132 164" fill="none" stroke="#3a332c" stroke-width="3"/>
  <path d="M 118 154 C 122 157 124 160 122 164" fill="none" stroke="#3a332c" stroke-width="2.8"/>
  <ellipse cx="142" cy="155" rx="5" ry="3.2" fill="#f8b195" opacity="0.5"/>

  <!-- 草履の鼻緒（金） -->
  <path d="M 130 106 C 136 106 140 112 139 122 C 138 132 136 142 134 150 L 126 148 C 128 138 129 126 126 118 Z" fill="#e8b84b" stroke="#3a332c" stroke-width="3.8"/>
  <circle cx="130" cy="106" r="4.6" fill="#fae39e" stroke="#3a332c" stroke-width="3"/>

  <!-- 足首の藍のズボン裾 -->
  <path d="M 98 116 C 96 106 98 96 104 92 C 112 90 121 96 121 106 L 119 128 L 102 124 Z" fill="#4d7ea8" stroke="#3a332c" stroke-width="4.8"/>
  <path d="M 102 98 C 102 106 103 114 104 120" fill="none" stroke="#9fc3e0" stroke-width="3.2"/>
  <path d="M 98 116 C 104 120 112 122 118 122" fill="none" stroke="#2d5478" stroke-width="3"/>
</g>`;

/* 亻（にんべん・人）: 甲骨文「人」の骨格（上に頭、左下へ差し出す腕、下へ伸びる体と脚）に一致
 * 横向きに立って少し前へ手を差し出す、藍の服を着た人物。 */
window.APP17_V2_RADICALS['亻'] = `
<g stroke-linecap="round" stroke-linejoin="round">
  <!-- 後ろ髪（黒） -->
  <path d="M 90 24 C 94 12 110 10 118 20 C 124 28 124 42 118 52 C 114 58 108 60 104 60 L 102 52 C 108 46 110 36 106 30 C 102 24 96 24 92 28 Z" fill="#3a332c" stroke="#3a332c" stroke-width="4"/>

  <!-- 横顔（左向き） -->
  <path d="M 92 24 C 86 26 83 32 83 38 C 83 41 80.5 42.5 80.5 44.5 C 80.5 46 82 47 83.5 47.5 C 83.5 50 84.5 52 86 54 C 87.5 56.5 90.5 58 94 58 L 104 58 L 106 46 L 104 28 Z" fill="#f4dec2" stroke="#3a332c" stroke-width="4.8"/>

  <!-- 前髪 -->
  <path d="M 84 36 C 84 26 92 19 101 20 C 109 21 115 26 117 33 C 110 28 100 28 93 34 C 89 37 86 41 85 44 Z" fill="#3a332c" stroke="#3a332c" stroke-width="3.2"/>

  <!-- 耳 -->
  <ellipse cx="103.5" cy="46" rx="3.2" ry="4.6" fill="#f4dec2" stroke="#3a332c" stroke-width="3.2"/>

  <!-- やさしい横顔の表情 -->
  <path d="M 87 38 Q 90.5 35.8 94 38" fill="none" stroke="#3a332c" stroke-width="2.6"/>
  <path d="M 87.5 50 Q 90 52.4 93.5 50.6" fill="none" stroke="#3a332c" stroke-width="2.6"/>
  <ellipse cx="91" cy="45" rx="3.8" ry="2.2" fill="#f8b195" opacity="0.8"/>

  <!-- 首 -->
  <path d="M 94 56 L 93 66 L 105 68 L 106 54 Z" fill="#f4dec2" stroke="#3a332c" stroke-width="4"/>

  <!-- 胴（藍の服・少し前傾） -->
  <path d="M 92 62 C 82 68 76 80 76 94 C 76 108 82 122 90 132 L 118 132 C 124 118 126 100 122 84 C 119 72 110 62 102 62 Z" fill="#4d7ea8" stroke="#3a332c" stroke-width="5"/>
  <path d="M 86 74 C 81 88 81 106 86 120" fill="none" stroke="#9fc3e0" stroke-width="3.8"/>
  <path d="M 116 74 C 120 90 120 106 116 120" fill="none" stroke="#2d5478" stroke-width="3"/>

  <!-- 前へ差し出す腕（藍の袖） -->
  <path d="M 90 68 C 82 78 76 88 70 96 C 66 102 70 110 76 108 C 84 100 92 90 100 78 Z" fill="#4d7ea8" stroke="#3a332c" stroke-width="4.8"/>
  <path d="M 86 80 C 80 88 74 96 70 102" fill="none" stroke="#9fc3e0" stroke-width="3"/>

  <!-- 前に伸ばす手（肌・指先まで） -->
  <path d="M 70 98 C 63 100 58 108 60 116 C 63 121 70 121 74 117 C 78 113 79 106 77 101 Z" fill="#f4dec2" stroke="#3a332c" stroke-width="4.6"/>
  <path d="M 64 109 C 66 112 68 115 70 118" fill="none" stroke="#3a332c" stroke-width="2.4"/>
  <path d="M 66 101 C 70 101 73 104 74 107" fill="none" stroke="#fff6e8" stroke-width="3"/>

  <!-- 帯（金） -->
  <path d="M 79 120 C 92 126 108 126 120 120 L 122 132 C 108 138 92 138 80 132 Z" fill="#e8b84b" stroke="#3a332c" stroke-width="4.4"/>
  <circle cx="98" cy="129" r="4.6" fill="#fae39e" stroke="#3a332c" stroke-width="2.8"/>

  <!-- 脚（藍のズボン） -->
  <path d="M 90 134 C 86 148 84 162 86 176 L 100 176 C 104 162 108 148 112 136 Z" fill="#4d7ea8" stroke="#3a332c" stroke-width="4.8"/>
  <path d="M 108 136 C 110 150 114 164 120 176 L 134 172 C 128 158 124 146 120 132 Z" fill="#4d7ea8" stroke="#3a332c" stroke-width="4.8"/>
  <path d="M 92 144 C 90 154 89 164 90 172" fill="none" stroke="#9fc3e0" stroke-width="3"/>
  <path d="M 118 146 C 121 156 124 164 128 171" fill="none" stroke="#9fc3e0" stroke-width="2.8"/>

  <!-- 足先（白足袋） -->
  <ellipse cx="90" cy="180" rx="9" ry="5" fill="#fdfaf3" stroke="#3a332c" stroke-width="4"/>
  <ellipse cx="126" cy="178" rx="9.5" ry="5" fill="#fdfaf3" stroke="#3a332c" stroke-width="4"/>
</g>`;

/* 頁（おおがい・大きな頭）: 甲骨文「頁」の骨格（頭頂の三つ房の髪＋大きな頭＋ひざまずく体）に一致
 * 女と同じ絵本タッチで、大きな頭を強調してひざまずく人物。 */
window.APP17_V2_RADICALS['頁'] = `
<g stroke-linecap="round" stroke-linejoin="round">
  <!-- 頭頂に立つ三つ房の髪 -->
  <path d="M 85 40 C 82 28 86 18 92 14 C 94 22 94 30 92 38 Z" fill="#3a332c" stroke="#3a332c" stroke-width="3.6"/>
  <path d="M 97 38 C 96 24 100 12 107 10 C 109 20 108 30 105 40 Z" fill="#3a332c" stroke="#3a332c" stroke-width="3.6"/>
  <path d="M 110 42 C 112 28 118 18 125 16 C 125 26 122 36 118 44 Z" fill="#3a332c" stroke="#3a332c" stroke-width="3.6"/>

  <!-- 後ろ髪と髷（右の出っぱり） -->
  <path d="M 110 36 C 120 32 132 36 136 46 C 140 56 136 68 128 74 C 124 70 122 62 120 54 C 116 46 112 42 106 40 Z" fill="#3a332c" stroke="#3a332c" stroke-width="4"/>
  <circle cx="133" cy="54" r="6.5" fill="#3a332c" stroke="#3a332c" stroke-width="3.6"/>

  <!-- 大きな横顔（左向き） -->
  <path d="M 84 44 C 88 34 100 30 112 34 C 122 38 128 48 128 60 C 128 74 120 84 108 88 C 98 90 88 86 82 78 C 79 74 80 68 76 66 C 72 63 72 58 76 55 C 79 52 82 48 84 44 Z" fill="#f4dec2" stroke="#3a332c" stroke-width="5"/>

  <!-- 前髪（おでこを覆う黒髪） -->
  <path d="M 80 46 C 82 34 94 28 106 30 C 116 32 124 38 128 46 C 120 40 108 38 98 42 C 90 45 85 50 82 54 Z" fill="#3a332c" stroke="#3a332c" stroke-width="3.4"/>

  <!-- 耳 -->
  <ellipse cx="114" cy="66" rx="4.2" ry="6" fill="#f4dec2" stroke="#3a332c" stroke-width="3.4"/>

  <!-- やさしい表情 -->
  <path d="M 86 58 Q 91 55 96 58" fill="none" stroke="#3a332c" stroke-width="2.8"/>
  <path d="M 86.5 74 Q 91 77 96 74.5" fill="none" stroke="#3a332c" stroke-width="2.8"/>
  <ellipse cx="93" cy="68" rx="5" ry="2.8" fill="#f8b195" opacity="0.8"/>

  <!-- 首 -->
  <path d="M 96 86 L 95 96 L 110 98 L 112 84 Z" fill="#f4dec2" stroke="#3a332c" stroke-width="4.2"/>

  <!-- 着物の胴（藍） -->
  <path d="M 90 94 C 80 100 72 112 72 124 C 72 134 76 142 82 146 L 122 146 C 128 134 128 114 122 102 C 118 94 108 90 100 92 Z" fill="#4d7ea8" stroke="#3a332c" stroke-width="5"/>
  <path d="M 82 106 C 77 116 77 130 82 140" fill="none" stroke="#9fc3e0" stroke-width="3.6"/>
  <path d="M 118 106 C 121 118 121 132 118 142" fill="none" stroke="#2d5478" stroke-width="3"/>

  <!-- 衿（白） -->
  <path d="M 94 92 L 106 96 L 98 120 L 88 114 C 89 106 91 98 94 92 Z" fill="#fdfaf3" stroke="#3a332c" stroke-width="3.6"/>
  <path d="M 100 100 L 92 116" fill="none" stroke="#e88c8c" stroke-width="3"/>

  <!-- 前で組む腕と手 -->
  <path d="M 84 106 C 88 118 98 128 112 132 C 118 133 120 127 115 124 C 104 120 96 112 92 102 Z" fill="#4d7ea8" stroke="#3a332c" stroke-width="4.6"/>
  <circle cx="113" cy="128" r="5.5" fill="#f4dec2" stroke="#3a332c" stroke-width="4"/>
  <path d="M 108 128 C 110 127 112 127 114 128" fill="none" stroke="#3a332c" stroke-width="2.2"/>

  <!-- 帯（桃＋金） -->
  <path d="M 75 132 C 90 138 108 138 124 132 L 126 145 C 110 151 90 151 74 145 Z" fill="#e88c8c" stroke="#3a332c" stroke-width="4.8"/>
  <path d="M 76 138 C 92 144 110 144 125 138" fill="none" stroke="#e8b84b" stroke-width="3.8"/>
  <circle cx="100" cy="141" r="5" fill="#e8b84b" stroke="#3a332c" stroke-width="3"/>

  <!-- ひざまずく着物の裾と脚 -->
  <path d="M 76 148 C 68 154 66 164 72 172 C 80 180 94 182 106 180 L 122 176 C 130 180 132 186 126 188 C 112 190 94 190 82 184 C 70 178 62 166 64 156 C 66 150 70 146 76 148 Z" fill="#4d7ea8" stroke="#3a332c" stroke-width="5"/>
  <path d="M 78 156 C 86 164 100 168 116 170" fill="none" stroke="#2d5478" stroke-width="3.2"/>
  <path d="M 84 164 C 92 170 104 173 116 175" fill="none" stroke="#9fc3e0" stroke-width="3"/>

  <!-- 後ろ下の足先（白足袋） -->
  <ellipse cx="128" cy="182" rx="7.5" ry="4.5" fill="#fdfaf3" stroke="#3a332c" stroke-width="3.8"/>
</g>`;

/* 礻（しめすへん・祭壇）: 甲骨文「示」のT字骨格（厚い天板＋太い柱）に一致する、神をまつる木の祭壇 */
window.APP17_V2_RADICALS['礻'] = `
<g stroke-linecap="round" stroke-linejoin="round">
  <!-- 厚い木の天板（奥行きのある立体） -->
  <path d="M 44 18 C 44 12 48 9 54 9 L 138 9 C 146 9 150 12 150 18 L 147 25 C 146 29 141 31 135 31 L 60 31 C 54 31 49 29 48 25 Z" fill="#9e6d43" stroke="#3a332c" stroke-width="5"/>
  <path d="M 51 14 C 78 11 116 11 143 14" fill="none" stroke="#d4ab82" stroke-width="4"/>
  <path d="M 49 27 C 78 30 116 30 146 27" fill="none" stroke="#6b4527" stroke-width="3.2"/>
  <path d="M 66 19 C 84 21 102 21 122 19 M 74 24 C 90 25 108 25 126 24" fill="none" stroke="#6b4527" stroke-width="2.2"/>

  <!-- 天板両端の金の飾り -->
  <circle cx="57" cy="20" r="5.2" fill="#e8b84b" stroke="#3a332c" stroke-width="3.4"/>
  <circle cx="137" cy="20" r="5.2" fill="#e8b84b" stroke="#3a332c" stroke-width="3.4"/>
  <circle cx="57" cy="19" r="1.8" fill="#fae39e"/>
  <circle cx="137" cy="19" r="1.8" fill="#fae39e"/>

  <!-- 天板にかける金の飾り布（房つきの裾） -->
  <path d="M 66 31 L 134 31 C 136 44 133 56 129 64 L 124 76 L 118 62 C 112 70 104 70 100 62 C 96 70 88 70 82 62 L 76 76 L 71 64 C 67 56 64 44 66 31 Z" fill="#e8b84b" stroke="#3a332c" stroke-width="4.6"/>
  <path d="M 72 37 C 88 42 112 42 128 37" fill="none" stroke="#fae39e" stroke-width="3.4"/>
  <path d="M 70 50 C 74 56 78 60 82 60 M 100 64 C 104 66 110 64 116 60 M 128 50 C 126 56 124 60 122 62" fill="none" stroke="#b58524" stroke-width="3"/>
  <circle cx="100" cy="40" r="5" fill="#fae39e" stroke="#3a332c" stroke-width="2.8"/>
  <circle cx="124" cy="78" r="3.6" fill="#e8b84b" stroke="#3a332c" stroke-width="2.4"/>
  <circle cx="76" cy="78" r="3.6" fill="#e8b84b" stroke="#3a332c" stroke-width="2.4"/>

  <!-- 太い木柱（ハイライト・影・木目つき） -->
  <path d="M 93 31 L 111 31 L 112 160 C 112 167 108 171 102 171 C 96 171 92 167 92 160 Z" fill="#9e6d43" stroke="#3a332c" stroke-width="5"/>
  <path d="M 98 40 C 97 80 97 120 99 158" fill="none" stroke="#d4ab82" stroke-width="3.8"/>
  <path d="M 107 40 C 108 80 108 120 106 158" fill="none" stroke="#6b4527" stroke-width="3"/>
  <path d="M 102 50 C 101 80 101 112 102 142" fill="none" stroke="#6b4527" stroke-width="2"/>
  <!-- 柱の金の帯 -->
  <path d="M 92 96 C 98 100 106 100 112 96 L 112 108 C 106 112 98 112 92 108 Z" fill="#e8b84b" stroke="#3a332c" stroke-width="3.8"/>
  <path d="M 95 101 C 99 103 105 103 109 101" fill="none" stroke="#fae39e" stroke-width="2.6"/>

  <!-- 足元の石の台座（二段） -->
  <path d="M 80 160 C 80 156 84 154 90 154 L 114 154 C 120 154 124 156 124 160 L 122 170 C 122 174 118 176 112 176 L 92 176 C 86 176 82 174 82 170 Z" fill="#8e9aa3" stroke="#3a332c" stroke-width="4.8"/>
  <path d="M 86 160 C 98 163 108 163 120 160" fill="none" stroke="#cbd4db" stroke-width="3.2"/>
  <path d="M 68 170 C 68 167 72 165 78 165 L 126 165 C 132 165 136 167 136 170 L 134 181 C 133 184 129 185 124 185 L 80 185 C 75 185 71 184 70 181 Z" fill="#8e9aa3" stroke="#3a332c" stroke-width="4.8"/>
  <path d="M 76 172 C 94 176 112 176 130 172" fill="none" stroke="#cbd4db" stroke-width="3.4"/>
  <path d="M 74 181 C 94 184 112 184 130 181" fill="none" stroke="#5d6870" stroke-width="2.8"/>
</g>`;

/* 灬（れんが・火）: 甲骨文「火」の骨格（三つの炎の先＋U字の火床）に一致
 * 赤の外炎・橙の中炎・金と淡黄の内炎を面塗りで重ね、火の粉を添える。 */
window.APP17_V2_RADICALS['灬'] = `
<g stroke-linecap="round" stroke-linejoin="round">
  <!-- 左の炎の舌 -->
  <path d="M 56 152 C 40 124 28 86 22 20 C 38 42 52 70 61 96 C 66 114 66 136 64 150 Z" fill="#e36846" stroke="#3a332c" stroke-width="5"/>
  <path d="M 54 142 C 44 120 36 88 32 48 C 42 68 50 88 55 106 C 58 120 58 132 57 142 Z" fill="#f8b195"/>
  <path d="M 53 134 C 47 114 42 92 40 68 C 47 84 52 100 55 116 C 56 124 56 130 55 134 Z" fill="#e8b84b"/>
  <path d="M 51 128 C 48 116 46 104 45 92 C 49 102 51 112 52 122 Z" fill="#fae39e"/>

  <!-- 中央の炎の舌 -->
  <path d="M 74 154 C 68 124 70 84 90 38 C 104 64 114 90 116 112 C 117 128 114 144 108 154 Z" fill="#e36846" stroke="#3a332c" stroke-width="5"/>
  <path d="M 84 148 C 80 122 82 94 92 64 C 100 84 106 104 107 122 C 108 132 105 142 100 148 Z" fill="#f8b195"/>
  <path d="M 90 142 C 88 122 89 100 94 80 C 99 96 102 112 102 126 C 102 134 100 140 97 144 Z" fill="#e8b84b"/>
  <path d="M 93 138 C 92 124 92 108 95 94 C 98 108 99 120 99 130 C 99 134 97 138 95 138 Z" fill="#fae39e"/>

  <!-- 右の炎の舌 -->
  <path d="M 128 152 C 134 130 144 106 156 82 C 168 60 176 42 179 18 C 188 56 187 110 174 152 Z" fill="#e36846" stroke="#3a332c" stroke-width="5"/>
  <path d="M 140 146 C 148 118 162 86 173 48 C 179 82 177 120 164 148 Z" fill="#f8b195"/>
  <path d="M 150 142 C 158 114 168 86 173 64 C 175 92 172 122 162 144 Z" fill="#e8b84b"/>
  <path d="M 157 138 C 163 116 169 94 172 78 C 172 100 169 124 161 138 Z" fill="#fae39e"/>

  <!-- 火床（U字の炎のふもと） -->
  <path d="M 26 164 C 30 146 48 136 68 136 C 84 126 118 126 136 136 C 156 136 172 148 176 164 C 170 178 142 184 100 184 C 58 184 32 178 26 164 Z" fill="#e36846" stroke="#3a332c" stroke-width="5"/>
  <path d="M 46 166 C 56 152 76 148 100 148 C 124 148 146 152 156 166 C 142 174 122 176 100 176 C 78 176 58 174 46 166 Z" fill="#f8b195"/>
  <path d="M 62 166 C 70 158 84 155 100 155 C 116 155 132 158 140 166 C 128 171 114 172 100 172 C 86 172 72 171 62 166 Z" fill="#e8b84b"/>

  <!-- 火床の薪と炭 -->
  <path d="M 30 170 C 58 162 142 162 170 170 C 176 174 172 182 162 182 C 134 174 66 174 38 182 C 28 182 24 174 30 170 Z" fill="#9e6d43" stroke="#3a332c" stroke-width="4.8"/>
  <path d="M 40 172 C 68 166 132 166 160 172" fill="none" stroke="#d4ab82" stroke-width="3.4"/>
  <path d="M 54 178 C 80 173 120 173 146 178" fill="none" stroke="#6b4527" stroke-width="2.6"/>
  <circle cx="33" cy="176" r="5" fill="#9e6d43" stroke="#3a332c" stroke-width="3.2"/>
  <circle cx="167" cy="176" r="5" fill="#9e6d43" stroke="#3a332c" stroke-width="3.2"/>
  <circle cx="74" cy="164" r="4" fill="#e8b84b" stroke="#3a332c" stroke-width="2.6"/>
  <circle cx="128" cy="163" r="3.6" fill="#fae39e" stroke="#3a332c" stroke-width="2.4"/>

  <!-- 火の粉（きらめきと粒） -->
  <path d="M 72 56 L 75 64 L 83 67 L 75 70 L 72 78 L 69 70 L 61 67 L 69 64 Z" fill="#fae39e" stroke="#3a332c" stroke-width="3"/>
  <path d="M 132 34 L 134.5 40 L 140.5 42.5 L 134.5 45 L 132 51 L 129.5 45 L 123.5 42.5 L 129.5 40 Z" fill="#fae39e" stroke="#3a332c" stroke-width="2.8"/>
  <circle cx="66" cy="86" r="3" fill="#e8b84b" stroke="#3a332c" stroke-width="2"/>
  <circle cx="126" cy="60" r="3" fill="#fae39e" stroke="#3a332c" stroke-width="2"/>
  <circle cx="142" cy="72" r="2.6" fill="#e8b84b" stroke="#3a332c" stroke-width="1.8"/>
</g>`;

/* 攵（ぼくづくり・うつ）: 甲骨文「攴」の骨格（上で枝分かれする木の枝＋握る手）に一致
 * 若葉のついた木の枝を、親指・指・手首のわかる手でしっかり握って振り上げる。 */
window.APP17_V2_RADICALS['攵'] = `
<g stroke-linecap="round" stroke-linejoin="round">
  <!-- 木の枝（上で二股に分かれる） -->
  <path d="M 98 22 C 100 14 112 13 114 22 C 116 58 120 102 128 150 C 130 162 128 174 121 180 C 114 174 110 162 108 150 C 102 108 98 62 98 22 Z" fill="#9e6d43" stroke="#3a332c" stroke-width="5"/>
  <path d="M 103 32 C 106 72 111 114 118 154" fill="none" stroke="#d4ab82" stroke-width="3.6"/>
  <path d="M 110 40 C 114 80 120 122 125 158" fill="none" stroke="#6b4527" stroke-width="2.6"/>

  <!-- 右上へ伸びる小枝 -->
  <path d="M 110 42 C 118 32 128 26 142 22 C 148 22 148 30 142 32 C 132 36 122 44 114 52 Z" fill="#9e6d43" stroke="#3a332c" stroke-width="4.6"/>
  <path d="M 118 38 C 126 32 134 29 141 27" fill="none" stroke="#d4ab82" stroke-width="2.8"/>

  <!-- 枝先の若葉（緑） -->
  <path d="M 140 24 C 142 13 154 8 164 12 C 160 23 149 29 140 27 Z" fill="#68a365" stroke="#3a332c" stroke-width="4"/>
  <path d="M 145 22 C 151 17 157 14 162 13" fill="none" stroke="#b5dcb0" stroke-width="2.8"/>
  <path d="M 143 34 C 152 36 160 45 159 56 C 149 53 143 44 142 37 Z" fill="#68a365" stroke="#3a332c" stroke-width="4"/>
  <path d="M 146 38 C 152 42 156 48 157 52" fill="none" stroke="#b5dcb0" stroke-width="2.6"/>

  <!-- 握る手: 袖口（藍）〜前腕（左下へ伸びる） -->
  <path d="M 64 142 C 57 136 58 125 67 122 C 73 121 79 124 82 130 C 77 138 75 146 78 153 C 71 152 66 148 64 142 Z" fill="#4d7ea8" stroke="#3a332c" stroke-width="4.6"/>
  <path d="M 69 127 C 73 129 77 131 79 134" fill="none" stroke="#9fc3e0" stroke-width="2.8"/>
  <path d="M 118 110 C 126 120 122 134 110 142 C 96 150 80 148 68 140 C 62 136 64 126 73 128 C 85 132 97 130 103 124 Z" fill="#f4dec2" stroke="#3a332c" stroke-width="5"/>
  <path d="M 78 132 C 90 136 100 134 108 126" fill="none" stroke="#fff6e8" stroke-width="3.2"/>

  <!-- 握る手: 手のひら（枝の右側） -->
  <path d="M 108 74 C 120 72 132 80 136 94 C 140 108 136 122 126 128 C 118 131 110 126 107 118 C 104 104 103 88 108 74 Z" fill="#f4dec2" stroke="#3a332c" stroke-width="5"/>

  <!-- 枝を巻き込む3本の指 -->
  <path d="M 132 78 C 126 70 106 68 92 72 C 84 74 82 82 90 86 C 104 88 120 88 132 86 Z" fill="#f4dec2" stroke="#3a332c" stroke-width="4.8"/>
  <path d="M 136 97 C 128 89 106 88 90 92 C 82 94 82 102 90 106 C 104 106 124 104 136 102 Z" fill="#f4dec2" stroke="#3a332c" stroke-width="4.8"/>
  <path d="M 134 116 C 126 108 106 108 92 112 C 84 114 84 122 92 126 C 106 126 122 124 134 122 Z" fill="#f4dec2" stroke="#3a332c" stroke-width="4.8"/>
  <path d="M 98 75 C 109 74 120 76 129 80 M 98 96 C 110 94 122 94 132 97 M 98 116 C 108 115 120 115 130 117" fill="none" stroke="#fff6e8" stroke-width="2.8"/>

  <!-- 親指（左側から枝を押さえる） -->
  <path d="M 100 90 C 90 86 80 76 78 64 C 80 56 92 56 98 68 C 102 76 104 84 104 94 Z" fill="#f4dec2" stroke="#3a332c" stroke-width="4.8"/>
  <path d="M 88 70 C 90 76 94 82 98 86" fill="none" stroke="#fff6e8" stroke-width="2.6"/>
</g>`;

/* 聿（ふでづくり・筆）: 甲骨文「聿」の骨格（二股の穂先＋竹の軸＋握る手の指）に一致
 * 二股に分かれた墨の穂先、竹の軸、親指と三本の指でしっかり握る手。 */
window.APP17_V2_RADICALS['聿'] = `
<g stroke-linecap="round" stroke-linejoin="round">
  <!-- 筆の穂先（二股に分かれた墨の穂） -->
  <path d="M 88 70 C 80 54 78 38 86 22 C 92 30 98 44 100 58 C 104 44 104 28 108 16 C 116 32 118 52 112 70 Z" fill="#3a332c" stroke="#3a332c" stroke-width="4.8"/>
  <path d="M 94 58 C 90 48 88 38 88 28" fill="none" stroke="#63584d" stroke-width="3"/>
  <path d="M 108 58 C 110 46 110 34 108 24" fill="none" stroke="#63584d" stroke-width="3"/>
  <path d="M 99 52 C 98 46 98 40 99 34" fill="none" stroke="#63584d" stroke-width="2.4"/>

  <!-- 穂先を留める金の帯 -->
  <path d="M 86 68 C 94 64 106 64 114 68 L 116 80 C 106 76 94 76 84 80 Z" fill="#e8b84b" stroke="#3a332c" stroke-width="4.2"/>
  <path d="M 90 72 C 96 70 104 70 110 72" fill="none" stroke="#fae39e" stroke-width="2.6"/>

  <!-- 竹の軸 -->
  <path d="M 88 78 L 104 78 L 108 154 C 108 164 104 172 97 174 C 90 172 86 164 86 154 Z" fill="#68a365" stroke="#3a332c" stroke-width="4.8"/>
  <path d="M 94 84 C 94 108 96 134 98 158" fill="none" stroke="#b5dcb0" stroke-width="3.4"/>
  <path d="M 88 104 C 94 102 102 102 107 104 M 88 130 C 94 128 102 128 108 130" fill="none" stroke="#3f7340" stroke-width="2.8"/>

  <!-- 握る手: 手のひら（軸の右側） -->
  <path d="M 96 86 C 106 80 120 84 128 96 C 134 108 132 122 124 132 C 116 140 104 140 98 134 C 94 124 92 100 96 86 Z" fill="#f4dec2" stroke="#3a332c" stroke-width="5"/>
  <path d="M 104 90 C 110 88 116 90 120 94" fill="none" stroke="#fff6e8" stroke-width="3"/>
  <path d="M 112 100 C 116 100 120 102 122 106 M 114 112 C 118 113 121 116 122 120" fill="none" stroke="#d6b692" stroke-width="2.4"/>

  <!-- 親指（右へ弧を描いて軸を押さえる） -->
  <path d="M 106 80 C 118 80 130 90 134 104 C 138 118 134 134 126 144 C 122 148 116 146 118 140 C 124 130 126 118 122 106 C 118 96 110 90 104 88 Z" fill="#f4dec2" stroke="#3a332c" stroke-width="4.8"/>
  <path d="M 118 88 C 126 94 130 104 131 114" fill="none" stroke="#fff6e8" stroke-width="2.8"/>

  <!-- 下へ広がる三本の指 -->
  <path d="M 96 126 C 102 136 100 150 92 162 C 86 170 80 176 78 172 C 74 166 78 156 84 148 C 90 140 92 132 96 126 Z" fill="#f4dec2" stroke="#3a332c" stroke-width="4.8"/>
  <path d="M 98 136 C 104 146 106 162 104 180 C 96 180 92 168 92 156 C 92 148 94 140 98 136 Z" fill="#f4dec2" stroke="#3a332c" stroke-width="4.8"/>
  <path d="M 106 132 C 114 140 122 152 126 166 C 122 172 114 170 110 160 C 106 150 102 140 106 132 Z" fill="#f4dec2" stroke="#3a332c" stroke-width="4.8"/>
  <path d="M 94 136 C 92 144 88 152 84 158 M 98 148 C 98 156 98 164 98 170 M 110 140 C 114 148 117 156 119 162" fill="none" stroke="#fff6e8" stroke-width="2.6"/>
</g>`;

/* 欠（あくび・かける）: 甲骨文「欠」の骨格（上を向いて大きく口を開けるひざまずく人）に一致
 * 顔を上げて大きな口をあーんと開け、あくびをする藍の服の人物。 */
window.APP17_V2_RADICALS['欠'] = `
<g stroke-linecap="round" stroke-linejoin="round">
  <!-- 後ろ髪とお団子 -->
  <circle cx="120" cy="22" r="8.5" fill="#3a332c" stroke="#3a332c" stroke-width="4"/>

  <!-- 横顔（上を向いて口を大きく開ける） -->
  <path d="M 72 26 C 76 14 94 8 106 14 C 118 20 124 34 120 48 C 116 60 104 68 92 66 C 84 64 78 60 76 54 C 74 48 70 44 66 40 C 62 36 64 30 72 26 Z" fill="#f4dec2" stroke="#3a332c" stroke-width="5"/>

  <!-- 黒髪（頭頂〜後ろ） -->
  <path d="M 76 24 C 82 10 102 4 114 14 C 124 22 128 38 124 52 C 120 46 116 40 110 34 C 102 26 90 22 80 26 Z" fill="#3a332c" stroke="#3a332c" stroke-width="4"/>

  <!-- 大きな開いた口（あーん） -->
  <ellipse cx="80" cy="50" rx="12" ry="14" transform="rotate(-24 80 50)" fill="#8a3b2a" stroke="#3a332c" stroke-width="4.4"/>
  <ellipse cx="79" cy="57" rx="7" ry="6.2" transform="rotate(-24 79 57)" fill="#e88c8c"/>
  <path d="M 72 39 C 76 36 80 36 84 38" fill="none" stroke="#fdfaf3" stroke-width="2.8"/>

  <!-- 吐く息（あくびの白い息） -->
  <path d="M 58 36 C 51 32 46 26 45 19" fill="none" stroke="#5fa8cc" stroke-width="3.6"/>
  <path d="M 55 49 C 47 45 41 38 39 30" fill="none" stroke="#5fa8cc" stroke-width="3.6"/>
  <path d="M 58 61 C 51 58 46 53 43 46" fill="none" stroke="#5fa8cc" stroke-width="3.6"/>

  <!-- 閉じた目と眉・頬 -->
  <path d="M 92 30 Q 97 25 102 30" fill="none" stroke="#3a332c" stroke-width="3"/>
  <path d="M 91 22 Q 97 19 103 22" fill="none" stroke="#3a332c" stroke-width="2.6"/>
  <ellipse cx="100" cy="40" rx="4.4" ry="2.6" fill="#f8b195" opacity="0.8"/>

  <!-- 首 -->
  <path d="M 98 64 L 112 62 L 114 74 L 100 78 Z" fill="#f4dec2" stroke="#3a332c" stroke-width="4.5"/>

  <!-- 胴（藍の服・後ろへ少し反る） -->
  <path d="M 98 72 C 110 70 122 78 124 94 C 126 112 124 128 120 142 L 96 144 C 92 128 92 108 94 94 C 95 86 96 78 98 72 Z" fill="#4d7ea8" stroke="#3a332c" stroke-width="5"/>
  <path d="M 116 82 C 120 100 120 116 118 132" fill="none" stroke="#9fc3e0" stroke-width="3.4"/>
  <path d="M 97 88 C 95 104 95 118 97 132" fill="none" stroke="#2d5478" stroke-width="3"/>

  <!-- 衿（白） -->
  <path d="M 100 72 L 110 78 L 102 98 L 92 92 C 94 84 97 76 100 72 Z" fill="#fdfaf3" stroke="#3a332c" stroke-width="3.6"/>
  <path d="M 105 80 L 97 94" fill="none" stroke="#e88c8c" stroke-width="3"/>

  <!-- 前で組む腕と手 -->
  <path d="M 97 82 C 89 92 85 104 87 118 C 89 124 97 124 99 116 C 98 104 101 92 105 84 Z" fill="#4d7ea8" stroke="#3a332c" stroke-width="4.6"/>
  <circle cx="95" cy="121" r="5.6" fill="#f4dec2" stroke="#3a332c" stroke-width="4"/>
  <path d="M 91 120 C 93 119 95 119 97 120" fill="none" stroke="#3a332c" stroke-width="2.2"/>

  <!-- 帯（金） -->
  <path d="M 93 132 C 102 136 114 136 123 132 L 124 141 C 114 145 102 145 93 141 Z" fill="#e8b84b" stroke="#3a332c" stroke-width="4.4"/>
  <circle cx="108" cy="138" r="4.2" fill="#fae39e" stroke="#3a332c" stroke-width="2.6"/>

  <!-- ひざまずく着物の裾と折り畳んだ脚 -->
  <path d="M 94 142 C 86 148 74 154 70 162 C 66 170 72 176 84 178 C 96 182 110 186 120 186 C 128 186 132 180 128 174 C 120 166 114 160 112 152 C 110 146 112 140 118 136 Z" fill="#4d7ea8" stroke="#3a332c" stroke-width="5"/>
  <path d="M 72 164 C 82 170 96 175 110 177" fill="none" stroke="#2d5478" stroke-width="3.2"/>
  <path d="M 80 150 C 88 156 100 162 112 166" fill="none" stroke="#9fc3e0" stroke-width="3"/>

  <!-- 後ろ下の足先（白足袋） -->
  <ellipse cx="124" cy="182" rx="7" ry="4.2" fill="#fdfaf3" stroke="#3a332c" stroke-width="3.8"/>
</g>`;

/* 舟（ふね）: 甲骨文「舟」の骨格（縦向きの木舟・左右の舷・座席板2本・前後の足）に一致
 * 内側の板張りと縁を面塗りし、横渡しの座席板を立体的にのせる。 */
window.APP17_V2_RADICALS['舟'] = `
<g stroke-linecap="round" stroke-linejoin="round">
  <!-- 水しぶき（水の上にうかぶ舟） -->
  <path d="M 24 116 C 32 110 42 111 48 118 M 20 132 C 30 125 42 127 50 134" fill="none" stroke="#5fa8cc" stroke-width="4"/>
  <path d="M 148 110 C 154 104 164 104 170 110 M 152 126 C 160 120 168 122 174 128" fill="none" stroke="#5fa8cc" stroke-width="4"/>

  <!-- 船体の外側（とがった舳先と船尾の木の舷） -->
  <path d="M 98 16 C 86 22 74 40 66 64 C 58 88 54 112 58 134 C 62 152 78 164 88 174 C 92 180 96 186 98 190 C 100 186 104 180 108 174 C 118 164 134 152 138 134 C 142 112 138 88 130 64 C 122 40 110 22 98 16 Z" fill="#9e6d43" stroke="#3a332c" stroke-width="5"/>

  <!-- 舷のハイライトと木目 -->
  <path d="M 74 44 C 64 68 60 92 62 116 C 64 134 72 148 82 160" fill="none" stroke="#d4ab82" stroke-width="4"/>
  <path d="M 122 44 C 132 68 136 92 134 116 C 132 134 124 148 114 160" fill="none" stroke="#d4ab82" stroke-width="4"/>
  <path d="M 88 32 C 76 52 68 76 66 100 M 108 32 C 120 52 128 76 130 100 M 68 140 C 76 150 84 158 90 168 M 128 140 C 120 150 112 158 106 168" fill="none" stroke="#6b4527" stroke-width="2.6"/>

  <!-- 船体の内側（明るい板張りの床・掘り込みの影つき） -->
  <path d="M 98 32 C 88 40 78 56 72 76 C 66 96 64 114 68 132 C 72 146 84 156 92 166 C 95 170 97 174 98 178 C 99 174 101 170 104 166 C 112 156 124 146 128 132 C 132 114 130 96 124 76 C 118 56 108 40 98 32 Z" fill="#d4ab82" stroke="#3a332c" stroke-width="4.4"/>
  <!-- 床の内がわの影と板目 -->
  <path d="M 98 38 C 88 48 80 62 75 80 C 70 98 68 114 72 130 C 76 142 86 152 93 160" fill="none" stroke="#6b4527" stroke-width="4"/>
  <path d="M 98 38 C 108 48 116 62 121 80 C 126 98 128 114 124 130 C 120 142 110 152 103 160" fill="none" stroke="#6b4527" stroke-width="4"/>
  <path d="M 98 44 C 90 56 84 70 80 86 M 98 44 C 106 56 112 70 116 86 M 86 104 C 82 118 84 132 90 146 M 110 104 C 114 118 112 132 106 146" fill="none" stroke="#9e6d43" stroke-width="2.6"/>

  <!-- 舳先の甲板（三角の板） -->
  <path d="M 98 34 C 92 40 88 48 86 56 C 90 53 94 52 98 52 C 102 52 106 53 110 56 C 108 48 104 40 98 34 Z" fill="#d4ab82" stroke="#3a332c" stroke-width="4"/>

  <!-- 横渡しの座席板（上: 天面と木口の立体） -->
  <rect x="66" y="78" width="64" height="11" rx="4" fill="#f4dec2" stroke="#3a332c" stroke-width="4.4"/>
  <path d="M 66 89 L 130 89 L 130 95 C 130 98 128 99 125 99 L 71 99 C 68 99 66 98 66 95 Z" fill="#6b4527" stroke="#3a332c" stroke-width="4.4"/>
  <path d="M 74 82 L 122 82" fill="none" stroke="#fff6e8" stroke-width="3"/>

  <!-- 横渡しの座席板（下: 天面と木口の立体） -->
  <rect x="72" y="140" width="52" height="11" rx="4" fill="#f4dec2" stroke="#3a332c" stroke-width="4.4"/>
  <path d="M 72 151 L 124 151 L 124 157 C 124 160 122 161 119 161 L 77 161 C 74 161 72 160 72 157 Z" fill="#6b4527" stroke="#3a332c" stroke-width="4.4"/>
  <path d="M 80 144 L 116 144" fill="none" stroke="#fff6e8" stroke-width="3"/>

  <!-- 舟の中に置いた櫂（かい） -->
  <path d="M 80 118 C 70 116 62 122 62 130 C 62 138 68 144 78 142 C 86 140 90 132 88 124 Z" fill="#e8c9a0" stroke="#3a332c" stroke-width="4.4"/>
  <path d="M 70 126 C 74 122 80 120 84 122" fill="none" stroke="#fff6e8" stroke-width="2.8"/>
  <path d="M 82 122 L 114 98 L 120 105 L 88 129 Z" fill="#e8c9a0" stroke="#3a332c" stroke-width="4.2"/>
  <path d="M 112 94 C 116 88 126 90 128 98 C 130 104 122 108 116 104 Z" fill="#e8c9a0" stroke="#3a332c" stroke-width="4"/>

  <!-- 船首の留め具（金） -->
  <circle cx="98" cy="44" r="4.2" fill="#e8b84b" stroke="#3a332c" stroke-width="2.8"/>
</g>`;

/* 彡（さんづくり・美しい飾り）: 小篆「彡」の骨格（右上から左下へなびく三本の斜線）に一致
 * 朱・金・水の三本の飾り羽根を斜めに並べ、きらめきを添える。 */
window.APP17_V2_RADICALS['彡'] = `
<g stroke-linecap="round" stroke-linejoin="round">
  <!-- 1本目: 朱の羽根（上） -->
  <path d="M 46 76 C 64 60 86 48 106 36 C 122 26 138 16 150 8 C 142 22 132 34 120 44 L 110 46 L 116 54 C 98 62 80 74 62 86 C 56 88 48 84 46 76 Z" fill="#e36846" stroke="#3a332c" stroke-width="4.8"/>
  <path d="M 62 72 C 82 58 104 44 124 30 C 134 23 142 16 148 10" fill="none" stroke="#f8b195" stroke-width="3.6"/>
  <path d="M 72 56 C 84 50 96 42 108 34 M 92 62 C 104 54 114 46 124 38" fill="none" stroke="#b34224" stroke-width="2.4"/>
  <path d="M 44 78 L 62 68" fill="none" stroke="#3a332c" stroke-width="4.4"/>
  <path d="M 40 82 C 44 78 48 76 54 72" fill="none" stroke="#fdfaf3" stroke-width="3.4"/>

  <!-- 2本目: 金の羽根（中） -->
  <path d="M 50 130 C 72 112 96 98 120 82 C 134 72 150 58 162 44 C 154 60 144 74 132 84 L 122 86 L 128 96 C 108 106 84 120 64 134 C 56 136 50 134 50 130 Z" fill="#e8b84b" stroke="#3a332c" stroke-width="4.8"/>
  <path d="M 66 122 C 88 106 112 90 134 74 C 144 66 154 56 160 48" fill="none" stroke="#fae39e" stroke-width="3.6"/>
  <path d="M 78 104 C 92 94 106 86 120 78 M 98 108 C 112 98 122 90 132 82" fill="none" stroke="#b58524" stroke-width="2.4"/>
  <path d="M 48 132 L 68 122" fill="none" stroke="#3a332c" stroke-width="4.4"/>
  <path d="M 44 136 C 50 132 56 130 62 126" fill="none" stroke="#fdfaf3" stroke-width="3.4"/>

  <!-- 3本目: 水の羽根（下） -->
  <path d="M 52 186 C 68 168 88 148 110 128 C 124 116 140 100 152 86 C 148 104 138 120 126 132 L 116 136 L 124 144 C 106 156 86 172 68 184 C 60 188 54 190 52 186 Z" fill="#5fa8cc" stroke="#3a332c" stroke-width="4.8"/>
  <path d="M 64 174 C 82 156 102 140 122 122 C 134 110 144 98 150 90" fill="none" stroke="#bce2f2" stroke-width="3.6"/>
  <path d="M 80 156 C 92 146 104 136 116 128 M 100 156 C 112 148 122 138 130 130" fill="none" stroke="#357396" stroke-width="2.4"/>
  <path d="M 50 187 L 68 177" fill="none" stroke="#3a332c" stroke-width="4.4"/>
  <path d="M 46 187 C 52 183 58 181 64 177" fill="none" stroke="#fdfaf3" stroke-width="3.4"/>

  <!-- きらめき -->
  <path d="M 168 76 L 170.5 83 L 177.5 85.5 L 170.5 88 L 168 95 L 165.5 88 L 158.5 85.5 L 165.5 83 Z" fill="#fae39e" stroke="#3a332c" stroke-width="2.8"/>
  <path d="M 38 58 L 40 64 L 46 66 L 40 68 L 38 74 L 36 68 L 30 66 L 36 64 Z" fill="#fae39e" stroke="#3a332c" stroke-width="2.6"/>
  <path d="M 162 150 L 164 156 L 170 158 L 164 160 L 162 166 L 160 160 L 154 158 L 160 156 Z" fill="#fae39e" stroke="#3a332c" stroke-width="2.6"/>
  <circle cx="36" cy="166" r="3.4" fill="#e8b84b" stroke="#3a332c" stroke-width="2.2"/>
  <circle cx="88" cy="92" r="3" fill="#e88c8c" stroke="#3a332c" stroke-width="2"/>
  <circle cx="142" cy="18" r="2.8" fill="#fae39e" stroke="#3a332c" stroke-width="2"/>
</g>`;

/* 斤（おの）: 甲骨文「斤」の骨格（左の厚い斧の刃＋右へ弧を描いて伸びる柄）に一致
 * 刃先に光沢のある金属の斧頭、木目と留め具のある丈夫な木の柄。 */
window.APP17_V2_RADICALS['斤'] = `
<g stroke-linecap="round" stroke-linejoin="round">
  <!-- 木の柄（上から右へ弧を描き下へ伸びる） -->
  <path d="M 104 14 C 122 12 138 30 142 56 C 146 86 136 126 126 152 C 122 166 118 176 112 186 C 108 180 106 170 108 160 C 114 140 126 108 130 84 C 132 64 126 44 112 32 C 106 28 102 22 104 14 Z" fill="#9e6d43" stroke="#3a332c" stroke-width="5"/>
  <!-- 柄のハイライト・影・木目 -->
  <path d="M 116 18 C 130 30 138 48 138 66 C 138 92 128 126 118 156" fill="none" stroke="#d4ab82" stroke-width="3.6"/>
  <path d="M 125 110 C 130 98 134 86 134 74" fill="none" stroke="#6b4527" stroke-width="2.8"/>
  <path d="M 122 30 C 130 48 130 70 124 96 M 118 140 C 114 154 110 166 111 176" fill="none" stroke="#6b4527" stroke-width="2.4"/>
  <path d="M 112 186 C 116 176 120 166 124 154" fill="none" stroke="#d4ab82" stroke-width="3.4"/>

  <!-- 柄の留め具（金の縛り） -->
  <path d="M 106 20 C 114 18 124 22 130 30 L 124 40 C 118 32 110 30 102 32 Z" fill="#e8b84b" stroke="#3a332c" stroke-width="4.2"/>
  <path d="M 108 26 C 114 24 120 26 124 30" fill="none" stroke="#fae39e" stroke-width="2.6"/>
  <circle cx="106" cy="36" r="3.6" fill="#fae39e" stroke="#3a332c" stroke-width="2.6"/>

  <!-- 金属の斧の刃（左・厚みと刃先の光沢） -->
  <path d="M 100 16 C 96 12 82 10 72 14 C 62 18 54 30 50 46 C 47 60 50 74 60 82 L 68 86 L 94 86 C 102 86 108 80 108 72 C 102 64 98 56 98 46 C 98 36 100 26 100 16 Z" fill="#8e9aa3" stroke="#3a332c" stroke-width="5"/>
  <!-- 刃先のベベル（明るい金属） -->
  <path d="M 72 20 C 62 28 54 42 52 56 C 51 68 55 78 64 82 C 60 74 58 64 59 56 C 60 44 66 32 74 24 Z" fill="#cbd4db"/>
  <path d="M 68 26 C 60 36 55 46 53 58 C 52 68 56 78 64 82" fill="none" stroke="#fdfaf3" stroke-width="3.4"/>
  <!-- 刃の上面ハイライトと影 -->
  <path d="M 74 16 C 82 14 92 14 98 18" fill="none" stroke="#cbd4db" stroke-width="3.6"/>
  <path d="M 98 24 C 96 34 95 44 96 54 C 97 62 100 68 104 72" fill="none" stroke="#5d6870" stroke-width="3.2"/>
  <path d="M 66 84 C 78 86 90 86 100 84" fill="none" stroke="#5d6870" stroke-width="3"/>

  <!-- 刃先のきらめき -->
  <path d="M 44 68 L 46.5 75 L 53.5 77.5 L 46.5 80 L 44 87 L 41.5 80 L 34.5 77.5 L 41.5 75 Z" fill="#fdfaf3" stroke="#3a332c" stroke-width="2.6"/>
  <circle cx="52" cy="88" r="2.8" fill="#fdfaf3" stroke="#3a332c" stroke-width="2"/>
</g>`;

/* 囗（くにがまえ・囲い）: 小篆「囗」の四角い骨格に一致
 * 石積みの城壁の囲い。国・園・図・回の外枠に使うため、内側は透明（空洞）にする。 */
window.APP17_V2_RADICALS['囗'] = `
<g stroke-linecap="round" stroke-linejoin="round">
  <!-- 石垣の枠（外側と内側をくり抜いた四角い囲い・内側は透明） -->
  <path d="M 58 14 L 138 14 C 147 14 152 19 152 28 L 152 170 C 152 179 147 184 138 184 L 58 184 C 49 184 44 179 44 170 L 44 28 C 44 19 49 14 58 14 Z
           M 68 36 C 64 36 62 38 62 42 L 62 156 C 62 160 64 162 68 162 L 128 162 C 132 162 134 160 134 156 L 134 42 C 134 38 132 36 128 36 Z"
        fill="#8e9aa3" fill-rule="evenodd" stroke="#3a332c" stroke-width="5"/>
  <!-- 石のハイライト（上辺・左辺の光） -->
  <path d="M 52 32 L 52 24 C 52 18 57 16 62 16 L 112 16" fill="none" stroke="#cbd4db" stroke-width="4"/>
  <path d="M 48 60 L 48 104" fill="none" stroke="#cbd4db" stroke-width="3.6"/>
  <path d="M 146 128 L 146 164 C 146 174 140 180 130 180" fill="none" stroke="#cbd4db" stroke-width="3.6"/>
  <!-- 内側の壁の影 -->
  <path d="M 66 150 L 66 46 C 66 40 68 39 72 39 L 122 39" fill="none" stroke="#5d6870" stroke-width="3.4"/>
  <path d="M 130 48 L 130 152" fill="none" stroke="#5d6870" stroke-width="3.4"/>
  <!-- レンガの目地（各辺） -->
  <path d="M 78 17 L 78 32 M 106 17 L 106 32 M 88 33 L 88 36 M 116 33 L 116 36" fill="none" stroke="#5d6870" stroke-width="2.8"/>
  <path d="M 47 56 L 60 56 M 47 92 L 60 92 M 47 124 L 60 124 M 46 156 L 60 156" fill="none" stroke="#5d6870" stroke-width="2.8"/>
  <path d="M 136 52 L 149 52 M 136 86 L 149 86 M 136 120 L 149 120 M 136 150 L 149 150" fill="none" stroke="#5d6870" stroke-width="2.8"/>
  <path d="M 84 166 L 84 181 M 112 166 L 112 181 M 66 170 L 66 173 M 132 171 L 132 174" fill="none" stroke="#5d6870" stroke-width="2.8"/>
  <!-- 角の石の目地 -->
  <path d="M 58 14 L 48 28 M 138 14 L 148 28 M 44 170 L 58 184 M 152 170 L 138 184" fill="none" stroke="#5d6870" stroke-width="2.4"/>

  <!-- 石のすき間の苔（緑） -->
  <path d="M 40 170 C 46 166 54 166 58 172 C 58 178 52 184 46 184 C 40 182 38 176 40 170 Z" fill="#68a365" stroke="#3a332c" stroke-width="3.4"/>
  <path d="M 44 174 C 48 172 52 172 55 174" fill="none" stroke="#b5dcb0" stroke-width="2.4"/>
  <path d="M 146 16 C 152 16 156 22 154 28 C 150 32 144 30 142 26 C 140 22 142 18 146 16 Z" fill="#68a365" stroke="#3a332c" stroke-width="3.2"/>
  <circle cx="60" cy="38" r="3.2" fill="#68a365" stroke="#3a332c" stroke-width="2.2"/>
  <circle cx="140" cy="158" r="3.2" fill="#68a365" stroke="#3a332c" stroke-width="2.2"/>
</g>`;

/* 广（まだれ・いえ）: 小篆「广」の骨格（片流れ屋根＋左の長い柱）に一致
 * 木の片流れ屋根に金の棟飾り、左に太い木柱と石の台座。店・度・庭・庫・広の外枠に使うため右の内側は透明。 */
window.APP17_V2_RADICALS['广'] = `
<g stroke-linecap="round" stroke-linejoin="round">
  <!-- 片流れの木の屋根（厚い板・右へ少し上がる） -->
  <path d="M 62 42 C 62 34 68 28 78 28 L 146 22 C 156 21 162 28 157 36 C 154 42 148 44 140 44 L 84 48 C 72 49 62 47 62 42 Z" fill="#9e6d43" stroke="#3a332c" stroke-width="5"/>
  <!-- 屋根のハイライト・影・木目 -->
  <path d="M 76 33 C 98 31 126 28 148 26" fill="none" stroke="#d4ab82" stroke-width="4"/>
  <path d="M 70 45 C 96 43 126 41 150 39" fill="none" stroke="#6b4527" stroke-width="3.2"/>
  <path d="M 90 31 L 88 44 M 112 29 L 111 42 M 134 27 L 134 40" fill="none" stroke="#6b4527" stroke-width="2.2"/>
  <!-- 屋根のむこう側の影（のき先） -->
  <path d="M 74 49 C 100 47 124 45 146 42 L 144 52 C 122 54 98 56 76 56 Z" fill="#6b4527" stroke="#3a332c" stroke-width="4.2"/>

  <!-- 頂上の金の棟飾り -->
  <path d="M 102 32 C 99 24 102 15 109 10 C 115 14 118 22 116 32 Z" fill="#e8b84b" stroke="#3a332c" stroke-width="4.2"/>
  <path d="M 105 28 C 104 22 106 16 109 13" fill="none" stroke="#fae39e" stroke-width="2.6"/>
  <circle cx="109" cy="9" r="3.6" fill="#fae39e" stroke="#3a332c" stroke-width="2.6"/>

  <!-- 左の太い木柱（上から下へ少し湾曲） -->
  <path d="M 64 42 L 82 44 C 78 80 70 120 66 172 C 64 179 58 183 52 181 C 46 179 44 172 46 164 C 50 124 56 82 64 42 Z" fill="#9e6d43" stroke="#3a332c" stroke-width="5"/>
  <path d="M 68 54 C 62 88 54 126 50 166" fill="none" stroke="#d4ab82" stroke-width="3.8"/>
  <path d="M 77 56 C 73 90 65 128 59 166" fill="none" stroke="#6b4527" stroke-width="3"/>
  <path d="M 70 70 C 67 92 63 116 60 138 M 64 126 C 62 142 60 154 58 166" fill="none" stroke="#6b4527" stroke-width="2.2"/>

  <!-- 柱の根元の石の台座 -->
  <path d="M 42 174 C 42 169 46 166 52 166 L 68 166 C 74 166 78 169 78 174 C 78 180 74 184 68 184 L 52 184 C 46 184 42 180 42 174 Z" fill="#8e9aa3" stroke="#3a332c" stroke-width="4.6"/>
  <path d="M 48 172 C 54 170 64 170 72 172" fill="none" stroke="#cbd4db" stroke-width="3"/>
  <path d="M 48 180 C 54 182 64 182 72 180" fill="none" stroke="#5d6870" stroke-width="2.6"/>

  <!-- のき先に下がる金の風鈴 -->
  <path d="M 142 46 L 142 54" fill="none" stroke="#3a332c" stroke-width="2.8"/>
  <circle cx="142" cy="59" r="5" fill="#e8b84b" stroke="#3a332c" stroke-width="3.2"/>
  <circle cx="140.5" cy="57.5" r="1.6" fill="#fae39e"/>
  <!-- 屋根の上の苔 -->
  <circle cx="86" cy="26" r="3.4" fill="#68a365" stroke="#3a332c" stroke-width="2.4"/>
  <path d="M 90 22 C 94 18 100 18 102 22 C 98 26 92 26 90 22 Z" fill="#68a365" stroke="#3a332c" stroke-width="2.6"/>
</g>`;

/* 占（うらない・しめる）: 小篆「占」の骨格（上の卜＋下の口）に一致
 * ひびの入った亀甲の占い棒（卜）と、祝詞を納める金縁の器（口）。 */
window.APP17_V2_RADICALS['占'] = `
<g stroke-linecap="round" stroke-linejoin="round">
  <!-- 上の卜: 占いの木の棒（右へひびが走る） -->
  <path d="M 94 8 C 100 4 110 6 112 14 C 113 44 112 78 110 104 L 96 104 C 96 78 94 44 94 8 Z" fill="#9e6d43" stroke="#3a332c" stroke-width="4.8"/>
  <path d="M 100 16 C 100 44 100 74 101 98" fill="none" stroke="#d4ab82" stroke-width="3.2"/>
  <path d="M 108 18 C 108 44 108 72 107 96" fill="none" stroke="#6b4527" stroke-width="2.4"/>
  <!-- 棒を留める金の帯 -->
  <path d="M 92 28 C 98 32 108 32 114 28 L 114 38 C 108 42 98 42 92 38 Z" fill="#e8b84b" stroke="#3a332c" stroke-width="3.8"/>
  <path d="M 96 32 C 100 34 104 34 108 32" fill="none" stroke="#fae39e" stroke-width="2.4"/>
  <!-- 右へ走るひび（金） -->
  <path d="M 108 38 C 118 34 130 34 142 36 C 148 38 148 46 140 48 C 130 50 118 48 108 48 Z" fill="#e8b84b" stroke="#3a332c" stroke-width="4.2"/>
  <path d="M 114 43 L 122 41 L 130 45 L 138 42" fill="none" stroke="#3a332c" stroke-width="2.4"/>
  <path d="M 100 62 L 104 68 L 100 74" fill="none" stroke="#6b4527" stroke-width="2.2"/>

  <!-- 下の口: 祝詞の器（奥の内側・左右の耳・金のふち） -->
  <path d="M 72 84 L 128 84 L 128 112 L 72 112 Z" fill="#fdfaf3" stroke="#3a332c" stroke-width="4"/>
  <path d="M 78 90 L 78 106 M 90 88 L 90 106 M 102 88 L 102 106 M 114 88 L 114 106" fill="none" stroke="#c9b8a0" stroke-width="2.4"/>
  <!-- 左右に立ち上がる耳 -->
  <path d="M 58 102 C 56 94 58 86 66 81 C 72 78 80 82 80 89 L 80 104 L 62 104 Z" fill="#f4dec2" stroke="#3a332c" stroke-width="4.8"/>
  <path d="M 142 102 C 144 94 142 86 134 81 C 128 78 120 82 120 89 L 120 104 L 138 104 Z" fill="#f4dec2" stroke="#3a332c" stroke-width="4.8"/>
  <!-- 器の胴（前） -->
  <path d="M 56 110 C 56 106 59 104 63 104 L 137 104 C 141 104 144 106 144 110 L 142 150 C 140 168 124 180 100 180 C 76 180 60 168 58 150 Z" fill="#f4dec2" stroke="#3a332c" stroke-width="5"/>
  <path d="M 66 114 C 64 132 66 148 72 160" fill="none" stroke="#fff6e8" stroke-width="3.6"/>
  <path d="M 136 116 C 138 132 136 150 128 164" fill="none" stroke="#d6b692" stroke-width="3"/>
  <!-- 金のふち -->
  <path d="M 54 106 C 54 101 58 99 63 99 L 137 99 C 142 99 146 101 146 106 C 146 111 142 114 137 114 L 63 114 C 58 114 54 111 54 106 Z" fill="#e8b84b" stroke="#3a332c" stroke-width="4.4"/>
  <path d="M 62 104 C 76 107 124 107 138 104" fill="none" stroke="#fae39e" stroke-width="3"/>
  <!-- 祝詞の紙（器の正面に貼った白い札） -->
  <rect x="80" y="126" width="40" height="34" rx="5" fill="#fdfaf3" stroke="#3a332c" stroke-width="3.6"/>
  <path d="M 87 136 L 113 136 M 87 144 L 108 144 M 87 152 L 113 152" fill="none" stroke="#3a332c" stroke-width="2.6"/>
  <circle cx="110" cy="153" r="3" fill="#e36846"/>
  <!-- 器の底の金の台 -->
  <path d="M 84 172 C 90 178 110 178 116 172 L 114 184 C 106 186 94 186 86 184 Z" fill="#e8b84b" stroke="#3a332c" stroke-width="3.8"/>
</g>`;

/* 舌（した・くちした）: 甲骨文「舌」の骨格（下の口＋上へ伸びる二股の舌）に一致
 * 大きく開いた口（桃の唇・白い歯）から、先端の分かれた赤い舌が勢いよく伸び上がる。 */
window.APP17_V2_RADICALS['舌'] = `
<g stroke-linecap="round" stroke-linejoin="round">
  <!-- 唇（桃の大きな口） -->
  <path d="M 50 104 C 62 94 138 94 150 104 C 156 116 154 138 146 152 C 138 170 120 184 100 184 C 80 184 62 170 54 152 C 46 138 44 116 50 104 Z" fill="#e88c8c" stroke="#3a332c" stroke-width="5"/>
  <!-- 口の中（暗い奥） -->
  <path d="M 64 114 C 76 106 124 106 136 114 C 136 134 128 154 114 164 C 108 169 92 169 86 164 C 72 154 64 134 64 114 Z" fill="#8a3b2a" stroke="#3a332c" stroke-width="4.2"/>
  <!-- 上の歯（白） -->
  <path d="M 72 112 C 84 107 116 107 128 112 L 126 128 C 114 132 86 132 74 128 Z" fill="#fdfaf3" stroke="#3a332c" stroke-width="3.4"/>
  <path d="M 86 110 L 86 129 M 114 110 L 114 129" fill="none" stroke="#3a332c" stroke-width="2.2"/>
  <!-- 唇のハイライト -->
  <path d="M 54 112 C 50 126 54 142 62 154 M 146 112 C 150 126 146 142 138 154" fill="none" stroke="#fad0d0" stroke-width="3.2"/>

  <!-- 上へ伸びる二股の赤い舌（先端は左右に分かれる） -->
  <path d="M 86 152 C 92 160 104 160 110 152 C 110 120 110 90 112 68 C 126 54 138 34 140 12 C 124 22 110 38 103 48 C 98 34 88 22 82 20 C 88 46 94 66 96 84 C 94 112 90 134 86 152 Z" fill="#e36846" stroke="#3a332c" stroke-width="5"/>
  <!-- 舌のハイライトと中央の筋 -->
  <path d="M 100 148 C 101 120 103 94 108 72 C 113 58 122 44 132 30" fill="none" stroke="#f8b195" stroke-width="3.6"/>
  <path d="M 98 68 C 94 54 88 38 86 28" fill="none" stroke="#f8b195" stroke-width="3.2"/>
  <path d="M 103 82 C 102 98 102 112 101 124" fill="none" stroke="#b34224" stroke-width="2.6"/>
  <!-- 味蕾のつぶ -->
  <ellipse cx="95" cy="96" rx="3.2" ry="2.2" fill="#fae39e"/>
  <ellipse cx="113" cy="88" rx="3.2" ry="2.2" fill="#fae39e"/>
  <ellipse cx="99" cy="112" rx="3" ry="2" fill="#fae39e"/>
  <ellipse cx="102" cy="140" rx="3.4" ry="2.2" fill="#fae39e"/>
</g>`;

/* 也（や・なり）: 小篆「也」の骨格（上部の二つの曲がり＋丸い胴＋下へ流れる注ぎ口）に一致
 * 水を注ぐ口の広い器（匜）と曲がりくねった取っ手、金の飾り縁。 */
window.APP17_V2_RADICALS['也'] = `
<g stroke-linecap="round" stroke-linejoin="round">
  <!-- 上部の二つの曲がり取っ手（金） -->
  <path d="M 46 14 C 56 6 76 8 84 18 C 90 26 90 34 88 44 L 76 44 C 78 34 76 26 70 22 C 62 18 54 20 48 26 Z" fill="#e8b84b" stroke="#3a332c" stroke-width="4.8"/>
  <path d="M 54 14 C 62 10 72 12 78 18" fill="none" stroke="#fae39e" stroke-width="3"/>
  <path d="M 142 10 C 132 8 122 12 116 20 C 110 28 110 36 112 44 L 124 44 C 122 36 124 28 130 24 C 134 20 140 18 144 18 Z" fill="#e8b84b" stroke="#3a332c" stroke-width="4.8"/>
  <path d="M 138 14 C 130 14 122 18 118 24" fill="none" stroke="#fae39e" stroke-width="3"/>

  <!-- 器の丸い胴（青い陶器） -->
  <path d="M 86 44 L 116 44 C 132 46 150 56 156 74 C 163 92 158 112 142 122 C 130 130 114 128 104 124 C 96 128 82 130 70 124 C 54 116 46 98 52 78 C 58 60 72 48 86 44 Z" fill="#5fa8cc" stroke="#3a332c" stroke-width="5"/>
  <!-- 陶器のハイライトと影 -->
  <path d="M 64 70 C 72 56 86 50 100 50" fill="none" stroke="#bce2f2" stroke-width="4.6"/>
  <path d="M 62 112 C 76 122 94 124 106 118" fill="none" stroke="#357396" stroke-width="3.8"/>
  <path d="M 142 60 C 150 72 152 88 148 100" fill="none" stroke="#357396" stroke-width="3.2"/>

  <!-- 左右のくぼみ（水の窓・金のふち） -->
  <path d="M 82 54 C 70 64 64 82 66 98 C 68 110 76 118 86 118 C 94 114 96 104 94 90 C 92 74 88 62 82 54 Z" fill="#bce2f2" stroke="#3a332c" stroke-width="4.4"/>
  <path d="M 76 70 C 72 82 72 94 76 104 M 84 76 C 82 86 82 96 84 106" fill="none" stroke="#5fa8cc" stroke-width="3"/>
  <path d="M 124 56 C 138 64 146 82 146 98 C 146 112 138 120 128 120 C 120 116 116 106 116 92 C 116 76 120 64 124 56 Z" fill="#bce2f2" stroke="#3a332c" stroke-width="4.4"/>
  <path d="M 132 70 C 136 82 136 96 132 108 M 124 76 C 126 86 126 98 124 108" fill="none" stroke="#5fa8cc" stroke-width="3"/>

  <!-- 中央の金の帯（器の中央の柱） -->
  <path d="M 96 44 L 114 44 L 114 118 C 116 130 117 140 114 148 L 100 148 C 96 138 98 126 96 118 Z" fill="#e8b84b" stroke="#3a332c" stroke-width="4.6"/>
  <path d="M 101 52 C 101 72 102 92 102 112" fill="none" stroke="#fae39e" stroke-width="3"/>
  <circle cx="105" cy="62" r="3.2" fill="#fae39e" stroke="#3a332c" stroke-width="2.2"/>
  <circle cx="105" cy="84" r="3.2" fill="#fae39e" stroke="#3a332c" stroke-width="2.2"/>
  <circle cx="105" cy="106" r="3.2" fill="#fae39e" stroke="#3a332c" stroke-width="2.2"/>

  <!-- 下へ流れる注ぎ口（水色の細い流路と金の口） -->
  <path d="M 94 140 C 100 152 110 162 122 170 C 134 178 144 180 152 180 C 158 180 158 186 150 186 C 136 186 122 180 110 170 C 98 160 90 150 88 142 Z" fill="#5fa8cc" stroke="#3a332c" stroke-width="4.8"/>
  <path d="M 146 176 C 152 176 156 180 156 184 C 154 186 148 186 144 184 Z" fill="#e8b84b" stroke="#3a332c" stroke-width="3.6"/>
  <path d="M 102 150 C 110 160 122 168 134 173" fill="none" stroke="#bce2f2" stroke-width="3"/>
  <!-- 注ぐ水のしずく -->
  <path d="M 162 164 C 166 170 166 176 162 178 C 158 176 158 170 162 164 Z" fill="#bce2f2" stroke="#3a332c" stroke-width="2.8"/>
  <path d="M 166 176 C 169 180 169 184 166 186 C 163 184 163 180 166 176 Z" fill="#bce2f2" stroke="#3a332c" stroke-width="2.4"/>
</g>`;

/* 袁（えん・ゆったりした長い衣）: 甲骨文「袁」の骨格（^の襟・左右の袖・長い裾）に一致
 * 襟・両袖・長い裾がゆったり伸びる、藍の礼服（金帯・桃の襟）。 */
window.APP17_V2_RADICALS['袁'] = `
<g stroke-linecap="round" stroke-linejoin="round">
  <!-- 桃の ^ 型の襟（肩にのる大きな襟） -->
  <path d="M 46 36 C 64 24 86 14 104 10 C 122 16 140 24 150 34 L 144 46 C 132 38 118 30 104 24 C 90 30 74 38 56 48 Z" fill="#fad0d0" stroke="#3a332c" stroke-width="4.6"/>
  <path d="M 60 38 C 76 30 92 22 104 18 C 116 22 132 30 142 38" fill="none" stroke="#fff6e8" stroke-width="3"/>

  <!-- 胴（藍の着物・肩は襟の下から） -->
  <path d="M 100 26 L 124 32 C 132 42 136 58 134 76 C 134 98 132 112 130 114 L 74 114 L 72 78 C 72 58 76 44 86 34 Z" fill="#4d7ea8" stroke="#3a332c" stroke-width="5"/>
  <!-- 首元の白い内襟 -->
  <path d="M 92 34 L 104 28 L 116 34 L 104 54 Z" fill="#fdfaf3" stroke="#3a332c" stroke-width="3.6"/>
  <path d="M 104 36 L 104 50" fill="none" stroke="#e88c8c" stroke-width="2.8"/>
  <path d="M 82 62 C 78 80 78 98 80 110" fill="none" stroke="#9fc3e0" stroke-width="3.6"/>
  <path d="M 124 60 C 128 78 128 96 126 108" fill="none" stroke="#2d5478" stroke-width="3"/>

  <!-- 左袖（大きな袖が左下へなびく） -->
  <path d="M 82 44 C 68 62 58 88 49 116 C 46 126 52 134 62 132 C 74 114 84 86 90 58 Z" fill="#4d7ea8" stroke="#3a332c" stroke-width="4.8"/>
  <path d="M 76 62 C 68 82 62 102 56 122" fill="none" stroke="#9fc3e0" stroke-width="3.2"/>
  <path d="M 62 120 C 56 124 50 124 46 120" fill="none" stroke="#3a332c" stroke-width="3"/>
  <path d="M 52 126 C 58 130 64 130 70 126" fill="none" stroke="#fad0d0" stroke-width="4"/>

  <!-- 右袖（ひじを曲げて胸前から左下へ流れる） -->
  <path d="M 126 42 C 138 52 144 68 144 86 C 144 102 134 112 120 116 C 102 122 82 126 64 128 C 58 128 56 120 62 118 C 82 112 104 106 118 98 C 124 92 124 78 120 64 Z" fill="#4d7ea8" stroke="#3a332c" stroke-width="4.8"/>
  <path d="M 132 58 C 138 72 138 88 132 100" fill="none" stroke="#9fc3e0" stroke-width="3.2"/>
  <path d="M 66 122 C 84 116 106 110 122 102" fill="none" stroke="#2d5478" stroke-width="3"/>
  <path d="M 62 124 C 60 128 64 132 70 130" fill="none" stroke="#fad0d0" stroke-width="4"/>

  <!-- 金の帯 -->
  <path d="M 74 102 C 90 108 112 108 130 102 L 132 114 C 112 120 90 120 73 114 Z" fill="#e8b84b" stroke="#3a332c" stroke-width="4.4"/>
  <path d="M 76 107 C 92 112 112 112 128 107" fill="none" stroke="#fae39e" stroke-width="2.8"/>
  <circle cx="102" cy="110" r="4.6" fill="#e8b84b" stroke="#3a332c" stroke-width="2.8"/>

  <!-- 長い裾（左へ広がる裾と下の裾先） -->
  <path d="M 73 114 C 66 132 62 150 62 162 L 78 164 C 78 170 80 176 86 180 C 96 182 104 178 106 170 C 108 152 106 132 102 116 Z" fill="#4d7ea8" stroke="#3a332c" stroke-width="5"/>
  <path d="M 92 122 C 90 140 88 158 88 174" fill="none" stroke="#9fc3e0" stroke-width="3.4"/>
  <path d="M 72 150 C 78 152 84 154 88 156 M 80 144 C 78 154 78 164 80 172" fill="none" stroke="#2d5478" stroke-width="2.6"/>
  <path d="M 64 162 C 72 164 80 163 88 160" fill="none" stroke="#fad0d0" stroke-width="3.4"/>

  <!-- 右に折り返した裾先 -->
  <path d="M 108 118 C 118 118 124 128 121 140 C 116 152 102 160 90 163 C 84 164 82 156 88 153 C 98 149 108 142 110 132 C 110 126 108 122 108 118 Z" fill="#4d7ea8" stroke="#3a332c" stroke-width="4.8"/>
  <path d="M 104 126 C 112 130 114 142 108 150" fill="none" stroke="#9fc3e0" stroke-width="2.8"/>
  <path d="M 92 156 C 100 152 108 146 114 138" fill="none" stroke="#fad0d0" stroke-width="3"/>
</g>`;

/* 厶（む・わたくし）: 小篆「厶」の骨格（上から曲がりくねって内へ囲いこむ鉤形）に一致
 * 袖口から伸びてひじを曲げ、宝玉を大事そうに囲いこむ腕と手。 */
window.APP17_V2_RADICALS['厶'] = `
<g stroke-linecap="round" stroke-linejoin="round">
  <!-- 藍の袖（上から左下へ、ぐるりと内側へ曲がる） -->
  <path d="M 82 8 C 98 6 114 18 118 38 C 122 56 116 76 102 92 C 90 106 76 118 70 134 C 64 150 72 164 86 172 C 100 180 118 176 128 164 C 136 154 136 140 128 130 C 124 124 118 118 112 114 L 102 126 C 110 132 116 140 114 148 C 112 156 102 160 94 156 C 84 150 82 138 88 128 C 96 114 110 100 122 86 C 134 70 136 48 126 30 C 118 16 104 8 92 6 Z" fill="#4d7ea8" stroke="#3a332c" stroke-width="4.8"/>
  <!-- 袖のハイライトと影 -->
  <path d="M 96 14 C 110 22 118 42 114 62 C 110 80 98 94 86 106" fill="none" stroke="#9fc3e0" stroke-width="3.4"/>
  <path d="M 78 136 C 76 152 88 166 104 170 C 114 172 124 168 130 160" fill="none" stroke="#2d5478" stroke-width="3.2"/>
  <!-- 袖口の金のふち -->
  <path d="M 104 112 C 102 110 102 108 104 106 L 116 118 C 114 120 114 122 116 124 L 104 112 Z" fill="#e8b84b" stroke="#3a332c" stroke-width="3.2"/>

  <!-- 内側に囲いこんだ宝玉（金） -->
  <path d="M 94 126 L 108 142 L 94 158 L 80 142 Z" fill="#e8b84b" stroke="#3a332c" stroke-width="4.4"/>
  <path d="M 94 132 L 102 142 L 94 152 L 86 142 Z" fill="#fae39e"/>
  <path d="M 94 126 L 94 158 M 80 142 L 108 142" fill="none" stroke="#b58524" stroke-width="2"/>

  <!-- 宝玉を囲う手（肌・指を曲げて包む） -->
  <path d="M 118 102 C 130 102 140 112 140 124 C 140 136 130 146 118 144 C 110 142 104 134 104 126 C 104 118 110 108 118 102 Z" fill="#f4dec2" stroke="#3a332c" stroke-width="4.8"/>
  <path d="M 112 114 C 118 112 126 114 132 120 M 110 124 C 116 122 124 124 130 130 M 112 134 C 116 133 120 134 124 136" fill="none" stroke="#3a332c" stroke-width="2.8"/>
  <path d="M 120 106 C 128 108 134 114 136 122" fill="none" stroke="#fff6e8" stroke-width="2.8"/>

  <!-- きらめき -->
  <path d="M 68 112 L 70.5 119 L 77.5 121.5 L 70.5 124 L 68 131 L 65.5 124 L 58.5 121.5 L 65.5 119 Z" fill="#fae39e" stroke="#3a332c" stroke-width="2.6"/>
  <circle cx="116" cy="88" r="3" fill="#fae39e" stroke="#3a332c" stroke-width="2"/>
</g>`;

/* 亲（しん・おや）: 部品古文字「辛＋木」の合成骨格に一致（親・新の左パーツ。右の見は入れない）
 * 上は木に印を刻む金属のくさび（辛）、下は幹・枝・若葉のある木（木）。 */
window.APP17_V2_RADICALS['亲'] = `
<g stroke-linecap="round" stroke-linejoin="round">
  <!-- 上の辛: 金属の平たい頭（金の鋲つき） -->
  <path d="M 44 12 C 44 8 48 6 54 6 L 116 6 C 122 6 126 8 126 12 C 126 16 122 18 116 18 L 54 18 C 48 18 44 16 44 12 Z" fill="#8e9aa3" stroke="#3a332c" stroke-width="4.4"/>
  <path d="M 54 10 C 70 8 100 8 116 10" fill="none" stroke="#cbd4db" stroke-width="3"/>
  <circle cx="138" cy="13" r="4.4" fill="#e8b84b" stroke="#3a332c" stroke-width="2.8"/>
  <!-- 金属のくさび（下向き三角形・刃先の光） -->
  <path d="M 42 28 C 68 22 112 22 140 26 C 126 42 112 58 102 74 L 96 88 L 88 74 C 72 54 56 40 42 28 Z" fill="#8e9aa3" stroke="#3a332c" stroke-width="4.8"/>
  <path d="M 54 30 C 66 44 80 60 90 76" fill="none" stroke="#cbd4db" stroke-width="4"/>
  <path d="M 62 32 C 64 36 68 42 72 46" fill="none" stroke="#fdfaf3" stroke-width="3"/>
  <path d="M 130 30 C 118 44 106 60 100 74" fill="none" stroke="#5d6870" stroke-width="3.2"/>
  <path d="M 96 48 L 96 78" fill="none" stroke="#5d6870" stroke-width="2.8"/>
  <!-- 金の帯（くさびの縁） -->
  <path d="M 42 28 C 68 22 112 22 140 26 L 136 36 C 110 32 70 32 46 38 Z" fill="#e8b84b" stroke="#3a332c" stroke-width="3.8"/>
  <path d="M 54 31 C 76 28 106 28 126 31" fill="none" stroke="#fae39e" stroke-width="2.4"/>
  <!-- 左右の小さな刃（羽） -->
  <path d="M 90 84 C 78 76 66 68 56 58 C 70 58 84 66 94 76 Z" fill="#8e9aa3" stroke="#3a332c" stroke-width="4"/>
  <path d="M 98 82 C 112 74 128 64 142 56 C 134 66 118 76 104 86 Z" fill="#8e9aa3" stroke="#3a332c" stroke-width="4"/>

  <!-- 下の木: 幹（くさびの先が幹のてっぺんに当たる） -->
  <path d="M 90 94 C 92 100 92 108 92 114 L 104 114 C 104 108 104 100 102 94 Z" fill="#9e6d43" stroke="#3a332c" stroke-width="4.4"/>
  <path d="M 90 108 L 102 108 L 104 164 C 104 172 100 176 96 176 C 92 176 88 172 88 164 Z" fill="#9e6d43" stroke="#3a332c" stroke-width="4.8"/>
  <path d="M 94 116 C 94 134 94 152 95 168" fill="none" stroke="#d4ab82" stroke-width="3.2"/>
  <path d="M 101 118 C 101 136 101 154 100 168" fill="none" stroke="#6b4527" stroke-width="2.4"/>

  <!-- 左の枝と若葉 -->
  <path d="M 92 122 C 82 114 72 108 60 102 C 70 114 80 124 90 132 Z" fill="#9e6d43" stroke="#3a332c" stroke-width="4.2"/>
  <path d="M 60 102 C 54 94 48 88 44 80 C 52 82 60 86 66 94 C 68 98 64 102 60 102 Z" fill="#68a365" stroke="#3a332c" stroke-width="3.8"/>
  <path d="M 50 86 C 56 90 60 94 64 98" fill="none" stroke="#b5dcb0" stroke-width="2.4"/>
  <!-- 右の枝と若葉 -->
  <path d="M 102 120 C 114 112 126 106 138 100 C 128 114 116 124 104 132 Z" fill="#9e6d43" stroke="#3a332c" stroke-width="4.2"/>
  <path d="M 138 100 C 144 92 150 86 156 80 C 154 90 148 100 140 106 C 136 108 134 104 138 100 Z" fill="#68a365" stroke="#3a332c" stroke-width="3.8"/>
  <path d="M 150 86 C 144 90 140 96 136 102" fill="none" stroke="#b5dcb0" stroke-width="2.4"/>
  <!-- 芽（根元の小さな葉） -->
  <path d="M 88 132 C 78 130 70 134 66 140 C 74 142 84 140 90 138 Z" fill="#68a365" stroke="#3a332c" stroke-width="3.4"/>
  <path d="M 104 130 C 114 128 122 132 126 138 C 118 140 108 138 102 136 Z" fill="#68a365" stroke="#3a332c" stroke-width="3.4"/>

  <!-- 根（左・中・右の三本） -->
  <path d="M 90 156 C 82 164 76 172 70 180 C 78 180 86 172 92 166 Z" fill="#9e6d43" stroke="#3a332c" stroke-width="4.2"/>
  <path d="M 92 166 C 94 174 96 180 98 186 C 102 180 104 174 104 166 Z" fill="#9e6d43" stroke="#3a332c" stroke-width="4.2"/>
  <path d="M 102 156 C 114 162 124 168 134 172 C 128 177 116 172 104 166 Z" fill="#9e6d43" stroke="#3a332c" stroke-width="4.2"/>
</g>`;

/* 可（か・～できる）: 甲骨文「可」の骨格（上から右へ曲がる太い柄＋左下の口）に一致
 * 上から右へ弧を描く木のくわの柄と金の留め具、その懐で声を上げて歌う口と音符。 */
window.APP17_V2_RADICALS['可'] = `
<g stroke-linecap="round" stroke-linejoin="round">
  <!-- 太い木の柄（左上から右上へ、右で折れて下へ弧を描く） -->
  <path d="M 46 44 C 70 34 104 20 136 10 C 146 8 154 14 156 24 C 160 58 162 96 156 128 C 152 152 144 172 134 186 C 130 190 124 188 126 180 C 134 162 142 140 146 118 C 150 96 148 68 142 46 C 110 56 80 66 54 76 C 46 78 42 70 44 62 C 44 52 44 46 46 44 Z" fill="#9e6d43" stroke="#3a332c" stroke-width="5"/>
  <!-- 柄のハイライト・影・木目 -->
  <path d="M 54 44 C 80 34 110 22 138 16" fill="none" stroke="#d4ab82" stroke-width="3.6"/>
  <path d="M 146 40 C 152 64 153 92 149 116 C 144 140 136 162 128 178" fill="none" stroke="#d4ab82" stroke-width="3.2"/>
  <path d="M 60 70 C 84 60 112 48 138 40" fill="none" stroke="#6b4527" stroke-width="2.8"/>
  <path d="M 148 48 C 154 74 154 100 150 122" fill="none" stroke="#6b4527" stroke-width="2.6"/>
  <path d="M 152 66 L 156 70 M 152 96 L 156 100 M 146 138 L 150 142" fill="none" stroke="#6b4527" stroke-width="2.2"/>
  <!-- 柄の金の留め具（折れ目） -->
  <path d="M 136 14 C 144 10 152 16 156 26 L 156 38 C 152 30 146 24 138 22 Z" fill="#e8b84b" stroke="#3a332c" stroke-width="4"/>
  <path d="M 142 18 C 147 18 151 22 153 28" fill="none" stroke="#fae39e" stroke-width="2.6"/>
  <circle cx="140" cy="38" r="3.8" fill="#fae39e" stroke="#3a332c" stroke-width="2.6"/>

  <!-- 懐の口（歌う口・桃の唇） -->
  <g transform="rotate(-8 90 128)">
    <rect x="62" y="92" width="56" height="74" rx="20" fill="#e88c8c" stroke="#3a332c" stroke-width="4.8"/>
    <rect x="73" y="104" width="34" height="52" rx="13" fill="#8a3b2a" stroke="#3a332c" stroke-width="3.6"/>
    <!-- 上の歯と舌 -->
    <path d="M 78 104 L 102 104 L 100 114 C 94 116 86 116 80 114 Z" fill="#fdfaf3" stroke="#3a332c" stroke-width="2.8"/>
    <ellipse cx="90" cy="142" rx="13" ry="10" fill="#f8b195" stroke="#3a332c" stroke-width="3"/>
    <!-- 唇のハイライト -->
    <path d="M 68 106 C 66 120 68 136 74 148" fill="none" stroke="#fad0d0" stroke-width="3.2"/>
  </g>

  <!-- 声の波（青） -->
  <path d="M 122 104 C 130 112 130 126 122 134" fill="none" stroke="#5fa8cc" stroke-width="3.8"/>
  <path d="M 131 96 C 142 108 142 130 131 142" fill="none" stroke="#5fa8cc" stroke-width="3.4"/>

  <!-- 音符（♪） -->
  <path d="M 44 76 L 44 56 C 50 58 54 62 54 68" fill="none" stroke="#3a332c" stroke-width="3.4"/>
  <ellipse cx="39" cy="77" rx="6" ry="4.6" transform="rotate(-20 39 77)" fill="#3a332c" stroke="#3a332c" stroke-width="2.4"/>
  <path d="M 46 150 L 46 130 C 52 132 56 136 56 142" fill="none" stroke="#3a332c" stroke-width="3.4"/>
  <ellipse cx="41" cy="151" rx="6" ry="4.6" transform="rotate(-20 41 151)" fill="#3a332c" stroke="#3a332c" stroke-width="2.4"/>
  <path d="M 34 112 L 36.5 118 L 42.5 120.5 L 36.5 123 L 34 129 L 31.5 123 L 25.5 120.5 L 31.5 118 Z" fill="#fae39e" stroke="#3a332c" stroke-width="2.4"/>
</g>`;

/* 予（よ・あらかじめ）: 小篆「予」の骨格（上下の横木＋中央のX＋下へ垂れる糸）に一致
 * 機織りの「ひ（杼）」＝上下の木枠に金と朱の糸がひし形に交差して巻かれ、下へ糸端が垂れる。 */
window.APP17_V2_RADICALS['予'] = `
<g stroke-linecap="round" stroke-linejoin="round">
  <!-- 上の木の横木 -->
  <rect x="76" y="16" width="56" height="13" rx="5" fill="#d4ab82" stroke="#3a332c" stroke-width="4.6"/>
  <path d="M 84 20 L 124 20" fill="none" stroke="#f4dec2" stroke-width="3"/>
  <path d="M 92 16 L 92 29 M 108 16 L 108 29" fill="none" stroke="#9e6d43" stroke-width="2.2"/>
  <!-- 下の木の横木（金の端金具） -->
  <rect x="66" y="90" width="72" height="13" rx="5" fill="#d4ab82" stroke="#3a332c" stroke-width="4.6"/>
  <path d="M 76 94 L 128 94" fill="none" stroke="#f4dec2" stroke-width="3"/>
  <path d="M 84 90 L 84 103 M 102 90 L 102 103 M 120 90 L 120 103" fill="none" stroke="#9e6d43" stroke-width="2.2"/>
  <path d="M 70 90 C 66 90 64 93 64 96 C 64 100 66 103 70 103 Z" fill="#e8b84b" stroke="#3a332c" stroke-width="3.4"/>
  <path d="M 134 90 C 138 90 140 93 140 96 C 140 100 138 103 134 103 Z" fill="#e8b84b" stroke="#3a332c" stroke-width="3.4"/>

  <!-- X 字に交差する木の枠（奥から手前） -->
  <path d="M 126 24 L 136 26 L 78 92 L 68 88 Z" fill="#9e6d43" stroke="#3a332c" stroke-width="4.4"/>
  <path d="M 72 26 L 82 24 L 138 90 L 128 94 Z" fill="#9e6d43" stroke="#3a332c" stroke-width="4.4"/>
  <path d="M 78 28 L 132 88" fill="none" stroke="#d4ab82" stroke-width="2.8"/>
  <path d="M 130 28 L 78 88" fill="none" stroke="#6b4527" stroke-width="2.4"/>

  <!-- ひし形に交差して巻かれた金と朱の糸 -->
  <path d="M 102 36 L 122 58 L 102 82 L 82 58 Z" fill="none" stroke="#e8b84b" stroke-width="5.5"/>
  <path d="M 102 44 L 113 58 L 102 74 L 91 58 Z" fill="none" stroke="#e36846" stroke-width="4.6"/>
  <path d="M 88 48 C 96 54 108 54 116 48 M 86 60 C 96 66 108 66 118 60 M 88 72 C 96 78 108 78 116 72" fill="none" stroke="#fae39e" stroke-width="2.8"/>
  <circle cx="102" cy="58" r="4.6" fill="#e8b84b" stroke="#3a332c" stroke-width="2.8"/>
  <circle cx="102" cy="58" r="1.8" fill="#e36846"/>

  <!-- 上バーに巻きつく朱の糸 -->
  <path d="M 80 15 L 88 30 M 86 15 L 94 30 M 118 15 L 110 30 M 124 15 L 116 30" fill="none" stroke="#e36846" stroke-width="3"/>

  <!-- 下へ垂れる糸端（金と朱） -->
  <circle cx="102" cy="104" r="4.4" fill="#e8b84b" stroke="#3a332c" stroke-width="2.8"/>
  <path d="M 102 104 C 106 130 100 158 88 180" fill="none" stroke="#e36846" stroke-width="5.5"/>
  <path d="M 102 104 C 106 130 100 158 88 180" fill="none" stroke="#f8b195" stroke-width="2.4" stroke-dasharray="7 9"/>
  <path d="M 90 176 C 86 182 80 184 74 182" fill="none" stroke="#e36846" stroke-width="4.4"/>
  <circle cx="73" cy="182" r="3.6" fill="#e8b84b" stroke="#3a332c" stroke-width="2.4"/>
</g>`;
