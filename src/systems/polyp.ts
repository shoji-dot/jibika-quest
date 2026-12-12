// 第4章のボス「鼻茸の房」（v0.6.1：設計レビュー96）。Phaser に依存しない純粋ロジック。数値はすべて仮（ハードル高めで良い）。
// 医学的な背景：鼻茸は鼻・副鼻腔の粘膜の、良性の炎症性の増殖で、鼻づまりなどを起こす（台帳 MED-RHI-04）。
// 「房を全部取り除くまで根元に効かない」「8秒ごとに房が戻る」「鼻水のしずく」「吸引に弱い」はゲームの演出で、
// 鼻茸の実際の育ち方・治療を表すものではない。

export const POLYP = {
  name: '鼻茸の房', // 名前は仮
  rootHp: 30000,
  rootDef: 12,
  rootAtk: 24,
  grapeHp: 1600,
  grapeDef: 6,
  grapeAtk: 14,
  grapes: 5,
  // 房の場所（根元からのずれ px）
  slots: [
    [-48, 22],
    [-24, 32],
    [0, 38],
    [24, 32],
    [48, 22],
  ] as readonly (readonly [number, number])[],
  regrowSec: 6, // 根元が生きている間、房が1つずつ戻る間隔
  dripEvery: 3, // しずく
  dripCount: 2,
  dripWindup: 0.8,
  dripRadius: 18,
  dripAtk: 28,
  dripSpread: 28, // 主人公のまわりのどれだけ離れた所に落ちるか（px）
  wetSec: 3, // 落ちた所がぬれている時間
  wetSlowMul: 0.6,
  exp: 900,
  money: 400,
} as const;

/** 第4章クリアのご褒美（仮） */
export const CH4_CLEAR_REWARD = { title: '中鼻道を開いた者', money: 2000, exp: 7000 } as const;

/** 根元へのダメージ：房が1つでも残っていれば効かない */
export function rootDamage(amount: number, grapesAlive: number): number {
  return grapesAlive > 0 ? 0 : amount;
}

/** 房が戻るまでの時間を進める。戻すときは次の時間と true を返す */
export function stepRegrow(t: number, dt: number, grapesAlive: number): { t: number; grow: boolean } {
  if (grapesAlive >= POLYP.grapes) return { t: POLYP.regrowSec, grow: false };
  const nt = t - dt;
  if (nt <= 0) return { t: POLYP.regrowSec, grow: true };
  return { t: nt, grow: false };
}

/** 空いている房の場所（いちばん左から）。なければ -1 */
export function firstEmptySlot(alive: readonly boolean[]): number {
  for (let i = 0; i < POLYP.grapes; i++) if (!alive[i]) return i;
  return -1;
}
