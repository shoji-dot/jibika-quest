// 耳珠の丘と「耳珠の軟骨」（v0.4.5：設計レビュー84 SS2）
import { describe, expect, it } from 'vitest';
import { areaAtRow } from '../src/data/areas';
import { buildMap, HILL, MAP_H, regionAtRow, SPAWN_ZONES, TYMP_SIGNS, WALKABLE } from '../src/data/map';
import { ENEMIES } from '../src/data/gameData';
import { darknessAtRow } from '../src/systems/lighting';
import { carveCrystal, CRYSTAL, crystalStage } from '../src/systems/tragusHill';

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
const has = (r: Set<string>, p: { tx: number; ty: number }) => r.has(`${p.tx},${p.ty}`);

describe('耳珠の丘の地図（SS2）', () => {
  it('行300〜349 は耳珠の丘（外の光）。v0.5.0 から、その下に耳管', () => {
    expect(MAP_H).toBeGreaterThanOrEqual(350);
    expect(regionAtRow(300).id).toBe('tragus');
    expect(regionAtRow(349).id).toBe('tragus');
    expect(darknessAtRow(320)).toBeCloseTo(0.05);
  });

  it('集落の「丘への小道」と、戻ったときに立つ場所は集落の床', () => {
    expect(regionAtRow(HILL.path.ty).id).toBe('village');
    expect(walk(HILL.path.tx, HILL.path.ty)).toBe(true);
    expect(walk(HILL.villageReturn.tx, HILL.villageReturn.ty)).toBe(true);
    // 戻った場所と小道は離れている（すぐにまた移らない）
    expect(Math.hypot(HILL.path.tx - HILL.villageReturn.tx, HILL.path.ty - HILL.villageReturn.ty) * 16).toBeGreaterThan(10);
  });

  it('ふもと → 斜面 → 頂上は歩いてつながる。見晴らし台へは小さな穴（瞬間移動）から', () => {
    const r = reach(HILL.baseArrive.tx, HILL.baseArrive.ty);
    for (const p of [HILL.baseExit, HILL.hole, HILL.holeReturn, HILL.crystal]) expect(has(r, p)).toBe(true);
    expect(has(r, HILL.viewArrive)).toBe(false);
    const v = reach(HILL.viewArrive.tx, HILL.viewArrive.ty);
    for (const p of [HILL.viewExit, HILL.chest]) expect(has(v, p)).toBe(true);
  });

  it('集落から頂上まで画面の切り替えは3回（集落 → ふもと → 斜面 → 頂上）。見晴らし台は別の画面（分岐）', () => {
    const route = [areaAtRow(HILL.path.ty).id, areaAtRow(HILL.baseArrive.ty).id, 'hill_slope', areaAtRow(HILL.crystal.ty).id];
    expect(route).toEqual(['village', 'hill_base', 'hill_slope', 'hill_top']);
    expect(areaAtRow(HILL.viewArrive.ty).id).toBe('hill_view');
    // 斜面をはさんで、ふもとと頂上がつながっている
    const r = reach(HILL.baseArrive.tx, HILL.baseArrive.ty);
    expect([...r].some((k) => areaAtRow(Number(k.split(',')[1])).id === 'hill_slope')).toBe(true);
  });

  it('移る場所どうしは、着いたとたんに次へ移らない距離にある', () => {
    const d = (a: { tx: number; ty: number }, b: { tx: number; ty: number }) => Math.hypot(a.tx - b.tx, a.ty - b.ty) * 16;
    expect(d(HILL.baseArrive, HILL.baseExit)).toBeGreaterThan(10);
    expect(d(HILL.holeReturn, HILL.hole)).toBeGreaterThan(10);
    expect(d(HILL.viewArrive, HILL.viewExit)).toBeGreaterThan(10);
  });

  it('丘の敵：外耳炎の菌の強い仲間（元の種類として仲間になる）。初期位置は出現エリアの中', () => {
    expect(ENEMIES.hill_staph.base).toBe('staph');
    expect(ENEMIES.hill_aeru.base).toBe('aeru');
    expect(ENEMIES.hill_staph.medicalIds).toEqual(['MED-OE-01']);
    const hill = m.spawns.filter((s) => s.ty >= 300 && s.ty < 350);
    expect(hill).toHaveLength(9);
    for (const sp of hill) {
      const z = SPAWN_ZONES[sp.zone];
      expect(z.stage).toBe('tragus');
      expect(areaAtRow(sp.ty).id).toBe(areaAtRow(z.top).id);
      expect(walk(sp.tx, sp.ty)).toBe(true);
    }
  });

  it('丘の看板は床の上', () => {
    for (const s of TYMP_SIGNS.filter((v) => v.ty >= 300)) expect(walk(s.tx, s.ty), s.id).toBe(true);
  });
});

describe('耳珠の軟骨の結晶（SS2）', () => {
  it('切開線は2、鋭匙は1。ほかの魔法では削れない', () => {
    expect(carveCrystal(20, 'incision')).toBe(18);
    expect(carveCrystal(20, 'curette')).toBe(19);
    expect(carveCrystal(20, 'drill')).toBe(20);
    expect(carveCrystal(20, 'cautery')).toBe(20);
    expect(carveCrystal(1, 'incision')).toBe(0);
  });

  it('見た目の段階：無傷 → 欠けはじめ → あと少し → 切り出せた', () => {
    expect(CRYSTAL.hp).toBe(20);
    expect(crystalStage(20)).toBe(0);
    expect(crystalStage(12)).toBe(1);
    expect(crystalStage(5)).toBe(2);
    expect(crystalStage(0)).toBe(3);
  });
});
