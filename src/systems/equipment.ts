// 装備の効果・お店・武器の強化（設計レビュー24 F2〜F4）。数値はすべて仮。
import type { GearDef } from '../data/gameData';
import { CRIT_MAX, moveSpeed, type Derived } from './progression';

export const PLUS_MAX = 5; // 武器の強化の上限
export const PLUS_ATK = 2; // 強化1段ごとの攻撃の上昇

/** 強化して next 段にするのに必要な研究費（＋1：40、＋2：80 … ＋5：200） */
export function plusCost(next: number): number {
  return 40 * next;
}

export interface Equip {
  weapon: string;
  armor: string | null;
  acc1: string | null;
  acc2: string | null;
}

export interface GearBonus {
  def: number;
  atk: number;
  maxHp: number;
  crit: number;
  bossDmg: number;
  move: number; // 移動速度の上昇分（0.1 = ＋10%）
  petRest: number; // しまっている仲間に入る割合への加算（設計レビュー41 R4）
}

/** 防具・アクセサリーの効果の合計 */
export function gearBonus(eq: Equip, gears: Record<string, GearDef>): GearBonus {
  const b: GearBonus = { def: 0, atk: 0, maxHp: 0, crit: 0, bossDmg: 0, move: 0, petRest: 0 };
  for (const id of [eq.armor, eq.acc1, eq.acc2]) {
    const g = id ? gears[id] : undefined;
    if (!g) continue;
    b.def += g.def ?? 0;
    b.atk += g.atk ?? 0;
    b.maxHp += g.maxHp ?? 0;
    b.crit += g.crit ?? 0;
    b.bossDmg += g.bossDmg ?? 0;
    b.move += g.move ?? 0;
    b.petRest += g.petRest ?? 0;
  }
  return b;
}

/** 能力値から求めた値に、装備と武器の強化を足す */
export function applyEquipment(d: Derived, b: GearBonus, weaponPlus: number): Derived {
  return {
    ...d,
    maxHp: d.maxHp + b.maxHp,
    atk: d.atk + b.atk + PLUS_ATK * Math.max(0, Math.min(PLUS_MAX, weaponPlus)),
    def: d.def + b.def,
    crit: Math.min(CRIT_MAX, d.crit + b.crit),
    speed: moveSpeed(b.move),
  };
}

/** お店で装備を買う。成功なら null、失敗なら理由を返す */
export function buyGear(
  e: { money: number; ownedGear: string[] },
  g: GearDef,
): string | null {
  if (g.price === undefined) return 'お店では売っていない';
  if (e.ownedGear.includes(g.id)) return 'もう持っている';
  if (e.money < g.price) return '研究費が足りない';
  e.money -= g.price;
  e.ownedGear.push(g.id);
  return null;
}

/** 武器を1段強化する。成功なら null、失敗なら理由を返す */
export function enhanceWeapon(
  e: { money: number; weaponPlus: Record<string, number> },
  weaponId: string,
): string | null {
  const now = e.weaponPlus[weaponId] ?? 0;
  if (now >= PLUS_MAX) return 'これ以上は強化できない';
  const cost = plusCost(now + 1);
  if (e.money < cost) return '研究費が足りない';
  e.money -= cost;
  e.weaponPlus[weaponId] = now + 1;
  return null;
}
