/* app17 v2 小2 ようす・こと（バッチ 2-6: 26字）
 * 象形: 楽・午・黄・才・万
 * 指事: 元・今（既存準拠で ideograph）
 * 会意: 外・古・公・黒・弱・直・同・内・半
 * 形声: 歌・汽・強・書・新・親・数・点・頭・理
 *   共通部首統一（illustrationParts）: 歌・汽・古・黒・書・新・親・数・直・点・頭・同・理
 * 各字の最古古文字（甲骨文・金文・小篆・部品古文字）の姿勢・重心・シルエットに
 * 一致させた図鑑トーンSVG。統一パレット（和紙 / 水 / 葉 / 木・土 / 太陽 / 金 / 肌 / 岩 / 藍 / 桃）＋墨線 #3a332c。
 */
window.APP17_V2_ITEMS = window.APP17_V2_ITEMS || [];

(function () {
  'use strict';

  /* =========================================================
     外 — 小篆（左に夜の三日月「夕」、右にひびの入ったうらなう骨「卜」）
     bbox目安: x=49..157, y=26..175（小篆「外」のシルエットと完全整合・図鑑トーン）
     ========================================================= */
  var GAI_SVG = [
    '<g stroke-linecap="round" stroke-linejoin="round">',
    '  <!-- 左側: 夜の三日月（夕・小篆「外」左側の優雅な三日月シルエットに一致） -->',
    '  <path d="M 92 34 C 66 44 49 70 49 98 C 49 124 62 144 82 152 C 72 134 69 112 72 88 C 75 68 83 50 96 36 C 95 34 93 33 92 34 Z" fill="#e8b84b" stroke="#3a332c" stroke-width="4.6"/>',
    '  <!-- 三日月の柔らかな光沢と内側の陰影（串刺し線なしの自然な月面表現） -->',
    '  <path d="M 79 46 C 63 64 57 86 60 112 C 62 124 66 134 72 141" fill="none" stroke="#fae39e" stroke-width="3.8"/>',
    '  <path d="M 65 94 C 66 108 69 122 75 134" fill="none" stroke="#c99632" stroke-width="2.4"/>',
    '  <circle cx="62" cy="82" r="2.8" fill="#d9a538" opacity="0.65"/>',
    '  <circle cx="63" cy="108" r="2.2" fill="#d9a538" opacity="0.6"/>',
    '  <!-- 右側: ひびの入ったうらなう獣骨・亀甲（卜・小篆「外」右側の縦軸＋右斜め下のひび枝に一致） -->',
    '  <!-- 骨の本体（上下に明確な骨頭・関節のくびれを持つ古代の卜骨） -->',
    '  <path d="M 111 33 C 109 25 117 22 123 26 C 129 22 137 25 135 33 C 134 38 131 41 131 47 L 130 154 C 130 160 133 163 134 168 C 135 174 128 177 122 173 C 116 177 109 174 110 168 C 111 163 114 160 114 154 L 115 47 C 115 41 112 38 111 33 Z" fill="#f4dec2" stroke="#3a332c" stroke-width="4.6"/>',
    '  <!-- 骨の立体ハイライトと影 -->',
    '  <path d="M 119 42 L 119 158" fill="none" stroke="#fff6e8" stroke-width="3.2"/>',
    '  <path d="M 127 44 L 126 156" fill="none" stroke="#d4ab82" stroke-width="2.6"/>',
    '  <!-- 右横〜やや斜め下へ張り出す骨片と、焼灼点から走る卜占のひび（小篆「外」右枝の角度に整合） -->',
    '  <path d="M 130 74 C 141 80 151 87 157 96 C 160 101 155 107 149 105 C 141 100 135 96 129 93 Z" fill="#f4dec2" stroke="#3a332c" stroke-width="4.4"/>',
    '  <!-- 焼灼のくぼみ（鑽鑿の焦げ跡）とくっきり走る縦・横枝の亀裂（ひび） -->',
    '  <ellipse cx="123" cy="82" rx="4.4" ry="5.6" fill="#7a5130" stroke="#3a332c" stroke-width="2.4"/>',
    '  <path d="M 123 44 L 122 76 L 123 118 L 121 154" fill="none" stroke="#4a2f1a" stroke-width="3.2"/>',
    '  <path d="M 126 82 L 139 88 L 152 98" fill="none" stroke="#4a2f1a" stroke-width="3.4"/>',
    '  <path d="M 122 114 L 117 121 M 123 132 L 128 139" fill="none" stroke="#7a5130" stroke-width="2.2"/>',
    '</g>'
  ].join('');

  /* =========================================================
     楽 — 甲骨文「樂」（木の台の上に二対の絹糸の輪「幺幺」と鈴）
     bbox目安: x=68..132, y=24..175
     ========================================================= */
  var RAKU_SVG = [
    '<g stroke-linecap="round" stroke-linejoin="round">',
    '  <!-- 木の台の中央支柱 -->',
    '  <path d="M 94 84 L 106 84 L 106 172 C 106 176 94 176 94 172 Z" fill="#9e6d43" stroke="#3a332c" stroke-width="4.4"/>',
    '  <path d="M 99 90 L 99 168" fill="none" stroke="#d4ab82" stroke-width="2.6"/>',
    '  <!-- 中段の横枝（左右へ張る木枠） -->',
    '  <path d="M 100 112 C 90 100 80 90 72 82 C 68 78 72 72 78 74 C 88 82 96 92 104 102 Z" fill="#9e6d43" stroke="#3a332c" stroke-width="4.2"/>',
    '  <path d="M 100 112 C 110 100 120 90 128 82 C 132 78 128 72 122 74 C 112 82 104 92 96 102 Z" fill="#9e6d43" stroke="#3a332c" stroke-width="4.2"/>',
    '  <!-- 下の左右の脚（根の張り） -->',
    '  <path d="M 96 138 C 88 150 78 162 70 172 C 66 176 72 178 78 174 C 88 164 96 154 102 144 Z" fill="#9e6d43" stroke="#3a332c" stroke-width="4.2"/>',
    '  <path d="M 104 138 C 112 150 122 162 130 172 C 134 176 128 178 122 174 C 112 164 104 154 98 144 Z" fill="#9e6d43" stroke="#3a332c" stroke-width="4.2"/>',
    '  <!-- 左の絹糸の束（幺） -->',
    '  <ellipse cx="84" cy="40" rx="12" ry="15" fill="#e88c8c" stroke="#3a332c" stroke-width="4.4"/>',
    '  <ellipse cx="84" cy="66" rx="12" ry="14" fill="#e88c8c" stroke="#3a332c" stroke-width="4.4"/>',
    '  <ellipse cx="84" cy="39" rx="4.5" ry="6" fill="#fad0d0"/>',
    '  <!-- 右の絹糸の束（幺） -->',
    '  <ellipse cx="116" cy="40" rx="12" ry="15" fill="#e88c8c" stroke="#3a332c" stroke-width="4.4"/>',
    '  <ellipse cx="116" cy="66" rx="12" ry="14" fill="#e88c8c" stroke="#3a332c" stroke-width="4.4"/>',
    '  <ellipse cx="116" cy="39" rx="4.5" ry="6" fill="#fad0d0"/>',
    '  <!-- 中央の青銅の鈴 -->',
    '  <circle cx="100" cy="76" r="10" fill="#e8b84b" stroke="#3a332c" stroke-width="4.2"/>',
    '  <path d="M 95 76 L 105 76 M 100 76 L 100 84" fill="none" stroke="#3a332c" stroke-width="2.8"/>',
    '</g>'
  ].join('');

  /* =========================================================
     強 — 小篆（左に強く張った反り弓＋結び「弘」、右に殻の硬い甲虫「虫」）
     図鑑トーン（キャラ顔・きらめきなし）、小篆「強」の弓の向き（右へ二重湾曲）と bbox(x=52..148, y=24..176) に整合
     ========================================================= */
  var KYO_SVG = [
    '<g stroke-linecap="round" stroke-linejoin="round">',
    '  <!-- 弘：左の強く張った反り弓（左側にピンと張った弦） -->',
    '  <path d="M 58 28 L 58 172" fill="none" stroke="#3a332c" stroke-width="6.4"/>',
    '  <path d="M 58 28 L 58 172" fill="none" stroke="#f4dec2" stroke-width="2.4"/>',
    '  <!-- 反り弓の本体（小篆「強」左側の「弓」と同じく右向き二重湾曲シルエット） -->',
    '  <path d="M 58 28 C 78 28 88 42 88 60 C 88 76 74 86 64 96 C 78 104 90 120 88 142 C 86 160 76 170 58 172" fill="none" stroke="#3a332c" stroke-width="15"/>',
    '  <path d="M 58 28 C 78 28 88 42 88 60 C 88 76 74 86 64 96 C 78 104 90 120 88 142 C 86 160 76 170 58 172" fill="none" stroke="#9e6d43" stroke-width="8.4"/>',
    '  <path d="M 63 32 C 76 34 84 46 84 60 C 84 72 75 81 67 90" fill="none" stroke="#d4ab82" stroke-width="2.6"/>',
    '  <path d="M 70 103 C 81 112 85 126 84 142 C 82 155 74 164 63 168" fill="none" stroke="#d4ab82" stroke-width="2.6"/>',
    '  <!-- 弓弭（上下の弦かけ）と握り革 -->',
    '  <circle cx="58" cy="28" r="5.2" fill="#e8b84b" stroke="#3a332c" stroke-width="3.4"/>',
    '  <circle cx="58" cy="172" r="5.2" fill="#e8b84b" stroke="#3a332c" stroke-width="3.4"/>',
    '  <ellipse cx="67" cy="96" rx="8" ry="11" fill="#e36846" stroke="#3a332c" stroke-width="3.8"/>',
    '  <path d="M 62 92 L 73 94 M 62 100 L 73 102" fill="none" stroke="#f8b195" stroke-width="2.2"/>',
    '  <!-- 弘：右上の弦の結び・環（厶：小篆の丸い結び輪に一致） -->',
    '  <path d="M 124 26 C 112 38 104 52 106 62 C 108 68 120 68 136 62 C 143 58 147 54 147 62" fill="none" stroke="#3a332c" stroke-width="13"/>',
    '  <path d="M 124 26 C 112 38 104 52 106 62 C 108 68 120 68 136 62 C 143 58 147 54 147 62" fill="none" stroke="#e8b84b" stroke-width="6.8"/>',
    '  <path d="M 122 30 C 112 40 107 50 108 58 C 110 63 120 64 134 58" fill="none" stroke="#fae39e" stroke-width="2.4"/>',
    '  <path d="M 136 46 L 148 68" fill="none" stroke="#3a332c" stroke-width="9"/>',
    '  <path d="M 136 46 L 148 68" fill="none" stroke="#e8b84b" stroke-width="4.2"/>',
    '  <!-- 虫：殻の硬い甲虫（図鑑トーン・コンパクトに右下に収める） -->',
    '  <!-- 触角 -->',
    '  <path d="M 118 88 C 112 80 108 78 104 78 M 132 88 C 138 80 142 78 146 78" fill="none" stroke="#3a332c" stroke-width="3.8"/>',
    '  <!-- 脚（左右3対・小篆の右幅内に収める） -->',
    '  <path d="M 108 114 L 99 108 L 97 116 M 142 114 L 151 108 L 153 116" fill="none" stroke="#3a332c" stroke-width="4"/>',
    '  <path d="M 105 134 L 96 136 L 95 148 M 145 134 L 154 136 L 155 148" fill="none" stroke="#3a332c" stroke-width="4"/>',
    '  <path d="M 109 156 L 101 167 L 100 175 M 141 156 L 149 167 L 150 175" fill="none" stroke="#3a332c" stroke-width="4"/>',
    '  <!-- 硬い甲羅の胴体（前翅・鞘翅） -->',
    '  <path d="M 106 112 C 104 134 106 156 125 172 C 144 156 146 134 144 112 C 136 106 114 106 106 112 Z" fill="#68a365" stroke="#3a332c" stroke-width="4.6"/>',
    '  <!-- 鞘翅の中央合わせ目と筋 -->',
    '  <path d="M 125 110 L 125 170" fill="none" stroke="#3a332c" stroke-width="3.4"/>',
    '  <path d="M 114 118 C 112 134 114 149 119 160 M 136 118 C 138 134 136 149 131 160" fill="none" stroke="#3f7340" stroke-width="2.6"/>',
    '  <path d="M 113 120 C 111 132 112 145 116 155" fill="none" stroke="#b5dcb0" stroke-width="3"/>',
    '  <!-- 前胸背板と頭部 -->',
    '  <path d="M 109 98 C 114 90 136 90 141 98 L 144 112 C 134 116 116 116 106 112 Z" fill="#3f7340" stroke="#3a332c" stroke-width="4.4"/>',
    '  <path d="M 115 98 C 120 95 130 95 135 98" fill="none" stroke="#8fbf6a" stroke-width="2.4"/>',
    '  <ellipse cx="125" cy="90" rx="11" ry="8" fill="#3f7340" stroke="#3a332c" stroke-width="4.2"/>',
    '  <circle cx="118" cy="89" r="2.2" fill="#3a332c"/>',
    '  <circle cx="132" cy="89" r="2.2" fill="#3a332c"/>',
    '</g>'
  ].join('');

  /* =========================================================
     元 — 甲骨文（左向きにひざまずく古代の人「儿」＋頭頂を強調する横線「二」）
     Wave 1-A の「儿」と統一感ある図鑑トーン（歩くポーズ・現代服・キャラ顔なし）
     bbox目安: x=49..149, y=28..174
     ========================================================= */
  var GEN_SVG = [
    '<g stroke-linecap="round" stroke-linejoin="round">',
    '  <!-- 頭頂を強調する上の横線（二の上画） -->',
    '  <rect x="66" y="28" width="68" height="11.5" rx="5.5" fill="#e8b84b" stroke="#3a332c" stroke-width="4.6"/>',
    '  <path d="M 76 32.8 L 124 32.8" fill="none" stroke="#fae39e" stroke-width="2.8"/>',
    '  <!-- 頭の上端を示す広い横線（二の下画） -->',
    '  <rect x="49" y="46" width="100" height="11.5" rx="5.5" fill="#e8b84b" stroke="#3a332c" stroke-width="4.6"/>',
    '  <path d="M 60 50.8 L 138 50.8" fill="none" stroke="#fae39e" stroke-width="2.8"/>',
    '  <!-- 左向きにひざまずく古代の人（儿と同系統・すらりとした縦長姿勢） -->',
    '  <!-- 頭（左向き横顔・落ち着いた図鑑トーン） -->',
    '  <circle cx="118" cy="75" r="6" fill="#3a332c"/>',
    '  <path d="M 88 63 C 79 64 74 71 74 78 C 74 81 71.5 83 72 86 C 73.5 89 76 91 78 93 C 82 96 90 98 99 96 C 108 94 115 88 115 78 C 115 68 104 61 88 63 Z" fill="#f4dec2" stroke="#3a332c" stroke-width="4.6"/>',
    '  <!-- 髪と後頭部の髷 -->',
    '  <path d="M 84 64 C 92 58 109 60 116 69 C 119 76 118 86 110 91 C 110 82 106 74 97 70 C 92 68 87 69 84 72 Z" fill="#3a332c" stroke="#3a332c" stroke-width="3.6"/>',
    '  <!-- 静かな横顔 -->',
    '  <circle cx="84" cy="77.5" r="2.1" fill="#3a332c"/>',
    '  <path d="M 79 88 L 85 88" fill="none" stroke="#3a332c" stroke-width="2.3"/>',
    '  <!-- 首 -->',
    '  <path d="M 92 95 L 106 95 L 108 104 L 90 104 Z" fill="#f4dec2" stroke="#3a332c" stroke-width="4"/>',
    '  <!-- 藍の古代衣（左向きに少し前傾したすらりとした背中と胴・儿と同系統） -->',
    '  <path d="M 90 101 C 82 106 78 120 80 139 L 116 139 C 120 122 119 107 110 100 Z" fill="#4d7ea8" stroke="#3a332c" stroke-width="4.8"/>',
    '  <!-- 生成りの衿と衣の陰影 -->',
    '  <path d="M 90 101 L 101 104 L 93 123 L 84 118 C 85 111 87 105 90 101 Z" fill="#fdfaf3" stroke="#3a332c" stroke-width="3.4"/>',
    '  <path d="M 111 108 C 115 119 115 129 112 136" fill="none" stroke="#2d5478" stroke-width="3"/>',
    '  <path d="M 86 118 C 85 125 85 131 87 136" fill="none" stroke="#9fc3e0" stroke-width="3"/>',
    '  <!-- 前へそっと差し出す腕と手（儿と統一感ある斜め前の構え） -->',
    '  <path d="M 89 108 C 77 117 69 127 65 136 C 63 140 69 144 75 140 C 83 133 89 125 94 116 Z" fill="#4d7ea8" stroke="#3a332c" stroke-width="4.4"/>',
    '  <circle cx="65" cy="139" r="5" fill="#f4dec2" stroke="#3a332c" stroke-width="3.8"/>',
    '  <!-- 金の帯 -->',
    '  <path d="M 81 131 C 93 136 106 136 116 131 L 118 140 C 106 145 92 145 80 140 Z" fill="#e8b84b" stroke="#3a332c" stroke-width="4"/>',
    '  <path d="M 86 136 C 96 139 104 139 112 136" fill="none" stroke="#fae39e" stroke-width="2.4"/>',
    '  <!-- 左へ折り曲げた膝と後ろへ伸びるすね・衣の裾（すっきりしたひざまずき姿） -->',
    '  <path d="M 82 140 C 72 146 66 154 66 162 C 66 169 75 173 90 174 C 106 175 121 174 131 171 C 136 169 135 164 130 160 C 121 156 116 150 116 141 Z" fill="#4d7ea8" stroke="#3a332c" stroke-width="4.8"/>',
    '  <path d="M 75 158 C 86 163 100 165 116 165" fill="none" stroke="#9fc3e0" stroke-width="3"/>',
    '  <path d="M 76 167 C 92 171 108 172 126 168" fill="none" stroke="#2d5478" stroke-width="3"/>',
    '  <!-- 後ろへ伸ばした素足（靴なし） -->',
    '  <path d="M 127 162 C 134 160 141 162 144 166 C 145 171 140 174 133 174 C 127 174 124 171 124 167 Z" fill="#f4dec2" stroke="#3a332c" stroke-width="3.8"/>',
    '  <path d="M 136 166 C 139 167 140 169 140 171" fill="none" stroke="#3a332c" stroke-width="2.2"/>',
    '</g>'
  ].join('');

  /* =========================================================
     午 — 甲骨文（中央がくびれた縦長の木の杵・きね）
     bbox目安: x=82..118, y=24..176（甲骨文 x=86..114, y=25..175 に整合）
     ========================================================= */
  var GO_SVG = [
    '<g stroke-linecap="round" stroke-linejoin="round">',
    '  <!-- 中央がくびれ、上下のつき頭が丸く膨らむ古代の縦長木杵 -->',
    '  <path d="M 90 28 C 90 22 110 22 110 28 C 113 48 111 68 107 84 C 105 94 105 106 107 116 C 112 134 114 154 111 170 C 110 176 90 176 89 170 C 86 154 88 134 93 116 C 95 106 95 94 93 84 C 89 68 87 48 90 28 Z" fill="#d4ab82" stroke="#3a332c" stroke-width="4.6"/>',
    '  <!-- 木の質感ハイライトと木目 -->',
    '  <path d="M 95 34 C 93 52 94 70 96 86 M 96 114 C 94 132 93 150 95 166" fill="none" stroke="#f4dec2" stroke-width="3.2"/>',
    '  <path d="M 105 38 C 106 54 105 68 103 82 M 103 118 C 105 134 106 148 105 164" fill="none" stroke="#9e6d43" stroke-width="2.6"/>',
    '  <!-- 中央のくびれた握り部の革紐巻き（甲骨文の中央の膨らみに一致） -->',
    '  <path d="M 88 92 C 94 88 106 88 112 92 L 112 108 C 106 112 94 112 88 108 Z" fill="#9e6d43" stroke="#3a332c" stroke-width="4.2"/>',
    '  <path d="M 90 98 L 110 98 M 90 103 L 110 103" fill="none" stroke="#e8b84b" stroke-width="2.6"/>',
    '  <!-- 上下の杵頭の締め輪 -->',
    '  <path d="M 91 44 L 109 44 M 90 154 L 110 154" fill="none" stroke="#6b4527" stroke-width="3"/>',
    '</g>'
  ].join('');

  /* =========================================================
     黄 — 甲骨文「黃」（腰に大きな丸い玉飾り・佩玉をつけた人の正面姿）
     ツバサ・靴なし、図鑑トーン（広の部品参照にも連動）
     bbox目安: x=44..160, y=28..174
     ========================================================= */
  var KO_GOLD_SVG = [
    '<g stroke-linecap="round" stroke-linejoin="round">',
    '  <!-- 頭と冠飾り（正面姿） -->',
    '  <path d="M 86 38 C 88 28 112 28 114 38 Z" fill="#3a332c" stroke="#3a332c" stroke-width="3.6"/>',
    '  <circle cx="100" cy="48" r="14" fill="#f4dec2" stroke="#3a332c" stroke-width="4.6"/>',
    '  <path d="M 86 44 C 88 34 112 34 114 44 C 108 38 92 38 86 44 Z" fill="#3a332c"/>',
    '  <circle cx="95" cy="48" r="1.9" fill="#3a332c"/>',
    '  <circle cx="105" cy="48" r="1.9" fill="#3a332c"/>',
    '  <path d="M 97 54 L 103 54" fill="none" stroke="#3a332c" stroke-width="2.2"/>',
    '  <!-- 両腕を左右に広げた古代の衣（上半身） -->',
    '  <path d="M 86 60 L 48 56 C 42 56 40 66 48 70 L 78 78 L 78 124 L 122 124 L 122 78 L 152 70 C 160 66 158 56 152 56 L 114 60 Z" fill="#4d7ea8" stroke="#3a332c" stroke-width="4.8"/>',
    '  <circle cx="46" cy="63" r="6.5" fill="#f4dec2" stroke="#3a332c" stroke-width="3.8"/>',
    '  <circle cx="154" cy="63" r="6.5" fill="#f4dec2" stroke="#3a332c" stroke-width="3.8"/>',
    '  <path d="M 90 62 L 100 74 L 110 62" fill="#fdfaf3" stroke="#3a332c" stroke-width="3.4"/>',
    '  <!-- 左右へ開く二本の脚と素足（靴なし） -->',
    '  <path d="M 80 124 L 70 166 L 86 168 L 96 128 Z" fill="#4d7ea8" stroke="#3a332c" stroke-width="4.6"/>',
    '  <path d="M 120 124 L 130 166 L 114 168 L 104 128 Z" fill="#4d7ea8" stroke="#3a332c" stroke-width="4.6"/>',
    '  <ellipse cx="76" cy="171" rx="9" ry="4.5" fill="#f4dec2" stroke="#3a332c" stroke-width="3.8"/>',
    '  <ellipse cx="124" cy="171" rx="9" ry="4.5" fill="#f4dec2" stroke="#3a332c" stroke-width="3.8"/>',
    '  <!-- 腰に大きく下げた丸い黄玉の佩玉（はいぎょく） -->',
    '  <circle cx="100" cy="98" r="28" fill="#e8b84b" stroke="#3a332c" stroke-width="5"/>',
    '  <circle cx="100" cy="98" r="19" fill="#fae39e" stroke="#b58524" stroke-width="3.4"/>',
    '  <!-- 佩玉の中央の孔と十字の組紐 -->',
    '  <circle cx="100" cy="98" r="7" fill="#fdfaf3" stroke="#3a332c" stroke-width="3.4"/>',
    '  <path d="M 74 98 L 93 98 M 107 98 L 126 98 M 100 72 L 100 91 M 100 105 L 100 124" fill="none" stroke="#9e6d43" stroke-width="3.6"/>',
    '  <!-- 佩玉から左右へ垂れる組紐の房 -->',
    '  <path d="M 76 112 L 66 132 M 124 112 L 134 132" fill="none" stroke="#e8b84b" stroke-width="4"/>',
    '</g>'
  ].join('');

  /* =========================================================
     今 — 甲骨文（口を下へ伏せた金属の鈴・口の中に含む印）
     bbox目安: x=20..180, y=43..158
     ========================================================= */
  var KON_SVG = [
    '<g stroke-linecap="round" stroke-linejoin="round">',
    '  <!-- 鈴の上の吊りつまみ -->',
    '  <circle cx="100" cy="50" r="10" fill="#e8b84b" stroke="#3a332c" stroke-width="4.6"/>',
    '  <circle cx="100" cy="50" r="3.6" fill="#fdfaf3" stroke="#3a332c" stroke-width="2.6"/>',
    '  <!-- 口を下へ伏せた逆V字型の金属の鈴（鐘身） -->',
    '  <path d="M 100 54 L 174 148 C 178 154 172 158 164 154 L 146 144 L 100 84 L 54 144 L 36 154 C 28 158 22 154 26 148 Z" fill="#e8b84b" stroke="#3a332c" stroke-width="5"/>',
    '  <path d="M 96 66 L 44 138" fill="none" stroke="#fae39e" stroke-width="4"/>',
    '  <path d="M 106 66 L 156 138" fill="none" stroke="#b58524" stroke-width="3.6"/>',
    '  <!-- 鈴の口の内側（暗い空洞） -->',
    '  <path d="M 56 138 L 100 84 L 144 138 Z" fill="#6b4527" stroke="#3a332c" stroke-width="4"/>',
    '  <!-- 鈴の内側に含む横棒と舌（口に含む印） -->',
    '  <rect x="64" y="114" width="72" height="14" rx="6" fill="#d4ab82" stroke="#3a332c" stroke-width="4.4"/>',
    '  <path d="M 74 120 L 126 120" fill="none" stroke="#f4dec2" stroke-width="2.8"/>',
    '  <path d="M 76 142 L 124 142" fill="none" stroke="#3a332c" stroke-width="11"/>',
    '  <path d="M 76 142 L 124 142" fill="none" stroke="#e8b84b" stroke-width="5"/>',
    '  <circle cx="100" cy="142" r="9" fill="#e36846" stroke="#3a332c" stroke-width="4"/>',
    '</g>'
  ].join('');

  /* =========================================================
     才 — 甲骨文（地面を突き破って伸びる細い若芽・標木・主根）
     bbox目安: x=62..138, y=23..178（甲骨文の中段横広がり＋上下縦線に一致）
     ========================================================= */
  var SAI_SVG = [
    '<g stroke-linecap="round" stroke-linejoin="round">',
    '  <!-- まっすぐ貫く茎と主根（甲骨文の縦軸） -->',
    '  <path d="M 94 28 C 94 22 106 22 106 28 L 106 172 C 106 178 94 178 94 172 Z" fill="#68a365" stroke="#3a332c" stroke-width="4.6"/>',
    '  <path d="M 99 34 L 99 102" fill="none" stroke="#b5dcb0" stroke-width="3"/>',
    '  <!-- 地中へまっすぐ下りる根の色分け -->',
    '  <path d="M 94 102 L 106 102 L 106 172 C 106 178 94 178 94 172 Z" fill="#9e6d43" stroke="#3a332c" stroke-width="4.6"/>',
    '  <path d="M 99 108 L 99 168" fill="none" stroke="#d4ab82" stroke-width="2.6"/>',
    '  <!-- 甲骨文の中段（y=60..98, x=62..138）の地面・横広がりの双葉枠 -->',
    '  <path d="M 64 64 L 136 64 C 138 74 128 88 112 96 L 100 102 L 88 96 C 72 88 62 74 64 64 Z" fill="#8fbf6a" stroke="#3a332c" stroke-width="4.8"/>',
    '  <path d="M 72 70 L 128 70" fill="none" stroke="#b5dcb0" stroke-width="3.2"/>',
    '  <path d="M 78 76 C 86 84 94 88 100 92 M 122 76 C 114 84 106 88 100 92" fill="none" stroke="#3f7340" stroke-width="3"/>',
    '  <!-- 地面の境界の横棒（標木の横木） -->',
    '  <rect x="62" y="60" width="76" height="12" rx="5" fill="#9e6d43" stroke="#3a332c" stroke-width="4.2"/>',
    '  <path d="M 70 65 L 130 65" fill="none" stroke="#d4ab82" stroke-width="2.6"/>',
    '</g>'
  ].join('');

  /* =========================================================
     弱 — 小篆（左右にしなる二本の弓と柔らかい羽根飾り「彡」）
     図鑑トーン（きらめきなし）
     ========================================================= */
  var JAKU_SVG = [
    '<g stroke-linecap="round" stroke-linejoin="round">',
    '  <!-- 左の弓 -->',
    '  <path d="M 86 24 C 72 46 68 68 76 94 C 84 118 70 144 82 174" fill="none" stroke="#3a332c" stroke-width="14"/>',
    '  <path d="M 86 24 C 72 46 68 68 76 94 C 84 118 70 144 82 174" fill="none" stroke="#d4ab82" stroke-width="7.5"/>',
    '  <path d="M 79 88 L 83 106" fill="none" stroke="#e8b84b" stroke-width="4.8"/>',
    '  <!-- 左の柔らかい羽根飾り（彡） -->',
    '  <path d="M 72 58 C 64 52 56 50 50 54 C 56 60 64 65 72 66 Z" fill="#e8b84b" stroke="#3a332c" stroke-width="3.8"/>',
    '  <path d="M 74 86 C 66 80 56 78 48 82 C 54 88 64 93 74 92 Z" fill="#e36846" stroke="#3a332c" stroke-width="3.8"/>',
    '  <path d="M 74 114 C 66 108 56 106 50 110 C 56 116 64 121 74 120 Z" fill="#e8b84b" stroke="#3a332c" stroke-width="3.8"/>',
    '  <path d="M 74 142 C 66 136 58 136 52 140 C 58 146 66 149 74 148 Z" fill="#5fa8cc" stroke="#3a332c" stroke-width="3.8"/>',
    '  <!-- 右の弓 -->',
    '  <path d="M 114 24 C 128 46 132 68 124 94 C 116 118 130 144 118 174" fill="none" stroke="#3a332c" stroke-width="14"/>',
    '  <path d="M 114 24 C 128 46 132 68 124 94 C 116 118 130 144 118 174" fill="none" stroke="#d4ab82" stroke-width="7.5"/>',
    '  <path d="M 121 88 L 117 106" fill="none" stroke="#e8b84b" stroke-width="4.8"/>',
    '  <!-- 右の柔らかい羽根飾り（彡） -->',
    '  <path d="M 128 58 C 136 52 144 50 150 54 C 144 60 136 65 128 66 Z" fill="#e8b84b" stroke="#3a332c" stroke-width="3.8"/>',
    '  <path d="M 126 86 C 134 80 144 78 152 82 C 146 88 136 93 126 92 Z" fill="#e36846" stroke="#3a332c" stroke-width="3.8"/>',
    '  <path d="M 126 114 C 134 108 144 106 150 110 C 144 116 136 121 126 120 Z" fill="#e8b84b" stroke="#3a332c" stroke-width="3.8"/>',
    '  <path d="M 126 142 C 134 136 142 136 148 140 C 142 146 134 149 126 148 Z" fill="#5fa8cc" stroke="#3a332c" stroke-width="3.8"/>',
    '</g>'
  ].join('');

  /* =========================================================
     内 — 甲骨文（建物・囲いの枠「冂」の中へ入る「入」）
     靴・きらめきなし、甲骨文の広い枠＋中央の三角進入シルエットに整合
     bbox目安: x=27..169, y=30..177
     ========================================================= */
  var DAI_SVG = [
    '<g stroke-linecap="round" stroke-linejoin="round">',
    '  <!-- 建物・囲いの木の枠（冂） -->',
    '  <path d="M 32 174 L 32 48 C 32 38 40 34 52 34 L 148 34 C 160 34 168 38 168 48 L 168 174" fill="none" stroke="#3a332c" stroke-width="22"/>',
    '  <path d="M 32 174 L 32 48 C 32 38 40 34 52 34 L 148 34 C 160 34 168 38 168 48 L 168 174" fill="none" stroke="#9e6d43" stroke-width="13"/>',
    '  <path d="M 46 34 L 154 34" fill="none" stroke="#d4ab82" stroke-width="3.6"/>',
    '  <path d="M 32 76 L 32 162 M 168 76 L 168 162" fill="none" stroke="#d4ab82" stroke-width="3.2"/>',
    '  <!-- 中央から内側へ入る三角の入口・屋根形（入） -->',
    '  <path d="M 100 50 L 100 94" fill="none" stroke="#3a332c" stroke-width="14"/>',
    '  <path d="M 100 50 L 100 94" fill="none" stroke="#4d7ea8" stroke-width="7"/>',
    '  <path d="M 100 84 L 58 148 L 76 156 L 100 112 L 124 156 L 142 148 Z" fill="#4d7ea8" stroke="#3a332c" stroke-width="4.8"/>',
    '  <path d="M 100 96 L 70 144 M 100 96 L 130 144" fill="none" stroke="#9fc3e0" stroke-width="3.2"/>',
    '  <!-- 入っていく人の後ろ姿（頭と素足） -->',
    '  <circle cx="100" cy="70" r="14" fill="#5a4636" stroke="#3a332c" stroke-width="4.4"/>',
    '  <ellipse cx="68" cy="156" rx="8" ry="4.5" fill="#f4dec2" stroke="#3a332c" stroke-width="3.8"/>',
    '  <ellipse cx="132" cy="156" rx="8" ry="4.5" fill="#f4dec2" stroke="#3a332c" stroke-width="3.8"/>',
    '</g>'
  ].join('');

  /* =========================================================
     半 — 金文（正面から見た大きな「牛」の頭・角・耳・鼻＋左右へ分ける印「八」）
     図鑑トーン（小1「牛」と統一感のある牛頭＋八の分け開き・中央の分け線。八と角を明確に分離）
     bbox目安: x=42..158, y=17..183
     ========================================================= */
  var HAN_SVG = [
    '<g stroke-linecap="round" stroke-linejoin="round">',
    '  <!-- 八：左右へ真っ二つに分ける印（上段にすっきり配置し、下の牛の角と明確に分離） -->',
    '  <path d="M 88 17 C 93 19 92 27 84 37 C 74 49 62 58 48 65 C 42 68 38 60 44 54 C 57 42 70 30 80 19 C 83 17 86 16 88 17 Z" fill="#e8b84b" stroke="#3a332c" stroke-width="4.4"/>',
    '  <path d="M 81 26 C 72 37 60 48 48 56" fill="none" stroke="#fae39e" stroke-width="2.8"/>',
    '  <path d="M 112 17 C 107 19 108 27 116 37 C 126 49 138 58 152 65 C 158 68 162 60 156 54 C 143 42 130 30 120 19 C 117 17 114 16 112 17 Z" fill="#e8b84b" stroke="#3a332c" stroke-width="4.4"/>',
    '  <path d="M 119 26 C 128 37 140 48 152 56" fill="none" stroke="#fae39e" stroke-width="2.8"/>',
    '  <!-- 牛：左右に優雅に反り上がる角（八の下に余白を置いてくっきり視認） -->',
    '  <path d="M 76 104 C 65 98 59 88 61 75 C 66 72 72 75 74 82 C 77 91 83 96 90 100 Z" fill="#fae39e" stroke="#3a332c" stroke-width="4.4"/>',
    '  <path d="M 124 104 C 135 98 141 88 139 75 C 134 72 128 75 126 82 C 123 91 117 96 110 100 Z" fill="#fae39e" stroke="#3a332c" stroke-width="4.4"/>',
    '  <path d="M 67 82 C 69 90 74 96 82 99 M 133 82 C 131 90 126 96 118 99" fill="none" stroke="#fff6e8" stroke-width="2.6"/>',
    '  <!-- 牛：左右に水平に広がる耳（金文中段の横線に一致） -->',
    '  <path d="M 74 120 C 58 116 46 122 46 131 C 46 139 58 141 74 135 Z" fill="#9e6d43" stroke="#3a332c" stroke-width="4.4"/>',
    '  <path d="M 126 120 C 142 116 154 122 154 131 C 154 139 142 141 126 135 Z" fill="#9e6d43" stroke="#3a332c" stroke-width="4.4"/>',
    '  <path d="M 52 129 C 58 127 64 127 70 129 M 148 129 C 142 127 136 127 130 129" fill="none" stroke="#d4ab82" stroke-width="2.6"/>',
    '  <!-- 牛：正面の頭部 -->',
    '  <path d="M 75 100 C 71 120 71 141 77 158 C 83 172 92 180 100 183 C 108 180 117 172 123 158 C 129 141 129 120 125 100 C 114 93 86 93 75 100 Z" fill="#9e6d43" stroke="#3a332c" stroke-width="4.8"/>',
    '  <path d="M 86 102 C 87 120 86 137 84 150 M 114 102 C 113 120 114 137 116 150" fill="none" stroke="#6b4527" stroke-width="3"/>',
    '  <!-- 牛の目（落ち着いた図鑑トーン） -->',
    '  <circle cx="84" cy="126" r="5" fill="#fff6e8" stroke="#3a332c" stroke-width="3"/>',
    '  <circle cx="84.5" cy="126.5" r="2.6" fill="#3a332c"/>',
    '  <circle cx="116" cy="126" r="5" fill="#fff6e8" stroke="#3a332c" stroke-width="3"/>',
    '  <circle cx="115.5" cy="126.5" r="2.6" fill="#3a332c"/>',
    '  <!-- 牛の鼻ずらと鼻孔 -->',
    '  <ellipse cx="100" cy="160" rx="22.5" ry="17" fill="#f4dec2" stroke="#3a332c" stroke-width="4.4"/>',
    '  <ellipse cx="91" cy="158" rx="3.8" ry="4.7" fill="#6b4527"/>',
    '  <ellipse cx="109" cy="158" rx="3.8" ry="4.7" fill="#6b4527"/>',
    '  <path d="M 92 169 L 108 169" fill="none" stroke="#3a332c" stroke-width="2.6"/>',
    '  <!-- 真ん中から左右へ分ける縦の分け目（金文の中央縦画に一致） -->',
    '  <path d="M 100 22 L 100 181" fill="none" stroke="#3a332c" stroke-width="4.6" stroke-dasharray="9 6"/>',
    '  <path d="M 100 24 L 100 179" fill="none" stroke="#fae39e" stroke-width="2" stroke-dasharray="9 6"/>',
    '</g>'
  ].join('');

  /* =========================================================
     万 — 甲骨文「萬」（大きなはさみと曲がった尾をもつサソリ）
     図鑑トーン（きらめきなし）
     ========================================================= */
  var MAN_SVG = [
    '<g stroke-linecap="round" stroke-linejoin="round">',
    '  <!-- 左のはさみ -->',
    '  <path d="M 86 98 C 78 82 74 62 74 44" fill="none" stroke="#3a332c" stroke-width="13"/>',
    '  <path d="M 86 98 C 78 82 74 62 74 44" fill="none" stroke="#e8b84b" stroke-width="6.5"/>',
    '  <path d="M 74 42 C 66 34 58 36 55 46 C 62 44 68 48 72 54 Z" fill="#e8b84b" stroke="#3a332c" stroke-width="4.2"/>',
    '  <path d="M 76 40 C 78 30 84 26 92 28 C 87 35 84 42 82 50 Z" fill="#e8b84b" stroke="#3a332c" stroke-width="4.2"/>',
    '  <!-- 右のはさみ -->',
    '  <path d="M 114 98 C 122 82 126 62 126 44" fill="none" stroke="#3a332c" stroke-width="13"/>',
    '  <path d="M 114 98 C 122 82 126 62 126 44" fill="none" stroke="#e8b84b" stroke-width="6.5"/>',
    '  <path d="M 126 42 C 134 34 142 36 145 46 C 138 44 132 48 128 54 Z" fill="#e8b84b" stroke="#3a332c" stroke-width="4.2"/>',
    '  <path d="M 124 40 C 122 30 116 26 108 28 C 113 35 116 42 118 50 Z" fill="#e8b84b" stroke="#3a332c" stroke-width="4.2"/>',
    '  <!-- 尾と毒針 -->',
    '  <path d="M 100 154 C 100 168 94 176 82 178 C 70 180 64 168 70 158" fill="none" stroke="#3a332c" stroke-width="13"/>',
    '  <path d="M 100 154 C 100 168 94 176 82 178 C 70 180 64 168 70 158" fill="none" stroke="#e8b84b" stroke-width="6.5"/>',
    '  <path d="M 70 158 C 65 150 68 140 76 138 C 73 146 73 152 76 158 Z" fill="#e36846" stroke="#3a332c" stroke-width="4"/>',
    '  <!-- 節のある胴体 -->',
    '  <ellipse cx="100" cy="118" rx="22" ry="38" fill="#f0c766" stroke="#3a332c" stroke-width="4.8"/>',
    '  <path d="M 80 102 C 92 108 108 108 120 102 M 79 118 C 92 126 108 126 121 118 M 82 134 C 93 140 107 140 118 134" fill="none" stroke="#b58524" stroke-width="3.6"/>',
    '  <path d="M 100 84 L 100 154" fill="none" stroke="#b58524" stroke-width="3.2"/>',
    '  <ellipse cx="91" cy="106" rx="7" ry="12" fill="#fae39e" opacity="0.8"/>',
    '  <circle cx="92" cy="88" r="2.8" fill="#3a332c"/>',
    '  <circle cx="108" cy="88" r="2.8" fill="#3a332c"/>',
    '</g>'
  ].join('');

  window.APP17_V2_ITEMS.push(
    /* 歌（哥＋欠／形声・共通部首統一） */
    {
      char: '歌',
      mode: 'phono',
      components: [
        { glyph: '哥', label: 'カ（音・哥）' },
        { glyph: '欠', label: '口を開けて声を出す（欠）' }
      ],
      illustrationParts: [
        { part: '哥', box: { x: 42, y: 26, w: 58, h: 146 }, preserveAspectRatio: 'none' },
        { part: '欠', box: { x: 96, y: 22, w: 62, h: 156 }, preserveAspectRatio: 'none' }
      ]
    },
    /* 外（夕＋卜／会意） */
    {
      char: '外',
      mode: 'ideograph',
      components: [
        { glyph: '夕', label: '夜の月（夕）' },
        { glyph: '卜', label: 'うらなう骨（卜）' }
      ],
      illustrationSvg: GAI_SVG
    },
    /* 楽（旧字「樂」／象形） */
    {
      char: '楽',
      mode: 'pictograph',
      illustrationSvg: RAKU_SVG
    },
    /* 汽（氵＋气／形声・共通部首統一） */
    {
      char: '汽',
      mode: 'phono',
      components: [
        { glyph: '氵', label: '水（氵）' },
        { glyph: '气', label: 'キ（音・气）' }
      ],
      illustrationParts: [
        { part: '氵', box: { x: 40, y: 24, w: 56, h: 150 }, preserveAspectRatio: 'none' },
        { part: '气', box: { x: 94, y: 22, w: 64, h: 154 }, preserveAspectRatio: 'none' }
      ]
    },
    /* 強（虫＋弘／形声） */
    {
      char: '強',
      mode: 'phono',
      components: [
        { glyph: '虫', label: '殻の硬い甲虫（虫）' },
        { glyph: '弘', label: 'キョウ（音・弘）' }
      ],
      illustrationSvg: KYO_SVG
    },
    /* 元（二＋儿／指事） */
    {
      char: '元',
      mode: 'ideograph',
      components: [
        { glyph: '二', label: '頭頂を強調する横線（二）' },
        { glyph: '儿', label: '横向きの人（儿）' }
      ],
      illustrationSvg: GEN_SVG
    },
    /* 古（十・堅い盾枠＋器口／会意・共通部首統一） */
    {
      char: '古',
      mode: 'ideograph',
      components: [
        { glyph: '十', label: '堅い盾・枠（十）' },
        { glyph: '口', label: '器・口（口）' }
      ],
      illustrationParts: [
        { part: '囗', box: { x: 34, y: 26, w: 132, h: 74 }, preserveAspectRatio: 'none' },
        { part: '十', box: { x: 40, y: 6, w: 120, h: 102 }, preserveAspectRatio: 'none' },
        { part: '器口', box: { x: 44, y: 96, w: 112, h: 86 }, preserveAspectRatio: 'none' }
      ]
    },
    /* 午（象形） */
    {
      char: '午',
      mode: 'pictograph',
      illustrationSvg: GO_SVG
    },
    /* 公（八＋器口／会意・共通部首統一） */
    {
      char: '公',
      mode: 'ideograph',
      components: [
        { glyph: '八', label: '左右に開く（八）' },
        { glyph: '口', label: '共有の囲い・器（口）' }
      ],
      illustrationParts: [
        { part: '八', box: { x: 14, y: 6, w: 172, h: 118 }, preserveAspectRatio: 'none' },
        { part: '器口', box: { x: 48, y: 108, w: 104, h: 74 }, preserveAspectRatio: 'none' }
      ]
    },
    /* 黄（旧字「黃」／象形） */
    {
      char: '黄',
      mode: 'pictograph',
      illustrationSvg: KO_GOLD_SVG
    },
    /* 黒（旧字「黑」：囱＋火／会意・共通部首統一） */
    {
      char: '黒',
      mode: 'ideograph',
      components: [
        { glyph: '囱', label: '煙出しの窓（囱）' },
        { glyph: '火', label: 'すすの火（火）' }
      ],
      illustrationParts: [
        { part: '囱', box: { x: 60, y: 22, w: 80, h: 78 }, preserveAspectRatio: 'none' },
        { part: '火', box: { x: 60, y: 98, w: 80, h: 78 }, preserveAspectRatio: 'none' }
      ]
    },
    /* 今（指事・象形：口を伏せた鈴と中に含む印） */
    {
      char: '今',
      mode: 'ideograph',
      components: [
        { glyph: '亼', label: '口を伏せた鈴（亼）' },
        { glyph: '一', label: '中に含む印（一）' }
      ],
      illustrationSvg: KON_SVG
    },
    /* 才（象形） */
    {
      char: '才',
      mode: 'pictograph',
      illustrationSvg: SAI_SVG
    },
    /* 弱（弓＋弓＋彡／会意） */
    {
      char: '弱',
      mode: 'ideograph',
      components: [
        { glyph: '弓', label: 'しなやかな弓（左）' },
        { glyph: '弓', label: 'しなやかな弓（右）' },
        { glyph: '彡', label: '柔らかい羽根飾り（彡）' }
      ],
      illustrationSvg: JAKU_SVG
    },
    /* 書（聿＋者／形声・共通部首統一） */
    {
      char: '書',
      mode: 'phono',
      components: [
        { glyph: '聿', label: '筆を持つ手（聿）' },
        { glyph: '者', label: 'ショ（音・者）' }
      ],
      illustrationParts: [
        { part: '聿', box: { x: 22, y: 8, w: 148, h: 98 }, preserveAspectRatio: 'none' },
        { part: '者', box: { x: 44, y: 94, w: 112, h: 96 }, preserveAspectRatio: 'none' }
      ]
    },
    /* 新（亲＋斤／形声・共通部首統一） */
    {
      char: '新',
      mode: 'phono',
      components: [
        { glyph: '亲', label: 'シン（音・亲）' },
        { glyph: '斤', label: '木を切る斧（斤）' }
      ],
      illustrationParts: [
        { part: '亲', box: { x: 46, y: 22, w: 58, h: 154 }, preserveAspectRatio: 'none' },
        { part: '斤', box: { x: 98, y: 26, w: 54, h: 146 }, preserveAspectRatio: 'none' }
      ]
    },
    /* 親（亲＋見／形声・共通部首統一） */
    {
      char: '親',
      mode: 'phono',
      components: [
        { glyph: '亲', label: 'シン（音・亲）' },
        { glyph: '見', label: 'じっと見つめる（見）' }
      ],
      illustrationParts: [
        { part: '亲', box: { x: 8, y: 16, w: 106, h: 170 }, preserveAspectRatio: 'none' },
        { part: '見', box: { x: 52, y: 6, w: 156, h: 188 }, preserveAspectRatio: 'none' }
      ]
    },
    /* 数（旧字「數」：婁＋攵／形声・共通部首統一） */
    {
      char: '数',
      mode: 'phono',
      originalForm: '數',
      components: [
        { glyph: '婁', label: 'スウ（音・婁）' },
        { glyph: '攵', label: '棒を持つ手（攵）' }
      ],
      illustrationParts: [
        { part: '婁', box: { x: 14, y: 14, w: 84, h: 170 }, preserveAspectRatio: 'none' },
        { part: '攵', box: { x: 98, y: 16, w: 92, h: 168 }, preserveAspectRatio: 'none' }
      ]
    },
    /* 直（丨＋目／会意・共通部首統一） */
    {
      char: '直',
      mode: 'ideograph',
      components: [
        { glyph: '丨', label: 'まっすぐな縦線（丨）' },
        { glyph: '目', label: '見通す目（目）' }
      ],
      illustrationParts: [
        { part: '指事縦線', box: { x: 64, y: 18, w: 56, h: 80 }, preserveAspectRatio: 'none' },
        { part: '目', box: { x: 28, y: 76, w: 152, h: 100 }, rotate: -38, preserveAspectRatio: 'none' }
      ]
    },
    /* 点（旧字「點」：黑＋占／形声・共通部首統一） */
    {
      char: '点',
      mode: 'phono',
      components: [
        { glyph: '黑', label: 'くろい墨のしみ（黑）' },
        { glyph: '占', label: 'テン（音・占）' }
      ],
      illustrationParts: [
        { part: '黒', box: { x: 24, y: 14, w: 96, h: 170 }, preserveAspectRatio: 'none' },
        { part: '占', box: { x: 96, y: 16, w: 72, h: 166 }, preserveAspectRatio: 'none' }
      ]
    },
    /* 頭（豆＋頁／形声・共通部首統一） */
    {
      char: '頭',
      mode: 'phono',
      components: [
        { glyph: '頁', label: '大きなあたま（頁）' },
        { glyph: '豆', label: 'トウ（音・豆）' }
      ],
      illustrationParts: [
        { part: '豆', box: { x: 44, y: 26, w: 54, h: 118 }, preserveAspectRatio: 'none' },
        { part: '頁', box: { x: 94, y: 22, w: 62, h: 154 }, preserveAspectRatio: 'none' }
      ]
    },
    /* 同（凡＋口／会意・共通部首統一） */
    {
      char: '同',
      mode: 'ideograph',
      components: [
        { glyph: '凡', label: '覆い・板（凡）' },
        { glyph: '口', label: 'そろった口（口）' }
      ],
      illustrationParts: [
        { part: '凡', box: { x: 54, y: 28, w: 104, h: 130 }, preserveAspectRatio: 'none' },
        { part: '口', box: { x: 76, y: 82, w: 60, h: 66 }, preserveAspectRatio: 'none' }
      ]
    },
    /* 内（冂＋入／会意） */
    {
      char: '内',
      mode: 'ideograph',
      components: [
        { glyph: '冂', label: '建物・囲いの枠（冂）' },
        { glyph: '入', label: '中へ入る（入）' }
      ],
      illustrationSvg: DAI_SVG
    },
    /* 半（八＋牛／会意） */
    {
      char: '半',
      mode: 'ideograph',
      components: [
        { glyph: '八', label: '左右に分ける印（八）' },
        { glyph: '牛', label: '大きな牛（牛）' }
      ],
      illustrationSvg: HAN_SVG
    },
    /* 万（旧字「萬」／象形） */
    {
      char: '万',
      mode: 'pictograph',
      illustrationSvg: MAN_SVG
    },
    /* 理（玉＋里／形声・部品合成） */
    {
      char: '理',
      mode: 'phono',
      components: [
        { glyph: '王', label: '玉（王）' },
        { glyph: '里', label: 'リ（音）' }
      ],
      illustrationParts: [
        { part: '玉', box: { x: -13, y: -1, w: 124, h: 202 }, preserveAspectRatio: 'none' },
        { part: '里', box: { x: 69, y: -1, w: 138, h: 202 }, preserveAspectRatio: 'none' }
      ]
    }
  );
})();
