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
