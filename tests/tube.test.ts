// 耳管を下る（v0.5.0：設計レビュー87 TT2〜TT4）
import { describe, expect, it } from 'vitest';
import { areaAtRow } from '../src/data/areas';
import { buildMap, MAP_H, regionAtRow, SPAWN_ZONES, T, TUBE, TYMP_SIGNS, WALKABLE } from '../src/data/map';
import { ENEMIES, ITEMS } from '../src/data/gameData';
import { darknessAtRow } from '../src/systems/lighting';
import { doorOpenSec, shouldYawn, TUBE_DOOR } from '../src/systems/eustachian';

const m = buildMap();
const walk = (x: number, y: number) => WALKABLE.has(m.tiles[y]?.[x] ?? -1);
function reach(sx: number, sy: number, blocked = new Set<string>()): Set<string> {
  const seen = new Set<string>([`${sx},${sy}`]);
  const q: [number, number][] = [[sx, sy]];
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
  return seen;
}

describe('耳管の地図（TT2）', () => {
  it('行350〜399 は耳管（床が流れる・暗め）。v0.5.1 で地図は440行（下に上咽頭）', () => {
    expect(MAP_H).toBeGreaterThanOrEqual(440); // v0.6.0 で 500行
    expect(regionAtRow(350).id).toBe('tube');
    expect(regionAtRow(399).canal).toBe(true);
    expect(darknessAtRow(375)).toBeCloseTo(0.35);
  });

  it('骨部は骨の床、軟骨部は皮膚の床', () => {
    expect(m.tiles[TUBE.arrive.ty][TUBE.arrive.tx]).toBe(T.BONE_FLOOR);
    expect(m.tiles[TUBE.cartTop + 2][9]).toBe(T.SKIN_FLOOR);
  });

  it('鼓室の「耳管の口」と、戻ったときに立つ場所は鼓室の床', () => {
    expect(walk(TUBE.mouth.tx, TUBE.mouth.ty)).toBe(true);
    expect(walk(TUBE.tympReturn.tx, TUBE.tympReturn.ty)).toBe(true);
    expect(areaAtRow(TUBE.mouth.ty).id).toBe('tymp');
  });

  it('骨部 → 軟骨部 → 出口は歩いてつながる。扉を閉じると、扉の先には行けない', () => {
    const doorCells = new Set(TUBE.door.xs.map((x) => `${x},${TUBE.door.row}`));
    const closed = reach(TUBE.arrive.tx, TUBE.arrive.ty, doorCells);
    expect(closed.has(`${TUBE.back.tx},${TUBE.back.ty}`)).toBe(true);
    expect(closed.has(`10,${TUBE.exitTop + 1}`)).toBe(true);
    expect(closed.has(`${TUBE.landing.tx},${TUBE.landing.ty}`)).toBe(false);
    const open = reach(TUBE.arrive.tx, TUBE.arrive.ty);
    expect(open.has(`${TUBE.landing.tx},${TUBE.landing.ty}`)).toBe(true);
  });

  it('画面は骨部・軟骨部・出口の3つ。鼓室から出口まで切り替えは3回', () => {
    expect(areaAtRow(TUBE.arrive.ty).id).toBe('tube_bony');
    expect(areaAtRow(TUBE.cartTop).id).toBe('tube_cart');
    expect(areaAtRow(TUBE.door.row).id).toBe('tube_exit');
  });

  it('移る場所どうしは、着いたとたんに次へ移らない距離にある', () => {
    expect(Math.hypot(TUBE.arrive.tx - TUBE.back.tx, TUBE.arrive.ty - TUBE.back.ty) * 16).toBeGreaterThan(10);
    expect(Math.hypot(TUBE.tympReturn.tx - TUBE.mouth.tx, TUBE.tympReturn.ty - TUBE.mouth.ty) * 16).toBeGreaterThan(10);
  });

  it('看板・敵は床の上。敵は出現エリアの中', () => {
    for (const s of TYMP_SIGNS.filter((v) => v.ty >= 350)) expect(walk(s.tx, s.ty), s.id).toBe(true);
    const tube = m.spawns.filter((s) => s.ty >= 350 && s.ty < 400);
    expect(tube).toHaveLength(7);
    for (const sp of tube) {
      const z = SPAWN_ZONES[sp.zone];
      expect(z.stage).toBe('tube');
      expect(sp.ty).toBeGreaterThanOrEqual(z.top);
      expect(sp.ty).toBeLessThanOrEqual(z.bottom);
      expect(walk(sp.tx, sp.ty)).toBe(true);
    }
  });
});

describe('耳管の敵と水筒（TT3・TT4）', () => {
  it('上咽頭の色違いは元の種類として仲間になる', () => {
    expect(ENEMIES.np_pneumo.base).toBe('pneumo');
    expect(ENEMIES.np_hflu.base).toBe('hflu');
    expect(ENEMIES.np_morax.base).toBe('morax');
    expect(ENEMIES.np_staph.base).toBe('staph');
    expect(ENEMIES.et_mucus.base).toBe('effusion');
    expect(ENEMIES.et_mucus.medicalIds).toEqual(['MED-ET-02']);
  });

  it('水筒：医療材料室で30。HPは戻らない', () => {
    expect(ITEMS.i_water.price).toBe(30);
    expect(ITEMS.i_water.special).toBe('water');
    expect(ITEMS.i_water.heal).toBeUndefined();
  });

  it('扉：水筒は近くなら4秒、あくびはもっと近くで2.5秒。遠いと開かない', () => {
    expect(doorOpenSec('water', 60)).toBe(4);
    expect(doorOpenSec('water', 200)).toBe(0);
    expect(doorOpenSec('yawn', 30)).toBe(2.5);
    expect(doorOpenSec('yawn', 60)).toBe(0);
    expect(shouldYawn(TUBE_DOOR.yawnIdleSec - 0.1)).toBe(false);
    expect(shouldYawn(TUBE_DOOR.yawnIdleSec)).toBe(true);
  });
});
