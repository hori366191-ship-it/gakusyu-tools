// 中学生向けの用語解説。表示文字列の {{key}} をこの辞書で説明に変える。
// text は1〜2文。新しい難しい言葉を説明の中に持ち込まない。
const NASA = 'https://science.nasa.gov';

export const GLOSSARY = Object.freeze({
  sidereal: Object.freeze({
    term: '自転周期（恒星基準）',
    text: '地球は太陽の方を向くまで約24時間ですが、遠くの星を基準にすると約23時間56分です。公転のぶんを差し引いた、天体そのものの回転時間です。',
  }),
  eccentricity: Object.freeze({
    term: '離心率',
    text: '楕円がどれくらい細長いかを表す数です。0に近いほど円に近く、1に近いほど細長くなります。',
  }),
  inclination: Object.freeze({
    term: '軌道傾斜',
    text: '公転の面が、基準になる面からどれだけ傾いているかを表す角度です。',
  }),
  semimajor: Object.freeze({
    term: '軌道長半径',
    text: '楕円の長い方の半径です。公転の道の大きさを表す目安になります。',
  }),
  kepler: Object.freeze({
    term: 'ケプラーの法則',
    text: '惑星は太陽のまわりを、細長い円（楕円）の道で回り、太陽に近いほど速く動くという法則です。',
    href: `${NASA}/resource/orbits-and-keplers-laws/`,
  }),
  ellipse: Object.freeze({
    term: '楕円軌道',
    text: '円を細長くのばしたような、閉じた曲線の道です。惑星の公転の道は、少し細長い楕円になっています。',
  }),
  au: Object.freeze({
    term: '天文単位',
    text: '太陽と地球の平均の距離を1とする長さの単位です。1天文単位は約1億4,960万kmです。',
  }),
  resonance: Object.freeze({
    term: '軌道共鳴',
    text: '2つ以上の天体が、決まった回数の比で並ぶように公転することです。たとえば片方が2回回る間に、もう片方が1回回る関係です。',
  }),
  tide: Object.freeze({
    term: '潮汐',
    text: '月の引力で海面が上下することです。地球では1日に約2回、満ち引きがあります。',
    href: `${NASA}/moon/tides/`,
  }),
  photosphere: Object.freeze({
    term: '光球',
    text: '太陽の表面として見えている層です。約5,500℃で、黒点もこの層にあります。',
  }),
  fusion: Object.freeze({
    term: '核融合',
    text: '軽い原子の核がくっついて、重い核になる反応です。太陽は水素がヘリウムになる核融合で光っています。',
  }),
  plasma: Object.freeze({
    term: 'プラズマ',
    text: 'とても高温で、原子から電子がはがれた状態の物質です。太陽はほとんどがプラズマでできています。',
  }),
  solarWind: Object.freeze({
    term: '太陽風',
    text: '太陽から絶えず吹き出している、電気を帯びた粒の流れです。',
    href: `${NASA}/sun/`,
  }),
  charged: Object.freeze({
    term: '荷電粒子',
    text: '電気を帯びた粒のことです。電子やイオンなどがあります。',
  }),
  magneticMoment: Object.freeze({
    term: '磁気モーメント',
    text: '磁石としての強さと向きを表す量です。値が大きいほど、強い磁界を作ります。',
  }),
  radiationBelt: Object.freeze({
    term: '放射線帯',
    text: '天体の磁界にとらえられた、電気を帯びた粒が多く集まる場所です。',
  }),
  cloudTop: Object.freeze({
    term: '雲頂',
    text: '天体の雲がいちばん上に見えるところです。気温をはかるときの目安になります。',
  }),
  superRotation: Object.freeze({
    term: 'スーパーローテーション',
    text: '大気が天体の自転より速く回ることです。金星の雲は約4日で1周します。',
  }),
  jetStream: Object.freeze({
    term: 'ジェット気流',
    text: '上空を帯のように流れる、速い風です。',
  }),
  polarCap: Object.freeze({
    term: '極冠',
    text: '極のあたりをおおう氷や霜のことです。火星では季節によって広がり方が変わります。',
  }),
  equatorialPlane: Object.freeze({
    term: '赤道面',
    text: '赤道を通り、地軸に垂直な面です。',
  }),
  geyser: Object.freeze({
    term: '間欠泉',
    text: '地下の物質が、穴から勢いよく噴き出す現象です。',
  }),
  intrinsicField: Object.freeze({
    term: '固有磁場',
    text: '天体が自分自身で作り出している磁界です。地球やガニメデが持っています。',
  }),
  exosphere: Object.freeze({
    term: '外気圏',
    text: '大気のいちばん外側にある、ごくうすい層です。',
  }),
  nearInfrared: Object.freeze({
    term: '近赤外',
    text: '赤い光より波長が長く、目には見えない光です。雲を透かして地表を見るのに使います。',
  }),
  kuiper: Object.freeze({
    term: 'カイパーベルト天体',
    text: '海王星より外側を回る、小さな天体の集まりです。',
  }),
  doubleRidge: Object.freeze({
    term: '二重の稜線',
    text: '平行に並んだ2本の尾根（山の筋）です。エウロパの氷の表面に見られます。',
  }),
  clay: Object.freeze({
    term: '粘土鉱物',
    text: '水と岩石が長く関わってできる鉱物です。水があった証拠として調べられます。',
  }),
  coronaTerrain: Object.freeze({
    term: 'コロナ地形',
    text: '天王星の衛星ミランダに見られる、溝や尾根が入り組んだ地形です。太陽のコロナとは別のものです。',
  }),
  ethane: Object.freeze({
    term: 'エタン',
    text: '炭素と水素からできた物質です。タイタンでは液体の湖を作っています。',
  }),
  sulfuric: Object.freeze({
    term: '硫酸',
    text: '硫黄と酸素からできた強い酸です。金星の雲は硫酸の粒でできています。',
  }),
  ozone: Object.freeze({
    term: 'オゾン層',
    text: '酸素の原子3つからできた気体が集まった層です。生物に有害な紫外線を吸収します。',
  }),
});
