// 鼻腔（v0.6.0：設計レビュー94 §3）。Phaser に依存しない純粋ロジック。数値はすべて仮。
// 医学的な背景：鼻甲介は腫れたり縮んだりして空気の流れを調節し、アレルギーやかぜで腫れると鼻づまりになる（台帳 MED-NOSE-03）。
// アレルギー性鼻炎は、花粉・ダニなどのアレルゲンに対する IgE がかかわる反応で、くしゃみ・鼻水・鼻づまりが出る（MED-RHI-01・02）。
// 「アレルゲンが近くにいると数秒で腫れて道がふさがる・倒すと縮む」「当たるとくしゃみで少し動けない」はゲームの演出で、
// 実際の速さ・症状の強さを表すものではない。

/** 鼻甲介の腫れ（0〜1） */
export const SWELL = {
  riseSec: 3, // アレルゲンが残っていると、この秒数で腫れきる
  fallSec: 2.5, // アレルゲンがいなくなると、この秒数で縮みきる
  blockAt: 0.5, // これ以上で道がふさがる
} as const;

/** くしゃみ・涙の泉 */
export const NOSE_FX = {
  sneezeSec: 0.4, // 花粉に当たると、この間ほとんど動けない
  sneezeMul: 0.05,
  sneezeCooldownSec: 2,
  springCooldownSec: 1,
} as const;

/** 鼻甲介を腫らす敵（アレルゲン） */
export const ALLERGEN_KINDS: ReadonlySet<string> = new Set(['pollen', 'mite', 'mite_s']);

/** 腫れを dt 秒進める */
export function stepSwell(level: number, dt: number, allergensAlive: number): number {
  const next = allergensAlive > 0 ? level + dt / SWELL.riseSec : level - dt / SWELL.fallSec;
  return Math.max(0, Math.min(1, next));
}

/** 道がふさがっているか */
export function isSwollen(level: number): boolean {
  return level >= SWELL.blockAt;
}

/** 左右どちらの鼻腔か（鼻中隔は x9〜10。px） */
export function noseSideAt(xPx: number, tile = 16): 'L' | 'R' {
  return xPx < 9.5 * tile ? 'L' : 'R';
}

/** 行がどの鼻甲介の段か（なければ -1） */
export function noseTierAt(row: number, tiers: readonly { y0: number; y1: number }[]): number {
  return tiers.findIndex((t) => row >= t.y0 && row <= t.y1);
}
