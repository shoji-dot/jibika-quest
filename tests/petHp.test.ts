// 仲間の体力（v0.2.13 設計レビュー51 Z2／v0.2.14 設計レビュー54 BB1）と能力値（BB2）
import { describe, expect, it } from 'vitest';
import type { Companion } from '../src/systems/companions';
import { giveCompanionExp } from '../src/systems/companions';
import { feedSnack, hurtCompanion, petHpOf, petMaxHpOf, petTypeLabel, pickChaseTarget, restoreAll, ringBell } from '../src/systems/petHp';
import { bookStat, ensurePetStats, petDerived, petGrowth, useBook, zeroStats } from '../src/systems/petStats';
import { BAG_BONUS_BY, itemCap } from '../src/systems/items';
import { ITEMS } from '../src/data/gameData';
import { EXCHANGES, TRADERS } from '../src/data/materials';

const mk = (kind: Companion['kind'], level: number): Companion => ({ kind, level, exp: 0 });

describe('仲間の能力値（BB2）', () => {
  it('伸び方：近距離は力・得意・体力、遠距離は処置力・得意・体力（1レベル3ポイント）', () => {
    expect(petGrowth('hoteri')).toEqual({ vit: 1, str: 2 }); // 得意が力
    expect(petGrowth('pneumo')).toEqual({ vit: 1, str: 1, def: 1 });
    expect(petGrowth('morax')).toEqual({ vit: 1, mag: 1, res: 1 });
    expect(petGrowth('niger')).toEqual({ vit: 1, mag: 2 }); // 得意が処置力
    for (const k of ['hoteri', 'morax', 'aeru'] as const) {
      expect(Object.values(petGrowth(k)).reduce((a, b) => a + (b ?? 0), 0)).toBe(3);
    }
  });
  it('今のセーブの仲間には、今のレベルまでの伸びを入れる', () => {
    const c = mk('hoteri', 3);
    expect(ensurePetStats(c)).toEqual({ ...zeroStats(), vit: 2, str: 4 });
  });
  it('攻撃力：近距離は力、遠距離は処置力で決まる（主人公と同じ式）', () => {
    expect(petDerived('hoteri', 3, { ...zeroStats(), str: 4 }).atk).toBe(15);
    expect(petDerived('morax', 3, { ...zeroStats(), str: 9, mag: 2 }).atk).toBe(11);
  });
  it('体力：（20＋4×（レベル−1）＋5×体力）× 型の倍率', () => {
    expect(petDerived('hoteri', 3, { ...zeroStats(), vit: 2 }).maxHp).toBe(38);
    expect(petDerived('niger', 1, zeroStats()).maxHp).toBe(30);
  });
  it('レベルが上がると自動で伸びる', () => {
    const c: Companion = { kind: 'hoteri', level: 1, exp: 0, stats: zeroStats() };
    giveCompanionExp([c], ['hoteri'], 100);
    expect(c.level).toBeGreaterThan(1);
    expect(c.stats!.str).toBe(2 * (c.level - 1));
  });
  it('鍛錬の書：選んだ仲間のその能力値＋1。骨部の見張りと交換できる', () => {
    const c = mk('morax', 1);
    expect(bookStat('i_book_mag')).toBe('mag');
    expect(bookStat('i_onigiri')).toBeNull();
    useBook(c, 'mag');
    expect(c.stats!.mag).toBe(1);
    const stock = TRADERS.find((t) => t.id === 't_watch')!.stock;
    for (const k of ['vit', 'str', 'aspd', 'mag', 'def', 'res', 'luk']) {
      expect(stock).toContain(`x_book_${k}`);
      expect(EXCHANGES.find((x) => x.id === `x_book_${k}`)!.gain).toEqual({ kind: 'item', id: `i_book_${k}` });
    }
  });
});

describe('仲間の体力・回復と復活（BB1）', () => {
  it('倒れたら体力0。集落でだけ全部戻る（しまっても戻らない）', () => {
    const c = mk('hoteri', 1);
    expect(hurtCompanion(c, 5)).toBe(false);
    expect(petHpOf(c)).toBe(petMaxHpOf(c) - 5);
    expect(hurtCompanion(c, 999)).toBe(true);
    expect(c.down).toBe(true);
    expect(petHpOf(c)).toBe(0);
    expect(restoreAll([c])).toBe(true);
    expect(c.down).toBe(false);
    expect(petHpOf(c)).toBe(petMaxHpOf(c));
  });
  it('仲間のおやつ：連れている・倒れていない仲間が最大の半分戻る', () => {
    const a = mk('hoteri', 1);
    const b = mk('morax', 1);
    hurtCompanion(a, 15);
    hurtCompanion(b, 999);
    expect(feedSnack([a, b], ['hoteri', 'morax'])).toBe(1);
    expect(petHpOf(a)).toBe(petMaxHpOf(a) - 15 + Math.ceil(petMaxHpOf(a) / 2));
    expect(b.down).toBe(true);
  });
  it('目覚めの鈴：倒れた仲間を1匹復活（体力は全部）。値段600・持てるのは1（カバンで＋1）', () => {
    const c = mk('hoteri', 1);
    expect(ringBell(c)).toBe(false);
    hurtCompanion(c, 999);
    expect(ringBell(c)).toBe(true);
    expect(petHpOf(c)).toBe(petMaxHpOf(c));
    expect(ITEMS.i_pet_bell.price).toBe(600);
    expect(itemCap('i_pet_bell', 0)).toBe(1);
    expect(itemCap('i_pet_bell', 1)).toBe(1 + BAG_BONUS_BY.i_pet_bell);
    expect(itemCap('i_pet_snack', 0)).toBe(5);
  });
});

describe('敵が追いかける相手・型の見出し', () => {
  it('見える範囲で一番近い相手。誰もいなければ -1', () => {
    const c = [{ x: 50, y: 0 }, { x: 20, y: 0 }];
    expect(pickChaseTarget(0, 0, 100, c)).toBe(1);
    expect(pickChaseTarget(0, 0, 10, c)).toBe(-1);
  });
  it('型の見出し', () => {
    expect(petTypeLabel('hoteri')).toBe('動く・近距離');
    expect(petTypeLabel('morax')).toBe('動く・遠距離');
    expect(petTypeLabel('niger')).toBe('動かない・遠距離');
    expect(petTypeLabel('plug')).toBe('動かない・まわり全体');
  });
});
