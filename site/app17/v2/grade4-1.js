/* app17 v2 小4 バッチ 4-1（26字・配当順）
 * 収録字: 愛 案 以 衣 位 茨 印 英 栄 媛 塩 岡 億 加 果 貨 課 芽 賀 改 械 害 街 各 覚 潟
 * 形声: 案・茨・英・栄・媛・塩・岡・億・貨・課・芽・賀・改・械・街・覚・潟（17字）
 * 会意: 愛・位・印・加・害・各（6字）
 * 象形: 以・衣・果（3字）
 * 各字の最古古文字（甲骨文・金文・小篆・部品古文字）の姿勢・重心・シルエットに一致させた
 * 図鑑トーンSVG。統一パレット（和紙 / 水 / 葉 / 木・土 / 太陽 / 金 / 肌 / 岩 / 藍 / 桃）＋墨線 #3a332c。
 */
window.APP17_V2_ITEMS = window.APP17_V2_ITEMS || [];

(function () {
  'use strict';

  function sparkle(cx, cy, s) {
    var k = +(s * 0.26).toFixed(1);
    var pts = [
      [cx, cy - s], [cx + k, cy - k], [cx + s, cy], [cx + k, cy + k],
      [cx, cy + s], [cx - k, cy + k], [cx - s, cy], [cx - k, cy - k]
    ];
    return '<path d="M ' + pts.map(function (p) { return p[0] + ' ' + p[1]; }).join(' L ') +
      ' Z" fill="#fdfaf3" stroke="#3a332c" stroke-width="2.2"/>';
  }

  /* =========================================================
     愛 — 小篆「愛」: 上に爪・覆い、中に心、下に夂
     ========================================================= */
  var AI_SVG = [
    '<g stroke-linecap="round" stroke-linejoin="round">',
    '  <!-- 爪: 上から包み込む手 -->',
    '  <path d="M 58 40 C 52 28 54 18 62 14 C 70 20 74 28 74 38" fill="#f4dec2" stroke="#3a332c" stroke-width="4.8"/>',
    '  <path d="M 92 34 C 90 22 96 12 104 10 C 110 18 112 26 110 36" fill="#f4dec2" stroke="#3a332c" stroke-width="4.8"/>',
    '  <path d="M 132 38 C 136 26 146 18 154 20 C 152 30 148 38 142 46" fill="#f4dec2" stroke="#3a332c" stroke-width="4.8"/>',
    '  <!-- 覆い（冖） -->',
    '  <path d="M 30 66 C 48 46 74 38 100 38 C 128 38 158 48 174 68 C 180 78 166 88 154 78 C 136 64 118 60 100 60 C 82 60 60 66 44 80 C 32 88 24 76 30 66 Z" fill="#e88c8c" stroke="#3a332c" stroke-width="5" />',
    '  <path d="M 54 62 C 74 48 90 46 100 46 C 114 46 134 50 148 62" fill="none" stroke="#fad0d0" stroke-width="4" />',
    '  <!-- 心: 中央の大きなこころ -->',
    '  <path d="M 100 118 C 88 100 58 94 52 116 C 45 140 78 154 100 170 C 122 154 155 140 148 116 C 142 94 112 100 100 118 Z" fill="#e88c8c" stroke="#3a332c" stroke-width="5" />',
    '  <path d="M 82 116 C 72 106 62 110 64 120 C 66 130 78 138 88 144" fill="none" stroke="#fad0d0" stroke-width="4.2" />',
    '  <path d="M 116 112 C 122 104 130 102 136 106" fill="none" stroke="#fdfaf3" stroke-width="4" />',
    '  <!-- 夂: 下で足をひきずる -->',
    '  <path d="M 76 132 C 62 142 52 156 52 170 C 52 180 64 182 70 174 C 76 162 84 150 94 142" fill="none" stroke="#3a332c" stroke-width="5" />',
    '  <path d="M 116 138 C 130 146 142 158 148 170 C 154 180 142 186 134 178 C 126 164 116 152 106 144" fill="#e36846" stroke="#3a332c" stroke-width="4.8" />',
    '  <path d="M 84 152 C 94 158 106 158 118 150" fill="none" stroke="#3a332c" stroke-width="4.6" />',
    '  <!-- 湯気のやわらかな光 -->',
    '  <path d="M 100 86 C 100 78 104 72 110 68" fill="none" stroke="#e8b84b" stroke-width="4" />',
    '  ' + sparkle(38, 44, 4.4),
    '  ' + sparkle(164, 122, 4.2),
    '</g>'
  ].join('');

  /* =========================================================
     以 — 甲骨文「以」: 人が物を携える曲がった姿（左に輪、右下へ流れる）
     ========================================================= */
  var I_SVG = [
    '<g stroke-linecap="round" stroke-linejoin="round">',
    '  <!-- 曲がる背中の上着（藍） -->',
    '  <path d="M 118 16 C 132 20 136 36 130 50 C 122 66 106 74 100 90 C 94 108 106 126 118 140 C 132 158 136 176 126 186 C 116 192 102 186 98 174 C 94 160 88 146 78 134 C 68 120 68 102 74 88 C 80 72 98 62 104 48 C 108 38 106 24 112 18 Z" fill="#4d7ea8" stroke="#3a332c" stroke-width="5.2" />',
    '  <path d="M 114 34 C 110 48 98 58 88 70 C 80 82 78 96 82 110" fill="none" stroke="#9fc3e0" stroke-width="4" />',
    '  <path d="M 100 130 C 110 144 120 158 124 172" fill="none" stroke="#2d5478" stroke-width="3.8" />',
    '  <!-- 携える荷物（丸い包みと結び輪） -->',
    '  <ellipse cx="70" cy="104" rx="26" ry="32" fill="#fae39e" stroke="#3a332c" stroke-width="5" />',
    '  <path d="M 52 88 C 62 80 78 80 88 88" fill="none" stroke="#e8b84b" stroke-width="4" />',
    '  <path d="M 56 118 C 66 126 78 126 86 118" fill="none" stroke="#b58524" stroke-width="4" />',
    '  <ellipse cx="70" cy="96" rx="10" ry="8" fill="#fdfaf3" stroke="#3a332c" stroke-width="3.6" />',
    '  <!-- 肩にかける紐 -->',
    '  <path d="M 74 76 C 88 64 102 58 112 52" fill="none" stroke="#9e6d43" stroke-width="4.8" />',
    '  <!-- 踏み出す足 -->',
    '  <path d="M 120 148 C 134 154 148 162 156 172 C 162 180 152 188 142 182 C 132 174 122 164 112 156" fill="#f4dec2" stroke="#3a332c" stroke-width="4.8" />',
    '  <!-- 前へ進む気配 -->',
    '  <path d="M 152 64 C 164 62 174 68 180 76" fill="none" stroke="#68a365" stroke-width="4" />',
    '  <path d="M 148 48 C 156 44 164 46 170 50" fill="none" stroke="#68a365" stroke-width="3.6" />',
    '  ' + sparkle(152, 98, 4.2),
    '</g>'
  ].join('');

  /* =========================================================
     衣 — 甲骨文「衣」: 胸元を合わせた上着（襟の∧と広い袖・裾）
     ========================================================= */
  var KOROMO_SVG = [
    '<g stroke-linecap="round" stroke-linejoin="round">',
    '  <!-- 後ろ襟と肩の山 -->',
    '  <path d="M 100 16 C 108 22 114 32 118 42 C 132 52 152 58 168 66 C 180 72 184 90 176 102 C 168 114 152 108 144 96 C 136 86 126 80 116 78 L 84 78 C 74 80 64 86 56 96 C 48 108 32 114 24 102 C 16 90 20 72 32 66 C 48 58 68 52 82 42 C 86 32 92 22 100 16 Z" fill="#4d7ea8" stroke="#3a332c" stroke-width="5" />',
    '  <path d="M 84 40 C 68 52 48 60 36 68 M 116 40 C 132 52 152 60 164 68" fill="none" stroke="#9fc3e0" stroke-width="4.2" />',
    '  <!-- 左右の広い袖の内側 -->',
    '  <path d="M 34 88 C 44 96 54 96 62 88 M 166 88 C 156 96 146 96 138 88" fill="none" stroke="#2d5478" stroke-width="4" />',
    '  <!-- 合わせた襟（白い内側） -->',
    '  <path d="M 100 28 L 78 58 L 92 70 L 100 58 L 108 70 L 122 58 Z" fill="#fff6e8" stroke="#3a332c" stroke-width="4.4" />',
    '  <path d="M 100 26 L 84 52 M 100 26 L 116 52" fill="none" stroke="#3a332c" stroke-width="4.6" />',
    '  <!-- 胴の部分 -->',
    '  <path d="M 70 74 C 66 100 64 140 66 172 C 80 182 120 182 134 172 C 136 140 134 100 130 74 L 116 78 C 118 108 118 138 114 164 L 86 164 C 82 138 82 108 84 78 Z" fill="#4d7ea8" stroke="#3a332c" stroke-width="5" />',
    '  <path d="M 90 90 C 88 118 88 146 90 166 M 110 90 C 112 118 112 146 110 166" fill="none" stroke="#2d5478" stroke-width="3.8" />',
    '  <!-- 帯（金） -->',
    '  <path d="M 66 116 C 86 122 114 122 134 116 L 134 132 C 114 138 86 138 66 132 Z" fill="#e8b84b" stroke="#3a332c" stroke-width="4.6" />',
    '  <path d="M 98 124 L 102 124 L 102 136 L 98 136 Z" fill="#b58524" stroke="#3a332c" stroke-width="3.2" />',
    '  <!-- 裾の模様 -->',
    '  <path d="M 68 166 C 86 176 114 176 132 166" fill="none" stroke="#9fc3e0" stroke-width="4" />',
    '  <circle cx="84" cy="156" r="3" fill="#fae39e" stroke="#3a332c" stroke-width="2.4" />',
    '  <circle cx="100" cy="160" r="3" fill="#fae39e" stroke="#3a332c" stroke-width="2.4" />',
    '  <circle cx="116" cy="156" r="3" fill="#fae39e" stroke="#3a332c" stroke-width="2.4" />',
    '  ' + sparkle(32, 104, 4),
    '  ' + sparkle(170, 108, 4),
    '</g>'
  ].join('');

  /* =========================================================
     位 — 甲骨文「位」: 左に立つ人（亻）、右に地の上に立つ人と台（立）
     ========================================================= */
  var KURAI_SVG = [
    '<g stroke-linecap="round" stroke-linejoin="round">',
    '  <!-- 大地: 両足を踏ん張る地面の線 -->',
    '  <path d="M 40 152 C 70 157 108 162 148 164 C 151 165 150 170 145 170 C 108 168 70 164 40 158 C 39 156 39 152 40 152 Z" fill="#9e6d43" stroke="#3a332c" stroke-width="4.6"/>',
    '  <path d="M 52 158 C 76 162 108 166 136 168" fill="none" stroke="#d4ab82" stroke-width="3.2"/>',
    '  <!-- 立: まっすぐ立つ人 -->',
    '  <path d="M 88 38 C 92 39 95 43 96 48 L 84 48 C 85 43 86 40 88 38 Z" fill="#5a4636" stroke="#3a332c" stroke-width="3.6"/>',
    '  <circle cx="91" cy="58" r="15" fill="#f4dec2" stroke="#3a332c" stroke-width="4.6"/>',
    '  <path d="M 78 52 C 80 43 90 39 98 43 C 104 46 104 52 103 56 C 97 50 88 50 84 54 C 82 57 77 56 78 52 Z" fill="#5a4636" stroke="#3a332c" stroke-width="3.4"/>',
    '  <circle cx="86" cy="59" r="2.2" fill="#3a332c"/>',
    '  <circle cx="97" cy="59" r="2.2" fill="#3a332c"/>',
    '  <path d="M 88 65 C 91 67 94 67 97 65" fill="none" stroke="#3a332c" stroke-width="2.8"/>',
    '  <!-- 黄の上衣と左右にのばした腕 -->',
    '  <path d="M 82 68 C 70 82 58 102 46 121 C 43 127 50 131 54 125 C 66 108 79 92 90 82 Z" fill="#e8b84b" stroke="#3a332c" stroke-width="4.4"/>',
    '  <path d="M 100 68 C 112 82 123 100 132 118 C 135 124 142 121 139 114 C 131 96 119 78 107 66 Z" fill="#e8b84b" stroke="#3a332c" stroke-width="4.4"/>',
    '  <path d="M 80 68 C 72 80 72 94 78 106 L 107 106 C 113 94 113 80 105 68 C 97 64 88 64 80 68 Z" fill="#e8b84b" stroke="#3a332c" stroke-width="4.8"/>',
    '  <!-- 両足 -->',
    '  <path d="M 79 104 C 75 120 72 138 73 152 L 85 153 C 85 137 88 120 92 106 Z" fill="#4d7ea8" stroke="#3a332c" stroke-width="4.4"/>',
    '  <path d="M 99 104 C 101 122 103 140 103 155 L 115 156 C 114 138 111 120 107 106 Z" fill="#4d7ea8" stroke="#3a332c" stroke-width="4.4"/>',
    '  <path d="M 72 150 C 68 156 70 162 78 163 L 91 163 C 94 160 93 153 85 152 Z" fill="#2d5478" stroke="#3a332c" stroke-width="4"/>',
    '  <path d="M 102 153 C 100 160 103 167 112 168 L 122 167 C 125 163 123 156 115 155 Z" fill="#2d5478" stroke="#3a332c" stroke-width="4"/>',
    '  ' + sparkle(62, 92, 3.4),
    '  ' + sparkle(130, 140, 3.2),
    '</g>'
  ].join('');

  /* =========================================================
     茨 — 小篆「茨」: 上に草（艹）、下に次（くさび形のとげ）
     ========================================================= */
  var IBARA_SVG = [
    '<g stroke-linecap="round" stroke-linejoin="round">',
    '  <!-- 艹: 上の二つの草叢 -->',
    '  <path d="M 62 66 C 58 46 56 30 58 20 C 68 28 74 44 74 64" fill="#68a365" stroke="#3a332c" stroke-width="4.8" />',
    '  <path d="M 74 64 C 78 44 86 30 96 22 C 94 38 88 52 84 66" fill="#b5dcb0" stroke="#3a332c" stroke-width="4.4" />',
    '  <path d="M 122 64 C 120 44 124 28 132 18 C 140 30 142 46 138 64" fill="#68a365" stroke="#3a332c" stroke-width="4.8" />',
    '  <path d="M 138 64 C 146 46 156 36 168 32 C 162 46 152 58 144 68" fill="#b5dcb0" stroke="#3a332c" stroke-width="4.4" />',
    '  <!-- 十字のつる（左の冫） -->',
    '  <path d="M 44 84 C 66 88 88 96 104 108" fill="none" stroke="#6b4527" stroke-width="5" />',
    '  <path d="M 54 118 C 74 122 92 130 106 140" fill="none" stroke="#6b4527" stroke-width="5" />',
    '  <!-- とげのある枝（右の欠） -->',
    '  <path d="M 104 108 C 128 108 152 120 166 140 C 176 156 172 176 158 184 C 146 190 132 182 134 168 C 136 156 128 146 114 140 C 106 136 102 130 100 122 Z" fill="#9e6d43" stroke="#3a332c" stroke-width="4.8" />',
    '  <path d="M 118 104 L 128 86 L 134 110 Z" fill="#d4ab82" stroke="#3a332c" stroke-width="3.6" />',
    '  <path d="M 146 122 L 162 112 L 156 134 Z" fill="#d4ab82" stroke="#3a332c" stroke-width="3.6" />',
    '  <path d="M 152 150 L 170 152 L 154 162 Z" fill="#d4ab82" stroke="#3a332c" stroke-width="3.6" />',
    '  <path d="M 128 162 L 118 176 L 138 172 Z" fill="#d4ab82" stroke="#3a332c" stroke-width="3.6" />',
    '  <!-- 赤い実 -->',
    '  <circle cx="118" cy="124" r="9" fill="#e36846" stroke="#3a332c" stroke-width="3.8" />',
    '  <circle cx="138" cy="146" r="8" fill="#e36846" stroke="#3a332c" stroke-width="3.8" />',
    '  <circle cx="115" cy="126" r="2.4" fill="#f8b195" />',
    '  <!-- 地面の土 -->',
    '  <path d="M 30 176 C 50 168 72 170 88 176 C 70 186 46 186 30 176 Z" fill="#9e6d43" stroke="#3a332c" stroke-width="4.4" />',
    '  ' + sparkle(96, 40, 4.2),
    '  ' + sparkle(164, 96, 4),
    '</g>'
  ].join('');

  /* =========================================================
     印 — 甲骨文「印」: 手で封泥の上から印を押さえつける形
     ========================================================= */
  var IN_SVG = [
    '<g stroke-linecap="round" stroke-linejoin="round">',
    '  <!-- 押さえる腕（左上から伸びる藍の袖） -->',
    '  <path d="M 20 22 C 42 18 64 30 78 50 C 86 62 82 78 70 84 C 56 88 42 80 38 66 C 34 52 22 44 18 38 Z" fill="#4d7ea8" stroke="#3a332c" stroke-width="5" />',
    '  <path d="M 28 30 C 46 32 62 44 70 58" fill="none" stroke="#9fc3e0" stroke-width="4" />',
    '  <!-- 印の取っ手をにぎる手 -->',
    '  <ellipse cx="84" cy="78" rx="20" ry="17" fill="#f4dec2" stroke="#3a332c" stroke-width="4.8" transform="rotate(-24 84 78)" />',
    '  <path d="M 70 74 C 76 66 86 62 94 64 M 68 84 C 76 78 86 74 94 76 M 74 92 C 82 86 90 82 98 84" fill="none" stroke="#3a332c" stroke-width="3.6" />',
    '  <path d="M 96 66 C 106 64 114 70 114 80" fill="#f4dec2" stroke="#3a332c" stroke-width="4.4" />',
    '  <!-- 印（印章）: 金の取っ手と土の印面 -->',
    '  <path d="M 96 72 L 124 86 L 116 108 L 88 94 Z" fill="#e8b84b" stroke="#3a332c" stroke-width="4.8" />',
    '  <path d="M 86 96 L 118 110 L 104 148 L 72 134 Z" fill="#d4ab82" stroke="#3a332c" stroke-width="5" />',
    '  <path d="M 84 106 L 108 116 L 100 136 L 76 126 Z" fill="#fae39e" stroke="#3a332c" stroke-width="3.8" />',
    '  <path d="M 88 114 L 100 130 M 98 116 L 86 126" fill="none" stroke="#b58524" stroke-width="3.6" />',
    '  <!-- 封泥（岩色の板） -->',
    '  <path d="M 36 154 C 58 138 134 136 168 150 C 180 156 180 174 166 180 C 132 190 64 190 36 180 C 24 174 26 160 36 154 Z" fill="#cbd4db" stroke="#3a332c" stroke-width="5" />',
    '  <path d="M 52 162 C 80 154 126 152 156 160" fill="none" stroke="#8e9aa3" stroke-width="3.8" />',
    '  <!-- 押された朱のしるし -->',
    '  <rect x="122" y="162" width="28" height="18" rx="4" fill="#e36846" stroke="#3a332c" stroke-width="4" />',
    '  <path d="M 130 168 L 142 172 M 138 166 L 134 176" fill="none" stroke="#b34224" stroke-width="3" />',
    '  <!-- ひざまずく人（右下で封泥を支える） -->',
    '  <circle cx="160" cy="108" r="13" fill="#f4dec2" stroke="#3a332c" stroke-width="4.4" />',
    '  <path d="M 148 106 C 150 96 160 92 168 96 C 174 100 174 108 172 112 C 166 104 158 104 154 112 C 152 116 148 112 148 106 Z" fill="#5a4636" stroke="#3a332c" stroke-width="3.2" />',
    '  <path d="M 142 122 C 152 116 170 116 178 126 C 182 140 174 152 162 154 L 146 152 C 136 144 136 130 142 122 Z" fill="#9fc3e0" stroke="#3a332c" stroke-width="4.6" />',
    '  ' + sparkle(44, 104, 4),
    '  ' + sparkle(178, 96, 4.2),
    '</g>'
  ].join('');

  /* =========================================================
     英 — 部品古文字「英」: 上に草（艹）、中央に大きな花（央）
     ========================================================= */
  var EI_SVG = [
    '<g stroke-linecap="round" stroke-linejoin="round">',
    '  <!-- 艹: 上の草葉 -->',
    '  <path d="M 58 56 C 54 40 54 26 58 16 C 66 26 70 40 70 54" fill="#68a365" stroke="#3a332c" stroke-width="4.8" />',
    '  <path d="M 72 54 C 78 38 88 28 98 22 C 94 36 86 48 80 56" fill="#b5dcb0" stroke="#3a332c" stroke-width="4.4" />',
    '  <path d="M 122 56 C 120 40 124 26 132 16 C 140 28 142 42 138 56" fill="#68a365" stroke="#3a332c" stroke-width="4.8" />',
    '  <path d="M 138 56 C 146 40 156 32 168 28 C 162 42 152 52 144 60" fill="#b5dcb0" stroke="#3a332c" stroke-width="4.4" />',
    '  <!-- 中央の花（央） -->',
    '  <path d="M 100 60 C 88 82 88 104 100 118 C 112 104 112 82 100 60 Z" fill="#fad0d0" stroke="#3a332c" stroke-width="4.6" />',
    '  <path d="M 62 84 C 80 76 102 82 112 96 C 96 106 74 100 62 84 Z" fill="#fad0d0" stroke="#3a332c" stroke-width="4.6" />',
    '  <path d="M 138 84 C 120 76 98 82 88 96 C 104 106 126 100 138 84 Z" fill="#fad0d0" stroke="#3a332c" stroke-width="4.6" />',
    '  <circle cx="100" cy="90" r="18" fill="#e88c8c" stroke="#3a332c" stroke-width="4.8" />',
    '  <circle cx="100" cy="90" r="8" fill="#e8b84b" stroke="#3a332c" stroke-width="3.6" />',
    '  <!-- 茎と葉（大の脚） -->',
    '  <path d="M 100 108 C 98 130 98 152 100 174" fill="none" stroke="#3f7340" stroke-width="5.4" />',
    '  <path d="M 96 130 C 76 132 58 142 46 158 C 68 162 88 152 98 140 Z" fill="#68a365" stroke="#3a332c" stroke-width="4.8" />',
    '  <path d="M 104 130 C 124 132 142 142 154 158 C 132 162 112 152 102 140 Z" fill="#68a365" stroke="#3a332c" stroke-width="4.8" />',
    '  <path d="M 52 154 C 68 148 82 144 94 138 M 148 154 C 132 148 118 144 106 138" fill="none" stroke="#b5dcb0" stroke-width="3.6" />',
    '  <!-- 土の根元 -->',
    '  <path d="M 64 176 C 82 184 118 184 136 176 C 118 168 82 168 64 176 Z" fill="#9e6d43" stroke="#3a332c" stroke-width="4.4" />',
    '  ' + sparkle(40, 88, 4.2),
    '  ' + sparkle(160, 92, 4.2),
    '  ' + sparkle(100, 44, 3.8),
    '</g>'
  ].join('');

  /* =========================================================
     栄 — 小篆「榮」: 上に二つの火（𤇾）、下に木
     ========================================================= */
  var SAKAE_SVG = [
    '<g stroke-linecap="round" stroke-linejoin="round">',
    '  <!-- 左の火 -->',
    '  <path d="M 52 30 C 58 40 70 44 74 58 C 78 74 64 86 50 82 C 36 78 32 62 40 50 C 46 42 48 36 52 30 Z" fill="#e36846" stroke="#3a332c" stroke-width="4.8" />',
    '  <path d="M 54 50 C 58 58 62 64 60 72 C 56 78 48 76 48 68 C 48 62 52 58 54 50 Z" fill="#fae39e" stroke="#3a332c" stroke-width="3.4" />',
    '  <!-- 右の火 -->',
    '  <path d="M 148 30 C 142 40 130 44 126 58 C 122 74 136 86 150 82 C 164 78 168 62 160 50 C 154 42 152 36 148 30 Z" fill="#e36846" stroke="#3a332c" stroke-width="4.8" />',
    '  <path d="M 146 50 C 142 58 138 64 140 72 C 144 78 152 76 152 68 C 152 62 148 58 146 50 Z" fill="#fae39e" stroke="#3a332c" stroke-width="3.4" />',
    '  <!-- 燃え上がる覆い（冖） -->',
    '  <path d="M 30 92 C 52 84 80 80 100 80 C 120 80 148 84 170 92 C 180 96 176 108 164 106 C 142 100 120 98 100 98 C 80 98 58 100 36 106 C 24 108 20 96 30 92 Z" fill="#e8b84b" stroke="#3a332c" stroke-width="5" />',
    '  <path d="M 48 96 C 68 90 86 88 100 88 C 114 88 132 90 152 96" fill="none" stroke="#fae39e" stroke-width="4" />',
    '  <!-- 木: 太い幹と枝 -->',
    '  <path d="M 100 98 C 104 120 104 150 100 176 C 108 180 118 178 120 172 C 116 148 116 120 118 100" fill="#9e6d43" stroke="#3a332c" stroke-width="4.8" />',
    '  <path d="M 100 104 C 82 104 64 112 50 124 C 68 130 88 122 100 114 Z" fill="#68a365" stroke="#3a332c" stroke-width="4.8" />',
    '  <path d="M 118 104 C 136 104 154 112 168 124 C 150 130 130 122 118 114 Z" fill="#68a365" stroke="#3a332c" stroke-width="4.8" />',
    '  <path d="M 70 176 C 86 168 112 168 130 176 C 112 186 88 186 70 176 Z" fill="#6b4527" stroke="#3a332c" stroke-width="4.6" />',
    '  <path d="M 108 124 C 110 140 110 156 106 168" fill="none" stroke="#6b4527" stroke-width="3.6" />',
    '  ' + sparkle(100, 30, 4.6),
    '  ' + sparkle(34, 130, 4),
    '  ' + sparkle(170, 148, 4.2),
    '</g>'
  ].join('');

  /* =========================================================
     媛 — 部品古文字「媛」: 左に女、右に爰（引いて助ける手）
     ========================================================= */
  var EN_SVG = [
    '<g stroke-linecap="round" stroke-linejoin="round">',
    '  <!-- 女: 長い黒長い黒髪をなびかせた姫 -->',
    '  <path d="M 44 42 C 32 60 28 90 32 120 C 34 136 48 140 54 126 C 58 106 56 78 64 58 Z" fill="#3a332c" stroke="#3a332c" stroke-width="4" />',
    '  <circle cx="64" cy="46" r="16" fill="#f4dec2" stroke="#3a332c" stroke-width="4.8" />',
    '  <path d="M 48 44 C 48 28 66 22 76 30 C 84 36 82 48 80 54 C 72 42 60 40 54 50 C 52 56 46 52 48 44 Z" fill="#3a332c" stroke="#3a332c" stroke-width="3.2" />',
    '  <circle cx="60" cy="48" r="2.4" fill="#3a332c" />',
    '  <circle cx="72" cy="48" r="2.4" fill="#3a332c" />',
    '  <path d="M 62 56 C 66 59 70 59 73 56" fill="none" stroke="#c45c5c" stroke-width="3" />',
    '  <!-- 着物（桃）と白い襟 -->',
    '  <path d="M 48 66 C 58 60 76 60 86 68 C 94 84 96 110 98 138 L 86 180 L 44 180 L 30 138 C 30 110 36 82 48 66 Z" fill="#e88c8c" stroke="#3a332c" stroke-width="5" />',
    '  <path d="M 30 76 C 20 86 16 102 18 118 C 28 126 42 122 48 112 C 46 98 48 84 52 74 Z" fill="#fad0d0" stroke="#3a332c" stroke-width="4.6" />',
    '  <path d="M 86 72 C 98 82 104 98 102 114 C 92 122 80 118 74 108 C 76 94 74 82 70 72 Z" fill="#fad0d0" stroke="#3a332c" stroke-width="4.6" />',
    '  <path d="M 64 66 L 50 94 L 62 106 L 68 92 L 74 106 L 86 92 L 74 66 Z" fill="#fff6e8" stroke="#3a332c" stroke-width="4.2" />',
    '  <path d="M 64 104 C 60 124 58 150 60 176" fill="none" stroke="#c45c5c" stroke-width="3.8" />',
    '  <path d="M 38 124 C 54 130 76 130 92 124 L 92 140 C 76 146 54 146 38 140 Z" fill="#e8b84b" stroke="#3a332c" stroke-width="4.4" />',
    '  <path d="M 62 132 L 70 132 L 70 146 L 62 146 Z" fill="#b58524" stroke="#3a332c" stroke-width="3.2" />',
    '  <!-- 爰: 右から差し伸べる優しい手 -->',
    '  <path d="M 178 26 C 188 38 186 54 174 64 C 162 74 144 76 132 68 C 124 60 128 46 140 44 C 152 42 160 36 162 26 Z" fill="#4d7ea8" stroke="#3a332c" stroke-width="4.8" />',
    '  <path d="M 132 68 C 120 84 116 104 122 122 C 128 138 144 146 156 142 C 158 130 152 116 144 108 C 138 98 140 86 148 78 Z" fill="#9fc3e0" stroke="#3a332c" stroke-width="4.8" />',
    '  <path d="M 128 96 C 122 108 122 122 128 132" fill="none" stroke="#4d7ea8" stroke-width="4" />',
    '  <ellipse cx="160" cy="80" rx="16" ry="18" fill="#f4dec2" stroke="#3a332c" stroke-width="4.6" />',
    '  <path d="M 150 72 C 156 68 164 68 170 72 M 148 82 C 154 78 164 78 172 82 M 150 92 C 156 88 164 88 170 92" fill="none" stroke="#3a332c" stroke-width="3.2" />',
    '  <!-- 手に添えた桃の花 -->',
    '  <circle cx="178" cy="46" r="11" fill="#fad0d0" stroke="#3a332c" stroke-width="4" />',
    '  <circle cx="178" cy="46" r="4" fill="#e8b84b" stroke="#3a332c" stroke-width="2.8" />',
    '  <path d="M 178 46 C 176 38 170 34 164 34" fill="none" stroke="#3f7340" stroke-width="4" />',
    '  ' + sparkle(98, 34, 4.2),
    '  ' + sparkle(118, 166, 4),
    '  ' + sparkle(178, 116, 3.8),
    '</g>'
  ].join('');

  /* =========================================================
     塩 — 小篆「鹽」: 上に鹵と監（人が器をのぞく）、下に皿
     ========================================================= */
  var SHIO_SVG = [
    '<g stroke-linecap="round" stroke-linejoin="round">',
    '  <!-- 鹵: 左上の塩つぼ -->',
    '  <path d="M 28 46 C 28 36 38 30 50 30 C 62 30 70 38 70 48 L 70 88 C 70 96 60 100 50 100 C 38 100 28 94 28 86 Z" fill="#9e6d43" stroke="#3a332c" stroke-width="4.8" />',
    '  <path d="M 36 48 C 42 42 58 42 62 48" fill="none" stroke="#d4ab82" stroke-width="3.8" />',
    '  <path d="M 40 58 L 58 58 M 40 70 L 58 70 M 40 82 L 58 82" fill="none" stroke="#6b4527" stroke-width="3.6" />',
    '  <path d="M 42 30 C 42 22 46 16 52 12 C 56 18 58 24 58 30" fill="#fff6e8" stroke="#3a332c" stroke-width="4" />',
    '  <!-- 監: 右上で見下ろす人 -->',
    '  <circle cx="112" cy="48" r="15" fill="#f4dec2" stroke="#3a332c" stroke-width="4.8" />',
    '  <path d="M 98 44 C 100 32 112 28 122 32 C 128 36 128 44 126 50 C 120 42 110 42 106 50 C 104 54 98 52 98 44 Z" fill="#5a4636" stroke="#3a332c" stroke-width="3.4" />',
    '  <circle cx="106" cy="50" r="2.2" fill="#3a332c" />',
    '  <circle cx="118" cy="50" r="2.2" fill="#3a332c" />',
    '  <path d="M 108 57 C 112 59 116 59 118 57" fill="none" stroke="#3a332c" stroke-width="3" />',
    '  <path d="M 106 62 C 92 68 84 82 86 96 C 96 104 132 104 142 96 C 142 82 130 68 118 62 Z" fill="#5fa8cc" stroke="#3a332c" stroke-width="4.8" />',
    '  <path d="M 94 80 C 102 74 110 72 118 74 C 126 76 132 82 136 88" fill="none" stroke="#bce2f2" stroke-width="4" />',
    '  <ellipse cx="112" cy="96" rx="26" ry="9" fill="#8e9aa3" stroke="#3a332c" stroke-width="4.6" />',
    '  <!-- 皿: 下の大きな受け皿 -->',
    '  <path d="M 22 142 C 46 134 154 134 178 142 C 186 146 184 158 172 158 L 164 158 L 158 176 L 42 176 L 36 158 L 28 158 C 16 158 14 146 22 142 Z" fill="#8e9aa3" stroke="#3a332c" stroke-width="5" />',
    '  <path d="M 34 148 C 60 142 140 142 166 148" fill="none" stroke="#cbd4db" stroke-width="4" />',
    '  <!-- 盛られた塩の山 -->',
    '  <path d="M 48 142 C 66 118 86 112 100 112 C 114 112 134 118 152 142 Z" fill="#fff6e8" stroke="#3a332c" stroke-width="4.8" />',
    '  <path d="M 68 132 C 82 122 118 122 132 132" fill="none" stroke="#d6b692" stroke-width="3.8" />',
    '  <path d="M 60 176 L 140 176" fill="none" stroke="#5d6870" stroke-width="3.8" />',
    '  <!-- きらめく塩の粒 -->',
    '  ' + sparkle(38, 118, 4.2),
    '  ' + sparkle(164, 112, 4.4),
    '  ' + sparkle(150, 130, 3.6),
    '  ' + sparkle(100, 94, 4.2),
    '</g>'
  ].join('');

  /* =========================================================
     岡 — 部品古文字「岡」: 外側のアーチ（冂）、上に八と一、中に山
     ========================================================= */
  var OKA_SVG = [
    '<g stroke-linecap="round" stroke-linejoin="round">',
    '  <!-- 冂: 太い木のアーチ枠 -->',
    '  <path d="M 24 172 L 24 58 C 24 30 56 16 100 16 C 144 16 176 30 176 58 L 176 172 C 176 182 158 182 158 172 L 158 60 C 158 42 134 34 100 34 C 66 34 42 42 42 60 L 42 172 C 42 182 24 182 24 172 Z" fill="#9e6d43" stroke="#3a332c" stroke-width="5.2" />',
    '  <path d="M 32 56 C 32 34 62 24 100 24 C 138 24 168 34 168 56" fill="none" stroke="#d4ab82" stroke-width="4" />',
    '  <path d="M 34 164 L 34 72 M 166 164 L 166 72" fill="none" stroke="#6b4527" stroke-width="3.6" />',
    '  <!-- 内側の空（水色） -->',
    '  <path d="M 44 170 L 44 62 C 44 46 68 38 100 38 C 132 38 156 46 156 62 L 156 170 Z" fill="#bce2f2" stroke="#3a332c" stroke-width="4" />',
    '  <!-- 八: 空を飛ぶ二羽の鳥 -->',
    '  <path d="M 74 66 C 82 58 90 54 100 52 C 92 62 84 68 74 70 Z" fill="#4d7ea8" stroke="#3a332c" stroke-width="3.8" />',
    '  <path d="M 126 66 C 118 58 110 54 100 52 C 108 62 116 68 126 70 Z" fill="#4d7ea8" stroke="#3a332c" stroke-width="3.8" />',
    '  <!-- 一: 横にたなびく雲 -->',
    '  <path d="M 54 84 C 78 76 122 76 146 84 C 150 88 148 94 140 92 C 118 88 82 88 60 92 C 52 94 50 88 54 84 Z" fill="#fdfaf3" stroke="#3a332c" stroke-width="4" />',
    '  <!-- 山: 三つの峰（葉の緑） -->',
    '  <path d="M 46 170 L 76 104 L 88 122 L 100 92 L 114 122 L 126 104 L 154 170 Z" fill="#68a365" stroke="#3a332c" stroke-width="5" />',
    '  <path d="M 76 104 L 86 148 L 58 170 Z" fill="#3f7340" stroke="#3a332c" stroke-width="3.6" />',
    '  <path d="M 100 92 L 106 136 L 114 122 Z" fill="#b5dcb0" stroke="#3a332c" stroke-width="3.4" />',
    '  <path d="M 126 104 L 146 166 L 138 152 Z" fill="#b5dcb0" stroke="#3a332c" stroke-width="3.4" />',
    '  <!-- 山の上の白い雪 -->',
    '  <path d="M 92 108 L 100 94 L 108 108 L 102 104 L 98 108 Z" fill="#fff6e8" stroke="#3a332c" stroke-width="3.2" />',
    '  ' + sparkle(64, 44, 4.2),
    '  ' + sparkle(142, 58, 3.8),
    '</g>'
  ].join('');

  /* =========================================================
     億 — 小篆「億」: 左に人（亻）、右に意（音＋心）
     ========================================================= */
  var OKU_SVG = [
    '<g stroke-linecap="round" stroke-linejoin="round">',
    '  <!-- 亻: 左に立って想いをはせる人 -->',
    '  <circle cx="52" cy="44" r="16" fill="#f4dec2" stroke="#3a332c" stroke-width="4.8" />',
    '  <path d="M 38 40 C 40 28 52 24 62 28 C 68 32 68 40 66 46 C 60 38 50 38 46 46 C 44 50 38 48 38 40 Z" fill="#5a4636" stroke="#3a332c" stroke-width="3.4" />',
    '  <circle cx="46" cy="46" r="2.2" fill="#3a332c" />',
    '  <circle cx="58" cy="46" r="2.2" fill="#3a332c" />',
    '  <path d="M 48 54 C 52 56 56 56 58 54" fill="none" stroke="#3a332c" stroke-width="3" />',
    '  <path d="M 34 74 C 44 64 62 64 72 76 C 80 90 76 110 66 124 C 62 146 62 164 64 180 L 40 180 C 42 162 42 142 40 124 C 32 106 30 88 34 74 Z" fill="#4d7ea8" stroke="#3a332c" stroke-width="5" />',
    '  <path d="M 64 80 C 82 84 92 94 94 108 C 94 120 84 128 72 124" fill="#9fc3e0" stroke="#3a332c" stroke-width="4.6" />',
    '  <path d="M 44 96 C 50 112 50 138 48 166" fill="none" stroke="#2d5478" stroke-width="3.8" />',
    '  <!-- 音: 金の鈴と響き -->',
    '  <path d="M 112 24 C 116 34 122 40 132 40 C 142 40 148 34 152 24" fill="none" stroke="#3a332c" stroke-width="5" />',
    '  <path d="M 108 46 C 108 40 116 36 132 36 C 148 36 156 40 156 46 L 152 80 C 144 86 120 86 112 80 Z" fill="#e8b84b" stroke="#3a332c" stroke-width="4.8" />',
    '  <path d="M 124 48 C 126 58 126 68 124 76 M 140 48 C 142 58 142 68 140 76" fill="none" stroke="#fae39e" stroke-width="3.8" />',
    '  <path d="M 100 68 C 94 66 90 62 90 56 M 164 68 C 170 66 174 62 174 56" fill="none" stroke="#e36846" stroke-width="4" />',
    '  <!-- 心: 大きなこころ -->',
    '  <path d="M 132 116 C 122 102 100 98 94 116 C 88 138 114 156 132 170 C 150 156 176 138 170 116 C 164 98 142 102 132 116 Z" fill="#e88c8c" stroke="#3a332c" stroke-width="5" />',
    '  <path d="M 116 116 C 108 108 100 112 102 122 C 104 132 116 140 124 146" fill="none" stroke="#fad0d0" stroke-width="4" />',
    '  <path d="M 148 110 C 154 104 162 104 166 108" fill="none" stroke="#fdfaf3" stroke-width="4" />',
    '  <!-- 無数の想い（星） -->',
    '  ' + sparkle(132, 96, 4.4),
    '  ' + sparkle(94, 140, 4),
    '  ' + sparkle(174, 144, 4.2),
    '  ' + sparkle(100, 170, 3.8),
    '  ' + sparkle(176, 46, 4),
    '</g>'
  ].join('');

  /* =========================================================
     加 — 金文「加」: 左に力を加える腕、下に口（言葉）
     ========================================================= */
  var KUWA_SVG = [
    '<g stroke-linecap="round" stroke-linejoin="round">',
    '  <!-- 力: 左から伸びる力こぶの腕 -->',
    '  <path d="M 18 84 C 34 62 62 46 92 36 C 112 30 132 26 150 22 C 158 20 164 30 158 38 C 142 48 124 54 106 60 C 96 78 86 94 74 106 C 66 114 54 112 44 110 C 30 108 16 100 18 84 Z" fill="#f4dec2" stroke="#3a332c" stroke-width="5.2" />',
    '  <path d="M 40 78 C 60 62 84 52 110 46" fill="none" stroke="#d6b692" stroke-width="4" />',
    '  <path d="M 66 64 C 58 74 50 84 42 90" fill="none" stroke="#d6b692" stroke-width="3.8" />',
    '  <!-- 力の握りこぶし（右の先） -->',
    '  <path d="M 146 22 C 158 18 172 24 176 38 C 178 50 170 58 158 56 C 148 54 142 44 142 34 Z" fill="#f8b195" stroke="#3a332c" stroke-width="4.8" />',
    '  <path d="M 154 32 C 160 30 166 32 170 36 M 152 42 C 160 40 166 42 170 46" fill="none" stroke="#3a332c" stroke-width="3.2" />',
    '  <!-- 力のちから線 -->',
    '  <path d="M 26 60 C 30 50 36 44 44 40" fill="none" stroke="#e36846" stroke-width="4.2" />',
    '  <path d="M 52 48 C 58 44 66 40 74 38" fill="none" stroke="#e8b84b" stroke-width="4" />',
    '  <!-- 口: 下の大きな口（言葉） -->',
    '  <path d="M 56 118 C 82 108 124 108 150 118 C 164 124 168 146 158 160 C 134 174 72 174 48 160 C 38 146 42 124 56 118 Z" fill="#e36846" stroke="#3a332c" stroke-width="5.2" />',
    '  <path d="M 66 124 C 88 118 118 118 140 124 C 146 136 146 144 140 152 C 118 158 88 158 66 152 C 60 144 60 132 66 124 Z" fill="#b34224" stroke="#3a332c" stroke-width="4" />',
    '  <!-- 歯と舌 -->',
    '  <path d="M 74 122 L 128 122 L 126 134 L 76 134 Z" fill="#fff6e8" stroke="#3a332c" stroke-width="3.6" />',
    '  <path d="M 92 142 C 98 136 112 136 118 142 C 114 152 96 152 92 142 Z" fill="#f8b195" stroke="#3a332c" stroke-width="3.6" />',
    '  <!-- かける言葉の響き -->',
    '  <path d="M 110 90 C 118 86 126 84 134 84 M 116 102 C 126 98 136 96 146 96" fill="none" stroke="#5fa8cc" stroke-width="4" />',
    '  ' + sparkle(30, 132, 4),
    '  ' + sparkle(174, 132, 4.2),
    '</g>'
  ].join('');

  /* =========================================================
     果 — 甲骨文「果」: 木の上に三つの丸い実
     ========================================================= */
  var KUDAMONO_SVG = [
    '<g stroke-linecap="round" stroke-linejoin="round">',
    '  <!-- 木: 太い幹と三本の枝 -->',
    '  <path d="M 100 178 C 98 156 96 136 94 118 C 88 116 80 116 74 118 C 76 108 84 102 92 100 C 90 84 88 70 92 58 C 98 70 100 84 100 98 C 114 92 132 86 148 86 C 136 98 118 102 106 102 C 102 122 104 150 108 178 Z" fill="#9e6d43" stroke="#3a332c" stroke-width="5.2" />',
    '  <path d="M 88 60 C 72 70 60 84 54 100 C 68 100 82 90 90 76 Z" fill="#68a365" stroke="#3a332c" stroke-width="4.8" />',
    '  <path d="M 112 60 C 130 70 144 82 152 96 C 138 98 122 90 112 76 Z" fill="#68a365" stroke="#3a332c" stroke-width="4.8" />',
    '  <path d="M 100 96 C 114 102 128 110 138 120 C 122 122 108 116 98 108 Z" fill="#b5dcb0" stroke="#3a332c" stroke-width="4.2" />',
    '  <!-- 根元の土 -->',
    '  <path d="M 66 176 C 82 166 118 166 134 176 C 118 188 82 188 66 176 Z" fill="#6b4527" stroke="#3a332c" stroke-width="4.8" />',
    '  <!-- 三つの丸い実（上・左・右） -->',
    '  <circle cx="100" cy="44" r="25" fill="#e36846" stroke="#3a332c" stroke-width="5.2" />',
    '  <path d="M 86 42 C 88 30 98 24 108 26" fill="none" stroke="#f8b195" stroke-width="4.2" />',
    '  <path d="M 100 18 C 100 12 104 8 110 8 C 108 14 106 18 104 20" fill="#68a365" stroke="#3a332c" stroke-width="3.6" />',
    '  <circle cx="54" cy="76" r="23" fill="#e8b84b" stroke="#3a332c" stroke-width="5.2" />',
    '  <path d="M 42 78 C 44 66 54 60 64 62" fill="none" stroke="#fae39e" stroke-width="4" />',
    '  <circle cx="146" cy="72" r="22" fill="#fad0d0" stroke="#3a332c" stroke-width="5.2" />',
    '  <path d="M 134 72 C 138 60 148 56 158 58" fill="none" stroke="#fff6e8" stroke-width="4" />',
    '  <!-- 実のへた -->',
    '  <path d="M 48 56 C 50 50 56 48 62 50 M 140 52 C 142 46 148 44 154 46" fill="none" stroke="#3f7340" stroke-width="4.4" />',
    '  ' + sparkle(30, 44, 4.2),
    '  ' + sparkle(172, 108, 4),
    '  ' + sparkle(74, 146, 3.8),
    '</g>'
  ].join('');

  /* =========================================================
     貨 — 小篆「貨」: 上に化（人が入れかわる）、下に貝（宝物の貝）
     ========================================================= */
  var KA_SVG = [
    '<g stroke-linecap="round" stroke-linejoin="round">',
    '  <!-- 化: 左の立ち人 -->',
    '  <circle cx="64" cy="34" r="14" fill="#f4dec2" stroke="#3a332c" stroke-width="4.6" />',
    '  <path d="M 52 30 C 54 20 64 16 72 20 C 78 24 78 32 76 38 C 70 30 62 30 58 38 C 56 42 52 38 52 30 Z" fill="#5a4636" stroke="#3a332c" stroke-width="3.2" />',
    '  <circle cx="59" cy="36" r="2" fill="#3a332c" />',
    '  <circle cx="69" cy="36" r="2" fill="#3a332c" />',
    '  <path d="M 44 58 C 52 50 74 50 82 60 C 86 72 80 84 70 88 L 56 88 C 46 84 40 70 44 58 Z" fill="#4d7ea8" stroke="#3a332c" stroke-width="4.8" />',
    '  <path d="M 52 86 C 48 96 48 106 52 114 M 74 86 C 78 96 78 106 74 114" fill="none" stroke="#3a332c" stroke-width="4.6" />',
    '  <!-- 化: 右のさかさ人（ひっくりかえった姿） -->',
    '  <circle cx="138" cy="46" r="14" fill="#f4dec2" stroke="#3a332c" stroke-width="4.6" />',
    '  <path d="M 126 42 C 128 32 138 28 146 32 C 152 36 152 44 150 50 C 144 42 136 42 132 50 C 130 54 126 50 126 42 Z" fill="#5a4636" stroke="#3a332c" stroke-width="3.2" />',
    '  <circle cx="133" cy="48" r="2" fill="#3a332c" />',
    '  <circle cx="143" cy="48" r="2" fill="#3a332c" />',
    '  <path d="M 118 62 C 128 54 148 54 156 64 C 160 76 154 88 144 90 L 130 90 C 120 88 114 74 118 62 Z" fill="#e88c8c" stroke="#3a332c" stroke-width="4.8" />',
    '  <path d="M 122 92 C 116 100 116 108 120 116 M 144 92 C 150 100 150 108 146 116" fill="none" stroke="#3a332c" stroke-width="4.6" />',
    '  <!-- 二人のあいだの貨幣 -->',
    '  <circle cx="100" cy="30" r="12" fill="#e8b84b" stroke="#3a332c" stroke-width="4.2" />',
    '  <rect x="96" y="26" width="8" height="8" fill="#fff6e8" stroke="#3a332c" stroke-width="2.8" />',
    '  <!-- 貝: 下の大きな宝の貝 -->',
    '  <path d="M 100 112 C 72 112 50 128 50 150 C 50 170 72 182 100 182 C 128 182 150 170 150 150 C 150 128 128 112 100 112 Z" fill="#fae39e" stroke="#3a332c" stroke-width="5.2" />',
    '  <path d="M 100 118 L 100 176" fill="none" stroke="#3a332c" stroke-width="4.6" />',
    '  <path d="M 78 124 C 68 138 66 158 74 172 M 122 124 C 132 138 134 158 126 172" fill="none" stroke="#b58524" stroke-width="4" />',
    '  <path d="M 88 128 C 80 140 80 160 88 172 M 112 128 C 120 140 120 160 112 172" fill="none" stroke="#e8b84b" stroke-width="3.6" />',
    '  <path d="M 84 182 C 82 188 86 192 92 190 L 100 186 L 108 190 C 114 192 118 188 116 182 Z" fill="#e8b84b" stroke="#3a332c" stroke-width="4.2" />',
    '  ' + sparkle(30, 132, 4.2),
    '  ' + sparkle(170, 150, 4.4),
    '</g>'
  ].join('');

  /* =========================================================
     課 — 部品古文字「課」: 左に言（ことばの板）、右に果（実る木）
     ========================================================= */
  var KA2_SVG = [
    '<g stroke-linecap="round" stroke-linejoin="round">',
    '  <!-- 言: 左の言葉の竹簡 -->',
    '  <path d="M 30 24 C 44 16 64 16 76 24 C 82 30 82 40 74 44 C 62 50 44 50 32 44 C 24 40 24 30 30 24 Z" fill="#fae39e" stroke="#3a332c" stroke-width="4.8" />',
    '  <path d="M 38 30 C 48 26 60 26 68 30 M 42 38 C 50 36 58 36 66 38" fill="none" stroke="#3a332c" stroke-width="3.4" />',
    '  <rect x="24" y="56" width="56" height="112" rx="10" fill="#fae39e" stroke="#3a332c" stroke-width="5" />',
    '  <path d="M 34 76 L 70 76 M 34 98 L 70 98 M 34 120 L 70 120 M 34 142 L 70 142" fill="none" stroke="#3a332c" stroke-width="4" />',
    '  <path d="M 40 70 L 48 82 M 46 70 L 38 82 M 58 92 L 66 104 M 64 92 L 56 104" fill="none" stroke="#b58524" stroke-width="3.2" />',
    '  <!-- 口（言の下の器） -->',
    '  <path d="M 34 154 L 70 154 L 66 170 L 38 170 Z" fill="#d4ab82" stroke="#3a332c" stroke-width="4.2" />',
    '  <!-- 果: 右の実る木 -->',
    '  <path d="M 128 180 C 126 158 126 140 124 124 C 118 122 112 122 106 124 C 108 114 116 108 124 106 C 122 92 120 78 124 66 C 130 78 132 92 132 104 C 144 98 158 94 172 94 C 162 106 148 110 136 110 C 134 130 136 154 140 180 Z" fill="#9e6d43" stroke="#3a332c" stroke-width="4.8" />',
    '  <path d="M 120 68 C 108 76 98 86 92 100 C 104 100 116 92 122 82 Z" fill="#68a365" stroke="#3a332c" stroke-width="4.2" />',
    '  <path d="M 138 62 C 152 70 162 82 168 96 C 154 98 142 88 134 76 Z" fill="#68a365" stroke="#3a332c" stroke-width="4.2" />',
    '  <path d="M 130 100 C 142 106 152 114 160 124 C 146 126 134 120 126 112 Z" fill="#b5dcb0" stroke="#3a332c" stroke-width="3.8" />',
    '  <!-- 実（三つ） -->',
    '  <circle cx="130" cy="50" r="18" fill="#e36846" stroke="#3a332c" stroke-width="4.8" />',
    '  <path d="M 121 48 C 123 38 131 34 139 36" fill="none" stroke="#f8b195" stroke-width="3.6" />',
    '  <circle cx="98" cy="74" r="15" fill="#e8b84b" stroke="#3a332c" stroke-width="4.6" />',
    '  <path d="M 90 76 C 92 68 98 64 104 66" fill="none" stroke="#fae39e" stroke-width="3.4" />',
    '  <circle cx="162" cy="76" r="15" fill="#fad0d0" stroke="#3a332c" stroke-width="4.6" />',
    '  <path d="M 154 76 C 156 68 162 64 168 66" fill="none" stroke="#fff6e8" stroke-width="3.4" />',
    '  <!-- 根元の土 -->',
    '  <path d="M 100 178 C 112 170 144 170 156 178 C 142 186 114 186 100 178 Z" fill="#6b4527" stroke="#3a332c" stroke-width="4.2" />',
    '  ' + sparkle(86, 46, 4),
    '  ' + sparkle(170, 120, 4.2),
    '</g>'
  ].join('');

  /* =========================================================
     芽 — 部品古文字「芽」: 上に草（艹）、下に牙（きばの形の新芽）
     ========================================================= */
  var ME_SVG = [
    '<g stroke-linecap="round" stroke-linejoin="round">',
    '  <!-- 艹: 上の草の芽 -->',
    '  <path d="M 60 62 C 56 46 56 32 60 22 C 68 32 72 46 72 60" fill="#68a365" stroke="#3a332c" stroke-width="4.8" />',
    '  <path d="M 74 60 C 80 44 90 34 100 28 C 96 42 88 54 82 62" fill="#b5dcb0" stroke="#3a332c" stroke-width="4.4" />',
    '  <path d="M 120 62 C 118 46 122 32 130 22 C 138 34 140 48 136 62" fill="#68a365" stroke="#3a332c" stroke-width="4.8" />',
    '  <path d="M 136 62 C 144 46 154 38 166 34 C 160 48 150 58 142 66" fill="#b5dcb0" stroke="#3a332c" stroke-width="4.4" />',
    '  <!-- 牙: 白いきばのような新芽 -->',
    '  <path d="M 116 66 C 96 72 76 82 64 98 C 54 112 54 130 66 138 C 78 146 96 142 106 132 C 112 124 114 114 112 104 C 122 110 136 112 148 108 C 156 104 158 94 152 88 C 138 84 126 78 120 70 Z" fill="#fff6e8" stroke="#3a332c" stroke-width="5.2" />',
    '  <path d="M 78 96 C 70 106 68 122 76 132 C 84 138 96 136 102 128" fill="none" stroke="#d6b692" stroke-width="4" />',
    '  <path d="M 100 92 C 92 104 88 120 94 130" fill="none" stroke="#d6b692" stroke-width="3.8" />',
    '  <path d="M 116 80 C 124 88 138 94 150 96" fill="none" stroke="#d6b692" stroke-width="3.8" />',
    '  <!-- 芽を包む葉 -->',
    '  <path d="M 52 132 C 40 124 34 112 36 96 C 48 102 58 114 62 128 Z" fill="#68a365" stroke="#3a332c" stroke-width="4.4" />',
    '  <path d="M 144 130 C 156 122 164 110 166 96 C 152 100 142 112 136 124 Z" fill="#68a365" stroke="#3a332c" stroke-width="4.4" />',
    '  <!-- 土の山 -->',
    '  <path d="M 44 168 C 64 154 136 154 156 168 C 164 176 156 184 144 182 L 56 182 C 44 184 36 176 44 168 Z" fill="#9e6d43" stroke="#3a332c" stroke-width="5" />',
    '  <path d="M 62 168 C 82 160 118 160 138 168" fill="none" stroke="#d4ab82" stroke-width="3.8" />',
    '  ' + sparkle(44, 62, 4.2),
    '  ' + sparkle(160, 68, 4.2),
    '  ' + sparkle(156, 150, 3.8),
    '</g>'
  ].join('');

  /* =========================================================
     賀 — 小篆「賀」: 上に加（腕と口）、下に貝（祝いの宝物）
     ========================================================= */
  var GA_SVG = [
    '<g stroke-linecap="round" stroke-linejoin="round">',
    '  <!-- 加: 上に掲げた力こぶの腕 -->',
    '  <path d="M 22 60 C 36 48 56 42 74 42 C 86 42 94 52 90 62 C 84 72 68 72 56 72 C 48 84 46 96 50 108 L 34 108 C 28 92 24 74 22 60 Z" fill="#f4dec2" stroke="#3a332c" stroke-width="4.8" />',
    '  <path d="M 30 62 C 44 54 60 50 74 50" fill="none" stroke="#d6b692" stroke-width="3.8" />',
    '  <!-- 加: 上にひらいた祝いの口 -->',
    '  <path d="M 104 42 C 118 32 144 32 158 42 C 166 48 166 66 158 74 C 144 84 118 84 104 74 C 96 66 96 48 104 42 Z" fill="#e36846" stroke="#3a332c" stroke-width="4.8" />',
    '  <path d="M 112 48 L 150 48 L 148 58 L 114 58 Z" fill="#fff6e8" stroke="#3a332c" stroke-width="3.4" />',
    '  <path d="M 116 68 C 124 64 140 64 148 68 C 142 76 122 76 116 68 Z" fill="#f8b195" stroke="#3a332c" stroke-width="3.2" />',
    '  <path d="M 168 46 C 174 44 180 44 184 48 M 170 62 C 176 64 180 66 184 70" fill="none" stroke="#e8b84b" stroke-width="3.8" />',
    '  <!-- 貝: 下の大きな祝いの貝 -->',
    '  <path d="M 100 88 C 72 88 48 106 48 134 C 48 160 72 178 100 178 C 128 178 152 160 152 134 C 152 106 128 88 100 88 Z" fill="#e8b84b" stroke="#3a332c" stroke-width="5.2" />',
    '  <path d="M 100 94 L 100 172" fill="none" stroke="#3a332c" stroke-width="4.6" />',
    '  <path d="M 76 100 C 64 116 62 142 72 162 M 124 100 C 136 116 138 142 128 162" fill="none" stroke="#b58524" stroke-width="4" />',
    '  <path d="M 88 104 C 78 120 78 146 88 164 M 112 104 C 122 120 122 146 112 164" fill="none" stroke="#fae39e" stroke-width="3.8" />',
    '  <!-- 貝の足 -->',
    '  <path d="M 78 178 C 74 186 80 192 88 188 L 100 182 L 112 188 C 120 192 126 186 122 178 Z" fill="#d4ab82" stroke="#3a332c" stroke-width="4.4" />',
    '  <!-- 祝いの赤い緒 -->',
    '  <path d="M 54 122 C 42 118 34 124 32 136 C 44 138 54 132 58 126 Z" fill="#e88c8c" stroke="#3a332c" stroke-width="4" />',
    '  <path d="M 146 122 C 158 118 166 124 168 136 C 156 138 146 132 142 126 Z" fill="#e88c8c" stroke="#3a332c" stroke-width="4" />',
    '  ' + sparkle(36, 34, 4.4),
    '  ' + sparkle(170, 100, 4.2),
    '  ' + sparkle(100, 34, 4),
    '</g>'
  ].join('');

  /* =========================================================
     改 — 小篆「改」: 左に己（巻いた縄）、右に攵（棒を持つ手）
     ========================================================= */
  var ARATAME_SVG = [
    '<g stroke-linecap="round" stroke-linejoin="round">',
    '  <!-- 己: 左の巻かれた縄 -->',
    '  <path d="M 42 44 C 62 34 86 38 92 56 C 98 74 82 88 66 86 C 52 84 46 72 56 64 C 68 54 92 60 98 80 C 104 102 92 122 76 130 C 62 138 46 132 42 118 C 38 104 52 96 64 104 C 76 112 78 132 68 148 C 60 162 44 166 36 158 C 28 150 34 138 46 140" fill="none" stroke="#4d7ea8" stroke-width="10" />',
    '  <path d="M 42 44 C 62 34 86 38 92 56 C 98 74 82 88 66 86 C 52 84 46 72 56 64 C 68 54 92 60 98 80 C 104 102 92 122 76 130 C 62 138 46 132 42 118 C 38 104 52 96 64 104 C 76 112 78 132 68 148 C 60 162 44 166 36 158" fill="none" stroke="#9fc3e0" stroke-width="4.2" />',
    '  <!-- 攵: 手に持った木づち -->',
    '  <path d="M 152 28 L 162 36 L 124 96 L 114 88 Z" fill="#9e6d43" stroke="#3a332c" stroke-width="5" />',
    '  <path d="M 154 42 L 132 76" fill="none" stroke="#d4ab82" stroke-width="3.8" />',
    '  <path d="M 100 84 C 108 76 122 74 132 80 L 128 100 C 118 106 104 102 96 94 Z" fill="#d4ab82" stroke="#3a332c" stroke-width="4.8" />',
    '  <path d="M 104 88 L 122 84" fill="none" stroke="#9e6d43" stroke-width="3.6" />',
    '  <ellipse cx="158" cy="34" rx="16" ry="14" fill="#f4dec2" stroke="#3a332c" stroke-width="4.6" transform="rotate(30 158 34)" />',
    '  <path d="M 148 32 C 154 28 160 28 166 30 M 146 40 C 152 36 160 36 166 38" fill="none" stroke="#3a332c" stroke-width="3.2" />',
    '  <!-- 打ち直す動き -->',
    '  <path d="M 146 108 C 154 116 158 128 154 142" fill="none" stroke="#3a332c" stroke-width="4.4" />',
    '  <path d="M 136 120 C 142 128 144 138 140 148" fill="none" stroke="#3a332c" stroke-width="4.2" />',
    '  <!-- 直る光 -->',
    '  <path d="M 96 116 L 104 112 M 98 130 L 106 132" fill="none" stroke="#e8b84b" stroke-width="4" />',
    '  ' + sparkle(108, 44, 4.4),
    '  ' + sparkle(176, 116, 4.2),
    '</g>'
  ].join('');

  /* =========================================================
     械 — 部品古文字「械」: 左に木、右に戒（両手で戈を持つ）
     ========================================================= */
  var KAI_SVG = [
    '<g stroke-linecap="round" stroke-linejoin="round">',
    '  <!-- 木: 左の木の柱 -->',
    '  <path d="M 40 24 C 46 44 46 72 44 96 C 44 124 46 152 42 178 C 36 178 30 174 30 166 C 32 140 30 112 32 86 C 32 64 30 42 32 26 C 34 22 38 22 40 24 Z" fill="#9e6d43" stroke="#3a332c" stroke-width="4.8" />',
    '  <path d="M 34 74 C 24 66 18 56 16 44 C 26 48 34 58 38 68 Z" fill="#68a365" stroke="#3a332c" stroke-width="4.2" />',
    '  <path d="M 40 86 C 52 78 60 68 64 56 C 54 60 46 70 42 80 Z" fill="#68a365" stroke="#3a332c" stroke-width="4.2" />',
    '  <path d="M 32 178 C 34 184 46 186 52 180 C 46 174 38 174 32 178 Z" fill="#6b4527" stroke="#3a332c" stroke-width="3.8" />',
    '  <!-- 戒: 右の戈（ほこ） -->',
    '  <path d="M 128 20 L 136 20 L 146 178 L 136 178 Z" fill="#9e6d43" stroke="#3a332c" stroke-width="4.8" />',
    '  <path d="M 104 44 C 116 36 144 36 158 44 C 162 50 158 58 150 56 C 134 52 116 52 104 56 C 98 52 98 48 104 44 Z" fill="#8e9aa3" stroke="#3a332c" stroke-width="4.6" />',
    '  <path d="M 126 22 C 122 14 128 8 136 10 C 142 12 142 20 138 24 Z" fill="#cbd4db" stroke="#3a332c" stroke-width="3.8" />',
    '  <path d="M 112 40 C 106 34 102 28 100 22 M 152 40 C 158 34 162 28 164 22" fill="none" stroke="#68a365" stroke-width="4" />',
    '  <!-- 戒: 二つの手でにぎる -->',
    '  <path d="M 118 74 C 124 68 140 68 148 74 C 154 82 152 92 144 98 C 136 102 124 102 118 96 C 112 88 112 80 118 74 Z" fill="#f4dec2" stroke="#3a332c" stroke-width="4.6" />',
    '  <path d="M 124 78 L 124 94 M 132 76 L 132 96 M 140 76 L 140 96" fill="none" stroke="#3a332c" stroke-width="3.2" />',
    '  <path d="M 144 76 C 156 74 168 78 174 88 L 170 100 C 160 98 150 96 144 96 Z" fill="#4d7ea8" stroke="#3a332c" stroke-width="4.4" />',
    '  <path d="M 128 126 C 134 120 150 120 158 126 C 164 134 162 144 154 150 C 146 154 134 154 128 148 C 122 140 122 132 128 126 Z" fill="#f4dec2" stroke="#3a332c" stroke-width="4.6" />',
    '  <path d="M 134 130 L 134 146 M 142 128 L 142 148 M 150 128 L 150 148" fill="none" stroke="#3a332c" stroke-width="3.2" />',
    '  <path d="M 154 128 C 166 126 176 130 180 140 L 176 152 C 168 150 160 148 154 148 Z" fill="#4d7ea8" stroke="#3a332c" stroke-width="4.4" />',
    '  <!-- 木の足元と土 -->',
    '  <path d="M 70 176 C 92 168 150 168 170 176 C 152 186 88 186 70 176 Z" fill="#6b4527" stroke="#3a332c" stroke-width="4.4" />',
    '  <path d="M 154 84 C 164 80 174 82 180 88" fill="none" stroke="#e8b84b" stroke-width="4" />',
    '  <path d="M 82 116 C 90 112 98 112 106 116" fill="none" stroke="#5fa8cc" stroke-width="4" />',
    '  ' + sparkle(90, 44, 4.2),
    '  ' + sparkle(172, 112, 4),
    '</g>'
  ].join('');

  /* =========================================================
     害 — 金文/小篆「害」: 屋根（宀）の下に割れた器と口
     ========================================================= */
  var GAI_SVG = [
    '<g stroke-linecap="round" stroke-linejoin="round">',
    '  <!-- 宀: かぶさる屋根 -->',
    '  <path d="M 100 12 C 106 18 110 26 110 34" fill="none" stroke="#3a332c" stroke-width="5" />',
    '  <path d="M 22 66 C 40 40 70 28 100 28 C 132 28 162 42 178 66 C 184 76 172 86 160 78 C 140 62 120 56 100 56 C 80 56 60 62 40 78 C 28 86 16 76 22 66 Z" fill="#9e6d43" stroke="#3a332c" stroke-width="5.2" />',
    '  <path d="M 44 62 C 64 46 84 40 100 40 C 118 40 138 46 158 62" fill="none" stroke="#d4ab82" stroke-width="4" />',
    '  <path d="M 60 68 C 74 56 88 52 100 52 C 112 52 128 56 142 68" fill="none" stroke="#6b4527" stroke-width="3.4" />',
    '  <!-- 器: 割れかけた土のつぼ -->',
    '  <path d="M 66 86 C 84 78 116 78 134 86 C 142 96 142 112 136 122 L 128 128 C 138 140 142 156 134 168 C 118 178 82 178 66 168 C 58 156 62 140 72 128 L 64 122 C 58 112 58 96 66 86 Z" fill="#d4ab82" stroke="#3a332c" stroke-width="5.2" />',
    '  <path d="M 76 100 C 92 94 108 94 124 100" fill="none" stroke="#fdfaf3" stroke-width="4" />',
    '  <path d="M 72 150 C 88 142 112 142 128 150" fill="none" stroke="#b58524" stroke-width="4" />',
    '  <!-- ひび割れ（災い） -->',
    '  <path d="M 118 92 L 106 112 L 120 124 L 104 144 L 116 160" fill="none" stroke="#e36846" stroke-width="4.6" />',
    '  <path d="M 100 118 L 88 126 M 112 138 L 124 146" fill="none" stroke="#b34224" stroke-width="3.6" />',
    '  <!-- 口: 下の入り口 -->',
    '  <path d="M 62 172 C 82 164 118 164 138 172 C 144 178 140 188 128 188 L 72 188 C 60 188 56 178 62 172 Z" fill="#8e9aa3" stroke="#3a332c" stroke-width="4.8" />',
    '  <path d="M 74 176 C 88 172 112 172 126 176" fill="none" stroke="#5d6870" stroke-width="3.8" />',
    '  <!-- 災いの赤い火の粉 -->',
    '  <path d="M 46 114 C 38 108 34 98 38 88 C 46 96 52 104 52 114 Z" fill="#e36846" stroke="#3a332c" stroke-width="4.2" />',
    '  <path d="M 150 100 C 160 96 168 100 170 108 C 160 112 152 110 150 100 Z" fill="#e8b84b" stroke="#3a332c" stroke-width="4" />',
    '  ' + sparkle(40, 150, 4.2),
    '  ' + sparkle(166, 142, 4),
    '</g>'
  ].join('');

  /* =========================================================
     街 — 部品古文字「街」: 左に彳、中央に圭、右に亍（道の両側と標）
     ========================================================= */
  var MACHI_SVG = [
    '<g stroke-linecap="round" stroke-linejoin="round">',
    '  <!-- 道の地面 -->',
    '  <path d="M 16 168 C 48 158 152 158 184 168 C 168 184 32 184 16 168 Z" fill="#d4ab82" stroke="#3a332c" stroke-width="4.8" />',
    '  <path d="M 48 170 C 74 164 126 164 152 170" fill="none" stroke="#9e6d43" stroke-width="3.8" />',
    '  <!-- 彳: 左の道しるべ石（三段） -->',
    '  <ellipse cx="34" cy="54" rx="15" ry="11" fill="#8e9aa3" stroke="#3a332c" stroke-width="4.4" />',
    '  <path d="M 26 50 C 30 46 38 46 42 50" fill="none" stroke="#cbd4db" stroke-width="3.4" />',
    '  <ellipse cx="34" cy="100" rx="15" ry="11" fill="#8e9aa3" stroke="#3a332c" stroke-width="4.4" />',
    '  <path d="M 26 96 C 30 92 38 92 42 96" fill="none" stroke="#cbd4db" stroke-width="3.4" />',
    '  <ellipse cx="34" cy="146" rx="15" ry="11" fill="#8e9aa3" stroke="#3a332c" stroke-width="4.4" />',
    '  <path d="M 26 142 C 30 138 38 138 42 142" fill="none" stroke="#cbd4db" stroke-width="3.4" />',
    '  <!-- 圭: 中央に重なる二つの翡翠の碑 -->',
    '  <path d="M 100 26 C 112 26 122 34 122 46 L 122 80 L 78 80 L 78 46 C 78 34 88 26 100 26 Z" fill="#b5dcb0" stroke="#3a332c" stroke-width="4.8" />',
    '  <path d="M 90 40 L 110 40 M 90 54 L 110 54 M 90 68 L 110 68" fill="none" stroke="#3f7340" stroke-width="3.6" />',
    '  <rect x="72" y="88" width="56" height="14" rx="6" fill="#68a365" stroke="#3a332c" stroke-width="4.6" />',
    '  <path d="M 100 102 C 112 102 122 110 122 122 L 122 154 L 78 154 L 78 122 C 78 110 88 102 100 102 Z" fill="#b5dcb0" stroke="#3a332c" stroke-width="4.8" />',
    '  <path d="M 90 116 L 110 116 M 90 132 L 110 132" fill="none" stroke="#3f7340" stroke-width="3.6" />',
    '  <rect x="72" y="156" width="56" height="12" rx="5" fill="#9e6d43" stroke="#3a332c" stroke-width="4.4" />',
    '  <!-- 亍: 右の道しるべ石（三段） -->',
    '  <ellipse cx="168" cy="54" rx="15" ry="11" fill="#8e9aa3" stroke="#3a332c" stroke-width="4.4" />',
    '  <path d="M 160 50 C 164 46 172 46 176 50" fill="none" stroke="#cbd4db" stroke-width="3.4" />',
    '  <ellipse cx="168" cy="100" rx="15" ry="11" fill="#8e9aa3" stroke="#3a332c" stroke-width="4.4" />',
    '  <path d="M 160 96 C 164 92 172 92 176 96" fill="none" stroke="#cbd4db" stroke-width="3.4" />',
    '  <ellipse cx="168" cy="146" rx="15" ry="11" fill="#8e9aa3" stroke="#3a332c" stroke-width="4.4" />',
    '  <path d="M 160 142 C 164 138 172 138 176 142" fill="none" stroke="#cbd4db" stroke-width="3.4" />',
    '  <!-- 街の灯り -->',
    '  ' + sparkle(60, 34, 4.2),
    '  ' + sparkle(140, 34, 4.2),
    '  ' + sparkle(100, 174, 3.8),
    '</g>'
  ].join('');

  /* =========================================================
     各 — 甲骨文「各」: 足（夂）が口（場所）へ降りてくる形
     ========================================================= */
  var ONOONO_SVG = [
    '<g stroke-linecap="round" stroke-linejoin="round">',
    '  <!-- 夂: 左上から踏み出す足 -->',
    '  <path d="M 88 16 C 98 22 102 36 98 50 C 94 64 78 72 64 78 C 76 86 84 98 82 112 C 80 124 66 128 58 118 C 50 106 48 90 54 76 C 60 62 74 54 78 42 C 80 34 78 24 82 18 Z" fill="#f4dec2" stroke="#3a332c" stroke-width="5.2" />',
    '  <path d="M 60 82 C 64 94 66 106 64 116" fill="none" stroke="#d6b692" stroke-width="4" />',
    '  <!-- 足の指 -->',
    '  <path d="M 60 112 C 52 116 48 124 52 130 C 58 134 66 130 68 124" fill="#f8b195" stroke="#3a332c" stroke-width="4.2" />',
    '  <path d="M 64 104 C 56 108 54 116 58 120 M 68 96 C 60 100 58 106 62 110" fill="none" stroke="#3a332c" stroke-width="3.4" />',
    '  <!-- 足首の草鞋（藍） -->',
    '  <path d="M 84 50 C 96 52 102 62 98 74 C 92 82 78 82 72 74 C 74 62 78 54 84 50 Z" fill="#4d7ea8" stroke="#3a332c" stroke-width="4.4" />',
    '  <!-- 降りてくる足あと -->',
    '  <path d="M 34 44 C 40 40 46 40 50 44 M 28 62 C 34 58 40 58 44 62" fill="none" stroke="#e8b84b" stroke-width="4" />',
    '  <!-- 口: 右下の丸い入り口（場所） -->',
    '  <path d="M 116 128 C 142 116 170 124 180 146 C 188 166 172 184 146 186 C 120 188 96 176 92 156 C 90 144 100 134 116 128 Z" fill="#9e6d43" stroke="#3a332c" stroke-width="5.2" />',
    '  <path d="M 112 148 C 128 136 152 136 164 148 C 170 160 164 172 148 176 C 130 178 112 172 106 162 C 104 156 106 152 112 148 Z" fill="#3a332c" stroke="#3a332c" stroke-width="4" />',
    '  <path d="M 116 156 C 130 146 148 146 158 154" fill="none" stroke="#63584d" stroke-width="3.8" />',
    '  <!-- 入り口の縁石 -->',
    '  <path d="M 100 172 C 112 178 140 182 158 180" fill="none" stroke="#d4ab82" stroke-width="4" />',
    '  ' + sparkle(40, 110, 4.2),
    '  ' + sparkle(142, 108, 4),
    '</g>'
  ].join('');

  /* =========================================================
     覚 — 小篆「覺」: 上に𦥯（両手で学びの光を掲げる）、下に見（目と足）
     ========================================================= */
  var OBOE_SVG = [
    '<g stroke-linecap="round" stroke-linejoin="round">',
    '  <!-- 𦥯: 上に掲げた学びの光 -->',
    '  <path d="M 92 16 C 100 24 108 24 116 16 C 122 22 120 34 112 40 L 96 40 C 88 34 86 22 92 16 Z" fill="#fae39e" stroke="#3a332c" stroke-width="4.6" />',
    '  <path d="M 100 6 L 100 14 M 82 14 L 88 20 M 118 14 L 112 20" fill="none" stroke="#e8b84b" stroke-width="4" />',
    '  <circle cx="100" cy="38" r="13" fill="#e8b84b" stroke="#3a332c" stroke-width="4.4" />',
    '  <!-- 交差する二本の筆（爻） -->',
    '  <path d="M 68 56 C 82 50 96 48 108 48 M 132 56 C 118 50 104 48 92 48" fill="none" stroke="#9e6d43" stroke-width="5" />',
    '  <path d="M 76 68 C 88 62 100 60 110 60 M 124 68 C 112 62 100 60 90 60" fill="none" stroke="#d4ab82" stroke-width="4" />',
    '  <!-- 両手で覆う -->',
    '  <path d="M 40 46 C 52 36 68 34 78 42 C 84 50 80 62 68 64 C 58 66 46 62 38 56 Z" fill="#f4dec2" stroke="#3a332c" stroke-width="4.8" />',
    '  <path d="M 160 46 C 148 36 132 34 122 42 C 116 50 120 62 132 64 C 142 66 154 62 162 56 Z" fill="#f4dec2" stroke="#3a332c" stroke-width="4.8" />',
    '  <path d="M 46 50 C 54 46 66 46 74 50 M 154 50 C 146 46 134 46 126 50" fill="none" stroke="#3a332c" stroke-width="3.4" />',
    '  <!-- 見: 下の大きな目 -->',
    '  <path d="M 38 106 C 62 80 138 80 162 106 C 140 132 60 132 38 106 Z" fill="#fff6e8" stroke="#3a332c" stroke-width="5.2" />',
    '  <circle cx="100" cy="106" r="22" fill="#4d7ea8" stroke="#3a332c" stroke-width="4.8" />',
    '  <circle cx="100" cy="106" r="10" fill="#3a332c" />',
    '  <circle cx="92" cy="98" r="4.2" fill="#fff6e8" />',
    '  <path d="M 48 100 C 68 84 132 84 152 100" fill="none" stroke="#9fc3e0" stroke-width="3.8" />',
    '  <!-- 見: 目から伸びる二本の足 -->',
    '  <path d="M 82 128 C 76 144 66 158 54 168 C 46 176 54 186 64 180 C 78 170 90 154 96 136" fill="#e8b84b" stroke="#3a332c" stroke-width="4.8" />',
    '  <path d="M 118 128 C 124 144 134 158 146 168 C 154 176 146 186 136 180 C 122 170 110 154 104 136" fill="#e8b84b" stroke="#3a332c" stroke-width="4.8" />',
    '  <!-- ひらめき -->',
    '  ' + sparkle(36, 86, 4.2),
    '  ' + sparkle(166, 84, 4.2),
    '  ' + sparkle(100, 70, 3.8),
    '</g>'
  ].join('');

  /* =========================================================
     潟 — 部品古文字「潟」: 左に氵（水）、右に舄（干潟と白い水鳥）
     ========================================================= */
  var KATA_SVG = [
    '<g stroke-linecap="round" stroke-linejoin="round">',
    '  <!-- 氵: 左に三つの水しぶき -->',
    '  <path d="M 34 36 C 44 42 48 54 44 66 C 40 74 28 76 22 68 C 16 60 20 48 28 42 C 30 40 32 38 34 36 Z" fill="#5fa8cc" stroke="#3a332c" stroke-width="4.4" />',
    '  <path d="M 26 56 C 30 54 34 54 38 56" fill="none" stroke="#bce2f2" stroke-width="3.4" />',
    '  <path d="M 42 84 C 52 90 56 102 52 114 C 48 122 36 124 30 116 C 24 108 28 96 36 90 Z" fill="#5fa8cc" stroke="#3a332c" stroke-width="4.4" />',
    '  <path d="M 34 104 C 38 102 42 102 46 104" fill="none" stroke="#bce2f2" stroke-width="3.4" />',
    '  <path d="M 30 132 C 40 138 44 150 40 162 C 36 170 24 172 18 164 C 12 156 16 144 24 138 Z" fill="#5fa8cc" stroke="#3a332c" stroke-width="4.4" />',
    '  <path d="M 22 152 C 26 150 30 150 34 152" fill="none" stroke="#bce2f2" stroke-width="3.4" />',
    '  <!-- 干潟の浅瀬 -->',
    '  <path d="M 62 160 C 86 148 148 148 176 160 C 184 168 176 180 164 180 L 72 180 C 58 180 54 168 62 160 Z" fill="#5fa8cc" stroke="#3a332c" stroke-width="4.8" />',
    '  <path d="M 76 168 C 98 160 138 160 160 168" fill="none" stroke="#bce2f2" stroke-width="4" />',
    '  <!-- 砂州 -->',
    '  <path d="M 70 156 C 92 146 150 144 178 154 C 166 164 90 168 70 156 Z" fill="#fae39e" stroke="#3a332c" stroke-width="4.6" />',
    '  <path d="M 92 156 C 110 152 138 150 158 154" fill="none" stroke="#e8b84b" stroke-width="3.4" />',
    '  <!-- 舄: 白い水鳥（サギ） -->',
    '  <path d="M 108 138 C 100 128 102 112 112 102 C 120 94 126 84 124 72 C 122 62 130 56 138 62 C 146 68 146 82 142 96 C 152 106 154 126 146 140 C 138 150 118 150 108 138 Z" fill="#fff6e8" stroke="#3a332c" stroke-width="4.8" />',
    '  <path d="M 126 64 C 130 60 136 60 140 64 C 140 70 136 74 130 74 Z" fill="#f4dec2" stroke="#3a332c" stroke-width="3.6" />',
    '  <circle cx="132" cy="66" r="2.4" fill="#3a332c" />',
    '  <path d="M 142 68 L 160 72 L 142 76 Z" fill="#e8b84b" stroke="#3a332c" stroke-width="3.6" />',
    '  <path d="M 116 112 C 112 124 114 136 122 144" fill="none" stroke="#d6b692" stroke-width="3.8" />',
    '  <path d="M 120 146 C 118 160 116 170 112 178 M 136 146 C 138 160 140 170 144 178" fill="none" stroke="#3a332c" stroke-width="4.4" />',
    '  <path d="M 106 178 L 120 178 M 136 178 L 150 178" fill="none" stroke="#3a332c" stroke-width="4.4" />',
    '  <!-- 水紋 -->',
    '  <path d="M 84 140 C 90 136 96 136 102 140 M 154 138 C 160 132 168 130 176 132" fill="none" stroke="#fdfaf3" stroke-width="4" />',
    '  <!-- 岸の葦 -->',
    '  <path d="M 166 148 C 170 128 174 112 178 98 M 172 150 C 178 132 182 118 186 104" fill="none" stroke="#3f7340" stroke-width="4.2" />',
    '  <path d="M 168 126 C 174 122 180 120 186 122 C 182 128 176 130 170 130 Z" fill="#68a365" stroke="#3a332c" stroke-width="3.6" />',
    '  ' + sparkle(74, 126, 4.2),
    '  ' + sparkle(166, 104, 4),
    '</g>'
  ].join('');

  window.APP17_V2_ITEMS.push(
    /* 愛（会意: 心＋夂＋旡） */
    {
      char: '愛',
      mode: 'ideograph',
      components: [
        { glyph: '心', label: 'こころ（心）' },
        { glyph: '夂', label: '足をひきずる形（夂）' },
        { glyph: '旡', label: '胸を詰まらせる形（旡）' }
      ],
      illustrationSvg: '<g data-origin-fit="1" transform="translate(20.6483 15.5865) scale(0.78 0.8804)">' + AI_SVG + '</g>'},
    /* 案（形声: 木＋安・部品合成） */
    {
      char: '案',
      mode: 'phono',
      components: [
        { glyph: '木', label: 'き（木）' },
        { glyph: '安', label: 'アン（音）' }
      ],
      illustrationParts: [
        { part: '安', box: { x: 16, y: 2, w: 168, h: 86 }, preserveAspectRatio: 'none' },
        { part: '木', box: { x: 22, y: 92, w: 156, h: 102 }, preserveAspectRatio: 'none' }
      ]
    },
    /* 以（象形） */
    {
      char: '以',
      mode: 'pictograph',
      illustrationSvg: '<g data-origin-fit="1" transform="translate(12.6316 10.3977) scale(0.78 0.8776)">' + I_SVG + '</g>'},
    /* 衣（象形） */
    {
      char: '衣',
      mode: 'pictograph',
      illustrationSvg: KOROMO_SVG
    },
    /* 位（会意: 亻＋立） */
    {
      char: '位',
      mode: 'ideograph',
      components: [
        { glyph: '亻', label: 'にんべん（亻）' },
        { glyph: '立', label: '立つ（立）' }
      ],
      illustrationSvg: KURAI_SVG
    },
    /* 茨（形声: 艹＋次） */
    {
      char: '茨',
      mode: 'phono',
      components: [
        { glyph: '艹', label: 'くさかんむり（艹）' },
        { glyph: '次', label: 'シ（音）' }
      ],
      illustrationSvg: '<g data-origin-fit="1" transform="translate(17.1886 1.3876) scale(0.8198 0.9674)">' + IBARA_SVG + '</g>'},
    /* 印（会意: 爪＋卩） */
    {
      char: '印',
      mode: 'ideograph',
      components: [
        { glyph: '爪', label: '手（爪）' },
        { glyph: '卩', label: 'ひざまずく人（卩）' }
      ],
      illustrationSvg: '<g data-origin-fit="1" transform="translate(17.0415 -2.0012) scale(0.8278 0.9768)">' + IN_SVG + '</g>'},
    /* 英（形声: 艹＋央） */
    {
      char: '英',
      mode: 'phono',
      components: [
        { glyph: '艹', label: 'くさかんむり（艹）' },
        { glyph: '央', label: 'エイ（音）' }
      ],
      illustrationSvg: EI_SVG
    },
    /* 栄（形声: 木＋𤇾） */
    {
      char: '栄',
      mode: 'phono',
      components: [
        { glyph: '木', label: 'き（木）' },
        { glyph: '𤇾', label: 'エイ（音）' }
      ],
      illustrationSvg: '<g data-origin-fit="1" transform="translate(10.2746 -10.5825) scale(0.8973 1.0588)">' + SAKAE_SVG + '</g>'},
    /* 媛（形声: 女＋爰） */
    {
      char: '媛',
      mode: 'phono',
      components: [
        { glyph: '女', label: 'おんなへん（女）' },
        { glyph: '爰', label: 'エン（音）' }
      ],
      illustrationSvg: EN_SVG
    },
    /* 塩（形声: 土＋監） */
    {
      char: '塩',
      mode: 'phono',
      components: [
        { glyph: '土', label: 'つちへん（土）' },
        { glyph: '監', label: 'エン（音）' }
      ],
      illustrationSvg: '<g data-origin-fit="1" transform="translate(21.82 24.8888) scale(0.78 0.8393)">' + SHIO_SVG + '</g>'},
    /* 岡（形声: 山＋网） */
    {
      char: '岡',
      mode: 'phono',
      components: [
        { glyph: '山', label: 'やま（山）' },
        { glyph: '网', label: 'コウ（音）' }
      ],
      illustrationSvg: OKA_SVG
    },
    /* 億（形声: 亻＋意） */
    {
      char: '億',
      mode: 'phono',
      components: [
        { glyph: '亻', label: 'にんべん（亻）' },
        { glyph: '意', label: 'オク（音）' }
      ],
      illustrationSvg: OKU_SVG
    },
    /* 加（会意: 力＋口） */
    {
      char: '加',
      mode: 'ideograph',
      components: [
        { glyph: '力', label: 'ちから（力）' },
        { glyph: '口', label: 'くち・ことば（口）' }
      ],
      illustrationSvg: KUWA_SVG
    },
    /* 果（象形） */
    {
      char: '果',
      mode: 'pictograph',
      illustrationSvg: KUDAMONO_SVG
    },
    /* 貨（形声: 貝＋化） */
    {
      char: '貨',
      mode: 'phono',
      components: [
        { glyph: '貝', label: 'かい（貝）' },
        { glyph: '化', label: 'カ（音）' }
      ],
      illustrationSvg: KA_SVG
    },
    /* 課（形声: 言＋果） */
    {
      char: '課',
      mode: 'phono',
      components: [
        { glyph: '言', label: 'ことば（言）' },
        { glyph: '果', label: 'カ（音）' }
      ],
      illustrationSvg: KA2_SVG
    },
    /* 芽（形声: 艹＋牙） */
    {
      char: '芽',
      mode: 'phono',
      components: [
        { glyph: '艹', label: 'くさかんむり（艹）' },
        { glyph: '牙', label: 'ガ（音）' }
      ],
      illustrationSvg: ME_SVG
    },
    /* 賀（形声: 貝＋加） */
    {
      char: '賀',
      mode: 'phono',
      components: [
        { glyph: '貝', label: 'かい（貝）' },
        { glyph: '加', label: 'ガ（音）' }
      ],
      illustrationSvg: '<g data-origin-fit="1" transform="translate(8.544 -11.293) scale(0.8621 1.0173)">' + GA_SVG + '</g>'},
    /* 改（形声: 攵＋己） */
    {
      char: '改',
      mode: 'phono',
      components: [
        { glyph: '攵', label: 'ぼくづくり（攵）' },
        { glyph: '己', label: 'カイ（音）' }
      ],
      illustrationSvg: '<g data-origin-fit="1" transform="translate(-5.5693 -6.851) scale(0.9979 1.1775)">' + ARATAME_SVG + '</g>'},
    /* 械（形声: 木＋戒） */
    {
      char: '械',
      mode: 'phono',
      components: [
        { glyph: '木', label: 'きへん（木）' },
        { glyph: '戒', label: 'カイ（音）' }
      ],
      illustrationSvg: KAI_SVG
    },
    /* 害（会意: 宀＋口） */
    {
      char: '害',
      mode: 'ideograph',
      components: [
        { glyph: '宀', label: '屋根（宀）' },
        { glyph: '口', label: '災いのもと（口）' }
      ],
      illustrationSvg: '<g data-origin-fit="1" transform="translate(22.01 14.6086) scale(0.78 0.8651)">' + GAI_SVG + '</g>'},
    /* 街（形声: 行＋圭） */
    {
      char: '街',
      mode: 'phono',
      components: [
        { glyph: '行', label: 'みち（行）' },
        { glyph: '圭', label: 'ガイ・カイ（音）' }
      ],
      illustrationSvg: MACHI_SVG
    },
    /* 各（会意: 夂＋口） */
    {
      char: '各',
      mode: 'ideograph',
      components: [
        { glyph: '夂', label: '足（夂）' },
        { glyph: '口', label: '場所（口）' }
      ],
      illustrationSvg: ONOONO_SVG
    },
    /* 覚（形声: 見＋𦥯） */
    {
      char: '覚',
      mode: 'phono',
      components: [
        { glyph: '見', label: '見る（見）' },
        { glyph: '𦥯', label: 'カク（音）' }
      ],
      illustrationSvg: OBOE_SVG
    },
    /* 潟（形声: 氵＋舄） */
    {
      char: '潟',
      mode: 'phono',
      components: [
        { glyph: '氵', label: 'さんずい（氵）' },
        { glyph: '舄', label: 'セキ（音）' }
      ],
      illustrationSvg: KATA_SVG
    }
  );

})();
