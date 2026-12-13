// 上顎洞とボス「真菌の塊」（v0.6.3：設計レビュー100）
import { describe, expect, it } from 'vitest';
import { areaAtRow } from '../src/data/areas';
import { buildMap, MAXILLA, regionAtRow, SINUS, T, TILE, WALKABLE } from '../src/data/map';
import { ENEMIES } from '../src/data/gameData';
import { darknessAtRow } from '../src/systems/lighting';
import { coreDamage, FUNGUS, inLiquid, PART2_CLEAR_REWARD, regenCore, shouldSplit, sporeInterval, sporesToRelease, tideAt } from '../src/systems/fungus';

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

describe('上顎洞の地図', () => {
  it('行576〜599は上顎洞（床は流れない・皮膚の壁）。画面の区切り・暗さ', () => {
    expect(regionAtRow(580).id).toBe('maxillary');
    expect(regionAtRow(580).canal).toBe(false);
    expect(areaAtRow(590).id).toBe('maxillary');
    expect(darknessAtRow(590)).toBe(0.35);
    for (let y = MAXILLA.top; y < MAXILLA.top + 24; y++) for (let x = 0; x < 20; x++) expect(m.tiles[y][x]).not.toBe(T.BONE_WALL);
  });

  it('着く場所から、戻る扉・真菌の塊の場所・部屋の四隅へ歩いて行ける', () => {
    const r = reach(MAXILLA.arrive.tx, MAXILLA.arrive.ty);
    expect(r.has(`${MAXILLA.back.tx},${MAXILLA.back.ty}`)).toBe(true);
    expect(r.has(`${MAXILLA.core.tx},${MAXILLA.core.ty}`)).toBe(true);
    for (const [x, y] of [[1, MAXILLA.roomTop], [18, MAXILLA.roomTop], [1, MAXILLA.roomBottom], [18, MAXILLA.roomBottom]]) expect(r.has(`${x},${y}`)).toBe(true);
    // 副鼻腔のほかの部屋とは歩いてつながらない（扉の瞬間移動だけ）
    expect(r.has(`${SINUS.sphenoBack.tx},${SINUS.sphenoBack.ty}`)).toBe(false);
  });

  it('分かれ道の扉は床のくぼみで、分かれ道から歩いて行ける。戻る場所も分かれ道の床', () => {
    const r = reach(SINUS.hubArrive.tx, SINUS.hubArrive.ty);
    expect(r.has(`${SINUS.maxDoor.tx},${SINUS.maxDoor.ty}`)).toBe(true);
    expect(r.has(`${MAXILLA.hubReturn.tx},${MAXILLA.hubReturn.ty}`)).toBe(true);
    const d = Math.hypot(MAXILLA.hubReturn.tx - SINUS.maxDoor.tx, MAXILLA.hubReturn.ty - SINUS.maxDoor.ty) * TILE;
    expect(d).toBeGreaterThan(9);
    expect(Math.hypot(MAXILLA.arrive.tx - MAXILLA.back.tx, MAXILLA.arrive.ty - MAXILLA.back.ty) * TILE).toBeGreaterThan(9);
  });

  it('底の端の奥歯の根の先は通れない（壁）', () => {
    for (const x of MAXILLA.roots) expect(walk(x, MAXILLA.roomBottom)).toBe(false);
  });

  it('満ちたときも、上の段（出口の段）には液が来ない。ふだんの液の中に真菌の塊がいる', () => {
    expect(FUNGUS.highRow).toBeGreaterThan(MAXILLA.roomTop + 3);
    expect(FUNGUS.lowRow).toBeLessThan(MAXILLA.core.ty);
    expect(FUNGUS.lowRow).toBeLessThanOrEqual(MAXILLA.roomBottom);
    expect(inLiquid(MAXILLA.arrive.ty * TILE + 8, FUNGUS.highRow, TILE)).toBe(false);
  });
});

