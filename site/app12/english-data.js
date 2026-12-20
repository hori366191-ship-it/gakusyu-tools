/*!
 * site/app12/english-data.js — 英語2教材＋ローマ字表の教材データ
 *
 * materials.js / history-data.js より後に読み込み、
 * window.GakusyuPrintExtraMaterials へ教材を push する（app.js が合成する）。
 * 内容はすべて本ファイルで新規に作成したオリジナル（既存教材の流用なし）。
 */
(function (root) {
  'use strict';
  if (!root) return;
  var list = root.GakusyuPrintExtraMaterials = root.GakusyuPrintExtraMaterials || [];
  function pushUnique(mat) {
    for (var i = 0; i < list.length; i += 1) {
      if (list[i] && list[i].id === mat.id) return;
    }
    list.push(mat);
  }

  // 教材1: 人称代名詞の変化表（確認表＋基本練習20問／変化表テスト×2＋羽賀の鬼／解答 の全3ページ）
  var PRONOUN_HEADERS = ['人称・数', '主格（〜は・〜が）', '所有格（〜の）', '目的格（〜を・〜に）', '所有代名詞（〜のもの）'];
  var PRONOUN_PRACTICE_ITEMS = [
    // 主格（6問）
    { no: '(1)', before: '', hint: '私は', after: ' am a student.', answer: 'I' },
    { no: '(2)', before: '', hint: 'あなたは', after: ' are a good singer.', answer: 'You' },
    { no: '(3)', before: '', hint: '彼は', after: ' plays soccer on Sundays.', answer: 'He' },
    { no: '(4)', before: '', hint: '彼女は', after: ' likes English songs.', answer: 'She' },
    { no: '(5)', before: '', hint: 'それは', after: ' is a small bird.', answer: 'It' },
    { no: '(6)', before: '', hint: '彼らは', after: ' live near the station.', answer: 'They' },
    // 所有格（6問）
    { no: '(7)', before: '', hint: '私の', after: ' notebook is blue.', answer: 'My' },
    { no: '(8)', before: '', hint: 'あなたの', after: ' chair is here.', answer: 'Your' },
    { no: '(9)', before: '', hint: '彼の', after: ' bicycle is red.', answer: 'His' },
    { no: '(10)', before: '', hint: '彼女の', after: ' dog runs fast.', answer: 'Her' },
    { no: '(11)', before: '', hint: 'それの', after: ' color is white.', answer: 'Its' },
    { no: '(12)', before: '', hint: '私たちの', after: ' classroom is bright.', answer: 'Our' },
    // 目的格・動詞の後ろ（2問）
    { no: '(13)', before: 'Please help ', hint: '私を', after: ' after school.', answer: 'me' },
    { no: '(14)', before: 'Our teacher helps ', hint: '私たちを', after: ' after class.', answer: 'us' },
    // 目的格・前置詞の後ろ（3問）
    { no: '(15)', before: 'Please give this to ', hint: '彼らに', after: '.', answer: 'them' },
    { no: '(16)', before: 'Ken goes to school with ', hint: '彼女と', after: '.', answer: 'her' },
    { no: '(17)', before: 'Look at ', hint: '彼を', after: ' in that photo.', answer: 'him' },
    // 所有代名詞（3問）
    { no: '(18)', before: 'This book is ', hint: 'あなたのもの', after: '.', answer: 'yours' },
    { no: '(19)', before: 'That cap is ', hint: '彼のもの', after: '.', answer: 'his' },
    { no: '(20)', before: 'This blue pen is ', hint: '私のもの', after: '.', answer: 'mine' }
  ];

  var PRONOUNS = {
    id: 'pronouns',
    slug: 'pronouns',
    title: '人称代名詞の変化表',
    subject: 'english',
    pages: [
      {
        id: 'pronoun-guide',
        kind: 'pronoun-guide',
        caption: '確認表と基本練習',
        headers: PRONOUN_HEADERS,
        rows: [
          { group: '単数', label: '1人称（私）', forms: [{ word: 'I', kana: 'アイ', ja: '私は・が' }, { word: 'my', kana: 'マイ', ja: '私の' }, { word: 'me', kana: 'ミー', ja: '私を・に' }, { word: 'mine', kana: 'マイン', ja: '私のもの' }] },
          { group: '単数', label: '2人称（あなた）', forms: [{ word: 'you', kana: 'ユー', ja: 'あなたは・が' }, { word: 'your', kana: 'ユア', ja: 'あなたの' }, { word: 'you', kana: 'ユー', ja: 'あなたを・に' }, { word: 'yours', kana: 'ユアズ', ja: 'あなたのもの' }] },
          { group: '単数', label: '3人称（男）', forms: [{ word: 'he', kana: 'ヒー', ja: '彼は・が' }, { word: 'his', kana: 'ヒズ', ja: '彼の' }, { word: 'him', kana: 'ヒム', ja: '彼を・に' }, { word: 'his', kana: 'ヒズ', ja: '彼のもの' }] },
          { group: '単数', label: '3人称（女）', forms: [{ word: 'she', kana: 'シー', ja: '彼女は・が' }, { word: 'her', kana: 'ハー', ja: '彼女の' }, { word: 'her', kana: 'ハー', ja: '彼女を・に' }, { word: 'hers', kana: 'ハーズ', ja: '彼女のもの' }] },
          { group: '単数', label: '3人称（物）', forms: [{ word: 'it', kana: 'イット', ja: 'それは・が' }, { word: 'its', kana: 'イッツ', ja: 'それの' }, { word: 'it', kana: 'イット', ja: 'それを・に' }, { word: '—', kana: '', ja: 'なし' }] },
          { group: '複数', label: '1人称（私たち）', forms: [{ word: 'we', kana: 'ウィー', ja: '私たちは・が' }, { word: 'our', kana: 'アワ', ja: '私たちの' }, { word: 'us', kana: 'アス', ja: '私たちを・に' }, { word: 'ours', kana: 'アワズ', ja: '私たちのもの' }] },
          { group: '複数', label: '2人称（あなたたち）', forms: [{ word: 'you', kana: 'ユー', ja: 'あなたたちは・が' }, { word: 'your', kana: 'ユア', ja: 'あなたたちの' }, { word: 'you', kana: 'ユー', ja: 'あなたたちを・に' }, { word: 'yours', kana: 'ユアズ', ja: 'あなたたちのもの' }] },
          { group: '複数', label: '3人称（彼ら）', forms: [{ word: 'they', kana: 'ゼイ', ja: '彼らは・が' }, { word: 'their', kana: 'ゼア', ja: '彼らの' }, { word: 'them', kana: 'ゼム', ja: '彼らを・に' }, { word: 'theirs', kana: 'ゼアズ', ja: '彼らのもの' }] }
        ],
        note: '※ 所有格は必ず名詞の前に置く（例：my pen）。目的格は動詞や前置詞（to / with / at など）の後ろに置く。所有代名詞は「所有格＋名詞」を1語で表す（例：mine = my pen）。',
        practice: {
          title: '基本練習：日本語に合う人称代名詞を書こう',
          cols: 2,
          items: PRONOUN_PRACTICE_ITEMS
        }
      },
      {
        id: 'pronoun-quiz',
        kind: 'quiz-sheet',
        caption: '変化表 確認テスト',
        lead: '1ページ目の表を見ずに、変化表を2回練習しよう。',
        sections: [
          {
            title: '1. カタカナの読みをヒントに、人称代名詞の変化表を完成させなさい。',
            kind: 'table',
            compact: true,
            headers: PRONOUN_HEADERS,
            rows: [
              { label: '1人称 単数（私）', cells: [{ hint: 'アイ' }, { hint: 'マイ' }, { hint: 'ミー' }, { hint: 'マイン' }] },
              { label: '2人称 単数（あなた）', cells: [{ hint: 'ユー' }, { hint: 'ユア' }, { hint: 'ユー' }, { hint: 'ユアズ' }] },
              { label: '3人称 単数（彼）', cells: [{ hint: 'ヒー' }, { hint: 'ヒズ' }, { hint: 'ヒム' }, { hint: 'ヒズ' }] },
              { label: '3人称 単数（彼女）', cells: [{ hint: 'シー' }, { hint: 'ハー' }, { hint: 'ハー' }, { hint: 'ハーズ' }] },
              { label: '3人称 単数（それ）', cells: [{ hint: 'イット' }, { hint: 'イッツ' }, { hint: 'イット' }, { dash: true }] },
              { label: '1人称 複数（私たち）', cells: [{ hint: 'ウィー' }, { hint: 'アワ' }, { hint: 'アス' }, { hint: 'アワズ' }] },
              { label: '2人称 複数（あなたたち）', cells: [{ hint: 'ユー' }, { hint: 'ユア' }, { hint: 'ユー' }, { hint: 'ユアズ' }] },
              { label: '3人称 複数（彼ら）', cells: [{ hint: 'ゼイ' }, { hint: 'ゼア' }, { hint: 'ゼム' }, { hint: 'ゼアズ' }] }
            ]
          },
          {
            title: '2. ヒントなしで、人称代名詞の変化表を完成させなさい。',
            kind: 'table',
            compact: true,
            headers: PRONOUN_HEADERS,
            rows: [
              { label: '1人称 単数（私）', cells: ['', '', '', ''] },
              { label: '2人称 単数（あなた）', cells: ['', '', '', ''] },
              { label: '3人称 単数（彼）', cells: ['', '', '', ''] },
              { label: '3人称 単数（彼女）', cells: ['', '', '', ''] },
              { label: '3人称 単数（それ）', cells: ['', '', '', { dash: true }] },
              { label: '1人称 複数（私たち）', cells: ['', '', '', ''] },
              { label: '2人称 複数（あなたたち）', cells: ['', '', '', ''] },
              { label: '3人称 複数（彼ら）', cells: ['', '', '', ''] }
            ]
          },
          {
            kind: 'haga-oni',
            caption: '羽賀の鬼',
            speech: 'これは俺のものだ！'
          }
        ]
      },
      {
        id: 'pronoun-ans',
        kind: 'answer-sheet',
        answer: true,
        caption: '解答',
        sections: [
          {
            title: '基本練習 解答（1ページ目）',
            kind: 'fill',
            columns: 2,
            rows: PRONOUN_PRACTICE_ITEMS
          },
          {
            title: '変化表 確認テスト 解答（2ページ目）',
            kind: 'table',
            compact: true,
            headers: PRONOUN_HEADERS,
            rows: [
              { label: '1人称 単数（私）', cells: [{ value: 'I', kana: 'アイ' }, { value: 'my', kana: 'マイ' }, { value: 'me', kana: 'ミー' }, { value: 'mine', kana: 'マイン' }] },
              { label: '2人称 単数（あなた）', cells: [{ value: 'you', kana: 'ユー' }, { value: 'your', kana: 'ユア' }, { value: 'you', kana: 'ユー' }, { value: 'yours', kana: 'ユアズ' }] },
              { label: '3人称 単数（彼）', cells: [{ value: 'he', kana: 'ヒー' }, { value: 'his', kana: 'ヒズ' }, { value: 'him', kana: 'ヒム' }, { value: 'his', kana: 'ヒズ' }] },
              { label: '3人称 単数（彼女）', cells: [{ value: 'she', kana: 'シー' }, { value: 'her', kana: 'ハー' }, { value: 'her', kana: 'ハー' }, { value: 'hers', kana: 'ハーズ' }] },
              { label: '3人称 単数（それ）', cells: [{ value: 'it', kana: 'イット' }, { value: 'its', kana: 'イッツ' }, { value: 'it', kana: 'イット' }, { dash: true }] },
              { label: '1人称 複数（私たち）', cells: [{ value: 'we', kana: 'ウィー' }, { value: 'our', kana: 'アワ' }, { value: 'us', kana: 'アス' }, { value: 'ours', kana: 'アワズ' }] },
              { label: '2人称 複数（あなたたち）', cells: [{ value: 'you', kana: 'ユー' }, { value: 'your', kana: 'ユア' }, { value: 'you', kana: 'ユー' }, { value: 'yours', kana: 'ユアズ' }] },
              { label: '3人称 複数（彼ら）', cells: [{ value: 'they', kana: 'ゼイ' }, { value: 'their', kana: 'ゼア' }, { value: 'them', kana: 'ゼム' }, { value: 'theirs', kana: 'ゼアズ' }] }
            ]
          }
        ]
      }
    ]
  };

  // 教材2: 英語の数・曜日・月・季節（まとめ一覧／確認テスト／解答 の全3ページ・同一項目・同一順序）
  var CALNUM_SECTIONS = [
    {
      title: '1. 曜日・季節',
      cols: 4,
      items: [
        { ja: '日曜日', en: 'Sunday', sub: 'Sun.' },
        { ja: '月曜日', en: 'Monday', sub: 'Mon.' },
        { ja: '火曜日', en: 'Tuesday', sub: 'Tue.' },
        { ja: '水曜日', en: 'Wednesday', sub: 'Wed.' },
        { ja: '木曜日', en: 'Thursday', sub: 'Thu.' },
        { ja: '金曜日', en: 'Friday', sub: 'Fri.' },
        { ja: '土曜日', en: 'Saturday', sub: 'Sat.' },
        { ja: '春', en: 'spring', newRow: true },
        { ja: '夏', en: 'summer' },
        { ja: '秋', en: 'autumn', sub: 'fall ともいう' },
        { ja: '冬', en: 'winter' }
      ]
    },
    {
      title: '2. 月（1月〜12月）',
      cols: 3,
      items: [
        { ja: '1月', en: 'January', sub: 'Jan.' },
        { ja: '2月', en: 'February', sub: 'Feb.' },
        { ja: '3月', en: 'March', sub: 'Mar.' },
        { ja: '4月', en: 'April', sub: 'Apr.' },
        { ja: '5月', en: 'May' },
        { ja: '6月', en: 'June' },
        { ja: '7月', en: 'July' },
        { ja: '8月', en: 'August', sub: 'Aug.' },
        { ja: '9月', en: 'September', sub: 'Sep.' },
        { ja: '10月', en: 'October', sub: 'Oct.' },
        { ja: '11月', en: 'November', sub: 'Nov.' },
        { ja: '12月', en: 'December', sub: 'Dec.' }
      ]
    },
    {
      title: '3. 数字（基数）',
      cols: 5,
      items: [
        { ja: '1', en: 'one' },
        { ja: '2', en: 'two' },
        { ja: '3', en: 'three' },
        { ja: '4', en: 'four', tip: 'forty には u がない' },
        { ja: '5', en: 'five' },
        { ja: '6', en: 'six' },
        { ja: '7', en: 'seven' },
        { ja: '8', en: 'eight', tip: 'eighteen / eighty は eight が基本' },
        { ja: '9', en: 'nine' },
        { ja: '10', en: 'ten' },
        { ja: '11', en: 'eleven' },
        { ja: '12', en: 'twelve' },
        { ja: '13', en: 'thirteen' },
        { ja: '14', en: 'fourteen' },
        { ja: '15', en: 'fifteen', tip: 'five の ve のつづりに注意' },
        { ja: '16', en: 'sixteen' },
        { ja: '17', en: 'seventeen' },
        { ja: '18', en: 'eighteen', tip: 'eight の t を保つ' },
        { ja: '19', en: 'nineteen' },
        { ja: '20', en: 'twenty', tip: 'two とは別形' },
        { ja: '21', en: 'twenty-one' },
        { ja: '30', en: 'thirty' },
        { ja: '40', en: 'forty', tip: 'four と違い u がない' },
        { ja: '50', en: 'fifty', tip: 'fifteen と見分けに注意' },
        { ja: '60', en: 'sixty' },
        { ja: '70', en: 'seventy' },
        { ja: '80', en: 'eighty', tip: 'eight + y' },
        { ja: '90', en: 'ninety' },
        { ja: '100', en: 'one hundred', tip: 'hundred の前に数を置く' }
      ]
    },
    {
      title: '4. 序数（日付・順番）',
      cols: 4,
      items: [
        { ja: '1番目', en: 'first', sub: '1st' },
        { ja: '2番目', en: 'second', sub: '2nd' },
        { ja: '3番目', en: 'third', sub: '3rd' },
        { ja: '4番目', en: 'fourth', sub: '4th' },
        { ja: '5番目', en: 'fifth', sub: '5th', tip: 'five → fifth' },
        { ja: '6番目', en: 'sixth', sub: '6th' },
        { ja: '7番目', en: 'seventh', sub: '7th' },
        { ja: '8番目', en: 'eighth', sub: '8th' },
        { ja: '9番目', en: 'ninth', sub: '9th', tip: 'nine の e が消える' },
        { ja: '10番目', en: 'tenth', sub: '10th' },
        { ja: '11番目', en: 'eleventh', sub: '11th' },
        { ja: '12番目', en: 'twelfth', sub: '12th', tip: 'twelve → twelfth' },
        { ja: '13番目', en: 'thirteenth', sub: '13th' },
        { ja: '14番目', en: 'fourteenth', sub: '14th' },
        { ja: '15番目', en: 'fifteenth', sub: '15th' },
        { ja: '20番目', en: 'twentieth', sub: '20th' },
        { ja: '21番目', en: 'twenty-first', sub: '21st' },
        { ja: '22番目', en: 'twenty-second', sub: '22nd' },
        { ja: '23番目', en: 'twenty-third', sub: '23rd' },
        { ja: '30番目', en: 'thirtieth', sub: '30th' },
        { ja: '31番目', en: 'thirty-first', sub: '31st' }
      ]
    }
  ];

  var CALENDAR_NUMBERS = {
    id: 'calendar-numbers',
    slug: 'calendar-numbers',
    title: '英語の数・曜日・月・季節',
    subject: 'english',
    pages: [
      {
        id: 'calnum-guide',
        kind: 'english-vocab-guide',
        mode: 'guide',
        caption: 'まとめ一覧',
        sections: CALNUM_SECTIONS
      },
      {
        id: 'calnum-quiz',
        kind: 'english-vocab-guide',
        mode: 'quiz',
        caption: '確認テスト',
        lead: '次の日本語・数字に対応する英語をつづりなさい。',
        sections: CALNUM_SECTIONS
      }
    ]
  };

  // 教材3: ローマ字表（P1: ヘボン式基本・訓令式併記まとめ／P2: 表丸ごと書き取り練習）
  var ROMAJI_VOWELS = [
    { kana: 'あ', upper: 'A', lower: 'a' },
    { kana: 'い', upper: 'I', lower: 'i' },
    { kana: 'う', upper: 'U', lower: 'u' },
    { kana: 'え', upper: 'E', lower: 'e' },
    { kana: 'お', upper: 'O', lower: 'o' }
  ];
  var ROMAJI_ROWS = [
          {
            label: 'あ', upper: 'A', lower: 'a',
            main: [
              { kana: 'あ', hepburn: 'a' },
              { kana: 'い', hepburn: 'i' },
              { kana: 'う', hepburn: 'u' },
              { kana: 'え', hepburn: 'e' },
              { kana: 'お', hepburn: 'o' }
            ],
            yoon: []
          },
          {
            label: 'か', upper: 'K', lower: 'k',
            main: [
              { kana: 'か', hepburn: 'ka' },
              { kana: 'き', hepburn: 'ki' },
              { kana: 'く', hepburn: 'ku' },
              { kana: 'け', hepburn: 'ke' },
              { kana: 'こ', hepburn: 'ko' }
            ],
            yoon: [
              { kana: 'きゃ', hepburn: 'kya' },
              { kana: 'きゅ', hepburn: 'kyu' },
              { kana: 'きょ', hepburn: 'kyo' }
            ]
          },
          {
            label: 'さ', upper: 'S', lower: 's',
            main: [
              { kana: 'さ', hepburn: 'sa' },
              { kana: 'し', hepburn: 'shi', kunrei: 'si' },
              { kana: 'す', hepburn: 'su' },
              { kana: 'せ', hepburn: 'se' },
              { kana: 'そ', hepburn: 'so' }
            ],
            yoon: [
              { kana: 'しゃ', hepburn: 'sha', kunrei: 'sya' },
              { kana: 'しゅ', hepburn: 'shu', kunrei: 'syu' },
              { kana: 'しょ', hepburn: 'sho', kunrei: 'syo' }
            ]
          },
          {
            label: 'た', upper: 'T', lower: 't',
            main: [
              { kana: 'た', hepburn: 'ta' },
              { kana: 'ち', hepburn: 'chi', kunrei: 'ti' },
              { kana: 'つ', hepburn: 'tsu', kunrei: 'tu' },
              { kana: 'て', hepburn: 'te' },
              { kana: 'と', hepburn: 'to' }
            ],
            yoon: [
              { kana: 'ちゃ', hepburn: 'cha', kunrei: 'tya' },
              { kana: 'ちゅ', hepburn: 'chu', kunrei: 'tyu' },
              { kana: 'ちょ', hepburn: 'cho', kunrei: 'tyo' }
            ]
          },
          {
            label: 'な', upper: 'N', lower: 'n',
            main: [
              { kana: 'な', hepburn: 'na' },
              { kana: 'に', hepburn: 'ni' },
              { kana: 'ぬ', hepburn: 'nu' },
              { kana: 'ね', hepburn: 'ne' },
              { kana: 'の', hepburn: 'no' }
            ],
            yoon: [
              { kana: 'にゃ', hepburn: 'nya' },
              { kana: 'にゅ', hepburn: 'nyu' },
              { kana: 'にょ', hepburn: 'nyo' }
            ]
          },
          {
            label: 'は', upper: 'H', lower: 'h',
            main: [
              { kana: 'は', hepburn: 'ha' },
              { kana: 'ひ', hepburn: 'hi' },
              { kana: 'ふ', hepburn: 'fu', kunrei: 'hu' },
              { kana: 'へ', hepburn: 'he' },
              { kana: 'ほ', hepburn: 'ho' }
            ],
            yoon: [
              { kana: 'ひゃ', hepburn: 'hya' },
              { kana: 'ひゅ', hepburn: 'hyu' },
              { kana: 'ひょ', hepburn: 'hyo' }
            ]
          },
          {
            label: 'ま', upper: 'M', lower: 'm',
            main: [
              { kana: 'ま', hepburn: 'ma' },
              { kana: 'み', hepburn: 'mi' },
              { kana: 'む', hepburn: 'mu' },
              { kana: 'め', hepburn: 'me' },
              { kana: 'も', hepburn: 'mo' }
            ],
            yoon: [
              { kana: 'みゃ', hepburn: 'mya' },
              { kana: 'みゅ', hepburn: 'myu' },
              { kana: 'みょ', hepburn: 'myo' }
            ]
          },
          {
            label: 'や', upper: 'Y', lower: 'y',
            main: [
              { kana: 'や', hepburn: 'ya' },
              null,
              { kana: 'ゆ', hepburn: 'yu' },
              null,
              { kana: 'よ', hepburn: 'yo' }
            ],
            yoon: []
          },
          {
            label: 'ら', upper: 'R', lower: 'r',
            main: [
              { kana: 'ら', hepburn: 'ra' },
              { kana: 'り', hepburn: 'ri' },
              { kana: 'る', hepburn: 'ru' },
              { kana: 'れ', hepburn: 're' },
              { kana: 'ろ', hepburn: 'ro' }
            ],
            yoon: [
              { kana: 'りゃ', hepburn: 'rya' },
              { kana: 'りゅ', hepburn: 'ryu' },
              { kana: 'りょ', hepburn: 'ryo' }
            ]
          },
          {
            label: 'わ', upper: 'W', lower: 'w',
            main: [
              { kana: 'わ', hepburn: 'wa' },
              null,
              null,
              null,
              { kana: 'を', hepburn: 'o', kunrei: 'wo' }
            ],
            yoon: []
          },
          {
            label: 'ん', upper: 'N', lower: 'n',
            main: [
              null,
              null,
              { kana: 'ん', hepburn: 'n' },
              null,
              null
            ],
            yoon: []
          },
          {
            label: 'が', upper: 'G', lower: 'g',
            main: [
              { kana: 'が', hepburn: 'ga' },
              { kana: 'ぎ', hepburn: 'gi' },
              { kana: 'ぐ', hepburn: 'gu' },
              { kana: 'げ', hepburn: 'ge' },
              { kana: 'ご', hepburn: 'go' }
            ],
            yoon: [
              { kana: 'ぎゃ', hepburn: 'gya' },
              { kana: 'ぎゅ', hepburn: 'gyu' },
              { kana: 'ぎょ', hepburn: 'gyo' }
            ]
          },
          {
            label: 'ざ', upper: 'Z', lower: 'z',
            main: [
              { kana: 'ざ', hepburn: 'za' },
              { kana: 'じ', hepburn: 'ji', kunrei: 'zi' },
              { kana: 'ず', hepburn: 'zu' },
              { kana: 'ぜ', hepburn: 'ze' },
              { kana: 'ぞ', hepburn: 'zo' }
            ],
            yoon: [
              { kana: 'じゃ', hepburn: 'ja', kunrei: 'zya' },
              { kana: 'じゅ', hepburn: 'ju', kunrei: 'zyu' },
              { kana: 'じょ', hepburn: 'jo', kunrei: 'zyo' }
            ]
          },
          {
            label: 'だ', upper: 'D', lower: 'd',
            main: [
              { kana: 'だ', hepburn: 'da' },
              { kana: 'ぢ', hepburn: 'ji', kunrei: 'zi/di' },
              { kana: 'づ', hepburn: 'zu', kunrei: 'du' },
              { kana: 'で', hepburn: 'de' },
              { kana: 'ど', hepburn: 'do' }
            ],
            yoon: [
              { kana: 'ぢゃ', hepburn: 'ja', kunrei: 'zya' },
              { kana: 'ぢゅ', hepburn: 'ju', kunrei: 'zyu' },
              { kana: 'ぢょ', hepburn: 'jo', kunrei: 'zyo' }
            ]
          },
          {
            label: 'ば', upper: 'B', lower: 'b',
            main: [
              { kana: 'ば', hepburn: 'ba' },
              { kana: 'び', hepburn: 'bi' },
              { kana: 'ぶ', hepburn: 'bu' },
              { kana: 'べ', hepburn: 'be' },
              { kana: 'ぼ', hepburn: 'bo' }
            ],
            yoon: [
              { kana: 'びゃ', hepburn: 'bya' },
              { kana: 'びゅ', hepburn: 'byu' },
              { kana: 'びょ', hepburn: 'byo' }
            ]
          },
          {
            label: 'ぱ', upper: 'P', lower: 'p',
            main: [
              { kana: 'ぱ', hepburn: 'pa' },
              { kana: 'ぴ', hepburn: 'pi' },
              { kana: 'ぷ', hepburn: 'pu' },
              { kana: 'ぺ', hepburn: 'pe' },
              { kana: 'ぽ', hepburn: 'po' }
            ],
            yoon: [
              { kana: 'ぴゃ', hepburn: 'pya' },
              { kana: 'ぴゅ', hepburn: 'pyu' },
              { kana: 'ぴょ', hepburn: 'pyo' }
            ]
          }
  ];
  var ROMAJI_TABLE = {
    id: 'romaji-table',
    slug: 'romaji-table',
    title: 'ローマ字表',
    subject: 'basic',
    pages: [
      {
        id: 'romaji-main',
        kind: 'romaji-table',
        mode: 'guide',
        caption: 'ヘボン式（訓令式併記）',
        note: 'ヘボン式を基本とし、訓令式が異なるものは（　）内に示しています。',
        vowels: ROMAJI_VOWELS,
        rows: ROMAJI_ROWS,
        rules: [
          {
            title: '長音（のばす音）',
            text: '母音をのばして書く。パスポート表記などでは ^ や ¯ の長音記号を省くことが多い。',
            example: 'おかあさん → okāsan'
          },
          {
            title: '促音（小さい「っ」）',
            text: '次の子音を重ねる。ch の前は t になる。',
            example: 'きって → kitte／まっちゃ → matcha'
          },
          {
            title: '撥音（「ん」）',
            text: '基本は n。母音や y の前は n\' で区切る。',
            example: 'しんいち → shin\'ichi'
          }
        ]
      },
      {
        id: 'romaji-practice',
        kind: 'romaji-table',
        mode: 'practice',
        caption: '書き取り練習',
        note: 'ひらがなに合うローマ字（ヘボン式）を書きましょう。',
        vowels: ROMAJI_VOWELS,
        rows: ROMAJI_ROWS,
        rules: []
      }
    ]
  };

  // 教材4: 高校英語 助動詞のまとめ（A4縦 2ページ・両面印刷・白黒モノクロ・解説のみ・統一3列暗記表）
  var MV_HEADERS = ['助動詞・表現', '意味・ポイント', '例文'];
  var MODAL_VERBS = {
    id: 'modal-verbs',
    slug: 'modal-verbs',
    title: '高校英語 助動詞のまとめ',
    subject: 'english',
    duplex: true,
    pages: [
      {
        id: 'modal-verbs-p1',
        kind: 'modal-verbs-guide',
        caption: '基本の助動詞（can / may / must / will）',
        headers: MV_HEADERS,
        groups: [
          {
            no: '1',
            title: 'can / could',
            branches: [
              {
                label: '基本',
                kind: 'basic',
                rows: [
                  {
                    expr: 'can',
                    sub: '[= be able to]',
                    tag: '能力',
                    meaning: '〜できる',
                    note: '過去1回の達成は `was/were able to`',
                    example: 'She **can** speak three languages. / He **was able to** pass.'
                  },
                  {
                    expr: 'Can I / Could you ...?',
                    tag: '許可・依頼',
                    meaning: '〜してもよい／〜してくれますか',
                    note: '`Could` は丁寧',
                    example: '**Could you** open the window?'
                  },
                  {
                    expr: 'can',
                    tag: '可能性',
                    meaning: '〜しうる、〜ということもある',
                    example: 'Accidents **can** happen to anyone.'
                  },
                  {
                    expr: 'cannot / can\'t',
                    tag: '否定の確信',
                    meaning: '〜のはずがない',
                    example: 'That rumor **can\'t** be true.'
                  }
                ]
              },
              {
                label: '慣用',
                kind: 'idiom',
                rows: [
                  {
                    expr: 'cannot help -ing / cannot but V',
                    meaning: '〜せずにはいられない、〜せざるを得ない',
                    example: 'I **couldn\'t help laughing**.'
                  },
                  {
                    expr: 'cannot ... too 〜',
                    meaning: 'いくら〜しても、しすぎることはない',
                    example: 'You **cannot** be **too** careful when driving.'
                  }
                ]
              }
            ]
          },
          {
            no: '2',
            title: 'may / might',
            branches: [
              {
                label: '基本',
                kind: 'basic',
                rows: [
                  {
                    expr: 'may / might',
                    tag: '推量',
                    meaning: '〜かもしれない',
                    note: '`might` は可能性がより低い',
                    example: 'It **may [might]** rain this afternoon.'
                  },
                  {
                    expr: 'May I ...?',
                    tag: '許可',
                    meaning: '〜してもよい',
                    note: '丁寧',
                    example: '**May I** use your pen?'
                  }
                ]
              },
              {
                label: '慣用',
                kind: 'idiom',
                rows: [
                  {
                    expr: 'may well V',
                    meaning: '〜するのももっともだ／おそらく〜だろう',
                    example: 'You **may well** be proud of your son.'
                  },
                  {
                    expr: 'may [might] as well V',
                    meaning: '〜したほうがよい、どうせなら〜してもよい',
                    example: 'We **may as well** start now.'
                  },
                  {
                    expr: 'may as well A as B',
                    meaning: 'BするくらいならAするほうがましだ',
                    example: 'You **may as well** throw money away **as** buy that.'
                  }
                ]
              }
            ]
          },
          {
            no: '3',
            title: 'must',
            titleSub: '（＋ have to）',
            branches: [
              {
                label: '基本',
                kind: 'basic',
                rows: [
                  {
                    expr: 'must [= have to V]',
                    sub: '（過去 had to V）',
                    tag: '義務・必要',
                    meaning: '〜しなければならない',
                    note: '`must`＝主観／`have to`＝外的規則',
                    example: 'I **must** study harder. / We **have to** wear a uniform.'
                  },
                  {
                    expr: 'must',
                    tag: '強い確信',
                    meaning: '〜にちがいない',
                    note: '否定は `cannot`「〜のはずがない」',
                    example: 'He **must** be tired after the long trip.'
                  }
                ]
              },
              {
                label: '否定対比',
                kind: 'contrast',
                rows: [
                  {
                    expr: 'must not V',
                    tag: '禁止',
                    meaning: '〜してはならない',
                    example: 'You **must not** enter this room.'
                  },
                  {
                    expr: 'don\'t have to V / need not V',
                    tag: '不必要',
                    meaning: '〜する必要はない',
                    example: 'You **don\'t have to** hurry.'
                  }
                ]
              }
            ]
          },
          {
            no: '4',
            title: 'will / would',
            branches: [
              {
                label: '基本',
                kind: 'basic',
                rows: [
                  {
                    expr: 'will / would',
                    tag: '未来・推量',
                    meaning: '〜だろう',
                    note: '`would` は控えめな推量',
                    example: 'It **will** be sunny tomorrow.'
                  },
                  {
                    expr: 'will / won\'t',
                    sub: '（過去 wouldn\'t）',
                    tag: '意志・拒絶',
                    meaning: '〜するつもりだ／どうしても〜しない［しなかった］',
                    example: 'The door **won\'t** open.'
                  },
                  {
                    expr: 'Will / Would you ...?',
                    tag: '依頼',
                    meaning: '〜してくれますか',
                    note: '`Would` は丁寧',
                    example: '**Would you** help me with this?'
                  },
                  {
                    expr: 'will / would',
                    tag: '習性・過去の習慣',
                    meaning: 'よく〜する／昔よく〜した',
                    note: '`would` は状態不可',
                    example: 'He **would** often sit on this bench.'
                  }
                ]
              },
              {
                label: '慣用',
                kind: 'idiom',
                rows: [
                  {
                    expr: 'would like to V / Would you like ...?',
                    meaning: '〜したい／〜はいかがですか',
                    example: 'I\'**d like to** visit Kyoto someday.'
                  },
                  {
                    expr: 'would rather A (than B)',
                    meaning: '（Bするより）むしろAしたい',
                    note: '否定：`would rather not V`',
                    example: 'I **would rather** stay home **than** go out.'
                  }
                ]
              }
            ]
          }
        ]
      },
      {
        id: 'modal-verbs-p2',
        kind: 'modal-verbs-guide',
        caption: '基本の助動詞（shall・should）・準助動詞・助動詞＋完了形',
        headers: MV_HEADERS,
        groups: [
          {
            no: '5',
            title: 'shall / should',
            titleSub: '（＋ ought to）',
            branches: [
              {
                label: '基本',
                kind: 'basic',
                rows: [
                  {
                    expr: 'Shall I / Shall we ...?',
                    tag: '提案・申し出',
                    meaning: '〜しましょうか／〜しませんか',
                    example: '**Shall I** carry your bag?'
                  },
                  {
                    expr: 'should / ought to V',
                    tag: '義務・助言',
                    meaning: '〜すべきだ',
                    note: '否定：`ought not to V`',
                    example: 'You **should [ought to]** see a doctor.'
                  },
                  {
                    expr: 'should / ought to V',
                    tag: '当然の推量',
                    meaning: '〜のはずだ',
                    example: 'He **should** arrive here by noon.'
                  }
                ]
              },
              {
                label: 'that節',
                kind: 'idiom',
                rows: [
                  {
                    expr: 'suggest / insist 等 + that S (should) V',
                    tag: '提案・要求・必要',
                    meaning: '`that` 節中は `(should) + 原形`',
                    example: 'She **suggested that** we **(should) start** early.'
                  },
                  {
                    expr: 'It is strange / natural that S should V',
                    tag: '感情・判断の理由',
                    meaning: '〜するとは',
                    note: '驚きの `should`',
                    example: 'It is **strange that** he **should** say so.'
                  }
                ]
              }
            ]
          },
          {
            sectionBanner: { no: '6', title: '準助動詞・助動詞相当表現' },
            title: 'used to V',
            subGroup: true,
            branches: [
              {
                label: '基本',
                kind: 'basic',
                rows: [
                  {
                    expr: 'used to V',
                    tag: '過去の習慣・状態',
                    meaning: '以前はよく〜した／以前は〜だった',
                    note: '`would` は状態不可',
                    example: 'There **used to** be a big tree here.'
                  }
                ]
              },
              {
                label: '混同注意',
                kind: 'contrast',
                rows: [
                  {
                    expr: 'be / get used to -ing・名詞',
                    meaning: '〜に慣れている／〜に慣れる',
                    example: 'I **am used to getting** up early.'
                  }
                ]
              }
            ]
          },
          {
            title: 'had better V',
            subGroup: true,
            branches: [
              {
                label: '基本',
                kind: 'basic',
                rows: [
                  {
                    expr: 'had better V',
                    tag: '強い忠告・警告',
                    meaning: '〜したほうがよい',
                    note: 'しないとまずい',
                    example: 'You **had better** leave early.'
                  }
                ]
              },
              {
                label: '否定',
                kind: 'contrast',
                rows: [
                  {
                    expr: 'had better not V',
                    meaning: '〜しないほうがよい',
                    note: '`not` は `better` の後ろ',
                    example: 'You **had better not** go out alone at night.'
                  }
                ]
              }
            ]
          },
          {
            title: 'need',
            titleSub: '（助動詞）',
            subGroup: true,
            branches: [
              {
                label: '基本',
                kind: 'basic',
                rows: [
                  {
                    expr: 'need not V / Need S V?',
                    tag: '不必要',
                    meaning: '〜する必要はない',
                    note: '＝ `don\'t need to V`',
                    example: 'You **need not** worry about it.'
                  }
                ]
              }
            ]
          }
        ],
        standalone: {
          no: '7',
          title: '助動詞 ＋ 完了形（have p.p.）',
          subtitle: '過去への推量・後悔',
          rows: [
            {
              expr: 'must have p.p.',
              tag: '過去の強い確信',
              meaning: '〜したにちがいない',
              example: 'It **must have rained** last night.'
            },
            {
              expr: 'cannot have p.p.',
              tag: '過去の強い否定',
              meaning: '〜したはずがない',
              example: 'He **cannot have told** a lie.'
            },
            {
              expr: 'may [might] have p.p.',
              tag: '過去の推量',
              meaning: '〜したかもしれない',
              example: 'She **may have missed** the train.'
            },
            {
              expr: 'could have p.p.',
              tag: '過去の可能性・未実現',
              meaning: '〜できたのに／〜したかもしれない',
              example: 'You **could have won** the game.'
            },
            {
              expr: 'should [ought to] have p.p.',
              tag: '後悔・非難',
              meaning: '〜すべきだったのに',
              note: '否定：〜すべきではなかったのに',
              example: 'I **should have studied** harder.'
            },
            {
              expr: 'need not have p.p.',
              tag: '過去の不必要',
              meaning: '〜する必要はなかったのに［実際はした］',
              note: 'vs `didn\'t need to`',
              example: 'You **needn\'t have bought** so much food.'
            }
          ]
        },
        scaleBar: {
          label: '推量の確信度',
          items: [
            { word: 'must', level: 'high' },
            { word: 'should / ought to', level: 'mid-high' },
            { word: 'will', level: 'mid' },
            { word: 'may', level: 'mid-low' },
            { word: 'might', level: 'low' },
            { word: 'cannot', suffix: '（否定）', level: 'neg' }
          ]
        }
      }
    ]
  };

  // 教材5: 文の要素（SVOCM）のまとめ（A4縦 2ページ・両面印刷・白黒モノクロ・解説まとめ完結）
  var SE_HEADERS = ['品詞・カタチ', 'ポイント', '例文'];
  var SENTENCE_ELEMENTS = {
    id: 'sentence-elements',
    slug: 'sentence-elements',
    title: '文の要素（SVOCM）のまとめ［発展］',
    subject: 'english',
    duplex: true,
    pages: [
      {
        id: 'sentence-elements-p1',
        kind: 'sentence-elements-guide',
        caption: 'S（主語）・V（述語動詞）・O（目的語）',
        part: 1,
        headers: SE_HEADERS,
        map: {
          title: '席（文の要素）と座れる品詞・句・節',
          lead: '',
          seats: [
            { el: 'S', name: '主語', can: '【名詞】の仲間だけ', tone: 'noun' },
            { el: 'V', name: '述語動詞', can: '【動詞】（動詞句）だけ', tone: 'verb' },
            { el: 'O', name: '目的語', can: '【名詞】の仲間だけ', tone: 'noun' },
            { el: 'C', name: '補語', can: '【名詞】の仲間 ＋【形容詞】の仲間（副詞は不可）', tone: 'both' },
            { el: 'M', name: '修飾語', can: '【副詞】の仲間［文の骨格の外］（名詞を飾る形容詞系は名詞の一部）', tone: 'adv' }
          ],
          defs: [
            { term: '句', text: '2語以上で SV を含まないカタマリ' },
            { term: '節', text: '内部に S と V を含むカタマリ' }
          ]
        },
        sections: [
          {
            no: '1',
            title: 'S（主語）になれるもの',
            seat: '【名詞】の仲間だけ',
            lead: '「〜は・〜が」文の主人公',
            rows: [
              {
                form: '名詞・代名詞',
                point: '基本の1語、または冠詞・形容詞つきの名詞句',
                example: '**My brother** plays basketball.'
              },
              {
                form: '動名詞 `V-ing`',
                point: '「〜すること」＝名詞句',
                example: '**Reading books** broadens our world.'
              },
              {
                form: '不定詞 `to V`・`疑問詞 + to V`',
                point: '「〜すること」＝名詞句',
                example: '**To keep a promise** is important. / **How to use this** is on the card.'
              },
              {
                form: '名詞節 `that / whether / wh-`',
                point: '「〜は…ということ／かどうか」',
                example: '**What she said** was right. / **Whether he comes** is unclear.'
              }
            ],
            notes: [
              '長い `to V` や `that` 節が S のときは、先頭に **形式主語 `It`** を置いて後ろへ回すのが普通：**It** is important **to keep a promise**.',
              '「〜かどうか」で文頭の S になれるのは **`Whether S V`** のみ（文頭の `If S V` は100%「もし〜なら」の副詞節 M）。'
            ]
          },
          {
            no: '2',
            title: 'V（述語動詞）になれるもの',
            seat: '【動詞】だけ',
            lead: '動作・状態を表す文の中心',
            rows: [
              {
                form: '動詞 1語',
                point: '現在形・過去形（三単現の s にも注意）',
                example: 'She **speaks** three languages.'
              },
              {
                form: '助動詞 ＋ 動詞',
                point: '助動詞の後ろは動詞の原形',
                example: 'You **must finish** this today.'
              },
              {
                form: '進行形・完了形',
                point: '`be + V-ing` / `have + p.p.` / `have been + V-ing`',
                example: 'He **has been studying** since noon.'
              },
              {
                form: '受動態・群動詞',
                point: '`be + p.p.` / `take care of` など',
                example: 'This song **is loved** around the world. / We **take care of** the garden.'
              }
            ],
            notes: [
              '**`be + V-ing`（進行形）や `be + p.p.`（受動態）は分けずにセットで「1つの V」と見る**（後ろに O や C が続く文型もそのまま判定できる）。',
              '`to V`・`-ing`・`p.p.` 単独（準動詞）は V になれない。'
            ]
          },
          {
            no: '3',
            title: 'O（目的語）になれるもの',
            seat: '【名詞】の仲間だけ',
            lead: '他動詞の動作の対象「〜を・〜に」',
            rows: [
              {
                form: '名詞・代名詞',
                point: 'SVOO では「人に・物を」の2つが O',
                example: 'We visited **Kyoto**. / He gave **me** **a watch**.'
              },
              {
                form: '動名詞 `V-ing`',
                point: '`enjoy / finish / avoid` など',
                example: 'I enjoy **listening to music**.'
              },
              {
                form: '不定詞 `to V`・`疑問詞 + to V`',
                point: '`want / decide / know` など',
                example: 'She decided **to go abroad**. / I know **what to do**.'
              },
              {
                form: '名詞節 `that / whether [if] / wh-`',
                point: '文全体を目的語にとる',
                example: 'I think **that he is honest**. / Ask her **if [whether] she is free**.'
              }
            ],
            notes: [
              '動詞によって O に `V-ing` のみをとる語・`to V` のみをとる語が決まる。名詞節の **`if`（〜かどうか）** は他動詞の O の席だけで使える。',
              '第5文型 `SVOC` で O に `to V`・`that` 節が来るときは **形式目的語 `it`** を置く：I found **it** easy **to solve this**.'
            ]
          }
        ]
      },
      {
        id: 'sentence-elements-p2',
        kind: 'sentence-elements-guide',
        caption: 'C（補語）・M（修飾語）と5文型の見分け',
        part: 2,
        headers: SE_HEADERS,
        sections: [
          {
            no: '4',
            title: 'C（補語）になれるもの',
            seat: '【名詞】の仲間 ＋【形容詞】の仲間（副詞は不可）',
            lead: '`S = C`［SVC］または `O = C`［SVOC］を説明する',
            branches: [
              {
                label: '①',
                name: '名詞の仲間',
                sub: '`S = C` / `O = C` のイコール関係',
                kind: 'noun',
                rows: [
                  {
                    form: '名詞・代名詞',
                    point: 'S や O とイコールで結ばれる',
                    example: 'My sister became **a doctor**. / We call the cat **Tama**.'
                  },
                  {
                    form: '動名詞 `V-ing`',
                    point: '`S = 〜すること` なら補語 C、`S ≠ 〜` で「〜している」なら進行形 V',
                    example: 'My hobby is **collecting stamps**.'
                  },
                  {
                    form: '不定詞 `to V`',
                    point: '「〜すること＝S」の関係',
                    example: 'His goal is **to pass the exam**.'
                  },
                  {
                    form: '名詞節 `that / whether / wh-`',
                    point: '「S は…ということ」の関係',
                    example: 'The problem is **that we have little time**.'
                  }
                ]
              },
              {
                label: '②',
                name: '形容詞の仲間',
                sub: 'S や O の状態・性質・動作を説明',
                kind: 'adj',
                rows: [
                  {
                    form: '形容詞［分詞由来の形容詞を含む］',
                    point: '`interesting / exciting / tired / surprised` 等はすでに形容詞化した語として扱う',
                    example: 'The soup smells **good**. / The news made us **happy [excited]**.'
                  },
                  {
                    form: '分詞 `V-ing / p.p.`［SVOC・`remain` 等］',
                    point: '通常の `be + 分詞`［進行形・受動態］はセットで V と見る',
                    example: 'Don\'t keep me **waiting**. / I heard my name **called**. / The door remained **locked**.'
                  },
                  {
                    form: '不定詞 `to V`・原形不定詞',
                    point: '使役・知覚動詞の後ろは原形',
                    example: 'She told me **to wait here**. / He seems **to be busy**. / He made me **laugh**.'
                  },
                  {
                    form: '前置詞句［状態・性質］',
                    point: '`He is in his room.` のような場所・時の `be + 前置詞句` は SVC ではなく第1文型 **SVM**',
                    example: 'This book is **of great use**.［＝`very useful`］ / She is **in good health**.'
                  }
                ]
              }
            ]
          },
          {
            no: '5',
            title: 'M（修飾語）になれるもの',
            seat: '【副詞】の仲間（文の骨格の外）',
            lead: '文の要素としての M ＝ 動詞・形容詞・文全体を修飾。除いても文型不変・1文に複数可',
            rows: [
              {
                form: '副詞 1語',
                point: '`here / there / home / abroad` は場所の副詞なので前置詞不要で M',
                example: 'He runs **fast**. / I went **there** **yesterday**.'
              },
              {
                form: '時・回数などの名詞句［副詞的目的格］',
                point: '`last / this / next / every + 時` や期間・回数・距離の名詞句は前置詞なしで M（O と誤認注意）',
                example: 'We played tennis **last Sunday**. / She practices **every day**.'
              },
              {
                form: '前置詞句［副詞句］',
                point: '時・場所・方法などを表す',
                example: 'She studies **in the library** **after school**.'
              },
              {
                form: '不定詞［副詞的用法］',
                point: '目的「〜するために」・感情の原因など',
                example: 'I got up early **to catch the first train**.'
              },
              {
                form: '分詞構文',
                point: '時・理由・付帯状況など',
                example: '**Walking along the river**, I met Ken.'
              },
              {
                form: '副詞節 `接続詞 + S V`',
                point: '`when / if（もし〜なら）/ because / although` など',
                example: 'We stayed home **because it was raining**.'
              }
            ]
          }
        ],
        rules: [
          {
            title: '名詞を飾る形容詞・後置修飾の扱い',
            body: '1語の形容詞（`a **new** bike`）や後置修飾（`the book **on the desk**`／`something **to drink**`／`a boy **running there**`／`the man **who lives next door**`）は、単独で C の席には座らず、**前の名詞と合体して1つの大きな名詞のかたまり（S・O・Cの一部）**を作る。'
          },
          {
            title: '「前置詞＋名詞」の鉄則',
            body: '前置詞の後ろにも名詞（動名詞・`wh-`節を含む）を置くが、**`前置詞＋名詞` がセットになった瞬間に名詞ではなくなる**（形容詞句か副詞句になる）ため、**S や動詞の O には絶対になれない**。'
          }
        ],
        patterns: {
          label: '5文型の見分け',
          items: [
            { no: '1', main: 'SV (+M)', sub: 'M は骨格の外' },
            { no: '2', main: 'SVC', sub: 'S = C' },
            { no: '3', main: 'SVO', sub: 'S ≠ O' },
            { no: '4', main: 'SVOO', sub: 'O₁ ≠ O₂（人に・物を）' },
            { no: '5', main: 'SVOC', sub: 'O = C（OがCする/である）' }
          ]
        }
      }
    ]
  };

  // 教材5b: 文の要素（SVOCM）のまとめ［基本］（A4縦 1ページ・片面・白黒モノクロ）
  var SENTENCE_ELEMENTS_BASIC = {
    id: 'sentence-elements-basic',
    slug: 'sentence-elements-basic',
    title: '文の要素（SVOCM）のまとめ［基本］',
    subject: 'english',
    duplex: false,
    pages: [
      {
        id: 'sentence-elements-basic-p1',
        kind: 'sentence-elements-guide',
        variant: 'basic',
        caption: '5つの席（SVOCM）と基本の品詞・5文型の見分け',
        part: 1,
        headers: SE_HEADERS,
        map: {
          title: '席（文の要素）と座れる品詞',
          lead: '',
          seats: [
            { el: 'S', name: '主語', can: '【名詞】だけ（代名詞もふくむ）', tone: 'noun' },
            { el: 'V', name: '述語動詞', can: '【動詞】だけ', tone: 'verb' },
            { el: 'O', name: '目的語', can: '【名詞】だけ（代名詞もふくむ）', tone: 'noun' },
            { el: 'C', name: '補語', can: '【名詞】と【形容詞】だけ（副詞は不可）', tone: 'both' },
            { el: 'M', name: '修飾語', can: '主に【副詞】・【前置詞＋名詞】・時を表す【形容詞＋名詞】［文の骨格の外］', tone: 'adv' }
          ],
          defs: []
        },
        sections: [
          {
            no: '1',
            title: 'S・V・O（主語・述語動詞・目的語）',
            seat: '名詞・動詞・名詞だけ',
            lead: '文の中心になる3つの席。S と O には【名詞】、V には【動詞】しか座れない',
            rows: [
              {
                form: 'S：名詞・代名詞',
                point: '「〜は・〜が」文の主人公（`a` や形容詞がついた名詞もまとめて1つの S）',
                example: '**Ken** plays soccer. / **My brother** likes music.'
              },
              {
                form: 'V：動詞',
                point: '動作・状態を表す。助動詞つき（`can play`）や進行形・受け身（`is playing` 等）もセットで1つの V',
                example: 'She **speaks** English. / He **is playing** tennis.'
              },
              {
                form: 'O：名詞・代名詞',
                point: '「〜を・〜に」動作の相手（`S ≠ O`）。SVOO では「人に・物を」の2つが O',
                example: 'I bought **a new bike**. / She gave **me** **a book**.'
              }
            ]
          },
          {
            no: '2',
            title: 'C（補語）になれるもの',
            seat: '【名詞】＋【形容詞】だけ',
            lead: 'S = C［SVC］または O = C［SVOC］の説明をする席。名詞と形容詞しか座れない',
            rows: [
              {
                form: '名詞',
                point: 'S や O とイコールで結ばれる（`S = C` なら C、イコールでなければ `S ≠ O` の O）',
                example: 'My sister became **a doctor**. / We call the dog **Pochi**.'
              },
              {
                form: '形容詞',
                point: 'S や O のようす・状態を説明する（名詞の前の形容詞ではなく、単独で置く）',
                example: 'He is **kind**. / The news made us **happy**.'
              }
            ]
          },
          {
            no: '3',
            title: 'M（修飾語）になれる主なもの',
            seat: '文の骨格の外（飾り）',
            lead: '時・場所・ようすなどを足す飾り。取り除いても文型は変わらず、1文にいくつあってもよい',
            rows: [
              {
                form: '副詞 1語',
                point: '動詞などを詳しくする語。`here / there / home` も場所の副詞なので前置詞なしで M',
                example: 'He runs **fast**. / I went **there** **yesterday**.'
              },
              {
                form: '前置詞＋名詞',
                point: '場所・時・手段などを表す（`in / at / on / to / with / after` ＋ 名詞）',
                example: 'She studies **in the library** **after school**.'
              },
              {
                form: '時を表す「形容詞＋名詞」',
                point: '`last / this / next / every` ＋ 時の名詞（`Sunday / day / morning` 等）は前置詞なしで M（O と誤認注意）',
                example: 'He called me **last Sunday**. / I get up early **every day**.'
              }
            ]
          }
        ],
        rules: [
          {
            title: '名詞の前の形容詞（a new bike）は C ではない',
            body: '`a **new** bike` や `my **good** friend` のように名詞の前についた形容詞は、単独で C にはならず、**後ろの名詞と合体して1つの名詞のかたまり（S・O・Cの一部）**になる。'
          },
          {
            title: '「前置詞＋名詞」は絶対に S・O になれない',
            body: '前置詞がついた瞬間に名詞ではなくなるため、**S や動詞の O には絶対になれない**。また `He is **in his room**.` のような「be動詞＋場所・時」も C ではなく **M（第1文型 SVM）**。'
          }
        ],
        patterns: {
          label: '5文型の見分け',
          items: [
            { no: '1', main: 'SV (+M)', sub: 'M は骨格の外' },
            { no: '2', main: 'SVC', sub: 'S = C' },
            { no: '3', main: 'SVO', sub: 'S ≠ O' },
            { no: '4', main: 'SVOO', sub: 'O₁ ≠ O₂（人に・物を）' },
            { no: '5', main: 'SVOC', sub: 'O = C' }
          ]
        }
      }
    ]
  };

  pushUnique(PRONOUNS);
  pushUnique(CALENDAR_NUMBERS);
  pushUnique(ROMAJI_TABLE);
  pushUnique(MODAL_VERBS);
  pushUnique(SENTENCE_ELEMENTS_BASIC);
  pushUnique(SENTENCE_ELEMENTS);
})(typeof self !== 'undefined' ? self : this);
