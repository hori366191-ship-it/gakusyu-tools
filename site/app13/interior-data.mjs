// 天体内部構造のデータと純粋ロジック。three に依存しないため Node のテストから直接読める。
// 3D 断面キャップの生成だけを interiors.mjs に分離している。
//
// 数値の扱い:
// - realOuter は実際の半径比の目安（0..1）。観測・推定にもとづく概算で、厳密値ではない。
// - visualOuter は断面表示用の半径比。薄い層（地球の地殻など）も見えるよう最小 0.035 の
//   厚みを確保しており、realOuter とは一致しない。depthText / note で実寸との差を明記する。

const NASA = 'https://science.nasa.gov';

// 層を構成する物質の種類。断面シェーダーのプロシージャル質感に対応する。
export const INTERIOR_MATERIALS = Object.freeze([
  'rock', 'metal', 'molten', 'mantle', 'plasma',
  'metallicHydrogen', 'gas', 'ice', 'ocean',
]);

function source(label, href) {
  return { label, href };
}

export const INTERIORS = Object.freeze({
  sun: {
    id: 'sun',
    summary: '中心では水素がヘリウムになる核融合{{fusion}}が起き、そのエネルギーが表面から放出されています。',
    note: '内部は直接見えません。太陽振動やニュートリノの観測から推定したモデルです。層の厚みは表示用に誇張しています。',
    sources: [
      source('NASA Sun Fact Sheet', `${NASA}/sun/facts/`),
      source('NASA Solar System Exploration: Sun', `${NASA}/sun/`),
    ],
    layers: [
      {
        id: 'core', name: '中心核', state: 'プラズマ{{plasma}}',
        realOuter: 0.25, visualOuter: 0.27,
        depthText: '中心から半径の約1/4', tempText: '約1,500万 ℃',
        composition: '水素・ヘリウムのプラズマ',
        color: '#fffbe0', accentColor: '#ffe47a', glow: 1.0, material: 'plasma',
        text: '核融合が起きるいちばん高温の場所。ここで生まれた光が外へ運ばれていきます。',
      },
      {
        id: 'radiative', name: '放射層', state: 'プラズマ',
        realOuter: 0.70, visualOuter: 0.70,
        depthText: '半径の約0.25〜0.70', tempText: '約700万〜200万 ℃',
        composition: '密度の高いプラズマ',
        color: '#ffce54', accentColor: '#ff9a2e', glow: 0.7, material: 'plasma',
        text: 'エネルギーが光となって、少しずつ外へ運ばれる層です。',
      },
      {
        id: 'convective', name: '対流層', state: 'プラズマ',
        realOuter: 0.99, visualOuter: 0.95,
        depthText: '半径の約0.70〜0.99', tempText: '約200万〜6,000 ℃',
        composition: '沸き上がるプラズマ',
        color: '#ff8c2e', accentColor: '#ff4d1a', glow: 0.55, material: 'plasma',
        text: '熱い物質が上へ、冷えた物質が下へと循環し、表面の粒状模様を作ります。',
      },
      {
        id: 'photosphere', name: '光球', state: 'プラズマ',
        realOuter: 1.0, visualOuter: 1.0,
        depthText: '表面', tempText: '約5,500 ℃',
        composition: '光を放つ薄い層',
        color: '#ffa83a', accentColor: '#ffe082', glow: 0.9, material: 'plasma',
        text: '私たちが「太陽の表面」として見ている層です。黒点もここにあります。',
      },
    ],
  },

  mercury: {
    id: 'mercury',
    summary: '大きな鉄の中心核と、それを包む岩石の層でできています。',
    note: '内部は推定モデルです。層の厚みは表示用に調整しています。',
    sources: [source('NASA Mercury Facts', `${NASA}/mercury/facts/`)],
    layers: [
      {
        id: 'core', name: '鉄の中心核', state: '固体に近い金属',
        realOuter: 0.83, visualOuter: 0.80,
        depthText: '半径の約83%まで', tempText: '推定 1,000〜2,000 ℃',
        composition: '鉄・ニッケル',
        color: '#9aa4b5', accentColor: '#dfe9ff', glow: 0.45, material: 'metal',
        text: '水星は半径にくらべて中心核がとても大きいのが特徴です。',
      },
      {
        id: 'mantle', name: 'マントル', state: '固体の岩石',
        realOuter: 0.99, visualOuter: 0.95,
        depthText: '中心核の外側', tempText: '数百 ℃',
        composition: 'ケイ酸塩岩石',
        color: '#7e6654', accentColor: '#b89578', glow: 0.2, material: 'mantle',
        text: '中心核を包む岩石の層です。',
      },
      {
        id: 'crust', name: '地殻', state: '固体の岩石',
        realOuter: 1.0, visualOuter: 1.0,
        depthText: '表面の薄い層', tempText: '昼は約430 ℃、夜は約-180 ℃',
        composition: 'ケイ酸塩岩石・クレーター',
        color: '#8e8680', accentColor: '#cfc7be', glow: 0.15, material: 'rock',
        text: 'クレーターに覆われた表面。大気がうすいため温度差が大きくなります。',
      },
    ],
  },

  venus: {
    id: 'venus',
    summary: '地球に似た岩石の層と、厚い二酸化炭素の大気を持ちます。',
    note: '内部は推定モデルです。大気層は断面では大きく誇張して描いています。',
    sources: [source('NASA Venus Facts', `${NASA}/venus/facts/`)],
    layers: [
      {
        id: 'core', name: '中心核', state: '金属',
        realOuter: 0.50, visualOuter: 0.50,
        depthText: '半径の約半分', tempText: '推定 4,000 ℃以上',
        composition: '鉄・ニッケル',
        color: '#e8a24c', accentColor: '#ffe29a', glow: 0.5, material: 'metal',
        text: '地球とよく似た大きさを持つ金星も、金属の中心核を持つとされます。',
      },
      {
        id: 'mantle', name: 'マントル', state: '高温の岩石',
        realOuter: 0.94, visualOuter: 0.90,
        depthText: '中心核の外側', tempText: '高温',
        composition: 'ケイ酸塩岩石',
        color: '#a83b1e', accentColor: '#e8773c', glow: 0.25, material: 'mantle',
        text: '岩石がゆっくり動く層です。',
      },
      {
        id: 'crust', name: '地殻', state: '固体の岩石',
        realOuter: 0.999, visualOuter: 0.95,
        depthText: '表面の薄い層', tempText: '約467 ℃',
        composition: '玄武岩質の岩石',
        color: '#b37d46', accentColor: '#ecc082', glow: 0.15, material: 'rock',
        text: '厚い大気の温室効果で、地表はとても高温になっています。',
      },
      {
        id: 'atmosphere', name: '大気', state: '気体',
        realOuter: 1.0, visualOuter: 1.0,
        depthText: '地表の上', tempText: '約460 ℃',
        composition: '二酸化炭素・硫酸{{sulfuric}}の雲',
        color: '#f5cf84', accentColor: '#fff4cc', glow: 0.35, material: 'gas',
        text: '大気はスーパーローテーション{{superRotation}}によって、惑星の自転より速く回っています。',
      },
    ],
  },

  earth: {
    id: 'earth',
    summary: '金属の中心核、岩石のマントル、うすい地殻からなる層構造を持ちます。',
    note: '内部は地震波の観測から推定したモデルです。地殻はとても薄いため、断面では厚みを誇張しています。',
    sources: [
      source('NASA Earth Facts', `${NASA}/earth/facts/`),
      source('USGS: Earth\'s Interior', 'https://www.usgs.gov/programs/earthquake-hazards/science/earths-interior'),
    ],
    layers: [
      {
        id: 'inner-core', name: '内核', state: '固体の金属',
        realOuter: 0.19, visualOuter: 0.20,
        depthText: '半径の約19%まで', tempText: '約5,000〜6,000 ℃',
        composition: '鉄・ニッケル',
        color: '#fff7d6', accentColor: '#ffe066', glow: 1.0, material: 'metal',
        text: '高い圧力で固体になっている金属の核です。',
      },
      {
        id: 'outer-core', name: '外核', state: '液体の金属',
        realOuter: 0.55, visualOuter: 0.55,
        depthText: '半径の約19〜55%', tempText: '約4,000〜5,000 ℃',
        composition: '溶けた鉄・ニッケル',
        color: '#ffaa22', accentColor: '#ff6611', glow: 0.8, material: 'molten',
        text: '液体の金属が流れることで、地球の磁場が作られています。',
      },
      {
        id: 'mantle', name: 'マントル', state: '高温の岩石',
        realOuter: 0.99, visualOuter: 0.95,
        depthText: '半径の約55〜99%', tempText: '約1,000〜3,700 ℃',
        composition: 'ケイ酸塩岩石',
        color: '#b52e18', accentColor: '#ff6a2b', glow: 0.35, material: 'mantle',
        text: '地球の体積の大部分を占める層です。',
      },
      {
        id: 'crust', name: '地殻', state: '固体の岩石',
        realOuter: 1.0, visualOuter: 1.0,
        depthText: '表面のごく薄い層（約5〜70 km）', tempText: '地表は約-89〜57 ℃',
        composition: '岩石・土壌・水',
        color: '#4c6078', accentColor: '#8cb4d8', glow: 0.12, material: 'rock',
        text: '生命が暮らす地表。この厚みは断面では大きく誇張しています。',
      },
    ],
  },

  mars: {
    id: 'mars',
    summary: '鉄を多く含む中心核と岩石のマントル、赤いちりの地殻でできています。',
    note: '内部は推定モデルです。層の厚みは表示用に調整しています。',
    sources: [source('NASA Mars Facts', `${NASA}/mars/facts/`)],
    layers: [
      {
        id: 'core', name: '中心核', state: '液体の金属',
        realOuter: 0.54, visualOuter: 0.54,
        depthText: '半径の約半分', tempText: '推定 1,500〜2,000 ℃',
        composition: '鉄・硫黄',
        color: '#e8964a', accentColor: '#ffd68a', glow: 0.55, material: 'molten',
        text: '火星の中心核は、地球より軽い元素を多く含むと考えられています。',
      },
      {
        id: 'mantle', name: 'マントル', state: '固体の岩石',
        realOuter: 0.97, visualOuter: 0.95,
        depthText: '中心核の外側', tempText: '高温',
        composition: 'ケイ酸塩岩石',
        color: '#943c24', accentColor: '#db7144', glow: 0.25, material: 'mantle',
        text: '火山活動の源になった岩石の層です。',
      },
      {
        id: 'crust', name: '地殻', state: '固体の岩石',
        realOuter: 1.0, visualOuter: 1.0,
        depthText: '表面の層', tempText: '昼は約20 ℃、夜は約-153 ℃',
        composition: '酸化鉄を含む岩石・ちり',
        color: '#d66c49', accentColor: '#ffb18a', glow: 0.15, material: 'rock',
        text: '酸化鉄のちりが赤く見える表面です。極には極冠{{polarCap}}があります。',
      },
    ],
  },

  jupiter: {
    id: 'jupiter',
    summary: '水素を主成分とする巨大な気体の惑星で、中心には岩石と金属の核があると考えられています。',
    note: '内部は推定モデルです。気体の層は断面では誇張して描いています。',
    sources: [
      source('NASA Jupiter Facts', `${NASA}/jupiter/facts/`),
      source('NASA Solar System Temperatures', `${NASA}/resource/solar-system-temperatures/`),
    ],
    layers: [
      {
        id: 'core', name: '中心核', state: '高圧の岩石',
        realOuter: 0.15, visualOuter: 0.20,
        depthText: '半径の約15%まで', tempText: '推定 20,000 ℃',
        composition: '岩石・金属（推定）',
        color: '#fff0c4', accentColor: '#ffd87a', glow: 0.9, material: 'rock',
        text: 'はっきりとは見えていませんが、高圧で縮んだ核があると考えられています。',
      },
      {
        id: 'metallic', name: '金属水素の層', state: '液体の金属',
        realOuter: 0.60, visualOuter: 0.72,
        depthText: '半径の約15〜60%', tempText: '数千〜1万 ℃',
        composition: '金属のように振る舞う水素',
        color: '#5e8fc4', accentColor: '#b8e4ff', glow: 0.5, material: 'metallicHydrogen',
        text: '強い圧力で水素が電気を通す状態になっている層です。',
      },
      {
        id: 'molecular', name: '分子水素の層', state: '液体',
        realOuter: 0.97, visualOuter: 0.95,
        depthText: '半径の約60〜97%', tempText: '約1,000〜6,000 ℃',
        composition: '液体の水素・ヘリウム',
        color: '#d69b72', accentColor: '#ffd5b0', glow: 0.35, material: 'gas',
        text: '気体と液体の境目がはっきりしない、なめらかな移り変わりの層です。',
      },
      {
        id: 'atmosphere', name: '大気', state: '気体',
        realOuter: 1.0, visualOuter: 1.0,
        depthText: 'いちばん外側', tempText: '雲頂は約-110 ℃',
        composition: '水素・ヘリウム・アンモニア',
        color: '#e8bc96', accentColor: '#fff0dc', glow: 0.4, material: 'gas',
        text: '明暗の縞と大赤斑が見える層です。ジェット気流{{jetStream}}が帯を作っています。',
      },
    ],
  },

  saturn: {
    id: 'saturn',
    summary: '木星とよく似た水素の惑星で、中心には岩石と金属の核があると考えられています。',
    note: '内部は推定モデルです。気体の層は断面では誇張して描いています。',
    sources: [source('NASA Saturn Facts', `${NASA}/saturn/facts/`)],
    layers: [
      {
        id: 'core', name: '中心核', state: '高圧の岩石',
        realOuter: 0.20, visualOuter: 0.24,
        depthText: '半径の約20%まで', tempText: '推定 1万 ℃以上',
        composition: '岩石・金属（推定）',
        color: '#fff2cc', accentColor: '#ffe088', glow: 0.8, material: 'rock',
        text: '土星の核は木星より大きく、質量も重いという推定があります。',
      },
      {
        id: 'metallic', name: '金属水素の層', state: '液体の金属',
        realOuter: 0.55, visualOuter: 0.58,
        depthText: '半径の約20〜55%', tempText: '数千〜1万 ℃',
        composition: '金属のように振る舞う水素',
        color: '#6e9cc8', accentColor: '#c8ecff', glow: 0.45, material: 'metallicHydrogen',
        text: '電気を通す水素の層が、土星の磁場を作っていると考えられています。',
      },
      {
        id: 'molecular', name: '分子水素の層', state: '液体',
        realOuter: 0.96, visualOuter: 0.95,
        depthText: '半径の約55〜96%', tempText: '約2,000〜5,000 ℃',
        composition: '液体の水素・ヘリウム',
        color: '#e8c27a', accentColor: '#ffebb8', glow: 0.3, material: 'gas',
        text: 'ヘリウムが雨のように降りていくという説があります。',
      },
      {
        id: 'atmosphere', name: '大気', state: '気体',
        realOuter: 1.0, visualOuter: 1.0,
        depthText: 'いちばん外側', tempText: '雲頂は約-140 ℃',
        composition: '水素・ヘリウム・アンモニア',
        color: '#f2d89b', accentColor: '#fff6da', glow: 0.35, material: 'gas',
        text: '淡い金色の縞が見える層です。',
      },
    ],
  },

  uranus: {
    id: 'uranus',
    summary: '岩石の核を、水やアンモニアなどの「氷」の層と水素の大気が包んでいます。',
    note: '内部は推定モデルです。大気の層は断面では誇張しています。',
    sources: [source('NASA Uranus Facts', `${NASA}/uranus/facts/`)],
    layers: [
      {
        id: 'core', name: '岩石の核', state: '固体',
        realOuter: 0.30, visualOuter: 0.26,
        depthText: '半径の約30%まで', tempText: '数千 ℃',
        composition: '岩石・金属',
        color: '#8c98a8', accentColor: '#d4e2f0', glow: 0.5, material: 'rock',
        text: '地球よりも大きな岩石の核があると考えられています。',
      },
      {
        id: 'ice', name: '氷のマントル', state: '熱い液体',
        realOuter: 0.80, visualOuter: 0.82,
        depthText: '半径の約30〜80%', tempText: '数千 ℃',
        composition: '水・アンモニア・メタンの混合物',
        color: '#2896a8', accentColor: '#80f5ff', glow: 0.35, material: 'ice',
        text: '「氷」と呼ばれますが、実際は熱くて流れている液体です。',
      },
      {
        id: 'atmosphere', name: '大気', state: '気体',
        realOuter: 1.0, visualOuter: 1.0,
        depthText: 'いちばん外側', tempText: '約-195 ℃',
        composition: '水素・ヘリウム・メタン',
        color: '#6ee6df', accentColor: '#d4fffc', glow: 0.4, material: 'gas',
        text: 'メタンが赤い光を吸収するため、青緑色に見えます。',
      },
    ],
  },

  neptune: {
    id: 'neptune',
    summary: '天王星とよく似た、岩石の核と氷の層を持つ惑星です。',
    note: '内部は推定モデルです。大気の層は断面では誇張しています。',
    sources: [source('NASA Neptune Facts', `${NASA}/neptune/facts/`)],
    layers: [
      {
        id: 'core', name: '岩石の核', state: '固体',
        realOuter: 0.28, visualOuter: 0.26,
        depthText: '半径の約28%まで', tempText: '数千 ℃',
        composition: '岩石・金属',
        color: '#8b96b2', accentColor: '#d6e0fa', glow: 0.5, material: 'rock',
        text: '海王星も大きな岩石の核を持つと考えられています。',
      },
      {
        id: 'ice', name: '氷のマントル', state: '熱い液体',
        realOuter: 0.78, visualOuter: 0.80,
        depthText: '半径の約28〜78%', tempText: '数千 ℃',
        composition: '水・アンモニア・メタンの混合物',
        color: '#265cc4', accentColor: '#7ec2ff', glow: 0.35, material: 'ice',
        text: '熱い液体の層が、惑星全体の熱の動きをになっています。',
      },
      {
        id: 'atmosphere', name: '大気', state: '気体',
        realOuter: 1.0, visualOuter: 1.0,
        depthText: 'いちばん外側', tempText: '約-200 ℃',
        composition: '水素・ヘリウム・メタン',
        color: '#658bf2', accentColor: '#c4d8ff', glow: 0.4, material: 'gas',
        text: '非常に速い風が吹く、青い大気の層です。',
      },
    ],
  },

  moon: {
    id: 'moon',
    summary: '小さな鉄の核と岩石のマントル、クレーターに覆われた地殻でできています。',
    note: '内部は推定モデルです。層の厚みは表示用に調整しています。',
    sources: [
      source('NASA Moon Facts', `${NASA}/moon/facts/`),
      source('NASA Moon: Formation', `${NASA}/moon/formation/`),
    ],
    layers: [
      {
        id: 'core', name: '小さな核', state: '固体に近い金属',
        realOuter: 0.20, visualOuter: 0.22,
        depthText: '半径の約20%まで', tempText: '推定 1,300〜1,500 ℃',
        composition: '鉄',
        color: '#c89d62', accentColor: '#ffe0a3', glow: 0.45, material: 'metal',
        text: '月の核は地球にくらべてとても小さいです。',
      },
      {
        id: 'mantle', name: 'マントル', state: '固体の岩石',
        realOuter: 0.96, visualOuter: 0.95,
        depthText: '核の外側', tempText: '高温',
        composition: 'ケイ酸塩岩石',
        color: '#7a746c', accentColor: '#b5aea2', glow: 0.2, material: 'mantle',
        text: '月の大部分を占める岩石の層です。',
      },
      {
        id: 'crust', name: '地殻', state: '固体の岩石',
        realOuter: 1.0, visualOuter: 1.0,
        depthText: '表面の層', tempText: '昼は約120 ℃、夜は約-170 ℃',
        composition: '岩石・レゴリス',
        color: '#a8a49c', accentColor: '#e6e2da', glow: 0.12, material: 'rock',
        text: 'クレーターと海が見える表面です。地球の潮汐{{tide}}にも関係しています。',
      },
    ],
  },

  io: {
    id: 'io',
    summary: '木星の引力で内部が熱せられ、火山活動がさかんな衛星です。',
    note: '内部は推定モデルです。層の厚みは表示用に調整しています。',
    sources: [source('NASA Io Facts', `${NASA}/jupiter/moons/io/`)],
    layers: [
      {
        id: 'core', name: '中心核', state: '金属',
        realOuter: 0.40, visualOuter: 0.42,
        depthText: '半径の約40%まで', tempText: '高温',
        composition: '鉄・硫黄化合物',
        color: '#e89a3c', accentColor: '#ffd57a', glow: 0.5, material: 'metal',
        text: 'イオの内部は、木星の強い潮汐力で熱せられています。',
      },
      {
        id: 'mantle', name: 'マントル', state: '部分的に溶けた岩石',
        realOuter: 0.97, visualOuter: 0.95,
        depthText: '核の外側', tempText: '高温',
        composition: 'ケイ酸塩岩石・マグマ',
        color: '#cc4a18', accentColor: '#ff9a38', glow: 0.4, material: 'molten',
        text: 'マグマが地表へ上がり、火山を噴き出させる層です。',
      },
      {
        id: 'crust', name: '地殻', state: '固体の岩石',
        realOuter: 1.0, visualOuter: 1.0,
        depthText: '表面の層', tempText: '約-140 ℃（火山周辺は高温）',
        composition: '硫黄・二酸化硫黄',
        color: '#ecd068', accentColor: '#fff2a8', glow: 0.2, material: 'rock',
        text: '硫黄化合物の色がまだらに見える表面です。',
      },
    ],
  },

  europa: {
    id: 'europa',
    summary: '氷の殻の下に液体の海があると考えられている衛星です。',
    note: '内部は推定モデルです。海と氷の殻の厚みは断面では大きく誇張しています。実際の氷の殻はもっと薄いという説もあります。',
    sources: [source('NASA Europa Facts', `${NASA}/jupiter/moons/europa/`)],
    layers: [
      {
        id: 'core', name: '岩石の核', state: '固体',
        realOuter: 0.35, visualOuter: 0.36,
        depthText: '半径の約35%まで', tempText: '高温',
        composition: '岩石・金属',
        color: '#8c7d70', accentColor: '#cbb8a6', glow: 0.45, material: 'rock',
        text: '氷の下の海のさらに下にある岩石の核です。',
      },
      {
        id: 'mantle', name: '岩石のマントル', state: '固体の岩石',
        realOuter: 0.90, visualOuter: 0.84,
        depthText: '核の外側', tempText: '高温',
        composition: 'ケイ酸塩岩石',
        color: '#6e635a', accentColor: '#a69586', glow: 0.25, material: 'mantle',
        text: '海の底にある岩石の層です。',
      },
      {
        id: 'ocean', name: '内部の海', state: '液体の水',
        realOuter: 0.97, visualOuter: 0.94,
        depthText: '氷の殻の下', tempText: '推定 0 ℃前後',
        composition: '液体の水・塩',
        color: '#1868c4', accentColor: '#6ee0ff', glow: 0.35, material: 'ocean',
        text: '生命が存在するかもしれない、液体の水の層です。',
      },
      {
        id: 'ice', name: '氷の殻', state: '固体の氷',
        realOuter: 1.0, visualOuter: 1.0,
        depthText: '表面の氷', tempText: '約-160 ℃',
        composition: '水の氷',
        color: '#cceeff', accentColor: '#ffffff', glow: 0.15, material: 'ice',
        text: '二重の稜線{{doubleRidge}}という筋模様が見える表面です。',
      },
    ],
  },

  ganymede: {
    id: 'ganymede',
    summary: '太陽系で最大の衛星で、自分自身の磁場を持つと考えられています。',
    note: '内部は推定モデルです。層の厚みは表示用に調整しています。',
    sources: [source('NASA Ganymede Facts', `${NASA}/jupiter/moons/ganymede/`)],
    layers: [
      {
        id: 'core', name: '鉄の核', state: '液体の金属',
        realOuter: 0.20, visualOuter: 0.22,
        depthText: '半径の約20%まで', tempText: '高温',
        composition: '鉄',
        color: '#c4a878', accentColor: '#ffebc2', glow: 0.6, material: 'molten',
        text: '固有磁場{{intrinsicField}}に関係する、金属の核です。',
      },
      {
        id: 'rock', name: '岩石のマントル', state: '固体の岩石',
        realOuter: 0.55, visualOuter: 0.56,
        depthText: '核の外側', tempText: '高温',
        composition: 'ケイ酸塩岩石',
        color: '#7a6f66', accentColor: '#b3a496', glow: 0.25, material: 'mantle',
        text: '核を包む岩石の層です。',
      },
      {
        id: 'ice-mantle', name: '氷のマントル', state: '固体の氷',
        realOuter: 0.95, visualOuter: 0.94,
        depthText: '岩石の外側', tempText: '低温',
        composition: '水の氷',
        color: '#5c9eb8', accentColor: '#b8ecff', glow: 0.2, material: 'ice',
        text: '厚い氷の層です。内部に海があるという説もあります。',
      },
      {
        id: 'crust', name: '氷の地殻', state: '固体の氷',
        realOuter: 1.0, visualOuter: 1.0,
        depthText: '表面の氷', tempText: '約-160 ℃',
        composition: '水の氷・岩石',
        color: '#a6a29c', accentColor: '#e0dcd4', glow: 0.12, material: 'ice',
        text: '明るい地域と暗い地域がまだらに見える表面です。',
      },
    ],
  },

  enceladus: {
    id: 'enceladus',
    summary: '南極から水蒸気を噴き出す、小さな氷の衛星です。',
    note: '内部は推定モデルです。海と氷の殻の厚みは断面では大きく誇張しています。',
    sources: [source('NASA Enceladus Facts', `${NASA}/saturn/moons/enceladus/`)],
    layers: [
      {
        id: 'core', name: '岩石の核', state: '固体',
        realOuter: 0.40, visualOuter: 0.62,
        depthText: '半径の約40%まで', tempText: '高温',
        composition: '岩石',
        color: '#888278', accentColor: '#c4bdb0', glow: 0.4, material: 'rock',
        text: '海の熱源に関わる岩石の核です。',
      },
      {
        id: 'ocean', name: '内部の海', state: '液体の水',
        realOuter: 0.62, visualOuter: 0.86,
        depthText: '核の外側', tempText: '推定 0 ℃前後',
        composition: '液体の水・塩',
        color: '#1c72cc', accentColor: '#78e8ff', glow: 0.35, material: 'ocean',
        text: '間欠泉{{geyser}}の水蒸気のもとになる海です。',
      },
      {
        id: 'ice', name: '氷の殻', state: '固体の氷',
        realOuter: 1.0, visualOuter: 1.0,
        depthText: '表面の氷', tempText: '約-200 ℃',
        composition: '水の氷',
        color: '#dcf4ff', accentColor: '#ffffff', glow: 0.15, material: 'ice',
        text: '太陽の光をよく反射する、白く明るい氷の表面です。',
      },
    ],
  },

  titan: {
    id: 'titan',
    summary: '厚い大気と液体のメタンの湖を持つ、土星最大の衛星です。',
    note: '内部は推定モデルです。大気と海の層は断面では誇張しています。',
    sources: [source('NASA Titan Facts', `${NASA}/saturn/moons/titan/`)],
    layers: [
      {
        id: 'core', name: '岩石の核', state: '固体',
        realOuter: 0.50, visualOuter: 0.52,
        depthText: '半径の約50%まで', tempText: '高温',
        composition: '岩石・金属',
        color: '#8c7e70', accentColor: '#c9b8a6', glow: 0.45, material: 'rock',
        text: 'タイタンの中心にある岩石の核です。',
      },
      {
        id: 'ice', name: '高圧の氷', state: '固体の氷',
        realOuter: 0.78, visualOuter: 0.80,
        depthText: '核の外側', tempText: '低温〜高温',
        composition: '高い圧力で固まった氷',
        color: '#5a90ad', accentColor: '#b4e4fa', glow: 0.22, material: 'ice',
        text: '強い圧力で特別な形の氷になっている層です。',
      },
      {
        id: 'ocean', name: '内部の海', state: '液体の水',
        realOuter: 0.85, visualOuter: 0.93,
        depthText: '氷の下', tempText: '推定 0 ℃前後',
        composition: '液体の水・アンモニア',
        color: '#1b69bf', accentColor: '#6cdcff', glow: 0.3, material: 'ocean',
        text: '表面の下に隠れた、水の海と考えられています。',
      },
      {
        id: 'crust', name: '氷の地殻と大気', state: '固体と気体',
        realOuter: 1.0, visualOuter: 1.0,
        depthText: '表面と大気', tempText: '約-180 ℃',
        composition: '水の氷・メタン・エタン{{ethane}}・窒素',
        color: '#e5a844', accentColor: '#ffe39c', glow: 0.25, material: 'gas',
        text: '液体のエタンの湖がある、橙色のもやに包まれた表面です。',
      },
    ],
  },
});

