/* app17 v2 共通部首SVGライブラリ（全学年で使い回す看板イラスト）
 * window.APP17_V2_RADICALS[key] = viewBox="0 0 200 200" 空間のSVG内側マークアップ文字列
 * 方針: 不透明ベース塗り＋ハイライト／影＋輪郭線(#3a332c, 4.5〜5.5, round join)
 * パレット: 和紙 #fdfaf3 / 水 #5fa8cc・淡 #bce2f2・濃 #357396 / 太陽朱 #e36846・淡 #f8b195・金 #e8b84b・淡黄 #fae39e
 *           肌 #f4dec2 / 桃 #e88c8c・淡桃 #fad0d0 / 墨 #3a332c
 */
window.APP17_V2_RADICALS = window.APP17_V2_RADICALS || {};

/* 氵（みず・さんずい）: きらめく3つの水しぶきと跳ねる波 */
window.APP17_V2_RADICALS['氵'] = `
<g stroke-linecap="round" stroke-linejoin="round">
  <!-- 下からふわっと跳ねる波の本体 -->
  <path d="M 14 184 C 22 168 38 156 56 150 C 72 144 88 146 100 154 C 110 160 118 158 124 150 C 118 142 114 132 118 122 C 124 112 138 112 144 122 C 148 130 146 140 140 146 C 152 150 164 158 176 168 C 182 174 182 184 172 188 L 34 188 C 22 188 14 188 14 184 Z" fill="#5fa8cc" stroke="#3a332c" stroke-width="5"/>
  <!-- 波の深い影 -->
  <path d="M 24 186 C 54 189 110 190 160 184 C 170 182 178 176 180 170 C 182 180 174 188 160 190 L 38 190 C 28 190 22 188 24 186 Z" fill="#357396" stroke="#3a332c" stroke-width="4.5"/>
  <path d="M 52 168 C 64 162 76 162 86 168" fill="none" stroke="#fdfaf3" stroke-width="4.5"/>
  <path d="M 150 164 C 160 164 168 168 174 174" fill="none" stroke="#fdfaf3" stroke-width="4"/>
  <!-- 波しぶきの泡 -->
  <circle cx="132" cy="116" r="9" fill="#fdfaf3" stroke="#3a332c" stroke-width="4.5"/>
  <circle cx="121" cy="110" r="6.5" fill="#fdfaf3" stroke="#3a332c" stroke-width="4"/>
  <circle cx="145" cy="120" r="6.5" fill="#bce2f2" stroke="#3a332c" stroke-width="4"/>
  <!-- 大きな雫（上） -->
  <path d="M 112 6 C 127 25 137 40 137 54 C 137 68 126 79 112 79 C 98 79 87 68 87 54 C 87 40 97 25 112 6 Z" fill="#5fa8cc" stroke="#3a332c" stroke-width="5"/>
  <path d="M 126 60 C 124 68 118 74 110 77 C 119 75 126 69 128 60 Z" fill="#bce2f2"/>
  <path d="M 100 52 C 100 42 105 33 112 26" fill="none" stroke="#ffffff" stroke-width="6"/>
  <!-- 中の雫（左） -->
  <path d="M 78 78 C 88 90 96 100 96 109 C 96 120 88 128 78 128 C 68 128 60 120 60 109 C 60 100 68 90 78 78 Z" fill="#5fa8cc" stroke="#3a332c" stroke-width="5"/>
  <path d="M 88 108 C 87 115 83 120 77 123 C 84 121 89 116 90 108 Z" fill="#bce2f2"/>
  <path d="M 70 108 C 70 101 73 95 77 90" fill="none" stroke="#ffffff" stroke-width="5"/>
  <!-- 小さな雫（右・淡い水色） -->
  <path d="M 158 58 C 166 70 173 80 173 90 C 173 100 166 108 158 108 C 150 108 143 100 143 90 C 143 80 150 70 158 58 Z" fill="#bce2f2" stroke="#3a332c" stroke-width="4.8"/>
  <path d="M 153 91 C 153 86 155 82 158 78" fill="none" stroke="#ffffff" stroke-width="4.5"/>
  <!-- 飛び散る小つぶ -->
  <circle cx="50" cy="88" r="7" fill="#bce2f2" stroke="#3a332c" stroke-width="4.5"/>
  <circle cx="170" cy="134" r="5" fill="#bce2f2" stroke="#3a332c" stroke-width="4"/>
  <circle cx="44" cy="58" r="5" fill="#bce2f2" stroke="#3a332c" stroke-width="4"/>
  <!-- きらめき -->
  <path d="M 54 22 L 58 34 L 70 38 L 58 42 L 54 54 L 50 42 L 38 38 L 50 34 Z" fill="#fdfaf3" stroke="#3a332c" stroke-width="4"/>
  <path d="M 166 62 L 169 70 L 177 73 L 169 76 L 166 84 L 163 76 L 155 73 L 163 70 Z" fill="#fdfaf3" stroke="#3a332c" stroke-width="3.6"/>
</g>`;

