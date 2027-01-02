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

/* 道: 金文の十字路（行）の中に先導者の頭（首）→ 小篆で「辶」へ整理 */
window.APP17_V2_HISTORY_JUMPS['道'] = {
  kind: 'erode',
  strong: false,
  from: 1,
  to: 2,
  symbol: '›',
  pill: '十字路→辶',
  label: '金文の十字路（行）から「辶」へ',
  body: '金文の「道」は四方に交わる十字路（行）の真ん中に先導者の頭（首）を描いており、小篆で左側の道と足を合わせた「辶」に整えられました。'
};

/* ===== 小学 3 年生〜6 年生：歴史ジャンプ（Stage 0 なし・0 始まりインデックス） ===== */
/* ※小 3〜小 6 はステージ配列が [古文字0, (古文字1, ...), 現代漢字] のため、 */
/*   旧字→新字体の区間は from: eraCount - 1, to: eraCount となる。 */

/* --- 小学 3 年生（19 字） --- */

/* 温: 旧字「溫」→ 新字体「温」（eraCount=2） */
window.APP17_V2_HISTORY_JUMPS['温'] = {
  kind: 'simplify',
  strong: false,
  from: 1,
  to: 2,
  symbol: '›',
  pill: '旧字→新字体',
  label: 'もとの字：溫',
  body: 'もとは旧字「溫」と書かれていましたが、現代の新字体で「温」に略されました。'
};

/* 医: 旧字「醫」→ 新字体「医」（eraCount=1） */
window.APP17_V2_HISTORY_JUMPS['医'] = {
  kind: 'simplify',
  strong: false,
  from: 0,
  to: 1,
  symbol: '›',
  pill: '旧字→新字体',
  label: 'もとの字：醫',
  body: 'もとは「醫」と書き、矢を入れる箱の部分だけを残して現代の新字体で「医」に略されました。'
};

/* 駅: 旧字「驛」→ 新字体「駅」（eraCount=1） */
window.APP17_V2_HISTORY_JUMPS['駅'] = {
  kind: 'simplify',
  strong: false,
  from: 0,
  to: 1,
  symbol: '›',
  pill: '旧字→新字体',
  label: 'もとの字：驛',
  body: 'もとは旧字「驛」と書かれていましたが、現代の新字体で「駅」に略されました。'
};

/* 軽: 旧字「輕」→ 新字体「軽」（eraCount=1） */
window.APP17_V2_HISTORY_JUMPS['軽'] = {
  kind: 'simplify',
  strong: false,
  from: 0,
  to: 1,
  symbol: '›',
  pill: '旧字→新字体',
  label: 'もとの字：輕',
  body: 'もとは旧字「輕」と書かれていましたが、現代の新字体で「軽」に略されました。'
};

/* 区: 旧字「區」→ 新字体「区」（eraCount=2） */
window.APP17_V2_HISTORY_JUMPS['区'] = {
  kind: 'simplify',
  strong: false,
  from: 1,
  to: 2,
  symbol: '›',
  pill: '旧字→新字体',
  label: 'もとの字：區',
  body: 'もとは囲いの中に品物が並ぶ旧字「區」で、現代の新字体で中が「メ」に略されました。'
};

/* 薬: 旧字「藥」→ 新字体「薬」（eraCount=2） */
window.APP17_V2_HISTORY_JUMPS['薬'] = {
  kind: 'simplify',
  strong: false,
  from: 1,
  to: 2,
  symbol: '›',
  pill: '旧字→新字体',
  label: 'もとの字：藥',
  body: 'もとは「艹＋樂」の旧字「藥」で、現代の新字体で「樂」が「楽」に略されました。'
};

/* 県: 旧字「縣」→ 新字体「県」（eraCount=2） */
window.APP17_V2_HISTORY_JUMPS['県'] = {
  kind: 'simplify',
  strong: false,
  from: 1,
  to: 2,
  symbol: '›',
  pill: '旧字→新字体',
  label: 'もとの字：縣',
  body: 'もとは「縣」と書き、現代の新字体で「県」に略されました。'
};

/* 氷: 旧字「冰」→ 新字体「氷」（eraCount=1） */
window.APP17_V2_HISTORY_JUMPS['氷'] = {
  kind: 'simplify',
  strong: false,
  from: 0,
  to: 1,
  symbol: '›',
  pill: '旧字→新字体',
  label: 'もとの字：冰',
  body: 'もとは「冰（にすい＋水）」と書かれ、現代の字体で「氷」の形に整えられました。'
};

/* 転: 旧字「轉」→ 新字体「転」（eraCount=1） */
window.APP17_V2_HISTORY_JUMPS['転'] = {
  kind: 'simplify',
  strong: false,
  from: 0,
  to: 1,
  symbol: '›',
  pill: '旧字→新字体',
  label: 'もとの字：轉',
  body: 'もとは旧字「轉」と書かれていましたが、現代の新字体で「転」に略されました。'
};

