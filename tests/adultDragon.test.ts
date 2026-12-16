// 真珠竜の成竜3体（v0.9.0：設計レビュー124）
import { describe, expect, it } from 'vitest';
import { buildMap } from '../src/data/map';
import { ENEMIES } from '../src/data/gameData';
import { ADULT, ADULT_KINDS, ADULTS, adultsDown, allAdultsDown, inPool, nextAdultPhase, splitsCrossed } from '../src/systems/adultDragon';

describe('真珠竜の成竜', () => {
  it('3体の定義：地図の配置に入れない。落とし物は真珠の核。台帳の項目', () => {
    const m = buildMap();
    expect(m.spawns.some((s) => s.kind.startsWith('adult_'))).toBe(false);
    for (const k of ADULT_KINDS) {
      const d = ENEMIES[ADULTS[k].enemy as keyof typeof ENEMIES];
      expect(d.adult).toBe(k);
      expect(d.mat).toEqual({ id: 'm_pearlcore', chance: 1 });
    }
    expect(ENEMIES.adult_bone.medicalIds).toEqual(['MED-CHO-02']);
    expect(ENEMIES.adult_split.medicalIds).toEqual(['MED-CHO-05']);
    expect(ENEMIES.adult_shell.medicalIds).toEqual(['MED-CHO-01']);
    // 現れる部屋は3つとも違う
    expect(new Set(ADULT_KINDS.map((k) => ADULTS[k].area)).size).toBe(3);
  });

  it('突進の段階は 前触れ → 突進 → 止まる → 歩く', () => {
    expect(nextAdultPhase('windup')).toEqual({ phase: 'charge', t: ADULT.chargeSec });
    expect(nextAdultPhase('charge')).toEqual({ phase: 'rest', t: ADULT.restSec });
    expect(nextAdultPhase('rest')).toEqual({ phase: 'walk', t: ADULT.chargeEvery });
  });

  it('骨のとけた所の当たり', () => {
    expect(inPool(0, 0, ADULT.poolR, 0)).toBe(true);
    expect(inPool(0, 0, ADULT.poolR + 1, 0)).toBe(false);
  });

  it('分かれる竜：2/3・1/3 を切るたびに1回ずつ', () => {
    expect(splitsCrossed(ADULT.hp, ADULT.hp * 0.7)).toBe(0);
    expect(splitsCrossed(ADULT.hp * 0.7, ADULT.hp * 0.6)).toBe(1);
    expect(splitsCrossed(ADULT.hp * 0.6, ADULT.hp * 0.3)).toBe(1);
    expect(splitsCrossed(ADULT.hp, ADULT.hp * 0.2)).toBe(2);
    expect(splitsCrossed(ADULT.hp * 0.3, ADULT.hp * 0.1)).toBe(0);
  });

  it('核が3つそろう判定', () => {
    const f: Record<string, boolean> = {};
    expect(adultsDown(f)).toBe(0);
    f[ADULTS.bone.flag] = true;
    f[ADULTS.split.flag] = true;
    expect(allAdultsDown(f)).toBe(false);
    f[ADULTS.shell.flag] = true;
    expect(adultsDown(f)).toBe(3);
    expect(allAdultsDown(f)).toBe(true);
  });
});
