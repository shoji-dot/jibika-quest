// 転生とクラスチェンジ（v0.3.0：設計レビュー52 AA1 改訂・AA2、設計レビュー56）
import { describe, expect, it } from 'vitest';
import { addExp, allocate, emptyStats, expToNext, LEVEL_CAP, pointsPerLevel, type ProgressState } from '../src/systems/progression';
import { applyClassStats, canRebirth, CLASSES, classOf, nextClass, rebirth } from '../src/systems/rebirth';
import { ITEMS } from '../src/data/gameData';
import { EXCHANGES } from '../src/data/materials';

const fresh = (): ProgressState => ({ level: 1, exp: 0, statPoints: 0, stats: emptyStats() });
const total = (r: number) => {
  let t = 0;
  for (let l = 1; l < LEVEL_CAP; l++) t += expToNext(l, r);
  return t;
};

describe('必要な経験値（AA1 改訂）', () => {
  it('上限は100。Lv1〜9 は今まで通り、Lv10 から1.06倍ずつ重くなる', () => {
    expect(LEVEL_CAP).toBe(100);
    expect(expToNext(1)).toBe(10);
    expect(expToNext(9)).toBe(336);
    expect(expToNext(10)).toBe(Math.floor(10 * Math.pow(10, 1.6) * 1.06));
    expect(expToNext(50)).toBeGreaterThan(expToNext(49) * 1.06);
  });
  it('転生ごとに3倍。Lv100 までの合計は 約4,000万 → 開業医で約570兆 → 20回で京', () => {
    expect(expToNext(5, 2)).toBe(Math.floor(10 * Math.pow(5, 1.6) * 9));
    expect(total(0)).toBeGreaterThan(3.5e7);
    expect(total(0)).toBeLessThan(4.5e7);
    expect(total(15)).toBeGreaterThan(5e14);
    expect(total(20)).toBeGreaterThan(1e17);
  });
  it('レベルアップのポイント：3＋2×転生回数', () => {
    expect(pointsPerLevel(0)).toBe(3);
    expect(pointsPerLevel(1)).toBe(5);
    expect(pointsPerLevel(15)).toBe(33);
    const p = fresh();
    addExp(p, 10, 1);
    expect(p.level).toBe(1); // 転生1回目は Lv1→2 に30必要
    addExp(p, 20, 1);
    expect(p).toMatchObject({ level: 2, statPoints: 5 });
  });
});

describe('転生（AA1）', () => {
  it('Lv100 で転生できる。レベル1・経験値0、振った能力値は残り、ポイント 100×n', () => {
    const p = fresh();
    addExp(p, 1e9);
    allocate(p, 'str', 50);
    const pts = p.statPoints;
    expect(canRebirth(p.level)).toBe(true);
    const r = rebirth(p, 0)!;
    expect(r).toMatchObject({ count: 1, points: 100, promoted: true });
    expect(r.after.name).toBe('専門医');
    expect(p).toMatchObject({ level: 1, exp: 0 });
    expect(p.stats.str).toBe(50);
    expect(p.statPoints).toBe(pts + 100);
    expect(rebirth(fresh(), 0)).toBeNull();
    expect(rebirth({ level: 100, exp: 0, statPoints: 0 }, 4)!.points).toBe(500);
  });
  it('まとめて振る（残りより多いときは残り全部）', () => {
    const p = { ...fresh(), statPoints: 30 };
    allocate(p, 'vit', 100);
    expect(p.stats.vit).toBe(30);
    expect(p.statPoints).toBe(0);
  });
  it('振り直しの道具：白紙の研修計画書。振り返りノートの交換でもらえる', () => {
    expect(ITEMS.i_plan.special).toBe('respec');
    expect(EXCHANGES.find((x) => x.id === 'x_review')!.gain).toEqual({ kind: 'item', id: 'i_plan' });
  });
});

describe('クラス（AA2）', () => {
  it('転生の回数で上がる：研修医0・専門医1・助教3・講師5・准教授8・教授12・開業医15', () => {
    expect(CLASSES.map((c) => [c.name, c.minRebirths])).toEqual([
      ['研修医', 0], ['専門医', 1], ['助教', 3], ['講師', 5], ['准教授', 8], ['教授', 12], ['開業医', 15],
    ]);
    expect(classOf(0).id).toBe('resident');
    expect(classOf(4).id).toBe('assistant');
    expect(classOf(99).id).toBe('practitioner');
    expect(nextClass(12)!.name).toBe('開業医');
    expect(nextClass(15)).toBeNull();
  });
  it('全能力値の％アップ（切り捨て）。開業医は研究費＋30%・足＋10%', () => {
    const s = { ...emptyStats(), str: 100, vit: 10 };
    expect(applyClassStats(s, 0)).toEqual(s);
    expect(applyClassStats(s, 12)).toMatchObject({ str: 115, vit: 11 });
    expect(classOf(15)).toMatchObject({ moneyPct: 0.3, movePct: 0.1, pop: true });
  });
});
