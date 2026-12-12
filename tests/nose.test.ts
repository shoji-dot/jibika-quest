// 鼻腔（v0.6.0：設計レビュー94 §3）
import { describe, expect, it } from 'vitest';
import { areaAtRow } from '../src/data/areas';
import { buildMap, NOSE, regionAtRow, SPAWN_ZONES, swellRow, T, TYMP_SIGNS, WALKABLE } from '../src/data/map';
import { ENEMIES } from '../src/data/gameData';
import { ALLERGEN_KINDS, isSwollen, noseSideAt, noseTierAt, stepSwell, SWELL } from '../src/systems/nose';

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

describe('鼻腔の地図', () => {
  it('行440〜499 は鼻腔。床は弱く流れる。画面は5つ', () => {
    expect(regionAtRow(440).id).toBe('nose');
    expect(regionAtRow(499).canal).toBe(true);
    expect(regionAtRow(499).flow).toBeLessThan(16);
    expect(['nose_front', 'nose_inf', 'nose_mid', 'nose_sup', 'nose_choana']).toEqual([441, 450, 470, 485, 496].map((r) => areaAtRow(r).id));
  });

  it('前室から左右どちらの鼻の穴へも歩いて行ける。左右の鼻腔は鼻中隔で分かれ、前室でだけつながる', () => {
    const r = reach(NOSE.arrive.tx, NOSE.arrive.ty);
    for (const n of NOSE.nostrils) expect(r.has(`${n.tx},${n.ty}`)).toBe(true);
    // 前室の床をふさぐと、左右はつながらない
    const room = new Set<string>();
    for (let y = NOSE.roomTop; y <= 498; y++) for (let x = 0; x < 20; x++) room.add(`${x},${y}`);
    const left = reach(NOSE.nostrils[0].tx, NOSE.nostrils[0].ty, room);
    expect(left.has(`${NOSE.nostrils[1].tx},${NOSE.nostrils[1].ty}`)).toBe(false);
    for (let y = 441; y < NOSE.choanaTop; y++) for (const x of NOSE.redNet.x) expect(walk(x, y)).toBe(false);
  });

  it('腫れる場所をすべてふさぐと、鼻の穴へは行けない（道は1本）', () => {
    const bl = new Set<string>();
    for (const t of NOSE.tiers) for (const sd of NOSE.sides) for (let x = sd.pass[0]; x <= sd.pass[1]; x++) bl.add(`${x},${swellRow(t)}`);
    const r = reach(NOSE.arrive.tx, NOSE.arrive.ty, bl);
    for (const n of NOSE.nostrils) expect(r.has(`${n.tx},${n.ty}`)).toBe(false);
    // 腫れる場所はすべて床
    for (const k of bl) {
      const [x, y] = k.split(',').map(Number);
      expect(walk(x, y)).toBe(true);
    }
  });

  it('鼻道は奥（下）だけが開いた行き止まり。奥の端に泉・扉の看板', () => {
    for (const t of NOSE.tiers) {
      for (const sd of NOSE.sides) {
        expect(walk(sd.meatus, t.y0 + 1)).toBe(false); // 前の端はふさがっている
        expect(walk(sd.meatus, t.y0 + 2)).toBe(true);
        for (const x of sd.mound) expect(walk(x, t.y0 + 5)).toBe(false); // 鼻甲介の盛り上がり
      }
    }
    for (const id of ['nose_omc_L', 'nose_omc_R', 'nose_sup_L', 'nose_sup_R']) {
      const sg = TYMP_SIGNS.find((v) => v.id === id)!;
      expect(walk(sg.tx, sg.ty)).toBe(true);
      expect(m.tiles[sg.ty - 1][sg.tx]).toBe(T.SKIN_WALL); // 扉は鼻道の前の端の壁
    }
  });

  it('出入口・着く場所は床の上で、引き金から離れている', () => {
    const d = (a: { tx: number; ty: number }, b: { tx: number; ty: number }) => Math.hypot(a.tx - b.tx, a.ty - b.ty) * 16;
    for (const t of [NOSE.arrive, NOSE.back, NOSE.frontArrive, NOSE.plazaReturn, NOSE.plazaGate, NOSE.villageRoad, NOSE.villageArrive]) expect(walk(t.tx, t.ty), `${t.tx},${t.ty}`).toBe(true);
    expect(d(NOSE.arrive, NOSE.back)).toBeGreaterThan(9);
    for (const n of NOSE.nostrils) expect(d(NOSE.frontArrive, n)).toBeGreaterThan(9);
    expect(d(NOSE.plazaReturn, NOSE.plazaGate)).toBeGreaterThan(28);
    expect(d(NOSE.villageArrive, NOSE.villageRoad)).toBeGreaterThan(10);
    expect(areaAtRow(NOSE.villageRoad.ty).id).toBe('village');
  });

  it('敵：段ごと・左右ごとにアレルゲン1組（腫れる仕掛けが必ず働く）', () => {
    const sp = m.spawns.filter((s) => s.ty >= 440);
    expect(sp).toHaveLength(12);
    for (const t of NOSE.tiers) {
      for (const side of ['L', 'R'] as const) {
        const here = sp.filter((s) => s.ty >= t.y0 && s.ty <= t.y1 && noseSideAt(s.tx * 16 + 8) === side);
        expect(here.filter((s) => ALLERGEN_KINDS.has(s.kind)).length).toBe(1);
        for (const s of here) {
          expect(walk(s.tx, s.ty)).toBe(true);
          expect(s.ty).toBeGreaterThan(swellRow(t)); // 腫れる場所より奥（来る側）
          expect(SPAWN_ZONES[s.zone].stage).toBe('nose');
        }
      }
    }
  });
});

describe('鼻甲介の腫れ', () => {
  it('アレルゲンがいると腫れ、いないと縮む。半分以上で道がふさがる', () => {
    let l = 0;
    for (let i = 0; i < 60; i++) l = stepSwell(l, 0.05, 1);
    expect(l).toBe(1);
    expect(isSwollen(l)).toBe(true);
    for (let i = 0; i < 60; i++) l = stepSwell(l, 0.05, 0);
    expect(l).toBe(0);
    expect(isSwollen(SWELL.blockAt - 0.01)).toBe(false);
  });
  it('段と左右の判定', () => {
    expect(noseTierAt(450, NOSE.tiers)).toBe(0);
    expect(noseTierAt(485, NOSE.tiers)).toBe(2);
    expect(noseTierAt(442, NOSE.tiers)).toBe(-1);
    expect(noseSideAt(8 * 16 + 15)).toBe('L');
    expect(noseSideAt(11 * 16)).toBe('R');
  });
  it('鼻腔の敵は台帳の項目を持つ', () => {
    expect(ENEMIES.pollen.medicalIds).toContain('MED-RHI-01');
    expect(ENEMIES.rhino.medicalIds).toEqual(['MED-RHI-03']);
    expect(ENEMIES.mite_s.respawnSec).toBe(0);
  });
});
