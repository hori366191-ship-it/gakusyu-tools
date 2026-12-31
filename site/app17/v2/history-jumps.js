/* app17 v2 歴史ジャンプ定義（案A: タイムライン連動型の正本データ）
 * window.APP17_V2_HISTORY_JUMPS[char] = {
 *   kind: 'replace' | 'erode' | 'simplify' | 'add',
 *   strong: true（別字交代=朱の破線帯＋ピル）| false（控えめな小ドット＋静かな注記）,
 *   from: 区間開始ステージ index, to: 区間終了ステージ index（buildStagePlan の items / stops に対応）,
 *   symbol: 注記に添える記号, pill: トラック上のピル文言,
 *   label: 注記の見出し, body: 注記本文,
 *   eraOriginalForms: { eraIndex: 原形ラベル }（任意・該当時代のラベルへ originalForm を反映）
 * }
 * 正本: docs/app17-字源品質基準と再設計.md（現代古文字学の主流説のみ・現代的こじつけ禁止）
 */
window.APP17_V2_HISTORY_JUMPS = window.APP17_V2_HISTORY_JUMPS || {};

/* 四: 甲骨文「亖（横線4本）」から同じ読みの別字「四」へ交代（strong） */
window.APP17_V2_HISTORY_JUMPS['四'] = {
  kind: 'replace',
  strong: true,
  from: 1,
  to: 2,
  symbol: '↛',
  pill: '別字交代',
  label: '別の字に交代（亖 → 四）',
  body: '甲骨文の「亖（4本の線）」が崩れたのではなく、同じ読み（シ）の別の字「四」に置き換わりました。',
  eraOriginalForms: { 0: '亖', 1: '四' }
};

/* 年: 隷書で書きやすい今の形へ整えられた（erode / quiet） */
window.APP17_V2_HISTORY_JUMPS['年'] = {
  kind: 'erode',
  strong: false,
  from: 2,
  to: 3,
  symbol: '›',
  pill: '書き崩れ',
  label: '書きやすい形に変化',
  body: '「禾＋人」が隷書で今の「年」の形に整えられました。'
};

/* 学: 小篆「學」の上部を新字体「⺍」へ省略（simplify / quiet） */
window.APP17_V2_HISTORY_JUMPS['学'] = {
  kind: 'simplify',
  strong: false,
  from: 1,
  to: 2,
  symbol: '›',
  pill: '旧字→新字体',
  label: 'もとの字：學',
  body: '旧字「學」の上部分を、現代の新字体で「⺍」に略しました。'
};

/* 左: 甲骨文は左手だけ。小篆のころに「工」が加わった（add / quiet） */
window.APP17_V2_HISTORY_JUMPS['左'] = {
  kind: 'add',
  strong: false,
  from: 1,
  to: 2,
  symbol: '›',
  pill: '部品後付け',
  label: 'あとから部品を追加',
  body: '甲骨文は左手だけ。小篆のころに「工」が加わりました。'
};

/* 円: 旧字「圓（囗＋員）」を新字体「円」へ省略（simplify / quiet） */
window.APP17_V2_HISTORY_JUMPS['円'] = {
  kind: 'simplify',
  strong: false,
  from: 1,
  to: 2,
  symbol: '›',
  pill: '旧字→新字体',
  label: 'もとの字：圓',
  body: 'もとは丸い囲みと丸い器を合わせた「圓」で、現代の新字体で「円」に略されました。'
};

/* 気: 旧字「氣（气＋米）」を新字体「気」へ省略（simplify / quiet） */
window.APP17_V2_HISTORY_JUMPS['気'] = {
  kind: 'simplify',
  strong: false,
  from: 1,
  to: 2,
  symbol: '›',
  pill: '旧字→新字体',
  label: 'もとの字：氣',
  body: '旧字の「氣（气＋米）」から、現代の新字体で「気」に略されました。'
};

/* 赤: 「大＋火」が隷書で今の形へ整えられた（erode / quiet） */
window.APP17_V2_HISTORY_JUMPS['赤'] = {
  kind: 'erode',
  strong: false,
  from: 2,
  to: 3,
  symbol: '›',
  pill: '書き崩れ',
  label: '書きやすい形に変化',
  body: '「大＋火」が隷書で書きやすく整えられ、今の「赤」の形になりました。'
};

