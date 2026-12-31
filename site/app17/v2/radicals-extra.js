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

/* 辶（しんにょう・道を歩く）: 小篆・金文「辵」（彳＝小道＋止＝前に進む素足）の骨格に一致
 * 左上に自然石と草の敷かれた小道（下の素足と明確に分離）、下部に指先・かかとの明確な古代の素足と延びる道。右上は合成パーツ用に空ける。 */
window.APP17_V2_RADICALS['辶'] = `
<g stroke-linecap="round" stroke-linejoin="round">
  <!-- 彳（小道）: 左上を斜めに下る自然石と土の小道（小篆「彳」の三段の道筋に沿う・素足とは明確に分離） -->
  <!-- 道ばたの土と草むらの帯 -->
  <path d="M 22 28 C 36 22 54 20 68 24 C 72 28 70 36 62 40 C 48 46 34 52 22 54 C 16 52 16 32 22 28 Z" fill="#8e9aa3" stroke="#3a332c" stroke-width="4.2"/>
  <path d="M 28 34 C 40 30 52 28 62 30" fill="none" stroke="#cbd4db" stroke-width="2.8"/>
  <path d="M 20 62 C 36 54 54 50 68 54 C 72 58 70 66 62 70 C 48 76 34 82 20 84 C 14 82 14 66 20 62 Z" fill="#8e9aa3" stroke="#3a332c" stroke-width="4.2"/>
  <path d="M 26 68 C 38 64 50 60 60 62" fill="none" stroke="#cbd4db" stroke-width="2.8"/>
  <path d="M 18 94 C 34 86 52 82 66 86 C 70 90 68 98 60 102 C 46 108 32 112 20 114 C 14 112 14 98 18 94 Z" fill="#8e9aa3" stroke="#3a332c" stroke-width="4.2"/>
  <path d="M 24 100 C 36 96 48 92 58 94" fill="none" stroke="#cbd4db" stroke-width="2.8"/>
  <!-- 石の継ぎ目と道ばたの緑の若草 -->
  <path d="M 44 24 L 40 46 M 42 54 L 38 76 M 40 86 L 36 106" fill="none" stroke="#5d6870" stroke-width="2.6"/>
  <path d="M 68 38 C 74 32 78 36 74 44 M 66 72 C 72 66 76 70 72 78 M 62 104 C 68 98 72 102 68 110" fill="none" stroke="#68a365" stroke-width="3.6"/>
  <circle cx="24" cy="44" r="3" fill="#68a365"/>
  <circle cx="22" cy="76" r="3" fill="#68a365"/>

  <!-- 下部へ長く伸びる土と小石の小道（しんにょうの払い） -->
  <path d="M 16 168 C 54 162 106 162 158 168 C 172 170 184 174 186 180 C 186 185 174 187 156 187 C 106 187 56 185 20 180 C 12 178 12 170 16 168 Z" fill="#9e6d43" stroke="#3a332c" stroke-width="4.6"/>
  <path d="M 28 174 C 74 170 128 172 174 177" fill="none" stroke="#d4ab82" stroke-width="3.2"/>
  <ellipse cx="144" cy="177" rx="9" ry="3.8" fill="#8e9aa3" stroke="#3a332c" stroke-width="2.4"/>
  <ellipse cx="168" cy="179" rx="6.5" ry="3.2" fill="#cbd4db" stroke="#3a332c" stroke-width="2.2"/>

  <!-- 止（前に進む古代の素足）: 独立した足首〜かかと〜土踏まず〜甲〜はっきりした親指と指先 -->
  <path d="M 38 126 C 46 124 58 125 62 132 L 64 142 C 74 148 88 150 104 150 C 116 150 126 154 128 161 C 130 168 122 173 108 173 C 90 174 70 173 52 173 C 36 173 24 169 24 158 C 24 148 30 138 38 126 Z" fill="#f4dec2" stroke="#3a332c" stroke-width="4.8"/>
  <!-- 素足の立体感（甲・くるぶし・土踏まず） -->
  <path d="M 44 132 C 38 142 32 152 30 160" fill="none" stroke="#fff6e8" stroke-width="3.4"/>
  <path d="M 58 136 C 62 146 74 152 92 154" fill="none" stroke="#d6b692" stroke-width="2.8"/>
  <path d="M 46 167 C 62 162 78 164 96 167" fill="none" stroke="#d6b692" stroke-width="3.2"/>
  <circle cx="46" cy="152" r="4.2" fill="#e8c9a0" stroke="#3a332c" stroke-width="2.2"/>
  <!-- はっきりした親指と指先の区切り -->
  <path d="M 106 154 C 116 154 124 158 124 164 C 124 169 116 172 108 172" fill="none" stroke="#3a332c" stroke-width="3.2"/>
  <path d="M 110 156 L 116 170 M 99 158 L 103 171 M 89 160 L 92 171" fill="none" stroke="#3a332c" stroke-width="2.8"/>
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

  <!-- 落ち着いた横顔の表情（図鑑トーン） -->
  <circle cx="90" cy="38.5" r="2.1" fill="#3a332c"/>
  <path d="M 86.5 50.5 L 92.5 50.5" fill="none" stroke="#3a332c" stroke-width="2.4"/>

  <!-- 首 -->
  <path d="M 94 56 L 93 66 L 105 68 L 106 54 Z" fill="#f4dec2" stroke="#3a332c" stroke-width="4"/>

  <!-- 胴（古代の藍の貫頭衣・少し前傾） -->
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

  <!-- 古代の衣の裾と素足 -->
  <path d="M 86 132 L 120 132 L 128 164 C 114 168 96 168 82 164 Z" fill="#4d7ea8" stroke="#3a332c" stroke-width="4.8"/>
  <path d="M 92 140 C 90 148 89 156 89 162 M 114 140 C 117 148 119 156 120 162" fill="none" stroke="#9fc3e0" stroke-width="3"/>
  <path d="M 104 136 L 106 164" fill="none" stroke="#2d5478" stroke-width="2.8"/>
  <path d="M 88 164 L 88 176 L 98 176 L 100 164 Z" fill="#f4dec2" stroke="#3a332c" stroke-width="4"/>
  <path d="M 110 164 L 116 176 L 126 174 L 120 164 Z" fill="#f4dec2" stroke="#3a332c" stroke-width="4"/>
  <ellipse cx="90" cy="180" rx="9" ry="4.8" fill="#f4dec2" stroke="#3a332c" stroke-width="4"/>
  <ellipse cx="123" cy="178" rx="9.2" ry="4.8" fill="#f4dec2" stroke="#3a332c" stroke-width="4"/>
</g>`;

/* 頁（おおがい・大きな頭）: 甲骨文「頁」の骨格（頭頂の三つ房の髪＋大きな頭＋ひざまずく体）に一致
 * 落ち着いた図鑑トーンで、大きな頭を強調してひざまずく古代の人物像。 */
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

  <!-- 落ち着いた横顔の表情（図鑑トーン） -->
  <path d="M 86 52 L 96 52" fill="none" stroke="#3a332c" stroke-width="2.4"/>
  <circle cx="91" cy="58" r="2.4" fill="#3a332c"/>
  <path d="M 86 74 L 94 74" fill="none" stroke="#3a332c" stroke-width="2.6"/>

  <!-- 首 -->
  <path d="M 96 86 L 95 96 L 110 98 L 112 84 Z" fill="#f4dec2" stroke="#3a332c" stroke-width="4.2"/>

  <!-- 古代の衣の胴（藍） -->
  <path d="M 90 94 C 80 100 72 112 72 124 C 72 134 76 142 82 146 L 122 146 C 128 134 128 114 122 102 C 118 94 108 90 100 92 Z" fill="#4d7ea8" stroke="#3a332c" stroke-width="5"/>
  <path d="M 82 106 C 77 116 77 130 82 140" fill="none" stroke="#9fc3e0" stroke-width="3.6"/>
  <path d="M 118 106 C 121 118 121 132 118 142" fill="none" stroke="#2d5478" stroke-width="3"/>

  <!-- 衿（生成り） -->
  <path d="M 94 92 L 106 96 L 98 120 L 88 114 C 89 106 91 98 94 92 Z" fill="#fdfaf3" stroke="#3a332c" stroke-width="3.6"/>
  <path d="M 100 100 L 92 116" fill="none" stroke="#d4ab82" stroke-width="2.6"/>

  <!-- 前で組む腕と手 -->
  <path d="M 84 106 C 88 118 98 128 112 132 C 118 133 120 127 115 124 C 104 120 96 112 92 102 Z" fill="#4d7ea8" stroke="#3a332c" stroke-width="4.6"/>
  <circle cx="113" cy="128" r="5.5" fill="#f4dec2" stroke="#3a332c" stroke-width="4"/>
  <path d="M 108 128 C 110 127 112 127 114 128" fill="none" stroke="#3a332c" stroke-width="2.2"/>

  <!-- 帯（朱＋金） -->
  <path d="M 75 132 C 90 138 108 138 124 132 L 126 145 C 110 151 90 151 74 145 Z" fill="#b56b54" stroke="#3a332c" stroke-width="4.8"/>
  <path d="M 76 138 C 92 144 110 144 125 138" fill="none" stroke="#e8b84b" stroke-width="3.4"/>
  <circle cx="100" cy="141" r="4.6" fill="#e8b84b" stroke="#3a332c" stroke-width="2.8"/>

  <!-- ひざまずく衣の裾と脚 -->
  <path d="M 76 148 C 68 154 66 164 72 172 C 80 180 94 182 106 180 L 122 176 C 130 180 132 186 126 188 C 112 190 94 190 82 184 C 70 178 62 166 64 156 C 66 150 70 146 76 148 Z" fill="#4d7ea8" stroke="#3a332c" stroke-width="5"/>
  <path d="M 78 156 C 86 164 100 168 116 170" fill="none" stroke="#2d5478" stroke-width="3.2"/>
  <path d="M 84 164 C 92 170 104 173 116 175" fill="none" stroke="#9fc3e0" stroke-width="3"/>

  <!-- 後ろ下の素足 -->
  <ellipse cx="128" cy="182" rx="7.5" ry="4.5" fill="#f4dec2" stroke="#3a332c" stroke-width="3.8"/>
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

  <!-- 火の粉の粒 -->
  <circle cx="66" cy="84" r="3.2" fill="#e8b84b" stroke="#3a332c" stroke-width="2"/>
  <circle cx="126" cy="56" r="3.2" fill="#fae39e" stroke="#3a332c" stroke-width="2"/>
  <circle cx="142" cy="70" r="2.8" fill="#e8b84b" stroke="#3a332c" stroke-width="1.8"/>
  <circle cx="72" cy="64" r="2.6" fill="#fae39e" stroke="#3a332c" stroke-width="1.8"/>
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

/* 欠（あくび・息を吐く人）: 甲骨文「欠」の骨格（上を向いて大きく口を開けるひざまずく人）に一致
 * 顔を上げて大きく口を開け、息や声を出す古代の人物像（図鑑トーン）。 */
window.APP17_V2_RADICALS['欠'] = `
<g stroke-linecap="round" stroke-linejoin="round">
  <!-- 後ろ髪と髷 -->
  <circle cx="120" cy="22" r="8.5" fill="#3a332c" stroke="#3a332c" stroke-width="4"/>

  <!-- 横顔（上を向いて口を大きく開ける） -->
  <path d="M 72 26 C 76 14 94 8 106 14 C 118 20 124 34 120 48 C 116 60 104 68 92 66 C 84 64 78 60 76 54 C 74 48 70 44 66 40 C 62 36 64 30 72 26 Z" fill="#f4dec2" stroke="#3a332c" stroke-width="5"/>

  <!-- 黒髪（頭頂〜後ろ） -->
  <path d="M 76 24 C 82 10 102 4 114 14 C 124 22 128 38 124 52 C 120 46 116 40 110 34 C 102 26 90 22 80 26 Z" fill="#3a332c" stroke="#3a332c" stroke-width="4"/>

  <!-- 大きく開いた口 -->
  <ellipse cx="80" cy="50" rx="11.5" ry="13.5" transform="rotate(-24 80 50)" fill="#8a3b2a" stroke="#3a332c" stroke-width="4.4"/>
  <ellipse cx="79" cy="57" rx="6.6" ry="5.6" transform="rotate(-24 79 57)" fill="#c97168"/>
  <path d="M 72 39 C 76 36 80 36 84 38" fill="none" stroke="#fdfaf3" stroke-width="2.6"/>

  <!-- 吐く息の筋 -->
  <path d="M 58 36 C 51 32 46 26 45 19" fill="none" stroke="#5fa8cc" stroke-width="3.4"/>
  <path d="M 55 49 C 47 45 41 38 39 30" fill="none" stroke="#5fa8cc" stroke-width="3.4"/>
  <path d="M 58 61 C 51 58 46 53 43 46" fill="none" stroke="#5fa8cc" stroke-width="3.4"/>

  <!-- 落ち着いた目と眉（図鑑トーン） -->
  <path d="M 91 22 L 102 23" fill="none" stroke="#3a332c" stroke-width="2.4"/>
  <circle cx="96" cy="29" r="2.3" fill="#3a332c"/>

  <!-- 首 -->
  <path d="M 98 64 L 112 62 L 114 74 L 100 78 Z" fill="#f4dec2" stroke="#3a332c" stroke-width="4.5"/>

  <!-- 胴（藍の古代衣・後ろへ少し反る） -->
  <path d="M 98 72 C 110 70 122 78 124 94 C 126 112 124 128 120 142 L 96 144 C 92 128 92 108 94 94 C 95 86 96 78 98 72 Z" fill="#4d7ea8" stroke="#3a332c" stroke-width="5"/>
  <path d="M 116 82 C 120 100 120 116 118 132" fill="none" stroke="#9fc3e0" stroke-width="3.4"/>
  <path d="M 97 88 C 95 104 95 118 97 132" fill="none" stroke="#2d5478" stroke-width="3"/>

  <!-- 衿（生成り） -->
  <path d="M 100 72 L 110 78 L 102 98 L 92 92 C 94 84 97 76 100 72 Z" fill="#fdfaf3" stroke="#3a332c" stroke-width="3.6"/>
  <path d="M 105 80 L 97 94" fill="none" stroke="#d4ab82" stroke-width="2.6"/>

  <!-- 前で組む腕と手 -->
  <path d="M 97 82 C 89 92 85 104 87 118 C 89 124 97 124 99 116 C 98 104 101 92 105 84 Z" fill="#4d7ea8" stroke="#3a332c" stroke-width="4.6"/>
  <circle cx="95" cy="121" r="5.6" fill="#f4dec2" stroke="#3a332c" stroke-width="4"/>
  <path d="M 91 120 C 93 119 95 119 97 120" fill="none" stroke="#3a332c" stroke-width="2.2"/>

  <!-- 帯（金） -->
  <path d="M 93 132 C 102 136 114 136 123 132 L 124 141 C 114 145 102 145 93 141 Z" fill="#e8b84b" stroke="#3a332c" stroke-width="4.4"/>
  <circle cx="108" cy="138" r="4.2" fill="#fae39e" stroke="#3a332c" stroke-width="2.6"/>

  <!-- ひざまずく衣の裾と折り畳んだ脚 -->
  <path d="M 94 142 C 86 148 74 154 70 162 C 66 170 72 176 84 178 C 96 182 110 186 120 186 C 128 186 132 180 128 174 C 120 166 114 160 112 152 C 110 146 112 140 118 136 Z" fill="#4d7ea8" stroke="#3a332c" stroke-width="5"/>
  <path d="M 72 164 C 82 170 96 175 110 177" fill="none" stroke="#2d5478" stroke-width="3.2"/>
  <path d="M 80 150 C 88 156 100 162 112 166" fill="none" stroke="#9fc3e0" stroke-width="3"/>

  <!-- 後ろ下の素足 -->
  <ellipse cx="124" cy="182" rx="7" ry="4.2" fill="#f4dec2" stroke="#3a332c" stroke-width="3.8"/>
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

/* 彡（さんづくり・美しい文様・毛すじ）: 小篆「彡」の骨格（右上から左下へ弓なりに流れる三本の曲線）に一致
 * しなやかに弧を描いてたなびく三筋の美しい文様・毛すじ（装飾線）。 */
window.APP17_V2_RADICALS['彡'] = `
<g stroke-linecap="round" stroke-linejoin="round">
  <!-- 1本目（上）: 弓なりにふっくら弧を描き左下へすっと抜ける朱の文様・毛すじ -->
  <path d="M 152 16 C 122 20 88 36 62 62 C 50 74 42 86 36 98 C 52 88 70 76 92 64 C 116 50 138 38 156 26 C 160 22 158 16 152 16 Z" fill="#e36846" stroke="#3a332c" stroke-width="4.4"/>
  <path d="M 144 22 C 118 28 90 42 66 66 C 56 76 48 84 44 90" fill="none" stroke="#f8b195" stroke-width="3"/>
  <path d="M 134 34 C 112 46 90 58 68 72" fill="none" stroke="#b34224" stroke-width="2.2"/>

  <!-- 2本目（中）: 優雅なS字〜弓なりでたなびく金の文様・毛すじ -->
  <path d="M 162 56 C 130 62 94 80 66 108 C 52 122 42 136 34 150 C 52 140 72 126 96 112 C 122 96 146 80 166 66 C 170 62 168 56 162 56 Z" fill="#e8b84b" stroke="#3a332c" stroke-width="4.4"/>
  <path d="M 154 64 C 126 70 96 86 70 112 C 58 124 50 134 44 142" fill="none" stroke="#fae39e" stroke-width="3"/>
  <path d="M 142 76 C 118 90 94 104 70 120" fill="none" stroke="#b58524" stroke-width="2.2"/>

  <!-- 3本目（下）: 長くしなやかに弧を描いて抜ける朱茶の文様・毛すじ -->
  <path d="M 166 102 C 136 110 100 128 72 154 C 58 166 48 176 38 186 C 58 180 82 168 106 154 C 132 138 154 122 170 110 C 174 106 172 100 166 102 Z" fill="#b56b54" stroke="#3a332c" stroke-width="4.4"/>
  <path d="M 158 108 C 132 118 102 134 76 158 C 66 167 58 174 50 179" fill="none" stroke="#f4dec2" stroke-width="3"/>
  <path d="M 146 122 C 122 136 100 150 76 164" fill="none" stroke="#6b4527" stroke-width="2.2"/>

  <!-- 文様に寄り添う繊細な流れすじ -->
  <path d="M 122 36 C 98 48 76 62 56 80 M 130 80 C 106 94 82 110 60 130 M 136 126 C 112 140 88 154 66 172" fill="none" stroke="#fdfaf3" stroke-width="2" opacity="0.8"/>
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
  <!-- 器の正面の古代幾何文様 -->
  <path d="M 74 132 L 126 132 M 76 154 L 124 154" fill="none" stroke="#9e6d43" stroke-width="3"/>
  <path d="M 80 143 L 88 136 L 96 143 L 104 136 L 112 143 L 120 136" fill="none" stroke="#b58524" stroke-width="2.8"/>
  <!-- 器の底の金の台 -->
  <path d="M 84 172 C 90 178 110 178 116 172 L 114 184 C 106 186 94 186 86 184 Z" fill="#e8b84b" stroke="#3a332c" stroke-width="3.8"/>
</g>`;

/* 舌（カツ・話・活の音符）: 小篆「舌」（干/𠯑＋口）の骨格に一致
 * 上の木・青銅のさすまた・杵状の軸と横木＋下の落ち着いた素焼きの器（口）。話・活の両方で自然に収まる。 */
window.APP17_V2_RADICALS['舌'] = `
<g stroke-linecap="round" stroke-linejoin="round">
  <!-- 上部のさすまた・杵状の頭（小篆「舌」頂部の緩やかな二股〜弧のシルエット） -->
  <path d="M 54 24 C 52 18 60 14 66 20 C 76 30 88 36 100 36 C 112 36 124 30 134 20 C 140 14 148 18 146 24 C 138 40 122 50 108 52 L 92 52 C 78 50 62 40 54 24 Z" fill="#9e6d43" stroke="#3a332c" stroke-width="4.8"/>
  <path d="M 64 26 C 76 36 88 42 100 42 C 112 42 124 36 136 26" fill="none" stroke="#d4ab82" stroke-width="3"/>

  <!-- 中央の縦の軸（木の棒） -->
  <path d="M 91 46 L 109 46 L 109 114 L 91 114 Z" fill="#9e6d43" stroke="#3a332c" stroke-width="4.8"/>
  <path d="M 96 52 L 96 108" fill="none" stroke="#d4ab82" stroke-width="3.2"/>
  <path d="M 104 52 L 104 108" fill="none" stroke="#6b4527" stroke-width="2.4"/>

  <!-- 中段の横木（小篆「舌」の水平横画に一致する木と青銅の留め） -->
  <rect x="44" y="68" width="112" height="16" rx="6" fill="#d4ab82" stroke="#3a332c" stroke-width="4.6"/>
  <path d="M 54 74 L 146 74" fill="none" stroke="#f4dec2" stroke-width="2.8"/>
  <rect x="86" y="64" width="28" height="24" rx="5" fill="#e8b84b" stroke="#3a332c" stroke-width="4"/>
  <path d="M 92 71 L 108 71" fill="none" stroke="#fae39e" stroke-width="2.4"/>

  <!-- 下部の素焼き・木製の器（口） -->
  <path d="M 50 112 L 150 112 L 142 166 C 138 178 122 184 100 184 C 78 184 62 178 58 166 Z" fill="#d4ab82" stroke="#3a332c" stroke-width="5"/>
  <path d="M 60 124 L 66 164 C 68 172 76 176 86 178" fill="none" stroke="#f4dec2" stroke-width="3.8"/>
  <path d="M 140 124 L 134 164 C 132 172 124 176 114 178" fill="none" stroke="#9e6d43" stroke-width="3.4"/>
  <!-- 器の青銅帯と幾何文様 -->
  <path d="M 55 144 C 78 150 122 150 145 144 L 143 160 C 120 166 80 166 57 160 Z" fill="#e8b84b" stroke="#3a332c" stroke-width="3.8"/>
  <path d="M 66 153 L 78 148 L 90 156 L 102 148 L 114 156 L 126 148 L 136 153" fill="none" stroke="#6b4527" stroke-width="2.6"/>
  <!-- 器の上縁開口部 -->
  <ellipse cx="100" cy="112" rx="50" ry="13" fill="#9e6d43" stroke="#3a332c" stroke-width="4.6"/>
  <ellipse cx="100" cy="112" rx="39" ry="8" fill="#5d422c" stroke="#3a332c" stroke-width="3.2"/>
</g>`;

/* 也（ヤ・匜：古代の水差し）: 金文・小篆「也（匜）」の骨格に一致
 * 左上へ長く突き出す樋状の注ぎ口（スパウト）＋丸い青銅／陶製の胴体＋右の取っ手＋下へ湾曲する脚・台。池・地で使用。 */
window.APP17_V2_RADICALS['也'] = `
<g stroke-linecap="round" stroke-linejoin="round">
  <!-- 右側の丸く巻いた取っ手（ハンドル） -->
  <path d="M 136 64 C 160 56 178 72 174 96 C 170 118 152 126 132 120 L 134 106 C 148 110 160 102 162 90 C 163 78 154 70 138 76 Z" fill="#e8b84b" stroke="#3a332c" stroke-width="4.6"/>
  <path d="M 146 66 C 160 66 168 76 168 88" fill="none" stroke="#fae39e" stroke-width="2.8"/>

  <!-- 下へ伸びて右へ湾曲する脚・台（小篆「也」の右下払いに一致） -->
  <path d="M 90 130 L 112 130 C 112 148 122 160 140 166 C 152 170 162 172 168 176 C 170 182 162 186 148 184 C 122 180 102 168 94 150 C 90 142 90 136 90 130 Z" fill="#9e6d43" stroke="#3a332c" stroke-width="4.8"/>
  <path d="M 98 136 C 100 152 114 166 138 174" fill="none" stroke="#d4ab82" stroke-width="3"/>
  <!-- 左前脚 -->
  <path d="M 66 126 L 82 130 L 72 160 C 68 166 58 164 60 156 Z" fill="#9e6d43" stroke="#3a332c" stroke-width="4.4"/>

  <!-- 左へ大きく突き出す匜特有の長い樋状注ぎ口（スパウト） -->
  <path d="M 66 66 C 48 54 32 42 20 26 C 28 18 44 20 60 32 C 74 42 84 48 94 54 L 78 78 C 74 74 70 70 66 66 Z" fill="#d4ab82" stroke="#3a332c" stroke-width="4.8"/>
  <!-- 注ぎ口の内側の溝（水が注がれる樋） -->
  <path d="M 26 26 C 42 30 60 40 78 54" fill="none" stroke="#5fa8cc" stroke-width="5.6"/>
  <path d="M 32 34 C 46 42 58 50 72 60" fill="none" stroke="#f4dec2" stroke-width="2.6"/>

  <!-- 器の丸い胴体（素焼き・青銅の深い鉢） -->
  <path d="M 52 62 C 52 54 74 48 102 48 C 128 48 150 54 150 62 L 146 98 C 144 122 126 138 102 138 C 76 138 58 122 56 98 Z" fill="#d4ab82" stroke="#3a332c" stroke-width="5"/>
  <path d="M 62 78 C 62 98 68 116 82 126" fill="none" stroke="#f4dec2" stroke-width="4"/>
  <path d="M 138 78 C 138 98 132 116 118 126" fill="none" stroke="#9e6d43" stroke-width="3.6"/>
  <!-- 青銅の帯と古代文様 -->
  <path d="M 56 90 C 80 98 124 98 146 90 L 144 110 C 122 118 80 118 58 110 Z" fill="#e8b84b" stroke="#3a332c" stroke-width="4"/>
  <path d="M 66 101 L 76 95 L 86 105 L 96 95 L 108 105 L 118 95 L 128 105 L 138 99" fill="none" stroke="#6b4527" stroke-width="2.6"/>

  <!-- 器の上縁の開口部と水面 -->
  <ellipse cx="102" cy="60" rx="46" ry="14" fill="#9e6d43" stroke="#3a332c" stroke-width="4.6"/>
  <ellipse cx="102" cy="60" rx="36" ry="9" fill="#5fa8cc" stroke="#3a332c" stroke-width="3.2"/>
  <path d="M 80 58 C 92 54 112 54 124 58" fill="none" stroke="#bce2f2" stroke-width="2.6"/>
  <!-- 注ぎ口からしたたる水滴 -->
  <path d="M 22 44 C 27 52 27 59 22 62 C 17 59 17 52 22 44 Z" fill="#5fa8cc" stroke="#3a332c" stroke-width="3"/>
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
 * 上から右へ弧を描く木のくわの柄と金の留め具、その懐で声を響かせる口。 */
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

  <!-- 懐の口（声を響かせる口） -->
  <g transform="rotate(-8 90 128)">
    <rect x="62" y="92" width="56" height="74" rx="20" fill="#e88c8c" stroke="#3a332c" stroke-width="4.8"/>
    <rect x="73" y="104" width="34" height="52" rx="13" fill="#8a3b2a" stroke="#3a332c" stroke-width="3.6"/>
    <!-- 上の歯と舌 -->
    <path d="M 78 104 L 102 104 L 100 114 C 94 116 86 116 80 114 Z" fill="#fdfaf3" stroke="#3a332c" stroke-width="2.8"/>
    <ellipse cx="90" cy="142" rx="13" ry="10" fill="#f8b195" stroke="#3a332c" stroke-width="3"/>
    <!-- 唇のハイライト -->
    <path d="M 68 106 C 66 120 68 136 74 148" fill="none" stroke="#fad0d0" stroke-width="3.2"/>
  </g>

  <!-- 声の波（控えめな弧線） -->
  <path d="M 122 104 C 130 112 130 126 122 134" fill="none" stroke="#5fa8cc" stroke-width="3.6"/>
  <path d="M 131 96 C 142 108 142 130 131 142" fill="none" stroke="#5fa8cc" stroke-width="3.2"/>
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

/* 扌（てへん）: 古文字「手」の骨格（左下の腕から右上へ開く指）に一致
 * 上向きに開いた手のひら。打・持・折・抜などの左パーツ。 */
