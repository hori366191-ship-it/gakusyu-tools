/* 漢字の成り立ち 歴史ジャンプ型モック — 検証用オーバーライドデータ
 * 本番 site/app17/* は変更せず、メモリ上で三者一致（解説文・古文字ラベル・原形イラスト）へ差し替える。
 * ここでは 5 字（四 / 年 / 学 / 左 / 木）だけを対象に、主流説の解説・補足・学の原形 SVG・四の甲骨文ラベルを上書きする。
 */
(function () {
  'use strict';

  var DATA = window.KANJI_ORIGIN_DATA;
  if (!DATA) return;

  var v1Items = Array.isArray(DATA.items) ? DATA.items : [];
  var v2Items = Array.isArray(window.APP17_V2_ITEMS) ? window.APP17_V2_ITEMS : [];
  var glyphs = window.APP17_V2_ANCIENT_GLYPHS || {};

  function findV1(ch) {
    for (var i = 0; i < v1Items.length; i++) if (v1Items[i].char === ch) return v1Items[i];
    return null;
  }
  function findV2(ch) {
    for (var i = 0; i < v2Items.length; i++) if (v2Items[i].char === ch) return v2Items[i];
    return null;
  }

  // ============================================================
  // 収録サンプル 5 字のメタ情報（UI 側で参照）
  // ============================================================
  var SAMPLES = [
    { char: '四', kind: 'replace',  tag: '別字交代',   short: '別字交代' },
    { char: '年', kind: 'erode',    tag: '書き崩れ',   short: '書き崩れ' },
    { char: '学', kind: 'simplify', tag: '旧字→新字体', short: '旧字→新字体' },
    { char: '左', kind: 'add',      tag: '部品後付け', short: '部品後付け' },
    { char: '木', kind: null,       tag: '通常',       short: '通常' }
  ];

  // ============================================================
  // 歴史ジャンプ定義（from / to は buildStagePlan の items インデックス）
  //   0: 原形 / 1: 甲骨文 / 2: 小篆 / 3: 漢字
  // ============================================================
  var JUMPS = {
    '四': {
      kind: 'replace',
      strong: true,
      from: 1,
      to: 2,
      symbol: '↛',
      pill: '別字交代',
      label: '別の字に交代（亖 → 四）',
      body: '甲骨文の「亖（4本の線）」が崩れたのではなく、同じ読み（シ）の別の字「四」に置き換わりました。',
      tag: '別字に交代',
      short: '亖 → 四（同じ音の別字に置き換わり）'
    },
    '年': {
      kind: 'erode',
      strong: false,
      from: 2,
      to: 3,
      symbol: '›',
      pill: '書き崩れ',
      label: '書きやすい形に変化',
      body: '「禾＋人」が隷書で今の「年」の形に整えられました。',
      tag: '書き崩れ',
      short: '禾＋人 → 隷書で今の「年」へ'
    },
    '学': {
      kind: 'simplify',
      strong: false,
      from: 2,
      to: 3,
      symbol: '›',
      pill: '旧字→新字体',
      label: 'もとの字：學',
      body: '旧字「學」の上部分を、現代の新字体で「⺍」に略しました。',
      tag: '旧字：學',
      short: '上部を「⺍」に略して新字体へ'
    },
    '左': {
      kind: 'add',
      strong: false,
      from: 1,
      to: 2,
      symbol: '›',
      pill: '部品後付け',
      label: 'あとから部品を追加',
      body: '甲骨文は左手だけ。小篆のころに「工」が加わりました。',
      tag: '部品の後付け',
      short: '左手だけ → 小篆で「工」を追加'
    },
    '木': null
  };

  // ============================================================
  // 解説文（現代古文字学の主流説 × 三者一致）
  // ============================================================
  var MEMOS = {
    '四': '古くは数を 4 本の横線で表す『亖』という字を使っていましたが、のちに別の字だった『四』に置き換わりました。',
    '年': '実った稲（禾）を人が背負って収穫する姿『秊』から生まれた字です。のちの時代に書きやすい形へ大きく変化し、今の『年』になりました。',
    '学': 'もともとは『學』と書き、屋根の下で交差する木組み（爻）を両手で扱いながら子どもが学ぶ姿を表した字です。現代では画数を減らした新字体『学』を使います。',
    '左': 'もともとは左手そのものの形だけで『ひだり』を表しました。のちの時代に道具の定規（工）が書き加えられ、今の『左』になりました。',
    '木': '大地に根をはり、枝を左右に広げて立つ木の形をそのままかたどった字です。'
  };

  // ============================================================
  // ? 補足ダイアログの上書き（主流説のみ・現代的こじつけなし）
  // ============================================================
  DATA.originNotes = DATA.originNotes || {};
  DATA.originNotes['四'] = {
    title: 'なぜ「四」がこの形・意味に？',
    sections: [
      {
        heading: 'もとは横線4本の「亖」',
        body: '甲骨文では、一・二・三と同じように、横線を4本並べた「亖」で数を表していました。線の数が増えると紛らわしく、書き分けも難しい形でした。'
      },
      {
        heading: '同じ音の別字「四」へ',
        body: '春秋戦国期ごろから、同じ音（シ）をもつ別の字「四」を借りて「よつ」に当てるようになり、やがて「亖」は使われなくなって「四」が定着しました。「四」は、口のような枠から息が分かれ出る形（鼻息の象形）を表す字だったとする説が主流です。'
      }
    ]
  };
  DATA.originNotes['年'] = {
    title: 'なぜ「年」がこの形・意味に？',
    sections: [
      {
        heading: '稲穂を背負う人の形「秊」',
        body: '甲骨文の「年」は、実って穂を垂らした稲（禾）を人が背負って運ぶ姿「秊」でした。稲の収穫は年に一度訪れることから、「とし（一年）」を表すようになったとされます。'
      },
      {
        heading: '「禾＋千」という説明',
        body: '漢和辞典では、「禾（意味）＋千（音）」の形声文字として説明されることもあります。字の成り立ちは、収穫の姿からとらえる説と、形声としてとらえる説が併記されます。'
      },
      {
        heading: '今の「年」へ',
        body: 'のちに隷書の時代に書きやすい直線的な形へ整えられ、今の「年」になりました。'
      }
    ]
  };
  DATA.originNotes['学'] = {
    title: 'なぜ「學」から「学」に？',
    sections: [
      {
        heading: '旧字「學」のつくり',
        body: '屋根（冖）の下で、交差した木組み（爻）を両手で扱いながら、子ども（子）が学ぶ姿を表した字です。'
      },
      {
        heading: '新字体「学」へ',
        body: '上部の複雑な形は、のちに「⺍」に省略されました。戦後に定められた当用漢字で、画数を減らした新字体「学」が定着しました。'
      }
    ]
  };
  DATA.originNotes['左'] = {
    title: 'なぜ「左」がこの形・意味に？',
    sections: [
      {
        heading: 'もとは左手だけの形',
        body: '甲骨文の「左」は、左手の形だけで「ひだり」「たすける」を表していました。'
      },
      {
        heading: '「工」の追加と「右」との書き分け',
        body: 'のちに「右（右手＋口）」と区別するため、定規を表す「工」が付け加えられたと考えられています。'
      }
    ]
  };
  delete DATA.originNotes['木'];

  // ============================================================
  // 学 の原形イラスト（新規制作）
  //   本番 GAKU_SVG は「交差した二本の筆」で時代錯誤のため、
  //  甲骨文「學」の骨格（上部に交差する爻、下部に屋根のアーチ）に忠実な
  //   「交差する木組み（爻）＋支える両手＋屋根（冖）の下の子ども（子）」へ描き直す。
  //   パレット: 輪郭 #3a332c / 木組み・屋根 #9e6d43 / 手・子 #f4dec2 / 衣 #4d7ea8
  // ============================================================
  var GAKU_ORIGIN_SVG =
    '<g data-origin-fit="1" stroke-linecap="round" stroke-linejoin="round">' +
      /* 地面 */
      '<path d="M 42 185 C 68 178 132 178 158 185 C 164 187 161 191 152 191 L 48 191 C 39 191 36 187 42 185 Z" fill="#68a365" stroke="#3a332c" stroke-width="4"/>' +
      /* 屋根の下の子ども（子） */
      '<circle cx="100" cy="127" r="4.2" fill="#3a332c"/>' +
      '<circle cx="100" cy="144" r="12.5" fill="#f4dec2" stroke="#3a332c" stroke-width="4.6"/>' +
      '<path d="M 88 140 C 88.5 127 111.5 127 112 140 C 105 134 95 134 88 140 Z" fill="#3a332c" stroke="#3a332c" stroke-width="3"/>' +
      '<circle cx="95.5" cy="145" r="2.1" fill="#3a332c"/>' +
      '<circle cx="104.5" cy="145" r="2.1" fill="#3a332c"/>' +
      '<ellipse cx="90" cy="150" rx="3.4" ry="2.2" fill="#f8b195"/>' +
      '<ellipse cx="110" cy="150" rx="3.4" ry="2.2" fill="#f8b195"/>' +
      '<path d="M 96.5 152.5 C 99 155 101 155 103.5 152.5" fill="none" stroke="#3a332c" stroke-width="2.4"/>' +
      '<path d="M 89 182 C 88 173 89 165 92 158 L 108 158 C 111 165 112 173 111 182 Z" fill="#6f9ec9" stroke="#3a332c" stroke-width="4.2"/>' +
      '<path d="M 100 161 L 100 180" fill="none" stroke="#4d7ea8" stroke-width="2.4"/>' +
      /* 子の両手（上へあげる） */
      '<path d="M 91 163 C 86 160 83 154 82 147" fill="none" stroke="#3a332c" stroke-width="8.5"/>' +
      '<path d="M 91 163 C 86 160 83 154 82 147" fill="none" stroke="#f4dec2" stroke-width="4.8"/>' +
      '<circle cx="82" cy="146" r="4" fill="#f4dec2" stroke="#3a332c" stroke-width="2.6"/>' +
      '<path d="M 109 163 C 114 160 117 154 118 147" fill="none" stroke="#3a332c" stroke-width="8.5"/>' +
      '<path d="M 109 163 C 114 160 117 154 118 147" fill="none" stroke="#f4dec2" stroke-width="4.8"/>' +
      '<circle cx="118" cy="146" r="4" fill="#f4dec2" stroke="#3a332c" stroke-width="2.6"/>' +
      /* 屋根（冖）の骨組み: 甲骨文の下部アーチに沿う ∧ 形の木枠 */
      '<path d="M 100 92 L 148 128 L 146 187 L 132 187 L 134 134 L 100 110 L 66 134 L 68 187 L 54 187 L 52 128 Z" fill="#9e6d43" stroke="#3a332c" stroke-width="5"/>' +
      '<path d="M 100 101 C 112 109 125 119 137 128" fill="none" stroke="#d4ab82" stroke-width="3"/>' +
      '<path d="M 100 101 C 88 109 75 119 63 128" fill="none" stroke="#d4ab82" stroke-width="3"/>' +
      '<path d="M 60.5 140 L 61.5 178" fill="none" stroke="#d4ab82" stroke-width="2.6"/>' +
      '<path d="M 139.5 140 L 138.5 178" fill="none" stroke="#d4ab82" stroke-width="2.6"/>' +
      /* 両手（交差する木組みを左右から支える） */
      '<g transform="translate(62 88) rotate(12)">' +
        '<path d="M -12 15 L 12 15 L 14 31 Q 0 36 -14 31 Z" fill="#4d7ea8" stroke="#3a332c" stroke-width="4"/>' +
        '<path d="M -7 22 L 7 22" fill="none" stroke="#9fc3e0" stroke-width="2.4"/>' +
        '<ellipse cx="0" cy="0" rx="12" ry="15" fill="#f4dec2" stroke="#3a332c" stroke-width="4.4"/>' +
        '<path d="M -7 -11 L -8 -22" fill="none" stroke="#3a332c" stroke-width="9"/>' +
        '<path d="M -7 -11 L -8 -22" fill="none" stroke="#f4dec2" stroke-width="5"/>' +
        '<path d="M -1 -13 L -1 -25" fill="none" stroke="#3a332c" stroke-width="9"/>' +
        '<path d="M -1 -13 L -1 -25" fill="none" stroke="#f4dec2" stroke-width="5"/>' +
        '<path d="M 5 -12 L 6 -23" fill="none" stroke="#3a332c" stroke-width="9"/>' +
        '<path d="M 5 -12 L 6 -23" fill="none" stroke="#f4dec2" stroke-width="5"/>' +
        '<path d="M 10 -2 C 16 -4 19 2 16 8" fill="none" stroke="#3a332c" stroke-width="9"/>' +
        '<path d="M 10 -2 C 16 -4 19 2 16 8" fill="none" stroke="#f4dec2" stroke-width="5"/>' +
        '<path d="M -5 4 C -1 6 3 6 7 4" fill="none" stroke="#d6b692" stroke-width="2.4"/>' +
      '</g>' +
      '<g transform="translate(138 88) scale(-1 1) rotate(12)">' +
        '<path d="M -12 15 L 12 15 L 14 31 Q 0 36 -14 31 Z" fill="#4d7ea8" stroke="#3a332c" stroke-width="4"/>' +
        '<path d="M -7 22 L 7 22" fill="none" stroke="#9fc3e0" stroke-width="2.4"/>' +
        '<ellipse cx="0" cy="0" rx="12" ry="15" fill="#f4dec2" stroke="#3a332c" stroke-width="4.4"/>' +
        '<path d="M -7 -11 L -8 -22" fill="none" stroke="#3a332c" stroke-width="9"/>' +
        '<path d="M -7 -11 L -8 -22" fill="none" stroke="#f4dec2" stroke-width="5"/>' +
        '<path d="M -1 -13 L -1 -25" fill="none" stroke="#3a332c" stroke-width="9"/>' +
        '<path d="M -1 -13 L -1 -25" fill="none" stroke="#f4dec2" stroke-width="5"/>' +
        '<path d="M 5 -12 L 6 -23" fill="none" stroke="#3a332c" stroke-width="9"/>' +
        '<path d="M 5 -12 L 6 -23" fill="none" stroke="#f4dec2" stroke-width="5"/>' +
        '<path d="M 10 -2 C 16 -4 19 2 16 8" fill="none" stroke="#3a332c" stroke-width="9"/>' +
        '<path d="M 10 -2 C 16 -4 19 2 16 8" fill="none" stroke="#f4dec2" stroke-width="5"/>' +
        '<path d="M -5 4 C -1 6 3 6 7 4" fill="none" stroke="#d6b692" stroke-width="2.4"/>' +
      '</g>' +
      /* 交差する木組み（爻）— 甲骨文の X 字骨格に沿う */
      '<path d="M 76 22 C 88 46 106 74 126 95" fill="none" stroke="#3a332c" stroke-width="17"/>' +
      '<path d="M 76 22 C 88 46 106 74 126 95" fill="none" stroke="#9e6d43" stroke-width="11"/>' +
      '<path d="M 72 23 C 83 46 100 72 120 93" fill="none" stroke="#d4ab82" stroke-width="2.6"/>' +
      '<path d="M 124 22 C 112 46 94 74 74 95" fill="none" stroke="#3a332c" stroke-width="17"/>' +
      '<path d="M 124 22 C 112 46 94 74 74 95" fill="none" stroke="#9e6d43" stroke-width="11"/>' +
      '<path d="M 128 23 C 117 46 100 72 80 93" fill="none" stroke="#d4ab82" stroke-width="2.6"/>' +
      '<circle cx="100" cy="59" r="5.6" fill="#d4ab82" stroke="#3a332c" stroke-width="2.6"/>' +
      /* 星のきらめき */
      '<path d="M 37 31.4 L 38.2 34.8 L 41.6 36 L 38.2 37.2 L 37 40.6 L 35.8 37.2 L 32.4 36 L 35.8 34.8 Z" fill="#fdfaf3" stroke="#3a332c" stroke-width="2.2"/>' +
      '<path d="M 163 27.4 L 164.2 30.8 L 167.6 32 L 164.2 33.2 L 163 36.6 L 161.8 33.2 L 158.4 32 L 161.8 30.8 Z" fill="#fdfaf3" stroke="#3a332c" stroke-width="2.2"/>' +
    '</g>';

  // ============================================================
  // メモリ上で本番データを差し替え（本番ファイルは一切変更しない）
  // ============================================================
  Object.keys(MEMOS).forEach(function (ch) {
    var item = findV1(ch);
    if (!item) return;
    item.memo = MEMOS[ch];
    item.memoParts = [{ text: MEMOS[ch] }];
  });

  // 四 の原形イラスト: 4 本の横棒「亖」そのもの（既存 SHI_SVG から装飾の数珠玉を外し、甲骨文「亖」と形を一致させる）
  var SHI_ORIGIN_SVG =
    '<g data-origin-fit="1" stroke-linecap="round" stroke-linejoin="round">' +
      '<path d="M 38 48 C 70 44 128 44 160 46" fill="none" stroke="#3a332c" stroke-width="23"/>' +
      '<path d="M 38 48 C 70 44 128 44 160 46" fill="none" stroke="#d4ab82" stroke-width="14"/>' +
      '<path d="M 38 48 C 70 44 128 44 160 46" fill="none" stroke="#fae39e" stroke-width="3.4"/>' +
      '<path d="M 30 88 C 66 84 136 84 168 86" fill="none" stroke="#3a332c" stroke-width="23"/>' +
      '<path d="M 30 88 C 66 84 136 84 168 86" fill="none" stroke="#d4ab82" stroke-width="14"/>' +
      '<path d="M 30 88 C 66 84 136 84 168 86" fill="none" stroke="#fae39e" stroke-width="3.4"/>' +
      '<path d="M 34 128 C 68 124 134 124 166 126" fill="none" stroke="#3a332c" stroke-width="23"/>' +
      '<path d="M 34 128 C 68 124 134 124 166 126" fill="none" stroke="#d4ab82" stroke-width="14"/>' +
      '<path d="M 34 128 C 68 124 134 124 166 126" fill="none" stroke="#fae39e" stroke-width="3.4"/>' +
      '<path d="M 32 166 C 64 162 130 162 162 164" fill="none" stroke="#3a332c" stroke-width="23"/>' +
      '<path d="M 32 166 C 64 162 130 162 162 164" fill="none" stroke="#d4ab82" stroke-width="14"/>' +
      '<path d="M 32 166 C 64 162 130 162 162 164" fill="none" stroke="#fae39e" stroke-width="3.4"/>' +
      '<path d="M 44 49 C 52 48 60 48 68 48" fill="none" stroke="#9e6d43" stroke-width="2.4"/>' +
      '<path d="M 132 47 C 140 47 146 47 154 48" fill="none" stroke="#9e6d43" stroke-width="2.4"/>' +
      '<path d="M 40 89 C 48 88 56 88 64 88" fill="none" stroke="#9e6d43" stroke-width="2.4"/>' +
      '<path d="M 138 87 C 146 87 152 87 160 88" fill="none" stroke="#9e6d43" stroke-width="2.4"/>' +
      '<path d="M 44 129 C 52 128 60 128 68 128" fill="none" stroke="#9e6d43" stroke-width="2.4"/>' +
      '<path d="M 140 127 C 148 127 154 127 160 128" fill="none" stroke="#9e6d43" stroke-width="2.4"/>' +
      '<path d="M 42 167 C 50 166 58 166 66 166" fill="none" stroke="#9e6d43" stroke-width="2.4"/>' +
      '<path d="M 134 165 C 142 165 148 165 154 166" fill="none" stroke="#9e6d43" stroke-width="2.4"/>' +
      '<path d="M 42 99.8 L 43.1 102.9 L 46.2 104 L 43.1 105.1 L 42 108.2 L 40.9 105.1 L 37.8 104 L 40.9 102.9 Z" fill="#fdfaf3" stroke="#3a332c" stroke-width="2.2"/>' +
      '<path d="M 158 141.8 L 159.1 144.9 L 162.2 146 L 159.1 147.1 L 158 150.2 L 156.9 147.1 L 153.8 146 L 156.9 144.9 Z" fill="#fdfaf3" stroke="#3a332c" stroke-width="2.2"/>' +
    '</g>';
  var shiV2 = findV2('四');
  if (shiV2) shiV2.illustrationSvg = SHI_ORIGIN_SVG;

  // 四: 甲骨文「亖」・小篆「四」のラベル（現行は originalForm が空）
  if (glyphs['四'] && Array.isArray(glyphs['四'].eras)) {
    if (glyphs['四'].eras[0]) glyphs['四'].eras[0].originalForm = '亖';
    if (glyphs['四'].eras[1]) glyphs['四'].eras[1].originalForm = '四';
  }

  // 学: 原形イラストを新規 SVG に差し替え（交差する木組み＋両手＋屋根＋子、筆は描かない）
  var gakuV2 = findV2('学');
  if (gakuV2) {
    gakuV2.illustrationSvg = GAKU_ORIGIN_SVG;
    // 時代錯誤の「交差した筆」ラベルも主流説の「交差する木組み」へ揃える
    gakuV2.components = [
      { glyph: '爻', label: '交差する木組み' },
      { glyph: '子', label: '学ぶ子' }
    ];
  }

  window.APP17_JUMP_MOCK = {
    samples: SAMPLES,
    jumps: JUMPS,
    memos: MEMOS
  };
})();