/* 号: 旧字「號」→ 新字体「号」（eraCount=1） */
window.APP17_V2_HISTORY_JUMPS['号'] = {
  kind: 'simplify',
  strong: false,
  from: 0,
  to: 1,
  symbol: '›',
  pill: '旧字→新字体',
  label: 'もとの字：號',
  body: 'もとは「虎」を含む旧字「號」で、現代の新字体で右側の複雑な部分が省かれ「号」に略されました。'
};

/* 対: 旧字「對」→ 新字体「対」（eraCount=2） */
window.APP17_V2_HISTORY_JUMPS['対'] = {
  kind: 'simplify',
  strong: false,
  from: 1,
  to: 2,
  symbol: '›',
  pill: '旧字→新字体',
  label: 'もとの字：對',
  body: 'もとは向かい合う様子を表す旧字「對」で、現代の新字体で左側が「文」に略されました。'
};

/* 乗: 旧字「乘」→ 新字体「乗」（eraCount=2） */
window.APP17_V2_HISTORY_JUMPS['乗'] = {
  kind: 'simplify',
  strong: false,
  from: 1,
  to: 2,
  symbol: '›',
  pill: '旧字→新字体',
  label: 'もとの字：乘',
  body: 'もとは木の上に人が立つ旧字「乘」で、現代の新字体で「乗」に整えられました。'
};

/* 歯: 旧字「齒」→ 新字体「歯」（eraCount=2） */
window.APP17_V2_HISTORY_JUMPS['歯'] = {
  kind: 'simplify',
  strong: false,
  from: 1,
  to: 2,
  symbol: '›',
  pill: '旧字→新字体',
  label: 'もとの字：齒',
  body: 'もとは口の中に歯が並ぶ旧字「齒」で、現代の新字体で「歯」に略されました。'
};

/* 発: 旧字「發」→ 新字体「発」（eraCount=2） */
window.APP17_V2_HISTORY_JUMPS['発'] = {
  kind: 'simplify',
  strong: false,
  from: 1,
  to: 2,
  symbol: '›',
  pill: '旧字→新字体',
  label: 'もとの字：發',
  body: 'もとは両足と弓矢を表す旧字「發」で、現代の新字体で「発」に略されました。'
};

/* 実: 旧字「實」→ 新字体「実」（eraCount=2） */
window.APP17_V2_HISTORY_JUMPS['実'] = {
  kind: 'simplify',
  strong: false,
  from: 1,
  to: 2,
  symbol: '›',
  pill: '旧字→新字体',
  label: 'もとの字：實',
  body: 'もとは屋根の下に詰まった宝を置いた旧字「實」で、現代の新字体で中が簡略化されました。'
};

/* 緑: 旧字「綠」→ 新字体「緑」（eraCount=1） */
window.APP17_V2_HISTORY_JUMPS['緑'] = {
  kind: 'simplify',
  strong: false,
  from: 0,
  to: 1,
  symbol: '›',
  pill: '旧字→新字体',
  label: 'もとの字：綠',
  body: 'もとは旧字「綠」と書かれていましたが、現代の新字体で「緑」に略されました。'
};

/* 横: 旧字「橫」→ 新字体「横」（eraCount=1） */
window.APP17_V2_HISTORY_JUMPS['横'] = {
  kind: 'simplify',
  strong: false,
  from: 0,
  to: 1,
  symbol: '›',
  pill: '旧字→新字体',
  label: 'もとの字：橫',
  body: 'もとは旧字「橫」と書かれていましたが、現代の新字体で「横」に略されました。'
};

/* 礼: 旧字「禮」→ 新字体「礼」（eraCount=2） */
window.APP17_V2_HISTORY_JUMPS['礼'] = {
  kind: 'simplify',
  strong: false,
  from: 1,
  to: 2,
  symbol: '›',
  pill: '旧字→新字体',
  label: 'もとの字：禮',
  body: 'もとは「示＋豊」の旧字「禮」で、現代の新字体で「礼」に略されました。'
};

/* 悪: 旧字「惡」→ 新字体「悪」（eraCount=1） */
window.APP17_V2_HISTORY_JUMPS['悪'] = {
  kind: 'simplify',
  strong: false,
  from: 0,
  to: 1,
  symbol: '›',
  pill: '旧字→新字体',
  label: 'もとの字：惡',
  body: 'もとは「亞＋心」の旧字「惡」で、現代の新字体で上の「亞」が「亜」に略されました。'
};

/* --- 小学 4 年生（25 字） --- */

/* 挙: 旧字「舉」→ 新字体「挙」（eraCount=2） */
window.APP17_V2_HISTORY_JUMPS['挙'] = {
  kind: 'simplify',
  strong: false,
  from: 1,
  to: 2,
  symbol: '›',
  pill: '旧字→新字体',
  label: 'もとの字：舉',
  body: 'もとは旧字「舉」と書かれていましたが、現代の新字体で「挙」に略されました。'
};

