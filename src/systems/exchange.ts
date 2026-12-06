// 素材の交換と、時間で切れる効果（設計レビュー31）
import type { BuffKind, ExchangeDef } from '../data/materials';
import { BUFF_MAX_SEC } from '../data/materials';

export interface ExchangeState {
  money: number;
  materials: Record<string, number>;
  exchangeCount: Record<string, number>;
}

/** 交換できない理由（できるなら null） */
export function exchangeBlock(
  s: ExchangeState,
  x: ExchangeDef,
  owned?: (gearId: string) => boolean,
  knows?: (spellId: string) => boolean,
  room?: (itemId: string) => number,
): string | null {
  if (x.limit !== undefined && (s.exchangeCount[x.id] ?? 0) >= x.limit) return 'これ以上は交換できない';
  if (x.gain.kind === 'gear' && owned?.(x.gain.id)) return 'もう持っている';
  if (x.gain.kind === 'spell' && knows?.(x.gain.id)) return 'もう覚えている';
  if (x.gain.kind === 'item' && room && room(x.gain.id) <= 0) return 'これ以上持てない';
  for (const [id, n] of Object.entries(x.cost.mats)) if ((s.materials[id] ?? 0) < n) return '素材が足りない';
  if (s.money < x.cost.money) return '研究費が足りない';
  return null;
}

/** 素材と研究費を払い、回数を数える（効果を与えるのは呼び出し側） */
export function payExchange(s: ExchangeState, x: ExchangeDef): void {
  for (const [id, n] of Object.entries(x.cost.mats)) s.materials[id] = (s.materials[id] ?? 0) - n;
  s.money -= x.cost.money;
  s.exchangeCount[x.id] = (s.exchangeCount[x.id] ?? 0) + 1;
}

/** 素材を足す */
export function addMaterial(s: { materials: Record<string, number> }, id: string, n = 1): void {
  s.materials[id] = (s.materials[id] ?? 0) + n;
}

/** 時間で切れる効果を足す（残り時間に足し、上限30分） */
export function addBuff(buffs: Record<BuffKind, number>, kind: BuffKind, sec: number): void {
  buffs[kind] = Math.min(BUFF_MAX_SEC, (buffs[kind] ?? 0) + sec);
}

/** 時間を進める */
export function tickBuffs(buffs: Record<BuffKind, number>, dt: number): void {
  for (const k of Object.keys(buffs) as BuffKind[]) buffs[k] = Math.max(0, buffs[k] - dt);
}

/** 残り時間の表示（分:秒） */
export function fmtTime(sec: number): string {
  const s = Math.ceil(sec);
  return `${Math.floor(s / 60)}:${String(s % 60).padStart(2, '0')}`;
}

/** 取り除いた耳垢が元に戻るまでの時間（秒）。判断 M1（耳垢腺が耳垢を作り続ける演出：MED-EAC-06） */
export const CERUMEN_REGROW_SEC = 180;

/**
 * 耳垢 idx を元に戻してよいか。峡部の列は、通り道が再びふさがらないよう、
 * 同じ列でほかに取り除かれた耳垢が1つ以上残るときだけ戻す（判断 M1）。
 */
export function canRegrow(
  idx: number,
  cerumen: readonly { tx: number; ty: number }[],
  removed: (i: number) => boolean,
  isthmusRows: readonly number[],
): boolean {
  const row = cerumen[idx].ty;
  if (!isthmusRows.includes(row)) return true;
  return cerumen.some((c, i) => i !== idx && c.ty === row && removed(i));
}
