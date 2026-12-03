// 強化（v0.2.8：設計レビュー41 R5・R6）
import { describe, expect, it } from 'vitest';
import {
  accExpToNext, accMul, ACC_LV_MAX, armorPlusDef, enhanceArmor, gearBonus, gearLightWithLevel, giveAccExp, PLUS_MAX,
  type AccLevel,
} from '../src/systems/equipment';
import { GEARS } from '../src/data/gameData';
import { createNewSave, migrate } from '../src/systems/save';

const EQ = { weapon: 'w_pick', armor: 'g_gown', acc1: 'g_gloves', acc2: 'g_otoscope' };

describe('防具の強化', () => {
  it('1段ごとに もとの防御×30%（最低1）：術衣＋1、ガウン＋2', () => {
    expect(armorPlusDef(GEARS.g_scrubs.def!)).toBe(1);
    expect(armorPlusDef(GEARS.g_gown.def!)).toBe(2);
  });
  it('研究費 40×n ＋ 桃色の粒 n 個。最大＋5', () => {
    const e = { money: 600, armorPlus: {} as Record<string, number>, materials: { m_grain: 15 } as Record<string, number> };
    for (let i = 0; i < PLUS_MAX; i++) expect(enhanceArmor(e, 'g_gown')).toBeNull();
    expect(e).toEqual({ money: 0, armorPlus: { g_gown: 5 }, materials: { m_grain: 0 } });
    expect(enhanceArmor(e, 'g_gown')).toBe('これ以上は強化できない');
  });
  it('防御に足される（ガウン＋3 で 5＋6）', () => {
    expect(gearBonus(EQ, GEARS, {}, { g_gown: 3 }).def).toBe(11);
  });
});

describe('アクセサリーのレベル', () => {
  it('必要な経験値は 40×レベル²。上限 Lv5', () => {
    expect([1, 2, 3, 4].map(accExpToNext)).toEqual([40, 160, 360, 640]);
    expect(accExpToNext(ACC_LV_MAX)).toBe(Infinity);
  });
  it('着けているアクセサリーだけ上がる', () => {
    const acc: Record<string, AccLevel> = {};
    expect(giveAccExp(acc, ['g_gloves', null], 45)).toEqual(['g_gloves']);
    expect(acc).toEqual({ g_gloves: { level: 2, exp: 5 } });
    giveAccExp(acc, ['g_gloves'], 99999);
    expect(acc.g_gloves).toEqual({ level: 5, exp: 0 });
  });
  it('効果の倍率 1＋0.2×（Lv−1）。整数の効果は切り捨て', () => {
    expect([1, 3, 5].map(accMul)).toEqual([1, 1.4, 1.8]);
    const b = gearBonus(EQ, GEARS, { g_gloves: { level: 5, exp: 0 }, g_otoscope: { level: 5, exp: 0 } });
    expect(b.atk).toBe(3); // 2×1.8＝3.6
    expect(b.crit).toBeCloseTo(0.09);
    expect(b.def).toBe(5); // 防具はレベルの倍率を受けない
    expect(gearLightWithLevel(GEARS, { g_headlight: { level: 3, exp: 0 } })('g_headlight')).toBe(22); // 16×1.4
  });
  it('レベルの記録がないアクセサリーは Lv1（v0.2.7 と同じ効果）', () => {
    const b = gearBonus(EQ, GEARS);
    expect(b.atk).toBe(2);
    expect(b.crit).toBeCloseTo(0.05);
  });
});

describe('セーブ', () => {
  it('旧いセーブは防具の強化0・アクセサリーの記録なしで補う', () => {
    const d = createNewSave('a', 'p', new Date(0)) as unknown as { apps: { ear: Record<string, unknown> } };
    delete d.apps.ear.armorPlus;
    delete d.apps.ear.accLv;
    const m = migrate(d);
    expect(m.apps.ear.armorPlus).toEqual({});
    expect(m.apps.ear.accLv).toEqual({});
  });
});
