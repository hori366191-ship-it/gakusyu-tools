/* 漢字の成り立ち（app17）— 小学5年生 バッチ 5
 * 収録字（24字）: 術・準・序・招・証・象・賞・条・状・常・情・織・職・制・性・政・勢・精・製・税・責・績・接・設
 * 現代漢字のストローク・筆順データ: KanjiVG (http://kanjivg.tagaini.net), Copyright (C) 2009-2023 Ulrich Apel, CC BY-SA 3.0
 */
(function () {
  'use strict';
  const Core = (typeof window !== 'undefined' && window.KanjiOriginCore) || require('./core.js');

  // 部品の成り立ち説明（形声文字の音符・意符）
  const componentOrigins = {
    "隹": "尾の短い鳥の形を表し、鳥や音を表す部品。",
    "广": "屋根のある建物を表す部首（まだれ）。",
    "予": "物を差し出す手の形から生まれ、序・予などの音を表す部品。",
    "召": "刀と口を合わせ、呼び寄せることを表す字。招・昭などの音を表す部品。",
    "正": "一と止を合わせ、まっすぐ正しいことを表す字。証・政などの音を表す部品。",
    "尚": "高く掲げる形を表し、賞・常などの音を表す部品。",
    "犬": "耳を立てた犬の形を表し、犬を表す部首（いぬへん）。",
    "爿": "寝台や板を縦に割った形を表し、状の音を表す古い部品。",
    "巾": "布を垂らした形を表し、布や織物を表す部首（はばへん）。",
    "青": "生と丹を合わせ、青々とした色や若さを表す字。情・精などの音を表す部品。",
    "耳": "耳の形を表し、耳や聞くことを表す部首（みみへん）。",
    "生": "草が土から生え出る形を表し、生命や生まれることを表す部首。",
    "埶": "木を植える形と丸いものを組み合わせ、勢・設などの音を表す部品。",
    "米": "米粒の形を表し、米や穀物を表す部首（こめへん）。",
    "衣": "衣服の形を表し、衣服を表す部首（ころもへん）。",
    "禾": "実をつけた稲の形を表し、穀物や稲を表す部首（のぎへん）。",
    "兌": "口からことばを出し、喜ぶ様子を表す字。税・説などの音を表す部品。",
    "朿": "先のとがった木の枝を表し、責の音を表す部品。",
    "責": "貝と朿を合わせ、借りたものを返すよう求めることを表す字。績の音を表す部品。",
    "妾": "立つ女と手を合わせた形から生まれ、接の音を表す部品。"
  };

  // 言語学的補足（? ダイアログ）
  const originNotes = {
    "術": {
      title: "なぜ「術」はこの形・意味に？",
      sections: [
        { heading: "道を表す「行」と音の「朮」", body: "「術」は、道を表す「行」と、音を表す「朮（ジュツ）」を合わせた形声文字です。道を行くように身につけるわざを表します。" },
        { heading: "わざ・方法の意味と使い方", body: "物事を行うための方法や、身につけたわざを意味し、「技術」「美術」「手術」などの言葉に使われます。音読みは「ジュツ」です。" }
      ]
    },
    "準": {
      title: "なぜ「準」はこの形・意味に？",
      sections: [
        { heading: "水と音の「隹」", body: "「準」は、水を表す「氵（水）」と、音を表す「隹（ジュン）」を合わせた形声文字です。もとは水準をはかる道具を表しました。" },
        { heading: "基準・したがう意味と使い方", body: "ものさしにする基準や、それに合わせることを意味し、「基準」「準備」「水準」などの言葉に使われます。音読みは「ジュン」です。" }
      ]
    },
    "序": {
      title: "なぜ「序」はこの形・意味に？",
      sections: [
        { heading: "建物と音の「予」", body: "「序」は、屋根のある建物を表す「广」と、音を表す「予（ジョ）」を合わせた形声文字です。もとは学校の建物を表しました。" },
        { heading: "順番・ならびの意味と使い方", body: "物事の並んでいる順番や、始まりのことを意味し、「順序」「秩序」「序文」などの言葉に使われます。音読みは「ジョ」です。" }
      ]
    },
    "招": {
      title: "なぜ「招」はこの形・意味に？",
      sections: [
        { heading: "手と音の「召」", body: "「招」は、手を表す「扌」と、音を表す「召（ショウ）」を合わせた形声文字です。手をふって人を呼ぶ様子を表します。" },
        { heading: "まねく・呼び寄せる意味と使い方", body: "人を呼び寄せること、また客として迎えることを意味し、「招待」「招集」「招き猫」などの言葉に使われます。音読みは「ショウ」、訓読みは「まねく」です。" }
      ]
    },
    "証": {
      title: "なぜ「証」はこの形・意味に？",
      sections: [
        { heading: "ことばと音の「正」", body: "「証」は、ことばを表す「言」と、音を表す「正（ショウ）」を合わせた形声文字です。ことばで正しいことを明らかにする意味を表します。" },
        { heading: "あかし・証明の意味と使い方", body: "事実を正しいと明らかにするしるしや、それを示すことを意味し、「証拠」「証明」「保証」などの言葉に使われます。音読みは「ショウ」、訓読みは「あかし」です。" }
      ]
    },
    "象": {
      title: "なぜ「象」はこの形・意味に？",
      sections: [
        { heading: "長い鼻の象の形", body: "「象」は、長い鼻を下にのばした象の姿をかたどった象形文字です。そこから、目に見える形やすがたを表すようにもなりました。" },
        { heading: "ぞう・すがたの意味と使い方", body: "動物の象のほか、物の形やようす、さまを意味し、「象徴」「現象」「対象」などの言葉に使われます。音読みは「ショウ」「ゾウ」、訓読みは「かたどる」です。" }
      ]
    },
    "賞": {
      title: "なぜ「賞」はこの形・意味に？",
      sections: [
        { heading: "たからの「貝」と音の「尚」", body: "「賞」は、たからを表す「貝」と、音を表す「尚（ショウ）」を合わせた形声文字です。功績に対してたからや名誉を与えることを表します。" },
        { heading: "ほめる・ほうびの意味と使い方", body: "すぐれた行いをほめたたえること、またそのしるしを意味し、「賞品」「賞金」「鑑賞」などの言葉に使われます。音読みは「ショウ」、訓読みは「ほめる」です。" }
      ]
    },
    "条": {
      title: "なぜ「条」はこの形・意味に？",
      sections: [
        { heading: "木と音の「攸」", body: "「条」は「條」の略字です。木を表す「木」と、音を表す「攸（ジョウ）」を合わせた形声文字で、もとは木の細い枝を表しました。" },
        { heading: "すじ・箇条の意味と使い方", body: "細長いすじや、文章の項目を意味し、「条件」「条約」「箇条」などの言葉に使われます。音読みは「ジョウ」です。" }
      ]
    },
    "状": {
      title: "なぜ「状」はこの形・意味に？",
      sections: [
        { heading: "犬と音の「爿」", body: "「状」は「狀」の略字です。犬を表す「犬」と、音を表す「爿（ジョウ）」を合わせた形声文字で、物の形やありさまを表します。" },
        { heading: "ありさま・わけの意味と使い方", body: "物事のようすや、ある条件のもとでの形を意味し、「状態」「形状」「症状」などの言葉に使われます。音読みは「ジョウ」です。" }
      ]
    },
    "常": {
      title: "なぜ「常」はこの形・意味に？",
      sections: [
        { heading: "布を表す「巾」と音の「尚」", body: "「常」は、布を表す「巾」と、音を表す「尚（ジョウ）」を合わせた形声文字です。もとは腰に巻く布（裳）を表しました。" },
        { heading: "つね・いつもの意味と使い方", body: "ふだんどおりであること、いつも変わらないことを意味し、「常識」「日常」「非常」などの言葉に使われます。音読みは「ジョウ」、訓読みは「つね」です。" }
      ]
    },
    "情": {
      title: "なぜ「情」はこの形・意味に？",
      sections: [
        { heading: "心と音の「青」", body: "「情」は、心を表す「忄」と、音を表す「青（ジョウ）」を合わせた形声文字です。心が感じることを表します。" },
        { heading: "こころ・ありさまの意味と使い方", body: "心にわき起こる気持ちや、物事のようすを意味し、「感情」「表情」「情報」などの言葉に使われます。音読みは「ジョウ」「セイ」、訓読みは「なさけ」です。" }
      ]
    },
    "織": {
      title: "なぜ「織」はこの形・意味に？",
      sections: [
        { heading: "糸と音の「戠」", body: "「織」は、糸を表す「糸」と、音を表す「戠（ショク）」を合わせた形声文字です。糸を組み合わせて布を作ることを表します。" },
        { heading: "おる・織物の意味と使い方", body: "たて糸とよこ糸を組み合わせて布を作ることを意味し、「織物」「組織」「編織」などの言葉に使われます。音読みは「ショク」「シキ」、訓読みは「おる」です。" }
      ]
    },
    "職": {
      title: "なぜ「職」はこの形・意味に？",
      sections: [
        { heading: "耳と音の「戠」", body: "「職」は、耳を表す「耳」と、音を表す「戠（ショク）」を合わせた形声文字です。もとは耳で聞き分けて受け持つ役目を表しました。" },
        { heading: "しごと・役目の意味と使い方", body: "自分が受け持つ仕事や役目を意味し、「職業」「職場」「就職」などの言葉に使われます。音読みは「ショク」です。" }
      ]
    },
    "制": {
      title: "なぜ「制」はこの形・意味に？",
      sections: [
        { heading: "刀で木を切る形", body: "「制」は、刀で木を切り整える様子をかたどった象形文字です。木を切りそろえることから、物事を整えて決まりを作る意味になりました。" },
        { heading: "きまり・治める意味と使い方", body: "物事を整えて定めること、またその決まりを意味し、「制度」「制限」「規制」などの言葉に使われます。音読みは「セイ」です。" }
      ]
    },
    "性": {
      title: "なぜ「性」はこの形・意味に？",
      sections: [
        { heading: "心と音の「生」", body: "「性」は、心を表す「忄」と、音を表す「生（セイ）」を合わせた形声文字です。生まれつき心にもっている性質を表します。" },
        { heading: "たち・性質の意味と使い方", body: "生まれつきのたちや、物事のもっている特徴を意味し、「性格」「性質」「特性」などの言葉に使われます。音読みは「セイ」「ショウ」、訓読みは「さが」です。" }
      ]
    },
    "政": {
      title: "なぜ「政」はこの形・意味に？",
      sections: [
        { heading: "働きを表す「攵」と音の「正」", body: "「政」は、人に働きかけることを表す「攵」と、音を表す「正（セイ）」を合わせた形声文字です。正しく国や人を治めることを表します。" },
        { heading: "まつりごと・政治の意味と使い方", body: "国や組織を正しく治めることを意味し、「政治」「行政」「政策」などの言葉に使われます。音読みは「セイ」「ショウ」、訓読みは「まつりごと」です。" }
      ]
    },
    "勢": {
      title: "なぜ「勢」はこの形・意味に？",
      sections: [
        { heading: "力と音の「埶」", body: "「勢」は、力を表す「力」と、音を表す「埶（セイ）」を合わせた形声文字です。物事が盛んに進む力を表します。" },
        { heading: "いきおい・力の意味と使い方", body: "物事が進むときの力の強さや、その様子を意味し、「勢力」「姿勢」「形勢」などの言葉に使われます。音読みは「セイ」、訓読みは「いきおい」です。" }
      ]
    },
    "精": {
      title: "なぜ「精」はこの形・意味に？",
      sections: [
        { heading: "米と音の「青」", body: "「精」は、米を表す「米」と、音を表す「青（セイ）」を合わせた形声文字です。もとは米をみがいて純粋な部分を選び取ることを表しました。" },
        { heading: "くわしい・こまかな・心の働き", body: "細かくゆきとどくこと、また気力や心の働きを意味し、「精米」「精密」「精神」などの言葉に使われます。音読みは「セイ」「ショウ」です。" }
      ]
    },
    "製": {
      title: "なぜ「製」はこの形・意味に？",
      sections: [
        { heading: "衣服と音の「制」", body: "「製」は、衣服を表す「衣」と、音を表す「制（セイ）」を合わせた形声文字です。もとは布を裁って衣服を作ることを表しました。" },
        { heading: "作る・品物の意味と使い方", body: "材料を加工して物を作ること、また作られた品を意味し、「製造」「製法」「製品」などの言葉に使われます。音読みは「セイ」です。" }
      ]
    },
    "税": {
      title: "なぜ「税」はこの形・意味に？",
      sections: [
        { heading: "稲と音の「兌」", body: "「税」は、稲を表す「禾」と、音を表す「兌（ゼイ）」を合わせた形声文字です。もとは収穫した米をとり立てることを表しました。" },
        { heading: "ぜい・税の意味と使い方", body: "国や地方に納めるお金を意味し、「税金」「消費税」「課税」などの言葉に使われます。音読みは「ゼイ」です。" }
      ]
    },
    "責": {
      title: "なぜ「責」はこの形・意味に？",
      sections: [
        { heading: "たからの「貝」と音の「朿」", body: "「責」は、たからを表す「貝」と、音を表す「朿（セキ）」を合わせた形声文字です。もとは借りたお金を返すよう求めることを表しました。" },
        { heading: "せめる・責任の意味と使い方", body: "相手のまちがいを取り立ててとがめること、また果たすべき務めを意味し、「責任」「責める」「引責」などの言葉に使われます。音読みは「セキ」、訓読みは「せめる」です。" }
      ]
    },
    "績": {
      title: "なぜ「績」はこの形・意味に？",
      sections: [
        { heading: "糸と音の「責」", body: "「績」は、糸を表す「糸」と、音を表す「責（セキ）」を合わせた形声文字です。もとは麻をつむいで糸にすることを表しました。" },
        { heading: "しあげた成果の意味と使い方", body: "やりとげた仕事や、積み上げた成果を意味し、「成績」「業績」「実績」などの言葉に使われます。音読みは「セキ」です。" }
      ]
    },
    "接": {
      title: "なぜ「接」はこの形・意味に？",
      sections: [
        { heading: "手と音の「妾」", body: "「接」は、手を表す「扌」と、音を表す「妾（セツ）」を合わせた形声文字です。手と手が触れ合うことを表します。" },
        { heading: "つぐ・つながる意味と使い方", body: "切れないようにつなぐこと、また近づいてふれ合うことを意味し、「接続」「接触」「面接」などの言葉に使われます。音読みは「セツ」、訓読みは「つぐ」です。" }
      ]
    },
    "設": {
      title: "なぜ「設」はこの形・意味に？",
      sections: [
        { heading: "ことばと音の「埶」", body: "「設」は、ことばを表す「言」と、音を表す「埶（セツ）」を合わせた形声文字です。もとは言葉で方針を決めることを表しました。" },
        { heading: "もうける・こしらえる意味と使い方", body: "新しく作り整えること、また用意することを意味し、「設置」「設定」「建設」などの言葉に使われます。音読みは「セツ」、訓読みは「もうける」です。" }
      ]
    }
  };

  // 24字の登録データ（軽量 v1 メタデータ。s2 は末尾の Core.withKvgModern で付与）
  const items = [
    {
      char: "術",
      grade: 5,
      gyo: "さ",
      sortKana: "じゅつ",
      on: ["ジュツ"],
      kun: [],
      category: "形声",
      semanticPart: "行",
      phoneticPart: "朮",
      memo: "行（道）の意味と、音を表す「朮（ジュツ）」を合わせた字",
      memoParts: [
        { text: "行", role: "semantic" },
        { text: "（道）の意味と、音を表す「" },
        { text: "朮", role: "phonetic" },
        { text: "（ジュツ）」を合わせた字" }
      ],
      strokes: [
        { role: "semantic" }, // 1
        { role: "semantic" }, // 2
        { role: "semantic" }, // 3
        { role: "phonetic" }, // 4
        { role: "phonetic" }, // 5
        { role: "phonetic" }, // 6
        { role: "phonetic" }, // 7
        { role: "phonetic" }, // 8
        { role: "semantic" }, // 9
        { role: "semantic" }, // 10
        { role: "semantic" } // 11
      ]
    },
    {
      char: "準",
      grade: 5,
      gyo: "さ",
      sortKana: "じゅん",
      on: ["ジュン"],
      kun: [],
      category: "形声",
      semanticPart: "水",
      phoneticPart: "隹",
      memo: "水（水）の意味と、音を表す「隹（ジュン）」を合わせた字",
      memoParts: [
        { text: "水", role: "semantic" },
        { text: "（水）の意味と、音を表す「" },
        { text: "隹", role: "phonetic" },
        { text: "（ジュン）」を合わせた字" }
      ],
      strokes: [
        { role: "semantic" }, // 1
        { role: "semantic" }, // 2
        { role: "semantic" }, // 3
        { role: "phonetic" }, // 4
        { role: "phonetic" }, // 5
        { role: "phonetic" }, // 6
        { role: "phonetic" }, // 7
        { role: "phonetic" }, // 8
        { role: "phonetic" }, // 9
        { role: "phonetic" }, // 10
        { role: "phonetic" }, // 11
        { role: "phonetic" }, // 12
        { role: "phonetic" } // 13
      ]
    },
    {
      char: "序",
      grade: 5,
      gyo: "さ",
      sortKana: "じょ",
      on: ["ジョ"],
      kun: [],
      category: "形声",
      semanticPart: "广",
      phoneticPart: "予",
      memo: "广（建物）の意味と、音を表す「予（ジョ）」を合わせた字",
      memoParts: [
        { text: "广", role: "semantic" },
        { text: "（建物）の意味と、音を表す「" },
        { text: "予", role: "phonetic" },
        { text: "（ジョ）」を合わせた字" }
      ],
      strokes: [
        { role: "semantic" }, // 1
        { role: "semantic" }, // 2
        { role: "semantic" }, // 3
        { role: "phonetic" }, // 4
        { role: "phonetic" }, // 5
        { role: "phonetic" }, // 6
        { role: "phonetic" } // 7
      ]
    },
    {
      char: "招",
      grade: 5,
      gyo: "ま",
      sortKana: "まねく",
      on: ["ショウ"],
      kun: ["まね・く"],
      category: "形声",
      semanticPart: "扌",
      phoneticPart: "召",
      memo: "扌（手）の意味と、音を表す「召（ショウ）」を合わせた字",
      memoParts: [
        { text: "扌", role: "semantic" },
        { text: "（手）の意味と、音を表す「" },
        { text: "召", role: "phonetic" },
        { text: "（ショウ）」を合わせた字" }
      ],
      strokes: [
        { role: "semantic" }, // 1
        { role: "semantic" }, // 2
        { role: "semantic" }, // 3
        { role: "phonetic" }, // 4
        { role: "phonetic" }, // 5
        { role: "phonetic" }, // 6
        { role: "phonetic" }, // 7
        { role: "phonetic" } // 8
      ]
    },
    {
      char: "証",
      grade: 5,
      gyo: "あ",
      sortKana: "あかし",
      on: ["ショウ"],
      kun: ["あかし"],
      category: "形声",
      semanticPart: "言",
      phoneticPart: "正",
      memo: "言（ことば）の意味と、音を表す「正（ショウ）」を合わせた字",
      memoParts: [
        { text: "言", role: "semantic" },
        { text: "（ことば）の意味と、音を表す「" },
        { text: "正", role: "phonetic" },
        { text: "（ショウ）」を合わせた字" }
      ],
      strokes: [
        { role: "semantic" }, // 1
        { role: "semantic" }, // 2
        { role: "semantic" }, // 3
        { role: "semantic" }, // 4
        { role: "semantic" }, // 5
        { role: "semantic" }, // 6
        { role: "semantic" }, // 7
        { role: "phonetic" }, // 8
        { role: "phonetic" }, // 9
        { role: "phonetic" }, // 10
        { role: "phonetic" }, // 11
        { role: "phonetic" } // 12
      ]
    },
    {
      char: "象",
      grade: 5,
      gyo: "さ",
      sortKana: "ぞう",
      on: ["ショウ","ゾウ"],
      kun: ["かたど・る"],
      category: "象形",
      memo: "長い鼻をもった象の姿をかたどった字",
      memoParts: [
        { text: "長い鼻をもった象の姿をかたどった字" }
      ],
      strokes: [
        { role: "main" }, // 1
        { role: "main" }, // 2
        { role: "main" }, // 3
        { role: "main" }, // 4
        { role: "main" }, // 5
        { role: "main" }, // 6
        { role: "main" }, // 7
        { role: "main" }, // 8
        { role: "main" }, // 9
        { role: "main" }, // 10
        { role: "main" }, // 11
        { role: "main" } // 12
      ]
    },
    {
      char: "賞",
      grade: 5,
      gyo: "は",
      sortKana: "ほめる",
      on: ["ショウ"],
      kun: ["ほ・める"],
      category: "形声",
      semanticPart: "貝",
      phoneticPart: "尚",
      memo: "貝（たから）の意味と、音を表す「尚（ショウ）」を合わせた字",
      memoParts: [
        { text: "貝", role: "semantic" },
        { text: "（たから）の意味と、音を表す「" },
        { text: "尚", role: "phonetic" },
        { text: "（ショウ）」を合わせた字" }
      ],
      strokes: [
        { role: "phonetic" }, // 1
        { role: "phonetic" }, // 2
        { role: "phonetic" }, // 3
        { role: "phonetic" }, // 4
        { role: "phonetic" }, // 5
        { role: "phonetic" }, // 6
        { role: "phonetic" }, // 7
        { role: "phonetic" }, // 8
        { role: "semantic" }, // 9
        { role: "semantic" }, // 10
        { role: "semantic" }, // 11
        { role: "semantic" }, // 12
        { role: "semantic" }, // 13
        { role: "semantic" }, // 14
        { role: "semantic" } // 15
      ]
    },
    {
      char: "条",
      grade: 5,
      gyo: "さ",
      sortKana: "じょう",
      on: ["ジョウ"],
      kun: [],
      category: "形声",
      semanticPart: "木",
      phoneticPart: "攸",
      memo: "木（木）の意味と、音を表す「攸（ジョウ）」を合わせた「條」の略字",
      memoParts: [
        { text: "木", role: "semantic" },
        { text: "（木）の意味と、音を表す「" },
        { text: "攸", role: "phonetic" },
        { text: "（ジョウ）」を合わせた「條」の略字" }
      ],
      strokes: [
        { role: "phonetic" }, // 1
        { role: "phonetic" }, // 2
        { role: "phonetic" }, // 3
        { role: "semantic" }, // 4
        { role: "semantic" }, // 5
        { role: "semantic" }, // 6
        { role: "semantic" } // 7
      ]
    },
    {
      char: "状",
      grade: 5,
      gyo: "さ",
      sortKana: "じょう",
      on: ["ジョウ"],
      kun: [],
      category: "形声",
      semanticPart: "犬",
      phoneticPart: "爿",
      memo: "犬（犬）の意味と、音を表す「爿（ジョウ）」を合わせた「狀」の略字",
      memoParts: [
        { text: "犬", role: "semantic" },
        { text: "（犬）の意味と、音を表す「" },
        { text: "爿", role: "phonetic" },
        { text: "（ジョウ）」を合わせた「狀」の略字" }
      ],
      strokes: [
        { role: "phonetic" }, // 1
        { role: "phonetic" }, // 2
        { role: "phonetic" }, // 3
        { role: "semantic" }, // 4
        { role: "semantic" }, // 5
        { role: "semantic" }, // 6
        { role: "semantic" } // 7
      ]
    },
    {
      char: "常",
      grade: 5,
      gyo: "た",
      sortKana: "つね",
      on: ["ジョウ"],
      kun: ["つね","とこ・しえ"],
      category: "形声",
      semanticPart: "巾",
      phoneticPart: "尚",
      memo: "巾（布）の意味と、音を表す「尚（ジョウ）」を合わせた字",
      memoParts: [
        { text: "巾", role: "semantic" },
        { text: "（布）の意味と、音を表す「" },
        { text: "尚", role: "phonetic" },
        { text: "（ジョウ）」を合わせた字" }
      ],
      strokes: [
        { role: "phonetic" }, // 1
        { role: "phonetic" }, // 2
        { role: "phonetic" }, // 3
        { role: "phonetic" }, // 4
        { role: "phonetic" }, // 5
        { role: "phonetic" }, // 6
        { role: "phonetic" }, // 7
        { role: "phonetic" }, // 8
        { role: "semantic" }, // 9
        { role: "semantic" }, // 10
        { role: "semantic" } // 11
      ]
    },
    {
      char: "情",
      grade: 5,
      gyo: "な",
      sortKana: "なさけ",
      on: ["ジョウ","セイ"],
      kun: ["なさ・け"],
      category: "形声",
      semanticPart: "忄",
      phoneticPart: "青",
      memo: "忄（心）の意味と、音を表す「青（ジョウ）」を合わせた字",
      memoParts: [
        { text: "忄", role: "semantic" },
        { text: "（心）の意味と、音を表す「" },
        { text: "青", role: "phonetic" },
        { text: "（ジョウ）」を合わせた字" }
      ],
      strokes: [
        { role: "semantic" }, // 1
        { role: "semantic" }, // 2
        { role: "semantic" }, // 3
        { role: "phonetic" }, // 4
        { role: "phonetic" }, // 5
        { role: "phonetic" }, // 6
        { role: "phonetic" }, // 7
        { role: "phonetic" }, // 8
        { role: "phonetic" }, // 9
        { role: "phonetic" }, // 10
        { role: "phonetic" } // 11
      ]
    },
    {
      char: "織",
      grade: 5,
      gyo: "あ",
      sortKana: "おる",
      on: ["ショク","シキ"],
      kun: ["お・る"],
      category: "形声",
      semanticPart: "糸",
      phoneticPart: "戠",
      memo: "糸（糸）の意味と、音を表す「戠（ショク）」を合わせた字",
      memoParts: [
        { text: "糸", role: "semantic" },
        { text: "（糸）の意味と、音を表す「" },
        { text: "戠", role: "phonetic" },
        { text: "（ショク）」を合わせた字" }
      ],
      strokes: [
        { role: "semantic" }, // 1
        { role: "semantic" }, // 2
        { role: "semantic" }, // 3
        { role: "semantic" }, // 4
        { role: "semantic" }, // 5
        { role: "semantic" }, // 6
        { role: "phonetic" }, // 7
        { role: "phonetic" }, // 8
        { role: "phonetic" }, // 9
        { role: "phonetic" }, // 10
        { role: "phonetic" }, // 11
        { role: "phonetic" }, // 12
        { role: "phonetic" }, // 13
        { role: "phonetic" }, // 14
        { role: "phonetic" }, // 15
        { role: "phonetic" }, // 16
        { role: "phonetic" }, // 17
        { role: "phonetic" } // 18
      ]
    },
    {
      char: "職",
      grade: 5,
      gyo: "さ",
      sortKana: "しょく",
      on: ["ショク"],
      kun: [],
      category: "形声",
      semanticPart: "耳",
      phoneticPart: "戠",
      memo: "耳（耳）の意味と、音を表す「戠（ショク）」を合わせた字",
      memoParts: [
        { text: "耳", role: "semantic" },
        { text: "（耳）の意味と、音を表す「" },
        { text: "戠", role: "phonetic" },
        { text: "（ショク）」を合わせた字" }
      ],
      strokes: [
        { role: "semantic" }, // 1
        { role: "semantic" }, // 2
        { role: "semantic" }, // 3
        { role: "semantic" }, // 4
        { role: "semantic" }, // 5
        { role: "semantic" }, // 6
        { role: "phonetic" }, // 7
        { role: "phonetic" }, // 8
        { role: "phonetic" }, // 9
        { role: "phonetic" }, // 10
        { role: "phonetic" }, // 11
        { role: "phonetic" }, // 12
        { role: "phonetic" }, // 13
        { role: "phonetic" }, // 14
        { role: "phonetic" }, // 15
        { role: "phonetic" }, // 16
        { role: "phonetic" }, // 17
        { role: "phonetic" } // 18
      ]
    },
    {
      char: "制",
      grade: 5,
      gyo: "さ",
      sortKana: "せい",
      on: ["セイ"],
      kun: [],
      category: "象形",
      memo: "刀で木を切り整える様子を表した字",
      memoParts: [
        { text: "刀で木を切り整える様子を表した字" }
      ],
      strokes: [
        { role: "main" }, // 1
        { role: "main" }, // 2
        { role: "main" }, // 3
        { role: "main" }, // 4
        { role: "main" }, // 5
        { role: "main" }, // 6
        { role: "main" }, // 7
        { role: "main" } // 8
      ]
    },
    {
      char: "性",
      grade: 5,
      gyo: "さ",
      sortKana: "さが",
      on: ["セイ","ショウ"],
      kun: ["さが"],
      category: "形声",
      semanticPart: "忄",
      phoneticPart: "生",
      memo: "忄（心）の意味と、音を表す「生（セイ）」を合わせた字",
      memoParts: [
        { text: "忄", role: "semantic" },
        { text: "（心）の意味と、音を表す「" },
        { text: "生", role: "phonetic" },
        { text: "（セイ）」を合わせた字" }
      ],
      strokes: [
        { role: "semantic" }, // 1
        { role: "semantic" }, // 2
        { role: "semantic" }, // 3
        { role: "phonetic" }, // 4
        { role: "phonetic" }, // 5
        { role: "phonetic" }, // 6
        { role: "phonetic" }, // 7
        { role: "phonetic" } // 8
      ]
    },
    {
      char: "政",
      grade: 5,
      gyo: "ま",
      sortKana: "まつりごと",
      on: ["セイ","ショウ"],
      kun: ["まつりごと"],
      category: "形声",
      semanticPart: "攵",
      phoneticPart: "正",
      memo: "攵（人に働きかける）の意味と、音を表す「正（セイ）」を合わせた字",
      memoParts: [
        { text: "攵", role: "semantic" },
        { text: "（人に働きかける）の意味と、音を表す「" },
        { text: "正", role: "phonetic" },
        { text: "（セイ）」を合わせた字" }
      ],
      strokes: [
        { role: "phonetic" }, // 1
        { role: "phonetic" }, // 2
        { role: "phonetic" }, // 3
        { role: "phonetic" }, // 4
        { role: "phonetic" }, // 5
        { role: "semantic" }, // 6
        { role: "semantic" }, // 7
        { role: "semantic" }, // 8
        { role: "semantic" } // 9
      ]
    },
    {
      char: "勢",
      grade: 5,
      gyo: "あ",
      sortKana: "いきおい",
      on: ["セイ"],
      kun: ["いきお・い"],
      category: "形声",
      semanticPart: "力",
      phoneticPart: "埶",
      memo: "力（力）の意味と、音を表す「埶（セイ）」を合わせた字",
      memoParts: [
        { text: "力", role: "semantic" },
        { text: "（力）の意味と、音を表す「" },
        { text: "埶", role: "phonetic" },
        { text: "（セイ）」を合わせた字" }
      ],
      strokes: [
        { role: "phonetic" }, // 1
        { role: "phonetic" }, // 2
        { role: "phonetic" }, // 3
        { role: "phonetic" }, // 4
        { role: "phonetic" }, // 5
        { role: "phonetic" }, // 6
        { role: "phonetic" }, // 7
        { role: "phonetic" }, // 8
        { role: "phonetic" }, // 9
        { role: "phonetic" }, // 10
        { role: "phonetic" }, // 11
        { role: "semantic" }, // 12
        { role: "semantic" } // 13
      ]
    },
    {
      char: "精",
      grade: 5,
      gyo: "さ",
      sortKana: "せい",
      on: ["セイ","ショウ"],
      kun: [],
      category: "形声",
      semanticPart: "米",
      phoneticPart: "青",
      memo: "米（米）の意味と、音を表す「青（セイ）」を合わせた字",
      memoParts: [
        { text: "米", role: "semantic" },
        { text: "（米）の意味と、音を表す「" },
        { text: "青", role: "phonetic" },
        { text: "（セイ）」を合わせた字" }
      ],
      strokes: [
        { role: "semantic" }, // 1
        { role: "semantic" }, // 2
        { role: "semantic" }, // 3
        { role: "semantic" }, // 4
        { role: "semantic" }, // 5
        { role: "semantic" }, // 6
        { role: "phonetic" }, // 7
        { role: "phonetic" }, // 8
        { role: "phonetic" }, // 9
        { role: "phonetic" }, // 10
        { role: "phonetic" }, // 11
        { role: "phonetic" }, // 12
        { role: "phonetic" }, // 13
        { role: "phonetic" } // 14
      ]
    },
    {
      char: "製",
      grade: 5,
      gyo: "さ",
      sortKana: "せい",
      on: ["セイ"],
      kun: [],
      category: "形声",
      semanticPart: "衣",
      phoneticPart: "制",
      memo: "衣（衣服）の意味と、音を表す「制（セイ）」を合わせた字",
      memoParts: [
        { text: "衣", role: "semantic" },
        { text: "（衣服）の意味と、音を表す「" },
        { text: "制", role: "phonetic" },
        { text: "（セイ）」を合わせた字" }
      ],
      strokes: [
        { role: "phonetic" }, // 1
        { role: "phonetic" }, // 2
        { role: "phonetic" }, // 3
        { role: "phonetic" }, // 4
        { role: "phonetic" }, // 5
        { role: "phonetic" }, // 6
        { role: "phonetic" }, // 7
        { role: "phonetic" }, // 8
        { role: "semantic" }, // 9
        { role: "semantic" }, // 10
        { role: "semantic" }, // 11
        { role: "semantic" }, // 12
        { role: "semantic" }, // 13
        { role: "semantic" } // 14
      ]
    },
    {
      char: "税",
      grade: 5,
      gyo: "さ",
      sortKana: "ぜい",
      on: ["ゼイ"],
      kun: [],
      category: "形声",
      semanticPart: "禾",
      phoneticPart: "兌",
      memo: "禾（稲）の意味と、音を表す「兌（ゼイ）」を合わせた字",
      memoParts: [
        { text: "禾", role: "semantic" },
        { text: "（稲）の意味と、音を表す「" },
        { text: "兌", role: "phonetic" },
        { text: "（ゼイ）」を合わせた字" }
      ],
      strokes: [
        { role: "semantic" }, // 1
        { role: "semantic" }, // 2
        { role: "semantic" }, // 3
        { role: "semantic" }, // 4
        { role: "semantic" }, // 5
        { role: "phonetic" }, // 6
        { role: "phonetic" }, // 7
        { role: "phonetic" }, // 8
        { role: "phonetic" }, // 9
        { role: "phonetic" }, // 10
        { role: "phonetic" }, // 11
        { role: "phonetic" } // 12
      ]
    },
    {
      char: "責",
      grade: 5,
      gyo: "さ",
      sortKana: "せめる",
      on: ["セキ"],
      kun: ["せ・める"],
      category: "形声",
      semanticPart: "貝",
      phoneticPart: "朿",
      memo: "貝（たから）の意味と、音を表す「朿（セキ）」を合わせた字",
      memoParts: [
        { text: "貝", role: "semantic" },
        { text: "（たから）の意味と、音を表す「" },
        { text: "朿", role: "phonetic" },
        { text: "（セキ）」を合わせた字" }
      ],
      strokes: [
        { role: "phonetic" }, // 1
        { role: "phonetic" }, // 2
        { role: "phonetic" }, // 3
        { role: "phonetic" }, // 4
        { role: "semantic" }, // 5
        { role: "semantic" }, // 6
        { role: "semantic" }, // 7
        { role: "semantic" }, // 8
        { role: "semantic" }, // 9
        { role: "semantic" }, // 10
        { role: "semantic" } // 11
      ]
    },
    {
      char: "績",
      grade: 5,
      gyo: "さ",
      sortKana: "せき",
      on: ["セキ"],
      kun: [],
      category: "形声",
      semanticPart: "糸",
      phoneticPart: "責",
      memo: "糸（糸）の意味と、音を表す「責（セキ）」を合わせた字",
      memoParts: [
        { text: "糸", role: "semantic" },
        { text: "（糸）の意味と、音を表す「" },
        { text: "責", role: "phonetic" },
        { text: "（セキ）」を合わせた字" }
      ],
      strokes: [
        { role: "semantic" }, // 1
        { role: "semantic" }, // 2
        { role: "semantic" }, // 3
        { role: "semantic" }, // 4
        { role: "semantic" }, // 5
        { role: "semantic" }, // 6
        { role: "phonetic" }, // 7
        { role: "phonetic" }, // 8
        { role: "phonetic" }, // 9
        { role: "phonetic" }, // 10
        { role: "phonetic" }, // 11
        { role: "phonetic" }, // 12
        { role: "phonetic" }, // 13
        { role: "phonetic" }, // 14
        { role: "phonetic" }, // 15
        { role: "phonetic" }, // 16
        { role: "phonetic" } // 17
      ]
    },
    {
      char: "接",
      grade: 5,
      gyo: "た",
      sortKana: "つぐ",
      on: ["セツ"],
      kun: ["つ・ぐ"],
      category: "形声",
      semanticPart: "扌",
      phoneticPart: "妾",
      memo: "扌（手）の意味と、音を表す「妾（セツ）」を合わせた字",
      memoParts: [
        { text: "扌", role: "semantic" },
        { text: "（手）の意味と、音を表す「" },
        { text: "妾", role: "phonetic" },
        { text: "（セツ）」を合わせた字" }
      ],
      strokes: [
        { role: "semantic" }, // 1
        { role: "semantic" }, // 2
        { role: "semantic" }, // 3
        { role: "phonetic" }, // 4
        { role: "phonetic" }, // 5
        { role: "phonetic" }, // 6
        { role: "phonetic" }, // 7
        { role: "phonetic" }, // 8
        { role: "phonetic" }, // 9
        { role: "phonetic" }, // 10
        { role: "phonetic" } // 11
      ]
    },
    {
      char: "設",
      grade: 5,
      gyo: "ま",
      sortKana: "もうける",
      on: ["セツ"],
      kun: ["もう・ける"],
      category: "形声",
      semanticPart: "言",
      phoneticPart: "埶",
      memo: "言（ことば）の意味と、音を表す「埶（セツ）」を合わせた字",
      memoParts: [
        { text: "言", role: "semantic" },
        { text: "（ことば）の意味と、音を表す「" },
        { text: "埶", role: "phonetic" },
        { text: "（セツ）」を合わせた字" }
      ],
      strokes: [
        { role: "semantic" }, // 1
        { role: "semantic" }, // 2
        { role: "semantic" }, // 3
        { role: "semantic" }, // 4
        { role: "semantic" }, // 5
        { role: "semantic" }, // 6
        { role: "semantic" }, // 7
        { role: "phonetic" }, // 8
        { role: "phonetic" }, // 9
        { role: "phonetic" }, // 10
        { role: "phonetic" } // 11
      ]
    }
  ];

  // 全収録字の最終段階を KanjiVG 公式現代字形へ統一
  items.forEach(function (item) {
    Core.withKvgModern(item, item.char);
  });

  Core.registerPart({
    componentOrigins: componentOrigins,
    originNotes: originNotes,
    items: items
  });
})();
