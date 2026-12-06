// 探査ミッション帳：純粋データと状態エンジン。Three.js・ブラウザ・保存領域に依存しない。
// 達成状況はメモリ内だけに保持し、呼び出し側が必要に応じて保存する。

const MISSION_LIST = [
  {
    id: 'first-flight',
    title: 'はじめの一歩',
    description: '太陽以外の惑星へ接近し、その姿を観察します。',
    hint: '惑星を選んで接近すると達成できます。',
    category: '探査',
    action: { type: 'travel', target: 'mars', label: '火星へ向かう' },
  },
  {
    id: 'saturn-edge',
    title: '土星の環を真横から見る',
    description: '土星へ接近し、環をほぼ真横から眺めます。環の薄さを確かめましょう。',
    hint: '土星の近くで「環を横から見る」を使います。',
    category: '観察',
    action: { type: 'travel', target: 'saturn', label: '土星へ向かう' },
  },
  {
    id: 'triton-visit',
    title: '逆向きの衛星トリトン',
    description: '海王星の衛星トリトンを訪れ、主星の自転と逆向きに回る軌道を観察します。',
    hint: '海王星のそばでトリトンを選びます。',
    category: '探査',
    action: { type: 'travel', target: 'triton', label: 'トリトンへ向かう' },
  },
  {
    id: 'ganymede-mercury',
    title: '水星より大きいガニメデ',
    description: 'ガニメデと水星を並べ、見かけの大きさではなく実際の直径を比べます。',
    hint: '大きさ比べでガニメデと水星を同時に選びます。',
    category: '比較',
    action: { type: 'compare', target: 'ganymede', compareWith: 'mercury', label: '比べてみる' },
  },
  {
    id: 'inside-earth',
    title: '星の奥底を覗く',
    description: '内部観察モードで天体を 1/4 カットし、内側のつくりを確かめます。',
    hint: '地球を選び、内部観察モードをオンにします。',
    category: '観察',
    action: { type: 'interior', target: 'earth', label: '地球の内部を見る' },
  },
  {
    id: 'venus-phases',
    title: '金星の満ち欠けを捉える',
    description: '「地球から見る望遠鏡」で金星を観察し、満ち欠けの変化を記録します。',
    hint: '望遠鏡モードで金星を選びます。',
    category: '観察',
    action: { type: 'telescope', target: 'venus', label: '望遠鏡で金星を見る' },
  },
  {
    id: 'geocentric-flower',
    title: '地球から描く 5 枚の花びら',
    description: '地球中心モードで金星の見かけの軌跡を描き、花びら模様を確かめます。',
    hint: '地球中心モードで金星を選び、軌跡を表示します。',
    category: '観察',
    action: { type: 'geocentric', target: 'venus', label: '地球中心で金星を見る' },
  },
  {
    id: 'kepler-law',
    title: '面積速度一定をたしかめる',
    description: '真上ビューで面積速度の扇形を表示し、近い場所と遠い場所を比べます。',
    hint: '真上ビューで「面積速度」をオンにします。',
    category: '探究',
    action: { type: 'kepler', label: '面積速度を開く' },
  },
  {
    id: 'small-bodies-comet',
    title: '太陽風が伸ばすハレー彗星の尾',
    description: '小天体レイヤーを点けてハレー彗星を観察し、尾の向きを確かめます。',
    hint: '小天体レイヤーをオンにしてハレー彗星を選びます。',
    category: '観察',
    action: { type: 'comet', target: 'halley', label: 'ハレー彗星を見る' },
  },
  {
    id: 'first-snapshot',
    title: '観測記録を撮影する',
    description: 'スナップショットボタンで観測画像を保存し、日時と距離を刻印します。',
    hint: '画面上部のスナップショットボタンを押します。',
    category: '記録',
    action: { type: 'snapshot', label: '今すぐ撮影する' },
  },
];

export const MISSIONS = Object.freeze(MISSION_LIST.map(item => Object.freeze({
  ...item,
  action: Object.freeze({ ...item.action }),
})));

