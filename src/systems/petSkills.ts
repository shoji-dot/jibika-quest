// 仲間の特殊スキル（v0.3.3：設計レビュー52 AA4・61 GG4）。Phaser に依存しない純粋ロジック。数値はすべて仮。
// 薬や治療をモチーフにしたスキルは作らない（Instruction 6-4）。
import type { StatKey } from './progression';
import type { Companion, CompanionKind } from './companions';

/** スキルを覚えるレベル（4つ目の Lv150 は研究が進んだ仲間だけ届く） */
export const SKILL_LEVELS = [25, 50, 100, 150] as const;

/** スキルの効果の合計。数はすべて足し算で重なる（GG4） */
export interface SkillTotals {
  stat: Partial<Record<StatKey, number>>; // 能力値に足す点数
  statPct: Partial<Record<StatKey, number>>; // 能力値を上げる割合（0.05＝5%）
  maxHpPct: number; // 最大HP
  aspdPct: number; // 攻撃の速さ
  movePct: number; // 足の速さ（上限1.6倍は今のまま）
  crit: number; // 会心（上限50%は今のまま）
  evade: number; // 回避（上限30%は今のまま）
  recruitPct: number; // 仲間になりやすさ
  heatHitPct: number; // 攻撃が当たると、その割合の追加ダメージ
  dmgTakenPct: number; // 受けるダメージを減らす割合
  invulnSec: number; // 無敵時間
  matDropPct: number; // 素材が落ちやすい
  moneyPct: number; // 研究費
  onigiriPct: number; // おにぎりの回復
  regenPct: number; // 5秒ごとに最大HPのこの割合を回復
  petAtkPct: number; // 仲間全員の攻撃
  petHpPct: number; // 仲間の体力
  spRegenPct: number; // 処置ポイントの回復
  magicPct: number; // 魔法の威力
  cauteryPct: number; // 焼灼の円の大きさ
  incisedSec: number; // 切開で弱る時間
  pickupPct: number; // 拾う範囲
  cerumenMatMul: number; // 耳垢の塊の素材の倍率（1＝そのまま）
}

type Eff = Partial<Omit<SkillTotals, 'stat' | 'statPct'>> & { stat?: Partial<Record<StatKey, number>>; statPct?: Partial<Record<StatKey, number>> };

export interface PetSkill {
  lv: (typeof SKILL_LEVELS)[number];
  name: string; // メニューに出す説明
  eff: Eff;
}

