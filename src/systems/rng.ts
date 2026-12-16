// 乱数の流れを分ける（v0.8.0.1：設計レビュー113）
// R0：いまの流れ（Math.random）。勝ち負けに関わるものはこれを使う
// R1：飾りの流れ。R2：敵ごとの流れ。どちらも画面を作るときに R0 から1回だけ引いた種から作る

/** 同じ種なら毎回同じ数を出す乱数（0以上1未満） */
export function mulberry32(seed: number): () => number {
  let a = seed >>> 0;
  return () => {
    a = (a + 0x6d2b79f5) >>> 0;
    let t = a;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

/** 種といくつかの番号を混ぜて、32ビットの新しい種にする */
export function mixSeed(seed: number, ...keys: number[]): number {
  let h = (seed ^ 0x9e3779b9) >>> 0;
  for (const k of keys) {
    h = Math.imul(h ^ (k >>> 0), 0x85ebca6b) >>> 0;
    h = (h ^ (h >>> 13)) >>> 0;
    h = Math.imul(h, 0xc2b2ae35) >>> 0;
    h = (h ^ (h >>> 16)) >>> 0;
  }
  return h >>> 0;
}

/** 種と番号から、その番号だけの乱数の流れを作る */
export function streamFor(seed: number, ...keys: number[]): () => number {
  return mulberry32(mixSeed(seed, ...keys));
}

/** 飾りの流れ（R1）の番号 */
export const FX_STREAM = 0x0f1;
/** 敵ごとの流れ（R2）の番号（このあとに組の番号・組の中の何番目か・出した回数を続ける） */
export const ENEMY_STREAM = 0xe2;