/* 辺: 旧字「邊」→ 新字体「辺」（eraCount=2） */
window.APP17_V2_HISTORY_JUMPS['辺'] = {
  kind: 'simplify',
  strong: false,
  from: 1,
  to: 2,
  symbol: '›',
  pill: '旧字→新字体',
  label: 'もとの字：邊',
  body: 'もとは旧字「邊」と書かれていましたが、現代の新字体で「辺」に略されました。'
};

/* 争: 旧字「爭」→ 新字体「争」（eraCount=2） */
window.APP17_V2_HISTORY_JUMPS['争'] = {
  kind: 'simplify',
  strong: false,
  from: 1,
  to: 2,
  symbol: '›',
  pill: '旧字→新字体',
  label: 'もとの字：爭',
  body: 'もとは旧字「爭」と書かれていましたが、現代の新字体で「争」に略されました。'
};

/* 戦: 旧字「戰」→ 新字体「戦」（eraCount=1） */
window.APP17_V2_HISTORY_JUMPS['戦'] = {
  kind: 'simplify',
  strong: false,
  from: 0,
  to: 1,
  symbol: '›',
  pill: '旧字→新字体',
  label: 'もとの字：戰',
  body: 'もとは旧字「戰」と書かれていましたが、現代の新字体で「戦」に略されました。'
};

/* 産: 旧字「產」→ 新字体「産」（eraCount=2） */
window.APP17_V2_HISTORY_JUMPS['産'] = {
  kind: 'simplify',
  strong: false,
  from: 1,
  to: 2,
  symbol: '›',
  pill: '旧字→新字体',
  label: 'もとの字：產',
  body: 'もとは旧字「產」と書かれていましたが、現代の新字体で「産」に略されました。'
};

/* 帯: 旧字「帶」→ 新字体「帯」（eraCount=2） */
window.APP17_V2_HISTORY_JUMPS['帯'] = {
  kind: 'simplify',
  strong: false,
  from: 1,
  to: 2,
  symbol: '›',
  pill: '旧字→新字体',
  label: 'もとの字：帶',
  body: 'もとは旧字「帶」と書かれていましたが、現代の新字体で「帯」に略されました。'
};

/* 覚: 旧字「覺」→ 新字体「覚」（eraCount=1） */
window.APP17_V2_HISTORY_JUMPS['覚'] = {
  kind: 'simplify',
  strong: false,
  from: 0,
  to: 1,
  symbol: '›',
  pill: '旧字→新字体',
  label: 'もとの字：覺',
  body: 'もとは旧字「覺」と書かれていましたが、現代の新字体で「覚」に略されました。'
};

/* 変: 旧字「變」→ 新字体「変」（eraCount=2） */
window.APP17_V2_HISTORY_JUMPS['変'] = {
  kind: 'simplify',
  strong: false,
  from: 1,
  to: 2,
  symbol: '›',
  pill: '旧字→新字体',
  label: 'もとの字：變',
  body: 'もとは旧字「變」と書かれていましたが、現代の新字体で「変」に略されました。'
};

/* 観: 旧字「觀」→ 新字体「観」（eraCount=1） */
window.APP17_V2_HISTORY_JUMPS['観'] = {
  kind: 'simplify',
  strong: false,
  from: 0,
  to: 1,
  symbol: '›',
  pill: '旧字→新字体',
  label: 'もとの字：觀',
  body: 'もとは旧字「觀」と書かれていましたが、現代の新字体で「観」に略されました。'
};

/* 験: 旧字「驗」→ 新字体「験」（eraCount=1） */
window.APP17_V2_HISTORY_JUMPS['験'] = {
  kind: 'simplify',
  strong: false,
  from: 0,
  to: 1,
  symbol: '›',
  pill: '旧字→新字体',
  label: 'もとの字：驗',
  body: 'もとは旧字「驗」と書かれていましたが、現代の新字体で「験」に略されました。'
};

/* 栄: 旧字「榮」→ 新字体「栄」（eraCount=1） */
window.APP17_V2_HISTORY_JUMPS['栄'] = {
  kind: 'simplify',
  strong: false,
  from: 0,
  to: 1,
  symbol: '›',
  pill: '旧字→新字体',
  label: 'もとの字：榮',
  body: 'もとは旧字「榮」と書かれていましたが、現代の新字体で「栄」に略されました。'
};

/* 児: 旧字「兒」→ 新字体「児」（eraCount=2） */
window.APP17_V2_HISTORY_JUMPS['児'] = {
  kind: 'simplify',
  strong: false,
  from: 1,
  to: 2,
  symbol: '›',
  pill: '旧字→新字体',
  label: 'もとの字：兒',
  body: 'もとは旧字「兒」と書かれていましたが、現代の新字体で「児」に略されました。'
};

/* 塩: 旧字「鹽」→ 新字体「塩」（eraCount=1） */
window.APP17_V2_HISTORY_JUMPS['塩'] = {
  kind: 'simplify',
  strong: false,
  from: 0,
  to: 1,
  symbol: '›',
  pill: '旧字→新字体',
  label: 'もとの字：鹽',
  body: 'もとは旧字「鹽」と書かれていましたが、現代の新字体で「塩」に略されました。'
};

