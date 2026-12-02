import { describe, expect, it } from 'vitest';
import { fmtNum } from '../src/systems/format';

describe('大きな数値の表示（設計レビュー29）', () => {
  it('1万未満はそのまま（今の第1章の数値は見た目が変わらない）', () => {
    expect(fmtNum(0)).toBe('0');
    expect(fmtNum(7)).toBe('7');
    expect(fmtNum(2100)).toBe('2100');
    expect(fmtNum(9999)).toBe('9999');
    expect(fmtNum(12.6)).toBe('13');
  });
  it('万・億・兆で表す（切り捨て）', () => {
    expect(fmtNum(10000)).toBe('1万');
    expect(fmtNum(12345)).toBe('1.2万');
    expect(fmtNum(123456)).toBe('12.3万');
    expect(fmtNum(1234567)).toBe('123万');
    expect(fmtNum(340_000_000)).toBe('3.4億');
    expect(fmtNum(5.67e12)).toBe('5.6兆');
    expect(fmtNum(-12345)).toBe('-1.2万');
  });
});
