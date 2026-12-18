// 試遊をしやすくする仕組み（v0.11.0：設計レビュー136）
import { describe, expect, it } from 'vitest';
import { areaAtRow } from '../src/data/areas';
import { buildMap, WALKABLE } from '../src/data/map';
import { applyChapterFlags, applyRecommended, CHAPTERS, chapterPosition, recommendedStats } from '../src/systems/playtest';
import { createNewSave } from '../src/systems/save';

const m = buildMap();
const walk = (x: number, y: number) => WALKABLE.has(m.tiles[y]?.[x] ?? -1);

describe('試遊：章の始まり', () => {
  it('13の章。推奨レベルは後の章ほど下がらない', () => {
    expect(CHAPTERS.length).toBe(13);
    for (let i = 1; i < CHAPTERS.length; i++) expect(CHAPTERS[i].level).toBeGreaterThanOrEqual(CHAPTERS[i - 1].level);
  });

  it('移る場所は床で、その章の場所にある', () => {
    const want = ['village', 'tymp', 'tube_bony', 'np_plaza', 'sinus_hub', 'oro_hub', 'hypo_hall', 'pps_room', 'latneck_room', 'np_plaza', 'vestibule_room', 'cochlea_room', 'np_plaza'];
    CHAPTERS.forEach((c, i) => {
      if (!c.at) {
        expect(m.playerStart).toBeTruthy();
        expect(areaAtRow(m.playerStart.ty).id).toBe(want[i]);
        expect(chapterPosition(i)).toEqual({ x: -1, y: -1 });
        return;
      }
      expect(walk(c.at.tx, c.at.ty)).toBe(true);
      expect(areaAtRow(c.at.ty).id).toBe(want[i]);
      expect(chapterPosition(i)).toEqual({ x: c.at.tx * 16 + 8, y: c.at.ty * 16 + 8 });
    });
  });

  it('同じ記録が2つの章に入っていない', () => {
    const all = CHAPTERS.flatMap((c) => c.flags);
    expect(new Set(all).size).toBe(all.length);
  });

  it('記録：前の章までは済み・その章から後は消す・一覧に無い記録は変えない', () => {
    const f: Record<string, boolean> = { gameClear: true, mastoidDefeated: true, mas_B: true, cbell3: true, eth_a: true, questX: true };
    const i6 = CHAPTERS.findIndex((c) => c.id === 'c6');
    applyChapterFlags(f, i6);
    expect(f.bulgeDefeated && f.dragonDefeated && f.adenoidDefeated && f.polypDefeated && f.fungusDefeated && f.part2Clear).toBe(true);
    expect(f.boneDefeated).toBeUndefined();
    expect(f.gameClear).toBeUndefined();
    expect(f.mastoidDefeated).toBeUndefined();
    expect(f.mas_B).toBeUndefined();
    expect(f.cbell3).toBeUndefined();
    expect(f.eth_a).toBe(true); // 副鼻腔（第5章）は済みなので、崩した仕切りは残る
    expect(f.questX).toBe(true);
    // さかのぼると、第2章から後が消える
    applyChapterFlags(f, 1);
    expect(f.bulgeDefeated).toBe(true);
    expect(f.dragonDefeated).toBeUndefined();
    expect(f.eth_a).toBeUndefined();
    // 第1章：はじめから
    applyChapterFlags(f, 0);
    expect(f.intro).toBeUndefined();
    expect(f.bulgeDefeated).toBeUndefined();
  });

  it('推奨の強さ：自動プレイと同じ振り方・装備。持ち物は取り上げない', () => {
    expect(recommendedStats(65)).toEqual({ vit: 58, str: 86, aspd: 0, mag: 48, def: 0, res: 0, luk: 0 });
    const d = createNewSave('テスト', 'p1', new Date('2026-12-18'));
    const e = d.apps.ear;
    e.inventory.push({ id: 'i_onigiri', n: 20 });
    const i12 = CHAPTERS.findIndex((c) => c.id === 'c12');
    applyRecommended(e, i12);
    expect(e.level).toBe(84);
    expect(e.statPoints).toBe(0);
    expect(e.equipment.weapon).toBe('w_pick');
    expect(e.weaponPlus.w_pick).toBe(3);
    expect(e.magicSlots).toEqual(['curette', 'drill', 'incision']);
    expect(e.inventory.filter((v) => v.id === 'i_onigiri').reduce((a, v) => a + v.n, 0)).toBeGreaterThanOrEqual(20);
    expect(e.inventory.find((v) => v.id === 'i_onigiri_plus')!.n).toBe(2);
    // 第1章はレベル1にするだけ
    const d2 = createNewSave('テスト', 'p2', new Date('2026-12-18'));
    const w0 = d2.apps.ear.equipment.weapon;
    applyRecommended(d2.apps.ear, 0);
    expect(d2.apps.ear.level).toBe(1);
    expect(d2.apps.ear.equipment.weapon).toBe(w0);
  });
});
