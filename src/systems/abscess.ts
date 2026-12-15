// 扁桃の裏のボス「膿の袋」（v0.7.1：設計レビュー105）。Phaser に依存しない純粋ロジック。数値はすべて仮（ハードル高めで良い）。
// 医学的な背景：扁桃周囲膿瘍は、扁桃の被膜とまわりの筋の間に膿がたまるもので、急性扁桃炎のあとに起こることが多い（台帳 MED-TON-05）。
// 「ふくらむ波」「鎖の球菌を呼ぶ」「熱い床」はゲームの演出で、病気の実際の進み方・治療を表すものではない。
// 治療（膿を出す処置）に見える「切ると弱る」仕掛けは作らない（設計レビュー105 §1）。

export const ABSCESS = {
  name: '膿の袋', // 名前は仮
  hp: 32000, // 作りながら60000から下げた（波をよけながらだと与えるダメージが毎秒約260で、Lv65 では倒しきれなかった：レポート106）
  def: 16,
  atk: 36,
  exp: 2000,
  money: 800,
  // ふくらむ波：waveEvery 秒ごとに、waveWindup 秒の前触れのあと、waveGrow 秒で半径 waveMaxR まで広がる輪
  waveEvery: 6,
  waveWindup: 1,
  waveGrow: 1.2,
  waveMaxR: 140,
  waveWidth: 12,
  waveAtk: 45,
  // 鎖の球菌を呼ぶ
  summonEvery: 20, // 作りながら8→12→20秒と伸ばした（自動プレイで、呼んだ菌のダメージがいちばん大きかった：レポート106）
  summonMax: 3,
  // 熱い床（体力が hotAt を切ったあと、半径 hotR の中で hotTick 秒ごとに hotDmg）
  hotAt: 0.5,
  hotR: 56,
  hotTick: 0.5,
  hotDmg: 8,
} as const;

/** 第6章クリアのご褒美（仮） */
export const CH6_CLEAR_REWARD = { title: '扁桃の守り人', money: 4000, exp: 12000 } as const;

/** 波を出してからの経過 t 秒の、輪の半径（px）。広がり終わったら null */
export function waveRadius(t: number): number | null {
  if (t < 0 || t > ABSCESS.waveGrow) return null;
  return (ABSCESS.waveMaxR * t) / ABSCESS.waveGrow;
}

/** 中心からの距離 dist の所に、半径 r の輪（幅 waveWidth）が重なっているか */
export function abscessWaveHits(dist: number, r: number): boolean {
  return Math.abs(dist - r) <= ABSCESS.waveWidth / 2;
}

/** 床が熱くなっているか（体力が半分を切ったあと） */
export function isHot(hp: number, max: number): boolean {
  return hp > 0 && hp < max * ABSCESS.hotAt;
}

/** 熱い床の中か */
export function inHotFloor(dist: number): boolean {
  return dist <= ABSCESS.hotR;
}

/** 今、鎖の球菌を呼べるか（同時に summonMax まで） */
export function canSummonChain(alive: number): boolean {
  return alive < ABSCESS.summonMax;
}
