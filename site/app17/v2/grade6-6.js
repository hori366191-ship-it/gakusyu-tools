/* app17 v2 小6 漢字の成り立ち（バッチ 6-6: 24字）
 * 形声: 宅・担・探・誕・段・暖・値・宙・忠・著・庁・頂・腸・潮・賃・痛・敵・討・糖・難
 * 会意: 展・党・届・乳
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

  /* 共通: 屋根（宀）— 宅・宙で同じ形の入り母屋のやね */
  function mianRoof() {
    return [
      '  <!-- 宀: 左右にのびる屋根（入り母屋） -->',
      '  <path d="M 40 66 C 62 48 86 28 105 20 C 124 28 148 48 170 66 C 172 74 166 80 154 78 C 136 64 120 52 105 46 C 90 52 74 64 56 78 C 44 80 38 74 40 66 Z" fill="#9e6d43" stroke="#3a332c" stroke-width="5"/>',
      '  <path d="M 66 54 C 82 40 96 30 105 26 C 114 30 128 40 144 54" fill="none" stroke="#d4ab82" stroke-width="3.4"/>',
      '  <path d="M 82 60 C 92 52 98 46 105 42 C 112 46 118 52 128 60" fill="none" stroke="#6b4527" stroke-width="2.6"/>',
      '  <!-- 屋根の左右の柱 -->',
      '  <path d="M 54 72 C 54 66 60 62 68 62 C 76 62 82 66 82 72 L 82 90 C 82 96 76 100 68 100 C 60 100 54 96 54 90 Z" fill="#9e6d43" stroke="#3a332c" stroke-width="4.8"/>',
      '  <path d="M 128 72 C 128 66 134 62 142 62 C 150 62 156 66 156 72 L 156 90 C 156 96 150 100 142 100 C 134 100 128 96 128 90 Z" fill="#9e6d43" stroke="#3a332c" stroke-width="4.8"/>',
      '  <path d="M 62 74 L 62 88 M 74 74 L 74 88 M 136 74 L 136 88 M 148 74 L 148 88" fill="none" stroke="#d4ab82" stroke-width="2.6"/>'
    ].join('\n');
  }

  /* 共通: 手（扌）— 担・探で使う、指を開いて立てた手 */
  function tehenHand() {
    return [
      '  <!-- 扌: 指を開いて上にのばす手 -->',
      '  <path d="M 22 184 C 20 156 22 132 28 112 L 50 112 C 54 134 54 160 52 184 Z" fill="#f4dec2" stroke="#3a332c" stroke-width="4.8"/>',
      '  <path d="M 20 116 C 16 96 24 84 36 84 C 50 84 56 96 54 116 Z" fill="#f4dec2" stroke="#3a332c" stroke-width="4.8"/>',
      '  <path d="M 23 90 C 19 70 21 48 29 32 C 35 48 36 70 34 90 Z" fill="#f4dec2" stroke="#3a332c" stroke-width="4.2"/>',
      '  <path d="M 33 86 C 32 62 36 42 42 28 C 48 46 47 68 45 88 Z" fill="#f4dec2" stroke="#3a332c" stroke-width="4.2"/>',
      '  <path d="M 44 94 C 50 84 56 76 62 70 C 64 80 58 94 52 104 Z" fill="#f4dec2" stroke="#3a332c" stroke-width="4"/>',
      '  <path d="M 30 68 L 30 84 M 40 64 L 40 82" fill="none" stroke="#d4ab82" stroke-width="2.4"/>',
      '  <!-- そで（藍） -->',
      '  <path d="M 18 154 C 30 148 44 148 54 154 L 54 184 C 42 188 28 188 18 184 Z" fill="#4d7ea8" stroke="#3a332c" stroke-width="4.8"/>',
      '  <path d="M 24 162 C 32 158 42 158 48 162" fill="none" stroke="#9fc3e0" stroke-width="3"/>'
    ].join('\n');
  }

  /* =========================================================
     宅 — 小篆「宅」: 屋根（宀）＋音の「乇（タク）」
     上に大きな入り母屋のやね、下に土をつらぬく芽の茎
     ========================================================= */
  var TAKU_SVG = [
    '<g stroke-linecap="round" stroke-linejoin="round">',
    mianRoof(),
    '  <!-- 乇: 土をつらぬく芽（たて棒） -->',
    '  <path d="M 98 184 C 96 152 98 124 104 98 C 110 124 112 152 110 184 Z" fill="#68a365" stroke="#3a332c" stroke-width="4.8"/>',
    '  <path d="M 80 132 C 92 122 116 116 142 120 C 130 134 102 142 80 132 Z" fill="#8fbf6a" stroke="#3a332c" stroke-width="4.4"/>',
    '  <path d="M 92 128 C 104 124 118 122 130 122" fill="none" stroke="#3f7340" stroke-width="2.8"/>',
    '  <circle cx="104" cy="92" r="8" fill="#b5dcb0" stroke="#3a332c" stroke-width="4"/>',
    '  <!-- 土のもりあがり -->',
    '  <path d="M 70 182 C 84 174 124 174 140 182 C 124 190 86 190 70 182 Z" fill="#9e6d43" stroke="#3a332c" stroke-width="4.4"/>',
    '  ' + sparkle(26, 112, 4.2),
    '  ' + sparkle(176, 128, 4),
    '</g>'
  ].join('');

  /* =========================================================
     担 — 小篆「担」: 手（扌）＋音の「旦（タン）」
     左に指をのばす手、右に朝日の玉と大地の台
     ========================================================= */
  var TAN_SVG = [
    '<g stroke-linecap="round" stroke-linejoin="round">',
    tehenHand(),
    '  <!-- 旦: 朝日（まるい太陽） -->',
    '  <circle cx="120" cy="78" r="36" fill="#e8b84b" stroke="#3a332c" stroke-width="5"/>',
    '  <path d="M 98 64 C 106 52 124 48 138 54" fill="none" stroke="#fae39e" stroke-width="4.4"/>',
    '  <path d="M 100 92 C 108 102 124 104 136 98" fill="none" stroke="#b58524" stroke-width="3.4"/>',
    '  <circle cx="120" cy="78" r="8" fill="#e36846" stroke="#3a332c" stroke-width="3.6"/>',
    '  <!-- 旦: 大地の台（上の横棒と受け皿） -->',
    '  <path d="M 80 128 C 98 120 142 120 160 128 C 166 134 162 142 152 144 L 88 144 C 78 142 74 134 80 128 Z" fill="#c08f5b" stroke="#3a332c" stroke-width="5"/>',
    '  <path d="M 86 146 L 154 146 C 158 160 156 176 146 183 C 130 190 110 190 94 183 C 84 176 82 160 86 146 Z" fill="#9e6d43" stroke="#3a332c" stroke-width="5"/>',
    '  <path d="M 98 158 C 110 154 130 154 142 158" fill="none" stroke="#d4ab82" stroke-width="3.4"/>',
    '  <circle cx="106" cy="172" r="3.4" fill="#fae39e"/>',
    '  <circle cx="120" cy="174" r="3.4" fill="#fae39e"/>',
    '  <circle cx="134" cy="172" r="3.4" fill="#fae39e"/>',
    '  ' + sparkle(166, 110, 4.2),
    '  ' + sparkle(70, 116, 4),
    '</g>'
  ].join('');

  /* =========================================================
     探 — 小篆「探」: 手（扌）＋音の「罙（タン）」
     右は穴（あな）の下に木がはえる形
     ========================================================= */
  var TAN2_SVG = [
    '<g stroke-linecap="round" stroke-linejoin="round">',
    tehenHand(),
    '  <!-- 穴: 洞窟のやねと2つのあな -->',
    '  <path d="M 68 88 C 74 54 96 28 134 28 C 152 42 160 62 162 88 C 152 94 140 94 132 88 C 128 70 122 58 114 52 C 104 60 98 74 96 88 C 88 94 76 94 68 88 Z" fill="#8e9aa3" stroke="#3a332c" stroke-width="5"/>',
    '  <path d="M 84 60 C 92 44 104 36 116 34" fill="none" stroke="#cbd4db" stroke-width="3.4"/>',
    '  <circle cx="94" cy="72" r="11" fill="#fdfaf3" stroke="#3a332c" stroke-width="4.4"/>',
    '  <circle cx="134" cy="72" r="11" fill="#fdfaf3" stroke="#3a332c" stroke-width="4.4"/>',
    '  <!-- 木: 木の木（上枝と下根） -->',
    '  <path d="M 102 108 C 108 102 116 102 120 108 L 120 182 C 114 190 104 190 98 182 Z" fill="#9e6d43" stroke="#3a332c" stroke-width="4.8"/>',
    '  <path d="M 104 126 C 92 114 80 106 68 102 C 80 98 98 106 110 120 Z" fill="#68a365" stroke="#3a332c" stroke-width="4.2"/>',
    '  <path d="M 118 126 C 132 114 146 106 160 102 C 148 98 130 106 114 120 Z" fill="#68a365" stroke="#3a332c" stroke-width="4.2"/>',
    '  <path d="M 104 156 C 92 164 82 176 74 186 C 86 182 100 170 110 160 Z" fill="#8fbf6a" stroke="#3a332c" stroke-width="4.2"/>',
    '  <path d="M 116 156 C 128 164 138 176 146 186 C 134 182 120 170 110 160 Z" fill="#8fbf6a" stroke="#3a332c" stroke-width="4.2"/>',
    '  <circle cx="68" cy="101" r="6" fill="#b5dcb0" stroke="#3a332c" stroke-width="3.4"/>',
    '  <circle cx="160" cy="101" r="6" fill="#b5dcb0" stroke="#3a332c" stroke-width="3.4"/>',
    '  ' + sparkle(176, 46, 4),
    '  ' + sparkle(60, 134, 4),
    '</g>'
  ].join('');

  /* =========================================================
     誕 — 小篆「誕」: ことば（言）＋音の「延（タン）」
     左に口とことばのしるし、右にのびる歩み（廴）
     ========================================================= */
  var TAN3_SVG = [
    '<g stroke-linecap="round" stroke-linejoin="round">',
    '  <!-- 言: ことばのしるし（上の横棒） -->',
    '  <path d="M 28 38 C 46 28 74 28 90 38 C 92 46 86 52 76 54 L 42 54 C 32 52 26 44 28 38 Z" fill="#fae39e" stroke="#3a332c" stroke-width="4.8"/>',
    '  <path d="M 42 42 C 54 38 68 38 80 42" fill="none" stroke="#b58524" stroke-width="3"/>',
    '  <!-- ことばの小さなしるし -->',
    '  <path d="M 48 66 C 54 62 62 62 66 66 C 62 72 54 72 48 66 Z" fill="#5fa8cc" stroke="#3a332c" stroke-width="3.6"/>',
    '  <path d="M 70 66 C 76 62 84 62 88 66 C 84 72 76 72 70 66 Z" fill="#5fa8cc" stroke="#3a332c" stroke-width="3.6"/>',
    '  <!-- 言: 口（大きな口） -->',
    '  <path d="M 34 126 C 34 114 44 108 58 108 C 72 108 86 114 86 126 L 84 170 C 84 180 74 186 60 186 C 46 186 36 180 36 170 Z" fill="#f4dec2" stroke="#3a332c" stroke-width="5"/>',
    '  <path d="M 46 132 C 56 124 72 124 80 132 L 80 160 C 72 168 56 168 46 160 Z" fill="#e88c8c" stroke="#3a332c" stroke-width="3.8"/>',
    '  <path d="M 52 156 C 58 150 68 150 74 156 C 68 162 58 162 52 156 Z" fill="#c45c5c" stroke="#3a332c" stroke-width="3"/>',
    '  <!-- 延: のびる歩み（廴） -->',
    '  <path d="M 88 140 C 108 160 138 176 178 180 C 180 187 172 191 160 189 C 126 184 98 164 82 146 Z" fill="#4d7ea8" stroke="#3a332c" stroke-width="4.8"/>',
    '  <path d="M 104 170 C 124 180 146 185 162 185" fill="none" stroke="#9fc3e0" stroke-width="3.2"/>',
    '  <!-- 延: 進む人 -->',
    '  <circle cx="124" cy="48" r="13" fill="#f4dec2" stroke="#3a332c" stroke-width="4.6"/>',
    '  <path d="M 112 64 C 122 58 138 60 142 72 L 140 118 C 134 126 122 126 114 120 Z" fill="#e88c8c" stroke="#3a332c" stroke-width="4.8"/>',
    '  <path d="M 138 78 C 150 72 158 64 162 54 C 166 66 158 82 142 92 Z" fill="#f8b195" stroke="#3a332c" stroke-width="4.2"/>',
    '  <path d="M 116 122 C 120 148 128 168 138 186 L 122 186 C 112 168 106 144 104 124 Z" fill="#e88c8c" stroke="#3a332c" stroke-width="4.6"/>',
    '  ' + sparkle(170, 40, 4.2),
    '  ' + sparkle(18, 96, 4),
    '</g>'
  ].join('');

  /* =========================================================
     段 — 小篆「段」: 手に道具を持つ「殳」＋音の「耑（ダン）」
     左に崖（耑）と2つの芽、右に槌を持つ手（殳）
     ========================================================= */
  var DAN_SVG = [
    '<g stroke-linecap="round" stroke-linejoin="round">',
    '  <!-- 耑: 崖（厂） -->',
    '  <path d="M 48 126 C 46 92 48 56 58 34 C 78 26 112 30 134 42 C 138 54 132 62 120 64 L 78 66 C 76 88 76 108 76 128 C 68 136 54 136 48 126 Z" fill="#8e9aa3" stroke="#3a332c" stroke-width="5"/>',
    '  <path d="M 64 46 C 82 38 108 40 124 48" fill="none" stroke="#cbd4db" stroke-width="3.4"/>',
    '  <path d="M 58 78 C 62 72 70 72 74 78" fill="none" stroke="#5d6870" stroke-width="3"/>',
    '  <!-- 耑: 崖から出た2つの芽 -->',
    '  <ellipse cx="94" cy="80" rx="11" ry="8" fill="#68a365" stroke="#3a332c" stroke-width="3.8"/>',
    '  <ellipse cx="94" cy="104" rx="11" ry="8" fill="#8fbf6a" stroke="#3a332c" stroke-width="3.8"/>',
    '  <!-- 殳: 槌を持つ手 -->',
    '  <path d="M 130 68 C 126 46 134 26 148 20 C 156 32 154 54 146 72 Z" fill="#f4dec2" stroke="#3a332c" stroke-width="4.6"/>',
    '  <path d="M 124 72 C 136 62 154 64 162 76 C 160 88 148 96 134 94 C 126 88 122 80 124 72 Z" fill="#f4dec2" stroke="#3a332c" stroke-width="4.6"/>',
    '  <!-- 殳: たたき固める道具（柄と横木） -->',
    '  <path d="M 142 86 C 138 108 148 128 140 150 C 134 164 138 176 146 186 L 160 186 C 152 172 150 158 158 142 C 166 122 156 104 160 88 Z" fill="#9e6d43" stroke="#3a332c" stroke-width="4.8"/>',
    '  <path d="M 106 118 C 106 110 114 106 124 106 L 164 106 C 172 106 176 114 174 124 C 172 132 162 136 152 136 L 116 134 C 108 134 104 126 106 118 Z" fill="#c08f5b" stroke="#3a332c" stroke-width="4.8"/>',
    '  <path d="M 112 148 C 112 142 118 138 128 138 L 164 140 C 170 142 172 150 168 156 C 164 162 154 164 146 164 L 120 162 C 114 160 110 154 112 148 Z" fill="#d4ab82" stroke="#3a332c" stroke-width="4.4"/>',
    '  <path d="M 118 176 C 118 170 124 166 132 166 L 160 168 C 166 170 166 178 160 182 C 154 186 142 188 132 186 C 124 184 118 182 118 176 Z" fill="#d4ab82" stroke="#3a332c" stroke-width="4.2"/>',
    '  ' + sparkle(26, 68, 4.2),
    '  ' + sparkle(176, 38, 4),
    '</g>'
  ].join('');

  /* =========================================================
     暖 — 小篆「暖」: 日光（日）＋音の「爰（ダン）」
     左に細長い太陽、右に上から下へのばす手と腕
     ========================================================= */
  var DAN2_SVG = [
    '<g stroke-linecap="round" stroke-linejoin="round">',
    '  <!-- 日: たて長の太陽 -->',
    '  <ellipse cx="42" cy="114" rx="16" ry="44" fill="#e8b84b" stroke="#3a332c" stroke-width="5"/>',
    '  <path d="M 38 82 C 34 100 34 128 38 148" fill="none" stroke="#fae39e" stroke-width="3.6"/>',
    '  <circle cx="42" cy="114" r="6" fill="#e36846" stroke="#3a332c" stroke-width="3.2"/>',
    '  <!-- 爰: 上の手（つかむ指） -->',
    '  <path d="M 110 58 C 116 40 130 28 144 34 C 148 46 144 62 134 74 C 124 80 112 72 110 58 Z" fill="#f4dec2" stroke="#3a332c" stroke-width="4.8"/>',
    '  <path d="M 118 40 C 116 30 120 22 128 18 C 132 26 132 38 128 48 Z" fill="#f4dec2" stroke="#3a332c" stroke-width="4"/>',
    '  <path d="M 132 34 C 134 24 140 16 148 14 C 150 24 148 36 142 46 Z" fill="#f4dec2" stroke="#3a332c" stroke-width="4"/>',
    '  <path d="M 144 42 C 150 34 156 30 162 30 C 162 40 158 50 150 58 Z" fill="#f4dec2" stroke="#3a332c" stroke-width="4"/>',
    '  <!-- 爰: 下へのびる腕とぬくもりの帯 -->',
    '  <path d="M 118 76 C 108 98 112 120 122 138 C 128 150 122 168 114 182 L 130 184 C 140 168 142 150 136 134 C 126 116 126 98 134 80 Z" fill="#e88c8c" stroke="#3a332c" stroke-width="4.6"/>',
    '  <path d="M 136 86 C 148 106 148 128 140 148 C 136 160 140 174 148 186 L 162 180 C 152 168 150 156 154 144 C 162 122 158 98 144 80 Z" fill="#f8b195" stroke="#3a332c" stroke-width="4.4"/>',
    '  <path d="M 124 96 C 120 110 122 124 128 136 M 146 100 C 152 114 152 130 146 144" fill="none" stroke="#fad0d0" stroke-width="3"/>',
    '  ' + sparkle(166, 56, 4.2),
    '  ' + sparkle(24, 42, 4),
    '</g>'
  ].join('');

  /* =========================================================
     値 — 小篆「値」: 人（亻）＋音の「直（チ）」
     左にすらりと立つ人、右に大きな目でまっすぐ測る道具
     ========================================================= */
  var CHI_SVG = [
    '<g stroke-linecap="round" stroke-linejoin="round">',
    '  <!-- 亻: すらりと立つ人 -->',
    '  <circle cx="36" cy="42" r="12" fill="#f4dec2" stroke="#3a332c" stroke-width="4.6"/>',
    '  <path d="M 24 40 C 25 28 36 24 44 28 C 46 32 44 36 40 38 C 34 36 29 38 28 42 Z" fill="#5a4636" stroke="#3a332c" stroke-width="3.4"/>',
    '  <path d="M 26 58 C 32 54 42 54 46 62 L 44 120 C 42 144 40 164 38 184 L 26 184 C 26 160 24 136 24 112 Z" fill="#4d7ea8" stroke="#3a332c" stroke-width="4.8"/>',
    '  <path d="M 32 66 L 32 120 M 38 68 L 38 122" fill="none" stroke="#9fc3e0" stroke-width="3"/>',
    '  <path d="M 24 128 C 30 124 40 124 44 128" fill="none" stroke="#3a332c" stroke-width="3.6"/>',
    '  <!-- 直: まっすぐ立てた測り棒 -->',
    '  <path d="M 96 58 C 96 50 104 46 112 50 L 114 122 L 98 122 Z" fill="#9e6d43" stroke="#3a332c" stroke-width="4.6"/>',
    '  <path d="M 102 56 L 104 116" fill="none" stroke="#d4ab82" stroke-width="2.6"/>',
    '  <!-- 直: 大きな目（斜めの枠） -->',
    '  <path d="M 86 114 C 100 96 148 88 170 96 C 178 106 174 144 162 162 C 144 178 108 182 92 172 C 82 158 80 128 86 114 Z" fill="#f4dec2" stroke="#3a332c" stroke-width="5"/>',
    '  <path d="M 110 106 C 110 100 118 98 124 102 L 126 160 C 126 166 118 168 112 164 Z" fill="#bce2f2" stroke="#3a332c" stroke-width="4"/>',
    '  <path d="M 116 112 L 118 154" fill="none" stroke="#5fa8cc" stroke-width="3"/>',
    '  <circle cx="142" cy="122" r="7" fill="#e36846" stroke="#3a332c" stroke-width="3.4"/>',
    '  <circle cx="142" cy="148" r="7" fill="#e36846" stroke="#3a332c" stroke-width="3.4"/>',
    '  <path d="M 96 140 C 104 134 108 128 110 122" fill="none" stroke="#d4ab82" stroke-width="3"/>',
    '  ' + sparkle(64, 92, 4.2),
    '  ' + sparkle(178, 70, 4),
    '</g>'
  ].join('');

  /* =========================================================
     宙 — 小篆「宙」: 屋根（宀）＋音の「由（チュウ）」
     やねの下に、芽の種と四角い田の受け皿
     ========================================================= */
  var CHUU_SVG = [
    '<g stroke-linecap="round" stroke-linejoin="round">',
    mianRoof(),
    '  <!-- 由: 芽の種（上） -->',
    '  <path d="M 104 100 C 112 110 122 122 120 136 C 112 144 96 144 88 136 C 86 122 96 110 104 100 Z" fill="#68a365" stroke="#3a332c" stroke-width="4.6"/>',
    '  <path d="M 104 112 L 104 136" fill="none" stroke="#3f7340" stroke-width="3"/>',
    '  <!-- 由: 田の受け皿（上が開いた箱） -->',
    '  <path d="M 62 150 C 62 142 70 138 80 138 L 88 138 L 88 152 L 124 152 L 124 138 L 136 138 C 148 138 158 142 160 150 L 160 166 C 158 178 146 186 132 186 L 80 186 C 66 186 62 174 62 162 Z" fill="#9e6d43" stroke="#3a332c" stroke-width="5"/>',
    '  <path d="M 72 148 C 88 142 128 142 150 148" fill="none" stroke="#d4ab82" stroke-width="3.4"/>',
    '  <path d="M 82 170 C 96 164 120 164 140 170" fill="none" stroke="#d4ab82" stroke-width="3.2"/>',
    '  <circle cx="102" cy="160" r="3.6" fill="#fae39e"/>',
    '  <circle cx="124" cy="160" r="3.6" fill="#fae39e"/>',
    '  ' + sparkle(28, 110, 4.2),
    '  ' + sparkle(174, 116, 4),
    '</g>'
  ].join('');

  /* =========================================================
     忠 — 小篆「忠」: こころ（心）＋音の「中（チュウ）」
     上に的のような中、下にどっしりした心臓
     ========================================================= */
  var CHUU2_SVG = [
    '<g stroke-linecap="round" stroke-linejoin="round">',
    '  <!-- 中: まんなかを貫く棒 -->',
    '  <path d="M 100 22 C 100 16 110 16 110 22 L 110 132 L 100 132 Z" fill="#9e6d43" stroke="#3a332c" stroke-width="4.6"/>',
    '  <!-- 中: 的のような四角い枠 -->',
    '  <path d="M 76 50 C 76 38 88 32 104 32 C 122 32 136 38 136 50 L 136 94 C 136 106 122 112 104 112 C 88 112 76 106 76 94 Z" fill="#f4dec2" stroke="#3a332c" stroke-width="5"/>',
    '  <path d="M 92 54 L 122 54 L 122 92 L 92 92 Z" fill="#fdfaf3" stroke="#3a332c" stroke-width="3.8"/>',
    '  <path d="M 104 54 L 104 92" fill="none" stroke="#c08f5b" stroke-width="3.4"/>',
    '  <!-- 心: どっしりした心臓 -->',
    '  <path d="M 104 130 C 88 110 52 114 46 140 C 42 162 68 180 104 176 C 140 180 166 162 162 140 C 156 114 120 110 104 130 Z" fill="#e88c8c" stroke="#3a332c" stroke-width="5"/>',
    '  <path d="M 62 138 C 70 126 86 122 98 128" fill="none" stroke="#f8b195" stroke-width="4"/>',
    '  <path d="M 108 132 C 122 126 140 130 148 144" fill="none" stroke="#fad0d0" stroke-width="3.4"/>',
    '  <path d="M 110 176 C 116 184 126 188 136 186" fill="none" stroke="#3a332c" stroke-width="9"/>',
    '  <path d="M 110 176 C 116 184 126 188 136 186" fill="none" stroke="#c45c5c" stroke-width="4"/>',
    '  <circle cx="104" cy="150" r="6" fill="#c45c5c" stroke="#3a332c" stroke-width="3.4"/>',
    '  ' + sparkle(40, 70, 4.2),
    '  ' + sparkle(168, 74, 4),
    '</g>'
  ].join('');

  /* =========================================================
     著 — 小篆「著」: 草（艹）＋音の「者（チョ）」
     上に2株の若草、中に枝を広げる木、下に太陽の実
     ========================================================= */
  var CHO_SVG = [
    '<g stroke-linecap="round" stroke-linejoin="round">',
    '  <!-- 艹: 2株の若草 -->',
    '  <path d="M 80 56 C 76 42 78 28 84 16 C 90 30 92 44 88 56 Z" fill="#68a365" stroke="#3a332c" stroke-width="4.2"/>',
    '  <path d="M 78 58 C 68 48 64 36 66 24 C 74 34 80 46 84 56 Z" fill="#8fbf6a" stroke="#3a332c" stroke-width="4"/>',
    '  <path d="M 88 58 C 96 48 100 36 98 24 C 92 34 86 46 84 56 Z" fill="#8fbf6a" stroke="#3a332c" stroke-width="4"/>',
    '  <path d="M 128 56 C 124 42 126 28 132 16 C 138 30 140 44 136 56 Z" fill="#68a365" stroke="#3a332c" stroke-width="4.2"/>',
    '  <path d="M 126 58 C 116 48 112 36 114 24 C 122 34 128 46 132 56 Z" fill="#8fbf6a" stroke="#3a332c" stroke-width="4"/>',
    '  <path d="M 136 58 C 144 48 148 36 146 24 C 140 34 134 46 132 56 Z" fill="#8fbf6a" stroke="#3a332c" stroke-width="4"/>',
    '  <!-- 者: 枝を広げる木（人のかたち） -->',
    '  <path d="M 96 68 C 92 90 92 112 96 132 L 112 132 C 114 110 114 90 110 68 Z" fill="#9e6d43" stroke="#3a332c" stroke-width="4.8"/>',
    '  <path d="M 100 92 C 82 88 68 80 58 68 C 72 70 90 78 106 88 Z" fill="#68a365" stroke="#3a332c" stroke-width="4.2"/>',
    '  <path d="M 108 90 C 126 84 140 74 148 62 C 138 68 120 80 104 86 Z" fill="#68a365" stroke="#3a332c" stroke-width="4.2"/>',
    '  <path d="M 98 116 C 82 116 68 112 58 104 C 72 104 88 108 104 112 Z" fill="#8fbf6a" stroke="#3a332c" stroke-width="4"/>',
    '  <path d="M 110 114 C 126 112 140 108 150 98 C 140 100 122 106 106 110 Z" fill="#8fbf6a" stroke="#3a332c" stroke-width="4"/>',
    '  <circle cx="100" cy="64" r="6" fill="#b5dcb0" stroke="#3a332c" stroke-width="3.4"/>',
    '  <circle cx="112" cy="62" r="6" fill="#b5dcb0" stroke="#3a332c" stroke-width="3.4"/>',
    '  <!-- 者: 下の太陽（まるい日） -->',
    '  <ellipse cx="104" cy="164" rx="26" ry="21" fill="#fae39e" stroke="#3a332c" stroke-width="4.8"/>',
    '  <path d="M 84 164 C 94 158 114 158 124 164" fill="none" stroke="#b58524" stroke-width="3.4"/>',
    '  <circle cx="104" cy="164" r="5" fill="#e36846" stroke="#3a332c" stroke-width="3"/>',
    '  ' + sparkle(24, 84, 4.2),
    '  ' + sparkle(176, 80, 4),
    '</g>'
  ].join('');

  /* =========================================================
     庁 — 小篆「庁」: 建物（广）＋音の「丁（チョウ）」
     大きな屋根の小屋（广）の中に、葉と丁の台
     ========================================================= */
  var CHOU_SVG = [
    '<g stroke-linecap="round" stroke-linejoin="round">',
    '  <!-- 广: 大きな切妻の屋根と左柱 -->',
    '  <path d="M 66 186 C 62 148 62 108 66 70 C 70 40 86 24 106 24 C 126 24 148 34 160 52 C 166 64 166 84 164 104 L 160 172 C 158 182 150 188 140 186 C 132 184 128 176 130 166 L 134 104 C 136 86 132 70 118 62 C 104 54 88 62 84 82 C 80 110 82 148 86 184 Z" fill="#9e6d43" stroke="#3a332c" stroke-width="5"/>',
    '  <path d="M 74 84 C 78 60 94 44 112 42 C 128 42 144 52 152 68" fill="none" stroke="#d4ab82" stroke-width="3.4"/>',
    '  <path d="M 78 110 C 80 92 86 78 94 68 M 140 80 C 148 92 152 106 152 120" fill="none" stroke="#6b4527" stroke-width="2.8"/>',
    '  <!-- 广の内側: 芽（上の葉） -->',
    '  <path d="M 96 80 C 104 70 120 72 124 84 C 126 98 116 112 102 116 C 94 102 92 88 96 80 Z" fill="#68a365" stroke="#3a332c" stroke-width="4.4"/>',
    '  <path d="M 100 84 C 106 94 110 104 110 112" fill="none" stroke="#3f7340" stroke-width="2.8"/>',
    '  <!-- 丁: 横木と下の箱 -->',
    '  <path d="M 108 134 C 122 128 146 130 158 138 C 160 146 152 152 142 150 L 112 148 C 104 146 104 138 108 134 Z" fill="#c08f5b" stroke="#3a332c" stroke-width="4.6"/>',
    '  <path d="M 122 150 L 146 150 L 144 170 C 138 180 118 180 110 170 C 106 162 112 154 120 158 L 122 158 Z" fill="#cbd4db" stroke="#3a332c" stroke-width="4.8"/>',
    '  <path d="M 120 164 C 126 160 134 160 138 164" fill="none" stroke="#8e9aa3" stroke-width="3"/>',
    '  ' + sparkle(42, 120, 4.2),
    '  ' + sparkle(176, 122, 4),
    '</g>'
  ].join('');

  /* =========================================================
     頂 — 小篆「頂」: 頭（頁）＋音の「丁（チョウ）」
     左にまっすぐな丁の柱、右に大きな頭と流れる後ろ髪
     ========================================================= */
  var CHOU2_SVG = [
    '<g stroke-linecap="round" stroke-linejoin="round">',
    '  <!-- 丁: 上の横木と縦の柱 -->',
    '  <path d="M 40 48 C 56 40 82 40 100 48 C 102 56 96 62 86 62 L 56 62 C 46 60 38 54 40 48 Z" fill="#c08f5b" stroke="#3a332c" stroke-width="4.8"/>',
    '  <path d="M 62 60 L 80 60 L 78 180 C 74 188 62 188 58 182 Z" fill="#d4ab82" stroke="#3a332c" stroke-width="4.8"/>',
    '  <path d="M 67 66 L 65 176" fill="none" stroke="#f4dec2" stroke-width="3"/>',
    '  <!-- 頁: 大きな頭（目と鼻の線） -->',
    '  <path d="M 102 44 C 102 32 116 26 134 26 C 152 26 168 34 170 46 L 170 88 C 170 100 154 108 134 108 C 116 108 102 100 102 88 Z" fill="#f4dec2" stroke="#3a332c" stroke-width="5"/>',
    '  <path d="M 116 54 L 156 54 M 116 72 L 156 72" fill="none" stroke="#3a332c" stroke-width="9"/>',
    '  <path d="M 116 54 L 156 54 M 116 72 L 156 72" fill="none" stroke="#d4ab82" stroke-width="3.4"/>',
    '  <path d="M 136 40 L 136 100" fill="none" stroke="#3a332c" stroke-width="9"/>',
    '  <path d="M 136 40 L 136 100" fill="none" stroke="#9e6d43" stroke-width="3.4"/>',
    '  <!-- 頁: 頭から流れる後ろ髪 -->',
    '  <path d="M 124 108 C 118 130 106 142 104 158 C 104 170 116 176 126 168 C 134 152 140 132 150 114 Z" fill="#4d7ea8" stroke="#3a332c" stroke-width="4.8"/>',
    '  <path d="M 146 112 C 158 132 160 154 170 174 C 174 182 182 180 182 172 C 172 152 168 130 158 108 Z" fill="#9fc3e0" stroke="#3a332c" stroke-width="4.4"/>',
    '  <path d="M 118 140 C 114 150 114 158 118 164 M 156 128 C 162 142 164 154 170 164" fill="none" stroke="#5fa8cc" stroke-width="3"/>',
    '  ' + sparkle(28, 96, 4.2),
    '  ' + sparkle(50, 152, 4),
    '</g>'
  ].join('');

  /* =========================================================
     腸 — 小篆「腸」: 体の月（肉）＋音の「昜（チョウ）」
     左に細い三日月、右に太陽の箱と光の柱
     ========================================================= */
  var CHOU3_SVG = [
    '<g stroke-linecap="round" stroke-linejoin="round">',
    '  <!-- 月: 細い三日月（からだの肉） -->',
    '  <path d="M 46 34 C 28 54 22 120 44 184 C 50 160 44 128 44 100 C 44 76 48 52 54 36 Z" fill="#4d7ea8" stroke="#3a332c" stroke-width="4.8"/>',
    '  <path d="M 42 62 C 36 88 36 122 42 150" fill="none" stroke="#9fc3e0" stroke-width="3.2"/>',
    '  <!-- 昜: 太陽の箱 -->',
    '  <path d="M 94 42 C 94 34 104 30 124 30 C 146 30 158 34 158 42 L 158 74 C 158 82 146 86 124 86 C 104 86 94 82 94 74 Z" fill="#fae39e" stroke="#3a332c" stroke-width="5"/>',
    '  <path d="M 106 56 L 146 56" fill="none" stroke="#3a332c" stroke-width="8"/>',
    '  <path d="M 106 56 L 146 56" fill="none" stroke="#b58524" stroke-width="3.2"/>',
    '  <circle cx="126" cy="42" r="4.4" fill="#e36846"/>',
    '  <!-- 昜: 光の横棒 -->',
    '  <path d="M 90 100 C 106 92 148 92 166 100 C 170 108 164 114 154 116 L 100 116 C 90 114 86 106 90 100 Z" fill="#c08f5b" stroke="#3a332c" stroke-width="5"/>',
    '  <!-- 昜: のびる光の柱 -->',
    '  <path d="M 122 116 C 128 134 136 152 140 170 C 142 180 138 188 128 186 C 122 174 118 154 116 138 Z" fill="#9e6d43" stroke="#3a332c" stroke-width="4.8"/>',
    '  <path d="M 142 120 C 154 138 156 158 164 174 C 170 182 178 178 176 170 C 166 152 160 132 150 114 Z" fill="#f8b195" stroke="#3a332c" stroke-width="4.4"/>',
    '  ' + sparkle(24, 56, 4.2),
    '  ' + sparkle(176, 54, 4),
    '</g>'
  ].join('');

  /* =========================================================
     潮 — 小篆「潮」: 水（氵）＋音の「朝（チョウ）」
     左に流れる水しぶき、右に朝の太陽と月と草
     ========================================================= */
  var CHOU4_SVG = [
    '<g stroke-linecap="round" stroke-linejoin="round">',
    '  <!-- 氵: 流れる水のしずく -->',
    '  <path d="M 22 40 C 30 44 38 48 46 54 C 40 58 30 54 22 48 Z" fill="#5fa8cc" stroke="#3a332c" stroke-width="4"/>',
    '  <path d="M 18 88 C 28 92 36 96 44 102 C 38 106 28 102 18 96 Z" fill="#5fa8cc" stroke="#3a332c" stroke-width="4"/>',
    '  <path d="M 24 142 C 32 150 40 160 46 170 C 38 172 28 162 22 152 Z" fill="#5fa8cc" stroke="#3a332c" stroke-width="4"/>',
    '  <path d="M 56 34 C 60 74 58 120 56 168" fill="none" stroke="#3a332c" stroke-width="8"/>',
    '  <path d="M 56 36 C 60 74 58 120 56 166" fill="none" stroke="#9fc3e0" stroke-width="3.2"/>',
    '  <!-- 朝: 上の草（十） -->',
    '  <path d="M 110 26 L 110 62" fill="none" stroke="#3a332c" stroke-width="9"/>',
    '  <path d="M 110 28 L 110 60" fill="none" stroke="#68a365" stroke-width="4"/>',
    '  <path d="M 92 56 C 102 48 118 48 128 56 C 118 62 102 62 92 56 Z" fill="#8fbf6a" stroke="#3a332c" stroke-width="4"/>',
    '  <!-- 朝: 太陽の箱（日） -->',
    '  <path d="M 94 80 C 94 74 100 72 112 72 C 124 72 130 74 130 80 L 130 108 C 130 114 124 116 112 116 C 100 116 94 114 94 108 Z" fill="#fae39e" stroke="#3a332c" stroke-width="4.6"/>',
    '  <path d="M 100 94 L 124 94" fill="none" stroke="#3a332c" stroke-width="7"/>',
    '  <path d="M 100 94 L 124 94" fill="none" stroke="#b58524" stroke-width="3"/>',
    '  <!-- 朝: 月（三日月） -->',
    '  <path d="M 146 68 C 164 82 164 120 144 138 C 152 120 152 88 140 74 Z" fill="#4d7ea8" stroke="#3a332c" stroke-width="4.6"/>',
    '  <!-- 朝: 下の草（十） -->',
    '  <path d="M 100 138 L 100 174" fill="none" stroke="#3a332c" stroke-width="9"/>',
    '  <path d="M 100 140 L 100 172" fill="none" stroke="#68a365" stroke-width="4"/>',
    '  <path d="M 82 146 C 92 138 108 138 118 146 C 108 152 92 152 82 146 Z" fill="#8fbf6a" stroke="#3a332c" stroke-width="4"/>',
    '  <!-- 朝: のびる波 -->',
    '  <path d="M 142 132 C 148 150 146 170 154 184 C 158 190 166 186 164 178 C 158 164 158 146 154 130 Z" fill="#5fa8cc" stroke="#3a332c" stroke-width="4.4"/>',
    '  ' + sparkle(168, 38, 4),
    '  ' + sparkle(28, 118, 4),
    '</g>'
  ].join('');

  /* =========================================================
     賃 — 小篆「賃」: お金（貝）＋音の「任（チン）」
     上に人と仕事の道具（壬）、下に2枚の宝物の貝がら
     ========================================================= */
  var CHIN_SVG = [
    '<g stroke-linecap="round" stroke-linejoin="round">',
    '  <!-- 任: 人（亻） -->',
    '  <circle cx="54" cy="34" r="11" fill="#f4dec2" stroke="#3a332c" stroke-width="4.4"/>',
    '  <path d="M 43 32 C 44 22 54 18 62 22 C 64 26 62 30 58 32 C 52 30 47 32 46 36 Z" fill="#5a4636" stroke="#3a332c" stroke-width="3.2"/>',
    '  <path d="M 44 48 C 50 44 60 46 66 54 L 64 96 L 48 94 Z" fill="#4d7ea8" stroke="#3a332c" stroke-width="4.6"/>',
    '  <path d="M 50 56 L 52 86" fill="none" stroke="#9fc3e0" stroke-width="3"/>',
    '  <!-- 任: 壬（仕事の台） -->',
    '  <path d="M 80 42 C 96 36 124 36 140 42 C 142 50 136 54 126 54 L 94 54 C 84 52 78 48 80 42 Z" fill="#c08f5b" stroke="#3a332c" stroke-width="4.6"/>',
    '  <path d="M 102 52 L 120 52 L 118 88 L 102 88 Z" fill="#d4ab82" stroke="#3a332c" stroke-width="4.6"/>',
    '  <path d="M 84 90 C 102 84 130 84 146 90 C 148 98 140 102 130 102 L 94 102 C 84 100 80 96 84 90 Z" fill="#c08f5b" stroke="#3a332c" stroke-width="4.6"/>',
    '  <!-- 貝: 2枚の宝物の貝がら -->',
    '  <path d="M 96 124 C 76 112 54 126 54 152 C 54 176 78 188 96 178 Z" fill="#fae39e" stroke="#3a332c" stroke-width="4.8"/>',
    '  <path d="M 112 124 C 132 112 154 126 154 152 C 154 176 130 188 112 178 Z" fill="#fae39e" stroke="#3a332c" stroke-width="4.8"/>',
    '  <path d="M 70 140 C 78 134 88 134 94 140 M 134 140 C 126 134 116 134 110 140" fill="none" stroke="#b58524" stroke-width="3.4"/>',
    '  <path d="M 72 156 C 80 150 88 150 94 156 M 132 156 C 124 150 116 150 110 156" fill="none" stroke="#b58524" stroke-width="3.2"/>',
    '  <path d="M 104 124 L 104 182" fill="none" stroke="#3a332c" stroke-width="4"/>',
    '  <circle cx="104" cy="152" r="5" fill="#e36846" stroke="#3a332c" stroke-width="3"/>',
    '  ' + sparkle(26, 124, 4.2),
    '  ' + sparkle(174, 118, 4),
    '</g>'
  ].join('');

  /* =========================================================
     痛 — 小篆「痛」: 病気（疒）＋音の「甬（ツウ）」
     左に寝台の屋根と汗の棒、中に柱と鈴の甬
     ========================================================= */
  var TSUU_SVG = [
    '<g stroke-linecap="round" stroke-linejoin="round">',
    '  <!-- 疒: 病気の屋根と左の柱 -->',
    '  <path d="M 62 186 C 60 140 62 92 68 52 C 72 34 86 26 98 30 C 106 34 104 46 96 50 C 86 54 80 66 78 82 C 74 112 76 150 78 184 Z" fill="#cbd4db" stroke="#3a332c" stroke-width="5"/>',
    '  <path d="M 74 58 C 80 50 88 42 98 36" fill="none" stroke="#eef0ec" stroke-width="3.4"/>',
    '  <path d="M 42 72 C 42 66 48 62 56 62 C 64 62 70 66 70 72 L 70 80 C 70 86 64 90 56 90 C 48 90 42 86 42 80 Z" fill="#8e9aa3" stroke="#3a332c" stroke-width="4.2"/>',
    '  <path d="M 38 110 C 38 104 44 100 52 100 C 60 100 66 104 66 110 L 66 118 C 66 124 60 128 52 128 C 44 128 38 124 38 118 Z" fill="#8e9aa3" stroke="#3a332c" stroke-width="4.2"/>',
    '  <path d="M 42 148 C 42 142 48 138 56 138 C 64 138 70 142 70 148 L 70 156 C 70 162 64 166 56 166 C 48 166 42 162 42 156 Z" fill="#8e9aa3" stroke="#3a332c" stroke-width="4.2"/>',
    '  <!-- 甬: 上の帽子 -->',
    '  <path d="M 112 44 C 112 34 122 30 133 32 C 145 34 154 42 154 52 C 144 60 122 60 114 52 Z" fill="#f4dec2" stroke="#3a332c" stroke-width="4.6"/>',
    '  <!-- 甬: 柱と横木 -->',
    '  <path d="M 116 58 L 148 58 L 146 112 L 118 112 Z" fill="#f8b195" stroke="#3a332c" stroke-width="4.8"/>',
    '  <path d="M 124 68 L 126 104 M 138 68 L 138 104" fill="none" stroke="#c45c5c" stroke-width="3"/>',
    '  <path d="M 106 114 C 122 108 146 108 160 114 C 162 122 154 126 144 126 L 118 126 C 108 124 104 120 106 114 Z" fill="#c08f5b" stroke="#3a332c" stroke-width="4.6"/>',
    '  <!-- 甬: 下の鈴（箱） -->',
    '  <path d="M 116 128 L 146 128 L 148 166 C 148 178 140 186 130 184 C 120 182 114 174 116 164 Z" fill="#f8b195" stroke="#3a332c" stroke-width="4.8"/>',
    '  <path d="M 122 146 L 144 146 M 122 162 L 144 162" fill="none" stroke="#3a332c" stroke-width="7"/>',
    '  <path d="M 122 146 L 144 146 M 122 162 L 144 162" fill="none" stroke="#e36846" stroke-width="3"/>',
    '  <!-- 汗のしずく -->',
    '  <path d="M 164 62 C 170 70 170 78 164 82 C 158 78 158 70 164 62 Z" fill="#5fa8cc" stroke="#3a332c" stroke-width="3.4"/>',
    '  <path d="M 174 92 C 179 98 179 104 174 107 C 169 104 169 98 174 92 Z" fill="#5fa8cc" stroke="#3a332c" stroke-width="3.2"/>',
    '  ' + sparkle(24, 40, 4),
    '  ' + sparkle(176, 138, 4),
    '</g>'
  ].join('');

  /* =========================================================
     敵 — 小篆「敵」: 手に道具を持つ「攵」＋音の「啇（テキ）」
     左に大きな枠（冂）と古、右に柄をふり上げる手（攵）
     ========================================================= */
  var TEKI_SVG = [
    '<g stroke-linecap="round" stroke-linejoin="round">',
    '  <!-- 啇: 上の亠と2つの点 -->',
    '  <path d="M 84 24 C 92 20 108 20 116 24 C 118 30 112 34 104 34 L 96 34 C 88 32 82 28 84 24 Z" fill="#c08f5b" stroke="#3a332c" stroke-width="4.6"/>',
    '  <path d="M 70 60 C 68 48 72 38 80 32 C 84 42 84 54 78 62 Z" fill="#fae39e" stroke="#3a332c" stroke-width="3.8"/>',
    '  <path d="M 122 60 C 124 48 120 38 112 32 C 108 42 108 54 114 62 Z" fill="#fae39e" stroke="#3a332c" stroke-width="3.8"/>',
    '  <!-- 啇: 大きな枠（冂） -->',
    '  <path d="M 50 186 L 48 100 C 48 84 58 76 74 76 L 112 76 C 128 76 138 84 138 100 L 136 186 L 116 186 L 118 104 C 118 96 112 92 104 92 L 80 92 C 72 92 68 96 68 104 L 70 186 Z" fill="#4d7ea8" stroke="#3a332c" stroke-width="5"/>',
    '  <path d="M 58 100 C 58 90 64 84 74 84 L 110 84" fill="none" stroke="#9fc3e0" stroke-width="3.2"/>',
    '  <!-- 啇: 中の古（十と口） -->',
    '  <path d="M 76 128 C 86 122 110 122 120 128 C 122 134 116 138 108 138 L 88 138 C 80 136 74 132 76 128 Z" fill="#fae39e" stroke="#3a332c" stroke-width="4.2"/>',
    '  <path d="M 92 100 L 108 100 L 108 150 L 92 150 Z" fill="#f4dec2" stroke="#3a332c" stroke-width="4.2"/>',
    '  <path d="M 82 152 L 120 152 L 120 178 C 114 186 88 186 82 178 Z" fill="#f4dec2" stroke="#3a332c" stroke-width="4.4"/>',
    '  <path d="M 94 162 C 100 158 108 158 112 162" fill="none" stroke="#e88c8c" stroke-width="4"/>',
    '  <!-- 攵: 柄をにぎる手 -->',
    '  <path d="M 140 62 C 138 42 146 26 158 20 C 164 30 162 48 156 64 Z" fill="#f4dec2" stroke="#3a332c" stroke-width="4.6"/>',
    '  <path d="M 146 64 C 142 90 152 116 146 142 C 144 160 150 176 162 186 L 146 186 C 136 174 134 158 138 140 C 142 116 134 90 140 66 Z" fill="#9e6d43" stroke="#3a332c" stroke-width="4.8"/>',
    '  <path d="M 130 110 C 140 102 160 102 174 110 C 176 118 168 124 158 124 L 138 124 C 130 120 126 114 130 110 Z" fill="#c08f5b" stroke="#3a332c" stroke-width="4.6"/>',
    '  <path d="M 132 144 C 142 136 160 136 172 142 C 174 150 166 156 158 156 L 140 156 C 132 152 128 148 132 144 Z" fill="#c08f5b" stroke="#3a332c" stroke-width="4.4"/>',
    '  ' + sparkle(26, 84, 4.2),
    '  ' + sparkle(178, 36, 4),
    '</g>'
  ].join('');

  /* =========================================================
     展 — 小篆「展」: くるまった着物（尸）を両手（廾）で開く
     左に高い旗のような尸、中に2本の横棒、下にひるがえる衣
     ========================================================= */
  var TEN_SVG = [
    '<g stroke-linecap="round" stroke-linejoin="round">',
    '  <!-- 尸: 旗のような着物の形 -->',
    '  <path d="M 58 34 C 78 26 138 26 158 34 C 166 42 162 54 150 56 L 78 56 L 78 186 L 60 186 L 58 50 Z" fill="#9e6d43" stroke="#3a332c" stroke-width="5"/>',
    '  <path d="M 72 42 C 94 36 128 36 150 42" fill="none" stroke="#d4ab82" stroke-width="3.4"/>',
    '  <path d="M 70 68 L 70 174" fill="none" stroke="#6b4527" stroke-width="2.8"/>',
    '  <!-- 廾: 2本の横棒と手のしるし -->',
    '  <path d="M 86 74 C 102 68 132 68 146 74 C 148 82 140 86 130 86 L 96 86 C 88 84 82 80 86 74 Z" fill="#fae39e" stroke="#3a332c" stroke-width="4.4"/>',
    '  <path d="M 86 98 C 102 92 132 92 146 98 C 148 106 140 110 130 110 L 96 110 C 88 108 82 104 86 98 Z" fill="#fae39e" stroke="#3a332c" stroke-width="4.4"/>',
    '  <path d="M 96 86 L 96 98 M 128 86 L 128 98" fill="none" stroke="#3a332c" stroke-width="5"/>',
    '  <!-- 衣: ひるがえる裾（左右の足） -->',
    '  <path d="M 80 118 C 98 116 110 128 114 144 C 118 162 106 180 88 188 C 94 168 92 148 80 134 Z" fill="#4d7ea8" stroke="#3a332c" stroke-width="4.8"/>',
    '  <path d="M 116 120 C 134 118 148 132 152 150 C 156 166 148 180 132 188 C 138 170 136 152 124 140 Z" fill="#9fc3e0" stroke="#3a332c" stroke-width="4.6"/>',
    '  <path d="M 92 132 C 100 142 102 154 98 168 M 130 130 C 140 140 144 154 140 168" fill="none" stroke="#3a332c" stroke-width="2.8" opacity="0.6"/>',
    '  ' + sparkle(166, 78, 4.2),
    '  ' + sparkle(34, 118, 4),
    '</g>'
  ].join('');

  /* =========================================================
     討 — 小篆「討」: ことば（言）＋音の「寸（トウ）」
     左に口とことばの横棒、右に手をのばして玉を打つ形
     ========================================================= */
  var TOU_SVG = [
    '<g stroke-linecap="round" stroke-linejoin="round">',
    '  <!-- 言: ことばの横棒 -->',
    '  <path d="M 28 38 C 48 28 78 28 98 38 C 100 46 94 50 84 52 L 42 52 C 32 50 26 44 28 38 Z" fill="#fae39e" stroke="#3a332c" stroke-width="4.8"/>',
    '  <path d="M 42 42 C 56 38 70 38 84 42" fill="none" stroke="#b58524" stroke-width="3"/>',
    '  <path d="M 46 68 L 82 68" fill="none" stroke="#3a332c" stroke-width="8"/>',
    '  <path d="M 46 68 L 82 68" fill="none" stroke="#5fa8cc" stroke-width="3.2"/>',
    '  <!-- 言: 口 -->',
    '  <path d="M 36 110 C 36 100 46 94 60 94 C 76 94 92 100 92 112 L 90 170 C 90 180 80 186 64 186 C 48 186 38 180 38 170 Z" fill="#f4dec2" stroke="#3a332c" stroke-width="5"/>',
    '  <path d="M 50 118 C 60 110 74 110 82 118 L 82 160 C 74 168 58 168 50 160 Z" fill="#e88c8c" stroke="#3a332c" stroke-width="3.8"/>',
    '  <path d="M 54 156 C 60 150 70 150 76 156 C 70 162 60 162 54 156 Z" fill="#c45c5c" stroke="#3a332c" stroke-width="3"/>',
    '  <!-- 寸: のばす手と玉 -->',
    '  <path d="M 118 44 C 140 38 164 44 176 62 C 182 80 180 112 178 142 C 176 164 166 182 150 188 C 142 182 142 172 152 164 C 164 152 166 132 166 108 C 166 84 160 68 146 62 C 132 58 118 58 108 54 Z" fill="#e88c8c" stroke="#3a332c" stroke-width="4.8"/>',
    '  <path d="M 104 46 C 114 44 126 50 130 58 C 122 66 108 64 100 58 Z" fill="#f8b195" stroke="#3a332c" stroke-width="4.2"/>',
    '  <path d="M 142 56 C 154 70 160 88 162 106" fill="none" stroke="#fad0d0" stroke-width="3.2"/>',
    '  <circle cx="142" cy="146" r="10" fill="#fae39e" stroke="#3a332c" stroke-width="4.4"/>',
    '  <circle cx="142" cy="146" r="4" fill="#e36846" stroke="#3a332c" stroke-width="2.6"/>',
    '  ' + sparkle(176, 42, 4),
    '  ' + sparkle(24, 130, 4),
    '</g>'
  ].join('');

  /* =========================================================
     党 — 小篆「党」: 高い所（尚）に人（兄）が集まる
     上に光る屋根と箱、下に手足を広げた人
     ========================================================= */
  var TOU2_SVG = [
    '<g stroke-linecap="round" stroke-linejoin="round">',
    '  <!-- 尚: 上の光（たて棒と2本の光） -->',
    '  <path d="M 98 18 L 114 18 L 114 56 L 98 56 Z" fill="#c08f5b" stroke="#3a332c" stroke-width="4.6"/>',
    '  <path d="M 72 56 C 68 42 72 28 80 22 C 86 32 86 46 82 58 Z" fill="#fae39e" stroke="#3a332c" stroke-width="4"/>',
    '  <path d="M 120 58 C 116 46 116 32 122 22 C 130 28 134 42 130 56 Z" fill="#fae39e" stroke="#3a332c" stroke-width="4"/>',
    '  <!-- 尚: 屋根の横棒と箱 -->',
    '  <path d="M 62 60 C 88 50 142 50 166 60 C 170 68 164 74 154 76 L 76 76 C 66 74 58 68 62 60 Z" fill="#e8b84b" stroke="#3a332c" stroke-width="4.8"/>',
    '  <path d="M 86 78 C 86 72 94 70 106 70 C 120 70 128 72 128 78 L 128 104 C 128 110 120 112 106 112 C 94 112 86 110 86 104 Z" fill="#fae39e" stroke="#3a332c" stroke-width="4.6"/>',
    '  <path d="M 98 86 L 116 86 M 98 98 L 116 98" fill="none" stroke="#3a332c" stroke-width="7"/>',
    '  <path d="M 98 86 L 116 86 M 98 98 L 116 98" fill="none" stroke="#b58524" stroke-width="2.8"/>',
    '  <!-- 兄: 人のからだと手足 -->',
    '  <path d="M 90 116 C 90 108 128 108 128 116 L 130 138 L 90 138 Z" fill="#e88c8c" stroke="#3a332c" stroke-width="4.8"/>',
    '  <path d="M 92 136 C 82 152 68 168 58 182 C 68 188 82 184 90 174 C 98 160 104 148 108 136 Z" fill="#e88c8c" stroke="#3a332c" stroke-width="4.8"/>',
    '  <path d="M 110 136 C 116 146 130 162 140 176 C 146 186 160 186 166 176 C 152 160 140 144 130 130 Z" fill="#f8b195" stroke="#3a332c" stroke-width="4.8"/>',
    '  <circle cx="56" cy="180" r="7" fill="#f4dec2" stroke="#3a332c" stroke-width="3.8"/>',
    '  <circle cx="164" cy="176" r="7" fill="#f4dec2" stroke="#3a332c" stroke-width="3.8"/>',
    '  ' + sparkle(30, 80, 4.2),
    '  ' + sparkle(176, 84, 4),
    '</g>'
  ].join('');

  /* =========================================================
     糖 — 小篆「糖」: 米＋音の「唐（トウ）」
     左に稲の穂（米）、右に屋根（广）と2つの口（唐）
     ========================================================= */
  var TOU3_SVG = [
    '<g stroke-linecap="round" stroke-linejoin="round">',
    '  <!-- 米: 稲の茎 -->',
    '  <path d="M 49 34 C 53 30 61 30 65 36 L 63 184 C 57 190 49 188 45 182 Z" fill="#68a365" stroke="#3a332c" stroke-width="4.8"/>',
    '  <path d="M 22 62 C 40 54 72 54 88 62 C 90 70 80 74 68 74 L 42 74 C 30 72 20 68 22 62 Z" fill="#b5dcb0" stroke="#3a332c" stroke-width="4.4"/>',
    '  <path d="M 28 98 C 42 92 64 92 78 98 C 80 104 70 108 60 108 L 44 108 C 34 106 26 104 28 98 Z" fill="#b5dcb0" stroke="#3a332c" stroke-width="4"/>',
    '  <ellipse cx="28" cy="40" rx="8" ry="10" fill="#fae39e" stroke="#3a332c" stroke-width="3.6"/>',
    '  <ellipse cx="80" cy="40" rx="8" ry="10" fill="#fae39e" stroke="#3a332c" stroke-width="3.6"/>',
    '  <ellipse cx="26" cy="128" rx="8" ry="10" fill="#fae39e" stroke="#3a332c" stroke-width="3.6"/>',
    '  <ellipse cx="80" cy="128" rx="8" ry="10" fill="#fae39e" stroke="#3a332c" stroke-width="3.6"/>',
    '  <!-- 唐: 屋根（广） -->',
    '  <path d="M 94 112 C 92 96 94 78 100 60 C 106 44 118 32 132 32 C 148 32 166 44 176 62 C 168 68 158 68 150 62 C 140 52 126 48 116 56 C 110 68 108 86 110 106 C 104 114 96 118 94 112 Z" fill="#9e6d43" stroke="#3a332c" stroke-width="5"/>',
    '  <path d="M 112 58 C 124 46 144 44 160 54" fill="none" stroke="#d4ab82" stroke-width="3.2"/>',
    '  <!-- 唐: 横棒と上の口（格子の窓） -->',
    '  <path d="M 102 68 C 122 60 156 60 174 68 C 178 76 172 82 162 84 L 114 84 C 104 82 98 74 102 68 Z" fill="#c08f5b" stroke="#3a332c" stroke-width="4.8"/>',
    '  <path d="M 112 90 C 112 84 120 82 138 82 C 156 82 164 84 164 90 L 164 122 C 164 128 156 130 138 130 C 120 130 112 128 112 122 Z" fill="#f4dec2" stroke="#3a332c" stroke-width="4.8"/>',
    '  <path d="M 126 88 L 126 124 M 142 88 L 142 124" fill="none" stroke="#3a332c" stroke-width="6"/>',
    '  <path d="M 126 88 L 126 124 M 142 88 L 142 124" fill="none" stroke="#d4ab82" stroke-width="2.6"/>',
    '  <!-- 唐: 下の口 -->',
    '  <path d="M 116 142 C 116 136 124 134 142 134 C 160 134 168 136 168 142 L 168 166 C 168 176 158 182 142 182 C 126 182 116 176 116 166 Z" fill="#f4dec2" stroke="#3a332c" stroke-width="4.8"/>',
    '  <path d="M 128 152 C 134 146 150 146 156 152 L 156 166 C 150 172 134 172 128 166 Z" fill="#e88c8c" stroke="#3a332c" stroke-width="3.6"/>',
    '  ' + sparkle(112, 42, 3.8),
    '  ' + sparkle(180, 38, 4),
    '</g>'
  ].join('');

  /* =========================================================
     届 — 小篆「届」: 人の体（尸）＋中から出ない「由」
     左に旗のような尸、中に芽と仕切りのついた田の箱
     ========================================================= */
  var TODOKU_SVG = [
    '<g stroke-linecap="round" stroke-linejoin="round">',
    '  <!-- 尸: 旗のような体の形 -->',
    '  <path d="M 52 34 C 74 26 126 26 150 34 C 158 42 154 52 142 54 L 74 54 L 74 186 L 56 186 L 54 48 Z" fill="#9e6d43" stroke="#3a332c" stroke-width="5"/>',
    '  <path d="M 68 42 C 90 36 122 36 142 42" fill="none" stroke="#d4ab82" stroke-width="3.4"/>',
    '  <path d="M 65 68 L 65 174" fill="none" stroke="#6b4527" stroke-width="2.8"/>',
    '  <!-- 由: 上にのぞく芽 -->',
    '  <path d="M 124 62 C 130 70 136 80 134 90 C 128 96 118 96 114 90 C 112 80 118 70 124 62 Z" fill="#68a365" stroke="#3a332c" stroke-width="4.2"/>',
    '  <!-- 由: 仕切りのついた田の箱 -->',
    '  <path d="M 90 98 C 90 90 98 86 112 86 L 140 86 C 154 86 162 90 162 98 L 162 166 C 162 178 150 186 126 186 C 102 186 90 178 90 166 Z" fill="#f4dec2" stroke="#3a332c" stroke-width="5"/>',
    '  <path d="M 98 132 L 154 132" fill="none" stroke="#3a332c" stroke-width="9"/>',
    '  <path d="M 98 132 L 154 132" fill="none" stroke="#9e6d43" stroke-width="3.6"/>',
    '  <path d="M 126 96 L 126 176" fill="none" stroke="#3a332c" stroke-width="9"/>',
    '  <path d="M 126 96 L 126 176" fill="none" stroke="#9e6d43" stroke-width="3.6"/>',
    '  <circle cx="108" cy="112" r="4" fill="#fae39e" stroke="#3a332c" stroke-width="2.4"/>',
    '  <circle cx="144" cy="112" r="4" fill="#fae39e" stroke="#3a332c" stroke-width="2.4"/>',
    '  <circle cx="108" cy="152" r="4" fill="#fae39e" stroke="#3a332c" stroke-width="2.4"/>',
    '  <circle cx="144" cy="152" r="4" fill="#fae39e" stroke="#3a332c" stroke-width="2.4"/>',
    '  ' + sparkle(30, 90, 4.2),
    '  ' + sparkle(178, 110, 4),
    '</g>'
  ].join('');

  /* =========================================================
     難 — 小篆「難」: 鳥（隹）＋音の「堇（ナン）」
     左に口と木と台（堇）、右に止まる鳥（隹）
     ========================================================= */
  var NAN_SVG = [
    '<g stroke-linecap="round" stroke-linejoin="round">',
    '  <!-- 堇: 上の廿（Uの形） -->',
    '  <path d="M 44 24 C 52 20 62 22 66 30 L 66 52 L 84 52 L 84 30 C 88 22 98 20 104 26 L 102 64 C 92 70 56 70 46 64 Z" fill="#c08f5b" stroke="#3a332c" stroke-width="4.8"/>',
    '  <path d="M 52 42 C 62 38 86 38 96 42" fill="none" stroke="#d4ab82" stroke-width="3"/>',
    '  <!-- 堇: 口 -->',
    '  <path d="M 48 80 C 48 72 56 70 70 70 C 86 70 94 72 94 80 L 94 94 C 94 102 86 104 70 104 C 56 104 48 102 48 94 Z" fill="#f4dec2" stroke="#3a332c" stroke-width="4.6"/>',
    '  <path d="M 58 82 C 64 78 78 78 84 82 L 84 94 C 78 98 64 98 58 94 Z" fill="#e88c8c" stroke="#3a332c" stroke-width="3.4"/>',
    '  <!-- 堇: 夫（木） -->',
    '  <path d="M 62 106 L 80 106 L 78 184 C 74 190 66 188 60 182 Z" fill="#9e6d43" stroke="#3a332c" stroke-width="4.8"/>',
    '  <path d="M 68 128 C 54 122 44 112 38 100 C 48 104 62 112 74 122 Z" fill="#68a365" stroke="#3a332c" stroke-width="4.2"/>',
    '  <path d="M 74 126 C 88 118 98 108 104 98 C 96 102 82 112 70 120 Z" fill="#68a365" stroke="#3a332c" stroke-width="4.2"/>',
    '  <path d="M 66 154 C 52 152 40 146 32 138 C 44 138 58 144 72 150 Z" fill="#8fbf6a" stroke="#3a332c" stroke-width="4"/>',
    '  <path d="M 74 152 C 88 150 100 146 108 138 C 98 138 82 144 68 148 Z" fill="#8fbf6a" stroke="#3a332c" stroke-width="4"/>',
    '  <!-- 隹: 鳥のあたま -->',
    '  <circle cx="138" cy="48" r="13" fill="#f4dec2" stroke="#3a332c" stroke-width="4.8"/>',
    '  <path d="M 124 46 C 116 46 110 50 108 56 C 116 58 124 56 130 52 Z" fill="#e8b84b" stroke="#3a332c" stroke-width="3.8"/>',
    '  <circle cx="141" cy="45" r="3.4" fill="#3a332c"/>',
    '  <!-- 隹: 鳥のからだと羽 -->',
    '  <path d="M 132 60 C 148 58 164 70 166 90 C 170 110 168 138 160 162 C 156 176 148 186 136 188 C 140 172 144 152 142 134 C 138 114 128 96 126 76 Z" fill="#9fc3e0" stroke="#3a332c" stroke-width="5"/>',
    '  <path d="M 134 80 C 126 92 122 106 122 120 M 140 106 C 132 120 128 134 130 150 M 146 136 C 140 150 138 164 140 178" fill="none" stroke="#3a332c" stroke-width="8"/>',
    '  <path d="M 134 80 C 126 92 122 106 122 120 M 140 106 C 132 120 128 134 130 150 M 146 136 C 140 150 138 164 140 178" fill="none" stroke="#4d7ea8" stroke-width="3.4"/>',
    '  <path d="M 134 186 C 144 190 154 186 160 178" fill="none" stroke="#3a332c" stroke-width="4"/>',
    '  ' + sparkle(176, 34, 4),
    '  ' + sparkle(22, 68, 4),
    '</g>'
  ].join('');

  /* =========================================================
     乳 — 小篆「乳」: 子ども（子）を手（爪）で抱きかかえる
     上に大きくひらく手、下にくるんと丸まった子
     ========================================================= */
  var CHICHI_SVG = [
    '<g stroke-linecap="round" stroke-linejoin="round">',
    '  <!-- 爪: 抱きかかえる手 -->',
    '  <path d="M 86 62 C 84 50 96 42 110 44 C 128 46 142 58 146 74 C 140 84 126 86 114 82 C 102 78 90 74 86 62 Z" fill="#f4dec2" stroke="#3a332c" stroke-width="4.8"/>',
    '  <path d="M 92 48 C 74 42 60 52 54 68 C 64 72 78 64 90 58 Z" fill="#f4dec2" stroke="#3a332c" stroke-width="4.6"/>',
    '  <path d="M 84 68 C 66 70 52 84 48 102 C 58 102 74 90 86 78 Z" fill="#f4dec2" stroke="#3a332c" stroke-width="4.6"/>',
    '  <path d="M 112 40 C 110 28 116 20 126 18 C 130 28 128 40 122 50 Z" fill="#f4dec2" stroke="#3a332c" stroke-width="4.4"/>',
    '  <path d="M 134 46 C 138 36 146 30 156 30 C 158 40 152 50 144 58 Z" fill="#f4dec2" stroke="#3a332c" stroke-width="4.4"/>',
    '  <path d="M 96 56 C 108 50 122 52 134 62" fill="none" stroke="#d4ab82" stroke-width="3"/>',
    '  <!-- 子: 子どものあたま -->',
    '  <circle cx="102" cy="116" r="16" fill="#f4dec2" stroke="#3a332c" stroke-width="4.8"/>',
    '  <path d="M 90 108 C 94 100 104 98 112 102 C 110 106 106 108 102 108 C 98 108 94 108 92 112 Z" fill="#5a4636" stroke="#3a332c" stroke-width="3.2"/>',
    '  <circle cx="98" cy="118" r="2.6" fill="#3a332c"/>',
    '  <circle cx="110" cy="118" r="2.6" fill="#3a332c"/>',
    '  <path d="M 98 126 C 102 130 108 130 112 126" fill="none" stroke="#3a332c" stroke-width="3"/>',
    '  <!-- 子: くるまったからだと手足 -->',
    '  <path d="M 90 130 C 68 132 50 146 50 162 C 50 178 72 188 98 186 C 122 184 142 176 154 162 C 142 160 124 168 106 170 C 88 172 74 166 74 156 C 74 146 86 144 102 142 Z" fill="#e88c8c" stroke="#3a332c" stroke-width="4.8"/>',
    '  <path d="M 96 142 C 110 146 122 156 128 170 C 130 180 122 186 112 184 C 108 172 100 160 92 150 Z" fill="#f8b195" stroke="#3a332c" stroke-width="4.4"/>',
    '  <path d="M 66 152 C 76 146 88 146 98 150" fill="none" stroke="#fad0d0" stroke-width="3.2"/>',
    '  ' + sparkle(34, 44, 4.2),
    '  ' + sparkle(172, 120, 4),
    '</g>'
  ].join('');

  window.APP17_V2_ITEMS.push(
    /* 宅（形声: 宀＋乇） */
    {
      char: '宅',
      mode: 'phono',
      components: [
        { glyph: '宀', label: 'やね（宀）' },
        { glyph: '乇', label: 'タク（音）' }
      ],
      illustrationSvg: '<g data-origin-fit="1" transform="translate(3.5178 -18.5679) scale(0.9563 1.1284)">' + TAKU_SVG + '</g>'},
    /* 担（形声: 扌＋旦） */
    {
      char: '担',
      mode: 'phono',
      components: [
        { glyph: '扌', label: 'てへん（扌）' },
        { glyph: '旦', label: 'タン（音）' }
      ],
      illustrationSvg: TAN_SVG
    },
    /* 探（形声: 扌＋罙） */
    {
      char: '探',
      mode: 'phono',
      components: [
        { glyph: '扌', label: 'てへん（扌）' },
        { glyph: '罙', label: 'タン（音）' }
      ],
      illustrationSvg: TAN2_SVG
    },
    /* 誕（形声: 言＋延） */
    {
      char: '誕',
      mode: 'phono',
      components: [
        { glyph: '言', label: 'ごんべん（言）' },
        { glyph: '延', label: 'タン（音）' }
      ],
      illustrationSvg: TAN3_SVG
    },
    /* 段（形声: 殳＋耑） */
    {
      char: '段',
      mode: 'phono',
      components: [
        { glyph: '殳', label: '手に道具を持つ（殳）' },
        { glyph: '耑', label: 'ダン（音）' }
      ],
      illustrationSvg: DAN_SVG
    },
    /* 暖（形声: 日＋爰） */
    {
      char: '暖',
      mode: 'phono',
      components: [
        { glyph: '日', label: 'ひへん（日）' },
        { glyph: '爰', label: 'ダン（音）' }
      ],
      illustrationSvg: DAN2_SVG
    },
    /* 値（形声: 亻＋直） */
    {
      char: '値',
      mode: 'phono',
      components: [
        { glyph: '亻', label: 'にんべん（亻）' },
        { glyph: '直', label: 'チ（音）' }
      ],
      illustrationSvg: CHI_SVG
    },
    /* 宙（形声: 宀＋由） */
    {
      char: '宙',
      mode: 'phono',
      components: [
        { glyph: '宀', label: 'やね（宀）' },
        { glyph: '由', label: 'チュウ（音）' }
      ],
      illustrationSvg: CHUU_SVG
    },
    /* 忠（形声: 心＋中） */
    {
      char: '忠',
      mode: 'phono',
      components: [
        { glyph: '心', label: 'こころ（心）' },
        { glyph: '中', label: 'チュウ（音）' }
      ],
      illustrationSvg: CHUU2_SVG
    },
    /* 著（形声: 艹＋者） */
    {
      char: '著',
      mode: 'phono',
      components: [
        { glyph: '艹', label: 'くさかんむり（艹）' },
        { glyph: '者', label: 'チョ（音）' }
      ],
      illustrationSvg: CHO_SVG
    },
    /* 庁（形声: 广＋丁） */
    {
      char: '庁',
      mode: 'phono',
      components: [
        { glyph: '广', label: 'まだれ（广）' },
        { glyph: '丁', label: 'チョウ（音）' }
      ],
      illustrationSvg: CHOU_SVG
    },
    /* 頂（形声: 頁＋丁） */
    {
      char: '頂',
      mode: 'phono',
      components: [
        { glyph: '頁', label: 'あたま（頁）' },
        { glyph: '丁', label: 'チョウ（音）' }
      ],
      illustrationSvg: CHOU2_SVG
    },
    /* 腸（形声: 月＋昜） */
    {
      char: '腸',
      mode: 'phono',
      components: [
        { glyph: '月', label: 'にくづき（月）' },
        { glyph: '昜', label: 'チョウ（音）' }
      ],
      illustrationSvg: CHOU3_SVG
    },
    /* 潮（形声: 氵＋朝） */
    {
      char: '潮',
      mode: 'phono',
      components: [
        { glyph: '氵', label: 'さんずい（氵）' },
        { glyph: '朝', label: 'チョウ（音）' }
      ],
      illustrationSvg: CHOU4_SVG
    },
    /* 賃（形声: 貝＋任） */
    {
      char: '賃',
      mode: 'phono',
      components: [
        { glyph: '貝', label: 'かいへん（貝）' },
        { glyph: '任', label: 'チン（音）' }
      ],
      illustrationSvg: CHIN_SVG
    },
    /* 痛（形声: 疒＋甬） */
    {
      char: '痛',
      mode: 'phono',
      components: [
        { glyph: '疒', label: 'やまいだれ（疒）' },
        { glyph: '甬', label: 'ツウ（音）' }
      ],
      illustrationSvg: TSUU_SVG
    },
    /* 敵（形声: 攵＋啇） */
    {
      char: '敵',
      mode: 'phono',
      components: [
        { glyph: '攵', label: '手に道具を持つ（攵）' },
        { glyph: '啇', label: 'テキ（音）' }
      ],
      illustrationSvg: TEKI_SVG
    },
    /* 展（会意: 尸＋廾） */
    {
      char: '展',
      mode: 'ideograph',
      components: [
        { glyph: '尸', label: 'くるまった着物（尸）' },
        { glyph: '廾', label: '両手で開く（廾）' }
      ],
      illustrationSvg: TEN_SVG
    },
    /* 討（形声: 言＋寸） */
    {
      char: '討',
      mode: 'phono',
      components: [
        { glyph: '言', label: 'ごんべん（言）' },
        { glyph: '寸', label: 'トウ（音）' }
      ],
      illustrationSvg: TOU_SVG
    },
    /* 党（会意: 尚＋兄） */
    {
      char: '党',
      mode: 'ideograph',
      components: [
        { glyph: '尚', label: '高い所（尚）' },
        { glyph: '兄', label: '人（兄）' }
      ],
      illustrationSvg: '<g data-origin-fit="1" transform="translate(13.3658 1.9805) scale(0.8117 0.9578)">' + TOU2_SVG + '</g>'},
    /* 糖（形声: 米＋唐） */
    {
      char: '糖',
      mode: 'phono',
      components: [
        { glyph: '米', label: 'こめへん（米）' },
        { glyph: '唐', label: 'トウ（音）' }
      ],
      illustrationSvg: TOU3_SVG
    },
    /* 届（会意: 尸＋由） */
    {
      char: '届',
      mode: 'ideograph',
      components: [
        { glyph: '尸', label: '人の体（尸）' },
        { glyph: '由', label: '中から外へ出ない（由）' }
      ],
      illustrationSvg: '<g data-origin-fit="1" transform="translate(12.4496 -6.4041) scale(0.8427 0.9944)">' + TODOKU_SVG + '</g>'},
    /* 難（形声: 隹＋堇） */
    {
      char: '難',
      mode: 'phono',
      components: [
        { glyph: '隹', label: 'ふるとり（隹）' },
        { glyph: '堇', label: 'ナン（音）' }
      ],
      illustrationSvg: NAN_SVG
    },
    /* 乳（会意: 爪＋子） */
    {
      char: '乳',
      mode: 'ideograph',
      components: [
        { glyph: '爪', label: '抱きかかえる手（爪）' },
        { glyph: '子', label: '子ども（子）' }
      ],
      illustrationSvg: CHICHI_SVG
    }
  );
})();
