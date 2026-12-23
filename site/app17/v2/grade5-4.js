/* app17 v2 小5 社会・ことば・心（バッチ 5-4: 24字）
 * 収録字: 在 財 罪 殺 雑 酸 賛 士 支 史 志 枝 師 資 飼 示 似 識 質 舎 謝 授 修 述
 * 形声: 在・財・雑・酸・志・枝・資・飼・似・識・質・舎・謝・授・修・述（16字）
 * 会意: 罪・殺・賛・史・師（5字）
 * 象形: 士・支・示（3字）
 * 各字の最古古文字（甲骨文・金文・小篆・部品古文字）の姿勢・重心・シルエットに一致させた
 * 図鑑トーンSVG。統一パレット（和紙 / 水 / 葉 / 木・土 / 太陽 / 金 / 肌 / 岩 / 藍 / 桃）＋墨線 #3a332c。
 * 財・授は既存の小1〜小3単体字および共通部首パーツで綺麗に合成（illustrationParts）。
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
     在 — 甲骨文「在」: 才の木（広い横枝とまっすぐな幹）＋根もとの土
     ========================================================= */
  var ZAI_SVG = [
    '<g stroke-linecap="round" stroke-linejoin="round">',
    '  <!-- 土: 根もとの大地 -->',
    '  <path d="M 46 180 C 64 166 136 166 154 180 C 142 191 58 191 46 180 Z" fill="#d4ab82" stroke="#3a332c" stroke-width="4.8"/>',
    '  <path d="M 64 176 C 82 170 118 170 136 176" fill="none" stroke="#b58524" stroke-width="3.4"/>',
    '  <path d="M 56 168 C 50 160 56 152 64 158 M 146 168 C 152 160 146 152 138 158" fill="none" stroke="#68a365" stroke-width="3.8"/>',
    '  <!-- 才: 横に広がる枝とまっすぐな幹 -->',
    '  <path d="M 92 178 C 92 130 92 66 96 24 C 98 16 106 16 108 24 C 112 66 112 130 112 178 Z" fill="#9e6d43" stroke="#3a332c" stroke-width="4.8"/>',
    '  <path d="M 102 168 C 102 122 102 68 102 36" fill="none" stroke="#d4ab82" stroke-width="3.4"/>',
    '  <path d="M 16 58 C 40 48 76 48 98 52 L 98 66 C 76 70 40 70 18 64 C 12 62 12 60 16 58 Z" fill="#c9915a" stroke="#3a332c" stroke-width="4.8"/>',
    '  <path d="M 106 52 C 128 48 162 48 184 58 C 180 62 178 64 172 64 C 150 70 126 70 106 66 Z" fill="#c9915a" stroke="#3a332c" stroke-width="4.8"/>',
    '  <path d="M 36 56 C 58 52 78 54 90 58 M 112 58 C 130 53 152 53 168 57" fill="none" stroke="#e7c98f" stroke-width="3.0"/>',
    '  <!-- 枝先の若葉 -->',
    '  <path d="M 22 54 C 12 42 20 28 34 30 C 40 42 34 54 22 54 Z" fill="#8fbf6a" stroke="#3a332c" stroke-width="4.2"/>',
    '  <path d="M 178 54 C 188 42 180 28 166 30 C 160 42 166 54 178 54 Z" fill="#8fbf6a" stroke="#3a332c" stroke-width="4.2"/>',
    '  <path d="M 100 18 C 92 8 98 4 106 8 C 110 12 108 18 100 18 Z" fill="#8fbf6a" stroke="#3a332c" stroke-width="3.6"/>',
    '  <path d="M 102 104 C 114 110 114 122 102 128" fill="none" stroke="#e8b84b" stroke-width="3.6"/>',
    '  ' + sparkle(28, 148, 4.2),
    '  ' + sparkle(176, 138, 4.0),
    '</g>'
  ].join('');

  /* =========================================================
     罪 — 部品古文字「网＋非」: 上に網、下に左右の翼（非）
     ========================================================= */
  var TSUMI_SVG = [
    '<g stroke-linecap="round" stroke-linejoin="round">',
    '  <!-- 网: かかった網 -->',
    '  <rect x="20" y="12" width="160" height="52" rx="10" fill="#fff6e8" stroke="#3a332c" stroke-width="5"/>',
    '  <path d="M 28 18 L 172 58 M 172 18 L 28 58 M 60 14 L 60 62 M 100 12 L 100 64 M 140 14 L 140 62" fill="none" stroke="#c9915a" stroke-width="3.6"/>',
    '  <rect x="36" y="7" width="14" height="11" rx="5" fill="#e8b84b" stroke="#3a332c" stroke-width="3.6"/>',
    '  <rect x="132" y="7" width="14" height="11" rx="5" fill="#e8b84b" stroke="#3a332c" stroke-width="3.6"/>',
    '  <path d="M 28 34 C 50 30 76 30 96 34 M 104 34 C 124 30 152 30 172 34" fill="none" stroke="#e7c98f" stroke-width="3.0"/>',
    '  <!-- 非: 左右に分かれる翼の羽 -->',
    '  <rect x="66" y="70" width="16" height="118" rx="8" fill="#4d7ea8" stroke="#3a332c" stroke-width="4.8"/>',
    '  <path d="M 70 82 C 52 76 34 76 22 82 C 34 92 52 94 70 90 Z" fill="#bce2f2" stroke="#3a332c" stroke-width="4.2"/>',
    '  <path d="M 70 112 C 52 106 34 106 22 112 C 34 122 52 124 70 120 Z" fill="#bce2f2" stroke="#3a332c" stroke-width="4.2"/>',
    '  <path d="M 70 142 C 52 136 34 136 22 142 C 34 152 52 154 70 150 Z" fill="#bce2f2" stroke="#3a332c" stroke-width="4.2"/>',
    '  <rect x="118" y="70" width="16" height="118" rx="8" fill="#e36846" stroke="#3a332c" stroke-width="4.8"/>',
    '  <path d="M 130 76 C 148 70 166 70 178 76 C 166 86 148 88 130 84 Z" fill="#f8b195" stroke="#3a332c" stroke-width="4.2"/>',
    '  <path d="M 130 106 C 148 100 166 100 178 106 C 166 116 148 118 130 114 Z" fill="#f8b195" stroke="#3a332c" stroke-width="4.2"/>',
    '  <path d="M 130 136 C 148 130 166 130 178 136 C 166 146 148 148 130 144 Z" fill="#f8b195" stroke="#3a332c" stroke-width="4.2"/>',
    '  <path d="M 68 84 C 52 80 38 80 30 84 M 68 114 C 52 110 38 110 30 114 M 68 144 C 52 140 38 140 30 144" fill="none" stroke="#fdfaf3" stroke-width="3.0"/>',
    '  <path d="M 132 78 C 148 74 162 74 170 78 M 132 108 C 148 104 162 104 170 108 M 132 138 C 148 134 162 134 170 138" fill="none" stroke="#fdfaf3" stroke-width="3.0"/>',
    '  ' + sparkle(30, 122, 4.0),
    '  ' + sparkle(170, 164, 4.0),
    '</g>'
  ].join('');

  /* =========================================================
     殺 — 甲骨文「殺」: 左に交わる枝と蛇（虫）、右に打つ道具（殳）
     ========================================================= */
  /* =========================================================
     殺 — 甲骨文「殺」: 左上に垂れる髪の頭、中央に縦の柄と胴、右下に打ち下ろす手
     ========================================================= */
  /* =========================================================
     殺 — 甲骨文「殺」: 左上に垂れる髪の頭、中央に縦の柄と胴、右下に打ち下ろす手
     ========================================================= */
  var KOROSU_SVG = [
    '<g stroke-linecap="round" stroke-linejoin="round">',
    '  <!-- 左: 長い髪をたらした頭 -->',
    '  <path d="M 62 52 C 58 34 70 17 87 20 C 96 23 96 38 88 47 C 84 52 82 58 82 64 L 68 62 C 68 58 66 55 62 52 Z" fill="#5a4636" stroke="#3a332c" stroke-width="4.4"/>',
    '  <circle cx="78" cy="46" r="14.5" fill="#f4dec2" stroke="#3a332c" stroke-width="4.6"/>',
    '  <circle cx="84" cy="45" r="2.8" fill="#3a332c"/>',
    '  <path d="M 81 53 C 84 56 88 55 90 52" fill="none" stroke="#3a332c" stroke-width="3.2"/>',
    '  <path d="M 58 62 C 54 68 54 74 58 80 M 65 65 C 62 69 62 74 65 78" fill="none" stroke="#3a332c" stroke-width="4"/>',
    '  <!-- 胴: まるいからだと細い脚 -->',
    '  <path d="M 70 64 C 82 58 95 64 97 80 C 99 96 92 110 82 114 C 72 116 64 106 64 94 C 63 82 65 70 70 64 Z" fill="#5fa8cc" stroke="#3a332c" stroke-width="4.6"/>',
    '  <path d="M 74 70 C 80 66 88 68 92 74" fill="none" stroke="#9fc3e0" stroke-width="3.6"/>',
    '  <path d="M 80 112 C 78 122 78 130 80 138" fill="none" stroke="#3a332c" stroke-width="10"/>',
    '  <path d="M 80 112 C 78 122 78 130 80 138" fill="none" stroke="#4d7ea8" stroke-width="5"/>',
    '  <ellipse cx="80" cy="136" rx="6" ry="4" fill="#5a4636" stroke="#3a332c" stroke-width="3.6"/>',
    '  <!-- 中央: 刃のついた縦の柄 -->',
    '  <path d="M 104 82 C 101 68 109 55 120 52 C 130 57 133 72 128 85 C 119 89 110 88 104 82 Z" fill="#cbd4db" stroke="#3a332c" stroke-width="4.6"/>',
    '  <path d="M 112 76 C 112 68 116 61 120 58" fill="none" stroke="#fdfaf3" stroke-width="3.4"/>',
    '  <rect x="109" y="80" width="11" height="98" rx="5" fill="#c9915a" stroke="#3a332c" stroke-width="4.4"/>',
    '  <path d="M 112 106 L 117 106 M 112 132 L 117 132" fill="none" stroke="#9e6d43" stroke-width="3.4"/>',
    '  <!-- 右: ふるい落とす動きと、打ち下ろす手 -->',
    '  <ellipse cx="137" cy="63" rx="5.5" ry="11" fill="#e36846" stroke="#3a332c" stroke-width="3.8" transform="rotate(20 137 63)"/>',
    '  <path d="M 124 128 C 118 130 114 136 116 142" fill="none" stroke="#3a332c" stroke-width="9"/>',
    '  <path d="M 124 128 C 118 130 114 136 116 142" fill="none" stroke="#f8b195" stroke-width="4.6"/>',
    '  <rect x="114" y="122" width="26" height="32" rx="12" fill="#f8b195" stroke="#3a332c" stroke-width="4.6"/>',
    '  <path d="M 123 128 L 123 148 M 131 127 L 131 149" fill="none" stroke="#3a332c" stroke-width="3.4"/>',
    '  <path d="M 122 154 C 128 164 136 171 144 177 L 134 178 C 126 173 118 163 112 155 Z" fill="#f8b195" stroke="#3a332c" stroke-width="4.4"/>',
    '  ' + sparkle(140, 112, 3.4),
    '</g>'
  ].join('');

  /* =========================================================
     雑 — 小篆「雑」: 左に衣（ころも）、右に集（鳥の隹＋木）
     ========================================================= */
  var ZATSU_SVG = [
    '<g stroke-linecap="round" stroke-linejoin="round">',
    '  <!-- 衣: ころも -->',
    '  <path d="M 40 34 L 60 26 C 66 38 72 42 78 26 L 98 34 C 102 60 98 82 94 102 C 106 138 110 166 108 184 L 24 184 C 26 158 34 126 42 100 C 36 78 34 54 40 34 Z" fill="#4d7ea8" stroke="#3a332c" stroke-width="4.8"/>',
    '  <path d="M 56 28 C 60 44 68 54 74 62 C 80 50 86 38 88 26" fill="#fdfaf3" stroke="#3a332c" stroke-width="3.8"/>',
    '  <path d="M 40 112 C 58 118 82 118 98 112 L 98 130 C 80 136 56 136 38 130 Z" fill="#e8b84b" stroke="#3a332c" stroke-width="4.2"/>',
    '  <path d="M 44 60 C 54 72 56 86 52 98 M 84 60 C 78 74 78 88 84 100" fill="none" stroke="#9fc3e0" stroke-width="3.4"/>',
    '  <path d="M 44 148 C 52 162 54 174 52 182 M 86 148 C 80 162 78 174 80 182" fill="none" stroke="#357396" stroke-width="3.4"/>',
    '  <!-- 集: 木の上の鳥（隹） -->',
    '  <path d="M 104 116 C 126 110 162 110 186 116 C 164 124 128 124 104 116 Z" fill="#9e6d43" stroke="#3a332c" stroke-width="4.6"/>',
    '  <rect x="138" y="112" width="14" height="74" rx="6" fill="#9e6d43" stroke="#3a332c" stroke-width="4.6"/>',
    '  <path d="M 145 164 C 134 174 124 180 114 186 M 145 164 C 156 174 166 180 176 186" fill="none" stroke="#3a332c" stroke-width="10"/>',
    '  <path d="M 145 164 C 134 174 124 180 114 186 M 145 164 C 156 174 166 180 176 186" fill="none" stroke="#c9915a" stroke-width="5.6"/>',
    '  <path d="M 122 42 C 122 26 140 20 152 28 C 168 38 172 66 166 92 C 162 108 150 118 138 114 C 122 108 116 84 118 62 Z" fill="#bce2f2" stroke="#3a332c" stroke-width="4.8"/>',
    '  <circle cx="148" cy="36" r="16" fill="#9fc3e0" stroke="#3a332c" stroke-width="4.8"/>',
    '  <path d="M 162 32 L 180 40 L 162 46 Z" fill="#e8b84b" stroke="#3a332c" stroke-width="3.8"/>',
    '  <circle cx="150" cy="34" r="2.6" fill="#3a332c"/>',
    '  <path d="M 126 62 C 142 56 158 58 166 66 C 160 84 142 96 126 92 Z" fill="#5fa8cc" stroke="#3a332c" stroke-width="4.2"/>',
    '  <path d="M 132 68 C 142 66 152 66 160 70 M 130 78 C 140 76 150 76 158 80 M 128 88 C 138 86 146 86 154 90" fill="none" stroke="#fdfaf3" stroke-width="3.2"/>',
    '  <path d="M 134 112 C 124 128 114 140 104 150 C 118 152 136 134 144 116 Z" fill="#5fa8cc" stroke="#3a332c" stroke-width="4.2"/>',
    '  <path d="M 158 108 C 168 114 178 116 184 112 C 180 102 170 98 162 98 Z" fill="#8fbf6a" stroke="#3a332c" stroke-width="3.8"/>',
    '  <path d="M 104 106 C 94 102 88 106 84 112 C 94 118 104 116 110 112 Z" fill="#8fbf6a" stroke="#3a332c" stroke-width="3.8"/>',
    '  ' + sparkle(30, 150, 4.0),
    '  ' + sparkle(176, 140, 4.0),
    '</g>'
  ].join('');

  /* =========================================================
     酸 — 部品古文字「酉＋夋」: 左に酒だる、右に歩く人
     ========================================================= */
  var SAN_SVG = [
    '<g stroke-linecap="round" stroke-linejoin="round">',
    '  <!-- 酉: 酒だる -->',
    '  <path d="M 24 28 C 42 20 66 20 82 28 L 82 42 C 66 48 42 48 24 42 Z" fill="#9e6d43" stroke="#3a332c" stroke-width="4.8"/>',
    '  <rect x="34" y="42" width="38" height="16" rx="6" fill="#c9915a" stroke="#3a332c" stroke-width="4.4"/>',
    '  <path d="M 22 58 C 14 94 16 130 26 160 C 42 168 66 168 82 160 C 92 130 92 94 84 58 C 66 52 40 52 22 58 Z" fill="#e8b84b" stroke="#3a332c" stroke-width="4.8"/>',
    '  <path d="M 18 86 C 40 92 66 92 88 86 L 88 98 C 66 104 40 104 18 98 Z" fill="#c9915a" stroke="#3a332c" stroke-width="4.2"/>',
    '  <path d="M 20 126 C 42 132 66 132 86 126 L 86 138 C 66 144 42 144 20 138 Z" fill="#c9915a" stroke="#3a332c" stroke-width="4.2"/>',
    '  <path d="M 30 160 L 30 182 C 40 188 66 188 74 180 L 74 160 Z" fill="#9e6d43" stroke="#3a332c" stroke-width="4.6"/>',
    '  <circle cx="46" cy="70" r="7" fill="#fae39e" stroke="#3a332c" stroke-width="3.2"/>',
    '  <circle cx="62" cy="80" r="5" fill="#fae39e" stroke="#3a332c" stroke-width="3.0"/>',
    '  <path d="M 42 114 C 42 120 54 120 54 114" fill="none" stroke="#fae39e" stroke-width="3.4"/>',
    '  <!-- 夋: 歩く人 -->',
    '  <circle cx="140" cy="34" r="15" fill="#f4dec2" stroke="#3a332c" stroke-width="4.6"/>',
    '  <path d="M 128 24 C 132 12 150 12 154 24 C 146 20 136 20 128 24 Z" fill="#5a4636" stroke="#3a332c" stroke-width="3.8"/>',
    '  <path d="M 134 40 L 138 36 L 142 40 L 146 36" fill="none" stroke="#3a332c" stroke-width="3.0"/>',
    '  <path d="M 122 50 C 134 44 150 46 158 54 C 156 82 152 102 146 116 C 134 118 124 112 120 102 C 124 86 124 66 122 50 Z" fill="#e88c8c" stroke="#3a332c" stroke-width="4.8"/>',
    '  <path d="M 122 58 C 108 62 100 76 104 92" fill="none" stroke="#3a332c" stroke-width="12"/>',
    '  <path d="M 122 58 C 108 62 100 76 104 92" fill="none" stroke="#f4dec2" stroke-width="7"/>',
    '  <path d="M 158 58 C 170 66 174 80 170 94" fill="none" stroke="#3a332c" stroke-width="12"/>',
    '  <path d="M 158 58 C 170 66 174 80 170 94" fill="none" stroke="#f4dec2" stroke-width="7"/>',
    '  <path d="M 130 114 C 118 140 106 164 104 182" fill="none" stroke="#3a332c" stroke-width="14"/>',
    '  <path d="M 130 114 C 118 140 106 164 104 182" fill="none" stroke="#4d7ea8" stroke-width="8"/>',
    '  <path d="M 146 114 C 160 138 172 160 176 180" fill="none" stroke="#3a332c" stroke-width="14"/>',
    '  <path d="M 146 114 C 160 138 172 160 176 180" fill="none" stroke="#4d7ea8" stroke-width="8"/>',
    '  <path d="M 96 184 C 100 178 110 178 116 184 Z" fill="#9e6d43" stroke="#3a332c" stroke-width="3.8"/>',
    '  <path d="M 168 184 C 174 176 184 178 186 184 Z" fill="#9e6d43" stroke="#3a332c" stroke-width="3.8"/>',
    '  <path d="M 104 30 C 96 38 96 52 102 60 C 110 50 110 38 104 30 Z" fill="#9fc3e0" stroke="#3a332c" stroke-width="3.2"/>',
    '  <path d="M 172 24 C 180 32 182 44 176 52 C 168 44 168 32 172 24 Z" fill="#9fc3e0" stroke="#3a332c" stroke-width="3.2"/>',
    '  ' + sparkle(28, 162, 4.0),
    '  ' + sparkle(178, 148, 4.0),
    '</g>'
  ].join('');

  /* =========================================================
     賛 — 小篆「賛」: 上に先へ進む二人、下に貝（たから）
     ========================================================= */
  var SAN2_SVG = [
    '<g stroke-linecap="round" stroke-linejoin="round">',
    '  <!-- 先へ進む二人 -->',
    '  <circle cx="48" cy="30" r="14" fill="#f4dec2" stroke="#3a332c" stroke-width="4.6"/>',
    '  <path d="M 36 24 C 40 12 58 12 62 24 C 54 20 44 20 36 24 Z" fill="#5a4636" stroke="#3a332c" stroke-width="3.8"/>',
    '  <path d="M 36 46 C 44 40 56 40 64 46 C 70 66 72 84 68 100 L 32 100 C 28 84 30 66 36 46 Z" fill="#4d7ea8" stroke="#3a332c" stroke-width="4.8"/>',
    '  <path d="M 64 54 C 78 54 88 60 94 70" fill="none" stroke="#3a332c" stroke-width="12"/>',
    '  <path d="M 64 54 C 78 54 88 60 94 70" fill="none" stroke="#f4dec2" stroke-width="7"/>',
    '  <path d="M 40 100 L 38 108 L 50 108 L 50 100 M 56 100 L 56 108 L 66 108 L 64 100" fill="#6b4527" stroke="#3a332c" stroke-width="3.8"/>',
    '  <circle cx="142" cy="30" r="14" fill="#f4dec2" stroke="#3a332c" stroke-width="4.6"/>',
    '  <path d="M 130 24 C 134 12 152 12 156 24 C 148 20 138 20 130 24 Z" fill="#5a4636" stroke="#3a332c" stroke-width="3.8"/>',
    '  <path d="M 130 46 C 138 40 150 40 158 46 C 164 66 166 84 162 100 L 126 100 C 122 84 124 66 130 46 Z" fill="#e88c8c" stroke="#3a332c" stroke-width="4.8"/>',
    '  <path d="M 158 54 C 170 56 178 62 184 72" fill="none" stroke="#3a332c" stroke-width="12"/>',
    '  <path d="M 158 54 C 170 56 178 62 184 72" fill="none" stroke="#f4dec2" stroke-width="7"/>',
    '  <path d="M 134 100 L 132 108 L 144 108 L 144 100 M 150 100 L 150 108 L 160 108 L 158 100" fill="#6b4527" stroke="#3a332c" stroke-width="3.8"/>',
    '  <!-- 貝: たから貝 -->',
    '  <path d="M 100 102 C 128 102 150 114 148 136 C 146 156 126 168 100 168 C 74 168 54 156 52 136 C 50 114 72 102 100 102 Z" fill="#fae39e" stroke="#3a332c" stroke-width="4.8"/>',
    '  <path d="M 100 102 L 100 168 M 62 122 C 82 128 118 128 138 122 M 58 140 C 80 146 120 146 142 140" fill="none" stroke="#b58524" stroke-width="3.4"/>',
    '  <path d="M 70 114 C 80 108 92 106 100 106" fill="none" stroke="#fdfaf3" stroke-width="3.4"/>',
    '  <path d="M 84 164 C 82 176 84 186 92 188 C 100 184 100 172 96 164 Z" fill="#e8b84b" stroke="#3a332c" stroke-width="4.4"/>',
    '  <path d="M 116 164 C 114 172 114 184 122 188 C 130 186 132 176 130 164 Z" fill="#e8b84b" stroke="#3a332c" stroke-width="4.4"/>',
    '  ' + sparkle(24, 82, 4.0),
    '  ' + sparkle(176, 92, 4.0),
    '</g>'
  ].join('');

  /* =========================================================
     士 — 甲骨文「士」: 刃のついた鉞（まさかり）
     ========================================================= */
  var SHI_SVG = [
    '<g stroke-linecap="round" stroke-linejoin="round">',
    '  <!-- 木の柄 -->',
    '  <path d="M 94 16 C 94 60 94 120 96 178 C 98 186 108 186 110 178 C 112 120 112 60 110 16 Z" fill="#9e6d43" stroke="#3a332c" stroke-width="4.8"/>',
    '  <path d="M 102 166 C 102 122 102 66 102 30" fill="none" stroke="#d4ab82" stroke-width="3.4"/>',
    '  <rect x="88" y="10" width="24" height="14" rx="7" fill="#e8b84b" stroke="#3a332c" stroke-width="4.2"/>',
    '  <!-- 持ち手の横木 -->',
    '  <path d="M 42 84 C 66 78 134 78 160 84 C 164 88 164 94 158 96 C 132 100 68 100 42 96 C 36 94 36 88 42 84 Z" fill="#c9915a" stroke="#3a332c" stroke-width="4.8"/>',
    '  <rect x="58" y="80" width="12" height="20" rx="5" fill="#e8b84b" stroke="#3a332c" stroke-width="3.4"/>',
    '  <rect x="130" y="80" width="12" height="20" rx="5" fill="#e8b84b" stroke="#3a332c" stroke-width="3.4"/>',
    '  <!-- 石の刃（両刃のまさかり） -->',
    '  <path d="M 100 160 C 72 160 44 166 20 176 C 40 188 68 191 100 189 C 132 191 160 188 180 176 C 156 166 128 160 100 160 Z" fill="#cbd4db" stroke="#3a332c" stroke-width="4.8"/>',
    '  <path d="M 100 168 C 78 168 58 172 40 178 C 58 184 78 186 100 185 C 122 186 142 184 160 178 C 142 172 122 168 100 168 Z" fill="#fdfaf3"/>',
    '  <path d="M 84 162 C 84 174 86 184 92 189 L 108 189 C 114 184 116 174 116 162 Z" fill="#e36846" stroke="#3a332c" stroke-width="4.2"/>',
    '  <path d="M 92 166 C 92 174 94 180 96 184 M 104 166 C 104 174 106 180 108 184" fill="none" stroke="#fad0d0" stroke-width="3.0"/>',
    '  ' + sparkle(32, 140, 4.2),
    '  ' + sparkle(170, 134, 4.0),
    '</g>'
  ].join('');

  /* =========================================================
     支 — 小篆「支」: 手に枝を持ち、分ける形
     ========================================================= */
  var SHI2_SVG = [
    '<g stroke-linecap="round" stroke-linejoin="round">',
    '  <!-- 枝: まっすぐな小枝と左右の枝先 -->',
    '  <path d="M 62 18 C 66 38 68 56 68 80" fill="none" stroke="#3a332c" stroke-width="11"/>',
    '  <path d="M 62 18 C 66 38 68 56 68 80" fill="none" stroke="#9e6d43" stroke-width="6"/>',
    '  <path d="M 70 68 C 52 62 34 64 18 74" fill="none" stroke="#3a332c" stroke-width="11"/>',
    '  <path d="M 70 68 C 52 62 34 64 18 74" fill="none" stroke="#c9915a" stroke-width="6"/>',
    '  <path d="M 68 64 C 98 52 130 50 160 54" fill="none" stroke="#3a332c" stroke-width="11"/>',
    '  <path d="M 68 64 C 98 52 130 50 160 54" fill="none" stroke="#9e6d43" stroke-width="6"/>',
    '  <path d="M 24 58 C 12 46 18 30 34 30 C 42 44 36 58 24 58 Z" fill="#8fbf6a" stroke="#3a332c" stroke-width="4.2"/>',
    '  <path d="M 150 52 C 144 38 156 26 170 30 C 174 44 164 54 150 52 Z" fill="#68a365" stroke="#3a332c" stroke-width="4.2"/>',
    '  <path d="M 58 16 C 52 8 60 6 66 10 C 68 14 64 18 58 16 Z" fill="#8fbf6a" stroke="#3a332c" stroke-width="3.4"/>',
    '  <path d="M 104 52 C 100 42 110 38 116 44 C 116 50 110 54 104 52 Z" fill="#8fbf6a" stroke="#3a332c" stroke-width="3.4"/>',
    '  <!-- 又: 枝をにぎる手 -->',
    '  <path d="M 16 104 C 36 96 58 98 72 108 L 70 142 C 52 148 32 148 18 140 Z" fill="#8fbf6a" stroke="#3a332c" stroke-width="4.6"/>',
    '  <path d="M 64 104 C 70 104 74 108 74 114 L 72 138 C 70 144 64 146 60 144" fill="#fdfaf3" stroke="#3a332c" stroke-width="3.8"/>',
    '  <path d="M 70 104 C 92 92 118 96 128 110 C 138 126 142 148 150 168 C 156 180 168 188 178 186 C 180 174 168 160 160 146 C 152 130 148 112 136 104 C 122 94 96 90 76 98 Z" fill="#f4dec2" stroke="#3a332c" stroke-width="4.8"/>',
    '  <path d="M 96 112 C 112 122 124 142 134 164 M 112 108 C 126 122 136 142 146 164 M 126 112 C 136 128 146 148 158 168" fill="none" stroke="#3a332c" stroke-width="3.4"/>',
    '  <path d="M 82 100 C 84 88 96 86 104 94 C 102 104 92 108 82 100 Z" fill="#f4dec2" stroke="#3a332c" stroke-width="4.0"/>',
    '  <path d="M 70 80 C 80 78 88 82 90 90 C 84 96 74 94 70 90 Z" fill="#f4dec2" stroke="#3a332c" stroke-width="4.0"/>',
    '  ' + sparkle(28, 126, 4.2),
    '  ' + sparkle(178, 102, 4.0),
    '</g>'
  ].join('');

  /* =========================================================
     史 — 甲骨文「史」: 記録の棒（中）を手に持つ役人
     ========================================================= */
  var SHI3_SVG = [
    '<g stroke-linecap="round" stroke-linejoin="round">',
    '  <!-- 中: 記録の棒と札 -->',
    '  <path d="M 82 34 C 80 76 80 128 86 168 C 90 184 72 190 58 184 C 50 180 50 170 62 170 C 72 170 74 164 72 154" fill="none" stroke="#3a332c" stroke-width="14"/>',
    '  <path d="M 82 34 C 80 76 80 128 86 168 C 90 184 72 190 58 184 C 50 180 50 170 62 170 C 72 170 74 164 72 154" fill="none" stroke="#9e6d43" stroke-width="8"/>',
    '  <path d="M 82 34 C 74 24 64 18 54 16 M 82 34 C 90 22 100 18 110 18" fill="none" stroke="#3a332c" stroke-width="11"/>',
    '  <path d="M 82 34 C 74 24 64 18 54 16 M 82 34 C 90 22 100 18 110 18" fill="none" stroke="#c9915a" stroke-width="6"/>',
    '  <rect x="62" y="84" width="44" height="40" rx="8" fill="#fae39e" stroke="#3a332c" stroke-width="4.8"/>',
    '  <path d="M 72 86 L 72 122 M 84 84 L 84 124 M 96 86 L 96 122" fill="none" stroke="#b58524" stroke-width="3.2"/>',
    '  <path d="M 84 124 C 80 138 76 150 72 160 M 90 124 C 94 138 98 148 100 156" fill="none" stroke="#e36846" stroke-width="4.0"/>',
    '  <!-- 又: 上からにぎる手 -->',
    '  <path d="M 142 42 C 154 40 164 46 168 56 L 166 78 C 158 74 148 72 140 72 Z" fill="#4d7ea8" stroke="#3a332c" stroke-width="4.6"/>',
    '  <path d="M 140 54 C 120 54 104 62 96 72 C 90 82 94 94 106 96 C 120 96 136 84 148 74 Z" fill="#f4dec2" stroke="#3a332c" stroke-width="4.8"/>',
    '  <path d="M 94 76 C 102 74 110 78 112 86 M 98 88 C 106 86 114 90 116 96" fill="none" stroke="#3a332c" stroke-width="3.2"/>',
    '  <path d="M 130 76 C 122 82 112 86 102 86" fill="none" stroke="#3a332c" stroke-width="3.2"/>',
    '  <!-- 足もとの台 -->',
    '  <path d="M 40 182 C 54 174 78 174 92 182 C 78 190 54 190 40 182 Z" fill="#d4ab82" stroke="#3a332c" stroke-width="4.4"/>',
    '  ' + sparkle(36, 112, 4.2),
    '  ' + sparkle(172, 112, 4.0),
    '</g>'
  ].join('');

  /* =========================================================
     志 — 部品古文字「士＋心」: 上に士の柱と横木、下に心臓
     ========================================================= */
  var KOKOROZASHI_SVG = [
    '<g stroke-linecap="round" stroke-linejoin="round">',
    '  <!-- 士: 志す心の柱 -->',
    '  <path d="M 94 14 C 94 36 94 60 94 86 L 106 86 C 106 60 106 36 106 14 Z" fill="#9e6d43" stroke="#3a332c" stroke-width="4.8"/>',
    '  <rect x="88" y="8" width="24" height="12" rx="6" fill="#e8b84b" stroke="#3a332c" stroke-width="4.2"/>',
    '  <path d="M 20 56 C 46 50 154 50 180 56 C 184 60 184 66 178 68 C 152 72 48 72 22 68 C 16 66 16 60 20 56 Z" fill="#c9915a" stroke="#3a332c" stroke-width="4.8"/>',
    '  <path d="M 42 54 C 58 52 74 52 86 54 M 114 54 C 128 52 144 52 158 54" fill="none" stroke="#e7c98f" stroke-width="3.0"/>',
    '  <!-- 心: 大きなハート -->',
    '  <path d="M 100 118 C 88 88 52 82 34 104 C 14 128 34 164 100 190 C 166 164 186 128 166 104 C 148 82 112 88 100 118 Z" fill="#f8b195" stroke="#3a332c" stroke-width="4.8"/>',
    '  <path d="M 100 122 C 90 100 66 94 50 108 C 36 122 46 146 78 166 C 60 146 60 126 74 116 C 84 108 96 112 100 122 Z" fill="#fad0d0"/>',
    '  <path d="M 84 136 C 94 142 106 142 116 136 L 112 148 C 104 152 96 152 88 148 Z" fill="#e88c8c" stroke="#3a332c" stroke-width="3.6"/>',
    '  <path d="M 58 138 C 60 150 70 160 84 168 M 142 138 C 140 150 130 160 116 168" fill="none" stroke="#fdfaf3" stroke-width="3.4"/>',
    '  <path d="M 172 76 L 176 82 L 172 88 L 168 82 Z" fill="#e8b84b" stroke="#3a332c" stroke-width="2.6"/>',
    '  ' + sparkle(26, 34, 4.2),
    '  ' + sparkle(174, 30, 4.0),
    '</g>'
  ].join('');

  /* =========================================================
     枝 — 小篆「枝」: 左に木、右に手に持つ支（小枝）
     ========================================================= */
  var EDA_SVG = [
    '<g stroke-linecap="round" stroke-linejoin="round">',
    '  <!-- 木: えだを分ける木 -->',
    '  <path d="M 50 30 C 50 76 50 132 52 180 C 54 188 60 188 62 180 C 64 132 64 76 62 30 Z" fill="#9e6d43" stroke="#3a332c" stroke-width="4.6"/>',
    '  <path d="M 56 70 C 44 54 32 44 22 38 M 56 70 C 68 56 80 48 90 44" fill="none" stroke="#3a332c" stroke-width="11"/>',
    '  <path d="M 56 70 C 44 54 32 44 22 38 M 56 70 C 68 56 80 48 90 44" fill="none" stroke="#9e6d43" stroke-width="6"/>',
    '  <path d="M 56 164 C 44 172 34 178 26 182 M 56 164 C 68 172 76 178 84 182" fill="none" stroke="#3a332c" stroke-width="11"/>',
    '  <path d="M 56 164 C 44 172 34 178 26 182 M 56 164 C 68 172 76 178 84 182" fill="none" stroke="#9e6d43" stroke-width="6"/>',
    '  <path d="M 24 34 C 12 22 20 8 34 10 C 42 22 36 36 24 34 Z" fill="#8fbf6a" stroke="#3a332c" stroke-width="4.2"/>',
    '  <path d="M 88 44 C 86 30 98 22 110 26 C 114 38 106 48 88 44 Z" fill="#68a365" stroke="#3a332c" stroke-width="4.2"/>',
    '  <path d="M 56 26 C 46 16 54 6 66 10 C 70 18 66 26 56 26 Z" fill="#8fbf6a" stroke="#3a332c" stroke-width="3.8"/>',
    '  <path d="M 44 92 C 52 110 52 136 48 156" fill="none" stroke="#d4ab82" stroke-width="3.2"/>',
    '  <!-- 支: 小枝をにぎる手 -->',
    '  <path d="M 140 16 C 142 34 144 50 144 66" fill="none" stroke="#3a332c" stroke-width="11"/>',
    '  <path d="M 140 16 C 142 34 144 50 144 66" fill="none" stroke="#9e6d43" stroke-width="6"/>',
    '  <path d="M 142 58 C 128 54 116 56 106 64 M 142 58 C 156 52 170 48 180 48" fill="none" stroke="#3a332c" stroke-width="10"/>',
    '  <path d="M 142 58 C 128 54 116 56 106 64 M 142 58 C 156 52 170 48 180 48" fill="none" stroke="#c9915a" stroke-width="5.4"/>',
    '  <path d="M 108 60 C 100 50 106 38 118 40 C 124 48 120 58 108 60 Z" fill="#8fbf6a" stroke="#3a332c" stroke-width="3.8"/>',
    '  <path d="M 170 44 C 168 34 176 26 184 30 C 186 38 180 46 170 44 Z" fill="#68a365" stroke="#3a332c" stroke-width="3.8"/>',
    '  <path d="M 108 92 C 122 84 138 86 146 98 L 144 124 C 132 130 116 130 106 124 Z" fill="#8fbf6a" stroke="#3a332c" stroke-width="4.6"/>',
    '  <path d="M 142 92 C 156 88 170 94 176 106 C 182 126 184 150 180 170 C 178 182 168 186 160 180 C 156 162 156 142 150 126 C 146 112 142 102 142 92 Z" fill="#f4dec2" stroke="#3a332c" stroke-width="4.8"/>',
    '  <path d="M 154 108 C 162 122 168 142 170 160 M 164 104 C 170 120 174 138 176 154" fill="none" stroke="#3a332c" stroke-width="3.2"/>',
    '  <path d="M 142 88 C 146 78 158 76 166 84 C 164 92 154 96 142 88 Z" fill="#f4dec2" stroke="#3a332c" stroke-width="4.0"/>',
    '  ' + sparkle(30, 104, 4.0),
    '  ' + sparkle(176, 112, 4.0),
    '</g>'
  ].join('');

  /* =========================================================
     師 — 金文「師」: 左に積み重なる人々（𠂤）、右に旗印（帀）
     ========================================================= */
  var SHI4_SVG = [
    '<g stroke-linecap="round" stroke-linejoin="round">',
    '  <!-- 𠂤: 多くの人のまとまり -->',
    '  <ellipse cx="62" cy="28" rx="24" ry="17" fill="#9fc3e0" stroke="#3a332c" stroke-width="4.8"/>',
    '  <path d="M 50 26 C 54 22 58 22 62 26 M 62 26 C 66 22 70 22 74 26" fill="none" stroke="#3a332c" stroke-width="3.0"/>',
    '  <path d="M 54 34 C 58 38 66 38 70 34" fill="none" stroke="#3a332c" stroke-width="3.0"/>',
    '  <rect x="34" y="48" width="58" height="40" rx="18" fill="#8fbf6a" stroke="#3a332c" stroke-width="4.8"/>',
    '  <path d="M 44 62 C 48 58 52 58 56 62 M 64 62 C 68 58 72 58 76 62" fill="none" stroke="#3a332c" stroke-width="3.0"/>',
    '  <rect x="30" y="92" width="66" height="44" rx="20" fill="#f8b195" stroke="#3a332c" stroke-width="4.8"/>',
    '  <path d="M 44 108 C 48 104 52 104 56 108 M 70 108 C 74 104 78 104 82 108 M 52 120 C 58 125 68 125 74 120" fill="none" stroke="#3a332c" stroke-width="3.0"/>',
    '  <path d="M 26 160 C 30 144 92 144 98 160 L 98 178 C 92 188 34 188 26 178 Z" fill="#cbd4db" stroke="#3a332c" stroke-width="4.8"/>',
    '  <path d="M 36 164 C 50 158 74 158 88 164" fill="none" stroke="#fdfaf3" stroke-width="3.4"/>',
    '  <!-- 帀: 軍勢をまとめる旗印 -->',
    '  <rect x="104" y="34" width="74" height="14" rx="7" fill="#c9915a" stroke="#3a332c" stroke-width="4.6"/>',
    '  <rect x="136" y="34" width="14" height="150" rx="7" fill="#9e6d43" stroke="#3a332c" stroke-width="4.6"/>',
    '  <rect x="136" y="34" width="14" height="150" rx="7" fill="none" stroke="#3a332c" stroke-width="4.6"/>',
    '  <path d="M 112 56 C 130 50 160 50 176 56 C 172 84 170 112 174 138 C 178 158 176 174 164 182 C 150 174 132 174 118 182 C 108 170 108 148 114 130 C 118 108 116 82 112 56 Z" fill="#4d7ea8" stroke="#3a332c" stroke-width="4.8"/>',
    '  <circle cx="144" cy="112" r="14" fill="#e8b84b" stroke="#3a332c" stroke-width="3.8"/>',
    '  <path d="M 144 102 L 148 110 L 156 112 L 148 116 L 144 124 L 140 116 L 132 112 L 140 110 Z" fill="#fdfaf3" stroke="#3a332c" stroke-width="2.6"/>',
    '  <path d="M 124 140 C 134 150 154 150 164 140 M 126 164 C 138 172 152 172 162 164" fill="none" stroke="#9fc3e0" stroke-width="3.4"/>',
    '  ' + sparkle(170, 74, 4.0),
    '  ' + sparkle(44, 140, 4.0),
    '</g>'
  ].join('');

  /* =========================================================
     資 — 小篆「資」: 上に次（息を吹く人）、下に貝（たから）
     ========================================================= */
  var SHI5_SVG = [
    '<g stroke-linecap="round" stroke-linejoin="round">',
    '  <!-- 次: 二つの息と、口を開く人 -->',
    '  <path d="M 36 20 C 52 34 54 52 44 66 C 32 54 28 36 36 20 Z" fill="#9fc3e0" stroke="#3a332c" stroke-width="4.0"/>',
    '  <path d="M 28 70 C 44 78 54 92 52 108 C 38 100 28 86 28 70 Z" fill="#9fc3e0" stroke="#3a332c" stroke-width="4.0"/>',
    '  <circle cx="122" cy="34" r="16" fill="#f4dec2" stroke="#3a332c" stroke-width="4.6"/>',
    '  <path d="M 110 24 C 116 12 132 12 138 24 C 130 20 118 20 110 24 Z" fill="#5a4636" stroke="#3a332c" stroke-width="3.8"/>',
    '  <path d="M 116 38 C 118 46 126 48 130 44 C 130 38 126 34 120 34 Z" fill="#e88c8c" stroke="#3a332c" stroke-width="3.4"/>',
    '  <path d="M 104 50 C 118 44 136 48 146 60 C 154 72 164 86 174 92 C 168 100 154 96 142 86 C 134 80 126 80 118 84 C 108 74 102 62 104 50 Z" fill="#4d7ea8" stroke="#3a332c" stroke-width="4.8"/>',
    '  <path d="M 150 82 C 160 88 168 96 174 104 C 166 110 154 104 146 96 Z" fill="#f4dec2" stroke="#3a332c" stroke-width="4.0"/>',
    '  <path d="M 116 82 C 110 92 108 102 112 110 C 122 105 126 94 124 84" fill="#f4dec2" stroke="#3a332c" stroke-width="4.0"/>',
    '  <!-- 貝: たから貝 -->',
    '  <path d="M 100 102 C 128 102 150 114 148 136 C 146 156 126 168 100 168 C 74 168 54 156 52 136 C 50 114 72 102 100 102 Z" fill="#fae39e" stroke="#3a332c" stroke-width="4.8"/>',
    '  <path d="M 100 102 L 100 168 M 62 122 C 82 128 118 128 138 122 M 58 140 C 80 146 120 146 142 140" fill="none" stroke="#b58524" stroke-width="3.4"/>',
    '  <path d="M 70 114 C 80 108 92 106 100 106" fill="none" stroke="#fdfaf3" stroke-width="3.4"/>',
    '  <path d="M 84 164 C 82 176 84 186 92 188 C 100 184 100 172 96 164 Z" fill="#e8b84b" stroke="#3a332c" stroke-width="4.4"/>',
    '  <path d="M 116 164 C 114 172 114 184 122 188 C 130 186 132 176 130 164 Z" fill="#e8b84b" stroke="#3a332c" stroke-width="4.4"/>',
    '  ' + sparkle(30, 130, 4.0),
    '  ' + sparkle(176, 130, 4.0),
    '</g>'
  ].join('');

  /* =========================================================
     飼 — 部品古文字「飠＋司」: 左に食器、右に口と手（食べさせる人）
     ========================================================= */
  var KAU_SVG = [
    '<g stroke-linecap="round" stroke-linejoin="round">',
    '  <!-- 飠: 食べ物の器 -->',
    '  <path d="M 18 44 C 24 24 68 24 74 44 Z" fill="#e8b84b" stroke="#3a332c" stroke-width="4.8"/>',
    '  <circle cx="46" cy="23" r="7" fill="#fae39e" stroke="#3a332c" stroke-width="3.6"/>',
    '  <path d="M 20 44 C 12 72 14 104 24 126 C 38 134 56 134 70 126 C 80 104 82 72 74 44 Z" fill="#c9915a" stroke="#3a332c" stroke-width="4.8"/>',
    '  <path d="M 30 52 C 26 76 28 100 34 118" fill="none" stroke="#e7c98f" stroke-width="3.4"/>',
    '  <circle cx="18" cy="80" r="6.5" fill="none" stroke="#3a332c" stroke-width="4.2"/>',
    '  <circle cx="80" cy="80" r="6.5" fill="none" stroke="#3a332c" stroke-width="4.2"/>',
    '  <path d="M 28 126 L 28 180 C 34 186 42 186 46 180 L 46 130 M 56 130 L 56 180 C 60 186 68 186 72 180 L 72 126" fill="#9e6d43" stroke="#3a332c" stroke-width="4.4"/>',
    '  <path d="M 30 28 C 22 22 34 18 28 10 M 54 28 C 46 22 58 18 52 10" fill="none" stroke="#8e9aa3" stroke-width="3.2"/>',
    '  <!-- 司: 大きな口と、差し出す手 -->',
    '  <circle cx="146" cy="32" r="15" fill="#f4dec2" stroke="#3a332c" stroke-width="4.6"/>',
    '  <path d="M 134 22 C 138 10 156 10 160 22 C 152 18 142 18 134 22 Z" fill="#5a4636" stroke="#3a332c" stroke-width="3.8"/>',
    '  <circle cx="140" cy="34" r="2.4" fill="#3a332c"/>',
    '  <path d="M 138 42 C 142 46 148 46 152 42" fill="none" stroke="#3a332c" stroke-width="3.0"/>',
    '  <rect x="112" y="62" width="60" height="42" rx="12" fill="#fff6e8" stroke="#3a332c" stroke-width="4.8"/>',
    '  <path d="M 112 78 C 126 72 158 72 172 78 L 172 70 C 158 64 126 64 112 70 Z" fill="#fdfaf3" stroke="#3a332c" stroke-width="3.2"/>',
    '  <path d="M 126 86 C 136 96 148 96 158 86 C 150 82 134 82 126 86 Z" fill="#e88c8c" stroke="#3a332c" stroke-width="3.2"/>',
    '  <path d="M 164 52 C 180 68 182 104 170 130 C 162 148 154 158 140 162" fill="none" stroke="#3a332c" stroke-width="14"/>',
    '  <path d="M 164 52 C 180 68 182 104 170 130 C 162 148 154 158 140 162" fill="none" stroke="#f4dec2" stroke-width="8"/>',
    '  <path d="M 132 158 C 122 152 112 140 116 126 C 122 116 134 122 136 132 L 156 150 Z" fill="#f4dec2" stroke="#3a332c" stroke-width="4.4"/>',
    '  <path d="M 140 112 L 116 98" fill="none" stroke="#3a332c" stroke-width="8"/>',
    '  <path d="M 140 112 L 116 98" fill="none" stroke="#e8b84b" stroke-width="4.4"/>',
    '  <ellipse cx="114" cy="96" rx="9" ry="7" fill="#fae39e" stroke="#3a332c" stroke-width="3.6"/>',
    '  <path d="M 140 148 C 154 144 170 150 176 162 C 180 172 176 182 166 184 L 142 184 Z" fill="#4d7ea8" stroke="#3a332c" stroke-width="4.6"/>',
    '  ' + sparkle(178, 38, 4.0),
    '  ' + sparkle(62, 58, 4.0),
    '</g>'
  ].join('');

  /* =========================================================
     示 — 甲骨文「示」: 神をまつる祭壇（T字の石壇と供え物）
     ========================================================= */
  var SHIMESU_SVG = [
    '<g stroke-linecap="round" stroke-linejoin="round">',
    '  <!-- 祭壇の柱 -->',
    '  <path d="M 93 32 C 93 80 93 136 95 182 C 98 188 106 188 108 182 C 110 136 110 80 107 32 Z" fill="#9e6d43" stroke="#3a332c" stroke-width="4.8"/>',
    '  <path d="M 102 170 C 102 126 102 78 102 44" fill="none" stroke="#d4ab82" stroke-width="3.4"/>',
    '  <!-- 横に長い石の台 -->',
    '  <rect x="28" y="18" width="144" height="16" rx="8" fill="#d4ab82" stroke="#3a332c" stroke-width="5"/>',
    '  <path d="M 40 22 C 70 18 130 18 160 22" fill="none" stroke="#fdfaf3" stroke-width="3.2"/>',
    '  <!-- 供え物: ごはんと若葉 -->',
    '  <path d="M 64 18 C 64 8 88 8 88 18 Z" fill="#fdfaf3" stroke="#3a332c" stroke-width="3.8"/>',
    '  <path d="M 122 18 C 120 8 132 4 142 8 C 142 14 134 18 122 18 Z" fill="#8fbf6a" stroke="#3a332c" stroke-width="3.6"/>',
    '  <!-- 柱の飾り結び -->',
    '  <rect x="84" y="86" width="32" height="10" rx="5" fill="#e8b84b" stroke="#3a332c" stroke-width="3.8"/>',
    '  <path d="M 90 96 L 90 122 L 96 116 L 102 124 L 108 96 Z" fill="#fdfaf3" stroke="#3a332c" stroke-width="3.6"/>',
    '  <!-- 祠の台 -->',
    '  <path d="M 70 186 C 84 178 116 178 130 186 C 116 192 84 192 70 186 Z" fill="#d4ab82" stroke="#3a332c" stroke-width="4.4"/>',
    '  ' + sparkle(30, 58, 4.2),
    '  ' + sparkle(172, 52, 4.0),
    '</g>'
  ].join('');

  /* =========================================================
     似 — 部品古文字「亻＋以」: 左に人、右に道具を使う人
     ========================================================= */
  var NITE_SVG = [
    '<g stroke-linecap="round" stroke-linejoin="round">',
    '  <!-- 亻: 立つ人 -->',
    '  <circle cx="32" cy="32" r="14" fill="#f4dec2" stroke="#3a332c" stroke-width="4.6"/>',
    '  <path d="M 20 26 C 24 14 42 14 46 26 C 38 22 28 22 20 26 Z" fill="#5a4636" stroke="#3a332c" stroke-width="3.8"/>',
    '  <path d="M 20 48 C 28 42 40 42 46 50 C 48 72 46 94 42 112 L 24 112 C 20 94 18 70 20 48 Z" fill="#4d7ea8" stroke="#3a332c" stroke-width="4.8"/>',
    '  <path d="M 42 58 C 54 64 58 78 56 92" fill="none" stroke="#3a332c" stroke-width="11"/>',
    '  <path d="M 42 58 C 54 64 58 78 56 92" fill="none" stroke="#f4dec2" stroke-width="6"/>',
    '  <path d="M 26 112 L 26 182 L 38 182 L 38 112 Z" fill="#5a4636" stroke="#3a332c" stroke-width="4.4"/>',
    '  <path d="M 34 112 L 34 182 L 46 182 L 46 112 Z" fill="#6b4527" stroke="#3a332c" stroke-width="4.4"/>',
    '  <path d="M 22 184 C 28 180 40 180 46 184 L 46 188 L 22 188 Z" fill="#9e6d43" stroke="#3a332c" stroke-width="3.6"/>',
    '  <!-- 以: 道具を使う人 -->',
    '  <circle cx="108" cy="34" r="16" fill="#f4dec2" stroke="#3a332c" stroke-width="4.6"/>',
    '  <path d="M 94 26 C 100 12 118 12 124 26 C 114 22 102 22 94 26 Z" fill="#5a4636" stroke="#3a332c" stroke-width="3.8"/>',
    '  <circle cx="114" cy="36" r="2.4" fill="#3a332c"/>',
    '  <path d="M 88 52 C 102 44 122 48 134 60 C 140 82 138 104 130 120 C 116 122 100 116 92 104 C 92 84 88 66 88 52 Z" fill="#8fbf6a" stroke="#3a332c" stroke-width="4.8"/>',
    '  <path d="M 124 62 C 138 66 150 64 160 58" fill="none" stroke="#3a332c" stroke-width="12"/>',
    '  <path d="M 124 62 C 138 66 150 64 160 58" fill="none" stroke="#f4dec2" stroke-width="7"/>',
    '  <path d="M 104 114 C 104 140 100 164 94 182" fill="none" stroke="#3a332c" stroke-width="14"/>',
    '  <path d="M 104 114 C 104 140 100 164 94 182" fill="none" stroke="#5a4636" stroke-width="8"/>',
    '  <path d="M 128 114 C 140 138 154 160 168 180" fill="none" stroke="#3a332c" stroke-width="14"/>',
    '  <path d="M 128 114 C 140 138 154 160 168 180" fill="none" stroke="#5a4636" stroke-width="8"/>',
    '  <path d="M 148 50 C 164 48 178 58 182 74 C 184 88 178 100 166 104 C 164 92 162 80 152 68 Z" fill="#cbd4db" stroke="#3a332c" stroke-width="4.4"/>',
    '  <path d="M 144 58 L 176 78" fill="none" stroke="#3a332c" stroke-width="10"/>',
    '  <path d="M 144 58 L 176 78" fill="none" stroke="#9e6d43" stroke-width="5.4"/>',
    '  <path d="M 88 184 C 94 178 106 178 114 184 Z" fill="#9e6d43" stroke="#3a332c" stroke-width="3.6"/>',
    '  <path d="M 160 184 C 168 176 178 178 184 184 Z" fill="#9e6d43" stroke="#3a332c" stroke-width="3.6"/>',
    '  ' + sparkle(70, 146, 4.0),
    '  ' + sparkle(180, 46, 4.0),
    '</g>'
  ].join('');

  /* =========================================================
     識 — 金文「識」: 左に言（ことばの札）、右に戠（音と戈）
     ========================================================= */
  /* =========================================================
     識 — 金文「識」: 左に音（二つの鐘）、右に長い戈（ほこ）。言はまだ無い
     ========================================================= */
  var SHIKI_SVG = [
    '<g stroke-linecap="round" stroke-linejoin="round">',
    '  <!-- 音のひびき -->',
    '  <ellipse cx="39" cy="126" rx="7" ry="20" fill="#e8b84b" stroke="#3a332c" stroke-width="4.2" transform="rotate(-8 39 126)"/>',
    '  <!-- 音: 上の鐘 -->',
    '  <rect x="58" y="54" width="40" height="10" rx="5" fill="#c9915a" stroke="#3a332c" stroke-width="4.2"/>',
    '  <path d="M 60 72 C 60 66 88 66 88 72 L 90 90 C 90 100 82 105 74 105 C 66 105 58 100 58 90 Z" fill="#e8b84b" stroke="#3a332c" stroke-width="4.6"/>',
    '  <path d="M 66 76 L 66 90 C 66 94 70 96 74 96 C 78 96 82 94 82 90 L 82 76" fill="none" stroke="#b58524" stroke-width="3.4"/>',
    '  <circle cx="74" cy="112" r="5" fill="#f0c766" stroke="#3a332c" stroke-width="3.6"/>',
    '  <path d="M 74 118 L 74 138" fill="none" stroke="#3a332c" stroke-width="8"/>',
    '  <path d="M 74 118 L 74 138" fill="none" stroke="#c9915a" stroke-width="3.6"/>',
    '  <!-- 音: 下の鐘 -->',
    '  <path d="M 60 146 C 60 140 88 140 88 146 L 90 164 C 90 172 82 178 74 178 C 66 178 58 172 58 164 Z" fill="#e8b84b" stroke="#3a332c" stroke-width="4.6"/>',
    '  <path d="M 66 150 L 66 164 C 66 168 70 170 74 170 C 78 170 82 168 82 164 L 82 150" fill="none" stroke="#b58524" stroke-width="3.4"/>',
    '  <!-- 戈: 長いほこ -->',
    '  <rect x="124" y="21" width="10" height="130" rx="5" fill="#c9915a" stroke="#3a332c" stroke-width="4.4"/>',
    '  <path d="M 132 30 C 142 25 152 24 160 27 C 156 38 147 44 134 45 Z" fill="#cbd4db" stroke="#3a332c" stroke-width="4.2"/>',
    '  <path d="M 60 62 C 94 58 130 56 160 57 C 152 69 138 73 126 73 L 62 70 C 57 67 57 64 60 62 Z" fill="#cbd4db" stroke="#3a332c" stroke-width="4.4"/>',
    '  <path d="M 136 78 C 150 84 161 98 165 114 C 158 122 146 120 138 112 C 130 104 130 88 136 78 Z" fill="#cbd4db" stroke="#3a332c" stroke-width="4.4"/>',
    '  <path d="M 104 118 C 112 128 122 136 132 140 L 130 151 C 116 147 106 134 100 125 Z" fill="#c9915a" stroke="#3a332c" stroke-width="4.2"/>',
    '  ' + sparkle(48, 160, 4),
    '</g>'
  ].join('');

  /* =========================================================
     質 — 小篆「質」: 上に二つの斤（はかりのおもり）、下に貝
     ========================================================= */
  var SHITSU_SVG = [
    '<g stroke-linecap="round" stroke-linejoin="round">',
    '  <!-- 斦: 二つの斤 -->',
    '  <path d="M 30 22 C 50 14 76 16 92 28 C 80 40 58 44 38 38 Z" fill="#cbd4db" stroke="#3a332c" stroke-width="4.8"/>',
    '  <path d="M 40 26 C 54 22 70 24 82 30" fill="none" stroke="#fdfaf3" stroke-width="3.2"/>',
    '  <rect x="54" y="38" width="16" height="56" rx="8" fill="#9e6d43" stroke="#3a332c" stroke-width="4.4"/>',
    '  <path d="M 110 22 C 130 14 156 16 172 28 C 160 40 138 44 118 38 Z" fill="#cbd4db" stroke="#3a332c" stroke-width="4.8"/>',
    '  <path d="M 120 26 C 134 22 150 24 162 30" fill="none" stroke="#fdfaf3" stroke-width="3.2"/>',
    '  <rect x="132" y="38" width="16" height="56" rx="8" fill="#9e6d43" stroke="#3a332c" stroke-width="4.4"/>',
    '  <!-- 貝: たから貝 -->',
    '  <path d="M 100 100 C 128 100 150 112 148 134 C 146 154 126 166 100 166 C 74 166 54 154 52 134 C 50 112 72 100 100 100 Z" fill="#fae39e" stroke="#3a332c" stroke-width="4.8"/>',
    '  <path d="M 100 100 L 100 166 M 62 120 C 82 126 118 126 138 120 M 58 138 C 80 144 120 144 142 138" fill="none" stroke="#b58524" stroke-width="3.4"/>',
    '  <path d="M 70 112 C 80 106 92 104 100 104" fill="none" stroke="#fdfaf3" stroke-width="3.4"/>',
    '  <path d="M 84 162 C 82 174 84 186 92 188 C 100 184 100 170 96 162 Z" fill="#e8b84b" stroke="#3a332c" stroke-width="4.4"/>',
    '  <path d="M 116 162 C 114 170 114 184 122 188 C 130 186 132 174 130 162 Z" fill="#e8b84b" stroke="#3a332c" stroke-width="4.4"/>',
    '  ' + sparkle(28, 104, 4.0),
    '  ' + sparkle(172, 104, 4.0),
    '</g>'
  ].join('');

  /* =========================================================
     舎 — 金文「舎」: 大きな屋根と、下の口（井戸・入口）
     ========================================================= */
  var SHA_SVG = [
    '<g stroke-linecap="round" stroke-linejoin="round">',
    '  <!-- 屋根（余） -->',
    '  <path d="M 100 16 C 110 32 146 54 184 78 C 186 84 182 90 174 88 C 144 74 118 62 100 54 C 82 62 56 74 26 88 C 18 90 14 84 16 78 C 54 54 90 32 100 16 Z" fill="#c9915a" stroke="#3a332c" stroke-width="4.8"/>',
    '  <path d="M 100 26 C 96 38 76 54 50 68 C 72 60 90 52 100 46 C 110 52 128 60 150 68 C 124 54 104 38 100 26 Z" fill="#e7c98f"/>',
    '  <path d="M 68 62 L 58 76 M 100 46 L 100 64 M 132 62 L 142 76" fill="none" stroke="#9e6d43" stroke-width="3.2"/>',
    '  <path d="M 70 86 C 86 80 114 80 130 86 L 130 98 C 114 94 86 94 70 98 Z" fill="#9e6d43" stroke="#3a332c" stroke-width="4.4"/>',
    '  <!-- 柱 -->',
    '  <rect x="92" y="88" width="16" height="100" rx="8" fill="#9e6d43" stroke="#3a332c" stroke-width="4.6"/>',
    '  <path d="M 100 96 L 100 176" fill="none" stroke="#d4ab82" stroke-width="3.2"/>',
    '  <!-- 口: 井戸の入口 -->',
    '  <path d="M 56 122 C 56 114 144 114 144 122 L 144 172 C 144 186 56 186 56 172 Z" fill="#d4ab82" stroke="#3a332c" stroke-width="4.8"/>',
    '  <rect x="72" y="132" width="56" height="38" rx="10" fill="#5a4636" stroke="#3a332c" stroke-width="4.2"/>',
    '  <path d="M 80 140 C 90 136 110 136 120 140" fill="none" stroke="#e7c98f" stroke-width="3.2"/>',
    '  <path d="M 48 182 C 68 190 132 190 152 182 C 132 194 68 194 48 182 Z" fill="#cbd4db" stroke="#3a332c" stroke-width="4.4"/>',
    '  ' + sparkle(30, 110, 4.0),
    '  ' + sparkle(172, 106, 4.0),
    '</g>'
  ].join('');

  /* =========================================================
     謝 — 部品古文字「言＋射」: 左に言の札、右に弓と矢と手
     ========================================================= */
  var SHA2_SVG = [
    '<g stroke-linecap="round" stroke-linejoin="round">',
    '  <!-- 言: あやまることばの札 -->',
    '  <path d="M 46 24 L 46 38" fill="none" stroke="#3a332c" stroke-width="9"/>',
    '  <path d="M 46 24 L 46 38" fill="none" stroke="#e8b84b" stroke-width="5"/>',
    '  <circle cx="36" cy="30" r="3.8" fill="#e8b84b" stroke="#3a332c" stroke-width="2.6"/>',
    '  <circle cx="56" cy="30" r="3.8" fill="#e8b84b" stroke="#3a332c" stroke-width="2.6"/>',
    '  <rect x="22" y="38" width="48" height="11" rx="5.5" fill="#c9915a" stroke="#3a332c" stroke-width="4.0"/>',
    '  <rect x="26" y="56" width="40" height="9" rx="4.5" fill="#fdfaf3" stroke="#3a332c" stroke-width="3.6"/>',
    '  <rect x="26" y="72" width="40" height="9" rx="4.5" fill="#fdfaf3" stroke="#3a332c" stroke-width="3.6"/>',
    '  <rect x="26" y="88" width="40" height="9" rx="4.5" fill="#fdfaf3" stroke="#3a332c" stroke-width="3.6"/>',
    '  <rect x="24" y="108" width="44" height="40" rx="10" fill="#fff6e8" stroke="#3a332c" stroke-width="4.6"/>',
    '  <path d="M 34 120 C 42 114 50 114 58 120 C 52 124 40 124 34 120 Z" fill="#e88c8c" stroke="#3a332c" stroke-width="3.0"/>',
    '  <rect x="40" y="148" width="12" height="38" rx="6" fill="#9e6d43" stroke="#3a332c" stroke-width="4.2"/>',
    '  <!-- 射: 弓と矢と手 -->',
    '  <path d="M 108 26 C 88 60 88 138 110 176" fill="none" stroke="#3a332c" stroke-width="14"/>',
    '  <path d="M 108 26 C 88 60 88 138 110 176" fill="none" stroke="#9e6d43" stroke-width="8"/>',
    '  <path d="M 106 30 L 112 172" fill="none" stroke="#8e9aa3" stroke-width="3.4"/>',
    '  <path d="M 122 96 L 176 68" fill="none" stroke="#3a332c" stroke-width="10"/>',
    '  <path d="M 122 96 L 176 68" fill="none" stroke="#c9915a" stroke-width="5.4"/>',
    '  <path d="M 170 58 L 186 64 L 174 76 Z" fill="#e8b84b" stroke="#3a332c" stroke-width="3.8"/>',
    '  <path d="M 118 96 C 110 88 110 78 118 72 M 122 102 C 114 94 114 84 122 78" fill="none" stroke="#e36846" stroke-width="3.8"/>',
    '  <path d="M 140 74 C 148 66 162 68 166 78 C 166 88 156 94 146 92 C 138 88 134 80 140 74 Z" fill="#f4dec2" stroke="#3a332c" stroke-width="4.4"/>',
    '  <path d="M 146 78 C 150 74 156 74 160 78" fill="none" stroke="#3a332c" stroke-width="3.0"/>',
    '  <path d="M 100 126 C 108 118 122 120 126 130 C 126 140 116 146 106 144 Z" fill="#f4dec2" stroke="#3a332c" stroke-width="4.4"/>',
    '  <path d="M 118 136 C 140 140 160 152 174 170 L 178 184 L 148 184 C 142 166 130 154 114 148 Z" fill="#4d7ea8" stroke="#3a332c" stroke-width="4.8"/>',
    '  <path d="M 142 162 C 152 166 162 172 170 180" fill="none" stroke="#bce2f2" stroke-width="3.4"/>',
    '  ' + sparkle(24, 132, 4.0),
    '  ' + sparkle(174, 32, 4.0),
    '</g>'
  ].join('');

  /* =========================================================
     修 — 小篆「修」: 左に攸（人・水・手）、右に彡（三本の毛の飾り）
     ========================================================= */
  var SHUU_SVG = [
    '<g stroke-linecap="round" stroke-linejoin="round">',
    '  <!-- 攸: 人と水と手 -->',
    '  <circle cx="42" cy="32" r="14" fill="#f4dec2" stroke="#3a332c" stroke-width="4.6"/>',
    '  <path d="M 30 26 C 34 14 52 14 56 26 C 48 22 38 22 30 26 Z" fill="#5a4636" stroke="#3a332c" stroke-width="3.8"/>',
    '  <path d="M 28 46 C 38 40 52 42 58 50 C 60 76 58 104 54 130 L 32 130 C 28 104 24 74 28 46 Z" fill="#4d7ea8" stroke="#3a332c" stroke-width="4.8"/>',
    '  <path d="M 58 58 C 68 64 72 78 70 92" fill="none" stroke="#3a332c" stroke-width="11"/>',
    '  <path d="M 58 58 C 68 64 72 78 70 92" fill="none" stroke="#f4dec2" stroke-width="6"/>',
    '  <path d="M 34 130 L 32 184 L 44 184 L 46 130 Z" fill="#5a4636" stroke="#3a332c" stroke-width="4.4"/>',
    '  <path d="M 44 130 L 46 184 L 58 184 L 56 130 Z" fill="#6b4527" stroke="#3a332c" stroke-width="4.4"/>',
    '  <!-- 水: 流れ落ちる水 -->',
    '  <path d="M 78 22 C 68 42 84 58 74 78 C 66 94 84 110 76 128" fill="none" stroke="#3a332c" stroke-width="11"/>',
    '  <path d="M 78 22 C 68 42 84 58 74 78 C 66 94 84 110 76 128" fill="none" stroke="#5fa8cc" stroke-width="6"/>',
    '  <path d="M 90 44 C 86 52 86 60 90 66 M 88 90 C 84 98 84 104 88 110" fill="none" stroke="#9fc3e0" stroke-width="3.8"/>',
    '  <!-- 攵: 手を加える -->',
    '  <path d="M 74 138 C 84 132 98 136 102 148 C 100 158 88 162 78 156 Z" fill="#f4dec2" stroke="#3a332c" stroke-width="4.4"/>',
    '  <path d="M 94 140 C 104 148 108 162 106 176" fill="none" stroke="#3a332c" stroke-width="10"/>',
    '  <path d="M 94 140 C 104 148 108 162 106 176" fill="none" stroke="#8fbf6a" stroke-width="5.4"/>',
    '  <!-- 彡: 三本の毛の飾り -->',
    '  <path d="M 116 26 C 136 34 156 48 172 64 C 158 66 136 54 118 40 Z" fill="#6b4527" stroke="#3a332c" stroke-width="4.6"/>',
    '  <path d="M 108 76 C 130 84 154 100 178 118 C 162 120 136 106 112 92 Z" fill="#6b4527" stroke="#3a332c" stroke-width="4.6"/>',
    '  <path d="M 106 126 C 128 136 154 156 180 176 C 162 180 136 162 108 144 Z" fill="#6b4527" stroke="#3a332c" stroke-width="4.6"/>',
    '  <path d="M 130 40 C 142 46 152 54 160 62 M 122 88 C 136 94 150 104 164 114 M 120 138 C 134 146 150 158 164 170" fill="none" stroke="#c9915a" stroke-width="3.0"/>',
    '  ' + sparkle(28, 112, 4.0),
    '  ' + sparkle(178, 54, 4.0),
    '</g>'
  ].join('');

  /* =========================================================
     述 — 金文「述」: 左に辶（歩み・道）、右に朮（穀物の穂）
     ========================================================= */
  /* =========================================================
     述 — 金文「述」: 左に斜めに連なる足あとの道、右に流れる穀物の穂（朮）
     ========================================================= */
  var JUTSU_SVG = [
    '<g stroke-linecap="round" stroke-linejoin="round">',
    '  <!-- 足あとの道: 左上から下へ流れる小道 -->',
    '  <path d="M 52 28 C 62 36 64 46 56 56 C 45 65 41 76 49 85 C 58 95 57 106 48 114 C 45 121 48 126 55 131" fill="none" stroke="#3a332c" stroke-width="13"/>',
    '  <path d="M 52 28 C 62 36 64 46 56 56 C 45 65 41 76 49 85 C 58 95 57 106 48 114 C 45 121 48 126 55 131" fill="none" stroke="#e7c98f" stroke-width="6.6"/>',
    '  <path d="M 54 44 L 59 50 M 46 76 L 52 80 M 51 108 L 56 112" fill="none" stroke="#9e6d43" stroke-width="3.6"/>',
    '  <!-- 朮: 垂れる穀物の穂 -->',
    '  <ellipse cx="98" cy="36" rx="8.4" ry="12" fill="#f0c766" stroke="#3a332c" stroke-width="4.2" transform="rotate(18 98 36)"/>',
    '  <ellipse cx="88" cy="50" rx="7" ry="10" fill="#e8b84b" stroke="#3a332c" stroke-width="4" transform="rotate(-24 88 50)"/>',
    '  <ellipse cx="105" cy="54" rx="7" ry="10" fill="#e8b84b" stroke="#3a332c" stroke-width="4" transform="rotate(34 105 54)"/>',
    '  <path d="M 98 62 C 102 82 100 106 96 128" fill="none" stroke="#3a332c" stroke-width="11"/>',
    '  <path d="M 98 62 C 102 82 100 106 96 128" fill="none" stroke="#68a365" stroke-width="5.6"/>',
    '  <!-- 大きく流れる葉 -->',
    '  <path d="M 94 66 C 116 74 140 94 154 116 C 158 124 155 132 146 134 C 124 128 102 104 92 78 Z" fill="#8fbf6a" stroke="#3a332c" stroke-width="4.4"/>',
    '  <path d="M 98 76 C 114 88 132 104 146 124" fill="none" stroke="#4f8a52" stroke-width="3.4"/>',
    '  <path d="M 140 66 C 147 74 153 86 157 100 C 151 103 144 98 141 90 C 138 82 138 74 140 66 Z" fill="#68a365" stroke="#3a332c" stroke-width="4.2"/>',
    '  <!-- 根もと: 下に流れる土のうね -->',
    '  <path d="M 96 128 C 104 124 114 128 116 138 C 112 146 102 148 96 142 Z" fill="#d4ab82" stroke="#3a332c" stroke-width="4.2"/>',
    '  <path d="M 82 157 C 96 148 116 150 132 158 C 144 164 152 169 156 173 C 140 177 112 177 94 169 C 86 165 80 161 82 157 Z" fill="#68a365" stroke="#3a332c" stroke-width="4.6"/>',
    '  <path d="M 96 166 C 112 168 130 170 146 172" fill="none" stroke="#4f8a52" stroke-width="3.6"/>',
    '  ' + sparkle(72, 146, 4),
    '</g>'
  ].join('');

  window.APP17_V2_ITEMS.push(
    /* 在（形声: 土＋才） */
    {
      char: '在',
      mode: 'phono',
      components: [
        { glyph: '土', label: 'つち（土）' },
        { glyph: '才', label: 'ザイ（音）' }
      ],
      illustrationSvg: ZAI_SVG
    },
    /* 財（形声: 貝＋才・部品合成） */
    {
      char: '財',
      mode: 'phono',
      components: [
        { glyph: '貝', label: 'かいへん（貝）' },
        { glyph: '才', label: 'ザイ（音）' }
      ],
      illustrationParts: [
        { part: '貝', box: { x: 6, y: 16, w: 78, h: 168 }, preserveAspectRatio: 'none' },
        { part: '才', box: { x: 88, y: 10, w: 102, h: 180 }, preserveAspectRatio: 'none' }
      ]
    },
    /* 罪（会意: 网＋非） */
    {
      char: '罪',
      mode: 'ideograph',
      components: [
        { glyph: '网', label: 'あみ（网）' },
        { glyph: '非', label: 'あし・そむく形（非）' }
      ],
      illustrationSvg: TSUMI_SVG
    },
    /* 殺（会意: 虫＋殳） */
    {
      char: '殺',
      mode: 'ideograph',
      components: [
        { glyph: '虫', label: 'へび（虫）' },
        { glyph: '殳', label: 'うつ道具（殳）' }
      ],
      illustrationSvg: KOROSU_SVG
    },
    /* 雑（形声: 衣＋集） */
    {
      char: '雑',
      mode: 'phono',
      components: [
        { glyph: '衣', label: 'ころも（衣）' },
        { glyph: '集', label: 'ザツ（音）' }
      ],
      illustrationSvg: ZATSU_SVG
    },
    /* 酸（形声: 酉＋夋） */
    {
      char: '酸',
      mode: 'phono',
      components: [
        { glyph: '酉', label: 'さけだる（酉）' },
        { glyph: '夋', label: 'サン（音）' }
      ],
      illustrationSvg: SAN_SVG
    },
    /* 賛（会意: 先＋貝） */
    {
      char: '賛',
      mode: 'ideograph',
      components: [
        { glyph: '先', label: '先に進む二人（先）' },
        { glyph: '貝', label: 'かい（貝）' }
      ],
      illustrationSvg: SAN2_SVG
    },
    /* 士（象形） */
    {
      char: '士',
      mode: 'pictograph',
      illustrationSvg: SHI_SVG
    },
    /* 支（象形） */
    {
      char: '支',
      mode: 'pictograph',
      illustrationSvg: SHI2_SVG
    },
    /* 史（会意: 中＋又） */
    {
      char: '史',
      mode: 'ideograph',
      components: [
        { glyph: '中', label: '記録の棒（中）' },
        { glyph: '又', label: 'て（又）' }
      ],
      illustrationSvg: '<g data-origin-fit="1" transform="translate(15.818 10.264) scale(0.78 0.8591)">' + SHI3_SVG + '</g>'},
    /* 志（形声: 心＋之） */
    {
      char: '志',
      mode: 'phono',
      components: [
        { glyph: '心', label: 'こころ（心）' },
        { glyph: '之', label: 'シ（音）' }
      ],
      illustrationSvg: KOKOROZASHI_SVG
    },
    /* 枝（形声: 木＋支） */
    {
      char: '枝',
      mode: 'phono',
      components: [
        { glyph: '木', label: 'きへん（木）' },
        { glyph: '支', label: 'シ（音）' }
      ],
      illustrationSvg: '<g data-origin-fit="1" transform="translate(25.61 14.2172) scale(0.78 0.8847)">' + EDA_SVG + '</g>'},
    /* 師（会意: 𠂤＋帀） */
    {
      char: '師',
      mode: 'ideograph',
      components: [
        { glyph: '𠂤', label: '多くの人（𠂤）' },
        { glyph: '帀', label: '取り囲む旗印（帀）' }
      ],
      illustrationSvg: SHI4_SVG
    },
    /* 資（形声: 貝＋次） */
    {
      char: '資',
      mode: 'phono',
      components: [
        { glyph: '貝', label: 'かい（貝）' },
        { glyph: '次', label: 'シ（音）' }
      ],
      illustrationSvg: SHI5_SVG
    },
    /* 飼（形声: 飠＋司） */
    {
      char: '飼',
      mode: 'phono',
      components: [
        { glyph: '飠', label: 'しょくへん（飠）' },
        { glyph: '司', label: 'シ（音）' }
      ],
      illustrationSvg: '<g data-origin-fit="1" transform="translate(-6.02 0.2586) scale(0.8713 1.0281)">' + KAU_SVG + '</g>'},
    /* 示（象形） */
    {
      char: '示',
      mode: 'pictograph',
      illustrationSvg: '<g data-origin-fit="1" transform="translate(21.273 18.9802) scale(0.78 0.8221)">' + SHIMESU_SVG + '</g>'},
    /* 似（形声: 亻＋以） */
    {
      char: '似',
      mode: 'phono',
      components: [
        { glyph: '亻', label: 'にんべん（亻）' },
        { glyph: '以', label: 'ジ（音）' }
      ],
      illustrationSvg: NITE_SVG
    },
    /* 識（形声: 言＋戠） */
    {
      char: '識',
      mode: 'phono',
      components: [
        { glyph: '言', label: 'ごんべん（言）' },
        { glyph: '戠', label: 'シキ（音）' }
      ],
      illustrationSvg: SHIKI_SVG
    },
    /* 質（形声: 貝＋斦） */
    {
      char: '質',
      mode: 'phono',
      components: [
        { glyph: '貝', label: 'かい（貝）' },
        { glyph: '斦', label: 'シツ（音）' }
      ],
      illustrationSvg: '<g data-origin-fit="1" transform="translate(20.8885 4.158) scale(0.7912 0.9336)">' + SHITSU_SVG + '</g>'},
    /* 舎（形声: 口＋余） */
    {
      char: '舎',
      mode: 'phono',
      components: [
        { glyph: '口', label: 'くち（口）' },
        { glyph: '余', label: 'シャ（音）' }
      ],
      illustrationSvg: '<g data-origin-fit="1" transform="translate(22.82 7.2567) scale(0.78 0.8958)">' + SHA_SVG + '</g>'},
    /* 謝（形声: 言＋射） */
    {
      char: '謝',
      mode: 'phono',
      components: [
        { glyph: '言', label: 'ごんべん（言）' },
        { glyph: '射', label: 'シャ（音）' }
      ],
      illustrationSvg: SHA2_SVG
    },
    /* 授（形声: 扌＋受・部品合成） */
    {
      char: '授',
      mode: 'phono',
      components: [
        { glyph: '扌', label: 'てへん（扌）' },
        { glyph: '受', label: 'ジュ（音）' }
      ],
      illustrationParts: [
        { part: '扌', box: { x: 6, y: 16, w: 48, h: 168 }, preserveAspectRatio: 'none' },
        { part: '受', box: { x: 58, y: 10, w: 132, h: 180 }, preserveAspectRatio: 'none' }
      ]
    },
    /* 修（形声: 彡＋攸） */
    {
      char: '修',
      mode: 'phono',
      components: [
        { glyph: '彡', label: 'さんづくり（彡）' },
        { glyph: '攸', label: 'シュウ（音）' }
      ],
      illustrationSvg: SHUU_SVG
    },
    /* 述（形声: 辶＋朮） */
    {
      char: '述',
      mode: 'phono',
      components: [
        { glyph: '辶', label: 'しんにょう（辶）' },
        { glyph: '朮', label: 'ジュツ（音）' }
      ],
      illustrationSvg: JUTSU_SVG
    }
  );
})();
