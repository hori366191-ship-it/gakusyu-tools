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
          badge: '重要まとめ',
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

  pushUnique(PRONOUNS);
  pushUnique(CALENDAR_NUMBERS);
  pushUnique(ROMAJI_TABLE);
  pushUnique(MODAL_VERBS);
})(typeof self !== 'undefined' ? self : this);
