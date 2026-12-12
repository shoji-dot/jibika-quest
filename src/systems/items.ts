// 道具の持てる数（v0.2.12：設計レビュー49 X3）。Phaser に依存しない純粋ロジック。
// ボスを強くしても、おにぎりをたくさん持ち込むだけで越えられないようにする。
// 素材で作る「当直カバン」で持てる数が増える（素材集め → アイテム → クリア）。

/** 持てる数の上限（ここにない道具は上限なし） */
export const ITEM_CAP: Record<string, number> = { i_onigiri: 5, i_onigiri_plus: 2, i_pet_snack: 5, i_pet_bell: 1, i_maruto: 1, i_water: 5 };
/** 当直カバンで増えない道具（大切な物：v0.4.0） */
export const NO_BAG: readonly string[] = ['i_maruto'];
/** 当直カバン1つで増える数（ふつうは3。目覚めの鈴は1：v0.2.14 設計レビュー54 BB1） */
export const BAG_BONUS = 3;
export const BAG_BONUS_BY: Record<string, number> = { i_pet_bell: 1 };
/** 当直カバンの交換品の id（交換した回数＝カバンの数） */
export const BAG_EXCHANGE = 'x_bag';

/** 上限（当直カバンの数 bags を反映）。上限のない道具は Infinity */
export function itemCap(id: string, bags: number): number {
  const base = ITEM_CAP[id];
  if (base === undefined) return Infinity;
  return NO_BAG.includes(id) ? base : base + (BAG_BONUS_BY[id] ?? BAG_BONUS) * bags;
}

/** あと何個持てるか（上限より多く持っているときは0） */
export function itemRoom(have: number, id: string, bags: number): number {
  return Math.max(0, itemCap(id, bags) - have);
}

/** 上限まで足す。実際に足した数を返す。上限より多く持っている分は減らさない */
export function addItemCapped(inv: { id: string; n: number }[], id: string, n: number, bags: number): number {
  const slot = inv.find((v) => v.id === id);
  const add = Math.min(n, itemRoom(slot?.n ?? 0, id, bags));
  if (add <= 0) return 0;
  if (slot) slot.n += add;
  else inv.push({ id, n: add });
  return add;
}