window.APP17_V2_RADICALS['扌'] = `
<g stroke-linecap="round" stroke-linejoin="round">
  <!-- 藍のそで口と白い内袖 -->
  <path d="M 62 166 C 64 152 76 143 92 143 L 104 143 C 120 143 132 152 134 166 L 138 183 C 139 187 136 189 132 189 L 66 189 C 62 189 59 187 60 183 Z" fill="#4d7ea8" stroke="#3a332c" stroke-width="5"/>
  <path d="M 68 169 C 72 157 82 150 94 150 L 102 150 C 114 150 124 157 128 169" fill="none" stroke="#9fc3e0" stroke-width="3.4"/>
  <path d="M 78 186 C 84 178 90 174 100 172" fill="none" stroke="#2d5478" stroke-width="2.6"/>
  <path d="M 84 144 C 92 138 104 138 112 144 L 106 158 C 100 154 94 154 90 158 Z" fill="#fdfaf3" stroke="#3a332c" stroke-width="4"/>

  <!-- 手のひらと指（上向き・やや右上へ傾く） -->
  <g transform="rotate(-9 100 140)">
    <!-- 指（親指以外の4本） -->
    <rect x="78" y="26" width="16" height="82" rx="8" fill="#f4dec2" stroke="#3a332c" stroke-width="4.6"/>
    <rect x="95" y="16" width="17" height="92" rx="8.5" fill="#f4dec2" stroke="#3a332c" stroke-width="4.6"/>
    <rect x="113" y="22" width="16" height="86" rx="8" fill="#f4dec2" stroke="#3a332c" stroke-width="4.6"/>
    <rect x="130" y="44" width="14" height="64" rx="7" fill="#f4dec2" stroke="#3a332c" stroke-width="4.6"/>
    <!-- 指のつめ -->
    <ellipse cx="86" cy="35" rx="4.6" ry="6" fill="#e8c9a0" stroke="#3a332c" stroke-width="2.2"/>
    <ellipse cx="103.5" cy="25" rx="4.8" ry="6.4" fill="#e8c9a0" stroke="#3a332c" stroke-width="2.2"/>
    <ellipse cx="121" cy="31" rx="4.6" ry="6" fill="#e8c9a0" stroke="#3a332c" stroke-width="2.2"/>
    <ellipse cx="137" cy="53" rx="4" ry="5.2" fill="#e8c9a0" stroke="#3a332c" stroke-width="2.2"/>
    <!-- 親指（左へ張り出す） -->
    <path d="M 82 126 C 70 124 58 114 52 100 C 48 90 54 80 64 80 C 74 80 84 90 88 104 C 90 112 88 122 82 126 Z" fill="#f4dec2" stroke="#3a332c" stroke-width="4.8"/>
    <path d="M 60 90 C 66 86 74 88 78 94" fill="none" stroke="#e8c9a0" stroke-width="2.8"/>
    <!-- 手のひら -->
    <path d="M 82 158 C 78 140 76 122 80 110 C 84 100 92 94 100 94 C 108 94 116 100 120 110 C 124 122 122 140 118 158 Z" fill="#f4dec2" stroke="#3a332c" stroke-width="5"/>
    <path d="M 88 108 C 94 102 106 102 112 108" fill="none" stroke="#e8c9a0" stroke-width="3.2"/>
    <path d="M 92 118 C 96 124 98 132 98 140 M 108 116 C 106 124 104 132 104 140" fill="none" stroke="#d6b692" stroke-width="2.6"/>
    <path d="M 86 150 C 92 154 108 154 114 150" fill="none" stroke="#d6b692" stroke-width="2.8"/>
  </g>
</g>`;

/* 阝（こざとへん・おおざと）: 古文字「阜」の骨格（上の台地から段々に降りる土の丘）に一致
 * 石段のある段々の土の丘。防・院・陽・部・都などのパーツ。 */
window.APP17_V2_RADICALS['阝'] = `
<g stroke-linecap="round" stroke-linejoin="round">
  <!-- 最上段の台地 -->
  <path d="M 98 54 L 98 32 C 98 23 103 18 110 18 L 122 18 C 129 18 134 23 134 32 L 134 54 Z" fill="#d4ab82" stroke="#3a332c" stroke-width="5"/>
  <path d="M 103 27 C 109 22 118 22 129 26" fill="none" stroke="#e8c9a0" stroke-width="3"/>
  <!-- 四段目の土 -->
  <path d="M 82 86 L 82 66 C 82 56 88 51 96 51 L 128 51 C 138 51 144 56 144 66 L 144 86 Z" fill="#d4ab82" stroke="#3a332c" stroke-width="5"/>
  <path d="M 88 60 C 100 55 124 55 137 60" fill="none" stroke="#e8c9a0" stroke-width="3"/>
  <!-- 三段目の土 -->
  <path d="M 68 120 L 68 100 C 68 90 74 85 82 85 L 140 85 C 148 85 154 90 154 100 L 154 120 Z" fill="#d4ab82" stroke="#3a332c" stroke-width="5"/>
  <path d="M 75 94 C 92 89 130 89 146 94" fill="none" stroke="#e8c9a0" stroke-width="3"/>
  <!-- 二段目の土 -->
  <path d="M 54 154 L 54 134 C 54 124 60 119 68 119 L 148 119 C 156 119 162 124 162 134 L 162 154 Z" fill="#d4ab82" stroke="#3a332c" stroke-width="5"/>
  <path d="M 61 128 C 82 123 122 123 154 128" fill="none" stroke="#e8c9a0" stroke-width="3"/>
  <!-- 最下段の広い土の丘 -->
  <path d="M 40 174 C 40 162 46 154 56 152 L 144 152 C 154 154 160 162 160 174 L 160 178 C 160 185 154 188 148 188 L 52 188 C 46 188 40 185 40 178 Z" fill="#9e6d43" stroke="#3a332c" stroke-width="5"/>
  <path d="M 54 180 C 80 175 120 175 146 180" fill="none" stroke="#d4ab82" stroke-width="3.4"/>

  <!-- 各段の石垣（上のふちに沿った帯） -->
  <rect x="88" y="50" width="40" height="12" rx="5" fill="#8e9aa3" stroke="#3a332c" stroke-width="4.2"/>
  <path d="M 94 54 L 122 54" fill="none" stroke="#cbd4db" stroke-width="2.6"/>
  <rect x="74" y="84" width="64" height="12" rx="5" fill="#8e9aa3" stroke="#3a332c" stroke-width="4.2"/>
  <path d="M 80 88 L 132 88" fill="none" stroke="#cbd4db" stroke-width="2.6"/>
  <path d="M 100 84 L 100 96 M 120 84 L 120 96" fill="none" stroke="#5d6870" stroke-width="2.2"/>
  <rect x="60" y="118" width="86" height="12" rx="5" fill="#8e9aa3" stroke="#3a332c" stroke-width="4.2"/>
  <path d="M 66 122 L 140 122" fill="none" stroke="#cbd4db" stroke-width="2.6"/>
  <path d="M 90 118 L 90 130 M 116 118 L 116 130" fill="none" stroke="#5d6870" stroke-width="2.2"/>
  <rect x="46" y="152" width="108" height="12" rx="5" fill="#8e9aa3" stroke="#3a332c" stroke-width="4.2"/>
  <path d="M 52 156 L 148 156" fill="none" stroke="#cbd4db" stroke-width="2.6"/>
  <path d="M 80 152 L 80 164 M 108 152 L 108 164 M 132 152 L 132 164" fill="none" stroke="#5d6870" stroke-width="2.2"/>

  <!-- 折り返す石段（上から下へジグザグ） -->
  <rect x="112" y="27" width="20" height="9" rx="3.5" fill="#cbd4db" stroke="#3a332c" stroke-width="3.4"/>
  <rect x="90" y="64" width="26" height="11" rx="4" fill="#cbd4db" stroke="#3a332c" stroke-width="3.6"/>
  <path d="M 96 71 L 110 71" fill="none" stroke="#5d6870" stroke-width="2.2"/>
  <rect x="108" y="99" width="28" height="11" rx="4" fill="#cbd4db" stroke="#3a332c" stroke-width="3.6"/>
  <path d="M 114 106 L 130 106" fill="none" stroke="#5d6870" stroke-width="2.2"/>
  <rect x="84" y="133" width="30" height="12" rx="4" fill="#cbd4db" stroke="#3a332c" stroke-width="3.6"/>
  <path d="M 90 140 L 108 140" fill="none" stroke="#5d6870" stroke-width="2.2"/>
  <rect x="104" y="166" width="30" height="11" rx="4" fill="#cbd4db" stroke="#3a332c" stroke-width="3.6"/>
  <path d="M 110 173 L 128 173" fill="none" stroke="#5d6870" stroke-width="2.2"/>

  <!-- 土の土くれと小石 -->
  <path d="M 128 74 C 134 72 140 74 142 78 M 62 108 C 68 106 74 108 76 112 M 136 142 C 142 140 148 144 150 148" fill="none" stroke="#9e6d43" stroke-width="2.6"/>
  <circle cx="76" cy="74" r="4" fill="#8e9aa3" stroke="#3a332c" stroke-width="2.6"/>
  <circle cx="60" cy="144" r="4.4" fill="#8e9aa3" stroke="#3a332c" stroke-width="2.6"/>
  <!-- 若草 -->
  <path d="M 118 20 C 122 14 128 14 130 20 C 126 24 120 24 118 20 Z" fill="#68a365" stroke="#3a332c" stroke-width="2.4"/>
  <path d="M 132 58 C 134 52 140 52 142 58 C 140 62 134 62 132 58 Z" fill="#b5dcb0" stroke="#3a332c" stroke-width="2.4"/>
</g>`;

/* 彳（ぎょうにんべん）: 古文字「彳」の骨格（十字路の左半分・上下に分かれる道）に一致
 * 石畳の十字路と足あと。行・役・往・待・徒などの左パーツ。 */
window.APP17_V2_RADICALS['彳'] = `
<g stroke-linecap="round" stroke-linejoin="round">
  <!-- 右上へ伸びる小道 -->
  <path d="M 98 94 C 78 72 58 50 36 30" fill="none" stroke="#3a332c" stroke-width="32"/>
  <path d="M 98 94 C 78 72 58 50 36 30" fill="none" stroke="#d4ab82" stroke-width="23"/>
  <path d="M 92 88 C 74 68 56 48 38 30" fill="none" stroke="#e8c9a0" stroke-width="4.2"/>
  <path d="M 102 100 C 82 78 62 56 42 38" fill="none" stroke="#9e6d43" stroke-width="3"/>
  <!-- 左上へ伸びる小道 -->
  <path d="M 102 94 C 122 72 142 50 164 30" fill="none" stroke="#3a332c" stroke-width="32"/>
  <path d="M 102 94 C 122 72 142 50 164 30" fill="none" stroke="#d4ab82" stroke-width="23"/>
  <path d="M 108 88 C 126 68 144 48 162 32" fill="none" stroke="#e8c9a0" stroke-width="4.2"/>
  <path d="M 98 100 C 118 78 138 56 158 38" fill="none" stroke="#9e6d43" stroke-width="3"/>
  <!-- 左下へ伸びる小道 -->
  <path d="M 98 106 C 80 130 60 152 40 174" fill="none" stroke="#3a332c" stroke-width="32"/>
  <path d="M 98 106 C 80 130 60 152 40 174" fill="none" stroke="#d4ab82" stroke-width="23"/>
  <path d="M 92 112 C 76 134 58 154 42 172" fill="none" stroke="#e8c9a0" stroke-width="4.2"/>
  <path d="M 102 112 C 84 136 66 158 48 178" fill="none" stroke="#9e6d43" stroke-width="3"/>
  <!-- 右下へ伸びる小道 -->
  <path d="M 102 106 C 120 130 140 152 160 174" fill="none" stroke="#3a332c" stroke-width="32"/>
  <path d="M 102 106 C 120 130 140 152 160 174" fill="none" stroke="#d4ab82" stroke-width="23"/>
  <path d="M 108 112 C 124 134 140 154 158 172" fill="none" stroke="#e8c9a0" stroke-width="4.2"/>
  <path d="M 98 112 C 114 136 132 158 152 178" fill="none" stroke="#9e6d43" stroke-width="3"/>

  <!-- 横切る石畳の道 -->
  <path d="M 34 100 L 166 100" fill="none" stroke="#3a332c" stroke-width="36"/>
  <path d="M 34 100 L 166 100" fill="none" stroke="#8e9aa3" stroke-width="27"/>
  <rect x="20" y="88" width="24" height="24" rx="5" fill="#cbd4db" stroke="#3a332c" stroke-width="3.2"/>
  <rect x="50" y="88" width="28" height="24" rx="5" fill="#cbd4db" stroke="#3a332c" stroke-width="3.2"/>
  <rect x="84" y="88" width="30" height="24" rx="5" fill="#cbd4db" stroke="#3a332c" stroke-width="3.2"/>
  <rect x="120" y="88" width="26" height="24" rx="5" fill="#cbd4db" stroke="#3a332c" stroke-width="3.2"/>
  <rect x="152" y="88" width="24" height="24" rx="5" fill="#cbd4db" stroke="#3a332c" stroke-width="3.2"/>
  <path d="M 24 94 L 40 94 M 54 94 L 74 94 M 88 94 L 110 94 M 124 94 L 142 94 M 156 94 L 172 94" fill="none" stroke="#fdfaf3" stroke-width="2.6"/>
  <path d="M 26 108 L 38 108 M 56 108 L 72 108 M 92 108 L 106 108 M 126 108 L 140 108 M 158 108 L 170 108" fill="none" stroke="#5d6870" stroke-width="2.4"/>

  <!-- 足あと（左下と右下の小道） -->
  <g transform="translate(82 130) rotate(-140)">
    <ellipse cx="0" cy="-10" rx="7" ry="11" fill="#9e6d43" stroke="#6b4527" stroke-width="2.8"/>
    <ellipse cx="0" cy="10" rx="5.5" ry="6.5" fill="#9e6d43" stroke="#6b4527" stroke-width="2.8"/>
  </g>
  <g transform="translate(60 152) rotate(-140)">
    <ellipse cx="0" cy="-10" rx="7" ry="11" fill="#9e6d43" stroke="#6b4527" stroke-width="2.8"/>
    <ellipse cx="0" cy="10" rx="5.5" ry="6.5" fill="#9e6d43" stroke="#6b4527" stroke-width="2.8"/>
  </g>
  <g transform="translate(118 130) rotate(131)">
    <ellipse cx="0" cy="-10" rx="7" ry="11" fill="#9e6d43" stroke="#6b4527" stroke-width="2.8"/>
    <ellipse cx="0" cy="10" rx="5.5" ry="6.5" fill="#9e6d43" stroke="#6b4527" stroke-width="2.8"/>
  </g>
  <g transform="translate(140 152) rotate(131)">
    <ellipse cx="0" cy="-10" rx="7" ry="11" fill="#9e6d43" stroke="#6b4527" stroke-width="2.8"/>
    <ellipse cx="0" cy="10" rx="5.5" ry="6.5" fill="#9e6d43" stroke="#6b4527" stroke-width="2.8"/>
  </g>

  <!-- 道ばたの小石 -->
  <circle cx="30" cy="72" r="5" fill="#8e9aa3" stroke="#3a332c" stroke-width="2.8"/>
  <circle cx="172" cy="80" r="4.4" fill="#8e9aa3" stroke="#3a332c" stroke-width="2.8"/>
  <circle cx="110" cy="62" r="4" fill="#cbd4db" stroke="#3a332c" stroke-width="2.6"/>
</g>`;

/* 疒（やまいだれ）: 古文字「疒」の骨格（左の柱と上の梁＋横たわる寝台）に一致
 * 木の寝台に枕と白い毛布、眠る人。病・痛・疲などのたれ。 */
window.APP17_V2_RADICALS['疒'] = `
<g stroke-linecap="round" stroke-linejoin="round">
  <!-- 上の木の梁（右へ少し上がる） -->
  <path d="M 30 46 C 30 34 38 28 50 28 L 166 21 C 176 20 183 28 178 38 C 174 45 166 48 158 48 L 46 54 C 38 55 30 52 30 46 Z" fill="#9e6d43" stroke="#3a332c" stroke-width="5"/>
  <path d="M 48 35 C 80 33 122 29 164 26" fill="none" stroke="#d4ab82" stroke-width="3.6"/>
  <path d="M 44 48 C 82 46 130 42 168 40" fill="none" stroke="#6b4527" stroke-width="3"/>
  <path d="M 78 31 L 76 49 M 110 29 L 109 46 M 142 26 L 142 43" fill="none" stroke="#6b4527" stroke-width="2.2"/>

  <!-- 梁の左端の立ち上がり（てん） -->
  <path d="M 44 30 C 42 21 48 14 58 14 C 68 14 72 21 70 30 Z" fill="#9e6d43" stroke="#3a332c" stroke-width="4.6"/>
  <path d="M 52 18 C 56 16 62 16 66 20" fill="none" stroke="#d4ab82" stroke-width="2.8"/>

  <!-- 左の太い柱 -->
  <path d="M 36 50 L 58 48 C 60 90 58 138 60 176 C 60 184 54 188 46 187 C 38 186 34 180 35 172 C 36 134 34 90 36 50 Z" fill="#9e6d43" stroke="#3a332c" stroke-width="5"/>
  <path d="M 42 60 C 42 96 40 136 42 172" fill="none" stroke="#d4ab82" stroke-width="3.6"/>
  <path d="M 52 62 C 53 98 51 136 53 172" fill="none" stroke="#6b4527" stroke-width="3"/>
  <path d="M 46 78 C 45 100 46 122 46 142 M 47 152 C 47 162 47 170 48 176" fill="none" stroke="#6b4527" stroke-width="2.2"/>

  <!-- 寝台の右脚 -->
  <path d="M 150 148 L 170 146 L 173 180 C 173 186 167 188 161 187 C 155 186 152 182 152 176 Z" fill="#9e6d43" stroke="#3a332c" stroke-width="4.8"/>
  <path d="M 158 154 C 160 164 160 172 160 180" fill="none" stroke="#d4ab82" stroke-width="2.8"/>
  <!-- 寝台の左脚（柱のかげから少しのぞく） -->
  <path d="M 68 152 L 86 152 L 88 178 C 88 184 82 186 77 185 C 72 184 69 180 69 174 Z" fill="#9e6d43" stroke="#3a332c" stroke-width="4.6"/>

  <!-- 寝台の木枠 -->
  <path d="M 60 128 L 170 122 C 176 122 180 126 179 132 L 177 146 C 177 151 173 153 168 153 L 60 158 C 58 158 56 154 56 150 L 56 134 C 56 130 58 128 60 128 Z" fill="#9e6d43" stroke="#3a332c" stroke-width="5"/>
  <path d="M 66 134 C 98 131 140 128 172 128" fill="none" stroke="#d4ab82" stroke-width="3.2"/>
  <path d="M 64 152 C 100 150 136 147 172 146" fill="none" stroke="#6b4527" stroke-width="2.8"/>

  <!-- 枕（左） -->
  <path d="M 64 100 C 64 92 70 88 78 88 L 102 88 C 110 88 114 94 112 102 L 108 116 C 106 122 100 124 94 124 L 74 126 C 68 126 64 120 64 114 Z" fill="#fdfaf3" stroke="#3a332c" stroke-width="4.8"/>
  <path d="M 74 96 C 84 94 96 94 106 96" fill="none" stroke="#cbd4db" stroke-width="3"/>
  <path d="M 72 118 C 82 116 94 112 102 106" fill="none" stroke="#cbd4db" stroke-width="3"/>
  <path d="M 68 104 C 72 98 78 94 84 92" fill="none" stroke="#fdfaf3" stroke-width="3"/>

  <!-- 横たわる人の頭 -->
  <path d="M 108 88 C 108 76 116 68 126 68 C 136 68 143 76 143 88 C 143 98 135 104 125 104 C 115 104 108 98 108 88 Z" fill="#f4dec2" stroke="#3a332c" stroke-width="4.8"/>
  <path d="M 106 84 C 108 68 120 60 132 62 C 142 64 148 74 146 86 C 138 78 128 74 118 76 C 112 77 108 80 106 84 Z" fill="#3a332c"/>
  <path d="M 116 88 Q 120 90 124 88" fill="none" stroke="#3a332c" stroke-width="2.8"/>
  <path d="M 128 95 L 134 94" fill="none" stroke="#3a332c" stroke-width="2.4"/>

  <!-- 白い毛布（体にかぶさる） -->
  <path d="M 138 86 C 152 92 164 100 172 110 C 178 118 176 130 168 134 L 102 138 C 94 138 92 132 98 126 C 110 114 124 98 138 86 Z" fill="#fdfaf3" stroke="#3a332c" stroke-width="4.8"/>
  <path d="M 104 132 C 120 126 140 124 160 127" fill="none" stroke="#cbd4db" stroke-width="3.4"/>
  <path d="M 148 102 C 158 108 166 116 170 126" fill="none" stroke="#cbd4db" stroke-width="3"/>
  <path d="M 124 104 C 134 98 146 94 156 94" fill="none" stroke="#cbd4db" stroke-width="2.8"/>
  <path d="M 112 120 C 122 112 134 102 146 96" fill="none" stroke="#fdfaf3" stroke-width="3"/>

  <!-- 熱のしずく（てん・二点） -->
  <path d="M 154 62 C 159 68 159 74 154 77 C 149 74 149 68 154 62 Z" fill="#bce2f2" stroke="#3a332c" stroke-width="3.4"/>
  <path d="M 170 48 C 174 53 174 58 170 60 C 166 58 166 53 170 48 Z" fill="#bce2f2" stroke="#3a332c" stroke-width="3"/>
</g>`;

/* 飠（しょくへん）: 古文字「食」の骨格（三角のふた＋ふくらんだ器＋脚）に一致
 * ふた付きの脚付き高杯にごちそう。飲・飯・館・飼などの左パーツ。 */
window.APP17_V2_RADICALS['飠'] = `
<g stroke-linecap="round" stroke-linejoin="round">
  <!-- ふたのつまみ -->
  <circle cx="100" cy="18" r="7" fill="#e8b84b" stroke="#3a332c" stroke-width="4.4"/>
  <circle cx="98" cy="16" r="2.4" fill="#fae39e"/>
  <!-- ふた（三角の屋根形） -->
  <path d="M 100 22 C 84 28 72 38 60 50 C 82 58 118 58 140 50 C 128 38 116 28 100 22 Z" fill="#e8b84b" stroke="#3a332c" stroke-width="5"/>
  <path d="M 86 38 C 92 32 99 28 106 27" fill="none" stroke="#fae39e" stroke-width="3.2"/>
  <path d="M 68 50 C 86 56 114 56 132 50" fill="none" stroke="#b58524" stroke-width="3"/>
  <path d="M 100 22 L 100 50" fill="none" stroke="#b58524" stroke-width="2.4"/>
  <!-- ふたのふち -->
  <path d="M 54 50 C 80 60 120 60 146 50 L 146 62 C 120 74 80 74 54 62 Z" fill="#fae39e" stroke="#3a332c" stroke-width="4.6"/>
  <path d="M 62 57 C 84 64 116 64 138 57" fill="none" stroke="#e8b84b" stroke-width="2.8"/>

  <!-- ふくらんだ器の胴 -->
  <path d="M 56 64 C 46 80 42 98 46 112 C 52 126 74 132 100 132 C 126 132 148 126 154 112 C 158 98 154 80 144 64 C 120 76 80 76 56 64 Z" fill="#e8b84b" stroke="#3a332c" stroke-width="5"/>
  <path d="M 58 84 C 54 96 54 108 60 118" fill="none" stroke="#fae39e" stroke-width="4"/>
  <path d="M 142 84 C 146 96 146 108 140 118" fill="none" stroke="#b58524" stroke-width="3.6"/>
  <path d="M 50 96 C 76 106 124 106 150 96" fill="none" stroke="#9e6d43" stroke-width="4"/>
  <path d="M 52 104 C 78 114 122 114 148 104" fill="none" stroke="#9e6d43" stroke-width="2.4" stroke-dasharray="5 6"/>
  <!-- 胴の金の紋 -->
  <circle cx="78" cy="84" r="5" fill="#fae39e" stroke="#3a332c" stroke-width="2.8"/>
  <circle cx="100" cy="86" r="6" fill="#fae39e" stroke="#3a332c" stroke-width="2.8"/>
  <circle cx="122" cy="84" r="5" fill="#fae39e" stroke="#3a332c" stroke-width="2.8"/>
  <circle cx="100" cy="86" r="2" fill="#e36846"/>
  <circle cx="78" cy="84" r="1.6" fill="#e36846"/>
  <circle cx="122" cy="84" r="1.6" fill="#e36846"/>

  <!-- 脚の柱 -->
  <path d="M 84 131 C 90 142 92 150 90 162 L 110 162 C 108 150 110 142 116 131 Z" fill="#9e6d43" stroke="#3a332c" stroke-width="4.8"/>
  <path d="M 92 140 C 95 148 95 154 94 159" fill="none" stroke="#d4ab82" stroke-width="3"/>
  <!-- 脚の台座（高杯の足） -->
  <path d="M 58 168 C 58 162 64 158 72 158 L 128 158 C 136 158 142 162 142 168 C 142 176 134 182 122 184 L 78 184 C 66 182 58 176 58 168 Z" fill="#9e6d43" stroke="#3a332c" stroke-width="5"/>
  <path d="M 70 164 C 84 160 116 160 130 164" fill="none" stroke="#d4ab82" stroke-width="3.4"/>
  <path d="M 76 177 C 88 181 112 181 124 177" fill="none" stroke="#6b4527" stroke-width="3"/>
  <path d="M 84 172 C 94 174 106 174 116 172" fill="none" stroke="#d4ab82" stroke-width="2.4"/>
</g>`;

/* 衤（ころもへん）: 古文字「衣」の骨格（合わせ襟＋左右に広がる袖）に一致
 * 合わせ襟の藍の着物と白い襟。袖・被・補・裕などの左パーツ。 */
window.APP17_V2_RADICALS['衤'] = `
<g stroke-linecap="round" stroke-linejoin="round">
  <!-- 左右に広がる袖 -->
  <path d="M 70 50 L 28 68 C 21 71 18 78 20 86 L 28 114 C 32 122 46 126 62 122 L 70 86 Z" fill="#4d7ea8" stroke="#3a332c" stroke-width="5"/>
  <path d="M 130 50 L 172 68 C 179 71 182 78 180 86 L 172 114 C 168 122 154 126 138 122 L 130 86 Z" fill="#4d7ea8" stroke="#3a332c" stroke-width="5"/>
  <path d="M 32 76 C 27 88 27 100 31 110" fill="none" stroke="#9fc3e0" stroke-width="3.4"/>
  <path d="M 168 76 C 173 88 173 100 169 110" fill="none" stroke="#9fc3e0" stroke-width="3.4"/>
  <path d="M 24 104 C 36 112 50 116 62 114 L 60 122 C 46 128 30 122 20 114 Z" fill="#fdfaf3" stroke="#3a332c" stroke-width="4"/>
  <path d="M 176 104 C 164 112 150 116 138 114 L 140 122 C 154 128 170 122 180 114 Z" fill="#fdfaf3" stroke="#3a332c" stroke-width="4"/>

  <!-- 着物の胴（下へ広がる） -->
  <path d="M 74 44 C 86 38 114 38 126 44 L 136 74 L 154 182 C 155 186 152 189 148 189 L 52 189 C 48 189 45 186 46 182 L 64 74 Z" fill="#4d7ea8" stroke="#3a332c" stroke-width="5"/>
  <path d="M 70 80 C 64 112 58 152 54 182" fill="none" stroke="#3e6b94" stroke-width="3.4"/>
  <path d="M 130 80 C 136 112 142 152 146 182" fill="none" stroke="#3e6b94" stroke-width="3.4"/>

  <!-- 白い襟（右前を上に合わせる） -->
  <path d="M 124 42 L 106 42 L 94 64 L 105 70 Z" fill="#fdfaf3" stroke="#3a332c" stroke-width="4.4"/>
  <path d="M 76 42 L 94 42 L 122 98 L 110 104 Z" fill="#fdfaf3" stroke="#3a332c" stroke-width="4.4"/>
  <path d="M 84 48 L 112 96" fill="none" stroke="#cbd4db" stroke-width="2.8"/>
  <path d="M 116 48 L 98 66" fill="none" stroke="#cbd4db" stroke-width="2.6"/>
  <path d="M 88 40 C 94 48 106 48 112 40 Z" fill="#2d5478" stroke="#3a332c" stroke-width="3.8"/>

  <!-- 帯（淡い藍の帯と白い結び） -->
  <path d="M 58 140 C 80 147 120 147 143 140 L 146 160 C 120 168 80 168 55 160 Z" fill="#9fc3e0" stroke="#3a332c" stroke-width="4.8"/>
  <path d="M 64 146 C 86 151 114 151 138 146" fill="none" stroke="#fdfaf3" stroke-width="3"/>
  <path d="M 62 157 C 84 163 116 163 139 156" fill="none" stroke="#4d7ea8" stroke-width="2.6"/>
  <path d="M 94 158 L 106 158 L 108 180 L 101 176 L 96 183 L 92 174 Z" fill="#fdfaf3" stroke="#3a332c" stroke-width="4"/>
  <circle cx="100" cy="158" r="6" fill="#fdfaf3" stroke="#3a332c" stroke-width="3.6"/>

  <!-- 裾の波と小花の紋 -->
  <path d="M 62 178 C 74 172 86 176 96 180 C 108 184 124 182 134 176" fill="none" stroke="#9fc3e0" stroke-width="3.4"/>
  <circle cx="76" cy="118" r="4.6" fill="#9fc3e0" stroke="#3a332c" stroke-width="2.6"/>
  <circle cx="124" cy="118" r="4.6" fill="#9fc3e0" stroke="#3a332c" stroke-width="2.6"/>
  <circle cx="76" cy="118" r="1.7" fill="#fdfaf3"/>
  <circle cx="124" cy="118" r="1.7" fill="#fdfaf3"/>
</g>`;

