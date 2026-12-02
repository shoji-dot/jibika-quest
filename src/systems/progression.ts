// 成長システム（経験値・レベル・ステータス配分）
// Phaser に依存しない純粋ロジック。数値はすべて仮（試遊で調整）。

// v0.2.2：振り分けできる能力値を7種類にした（設計レビュー28 J1・29 第1部）。
// 移動速度は振り分けず、装備・仲間・道具だけで上がる。旧「集中」の効果は「幸運」、旧「身のこなし」は廃止。
export type StatKey = 'vit' | 'str' | 'aspd' | 'mag' | 'def' | 'res' | 'luk';

export const STAT_KEYS: readonly StatKey[] = ['vit', 'str', 'aspd', 'mag', 'def', 'res', 'luk'];

/** 基礎ステータスの表示名 */
export const STAT_LABELS: Record<StatKey, { name: string; desc: string }> = {
  vit: { name: '体力', desc: '最大HPが上がる' },
  str: { name: '攻撃力', desc: '攻撃の威力が上がる' },
  aspd: { name: '攻撃速度', desc: '攻撃の間隔が短くなる' },
  mag: { name: '処置力', desc: '特殊技・魔法の威力と処置ポイントが上がる' },
  def: { name: '防御', desc: '体当たりなど通常の攻撃に強くなる' },
  res: { name: '抵抗力', desc: '圧の波など特殊な攻撃に強くなる' },
  luk: { name: '幸運', desc: 'クリティカル・命中・回避・明かり・落とし物' },
};

// 能力値1点あたりの効果（すべて仮）
export const ASPD_PER_POINT = 0.03; // 攻撃の間隔 ÷（1＋0.03×攻撃速度）
export const MIN_ATTACK_INTERVAL = 0.15; // 攻撃の間隔の下限（秒）
export const MAG_SPECIAL_PER_POINT = 0.05; // 特殊技の威力 ×（1＋0.05×処置力）
export const CRIT_BASE = 0.05;
export const CRIT_PER_LUK = 0.015;
export const CRIT_MAX = 0.5;
export const EVADE_PER_LUK = 0.005;
export const EVADE_MAX = 0.3;
export const DROP_PER_LUK = 0.02; // 落とし物の確率 ×（1＋0.02×幸運）
export const BASE_SPEED = 64;
export const SPEED_MAX_MUL = 1.6; // 移動速度の上限（基本の1.6倍）

export type Stats = Record<StatKey, number>;

export const LEVEL_CAP = 10;
export const POINTS_PER_LEVEL = 3;

export interface ProgressState {
  level: number;
  exp: number;
  statPoints: number;
  stats: Stats;
}

export function emptyStats(): Stats {
  return { vit: 0, str: 0, aspd: 0, mag: 0, def: 0, res: 0, luk: 0 };
}

/** 次のレベルまでに必要な経験値：floor(10 × L^1.6) */
export function expToNext(level: number): number {
  if (level >= LEVEL_CAP) return Infinity;
  return Math.floor(10 * Math.pow(level, 1.6));
}

/**
 * 経験値を加算し、レベルアップを処理する。
 * @returns 上がったレベル数
 */
export function addExp(p: ProgressState, amount: number): number {
  if (amount <= 0 || p.level >= LEVEL_CAP) return 0;
  p.exp += Math.floor(amount);
  let gained = 0;
  while (p.level < LEVEL_CAP && p.exp >= expToNext(p.level)) {
    p.exp -= expToNext(p.level);
    p.level += 1;
    p.statPoints += POINTS_PER_LEVEL;
    gained += 1;
  }
  if (p.level >= LEVEL_CAP) p.exp = 0;
  return gained;
}

/** ステータスポイントを1つ配分する。ポイントが無ければ false */
export function allocate(p: ProgressState, key: StatKey): boolean {
  if (p.statPoints <= 0) return false;
  p.stats[key] += 1;
  p.statPoints -= 1;
  return true;
}

/** 配分をすべて戻す（アイテム「医局人事の辞令」用） */
export function resetAllocation(p: ProgressState): void {
  const total = STAT_KEYS.reduce((s, k) => s + p.stats[k], 0);
  p.stats = emptyStats();
  p.statPoints += total;
}

export interface Derived {
  maxHp: number;
  atk: number;
  def: number;
  res: number; // 抵抗力（特殊な攻撃への強さ）
  mag: number; // 処置力
  maxSp: number; // 処置ポイントの最大値（魔法は v0.2.5 から）
  aspdMul: number; // 攻撃の速さの倍率（1以上）
  speed: number; // px/秒
  crit: number; // 0〜1
  hitBonus: number; // 命中補正（0〜）。幸運1点で +1.5%
  evade: number; // 回避率（0〜）
  dropMul: number; // 落とし物の確率の倍率
}

/** レベルとステータスから実際の能力値を計算する */
export function derive(level: number, s: Stats): Derived {
  return {
    maxHp: 30 + 4 * (level - 1) + 5 * s.vit,
    atk: 4 + level + 2 * s.str,
    def: 1.5 * s.def,
    res: 1.5 * s.res,
    mag: s.mag,
    maxSp: 20 + 5 * s.mag,
    aspdMul: 1 + ASPD_PER_POINT * s.aspd,
    speed: BASE_SPEED,
    crit: Math.min(CRIT_MAX, CRIT_BASE + CRIT_PER_LUK * s.luk),
    hitBonus: 0.015 * s.luk,
    evade: Math.min(EVADE_MAX, EVADE_PER_LUK * s.luk),
    dropMul: 1 + DROP_PER_LUK * s.luk,
  };
}

/** 攻撃の間隔（秒）：武器の間隔 ÷ 攻撃の速さの倍率。下限 0.15秒 */
export function attackInterval(weaponCooldown: number, aspdMul: number): number {
  return Math.max(MIN_ATTACK_INTERVAL, weaponCooldown / Math.max(1, aspdMul));
}

/** 移動速度（px/秒）：基本 ×（1＋上昇分）。上限は基本の1.6倍 */
export function moveSpeed(bonus: number): number {
  return BASE_SPEED * Math.min(SPEED_MAX_MUL, 1 + Math.max(0, bonus));
}

/**
 * v0.2.1 以前の能力値（vit/str/def/agi/foc）が入ったセーブを、新しい7種類に移す。
 * 振り分けはすべてポイントに戻す。戻したら true（案内を出すため）
 */
export function migrateStats(p: { stats: Record<string, number>; statPoints: number }): boolean {
  const keys = Object.keys(p.stats);
  const isNew = STAT_KEYS.every((k) => typeof p.stats[k] === 'number') && keys.length === STAT_KEYS.length;
  if (isNew) return false;
  const total = keys.reduce((s, k) => s + (Number(p.stats[k]) || 0), 0);
  p.stats = emptyStats();
  p.statPoints += total;
  return true;
}
