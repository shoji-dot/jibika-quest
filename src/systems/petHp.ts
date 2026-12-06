// 仲間の体力（v0.2.13：設計レビュー51 Z2）。Phaser に依存しない純粋ロジック。数値はすべて仮。
import { PET_BEHAVIOR, type CompanionKind } from './companions';

export const PET_HP = {
  base: 20,
  perLevel: 6,
  fixedMul: 1.5, // 動かない仲間は丈夫（演出）
  guardMul: 1.3, // 護衛の仲間も丈夫（演出）
  invuln: 0.8, // 受けたあと続けて受けない秒数
  downSec: 30, // 倒れたあと呼び出せない秒数
  restFullSec: 10, // しまっている間、何秒で全部戻るか
} as const;

/** 仲間の最大体力 */
export function petMaxHp(kind: CompanionKind, level: number): number {
  const style = PET_BEHAVIOR[kind].style;
  const mul = style === 'fixed' ? PET_HP.fixedMul : style === 'guard' ? PET_HP.guardMul : 1;
  return Math.round((PET_HP.base + PET_HP.perLevel * Math.max(1, level)) * mul);
}

/** 仲間が受けるダメージ：敵の攻撃力 − 仲間のレベル（最低1） */
export function petDamage(atk: number, level: number): number {
  return Math.max(1, Math.round(atk - Math.max(1, level)));
}

/** しまっている間の回復（1秒あたり） */
export function petRestRegen(maxHp: number): number {
  return maxHp / PET_HP.restFullSec;
}

/** 敵が追いかける相手：見える範囲で一番近い相手の番号（いなければ -1） */
export function pickChaseTarget(ex: number, ey: number, sight: number, cands: { x: number; y: number }[]): number {
  let best = -1;
  let bd = Infinity;
  cands.forEach((c, i) => {
    const d = Math.hypot(c.x - ex, c.y - ey);
    if (d < sight && d < bd) {
      bd = d;
      best = i;
    }
  });
  return best;
}

/** 仲間の型の見出し（メニュー用）：動く／動かない・近距離／遠距離／まわり全体 */
export function petTypeLabel(kind: CompanionKind): string {
  const b = PET_BEHAVIOR[kind];
  const move = b.speed > 0 ? '動く' : '動かない';
  const atk = b.shot ? '遠距離' : b.aoe ? 'まわり全体' : '近距離';
  return `${move}・${atk}`;
}

/** 仲間の弾の色（v0.2.13 Z3） */
export const PET_SHOT_COLOR: Partial<Record<CompanionKind, number>> = {
  morax: 0x8fd8ff,
  hflu: 0xffe066,
  aeru: 0x6ad07a,
  niger: 0x2a2a34,
};
/** 弾の速さ（px/秒） */
export const PET_SHOT_SPEED = 180;
