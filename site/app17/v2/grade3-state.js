/* app17 v2 小3 ようす・かたち・そのた（バッチ 3-8: 25字）
 * 形声: 横・界・期・軽・昭・短・都・部・様
 * 会意: 央・局・区・県・実・重・真・昔・全・相・平・有・予・両・列
 * 象形: 由
 *   （横＝木+黄、昭＝日+召、相＝木+目、部＝咅+阝、両＝一+冂+人+人 は共通パーツ合成。
 *     他は古文字の配置に合わせた専用1枚絵）
 * 各字の最古古文字（甲骨文・金文・小篆・部品古文字）の姿勢・重心・シルエットに
 * 一致させた図鑑トーンSVG。統一パレット（和紙 / 水 / 葉 / 木・土 / 太陽 / 金 / 肌 / 岩 / 藍 / 桃）＋墨線 #3a332c。
 */
window.APP17_V2_ITEMS = window.APP17_V2_ITEMS || [];

(function () {
  'use strict';

  /* 一次資料「真（小篆）」の markup は <style> 内に固定の黒色を残しているため、
     このファイルの読み込み時に墨色（currentColor）＋属性指定へ正規化する（他字は対象外）。
     古文字そのものの形・線幅は変えない。 */
  (function normalizeShinSealMarkup() {
    var lib = window.APP17_V2_ANCIENT_GLYPHS;
    var g = lib && lib['真'];
    if (!g || !Array.isArray(g.eras)) return;
    g.eras.forEach(function (era) {
      if (!era || typeof era.markup !== 'string') return;
      if (era.markup.indexOf('<style') < 0 && era.markup.indexOf('class="st0"') < 0) return;
      era.markup = era.markup
        .replace(/<style[^>]*>[\s\S]*?<\/style>/gi, '')
        .replace(/class="st0"/g, 'fill="none" stroke="currentColor" stroke-width="6" stroke-linecap="round" stroke-linejoin="round"');
    });
  })();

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
     央 — 甲骨文「央」: 首にわくをはめた人が手足をひろげ、真ん中に立つ
     ========================================================= */
  var OU_SVG = [
    '<g stroke-linecap="round" stroke-linejoin="round">',
    '  <!-- 頭をはさむ木のわく（冂） -->',
    '  <path d="M 60 102 C 46 94 44 66 50 36 C 52 26 60 22 70 22 L 130 22 C 140 22 148 26 150 36 C 156 66 154 94 140 102" fill="none" stroke="#3a332c" stroke-width="18"/>',
    '  <path d="M 60 102 C 46 94 44 66 50 36 C 52 26 60 22 70 22 L 130 22 C 140 22 148 26 150 36 C 156 66 154 94 140 102" fill="none" stroke="#d4ab82" stroke-width="10"/>',
    '  <path d="M 60 44 C 58 58 58 74 62 88 M 140 44 C 142 58 142 74 138 88" fill="none" stroke="#9e6d43" stroke-width="3.2"/>',
    '  <rect x="92" y="13" width="16" height="16" rx="4" fill="#e8b84b" stroke="#3a332c" stroke-width="3.4"/>',
    '  <!-- わくの中の人の頭 -->',
    '  <circle cx="100" cy="64" r="21" fill="#f4dec2" stroke="#3a332c" stroke-width="4.6"/>',
    '  <path d="M 81 58 C 86 42 114 42 119 58 C 110 50 90 50 81 58 Z" fill="#5a4636" stroke="#3a332c" stroke-width="3"/>',
    '  <circle cx="92" cy="66" r="2.8" fill="#3a332c"/>',
    '  <circle cx="108" cy="66" r="2.8" fill="#3a332c"/>',
    '  <path d="M 95 75 C 99 79 103 79 106 75" fill="none" stroke="#3a332c" stroke-width="2.8"/>',
    '  <!-- からだ（大） -->',
    '  <path d="M 100 86 L 100 128" fill="none" stroke="#3a332c" stroke-width="22"/>',
    '  <path d="M 100 86 L 100 128" fill="none" stroke="#4d7ea8" stroke-width="13"/>',
    '  <path d="M 100 94 C 82 98 62 108 42 130" fill="none" stroke="#3a332c" stroke-width="17"/>',
    '  <path d="M 100 94 C 82 98 62 108 42 130" fill="none" stroke="#4d7ea8" stroke-width="9"/>',
    '  <circle cx="40" cy="132" r="10" fill="#f4dec2" stroke="#3a332c" stroke-width="3.8"/>',
    '  <path d="M 100 94 C 118 98 138 108 158 130" fill="none" stroke="#3a332c" stroke-width="17"/>',
    '  <path d="M 100 94 C 118 98 138 108 158 130" fill="none" stroke="#4d7ea8" stroke-width="9"/>',
    '  <circle cx="160" cy="132" r="10" fill="#f4dec2" stroke="#3a332c" stroke-width="3.8"/>',
    '  <!-- ひろげた足 -->',
    '  <path d="M 95 128 C 88 148 76 166 60 180" fill="none" stroke="#3a332c" stroke-width="17"/>',
    '  <path d="M 95 128 C 88 148 76 166 60 180" fill="none" stroke="#2d5478" stroke-width="9"/>',
    '  <path d="M 105 128 C 112 148 124 166 140 180" fill="none" stroke="#3a332c" stroke-width="17"/>',
    '  <path d="M 105 128 C 112 148 124 166 140 180" fill="none" stroke="#2d5478" stroke-width="9"/>',
    '  <ellipse cx="54" cy="182" rx="13" ry="6" fill="#6b4527" stroke="#3a332c" stroke-width="3.4"/>',
    '  <ellipse cx="146" cy="182" rx="13" ry="6" fill="#6b4527" stroke="#3a332c" stroke-width="3.4"/>',
    '  ' + sparkle(28, 52, 4.4),
    '  ' + sparkle(174, 58, 4.2),
    '</g>'
  ].join('');

  /* =========================================================
     界 — 小篆「界」: 左に区切られた田んぼ（田）、右に立つ人（介）
     ========================================================= */
  var KAI_SVG = [
    '<g stroke-linecap="round" stroke-linejoin="round">',
    '  <!-- 左の田んぼ（田） -->',
    '  <rect x="24" y="52" width="68" height="118" rx="13" fill="#bce2f2" stroke="#3a332c" stroke-width="5"/>',
    '  <path d="M 58 54 L 58 168 M 26 112 L 90 112" fill="none" stroke="#3a332c" stroke-width="14"/>',
    '  <path d="M 58 54 L 58 168 M 26 112 L 90 112" fill="none" stroke="#d4ab82" stroke-width="7"/>',
    '  <path d="M 38 98 L 38 76 M 38 82 L 32 76 M 38 82 L 44 76" fill="none" stroke="#68a365" stroke-width="3.8"/>',
    '  <path d="M 76 98 L 76 76 M 76 82 L 70 76 M 76 82 L 82 76" fill="none" stroke="#68a365" stroke-width="3.8"/>',
    '  <path d="M 38 156 L 38 134 M 38 140 L 32 134 M 38 140 L 44 134" fill="none" stroke="#3f7340" stroke-width="3.8"/>',
    '  <path d="M 76 156 L 76 134 M 76 140 L 70 134 M 76 140 L 82 134" fill="none" stroke="#3f7340" stroke-width="3.8"/>',
    '  <path d="M 22 176 C 44 168 76 168 100 176 L 100 186 L 22 186 Z" fill="#d4ab82" stroke="#3a332c" stroke-width="4"/>',
    '  <!-- 右の介（かさをかぶり足をひらいて立つ人） -->',
    '  <path d="M 98 82 C 110 50 132 28 154 20 C 160 20 162 28 156 38 C 142 60 128 76 114 90 Z" fill="#fae39e" stroke="#3a332c" stroke-width="4.6"/>',
    '  <path d="M 114 72 C 124 60 140 46 154 36" fill="none" stroke="#b58524" stroke-width="3.2"/>',
    '  <circle cx="128" cy="84" r="18" fill="#f4dec2" stroke="#3a332c" stroke-width="4.6"/>',
    '  <circle cx="121" cy="86" r="2.8" fill="#3a332c"/>',
    '  <circle cx="135" cy="86" r="2.8" fill="#3a332c"/>',
    '  <path d="M 124 95 C 127 98 130 98 133 95" fill="none" stroke="#3a332c" stroke-width="2.6"/>',
    '  <path d="M 108 104 C 120 98 138 98 150 104 L 158 142 C 142 152 118 152 102 142 Z" fill="#4d7ea8" stroke="#3a332c" stroke-width="4.8"/>',
    '  <path d="M 110 112 L 92 132" fill="none" stroke="#3a332c" stroke-width="14"/>',
    '  <path d="M 110 112 L 92 132" fill="none" stroke="#4d7ea8" stroke-width="8"/>',
    '  <circle cx="90" cy="134" r="8" fill="#f4dec2" stroke="#3a332c" stroke-width="3.4"/>',
    '  <path d="M 118 144 C 112 158 106 170 98 180" fill="none" stroke="#3a332c" stroke-width="16"/>',
    '  <path d="M 118 144 C 112 158 106 170 98 180" fill="none" stroke="#2d5478" stroke-width="9"/>',
    '  <path d="M 142 144 C 148 158 154 170 162 180" fill="none" stroke="#3a332c" stroke-width="16"/>',
    '  <path d="M 142 144 C 148 158 154 170 162 180" fill="none" stroke="#2d5478" stroke-width="9"/>',
    '  <ellipse cx="94" cy="182" rx="12" ry="6" fill="#6b4527" stroke="#3a332c" stroke-width="3.4"/>',
    '  <ellipse cx="166" cy="182" rx="12" ry="6" fill="#6b4527" stroke="#3a332c" stroke-width="3.4"/>',
    '  <!-- 区切りのくい -->',
    '  <path d="M 176 84 L 176 182" fill="none" stroke="#3a332c" stroke-width="10"/>',
    '  <path d="M 176 84 L 176 182" fill="none" stroke="#d4ab82" stroke-width="5"/>',
    '  <path d="M 176 84 L 160 94 L 176 104 Z" fill="#e36846" stroke="#3a332c" stroke-width="3.6"/>',
    '  ' + sparkle(34, 34, 4.4),
    '  ' + sparkle(166, 158, 4.2),
    '</g>'
  ].join('');

  /* =========================================================
     期 — 金文「期」: 上に米をあおぐ箕（其）、下に時をしるす月（月）
     ========================================================= */
  var KI_SVG = [
    '<g stroke-linecap="round" stroke-linejoin="round">',
    '  <!-- 上の其（箕） -->',
    '  <path d="M 66 24 L 66 12 M 134 24 L 134 12" fill="none" stroke="#3a332c" stroke-width="12"/>',
    '  <path d="M 66 24 L 66 12 M 134 24 L 134 12" fill="none" stroke="#d4ab82" stroke-width="6"/>',
    '  <path d="M 60 24 L 140 24 L 126 70 L 74 70 Z" fill="#d4ab82" stroke="#3a332c" stroke-width="4.8"/>',
    '  <path d="M 76 34 L 124 64 M 124 34 L 76 64 M 70 49 L 130 49" fill="none" stroke="#9e6d43" stroke-width="3.2"/>',
    '  <!-- 箕をうける台 -->',
    '  <path d="M 64 80 C 84 88 116 88 136 80" fill="none" stroke="#3a332c" stroke-width="5.4"/>',
    '  <path d="M 86 86 C 84 96 78 100 70 106 M 114 86 C 116 96 122 100 130 106" fill="none" stroke="#3a332c" stroke-width="5"/>',
    '  <!-- 下の月（時間） -->',
    '  <circle cx="100" cy="146" r="34" fill="#fae39e" stroke="#3a332c" stroke-width="4.8"/>',
    '  <path d="M 100 116 C 118 126 124 146 114 162 C 108 172 94 176 84 172 C 98 164 108 150 104 132 C 102 124 100 120 100 116 Z" fill="#e8b84b"/>',
    '  <circle cx="96" cy="148" r="9" fill="#fff6e8" stroke="#3a332c" stroke-width="3.2"/>',
    '  <path d="M 78 130 C 74 138 74 148 78 156" fill="none" stroke="#fff6e8" stroke-width="3.4"/>',
    '  ' + sparkle(36, 44, 4.4),
    '  ' + sparkle(164, 40, 4.2),
    '  ' + sparkle(166, 150, 4),
    '  ' + sparkle(36, 150, 4),
    '</g>'
  ].join('');

  /* =========================================================
     局 — 小篆「局」: 曲がったものさし（尺）の下に、小さく丸まる口
     ========================================================= */
  var KYOKU_SVG = [
    '<g stroke-linecap="round" stroke-linejoin="round">',
    '  <!-- 曲がったものさし（尺） -->',
    '  <path d="M 34 70 C 32 48 44 34 66 32 L 150 32 C 166 32 172 44 168 58 C 164 70 152 74 140 70" fill="none" stroke="#3a332c" stroke-width="19"/>',
    '  <path d="M 34 70 C 32 48 44 34 66 32 L 150 32 C 166 32 172 44 168 58 C 164 70 152 74 140 70" fill="none" stroke="#d4ab82" stroke-width="11"/>',
    '  <path d="M 58 38 L 58 50 M 78 36 L 78 48 M 98 36 L 98 48 M 118 36 L 118 48 M 138 38 L 138 50" fill="none" stroke="#6b4527" stroke-width="3.2"/>',
    '  <path d="M 40 78 L 40 168" fill="none" stroke="#3a332c" stroke-width="15"/>',
    '  <path d="M 40 78 L 40 168" fill="none" stroke="#d4ab82" stroke-width="8"/>',
    '  <circle cx="40" cy="174" r="9" fill="#9e6d43" stroke="#3a332c" stroke-width="3.6"/>',
    '  <!-- 下に小さくまとまる口 -->',
    '  <rect x="82" y="98" width="54" height="46" rx="12" fill="#fff6e8" stroke="#3a332c" stroke-width="4.8"/>',
    '  <path d="M 94 120 C 104 128 114 128 124 120" fill="none" stroke="#3a332c" stroke-width="3.4"/>',
    '  <!-- からだを曲げて小さくまとまる子 -->',
    '  <path d="M 96 156 C 96 132 122 132 122 156 C 122 172 108 180 100 180 C 92 180 96 168 96 156 Z" fill="#4d7ea8" stroke="#3a332c" stroke-width="4.6"/>',
    '  <circle cx="108" cy="160" r="14" fill="#f4dec2" stroke="#3a332c" stroke-width="4"/>',
    '  <circle cx="103" cy="159" r="2.4" fill="#3a332c"/>',
    '  <circle cx="114" cy="159" r="2.4" fill="#3a332c"/>',
    '  <path d="M 106 166 C 108 169 110 169 112 166" fill="none" stroke="#3a332c" stroke-width="2.4"/>',
    '  <path d="M 140 112 C 142 134 140 158 134 174" fill="none" stroke="#3a332c" stroke-width="5"/>',
    '  ' + sparkle(168, 96, 4.4),
    '  ' + sparkle(64, 112, 4.2),
    '</g>'
  ].join('');

  /* =========================================================
     区 — 甲骨文「区」: 右に開いた箱（匚）の中に、品物を３つ並べる
     ========================================================= */
  var KU_SVG = [
    '<g stroke-linecap="round" stroke-linejoin="round">',
    '  <!-- 右に開いた箱（匚） -->',
    '  <path d="M 150 30 L 46 30 L 30 44 L 30 156 L 46 172 L 150 172" fill="none" stroke="#3a332c" stroke-width="22"/>',
    '  <path d="M 150 30 L 46 30 L 30 44 L 30 156 L 46 172 L 150 172" fill="none" stroke="#d4ab82" stroke-width="13"/>',
    '  <path d="M 36 86 L 40 88 M 36 114 L 40 116 M 44 34 L 48 40" fill="none" stroke="#9e6d43" stroke-width="3.2"/>',
    '  <!-- 中の品物（上） -->',
    '  <rect x="74" y="48" width="46" height="36" rx="8" fill="#fae39e" stroke="#3a332c" stroke-width="4.4"/>',
    '  <path d="M 74 64 L 120 64 M 97 48 L 97 84" fill="none" stroke="#b58524" stroke-width="3.4"/>',
    '  <!-- 中の品物（左下） -->',
    '  <rect x="56" y="100" width="42" height="48" rx="8" fill="#b5dcb0" stroke="#3a332c" stroke-width="4.4"/>',
    '  <path d="M 56 122 L 98 122 M 77 100 L 77 148" fill="none" stroke="#3f7340" stroke-width="3.4"/>',
    '  <!-- 中の品物（右下） -->',
    '  <rect x="104" y="100" width="40" height="48" rx="8" fill="#f4a6b8" stroke="#3a332c" stroke-width="4.4"/>',
    '  <path d="M 104 122 L 144 122 M 124 100 L 124 148" fill="none" stroke="#c45c5c" stroke-width="3.4"/>',
    '  ' + sparkle(166, 58, 4.4),
    '  ' + sparkle(166, 152, 4.2),
    '  ' + sparkle(56, 44, 4),
    '</g>'
  ].join('');

  /* =========================================================
     軽 — 小篆「軽」: 左のかろやかな車（車）、右の手と土（圣）に風と羽根
     ========================================================= */
  var KEI_SVG = [
    '<g stroke-linecap="round" stroke-linejoin="round">',
    '  <!-- 左の車 -->',
    '  <path d="M 36 44 L 92 44" fill="none" stroke="#3a332c" stroke-width="14"/>',
    '  <path d="M 36 44 L 92 44" fill="none" stroke="#d4ab82" stroke-width="7"/>',
    '  <path d="M 64 22 L 64 164" fill="none" stroke="#3a332c" stroke-width="16"/>',
    '  <path d="M 64 22 L 64 164" fill="none" stroke="#9e6d43" stroke-width="8"/>',
    '  <circle cx="64" cy="24" r="7" fill="#e8b84b" stroke="#3a332c" stroke-width="3.4"/>',
    '  <rect x="42" y="58" width="44" height="44" rx="8" fill="#d4ab82" stroke="#3a332c" stroke-width="4.6"/>',
    '  <path d="M 42 80 L 86 80 M 64 58 L 64 102" fill="none" stroke="#9e6d43" stroke-width="3.4"/>',
    '  <circle cx="64" cy="130" r="25" fill="#d4ab82" stroke="#3a332c" stroke-width="4.8"/>',
    '  <circle cx="64" cy="130" r="9" fill="#e8b84b" stroke="#3a332c" stroke-width="3.4"/>',
    '  <path d="M 64 105 L 64 121 M 64 139 L 64 155 M 39 130 L 55 130 M 73 130 L 89 130" fill="none" stroke="#6b4527" stroke-width="3.2"/>',
    '  <path d="M 28 164 L 100 164" fill="none" stroke="#3a332c" stroke-width="14"/>',
    '  <path d="M 28 164 L 100 164" fill="none" stroke="#d4ab82" stroke-width="7"/>',
    '  <!-- 右の圣（又：手） -->',
    '  <path d="M 104 48 C 110 32 126 24 140 28 C 152 32 166 40 168 50 C 160 60 146 64 132 64 C 120 64 108 60 104 48 Z" fill="#f4dec2" stroke="#3a332c" stroke-width="4.4"/>',
    '  <path d="M 124 38 C 132 44 140 52 144 62 M 138 34 C 146 42 152 50 156 58" fill="none" stroke="#3a332c" stroke-width="3"/>',
    '  <path d="M 92 34 L 108 42 L 104 62 L 90 56 Z" fill="#4d7ea8" stroke="#3a332c" stroke-width="4"/>',
    '  <!-- 右の圣（土：土くれ） -->',
    '  <path d="M 126 136 L 164 136" fill="none" stroke="#3a332c" stroke-width="12"/>',
    '  <path d="M 126 136 L 164 136" fill="none" stroke="#d4ab82" stroke-width="6"/>',
    '  <path d="M 144 116 L 144 176" fill="none" stroke="#3a332c" stroke-width="14"/>',
    '  <path d="M 144 116 L 144 176" fill="none" stroke="#9e6d43" stroke-width="7"/>',
    '  <path d="M 112 178 C 124 166 164 166 174 178 L 174 184 L 112 184 Z" fill="#d4ab82" stroke="#3a332c" stroke-width="4"/>',
    '  <!-- かるい羽根と風 -->',
    '  <path d="M 130 96 C 142 88 154 92 160 104 C 150 112 138 110 130 96 Z" fill="#eef0ec" stroke="#3a332c" stroke-width="4"/>',
    '  <path d="M 134 100 L 156 98" fill="none" stroke="#8e9aa3" stroke-width="2.8"/>',
    '  <path d="M 104 104 C 112 98 122 98 128 104 M 104 114 C 114 108 126 108 134 114" fill="none" stroke="#5fa8cc" stroke-width="3.8"/>',
    '  ' + sparkle(172, 92, 4.2),
    '  ' + sparkle(108, 78, 4),
    '</g>'
  ].join('');

  /* =========================================================
     県 — 金文「県」: 木の枝に、逆さに吊るした人の首（目）をかける
     ========================================================= */
  var KEN_PREF_SVG = [
    '<g stroke-linecap="round" stroke-linejoin="round">',
    '  <!-- 吊るす木の枝 -->',
    '  <path d="M 26 62 C 52 46 88 36 126 34 C 148 33 168 38 182 48" fill="none" stroke="#3a332c" stroke-width="18"/>',
    '  <path d="M 26 62 C 52 46 88 36 126 34 C 148 33 168 38 182 48" fill="none" stroke="#9e6d43" stroke-width="9"/>',
    '  <path d="M 60 50 C 54 34 52 24 54 14 M 92 42 C 92 28 96 18 102 14" fill="none" stroke="#3a332c" stroke-width="11"/>',
    '  <path d="M 60 50 C 54 34 52 24 54 14 M 92 42 C 92 28 96 18 102 14" fill="none" stroke="#9e6d43" stroke-width="6"/>',
    '  <ellipse cx="50" cy="30" rx="14" ry="8" transform="rotate(-42 50 30)" fill="#68a365" stroke="#3a332c" stroke-width="3.6"/>',
    '  <ellipse cx="100" cy="28" rx="14" ry="8" transform="rotate(38 100 28)" fill="#68a365" stroke="#3a332c" stroke-width="3.6"/>',
    '  <!-- 吊るした縄 -->',
    '  <path d="M 126 36 C 128 50 128 62 124 74" fill="none" stroke="#3a332c" stroke-width="7"/>',
    '  <path d="M 126 36 C 128 50 128 62 124 74" fill="none" stroke="#d4ab82" stroke-width="3.4"/>',
    '  <!-- 逆さに吊るした首 -->',
    '  <path d="M 124 74 C 142 72 158 88 160 110 C 162 136 146 156 124 158 C 102 156 86 136 88 110 C 90 88 106 72 124 74 Z" fill="#f4dec2" stroke="#3a332c" stroke-width="4.8"/>',
    '  <path d="M 98 88 C 108 78 122 76 132 78 C 120 84 108 90 100 100 Z" fill="#5a4636" stroke="#3a332c" stroke-width="3"/>',
    '  <ellipse cx="116" cy="128" rx="22" ry="16" fill="#fff6e8" stroke="#3a332c" stroke-width="4"/>',
    '  <circle cx="112" cy="128" r="8" fill="#4d7ea8" stroke="#3a332c" stroke-width="3"/>',
    '  <circle cx="112" cy="128" r="3.4" fill="#2d5478"/>',
    '  <circle cx="109" cy="125" r="2" fill="#fff6e8"/>',
    '  <path d="M 146 122 C 152 132 152 146 144 156" fill="none" stroke="#3a332c" stroke-width="3.4"/>',
    '  <!-- 首から下にたれる髪 -->',
    '  <path d="M 108 156 C 104 170 108 178 112 184 M 126 158 C 126 170 128 178 130 184 M 142 152 C 146 166 144 176 140 182" fill="none" stroke="#5a4636" stroke-width="4.4"/>',
    '  <!-- 遠くへつながる土地 -->',
    '  <path d="M 24 176 C 40 166 58 166 72 176 C 62 184 34 184 24 176 Z" fill="#68a365" stroke="#3a332c" stroke-width="4"/>',
    '  ' + sparkle(34, 118, 4.4),
    '  ' + sparkle(176, 92, 4.2),
    '</g>'
  ].join('');

  /* =========================================================
     実 — 金文「実」: 屋根（宀）の下に、中までいっぱい詰まった米や宝（貫）
     ========================================================= */
  var JITSU_SVG = [
    '<g stroke-linecap="round" stroke-linejoin="round">',
    '  <!-- 屋根（宀） -->',
    '  <path d="M 24 110 C 34 58 62 24 100 24 C 138 24 166 58 176 110" fill="none" stroke="#3a332c" stroke-width="22"/>',
    '  <path d="M 24 110 C 34 58 62 24 100 24 C 138 24 166 58 176 110" fill="none" stroke="#9e6d43" stroke-width="13"/>',
    '  <path d="M 36 98 C 44 70 66 46 90 34 M 164 98 C 156 70 134 46 110 34" fill="none" stroke="#6b4527" stroke-width="3.2"/>',
    '  <path d="M 90 24 L 110 24 L 110 36 L 90 36 Z" fill="#e36846" stroke="#3a332c" stroke-width="4"/>',
    '  <path d="M 40 106 L 30 122 M 160 106 L 170 122" fill="none" stroke="#3a332c" stroke-width="9"/>',
    '  <path d="M 26 108 C 24 130 22 152 22 172 M 174 108 C 176 130 178 152 178 172" fill="none" stroke="#3a332c" stroke-width="10"/>',
    '  <path d="M 26 108 C 24 130 22 152 22 172 M 174 108 C 176 130 178 152 178 172" fill="none" stroke="#9e6d43" stroke-width="5"/>',
    '  <!-- 天井の中（くらい宝の部屋） -->',
    '  <path d="M 50 110 L 50 164 C 50 174 132 176 150 164 L 150 110 Z" fill="#fff6e8" stroke="#3a332c" stroke-width="4.4"/>',
    '  <!-- いっぱいに詰まった宝袋 -->',
    '  <path d="M 68 112 C 60 132 60 156 70 170 L 130 170 C 140 156 140 132 132 112 C 120 102 80 102 68 112 Z" fill="#e7c98f" stroke="#3a332c" stroke-width="4.8"/>',
    '  <ellipse cx="100" cy="110" rx="32" ry="10" fill="#fae39e" stroke="#3a332c" stroke-width="3.8"/>',
    '  <circle cx="88" cy="108" r="3.6" fill="#fff6e8" stroke="#3a332c" stroke-width="2"/>',
    '  <circle cx="100" cy="104" r="3.6" fill="#fff6e8" stroke="#3a332c" stroke-width="2"/>',
    '  <circle cx="112" cy="108" r="3.6" fill="#fff6e8" stroke="#3a332c" stroke-width="2"/>',
    '  <!-- 貫（ぬきとおした金のさお） -->',
    '  <path d="M 100 46 L 100 168" fill="none" stroke="#3a332c" stroke-width="9"/>',
    '  <path d="M 100 46 L 100 168" fill="none" stroke="#e8b84b" stroke-width="4.6"/>',
    '  <circle cx="100" cy="74" r="10" fill="#e8b84b" stroke="#3a332c" stroke-width="3.6"/>',
    '  <circle cx="100" cy="96" r="10" fill="#e8b84b" stroke="#3a332c" stroke-width="3.6"/>',
    '  <path d="M 82 150 C 88 138 112 138 118 150 C 118 164 110 170 100 170 C 90 170 82 164 82 150 Z" fill="#fae39e" stroke="#3a332c" stroke-width="3.8"/>',
    '  <path d="M 88 150 L 112 150 M 100 142 L 100 164" fill="none" stroke="#b58524" stroke-width="3"/>',
    '  <!-- 屋根の上の宝の光 -->',
    '  ' + sparkle(58, 62, 4.4),
    '  ' + sparkle(146, 58, 4.2),
    '  ' + sparkle(168, 44, 3.6),
    '</g>'
  ].join('');

  /* =========================================================
     重 — 甲骨文「重」: 人が大きな荷物（東）を背負って、重そうに立つ
     ========================================================= */
  var JU_SVG = [
    '<g stroke-linecap="round" stroke-linejoin="round">',
    '  <!-- 甲骨文「重」: 左上に傾けた大きな荷袋を担ぎ、下の地面にふんばる縦長の姿 -->',
    '  <!-- 広い地面と土台 -->',
    '  <ellipse cx="100" cy="171" rx="56" ry="10" fill="#d4ab82" stroke="#3a332c" stroke-width="4.8"/>',
    '  <ellipse cx="82" cy="171" rx="10" ry="3.2" fill="#fae39e" stroke="#9e6d43" stroke-width="2.6"/>',
    '  <ellipse cx="116" cy="172" rx="9" ry="2.8" fill="#fae39e" stroke="#9e6d43" stroke-width="2.6"/>',
    '  <path d="M 68 164 C 78 168 90 170 100 170" fill="none" stroke="#9e6d43" stroke-width="3.2"/>',
    '  <!-- ふんばる両足 -->',
    '  <ellipse cx="60" cy="168" rx="13" ry="7" fill="#6b4527" stroke="#3a332c" stroke-width="4.2"/>',
    '  <ellipse cx="140" cy="168" rx="13" ry="7" fill="#6b4527" stroke="#3a332c" stroke-width="4.2"/>',
    '  <path d="M 94 136 C 84 146 74 156 64 164 L 76 170 C 86 160 96 150 106 142 Z" fill="#2d5478" stroke="#3a332c" stroke-width="4.6"/>',
    '  <path d="M 106 136 C 116 146 126 156 136 164 L 124 170 C 114 160 104 150 94 142 Z" fill="#2d5478" stroke="#3a332c" stroke-width="4.6"/>',
    '  <path d="M 86 148 C 80 154 74 160 68 164 M 114 148 C 120 154 126 160 132 164" fill="none" stroke="#5fa8cc" stroke-width="3.2"/>',
    '  <!-- 荷袋をしょった胴と小さな顔 -->',
    '  <path d="M 90 80 C 102 78 112 88 111 104 C 110 120 108 132 108 140 L 88 140 C 88 126 86 110 84 96 C 83 88 85 82 90 80 Z" fill="#4d7ea8" stroke="#3a332c" stroke-width="4.8"/>',
    '  <circle cx="92" cy="88" r="10" fill="#f8b195" stroke="#3a332c" stroke-width="4.2"/>',
    '  <path d="M 83 84 C 86 76 96 74 102 79 C 99 82 94 82 90 82 C 87 82 85 84 83 84 Z" fill="#5a4636" stroke="#3a332c" stroke-width="3.4"/>',
    '  <path d="M 86 89 C 88 88 90 88 91 89 M 96 89 C 98 88 100 88 101 89" fill="none" stroke="#3a332c" stroke-width="2.6"/>',
    '  <path d="M 90 94 C 92 96 95 96 97 94" fill="none" stroke="#3a332c" stroke-width="2.6"/>',
    '  <circle cx="88" cy="92" r="1.8" fill="#f4a6b8"/><circle cx="100" cy="92" r="1.8" fill="#f4a6b8"/>',
    '  <!-- 左肩で支える腕 -->',
    '  <path d="M 88 90 C 80 84 76 78 78 70 C 84 68 90 74 94 82 Z" fill="#4d7ea8" stroke="#3a332c" stroke-width="4.4"/>',
    '  <!-- 左上に傾いた大きな荷袋 -->',
    '  <path d="M 104 19 C 88 24 78 40 80 56 C 82 70 94 78 108 78 C 122 78 130 68 126 56 C 122 44 114 30 104 19 Z" fill="#d4ab82" stroke="#3a332c" stroke-width="4.8"/>',
    '  <path d="M 86 53 C 98 59 114 59 127 52" fill="none" stroke="#9e6d43" stroke-width="3.4"/>',
    '  <path d="M 95 24 C 100 31 105 38 109 46" fill="none" stroke="#e88c8c" stroke-width="4"/>',
    '  <ellipse cx="102" cy="51" rx="12" ry="6" transform="rotate(-10 102 51)" fill="#fae39e" stroke="#9e6d43" stroke-width="2.8"/>',
    '  <path d="M 98 50 L 106 48" fill="none" stroke="#9e6d43" stroke-width="2.4"/>',
    '  <path d="M 90 68 C 92 72 96 74 100 74 M 112 70 C 116 70 120 68 122 64" fill="none" stroke="#d4ab82" stroke-width="3"/>',
    '  <!-- 右手で荷袋のひもをしっかり握る -->',
    '  <path d="M 106 88 C 114 84 120 82 126 86 C 124 94 118 98 108 98 Z" fill="#4d7ea8" stroke="#3a332c" stroke-width="4.4"/>',
    '  <path d="M 122 64 C 130 72 131 82 126 90" fill="none" stroke="#3a332c" stroke-width="6"/>',
    '  <path d="M 122 64 C 130 72 131 82 126 90" fill="none" stroke="#e88c8c" stroke-width="3.2"/>',
    '  <circle cx="127" cy="89" r="5.5" fill="#f8b195" stroke="#3a332c" stroke-width="3.4"/>',
    '  <!-- おもさで光る汗 -->',
    '  <path d="M 74 108 C 71 114 72 119 76 120 C 80 119 80 114 77 108 Z" fill="#bce2f2" stroke="#3a332c" stroke-width="2.8"/>',
    '  <path d="M 122 112 C 119 118 120 123 124 124 C 128 123 128 118 125 112 Z" fill="#bce2f2" stroke="#3a332c" stroke-width="2.8"/>',
    '</g>'
  ].join('');

  /* =========================================================
     真 — 甲骨文「真」: 目を大きく開いて、中身をしっかり見きわめる
     ========================================================= */
  var SHIN_SVG = [
    '<g stroke-linecap="round" stroke-linejoin="round">',
    '  <!-- 上のめざし（匕） -->',
    '  <path d="M 100 14 L 100 46" fill="none" stroke="#3a332c" stroke-width="14"/>',
    '  <path d="M 100 14 L 100 46" fill="none" stroke="#e8b84b" stroke-width="7"/>',
    '  <path d="M 84 30 C 90 22 96 22 100 28 C 104 22 110 22 116 30" fill="none" stroke="#3a332c" stroke-width="4"/>',
    '  <!-- 大きく開いた目 -->',
    '  <path d="M 38 80 C 56 50 144 50 162 80 C 144 110 56 110 38 80 Z" fill="#fff6e8" stroke="#3a332c" stroke-width="5"/>',
    '  <path d="M 50 80 C 66 60 134 60 150 80" fill="none" stroke="#e5dac6" stroke-width="3"/>',
    '  <circle cx="100" cy="80" r="21" fill="#4d7ea8" stroke="#3a332c" stroke-width="4.4"/>',
    '  <circle cx="100" cy="80" r="10" fill="#2d5478"/>',
    '  <circle cx="93" cy="73" r="4.4" fill="#fff6e8"/>',
    '  <path d="M 38 80 L 24 70 M 38 80 L 24 90 M 162 80 L 176 70 M 162 80 L 176 90" fill="none" stroke="#3a332c" stroke-width="4"/>',
    '  <!-- しっかり立つ足（八） -->',
    '  <path d="M 100 112 L 100 150" fill="none" stroke="#3a332c" stroke-width="14"/>',
    '  <path d="M 100 112 L 100 150" fill="none" stroke="#8e9aa3" stroke-width="7"/>',
    '  <path d="M 84 114 C 78 136 68 156 50 176" fill="none" stroke="#3a332c" stroke-width="16"/>',
    '  <path d="M 84 114 C 78 136 68 156 50 176" fill="none" stroke="#8e9aa3" stroke-width="8"/>',
    '  <path d="M 116 114 C 122 136 132 156 150 176" fill="none" stroke="#3a332c" stroke-width="16"/>',
    '  <path d="M 116 114 C 122 136 132 156 150 176" fill="none" stroke="#8e9aa3" stroke-width="8"/>',
    '  <ellipse cx="46" cy="180" rx="12" ry="6" fill="#5d6870" stroke="#3a332c" stroke-width="3.4"/>',
    '  <ellipse cx="154" cy="180" rx="12" ry="6" fill="#5d6870" stroke="#3a332c" stroke-width="3.4"/>',
    '  ' + sparkle(34, 46, 4.4),
    '  ' + sparkle(166, 44, 4.2),
    '</g>'
  ].join('');

  /* =========================================================
     昔 — 甲骨文「昔」: 太陽（日）の上に、干し肉を重ねて保存した様子
     ========================================================= */
  var SEKI_SVG = [
    '<g stroke-linecap="round" stroke-linejoin="round">',
    '  <!-- 重ねた干し肉（上） -->',
    '  <path d="M 34 62 L 62 22 L 82 48 L 100 20 L 118 48 L 138 22 L 166 62" fill="none" stroke="#3a332c" stroke-width="20"/>',
    '  <path d="M 34 62 L 62 22 L 82 48 L 100 20 L 118 48 L 138 22 L 166 62" fill="none" stroke="#c45c5c" stroke-width="12"/>',
    '  <path d="M 44 58 L 62 30 L 80 54 M 100 28 L 118 54 L 136 30 L 158 60" fill="none" stroke="#f4a6b8" stroke-width="3.2"/>',
    '  <!-- 重ねた干し肉（下） -->',
    '  <path d="M 38 96 L 64 60 L 82 82 L 100 58 L 118 82 L 136 60 L 162 96" fill="none" stroke="#3a332c" stroke-width="19"/>',
    '  <path d="M 38 96 L 64 60 L 82 82 L 100 58 L 118 82 L 136 60 L 162 96" fill="none" stroke="#e36846" stroke-width="11"/>',
    '  <path d="M 48 90 L 64 66 L 80 86 M 100 64 L 118 86 L 136 66 L 154 94" fill="none" stroke="#f8b195" stroke-width="3.2"/>',
    '  <!-- 下の太陽（日） -->',
    '  <rect x="48" y="114" width="104" height="62" rx="18" fill="#e8b84b" stroke="#3a332c" stroke-width="5"/>',
    '  <rect x="62" y="126" width="76" height="38" rx="12" fill="#fae39e" stroke="#3a332c" stroke-width="3.4"/>',
    '  <path d="M 78 146 L 122 146" fill="none" stroke="#b58524" stroke-width="5"/>',
    '  <path d="M 38 130 L 30 124 M 38 160 L 30 166 M 162 130 L 170 124 M 162 160 L 170 166" fill="none" stroke="#e8b84b" stroke-width="5"/>',
    '  ' + sparkle(170, 44, 4.4),
    '  ' + sparkle(30, 44, 4.2),
    '</g>'
  ].join('');

  /* =========================================================
     全 — 小篆「全」: 屋根（入）の下に、傷のないみがき上げられた玉（王）
     ========================================================= */
  var ZEN_SVG = [
    '<g stroke-linecap="round" stroke-linejoin="round">',
    '  <!-- 屋根（入） -->',
    '  <path d="M 26 80 L 94 24 C 100 18 100 18 106 24 L 174 80" fill="none" stroke="#3a332c" stroke-width="22"/>',
    '  <path d="M 26 80 L 94 24 C 100 18 100 18 106 24 L 174 80" fill="none" stroke="#9e6d43" stroke-width="13"/>',
    '  <path d="M 92 22 L 108 22 L 108 36 L 92 36 Z" fill="#e8b84b" stroke="#3a332c" stroke-width="4"/>',
    '  <!-- みがき上げられた玉（王） -->',
    '  <rect x="50" y="94" width="100" height="20" rx="9" fill="#b5dcb0" stroke="#3a332c" stroke-width="4.6"/>',
    '  <rect x="58" y="120" width="84" height="20" rx="9" fill="#b5dcb0" stroke="#3a332c" stroke-width="4.6"/>',
    '  <rect x="42" y="146" width="116" height="22" rx="10" fill="#8fbf6a" stroke="#3a332c" stroke-width="4.6"/>',
    '  <path d="M 100 60 L 100 170" fill="none" stroke="#3a332c" stroke-width="5"/>',
    '  <path d="M 62 104 L 86 104 M 70 130 L 92 130 M 56 157 L 84 157" fill="none" stroke="#eef0ec" stroke-width="3.4"/>',
    '  <path d="M 100 170 C 100 178 96 182 92 184 M 100 170 C 100 178 104 182 108 184" fill="none" stroke="#e36846" stroke-width="4"/>',
    '  <!-- 玉の光 -->',
    '  ' + sparkle(146, 106, 4.4),
    '  ' + sparkle(160, 132, 4),
    '  ' + sparkle(34, 108, 4.2),
    '</g>'
  ].join('');

  /* =========================================================
     短 — 金文「短」: 左に立つ矢（矢）、右にたかつき（豆）
     ========================================================= */
  var TAN_SVG = [
    '<g stroke-linecap="round" stroke-linejoin="round">',
    '  <!-- 左の矢 -->',
    '  <path d="M 48 18 L 60 46 L 48 56 L 36 46 Z" fill="#cbd4db" stroke="#3a332c" stroke-width="4.4"/>',
    '  <path d="M 48 52 L 48 154" fill="none" stroke="#3a332c" stroke-width="14"/>',
    '  <path d="M 48 52 L 48 154" fill="none" stroke="#d4ab82" stroke-width="7"/>',
    '  <path d="M 48 118 C 34 132 28 152 34 170 C 40 158 44 146 48 132 Z" fill="#eef0ec" stroke="#3a332c" stroke-width="4"/>',
    '  <path d="M 48 118 C 62 132 68 152 62 170 C 56 158 52 146 48 132 Z" fill="#eef0ec" stroke="#3a332c" stroke-width="4"/>',
    '  <path d="M 42 128 L 54 128 M 39 140 L 57 140" fill="none" stroke="#e36846" stroke-width="3.4"/>',
    '  <!-- 右の豆（たかつき） -->',
    '  <circle cx="142" cy="24" r="7" fill="#e8b84b" stroke="#3a332c" stroke-width="3.4"/>',
    '  <path d="M 110 50 C 116 36 130 28 142 28 C 154 28 168 36 174 50 Z" fill="#fae39e" stroke="#3a332c" stroke-width="4.6"/>',
    '  <rect x="102" y="46" width="80" height="13" rx="6" fill="#e8b84b" stroke="#3a332c" stroke-width="4.4"/>',
    '  <path d="M 106 59 L 178 59 L 172 96 C 164 106 120 106 112 96 Z" fill="#e8b84b" stroke="#3a332c" stroke-width="4.8"/>',
    '  <path d="M 118 70 C 124 66 130 66 136 70 M 146 72 C 152 68 158 68 164 72" fill="none" stroke="#fff6e8" stroke-width="3.4"/>',
    '  <path d="M 136 104 L 150 104 L 150 148 L 136 148 Z" fill="#d4ab82" stroke="#3a332c" stroke-width="4.4"/>',
    '  <path d="M 102 148 L 180 148 L 186 170 L 96 170 Z" fill="#d4ab82" stroke="#3a332c" stroke-width="4.6"/>',
    '  <path d="M 114 160 L 168 160" fill="none" stroke="#9e6d43" stroke-width="3.2"/>',
    '  ' + sparkle(170, 108, 4.2),
    '  ' + sparkle(22, 92, 4),
    '</g>'
  ].join('');

  /* =========================================================
     都 — 金文「都」: 左に者が木の下で日をしるし、右に丘の上の町（阝）
     ========================================================= */
  var TO_SVG = [
    '<g stroke-linecap="round" stroke-linejoin="round">',
    '  <!-- 左の者（枝をひろげた木） -->',
    '  <path d="M 72 92 L 72 170" fill="none" stroke="#3a332c" stroke-width="18"/>',
    '  <path d="M 72 92 L 72 170" fill="none" stroke="#9e6d43" stroke-width="10"/>',
    '  <path d="M 68 96 C 54 74 42 56 34 34 M 72 96 C 70 70 68 44 68 20 M 76 96 C 84 70 94 48 106 28" fill="none" stroke="#3a332c" stroke-width="14"/>',
    '  <path d="M 68 96 C 54 74 42 56 34 34 M 72 96 C 70 70 68 44 68 20 M 76 96 C 84 70 94 48 106 28" fill="none" stroke="#9e6d43" stroke-width="7"/>',
    '  <path d="M 66 108 C 52 102 40 98 28 96 M 78 108 C 90 102 100 98 112 96" fill="none" stroke="#3a332c" stroke-width="11"/>',
    '  <path d="M 66 108 C 52 102 40 98 28 96 M 78 108 C 90 102 100 98 112 96" fill="none" stroke="#9e6d43" stroke-width="6"/>',
    '  <ellipse cx="34" cy="34" rx="12" ry="7" transform="rotate(-52 34 34)" fill="#68a365" stroke="#3a332c" stroke-width="3.4"/>',
    '  <ellipse cx="68" cy="20" rx="12" ry="7" transform="rotate(-14 68 20)" fill="#68a365" stroke="#3a332c" stroke-width="3.4"/>',
    '  <ellipse cx="108" cy="30" rx="12" ry="7" transform="rotate(44 108 30)" fill="#68a365" stroke="#3a332c" stroke-width="3.4"/>',
    '  <ellipse cx="28" cy="96" rx="11" ry="6" transform="rotate(-16 28 96)" fill="#8fbf6a" stroke="#3a332c" stroke-width="3.2"/>',
    '  <ellipse cx="114" cy="96" rx="11" ry="6" transform="rotate(14 114 96)" fill="#8fbf6a" stroke="#3a332c" stroke-width="3.2"/>',
    '  <!-- 日をしるす札 -->',
    '  <rect x="48" y="128" width="50" height="44" rx="9" fill="#fae39e" stroke="#3a332c" stroke-width="4.6"/>',
    '  <path d="M 62 150 L 84 150" fill="none" stroke="#b58524" stroke-width="5"/>',
    '  <!-- 右の阝（丘の上の町） -->',
    '  <path d="M 106 178 C 102 140 118 104 146 94 C 166 88 184 110 182 146 L 182 178 Z" fill="#68a365" stroke="#3a332c" stroke-width="4.8"/>',
    '  <path d="M 112 164 C 124 130 144 112 168 112" fill="none" stroke="#b5dcb0" stroke-width="3.4"/>',
    '  <rect x="122" y="130" width="26" height="24" rx="4" fill="#fff6e8" stroke="#3a332c" stroke-width="3.8"/>',
    '  <path d="M 116 132 L 135 116 L 154 132 Z" fill="#e36846" stroke="#3a332c" stroke-width="3.8"/>',
    '  <rect x="146" y="142" width="24" height="22" rx="4" fill="#fff6e8" stroke="#3a332c" stroke-width="3.8"/>',
    '  <path d="M 140 144 L 158 128 L 176 144 Z" fill="#c45c5c" stroke="#3a332c" stroke-width="3.8"/>',
    '  <rect x="156" y="98" width="20" height="26" rx="4" fill="#fff6e8" stroke="#3a332c" stroke-width="3.6"/>',
    '  <path d="M 150 100 L 166 84 L 182 100 Z" fill="#e8b84b" stroke="#3a332c" stroke-width="3.6"/>',
    '  <path d="M 166 84 L 166 70 L 180 74 L 166 80" fill="#e8b84b" stroke="#3a332c" stroke-width="3.2"/>',
    '  <path d="M 132 154 L 132 170 M 158 164 L 158 174" fill="none" stroke="#3a332c" stroke-width="4"/>',
    '  ' + sparkle(118, 54, 4.4),
    '  ' + sparkle(140, 44, 3.8),
    '</g>'
  ].join('');

  /* =========================================================
     平 — 金文「平」: 長く吐く息の下に、心がおだやかに平らな水面
     ========================================================= */
  var HEI_SVG = [
    '<g stroke-linecap="round" stroke-linejoin="round">',
    '  <!-- おだやかな水面（一） -->',
    '  <path d="M 20 78 C 60 60 140 60 180 78 C 140 92 60 92 20 78 Z" fill="#bce2f2" stroke="#3a332c" stroke-width="4.8"/>',
    '  <path d="M 42 78 C 72 70 128 70 158 78" fill="none" stroke="#5fa8cc" stroke-width="3.6"/>',
    '  <path d="M 58 84 C 80 88 120 88 142 84" fill="none" stroke="#eef0ec" stroke-width="3"/>',
    '  <!-- そっと吐く息（上のふたつ） -->',
    '  <path d="M 36 52 C 46 38 62 38 70 48 C 74 54 68 60 62 56" fill="none" stroke="#3a332c" stroke-width="8"/>',
    '  <path d="M 36 52 C 46 38 62 38 70 48 C 74 54 68 60 62 56" fill="none" stroke="#eef0ec" stroke-width="3.6"/>',
    '  <path d="M 124 48 C 134 34 150 34 158 44 C 162 50 156 56 150 52" fill="none" stroke="#3a332c" stroke-width="8"/>',
    '  <path d="M 124 48 C 134 34 150 34 158 44 C 162 50 156 56 150 52" fill="none" stroke="#eef0ec" stroke-width="3.6"/>',
    '  <path d="M 74 32 C 86 24 98 26 104 34" fill="none" stroke="#5fa8cc" stroke-width="3.8"/>',
    '  <!-- 長く流れる息のカーブ -->',
    '  <path d="M 102 90 C 104 122 84 152 46 178" fill="none" stroke="#3a332c" stroke-width="18"/>',
    '  <path d="M 102 90 C 104 122 84 152 46 178" fill="none" stroke="#bce2f2" stroke-width="9"/>',
    '  <path d="M 100 98 C 100 124 82 150 50 172" fill="none" stroke="#fff6e8" stroke-width="3.4"/>',
    '  ' + sparkle(168, 120, 4.4),
    '  ' + sparkle(38, 126, 4.2),
    '</g>'
  ].join('');

  /* =========================================================
     由 — 金文「由」: 田んぼの真ん中から、芽がまっすぐ上に伸び出る
     ========================================================= */
  var YU_SVG = [
    '<g stroke-linecap="round" stroke-linejoin="round">',
    '  <!-- 田んぼの枠 -->',
    '  <rect x="40" y="80" width="120" height="98" rx="14" fill="#bce2f2" stroke="#3a332c" stroke-width="5"/>',
    '  <path d="M 40 84 C 36 70 34 62 30 58 M 160 84 C 164 70 166 62 170 58" fill="none" stroke="#3a332c" stroke-width="13"/>',
    '  <path d="M 40 84 C 36 70 34 62 30 58 M 160 84 C 164 70 166 62 170 58" fill="none" stroke="#d4ab82" stroke-width="7"/>',
    '  <path d="M 46 156 C 70 146 130 146 154 156 L 154 166 C 130 176 70 176 46 166 Z" fill="#9e6d43" stroke="#3a332c" stroke-width="4"/>',
    '  <!-- 田んぼの苗 -->',
    '  <path d="M 60 132 L 60 112 M 60 118 L 54 112 M 60 118 L 66 112" fill="none" stroke="#3f7340" stroke-width="3.8"/>',
    '  <path d="M 140 132 L 140 112 M 140 118 L 134 112 M 140 118 L 146 112" fill="none" stroke="#3f7340" stroke-width="3.8"/>',
    '  <path d="M 78 140 L 78 122 M 78 128 L 72 122 M 78 128 L 84 122" fill="none" stroke="#3f7340" stroke-width="3.6"/>',
    '  <path d="M 122 140 L 122 122 M 122 128 L 116 122 M 122 128 L 128 122" fill="none" stroke="#3f7340" stroke-width="3.6"/>',
    '  <!-- 中央からまっすぐ伸びる芽 -->',
    '  <path d="M 100 138 L 100 62" fill="none" stroke="#3a332c" stroke-width="13"/>',
    '  <path d="M 100 138 L 100 62" fill="none" stroke="#8fbf6a" stroke-width="7"/>',
    '  <path d="M 100 14 C 118 30 118 50 100 66 C 82 50 82 30 100 14 Z" fill="#8fbf6a" stroke="#3a332c" stroke-width="4.8"/>',
    '  <path d="M 100 24 L 100 58" fill="none" stroke="#3f7340" stroke-width="3.2"/>',
    '  <path d="M 86 96 C 92 90 100 90 100 96 C 100 90 108 90 114 96" fill="none" stroke="#68a365" stroke-width="4"/>',
    '  <path d="M 86 110 C 92 104 100 104 100 110 C 100 104 108 104 114 110" fill="none" stroke="#68a365" stroke-width="4"/>',
    '  ' + sparkle(34, 44, 4.4),
    '  ' + sparkle(168, 40, 4.2),
    '</g>'
  ].join('');

  /* =========================================================
     有 — 甲骨文「有」: 右手（又）に肉（月）を持ち上げている姿
     ========================================================= */
  var YUU_SVG = [
    '<g stroke-linecap="round" stroke-linejoin="round">',
    '  <!-- 甲骨文「有」: 上から斜め下へ伸びる手（又）が、肉片をしっかり持つ細長い姿 -->',
    '  <!-- 斜め下にのびる腕（青い袖） -->',
    '  <path d="M 102 100 C 110 116 120 140 126 160 L 134 170 L 122 176 C 112 160 104 138 96 116 Z" fill="#4d7ea8" stroke="#3a332c" stroke-width="4.8"/>',
    '  <path d="M 108 128 C 114 142 120 156 126 166" fill="none" stroke="#9fc3e0" stroke-width="3.4"/>',
    '  <path d="M 100 112 C 108 118 116 120 124 118" fill="none" stroke="#e8b84b" stroke-width="4"/>',
    '  <!-- 上へ開く指（又） -->',
    '  <path d="M 88 64 C 78 48 76 32 82 25 C 92 28 98 38 102 50 L 106 64 Z" fill="#f8b195" stroke="#3a332c" stroke-width="4.6"/>',
    '  <path d="M 98 64 C 100 44 108 28 118 26 C 127 28 126 42 120 56 L 112 72 Z" fill="#f8b195" stroke="#3a332c" stroke-width="4.6"/>',
    '  <!-- 手のひら -->',
    '  <path d="M 86 66 C 102 60 118 68 121 86 C 123 100 114 112 100 112 C 84 110 78 94 82 80 Z" fill="#f8b195" stroke="#3a332c" stroke-width="4.6"/>',
    '  <!-- つかんだ肉片 -->',
    '  <path d="M 96 86 C 106 80 118 82 124 90 C 128 98 126 108 120 114 C 112 120 102 120 96 114 Z" fill="#e88c8c" stroke="#3a332c" stroke-width="3.8"/>',
    '  <path d="M 102 92 C 108 88 116 90 120 96" fill="none" stroke="#fad0d0" stroke-width="3.4"/>',
    '  <path d="M 108 108 C 112 108 116 110 118 114" fill="none" stroke="#c45c5c" stroke-width="2.8"/>',
    '  <!-- 左へ出す親指 -->',
    '  <path d="M 88 94 C 78 86 66 88 67 98 C 68 108 80 114 94 108 Z" fill="#f8b195" stroke="#3a332c" stroke-width="4.4"/>',
    '  <path d="M 78 95 C 82 94 86 95 89 98" fill="none" stroke="#c45c5c" stroke-width="2.8"/>',
    '  <!-- 手元の小さなきらめき -->',
    '  <path d="M 112 70 L 114 76 L 120 78 L 114 80 L 112 86 L 110 80 L 104 78 L 110 76 Z" fill="#fae39e" stroke="#3a332c" stroke-width="2.6"/>',
    '</g>'
  ].join('');

  /* =========================================================
     予 — 小篆「予」: 差し出した手で、布に包んだ物を前もって渡す
     ========================================================= */
  var YO_SVG = [
    '<g stroke-linecap="round" stroke-linejoin="round">',
    '  <!-- 差し出す布の包み -->',
    '  <path d="M 100 22 L 150 58 L 100 94 L 50 58 Z" fill="#fae39e" stroke="#3a332c" stroke-width="4.8"/>',
    '  <path d="M 50 58 L 150 58 M 100 22 L 100 94" fill="none" stroke="#e36846" stroke-width="4.4"/>',
    '  <path d="M 62 30 L 138 86 M 138 30 L 62 86" fill="none" stroke="#e36846" stroke-width="3.4"/>',
    '  <circle cx="100" cy="58" r="10" fill="#e8b84b" stroke="#3a332c" stroke-width="3.6"/>',
    '  <!-- 包みの下の布 -->',
    '  <path d="M 64 94 L 136 94 L 128 142 C 118 152 82 152 72 142 Z" fill="#fae39e" stroke="#3a332c" stroke-width="4.6"/>',
    '  <path d="M 84 104 L 82 138 M 116 104 L 118 138" fill="none" stroke="#e36846" stroke-width="3.4"/>',
    '  <!-- 差し出した手 -->',
    '  <path d="M 60 122 C 78 114 98 116 114 126 C 124 132 122 144 110 144 C 96 142 82 138 68 144 C 58 148 52 132 60 122 Z" fill="#f4dec2" stroke="#3a332c" stroke-width="4.4"/>',
    '  <path d="M 74 128 C 86 128 96 132 106 138 M 70 136 C 80 136 88 138 96 142" fill="none" stroke="#3a332c" stroke-width="2.8"/>',
    '  <path d="M 52 136 C 48 156 58 172 76 180" fill="none" stroke="#3a332c" stroke-width="18"/>',
    '  <path d="M 52 136 C 48 156 58 172 76 180" fill="none" stroke="#4d7ea8" stroke-width="10"/>',
    '  <!-- たれさがるひも -->',
    '  <path d="M 96 150 C 92 162 88 172 86 182" fill="none" stroke="#e36846" stroke-width="4"/>',
    '  <path d="M 100 150 C 104 162 110 172 116 180" fill="none" stroke="#e36846" stroke-width="4"/>',
    '  ' + sparkle(166, 112, 4.4),
    '  ' + sparkle(30, 54, 4.2),
    '</g>'
  ].join('');

  /* =========================================================
     様 — 金文「様」: 左に木、右上に羊の頭、右下に流れる水（永）
     ========================================================= */
  var YOU_SVG = [
    '<g stroke-linecap="round" stroke-linejoin="round">',
    '  <!-- 左の木 -->',
    '  <path d="M 44 60 L 44 164" fill="none" stroke="#3a332c" stroke-width="18"/>',
    '  <path d="M 44 60 L 44 164" fill="none" stroke="#9e6d43" stroke-width="10"/>',
    '  <path d="M 40 76 C 30 60 20 48 12 40 M 48 76 C 60 62 70 54 80 48" fill="none" stroke="#3a332c" stroke-width="13"/>',
    '  <path d="M 40 76 C 30 60 20 48 12 40 M 48 76 C 60 62 70 54 80 48" fill="none" stroke="#9e6d43" stroke-width="7"/>',
    '  <ellipse cx="26" cy="46" rx="18" ry="12" transform="rotate(-40 26 46)" fill="#68a365" stroke="#3a332c" stroke-width="3.8"/>',
    '  <ellipse cx="62" cy="56" rx="18" ry="12" transform="rotate(30 62 56)" fill="#68a365" stroke="#3a332c" stroke-width="3.8"/>',
    '  <ellipse cx="44" cy="30" rx="18" ry="12" fill="#8fbf6a" stroke="#3a332c" stroke-width="3.8"/>',
    '  <path d="M 38 164 C 30 172 26 180 26 184 M 44 164 L 44 184 M 50 164 C 58 172 62 180 62 184" fill="none" stroke="#3a332c" stroke-width="12"/>',
    '  <path d="M 38 164 C 30 172 26 180 26 184 M 44 164 L 44 184 M 50 164 C 58 172 62 180 62 184" fill="none" stroke="#9e6d43" stroke-width="6"/>',
    '  <!-- 右上の羊の頭 -->',
    '  <path d="M 106 40 C 94 30 96 12 112 10 C 122 10 126 20 118 26" fill="none" stroke="#3a332c" stroke-width="14"/>',
    '  <path d="M 106 40 C 94 30 96 12 112 10 C 122 10 126 20 118 26" fill="none" stroke="#e8b84b" stroke-width="7"/>',
    '  <path d="M 166 40 C 178 30 176 12 160 10 C 150 10 146 20 154 26" fill="none" stroke="#3a332c" stroke-width="14"/>',
    '  <path d="M 166 40 C 178 30 176 12 160 10 C 150 10 146 20 154 26" fill="none" stroke="#e8b84b" stroke-width="7"/>',
    '  <ellipse cx="136" cy="54" rx="30" ry="32" fill="#fff6e8" stroke="#3a332c" stroke-width="4.8"/>',
    '  <path d="M 112 40 C 120 30 132 28 144 30" fill="none" stroke="#e5dac6" stroke-width="3.4"/>',
    '  <ellipse cx="106" cy="52" rx="11" ry="7" transform="rotate(-16 106 52)" fill="#f4dec2" stroke="#3a332c" stroke-width="3.6"/>',
    '  <ellipse cx="166" cy="52" rx="11" ry="7" transform="rotate(16 166 52)" fill="#f4dec2" stroke="#3a332c" stroke-width="3.6"/>',
    '  <circle cx="126" cy="54" r="3" fill="#3a332c"/>',
    '  <circle cx="146" cy="54" r="3" fill="#3a332c"/>',
    '  <path d="M 132 68 C 134 74 138 74 140 68 Z" fill="#e88c8c" stroke="#3a332c" stroke-width="2.8"/>',
    '  <!-- 右下の永（流れる水） -->',
    '  <path d="M 98 100 C 116 88 148 92 174 106" fill="none" stroke="#3a332c" stroke-width="13"/>',
    '  <path d="M 98 100 C 116 88 148 92 174 106" fill="none" stroke="#5fa8cc" stroke-width="7"/>',
    '  <path d="M 96 126 C 116 114 150 118 176 134" fill="none" stroke="#3a332c" stroke-width="13"/>',
    '  <path d="M 96 126 C 116 114 150 118 176 134" fill="none" stroke="#5fa8cc" stroke-width="7"/>',
    '  <path d="M 108 156 C 128 146 154 148 174 160" fill="none" stroke="#3a332c" stroke-width="12"/>',
    '  <path d="M 108 156 C 128 146 154 148 174 160" fill="none" stroke="#bce2f2" stroke-width="6"/>',
    '  <circle cx="120" cy="140" r="5" fill="#bce2f2" stroke="#3a332c" stroke-width="3"/>',
    '  <circle cx="160" cy="172" r="5" fill="#bce2f2" stroke="#3a332c" stroke-width="3"/>',
    '  <circle cx="154" cy="98" r="4" fill="#bce2f2" stroke="#3a332c" stroke-width="2.8"/>',
    '  ' + sparkle(178, 72, 4.2),
    '  ' + sparkle(88, 178, 4),
    '</g>'
  ].join('');

  /* =========================================================
     列 — 小篆「列」: 左の骨（歹）を、右の刀（刀）で切り分け並べる
     ========================================================= */
  var RETSU_SVG = [
    '<g stroke-linecap="round" stroke-linejoin="round">',
    '  <!-- 左の骨（歹） -->',
    '  <g transform="rotate(-16 60 38)">',
    '    <rect x="32" y="30" width="54" height="14" rx="7" fill="#eef0ec" stroke="#3a332c" stroke-width="4"/>',
    '    <circle cx="32" cy="30" r="8" fill="#eef0ec" stroke="#3a332c" stroke-width="3.6"/>',
    '    <circle cx="32" cy="44" r="8" fill="#eef0ec" stroke="#3a332c" stroke-width="3.6"/>',
    '    <circle cx="86" cy="30" r="8" fill="#eef0ec" stroke="#3a332c" stroke-width="3.6"/>',
    '    <circle cx="86" cy="44" r="8" fill="#eef0ec" stroke="#3a332c" stroke-width="3.6"/>',
    '  </g>',
    '  <g transform="rotate(8 60 66)">',
    '    <rect x="30" y="58" width="54" height="14" rx="7" fill="#eef0ec" stroke="#3a332c" stroke-width="4"/>',
    '    <circle cx="30" cy="58" r="8" fill="#eef0ec" stroke="#3a332c" stroke-width="3.6"/>',
    '    <circle cx="30" cy="72" r="8" fill="#eef0ec" stroke="#3a332c" stroke-width="3.6"/>',
    '    <circle cx="84" cy="58" r="8" fill="#eef0ec" stroke="#3a332c" stroke-width="3.6"/>',
    '    <circle cx="84" cy="72" r="8" fill="#eef0ec" stroke="#3a332c" stroke-width="3.6"/>',
    '  </g>',
    '  <!-- 骨をのせるまないた -->',
    '  <rect x="28" y="92" width="62" height="20" rx="9" fill="#d4ab82" stroke="#3a332c" stroke-width="4.6"/>',
    '  <path d="M 40 102 L 78 102" fill="none" stroke="#9e6d43" stroke-width="3.2"/>',
    '  <!-- 右の刀 -->',
    '  <rect x="118" y="18" width="34" height="24" rx="9" fill="#9e6d43" stroke="#3a332c" stroke-width="4.4"/>',
    '  <path d="M 126 30 L 144 30" fill="none" stroke="#6b4527" stroke-width="3.2"/>',
    '  <path d="M 126 42 C 154 38 178 62 180 108 C 182 140 170 164 146 174 C 158 150 160 122 152 98 C 144 74 134 58 122 52 Z" fill="#cbd4db" stroke="#3a332c" stroke-width="4.8"/>',
    '  <path d="M 136 62 C 154 76 164 102 164 130" fill="none" stroke="#eef0ec" stroke-width="3.4"/>',
    '  <!-- 切り分けてまっすぐ並べた骨 -->',
    '  <rect x="36" y="132" width="18" height="32" rx="8" fill="#fdfaf3" stroke="#3a332c" stroke-width="4"/>',
    '  <rect x="59" y="132" width="18" height="32" rx="8" fill="#fdfaf3" stroke="#3a332c" stroke-width="4"/>',
    '  <rect x="82" y="132" width="18" height="32" rx="8" fill="#fdfaf3" stroke="#3a332c" stroke-width="4"/>',
    '  <path d="M 26 168 L 122 168" fill="none" stroke="#3a332c" stroke-width="5"/>',
    '  ' + sparkle(172, 36, 4.4),
    '  ' + sparkle(24, 130, 4),
    '</g>'
  ].join('');

  window.APP17_V2_ITEMS.push(
    /* 央（会意: 大＋冂） */
    {
      char: '央',
      mode: 'ideograph',
      components: [
        { glyph: '大', label: '手足をひろげた人（大）' },
        { glyph: '冂', label: '首にはめるわく（冂）' }
      ],
      illustrationSvg: OU_SVG
    },
    /* 横（形声: 木＋黄・部品合成） */
    {
      char: '横', originFit: 1,
      mode: 'phono',
      components: [
        { glyph: '木', label: 'きへん（木）' },
        { glyph: '黄', label: 'オウ（音）' }
      ],
      illustrationParts: [
        { part: '木', box: { x: -8.4, y: 13.6, w: 131.8, h: 173.5 }, preserveAspectRatio: 'none' },
        { part: '黄', box: { x: 73.5, y: -3.9, w: 116.2, h: 188.3 }, preserveAspectRatio: 'none' }
      ]
    },
    /* 界（形声: 田＋介） */
    {
      char: '界',
      mode: 'phono',
      components: [
        { glyph: '田', label: 'たんぼ（田）' },
        { glyph: '介', label: 'カイ（音）' }
      ],
      illustrationSvg: KAI_SVG
    },
    /* 期（形声: 月＋其） */
    {
      char: '期',
      mode: 'phono',
      components: [
        { glyph: '月', label: 'つきへん（月）' },
        { glyph: '其', label: 'キ（音）' }
      ],
      illustrationSvg: KI_SVG
    },
    /* 局（会意: 尺＋口） */
    {
      char: '局',
      mode: 'ideograph',
      components: [
        { glyph: '尺', label: '曲がったものさし（尺）' },
        { glyph: '口', label: '小さくまとまる口（口）' }
      ],
      illustrationSvg: KYOKU_SVG
    },
    /* 区（会意: 匚＋品） */
    {
      char: '区',
      mode: 'ideograph',
      components: [
        { glyph: '匚', label: '物を入れる箱（匚）' },
        { glyph: '品', label: '品物を並べたしるし（品）' }
      ],
      illustrationSvg: KU_SVG
    },
    /* 軽（形声: 車＋圣） */
    {
      char: '軽',
      mode: 'phono',
      components: [
        { glyph: '車', label: 'くるまへん（車）' },
        { glyph: '圣', label: 'ケイ（音）' }
      ],
      illustrationSvg: KEI_SVG
    },
    /* 県（会意: 木＋首） */
    {
      char: '県',
      mode: 'ideograph',
      components: [
        { glyph: '木', label: '首をつるした木（木）' },
        { glyph: '首', label: '逆さに吊るした首（首）' }
      ],
      illustrationSvg: KEN_PREF_SVG
    },
    /* 実（会意: 宀＋貫） */
    {
      char: '実',
      mode: 'ideograph',
      components: [
        { glyph: '宀', label: 'やね（宀）' },
        { glyph: '貫', label: 'いっぱいに詰まった米や宝（貫）' }
      ],
      illustrationSvg: JITSU_SVG
    },
    /* 重（会意: 人＋東） */
    {
      char: '重',
      mode: 'ideograph',
      components: [
        { glyph: '人', label: '荷を背負う人（人）' },
        { glyph: '東', label: '重い荷物（東）' }
      ],
      illustrationSvg: JU_SVG
    },
    /* 昭（形声: 日＋召・部品合成） */
    {
      char: '昭',
      mode: 'phono',
      components: [
        { glyph: '日', label: 'ひへん（日）' },
        { glyph: '召', label: 'ショウ（音）' }
      ],
      illustrationParts: [
        { part: '日', box: { x: 8, y: 36, w: 74, h: 128 } },
        { part: '召', box: { x: 86, y: 14, w: 108, h: 172 }, preserveAspectRatio: 'none' }
      ]
    },
    /* 真（会意: 目＋八） */
    {
      char: '真',
      mode: 'ideograph',
      components: [
        { glyph: '目', label: '大きく開いた目（目）' },
        { glyph: '八', label: 'しっかり立つ足（八）' }
      ],
      illustrationSvg: '<g data-origin-fit="1" transform="translate(21.98 9.7992) scale(0.78 0.9022)">' + SHIN_SVG + '</g>'},
    /* 昔（会意: 日＋肉） */
    {
      char: '昔',
      mode: 'ideograph',
      components: [
        { glyph: '日', label: 'たいよう（日）' },
        { glyph: '肉', label: '重ねた干し肉（肉）' }
      ],
      illustrationSvg: SEKI_SVG
    },
    /* 全（会意: 入＋王） */
    {
      char: '全',
      mode: 'ideograph',
      components: [
        { glyph: '入', label: 'やね（入）' },
        { glyph: '王', label: 'みがき上げられた玉（王）' }
      ],
      illustrationSvg: ZEN_SVG
    },
    /* 相（会意: 木＋目・部品合成） */
    {
      char: '相',
      mode: 'ideograph',
      components: [
        { glyph: '木', label: 'き（木）' },
        { glyph: '目', label: 'みつめる目（目）' }
      ],
      illustrationParts: [
        { part: '木', box: { x: 8, y: 16, w: 84, h: 168 }, preserveAspectRatio: 'none' },
        { part: '目', box: { x: 96, y: 24, w: 94, h: 152 } }
      ]
    },
    /* 短（形声: 矢＋豆） */
    {
      char: '短',
      mode: 'phono',
      components: [
        { glyph: '矢', label: 'やへん（矢）' },
        { glyph: '豆', label: 'タン（音）' }
      ],
      illustrationSvg: TAN_SVG
    },
    /* 都（形声: 阝＋者） */
    {
      char: '都',
      mode: 'phono',
      components: [
        { glyph: '阝', label: 'おおざと（阝）' },
        { glyph: '者', label: 'ト（音）' }
      ],
      illustrationSvg: TO_SVG
    },
    /* 部（形声: 阝＋咅・部品合成） */
    {
      char: '部',
      mode: 'phono',
      components: [
        { glyph: '阝', label: 'おおざと（阝）' },
        { glyph: '咅', label: 'ブ（音）' }
      ],
      illustrationParts: [
        { part: '咅', box: { x: 12, y: 16, w: 112, h: 168 }, preserveAspectRatio: 'none' },
        { part: '阝', box: { x: 128, y: 14, w: 62, h: 174 }, preserveAspectRatio: 'none' }
      ]
    },
    /* 平（会意: 一＋八） */
    {
      char: '平',
      mode: 'ideograph',
      components: [
        { glyph: '一', label: 'たいらな横の線（一）' },
        { glyph: '八', label: '長く吐く息（八）' }
      ],
      illustrationSvg: HEI_SVG
    },
    /* 由（象形） */
    {
      char: '由',
      mode: 'pictograph',
      illustrationSvg: YU_SVG
    },
    /* 有（会意: 又＋月） */
    {
      char: '有',
      mode: 'ideograph',
      components: [
        { glyph: '又', label: '右手（又）' },
        { glyph: '月', label: '肉（月）' }
      ],
      illustrationSvg: YUU_SVG
    },
    /* 予（会意） */
    {
      char: '予',
      mode: 'ideograph',
      components: [
        { glyph: '手', label: '差し出す手（手）' },
        { glyph: '物', label: '前もって渡す包み（物）' }
      ],
      illustrationSvg: '<g data-origin-fit="1" transform="translate(21.4525 3.6241) scale(0.8007 0.9448)">' + YO_SVG + '</g>'},
    /* 様（形声: 木＋羊） */
    {
      char: '様',
      mode: 'phono',
      components: [
        { glyph: '木', label: 'きへん（木）' },
        { glyph: '羊', label: 'ヨウ（音）' }
      ],
      illustrationSvg: YOU_SVG
    },
    /* 両（会意: 一＋冂＋人＋人・部品合成） */
    {
      char: '両',
      mode: 'ideograph',
      components: [
        { glyph: '一', label: '枠のふた（一）' },
        { glyph: '冂', label: 'ものを入れる枠（冂）' },
        { glyph: '人', label: '並べて入れたふたつの人（人）' }
      ],
      illustrationParts: [
        { part: '一', box: { x: -3, y: -12, w: 205, h: 75 }, preserveAspectRatio: 'none' },
        { part: '冂', box: { x: 0, y: 14, w: 200, h: 182 }, preserveAspectRatio: 'none' },
        { part: '人', box: { x: 38, y: 72, w: 91, h: 95 }, preserveAspectRatio: 'none' },
        { part: '人', box: { x: 74, y: 72, w: 91, h: 95 }, preserveAspectRatio: 'none' }
      ]
    },
    /* 列（会意: 歹＋刀） */
    {
      char: '列',
      mode: 'ideograph',
      components: [
        { glyph: '歹', label: '切り分ける骨（歹）' },
        { glyph: '刀', label: '切り分ける刀（刀）' }
      ],
      illustrationSvg: RETSU_SVG
    }
  );
})();
