/* app17 v2 小2 くらし・まち・道具（バッチ 2-4: 27字）
 * 象形: 戸・門・京・台（本字:臺）・弓・矢・刀・工
 * 会意: 家・市・国（旧字:國）・間（本字:閒）・画（旧字:畫）・図（旧字:圖）
 * 形声: 室・店・社・寺・園・場・広（旧字:廣）・船・紙・細・線・組・絵（旧字:繪）
 * 各字の最古古文字（甲骨文・金文・小篆・部品古文字）の姿勢・シルエットに一致させた
 * 図鑑トーンSVG（共通部首統一・現代物および俗説を排除）。
 */
window.APP17_V2_ITEMS = window.APP17_V2_ITEMS || [];

(function () {
  'use strict';

  /* =========================================================
     戸（旧字: 戶）— 古代の木の片開き扉1枚（甲骨文「戶」に一致）
     ========================================================= */
  var TO_SVG = [
    '<g stroke-linecap="round" stroke-linejoin="round">',
    '  <!-- 扉の木の板（片開きの戸板） -->',
    '  <path d="M 92 42 L 138 50 L 138 144 L 92 148 Z" fill="#d4ab82" stroke="#3a332c" stroke-width="4.8"/>',
    '  <!-- 板の縦つなぎと木目 -->',
    '  <path d="M 107 46 L 107 146 M 122 48 L 122 145" fill="none" stroke="#9e6d43" stroke-width="3.6"/>',
    '  <path d="M 98 64 L 98 128 M 114 68 L 114 130 M 130 66 L 130 132" fill="none" stroke="#f4dec2" stroke-width="2.6"/>',
    '  <!-- 左の軸柱（上下に突き出た木の軸・くるるで回転する古代の扉） -->',
    '  <path d="M 80 22 C 80 18 92 18 92 22 L 92 178 C 92 183 80 183 80 178 Z" fill="#9e6d43" stroke="#3a332c" stroke-width="5"/>',
    '  <path d="M 84 26 L 84 174" fill="none" stroke="#d4ab82" stroke-width="3"/>',
    '  <!-- 上下の軸受け木ほぞ -->',
    '  <rect x="82" y="18" width="8" height="10" rx="3" fill="#6b4527" stroke="#3a332c" stroke-width="3.4"/>',
    '  <rect x="82" y="172" width="8" height="10" rx="3" fill="#6b4527" stroke="#3a332c" stroke-width="3.4"/>',
    '  <!-- 上の横桟（右下がりの甲骨文輪郭に一致） -->',
    '  <path d="M 86 36 C 106 38 126 42 142 46 C 146 48 146 58 140 58 C 122 54 104 50 86 48 Z" fill="#9e6d43" stroke="#3a332c" stroke-width="4.8"/>',
    '  <path d="M 92 42 C 110 44 124 47 136 50" fill="none" stroke="#d4ab82" stroke-width="2.8"/>',
    '  <!-- 中の横桟 -->',
    '  <path d="M 90 92 L 140 92 L 140 104 L 90 104 Z" fill="#9e6d43" stroke="#3a332c" stroke-width="4.4"/>',
    '  <path d="M 94 96 L 136 96" fill="none" stroke="#d4ab82" stroke-width="2.6"/>',
    '  <!-- 右の縦桟 -->',
    '  <path d="M 132 48 L 144 50 L 144 146 L 132 146 Z" fill="#9e6d43" stroke="#3a332c" stroke-width="4.8"/>',
    '  <path d="M 137 54 L 137 140" fill="none" stroke="#d4ab82" stroke-width="2.8"/>',
    '  <!-- 下の横桟 -->',
    '  <path d="M 88 140 L 142 138 C 146 140 146 150 140 152 L 88 154 Z" fill="#9e6d43" stroke="#3a332c" stroke-width="4.8"/>',
    '  <path d="M 94 145 L 136 144" fill="none" stroke="#d4ab82" stroke-width="2.8"/>',
    '  <!-- 木の引き手（素朴な木栓） -->',
    '  <rect x="122" y="108" width="8" height="16" rx="3" fill="#6b4527" stroke="#3a332c" stroke-width="3.2"/>',
    '</g>'
  ].join('');

  /* =========================================================
     門 — 左右一対の扉を並べた両開きの門（甲骨文「門」に一致）
     ========================================================= */
  var MON_SVG = [
    '<g stroke-linecap="round" stroke-linejoin="round">',
    '  <!-- 左の扉の板 -->',
    '  <path d="M 52 62 L 86 62 L 86 146 L 52 146 Z" fill="#f4dec2" stroke="#3a332c" stroke-width="4"/>',
    '  <path d="M 52 92 L 86 92 M 52 120 L 86 120" fill="none" stroke="#d4ab82" stroke-width="3.8"/>',
    '  <!-- 右の扉の板 -->',
    '  <path d="M 112 54 L 146 54 L 146 146 L 112 146 Z" fill="#f4dec2" stroke="#3a332c" stroke-width="4"/>',
    '  <path d="M 112 92 L 146 92 M 112 120 L 146 120" fill="none" stroke="#d4ab82" stroke-width="3.8"/>',
    '  <!-- 左の外柱（軸柱） -->',
    '  <path d="M 34 20 C 34 16 42 14 48 16 C 52 18 52 24 52 30 L 52 174 C 52 182 38 182 38 174 Z" fill="#9e6d43" stroke="#3a332c" stroke-width="5"/>',
    '  <path d="M 42 22 L 44 172" fill="none" stroke="#d4ab82" stroke-width="3.2"/>',
    '  <!-- 左の内柱 -->',
    '  <path d="M 82 58 C 82 54 90 54 94 58 L 96 150 C 96 158 82 158 82 150 Z" fill="#9e6d43" stroke="#3a332c" stroke-width="4.8"/>',
    '  <path d="M 88 64 L 89 148" fill="none" stroke="#d4ab82" stroke-width="3"/>',
    '  <!-- 左の上の横木 -->',
    '  <path d="M 42 50 C 42 44 48 42 54 44 C 68 50 82 56 94 60 C 100 62 98 72 92 72 C 76 68 58 64 46 62 C 42 60 42 56 42 50 Z" fill="#9e6d43" stroke="#3a332c" stroke-width="5"/>',
    '  <!-- 左の下の横木 -->',
    '  <path d="M 42 142 C 60 148 78 150 94 148 C 100 148 100 158 94 160 C 76 164 56 162 42 156 C 38 154 38 146 42 142 Z" fill="#9e6d43" stroke="#3a332c" stroke-width="5"/>',
    '  <!-- 右の外柱（軸柱） -->',
    '  <path d="M 154 24 C 154 20 162 18 166 22 C 170 26 170 32 170 38 L 166 174 C 166 182 152 182 152 174 Z" fill="#9e6d43" stroke="#3a332c" stroke-width="5"/>',
    '  <path d="M 160 34 L 158 172" fill="none" stroke="#d4ab82" stroke-width="3.2"/>',
    '  <!-- 右の内柱 -->',
    '  <path d="M 106 48 C 106 44 114 44 118 48 L 120 150 C 120 158 106 158 106 150 Z" fill="#9e6d43" stroke="#3a332c" stroke-width="4.8"/>',
    '  <path d="M 112 54 L 113 148" fill="none" stroke="#d4ab82" stroke-width="3"/>',
    '  <!-- 右の上の横木 -->',
    '  <path d="M 104 40 C 104 34 110 32 116 34 C 130 40 146 44 158 46 C 164 48 164 58 158 58 C 140 56 120 52 106 50 C 102 48 102 44 104 40 Z" fill="#9e6d43" stroke="#3a332c" stroke-width="5"/>',
    '  <!-- 右の下の横木 -->',
    '  <path d="M 106 142 C 122 148 140 148 156 144 C 162 142 164 152 158 156 C 140 160 120 160 106 154 C 100 152 102 144 106 142 Z" fill="#9e6d43" stroke="#3a332c" stroke-width="5"/>',
    '  <!-- 扉の貫（ぬき）の留め木 -->',
    '  <circle cx="68" cy="76" r="4.5" fill="#6b4527" stroke="#3a332c" stroke-width="2.8"/>',
    '  <circle cx="128" cy="72" r="4.5" fill="#6b4527" stroke="#3a332c" stroke-width="2.8"/>',
    '  <circle cx="68" cy="120" r="4.5" fill="#6b4527" stroke="#3a332c" stroke-width="2.8"/>',
    '  <circle cx="128" cy="118" r="4.5" fill="#6b4527" stroke="#3a332c" stroke-width="2.8"/>',
    '  <!-- 左右の合わせ取っ手（青銅環） -->',
    '  <circle cx="96" cy="108" r="5.5" fill="#b58524" stroke="#3a332c" stroke-width="3.2"/>',
    '  <circle cx="106" cy="112" r="5.5" fill="#b58524" stroke="#3a332c" stroke-width="3.2"/>',
    '</g>'
  ].join('');

  /* =========================================================
     市 — 金文・小篆の実形: 人が行き来する足（止・之）と交易広場の区画（囲い）
     ========================================================= */
  var SHI_SVG = [
    '<g stroke-linecap="round" stroke-linejoin="round">',
    '  <!-- 市の区画を囲う土壇・柵の土台（上部の広場） -->',
    '  <path d="M 52 72 C 74 62 130 62 154 72 C 160 76 160 96 152 102 C 128 110 78 110 52 102 C 44 96 44 76 52 72 Z" fill="#d4ab82" stroke="#3a332c" stroke-width="4.8"/>',
    '  <path d="M 60 80 C 82 74 124 74 146 80" fill="none" stroke="#f4dec2" stroke-width="3.2"/>',
    '  <!-- 広場を仕切る木の区画杭（左右） -->',
    '  <rect x="46" y="64" width="12" height="36" rx="4" fill="#9e6d43" stroke="#3a332c" stroke-width="4.2"/>',
    '  <rect x="144" y="64" width="12" height="36" rx="4" fill="#9e6d43" stroke="#3a332c" stroke-width="4.2"/>',
    '  <!-- 広場で行き交う足（止・之: 上段中央〜左へ踏み出す足形） -->',
    '  <path d="M 102 34 C 110 34 114 40 112 48 L 110 60 L 122 54 C 128 52 134 58 130 66 C 124 74 114 78 102 78 L 86 78 C 76 78 70 72 72 64 C 74 56 80 50 88 48 C 90 40 96 34 102 34 Z" fill="#f4dec2" stroke="#3a332c" stroke-width="4.6"/>',
    '  <path d="M 88 52 C 94 50 100 50 106 52" fill="none" stroke="#3a332c" stroke-width="2.8"/>',
    '  <path d="M 84 68 C 94 72 110 72 120 66" fill="none" stroke="#d6b692" stroke-width="3.2"/>',
    '  <!-- 広場に並べた交易の品（土器の壺と穀物の籠） -->',
    '  <ellipse cx="72" cy="92" rx="10" ry="8" fill="#e36846" stroke="#3a332c" stroke-width="3.6"/>',
    '  <rect x="68" y="81" width="8" height="5" rx="2" fill="#e36846" stroke="#3a332c" stroke-width="3"/>',
    '  <ellipse cx="132" cy="92" rx="11" ry="8" fill="#e8b84b" stroke="#3a332c" stroke-width="3.6"/>',
    '  <path d="M 124 90 C 130 86 136 86 140 90" fill="none" stroke="#fae39e" stroke-width="2.4"/>',
    '  <!-- 下部: 広場へ通じる区画の囲い道と入口（金文下部の骨格に一致） -->',
    '  <path d="M 96 106 L 112 106 L 114 148 C 114 158 106 164 96 166 L 82 164 C 76 162 76 152 84 150 L 96 148 Z" fill="#9e6d43" stroke="#3a332c" stroke-width="4.8"/>',
    '  <path d="M 103 112 L 104 150" fill="none" stroke="#d4ab82" stroke-width="3"/>',
    '  <!-- 区画の境石 -->',
    '  <ellipse cx="88" cy="158" rx="12" ry="7" fill="#8e9aa3" stroke="#3a332c" stroke-width="4"/>',
    '  <path d="M 82 156 C 86 154 90 154 94 156" fill="none" stroke="#cbd4db" stroke-width="2.4"/>',
    '</g>'
  ].join('');

  /* =========================================================
     京 — 高台の上に建てた古代の物見の楼閣（甲骨文「京」に一致）
     ========================================================= */
  var KYO_SVG = [
    '<g stroke-linecap="round" stroke-linejoin="round">',
    '  <!-- 茅葺きの大きな三角屋根 -->',
    '  <path d="M 102 18 C 88 34 66 54 48 72 C 46 76 46 84 48 86 L 158 82 C 160 80 160 72 158 70 C 138 52 120 34 102 18 Z" fill="#d4ab82" stroke="#3a332c" stroke-width="5"/>',
    '  <path d="M 102 30 C 90 42 74 58 60 74" fill="none" stroke="#f4dec2" stroke-width="3.8"/>',
    '  <path d="M 106 32 C 120 44 136 60 150 76" fill="none" stroke="#f4dec2" stroke-width="3.8"/>',
    '  <path d="M 84 54 L 96 50 M 116 52 L 128 56" fill="none" stroke="#9e6d43" stroke-width="3"/>',
    '  <!-- 棟飾り -->',
    '  <circle cx="102" cy="22" r="5.2" fill="#e8b84b" stroke="#3a332c" stroke-width="3.4"/>',
    '  <!-- 物見の楼閣の壁と古代の木格子窓 -->',
    '  <path d="M 78 84 L 130 82 L 130 122 L 78 124 Z" fill="#f4dec2" stroke="#3a332c" stroke-width="4.8"/>',
    '  <rect x="92" y="92" width="24" height="22" rx="2" fill="#5d432c" stroke="#3a332c" stroke-width="3.8"/>',
    '  <path d="M 100 92 L 100 114 M 108 92 L 108 114 M 92 103 L 116 103" fill="none" stroke="#d4ab82" stroke-width="2.6"/>',
    '  <!-- 高床の横梁 -->',
    '  <path d="M 52 122 C 86 116 126 114 156 120 C 162 122 162 134 154 134 C 124 130 86 132 54 136 C 48 134 48 124 52 122 Z" fill="#9e6d43" stroke="#3a332c" stroke-width="5"/>',
    '  <path d="M 62 128 C 92 122 126 120 150 126" fill="none" stroke="#d4ab82" stroke-width="3"/>',
    '  <!-- 高台を支える三本の太い柱 -->',
    '  <path d="M 56 134 L 68 134 L 70 176 L 58 176 Z" fill="#9e6d43" stroke="#3a332c" stroke-width="4.8"/>',
    '  <path d="M 98 134 L 110 134 L 112 180 L 100 180 Z" fill="#9e6d43" stroke="#3a332c" stroke-width="4.8"/>',
    '  <path d="M 140 132 L 152 132 L 154 170 L 142 170 Z" fill="#9e6d43" stroke="#3a332c" stroke-width="4.8"/>',
    '  <path d="M 68 158 L 100 150 M 112 156 L 140 148" fill="none" stroke="#6b4527" stroke-width="3.4"/>',
    '  <path d="M 62 140 L 64 172 M 103 140 L 105 176 M 146 138 L 148 166" fill="none" stroke="#d4ab82" stroke-width="2.8"/>',
    '</g>'
  ].join('');

  /* =========================================================
     台（本字: 臺）— 高く築いた土台の上の物見台（小篆「臺」に一致）
     ========================================================= */
  var DAI_SVG = [
    '<g stroke-linecap="round" stroke-linejoin="round">',
    '  <!-- 頂上の物見やぐらの三角屋根と棟飾り -->',
    '  <path d="M 98 24 L 136 52 L 60 52 Z" fill="#d4ab82" stroke="#3a332c" stroke-width="4.8"/>',
    '  <path d="M 98 32 L 75 48 M 98 32 L 121 48" fill="none" stroke="#f4dec2" stroke-width="3"/>',
    '  <path d="M 86 44 L 110 44" fill="none" stroke="#9e6d43" stroke-width="2.6"/>',
    '  <circle cx="98" cy="24" r="5" fill="#e8b84b" stroke="#3a332c" stroke-width="3.4"/>',
    '  <!-- 上階の物見室（土壁と木の柱・格子窓） -->',
    '  <rect x="68" y="52" width="60" height="26" rx="2" fill="#f4dec2" stroke="#3a332c" stroke-width="4.6"/>',
    '  <path d="M 75 52 L 75 78 M 121 52 L 121 78" fill="none" stroke="#9e6d43" stroke-width="4"/>',
    '  <rect x="85" y="58" width="26" height="16" rx="2" fill="#5d432c" stroke="#3a332c" stroke-width="3.2"/>',
    '  <path d="M 98 58 L 98 74 M 85 66 L 111 66" fill="none" stroke="#d4ab82" stroke-width="2.4"/>',
    '  <!-- 中段の大きく左右へ張り出したひさし・物見回廊（小篆「冖」に呼応） -->',
    '  <path d="M 46 76 L 150 76 L 156 96 L 146 98 L 144 92 L 52 92 L 50 98 L 40 96 Z" fill="#9e6d43" stroke="#3a332c" stroke-width="4.8"/>',
    '  <path d="M 52 83 L 144 83" fill="none" stroke="#d4ab82" stroke-width="3.2"/>',
    '  <path d="M 62 76 L 62 90 M 80 76 L 80 90 M 116 76 L 116 90 M 134 76 L 134 90" fill="none" stroke="#6b4527" stroke-width="2.6"/>',
    '  <!-- 高く築いた幅広の土台・版築と石垣の基壇（小篆「臺」下部に呼応） -->',
    '  <path d="M 48 94 L 148 94 L 154 168 L 42 168 Z" fill="#d4ab82" stroke="#3a332c" stroke-width="5"/>',
    '  <!-- 版築の土層と左右の隅石積み -->',
    '  <path d="M 47 116 L 149 116 M 45 138 L 151 138 M 43 156 L 153 156" fill="none" stroke="#9e6d43" stroke-width="3"/>',
    '  <path d="M 52 102 L 50 162" fill="none" stroke="#f4dec2" stroke-width="3.4"/>',
    '  <path d="M 144 102 L 146 162" fill="none" stroke="#b58d63" stroke-width="3"/>',
    '  <path d="M 64 94 L 63 116 M 132 94 L 133 116 M 72 116 L 71 138 M 124 116 L 125 138 M 62 138 L 61 156 M 134 138 L 135 156" fill="none" stroke="#9e6d43" stroke-width="2.4"/>',
    '  <!-- 基壇の中央の入り口（門）と石枠 -->',
    '  <path d="M 78 168 L 78 124 C 78 114 86 108 98 108 C 110 108 118 114 118 124 L 118 168 Z" fill="#6b4527" stroke="#3a332c" stroke-width="4.4"/>',
    '  <path d="M 86 168 L 86 126 C 86 120 91 116 98 116 C 105 116 110 120 110 126 L 110 168 Z" fill="#4a311e" stroke="#3a332c" stroke-width="3"/>',
    '  <!-- 入口の石段 -->',
    '  <rect x="82" y="156" width="32" height="6" rx="1" fill="#8e9aa3" stroke="#3a332c" stroke-width="2.6"/>',
    '  <rect x="78" y="162" width="40" height="6" rx="1" fill="#cbd4db" stroke="#3a332c" stroke-width="2.6"/>',
    '  <!-- 地面の幅広い石敷き台座 -->',
    '  <path d="M 39 166 L 157 166 L 157 177 L 39 177 Z" fill="#8e9aa3" stroke="#3a332c" stroke-width="4.6"/>',
    '  <path d="M 46 171 L 150 171" fill="none" stroke="#cbd4db" stroke-width="2.8"/>',
    '</g>'
  ].join('');

  /* =========================================================
     弓 — 弦を張ってしなる弓（甲骨文「弓」の縦長シルエットに一致）
     ========================================================= */
  var KYU_SVG = [
    '<g stroke-linecap="round" stroke-linejoin="round">',
    '  <!-- 弓の弦（上下の弓弭を結ぶ） -->',
    '  <path d="M 108 26 L 112 174" fill="none" stroke="#3a332c" stroke-width="7"/>',
    '  <path d="M 108 26 L 112 174" fill="none" stroke="#f4dec2" stroke-width="2.8"/>',
    '  <!-- しなる木の弓身（甲骨文の緩やかなS字反りに一致） -->',
    '  <path d="M 108 26 C 92 32 82 48 82 68 C 82 84 96 92 104 100 C 92 108 78 122 80 142 C 82 160 96 170 112 174" fill="none" stroke="#3a332c" stroke-width="15"/>',
    '  <path d="M 108 26 C 92 32 82 48 82 68 C 82 84 96 92 104 100 C 92 108 78 122 80 142 C 82 160 96 170 112 174" fill="none" stroke="#9e6d43" stroke-width="8.4"/>',
    '  <path d="M 104 30 C 92 36 84 50 84 68 C 84 80 94 88 102 96" fill="none" stroke="#d4ab82" stroke-width="2.6"/>',
    '  <path d="M 100 108 C 88 116 82 128 83 142 C 85 156 96 164 108 170" fill="none" stroke="#d4ab82" stroke-width="2.6"/>',
    '  <!-- 弓弭（上下の弦かけ） -->',
    '  <circle cx="108" cy="26" r="5.5" fill="#b58524" stroke="#3a332c" stroke-width="3.4"/>',
    '  <circle cx="112" cy="174" r="5.5" fill="#b58524" stroke="#3a332c" stroke-width="3.4"/>',
    '  <!-- 中央の握り革 -->',
    '  <ellipse cx="102" cy="100" rx="9" ry="12" fill="#e36846" stroke="#3a332c" stroke-width="3.8"/>',
    '  <path d="M 96 96 L 108 98 M 96 104 L 108 106" fill="none" stroke="#c45c5c" stroke-width="2.6"/>',
    '</g>'
  ].join('');

  /* =========================================================
     矢 — 矢じり・軸・羽根を備えた矢（甲骨文「矢」に一致）
     ========================================================= */
  var YA_SVG = [
    '<g stroke-linecap="round" stroke-linejoin="round">',
    '  <!-- 矢じり（石・青銅の鏃） -->',
    '  <path d="M 103 12 C 112 28 126 46 134 62 C 124 58 114 54 106 50 L 106 66 L 100 66 L 100 50 C 92 54 82 58 72 64 C 80 46 94 26 103 12 Z" fill="#cbd4db" stroke="#3a332c" stroke-width="5"/>',
    '  <path d="M 103 24 C 108 36 116 46 122 54" fill="none" stroke="#ffffff" stroke-width="3.4"/>',
    '  <path d="M 100 50 L 102 62" fill="none" stroke="#8e9aa3" stroke-width="3"/>',
    '  <!-- 矢の軸（木の箆） -->',
    '  <path d="M 98 60 L 110 60 L 110 184 L 98 184 Z" fill="#9e6d43" stroke="#3a332c" stroke-width="4.8"/>',
    '  <path d="M 104 62 L 104 178" fill="none" stroke="#d4ab82" stroke-width="3"/>',
    '  <!-- 羽根（下部に左右へ開く） -->',
    '  <path d="M 98 140 C 86 152 78 168 76 184 C 88 178 98 166 102 152 Z" fill="#68a365" stroke="#3a332c" stroke-width="4.4"/>',
    '  <path d="M 110 138 C 122 148 130 162 132 178 C 120 172 112 162 106 150 Z" fill="#68a365" stroke="#3a332c" stroke-width="4.4"/>',
    '  <path d="M 94 150 C 90 160 86 170 84 178 M 114 148 C 118 158 122 166 126 172" fill="none" stroke="#b5dcb0" stroke-width="3"/>',
    '  <!-- 羽根の結び -->',
    '  <path d="M 96 130 C 104 126 112 126 120 130 C 120 138 114 142 108 142 C 102 142 96 138 96 130 Z" fill="#e36846" stroke="#3a332c" stroke-width="3.6"/>',
    '</g>'
  ].join('');

  /* =========================================================
     刀 — 古代の片刃の小刀（甲骨文「刀」のシルエットに一致）
     ========================================================= */
  var TOU_SVG = [
    '<g stroke-linecap="round" stroke-linejoin="round">',
    '  <!-- 古代の片刃の刀身（緩やかに反る青銅・鉄の刃） -->',
    '  <path d="M 112 20 C 100 34 92 52 90 74 C 88 94 94 114 102 132 C 108 146 106 162 96 178 C 106 168 114 152 114 134 C 114 116 108 100 104 82 C 101 62 104 42 112 20 Z" fill="#cbd4db" stroke="#3a332c" stroke-width="4.6"/>',
    '  <!-- 刀の背（峰の厚みの影）と刃先の光沢 -->',
    '  <path d="M 110 28 C 103 46 102 64 104 82 C 107 100 112 116 112 132" fill="none" stroke="#8e9aa3" stroke-width="3"/>',
    '  <path d="M 104 38 C 96 54 93 70 93 84 C 94 98 99 112 105 124" fill="none" stroke="#f4fafe" stroke-width="2.6"/>',
    '  <!-- 素朴な木の柄（古代の片刃小刀の柄） -->',
    '  <path d="M 96 112 L 84 128 C 82 132 86 138 92 136 L 106 122 Z" fill="#9e6d43" stroke="#3a332c" stroke-width="4.4"/>',
    '  <path d="M 88 128 L 99 117" fill="none" stroke="#d4ab82" stroke-width="2.6"/>',
    '  <!-- 柄を留める簡素な紐巻き -->',
    '  <path d="M 94 116 L 101 124 M 90 121 L 97 129" fill="none" stroke="#6b4527" stroke-width="2.6"/>',
    '</g>'
  ].join('');

  window.APP17_V2_ITEMS.push(
    /* 家（宀＋豕・部品合成） */
    {
      char: '家',
      mode: 'ideograph',
      components: [
        { glyph: '宀', label: 'やね（宀）' },
        { glyph: '豕', label: 'ぶた（豕）' }
      ],
      illustrationParts: [
        { part: '宀', box: { x: 26, y: 14, w: 148, h: 174 }, preserveAspectRatio: 'none' },
        { part: '豕', box: { x: 56, y: 78, w: 88, h: 100 }, preserveAspectRatio: 'none' }
      ]
    },
    /* 戸（旧字: 戶） */
    {
      char: '戸',
      mode: 'pictograph',
      illustrationSvg: TO_SVG
    },
    /* 門 */
    {
      char: '門',
      mode: 'pictograph',
      illustrationSvg: MON_SVG
    },
    /* 室（宀＋至・部品合成） */
    {
      char: '室',
      mode: 'phono',
      components: [
        { glyph: '宀', label: 'やね（宀）' },
        { glyph: '至', label: 'シ→シツ（音）' }
      ],
      illustrationParts: [
        { part: '宀', box: { x: 28, y: 12, w: 144, h: 170 }, preserveAspectRatio: 'none' },
        { part: '至', box: { x: 56, y: 66, w: 88, h: 114 }, preserveAspectRatio: 'none' }
      ]
    },
    /* 店（广＋占・部品合成） */
    {
      char: '店', originFit: 1,
      mode: 'phono',
      components: [
        { glyph: '广', label: '屋根のある建物（广）' },
        { glyph: '占', label: 'セン→テン（音）' }
      ],
      illustrationParts: [
        { part: '广', box: { x: -15.9, y: -8.2, w: 231.1, h: 228.4 }, preserveAspectRatio: 'none' },
        { part: '占', box: { x: 26.8, y: 59.4, w: 160.9, h: 139.9 }, preserveAspectRatio: 'none' }
      ]
    },
    /* 市（止・之＋区画の囲い） */
    {
      char: '市',
      mode: 'ideograph',
      components: [
        { glyph: '止', label: '行き来する足（止・之）' },
        { glyph: '冂', label: '区画・囲い' }
      ],
      illustrationSvg: SHI_SVG
    },
    /* 京 */
    {
      char: '京',
      mode: 'pictograph',
      illustrationSvg: KYO_SVG
    },
    /* 国（旧字: 國＝囗＋或・部品合成） */
    {
      char: '国',
      mode: 'ideograph',
      components: [
        { glyph: '囗', label: 'かこい（囗）' },
        { glyph: '或', label: '町とほこ（或・コク）' }
      ],
      illustrationParts: [
        { part: '囗', box: { x: -10, y: 6, w: 220, h: 190 }, preserveAspectRatio: 'none' },
        { part: '或', box: { x: 54, y: 42, w: 92, h: 118 }, preserveAspectRatio: 'none' }
      ]
    },
    /* 社（礻＋土・部品合成） */
    {
      char: '社',
      mode: 'phono',
      components: [
        { glyph: '礻', label: 'まつりごと（礻）' },
        { glyph: '土', label: 'ト（音）' }
      ],
      illustrationParts: [
        { part: '礻', box: { x: 5, y: 6, w: 123, h: 188 }, preserveAspectRatio: 'none' },
        { part: '土', box: { x: 55, y: 11, w: 150, h: 150 } }
      ]
    },
    /* 寺（止＝之＋寸・部品合成） */
    {
      char: '寺',
      mode: 'phono',
      components: [
        { glyph: '止', label: 'ジ（音・止＝之）' },
        { glyph: '寸', label: 'て（寸）' }
      ],
      illustrationParts: [
        { part: '止', box: { x: 46, y: 8, w: 108, h: 96 }, preserveAspectRatio: 'none' },
        { part: '寸', box: { x: 58, y: 88, w: 86, h: 96 }, preserveAspectRatio: 'none' }
      ]
    },
    /* 園（囗＋袁・部品合成） */
    {
      char: '園',
      mode: 'phono',
      components: [
        { glyph: '囗', label: 'かこい（囗）' },
        { glyph: '袁', label: 'エン（音）' }
      ],
      illustrationParts: [
        { part: '囗', box: { x: 6, y: 3, w: 197, h: 197 }, preserveAspectRatio: 'none' },
        { part: '袁', box: { x: 31, y: 33, w: 141, h: 149 }, preserveAspectRatio: 'none' }
      ]
    },
    /* 場（土＋昜・部品合成） */
    {
      char: '場',
      mode: 'phono',
      components: [
        { glyph: '土', label: 'つちへん（土）' },
        { glyph: '昜', label: 'ヨウ→ジョウ（音）' }
      ],
      illustrationParts: [
        { part: '土', box: { x: 4, y: 34, w: 92, h: 136 }, preserveAspectRatio: 'none' },
        { part: '昜', box: { x: 76, y: 12, w: 118, h: 176 }, preserveAspectRatio: 'none' }
      ]
    },
    /* 広（旧字: 廣＝广＋黄・部品合成・小篆「廣」に最適整合） */
    {
      char: '広',
      mode: 'phono',
      components: [
        { glyph: '广', label: '大きな屋根の建物（广）' },
        { glyph: '黄', label: 'コウ（音・旧字「廣」）' }
      ],
      illustrationParts: [
        { part: '广', box: { x: 20, y: 18, w: 158, h: 166 }, preserveAspectRatio: 'none' },
        { part: '黄', box: { x: 66, y: 62, w: 86, h: 112 }, preserveAspectRatio: 'none' }
      ]
    },
    /* 間（本字: 閒＝門＋月・小篆「閒」に合わせ門の両扉のすき間中央に月を配置） */
    {
      char: '間',
      mode: 'ideograph',
      components: [
        { glyph: '門', label: 'もん（門）' },
        { glyph: '月', label: 'つき（月・本字「閒」）' }
      ],
      illustrationParts: [
        { part: '門', box: { x: 30, y: 11, w: 140, h: 182 }, preserveAspectRatio: 'none' },
        { part: '月', box: { x: 60, y: 68, w: 82, h: 98 }, preserveAspectRatio: 'none' }
      ]
    },
    /* 台（本字: 臺・高く築いた物見台の象形） */
    {
      char: '台',
      mode: 'pictograph',
      illustrationSvg: DAI_SVG
    },
    /* 弓 */
    {
      char: '弓',
      mode: 'pictograph',
      illustrationSvg: KYU_SVG
    },
    /* 矢 */
    {
      char: '矢',
      mode: 'pictograph',
      illustrationSvg: '<g data-origin-fit="1" transform="translate(19.499 13.8505) scale(0.78 0.8791)">' + YA_SVG + '</g>'
    },
    /* 刀 */
    {
      char: '刀',
      mode: 'pictograph',
      illustrationSvg: TOU_SVG
    },
    /* 工（共通パーツ「工」の甲骨文一致イラストを再利用） */
    {
      char: '工',
      mode: 'pictograph',
      illustrationSvg: (window.APP17_V2_RADICALS || {})['工']
    },
    /* 船（舟＋㕣・部品合成） */
    {
      char: '船',
      mode: 'phono',
      components: [
        { glyph: '舟', label: 'ふねへん（舟）' },
        { glyph: '㕣', label: 'エン→セン（音）' }
      ],
      illustrationParts: [
        { part: '舟', box: { x: 14, y: 16, w: 86, h: 168 }, preserveAspectRatio: 'none' },
        { part: '㕣', box: { x: 98, y: 20, w: 86, h: 160 }, preserveAspectRatio: 'none' }
      ]
    },
    /* 紙（糸＋氏・部品合成） */
    {
      char: '紙',
      mode: 'phono',
      components: [
        { glyph: '糸', label: 'いとへん（糸）' },
        { glyph: '氏', label: 'シ（音）' }
      ],
      illustrationParts: [
        { part: '糸', box: { x: 30, y: 12, w: 82, h: 176 }, preserveAspectRatio: 'none' },
        { part: '氏', box: { x: 84, y: 16, w: 78, h: 168 }, preserveAspectRatio: 'none' }
      ]
    },
    /* 細（糸＋囟・部品合成） */
    {
      char: '細',
      mode: 'phono',
      components: [
        { glyph: '糸', label: 'いとへん（糸）' },
        { glyph: '囟', label: 'シン→サイ（音・頭蓋骨）' }
      ],
      illustrationParts: [
        { part: '糸', box: { x: 28, y: 12, w: 84, h: 176 }, preserveAspectRatio: 'none' },
        { part: '囟', box: { x: 88, y: 30, w: 72, h: 138 }, preserveAspectRatio: 'none' }
      ]
    },
    /* 線（糸＋泉・部品合成） */
    {
      char: '線',
      mode: 'phono',
      components: [
        { glyph: '糸', label: 'いとへん（糸）' },
        { glyph: '泉', label: 'セン（音）' }
      ],
      illustrationParts: [
        { part: '糸', box: { x: 28, y: 10, w: 82, h: 180 }, preserveAspectRatio: 'none' },
        { part: '泉', box: { x: 88, y: 14, w: 72, h: 172 }, preserveAspectRatio: 'none' }
      ]
    },
    /* 組（糸＋且・部品合成） */
    {
      char: '組',
      mode: 'phono',
      components: [
        { glyph: '糸', label: 'いとへん（糸）' },
        { glyph: '且', label: 'ソ（音）' }
      ],
      illustrationParts: [
        { part: '糸', box: { x: 16, y: 20, w: 98, h: 152 }, preserveAspectRatio: 'none' },
        { part: '且', box: { x: 88, y: 30, w: 86, h: 136 }, preserveAspectRatio: 'none' }
      ]
    },
    /* 絵（旧字: 繪＝糸＋會・部品合成） */
    {
      char: '絵',
      mode: 'phono',
      components: [
        { glyph: '糸', label: 'いとへん（糸）' },
        { glyph: '會', label: 'カイ→エ（音・旧字「繪」）' }
      ],
      illustrationParts: [
        { part: '糸', box: { x: 26, y: 12, w: 82, h: 176 }, preserveAspectRatio: 'none' },
        { part: '會', box: { x: 86, y: 18, w: 76, h: 164 }, preserveAspectRatio: 'none' }
      ]
    },
    /* 画（旧字: 畫＝聿＋田・小篆「畫」に合わせ筆を持つ手＋幅広の田畑を配置） */
    {
      char: '画',
      mode: 'ideograph',
      components: [
        { glyph: '聿', label: '筆を持つ手（聿）' },
        { glyph: '田', label: 'たはた（田）' }
      ],
      illustrationParts: [
        { part: '聿', box: { x: 18, y: 14, w: 164, h: 98 }, preserveAspectRatio: 'none' },
        { part: '田', box: { x: 40, y: 100, w: 120, h: 84 }, preserveAspectRatio: 'none' }
      ]
    },
    /* 図（旧字: 圖＝囗＋啚・部品合成） */
    {
      char: '図',
      mode: 'ideograph',
      components: [
        { glyph: '囗', label: 'かこい（囗）' },
        { glyph: '啚', label: '穀倉・区画（啚）' }
      ],
      illustrationParts: [
        { part: '囗', box: { x: -34, y: 6, w: 268, h: 190 }, preserveAspectRatio: 'none' },
        { part: '啚', box: { x: 46, y: 40, w: 108, h: 120 }, preserveAspectRatio: 'none' }
      ]
    }
  );

})();