/* 巣: 旧字「巢」→ 新字体「巣」（eraCount=1） */
window.APP17_V2_HISTORY_JUMPS['巣'] = {
  kind: 'simplify',
  strong: false,
  from: 0,
  to: 1,
  symbol: '›',
  pill: '旧字→新字体',
  label: 'もとの字：巢',
  body: 'もとは旧字「巢」と書かれていましたが、現代の新字体で「巣」に略されました。'
};

/* 単: 旧字「單」→ 新字体「単」（eraCount=2） */
window.APP17_V2_HISTORY_JUMPS['単'] = {
  kind: 'simplify',
  strong: false,
  from: 1,
  to: 2,
  symbol: '›',
  pill: '旧字→新字体',
  label: 'もとの字：單',
  body: 'もとは旧字「單」と書かれていましたが、現代の新字体で「単」に略されました。'
};

/* 伝: 旧字「傳」→ 新字体「伝」（eraCount=2） */
window.APP17_V2_HISTORY_JUMPS['伝'] = {
  kind: 'simplify',
  strong: false,
  from: 1,
  to: 2,
  symbol: '›',
  pill: '旧字→新字体',
  label: 'もとの字：傳',
  body: 'もとは旧字「傳」と書かれていましたが、現代の新字体で「伝」に略されました。'
};

/* 続: 旧字「續」→ 新字体「続」（eraCount=2） */
window.APP17_V2_HISTORY_JUMPS['続'] = {
  kind: 'simplify',
  strong: false,
  from: 1,
  to: 2,
  symbol: '›',
  pill: '旧字→新字体',
  label: 'もとの字：續',
  body: 'もとは旧字「續」と書かれていましたが、現代の新字体で「続」に略されました。'
};

/* 説: 旧字「說」→ 新字体「説」（eraCount=1） */
window.APP17_V2_HISTORY_JUMPS['説'] = {
  kind: 'simplify',
  strong: false,
  from: 0,
  to: 1,
  symbol: '›',
  pill: '旧字→新字体',
  label: 'もとの字：說',
  body: 'もとは旧字「說」と書かれていましたが、現代の新字体で「説」に略されました。'
};

/* 徳: 旧字「德」→ 新字体「徳」（eraCount=2） */
window.APP17_V2_HISTORY_JUMPS['徳'] = {
  kind: 'simplify',
  strong: false,
  from: 1,
  to: 2,
  symbol: '›',
  pill: '旧字→新字体',
  label: 'もとの字：德',
  body: 'もとは旧字「德」と書かれていましたが、現代の新字体で「徳」に略されました。'
};

/* 縄: 旧字「繩」→ 新字体「縄」（eraCount=1） */
window.APP17_V2_HISTORY_JUMPS['縄'] = {
  kind: 'simplify',
  strong: false,
  from: 0,
  to: 1,
  symbol: '›',
  pill: '旧字→新字体',
  label: 'もとの字：繩',
  body: 'もとは旧字「繩」と書かれていましたが、現代の新字体で「縄」に略されました。'
};

/* 残: 旧字「殘」→ 新字体「残」（eraCount=1） */
window.APP17_V2_HISTORY_JUMPS['残'] = {
  kind: 'simplify',
  strong: false,
  from: 0,
  to: 1,
  symbol: '›',
  pill: '旧字→新字体',
  label: 'もとの字：殘',
  body: 'もとは旧字「殘」と書かれていましたが、現代の新字体で「残」に略されました。'
};

/* 参: 旧字「參」→ 新字体「参」（eraCount=2） */
window.APP17_V2_HISTORY_JUMPS['参'] = {
  kind: 'simplify',
  strong: false,
  from: 1,
  to: 2,
  symbol: '›',
  pill: '旧字→新字体',
  label: 'もとの字：參',
  body: 'もとは旧字「參」と書かれていましたが、現代の新字体で「参」に略されました。'
};

/* 焼: 旧字「燒」→ 新字体「焼」（eraCount=1） */
window.APP17_V2_HISTORY_JUMPS['焼'] = {
  kind: 'simplify',
  strong: false,
  from: 0,
  to: 1,
  symbol: '›',
  pill: '旧字→新字体',
  label: 'もとの字：燒',
  body: 'もとは旧字「燒」と書かれていましたが、現代の新字体で「焼」に略されました。'
};

/* 辞: 旧字「辭」→ 新字体「辞」（eraCount=2） */
window.APP17_V2_HISTORY_JUMPS['辞'] = {
  kind: 'simplify',
  strong: false,
  from: 1,
  to: 2,
  symbol: '›',
  pill: '旧字→新字体',
  label: 'もとの字：辭',
  body: 'もとは旧字「辭」と書かれていましたが、現代の新字体で「辞」に略されました。'
};

