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

/* 𠂔（シ・姉の右側パーツ）: 金文「姊」右半分の骨格に重なる、玉・花・房飾り付きの華やかなかんざし
 * 200×200 空間に収まるよう正規化（元座標を translate(-48.9,-12.7) scale(1.15)）。
 * 留め具付き主軸＋右上へ伸びる飾り櫛＋左右の飾り枝＋根元の大輪花＋二股の脚＋房飾り。 */
window.APP17_V2_RADICALS['𠂔'] = `
<g transform="translate(-48.9 -12.7) scale(1.15)" stroke-linecap="round" stroke-linejoin="round">
  <!-- 留め具付きの主軸（上端の玉から中央の脚先まで） -->
  <path d="M 118.5 25 C 118.5 42 120 58 122.5 73 C 125 88 127 103 129.5 119 C 131.5 140 134 160 136 174 C 136.6 179 142.4 179 143 174 C 142.6 158 140.6 138 138 119 C 136 103 133.5 88 131 73 C 128.5 58 127 42 127 25 Z" fill="#e8b84b" stroke="#3a332c" stroke-width="3.4"/>
  <path d="M 121 30 C 121 48 123 64 125.5 79 C 128 94 130 110 132 128 C 133.5 144 135 158 136.5 170" fill="none" stroke="#fae39e" stroke-width="2.4"/>
  <path d="M 125 73 C 127 90 130 106 132 123 C 134 140 137 158 139 172" fill="none" stroke="#b58524" stroke-width="1.8" opacity="0.8"/>
  <!-- 上部の飾り櫛（右へすっと伸びる羽根／櫛）＋先端の珊瑚玉 -->
  <path d="M 121 18 C 125 16 130 19 136 24 C 143 29 149 34 153 39 C 154.5 41 153 43.5 150.5 43 C 143 41.5 135 38 128 33 C 128.5 28 126 22 121 18 Z" fill="#e8b84b" stroke="#3a332c" stroke-width="3.2"/>
  <path d="M 129 25 C 136 29.5 143 34.5 149 39" fill="none" stroke="#fae39e" stroke-width="2.2"/>
  <path d="M 139 35.5 L 143 39.5 M 135 34 L 139 38.5" fill="none" stroke="#b58524" stroke-width="1.8"/>
  <circle cx="121.5" cy="20.5" r="5.2" fill="#e36846" stroke="#3a332c" stroke-width="3"/>
  <circle cx="119.8" cy="18.8" r="1.5" fill="#fdfaf3" opacity="0.75"/>
  <!-- 左へ張り出して垂れる枝＋珊瑚の雫飾り -->
  <path d="M 121 67 C 113 64 105 62 101 64 C 97 66 95 76 94 87 C 93.6 91 97.4 93 99.6 90 C 102 82 104 75 108 72 C 113 71 118 74 123 77 Z" fill="#e8b84b" stroke="#3a332c" stroke-width="3.2"/>
  <path d="M 116 68.5 C 110 67 105 66 102 68" fill="none" stroke="#fae39e" stroke-width="2"/>
  <path d="M 97 80 C 99.5 83 100.5 86 100.5 88 C 100.5 90.8 98.8 92.4 97 92.4 C 95.2 92.4 93.5 90.8 93.5 88 C 93.5 86 95 83 97 80 Z" fill="#e36846" stroke="#3a332c" stroke-width="2.6"/>
  <circle cx="95.8" cy="86.8" r="1.3" fill="#fdfaf3" opacity="0.7"/>
  <!-- 右へ伸びて先で折れる枝＋桃色の小花 -->
  <path d="M 126 78 C 133 71 141 62 147 56 C 151 52.5 155 55 157 61 C 159 67 159.5 73 157 77 C 155 80 151.5 79 150 75 C 148.5 70 148.5 65 147 63.5 C 142 68 136 75 130 82 Z" fill="#e8b84b" stroke="#3a332c" stroke-width="3.2"/>
  <path d="M 133 74 C 139 68 144 63 149 59" fill="none" stroke="#fae39e" stroke-width="2.2"/>
  <g stroke="#3a332c" stroke-width="2.2">
    <ellipse cx="146.5" cy="55.5" rx="3.2" ry="4.4" fill="#fad0d0"/>
    <ellipse cx="150.5" cy="59.5" rx="4.4" ry="3.2" fill="#fad0d0"/>
    <ellipse cx="147.5" cy="64" rx="3.6" ry="4" fill="#e88c8c"/>
    <ellipse cx="142.5" cy="62.5" rx="4" ry="3" fill="#e88c8c"/>
    <ellipse cx="142" cy="57.5" rx="3.4" ry="3.8" fill="#fad0d0"/>
    <circle cx="146.2" cy="59.8" r="2.7" fill="#e8b84b" stroke-width="2"/>
  </g>
  <!-- 下の二股の脚（左） -->
  <path d="M 118 98 C 107 100 101 109 99 122 C 97 137 96.5 155 97.5 167 C 98 172.5 103.5 172.5 104.5 167 C 105.5 154 106.5 139 108 125 C 109 115 112 108 120 105 Z" fill="#e8b84b" stroke="#3a332c" stroke-width="3.4"/>
  <path d="M 111 108 C 104 116 101 132 100.5 152" fill="none" stroke="#fae39e" stroke-width="2.2"/>
  <!-- 下の二股の脚（右） -->
  <path d="M 140 98 C 151 99 159 107 162 120 C 165 134 165.5 152 164.5 164 C 164 169.5 158.5 169.5 157.5 164 C 156.5 151 155.5 136 153.5 124 C 151.5 113 147 106 138 104 Z" fill="#e8b84b" stroke="#3a332c" stroke-width="3.4"/>
  <path d="M 150 106 C 158 114 162 132 163 152" fill="none" stroke="#fae39e" stroke-width="2.2"/>
  <!-- 根元の大輪の花飾り（留め具） -->
  <g stroke="#3a332c" stroke-width="2.8">
    <ellipse cx="115" cy="104" rx="8.5" ry="6" transform="rotate(-28 115 104)" fill="#e88c8c"/>
    <ellipse cx="143" cy="104" rx="8.5" ry="6" transform="rotate(28 143 104)" fill="#e88c8c"/>
    <ellipse cx="129" cy="101.5" rx="7.5" ry="4.8" fill="#f8b195"/>
    <ellipse cx="117" cy="113" rx="7.5" ry="5.5" transform="rotate(22 117 113)" fill="#f8b195"/>
    <ellipse cx="141" cy="113" rx="7.5" ry="5.5" transform="rotate(-22 141 113)" fill="#f8b195"/>
    <ellipse cx="124" cy="105" rx="7" ry="5.5" transform="rotate(-12 124 105)" fill="#fad0d0"/>
    <ellipse cx="134" cy="105" rx="7" ry="5.5" transform="rotate(12 134 105)" fill="#fad0d0"/>
    <ellipse cx="129" cy="113.5" rx="6.8" ry="5" fill="#fad0d0"/>
    <circle cx="129" cy="107.5" r="6" fill="#e8b84b" stroke-width="2.8"/>
  </g>
  <circle cx="127.2" cy="105.6" r="1.4" fill="#fae39e"/>
  <circle cx="131.2" cy="108.8" r="1.2" fill="#fae39e"/>
  <!-- 花飾りから垂れる房飾り（左右） -->
  <path d="M 112 112 C 111 116 111 120 111 124" fill="none" stroke="#e88c8c" stroke-width="2.2"/>
  <circle cx="111" cy="125.5" r="2.8" fill="#e8b84b" stroke="#3a332c" stroke-width="2"/>
  <path d="M 111 128 L 107.5 139 M 111 128 L 111 141 M 111 128 L 114.5 139" fill="none" stroke="#e36846" stroke-width="2.2"/>
  <path d="M 146 112 C 147 116 147 120 147 124" fill="none" stroke="#e88c8c" stroke-width="2.2"/>
  <circle cx="147" cy="125.5" r="2.8" fill="#e8b84b" stroke="#3a332c" stroke-width="2"/>
  <path d="M 147 128 L 143.5 138 M 147 128 L 147 140 M 147 128 L 150.5 138" fill="none" stroke="#e36846" stroke-width="2.2"/>
</g>`;

