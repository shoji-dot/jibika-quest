// 上咽頭・番人アデノイド・詰所（v0.5.1：設計レビュー87 TT2・TT5〜TT7）
import { describe, expect, it } from 'vitest';
import { AREAS, areaAtRow } from '../src/data/areas';
import { buildMap, MAP_H, NP, regionAtRow, SPAWN_ZONES, T, TUBE, TYMP_SIGNS, WALKABLE } from '../src/data/map';
import { ENEMIES } from '../src/data/gameData';
import {
  ADENOID,
  adenoidBodyDamage,
  adenoidScale,
  blockAfterLobeBreak,
  blockAfterLobeHit,
  blockRate,
  canSummonNp,
  CH3_CLEAR_REWARD,
  clogLevel,
  clogSpeedMul,
  stepBlock,
} from '../src/systems/adenoid';

const m = buildMap();
const walk = (x: number, y: number) => WALKABLE.has(m.tiles[y]?.[x] ?? -1);
function reach(sx: number, sy: number): Set<string> {
  const seen = new Set<string>([`${sx},${sy}`]);
  const q: [number, number][] = [[sx, sy]];
  while (q.length) {
    const [x, y] = q.shift()!;
    for (const [dx, dy] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) {
      const k = `${x + dx},${y + dy}`;
      if (!seen.has(k) && walk(x + dx, y + dy)) {
        seen.add(k);
        q.push([x + dx, y + dy]);
      }
    }
  }
  return seen;
}

describe('上咽頭の地図（TT2）', () => {
  it('地図は440行。行400〜439 は上咽頭（床は流れない）', () => {
    expect(MAP_H).toBeGreaterThanOrEqual(440); // v0.6.0 で 500行（下に鼻腔）
    expect(regionAtRow(400).id).toBe('nasopharynx');
    expect(regionAtRow(439).canal).toBe(false);
  });

  it('画面は尾根・広場・陰のくぼみ。エリアはすきまなく並ぶ', () => {
    expect(areaAtRow(405).id).toBe('np_ridge');
    expect(areaAtRow(NP.guard.ty).id).toBe('np_plaza');
    expect(areaAtRow(NP.chest.ty).id).toBe('np_recess');
    for (let i = 1; i < AREAS.length; i++) expect(AREAS[i].y0).toBe(AREAS[i - 1].y1 + 1);
    expect(AREAS[AREAS.length - 1].y1).toBe(MAP_H - 1);
  });

  it('耳管の扉の先から、歩いて尾根を回って広場へ行ける（盛り上がりは通れない）', () => {
    const r = reach(TUBE.landing.tx, TUBE.landing.ty);
    expect(r.has(`${NP.plazaDoor.tx},${NP.plazaDoor.ty}`)).toBe(true);
    expect(r.has(`${NP.guard.tx},${NP.guard.ty + 4}`)).toBe(true);
    expect(walk(NP.ridgeMound.x0, NP.ridgeMound.y0)).toBe(false);
    // 陰のくぼみには歩いては行けない（尾根の穴からの瞬間移動）
    expect(r.has(`${NP.recessArrive.tx},${NP.recessArrive.ty}`)).toBe(false);
    expect(walk(NP.hole.tx, NP.hole.ty)).toBe(true);
  });

  it('くぼみ・詰所・伝声管の場所は床の上。行き来の着く場所は、出口から離れている', () => {
    for (const t of [NP.recessArrive, NP.recessExit, NP.chest, NP.desk, NP.outpost, NP.pipe, NP.pipeArrive, NP.holeReturn, NP.villagePipe, NP.villageReturn]) {
      expect(walk(t.tx, t.ty), `${t.tx},${t.ty}`).toBe(true);
    }
    const d = (a: { tx: number; ty: number }, b: { tx: number; ty: number }) => Math.hypot(a.tx - b.tx, a.ty - b.ty) * 16;
    expect(d(NP.recessArrive, NP.recessExit)).toBeGreaterThan(9);
    expect(d(NP.holeReturn, NP.hole)).toBeGreaterThan(10);
    expect(d(NP.pipeArrive, NP.pipe)).toBeGreaterThan(10);
    expect(d(NP.villageReturn, NP.villagePipe)).toBeGreaterThan(10);
    expect(areaAtRow(NP.villagePipe.ty).id).toBe('village');
  });

  it('予告の門は壁の上（閉じている）。看板は床の上', () => {
    for (const g of NP.gates) {
      expect(m.tiles[g.ty][g.tx]).toBe(T.SKIN_WALL);
    }
    for (const s of TYMP_SIGNS.filter((v) => v.ty >= 400)) expect(walk(s.tx, s.ty), s.id).toBe(true);
  });

  it('敵：尾根3組・くぼみ2組・広場は番人だけ。出現エリアの中', () => {
    const np = m.spawns.filter((s) => s.ty >= 400 && s.ty < 440);
    expect(np).toHaveLength(6);
    expect(np.filter((s) => s.kind === 'adenoid')).toHaveLength(1);
    for (const sp of np) {
      const z = SPAWN_ZONES[sp.zone];
      expect(z.stage).toBe('nasopharynx');
      expect(sp.ty).toBeGreaterThanOrEqual(z.top);
      expect(sp.ty).toBeLessThanOrEqual(z.bottom);
      expect(walk(sp.tx, sp.ty)).toBe(true);
    }
  });
});

