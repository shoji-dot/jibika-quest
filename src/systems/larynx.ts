// 第7章 下咽頭・喉頭（v0.7.2：設計レビュー107）。Phaser に依存しない純粋ロジック。数値はすべて仮。
// 医学的な背景：飲みこむとき、喉頭蓋が後ろへ倒れて喉頭の入口をふさぎ、食べ物は食道へ送られる（台帳 MED-HYP-02）。
// 声帯は、息をするとき開き、声を出すとき閉じる（台帳 MED-LAR-02）。
// 「飲みこみの波」「声門の扉」の間隔・強さはゲームの演出で、実際の動きの速さを表すものではない。

/** 飲みこみの波（下咽頭の広間） */
export const SWALLOW = {
  every: 10, // くり返しの長さ（秒）
  warn: 1, // 前触れ
  active: 2.5, // 波が続く長さ（喉頭蓋の扉が閉じ、床が食道の口へ流れる）
  push: 70, // 床の流れの速さ px/秒
  mouthR: 12, // 食道の口にふれたとみなす距離 px
} as const;

/** 声門の扉（喉頭の前庭） */
export const GLOTTIS = {
  open: 3, // 開いている（息を吸う）
  warn: 0.5, // 閉じる前触れ
  closed: 2, // 閉じている（声を出す）
} as const;

export type SwallowPhase = 'idle' | 'warn' | 'active';
export type GlottisPhase = 'open' | 'warn' | 'closed';

/** 経過 t 秒の、飲みこみの波の段階（静か → 前触れ → 波） */
export function swallowPhase(t: number): SwallowPhase {
  const u = ((t % SWALLOW.every) + SWALLOW.every) % SWALLOW.every;
  const idle = SWALLOW.every - SWALLOW.warn - SWALLOW.active;
  if (u < idle) return 'idle';
  if (u < idle + SWALLOW.warn) return 'warn';
  return 'active';
}

/** 経過 t 秒の、声門の扉の段階（開く → 前触れ → 閉じる） */
export function glottisPhase(t: number): GlottisPhase {
  const period = GLOTTIS.open + GLOTTIS.warn + GLOTTIS.closed;
  const u = ((t % period) + period) % period;
  if (u < GLOTTIS.open) return 'open';
  if (u < GLOTTIS.open + GLOTTIS.warn) return 'warn';
  return 'closed';
}

/** (px,py) から (tx,ty) へ向かう、速さ speed の速度。重なっていれば0 */
export function pushToward(px: number, py: number, tx: number, ty: number, speed: number): { vx: number; vy: number } {
  const dx = tx - px;
  const dy = ty - py;
  const d = Math.hypot(dx, dy);
  if (d < 1e-6) return { vx: 0, vy: 0 };
  return { vx: (dx / d) * speed, vy: (dy / d) * speed };
}