/** 仲間ごとのスキル（設計レビュー61 付録の表） */
export const PET_SKILLS: Record<CompanionKind, PetSkill[]> = {
  hoteri: [
    { lv: 25, name: '攻撃力＋5', eff: { stat: { str: 5 } } },
    { lv: 50, name: '攻撃力＋5%', eff: { statPct: { str: 0.05 } } },
    { lv: 100, name: '仲間になりやすさ＋20%', eff: { recruitPct: 0.2 } },
    { lv: 150, name: '攻撃が当たると、その10%の追加ダメージ（小さな炎）', eff: { heatHitPct: 0.1 } },
  ],
  pneumo: [
    { lv: 25, name: '防御＋5', eff: { stat: { def: 5 } } },
    { lv: 50, name: '最大HP＋5%', eff: { maxHpPct: 0.05 } },
    { lv: 100, name: '受けるダメージ−5%', eff: { dmgTakenPct: 0.05 } },
    { lv: 150, name: '無敵時間＋0.2秒', eff: { invulnSec: 0.2 } },
  ],
  hflu: [
    { lv: 25, name: '攻撃速度＋5', eff: { stat: { aspd: 5 } } },
    { lv: 50, name: '足の速さ＋5%', eff: { movePct: 0.05 } },
    { lv: 100, name: '攻撃の速さ＋5%', eff: { aspdPct: 0.05 } },
    { lv: 150, name: '回避＋3%', eff: { evade: 0.03 } },
  ],
  morax: [
    { lv: 25, name: '幸運＋5', eff: { stat: { luk: 5 } } },
    { lv: 50, name: '素材が落ちやすい＋10%', eff: { matDropPct: 0.1 } },
    { lv: 100, name: '研究費＋10%', eff: { moneyPct: 0.1 } },
    { lv: 150, name: '会心＋3%', eff: { crit: 0.03 } },
  ],
  aeru: [
    { lv: 25, name: '体力＋5', eff: { stat: { vit: 5 } } },
    { lv: 50, name: '最大HP＋5%', eff: { maxHpPct: 0.05 } },
    { lv: 100, name: 'おにぎりの回復＋20%', eff: { onigiriPct: 0.2 } },
    { lv: 150, name: '5秒ごとに最大HPの1%回復', eff: { regenPct: 0.01 } },
  ],
  staph: [
    { lv: 25, name: '攻撃力＋3・攻撃速度＋3', eff: { stat: { str: 3, aspd: 3 } } },
    { lv: 50, name: '仲間全員の攻撃＋10%', eff: { petAtkPct: 0.1 } },
    { lv: 100, name: '仲間になりやすさ＋20%', eff: { recruitPct: 0.2 } },
    { lv: 150, name: '仲間の体力＋20%', eff: { petHpPct: 0.2 } },
  ],
  niger: [
    { lv: 25, name: '処置力＋5', eff: { stat: { mag: 5 } } },
    { lv: 50, name: '処置ポイントの回復＋10%', eff: { spRegenPct: 0.1 } },
    { lv: 100, name: '魔法の威力＋5%', eff: { magicPct: 0.05 } },
    { lv: 150, name: '焼灼の円の大きさ＋10%', eff: { cauteryPct: 0.1 } },
  ],
  bulge: [
    { lv: 25, name: '体力＋10', eff: { stat: { vit: 10 } } },
    { lv: 50, name: '最大HP＋10%', eff: { maxHpPct: 0.1 } },
    { lv: 100, name: '切開で弱る時間＋1秒', eff: { incisedSec: 1 } },
  ],
  plug: [
    { lv: 25, name: '防御＋5', eff: { stat: { def: 5 } } },
    { lv: 50, name: '素材が落ちやすい＋10%', eff: { matDropPct: 0.1 } },
    { lv: 100, name: '拾う範囲＋50%', eff: { pickupPct: 0.5 } },
    { lv: 150, name: '耳垢の塊の素材が2倍', eff: { cerumenMatMul: 2 } },
  ],
};

export function emptyTotals(): SkillTotals {
  return {
    stat: {}, statPct: {}, maxHpPct: 0, aspdPct: 0, movePct: 0, crit: 0, evade: 0, recruitPct: 0, heatHitPct: 0, dmgTakenPct: 0,
    invulnSec: 0, matDropPct: 0, moneyPct: 0, onigiriPct: 0, regenPct: 0, petAtkPct: 0, petHpPct: 0, spRegenPct: 0, magicPct: 0,
    cauteryPct: 0, incisedSec: 0, pickupPct: 0, cerumenMatMul: 1,
  };
}

/** その仲間が覚えているスキル */
export function learnedSkills(c: Pick<Companion, 'kind' | 'level'>): PetSkill[] {
  return PET_SKILLS[c.kind].filter((s) => c.level >= s.lv);
}

/** 受けるダメージを減らす割合の上限（重ねすぎて0にならないように） */
export const DMG_TAKEN_MAX = 0.5;

/**
 * 効いているスキルの合計（GG4）：連れて行く枠に入っていて、倒れていない仲間。出していてもしまっていても効く。
 * 同じ効果は足し算。耳垢の素材の倍率だけは、いちばん大きいもの
 */
export function skillTotals(list: readonly Companion[], party: readonly CompanionKind[]): SkillTotals {
  const t = emptyTotals();
  for (const kind of party) {
    const c = list.find((v) => v.kind === kind);
    if (!c || c.down) continue;
    for (const sk of learnedSkills(c)) {
      for (const [k, v] of Object.entries(sk.eff) as [keyof Eff, unknown][]) {
        if (k === 'stat' || k === 'statPct') {
          for (const [s, n] of Object.entries(v as Record<StatKey, number>) as [StatKey, number][]) t[k][s] = (t[k][s] ?? 0) + n;
        } else if (k === 'cerumenMatMul') {
          t.cerumenMatMul = Math.max(t.cerumenMatMul, v as number);
        } else {
          (t[k] as number) += v as number;
        }
      }
    }
  }
  t.dmgTakenPct = Math.min(DMG_TAKEN_MAX, t.dmgTakenPct);
  return t;
}
