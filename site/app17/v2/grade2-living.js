/* app17 v2 小2 いきもの・食べもの・家族（grade2-living: 25字）
 * 象形: 羽・角・牛・鳥・肉・毛・麦・米・弟・父・母・毎・自・馬
 * 会意: 鳴・科・番・食・里・兄・友
 * 形声: 茶・野・妹・何（鳴・科・茶・番・里・野・兄・妹は共通パーツ合成）
 * 各字の最古古文字（甲骨文・金文・小篆）の姿勢・向き・シルエットに一致させた図鑑トーンSVG。
 * 統一パレット（和紙 / 水 / 葉 / 木・土 / 太陽 / 金 / 肌 / 岩 / 藍 / 桃）＋墨線 #3a332c。
 */
window.APP17_V2_ITEMS = window.APP17_V2_ITEMS || [];

(function () {
  'use strict';

  /* =========================================================
     羽 — 左右に並んだ2枚の軽やかな鳥の羽根（甲骨文「羽」の羽軸と羽枝の並びに一致）
     ========================================================= */
  var HANE_SVG = [
    '<g stroke-linecap="round" stroke-linejoin="round">',
    '  <!-- 右の羽根（やや奥・和紙白と淡い金茶の風切羽） -->',
    '  <!-- 羽柄（クイル） -->',
    '  <path d="M 122 148 C 124 160 128 170 132 178" fill="none" stroke="#3a332c" stroke-width="6.4"/>',
    '  <path d="M 122 148 C 124 160 128 170 132 178" fill="none" stroke="#fff6e8" stroke-width="2.8"/>',
    '  <!-- 右の羽弁（外縁に羽枝の小さな切れ込みを入れて鳥の羽根らしさを強調） -->',
    '  <path d="M 120 148 C 108 134 102 114 102 90 C 103 78 106 66 110 56 L 105 52 C 111 40 120 28 132 24 C 139 22 144 26 145 34 C 146 46 144 62 140 76 L 145 81 C 142 98 137 116 130 134 C 127 141 124 146 120 148 Z" fill="#fff6e8" stroke="#3a332c" stroke-width="4.4"/>',
    '  <!-- 右の羽弁の淡い陰影 -->',
    '  <path d="M 132 28 C 139 30 142 44 139 66 C 136 90 130 116 122 140 C 128 122 132 96 132 68 C 132 48 132 36 132 28 Z" fill="#fae39e" opacity="0.65"/>',
    '  <!-- 右の羽軸（すらりと孤を描く白い軸） -->',
    '  <path d="M 132 32 C 128 60 124 96 122 148" fill="none" stroke="#3a332c" stroke-width="5.2"/>',
    '  <path d="M 132 32 C 128 60 124 96 122 148" fill="none" stroke="#fff6e8" stroke-width="2.6"/>',
    '  <!-- 右の羽枝の細やかな筋（甲骨文の斜め平行線に呼応） -->',
    '  <path d="M 129 44 C 122 44 114 48 108 54" fill="none" stroke="#b58524" stroke-width="2.4"/>',
    '  <path d="M 127 64 C 119 64 111 68 105 74" fill="none" stroke="#b58524" stroke-width="2.4"/>',
    '  <path d="M 125 84 C 117 85 110 89 104 95" fill="none" stroke="#b58524" stroke-width="2.4"/>',
    '  <path d="M 124 104 C 117 105 111 110 106 116" fill="none" stroke="#b58524" stroke-width="2.4"/>',
    '  <path d="M 123 122 C 118 124 114 128 111 134" fill="none" stroke="#b58524" stroke-width="2.4"/>',
    '  <path d="M 130 56 C 134 54 138 54 142 56 M 128 80 C 133 78 137 78 141 80 M 126 104 C 130 102 134 102 137 105" fill="none" stroke="#d4ab82" stroke-width="2.2"/>',
    '  <!-- 左の羽根（手前・淡い空色と和紙白の軽やかな風切羽） -->',
    '  <!-- 羽柄（クイル）と付け根の綿羽 -->',
    '  <path d="M 88 152 C 88 163 90 172 93 179" fill="none" stroke="#3a332c" stroke-width="6.2"/>',
    '  <path d="M 88 152 C 88 163 90 172 93 179" fill="none" stroke="#fff6e8" stroke-width="2.6"/>',
    '  <path d="M 87 154 C 80 155 75 159 73 165 M 90 156 C 95 157 99 161 100 166" fill="none" stroke="#9fc3e0" stroke-width="2.4"/>',
    '  <!-- 左の羽弁（羽枝の切れ込みつき） -->',
    '  <path d="M 88 152 C 74 136 66 112 67 86 C 68 74 71 62 76 50 L 71 46 C 78 34 88 26 99 24 C 106 23 111 28 112 37 C 113 50 111 68 107 84 L 112 89 C 109 106 103 124 96 140 C 94 146 91 150 88 152 Z" fill="#e8f5fb" stroke="#3a332c" stroke-width="4.6"/>',
    '  <!-- 左の羽弁のグラデーション陰影（淡空色） -->',
    '  <path d="M 98 28 C 86 34 76 52 72 78 C 69 104 75 128 87 146 C 85 120 87 92 92 64 C 95 48 97 36 98 28 Z" fill="#bce2f2" opacity="0.72"/>',
    '  <!-- 左の羽軸 -->',
    '  <path d="M 100 32 C 95 62 91 100 88 152" fill="none" stroke="#3a332c" stroke-width="5.2"/>',
    '  <path d="M 100 32 C 95 62 91 100 88 152" fill="none" stroke="#fff6e8" stroke-width="2.6"/>',
    '  <!-- 左の羽枝の細やかな筋（甲骨文の斜め平行線に呼応） -->',
    '  <path d="M 97 46 C 88 46 80 50 74 56" fill="none" stroke="#5fa8cc" stroke-width="2.6"/>',
    '  <path d="M 94 66 C 85 66 76 70 70 76" fill="none" stroke="#5fa8cc" stroke-width="2.6"/>',
    '  <path d="M 92 86 C 83 87 75 91 69 98" fill="none" stroke="#5fa8cc" stroke-width="2.6"/>',
    '  <path d="M 91 106 C 83 108 77 113 72 120" fill="none" stroke="#5fa8cc" stroke-width="2.6"/>',
    '  <path d="M 90 126 C 84 128 79 132 76 138" fill="none" stroke="#5fa8cc" stroke-width="2.6"/>',
    '  <path d="M 98 58 C 102 56 106 56 109 58 M 96 82 C 101 80 105 80 109 82 M 94 106 C 98 104 102 104 105 107" fill="none" stroke="#5fa8cc" stroke-width="2.2"/>',
    '</g>'
  ].join('');

  /* =========================================================
     角 — 動物の1本の角そのもの（甲骨文「角」の尖った角と節目に一致）
     ========================================================= */
  var TSUNO_SVG = [
    '<g stroke-linecap="round" stroke-linejoin="round">',
    '  <!-- 1本の角の本体（上が細く尖り、下に向かって広がる甲骨文シルエット） -->',
    '  <path d="M 103 20 C 92 48 80 86 70 126 C 65 146 62 162 63 176 C 84 182 114 180 137 170 C 132 148 126 120 120 92 C 114 64 110 40 103 20 Z" fill="#fae39e" stroke="#3a332c" stroke-width="5.2"/>',
    '  <!-- 右側の立体影 -->',
    '  <path d="M 104 28 C 110 58 117 96 124 134 C 127 148 130 160 134 169 C 125 173 116 175 108 176 C 112 150 110 112 104 72 C 102 54 102 40 104 28 Z" fill="#e8b84b" opacity="0.65"/>',
    '  <!-- 左側のハイライト（角のつや） -->',
    '  <path d="M 100 34 C 92 60 82 94 74 130 C 71 144 69 156 69 166" fill="none" stroke="#fff6e8" stroke-width="4.2"/>',
    '  <!-- 角の節目（甲骨文の横筋・模様に対応） -->',
    '  <path d="M 88 68 C 96 72 106 72 114 68" fill="none" stroke="#b58524" stroke-width="3.6"/>',
    '  <path d="M 81 96 C 93 102 108 102 121 96" fill="none" stroke="#b58524" stroke-width="3.8"/>',
    '  <path d="M 74 124 C 90 132 110 132 126 124" fill="none" stroke="#b58524" stroke-width="4"/>',
    '  <path d="M 67 150 C 86 158 110 158 131 148" fill="none" stroke="#b58524" stroke-width="4"/>',
    '  <!-- 縦の繊維筋 -->',
    '  <path d="M 96 80 C 92 108 88 138 86 168" fill="none" stroke="#b58524" stroke-width="2.6" opacity="0.7"/>',
    '  <path d="M 108 86 C 110 114 112 140 114 166" fill="none" stroke="#9e6d43" stroke-width="2.6" opacity="0.65"/>',
    '  <!-- 根元の切り口・付け根の帯 -->',
    '  <path d="M 63 176 C 84 184 114 182 137 170 C 134 164 128 161 120 162 C 102 167 82 168 68 165 C 64 168 63 172 63 176 Z" fill="#d4ab82" stroke="#3a332c" stroke-width="4.4"/>',
    '  <path d="M 74 173 C 92 177 110 176 126 170" fill="none" stroke="#9e6d43" stroke-width="2.8"/>',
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
    '  <circle cx="82" cy="104" r="6.5" fill="#fff6e8" stroke="#3a332c" stroke-width="3.4"/><circle cx="83" cy="105" r="3.4" fill="#3a332c"/>',
    '  <circle cx="118" cy="104" r="6.5" fill="#fff6e8" stroke="#3a332c" stroke-width="3.4"/><circle cx="117" cy="105" r="3.4" fill="#3a332c"/>',
    '  <!-- 鼻ずら -->',
    '  <ellipse cx="100" cy="150" rx="27" ry="20" fill="#f4dec2" stroke="#3a332c" stroke-width="4.8"/>',
    '  <ellipse cx="90" cy="148" rx="4.4" ry="5.4" fill="#6b4527"/><ellipse cx="110" cy="148" rx="4.4" ry="5.4" fill="#6b4527"/>',
    '  <path d="M 90 162 L 110 162" fill="none" stroke="#3a332c" stroke-width="3"/>',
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
    '  <!-- 目（図鑑トーン） -->',
    '  <circle cx="82" cy="56" r="7.5" fill="#fff6e8" stroke="#3a332c" stroke-width="3.4"/>',
    '  <circle cx="80.5" cy="56.5" r="4" fill="#3a332c"/>',
    '</g>'
  ].join('');

  /* =========================================================
     肉 — 切り分けた肉の塊（赤身・白い筋・脂身のある断面。甲骨文「肉」の輪郭と筋目に一致）
     ========================================================= */
  var NIKU_SVG = [
    '<g stroke-linecap="round" stroke-linejoin="round">',
    '  <!-- 肉の塊の右側面（切り身の厚み＋脂身の帯＋皮目の焼き色縁） -->',
    '  <path d="M 106 24 C 122 36 132 62 130 94 C 128 126 114 156 90 176 L 76 172 C 94 146 106 116 108 88 C 110 62 104 40 96 28 Z" fill="#fff5e4" stroke="#3a332c" stroke-width="4.8"/>',
    '  <!-- 右外縁の皮側（茶褐色の縁取りで切り身ブロックの厚みを表現） -->',
    '  <path d="M 110 26 C 124 38 132 64 130 94 C 128 126 114 154 92 174" fill="none" stroke="#9e6d43" stroke-width="5.2"/>',
    '  <path d="M 110 26 C 124 38 132 64 130 94 C 128 126 114 154 92 174" fill="none" stroke="#3a332c" stroke-width="4.6"/>',
    '  <!-- 赤身の広い断面（甲骨文「肉」の反りある縦長シルエットに一致） -->',
    '  <path d="M 104 26 C 116 42 121 68 118 96 C 114 126 100 154 78 174 C 72 170 72 158 76 144 C 78 128 74 114 70 100 C 68 86 76 70 86 52 C 92 40 98 30 104 26 Z" fill="#c84e44" stroke="#3a332c" stroke-width="4.8"/>',
    '  <!-- 赤身の深み陰影（下部・右側） -->',
    '  <path d="M 112 52 C 118 74 116 102 106 130 C 98 150 88 164 78 171 C 88 160 98 142 104 120 C 110 96 113 72 112 52 Z" fill="#982f28" opacity="0.58"/>',
    '  <!-- 赤身の立体ハイライト -->',
    '  <path d="M 96 42 C 88 58 80 74 78 90" fill="none" stroke="#e57a70" stroke-width="4.2"/>',
    '  <!-- 赤身を横切る白い筋目・サシ（甲骨文「肉」の内側の斜め2本線に対応） -->',
    '  <path d="M 80 78 C 92 84 104 90 116 98" fill="none" stroke="#fff5e4" stroke-width="5.2"/>',
    '  <path d="M 80 78 C 92 84 104 90 116 98" fill="none" stroke="#d4ab82" stroke-width="1.8"/>',
    '  <path d="M 76 112 C 88 118 100 124 110 132" fill="none" stroke="#fff5e4" stroke-width="5"/>',
    '  <path d="M 76 112 C 88 118 100 124 110 132" fill="none" stroke="#d4ab82" stroke-width="1.8"/>',
    '  <!-- 細やかな霜降りの白い筋 -->',
    '  <path d="M 90 56 C 98 60 106 66 113 72" fill="none" stroke="#fae3d0" stroke-width="2.6"/>',
    '  <path d="M 78 140 C 86 144 92 148 98 152" fill="none" stroke="#fae3d0" stroke-width="2.6"/>',
    '  <!-- 肉繊維の細線 -->',
    '  <path d="M 86 68 L 106 80 M 82 96 L 108 112 M 80 128 L 98 138" fill="none" stroke="#8a2822" stroke-width="2" opacity="0.6"/>',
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
    '  <!-- 根元を束ねるひも -->',
    '  <path d="M 82 164 C 94 170 106 170 118 164 L 120 178 C 108 184 92 184 80 178 Z" fill="#e36846" stroke="#3a332c" stroke-width="4.4"/>',
    '  <path d="M 86 171 C 96 175 104 175 114 171" fill="none" stroke="#f8b195" stroke-width="3"/>',
    '  <path d="M 116 176 C 126 182 132 182 136 178 C 128 174 124 170 122 166 Z" fill="#e36846" stroke="#3a332c" stroke-width="3.8"/>',
    '</g>'
  ].join('');

  /* =========================================================
     麦 — 穂と葉・根を描いた麦（甲骨文「來」の穂・左右の葉・根のシルエットに一致）
     ========================================================= */
  var MUGI_SVG = [
    '<g stroke-linecap="round" stroke-linejoin="round">',
    '  <!-- 芒（のぎ：穂先から上へしなやかに伸びるひげ） -->',
    '  <path d="M 96 24 C 90 14 82 10 74 12 M 99 20 C 99 10 101 8 104 8 M 102 24 C 110 14 118 10 126 14" fill="none" stroke="#b58524" stroke-width="3.2"/>',
    '  <!-- 上部で左右に大きく張り出す葉（甲骨文「來」の左右の張り出しに一致） -->',
    '  <path d="M 94 74 C 76 68 60 58 46 44 C 58 44 74 50 94 64 Z" fill="#68a365" stroke="#3a332c" stroke-width="4.4"/>',
    '  <path d="M 102 74 C 120 68 134 58 146 44 C 134 44 120 50 102 64 Z" fill="#68a365" stroke="#3a332c" stroke-width="4.4"/>',
    '  <path d="M 56 50 C 68 54 80 60 90 68 M 136 50 C 124 54 112 60 104 68" fill="none" stroke="#b5dcb0" stroke-width="2.4"/>',
    '  <!-- 麦の穂（中央上部・ふっくら実った黄金の麦粒） -->',
    '  <path d="M 94 22 C 90 40 90 62 94 82 C 97 86 101 86 104 82 C 108 62 108 40 104 22 C 101 18 97 18 94 22 Z" fill="#fae39e" stroke="#3a332c" stroke-width="4.6"/>',
    '  <g fill="#e8b84b" stroke="#3a332c" stroke-width="3.2">',
    '    <ellipse cx="89" cy="36" rx="9" ry="5.5" transform="rotate(-32 89 36)"/>',
    '    <ellipse cx="107" cy="36" rx="9" ry="5.5" transform="rotate(32 107 36)"/>',
    '    <ellipse cx="88" cy="52" rx="9.5" ry="5.8" transform="rotate(-30 88 52)"/>',
    '    <ellipse cx="108" cy="52" rx="9.5" ry="5.8" transform="rotate(30 108 52)"/>',
    '    <ellipse cx="89" cy="68" rx="9" ry="5.5" transform="rotate(-26 89 68)"/>',
    '    <ellipse cx="107" cy="68" rx="9" ry="5.5" transform="rotate(26 107 68)"/>',
    '  </g>',
    '  <!-- 茎 -->',
    '  <path d="M 94 82 C 94 108 94 136 94 166 L 104 166 C 104 136 104 108 104 82 Z" fill="#68a365" stroke="#3a332c" stroke-width="4.6"/>',
    '  <path d="M 98 92 L 98 160" fill="none" stroke="#b5dcb0" stroke-width="2.6"/>',
    '  <!-- 中段の左右の小葉（甲骨文「來」の中段左右の広がりに一致） -->',
    '  <path d="M 94 114 C 82 114 72 120 64 130 C 74 128 84 124 94 122 Z" fill="#68a365" stroke="#3a332c" stroke-width="4.2"/>',
    '  <path d="M 104 114 C 116 114 126 120 134 130 C 124 128 114 124 104 122 Z" fill="#68a365" stroke="#3a332c" stroke-width="4.2"/>',
    '  <!-- 根（甲骨文「來」の下部左右へ広がる根に一致） -->',
    '  <path d="M 96 158 C 84 164 74 172 68 180 C 78 176 88 170 98 166 Z" fill="#9e6d43" stroke="#3a332c" stroke-width="4.2"/>',
    '  <path d="M 102 158 C 114 164 124 172 132 180 C 122 176 112 170 100 166 Z" fill="#9e6d43" stroke="#3a332c" stroke-width="4.2"/>',
    '  <path d="M 98 162 C 98 170 98 176 99 182" fill="none" stroke="#9e6d43" stroke-width="4"/>',
    '</g>'
  ].join('');

  /* =========================================================
     米 — 横一文字の穂軸・仕切り線の上下に3粒ずつ（計6粒）並ぶ米粒（甲骨文「米」に完全一致）
     ========================================================= */
  var KOME_SVG = [
    '<g stroke-linecap="round" stroke-linejoin="round">',
    '  <!-- 中央の横一文字の穂軸・仕切り棒（甲骨文「米」のゆるやかな右上がり横軸に一致） -->',
    '  <path d="M 45 113 C 75 103 115 89 155 75 C 159 74 160 80 156 82 C 116 96 76 110 47 120 C 43 121 41 115 45 113 Z" fill="#c99d4a" stroke="#3a332c" stroke-width="4"/>',
    '  <path d="M 52 115 C 82 104 118 92 150 80" fill="none" stroke="#fae39e" stroke-width="2.4"/>',
    '  <!-- 穂軸の節目 -->',
    '  <path d="M 80 102 L 82 107 M 118 88 L 120 93" fill="none" stroke="#6b4527" stroke-width="2.4"/>',
    '  <!-- 上段の米粒 3 粒（先がわずかにすぼむふっくら白米の粒＋淡金陰影＋縦の胚溝） -->',
    '  <!-- 上・左 -->',
    '  <g transform="rotate(14 64 62)">',
    '    <path d="M 64 41 C 72 47 74 59 71 71 C 69 79 61 81 57 75 C 53 67 54 49 64 41 Z" fill="#fff8ea" stroke="#3a332c" stroke-width="3.6"/>',
    '    <path d="M 67 47 C 71 55 71 67 66 75 C 63 77 60 77 59 74 C 64 70 67 61 67 47 Z" fill="#fae39e" opacity="0.72"/>',
    '    <path d="M 64 50 C 63 58 63 65 64 72" fill="none" stroke="#d4ab82" stroke-width="2"/>',
    '    <path d="M 59 52 C 58 57 58 62 59 66" fill="none" stroke="#ffffff" stroke-width="2.4"/>',
    '  </g>',
    '  <!-- 上・中 -->',
    '  <g transform="rotate(12 94 52)">',
    '    <path d="M 94 31 C 102 37 104 49 101 61 C 99 69 91 71 87 65 C 83 57 84 39 94 31 Z" fill="#fff8ea" stroke="#3a332c" stroke-width="3.6"/>',
    '    <path d="M 97 37 C 101 45 101 57 96 65 C 93 67 90 67 89 64 C 94 60 97 51 97 37 Z" fill="#fae39e" opacity="0.72"/>',
    '    <path d="M 94 40 C 93 48 93 55 94 62" fill="none" stroke="#d4ab82" stroke-width="2"/>',
    '    <path d="M 89 42 C 88 47 88 52 89 56" fill="none" stroke="#ffffff" stroke-width="2.4"/>',
    '  </g>',
    '  <!-- 上・右 -->',
    '  <g transform="rotate(10 124 42)">',
    '    <path d="M 124 21 C 132 27 134 39 131 51 C 129 59 121 61 117 55 C 113 47 114 29 124 21 Z" fill="#fff8ea" stroke="#3a332c" stroke-width="3.6"/>',
    '    <path d="M 127 27 C 131 35 131 47 126 55 C 123 57 120 57 119 54 C 124 50 127 41 127 27 Z" fill="#fae39e" opacity="0.72"/>',
    '    <path d="M 124 30 C 123 38 123 45 124 52" fill="none" stroke="#d4ab82" stroke-width="2"/>',
    '    <path d="M 119 32 C 118 37 118 42 119 46" fill="none" stroke="#ffffff" stroke-width="2.4"/>',
    '  </g>',
    '  <!-- 下段の米粒 3 粒 -->',
    '  <!-- 下・左 -->',
    '  <g transform="rotate(14 62 152)">',
    '    <path d="M 62 131 C 70 137 72 149 69 161 C 67 169 59 171 55 165 C 51 157 52 139 62 131 Z" fill="#fff8ea" stroke="#3a332c" stroke-width="3.6"/>',
    '    <path d="M 65 137 C 69 145 69 157 64 165 C 61 167 58 167 57 164 C 62 160 65 151 65 137 Z" fill="#fae39e" opacity="0.72"/>',
    '    <path d="M 62 140 C 61 148 61 155 62 162" fill="none" stroke="#d4ab82" stroke-width="2"/>',
    '    <path d="M 57 142 C 56 147 56 152 57 156" fill="none" stroke="#ffffff" stroke-width="2.4"/>',
    '  </g>',
    '  <!-- 下・中 -->',
    '  <g transform="rotate(12 96 142)">',
    '    <path d="M 96 121 C 104 127 106 139 103 151 C 101 159 93 161 89 155 C 85 147 86 129 96 121 Z" fill="#fff8ea" stroke="#3a332c" stroke-width="3.6"/>',
    '    <path d="M 99 127 C 103 135 103 147 98 155 C 95 157 92 157 91 154 C 96 150 99 141 99 127 Z" fill="#fae39e" opacity="0.72"/>',
    '    <path d="M 96 130 C 95 138 95 145 96 152" fill="none" stroke="#d4ab82" stroke-width="2"/>',
    '    <path d="M 91 132 C 90 137 90 142 91 146" fill="none" stroke="#ffffff" stroke-width="2.4"/>',
    '  </g>',
    '  <!-- 下・右 -->',
    '  <g transform="rotate(10 130 134)">',
    '    <path d="M 130 113 C 138 119 140 131 137 143 C 135 151 127 153 123 147 C 119 139 120 121 130 113 Z" fill="#fff8ea" stroke="#3a332c" stroke-width="3.6"/>',
    '    <path d="M 133 119 C 137 127 137 139 132 147 C 129 149 126 149 125 146 C 130 142 133 133 133 119 Z" fill="#fae39e" opacity="0.72"/>',
    '    <path d="M 130 122 C 129 130 129 137 130 144" fill="none" stroke="#d4ab82" stroke-width="2"/>',
    '    <path d="M 125 124 C 124 129 124 134 125 138" fill="none" stroke="#ffffff" stroke-width="2.4"/>',
    '  </g>',
    '</g>'
  ].join('');

  /* =========================================================
     食 — 三角形の蓋（亼）と古代の穀物飯を盛った高坏の器（皀）（甲骨文「食」に一致）
     ========================================================= */
  var SHOKU_SVG = [
    '<g stroke-linecap="round" stroke-linejoin="round">',
    '  <!-- 三角形の蓋（亼） -->',
    '  <path d="M 100 22 C 88 40 74 60 64 78 C 80 84 120 84 136 78 C 126 60 112 40 100 22 Z" fill="#c98f52" stroke="#3a332c" stroke-width="4.8"/>',
    '  <path d="M 99 34 C 90 48 81 62 73 74" fill="none" stroke="#f4dec2" stroke-width="3.6"/>',
    '  <path d="M 102 36 C 110 50 118 62 126 74" fill="none" stroke="#8a5a3a" stroke-width="3"/>',
    '  <circle cx="100" cy="24" r="5.5" fill="#e8b84b" stroke="#3a332c" stroke-width="3.8"/>',
    '  <!-- 蓋の縁 -->',
    '  <path d="M 63 78 C 82 85 118 85 137 78" fill="none" stroke="#6b4527" stroke-width="3.4"/>',
    '  <!-- 器に山盛りに盛った古代の穀物飯 -->',
    '  <path d="M 68 98 C 72 82 86 76 100 76 C 114 76 128 82 132 98 C 114 103 86 103 68 98 Z" fill="#fae39e" stroke="#3a332c" stroke-width="4.4"/>',
    '  <path d="M 78 90 C 86 83 96 81 106 83" fill="none" stroke="#fff6e8" stroke-width="3.2"/>',
    '  <!-- 穀物粒の質感 -->',
    '  <ellipse cx="86" cy="92" rx="4.2" ry="2.6" transform="rotate(-14 86 92)" fill="#fff6e8" stroke="#b58524" stroke-width="1.8"/>',
    '  <ellipse cx="100" cy="88" rx="4.2" ry="2.6" fill="#fff6e8" stroke="#b58524" stroke-width="1.8"/>',
    '  <ellipse cx="114" cy="92" rx="4.2" ry="2.6" transform="rotate(14 114 92)" fill="#fff6e8" stroke="#b58524" stroke-width="1.8"/>',
    '  <ellipse cx="93" cy="96" rx="3.8" ry="2.4" fill="#fff6e8" stroke="#b58524" stroke-width="1.6"/>',
    '  <ellipse cx="108" cy="96" rx="3.8" ry="2.4" fill="#fff6e8" stroke="#b58524" stroke-width="1.6"/>',
    '  <!-- 高坏の器（皀の椀部） -->',
    '  <path d="M 66 96 C 64 116 74 134 88 142 L 112 142 C 126 134 136 116 134 96 C 116 103 84 103 66 96 Z" fill="#8e9aa3" stroke="#3a332c" stroke-width="4.8"/>',
    '  <path d="M 72 108 C 86 114 114 114 128 108" fill="none" stroke="#cbd4db" stroke-width="3.4"/>',
    '  <path d="M 78 124 C 90 129 110 129 122 124" fill="none" stroke="#5d6870" stroke-width="3"/>',
    '  <!-- 高坏の脚と台座（甲骨文のハの字脚に一致） -->',
    '  <path d="M 90 142 C 88 152 82 162 72 172 L 128 172 C 118 162 112 152 110 142 Z" fill="#9e6d43" stroke="#3a332c" stroke-width="4.6"/>',
    '  <path d="M 68 172 C 86 177 114 177 132 172 C 128 179 72 179 68 172 Z" fill="#9e6d43" stroke="#3a332c" stroke-width="4"/>',
    '  <path d="M 94 146 C 93 156 90 164 84 170" fill="none" stroke="#d4ab82" stroke-width="2.8"/>',
    '</g>'
  ].join('');

  /* =========================================================
     弟 — 木の棒（戈の柄・矢柄）に革ひもを順にらせん状に巻き付けた姿（金文「弟」に一致）
     ========================================================= */
  var OTOUTO_SVG = [
    '<g stroke-linecap="round" stroke-linejoin="round">',
    '  <!-- 奥側へ回り込む革ひも（棒の背後を通る濃い革茶でらせん立体感を強調） -->',
    '  <path d="M 120 49 C 106 55 84 62 67 71 L 67 83 C 86 74 108 67 122 61 Z" fill="#7d4b24" stroke="#3a332c" stroke-width="4"/>',
    '  <path d="M 130 84 C 114 91 88 97 69 106 L 69 118 C 90 109 116 103 130 96 Z" fill="#7d4b24" stroke="#3a332c" stroke-width="4"/>',
    '  <path d="M 125 115 C 108 122 86 128 70 135 L 72 146 C 90 139 112 133 127 126 Z" fill="#7d4b24" stroke="#3a332c" stroke-width="4"/>',
    '  <!-- 中央の木の棒（戈の柄・矢柄：自然な木目と節） -->',
    '  <path d="M 92 18 C 95 14 103 14 106 18 L 108 180 C 105 184 97 184 94 180 Z" fill="#9e6d43" stroke="#3a332c" stroke-width="4.6"/>',
    '  <path d="M 97 24 L 98 176" fill="none" stroke="#d4ab82" stroke-width="3.2"/>',
    '  <path d="M 103 28 L 104 174" fill="none" stroke="#6b4527" stroke-width="2.2"/>',
    '  <path d="M 93 38 C 98 40 103 40 107 38 M 94 158 C 99 160 104 160 108 158" fill="none" stroke="#6b4527" stroke-width="2.6"/>',
    '  <!-- 上部の巻き始めのひも端（金文「弟」上部の右上へ伸びる端に一致） -->',
    '  <path d="M 106 46 C 116 38 124 30 130 22 C 134 24 134 31 128 38 C 122 45 114 51 106 55 Z" fill="#e2a85c" stroke="#3a332c" stroke-width="4"/>',
    '  <path d="M 110 48 C 118 42 124 35 128 29" fill="none" stroke="#fae39e" stroke-width="2.2"/>',
    '  <!-- 手前側を斜めに横切る平らな革ひも（1段目・上） -->',
    '  <path d="M 67 71 C 86 64 110 68 130 82 L 128 94 C 108 81 86 77 67 83 Z" fill="#e2a85c" stroke="#3a332c" stroke-width="4.2"/>',
    '  <path d="M 72 75 C 90 70 110 74 126 85" fill="none" stroke="#fae39e" stroke-width="2.4"/>',
    '  <path d="M 73 80 C 90 75 110 79 124 89" fill="none" stroke="#9c6230" stroke-width="1.8" stroke-dasharray="4 4"/>',
    '  <!-- 手前側を斜めに横切る平らな革ひも（2段目・中） -->',
    '  <path d="M 69 106 C 88 99 112 103 128 115 L 126 126 C 108 115 88 111 69 118 Z" fill="#e2a85c" stroke="#3a332c" stroke-width="4.2"/>',
    '  <path d="M 74 110 C 92 105 110 109 124 118" fill="none" stroke="#fae39e" stroke-width="2.4"/>',
    '  <path d="M 75 114 C 92 110 110 113 122 122" fill="none" stroke="#9c6230" stroke-width="1.8" stroke-dasharray="4 4"/>',
    '  <!-- 手前側を横切る平らな革ひも（3段目・下〜右下へシュッと垂れる結び端） -->',
    '  <path d="M 70 135 C 90 128 116 129 144 139 L 138 148 C 114 140 90 139 72 146 Z" fill="#e2a85c" stroke="#3a332c" stroke-width="4.2"/>',
    '  <path d="M 76 138 C 96 133 118 134 138 141" fill="none" stroke="#fae39e" stroke-width="2.4"/>',
    '  <!-- 上部の留め巻き帯 -->',
    '  <path d="M 88 47 C 96 44 106 44 114 48 L 112 58 C 104 54 96 54 88 57 Z" fill="#e2a85c" stroke="#3a332c" stroke-width="4"/>',
    '  <path d="M 92 50 C 98 48 104 49 110 52" fill="none" stroke="#fae39e" stroke-width="2.2"/>',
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
    '</g>'
  ].join('');

  /* =========================================================
     母 — ひざまずく女性の胸に乳房の2点を加えた姿（甲骨文「母」の縦長シルエットに一致）
     ========================================================= */
  var HAHA_SVG = [
    '<g stroke-linecap="round" stroke-linejoin="round">',
    '  <!-- 後ろ髪と髷 -->',
    '  <circle cx="116" cy="34" r="8.5" fill="#3a332c" stroke="#3a332c" stroke-width="3.6"/>',
    '  <path d="M 96 32 C 102 22 116 22 122 32 C 126 40 126 52 120 62 L 112 56 C 115 48 115 40 110 35 C 106 31 100 32 96 36 Z" fill="#3a332c" stroke="#3a332c" stroke-width="3.6"/>',
    '  <!-- 頭（左向きの横顔・図鑑トーン） -->',
    '  <path d="M 98 30 C 90 32 86 39 86 47 C 86 50 83.5 52 83.5 54 C 83.5 56 85.5 57 87 58 C 88 63 92 67 98 68 L 110 68 L 112 52 L 110 34 Z" fill="#f4dec2" stroke="#3a332c" stroke-width="4.6"/>',
    '  <path d="M 88 42 C 89 32 98 26 108 28 C 114 29 119 34 120 41 C 112 36 102 36 95 41 C 92 43 90 46 88 49 Z" fill="#3a332c" stroke="#3a332c" stroke-width="3"/>',
    '  <circle cx="93" cy="46" r="2.2" fill="#3a332c"/>',
    '  <path d="M 88.5 58 L 94.5 58" fill="none" stroke="#3a332c" stroke-width="2.4"/>',
    '  <!-- 首 -->',
    '  <path d="M 97 66 L 96 76 L 108 77 L 110 65 Z" fill="#f4dec2" stroke="#3a332c" stroke-width="3.8"/>',
    '  <!-- 胴（縦長・ひざまずく古代の衣） -->',
    '  <path d="M 92 74 C 80 80 74 96 76 116 L 122 118 C 126 100 124 84 114 74 Z" fill="#fad0d0" stroke="#3a332c" stroke-width="4.8"/>',
    '  <path d="M 96 74 L 108 77 L 100 100 L 90 94 Z" fill="#fdfaf3" stroke="#3a332c" stroke-width="3.2"/>',
    '  <!-- 乳房を表す2点 -->',
    '  <circle cx="88" cy="100" r="6.8" fill="#fff6e8" stroke="#3a332c" stroke-width="3.6"/>',
    '  <circle cx="105" cy="99" r="6.8" fill="#fff6e8" stroke="#3a332c" stroke-width="3.6"/>',
    '  <circle cx="88" cy="100" r="2" fill="#d4ab82"/>',
    '  <circle cx="105" cy="99" r="2" fill="#d4ab82"/>',
    '  <!-- 前で組む袖と両手 -->',
    '  <path d="M 92 84 C 78 90 68 100 66 112 C 74 118 86 116 96 108 Z" fill="#fad0d0" stroke="#3a332c" stroke-width="4.4"/>',
    '  <ellipse cx="70" cy="112" rx="7.5" ry="5.5" fill="#f4dec2" stroke="#3a332c" stroke-width="3.8"/>',
    '  <!-- 帯 -->',
    '  <path d="M 76 112 C 92 118 110 118 124 112 L 125 124 C 110 130 92 130 76 124 Z" fill="#e36846" stroke="#3a332c" stroke-width="4.2"/>',
    '  <!-- ひざまずく下半身の衣（縦長シルエット） -->',
    '  <path d="M 78 124 C 72 134 68 146 72 156 C 82 162 96 168 112 175 C 122 178 128 175 126 168 C 120 158 116 146 120 132 L 124 124 Z" fill="#e88c8c" stroke="#3a332c" stroke-width="4.8"/>',
    '  <path d="M 78 148 C 92 152 106 158 118 168" fill="none" stroke="#fad0d0" stroke-width="3.2"/>',
    '  <!-- 足先 -->',
    '  <ellipse cx="122" cy="173" rx="6.5" ry="4" fill="#f4dec2" stroke="#3a332c" stroke-width="3.6"/>',
    '</g>'
  ].join('');

  /* =========================================================
     毎 — 頭上に髪飾りをつけた女性（母）の象形（甲骨文「每」に一致）
     ========================================================= */
  var MAI_SVG = [
    '<g stroke-linecap="round" stroke-linejoin="round">',
    '  <!-- 頭上の立派な髪飾り（甲骨文「每」の上部冠飾りに一致） -->',
    '  <path d="M 70 52 C 62 38 66 26 78 24 C 86 24 92 32 94 42 C 98 30 108 22 120 24 C 134 26 142 38 134 52 C 122 46 84 46 70 52 Z" fill="#e8b84b" stroke="#3a332c" stroke-width="4.6"/>',
    '  <path d="M 78 44 C 76 34 80 28 86 28 M 118 44 C 122 34 118 28 112 28" fill="none" stroke="#fae39e" stroke-width="3"/>',
    '  <!-- 左右に突き出すかんざしの軸と玉飾り -->',
    '  <path d="M 54 46 L 146 42" fill="none" stroke="#3a332c" stroke-width="8"/>',
    '  <path d="M 54 46 L 146 42" fill="none" stroke="#e8b84b" stroke-width="3.8"/>',
    '  <circle cx="54" cy="46" r="5.5" fill="#e36846" stroke="#3a332c" stroke-width="3.4"/>',
    '  <circle cx="146" cy="42" r="5.5" fill="#e36846" stroke="#3a332c" stroke-width="3.4"/>',
    '  <circle cx="100" cy="34" r="6" fill="#fae39e" stroke="#3a332c" stroke-width="3.4"/>',
    '  <!-- 後ろ髪 -->',
    '  <path d="M 108 48 C 122 48 132 58 130 74 C 128 82 122 88 116 90 L 112 78 C 118 72 120 62 114 56 Z" fill="#3a332c" stroke="#3a332c" stroke-width="3.6"/>',
    '  <!-- 頭・横顔（左向き・図鑑トーン） -->',
    '  <path d="M 96 48 C 84 50 78 58 78 68 C 78 72 75 74 75 76 C 75 78 78 79 80 80 C 82 86 88 92 98 92 L 114 92 L 116 70 L 112 52 Z" fill="#f4dec2" stroke="#3a332c" stroke-width="4.8"/>',
    '  <path d="M 79 62 C 80 50 92 44 106 46 C 116 48 124 54 124 64 C 114 56 102 55 92 60 C 86 63 82 66 79 70 Z" fill="#3a332c" stroke="#3a332c" stroke-width="3.2"/>',
    '  <circle cx="88" cy="68" r="2.5" fill="#3a332c"/>',
    '  <path d="M 83 80 L 90 80" fill="none" stroke="#3a332c" stroke-width="2.4"/>',
    '  <!-- 胴（古代の衣・ひざまずく母の姿） -->',
    '  <path d="M 86 90 C 74 96 68 112 72 132 L 128 132 C 134 114 130 96 116 90 Z" fill="#e88c8c" stroke="#3a332c" stroke-width="4.8"/>',
    '  <path d="M 92 90 L 106 94 L 98 116 L 86 110 Z" fill="#fdfaf3" stroke="#3a332c" stroke-width="3.2"/>',
    '  <!-- 母を表す胸の2点 -->',
    '  <circle cx="88" cy="112" r="6" fill="#fff6e8" stroke="#3a332c" stroke-width="3.4"/>',
    '  <circle cx="106" cy="111" r="6" fill="#fff6e8" stroke="#3a332c" stroke-width="3.4"/>',
    '  <!-- 前で重ねる袖と手 -->',
    '  <path d="M 86 98 C 68 104 54 114 52 126 C 62 132 78 130 92 120 Z" fill="#fad0d0" stroke="#3a332c" stroke-width="4.4"/>',
    '  <ellipse cx="56" cy="126" rx="8" ry="5.5" fill="#f4dec2" stroke="#3a332c" stroke-width="3.8"/>',
    '  <!-- 帯 -->',
    '  <path d="M 70 124 C 90 130 112 130 130 124 L 130 136 C 112 142 90 142 70 136 Z" fill="#fae39e" stroke="#3a332c" stroke-width="4.2"/>',
    '  <!-- ひざまずく古代の衣の裾 -->',
    '  <path d="M 72 136 C 62 146 58 158 64 168 C 78 174 102 178 126 176 C 138 174 142 168 136 160 C 128 152 124 144 128 136 Z" fill="#4d7ea8" stroke="#3a332c" stroke-width="4.8"/>',
    '  <path d="M 70 158 C 88 164 110 166 128 164" fill="none" stroke="#9fc3e0" stroke-width="3.2"/>',
    '  <!-- 後ろ下の足先 -->',
    '  <ellipse cx="134" cy="172" rx="7.5" ry="4.5" fill="#f4dec2" stroke="#3a332c" stroke-width="3.8"/>',
    '</g>'
  ].join('');

  /* =========================================================
     友 — 同じ向きに並んで差し出す自然な肌色の2本の右手（甲骨文「友」の2つの又に一致）
     ========================================================= */
  var TOMO_SVG = [
    '<g stroke-linecap="round" stroke-linejoin="round">',
    '  <!-- 奥の右手（右側・やや落ち着いた自然な肌色で前後を区別） -->',
    '  <g transform="translate(46 8)">',
    '    <!-- 手首〜前腕と一体化した自然な右手（手の甲を見せ、指を上〜右上、親指を右へ自然に開く） -->',
    '    <path d="M 55 154 C 58 134 63 116 69 102 C 66 90 69 78 75 66 C 80 55 85 45 89 39 C 93 36 98 39 96 46 C 93 54 89 63 86 70 C 92 60 98 49 103 42 C 108 38 113 42 111 49 C 107 58 102 68 97 76 C 103 70 109 62 114 58 C 119 56 123 60 120 67 C 114 76 108 84 102 91 C 107 88 114 86 120 87 C 125 89 125 95 119 98 C 110 102 100 106 92 110 C 86 124 79 140 73 158 C 68 162 59 160 55 154 Z" fill="#e5bc92" stroke="#3a332c" stroke-width="4.4"/>',
    '    <!-- 指の区切り・手の甲の立体・手首ハイライト -->',
    '    <path d="M 85 71 L 88 64 M 96 77 L 100 70 M 96 95 C 101 93 106 91 111 91" fill="none" stroke="#3a332c" stroke-width="2.4"/>',
    '    <path d="M 62 146 C 65 132 69 116 74 102 C 76 92 80 80 85 68" fill="none" stroke="#f5d8b8" stroke-width="2.8"/>',
    '    <path d="M 76 104 C 82 104 88 101 93 96" fill="none" stroke="#c49568" stroke-width="2.6"/>',
    '  </g>',
    '  <!-- 手前の右手（左側・明るく自然な肌色） -->',
    '  <g>',
    '    <path d="M 55 154 C 58 134 63 116 69 102 C 66 90 69 78 75 66 C 80 55 85 45 89 39 C 93 36 98 39 96 46 C 93 54 89 63 86 70 C 92 60 98 49 103 42 C 108 38 113 42 111 49 C 107 58 102 68 97 76 C 103 70 109 62 114 58 C 119 56 123 60 120 67 C 114 76 108 84 102 91 C 107 88 114 86 120 87 C 125 89 125 95 119 98 C 110 102 100 106 92 110 C 86 124 79 140 73 158 C 68 162 59 160 55 154 Z" fill="#f4dec2" stroke="#3a332c" stroke-width="4.4"/>',
    '    <path d="M 85 71 L 88 64 M 96 77 L 100 70 M 96 95 C 101 93 106 91 111 91" fill="none" stroke="#3a332c" stroke-width="2.4"/>',
    '    <path d="M 62 146 C 65 132 69 116 74 102 C 76 92 80 80 85 68" fill="none" stroke="#fff6e8" stroke-width="2.8"/>',
    '    <path d="M 76 104 C 82 104 88 101 93 96" fill="none" stroke="#d4ab82" stroke-width="2.6"/>',
    '  </g>',
    '</g>'
  ].join('');

  /* =========================================================
     自 — 鼻すじと小鼻・鼻孔の正面形（甲骨文「自」の末広がり鼻シルエットに一致）
     ========================================================= */
  var JI_SVG = [
    '<g stroke-linecap="round" stroke-linejoin="round">',
    '  <!-- 眉頭〜鼻の付け根の側面輪郭（甲骨文上部の左右の線に対応） -->',
    '  <path d="M 60 44 C 58 64 62 84 68 102" fill="none" stroke="#9e6d43" stroke-width="4.4"/>',
    '  <path d="M 140 44 C 142 64 138 84 132 102" fill="none" stroke="#9e6d43" stroke-width="4.4"/>',
    '  <!-- 鼻の本体（上部が細く、下部で左右の小鼻が大きく広がる甲骨文シルエット） -->',
    '  <path d="M 100 24 C 107 46 114 72 124 98 C 136 108 148 124 148 144 C 148 162 136 174 120 175 C 110 175 104 170 100 165 C 96 170 90 175 80 175 C 64 174 52 162 52 144 C 52 124 64 108 76 98 C 86 72 93 46 100 24 Z" fill="#f4dec2" stroke="#3a332c" stroke-width="5.2"/>',
    '  <!-- 鼻すじの縦線（甲骨文中央の縦画に対応） -->',
    '  <path d="M 100 32 L 100 118" fill="none" stroke="#d4ab82" stroke-width="5.2"/>',
    '  <path d="M 96 36 C 95 62 94 88 92 112" fill="none" stroke="#fff6e8" stroke-width="3.6"/>',
    '  <!-- 鼻の横のくびれ（甲骨文の中段横線に対応） -->',
    '  <path d="M 68 104 C 84 96 116 96 132 104" fill="none" stroke="#b58d63" stroke-width="4"/>',
    '  <path d="M 62 124 C 82 118 118 118 138 124" fill="none" stroke="#b58d63" stroke-width="3.6"/>',
    '  <!-- 左右にふくらむ小鼻 -->',
    '  <path d="M 74 126 C 60 124 52 134 54 148 C 56 164 68 174 84 172 C 90 164 88 150 82 138 Z" fill="#f4dec2" stroke="#3a332c" stroke-width="4.6"/>',
    '  <path d="M 126 126 C 140 124 148 134 146 148 C 144 164 132 174 116 172 C 110 164 112 150 118 138 Z" fill="#f4dec2" stroke="#3a332c" stroke-width="4.6"/>',
    '  <!-- 鼻の穴（左右の鼻孔） -->',
    '  <ellipse cx="77" cy="158" rx="13" ry="8.5" transform="rotate(-14 77 158)" fill="#6b4527" stroke="#3a332c" stroke-width="4"/>',
    '  <ellipse cx="123" cy="158" rx="13" ry="8.5" transform="rotate(14 123 158)" fill="#6b4527" stroke="#3a332c" stroke-width="4"/>',
    '  <!-- 鼻先の立体ハイライトと鼻柱 -->',
    '  <path d="M 90 134 C 96 129 104 129 110 134" fill="none" stroke="#fff6e8" stroke-width="3.8"/>',
    '  <path d="M 100 144 L 100 164" fill="none" stroke="#9e6d43" stroke-width="3.6"/>',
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
    '  <!-- 目（図鑑トーン） -->',
    '  <circle cx="68" cy="50" r="7.8" fill="#fff6e8" stroke="#3a332c" stroke-width="3.6"/>',
    '  <circle cx="66.5" cy="50.5" r="4" fill="#3a332c"/>',
    '  <!-- 鼻孔と口元 -->',
    '  <circle cx="46" cy="74" r="3.4" fill="#3a332c"/>',
    '  <path d="M 38 86 L 48 86" fill="none" stroke="#3a332c" stroke-width="3"/>',
    '  <path d="M 104 38 C 114 40 122 46 128 56" fill="none" stroke="#d4ab82" stroke-width="3.2"/>',
    '</g>'
  ].join('');

  /* =========================================================
     何 — 1人で戈（ほこ）を肩にかついで立つ姿（甲骨文「何」に一致）
     ========================================================= */
  var NANI_SVG = [
    '<g stroke-linecap="round" stroke-linejoin="round">',
    '  <!-- 戈（ほこ）: 長い柄 -->',
    '  <path d="M 62 80 L 135 45" fill="none" stroke="#3a332c" stroke-width="13"/>',
    '  <path d="M 62 80 L 135 45" fill="none" stroke="#c98f52" stroke-width="7"/>',
    '  <path d="M 66 77 L 130 46" fill="none" stroke="#ecc28c" stroke-width="2.6"/>',
    '  <!-- 戈の刃（ほこの刃） -->',
    '  <path d="M 131 24 C 134 19 141 20 140 30 C 139 44 140 58 137 70 C 135 77 129 76 129 68 C 131 56 130 40 131 24 Z" fill="#b9c7d1" stroke="#3a332c" stroke-width="4.6"/>',
    '  <path d="M 134 32 C 135 43 134 54 133 64" fill="none" stroke="#e7eef3" stroke-width="3"/>',
    '  <!-- 刃の横の突起 -->',
    '  <path d="M 140 40 C 144 40 147 37 148 33 C 149 40 146 46 140 47 Z" fill="#b9c7d1" stroke="#3a332c" stroke-width="3.8"/>',
    '  <!-- 柄の結び紐 -->',
    '  <path d="M 126 50 C 130 58 128 66 122 70 C 124 62 123 55 126 50 Z" fill="#e36846" stroke="#3a332c" stroke-width="3.4"/>',
    '  <!-- 人: 体（縦長の古代の衣） -->',
    '  <path d="M 92 56 C 88 80 84 110 82 140 C 81 154 80 166 80 175 L 108 175 C 110 152 113 122 116 92 C 117 78 114 64 108 56 Z" fill="#6f9ec9" stroke="#3a332c" stroke-width="4.8"/>',
    '  <path d="M 100 60 L 98 172" fill="none" stroke="#4d7ea8" stroke-width="2.8"/>',
    '  <!-- 帯 -->',
    '  <path d="M 84 100 C 94 104 104 104 114 100 L 114 112 C 104 116 94 116 84 112 Z" fill="#f6c85f" stroke="#3a332c" stroke-width="4.2"/>',
    '  <!-- 手（ほこの柄をにぎる） -->',
    '  <path d="M 94 66 C 86 70 78 74 70 78" fill="none" stroke="#3a332c" stroke-width="12"/>',
    '  <path d="M 94 66 C 86 70 78 74 70 78" fill="none" stroke="#6f9ec9" stroke-width="6.4"/>',
    '  <circle cx="68" cy="79" r="6.6" fill="#f4dec2" stroke="#3a332c" stroke-width="4.2"/>',
    '  <!-- 頭と顔（図鑑トーン） -->',
    '  <circle cx="104" cy="42" r="12.4" fill="#f4dec2" stroke="#3a332c" stroke-width="4.8"/>',
    '  <path d="M 92 40 C 92 30 100 26 108 28 C 115 30 118 38 116 46 C 112 38 102 36 92 40 Z" fill="#3a332c" stroke="#3a332c" stroke-width="3"/>',
    '  <circle cx="97" cy="45" r="2.2" fill="#3a332c"/>',
    '  <circle cx="106" cy="45" r="2.2" fill="#3a332c"/>',
    '  <path d="M 99 51 L 106 51" fill="none" stroke="#3a332c" stroke-width="2.4"/>',
    '  <!-- 足 -->',
    '  <path d="M 88 175 C 88 179 92 180 96 178" fill="none" stroke="#8a5a3a" stroke-width="5"/>',
    '  <path d="M 102 175 C 102 179 106 180 110 178" fill="none" stroke="#8a5a3a" stroke-width="5"/>',
    '</g>'
  ].join('');

  window.APP17_V2_ITEMS.push(
    {
      char: '羽',
      mode: 'pictograph',
      illustrationSvg: HANE_SVG
    },
    {
      char: '角',
      mode: 'pictograph',
      illustrationSvg: TSUNO_SVG
    },
    {
      char: '牛',
      mode: 'pictograph',
      illustrationSvg: '<g data-origin-fit="1" transform="translate(22.02 13.6065) scale(0.78 0.871)">' + USHI_SVG + '</g>'
    },
    {
      char: '鳥',
      mode: 'pictograph',
      illustrationSvg: TORI_SVG
    },
    {
      char: '肉',
      mode: 'pictograph',
      illustrationSvg: NIKU_SVG
    },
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
    /* 科（禾＋斗・小篆の左右構成へ共通パーツ統一） */
    {
      char: '科', originFit: 1,
      mode: 'ideograph',
      components: [
        { glyph: '禾', label: 'いね（稲・穀物）' },
        { glyph: '斗', label: 'ます（柄のついた升）' }
      ],
      illustrationParts: [
        { part: '禾', box: { x: 0.8, y: 4.1, w: 145.7, h: 182.1 }, preserveAspectRatio: 'none' },
        { part: '斗', box: { x: 84.3, y: -0.4, w: 77.8, h: 187.7 }, preserveAspectRatio: 'none' }
      ]
    },
    /* 茶（本字「荼」：艹＋余・小篆の上下構成へ共通パーツ統一） */
    {
      char: '茶', originFit: 1,
      mode: 'phono',
      components: [
        { glyph: '艹', label: 'くさ（草）' },
        { glyph: '余', label: 'ヨ（音）' }
      ],
      illustrationParts: [
        { part: '艹', box: { x: -4.0, y: 18.6, w: 206.0, h: 57.5 }, preserveAspectRatio: 'none' },
        { part: '余', box: { x: 31.9, y: 58.0, w: 136.2, h: 125.6 }, preserveAspectRatio: 'none' }
      ]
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
    /* 番（釆＋田・金文の上下構成へ共通パーツ統一） */
    {
      char: '番', originFit: 1,
      mode: 'ideograph',
      components: [
        { glyph: '釆', label: '獣の足あと' },
        { glyph: '田', label: '田畑（田）' }
      ],
      illustrationParts: [
        { part: '釆', box: { x: 26.3, y: 4.9, w: 147.4, h: 109.1 }, preserveAspectRatio: 'none' },
        { part: '田', box: { x: 41.5, y: 88.5, w: 117.1, h: 103.1 }, preserveAspectRatio: 'none' }
      ]
    },
    {
      char: '食',
      mode: 'ideograph',
      components: [
        { glyph: '亼', label: '三角形のふた' },
        { glyph: '皀', label: '穀物を盛った器（高坏）' }
      ],
      illustrationSvg: SHOKU_SVG
    },
    /* 里（田＋土・金文の上下構成へ共通パーツ統一。野・理の入れ子参照へ自動連動） */
    {
      char: '里', originFit: 1,
      mode: 'ideograph',
      components: [
        { glyph: '田', label: 'たんぼ（田）' },
        { glyph: '土', label: 'つち（土）' }
      ],
      illustrationParts: [
        { part: '田', box: { x: 26.8, y: 15.1, w: 146.3, h: 95.7 }, preserveAspectRatio: 'none' },
        { part: '土', box: { x: -14.3, y: 93.1, w: 228.6, h: 89.7 }, preserveAspectRatio: 'none' }
      ]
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
    /* 兄（口＋儿・甲骨文の上下構成へ共通パーツ統一） */
    {
      char: '兄', originFit: 1,
      mode: 'ideograph',
      components: [
        { glyph: '口', label: '大きな口' },
        { glyph: '儿', label: 'ひざまずく人' }
      ],
      illustrationParts: [
        { part: '儿', box: { x: 18.0, y: 68.0, w: 156.0, h: 122.0 }, preserveAspectRatio: 'none' },
        { part: '口', box: { x: 18.0, y: 15.0, w: 162.0, h: 68.0 }, preserveAspectRatio: 'none' }
      ]
    },
    {
      char: '弟',
      mode: 'pictograph',
      illustrationSvg: OTOUTO_SVG
    },
    /* 妹（女＋未・左右構成へ共通パーツ統一） */
    {
      char: '妹', originFit: 1,
      mode: 'phono',
      components: [
        { glyph: '女', label: 'おんな（女性）' },
        { glyph: '未', label: 'ミ（音・若い木）' }
      ],
      illustrationParts: [
        { part: '女', box: { x: 9.0, y: 9.2, w: 122.1, h: 180.3 }, preserveAspectRatio: 'none' },
        { part: '未', box: { x: 91.2, y: 9.7, w: 75.6, h: 178.8 }, preserveAspectRatio: 'none' }
      ]
    },
    {
      char: '父',
      mode: 'pictograph',
      illustrationSvg: '<g data-origin-fit="1" transform="translate(31.35 10.1722) scale(0.78 0.8892)">' + CHICHI_SVG + '</g>'
    },
    {
      char: '母',
      mode: 'pictograph',
      illustrationSvg: HAHA_SVG
    },
    {
      char: '毎',
      mode: 'pictograph',
      illustrationSvg: MAI_SVG
    },
    {
      char: '友',
      mode: 'ideograph',
      components: [
        { glyph: '又', label: '同じ向きに並んだ右手' },
        { glyph: '又', label: '寄り添うもう一方の右手' }
      ],
      illustrationSvg: TOMO_SVG
    },
    /* 何（甲骨文「肩に戈を担ぐ人」の象形。小篆で「亻＋可」へ形声化） */
    {
      char: '何',
      mode: 'phono',
      components: [
        { glyph: '亻', label: 'ひと（亻）' },
        { glyph: '可', label: 'カ（音）' }
      ],
      illustrationSvg: NANI_SVG
    },
    {
      char: '自',
      mode: 'pictograph',
      illustrationSvg: JI_SVG
    },
    {
      char: '馬',
      mode: 'pictograph',
      illustrationSvg: '<g data-origin-fit="1" transform="translate(24.107 15.6525) scale(0.78 0.8578)">' + UMA_SVG + '</g>'
    }
  );
})();