/* 厂（がんだれ）: 古文字「厂」の骨格（切り立った崖のL字シルエット）に一致
 * 岩の棚と崖。右の内側は透明。原・厚・歴・石などのたれ。 */
window.APP17_V2_RADICALS['厂'] = `
<g stroke-linecap="round" stroke-linejoin="round">
  <!-- 張り出した岩の棚（右上へ少し上がる） -->
  <path d="M 30 58 C 30 44 38 34 52 32 L 164 20 C 176 19 184 28 178 40 C 174 48 164 52 152 52 L 50 62 C 40 63 30 64 30 58 Z" fill="#8e9aa3" stroke="#3a332c" stroke-width="5"/>
  <path d="M 48 40 C 84 36 128 30 166 26" fill="none" stroke="#cbd4db" stroke-width="3.8"/>
  <path d="M 44 56 C 82 52 122 48 158 46" fill="none" stroke="#5d6870" stroke-width="3"/>
  <path d="M 70 37 L 68 53 M 98 34 L 97 50 M 132 30 L 131 47" fill="none" stroke="#5d6870" stroke-width="2.4"/>
  <path d="M 88 42 C 94 40 100 40 104 42" fill="none" stroke="#cbd4db" stroke-width="2.6"/>
  <!-- 棚の内がわの影 -->
  <path d="M 76 52 C 100 50 126 48 152 46 L 148 58 C 126 60 100 62 78 64 Z" fill="#5d6870" stroke="#3a332c" stroke-width="4.2"/>

  <!-- 切り立った左の崖 -->
  <path d="M 44 54 L 76 52 C 74 86 68 122 66 160 C 65 172 70 180 78 184 C 62 188 46 184 42 174 C 36 144 38 98 44 54 Z" fill="#8e9aa3" stroke="#3a332c" stroke-width="5"/>
  <path d="M 48 66 C 42 100 40 144 46 172" fill="none" stroke="#cbd4db" stroke-width="3.6"/>
  <path d="M 68 66 C 64 100 60 140 58 172" fill="none" stroke="#5d6870" stroke-width="3.4"/>
  <path d="M 54 84 L 52 108 M 58 122 L 56 148 M 50 154 L 50 170" fill="none" stroke="#5d6870" stroke-width="2.4"/>
  <path d="M 64 94 C 62 112 60 134 59 150" fill="none" stroke="#cbd4db" stroke-width="2.6"/>

  <!-- 崖の上の苔 -->
  <path d="M 98 26 C 102 20 110 20 112 26 C 108 32 100 32 98 26 Z" fill="#68a365" stroke="#3a332c" stroke-width="2.8"/>
  <circle cx="118" cy="24" r="3.6" fill="#68a365" stroke="#3a332c" stroke-width="2.4"/>
  <path d="M 132 22 C 136 17 142 18 143 23 C 139 27 134 27 132 22 Z" fill="#b5dcb0" stroke="#3a332c" stroke-width="2.6"/>

  <!-- 崖の根もとの小石 -->
  <circle cx="88" cy="182" r="6" fill="#8e9aa3" stroke="#3a332c" stroke-width="3.2"/>
  <path d="M 84 180 C 87 178 91 178 92 180" fill="none" stroke="#cbd4db" stroke-width="2.4"/>
  <circle cx="34" cy="180" r="5" fill="#8e9aa3" stroke="#3a332c" stroke-width="3"/>
  <circle cx="146" cy="74" r="4.4" fill="#cbd4db" stroke="#3a332c" stroke-width="2.6"/>
</g>`;

/* 冂（けいがまえ）: 金文「冂」の骨格（丸みのある門枠・アーチ）に一致
 * 木の門枠と石の礎石。右の内側は透明。同・周・肉などの外枠。 */
window.APP17_V2_RADICALS['冂'] = `
<g stroke-linecap="round" stroke-linejoin="round">
  <!-- 木の門枠（上は丸いアーチ、下は開く） -->
  <path d="M 30 186 L 24 92 C 22 58 40 34 70 28 L 130 28 C 160 34 178 58 176 92 L 170 186 L 148 186 L 152 96 C 152 72 140 58 120 54 L 80 54 C 60 58 48 72 48 96 L 52 186 Z" fill="#9e6d43" stroke="#3a332c" stroke-width="5"/>
  <!-- 木のハイライトと影 -->
  <path d="M 32 96 C 34 64 50 42 76 35 L 124 35 C 146 40 164 58 168 88" fill="none" stroke="#d4ab82" stroke-width="3.8"/>
  <path d="M 52 98 C 56 74 68 62 86 58 L 116 58 C 134 62 146 74 148 98" fill="none" stroke="#6b4527" stroke-width="3.2"/>
  <path d="M 34 130 L 36 168 M 164 128 L 162 168 M 100 34 L 100 50" fill="none" stroke="#6b4527" stroke-width="2.4"/>
  <path d="M 38 120 L 40 156 M 160 116 L 158 152" fill="none" stroke="#d4ab82" stroke-width="2.6"/>
  <path d="M 34 140 L 46 140 M 156 136 L 166 136 M 34 158 L 46 158 M 156 158 L 164 158" fill="none" stroke="#6b4527" stroke-width="2.2"/>

  <!-- 頂上の金具（石の要石） -->
  <path d="M 88 23 L 112 23 L 108 40 L 92 40 Z" fill="#8e9aa3" stroke="#3a332c" stroke-width="4.2"/>
  <path d="M 93 28 L 107 28" fill="none" stroke="#cbd4db" stroke-width="2.6"/>
  <path d="M 94 37 L 106 37" fill="none" stroke="#5d6870" stroke-width="2.2"/>

  <!-- 左右の柱の石の礎石 -->
  <path d="M 25 172 C 25 166 30 162 37 162 L 56 162 C 63 162 68 166 68 172 C 68 179 62 185 54 187 L 38 186 C 31 185 25 179 25 172 Z" fill="#8e9aa3" stroke="#3a332c" stroke-width="4.8"/>
  <path d="M 32 168 C 40 165 52 165 60 168" fill="none" stroke="#cbd4db" stroke-width="3"/>
  <path d="M 36 180 C 44 184 54 184 62 180" fill="none" stroke="#5d6870" stroke-width="2.6"/>
  <path d="M 175 172 C 175 166 170 162 163 162 L 144 162 C 137 162 132 166 132 172 C 132 179 138 185 146 187 L 162 186 C 169 185 175 179 175 172 Z" fill="#8e9aa3" stroke="#3a332c" stroke-width="4.8"/>
  <path d="M 168 168 C 160 165 148 165 140 168" fill="none" stroke="#cbd4db" stroke-width="3"/>
  <path d="M 164 180 C 156 184 146 184 138 180" fill="none" stroke="#5d6870" stroke-width="2.6"/>

  <!-- 柱の留め金（木のほぞ） -->
  <rect x="26" y="106" width="22" height="12" rx="4" fill="#6b4527" stroke="#3a332c" stroke-width="3.6"/>
  <rect x="152" y="106" width="22" height="12" rx="4" fill="#6b4527" stroke="#3a332c" stroke-width="3.6"/>
  <path d="M 32 112 L 44 112 M 156 112 L 168 112" fill="none" stroke="#d4ab82" stroke-width="2.2"/>

  <!-- 屋根の苔 -->
  <path d="M 80 27 C 82 21 88 20 91 25 C 88 29 83 30 80 27 Z" fill="#68a365" stroke="#3a332c" stroke-width="2.6"/>
  <circle cx="120" cy="27" r="3.4" fill="#68a365" stroke="#3a332c" stroke-width="2.2"/>
</g>`;

/* 弋（しきがまえ）: 古文字「弋」の骨格（斜めの杭＋横木＋右上の点）に一致
 * 地面に打ち込んだ木の杭と金の縄。式・弐・代・武などのパーツ。 */
window.APP17_V2_RADICALS['弋'] = `
<g stroke-linecap="round" stroke-linejoin="round">
  <!-- 地面の土くれ -->
  <path d="M 34 186 C 44 174 64 167 88 165 L 116 165 C 140 167 158 176 168 186 Z" fill="#d4ab82" stroke="#3a332c" stroke-width="5"/>
  <path d="M 50 178 C 70 171 92 168 116 168" fill="none" stroke="#e8c9a0" stroke-width="3.4"/>
  <path d="M 92 178 C 112 176 136 180 152 185" fill="none" stroke="#9e6d43" stroke-width="3"/>
  <circle cx="58" cy="181" r="5" fill="#8e9aa3" stroke="#3a332c" stroke-width="2.8"/>
  <circle cx="146" cy="181" r="4.4" fill="#8e9aa3" stroke="#3a332c" stroke-width="2.8"/>

  <!-- 横に打ちつけた木の横木 -->
  <path d="M 46 114 L 122 102" fill="none" stroke="#3a332c" stroke-width="21"/>
  <path d="M 46 114 L 122 102" fill="none" stroke="#9e6d43" stroke-width="13"/>
  <path d="M 50 112 L 116 102" fill="none" stroke="#d4ab82" stroke-width="3"/>
  <path d="M 50 119 L 116 109" fill="none" stroke="#6b4527" stroke-width="2.4"/>

  <!-- 斜めに打ち込んだ木の杭 -->
  <path d="M 120 18 C 124 16 132 18 136 24 C 133 50 125 80 116 110 C 107 140 99 162 93 178 L 83 176 C 89 158 97 132 106 100 C 114 74 119 46 120 18 Z" fill="#9e6d43" stroke="#3a332c" stroke-width="5"/>
  <path d="M 126 28 C 120 60 112 92 102 124 C 96 146 90 162 86 174" fill="none" stroke="#d4ab82" stroke-width="3.4"/>
  <path d="M 133 30 C 127 58 119 88 110 118 C 102 146 95 166 91 176" fill="none" stroke="#6b4527" stroke-width="2.8"/>
  <path d="M 124 48 L 120 62 M 112 90 L 108 104 M 100 132 L 96 146" fill="none" stroke="#6b4527" stroke-width="2.2"/>
  <path d="M 124 22 C 128 21 131 23 133 26" fill="none" stroke="#f0d7b8" stroke-width="2.6"/>

  <!-- 金の縄を交差に巻いた結び目 -->
  <path d="M 86 102 C 94 96 108 94 118 98 L 122 112 C 112 116 98 118 88 114 Z" fill="#e8b84b" stroke="#3a332c" stroke-width="4.2"/>
  <path d="M 92 101 C 98 98 108 97 114 99" fill="none" stroke="#fae39e" stroke-width="2.8"/>
  <path d="M 92 108 L 114 104 M 93 113 L 115 109" fill="none" stroke="#b58524" stroke-width="2.2"/>
  <!-- 結び目からたれる縄の端 -->
  <path d="M 118 110 C 132 118 142 128 148 140" fill="none" stroke="#3a332c" stroke-width="11"/>
  <path d="M 118 110 C 132 118 142 128 148 140" fill="none" stroke="#e8b84b" stroke-width="6"/>
  <path d="M 120 110 C 131 117 140 126 146 136" fill="none" stroke="#fae39e" stroke-width="2.2"/>
  <circle cx="150" cy="144" r="5.4" fill="#e8b84b" stroke="#3a332c" stroke-width="3"/>

  <!-- 杭の先に結んだ金の飾り（てん） -->
  <path d="M 134 26 C 144 32 152 40 158 48" fill="none" stroke="#3a332c" stroke-width="8.5"/>
  <path d="M 134 26 C 144 32 152 40 158 48" fill="none" stroke="#e8b84b" stroke-width="4.4"/>
  <path d="M 160 48 C 167 56 167 66 160 70 C 153 66 153 56 160 48 Z" fill="#e8b84b" stroke="#3a332c" stroke-width="4"/>
  <path d="M 158 54 C 156 58 156 62 158 64" fill="none" stroke="#fae39e" stroke-width="2.4"/>
</g>`;

/* 巾（はば・ぬの）: 古文字「巾」の骨格（中央が長く左右が短い垂れ布）に一致
 * 竿に掛けた藍ののれん。布・市・帯・帰などのパーツ。 */
window.APP17_V2_RADICALS['巾'] = `
<g stroke-linecap="round" stroke-linejoin="round">
  <!-- 木の横竿と端の結び -->
  <rect x="22" y="22" width="156" height="18" rx="9" fill="#9e6d43" stroke="#3a332c" stroke-width="5"/>
  <path d="M 36 28 C 70 26 130 26 164 28" fill="none" stroke="#d4ab82" stroke-width="3.2"/>
  <path d="M 36 35 C 70 37 130 37 164 35" fill="none" stroke="#6b4527" stroke-width="2.8"/>
  <circle cx="24" cy="31" r="10" fill="#9e6d43" stroke="#3a332c" stroke-width="4.8"/>
  <path d="M 18 27 C 20 24 26 23 30 26" fill="none" stroke="#d4ab82" stroke-width="2.6"/>
  <circle cx="176" cy="31" r="10" fill="#9e6d43" stroke="#3a332c" stroke-width="4.8"/>
  <path d="M 170 27 C 172 24 178 23 182 26" fill="none" stroke="#d4ab82" stroke-width="2.6"/>

  <!-- 竿に通した白い布ループ -->
  <rect x="40" y="14" width="12" height="24" rx="6" fill="#fdfaf3" stroke="#3a332c" stroke-width="4.2"/>
  <rect x="92" y="14" width="16" height="24" rx="7" fill="#fdfaf3" stroke="#3a332c" stroke-width="4.2"/>
  <rect x="146" y="14" width="12" height="24" rx="6" fill="#fdfaf3" stroke="#3a332c" stroke-width="4.2"/>

  <!-- 左ののれん（短め） -->
  <path d="M 34 38 L 76 38 L 76 136 C 76 145 71 150 63 150 L 46 150 C 38 150 34 145 34 137 Z" fill="#9fc3e0" stroke="#3a332c" stroke-width="5"/>
  <path d="M 40 44 L 70 44 L 70 52 L 40 52 Z" fill="#fdfaf3" stroke="#3a332c" stroke-width="3.8"/>
  <path d="M 52 60 C 46 92 46 120 50 144" fill="none" stroke="#4d7ea8" stroke-width="3.4"/>
  <path d="M 66 58 C 68 88 68 116 66 142" fill="none" stroke="#fdfaf3" stroke-width="3"/>
  <path d="M 42 128 C 48 120 58 120 64 128" fill="none" stroke="#fdfaf3" stroke-width="4"/>
  <path d="M 44 138 C 50 131 60 131 68 138" fill="none" stroke="#fdfaf3" stroke-width="3.6"/>
  <circle cx="56" cy="92" r="4.6" fill="#fdfaf3" stroke="#4d7ea8" stroke-width="2.6"/>

  <!-- 中央ののれん（長い） -->
  <path d="M 80 38 L 120 38 L 120 172 C 120 181 115 186 107 186 L 93 186 C 85 186 80 181 80 173 Z" fill="#9fc3e0" stroke="#3a332c" stroke-width="5"/>
  <path d="M 86 44 L 114 44 L 114 53 L 86 53 Z" fill="#fdfaf3" stroke="#3a332c" stroke-width="3.8"/>
  <path d="M 90 60 C 86 100 86 140 88 178" fill="none" stroke="#4d7ea8" stroke-width="3.4"/>
  <path d="M 110 58 C 114 100 114 140 112 174" fill="none" stroke="#fdfaf3" stroke-width="3"/>
  <!-- 中央の波紋の丸紋 -->
  <circle cx="100" cy="104" r="18" fill="#fdfaf3" stroke="#3a332c" stroke-width="4"/>
  <path d="M 88 108 C 92 100 98 96 100 96 C 102 96 108 100 112 108" fill="none" stroke="#4d7ea8" stroke-width="3"/>
  <path d="M 90 114 C 94 108 104 108 110 114" fill="none" stroke="#4d7ea8" stroke-width="3"/>
  <circle cx="100" cy="90" r="3.6" fill="#9fc3e0" stroke="#4d7ea8" stroke-width="2.2"/>
  <path d="M 86 152 C 92 144 100 142 108 146 C 112 148 114 152 114 156" fill="none" stroke="#fdfaf3" stroke-width="3.8"/>
  <path d="M 86 164 C 92 158 100 156 108 160 C 111 162 113 164 114 168" fill="none" stroke="#fdfaf3" stroke-width="3.4"/>

  <!-- 右ののれん（短め） -->
  <path d="M 124 38 L 166 38 L 166 137 C 166 145 162 150 154 150 L 137 150 C 129 150 124 145 124 136 Z" fill="#9fc3e0" stroke="#3a332c" stroke-width="5"/>
  <path d="M 130 44 L 160 44 L 160 52 L 130 52 Z" fill="#fdfaf3" stroke="#3a332c" stroke-width="3.8"/>
  <path d="M 132 60 C 130 92 130 120 131 142" fill="none" stroke="#4d7ea8" stroke-width="3.2"/>
  <path d="M 152 58 C 156 88 156 116 154 140" fill="none" stroke="#fdfaf3" stroke-width="3"/>
  <!-- 菱形の紋 -->
  <path d="M 145 76 L 158 94 L 145 112 L 132 94 Z" fill="#fdfaf3" stroke="#3a332c" stroke-width="4"/>
  <path d="M 145 85 L 151 94 L 145 103 L 139 94 Z" fill="#4d7ea8"/>
  <path d="M 132 130 C 138 122 148 122 156 130" fill="none" stroke="#fdfaf3" stroke-width="4"/>
  <path d="M 132 140 C 138 133 148 133 158 140" fill="none" stroke="#fdfaf3" stroke-width="3.6"/>

  <!-- 竿の影が布に落ちる -->
  <path d="M 38 56 C 52 60 64 60 74 56 M 84 56 C 98 60 112 60 118 56 M 128 56 C 140 60 152 60 162 56" fill="none" stroke="#4d7ea8" stroke-width="2.8"/>
</g>`;

/* 咅（ホウ）: 古文字「咅」の骨格（上に立つ器＋下の大きく開いた口）に一致
 * つばを飛ばす土器と口。部・倍・培・陪などのパーツ。 */
window.APP17_V2_RADICALS['咅'] = `
<g stroke-linecap="round" stroke-linejoin="round">
  <!-- 上に立つ土器の広い口ぶち -->
  <path d="M 44 34 C 44 28 48 24 54 24 L 146 24 C 152 24 156 28 156 34 C 156 40 152 44 146 44 L 54 44 C 48 44 44 40 44 34 Z" fill="#d4ab82" stroke="#3a332c" stroke-width="5"/>
  <path d="M 56 30 C 80 28 120 28 144 30" fill="none" stroke="#e8c9a0" stroke-width="3.2"/>
  <path d="M 54 40 C 80 42 120 42 146 40" fill="none" stroke="#9e6d43" stroke-width="2.8"/>
  <!-- 器の耳（立の二点） -->
  <path d="M 44 46 C 36 46 32 52 34 60 C 36 66 42 68 48 66 Z" fill="#d4ab82" stroke="#3a332c" stroke-width="4.4"/>
  <path d="M 156 46 C 164 46 168 52 166 60 C 164 66 158 68 152 66 Z" fill="#d4ab82" stroke="#3a332c" stroke-width="4.4"/>
  <!-- 器の胴（ふくらんで下にすぼまる） -->
  <path d="M 62 44 L 138 44 C 142 58 148 74 144 88 C 138 102 122 110 100 110 C 78 110 62 102 56 88 C 52 74 58 58 62 44 Z" fill="#d4ab82" stroke="#3a332c" stroke-width="5"/>
  <path d="M 66 56 C 62 70 64 86 76 98" fill="none" stroke="#e8c9a0" stroke-width="3.6"/>
  <path d="M 134 56 C 138 70 136 86 124 98" fill="none" stroke="#9e6d43" stroke-width="3.2"/>
  <!-- 土器の朱の文様 -->
  <path d="M 66 70 L 76 78 L 86 70 L 96 78 L 106 70 L 116 78 L 126 70 L 134 76" fill="none" stroke="#e36846" stroke-width="3.4"/>
  <circle cx="80" cy="92" r="3.4" fill="#e36846"/>
  <circle cx="100" cy="96" r="3.8" fill="#e36846"/>
  <circle cx="120" cy="92" r="3.4" fill="#e36846"/>

  <!-- 飛び散るつばと声の渦 -->
  <circle cx="86" cy="116" r="4.2" fill="#e36846" stroke="#3a332c" stroke-width="2.6"/>
  <circle cx="100" cy="118" r="4.6" fill="#e36846" stroke="#3a332c" stroke-width="2.6"/>
  <circle cx="114" cy="116" r="4.2" fill="#e36846" stroke="#3a332c" stroke-width="2.6"/>
  <path d="M 48 108 C 36 102 30 92 32 80" fill="none" stroke="#e36846" stroke-width="4.6"/>
  <path d="M 152 108 C 164 102 170 92 168 80" fill="none" stroke="#e36846" stroke-width="4.6"/>

  <!-- 下の大きく開いた口 -->
  <path d="M 100 122 C 134 122 156 138 156 154 C 156 172 132 186 100 186 C 68 186 44 172 44 154 C 44 138 66 122 100 122 Z" fill="#f4dec2" stroke="#3a332c" stroke-width="5"/>
  <path d="M 100 131 C 128 131 144 141 144 155 C 144 168 126 178 100 178 C 74 178 56 168 56 155 C 56 141 72 131 100 131 Z" fill="#e36846" stroke="#3a332c" stroke-width="4.4"/>
  <!-- 上の歯（白） -->
  <path d="M 74 136 C 88 132 112 132 126 136 L 122 145 C 108 141 92 141 78 145 Z" fill="#fdfaf3" stroke="#3a332c" stroke-width="3.6"/>
  <path d="M 88 134 L 88 143 M 100 133 L 100 142 M 112 134 L 112 143" fill="none" stroke="#3a332c" stroke-width="2.2"/>
  <!-- 舌 -->
  <path d="M 70 164 C 84 156 116 156 130 164 C 122 176 78 176 70 164 Z" fill="#f8b195" stroke="#3a332c" stroke-width="4"/>
  <path d="M 100 160 L 100 170" fill="none" stroke="#e36846" stroke-width="2.6"/>
  <!-- 唇のハイライト -->
  <path d="M 58 140 C 70 130 86 126 100 126" fill="none" stroke="#fff6e8" stroke-width="3"/>
</g>`;

/* 昜（ヨウ）: 古文字「昜」の骨格（上の太陽＋平らな台＋下へ伸びる台座）に一致
 * 台の上に昇って光を放つ太陽。陽・場・湯・楊などの右パーツ。 */
window.APP17_V2_RADICALS['昜'] = `
<g stroke-linecap="round" stroke-linejoin="round">
  <!-- 太陽の光条（上と左右へ5本） -->
  <path d="M 100 12 C 103 18 106 28 106 40 L 94 40 C 94 28 97 18 100 12 Z" fill="#e8b84b" stroke="#3a332c" stroke-width="4.2"/>
  <path d="M 50 26 C 60 32 72 42 80 54 L 70 62 C 62 50 58 38 50 26 Z" fill="#e8b84b" stroke="#3a332c" stroke-width="4.2"/>
  <path d="M 150 26 C 140 32 128 42 120 54 L 130 62 C 138 50 142 38 150 26 Z" fill="#e8b84b" stroke="#3a332c" stroke-width="4.2"/>
  <path d="M 28 62 C 40 64 52 68 62 74 L 56 86 C 46 80 36 72 28 62 Z" fill="#e8b84b" stroke="#3a332c" stroke-width="4.2"/>
  <path d="M 172 62 C 160 64 148 68 138 74 L 144 86 C 154 80 164 72 172 62 Z" fill="#e8b84b" stroke="#3a332c" stroke-width="4.2"/>

  <!-- 太陽の本体（朱の外輪・金の中輪・淡黄の芯） -->
  <circle cx="100" cy="80" r="36" fill="#e36846" stroke="#3a332c" stroke-width="5"/>
  <circle cx="100" cy="80" r="25" fill="#e8b84b" stroke="#3a332c" stroke-width="4.2"/>
  <circle cx="100" cy="80" r="13" fill="#fae39e" stroke="#3a332c" stroke-width="3.6"/>
  <path d="M 74 62 C 82 50 96 44 110 44" fill="none" stroke="#f8b195" stroke-width="4.2"/>
  <path d="M 88 72 C 94 66 106 66 112 72" fill="none" stroke="#fae39e" stroke-width="3"/>
  <circle cx="96" cy="76" r="3.2" fill="#fdfaf3"/>

  <!-- 太陽を受ける台（台座の天板） -->
  <path d="M 38 118 C 38 112 44 108 52 108 L 148 108 C 156 108 162 112 162 118 L 162 128 C 162 134 156 138 148 139 L 52 139 C 44 138 38 134 38 128 Z" fill="#e8b84b" stroke="#3a332c" stroke-width="5"/>
  <path d="M 50 114 C 80 111 120 111 150 114" fill="none" stroke="#fae39e" stroke-width="3.4"/>
  <path d="M 56 133 C 84 136 116 136 144 133" fill="none" stroke="#b58524" stroke-width="3"/>
  <path d="M 50 124 L 150 124" fill="none" stroke="#e36846" stroke-width="3.2"/>

  <!-- 下へ伸びる三段の台座 -->
  <path d="M 58 139 L 142 139 L 142 150 C 142 156 138 158 132 158 L 68 158 C 62 158 58 156 58 150 Z" fill="#e8b84b" stroke="#3a332c" stroke-width="4.8"/>
  <path d="M 66 145 L 134 145" fill="none" stroke="#fae39e" stroke-width="2.8"/>
  <path d="M 70 158 L 130 158 L 130 166 C 130 172 126 174 120 174 L 80 174 C 74 174 70 172 70 166 Z" fill="#e8b84b" stroke="#3a332c" stroke-width="4.6"/>
  <path d="M 78 163 L 122 163" fill="none" stroke="#fae39e" stroke-width="2.6"/>
  <path d="M 56 174 L 144 174 L 150 182 C 150 186 146 188 142 188 L 58 188 C 54 188 50 186 50 182 Z" fill="#e8b84b" stroke="#3a332c" stroke-width="4.8"/>
  <path d="M 66 180 L 134 180" fill="none" stroke="#b58524" stroke-width="2.8"/>
</g>`;

/* 永（エイ）: 古文字「永」の骨格（縦に流れて枝分かれる川筋）に一致
 * 枝分かれて長く流れる川の水脈。泳・詠・栄・永などのパーツ。 */
