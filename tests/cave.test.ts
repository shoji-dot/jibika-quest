// 耳垢の洞窟（v0.2.10：設計レビュー46）
import { describe, expect, it } from 'vitest';
import { buildMap, CAVE_MIN_LEVEL, CAVE_MOUTH_ROW, regionAtRow, SPAWN_ZONES, WALKABLE } from '../src/data/map';
import { ENEMIES } from '../src/data/gameData';
import { MATERIALS } from '../src/data/materials';
import { COMPANIONS, PET_BEHAVIOR } from '../src/systems/companions';
import { COMPANION_ART_ROWS } from '../src/art/companionArt';
import { darknessAtRow } from '../src/systems/lighting';

const m = buildMap();
const walk = (x: number, y: number) => !!m.tiles[y] && WALKABLE.has(m.tiles[y][x]);

/** 歩いて行ける床（耳垢は通れないものとする） */
function reach(sx: number, sy: number): Set<string> {
  const block = new Set(m.cerumen.map((c) => `${c.tx},${c.ty}`));
  const seen = new Set([`${sx},${sy}`]);
  const q = [[sx, sy]];
  while (q.length) {
    const [x, y] = q.pop()!;
    for (const [dx, dy] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) {
      const k = `${x + dx},${y + dy}`;
      if (seen.has(k) || block.has(k) || !walk(x + dx, y + dy)) continue;
      seen.add(k);
      q.push([x + dx, y + dy]);
    }
  }
  return seen;
}

describe('地図', () => {
  it('洞窟は集落の下の別の場所（歩いては行けない）。入口・出口・敵の場所はすべて床', () => {
    expect(regionAtRow(150).id).toBe('cave');
    const fromVillage = reach(m.playerStart.tx, m.playerStart.ty);
    expect(fromVillage.has(`${m.caveEntry.tx},${m.caveEntry.ty}`)).toBe(false);
    for (const t of [m.caveMouth, m.caveEntry, m.caveExit, m.caveReturn]) expect(walk(t.tx, t.ty)).toBe(true);
  });
  it('洞窟の中は、入口から出口・すべての敵の場所までつながっている', () => {
    const r = reach(m.caveEntry.tx, m.caveEntry.ty);
    expect(r.has(`${m.caveExit.tx},${m.caveExit.ty}`)).toBe(true);
    // 洞窟（行140〜189）の敵だけ（v0.4.0 で、その下に第2章の鼓室を足した）
    for (const sp of m.spawns.filter((s) => s.ty >= 140 && s.ty < 190)) expect(r.has(`${sp.tx},${sp.ty}`)).toBe(true);
  });
  it('外耳道の入口は軟骨部の壁のくぼみ。手前を耳垢がふさぎ、取らないと入口に届かない', () => {
    expect(regionAtRow(CAVE_MOUTH_ROW).id).toBe('cart');
    const plug = m.cerumen[m.cerumen.length - 1];
    expect(plug).toEqual({ tx: m.caveMouth.tx + 1, ty: CAVE_MOUTH_ROW });
    const fromReturn = reach(m.caveReturn.tx, m.caveReturn.ty);
    expect(fromReturn.has(`${m.caveMouth.tx},${m.caveMouth.ty}`)).toBe(false);
    expect(CAVE_MIN_LEVEL).toBe(5);
  });
  it('洞窟は軟骨部より少し暗い', () => {
    expect(darknessAtRow(160)).toBeCloseTo(0.6);
    expect(darknessAtRow(160)).toBeGreaterThan(darknessAtRow(100));
  });
  it('洞窟の出現エリアは3つ（stage: cave。v0.2.11 で最奥の間を追加）', () => {
    expect(SPAWN_ZONES.filter((z) => z.stage === 'cave').map((z) => z.id)).toEqual(['cave_entry', 'cave_hall', 'cave_lair']);
  });
});

describe('敵・素材・仲間', () => {
  it('3種類とも外耳道の敵より強く、素材を落とす', () => {
    for (const k of ['aeru', 'staph', 'niger'] as const) {
      const d = ENEMIES[k];
      expect(d.exp).toBeGreaterThan(ENEMIES.hflu.exp);
      expect(MATERIALS[d.mat!.id]).toBeTruthy();
    }
    expect(ENEMIES.niger.speed).toBe(0); // 動かない
    expect(ENEMIES.staph.group).toBe(4); // 房で固まって出る
  });
  it('仲間：アエルギ＝攻撃力、スタフィ＝幸運、ニゲル＝処置力（不動で胞子を飛ばす）', () => {
    expect([COMPANIONS.aeru.stat, COMPANIONS.staph.stat, COMPANIONS.niger.stat]).toEqual(['str', 'luk', 'mag']);
    expect(PET_BEHAVIOR.niger.style).toBe('fixed');
    expect(PET_BEHAVIOR.niger.shot).toBe(true);
    for (const k of ['aeru', 'staph', 'niger'] as const) expect(COMPANION_ART_ROWS[k].length).toBeGreaterThanOrEqual(32); // 敵と同じ絵（v0.4.2.4）
  });
});
