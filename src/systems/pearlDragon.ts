// 奥の上鼓室の中盤ボス「真珠竜」（v0.4.4：設計レビュー82 RR2・RR3）。Phaser に依存しない純粋ロジック。
// 数値はすべて仮（2026-12-08：先に作り、釣り合いはあとで調整）。
// 医学的な背景：真珠腫（台帳 MED-CHO-01）、骨を侵食しうる（MED-CHO-02）、遺残と再発（MED-CHO-05）。
// 殻の板・突進・白いはがれ・柱を削る・欠片が逃げる、はゲームの演出で、真珠腫や手術の実際の性質を表すものではない。
import type { SpellId } from './magic';

export const DRAGON = {
  name: '真珠竜',
  hp: 9000,
  def: 12,
  contactAtk: 24,
  exp: 400,
  money: 200,
  size: 64, // 絵の一辺（ドット）
  // 殻の板（3枚）。残っているうちはダメージが減る（固まった大耳垢の殻と同じ考え方）
  plates: 3,
  plateHp: 30,
  plateMult: 0.3,
  // 動き（秒・px/秒）
  walkSpeed: 26,
  chargeEvery: 4.5, // 突進の間隔
  chargeRange: 150, // これより近いときだけ突進する
  windupSec: 0.6, // 突進の前触れ（体を低くする）
  chargeSec: 0.7,
  chargeSpeed: 170,
  restSec: 0.9, // 突進のあと止まる
  flakeEvery: 7, // 白いはがれ（角化物）を散らす間隔
  flakeCount: 5,
  flakeSpread: 52, // 主人公のまわりのこの範囲に散らす（px）
  flakeSec: 6, // はがれが床に残る時間
  flakeSlowSec: 0.25, // 踏んでいる間、遅くなる（踏み続けると延びる）
  erodeEvery: 9, // 骨の柱を削る間隔
  pillarHp: 3, // 柱は3回削られると崩れる
  summonEvery: 15, // 真珠竜の子を呼ぶ間隔
  summonCount: 2,
  maxSummons: 4,
  fragments: 3, // 倒したときに逃げる欠片の数（決まった流れ。RR3）
} as const;

/** 殻の板を削る量（骨の壁と同じ：鋭匙は1回で3、ドリルは1回の中で6回×1。ほかの攻撃では削れない） */
export const PLATE_DMG: Partial<Record<SpellId, number>> = { curette: 3, drill: 1 };

/** 殻の板が1枚でも残っているか */
export function platesLeft(plates: readonly number[]): number {
  return plates.filter((p) => p > 0).length;
}

/** 殻の効き目をかけたダメージ。板が残っているうちは3割（最低1） */
export function plateDamage(amount: number, plates: readonly number[]): number {
  if (platesLeft(plates) === 0) return amount;
  return Math.max(1, Math.round(amount * DRAGON.plateMult));
}

/**
 * 殻の板を削る（残っている一番前の板から）。鋭匙・ドリルだけ。
 * 返り値：削ったあとの板と、この1回で割れた板があったか
 */
export function carvePlate(plates: readonly number[], spell: SpellId): { plates: number[]; broke: boolean } {
  const dmg = PLATE_DMG[spell] ?? 0;
  const next = [...plates];
  const i = next.findIndex((p) => p > 0);
  if (i < 0 || dmg <= 0) return { plates: next, broke: false };
  next[i] = Math.max(0, next[i] - dmg);
  return { plates: next, broke: next[i] === 0 };
}

/** はじめの殻の板 */
export function freshPlates(): number[] {
  return Array.from({ length: DRAGON.plates }, () => DRAGON.plateHp);
}

/** 呼び出してよいか（生きている呼び出した子が上限より少ない） */
export function canSummonPearl(alive: number): boolean {
  return alive < DRAGON.maxSummons;
}

/** 骨の柱の絵の段階（0：無傷 〜 2：ひびだらけ）。体力0は崩れて消える */
export function pillarStage(hp: number): number {
  return Math.max(0, Math.min(2, DRAGON.pillarHp - hp));
}
