import { describe, expect, it } from 'vitest';
import { GEARS, ENEMIES } from '../src/data/gameData';
import { applyEquipment, buyGear, enhanceWeapon, gearBonus, PLUS_MAX, plusCost } from '../src/systems/equipment';
import { derive } from '../src/systems/progression';
import { createNewSave, migrate } from '../src/systems/save';

const stats = { vit: 0, str: 0, aspd: 0, mag: 0, def: 0, res: 0, luk: 0 };
const none = { weapon: 'w_pick', armor: null, acc1: null, acc2: null };

describe('装備・お店・強化（設計レビュー24）', () => {
  it('装備がなければ能力値は変わらない', () => {
    const d = derive(5, stats);
    expect(applyEquipment(d, gearBonus(none, GEARS), 0)).toEqual(d);
  });

  it('防具・アクセサリーの効果と武器の強化が足される', () => {
    const d = derive(5, stats);
    const eq = { weapon: 'w_pick', armor: 'g_scrubs', acc1: 'g_gloves', acc2: 'g_cotton' };
    const r = applyEquipment(d, gearBonus(eq, GEARS), 2);
    expect(r.def).toBe(d.def + 2);
    expect(r.atk).toBe(d.atk + 2 + 2 * 2);
    expect(r.maxHp).toBe(d.maxHp + 15);
    expect(gearBonus({ ...none, acc1: 'g_sheath' }, GEARS).bossDmg).toBeCloseTo(0.2);
    // クリティカル率は50%まで
    const hi = derive(10, { ...stats, luk: 40 });
    expect(applyEquipment(hi, gearBonus({ ...none, acc1: 'g_otoscope' }, GEARS), 0).crit).toBe(0.5);
  });

  it('お店：研究費が足りれば買え、二度は買えない。売っていない物は買えない', () => {
    const e = { money: 100, ownedGear: [] as string[] };
    expect(buyGear(e, GEARS.g_scrubs)).toBeNull();
    expect(e.money).toBe(40);
    expect(e.ownedGear).toEqual(['g_scrubs']);
    expect(buyGear(e, GEARS.g_scrubs)).toBe('もう持っている');
    expect(buyGear(e, GEARS.g_gloves)).toBe('研究費が足りない');
    expect(buyGear({ money: 9999, ownedGear: [] }, GEARS.g_cotton)).toBe('お店では売っていない');
  });

  it('強化：＋1は40、＋5は200。最大＋5（v0.2.8 から青い殻のかけらも ＋n で n 個）', () => {
    expect([1, 2, 3, 4, 5].map(plusCost)).toEqual([40, 80, 120, 160, 200]);
    const e = { money: 1000, weaponPlus: {} as Record<string, number>, materials: { m_shell: 15 } as Record<string, number> };
    for (let i = 0; i < PLUS_MAX; i++) expect(enhanceWeapon(e, 'w_pick')).toBeNull();
    expect(e.weaponPlus.w_pick).toBe(5);
    expect(e.money).toBe(1000 - 600);
    expect(e.materials.m_shell).toBe(0);
    expect(enhanceWeapon(e, 'w_pick')).toBe('これ以上は強化できない');
    expect(enhanceWeapon({ money: 10, weaponPlus: {}, materials: { m_shell: 9 } }, 'w_pick')).toBe('研究費が足りない');
    expect(enhanceWeapon({ money: 999, weaponPlus: {}, materials: {} }, 'w_pick')).toBe('素材が足りない');
  });

  it('敵の落とし物は実在する装備を指し、店で売らない物である', () => {
    for (const d of Object.values(ENEMIES)) {
      if (!d.rare) continue;
      expect(GEARS[d.rare.id]).toBeDefined();
      expect(GEARS[d.rare.id].price).toBeUndefined();
    }
  });

  it('古いセーブには研究費・装備・強化の項目が補われる', () => {
    const s = createNewSave('テスト', 'p1', new Date('2026-12-01')) as unknown as { apps: { ear: Record<string, unknown> } };
    delete s.apps.ear.money;
    delete s.apps.ear.ownedGear;
    delete s.apps.ear.weaponPlus;
    const m = migrate(s);
    expect(m.apps.ear.money).toBe(0);
    expect(m.apps.ear.ownedGear).toEqual([]);
    expect(m.apps.ear.weaponPlus).toEqual({});
  });
});
