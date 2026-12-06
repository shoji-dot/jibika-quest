import { describe, expect, it } from 'vitest';
import { BULGE, bulgeDefense, canIncise, stepGauge, waveHits } from '../src/systems/boss';

describe('膨隆の主（設計レビュー21）', () => {
  it('防御は 5×1.04^ゲージ（v0.2.2 で割合の計算に合わせて置き直し）。切開後に弱っている間は0', () => {
    expect(bulgeDefense(0, false)).toBe(5);
    expect(bulgeDefense(70, false)).toBeCloseTo(5 * Math.pow(1.04, 70));
    expect(bulgeDefense(100, false)).toBeCloseTo(5 * Math.pow(1.04, 100));
    expect(bulgeDefense(150, false)).toBeCloseTo(bulgeDefense(100, false)); // 上限
    expect(bulgeDefense(100, true)).toBe(0);
  });

  it('膨隆ゲージは毎秒2.5、起炎菌1組ごとに毎秒1.5ずつ余分にたまり、100で止まる（判断 E1）', () => {
    expect(stepGauge(0, 1, 0)).toBeCloseTo(2.5);
    expect(stepGauge(0, 1, 2)).toBeCloseTo(5.5);
    expect(stepGauge(98, 1, 3)).toBe(100);
    // 起炎菌がいなければ、0から満タンまで40秒
    let g = 0;
    for (let i = 0; i < 400; i++) g = stepGauge(g, 0.1, 0);
    expect(g).toBeCloseTo(100);
  });

  it('切開はゲージが70以上で、弱っている最中でないときだけ（判断 E1）', () => {
    expect(canIncise(69.9, false)).toBe(false);
    expect(canIncise(70, false)).toBe(true);
    expect(canIncise(100, true)).toBe(false);
  });

  it('圧の波は輪の太さの中にいるときだけ当たる', () => {
    expect(waveHits(100, 100)).toBe(true);
    expect(waveHits(100, 100 + BULGE.waveBand)).toBe(true);
    expect(waveHits(100, 100 + BULGE.waveBand + 1)).toBe(false);
    expect(waveHits(100, 60)).toBe(false);
  });

  it('ボス戦の強さ（v0.2.12 の判断 Y1）：体力6000・接触21・呼び出す起炎菌の攻撃は2.6倍・圧の波13', () => {
    expect(BULGE.hp).toBe(6000);
    expect(BULGE.contactAtk).toBe(21);
    expect(BULGE.summonAtkMult).toBe(2.6);
    expect(BULGE.waveAtk).toBe(13);
  });
});
