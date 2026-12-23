/* app17 v2 小5 バッチ 5-6（24字）
 * 形声: 祖・総・造・像・増・測・属・損・貸・態・団・築・貯・張・停・提・程・適・統
 * 会意: 絶・素・則・断
 * 象形: 率
 * 各字の最古古文字（甲骨文・金文・小篆・楚文字・部品古文字）の姿勢・重心・シルエットに一致させた
 * 図鑑トーンSVG。統一パレット（和紙 / 水 / 葉 / 木・土 / 太陽 / 金 / 肌 / 岩 / 藍 / 桃）＋墨線 #3a332c。
 * 損・団・張は古文字composite boxに一致する共通パーツ合成、それ以外は専用1枚絵。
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
     絶 — 甲骨文「絕」: 中央の糸玉に横帯、右上から刀、左下に人
     ========================================================= */
  var ZETSU_SVG = [
    '<g stroke-linecap="round" stroke-linejoin="round">',
    '  <!-- 糸: 中央の糸玉 -->',
    '  <circle cx="84" cy="100" r="42" fill="#fff6e8" stroke="#3a332c" stroke-width="5"/>',
    '  <path d="M 48 86 C 68 74 100 74 120 86 M 44 104 C 68 92 102 92 122 104 M 50 122 C 70 110 100 110 120 122" fill="none" stroke="#b58524" stroke-width="3.6"/>',
    '  <path d="M 58 66 C 74 80 92 118 100 136 M 110 66 C 94 84 76 118 68 134" fill="none" stroke="#d4ab82" stroke-width="3.4"/>',
    '  <rect x="34" y="93" width="100" height="14" rx="7" fill="#9e6d43" stroke="#3a332c" stroke-width="4.2"/>',
    '  <!-- 刀: 右上から糸を断ち切る刀 -->',
    '  <path d="M 162 18 L 184 24 L 176 46 L 152 42 Z" fill="#9e6d43" stroke="#3a332c" stroke-width="4.6"/>',
    '  <path d="M 152 42 C 146 64 130 94 108 122 C 128 114 152 92 170 62 L 166 38 Z" fill="#cbd4db" stroke="#3a332c" stroke-width="4.8"/>',
    '  <path d="M 158 48 C 148 68 134 92 118 110" fill="none" stroke="#fdfaf3" stroke-width="3.2"/>',
    '  <!-- 人: 左下の人の姿 -->',
    '  <circle cx="34" cy="108" r="11" fill="#f4dec2" stroke="#3a332c" stroke-width="4.6"/>',
    '  <path d="M 28 120 C 22 138 20 158 24 176 C 34 180 42 174 44 164 C 46 148 50 134 56 124 Z" fill="#9fc3e0" stroke="#3a332c" stroke-width="4.6"/>',
    '  <path d="M 44 124 C 58 132 72 138 88 142" fill="none" stroke="#3a332c" stroke-width="4.6"/>',
    '  <!-- 断ち切れた糸くず -->',
    '  <path d="M 112 140 C 122 146 128 154 130 164 M 102 146 C 108 154 112 164 112 172" fill="none" stroke="#b58524" stroke-width="3.4"/>',
    '  ' + sparkle(156, 148, 4),
    '  ' + sparkle(20, 58, 3.4),
    '</g>'
  ].join('');

  /* =========================================================
     祖 — 甲骨文「祖」: 左に祭壇（礻）、右に丸い頂の位牌（且）
     ========================================================= */
  var SO_SVG = [
    '<g stroke-linecap="round" stroke-linejoin="round">',
    '  <!-- 礻: 左の祭壇 -->',
    '  <rect x="20" y="138" width="48" height="12" rx="5" fill="#9e6d43" stroke="#3a332c" stroke-width="4.6"/>',
    '  <rect x="28" y="150" width="32" height="10" rx="4" fill="#6b4527" stroke="#3a332c" stroke-width="4.2"/>',
    '  <path d="M 38 138 L 38 86 M 50 138 L 50 86" fill="none" stroke="#3a332c" stroke-width="5"/>',
    '  <path d="M 24 86 L 64 86 L 56 68 L 32 68 Z" fill="#f0c766" stroke="#3a332c" stroke-width="4.4"/>',
    '  <path d="M 44 68 L 32 44 M 44 68 L 56 44 M 44 68 L 44 38" fill="none" stroke="#3a332c" stroke-width="3.8"/>',
    '  <circle cx="44" cy="40" r="4.2" fill="#f4a6b8" stroke="#3a332c" stroke-width="3"/>',
    '  <!-- 且: 先祖をまつる丸い頂の位牌 -->',
    '  <path d="M 78 166 L 78 64 C 78 38 98 22 122 22 C 146 22 166 38 166 64 L 166 166 Z" fill="#d4ab82" stroke="#3a332c" stroke-width="5"/>',
    '  <path d="M 90 82 L 154 82 M 90 112 L 154 112" fill="none" stroke="#6b4527" stroke-width="4.2"/>',
    '  <rect x="68" y="162" width="108" height="16" rx="6" fill="#9e6d43" stroke="#3a332c" stroke-width="4.8"/>',
    '  <path d="M 102 44 C 112 38 132 38 142 44" fill="none" stroke="#fae39e" stroke-width="3.4"/>',
    '  ' + sparkle(168, 34, 3.6),
    '  ' + sparkle(134, 136, 3.4),
    '</g>'
  ].join('');

  /* =========================================================
     素 — 金文「素」: 左右の手で白い糸を整える左右対称の姿
     ========================================================= */
  var SO2_SVG = [
    '<g stroke-linecap="round" stroke-linejoin="round">',
    '  <!-- 上の二つの手: 白い糸を整える -->',
    '  <path d="M 16 78 C 28 62 44 52 58 48 C 66 48 68 58 60 62 C 48 68 38 76 30 90 Z" fill="#9fc3e0" stroke="#3a332c" stroke-width="4.4"/>',
    '  <circle cx="63" cy="46" r="11" fill="#f4dec2" stroke="#3a332c" stroke-width="4.4"/>',
    '  <path d="M 184 78 C 172 62 156 52 142 48 C 134 48 132 58 140 62 C 152 68 162 76 170 90 Z" fill="#9fc3e0" stroke="#3a332c" stroke-width="4.4"/>',
    '  <circle cx="137" cy="46" r="11" fill="#f4dec2" stroke="#3a332c" stroke-width="4.4"/>',
    '  <!-- 白い糸束 -->',
    '  <path d="M 74 66 C 86 78 88 94 82 108 C 74 124 74 142 84 156 C 90 130 96 114 100 98 C 104 114 110 130 116 156 C 126 142 126 124 118 108 C 112 94 114 78 126 66 C 116 58 108 52 100 46 C 92 52 84 58 74 66 Z" fill="#fdfaf3" stroke="#3a332c" stroke-width="4.8"/>',
    '  <path d="M 100 50 L 100 152 M 86 82 C 94 90 106 90 114 82 M 84 116 C 94 124 106 124 116 116" fill="none" stroke="#b58524" stroke-width="3.2"/>',
    '  <!-- 下で垂れる糸の輪 -->',
    '  <path d="M 84 156 C 74 168 72 178 80 182 C 90 186 96 174 96 160" fill="none" stroke="#3a332c" stroke-width="4"/>',
    '  <path d="M 116 156 C 126 168 128 178 120 182 C 110 186 104 174 104 160" fill="none" stroke="#3a332c" stroke-width="4"/>',
    '  ' + sparkle(28, 116, 3.6),
    '  ' + sparkle(172, 116, 3.6),
    '</g>'
  ].join('');

  /* =========================================================
     総 — 小篆「總」: 左に三つの糸玉（糸）、右に公と心（忩）
     ========================================================= */
  var SOU_SVG = [
    '<g stroke-linecap="round" stroke-linejoin="round">',
    '  <!-- 糸: 三つの糸玉 -->',
    '  <circle cx="50" cy="42" r="15" fill="#fff6e8" stroke="#3a332c" stroke-width="4.6"/>',
    '  <circle cx="50" cy="78" r="15" fill="#fff6e8" stroke="#3a332c" stroke-width="4.6"/>',
    '  <circle cx="50" cy="114" r="17" fill="#fff6e8" stroke="#3a332c" stroke-width="4.6"/>',
    '  <path d="M 40 42 C 46 36 54 36 60 42 M 40 78 C 46 72 54 72 60 78 M 39 114 C 46 107 54 107 61 114" fill="none" stroke="#b58524" stroke-width="3"/>',
    '  <path d="M 40 128 C 32 146 28 164 34 176 M 62 128 C 70 146 74 164 68 176" fill="none" stroke="#3a332c" stroke-width="4.4"/>',
    '  <path d="M 40 130 C 33 146 30 162 35 174 M 62 130 C 69 146 72 162 67 174" fill="none" stroke="#5fa8cc" stroke-width="2.8"/>',
    '  <!-- 忩: 公（八＋厶） -->',
    '  <path d="M 142 22 L 110 58 M 142 22 L 174 58" fill="none" stroke="#3a332c" stroke-width="5"/>',
    '  <path d="M 142 70 L 122 98 L 162 98 Z" fill="#bce2f2" stroke="#3a332c" stroke-width="4.6"/>',
    '  <!-- 心: 下のこころ -->',
    '  <path d="M 142 170 C 114 150 106 128 120 116 C 130 106 140 114 142 124 C 144 114 154 106 164 116 C 178 128 170 150 142 170 Z" fill="#f4a6b8" stroke="#3a332c" stroke-width="4.6"/>',
    '  <circle cx="108" cy="112" r="5" fill="#f4a6b8" stroke="#3a332c" stroke-width="3.4"/>',
    '  <circle cx="176" cy="112" r="5" fill="#f4a6b8" stroke="#3a332c" stroke-width="3.4"/>',
    '  ' + sparkle(178, 32, 3.4),
    '  ' + sparkle(20, 44, 3.2),
    '</g>'
  ].join('');

  /* =========================================================
     造 — 小篆「造」: 右に牛の角と口（告）、左下に伸びる道（辶）
     ========================================================= */
  var ZOU_SVG = [
    '<g stroke-linecap="round" stroke-linejoin="round">',
    '  <!-- 辶: 左下へ伸びる道 -->',
    '  <path d="M 58 30 C 40 56 46 86 62 108 C 78 130 84 154 68 174 C 58 186 36 184 24 174" fill="none" stroke="#3a332c" stroke-width="16"/>',
    '  <path d="M 58 30 C 40 56 46 86 62 108 C 78 130 84 154 68 174 C 58 186 36 184 24 174" fill="none" stroke="#cbd4db" stroke-width="8"/>',
    '  <ellipse cx="48" cy="62" rx="5" ry="9" transform="rotate(-24 48 62)" fill="#6b4527"/>',
    '  <ellipse cx="58" cy="118" rx="5" ry="9" transform="rotate(24 58 118)" fill="#6b4527"/>',
    '  <ellipse cx="64" cy="162" rx="5" ry="9" transform="rotate(-20 64 162)" fill="#6b4527"/>',
    '  <!-- 告: 牛の角と顔 -->',
    '  <path d="M 112 84 C 104 60 110 36 124 22 C 128 18 134 22 130 28 C 120 44 120 64 126 84 Z" fill="#f4dec2" stroke="#3a332c" stroke-width="4.6"/>',
    '  <path d="M 168 84 C 176 60 170 36 156 22 C 152 18 146 22 150 28 C 160 44 160 64 154 84 Z" fill="#f4dec2" stroke="#3a332c" stroke-width="4.6"/>',
    '  <rect x="106" y="80" width="68" height="44" rx="12" fill="#f4dec2" stroke="#3a332c" stroke-width="4.8"/>',
    '  <circle cx="126" cy="98" r="4.2" fill="#3a332c"/>',
    '  <circle cx="154" cy="98" r="4.2" fill="#3a332c"/>',
    '  <path d="M 132 112 C 136 114 144 114 148 112" fill="none" stroke="#6b4527" stroke-width="3.4"/>',
    '  <!-- 口: 告げる口 -->',
    '  <rect x="104" y="130" width="72" height="42" rx="9" fill="#fdfaf3" stroke="#3a332c" stroke-width="4.8"/>',
    '  <path d="M 118 151 L 162 151" fill="none" stroke="#b58524" stroke-width="3.4"/>',
    '  ' + sparkle(176, 138, 3.6),
    '  ' + sparkle(94, 28, 3.2),
    '</g>'
  ].join('');

  /* =========================================================
     像 — 楚文字「像」: 左に人（亻）、右に鼻を上げた象（象）
     ========================================================= */
  var ZOU2_SVG = [
    '<g stroke-linecap="round" stroke-linejoin="round">',
    '  <!-- 亻: 左の人の横顔 -->',
    '  <circle cx="38" cy="40" r="13" fill="#f4dec2" stroke="#3a332c" stroke-width="4.6"/>',
    '  <path d="M 28 56 C 20 82 20 116 28 144 C 32 158 42 166 52 166 C 56 152 54 136 50 120 C 46 100 48 76 56 58 Z" fill="#9fc3e0" stroke="#3a332c" stroke-width="4.6"/>',
    '  <!-- 象: 右の象 -->',
    '  <path d="M 90 146 L 90 178 C 90 184 102 184 102 178 L 102 148 Z" fill="#cbd4db" stroke="#3a332c" stroke-width="4.4"/>',
    '  <path d="M 114 148 L 114 180 C 114 186 126 186 126 180 L 126 146 Z" fill="#cbd4db" stroke="#3a332c" stroke-width="4.4"/>',
    '  <path d="M 140 144 L 140 176 C 140 182 152 182 152 176 L 152 140 Z" fill="#cbd4db" stroke="#3a332c" stroke-width="4.4"/>',
    '  <path d="M 78 106 C 68 116 66 132 72 144" fill="none" stroke="#3a332c" stroke-width="4.4"/>',
    '  <ellipse cx="116" cy="112" rx="46" ry="40" fill="#cbd4db" stroke="#3a332c" stroke-width="5"/>',
    '  <path d="M 132 80 C 142 64 162 60 174 72 C 180 80 178 94 168 102 C 156 112 138 108 128 98 Z" fill="#cbd4db" stroke="#3a332c" stroke-width="4.8"/>',
    '  <ellipse cx="136" cy="80" rx="13" ry="18" transform="rotate(-18 136 80)" fill="#bce2f2" stroke="#3a332c" stroke-width="4.2"/>',
    '  <circle cx="158" cy="84" r="4.4" fill="#3a332c"/>',
    '  <!-- 鼻を高く上げる -->',
    '  <path d="M 170 78 C 178 68 182 52 176 40 C 172 32 162 34 162 44 C 162 52 164 62 158 68" fill="none" stroke="#3a332c" stroke-width="11"/>',
    '  <path d="M 170 78 C 178 68 182 52 176 40 C 172 32 162 34 162 44 C 162 52 164 62 158 68" fill="none" stroke="#cbd4db" stroke-width="4.2"/>',
    '  <path d="M 160 100 C 166 104 172 104 176 98" fill="none" stroke="#fdfaf3" stroke-width="4.2"/>',
    '  ' + sparkle(176, 122, 3.4),
    '  ' + sparkle(22, 60, 3.2),
    '</g>'
  ].join('');

  /* =========================================================
     増 — 甲骨文「增」: 左に積み上がる土（土）、右にせいろと湯気（曽）
     ========================================================= */
  /* =========================================================
     増 — 甲骨文「增」: 立ちのぼる湯気と火、右に二段の蒸し器（曾）。土はまだ無い
     ========================================================= */
  /* =========================================================
     増 — 甲骨文「增」: 立ちのぼる湯気と火、右に二段の蒸し器（曾）。土はまだ無い
     ========================================================= */
  var ZOU3_SVG = [
    '<g stroke-linecap="round" stroke-linejoin="round">',
    '  <!-- 湯気: 左に立ちのぼる白い湯気のもくもく -->',
    '  <circle cx="76" cy="134" r="14" fill="#fdfaf3" stroke="#3a332c" stroke-width="4.6"/>',
    '  <circle cx="82" cy="110" r="16" fill="#fdfaf3" stroke="#3a332c" stroke-width="4.6"/>',
    '  <circle cx="72" cy="84" r="15" fill="#fdfaf3" stroke="#3a332c" stroke-width="4.6"/>',
    '  <circle cx="84" cy="58" r="16" fill="#fdfaf3" stroke="#3a332c" stroke-width="4.6"/>',
    '  <circle cx="80" cy="32" r="13" fill="#fdfaf3" stroke="#3a332c" stroke-width="4.6"/>',
    '  <path d="M 62 112 C 72 106 84 110 88 120 C 86 130 74 134 64 128" fill="none" stroke="#9fc3e0" stroke-width="3.6"/>',
    '  <path d="M 74 64 C 82 56 92 58 94 70" fill="none" stroke="#9fc3e0" stroke-width="3.6"/>',
    '  <!-- 火: 蒸し器をあたためる焰 -->',
    '  <path d="M 74 181 C 65 172 63 158 70 149 C 75 156 79 162 82 152 C 88 162 85 176 78 181 Z" fill="#e8b84b" stroke="#3a332c" stroke-width="4.4"/>',
    '  <path d="M 75 177 C 70 172 70 164 74 158 C 78 164 81 170 78 177 Z" fill="#e36846" stroke="#3a332c" stroke-width="3.2"/>',
    '  <!-- 右上: 湯気の雲 -->',
    '  <circle cx="119" cy="52" r="15" fill="#fdfaf3" stroke="#3a332c" stroke-width="4.6"/>',
    '  <circle cx="106" cy="44" r="7" fill="#fdfaf3" stroke="#3a332c" stroke-width="4.2"/>',
    '  <circle cx="131" cy="42" r="7" fill="#fdfaf3" stroke="#3a332c" stroke-width="4.2"/>',
    '  <!-- 蒸し器: 取っ手二本と二段のせいろ -->',
    '  <rect x="110" y="98" width="9" height="24" rx="4.5" fill="#e7c98f" stroke="#3a332c" stroke-width="4.2"/>',
    '  <rect x="124" y="96" width="11" height="26" rx="5.5" fill="#e7c98f" stroke="#3a332c" stroke-width="4.2"/>',
    '  <rect x="102" y="116" width="36" height="17" rx="6" fill="#e7c98f" stroke="#3a332c" stroke-width="4.6"/>',
    '  <rect x="101" y="133" width="38" height="18" rx="6" fill="#c9915a" stroke="#3a332c" stroke-width="4.6"/>',
    '  <path d="M 108 124 L 132 124 M 107 142 L 133 142" fill="none" stroke="#9e6d43" stroke-width="3.4"/>',
    '</g>'
  ].join('');

  /* =========================================================
     則 — 金文「則」: 左に青銅の鼎、右に大きな刀
     ========================================================= */
  var SOKU_SVG = [
    '<g stroke-linecap="round" stroke-linejoin="round">',
    '  <!-- 鼎: 左の青銅の鼎 -->',
    '  <path d="M 26 52 C 20 32 32 22 40 34 L 44 52 Z" fill="#b58524" stroke="#3a332c" stroke-width="4.4"/>',
    '  <path d="M 96 52 C 102 32 90 22 82 34 L 78 52 Z" fill="#b58524" stroke="#3a332c" stroke-width="4.4"/>',
    '  <rect x="14" y="52" width="96" height="16" rx="7" fill="#e8b84b" stroke="#3a332c" stroke-width="4.8"/>',
    '  <path d="M 20 68 C 20 108 40 126 62 126 C 84 126 104 108 104 68 Z" fill="#b58524" stroke="#3a332c" stroke-width="5"/>',
    '  <path d="M 28 78 C 42 90 82 90 96 78" fill="none" stroke="#fae39e" stroke-width="3.4"/>',
    '  <path d="M 34 122 C 30 140 26 158 24 172 C 22 180 36 182 38 174 C 40 158 44 140 48 126 Z" fill="#6b4527" stroke="#3a332c" stroke-width="4.4"/>',
    '  <path d="M 62 126 L 62 178 C 62 186 76 186 76 178 L 76 126 Z" fill="#6b4527" stroke="#3a332c" stroke-width="4.4"/>',
    '  <path d="M 90 122 C 94 140 98 158 100 172 C 102 180 88 182 86 174 C 84 158 80 140 76 126 Z" fill="#6b4527" stroke="#3a332c" stroke-width="4.4"/>',
    '  <!-- 刀: 右の大きな刀 -->',
    '  <path d="M 172 24 L 184 38 L 174 56 L 158 46 Z" fill="#9e6d43" stroke="#3a332c" stroke-width="4.6"/>',
    '  <path d="M 158 46 C 148 74 132 112 108 150 C 136 144 160 122 178 84 L 174 56 Z" fill="#cbd4db" stroke="#3a332c" stroke-width="4.8"/>',
    '  <path d="M 162 58 C 150 86 136 112 120 136" fill="none" stroke="#fdfaf3" stroke-width="3.2"/>',
    '  ' + sparkle(126, 32, 3.6),
    '  ' + sparkle(110, 166, 3.2),
    '</g>'
  ].join('');

  /* =========================================================
     測 — 部品古文字（氵＋貝＋刂）: 左に水、中に貝、右に二本の刀
     box: 氵 x6-50 / 貝 x52-138 / 刂 x140-190 に一致
     ========================================================= */
  var SOKU2_SVG = [
    '<g stroke-linecap="round" stroke-linejoin="round">',
    '  <!-- 氵: 三つのしずく -->',
    '  <path d="M 30 22 C 38 38 42 50 42 62 C 42 76 34 84 26 84 C 16 84 10 76 10 62 C 10 50 20 36 30 22 Z" fill="#5fa8cc" stroke="#3a332c" stroke-width="4.4"/>',
    '  <circle cx="26" cy="112" r="15" fill="#9fc3e0" stroke="#3a332c" stroke-width="4.4"/>',
    '  <path d="M 32 138 C 40 152 44 162 44 170 C 44 180 36 186 28 186 C 18 186 12 180 12 170 C 12 160 22 148 32 138 Z" fill="#5fa8cc" stroke="#3a332c" stroke-width="4.4"/>',
    '  <!-- 貝: 中央のかい -->',
    '  <path d="M 96 26 C 90 18 82 18 76 26 C 66 44 60 68 60 96 C 60 128 72 154 90 168 C 94 172 98 170 98 166 C 98 172 102 172 106 168 C 124 154 132 128 132 96 C 132 68 126 44 116 26 C 110 18 102 18 96 26 Z" fill="#fff6e8" stroke="#3a332c" stroke-width="4.8"/>',
    '  <path d="M 78 46 C 68 68 64 94 72 122 C 78 144 86 158 94 166 M 114 46 C 124 68 128 94 120 122 C 114 144 106 158 98 166" fill="none" stroke="#e7c98f" stroke-width="6"/>',
    '  <path d="M 76 52 C 68 72 66 94 72 120 M 116 52 C 124 72 126 94 120 120" fill="none" stroke="#b58524" stroke-width="3"/>',
    '  <path d="M 96 86 C 101 108 101 140 96 162 C 91 140 91 108 96 86 Z" fill="#6b4527" stroke="#3a332c" stroke-width="4"/>',
    '  <path d="M 92 104 L 100 106 M 92 118 L 100 120 M 92 132 L 100 134 M 92 146 L 100 148" fill="none" stroke="#fff6e8" stroke-width="3"/>',
    '  <!-- 刂: 右の二本の刀 -->',
    '  <path d="M 148 18 C 156 54 158 114 150 170 C 148 180 136 178 138 166 C 144 118 142 62 136 22 Z" fill="#cbd4db" stroke="#3a332c" stroke-width="4.4"/>',
    '  <path d="M 174 16 C 182 56 184 120 178 176 C 176 186 164 184 166 172 C 170 120 168 60 162 20 Z" fill="#cbd4db" stroke="#3a332c" stroke-width="4.4"/>',
    '  ' + sparkle(56, 30, 3),
    '  ' + sparkle(138, 108, 3.2),
    '</g>'
  ].join('');

  /* =========================================================
     属 — 小篆「屬」: 外側に覆う尸、中に目と曲がる虫（蜀）
     ========================================================= */
  var ZOKU_SVG = [
    '<g stroke-linecap="round" stroke-linejoin="round">',
    '  <!-- 尸: 外側の覆い -->',
    '  <rect x="26" y="30" width="148" height="18" rx="8" fill="#9e6d43" stroke="#3a332c" stroke-width="4.6"/>',
    '  <rect x="26" y="30" width="20" height="148" rx="9" fill="#9e6d43" stroke="#3a332c" stroke-width="4.6"/>',
    '  <rect x="42" y="60" width="62" height="14" rx="6" fill="#d4ab82" stroke="#3a332c" stroke-width="4.2"/>',
    '  <!-- 蜀: 目（虫の頭） -->',
    '  <rect x="96" y="66" width="60" height="44" rx="12" fill="#fff6e8" stroke="#3a332c" stroke-width="4.8"/>',
    '  <circle cx="126" cy="88" r="11" fill="#5d6870" stroke="#3a332c" stroke-width="4"/>',
    '  <circle cx="129" cy="85" r="3.2" fill="#fdfaf3"/>',
    '  <!-- 蜀: 曲がる虫のからだ -->',
    '  <path d="M 78 130 C 96 112 130 112 150 126 C 166 138 170 156 158 168 C 146 178 124 176 116 166 C 112 160 118 152 126 154 C 138 158 146 150 142 140 C 134 130 110 130 96 140 C 86 148 74 140 78 130 Z" fill="#68a365" stroke="#3a332c" stroke-width="4.6"/>',
    '  <path d="M 102 122 C 108 120 114 118 120 114 M 134 116 C 140 116 146 118 152 122" fill="none" stroke="#3a332c" stroke-width="3.4"/>',
    '  <circle cx="100" cy="134" r="3.4" fill="#fae39e" stroke="#3a332c" stroke-width="2.4"/>',
    '  <circle cx="128" cy="166" r="4" fill="#fae39e" stroke="#3a332c" stroke-width="2.6"/>',
    '  ' + sparkle(166, 46, 3.4),
    '  ' + sparkle(78, 70, 3.2),
    '</g>'
  ].join('');

  /* =========================================================
     率 — 甲骨文「率」: 中央の大きな縄と結び目、左右に落ちるしずく
     ========================================================= */
  var RITSU_SVG = [
    '<g stroke-linecap="round" stroke-linejoin="round">',
    '  <!-- 縄: 中央の太い縄 -->',
    '  <path d="M 100 18 C 104 42 104 60 100 78 M 100 122 C 104 140 104 160 100 182" fill="none" stroke="#3a332c" stroke-width="14"/>',
    '  <path d="M 100 18 C 104 42 104 60 100 78 M 100 122 C 104 140 104 160 100 182" fill="none" stroke="#d4ab82" stroke-width="7"/>',
    '  <path d="M 94 30 L 106 40 M 94 48 L 106 58 M 94 146 L 106 156 M 94 164 L 106 174" fill="none" stroke="#6b4527" stroke-width="2.8"/>',
    '  <!-- 中央の結び目 -->',
    '  <ellipse cx="100" cy="100" rx="27" ry="24" fill="#e7c98f" stroke="#3a332c" stroke-width="4.8"/>',
    '  <path d="M 83 92 C 96 100 104 100 117 92 M 83 108 C 96 100 104 100 117 108" fill="none" stroke="#6b4527" stroke-width="3.4"/>',
    '  <!-- 左右に分かれた綱の先 -->',
    '  <path d="M 76 88 C 64 76 52 68 44 62" fill="none" stroke="#3a332c" stroke-width="10"/>',
    '  <path d="M 76 88 C 64 76 52 68 44 62" fill="none" stroke="#d4ab82" stroke-width="4.4"/>',
    '  <path d="M 124 88 C 136 76 148 68 156 62" fill="none" stroke="#3a332c" stroke-width="10"/>',
    '  <path d="M 124 88 C 136 76 148 68 156 62" fill="none" stroke="#d4ab82" stroke-width="4.4"/>',
    '  <!-- しずく -->',
    '  <ellipse cx="34" cy="92" rx="8" ry="12" transform="rotate(-18 34 92)" fill="#5fa8cc" stroke="#3a332c" stroke-width="4"/>',
    '  <ellipse cx="30" cy="130" rx="8" ry="12" transform="rotate(-14 30 130)" fill="#9fc3e0" stroke="#3a332c" stroke-width="4"/>',
    '  <ellipse cx="166" cy="92" rx="8" ry="12" transform="rotate(18 166 92)" fill="#5fa8cc" stroke="#3a332c" stroke-width="4"/>',
    '  <ellipse cx="170" cy="130" rx="8" ry="12" transform="rotate(14 170 130)" fill="#9fc3e0" stroke="#3a332c" stroke-width="4"/>',
    '  <!-- 下端の房 -->',
    '  <path d="M 100 182 C 92 188 84 190 78 188 M 100 182 C 108 188 116 190 122 188" fill="none" stroke="#3a332c" stroke-width="4"/>',
    '  ' + sparkle(156, 42, 3.4),
    '  ' + sparkle(44, 42, 3.2),
    '</g>'
  ].join('');

  /* =========================================================
     貸 — 小篆「貸」: 上に人と弋（代）、下に貝（お金）
     ========================================================= */
  var TAI_SVG = [
    '<g stroke-linecap="round" stroke-linejoin="round">',
    '  <!-- 代: 上の人と弋の棒 -->',
    '  <circle cx="58" cy="34" r="12" fill="#f4dec2" stroke="#3a332c" stroke-width="4.6"/>',
    '  <path d="M 44 50 C 34 64 30 82 36 98 L 58 98 C 58 82 62 66 70 52 Z" fill="#9fc3e0" stroke="#3a332c" stroke-width="4.6"/>',
    '  <path d="M 132 20 C 148 44 158 74 160 102" fill="none" stroke="#3a332c" stroke-width="10"/>',
    '  <path d="M 132 20 C 148 44 158 74 160 102" fill="none" stroke="#9e6d43" stroke-width="4.4"/>',
    '  <path d="M 118 54 L 164 46" fill="none" stroke="#3a332c" stroke-width="8"/>',
    '  <path d="M 118 54 L 164 46" fill="none" stroke="#d4ab82" stroke-width="3"/>',
    '  <!-- 貝: 下の貝（お金） -->',
    '  <path d="M 98 100 C 92 94 84 96 78 104 C 68 116 62 132 62 148 C 62 162 74 174 92 180 C 95 181 98 180 98 178 C 98 180 101 181 104 180 C 122 174 134 162 134 148 C 134 132 128 116 118 104 C 112 96 104 94 98 100 Z" fill="#fff6e8" stroke="#3a332c" stroke-width="4.8"/>',
    '  <path d="M 82 114 C 74 126 70 140 74 154 C 78 166 84 174 92 178 M 114 114 C 122 126 126 140 122 154 C 118 166 112 174 104 178" fill="none" stroke="#e7c98f" stroke-width="5"/>',
    '  <path d="M 80 118 C 74 130 72 142 76 154 M 116 118 C 122 130 124 142 120 154" fill="none" stroke="#b58524" stroke-width="2.8"/>',
    '  <path d="M 98 130 C 101 144 101 158 98 172 C 95 158 95 144 98 130 Z" fill="#6b4527" stroke="#3a332c" stroke-width="3.6"/>',
    '  <path d="M 95 140 L 101 141 M 95 150 L 101 151 M 95 160 L 101 161" fill="none" stroke="#fff6e8" stroke-width="2.8"/>',
    '  ' + sparkle(172, 34, 3.4),
    '  ' + sparkle(30, 126, 3.2),
    '</g>'
  ].join('');

  /* =========================================================
     態 — 小篆「態」: 上に二匹の熊（能）、下にこころ（心）
     ========================================================= */
  var TAI2_SVG = [
    '<g stroke-linecap="round" stroke-linejoin="round">',
    '  <!-- 能: 左の熊 -->',
    '  <circle cx="28" cy="28" r="8" fill="#8e9aa3" stroke="#3a332c" stroke-width="4"/>',
    '  <circle cx="56" cy="28" r="8" fill="#8e9aa3" stroke="#3a332c" stroke-width="4"/>',
    '  <circle cx="42" cy="44" r="17" fill="#8e9aa3" stroke="#3a332c" stroke-width="4.6"/>',
    '  <path d="M 24 62 C 20 84 24 104 40 112 C 58 106 64 84 60 62 Z" fill="#8e9aa3" stroke="#3a332c" stroke-width="4.6"/>',
    '  <ellipse cx="42" cy="50" rx="8" ry="6" fill="#cbd4db" stroke="#3a332c" stroke-width="3"/>',
    '  <circle cx="36" cy="40" r="3.2" fill="#3a332c"/>',
    '  <circle cx="48" cy="40" r="3.2" fill="#3a332c"/>',
    '  <!-- 能: 右の熊 -->',
    '  <circle cx="144" cy="28" r="8" fill="#8e9aa3" stroke="#3a332c" stroke-width="4"/>',
    '  <circle cx="172" cy="28" r="8" fill="#8e9aa3" stroke="#3a332c" stroke-width="4"/>',
    '  <circle cx="158" cy="44" r="17" fill="#8e9aa3" stroke="#3a332c" stroke-width="4.6"/>',
    '  <path d="M 140 62 C 136 84 142 104 158 112 C 174 104 178 84 174 62 Z" fill="#8e9aa3" stroke="#3a332c" stroke-width="4.6"/>',
    '  <ellipse cx="158" cy="50" rx="8" ry="6" fill="#cbd4db" stroke="#3a332c" stroke-width="3"/>',
    '  <circle cx="152" cy="40" r="3.2" fill="#3a332c"/>',
    '  <circle cx="164" cy="40" r="3.2" fill="#3a332c"/>',
    '  <!-- 心: 下のこころ -->',
    '  <path d="M 100 178 C 72 158 66 136 78 124 C 88 114 98 122 100 130 C 102 122 112 114 122 124 C 134 136 128 158 100 178 Z" fill="#f4a6b8" stroke="#3a332c" stroke-width="4.6"/>',
    '  <circle cx="64" cy="150" r="5" fill="#f4a6b8" stroke="#3a332c" stroke-width="3.4"/>',
    '  <circle cx="136" cy="150" r="5" fill="#f4a6b8" stroke="#3a332c" stroke-width="3.4"/>',
    '  ' + sparkle(100, 34, 3.4),
    '</g>'
  ].join('');

  /* =========================================================
     断 — 金文「斷」: 左に断ち切られる糸とかたな、右に斧（斤）
     ========================================================= */
  var DAN_SVG = [
    '<g stroke-linecap="round" stroke-linejoin="round">',
    '  <!-- 糸: 切られる糸玉 -->',
    '  <circle cx="36" cy="52" r="20" fill="#fff6e8" stroke="#3a332c" stroke-width="4.6"/>',
    '  <path d="M 26 50 C 32 42 42 42 48 50 M 24 60 C 32 54 42 54 48 60" fill="none" stroke="#b58524" stroke-width="3"/>',
    '  <circle cx="36" cy="108" r="22" fill="#fff6e8" stroke="#3a332c" stroke-width="4.6"/>',
    '  <path d="M 24 106 C 32 98 42 98 50 106 M 24 118 C 32 112 42 112 50 118" fill="none" stroke="#b58524" stroke-width="3"/>',
    '  <path d="M 36 130 L 36 176 M 24 142 L 20 176 M 48 142 L 52 176" fill="none" stroke="#3a332c" stroke-width="4.2"/>',
    '  <!-- 刀: 切れ目を入れるかたな -->',
    '  <path d="M 74 88 L 104 76 L 102 96 L 76 100 Z" fill="#cbd4db" stroke="#3a332c" stroke-width="4.4"/>',
    '  <path d="M 104 76 L 112 72 L 108 94 L 102 96 Z" fill="#9e6d43" stroke="#3a332c" stroke-width="4"/>',
    '  <path d="M 70 54 L 78 62 M 78 128 L 86 136 M 92 144 L 100 152" fill="none" stroke="#5fa8cc" stroke-width="3.6"/>',
    '  <!-- 斤: 右の斧 -->',
    '  <path d="M 146 22 C 150 48 150 86 146 122 L 150 126 C 154 88 154 48 150 22 Z" fill="#9e6d43" stroke="#3a332c" stroke-width="4.4"/>',
    '  <path d="M 146 126 L 144 176 C 142 184 156 186 158 178 L 158 124 Z" fill="#9e6d43" stroke="#3a332c" stroke-width="4.6"/>',
    '  <path d="M 108 52 C 122 42 140 38 158 42 L 158 96 C 138 94 120 86 108 72 Z" fill="#cbd4db" stroke="#3a332c" stroke-width="4.8"/>',
    '  <path d="M 118 56 C 130 50 142 48 152 50" fill="none" stroke="#fdfaf3" stroke-width="3.2"/>',
    '  <path d="M 158 42 L 174 30 L 186 42 L 158 58 Z" fill="#b58524" stroke="#3a332c" stroke-width="4.4"/>',
    '  ' + sparkle(98, 34, 3.4),
    '  ' + sparkle(170, 146, 3.2),
    '</g>'
  ].join('');

  /* =========================================================
     築 — 部品古文字（竹＋工＋凡＋木）: 上部に竹、中に工と凡、下に木
     box: 竹 x18-182 y2-46 / 工 x40-98 y48-112 / 凡 x100-158 y48-112 / 木 x54-146 y114-198 に一致
     ========================================================= */
  var CHIKU_SVG = [
    '<g stroke-linecap="round" stroke-linejoin="round">',
    '  <!-- 竹: 屋根のように覆う竹 -->',
    '  <path d="M 22 44 C 34 28 46 18 60 12 C 64 10 68 16 64 22 C 52 30 42 38 34 46 Z" fill="#68a365" stroke="#3a332c" stroke-width="4.2"/>',
    '  <path d="M 70 44 C 78 26 90 14 104 8 C 108 6 112 12 108 18 C 96 26 86 36 80 46 Z" fill="#b5dcb0" stroke="#3a332c" stroke-width="4.2"/>',
    '  <path d="M 124 44 C 134 28 148 16 164 12 C 168 10 170 16 166 22 C 154 28 142 38 134 46 Z" fill="#68a365" stroke="#3a332c" stroke-width="4.2"/>',
    '  <path d="M 22 44 L 60 44 M 70 44 L 110 44 M 124 44 L 176 44" fill="none" stroke="#3a332c" stroke-width="4.4"/>',
    '  <!-- 工: 左の大工の定規 -->',
    '  <path d="M 42 54 L 96 54 L 96 70 L 76 70 L 76 94 L 96 94 L 96 110 L 42 110 L 42 94 L 62 94 L 62 70 L 42 70 Z" fill="#d4ab82" stroke="#3a332c" stroke-width="4.4"/>',
    '  <path d="M 50 62 L 88 62 M 50 102 L 88 102" fill="none" stroke="#6b4527" stroke-width="3"/>',
    '  <!-- 凡: 右の編みかご -->',
    '  <path d="M 102 54 L 156 54 L 148 108 L 110 108 Z" fill="#e7c98f" stroke="#3a332c" stroke-width="4.4"/>',
    '  <path d="M 110 56 L 118 104 M 128 56 L 130 104 M 142 56 L 138 104" fill="none" stroke="#9e6d43" stroke-width="3"/>',
    '  <!-- 木: 下の木 -->',
    '  <rect x="82" y="136" width="16" height="54" rx="7" fill="#9e6d43" stroke="#3a332c" stroke-width="4.4"/>',
    '  <path d="M 82 164 C 72 156 64 148 58 140 M 98 164 C 108 156 116 148 122 140" fill="none" stroke="#3a332c" stroke-width="6"/>',
    '  <circle cx="66" cy="128" r="16" fill="#8fbf6a" stroke="#3a332c" stroke-width="4.2"/>',
    '  <circle cx="92" cy="120" r="20" fill="#68a365" stroke="#3a332c" stroke-width="4.4"/>',
    '  <circle cx="118" cy="130" r="16" fill="#b5dcb0" stroke="#3a332c" stroke-width="4.2"/>',
    '  ' + sparkle(176, 100, 3.2),
    '  ' + sparkle(26, 126, 3.2),
    '</g>'
  ].join('');

  /* =========================================================
     貯 — 部品古文字（貝＋宁）: 左にかい、右に倉（屋根と柱）
     box: 貝 x6-84 y16-184 / 宁 x88-190 y10-190 に一致
     ========================================================= */
  var CHO_SVG = [
    '<g stroke-linecap="round" stroke-linejoin="round">',
    '  <!-- 貝: 左のかい -->',
    '  <path d="M 46 24 C 40 16 32 16 26 24 C 16 42 12 66 12 92 C 12 124 24 150 42 164 C 46 168 48 166 48 162 C 48 168 52 168 56 164 C 74 150 80 124 80 92 C 80 66 76 42 66 24 C 60 16 52 16 46 24 Z" fill="#fff6e8" stroke="#3a332c" stroke-width="4.8"/>',
    '  <path d="M 28 44 C 18 66 16 92 24 120 C 30 142 38 156 44 164 M 64 44 C 74 66 76 92 68 120 C 62 142 54 156 48 164" fill="none" stroke="#e7c98f" stroke-width="6"/>',
    '  <path d="M 26 50 C 18 70 18 92 24 118 M 66 50 C 74 70 74 92 68 118" fill="none" stroke="#b58524" stroke-width="3"/>',
    '  <path d="M 46 84 C 51 106 51 138 46 160 C 41 138 41 106 46 84 Z" fill="#6b4527" stroke="#3a332c" stroke-width="4"/>',
    '  <path d="M 42 102 L 50 104 M 42 116 L 50 118 M 42 130 L 50 132 M 42 144 L 50 146" fill="none" stroke="#fff6e8" stroke-width="3"/>',
    '  <!-- 宁: 右の倉（宀と丁） -->',
    '  <path d="M 88 50 C 96 34 112 20 134 14 C 156 20 172 34 180 50 C 182 56 176 60 170 56 C 156 46 144 40 134 38 C 124 40 112 46 98 56 C 92 60 86 56 88 50 Z" fill="#9e6d43" stroke="#3a332c" stroke-width="4.8"/>',
    '  <circle cx="134" cy="26" r="5" fill="#6b4527" stroke="#3a332c" stroke-width="3"/>',
    '  <rect x="104" y="60" width="60" height="112" rx="8" fill="#fdfaf3" stroke="#3a332c" stroke-width="4.6"/>',
    '  <rect x="116" y="74" width="36" height="24" rx="6" fill="#d4ab82" stroke="#3a332c" stroke-width="4"/>',
    '  <path d="M 134 98 L 134 162" fill="none" stroke="#3a332c" stroke-width="11"/>',
    '  <path d="M 134 98 L 134 162" fill="none" stroke="#9e6d43" stroke-width="4.4"/>',
    '  <rect x="94" y="162" width="80" height="16" rx="7" fill="#9e6d43" stroke="#3a332c" stroke-width="4.6"/>',
    '  ' + sparkle(170, 106, 3.2),
    '  ' + sparkle(92, 32, 3),
    '</g>'
  ].join('');

  /* =========================================================
     停 — 小篆「停」: 左に人（亻）、右に高いあずまや（亭）
     ========================================================= */
  var TEI_SVG = [
    '<g stroke-linecap="round" stroke-linejoin="round">',
    '  <!-- 亻: 左の人 -->',
    '  <circle cx="40" cy="38" r="13" fill="#f4dec2" stroke="#3a332c" stroke-width="4.6"/>',
    '  <path d="M 30 54 C 22 80 22 112 28 138 C 30 150 40 156 50 156 C 54 138 52 112 48 88 C 46 74 48 64 54 56 Z" fill="#9fc3e0" stroke="#3a332c" stroke-width="4.6"/>',
    '  <!-- 亭: 右のあずまや -->',
    '  <path d="M 128 14 C 138 24 158 36 182 44 C 186 46 184 54 176 52 C 158 46 142 42 128 40 C 114 42 98 46 80 52 C 72 54 70 46 74 44 C 98 36 118 24 128 14 Z" fill="#9e6d43" stroke="#3a332c" stroke-width="4.8"/>',
    '  <rect x="88" y="54" width="80" height="12" rx="6" fill="#6b4527" stroke="#3a332c" stroke-width="4.4"/>',
    '  <rect x="106" y="72" width="44" height="34" rx="8" fill="#fff6e8" stroke="#3a332c" stroke-width="4.6"/>',
    '  <path d="M 116 89 L 140 89" fill="none" stroke="#b58524" stroke-width="3.2"/>',
    '  <path d="M 128 106 L 128 166" fill="none" stroke="#3a332c" stroke-width="11"/>',
    '  <path d="M 128 106 L 128 166" fill="none" stroke="#9e6d43" stroke-width="4.4"/>',
    '  <rect x="86" y="164" width="88" height="16" rx="7" fill="#d4ab82" stroke="#3a332c" stroke-width="4.8"/>',
    '  ' + sparkle(48, 174, 3.2),
    '  ' + sparkle(168, 128, 3.4),
    '</g>'
  ].join('');

  /* =========================================================
     提 — 部品古文字（扌＋是）: 左に手、右に日と足（是）
     box: 扌 x6-54 y16-184 / 是 x58-190 y10-190 に一致
     ========================================================= */
  var TEI2_SVG = [
    '<g stroke-linecap="round" stroke-linejoin="round">',
    '  <!-- 扌: 左の手 -->',
    '  <path d="M 14 176 C 14 158 22 146 38 142 L 50 174 C 46 180 38 183 30 183 C 22 183 16 181 14 176 Z" fill="#4d7ea8" stroke="#3a332c" stroke-width="4.6"/>',
    '  <path d="M 20 174 C 22 162 28 154 38 152" fill="none" stroke="#9fc3e0" stroke-width="3"/>',
    '  <rect x="20" y="52" width="9" height="58" rx="4.5" fill="#f4dec2" stroke="#3a332c" stroke-width="4"/>',
    '  <rect x="30" y="40" width="10" height="70" rx="5" fill="#f4dec2" stroke="#3a332c" stroke-width="4"/>',
    '  <rect x="41" y="50" width="9" height="60" rx="4.5" fill="#f4dec2" stroke="#3a332c" stroke-width="4"/>',
    '  <path d="M 22 118 C 12 114 8 102 16 94 C 24 90 32 98 34 108 Z" fill="#f4dec2" stroke="#3a332c" stroke-width="4.2"/>',
    '  <path d="M 20 132 C 18 116 22 104 32 102 C 42 104 46 118 44 136 L 34 146 Z" fill="#f4dec2" stroke="#3a332c" stroke-width="4.4"/>',
    '  <path d="M 24 132 C 26 140 32 144 38 142" fill="none" stroke="#d6b692" stroke-width="2.8"/>',
    '  <!-- 是: 上の日 -->',
    '  <rect x="94" y="22" width="62" height="46" rx="10" fill="#fff6e8" stroke="#3a332c" stroke-width="4.8"/>',
    '  <circle cx="125" cy="45" r="12" fill="#e8b84b" stroke="#3a332c" stroke-width="4"/>',
    '  <!-- 是: 下の足 -->',
    '  <path d="M 104 86 C 128 78 158 78 178 88 C 184 92 182 100 174 100 C 156 96 136 98 120 104 L 120 130 C 120 150 134 164 152 172 L 116 172 C 100 160 94 144 96 126 Z" fill="#f8b195" stroke="#3a332c" stroke-width="4.6"/>',
    '  <circle cx="146" cy="160" r="8" fill="#f4dec2" stroke="#3a332c" stroke-width="3.6"/>',
    '  <circle cx="164" cy="164" r="6" fill="#f4dec2" stroke="#3a332c" stroke-width="3.4"/>',
    '  <path d="M 112 106 L 112 130" fill="none" stroke="#fdfaf3" stroke-width="3"/>',
    '  ' + sparkle(176, 50, 3.2),
    '  ' + sparkle(72, 174, 3.2),
    '</g>'
  ].join('');

  /* =========================================================
     程 — 部品古文字（禾＋呈）: 左に稲、右に口と壬
     box: 禾 x6-74 y16-184 / 呈 x78-190 y10-190 に一致
     ========================================================= */
  var TEIZU_SVG = [
    '<g stroke-linecap="round" stroke-linejoin="round">',
    '  <!-- 禾: 左の稲 -->',
    '  <path d="M 44 182 L 44 56" fill="none" stroke="#3a332c" stroke-width="10"/>',
    '  <path d="M 44 182 L 44 56" fill="none" stroke="#d4ab82" stroke-width="4.4"/>',
    '  <path d="M 44 96 C 32 88 24 78 20 66 C 32 68 40 76 44 86 Z" fill="#8fbf6a" stroke="#3a332c" stroke-width="4"/>',
    '  <path d="M 44 96 C 56 88 64 78 68 66 C 56 68 48 76 44 86 Z" fill="#8fbf6a" stroke="#3a332c" stroke-width="4"/>',
    '  <ellipse cx="30" cy="38" rx="7" ry="11" transform="rotate(-26 30 38)" fill="#e8b84b" stroke="#3a332c" stroke-width="3.8"/>',
    '  <ellipse cx="44" cy="26" rx="7" ry="11" fill="#e8b84b" stroke="#3a332c" stroke-width="3.8"/>',
    '  <ellipse cx="58" cy="38" rx="7" ry="11" transform="rotate(26 58 38)" fill="#e8b84b" stroke="#3a332c" stroke-width="3.8"/>',
    '  <ellipse cx="44" cy="52" rx="6" ry="10" fill="#f0c766" stroke="#3a332c" stroke-width="3.6"/>',
    '  <!-- 呈: 右の口 -->',
    '  <rect x="96" y="22" width="68" height="46" rx="10" fill="#fff6e8" stroke="#3a332c" stroke-width="4.8"/>',
    '  <path d="M 108 45 L 152 45" fill="none" stroke="#b58524" stroke-width="3.4"/>',
    '  <!-- 呈: 下の壬 -->',
    '  <path d="M 86 92 L 172 92" fill="none" stroke="#3a332c" stroke-width="10"/>',
    '  <path d="M 86 92 L 172 92" fill="none" stroke="#9e6d43" stroke-width="4.2"/>',
    '  <path d="M 130 80 L 130 164" fill="none" stroke="#3a332c" stroke-width="10"/>',
    '  <path d="M 130 80 L 130 164" fill="none" stroke="#9e6d43" stroke-width="4.2"/>',
    '  <rect x="94" y="162" width="74" height="16" rx="7" fill="#9e6d43" stroke="#3a332c" stroke-width="4.6"/>',
    '  ' + sparkle(176, 134, 3.2),
    '  ' + sparkle(70, 120, 3.2),
    '</g>'
  ].join('');

  /* =========================================================
     適 — 小篆「適」: 左下に道（辶）、右に屋根・芽・入れ物（啇）
     ========================================================= */
  var TEKI_SVG = [
    '<g stroke-linecap="round" stroke-linejoin="round">',
    '  <!-- 辶: 左下の道 -->',
    '  <path d="M 68 100 C 44 114 34 136 44 156 C 52 170 42 180 24 180" fill="none" stroke="#3a332c" stroke-width="16"/>',
    '  <path d="M 68 100 C 44 114 34 136 44 156 C 52 170 42 180 24 180" fill="none" stroke="#cbd4db" stroke-width="8"/>',
    '  <ellipse cx="52" cy="128" rx="5" ry="8" transform="rotate(-32 52 128)" fill="#6b4527"/>',
    '  <ellipse cx="46" cy="164" rx="5" ry="8" transform="rotate(22 46 164)" fill="#6b4527"/>',
    '  <!-- 啇: 亠の屋根 -->',
    '  <circle cx="138" cy="20" r="5" fill="#3a332c"/>',
    '  <rect x="96" y="28" width="82" height="14" rx="7" fill="#9e6d43" stroke="#3a332c" stroke-width="4.6"/>',
    '  <!-- 啇: 二つの芽 -->',
    '  <path d="M 112 50 C 104 52 98 58 96 66 C 104 66 112 62 116 56 Z" fill="#8fbf6a" stroke="#3a332c" stroke-width="3.8"/>',
    '  <path d="M 162 50 C 170 52 176 58 178 66 C 170 66 162 62 158 56 Z" fill="#8fbf6a" stroke="#3a332c" stroke-width="3.8"/>',
    '  <!-- 啇: 冂と古 -->',
    '  <rect x="98" y="70" width="76" height="104" rx="10" fill="#fdfaf3" stroke="#3a332c" stroke-width="4.8"/>',
    '  <path d="M 136 80 L 136 112 M 114 96 L 158 96" fill="none" stroke="#3a332c" stroke-width="4.4"/>',
    '  <rect x="112" y="118" width="48" height="38" rx="8" fill="#e7c98f" stroke="#3a332c" stroke-width="4.2"/>',
    '  <path d="M 122 137 L 150 137" fill="none" stroke="#b58524" stroke-width="3.2"/>',
    '  ' + sparkle(176, 146, 3.2),
    '  ' + sparkle(88, 40, 3),
    '</g>'
  ].join('');

  /* =========================================================
     統 — 小篆「統」: 左に糸、右に冠と足の充
     ========================================================= */
  var TOU_SVG = [
    '<g stroke-linecap="round" stroke-linejoin="round">',
    '  <!-- 糸: 左の三つの糸玉 -->',
    '  <circle cx="48" cy="40" r="15" fill="#fff6e8" stroke="#3a332c" stroke-width="4.6"/>',
    '  <circle cx="48" cy="74" r="15" fill="#fff6e8" stroke="#3a332c" stroke-width="4.6"/>',
    '  <circle cx="48" cy="108" r="17" fill="#fff6e8" stroke="#3a332c" stroke-width="4.6"/>',
    '  <path d="M 38 40 C 44 34 52 34 58 40 M 38 74 C 44 68 52 68 58 74 M 37 108 C 44 101 52 101 59 108" fill="none" stroke="#b58524" stroke-width="3"/>',
    '  <path d="M 38 122 C 30 142 26 162 32 176 M 60 122 C 68 142 72 162 66 176" fill="none" stroke="#3a332c" stroke-width="4.4"/>',
    '  <path d="M 38 124 C 31 142 28 160 33 174 M 60 124 C 67 142 70 160 65 174" fill="none" stroke="#5fa8cc" stroke-width="2.8"/>',
    '  <!-- 充: 高い冠 -->',
    '  <path d="M 136 16 C 146 26 156 38 164 52 C 168 58 162 64 154 60 C 146 56 140 54 136 54 C 132 54 124 58 116 62 C 108 66 102 60 106 54 C 114 38 126 26 136 16 Z" fill="#e8b84b" stroke="#3a332c" stroke-width="4.6"/>',
    '  <circle cx="136" cy="40" r="5" fill="#fae39e" stroke="#3a332c" stroke-width="3"/>',
    '  <!-- 充: 厶の輪 -->',
    '  <ellipse cx="136" cy="84" rx="18" ry="16" fill="#bce2f2" stroke="#3a332c" stroke-width="4.4"/>',
    '  <!-- 充: 左右に開く足 -->',
    '  <path d="M 136 100 C 120 118 108 144 102 172 C 98 182 112 186 118 176 C 126 152 134 130 144 114 Z" fill="#9fc3e0" stroke="#3a332c" stroke-width="4.6"/>',
    '  <path d="M 144 108 C 156 126 164 148 170 172 C 172 182 184 178 180 168 C 174 142 164 120 152 102 Z" fill="#9fc3e0" stroke="#3a332c" stroke-width="4.6"/>',
    '  <path d="M 124 132 C 118 148 112 164 108 176 M 156 134 C 162 150 168 164 172 174" fill="none" stroke="#3a332c" stroke-width="3.4"/>',
    '  ' + sparkle(178, 34, 3.4),
    '  ' + sparkle(84, 146, 3.2),
    '</g>'
  ].join('');

  window.APP17_V2_ITEMS.push(
    /* 絶（会意: 糸＋刀＋人） */
    {
      char: '絶',
      mode: 'ideograph',
      components: [
        { glyph: '糸', label: 'いと（糸）' },
        { glyph: '刀', label: 'かたな（刀）' },
        { glyph: '人', label: 'ひと（人）' }
      ],
      illustrationSvg: ZETSU_SVG
    },
    /* 祖（形声: 礻＋且） */
    {
      char: '祖',
      mode: 'phono',
      components: [
        { glyph: '礻', label: 'しめすへん（礻）' },
        { glyph: '且', label: 'ソ（音）' }
      ],
      illustrationSvg: SO_SVG
    },
    /* 素（会意: 糸＋手） */
    {
      char: '素',
      mode: 'ideograph',
      components: [
        { glyph: '糸', label: 'いと（糸）' },
        { glyph: '手', label: 'て（手）' }
      ],
      illustrationSvg: SO2_SVG
    },
    /* 総（形声: 糸＋忩） */
    {
      char: '総',
      mode: 'phono',
      components: [
        { glyph: '糸', label: 'いとへん（糸）' },
        { glyph: '忩', label: 'ソウ（音）' }
      ],
      illustrationSvg: '<g data-origin-fit="1" transform="translate(14.4931 -0.7743) scale(0.8619 1.017)">' + SOU_SVG + '</g>'},
    /* 造（形声: 辶＋告） */
    {
      char: '造',
      mode: 'phono',
      components: [
        { glyph: '辶', label: 'しんにょう（辶）' },
        { glyph: '告', label: 'ゾウ（音）' }
      ],
      illustrationSvg: ZOU_SVG
    },
    /* 像（形声: 亻＋象） */
    {
      char: '像',
      mode: 'phono',
      components: [
        { glyph: '亻', label: 'にんべん（亻）' },
        { glyph: '象', label: 'ゾウ（音）' }
      ],
      illustrationSvg: ZOU2_SVG
    },
    /* 増（形声: 土＋曽） */
    {
      char: '増',
      mode: 'phono',
      components: [
        { glyph: '土', label: 'つちへん（土）' },
        { glyph: '曽', label: 'ゾウ（音）' }
      ],
      illustrationSvg: ZOU3_SVG
    },
    /* 則（会意: 鼎＋刀） */
    {
      char: '則',
      mode: 'ideograph',
      components: [
        { glyph: '鼎', label: 'かなえ（鼎）' },
        { glyph: '刀', label: 'かたな（刀）' }
      ],
      illustrationSvg: SOKU_SVG
    },
    /* 測（形声: 氵＋則） */
    {
      char: '測',
      mode: 'phono',
      components: [
        { glyph: '氵', label: 'さんずい（氵）' },
        { glyph: '則', label: 'ソク（音）' }
      ],
      illustrationSvg: SOKU2_SVG
    },
    /* 属（形声: 尸＋蜀） */
    {
      char: '属',
      mode: 'phono',
      components: [
        { glyph: '尸', label: 'しかばね（尸）' },
        { glyph: '蜀', label: 'ゾク（音）' }
      ],
      illustrationSvg: ZOKU_SVG
    },
    /* 率（象形: 大きな縄） */
    {
      char: '率',
      mode: 'pictograph',
      illustrationSvg: '<g data-origin-fit="1" transform="translate(18.7743 -0.3084) scale(0.8257 0.9744)">' + RITSU_SVG + '</g>'},
    /* 損（形声: 扌＋員・部品合成） */
    {
      char: '損',
      mode: 'phono',
      components: [
        { glyph: '扌', label: 'てへん（扌）' },
        { glyph: '員', label: 'ソン（音）' }
      ],
      illustrationParts: [
        { part: '扌', box: { x: 6, y: 16, w: 48, h: 168 }, preserveAspectRatio: 'none' },
        { part: '員', box: { x: 58, y: 10, w: 132, h: 180 }, preserveAspectRatio: 'none' }
      ]
    },
    /* 貸（形声: 貝＋代） */
    {
      char: '貸',
      mode: 'phono',
      components: [
        { glyph: '貝', label: 'かい（貝）' },
        { glyph: '代', label: 'タイ（音）' }
      ],
      illustrationSvg: TAI_SVG
    },
    /* 態（形声: 心＋能） */
    {
      char: '態',
      mode: 'phono',
      components: [
        { glyph: '心', label: 'こころ（心）' },
        { glyph: '能', label: 'タイ（音）' }
      ],
      illustrationSvg: '<g data-origin-fit="1" transform="translate(12.6543 -2.0071) scale(0.873 1.0301)">' + TAI2_SVG + '</g>'},
    /* 団（形声: 囗＋專・部品合成） */
    {
      char: '団', originFit: 1,
      mode: 'phono',
      components: [
        { glyph: '囗', label: 'くにがまえ（囗）' },
        { glyph: '專', label: 'ダン（音）' }
      ],
      illustrationParts: [
        { part: '囗', box: { x: -32, y: -14.2, w: 272.3, h: 230.8 }, preserveAspectRatio: 'none' },
        { part: '寸', box: { x: 50.9, y: 46, w: 136.2, h: 140.5 }, preserveAspectRatio: 'none' }
      ]
    },
    /* 断（会意: 糸＋刀＋斤） */
    {
      char: '断',
      mode: 'ideograph',
      components: [
        { glyph: '糸', label: 'いと（糸）' },
        { glyph: '刀', label: 'かたな（刀）' },
        { glyph: '斤', label: 'おの（斤）' }
      ],
      illustrationSvg: DAN_SVG
    },
    /* 築（形声: 木＋筑） */
    {
      char: '築',
      mode: 'phono',
      components: [
        { glyph: '木', label: 'きへん（木）' },
        { glyph: '筑', label: 'チク（音）' }
      ],
      illustrationSvg: CHIKU_SVG
    },
    /* 貯（形声: 貝＋宁） */
    {
      char: '貯',
      mode: 'phono',
      components: [
        { glyph: '貝', label: 'かい（貝）' },
        { glyph: '宁', label: 'チョ（音）' }
      ],
      illustrationSvg: CHO_SVG
    },
    /* 張（形声: 弓＋長・部品合成） */
    {
      char: '張',
      mode: 'phono',
      components: [
        { glyph: '弓', label: 'ゆみへん（弓）' },
        { glyph: '長', label: 'チョウ（音）' }
      ],
      illustrationParts: [
        { part: '弓', box: { x: 6, y: 16, w: 68, h: 168 }, preserveAspectRatio: 'none' },
        { part: '長', box: { x: 78, y: 10, w: 112, h: 180 }, preserveAspectRatio: 'none' }
      ]
    },
    /* 停（形声: 亻＋亭） */
    {
      char: '停',
      mode: 'phono',
      components: [
        { glyph: '亻', label: 'にんべん（亻）' },
        { glyph: '亭', label: 'テイ（音）' }
      ],
      illustrationSvg: TEI_SVG
    },
    /* 提（形声: 扌＋是） */
    {
      char: '提',
      mode: 'phono',
      components: [
        { glyph: '扌', label: 'てへん（扌）' },
        { glyph: '是', label: 'テイ（音）' }
      ],
      illustrationSvg: TEI2_SVG
    },
    /* 程（形声: 禾＋呈） */
    {
      char: '程',
      mode: 'phono',
      components: [
        { glyph: '禾', label: 'のぎへん（禾）' },
        { glyph: '呈', label: 'テイ（音）' }
      ],
      illustrationSvg: TEIZU_SVG
    },
    /* 適（形声: 辶＋啇） */
    {
      char: '適',
      mode: 'phono',
      components: [
        { glyph: '辶', label: 'しんにょう（辶）' },
        { glyph: '啇', label: 'テキ（音）' }
      ],
      illustrationSvg: TEKI_SVG
    },
    /* 統（形声: 糸＋充） */
    {
      char: '統',
      mode: 'phono',
      components: [
        { glyph: '糸', label: 'いとへん（糸）' },
        { glyph: '充', label: 'トウ（音）' }
      ],
      illustrationSvg: TOU_SVG
    }
  );

})();
