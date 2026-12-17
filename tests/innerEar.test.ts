// 終章 内耳：前庭・三半規管・迷い込んだ耳石（v0.9.1：設計レビュー126）
import { describe, expect, it } from 'vitest';
import { areaAtRow } from '../src/data/areas';
import { buildMap, CANAL_IDS, INNER, MAP_H, regionAtRow, TYMP_SIGNS, WALKABLE } from '../src/data/map';
import { ENEMIES } from '../src/data/gameData';
import { darknessAtRow } from '../src/systems/lighting';
import { inRingTile, OTOLITH, otolithPos, tiltDir, tiltPhase } from '../src/systems/innerEar';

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
const v = INNER.vest;

describe('内耳の地図', () => {
  it('内耳の行は989まで（v0.9.2 でその下に蝸牛）。場所・明るさ', () => {
    expect(MAP_H).toBeGreaterThanOrEqual(990);
    expect(regionAtRow(910).id).toBe('vestibule');
    expect(regionAtRow(940).id).toBe('latcanal');
    expect(regionAtRow(960).id).toBe('antcanal');
    expect(regionAtRow(980).id).toBe('postcanal');
    expect(areaAtRow(980).id).toBe('postcanal_room');
    expect(darknessAtRow(950)).toBe(0.35);
  });

  it('鼓室の広間の東の壁に前庭窓の扉（2行のくぼみ）。広間から歩いて行ける。看板がある', () => {
    const r = reach(12, 230);
    expect(has(r, INNER.oval)).toBe(true);
    expect(walk(INNER.oval.tx, INNER.oval.ty + 1)).toBe(true);
    expect(TYMP_SIGNS.some((s) => s.id === 'tymp_oval')).toBe(true);
  });

  it('前庭：卵形嚢と球形嚢が細い道でつながり、3つの扉と蝸牛の扉・戻りの扉に歩いて行ける', () => {
    const r = reach(v.arrive.tx, v.arrive.ty);
    expect(has(r, v.back)).toBe(true);
    for (const id of CANAL_IDS) expect(has(r, v.canalDoors[id])).toBe(true);
    expect(has(r, v.cochleaDoor)).toBe(true);
    // つなぎの道は2マスの幅
    const row = [...Array(20).keys()].filter((x) => walk(x, 913));
    expect(row).toEqual([9, 10]);
  });

  it('半規管：輪の通路は幅3マス。戻りの扉と、外側半規管の箱に歩いて行ける。前庭とは歩いてつながらない', () => {
    for (const id of CANAL_IDS) {
      const c = INNER.canals[id];
      const r = reach(c.arrive.tx, c.arrive.ty);
      expect(has(r, c.back)).toBe(true);
      expect(r.has(`${v.arrive.tx},${v.arrive.ty}`)).toBe(false);
      // 輪の右の端の行：中心から5〜8マスの所だけ歩ける
      const y = c.y0 + 10;
      const xs = [...Array(20).keys()].filter((x) => walk(x, y));
      expect(xs).toEqual([2, 3, 4, 15, 16, 17]);
      // 輪を1周できる（いちばん上にも行ける）
      expect(r.has(`10,${c.y0 + 3}`)).toBe(true);
    }
    expect(has(reach(INNER.canals.lat.arrive.tx, INNER.canals.lat.arrive.ty), INNER.latChest)).toBe(true);
  });

  it('中ボスは地図の配置に入れない', () => {
    expect(m.spawns.some((s) => s.kind === 'otolith')).toBe(false);
    expect(ENEMIES.otolith.otolith).toBe(true);
    expect(ENEMIES.otolith.medicalIds).toEqual(['MED-BPPV-01']);
    expect(ENEMIES.endodrop.medicalIds).toEqual(['MED-MEN-01']);
  });
});

describe('迷い込んだ耳石のしくみ', () => {
  it('3つの耳石は輪のまん中の線の上に、120°ずつ離れて並ぶ。その位置は歩ける通路', () => {
    const cy = (INNER.canals.post.y0 + 10) * 16;
    for (let i = 0; i < OTOLITH.count; i++) {
      const q = otolithPos(160, cy, 0.3, i);
      expect(Math.hypot(q.x - 160, q.y - cy)).toBeCloseTo(OTOLITH.radius, 5);
      expect(inRingTile(Math.floor(q.x / 16), Math.floor(q.y / 16), 10, INNER.canals.post.y0 + 10)).toBe(true);
    }
    const a = otolithPos(0, 0, 0, 0);
    const b = otolithPos(0, 0, 0, 1);
    expect(Math.hypot(a.x - b.x, a.y - b.y)).toBeCloseTo(OTOLITH.radius * Math.sqrt(3), 5);
  });

  it('頭の向き：転がる → 前触れ → 止まる をくり返し、1回ごとに向きが逆になる', () => {
    const roll = OTOLITH.tiltEvery - OTOLITH.tiltWarn - OTOLITH.tiltStop;
    expect(tiltPhase(0)).toBe('roll');
    expect(tiltPhase(roll + 0.1)).toBe('warn');
    expect(tiltPhase(roll + OTOLITH.tiltWarn + 0.1)).toBe('stop');
    expect(tiltDir(0)).toBe(1);
    expect(tiltDir(OTOLITH.tiltEvery + 0.1)).toBe(-1);
    expect(tiltDir(OTOLITH.tiltEvery * 2 + 0.1)).toBe(1);
  });
});
