// 出現の位置が歩ける床か（v0.4.2.2：レポート68 §3。群れの間隔を広げる前に足したテスト）
import { describe, expect, it } from 'vitest';
import { buildMap, TILE, WALKABLE } from '../src/data/map';
import { ENEMIES } from '../src/data/gameData';
import { ENEMY_BODY, groupOffset } from '../src/systems/enemyArt';

const m = buildMap();

/** 当たり判定（基準点から (−5,−3)、10×9）の四隅がすべて歩ける床か */
function bodyOnFloor(x: number, y: number): boolean {
  const x0 = x - 5, y0 = y - 3, x1 = x0 + ENEMY_BODY.w - 1, y1 = y0 + ENEMY_BODY.h - 1;
  return [[x0, y0], [x1, y0], [x0, y1], [x1, y1]].every(([px, py]) => {
    const t = m.tiles[Math.floor(py / TILE)]?.[Math.floor(px / TILE)];
    return t !== undefined && WALKABLE.has(t);
  });
}

function badSpots(gap?: number): string[] {
  const bad: string[] = [];
  for (const sp of m.spawns) {
    const def = ENEMIES[sp.kind];
    if (def.boss || def.miniBoss) continue; // 大きい敵は判定の形が別（洞窟の主は1体だけ）
    for (let i = 0; i < def.group; i++) {
      const o = groupOffset(i, def.group, def.art, gap);
      const x = sp.tx * TILE + 8 + o.dx, y = sp.ty * TILE + 8 + o.dy;
      if (!bodyOnFloor(x, y)) bad.push(`${sp.kind}@(${sp.tx},${sp.ty})#${i}`);
    }
  }
  return bad;
}

describe('出現の位置', () => {
  it('今までの間隔（12px）で、全部の群れが床の上に出る', () => {
    expect(badSpots(12)).toEqual([]);
  });
  it('新しい間隔（絵の大きさの6割）でも、全部の群れが床の上に出る', () => {
    expect(badSpots()).toEqual([]);
  });
});
