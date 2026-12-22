/* app17 v2 小3 移動・交通・うごき（バッチ 3-6: 24字）
 * 形声: 運・泳・駅・起・消・進・速・待・追・転・動・配・返・放・遊・落・路
 *   （泳＝氵+永、待＝彳+寺 は共通パーツ合成。他は古文字の姿勢・重心に合わせた専用1枚絵）
 * 会意: 去・乗・送・登・発・旅
 *   （送＝辶+八+天 は共通パーツ合成。他は専用1枚絵）
 * 象形: 向
 * 各字の最古古文字（甲骨文・金文・小篆・部品古文字）の姿勢・シルエットに一致させた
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

  /* 足あと（grade2-motion と同型のローカル座標系：幅約46・高さ約86） */
  function footMark(cx, cy, s, rot, flip) {
    var f = flip ? -1 : 1;
    var sc = (s * f) + ' ' + s;
    return [
      '<g transform="translate(' + cx + ' ' + cy + ') rotate(' + rot + ') scale(' + sc + ')">',
      '  <path d="M -12 34 C -22 22 -24 6 -18 -10 C -12 -24 4 -30 12 -20 C 20 -10 18 8 14 22 C 12 32 12 38 6 42 C 0 46 -8 42 -12 34 Z" fill="#f4dec2" stroke="#3a332c" stroke-width="4.4"/>',
      '  <ellipse cx="-14" cy="-34" rx="7" ry="9" fill="#f4dec2" stroke="#3a332c" stroke-width="3.8"/>',
      '  <ellipse cx="-1" cy="-40" rx="5.5" ry="7.5" fill="#f4dec2" stroke="#3a332c" stroke-width="3.8"/>',
      '  <ellipse cx="9" cy="-38" rx="5" ry="7" fill="#f4dec2" stroke="#3a332c" stroke-width="3.8"/>',
      '  <ellipse cx="17" cy="-32" rx="4.5" ry="6.5" fill="#f4dec2" stroke="#3a332c" stroke-width="3.8"/>',
      '  <ellipse cx="23" cy="-24" rx="4" ry="6" fill="#f4dec2" stroke="#3a332c" stroke-width="3.8"/>',
      '  <path d="M -6 4 C 0 14 2 26 -2 36" fill="none" stroke="#d9b48f" stroke-width="3.4"/>',
      '</g>'
    ].join('');
  }

  /* =========================================================
     運 — 小篆「運」: 道（辶）の上を軍の陣地（車＋冖）が進む
     ========================================================= */
  var UN_SVG = [
    '<g stroke-linecap="round" stroke-linejoin="round">',
    '  <!-- 曲がり道（辶） -->',
    '  <path d="M 68 28 C 38 56 34 108 56 140 C 78 168 124 174 164 158" fill="none" stroke="#3a332c" stroke-width="23"/>',
    '  <path d="M 68 28 C 38 56 34 108 56 140 C 78 168 124 174 164 158" fill="none" stroke="#e7c98f" stroke-width="14"/>',
    '  <path d="M 68 28 C 38 56 34 108 56 140 C 78 168 124 174 164 158" fill="none" stroke="#fdfaf3" stroke-width="3.4" stroke-dasharray="7 10"/>',
    '  <!-- 軍の陣屋（冖） -->',
    '  <path d="M 58 66 C 70 30 140 28 156 64 L 142 74 L 122 66 L 98 74 L 78 66 Z" fill="#e8b84b" stroke="#3a332c" stroke-width="5"/>',
    '  <circle cx="108" cy="32" r="5" fill="#fae39e" stroke="#3a332c" stroke-width="4"/>',
    '  <path d="M 78 54 C 88 44 100 40 110 40 M 122 42 C 132 46 140 54 144 60" fill="none" stroke="#fae39e" stroke-width="3.4"/>',
    '  <!-- 戦車（車） -->',
    '  <path d="M 110 66 L 110 86" fill="none" stroke="#3a332c" stroke-width="10"/>',
    '  <path d="M 110 66 L 110 86" fill="none" stroke="#b07a4a" stroke-width="4.6"/>',
    '  <path d="M 74 88 C 60 84 54 76 52 68 L 60 78 L 78 80 Z" fill="#e88c8c" stroke="#3a332c" stroke-width="4.2"/>',
    '  <path d="M 144 88 C 158 84 164 76 166 68 L 158 78 L 140 80 Z" fill="#e88c8c" stroke="#3a332c" stroke-width="4.2"/>',
    '  <rect x="76" y="82" width="68" height="30" rx="8" fill="#c98a52" stroke="#3a332c" stroke-width="4.8"/>',
    '  <path d="M 92 84 L 92 110 M 110 84 L 110 110 M 128 84 L 128 110" fill="none" stroke="#6b4527" stroke-width="3.6"/>',
    '  <circle cx="110" cy="132" r="30" fill="#b57a45" stroke="#3a332c" stroke-width="5"/>',
    '  <circle cx="110" cy="132" r="19" fill="#fae39e" stroke="#3a332c" stroke-width="4.2"/>',
    '  <circle cx="110" cy="132" r="7" fill="#e8b84b" stroke="#3a332c" stroke-width="4"/>',
    '  <path d="M 110 113 L 110 151 M 91 132 L 129 132 M 97 119 L 123 145 M 123 119 L 97 145" fill="none" stroke="#3a332c" stroke-width="3.6"/>',
    '  <!-- 土けむり -->',
    '  <circle cx="42" cy="134" r="6" fill="#fff6e8" stroke="#3a332c" stroke-width="3.6"/>',
    '  <circle cx="32" cy="118" r="4.4" fill="#fff6e8" stroke="#3a332c" stroke-width="3.4"/>',
    '  <circle cx="172" cy="132" r="4.4" fill="#fff6e8" stroke="#3a332c" stroke-width="3.4"/>',
    '  ' + sparkle(40, 88, 4.6),
    '  ' + sparkle(176, 106, 4.2),
    '</g>'
  ].join('');

  /* =========================================================
     駅 — 小篆「駅」: 宿場の馬と、物差し（尺）をかかげる駅の柱
     ========================================================= */
  var EKI_SVG = [
    '<g stroke-linecap="round" stroke-linejoin="round">',
    '  <!-- 地面の草 -->',
    '  <path d="M 30 178 C 70 170 130 170 170 178" fill="none" stroke="#e7c98f" stroke-width="7"/>',
    '  <path d="M 28 180 C 26 170 30 162 34 156 C 38 166 38 174 36 180 Z" fill="#68a365" stroke="#3a332c" stroke-width="4"/>',
    '  <path d="M 168 180 C 166 172 170 164 174 158 C 178 168 178 174 176 180 Z" fill="#68a365" stroke="#3a332c" stroke-width="4"/>',
    '  <!-- 馬（左） -->',
    '  <path d="M 100 104 C 114 110 118 122 116 136" fill="none" stroke="#3a332c" stroke-width="13"/>',
    '  <path d="M 100 104 C 114 110 118 122 116 136" fill="none" stroke="#6b4527" stroke-width="7"/>',
    '  <path d="M 62 130 L 58 166 C 57 172 64 172 65 166 L 68 132 Z" fill="#9e6d43" stroke="#3a332c" stroke-width="4.4"/>',
    '  <path d="M 74 132 L 73 166 C 73 172 80 172 81 166 L 82 132 Z" fill="#9e6d43" stroke="#3a332c" stroke-width="4.4"/>',
    '  <path d="M 86 130 L 88 166 C 89 172 96 172 95 166 L 94 132 Z" fill="#9e6d43" stroke="#3a332c" stroke-width="4.4"/>',
    '  <path d="M 96 132 L 100 166 C 101 172 108 172 107 166 L 104 130 Z" fill="#9e6d43" stroke="#3a332c" stroke-width="4.4"/>',
    '  <path d="M 58 166 L 66 166 L 66 172 L 57 172 Z" fill="#5a4636" stroke="#3a332c" stroke-width="3.6"/>',
    '  <path d="M 73 166 L 81 166 L 81 172 L 72 172 Z" fill="#5a4636" stroke="#3a332c" stroke-width="3.6"/>',
    '  <path d="M 88 166 L 96 166 L 96 172 L 87 172 Z" fill="#5a4636" stroke="#3a332c" stroke-width="3.6"/>',
    '  <path d="M 100 166 L 108 166 L 108 172 L 99 172 Z" fill="#5a4636" stroke="#3a332c" stroke-width="3.6"/>',
    '  <ellipse cx="82" cy="110" rx="26" ry="21" fill="#9e6d43" stroke="#3a332c" stroke-width="4.8"/>',
    '  <path d="M 70 94 C 62 80 52 70 46 58 C 52 52 58 52 62 58 C 68 68 76 80 84 88 Z" fill="#9e6d43" stroke="#3a332c" stroke-width="4.6"/>',
    '  <path d="M 36 60 C 30 54 32 44 42 42 L 58 46 C 64 48 64 56 58 60 C 50 64 42 64 36 60 Z" fill="#9e6d43" stroke="#3a332c" stroke-width="4.6"/>',
    '  <path d="M 40 42 L 38 30 L 47 38 Z" fill="#6b4527" stroke="#3a332c" stroke-width="3.8"/>',
    '  <path d="M 52 42 L 54 30 L 60 40 Z" fill="#6b4527" stroke="#3a332c" stroke-width="3.8"/>',
    '  <path d="M 58 52 C 62 62 66 74 72 84" fill="none" stroke="#6b4527" stroke-width="7"/>',
    '  <circle cx="44" cy="50" r="2.6" fill="#3a332c"/>',
    '  <path d="M 70 98 C 80 92 90 92 98 98" fill="none" stroke="#e8b84b" stroke-width="7"/>',
    '  <!-- 駅の柱と屋根 -->',
    '  <rect x="138" y="60" width="10" height="114" rx="5" fill="#9e6d43" stroke="#3a332c" stroke-width="4.6"/>',
    '  <path d="M 112 64 C 120 42 168 42 176 64 L 176 70 L 112 70 Z" fill="#e36846" stroke="#3a332c" stroke-width="4.8"/>',
    '  <path d="M 128 54 C 136 48 148 46 158 48" fill="none" stroke="#fae39e" stroke-width="3.4"/>',
    '  <!-- かかげた物差し（尺） -->',
    '  <path d="M 132 74 L 132 82" fill="none" stroke="#3a332c" stroke-width="4"/>',
    '  <g transform="rotate(-7 130 112)">',
    '    <rect x="114" y="82" width="30" height="60" rx="5" fill="#fae39e" stroke="#3a332c" stroke-width="4.4"/>',
    '    <path d="M 120 94 L 130 94 M 120 104 L 127 104 M 120 114 L 130 114 M 120 124 L 126 124 M 120 134 L 130 134" fill="none" stroke="#3a332c" stroke-width="3.2"/>',
    '    <path d="M 114 86 C 110 88 108 92 108 96" fill="none" stroke="#e36846" stroke-width="4.2"/>',
    '  </g>',
    '  <circle cx="156" cy="92" r="7" fill="#e8b84b" stroke="#3a332c" stroke-width="4"/>',
    '  ' + sparkle(166, 138, 4.4),
    '  ' + sparkle(22, 84, 4),
    '</g>'
  ].join('');

  /* =========================================================
     起 — 小篆「起」: なわとびで走り出す子（走）と、渦をまく縄（己）
     ========================================================= */
  var OKI_SVG = [
    '<g stroke-linecap="round" stroke-linejoin="round">',
    '  <ellipse cx="72" cy="178" rx="34" ry="5" fill="#e7c98f" stroke="#3a332c" stroke-width="4"/>',
    '  <!-- 後ろに流れる腕 -->',
    '  <path d="M 58 76 C 48 82 42 88 36 94" fill="none" stroke="#3a332c" stroke-width="14"/>',
    '  <path d="M 58 76 C 48 82 42 88 36 94" fill="none" stroke="#4d7ea8" stroke-width="7.4"/>',
    '  <circle cx="34" cy="96" r="7" fill="#f4dec2" stroke="#3a332c" stroke-width="4.2"/>',
    '  <!-- 足（後ろ） -->',
    '  <path d="M 72 112 C 60 124 54 138 60 156" fill="none" stroke="#3a332c" stroke-width="17"/>',
    '  <path d="M 72 112 C 60 124 54 138 60 156" fill="none" stroke="#2d5478" stroke-width="9"/>',
    '  <ellipse cx="64" cy="162" rx="12" ry="7" fill="#5a4636" stroke="#3a332c" stroke-width="4"/>',
    '  <!-- 足（前） -->',
    '  <path d="M 88 114 C 98 126 100 138 92 152" fill="none" stroke="#3a332c" stroke-width="17"/>',
    '  <path d="M 88 114 C 98 126 100 138 92 152" fill="none" stroke="#2d5478" stroke-width="9"/>',
    '  <ellipse cx="90" cy="158" rx="12" ry="7" fill="#5a4636" stroke="#3a332c" stroke-width="4"/>',
    '  <!-- 胴と服 -->',
    '  <path d="M 54 70 C 64 58 82 60 90 72 C 94 88 92 104 88 116 L 58 112 C 50 96 50 82 54 70 Z" fill="#4d7ea8" stroke="#3a332c" stroke-width="5"/>',
    '  <path d="M 56 96 L 90 100" fill="none" stroke="#e8b84b" stroke-width="6"/>',
    '  <path d="M 66 64 L 74 82 L 82 64" fill="none" stroke="#fff6e8" stroke-width="4"/>',
    '  <!-- 頭 -->',
    '  <circle cx="72" cy="46" r="16" fill="#f4dec2" stroke="#3a332c" stroke-width="5"/>',
    '  <path d="M 55 42 C 56 24 68 16 82 20 C 88 22 90 28 88 34 C 80 26 66 28 62 40 C 60 46 56 46 55 42 Z" fill="#5a4636" stroke="#3a332c" stroke-width="4"/>',
    '  <circle cx="78" cy="44" r="2.6" fill="#3a332c"/>',
    '  <path d="M 72 52 C 76 55 81 54 84 50" fill="none" stroke="#3a332c" stroke-width="3.2"/>',
    '  <!-- 前腕 -->',
    '  <path d="M 86 76 C 98 78 106 82 114 86" fill="none" stroke="#3a332c" stroke-width="14"/>',
    '  <path d="M 86 76 C 98 78 106 82 114 86" fill="none" stroke="#4d7ea8" stroke-width="7.4"/>',
    '  <circle cx="116" cy="88" r="7" fill="#f4dec2" stroke="#3a332c" stroke-width="4.2"/>',
    '  <!-- 己の形にうずをまく縄 -->',
    '  <path d="M 116 90 C 158 78 176 100 152 118 C 128 136 106 118 118 100 C 132 80 172 96 166 132 C 162 158 138 168 118 158" fill="none" stroke="#3a332c" stroke-width="15"/>',
    '  <path d="M 116 90 C 158 78 176 100 152 118 C 128 136 106 118 118 100 C 132 80 172 96 166 132 C 162 158 138 168 118 158" fill="none" stroke="#e8b84b" stroke-width="7"/>',
    '  <path d="M 116 90 C 158 78 176 100 152 118 C 128 136 106 118 118 100 C 132 80 172 96 166 132 C 162 158 138 168 118 158" fill="none" stroke="#fae39e" stroke-width="2.4"/>',
    '  ' + sparkle(174, 62, 4.4),
    '  ' + sparkle(32, 132, 4.2),
    '</g>'
  ].join('');

  /* =========================================================
     消 — 小篆「消」: 流れる水（氵）に、しぼんで消える月形の石けん（肖）
     ========================================================= */
  var SHOU_SVG = [
    '<g stroke-linecap="round" stroke-linejoin="round">',
    '  <!-- 水の流れ（氵） -->',
    '  <path d="M 60 22 C 44 52 68 80 54 110 C 42 138 68 160 58 178" fill="none" stroke="#3a332c" stroke-width="18"/>',
    '  <path d="M 60 22 C 44 52 68 80 54 110 C 42 138 68 160 58 178" fill="none" stroke="#5fa8cc" stroke-width="10"/>',
    '  <path d="M 60 22 C 44 52 68 80 54 110 C 42 138 68 160 58 178" fill="none" stroke="#bce2f2" stroke-width="3"/>',
    '  <path d="M 36 62 C 28 74 30 84 38 86 C 47 84 47 72 36 62 Z" fill="#bce2f2" stroke="#3a332c" stroke-width="3.8"/>',
    '  <path d="M 76 42 C 68 54 70 64 78 66 C 87 64 87 52 76 42 Z" fill="#bce2f2" stroke="#3a332c" stroke-width="3.8"/>',
    '  <path d="M 34 128 C 26 140 28 150 36 152 C 45 150 45 138 34 128 Z" fill="#bce2f2" stroke="#3a332c" stroke-width="3.8"/>',
    '  <!-- 小さなあわ（小） -->',
    '  <circle cx="112" cy="54" r="10" fill="#bce2f2" stroke="#3a332c" stroke-width="4.2"/>',
    '  <circle cx="140" cy="44" r="14" fill="#bce2f2" stroke="#3a332c" stroke-width="4.4"/>',
    '  <circle cx="164" cy="64" r="8" fill="#bce2f2" stroke="#3a332c" stroke-width="4"/>',
    '  <path d="M 134 38 C 138 34 144 34 148 36 M 108 50 C 111 47 115 47 118 48 M 161 61 C 163 59 166 59 168 60" fill="none" stroke="#fff6e8" stroke-width="3"/>',
    '  <!-- 月形の石けん（肖） -->',
    '  <path d="M 146 96 C 112 106 104 146 132 164 C 148 174 166 170 176 160 C 158 166 136 154 136 132 C 136 116 146 104 162 98 Z" fill="#fae39e" stroke="#3a332c" stroke-width="4.8"/>',
    '  <path d="M 140 116 C 134 128 136 142 146 152" fill="none" stroke="#e8b84b" stroke-width="4"/>',
    '  <path d="M 90 112 C 84 122 86 130 92 132 C 99 130 99 120 90 112 Z" fill="#bce2f2" stroke="#3a332c" stroke-width="3.6"/>',
    '  <path d="M 100 146 C 94 154 96 162 102 164 C 109 162 109 152 100 146 Z" fill="#bce2f2" stroke="#3a332c" stroke-width="3.6"/>',
    '  ' + sparkle(168, 134, 4.2),
    '  ' + sparkle(92, 180, 3.6),
    '</g>'
  ].join('');

  /* =========================================================
     進 — 甲骨文「進」: 小鳥（隹）が道（辶）を足あとで前に進む
     ========================================================= */
  var SHIN_SVG = [
    '<g stroke-linecap="round" stroke-linejoin="round">',
    '  <!-- 前に進む道 -->',
    '  <path d="M 58 154 C 74 178 128 180 148 156" fill="none" stroke="#3a332c" stroke-width="21"/>',
    '  <path d="M 58 154 C 74 178 128 180 148 156" fill="none" stroke="#e7c98f" stroke-width="13"/>',
    '  <path d="M 58 154 C 74 178 128 180 148 156" fill="none" stroke="#fdfaf3" stroke-width="3.2" stroke-dasharray="6 9"/>',
    '  <!-- 小鳥（隹） -->',
    '  <path d="M 78 74 L 54 82 L 58 96 L 84 88 Z" fill="#6b4527" stroke="#3a332c" stroke-width="4.4"/>',
    '  <g transform="rotate(-10 102 72)">',
    '    <ellipse cx="102" cy="72" rx="28" ry="20" fill="#9e6d43" stroke="#3a332c" stroke-width="4.8"/>',
    '    <ellipse cx="106" cy="80" rx="17" ry="11" fill="#f4dec2" stroke="#3a332c" stroke-width="3.8"/>',
    '    <path d="M 94 62 C 80 50 66 52 60 62 C 72 70 88 76 102 78 Z" fill="#6b4527" stroke="#3a332c" stroke-width="4.4"/>',
    '    <circle cx="126" cy="54" r="14" fill="#9e6d43" stroke="#3a332c" stroke-width="4.8"/>',
    '    <path d="M 138 52 L 156 58 L 138 64 Z" fill="#e8b84b" stroke="#3a332c" stroke-width="4"/>',
    '    <circle cx="130" cy="50" r="2.8" fill="#3a332c"/>',
    '    <path d="M 76 78 L 86 88 M 72 84 L 82 94" fill="none" stroke="#3a332c" stroke-width="4"/>',
    '    <path d="M 108 92 L 108 102 M 120 90 L 122 100" fill="none" stroke="#3a332c" stroke-width="4"/>',
    '    <path d="M 108 102 L 100 106 M 108 102 L 116 106 M 122 100 L 116 105 M 122 100 L 130 104" fill="none" stroke="#3a332c" stroke-width="3.4"/>',
    '  </g>',
    '  <!-- 進む足あと -->',
    '  ' + footMark(108, 136, 0.62, 4, false),
    '  <path d="M 62 112 L 44 104 M 56 126 L 36 124 M 150 126 L 168 116" fill="none" stroke="#3a332c" stroke-width="4.4"/>',
    '  <!-- 白い小花 -->',
    '  <circle cx="64" cy="168" r="5" fill="#fdfaf3" stroke="#3a332c" stroke-width="3.4"/>',
    '  <circle cx="150" cy="172" r="5" fill="#fdfaf3" stroke="#3a332c" stroke-width="3.4"/>',
    '  ' + sparkle(48, 66, 4.4),
    '  ' + sparkle(162, 104, 4.2),
    '</g>'
  ].join('');

  /* =========================================================
     速 — 甲骨文「速」: たばねた薪（束）が道（辶）を風のように走る
     ========================================================= */
  var SOKU_SVG = [
    '<g stroke-linecap="round" stroke-linejoin="round">',
    '  <!-- 走る道 -->',
    '  <path d="M 62 156 C 86 174 124 174 150 156" fill="none" stroke="#3a332c" stroke-width="21"/>',
    '  <path d="M 62 156 C 86 174 124 174 150 156" fill="none" stroke="#e7c98f" stroke-width="13"/>',
    '  <path d="M 62 156 C 86 174 124 174 150 156" fill="none" stroke="#fdfaf3" stroke-width="3.2" stroke-dasharray="6 9"/>',
    '  <!-- スピード線 -->',
    '  <path d="M 44 70 L 22 64 M 48 98 L 18 98 M 44 126 L 24 132" fill="none" stroke="#3a332c" stroke-width="4.6"/>',
    '  <!-- たばねた枝（束） -->',
    '  <path d="M 86 38 L 84 120" fill="none" stroke="#3a332c" stroke-width="19"/>',
    '  <path d="M 86 38 L 84 120" fill="none" stroke="#c9965f" stroke-width="10"/>',
    '  <path d="M 102 30 L 102 122" fill="none" stroke="#3a332c" stroke-width="19"/>',
    '  <path d="M 102 30 L 102 122" fill="none" stroke="#9e6d43" stroke-width="10"/>',
    '  <path d="M 118 38 L 120 120" fill="none" stroke="#3a332c" stroke-width="19"/>',
    '  <path d="M 118 38 L 120 120" fill="none" stroke="#b07a4a" stroke-width="10"/>',
    '  <path d="M 86 38 C 80 30 74 26 68 24 M 102 32 L 102 22 M 118 38 C 126 30 132 28 138 28" fill="none" stroke="#3a332c" stroke-width="8"/>',
    '  <path d="M 68 24 C 56 18 44 20 38 30 C 50 34 62 34 72 32 Z" fill="#68a365" stroke="#3a332c" stroke-width="4"/>',
    '  <path d="M 102 26 C 96 17 85 17 81 25 C 89 32 98 34 106 32 Z" fill="#68a365" stroke="#3a332c" stroke-width="4"/>',
    '  <path d="M 138 28 C 150 22 162 26 166 36 C 154 40 142 38 134 34 Z" fill="#68a365" stroke="#3a332c" stroke-width="4"/>',
    '  <!-- ひもで束ねる -->',
    '  <rect x="70" y="76" width="68" height="17" rx="8.5" fill="#e8b84b" stroke="#3a332c" stroke-width="4.6"/>',
    '  <path d="M 98 76 C 96 88 104 96 112 94 C 120 92 122 82 118 76" fill="none" stroke="#3a332c" stroke-width="4.4"/>',
    '  <path d="M 102 84 L 112 84" fill="none" stroke="#fae39e" stroke-width="3.2"/>',
    '  <!-- 踏み出す足あと -->',
    '  ' + footMark(104, 152, 0.66, 2, false),
    '  <circle cx="150" cy="134" r="6" fill="#fff6e8" stroke="#3a332c" stroke-width="3.6"/>',
    '  <circle cx="162" cy="120" r="4.4" fill="#fff6e8" stroke="#3a332c" stroke-width="3.4"/>',
    '  ' + sparkle(42, 48, 4.4),
    '  ' + sparkle(162, 86, 4),
    '</g>'
  ].join('');

  /* =========================================================
     追 — 金文「追」: 道（辶）をかけめぐり、積み土（𠂤）を追いかける
     ========================================================= */
  var TSUI_SVG = [
    '<g stroke-linecap="round" stroke-linejoin="round">',
    '  <!-- 追いかける道（辶） -->',
    '  <path d="M 52 34 C 34 68 38 122 60 150 C 82 174 130 174 162 158" fill="none" stroke="#3a332c" stroke-width="22"/>',
    '  <path d="M 52 34 C 34 68 38 122 60 150 C 82 174 130 174 162 158" fill="none" stroke="#e7c98f" stroke-width="13"/>',
    '  <path d="M 52 34 C 34 68 38 122 60 150 C 82 174 130 174 162 158" fill="none" stroke="#fdfaf3" stroke-width="3.2" stroke-dasharray="6 9"/>',
    '  <!-- 積み土（𠂤） -->',
    '  <ellipse cx="130" cy="148" rx="32" ry="20" fill="#c9965f" stroke="#3a332c" stroke-width="4.8"/>',
    '  <path d="M 102 124 C 104 106 156 106 158 124 C 158 136 146 141 130 141 C 114 141 102 136 102 124 Z" fill="#b07a4a" stroke="#3a332c" stroke-width="4.6"/>',
    '  <circle cx="130" cy="86" r="22" fill="#c9965f" stroke="#3a332c" stroke-width="4.8"/>',
    '  <path d="M 130 86 C 135 77 146 80 146 90 C 146 102 129 106 120 96 C 112 84 120 68 134 67" fill="none" stroke="#3a332c" stroke-width="4"/>',
    '  <path d="M 130 62 C 130 52 136 46 144 44 C 146 52 142 60 134 64 Z" fill="#68a365" stroke="#3a332c" stroke-width="3.8"/>',
    '  <path d="M 128 62 C 124 52 116 50 110 52 C 114 60 120 64 126 66 Z" fill="#68a365" stroke="#3a332c" stroke-width="3.8"/>',
    '  <!-- 土けむり -->',
    '  <circle cx="92" cy="108" r="7" fill="#fff6e8" stroke="#3a332c" stroke-width="3.8"/>',
    '  <circle cx="84" cy="126" r="5" fill="#fff6e8" stroke="#3a332c" stroke-width="3.4"/>',
    '  <circle cx="168" cy="126" r="5" fill="#fff6e8" stroke="#3a332c" stroke-width="3.4"/>',
    '  <!-- 追いかける足あと -->',
    '  ' + footMark(72, 132, 0.56, -30, false),
    '  ' + footMark(112, 156, 0.5, 26, false),
    '  ' + sparkle(42, 54, 4.4),
    '  ' + sparkle(174, 86, 4),
    '</g>'
  ].join('');

  /* =========================================================
     転 — 小篆「転」: 荷車（車）が雲のような風（云）に押されて転がる
     ========================================================= */
  var TEN_SVG = [
    '<g stroke-linecap="round" stroke-linejoin="round">',
    '  <!-- 荷車（車） -->',
    '  <rect x="50" y="40" width="42" height="11" rx="5.5" fill="#b07a4a" stroke="#3a332c" stroke-width="4.6"/>',
    '  <rect x="65" y="48" width="10" height="42" rx="5" fill="#9e6d43" stroke="#3a332c" stroke-width="4.4"/>',
    '  <path d="M 46 92 L 30 66" fill="none" stroke="#3a332c" stroke-width="13"/>',
    '  <path d="M 46 92 L 30 66" fill="none" stroke="#9e6d43" stroke-width="7"/>',
    '  <rect x="38" y="86" width="64" height="25" rx="8" fill="#9e6d43" stroke="#3a332c" stroke-width="4.8"/>',
    '  <path d="M 50 90 L 50 106 M 90 90 L 90 106" fill="none" stroke="#6b4527" stroke-width="3.6"/>',
    '  <circle cx="68" cy="132" r="31" fill="#b57a45" stroke="#3a332c" stroke-width="5"/>',
    '  <circle cx="68" cy="132" r="19" fill="#fae39e" stroke="#3a332c" stroke-width="4.2"/>',
    '  <circle cx="68" cy="132" r="7" fill="#e8b84b" stroke="#3a332c" stroke-width="4"/>',
    '  <path d="M 68 113 L 68 151 M 49 132 L 87 132 M 55 119 L 81 145 M 81 119 L 55 145" fill="none" stroke="#3a332c" stroke-width="3.6"/>',
    '  <circle cx="34" cy="164" r="5" fill="#fff6e8" stroke="#3a332c" stroke-width="3.2"/>',
    '  <path d="M 20 152 L 38 148 M 18 164 L 36 164" fill="none" stroke="#3a332c" stroke-width="4"/>',
    '  <!-- 雲のような風（云） -->',
    '  <path d="M 116 88 C 108 72 126 60 142 66 C 148 50 170 52 170 70 C 178 78 172 92 160 94 L 124 96 C 114 96 110 90 116 88 Z" fill="#bce2f2" stroke="#3a332c" stroke-width="4.8"/>',
    '  <path d="M 138 86 C 132 78 138 68 148 70 C 158 72 158 86 148 90 C 138 94 128 86 132 76" fill="none" stroke="#4d7ea8" stroke-width="4.2"/>',
    '  <path d="M 112 106 C 100 102 92 102 84 106 M 108 118 C 98 116 90 118 82 122" fill="none" stroke="#3a332c" stroke-width="4.2"/>',
    '  <path d="M 140 100 C 148 112 152 124 146 136 C 142 144 132 146 126 140" fill="none" stroke="#5fa8cc" stroke-width="4.4"/>',
    '  ' + sparkle(166, 46, 4.4),
    '  ' + sparkle(146, 162, 4),
    '  ' + sparkle(32, 46, 4),
    '</g>'
  ].join('');

  /* =========================================================
     動 — 甲骨文「動」: 重い荷袋（重）を、力強い腕（力）で押し動かす
     ========================================================= */
  var DOU_SVG = [
    '<g stroke-linecap="round" stroke-linejoin="round">',
    '  <!-- 重い荷袋（重） -->',
    '  <path d="M 72 100 C 72 84 82 78 86 66 L 94 66 C 98 78 108 84 108 100 Z" fill="#e7c98f" stroke="#3a332c" stroke-width="4.8"/>',
    '  <rect x="72" y="88" width="36" height="10" rx="5" fill="#e36846" stroke="#3a332c" stroke-width="4"/>',
    '  <path d="M 60 102 C 52 132 54 160 66 174 L 106 174 C 118 160 120 130 110 102 Z" fill="#e7c98f" stroke="#3a332c" stroke-width="5"/>',
    '  <path d="M 64 122 C 80 128 96 128 112 122 M 62 146 C 80 152 96 152 114 146" fill="none" stroke="#b58524" stroke-width="3.8"/>',
    '  <circle cx="86" cy="134" r="11" fill="#fae39e" stroke="#3a332c" stroke-width="4"/>',
    '  <path d="M 80 130 L 92 130 M 78 135 L 94 135 M 81 140 L 91 140" fill="none" stroke="#3a332c" stroke-width="3.2"/>',
    '  <path d="M 40 122 L 24 118 M 42 144 L 26 146" fill="none" stroke="#3a332c" stroke-width="4.2"/>',
    '  <!-- 力をこめる腕（力） -->',
    '  <path d="M 148 158 C 152 140 152 124 150 112" fill="none" stroke="#3a332c" stroke-width="23"/>',
    '  <path d="M 148 158 C 152 140 152 124 150 112" fill="none" stroke="#f4dec2" stroke-width="13"/>',
    '  <path d="M 150 112 C 144 100 134 92 122 88" fill="none" stroke="#3a332c" stroke-width="23"/>',
    '  <path d="M 150 112 C 144 100 134 92 122 88" fill="none" stroke="#f4dec2" stroke-width="13"/>',
    '  <path d="M 148 114 C 162 112 166 126 156 136 C 148 132 144 124 148 114 Z" fill="#f4dec2" stroke="#3a332c" stroke-width="4.4"/>',
    '  <circle cx="117" cy="86" r="11" fill="#f4dec2" stroke="#3a332c" stroke-width="4.8"/>',
    '  <path d="M 111 82 L 121 84 M 111 89 L 121 91" fill="none" stroke="#3a332c" stroke-width="3"/>',
    '  <path d="M 131 92 L 142 101" fill="none" stroke="#3a332c" stroke-width="13"/>',
    '  <path d="M 131 92 L 142 101" fill="none" stroke="#e8b84b" stroke-width="8"/>',
    '  <path d="M 134 158 C 136 172 160 174 164 158 L 156 142 Z" fill="#4d7ea8" stroke="#3a332c" stroke-width="4.8"/>',
    '  <!-- 力みのしずく -->',
    '  <path d="M 172 100 C 166 110 168 118 174 120 C 180 118 180 108 172 100 Z" fill="#bce2f2" stroke="#3a332c" stroke-width="3.4"/>',
    '  <path d="M 164 74 C 158 82 160 90 166 92 C 172 90 172 82 164 74 Z" fill="#bce2f2" stroke="#3a332c" stroke-width="3.2"/>',
    '  ' + sparkle(44, 82, 4.4),
    '  ' + sparkle(128, 40, 4),
    '</g>'
  ].join('');

  /* =========================================================
     配 — 金文「配」: 酒だる（酉）から、己の形に注ぐ柄杓の酒
     ========================================================= */
  var HAI_SVG = [
    '<g stroke-linecap="round" stroke-linejoin="round">',
    '  <!-- 酒だる（酉） -->',
    '  <path d="M 46 86 C 30 102 30 146 46 166 C 62 180 96 180 112 166 C 128 146 128 102 112 86 Z" fill="#b07a4a" stroke="#3a332c" stroke-width="5.2"/>',
    '  <path d="M 54 104 C 46 122 46 146 56 160" fill="none" stroke="#d9a870" stroke-width="5"/>',
    '  <rect x="62" y="58" width="34" height="30" rx="7" fill="#b07a4a" stroke="#3a332c" stroke-width="4.8"/>',
    '  <rect x="54" y="48" width="50" height="14" rx="7" fill="#9e6d43" stroke="#3a332c" stroke-width="4.8"/>',
    '  <ellipse cx="79" cy="46" rx="20" ry="6" fill="#e8b84b" stroke="#3a332c" stroke-width="4.2"/>',
    '  <path d="M 40 114 C 62 122 96 122 118 114 M 38 134 C 60 142 98 142 120 134 M 42 152 C 62 158 96 158 116 152" fill="none" stroke="#6b4527" stroke-width="4.4"/>',
    '  <!-- 注ぐ酒の筋 -->',
    '  <path d="M 104 56 C 118 48 134 50 148 58" fill="none" stroke="#3a332c" stroke-width="12"/>',
    '  <path d="M 104 56 C 118 48 134 50 148 58" fill="none" stroke="#e8b84b" stroke-width="6"/>',
    '  <!-- 己の形にまわる柄杓の酒 -->',
    '  <path d="M 148 58 C 168 62 172 90 148 98 C 124 106 118 130 140 140 C 158 148 164 160 156 172" fill="none" stroke="#3a332c" stroke-width="18"/>',
    '  <path d="M 148 58 C 168 62 172 90 148 98 C 124 106 118 130 140 140 C 158 148 164 160 156 172" fill="none" stroke="#e8b84b" stroke-width="9"/>',
    '  <path d="M 148 58 C 168 62 172 90 148 98 C 124 106 118 130 140 140 C 158 148 164 160 156 172" fill="none" stroke="#fae39e" stroke-width="2.8"/>',
    '  <!-- 小さな酒盃 -->',
    '  <path d="M 142 166 C 138 176 146 184 156 184 C 166 184 172 176 168 164 Z" fill="#f4dec2" stroke="#3a332c" stroke-width="4.4"/>',
    '  <path d="M 144 172 C 150 176 160 176 166 172" fill="none" stroke="#4d7ea8" stroke-width="3.6"/>',
    '  <!-- 香り -->',
    '  <path d="M 70 36 C 64 28 74 22 70 14 M 88 36 C 82 28 92 22 88 14" fill="none" stroke="#3a332c" stroke-width="3.4"/>',
    '  ' + sparkle(32, 68, 4.4),
    '  ' + sparkle(168, 118, 4),
    '</g>'
  ].join('');

  /* =========================================================
     返 — 小篆「返」: 道（辶）をぐるりと引き返す矢印と、返る手
     ========================================================= */
  var HEN_SVG = [
    '<g stroke-linecap="round" stroke-linejoin="round">',
    '  <!-- 引き返す道（辶） -->',
    '  <path d="M 44 168 C 40 136 56 118 82 116 L 126 118 C 156 120 164 98 148 82 C 134 68 104 68 82 78" fill="none" stroke="#3a332c" stroke-width="22"/>',
    '  <path d="M 44 168 C 40 136 56 118 82 116 L 126 118 C 156 120 164 98 148 82 C 134 68 104 68 82 78" fill="none" stroke="#e7c98f" stroke-width="13"/>',
    '  <path d="M 44 168 C 40 136 56 118 82 116 L 126 118 C 156 120 164 98 148 82 C 134 68 104 68 82 78" fill="none" stroke="#fdfaf3" stroke-width="3.2" stroke-dasharray="6 9"/>',
    '  <!-- もどる矢印 -->',
    '  <path d="M 84 64 L 54 82 L 84 98 Z" fill="#e8b84b" stroke="#3a332c" stroke-width="4.8"/>',
    '  <path d="M 66 82 L 80 82" fill="none" stroke="#3a332c" stroke-width="3.4"/>',
    '  <!-- 返す手 -->',
    '  <path d="M 152 170 C 148 152 144 136 142 122" fill="none" stroke="#3a332c" stroke-width="17"/>',
    '  <path d="M 152 170 C 148 152 144 136 142 122" fill="none" stroke="#4d7ea8" stroke-width="9"/>',
    '  <path d="M 136 128 L 150 124" fill="none" stroke="#3a332c" stroke-width="11"/>',
    '  <path d="M 136 128 L 150 124" fill="none" stroke="#e8b84b" stroke-width="6"/>',
    '  <path d="M 132 104 L 120 86 M 137 101 L 136 82 M 143 103 L 148 86" fill="none" stroke="#3a332c" stroke-width="11"/>',
    '  <path d="M 132 104 L 120 86 M 137 101 L 136 82 M 143 103 L 148 86" fill="none" stroke="#f4dec2" stroke-width="5.4"/>',
    '  <path d="M 128 114 L 112 108" fill="none" stroke="#3a332c" stroke-width="11"/>',
    '  <path d="M 128 114 L 112 108" fill="none" stroke="#f4dec2" stroke-width="5.4"/>',
    '  <circle cx="138" cy="113" r="12" fill="#f4dec2" stroke="#3a332c" stroke-width="4.8"/>',
    '  <path d="M 134 112 C 137 114 140 114 143 112" fill="none" stroke="#3a332c" stroke-width="2.8"/>',
    '  <!-- 草と足あと -->',
    '  <path d="M 38 178 C 36 170 40 162 44 156 C 48 166 48 174 46 178 Z" fill="#68a365" stroke="#3a332c" stroke-width="3.8"/>',
    '  ' + footMark(74, 146, 0.5, -24, false),
    '  ' + sparkle(164, 54, 4.4),
    '  ' + sparkle(52, 86, 4),
    '</g>'
  ].join('');

  /* =========================================================
     放 — 小篆「放」: 農具（方）のそばで、手（攵）が小鳥を放つ
     ========================================================= */
  var HOU_SVG = [
    '<g stroke-linecap="round" stroke-linejoin="round">',
    '  <!-- 農具（方） -->',
    '  <path d="M 66 56 L 66 150" fill="none" stroke="#3a332c" stroke-width="17"/>',
    '  <path d="M 66 56 L 66 150" fill="none" stroke="#9e6d43" stroke-width="9"/>',
    '  <rect x="36" y="48" width="68" height="13" rx="6.5" fill="#b07a4a" stroke="#3a332c" stroke-width="4.8"/>',
    '  <path d="M 96 62 C 104 70 104 82 96 90 C 100 80 98 72 92 66 Z" fill="#e88c8c" stroke="#3a332c" stroke-width="4"/>',
    '  <path d="M 66 146 C 48 150 40 166 50 178 C 64 184 82 176 84 160 L 82 146 Z" fill="#b07a4a" stroke="#3a332c" stroke-width="4.8"/>',
    '  <path d="M 60 162 C 64 168 70 168 74 162" fill="none" stroke="#6b4527" stroke-width="3.6"/>',
    '  <!-- 放つ腕 -->',
    '  <path d="M 134 176 C 132 152 134 128 138 110" fill="none" stroke="#3a332c" stroke-width="20"/>',
    '  <path d="M 134 176 C 132 152 134 128 138 110" fill="none" stroke="#4d7ea8" stroke-width="11"/>',
    '  <path d="M 132 130 L 142 132" fill="none" stroke="#e8b84b" stroke-width="7"/>',
    '  <path d="M 136 96 L 126 82 M 141 94 L 139 76 M 147 96 L 153 80 M 130 104 L 118 98" fill="none" stroke="#3a332c" stroke-width="11"/>',
    '  <path d="M 136 96 L 126 82 M 141 94 L 139 76 M 147 96 L 153 80 M 130 104 L 118 98" fill="none" stroke="#f4dec2" stroke-width="5.4"/>',
    '  <circle cx="140" cy="102" r="11" fill="#f4dec2" stroke="#3a332c" stroke-width="4.8"/>',
    '  <!-- 放たれた小鳥 -->',
    '  <path d="M 150 58 L 138 64 L 144 70 Z" fill="#fae39e" stroke="#3a332c" stroke-width="3.6"/>',
    '  <g transform="rotate(-18 158 56)">',
    '    <ellipse cx="158" cy="56" rx="16" ry="10" fill="#fdfaf3" stroke="#3a332c" stroke-width="4.4"/>',
    '    <path d="M 150 52 C 144 38 160 34 166 44 C 162 46 156 50 152 54 Z" fill="#fae39e" stroke="#3a332c" stroke-width="3.8"/>',
    '    <circle cx="170" cy="50" r="7" fill="#fdfaf3" stroke="#3a332c" stroke-width="3.8"/>',
    '    <path d="M 175 48 L 182 50 L 175 54 Z" fill="#e8b84b" stroke="#3a332c" stroke-width="3.2"/>',
    '    <circle cx="172" cy="48" r="2" fill="#3a332c"/>',
    '  </g>',
    '  <path d="M 118 90 C 124 82 130 78 136 76" fill="none" stroke="#3a332c" stroke-width="3.4" stroke-dasharray="4 5"/>',
    '  <path d="M 130 76 C 134 68 140 62 148 58" fill="none" stroke="#3a332c" stroke-width="3.4" stroke-dasharray="4 5"/>',
    '  <path d="M 28 178 C 26 170 30 164 34 160 C 38 168 38 174 36 178 Z" fill="#68a365" stroke="#3a332c" stroke-width="3.8"/>',
    '  ' + sparkle(150, 34, 4.2),
    '  ' + sparkle(104, 44, 4),
    '  ' + sparkle(36, 108, 4),
    '</g>'
  ].join('');

  /* =========================================================
     遊 — 金文「遊」: 旗の下を子が遊び、道（辶）をめぐる
     ========================================================= */
  var YUU_SVG = [
    '<g stroke-linecap="round" stroke-linejoin="round">',
    '  <!-- 遊びの道（辶） -->',
    '  <path d="M 36 118 C 30 140 40 162 58 174" fill="none" stroke="#3a332c" stroke-width="21"/>',
    '  <path d="M 36 118 C 30 140 40 162 58 174" fill="none" stroke="#e7c98f" stroke-width="13"/>',
    '  <path d="M 36 118 C 30 140 40 162 58 174" fill="none" stroke="#fdfaf3" stroke-width="3.2" stroke-dasharray="6 9"/>',
    '  <!-- 旗をかざす柱（㫃） -->',
    '  <path d="M 62 168 C 56 132 56 76 60 44 C 96 34 136 42 158 74 L 160 96" fill="none" stroke="#3a332c" stroke-width="13"/>',
    '  <path d="M 62 168 C 56 132 56 76 60 44 C 96 34 136 42 158 74 L 160 96" fill="none" stroke="#9e6d43" stroke-width="6.6"/>',
    '  <circle cx="58" cy="40" r="6" fill="#e8b84b" stroke="#3a332c" stroke-width="4"/>',
    '  <!-- なびく旗 -->',
    '  <path d="M 70 54 C 88 46 110 48 130 60 L 126 86 C 108 76 88 74 72 80 Z" fill="#e88c8c" stroke="#3a332c" stroke-width="4.8"/>',
    '  <path d="M 84 56 C 96 52 108 54 118 60" fill="none" stroke="#fae39e" stroke-width="4"/>',
    '  <circle cx="100" cy="68" r="7" fill="#fdfaf3" stroke="#3a332c" stroke-width="3.4"/>',
    '  <path d="M 132 88 L 144 104 L 132 100 Z" fill="#e8b84b" stroke="#3a332c" stroke-width="3.8"/>',
    '  <path d="M 148 102 L 158 116 L 146 114 Z" fill="#68a365" stroke="#3a332c" stroke-width="3.8"/>',
    '  <!-- 遊ぶ子 -->',
    '  <ellipse cx="108" cy="180" rx="28" ry="4.6" fill="#e7c98f" stroke="#3a332c" stroke-width="4"/>',
    '  <path d="M 98 154 C 90 162 86 170 84 176" fill="none" stroke="#3a332c" stroke-width="15"/>',
    '  <path d="M 98 154 C 90 162 86 170 84 176" fill="none" stroke="#2d5478" stroke-width="8"/>',
    '  <ellipse cx="82" cy="178" rx="11" ry="6" fill="#5a4636" stroke="#3a332c" stroke-width="4"/>',
    '  <path d="M 116 154 C 122 162 124 170 120 176" fill="none" stroke="#3a332c" stroke-width="15"/>',
    '  <path d="M 116 154 C 122 162 124 170 120 176" fill="none" stroke="#2d5478" stroke-width="8"/>',
    '  <ellipse cx="120" cy="178" rx="11" ry="6" fill="#5a4636" stroke="#3a332c" stroke-width="4"/>',
    '  <path d="M 92 122 C 100 114 116 114 124 122 C 128 136 126 150 122 158 L 94 158 C 90 148 88 134 92 122 Z" fill="#4d7ea8" stroke="#3a332c" stroke-width="5"/>',
    '  <path d="M 94 140 L 122 142" fill="none" stroke="#e8b84b" stroke-width="6"/>',
    '  <path d="M 94 126 C 84 118 78 114 72 112" fill="none" stroke="#3a332c" stroke-width="14"/>',
    '  <path d="M 94 126 C 84 118 78 114 72 112" fill="none" stroke="#4d7ea8" stroke-width="7.4"/>',
    '  <circle cx="70" cy="111" r="7" fill="#f4dec2" stroke="#3a332c" stroke-width="4.2"/>',
    '  <path d="M 122 126 C 132 118 136 114 142 112" fill="none" stroke="#3a332c" stroke-width="14"/>',
    '  <path d="M 122 126 C 132 118 136 114 142 112" fill="none" stroke="#4d7ea8" stroke-width="7.4"/>',
    '  <circle cx="144" cy="111" r="7" fill="#f4dec2" stroke="#3a332c" stroke-width="4.2"/>',
    '  <circle cx="108" cy="102" r="15" fill="#f4dec2" stroke="#3a332c" stroke-width="5"/>',
    '  <path d="M 92 98 C 92 82 104 74 116 78 C 122 80 124 86 122 92 C 114 84 100 86 98 96 C 97 101 93 102 92 98 Z" fill="#5a4636" stroke="#3a332c" stroke-width="4"/>',
    '  <circle cx="114" cy="100" r="2.6" fill="#3a332c"/>',
    '  <path d="M 108 108 C 112 111 117 110 120 106" fill="none" stroke="#3a332c" stroke-width="3.2"/>',
    '  ' + sparkle(172, 64, 4.2),
    '  ' + sparkle(170, 142, 4),
    '  ' + sparkle(24, 96, 3.8),
    '</g>'
  ].join('');

  /* =========================================================
     落 — 艹＋洛（専用1枚絵）: 草の葉（艹）が舞い落ち、川（氵）と石（各）へ
     ========================================================= */
  var RAKU_SVG = [
    '<g stroke-linecap="round" stroke-linejoin="round">',
    '  <!-- 草の芽（艹） -->',
    '  <path d="M 70 45 C 68 34 68 26 72 18" fill="none" stroke="#3f7340" stroke-width="5"/>',
    '  <path d="M 70 44 C 58 40 50 32 46 22 C 58 22 68 28 74 38 Z" fill="#68a365" stroke="#3a332c" stroke-width="4.2"/>',
    '  <path d="M 70 36 C 80 30 90 26 100 26 C 94 36 84 42 72 44 Z" fill="#9ccf8a" stroke="#3a332c" stroke-width="4.2"/>',
    '  <path d="M 132 45 C 134 34 134 26 130 18" fill="none" stroke="#3f7340" stroke-width="5"/>',
    '  <path d="M 132 44 C 144 40 152 32 156 22 C 144 22 134 28 128 38 Z" fill="#68a365" stroke="#3a332c" stroke-width="4.2"/>',
    '  <path d="M 132 36 C 122 30 112 26 102 26 C 108 36 118 42 130 44 Z" fill="#9ccf8a" stroke="#3a332c" stroke-width="4.2"/>',
    '  <!-- 舞い落ちる葉 -->',
    '  <g transform="rotate(24 86 88)">',
    '    <path d="M 86 78 C 96 82 96 94 86 98 C 76 94 76 82 86 78 Z" fill="#e8b84b" stroke="#3a332c" stroke-width="4"/>',
    '    <path d="M 86 80 L 86 96" fill="none" stroke="#b58524" stroke-width="3"/>',
    '  </g>',
    '  <g transform="rotate(-20 104 112)">',
    '    <path d="M 104 102 C 114 106 114 118 104 122 C 94 118 94 106 104 102 Z" fill="#e36846" stroke="#3a332c" stroke-width="4"/>',
    '    <path d="M 104 104 L 104 120" fill="none" stroke="#9e3d25" stroke-width="3"/>',
    '  </g>',
    '  <path d="M 78 106 C 74 112 74 118 78 122 M 114 92 C 120 98 120 104 116 108" fill="none" stroke="#3a332c" stroke-width="3.2" stroke-dasharray="3 5"/>',
    '  <!-- 川の流れ（氵） -->',
    '  <path d="M 48 122 C 38 142 58 156 50 174" fill="none" stroke="#3a332c" stroke-width="15"/>',
    '  <path d="M 48 122 C 38 142 58 156 50 174" fill="none" stroke="#5fa8cc" stroke-width="8"/>',
    '  <path d="M 34 138 C 28 148 30 156 36 158 C 43 156 43 146 34 138 Z" fill="#bce2f2" stroke="#3a332c" stroke-width="3.6"/>',
    '  <ellipse cx="70" cy="168" rx="22" ry="9" fill="#bce2f2" stroke="#3a332c" stroke-width="4.2"/>',
    '  <path d="M 58 168 C 66 172 76 172 84 168" fill="none" stroke="#4d7ea8" stroke-width="3.2"/>',
    '  <!-- 石の水のみ場（各） -->',
    '  <ellipse cx="132" cy="162" rx="27" ry="15" fill="#8e9aa3" stroke="#3a332c" stroke-width="4.8"/>',
    '  <ellipse cx="132" cy="160" rx="16" ry="8.5" fill="#bce2f2" stroke="#3a332c" stroke-width="4"/>',
    '  <path d="M 124 160 C 129 164 136 164 141 160" fill="none" stroke="#4d7ea8" stroke-width="3.2"/>',
    '  <!-- 下りてくる足 -->',
    '  ' + footMark(132, 114, 0.48, 192, false),
    '  <path d="M 112 100 C 116 94 122 90 128 88 M 154 106 C 150 100 144 96 138 94" fill="none" stroke="#3a332c" stroke-width="3.6"/>',
    '  ' + sparkle(168, 112, 4.4),
    '  ' + sparkle(30, 96, 4),
    '  ' + sparkle(168, 44, 4),
    '</g>'
  ].join('');

  /* =========================================================
     路 — 金文「路」: 足（足）で石畳の道を歩き、道しるべ（各）へ
     ========================================================= */
  var RO_SVG = [
    '<g stroke-linecap="round" stroke-linejoin="round">',
    '  <!-- 曲がり道 -->',
    '  <path d="M 60 172 C 86 156 108 136 128 112 C 140 98 152 88 164 80" fill="none" stroke="#3a332c" stroke-width="21"/>',
    '  <path d="M 60 172 C 86 156 108 136 128 112 C 140 98 152 88 164 80" fill="none" stroke="#e7c98f" stroke-width="13"/>',
    '  <path d="M 60 172 C 86 156 108 136 128 112 C 140 98 152 88 164 80" fill="none" stroke="#fdfaf3" stroke-width="3.2" stroke-dasharray="6 9"/>',
    '  <!-- 足（足） -->',
    '  <path d="M 44 60 C 60 50 84 50 96 60 L 92 74 C 80 66 60 66 48 74 Z" fill="#68a365" stroke="#3a332c" stroke-width="4.8"/>',
    '  <path d="M 52 72 C 50 92 56 112 64 128 L 84 128 C 88 108 88 86 86 72 C 74 66 62 66 52 72 Z" fill="#f4dec2" stroke="#3a332c" stroke-width="4.8"/>',
    '  <path d="M 64 126 C 58 140 60 158 74 166 C 92 174 112 168 116 154 C 118 144 108 138 96 138 L 84 138 Z" fill="#f4dec2" stroke="#3a332c" stroke-width="4.8"/>',
    '  <path d="M 102 148 C 106 152 106 158 102 162 M 106 142 C 112 148 112 158 106 164" fill="none" stroke="#3a332c" stroke-width="3.4"/>',
    '  <path d="M 58 92 C 56 102 58 112 62 120" fill="none" stroke="#e8c9a4" stroke-width="4"/>',
    '  <!-- 道しるべの矢印（各） -->',
    '  <rect x="136" y="62" width="10" height="60" rx="5" fill="#9e6d43" stroke="#3a332c" stroke-width="4.4"/>',
    '  <path d="M 110 84 L 146 68 L 162 78 L 148 92 L 112 102 L 120 92 Z" fill="#e8b84b" stroke="#3a332c" stroke-width="4.6"/>',
    '  <path d="M 124 88 L 150 78 M 142 74 L 152 77 L 148 87" fill="none" stroke="#3a332c" stroke-width="3.6"/>',
    '  <!-- 道しるべの石（口） -->',
    '  <rect x="112" y="118" width="48" height="44" rx="16" fill="#e7c98f" stroke="#3a332c" stroke-width="4.8"/>',
    '  <rect x="124" y="130" width="24" height="20" rx="6" fill="#fdfaf3" stroke="#3a332c" stroke-width="3.8"/>',
    '  <path d="M 130 140 L 142 140" fill="none" stroke="#3a332c" stroke-width="3.2"/>',
    '  <!-- 草と足あと -->',
    '  <path d="M 42 176 C 40 168 44 160 48 156 C 52 164 52 172 50 176 Z" fill="#68a365" stroke="#3a332c" stroke-width="3.8"/>',
    '  <path d="M 166 168 C 164 160 168 152 172 148 C 176 158 176 164 174 168 Z" fill="#68a365" stroke="#3a332c" stroke-width="3.8"/>',
    '  ' + footMark(92, 148, 0.44, -28, false),
    '  ' + sparkle(166, 118, 4.2),
    '  ' + sparkle(30, 108, 4),
    '</g>'
  ].join('');

  /* =========================================================
     去 — 甲骨文「去」: 人が入れ物の上から立ち去っていく（大＋凵）
     ========================================================= */
  var KYO_SVG = [
    '<g stroke-linecap="round" stroke-linejoin="round">',
    '  <!-- 入れ物（凵） -->',
    '  <path d="M 82 146 C 82 172 90 182 100 182 C 110 182 118 172 118 146 L 106 146 C 106 162 104 168 100 168 C 96 168 94 162 94 146 Z" fill="#b07a4a" stroke="#3a332c" stroke-width="4.8"/>',
    '  <rect x="94" y="152" width="12" height="12" rx="3" fill="#fae39e" stroke="#3a332c" stroke-width="3.6"/>',
    '  <!-- 立ち去る人の足 -->',
    '  <path d="M 84 118 C 66 128 56 148 66 166" fill="none" stroke="#3a332c" stroke-width="16"/>',
    '  <path d="M 84 118 C 66 128 56 148 66 166" fill="none" stroke="#2d5478" stroke-width="8.6"/>',
    '  <ellipse cx="66" cy="172" rx="11" ry="6" fill="#5a4636" stroke="#3a332c" stroke-width="4"/>',
    '  <path d="M 116 118 C 134 128 144 148 134 166" fill="none" stroke="#3a332c" stroke-width="16"/>',
    '  <path d="M 116 118 C 134 128 144 148 134 166" fill="none" stroke="#2d5478" stroke-width="8.6"/>',
    '  <ellipse cx="134" cy="172" rx="11" ry="6" fill="#5a4636" stroke="#3a332c" stroke-width="4"/>',
    '  <!-- 腕をひろげる人（大） -->',
    '  <path d="M 78 72 C 64 78 54 86 46 96" fill="none" stroke="#3a332c" stroke-width="15"/>',
    '  <path d="M 78 72 C 64 78 54 86 46 96" fill="none" stroke="#4d7ea8" stroke-width="8"/>',
    '  <circle cx="44" cy="98" r="7" fill="#f4dec2" stroke="#3a332c" stroke-width="4.2"/>',
    '  <path d="M 122 72 C 136 78 146 86 154 96" fill="none" stroke="#3a332c" stroke-width="15"/>',
    '  <path d="M 122 72 C 136 78 146 86 154 96" fill="none" stroke="#4d7ea8" stroke-width="8"/>',
    '  <circle cx="156" cy="98" r="7" fill="#f4dec2" stroke="#3a332c" stroke-width="4.2"/>',
    '  <path d="M 74 68 C 86 60 114 60 126 68 C 130 84 128 104 124 120 L 76 120 C 72 104 70 84 74 68 Z" fill="#4d7ea8" stroke="#3a332c" stroke-width="5"/>',
    '  <path d="M 76 98 L 124 98" fill="none" stroke="#e8b84b" stroke-width="6"/>',
    '  <path d="M 88 66 L 100 84 L 112 66" fill="none" stroke="#fff6e8" stroke-width="4"/>',
    '  <circle cx="100" cy="46" r="16" fill="#f4dec2" stroke="#3a332c" stroke-width="5"/>',
    '  <path d="M 83 42 C 84 24 96 16 110 20 C 116 22 118 28 116 34 C 108 26 94 28 90 40 C 89 45 84 46 83 42 Z" fill="#5a4636" stroke="#3a332c" stroke-width="4"/>',
    '  <circle cx="94" cy="44" r="2.6" fill="#3a332c"/>',
    '  <circle cx="106" cy="44" r="2.6" fill="#3a332c"/>',
    '  <path d="M 95 52 C 99 55 103 55 106 52" fill="none" stroke="#3a332c" stroke-width="3.2"/>',
    '  <!-- 土けむり -->',
    '  <circle cx="160" cy="154" r="6" fill="#fff6e8" stroke="#3a332c" stroke-width="3.6"/>',
    '  <circle cx="170" cy="140" r="4.4" fill="#fff6e8" stroke="#3a332c" stroke-width="3.4"/>',
    '  <path d="M 36 176 C 34 168 38 160 42 156 C 46 164 46 172 44 176 Z" fill="#68a365" stroke="#3a332c" stroke-width="3.8"/>',
    '  ' + sparkle(34, 58, 4.4),
    '  ' + sparkle(166, 62, 4),
    '</g>'
  ].join('');

  /* =========================================================
     乗 — 甲骨文「乗」: 木の上に、手足をひろげてまたがる子（大＋木）
     ========================================================= */
  var JOU_SVG = [
    '<g stroke-linecap="round" stroke-linejoin="round">',
    '  <!-- 木（木） -->',
    '  <path d="M 92 96 L 92 164 C 92 174 108 174 108 164 L 108 96 Z" fill="#9e6d43" stroke="#3a332c" stroke-width="4.8"/>',
    '  <path d="M 92 160 C 76 164 64 170 54 176 M 108 160 C 124 164 136 170 146 176" fill="none" stroke="#3a332c" stroke-width="14"/>',
    '  <path d="M 92 160 C 76 164 64 170 54 176 M 108 160 C 124 164 136 170 146 176" fill="none" stroke="#9e6d43" stroke-width="7"/>',
    '  <path d="M 50 108 C 72 100 128 100 150 108" fill="none" stroke="#3a332c" stroke-width="14"/>',
    '  <path d="M 50 108 C 72 100 128 100 150 108" fill="none" stroke="#9e6d43" stroke-width="7"/>',
    '  <ellipse cx="42" cy="102" rx="12" ry="7" fill="#68a365" stroke="#3a332c" stroke-width="4" transform="rotate(-20 42 102)"/>',
    '  <ellipse cx="156" cy="104" rx="12" ry="7" fill="#68a365" stroke="#3a332c" stroke-width="4" transform="rotate(22 156 104)"/>',
    '  <ellipse cx="54" cy="118" rx="10" ry="6" fill="#9ccf8a" stroke="#3a332c" stroke-width="3.6" transform="rotate(20 54 118)"/>',
    '  <ellipse cx="146" cy="120" rx="10" ry="6" fill="#9ccf8a" stroke="#3a332c" stroke-width="3.6" transform="rotate(-20 146 120)"/>',
    '  <!-- またがる子（大） -->',
    '  <path d="M 86 70 C 72 64 60 60 50 58" fill="none" stroke="#3a332c" stroke-width="14"/>',
    '  <path d="M 86 70 C 72 64 60 60 50 58" fill="none" stroke="#4d7ea8" stroke-width="7.4"/>',
    '  <circle cx="48" cy="58" r="7" fill="#f4dec2" stroke="#3a332c" stroke-width="4.2"/>',
    '  <path d="M 114 70 C 128 64 140 60 150 58" fill="none" stroke="#3a332c" stroke-width="14"/>',
    '  <path d="M 114 70 C 128 64 140 60 150 58" fill="none" stroke="#4d7ea8" stroke-width="7.4"/>',
    '  <circle cx="152" cy="58" r="7" fill="#f4dec2" stroke="#3a332c" stroke-width="4.2"/>',
    '  <path d="M 82 98 C 76 102 72 106 72 112" fill="none" stroke="#3a332c" stroke-width="15"/>',
    '  <path d="M 82 98 C 76 102 72 106 72 112" fill="none" stroke="#2d5478" stroke-width="8"/>',
    '  <ellipse cx="74" cy="116" rx="11" ry="6" fill="#5a4636" stroke="#3a332c" stroke-width="4"/>',
    '  <path d="M 118 98 C 124 102 128 106 128 112" fill="none" stroke="#3a332c" stroke-width="15"/>',
    '  <path d="M 118 98 C 124 102 128 106 128 112" fill="none" stroke="#2d5478" stroke-width="8"/>',
    '  <ellipse cx="126" cy="116" rx="11" ry="6" fill="#5a4636" stroke="#3a332c" stroke-width="4"/>',
    '  <path d="M 82 66 C 90 58 110 58 118 66 C 122 78 120 92 116 102 L 84 102 C 80 92 78 78 82 66 Z" fill="#4d7ea8" stroke="#3a332c" stroke-width="5"/>',
    '  <path d="M 84 88 L 116 88" fill="none" stroke="#e8b84b" stroke-width="6"/>',
    '  <path d="M 92 64 L 100 78 L 108 64" fill="none" stroke="#fff6e8" stroke-width="4"/>',
    '  <circle cx="100" cy="42" r="15" fill="#f4dec2" stroke="#3a332c" stroke-width="5"/>',
    '  <path d="M 84 38 C 85 22 96 14 110 18 C 116 20 118 26 116 32 C 108 24 94 26 90 38 C 89 42 84 42 84 38 Z" fill="#5a4636" stroke="#3a332c" stroke-width="4"/>',
    '  <circle cx="94" cy="40" r="2.6" fill="#3a332c"/>',
    '  <circle cx="106" cy="40" r="2.6" fill="#3a332c"/>',
    '  <path d="M 95 48 C 99 51 103 51 106 48" fill="none" stroke="#3a332c" stroke-width="3.2"/>',
    '  <path d="M 30 178 C 28 170 32 162 36 158 C 40 166 40 174 38 178 Z" fill="#68a365" stroke="#3a332c" stroke-width="3.8"/>',
    '  <path d="M 166 178 C 164 170 168 162 172 158 C 176 166 176 174 174 178 Z" fill="#68a365" stroke="#3a332c" stroke-width="3.8"/>',
    '  ' + sparkle(34, 58, 4.4),
    '  ' + sparkle(168, 74, 4),
    '</g>'
  ].join('');

  /* =========================================================
     登 — 甲骨文「登」: 両足（癶）をふんばり、高い台（豆）にのぼる
     ========================================================= */
  var TOU_SVG = [
    '<g stroke-linecap="round" stroke-linejoin="round">',
    '  <!-- のぼる両足（癶） -->',
    '  ' + footMark(74, 50, 0.56, -30, false),
    '  ' + footMark(128, 48, 0.56, 32, true),
    '  <path d="M 60 78 C 64 82 70 84 76 84 M 128 80 C 134 82 140 80 144 76" fill="none" stroke="#3a332c" stroke-width="3.4"/>',
    '  <path d="M 100 62 L 100 74 M 96 68 L 100 63 L 104 68" fill="none" stroke="#3a332c" stroke-width="3.4"/>',
    '  <!-- 高い台（豆） -->',
    '  <rect x="68" y="82" width="64" height="12" rx="6" fill="#e8b84b" stroke="#3a332c" stroke-width="4.8"/>',
    '  <path d="M 70 94 C 70 122 84 134 100 134 C 116 134 130 122 130 94 Z" fill="#c98a52" stroke="#3a332c" stroke-width="4.8"/>',
    '  <path d="M 80 102 C 80 114 86 122 94 126" fill="none" stroke="#e8c9a4" stroke-width="4"/>',
    '  <path d="M 92 104 C 96 100 104 100 108 104" fill="none" stroke="#3a332c" stroke-width="3.6"/>',
    '  <rect x="93" y="132" width="14" height="30" rx="6" fill="#9e6d43" stroke="#3a332c" stroke-width="4.6"/>',
    '  <path d="M 100 162 C 80 162 62 168 54 180 L 76 180 C 82 172 92 168 100 168 C 108 168 118 172 124 180 L 146 180 C 138 168 120 162 100 162 Z" fill="#9e6d43" stroke="#3a332c" stroke-width="4.8"/>',
    '  <path d="M 88 140 L 112 140" fill="none" stroke="#e8b84b" stroke-width="4"/>',
    '  <!-- 草 -->',
    '  <path d="M 42 178 C 40 170 44 162 48 158 C 52 166 52 174 50 178 Z" fill="#68a365" stroke="#3a332c" stroke-width="3.8"/>',
    '  <path d="M 158 178 C 156 170 160 162 164 158 C 168 166 168 174 166 178 Z" fill="#68a365" stroke="#3a332c" stroke-width="3.8"/>',
    '  ' + sparkle(40, 104, 4.4),
    '  ' + sparkle(164, 112, 4),
    '  ' + sparkle(152, 48, 4),
    '</g>'
  ].join('');

  /* =========================================================
     発 — 甲骨文「発」: 両足（癶）でふんばり、弓（弓）から矢（矢）を放つ
     ========================================================= */
  var HATSU_SVG = [
    '<g stroke-linecap="round" stroke-linejoin="round">',
    '  <!-- 弓（弓） -->',
    '  <path d="M 48 76 C 74 46 126 46 152 76" fill="none" stroke="#3a332c" stroke-width="14"/>',
    '  <path d="M 48 76 C 74 46 126 46 152 76" fill="none" stroke="#9e6d43" stroke-width="8"/>',
    '  <path d="M 48 76 C 40 80 36 88 38 96 M 152 76 C 160 80 164 88 162 96" fill="none" stroke="#3a332c" stroke-width="11"/>',
    '  <path d="M 48 76 C 40 80 36 88 38 96 M 152 76 C 160 80 164 88 162 96" fill="none" stroke="#9e6d43" stroke-width="5.4"/>',
    '  <path d="M 48 76 L 152 76" fill="none" stroke="#3a332c" stroke-width="4"/>',
    '  <circle cx="48" cy="76" r="5.4" fill="#e8b84b" stroke="#3a332c" stroke-width="3.8"/>',
    '  <circle cx="152" cy="76" r="5.4" fill="#e8b84b" stroke="#3a332c" stroke-width="3.8"/>',
    '  <rect x="93" y="55" width="14" height="17" rx="5" fill="#e8b84b" stroke="#3a332c" stroke-width="4" transform="rotate(2 100 63)"/>',
    '  <!-- 放つ矢（矢） -->',
    '  <path d="M 100 94 L 100 32" fill="none" stroke="#3a332c" stroke-width="7.4"/>',
    '  <path d="M 100 92 L 100 34" fill="none" stroke="#c9965f" stroke-width="3.6"/>',
    '  <path d="M 100 16 L 89 38 L 100 32 L 111 38 Z" fill="#e8b84b" stroke="#3a332c" stroke-width="4.2"/>',
    '  <path d="M 100 88 L 85 100 L 93 105 L 100 97 L 107 105 L 115 100 Z" fill="#e88c8c" stroke="#3a332c" stroke-width="4"/>',
    '  <!-- ふんばる両足（癶） -->',
    '  <path d="M 86 132 C 94 128 106 128 114 132 L 112 146 L 88 146 Z" fill="#4d7ea8" stroke="#3a332c" stroke-width="4.8"/>',
    '  <path d="M 88 136 L 112 136" fill="none" stroke="#e8b84b" stroke-width="5.4"/>',
    '  <path d="M 90 144 C 80 152 72 162 68 170" fill="none" stroke="#3a332c" stroke-width="17"/>',
    '  <path d="M 90 144 C 80 152 72 162 68 170" fill="none" stroke="#2d5478" stroke-width="9"/>',
    '  <path d="M 110 144 C 120 152 128 162 132 170" fill="none" stroke="#3a332c" stroke-width="17"/>',
    '  <path d="M 110 144 C 120 152 128 162 132 170" fill="none" stroke="#2d5478" stroke-width="9"/>',
    '  <ellipse cx="65" cy="174" rx="13" ry="7" fill="#5a4636" stroke="#3a332c" stroke-width="4.2"/>',
    '  <ellipse cx="135" cy="174" rx="13" ry="7" fill="#5a4636" stroke="#3a332c" stroke-width="4.2"/>',
    '  <ellipse cx="100" cy="180" rx="46" ry="3.2" fill="#e7c98f" stroke="#3a332c" stroke-width="3.4"/>',
    '  <path d="M 42 146 L 28 140 M 44 158 L 30 158 M 158 146 L 172 140 M 156 158 L 170 158" fill="none" stroke="#3a332c" stroke-width="4.2"/>',
    '  <!-- 空を切る風 -->',
    '  <path d="M 72 26 C 80 20 90 18 98 18 M 128 26 C 120 20 110 18 102 18" fill="none" stroke="#3a332c" stroke-width="3.6"/>',
    '  ' + sparkle(160, 48, 4.4),
    '  ' + sparkle(38, 72, 4),
    '  ' + sparkle(166, 102, 4),
    '</g>'
  ].join('');

  /* =========================================================
     旅 — 甲骨文「旅」: なびく旗（㫃）の下を、隊を組んだ人々（从）が進む
     ========================================================= */
  var RYO_SVG = [
    '<g stroke-linecap="round" stroke-linejoin="round">',
    '  <!-- 旗ざおと旗（㫃） -->',
    '  <path d="M 68 170 C 66 132 66 78 68 28" fill="none" stroke="#3a332c" stroke-width="13"/>',
    '  <path d="M 68 170 C 66 132 66 78 68 28" fill="none" stroke="#9e6d43" stroke-width="6.6"/>',
    '  <circle cx="68" cy="21" r="6" fill="#e8b84b" stroke="#3a332c" stroke-width="4"/>',
    '  <path d="M 70 32 C 96 26 120 34 140 52 C 128 58 126 66 138 74 C 112 76 88 70 70 74 Z" fill="#e88c8c" stroke="#3a332c" stroke-width="4.8"/>',
    '  <path d="M 78 38 C 96 34 114 40 128 52" fill="none" stroke="#fae39e" stroke-width="4"/>',
    '  <circle cx="102" cy="54" r="8" fill="#fdfaf3" stroke="#3a332c" stroke-width="3.6"/>',
    '  <path d="M 72 78 C 96 74 116 80 132 92 L 126 100 C 110 88 90 84 72 88 Z" fill="#e8b84b" stroke="#3a332c" stroke-width="4.4"/>',
    '  <!-- 並んで進む人々（从） -->',
    '  <ellipse cx="108" cy="178" rx="38" ry="5" fill="#e7c98f" stroke="#3a332c" stroke-width="4"/>',
    '  <!-- 後ろの人（桃） -->',
    '  <path d="M 124 166 C 122 172 124 176 128 176" fill="none" stroke="#3a332c" stroke-width="14"/>',
    '  <path d="M 124 166 C 122 172 124 176 128 176" fill="none" stroke="#e07a95" stroke-width="8"/>',
    '  <ellipse cx="130" cy="177" rx="10" ry="5.4" fill="#5a4636" stroke="#3a332c" stroke-width="3.8"/>',
    '  <path d="M 136 166 C 140 170 142 174 142 177" fill="none" stroke="#3a332c" stroke-width="14"/>',
    '  <path d="M 136 166 C 140 170 142 174 142 177" fill="none" stroke="#e07a95" stroke-width="8"/>',
    '  <ellipse cx="143" cy="178" rx="9" ry="5" fill="#5a4636" stroke="#3a332c" stroke-width="3.8"/>',
    '  <path d="M 118 138 C 124 132 136 132 142 138 C 144 150 142 160 140 168 L 120 168 C 118 158 116 148 118 138 Z" fill="#f4a6b8" stroke="#3a332c" stroke-width="4.6"/>',
    '  <path d="M 118 154 L 142 156" fill="none" stroke="#e8b84b" stroke-width="5"/>',
    '  <path d="M 120 142 C 114 136 108 136 104 140" fill="none" stroke="#3a332c" stroke-width="12"/>',
    '  <path d="M 120 142 C 114 136 108 136 104 140" fill="none" stroke="#f4a6b8" stroke-width="6.4"/>',
    '  <circle cx="102" cy="141" r="6" fill="#f4dec2" stroke="#3a332c" stroke-width="4"/>',
    '  <circle cx="130" cy="120" r="12" fill="#f4dec2" stroke="#3a332c" stroke-width="4.6"/>',
    '  <path d="M 118 116 C 118 104 128 98 138 100 C 144 102 146 108 144 112 L 136 110 C 132 108 128 110 126 116 Z" fill="#5a4636" stroke="#3a332c" stroke-width="3.8"/>',
    '  <path d="M 126 114 L 146 112" fill="none" stroke="#68a365" stroke-width="4.6"/>',
    '  <circle cx="134" cy="120" r="2.2" fill="#3a332c"/>',
    '  <!-- 先頭の人（藍） -->',
    '  <path d="M 92 170 C 90 176 94 180 98 180" fill="none" stroke="#3a332c" stroke-width="15"/>',
    '  <path d="M 92 170 C 90 176 94 180 98 180" fill="none" stroke="#2d5478" stroke-width="8.4"/>',
    '  <ellipse cx="101" cy="180" rx="10" ry="5.6" fill="#5a4636" stroke="#3a332c" stroke-width="3.8"/>',
    '  <path d="M 108 170 C 112 174 114 178 114 180" fill="none" stroke="#3a332c" stroke-width="15"/>',
    '  <path d="M 108 170 C 112 174 114 178 114 180" fill="none" stroke="#2d5478" stroke-width="8.4"/>',
    '  <ellipse cx="115" cy="180" rx="9" ry="5" fill="#5a4636" stroke="#3a332c" stroke-width="3.8"/>',
    '  <path d="M 86 140 C 92 132 104 132 110 140 C 112 152 110 164 108 172 L 88 172 C 86 162 84 150 86 140 Z" fill="#4d7ea8" stroke="#3a332c" stroke-width="4.8"/>',
    '  <path d="M 86 156 L 110 158" fill="none" stroke="#e8b84b" stroke-width="5.4"/>',
    '  <path d="M 88 144 C 82 138 76 138 72 142" fill="none" stroke="#3a332c" stroke-width="13"/>',
    '  <path d="M 88 144 C 82 138 76 138 72 142" fill="none" stroke="#4d7ea8" stroke-width="6.8"/>',
    '  <circle cx="70" cy="143" r="6.4" fill="#f4dec2" stroke="#3a332c" stroke-width="4"/>',
    '  <circle cx="98" cy="120" r="13" fill="#f4dec2" stroke="#3a332c" stroke-width="4.8"/>',
    '  <path d="M 85 116 C 85 102 96 96 106 98 C 112 100 114 106 112 110 L 104 108 C 99 106 95 108 93 114 Z" fill="#5a4636" stroke="#3a332c" stroke-width="4"/>',
    '  <path d="M 94 112 L 114 110" fill="none" stroke="#68a365" stroke-width="5"/>',
    '  <circle cx="102" cy="120" r="2.4" fill="#3a332c"/>',
    '  <path d="M 96 128 C 100 131 104 131 108 128" fill="none" stroke="#3a332c" stroke-width="3.2"/>',
    '  <!-- 足あと -->',
    '  ' + footMark(60, 152, 0.4, -30, false),
    '  <circle cx="148" cy="166" r="5" fill="#fff6e8" stroke="#3a332c" stroke-width="3.2"/>',
    '  ' + sparkle(152, 40, 4.2),
    '  ' + sparkle(36, 82, 4),
    '</g>'
  ].join('');

  /* =========================================================
     向 — 甲骨文「向」: 屋根の下に、大きく窓を開けた家
     ========================================================= */
  var KOU_SVG = [
    '<g stroke-linecap="round" stroke-linejoin="round">',
    '  <!-- 家の壁 -->',
    '  <rect x="52" y="86" width="96" height="88" rx="5" fill="#f7e9cf" stroke="#3a332c" stroke-width="5"/>',
    '  <!-- とんがり屋根 -->',
    '  <path d="M 100 24 C 116 44 140 58 164 72 L 156 88 L 44 88 L 36 72 C 60 58 84 44 100 24 Z" fill="#b07a4a" stroke="#3a332c" stroke-width="5"/>',
    '  <path d="M 70 62 C 82 50 92 42 100 34 C 108 42 118 50 130 62" fill="none" stroke="#e8c9a4" stroke-width="4"/>',
    '  <path d="M 56 76 C 70 68 82 62 92 56 M 144 76 C 130 68 118 62 108 56" fill="none" stroke="#6b4527" stroke-width="3.6"/>',
    '  <!-- 大きく開いた窓 -->',
    '  <path d="M 74 158 L 74 116 C 74 94 126 94 126 116 L 126 158 Z" fill="#fae39e" stroke="#3a332c" stroke-width="5"/>',
    '  <path d="M 84 152 L 84 120 C 84 106 116 106 116 120 L 116 152 Z" fill="#e8b84b" stroke="#3a332c" stroke-width="3.8"/>',
    '  <path d="M 100 98 L 100 158 M 74 128 L 126 128" fill="none" stroke="#3a332c" stroke-width="4.2"/>',
    '  <path d="M 88 124 C 88 114 96 110 100 110 C 104 110 112 114 112 124" fill="none" stroke="#fff6e8" stroke-width="3.2"/>',
    '  <rect x="64" y="156" width="72" height="11" rx="5.5" fill="#9e6d43" stroke="#3a332c" stroke-width="4.6"/>',
    '  <!-- 窓辺のカーテン -->',
    '  <path d="M 74 116 C 84 118 88 130 86 142 L 74 142 Z" fill="#f4a6b8" stroke="#3a332c" stroke-width="3.8"/>',
    '  <path d="M 126 116 C 116 118 112 130 114 142 L 126 142 Z" fill="#f4a6b8" stroke="#3a332c" stroke-width="3.8"/>',
    '  <!-- 土台と草花 -->',
    '  <path d="M 34 176 C 70 170 130 170 166 176" fill="none" stroke="#e7c98f" stroke-width="8"/>',
    '  <path d="M 38 178 C 36 170 40 162 44 158 C 48 166 48 174 46 178 Z" fill="#68a365" stroke="#3a332c" stroke-width="3.8"/>',
    '  <circle cx="164" cy="168" r="6" fill="#fae39e" stroke="#3a332c" stroke-width="3.4"/>',
    '  <circle cx="164" cy="168" r="2.2" fill="#e36846"/>',
    '  ' + sparkle(28, 96, 4.4),
    '  ' + sparkle(172, 56, 4.2),
    '  ' + sparkle(168, 124, 3.8),
    '</g>'
  ].join('');

  window.APP17_V2_ITEMS.push(
    /* 運（辶＋軍） */
    {
      char: '運',
      mode: 'phono',
      components: [
        { glyph: '辶', label: 'みち（辶）' },
        { glyph: '軍', label: 'ウン（音）' }
      ],
      illustrationSvg: UN_SVG
    },
    /* 泳（氵＋永・部品合成） */
    {
      char: '泳',
      mode: 'phono',
      components: [
        { glyph: '氵', label: 'みず（氵）' },
        { glyph: '永', label: 'エイ（音）' }
      ],
      illustrationParts: [
        { part: '氵', box: { x: 18, y: 20, w: 62, h: 162 }, preserveAspectRatio: 'none' },
        { part: '永', box: { x: 78, y: 12, w: 106, h: 176 }, preserveAspectRatio: 'none' }
      ]
    },
    /* 駅（馬＋尺） */
    {
      char: '駅',
      mode: 'phono',
      components: [
        { glyph: '馬', label: 'うま（馬）' },
        { glyph: '尺', label: 'エキ（音）' }
      ],
      illustrationSvg: EKI_SVG
    },
    /* 起（走＋己） */
    {
      char: '起',
      mode: 'phono',
      components: [
        { glyph: '走', label: 'はしる（走）' },
        { glyph: '己', label: 'キ（音）' }
      ],
      illustrationSvg: OKI_SVG
    },
    /* 消（氵＋肖） */
    {
      char: '消',
      mode: 'phono',
      components: [
        { glyph: '氵', label: 'みず（氵）' },
        { glyph: '肖', label: 'ショウ（音）' }
      ],
      illustrationSvg: SHOU_SVG
    },
    /* 進（辶＋隹） */
    {
      char: '進',
      mode: 'phono',
      components: [
        { glyph: '辶', label: 'みち（辶）' },
        { glyph: '隹', label: 'シン（音）' }
      ],
      illustrationSvg: SHIN_SVG
    },
    /* 速（辶＋束） */
    {
      char: '速',
      mode: 'phono',
      components: [
        { glyph: '辶', label: 'みち（辶）' },
        { glyph: '束', label: 'ソク（音）' }
      ],
      illustrationSvg: SOKU_SVG
    },
    /* 待（彳＋寺・部品合成） */
    {
      char: '待',
      mode: 'phono',
      components: [
        { glyph: '彳', label: 'みち（彳）' },
        { glyph: '寺', label: 'タイ（音）' }
      ],
      illustrationParts: [
        { part: '彳', box: { x: 6, y: 16, w: 64, h: 168 }, preserveAspectRatio: 'none' },
        { part: '寺', box: { x: 74, y: 14, w: 118, h: 172 }, preserveAspectRatio: 'none' }
      ]
    },
    /* 追（辶＋𠂤） */
    {
      char: '追',
      mode: 'phono',
      components: [
        { glyph: '辶', label: 'みち（辶）' },
        { glyph: '𠂤', label: 'ツイ（音）' }
      ],
      illustrationSvg: TSUI_SVG
    },
    /* 転（車＋云） */
    {
      char: '転',
      mode: 'phono',
      components: [
        { glyph: '車', label: 'くるま（車）' },
        { glyph: '云', label: 'テン（音）' }
      ],
      illustrationSvg: TEN_SVG
    },
    /* 動（力＋重） */
    {
      char: '動',
      mode: 'phono',
      components: [
        { glyph: '力', label: 'ちから（力）' },
        { glyph: '重', label: 'ドウ（音）' }
      ],
      illustrationSvg: DOU_SVG
    },
    /* 配（酉＋己） */
    {
      char: '配',
      mode: 'phono',
      components: [
        { glyph: '酉', label: 'さけだる（酉）' },
        { glyph: '己', label: 'ハイ（音）' }
      ],
      illustrationSvg: HAI_SVG
    },
    /* 返（辶＋反） */
    {
      char: '返',
      mode: 'phono',
      components: [
        { glyph: '辶', label: 'みち（辶）' },
        { glyph: '反', label: 'ヘン（音）' }
      ],
      illustrationSvg: HEN_SVG
    },
    /* 放（攵＋方） */
    {
      char: '放',
      mode: 'phono',
      components: [
        { glyph: '攵', label: 'てでうつ（攵）' },
        { glyph: '方', label: 'ホウ（音）' }
      ],
      illustrationSvg: HOU_SVG
    },
    /* 遊（辶＋斿） */
    {
      char: '遊',
      mode: 'phono',
      components: [
        { glyph: '辶', label: 'みち（辶）' },
        { glyph: '斿', label: 'ユウ（音）' }
      ],
      illustrationSvg: YUU_SVG
    },
    /* 落（艹＋洛） */
    {
      char: '落',
      mode: 'phono',
      components: [
        { glyph: '艹', label: 'くさ（艹）' },
        { glyph: '洛', label: 'ラク（音）' }
      ],
      illustrationSvg: RAKU_SVG
    },
    /* 路（足＋各） */
    {
      char: '路',
      mode: 'phono',
      components: [
        { glyph: '足', label: 'あし（足）' },
        { glyph: '各', label: 'ロ（音）' }
      ],
      illustrationSvg: RO_SVG
    },
    /* 去（大＋凵） */
    {
      char: '去',
      mode: 'ideograph',
      components: [
        { glyph: '大', label: '立つ人（大）' },
        { glyph: '凵', label: '立ち去る場所（凵）' }
      ],
      illustrationSvg: KYO_SVG
    },
    /* 乗（大＋木） */
    {
      char: '乗',
      mode: 'ideograph',
      components: [
        { glyph: '大', label: '手足をひろげる人（大）' },
        { glyph: '木', label: 'き（木）' }
      ],
      illustrationSvg: JOU_SVG
    },
    /* 送（辶＋八＋天・部品合成） */
    {
      char: '送',
      mode: 'ideograph',
      components: [
        { glyph: '辶', label: 'みち（辶）' },
        { glyph: '八', label: '両手（八）' },
        { glyph: '天', label: '差し出す人（天）' }
      ],
      illustrationParts: [
        { part: '辶', box: { x: 4, y: 26, w: 190, h: 168 }, preserveAspectRatio: 'none' },
        { part: '八', box: { x: 78, y: 10, w: 64, h: 44 }, preserveAspectRatio: 'none' },
        { part: '天', box: { x: 56, y: 48, w: 102, h: 112 }, preserveAspectRatio: 'none' }
      ]
    },
    /* 登（癶＋豆） */
    {
      char: '登',
      mode: 'ideograph',
      components: [
        { glyph: '癶', label: '両足（癶）' },
        { glyph: '豆', label: '高い台（豆）' }
      ],
      illustrationSvg: TOU_SVG
    },
    /* 発（癶＋弓＋矢） */
    {
      char: '発',
      mode: 'ideograph',
      components: [
        { glyph: '癶', label: 'ふんばる両足（癶）' },
        { glyph: '弓', label: 'ゆみ（弓）' },
        { glyph: '矢', label: 'や（矢）' }
      ],
      illustrationSvg: HATSU_SVG
    },
    /* 旅（㫃＋从） */
    {
      char: '旅',
      mode: 'ideograph',
      components: [
        { glyph: '㫃', label: 'なびく旗（㫃）' },
        { glyph: '从', label: '隊を組む人々（从）' }
      ],
      illustrationSvg: RYO_SVG
    },
    /* 向（屋根と窓） */
    {
      char: '向',
      mode: 'pictograph',
      illustrationSvg: KOU_SVG
    }
  );
})();