export const INTERIOR_IDS = Object.freeze(Object.keys(INTERIORS));

const TAU = Math.PI * 2;

// 1/4 カットアウェイの片側半角。両側で合計 90°（球の 1/4 くさび）になる。
export const CUT_HALF_ANGLE = Math.PI / 4;

export function interiorFor(id) {
  return INTERIORS[id];
}

export function hasInterior(id) {
  return Object.prototype.hasOwnProperty.call(INTERIORS, id);
}

// 角度を (-π, π] に正規化する。-π は π に丸めて、範囲の下端を含めない。
export function wrapAngle(rad) {
  let angle = rad % TAU;
  if (angle > Math.PI) angle -= TAU;
  else if (angle <= -Math.PI) angle += TAU;
  return angle;
}

// axial 空間のカメラ位置 (x, z) から、断面がカメラへ正対する切り取り方位角を返す。
// 原点 (0, 0) には向きが定まらないため 0 を返す。
export function computeCutYaw(localCamX, localCamZ) {
  if (localCamX === 0 && localCamZ === 0) return 0;
  return Math.atan2(localCamZ, localCamX);
}

// 水平方位角が切り取りくさびの内側かどうか。
export function isInCutWedge(azimuth, cutYaw, halfAngle) {
  return halfAngle > 0 && Math.abs(wrapAngle(azimuth - cutYaw)) < halfAngle;
}

// 正規化半径 r (0..1) に対応する層インデックス。内側から外側へ探す。
export function layerIndexAtRadius(layers, r) {
  if (!Array.isArray(layers) || layers.length === 0) return -1;
  const radius = Number.isFinite(r) ? Math.max(0, Math.min(1, r)) : 0;
  for (let i = 0; i < layers.length; i++) {
    if (radius < layers[i].visualOuter) return i;
  }
  return layers.length - 1;
}