/* 正: 上にあった目標の「口」が横線「一」へ変わった（erode / quiet） */
window.APP17_V2_HISTORY_JUMPS['正'] = {
  kind: 'erode',
  strong: false,
  from: 2,
  to: 3,
  symbol: '›',
  pill: '書き崩れ',
  label: '書きやすい形に変化',
  body: '上の目標「口」が横線「一」に変わり、今の「正」の形になりました。'
};

/* 出: 「止＋凵」が隷書で今の形へ整えられた（erode / quiet） */
window.APP17_V2_HISTORY_JUMPS['出'] = {
  kind: 'erode',
  strong: false,
  from: 2,
  to: 3,
  symbol: '›',
  pill: '書き崩れ',
  label: '書きやすい形に変化',
  body: 'くぼみから足が踏み出す「止＋凵」が、隷書で今の「出」の形に整えられました。'
};

/* 右: 甲骨文は右手だけ。小篆のころに「口」が加わった（add / quiet） */
window.APP17_V2_HISTORY_JUMPS['右'] = {
  kind: 'add',
  strong: false,
  from: 1,
  to: 2,
  symbol: '›',
  pill: '部品後付け',
  label: 'あとから部品を追加',
  body: '甲骨文は右手だけ。小篆のころに区別のため「口」が加わりました。'
};

/* ===== 小学 2 年生：歴史ジャンプ（docs/app17-小2主流学説台帳.md 準拠） ===== */

/* --- ② 旧字→新字体 / 本字→現代字（simplify / quiet：29 字） --- */

/* 会: 旧字「會（ふたと蒸し器）」を新字体「会」へ省略 */
window.APP17_V2_HISTORY_JUMPS['会'] = {
  kind: 'simplify',
  strong: false,
  from: 2,
  to: 3,
  symbol: '›',
  pill: '旧字→新字体',
  label: 'もとの字：會',
  body: 'もとはふたと蒸し器が合わさる旧字「會」で、現代の新字体で「会」に略されました。'
};

/* 当: 旧字「當（尚＋田）」を新字体「当」へ省略 */
window.APP17_V2_HISTORY_JUMPS['当'] = {
  kind: 'simplify',
  strong: false,
  from: 1,
  to: 2,
  symbol: '›',
  pill: '旧字→新字体',
  label: 'もとの字：當',
  body: 'もとは「尚＋田」の旧字「當」で、現代の新字体で「当」に略されました。'
};

/* 姉: 本字「姊（女＋𠂔）」から右側の形が変わった「姉」へ定着 */
window.APP17_V2_HISTORY_JUMPS['姉'] = {
  kind: 'simplify',
  strong: false,
  from: 3,
  to: 4,
  symbol: '›',
  pill: '本字→現代字',
  label: 'もとの字：姊',
  body: '本字は「女＋𠂔」の「姊」で、のちに右側が「市」の形になった「姉」が定着しました。'
};

/* 歩: 旧字「步（左右の足あと）」から新字体「歩」へ変化 */
window.APP17_V2_HISTORY_JUMPS['歩'] = {
  kind: 'simplify',
  strong: false,
  from: 1,
  to: 2,
  symbol: '›',
  pill: '旧字→新字体',
  label: 'もとの字：步',
  body: '旧字は左右の足あとを並べた「步」で、現代の新字体で「歩」になりました。'
};

/* 売: 旧字「賣」を新字体「売」へ省略 */
window.APP17_V2_HISTORY_JUMPS['売'] = {
  kind: 'simplify',
  strong: false,
  from: 1,
  to: 2,
  symbol: '›',
  pill: '旧字→新字体',
  label: 'もとの字：賣',
  body: 'もとは品物を出して貝とやり取りする旧字「賣」で、現代の新字体で「売」に略されました。'
};

/* 画: 旧字「畫（聿＋田＋境界）」を新字体「画」へ省略 */
window.APP17_V2_HISTORY_JUMPS['画'] = {
  kind: 'simplify',
  strong: false,
  from: 1,
  to: 2,
  symbol: '›',
  pill: '旧字→新字体',
  label: 'もとの字：畫',
  body: 'もとは筆を持つ手「聿」で田畑の境界を引く旧字「畫」で、現代の新字体で「画」に略されました。'
};

/* 絵: 旧字「繪（糸＋會）」の旁を新字体「会」へ省略 */
window.APP17_V2_HISTORY_JUMPS['絵'] = {
  kind: 'simplify',
  strong: false,
  from: 1,
  to: 2,
  symbol: '›',
  pill: '旧字→新字体',
  label: 'もとの字：繪',
  body: 'もとは「糸＋會」の旧字「繪」で、現代の新字体で右側の「會」を「会」に略しました。'
};