/* 艹（くさかんむり）: 芽吹く二株の若草（小篆「艸」の二つの屮の骨格に一致） */
window.APP17_V2_RADICALS['艹'] = `
<g stroke-linecap="round" stroke-linejoin="round">
  <!-- 左株: 両側へ開く受け葉 -->
  <path d="M 76 114 C 60 102 52 82 55 52 C 56 43 65 42 69 50 C 74 66 76 88 82 106 Z" fill="#68a365" stroke="#3a332c" stroke-width="4.5"/>
  <path d="M 72 114 C 88 102 96 82 93 52 C 92 43 83 42 79 50 C 74 66 72 88 66 106 Z" fill="#68a365" stroke="#3a332c" stroke-width="4.5"/>
  <path d="M 62 56 C 61 72 64 88 72 100" fill="none" stroke="#b5dcb0" stroke-width="4"/>
  <path d="M 86 56 C 87 72 84 88 76 100" fill="none" stroke="#b5dcb0" stroke-width="4"/>
  <path d="M 60 76 C 64 86 68 94 74 102" fill="none" stroke="#3f7340" stroke-width="2.5"/>
  <path d="M 88 76 C 84 86 80 94 74 102" fill="none" stroke="#3f7340" stroke-width="2.5"/>
  <!-- 左株: 中央の若芽（茎） -->
  <path d="M 75 12 C 81 40 80 84 79 124 C 78 156 77 176 76 186 L 66 186 C 65 176 66 156 67 124 C 68 84 69 40 75 12 Z" fill="#68a365" stroke="#3a332c" stroke-width="4.5"/>
  <path d="M 73 26 C 72 66 71 110 71 150 C 71 164 71 174 71 180" fill="none" stroke="#b5dcb0" stroke-width="3.4"/>
  <path d="M 76 30 C 76 70 75 112 74 152" fill="none" stroke="#3f7340" stroke-width="2.2" opacity="0.8"/>

  <!-- 右株: 両側へ開く受け葉 -->
  <path d="M 130 114 C 114 102 106 82 109 52 C 110 43 119 42 123 50 C 128 66 130 88 136 106 Z" fill="#68a365" stroke="#3a332c" stroke-width="4.5"/>
  <path d="M 126 114 C 142 102 150 82 147 52 C 146 43 137 42 133 50 C 128 66 126 88 120 106 Z" fill="#68a365" stroke="#3a332c" stroke-width="4.5"/>
  <path d="M 116 56 C 115 72 118 88 126 100" fill="none" stroke="#b5dcb0" stroke-width="4"/>
  <path d="M 140 56 C 141 72 138 88 130 100" fill="none" stroke="#b5dcb0" stroke-width="4"/>
  <path d="M 114 76 C 118 86 122 94 128 102" fill="none" stroke="#3f7340" stroke-width="2.5"/>
  <path d="M 142 76 C 138 86 134 94 128 102" fill="none" stroke="#3f7340" stroke-width="2.5"/>
  <!-- 右株: 中央の若芽（茎） -->
  <path d="M 129 12 C 135 40 134 84 133 124 C 132 156 131 176 130 186 L 120 186 C 119 176 120 156 121 124 C 122 84 123 40 129 12 Z" fill="#68a365" stroke="#3a332c" stroke-width="4.5"/>
  <path d="M 127 26 C 126 66 125 110 125 150 C 125 164 125 174 125 180" fill="none" stroke="#b5dcb0" stroke-width="3.4"/>
  <path d="M 130 30 C 130 70 129 112 128 152" fill="none" stroke="#3f7340" stroke-width="2.2" opacity="0.8"/>
</g>`;

