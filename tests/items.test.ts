// 道具の持てる数（v0.2.12：設計レビュー49 X3）
import { describe, expect, it } from 'vitest';
import { addItemCapped, BAG_BONUS, BAG_EXCHANGE, ITEM_CAP, itemCap, itemRoom } from '../src/systems/items';
import { EXCHANGES, TRADERS } from '../src/data/materials';
import { exchangeBlock } from '../src/systems/exchange';

describe('持てる数', () => {
  it('おにぎり5個・おにぎり（上）2個。当直カバン1つで＋3（v0.2.14：仲間のおやつ5・目覚めの鈴1を追加）', () => {
    expect(ITEM_CAP).toEqual({ i_onigiri: 5, i_onigiri_plus: 2, i_pet_snack: 5, i_pet_bell: 1, i_maruto: 1, i_water: 5 }); // v0.4.0：丸刀（大切な物）。v0.5.0：水筒
    expect(itemCap('i_maruto', 3)).toBe(1); // 当直カバンで増えない
    expect(BAG_BONUS).toBe(3);
    expect(itemCap('i_onigiri', 0)).toBe(5);
    expect(itemCap('i_onigiri', 1)).toBe(8);
    expect(itemCap('i_onigiri_plus', 1)).toBe(5);
    expect(itemCap('i_other', 0)).toBe(Infinity);
  });
  it('上限まで足し、実際に足した数を返す', () => {
    const inv = [{ id: 'i_onigiri', n: 3 }];
    expect(addItemCapped(inv, 'i_onigiri', 5, 0)).toBe(2);
    expect(inv[0].n).toBe(5);
    expect(addItemCapped(inv, 'i_onigiri', 1, 0)).toBe(0);
    expect(addItemCapped(inv, 'i_onigiri_plus', 3, 0)).toBe(2);
    expect(inv.find((v) => v.id === 'i_onigiri_plus')!.n).toBe(2);
  });
  it('上限より多く持っている分は減らさない（今のセーブ）', () => {
    const inv = [{ id: 'i_onigiri', n: 12 }];
    expect(itemRoom(12, 'i_onigiri', 0)).toBe(0);
    expect(addItemCapped(inv, 'i_onigiri', 1, 0)).toBe(0);
    expect(inv[0].n).toBe(12);
  });
});

describe('当直カバン', () => {
  it('毛の林の番人と交換。第1章は1回まで', () => {
    const x = EXCHANGES.find((v) => v.id === BAG_EXCHANGE)!;
    expect(x.gain).toEqual({ kind: 'bag' });
    expect(x.limit).toBe(1);
    expect(TRADERS.find((t) => t.id === 't_hairwood')!.stock).toContain(BAG_EXCHANGE);
  });
  it('おにぎりがいっぱいのときは、おにぎりと交換できない', () => {
    const x = EXCHANGES.find((v) => v.id === 'x_onigiri')!;
    const s = { money: 100, materials: {}, exchangeCount: {} };
    expect(exchangeBlock(s, x, undefined, undefined, () => 0)).toBe('これ以上持てない');
    expect(exchangeBlock(s, x, undefined, undefined, () => 1)).toBeNull();
  });
});
