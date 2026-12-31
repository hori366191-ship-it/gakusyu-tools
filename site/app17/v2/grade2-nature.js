/* app17 v2 小2 自然・季節・気象・時刻・方角（バッチ 2-1: 28字・Step 4 三者一致改修版）
 * 象形: 谷・風・夏・冬・東・西・南・方
 * 会意: 雪・岩・原・光・春・秋・朝・昼・明・北
 * 形声: 雲・電・池・地・星・夜・時・曜・海・晴
 * 共通部首統一（illustrationParts）: 雲・雪・電・岩・池・地・星・秋・昼・時・曜・海・晴（13字）
 * 各字の最古古文字（甲骨文・金文・大篆・小篆・部品古文字）の姿勢・シルエットに一致させた
 * 図鑑トーンSVG。統一パレット（和紙 / 水 / 葉 / 木・土 / 太陽 / 金 / 肌 / 岩 / 藍 / 桃）＋墨線 #3a332c。
 */
window.APP17_V2_ITEMS = window.APP17_V2_ITEMS || [];

(function () {
  'use strict';

  /* =========================================================
     原 — 金文・小篆「原」: 岩肌と段差のある切り立った岩崖（厂）の岩陰から澄んだ泉の水がわき出る
     bbox目安: x=42..160, y=24..176（金文「原」のどっしりしたシルエットに整合・図鑑トーン）
     ========================================================= */
  var HARA_SVG = [
    '<g stroke-linecap="round" stroke-linejoin="round">',
    '  <!-- 厂（がけ）: 岩肌・段差・自然な亀裂と陰影のある切り立った岩崖（茶灰〜岩色の図鑑トーン） -->',
    '  <!-- 崖の奥の暗がり（岩陰） -->',
    '  <path d="M 64 52 L 154 48 L 150 64 L 78 68 L 72 170 L 62 170 Z" fill="#594f45" stroke="#3a332c" stroke-width="3.6"/>',
    '  <!-- 切り立った岩崖の本体（左の断崖壁＋上に突き出す段差の岩棚） -->',
    '  <path d="M 44 46 L 52 30 L 72 24 L 106 27 L 136 24 L 158 32 L 156 48 L 138 54 L 110 51 L 82 55 L 72 64 L 76 86 L 70 112 L 74 140 L 68 172 L 50 175 L 42 162 L 46 132 L 42 102 L 46 74 Z" fill="#9e8f7e" stroke="#3a332c" stroke-width="4.8"/>',
    '  <!-- 岩崖の陰影面（下側・右側の切り立った岩盤の段差） -->',
    '  <path d="M 70 54 L 82 55 L 110 51 L 138 54 L 156 48 L 152 40 L 122 44 L 86 43 L 66 52 L 62 110 L 66 142 L 60 172 L 68 172 L 74 140 L 70 112 L 76 86 L 72 64 Z" fill="#7d7063"/>',
    '  <!-- 岩崖の上面の光と角張った岩層のハイライト -->',
    '  <path d="M 56 34 L 74 29 L 104 32 L 134 29 L 150 35" fill="none" stroke="#c7baa9" stroke-width="3.4"/>',
    '  <path d="M 51 54 L 54 78 L 49 102 M 52 122 L 50 146 L 53 166" fill="none" stroke="#c7baa9" stroke-width="3"/>',
    '  <!-- 岩盤の自然な亀裂・層理と節理の影線 -->',
    '  <path d="M 60 44 L 88 42 L 116 45 L 144 41" fill="none" stroke="#594f45" stroke-width="2.8"/>',
    '  <path d="M 48 80 L 65 76 L 72 82 M 46 114 L 62 118 L 69 112 M 48 148 L 64 143 L 71 149" fill="none" stroke="#594f45" stroke-width="2.8"/>',
    '  <path d="M 96 29 L 92 43 M 128 28 L 124 44 M 58 88 L 56 108 M 59 124 L 56 140" fill="none" stroke="#594f45" stroke-width="2.2"/>',
    '  <!-- 崖の上縁にわずかに生える苔・草（自然の岩崖であることを即座に示す） -->',
    '  <path d="M 66 26 C 72 20 82 20 88 26 C 82 28 72 28 66 26 Z" fill="#68a365" stroke="#3a332c" stroke-width="2.8"/>',
    '  <path d="M 122 25 C 128 20 138 20 144 26 C 138 28 128 28 122 25 Z" fill="#68a365" stroke="#3a332c" stroke-width="2.8"/>',
    '  <!-- 泉: 岩陰の湧き口から澄んだ清水が3条の水筋となってこんこんと湧き出し、下の泉だまりへ広がる -->',
    '  <!-- 下部に広がる泉の水たまり（岩に囲まれた澄んだ池） -->',
    '  <path d="M 78 156 C 82 142 100 138 118 138 C 138 138 156 144 157 157 C 158 170 140 176 118 176 C 94 176 75 170 78 156 Z" fill="#5fa8cc" stroke="#3a332c" stroke-width="4.4"/>',
    '  <ellipse cx="118" cy="158" rx="28" ry="11" fill="#bce2f2"/>',
    '  <path d="M 96 158 C 106 164 130 164 140 158" fill="none" stroke="#357396" stroke-width="2.6"/>',
    '  <path d="M 103 151 C 112 148 124 148 133 151" fill="none" stroke="#fdfaf3" stroke-width="2.4"/>',
    '  <!-- 湧き口を縁取る丸い岩穴と湧き上がる水面 -->',
    '  <path d="M 94 70 C 102 60 128 60 138 70 C 146 78 145 96 135 103 C 125 109 105 109 95 103 C 86 96 86 78 94 70 Z" fill="#c7baa9" stroke="#3a332c" stroke-width="4.4"/>',
    '  <ellipse cx="116" cy="84" rx="19" ry="14" fill="#357396" stroke="#3a332c" stroke-width="3.6"/>',
    '  <ellipse cx="116" cy="87" rx="13" ry="9" fill="#5fa8cc"/>',
    '  <!-- 湧き口から下の泉だまりへ自然にしなやかに流れ落ちる3条の水流（金文・小篆「泉」の水筋に一致） -->',
    '  <!-- 中央の主水流 -->',
    '  <path d="M 108 90 C 106 110 107 132 104 152 L 128 152 C 125 132 126 110 124 90 C 120 94 112 94 108 90 Z" fill="#5fa8cc" stroke="#3a332c" stroke-width="4"/>',
    '  <path d="M 116 90 C 115 110 116 130 116 150" fill="none" stroke="#bce2f2" stroke-width="5.6"/>',
    '  <path d="M 116 94 C 115 112 116 130 116 146" fill="none" stroke="#fdfaf3" stroke-width="2.4"/>',
    '  <!-- 左へ分かれ落ちる清流 -->',
    '  <path d="M 104 96 C 95 112 88 128 86 146" fill="none" stroke="#3a332c" stroke-width="11"/>',
    '  <path d="M 104 96 C 95 112 88 128 86 146" fill="none" stroke="#5fa8cc" stroke-width="6"/>',
    '  <path d="M 102 100 C 95 114 90 128 88 142" fill="none" stroke="#bce2f2" stroke-width="2.4"/>',
    '  <!-- 右へ分かれ落ちる清流 -->',
    '  <path d="M 128 96 C 137 112 144 128 146 146" fill="none" stroke="#3a332c" stroke-width="11"/>',
    '  <path d="M 128 96 C 137 112 144 128 146 146" fill="none" stroke="#5fa8cc" stroke-width="6"/>',
    '  <path d="M 130 100 C 137 114 142 128 144 142" fill="none" stroke="#bce2f2" stroke-width="2.4"/>',
    '  <!-- 水しぶきの白波（湧き口と落下点） -->',
    '  <path d="M 104 148 C 110 144 122 144 128 148" fill="none" stroke="#fdfaf3" stroke-width="3"/>',
    '  <circle cx="96" cy="148" r="3.4" fill="#fdfaf3" stroke="#357396" stroke-width="1.8"/>',
    '  <circle cx="137" cy="148" r="3.2" fill="#fdfaf3" stroke="#357396" stroke-width="1.8"/>',
    '  <!-- 泉のほとりの河原の小石 -->',
    '  <ellipse cx="80" cy="168" rx="8.5" ry="5" fill="#8e9aa3" stroke="#3a332c" stroke-width="3.2"/>',
    '  <ellipse cx="151" cy="168" rx="8" ry="4.8" fill="#8e9aa3" stroke="#3a332c" stroke-width="3.2"/>',
    '</g>'
  ].join('');

  /* =========================================================
     谷 — 甲骨文「谷」: 2段の岩山斜面が迫る谷間から澄んだ水筋が湧き流れ出る谷口
     甲骨文の中心 (113.9, 112.8)・領域 x:66..162, y:54..172 に直接整合
     ========================================================= */
  var TANI_SVG = [
    '<g stroke-linecap="round" stroke-linejoin="round">',
    '  <!-- 谷の奥から流れ下る澄んだ水筋の背景（渓谷のV字の底） -->',
    '  <path d="M 103 60 L 125 60 L 131 132 L 97 132 Z" fill="#bce2f2" stroke="#3a332c" stroke-width="3.2"/>',
    '  <!-- 上段・左の岩峰（奥の尾根：甲骨文の上段左の斜線に対応） -->',
    '  <path d="M 68 78 L 78 58 L 91 56 L 106 72 L 98 83 L 71 84 Z" fill="#8e9aa3" stroke="#3a332c" stroke-width="4.2"/>',
    '  <path d="M 73 75 L 81 61 L 90 60 L 98 69" fill="none" stroke="#cbd4db" stroke-width="3"/>',
    '  <path d="M 80 58 C 84 55 89 55 94 59" fill="none" stroke="#68a365" stroke-width="3.6"/>',
    '  <path d="M 90 68 L 99 78 L 83 80" fill="none" stroke="#5d6870" stroke-width="2.6"/>',
    '  <!-- 上段・右の岩峰（奥の尾根：甲骨文の上段右の斜線に対応） -->',
    '  <path d="M 160 78 L 150 58 L 137 56 L 122 72 L 130 83 L 157 84 Z" fill="#8e9aa3" stroke="#3a332c" stroke-width="4.2"/>',
    '  <path d="M 155 75 L 147 61 L 138 60 L 130 69" fill="none" stroke="#cbd4db" stroke-width="3"/>',
    '  <path d="M 148 58 C 144 55 139 55 134 59" fill="none" stroke="#68a365" stroke-width="3.6"/>',
    '  <path d="M 138 68 L 129 78 L 145 80" fill="none" stroke="#5d6870" stroke-width="2.6"/>',
    '  <!-- 下段・左の岩崖（手前の谷壁：上段と明確に段差を分けた岩山斜面＝甲骨文の中段左に対応） -->',
    '  <path d="M 62 117 L 75 91 L 90 86 L 105 99 L 99 125 L 68 125 Z" fill="#8e9aa3" stroke="#3a332c" stroke-width="4.4"/>',
    '  <path d="M 68 114 L 78 95 L 89 91 L 98 100" fill="none" stroke="#cbd4db" stroke-width="3"/>',
    '  <path d="M 76 91 C 81 86 88 85 95 90" fill="none" stroke="#68a365" stroke-width="3.8"/>',
    '  <path d="M 72 119 L 95 119 L 98 104" fill="none" stroke="#5d6870" stroke-width="3"/>',
    '  <path d="M 78 106 L 91 109" fill="none" stroke="#5d6870" stroke-width="2.4"/>',
    '  <!-- 下段・右の岩崖（手前の谷壁：上段と明確に段差を分けた岩山斜面＝甲骨文の中段右に対応） -->',
    '  <path d="M 166 117 L 153 91 L 138 86 L 123 99 L 129 125 L 160 125 Z" fill="#8e9aa3" stroke="#3a332c" stroke-width="4.4"/>',
    '  <path d="M 160 114 L 150 95 L 139 91 L 130 100" fill="none" stroke="#cbd4db" stroke-width="3"/>',
    '  <path d="M 152 91 C 147 86 140 85 133 90" fill="none" stroke="#68a365" stroke-width="3.8"/>',
    '  <path d="M 156 119 L 133 119 L 130 104" fill="none" stroke="#5d6870" stroke-width="3"/>',
    '  <path d="M 150 106 L 137 109" fill="none" stroke="#5d6870" stroke-width="2.4"/>',
    '  <!-- 下部の谷口（岩に縁取られた湧き水の淵＝甲骨文の下部「口」の丸四角に対応） -->',
    '  <path d="M 92 127 L 136 127 C 142 132 144 146 140 159 C 136 168 126 171 114 171 C 102 171 92 168 88 159 C 84 146 86 132 92 127 Z" fill="#8e9aa3" stroke="#3a332c" stroke-width="4.4"/>',
    '  <path d="M 95 165 C 106 168 122 168 133 165" fill="none" stroke="#5d6870" stroke-width="2.8"/>',
    '  <!-- 渓谷の奥から蛇行しながら広がり、谷口の淵へ注ぎ込む澄んだ川 -->',
    '  <path d="M 111 60 C 113 70 110 80 108 92 C 105 106 105 118 99 131 C 92 138 92 153 99 160 C 106 165 122 165 129 160 C 136 153 136 138 129 131 C 123 118 123 106 120 92 C 118 80 115 70 117 60 Z" fill="#5fa8cc" stroke="#3a332c" stroke-width="3"/>',
    '  <!-- 水流のきらめく筋・段差の白波・淵の波紋 -->',
    '  <path d="M 114 64 C 115 76 112 88 113 104 C 114 116 113 126 114 134" fill="none" stroke="#bce2f2" stroke-width="4.6"/>',
    '  <path d="M 112 74 C 111 86 109 98 110 112 M 117 90 C 119 102 118 114 118 126" fill="none" stroke="#fdfaf3" stroke-width="2.2"/>',
    '  <path d="M 105 128 C 110 131 118 131 123 128" fill="none" stroke="#fdfaf3" stroke-width="2.6"/>',
    '  <ellipse cx="114" cy="148" rx="14.5" ry="10" fill="#bce2f2"/>',
    '  <path d="M 102 150 C 108 155 120 155 126 150" fill="none" stroke="#357396" stroke-width="2.6"/>',
    '  <path d="M 105 143 C 110 140 118 140 123 143" fill="none" stroke="#fdfaf3" stroke-width="2.4"/>',
    '</g>'
  ].join('');

  /* =========================================================
     風 — 甲骨文「風」: 冠羽と長い尾羽を持つ神鳥「鳳」の象形（仮借）
     ========================================================= */
  var KAZE_SVG = [
    '<g stroke-linecap="round" stroke-linejoin="round">',
    '  <!-- 下へ流れる長い尾羽 -->',
    '  <path d="M 48 112 C 42 132 48 156 72 174 C 63 159 58 142 62 122 Z" fill="#4fa7a0" stroke="#3a332c" stroke-width="4.6"/>',
    '  <path d="M 50 126 C 50 142 58 158 68 168" fill="none" stroke="#9fd8d2" stroke-width="3"/>',
    '  <!-- 下の翼（後ろ下へ広がる羽） -->',
    '  <path d="M 64 108 C 82 122 100 132 118 142 C 128 147 136 152 140 156 C 126 154 112 148 96 140 C 82 132 70 124 60 120 Z" fill="#f0a24a" stroke="#3a332c" stroke-width="4.6"/>',
    '  <path d="M 84 126 C 92 134 98 142 100 152 C 94 146 88 138 82 132 Z" fill="#e36846" stroke="#3a332c" stroke-width="3.6"/>',
    '  <path d="M 104 138 C 112 146 118 154 120 162 C 114 156 108 148 102 143 Z" fill="#e36846" stroke="#3a332c" stroke-width="3.6"/>',
    '  <path d="M 74 114 C 94 126 114 136 130 146" fill="none" stroke="#f6c85f" stroke-width="3"/>',
    '  <!-- 上の翼（右へ大きく伸びる羽） -->',
    '  <path d="M 72 82 C 96 80 120 84 140 94 C 152 99 162 103 166 101 C 158 109 144 112 130 107 C 114 102 92 96 72 92 Z" fill="#f6c85f" stroke="#3a332c" stroke-width="4.6"/>',
    '  <path d="M 108 88 C 120 86 130 86 138 90 C 128 92 118 92 108 92 Z" fill="#e36846" stroke="#3a332c" stroke-width="3.4"/>',
    '  <path d="M 130 100 C 138 104 144 110 146 118 C 140 112 134 106 128 104 Z" fill="#e36846" stroke="#3a332c" stroke-width="3.4"/>',
    '  <path d="M 148 104 C 154 108 158 114 158 121 C 154 115 150 110 144 107 Z" fill="#e36846" stroke="#3a332c" stroke-width="3.4"/>',
    '  <path d="M 82 88 C 104 86 126 92 146 100" fill="none" stroke="#fdf3dc" stroke-width="3"/>',
    '  <!-- 体（丸い胴） -->',
    '  <path d="M 58 68 C 42 78 38 98 46 112 C 52 122 66 126 78 120 C 88 114 90 98 84 86 C 78 76 68 70 58 68 Z" fill="#e36846" stroke="#3a332c" stroke-width="5"/>',
    '  <path d="M 54 92 C 50 102 52 112 58 118" fill="none" stroke="#f6c85f" stroke-width="4"/>',
    '  <!-- 胸の小羽 -->',
    '  <path d="M 62 116 C 70 120 76 128 76 136 C 70 132 64 126 58 122 Z" fill="#f0a24a" stroke="#3a332c" stroke-width="3.4"/>',
    '  <!-- 首 -->',
    '  <path d="M 56 66 C 54 76 52 84 52 96" fill="none" stroke="#3a332c" stroke-width="17"/>',
    '  <path d="M 56 66 C 54 76 52 84 52 96" fill="none" stroke="#e36846" stroke-width="9.4"/>',
    '  <!-- 立派な冠羽（三本） -->',
    '  <path d="M 50 52 C 45 43 45 34 51 27 C 56 34 58 43 56 54 Z" fill="#f6c85f" stroke="#3a332c" stroke-width="4.2"/>',
    '  <path d="M 58 52 C 58 39 62 30 70 26 C 76 34 72 45 66 54 Z" fill="#e36846" stroke="#3a332c" stroke-width="4.2"/>',
    '  <path d="M 70 50 C 74 42 78 36 84 34 C 84 42 80 50 74 56 Z" fill="#f6c85f" stroke="#3a332c" stroke-width="3.8"/>',
    '  <!-- 頭とくちばし（左向き） -->',
    '  <path d="M 52 50 C 62 48 70 54 72 62 C 74 70 68 76 60 76 C 52 76 46 70 46 62 C 46 56 48 52 52 50 Z" fill="#e36846" stroke="#3a332c" stroke-width="5"/>',
    '  <path d="M 48 58 C 43 58 38 58 34 59 C 39 64 44 66 50 66 Z" fill="#f6c85f" stroke="#3a332c" stroke-width="4.2"/>',
    '  <path d="M 48 63 C 44 65 40 66 36 65" fill="none" stroke="#3a332c" stroke-width="2.4"/>',
    '  <!-- 目と冠の飾り（図鑑トーン） -->',
    '  <circle cx="60" cy="58" r="4.4" fill="#fdf3dc" stroke="#3a332c" stroke-width="2.8"/>',
    '  <circle cx="59" cy="58" r="2" fill="#3a332c"/>',
    '  <path d="M 50 44 C 52 40 56 40 58 44" fill="none" stroke="#3a332c" stroke-width="3"/>',
    '  <circle cx="52" cy="46" r="2.4" fill="#fdf3dc" stroke="#3a332c" stroke-width="2.2"/>',
    '</g>'
  ].join('');

  /* =========================================================
     光 — 甲骨文「光」: 左向きにひざまずく古代の人（儿同系）の頭上で
     3峰のたいまつの炎（火同系）が明るく燃え上がる姿
     ========================================================= */
  var HIKARI_SVG = [
    '<g stroke-linecap="round" stroke-linejoin="round">',
    '  <!-- 上部: 共通パーツ「火」同系の3峰の炎（甲骨文「光」の上部シルエットに一致） -->',
    '  <path d="M 76 76 C 68 62 66 46 70 30 C 78 39 84 48 88 56 C 90 42 94 30 100 22 C 106 30 110 42 112 56 C 116 48 122 39 130 30 C 134 46 132 62 124 76 C 116 82 108 84 100 84 C 92 84 84 82 76 76 Z" fill="#e36846" stroke="#3a332c" stroke-width="4.4"/>',
    '  <path d="M 82 76 C 78 66 78 55 80 44 C 86 52 90 58 92 64 C 94 52 97 42 100 34 C 103 42 106 52 108 64 C 110 58 114 52 120 44 C 122 55 122 66 118 76 C 112 80 106 81 100 81 C 94 81 88 80 82 76 Z" fill="#e8b84b"/>',
    '  <path d="M 90 76 C 88 68 90 60 94 54 C 96 58 98 61 100 48 C 102 61 104 58 106 54 C 110 60 112 68 110 76 C 106 79 94 79 90 76 Z" fill="#fae39e"/>',
    '  <path d="M 96 76 C 95 71 97 66 100 62 C 103 66 105 71 104 76 Z" fill="#fff6e8"/>',
    '  <circle cx="84" cy="28" r="2.4" fill="#e8b84b" stroke="#3a332c" stroke-width="1.8"/>',
    '  <circle cx="117" cy="26" r="2.2" fill="#fae39e" stroke="#3a332c" stroke-width="1.6"/>',
    '  <!-- 頭上のたいまつの火皿（炎を載せる木と青銅の受け皿） -->',
    '  <path d="M 84 78 L 116 78 L 111 86 L 89 86 Z" fill="#9e6d43" stroke="#3a332c" stroke-width="3.6"/>',
    '  <path d="M 88 81 L 112 81" fill="none" stroke="#e8b84b" stroke-width="2.4"/>',
    '  <!-- 下部: 左向きにひざまずく古代の人（共通パーツ「儿」「亻」同系の図鑑トーン） -->',
    '  <!-- 後ろ髪と横顔（左向き・落ち着いた表情） -->',
    '  <path d="M 96 86 C 106 85 114 91 115 100 C 116 108 111 114 105 115 L 103 108 C 107 104 108 98 105 93 C 102 90 98 89 94 91 Z" fill="#3a332c" stroke="#3a332c" stroke-width="3.2"/>',
    '  <path d="M 94 87 C 88 89 85 94 85 99 C 85 101 83 102.5 83 104 C 83 105.5 84.5 106.5 86 107 C 86.5 111 90 114 95 114 L 104 114 L 105 104 L 104 91 Z" fill="#f4dec2" stroke="#3a332c" stroke-width="4"/>',
    '  <path d="M 86 96 C 87 89 94 85 101 86 C 107 87 111 90 112 95 C 106 91 98 91 92 95 C 89 97 87 99 86 101 Z" fill="#3a332c" stroke="#3a332c" stroke-width="2.6"/>',
    '  <circle cx="91" cy="99" r="1.8" fill="#3a332c"/>',
    '  <path d="M 88 108 L 93 108" fill="none" stroke="#3a332c" stroke-width="2"/>',
    '  <!-- 首 -->',
    '  <path d="M 95 113 L 105 113 L 106 121 L 94 121 Z" fill="#f4dec2" stroke="#3a332c" stroke-width="3.4"/>',
    '  <!-- 藍色の古代衣（背中を右にやや前傾してひざまずく胴） -->',
    '  <path d="M 94 118 C 86 122 83 132 84 146 C 85 152 88 156 92 160 L 114 158 C 117 146 116 130 110 120 C 106 116 100 116 94 118 Z" fill="#4d7ea8" stroke="#3a332c" stroke-width="4.2"/>',
    '  <path d="M 94 118 L 102 121 L 96 136 L 89 132 C 90 126 92 121 94 118 Z" fill="#fdfaf3" stroke="#3a332c" stroke-width="2.8"/>',
    '  <path d="M 109 126 C 112 136 112 146 110 154" fill="none" stroke="#2d5478" stroke-width="2.6"/>',
    '  <path d="M 90 135 C 89 144 90 150 92 156" fill="none" stroke="#9fc3e0" stroke-width="2.8"/>',
    '  <!-- 前へ軽く差し出す腕と手 -->',
    '  <path d="M 91 126 C 82 132 76 139 73 146 C 72 150 77 153 81 150 C 86 146 92 139 95 133 Z" fill="#4d7ea8" stroke="#3a332c" stroke-width="3.8"/>',
    '  <circle cx="74" cy="148" r="4.5" fill="#f4dec2" stroke="#3a332c" stroke-width="3.2"/>',
    '  <!-- 金の帯 -->',
    '  <path d="M 86 151 C 95 155 106 155 114 151 L 115 159 C 106 163 95 163 85 159 Z" fill="#e8b84b" stroke="#3a332c" stroke-width="3.6"/>',
    '  <!-- 左へ折り曲げた膝と後ろへ伸びるすね・衣の裾 -->',
    '  <path d="M 86 158 C 76 161 68 164 67 169 C 66 174 75 176 89 176 L 122 175 C 126 174 126 169 121 167 C 114 165 111 162 111 158 Z" fill="#4d7ea8" stroke="#3a332c" stroke-width="4.2"/>',
    '  <path d="M 75 168 C 88 171 102 172 116 171" fill="none" stroke="#9fc3e0" stroke-width="2.6"/>',
    '  <!-- 後ろへ伸ばした素足（足先） -->',
    '  <path d="M 120 168 C 126 167 132 168 134 172 C 135 175 131 177 124 177 C 120 177 118 175 118 172 Z" fill="#f4dec2" stroke="#3a332c" stroke-width="3.4"/>',
    '</g>'
  ].join('');

  /* =========================================================
     春 — 甲骨文「春」: 草木（艸）・伸び出す若芽（屯）・太陽（日）
     ========================================================= */
  var HARU_SVG = [
    '<g stroke-linecap="round" stroke-linejoin="round">',
    '  <!-- 左上の若草（艸） -->',
    '  <path d="M 48 26 C 48 18 60 18 60 26 L 60 132 C 60 142 48 142 48 132 Z" fill="#68a365" stroke="#3a332c" stroke-width="5"/>',
    '  <path d="M 52 56 C 40 48 30 38 26 26 C 34 22 44 30 54 44 Z" fill="#68a365" stroke="#3a332c" stroke-width="4.6"/>',
    '  <path d="M 56 88 C 66 80 74 70 80 60 C 84 68 76 80 56 98 Z" fill="#b5dcb0" stroke="#3a332c" stroke-width="4.4"/>',
    '  <!-- 右上の若草（艸） -->',
    '  <path d="M 136 24 C 136 16 148 16 148 24 L 148 106 C 148 114 136 114 136 106 Z" fill="#68a365" stroke="#3a332c" stroke-width="5"/>',
    '  <path d="M 144 54 C 156 46 166 36 172 24 C 164 20 154 28 142 42 Z" fill="#68a365" stroke="#3a332c" stroke-width="4.6"/>',
    '  <path d="M 140 82 C 130 74 122 64 116 54 C 112 62 120 74 140 92 Z" fill="#b5dcb0" stroke="#3a332c" stroke-width="4.4"/>',
    '  <!-- 中央の屯（土から伸び出す若芽） -->',
    '  <path d="M 96 76 C 84 62 86 42 98 34 C 110 26 120 36 114 48 C 108 58 110 68 104 80 Z" fill="#b5dcb0" stroke="#3a332c" stroke-width="4.8"/>',
    '  <path d="M 92 74 C 92 68 102 68 102 74 L 102 152 C 102 160 92 160 92 152 Z" fill="#68a365" stroke="#3a332c" stroke-width="5"/>',
    '  <path d="M 94 122 C 82 114 72 106 66 96 C 72 92 82 98 96 110 Z" fill="#68a365" stroke="#3a332c" stroke-width="4.4"/>',
    '  <!-- 土のうね -->',
    '  <path d="M 28 156 C 54 146 98 148 118 156 C 122 160 118 172 108 172 C 82 168 54 168 34 172 C 26 172 22 162 28 156 Z" fill="#9e6d43" stroke="#3a332c" stroke-width="4.8"/>',
    '  <!-- 右下の太陽（日） -->',
    '  <path d="M 140 96 L 144 86 L 148 96 Z M 172 126 L 182 130 L 172 134 Z M 140 166 L 144 176 L 148 166 Z M 114 126 L 104 130 L 114 134 Z" fill="#e8b84b" stroke="#3a332c" stroke-width="3.2"/>',
    '  <path d="M 164 104 L 173 98 L 169 109 Z M 122 104 L 113 98 L 117 109 Z M 164 156 L 173 162 L 169 151 Z M 122 156 L 113 162 L 117 151 Z" fill="#f8b195" stroke="#3a332c" stroke-width="3"/>',
    '  <circle cx="144" cy="130" r="28" fill="#e8b84b" stroke="#3a332c" stroke-width="5"/>',
    '  <circle cx="144" cy="130" r="19" fill="#e36846" stroke="#3a332c" stroke-width="3.8"/>',
    '  <circle cx="144" cy="130" r="9.5" fill="#fae39e"/>',
    '  <path d="M 130 122 C 132 115 138 110 146 109" fill="none" stroke="#fdfaf3" stroke-width="3.6"/>',
    '</g>'
  ].join('');

  /* =========================================================
     夏 — 甲骨文・小篆「夏」: 大きな頭（頁）と両手・両足を持つ人の正面姿
     ========================================================= */
  var NATSU_SVG = [
    '<g stroke-linecap="round" stroke-linejoin="round">',
    '  <!-- 髪と冠飾り -->',
    '  <path d="M 78 30 C 78 14 122 14 122 30 C 114 22 86 22 78 30 Z" fill="#3a332c" stroke="#3a332c" stroke-width="4.2"/>',
    '  <path d="M 92 16 C 95 10 105 10 108 16 Z" fill="#e8b84b" stroke="#3a332c" stroke-width="3.4"/>',
    '  <!-- 大きな頭（頁） -->',
    '  <path d="M 78 26 C 78 18 122 18 122 26 L 122 58 C 122 68 112 74 100 74 C 88 74 78 68 78 58 Z" fill="#f4dec2" stroke="#3a332c" stroke-width="5"/>',
    '  <path d="M 88 40 L 96 40 M 104 40 L 112 40" fill="none" stroke="#3a332c" stroke-width="2.8"/>',
    '  <circle cx="92" cy="46" r="2.2" fill="#3a332c"/>',
    '  <circle cx="108" cy="46" r="2.2" fill="#3a332c"/>',
    '  <path d="M 96 58 L 104 58" fill="none" stroke="#3a332c" stroke-width="2.6"/>',
    '  <!-- 両腕・両手（左右へ広げる） -->',
    '  <path d="M 78 78 C 66 76 54 78 44 86 C 38 92 44 100 52 98 C 62 94 72 92 80 92 Z" fill="#4d7ea8" stroke="#3a332c" stroke-width="4.8"/>',
    '  <circle cx="44" cy="92" r="7.5" fill="#f4dec2" stroke="#3a332c" stroke-width="4"/>',
    '  <path d="M 122 78 C 134 76 146 78 156 86 C 162 92 156 100 148 98 C 138 94 128 92 120 92 Z" fill="#4d7ea8" stroke="#3a332c" stroke-width="4.8"/>',
    '  <circle cx="156" cy="92" r="7.5" fill="#f4dec2" stroke="#3a332c" stroke-width="4"/>',
    '  <!-- 胴（古代の貫頭衣と帯） -->',
    '  <path d="M 80 74 L 120 74 L 116 134 L 84 134 Z" fill="#4d7ea8" stroke="#3a332c" stroke-width="5"/>',
    '  <path d="M 88 82 C 87 98 87 114 88 128" fill="none" stroke="#9fc3e0" stroke-width="3.4"/>',
    '  <path d="M 82 114 L 118 114 L 117 126 L 83 126 Z" fill="#e8b84b" stroke="#3a332c" stroke-width="3.8"/>',
    '  <!-- 両脚・素足（甲骨文の縦長シルエット） -->',
    '  <path d="M 86 134 L 98 134 L 90 176 L 78 174 Z" fill="#f4dec2" stroke="#3a332c" stroke-width="4.8"/>',
    '  <path d="M 102 134 L 114 134 L 122 174 L 110 176 Z" fill="#f4dec2" stroke="#3a332c" stroke-width="4.8"/>',
    '  <ellipse cx="80" cy="178" rx="9" ry="5" fill="#f4dec2" stroke="#3a332c" stroke-width="4"/>',
    '  <ellipse cx="120" cy="178" rx="9" ry="5" fill="#f4dec2" stroke="#3a332c" stroke-width="4"/>',
    '</g>'
  ].join('');

  /* =========================================================
     冬 — 甲骨文「冬」: 両端を結んだ糸（終の原字）
     ========================================================= */
  var FUYU_SVG = [
    '<g stroke-linecap="round" stroke-linejoin="round">',
    '  <!-- 上端の結び玉 -->',
    '  <circle cx="102" cy="30" r="11" fill="#e8b84b" stroke="#3a332c" stroke-width="4.8"/>',
    '  <path d="M 96 27 C 100 24 104 24 108 27" fill="none" stroke="#fae39e" stroke-width="2.8"/>',
    '  <!-- 交差しながら左右へ伸びる麻糸・絹糸（2本の撚り糸） -->',
    '  <path d="M 100 40 C 98 62 90 80 80 100 C 72 116 68 134 68 152" fill="none" stroke="#3a332c" stroke-width="15"/>',
    '  <path d="M 100 40 C 98 62 90 80 80 100 C 72 116 68 134 68 152" fill="none" stroke="#d4ab82" stroke-width="8"/>',
    '  <path d="M 104 40 C 106 62 114 82 124 102 C 132 118 136 134 134 152" fill="none" stroke="#3a332c" stroke-width="15"/>',
    '  <path d="M 104 40 C 106 62 114 82 124 102 C 132 118 136 134 134 152" fill="none" stroke="#f4dec2" stroke-width="8"/>',
    '  <!-- 中央の交差留め（糸がよじれる結び） -->',
    '  <path d="M 88 76 C 98 70 108 70 116 76 C 118 84 114 90 104 90 C 94 90 86 84 88 76 Z" fill="#9e6d43" stroke="#3a332c" stroke-width="4.4"/>',
    '  <path d="M 94 79 C 100 76 106 76 112 79" fill="none" stroke="#d4ab82" stroke-width="2.8"/>',
    '  <!-- 糸の撚り筋 -->',
    '  <path d="M 86 98 L 76 108 M 78 120 L 68 130 M 118 98 L 128 108 M 126 120 L 135 130" fill="none" stroke="#9e6d43" stroke-width="2.8"/>',
    '  <!-- 下左の結び玉（終わりの結び目） -->',
    '  <ellipse cx="68" cy="158" rx="18" ry="16" fill="#e8b84b" stroke="#3a332c" stroke-width="5"/>',
    '  <path d="M 58 154 C 64 148 74 148 78 154 M 58 162 C 64 168 74 168 78 162" fill="none" stroke="#9e6d43" stroke-width="3.2"/>',
    '  <path d="M 60 150 C 64 146 70 146 74 148" fill="none" stroke="#fae39e" stroke-width="2.6"/>',
    '  <!-- 下右の結び玉（終わりの結び目） -->',
    '  <ellipse cx="134" cy="158" rx="18" ry="16" fill="#e8b84b" stroke="#3a332c" stroke-width="5"/>',
    '  <path d="M 124 154 C 130 148 140 148 144 154 M 124 162 C 130 168 140 168 144 162" fill="none" stroke="#9e6d43" stroke-width="3.2"/>',
    '  <path d="M 126 150 C 130 146 136 146 140 148" fill="none" stroke="#fae39e" stroke-width="2.6"/>',
    '</g>'
  ].join('');

  /* =========================================================
     朝 — 甲骨文「朝」: 草むらの間から昇る丸いオレンジの太陽（日）と、
     右側の細い三日月（月）。甲骨文「朝」のシルエットに整合
     ========================================================= */
  var ASA_SVG = [
    '<g stroke-linecap="round" stroke-linejoin="round">',
    '  <!-- 上の草むら（屮：3枚の若葉が開く） -->',
    '  <path d="M 79 62 C 70 53 62 42 60 28 C 70 32 77 40 82 49 C 81 36 82 26 86 20 C 90 28 91 38 90 49 C 95 40 102 32 112 28 C 110 42 102 53 93 62 Z" fill="#68a365" stroke="#3a332c" stroke-width="4.2"/>',
    '  <path d="M 67 38 C 72 44 76 50 80 55 M 86 28 L 86 53 M 105 38 C 100 44 96 50 92 55" fill="none" stroke="#b5dcb0" stroke-width="2.6"/>',
    '  <!-- 朝日（日）：共通部首「日」同系の丸いオレンジ〜朱色の太陽と短い光線 -->',
    '  <path d="M 83 74 L 86 67 L 89 74 Z M 83 126 L 86 133 L 89 126 Z M 60 97 L 53 100 L 60 103 Z M 112 97 L 119 100 L 112 103 Z" fill="#e8b84b" stroke="#3a332c" stroke-width="2.6"/>',
    '  <path d="M 66 82 L 60 76 L 69 79 Z M 106 82 L 112 76 L 103 79 Z M 66 118 L 60 124 L 69 121 Z M 106 118 L 112 124 L 103 121 Z" fill="#f8b195" stroke="#3a332c" stroke-width="2.4"/>',
    '  <circle cx="86" cy="100" r="22" fill="#e8b84b" stroke="#3a332c" stroke-width="4.6"/>',
    '  <circle cx="86" cy="100" r="16.8" fill="#e36846" stroke="#3a332c" stroke-width="3.2"/>',
    '  <circle cx="86" cy="100" r="11" fill="#f8b195"/>',
    '  <circle cx="86" cy="100" r="5.8" fill="#fae39e"/>',
    '  <path d="M 76 94 C 78 88 83 84 88 83" fill="none" stroke="#fdfaf3" stroke-width="3"/>',
    '  <!-- 下の草むら（屮：地面の土から伸びる若葉） -->',
    '  <path d="M 79 172 C 70 164 62 154 60 142 C 70 146 77 152 82 160 C 81 148 82 140 86 136 C 90 142 91 150 90 160 C 95 152 102 146 112 142 C 110 154 102 164 93 172 Z" fill="#68a365" stroke="#3a332c" stroke-width="4.2"/>',
    '  <path d="M 68 151 C 73 156 77 160 80 165 M 86 142 L 86 166 M 104 151 C 99 156 95 160 92 165" fill="none" stroke="#b5dcb0" stroke-width="2.6"/>',
    '  <ellipse cx="86" cy="175" rx="22" ry="5.5" fill="#9e6d43" stroke="#3a332c" stroke-width="3.8"/>',
    '  <path d="M 72 175 C 80 173 92 173 100 175" fill="none" stroke="#d4ab82" stroke-width="2.2"/>',
    '  <!-- 右側の細い三日月（月／舟：明け方の空に残る細い三日月） -->',
    '  <path d="M 122 36 C 142 54 150 78 148 102 C 146 130 136 152 118 168 C 128 146 134 124 133 102 C 132 78 128 56 122 36 Z" fill="#e8b84b" stroke="#3a332c" stroke-width="4.6"/>',
    '  <path d="M 134 56 C 142 74 144 94 142 116 C 140 130 135 142 128 152" fill="none" stroke="#fae39e" stroke-width="3.6"/>',
    '  <path d="M 130 74 C 132 92 132 112 130 128" fill="none" stroke="#b58524" stroke-width="2.4"/>',
    '</g>'
  ].join('');

  /* =========================================================
     夜 — 金文・小篆「夜」: 音符「亦（両わきの人）」＋意符「夕（夕月）」
     ========================================================= */
  var YORU_SVG = [
    '<g stroke-linecap="round" stroke-linejoin="round">',
    '  <!-- 亦（両腕を広げた人・両わきに印） -->',
    '  <circle cx="88" cy="34" r="14" fill="#f4dec2" stroke="#3a332c" stroke-width="5"/>',
    '  <path d="M 76 28 C 78 18 98 18 100 28 C 94 23 82 23 76 28 Z" fill="#3a332c" stroke="#3a332c" stroke-width="3"/>',
    '  <circle cx="84" cy="35" r="1.8" fill="#3a332c"/>',
    '  <circle cx="92" cy="35" r="1.8" fill="#3a332c"/>',
    '  <path d="M 74 54 C 74 46 102 46 102 54 C 104 78 102 100 96 112 L 80 112 C 74 100 72 78 74 54 Z" fill="#4d7ea8" stroke="#3a332c" stroke-width="5"/>',
    '  <path d="M 76 56 C 60 50 44 52 32 60 C 26 66 32 76 42 74 C 56 70 68 70 80 72 Z" fill="#4d7ea8" stroke="#3a332c" stroke-width="5"/>',
    '  <path d="M 100 56 C 110 52 120 52 128 58 C 132 64 126 72 118 70 C 110 68 104 68 98 70 Z" fill="#4d7ea8" stroke="#3a332c" stroke-width="4.8"/>',
    '  <path d="M 80 110 C 68 130 54 148 40 162 C 32 170 42 182 52 174 C 70 160 86 140 96 120 Z" fill="#f4dec2" stroke="#3a332c" stroke-width="5"/>',
    '  <path d="M 96 110 C 106 130 120 148 136 162 C 144 170 134 182 124 174 C 106 160 90 140 80 120 Z" fill="#f4dec2" stroke="#3a332c" stroke-width="5"/>',
    '  <!-- 両わきを示す印（亦） -->',
    '  <circle cx="62" cy="84" r="5" fill="#e8b84b" stroke="#3a332c" stroke-width="3"/>',
    '  <circle cx="114" cy="84" r="5" fill="#e8b84b" stroke="#3a332c" stroke-width="3"/>',
    '  <!-- 夕（右の夕月・三日月） -->',
    '  <path d="M 168 42 C 142 58 132 92 142 122 C 148 140 162 152 180 154 C 162 136 156 110 158 88 C 160 70 166 54 168 42 Z" fill="#fae39e" stroke="#3a332c" stroke-width="5"/>',
    '  <path d="M 148 88 C 146 102 148 116 154 128" fill="none" stroke="#e8b84b" stroke-width="3.6"/>',
    '</g>'
  ].join('');

  /* =========================================================
     明 — 甲骨文「明」: 左の三日月（月）と、右の格子窓（囧）
     ========================================================= */
  var MEI_SVG = [
    '<g stroke-linecap="round" stroke-linejoin="round">',
    '  <!-- 左の月（三日月） -->',
    '  <path d="M 82 26 C 48 40 28 72 28 104 C 28 140 48 168 82 180 C 60 158 48 132 48 104 C 48 76 60 50 82 26 Z" fill="#fae39e" stroke="#3a332c" stroke-width="5"/>',
    '  <path d="M 48 64 C 40 84 40 124 48 144" fill="none" stroke="#e8b84b" stroke-width="3.8"/>',
    '  <!-- 右の格子窓（囧） -->',
    '  <rect x="98" y="42" width="76" height="120" rx="14" fill="#9e6d43" stroke="#3a332c" stroke-width="5"/>',
    '  <rect x="110" y="54" width="52" height="96" rx="8" fill="#fae39e" stroke="#3a332c" stroke-width="4.2"/>',
    '  <!-- 窓の桟（十字格子と差し込む月光） -->',
    '  <path d="M 116 64 L 156 104 M 116 96 L 156 136" fill="none" stroke="#fdfaf3" stroke-width="4" opacity="0.75"/>',
    '  <path d="M 136 54 L 136 150 M 110 102 L 162 102" fill="none" stroke="#3a332c" stroke-width="5"/>',
    '  <path d="M 106 48 L 166 48" fill="none" stroke="#d4ab82" stroke-width="3.2"/>',
    '</g>'
  ].join('');

  /* =========================================================
     東 — 甲骨文「東」: 両端をひもで縛った大きな袋（橐の原字）
     ========================================================= */
  var HIGASHI_SVG = [
    '<g stroke-linecap="round" stroke-linejoin="round">',
    '  <!-- 上の結び目と余り布 -->',
    '  <path d="M 100 28 C 90 18 82 12 72 10 C 84 12 94 18 100 26 C 106 18 116 12 128 10 C 118 12 110 18 100 28 Z" fill="#d4ab82" stroke="#3a332c" stroke-width="4.6"/>',
    '  <rect x="86" y="22" width="28" height="10" rx="5" fill="#9e6d43" stroke="#3a332c" stroke-width="4.2"/>',
    '  <!-- 大きな麻袋の本体 -->',
    '  <path d="M 100 30 C 132 38 150 68 148 100 C 146 134 128 162 100 170 C 72 162 54 134 52 100 C 50 68 68 38 100 30 Z" fill="#f4dec2" stroke="#3a332c" stroke-width="5"/>',
    '  <path d="M 66 56 C 58 76 58 124 66 144" fill="none" stroke="#fdfaf3" stroke-width="3.8"/>',
    '  <path d="M 134 56 C 142 76 142 124 134 144" fill="none" stroke="#d4ab82" stroke-width="3.8"/>',
    '  <!-- 袋の中央を締める縦横の縄ひも -->',
    '  <path d="M 100 32 L 100 168" fill="none" stroke="#9e6d43" stroke-width="7"/>',
    '  <path d="M 100 32 L 100 168" fill="none" stroke="#3a332c" stroke-width="3"/>',
    '  <path d="M 52 96 C 78 90 122 90 148 96 M 52 106 C 78 112 122 112 148 106" fill="none" stroke="#3a332c" stroke-width="4.2"/>',
    '  <path d="M 54 101 C 80 98 120 98 146 101" fill="none" stroke="#9e6d43" stroke-width="5"/>',
    '  <circle cx="100" cy="101" r="8" fill="#9e6d43" stroke="#3a332c" stroke-width="4"/>',
    '  <!-- 下の結び目と余り布 -->',
    '  <rect x="86" y="168" width="28" height="10" rx="5" fill="#9e6d43" stroke="#3a332c" stroke-width="4.2"/>',
    '  <path d="M 100 172 C 90 182 82 188 72 190 C 84 188 94 182 100 174 C 106 182 116 188 128 190 C 118 188 110 182 100 172 Z" fill="#d4ab82" stroke="#3a332c" stroke-width="4.6"/>',
    '</g>'
  ].join('');

  /* =========================================================
     西 — 甲骨文「西」: 木の上に編まれた鳥の巣（棲の原字）
     ========================================================= */
  var NISHI_SVG = [
    '<g stroke-linecap="round" stroke-linejoin="round">',
    '  <!-- 巣をとめる小枝 -->',
    '  <path d="M 100 36 C 102 24 108 14 118 8 C 110 18 106 28 106 38 Z" fill="#9e6d43" stroke="#3a332c" stroke-width="4.4"/>',
    '  <!-- 編まれた鳥の巣 -->',
    '  <path d="M 100 36 C 136 40 166 74 168 112 C 170 148 140 178 100 180 C 60 178 30 148 32 112 C 34 74 64 40 100 36 Z" fill="#d4ab82" stroke="#3a332c" stroke-width="5"/>',
    '  <!-- 編み目 -->',
    '  <path d="M 40 84 C 68 74 132 74 160 84 M 34 112 C 66 102 134 102 166 112 M 40 140 C 68 132 132 132 160 140" fill="none" stroke="#9e6d43" stroke-width="3.8"/>',
    '  <path d="M 74 46 C 62 78 58 120 66 162 M 100 40 C 94 78 94 130 100 172 M 126 46 C 138 78 142 120 134 162" fill="none" stroke="#6b4527" stroke-width="3.6"/>',
    '  <!-- 巣のふち -->',
    '  <path d="M 54 44 C 68 28 132 28 146 44 C 154 52 144 62 132 60 C 118 52 82 52 68 60 C 56 62 46 52 54 44 Z" fill="#9e6d43" stroke="#3a332c" stroke-width="4.8"/>',
    '  <path d="M 74 48 C 88 40 112 40 126 48" fill="none" stroke="#d4ab82" stroke-width="3.2"/>',
    '  <!-- 巣のまわりにさしこむ小枝 -->',
    '  <path d="M 84 40 C 78 30 72 22 64 16 M 116 40 C 122 30 128 22 136 16" fill="none" stroke="#3a332c" stroke-width="4.6"/>',
    '  <!-- 巣の内側 -->',
    '  <ellipse cx="100" cy="84" rx="32" ry="16" fill="#6b4527" stroke="#3a332c" stroke-width="4.4"/>',
    '  <path d="M 84 84 C 92 80 108 80 116 84" fill="none" stroke="#9e6d43" stroke-width="3.2"/>',
    '</g>'
  ].join('');

  /* =========================================================
     南 — 甲骨文「南」: 吊るした打楽器（鐘・鎛）または屋根のある幕舎
     ========================================================= */
  var MINAMI_SVG = [
    '<g stroke-linecap="round" stroke-linejoin="round">',
    '  <!-- 吊り金具・屋根の骨組み -->',
    '  <path d="M 56 68 C 72 46 86 26 100 10 C 90 30 82 50 78 72 Z" fill="#9e6d43" stroke="#3a332c" stroke-width="4.8"/>',
    '  <path d="M 144 68 C 128 46 114 26 100 10 C 110 30 118 50 122 72 Z" fill="#9e6d43" stroke="#3a332c" stroke-width="4.8"/>',
    '  <!-- 横木 -->',
    '  <path d="M 52 66 C 80 60 120 60 148 66 C 154 70 152 80 144 80 C 118 76 82 76 56 80 C 48 80 46 70 52 66 Z" fill="#d4ab82" stroke="#3a332c" stroke-width="5"/>',
    '  <!-- 本体（吊るした青銅の鐘・幕舎の胴） -->',
    '  <path d="M 66 80 C 80 76 120 76 134 80 C 130 98 118 108 100 108 C 82 108 70 98 66 80 Z" fill="#e8b84b" stroke="#3a332c" stroke-width="5"/>',
    '  <path d="M 68 80 L 92 80 L 88 174 C 86 184 72 184 70 176 Z" fill="#f4dec2" stroke="#3a332c" stroke-width="5"/>',
    '  <path d="M 108 80 L 132 80 L 130 176 C 128 184 114 184 112 174 Z" fill="#f4dec2" stroke="#3a332c" stroke-width="5"/>',
    '  <!-- 下の横木 -->',
    '  <path d="M 62 160 C 84 156 116 156 138 160 C 144 162 142 174 134 174 C 114 170 86 170 66 174 C 58 174 56 164 62 160 Z" fill="#d4ab82" stroke="#3a332c" stroke-width="4.8"/>',
    '  <path d="M 82 96 L 80 150 M 118 96 L 120 150" fill="none" stroke="#9e6d43" stroke-width="3.2"/>',
    '</g>'
  ].join('');

  /* =========================================================
     北 — 甲骨文「北」: 背中合わせに立つ二人（背の原字）
     ========================================================= */
  var KITA_SVG = [
    '<g stroke-linecap="round" stroke-linejoin="round">',
    '  <!-- 左の人（左向き） -->',
    '  <circle cx="64" cy="34" r="14" fill="#f4dec2" stroke="#3a332c" stroke-width="5"/>',
    '  <path d="M 54 24 C 60 16 74 18 78 28 C 72 24 62 24 54 24 Z" fill="#3a332c" stroke="#3a332c" stroke-width="3"/>',
    '  <path d="M 50 54 C 50 46 78 46 78 56 C 80 82 74 106 66 124 C 58 142 58 162 60 178 C 60 188 44 188 44 178 C 42 160 42 140 50 122 C 40 132 30 146 24 160 C 20 168 10 164 14 154 C 22 134 36 114 48 100 C 44 84 46 66 50 54 Z" fill="#4d7ea8" stroke="#3a332c" stroke-width="5"/>',
    '  <path d="M 56 70 C 52 84 52 98 56 110" fill="none" stroke="#9fc3e0" stroke-width="3.4"/>',
    '  <circle cx="58" cy="34" r="2.2" fill="#3a332c"/>',
    '  <!-- 右の人（右向き） -->',
    '  <circle cx="136" cy="34" r="14" fill="#f4dec2" stroke="#3a332c" stroke-width="5"/>',
    '  <path d="M 146 24 C 140 16 126 18 122 28 C 128 24 138 24 146 24 Z" fill="#3a332c" stroke="#3a332c" stroke-width="3"/>',
    '  <path d="M 150 54 C 150 46 122 46 122 56 C 120 82 126 106 134 124 C 142 142 142 162 140 178 C 140 188 156 188 156 178 C 158 160 158 140 150 122 C 160 132 170 146 176 160 C 180 168 190 164 186 154 C 178 134 164 114 152 100 C 156 84 154 66 150 54 Z" fill="#68a365" stroke="#3a332c" stroke-width="5"/>',
    '  <path d="M 144 70 C 148 84 148 98 144 110" fill="none" stroke="#b5dcb0" stroke-width="3.4"/>',
    '  <circle cx="142" cy="34" r="2.2" fill="#3a332c"/>',
    '</g>'
  ].join('');

  /* =========================================================
     方 — 甲骨文「方」: 柄・横木・足かけ・刃を備えた農具のすき（耜）
     甲骨文の縦長シルエット s1:(73,41 50x139) に厳密整合
     ========================================================= */
  var HOU_SVG = [
    '<g stroke-linecap="round" stroke-linejoin="round">',
    '  <!-- すき（耜）の長い木の柄（上から下へ） -->',
    '  <path d="M 94 42 C 94 36 106 36 106 42 L 108 136 L 96 136 L 94 42 Z" fill="#9e6d43" stroke="#3a332c" stroke-width="4.6"/>',
    '  <path d="M 99 48 L 101 128" fill="none" stroke="#d4ab82" stroke-width="2.8"/>',
    '  <!-- 上部の横木（手で握るT字の柄頭と両端の鉤） -->',
    '  <path d="M 74 58 C 78 52 90 50 100 50 C 110 50 122 52 126 58 L 126 86 C 126 92 117 92 117 86 L 117 65 L 83 65 L 83 86 C 83 92 74 92 74 86 Z" fill="#d4ab82" stroke="#3a332c" stroke-width="4.6"/>',
    '  <path d="M 82 57 C 94 55 106 55 118 57" fill="none" stroke="#f4dec2" stroke-width="2.6"/>',
    '  <!-- 中央の縄縛り（柄と横木・足かけの固定） -->',
    '  <rect x="92" y="54" width="16" height="14" rx="4" fill="#e8b84b" stroke="#3a332c" stroke-width="3.6"/>',
    '  <!-- 土を踏み込む足かけ（横枝） -->',
    '  <path d="M 78 122 L 118 122 C 122 122 122 132 118 132 L 78 132 C 74 132 74 122 78 122 Z" fill="#9e6d43" stroke="#3a332c" stroke-width="4.4"/>',
    '  <path d="M 82 126 L 114 126" fill="none" stroke="#d4ab82" stroke-width="2.4"/>',
    '  <!-- 下端のすきの刃先（土を掘り起こす鋭い先） -->',
    '  <path d="M 88 132 L 112 132 L 106 164 L 98 180 L 88 164 Z" fill="#8e9aa3" stroke="#3a332c" stroke-width="4.6"/>',
    '  <path d="M 94 138 L 93 162 L 98 172" fill="none" stroke="#cbd4db" stroke-width="3"/>',
    '  <path d="M 104 138 L 102 160" fill="none" stroke="#5d6870" stroke-width="2.6"/>',
    '</g>'
  ].join('');

  window.APP17_V2_ITEMS.push(
    /* 雲（形声: 雨＋云・共通部首合成） */
    {
      char: '雲',
      mode: 'phono',
      components: [
        { glyph: '雨', label: 'あめかんむり（雨）' },
        { glyph: '云', label: 'ウン（音）' }
      ],
      illustrationParts: [
        { part: '雨', box: { x: 38, y: 18, w: 124, h: 74 }, preserveAspectRatio: 'none' },
        { part: '云', box: { x: 42, y: 88, w: 116, h: 88 }, preserveAspectRatio: 'none' }
      ]
    },
    /* 雪（会意: 雨＋彗・共通部首合成） */
    {
      char: '雪',
      mode: 'ideograph',
      components: [
        { glyph: '雨', label: 'あめ（雨）' },
        { glyph: '彗', label: 'ほうき（彗）' }
      ],
      illustrationParts: [
        { part: '雨', box: { x: 38, y: 22, w: 120, h: 72 }, preserveAspectRatio: 'none' },
        { part: '彗', box: { x: 42, y: 88, w: 112, h: 90 }, preserveAspectRatio: 'none' }
      ]
    },
    /* 電（形声: 雨＋申・共通部首合成） */
    {
      char: '電',
      mode: 'phono',
      components: [
        { glyph: '雨', label: 'あめかんむり（雨）' },
        { glyph: '申', label: 'シン→デン（音）' }
      ],
      illustrationParts: [
        { part: '雨', box: { x: 32, y: 16, w: 136, h: 76 }, preserveAspectRatio: 'none' },
        { part: '申', box: { x: 38, y: 84, w: 124, h: 96 }, preserveAspectRatio: 'none' }
      ]
    },
    /* 岩（会意: 山＋石・共通部首合成） */
    {
      char: '岩',
      mode: 'ideograph',
      components: [
        { glyph: '山', label: 'やま（山）' },
        { glyph: '石', label: 'いし（石）' }
      ],
      illustrationParts: [
        { part: '山', box: { x: 26, y: 12, w: 148, h: 82 }, preserveAspectRatio: 'none' },
        { part: '石', box: { x: 32, y: 84, w: 136, h: 104 }, preserveAspectRatio: 'none' }
      ]
    },
    /* 原（会意: 厂＋泉） */
    {
      char: '原',
      mode: 'ideograph',
      components: [
        { glyph: '厂', label: 'がけ（厂）' },
        { glyph: '泉', label: 'いずみ（泉）' }
      ],
      illustrationSvg: HARA_SVG
    },
    /* 谷（象形） */
    {
      char: '谷',
      mode: 'pictograph',
      illustrationSvg: TANI_SVG
    },
    /* 池（形声: 氵＋也・共通部首合成） */
    {
      char: '池',
      mode: 'phono',
      components: [
        { glyph: '氵', label: 'さんずい（氵）' },
        { glyph: '也', label: 'ヤ→チ（音）' }
      ],
      illustrationParts: [
        { part: '氵', box: { x: 24, y: 20, w: 68, h: 160 }, preserveAspectRatio: 'none' },
        { part: '也', box: { x: 84, y: 20, w: 94, h: 160 }, preserveAspectRatio: 'none' }
      ]
    },
    /* 地（形声: 土＋也・共通部首合成） */
    {
      char: '地',
      mode: 'phono',
      components: [
        { glyph: '土', label: 'つちへん（土）' },
        { glyph: '也', label: 'ヤ→チ（音）' }
      ],
      illustrationParts: [
        { part: '土', box: { x: 2, y: 22, w: 132, h: 156 }, preserveAspectRatio: 'none' },
        { part: '也', box: { x: 74, y: 18, w: 102, h: 164 }, preserveAspectRatio: 'none' }
      ]
    },
    /* 星（形声: 晶＋生・共通部首合成。上＝星粒「晶」＋下＝音符「生」） */
    {
      char: '星',
      mode: 'phono',
      components: [
        { glyph: '晶', label: 'ほしつぶ（晶→日）' },
        { glyph: '生', label: 'セイ（音）' }
      ],
      illustrationParts: [
        { part: '晶', box: { x: 56, y: 16, w: 92, h: 86 } },
        { part: '生', box: { x: 38, y: 88, w: 132, h: 90 }, preserveAspectRatio: 'none' }
      ]
    },
    /* 風（象形・仮借: 甲骨文は神鳥「鳳」、小篆で「凡＋虫」へ変化） */
    {
      char: '風',
      mode: 'pictograph',
      illustrationSvg: KAZE_SVG
    },
    /* 光（会意） */
    {
      char: '光',
      mode: 'ideograph',
      illustrationSvg: HIKARI_SVG
    },
    /* 春（会意: 艸＋屯＋日） */
    {
      char: '春',
      mode: 'ideograph',
      illustrationSvg: HARU_SVG
    },
    /* 夏（象形: 大きな頭・両手・両足を持つ人の正面姿） */
    {
      char: '夏',
      mode: 'pictograph',
      illustrationSvg: '<g data-origin-fit="1" transform="translate(18 14) scale(0.82 0.86)">' + NATSU_SVG + '</g>'
    },
    /* 秋（会意: 甲骨文は虫＋火・共通部首合成。小篆で禾＋火へ整理） */
    {
      char: '秋',
      mode: 'ideograph',
      components: [
        { glyph: '虫', label: 'イナゴ・コオロギ（虫）' },
        { glyph: '火', label: 'ひ（火）' }
      ],
      illustrationParts: [
        { part: '秋虫', box: { x: 52, y: 16, w: 96, h: 96 } },
        { part: '火', box: { x: 54, y: 110, w: 92, h: 72 } }
      ]
    },
    /* 冬（象形: 甲骨文は両端を結んだ糸「終の原字」、小篆で「冫」追加） */
    {
      char: '冬',
      mode: 'pictograph',
      illustrationSvg: FUYU_SVG
    },
    /* 朝（会意） */
    {
      char: '朝',
      mode: 'ideograph',
      illustrationSvg: ASA_SVG
    },
    /* 昼（会意: 旧字「晝」＝聿＋日・共通部首合成） */
    {
      char: '昼',
      mode: 'ideograph',
      originalForm: '晝',
      components: [
        { glyph: '聿', label: 'ふで（聿）' },
        { glyph: '日', label: 'たいよう（日）' }
      ],
      illustrationParts: [
        { part: '聿', box: { x: 44, y: 8, w: 112, h: 96 } },
        { part: '日', box: { x: 54, y: 102, w: 92, h: 88 } }
      ]
    },
    /* 夜（形声: 夕＋亦） */
    {
      char: '夜',
      mode: 'phono',
      components: [
        { glyph: '夕', label: 'ゆうがた・つき（夕）' },
        { glyph: '亦', label: 'エキ→ヤ（音）' }
      ],
      illustrationSvg: YORU_SVG
    },
    /* 時（形声: 甲骨文は止＋日・共通部首合成。小篆で音符が「寺」へ変化） */
    {
      char: '時',
      mode: 'phono',
      components: [
        { glyph: '止', label: 'シ→ジ（之・音）' },
        { glyph: '日', label: 'たいよう（日）' }
      ],
      illustrationParts: [
        { part: '止', box: { x: 48, y: 18, w: 104, h: 90 } },
        { part: '日', box: { x: 56, y: 106, w: 88, h: 74 } }
      ]
    },
    /* 曜（形声: 日＋翟・共通部首合成） */
    {
      char: '曜',
      mode: 'phono',
      components: [
        { glyph: '日', label: 'たいよう（日）' },
        { glyph: '翟', label: 'テキ→ヨウ（音）' }
      ],
      illustrationParts: [
        { part: '日', box: { x: 8, y: 44, w: 72, h: 112 }, preserveAspectRatio: 'none' },
        { part: '翟', box: { x: 76, y: 6, w: 120, h: 188 }, preserveAspectRatio: 'none' }
      ]
    },
    /* 明（会意: 甲骨文は月＋囧（窓）、小篆で日＋月へ変化） */
    {
      char: '明',
      mode: 'ideograph',
      illustrationSvg: MEI_SVG
    },
    /* 東（象形: 両端をしばった袋） */
    {
      char: '東',
      mode: 'pictograph',
      illustrationSvg: '<g data-origin-fit="1" transform="translate(18.87 16.7587) scale(0.78 0.8602)">' + HIGASHI_SVG + '</g>'
    },
    /* 西（象形: 木の上の鳥の巣） */
    {
      char: '西',
      mode: 'pictograph',
      illustrationSvg: NISHI_SVG
    },
    /* 南（象形: 吊るした打楽器・幕舎） */
    {
      char: '南',
      mode: 'pictograph',
      illustrationSvg: '<g data-origin-fit="1" transform="translate(21.985 15.5965) scale(0.78 0.8803)">' + MINAMI_SVG + '</g>'
    },
    /* 北（会意: 背中合わせの二人） */
    {
      char: '北',
      mode: 'ideograph',
      illustrationSvg: KITA_SVG
    },
    /* 方（象形: 農具のすき・耜） */
    {
      char: '方',
      mode: 'pictograph',
      illustrationSvg: HOU_SVG
    },
    /* 海（形声: 氵＋毎・部品合成） */
    {
      char: '海',
      mode: 'phono',
      components: [
        { glyph: '氵', label: 'さんずい（氵）' },
        { glyph: '毎', label: 'マイ→カイ（音）' }
      ],
      illustrationParts: [
        { part: '氵', box: { x: 0, y: 22, w: 86, h: 176 }, preserveAspectRatio: 'none' },
        { part: '毎', box: { x: 74, y: 6, w: 122, h: 186 }, preserveAspectRatio: 'none' }
      ]
    },
    /* 晴（形声: 日＋青・部品合成） */
    {
      char: '晴',
      mode: 'phono',
      components: [
        { glyph: '日', label: 'たいよう（日）' },
        { glyph: '青', label: 'セイ（音）' }
      ],
      illustrationParts: [
        { part: '日', box: { x: 10, y: 34, w: 76, h: 132 } },
        { part: '青', box: { x: 88, y: 12, w: 102, h: 176 }, preserveAspectRatio: 'none' }
      ]
    }
  );

})();