window.APP17_V2_RADICALS['永'] = `
<g stroke-linecap="round" stroke-linejoin="round">
  <!-- 支流（左上・右上・左中・右中） -->
  <path d="M 100 60 C 78 48 56 44 36 48" fill="none" stroke="#3a332c" stroke-width="22"/>
  <path d="M 100 60 C 78 48 56 44 36 48" fill="none" stroke="#5fa8cc" stroke-width="14"/>
  <path d="M 94 57 C 76 49 58 46 42 49" fill="none" stroke="#bce2f2" stroke-width="3.6"/>
  <path d="M 100 65 C 82 55 62 51 42 55" fill="none" stroke="#357396" stroke-width="2.4"/>

  <path d="M 108 46 C 126 38 146 34 164 38" fill="none" stroke="#3a332c" stroke-width="22"/>
  <path d="M 108 46 C 126 38 146 34 164 38" fill="none" stroke="#5fa8cc" stroke-width="14"/>
  <path d="M 112 43 C 128 37 146 34 160 36" fill="none" stroke="#bce2f2" stroke-width="3.6"/>
  <path d="M 108 50 C 126 42 144 38 162 42" fill="none" stroke="#357396" stroke-width="2.4"/>

  <path d="M 98 102 C 80 112 58 120 38 124" fill="none" stroke="#3a332c" stroke-width="22"/>
  <path d="M 98 102 C 80 112 58 120 38 124" fill="none" stroke="#5fa8cc" stroke-width="14"/>
  <path d="M 94 100 C 78 109 58 117 42 121" fill="none" stroke="#bce2f2" stroke-width="3.6"/>
  <path d="M 98 108 C 80 118 60 126 42 130" fill="none" stroke="#357396" stroke-width="2.4"/>

  <path d="M 104 118 C 124 124 144 124 162 118" fill="none" stroke="#3a332c" stroke-width="22"/>
  <path d="M 104 118 C 124 124 144 124 162 118" fill="none" stroke="#5fa8cc" stroke-width="14"/>
  <path d="M 110 116 C 126 120 144 120 158 116" fill="none" stroke="#bce2f2" stroke-width="3.6"/>
  <path d="M 108 124 C 126 128 144 128 162 124" fill="none" stroke="#357396" stroke-width="2.4"/>

  <!-- 本流（上から下へうねり、下で左へ折れる） -->
  <path d="M 110 24 C 114 44 106 64 100 88 C 94 110 94 130 98 148 C 100 160 94 168 84 172" fill="none" stroke="#3a332c" stroke-width="30"/>
  <path d="M 110 24 C 114 44 106 64 100 88 C 94 110 94 130 98 148 C 100 160 94 168 84 172" fill="none" stroke="#5fa8cc" stroke-width="21"/>
  <path d="M 104 34 C 108 50 101 68 96 90 C 90 112 90 132 92 148 C 94 156 90 163 84 166" fill="none" stroke="#bce2f2" stroke-width="4.4"/>
  <path d="M 114 36 C 118 50 111 68 106 90 C 100 112 100 132 102 148 C 103 155 100 162 95 166" fill="none" stroke="#357396" stroke-width="3"/>
  <path d="M 102 48 C 102 56 99 64 96 72 M 88 134 C 88 142 87 148 84 154" fill="none" stroke="#fdfaf3" stroke-width="3.2"/>

  <!-- 白い波のあわ -->
  <path d="M 76 84 C 80 80 86 80 90 84" fill="none" stroke="#fdfaf3" stroke-width="3.4"/>
  <path d="M 112 100 C 116 96 122 96 126 100" fill="none" stroke="#fdfaf3" stroke-width="3.2"/>
  <path d="M 76 158 C 80 162 86 162 90 158" fill="none" stroke="#fdfaf3" stroke-width="3.2"/>

  <!-- しぶきと泡 -->
  <circle cx="66" cy="78" r="5.6" fill="#bce2f2" stroke="#3a332c" stroke-width="3.2"/>
  <circle cx="136" cy="92" r="6" fill="#bce2f2" stroke="#3a332c" stroke-width="3.2"/>
  <circle cx="58" cy="146" r="5.2" fill="#bce2f2" stroke="#3a332c" stroke-width="3"/>
  <circle cx="130" cy="140" r="4.6" fill="#bce2f2" stroke="#3a332c" stroke-width="3"/>
  <circle cx="66" cy="78" r="2" fill="#fdfaf3"/>
  <circle cx="136" cy="92" r="2.2" fill="#fdfaf3"/>
</g>`;

/* 周（シュウ）: 古文字「周」の骨格（四つに区切った田の格子模様）に一致
 * 仕切られた田畑にびっしり詰まった作物。週・調・囲などのパーツ。 */
window.APP17_V2_RADICALS['周'] = `
<g stroke-linecap="round" stroke-linejoin="round">
  <!-- 田畑の外がこい（土手） -->
  <path d="M 40 22 L 160 22 C 172 22 178 30 178 42 L 178 158 C 178 170 172 178 160 178 L 40 178 C 28 178 22 170 22 158 L 22 42 C 22 30 28 22 40 22 Z" fill="#d4ab82" stroke="#3a332c" stroke-width="5.2"/>
  <path d="M 34 44 C 34 32 40 28 52 28 L 148 28 C 160 28 166 32 166 44" fill="none" stroke="#e8c9a0" stroke-width="3.4"/>
  <path d="M 32 160 C 36 170 44 174 56 174 L 144 174 C 156 174 164 170 168 160" fill="none" stroke="#9e6d43" stroke-width="3.2"/>

  <!-- 内側の黒い土 -->
  <path d="M 44 34 L 156 34 C 162 34 166 38 166 44 L 166 156 C 166 162 162 166 156 166 L 44 166 C 38 166 34 162 34 156 L 34 44 C 34 38 38 34 44 34 Z" fill="#9e6d43" stroke="#3a332c" stroke-width="4.2"/>

  <!-- 左上の区画: 緑の葉菜が4株 -->
  <g>
    <path d="M 58 50 C 64 50 69 55 69 61 C 69 68 64 72 58 72 C 52 72 47 68 47 61 C 47 55 52 50 58 50 Z" fill="#68a365" stroke="#3a332c" stroke-width="3.6"/>
    <path d="M 55 63 C 55 58 58 55 61 54" fill="none" stroke="#b5dcb0" stroke-width="3"/>
    <path d="M 80 50 C 86 50 91 55 91 61 C 91 68 86 72 80 72 C 74 72 69 68 69 61 C 69 55 74 50 80 50 Z" fill="#68a365" stroke="#3a332c" stroke-width="3.6"/>
    <path d="M 77 63 C 77 58 80 55 83 54" fill="none" stroke="#b5dcb0" stroke-width="3"/>
    <path d="M 58 72 C 64 72 69 77 69 83 C 69 90 64 94 58 94 C 52 94 47 90 47 83 C 47 77 52 72 58 72 Z" fill="#68a365" stroke="#3a332c" stroke-width="3.6"/>
    <path d="M 55 84 C 55 79 58 76 61 75" fill="none" stroke="#b5dcb0" stroke-width="3"/>
    <path d="M 80 72 C 86 72 91 77 91 83 C 91 90 86 94 80 94 C 74 94 69 90 69 83 C 69 77 74 72 80 72 Z" fill="#68a365" stroke="#3a332c" stroke-width="3.6"/>
    <path d="M 77 84 C 77 79 80 76 83 75" fill="none" stroke="#b5dcb0" stroke-width="3"/>
    <circle cx="52" cy="54" r="3.4" fill="#e8b84b" stroke="#3a332c" stroke-width="2.2"/>
    <circle cx="86" cy="56" r="3" fill="#e8b84b" stroke="#3a332c" stroke-width="2.2"/>
  </g>

  <!-- 右上の区画: 金の穂が3本 -->
  <g>
    <path d="M 116 92 L 116 54" fill="none" stroke="#3f7340" stroke-width="3.4"/>
    <ellipse cx="116" cy="48" rx="5" ry="7" fill="#e8b84b" stroke="#3a332c" stroke-width="3"/>
    <ellipse cx="116" cy="60" rx="4.4" ry="5.4" fill="#e8b84b" stroke="#3a332c" stroke-width="2.8"/>
    <path d="M 114 46 C 115 44 117 44 118 46" fill="none" stroke="#fae39e" stroke-width="2.2"/>
    <path d="M 131 92 L 131 50" fill="none" stroke="#3f7340" stroke-width="3.4"/>
    <ellipse cx="131" cy="44" rx="5.4" ry="7.4" fill="#e8b84b" stroke="#3a332c" stroke-width="3"/>
    <ellipse cx="131" cy="56" rx="4.6" ry="5.6" fill="#e8b84b" stroke="#3a332c" stroke-width="2.8"/>
    <path d="M 129 42 C 130 40 132 40 133 42" fill="none" stroke="#fae39e" stroke-width="2.2"/>
    <path d="M 146 92 L 146 56" fill="none" stroke="#3f7340" stroke-width="3.4"/>
    <ellipse cx="146" cy="50" rx="4.6" ry="6.6" fill="#e8b84b" stroke="#3a332c" stroke-width="2.8"/>
    <path d="M 118 70 C 122 66 126 66 130 68 M 134 72 C 138 68 142 68 144 70" fill="none" stroke="#68a365" stroke-width="3.2"/>
  </g>

  <!-- 左下の区画: 緑の葉菜が4株 -->
  <g>
    <path d="M 58 112 C 64 112 69 117 69 123 C 69 130 64 134 58 134 C 52 134 47 130 47 123 C 47 117 52 112 58 112 Z" fill="#68a365" stroke="#3a332c" stroke-width="3.6"/>
    <path d="M 55 125 C 55 120 58 117 61 116" fill="none" stroke="#b5dcb0" stroke-width="3"/>
    <path d="M 80 112 C 86 112 91 117 91 123 C 91 130 86 134 80 134 C 74 134 69 130 69 123 C 69 117 74 112 80 112 Z" fill="#68a365" stroke="#3a332c" stroke-width="3.6"/>
    <path d="M 77 125 C 77 120 80 117 83 116" fill="none" stroke="#b5dcb0" stroke-width="3"/>
    <path d="M 58 134 C 64 134 69 139 69 145 C 69 152 64 156 58 156 C 52 156 47 152 47 145 C 47 139 52 134 58 134 Z" fill="#68a365" stroke="#3a332c" stroke-width="3.6"/>
    <path d="M 55 146 C 55 141 58 138 61 137" fill="none" stroke="#b5dcb0" stroke-width="3"/>
    <path d="M 80 134 C 86 134 91 139 91 145 C 91 152 86 156 80 156 C 74 156 69 152 69 145 C 69 139 74 134 80 134 Z" fill="#68a365" stroke="#3a332c" stroke-width="3.6"/>
    <path d="M 77 146 C 77 141 80 138 83 137" fill="none" stroke="#b5dcb0" stroke-width="3"/>
    <circle cx="86" cy="118" r="3.2" fill="#e8b84b" stroke="#3a332c" stroke-width="2.2"/>
  </g>

  <!-- 右下の区画: 緑の葉菜と金の実 -->
  <g>
    <path d="M 120 112 C 126 112 131 117 131 123 C 131 130 126 134 120 134 C 114 134 109 130 109 123 C 109 117 114 112 120 112 Z" fill="#68a365" stroke="#3a332c" stroke-width="3.6"/>
    <path d="M 117 125 C 117 120 120 117 123 116" fill="none" stroke="#b5dcb0" stroke-width="3"/>
    <path d="M 142 112 C 148 112 153 117 153 123 C 153 130 148 134 142 134 C 136 134 131 130 131 123 C 131 117 136 112 142 112 Z" fill="#68a365" stroke="#3a332c" stroke-width="3.6"/>
    <path d="M 139 125 C 139 120 142 117 145 116" fill="none" stroke="#b5dcb0" stroke-width="3"/>
    <path d="M 120 134 C 126 134 131 139 131 145 C 131 152 126 156 120 156 C 114 156 109 152 109 145 C 109 139 114 134 120 134 Z" fill="#68a365" stroke="#3a332c" stroke-width="3.6"/>
    <path d="M 117 146 C 117 141 120 138 123 137" fill="none" stroke="#b5dcb0" stroke-width="3"/>
    <path d="M 142 134 C 148 134 153 139 153 145 C 153 152 148 156 142 156 C 136 156 131 152 131 145 C 131 139 136 134 142 134 Z" fill="#68a365" stroke="#3a332c" stroke-width="3.6"/>
    <path d="M 139 146 C 139 141 142 138 145 137" fill="none" stroke="#b5dcb0" stroke-width="3"/>
    <circle cx="126" cy="120" r="3.4" fill="#e8b84b" stroke="#3a332c" stroke-width="2.2"/>
    <circle cx="148" cy="140" r="3.2" fill="#e8b84b" stroke="#3a332c" stroke-width="2.2"/>
  </g>

  <!-- 十字のあぜ道（区画の仕切り） -->
  <rect x="92" y="36" width="16" height="128" rx="5" fill="#d4ab82" stroke="#3a332c" stroke-width="4.4"/>
  <rect x="36" y="92" width="128" height="16" rx="5" fill="#d4ab82" stroke="#3a332c" stroke-width="4.4"/>
  <path d="M 97 42 L 97 160" fill="none" stroke="#e8c9a0" stroke-width="2.8"/>
  <path d="M 103 42 L 103 160" fill="none" stroke="#9e6d43" stroke-width="2.4"/>
  <path d="M 42 97 L 160 97" fill="none" stroke="#e8c9a0" stroke-width="2.8"/>
  <path d="M 42 103 L 160 103" fill="none" stroke="#9e6d43" stroke-width="2.4"/>
  <path d="M 100 88 L 112 100 L 100 112 L 88 100 Z" fill="#e8b84b" stroke="#3a332c" stroke-width="3.4"/>
  <circle cx="100" cy="100" r="2.6" fill="#fae39e"/>
</g>`;

/* 炎（エン）: 古文字「炎」の骨格（上下に重なる二つの炎）に一致
 * 上下に重なって燃え上がる二つの炎。淡・談・熱・燃などのパーツ。 */
window.APP17_V2_RADICALS['炎'] = `
<g stroke-linecap="round" stroke-linejoin="round">
  <!-- 下の大きな炎（三つの炎の舌） -->
  <path d="M 100 80 C 108 96 118 108 124 116 C 130 106 136 98 142 98 C 152 114 160 132 158 150 C 156 172 138 186 112 186 L 88 186 C 62 186 44 172 42 150 C 40 132 48 114 58 98 C 64 98 70 106 76 116 C 82 106 92 96 100 80 Z" fill="#e36846" stroke="#3a332c" stroke-width="5"/>
  <!-- 下の炎の内がわ（淡い朱） -->
  <path d="M 100 108 C 106 122 118 130 122 144 C 128 158 120 174 100 176 C 80 174 72 158 78 144 C 82 130 94 122 100 108 Z" fill="#f8b195" stroke="#3a332c" stroke-width="4"/>
  <!-- 芯（淡黄） -->
  <path d="M 100 136 C 104 144 110 150 110 158 C 110 168 100 174 92 168 C 86 162 90 152 100 136 Z" fill="#fae39e" stroke="#3a332c" stroke-width="3.6"/>
  <path d="M 62 120 C 54 134 52 150 58 164" fill="none" stroke="#f8b195" stroke-width="4"/>
  <path d="M 138 122 C 146 136 148 152 142 166" fill="none" stroke="#e8b84b" stroke-width="3.4"/>
  <path d="M 100 112 C 96 122 88 130 84 140" fill="none" stroke="#fae39e" stroke-width="2.8"/>

  <!-- 上の小さな炎（三つの炎の舌） -->
  <path d="M 100 12 C 106 24 114 32 118 40 C 124 34 130 30 134 30 C 142 44 146 58 142 72 C 136 86 120 92 100 92 C 80 92 64 86 58 72 C 54 58 58 44 66 30 C 70 30 76 34 82 40 C 86 32 94 24 100 12 Z" fill="#e36846" stroke="#3a332c" stroke-width="4.8"/>
  <path d="M 100 34 C 104 44 112 50 116 60 C 120 72 112 84 100 84 C 88 84 80 72 84 60 C 88 50 96 44 100 34 Z" fill="#f8b195" stroke="#3a332c" stroke-width="3.8"/>
  <path d="M 100 54 C 104 60 108 64 108 70 C 108 78 100 82 95 78 C 90 74 94 64 100 54 Z" fill="#fae39e" stroke="#3a332c" stroke-width="3.2"/>
  <path d="M 70 46 C 64 56 62 66 66 76" fill="none" stroke="#f8b195" stroke-width="3.4"/>
  <path d="M 132 46 C 138 56 140 66 136 76" fill="none" stroke="#e8b84b" stroke-width="3"/>

  <!-- 火の粉 -->
  <path d="M 34 60 C 38 66 36 72 32 74 C 28 70 28 64 34 60 Z" fill="#e8b84b" stroke="#3a332c" stroke-width="3"/>
  <path d="M 168 56 C 172 62 170 68 166 70 C 162 66 162 60 168 56 Z" fill="#e8b84b" stroke="#3a332c" stroke-width="3"/>
  <circle cx="26" cy="98" r="4.2" fill="#e36846" stroke="#3a332c" stroke-width="2.8"/>
  <circle cx="176" cy="92" r="4" fill="#e36846" stroke="#3a332c" stroke-width="2.8"/>
  <circle cx="150" cy="24" r="3.4" fill="#fae39e" stroke="#3a332c" stroke-width="2.4"/>
  <circle cx="46" cy="28" r="3.4" fill="#fae39e" stroke="#3a332c" stroke-width="2.4"/>
</g>`;

/* 失（シツ）: 古文字「失」の骨格（手から玉がするりと落ちる姿）に一致
 * 開いた手から金の玉が落ちる。秩・鉄・迭などのパーツ。 */
window.APP17_V2_RADICALS['失'] = `
<g stroke-linecap="round" stroke-linejoin="round">
  <!-- 手首と手のひら（上から下へ） -->
  <path d="M 66 14 C 76 12 86 16 90 24 C 92 32 94 40 94 46 L 58 46 C 58 38 58 28 60 20 C 62 16 63 15 66 14 Z" fill="#f4dec2" stroke="#3a332c" stroke-width="5"/>
  <path d="M 66 22 C 74 20 82 22 88 28" fill="none" stroke="#e8c9a0" stroke-width="3"/>
  <!-- 指（下へ垂らした4本） -->
  <rect x="44" y="68" width="16" height="52" rx="8" fill="#f4dec2" stroke="#3a332c" stroke-width="4.8"/>
  <rect x="61" y="70" width="17" height="60" rx="8.5" fill="#f4dec2" stroke="#3a332c" stroke-width="4.8"/>
  <rect x="79" y="68" width="16" height="54" rx="8" fill="#f4dec2" stroke="#3a332c" stroke-width="4.8"/>
  <rect x="96" y="62" width="14" height="48" rx="7" fill="#f4dec2" stroke="#3a332c" stroke-width="4.8"/>
  <ellipse cx="52" cy="106" rx="4.6" ry="6" fill="#e8c9a0" stroke="#3a332c" stroke-width="2.2"/>
  <ellipse cx="69.5" cy="116" rx="4.8" ry="6.4" fill="#e8c9a0" stroke="#3a332c" stroke-width="2.2"/>
  <ellipse cx="87" cy="108" rx="4.6" ry="6" fill="#e8c9a0" stroke="#3a332c" stroke-width="2.2"/>
  <ellipse cx="103" cy="98" rx="4" ry="5.2" fill="#e8c9a0" stroke="#3a332c" stroke-width="2.2"/>
  <!-- 親指（右へ張り出す） -->
  <path d="M 92 56 C 104 54 114 60 118 70 C 120 78 114 84 106 82 C 98 80 92 72 90 64 Z" fill="#f4dec2" stroke="#3a332c" stroke-width="4.8"/>
  <path d="M 100 60 C 106 62 110 66 112 70" fill="none" stroke="#e8c9a0" stroke-width="2.8"/>
  <!-- 手のひら -->
  <path d="M 50 42 C 48 52 46 62 48 70 C 52 80 74 82 86 74 C 96 68 96 54 92 42 Z" fill="#f4dec2" stroke="#3a332c" stroke-width="5"/>
  <path d="M 58 52 C 66 48 78 48 86 54" fill="none" stroke="#e8c9a0" stroke-width="3"/>
  <path d="M 56 62 C 62 66 74 66 84 62" fill="none" stroke="#d6b692" stroke-width="2.6"/>

  <!-- 落ちていく金の玉と動きの線 -->
  <path d="M 100 120 C 108 132 114 142 120 152" fill="none" stroke="#fae39e" stroke-width="4.6" stroke-dasharray="7 7"/>
  <path d="M 118 112 C 124 126 130 138 136 148" fill="none" stroke="#e8b84b" stroke-width="3.6" stroke-dasharray="5 7"/>
  <circle cx="132" cy="156" r="17" fill="#e8b84b" stroke="#3a332c" stroke-width="5"/>
  <circle cx="126" cy="150" r="5.4" fill="#fae39e"/>
  <path d="M 120 168 C 128 173 140 172 146 164" fill="none" stroke="#b58524" stroke-width="3.2"/>
  <!-- 地面に落ちたときの小さな粉 -->
  <path d="M 108 184 C 114 178 126 176 134 178 C 144 178 152 182 156 186" fill="none" stroke="#d6b692" stroke-width="3.2"/>
  <circle cx="100" cy="180" r="3.4" fill="#e8b84b" stroke="#3a332c" stroke-width="2.4"/>
  <circle cx="160" cy="178" r="3" fill="#e8b84b" stroke="#3a332c" stroke-width="2.2"/>
</g>`;

/* 未（ミ）: 古文字「未」の骨格（若い枝葉が重なる木）に一致
 * 上部にまだ若い枝葉が重なる木。味・妹・昧などのパーツ。 */
window.APP17_V2_RADICALS['未'] = `
<g stroke-linecap="round" stroke-linejoin="round">
  <!-- 根元の張り出し -->
  <path d="M 88 186 C 76 182 62 176 50 170 C 58 182 74 186 88 186 Z" fill="#9e6d43" stroke="#3a332c" stroke-width="4.4"/>
  <path d="M 112 186 C 124 182 138 176 150 170 C 142 182 126 186 112 186 Z" fill="#9e6d43" stroke="#3a332c" stroke-width="4.4"/>

  <!-- 木の幹 -->
  <path d="M 88 184 C 88 150 88 112 92 70 L 108 70 C 112 112 112 150 112 184 Z" fill="#9e6d43" stroke="#3a332c" stroke-width="5"/>
  <path d="M 95 84 C 94 118 94 150 95 180" fill="none" stroke="#d4ab82" stroke-width="3.4"/>
  <path d="M 106 86 C 107 120 107 152 106 180" fill="none" stroke="#6b4527" stroke-width="3"/>
  <path d="M 100 104 L 100 124 M 98 140 L 98 160" fill="none" stroke="#6b4527" stroke-width="2.2"/>

  <!-- 下の横枝 -->
  <path d="M 40 126 C 70 120 130 120 160 126" fill="none" stroke="#3a332c" stroke-width="18"/>
  <path d="M 40 126 C 70 120 130 120 160 126" fill="none" stroke="#9e6d43" stroke-width="11"/>
  <path d="M 44 122 C 72 116 128 116 156 122" fill="none" stroke="#d4ab82" stroke-width="3"/>
  <path d="M 44 130 C 72 124 128 124 156 130" fill="none" stroke="#6b4527" stroke-width="2.4"/>

  <!-- 上の若い二本の枝 -->
  <path d="M 98 104 C 92 84 80 64 60 44" fill="none" stroke="#3a332c" stroke-width="18"/>
  <path d="M 98 104 C 92 84 80 64 60 44" fill="none" stroke="#9e6d43" stroke-width="11"/>
  <path d="M 92 96 C 86 78 76 62 62 48" fill="none" stroke="#d4ab82" stroke-width="2.8"/>
  <path d="M 102 104 C 108 84 120 64 140 44" fill="none" stroke="#3a332c" stroke-width="18"/>
  <path d="M 102 104 C 108 84 120 64 140 44" fill="none" stroke="#9e6d43" stroke-width="11"/>
  <path d="M 108 96 C 114 78 124 62 138 48" fill="none" stroke="#d4ab82" stroke-width="2.8"/>

  <!-- 上部に重なる若葉 -->
  <path d="M 100 50 C 94 34 82 22 64 16 C 60 32 76 46 100 54 Z" fill="#68a365" stroke="#3a332c" stroke-width="4.4"/>
  <path d="M 96 48 C 86 38 74 28 66 22" fill="none" stroke="#b5dcb0" stroke-width="2.8"/>
  <path d="M 86 40 C 82 36 78 34 74 34 M 92 46 C 88 42 84 40 80 40" fill="none" stroke="#b5dcb0" stroke-width="2"/>
  <path d="M 100 50 C 106 34 118 22 136 16 C 140 32 124 46 100 54 Z" fill="#68a365" stroke="#3a332c" stroke-width="4.4"/>
  <path d="M 104 48 C 114 38 126 28 134 22" fill="none" stroke="#b5dcb0" stroke-width="2.8"/>
  <path d="M 114 40 C 118 36 122 34 126 34 M 108 46 C 112 42 116 40 120 40" fill="none" stroke="#b5dcb0" stroke-width="2"/>

  <path d="M 98 58 C 82 44 64 34 42 32 C 42 48 64 62 98 64 Z" fill="#68a365" stroke="#3a332c" stroke-width="4.4"/>
  <path d="M 92 58 C 78 50 62 42 48 36" fill="none" stroke="#b5dcb0" stroke-width="2.8"/>
  <path d="M 102 58 C 118 44 136 34 158 32 C 158 48 136 62 102 64 Z" fill="#68a365" stroke="#3a332c" stroke-width="4.4"/>
  <path d="M 108 58 C 122 50 138 42 152 36" fill="none" stroke="#b5dcb0" stroke-width="2.8"/>

  <path d="M 66 50 C 50 42 32 42 18 50 C 32 62 52 64 66 58 Z" fill="#68a365" stroke="#3a332c" stroke-width="4.2"/>
  <path d="M 60 52 C 48 48 36 48 26 50" fill="none" stroke="#b5dcb0" stroke-width="2.6"/>
  <path d="M 134 50 C 150 42 168 42 182 50 C 168 62 148 64 134 58 Z" fill="#68a365" stroke="#3a332c" stroke-width="4.2"/>
  <path d="M 140 52 C 152 48 164 48 174 50" fill="none" stroke="#b5dcb0" stroke-width="2.6"/>

  <!-- 枝の先の若い芽 -->
  <circle cx="58" cy="42" r="4.4" fill="#b5dcb0" stroke="#3a332c" stroke-width="2.6"/>
  <circle cx="142" cy="42" r="4.4" fill="#b5dcb0" stroke="#3a332c" stroke-width="2.6"/>
  <circle cx="72" cy="66" r="3.6" fill="#b5dcb0" stroke="#3a332c" stroke-width="2.4"/>
  <circle cx="128" cy="66" r="3.6" fill="#b5dcb0" stroke="#3a332c" stroke-width="2.4"/>
</g>`;

/* 召（ショウ）: 古文字「召」の骨格（上に立つ刀＋下の口＝酒器）に一致
 * 酒器の前で手を添えて招く姿。招・昭・紹・照などのパーツ。 */
window.APP17_V2_RADICALS['召'] = `
<g stroke-linecap="round" stroke-linejoin="round">
  <!-- 差し出した腕（左上から） -->
  <path d="M 28 30 C 48 38 66 48 82 54" fill="none" stroke="#3a332c" stroke-width="30"/>
  <path d="M 28 30 C 48 38 66 48 82 54" fill="none" stroke="#f4dec2" stroke-width="21"/>
  <path d="M 32 27 C 50 34 66 43 80 50" fill="none" stroke="#e8c9a0" stroke-width="4"/>
  <path d="M 32 36 C 50 43 66 52 80 58" fill="none" stroke="#d6b692" stroke-width="2.8"/>
  <!-- そで口（藍） -->
  <path d="M 22 20 C 34 18 46 24 50 34 L 40 50 C 32 44 24 40 16 40 Z" fill="#4d7ea8" stroke="#3a332c" stroke-width="4.8"/>
  <path d="M 26 25 C 34 25 42 30 45 37" fill="none" stroke="#9fc3e0" stroke-width="3"/>

  <!-- 手のひらと招く指 -->
  <g transform="translate(0 9) rotate(-14 104 64)">
    <rect x="78" y="18" width="15" height="46" rx="7.5" fill="#f4dec2" stroke="#3a332c" stroke-width="4.6"/>
    <rect x="95" y="12" width="16" height="52" rx="8" fill="#f4dec2" stroke="#3a332c" stroke-width="4.6"/>
    <rect x="112" y="18" width="15" height="46" rx="7.5" fill="#f4dec2" stroke="#3a332c" stroke-width="4.6"/>
    <rect x="128" y="30" width="13" height="36" rx="6.5" fill="#f4dec2" stroke="#3a332c" stroke-width="4.6"/>
    <ellipse cx="85.5" cy="26" rx="4.4" ry="5.6" fill="#e8c9a0" stroke="#3a332c" stroke-width="2.2"/>
    <ellipse cx="103" cy="20" rx="4.6" ry="6" fill="#e8c9a0" stroke="#3a332c" stroke-width="2.2"/>
    <ellipse cx="119.5" cy="26" rx="4.4" ry="5.6" fill="#e8c9a0" stroke="#3a332c" stroke-width="2.2"/>
    <!-- 親指 -->
    <path d="M 82 64 C 70 64 60 58 56 46 C 53 38 58 30 66 32 C 74 34 84 44 88 54 Z" fill="#f4dec2" stroke="#3a332c" stroke-width="4.8"/>
    <!-- 手のひら -->
    <path d="M 80 52 C 78 40 86 32 100 32 C 114 32 126 40 126 54 C 126 70 116 84 102 86 C 88 84 80 68 80 52 Z" fill="#f4dec2" stroke="#3a332c" stroke-width="5"/>
    <path d="M 88 44 C 96 38 108 38 118 44" fill="none" stroke="#e8c9a0" stroke-width="3"/>
    <path d="M 92 58 C 98 62 108 62 114 58" fill="none" stroke="#d6b692" stroke-width="2.6"/>
  </g>
  <!-- 招く手の動き -->
  <path d="M 146 28 C 158 38 160 54 150 66" fill="none" stroke="#e8b84b" stroke-width="4.6"/>
  <path d="M 160 22 C 174 36 176 56 162 72" fill="none" stroke="#e8b84b" stroke-width="4"/>
  <circle cx="150" cy="20" r="3.4" fill="#e8b84b" stroke="#3a332c" stroke-width="2.4"/>

  <!-- 酒器（金の杯） -->
  <ellipse cx="100" cy="118" rx="46" ry="13" fill="#e8b84b" stroke="#3a332c" stroke-width="5"/>
  <ellipse cx="100" cy="115" rx="38" ry="8" fill="#fae39e" stroke="#3a332c" stroke-width="3.6"/>
  <ellipse cx="100" cy="116" rx="30" ry="5" fill="#9e6d43"/>
  <path d="M 56 122 C 58 146 70 160 88 166 L 112 166 C 130 160 142 146 144 122 C 126 134 74 134 56 122 Z" fill="#e8b84b" stroke="#3a332c" stroke-width="5"/>
  <path d="M 64 134 C 64 146 72 156 82 162" fill="none" stroke="#fae39e" stroke-width="3.4"/>
  <path d="M 136 134 C 136 146 128 156 118 162" fill="none" stroke="#b58524" stroke-width="3"/>
  <path d="M 70 142 C 88 150 112 150 130 142" fill="none" stroke="#e36846" stroke-width="3.4"/>
  <circle cx="86" cy="152" r="3.4" fill="#fae39e"/>
  <circle cx="100" cy="155" r="3.6" fill="#fae39e"/>
  <circle cx="114" cy="152" r="3.4" fill="#fae39e"/>
  <!-- 杯の脚 -->
  <path d="M 84 166 L 116 166 L 122 180 C 112 186 88 186 78 180 Z" fill="#9e6d43" stroke="#3a332c" stroke-width="4.8"/>
  <path d="M 90 173 L 110 173" fill="none" stroke="#d4ab82" stroke-width="3"/>
  <path d="M 84 180 C 94 183 106 183 116 180" fill="none" stroke="#6b4527" stroke-width="2.4"/>
  <!-- 酒のしずく -->
  <path d="M 138 88 C 142 94 142 99 138 101 C 134 99 134 94 138 88 Z" fill="#bce2f2" stroke="#3a332c" stroke-width="3"/>
  <path d="M 60 94 C 63 99 63 103 60 105 C 57 103 57 99 60 94 Z" fill="#bce2f2" stroke="#3a332c" stroke-width="2.8"/>
</g>`;

