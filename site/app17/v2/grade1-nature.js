/* app17 v2 小1 自然・かたち（バッチ 1-1: 19字）
 * 山・川・田・土・石・木・林・森・竹・草・花・日・月・火・水・空・天・気・金
 * 各字の最古古文字（甲骨文・金文・小篆）の姿勢・シルエットに一致させた図鑑トーンSVG。
 * 統一パレット（和紙 / 水 / 葉 / 木・土 / 太陽 / 金 / 肌 / 岩 / 藍 / 桃）＋墨線 #3a332c。
 */
window.APP17_V2_ITEMS = window.APP17_V2_ITEMS || [];

(function () {
  'use strict';

  /* =========================================================
     山 — 三つの峰と裾野（甲骨文「山」の三峰＋横の地に一致）
     ========================================================= */
  var YAMA_SVG = [
    '<g stroke-linecap="round" stroke-linejoin="round">',
    '  <!-- 裾野の大地 -->',
    '  <path d="M 24 158 C 20 164 20 172 28 176 L 172 176 C 180 172 180 164 176 158 Z" fill="#9e6d43" stroke="#3a332c" stroke-width="5"/>',
    '  <path d="M 34 166 C 70 162 130 162 166 166" fill="none" stroke="#d4ab82" stroke-width="3.6"/>',
    '  <!-- 左の峰（低め） -->',
    '  <path d="M 18 168 L 55 56 L 100 168 Z" fill="#68a365" stroke="#3a332c" stroke-width="5"/>',
    '  <path d="M 50 98 C 46 116 40 134 32 148" fill="none" stroke="#b5dcb0" stroke-width="4"/>',
    '  <path d="M 58 86 L 62 114 L 56 138" fill="none" stroke="#3f7340" stroke-width="2.8"/>',
    '  <path d="M 55 56 L 65 80 L 57 76 L 50 82 L 42 78 Z" fill="#fff6e8" stroke="#3a332c" stroke-width="4"/>',
    '  <path d="M 56 66 L 60 78 L 52 76 Z" fill="#bce2f2"/>',
    '  <!-- 右の峰 -->',
    '  <path d="M 104 168 L 145 48 L 184 168 Z" fill="#68a365" stroke="#3a332c" stroke-width="5"/>',
    '  <path d="M 150 82 L 156 110 L 150 136" fill="none" stroke="#3f7340" stroke-width="2.8"/>',
    '  <path d="M 138 94 C 132 112 122 130 110 142" fill="none" stroke="#b5dcb0" stroke-width="4"/>',
    '  <path d="M 145 48 L 155 72 L 147 68 L 140 74 L 132 70 Z" fill="#fff6e8" stroke="#3a332c" stroke-width="4"/>',
    '  <path d="M 146 58 L 150 70 L 142 68 Z" fill="#bce2f2"/>',
    '  <!-- 中央の峰（いちばん高い） -->',
    '  <path d="M 64 170 L 100 30 L 140 170 Z" fill="#68a365" stroke="#3a332c" stroke-width="5.5"/>',
    '  <path d="M 100 36 L 80 112 L 94 118 Z" fill="#b5dcb0"/>',
    '  <path d="M 100 36 L 122 114 L 110 120 Z" fill="#3f7340"/>',
    '  <path d="M 100 50 L 104 92 L 98 128 L 102 160" fill="none" stroke="#3f7340" stroke-width="3"/>',
    '  <path d="M 100 30 L 112 58 L 104 52 L 97 60 L 88 54 L 82 60 Z" fill="#fff6e8" stroke="#3a332c" stroke-width="4"/>',
    '  <path d="M 100 40 L 106 54 L 98 52 Z" fill="#bce2f2"/>',
    '  <!-- 裾野の若草 -->',
    '  <path d="M 46 174 C 44 166 42 162 40 158 C 46 164 48 168 50 174 Z" fill="#68a365" stroke="#3a332c" stroke-width="3.2"/>',
    '  <path d="M 154 174 C 156 166 158 162 160 158 C 154 164 152 168 150 174 Z" fill="#68a365" stroke="#3a332c" stroke-width="3.2"/>',
    '  <path d="M 78 174 C 76 167 74 163 72 160 C 78 165 80 169 82 174 Z" fill="#68a365" stroke="#3a332c" stroke-width="3.2"/>',
    '  <path d="M 122 174 C 124 167 126 163 128 160 C 122 165 120 169 118 174 Z" fill="#68a365" stroke="#3a332c" stroke-width="3.2"/>',
    '</g>'
  ].join('');

  /* =========================================================
     川 — 三筋の流れとしぶき（甲骨文「川」の3本の流れ＋3つのしぶきに一致）
     ========================================================= */
  var KAWA_SVG = [
    '<g stroke-linecap="round" stroke-linejoin="round">',
    '  <!-- 左の流れ -->',
    '  <path d="M 80 18 C 88 42 84 68 70 104 C 64 120 64 140 72 156 C 78 168 84 176 90 184" fill="none" stroke="#3a332c" stroke-width="20"/>',
    '  <path d="M 80 18 C 88 42 84 68 70 104 C 64 120 64 140 72 156 C 78 168 84 176 90 184" fill="none" stroke="#5fa8cc" stroke-width="13"/>',
    '  <path d="M 79 26 C 85 46 80 72 68 104 C 62 122 62 142 70 156" fill="none" stroke="#bce2f2" stroke-width="3.8"/>',
    '  <!-- 右の流れ -->',
    '  <path d="M 126 18 C 132 42 130 70 114 104 C 108 120 108 140 116 156 C 122 168 126 176 130 184" fill="none" stroke="#3a332c" stroke-width="20"/>',
    '  <path d="M 126 18 C 132 42 130 70 114 104 C 108 120 108 140 116 156 C 122 168 126 176 130 184" fill="none" stroke="#5fa8cc" stroke-width="13"/>',
    '  <path d="M 126 26 C 130 46 126 72 112 102 C 106 120 106 142 114 156" fill="none" stroke="#bce2f2" stroke-width="3.8"/>',
    '  <!-- 中央のしぶき（3つ） -->',
    '  <path d="M 107 14 C 113 24 113 38 107 48 C 101 38 101 24 107 14 Z" fill="#5fa8cc" stroke="#3a332c" stroke-width="4.5"/>',
    '  <path d="M 107 84 C 113 94 113 110 107 122 C 101 110 101 94 107 84 Z" fill="#5fa8cc" stroke="#3a332c" stroke-width="4.5"/>',
    '  <path d="M 94 134 C 100 142 100 156 94 166 C 88 156 88 142 94 134 Z" fill="#5fa8cc" stroke="#3a332c" stroke-width="4.5"/>',
    '  <ellipse cx="104" cy="29" rx="2.2" ry="6" fill="#ffffff" opacity="0.85"/>',
    '  <ellipse cx="104" cy="101" rx="2.2" ry="7" fill="#ffffff" opacity="0.85"/>',
    '  <ellipse cx="91" cy="147" rx="2" ry="6" fill="#ffffff" opacity="0.85"/>',
    '  <!-- きらめき -->',
    '  <path d="M 74 58 L 76 64 L 82 66 L 76 68 L 74 74 L 72 68 L 66 66 L 72 64 Z" fill="#fdfaf3" stroke="#3a332c" stroke-width="2.4"/>',
    '  <path d="M 132 122 L 133.5 127 L 138.5 128.5 L 133.5 130 L 132 135 L 130.5 130 L 125.5 128.5 L 130.5 127 Z" fill="#fdfaf3" stroke="#3a332c" stroke-width="2.4"/>',
    '</g>'
  ].join('');

  /* =========================================================
     田 — 田んぼ（甲骨文「田」の四角い区画＋中央の十字に一致）
     ========================================================= */
  function riceTuft(x, y) {
    return (
      '<path d="M ' + x + ' ' + (y + 5) + ' C ' + (x - 2) + ' ' + (y - 1) + ' ' + (x - 4) + ' ' + (y - 4) + ' ' + (x - 7) + ' ' + (y - 7) + '" fill="none" stroke="#3f7340" stroke-width="3.4"/>' +
      '<path d="M ' + x + ' ' + (y + 5) + ' C ' + (x + 2) + ' ' + (y - 1) + ' ' + (x + 4) + ' ' + (y - 4) + ' ' + (x + 7) + ' ' + (y - 7) + '" fill="none" stroke="#3f7340" stroke-width="3.4"/>' +
      '<path d="M ' + x + ' ' + (y + 5) + ' L ' + x + ' ' + (y - 3) + '" fill="none" stroke="#68a365" stroke-width="3.4"/>'
    );
  }
  var TA_TUFTS = '';
  [
    [48, 62], [68, 62], [86, 62], [48, 84], [68, 84], [86, 84],
    [120, 62], [140, 62], [160, 62], [120, 84], [140, 84], [160, 84],
    [48, 128], [68, 128], [86, 128], [48, 150], [68, 150], [86, 150],
    [120, 128], [140, 128], [160, 128], [120, 150], [140, 150], [160, 150]
  ].forEach(function (p) { TA_TUFTS += riceTuft(p[0], p[1]); });

  var TA_SVG = [
    '<g stroke-linecap="round" stroke-linejoin="round">',
    '  <!-- 水を張った田んぼ（外枠） -->',
    '  <path d="M 34 22 C 60 18 140 18 166 22 C 176 24 182 32 182 44 L 180 156 C 178 168 172 176 160 178 C 136 182 64 182 40 178 C 28 176 22 168 20 156 L 18 44 C 18 32 24 24 34 22 Z" fill="#5fa8cc" stroke="#3a332c" stroke-width="5.5"/>',
    '  <path d="M 34 34 C 62 30 138 30 166 34 C 172 36 174 44 168 48 C 138 44 62 44 32 48 C 26 44 28 36 34 34 Z" fill="#bce2f2"/>',
    '  <path d="M 32 148 C 60 154 140 154 168 148 C 172 154 168 162 160 164 C 136 168 64 168 40 164 C 32 162 28 154 32 148 Z" fill="#357396" opacity="0.45"/>',
    '  <!-- 稲の苗（4つの区画） -->',
    '  <g>',
    TA_TUFTS,
    '  </g>',
    '  <!-- あぜ道（十字） -->',
    '  <path d="M 92 20 C 96 18 104 18 108 20 L 108 180 C 104 182 96 182 92 180 Z" fill="#9e6d43" stroke="#3a332c" stroke-width="5"/>',
    '  <path d="M 97 26 L 97 174" fill="none" stroke="#d4ab82" stroke-width="3.4"/>',
    '  <path d="M 103 26 L 103 174" fill="none" stroke="#6b4527" stroke-width="2.4"/>',
    '  <path d="M 18 90 C 18 86 22 84 26 84 L 174 84 C 178 84 182 86 182 90 L 182 102 C 182 106 178 108 174 108 L 26 108 C 22 108 18 106 18 102 Z" fill="#9e6d43" stroke="#3a332c" stroke-width="5"/>',
    '  <path d="M 26 92 L 174 92" fill="none" stroke="#d4ab82" stroke-width="3.4"/>',
    '  <path d="M 26 102 L 174 102" fill="none" stroke="#6b4527" stroke-width="2.4"/>',
    '  <!-- 外枠の輪郭を整える -->',
    '  <path d="M 34 22 C 60 18 140 18 166 22 C 176 24 182 32 182 44 L 180 156 C 178 168 172 176 160 178 C 136 182 64 182 40 178 C 28 176 22 168 20 156 L 18 44 C 18 32 24 24 34 22 Z" fill="none" stroke="#3a332c" stroke-width="5.5"/>',
    '  <!-- きらめき -->',
    '  <path d="M 60 56 L 61.5 60 L 65.5 61.5 L 61.5 63 L 60 67 L 58.5 63 L 54.5 61.5 L 58.5 60 Z" fill="#fdfaf3" stroke="#3a332c" stroke-width="2.2"/>',
    '  <path d="M 152 140 L 153.5 144 L 157.5 145.5 L 153.5 147 L 152 151 L 150.5 147 L 146.5 145.5 L 150.5 144 Z" fill="#fdfaf3" stroke="#3a332c" stroke-width="2.2"/>',
    '</g>'
  ].join('');

  /* =========================================================
     土 — 土の盛りと大地（甲骨文「土」の尖った土くれ＋横の地に一致）
     ========================================================= */
  var TSUCHI_SVG = [
    '<g stroke-linecap="round" stroke-linejoin="round">',
    '  <!-- 大地（横の帯） -->',
    '  <path d="M 58 169 C 58 165 62 162 66 162 L 134 162 C 138 162 142 165 142 169 L 142 178 C 142 182 138 185 134 185 L 66 185 C 62 185 58 182 58 178 Z" fill="#9e6d43" stroke="#3a332c" stroke-width="5"/>',
    '  <path d="M 68 171 L 132 171" fill="none" stroke="#d4ab82" stroke-width="3.4"/>',
    '  <!-- 土の盛り（先の尖った土くれ） -->',
    '  <path d="M 100 18 C 110 44 122 76 122 106 C 122 136 114 158 106 170 L 94 170 C 86 158 78 136 78 106 C 78 76 90 44 100 18 Z" fill="#9e6d43" stroke="#3a332c" stroke-width="5.2"/>',
    '  <path d="M 95 30 C 87 56 84 82 84 108 C 84 132 88 150 93 162" fill="none" stroke="#d4ab82" stroke-width="4.4"/>',
    '  <path d="M 105 32 C 113 58 116 84 116 108 C 116 132 112 150 107 162" fill="none" stroke="#6b4527" stroke-width="3.2"/>',
    '  <path d="M 96 62 L 92 66 M 106 84 L 102 88 M 92 108 L 88 112 M 108 130 L 104 134 M 98 146 L 94 150" fill="none" stroke="#6b4527" stroke-width="2.6"/>',
    '  <!-- てっぺんの若芽 -->',
    '  <path d="M 100 20 C 96 13 92 11 88 11 C 92 15 95 18 97 24 Z" fill="#68a365" stroke="#3a332c" stroke-width="3.4"/>',
    '  <path d="M 100 20 C 104 13 108 11 112 11 C 108 15 105 18 103 24 Z" fill="#68a365" stroke="#3a332c" stroke-width="3.4"/>',
    '  <!-- 小石 -->',
    '  <ellipse cx="70" cy="172" rx="7" ry="4" fill="#8e9aa3" stroke="#3a332c" stroke-width="3"/>',
    '  <ellipse cx="130" cy="171" rx="7" ry="4" fill="#8e9aa3" stroke="#3a332c" stroke-width="3"/>',
    '</g>'
  ].join('');

  /* =========================================================
     石 — 崖と大きな石（甲骨文「石」の張り出した崖＋四角い石に一致）
     ========================================================= */
  var ISHI_SVG = [
    '<g stroke-linecap="round" stroke-linejoin="round">',
    '  <!-- 崖（上に張り出した岩棚） -->',
    '  <path d="M 42 22 C 70 20 110 26 144 36 C 156 40 154 56 142 54 C 126 50 112 50 102 52 C 98 84 86 122 70 160 C 62 176 50 188 38 184 C 26 180 28 166 32 152 C 42 118 50 84 52 54 C 42 48 34 38 42 22 Z" fill="#8e9aa3" stroke="#3a332c" stroke-width="5.2"/>',
    '  <path d="M 52 34 C 78 32 110 38 138 44" fill="none" stroke="#cbd4db" stroke-width="4.6"/>',
    '  <path d="M 96 60 C 92 90 82 122 68 152" fill="none" stroke="#5d6870" stroke-width="3.6"/>',
    '  <path d="M 48 74 C 46 102 40 132 32 158" fill="none" stroke="#cbd4db" stroke-width="3.2"/>',
    '  <path d="M 60 92 L 54 98 M 82 104 L 74 112 M 44 126 L 38 134" fill="none" stroke="#5d6870" stroke-width="2.6"/>',
    '  <!-- 大きな石（四角いくぼみのある岩） -->',
    '  <path d="M 112 74 C 134 68 160 74 170 86 C 178 96 178 118 172 130 C 164 142 142 146 120 142 C 102 138 92 126 92 110 C 92 94 100 80 112 74 Z" fill="#8e9aa3" stroke="#3a332c" stroke-width="5.2"/>',
    '  <path d="M 104 82 C 122 74 148 78 162 88" fill="none" stroke="#cbd4db" stroke-width="4.2"/>',
    '  <path d="M 104 132 C 122 140 148 140 164 130" fill="none" stroke="#5d6870" stroke-width="3.4"/>',
    '  <path d="M 120 92 C 128 89 140 90 146 95 C 150 100 150 110 148 117 C 144 123 133 125 124 122 C 118 119 114 113 114 105 C 114 99 116 94 120 92 Z" fill="#5d6870" stroke="#3a332c" stroke-width="4.2"/>',
    '  <path d="M 122 98 C 130 95 138 96 144 100" fill="none" stroke="#8e9aa3" stroke-width="2.8"/>',
    '  <!-- 苔と草 -->',
    '  <path d="M 62 28 C 72 28 82 30 90 34" fill="none" stroke="#68a365" stroke-width="5"/>',
    '  <ellipse cx="104" cy="78" rx="10" ry="5" transform="rotate(-18 104 78)" fill="#68a365" stroke="#3a332c" stroke-width="3"/>',
    '  <path d="M 60 176 C 58 168 56 164 54 160 C 60 166 62 170 64 176 Z" fill="#68a365" stroke="#3a332c" stroke-width="3.2"/>',
    '  <path d="M 152 146 C 154 138 156 134 158 130 C 152 136 150 140 148 146 Z" fill="#68a365" stroke="#3a332c" stroke-width="3.2"/>',
    '</g>'
  ].join('');

  /* =========================================================
     木 — 均整のとれた甲骨文「木」骨格の樹木（林・森・校・村の部品にも再利用）
     ========================================================= */
  var KI_SVG = [
    '<g stroke-linecap="round" stroke-linejoin="round">',
    '  <!-- 根（左右へ張る） -->',
    '  <path d="M 94 140 C 86 157 74 172 62 180 C 54 185 64 189 74 184 C 86 178 96 167 102 154 Z" fill="#9e6d43" stroke="#3a332c" stroke-width="4.8"/>',
    '  <path d="M 106 140 C 114 157 126 172 138 180 C 146 185 136 189 126 184 C 114 178 104 167 98 154 Z" fill="#9e6d43" stroke="#3a332c" stroke-width="4.8"/>',
    '  <path d="M 95 146 C 95 161 95 174 95 183 C 95 188 105 188 105 183 C 105 174 105 161 105 146 Z" fill="#9e6d43" stroke="#3a332c" stroke-width="4.4"/>',
    '  <!-- 枝（左右へV字） -->',
    '  <path d="M 96 104 C 86 86 74 62 66 38 C 64 32 72 28 76 34 C 86 54 96 76 102 94 Z" fill="#9e6d43" stroke="#3a332c" stroke-width="4.8"/>',
    '  <path d="M 104 104 C 114 86 126 62 134 38 C 136 32 128 28 124 34 C 114 54 104 76 98 94 Z" fill="#9e6d43" stroke="#3a332c" stroke-width="4.8"/>',
    '  <!-- 幹 -->',
    '  <path d="M 93 34 C 93 74 92 114 92 148 L 108 148 C 108 114 107 74 107 34 Z" fill="#9e6d43" stroke="#3a332c" stroke-width="5"/>',
    '  <path d="M 97 50 C 96 80 96 110 96 140" fill="none" stroke="#d4ab82" stroke-width="3.6"/>',
    '  <path d="M 103 50 C 104 80 104 110 104 140" fill="none" stroke="#6b4527" stroke-width="2.8"/>',
    '  <!-- 葉のクラウン -->',
    '  <ellipse cx="72" cy="52" rx="17" ry="17" fill="#68a365" stroke="#3a332c" stroke-width="5"/>',
    '  <ellipse cx="128" cy="52" rx="17" ry="17" fill="#68a365" stroke="#3a332c" stroke-width="5"/>',
    '  <ellipse cx="100" cy="34" rx="21" ry="20" fill="#68a365" stroke="#3a332c" stroke-width="5"/>',
    '  <ellipse cx="84" cy="76" rx="12" ry="11" fill="#68a365" stroke="#3a332c" stroke-width="4.6"/>',
    '  <ellipse cx="116" cy="76" rx="12" ry="11" fill="#68a365" stroke="#3a332c" stroke-width="4.6"/>',
    '  <!-- 葉のハイライト・葉脈 -->',
    '  <ellipse cx="97" cy="27" rx="12" ry="6" fill="#b5dcb0"/>',
    '  <ellipse cx="66" cy="45" rx="8" ry="5" transform="rotate(-20 66 45)" fill="#b5dcb0"/>',
    '  <ellipse cx="122" cy="45" rx="8" ry="5" transform="rotate(20 122 45)" fill="#b5dcb0"/>',
    '  <path d="M 84 72 C 90 76 94 76 96 72 M 116 72 C 110 76 106 76 104 72" fill="none" stroke="#3f7340" stroke-width="2.6"/>',
    '  <path d="M 100 24 C 100 34 100 44 100 54" fill="none" stroke="#3f7340" stroke-width="2.6"/>',
    '  <path d="M 78 60 C 74 58 70 56 66 54 M 122 60 C 126 58 130 56 134 54" fill="none" stroke="#3f7340" stroke-width="2.4"/>',
    '</g>'
  ].join('');

  /* =========================================================
     竹 — 寄り添う二本の竹と笹の葉（甲骨文「竹」のΛ字＋垂れる葉に一致）
     ========================================================= */
  var TAKE_SVG = [
    '<g stroke-linecap="round" stroke-linejoin="round">',
    '  <!-- 左の竹笹（先へ垂れる葉） -->',
    '  <path d="M 76 86 C 60 94 36 112 18 138 C 30 142 48 136 62 122 C 72 112 78 98 76 86 Z" fill="#68a365" stroke="#3a332c" stroke-width="4.8"/>',
    '  <path d="M 66 114 C 56 130 44 154 36 176 C 46 178 56 168 62 154 C 68 140 70 126 66 114 Z" fill="#68a365" stroke="#3a332c" stroke-width="4.8"/>',
    '  <path d="M 54 126 C 58 142 64 162 74 178 C 82 180 84 172 80 162 C 74 146 66 132 54 126 Z" fill="#68a365" stroke="#3a332c" stroke-width="4.8"/>',
    '  <path d="M 70 96 C 54 108 36 122 24 134" fill="none" stroke="#b5dcb0" stroke-width="3.4"/>',
    '  <path d="M 62 122 C 54 138 46 156 41 170" fill="none" stroke="#b5dcb0" stroke-width="3"/>',
    '  <!-- 左の竹竿 -->',
    '  <path d="M 98 24 C 88 48 72 82 50 130" fill="none" stroke="#3a332c" stroke-width="18"/>',
    '  <path d="M 98 24 C 88 48 72 82 50 130" fill="none" stroke="#68a365" stroke-width="11"/>',
    '  <path d="M 97 28 C 88 50 74 80 54 124" fill="none" stroke="#b5dcb0" stroke-width="3"/>',
    '  <path d="M 84 58 L 94 62 M 74 86 L 84 90 M 62 114 L 72 118" fill="none" stroke="#3f7340" stroke-width="3.2"/>',
    '  <!-- 右の竹笹 -->',
    '  <path d="M 124 86 C 140 94 164 112 182 138 C 170 142 152 136 138 122 C 128 112 122 98 124 86 Z" fill="#68a365" stroke="#3a332c" stroke-width="4.8"/>',
    '  <path d="M 134 114 C 144 130 156 154 164 176 C 154 178 144 168 138 154 C 132 140 130 126 134 114 Z" fill="#68a365" stroke="#3a332c" stroke-width="4.8"/>',
    '  <path d="M 146 126 C 142 142 136 162 126 178 C 118 180 116 172 120 162 C 126 146 134 132 146 126 Z" fill="#68a365" stroke="#3a332c" stroke-width="4.8"/>',
    '  <path d="M 130 96 C 146 108 164 122 176 134" fill="none" stroke="#b5dcb0" stroke-width="3.4"/>',
    '  <path d="M 138 122 C 146 138 154 156 159 170" fill="none" stroke="#b5dcb0" stroke-width="3"/>',
    '  <!-- 右の竹竿 -->',
    '  <path d="M 102 24 C 112 48 128 82 150 130" fill="none" stroke="#3a332c" stroke-width="18"/>',
    '  <path d="M 102 24 C 112 48 128 82 150 130" fill="none" stroke="#68a365" stroke-width="11"/>',
    '  <path d="M 103 28 C 112 50 126 80 146 124" fill="none" stroke="#b5dcb0" stroke-width="3"/>',
    '  <path d="M 116 58 L 106 62 M 126 86 L 116 90 M 138 114 L 128 118" fill="none" stroke="#3f7340" stroke-width="3.2"/>',
    '  <!-- てっぺんの若葉 -->',
    '  <path d="M 100 12 C 92 18 88 26 90 34 C 96 28 100 22 100 12 Z" fill="#68a365" stroke="#3a332c" stroke-width="4"/>',
    '  <path d="M 100 12 C 108 18 112 26 110 34 C 104 28 100 22 100 12 Z" fill="#68a365" stroke="#3a332c" stroke-width="4"/>',
    '</g>'
  ].join('');

  /* =========================================================
     日 — 既存の共通部首「日」を再利用（金文「日」の丸い太陽に一致）
     ========================================================= */

  /* =========================================================
     月 — 三日月（甲骨文「月」の右にふくらむ月に一致）
     ========================================================= */
  var TSUKI_SVG = [
    '<g stroke-linecap="round" stroke-linejoin="round">',
    '  <path d="M 100 12 C 128 38 136 72 132 104 C 126 142 104 170 74 188 C 88 164 96 136 94 104 C 92 68 90 36 100 12 Z" fill="#e8b84b" stroke="#3a332c" stroke-width="5.5"/>',
    '  <path d="M 112 34 C 128 58 132 88 126 118" fill="none" stroke="#fae39e" stroke-width="5"/>',
    '  <path d="M 96 46 C 95 72 96 96 98 112" fill="none" stroke="#b58524" stroke-width="3.4"/>',
    '  <ellipse cx="116" cy="70" rx="7" ry="5" fill="#fae39e"/>',
    '  <ellipse cx="110" cy="132" rx="6" ry="4" transform="rotate(-18 110 132)" fill="#fae39e"/>',
    '  <ellipse cx="104" cy="48" rx="4" ry="3" fill="#fae39e"/>',
    '  <!-- 静かな月の暈（きらめき） -->',
    '  <path d="M 80 58 L 82 64 L 88 66 L 82 68 L 80 74 L 78 68 L 72 66 L 78 64 Z" fill="#fae39e" stroke="#3a332c" stroke-width="2.4"/>',
    '  <path d="M 74 150 L 75.5 154 L 79.5 155.5 L 75.5 157 L 74 161 L 72.5 157 L 68.5 155.5 L 72.5 154 Z" fill="#fae39e" stroke="#3a332c" stroke-width="2.2"/>',
    '</g>'
  ].join('');

  /* =========================================================
     火 — 薪の土台から中央高く左右やや低い3本の炎先が鋭く立ち上がる姿（甲骨文「火」「秋」「赤」準拠）
     ========================================================= */
  var HI_SVG = [
    '<g stroke-linecap="round" stroke-linejoin="round">',
    '  <!-- 薪と土の火床（土台） -->',
    '  <path d="M 28 164 L 172 152 C 178 152 180 160 174 164 L 30 176 C 24 176 22 166 28 164 Z" fill="#9e6d43" stroke="#3a332c" stroke-width="4.8"/>',
    '  <path d="M 28 152 L 172 164 C 178 166 176 176 170 176 L 26 164 C 20 160 22 152 28 152 Z" fill="#9e6d43" stroke="#3a332c" stroke-width="4.8"/>',
    '  <path d="M 40 160 L 158 170" fill="none" stroke="#d4ab82" stroke-width="3.2"/>',
    '  <path d="M 42 170 L 158 160" fill="none" stroke="#6b4527" stroke-width="2.6"/>',
    '  <!-- 外炎: 中央がいちばん高く左右がやや低い3本の鋭い炎先 -->',
    '  <path d="M 38 158 C 24 134 22 98 30 50 C 44 68 56 88 64 106 C 68 74 82 42 100 18 C 118 42 132 74 136 106 C 144 88 156 68 170 50 C 178 98 176 134 162 158 C 144 168 122 172 100 172 C 78 172 56 168 38 158 Z" fill="#e36846" stroke="#3a332c" stroke-width="5.2"/>',
    '  <!-- 外炎の濃色の影（右縁・炎の付け根） -->',
    '  <path d="M 166 74 C 170 106 166 136 154 154 C 138 164 120 168 100 168" fill="none" stroke="#b34224" stroke-width="5"/>',
    '  <path d="M 36 74 C 32 104 34 132 46 150" fill="none" stroke="#f8b195" stroke-width="3.6"/>',
    '  <!-- 中炎（橙金） -->',
    '  <path d="M 52 158 C 44 138 42 112 46 86 C 56 100 66 114 72 126 C 76 98 86 72 100 48 C 114 72 124 98 128 126 C 134 114 144 100 154 86 C 158 112 156 138 148 158 C 132 164 116 166 100 166 C 84 166 68 164 52 158 Z" fill="#e8b84b"/>',
    '  <!-- 内炎（明るい淡黄） -->',
    '  <path d="M 70 158 C 66 140 70 120 78 106 C 82 114 86 122 88 128 C 90 110 94 94 100 80 C 106 94 110 110 112 128 C 114 122 118 114 122 106 C 130 120 134 140 130 158 C 120 162 110 164 100 164 C 90 164 80 162 70 158 Z" fill="#fae39e"/>',
    '  <path d="M 88 158 C 86 146 92 134 100 124 C 108 134 114 146 112 158 Z" fill="#fff6e8"/>',
    '  <!-- 立ちのぼる小さな火の粉の粒 -->',
    '  <circle cx="62" cy="52" r="4.2" fill="#e8b84b" stroke="#3a332c" stroke-width="2.6"/>',
    '  <circle cx="140" cy="46" r="3.8" fill="#fae39e" stroke="#3a332c" stroke-width="2.4"/>',
    '</g>'
  ].join('');

  /* =========================================================
     水 — 中央の流れと四つの水滴（甲骨文「水」の骨格に一致）
     ========================================================= */
  var MIZU_SVG = [
    '<g stroke-linecap="round" stroke-linejoin="round">',
    '  <!-- 中央の流れ -->',
    '  <path d="M 108 20 C 96 42 94 62 100 82 C 106 102 116 114 114 134 C 112 152 102 168 100 180" fill="none" stroke="#3a332c" stroke-width="22"/>',
    '  <path d="M 108 20 C 96 42 94 62 100 82 C 106 102 116 114 114 134 C 112 152 102 168 100 180" fill="none" stroke="#5fa8cc" stroke-width="15"/>',
    '  <path d="M 107 26 C 98 46 98 64 103 82 C 108 100 116 114 113 132" fill="none" stroke="#bce2f2" stroke-width="4"/>',
    '  <!-- 4つの水滴 -->',
    '  <path d="M 82 46 C 90 60 90 78 82 86 C 74 78 74 60 82 46 Z" fill="#5fa8cc" stroke="#3a332c" stroke-width="5"/>',
    '  <path d="M 128 62 C 136 74 136 90 128 98 C 120 90 120 74 128 62 Z" fill="#5fa8cc" stroke="#3a332c" stroke-width="5"/>',
    '  <path d="M 80 134 C 89 148 89 166 80 176 C 71 166 71 148 80 134 Z" fill="#5fa8cc" stroke="#3a332c" stroke-width="5"/>',
    '  <path d="M 138 140 C 147 154 147 172 138 182 C 129 172 129 154 138 140 Z" fill="#5fa8cc" stroke="#3a332c" stroke-width="5"/>',
    '  <ellipse cx="80" cy="64" rx="2.6" ry="7" fill="#ffffff" opacity="0.85"/>',
    '  <ellipse cx="126" cy="78" rx="2.4" ry="6" fill="#ffffff" opacity="0.85"/>',
    '  <ellipse cx="78" cy="152" rx="2.6" ry="7" fill="#ffffff" opacity="0.85"/>',
    '  <ellipse cx="136" cy="158" rx="2.6" ry="7" fill="#ffffff" opacity="0.85"/>',
    '  <ellipse cx="111" cy="70" rx="2.2" ry="7" fill="#ffffff" opacity="0.8"/>',
    '  <!-- きらめき -->',
    '  <path d="M 104 32 L 105.5 37 L 110.5 38.5 L 105.5 40 L 104 45 L 102.5 40 L 97.5 38.5 L 102.5 37 Z" fill="#fdfaf3" stroke="#3a332c" stroke-width="2.2"/>',
    '  <path d="M 114 150 L 115.5 154 L 119.5 155.5 L 115.5 157 L 114 161 L 112.5 157 L 108.5 155.5 L 112.5 154 Z" fill="#fdfaf3" stroke="#3a332c" stroke-width="2.2"/>',
    '</g>'
  ].join('');

  /* =========================================================
     天 — 天の雲帯と大の字に立つ人（甲骨文「天」の骨格に一致）
     ========================================================= */
  var TEN_SVG = [
    '<g stroke-linecap="round" stroke-linejoin="round">',
    '  <!-- 頭頂を指し示す印（のちの上の横画「一」の元） -->',
    '  <path d="M 66 12 C 82 8 118 8 134 12 C 140 14 140 24 134 26 C 118 23 82 23 66 26 C 60 24 60 14 66 12 Z" fill="#e8b84b" stroke="#3a332c" stroke-width="5"/>',
    '  <path d="M 74 16 C 90 13 110 13 126 16" fill="none" stroke="#fae39e" stroke-width="3.4"/>',
    '  <path d="M 100 26 L 108 38 L 100 50 L 92 38 Z" fill="#fae39e" stroke="#3a332c" stroke-width="3.8"/>',
    '  <!-- 脚 -->',
    '  <path d="M 100 128 C 92 146 82 164 76 180 C 72 186 82 188 86 182 C 94 168 102 152 108 136 Z" fill="#4d7ea8" stroke="#3a332c" stroke-width="4.8"/>',
    '  <path d="M 100 128 C 108 146 118 164 124 180 C 128 186 118 188 114 182 C 106 168 98 152 92 136 Z" fill="#4d7ea8" stroke="#3a332c" stroke-width="4.8"/>',
    '  <ellipse cx="80" cy="183" rx="8" ry="5" fill="#f4dec2" stroke="#3a332c" stroke-width="4"/>',
    '  <ellipse cx="120" cy="183" rx="8" ry="5" fill="#f4dec2" stroke="#3a332c" stroke-width="4"/>',
    '  <!-- 両腕（斜め下へ広げる） -->',
    '  <path d="M 100 88 C 88 90 72 96 56 102 C 50 105 52 113 60 112 C 76 110 90 104 100 100 Z" fill="#4d7ea8" stroke="#3a332c" stroke-width="4.8"/>',
    '  <circle cx="56" cy="107" r="6.5" fill="#f4dec2" stroke="#3a332c" stroke-width="4"/>',
    '  <path d="M 100 88 C 112 88 128 92 144 96 C 152 98 150 108 142 106 C 126 102 112 98 100 100 Z" fill="#4d7ea8" stroke="#3a332c" stroke-width="4.8"/>',
    '  <circle cx="145" cy="101" r="6.5" fill="#f4dec2" stroke="#3a332c" stroke-width="4"/>',
    '  <!-- 胴体 -->',
    '  <path d="M 100 70 C 108 70 114 78 114 90 C 114 106 112 120 108 130 L 92 130 C 88 120 86 106 86 90 C 86 78 92 70 100 70 Z" fill="#4d7ea8" stroke="#3a332c" stroke-width="5"/>',
    '  <path d="M 94 76 C 92 90 93 104 96 116" fill="none" stroke="#9fc3e0" stroke-width="3.6"/>',
    '  <!-- 頭（正面・大きな頭） -->',
    '  <circle cx="100" cy="62" r="13" fill="#f4dec2" stroke="#3a332c" stroke-width="4.8"/>',
    '  <path d="M 87 58 C 86 46 114 46 113 58 C 108 51 92 51 87 58 Z" fill="#3a332c" stroke="#3a332c" stroke-width="3.6"/>',
    '  <!-- 顔 -->',
    '  <circle cx="95" cy="63" r="1.8" fill="#3a332c"/>',
    '  <circle cx="105" cy="63" r="1.8" fill="#3a332c"/>',
    '  <path d="M 96 69 C 98 71 102 71 104 69" fill="none" stroke="#3a332c" stroke-width="2.4"/>',
    '  <circle cx="89.5" cy="68" r="3.2" fill="#f8b195"/>',
    '  <circle cx="110.5" cy="68" r="3.2" fill="#f8b195"/>',
    '</g>'
  ].join('');

  /* =========================================================
     気（氣） — 立ちのぼる雲気と米（小篆「氣」の骨格に一致）
     ========================================================= */
  var KIKE_SVG = [
    '<g stroke-linecap="round" stroke-linejoin="round">',
    '  <!-- 立ちのぼる雲気（3本のうねり） -->',
    '  <path d="M 58 16 C 50 26 54 34 70 36 C 96 39 124 34 142 44" fill="none" stroke="#3a332c" stroke-width="16"/>',
    '  <path d="M 58 16 C 50 26 54 34 70 36 C 96 39 124 34 142 44" fill="none" stroke="#bce2f2" stroke-width="10"/>',
    '  <path d="M 57 20 C 52 28 56 33 70 35 C 92 37 114 34 132 40" fill="none" stroke="#ffffff" stroke-width="3"/>',
    '  <path d="M 52 50 C 62 58 80 58 100 56 C 120 54 136 56 146 66" fill="none" stroke="#3a332c" stroke-width="15"/>',
    '  <path d="M 52 50 C 62 58 80 58 100 56 C 120 54 136 56 146 66" fill="none" stroke="#bce2f2" stroke-width="9"/>',
    '  <path d="M 54 53 C 64 57 82 57 100 55 C 118 53 130 54 140 60" fill="none" stroke="#ffffff" stroke-width="2.8"/>',
    '  <path d="M 52 76 C 64 84 84 84 104 82 C 124 80 136 86 142 98 C 148 112 144 128 146 144 C 148 158 148 168 148 178" fill="none" stroke="#3a332c" stroke-width="15"/>',
    '  <path d="M 52 76 C 64 84 84 84 104 82 C 124 80 136 86 142 98 C 148 112 144 128 146 144 C 148 158 148 168 148 178" fill="none" stroke="#bce2f2" stroke-width="9"/>',
    '  <path d="M 54 79 C 66 82 84 82 104 80 C 122 78 134 84 140 96 C 145 110 142 126 144 142" fill="none" stroke="#ffffff" stroke-width="2.8"/>',
    '  <!-- 米（稲）の茎と枝 -->',
    '  <path d="M 100 74 L 100 184" fill="none" stroke="#3a332c" stroke-width="16"/>',
    '  <path d="M 100 74 L 100 184" fill="none" stroke="#68a365" stroke-width="10"/>',
    '  <path d="M 66 108 L 134 108" fill="none" stroke="#3a332c" stroke-width="15"/>',
    '  <path d="M 66 108 L 134 108" fill="none" stroke="#68a365" stroke-width="9"/>',
    '  <path d="M 84 80 L 72 102" fill="none" stroke="#3a332c" stroke-width="13"/>',
    '  <path d="M 84 80 L 72 102" fill="none" stroke="#68a365" stroke-width="8"/>',
    '  <path d="M 116 80 L 128 102" fill="none" stroke="#3a332c" stroke-width="13"/>',
    '  <path d="M 116 80 L 128 102" fill="none" stroke="#68a365" stroke-width="8"/>',
    '  <path d="M 90 118 C 84 138 80 158 78 176" fill="none" stroke="#3a332c" stroke-width="14"/>',
    '  <path d="M 90 118 C 84 138 80 158 78 176" fill="none" stroke="#68a365" stroke-width="8"/>',
    '  <path d="M 110 118 C 116 138 122 158 128 176" fill="none" stroke="#3a332c" stroke-width="14"/>',
    '  <path d="M 110 118 C 116 138 122 158 128 176" fill="none" stroke="#68a365" stroke-width="8"/>',
    '  <!-- 稲の実（金） -->',
    '  <ellipse cx="78" cy="90" rx="5" ry="3.4" transform="rotate(-40 78 90)" fill="#e8b84b" stroke="#3a332c" stroke-width="2.4"/>',
    '  <ellipse cx="122" cy="90" rx="5" ry="3.4" transform="rotate(40 122 90)" fill="#e8b84b" stroke="#3a332c" stroke-width="2.4"/>',
    '  <ellipse cx="84" cy="132" rx="5" ry="3.4" transform="rotate(-62 84 132)" fill="#e8b84b" stroke="#3a332c" stroke-width="2.4"/>',
    '  <ellipse cx="116" cy="132" rx="5" ry="3.4" transform="rotate(62 116 132)" fill="#e8b84b" stroke="#3a332c" stroke-width="2.4"/>',
    '  <ellipse cx="80" cy="158" rx="5" ry="3.4" transform="rotate(-74 80 158)" fill="#e8b84b" stroke="#3a332c" stroke-width="2.4"/>',
    '  <ellipse cx="122" cy="158" rx="5" ry="3.4" transform="rotate(74 122 158)" fill="#e8b84b" stroke="#3a332c" stroke-width="2.4"/>',
    '  <!-- 茎のハイライト -->',
    '  <path d="M 97 84 L 97 174" fill="none" stroke="#b5dcb0" stroke-width="3"/>',
    '  <path d="M 70 105 L 130 105" fill="none" stroke="#b5dcb0" stroke-width="2.8"/>',
    '</g>'
  ].join('');

  /* =========================================================
     空 — 上に洞窟（穴）、下に木の道具（工）の2段構成（部品古文字「空」に一致）
     ========================================================= */
  var KU_SVG = [
    '<g stroke-linecap="round" stroke-linejoin="round">',
    '<!-- 洞窟の奥のあたたかな光 -->',
    '<path d="M 60 112 L 60 66 C 60 56 72 52 86 54 C 93 55 96 59 98 63 C 99 65 101 65 102 63 C 104 59 107 55 114 54 C 128 52 140 56 140 66 L 140 112 Z" fill="#fbe8b8"/>',
    '<path d="M 72 112 L 72 80 C 72 70 84 66 100 66 C 116 66 128 70 128 80 L 128 112 Z" fill="#f6d483" opacity="0.8"/>',
    '<!-- 岩の洞窟（左右の壁と上部のアーチ・天井の突起） -->',
    '<path d="M 48 113 L 48 58 C 48 38 69 27 92 25 C 96 19 104 19 108 25 C 131 27 152 38 152 58 L 152 113 L 139 113 L 139 64 C 139 56 128 53 116 54 C 108 55 104 58 102 62 C 101 64 99 64 98 62 C 96 58 92 55 84 54 C 72 53 61 56 61 64 L 61 113 Z" fill="#8e9aa3" stroke="#3a332c" stroke-width="5"/>',
    '<!-- 岩のハイライトと影 -->',
    '<path d="M 52 104 L 52 58 C 52 42 66 32 84 27" fill="none" stroke="#cbd4db" stroke-width="4.4"/>',
    '<path d="M 148 106 L 148 58 C 148 46 140 38 128 32" fill="none" stroke="#5d6870" stroke-width="3.8"/>',
    '<path d="M 112 21 C 124 25 134 32 142 42" fill="none" stroke="#cbd4db" stroke-width="3"/>',
    '<!-- 岩肌のひび割れ -->',
    '<path d="M 150 84 L 144 92 L 148 99" fill="none" stroke="#5d6870" stroke-width="2.4"/>',
    '<path d="M 50 88 L 56 95 L 52 102" fill="none" stroke="#5d6870" stroke-width="2.4"/>',
    '<!-- 穴（丸い窓）二つ -->',
    '<circle cx="72" cy="46" r="11.5" fill="#fdf3dc" stroke="#3a332c" stroke-width="4.6"/>',
    '<circle cx="128" cy="49" r="12.5" fill="#fdf3dc" stroke="#3a332c" stroke-width="4.6"/>',
    '<path d="M 66 50 C 68 54 74 55 78 52" fill="none" stroke="#c8b48a" stroke-width="2.6"/>',
    '<path d="M 122 54 C 125 58 131 58 135 55" fill="none" stroke="#c8b48a" stroke-width="2.6"/>',
    '<!-- 屋根の苔 -->',
    '<path d="M 58 34 C 60 27 68 24 76 26 C 78 30 74 34 68 35 C 64 36 60 36 58 34 Z" fill="#7fae5a" stroke="#3a332c" stroke-width="3"/>',
    '<path d="M 120 24 C 126 23 134 27 136 33 C 132 35 126 34 122 31 C 119 29 118 26 120 24 Z" fill="#7fae5a" stroke="#3a332c" stroke-width="3"/>',
    '<!-- 天井から垂れる小さなしずく石 -->',
    '<path d="M 96 70 L 99 80 L 102 70 Z" fill="#cbd4db" stroke="#3a332c" stroke-width="2.6"/>',
    '<!-- 洞窟の入口の小石 -->',
    '<path d="M 64 110 C 68 104 76 104 79 109 C 76 113 67 114 64 110 Z" fill="#cbd4db" stroke="#3a332c" stroke-width="2.8"/>',
    '<!-- 下の道具（工）: 木の台と柱 -->',
    '<rect x="66" y="119" width="64" height="12" rx="6" fill="#d09a5c" stroke="#3a332c" stroke-width="4.6"/>',
    '<path d="M 72 122 C 84 120 112 120 124 122" fill="none" stroke="#ecc28c" stroke-width="2.8"/>',
    '<rect x="93" y="127" width="15" height="44" rx="6" fill="#c08a4f" stroke="#3a332c" stroke-width="4.6"/>',
    '<rect x="52" y="163" width="100" height="12" rx="6" fill="#d09a5c" stroke="#3a332c" stroke-width="4.6" transform="rotate(-1.5 102 169)"/>',
    '<path d="M 62 169 C 88 168 120 167 142 167" fill="none" stroke="#ecc28c" stroke-width="2.8"/>',
    '<!-- 柱の表情（にっこり） -->',
    '<circle cx="97" cy="140" r="2.2" fill="#3a332c"/>',
    '<circle cx="104" cy="140" r="2.2" fill="#3a332c"/>',
    '<path d="M 97 147 C 99 150 102 150 104 147" fill="none" stroke="#3a332c" stroke-width="2.4"/>',
    '<!-- ひもを巻いたアクセント -->',
    '<path d="M 93 154 C 99 157 103 157 108 154" fill="none" stroke="#e8c56a" stroke-width="4"/>',
    '<path d="M 93 159 C 99 162 103 162 108 159" fill="none" stroke="#e8c56a" stroke-width="4"/>',
    '<!-- きらめき -->',
    '<path d="M 84 30 L 86 35 L 91 37 L 86 39 L 84 44 L 82 39 L 77 37 L 82 35 Z" fill="#fdf3dc"/>',
    '</g>'
  ].join('');

  window.APP17_V2_ITEMS.push(
    {
      char: '山',
      mode: 'pictograph',
      illustrationSvg: YAMA_SVG
    },
    {
      char: '川',
      mode: 'pictograph',
      illustrationSvg: KAWA_SVG
    },
    {
      char: '田',
      mode: 'pictograph',
      illustrationSvg: TA_SVG
    },
    {
      char: '土',
      mode: 'pictograph',
      illustrationSvg: TSUCHI_SVG
    },
    {
      char: '石',
      mode: 'pictograph',
      illustrationSvg: ISHI_SVG
    },
    {
      char: '木',
      mode: 'pictograph',
      illustrationSvg: KI_SVG
    },
    /* 林（木×2・甲骨文の左右の木の配置に一致） */
    {
      char: '林',
      mode: 'ideograph',
      components: [
        { glyph: '木', label: 'き（左）' },
        { glyph: '木', label: 'き（右）' }
      ],
      illustrationParts: [
        { part: '木', box: { x: -36.1, y: 4.6, w: 185.0, h: 194.9 }, preserveAspectRatio: 'none' },
        { part: '木', box: { x: 46.5, y: 4.6, w: 190.0, h: 194.9 }, preserveAspectRatio: 'none' }
      ]
    },
    /* 森（木×3・甲骨文の上の木＋左右下の木の配置に一致） */
    {
      char: '森',
      mode: 'ideograph',
      components: [
        { glyph: '木', label: 'き（上）' },
        { glyph: '木', label: 'き（左下）' },
        { glyph: '木', label: 'き（右下）' }
      ],
      illustrationParts: [
        { part: '木', box: { x: 33.5, y: 5.5, w: 112.9, h: 95.0 }, preserveAspectRatio: 'none' },
        { part: '木', box: { x: 19.5, y: 86.7, w: 112.9, h: 106.0 }, preserveAspectRatio: 'none' },
        { part: '木', box: { x: 68.9, y: 50.8, w: 115.3, h: 145.0 }, preserveAspectRatio: 'none' }
      ]
    },
    {
      char: '竹',
      mode: 'pictograph',
      illustrationSvg: TAKE_SVG
    },
    /* 草（艹＋早・上下配置） */
    {
      char: '草',
      mode: 'phono',
      components: [
        { glyph: '艹', label: 'くさかんむり（草）' },
        { glyph: '早', label: 'ソウ（音）' }
      ],
      illustrationParts: [
        { part: '艹', box: { x: 7.7, y: 20.8, w: 184.6, h: 64.4 }, preserveAspectRatio: 'none' },
        { part: '早', box: { x: 18.1, y: 81.0, w: 163.8, h: 100.0 }, preserveAspectRatio: 'none' }
      ]
    },
    /* 花（艹＋化・上下配置） */
    {
      char: '花',
      mode: 'phono',
      components: [
        { glyph: '艹', label: 'くさかんむり（花）' },
        { glyph: '化', label: 'カ（音）' }
      ],
      illustrationParts: [
        { part: '艹', box: { x: -14.3, y: 23.1, w: 228.6, h: 58.9 }, preserveAspectRatio: 'none' },
        { part: '化', box: { x: 11.0, y: 76.3, w: 170.9, h: 101.3 }, preserveAspectRatio: 'none' }
      ]
    },
    /* 日（既存の共通部首「日」を再利用） */
    {
      char: '日', originFit: 1,
      mode: 'pictograph',
      illustrationParts: [
        { part: '日', box: { x: 21.8, y: 22.5, w: 157.6, h: 156 }, preserveAspectRatio: 'none' }
      ]
    },
    {
      char: '月',
      mode: 'pictograph',
      illustrationSvg: TSUKI_SVG
    },
    {
      char: '火',
      mode: 'pictograph',
      illustrationSvg: HI_SVG
    },
    {
      char: '水',
      mode: 'pictograph',
      illustrationSvg: MIZU_SVG
    },
    /* 空（穴＋工・上下配置） */
    {
      char: '空',
      mode: 'phono',
      components: [
        { glyph: '穴', label: 'あな（穴）' },
        { glyph: '工', label: 'コウ（音）' }
      ],
      illustrationParts: [
        { part: '穴', box: { x: 22, y: -4, w: 156, h: 106 }, preserveAspectRatio: 'none' },
        { part: '工', box: { x: 26, y: 84, w: 148, h: 100 }, preserveAspectRatio: 'none' }
      ]
    },
    {
      char: '天',
      mode: 'pictograph',
      illustrationSvg: TEN_SVG
    },
    {
      char: '気',
      mode: 'ideograph',
      components: [
        { glyph: '气', label: '立ちのぼる雲気（气）' },
        { glyph: '米', label: '米（こめ）' }
      ],
      illustrationSvg: KIKE_SVG
    },
    /* 金（二つの金属塊＋口を伏せた鈴「今」＋青銅の斧「王」・西周金文の配置に一致） */
    {
      char: '金',
      mode: 'phono',
      components: [
        { glyph: '呂・王', label: '金属の塊と青銅の斧' },
        { glyph: '今', label: 'キン（音）' }
      ],
      illustrationParts: [
        { part: '金属粒', box: { x: 14, y: 52, w: 86, h: 124 }, preserveAspectRatio: 'none' },
        { part: '今', box: { x: 78, y: 2, w: 114, h: 108 }, preserveAspectRatio: 'none' },
        { part: '青銅斧', box: { x: 84, y: 84, w: 108, h: 108 }, preserveAspectRatio: 'none' }
      ]
    }
  );

})();
