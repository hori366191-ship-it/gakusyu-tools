/* app17 v2 小2 うごき・はたらき・やりとり（バッチ 2-5: 26字）
 * 象形: 行・止・来・用・交・回
 * 会意: 走・歩・帰・後・前・引・分・売・買・合・会
 * 形声: 道・通・遠・近・週・切・作・活・当
 *   （道・遠・近・活・切・分 は共通パーツ合成＋部品古文字、交 は共通パーツ再利用、
 *     他は専用1枚絵）
 * 各字の最古古文字（甲骨文・金文・小篆・大篆・部品古文字）の姿勢・重心・シルエットに一致させた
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
     行 — 甲骨文「行」: 十字路の四つの角（スリムな縦長の交差点）
     ========================================================= */
  var IKO_SVG = [
    '<g stroke-linecap="round" stroke-linejoin="round">',
    '<!-- 十字路の四つ角（左上）: 白い点線の歩道 -->',
    '<path d="M 90 34 C 90 52 76 68 56 84" fill="none" stroke="#3a332c" stroke-width="15.5"/>',
    '<path d="M 90 34 C 90 52 76 68 56 84" fill="none" stroke="#b9b3a7" stroke-width="9"/>',
    '<path d="M 86 46 C 82 58 72 68 64 76" fill="none" stroke="#fdf3dc" stroke-width="2.8" stroke-dasharray="5 7"/>',
    '<!-- 十字路の四つ角（右上） -->',
    '<path d="M 108 34 C 108 52 122 66 142 82" fill="none" stroke="#3a332c" stroke-width="15.5"/>',
    '<path d="M 108 34 C 108 52 122 66 142 82" fill="none" stroke="#b9b3a7" stroke-width="9"/>',
    '<path d="M 112 46 C 118 56 126 66 136 74" fill="none" stroke="#fdf3dc" stroke-width="2.8" stroke-dasharray="5 7"/>',
    '<!-- 十字路の四つ角（左下） -->',
    '<path d="M 56 122 L 80 102 C 87 97 90 102 90 114 L 90 160" fill="none" stroke="#3a332c" stroke-width="15.5"/>',
    '<path d="M 56 122 L 80 102 C 87 97 90 102 90 114 L 90 160" fill="none" stroke="#b9b3a7" stroke-width="9"/>',
    '<path d="M 66 116 L 82 104 M 90 124 L 90 154" fill="none" stroke="#fdf3dc" stroke-width="2.8" stroke-dasharray="5 7"/>',
    '<!-- 十字路の四つ角（右下） -->',
    '<path d="M 114 168 L 115 104 C 124 106 134 110 144 115" fill="none" stroke="#3a332c" stroke-width="15.5"/>',
    '<path d="M 114 168 L 115 104 C 124 106 134 110 144 115" fill="none" stroke="#b9b3a7" stroke-width="9"/>',
    '<path d="M 114 118 L 114 158 M 120 110 L 136 115" fill="none" stroke="#fdf3dc" stroke-width="2.8" stroke-dasharray="5 7"/>',
    '<!-- 角の小さな植え込み（みどり） -->',
    '<path d="M 72 54 C 76 48 84 48 86 54 C 82 59 76 59 72 54 Z" fill="#8cb85f" stroke="#3a332c" stroke-width="3"/>',
    '<path d="M 116 50 C 120 44 128 44 131 50 C 127 55 120 55 116 50 Z" fill="#8cb85f" stroke="#3a332c" stroke-width="3"/>',
    '<path d="M 100 130 C 104 124 112 124 115 130 C 111 135 104 135 100 130 Z" fill="#8cb85f" stroke="#3a332c" stroke-width="3"/>',
    '<!-- 横断歩道の白いたんざく（十字路のまんなか） -->',
    '<path d="M 96 70 L 102 70 M 96 146 L 102 146 M 70 94 L 70 104 M 132 96 L 132 106" fill="none" stroke="#fdf3dc" stroke-width="4.6"/>',
    '<!-- きらめき -->',
    '<path d="M 140 128 L 142 133 L 147 135 L 142 137 L 140 142 L 138 137 L 133 135 L 138 133 Z" fill="#fae39e"/>',
    '</g>'
  ].join('');

  /* =========================================================
     走 — 甲骨文「走」: 両腕を振って走る人と足あと
     ========================================================= */
  var HASHIRU_SVG = [
    '<g stroke-linecap="round" stroke-linejoin="round">',
    '  <!-- 走る人の影 -->',
    '  <ellipse cx="100" cy="184" rx="38" ry="5" fill="#e7c98f" stroke="#3a332c" stroke-width="4"/>',
    '  <!-- 後ろに流れる腕（左） -->',
    '  <path d="M 84 66 Q 60 52 42 60" fill="none" stroke="#3a332c" stroke-width="15"/>',
    '  <path d="M 84 66 Q 60 52 42 60" fill="none" stroke="#4d7ea8" stroke-width="8"/>',
    '  <circle cx="40" cy="61" r="8" fill="#f4dec2" stroke="#3a332c" stroke-width="4.4"/>',
    '  <!-- 胴と服 -->',
    '  <path d="M 82 52 C 74 60 70 78 78 98 L 86 114 L 114 114 L 122 94 C 128 78 126 60 118 52 C 110 60 90 60 82 52 Z" fill="#4d7ea8" stroke="#3a332c" stroke-width="5"/>',
    '  <path d="M 86 104 L 114 104" fill="none" stroke="#fae39e" stroke-width="4.4"/>',
    '  <!-- 振り上げた腕（右） -->',
    '  <path d="M 118 64 Q 144 68 158 86" fill="none" stroke="#3a332c" stroke-width="15"/>',
    '  <path d="M 118 64 Q 144 68 158 86" fill="none" stroke="#4d7ea8" stroke-width="8"/>',
    '  <circle cx="161" cy="89" r="8" fill="#f4dec2" stroke="#3a332c" stroke-width="4.4"/>',
    '  <!-- 頭と髪 -->',
    '  <circle cx="100" cy="36" r="17" fill="#f4dec2" stroke="#3a332c" stroke-width="5"/>',
    '  <path d="M 84 31 C 88 14 112 12 118 28 C 110 19 96 20 86 35 Z" fill="#6b4f3a" stroke="#3a332c" stroke-width="4.2"/>',
    '  <circle cx="93" cy="38" r="2.6" fill="#3a332c"/>',
    '  <circle cx="107" cy="38" r="2.6" fill="#3a332c"/>',
    '  <path d="M 95 45 Q 100 49 105 45" fill="none" stroke="#3a332c" stroke-width="3.4"/>',
    '  <circle cx="88" cy="43" r="3.4" fill="#f4a6b8" opacity="0.75"/>',
    '  <circle cx="112" cy="43" r="3.4" fill="#f4a6b8" opacity="0.75"/>',
    '  <!-- 前へ踏み出す脚（左） -->',
    '  <path d="M 90 112 Q 78 136 62 156" fill="none" stroke="#3a332c" stroke-width="17"/>',
    '  <path d="M 90 112 Q 78 136 62 156" fill="none" stroke="#4d7ea8" stroke-width="9"/>',
    '  <ellipse cx="54" cy="163" rx="14" ry="9" fill="#e88c8c" stroke="#3a332c" stroke-width="4.6"/>',
    '  <!-- 蹴り上げる脚（右） -->',
    '  <path d="M 112 112 Q 126 140 142 160" fill="none" stroke="#3a332c" stroke-width="17"/>',
    '  <path d="M 112 112 Q 126 140 142 160" fill="none" stroke="#4d7ea8" stroke-width="9"/>',
    '  <ellipse cx="150" cy="166" rx="14" ry="9" fill="#e88c8c" stroke="#3a332c" stroke-width="4.6"/>',
    '  <!-- 走った後の足あと -->',
    '  <ellipse cx="100" cy="176" rx="7" ry="4.6" fill="#f4dec2" stroke="#3a332c" stroke-width="3.2"/>',
    '  <circle cx="92" cy="175" r="2.2" fill="#f4dec2" stroke="#3a332c" stroke-width="2.6"/>',
    '  <circle cx="98" cy="172" r="2.2" fill="#f4dec2" stroke="#3a332c" stroke-width="2.6"/>',
    '  <circle cx="104" cy="172" r="2.2" fill="#f4dec2" stroke="#3a332c" stroke-width="2.6"/>',
    '  <!-- スピード線 -->',
    '  <path d="M 22 78 L 34 74 M 18 98 L 32 96" fill="none" stroke="#3a332c" stroke-width="4"/>',
    '  ' + sparkle(170, 44, 5),
    '</g>'
  ].join('');

  /* 足あと（歩の左右交互の足跡用） */
  function footPrint(cx, cy, rot, flip) {
    var s = flip ? -1 : 1;
    var p = [];
    p.push('<g transform="translate(' + cx + ' ' + cy + ') rotate(' + rot + ') scale(' + s + ' 1)">');
    p.push('<path d="M -12 34 C -22 22 -24 6 -18 -10 C -12 -24 4 -30 12 -20 C 20 -10 18 8 14 22 C 12 32 12 38 6 42 C 0 46 -8 42 -12 34 Z" fill="#f4dec2" stroke="#3a332c" stroke-width="4.6"/>');
    p.push('<ellipse cx="-14" cy="-34" rx="7" ry="9" fill="#f4dec2" stroke="#3a332c" stroke-width="4"/>');
    p.push('<ellipse cx="-1" cy="-40" rx="5.5" ry="7.5" fill="#f4dec2" stroke="#3a332c" stroke-width="4"/>');
    p.push('<ellipse cx="9" cy="-38" rx="5" ry="7" fill="#f4dec2" stroke="#3a332c" stroke-width="4"/>');
    p.push('<ellipse cx="17" cy="-32" rx="4.5" ry="6.5" fill="#f4dec2" stroke="#3a332c" stroke-width="4"/>');
    p.push('<ellipse cx="23" cy="-24" rx="4" ry="6" fill="#f4dec2" stroke="#3a332c" stroke-width="4"/>');
    p.push('<path d="M -6 4 C 0 14 2 26 -2 36" fill="none" stroke="#d9b48f" stroke-width="3.4"/>');
    p.push('</g>');
    return p.join('');
  }

  /* =========================================================
     歩 — 金文「歩」: 左右の足あとを交互に並べて歩く
     ========================================================= */
  var AYUMU_SVG = [
    '<g stroke-linecap="round" stroke-linejoin="round">',
    '  <!-- 歩いた道すじ -->',
    '  <path d="M 56 180 C 42 140 46 96 72 62 C 92 36 118 26 138 20" fill="none" stroke="#e7c98f" stroke-width="16"/>',
    '  <path d="M 56 180 C 42 140 46 96 72 62 C 92 36 118 26 138 20" fill="none" stroke="#3a332c" stroke-width="4" stroke-dasharray="2 14"/>',
    '  <!-- 左足あと（上） -->',
    footPrint(84, 72, -12, false),
    '  <!-- 右足あと（下） -->',
    footPrint(120, 142, 10, true),
    '  <!-- 交互のリズムを示す小さな足あと -->',
    '  <ellipse cx="150" cy="52" rx="5" ry="3.6" fill="#f4dec2" stroke="#3a332c" stroke-width="3"/>',
    '  <ellipse cx="44" cy="118" rx="5" ry="3.6" fill="#f4dec2" stroke="#3a332c" stroke-width="3"/>',
    '  ' + sparkle(164, 108, 4.4),
    '  ' + sparkle(30, 48, 4),
    '</g>'
  ].join('');

  /* =========================================================
     止 — 甲骨文「止」: 足の裏と五本の指先を写し取った足あと
     ========================================================= */
  var TOMARU_SVG = [
    '<g stroke-linecap="round" stroke-linejoin="round">',
    '  <!-- 足の裏 -->',
    '  <path d="M 84 184 C 66 170 60 144 68 114 C 74 86 78 54 90 44 C 104 34 122 44 121 68 C 120 92 108 108 108 132 C 108 154 108 174 98 186 C 92 190 88 188 84 184 Z" fill="#f4dec2" stroke="#3a332c" stroke-width="5"/>',
    '  <!-- 土ふまずのくぼみ -->',
    '  <path d="M 88 82 C 82 102 80 126 86 150 C 90 162 94 170 96 176" fill="none" stroke="#d9b48f" stroke-width="4"/>',
    '  <path d="M 92 164 C 86 164 82 168 82 173 C 88 174 92 171 94 168" fill="#f4a6b8" opacity="0.6"/>',
    '  <!-- 五本の指先 -->',
    '  <ellipse cx="108" cy="30" rx="10.5" ry="14" fill="#f4dec2" stroke="#3a332c" stroke-width="4.8"/>',
    '  <ellipse cx="90" cy="22" rx="8" ry="11" fill="#f4dec2" stroke="#3a332c" stroke-width="4.6"/>',
    '  <ellipse cx="75" cy="26" rx="6.6" ry="9" fill="#f4dec2" stroke="#3a332c" stroke-width="4.4"/>',
    '  <ellipse cx="62" cy="34" rx="5.6" ry="7.6" fill="#f4dec2" stroke="#3a332c" stroke-width="4.2"/>',
    '  <ellipse cx="53" cy="45" rx="5" ry="6.6" fill="#f4dec2" stroke="#3a332c" stroke-width="4.2"/>',
    '  <!-- 指のつけ根のしわ -->',
    '  <path d="M 92 44 Q 100 48 108 44" fill="none" stroke="#3a332c" stroke-width="3.2"/>',
    '  ' + sparkle(158, 70, 4.4),
    '  ' + sparkle(42, 96, 4),
    '</g>'
  ].join('');

  /* =========================================================
     通 — 部品古文字「辶＋甬」: 十字路を行く小道と鐘の形の「甬」
     ========================================================= */
  var TOORU_SVG = [
    '<g stroke-linecap="round" stroke-linejoin="round">',
    '  <!-- 辶: 左をくねって下を回る小道（box x6 y24 w188 h168 に一致） -->',
    '  <path d="M 32 36 Q 16 50 30 64 Q 44 76 24 88" fill="none" stroke="#3a332c" stroke-width="19"/>',
    '  <path d="M 32 36 Q 16 50 30 64 Q 44 76 24 88" fill="none" stroke="#e7c98f" stroke-width="10"/>',
    '  <path d="M 20 122 Q 18 166 76 178 Q 126 186 182 170" fill="none" stroke="#3a332c" stroke-width="20"/>',
    '  <path d="M 20 122 Q 18 166 76 178 Q 126 186 182 170" fill="none" stroke="#e7c98f" stroke-width="11"/>',
    '  <!-- 甬: 取っ手付きの鐘（box x58 y14 w90 h128 に一致） -->',
    '  <path d="M 88 54 C 76 38 78 20 88 16 C 96 26 96 40 98 54 Z" fill="#e8b84b" stroke="#3a332c" stroke-width="4.6"/>',
    '  <path d="M 114 54 C 126 38 124 20 114 16 C 106 26 106 40 104 54 Z" fill="#e8b84b" stroke="#3a332c" stroke-width="4.6"/>',
    '  <rect x="74" y="50" width="54" height="14" rx="7" fill="#fae39e" stroke="#3a332c" stroke-width="4.6"/>',
    '  <path d="M 74 66 L 128 66 C 134 94 132 118 124 134 L 78 134 C 70 118 68 94 74 66 Z" fill="#e8b84b" stroke="#3a332c" stroke-width="5"/>',
    '  <path d="M 82 74 C 80 94 80 112 84 126" fill="none" stroke="#fae39e" stroke-width="4"/>',
    '  <path d="M 74 90 Q 101 97 128 90" fill="none" stroke="#3a332c" stroke-width="4"/>',
    '  <path d="M 72 110 Q 101 117 130 110" fill="none" stroke="#3a332c" stroke-width="4"/>',
    '  <circle cx="101" cy="134" r="9" fill="#e88c8c" stroke="#3a332c" stroke-width="4.4"/>',
    '  <path d="M 101 142 L 101 150" fill="none" stroke="#3a332c" stroke-width="4.6"/>',
    '  <!-- 道を歩く足あと -->',
    '  <ellipse cx="58" cy="150" rx="5" ry="3.4" fill="#f4dec2" stroke="#3a332c" stroke-width="3"/>',
    '  <ellipse cx="158" cy="164" rx="5" ry="3.4" fill="#f4dec2" stroke="#3a332c" stroke-width="3"/>',
    '  ' + sparkle(162, 34, 4.2),
    '</g>'
  ].join('');

  /* =========================================================
     週 — 大篆「週」: 辶の小道と、ぐるりと囲った田の区画「周」
     ========================================================= */
  var SHUU_SVG = [
    '<g stroke-linecap="round" stroke-linejoin="round">',
    '  <!-- 辶: 左をくねって下を回る小道 -->',
    '  <path d="M 30 34 Q 14 48 28 62 Q 42 74 22 86" fill="none" stroke="#3a332c" stroke-width="19"/>',
    '  <path d="M 30 34 Q 14 48 28 62 Q 42 74 22 86" fill="none" stroke="#e7c98f" stroke-width="10"/>',
    '  <path d="M 18 122 Q 16 164 76 176 Q 124 184 180 168" fill="none" stroke="#3a332c" stroke-width="20"/>',
    '  <path d="M 18 122 Q 16 164 76 176 Q 124 184 180 168" fill="none" stroke="#e7c98f" stroke-width="11"/>',
    '  <!-- 周: 囲いと田の区画 -->',
    '  <rect x="70" y="26" width="94" height="112" rx="8" fill="#fdfaf3" stroke="#3a332c" stroke-width="5.2"/>',
    '  <path d="M 88 52 Q 117 42 146 52 L 146 70 Q 117 60 88 70 Z" fill="#fae39e" stroke="#3a332c" stroke-width="4.4"/>',
    '  <path d="M 82 82 H 152 V 128 H 82 Z" fill="#b7d98a" stroke="#3a332c" stroke-width="4.4"/>',
    '  <path d="M 117 82 V 128 M 82 105 H 152" fill="none" stroke="#3a332c" stroke-width="4"/>',
    '  <!-- 田の若い芽 -->',
    '  <path d="M 94 98 L 98 92 L 102 98 M 130 98 L 134 92 L 138 98" fill="none" stroke="#68a365" stroke-width="3.6"/>',
    '  <path d="M 94 121 L 98 115 L 102 121 M 130 121 L 134 115 L 138 121" fill="none" stroke="#68a365" stroke-width="3.6"/>',
    '  <!-- ぐるりと巡る矢印 -->',
    '  <path d="M 158 62 C 166 84 166 106 156 128" fill="none" stroke="#4d7ea8" stroke-width="5"/>',
    '  <path d="M 148 120 L 156 132 L 166 122" fill="none" stroke="#4d7ea8" stroke-width="5"/>',
    '  ' + sparkle(44, 56, 4),
    '</g>'
  ].join('');

  /* =========================================================
     来 — 甲骨文「来」: 穂を実らせた麦（中央の茎・左右の穂・根）
     ========================================================= */
  var KURU_SVG = [
    '<g stroke-linecap="round" stroke-linejoin="round">',
    '  <!-- 根 -->',
    '  <path d="M 100 172 Q 88 184 72 190" fill="none" stroke="#3a332c" stroke-width="9"/>',
    '  <path d="M 100 172 Q 88 184 72 190" fill="none" stroke="#d4ab82" stroke-width="4"/>',
    '  <path d="M 100 172 Q 100 184 98 190" fill="none" stroke="#3a332c" stroke-width="9"/>',
    '  <path d="M 100 172 Q 100 184 98 190" fill="none" stroke="#d4ab82" stroke-width="4"/>',
    '  <path d="M 102 172 Q 116 184 132 188" fill="none" stroke="#3a332c" stroke-width="9"/>',
    '  <path d="M 102 172 Q 116 184 132 188" fill="none" stroke="#d4ab82" stroke-width="4"/>',
    '  <!-- 茎 -->',
    '  <path d="M 100 176 C 98 132 98 86 102 42" fill="none" stroke="#3a332c" stroke-width="12"/>',
    '  <path d="M 100 176 C 98 132 98 86 102 42" fill="none" stroke="#9e6d43" stroke-width="6"/>',
    '  <!-- 左の穂 -->',
    '  <path d="M 100 92 C 82 86 62 66 52 38 C 68 32 90 52 102 78 Z" fill="#fae39e" stroke="#3a332c" stroke-width="5"/>',
    '  <path d="M 64 48 Q 82 62 96 82 M 76 44 Q 90 58 98 76" fill="none" stroke="#d9a93f" stroke-width="3.4"/>',
    '  <!-- 右の穂 -->',
    '  <path d="M 100 80 C 118 72 138 54 150 28 C 134 22 114 42 98 66 Z" fill="#fae39e" stroke="#3a332c" stroke-width="5"/>',
    '  <path d="M 138 38 Q 122 54 104 70 M 126 34 Q 114 48 102 64" fill="none" stroke="#d9a93f" stroke-width="3.4"/>',
    '  <!-- 下の葉 -->',
    '  <path d="M 98 122 C 78 116 58 110 40 96 C 54 114 74 128 98 136 Z" fill="#68a365" stroke="#3a332c" stroke-width="5"/>',
    '  <path d="M 102 116 C 122 108 142 96 158 80 C 146 102 126 120 102 130 Z" fill="#68a365" stroke="#3a332c" stroke-width="5"/>',
    '  <path d="M 96 128 C 78 122 66 116 52 106" fill="none" stroke="#b7d98a" stroke-width="3.4"/>',
    '  <path d="M 104 122 C 120 114 132 106 144 94" fill="none" stroke="#b7d98a" stroke-width="3.4"/>',
    '  ' + sparkle(168, 36, 4.2),
    '  ' + sparkle(32, 66, 4),
    '</g>'
  ].join('');

  /* =========================================================
     帰 — 甲骨文「帰（歸）」: 軍旗と足、陣を清めるほうき
     ========================================================= */
  var KAERU_SVG = [
    '<g stroke-linecap="round" stroke-linejoin="round">',
    '  <!-- 軍旗の旗ざお -->',
    '  <path d="M 62 20 L 62 158" fill="none" stroke="#3a332c" stroke-width="10"/>',
    '  <path d="M 62 22 L 62 156" fill="none" stroke="#9e6d43" stroke-width="5"/>',
    '  <circle cx="62" cy="18" r="7" fill="#e8b84b" stroke="#3a332c" stroke-width="4.2"/>',
    '  <!-- ひるがえる旗 -->',
    '  <path d="M 66 30 C 82 24 98 40 114 32 C 112 48 112 60 114 74 C 98 82 82 66 66 72 Z" fill="#4d7ea8" stroke="#3a332c" stroke-width="5"/>',
    '  <path d="M 78 42 Q 92 50 104 44 M 76 58 Q 92 66 106 58" fill="none" stroke="#fae39e" stroke-width="3.6"/>',
    '  <!-- 足あと -->',
    '  <ellipse cx="50" cy="176" rx="8" ry="11" fill="#f4dec2" stroke="#3a332c" stroke-width="4.2"/>',
    '  <circle cx="44" cy="160" r="3.2" fill="#f4dec2" stroke="#3a332c" stroke-width="3"/>',
    '  <circle cx="52" cy="158" r="3.2" fill="#f4dec2" stroke="#3a332c" stroke-width="3"/>',
    '  <circle cx="58" cy="163" r="3" fill="#f4dec2" stroke="#3a332c" stroke-width="3"/>',
    '  <!-- ほうきの柄 -->',
    '  <path d="M 138 16 L 126 102" fill="none" stroke="#3a332c" stroke-width="13"/>',
    '  <path d="M 138 18 L 127 100" fill="none" stroke="#9e6d43" stroke-width="7"/>',
    '  <!-- ほうきの穂先 -->',
    '  <path d="M 106 114 C 102 140 100 162 102 182 L 160 180 C 158 156 154 134 146 114 Z" fill="#e8b84b" stroke="#3a332c" stroke-width="5"/>',
    '  <path d="M 116 122 C 114 142 113 160 114 178 M 130 122 C 130 142 132 160 134 178 M 142 122 C 144 140 148 158 152 176" fill="none" stroke="#c98f24" stroke-width="3.6"/>',
    '  <!-- 結びひも -->',
    '  <rect x="102" y="98" width="50" height="20" rx="8" fill="#e88c8c" stroke="#3a332c" stroke-width="4.6"/>',
    '  <path d="M 114 108 L 140 108" fill="none" stroke="#fae39e" stroke-width="3.6"/>',
    '  ' + sparkle(156, 60, 4.4),
    '  ' + sparkle(30, 70, 3.8),
    '</g>'
  ].join('');

  /* =========================================================
     後 — 甲骨文「後」: 彳の足なみ・糸を巻く幺・足を引く夂
     ========================================================= */
  var ATO_SVG = [
    '<g stroke-linecap="round" stroke-linejoin="round">',
    '<!-- 下: 後ろを向いて歩き出す足（3本のつま先・足のうら） -->',
    '<path d="M 92 104 C 100 100 110 106 112 116 C 118 132 122 152 124 174 C 118 168 113 160 110 152 C 106 156 101 160 97 163 C 94 166 91 168 88 169 C 86 162 88 155 92 147 C 86 148 81 148 77 147 C 82 138 89 126 93 114 Z" fill="#f4dec2" stroke="#3a332c" stroke-width="4.8"/>',
    '<path d="M 96 108 C 92 118 86 130 80 142 C 88 138 96 134 102 136 C 106 144 110 154 114 164" fill="none" stroke="#d8b894" stroke-width="3"/>',
    '<circle cx="79" cy="145" r="2.8" fill="#f0c9a2"/>',
    '<circle cx="90" cy="164" r="2.6" fill="#f0c9a2"/>',
    '<circle cx="118" cy="168" r="2.6" fill="#f0c9a2"/>',
    '<!-- 足首のわらじ風のひも -->',
    '<path d="M 91 114 C 98 119 105 119 110 112" fill="none" stroke="#e36846" stroke-width="5"/>',
    '<path d="M 96 104 C 100 108 104 108 108 104" fill="none" stroke="#e36846" stroke-width="4"/>',
    '<!-- 上: ねじって結んだ糸の束（二つの輪） -->',
    '<ellipse cx="98" cy="49" rx="9" ry="19" transform="rotate(-6 98 49)" fill="none" stroke="#3a332c" stroke-width="11"/>',
    '<ellipse cx="98" cy="49" rx="9" ry="19" transform="rotate(-6 98 49)" fill="none" stroke="#e08cae" stroke-width="5"/>',
    '<ellipse cx="98" cy="90" rx="10" ry="17" transform="rotate(5 98 90)" fill="none" stroke="#3a332c" stroke-width="11"/>',
    '<ellipse cx="98" cy="90" rx="10" ry="17" transform="rotate(5 98 90)" fill="none" stroke="#e08cae" stroke-width="5"/>',
    '<!-- 糸のより目と結び目 -->',
    '<path d="M 92 40 L 104 36" fill="none" stroke="#f6c3d6" stroke-width="3"/>',
    '<path d="M 92 56 L 104 52" fill="none" stroke="#f6c3d6" stroke-width="3"/>',
    '<path d="M 91 82 L 105 78" fill="none" stroke="#f6c3d6" stroke-width="3"/>',
    '<path d="M 91 98 L 105 94" fill="none" stroke="#f6c3d6" stroke-width="3"/>',
    '<path d="M 88 69 C 94 72 102 72 108 68 L 108 78 C 102 80 94 80 88 77 Z" fill="#e36846" stroke="#3a332c" stroke-width="4.4"/>',
    '<path d="M 94 70 L 94 78 M 102 70 L 102 78" fill="none" stroke="#f6c85f" stroke-width="2.6"/>',
    '<!-- 糸のはし（ちょこんと垂れる） -->',
    '<path d="M 104 78 C 110 84 110 90 106 96" fill="none" stroke="#e08cae" stroke-width="4"/>',
    '<!-- きらめき -->',
    '<path d="M 116 46 L 118 51 L 123 53 L 118 55 L 116 60 L 114 55 L 109 53 L 114 51 Z" fill="#fae39e"/>',
    '</g>'
  ].join('');

  /* =========================================================
     前 — 金文「前」: 足「止」と舟を合わせた形
     ========================================================= */
  var MAE_SVG = [
    '<g stroke-linecap="round" stroke-linejoin="round">',
    '  <!-- 舳先へ踏み出す足 -->',
    '  <path d="M 86 82 C 78 70 82 48 88 34 C 96 20 110 22 114 38 C 118 54 114 70 108 82 C 104 90 92 90 86 82 Z" fill="#f4dec2" stroke="#3a332c" stroke-width="4.8"/>',
    '  <ellipse cx="83" cy="22" rx="7" ry="10" fill="#f4dec2" stroke="#3a332c" stroke-width="4.2"/>',
    '  <ellipse cx="97" cy="16" rx="6" ry="8.6" fill="#f4dec2" stroke="#3a332c" stroke-width="4"/>',
    '  <ellipse cx="110" cy="20" rx="5.4" ry="8" fill="#f4dec2" stroke="#3a332c" stroke-width="4"/>',
    '  <path d="M 92 54 C 88 64 88 72 92 78" fill="none" stroke="#d9b48f" stroke-width="3.4"/>',
    '  <!-- 舟の船べり -->',
    '  <path d="M 28 108 C 46 102 64 114 100 114 C 136 114 154 102 172 108 C 168 150 140 176 100 176 C 60 176 32 150 28 108 Z" fill="#d4ab82" stroke="#3a332c" stroke-width="5.2"/>',
    '  <path d="M 32 110 C 54 106 70 120 100 120 C 130 120 146 106 168 110" fill="none" stroke="#9e6d43" stroke-width="6"/>',
    '  <!-- 板の継ぎ目 -->',
    '  <path d="M 40 138 C 62 146 80 148 100 148 C 120 148 138 146 160 138" fill="none" stroke="#3a332c" stroke-width="4"/>',
    '  <path d="M 52 160 C 70 166 86 168 100 168 C 114 168 130 166 148 160" fill="none" stroke="#3a332c" stroke-width="4"/>',
    '  <!-- 水しぶき -->',
    '  <path d="M 24 160 C 18 150 18 138 22 128" fill="none" stroke="#5fa8cc" stroke-width="5"/>',
    '  <path d="M 176 160 C 182 150 182 138 178 128" fill="none" stroke="#5fa8cc" stroke-width="5"/>',
    '  <circle cx="30" cy="172" r="5" fill="#bce2f2" stroke="#3a332c" stroke-width="3.2"/>',
    '  <circle cx="170" cy="172" r="5" fill="#bce2f2" stroke="#3a332c" stroke-width="3.2"/>',
    '  ' + sparkle(160, 44, 4.4),
    '  ' + sparkle(38, 60, 4),
    '</g>'
  ].join('');

  /* =========================================================
     引 — 金文「引」: 弓に矢をつがえて引きしぼる
     ========================================================= */
  var HIKU_SVG = [
    '<g stroke-linecap="round" stroke-linejoin="round">',
    '<!-- 弓の弦（右上へ引いて結んだひも） -->',
    '<path d="M 106 96 C 116 94 126 88 133 78" fill="none" stroke="#3a332c" stroke-width="8"/>',
    '<path d="M 106 96 C 116 94 126 88 133 78" fill="none" stroke="#fdf3dc" stroke-width="3.6"/>',
    '<circle cx="133" cy="77" r="4.6" fill="#e36846" stroke="#3a332c" stroke-width="3"/>',
    '<!-- 波打つ弓木（上へ右へ・中で左へ・下へ） -->',
    '<path d="M 70 32 C 86 35 104 42 108 51 C 111 60 96 64 84 68 C 71 73 64 80 68 87 C 72 95 88 99 102 96 C 110 94 116 98 118 104 C 122 112 104 124 94 134 C 84 144 78 152 76 165" fill="none" stroke="#3a332c" stroke-width="16"/>',
    '<path d="M 70 32 C 86 35 104 42 108 51 C 111 60 96 64 84 68 C 71 73 64 80 68 87 C 72 95 88 99 102 96 C 110 94 116 98 118 104 C 122 112 104 124 94 134 C 84 144 78 152 76 165" fill="none" stroke="#c98f52" stroke-width="9.6"/>',
    '<!-- 弓木の照り -->',
    '<path d="M 74 34 C 88 37 100 42 104 49" fill="none" stroke="#ecc28c" stroke-width="3.2"/>',
    '<path d="M 76 78 C 84 76 94 74 102 71" fill="none" stroke="#ecc28c" stroke-width="3.2"/>',
    '<path d="M 92 128 C 100 120 108 112 114 108" fill="none" stroke="#ecc28c" stroke-width="3.2"/>',
    '<!-- 竹の節と握り -->',
    '<path d="M 90 52 L 96 62" fill="none" stroke="#8a5a2c" stroke-width="3"/>',
    '<path d="M 80 66 L 76 76" fill="none" stroke="#8a5a2c" stroke-width="3"/>',
    '<path d="M 96 97 L 102 88" fill="none" stroke="#8a5a2c" stroke-width="3"/>',
    '<path d="M 110 100 C 106 110 100 118 94 124" fill="none" stroke="#e36846" stroke-width="9"/>',
    '<path d="M 110 100 C 106 110 100 118 94 124" fill="none" stroke="#f4a58a" stroke-width="3.2"/>',
    '<!-- 弓の両端の飾り -->',
    '<path d="M 70 32 C 65 31 62 33 61 36 C 66 36 69 35 70 32 Z" fill="#8cb85f" stroke="#3a332c" stroke-width="3.2"/>',
    '<path d="M 76 165 C 73 170 73 174 77 176 C 80 172 80 168 76 165 Z" fill="#8cb85f" stroke="#3a332c" stroke-width="3.2"/>',
    '<!-- きらめき -->',
    '<path d="M 124 60 L 126 65 L 131 67 L 126 69 L 124 74 L 122 69 L 117 67 L 122 65 Z" fill="#fae39e"/>',
    '</g>'
  ].join('');

  /* =========================================================
     作 — 甲骨文「作」: 人「亻」と、木を削り出す道具「乍」
     ========================================================= */
  var TSUKURU_SVG = [
    '<g stroke-linecap="round" stroke-linejoin="round">',
    '  <!-- 作業台の板 -->',
    '  <path d="M 104 130 L 184 130 L 184 164 L 112 164 Z" fill="#d4ab82" stroke="#3a332c" stroke-width="5"/>',
    '  <path d="M 116 142 L 176 142 M 120 154 L 170 154" fill="none" stroke="#9e6d43" stroke-width="3.6"/>',
    '  <path d="M 128 164 L 122 180 M 168 164 L 174 180" fill="none" stroke="#3a332c" stroke-width="7"/>',
    '  <!-- かんな -->',
    '  <path d="M 112 104 L 154 104 L 160 132 L 108 132 Z" fill="#e8b84b" stroke="#3a332c" stroke-width="4.8"/>',
    '  <path d="M 126 96 L 144 96 L 142 112 L 128 112 Z" fill="#8e9aa3" stroke="#3a332c" stroke-width="4"/>',
    '  <!-- 舞い上がる木くず（乍の三本の斜線） -->',
    '  <path d="M 146 100 C 164 86 172 66 168 46" fill="none" stroke="#3a332c" stroke-width="9"/>',
    '  <path d="M 146 100 C 164 86 172 66 168 46" fill="none" stroke="#fae39e" stroke-width="4.4"/>',
    '  <path d="M 130 98 C 142 80 146 60 138 42" fill="none" stroke="#3a332c" stroke-width="9"/>',
    '  <path d="M 130 98 C 142 80 146 60 138 42" fill="none" stroke="#fae39e" stroke-width="4.4"/>',
    '  <path d="M 116 98 C 122 82 122 66 112 52" fill="none" stroke="#3a332c" stroke-width="9"/>',
    '  <path d="M 116 98 C 122 82 122 66 112 52" fill="none" stroke="#fae39e" stroke-width="4.4"/>',
    '  <!-- 作る人（亻） -->',
    '  <circle cx="66" cy="46" r="16" fill="#f4dec2" stroke="#3a332c" stroke-width="5"/>',
    '  <path d="M 50 40 C 54 22 78 20 84 36 C 76 28 60 30 52 42 Z" fill="#6b4f3a" stroke="#3a332c" stroke-width="4.2"/>',
    '  <circle cx="60" cy="47" r="2.4" fill="#3a332c"/>',
    '  <circle cx="72" cy="47" r="2.4" fill="#3a332c"/>',
    '  <path d="M 62 53 Q 66 57 70 53" fill="none" stroke="#3a332c" stroke-width="3.2"/>',
    '  <path d="M 48 62 C 42 74 42 98 48 118 L 82 118 C 88 98 88 74 82 62 C 74 68 56 68 48 62 Z" fill="#4d7ea8" stroke="#3a332c" stroke-width="5"/>',
    '  <path d="M 78 78 Q 96 84 112 94" fill="none" stroke="#3a332c" stroke-width="14"/>',
    '  <path d="M 78 78 Q 96 84 112 94" fill="none" stroke="#4d7ea8" stroke-width="7.6"/>',
    '  <circle cx="114" cy="96" r="7.4" fill="#f4dec2" stroke="#3a332c" stroke-width="4.2"/>',
    '  <!-- 脚 -->',
    '  <path d="M 58 118 Q 54 148 48 174" fill="none" stroke="#3a332c" stroke-width="15"/>',
    '  <path d="M 58 118 Q 54 148 48 174" fill="none" stroke="#4d7ea8" stroke-width="8"/>',
    '  <path d="M 76 118 Q 80 148 86 174" fill="none" stroke="#3a332c" stroke-width="15"/>',
    '  <path d="M 76 118 Q 80 148 86 174" fill="none" stroke="#4d7ea8" stroke-width="8"/>',
    '  <ellipse cx="44" cy="178" rx="12" ry="7.4" fill="#e88c8c" stroke="#3a332c" stroke-width="4.2"/>',
    '  <ellipse cx="90" cy="178" rx="12" ry="7.4" fill="#e88c8c" stroke="#3a332c" stroke-width="4.2"/>',
    '  ' + sparkle(174, 22, 4.2),
    '</g>'
  ].join('');

  /* =========================================================
     用 — 甲骨文「用」: 紐を通した桶（縦の板・横のたが）
     ========================================================= */
  var MOCHIIRU_SVG = [
    '<g stroke-linecap="round" stroke-linejoin="round">',
    '  <!-- 縄の取っ手 -->',
    '  <path d="M 58 58 C 62 16 138 16 142 58" fill="none" stroke="#3a332c" stroke-width="14"/>',
    '  <path d="M 58 58 C 62 16 138 16 142 58" fill="none" stroke="#e8b84b" stroke-width="7"/>',
    '  <!-- 桶の本体 -->',
    '  <path d="M 46 64 L 154 64 L 142 180 C 140 186 60 186 58 180 Z" fill="#d4ab82" stroke="#3a332c" stroke-width="5"/>',
    '  <!-- 縦の板 -->',
    '  <path d="M 76 74 C 74 108 74 146 78 176 M 100 74 L 100 176 M 124 74 C 126 108 126 146 122 176" fill="none" stroke="#3a332c" stroke-width="4"/>',
    '  <!-- 木のつや -->',
    '  <path d="M 62 84 C 60 112 60 140 64 164 M 138 84 C 140 112 140 140 136 164" fill="none" stroke="#fae39e" stroke-width="3.6"/>',
    '  <!-- 縁 -->',
    '  <rect x="40" y="50" width="120" height="22" rx="10" fill="#9e6d43" stroke="#3a332c" stroke-width="5"/>',
    '  <!-- たが（縄の帯） -->',
    '  <path d="M 52 132 Q 100 142 148 132" fill="none" stroke="#3a332c" stroke-width="11"/>',
    '  <path d="M 52 132 Q 100 142 148 132" fill="none" stroke="#e8b84b" stroke-width="5.4"/>',
    '  <path d="M 52 156 Q 100 166 148 156" fill="none" stroke="#3a332c" stroke-width="10"/>',
    '  <path d="M 52 156 Q 100 166 148 156" fill="none" stroke="#e8b84b" stroke-width="4.8"/>',
    '  <!-- 結び目 -->',
    '  <circle cx="100" cy="138" r="7" fill="#fae39e" stroke="#3a332c" stroke-width="3.8"/>',
    '  <path d="M 100 145 L 94 160 M 100 145 L 106 160" fill="none" stroke="#3a332c" stroke-width="4"/>',
    '  ' + sparkle(36, 60, 4.2),
    '  ' + sparkle(166, 104, 4),
    '</g>'
  ].join('');

  /* =========================================================
     売 — 小篆「売（賣）」: 売りに出す品「出」と、貝・網の「買」
     ========================================================= */
  var URU_SVG = [
    '<g stroke-linecap="round" stroke-linejoin="round">',
    '  <!-- 出: 店先に積み上げた二つの品 -->',
    '  <path d="M 70 38 C 70 24 86 24 86 38 L 86 56 L 78 56 L 78 40 C 78 36 70 36 70 40 Z" fill="#e88c8c" stroke="#3a332c" stroke-width="4"/>',
    '  <path d="M 94 34 C 94 20 112 20 112 34 L 112 52 L 104 52 L 104 36 C 104 32 94 32 94 36 Z" fill="#e88c8c" stroke="#3a332c" stroke-width="4"/>',
    '  <rect x="70" y="46" width="46" height="22" rx="6" fill="#e8b84b" stroke="#3a332c" stroke-width="4.4"/>',
    '  <path d="M 84 46 L 84 68 M 102 46 L 102 68" fill="none" stroke="#3a332c" stroke-width="3.4"/>',
    '  <!-- 網: 売り台の網かご -->',
    '  <path d="M 48 74 L 152 74 L 144 118 L 56 118 Z" fill="#dff2fa" stroke="#3a332c" stroke-width="5"/>',
    '  <path d="M 68 76 L 74 116 M 92 76 L 94 116 M 116 76 L 112 116 M 136 76 L 130 116" fill="none" stroke="#3a332c" stroke-width="3.2"/>',
    '  <path d="M 52 92 L 148 92 M 54 106 L 146 106" fill="none" stroke="#3a332c" stroke-width="3.2"/>',
    '  <!-- 貝: 売り物の貝 -->',
    '  <path d="M 100 118 C 130 118 142 142 136 162 C 130 180 116 188 100 188 C 84 188 70 180 64 162 C 58 142 70 118 100 118 Z" fill="#fdfaf3" stroke="#3a332c" stroke-width="5"/>',
    '  <path d="M 100 126 C 90 140 88 164 98 182 M 100 126 C 110 140 112 164 102 182" fill="none" stroke="#3a332c" stroke-width="3.6"/>',
    '  <path d="M 94 166 L 106 166 M 94 174 L 106 174" fill="none" stroke="#3a332c" stroke-width="3"/>',
    '  <path d="M 84 132 C 76 144 74 156 76 168" fill="none" stroke="#f4a6b8" stroke-width="4"/>',
    '  <!-- 値札 -->',
    '  <path d="M 144 44 L 172 44 L 172 68 L 158 68 L 148 76 L 150 68 L 144 68 Z" fill="#fae39e" stroke="#3a332c" stroke-width="4.2"/>',
    '  <path d="M 154 56 L 164 56" fill="none" stroke="#3a332c" stroke-width="3.2"/>',
    '  ' + sparkle(36, 44, 4.2),
    '</g>'
  ].join('');

  /* =========================================================
     買 — 金文「買」: 網で財宝の貝を手に入れる
     ========================================================= */
  var KAU_SVG = [
    '<g stroke-linecap="round" stroke-linejoin="round">',
    '  <!-- 貝（財宝のかい） -->',
    '  <path d="M 100 106 C 132 106 144 132 138 154 C 132 174 118 186 100 186 C 82 186 68 174 62 154 C 56 132 68 106 100 106 Z" fill="#fdfaf3" stroke="#3a332c" stroke-width="5.2"/>',
    '  <path d="M 100 114 C 90 130 88 156 98 180 M 100 114 C 110 130 112 156 102 180" fill="none" stroke="#3a332c" stroke-width="3.8"/>',
    '  <path d="M 94 158 L 106 158 M 94 167 L 106 167 M 96 176 L 104 176" fill="none" stroke="#3a332c" stroke-width="3"/>',
    '  <path d="M 82 122 C 74 134 72 148 74 160" fill="none" stroke="#f4a6b8" stroke-width="4.2"/>',
    '  <!-- 網（上のかご） -->',
    '  <path d="M 44 24 L 156 24 L 146 112 L 54 112 Z" fill="#dff2fa" stroke="#3a332c" stroke-width="5.2"/>',
    '  <path d="M 66 26 L 68 110 M 92 26 L 92 110 M 118 26 L 116 110 M 138 26 L 130 110" fill="none" stroke="#3a332c" stroke-width="3.4"/>',
    '  <path d="M 48 48 L 152 48 M 50 74 L 150 74 M 52 98 L 148 98" fill="none" stroke="#3a332c" stroke-width="3.4"/>',
    '  <path d="M 52 30 L 80 108 M 76 26 L 108 108 M 104 26 L 134 108 M 130 26 L 150 92" fill="none" stroke="#5fa8cc" stroke-width="2.8" opacity="0.7"/>',
    '  <!-- 網の口の結び紐 -->',
    '  <path d="M 44 24 Q 100 14 156 24" fill="none" stroke="#3a332c" stroke-width="8"/>',
    '  <path d="M 44 24 Q 100 14 156 24" fill="none" stroke="#e8b84b" stroke-width="4"/>',
    '  <path d="M 100 18 L 100 8" fill="none" stroke="#3a332c" stroke-width="5"/>',
    '  <!-- きらめく貝 -->',
    '  ' + sparkle(158, 130, 4.6),
    '  ' + sparkle(38, 136, 4),
    '  ' + sparkle(160, 74, 4),
    '</g>'
  ].join('');

  /* =========================================================
     合 — 甲骨文「合」: ふた「亼」と、口を開けた入れ物「口」
     ========================================================= */
  var AU_SVG = [
    '<g stroke-linecap="round" stroke-linejoin="round">',
    '  <!-- 入れ物の本体 -->',
    '  <rect x="52" y="100" width="96" height="78" rx="14" fill="#fdfaf3" stroke="#3a332c" stroke-width="5.2"/>',
    '  <path d="M 60 118 C 82 126 118 126 140 118" fill="none" stroke="#5fa8cc" stroke-width="5"/>',
    '  <rect x="86" y="132" width="28" height="26" rx="6" fill="#fae39e" stroke="#3a332c" stroke-width="4.2"/>',
    '  <path d="M 100 138 L 100 152 M 94 145 L 106 145" fill="none" stroke="#3a332c" stroke-width="3.4"/>',
    '  <!-- ふた（亼） -->',
    '  <path d="M 100 14 C 106 14 110 18 114 26 L 176 82 C 182 88 180 96 172 96 L 28 96 C 20 96 18 88 24 82 L 86 26 C 90 18 94 14 100 14 Z" fill="#e88c8c" stroke="#3a332c" stroke-width="5.2"/>',
    '  <path d="M 40 84 C 66 74 134 74 160 84" fill="none" stroke="#fae39e" stroke-width="4.2"/>',
    '  <circle cx="100" cy="32" r="10" fill="#e8b84b" stroke="#3a332c" stroke-width="4.4"/>',
    '  <path d="M 96 30 Q 100 26 104 30" fill="none" stroke="#fdfaf3" stroke-width="3"/>',
    '  <!-- ぴったり合うしるし -->',
    '  <path d="M 22 74 L 30 70 M 178 74 L 170 70" fill="none" stroke="#3a332c" stroke-width="4"/>',
    '  ' + sparkle(34, 38, 4.4),
    '  ' + sparkle(166, 44, 4),
    '</g>'
  ].join('');

  /* =========================================================
     会 — 甲骨文「会（會）」: 屋根の下に集まった人々とその声
     ========================================================= */
  var ATSUMARU_SVG = [
    '<g stroke-linecap="round" stroke-linejoin="round">',
    '  <!-- 集いの屋根 -->',
    '  <path d="M 18 70 C 38 34 162 34 182 70 L 168 84 C 142 58 58 58 32 84 Z" fill="#4d7ea8" stroke="#3a332c" stroke-width="5.2"/>',
    '  <path d="M 42 66 C 70 50 130 50 158 66" fill="none" stroke="#fae39e" stroke-width="4"/>',
    '  <circle cx="100" cy="34" r="9" fill="#e8b84b" stroke="#3a332c" stroke-width="4.4"/>',
    '  <!-- 屋根の下に集まる三人 -->',
    '  <circle cx="72" cy="106" r="12" fill="#f4dec2" stroke="#3a332c" stroke-width="4.6"/>',
    '  <path d="M 62 100 C 64 90 80 90 82 100 C 78 96 66 96 64 102 Z" fill="#6b4f3a"/>',
    '  <circle cx="68" cy="108" r="1.8" fill="#3a332c"/><circle cx="76" cy="108" r="1.8" fill="#3a332c"/>',
    '  <circle cx="100" cy="98" r="13" fill="#f4dec2" stroke="#3a332c" stroke-width="4.8"/>',
    '  <path d="M 89 92 C 91 80 109 80 111 92 C 106 87 94 87 90 94 Z" fill="#6b4f3a"/>',
    '  <circle cx="96" cy="100" r="2" fill="#3a332c"/><circle cx="104" cy="100" r="2" fill="#3a332c"/>',
    '  <circle cx="128" cy="106" r="12" fill="#f4dec2" stroke="#3a332c" stroke-width="4.6"/>',
    '  <path d="M 118 100 C 120 90 136 90 138 100 C 134 96 122 96 120 102 Z" fill="#6b4f3a"/>',
    '  <circle cx="124" cy="108" r="1.8" fill="#3a332c"/><circle cx="132" cy="108" r="1.8" fill="#3a332c"/>',
    '  <!-- 肩を寄せ合う着物 -->',
    '  <path d="M 46 158 C 48 138 58 122 72 120 C 84 122 90 138 92 158 Z" fill="#68a365" stroke="#3a332c" stroke-width="4.8"/>',
    '  <path d="M 80 162 C 82 138 90 116 100 112 C 112 116 120 138 122 162 Z" fill="#e88c8c" stroke="#3a332c" stroke-width="5"/>',
    '  <path d="M 108 158 C 110 138 120 122 134 120 C 146 122 154 138 156 158 Z" fill="#e8b84b" stroke="#3a332c" stroke-width="4.8"/>',
    '  <!-- 重ねた声のしるし -->',
    '  <path d="M 152 96 Q 162 92 168 98 M 156 108 Q 164 106 170 112" fill="none" stroke="#3a332c" stroke-width="3.4"/>',
    '  <!-- 足元の台 -->',
    '  <path d="M 40 160 C 66 152 134 152 160 160 L 158 180 C 132 172 68 172 42 180 Z" fill="#d4ab82" stroke="#3a332c" stroke-width="5"/>',
    '  <path d="M 56 178 L 54 188 M 144 178 L 146 188" fill="none" stroke="#3a332c" stroke-width="6"/>',
    '  ' + sparkle(28, 112, 4),
    '  ' + sparkle(174, 132, 4),
    '</g>'
  ].join('');

  /* =========================================================
     回 — 金文「回」: 水が渦を巻くように、ぐるりと回る渦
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
    '  <!-- 泡 -->',
    '  <circle cx="164" cy="42" r="7" fill="#fdfaf3" stroke="#3a332c" stroke-width="3.6"/>',
    '  <circle cx="40" cy="48" r="5.4" fill="#fdfaf3" stroke="#3a332c" stroke-width="3.4"/>',
    '  <circle cx="156" cy="160" r="5.4" fill="#fdfaf3" stroke="#3a332c" stroke-width="3.4"/>',
    '  <circle cx="40" cy="148" r="4.4" fill="#bce2f2" stroke="#3a332c" stroke-width="3"/>',
    '  <!-- 渦に乗る小魚 -->',
    '  <path d="M 112 34 C 120 28 130 30 132 36 C 130 42 120 44 112 38 L 104 42 L 106 36 L 104 30 Z" fill="#fae39e" stroke="#3a332c" stroke-width="3.4"/>',
    '  <circle cx="124" cy="35" r="1.8" fill="#3a332c"/>',
    '</g>'
  ].join('');

  /* =========================================================
     当 — 小篆「当（當）」: 神聖な屋根「尚」と、田んぼ「田」
     ========================================================= */
  var ATARU_SVG = [
    '<g stroke-linecap="round" stroke-linejoin="round">',
    '  <!-- 尚: 屋根の上の二枚の葉飾り -->',
    '  <path d="M 90 42 C 80 28 72 18 64 12 C 76 18 88 28 96 38 Z" fill="#68a365" stroke="#3a332c" stroke-width="4.2"/>',
    '  <path d="M 110 42 C 120 28 128 18 136 12 C 124 18 112 28 104 38 Z" fill="#68a365" stroke="#3a332c" stroke-width="4.2"/>',
    '  <!-- 屋根のむくり -->',
    '  <path d="M 38 68 C 62 44 138 44 162 68 L 156 82 C 134 60 66 60 44 82 Z" fill="#4d7ea8" stroke="#3a332c" stroke-width="5"/>',
    '  <path d="M 54 70 C 78 54 122 54 146 70" fill="none" stroke="#fae39e" stroke-width="3.8"/>',
    '  <!-- 向: 窓のある小さな社 -->',
    '  <rect x="74" y="78" width="52" height="44" rx="7" fill="#fdfaf3" stroke="#3a332c" stroke-width="5"/>',
    '  <path d="M 100 82 L 100 118 M 82 98 L 118 98" fill="none" stroke="#3a332c" stroke-width="4"/>',
    '  <!-- 田: 二段に育つ田んぼ -->',
    '  <rect x="56" y="126" width="88" height="58" rx="7" fill="#b7d98a" stroke="#3a332c" stroke-width="5"/>',
    '  <path d="M 100 130 L 100 180 M 60 155 L 140 155" fill="none" stroke="#3a332c" stroke-width="4"/>',
    '  <path d="M 74 147 L 78 141 L 82 147 M 118 147 L 122 141 L 126 147" fill="none" stroke="#68a365" stroke-width="3.4"/>',
    '  <path d="M 74 171 L 78 165 L 82 171 M 118 171 L 122 165 L 126 171" fill="none" stroke="#68a365" stroke-width="3.4"/>',
    '  <!-- 田の代かきの水 -->',
    '  <path d="M 64 152 Q 74 149 84 152 M 116 152 Q 126 149 136 152" fill="none" stroke="#5fa8cc" stroke-width="3.2"/>',
    '  ' + sparkle(34, 98, 4.4),
    '  ' + sparkle(168, 118, 4),
    '</g>'
  ].join('');

  window.APP17_V2_ITEMS.push(
    /* 行（十字路の交差点） */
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
      illustrationSvg: '<g data-origin-fit="1" transform="translate(24.745 9.3379) scale(0.78 0.8795)">' + HASHIRU_SVG + '</g>'},
    /* 歩（止＋止） */
    {
      char: '歩',
      mode: 'ideograph',
      components: [
        { glyph: '止', label: '足あと（前）' },
        { glyph: '止', label: '足あと（後）' }
      ],
      illustrationSvg: '<g data-origin-fit="1" transform="translate(24.184 6.0714) scale(0.78 0.9169)">' + AYUMU_SVG + '</g>'},
    /* 止 */
    {
      char: '止',
      mode: 'pictograph',
      illustrationSvg: '<g data-origin-fit="1" transform="translate(21.779 15.0212) scale(0.78 0.8535)">' + TOMARU_SVG + '</g>'},
    /* 道（辶＋首・部品合成） */
    {
      char: '道',
      mode: 'phono',
      components: [
        { glyph: '辶', label: 'みち（辶）' },
        { glyph: '首', label: 'シュ（音）' }
      ],
      illustrationParts: [
        { part: '辶', box: { x: 0, y: 16, w: 190, h: 178 }, preserveAspectRatio: 'none' },
        { part: '首', box: { x: 58, y: 2, w: 104, h: 142 }, preserveAspectRatio: 'none' }
      ]
    },
    /* 通（辶＋甬・部品古文字合成に一致） */
    {
      char: '通',
      mode: 'phono',
      components: [
        { glyph: '辶', label: 'みち（辶）' },
        { glyph: '甬', label: 'ツウ（音）' }
      ],
      illustrationSvg: TOORU_SVG
    },
    /* 遠（辶＋袁・部品合成） */
    {
      char: '遠',
      mode: 'phono',
      components: [
        { glyph: '辶', label: 'みち（辶）' },
        { glyph: '袁', label: 'エン（音）' }
      ],
      illustrationParts: [
        { part: '辶', box: { x: 0, y: 20, w: 192, h: 176 }, preserveAspectRatio: 'none' },
        { part: '袁', box: { x: 54, y: 4, w: 104, h: 154 }, preserveAspectRatio: 'none' }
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
        { part: '辶', box: { x: 0, y: 18, w: 188, h: 178 }, preserveAspectRatio: 'none' },
        { part: '斤', box: { x: 88, y: 8, w: 102, h: 170 }, preserveAspectRatio: 'none' }
      ]
    },
    /* 週（辶＋周） */
    {
      char: '週',
      mode: 'phono',
      components: [
        { glyph: '辶', label: 'みち（辶）' },
        { glyph: '周', label: 'シュウ（音）' }
      ],
      illustrationSvg: SHUU_SVG
    },
    /* 来（麦の穂） */
    {
      char: '来',
      mode: 'pictograph',
      illustrationSvg: '<g data-origin-fit="1" transform="translate(17.3883 -6.2811) scale(0.827 0.9758)">' + KURU_SVG + '</g>'},
    /* 帰（𠂤＋止＋帚） */
    {
      char: '帰',
      mode: 'ideograph',
      components: [
        { glyph: '𠂤', label: '軍旗・丘（𠂤）' },
        { glyph: '止', label: 'あし（止）' },
        { glyph: '帚', label: 'ほうき（帚）' }
      ],
      illustrationSvg: KAERU_SVG
    },
    /* 後（彳＋幺＋夂） */
    {
      char: '後',
      mode: 'ideograph',
      components: [
        { glyph: '彳', label: 'みち（彳）' },
        { glyph: '幺', label: 'いと（幺）' },
        { glyph: '夂', label: 'あし（夂）' }
      ],
      illustrationSvg: ATO_SVG
    },
    /* 前（止＋舟＋刀） */
    {
      char: '前',
      mode: 'ideograph',
      components: [
        { glyph: '止', label: 'あし（止）' },
        { glyph: '舟', label: 'ふね（舟）' },
        { glyph: '刀', label: 'かたな（刀）' }
      ],
      illustrationSvg: '<g data-origin-fit="1" transform="translate(21.995 17.8028) scale(0.78 0.8915)">' + MAE_SVG + '</g>'},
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
        { part: '七', box: { x: 43, y: 18.6, w: 64.1, h: 78.4 }, preserveAspectRatio: 'none' },
        { part: '刀', box: { x: 17.1, y: 13.5, w: 177.1, h: 175.7 }, preserveAspectRatio: 'none' }
      ]
    },
    /* 分（八＋刀・部品合成） */
    {
      char: '分',
      mode: 'ideograph',
      components: [
        { glyph: '八', label: 'わかれる（八）' },
        { glyph: '刀', label: 'かたな（刀）' }
      ],
      illustrationParts: [
        { part: '八', box: { x: 18, y: 2, w: 160, h: 98 }, preserveAspectRatio: 'none' },
        { part: '刀', box: { x: 36.6, y: 83.7, w: 148.6, h: 105.8 }, preserveAspectRatio: 'none' }
      ]
    },
    /* 作（亻＋乍） */
    {
      char: '作',
      mode: 'phono',
      components: [
        { glyph: '亻', label: 'ひと（亻）' },
        { glyph: '乍', label: 'サク（音）' }
      ],
      illustrationSvg: TSUKURU_SVG
    },
    /* 用（桶） */
    {
      char: '用',
      mode: 'pictograph',
      illustrationSvg: MOCHIIRU_SVG
    },
    /* 売（出＋買） */
    {
      char: '売',
      mode: 'ideograph',
      components: [
        { glyph: '出', label: 'だす（出）' },
        { glyph: '買', label: 'あきなう（買）' }
      ],
      illustrationSvg: URU_SVG
    },
    /* 買（网＋貝） */
    {
      char: '買',
      mode: 'ideograph',
      components: [
        { glyph: '网', label: 'あみ（网）' },
        { glyph: '貝', label: 'かい（貝）' }
      ],
      illustrationSvg: KAU_SVG
    },
    /* 合（亼＋口） */
    {
      char: '合',
      mode: 'ideograph',
      components: [
        { glyph: '亼', label: 'ふた（亼）' },
        { glyph: '口', label: 'いれもの（口）' }
      ],
      illustrationSvg: AU_SVG
    },
    /* 会（亼＋曰） */
    {
      char: '会',
      mode: 'ideograph',
      components: [
        { glyph: '亼', label: 'やね（亼）' },
        { glyph: '曰', label: 'かたる声（曰）' }
      ],
      illustrationSvg: '<g data-origin-fit="1" transform="translate(21.3646 1.1885) scale(0.7862 0.9277)">' + ATSUMARU_SVG + '</g>'},
    /* 交（共通パーツ「交」を再利用） */
    {
      char: '交',
      mode: 'pictograph',
      illustrationSvg: (window.APP17_V2_RADICALS || {})['交']
    },
    /* 回（渦） */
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
        { part: '氵', box: { x: 30.8, y: 22.7, w: 71.8, h: 161.7 }, preserveAspectRatio: 'none' },
        { part: '舌', box: { x: 94.8, y: 13.7, w: 90.5, h: 165.2 }, preserveAspectRatio: 'none' }
      ]
    },
    /* 当（田＋尚） */
    {
      char: '当',
      mode: 'phono',
      components: [
        { glyph: '田', label: 'たんぼ（田）' },
        { glyph: '尚', label: 'トウ（音）' }
      ],
      illustrationSvg: ATARU_SVG
    }
  );
})();