/* 丙（ヘイ）: 古文字「丙」の骨格（左右対称の魚尾＋火の台）に一致
 * 魚尾を戴き火の燃える台。柄・病・両などのパーツ。 */
window.APP17_V2_RADICALS['丙'] = `
<g stroke-linecap="round" stroke-linejoin="round">
  <!-- 左右対称の魚尾（上の飾り） -->
  <path d="M 100 86 C 74 80 46 64 34 40 C 40 30 52 28 62 34 C 68 22 80 14 92 16 C 96 22 98 30 100 40 C 102 30 104 22 108 16 C 120 14 132 22 138 34 C 148 28 160 30 166 40 C 154 64 126 80 100 86 Z" fill="#9e6d43" stroke="#3a332c" stroke-width="5"/>
  <path d="M 88 26 C 80 32 72 38 64 44 M 112 26 C 120 32 128 38 136 44" fill="none" stroke="#d4ab82" stroke-width="3.4"/>
  <path d="M 50 42 C 60 50 74 58 90 64 M 150 42 C 140 50 126 58 110 64" fill="none" stroke="#6b4527" stroke-width="2.8"/>
  <path d="M 100 46 L 100 78" fill="none" stroke="#6b4527" stroke-width="2.6"/>

  <!-- 台座の上の板 -->
  <path d="M 54 140 C 54 134 60 130 68 130 L 132 130 C 140 130 146 134 146 140 C 146 146 140 150 132 150 L 68 150 C 60 150 54 146 54 140 Z" fill="#9e6d43" stroke="#3a332c" stroke-width="4.8"/>
  <path d="M 66 136 C 86 134 114 134 134 136" fill="none" stroke="#d4ab82" stroke-width="3"/>
  <path d="M 70 146 C 88 148 112 148 130 146" fill="none" stroke="#6b4527" stroke-width="2.8"/>

  <!-- 板の上の炎 -->
  <path d="M 100 70 C 106 82 114 88 118 98 C 122 94 128 94 130 100 C 136 112 132 124 120 130 L 80 130 C 68 124 64 112 70 100 C 72 94 78 94 82 98 C 86 88 94 82 100 70 Z" fill="#e36846" stroke="#3a332c" stroke-width="4.8"/>
  <path d="M 100 84 C 108 94 118 102 120 114 C 122 126 112 132 100 132 C 88 132 78 126 80 114 C 82 102 92 94 100 84 Z" fill="#f8b195" stroke="#3a332c" stroke-width="4"/>
  <path d="M 100 100 C 106 108 110 114 110 122 C 110 128 104 132 98 130 C 90 128 92 116 100 100 Z" fill="#fae39e" stroke="#3a332c" stroke-width="3.4"/>

  <!-- 台座の左右に開く脚 -->
  <path d="M 64 150 L 84 150 L 62 186 L 38 186 Z" fill="#9e6d43" stroke="#3a332c" stroke-width="5"/>
  <path d="M 116 150 L 136 150 L 162 186 L 138 186 Z" fill="#9e6d43" stroke="#3a332c" stroke-width="5"/>
  <path d="M 68 160 L 50 184 M 132 160 L 150 184" fill="none" stroke="#d4ab82" stroke-width="3.2"/>
  <path d="M 80 158 L 62 184 M 120 158 L 138 184" fill="none" stroke="#6b4527" stroke-width="2.6"/>

  <!-- 脚をつなぐ横木 -->
  <path d="M 64 164 L 136 164 L 140 178 L 60 178 Z" fill="#9e6d43" stroke="#3a332c" stroke-width="4.6"/>
  <path d="M 70 168 L 130 168" fill="none" stroke="#d4ab82" stroke-width="2.8"/>
  <path d="M 100 166 L 109 171 L 100 176 L 91 171 Z" fill="#e36846" stroke="#3a332c" stroke-width="2.8"/>

  <!-- 左右に広がる明るい光 -->
  <path d="M 44 118 C 34 114 28 104 30 94" fill="none" stroke="#fae39e" stroke-width="4.4"/>
  <path d="M 156 118 C 166 114 172 104 170 94" fill="none" stroke="#fae39e" stroke-width="4.4"/>
</g>`;

/* 台（ダイ）: 古文字「台」の骨格（上の息＋下の口）に一致
 * 口元から息とことばがのびやかに立ちのぼる姿。始・治・胎・怠などのパーツ。 */
window.APP17_V2_RADICALS['台'] = `
<g stroke-linecap="round" stroke-linejoin="round">
  <!-- 顔（下） -->
  <path d="M 100 110 C 130 110 150 126 150 148 C 150 168 130 184 100 184 C 70 184 50 168 50 148 C 50 126 70 110 100 110 Z" fill="#f4dec2" stroke="#3a332c" stroke-width="5"/>
  <!-- 髪 -->
  <path d="M 52 136 C 50 116 68 100 96 98 C 122 96 146 108 152 128 C 138 118 122 114 104 116 C 84 118 66 126 52 136 Z" fill="#3a332c" stroke="#3a332c" stroke-width="4.6"/>
  <path d="M 70 112 C 78 104 92 100 106 100" fill="none" stroke="#63584d" stroke-width="3"/>
  <!-- 落ち着いた目と眉（図鑑トーン） -->
  <circle cx="84" cy="142" r="2.6" fill="#3a332c"/>
  <circle cx="116" cy="142" r="2.6" fill="#3a332c"/>
  <path d="M 74 133 L 90 133 M 110 133 L 126 133" fill="none" stroke="#3a332c" stroke-width="2.4"/>
  <!-- 開いて話す口 -->
  <path d="M 100 154 C 116 154 124 162 124 170 C 124 178 114 182 100 182 C 86 182 76 178 76 170 C 76 162 84 154 100 154 Z" fill="#2d5478" stroke="#3a332c" stroke-width="4.4"/>
  <path d="M 86 174 C 94 170 108 170 116 174 C 112 181 90 181 86 174 Z" fill="#e88c8c" stroke="#3a332c" stroke-width="3.2"/>

  <!-- 口元から立ちのぼる息（左右の帯） -->
  <path d="M 84 168 C 66 170 50 162 46 146 C 42 130 60 118 56 100 C 52 84 42 76 46 58 C 48 48 56 42 64 38" fill="none" stroke="#3a332c" stroke-width="19"/>
  <path d="M 84 168 C 66 170 50 162 46 146 C 42 130 60 118 56 100 C 52 84 42 76 46 58 C 48 48 56 42 64 38" fill="none" stroke="#bce2f2" stroke-width="11"/>
  <path d="M 118 166 C 134 170 150 162 154 146 C 158 130 140 118 144 100 C 148 84 158 76 154 58 C 152 48 144 42 136 38" fill="none" stroke="#3a332c" stroke-width="19"/>
  <path d="M 118 166 C 134 170 150 162 154 146 C 158 130 140 118 144 100 C 148 84 158 76 154 58 C 152 48 144 42 136 38" fill="none" stroke="#bce2f2" stroke-width="11"/>

  <!-- 中央に立ちのぼる息 -->
  <path d="M 100 152 C 95 132 106 116 100 98 C 96 86 90 80 96 68 C 102 56 113 46 112 30" fill="none" stroke="#3a332c" stroke-width="17"/>
  <path d="M 100 152 C 95 132 106 116 100 98 C 96 86 90 80 96 68 C 102 56 113 46 112 30" fill="none" stroke="#bce2f2" stroke-width="9.5"/>

  <!-- 息の流れの線 -->
  <path d="M 78 160 C 62 160 52 148 50 136 C 48 124 60 116 58 102 C 54 86 46 78 50 60" fill="none" stroke="#4d7ea8" stroke-width="3"/>
  <path d="M 122 158 C 138 158 148 148 150 136 C 152 124 140 116 142 102 C 146 86 154 78 150 60" fill="none" stroke="#4d7ea8" stroke-width="3"/>
  <path d="M 100 144 C 98 130 103 118 100 104 C 96 92 94 84 98 74 C 103 64 110 54 110 40" fill="none" stroke="#4d7ea8" stroke-width="2.8"/>

  <!-- 息の端の渦とことばの泡 -->
  <path d="M 64 36 C 56 28 48 30 46 38 C 46 44 54 46 60 42" fill="none" stroke="#4d7ea8" stroke-width="3.4"/>
  <path d="M 136 36 C 144 28 152 30 154 38 C 154 44 146 46 140 42" fill="none" stroke="#4d7ea8" stroke-width="3.4"/>
  <path d="M 112 30 C 118 22 126 22 128 28 C 128 34 120 36 116 32" fill="none" stroke="#4d7ea8" stroke-width="3.2"/>
  <circle cx="60" cy="22" r="6.4" fill="#bce2f2" stroke="#3a332c" stroke-width="3.4"/>
  <circle cx="150" cy="22" r="5.6" fill="#bce2f2" stroke="#3a332c" stroke-width="3.2"/>
  <circle cx="124" cy="18" r="5" fill="#bce2f2" stroke="#3a332c" stroke-width="3"/>
  <circle cx="88" cy="20" r="4.4" fill="#bce2f2" stroke="#3a332c" stroke-width="2.8"/>
</g>`;

/* ═══ 小2 Step 4 共通部首・音符パーツ群（図鑑トーン） ═══ */

/* 云（ウン・うずまく雲）: 古文字「云」の骨格（上の横たわる雲層＋下の渦巻く雲気）に一致 */
window.APP17_V2_RADICALS['云'] = `
<g stroke-linecap="round" stroke-linejoin="round">
  <!-- 上のたなびく雲層（二本の横帯） -->
  <path d="M 46 34 C 66 26 134 26 154 34 C 162 38 162 48 152 50 C 128 54 72 54 48 50 C 38 48 38 38 46 34 Z" fill="#fdfaf3" stroke="#3a332c" stroke-width="4.8"/>
  <path d="M 56 38 C 82 34 118 34 144 38" fill="none" stroke="#bce2f2" stroke-width="3.6"/>
  <path d="M 30 68 C 58 60 142 60 170 68 C 178 72 178 84 168 86 C 136 92 64 92 32 86 C 22 84 22 72 30 68 Z" fill="#bce2f2" stroke="#3a332c" stroke-width="5"/>
  <path d="M 42 73 C 76 68 124 68 158 73" fill="none" stroke="#fdfaf3" stroke-width="4"/>
  <!-- 下でくるりと渦巻く雲気 -->
  <path d="M 88 86 C 68 104 48 124 44 144 C 40 166 60 182 88 182 C 118 182 146 168 154 146 C 160 128 148 110 128 108 C 110 106 96 118 96 134 C 96 146 106 154 118 152 C 126 150 130 142 126 134 C 122 128 114 128 112 134" fill="none" stroke="#3a332c" stroke-width="26"/>
  <path d="M 88 86 C 68 104 48 124 44 144 C 40 166 60 182 88 182 C 118 182 146 168 154 146 C 160 128 148 110 128 108 C 110 106 96 118 96 134 C 96 146 106 154 118 152 C 126 150 130 142 126 134 C 122 128 114 128 112 134" fill="none" stroke="#fdfaf3" stroke-width="16"/>
  <path d="M 84 96 C 66 112 52 128 49 144 C 47 160 62 174 88 174 C 114 174 138 162 146 144" fill="none" stroke="#bce2f2" stroke-width="4.4"/>
  <path d="M 64 166 C 80 174 108 174 126 164" fill="none" stroke="#5fa8cc" stroke-width="3.2"/>
</g>`;

/* 彗（スイ・ほうき）: 古文字「彗」の骨格（二束の草木の穂を束ねて掃くほうき）に一致 */
window.APP17_V2_RADICALS['彗'] = `
<g stroke-linecap="round" stroke-linejoin="round">
  <!-- 左右二束の草の穂（上へ広がる） -->
  <path d="M 74 110 C 56 84 44 54 38 22 C 52 24 68 38 80 62 C 86 76 88 94 90 110 Z" fill="#d4ab82" stroke="#3a332c" stroke-width="4.8"/>
  <path d="M 126 110 C 144 84 156 54 162 22 C 148 24 132 38 120 62 C 114 76 112 94 110 110 Z" fill="#d4ab82" stroke="#3a332c" stroke-width="4.8"/>
  <!-- 中央の穂束 -->
  <path d="M 82 110 C 76 76 80 42 100 16 C 120 42 124 76 118 110 Z" fill="#e8c9a0" stroke="#3a332c" stroke-width="4.8"/>
  <!-- 草の筋目 -->
  <path d="M 48 34 C 58 58 68 82 78 104 M 62 42 C 70 64 78 84 84 104" fill="none" stroke="#9e6d43" stroke-width="2.8"/>
  <path d="M 152 34 C 142 58 132 82 122 104 M 138 42 C 130 64 122 84 116 104" fill="none" stroke="#9e6d43" stroke-width="2.8"/>
  <path d="M 100 28 L 100 104 M 90 48 L 93 104 M 110 48 L 107 104" fill="none" stroke="#9e6d43" stroke-width="2.6"/>
  <!-- 穂を固く結ぶ縄の帯（横二段） -->
  <rect x="64" y="102" width="72" height="16" rx="6" fill="#9e6d43" stroke="#3a332c" stroke-width="4.6"/>
  <path d="M 72 108 L 128 108" fill="none" stroke="#d4ab82" stroke-width="2.8"/>
  <rect x="70" y="118" width="60" height="14" rx="5" fill="#e8b84b" stroke="#3a332c" stroke-width="4.4"/>
  <path d="M 78 123 L 122 123" fill="none" stroke="#fae39e" stroke-width="2.6"/>
  <!-- ほうきの木の柄 -->
  <path d="M 90 132 L 110 132 L 112 180 C 112 186 106 188 100 188 C 94 188 88 186 88 180 Z" fill="#9e6d43" stroke="#3a332c" stroke-width="4.8"/>
  <path d="M 96 138 L 96 180" fill="none" stroke="#d4ab82" stroke-width="3.2"/>
  <path d="M 105 138 L 105 180" fill="none" stroke="#6b4527" stroke-width="2.4"/>
  <!-- 柄を握る手（右側） -->
  <path d="M 110 138 C 122 138 134 146 134 158 C 134 168 124 176 112 174 L 96 172 C 90 170 90 162 96 160 L 114 160 C 116 154 114 148 108 146 Z" fill="#f4dec2" stroke="#3a332c" stroke-width="4.6"/>
  <path d="M 96 146 L 114 146 M 96 154 L 114 154" fill="none" stroke="#3a332c" stroke-width="3"/>
</g>`;

/* 申（シン・稲妻）: 金文「申」の骨格（くねって斜めに走る稲妻と左右の電光）に一致 */
window.APP17_V2_RADICALS['申'] = `
<g stroke-linecap="round" stroke-linejoin="round">
  <!-- 左右に枝分かれする電光 -->
  <path d="M 92 78 L 56 62 L 32 76 L 56 80 L 78 96 Z" fill="#e8b84b" stroke="#3a332c" stroke-width="4.6"/>
  <path d="M 108 118 L 146 104 L 170 116 L 142 122 L 122 136 Z" fill="#e8b84b" stroke="#3a332c" stroke-width="4.6"/>
  <!-- 稲妻の主幹（上から折れ曲がり下へ貫く） -->
  <path d="M 122 14 L 74 84 L 106 88 L 62 144 L 96 146 L 78 188 L 144 126 L 108 122 L 148 68 L 114 64 Z" fill="#e8b84b" stroke="#3a332c" stroke-width="5"/>
  <!-- 中心の明るい電光芯 -->
  <path d="M 114 34 L 88 76 L 118 80 L 82 132 L 108 136 L 94 166" fill="none" stroke="#fae39e" stroke-width="5"/>
  <path d="M 52 72 L 76 82 M 126 122 L 152 114" fill="none" stroke="#fae39e" stroke-width="3.2"/>
  <path d="M 134 72 L 104 114 M 132 130 L 92 174" fill="none" stroke="#b58524" stroke-width="3"/>
</g>`;

/* 晶（ショウ・星粒群）: 甲骨文「晶」の骨格（夜空に光る複数の丸い星粒）に一致 */
window.APP17_V2_RADICALS['晶'] = `
<g stroke-linecap="round" stroke-linejoin="round">
  <!-- 上の星粒 -->
  <circle cx="100" cy="54" r="32" fill="#e8b84b" stroke="#3a332c" stroke-width="5"/>
  <circle cx="100" cy="54" r="21" fill="#fae39e" stroke="#3a332c" stroke-width="3.4"/>
  <circle cx="94" cy="48" r="7" fill="#fdfaf3"/>
  <path d="M 114 68 C 120 62 122 54 120 46" fill="none" stroke="#b58524" stroke-width="3"/>
  <!-- 左下の星粒 -->
  <circle cx="56" cy="138" r="30" fill="#e8b84b" stroke="#3a332c" stroke-width="5"/>
  <circle cx="56" cy="138" r="19" fill="#fae39e" stroke="#3a332c" stroke-width="3.4"/>
  <circle cx="50" cy="132" r="6.5" fill="#fdfaf3"/>
  <path d="M 68 152 C 74 146 76 138 74 130" fill="none" stroke="#b58524" stroke-width="2.8"/>
  <!-- 右下の星粒 -->
  <circle cx="144" cy="138" r="30" fill="#e8b84b" stroke="#3a332c" stroke-width="5"/>
  <circle cx="144" cy="138" r="19" fill="#fae39e" stroke="#3a332c" stroke-width="3.4"/>
  <circle cx="138" cy="132" r="6.5" fill="#fdfaf3"/>
  <path d="M 156 152 C 162 146 164 138 162 130" fill="none" stroke="#b58524" stroke-width="2.8"/>
  <!-- 周囲の小さな星粒（2つ） -->
  <circle cx="48" cy="70" r="10" fill="#fae39e" stroke="#3a332c" stroke-width="3.8"/>
  <circle cx="152" cy="70" r="10" fill="#fae39e" stroke="#3a332c" stroke-width="3.8"/>
</g>`;

/* 秋虫（甲骨文のイナゴ・コオロギ）: 甲骨文「秋」上部の害虫の骨格（長い触角・胴体・脚）に一致 */
window.APP17_V2_RADICALS['秋虫'] = `
<g stroke-linecap="round" stroke-linejoin="round">
  <!-- 長い二本の触角 -->
  <path d="M 90 50 C 74 30 56 18 36 20" fill="none" stroke="#3a332c" stroke-width="5.2"/>
  <path d="M 110 50 C 126 30 144 18 164 20" fill="none" stroke="#3a332c" stroke-width="5.2"/>
  <!-- 左右の脚（前・中・長い跳躍後ろ脚） -->
  <path d="M 80 78 L 52 68 L 40 82 M 120 78 L 148 68 L 160 82" fill="none" stroke="#3a332c" stroke-width="5.2"/>
  <path d="M 78 106 L 46 106 L 34 124 M 122 106 L 154 106 L 166 124" fill="none" stroke="#3a332c" stroke-width="5.2"/>
  <path d="M 82 130 L 48 118 L 42 162 L 32 178 M 118 130 L 152 118 L 158 162 L 168 178" fill="none" stroke="#3a332c" stroke-width="6"/>
  <path d="M 82 130 L 48 118 L 42 162 M 118 130 L 152 118 L 158 162" fill="none" stroke="#68a365" stroke-width="2.4"/>
  <!-- 腹部（下へ伸びる節のある胴） -->
  <path d="M 80 108 C 76 134 82 162 100 184 C 118 162 124 134 120 108 Z" fill="#9e6d43" stroke="#3a332c" stroke-width="4.8"/>
  <path d="M 83 128 C 94 132 106 132 117 128 M 85 146 C 95 150 105 150 115 146 M 90 162 C 97 165 103 165 110 162" fill="none" stroke="#6b4527" stroke-width="3"/>
  <!-- 背中の翅（はね） -->
  <path d="M 84 84 C 72 108 72 138 86 158 C 94 142 98 114 98 84 Z" fill="#68a365" stroke="#3a332c" stroke-width="4.4"/>
  <path d="M 116 84 C 128 108 128 138 114 158 C 106 142 102 114 102 84 Z" fill="#68a365" stroke="#3a332c" stroke-width="4.4"/>
  <path d="M 84 96 C 80 114 80 130 85 144 M 116 96 C 120 114 120 130 115 144" fill="none" stroke="#b5dcb0" stroke-width="2.8"/>
  <!-- 胸部 -->
  <ellipse cx="100" cy="82" rx="22" ry="18" fill="#68a365" stroke="#3a332c" stroke-width="4.8"/>
  <path d="M 86 78 C 94 72 106 72 114 78" fill="none" stroke="#b5dcb0" stroke-width="3"/>
  <!-- 頭部と複眼 -->
  <ellipse cx="100" cy="54" rx="18" ry="15" fill="#68a365" stroke="#3a332c" stroke-width="4.8"/>
  <circle cx="88" cy="52" r="4.2" fill="#3a332c"/>
  <circle cx="112" cy="52" r="4.2" fill="#3a332c"/>
</g>`;

/* 翟（テキ・長い尾のキジ）: 甲骨文「翟」および現代漢字「曜（日＋羽＋隹）」の骨格（上＝V字に開く2枚の羽根＋下＝左向きに立つ長い尾のキジ）に一致。
 * 「曜」描画時は w:120, h:188（preserveAspectRatio:none、横0.60倍・縦0.94倍）で縦長に拡大されるため、
 * 200x200座標系内で横幅を広め（sx/sy≒1.57）に補正し、表示時に上下とも自然な1:1付近の比率と均一な線幅になるよう配置する。 */
window.APP17_V2_RADICALS['翟'] = `
<g stroke-linecap="round" stroke-linejoin="round">
  <!-- 下半分: 左向きに立つ長い尾のキジ（隹＝鳥に対応・くちばし・冠羽・胴・2本の脚・右下へ伸びる尾羽） -->
  <g transform="translate(22 98) scale(1.12 0.59) translate(-48 -16)">
    <!-- 長く優美な尾羽（右下へ大きく伸びる） -->
    <path d="M 114 108 C 138 124 162 146 182 174 C 164 164 142 152 122 138 C 110 130 104 120 104 112 Z" fill="#e8b84b" stroke="#3a332c" stroke-width="4.4"/>
    <path d="M 122 118 C 142 132 160 148 174 164" fill="none" stroke="#9e6d43" stroke-width="2.8"/>
    <path d="M 136 124 L 130 136 M 150 136 L 144 148 M 162 148 L 156 158" fill="none" stroke="#6b4527" stroke-width="2.5"/>
    <!-- 脚（二本） -->
    <path d="M 86 144 L 84 176 M 84 176 L 72 182 M 84 176 L 94 182" fill="none" stroke="#3a332c" stroke-width="4.6"/>
    <path d="M 106 144 L 108 176 M 108 176 L 98 182 M 108 176 L 120 182" fill="none" stroke="#3a332c" stroke-width="4.6"/>
    <!-- 胴体（丸みのある胸と翼） -->
    <path d="M 70 68 C 56 84 54 112 68 132 C 80 148 106 152 124 136 C 136 124 138 102 124 88 C 112 76 96 74 86 66 Z" fill="#68a365" stroke="#3a332c" stroke-width="4.6"/>
    <path d="M 66 96 C 64 112 70 126 82 136" fill="none" stroke="#b5dcb0" stroke-width="3.4"/>
    <!-- 重なる翼の羽 -->
    <path d="M 80 86 C 96 84 118 92 130 108 C 118 124 96 128 80 118 C 72 110 72 94 80 86 Z" fill="#9e6d43" stroke="#3a332c" stroke-width="4.2"/>
    <path d="M 86 96 C 98 96 110 100 120 108 M 86 108 C 98 108 108 112 116 116" fill="none" stroke="#d4ab82" stroke-width="2.8"/>
    <!-- 首と頭（深い緑） -->
    <path d="M 68 74 C 66 56 68 38 80 30 C 92 24 104 32 104 46 C 104 58 96 68 92 78 Z" fill="#3f7340" stroke="#3a332c" stroke-width="4.4"/>
    <!-- 冠羽（頭に立つ羽根） -->
    <path d="M 92 30 C 100 20 112 16 122 18 C 116 26 106 32 96 36 Z" fill="#e36846" stroke="#3a332c" stroke-width="3.6"/>
    <!-- くちばしと目の周り -->
    <path d="M 70 42 L 48 48 L 70 54 Z" fill="#e8b84b" stroke="#3a332c" stroke-width="4"/>
    <ellipse cx="80" cy="44" rx="8" ry="5.5" fill="#e36846" stroke="#3a332c" stroke-width="2.5"/>
    <circle cx="79" cy="44" r="2.5" fill="#3a332c"/>
  </g>
  <!-- 上半分: 2枚の羽根（小2「羽」イラストを流用し、甲骨文「翟」の上部シルエットに合わせてややV字に開く） -->
  <!-- 右の羽根（奥・和紙白と淡い金茶の風切羽） -->
  <g transform="translate(114 78) scale(1 0.638) rotate(24) translate(-122 -148)">
    <!-- 羽柄（クイル） -->
    <path d="M 122 148 C 124 160 128 170 132 178" fill="none" stroke="#3a332c" stroke-width="6.4"/>
    <path d="M 122 148 C 124 160 128 170 132 178" fill="none" stroke="#fff6e8" stroke-width="2.8"/>
    <!-- 右の羽弁（羽枝の切れ込みつき） -->
    <path d="M 120 148 C 108 134 102 114 102 90 C 103 78 106 66 110 56 L 105 52 C 111 40 120 28 132 24 C 139 22 144 26 145 34 C 146 46 144 62 140 76 L 145 81 C 142 98 137 116 130 134 C 127 141 124 146 120 148 Z" fill="#fff6e8" stroke="#3a332c" stroke-width="4.4"/>
    <!-- 右の羽弁の淡い陰影 -->
    <path d="M 132 28 C 139 30 142 44 139 66 C 136 90 130 116 122 140 C 128 122 132 96 132 68 C 132 48 132 36 132 28 Z" fill="#fae39e" opacity="0.65"/>
    <!-- 右の羽軸 -->
    <path d="M 132 32 C 128 60 124 96 122 148" fill="none" stroke="#3a332c" stroke-width="5.2"/>
    <path d="M 132 32 C 128 60 124 96 122 148" fill="none" stroke="#fff6e8" stroke-width="2.6"/>
    <!-- 右の羽枝の細やかな筋 -->
    <path d="M 129 44 C 122 44 114 48 108 54" fill="none" stroke="#b58524" stroke-width="2.6"/>
    <path d="M 127 64 C 119 64 111 68 105 74" fill="none" stroke="#b58524" stroke-width="2.6"/>
    <path d="M 125 84 C 117 85 110 89 104 95" fill="none" stroke="#b58524" stroke-width="2.6"/>
    <path d="M 124 104 C 117 105 111 110 106 116" fill="none" stroke="#b58524" stroke-width="2.6"/>
    <path d="M 123 122 C 118 124 114 128 111 134" fill="none" stroke="#b58524" stroke-width="2.6"/>
    <path d="M 130 56 C 134 54 138 54 142 56 M 128 80 C 133 78 137 78 141 80 M 126 104 C 130 102 134 102 137 105" fill="none" stroke="#d4ab82" stroke-width="2.4"/>
  </g>
  <!-- 左の羽根（手前・淡い空色と和紙白の軽やかな風切羽） -->
  <g transform="translate(88 79) scale(1 0.638) rotate(-30) translate(-88 -152)">
    <!-- 羽柄（クイル）と付け根の綿羽 -->
    <path d="M 88 152 C 88 163 90 172 93 179" fill="none" stroke="#3a332c" stroke-width="6.2"/>
    <path d="M 88 152 C 88 163 90 172 93 179" fill="none" stroke="#fff6e8" stroke-width="2.6"/>
    <path d="M 87 154 C 80 155 75 159 73 165 M 90 156 C 95 157 99 161 100 166" fill="none" stroke="#9fc3e0" stroke-width="2.4"/>
    <!-- 左の羽弁（羽枝の切れ込みつき） -->
    <path d="M 88 152 C 74 136 66 112 67 86 C 68 74 71 62 76 50 L 71 46 C 78 34 88 26 99 24 C 106 23 111 28 112 37 C 113 50 111 68 107 84 L 112 89 C 109 106 103 124 96 140 C 94 146 91 150 88 152 Z" fill="#e8f5fb" stroke="#3a332c" stroke-width="4.6"/>
    <!-- 左の羽弁の淡空色陰影 -->
    <path d="M 98 28 C 86 34 76 52 72 78 C 69 104 75 128 87 146 C 85 120 87 92 92 64 C 95 48 97 36 98 28 Z" fill="#bce2f2" opacity="0.72"/>
    <!-- 左の羽軸 -->
    <path d="M 100 32 C 95 62 91 100 88 152" fill="none" stroke="#3a332c" stroke-width="5.2"/>
    <path d="M 100 32 C 95 62 91 100 88 152" fill="none" stroke="#fff6e8" stroke-width="2.6"/>
    <!-- 左の羽枝の細やかな筋 -->
    <path d="M 97 46 C 88 46 80 50 74 56" fill="none" stroke="#5fa8cc" stroke-width="2.8"/>
    <path d="M 94 66 C 85 66 76 70 70 76" fill="none" stroke="#5fa8cc" stroke-width="2.8"/>
    <path d="M 92 86 C 83 87 75 91 69 98" fill="none" stroke="#5fa8cc" stroke-width="2.8"/>
    <path d="M 91 106 C 83 108 77 113 72 120" fill="none" stroke="#5fa8cc" stroke-width="2.8"/>
    <path d="M 90 126 C 84 128 79 132 76 138" fill="none" stroke="#5fa8cc" stroke-width="2.8"/>
    <path d="M 98 58 C 102 56 106 56 109 58 M 96 82 C 101 80 105 80 109 82 M 94 106 C 98 104 102 104 105 107" fill="none" stroke="#5fa8cc" stroke-width="2.4"/>
  </g>
</g>`;

