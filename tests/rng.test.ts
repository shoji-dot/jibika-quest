import { describe, expect, it } from 'vitest';
import { ENEMY_STREAM, FX_STREAM, mixSeed, streamFor } from '../src/systems/rng';

// 乱数の流れを分ける（v0.8.0.1：設計レビュー113）
describe('乱数の流れ', () => {
  it('同じ種と番号なら、同じ数が同じ順に出る', () => {
    const a = streamFor(12345, ENEMY_STREAM, 7, 0, 1);
    const b = streamFor(12345, ENEMY_STREAM, 7, 0, 1);
    for (let i = 0; i < 20; i++) expect(a()).toBe(b());
  });

  it('番号が違えば、違う流れになる', () => {
    const a = streamFor(12345, ENEMY_STREAM, 7, 0, 1);
    const b = streamFor(12345, ENEMY_STREAM, 8, 0, 1);
    const c = streamFor(12345, FX_STREAM);
    const xa = [a(), a(), a()];
    expect([b(), b(), b()]).not.toEqual(xa);
    expect([c(), c(), c()]).not.toEqual(xa);
  });

  it('出る数は0以上1未満', () => {
    const r = streamFor(1, FX_STREAM);
    for (let i = 0; i < 1000; i++) {
      const v = r();
      expect(v).toBeGreaterThanOrEqual(0);
      expect(v).toBeLessThan(1);
    }
  });

  it('混ぜた種は32ビットの整数', () => {
    const h = mixSeed(0xffffffff, 1, 2, 3);
    expect(Number.isInteger(h)).toBe(true);
    expect(h).toBeGreaterThanOrEqual(0);
    expect(h).toBeLessThan(2 ** 32);
  });
});
