/* 漢字の成り立ち（app17）— 2年（海・晴・馬）
 * 分割パーツとして Core.registerPart で登録する。
 */
(function () {
  'use strict';
  const Core = (typeof window !== 'undefined' && window.KanjiOriginCore) || require('./core.js');
  const stroke = Core.stroke;
  const splitStroke = Core.splitStroke;
  const aux = Core.aux;
  const polar = Core.polar;
  const arcPath = Core.arcPath;

  // 太陽（晴の左部品）の幾何定数
  const SUN_CX = 22;
  const SUN_CY = 49;
  const SUN_R = 13;

  // 晴の太陽用・放射8方向の光線
  const sunRays = [0, 45, 90, 135, 180, 225, 270, 315].map((deg, idx) => {
    const p1 = polar(SUN_CX, SUN_CY, SUN_R + 3.4, deg);
    const p2 = polar(SUN_CX, SUN_CY, SUN_R + 7.2, deg);
    return aux(`M ${p1[0]} ${p1[1]} L ${p2[0]} ${p2[1]}`, 'semantic', {
      anchor: 'start',
      width: 2.0,
      delay: (idx % 4) * 0.025,
      count: 10
    });
  });

  const originNotes = {
    '海': {
      title: 'なぜ「氵」と「毎」で「うみ」なの？',
      sections: [
        {
          heading: '水の部首と音を表す「毎」',
          body: '「海」は、水を表す「氵（さんずい）」と、音を表す「毎」を組み合わせた形声文字です。「毎」は「マイ」と読み、古い音では「カイ」に近く、「海」の音「カイ」を表す部品になりました。'
        },
        {
          heading: '暗く深く広がる水のイメージ',
          body: '「毎」には覆われて暗い・深いというイメージも重ねられています。さんずいが水を表すことと合わせ、広くて深く、黒々とした水がどこまでも広がる「うみ」を表す字になりました。'
        }
      ]
    }
  };

  const items = [
    {
      char: '海',
      grade: 2,
      gyo: 'か',
      sortKana: 'かい',
      on: ['カイ'],
      kun: ['うみ'],
      category: '形声',
      memo: '水（氵）の意味と、音を表す「マイ→カイ（毎）」を合わせた字',
      semanticPart: '氵',
      phoneticPart: '毎',
      memoParts: [
        { text: '水（氵）', role: 'semantic' },
        { text: 'の意味と、音を表す「' },
        { text: 'マイ→カイ（毎）', role: 'phonetic' },
        { text: '」を合わせた字' }
      ],
      strokes: [
        // --- 意味部品: 氵（朱墨）3画 ---
        // 0: 氵一画目（点）→ 上にうねる波
        stroke(
          'semantic',
          'M 11 28 Q 17 19 23 27 Q 29 34 35 25',
          'M 21 16 Q 15 24 23 32',
          'M 16 17 L 26 26',
          { w0: 2.9, w1: 3.9, w2: 4.9 }
        ),
        // 1: 氵二画目（点）→ 中央をうねる波（古文字で3画目と交差しない長さ）
        stroke(
          'semantic',
          'M 9 50 Q 16 40 22 49 Q 28 57 35 47',
          'M 22 37 Q 15 45 21 53 Q 24 57 21 61',
          'M 11 39 L 22 48',
          { w0: 2.9, w1: 3.9, w2: 4.9 }
        ),
        // 2: 氵三画目（はね上げ）→ 寄せ返す下の波
        stroke(
          'semantic',
          'M 10 73 Q 17 63 23 71 Q 29 79 35 69',
          'M 13 82 Q 19 73 26 65',
          'M 12 84 Q 20 71 26 58',
          { w0: 2.9, w1: 3.9, w2: 5.0 }
        ),

        // --- 音部品: 毎（藍墨）6画 ---
        // 3: 毎一画目（左払いノ）→ 頭の上のかんざし飾り
        stroke(
          'phonetic',
          'M 60 19 Q 52 20 46 27',
          'M 54 14 Q 47 22 41 31',
          'M 53 12 Q 47 25 36 37',
          { w0: 2.7, w1: 3.8, w2: 4.6 }
        ),
        // 4: 毎二画目（横画）→ 髪を飾るかんざしの軸
        stroke(
          'phonetic',
          'M 47 27 Q 62 21 77 28',
          'M 46 26 Q 63 22 79 28',
          'M 46 25 L 84 25',
          { w0: 2.7, w1: 3.8, w2: 4.6 }
        ),
        // 5: 毎三画目（母の左縦〜下折れ）→ ひざまずく母の背中とひざ
        splitStroke(
          'phonetic',
          ['M 54 40 Q 44 56 47 73', 'M 47 73 Q 60 80 76 76'],
          ['M 48 39 Q 42 56 44 73', 'M 44 73 Q 58 76 74 78'],
          ['M 48 39 L 41 72', 'M 41 72 L 82 77'],
          [15, 14],
          { w0: 2.9, w1: 3.8, w2: 4.6 }
        ),
        // 6: 毎四画目（母の上横〜右縦〜はね）→ 座る母の前側の輪郭（背中・ひざと接続）
        splitStroke(
          'phonetic',
          ['M 54 40 Q 69 40 74 49', 'M 74 49 Q 79 63 76 76'],
          ['M 48 39 Q 63 39 74 42', 'M 74 42 Q 77 62 72 84'],
          ['M 48 39 L 76 39', 'M 76 39 L 73 84 Q 72 89 65 86'],
          [11, 18],
          { w0: 2.9, w1: 3.8, w2: 4.6 }
        ),
        // 7: 毎五画目（中の縦画）→ 着物の胸元の合わせ
        stroke(
          'phonetic',
          'M 62 46 Q 60 55 61 65',
          'M 62 46 Q 60 56 62 66',
          'M 61 39 L 58 75',
          { w0: 2.3, w1: 3.4, w2: 4.4 }
        ),
        // 8: 毎六画目（貫く横画）→ 前でそっと手を合わせる母の腕
        stroke(
          'phonetic',
          'M 48 56 Q 64 60 80 55',
          'M 40 56 Q 58 55 78 58',
          'M 34 56 L 88 56',
          { w0: 2.5, w1: 3.6, w2: 4.6 }
        )
      ],
      auxStrokes: [
        // 左（朱墨）: 主波と平行なうねりの繊細なさざ波
        aux('M 12 37 Q 18 30 23 36 Q 28 41 33 35', 'semantic', { anchor: 'start', width: 1.8, delay: 0.04, opacity: 0.65 }),
        aux('M 12 60 Q 18 53 23 59 Q 28 64 33 58', 'semantic', { anchor: 'start', width: 1.8, delay: 0.06, opacity: 0.65 }),
        aux('M 13 82 Q 19 75 24 81 Q 29 86 34 80', 'semantic', { anchor: 'start', width: 1.7, delay: 0.08, opacity: 0.55 }),
        // 右（藍墨）: かんざしの丸い玉飾り・おだやかな頭・帯の結び目
        aux(arcPath(45.5, 27, 2.2, 0, 360, 14), 'phonetic', { anchor: 'start', width: 1.9, delay: 0.04, count: 14 }),
        aux('M 55 40 C 52 33 56 26 63 26 C 70 26 73 33 69 40', 'phonetic', { anchor: 'start', width: 2.4, delay: 0.02, count: 22 }),
        aux('M 61 62 Q 67 65 70 61', 'phonetic', { anchor: 'start', width: 1.8, delay: 0.07 })
      ],
      fills: [
        // 左（朱墨）: 3本の波に沿った優しい波形リボン
        {
          d: 'M 10 28 Q 17 19 23 27 Q 29 34 35 25 L 35 32 Q 29 40 23 33 Q 17 26 10 35 Z',
          role: 'semantic',
          opacity: 0.16
        },
        {
          d: 'M 9 50 Q 16 40 22 49 Q 28 57 35 47 L 35 54 Q 28 63 22 55 Q 16 47 9 57 Z',
          role: 'semantic',
          opacity: 0.16
        },
        {
          d: 'M 10 73 Q 17 63 23 71 Q 29 79 35 69 L 35 76 Q 29 85 23 77 Q 17 70 10 80 Z',
          role: 'semantic',
          opacity: 0.16
        },
        // 右（藍墨）: 髪飾りをつけて正座する母の淡いシルエット
        {
          d: 'M 63 26 C 69 26 73 32 69 40 C 76 46 78 63 76 76 C 65 80 52 79 47 73 C 45 58 49 45 54 40 C 52 33 56 26 63 26 Z',
          role: 'phonetic',
          opacity: 0.14
        }
      ]
    },

    {
      char: '晴',
      grade: 2,
      gyo: 'さ',
      sortKana: 'せい',
      on: ['セイ'],
      kun: ['は・れる', 'は・らす'],
      category: '形声',
      memo: '太陽（日）の意味と、澄んだ音を表す「セイ（青）」を合わせた字',
      semanticPart: '日',
      phoneticPart: '青',
      memoParts: [
        { text: '太陽（日）', role: 'semantic' },
        { text: 'の意味と、澄んだ音を表す「' },
        { text: 'セイ（青）', role: 'phonetic' },
        { text: '」を合わせた字' }
      ],
      strokes: [
        // --- 意味部品: 日（朱墨）4画（s0 は数学的真円 cx=22, cy=49, r=13） ---
        // 0: 日一画目（左縦）→ 真円の左弧（270° → 125°）
        stroke(
          'semantic',
          arcPath(SUN_CX, SUN_CY, SUN_R, 270, 125, 22),
          'M 16 29 Q 11 49 16 69',
          'M 14 24 L 14 74',
          { w0: 2.8, w1: 3.9, w2: 4.7 }
        ),
        // 1: 日二画目（上横〜右縦）→ 真円の上〜右弧（270° → 360° → 55°）
        splitStroke(
          'semantic',
          [arcPath(SUN_CX, SUN_CY, SUN_R, 270, 360, 14), arcPath(SUN_CX, SUN_CY, SUN_R, 0, 55, 12)],
          ['M 16 29 Q 25 22 33 29', 'M 33 29 Q 38 49 33 69'],
          ['M 14 24 L 35 24', 'M 35 24 L 35 74'],
          [13, 16],
          { w0: 2.8, w1: 3.9, w2: 4.7 }
        ),
        // 2: 日三画目（中横）→ 太陽の芯のやわらかなきらめき
        stroke(
          'semantic',
          `M ${SUN_CX - 1.8} ${SUN_CY} Q ${SUN_CX} ${SUN_CY - 1.2} ${SUN_CX + 1.8} ${SUN_CY}`,
          'M 20 49 L 29 49',
          'M 14 48 L 35 48',
          { w0: 3.2, w1: 3.6, w2: 4.4 }
        ),
        // 3: 日四画目（下横）→ 真円の下を閉じる弧（125° → 55°）
        stroke(
          'semantic',
          arcPath(SUN_CX, SUN_CY, SUN_R, 125, 55, 18),
          'M 16 69 Q 25 75 33 69',
          'M 14 74 L 35 74',
          { w0: 2.8, w1: 3.9, w2: 4.7 }
        ),

        // --- 音部品: 青（藍墨）8画 ---
        // 4: 青一画目（上の横）→ 左の若葉のアーチ
        stroke(
          'phonetic',
          'M 48 27 Q 57 17 66 30',
          'M 51 24 Q 64 20 79 25',
          'M 46 22 L 84 22',
          { w0: 2.6, w1: 3.6, w2: 4.4 }
        ),
        // 5: 青二画目（縦画）→ 双葉の付け根から大地へ伸びる茎
        stroke(
          'phonetic',
          'M 66 30 Q 65 38 66 46',
          'M 65 14 L 65 44',
          'M 65 11 L 65 44',
          { w0: 2.7, w1: 3.7, w2: 4.5 }
        ),
        // 6: 青三画目（中の横）→ 右の若葉のアーチ
        stroke(
          'phonetic',
          'M 66 30 Q 75 17 84 27',
          'M 52 34 Q 65 30 78 35',
          'M 48 33 L 82 33',
          { w0: 2.6, w1: 3.6, w2: 4.4 }
        ),
        // 7: 青四画目（長い横）→ 若芽が生える大地
        stroke(
          'phonetic',
          'M 45 46 Q 66 44 88 46',
          'M 44 44 Q 65 43 87 44',
          'M 41 44 L 89 44',
          { w0: 2.8, w1: 3.7, w2: 4.5 }
        ),
        // 8: 青五画目（月の左縦）→ 井戸枠の左辺
        stroke(
          'phonetic',
          'M 50 56 L 50 85',
          'M 49 55 L 49 85',
          'M 50 54 L 50 88',
          { w0: 2.8, w1: 3.7, w2: 4.4 }
        ),
        // 9: 青六画目（月の上横〜右縦はね）→ 井戸枠の上辺〜右辺
        splitStroke(
          'phonetic',
          ['M 50 56 L 82 56', 'M 82 56 L 82 85'],
          ['M 49 55 L 81 55', 'M 81 55 L 81 85'],
          ['M 50 54 L 80 54', 'M 80 54 L 80 83 Q 80 89 72 86'],
          [13, 16],
          { w0: 2.8, w1: 3.7, w2: 4.4 }
        ),
        // 10: 青七画目（月の上中横）→ 井戸の水面のきらめき
        stroke(
          'phonetic',
          'M 58 70 Q 66 66 74 70',
          'M 57 69 Q 65 66 73 69',
          'M 50 65 L 80 65',
          { w0: 2.3, w1: 3.4, w2: 4.2 }
        ),
        // 11: 青八画目（月の下中横）→ 井戸枠の底辺
        stroke(
          'phonetic',
          'M 50 85 L 82 85',
          'M 49 85 L 81 85',
          'M 50 76 L 80 76',
          { w0: 2.8, w1: 3.7, w2: 4.3 }
        )
      ],
      auxStrokes: [
        ...sunRays,
        // 双葉（藍墨）の下の縁を丸く閉じる線
        aux('M 48 27 Q 56 35 66 31', 'phonetic', { anchor: 'start', width: 2.1, delay: 0.04 }),
        aux('M 84 27 Q 76 35 66 31', 'phonetic', { anchor: 'start', width: 2.1, delay: 0.04 }),
        // 井戸枠の中のさざ波
        aux('M 56 76 Q 66 73 76 76', 'phonetic', { anchor: 'start', width: 1.7, delay: 0.08, opacity: 0.62 })
      ],
      fills: [
        // 太陽（朱墨）の真円と完全に一致する淡塗り
        {
          d: `M ${SUN_CX - SUN_R} ${SUN_CY} A ${SUN_R} ${SUN_R} 0 1 0 ${SUN_CX + SUN_R} ${SUN_CY} A ${SUN_R} ${SUN_R} 0 1 0 ${SUN_CX - SUN_R} ${SUN_CY} Z`,
          role: 'semantic',
          opacity: 0.19
        },
        // 若芽の双葉（藍墨）の淡塗り
        {
          d: 'M 48 27 Q 57 17 66 30 Q 75 17 84 27 Q 76 35 66 31 Q 56 35 48 27 Z',
          role: 'phonetic',
          opacity: 0.16
        },
        // 井戸の水面（藍墨）の淡塗り
        {
          d: 'M 50 56 L 82 56 L 82 85 L 50 85 Z',
          role: 'phonetic',
          opacity: 0.12
        }
      ]
    },

    {
      char: '馬',
      grade: 2,
      gyo: 'は',
      sortKana: 'ば',
      on: ['バ'],
      kun: ['うま', 'ま'],
      category: '象形',
      memo: 'たてがみをなびかせて立つ馬を横から見た形',
      memoParts: [{ text: 'たてがみをなびかせて立つ馬を横から見た形' }],
      strokes: [
        // 0: 左縦 → 左向きの顔先・あご・首〜胸
        stroke(
          'main',
          'M 27 25 Q 14 32 14 40 Q 19 45 27 42 Q 30 51 32 62',
          'M 24 20 Q 16 28 17 36 Q 23 39 30 39 L 30 62',
          'M 28 16 L 28 60',
          { w0: 3.0, w1: 3.8, w2: 4.7 }
        ),
        // 1: 上横 → 頭頂から風になびくたてがみ（上段）
        stroke(
          'main',
          'M 27 25 Q 40 19 52 25 Q 60 29 66 24',
          'M 24 20 Q 35 16 46 21 Q 54 25 60 22',
          'M 28 16 L 76 16',
          { w0: 2.7, w1: 3.7, w2: 4.6 }
        ),
        // 2: 中央縦 → 首筋・肩へ流れる芯の線（原形時は繊細に）
        stroke(
          'main',
          'M 35 28 Q 40 43 42 61',
          'M 38 22 Q 41 40 42 60',
          'M 52 16 L 52 60',
          { w0: 2.2, w1: 3.4, w2: 4.5 }
        ),
        // 3: 中上横 → 風になびくたてがみ（中段）
        stroke(
          'main',
          'M 33 34 Q 44 29 55 34 Q 63 37 70 33',
          'M 30 30 Q 41 26 53 31 Q 61 35 67 31',
          'M 28 31 L 74 31',
          { w0: 2.6, w1: 3.6, w2: 4.4 }
        ),
        // 4: 中下横 → 首の後ろ〜しなやかな背中
        stroke(
          'main',
          'M 36 46 Q 49 48 62 45 Q 72 42 80 46',
          'M 31 44 Q 44 43 56 44 Q 66 44 75 43',
          'M 28 45 L 74 45',
          { w0: 2.9, w1: 3.7, w2: 4.4 }
        ),
        // 5: 下横折れ鈎 → お腹〜腰〜垂れる尻尾
        splitStroke(
          'main',
          ['M 32 62 Q 52 65 73 59', 'M 73 59 Q 85 57 88 71 Q 90 80 85 87'],
          ['M 30 62 L 73 61', 'M 73 61 Q 81 66 83 84'],
          ['M 28 60 L 79 60', 'M 79 60 Q 80 79 74 88 L 66 84'],
          [14, 15],
          { w0: 3.0, w1: 3.9, w2: 4.8 }
        ),
        // 6: れっか1点目 → 左前脚
        stroke(
          'main',
          'M 34 62 Q 30 74 29 88',
          'M 31 62 Q 28 74 26 86',
          'M 24 70 Q 20 79 16 86',
          { w0: 2.9, w1: 3.7, w2: 4.5 }
        ),
        // 7: れっか2点目 → 右前脚
        stroke(
          'main',
          'M 43 63 Q 44 75 44 88',
          'M 42 62 Q 42 74 42 86',
          'M 38 70 Q 40 78 42 86',
          { w0: 2.9, w1: 3.7, w2: 4.4 }
        ),
        // 8: れっか3点目 → 左後脚
        stroke(
          'main',
          'M 63 61 Q 60 73 63 88',
          'M 61 61 Q 59 73 61 86',
          'M 53 70 Q 56 78 58 85',
          { w0: 2.9, w1: 3.7, w2: 4.4 }
        ),
        // 9: れっか4点目 → 右後脚
        stroke(
          'main',
          'M 72 59 Q 77 71 75 88',
          'M 71 61 Q 73 73 74 86',
          'M 66 69 Q 70 77 73 84',
          { w0: 2.9, w1: 3.7, w2: 4.4 }
        )
      ],
      auxStrokes: [
        // ピンと立つ馬の耳
        aux('M 27 25 L 30 14 L 35 24', 'main', { anchor: 'start', width: 2.4, delay: 0.02 }),
        // つぶらな目（小さな円弧）
        aux(arcPath(22.5, 31, 1.5, 0, 360, 14), 'main', { anchor: 'start', width: 2.2, delay: 0.04, count: 14 }),
        // 鼻先の呼吸孔
        aux('M 17 38 L 18.5 39', 'main', { anchor: 'start', width: 2.0, delay: 0.06, count: 8 }),
        // なびく尻尾の毛束
        aux('M 79 58 Q 91 65 89 82', 'main', { anchor: 'start', width: 1.9, delay: 0.07, opacity: 0.74 }),
        // 4本のひづめ（スマートな長さ）
        aux('M 26.5 88 L 31.5 88', 'main', { anchor: 'start', width: 2.2, delay: 0.09, count: 8 }),
        aux('M 41.5 88 L 46.5 88', 'main', { anchor: 'start', width: 2.2, delay: 0.09, count: 8 }),
        aux('M 60.5 88 L 65.5 88', 'main', { anchor: 'start', width: 2.2, delay: 0.09, count: 8 }),
        aux('M 72.5 88 L 77.5 88', 'main', { anchor: 'start', width: 2.2, delay: 0.09, count: 8 })
      ],
      fills: [
        // 横向きに立つ馬の淡いシルエット
        {
          d: 'M 27 25 Q 30 15 35 24 Q 44 33 43 46 Q 59 46 74 44 Q 84 46 82 59 Q 72 62 56 62 Q 42 63 32 62 Q 30 50 26 42 Q 17 44 14 39 Q 15 31 27 25 Z',
          role: 'horse',
          opacity: 0.15
        }
      ]
    },
  ];

  // 全収録字の最終段階を KanjiVG 公式現代字形へ統一
  items.forEach(function (item) {
    Core.withKvgModern(item, item.char);
  });

  Core.registerPart({ items: items, originNotes: originNotes });
})();