/* 斗（ト・柄のついたます）: 小篆「斗」の骨格（穀物を量る枡の器＋長い柄）に一致 */
window.APP17_V2_RADICALS['斗'] = `
<g stroke-linecap="round" stroke-linejoin="round">
  <!-- 長い木の柄（下へ真っ直ぐ伸びる） -->
  <path d="M 118 32 L 136 32 L 138 178 C 138 184 132 188 126 188 C 120 188 116 184 116 178 Z" fill="#9e6d43" stroke="#3a332c" stroke-width="5"/>
  <path d="M 123 42 L 123 178" fill="none" stroke="#d4ab82" stroke-width="3.4"/>
  <path d="M 132 42 L 132 178" fill="none" stroke="#6b4527" stroke-width="2.4"/>
  <!-- 枡を支える横桟 -->
  <path d="M 38 106 L 166 106 C 172 106 174 112 174 116 C 174 122 170 124 166 124 L 38 124 C 32 124 30 120 30 115 C 30 110 34 106 38 106 Z" fill="#9e6d43" stroke="#3a332c" stroke-width="4.6"/>
  <path d="M 44 112 L 160 112" fill="none" stroke="#d4ab82" stroke-width="2.8"/>
  <!-- 四角い木の枡（左上に据えられた量り器） -->
  <path d="M 34 42 L 116 42 L 112 108 L 38 108 Z" fill="#d4ab82" stroke="#3a332c" stroke-width="5"/>
  <!-- 枡の上口と穀物粒 -->
  <path d="M 34 42 L 48 26 L 124 26 L 116 42 Z" fill="#9e6d43" stroke="#3a332c" stroke-width="4.6"/>
  <path d="M 44 38 C 60 28 96 28 112 38 Z" fill="#e8b84b" stroke="#3a332c" stroke-width="3.4"/>
  <circle cx="66" cy="34" r="3" fill="#fae39e"/>
  <circle cx="80" cy="32" r="3" fill="#fae39e"/>
  <circle cx="94" cy="34" r="3" fill="#fae39e"/>
  <!-- 枡の胴の木組みと金具 -->
  <path d="M 42 54 L 108 54 M 44 96 L 106 96" fill="none" stroke="#9e6d43" stroke-width="3"/>
  <path d="M 42 46 L 44 102" fill="none" stroke="#f4dec2" stroke-width="3.4"/>
  <rect x="34" y="68" width="80" height="12" rx="3" fill="#8e9aa3" stroke="#3a332c" stroke-width="3.6"/>
  <path d="M 42 74 L 106 74" fill="none" stroke="#cbd4db" stroke-width="2.4"/>
</g>`;

/* 余（ヨ・屋根と支柱のある小屋）: 甲骨文・小篆「余」の骨格（三角屋根＋中央の柱＋左右の控え柱）に一致 */
window.APP17_V2_RADICALS['余'] = `
<g stroke-linecap="round" stroke-linejoin="round">
  <!-- 中央の太い支柱 -->
  <path d="M 91 58 L 109 58 L 110 180 C 110 186 105 188 100 188 C 95 188 90 186 90 180 Z" fill="#9e6d43" stroke="#3a332c" stroke-width="5"/>
  <path d="M 96 66 L 96 178" fill="none" stroke="#d4ab82" stroke-width="3.4"/>
  <!-- 中段の横梁 -->
  <rect x="46" y="106" width="108" height="16" rx="5" fill="#9e6d43" stroke="#3a332c" stroke-width="4.6"/>
  <path d="M 54 112 L 146 112" fill="none" stroke="#d4ab82" stroke-width="2.8"/>
  <!-- 左右の斜めの控え柱 -->
  <path d="M 76 122 L 50 176 L 64 182 L 88 126 Z" fill="#9e6d43" stroke="#3a332c" stroke-width="4.6"/>
  <path d="M 124 122 L 150 176 L 136 182 L 112 126 Z" fill="#9e6d43" stroke="#3a332c" stroke-width="4.6"/>
  <!-- 茅葺きの大きな三角屋根 -->
  <path d="M 100 16 L 176 86 C 178 92 172 98 164 96 L 100 72 L 36 96 C 28 98 22 92 24 86 Z" fill="#d4ab82" stroke="#3a332c" stroke-width="5.2"/>
  <path d="M 100 28 L 44 82 M 100 32 L 72 78 M 100 32 L 128 78 M 100 28 L 156 82" fill="none" stroke="#9e6d43" stroke-width="3"/>
  <path d="M 98 26 L 38 82" fill="none" stroke="#f4dec2" stroke-width="3.4"/>
  <!-- 棟の結び木 -->
  <circle cx="100" cy="24" r="7" fill="#9e6d43" stroke="#3a332c" stroke-width="4"/>
</g>`;

/* 釆（ハン・獣の足あと）: 金文・小篆「釆」の骨格（肉球と放射状に広がる爪先）に一致 */
window.APP17_V2_RADICALS['釆'] = `
<g stroke-linecap="round" stroke-linejoin="round">
  <!-- 地面の土の円盤 -->
  <ellipse cx="100" cy="108" rx="76" ry="70" fill="#d4ab82" stroke="#3a332c" stroke-width="4.8"/>
  <path d="M 40 94 C 54 60 88 44 128 48" fill="none" stroke="#e8c9a0" stroke-width="3.6"/>
  <!-- 獣の大きな肉球（中央下） -->
  <path d="M 74 116 C 72 98 86 86 100 86 C 114 86 128 98 126 116 C 124 132 134 148 118 156 C 108 160 104 152 100 152 C 96 152 92 160 82 156 C 66 148 76 132 74 116 Z" fill="#6b4527" stroke="#3a332c" stroke-width="4.4"/>
  <path d="M 86 104 C 94 96 106 96 114 104" fill="none" stroke="#9e6d43" stroke-width="3.2"/>
  <!-- 4本の指球と爪あと -->
  <ellipse cx="54" cy="84" rx="13" ry="18" transform="rotate(-24 54 84)" fill="#6b4527" stroke="#3a332c" stroke-width="4.2"/>
  <ellipse cx="84" cy="60" rx="13" ry="19" transform="rotate(-8 84 60)" fill="#6b4527" stroke="#3a332c" stroke-width="4.2"/>
  <ellipse cx="116" cy="60" rx="13" ry="19" transform="rotate(8 116 60)" fill="#6b4527" stroke="#3a332c" stroke-width="4.2"/>
  <ellipse cx="146" cy="84" rx="13" ry="18" transform="rotate(24 146 84)" fill="#6b4527" stroke="#3a332c" stroke-width="4.2"/>
  <!-- 鋭い爪の痕 -->
  <path d="M 46 64 L 40 50 M 82 38 L 80 24 M 118 38 L 120 24 M 154 64 L 160 50" fill="none" stroke="#3a332c" stroke-width="5"/>
</g>`;

/* 儿（ジン・左向きにひざまずく古代の人）: 甲骨文「兄」「儿」の横向きシルエットに一致
 * 頭のない首〜背中・前で添える腕・折り曲げた膝・後ろへ伸びるすねと素足（古代衣）。兄で口の下に配置。 */
window.APP17_V2_RADICALS['儿'] = `
<g stroke-linecap="round" stroke-linejoin="round">
  <!-- 首の付け根（上の「口」などと自然に繋がる位置） -->
  <path d="M 92 16 L 116 16 L 118 34 L 90 34 Z" fill="#f4dec2" stroke="#3a332c" stroke-width="4.6"/>

  <!-- 藍色の古代衣（左向きに少し前傾した背中〜胴） -->
  <path d="M 92 30 C 80 38 76 58 78 86 C 80 104 86 116 94 126 L 130 124 C 136 98 134 62 124 40 C 118 30 106 28 92 30 Z" fill="#4d7ea8" stroke="#3a332c" stroke-width="5"/>
  <!-- 衿（生成り）と背中の陰影 -->
  <path d="M 92 30 L 106 34 L 96 66 L 84 58 C 86 46 88 36 92 30 Z" fill="#fdfaf3" stroke="#3a332c" stroke-width="3.6"/>
  <path d="M 122 48 C 128 70 128 96 124 116" fill="none" stroke="#2d5478" stroke-width="3.4"/>
  <path d="M 88 64 C 86 84 86 102 90 116" fill="none" stroke="#9fc3e0" stroke-width="3.6"/>

  <!-- 前へ差し出して祈る腕と手（左向き） -->
  <path d="M 90 46 C 76 60 64 78 58 94 C 56 102 64 108 72 104 C 82 94 92 80 98 64 Z" fill="#4d7ea8" stroke="#3a332c" stroke-width="4.6"/>
  <path d="M 86 58 C 76 70 68 82 64 94" fill="none" stroke="#9fc3e0" stroke-width="3"/>
  <path d="M 56 94 C 48 96 46 104 52 110 C 58 114 66 110 68 104 C 68 98 62 94 56 94 Z" fill="#f4dec2" stroke="#3a332c" stroke-width="4.2"/>

  <!-- 金の帯 -->
  <path d="M 84 112 C 98 118 116 118 130 112 L 132 126 C 116 132 98 132 82 126 Z" fill="#e8b84b" stroke="#3a332c" stroke-width="4.4"/>
  <path d="M 90 119 C 102 123 114 123 126 119" fill="none" stroke="#fae39e" stroke-width="2.6"/>

  <!-- 左へ折り曲げた膝と後ろへ伸びるすね・衣の裾 -->
  <path d="M 84 126 C 68 134 52 144 48 156 C 46 168 58 176 76 178 C 98 182 122 182 142 178 C 148 176 148 168 142 162 C 130 156 124 148 124 136 C 124 130 126 126 130 124 Z" fill="#4d7ea8" stroke="#3a332c" stroke-width="5"/>
  <path d="M 62 152 C 74 160 94 164 118 164" fill="none" stroke="#9fc3e0" stroke-width="3.4"/>
  <path d="M 60 166 C 82 174 108 176 134 172" fill="none" stroke="#2d5478" stroke-width="3.4"/>

  <!-- 後ろへ伸ばした素足（足先） -->
  <path d="M 136 166 C 144 164 154 166 158 172 C 160 178 154 184 144 184 C 136 184 132 180 132 174 Z" fill="#f4dec2" stroke="#3a332c" stroke-width="4.2"/>
  <path d="M 148 172 C 152 174 154 177 154 180" fill="none" stroke="#3a332c" stroke-width="2.4"/>
</g>`;

/* 彦（ゲン・額の飾り文様）: 金文・小篆「彦」の骨格（額の冠飾り＋下に連なる美しい三筋の文彩）に一致 */
window.APP17_V2_RADICALS['彦'] = `
<g stroke-linecap="round" stroke-linejoin="round">
  <!-- 額に戴く古代の冠飾り（青銅と玉） -->
  <path d="M 52 52 C 66 28 134 28 148 52 L 156 76 C 124 68 76 68 44 76 Z" fill="#e8b84b" stroke="#3a332c" stroke-width="5"/>
  <path d="M 64 48 C 82 36 118 36 136 48" fill="none" stroke="#fae39e" stroke-width="3.4"/>
  <!-- 冠頂の飾り（文） -->
  <path d="M 80 34 L 100 14 L 120 34 Z" fill="#e36846" stroke="#3a332c" stroke-width="4.4"/>
  <circle cx="100" cy="52" r="9" fill="#68a365" stroke="#3a332c" stroke-width="3.6"/>
  <circle cx="98" cy="50" r="3" fill="#b5dcb0"/>
  <!-- 額の縁枠 -->
  <path d="M 48 76 L 152 76 L 146 94 L 54 94 Z" fill="#9e6d43" stroke="#3a332c" stroke-width="4.6"/>
  <path d="M 60 85 L 140 85" fill="none" stroke="#d4ab82" stroke-width="3"/>
  <!-- 美しい三筋の飾り文様（彡） -->
  <path d="M 140 102 C 118 112 92 122 64 128" fill="none" stroke="#3a332c" stroke-width="18"/>
  <path d="M 140 102 C 118 112 92 122 64 128" fill="none" stroke="#e36846" stroke-width="10"/>
  <path d="M 144 128 C 120 140 92 150 62 156" fill="none" stroke="#3a332c" stroke-width="18"/>
  <path d="M 144 128 C 120 140 92 150 62 156" fill="none" stroke="#e8b84b" stroke-width="10"/>
  <path d="M 144 156 C 120 168 92 178 60 184" fill="none" stroke="#3a332c" stroke-width="18"/>
  <path d="M 144 156 C 120 168 92 178 60 184" fill="none" stroke="#5fa8cc" stroke-width="10"/>
</g>`;

/* 骨（コツ・動物の骨）: 甲骨文・小篆「骨」の骨格（関節の組み合わさる骨）に一致 */
window.APP17_V2_RADICALS['骨'] = `
<g stroke-linecap="round" stroke-linejoin="round">
  <!-- 上の関節受け骨 -->
  <path d="M 52 38 C 44 26 56 14 70 20 C 78 24 84 30 100 30 C 116 30 122 24 130 20 C 144 14 156 26 148 38 C 142 46 136 52 134 64 L 66 64 C 64 52 58 46 52 38 Z" fill="#f4dec2" stroke="#3a332c" stroke-width="5"/>
  <path d="M 64 32 C 80 38 120 38 136 32" fill="none" stroke="#fff6e8" stroke-width="3.6"/>
  <path d="M 74 56 L 126 56" fill="none" stroke="#d6b692" stroke-width="3.4"/>
  <!-- 関節のくびれ帯 -->
  <rect x="62" y="64" width="76" height="14" rx="6" fill="#e8d2b4" stroke="#3a332c" stroke-width="4.4"/>
  <!-- 下へ伸びる長い大腿骨（軸と両端の関節頭） -->
  <path d="M 76 78 C 66 84 64 96 74 104 C 82 110 84 128 82 146 C 72 152 62 162 66 174 C 70 186 88 188 98 176 C 102 172 102 172 106 176 C 116 188 134 186 138 174 C 142 162 132 152 122 146 C 120 128 122 110 130 104 C 140 96 138 84 128 78 Z" fill="#fdfaf3" stroke="#3a332c" stroke-width="5"/>
  <path d="M 90 92 C 92 116 92 142 88 164" fill="none" stroke="#ffffff" stroke-width="4"/>
  <path d="M 114 96 C 112 118 112 140 116 160" fill="none" stroke="#d6b692" stroke-width="3.6"/>
</g>`;

/* 豊（レイ・礼器に供物を盛った形）: 金文・小篆「豊」の骨格（供物の玉と穀穂＋高坏の礼器「豆」）に一致 */
window.APP17_V2_RADICALS['豊'] = `
<g stroke-linecap="round" stroke-linejoin="round">
  <!-- 礼器に盛られた二対の玉飾り（翡翠の環と穀穂） -->
  <path d="M 66 26 C 62 44 64 68 70 86 L 84 86 C 82 68 82 44 82 26 Z" fill="#68a365" stroke="#3a332c" stroke-width="4.6"/>
  <path d="M 118 26 C 118 44 118 68 116 86 L 130 86 C 136 68 138 44 134 26 Z" fill="#68a365" stroke="#3a332c" stroke-width="4.6"/>
  <ellipse cx="74" cy="40" rx="18" ry="8" fill="#68a365" stroke="#3a332c" stroke-width="4"/>
  <ellipse cx="126" cy="40" rx="18" ry="8" fill="#68a365" stroke="#3a332c" stroke-width="4"/>
  <ellipse cx="74" cy="62" rx="18" ry="8" fill="#b5dcb0" stroke="#3a332c" stroke-width="4"/>
  <ellipse cx="126" cy="62" rx="18" ry="8" fill="#b5dcb0" stroke="#3a332c" stroke-width="4"/>
  <!-- 中央の穀穂（金） -->
  <path d="M 100 18 C 108 32 110 56 104 86 L 96 86 C 90 56 92 32 100 18 Z" fill="#e8b84b" stroke="#3a332c" stroke-width="4.4"/>
  <path d="M 100 28 L 100 78" fill="none" stroke="#fae39e" stroke-width="2.8"/>
  <!-- 礼器の鉢（高坏の上部） -->
  <path d="M 40 86 L 160 86 L 154 102 C 150 124 130 136 100 136 C 70 136 50 124 46 102 Z" fill="#e8b84b" stroke="#3a332c" stroke-width="5"/>
  <path d="M 48 94 L 152 94" fill="none" stroke="#fae39e" stroke-width="3.6"/>
  <path d="M 58 112 L 70 120 L 82 112 L 94 120 L 106 112 L 118 120 L 130 112 L 142 120" fill="none" stroke="#b58524" stroke-width="3"/>
  <!-- 礼器の脚と台座 -->
  <path d="M 86 136 L 114 136 L 118 164 L 82 164 Z" fill="#9e6d43" stroke="#3a332c" stroke-width="4.8"/>
  <path d="M 58 164 L 142 164 C 148 164 152 170 150 178 C 148 184 142 186 134 186 L 66 186 C 58 186 52 184 50 178 C 48 170 52 164 58 164 Z" fill="#9e6d43" stroke="#3a332c" stroke-width="5"/>
  <path d="M 66 172 L 134 172" fill="none" stroke="#d4ab82" stroke-width="3.2"/>
</g>`;

/* 卩（セツ・ひざまずく人）: 甲骨文・小篆「卩」の骨格（左向きにひざまずく横姿の人）に一致 */
window.APP17_V2_RADICALS['卩'] = `
<g stroke-linecap="round" stroke-linejoin="round">
  <!-- 頭部と髷（左向き） -->
  <circle cx="112" cy="30" r="8" fill="#3a332c"/>
  <path d="M 82 32 C 84 20 98 16 108 22 C 116 28 116 44 110 54 C 104 62 92 64 84 58 C 78 54 78 46 76 42 C 74 38 78 34 82 32 Z" fill="#f4dec2" stroke="#3a332c" stroke-width="4.8"/>
  <path d="M 82 32 C 86 20 102 16 112 24 C 116 30 116 40 112 46 C 106 36 94 32 82 32 Z" fill="#3a332c"/>
  <circle cx="88" cy="40" r="2.2" fill="#3a332c"/>
  <path d="M 83 52 L 89 52" fill="none" stroke="#3a332c" stroke-width="2.2"/>
  <!-- 藍の古代衣（胴と背中） -->
  <path d="M 86 64 C 76 70 72 86 74 106 C 76 122 82 134 88 142 L 122 142 C 126 124 126 98 120 80 C 116 68 106 62 96 62 Z" fill="#4d7ea8" stroke="#3a332c" stroke-width="5"/>
  <path d="M 82 78 C 80 96 80 114 84 130" fill="none" stroke="#9fc3e0" stroke-width="3.6"/>
  <!-- 前に添えた腕と手 -->
  <path d="M 86 74 C 74 86 64 100 62 114 C 60 122 68 126 76 122 C 84 114 92 100 96 86 Z" fill="#4d7ea8" stroke="#3a332c" stroke-width="4.6"/>
  <circle cx="64" cy="118" r="6" fill="#f4dec2" stroke="#3a332c" stroke-width="4"/>
  <!-- 帯 -->
  <path d="M 78 130 C 92 136 108 136 122 130 L 124 142 C 108 148 92 148 78 142 Z" fill="#e8b84b" stroke="#3a332c" stroke-width="4.2"/>
  <!-- 折り畳んでひざまずく脚と素足 -->
  <path d="M 78 142 C 62 148 56 162 64 174 C 74 184 98 186 124 182 C 134 180 136 172 128 166 C 118 160 114 152 116 142 Z" fill="#4d7ea8" stroke="#3a332c" stroke-width="5"/>
  <path d="M 72 164 C 86 170 104 172 120 170" fill="none" stroke="#2d5478" stroke-width="3.2"/>
  <ellipse cx="130" cy="176" rx="8.5" ry="5" fill="#f4dec2" stroke="#3a332c" stroke-width="4"/>
</g>`;

/* 开（ケイ・平らな台・枠）: 小篆「开」の骨格（二本の水平の横木＋二本の縦脚の枠台）に一致 */
window.APP17_V2_RADICALS['开'] = `
<g stroke-linecap="round" stroke-linejoin="round">
  <!-- 左右の縦脚 -->
  <path d="M 60 36 L 78 36 L 76 178 C 76 184 70 186 64 186 C 58 186 54 182 54 176 Z" fill="#9e6d43" stroke="#3a332c" stroke-width="5"/>
  <path d="M 65 44 L 64 176" fill="none" stroke="#d4ab82" stroke-width="3.4"/>
  <path d="M 122 36 L 140 36 L 142 178 C 142 184 136 186 130 186 C 124 186 120 182 120 176 Z" fill="#9e6d43" stroke="#3a332c" stroke-width="5"/>
  <path d="M 127 44 L 128 176" fill="none" stroke="#d4ab82" stroke-width="3.4"/>
  <!-- 上段の平らな横板 -->
  <rect x="34" y="34" width="132" height="22" rx="6" fill="#d4ab82" stroke="#3a332c" stroke-width="5"/>
  <path d="M 44 42 L 156 42" fill="none" stroke="#f4dec2" stroke-width="3.6"/>
  <path d="M 44 50 L 156 50" fill="none" stroke="#9e6d43" stroke-width="2.6"/>
  <!-- 中段の横桟 -->
  <rect x="24" y="96" width="152" height="22" rx="6" fill="#d4ab82" stroke="#3a332c" stroke-width="5"/>
  <path d="M 36 104 L 164 104" fill="none" stroke="#f4dec2" stroke-width="3.6"/>
  <path d="M 36 112 L 164 112" fill="none" stroke="#9e6d43" stroke-width="2.6"/>
  <!-- ほぞ留め金具（4箇所） -->
  <circle cx="68" cy="45" r="4.5" fill="#8e9aa3" stroke="#3a332c" stroke-width="2.8"/>
  <circle cx="132" cy="45" r="4.5" fill="#8e9aa3" stroke="#3a332c" stroke-width="2.8"/>
  <circle cx="68" cy="107" r="4.5" fill="#8e9aa3" stroke="#3a332c" stroke-width="2.8"/>
  <circle cx="132" cy="107" r="4.5" fill="#8e9aa3" stroke="#3a332c" stroke-width="2.8"/>
</g>`;

/* 囟（シン・頭蓋骨・ひよめき）: 小篆「囟」の骨格（丸い頭蓋骨と頭頂の十字縫合線）に一致 */
window.APP17_V2_RADICALS['囟'] = `
<g stroke-linecap="round" stroke-linejoin="round">
  <!-- 頭蓋骨の丸い輪郭（頭頂〜こめかみ〜顎の骨） -->
  <path d="M 100 22 C 138 22 164 52 164 94 C 164 134 140 166 114 176 L 86 176 C 60 166 36 134 36 94 C 36 52 62 22 100 22 Z" fill="#f4dec2" stroke="#3a332c" stroke-width="5.2"/>
  <!-- 頭蓋骨の内側の淡い骨面ハイライト -->
  <path d="M 52 84 C 54 54 74 34 100 32 C 122 32 142 46 148 70" fill="none" stroke="#fdfaf3" stroke-width="5"/>
  <path d="M 150 108 C 146 136 130 158 108 168" fill="none" stroke="#d6b692" stroke-width="4.4"/>
  <!-- 頭頂のひよめき（やわらかな大泉門） -->
  <path d="M 100 60 L 122 86 L 100 112 L 78 86 Z" fill="#e8c9a0" stroke="#3a332c" stroke-width="3.6"/>
  <!-- 頭蓋骨の自然なギザギザ縫合線（十字に交わる） -->
  <path d="M 100 26 L 97 38 L 103 48 L 100 60" fill="none" stroke="#6b4527" stroke-width="3.4"/>
  <path d="M 100 112 L 96 126 L 104 140 L 98 154 L 100 172" fill="none" stroke="#6b4527" stroke-width="3.4"/>
  <path d="M 40 90 L 54 85 L 66 91 L 78 86" fill="none" stroke="#6b4527" stroke-width="3.4"/>
  <path d="M 122 86 L 134 91 L 146 85 L 160 90" fill="none" stroke="#6b4527" stroke-width="3.4"/>
  <!-- 下部のこめかみ・骨のくぼみ -->
  <path d="M 70 152 C 80 160 120 160 130 152" fill="none" stroke="#d6b692" stroke-width="3.4"/>
</g>`;

/* 己（キ・折れ曲がってほどける一筋の撚り糸・紐）: 小篆「己」のなめらかな曲線に一致
 * 木綿・麻の自然な繊維感のある一筋の撚り糸・紐。記で使用。 */
