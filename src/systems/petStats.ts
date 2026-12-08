// 仲間の能力値（v0.2.14：設計レビュー54 BB2）。Phaser に依存しない純粋ロジック。数値はすべて仮。
// 主人公と同じ7つの能力値・同じ式。レベルが上がると種類ごとの伸び方で自動に3ポイント振る。
import { COMPANIONS, PET_BEHAVIOR, type Companion, type CompanionKind } from './companions';
import { ASPD_PER_POINT, CRIT_BASE, CRIT_MAX, CRIT_PER_LUK, STAT_KEYS, type StatKey, type Stats } from './progression';

export const PET_STYLE_HP_MUL = { fixed: 1.5, guard: 1.3 } as const;

export function zeroStats(): Stats {
  return { vit: 0, str: 0, aspd: 0, mag: 0, def: 0, res: 0, luk: 0 };
}

/** 遠距離（弾）の仲間か */
export function isRanged(kind: CompanionKind): boolean {
  return !!PET_BEHAVIOR[kind].shot;
}

/**
 * 1レベルごとの伸び方（3ポイント）。
 * 近距離・まわり全体：力＋1、得意＋1、体力＋1（得意が力なら力＋2）。
 * 遠距離：魔力＋1、得意＋1、体力＋1（得意が魔力なら魔力＋2）
 */
export function petGrowth(kind: CompanionKind): Partial<Record<StatKey, number>> {
  const main: StatKey = isRanged(kind) ? 'mag' : 'str';
  const g: Partial<Record<StatKey, number>> = { vit: 1 };
  g[main] = (g[main] ?? 0) + 1;
  const fav = COMPANIONS[kind].stat;
  g[fav] = (g[fav] ?? 0) + 1;
  return g;
}

/** 能力値に伸び方を n 回分足す */
export function addGrowth(s: Stats, kind: CompanionKind, n: number): void {
  const g = petGrowth(kind);
  for (const k of STAT_KEYS) s[k] += (g[k] ?? 0) * n;
}

/** 能力値がない仲間（v0.2.13 以前のセーブ・新しく仲間になった）に、今のレベルまでの伸びを入れる */
export function ensurePetStats(c: Companion): Stats {
  if (!c.stats) {
    c.stats = zeroStats();
    addGrowth(c.stats, c.kind, Math.max(0, c.level - 1));
  }
  return c.stats;
}

export interface PetDerived {
  maxHp: number;
  atk: number; // 近距離・まわり全体は力、遠距離は魔力で決まる
  def: number;
  res: number;
  aspdMul: number;
  crit: number;
}

/** 仲間の能力（主人公と同じ式） */
export function petDerived(kind: CompanionKind, level: number, s: Stats): PetDerived {
  const style = PET_BEHAVIOR[kind].style;
  const hpMul = style === 'fixed' ? PET_STYLE_HP_MUL.fixed : style === 'guard' ? PET_STYLE_HP_MUL.guard : 1;
  const main = isRanged(kind) ? s.mag : s.str;
  return {
    maxHp: Math.round((20 + 4 * (Math.max(1, level) - 1) + 5 * s.vit) * hpMul),
    atk: 4 + level + 2 * main,
    def: 1.5 * s.def,
    res: 1.5 * s.res,
    aspdMul: 1 + ASPD_PER_POINT * s.aspd,
    crit: Math.min(CRIT_MAX, CRIT_BASE + CRIT_PER_LUK * s.luk),
  };
}

/** 仲間全員にかかる割合（仲間のスキル：v0.3.3。ゲームの状態は store が渡す） */
let petMods: () => { atkPct: number; hpPct: number } = () => ({ atkPct: 0, hpPct: 0 });
export function setPetModsProvider(f: () => { atkPct: number; hpPct: number }): void {
  petMods = f;
}

/** 仲間1匹の能力（能力値がなければ入れてから）。仲間のスキルの割合をかける */
export function petDerivedOf(c: Companion): PetDerived {
  const d = petDerived(c.kind, c.level, ensurePetStats(c));
  const m = petMods();
  if (!m.atkPct && !m.hpPct) return d;
  return { ...d, maxHp: Math.round(d.maxHp * (1 + m.hpPct)), atk: Math.round(d.atk * (1 + m.atkPct)) };
}

// ---- 鍛錬の書（能力値アップの道具） ----
export const BOOK_PREFIX = 'i_book_';
/** 鍛錬の書の道具 id → 上がる能力値 */
export function bookStat(itemId: string): StatKey | null {
  if (!itemId.startsWith(BOOK_PREFIX)) return null;
  const k = itemId.slice(BOOK_PREFIX.length) as StatKey;
  return STAT_KEYS.includes(k) ? k : null;
}

/** 鍛錬の書を使う：選んだ仲間のその能力値＋1 */
export function useBook(c: Companion, stat: StatKey): void {
  ensurePetStats(c)[stat] += 1;
}
