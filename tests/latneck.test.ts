// 第9章 首：側頸・甲状腺（v0.8.2：設計レビュー120）
import { describe, expect, it } from 'vitest';
import { areaAtRow } from '../src/data/areas';
import { buildMap, inNoCarveZone, MAP_H, NECK, regionAtRow, scmX, WALKABLE } from '../src/data/map';
import { ENEMIES } from '../src/data/gameData';
import { darknessAtRow } from '../src/systems/lighting';
import { CYST, cystWaveHits, cystWaveRadius, PARATHYROID_COUNT, shouldShrink, swellHealAmount, swellUp } from '../src/systems/cyst';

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
const has = (r: Set<string>, t: { tx: number; ty: number }) => r.has(`${t.tx},${t.ty}`);
const la = NECK.lat;
const th = NECK.thyroid;

describe('側頸・甲状腺の地図', () => {
  it('地図は行899より下まで続く（v0.9.1 で行989まで）。場所・明るさ', () => {
    expect(MAP_H).toBeGreaterThanOrEqual(900);
    expect(regionAtRow(850).id).toBe('latneck');
    expect(regionAtRow(880).id).toBe('thyroid');
    expect(areaAtRow(850).id).toBe('latneck_room');
    expect(areaAtRow(880).id).toBe('thyroid_room');
    expect(darknessAtRow(860)).toBe(0.35);
    expect(darknessAtRow(890)).toBe(0.35);
  });

  it('顎下腺の深葉の東の扉は2行のくぼみで、深葉から歩いて行ける', () => {
    const r = reach(NECK.smg.fromDuct.tx, NECK.smg.fromDuct.ty);
    expect(has(r, NECK.smg.eastDoor)).toBe(true);
    expect(walk(NECK.smg.eastDoor.tx, NECK.smg.eastDoor.ty + 1)).toBe(true);
  });

  it('胸鎖乳突筋の壁は斜めで通れない。上の端だけ回れて、後ろの三角の箱へ行ける', () => {
    for (let y = la.scmTop; y <= la.bottom; y++) {
      expect(walk(scmX(y), y)).toBe(false);
      expect(walk(scmX(y) + 1, y)).toBe(false);
    }
    expect(scmX(la.scmTop)).toBeLessThan(scmX(la.bottom));
    const r = reach(la.arrive.tx, la.arrive.ty);
    expect(has(r, la.chest)).toBe(true);
    expect(has(r, la.cyst)).toBe(true);
    expect(has(r, la.down)).toBe(true);
    for (const b of la.bugFrom) expect(has(r, b)).toBe(true);
    // 嚢胞は筋の前（東）の側、箱は後ろ（西）の側
    expect(la.cyst.tx).toBeGreaterThan(scmX(la.cyst.ty) + 1);
    expect(la.chest.tx).toBeLessThan(scmX(la.chest.ty));
    // 上の端（行841〜845）を通らずに、前から後ろへは行けない
    const blocked = new Set<string>();
    for (let y = la.top; y < la.scmTop; y++) for (let x = 1; x <= 18; x++) blocked.add(`${x},${y}`);
    const seen = new Set<string>([`${la.cyst.tx},${la.cyst.ty}`]);
    const q: [number, number][] = [[la.cyst.tx, la.cyst.ty]];
    while (q.length) {
      const [x, y] = q.shift()!;
      for (const [dx, dy] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) {
        const k = `${x + dx},${y + dy}`;
        if (!seen.has(k) && !blocked.has(k) && walk(x + dx, y + dy)) {
          seen.add(k);
          q.push([x + dx, y + dy]);
        }
      }
    }
    expect(has(seen, la.chest)).toBe(false);
  });

  it('甲状腺：気管は通れず、峡部の橋だけで左右の葉がつながる。副甲状腺4つに歩いて行ける', () => {
    for (let y = th.top; y <= th.bottom; y++) {
      const bridge = y >= th.isthmusRow0 && y <= th.isthmusRow1;
      expect(walk(th.tracheaX0, y)).toBe(bridge);
      expect(walk(th.tracheaX1, y)).toBe(bridge);
    }
    const r = reach(th.arrive.tx, th.arrive.ty);
    expect(th.parathyroids.length).toBe(PARATHYROID_COUNT);
    for (const q of th.parathyroids) expect(has(r, q)).toBe(true);
    // 上の2つは上の極のそば、下の2つは下の極のそば
    expect(th.parathyroids.filter((q) => q.ty < th.isthmusRow0).length).toBe(2);
    expect(th.parathyroids.filter((q) => q.ty > th.isthmusRow1).length).toBe(2);
  });

  it('反回神経のまわりでは削る処置を使えない', () => {
    expect(inNoCarveZone(9 * 16 - 2, 884 * 16 + 8)).toBe('rln');
    expect(inNoCarveZone(11 * 16 + 2, 876 * 16 + 8)).toBe('rln');
    expect(inNoCarveZone(3 * 16, 884 * 16)).toBeNull();
  });

  it('ボスと、かぜの粒は地図の配置に入れない', () => {
    expect(m.spawns.some((s) => s.kind === 'cyst' || s.kind === 'coldbug')).toBe(false);
    expect(ENEMIES.cyst.cyst).toBe(true);
    expect(ENEMIES.coldbug.coldbug).toBe(true);
    expect(ENEMIES.cyst.medicalIds).toEqual(['MED-BCC-01']);
  });
});

describe('側頸嚢胞のしくみ', () => {
  it('ふくらみは0〜3段。しばらく届かないとしぼむ', () => {
    expect(swellUp(0)).toBe(1);
    expect(swellUp(CYST.swellMax)).toBe(CYST.swellMax);
    expect(shouldShrink(0, 0, 100)).toBe(false);
    expect(shouldShrink(2, 10, 10 + CYST.shrinkSec - 0.1)).toBe(false);
    expect(shouldShrink(2, 10, 10 + CYST.shrinkSec)).toBe(true);
    expect(swellHealAmount()).toBe(Math.round(CYST.hp * CYST.swellHeal));
  });

  it('ゆらぎの波は広がり、ふくらむほど遠くまで届く', () => {
    expect(cystWaveRadius(0, 0)).toBe(CYST.waveR0);
    expect(cystWaveRadius(CYST.waveGrow, 0)).toBe(CYST.waveMaxR[0]);
    expect(cystWaveRadius(CYST.waveGrow, 3)).toBe(CYST.waveMaxR[3]);
    expect(cystWaveRadius(CYST.waveGrow, 3)).toBeGreaterThan(cystWaveRadius(CYST.waveGrow, 0));
    expect(cystWaveHits(50, 50 + CYST.waveWidth / 2)).toBe(true);
    expect(cystWaveHits(50, 50 + CYST.waveWidth / 2 + 1)).toBe(false);
  });
});