/* 穴（あな・あなかんむり）: 岩のアーチと天井から垂れる鍾乳岩（小篆「穴」の骨格に一致） */
window.APP17_V2_RADICALS['穴'] = `
<g stroke-linecap="round" stroke-linejoin="round">
  <!-- 岩のアーチ（天井の突起と左右の壁） -->
  <path d="M 54 184 L 54 68 C 54 44 72 26 94 18 C 98 11 102 11 106 18 C 128 26 146 44 146 68 L 146 184 L 128 184 L 128 70 C 128 54 116 46 100 44 C 84 46 72 54 72 70 L 72 184 Z" fill="#8e9aa3" stroke="#3a332c" stroke-width="5"/>
  <!-- 岩のハイライトと影 -->
  <path d="M 62 170 L 62 68 C 62 50 76 34 92 26" fill="none" stroke="#cbd4db" stroke-width="5"/>
  <path d="M 138 176 L 138 70 C 138 56 128 50 116 46" fill="none" stroke="#5d6870" stroke-width="4"/>
  <path d="M 106 20 C 118 26 130 36 138 50" fill="none" stroke="#cbd4db" stroke-width="3.4"/>
  <!-- 鍾乳岩（天井から垂れる二つの岩） -->
  <path d="M 76 58 C 72 78 78 100 90 96 C 99 92 102 76 98 58 C 92 52 82 52 76 58 Z" fill="#8e9aa3" stroke="#3a332c" stroke-width="4.5"/>
  <path d="M 80 64 C 79 76 82 86 88 90" fill="none" stroke="#cbd4db" stroke-width="3.2"/>
  <path d="M 124 58 C 128 78 122 100 110 96 C 101 92 98 76 102 58 C 108 52 118 52 124 58 Z" fill="#8e9aa3" stroke="#3a332c" stroke-width="4.5"/>
  <path d="M 118 64 C 119 76 116 86 110 90" fill="none" stroke="#cbd4db" stroke-width="3.2"/>
  <!-- 岩肌のひび割れ -->
  <path d="M 144 108 L 136 118 L 140 126" fill="none" stroke="#5d6870" stroke-width="2.6"/>
  <path d="M 54 122 L 62 130 L 58 140" fill="none" stroke="#5d6870" stroke-width="2.6"/>
  <!-- 屋根の苔 -->
  <path d="M 64 42 C 72 30 84 22 96 20" fill="none" stroke="#68a365" stroke-width="5"/>
  <ellipse cx="74" cy="36" rx="9" ry="5" transform="rotate(-32 74 36)" fill="#68a365" stroke="#3a332c" stroke-width="3"/>
</g>`;

