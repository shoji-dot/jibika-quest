// クリア後の左耳「乳突の迷宮」（v0.10.0：設計レビュー132）
import { describe, expect, it } from 'vitest';
import { areaAtRow } from '../src/data/areas';
import { buildMap, MAP_H, NP, regionAtRow, SPAWN_ZONES, TYMP_SIGNS, WALKABLE } from '../src/data/map';
import { ENEMIES } from '../src/data/gameData';
import {
  ALL_CELLS, ANTRUM, ARENA, ARENA_CELLS, ARENA_SEPTA, arenaCellAtPx, arenaCellCenter, arenaReach, BANDS, cellAt, cellById, erodeTarget, inArenaTile, inMastoidTile,
  MASTOID, MASTOIDITIS, MOVE_ORDER, nextCell, reachableCells, SEPTA, SEPTUM_HP,
} from '../src/systems/mastoid';
import { recapLines } from '../src/ui/ending';

const m = buildMap();
const walk = (x: number, y: number) => WALKABLE.has(m.tiles[y]?.[x] ?? -1);
/** 仕切り（broken 以外）を壁とみなして、マスで歩いて行ける範囲 */
function reach(sx: number, sy: number, broken: Set<string>): Set<string> {
  const blocked = new Set<string>();
  for (const s of SEPTA) if (!broken.has(s.id)) for (const x of [s.tx, s.tx + 1]) blocked.add(`${x},${s.ty}`);
  const ok = (x: number, y: number) => walk(x, y) && !blocked.has(`${x},${y}`);
  const seen = new Set([`${sx},${sy}`]);
  const q: [number, number][] = [[sx, sy]];
  while (q.length) {
    const [x, y] = q.shift()!;
    for (const [dx, dy] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) {
      const k = `${x + dx},${y + dy}`;
      if (!seen.has(k) && ok(x + dx, y + dy)) {
        seen.add(k);
        q.push([x + dx, y + dy]);
      }
    }
  }
  return seen;
}