window.APP17_V2_RADICALS['己'] = `
<g stroke-linecap="round" stroke-linejoin="round">
  <!-- 小篆「己」のなめらかなS字曲線に沿う太い麻・木綿の撚り糸（外枠→本体） -->
  <path d="M 52 34 C 78 26 116 26 134 32 C 148 38 150 64 136 74 C 120 84 82 82 64 90 C 48 98 48 124 66 134 C 92 146 128 148 154 172" fill="none" stroke="#3a332c" stroke-width="24"/>
  <path d="M 52 34 C 78 26 116 26 134 32 C 148 38 150 64 136 74 C 120 84 82 82 64 90 C 48 98 48 124 66 134 C 92 146 128 148 154 172" fill="none" stroke="#e8c9a0" stroke-width="15"/>
  <!-- 撚り糸の明暗と自然な繊維感 -->
  <path d="M 56 30 C 80 23 114 23 132 29 C 144 35 144 58 132 68 C 116 78 80 76 62 85 C 48 93 48 118 66 128 C 92 140 126 142 152 166" fill="none" stroke="#fdfaf3" stroke-width="3.6"/>
  <!-- 斜めの撚り目（ツイスト模様） -->
  <path d="M 68 24 L 62 39 M 86 22 L 80 37 M 106 22 L 100 37 M 126 24 L 118 39
           M 148 44 L 135 54 M 144 66 L 128 70 M 114 74 L 106 88 M 94 76 L 86 90 M 74 79 L 68 94
           M 54 102 L 66 114 M 64 126 L 76 138 M 88 134 L 94 148 M 110 140 L 114 154 M 132 148 L 134 162"
        fill="none" stroke="#9e6d43" stroke-width="3"/>
  <!-- 左上のほどけた糸先（数本の細い麻繊維） -->
  <path d="M 48 34 C 36 28 28 24 22 24 M 48 36 C 36 36 28 38 20 42 M 50 40 C 38 46 32 50 26 56" fill="none" stroke="#9e6d43" stroke-width="3.6"/>
  <path d="M 46 34 C 36 28 28 25 22 25 M 46 36 C 36 36 28 39 22 42" fill="none" stroke="#f4dec2" stroke-width="1.8"/>
  <!-- 右下のほどけて広がる糸先（麻の繊維束） -->
  <path d="M 154 172 C 162 174 172 172 180 166 M 154 174 C 164 178 174 180 182 180 M 150 176 C 156 182 162 186 170 188" fill="none" stroke="#9e6d43" stroke-width="3.6"/>
  <path d="M 154 172 C 162 174 172 172 178 168 M 154 174 C 164 178 172 180 180 180" fill="none" stroke="#f4dec2" stroke-width="1.8"/>
</g>`;

/* 賣（バイ・差し出す品物と編み網と貝貨）: 小篆「賣」の骨格（上＝出〔差し出す品物・器〕＋中＝网〔編み網〕＋下＝タカラガイ）に一致 */
window.APP17_V2_RADICALS['賣'] = `
<g stroke-linecap="round" stroke-linejoin="round">
  <!-- 上段（出）: 受け鉢から差し出す品物（中央の穀穂と左右の品物） -->
  <path d="M 100 14 C 107 24 109 36 106 48 L 94 48 C 91 36 93 24 100 14 Z" fill="#e8b84b" stroke="#3a332c" stroke-width="4"/>
  <path d="M 64 22 C 74 26 80 36 82 48 L 68 48 C 62 38 60 28 64 22 Z" fill="#68a365" stroke="#3a332c" stroke-width="4"/>
  <path d="M 136 22 C 126 26 120 36 118 48 L 132 48 C 138 38 140 28 136 22 Z" fill="#68a365" stroke="#3a332c" stroke-width="4"/>
  <path d="M 52 46 L 148 46 L 142 58 L 58 58 Z" fill="#9e6d43" stroke="#3a332c" stroke-width="4.2"/>
  <path d="M 62 52 L 138 52" fill="none" stroke="#d4ab82" stroke-width="2.6"/>

  <!-- 中段（网）: 麻縄と竹枠の編み網 -->
  <rect x="34" y="58" width="132" height="38" rx="8" fill="#d4ab82" stroke="#3a332c" stroke-width="4.6"/>
  <path d="M 44 68 L 156 68 M 44 82 L 156 82" fill="none" stroke="#9e6d43" stroke-width="2.6"/>
  <path d="M 58 58 L 58 96 M 86 58 L 86 96 M 114 58 L 114 96 M 142 58 L 142 96" fill="none" stroke="#6b4527" stroke-width="3"/>
  <path d="M 44 62 L 66 94 M 72 62 L 94 94 M 102 62 L 124 94 M 130 62 L 152 94" fill="none" stroke="#f4dec2" stroke-width="2" opacity="0.7"/>

  <!-- 下段（貝）: 縦に裂け目と横の歯筋のある明確なタカラガイ（小1の貝と同系） -->
  <!-- 貝の下の二脚（甲骨文・小篆の裾） -->
  <path d="M 80 168 L 62 186 M 120 168 L 138 186" fill="none" stroke="#3a332c" stroke-width="6.5"/>
  <!-- タカラガイの縦長本体（上にくびれ・丸みのある縦卵形） -->
  <path d="M 100 100 C 93 95 84 96 76 102 C 62 112 56 128 58 144 C 60 162 74 174 92 178 C 96 180 100 177 100 172 C 100 177 104 180 108 178 C 126 174 140 162 142 144 C 144 128 138 112 124 102 C 116 96 107 95 100 100 Z" fill="#fff6e8" stroke="#3a332c" stroke-width="5"/>
  <!-- 貝殻内側のやわらかな縞と立体感 -->
  <path d="M 82 108 C 70 120 68 138 74 156 C 78 166 86 172 94 174" fill="none" stroke="#d6b692" stroke-width="6.5"/>
  <path d="M 118 108 C 130 120 132 138 126 156 C 122 166 114 172 106 174" fill="none" stroke="#d6b692" stroke-width="6.5"/>
  <path d="M 78 114 C 70 126 69 140 74 154 M 122 114 C 130 126 131 140 126 154" fill="none" stroke="#9e6d43" stroke-width="2.4"/>
  <!-- タカラガイ中央の縦裂け目と横の歯筋 -->
  <path d="M 100 106 C 106 124 106 150 100 170 C 94 150 94 124 100 106 Z" fill="#6b4527" stroke="#3a332c" stroke-width="4"/>
  <path d="M 92 120 L 108 120 M 90 132 L 110 132 M 90 144 L 110 144 M 92 156 L 108 156" fill="none" stroke="#fff6e8" stroke-width="3"/>
</g>`;

/* 具（グ・両手で捧げ持つ青銅の鼎）: 小篆「具」の骨格（丸みと耳・脚のある古代の青銅器〔鼎〕＋下から捧げる両手〔廾〕）に一致 */
window.APP17_V2_RADICALS['具'] = `
<g stroke-linecap="round" stroke-linejoin="round">
  <!-- 鼎（かなえ）の一対の丸い耳（上縁左右） -->
  <path d="M 60 44 C 58 24 68 16 78 18 C 86 20 88 32 86 44 Z" fill="#e8b84b" stroke="#3a332c" stroke-width="4.6"/>
  <circle cx="74" cy="31" r="5" fill="#fdfaf3" stroke="#3a332c" stroke-width="3"/>
  <path d="M 140 44 C 142 24 132 16 122 18 C 114 20 112 32 114 44 Z" fill="#e8b84b" stroke="#3a332c" stroke-width="4.6"/>
  <circle cx="126" cy="31" r="5" fill="#fdfaf3" stroke="#3a332c" stroke-width="3"/>

  <!-- 鼎のどっしりした三脚（左右と奥） -->
  <path d="M 94 102 L 106 102 L 105 126 L 95 126 Z" fill="#6b4527" stroke="#3a332c" stroke-width="4"/>
  <path d="M 66 96 L 82 100 L 76 130 C 74 136 62 136 62 128 Z" fill="#9e6d43" stroke="#3a332c" stroke-width="4.6"/>
  <path d="M 134 96 L 118 100 L 124 130 C 126 136 138 136 138 128 Z" fill="#9e6d43" stroke="#3a332c" stroke-width="4.6"/>

  <!-- 古代の青銅器（鼎）の丸い胴体 -->
  <path d="M 50 48 C 50 40 72 36 100 36 C 128 36 150 40 150 48 L 146 78 C 142 100 124 112 100 112 C 76 112 58 100 54 78 Z" fill="#d4ab82" stroke="#3a332c" stroke-width="5"/>
  <!-- 胴の丸みハイライト・陰影 -->
  <path d="M 62 62 C 62 80 68 94 82 102" fill="none" stroke="#f4dec2" stroke-width="3.8"/>
  <path d="M 138 62 C 138 80 132 94 118 102" fill="none" stroke="#9e6d43" stroke-width="3.4"/>
  <!-- 青銅器の緑青と金の古代雷文帯 -->
  <path d="M 54 68 C 76 76 124 76 146 68 L 144 88 C 122 96 78 96 56 88 Z" fill="#68a365" stroke="#3a332c" stroke-width="4"/>
  <path d="M 64 78 L 74 72 L 84 82 L 94 72 L 106 82 L 116 72 L 126 82 L 136 76" fill="none" stroke="#e8b84b" stroke-width="2.8"/>
  <!-- 鼎の上縁リムと内側の口 -->
  <ellipse cx="100" cy="48" rx="50" ry="12" fill="#e8b84b" stroke="#3a332c" stroke-width="4.6"/>
  <ellipse cx="100" cy="48" rx="38" ry="7" fill="#5d422c" stroke="#3a332c" stroke-width="3"/>

  <!-- 下から鼎をしっかり捧げ持つ両手（廾） -->
  <!-- 左手（藍の袖口＋親指と指で支える手） -->
  <path d="M 32 166 L 56 156 L 68 184 L 40 186 Z" fill="#4d7ea8" stroke="#3a332c" stroke-width="4.4"/>
  <path d="M 46 160 C 44 146 48 132 58 124 C 64 120 72 124 72 132 L 72 140 C 78 134 86 136 88 144 C 90 154 82 166 70 172 L 56 174 Z" fill="#f4dec2" stroke="#3a332c" stroke-width="4.6"/>
  <path d="M 56 130 L 62 152 M 66 128 L 70 152 M 76 138 L 76 156" fill="none" stroke="#3a332c" stroke-width="2.8"/>

  <!-- 右手（藍の袖口＋親指と指で支える手） -->
  <path d="M 168 166 L 144 156 L 132 184 L 160 186 Z" fill="#4d7ea8" stroke="#3a332c" stroke-width="4.4"/>
  <path d="M 154 160 C 156 146 152 132 142 124 C 136 120 128 124 128 132 L 128 140 C 122 134 114 136 112 144 C 110 154 118 166 130 172 L 144 174 Z" fill="#f4dec2" stroke="#3a332c" stroke-width="4.6"/>
  <path d="M 144 130 L 138 152 M 134 128 L 130 152 M 124 138 L 124 156" fill="none" stroke="#3a332c" stroke-width="2.8"/>
</g>`;

/* 豕（シ・豚の横姿）: 甲骨文・小篆「豕」の骨格（鼻・耳・丸い胴・四脚・短い尾）に一致 */
window.APP17_V2_RADICALS['豕'] = `
<g stroke-linecap="round" stroke-linejoin="round">
  <!-- 奥の二脚 -->
  <path d="M 74 134 L 68 176 L 80 176 L 88 136 Z" fill="#6b4527" stroke="#3a332c" stroke-width="4.4"/>
  <path d="M 122 134 L 128 176 L 140 176 L 136 136 Z" fill="#6b4527" stroke="#3a332c" stroke-width="4.4"/>
  <!-- 短い尾 -->
  <path d="M 164 96 C 176 92 182 102 174 112 C 168 118 162 114 160 108" fill="none" stroke="#3a332c" stroke-width="5"/>
  <!-- 胴体（どっしりした茶褐色の古代家畜豚） -->
  <path d="M 52 84 C 60 60 88 50 120 52 C 148 54 166 72 166 100 C 166 126 148 142 118 144 C 86 146 60 136 52 116 Z" fill="#9e6d43" stroke="#3a332c" stroke-width="5"/>
  <path d="M 76 64 C 98 58 126 58 146 68" fill="none" stroke="#d4ab82" stroke-width="4"/>
  <path d="M 70 132 C 96 138 126 138 148 130" fill="none" stroke="#6b4527" stroke-width="3.6"/>
  <!-- 手前の二脚 -->
  <path d="M 62 126 L 56 178 L 70 178 L 78 130 Z" fill="#9e6d43" stroke="#3a332c" stroke-width="4.6"/>
  <path d="M 134 126 L 142 178 L 156 178 L 148 126 Z" fill="#9e6d43" stroke="#3a332c" stroke-width="4.6"/>
  <!-- 頭部と突き出た鼻 -->
  <path d="M 64 72 C 48 70 36 80 28 94 L 22 100 C 20 108 26 116 34 116 L 56 118 C 66 118 74 106 74 92 Z" fill="#9e6d43" stroke="#3a332c" stroke-width="4.8"/>
  <ellipse cx="26" cy="106" rx="5.5" ry="9" fill="#d4ab82" stroke="#3a332c" stroke-width="3.6"/>
  <!-- 垂れた耳と自然な目 -->
  <path d="M 60 72 C 62 56 76 52 84 62 C 84 74 74 82 62 82 Z" fill="#6b4527" stroke="#3a332c" stroke-width="4.2"/>
  <circle cx="48" cy="92" r="2.8" fill="#3a332c"/>
</g>`;

/* 至（シ・矢が地面に突き刺さる形）: 甲骨文・小篆「至」の骨格（下向きに飛来し地面へ刺さる矢）に一致 */
window.APP17_V2_RADICALS['至'] = `
<g stroke-linecap="round" stroke-linejoin="round">
  <!-- 下の厚い地面（横一文字の土層） -->
  <path d="M 24 166 C 24 158 30 154 40 154 L 160 154 C 170 154 176 158 176 166 L 176 178 C 176 184 170 188 160 188 L 40 188 C 30 188 24 184 24 178 Z" fill="#9e6d43" stroke="#3a332c" stroke-width="5"/>
  <path d="M 38 162 L 162 162" fill="none" stroke="#d4ab82" stroke-width="3.4"/>
  <!-- 突き刺さった矢の軸 -->
  <path d="M 94 26 L 106 26 L 106 142 L 94 142 Z" fill="#d4ab82" stroke="#3a332c" stroke-width="4.8"/>
  <path d="M 98 34 L 98 134" fill="none" stroke="#f4dec2" stroke-width="2.8"/>
  <!-- 上部の矢羽根（左右） -->
  <path d="M 94 28 L 58 14 L 54 34 L 94 52 Z" fill="#e36846" stroke="#3a332c" stroke-width="4.4"/>
  <path d="M 106 28 L 142 14 L 146 34 L 106 52 Z" fill="#e36846" stroke="#3a332c" stroke-width="4.4"/>
  <path d="M 62 24 L 88 36 M 138 24 L 112 36" fill="none" stroke="#f8b195" stroke-width="2.6"/>
  <!-- 中段の横羽飾り（小篆の膨らみに呼応） -->
  <path d="M 68 88 C 82 78 118 78 132 88 C 122 104 110 112 100 112 C 90 112 78 104 68 88 Z" fill="#e8b84b" stroke="#3a332c" stroke-width="4.4"/>
  <path d="M 80 90 C 90 84 110 84 120 90" fill="none" stroke="#fae39e" stroke-width="2.8"/>
  <!-- 地面に深く刺さる青銅のやじり -->
  <path d="M 78 124 L 122 124 L 100 166 Z" fill="#8e9aa3" stroke="#3a332c" stroke-width="4.8"/>
  <path d="M 90 130 L 98 152" fill="none" stroke="#cbd4db" stroke-width="3.2"/>
</g>`;

/* 或（コク・戈と城壁の口）: 金文・小篆「或」の骨格（左の城壁の町「口」＋右の武器「戈」＋下の境界線）に一致 */
window.APP17_V2_RADICALS['或'] = `
<g stroke-linecap="round" stroke-linejoin="round">
  <!-- 下の境界線（守るべき土地の土台） -->
  <rect x="24" y="156" width="84" height="18" rx="6" fill="#9e6d43" stroke="#3a332c" stroke-width="4.6"/>
  <path d="M 34 162 L 98 162" fill="none" stroke="#d4ab82" stroke-width="2.8"/>
  <!-- 左の城壁で囲まれた町（口） -->
  <path d="M 32 76 L 94 76 C 100 76 104 80 104 86 L 104 134 C 104 140 100 144 94 144 L 32 144 C 26 144 22 140 22 134 L 22 86 C 22 80 26 76 32 76 Z
           M 42 94 L 42 126 L 84 126 L 84 94 Z"
        fill="#8e9aa3" fill-rule="evenodd" stroke="#3a332c" stroke-width="4.6"/>
  <path d="M 34 82 L 88 82" fill="none" stroke="#cbd4db" stroke-width="3"/>
  <path d="M 52 76 L 52 94 M 76 76 L 76 94 M 52 126 L 52 144 M 76 126 L 76 144" fill="none" stroke="#5d6870" stroke-width="2.4"/>
  <!-- 右の武器・戈（ほこ：長い木の柄と横刃） -->
  <path d="M 118 20 C 122 18 130 18 134 24 C 138 66 144 122 162 174 C 164 182 154 186 148 180 C 132 132 122 76 118 20 Z" fill="#9e6d43" stroke="#3a332c" stroke-width="4.8"/>
  <path d="M 124 30 C 128 72 136 124 150 170" fill="none" stroke="#d4ab82" stroke-width="3"/>
  <!-- 青銅の横刃（左へ突き出す鋭い刃） -->
  <path d="M 128 42 L 62 46 L 84 62 L 154 58 L 152 40 Z" fill="#8e9aa3" stroke="#3a332c" stroke-width="4.6"/>
  <path d="M 78 48 L 144 45" fill="none" stroke="#cbd4db" stroke-width="3"/>
  <!-- 刃を柄に留める金の帯と房 -->
  <rect x="116" y="38" width="22" height="24" rx="4" fill="#e8b84b" stroke="#3a332c" stroke-width="3.8"/>
  <path d="M 152 46 L 172 64 L 160 72 L 144 58 Z" fill="#e36846" stroke="#3a332c" stroke-width="3.6"/>
</g>`;

/* 氏（シ・傾いた根・刃具）: 甲骨文・小篆「氏」の骨格（しなやかに傾き曲がる根と刃先）に一致 */
window.APP17_V2_RADICALS['氏'] = `
<g stroke-linecap="round" stroke-linejoin="round">
  <!-- 上から左へしなやかに曲がり下りる主幹（傾いた根・刃の背） -->
  <path d="M 136 22 C 110 26 78 36 60 54 C 52 62 48 76 50 96 L 54 158 C 56 172 64 176 74 170 L 114 148 L 104 134 L 74 150 L 70 76 C 84 60 112 50 142 42 C 148 38 146 22 136 22 Z" fill="#9e6d43" stroke="#3a332c" stroke-width="5"/>
  <path d="M 130 30 C 106 36 78 46 62 62 L 64 150" fill="none" stroke="#d4ab82" stroke-width="3.6"/>
  <!-- 右下へ張り出す湾曲した刃先・支え根 -->
  <path d="M 66 90 C 98 86 130 82 154 76 C 146 94 136 112 132 134 C 130 150 140 164 156 174 C 164 178 160 188 148 184 C 126 176 112 156 112 130 C 112 114 114 104 118 96 L 68 106 Z" fill="#8e9aa3" stroke="#3a332c" stroke-width="4.8"/>
  <path d="M 74 96 C 100 92 124 88 144 84" fill="none" stroke="#cbd4db" stroke-width="3.2"/>
  <path d="M 122 116 C 120 138 128 158 146 172" fill="none" stroke="#cbd4db" stroke-width="3.2"/>
  <!-- 結びの金帯 -->
  <rect x="48" y="84" width="26" height="18" rx="4" fill="#e8b84b" stroke="#3a332c" stroke-width="3.8"/>
</g>`;

/* 泉（セン・岩から湧き出る泉）: 甲骨文・小篆「泉」の骨格（上の岩穴のくぼみ＋下へ枝分かれする湧き水）に一致 */
window.APP17_V2_RADICALS['泉'] = `
<g stroke-linecap="round" stroke-linejoin="round">
  <!-- ごつごつした灰色の岩塊（泉の湧き口を囲む） -->
  <path d="M 38 78 L 44 46 C 50 26 70 18 100 18 C 130 18 150 26 156 46 L 164 78 C 158 92 142 98 124 98 L 76 98 C 58 98 42 92 38 78 Z" fill="#8e9aa3" stroke="#3a332c" stroke-width="5"/>
  <path d="M 52 52 C 62 32 82 24 108 24" fill="none" stroke="#cbd4db" stroke-width="4"/>
  <path d="M 148 48 L 154 74" fill="none" stroke="#5d6870" stroke-width="3.6"/>
  <!-- 岩の上の小さな苔 -->
  <path d="M 54 34 C 60 26 72 24 78 30 C 74 36 62 38 54 34 Z" fill="#68a365" stroke="#3a332c" stroke-width="3"/>
  <path d="M 126 28 C 134 24 144 26 148 34 C 142 38 130 36 126 28 Z" fill="#68a365" stroke="#3a332c" stroke-width="3"/>
  <!-- 岩穴の湧き口に湛える清らかな水 -->
  <path d="M 68 72 C 68 52 82 44 100 44 C 118 44 132 52 132 72 C 132 86 118 92 100 92 C 82 92 68 86 68 72 Z" fill="#bce2f2" stroke="#3a332c" stroke-width="4.4"/>
  <path d="M 80 62 C 92 56 108 56 120 62" fill="none" stroke="#fdfaf3" stroke-width="3.4"/>
  <!-- 湧き出て下へ広がる清らかな泉水（滝筋＋下の水たまり） -->
  <path d="M 86 80 C 80 112 68 142 42 164 C 34 172 42 184 58 184 L 142 184 C 158 184 166 172 158 164 C 132 142 120 112 114 80 Z" fill="#5fa8cc" stroke="#3a332c" stroke-width="5"/>
  <!-- 中央の流れの筋（三筋の流水・波紋） -->
  <path d="M 94 86 C 90 114 82 144 64 170" fill="none" stroke="#bce2f2" stroke-width="4.2"/>
  <path d="M 100 84 C 100 118 100 148 100 174" fill="none" stroke="#fdfaf3" stroke-width="4.4"/>
  <path d="M 106 86 C 110 114 118 144 136 170" fill="none" stroke="#bce2f2" stroke-width="4.2"/>
  <path d="M 54 174 C 72 168 92 178 110 172 C 124 168 136 172 146 174" fill="none" stroke="#fdfaf3" stroke-width="3.4"/>
  <!-- 左右の飛び水しぶき（丸粒） -->
  <circle cx="54" cy="130" r="5" fill="#bce2f2" stroke="#3a332c" stroke-width="3"/>
  <circle cx="146" cy="130" r="5" fill="#bce2f2" stroke="#3a332c" stroke-width="3"/>
</g>`;

/* 且（ソ・供物を載せる台・俎）: 甲骨文・小篆「且」の骨格（段重ねの石台・祭壇と下の土台）に一致 */
window.APP17_V2_RADICALS['且'] = `
<g stroke-linecap="round" stroke-linejoin="round">
  <!-- 下の広い石の土台 -->
  <path d="M 28 162 C 28 154 34 150 42 150 L 158 150 C 166 150 172 154 172 162 L 172 178 C 172 184 166 188 158 188 L 42 188 C 34 188 28 184 28 178 Z" fill="#8e9aa3" stroke="#3a332c" stroke-width="5"/>
  <path d="M 40 158 L 160 158" fill="none" stroke="#cbd4db" stroke-width="3.4"/>
  <!-- 重厚な石の供物台（丸みのある頂部と三段の刻み） -->
  <path d="M 56 150 L 56 46 C 56 26 74 18 100 18 C 126 18 144 26 144 46 L 144 150 Z" fill="#d4ab82" stroke="#3a332c" stroke-width="5.2"/>
  <path d="M 66 144 L 66 48 C 66 34 78 26 100 26" fill="none" stroke="#f4dec2" stroke-width="4"/>
  <path d="M 134 48 L 134 144" fill="none" stroke="#9e6d43" stroke-width="3.6"/>
  <!-- 二段の横線（且の横画に一致） -->
  <rect x="52" y="64" width="96" height="14" rx="4" fill="#9e6d43" stroke="#3a332c" stroke-width="4.2"/>
  <path d="M 60 69 L 140 69" fill="none" stroke="#d4ab82" stroke-width="2.4"/>
  <rect x="52" y="106" width="96" height="14" rx="4" fill="#9e6d43" stroke="#3a332c" stroke-width="4.2"/>
  <path d="M 60 111 L 140 111" fill="none" stroke="#d4ab82" stroke-width="2.4"/>
</g>`;

/* 會（カイ・三角形のふたと蒸し器と穀物）: 甲骨文・小篆「會」の骨格（上の三角蓋＋中段の蒸し器と穀物＋下の釜）に一致 */
window.APP17_V2_RADICALS['會'] = `
<g stroke-linecap="round" stroke-linejoin="round">
  <!-- 上の三角形のふた（亼） -->
  <circle cx="100" cy="18" r="7" fill="#9e6d43" stroke="#3a332c" stroke-width="4.2"/>
  <path d="M 100 22 L 166 64 L 34 64 Z" fill="#d4ab82" stroke="#3a332c" stroke-width="5"/>
  <path d="M 100 32 L 54 58" fill="none" stroke="#f4dec2" stroke-width="3.6"/>
  <path d="M 46 60 L 154 60" fill="none" stroke="#9e6d43" stroke-width="3"/>
  <!-- 中段: 穀物を詰めた蒸し器の胴（甑の上器） -->
  <path d="M 42 74 L 158 74 L 148 122 L 52 122 Z" fill="#e36846" stroke="#3a332c" stroke-width="5"/>
  <path d="M 54 84 L 146 84" fill="none" stroke="#f8b195" stroke-width="3.4"/>
  <!-- 中の仕切りと穀物粒 -->
  <path d="M 100 74 L 100 122" fill="none" stroke="#3a332c" stroke-width="4"/>
  <circle cx="72" cy="98" r="7" fill="#e8b84b" stroke="#3a332c" stroke-width="3"/>
  <circle cx="86" cy="108" r="6" fill="#fae39e" stroke="#3a332c" stroke-width="2.8"/>
  <circle cx="128" cy="98" r="7" fill="#e8b84b" stroke="#3a332c" stroke-width="3"/>
  <circle cx="114" cy="108" r="6" fill="#fae39e" stroke="#3a332c" stroke-width="2.8"/>
  <!-- 下段: 湯を沸かす丸底の土器釜（曰） -->
  <path d="M 52 132 L 148 132 L 142 164 C 138 178 122 186 100 186 C 78 186 62 178 58 164 Z" fill="#9e6d43" stroke="#3a332c" stroke-width="5"/>
  <path d="M 62 146 L 138 146 M 66 164 L 134 164" fill="none" stroke="#d4ab82" stroke-width="3.2"/>
  <!-- 蒸し器と釜をつなぐ合わせ縁 -->
  <rect x="44" y="120" width="112" height="14" rx="5" fill="#d4ab82" stroke="#3a332c" stroke-width="4.4"/>
</g>`;

/* 啚（ヒ・穀倉・区画）: 金文・小篆「啚」の骨格（上の蔵の入口＋下の高く築いた穀倉の倉身）に一致 */
window.APP17_V2_RADICALS['啚'] = `
<g stroke-linecap="round" stroke-linejoin="round">
  <!-- 上の蔵の屋根と小窓（口） -->
  <path d="M 60 44 C 74 20 126 20 140 44 Z" fill="#9e6d43" stroke="#3a332c" stroke-width="4.8"/>
  <rect x="68" y="44" width="64" height="32" rx="6" fill="#d4ab82" stroke="#3a332c" stroke-width="4.6"/>
  <rect x="84" y="52" width="32" height="16" rx="3" fill="#6b4527" stroke="#3a332c" stroke-width="3.4"/>
  <!-- 下の大きな穀倉（二重の土壁区画・回） -->
  <path d="M 40 94 L 160 94 L 160 176 C 160 182 154 186 148 186 L 52 186 C 46 186 40 182 40 176 Z" fill="#d4ab82" stroke="#3a332c" stroke-width="5"/>
  <path d="M 32 94 L 100 74 L 168 94 Z" fill="#9e6d43" stroke="#3a332c" stroke-width="4.8"/>
  <path d="M 48 90 L 100 78 L 152 90" fill="none" stroke="#d4ab82" stroke-width="2.8"/>
  <!-- 穀倉内部の貯蔵区画 -->
  <rect x="64" y="112" width="72" height="54" rx="5" fill="#fdfaf3" stroke="#3a332c" stroke-width="4.2"/>
  <rect x="80" y="126" width="40" height="26" rx="3" fill="#e8b84b" stroke="#3a332c" stroke-width="3.6"/>
  <path d="M 88 139 L 112 139" fill="none" stroke="#b58524" stroke-width="2.8"/>
</g>`;