/* 工（たくみ・こう）: 大工の定規と工具（甲骨文「工」のI字骨格に一致） */
window.APP17_V2_RADICALS['工'] = `
<g stroke-linecap="round" stroke-linejoin="round">
  <!-- 上定規（木の物差し） -->
  <path d="M 26 34 C 26 26 30 20 38 18 L 156 10 C 164 9 170 14 170 22 C 170 30 166 36 158 37 L 40 44 C 32 45 26 41 26 34 Z" fill="#9e6d43" stroke="#3a332c" stroke-width="5"/>
  <path d="M 36 26 L 154 17" fill="none" stroke="#d4ab82" stroke-width="3.8"/>
  <path d="M 40 40 L 158 33" fill="none" stroke="#6b4527" stroke-width="2.6"/>
  <path d="M 58 22 L 58 34 M 78 20 L 78 32 M 98 19 L 98 30 M 118 17 L 118 29 M 138 16 L 138 27" fill="none" stroke="#3a332c" stroke-width="2.4"/>
  <!-- 縦の柄（中央の柱） -->
  <path d="M 88 34 L 108 32 L 114 166 L 94 168 Z" fill="#9e6d43" stroke="#3a332c" stroke-width="5"/>
  <path d="M 95 42 L 100 158" fill="none" stroke="#d4ab82" stroke-width="3.4"/>
  <path d="M 106 40 L 110 160" fill="none" stroke="#6b4527" stroke-width="2.4"/>
  <!-- 留め金（上・下） -->
  <rect x="87" y="38" width="26" height="13" rx="4" fill="#8e9aa3" stroke="#3a332c" stroke-width="3.8"/>
  <rect x="93" y="146" width="26" height="13" rx="4" fill="#8e9aa3" stroke="#3a332c" stroke-width="3.8"/>
  <path d="M 92 42 L 106 42" fill="none" stroke="#cbd4db" stroke-width="2.6"/>
  <path d="M 98 150 L 112 150" fill="none" stroke="#cbd4db" stroke-width="2.6"/>
  <!-- 下定規（木の物差し・右上がり） -->
  <path d="M 28 170 C 28 164 32 160 40 160 L 168 152 C 176 151 180 157 180 164 C 180 172 176 178 168 179 L 40 187 C 32 188 28 183 28 176 Z" fill="#9e6d43" stroke="#3a332c" stroke-width="5"/>
  <path d="M 40 166 L 164 158" fill="none" stroke="#d4ab82" stroke-width="3.8"/>
  <path d="M 42 183 L 168 175" fill="none" stroke="#6b4527" stroke-width="2.6"/>
  <path d="M 58 164 L 58 176 M 78 162 L 78 174 M 98 161 L 98 173 M 118 159 L 118 171 M 138 158 L 138 170 M 158 157 L 158 169" fill="none" stroke="#3a332c" stroke-width="2.4"/>
</g>`;

/* 化（か・へんか）: 立つ人と逆さまに宙返りする人（甲骨文「化」の二人の骨格に一致） */
window.APP17_V2_RADICALS['化'] = `
<g stroke-linecap="round" stroke-linejoin="round">
  <!-- 左: まっすぐ立つ人 -->
  <circle cx="70" cy="28" r="10.5" fill="#f4dec2" stroke="#3a332c" stroke-width="4.6"/>
  <path d="M 59 27 C 58 14 79 11 81 24 C 75 20 66 20 59 27 Z" fill="#3a332c" stroke="#3a332c" stroke-width="3.6"/>
  <path d="M 72 128 L 74 182 L 64 186 L 62 180 L 66 176 L 62 128 Z" fill="#4d7ea8" stroke="#3a332c" stroke-width="4.6"/>
  <path d="M 70 128 L 78 186 L 88 186 L 86 180 L 78 128 Z" fill="#4d7ea8" stroke="#3a332c" stroke-width="4.6"/>
  <path d="M 62 42 C 72 36 82 40 84 52 C 86 70 86 94 84 112 C 82 122 78 128 74 132 L 66 132 C 60 122 58 106 58 88 C 58 68 58 50 62 42 Z" fill="#4d7ea8" stroke="#3a332c" stroke-width="5"/>
  <path d="M 65 50 C 63 68 63 90 66 108" fill="none" stroke="#9fc3e0" stroke-width="4"/>
  <path d="M 80 50 C 82 70 82 92 79 110" fill="none" stroke="#2d5478" stroke-width="3"/>
  <!-- 左: 体の前で下げた手 -->
  <path d="M 60 78 C 54 88 50 102 48 116 C 46 126 50 132 56 130 C 62 124 64 110 66 96 Z" fill="#4d7ea8" stroke="#3a332c" stroke-width="4.6"/>
  <circle cx="50" cy="124" r="6" fill="#f4dec2" stroke="#3a332c" stroke-width="4"/>

  <!-- 右: 逆さまに宙返りする人 -->
  <circle cx="136" cy="170" r="11" fill="#f4dec2" stroke="#3a332c" stroke-width="4.6"/>
  <path d="M 125 176 C 128 184 144 186 148 176 C 144 180 132 182 125 176 Z" fill="#3a332c" stroke="#3a332c" stroke-width="3"/>
  <path d="M 126 106 C 118 82 110 52 108 22 C 108 11 120 10 122 21 C 126 50 134 78 138 102 Z" fill="#4d7ea8" stroke="#3a332c" stroke-width="4.8"/>
  <path d="M 132 106 C 132 84 133 60 135 42 C 137 33 147 36 146 45 C 144 64 142 86 140 104 Z" fill="#4d7ea8" stroke="#3a332c" stroke-width="4.8"/>
  <path d="M 126 110 C 134 98 146 104 148 116 C 150 132 150 144 146 154 C 142 160 132 160 126 154 C 122 140 122 122 126 110 Z" fill="#4d7ea8" stroke="#3a332c" stroke-width="5"/>
  <path d="M 130 116 C 129 130 130 142 134 152" fill="none" stroke="#9fc3e0" stroke-width="3.6"/>
  <!-- 右: 横へ伸ばした手 -->
  <path d="M 140 114 C 148 104 156 94 162 90 C 166 87 170 93 166 99 C 158 112 150 124 144 132 Z" fill="#4d7ea8" stroke="#3a332c" stroke-width="4.6"/>
  <circle cx="165" cy="94" r="6.5" fill="#f4dec2" stroke="#3a332c" stroke-width="4"/>
</g>`;

