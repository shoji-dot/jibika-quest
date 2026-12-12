// 第3章のボス「番人アデノイド」（v0.5.1：設計レビュー87 TT5）。Phaser に依存しない純粋ロジック。
// 数値はすべて仮（2026-12-08：先に作り、釣り合いはあとで調整）。
// 医学的な背景：アデノイドは上咽頭の天井と後ろの壁にあるリンパ組織で、耳管の開口部の近くまで広がることがある（台帳 MED-NP-03）。
// 肥大したアデノイドは耳管をふさぎ、耳管機能障害の症状や中耳炎のくり返しにつながりうる（MED-NP-04）。
// 「ふさがり」が時間でたまる・左右の張り出しを攻撃すると減る・耳の詰まりで遅くなる・ふくらむ波、はゲームの演出で、
// アデノイドや耳管機能障害の実際の経過・症状の強さ・治療を表すものではない。

export const ADENOID = {
  name: '番人アデノイド', // 名前は仮（設計レビュー87 §5：未決着）
  hp: 9000, // v0.5.2：14000 → 9000（設計レビュー92 提案A。Lv50・張り出しを先に崩す遊び方で約2分）
  def: 14,
  contactAtk: 26,
  exp: 600,
  money: 300,
  size: 64, // 絵の一辺（ドット）
  // ふさがり（0〜100）。時間でたまり、張り出しが残っているほど速い
  blockStart: 20,
  blockBase: 1.2, // 毎秒
  blockPerLobe: 1.4, // 残っている張り出し1つにつき、毎秒これだけ速くなる
  blockHard: 60, // これ以上：本体が硬い（ダメージ半分）・耳の詰まりがたまる
  bodyHardMult: 0.5,
  // 左右の張り出し（耳管の出口の近くまで広がった部分：MED-NP-03 の演出）
  lobes: 2,
  lobeHp: 500,
  lobeDef: 6,
  lobeHitDrop: 0.02, // 張り出しに与えたダメージ × これだけ、ふさがりが減る（1回の上限あり）
  lobeHitDropMax: 3,
  lobeBreakDrop: 35, // 張り出しを崩すと、ふさがりがこれだけ減る
  lobeRegrowSec: 18, // 崩した張り出しが、また張り出すまで
  lobeOffset: 40, // 本体の中心から左右へ（px）
  // 耳の詰まり（耳管の出口がふさがる：MED-NP-04・MED-ET-03 の演出）
  clogSlowMul: 0.8, // 詰まっている間の速さの倍率（いちばん強いとき）
  // ふくらむ波：前触れ → まわりに当たる
  pulseEvery: 6.5,
  pulseWindup: 0.9,
  pulseRadius: 76,
  pulseAtk: 30,
  // 菌を呼ぶ（設計レビュー87 TT4 の上咽頭の菌）
  summonEvery: 14,
  summonCount: 2,
  maxSummons: 4,
} as const;

/** 第3章クリアのご褒美（仮） */
export const CH3_CLEAR_REWARD = { title: '上咽頭の番人を退けた者', money: 1500, exp: 5000 } as const;

/** ふさがりの増え方（毎秒）：張り出しが残っているほど速い */
export function blockRate(lobesAlive: number): number {
  return ADENOID.blockBase + ADENOID.blockPerLobe * Math.max(0, Math.min(ADENOID.lobes, lobesAlive));
}

/** ふさがりを dt 秒進める（0〜100） */
export function stepBlock(block: number, dt: number, lobesAlive: number): number {
  return clamp100(block + blockRate(lobesAlive) * dt);
}

/** 張り出しにダメージを与えたとき、ふさがりが少し減る */
export function blockAfterLobeHit(block: number, dmg: number): number {
  const drop = Math.min(ADENOID.lobeHitDropMax, Math.max(0, dmg) * ADENOID.lobeHitDrop);
  return clamp100(block - drop);
}

/** 張り出しを崩したとき、ふさがりが大きく減る */
export function blockAfterLobeBreak(block: number): number {
  return clamp100(block - ADENOID.lobeBreakDrop);
}

/** 本体へのダメージ：ふさがりが強い間は半分（最低1） */
export function adenoidBodyDamage(amount: number, block: number): number {
  if (block < ADENOID.blockHard) return amount;
  return Math.max(1, Math.round(amount * ADENOID.bodyHardMult));
}

/** 耳の詰まりの強さ（0〜1）：ふさがりが blockHard から 100 へ行く間に 0 → 1 */
export function clogLevel(block: number): number {
  if (block <= ADENOID.blockHard) return 0;
  return Math.min(1, (block - ADENOID.blockHard) / (100 - ADENOID.blockHard));
}

/** 詰まっている間の速さの倍率（1 → clogSlowMul） */
export function clogSpeedMul(block: number): number {
  return 1 - (1 - ADENOID.clogSlowMul) * clogLevel(block);
}

/** 本体の絵の大きさ（ふさがりが強いほど大きく見える：1.0〜1.2） */
export function adenoidScale(block: number): number {
  return 1 + 0.2 * (clamp100(block) / 100);
}

/** 呼び出してよいか */
export function canSummonNp(alive: number): boolean {
  return alive < ADENOID.maxSummons;
}

function clamp100(v: number): number {
  return Math.max(0, Math.min(100, v));
}