/* 甬（ヨウ・取っ手付きの鐘・筒）: 金文・小篆「甬」の骨格（上の吊り環＋下の縦長の青銅鐘・筒）に一致 */
window.APP17_V2_RADICALS['甬'] = `
<g stroke-linecap="round" stroke-linejoin="round">
  <!-- 上の吊り取っ手（甬の柄・環） -->
  <path d="M 82 20 C 82 12 118 12 118 20 L 114 54 L 86 54 Z" fill="#b58524" stroke="#3a332c" stroke-width="4.6"/>
  <circle cx="100" cy="30" r="8" fill="#fdfaf3" stroke="#3a332c" stroke-width="3.8"/>
  <rect x="74" y="48" width="52" height="14" rx="5" fill="#e8b84b" stroke="#3a332c" stroke-width="4.4"/>
  <!-- 縦長の青銅の鐘・筒（中が空洞） -->
  <path d="M 56 62 L 144 62 L 154 172 C 154 180 144 186 132 186 L 68 186 C 56 186 46 180 46 172 Z" fill="#e8b84b" stroke="#3a332c" stroke-width="5"/>
  <path d="M 64 72 L 58 170" fill="none" stroke="#fae39e" stroke-width="4"/>
  <path d="M 136 72 L 142 170" fill="none" stroke="#b58524" stroke-width="3.4"/>
  <!-- 鐘の胴の区画格子と乳飾り -->
  <path d="M 54 102 L 146 102 M 50 142 L 150 142 M 100 62 L 100 184" fill="none" stroke="#3a332c" stroke-width="4.2"/>
  <circle cx="76" cy="82" r="5" fill="#fae39e" stroke="#3a332c" stroke-width="2.6"/>
  <circle cx="124" cy="82" r="5" fill="#fae39e" stroke="#3a332c" stroke-width="2.6"/>
  <circle cx="74" cy="122" r="5" fill="#fae39e" stroke="#3a332c" stroke-width="2.6"/>
  <circle cx="126" cy="122" r="5" fill="#fae39e" stroke="#3a332c" stroke-width="2.6"/>
  <!-- 下端の空洞口 -->
  <path d="M 68 182 C 86 172 114 172 132 182" fill="none" stroke="#6b4527" stroke-width="4"/>
</g>`;

/* 乍（サ・木の枝・木材に斜めの刻み目・削り込みを入れた形）: 甲骨文「乍（u4f5c-oracle.svg）」のシルエットに一致
 * 左の太い木の幹・材木の側面に、斜めの深い切り欠き・削り込みと白木肌を刻んだ自然な木材の造形。作で使用。 */
window.APP17_V2_RADICALS['乍'] = `
<g stroke-linecap="round" stroke-linejoin="round">
  <!-- 太い木の幹・材木本体（甲骨文「乍」の縦幹＋右下から斜め右上へ大きく削り出した輪郭） -->
  <path d="M 46 22 C 50 16 70 16 78 22 C 84 44 88 74 92 104 L 136 62 C 144 56 154 64 148 74 L 106 116 L 146 92 C 154 88 162 96 156 106 L 108 144 L 146 122 C 154 118 160 128 152 136 C 128 154 102 170 76 180 C 66 184 56 178 54 166 C 50 120 46 68 46 22 Z" fill="#9e6d43" stroke="#3a332c" stroke-width="5"/>
  <!-- 木材上端の丸太の切り口（年輪） -->
  <ellipse cx="62" cy="22" rx="16" ry="6.5" fill="#f4dec2" stroke="#3a332c" stroke-width="4"/>
  <ellipse cx="62" cy="22" rx="8" ry="3" fill="none" stroke="#9e6d43" stroke-width="2"/>
  <!-- 幹の樹皮の質感・ハイライト・木目 -->
  <path d="M 54 38 C 54 80 58 124 62 164" fill="none" stroke="#d4ab82" stroke-width="3.6"/>
  <path d="M 68 42 C 70 76 74 110 76 142" fill="none" stroke="#6b4527" stroke-width="2.8"/>
  <path d="M 60 66 L 64 80 M 64 106 L 68 122 M 66 142 L 70 156" fill="none" stroke="#6b4527" stroke-width="2.4"/>

  <!-- 幹の右側面に入れた斜めの深い刻み目・白木肌の削り断面（上・中・下の3つの削り面） -->
  <path d="M 88 94 L 136 60 L 144 68 L 94 112 Z" fill="#f4dec2" stroke="#3a332c" stroke-width="3.4"/>
  <path d="M 92 126 L 146 92 L 152 102 L 96 142 Z" fill="#f4dec2" stroke="#3a332c" stroke-width="3.4"/>
  <path d="M 84 158 L 144 122 L 150 132 L 82 174 Z" fill="#f4dec2" stroke="#3a332c" stroke-width="3.4"/>
  <!-- 削り面の木目すじ -->
  <path d="M 98 98 L 134 70 M 102 128 L 142 100 M 96 158 L 140 130" fill="none" stroke="#d4ab82" stroke-width="2.2"/>

  <!-- 上部の斜めの枝の切り残し＋飛び散る木くず -->
  <path d="M 80 54 C 92 40 104 28 118 22 C 124 22 126 30 120 36 C 106 48 94 60 84 72 Z" fill="#9e6d43" stroke="#3a332c" stroke-width="4.4"/>
  <ellipse cx="119" cy="29" rx="5.5" ry="3.5" transform="rotate(-38 119 29)" fill="#f4dec2" stroke="#3a332c" stroke-width="2.6"/>
  <path d="M 152 152 C 160 148 168 152 166 160 C 158 162 152 158 152 152 Z" fill="#f4dec2" stroke="#3a332c" stroke-width="3"/>
</g>`;

/* 网（モウ・あみ）: 甲骨文・小篆「网」の骨格（アーチ枠に張り巡らされた格子状の縄網）に一致 */
window.APP17_V2_RADICALS['网'] = `
<g stroke-linecap="round" stroke-linejoin="round">
  <!-- 曲木の網枠（アーチ形） -->
  <path d="M 32 162 L 32 70 C 32 42 56 26 100 26 C 144 26 168 42 168 70 L 168 162" fill="none" stroke="#3a332c" stroke-width="20"/>
  <path d="M 32 162 L 32 70 C 32 42 56 26 100 26 C 144 26 168 42 168 70 L 168 162" fill="none" stroke="#9e6d43" stroke-width="11"/>
  <path d="M 34 72 C 36 48 58 32 100 32" fill="none" stroke="#d4ab82" stroke-width="3.2"/>
  <!-- 網の内側の斜め格子（麻縄） -->
  <path d="M 40 62 L 118 158 M 68 38 L 160 150 M 110 34 L 162 98 M 38 110 L 78 158" fill="none" stroke="#3a332c" stroke-width="8"/>
  <path d="M 40 62 L 118 158 M 68 38 L 160 150 M 110 34 L 162 98 M 38 110 L 78 158" fill="none" stroke="#d4ab82" stroke-width="3.6"/>
  <path d="M 160 62 L 82 158 M 132 38 L 40 150 M 90 34 L 38 98 M 162 110 L 122 158" fill="none" stroke="#3a332c" stroke-width="8"/>
  <path d="M 160 62 L 82 158 M 132 38 L 40 150 M 90 34 L 38 98 M 162 110 L 122 158" fill="none" stroke="#d4ab82" stroke-width="3.6"/>
  <!-- 網の下縁の縄 -->
  <path d="M 28 160 L 172 160" fill="none" stroke="#3a332c" stroke-width="12"/>
  <path d="M 30 160 L 170 160" fill="none" stroke="#e8b84b" stroke-width="5.4"/>
</g>`;

/* 亼（シュウ・三角形のふた）: 甲骨文・小篆「亼」の骨格（器にかぶせる三角形の蓋）に一致 */
window.APP17_V2_RADICALS['亼'] = `
<g stroke-linecap="round" stroke-linejoin="round">
  <!-- つまみ -->
  <circle cx="100" cy="36" r="11" fill="#e8b84b" stroke="#3a332c" stroke-width="4.8"/>
  <circle cx="97" cy="33" r="3.4" fill="#fae39e"/>
  <!-- 三角形のふた本体 -->
  <path d="M 100 42 L 176 146 C 178 152 174 158 166 158 L 34 158 C 26 158 22 152 24 146 Z" fill="#d4ab82" stroke="#3a332c" stroke-width="5.2"/>
  <path d="M 96 56 L 44 142" fill="none" stroke="#f4dec2" stroke-width="4.4"/>
  <path d="M 106 58 L 154 140" fill="none" stroke="#9e6d43" stroke-width="3.4"/>
  <!-- ふたの合わせ縁（下の帯） -->
  <rect x="26" y="142" width="148" height="20" rx="6" fill="#9e6d43" stroke="#3a332c" stroke-width="4.8"/>
  <path d="M 38 149 L 162 149" fill="none" stroke="#d4ab82" stroke-width="3.2"/>
</g>`;

/* 尚（ショウ・高い屋根の建物）: 小篆「尚」の骨格（高く反り上がる棟飾り＋広い屋根と建物の口）に一致 */
window.APP17_V2_RADICALS['尚'] = `
<g stroke-linecap="round" stroke-linejoin="round">
  <!-- 棟から立ち上がる高い飾り（小の三本） -->
  <path d="M 93 18 L 107 18 L 107 62 L 93 62 Z" fill="#e8b84b" stroke="#3a332c" stroke-width="4.4"/>
  <path d="M 60 32 L 76 58 L 64 64 L 48 38 Z" fill="#e8b84b" stroke="#3a332c" stroke-width="4.2"/>
  <path d="M 140 32 L 124 58 L 136 64 L 152 38 Z" fill="#e8b84b" stroke="#3a332c" stroke-width="4.2"/>
  <!-- 大きく広がる高い屋根 -->
  <path d="M 100 44 L 176 92 C 180 96 176 106 168 106 L 32 106 C 24 106 20 96 24 92 Z" fill="#9e6d43" stroke="#3a332c" stroke-width="5.2"/>
  <path d="M 100 56 L 44 96 M 100 56 L 156 96" fill="none" stroke="#d4ab82" stroke-width="3.4"/>
  <!-- 建物の左右の柱と入口（口） -->
  <path d="M 42 106 L 158 106 L 158 182 L 138 182 L 138 122 L 62 122 L 62 182 L 42 182 Z" fill="#d4ab82" stroke="#3a332c" stroke-width="4.8"/>
  <rect x="74" y="132" width="52" height="44" rx="5" fill="#6b4527" stroke="#3a332c" stroke-width="4.4"/>
  <rect x="84" y="142" width="32" height="24" rx="3" fill="#fdfaf3" stroke="#3a332c" stroke-width="3.2"/>
</g>`;

/* 哥（カ・声を重ねる二つの口と枠）: 小篆「哥」の骨格（上下に重なる二つの「可」＝枠と口）に一致 */
window.APP17_V2_RADICALS['哥'] = `
<g stroke-linecap="round" stroke-linejoin="round">
  <!-- 上段の可: 木の枠と声を出す口 -->
  <path d="M 32 24 L 156 24 C 164 24 168 28 168 36 L 168 88 C 168 94 156 94 154 88 L 154 40 L 32 40 C 26 40 26 24 32 24 Z" fill="#9e6d43" stroke="#3a332c" stroke-width="4.6"/>
  <path d="M 42 30 L 156 30" fill="none" stroke="#d4ab82" stroke-width="2.8"/>
  <rect x="54" y="48" width="66" height="36" rx="14" fill="#e88c8c" stroke="#3a332c" stroke-width="4.4"/>
  <rect x="66" y="56" width="42" height="20" rx="8" fill="#8a3b2a" stroke="#3a332c" stroke-width="3.2"/>
  <path d="M 128 56 C 136 62 136 72 128 78" fill="none" stroke="#5fa8cc" stroke-width="3.4"/>
  <!-- 下段の可: 木の枠と重ねて声を出す口 -->
  <path d="M 32 104 L 156 104 C 164 104 168 108 168 116 L 168 176 C 168 184 154 184 152 176 L 152 120 L 32 120 C 26 120 26 104 32 104 Z" fill="#9e6d43" stroke="#3a332c" stroke-width="4.6"/>
  <path d="M 42 110 L 156 110" fill="none" stroke="#d4ab82" stroke-width="2.8"/>
  <rect x="54" y="130" width="66" height="40" rx="15" fill="#e88c8c" stroke="#3a332c" stroke-width="4.4"/>
  <rect x="66" y="138" width="42" height="24" rx="9" fill="#8a3b2a" stroke="#3a332c" stroke-width="3.2"/>
  <path d="M 128 138 C 136 144 136 156 128 162" fill="none" stroke="#5fa8cc" stroke-width="3.4"/>
</g>`;

/* 气（キ・立ちのぼる雲気・湯気）: 甲骨文・小篆「气」の骨格（三層にたなびき昇る雲気）に一致 */
window.APP17_V2_RADICALS['气'] = `
<g stroke-linecap="round" stroke-linejoin="round">
  <!-- 最上段のたなびく気流 -->
  <path d="M 46 38 C 76 28 124 28 158 38 C 168 42 166 56 154 56 C 122 50 82 52 50 58 C 38 60 36 42 46 38 Z" fill="#fdfaf3" stroke="#3a332c" stroke-width="4.8"/>
  <path d="M 56 44 C 86 38 118 38 148 44" fill="none" stroke="#bce2f2" stroke-width="3.6"/>
  <!-- 中段のたなびく気流 -->
  <path d="M 38 88 C 72 78 128 78 164 88 C 174 92 172 106 160 106 C 124 100 76 102 42 108 C 30 110 28 92 38 88 Z" fill="#bce2f2" stroke="#3a332c" stroke-width="5"/>
  <path d="M 48 94 C 82 88 120 88 154 94" fill="none" stroke="#fdfaf3" stroke-width="4"/>
  <!-- 下段の立ちのぼる気流（右端が上へ巻く） -->
  <path d="M 32 142 C 66 132 118 130 148 138 C 164 142 170 156 164 170 C 158 180 144 182 138 172 C 136 164 144 156 134 154 C 106 150 68 154 38 162 C 26 164 22 146 32 142 Z" fill="#5fa8cc" stroke="#3a332c" stroke-width="5"/>
  <path d="M 44 148 C 78 142 116 142 144 148" fill="none" stroke="#bce2f2" stroke-width="3.8"/>
</g>`;

/* 豆（トウ・脚の高い器・高坏）: 甲骨文・小篆「豆」の骨格（平たい口縁＋丸い鉢＋細い脚＋台座）に一致 */
window.APP17_V2_RADICALS['豆'] = `
<g stroke-linecap="round" stroke-linejoin="round">
  <!-- 器の蓋・上縁（一） -->
  <rect x="46" y="28" width="108" height="16" rx="6" fill="#d4ab82" stroke="#3a332c" stroke-width="4.8"/>
  <path d="M 56 34 L 144 34" fill="none" stroke="#f4dec2" stroke-width="3"/>
  <!-- 丸い鉢の胴（口） -->
  <path d="M 44 54 L 156 54 L 148 92 C 142 114 124 124 100 124 C 76 124 58 114 52 92 Z" fill="#9e6d43" stroke="#3a332c" stroke-width="5"/>
  <path d="M 58 66 L 142 66" fill="none" stroke="#d4ab82" stroke-width="3.6"/>
  <path d="M 64 88 L 76 96 L 88 88 L 100 96 L 112 88 L 124 96 L 136 88" fill="none" stroke="#e8b84b" stroke-width="3.2"/>
  <!-- 細い高脚 -->
  <path d="M 86 124 L 114 124 L 120 162 L 80 162 Z" fill="#9e6d43" stroke="#3a332c" stroke-width="4.8"/>
  <path d="M 94 130 L 92 156" fill="none" stroke="#d4ab82" stroke-width="3"/>
  <!-- 下の安定した台座 -->
  <path d="M 48 162 L 152 162 C 160 162 164 168 162 176 C 160 182 154 186 146 186 L 54 186 C 46 186 40 182 38 176 C 36 168 40 162 48 162 Z" fill="#d4ab82" stroke="#3a332c" stroke-width="5"/>
  <path d="M 58 170 L 142 170" fill="none" stroke="#f4dec2" stroke-width="3.2"/>
</g>`;

/* 囱（ソウ・煙出しの窓）: 小篆「囱」の骨格（格子枠のある煙出し天窓と立ちのぼる薄い煙）に一致 */
window.APP17_V2_RADICALS['囱'] = `
<g stroke-linecap="round" stroke-linejoin="round">
  <!-- 窓の上へ立ちのぼる薄い煙 -->
  <path d="M 88 54 C 82 38 90 26 98 16 C 106 24 114 38 108 54 Z" fill="#8e9aa3" stroke="#3a332c" stroke-width="4.2"/>
  <path d="M 98 26 C 96 36 96 44 98 50" fill="none" stroke="#cbd4db" stroke-width="2.8"/>
  <!-- 煙出し窓の外枠（土壁と木の窓枠） -->
  <rect x="38" y="54" width="124" height="122" rx="14" fill="#9e6d43" stroke="#3a332c" stroke-width="5.2"/>
  <path d="M 50 62 L 150 62" fill="none" stroke="#d4ab82" stroke-width="3.4"/>
  <!-- すすけた暗い窓の開口部 -->
  <rect x="54" y="70" width="92" height="90" rx="6" fill="#4f4842" stroke="#3a332c" stroke-width="4.2"/>
  <!-- 窓の斜め格子と横桟 -->
  <path d="M 56 72 L 144 158 M 144 72 L 56 158" fill="none" stroke="#3a332c" stroke-width="11"/>
  <path d="M 56 72 L 144 158 M 144 72 L 56 158" fill="none" stroke="#d4ab82" stroke-width="5"/>
  <path d="M 56 115 L 144 115" fill="none" stroke="#3a332c" stroke-width="10"/>
  <path d="M 56 115 L 144 115" fill="none" stroke="#d4ab82" stroke-width="4.4"/>
</g>`;

/* 者（シャ・積み上げた薪小枝と土のかまど・器）: 金文「書」下部（u66f8-bronze.svg 下半分）の輪郭に一致
 * 上に自然な曲がりと節のある薪小枝の束、下に丸みのある素焼きの土のかまど・器。書で使用。 */
window.APP17_V2_RADICALS['者'] = `
<g stroke-linecap="round" stroke-linejoin="round">
  <!-- 上部: 自然な曲がりと小分岐のある薪小枝の束（金文「者」上部の広がるシルエットに一致） -->
  <!-- 左上へしなる薪小枝と分岐 -->
  <path d="M 96 98 C 82 82 68 62 50 38 C 46 32 52 26 58 32 C 74 52 88 70 102 90 Z" fill="#9e6d43" stroke="#3a332c" stroke-width="4.2"/>
  <path d="M 70 60 C 60 56 50 56 42 60" fill="none" stroke="#3a332c" stroke-width="6"/>
  <path d="M 70 60 C 60 56 50 56 42 60" fill="none" stroke="#d4ab82" stroke-width="2.6"/>
  <!-- 右上へしなる薪小枝と分岐 -->
  <path d="M 104 98 C 118 82 132 62 150 38 C 154 32 148 26 142 32 C 126 52 112 70 98 90 Z" fill="#9e6d43" stroke="#3a332c" stroke-width="4.2"/>
  <path d="M 130 60 C 140 56 150 56 158 60" fill="none" stroke="#3a332c" stroke-width="6"/>
  <path d="M 130 60 C 140 56 150 56 158 60" fill="none" stroke="#d4ab82" stroke-width="2.6"/>
  <!-- 左右に積み重なる横の薪枝 -->
  <path d="M 32 104 C 54 90 80 86 100 90 C 120 86 146 90 168 104 C 166 112 156 114 148 110 C 130 102 114 100 100 102 C 86 100 70 102 52 110 C 44 114 34 112 32 104 Z" fill="#d4ab82" stroke="#3a332c" stroke-width="4.4"/>
  <path d="M 46 102 C 68 94 84 94 100 96 C 116 94 132 94 154 102" fill="none" stroke="#f4dec2" stroke-width="2.6"/>
  <!-- 中央の節のある薪枝 -->
  <path d="M 94 22 C 94 16 106 16 106 22 C 108 48 107 78 106 106 L 94 106 C 93 78 92 48 94 22 Z" fill="#9e6d43" stroke="#3a332c" stroke-width="4.4"/>
  <path d="M 98 28 L 98 96" fill="none" stroke="#d4ab82" stroke-width="2.6"/>
  <!-- 薪束を縛る麻縄 -->
  <path d="M 78 78 C 92 84 108 84 122 78 L 120 92 C 108 96 92 96 80 92 Z" fill="#e8b84b" stroke="#3a332c" stroke-width="4"/>
  <path d="M 84 85 C 94 88 106 88 116 85" fill="none" stroke="#fae39e" stroke-width="2.2"/>
  <!-- 小枝の若葉・枯葉 -->
  <path d="M 52 36 C 44 30 44 22 52 20 C 58 24 58 32 52 36 Z" fill="#68a365" stroke="#3a332c" stroke-width="3"/>
  <path d="M 148 36 C 156 30 156 22 148 20 C 142 24 142 32 148 36 Z" fill="#68a365" stroke="#3a332c" stroke-width="3"/>

  <!-- 下部: 丸みのある素焼きの土のかまど・器（金文「者」下部の丸い器輪郭に一致） -->
  <path d="M 54 122 C 54 110 74 104 100 104 C 126 104 146 110 146 122 L 142 154 C 138 174 122 184 100 184 C 78 184 62 174 58 154 Z" fill="#d4ab82" stroke="#3a332c" stroke-width="5"/>
  <path d="M 64 134 C 64 150 70 166 84 174" fill="none" stroke="#f4dec2" stroke-width="3.8"/>
  <path d="M 136 134 C 136 150 130 166 116 174" fill="none" stroke="#9e6d43" stroke-width="3.4"/>
  <!-- かまどの上縁の開口と内側の陰影 -->
  <ellipse cx="100" cy="120" rx="44" ry="12" fill="#9e6d43" stroke="#3a332c" stroke-width="4.4"/>
  <ellipse cx="100" cy="120" rx="34" ry="7.5" fill="#5d422c" stroke="#3a332c" stroke-width="3"/>
  <!-- かまど正面の焚き口とおき火 -->
  <path d="M 78 172 C 78 150 86 140 100 140 C 114 140 122 150 122 172 Z" fill="#5d422c" stroke="#3a332c" stroke-width="4"/>
  <path d="M 86 170 C 86 158 92 150 100 146 C 108 150 114 158 114 170 Z" fill="#e36846" stroke="#3a332c" stroke-width="2.8"/>
  <path d="M 92 170 C 92 162 96 156 100 154 C 104 156 108 162 108 170 Z" fill="#fae39e"/>
</g>`;

/* 指事縦線（しじじゅうせん・まっすぐな縦線）: 甲骨文「直」上部のまっすぐな縦の印（丨）に一致 */
window.APP17_V2_RADICALS['指事縦線'] = `
<g stroke-linecap="round" stroke-linejoin="round">
  <path d="M 88 18 C 82 18 78 24 78 32 L 78 168 C 78 176 82 182 88 182 L 112 182 C 118 182 122 176 122 168 L 122 32 C 122 24 118 18 112 18 Z" fill="#e8b84b" stroke="#3a332c" stroke-width="5"/>
  <path d="M 88 32 L 88 168" fill="none" stroke="#fae39e" stroke-width="4.2"/>
  <path d="M 112 32 L 112 168" fill="none" stroke="#b58524" stroke-width="3.4"/>
  <path d="M 84 100 L 116 100" fill="none" stroke="#3a332c" stroke-width="3.4"/>
</g>`;

/* 凡（ハン・板・覆い）: 甲骨文・小篆「凡」の骨格（平らな板と左右の脚でぴったり覆う枠）に一致 */
window.APP17_V2_RADICALS['凡'] = `
<g stroke-linecap="round" stroke-linejoin="round">
  <!-- 器を覆う厚みのある木の覆い枠 -->
  <path d="M 38 178 L 44 46 C 46 32 56 24 70 24 L 130 24 C 144 24 154 32 156 46 L 164 166 C 166 176 174 178 178 172 L 178 184 C 166 190 148 186 144 168 L 136 52 L 64 52 L 58 178 Z" fill="#9e6d43" stroke="#3a332c" stroke-width="5"/>
  <path d="M 52 166 L 56 46 C 58 36 64 32 74 32 L 128 32" fill="none" stroke="#d4ab82" stroke-width="3.8"/>
  <path d="M 144 50 L 152 166" fill="none" stroke="#6b4527" stroke-width="3.2"/>
  <!-- 上板のほぞ留め -->
  <rect x="64" y="24" width="72" height="16" rx="4" fill="#d4ab82" stroke="#3a332c" stroke-width="3.8"/>
  <path d="M 74 32 L 126 32" fill="none" stroke="#f4dec2" stroke-width="2.6"/>
</g>`;

/* 㕣（エン・山あいのくぼ地・沼）: 金文・小篆「㕣」の骨格（上の左右に開く斜面＋下の水たまり・沼）に一致 */
window.APP17_V2_RADICALS['㕣'] = `
<g stroke-linecap="round" stroke-linejoin="round">
  <!-- 左の山の斜面（八の左） -->
  <path d="M 24 98 C 36 66 56 38 78 24 L 90 36 C 72 56 58 80 48 104 Z" fill="#68a365" stroke="#3a332c" stroke-width="4.8"/>
  <path d="M 38 88 C 48 66 64 46 78 34" fill="none" stroke="#b5dcb0" stroke-width="3.2"/>
  <!-- 右の山の斜面（八の右） -->
  <path d="M 176 98 C 164 66 144 38 122 24 L 110 36 C 128 56 142 80 152 104 Z" fill="#68a365" stroke="#3a332c" stroke-width="4.8"/>
  <path d="M 162 88 C 152 66 136 46 122 34" fill="none" stroke="#b5dcb0" stroke-width="3.2"/>
  <!-- 斜面の間から注ぐ細い水筋 -->
  <path d="M 92 46 C 92 68 94 86 96 106 M 108 46 C 108 68 106 86 104 106" fill="none" stroke="#5fa8cc" stroke-width="5"/>
  <!-- 下のくぼ地にたまる沼（口） -->
  <path d="M 38 118 C 38 104 54 96 100 96 C 146 96 162 104 162 118 L 154 162 C 148 176 128 184 100 184 C 72 184 52 176 46 162 Z" fill="#9e6d43" stroke="#3a332c" stroke-width="5"/>
  <ellipse cx="100" cy="134" rx="46" ry="26" fill="#5fa8cc" stroke="#3a332c" stroke-width="4.4"/>
  <path d="M 72 128 C 86 122 114 122 128 128 M 82 142 C 94 138 106 138 118 142" fill="none" stroke="#bce2f2" stroke-width="3.4"/>
</g>`;

/* 婁（ロウ・髪を結った女・空洞）: 金文・小篆「婁」の骨格（高く結い上げた透かし髪飾り＋ひざまずく女）に一致 */
window.APP17_V2_RADICALS['婁'] = `
<g stroke-linecap="round" stroke-linejoin="round">
  <!-- 高く結い上げた透かし飾り付きの髪髷（中空の二段枠） -->
  <path d="M 64 26 L 136 26 L 130 62 L 70 62 Z" fill="#e8b84b" stroke="#3a332c" stroke-width="4.6"/>
  <rect x="78" y="34" width="18" height="20" rx="3" fill="#fdfaf3" stroke="#3a332c" stroke-width="3"/>
  <rect x="104" y="34" width="18" height="20" rx="3" fill="#fdfaf3" stroke="#3a332c" stroke-width="3"/>
  <path d="M 100 12 L 100 72" fill="none" stroke="#3a332c" stroke-width="6"/>
  <circle cx="100" cy="16" r="6" fill="#e36846" stroke="#3a332c" stroke-width="3.2"/>
  <!-- 落ち着いた古代女性の頭部（図鑑トーン） -->
  <path d="M 82 72 C 82 60 118 60 118 72 L 116 86 C 114 96 108 100 100 100 C 92 100 86 96 84 86 Z" fill="#f4dec2" stroke="#3a332c" stroke-width="4.6"/>
  <path d="M 82 74 C 84 62 116 62 118 74 C 112 68 88 68 82 74 Z" fill="#3a332c"/>
  <path d="M 90 79 L 95 79 M 105 79 L 110 79" fill="none" stroke="#3a332c" stroke-width="2.4"/>
  <path d="M 96 89 L 104 89" fill="none" stroke="#3a332c" stroke-width="2.2"/>
  <!-- ひざまずき両手を前で組む古代女性（女） -->
  <path d="M 74 100 C 84 96 116 96 126 100 L 136 142 L 64 142 Z" fill="#fad0d0" stroke="#3a332c" stroke-width="4.8"/>
  <path d="M 92 98 L 100 112 L 108 98" fill="#fdfaf3" stroke="#3a332c" stroke-width="3.2"/>
  <path d="M 60 118 C 78 126 122 126 140 118" fill="none" stroke="#e88c8c" stroke-width="4"/>
  <!-- 体の前で組んだ両手 -->
  <ellipse cx="100" cy="124" rx="14" ry="8" fill="#f4dec2" stroke="#3a332c" stroke-width="4"/>
  <!-- 帯とひざまずく裾 -->
  <rect x="68" y="138" width="64" height="12" rx="4" fill="#e88c8c" stroke="#3a332c" stroke-width="4"/>
  <path d="M 64 150 L 136 150 L 146 180 C 120 186 80 186 54 180 Z" fill="#fad0d0" stroke="#3a332c" stroke-width="4.8"/>
  <path d="M 80 158 L 76 176 M 120 158 L 124 176" fill="none" stroke="#e88c8c" stroke-width="3"/>
</g>`;