/* 労: 旧字「勞」→ 新字体「労」（eraCount=1） */
window.APP17_V2_HISTORY_JUMPS['労'] = {
  kind: 'simplify',
  strong: false,
  from: 0,
  to: 1,
  symbol: '›',
  pill: '旧字→新字体',
  label: 'もとの字：勞',
  body: 'もとは旧字「勞」と書かれていましたが、現代の新字体で「労」に略されました。'
};

/* --- 小学 5 年生（27 字） --- */

/* 価: 旧字「價」→ 新字体「価」（eraCount=1） */
window.APP17_V2_HISTORY_JUMPS['価'] = {
  kind: 'simplify',
  strong: false,
  from: 0,
  to: 1,
  symbol: '›',
  pill: '旧字→新字体',
  label: 'もとの字：價',
  body: 'もとは「亻＋賈」の旧字「價」で、現代の新字体で「賈」が「西」の形に略されました。'
};

/* 余: 旧字「餘」→ 新字体「余」（eraCount=2） */
window.APP17_V2_HISTORY_JUMPS['余'] = {
  kind: 'simplify',
  strong: false,
  from: 1,
  to: 2,
  symbol: '›',
  pill: '旧字→新字体',
  label: 'もとの字：餘',
  body: 'もとは「われ」を表す象形文字でしたが、「あまる」を表す旧字「餘」と統合され、現代の新字体で「余」に一本化されました。'
};

/* 鉱: 旧字「鑛」→ 新字体「鉱」（eraCount=1） */
window.APP17_V2_HISTORY_JUMPS['鉱'] = {
  kind: 'simplify',
  strong: false,
  from: 0,
  to: 1,
  symbol: '›',
  pill: '旧字→新字体',
  label: 'もとの字：鑛',
  body: '旧字「鑛」は金属を表す「金」と音符「廣」を合わせた形声文字で、現代の新字体で「廣」が「広」に略されました。'
};

/* 営: 旧字「營」→ 新字体「営」（eraCount=1） */
window.APP17_V2_HISTORY_JUMPS['営'] = {
  kind: 'simplify',
  strong: false,
  from: 0,
  to: 1,
  symbol: '›',
  pill: '旧字→新字体',
  label: 'もとの字：營',
  body: 'もとは二つの火と屋根・建物を表す旧字「營」で、現代の新字体で「営」に略されました。'
};

/* 囲: 旧字「圍」→ 新字体「囲」（eraCount=2） */
window.APP17_V2_HISTORY_JUMPS['囲'] = {
  kind: 'simplify',
  strong: false,
  from: 1,
  to: 2,
  symbol: '›',
  pill: '旧字→新字体',
  label: 'もとの字：圍',
  body: 'もとは旧字「圍」と書かれていましたが、現代の新字体で「囲」に略されました。'
};

/* 団: 旧字「團」→ 新字体「団」（eraCount=1） */
window.APP17_V2_HISTORY_JUMPS['団'] = {
  kind: 'simplify',
  strong: false,
  from: 0,
  to: 1,
  symbol: '›',
  pill: '旧字→新字体',
  label: 'もとの字：團',
  body: 'もとは「囗＋專」の旧字「團」で、現代の新字体で「專」が「寸」に略されました。'
};

/* 仮: 旧字「假」→ 新字体「仮」（eraCount=1） */
window.APP17_V2_HISTORY_JUMPS['仮'] = {
  kind: 'simplify',
  strong: false,
  from: 0,
  to: 1,
  symbol: '›',
  pill: '旧字→新字体',
  label: 'もとの字：假',
  body: 'もとは旧字「假」と書かれていましたが、現代の新字体で「仮」に略されました。'
};

/* 険: 旧字「險」→ 新字体「険」（eraCount=1） */
window.APP17_V2_HISTORY_JUMPS['険'] = {
  kind: 'simplify',
  strong: false,
  from: 0,
  to: 1,
  symbol: '›',
  pill: '旧字→新字体',
  label: 'もとの字：險',
  body: 'もとは旧字「險」と書かれていましたが、現代の新字体で「険」に略されました。'
};

/* 応: 旧字「應」→ 新字体「応」（eraCount=1） */
window.APP17_V2_HISTORY_JUMPS['応'] = {
  kind: 'simplify',
  strong: false,
  from: 0,
  to: 1,
  symbol: '›',
  pill: '旧字→新字体',
  label: 'もとの字：應',
  body: 'もとは「䧹＋心」の旧字「應」で、現代の新字体で上部の「䧹」が「广」に略されました。'
};

/* 断: 旧字「斷」→ 新字体「断」（eraCount=2） */
window.APP17_V2_HISTORY_JUMPS['断'] = {
  kind: 'simplify',
  strong: false,
  from: 1,
  to: 2,
  symbol: '›',
  pill: '旧字→新字体',
  label: 'もとの字：斷',
  body: 'もとは旧字「斷」と書かれていましたが、現代の新字体で「断」に略されました。'
};

