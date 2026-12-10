// 骨の壁（v0.4.3：設計レビュー77 PP2）。Phaser に依存しない純粋ロジック。数値はすべて仮（試遊で調整）。
// 骨の壁の耐久などは演出（台帳 MED-SUR-04 の「ゲーム上の演出」欄）。実際の手術の手順・器具の性能を表すものではない。

import type { SpellId } from './magic';

/** 上鼓室の門の骨の壁の耐久 */
export const GATE_WALL_HP = 24;
/** 骨を削れる魔法と、1回（ドリルは1回の中の1回分）で減る耐久 */
export const WALL_DMG: Partial<Record<SpellId, number>> = { curette: 3, drill: 1 };

/** その魔法で骨の壁が削れるか */
export function canCarve(id: SpellId): boolean {
  return (WALL_DMG[id] ?? 0) > 0;
}

/** 耐久を減らした後の値（0 より下にはならない） */
export function carveWall(hp: number, id: SpellId): number {
  return Math.max(0, hp - (WALL_DMG[id] ?? 0));
}

/** ひびの段階：0＝無傷に近い、1、2＝崩れかけ、3＝崩れた */
export function wallStage(hp: number, max = GATE_WALL_HP): 0 | 1 | 2 | 3 {
  if (hp <= 0) return 3;
  const r = hp / max;
  return r > 2 / 3 ? 0 : r > 1 / 3 ? 1 : 2;
}