/* 帰: 旧字「歸（𠂤＋止＋帚）」を新字体「帰」へ省略 */
window.APP17_V2_HISTORY_JUMPS['帰'] = {
  kind: 'simplify',
  strong: false,
  from: 1,
  to: 2,
  symbol: '›',
  pill: '旧字→新字体',
  label: 'もとの字：歸',
  body: 'もとは「𠂤・止・帚」からなる旧字「歸」で、現代の新字体で「帰」に略されました。'
};

/* 楽: 旧字「樂（木の上に糸を張った楽器）」を新字体「楽」へ省略 */
window.APP17_V2_HISTORY_JUMPS['楽'] = {
  kind: 'simplify',
  strong: false,
  from: 2,
  to: 3,
  symbol: '›',
  pill: '旧字→新字体',
  label: 'もとの字：樂',
  body: 'もとは木の台に絹糸を張った楽器の旧字「樂」で、現代の新字体で「楽」に略されました。'
};

/* 体: 旧字「體（骨＋豊）」から別字の略字「体」を採用 */
window.APP17_V2_HISTORY_JUMPS['体'] = {
  kind: 'simplify',
  strong: false,
  from: 2,
  to: 3,
  symbol: '›',
  pill: '旧字→新字体',
  label: 'もとの字：體',
  body: 'もとは「骨＋豊」の旧字「體」で、現代の新字体では別字の略字「体」が採用されました。'
};

/* 黄: 旧字「黃（腰に玉飾りをつけた人）」から新字体「黄」へ整理 */
window.APP17_V2_HISTORY_JUMPS['黄'] = {
  kind: 'simplify',
  strong: false,
  from: 2,
  to: 3,
  symbol: '›',
  pill: '旧字→新字体',
  label: 'もとの字：黃',
  body: 'もとは腰に玉飾りをつけた人の姿を表す旧字「黃」で、現代の新字体で「黄」に整えられました。'
};

/* 来: 旧字「來（実った麦の株）」を新字体「来」へ省略 */
window.APP17_V2_HISTORY_JUMPS['来'] = {
  kind: 'simplify',
  strong: false,
  from: 2,
  to: 3,
  symbol: '›',
  pill: '旧字→新字体',
  label: 'もとの字：來',
  body: 'もとは実った麦の株を表す旧字「來」で、現代の新字体で「来」に略されました。'
};

/* 広: 旧字「廣（广＋黄）」の中を新字体「厶」へ省略 */
window.APP17_V2_HISTORY_JUMPS['広'] = {
  kind: 'simplify',
  strong: false,
  from: 1,
  to: 2,
  symbol: '›',
  pill: '旧字→新字体',
  label: 'もとの字：廣',
  body: 'もとは大きな屋根の建物「广」と音符「黄」の旧字「廣」で、現代の新字体で中を「厶」に略しました。'
};

/* 声: 旧字「聲（殸＋耳）」の上部のみ残し新字体「声」へ省略 */
window.APP17_V2_HISTORY_JUMPS['声'] = {
  kind: 'simplify',
  strong: false,
  from: 1,
  to: 2,
  symbol: '›',
  pill: '旧字→新字体',
  label: 'もとの字：聲',
  body: 'もとは石の楽器を打つ形と「耳」を合わせた旧字「聲」で、現代の新字体で上部だけを残し「声」に略しました。'
};

/* 国: 旧字「國（囗＋或）」の中を新字体「玉」へ省略 */
window.APP17_V2_HISTORY_JUMPS['国'] = {
  kind: 'simplify',
  strong: false,
  from: 2,
  to: 3,
  symbol: '›',
  pill: '旧字→新字体',
  label: 'もとの字：國',
  body: 'もとは囲い「囗」とほこで町を守る「或」からなる旧字「國」で、現代の新字体で中を「玉」に略しました。'
};

/* 黒: 旧字「黑（囱＋炎）」から新字体「黒」へ整理 */
window.APP17_V2_HISTORY_JUMPS['黒'] = {
  kind: 'simplify',
  strong: false,
  from: 1,
  to: 2,
  symbol: '›',
  pill: '旧字→新字体',
  label: 'もとの字：黑',
  body: 'もとは煙出しの窓「囱」の下で火をたく旧字「黑」で、現代の新字体で「黒」に整えられました。'
};