describe('番人アデノイド（TT5）', () => {
  it('本体と張り出しは動かない。台帳の項目を持つ', () => {
    expect(ENEMIES.adenoid.guard).toBe('body');
    expect(ENEMIES.adenoid.speed).toBe(0);
    expect(ENEMIES.adenoid.medicalIds).toEqual(['MED-NP-03', 'MED-NP-04']);
    expect(ENEMIES.adeno_lobe.guard).toBe('lobe');
    expect(ENEMIES.adeno_lobe.exp).toBe(0);
  });

  it('ふさがりは時間でたまり、張り出しが残っているほど速い。0〜100', () => {
    expect(blockRate(2)).toBeGreaterThan(blockRate(1));
    expect(blockRate(1)).toBeGreaterThan(blockRate(0));
    expect(blockRate(0)).toBeGreaterThan(0);
    expect(stepBlock(20, 10, 2)).toBeCloseTo(20 + 10 * blockRate(2));
    expect(stepBlock(99, 100, 2)).toBe(100);
  });

  it('張り出しを攻撃すると少し、崩すと大きく、ふさがりが減る', () => {
    expect(blockAfterLobeHit(50, 100)).toBeCloseTo(48);
    expect(blockAfterLobeHit(50, 10000)).toBe(50 - ADENOID.lobeHitDropMax);
    expect(blockAfterLobeBreak(50)).toBe(15);
    expect(blockAfterLobeBreak(10)).toBe(0);
  });

  it('ふさがりが強い間は本体が硬い（半分）', () => {
    expect(adenoidBodyDamage(100, 59)).toBe(100);
    expect(adenoidBodyDamage(100, 60)).toBe(50);
    expect(adenoidBodyDamage(1, 90)).toBe(1);
  });

  it('耳の詰まり：ふさがり60から強くなり、100でいちばん遅い', () => {
    expect(clogLevel(60)).toBe(0);
    expect(clogLevel(80)).toBeCloseTo(0.5);
    expect(clogLevel(100)).toBe(1);
    expect(clogSpeedMul(50)).toBe(1);
    expect(clogSpeedMul(100)).toBeCloseTo(ADENOID.clogSlowMul);
    expect(adenoidScale(0)).toBe(1);
    expect(adenoidScale(100)).toBeCloseTo(1.2);
  });

  it('呼び出しは上限まで。クリアのご褒美がある', () => {
    expect(canSummonNp(ADENOID.maxSummons - 1)).toBe(true);
    expect(canSummonNp(ADENOID.maxSummons)).toBe(false);
    expect(CH3_CLEAR_REWARD.money).toBeGreaterThan(0);
  });
});
