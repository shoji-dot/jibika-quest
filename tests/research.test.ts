// 仲間の研究・レベルの上限200・研究ノート（v0.3.2：設計レビュー61 GG1〜GG3・GG5）
import { describe, expect, it } from 'vitest';
import {
  type Companion, companionPoints, giveCompanionExp, NOTE_REWARDS, PET_BASE_CAP, petExpToNext, petLevelCap, recruitOrResearch,
  RESEARCH_MAX, researchOf, researchTitle, takeNoteRewards, type CompanionKind,
} from '../src/systems/companions';
import { expToNext } from '../src/systems/progression';
import { createNewSave, migrate } from '../src/systems/save';

describe('研究数とレベルの上限（GG1）', () => {
  it('1匹目は仲間に加わり、研究数1。2匹目からは研究数が増える', () => {
    const list: Companion[] = [];
    const party: CompanionKind[] = [];
    expect(recruitOrResearch(list, party, 'hoteri')).toEqual({ kind: 'new' });
    expect(list).toHaveLength(1);
    expect(researchOf(list[0])).toBe(1);
    const r = recruitOrResearch(list, party, 'hoteri');
    expect(r).toEqual({ kind: 'research', research: 2, cap: 101, capUp: true });
    expect(list).toHaveLength(1); // 連れて歩く仲間は増えない
    expect(recruitOrResearch(list, party, 'hoteri')).toEqual({ kind: 'research', research: 3, cap: 101, capUp: false });
  });
  it('上限は 100＋研究数÷2（切り捨て）。研究数200で Lv200', () => {
    expect(petLevelCap({ kind: 'hoteri', research: 1 })).toBe(100);
    expect(petLevelCap({ kind: 'hoteri', research: 11 })).toBe(105);
    expect(petLevelCap({ kind: 'hoteri', research: 200 })).toBe(200);
    expect(petLevelCap({ kind: 'hoteri' })).toBe(100); // 研究数がないときは1
  });
  it('研究数200のあとは研究費に変わる', () => {
    const list: Companion[] = [{ kind: 'staph', level: 1, exp: 0, research: RESEARCH_MAX }];
    expect(recruitOrResearch(list, [], 'staph')).toEqual({ kind: 'done' });
    expect(list[0].research).toBe(RESEARCH_MAX);
  });
  it('膨隆の主は研究が進まない（上限100のまま）', () => {
    const list: Companion[] = [{ kind: 'bulge', level: 1, exp: 0, research: 1 }];
    expect(recruitOrResearch(list, [], 'bulge')).toEqual({ kind: 'none' });
    expect(petLevelCap({ kind: 'bulge', research: 150 })).toBe(PET_BASE_CAP);
  });
  it('古いセーブの仲間は研究数1、倒した数は空から', () => {
    const s = createNewSave('a', 'p', new Date(0));
    s.apps.ear.companions.push({ kind: 'hflu', level: 30, exp: 0 });
    const d = s as unknown as { apps: { ear: Record<string, unknown> } };
    delete d.apps.ear.kills;
    const m = migrate(d);
    expect(m.apps.ear.companions[0].research).toBe(1);
    expect(m.apps.ear.kills).toEqual({});
  });
});

describe('Lv100 から先の必要経験値（GG2 案b）', () => {
  it('Lv100 までは主人公と同じ表（転生の倍率なし）', () => {
    for (const L of [1, 9, 10, 50, 99]) expect(petExpToNext(L)).toBe(expToNext(L));
  });
  it('Lv100 からは Lv99→100 の量から 1.02 倍ずつ。Lv200 で終わり', () => {
    const base = expToNext(99);
    expect(petExpToNext(100)).toBe(Math.floor(base * 1.02));
    expect(petExpToNext(150)).toBe(Math.floor(base * Math.pow(1.02, 51)));
    expect(petExpToNext(200)).toBe(Infinity);
    let sum = 0;
    for (let L = 100; L < 200; L++) sum += petExpToNext(L);
    expect(sum).toBeGreaterThan(9e8);
    expect(sum).toBeLessThan(1e9); // 設計レビュー61 の計算：約9.4億
  });
  it('研究で上限が上がると、また経験値が入って育つ', () => {
    const c: Companion = { kind: 'hoteri', level: 100, exp: 0, research: 1 };
    giveCompanionExp([c], ['hoteri'], 1e8);
    expect(c.level).toBe(100); // 上限100
    c.research = 21; // 上限110
    giveCompanionExp([c], ['hoteri'], 1e8);
    expect(c.level).toBe(110);
    expect(c.exp).toBe(0);
  });
});

describe('主人公への効き方（GG3）', () => {
  it('Lv100 までは今のまま（レベル÷2、切り上げ）', () => {
    expect(companionPoints(1)).toBe(1);
    expect(companionPoints(31)).toBe(16);
    expect(companionPoints(100)).toBe(50);
  });
  it('Lv100 から先は5レベルごとに＋1。Lv200 で70', () => {
    expect(companionPoints(104)).toBe(50);
    expect(companionPoints(105)).toBe(51);
    expect(companionPoints(150)).toBe(60);
    expect(companionPoints(200)).toBe(70);
  });
});

describe('研究ノートの区切りのご褒美（GG5）', () => {
  it('10・50・100・200 の区切りで1回ずつ受け取る', () => {
    expect(NOTE_REWARDS.map((v) => v.at)).toEqual([10, 50, 100, 200]);
    const c: Companion = { kind: 'morax', level: 1, exp: 0, research: 9 };
    expect(takeNoteRewards(c)).toEqual([]);
    c.research = 10;
    expect(takeNoteRewards(c).map((v) => v.at)).toEqual([10]);
    expect(takeNoteRewards(c)).toEqual([]); // 2回目はない
    c.research = 120; // まとめて届いたとき
    expect(takeNoteRewards(c).map((v) => v.at)).toEqual([50, 100]);
    c.research = 200;
    expect(takeNoteRewards(c).map((v) => v.at)).toEqual([200]);
  });
  it('称号の名前', () => {
    expect(researchTitle('hoteri')).toBe('ホテリ研究の第一人者');
    expect(researchTitle('plug')).toBe('大耳垢研究の第一人者');
  });
});
