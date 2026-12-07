// 仲間の体力（v0.2.13：設計レビュー51 Z2／v0.2.14：設計レビュー54 BB1）。Phaser に依存しない純粋ロジック。数値はすべて仮。
import { contactDamage } from './combat';
import { PET_BEHAVIOR, type Companion, type CompanionKind } from './companions';
import { petDerivedOf } from './petStats';

export const PET_HP = {
  invuln: 0.8, // 受けたあと続けて受けない秒数
  snackRate: 0.5, // 仲間のおやつで戻る割合
} as const;

/** 仲間の最大体力（能力値から。v0.2.14） */
export function petMaxHpOf(c: Companion): number {
  return petDerivedOf(c).maxHp;
}

/** 今の体力（保存していなければ全部） */
export function petHpOf(c: Companion): number {
  if (c.down) return 0;
  return Math.min(petMaxHpOf(c), c.hp ?? petMaxHpOf(c));
}

/** 触れたときに受けるダメージ（主人公と同じ式：防御で減る） */
export function petContactDamage(c: Companion, enemyAtk: number): number {
  return contactDamage(enemyAtk, petDerivedOf(c).def);
}

/** 胞子・圧の波で受けるダメージ（抵抗で減る） */
export function petSpecialDamage(c: Companion, atk: number): number {
  return contactDamage(atk, petDerivedOf(c).res);
}

/** ダメージを受ける。倒れたら true */
export function hurtCompanion(c: Companion, dmg: number): boolean {
  const hp = Math.max(0, petHpOf(c) - dmg);
  c.hp = hp;
  if (hp <= 0) c.down = true;
  return hp <= 0;
}

/** 集落に戻ったとき：体力を全部戻し、倒れた仲間も復活する。何か戻ったら true */
export function restoreAll(list: Companion[]): boolean {
  let changed = false;
  for (const c of list) {
    if (c.down || (c.hp !== undefined && c.hp < petMaxHpOf(c))) changed = true;
    c.down = false;
    c.hp = undefined;
  }
  return changed;
}

/** 仲間のおやつ：倒れていない仲間の体力を最大の半分ずつ戻す。戻せた仲間の数を返す */
export function feedSnack(list: Companion[], party: readonly CompanionKind[]): number {
  let n = 0;
  for (const c of list) {
    if (!party.includes(c.kind) || c.down) continue;
    const max = petMaxHpOf(c);
    const hp = petHpOf(c);
    if (hp >= max) continue;
    c.hp = Math.min(max, hp + Math.ceil(max * PET_HP.snackRate));
    if (c.hp >= max) c.hp = undefined;
    n++;
  }
  return n;
}

/** 目覚めの鈴：倒れた仲間1匹を復活させる（体力は全部） */
export function ringBell(c: Companion): boolean {
  if (!c.down) return false;
  c.down = false;
  c.hp = undefined;
  return true;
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
