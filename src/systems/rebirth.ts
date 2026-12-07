// 転生とクラスチェンジ（v0.3.0：設計レビュー52 AA1 改訂・AA2・AA5 E1、設計レビュー56）。Phaser に依存しない純粋ロジック。
// 数値はすべて仮。笑いの対象は医師本人の立場や暮らしぶりで、患者さんや職業そのものを見下さない（Instruction 10）。
import { LEVEL_CAP, STAT_KEYS, type Stats } from './progression';

/** 転生できるレベル */
export const REBIRTH_LEVEL = LEVEL_CAP;
/** n 回目の転生でもらえるポイント：100×n */
export const REBIRTH_POINTS_PER = 100;
/** 転生のたびにもらう振り直しの道具 */
export const RESPEC_ITEM = 'i_plan';

export type ClassId = 'resident' | 'specialist' | 'assistant' | 'lecturer' | 'associate' | 'professor' | 'practitioner';

export interface ClassDef {
  id: ClassId;
  name: string;
  minRebirths: number; // この回数の転生で上がる
  statPct: number; // 全能力値の％アップ
  moneyPct?: number; // 研究費の％アップ
  movePct?: number; // 足の速さの％アップ
  pop?: boolean; // ポップ・パリピな演出（開業医）
}

export const CLASSES: ClassDef[] = [
  { id: 'resident', name: '研修医', minRebirths: 0, statPct: 0 },
  { id: 'specialist', name: '専門医', minRebirths: 1, statPct: 0.03 },
  { id: 'assistant', name: '助教', minRebirths: 3, statPct: 0.06 },
  { id: 'lecturer', name: '講師', minRebirths: 5, statPct: 0.09 },
  { id: 'associate', name: '准教授', minRebirths: 8, statPct: 0.12 },
  { id: 'professor', name: '教授', minRebirths: 12, statPct: 0.15 },
  { id: 'practitioner', name: '開業医', minRebirths: 15, statPct: 0.15, moneyPct: 0.3, movePct: 0.1, pop: true },
];

/** 転生回数から今のクラス */
export function classOf(rebirths: number): ClassDef {
  let c = CLASSES[0];
  for (const v of CLASSES) if (rebirths >= v.minRebirths) c = v;
  return c;
}

/** 次のクラス（いちばん上なら null） */
export function nextClass(rebirths: number): ClassDef | null {
  return CLASSES.find((v) => v.minRebirths > rebirths) ?? null;
}

/** クラスの全能力値アップをかける（切り捨て） */
export function applyClassStats(s: Stats, rebirths: number): Stats {
  const pct = classOf(rebirths).statPct;
  if (pct <= 0) return s;
  const out = { ...s };
  for (const k of STAT_KEYS) out[k] = Math.floor(out[k] * (1 + pct) + 1e-9); // 小数の誤差で1少なくならないように
  return out;
}

export interface RebirthState {
  level: number;
  exp: number;
  statPoints: number;
}

export interface RebirthResult {
  count: number; // 何回目の転生か
  points: number; // もらったポイント
  before: ClassDef;
  after: ClassDef;
  promoted: boolean;
}

/** 転生できるか */
export function canRebirth(level: number): boolean {
  return level >= REBIRTH_LEVEL;
}

/**
 * 転生する：レベル1・経験値0に戻し、ポイント 100×n をもらう。振った能力値・残りのポイントはそのまま。
 * 装備・道具・仲間・魔法・物語の進みは呼び出し側で触らない（残る）
 */
export function rebirth(p: RebirthState, rebirthsBefore: number): RebirthResult | null {
  if (!canRebirth(p.level)) return null;
  const count = rebirthsBefore + 1;
  const points = REBIRTH_POINTS_PER * count;
  p.level = 1;
  p.exp = 0;
  p.statPoints += points;
  const before = classOf(rebirthsBefore);
  const after = classOf(count);
  return { count, points, before, after, promoted: before.id !== after.id };
}

/** 昇進試験：全問正解のときの称号 */
export const TOP_TITLE = '首席';
/** 昇進試験の問題数 */
export const EXAM_QUESTIONS = 3;
