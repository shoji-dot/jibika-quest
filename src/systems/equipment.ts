// 装備の効果・お店・武器の強化（設計レビュー24 F2〜F4）。数値はすべて仮。
import type { GearDef } from '../data/gameData';
import { CRIT_MAX, moveSpeed, type Derived } from './progression';

export const PLUS_MAX = 5; // 武器・防具の強化の上限（第1章）
export const PLUS_ATK = 2; // 強化1段ごとの攻撃の上昇

/** 強化して next 段にするのに必要な研究費（＋1：40、＋2：80 … ＋5：200） */
export function plusCost(next: number): number {
  return 40 * next;
}

// ---- v0.2.8：強化に素材を使う・防具の強化・アクセサリーのレベル（設計レビュー41 R5・R6。数値は仮） ----
export const WEAPON_PLUS_MAT = 'm_shell'; // 武器の強化：青い殻のかけら
export const ARMOR_PLUS_MAT = 'm_grain'; // 防具の強化：桃色の粒
export const ARMOR_PLUS_RATE = 0.3; // 防具の強化1段ごと：もとの防御×30%（最低1）

/** 強化して next 段にするのに必要な素材の数（＋n で n 個） */
export function plusMatCost(next: number): number {
  return next;
}

/** 防具の強化1段ごとの防御の上昇 */
export function armorPlusDef(baseDef: number): number {
  return Math.max(1, Math.round(baseDef * ARMOR_PLUS_RATE));
}

export const ACC_LV_MAX = 5; // 第1章のアクセサリーのレベルの上限
export const ACC_LV_RATE = 0.2; // 1レベルごとに効果＋20%

/** アクセサリーの次のレベルまでの経験値：40×レベル² */
export function accExpToNext(level: number): number {
  return level >= ACC_LV_MAX ? Infinity : 40 * level * level;
}

/** アクセサリーの効果の倍率：1＋0.2×（レベル−1） */
export function accMul(level: number): number {
  return 1 + ACC_LV_RATE * (Math.max(1, Math.min(ACC_LV_MAX, level)) - 1);
}

export interface AccLevel {
  level: number;
  exp: number;
}

/** 着けているアクセサリーに経験値を渡す。レベルが上がったアクセサリーの id を返す */
export function giveAccExp(acc: Record<string, AccLevel>, ids: readonly (string | null)[], amount: number): string[] {
  const up: string[] = [];
  if (amount <= 0) return up;
  for (const id of ids) {
    if (!id) continue;
    const a = (acc[id] ??= { level: 1, exp: 0 });
    if (a.level >= ACC_LV_MAX) continue;
    a.exp += amount;
    let gained = false;
    while (a.level < ACC_LV_MAX && a.exp >= accExpToNext(a.level)) {
      a.exp -= accExpToNext(a.level);
      a.level++;
      gained = true;
    }
    if (a.level >= ACC_LV_MAX) a.exp = 0;
    if (gained) up.push(id);
  }
  return up;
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
  drop: number; // 素材が落ちる確率の倍率への加算（v0.2.11）
}

/**
 * 防具・アクセサリーの効果の合計。
 * アクセサリーはレベルの倍率を掛ける（整数の効果は切り捨て）。防具は強化の段階ぶん防御を足す（v0.2.8）
 */
export function gearBonus(
  eq: Equip,
  gears: Record<string, GearDef>,
  acc: Record<string, AccLevel> = {},
  armorPlus: Record<string, number> = {},
): GearBonus {
  const b: GearBonus = { def: 0, atk: 0, maxHp: 0, crit: 0, bossDmg: 0, move: 0, petRest: 0, drop: 0 };
  for (const id of [eq.armor, eq.acc1, eq.acc2]) {
    const g = id ? gears[id] : undefined;
    if (!g) continue;
    const m = g.slot === 'acc' ? accMul(acc[g.id]?.level ?? 1) : 1;
    b.def += Math.floor((g.def ?? 0) * m);
    b.atk += Math.floor((g.atk ?? 0) * m);
    b.maxHp += Math.floor((g.maxHp ?? 0) * m);
    b.crit += (g.crit ?? 0) * m;
    b.bossDmg += (g.bossDmg ?? 0) * m;
    b.move += (g.move ?? 0) * m;
    b.petRest += (g.petRest ?? 0) * m;
    b.drop += (g.drop ?? 0) * m;
    if (g.slot === 'armor') b.def += armorPlusDef(g.def ?? 0) * Math.max(0, Math.min(PLUS_MAX, armorPlus[g.id] ?? 0));
  }
  return b;
}

/** アクセサリーの明るさ（レベルの倍率つき。切り捨て） */
export function gearLightWithLevel(gears: Record<string, GearDef>, acc: Record<string, AccLevel>) {
  return (id: string): number | undefined => {
    const g = gears[id];
    if (g?.light === undefined) return undefined;
    return Math.floor(g.light * (g.slot === 'acc' ? accMul(acc[id]?.level ?? 1) : 1));
  };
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

/** 武器を1段強化する（研究費＋青い殻のかけら）。成功なら null、失敗なら理由を返す */
export function enhanceWeapon(
  e: { money: number; weaponPlus: Record<string, number>; materials: Record<string, number> },
  weaponId: string,
): string | null {
  return enhance(e, e.weaponPlus, weaponId, WEAPON_PLUS_MAT);
}

/** 防具を1段強化する（研究費＋桃色の粒）。成功なら null、失敗なら理由を返す */
export function enhanceArmor(
  e: { money: number; armorPlus: Record<string, number>; materials: Record<string, number> },
  armorId: string,
): string | null {
  return enhance(e, e.armorPlus, armorId, ARMOR_PLUS_MAT);
}

function enhance(
  e: { money: number; materials: Record<string, number> },
  plus: Record<string, number>,
  id: string,
  mat: string,
): string | null {
  const now = plus[id] ?? 0;
  if (now >= PLUS_MAX) return 'これ以上は強化できない';
  const cost = plusCost(now + 1);
  const need = plusMatCost(now + 1);
  if (e.money < cost) return '研究費が足りない';
  if ((e.materials[mat] ?? 0) < need) return '素材が足りない';
  e.money -= cost;
  e.materials[mat] = (e.materials[mat] ?? 0) - need;
  plus[id] = now + 1;
  return null;
}