/* 桜: 旧字「櫻」→ 新字体「桜」（eraCount=1） */
window.APP17_V2_HISTORY_JUMPS['桜'] = {
  kind: 'simplify',
  strong: false,
  from: 0,
  to: 1,
  symbol: '›',
  pill: '旧字→新字体',
  label: 'もとの字：櫻',
  body: 'もとは「木＋嬰」の旧字「櫻」で、現代の新字体で「嬰」が略されました。'
};

/* 雑: 旧字「雜」→ 新字体「雑」（eraCount=1） */
window.APP17_V2_HISTORY_JUMPS['雑'] = {
  kind: 'simplify',
  strong: false,
  from: 0,
  to: 1,
  symbol: '›',
  pill: '旧字→新字体',
  label: 'もとの字：雜',
  body: 'もとは旧字「雜」と書かれていましたが、現代の新字体で「雑」に略されました。'
};

/* 賛: 旧字「贊」→ 新字体「賛」（eraCount=1） */
window.APP17_V2_HISTORY_JUMPS['賛'] = {
  kind: 'simplify',
  strong: false,
  from: 0,
  to: 1,
  symbol: '›',
  pill: '旧字→新字体',
  label: 'もとの字：贊',
  body: 'もとは旧字「贊」と書かれていましたが、現代の新字体で「賛」に略されました。'
};

/* 舎: 旧字「舍」→ 新字体「舎」（eraCount=2） */
window.APP17_V2_HISTORY_JUMPS['舎'] = {
  kind: 'simplify',
  strong: false,
  from: 1,
  to: 2,
  symbol: '›',
  pill: '旧字→新字体',
  label: 'もとの字：舍',
  body: 'もとは「舍」と書き、現代の新字体で上部の形が整えられ「舎」になりました。'
};

/* 条: 旧字「條」→ 新字体「条」（eraCount=1） */
window.APP17_V2_HISTORY_JUMPS['条'] = {
  kind: 'simplify',
  strong: false,
  from: 0,
  to: 1,
  symbol: '›',
  pill: '旧字→新字体',
  label: 'もとの字：條',
  body: 'もとは「木」と音符「攸」を合わせた旧字「條」で、現代の新字体で「条」に略されました。'
};

/* 状: 旧字「狀」→ 新字体「状」（eraCount=1） */
window.APP17_V2_HISTORY_JUMPS['状'] = {
  kind: 'simplify',
  strong: false,
  from: 0,
  to: 1,
  symbol: '›',
  pill: '旧字→新字体',
  label: 'もとの字：狀',
  body: 'もとは「爿＋犬」の旧字「狀」で、現代の新字体で「爿」が「丬」に略されました。'
};

/* 検: 旧字「檢」→ 新字体「検」（eraCount=1） */
window.APP17_V2_HISTORY_JUMPS['検'] = {
  kind: 'simplify',
  strong: false,
  from: 0,
  to: 1,
  symbol: '›',
  pill: '旧字→新字体',
  label: 'もとの字：檢',
  body: 'もとは旧字「檢」と書かれていましたが、現代の新字体で「検」に略されました。'
};

/* 総: 旧字「總」→ 新字体「総」（eraCount=1） */
window.APP17_V2_HISTORY_JUMPS['総'] = {
  kind: 'simplify',
  strong: false,
  from: 0,
  to: 1,
  symbol: '›',
  pill: '旧字→新字体',
  label: 'もとの字：總',
  body: 'もとは旧字「總」と書かれていましたが、現代の新字体で「総」に略されました。'
};

/* 属: 旧字「屬」→ 新字体「属」（eraCount=1） */
window.APP17_V2_HISTORY_JUMPS['属'] = {
  kind: 'simplify',
  strong: false,
  from: 0,
  to: 1,
  symbol: '›',
  pill: '旧字→新字体',
  label: 'もとの字：屬',
  body: 'もとは旧字「屬」と書かれていましたが、現代の新字体で「属」に略されました。'
};

/* 絶: 旧字「絕」→ 新字体「絶」（eraCount=2） */
window.APP17_V2_HISTORY_JUMPS['絶'] = {
  kind: 'simplify',
  strong: false,
  from: 1,
  to: 2,
  symbol: '›',
  pill: '旧字→新字体',
  label: 'もとの字：絕',
  body: 'もとは「絕」と書き、現代の新字体で「絶」の形に整えられました。'
};

/* 独: 旧字「獨」→ 新字体「独」（eraCount=1） */
window.APP17_V2_HISTORY_JUMPS['独'] = {
  kind: 'simplify',
  strong: false,
  from: 0,
  to: 1,
  symbol: '›',
  pill: '旧字→新字体',
  label: 'もとの字：獨',
  body: 'もとは旧字「獨」と書かれていましたが、現代の新字体で「独」に略されました。'
};

/* 増: 旧字「增」→ 新字体「増」（eraCount=2） */
window.APP17_V2_HISTORY_JUMPS['増'] = {
  kind: 'simplify',
  strong: false,
  from: 1,
  to: 2,
  symbol: '›',
  pill: '旧字→新字体',
  label: 'もとの字：增',
  body: 'もとは「土＋曾」の旧字「增」で、現代の新字体で右側の「曾」が「曽」に整えられました。'
};