/* 答: 本字「荅（艹＋合）」から竹かんむりの「答」へ分化 */
window.APP17_V2_HISTORY_JUMPS['答'] = {
  kind: 'simplify',
  strong: false,
  from: 1,
  to: 2,
  symbol: '›',
  pill: '本字→現代字',
  label: 'もとの字：荅',
  body: '本字は「艹＋合」の「荅」（本来は小豆）。「こたえる」の意に仮借されたのち、竹かんむりの「答」に分化しました。'
};

/* 図: 旧字「圖（囗＋啚）」を新字体「図」へ省略 */
window.APP17_V2_HISTORY_JUMPS['図'] = {
  kind: 'simplify',
  strong: false,
  from: 2,
  to: 3,
  symbol: '›',
  pill: '旧字→新字体',
  label: 'もとの字：圖',
  body: 'もとは囲い「囗」の中に穀倉・区画「啚」を入れた旧字「圖」で、現代の新字体で「図」に略されました。'
};

/* 台: 本字「臺（物見台）」から、同じ読みの別字「台」を略字として代用 */
window.APP17_V2_HISTORY_JUMPS['台'] = {
  kind: 'simplify',
  strong: false,
  from: 1,
  to: 2,
  symbol: '›',
  pill: '旧字→新字体',
  label: 'もとの字：臺（別字「台」を代用）',
  body: '本字は高く築いた物見台を表す「臺」です。現代の新字体では、同じ読みの別字「台（厶＋口）」が略字として代用されています。'
};

/* 茶: 本字「荼（艹＋余）」から唐代に1画省いた「茶」へ分化 */
window.APP17_V2_HISTORY_JUMPS['茶'] = {
  kind: 'simplify',
  strong: false,
  from: 1,
  to: 2,
  symbol: '›',
  pill: '本字→現代字',
  label: 'もとの字：荼',
  body: '本字は「艹＋余」の「荼」（本来は苦菜）。唐の時代に1画省いた「茶」がお茶の専用字として分化しました。'
};

/* 点: 旧字「點（黑＋占）」の「黑」を新字体「灬」へ省略 */
window.APP17_V2_HISTORY_JUMPS['点'] = {
  kind: 'simplify',
  strong: false,
  from: 1,
  to: 2,
  symbol: '›',
  pill: '旧字→新字体',
  label: 'もとの字：點',
  body: 'もとは黒い墨のしみ「黑」と音符「占」の旧字「點」で、現代の新字体で「黑」を「灬」に略しました。'
};

/* 戸: 旧字「戶（片開きの扉）」から新字体「戸」へ整理 */
window.APP17_V2_HISTORY_JUMPS['戸'] = {
  kind: 'simplify',
  strong: false,
  from: 2,
  to: 3,
  symbol: '›',
  pill: '旧字→新字体',
  label: 'もとの字：戶',
  body: 'もとは片開きの木の扉を表す旧字「戶」で、現代の新字体で上の画が横線の「戸」になりました。'
};

/* 太: 本字「泰（大＋両手＋水）」から「大」に点を加えた略形「太」へ分化 */
window.APP17_V2_HISTORY_JUMPS['太'] = {
  kind: 'simplify',
  strong: false,
  from: 1,
  to: 2,
  symbol: '›',
  pill: '本字→現代字',
  label: 'もとの字：泰',
  body: '本字は「大＋両手＋水」でゆたかに満ちるさまを表す「泰」。のちに「大」に点を加えた略形「太」が分化しました。'
};

/* 毎: 旧字「每（髪飾りをつけた女性）」から新字体「毎」へ整理 */
window.APP17_V2_HISTORY_JUMPS['毎'] = {
  kind: 'simplify',
  strong: false,
  from: 2,
  to: 3,
  symbol: '›',
  pill: '旧字→新字体',
  label: 'もとの字：每',
  body: '旧字は頭上に髪飾りをつけた女性を表す「每」で、現代の新字体で「毎」の形に整えられました。'
};

/* 万: 旧字「萬（サソリの象形）」を新字体「万」へ省略 */
window.APP17_V2_HISTORY_JUMPS['万'] = {
  kind: 'simplify',
  strong: false,
  from: 2,
  to: 3,
  symbol: '›',
  pill: '旧字→新字体',
  label: 'もとの字：萬',
  body: 'もとはサソリの姿をかたどった旧字「萬」で、同じ音から数の1万に当てられ、現代の新字体で「万」に略されました。'
};