/* 交（こう・まじわる）: 足を交差して座る人（金文「交」の骨格に一致） */
window.APP17_V2_RADICALS['交'] = `
<g stroke-linecap="round" stroke-linejoin="round">
  <!-- あぐらをかく脚（奥→手前で交差） -->
  <path d="M 86 112 C 88 132 102 148 122 160 C 138 170 152 176 160 180 C 166 184 162 192 152 188 C 132 182 110 172 92 156 C 82 146 78 130 80 114 Z" fill="#4d7ea8" stroke="#3a332c" stroke-width="5"/>
  <ellipse cx="156" cy="182" rx="10" ry="7" transform="rotate(16 156 182)" fill="#f4dec2" stroke="#3a332c" stroke-width="4.2"/>
  <path d="M 114 112 C 112 130 100 146 84 158 C 70 168 58 176 50 182 C 44 186 50 192 58 188 C 80 176 100 166 116 150 C 126 140 130 126 126 114 Z" fill="#4d7ea8" stroke="#3a332c" stroke-width="5"/>
  <ellipse cx="54" cy="184" rx="10" ry="7" transform="rotate(-18 54 184)" fill="#f4dec2" stroke="#3a332c" stroke-width="4.2"/>
  <path d="M 84 124 C 92 140 108 152 128 162" fill="none" stroke="#9fc3e0" stroke-width="3.6"/>
  <!-- 両腕（左右へ広げる） -->
  <path d="M 86 70 C 70 78 52 96 40 112 C 36 118 42 126 50 122 C 64 112 78 100 90 92 Z" fill="#4d7ea8" stroke="#3a332c" stroke-width="4.8"/>
  <circle cx="42" cy="116" r="8" fill="#f4dec2" stroke="#3a332c" stroke-width="4.2"/>
  <path d="M 114 70 C 132 76 152 88 166 100 C 172 105 168 116 160 112 C 144 102 128 94 112 90 Z" fill="#4d7ea8" stroke="#3a332c" stroke-width="4.8"/>
  <circle cx="166" cy="106" r="8" fill="#f4dec2" stroke="#3a332c" stroke-width="4.2"/>
  <!-- 胴体 -->
  <path d="M 86 66 C 96 60 108 60 116 68 C 120 82 118 100 114 116 L 88 116 C 84 100 82 82 86 66 Z" fill="#4d7ea8" stroke="#3a332c" stroke-width="5"/>
  <path d="M 92 72 C 90 86 91 100 96 110" fill="none" stroke="#9fc3e0" stroke-width="3.8"/>
  <!-- 頭と髪 -->
  <circle cx="100" cy="46" r="14" fill="#f4dec2" stroke="#3a332c" stroke-width="4.8"/>
  <path d="M 86 42 C 86 24 114 24 114 42 C 108 34 92 34 86 42 Z" fill="#3a332c" stroke="#3a332c" stroke-width="3.6"/>
  <circle cx="100" cy="25" r="6" fill="#3a332c" stroke="#3a332c" stroke-width="3.6"/>
  <!-- 顔 -->
  <path d="M 94 46 C 95 48 97 48 98 46 M 103 46 C 104 48 106 48 107 46" fill="none" stroke="#3a332c" stroke-width="2.4"/>
  <path d="M 96 53 C 98 55 102 55 104 53" fill="none" stroke="#3a332c" stroke-width="2.4"/>
</g>`;

