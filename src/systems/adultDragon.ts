// 真珠竜の成竜3体（v0.9.0：設計レビュー124）。Phaser に依存しない純粋ロジック。数値はすべて仮（ハードル高めで良い）。
// 医学的な背景：真珠腫は良性だが広がって骨を壊しうる（台帳 MED-CHO-01・02）。取り残した所が育つことがある（MED-CHO-05）。
// 欠片が別の場所で違う育ち方をする・骨のとけた所・分かれる・殻の板は、ゲームの演出で、真珠腫の実際の性質や治療を表すものではない。

export type AdultKind = 'bone' | 'split' | 'shell';

export const ADULT = {
  hp: 52000,
  def: 22,
  atk: 44,
  exp: 3000,
  money: 800,
  size: 64,
  scale: 1.25, // 第2章の真珠竜の絵を大きくして使う（演出）
  // 動き：歩いて近づく → 前触れ → 突進 → 止まる
  walkSpeed: 30,
  keepDist: 44, // これより近いときは歩いて押しこまない（ふれ続けるだけで削られるのを防ぐ。突進は当たる：作りながら足した）
  chargeEvery: 4,
  chargeRange: 150,
  windupSec: 0.7,
  chargeSec: 0.6,
  chargeSpeed: 190,
  restSec: 0.8,
  // 骨を溶かす竜：poolEvery 秒ごとに足元へ前触れの輪 → 骨のとけた所（poolSec 秒・半径 poolR）。中にいると poolTick 秒ごとに poolDmg
  poolEvery: 6,
  poolWarn: 0.8,
  poolSec: 8,
  poolR: 22,
  poolTick: 0.5,
  poolDmg: 9,
  poolMax: 4,
  // 分かれる竜：体力がこの割合を切るたびに、真珠竜の子を splitCount 匹
  splitAt: [2 / 3, 1 / 3],
  splitCount: 2,
  // 殻の固い竜：殻の板は第2章の真珠竜と同じ（pearlDragon.ts の freshPlates・plateDamage・carvePlate を使う）
} as const;

/** 育ち方ごとの名前・色（演出）・現れる場所（画面のid）・倒したかの印 */
export const ADULTS: Record<AdultKind, { name: string; tint: number; area: string; flag: string; enemy: string }> = {
  bone: { name: '骨を溶かす竜', tint: 0xffd890, area: 'maxillary', flag: 'adultBoneDown', enemy: 'adult_bone' },
  split: { name: '分かれる竜', tint: 0xff98e0, area: 'tonsil_back', flag: 'adultSplitDown', enemy: 'adult_split' },
  shell: { name: '殻の固い竜', tint: 0x88d0ff, area: 'latneck_room', flag: 'adultShellDown', enemy: 'adult_shell' },
};

export const ADULT_KINDS: AdultKind[] = ['bone', 'split', 'shell'];

export type AdultPhase = 'walk' | 'windup' | 'charge' | 'rest';

/** 突進の段階を1つ進める（時間切れなら次へ） */
export function nextAdultPhase(p: AdultPhase): { phase: AdultPhase; t: number } {
  if (p === 'windup') return { phase: 'charge', t: ADULT.chargeSec };
  if (p === 'charge') return { phase: 'rest', t: ADULT.restSec };
  return { phase: 'walk', t: ADULT.chargeEvery };
}

/** 骨のとけた所（中心 cx,cy）の中に (px,py) がいるか */
export function inPool(px: number, py: number, cx: number, cy: number): boolean {
  return Math.hypot(px - cx, py - cy) <= ADULT.poolR;
}

/** 前の体力 prev から今の体力 now になったとき、新しく切った「分かれる」境目の数 */
export function splitsCrossed(prev: number, now: number): number {
  let n = 0;
  for (const f of ADULT.splitAt) {
    const line = ADULT.hp * f;
    if (prev >= line && now < line) n++;
  }
  return n;
}

/** 3体とも倒したか */
export function allAdultsDown(flags: Record<string, unknown>): boolean {
  return ADULT_KINDS.every((k) => !!flags[ADULTS[k].flag]);
}

/** 倒した数 */
export function adultsDown(flags: Record<string, unknown>): number {
  return ADULT_KINDS.filter((k) => !!flags[ADULTS[k].flag]).length;
}
