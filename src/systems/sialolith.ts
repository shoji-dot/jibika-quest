// 第8章 ワルトン管とボス「唾石」（v0.8.1：設計レビュー117）。Phaser に依存しない純粋ロジック。数値はすべて仮（ハードル高めで良い）。
// 医学的な背景：唾石は、内側の核のまわりに有機・無機の物質が層になって重なって大きくなる（台帳 MED-SIA-02）。
// 唾石症は食事のたびに腫れて痛むのがよくある症状（MED-SIA-01）。顎下腺の管は口へ向かって上へのぼるので唾液の流れがよどむ（MED-SIA-03）。
// 「層がはがれる」「食事の合図で唾液が押し寄せる」「石の筋・石の粒」はゲームの演出で、病気の実際の進み方・治療を表すものではない。

export const STONE = {
  name: '唾石', // 名前は仮
  hp: 40000,
  def: 26,
  atk: 40,
  exp: 2000,
  money: 600,
  layers: 3, // 外の層の枚数（体力が 75%・50%・25% を切るたびに1枚はがれる。最後は核）
  shardsPerPeel: 2, // 層がはがれたときに飛び出すかけら（小さな唾石）
  shardsMax: 3, // かけらは同時にここまで
  // 石の筋：laneEvery[はがれた枚数] 秒ごとに、laneWindup 秒の前触れのあと、石から管の下へ縦の帯
  laneEvery: [6, 5, 4, 3.5],
  laneWindup: 1,
  laneHalf: 28, // 帯の中心から左右この px 以内にいると当たる
  laneAtk: 50,
  // 石の粒：外の層が1枚でもはがれたら、pelletEvery 秒ごとに主人公の足元へ前触れの輪
  pelletEvery: 3,
  pelletWindup: 0.8,
  pelletR: 20,
  pelletAtk: 40,
} as const;

/** 食事の合図（ワルトン管の中。ボスを倒すまで） */
export const MEAL = {
  every: 14, // くり返しの長さ（秒）
  warn: 1.5, // 前触れ（「いただきます……」）
  active: 3, // 唾液がどっと流れる長さ
  push: 80, // 主人公を管の上（石の方）へ押す速さ px/秒
} as const;

/** 第8章クリアのご褒美（仮） */
export const CH8_CLEAR_REWARD = { title: '唾液腺の守り人', money: 4500, exp: 14000 } as const;

export type MealPhase = 'idle' | 'warn' | 'active';

/** 経過 t 秒の、食事の合図の段階（静か → 前触れ → 流れ） */
export function mealPhase(t: number): MealPhase {
  const u = ((t % MEAL.every) + MEAL.every) % MEAL.every;
  const idle = MEAL.every - MEAL.warn - MEAL.active;
  if (u < idle) return 'idle';
  if (u < idle + MEAL.warn) return 'warn';
  return 'active';
}

/** 残りの体力 hp から、はがれた層の枚数（0〜3）。3なら核だけ */
export function peeledLayers(hp: number): number {
  const frac = Math.max(0, hp) / STONE.hp;
  let n = 0;
  for (let k = 1; k <= STONE.layers; k++) if (frac < 1 - k / (STONE.layers + 1)) n = k;
  return n;
}

/** はがれた枚数に合わせた絵のキー */
export function stoneTexture(peeled: number): string {
  return ['sialolith', 'sialolith_l2', 'sialolith_l1', 'sialolith_core'][Math.max(0, Math.min(3, peeled))];
}

/** 石の筋のくり返しの長さ（はがれた枚数ごとに短くなる） */
export function laneEvery(peeled: number): number {
  return STONE.laneEvery[Math.max(0, Math.min(STONE.laneEvery.length - 1, peeled))];
}

/** 足元 (px,py) が、石（中心 cx, 下端 cy0）から下へのびる縦の帯に入っているか */
export function onStoneLane(px: number, py: number, cx: number, cy0: number): boolean {
  return py >= cy0 && Math.abs(px - cx) <= STONE.laneHalf;
}

/** 石の粒の輪（中心 cx,cy）の中に、(px,py) がいるか */
export function inStonePellet(px: number, py: number, cx: number, cy: number): boolean {
  return Math.hypot(px - cx, py - cy) <= STONE.pelletR;
}