/* 日（たいよう・ひへん）: あたたかく輝く太陽と放射する光線 */
window.APP17_V2_RADICALS['日'] = `
<g stroke-linecap="round" stroke-linejoin="round">
  <!-- 12本の光線（長短交互） -->
  <path d="M 92.9 34.4 L 100 6 L 107.1 34.4 Z" fill="#e8b84b" stroke="#3a332c" stroke-width="4.8"/>
  <path d="M 126.6 39.6 L 142 27.3 L 139 46.7 Z" fill="#f8b195" stroke="#3a332c" stroke-width="4.8"/>
  <path d="M 153.3 61 L 181.4 53 L 160.4 73.4 Z" fill="#e8b84b" stroke="#3a332c" stroke-width="4.8"/>
  <path d="M 165.6 92.9 L 184 100 L 165.6 107.1 Z" fill="#f8b195" stroke="#3a332c" stroke-width="4.8"/>
  <path d="M 160.4 126.6 L 181.4 147 L 153.3 139 Z" fill="#e8b84b" stroke="#3a332c" stroke-width="4.8"/>
  <path d="M 139 153.3 L 142 172.7 L 126.6 160.4 Z" fill="#f8b195" stroke="#3a332c" stroke-width="4.8"/>
  <path d="M 107.1 165.6 L 100 194 L 92.9 165.6 Z" fill="#e8b84b" stroke="#3a332c" stroke-width="4.8"/>
  <path d="M 73.4 160.4 L 58 172.7 L 61 153.3 Z" fill="#f8b195" stroke="#3a332c" stroke-width="4.8"/>
  <path d="M 46.7 139 L 18.6 147 L 39.6 126.6 Z" fill="#e8b84b" stroke="#3a332c" stroke-width="4.8"/>
  <path d="M 34.4 107.1 L 16 100 L 34.4 92.9 Z" fill="#f8b195" stroke="#3a332c" stroke-width="4.8"/>
  <path d="M 39.6 73.4 L 18.6 53 L 46.7 61 Z" fill="#e8b84b" stroke="#3a332c" stroke-width="4.8"/>
  <path d="M 61 46.7 L 58 27.3 L 73.4 39.6 Z" fill="#f8b195" stroke="#3a332c" stroke-width="4.8"/>
  <!-- 太陽本体（二重丸） -->
  <circle cx="100" cy="100" r="62" fill="#e8b84b" stroke="#3a332c" stroke-width="5.5"/>
  <circle cx="100" cy="100" r="52" fill="#e36846" stroke="#3a332c" stroke-width="4.5"/>
  <circle cx="100" cy="100" r="38" fill="#f8b195" stroke="#3a332c" stroke-width="3.8"/>
  <circle cx="100" cy="100" r="24" fill="#fae39e"/>
  <!-- 光沢 -->
  <path d="M 72 88 C 75 72 87 59 103 53" fill="none" stroke="#ffffff" stroke-width="7"/>
  <circle cx="61" cy="107" r="5" fill="#ffffff"/>
  <path d="M 122 132 C 132 128 139 120 142 110" fill="none" stroke="#e36846" stroke-width="3.6"/>
  <!-- 四隅のきらめき -->
  <path d="M 32 32 L 35 40 L 43 43 L 35 46 L 32 54 L 29 46 L 21 43 L 29 40 Z" fill="#fae39e" stroke="#3a332c" stroke-width="3.8"/>
  <path d="M 168 34 L 171 41 L 178 44 L 171 47 L 168 54 L 165 47 L 158 44 L 165 41 Z" fill="#fae39e" stroke="#3a332c" stroke-width="3.8"/>
  <path d="M 166 166 L 168.5 172 L 174.5 174.5 L 168.5 177 L 166 183 L 163.5 177 L 157.5 174.5 L 163.5 172 Z" fill="#fae39e" stroke="#3a332c" stroke-width="3.4"/>
  <path d="M 34 166 L 36.5 172 L 42.5 174.5 L 36.5 177 L 34 183 L 31.5 177 L 25.5 174.5 L 31.5 172 Z" fill="#fae39e" stroke="#3a332c" stroke-width="3.4"/>
</g>`;

