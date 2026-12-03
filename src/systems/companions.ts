// 仲間（v0.2.6：設計レビュー39 第2部）。Phaser に依存しない純粋ロジック。数値はすべて仮。
// 病の精が仲間になるのはゲームの演出で、病原体や病気が人の役に立つという意味ではない。

import { expToNext, LEVEL_CAP, type StatKey } from './progression';

export type CompanionKind = 'hoteri' | 'pneumo' | 'hflu' | 'morax' | 'bulge';

export interface CompanionDef {
  kind: CompanionKind;
  name: string;
  /** 得意の能力値（連れていると主人公のこの能力値が上がる） */
  stat: StatKey;
  /** 仲間になり方の説明 */
  how: string;
}

export const COMPANIONS: Record<CompanionKind, CompanionDef> = {
  hoteri: { kind: 'hoteri', name: 'おだやかなホテリ', stat: 'str', how: 'ホテリを倒すと、まれに仲間になる' },
  pneumo: { kind: 'pneumo', name: 'おだやかなニューモ', stat: 'def', how: 'ニューモ兄弟を倒すと、まれに仲間になる' },
  hflu: { kind: 'hflu', name: 'おだやかなヘモフィ', stat: 'aspd', how: 'ヘモフィを倒すと、まれに仲間になる' },
  morax: { kind: 'morax', name: 'おだやかなモラクセ', stat: 'res', how: 'モラクセ姉妹を倒すと、まれに仲間になる' },
  bulge: { kind: 'bulge', name: 'しずまった膨隆の主', stat: 'vit', how: '膨隆の主を倒すと仲間になる' },
};

export const COMPANION_KINDS: readonly CompanionKind[] = ['hoteri', 'pneumo', 'hflu', 'morax', 'bulge'];

export const RECRUIT_CHANCE = 0.02; // 雑魚：倒したときの確率（×落とし物の倍率）
export const PARTY_SIZE = 3; // 連れて歩けるのは3匹まで（J3）
export const SPECIAL_MULT = 1.5; // 同じ得意の仲間を3匹連れたときの倍率（特化）

export interface Companion {
  kind: CompanionKind;
  level: number;
  exp: number;
}

export function isCompanionKind(k: string): k is CompanionKind {
  return (COMPANION_KINDS as readonly string[]).includes(k);
}

/** 倒したときに仲間になる確率（雑魚だけ。ボスは別に扱う） */
export function recruitChance(dropMul: number): number {
  return Math.min(1, RECRUIT_CHANCE * Math.max(0, dropMul));
}

/**
 * 仲間に加える。同じ種類は1匹だけ（J3）。枠が空いていれば連れて歩く。
 * 新しく仲間になったら true
 */
export function recruit(list: Companion[], party: CompanionKind[], kind: CompanionKind): boolean {
  if (list.some((c) => c.kind === kind)) return false;
  list.push({ kind, level: 1, exp: 0 });
  if (party.length < PARTY_SIZE) party.push(kind);
  return true;
}

/** 連れて行く／外す。枠がいっぱいなら何もしない（false） */
export function toggleParty(list: readonly Companion[], party: CompanionKind[], kind: CompanionKind): boolean {
  const i = party.indexOf(kind);
  if (i >= 0) {
    party.splice(i, 1);
    return true;
  }
  if (party.length >= PARTY_SIZE || !list.some((c) => c.kind === kind)) return false;
  party.push(kind);
  return true;
}

/** 連れている仲間に経験値を渡す。レベルが上がった仲間の種類を返す */
export function giveCompanionExp(list: Companion[], party: readonly CompanionKind[], amount: number): CompanionKind[] {
  const up: CompanionKind[] = [];
  if (amount <= 0) return up;
  for (const c of list) {
    if (!party.includes(c.kind) || c.level >= LEVEL_CAP) continue;
    c.exp += amount;
    let gained = false;
    while (c.level < LEVEL_CAP && c.exp >= expToNext(c.level)) {
      c.exp -= expToNext(c.level);
      c.level++;
      gained = true;
    }
    if (c.level >= LEVEL_CAP) c.exp = 0;
    if (gained) up.push(c.kind);
  }
  return up;
}

/** 1匹ぶんの強化の点数：レベル÷2（切り上げ） */
export function companionPoints(level: number): number {
  return Math.ceil(Math.max(0, level) / 2);
}

/**
 * 連れている仲間による主人公の能力値の上がり方（点数）。
 * 同じ得意の仲間を3匹連れていると、その能力値は1.5倍（切り捨て）
 */
export function companionBonus(list: readonly Companion[], party: readonly CompanionKind[]): Partial<Record<StatKey, number>> {
  const sum: Partial<Record<StatKey, number>> = {};
  const count: Partial<Record<StatKey, number>> = {};
  for (const kind of party) {
    const c = list.find((v) => v.kind === kind);
    if (!c) continue;
    const st = COMPANIONS[kind].stat;
    sum[st] = (sum[st] ?? 0) + companionPoints(c.level);
    count[st] = (count[st] ?? 0) + 1;
  }
  for (const k of Object.keys(sum) as StatKey[]) {
    if ((count[k] ?? 0) >= PARTY_SIZE) sum[k] = Math.floor(sum[k]! * SPECIAL_MULT);
  }
  return sum;
}
