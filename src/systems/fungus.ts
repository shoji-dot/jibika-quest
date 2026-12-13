// 上顎洞のボス「真菌の塊」（v0.6.3：設計レビュー100）。Phaser に依存しない純粋ロジック。数値はすべて仮（ハードル高めで良い）。
// 医学的な背景：副鼻腔の真菌の塊は、粘膜の外で真菌の菌糸が密に固まったもので、いちばん多いのは上顎洞（台帳 MED-RHI-05）。
// 上顎洞は出口が内側の壁の高い所にあるため、液がたまりやすい（台帳 MED-SIN-04）。
// 「液の満ち引き」「胞子をまく」「かけらに分かれる・本体が戻る」はゲームの演出で、
// 真菌の塊の実際の育ち方・治療を表すものではない。

export const FUNGUS = {
  name: '真菌の塊', // 名前は仮
  hp: 48000, // 作りながら36000から上げた（Lv60で約1分20秒と短かった：レポート101）
  def: 14,
  atk: 30,
  exp: 1500,
  money: 600,
  // かけら（体力が半分になったときに分かれる）
  splitAt: 0.5,
  shards: 3,
  shardHp: 4000,
  shardDef: 8,
  shardAtk: 22,
  shardSpeed: 18,
  regenPerSec: 300, // かけらが残っている間、本体が戻る量
  // かけらの出る場所（本体からのずれ px）
  shardSlots: [
    [-56, -4],
    [56, -4],
    [0, 34],
  ] as readonly (readonly [number, number])[],
  // 胞子をまく
  sporeEvery: 7, // 作りながら5から伸ばした（自動プレイで胞子のダメージがいちばん大きかった：レポート101）
  sporeEvery2: 5, // かけらを全部倒したあと（作りながら3.5から伸ばした）
  sporeCount: 2,
  sporeMax: 6,
  // 液の満ち引き（秒）。低い → 前触れ → 満ちる → 満ちたまま → 引く
  tidePeriod: 14,
  tideWarn: 1,
  tideRise: 1,
  tideHold: 5,
  tideFall: 1,
  lowRow: 589, // ふだんの液の上の端（行）
  highRow: 584, // 満ちたときの液の上の端（行）
  slowMul: 0.6, // 液の中の速さ
} as const;

/** 第2部クリアのご褒美（仮） */
export const PART2_CLEAR_REWARD = { title: '鼻科の達人', money: 3000, exp: 10000 } as const;

export type TidePhase = 'low' | 'warn' | 'rise' | 'high' | 'fall';

/** 液の満ち引き：経過時間 t 秒の段階と、液の上の端（行。小数あり） */
export function tideAt(t: number): { phase: TidePhase; row: number } {
  const f = FUNGUS;
  const lowLen = f.tidePeriod - f.tideWarn - f.tideRise - f.tideHold - f.tideFall;
  let u = ((t % f.tidePeriod) + f.tidePeriod) % f.tidePeriod;
  if (u < lowLen) return { phase: 'low', row: f.lowRow };
  u -= lowLen;
  if (u < f.tideWarn) return { phase: 'warn', row: f.lowRow };
  u -= f.tideWarn;
  if (u < f.tideRise) return { phase: 'rise', row: f.lowRow + (f.highRow - f.lowRow) * (u / f.tideRise) };
  u -= f.tideRise;
  if (u < f.tideHold) return { phase: 'high', row: f.highRow };
  u -= f.tideHold;
  return { phase: 'fall', row: f.highRow + (f.lowRow - f.highRow) * (u / f.tideFall) };
}

/** 足元（px）が液の中か。row は液の上の端（行）、tile はタイルの大きさ */
export function inLiquid(footY: number, row: number, tile: number): boolean {
  return footY >= row * tile;
}

/** かけらに分かれるときか（一度だけ） */
export function shouldSplit(hp: number, max: number, split: boolean): boolean {
  return !split && hp > 0 && hp <= max * FUNGUS.splitAt;
}

/** 本体へのダメージ：かけらが1つでも残っていれば殻にこもって効かない */
export function coreDamage(amount: number, shardsAlive: number): number {
  return shardsAlive > 0 ? 0 : amount;
}

/** かけらが残っている間、本体の体力が戻る（最大まで） */
export function regenCore(hp: number, max: number, dt: number, shardsAlive: number): number {
  if (shardsAlive <= 0) return hp;
  return Math.min(max, hp + FUNGUS.regenPerSec * dt);
}

/** 胞子をまく間隔：かけらを全部倒したあとは短い */
export function sporeInterval(split: boolean, shardsAlive: number): number {
  return split && shardsAlive === 0 ? FUNGUS.sporeEvery2 : FUNGUS.sporeEvery;
}

/** 今まける胞子の数（同時に sporeMax まで） */
export function sporesToRelease(alive: number): number {
  return Math.max(0, Math.min(FUNGUS.sporeCount, FUNGUS.sporeMax - alive));
}
