// 道具・装備・交換品の絵（v0.2.15：設計レビュー56）
import { describe, expect, it } from 'vitest';
import { ITEM_ICON_IDS, ITEM_ICON_ROWS } from '../src/art/itemIcons';
import { GEARS, ITEMS, WEAPONS } from '../src/data/gameData';
import { EXCHANGES } from '../src/data/materials';

describe('道具・装備・交換品の絵', () => {
  it('すべての武器・装備・道具に絵がある', () => {
    for (const id of [...Object.keys(WEAPONS), ...Object.keys(GEARS), ...Object.keys(ITEMS)]) expect(ITEM_ICON_IDS).toContain(id);
  });
  it('すべての交換品に絵がある（手に入るものの絵か、交換品そのものの絵）', () => {
    for (const x of EXCHANGES) {
      const id = x.gain.kind === 'gear' || x.gain.kind === 'item' ? x.gain.id : x.id;
      expect(ITEM_ICON_IDS).toContain(id);
    }
  });
  it('絵はすべて12×12', () => {
    for (const rows of Object.values(ITEM_ICON_ROWS)) {
      expect(rows.length).toBe(12);
      for (const r of rows) expect(r.length).toBe(12);
    }
  });
});