/* 宀（うかんむり・いえ）: 切妻屋根と柱（甲骨文「宀」の骨格に一致） */
window.APP17_V2_RADICALS['宀'] = `
<g stroke-linecap="round" stroke-linejoin="round">
  <!-- 左右の柱 -->
  <path d="M 55 92 L 71 90 L 73 186 L 57 186 Z" fill="#9e6d43" stroke="#3a332c" stroke-width="5"/>
  <path d="M 61 98 L 63 180" fill="none" stroke="#d4ab82" stroke-width="3.4"/>
  <path d="M 67 98 L 69 180" fill="none" stroke="#6b4527" stroke-width="2.2"/>
  <path d="M 129 90 L 145 92 L 143 186 L 127 186 Z" fill="#9e6d43" stroke="#3a332c" stroke-width="5"/>
  <path d="M 135 98 L 137 180" fill="none" stroke="#d4ab82" stroke-width="3.4"/>
  <path d="M 141 98 L 139 180" fill="none" stroke="#6b4527" stroke-width="2.2"/>
  <!-- 柱の石座 -->
  <ellipse cx="65" cy="184" rx="15" ry="5" fill="#8e9aa3" stroke="#3a332c" stroke-width="3.8"/>
  <ellipse cx="135" cy="184" rx="15" ry="5" fill="#8e9aa3" stroke="#3a332c" stroke-width="3.8"/>
  <!-- 屋根（切妻・茅葺き） -->
  <path d="M 100 12 C 104 22 110 28 120 34 C 134 44 146 60 152 80 C 156 94 150 102 140 100 C 128 96 116 90 100 86 C 84 90 72 96 60 100 C 50 102 44 94 48 80 C 54 60 66 44 80 34 C 90 28 96 22 100 12 Z" fill="#9e6d43" stroke="#3a332c" stroke-width="5.2"/>
  <path d="M 96 24 C 80 42 64 64 58 88" fill="none" stroke="#d4ab82" stroke-width="4"/>
  <path d="M 104 24 C 120 42 136 64 142 88" fill="none" stroke="#6b4527" stroke-width="3.2"/>
  <path d="M 100 26 C 96 48 92 70 88 90 M 104 30 C 106 52 110 72 116 92 M 82 48 C 76 64 72 80 70 92 M 122 48 C 128 64 132 80 136 92" fill="none" stroke="#6b4527" stroke-width="2.4" opacity="0.7"/>
  <!-- 棟飾り（金の玉） -->
  <ellipse cx="100" cy="16" rx="8" ry="7" fill="#e8b84b" stroke="#3a332c" stroke-width="3.8"/>
  <ellipse cx="97.5" cy="13.5" rx="2.6" ry="2" fill="#fae39e"/>
</g>`;

/* 禾（のぎへん・いね）: 穂を垂らす稲（甲骨文「禾」の骨格に一致） */
window.APP17_V2_RADICALS['禾'] = `
<g stroke-linecap="round" stroke-linejoin="round">
  <!-- 根本の葉（三方向へ開く） -->
  <path d="M 98 154 C 86 158 74 162 66 172 C 62 178 68 184 76 180 C 86 174 94 170 102 168 Z" fill="#68a365" stroke="#3a332c" stroke-width="4.4"/>
  <path d="M 100 168 C 100 174 100 180 98 186 C 96 190 104 190 106 184 C 108 178 108 172 106 166 Z" fill="#68a365" stroke="#3a332c" stroke-width="4.2"/>
  <path d="M 104 156 C 114 162 124 168 130 176 C 134 182 128 187 120 182 C 112 176 106 172 100 168 Z" fill="#68a365" stroke="#3a332c" stroke-width="4.4"/>
  <!-- 中左の葉 -->
  <path d="M 100 92 C 88 94 76 102 68 116 C 64 124 70 130 76 126 C 86 116 94 110 104 106 Z" fill="#68a365" stroke="#3a332c" stroke-width="4.6"/>
  <path d="M 96 98 C 86 104 78 112 74 122" fill="none" stroke="#b5dcb0" stroke-width="3.2"/>
  <!-- 茎 -->
  <path d="M 104 28 C 108 58 104 96 100 124 C 98 146 96 164 96 176 C 94 182 100 186 104 180 C 106 162 108 142 110 122 C 114 94 116 58 112 30 Z" fill="#68a365" stroke="#3a332c" stroke-width="5"/>
  <path d="M 106 38 C 108 64 106 96 103 122" fill="none" stroke="#b5dcb0" stroke-width="3.2"/>
  <path d="M 109 44 C 111 68 108 98 105 124" fill="none" stroke="#3f7340" stroke-width="2.2"/>
  <!-- 右上の葉 -->
  <path d="M 108 54 C 116 46 124 40 132 36 C 136 34 138 40 134 44 C 126 52 118 60 112 70 Z" fill="#68a365" stroke="#3a332c" stroke-width="4.6"/>
  <path d="M 114 56 C 122 50 128 44 132 40" fill="none" stroke="#b5dcb0" stroke-width="3"/>
  <!-- 垂れる稲穂（左上へ弧を描いて垂れる） -->
  <path d="M 106 24 C 96 18 82 24 76 38 C 72 48 72 58 76 66 C 80 64 82 56 84 48 C 88 38 96 32 106 32 Z" fill="#68a365" stroke="#3a332c" stroke-width="4.6"/>
  <!-- 稲穂の実（金） -->
  <ellipse cx="94" cy="27" rx="6.5" ry="4.2" transform="rotate(-28 94 27)" fill="#e8b84b" stroke="#3a332c" stroke-width="3"/>
  <ellipse cx="84" cy="35" rx="6.5" ry="4.2" transform="rotate(-48 84 35)" fill="#e8b84b" stroke="#3a332c" stroke-width="3"/>
  <ellipse cx="78" cy="47" rx="6.5" ry="4.2" transform="rotate(-72 78 47)" fill="#e8b84b" stroke="#3a332c" stroke-width="3"/>
  <ellipse cx="78" cy="60" rx="6.0" ry="4.0" transform="rotate(-88 78 60)" fill="#e8b84b" stroke="#3a332c" stroke-width="3"/>
  <ellipse cx="92" cy="24" rx="2.4" ry="1.4" transform="rotate(-28 92 24)" fill="#fae39e"/>
  <ellipse cx="83" cy="34" rx="2.4" ry="1.4" transform="rotate(-48 83 34)" fill="#fae39e"/>
  <ellipse cx="78" cy="59" rx="2.2" ry="1.2" transform="rotate(-88 78 59)" fill="#fae39e"/>
</g>`;