/* 旧: 旧字「舊」→ 新字体「旧」（eraCount=2） */
window.APP17_V2_HISTORY_JUMPS['旧'] = {
  kind: 'simplify',
  strong: false,
  from: 1,
  to: 2,
  symbol: '›',
  pill: '旧字→新字体',
  label: 'もとの字：舊',
  body: 'もとは「舊」と書き、現代の新字体で下の「臼」をもとに「旧」に略されました。'
};

/* 経: 旧字「經」→ 新字体「経」（eraCount=1） */
window.APP17_V2_HISTORY_JUMPS['経'] = {
  kind: 'simplify',
  strong: false,
  from: 0,
  to: 1,
  symbol: '›',
  pill: '旧字→新字体',
  label: 'もとの字：經',
  body: 'もとは「糸＋巠」の旧字「經」で、現代の新字体で右側の部品が「圣」に略されました。'
};

/* 仏: 旧字「佛」→ 新字体「仏」（eraCount=1） */
window.APP17_V2_HISTORY_JUMPS['仏'] = {
  kind: 'simplify',
  strong: false,
  from: 0,
  to: 1,
  symbol: '›',
  pill: '旧字→新字体',
  label: 'もとの字：佛',
  body: 'もとは旧字「佛」と書かれていましたが、現代の新字体で「仏」に略されました。'
};

/* 豊: 旧字「豐」→ 新字体「豊」（eraCount=2） */
window.APP17_V2_HISTORY_JUMPS['豊'] = {
  kind: 'simplify',
  strong: false,
  from: 1,
  to: 2,
  symbol: '›',
  pill: '旧字→新字体',
  label: 'もとの字：豐',
  body: 'もとは玉と太鼓をささげる旧字「豐」で、現代の新字体で上部が簡略化されました。'
};

/* 歴: 旧字「歷」→ 新字体「歴」（eraCount=1） */
window.APP17_V2_HISTORY_JUMPS['歴'] = {
  kind: 'simplify',
  strong: false,
  from: 0,
  to: 1,
  symbol: '›',
  pill: '旧字→新字体',
  label: 'もとの字：歷',
  body: 'もとは旧字「歷」と書かれていましたが、現代の新字体で「歴」に略されました。'
};

/* --- 小学 6 年生（17 字） --- */

/* 拝: 旧字「拜」→ 新字体「拝」（eraCount=2） */
window.APP17_V2_HISTORY_JUMPS['拝'] = {
  kind: 'simplify',
  strong: false,
  from: 1,
  to: 2,
  symbol: '›',
  pill: '旧字→新字体',
  label: 'もとの字：拜',
  body: 'もとは両手を重ねておがむ旧字「拜」で、現代の新字体で右側が整理され「拝」になりました。'
};

/* 厳: 旧字「嚴」→ 新字体「厳」（eraCount=2） */
window.APP17_V2_HISTORY_JUMPS['厳'] = {
  kind: 'simplify',
  strong: false,
  from: 1,
  to: 2,
  symbol: '›',
  pill: '旧字→新字体',
  label: 'もとの字：嚴',
  body: 'もとは二つの口と音符「敢」を含む旧字「嚴」で、現代の新字体で上部の部品が略されました。'
};

/* 収: 旧字「收」→ 新字体「収」（eraCount=1） */
window.APP17_V2_HISTORY_JUMPS['収'] = {
  kind: 'simplify',
  strong: false,
  from: 0,
  to: 1,
  symbol: '›',
  pill: '旧字→新字体',
  label: 'もとの字：收',
  body: 'もとは「丩＋攵」の旧字「收」で、現代の新字体で「収」に略されました。'
};

/* 蚕: 旧字「蠶」→ 新字体「蚕」（eraCount=1） */
window.APP17_V2_HISTORY_JUMPS['蚕'] = {
  kind: 'simplify',
  strong: false,
  from: 0,
  to: 1,
  symbol: '›',
  pill: '旧字→新字体',
  label: 'もとの字：蠶',
  body: 'もとは虫が重なった旧字「蠶」で、現代の新字体で上部が「天」に略されました。'
};

/* 郷: 旧字「鄉」→ 新字体「郷」（eraCount=2） */
window.APP17_V2_HISTORY_JUMPS['郷'] = {
  kind: 'simplify',
  strong: false,
  from: 1,
  to: 2,
  symbol: '›',
  pill: '旧字→新字体',
  label: 'もとの字：鄉',
  body: 'もとは「鄉」と書き、現代の新字体で中央の形が整えられ「郷」になりました。'
};

/* 蔵: 旧字「藏」→ 新字体「蔵」（eraCount=1） */
window.APP17_V2_HISTORY_JUMPS['蔵'] = {
  kind: 'simplify',
  strong: false,
  from: 0,
  to: 1,
  symbol: '›',
  pill: '旧字→新字体',
  label: 'もとの字：藏',
  body: 'もとは「艹＋臧」の旧字「藏」で、現代の新字体で右側の部品が略されました。'
};

