// 耳珠の丘と「耳珠の軟骨」（v0.4.5：設計レビュー84 SS2）。Phaser に依存しない純粋ロジック。数値はすべて仮。
// 医学的な背景：上鼓室の再建に耳珠軟骨を使う報告がある（台帳 MED-SUR-05）。耳珠は外耳道の入口の前（MED-AUR-01）。
// 丘・結晶・切り出す操作・守りの敵は演出で、実際の軟骨の採り方を表すものではない。
import type { SpellId } from './magic';

export const CRYSTAL = {
  hp: 20, // 軟骨の結晶の耐久
  ambushGroups: 2, // 切り始めると出てくる守りの敵の組
} as const;

/** 結晶を削る量：切開線は2、鋭匙は1。ほかの攻撃では削れない */
export const CRYSTAL_DMG: Partial<Record<SpellId, number>> = { incision: 2, curette: 1 };

export function carveCrystal(hp: number, spell: SpellId): number {
  return Math.max(0, hp - (CRYSTAL_DMG[spell] ?? 0));
}

/** 結晶の見た目の段階（0：無傷 〜 3：切り出せた） */
export function crystalStage(hp: number): number {
  if (hp <= 0) return 3;
  const r = hp / CRYSTAL.hp;
  return r > 0.66 ? 0 : r > 0.33 ? 1 : 2;
}