/* 丁（ちょう・くぎのあたま）: 四角い鉄の鋲（甲骨文「丁」の骨格に一致） */
window.APP17_V2_RADICALS['丁'] = `
<g stroke-linecap="round" stroke-linejoin="round">
  <!-- 角釘の頭（正方形の鉄板） -->
  <path d="M 82 46 C 102 42 126 44 140 50 C 148 54 150 62 150 74 L 148 138 C 148 150 142 158 132 160 C 114 162 92 160 78 154 C 68 150 64 142 64 130 L 62 70 C 62 58 68 50 82 46 Z" fill="#8e9aa3" stroke="#3a332c" stroke-width="5.5"/>
  <!-- 縁のハイライト・影 -->
  <path d="M 74 62 C 88 54 116 52 136 58" fill="none" stroke="#cbd4db" stroke-width="4.4"/>
  <path d="M 76 146 C 92 154 118 156 138 150" fill="none" stroke="#5d6870" stroke-width="4"/>
  <path d="M 68 78 L 70 132" fill="none" stroke="#cbd4db" stroke-width="3.2"/>
  <!-- 中央のくぼみ（四角い穴） -->
  <path d="M 90 72 C 100 70 112 70 120 74 C 126 76 128 82 128 90 L 126 130 C 126 138 122 142 114 142 C 104 144 94 142 86 138 C 80 134 78 128 78 120 L 78 84 C 78 76 82 73 90 72 Z" fill="#5d6870" stroke="#3a332c" stroke-width="4.4"/>
  <path d="M 88 76 C 100 73 110 73 120 77" fill="none" stroke="#8e9aa3" stroke-width="3"/>
  <!-- 光沢 -->
  <ellipse cx="86" cy="56" rx="10" ry="4" transform="rotate(-18 86 56)" fill="#fff6e8" opacity="0.8"/>
</g>`;

/* 寸（すん・みのしるし）: 手と脈のしるし（金文「寸」の骨格に一致） */
window.APP17_V2_RADICALS['寸'] = `
<g stroke-linecap="round" stroke-linejoin="round">
  <!-- 左の手（手前の小さい手） -->
  <path d="M 30 30 C 46 28 60 36 63 50 C 65 60 59 70 52 76 C 46 80 40 82 34 82 C 28 82 26 78 28 72 C 32 64 36 58 34 50 C 32 42 28 38 30 30 Z" fill="#f4dec2" stroke="#3a332c" stroke-width="5"/>
  <path d="M 50 74 C 60 80 64 94 62 110 C 60 126 58 140 60 150 C 56 156 48 154 46 146 C 44 132 42 114 38 100 C 36 92 40 82 50 74 Z" fill="#f4dec2" stroke="#3a332c" stroke-width="5"/>
  <path d="M 50 74 C 42 78 34 80 26 82 C 20 84 22 92 30 92 C 38 92 46 88 52 84 Z" fill="#f4dec2" stroke="#3a332c" stroke-width="4.6"/>
  <path d="M 40 36 C 48 38 54 44 56 54" fill="none" stroke="#fff6e8" stroke-width="3.8"/>
  <path d="M 52 88 C 52 108 50 128 52 144" fill="none" stroke="#d6b692" stroke-width="3"/>

  <!-- 右の手（指を左へ伸ばす大きい手） -->
  <!-- 4本の指 -->
  <path d="M 148 34 C 136 26 112 25 92 32 C 84 35 82 44 90 48 C 106 48 128 48 144 48 C 150 46 152 38 148 34 Z" fill="#f4dec2" stroke="#3a332c" stroke-width="4.8"/>
  <path d="M 150 64 C 136 60 112 64 92 70 C 84 72 82 82 90 86 C 108 86 130 82 146 80 C 152 78 154 68 150 64 Z" fill="#f4dec2" stroke="#3a332c" stroke-width="4.8"/>
  <path d="M 148 94 C 136 92 114 96 94 102 C 86 104 84 114 92 118 C 110 116 132 112 144 108 C 150 106 152 98 148 94 Z" fill="#f4dec2" stroke="#3a332c" stroke-width="4.8"/>
  <path d="M 144 124 C 132 122 112 126 92 132 C 84 134 82 144 90 148 C 108 144 128 140 140 136 C 146 134 148 128 144 124 Z" fill="#f4dec2" stroke="#3a332c" stroke-width="4.8"/>
  <!-- 手のひら〜手首〜腕 -->
  <path d="M 140 30 C 152 32 160 44 162 62 L 164 104 C 164 120 160 132 158 144 C 158 156 162 170 166 184 C 164 190 154 190 152 184 C 146 168 140 152 136 138 C 132 124 130 108 132 88 C 132 68 134 50 138 36 Z" fill="#f4dec2" stroke="#3a332c" stroke-width="5"/>
  <!-- 指のハイライト -->
  <path d="M 96 38 C 112 32 130 32 144 38 M 96 74 C 112 68 130 66 144 68 M 98 106 C 112 102 128 98 142 98 M 96 136 C 110 132 126 128 138 128" fill="none" stroke="#fff6e8" stroke-width="3.4"/>
  <!-- 脈のしるし（金の腕輪＋朱の脈拍マーク） -->
  <path d="M 143 150 C 149 154 157 156 163 154 L 165 164 C 159 166 151 164 145 160 Z" fill="#e8b84b" stroke="#3a332c" stroke-width="3.8"/>
  <circle cx="154" cy="162" r="3.6" fill="#fae39e"/>
  <path d="M 114 174 L 123 174 L 127 166 L 132 180 L 136 172 L 146 172" fill="none" stroke="#e36846" stroke-width="3.6"/>
  <circle cx="150" cy="172" r="3" fill="#e36846" stroke="#3a332c" stroke-width="1.8"/>
</g>`;