// 達成数に応じた称号。nextThreshold は次の称号に必要な達成数（最上位は null）。
export const MISSION_RANKS = Object.freeze([
  Object.freeze({ min: 0, max: 2, title: '見習い観測員', nextThreshold: 3 }),
  Object.freeze({ min: 3, max: 5, title: '軌道航法士', nextThreshold: 6 }),
  Object.freeze({ min: 6, max: 8, title: '太陽系探査官', nextThreshold: 9 }),
  Object.freeze({ min: 9, max: 9, title: '外縁開拓者', nextThreshold: 10 }),
  Object.freeze({ min: 10, max: Infinity, title: '太陽系グランドマスター', nextThreshold: null }),
]);

// 達成数から称号オブジェクトを返す純粋関数。
export function rankForCount(count) {
  const value = Number.isFinite(count) ? Math.max(0, Math.floor(count)) : 0;
  const rank = MISSION_RANKS.find(entry => value >= entry.min && value <= entry.max) ?? MISSION_RANKS[0];
  return { title: rank.title, nextThreshold: rank.nextThreshold };
}

const MISSION_BY_ID = new Map(MISSIONS.map(mission => [mission.id, mission]));

function isGanymedeMercuryPair(primaryId, secondaryId) {
  const pair = [primaryId, secondaryId];
  return pair.includes('ganymede') && pair.includes('mercury');
}

// メモリ内だけの達成状態を扱うインスタンスを作る。
export function createMissionTracker({ now = () => Date.now() } = {}) {
  const completed = new Set();
  const completedAt = new Map();
  const visitedBodies = new Set();
  const visitedMoons = new Set();
  const visitedSmall = new Set();

  function complete(id) {
    if (completed.has(id)) return null;
    completed.add(id);
    completedAt.set(id, now());
    return MISSION_BY_ID.get(id) ?? null;
  }

  function recordVisit(event) {
    const { bodyId, kind = 'body' } = event;
    if (!bodyId) return [];
    if (kind === 'moon') visitedMoons.add(bodyId);
    else if (kind === 'small') visitedSmall.add(bodyId);
    else visitedBodies.add(bodyId);

    const hits = [];
    if (kind === 'body' && bodyId !== 'sun') hits.push('first-flight');
    if (bodyId === 'triton') hits.push('triton-visit');
    if (bodyId === 'halley') hits.push('small-bodies-comet');
    return hits;
  }

  function record(event) {
    if (!event || typeof event.type !== 'string') return [];
    let ids = [];

    switch (event.type) {
      case 'visit':
        ids = recordVisit(event);
        break;
      case 'saturn-edge':
        ids = ['saturn-edge'];
        break;
      case 'compare':
        if (isGanymedeMercuryPair(event.primaryId, event.secondaryId)) ids = ['ganymede-mercury'];
        break;
      case 'interior':
        if (event.on === true) ids = ['inside-earth'];
        break;
      case 'telescope':
        if (event.targetId === 'venus') ids = ['venus-phases'];
        break;
      case 'geocentric':
        if (event.on === true && event.targetId === 'venus') ids = ['geocentric-flower'];
        break;
      case 'kepler':
        if (event.on === true) ids = ['kepler-law'];
        break;
      case 'small-bodies-comet':
        ids = ['small-bodies-comet'];
        break;
      case 'snapshot':
        ids = ['first-snapshot'];
        break;
      default:
        ids = [];
    }

    const newlyCompleted = [];
    for (const id of ids) {
      const mission = complete(id);
      if (mission) newlyCompleted.push(mission);
    }
    return newlyCompleted;
  }

  function isCompleted(id) {
    return completed.has(id);
  }

  function snapshot() {
    const items = MISSIONS.map(mission => ({
      ...mission,
      completed: completed.has(mission.id),
      completedAt: completedAt.get(mission.id) ?? null,
    }));
    const completedIds = MISSIONS.filter(mission => completed.has(mission.id)).map(mission => mission.id);
    return {
      total: MISSIONS.length,
      completedCount: completedIds.length,
      completedIds,
      visitedBodyCount: visitedBodies.size,
      visitedMoonCount: visitedMoons.size,
      visitedSmallCount: visitedSmall.size,
      rank: rankForCount(completedIds.length),
      items,
    };
  }

  return { record, isCompleted, snapshot };
}
