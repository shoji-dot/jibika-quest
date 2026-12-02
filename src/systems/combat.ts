// 戦闘計算（純粋ロジック）

export type WeaponType = 'blade' | 'suction';

export interface DamageInput {
  atk: number; // 攻撃側の攻撃力
  weaponMult: number; // 武器倍率
  typeMult: number; // 相性倍率（敵ごと）
  critRate: number; // 0〜1
  targetDef: number;
  rng: () => number; // 0以上1未満
}

export interface DamageResult {
  amount: number;
  crit: boolean;
}

export const CRIT_MULT = 1.8;

/** 与ダメージ：攻撃×倍率×相性×(0.85〜1.15)、クリティカルで1.8倍、防御を引き最低1 */
export function calcDamage(i: DamageInput): DamageResult {
  const variance = 0.85 + i.rng() * 0.3;
  const crit = i.rng() < i.critRate;
  let dmg = i.atk * i.weaponMult * i.typeMult * variance;
  if (crit) dmg *= CRIT_MULT;
  // v0.2.2：防御は割合で効く（攻撃 ÷（攻撃＋防御））。数値が億まで伸びても成り立つ（設計レビュー28 J2）
  dmg *= defenseRatio(i.atk, i.targetDef);
  return { amount: Math.max(1, Math.round(dmg)), crit };
}

/** 攻撃が防御を通る割合：攻撃 ÷（攻撃＋防御）。防御0なら1 */
export function defenseRatio(atk: number, def: number): number {
  const a = Math.max(0, atk);
  const d = Math.max(0, def);
  return a + d > 0 ? a / (a + d) : 0;
}

/**
 * 敵から受けるダメージ：敵の攻撃 × 敵の攻撃 ÷（敵の攻撃＋守り×0.5）、最低1。
 * v0.2.2 で割合の計算に変更（守り0なら敵の攻撃そのまま。v0.2.1 の「敵の攻撃−守り×0.5」と小さな数値ではほぼ同じ）
 */
export function contactDamage(enemyAtk: number, playerDef: number): number {
  return Math.max(1, Math.round(enemyAtk * defenseRatio(enemyAtk, playerDef * 0.5)));
}

/**
 * 自動攻撃で狙う候補（判断 E5）。武器の射程内に雑魚がいれば雑魚だけを候補にし、いなければボスも加える。
 * ボスの縁は近くにいると常に「最も近い」になるため、そのままだと周りの雑魚を払えなくなる。
 */
export function attackCandidates<T extends { x: number; y: number }>(
  minions: readonly T[],
  boss: T | null,
  ox: number,
  oy: number,
  range: number,
): T[] {
  const list = [...minions];
  const minionNear = minions.some((m) => Math.hypot(m.x - ox, m.y - oy) <= range);
  if (boss && !minionNear) list.push(boss);
  return list;
}

/** 標準の敵（16ドット）より大きい敵の「はみ出し分」（px）。大きい敵の縁まで攻撃が届くようにする（設計レビュー21 B3） */
export function overhang(size: number | undefined): number {
  return Math.max(0, ((size ?? 16) - 16) / 2);
}

/**
 * 最も近い対象を返す（射程外なら null）。
 * extra を渡すと、対象ごとの「はみ出し分」を射程に足して判定する（大きい敵の縁まで届く）。
 */
export function nearestInRange<T extends { x: number; y: number }>(
  ox: number,
  oy: number,
  range: number,
  targets: readonly T[],
  extra?: (t: T) => number,
): T | null {
  let best: T | null = null;
  if (extra) {
    // 縁までの距離（中心までの距離 − はみ出し分）で比べる
    let bestEdge = range;
    for (const t of targets) {
      const edge = Math.hypot(t.x - ox, t.y - oy) - extra(t);
      if (edge <= bestEdge) {
        bestEdge = edge;
        best = t;
      }
    }
    return best;
  }
  let bestD = range * range;
  for (const t of targets) {
    const dx = t.x - ox;
    const dy = t.y - oy;
    const d = dx * dx + dy * dy;
    if (d <= bestD) {
      bestD = d;
      best = t;
    }
  }
  return best;
}

export const HIT_PER_FOCUS = 0.015; // 集中1ポイントあたりの命中補正
export const HIT_MIN = 0.5;
export const HIT_MAX = 1;

/**
 * 命中率 ＝ 100% − 敵の回避 ＋ 集中×1.5%（50〜100%）。
 * 必中の武器（吸引の杖）は常に100%。
 */
export function hitChance(focus: number, evade: number, sureHit: boolean): number {
  if (sureHit) return 1;
  const p = 1 - evade + Math.max(0, focus) * HIT_PER_FOCUS;
  return Math.min(HIT_MAX, Math.max(HIT_MIN, p));
}

/** 命中判定（rng は 0以上1未満） */
export function rollHit(chance: number, rng: () => number): boolean {
  return rng() < chance;
}
