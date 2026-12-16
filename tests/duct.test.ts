// 第8章の後半：顎下腺・ワルトン管・ボス「唾石」（v0.8.1：設計レビュー117）
import { describe, expect, it } from 'vitest';
import { areaAtRow } from '../src/data/areas';
import { buildMap, inNoCarveZone, MAP_H, NECK, regionAtRow, WALKABLE } from '../src/data/map';
import { ENEMIES } from '../src/data/gameData';
import { darknessAtRow } from '../src/systems/lighting';
import { inStonePellet, laneEvery, MEAL, mealPhase, onStoneLane, peeledLayers, STONE, stoneTexture } from '../src/systems/sialolith';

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
const sm = NECK.smg;
const du = NECK.duct;

describe('顎下腺・ワルトン管の地図', () => {
  it('地図は行839より下まで続く（v0.8.2 で行899まで）。場所・明るさ', () => {
    expect(MAP_H).toBeGreaterThanOrEqual(840);
    expect(regionAtRow(790).id).toBe('smg');
    expect(regionAtRow(820).id).toBe('duct');
    expect(areaAtRow(790).id).toBe('smg_room');
    expect(areaAtRow(820).id).toBe('duct_room');
    expect(darknessAtRow(790)).toBe(0.35);
    expect(darknessAtRow(830)).toBe(0.35);
  });

  it('耳下腺の下のしっぽの扉は2行のくぼみで、しっぽから歩いて行ける', () => {
    const r = reach(NECK.parotid.arrive.tx, NECK.parotid.arrive.ty);
    expect(has(r, NECK.parotid.down)).toBe(true);
    expect(walk(NECK.parotid.down.tx, NECK.parotid.down.ty + 1)).toBe(true);
    expect(walk(NECK.parotid.down.tx, NECK.parotid.down.ty + 2)).toBe(false); // 顎下腺とはつながらない（扉で移る）
  });

  it('顎舌骨筋の壁は通れない。東の端（筋の後ろ）だけ回って深葉へ行ける', () => {
    for (let x = 1; x <= sm.myloX1; x++) {
      expect(walk(x, sm.myloRow0)).toBe(false);
      expect(walk(x, sm.myloRow1)).toBe(false);
    }
    for (let x = sm.myloX1 + 1; x <= 18; x++) expect(walk(x, sm.myloRow0)).toBe(true);
    const r = reach(sm.arrive.tx, sm.arrive.ty);
    expect(has(r, sm.ductDoor)).toBe(true);
    expect(has(r, sm.back)).toBe(true);
  });

  it('ワルトン管：下の端から細い管をのぼって、上の広い所と出口まで歩いて行ける。くぼみは管とつながる', () => {
    const r = reach(du.arrive.tx, du.arrive.ty);
    expect(has(r, du.back)).toBe(true);
    expect(has(r, du.exit)).toBe(true);
    expect(has(r, du.stone)).toBe(true);
    for (const q of du.pockets) expect(r.has(`${q.x0},${q.y0}`)).toBe(true);
    // 細い管の幅は4マス
    const y = 834;
    const row = [...Array(20).keys()].filter((x) => walk(x, y));
    expect(row).toEqual([8, 9, 10, 11]);
    // 顎下腺とは歩いてつながらない（扉で移る）
    expect(r.has(`${sm.arrive.tx},${sm.arrive.ty}`)).toBe(false);
  });

  it('舌神経のまわりでは削る処置を使えない', () => {
    expect(inNoCarveZone(10 * 16, 825 * 16 + 8)).toBe('lingual');
    expect(inNoCarveZone(10 * 16, 836 * 16)).toBeNull();
  });

  it('唾石のボスは地図の配置に入れない（管に入ったときに出す）', () => {
    expect(m.spawns.some((s) => s.kind === 'sialolith')).toBe(false);
    expect(ENEMIES.sialolith.sialolith).toBe(true);
    expect(ENEMIES.sialolith.medicalIds).toEqual(['MED-SIA-02', 'MED-SIA-03']);
  });
});

describe('食事の合図・唾石のしくみ', () => {
  it('食事の合図は 静か → 前触れ → 流れ をくり返す', () => {
    const idle = MEAL.every - MEAL.warn - MEAL.active;
    expect(mealPhase(0)).toBe('idle');
    expect(mealPhase(idle + 0.1)).toBe('warn');
    expect(mealPhase(idle + MEAL.warn + 0.1)).toBe('active');
    expect(mealPhase(MEAL.every + 0.1)).toBe('idle');
  });

  it('層は体力が 75%・50%・25% を切るたびに1枚はがれ、最後は核', () => {
    expect(peeledLayers(STONE.hp)).toBe(0);
    expect(peeledLayers(STONE.hp * 0.75)).toBe(0);
    expect(peeledLayers(STONE.hp * 0.74)).toBe(1);
    expect(peeledLayers(STONE.hp * 0.49)).toBe(2);
    expect(peeledLayers(STONE.hp * 0.24)).toBe(3);
    expect(peeledLayers(0)).toBe(3);
    expect(stoneTexture(0)).toBe('sialolith');
    expect(stoneTexture(3)).toBe('sialolith_core');
  });

  it('石の筋は、はがれるたびに短い間隔になる', () => {
    expect(laneEvery(0)).toBeGreaterThan(laneEvery(1));
    expect(laneEvery(2)).toBeGreaterThan(laneEvery(3));
    expect(laneEvery(9)).toBe(laneEvery(3));
  });

  it('石の筋は石より下の縦の帯、石の粒は輪の中', () => {
    expect(onStoneLane(160, 900, 168, 820)).toBe(true);
    expect(onStoneLane(168 + STONE.laneHalf + 1, 900, 168, 820)).toBe(false);
    expect(onStoneLane(168, 800, 168, 820)).toBe(false);
    expect(inStonePellet(10, 10, 10 + STONE.pelletR, 10)).toBe(true);
    expect(inStonePellet(10, 10, 11 + STONE.pelletR, 10)).toBe(false);
  });
});