/* 権: 旧字「權」→ 新字体「権」（eraCount=1） */
window.APP17_V2_HISTORY_JUMPS['権'] = {
  kind: 'simplify',
  strong: false,
  from: 0,
  to: 1,
  symbol: '›',
  pill: '旧字→新字体',
  label: 'もとの字：權',
  body: 'もとは「木＋雚」の旧字「權」で、現代の新字体で右側の「雚」が略されました。'
};

/* 従: 旧字「從」→ 新字体「従」（eraCount=2） */
window.APP17_V2_HISTORY_JUMPS['従'] = {
  kind: 'simplify',
  strong: false,
  from: 1,
  to: 2,
  symbol: '›',
  pill: '旧字→新字体',
  label: 'もとの字：從',
  body: 'もとは「彳」に前の人のあとについて行く形を合わせた旧字「從」で、現代の新字体で部品が整えられ「従」になりました。'
};

/* 衆: 旧字「眾」→ 新字体「衆」（eraCount=2） */
window.APP17_V2_HISTORY_JUMPS['衆'] = {
  kind: 'simplify',
  strong: false,
  from: 1,
  to: 2,
  symbol: '›',
  pill: '旧字→新字体',
  label: 'もとの字：眾',
  body: 'もとは日（または血）の下に多くの人が並ぶ旧字「眾」で、現代の新字体で「衆」の形に整えられました。'
};

/* 処: 旧字「處」→ 新字体「処」（eraCount=2） */
window.APP17_V2_HISTORY_JUMPS['処'] = {
  kind: 'simplify',
  strong: false,
  from: 1,
  to: 2,
  symbol: '›',
  pill: '旧字→新字体',
  label: 'もとの字：處',
  body: 'もとは「處」と書き、現代の新字体で上の「虍」などが省かれ「処」に略されました。'
};

/* 宝: 旧字「寶」→ 新字体「宝」（eraCount=2） */
window.APP17_V2_HISTORY_JUMPS['宝'] = {
  kind: 'simplify',
  strong: false,
  from: 1,
  to: 2,
  symbol: '›',
  pill: '旧字→新字体',
  label: 'もとの字：寶',
  body: 'もとは屋根の下に玉や貝をしまった旧字「寶」で、現代の新字体で中が「玉」に略されました。'
};

/* 庁: 旧字「廳」→ 新字体「庁」（eraCount=1） */
window.APP17_V2_HISTORY_JUMPS['庁'] = {
  kind: 'simplify',
  strong: false,
  from: 0,
  to: 1,
  symbol: '›',
  pill: '旧字→新字体',
  label: 'もとの字：廳',
  body: 'もとは「广＋聽」の旧字「廳」で、現代の新字体で中が音符「丁」に略されました。'
};

/* 党: 旧字「黨」→ 新字体「党」（eraCount=1） */
window.APP17_V2_HISTORY_JUMPS['党'] = {
  kind: 'simplify',
  strong: false,
  from: 0,
  to: 1,
  symbol: '›',
  pill: '旧字→新字体',
  label: 'もとの字：黨',
  body: 'もとは「尚＋黑」の旧字「黨」で、現代の新字体で下の「黑」が「兄」の形に略されました。'
};

/* 届: 旧字「屆」→ 新字体「届」（eraCount=1） */
window.APP17_V2_HISTORY_JUMPS['届'] = {
  kind: 'simplify',
  strong: false,
  from: 0,
  to: 1,
  symbol: '›',
  pill: '旧字→新字体',
  label: 'もとの字：屆',
  body: 'もとは「尸」の中に古い部品が入った旧字「屆」で、現代の新字体で中が「由」に整えられました。'
};

/* 将: 旧字「將」→ 新字体「将」（eraCount=1） */
window.APP17_V2_HISTORY_JUMPS['将'] = {
  kind: 'simplify',
  strong: false,
  from: 0,
  to: 1,
  symbol: '›',
  pill: '旧字→新字体',
  label: 'もとの字：將',
  body: 'もとは「爿＋肉＋寸」の旧字「將」で、現代の新字体で「将」に略されました。'
};

/* 専: 旧字「專」→ 新字体「専」（eraCount=2） */
window.APP17_V2_HISTORY_JUMPS['専'] = {
  kind: 'simplify',
  strong: false,
  from: 1,
  to: 2,
  symbol: '›',
  pill: '旧字→新字体',
  label: 'もとの字：專',
  body: 'もとは「叀＋寸」の旧字「專」で、現代の新字体で「専」に略されました。'
};

/* 覧: 旧字「覽」→ 新字体「覧」（eraCount=1） */
window.APP17_V2_HISTORY_JUMPS['覧'] = {
  kind: 'simplify',
  strong: false,
  from: 0,
  to: 1,
  symbol: '›',
  pill: '旧字→新字体',
  label: 'もとの字：覽',
  body: 'もとは「監＋見」の旧字「覽」で、現代の新字体で上部の画数が略されました。'
};
