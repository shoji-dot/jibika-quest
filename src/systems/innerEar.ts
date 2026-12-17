// 終章 内耳：前庭・三半規管と中ボス「迷い込んだ耳石」（v0.9.1：設計レビュー126）。Phaser に依存しない純粋ロジック。数値はすべて仮（ハードル高めで良い）。
// 医学的な背景：卵形嚢からずれた耳石が半規管に入り込み、頭の位置を変えたときに短いめまいがくり返す（台帳 MED-BPPV-01）。いちばん多いのは後半規管。
// 耳石が輪の通路を転がる・頭の向きが変わると向きが逆になる・めまいの画面のゆれは、ゲームの演出で、病気の実際の進み方や治療を表すものではない。

export const OTOLITH = {
  name: '迷い込んだ耳石', // 名前は仮
  count: 3, // 輪を回る耳石の数（120°ずつ離れる）
  hp: 16000, // 1つぶん
  def: 24,
  atk: 42,
  exp: 900,
  money: 250,
  radius: 104, // 輪のまん中の線の半径 px（6.5マス）
  speed: 0.6, // 回る速さ ラジアン/秒
  tiltEvery: 7, // 頭の向きが変わる間隔（秒）
  tiltWarn: 1, // 前触れ
  tiltStop: 1.5, // 止まる長さ（このあと向きが逆になる）
  vertigoSec: 0.5, // 当たったときの画面のゆれ（めまいの演出。操作はずらさない：設計レビュー122 §8）
  vertigoRot: 0.035, // 画面の傾き（ラジアン）
} as const;

/** 輪の部屋の大きさ（マス）。中心からの距離がこの間のマスが通路 */
export const RING = { r0: 5, r1: 8 } as const;

export type TiltPhase = 'roll' | 'warn' | 'stop';

/** 経過 t 秒の、頭の向きの段階（転がる → 前触れ → 止まる）。止まり終えるたびに向きが逆になる */
export function tiltPhase(t: number): TiltPhase {
  const u = ((t % OTOLITH.tiltEvery) + OTOLITH.tiltEvery) % OTOLITH.tiltEvery;
  const roll = OTOLITH.tiltEvery - OTOLITH.tiltWarn - OTOLITH.tiltStop;
  if (u < roll) return 'roll';
  if (u < roll + OTOLITH.tiltWarn) return 'warn';
  return 'stop';
}

/** 経過 t 秒の回る向き（+1 か -1）。止まり終えるたびに入れ替わる */
export function tiltDir(t: number): 1 | -1 {
  return Math.floor(Math.max(0, t) / OTOLITH.tiltEvery) % 2 === 0 ? 1 : -1;
}

/** i 番目の耳石の、角度 a での位置（中心 cx,cy） */
export function otolithPos(cx: number, cy: number, a: number, i: number): { x: number; y: number } {
  const th = a + (i * Math.PI * 2) / OTOLITH.count;
  return { x: cx + Math.cos(th) * OTOLITH.radius, y: cy + Math.sin(th) * OTOLITH.radius };
}

/** 輪の部屋で、マス (x,y)（中心のマス座標 cx,cy）が通路か */
export function inRingTile(x: number, y: number, cx: number, cy: number): boolean {
  const d = Math.hypot(x + 0.5 - cx, y + 0.5 - cy);
  return d >= RING.r0 && d <= RING.r1;
}
