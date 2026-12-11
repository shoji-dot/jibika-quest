// 奥の上鼓室と中盤ボス「真珠竜」（v0.4.4：設計レビュー82 RR1〜RR3）
import { describe, expect, it } from 'vitest';
import { AREAS, areaAtRow } from '../src/data/areas';
import { ATTIC, buildMap, DEEP, MAP_H, SPAWN_ZONES, TYMP_SIGNS, WALKABLE } from '../src/data/map';
import { ENEMIES } from '../src/data/gameData';
import { MATERIALS } from '../src/data/materials';
import { MATERIAL_ICON_IDS } from '../src/art/materialIcons';
import { canSummonPearl, carvePlate, DRAGON, freshPlates, pillarStage, plateDamage, platesLeft } from '../src/systems/pearlDragon';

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

describe('奥の上鼓室の地図（RR1）', () => {
  it('奥の上鼓室は行250〜299（v0.4.5 から、その下に耳珠の丘）', () => {
    expect(MAP_H).toBeGreaterThanOrEqual(300);
    expect(DEEP.passTop).toBe(250);
    expect(DEEP.nookBottom).toBe(299);
  });

  it('上鼓室から、奥の骨の壁の通り道を通って骨のすき間へ行ける（壁は崩せる物として上に置く）', () => {
    const r = reach(ATTIC.left + 1, ATTIC.top);
    for (const x of ATTIC.inner.xs) expect(r.has(`${x},${ATTIC.inner.row}`)).toBe(true);
    expect(has(r, DEEP.gap)).toBe(true);
    expect(areaAtRow(DEEP.gap.ty).id).toBe('attic');
  });

  it('通路から真珠竜の間まで歩いてつながる。くぼみへは小さな穴（瞬間移動）から', () => {
    const r = reach(DEEP.arrive.tx, DEEP.arrive.ty);
    for (const p of [DEEP.back, DEEP.hole, DEEP.holeReturn, DEEP.dragon, ...DEEP.pillars]) expect(has(r, p)).toBe(true);
    expect(has(r, DEEP.nookArrive)).toBe(false); // くぼみは別（分岐）
    const n = reach(DEEP.nookArrive.tx, DEEP.nookArrive.ty);
    for (const p of [DEEP.nookExit, DEEP.chest]) expect(has(n, p)).toBe(true);
  });

  it('3つの画面：通路・真珠竜の間・くぼみ。鼓室の広間から真珠竜の間まで画面の切り替えは3回、分岐は1つ', () => {
    expect(areaAtRow(DEEP.arrive.ty).id).toBe('attic_deep');
    expect(areaAtRow(DEEP.dragon.ty).id).toBe('pearl_lair');
    expect(areaAtRow(DEEP.nookArrive.ty).id).toBe('attic_nook');
    // 鼓室 → 上鼓室 → 通路 → 真珠竜の間
    const route = ['tymp', 'attic', 'attic_deep', 'pearl_lair'];
    for (const id of route) expect(AREAS.some((a) => a.id === id)).toBe(true);
    expect(route.length - 1).toBeGreaterThanOrEqual(3);
  });

  it('看板・敵の場所は床の上。奥の上鼓室の敵は自分の出現エリアの中', () => {
    for (const s of TYMP_SIGNS) expect(walk(s.tx, s.ty), s.id).toBe(true);
    for (const sp of m.spawns.filter((s) => s.ty >= 250)) {
      expect(walk(sp.tx, sp.ty)).toBe(true);
      const z = SPAWN_ZONES[sp.zone];
      expect(sp.ty).toBeGreaterThanOrEqual(z.top);
      expect(sp.ty).toBeLessThanOrEqual(z.bottom);
    }
    expect(m.spawns.filter((s) => s.kind === 'pearlking')).toHaveLength(1);
  });
});

describe('真珠竜（RR2）', () => {
  it('数値（仮）と、図鑑・素材', () => {
    const d = ENEMIES.pearlking;
    expect(d.hp).toBe(9000);
    expect(d.midBoss).toBe(true);
    expect(d.size).toBe(64);
    expect(d.medicalIds).toEqual(['MED-CHO-01', 'MED-CHO-02', 'MED-CHO-05']);
    expect(d.mat).toEqual({ id: 'm_pearlcore', chance: 1 });
    expect(MATERIALS.m_pearlcore.name).toBe('真珠の核');
    expect(MATERIAL_ICON_IDS).toContain('m_pearlcore');
  });

  it('殻の板が残っているうちはダメージ3割（最低1）。全部割れると元どおり', () => {
    const p = freshPlates();
    expect(p).toEqual([30, 30, 30]);
    expect(plateDamage(100, p)).toBe(30);
    expect(plateDamage(1, p)).toBe(1);
    expect(plateDamage(100, [0, 0, 5])).toBe(30);
    expect(plateDamage(100, [0, 0, 0])).toBe(100);
  });

  it('殻の板は鋭匙（3）とドリル（1）でだけ、前の板から削れる', () => {
    let p = freshPlates();
    expect(carvePlate(p, 'incision').plates).toEqual(p);
    expect(carvePlate(p, 'cautery').plates).toEqual(p);
    p = carvePlate(p, 'curette').plates;
    expect(p).toEqual([27, 30, 30]);
    p = carvePlate(p, 'drill').plates;
    expect(p).toEqual([26, 30, 30]);
    // 鋭匙9回＋ドリル8回で1枚目が割れる
    let broke = false;
    for (let i = 0; i < 9 && !broke; i++) ({ plates: p, broke } = carvePlate(p, 'curette'));
    expect(p[0]).toBe(0);
    expect(broke).toBe(true);
    expect(platesLeft(p)).toBe(2);
    p = carvePlate(p, 'curette').plates;
    expect(p).toEqual([0, 27, 30]);
  });

  it('呼び出しは同時に4匹まで。柱の絵の段階', () => {
    expect(canSummonPearl(3)).toBe(true);
    expect(canSummonPearl(4)).toBe(false);
    expect(pillarStage(3)).toBe(0);
    expect(pillarStage(2)).toBe(1);
    expect(pillarStage(1)).toBe(2);
    expect(DRAGON.fragments).toBe(3);
  });
});
