// 仲間の体力（v0.2.13：設計レビュー51 Z2）
import { describe, expect, it } from 'vitest';
import { PET_HP, petDamage, petMaxHp, petRestRegen, petTypeLabel, pickChaseTarget } from '../src/systems/petHp';

describe('仲間の体力', () => {
  it('20＋6×レベル。動かない仲間は1.5倍、護衛は1.3倍', () => {
    expect(petMaxHp('hoteri', 1)).toBe(26);
    expect(petMaxHp('hoteri', 5)).toBe(50);
    expect(petMaxHp('niger', 1)).toBe(39);
    expect(petMaxHp('pneumo', 1)).toBe(34);
  });
  it('受けるダメージは 敵の攻撃力 − 仲間のレベル（最低1）', () => {
    expect(petDamage(10, 3)).toBe(7);
    expect(petDamage(2, 5)).toBe(1);
  });
  it('倒れたら30秒休む。しまっている間は10秒で全部戻る', () => {
    expect(PET_HP.downSec).toBe(30);
    expect(petRestRegen(50) * PET_HP.restFullSec).toBe(50);
  });
});

describe('敵が追いかける相手', () => {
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