describe('真菌の塊の仕掛け', () => {
  it('満ち引き：低い6秒 → 前触れ1秒 → 満ちる1秒 → 満ちたまま5秒 → 引く1秒（14秒ごと）', () => {
    expect(tideAt(0)).toEqual({ phase: 'low', row: FUNGUS.lowRow });
    expect(tideAt(5.9).phase).toBe('low');
    expect(tideAt(6.5)).toEqual({ phase: 'warn', row: FUNGUS.lowRow });
    expect(tideAt(7.5).phase).toBe('rise');
    expect(tideAt(7.5).row).toBeCloseTo((FUNGUS.lowRow + FUNGUS.highRow) / 2);
    expect(tideAt(8)).toEqual({ phase: 'high', row: FUNGUS.highRow });
    expect(tideAt(12.9).phase).toBe('high');
    expect(tideAt(13.5).phase).toBe('fall');
    expect(tideAt(14)).toEqual({ phase: 'low', row: FUNGUS.lowRow });
    expect(tideAt(14 + 10).phase).toBe('high');
  });

  it('液の中かどうかは足元で決まる', () => {
    expect(inLiquid(FUNGUS.lowRow * TILE, FUNGUS.lowRow, TILE)).toBe(true);
    expect(inLiquid(FUNGUS.lowRow * TILE - 1, FUNGUS.lowRow, TILE)).toBe(false);
  });

  it('体力が半分以下になったとき、一度だけかけらに分かれる', () => {
    expect(shouldSplit(FUNGUS.hp * 0.51, FUNGUS.hp, false)).toBe(false);
    expect(shouldSplit(FUNGUS.hp * 0.5, FUNGUS.hp, false)).toBe(true);
    expect(shouldSplit(FUNGUS.hp * 0.3, FUNGUS.hp, true)).toBe(false);
    expect(shouldSplit(0, FUNGUS.hp, false)).toBe(false);
  });

  it('かけらが残っている間、本体には効かず、体力が戻る（最大まで）', () => {
    expect(coreDamage(500, 1)).toBe(0);
    expect(coreDamage(500, 0)).toBe(500);
    expect(regenCore(10000, FUNGUS.hp, 2, 3)).toBe(10000 + FUNGUS.regenPerSec * 2);
    expect(regenCore(FUNGUS.hp - 10, FUNGUS.hp, 1, 1)).toBe(FUNGUS.hp);
    expect(regenCore(10000, FUNGUS.hp, 2, 0)).toBe(10000);
  });

  it('胞子：ふだん7秒ごと、かけらを全部倒したあと5秒ごと。同時に6つまで', () => {
    expect(sporeInterval(false, 0)).toBe(7);
    expect(sporeInterval(true, 2)).toBe(7);
    expect(sporeInterval(true, 0)).toBe(5);
    expect(sporesToRelease(0)).toBe(2);
    expect(sporesToRelease(5)).toBe(1);
    expect(sporesToRelease(6)).toBe(0);
  });

  it('敵の決まり：本体は動かない・再出現しない。かけらは経験値なし。台帳の項目', () => {
    expect(ENEMIES.fungus.fungus).toBe('core');
    expect(ENEMIES.fungus.speed).toBe(0);
    expect(ENEMIES.fungus.hp).toBe(FUNGUS.hp);
    expect(ENEMIES.fungus.medicalIds).toEqual(['MED-RHI-05', 'MED-SIN-04']);
    expect(ENEMIES.fungus_shard.fungus).toBe('shard');
    expect(ENEMIES.fungus_shard.exp).toBe(0);
    expect(ENEMIES.fungus_shard.money).toBe(0);
    expect(FUNGUS.shardSlots.length).toBe(FUNGUS.shards);
    // 地図の配置には入れない（部屋に入ったときに出す）
    expect(m.spawns.some((s) => s.kind === 'fungus' || s.kind === 'fungus_shard')).toBe(false);
  });

  it('第2部クリアのご褒美', () => {
    expect(PART2_CLEAR_REWARD.title).toBe('鼻科の達人');
    expect(PART2_CLEAR_REWARD.money).toBeGreaterThan(0);
  });
});