/* 早（そう・はやい）: 草や甲の上から昇る朝日（小篆「早」の骨格に一致） */
window.APP17_V2_RADICALS['早'] = `
<g stroke-linecap="round" stroke-linejoin="round">
  <!-- 朝日の光線 -->
  <path d="M 65 18 L 69 10 L 75 17 Z" fill="#e8b84b" stroke="#3a332c" stroke-width="3.4"/>
  <path d="M 94 14 L 100 7 L 106 14 Z" fill="#e8b84b" stroke="#3a332c" stroke-width="3.4"/>
  <path d="M 125 17 L 131 10 L 135 18 Z" fill="#e8b84b" stroke="#3a332c" stroke-width="3.4"/>
  <!-- 朝日（上のお日さま） -->
  <ellipse cx="100" cy="38" rx="34" ry="24" fill="#e36846" stroke="#3a332c" stroke-width="5.5"/>
  <ellipse cx="91" cy="31" rx="17" ry="8" fill="#f8b195"/>
  <ellipse cx="100" cy="38" rx="15" ry="9" fill="#fae39e"/>
  <!-- 地平線の帯 -->
  <path d="M 62 33 C 62 31 64 30 66 30 L 134 30 C 136 30 138 31 138 33 L 138 43 C 138 45 136 46 134 46 L 66 46 C 64 46 62 45 62 43 Z" fill="#e8b84b" stroke="#3a332c" stroke-width="4"/>
  <!-- 下の緑の丘（苗を包む甲） -->
  <ellipse cx="100" cy="102" rx="38" ry="28" fill="#68a365" stroke="#3a332c" stroke-width="5.5"/>
  <ellipse cx="88" cy="90" rx="19" ry="9" transform="rotate(-14 88 90)" fill="#b5dcb0"/>
  <path d="M 70 116 C 82 124 100 128 118 124 C 128 121 134 116 136 110 C 138 122 126 132 100 132 C 78 132 66 124 64 112 Z" fill="#3f7340"/>
  <!-- 丘をわたる帯 -->
  <path d="M 68 98 C 68 96 70 95 72 95 L 128 95 C 130 95 132 96 132 98 L 132 106 C 132 108 130 109 128 109 L 72 109 C 70 109 68 108 68 106 Z" fill="#e8b84b" stroke="#3a332c" stroke-width="4"/>
  <!-- 中央の苗の茎（下へ伸びる） -->
  <path d="M 95 72 C 98 68 102 68 105 72 L 105 184 C 102 189 98 189 95 184 Z" fill="#68a365" stroke="#3a332c" stroke-width="5"/>
  <path d="M 98 78 C 98 110 98 150 98 180" fill="none" stroke="#b5dcb0" stroke-width="3"/>
  <path d="M 102 82 C 102 114 102 150 102 178" fill="none" stroke="#3f7340" stroke-width="2.2"/>
  <!-- 丘の両脇の若草 -->
  <path d="M 68 106 C 62 96 60 88 62 80 C 66 86 70 94 72 102 Z" fill="#68a365" stroke="#3a332c" stroke-width="3.8"/>
  <path d="M 132 106 C 138 96 140 88 138 80 C 134 86 130 94 128 102 Z" fill="#68a365" stroke="#3a332c" stroke-width="3.8"/>
</g>`;