/* 麦: 甲骨文「來（麦の穂のみ）」→小篆で足「夊」が加わり旧字「麥」→現代の新字体で「麦」へ省略 */
window.APP17_V2_HISTORY_JUMPS['麦'] = {
  kind: 'simplify',
  strong: false,
  from: 2,
  to: 3,
  symbol: '›',
  pill: '旧字→新字体',
  label: 'もとの字：麥',
  body: '甲骨文は麦の穂（來）のみで、小篆で足「夊」が加わり旧字「麥」になり、さらに現代の新字体で「麦」に省略されました。'
};

/* 読: 旧字「讀（言＋賣）」の旁を新字体「売」へ省略 */
window.APP17_V2_HISTORY_JUMPS['読'] = {
  kind: 'simplify',
  strong: false,
  from: 1,
  to: 2,
  symbol: '›',
  pill: '旧字→新字体',
  label: 'もとの字：讀',
  body: 'もとは「言＋賣」の旧字「讀」で、現代の新字体で右側の「賣」を「売」に略しました。'
};

/* 昼: 旧字「晝（聿＋日＋一）」を新字体「昼」へ省略 */
window.APP17_V2_HISTORY_JUMPS['昼'] = {
  kind: 'simplify',
  strong: false,
  from: 1,
  to: 2,
  symbol: '›',
  pill: '旧字→新字体',
  label: 'もとの字：晝',
  body: 'もとは筆で区切りを引く「聿」と「日・一」を合わせた旧字「晝」で、現代の新字体で「昼」に略されました。'
};

/* 数: 旧字「數（婁＋攵）」の左上を新字体「米」へ省略 */
window.APP17_V2_HISTORY_JUMPS['数'] = {
  kind: 'simplify',
  strong: false,
  from: 1,
  to: 2,
  symbol: '›',
  pill: '旧字→新字体',
  label: 'もとの字：數',
  body: 'もとは音符「婁」と棒を持つ手「攵」の旧字「數」で、現代の新字体で左上を「米」に略しました。'
};

/* --- ④ 部品後付け・変化（add / quiet：12 字） --- */

/* 星: 甲骨文の複数星粒「晶」がのちに「日」1つへ整理 */
window.APP17_V2_HISTORY_JUMPS['星'] = {
  kind: 'add',
  strong: false,
  from: 1,
  to: 2,
  symbol: '›',
  pill: '部品整理',
  label: '星粒「晶」が「日」1つへ変化',
  body: '甲骨文では複数の星粒「晶」と音符「生」でしたが、のちに「晶」が「日」1つに整理されました。'
};

/* 風: 甲骨文は神鳥「鳳」の仮借。小篆で音符「凡」＋「虫」へ変化 */
window.APP17_V2_HISTORY_JUMPS['風'] = {
  kind: 'add',
  strong: false,
  from: 1,
  to: 2,
  symbol: '›',
  pill: '部品変化',
  label: '「鳳」から「凡＋虫」へ変化',
  body: '甲骨文では神鳥「鳳」を同じ音のかぜに借りていましたが、小篆で音符「凡」と「虫」の形に変わりました。'
};

/* 秋: 甲骨文は「虫＋火」。小篆で穀物の「禾＋火」へ整理 */
window.APP17_V2_HISTORY_JUMPS['秋'] = {
  kind: 'add',
  strong: false,
  from: 1,
  to: 2,
  symbol: '›',
  pill: '部品交代',
  label: '「虫」から「禾」へ整理',
  body: '甲骨文では害虫（イナゴ・コオロギ）を「火」で焼く姿でしたが、小篆で穀物の「禾」と「火」に整理されました。'
};

/* 冬: 甲骨文は両端を結んだ糸だけ。小篆で氷の「冫」が加わった */
window.APP17_V2_HISTORY_JUMPS['冬'] = {
  kind: 'add',
  strong: false,
  from: 1,
  to: 2,
  symbol: '›',
  pill: '部品後付け',
  label: 'あとから「冫（氷）」を追加',
  body: '甲骨文は両端を結んだ糸（終わりの原字）だけ。小篆で氷を表す「冫」が加わり「冬」と「終」に分かれました。'
};