describe('乳突の迷宮の地図', () => {
  it('迷宮は行1109まで（v0.10.1 でその下にボス部屋）。場所・エリア', () => {
    expect(MAP_H).toBeGreaterThanOrEqual(1110);
    expect(regionAtRow(1060).id).toBe('ltymp');
    expect(regionAtRow(1090).id).toBe('mastoid');
    expect(areaAtRow(1060).id).toBe('ltymp_room');
    expect(areaAtRow(1100).id).toBe('mastoid_room');
  });

  it('蜂巣は上ほど大きく、下ほど小さい（MED-MAS-01：段ごとの部屋の平均の広さ）', () => {
    const area = (c: { x0: number; x1: number; y0: number; y1: number }) => (c.x1 - c.x0 + 1) * (c.y1 - c.y0 + 1);
    const avg = (cs: { x0: number; x1: number; y0: number; y1: number }[]) => cs.reduce((a, c) => a + area(c), 0) / cs.length;
    expect(area(ANTRUM)).toBeGreaterThan(avg(BANDS[0]));
    for (let i = 1; i < BANDS.length; i++) expect(avg(BANDS[i])).toBeLessThan(avg(BANDS[i - 1]));
  });

  it('仕切りは2マスとも、上と下の両方の部屋に入る。横の部屋どうしはつながっていない', () => {
    for (const s of SEPTA) {
      const up = cellById(s.up);
      const dn = cellById(s.down);
      for (const x of [s.tx, s.tx + 1]) {
        expect(x >= up.x0 && x <= up.x1).toBe(true);
        expect(x >= dn.x0 && x <= dn.x1).toBe(true);
      }
      expect(s.ty).toBe(up.y1 + 1);
      expect(s.ty).toBe(dn.y0 - 1);
      expect(inMastoidTile(s.tx, s.ty)).toBe(true);
    }
    for (const band of BANDS) for (let i = 1; i < band.length; i++) expect(band[i].x0).toBeGreaterThan(band[i - 1].x1 + 1);
    expect(SEPTA.length).toBe(15);
    expect(SEPTUM_HP).toBe(6);
  });

  it('崩す前は乳突洞から下へ行けない。全部崩すと、すべての部屋へ行ける（マスでも確かめる）', () => {
    const a = MASTOID.antArrive;
    const r0 = reach(a.tx, a.ty, new Set());
    for (const c of BANDS.flat()) expect(r0.has(`${c.x0},${c.y0}`)).toBe(false);
    const all = new Set(SEPTA.map((s) => s.id));
    const r1 = reach(a.tx, a.ty, all);
    for (const c of ALL_CELLS) expect(r1.has(`${c.x0},${c.y0}`)).toBe(true);
    expect(reachableCells('antrum', all).size).toBe(ALL_CELLS.length);
  });

  it('光る仕切り4枚だけで、いちばん深い t3 へ行ける。深い扉は t3 の下の壁', () => {
    const hot = new Set(SEPTA.filter((s) => s.hot).map((s) => s.id));
    expect(hot.size).toBe(4);
    expect(reachableCells('antrum', hot).has('t3')).toBe(true);
    const t3 = cellById('t3');
    const d = MASTOID.deepDoor;
    expect(d.ty).toBe(t3.y1 + 1);
    expect(d.tx >= t3.x0 && d.tx <= t3.x1).toBe(true);
    expect(walk(d.tx, d.ty)).toBe(false);
  });

  it('行き止まりの箱は t1・t2・t4 の床。扉の手前はどれも床、扉そのものは壁', () => {
    expect(MASTOID.chests.map((c) => cellAt(c.tx, c.ty))).toEqual(['t1', 't2', 't4']);
    for (const t of [MASTOID.ltBackStand, MASTOID.aditusStand, MASTOID.antBackStand, MASTOID.ltArrive, MASTOID.antArrive, MASTOID.fromAntrum, MASTOID.npStand, MASTOID.npReturn])
      expect(walk(t.tx, t.ty)).toBe(true);
    for (const t of [MASTOID.ltBackDoor, MASTOID.aditusDoor, MASTOID.antBackDoor, MASTOID.npDoor]) expect(walk(t.tx, t.ty)).toBe(false);
    // 左の耳管の口は上咽頭の広場の西の壁
    expect(areaAtRow(MASTOID.npStand.ty).id).toBe('np_plaza');
    expect(MASTOID.npStand.ty).toBeGreaterThanOrEqual(NP.plazaTop);
  });

  it('看板・出現エリア・敵', () => {
    for (const id of ['lt_hall', 'lt_back', 'lt_aditus', 'mas_antrum', 'mas_septa', 'mas_deep']) {
      const sg = TYMP_SIGNS.find((s) => s.id === id)!;
      expect(sg).toBeTruthy();
      expect(walk(sg.tx, sg.ty)).toBe(true);
    }
    expect(TYMP_SIGNS.find((s) => s.id === 'aditus')!.text).not.toContain('第4章');
    expect(SPAWN_ZONES.findIndex((z) => z.id === 'ltymp')).toBe(38);
    expect(SPAWN_ZONES.findIndex((z) => z.id === 'mastoid')).toBe(39);
    const sp = m.spawns.filter((s) => s.zone === 38 || s.zone === 39);
    expect(sp.length).toBe(13);
    for (const s of sp) expect(inMastoidTile(s.tx, s.ty)).toBe(true);
    for (const k of ['mas_pneumo', 'mas_strep', 'mas_pseudo'] as const) expect(ENEMIES[k].medicalIds).toEqual(['MED-MAS-03']);
  });
});

