// 代表的な名所データと、球面上の位置を扱う純粋関数。
// Three.js の SphereGeometry と同じ座標系（緯度・経度）を使う。
import { RAD } from './bodies.mjs?v=20261206-interplanetary';

// 緯度・経度 [度] を単位ベクトルへ変換する。SphereGeometry 準拠。
export function latLonToUnitVector(latDeg, lonDeg) {
  const lat = (Number.isFinite(latDeg) ? latDeg : 0) * RAD;
  const lon = (Number.isFinite(lonDeg) ? lonDeg : 0) * RAD;
  const cosLat = Math.cos(lat);
  return Object.freeze([cosLat * Math.cos(lon), Math.sin(lat), -cosLat * Math.sin(lon)]);
}

// 表面の法線がカメラ側を向いているか（内積がしきい値より大きいか）。
export function isFrontFacing(worldNormal, toCameraDir, threshold = 0.08) {
  const dot = worldNormal[0] * toCameraDir[0]
    + worldNormal[1] * toCameraDir[1]
    + worldNormal[2] * toCameraDir[2];
  return dot > threshold;
}

function landmark(id, bodyId, name, lat, lon, kind, summary, extra = {}) {
  return Object.freeze({ id, bodyId, name, lat, lon, kind, summary, ...extra });
}

// 各天体の代表的な名所。緯度・経度はおおよその位置（目安）。
export const LANDMARKS = Object.freeze([
  landmark('sun-spot-belt', 'sun', '黒点が出やすい帯', 15, 0, 'spot',
    '太陽の表面で黒点が現れやすい緯度帯。南北に一つずつ現れることが多い。'),
  landmark('mercury-caloris', 'mercury', 'カロリス盆地', 30, 170, 'basin',
    '水星最大の衝突盆地。直径は約1,550 kmに達する。'),
  landmark('venus-maxwell', 'venus', 'マクスウェル山', 65, 3, 'mountain',
    '金星で最も高い山。標高は周囲より約11 km高い。'),
  landmark('venus-aphrodite', 'venus', 'アフロディーテ大陸', -10, 90, 'region',
    '金星の赤道付近に広がる高地の一つ。'),
  landmark('earth-himalaya', 'earth', 'ヒマラヤ山脈（エベレスト）', 28, 87, 'mountain',
    '世界最高峰のエベレストを含む山脈。標高は約8,849 m。'),
  landmark('earth-mariana', 'earth', 'マリアナ海溝', 11, 142, 'trench',
    '海の最も深い場所。深さは約10,900 mに達する。'),
  landmark('earth-japan', 'earth', '日本列島', 36, 138, 'island',
    '太平洋側に弧状に連なる島々。'),
  landmark('earth-sahara', 'earth', 'サハラ砂漠', 23, 13, 'desert',
    'アフリカ北部に広がる世界最大級の砂漠。'),
  landmark('mars-olympus', 'mars', 'オリンポス山', 18.65, -133.8, 'mountain',
    '太陽系の天体で最も高い火山。標高は約22 km。'),
  landmark('mars-marineris', 'mars', 'マリネリス峡谷', -13, -59, 'valley',
    '火星の赤道付近に延びる巨大な峡谷。長さは約4,000 km。'),
  landmark('mars-north-cap', 'mars', '北極冠', 87, 0, 'cap',
    '火星の北極を覆う氷。季節によって広さが変わる。'),
  landmark('jupiter-great-red-spot', 'jupiter', '大赤斑', -22, 0, 'spot',
    '木星の南半球にある巨大な渦。雲の位置は目安。', { note: '雲の位置は目安です' }),
  landmark('jupiter-belts', 'jupiter', '赤道付近の縞模様', 0, 90, 'band',
    '明暗の帯が交互に並ぶ模様。雲の位置は目安。', { note: '雲の位置は目安です' }),
  landmark('saturn-hexagon', 'saturn', '北極の六角形', 78, 0, 'cloud',
    '北極の周りに現れる六角形の雲の流れ。'),
  landmark('saturn-cassini-gap', 'saturn', 'カッシーニの間隙', 0, 25, 'ring',
    '土星の環にある暗いすき間。環の外側寄りに位置する。', { ringRadius: 1.98 }),
  landmark('uranus-cloud', 'uranus', '極域の淡い雲', 60, 0, 'cloud',
    '大きく傾いた地軸の極域に見られる淡い雲。'),
  landmark('uranus-epsilon-ring', 'uranus', 'ε 環', 0, 25, 'ring',
    '天王星の環の中でも明るい一本。', { ringRadius: 1.92 }),
  landmark('neptune-storm-belt', 'neptune', '南半球の嵐の帯', -30, 0, 'band',
    '南半球に見られる暗い嵐の帯。'),
  landmark('moon-mare-tranquillitatis', 'moon', '静かの海', 8, 31, 'sea',
    '月の表側に広がる暗い海。人類が初めて降り立った場所。'),
  landmark('moon-tycho', 'moon', 'ティコ・クレーター', -43, -11, 'crater',
    '月の南部にある明るいクレーター。周囲に光の筋が広がる。'),
  landmark('phobos-stickney', 'phobos', 'スティックニー・クレーター', 1, 49, 'crater',
    'フォボス最大のクレーター。直径は衛星全体の約半分。'),
  landmark('io-loki', 'io', 'ロキ火口', 19, -51, 'volcano',
    'イオで最も活発な火山の一つ。'),
  landmark('europa-double-ridge', 'europa', '氷の二重稜線', -10, 150, 'ridge',
    '氷の表面に走る二重の隆起。'),
  landmark('ganymede-galileo', 'ganymede', 'ガリレオ地域', 30, -140, 'region',
    '明るい筋状の地形が集まる地域。'),
  landmark('callisto-valhalla', 'callisto', 'バルハラ盆地', 16, -56, 'basin',
    'カリストを代表する多輪の衝突盆地。'),
  landmark('mimas-herschel', 'mimas', 'ハーシェル・クレーター', 2, -111, 'crater',
    'ミマスの直径の約3分の1を占める巨大なクレーター。'),
  landmark('enceladus-tiger-stripes', 'enceladus', '南極の虎の縞', -75, 180, 'plume',
    '南極付近に並ぶ縞状の地形。水蒸気が噴き出す。'),
  landmark('tethys-odysseus', 'tethys', 'オデュッセウス・クレーター', 32, -129, 'crater',
    'テティス最大のクレーター。'),
  landmark('titan-kraken', 'titan', 'クラーケン海', 70, 0, 'sea',
    'タイタンの北極付近に広がる液体の海。主にメタンでできている。'),
  landmark('iapetus-equatorial-ridge', 'iapetus', '赤道尾根', 0, 90, 'ridge',
    'イアペトゥスの赤道に沿って連なる高い尾根。'),
  landmark('triton-nitrogen-plume', 'triton', '南極の窒素噴出帯', -60, 0, 'plume',
    'トリトンの南極付近で見られる窒素の噴出。'),
]);

const groups = new Map();
for (const item of LANDMARKS) {
  if (!groups.has(item.bodyId)) groups.set(item.bodyId, []);
  groups.get(item.bodyId).push(item);
}
for (const list of groups.values()) Object.freeze(list);

const empty = Object.freeze([]);
export const LANDMARK_BODIES = Object.freeze([...groups.keys()]);

export function landmarksFor(bodyId) {
  return groups.get(bodyId) || empty;
}

export function hasLandmarks(bodyId) {
  return groups.has(bodyId);
}
