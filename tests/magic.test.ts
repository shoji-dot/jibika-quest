// 魔法（v0.2.5：設計レビュー37）
import { describe, expect, it } from 'vitest';
import {
  castBlock, emptySlots, inCone, INCISION_HALF_ANGLE, INCISION_RADIUS, learnSpell, learnedSpells, setSlot, SLOT_COUNT,
  SPELLS, spellPower, spRegen,
} from '../src/systems/magic';
import { createNewSave, migrate } from '../src/systems/save';
import { exchangeBlock } from '../src/systems/exchange';
import { EXCHANGES, TRADERS } from '../src/data/materials';
import { derive, emptyStats } from '../src/systems/progression';

describe('処置ポイントと魔法の強さ', () => {
  it('回復は毎秒 1＋0.1×処置力', () => {
    expect(spRegen(0)).toBe(1);
    expect(spRegen(10)).toBeCloseTo(2);
  });
  it('最大値は 20＋5×処置力（v0.2.2 の値をそのまま使う）', () => {
    expect(derive(1, { ...emptyStats(), mag: 4 }).maxSp).toBe(40);
  });
  it('魔法の強さは 4＋レベル＋2×処置力（攻撃と同じ形）', () => {
    expect(spellPower(3, 0)).toBe(7);
    expect(spellPower(5, 3)).toBe(15);
    const d = derive(5, { ...emptyStats(), str: 3 });
    expect(spellPower(5, 3)).toBe(d.atk); // 同じ点数なら攻撃と同じ
  });
});

describe('切開線の扇形', () => {
  const R = INCISION_RADIUS;
  const H = INCISION_HALF_ANGLE;
  it('正面・半径の内側は当たる', () => {
    expect(inCone(0, 0, 0, -1, 0, -40, R, H)).toBe(true);
  });
  it('真横（90度）・後ろは当たらない（120度の扇形）', () => {
    expect(inCone(0, 0, 0, -1, 40, 0, R, H)).toBe(false);
    expect(inCone(0, 0, 0, -1, 0, 40, R, H)).toBe(false);
  });
  it('60度ちょうどまでは当たる', () => {
    const a = H - 0.01;
    expect(inCone(0, 0, 0, -1, Math.sin(a) * 40, -Math.cos(a) * 40, R, H)).toBe(true);
  });
  it('半径の外は当たらないが、大きい敵ははみ出し分だけ届く', () => {
    expect(inCone(0, 0, 0, -1, 0, -70, R, H)).toBe(false);
    expect(inCone(0, 0, 0, -1, 0, -70, R, H, 40)).toBe(true);
  });
  it('重なっている敵は向きに関係なく当たる', () => {
    expect(inCone(0, 0, 0, -1, 0, 0.5, R, H)).toBe(true);
  });
});

describe('使えるかどうか', () => {
  it('処置ポイント不足・待ち時間中は使えない', () => {
    expect(castBlock(5, 0, SPELLS.incision)).toBe('処置ポイントが足りない');
    expect(castBlock(20, 1, SPELLS.incision)).toBe('まだ使えない');
    expect(castBlock(6, 0, SPELLS.incision)).toBeNull();
  });
});

describe('枠（3つまで：K2）', () => {
  it('枠は3つ', () => {
    expect(emptySlots()).toEqual([null, null, null]);
    expect(SLOT_COUNT).toBe(3);
  });
  it('同じ魔法は1つの枠だけ。もう一度押すと外れる', () => {
    const s = emptySlots();
    setSlot(s, 0, 'incision');
    setSlot(s, 2, 'incision');
    expect(s).toEqual([null, null, 'incision']);
    setSlot(s, 2, 'incision');
    expect(s).toEqual([null, null, null]);
  });
  it('覚えると空いている最初の枠に入る。2回目は何もしない', () => {
    const skills: string[] = [];
    const s = emptySlots();
    expect(learnSpell(skills, s, 'cautery')).toBe(true);
    expect(learnSpell(skills, s, 'incision')).toBe(true);
    expect(learnSpell(skills, s, 'incision')).toBe(false);
    expect(s).toEqual(['cautery', 'incision', null]);
    expect(learnedSpells(skills)).toEqual(['incision', 'cautery']);
  });
});

describe('セーブと交換', () => {
  it('新しいセーブは処置ポイント20・空の枠3つ', () => {
    const d = createNewSave('a', 'p', new Date(0));
    expect(d.apps.ear.sp).toBe(20);
    expect(d.apps.ear.magicSlots).toEqual([null, null, null]);
  });
  it('v0.2.4 のセーブを読み込むと、処置ポイントと枠が補われる', () => {
    const d = createNewSave('a', 'p', new Date(0)) as unknown as { apps: { ear: Record<string, unknown> } };
    delete d.apps.ear.sp;
    delete d.apps.ear.magicSlots;
    const m = migrate(d);
    expect(m.apps.ear.sp).toBe(20);
    expect(m.apps.ear.magicSlots).toEqual([null, null, null]);
  });
  it('技術書：焼灼は調合師にあり、熱のかけら×10＋研究費100。覚えたら交換できない', () => {
    const x = EXCHANGES.find((v) => v.id === 'x_tech_cautery')!;
    expect(TRADERS.find((t) => t.id === 't_pharmacist')!.stock).toContain('x_tech_cautery');
    const s = { money: 100, materials: { m_heat: 10 }, exchangeCount: {} };
    expect(exchangeBlock(s, x, undefined, () => false)).toBeNull();
    expect(exchangeBlock(s, x, undefined, () => true)).toBe('もう覚えている');
    expect(exchangeBlock({ ...s, money: 99 }, x, undefined, () => false)).toBe('研究費が足りない');
  });
});
