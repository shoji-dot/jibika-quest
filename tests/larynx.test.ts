// 第7章 下咽頭・喉頭（v0.7.2：設計レビュー107）
import { describe, expect, it } from 'vitest';
import { areaAtRow } from '../src/data/areas';
import { buildMap, LARYNX, regionAtRow, THROAT, WALKABLE } from '../src/data/map';
import { darknessAtRow } from '../src/systems/lighting';
import { GLOTTIS, glottisPhase, pushToward, SWALLOW, swallowPhase } from '../src/systems/larynx';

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
const h = LARYNX.hall;
const v = LARYNX.vest;

describe('下咽頭・喉頭の地図', () => {
  it('行680〜699は下咽頭、700〜719は喉頭。暗さ', () => {
    expect(regionAtRow(690).id).toBe('hypo');
    expect(regionAtRow(710).id).toBe('larynx');
    expect(areaAtRow(690).id).toBe('hypo_hall');
    expect(areaAtRow(710).id).toBe('larynx_vest');
    expect(darknessAtRow(690)).toBe(0.35);
    expect(darknessAtRow(710)).toBe(0.4);
  });

  it('口峡の広間に戻る場所は、下の扉から歩いて行け、十分に離れている', () => {
    const r = reach(THROAT.arrive.tx, THROAT.arrive.ty);
    expect(has(r, LARYNX.hubReturn)).toBe(true);
    expect(Math.abs(LARYNX.hubReturn.ty - THROAT.hypoDoor.ty) * 16).toBeGreaterThan(9);
  });

  it('広間：着く場所から、戻る扉・喉頭蓋の扉・左右のくぼみの食道の口と箱へ行ける', () => {
    const r = reach(h.arrive.tx, h.arrive.ty);
    for (const t of [h.back, h.door, h.fromVest]) expect(has(r, t)).toBe(true);
    for (const pk of LARYNX.pockets) {
      expect(has(r, pk.mouth)).toBe(true);
      expect(has(r, pk.chest)).toBe(true);
    }
    // 喉頭の前庭とは歩いてつながらない（扉の瞬間移動だけ）
    expect(has(r, v.arrive)).toBe(false);
    expect(Math.abs(h.fromVest.ty - h.door.ty) * 16).toBeGreaterThan(10);
  });

  it('くぼみは、披裂喉頭蓋ひだ（壁）で広間と分かれ、上の口だけでつながる', () => {
    for (let y = h.foldTop; y <= h.bottom; y++) {
      expect(walk(h.x0, y)).toBe(false);
      expect(walk(h.x1, y)).toBe(false);
    }
    expect(walk(h.x0, h.foldTop - 1)).toBe(true);
    expect(walk(h.x1, h.foldTop - 1)).toBe(true);
  });

  it('前庭：着く場所から戻る扉・声門へ行ける。声門を通らないと声門の下（箱）へ行けない', () => {
    const r = reach(v.arrive.tx, v.arrive.ty);
    expect(has(r, v.back)).toBe(true);
    expect(has(r, v.pushBack)).toBe(true);
    expect(has(r, v.chest)).toBe(true);
    for (let x = 0; x < 20; x++) expect(walk(x, v.glottisRow)).toBe(x >= v.glottisX0 && x <= v.glottisX1);
    const gate = new Set(Array.from({ length: v.glottisX1 - v.glottisX0 + 1 }, (_, i) => `${v.glottisX0 + i},${v.glottisRow}`));
    expect(has(reach(v.arrive.tx, v.arrive.ty, gate), v.chest)).toBe(false);
    for (const [x, y] of v.falseFolds) expect(walk(x, y)).toBe(false);
  });
});

describe('飲みこみの波・声門の扉', () => {
  it('波：静か6.5秒 → 前触れ1秒 → 波2.5秒（10秒ごと）', () => {
    expect(swallowPhase(0)).toBe('idle');
    expect(swallowPhase(6.4)).toBe('idle');
    expect(swallowPhase(6.6)).toBe('warn');
    expect(swallowPhase(7.6)).toBe('active');
    expect(swallowPhase(9.9)).toBe('active');
    expect(swallowPhase(10.1)).toBe('idle');
    expect(SWALLOW.every).toBe(10);
  });

  it('声門：開く3秒 → 前触れ0.5秒 → 閉じる2秒（5.5秒ごと）', () => {
    expect(glottisPhase(0)).toBe('open');
    expect(glottisPhase(2.9)).toBe('open');
    expect(glottisPhase(3.2)).toBe('warn');
    expect(glottisPhase(3.6)).toBe('closed');
    expect(glottisPhase(5.4)).toBe('closed');
    expect(glottisPhase(5.6)).toBe('open');
    expect(GLOTTIS.open + GLOTTIS.warn + GLOTTIS.closed).toBe(5.5);
  });

  it('床が押す向きは、食道の口の方。重なっていれば0', () => {
    const a = pushToward(0, 0, 30, 40, 70);
    expect(a.vx).toBeCloseTo(42);
    expect(a.vy).toBeCloseTo(56);
    expect(pushToward(5, 5, 5, 5, 70)).toEqual({ vx: 0, vy: 0 });
  });
});
