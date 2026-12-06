// 仲間が戦う・出す／しまう（v0.2.7：設計レビュー41）
import { describe, expect, it } from 'vitest';
import {
  companionBonus, giveCompanionExp, PET_BEHAVIOR, petPower, pickPetTarget, recruit, stowedRate, toggleOut, toggleParty,
  type Companion, type CompanionKind,
} from '../src/systems/companions';
import { createNewSave, migrate } from '../src/systems/save';
import { EXCHANGES, TRADERS } from '../src/data/materials';
import { GEARS } from '../src/data/gameData';
import { gearBonus } from '../src/systems/equipment';
import { expToNext } from '../src/systems/progression';

describe('戦い方', () => {
  it('型（v0.2.13 Z3）：動く／動かない × 近距離／遠距離。遠距離は届く距離が近距離より長い', () => {
    const move = (k: CompanionKind) => PET_BEHAVIOR[k].speed > 0;
    const shot = (k: CompanionKind) => !!PET_BEHAVIOR[k].shot;
    // 動く・近距離
    for (const k of ['hoteri', 'pneumo', 'staph'] as CompanionKind[]) expect([move(k), shot(k)]).toEqual([true, false]);
    // 動く・遠距離
    for (const k of ['morax', 'hflu', 'aeru'] as CompanionKind[]) expect([move(k), shot(k)]).toEqual([true, true]);
    // 動かない・遠距離
    expect([move('niger'), shot('niger')]).toEqual([false, true]);
    // 動かない・まわり全体
    for (const k of ['bulge', 'plug'] as CompanionKind[]) expect([move(k), !!PET_BEHAVIOR[k].aoe]).toEqual([false, true]);
    for (const k of ['morax', 'hflu', 'aeru', 'niger'] as CompanionKind[]) expect(PET_BEHAVIOR[k].reach).toBeGreaterThanOrEqual(96);
  });
  it('仲間の強さは 4＋2×レベル', () => {
    expect([1, 6, 10].map(petPower)).toEqual([6, 16, 24]);
  });
  it('狙い：範囲の中でいちばん近い敵。範囲の外は狙わない。大きい敵ははみ出し分だけ届く', () => {
    const t = [{ x: 50, y: 0, extra: 0 }, { x: 30, y: 0, extra: 0 }, { x: 200, y: 0, extra: 0 }];
    expect(pickPetTarget(0, 0, 40, t)).toBe(1);
    expect(pickPetTarget(0, 0, 20, t)).toBe(-1);
    expect(pickPetTarget(0, 0, 20, [{ x: 60, y: 0, extra: 40 }])).toBe(0);
  });
  it('不動の仲間は、置き場所が範囲の中心', () => {
    const t = [{ x: 100, y: 100, extra: 0 }];
    expect(pickPetTarget(0, 0, PET_BEHAVIOR.bulge.range, t)).toBe(-1);
    expect(pickPetTarget(80, 80, PET_BEHAVIOR.bulge.range, t)).toBe(0);
  });
});

describe('出す・しまう', () => {
  it('枠に入っている仲間だけ切り替えられる', () => {
    const out: CompanionKind[] = ['hoteri'];
    expect(toggleOut(['hoteri', 'hflu'], out, 'hoteri')).toBe(false);
    expect(toggleOut(['hoteri', 'hflu'], out, 'hflu')).toBe(true);
    expect(toggleOut(['hoteri', 'hflu'], out, 'morax')).toBeNull();
    expect(out).toEqual(['hflu']);
  });
  it('仲間になって枠に入ると、すぐ出す。枠から外すと、出しているのもやめる', () => {
    const list: Companion[] = [];
    const party: CompanionKind[] = [];
    const out: CompanionKind[] = [];
    recruit(list, party, 'hoteri', out);
    expect(out).toEqual(['hoteri']);
    toggleParty(list, party, 'hoteri', out);
    expect(out).toEqual([]);
  });
});

describe('しまっている間（R4：ユーザー変更）', () => {
  it('入る量は50%。待機所のクッションで80%', () => {
    expect(stowedRate(0)).toBe(0.5);
    expect(stowedRate(gearBonus({ weapon: 'w_pick', armor: null, acc1: 'g_cushion', acc2: null }, GEARS).petRest)).toBeCloseTo(0.8);
    expect(stowedRate(5)).toBe(1);
  });
  it('経験値：出している仲間は全部、しまっている仲間は割合（切り捨て、最低1）', () => {
    const list: Companion[] = [{ kind: 'hoteri', level: 1, exp: 0 }, { kind: 'hflu', level: 1, exp: 0 }];
    giveCompanionExp(list, ['hoteri', 'hflu'], 7, ['hoteri'], 0.5);
    expect(list.map((c) => c.exp)).toEqual([7, 3]);
    giveCompanionExp(list, ['hoteri', 'hflu'], 1, ['hoteri'], 0.5);
    expect(list[1].exp).toBe(4);
    expect(expToNext(1)).toBeGreaterThan(8);
  });
  it('能力値：しまっている仲間は割合（合計を切り捨て）', () => {
    const list: Companion[] = [{ kind: 'hoteri', level: 6, exp: 0 }, { kind: 'pneumo', level: 6, exp: 0 }];
    expect(companionBonus(list, ['hoteri', 'pneumo'], ['hoteri'], 0.5)).toEqual({ str: 3, def: 1 });
    expect(companionBonus(list, ['hoteri', 'pneumo'], ['hoteri'], 0.8)).toEqual({ str: 3, def: 2 });
    expect(companionBonus([{ kind: 'hflu', level: 1, exp: 0 }], ['hflu'], [], 0.5)).toEqual({});
  });
  it('クッションは毛の林の番人で交換（小さな羽根×8＋研究費60、1回だけ）', () => {
    const x = EXCHANGES.find((v) => v.id === 'x_cushion')!;
    expect(x.cost).toEqual({ mats: { m_feather: 8 }, money: 60 });
    expect(x.limit).toBe(1);
    expect(TRADERS.find((t) => t.id === 't_hairwood')!.stock).toContain('x_cushion');
  });
});

describe('セーブ', () => {
  it('v0.2.6 のセーブ：連れていた仲間は出している扱いになる', () => {
    const d = createNewSave('a', 'p', new Date(0)) as unknown as { apps: { ear: Record<string, unknown> } };
    d.apps.ear.companions = [{ kind: 'hoteri', level: 3, exp: 0 }];
    d.apps.ear.party = ['hoteri'];
    delete d.apps.ear.petsOut;
    expect(migrate(d).apps.ear.petsOut).toEqual(['hoteri']);
  });
});
