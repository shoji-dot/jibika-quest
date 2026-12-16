// 第4部 第8章 唾液腺の前半（v0.8.0：設計レビュー111）
import { describe, expect, it } from 'vitest';
import { areaAtRow } from '../src/data/areas';
import { buildMap, inNoCarveZone, NECK, regionAtRow, SPAWN_ZONES, TONSIL_BACK, WALKABLE } from '../src/data/map';
import { ENEMIES } from '../src/data/gameData';
import { darknessAtRow } from '../src/systems/lighting';
import { footprint } from '../src/systems/spawning';

const m = buildMap();
const walk = (x: number, y: number) => WALKABLE.has(m.tiles[y]?.[x] ?? -1);
function reach(sx: number, sy: number, block: Set<string> = new Set()): Set<string> {
  const seen = new Set<string>([`${sx},${sy}`]);
  const q: [number, number][] = [[sx, sy]];
  while (q.length) {
    const [x, y] = q.shift()!;
    for (const [dx, dy] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) {
      const k = `${x + dx},${y + dy}`;
      if (!seen.has(k) && !block.has(k) && walk(x + dx, y + dy)) {
        seen.add(k);
        q.push([x + dx, y + dy]);
      }
    }
  }
  return seen;
}
const has = (r: Set<string>, t: { tx: number; ty: number }) => r.has(`${t.tx},${t.ty}`);
const pp = NECK.pps;
const pa = NECK.parotid;

describe('副咽頭間隙・耳下腺の地図', () => {
  it('行740〜759は副咽頭間隙、760〜779は耳下腺。暗さ', () => {
    expect(regionAtRow(750).id).toBe('pps');
    expect(regionAtRow(770).id).toBe('parotid');
    expect(areaAtRow(750).id).toBe('pps_room');
    expect(areaAtRow(770).id).toBe('parotid_room');
    expect(darknessAtRow(750)).toBe(0.35);
    expect(darknessAtRow(770)).toBe(0.35);
  });

  it('扁桃の裏の外への扉（2行のくぼみ）と戻る場所は、扁桃の裏の床から行ける', () => {
    const r = reach(TONSIL_BACK.arrive.tx, TONSIL_BACK.arrive.ty);
    expect(has(r, NECK.outDoor)).toBe(true);
    expect(walk(NECK.outDoor.tx, NECK.outDoor.ty + 1)).toBe(true);
    expect(has(r, NECK.tbReturn)).toBe(true);
    expect(Math.abs(NECK.tbReturn.tx - NECK.outDoor.tx) * 16).toBeGreaterThan(10);
  });

  it('副咽頭間隙は逆三角（下ほどせまい）。着く場所から戻る扉・下の先へ行ける', () => {
    const width = (y: number) => Array.from({ length: 20 }, (_, x) => walk(x, y)).filter(Boolean).length;
    expect(width(pp.top)).toBeGreaterThan(width(pp.bottom));
    for (let y = pp.top + 2; y <= pp.bottom; y += 2) expect(width(y)).toBeLessThanOrEqual(width(y - 2));
    const r = reach(pp.arrive.tx, pp.arrive.ty);
    for (const t of [pp.back, pp.down, pp.fromParotid]) expect(has(r, t)).toBe(true);
    expect(Math.abs(pp.fromParotid.ty - pp.down.ty) * 16).toBeGreaterThan(9);
  });

  it('耳下腺：顔面神経の壁で深葉と浅葉に分かれ、下のしっぽだけでつながる。箱は浅葉', () => {
    for (let y = pa.top; y <= pa.nerveBottom; y++) for (let x = pa.nerveX0; x <= pa.nerveX1; x++) expect(walk(x, y)).toBe(false);
    const r = reach(pa.arrive.tx, pa.arrive.ty);
    expect(has(r, pa.back)).toBe(true);
    expect(has(r, pa.chest)).toBe(true);
    // しっぽ（神経より下の行）をふさぐと、浅葉へ行けない
    const tail = new Set<string>();
    for (let y = pa.nerveBottom + 1; y <= pa.bottom; y++) for (let x = pa.nerveX0; x <= pa.nerveX1; x++) tail.add(`${x},${y}`);
    expect(has(reach(pa.arrive.tx, pa.arrive.ty, tail), pa.chest)).toBe(false);
    // 深葉（神経より西）に着く。副咽頭間隙とは歩いてつながらない
    expect(pa.arrive.tx).toBeLessThan(pa.nerveX0);
    expect(has(r, pp.arrive)).toBe(false);
  });

  it('顔面神経のまわりでは削る処置を使えない', () => {
    expect(inNoCarveZone(10 * 16, 768 * 16 + 8)).toBe('facial');
    expect(inNoCarveZone(2 * 16, 762 * 16)).toBeNull();
  });

  it('小さな唾石の配置は第4部の出現エリアの中で、出現に必要な床の広さがある', () => {
    const ps = m.spawns.filter((s) => s.kind === 'pebble');
    expect(ps.length).toBe(8); // v0.8.1：顎下腺に3組足した
    const { halfW, halfH } = footprint(ENEMIES.pebble.size);
    for (const c of ps) {
      const z = SPAWN_ZONES[c.zone];
      expect(z.stage).toBe('neck');
      expect(c.ty).toBeGreaterThanOrEqual(z.top);
      expect(c.ty).toBeLessThanOrEqual(z.bottom);
      for (let y = c.ty - halfH; y <= c.ty + halfH; y++) for (let x = c.tx - halfW; x <= c.tx + halfW; x++) expect(walk(x, y)).toBe(true);
    }
    expect(ENEMIES.pebble.medicalIds).toEqual(['MED-SIA-01']);
  });
});