describe('乳突の奥のボス部屋（v0.10.1）', () => {
  /** ボス部屋の仕切り（broken 以外）を壁とみなして、マスで歩いて行ける範囲 */
  function areach(sx: number, sy: number, broken: Set<string>): Set<string> {
    const blocked = new Set<string>();
    for (const s of ARENA_SEPTA) {
      if (broken.has(s.id)) continue;
      if (s.vertical) for (const y of [s.ty, s.ty + 1]) blocked.add(`${s.tx},${y}`);
      else for (const x of [s.tx, s.tx + 1]) blocked.add(`${x},${s.ty}`);
    }
    const ok = (x: number, y: number) => walk(x, y) && !blocked.has(`${x},${y}`);
    const seen = new Set([`${sx},${sy}`]);
    const q: [number, number][] = [[sx, sy]];
    while (q.length) {
      const [x, y] = q.shift()!;
      for (const [dx, dy] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) {
        const k = `${x + dx},${y + dy}`;
        if (!seen.has(k) && ok(x + dx, y + dy)) {
          seen.add(k);
          q.push([x + dx, y + dy]);
        }
      }
    }
    return seen;
  }

  it('場所・エリア。入口・戻り口は床、扉は壁。乳突の迷宮とはマスでつながっていない', () => {
    expect(MAP_H).toBe(1130);
    expect(regionAtRow(1120).id).toBe('mastoid_deep');
    expect(areaAtRow(1120).id).toBe('mastoid_deep_room');
    for (const t of [ARENA.deepStand, ARENA.arrive, ARENA.backStand, ARENA.backArrive]) expect(walk(t.tx, t.ty)).toBe(true);
    expect(walk(ARENA.backDoor.tx, ARENA.backDoor.ty)).toBe(false);
    expect(cellAt(ARENA.deepStand.tx, ARENA.deepStand.ty)).toBe('t3');
    const r = areach(ARENA.arrive.tx, ARENA.arrive.ty, new Set(ARENA_SEPTA.map((s) => s.id)));
    expect(r.has(`${ARENA.deepStand.tx},${ARENA.deepStand.ty}`)).toBe(false);
  });

  it('仕切りは、となり合う2つの小部屋の間のマス。崩す前は入口の部屋から出られず、全部崩すと全部の部屋へ行ける', () => {
    expect(ARENA_SEPTA.length).toBe(7);
    for (const s of ARENA_SEPTA) {
      const cells = s.vertical ? [arenaCellAtPx((s.tx - 1) * 16 + 8, s.ty * 16 + 8), arenaCellAtPx((s.tx + 1) * 16 + 8, s.ty * 16 + 8)] : [arenaCellAtPx(s.tx * 16 + 8, (s.ty - 1) * 16 + 8), arenaCellAtPx(s.tx * 16 + 8, (s.ty + 1) * 16 + 8)];
      expect(cells.sort()).toEqual([s.a, s.b].sort());
      expect(inArenaTile(s.tx, s.ty)).toBe(true);
    }
    const a = ARENA.arrive;
    const r0 = areach(a.tx, a.ty, new Set());
    for (const c of ARENA_CELLS) expect(r0.has(`${c.x0},${c.y0}`)).toBe(c.id === 'Mt');
    const all = new Set(ARENA_SEPTA.map((s) => s.id));
    const r1 = areach(a.tx, a.ty, all);
    for (const c of ARENA_CELLS) expect(r1.has(`${c.x0},${c.y0}`)).toBe(true);
    expect(arenaReach('Mt', all).size).toBe(6);
    expect(arenaReach('Mt', new Set(['arena_M'])).has('Mb')).toBe(true);
  });

  it('溶かす仕切り：ボスのいる部屋に面したものを先に。全部なくなると null', () => {
    const all = new Set(ARENA_SEPTA.map((s) => s.id));
    const t = erodeTarget('Mb', all)!;
    expect([t.a, t.b]).toContain('Mb');
    expect(erodeTarget('Lt', new Set(['arena_MRb']))!.id).toBe('arena_MRb');
    expect(erodeTarget('Mb', new Set())).toBeNull();
  });

  it('移る順番は決まった並びで、今いる部屋は飛ばす', () => {
    expect(MOVE_ORDER.length).toBe(6);
    for (let n = 0; n < 12; n++) for (const c of ARENA_CELLS) expect(nextCell(n, c.id)).not.toBe(c.id);
    expect(nextCell(0, 'Mb')).toBe('Lt');
    expect(nextCell(0, 'Lt')).toBe('Rb');
  });

  it('小部屋のまん中は、その小部屋の中。数値・敵・ふりかえり', () => {
    for (const c of ARENA_CELLS) {
      const p = arenaCellCenter(c.id);
      expect(arenaCellAtPx(p.x, p.y)).toBe(c.id);
    }
    expect(ENEMIES.mastoiditis.mastoiditis).toBe(true);
    expect(ENEMIES.mastoiditis.medicalIds).toEqual(['MED-MAS-02']);
    expect(MASTOIDITIS.heatEveryFused).toBeLessThan(MASTOIDITIS.heatEvery);
    expect(recapLines({ mastoidDefeated: true })).toEqual([{ part: '左耳（クリア後）', names: ['乳突炎'] }]);
    expect(TYMP_SIGNS.find((s) => s.id === 'mas_deep')!.text).toContain('開いている');
  });
});