/* 時: 甲骨文は「日＋之（止）」。小篆で音符が「寺」へ変化 */
window.APP17_V2_HISTORY_JUMPS['時'] = {
  kind: 'add',
  strong: false,
  from: 1,
  to: 2,
  symbol: '›',
  pill: '部品変化',
  label: '音符が「之」から「寺」へ変化',
  body: '甲骨文では「日」と足が進む「之（止）」でしたが、小篆のころに音符が「寺」へ変わりました。'
};

/* 明: 甲骨文は窓「囧」＋「月」。小篆で「囧」が「日」へ変化 */
window.APP17_V2_HISTORY_JUMPS['明'] = {
  kind: 'add',
  strong: false,
  from: 1,
  to: 2,
  symbol: '›',
  pill: '部品変化',
  label: '窓「囧」が「日」へ変化',
  body: '甲骨文では窓「囧」と「月」の組み合わせでしたが、小篆のころに「囧」が「日」へ変わり「日＋月」になりました。'
};

/* 何: 甲骨文は荷を担ぐ人の象形。小篆で「亻＋可」の形声構造へ整理 */
window.APP17_V2_HISTORY_JUMPS['何'] = {
  kind: 'add',
  strong: false,
  from: 1,
  to: 2,
  symbol: '›',
  pill: '形声化',
  label: '「亻＋可」の形に整理',
  body: '甲骨文は人がほこや荷を担ぐ姿でしたが、小篆で「亻（人）」と音符「可」の形声構造へ整理されました。'
};

/* 間: 本字「閒（門＋月）」の「月」がのちに「日」へ変化 */
window.APP17_V2_HISTORY_JUMPS['間'] = {
  kind: 'add',
  strong: false,
  from: 1,
  to: 2,
  symbol: '›',
  pill: '部品変化',
  label: '「月」が「日」へ変化（閒 → 間）',
  body: 'もとは「門」のすき間から月光が差す「閒（門＋月）」でしたが、のちに中の「月」が「日」に書かれるようになりました。'
};

/* 後: 甲骨文は「幺＋夂」だけ。小篆で道を表す「彳」が加わった */
window.APP17_V2_HISTORY_JUMPS['後'] = {
  kind: 'add',
  strong: false,
  from: 1,
  to: 2,
  symbol: '›',
  pill: '部品後付け',
  label: 'あとから「彳」を追加',
  body: '甲骨文は糸「幺」と引きずる足「夂」だけ。小篆のころに道を表す「彳」が加わりました。'
};

/* 前: 金文・小篆は「止＋舟（歬）」。のちに「刂（刀）」が添えられた */
window.APP17_V2_HISTORY_JUMPS['前'] = {
  kind: 'add',
  strong: false,
  from: 2,
  to: 3,
  symbol: '›',
  pill: '部品後付け',
  label: 'あとから「刂（刀）」を追加',
  body: '金文・小篆は足「止」と「舟」を合わせた「歬」で、のちに「刂（刀）」が添えられて「前」になりました。'
};

/* 作: 甲骨文は「乍」だけ。小篆で「亻（人）」が加わった */
window.APP17_V2_HISTORY_JUMPS['作'] = {
  kind: 'add',
  strong: false,
  from: 1,
  to: 2,
  symbol: '›',
  pill: '部品後付け',
  label: 'あとから「亻（人）」を追加',
  body: '甲骨文は「乍」だけ。小篆のころに「亻（人）」が加わって「作」になりました。'
};

/* 直: 甲骨文は「丨＋目」。小篆で下の曲がり線が添えられた */
window.APP17_V2_HISTORY_JUMPS['直'] = {
  kind: 'add',
  strong: false,
  from: 1,
  to: 2,
  symbol: '›',
  pill: '部品後付け',
  label: 'あとから下の曲がり線を追加',
  body: '甲骨文は「目」の上にまっすぐな縦線を置いた形。小篆のころに下の曲がり線が添えられました。'
};

/* --- ① 隷変（erode / quiet：1 字） --- */

/* 春: 「艸＋屯＋日」が隷書で書き崩れて今の形へ */
window.APP17_V2_HISTORY_JUMPS['春'] = {
  kind: 'erode',
  strong: false,
  from: 2,
  to: 3,
  symbol: '›',
  pill: '書き崩れ',
  label: '書きやすい形に変化',
  body: '「艸（草）＋屯（芽）＋日」が隷書で書きやすく整えられ、今の「春」の形になりました。'
};
