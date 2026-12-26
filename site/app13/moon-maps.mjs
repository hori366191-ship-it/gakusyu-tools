const NASA = 'https://science.nasa.gov/3d-resources/';
const PHOTOJOURNAL = 'https://science.nasa.gov/photojournal/';
const SSS = 'https://www.solarsystemscope.com/textures/';
const viking = 'バイキング探査機の観測画像（NASA/JPL/Solar System Simulator・USGS）';
const voyager = 'ボイジャー探査機のつなぎ合わせた画像（NASA/JPL・USGS）';
const uranian = 'ボイジャー2号のつなぎ合わせた画像（USGS／Tammy Becker・JPL/Caltech）';
const cassini = 'カッシーニの撮影装置によるつなぎ合わせた画像（NASA/JPL）';
const cassiniVoyager = 'カッシーニとボイジャーのつなぎ合わせた画像（NASA/JPL・Space Science Institute）';
const schenk = 'カッシーニが強調色でつなぎ合わせた画像（NASA/JPL-Caltech・Space Science Institute・Paul Schenk／LPI）';

function observed(href, description) {
  return {
    href, partial: false, coverageMap: false, aiEnhanced: false,
    note: `画像：${description}。`,
  };
}

function enhanced(href, description, partial = false) {
  return {
    href, partial, coverageMap: partial, aiEnhanced: true,
    note: `画像：${description}を参照し、画像生成AI（Gemini Nano Banana 3）で高解像度化・補完した表示用地図です。細部の質感や未観測域は実際の観測ではありません。`,
  };
}

function synthesized(href, description, partial = false, extra = '') {
  return {
    href, partial, coverageMap: partial, aiEnhanced: true,
    note: `画像：${description}の特徴をもとに、画像生成AI（Gemini Nano Banana 3）で作成した表示用地図です。実際の観測写真そのものではありません。${extra}`,
  };
}

export const MOON_MAPS = Object.freeze({
  moon: observed(SSS, 'LRO探査機の観測をもとにした高解像度地図（Solar System Scope 8K由来・CC BY 4.0、法線マップ付）'),
  phobos: enhanced(`${NASA}mars-phobos/`, viking),
  deimos: enhanced(`${NASA}mars-deimos/`, viking, true),
  io: synthesized('https://www.nasa.gov/image-article/map-of-jovian-moon-io/', 'ボイジャー1号・ガリレオによるイオ観測（NASA/JPL/USGS）', true),
  europa: synthesized(`${NASA}jupiter-europa/`, 'ボイジャー・ガリレオによるエウロパ観測（NASA/JPL/USGS）', true),
  ganymede: enhanced(`${NASA}jupiter-ganymede/`, voyager),
  callisto: enhanced(`${NASA}jupiter-callisto/`, voyager, true),
  mimas: enhanced(`${PHOTOJOURNAL}mimas-global-map-june-2017/`, cassini),
  enceladus: enhanced(`${PHOTOJOURNAL}color-maps-of-enceladus-2014/`, schenk),
  tethys: enhanced(`${PHOTOJOURNAL}map-of-tethys/`, cassiniVoyager),
  dione: enhanced(`${PHOTOJOURNAL}map-of-dione-october-2010/`, cassiniVoyager),
  rhea: enhanced('https://astrogeology.usgs.gov/search/map/rhea_cassini_voyager_global_mosaic_417m', `${cassiniVoyager}、PIA14928`),
  titan: synthesized(
    `${PHOTOJOURNAL}titan-global-map-june-2015/`,
    'カッシーニが可視光で捉えたタイタンの厚い大気（NASA/JPL-Caltech・Space Science Institute）',
    false,
    '近赤外線で透視した地表ではなく、厚い黄金色のもや（大気）に包まれた姿を表示しています。',
  ),
  iapetus: enhanced(`${PHOTOJOURNAL}color-maps-of-iapetus-2014/`, schenk),
  miranda: enhanced(`${NASA}uranus-miranda/`, uranian, true),
  ariel: enhanced(`${NASA}uranus-ariel/`, uranian, true),
  umbriel: enhanced(`${NASA}uranus-umbriel/`, uranian, true),
  titania: enhanced(`${NASA}uranus-titania/`, uranian, true),
  oberon: enhanced(`${NASA}uranus-oberon/`, `${uranian}のTIFF`, true),
  triton: synthesized(`${PHOTOJOURNAL}map-of-triton/`, 'ボイジャー2号によるトリトン観測（NASA/JPL・Paul Schenk／LPI）', true),
  nereid: {
    href: `${PHOTOJOURNAL}nereid/`, partial: true, coverageMap: false, aiEnhanced: true,
    label: '参考：ボイジャー2号の観測写真',
    note: '画像：ボイジャー2号の写真では細かな地形を判別できないため、3Dの表面は全体が画像生成AI（Gemini Nano Banana 3）による仮の質感です。観測地図ではありません。',
  },
});

export function moonMapNote(id) {
  return MOON_MAPS[id] ?? { note: '表面の画像データはありません。' };
}
