// 仲間の特殊スキル（v0.3.3：設計レビュー52 AA4・61 GG4）
import { afterEach, describe, expect, it } from 'vitest';
import { learnedSkills, PET_SKILLS, SKILL_LEVELS, skillTotals, DMG_TAKEN_MAX } from '../src/systems/petSkills';
import { COMPANION_KINDS, type Companion } from '../src/systems/companions';
import { derived, effectiveStats, moneyMul, store } from '../src/game/store';
import { createNewSave } from '../src/systems/save';
import { CRIT_MAX, derive } from '../src/systems/progression';
import { petDerived, petDerivedOf, zeroStats } from '../src/systems/petStats';

const pet = (kind: Companion['kind'], level: number, extra: Partial<Companion> = {}): Companion => ({ kind, level, exp: 0, ...extra });

describe('スキルの表', () => {
  it('どの仲間も Lv25・50・100（・150）で覚える。膨隆の主は3つ', () => {
    for (const k of COMPANION_KINDS) {
      const lvs = PET_SKILLS[k].map((s) => s.lv);
      expect(lvs).toEqual(k === 'bulge' ? [25, 50, 100] : [...SKILL_LEVELS]);
    }
  });
  it('覚えたスキルはレベルで決まる', () => {
    expect(learnedSkills(pet('hoteri', 24))).toHaveLength(0);
    expect(learnedSkills(pet('hoteri', 25))).toHaveLength(1);
    expect(learnedSkills(pet('hoteri', 150))).toHaveLength(4);
  });
  it('薬や治療の名前を使わない（Instruction 6-4）', () => {
    const words = ['薬', '抗菌', '抗生', '治療', '点耳', 'ステロイド'];
    for (const k of COMPANION_KINDS) for (const s of PET_SKILLS[k]) for (const w of words) expect(s.name).not.toContain(w);
  });
});

describe('効く条件（GG4）', () => {
  it('枠に入っていて、倒れていない仲間だけ。出し入れは問わない（関数は枠だけを見る）', () => {
    const list = [pet('hoteri', 60), pet('pneumo', 60, { down: true }), pet('hflu', 60)];
    const t = skillTotals(list, ['hoteri', 'pneumo']);
    expect(t.stat.str).toBe(5);
    expect(t.statPct.str).toBe(0.05);
    expect(t.stat.def).toBeUndefined(); // 倒れている
    expect(t.movePct).toBe(0); // ヘモフィは枠の外
  });
  it('同じ効果は足し算（ホテリとスタフィの仲間になりやすさ）', () => {
    const t = skillTotals([pet('hoteri', 100), pet('staph', 100)], ['hoteri', 'staph']);
    expect(t.recruitPct).toBeCloseTo(0.4);
    expect(t.stat.str).toBe(8); // 5＋3
    expect(t.stat.aspd).toBe(3);
  });
  it('耳垢の素材の倍率は掛け合わせず、いちばん大きいもの', () => {
    expect(skillTotals([pet('plug', 150)], ['plug']).cerumenMatMul).toBe(2);
    expect(skillTotals([pet('plug', 100)], ['plug']).cerumenMatMul).toBe(1);
  });
  it('受けるダメージを減らす割合には上限がある', () => {
    expect(DMG_TAKEN_MAX).toBeLessThan(1);
  });
});

describe('ゲームの数値への効き方', () => {
  afterEach(() => {
    store.data = null;
  });
  const setup = (comps: Companion[], party: Companion['kind'][]) => {
    const s = createNewSave('t', 'p', new Date(0));
    s.apps.ear.level = 30;
    s.apps.ear.stats.str = 40;
    s.apps.ear.companions = comps;
    s.apps.ear.party = party;
    s.apps.ear.petsOut = [];
    store.data = s;
    return s.apps.ear;
  };
  it('点数はクラスの前、割合はクラスのあと（研修医なのでクラスは0%）', () => {
    // ホテリ Lv50：仲間の点数 25（しまっているので半分＝12）、スキル＋5、＋5%
    setup([pet('hoteri', 50)], ['hoteri']);
    const st = effectiveStats();
    const base = 40 + 12 + 5;
    expect(st.str).toBe(Math.floor(base * 1.05));
  });
  it('最大HP・会心（上限つき）・研究費', () => {
    setup([pet('pneumo', 50), pet('morax', 150)], ['pneumo', 'morax']);
    const d = derived();
    const plain = derive(30, effectiveStats());
    expect(d.maxHp).toBeGreaterThanOrEqual(Math.floor(plain.maxHp * 1.05));
    expect(d.crit).toBeLessThanOrEqual(CRIT_MAX);
    expect(moneyMul()).toBeCloseTo(1.1);
  });
  it('スタフィ房：仲間全員の攻撃＋10%・体力＋20%（倒れていると効かない）', () => {
    const ho = pet('hoteri', 30, { stats: zeroStats() });
    setup([ho, pet('staph', 150)], ['hoteri', 'staph']);
    const raw = petDerived('hoteri', 30, zeroStats());
    expect(petDerivedOf(ho).atk).toBe(Math.round(raw.atk * 1.1));
    expect(petDerivedOf(ho).maxHp).toBe(Math.round(raw.maxHp * 1.2));
    store.data!.apps.ear.companions[1].down = true;
    expect(petDerivedOf(ho).atk).toBe(raw.atk);
  });
  it('データがないときは、仲間の能力にスキルをかけない', () => {
    store.data = null;
    const ho = pet('hoteri', 30, { stats: zeroStats() });
    expect(petDerivedOf(ho)).toEqual(petDerived('hoteri', 30, zeroStats()));
  });
});
