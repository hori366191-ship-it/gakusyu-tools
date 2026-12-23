/* app17 v2 小4 うごき・くらし・自然（バッチ 4-6: 25字）
 * 形声: 隊・達・置・仲・沖・低・底・的・伝・徒・努・灯・特・徳・梨・熱
 * 会意: 孫・帯・典・働・栃・奈
 * 象形: 卒・単・兆
 * 各字の最古古文字（甲骨文・金文・小篆・大篆・部品古文字）の姿勢・重心・シルエットに一致させた
 * 図鑑トーンSVG。統一パレット（和紙 / 水 / 葉 / 木・土 / 太陽 / 金 / 肌 / 岩 / 藍 / 桃）＋墨線 #3a332c。
 * 部品合成（illustrationParts）は古文字 composite の parts[].box に一致させ、
 * 小1〜小3で作成済みの単体字 illustrationSvg と共通パーツ radicals*.js のみを参照する。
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
     卒 — 甲骨文「卒」: 兵士の衣服。山形の襟と、しるしの×印、
     裾が左下へ巻き込む長い衣。
     ========================================================= */
  var SOTSU_SVG = [
    '<g stroke-linecap="round" stroke-linejoin="round">',
    '  <!-- 卒: とがった襟（山形） -->',
    '  <path d="M 100 14 C 84 22 64 36 50 52" fill="none" stroke="#3a332c" stroke-width="10"/>',
    '  <path d="M 100 14 C 84 22 64 36 50 52" fill="none" stroke="#4d7ea8" stroke-width="5"/>',
    '  <path d="M 100 14 C 116 22 136 36 150 52" fill="none" stroke="#3a332c" stroke-width="10"/>',
    '  <path d="M 100 14 C 116 22 136 36 150 52" fill="none" stroke="#4d7ea8" stroke-width="5"/>',
    '  <circle cx="100" cy="14" r="8" fill="#e8b84b" stroke="#3a332c" stroke-width="3.8"/>',
    '  <!-- 卒: 内がわの襟 -->',
    '  <path d="M 100 36 C 92 44 84 52 78 60" fill="none" stroke="#3a332c" stroke-width="6"/>',
    '  <path d="M 100 36 C 108 44 116 52 122 60" fill="none" stroke="#3a332c" stroke-width="6"/>',
    '  <!-- 卒: 兵士の衣服の胴（腰がくびれる形） -->',
    '  <path d="M 78 58 C 62 66 52 82 56 100 L 72 124 L 58 160 C 56 174 72 184 88 180 C 96 176 98 168 100 160 C 102 168 104 176 112 180 C 128 184 144 174 142 160 L 128 124 L 144 100 C 148 82 138 66 122 58 C 114 70 106 76 100 76 C 94 76 86 70 78 58 Z" fill="#9fc3e0" stroke="#3a332c" stroke-width="5"/>',
    '  <!-- 卒: 合わせ目 -->',
    '  <path d="M 100 78 L 100 160" fill="none" stroke="#3a332c" stroke-width="3.6"/>',
    '  <!-- 卒: 衣服のしるし（二つの×印） -->',
    '  <path d="M 74 96 L 90 116 M 90 96 L 74 116" fill="none" stroke="#e36846" stroke-width="5"/>',
    '  <path d="M 110 96 L 126 116 M 126 96 L 110 116" fill="none" stroke="#e36846" stroke-width="5"/>',
    '  <!-- 卒: 腰の帯 -->',
    '  <path d="M 68 124 L 132 124" fill="none" stroke="#3a332c" stroke-width="10"/>',
    '  <path d="M 68 124 L 132 124" fill="none" stroke="#b58524" stroke-width="5"/>',
    '  <!-- 卒: 裾の巻き込み -->',
    '  <path d="M 64 164 C 56 174 46 184 34 184" fill="none" stroke="#3a332c" stroke-width="5.2"/>',
    '  ' + sparkle(38, 76, 4.2),
    '  ' + sparkle(166, 122, 4.0),
    '</g>'
  ].join('');

  /* =========================================================
     帯 — 甲骨文「帶」: 腰に巻くおび。上部の櫛形の飾り、
     両脇の飾り玉、中央の結び目、下に垂れるおびの端。
     ========================================================= */
  var OBI_SVG = [
    '<g stroke-linecap="round" stroke-linejoin="round">',
    '  <!-- 帯: 上部の櫛形の飾り -->',
    '  <rect x="62" y="18" width="18" height="32" rx="9" fill="#e8b84b" stroke="#3a332c" stroke-width="4.6"/>',
    '  <rect x="91" y="14" width="18" height="36" rx="9" fill="#fae39e" stroke="#3a332c" stroke-width="4.6"/>',
    '  <rect x="120" y="18" width="18" height="32" rx="9" fill="#e8b84b" stroke="#3a332c" stroke-width="4.6"/>',
    '  <path d="M 44 46 C 72 38 128 38 156 46" fill="none" stroke="#3a332c" stroke-width="5.2"/>',
    '  <!-- 帯: 両脇の飾り玉 -->',
    '  <circle cx="44" cy="68" r="8" fill="#fae39e" stroke="#3a332c" stroke-width="3.8"/>',
    '  <circle cx="44" cy="92" r="8" fill="#fae39e" stroke="#3a332c" stroke-width="3.8"/>',
    '  <circle cx="156" cy="68" r="8" fill="#fae39e" stroke="#3a332c" stroke-width="3.8"/>',
    '  <circle cx="156" cy="92" r="8" fill="#fae39e" stroke="#3a332c" stroke-width="3.8"/>',
    '  <!-- 帯: おび本体 -->',
    '  <path d="M 16 82 C 62 70 138 70 184 82 L 182 110 C 138 98 62 98 18 110 Z" fill="#4d7ea8" stroke="#3a332c" stroke-width="5"/>',
    '  <path d="M 24 90 C 64 80 136 80 176 90" fill="none" stroke="#bce2f2" stroke-width="4"/>',
    '  <!-- 帯: 結び目 -->',
    '  <path d="M 100 70 L 130 94 L 100 118 L 70 94 Z" fill="#e8b84b" stroke="#3a332c" stroke-width="4.8"/>',
    '  <circle cx="100" cy="94" r="8" fill="#e36846" stroke="#3a332c" stroke-width="3.6"/>',
    '  <!-- 帯: 垂れるおびの端 -->',
    '  <path d="M 78 122 C 70 142 62 160 54 178 C 50 188 66 192 72 182 C 80 164 90 142 96 126 Z" fill="#f8b195" stroke="#3a332c" stroke-width="4.6"/>',
    '  <path d="M 122 122 C 130 142 138 160 146 178 C 150 188 134 192 128 182 C 120 164 110 142 104 126 Z" fill="#f8b195" stroke="#3a332c" stroke-width="4.6"/>',
    '  <path d="M 96 122 C 96 146 98 164 102 184 C 103 192 116 190 114 180 C 110 162 108 144 106 122 Z" fill="#e88c8c" stroke="#3a332c" stroke-width="4.4"/>',
    '  ' + sparkle(34, 140, 4.2),
    '  ' + sparkle(170, 48, 4.0),
    '</g>'
  ].join('');

  /* =========================================================
     単 — 甲骨文「單」: 先のとがった盾。左右に突き出た角、
     胴に二つの穴、下に柄が伸びる。
     ========================================================= */
  var TAN_SVG = [
    '<g stroke-linecap="round" stroke-linejoin="round">',
    '  <!-- 単: 盾の左右の角 -->',
    '  <path d="M 74 58 C 62 46 46 34 42 20" fill="none" stroke="#3a332c" stroke-width="12"/>',
    '  <path d="M 74 58 C 62 46 46 34 42 20" fill="none" stroke="#b58524" stroke-width="6"/>',
    '  <circle cx="42" cy="20" r="9" fill="#e8b84b" stroke="#3a332c" stroke-width="4.2"/>',
    '  <path d="M 126 58 C 138 46 154 34 158 20" fill="none" stroke="#3a332c" stroke-width="12"/>',
    '  <path d="M 126 58 C 138 46 154 34 158 20" fill="none" stroke="#b58524" stroke-width="6"/>',
    '  <circle cx="158" cy="20" r="9" fill="#e8b84b" stroke="#3a332c" stroke-width="4.2"/>',
    '  <!-- 単: 盾の板 -->',
    '  <path d="M 56 54 C 84 46 116 46 144 54 C 152 78 152 108 142 130 C 128 146 112 154 100 158 C 88 154 72 146 58 130 C 48 108 48 78 56 54 Z" fill="#cbd4db" stroke="#3a332c" stroke-width="5.2"/>',
    '  <path d="M 68 66 C 88 60 112 60 132 66" fill="none" stroke="#e8eef2" stroke-width="4"/>',
    '  <!-- 単: 盾の二つの穴 -->',
    '  <ellipse cx="79" cy="94" rx="15" ry="11" fill="#fdfaf3" stroke="#3a332c" stroke-width="4.2"/>',
    '  <ellipse cx="121" cy="94" rx="15" ry="11" fill="#fdfaf3" stroke="#3a332c" stroke-width="4.2"/>',
    '  <!-- 単: 盾の柄 -->',
    '  <rect x="91" y="152" width="18" height="28" rx="8" fill="#9e6d43" stroke="#3a332c" stroke-width="4.8"/>',
    '  <path d="M 100 178 L 100 188" fill="none" stroke="#3a332c" stroke-width="6"/>',
    '  ' + sparkle(34, 110, 4.2),
    '  ' + sparkle(168, 112, 4.0),
    '</g>'
  ].join('');

  /* =========================================================
     置 — 部品古文字「置」: 上部に網（罒）、下に直（十・目・L字の台）。
     ========================================================= */
  var OKU_SVG = [
    '<g stroke-linecap="round" stroke-linejoin="round">',
    '  <!-- 置: 網（罒）のあみ目 -->',
    '  <path d="M 24 18 C 62 12 138 12 176 18 L 152 68 C 120 74 80 74 48 68 Z" fill="#bce2f2" stroke="#3a332c" stroke-width="5"/>',
    '  <path d="M 34 34 C 70 30 130 30 166 34" fill="none" stroke="#3a332c" stroke-width="3.8"/>',
    '  <path d="M 44 52 C 76 56 124 56 156 52" fill="none" stroke="#3a332c" stroke-width="3.8"/>',
    '  <path d="M 70 15 L 80 70 M 100 13 L 100 72 M 130 15 L 120 70" fill="none" stroke="#5fa8cc" stroke-width="3.6"/>',
    '  <!-- 置: 直の十 -->',
    '  <path d="M 100 74 L 100 118" fill="none" stroke="#3a332c" stroke-width="10"/>',
    '  <path d="M 100 74 L 100 118" fill="none" stroke="#cbd4db" stroke-width="5"/>',
    '  <!-- 置: 直の目 -->',
    '  <rect x="68" y="96" width="64" height="52" rx="8" fill="#fdfaf3" stroke="#3a332c" stroke-width="4.8"/>',
    '  <path d="M 70 114 L 130 114 M 70 130 L 130 130" fill="none" stroke="#3a332c" stroke-width="3.6"/>',
    '  <!-- 置: 直の底（L字の台） -->',
    '  <path d="M 54 158 L 54 178 C 54 186 62 188 74 186 L 148 174 C 160 172 160 160 148 160 L 84 168 L 84 158" fill="none" stroke="#3a332c" stroke-width="8"/>',
    '  <path d="M 56 164 L 56 176 C 56 182 62 183 72 181 L 144 170" fill="none" stroke="#8e9aa3" stroke-width="4"/>',
    '  ' + sparkle(36, 44, 4.0),
    '  ' + sparkle(168, 132, 4.0),
    '</g>'
  ].join('');

  /* =========================================================
     兆 — 甲骨文「兆」: 亀の甲を焼いてできたひび割れ。
     縦長の甲に、左右三本ずつの割れ筋が走る。
     ========================================================= */
  var CHOU_SVG = [
    '<g stroke-linecap="round" stroke-linejoin="round">',
    '  <!-- 兆: 亀の甲 -->',
    '  <path d="M 100 20 C 138 28 152 64 148 106 C 146 142 128 172 100 182 C 72 172 54 142 52 106 C 48 64 62 28 100 20 Z" fill="#d4ab82" stroke="#3a332c" stroke-width="5.2"/>',
    '  <!-- 兆: 甲のふち -->',
    '  <path d="M 100 28 C 128 36 140 66 137 104 C 135 136 122 160 100 170 C 78 160 65 136 63 104 C 60 66 72 36 100 28 Z" fill="#f4dec2" stroke="#3a332c" stroke-width="3.4"/>',
    '  <!-- 兆: 焼けたひび割れの筋（左） -->',
    '  <path d="M 82 46 C 76 72 72 100 66 130" fill="none" stroke="#3a332c" stroke-width="4.2"/>',
    '  <path d="M 94 52 C 90 76 88 96 86 116" fill="none" stroke="#3a332c" stroke-width="4.2"/>',
    '  <path d="M 76 88 C 82 106 86 128 88 150" fill="none" stroke="#e36846" stroke-width="3.4"/>',
    '  <!-- 兆: 焼けたひび割れの筋（右） -->',
    '  <path d="M 118 46 C 124 72 128 100 134 130" fill="none" stroke="#3a332c" stroke-width="4.2"/>',
    '  <path d="M 106 52 C 110 76 112 96 114 116" fill="none" stroke="#3a332c" stroke-width="4.2"/>',
    '  <path d="M 124 88 C 118 106 114 128 112 150" fill="none" stroke="#e36846" stroke-width="3.4"/>',
    '  ' + sparkle(38, 62, 4.2),
    '  ' + sparkle(162, 150, 4.0),
    '</g>'
  ].join('');

  /* =========================================================
     低 — 部品古文字「低」: 左に人（亻）、右に氐（曲がった根＋土台）。
     ========================================================= */
  var TEI_SVG = [
    '<g stroke-linecap="round" stroke-linejoin="round">',
    '  <!-- 低: 人（亻） -->',
    '  <circle cx="46" cy="44" r="14" fill="#f4dec2" stroke="#3a332c" stroke-width="4.8"/>',
    '  <path d="M 36 60 C 30 86 26 114 24 140 L 22 174 C 22 186 36 188 38 178 L 42 142 L 50 142 L 56 176 C 58 186 72 184 70 174 L 62 138 C 56 114 54 86 56 60 Z" fill="#4d7ea8" stroke="#3a332c" stroke-width="4.8"/>',
    '  <path d="M 42 72 C 52 86 60 96 66 102" fill="none" stroke="#3a332c" stroke-width="10"/>',
    '  <path d="M 42 72 C 52 86 60 96 66 102" fill="none" stroke="#4d7ea8" stroke-width="5"/>',
    '  <circle cx="68" cy="104" r="6" fill="#f4dec2" stroke="#3a332c" stroke-width="3.6"/>',
    '  <!-- 低: 氐の曲がった根 -->',
    '  <path d="M 166 44 C 148 40 128 48 114 64 C 102 78 100 96 112 108 C 124 120 144 116 156 102 C 164 92 162 78 150 74" fill="none" stroke="#3a332c" stroke-width="11"/>',
    '  <path d="M 166 44 C 148 40 128 48 114 64 C 102 78 100 96 112 108 C 124 120 144 116 156 102 C 164 92 162 78 150 74" fill="none" stroke="#d4ab82" stroke-width="5.4"/>',
    '  <!-- 低: 氐の土台 -->',
    '  <path d="M 140 92 L 140 150" fill="none" stroke="#3a332c" stroke-width="12"/>',
    '  <path d="M 140 92 L 140 150" fill="none" stroke="#9e6d43" stroke-width="6"/>',
    '  <path d="M 100 150 L 176 150" fill="none" stroke="#3a332c" stroke-width="12"/>',
    '  <path d="M 100 150 L 176 150" fill="none" stroke="#9e6d43" stroke-width="6"/>',
    '  <path d="M 92 176 L 180 176" fill="none" stroke="#3a332c" stroke-width="12"/>',
    '  <path d="M 92 176 L 180 176" fill="none" stroke="#9e6d43" stroke-width="6"/>',
    '  <path d="M 140 150 L 140 176" fill="none" stroke="#3a332c" stroke-width="12"/>',
    '  <path d="M 140 150 L 140 176" fill="none" stroke="#9e6d43" stroke-width="6"/>',
    '  ' + sparkle(72, 36, 3.8),
    '  ' + sparkle(172, 118, 3.8),
    '</g>'
  ].join('');

  /* =========================================================
     底 — 部品古文字「底」: 建物の屋根と崖（广）の下に氐。
     ========================================================= */
  var TEI2_SVG = [
    '<g stroke-linecap="round" stroke-linejoin="round">',
    '  <!-- 底: 屋根の飾り -->',
    '  <path d="M 100 20 L 100 34" fill="none" stroke="#3a332c" stroke-width="11"/>',
    '  <path d="M 100 20 L 100 34" fill="none" stroke="#e8b84b" stroke-width="5"/>',
    '  <!-- 底: 建物の屋根（广） -->',
    '  <path d="M 26 42 C 66 34 132 34 182 40" fill="none" stroke="#3a332c" stroke-width="12"/>',
    '  <path d="M 26 42 C 66 34 132 34 182 40" fill="none" stroke="#9e6d43" stroke-width="6"/>',
    '  <path d="M 38 40 C 34 90 30 142 26 188" fill="none" stroke="#3a332c" stroke-width="12"/>',
    '  <path d="M 38 40 C 34 90 30 142 26 188" fill="none" stroke="#9e6d43" stroke-width="6"/>',
    '  <!-- 底: 中の氐（曲がった根） -->',
    '  <path d="M 166 74 C 152 72 136 80 124 94 C 114 106 116 122 128 130 C 140 138 156 132 164 118 C 170 108 166 96 156 94" fill="none" stroke="#3a332c" stroke-width="9"/>',
    '  <path d="M 166 74 C 152 72 136 80 124 94 C 114 106 116 122 128 130 C 140 138 156 132 164 118 C 170 108 166 96 156 94" fill="none" stroke="#d4ab82" stroke-width="4.6"/>',
    '  <!-- 底: 中の氐（土台） -->',
    '  <path d="M 140 112 L 140 158" fill="none" stroke="#3a332c" stroke-width="11"/>',
    '  <path d="M 140 112 L 140 158" fill="none" stroke="#8e9aa3" stroke-width="5.4"/>',
    '  <path d="M 104 160 L 176 160" fill="none" stroke="#3a332c" stroke-width="11"/>',
    '  <path d="M 104 160 L 176 160" fill="none" stroke="#8e9aa3" stroke-width="5.4"/>',
    '  <path d="M 96 184 L 180 184" fill="none" stroke="#3a332c" stroke-width="11"/>',
    '  <path d="M 96 184 L 180 184" fill="none" stroke="#8e9aa3" stroke-width="5.4"/>',
    '  <path d="M 140 160 L 140 184" fill="none" stroke="#3a332c" stroke-width="11"/>',
    '  <path d="M 140 160 L 140 184" fill="none" stroke="#8e9aa3" stroke-width="5.4"/>',
    '  ' + sparkle(64, 86, 4.0),
    '</g>'
  ].join('');

  /* =========================================================
     的 — 小篆「的」: 左に白（明るいまと）、右に勺（柄のついたしゃもじ）。
     ========================================================= */
  var TEKI_SVG = [
    '<g stroke-linecap="round" stroke-linejoin="round">',
    '  <!-- 的: 白（明るいまと） -->',
    '  <ellipse cx="62" cy="100" rx="38" ry="52" fill="#fdfaf3" stroke="#3a332c" stroke-width="5.2"/>',
    '  <path d="M 30 88 C 48 84 76 84 94 88" fill="none" stroke="#3a332c" stroke-width="4"/>',
    '  <path d="M 30 112 C 48 108 76 108 94 112" fill="none" stroke="#3a332c" stroke-width="4"/>',
    '  <circle cx="62" cy="100" r="7" fill="#e8b84b" stroke="#3a332c" stroke-width="3.4"/>',
    '  <!-- 的: 勺（しゃもじ） -->',
    '  <path d="M 118 60 C 130 54 150 56 160 66 C 170 78 168 98 156 110 C 146 120 128 118 120 106 C 114 94 114 72 118 60 Z" fill="#cbd4db" stroke="#3a332c" stroke-width="5"/>',
    '  <circle cx="141" cy="88" r="7" fill="#3a332c"/>',
    '  <path d="M 124 110 C 120 132 114 156 106 176 C 102 186 118 190 122 178 C 130 154 134 132 136 112" fill="#d4ab82" stroke="#3a332c" stroke-width="4.8"/>',
    '  ' + sparkle(30, 36, 4.2),
    '  ' + sparkle(172, 148, 4.0),
    '</g>'
  ].join('');

  /* =========================================================
     典 — 甲骨文「典」: 机（丌）の上に神聖な書物（冊）をのせた形。
     ========================================================= */
  var TEN_SVG = [
    '<g stroke-linecap="round" stroke-linejoin="round">',
    '  <!-- 典: 書物（冊：竹簡をひもでとじたもの） -->',
    '  <rect x="46" y="30" width="22" height="94" rx="6" fill="#fae39e" stroke="#3a332c" stroke-width="4.4"/>',
    '  <rect x="72" y="24" width="22" height="100" rx="6" fill="#f0c766" stroke="#3a332c" stroke-width="4.4"/>',
    '  <rect x="98" y="24" width="22" height="100" rx="6" fill="#fae39e" stroke="#3a332c" stroke-width="4.4"/>',
    '  <rect x="124" y="30" width="22" height="94" rx="6" fill="#f0c766" stroke="#3a332c" stroke-width="4.4"/>',
    '  <path d="M 42 54 C 80 46 120 46 158 54" fill="none" stroke="#c45c5c" stroke-width="5"/>',
    '  <path d="M 42 100 C 80 92 120 92 158 100" fill="none" stroke="#c45c5c" stroke-width="5"/>',
    '  <!-- 典: 書物をのせる机（丌） -->',
    '  <path d="M 30 130 C 70 122 130 122 170 130 L 168 146 C 130 138 70 138 32 146 Z" fill="#9e6d43" stroke="#3a332c" stroke-width="5"/>',
    '  <path d="M 56 144 C 52 160 44 174 32 186" fill="none" stroke="#3a332c" stroke-width="12"/>',
    '  <path d="M 56 144 C 52 160 44 174 32 186" fill="none" stroke="#6b4527" stroke-width="6"/>',
    '  <path d="M 144 144 C 148 160 156 174 168 186" fill="none" stroke="#3a332c" stroke-width="12"/>',
    '  <path d="M 144 144 C 148 160 156 174 168 186" fill="none" stroke="#6b4527" stroke-width="6"/>',
    '  ' + sparkle(36, 82, 4.2),
    '  ' + sparkle(170, 96, 4.0),
    '</g>'
  ].join('');

  /* =========================================================
     伝 — 小篆「傳」: 左に人（亻）、右に云（たなびく雲と渦）。
     ========================================================= */
  var DEN_SVG = [
    '<g stroke-linecap="round" stroke-linejoin="round">',
    '  <!-- 人: 荷物を背負って歩く人 -->',
    '  <circle cx="81" cy="42" r="9.5" fill="#f4dec2" stroke="#3a332c" stroke-width="4.4"/>',
    '  <path d="M 76 35 C 78 31 84 31 87 34 C 89 37 88 40 86 42 C 84 38 80 37 77 39 Z" fill="#5a4636" stroke="#3a332c" stroke-width="3.2"/>',
    '  <circle cx="83" cy="42" r="1.8" fill="#3a332c"/>',
    '  <path d="M 76 51 C 72 62 69 72 67 80 C 64 85 63 90 64 93 C 68 96 74 92 78 87 C 81 80 83 70 86 59 Z" fill="#4d7ea8" stroke="#3a332c" stroke-width="4.4"/>',
    '  <path d="M 78 82 C 74 98 70 116 66 130 C 68 134 74 132 76 128 C 80 114 83 98 86 85 Z" fill="#2d5478" stroke="#3a332c" stroke-width="4.4"/>',
    '  <circle cx="65.5" cy="92" r="5.5" fill="#f4dec2" stroke="#3a332c" stroke-width="3.4"/>',
    '  <!-- 専: 背負った大きな糸巻き（布包み） -->',
    '  <path d="M 106 48 C 106 40 108 34 112 31 C 115 34 114 40 112 46 Z" fill="#e8b84b" stroke="#3a332c" stroke-width="3.8"/>',
    '  <path d="M 116 47 C 119 39 122 36 126 35 C 128 38 126 44 121 49 Z" fill="#e8b84b" stroke="#3a332c" stroke-width="3.8"/>',
    '  <path d="M 100 46 C 112 42 124 46 130 56 C 135 66 133 80 130 92 C 127 104 128 120 132 132 C 134 142 132 154 126 160 C 122 164 114 164 110 158 C 104 148 98 136 94 122 C 90 108 90 96 93 84 C 96 74 96 62 96 54 C 96 50 98 47 100 46 Z" fill="#fae39e" stroke="#3a332c" stroke-width="4.8"/>',
    '  <path d="M 98 68 C 110 62 122 64 130 72 M 94 96 C 108 90 122 92 132 100 M 100 128 C 110 122 122 124 130 132" fill="none" stroke="#b58524" stroke-width="3.4"/>',
    '  <ellipse cx="104" cy="106" rx="3.6" ry="6" fill="#fdfaf3" stroke="#3a332c" stroke-width="2.6"/>',
    '  <ellipse cx="118" cy="106" rx="3.6" ry="6" fill="#fdfaf3" stroke="#3a332c" stroke-width="2.6"/>',
    '  <path d="M 104 84 C 107 81 112 81 115 84" fill="none" stroke="#3a332c" stroke-width="3"/>',
    '  <path d="M 106 118 C 110 122 116 122 120 118" fill="none" stroke="#3a332c" stroke-width="3"/>',
    '  ' + sparkle(130, 118, 3.2),
    '  ' + sparkle(88, 146, 3),
    '</g>'
  ].join('');

  /* =========================================================
     徒 — 小篆「徒」: 左に歩く道（彳）、右に土。足あとを添える。
     ========================================================= */
  var TO_SVG = [
    '<g stroke-linecap="round" stroke-linejoin="round">',
    '  <!-- 徒: 歩く道（彳） -->',
    '  <path d="M 70 30 C 56 40 44 50 34 62" fill="none" stroke="#3a332c" stroke-width="11"/>',
    '  <path d="M 70 30 C 56 40 44 50 34 62" fill="none" stroke="#b58524" stroke-width="5.4"/>',
    '  <path d="M 76 56 C 62 68 50 80 40 94" fill="none" stroke="#3a332c" stroke-width="11"/>',
    '  <path d="M 76 56 C 62 68 50 80 40 94" fill="none" stroke="#b58524" stroke-width="5.4"/>',
    '  <path d="M 70 100 C 58 116 46 136 36 158" fill="none" stroke="#3a332c" stroke-width="11"/>',
    '  <path d="M 70 100 C 58 116 46 136 36 158" fill="none" stroke="#b58524" stroke-width="5.4"/>',
    '  <path d="M 30 170 C 50 182 78 184 102 174" fill="none" stroke="#3a332c" stroke-width="9"/>',
    '  <path d="M 30 170 C 50 182 78 184 102 174" fill="none" stroke="#8e9aa3" stroke-width="4.4"/>',
    '  <!-- 徒: 土 -->',
    '  <path d="M 140 26 L 140 150" fill="none" stroke="#3a332c" stroke-width="12"/>',
    '  <path d="M 140 26 L 140 150" fill="none" stroke="#9e6d43" stroke-width="6"/>',
    '  <path d="M 100 80 L 180 80" fill="none" stroke="#3a332c" stroke-width="12"/>',
    '  <path d="M 100 80 L 180 80" fill="none" stroke="#9e6d43" stroke-width="6"/>',
    '  <path d="M 92 150 L 184 150" fill="none" stroke="#3a332c" stroke-width="12"/>',
    '  <path d="M 92 150 L 184 150" fill="none" stroke="#9e6d43" stroke-width="6"/>',
    '  <!-- 徒: 足あと -->',
    '  <ellipse cx="88" cy="114" rx="7" ry="10" fill="#d4ab82" stroke="#3a332c" stroke-width="3.4"/>',
    '  <ellipse cx="60" cy="130" rx="7" ry="10" fill="#d4ab82" stroke="#3a332c" stroke-width="3.4"/>',
    '  ' + sparkle(168, 44, 4.2),
    '</g>'
  ].join('');

  /* =========================================================
     努 — 部品古文字「努」: 上部に奴（女を手でとらえる）、下部に力。
     ========================================================= */
  var DO_SVG = [
    '<g stroke-linecap="round" stroke-linejoin="round">',
    '  <!-- 努: 女（働く人） -->',
    '  <circle cx="44" cy="32" r="13" fill="#f4dec2" stroke="#3a332c" stroke-width="4.6"/>',
    '  <path d="M 34 46 C 26 58 26 80 36 94 L 72 94 C 78 78 76 58 58 46 C 52 54 42 54 34 46 Z" fill="#e88c8c" stroke="#3a332c" stroke-width="4.6"/>',
    '  <path d="M 62 58 C 74 66 84 74 94 80" fill="none" stroke="#3a332c" stroke-width="10"/>',
    '  <path d="M 62 58 C 74 66 84 74 94 80" fill="none" stroke="#e88c8c" stroke-width="5"/>',
    '  <!-- 努: 又（手） -->',
    '  <ellipse cx="146" cy="74" rx="26" ry="22" fill="#f4dec2" stroke="#3a332c" stroke-width="4.6"/>',
    '  <path d="M 124 62 C 112 56 102 56 92 60" fill="none" stroke="#3a332c" stroke-width="11"/>',
    '  <path d="M 124 62 C 112 56 102 56 92 60" fill="none" stroke="#f4dec2" stroke-width="5.4"/>',
    '  <path d="M 120 74 C 108 72 100 72 92 76" fill="none" stroke="#3a332c" stroke-width="11"/>',
    '  <path d="M 120 74 C 108 72 100 72 92 76" fill="none" stroke="#f4dec2" stroke-width="5.4"/>',
    '  <path d="M 126 86 C 116 88 108 92 102 96" fill="none" stroke="#3a332c" stroke-width="11"/>',
    '  <path d="M 126 86 C 116 88 108 92 102 96" fill="none" stroke="#f4dec2" stroke-width="5.4"/>',
    '  <path d="M 152 94 C 156 102 154 110 148 116" fill="none" stroke="#3a332c" stroke-width="5"/>',
    '  <!-- 努: 力（曲げた腕の力こぶ） -->',
    '  <path d="M 160 112 C 144 122 124 132 106 146 C 96 154 92 166 98 176 C 104 186 120 188 130 178" fill="none" stroke="#3a332c" stroke-width="15"/>',
    '  <path d="M 160 112 C 144 122 124 132 106 146 C 96 154 92 166 98 176 C 104 186 120 188 130 178" fill="none" stroke="#f8b195" stroke-width="8"/>',
    '  <circle cx="130" cy="178" r="11" fill="#f4dec2" stroke="#3a332c" stroke-width="4.4"/>',
    '  ' + sparkle(158, 148, 4.0),
    '  ' + sparkle(30, 120, 4.0),
    '</g>'
  ].join('');

  /* =========================================================
     徳 — 小篆「德」: 左に歩く道（彳）、右に㥁（直の十・目と心）。
     ========================================================= */
  var TOKU_SVG = [
    '<g stroke-linecap="round" stroke-linejoin="round">',
    '  <!-- 彳: 左の道・十字路 -->',
    '  <path d="M 58 25 C 62 24 67 25 68 29 C 67 40 68 50 68 56 C 68 64 50 76 34 89 C 30 92 27 87 31 83 C 44 72 58 62 59 56 C 59 48 58 38 58 25 Z" fill="#e8b84b" stroke="#3a332c" stroke-width="4.6"/>',
    '  <path d="M 32 136 C 40 128 50 116 58 103 C 62 100 67 104 64 108 C 60 128 59 150 59 174 C 59 178 52 178 52 174 C 52 158 53 140 54 122 C 46 130 40 138 36 141 C 32 143 29 138 32 136 Z" fill="#e8b84b" stroke="#3a332c" stroke-width="4.6"/>',
    '  <!-- 直: まっすぐな目 -->',
    '  <path d="M 108 25 C 112 24 117 24 120 26 L 119 70 L 107 70 Z" fill="#9e6d43" stroke="#3a332c" stroke-width="4.4"/>',
    '  <path d="M 72 83 C 86 73 108 66 130 64 C 148 62 162 63 172 66 C 168 78 152 90 132 97 C 112 103 88 103 75 95 C 71 91 70 86 72 83 Z" fill="#fff6e8" stroke="#3a332c" stroke-width="4.8"/>',
    '  <path d="M 150 67 C 152 76 151 86 146 93" fill="none" stroke="#3a332c" stroke-width="3.6"/>',
    '  <circle cx="126" cy="83" r="14" fill="#9fc3e0" stroke="#3a332c" stroke-width="3.8"/>',
    '  <circle cx="128" cy="83" r="6.5" fill="#3a332c"/>',
    '  <circle cx="123" cy="78" r="2.6" fill="#fdfaf3"/>',
    '  <path d="M 86 80 C 96 75 108 72 118 71" fill="none" stroke="#b58524" stroke-width="3"/>',
    '  ' + sparkle(46, 112, 3),
    '  ' + sparkle(104, 132, 3),
    '</g>'
  ].join('');

  /* =========================================================
     奈 — 部品古文字「奈」: 上に大（両手を広げた人）、下に示（祭壇）。
     ========================================================= */
  var NA_SVG = [
    '<g stroke-linecap="round" stroke-linejoin="round">',
    '  <!-- 奈: 大（両手を広げた人） -->',
    '  <circle cx="100" cy="22" r="13" fill="#f4dec2" stroke="#3a332c" stroke-width="4.8"/>',
    '  <path d="M 100 36 L 100 72" fill="none" stroke="#3a332c" stroke-width="13"/>',
    '  <path d="M 100 36 L 100 72" fill="none" stroke="#4d7ea8" stroke-width="7"/>',
    '  <path d="M 44 64 C 62 54 82 46 100 44 C 118 46 138 54 156 64" fill="none" stroke="#3a332c" stroke-width="13"/>',
    '  <path d="M 44 64 C 62 54 82 46 100 44 C 118 46 138 54 156 64" fill="none" stroke="#4d7ea8" stroke-width="7"/>',
    '  <circle cx="44" cy="64" r="8" fill="#f4dec2" stroke="#3a332c" stroke-width="4"/>',
    '  <circle cx="156" cy="64" r="8" fill="#f4dec2" stroke="#3a332c" stroke-width="4"/>',
    '  <!-- 奈: 大の両足 -->',
    '  <path d="M 100 68 C 88 80 76 88 62 94" fill="none" stroke="#3a332c" stroke-width="12"/>',
    '  <path d="M 100 68 C 88 80 76 88 62 94" fill="none" stroke="#4d7ea8" stroke-width="6"/>',
    '  <path d="M 100 68 C 112 80 124 88 138 94" fill="none" stroke="#3a332c" stroke-width="12"/>',
    '  <path d="M 100 68 C 112 80 124 88 138 94" fill="none" stroke="#4d7ea8" stroke-width="6"/>',
    '  <!-- 奈: 示（祭壇）の台 -->',
    '  <rect x="44" y="102" width="112" height="22" rx="8" fill="#cbd4db" stroke="#3a332c" stroke-width="5"/>',
    '  <path d="M 100 124 L 100 160" fill="none" stroke="#3a332c" stroke-width="13"/>',
    '  <path d="M 100 124 L 100 160" fill="none" stroke="#8e9aa3" stroke-width="7"/>',
    '  <path d="M 64 184 C 64 170 76 160 100 160 C 124 160 136 170 136 184" fill="none" stroke="#3a332c" stroke-width="11"/>',
    '  <path d="M 64 184 C 64 170 76 160 100 160 C 124 160 136 170 136 184" fill="none" stroke="#8e9aa3" stroke-width="5.4"/>',
    '  <!-- 奈: 神に供えるしずく -->',
    '  <path d="M 66 136 C 58 142 58 150 66 154 C 74 150 74 142 66 136 Z" fill="#e8b84b" stroke="#3a332c" stroke-width="3.8"/>',
    '  <path d="M 134 136 C 126 142 126 150 134 154 C 142 150 142 142 134 136 Z" fill="#e8b84b" stroke="#3a332c" stroke-width="3.8"/>',
    '  ' + sparkle(40, 34, 4.0),
    '  ' + sparkle(164, 42, 3.8),
    '</g>'
  ].join('');

  /* =========================================================
     梨 — 小篆「梨」: 上に利（禾の穂と刀）、下に木。
     ========================================================= */
  var RI_SVG = [
    '<g stroke-linecap="round" stroke-linejoin="round">',
    '  <!-- 梨: 禾（稲の穂） -->',
    '  <path d="M 80 24 C 78 52 76 78 72 104" fill="none" stroke="#3a332c" stroke-width="11"/>',
    '  <path d="M 80 24 C 78 52 76 78 72 104" fill="none" stroke="#68a365" stroke-width="5.4"/>',
    '  <path d="M 48 40 C 58 32 70 28 82 28" fill="none" stroke="#3a332c" stroke-width="10"/>',
    '  <path d="M 48 40 C 58 32 70 28 82 28" fill="none" stroke="#b5dcb0" stroke-width="4.8"/>',
    '  <path d="M 44 78 C 54 68 66 62 78 58" fill="none" stroke="#3a332c" stroke-width="10"/>',
    '  <path d="M 44 78 C 54 68 66 62 78 58" fill="none" stroke="#b5dcb0" stroke-width="4.8"/>',
    '  <path d="M 72 104 C 84 96 96 90 110 88" fill="none" stroke="#3a332c" stroke-width="10"/>',
    '  <path d="M 72 104 C 84 96 96 90 110 88" fill="none" stroke="#b5dcb0" stroke-width="4.8"/>',
    '  <!-- 梨: 刀（かま） -->',
    '  <path d="M 152 26 C 128 40 112 58 106 80 C 102 94 110 104 124 102 C 142 100 152 82 156 60 Z" fill="#cbd4db" stroke="#3a332c" stroke-width="4.8"/>',
    '  <path d="M 156 26 C 162 52 162 84 154 108" fill="none" stroke="#3a332c" stroke-width="11"/>',
    '  <path d="M 156 26 C 162 52 162 84 154 108" fill="none" stroke="#6b4527" stroke-width="5.4"/>',
    '  <!-- 梨: 木 -->',
    '  <path d="M 100 112 L 100 182" fill="none" stroke="#3a332c" stroke-width="13"/>',
    '  <path d="M 100 112 L 100 182" fill="none" stroke="#9e6d43" stroke-width="7"/>',
    '  <path d="M 100 134 C 86 124 70 118 54 116" fill="none" stroke="#3a332c" stroke-width="11"/>',
    '  <path d="M 100 134 C 86 124 70 118 54 116" fill="none" stroke="#9e6d43" stroke-width="5.4"/>',
    '  <path d="M 100 134 C 114 124 130 118 146 116" fill="none" stroke="#3a332c" stroke-width="11"/>',
    '  <path d="M 100 134 C 114 124 130 118 146 116" fill="none" stroke="#9e6d43" stroke-width="5.4"/>',
    '  <path d="M 100 156 C 88 168 74 178 58 184" fill="none" stroke="#3a332c" stroke-width="11"/>',
    '  <path d="M 100 156 C 88 168 74 178 58 184" fill="none" stroke="#9e6d43" stroke-width="5.4"/>',
    '  <path d="M 100 156 C 112 168 126 178 142 184" fill="none" stroke="#3a332c" stroke-width="11"/>',
    '  <path d="M 100 156 C 112 168 126 178 142 184" fill="none" stroke="#9e6d43" stroke-width="5.4"/>',
    '  <!-- 梨: 木になる梨の実 -->',
    '  <ellipse cx="70" cy="142" rx="15" ry="18" fill="#f0c766" stroke="#3a332c" stroke-width="4.2"/>',
    '  <path d="M 70 124 C 68 118 70 114 74 112" fill="none" stroke="#3a332c" stroke-width="3.8"/>',
    '  ' + sparkle(36, 52, 4.0),
    '  ' + sparkle(172, 144, 3.8),
    '</g>'
  ].join('');

  /* =========================================================
     熱 — 小篆「熱」: 上に埶（土に苗木を植え、丸い石/手）、下に火（灬）。
     ========================================================= */
  var NETSU_SVG = [
    '<g stroke-linecap="round" stroke-linejoin="round">',
    '  <!-- 熱: 土（苗木を植える土） -->',
    '  <path d="M 28 122 C 44 114 74 114 90 122 L 86 138 C 74 132 46 132 32 138 Z" fill="#9e6d43" stroke="#3a332c" stroke-width="4.6"/>',
    '  <!-- 熱: 芽を出す苗木 -->',
    '  <path d="M 60 118 L 60 74" fill="none" stroke="#3a332c" stroke-width="10"/>',
    '  <path d="M 60 118 L 60 74" fill="none" stroke="#68a365" stroke-width="5"/>',
    '  <path d="M 60 84 C 44 82 34 70 34 54 C 50 54 62 64 60 84 Z" fill="#b5dcb0" stroke="#3a332c" stroke-width="4.6"/>',
    '  <path d="M 60 92 C 76 90 86 78 86 62 C 70 62 58 72 60 92 Z" fill="#68a365" stroke="#3a332c" stroke-width="4.6"/>',
    '  <!-- 熱: 丸（まるい石） -->',
    '  <circle cx="142" cy="58" r="28" fill="#8e9aa3" stroke="#3a332c" stroke-width="5"/>',
    '  <path d="M 128 48 C 134 40 146 38 154 44" fill="none" stroke="#cbd4db" stroke-width="5"/>',
    '  <!-- 熱: 火（もえる炎） -->',
    '  <path d="M 36 186 C 32 166 44 152 56 142 C 56 154 62 160 70 156 C 74 140 84 126 98 116 C 100 134 96 146 106 152 C 112 140 120 132 130 126 C 132 142 128 152 136 156 C 148 148 162 150 170 158 C 176 170 168 186 150 186 Z" fill="#e36846" stroke="#3a332c" stroke-width="4.8"/>',
    '  <path d="M 70 184 C 70 168 82 156 96 148 C 100 162 110 164 118 156 C 124 166 122 176 128 180 C 140 174 150 174 156 180 C 158 184 154 186 148 186 L 78 186 Z" fill="#f8b195"/>',
    '  <path d="M 96 184 C 98 172 108 164 118 162 C 124 170 132 172 140 168 C 144 176 140 184 132 184 Z" fill="#fae39e"/>',
    '  ' + sparkle(174, 40, 4.0),
    '  ' + sparkle(30, 88, 4.0),
    '</g>'
  ].join('');

  /* =========================================================
     隊 — 部品古文字「隊」: 左に丘（阝）、右上に八、右下に豕（ぶた）。
     ========================================================= */
  var TAI_SVG = [
    '<g stroke-linecap="round" stroke-linejoin="round">',
    '  <!-- 隊: 丘（阝）の段になった土手 -->',
    '  <path d="M 20 180 C 20 150 18 116 22 84 C 26 58 44 44 44 28 L 68 28 C 68 46 62 62 62 86 L 68 180 Z" fill="#cbd4db" stroke="#3a332c" stroke-width="4.8"/>',
    '  <path d="M 26 92 C 38 86 52 86 64 92" fill="none" stroke="#3a332c" stroke-width="4"/>',
    '  <path d="M 24 122 C 38 116 52 116 66 122" fill="none" stroke="#3a332c" stroke-width="4"/>',
    '  <path d="M 24 152 C 38 146 52 146 66 152" fill="none" stroke="#3a332c" stroke-width="4"/>',
    '  <!-- 隊: 八（分かれ落ちる二つのきれ） -->',
    '  <path d="M 118 16 C 110 28 100 38 88 46" fill="none" stroke="#3a332c" stroke-width="11"/>',
    '  <path d="M 118 16 C 110 28 100 38 88 46" fill="none" stroke="#8e9aa3" stroke-width="5.4"/>',
    '  <path d="M 144 16 C 152 28 162 38 174 46" fill="none" stroke="#3a332c" stroke-width="11"/>',
    '  <path d="M 144 16 C 152 28 162 38 174 46" fill="none" stroke="#8e9aa3" stroke-width="5.4"/>',
    '  <!-- 隊: 豕（ぶた）の胴 -->',
    '  <ellipse cx="124" cy="112" rx="44" ry="30" fill="#e8c9a0" stroke="#3a332c" stroke-width="5"/>',
    '  <!-- 隊: ぶたの頭 -->',
    '  <circle cx="86" cy="108" r="21" fill="#e8c9a0" stroke="#3a332c" stroke-width="4.8"/>',
    '  <ellipse cx="68" cy="112" rx="12" ry="9" fill="#f8b195" stroke="#3a332c" stroke-width="4"/>',
    '  <circle cx="88" cy="100" r="3.6" fill="#3a332c"/>',
    '  <path d="M 80 84 C 78 74 84 68 92 70 C 92 78 94 84 98 88" fill="#d4ab82" stroke="#3a332c" stroke-width="4"/>',
    '  <!-- 隊: ぶたの脚 -->',
    '  <path d="M 98 136 L 96 168" fill="none" stroke="#3a332c" stroke-width="11"/>',
    '  <path d="M 98 136 L 96 168" fill="none" stroke="#d4ab82" stroke-width="5.4"/>',
    '  <path d="M 120 140 L 120 168" fill="none" stroke="#3a332c" stroke-width="11"/>',
    '  <path d="M 120 140 L 120 168" fill="none" stroke="#d4ab82" stroke-width="5.4"/>',
    '  <path d="M 144 140 L 148 168" fill="none" stroke="#3a332c" stroke-width="11"/>',
    '  <path d="M 144 140 L 148 168" fill="none" stroke="#d4ab82" stroke-width="5.4"/>',
    '  <path d="M 160 132 L 166 162" fill="none" stroke="#3a332c" stroke-width="11"/>',
    '  <path d="M 160 132 L 166 162" fill="none" stroke="#d4ab82" stroke-width="5.4"/>',
    '  <!-- 隊: ぶたの尾 -->',
    '  <path d="M 166 106 C 176 100 184 104 182 114 C 180 122 174 122 176 130" fill="none" stroke="#3a332c" stroke-width="5"/>',
    '  <!-- 隊: ぶたの背の毛 -->',
    '  <path d="M 110 84 L 114 92 M 126 80 L 128 90 M 142 82 L 142 92" fill="none" stroke="#3a332c" stroke-width="3.6"/>',
    '  ' + sparkle(184, 76, 3.8),
    '  ' + sparkle(48, 58, 3.8),
    '</g>'
  ].join('');

  var NAKA_SVG = [
    '<g stroke-linecap="round" stroke-linejoin="round">',
    '  <!-- 中: 中央に堂々と立つ旗竿 -->',
    '  <path d="M 103 19 C 106 30 108 44 108 60 L 108 120 C 108 142 106 162 101 181 C 97 162 95 142 95 122 L 95 60 C 95 44 98 30 103 19 Z" fill="#9e6d43" stroke="#3a332c" stroke-width="4.6"/>',
    '  <!-- 旗の布（左右の窓あき） -->',
    '  <path d="M 70 50 C 84 46 122 44 136 48 C 141 50 142 58 141 66 L 139 120 C 138 127 131 130 122 129 L 78 126 C 70 125 64 120 63 112 L 61 66 C 60 58 63 52 70 50 Z" fill="#f8b195" stroke="#3a332c" stroke-width="4.8"/>',
    '  <rect x="73" y="64" width="23" height="48" rx="8" fill="#fdfaf3" stroke="#3a332c" stroke-width="3.8"/>',
    '  <rect x="113" y="64" width="20" height="50" rx="8" fill="#fdfaf3" stroke="#3a332c" stroke-width="3.8"/>',
    '  <path d="M 78 56 C 90 53 116 52 130 54" fill="none" stroke="#e36846" stroke-width="3.4"/>',
    '  <!-- 旗のきょとん顔 -->',
    '  <circle cx="99" cy="140" r="2.2" fill="#3a332c"/>',
    '  <circle cx="106" cy="140" r="2.2" fill="#3a332c"/>',
    '  <path d="M 99 146 C 102 148 105 148 107 146" fill="none" stroke="#3a332c" stroke-width="2.4"/>',
    '  ' + sparkle(126, 150, 3),
    '  ' + sparkle(74, 144, 3),
    '</g>'
  ].join('');

  window.APP17_V2_ITEMS.push(
    /* 卒（象形: 兵士の衣服） */
    {
      char: '卒',
      mode: 'pictograph',
      illustrationSvg: SOTSU_SVG
    },
    /* 孫（会意: 子＋糸・部品合成） */
    {
      char: '孫', originFit: 1,
      mode: 'ideograph',
      components: [
        { glyph: '子', label: 'こ（子）' },
        { glyph: '糸', label: 'つながる糸（糸）' }
      ],
      illustrationParts: [
        { part: '子', box: { x: 18.3, y: 7.4, w: 74.1, h: 192.9 }, preserveAspectRatio: 'none' },
        { part: '糸', box: { x: 100.1, y: 5.2, w: 89.3, h: 195.2 }, preserveAspectRatio: 'none' }
      ]
    },
    /* 帯（会意: 腰に巻くおび） */
    {
      char: '帯',
      mode: 'ideograph',
      components: [
        { glyph: '巾', label: 'おびの布（巾）' }
      ],
      illustrationSvg: '<g data-origin-fit="1" transform="translate(18.5177 2.5408) scale(0.8147 0.9614)">' + OBI_SVG + '</g>'},
    /* 隊（形声: 阝＋㒸） */
    {
      char: '隊',
      mode: 'phono',
      components: [
        { glyph: '阝', label: 'こざとへん（阝）' },
        { glyph: '㒸', label: 'タイ（音）' }
      ],
      illustrationSvg: TAI_SVG
    },
    /* 達（形声: 辶＋羍・部品合成） */
    {
      char: '達', originFit: 1,
      mode: 'phono',
      components: [
        { glyph: '辶', label: 'しんにょう（辶）' },
        { glyph: '羍', label: 'タツ（音）' }
      ],
      illustrationParts: [
        { part: '辶', box: { x: -47.6, y: 13.6, w: 272.3, h: 206.5 }, preserveAspectRatio: 'none' },
        { part: '羊', box: { x: 58.5, y: 62.2, w: 154.8, h: 145.8 }, preserveAspectRatio: 'none' },
        { part: '土', box: { x: 78.5, y: -5.9, w: 120.4, h: 70.5 }, preserveAspectRatio: 'none' }
      ]
    },
    /* 単（象形: 先のとがった盾） */
    {
      char: '単',
      mode: 'pictograph',
      illustrationSvg: TAN_SVG
    },
    /* 置（形声: 罒＋直） */
    {
      char: '置',
      mode: 'phono',
      components: [
        { glyph: '罒', label: 'あみがしら（罒）' },
        { glyph: '直', label: 'チ（音）' }
      ],
      illustrationSvg: OKU_SVG
    },
    /* 仲（形声: 亻＋中・甲骨文は中央の旗「中」のみ） */
    {
      char: '仲',
      mode: 'phono',
      components: [
        { glyph: '亻', label: 'にんべん（亻）' },
        { glyph: '中', label: 'チュウ（音）' }
      ],
      illustrationSvg: NAKA_SVG
    },
    /* 沖（形声: 氵＋中・部品合成） */
    {
      char: '沖',
      mode: 'phono',
      components: [
        { glyph: '氵', label: 'さんずい（氵）' },
        { glyph: '中', label: 'チュウ（音）' }
      ],
      illustrationParts: [
        { part: '氵', box: { x: 8, y: 22, w: 58, h: 156 }, preserveAspectRatio: 'none' },
        { part: '中', box: { x: 72, y: 14, w: 114, h: 170 }, preserveAspectRatio: 'none' }
      ]
    },
    /* 兆（象形: 亀の甲のひび割れ） */
    {
      char: '兆',
      mode: 'pictograph',
      illustrationSvg: CHOU_SVG
    },
    /* 低（形声: 亻＋氐） */
    {
      char: '低',
      mode: 'phono',
      components: [
        { glyph: '亻', label: 'にんべん（亻）' },
        { glyph: '氐', label: 'テイ（音）' }
      ],
      illustrationSvg: TEI_SVG
    },
    /* 底（形声: 广＋氐） */
    {
      char: '底',
      mode: 'phono',
      components: [
        { glyph: '广', label: 'まだれ（广）' },
        { glyph: '氐', label: 'テイ（音）' }
      ],
      illustrationSvg: TEI2_SVG
    },
    /* 的（形声: 白＋勺） */
    {
      char: '的',
      mode: 'phono',
      components: [
        { glyph: '白', label: 'しろ（白）' },
        { glyph: '勺', label: 'テキ（音）' }
      ],
      illustrationSvg: TEKI_SVG
    },
    /* 典（会意: 机の上の書物） */
    {
      char: '典',
      mode: 'ideograph',
      components: [
        { glyph: '冊', label: '神聖な書物（冊）' },
        { glyph: '丌', label: '書物をのせる机（丌）' }
      ],
      illustrationSvg: '<g data-origin-fit="1" transform="translate(13.9423 -2.1656) scale(0.8275 0.9765)">' + TEN_SVG + '</g>'},
    /* 伝（形声: 亻＋云） */
    {
      char: '伝',
      mode: 'phono',
      components: [
        { glyph: '亻', label: 'にんべん（亻）' },
        { glyph: '云', label: 'デン（音）' }
      ],
      illustrationSvg: DEN_SVG
    },
    /* 徒（形声: 彳＋土） */
    {
      char: '徒',
      mode: 'phono',
      components: [
        { glyph: '彳', label: 'ぎょうにんべん（彳）' },
        { glyph: '土', label: 'ト（音）' }
      ],
      illustrationSvg: TO_SVG
    },
    /* 努（形声: 力＋奴） */
    {
      char: '努',
      mode: 'phono',
      components: [
        { glyph: '力', label: 'ちから（力）' },
        { glyph: '奴', label: 'ド（音）' }
      ],
      illustrationSvg: DO_SVG
    },
    /* 灯（形声: 火＋丁・部品合成） */
    {
      char: '灯',
      mode: 'phono',
      components: [
        { glyph: '火', label: 'ひへん（火）' },
        { glyph: '丁', label: 'トウ（音）' }
      ],
      illustrationParts: [
        { part: '火', box: { x: 6, y: 16, w: 70, h: 168 }, preserveAspectRatio: 'none' },
        { part: '丁', box: { x: 80, y: 10, w: 110, h: 180 }, preserveAspectRatio: 'none' }
      ]
    },
    /* 働（会意: 亻＋動・部品合成） */
    {
      char: '働',
      mode: 'ideograph',
      components: [
        { glyph: '亻', label: 'にんべん（亻）' },
        { glyph: '動', label: 'うごく（動）' }
      ],
      illustrationParts: [
        { part: '亻', box: { x: 6, y: 16, w: 46, h: 168 }, preserveAspectRatio: 'none' },
        { part: '重', box: { x: 54, y: 12, w: 80, h: 168 }, preserveAspectRatio: 'none' },
        { part: '力', box: { x: 136, y: 20, w: 60, h: 168 }, preserveAspectRatio: 'none' }
      ]
    },
    /* 特（形声: 牛＋寺・部品合成） */
    {
      char: '特',
      mode: 'phono',
      components: [
        { glyph: '牛', label: 'うしへん（牛）' },
        { glyph: '寺', label: 'トク（音）' }
      ],
      illustrationParts: [
        { part: '牛', box: { x: 6, y: 16, w: 68, h: 168 }, preserveAspectRatio: 'none' },
        { part: '寺', box: { x: 78, y: 10, w: 112, h: 180 }, preserveAspectRatio: 'none' }
      ]
    },
    /* 徳（形声: 彳＋㥁） */
    {
      char: '徳',
      mode: 'phono',
      components: [
        { glyph: '彳', label: 'ぎょうにんべん（彳）' },
        { glyph: '㥁', label: 'トク（音）' }
      ],
      illustrationSvg: TOKU_SVG
    },
    /* 栃（会意: 木＋厂＋万・部品合成） */
    {
      char: '栃',
      mode: 'ideograph',
      components: [
        { glyph: '木', label: 'き（木）' },
        { glyph: '厂', label: 'がけ（厂）' },
        { glyph: '万', label: 'とちの木の形（万）' }
      ],
      illustrationParts: [
        { part: '木', box: { x: 6, y: 14, w: 68, h: 172 }, preserveAspectRatio: 'none' },
        { part: '厂', box: { x: 76, y: 10, w: 120, h: 90 }, preserveAspectRatio: 'none' },
        { part: '万', box: { x: 96, y: 66, w: 94, h: 120 }, preserveAspectRatio: 'none' }
      ]
    },
    /* 奈（会意: 大＋示） */
    {
      char: '奈',
      mode: 'ideograph',
      components: [
        { glyph: '大', label: 'おおきい（大）' },
        { glyph: '示', label: '祭壇（示）' }
      ],
      illustrationSvg: '<g data-origin-fit="1" transform="translate(6.2667 -5.7683) scale(0.9198 1.0854)">' + NA_SVG + '</g>'},
    /* 梨（形声: 木＋利） */
    {
      char: '梨',
      mode: 'phono',
      components: [
        { glyph: '木', label: 'き（木）' },
        { glyph: '利', label: 'リ（音）' }
      ],
      illustrationSvg: RI_SVG
    },
    /* 熱（形声: 灬＋埶） */
    {
      char: '熱',
      mode: 'phono',
      components: [
        { glyph: '灬', label: 'れっか（灬）' },
        { glyph: '埶', label: 'ネツ（音）' }
      ],
      illustrationSvg: NETSU_SVG
    }
  );
})();
