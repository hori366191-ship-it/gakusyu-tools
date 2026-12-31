/* app17 v2 小2 うごき・はたらき・やりとり（バッチ 2-5: 26字）
 * 象形: 行・止・来・用・交・回
 * 会意: 走・歩・帰・後・前・分・売・買・合・会・引
 * 形声: 道・通・遠・近・週・切・作・活・当
 *   （道・通・遠・近・週・前・切・分・作・売・買・合・会・活・当 は共通パーツ合成、
 *     交 は共通パーツ再利用、他は最古古文字一致の図鑑トーン1枚絵）
 * 各字の最古古文字（甲骨文・金文・小篆・大篆・部品古文字）の姿勢・重心・シルエットに一致させた
 * 図鑑トーンSVG。統一パレット（和紙 / 水 / 葉 / 木・土 / 太陽 / 金 / 肌 / 岩 / 藍 / 桃）＋墨線 #3a332c。
 */
window.APP17_V2_ITEMS = window.APP17_V2_ITEMS || [];

(function () {
  'use strict';

  /* =========================================================
     行 — 甲骨文「行」: 古代の土の十字路（四方に交わる交差点）
     ========================================================= */
  var IKO_SVG = [
    '<g stroke-linecap="round" stroke-linejoin="round">',
    '  <!-- 十字に交差する踏み固められた土の道（左上・右上・左下・右下の四つ角の土手） -->',
    '  <!-- 左上の道角（土の縁と石留め） -->',
    '  <path d="M 88 26 C 88 48 76 66 52 84" fill="none" stroke="#3a332c" stroke-width="18"/>',
    '  <path d="M 88 26 C 88 48 76 66 52 84" fill="none" stroke="#d4ab82" stroke-width="11"/>',
    '  <path d="M 84 34 C 82 50 72 64 58 76" fill="none" stroke="#f4dec2" stroke-width="3.2"/>',
    '  <!-- 右上の道角 -->',
    '  <path d="M 112 26 C 112 48 124 66 148 84" fill="none" stroke="#3a332c" stroke-width="18"/>',
    '  <path d="M 112 26 C 112 48 124 66 148 84" fill="none" stroke="#d4ab82" stroke-width="11"/>',
    '  <path d="M 116 34 C 118 50 128 64 142 76" fill="none" stroke="#f4dec2" stroke-width="3.2"/>',
    '  <!-- 左下の道角 -->',
    '  <path d="M 52 124 L 78 106 C 85 101 88 106 88 118 L 88 172" fill="none" stroke="#3a332c" stroke-width="18"/>',
    '  <path d="M 52 124 L 78 106 C 85 101 88 106 88 118 L 88 172" fill="none" stroke="#d4ab82" stroke-width="11"/>',
    '  <path d="M 60 118 L 80 106 M 88 124 L 88 164" fill="none" stroke="#f4dec2" stroke-width="3.2"/>',
    '  <!-- 右下の道角 -->',
    '  <path d="M 112 172 L 112 118 C 112 106 116 102 124 106 L 148 122" fill="none" stroke="#3a332c" stroke-width="18"/>',
    '  <path d="M 112 172 L 112 118 C 112 106 116 102 124 106 L 148 122" fill="none" stroke="#d4ab82" stroke-width="11"/>',
    '  <path d="M 112 124 L 112 164 M 120 108 L 140 118" fill="none" stroke="#f4dec2" stroke-width="3.2"/>',
    '  <!-- 十字路の土肌・小石と踏み固めた道の筋 -->',
    '  <path d="M 96 44 L 96 74 M 104 128 L 104 158 M 68 98 L 90 98 M 110 98 L 132 98" fill="none" stroke="#9e6d43" stroke-width="3.2" opacity="0.65"/>',
    '  <circle cx="72" cy="52" r="4.5" fill="#8e9aa3" stroke="#3a332c" stroke-width="3"/>',
    '  <circle cx="128" cy="50" r="4.2" fill="#8e9aa3" stroke="#3a332c" stroke-width="3"/>',
    '  <circle cx="70" cy="144" r="4.2" fill="#8e9aa3" stroke="#3a332c" stroke-width="3"/>',
    '  <circle cx="130" cy="142" r="4.5" fill="#8e9aa3" stroke="#3a332c" stroke-width="3"/>',
    '  <!-- 道端の小さな若草 -->',
    '  <path d="M 60 62 C 63 55 70 55 72 62 C 68 66 63 66 60 62 Z" fill="#68a365" stroke="#3a332c" stroke-width="2.8"/>',
    '  <path d="M 128 128 C 131 121 138 121 140 128 C 136 132 131 132 128 128 Z" fill="#68a365" stroke="#3a332c" stroke-width="2.8"/>',
    '</g>'
  ].join('');

  /* =========================================================
     走 — 小篆「走」: 上＝両腕を大きく振って駆ける人（夭）＋下＝大地を蹴る素足（止）
     bbox目安: x=48..152, y=24..176（小篆「走」のシルエットと完全整合・図鑑トーン）
     ========================================================= */
  var HASHIRU_SVG = [
    '<g stroke-linecap="round" stroke-linejoin="round">',
    '  <!-- 上部: 両腕を大きく振って右方向へ力強く駆ける人（夭・躍動感ある走りポーズ） -->',
    '  <!-- 後ろへ大きく振り上げた左腕 -->',
    '  <path d="M 90 62 C 76 62 66 56 58 46" fill="none" stroke="#3a332c" stroke-width="13.5"/>',
    '  <path d="M 90 62 C 76 62 66 56 58 46" fill="none" stroke="#4d7ea8" stroke-width="7"/>',
    '  <circle cx="56" cy="44" r="5.8" fill="#f4dec2" stroke="#3a332c" stroke-width="3.8"/>',
    '  <!-- 前へ大きく振り出した右腕 -->',
    '  <path d="M 110 62 C 124 62 134 68 142 78" fill="none" stroke="#3a332c" stroke-width="13.5"/>',
    '  <path d="M 110 62 C 124 62 134 68 142 78" fill="none" stroke="#4d7ea8" stroke-width="7"/>',
    '  <circle cx="144" cy="80" r="5.8" fill="#f4dec2" stroke="#3a332c" stroke-width="3.8"/>',
    '  <!-- 前傾して駆ける藍の古代貫頭衣と金の帯 -->',
    '  <path d="M 88 54 C 86 68 88 82 93 96 L 116 93 C 118 79 116 64 111 52 C 103 56 95 56 88 54 Z" fill="#4d7ea8" stroke="#3a332c" stroke-width="4.6"/>',
    '  <path d="M 92 62 C 91 72 92 82 95 90" fill="none" stroke="#9fc3e0" stroke-width="3"/>',
    '  <path d="M 90 85 L 116 82" fill="none" stroke="#e8b84b" stroke-width="4.4"/>',
    '  <!-- 少し前傾した頭と結った髪（落ち着いた図鑑トーン） -->',
    '  <circle cx="101" cy="37" r="13.5" fill="#f4dec2" stroke="#3a332c" stroke-width="4.6"/>',
    '  <path d="M 87.5 34 C 90.5 22 110.5 21 114.5 33 C 107.5 27.5 95.5 28.5 87.5 37 Z" fill="#3a332c" stroke="#3a332c" stroke-width="3.2"/>',
    '  <circle cx="93" cy="24" r="4.6" fill="#3a332c"/>',
    '  <circle cx="107" cy="37" r="2.1" fill="#3a332c"/>',
    '  <path d="M 103 44 L 109 44" fill="none" stroke="#3a332c" stroke-width="2.2"/>',
    '  <!-- 前後に大きく開いて駆ける脚（左脚は後ろへ蹴り上げ、右脚は前へ踏み出す） -->',
    '  <path d="M 95 94 C 84 102 72 106 60 105" fill="none" stroke="#3a332c" stroke-width="11"/>',
    '  <path d="M 95 94 C 84 102 72 106 60 105" fill="none" stroke="#f4dec2" stroke-width="5.2"/>',
    '  <path d="M 111 92 C 122 98 132 104 142 102" fill="none" stroke="#3a332c" stroke-width="11"/>',
    '  <path d="M 111 92 C 122 98 132 104 142 102" fill="none" stroke="#f4dec2" stroke-width="5.2"/>',
    '  <!-- 下部: 右方向へ大地を力強く踏み出す横から見た素足（止・解剖学的に自然な足首・かかと・甲・つま先） -->',
    '  <path d="M 66 116 C 72 114 84 114 90 116 L 92 132 C 102 140 120 147 142 152 C 149 154 152 161 149 167 C 146 173 136 175 120 174 C 106 173 94 170 84 172 C 74 174 64 174 60 168 C 56 163 57 154 62 145 C 65 138 66 128 66 116 Z" fill="#f4dec2" stroke="#3a332c" stroke-width="4.6"/>',
    '  <!-- 後ろ側のわずかに覗く足指と親指の爪 -->',
    '  <path d="M 132 154 C 140 155 146 159 146 165" fill="none" stroke="#3a332c" stroke-width="2.6"/>',
    '  <path d="M 126 161 C 133 162 139 165 141 170" fill="none" stroke="#c8a27a" stroke-width="2.2"/>',
    '  <ellipse cx="144" cy="158" rx="4.2" ry="2.6" transform="rotate(14 144 158)" fill="#fff6e8" stroke="#3a332c" stroke-width="1.8"/>',
    '  <!-- 足首の上縁・アキレス腱・くるぶし・足の甲のハイライト -->',
    '  <path d="M 68 116 C 74 119 82 119 88 116" fill="none" stroke="#c8a27a" stroke-width="2.6"/>',
    '  <path d="M 70 124 C 69 134 67 143 63 151" fill="none" stroke="#d6b692" stroke-width="2.8"/>',
    '  <path d="M 90 134 C 104 143 120 149 136 153" fill="none" stroke="#fff6e8" stroke-width="3.2"/>',
    '  <circle cx="80" cy="147" r="4.8" fill="#e8c9a0" stroke="#c8a27a" stroke-width="2"/>',
    '  <!-- 土踏まずのアーチ陰影とかかとの丸み -->',
    '  <path d="M 63 167 C 74 170 84 166 100 165 C 115 165 128 169 142 168" fill="none" stroke="#c8a27a" stroke-width="3.4"/>',
    '  <path d="M 63 156 C 61 160 61 163 64 166" fill="none" stroke="#fff6e8" stroke-width="2.4"/>',
    '</g>'
  ].join('');

  /* =========================================================
     歩 — 金文「歩（步）」: 左右の古代の素足あと（止）2つを前後に並べて歩く
     ========================================================= */
  var AYUMU_SVG = [
    '<g stroke-linecap="round" stroke-linejoin="round">',
    '  <!-- 上（前へ踏み出した左足の素足あと・止）: 短くぷっくりした3本指（右が大親指）＋母指球＋土踏まず＋かかと -->',
    '  <path d="M 111 25 C 118 26 122 33 120 42 C 119 46 118 50 119 54 C 122 62 125 71 124 79 C 123 88 114 93 102 92 C 91 91 83 87 79 81 C 76 76 75 71 71 67 C 64 61 62 51 64 43 C 66 36 72 34 77 37 C 79 39 80 42 81 44 C 82 39 84 32 87 28 C 91 25 97 26 99 32 C 100 35 100 38 100 41 C 102 36 104 30 106 27 C 108 25 109 25 111 25 Z" fill="#f4dec2" stroke="#3a332c" stroke-width="4.4"/>',
    '  <!-- 上の足: 浅めの足指付け根線と足裏のふくらみ・土踏まず影 -->',
    '  <path d="M 100 41 C 99 45 99 48 98 51 M 81 44 C 81 48 82 51 83 54" fill="none" stroke="#3a332c" stroke-width="3"/>',
    '  <ellipse cx="112" cy="34" rx="4.4" ry="3.2" transform="rotate(10 112 34)" fill="#fff6e8" stroke="#c8a27a" stroke-width="1.6"/>',
    '  <ellipse cx="92" cy="35" rx="3.4" ry="2.6" fill="#fff6e8" stroke="#c8a27a" stroke-width="1.5"/>',
    '  <ellipse cx="72" cy="43" rx="3" ry="2.4" transform="rotate(-12 72 43)" fill="#fff6e8" stroke="#c8a27a" stroke-width="1.5"/>',
    '  <!-- 母指球・土踏まず・かかとの足裏立体感 -->',
    '  <path d="M 76 56 C 88 61 102 60 113 54" fill="none" stroke="#d6b692" stroke-width="3.6"/>',
    '  <path d="M 86 68 C 92 74 100 76 108 74" fill="none" stroke="#d6b692" stroke-width="3.2"/>',
    '  <path d="M 88 83 C 98 87 110 86 116 80" fill="none" stroke="#c8a27a" stroke-width="3.4"/>',
    '  <path d="M 109 56 C 114 63 116 71 114 78" fill="none" stroke="#fff6e8" stroke-width="3"/>',

    '  <!-- 下（後ろから続く右足の素足あと・止）: 短くぷっくりした3本指（左が大親指）＋母指球＋土踏まず＋かかと -->',
    '  <path d="M 85 102 C 92 102 96 108 95 117 C 95 119 95 121 95 122 C 97 117 99 110 103 106 C 107 103 113 105 114 111 C 115 115 114 119 114 122 C 117 118 120 112 125 111 C 130 110 135 114 135 122 C 135 131 131 141 123 148 C 115 154 109 162 102 170 C 94 177 82 177 76 170 C 71 163 74 152 77 143 C 79 136 77 129 76 122 C 75 113 77 102 85 102 Z" fill="#f4dec2" stroke="#3a332c" stroke-width="4.4"/>',
    '  <!-- 下の足: 浅めの足指付け根線と足裏のふくらみ・土踏まず影 -->',
    '  <path d="M 95 122 C 95 126 96 130 97 133 M 114 122 C 113 126 112 130 110 133" fill="none" stroke="#3a332c" stroke-width="3"/>',
    '  <ellipse cx="85" cy="111" rx="4.6" ry="3.4" transform="rotate(-8 85 111)" fill="#fff6e8" stroke="#c8a27a" stroke-width="1.6"/>',
    '  <ellipse cx="106" cy="114" rx="3.4" ry="2.6" transform="rotate(6 106 114)" fill="#fff6e8" stroke="#c8a27a" stroke-width="1.5"/>',
    '  <ellipse cx="126" cy="120" rx="3" ry="2.4" transform="rotate(14 126 120)" fill="#fff6e8" stroke="#c8a27a" stroke-width="1.5"/>',
    '  <!-- 母指球・土踏まず・かかとの足裏立体感 -->',
    '  <path d="M 85 135 C 97 140 112 138 123 132" fill="none" stroke="#d6b692" stroke-width="3.6"/>',
    '  <path d="M 90 150 C 98 152 106 149 112 144" fill="none" stroke="#d6b692" stroke-width="3.2"/>',
    '  <path d="M 81 166 C 88 171 97 169 103 162" fill="none" stroke="#c8a27a" stroke-width="3.4"/>',
    '  <path d="M 84 138 C 82 147 81 156 82 164" fill="none" stroke="#fff6e8" stroke-width="3"/>',
    '</g>'
  ].join('');

  /* =========================================================
     止 — 甲骨文「止」: 3本の足指・足の甲・土踏まず・かかと・足首が明確な古代の素足
     ========================================================= */
  var TOMARU_SVG = [
    '<g stroke-linecap="round" stroke-linejoin="round">',
    '  <!-- 甲骨文「止」の輪郭に沿う古代の素足（短くぷっくりした親指・中趾・小趾＋広い足の甲・母指球＋くびれた土踏まず＋丸いかかと） -->',
    '  <path d="M 121 25 C 129 26 134 34 132 46 C 130 56 128 66 124 76 C 121 86 116 96 110 106 C 104 116 102 128 103 142 C 104 159 97 176 85 176 C 73 176 68 164 70 148 C 72 132 73 118 70 106 C 66 96 65 84 68 74 C 71 67 77 66 82 70 C 85 72 86 76 87 79 C 89 70 92 58 96 50 C 100 44 106 44 110 49 C 112 52 112 56 111 60 C 113 49 114 38 116 31 C 117 27 119 25 121 25 Z" fill="#f4dec2" stroke="#3a332c" stroke-width="4.8"/>',
    '  <!-- 浅く自然な足指の付け根区切り（手ではなく足指の短さ・丸みを表現） -->',
    '  <path d="M 111 60 C 109 65 107 70 105 74" fill="none" stroke="#3a332c" stroke-width="3.2"/>',
    '  <path d="M 87 79 C 87 84 87 89 89 93" fill="none" stroke="#3a332c" stroke-width="3.2"/>',
    '  <!-- 足指らしい横長・短めの小さな爪（親指・中趾・小趾） -->',
    '  <ellipse cx="123" cy="34" rx="5.6" ry="4.2" transform="rotate(14 123 34)" fill="#fff6e8" stroke="#3a332c" stroke-width="2.2"/>',
    '  <ellipse cx="102" cy="53" rx="4.2" ry="3.2" transform="rotate(14 102 53)" fill="#fff6e8" stroke="#3a332c" stroke-width="2"/>',
    '  <ellipse cx="76" cy="76" rx="3.8" ry="2.9" transform="rotate(10 76 76)" fill="#fff6e8" stroke="#3a332c" stroke-width="2"/>',
    '  <!-- 足指の付け根を横断する母指球〜甲のふくらみライン -->',
    '  <path d="M 74 96 C 88 94 104 86 118 72" fill="none" stroke="#d6b692" stroke-width="3.8"/>',
    '  <!-- 足の甲のハイライトと土踏まずのアーチ陰影 -->',
    '  <path d="M 116 70 C 109 82 100 96 95 112" fill="none" stroke="#fff6e8" stroke-width="3.6"/>',
    '  <path d="M 76 106 C 77 122 76 138 75 152" fill="none" stroke="#fff6e8" stroke-width="3.2"/>',
    '  <path d="M 116 82 C 110 96 102 110 98 126 C 96 136 97 146 96 156" fill="none" stroke="#d6b692" stroke-width="4.2"/>',
    '  <!-- 足首のくるぶし・かかとの丸み立体感 -->',
    '  <path d="M 80 132 C 85 129 91 130 94 135" fill="none" stroke="#c8a27a" stroke-width="2.6"/>',
    '  <circle cx="87" cy="144" r="5.4" fill="#e8c9a0" stroke="#c8a27a" stroke-width="2.2"/>',
    '  <path d="M 75 159 C 80 169 91 170 97 161" fill="none" stroke="#c8a27a" stroke-width="4"/>',
    '</g>'
  ].join('');

  /* =========================================================
     来 — 甲骨文「来（來）」: 実った麦の株（頂穂＋左右の張出し穂＋くびれた茎＋根）
     ========================================================= */
  var KURU_SVG = [
    '<g stroke-linecap="round" stroke-linejoin="round">',
    '  <!-- 下部: 左右へ開く麦の根と下葉（甲骨文の下の広がりに一致） -->',
    '  <path d="M 100 132 C 88 144 76 158 64 174 C 74 170 86 160 96 146 Z" fill="#9e6d43" stroke="#3a332c" stroke-width="4.4"/>',
    '  <path d="M 100 132 C 112 144 124 158 136 174 C 126 170 114 160 104 146 Z" fill="#9e6d43" stroke="#3a332c" stroke-width="4.4"/>',
    '  <path d="M 96 146 L 86 178 M 104 146 L 114 178" fill="none" stroke="#3a332c" stroke-width="5.2"/>',
    '  <!-- 中央のまっすぐな茎（中腹をくびれさせ甲骨文シルエットへ一致） -->',
    '  <path d="M 94 48 L 106 48 L 106 174 C 106 178 94 178 94 174 Z" fill="#9e6d43" stroke="#3a332c" stroke-width="4.6"/>',
    '  <path d="M 98 56 L 98 166" fill="none" stroke="#d4ab82" stroke-width="3"/>',
    '  <!-- 頂上の実った麦穂 -->',
    '  <path d="M 100 20 C 110 28 112 46 106 60 L 94 60 C 88 46 90 28 100 20 Z" fill="#e8b84b" stroke="#3a332c" stroke-width="4.6"/>',
    '  <path d="M 100 28 L 100 54" fill="none" stroke="#fae39e" stroke-width="3"/>',
    '  <!-- 上段左右: 豊かに実って左右へ張り出す麦穂の房（y=54..96） -->',
    '  <path d="M 96 64 C 82 58 66 64 58 78 C 66 88 82 88 96 78 Z" fill="#e8b84b" stroke="#3a332c" stroke-width="4.6"/>',
    '  <path d="M 104 64 C 118 58 134 64 142 78 C 134 88 118 88 104 78 Z" fill="#e8b84b" stroke="#3a332c" stroke-width="4.6"/>',
    '  <!-- 穂粒の筋と下へわずかに垂れる芒（のぎ） -->',
    '  <path d="M 66 76 C 76 72 86 72 94 74 M 134 76 C 124 72 114 72 106 74" fill="none" stroke="#fae39e" stroke-width="3"/>',
    '  <path d="M 64 80 C 60 88 58 94 58 98 M 136 80 C 140 88 142 94 142 98" fill="none" stroke="#3a332c" stroke-width="4"/>',
    '  <path d="M 78 62 C 74 56 72 50 72 46 M 122 62 C 126 56 128 50 128 46" fill="none" stroke="#68a365" stroke-width="4"/>',
    '</g>'
  ].join('');

  /* =========================================================
     帰 — 甲骨文「帰（歸）」: 土盛り・岡（𠂤）＋足（止）＋ほうき（帚）
     ========================================================= */
  var KAERU_SVG = [
    '<g stroke-linecap="round" stroke-linejoin="round">',
    '  <!-- 左上: 段々に積み上がった土盛り・岡（音符・𠂤） -->',
    '  <path d="M 56 112 L 56 36 C 56 26 64 22 74 22 C 84 22 92 28 92 38 L 92 48 C 98 50 100 58 98 66 L 98 76 C 102 80 102 90 98 98 L 98 112 Z" fill="#d4ab82" stroke="#3a332c" stroke-width="4.8"/>',
    '  <path d="M 62 38 C 72 34 82 34 90 38 M 60 62 C 72 58 84 58 94 62 M 60 88 C 72 84 86 84 96 88" fill="none" stroke="#9e6d43" stroke-width="3.6"/>',
    '  <path d="M 62 32 L 62 104" fill="none" stroke="#f4dec2" stroke-width="3.2"/>',
    '  <!-- 左下: 歩く素足（止・3指） -->',
    '  <path d="M 64 134 C 60 126 64 120 70 122 C 72 118 78 116 82 120 C 86 118 92 122 92 130 C 92 140 88 152 80 158 C 70 162 60 156 60 146 C 60 140 62 136 64 134 Z" fill="#f4dec2" stroke="#3a332c" stroke-width="4.4"/>',
    '  <path d="M 72 124 L 72 134 M 82 124 L 82 134" fill="none" stroke="#3a332c" stroke-width="2.8"/>',
    '  <!-- 右側: 家事を担う古代のほうき（帚・穂先＋結び帯＋柄） -->',
    '  <path d="M 104 96 C 100 72 104 46 114 24 C 126 22 140 30 148 52 C 152 68 150 84 144 96 Z" fill="#e8b84b" stroke="#3a332c" stroke-width="4.8"/>',
    '  <path d="M 116 34 C 114 54 114 74 116 92 M 128 32 C 128 52 128 74 128 92 M 138 42 C 140 60 140 76 138 92" fill="none" stroke="#b58524" stroke-width="3.2"/>',
    '  <!-- 穂を束ねる結び帯と布 -->',
    '  <rect x="100" y="92" width="48" height="16" rx="6" fill="#9e6d43" stroke="#3a332c" stroke-width="4.4"/>',
    '  <path d="M 108 100 L 140 100" fill="none" stroke="#d4ab82" stroke-width="3"/>',
    '  <path d="M 102 108 L 146 108 L 150 156 L 102 156 Z" fill="#4d7ea8" stroke="#3a332c" stroke-width="4.6"/>',
    '  <path d="M 112 116 L 112 148 M 138 116 L 138 148" fill="none" stroke="#9fc3e0" stroke-width="3"/>',
    '  <!-- まっすぐ伸びるほうきの柄 -->',
    '  <path d="M 120 108 L 132 108 L 132 174 C 132 180 120 180 120 174 Z" fill="#9e6d43" stroke="#3a332c" stroke-width="4.6"/>',
    '  <path d="M 124 114 L 124 172" fill="none" stroke="#d4ab82" stroke-width="2.8"/>',
    '</g>'
  ].join('');

  /* =========================================================
     後 — 甲骨文「後」: 結び合わせた糸（幺）が足首に軽く絡み引く足（夂）
     ========================================================= */
  var ATO_SVG = [
    '<g stroke-linecap="round" stroke-linejoin="round">',
    '  <!-- 足首の奥側へ回る糸の連なり（幺の下端から足首へ） -->',
    '  <path d="M 107 96 C 114 102 115 110 111 116" fill="none" stroke="#3a332c" stroke-width="8.4"/>',
    '  <path d="M 107 96 C 114 102 115 110 111 116" fill="none" stroke="#e08cae" stroke-width="4"/>',
    '  <!-- 下: 後ろを向いて引きずる古代の素足（夂・足首・甲・3本の丸みあるつま先） -->',
    '  <path d="M 92 104 C 100 100 110 105 112 116 C 117 132 121 150 123 168 C 123 174 117 175 113 168 C 111 163 109 158 108 153 C 105 158 101 164 96 168 C 91 171 86 169 86 163 C 86 158 89 151 92 145 C 86 148 80 148 77 145 C 76 141 79 134 83 128 C 87 122 90 117 92 114 Z" fill="#f4dec2" stroke="#3a332c" stroke-width="4.6"/>',
    '  <!-- 引きずる足のつま先区切りと自然な陰影 -->',
    '  <path d="M 103 142 C 105 147 107 151 108 154 M 95 140 C 94 143 93 145 92 147" fill="none" stroke="#3a332c" stroke-width="2.8"/>',
    '  <ellipse cx="117" cy="166" rx="2.6" ry="3.2" transform="rotate(-12 117 166)" fill="#fff6e8" stroke="#c8a27a" stroke-width="1.4"/>',
    '  <ellipse cx="92" cy="163" rx="2.4" ry="2.8" transform="rotate(14 92 163)" fill="#fff6e8" stroke="#c8a27a" stroke-width="1.4"/>',
    '  <ellipse cx="82" cy="143" rx="2.2" ry="2.5" transform="rotate(24 82 143)" fill="#fff6e8" stroke="#c8a27a" stroke-width="1.4"/>',
    '  <path d="M 97 108 C 92 119 86 130 82 138" fill="none" stroke="#fff6e8" stroke-width="2.8"/>',
    '  <path d="M 107 118 C 111 132 115 146 118 158" fill="none" stroke="#d8b894" stroke-width="3.2"/>',
    '  <!-- 上: ねじって結んだ糸の束（幺・二つの輪） -->',
    '  <ellipse cx="98" cy="47" rx="9.2" ry="18.5" transform="rotate(-6 98 47)" fill="none" stroke="#3a332c" stroke-width="11"/>',
    '  <ellipse cx="98" cy="47" rx="9.2" ry="18.5" transform="rotate(-6 98 47)" fill="none" stroke="#e08cae" stroke-width="5.2"/>',
    '  <ellipse cx="98" cy="88" rx="10" ry="16.5" transform="rotate(5 98 88)" fill="none" stroke="#3a332c" stroke-width="11"/>',
    '  <ellipse cx="98" cy="88" rx="10" ry="16.5" transform="rotate(5 98 88)" fill="none" stroke="#e08cae" stroke-width="5.2"/>',
    '  <!-- 糸のより目と金の結び留め -->',
    '  <path d="M 92 38 L 104 34 M 92 54 L 104 50 M 91 80 L 105 76 M 91 96 L 105 92" fill="none" stroke="#f6c3d6" stroke-width="2.8"/>',
    '  <path d="M 88 67 C 94 70 102 70 108 66 L 108 76 C 102 78 94 78 88 75 Z" fill="#e8b84b" stroke="#3a332c" stroke-width="4.2"/>',
    '  <path d="M 94 68 L 94 76 M 102 68 L 102 76" fill="none" stroke="#fae39e" stroke-width="2.6"/>',
    '  <!-- 足首（夂）にくるりと軽く絡み後ろへ引かれる糸端（墨線縁取りつきで明確視認） -->',
    '  <path d="M 90 101 C 85 106 86 113 92 117 C 99 121 108 120 113 115" fill="none" stroke="#3a332c" stroke-width="8.4"/>',
    '  <path d="M 90 101 C 85 106 86 113 92 117 C 99 121 108 120 113 115" fill="none" stroke="#e08cae" stroke-width="4"/>',
    '  <path d="M 93 116 C 99 119 106 118 111 115" fill="none" stroke="#f6c3d6" stroke-width="1.8"/>',
    '  <!-- 足首から斜め後ろ上へ軽く引く余り糸 -->',
    '  <path d="M 90 115 C 84 119 79 122 76 127" fill="none" stroke="#3a332c" stroke-width="7"/>',
    '  <path d="M 90 115 C 84 119 79 122 76 127" fill="none" stroke="#e08cae" stroke-width="3.2"/>',
    '</g>'
  ].join('');

  /* =========================================================
     引 — 金文「引」: 弓に弦を張って引きしぼる
     ========================================================= */
  var HIKU_SVG = [
    '<g stroke-linecap="round" stroke-linejoin="round">',
    '  <!-- 弓の弦（ぴんと張って引き絞るひも） -->',
    '  <path d="M 106 96 C 116 94 126 88 133 78" fill="none" stroke="#3a332c" stroke-width="8"/>',
    '  <path d="M 106 96 C 116 94 126 88 133 78" fill="none" stroke="#fdf3dc" stroke-width="3.6"/>',
    '  <circle cx="133" cy="77" r="4.6" fill="#e36846" stroke="#3a332c" stroke-width="3"/>',
    '  <!-- 波打つ弓木（上へ右へ・中で左へ・下へ） -->',
    '  <path d="M 70 32 C 86 35 104 42 108 51 C 111 60 96 64 84 68 C 71 73 64 80 68 87 C 72 95 88 99 102 96 C 110 94 116 98 118 104 C 122 112 104 124 94 134 C 84 144 78 152 76 165" fill="none" stroke="#3a332c" stroke-width="16"/>',
    '  <path d="M 70 32 C 86 35 104 42 108 51 C 111 60 96 64 84 68 C 71 73 64 80 68 87 C 72 95 88 99 102 96 C 110 94 116 98 118 104 C 122 112 104 124 94 134 C 84 144 78 152 76 165" fill="none" stroke="#c98f52" stroke-width="9.6"/>',
    '  <!-- 弓木の照り -->',
    '  <path d="M 74 34 C 88 37 100 42 104 49" fill="none" stroke="#ecc28c" stroke-width="3.2"/>',
    '  <path d="M 76 78 C 84 76 94 74 102 71" fill="none" stroke="#ecc28c" stroke-width="3.2"/>',
    '  <path d="M 92 128 C 100 120 108 112 114 108" fill="none" stroke="#ecc28c" stroke-width="3.2"/>',
    '  <!-- 竹の節と握り -->',
    '  <path d="M 90 52 L 96 62 M 80 66 L 76 76 M 96 97 L 102 88" fill="none" stroke="#8a5a2c" stroke-width="3"/>',
    '  <path d="M 110 100 C 106 110 100 118 94 124" fill="none" stroke="#e36846" stroke-width="9"/>',
    '  <path d="M 110 100 C 106 110 100 118 94 124" fill="none" stroke="#f4a58a" stroke-width="3.2"/>',
    '  <!-- 弓の両端の弭（はず） -->',
    '  <path d="M 70 32 C 65 31 62 33 61 36 C 66 36 69 35 70 32 Z" fill="#9e6d43" stroke="#3a332c" stroke-width="3.2"/>',
    '  <path d="M 76 165 C 73 170 73 174 77 176 C 80 172 80 168 76 165 Z" fill="#9e6d43" stroke="#3a332c" stroke-width="3.2"/>',
    '</g>'
  ].join('');

  /* =========================================================
     用 — 甲骨文「用」: 格子状に組んだ木枠・桶（縦の板・横のたが）
     ========================================================= */
  var MOCHIIRU_SVG = [
    '<g stroke-linecap="round" stroke-linejoin="round">',
    '  <!-- 縄の吊り手 -->',
    '  <path d="M 68 54 C 72 22 128 22 132 54" fill="none" stroke="#3a332c" stroke-width="12"/>',
    '  <path d="M 68 54 C 72 22 128 22 132 54" fill="none" stroke="#e8b84b" stroke-width="6"/>',
    '  <!-- 桶・木枠の本体（甲骨文の縦長シルエットに一致） -->',
    '  <path d="M 58 60 L 142 60 L 136 174 C 134 180 66 180 64 174 Z" fill="#d4ab82" stroke="#3a332c" stroke-width="5"/>',
    '  <!-- 縦の組板 -->',
    '  <path d="M 80 70 C 78 104 78 140 80 170 M 100 70 L 100 172 M 120 70 C 122 104 122 140 120 170" fill="none" stroke="#3a332c" stroke-width="4"/>',
    '  <!-- 木のつや -->',
    '  <path d="M 68 80 C 66 108 66 138 69 162 M 132 80 C 134 108 134 138 131 162" fill="none" stroke="#f4dec2" stroke-width="3.4"/>',
    '  <!-- 上縁の横枠 -->',
    '  <rect x="52" y="48" width="96" height="20" rx="8" fill="#9e6d43" stroke="#3a332c" stroke-width="4.8"/>',
    '  <!-- 横の格子たが（二段） -->',
    '  <path d="M 60 112 Q 100 120 140 112" fill="none" stroke="#3a332c" stroke-width="10"/>',
    '  <path d="M 60 112 Q 100 120 140 112" fill="none" stroke="#e8b84b" stroke-width="5"/>',
    '  <path d="M 62 148 Q 100 156 138 148" fill="none" stroke="#3a332c" stroke-width="10"/>',
    '  <path d="M 62 148 Q 100 156 138 148" fill="none" stroke="#e8b84b" stroke-width="5"/>',
    '  <!-- たがの結び目 -->',
    '  <circle cx="100" cy="116" r="6" fill="#fae39e" stroke="#3a332c" stroke-width="3.6"/>',
    '</g>'
  ].join('');

  /* =========================================================
     回 — 金文「回」: 水がぐるりと渦を巻く形
     ========================================================= */
  var MAWARU_SVG = [
    '<g stroke-linecap="round" stroke-linejoin="round">',
    '  <!-- 渦巻く水の流れ -->',
    '  <path d="M 178 104 C 178 62 144 24 100 24 C 54 24 22 60 22 104 C 22 146 56 178 98 178 C 136 178 162 150 162 114 C 162 82 136 56 104 56 C 78 56 58 78 58 104 C 58 126 76 144 98 144 C 114 144 128 132 128 116" fill="none" stroke="#3a332c" stroke-width="22"/>',
    '  <path d="M 178 104 C 178 62 144 24 100 24 C 54 24 22 60 22 104 C 22 146 56 178 98 178 C 136 178 162 150 162 114 C 162 82 136 56 104 56 C 78 56 58 78 58 104 C 58 126 76 144 98 144 C 114 144 128 132 128 116" fill="none" stroke="#5fa8cc" stroke-width="13"/>',
    '  <!-- 水のつや -->',
    '  <path d="M 150 74 C 156 88 158 104 154 120" fill="none" stroke="#bce2f2" stroke-width="4.4"/>',
    '  <path d="M 54 130 C 62 148 78 162 96 168" fill="none" stroke="#bce2f2" stroke-width="4.4"/>',
    '  <path d="M 86 70 C 78 80 72 92 70 104" fill="none" stroke="#bce2f2" stroke-width="4"/>',
    '  <!-- 水面の泡 -->',
    '  <circle cx="164" cy="42" r="7" fill="#fdfaf3" stroke="#3a332c" stroke-width="3.6"/>',
    '  <circle cx="40" cy="48" r="5.4" fill="#fdfaf3" stroke="#3a332c" stroke-width="3.4"/>',
    '  <circle cx="156" cy="160" r="5.4" fill="#fdfaf3" stroke="#3a332c" stroke-width="3.4"/>',
    '  <circle cx="40" cy="148" r="4.4" fill="#bce2f2" stroke="#3a332c" stroke-width="3"/>',
    '</g>'
  ].join('');

  window.APP17_V2_ITEMS.push(
    /* 行（古代の土の十字路） */
    {
      char: '行',
      mode: 'pictograph',
      illustrationSvg: IKO_SVG
    },
    /* 走（夭＋止） */
    {
      char: '走',
      mode: 'ideograph',
      components: [
        { glyph: '夭', label: '両腕を振る人（夭）' },
        { glyph: '止', label: 'あし・足あと（止）' }
      ],
      illustrationSvg: HASHIRU_SVG
    },
    /* 歩（旧字「步」：止＋止） */
    {
      char: '歩',
      mode: 'ideograph',
      components: [
        { glyph: '止', label: '足あと（前）' },
        { glyph: '止', label: '足あと（後）' }
      ],
      illustrationSvg: AYUMU_SVG
    },
    /* 止（足の裏と3本の指先） */
    {
      char: '止',
      mode: 'pictograph',
      illustrationSvg: TOMARU_SVG
    },
    /* 道（辶＋首・部品合成） */
    {
      char: '道',
      mode: 'phono',
      components: [
        { glyph: '辶', label: 'みち（辶）' },
        { glyph: '首', label: 'シュ（音）' }
      ],
      illustrationParts: [
        { part: '辶', box: { x: 24, y: 12, w: 146, h: 174 }, preserveAspectRatio: 'none' },
        { part: '首', box: { x: 68, y: 12, w: 102, h: 128 }, preserveAspectRatio: 'none' }
      ]
    },
    /* 通（辶＋甬・部品合成） */
    {
      char: '通',
      mode: 'phono',
      components: [
        { glyph: '辶', label: 'みち（辶）' },
        { glyph: '甬', label: 'ヨウ→ツウ（音）' }
      ],
      illustrationParts: [
        { part: '辶', box: { x: 2, y: 6, w: 196, h: 190 }, preserveAspectRatio: 'none' },
        { part: '甬', box: { x: 68, y: 8, w: 122, h: 140 }, preserveAspectRatio: 'none' }
      ]
    },
    /* 遠（辶＋袁・部品合成・小篆「遠」に最適整合） */
    {
      char: '遠',
      mode: 'phono',
      components: [
        { glyph: '辶', label: 'みち（辶）' },
        { glyph: '袁', label: 'エン（音）' }
      ],
      illustrationParts: [
        { part: '辶', box: { x: 42, y: 18, w: 116, h: 162 }, preserveAspectRatio: 'none' },
        { part: '袁', box: { x: 82, y: 20, w: 76, h: 112 }, preserveAspectRatio: 'none' }
      ]
    },
    /* 近（辶＋斤・部品合成） */
    {
      char: '近',
      mode: 'phono',
      components: [
        { glyph: '辶', label: 'みち（辶）' },
        { glyph: '斤', label: 'キン（音）' }
      ],
      illustrationParts: [
        { part: '辶', box: { x: 26, y: 12, w: 142, h: 174 }, preserveAspectRatio: 'none' },
        { part: '斤', box: { x: 64, y: 10, w: 118, h: 138 }, preserveAspectRatio: 'none' }
      ]
    },
    /* 週（辶＋周・部品合成） */
    {
      char: '週',
      mode: 'phono',
      components: [
        { glyph: '辶', label: 'みち（辶）' },
        { glyph: '周', label: 'シュウ（音）' }
      ],
      illustrationParts: [
        { part: '辶', box: { x: 18, y: 16, w: 162, h: 168 }, preserveAspectRatio: 'none' },
        { part: '周', box: { x: 78, y: 18, w: 96, h: 124 }, preserveAspectRatio: 'none' }
      ]
    },
    /* 来（旧字「來」：実った麦の株） */
    {
      char: '来',
      mode: 'pictograph',
      illustrationSvg: KURU_SVG
    },
    /* 帰（旧字「歸」：𠂤＋止＋帚） */
    {
      char: '帰',
      mode: 'ideograph',
      components: [
        { glyph: '𠂤', label: '土盛り・岡（音符・𠂤）' },
        { glyph: '止', label: 'あし（止）' },
        { glyph: '帚', label: 'ほうき（帚）' }
      ],
      illustrationSvg: KAERU_SVG
    },
    /* 後（甲骨文「後」：幺＋夂、小篆で彳が後付け） */
    {
      char: '後',
      mode: 'ideograph',
      components: [
        { glyph: '幺', label: 'いと（幺）' },
        { glyph: '夂', label: '引きずる足（夂）' }
      ],
      illustrationSvg: ATO_SVG
    },
    /* 前（原字「歬」：止＋舟・部品合成、のちに刂が後付け） */
    {
      char: '前',
      mode: 'ideograph',
      components: [
        { glyph: '止', label: 'あし（止）' },
        { glyph: '舟', label: 'ふね（舟）' }
      ],
      illustrationParts: [
        { part: '止', box: { x: 52, y: 8, w: 96, h: 92 }, preserveAspectRatio: 'none' },
        { part: '舟', box: { x: 56, y: 74, w: 88, h: 112 }, preserveAspectRatio: 'none' }
      ]
    },
    /* 引（弓＋弦） */
    {
      char: '引',
      mode: 'ideograph',
      components: [
        { glyph: '弓', label: 'ゆみ（弓）' },
        { glyph: '丨', label: 'つる（縦線）' }
      ],
      illustrationSvg: HIKU_SVG
    },
    /* 切（刀＋七・部品合成） */
    {
      char: '切',
      mode: 'phono',
      components: [
        { glyph: '刀', label: 'かたな（刀）' },
        { glyph: '七', label: 'セツ（音）' }
      ],
      illustrationParts: [
        { part: '七', box: { x: 26, y: 24, w: 74, h: 80 }, preserveAspectRatio: 'none' },
        { part: '刀', box: { x: 68, y: 14, w: 118, h: 174 }, preserveAspectRatio: 'none' }
      ]
    },
    /* 分（八＋刀・部品合成・小篆「分」に最適整合） */
    {
      char: '分',
      mode: 'ideograph',
      components: [
        { glyph: '八', label: 'わかれる（八）' },
        { glyph: '刀', label: 'かたな（刀）' }
      ],
      illustrationParts: [
        { part: '八', box: { x: 6, y: 4, w: 192, h: 104 }, preserveAspectRatio: 'none' },
        { part: '刀', box: { x: 24, y: 80, w: 162, h: 112 }, preserveAspectRatio: 'none' }
      ]
    },
    /* 作（形声 亻＋乍：甲骨文は「乍」、小篆で「亻」が加わり左右分割） */
    {
      char: '作',
      mode: 'phono',
      components: [
        { glyph: '亻', label: 'ひと（亻）' },
        { glyph: '乍', label: 'サク（音）' }
      ],
      illustrationParts: [
        { part: '乍', box: { x: 12, y: 8, w: 168, h: 182 }, preserveAspectRatio: 'none' }
      ]
    },
    /* 用（格子状に組んだ木枠・桶） */
    {
      char: '用',
      mode: 'pictograph',
      illustrationSvg: MOCHIIRU_SVG
    },
    /* 売（旧字「賣」：出＋買・共通パーツ「賣」） */
    {
      char: '売',
      mode: 'ideograph',
      components: [
        { glyph: '出', label: 'だす（出）' },
        { glyph: '買', label: 'あきなう（買）' }
      ],
      illustrationParts: [
        { part: '賣', box: { x: 30, y: 12, w: 140, h: 176 }, preserveAspectRatio: 'none' }
      ]
    },
    /* 買（网＋貝・部品合成） */
    {
      char: '買',
      mode: 'ideograph',
      components: [
        { glyph: '网', label: 'あみ（网）' },
        { glyph: '貝', label: 'かい（貝）' }
      ],
      illustrationParts: [
        { part: '网', box: { x: 40, y: 10, w: 120, h: 86 }, preserveAspectRatio: 'none' },
        { part: '貝', box: { x: 42, y: 78, w: 116, h: 110 }, preserveAspectRatio: 'none' }
      ]
    },
    /* 合（亼＋器口・部品合成） */
    {
      char: '合',
      mode: 'ideograph',
      components: [
        { glyph: '亼', label: 'ふた（亼）' },
        { glyph: '口', label: 'いれもの（口）' }
      ],
      illustrationParts: [
        { part: '亼', box: { x: 36, y: 12, w: 128, h: 118 }, preserveAspectRatio: 'none' },
        { part: '器口', box: { x: 42, y: 94, w: 116, h: 92 }, preserveAspectRatio: 'none' }
      ]
    },
    /* 会（旧字「會」：ふた「亼」と蒸し器・共通パーツ「會」） */
    {
      char: '会',
      mode: 'ideograph',
      components: [
        { glyph: '亼', label: 'ふた（亼）' },
        { glyph: '曾', label: '蒸し器と釜（曾）' }
      ],
      illustrationParts: [
        { part: '會', box: { x: 32, y: 12, w: 136, h: 176 }, preserveAspectRatio: 'none' }
      ]
    },
    /* 交（共通パーツ「交」を再利用） */
    {
      char: '交',
      mode: 'pictograph',
      illustrationSvg: (window.APP17_V2_RADICALS || {})['交']
    },
    /* 回（渦巻く水） */
    {
      char: '回',
      mode: 'pictograph',
      illustrationSvg: MAWARU_SVG
    },
    /* 活（氵＋舌・部品合成） */
    {
      char: '活', originFit: 1,
      mode: 'phono',
      components: [
        { glyph: '氵', label: 'みず（氵）' },
        { glyph: '舌', label: 'カツ（音）' }
      ],
      illustrationParts: [
        { part: '氵', box: { x: 24, y: 22, w: 66, h: 158 }, preserveAspectRatio: 'none' },
        { part: '舌', box: { x: 74, y: 16, w: 104, h: 168 }, preserveAspectRatio: 'none' }
      ]
    },
    /* 当（旧字「當」：尚＋田・部品合成） */
    {
      char: '当',
      mode: 'phono',
      components: [
        { glyph: '尚', label: 'ショウ→トウ（音）' },
        { glyph: '田', label: 'たはた（田）' }
      ],
      illustrationParts: [
        { part: '尚', box: { x: 30, y: 12, w: 136, h: 104 }, preserveAspectRatio: 'none' },
        { part: '田', box: { x: 40, y: 106, w: 116, h: 78 }, preserveAspectRatio: 'none' }
      ]
    }
  );
})();
