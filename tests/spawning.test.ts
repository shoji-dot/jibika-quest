import { describe, expect, it } from 'vitest';
import { buildMap, SPAWN_ZONES, T, TILE } from '../src/data/map';
import { ENEMIES } from '../src/data/gameData';
import { footprint, pickRespawnTile, respawnSeconds, RESPAWN_MIN_DIST, zoneCandidates } from '../src/systems/spawning';

const m = buildMap();
const isFloor = (t: number) => t === T.SKIN_FLOOR || t === T.BONE_FLOOR;
const blocked = new Set(m.cerumen.map((c) => `${c.tx},${c.ty}`));

describe('出現エリア（設計レビュー17 R2）', () => {
  it('すべての組がどこかの出現エリアに属し、行がエリアの範囲内', () => {
    for (const sp of m.spawns) {
      expect(sp.zone).toBeGreaterThanOrEqual(0);
      const z = SPAWN_ZONES[sp.zone];
      expect(sp.ty).toBeGreaterThanOrEqual(z.top);
      expect(sp.ty).toBeLessThanOrEqual(z.bottom);
    }
  });

  it('組の数は外耳道18組（v0.2.0 で鼓膜の門の守り4組をなくした）＋耳垢の洞窟7組（v0.2.10）＋最奥の主1組（v0.2.11）、エリアごとの内訳は設計どおり', () => {
    expect(m.spawns.length).toBe(130); // v0.10.0：左耳に13組。v0.9.2：渦巻の塔に8組。v0.9.1：内耳に5組。v0.8.1：顎下腺に小さな唾石3組。v0.8.0：副咽頭間隙・耳下腺に小さな唾石5組。v0.7.2：下咽頭・喉頭に鎖の球菌3組。v0.7.0：中咽頭の扁桃の森に鎖の球菌4組。v0.6.2：副鼻腔に9組。v0.6.1：共通の出口の前に鼻茸の房の根元1組。v0.6.0：鼻腔に12組（段ごと・左右ごとに2組）。v0.5.1：上咽頭に6組（尾根3・くぼみ2・番人1）。 // v0.4.0：第2章の鼓室に9組。v0.4.3：上鼓室に真珠竜の子3組。v0.4.4：奥の上鼓室に真珠竜の子6組・真珠竜1組。v0.4.5：耳珠の丘に9組
    const count = (zoneId: string) => {
      const zi = SPAWN_ZONES.findIndex((z) => z.id === zoneId);
      const c: Record<string, number> = {};
      for (const sp of m.spawns.filter((s) => s.zone === zi)) c[sp.kind] = (c[sp.kind] ?? 0) + 1;
      return c;
    };
    expect(count('cart_outer')).toEqual({ hoteri: 2, hflu: 1 });
    expect(count('cart_inner')).toEqual({ hoteri: 1, pneumo: 1, hflu: 1 });
    expect(count('bony_near')).toEqual({ pneumo: 1, morax: 1, hoteri: 1, hflu: 1 });
    expect(count('bony_deep')).toEqual({ pneumo: 2, morax: 2, hoteri: 2, hflu: 2 });
    expect(count('cave_entry')).toEqual({ aeru: 1, staph: 1 });
    expect(count('cave_hall')).toEqual({ niger: 3, aeru: 1, staph: 1 });
    expect(count('cave_lair')).toEqual({ plug: 1 });
    expect(count('tymp_hall')).toEqual({ me_pneumo: 2, me_hflu: 1, me_morax: 2, effusion: 3 });
    expect(count('tymp_upper')).toEqual({ me_hflu: 1 });
    expect(count('tymp_attic')).toEqual({ pearl: 3 }); // v0.4.3
    expect(count('attic_deep')).toEqual({ pearl: 4 }); // v0.4.4
    expect(count('attic_nook')).toEqual({ pearl: 2 });
    expect(count('pearl_lair')).toEqual({ pearlking: 1 });
    expect(count('hill_base')).toEqual({ hill_staph: 2, hill_aeru: 1 }); // v0.4.5
    expect(count('hill_slope')).toEqual({ hill_staph: 2, hill_aeru: 2 });
    expect(count('hill_top')).toEqual({ hill_staph: 1, hill_aeru: 1 });
    expect(count('tube_bony')).toEqual({ np_pneumo: 2, np_hflu: 1 }); // v0.5.0
    expect(count('tube_cart')).toEqual({ np_morax: 1, et_mucus: 2, np_staph: 1 });
  });

  it('再出現までの時間 ＝ 基本時間 × ステージの倍率', () => {
    const zone = (id: string) => SPAWN_ZONES.find((z) => z.id === id)!;
    expect(respawnSeconds(ENEMIES.hflu.respawnSec, zone('cart_outer'))).toBeCloseTo(15);
    expect(respawnSeconds(ENEMIES.hoteri.respawnSec, zone('cart_inner'))).toBeCloseTo(20);
    expect(respawnSeconds(ENEMIES.pneumo.respawnSec, zone('bony_near'))).toBeCloseTo(22.5);
    expect(respawnSeconds(ENEMIES.morax.respawnSec, zone('bony_deep'))).toBeCloseTo(22.5);
    // エリアで基本時間を上書きできる（v0.1.5 の鼓膜の門の守りで使っていた仕組み）
    expect(respawnSeconds(ENEMIES.hflu.respawnSec, { ...zone('bony_deep'), baseSec: 60 })).toBeCloseTo(54);
  });

  it('各エリアに再出現の候補があり、組の左右も床で耳垢の上ではない', () => {
    for (const z of SPAWN_ZONES) {
      const c = zoneCandidates(m.tiles, z, isFloor, blocked);
      expect(c.length).toBeGreaterThan(10);
      for (const { tx, ty } of c) {
        for (const x of [tx - 1, tx, tx + 1]) {
          expect(isFloor(m.tiles[ty][x])).toBe(true);
          expect(blocked.has(`${x},${ty}`)).toBe(false);
        }
      }
    }
  });

  it('再出現の位置は主人公から 64px 以上離れる。候補がなければ null', () => {
    const z = SPAWN_ZONES[0];
    const c = zoneCandidates(m.tiles, z, isFloor, blocked);
    const p = c[Math.floor(c.length / 2)];
    const px = p.tx * TILE + 8;
    const py = p.ty * TILE + 8;
    let seed = 1;
    const rnd = () => ((seed = (seed * 16807) % 2147483647) / 2147483647);
    for (let i = 0; i < 200; i++) {
      const at = pickRespawnTile(c, px, py, TILE, rnd)!;
      expect(Math.hypot(at.tx * TILE + 8 - px, at.ty * TILE + 8 - py)).toBeGreaterThanOrEqual(RESPAWN_MIN_DIST);
    }
    expect(pickRespawnTile([{ tx: p.tx, ty: p.ty }], px, py, TILE, rnd)).toBeNull();
  });

  it('大きさに応じた床の広さ（設計レビュー21 B4・B5）', () => {
    expect(footprint(16)).toEqual({ halfW: 1, halfH: 0 }); // v0.1.5 と同じ
    expect(footprint(32)).toEqual({ halfW: 2, halfH: 1 });
    expect(footprint(64)).toEqual({ halfW: 3, halfH: 2 });
    // 32ドットの敵：骨部（幅7タイル）には出せるが、峡部（幅3タイル）には出せない
    const bony = SPAWN_ZONES.find((z) => z.id === 'bony_deep')!;
    const big = zoneCandidates(m.tiles, bony, isFloor, blocked, 32);
    expect(big.length).toBeGreaterThan(0);
    expect(big.length).toBeLessThan(zoneCandidates(m.tiles, bony, isFloor, blocked).length);
    for (const { tx, ty } of big) {
      for (let y = ty - 1; y <= ty + 1; y++) for (let x = tx - 2; x <= tx + 2; x++) expect(isFloor(m.tiles[y][x])).toBe(true);
    }
    const isthmus = { id: 'test', label: '峡部', stage: 'cart' as const, top: 74, bottom: 79 };
    expect(zoneCandidates(m.tiles, isthmus, isFloor, new Set(), 32)).toEqual([]);
  });
});