/* 女（おんなの人・おんなへん）: 左向きにひざまずき、体の前で両手を組む細身の女性像
 * 骨格: 甲骨文「女」の縦長ラインに合わせ、頭頂→背→腰→ひざ（く）と
 *       前へ差し出した両手の横ライン（一）・右上へ伸びるかんざしの腕（ノ）で構成。 */
window.APP17_V2_RADICALS['女'] = `
<g stroke-linecap="round" stroke-linejoin="round">
  <!-- 後ろに回したお団子 -->
  <circle cx="120" cy="27" r="9.5" fill="#3a332c" stroke="#3a332c" stroke-width="4"/>

  <!-- かんざし（金）＋小花：甲骨文の右上手前ラインに一致 -->
  <path d="M 112 46 L 134 30 L 137 34 L 115 50 Z" fill="#e8b84b" stroke="#3a332c" stroke-width="3.4"/>
  <circle cx="135" cy="28" r="3.4" fill="#e88c8c" stroke="#3a332c" stroke-width="2.4"/>
  <circle cx="139" cy="32" r="3.4" fill="#e88c8c" stroke="#3a332c" stroke-width="2.4"/>
  <circle cx="136" cy="36" r="3.4" fill="#e88c8c" stroke="#3a332c" stroke-width="2.4"/>
  <circle cx="131" cy="33" r="3.2" fill="#e88c8c" stroke="#3a332c" stroke-width="2.2"/>
  <circle cx="135" cy="32" r="2.8" fill="#e8b84b" stroke="#3a332c" stroke-width="2"/>

  <!-- 後ろ髪 -->
  <path d="M 98 28 C 102 16 118 12 126 22 C 132 30 132 44 127 56 C 124 62 118 67 112 68 L 109 59 C 115 53 117 43 114 35 C 110 28 104 28 100 33 Z" fill="#3a332c" stroke="#3a332c" stroke-width="4"/>

  <!-- 横顔（左向き） -->
  <path d="M 101 25 C 95 28 92 35 92 42 C 92 45 89.5 46.5 89.5 48.5 C 89.5 50.2 91 51.2 92.5 51.8 C 92.6 54.2 93.6 56.4 95.2 58 C 96.8 60.6 99.4 62.4 103 63 L 112 63.6 L 114 50 L 113 31 Z" fill="#f4dec2" stroke="#3a332c" stroke-width="5"/>

  <!-- 前髪 -->
  <path d="M 93 40 C 93 29 101 22 110 23 C 118 24 124 29 126 37 C 119 31 109 31 102 37 C 98 40 95 44 94 48 Z" fill="#3a332c" stroke="#3a332c" stroke-width="3.4"/>

  <!-- 耳 -->
  <ellipse cx="112.5" cy="50.5" rx="3.5" ry="5" fill="#f4dec2" stroke="#3a332c" stroke-width="3.4"/>

  <!-- やさしい表情 -->
  <path d="M 95 42 Q 99 39.5 103 42" fill="none" stroke="#3a332c" stroke-width="2.8"/>
  <path d="M 95.5 54 Q 98.5 56.8 102.5 54.6" fill="none" stroke="#3a332c" stroke-width="2.8"/>
  <ellipse cx="100.5" cy="48.5" rx="4.4" ry="2.5" fill="#f8b195" opacity="0.8"/>

  <!-- 首 -->
  <path d="M 103 60 L 102 71 L 114 73 L 115.5 58 Z" fill="#f4dec2" stroke="#3a332c" stroke-width="4.2"/>

  <!-- 着物の胴（背中〜腰） -->
  <path d="M 100 68 C 90 72 83 81 81 93 C 80 101 84 109 90 114 L 124 114 C 128 103 128 87 124 77 C 121 71 114 67 108 67 Z" fill="#fad0d0" stroke="#3a332c" stroke-width="5"/>

  <!-- 衿 -->
  <path d="M 102 67 L 113 71 L 105 97 L 95 91 C 96 82 98 73 102 67 Z" fill="#fdfaf3" stroke="#3a332c" stroke-width="3.6"/>
  <path d="M 107 76 L 99 93" fill="none" stroke="#e88c8c" stroke-width="3"/>

  <!-- 帯（桃＋金紐） -->
  <path d="M 83 99 C 95 105 113 105 126 99 L 128 114 C 113 120 95 120 83 114 Z" fill="#e88c8c" stroke="#3a332c" stroke-width="4.8"/>
  <path d="M 84 106 C 96 112 114 112 127 106" fill="none" stroke="#e8b84b" stroke-width="4"/>
  <circle cx="105" cy="109" r="5.2" fill="#e8b84b" stroke="#3a332c" stroke-width="3.2"/>

  <!-- ひざまずく着物の裾（くの字の脚〜後ろ下の足先） -->
  <path d="M 83 114 C 78 121 69 127 63 134 C 58 141 57 150 64 154 C 78 158 94 165 104 175 C 112 182 122 186 132 185 C 137 184 138 179 134 175 C 124 167 116 159 112 150 C 109 142 111 131 117 122 C 120 118 124 116 128 114 Z" fill="#fad0d0" stroke="#3a332c" stroke-width="5"/>

  <!-- 足先（白足袋） -->
  <ellipse cx="130" cy="180" rx="6.5" ry="4" fill="#fdfaf3" stroke="#3a332c" stroke-width="3.8"/>

  <!-- 着物の骨格ライン（甲骨文のく・ノ・一に対応） -->
  <path d="M 101 114 C 95 121 83 128 71 134" fill="none" stroke="#3a332c" stroke-width="3.6"/>
  <path d="M 67 150 C 84 151 104 162 126 179" fill="none" stroke="#3a332c" stroke-width="3.6"/>
  <path d="M 105 128 C 105 146 104 164 102 178" fill="none" stroke="#3a332c" stroke-width="3.6"/>

  <!-- 着物の折り目と小花 -->
  <path d="M 86 127 Q 97 133 109 127" fill="none" stroke="#e88c8c" stroke-width="3"/>
  <path d="M 118 163 Q 128 171 132 177" fill="none" stroke="#e88c8c" stroke-width="3"/>
  <g fill="#e88c8c">
    <circle cx="104" cy="158" r="3"/><circle cx="109" cy="161" r="3"/><circle cx="107" cy="166" r="3"/><circle cx="101" cy="165" r="3"/><circle cx="99" cy="161" r="3"/>
    <circle cx="122" cy="171" r="2.7"/><circle cx="127" cy="174" r="2.7"/><circle cx="125" cy="179" r="2.7"/><circle cx="119" cy="178" r="2.7"/><circle cx="117" cy="174" r="2.7"/>
  </g>
  <circle cx="103" cy="162" r="2.1" fill="#e8b84b"/>
  <circle cx="122" cy="175" r="1.9" fill="#e8b84b"/>
  <g fill="#fdfaf3">
    <circle cx="94" cy="168" r="2"/><circle cx="114" cy="181" r="1.9"/><circle cx="82" cy="146" r="1.9"/>
  </g>

  <!-- 手前の袖（奥） -->
  <path d="M 114 72 C 100 74 84 80 72 88 C 63 94 58 100 57 106 C 64 110 76 108 88 102 C 100 96 110 88 118 80 Z" fill="#fad0d0" stroke="#3a332c" stroke-width="5"/>
  <path d="M 104 82 C 92 87 80 94 68 101" fill="none" stroke="#e88c8c" stroke-width="3"/>

  <!-- 手前の袖（近） -->
  <path d="M 100 70 C 88 72 74 78 64 86 C 55 93 50 101 53 108 C 58 114 70 114 80 108 C 91 102 99 93 104 82 Z" fill="#fad0d0" stroke="#3a332c" stroke-width="5"/>
  <path d="M 92 78 C 82 82 72 88 64 95" fill="none" stroke="#e88c8c" stroke-width="3"/>
  <path d="M 96 90 C 86 95 78 101 70 105" fill="none" stroke="#e88c8c" stroke-width="3"/>

  <!-- 体の前で重ねて組んだ両手 -->
  <path d="M 52 98 C 56 93 65 94 69 99 C 70 105 61 109 54 106 C 50 104 50 101 52 98 Z" fill="#f4dec2" stroke="#3a332c" stroke-width="4"/>
  <path d="M 59 105 C 65 101 74 103 78 109 C 75 115 65 117 58 113 C 54 111 55 107 59 105 Z" fill="#f4dec2" stroke="#3a332c" stroke-width="4"/>
  <path d="M 55 102 L 61 105" fill="none" stroke="#3a332c" stroke-width="2.2"/>
  <path d="M 63 109 L 69 112" fill="none" stroke="#3a332c" stroke-width="2.2"/>
</g>`;
