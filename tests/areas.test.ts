import { describe, expect, it } from 'vitest';
import { AREAS, areaAtRow, areaCameraY, nearAreaEdge } from '../src/data/areas';
import { ATTIC, buildMap, MAP_H, MAP_W, SPAWN_ZONES, WALKABLE } from '../src/data/map';

// 画面（エリア）の区切り（v0.4.3.1：設計レビュー79 QQ1）
describe('画面（エリア）の区切り', () => {
  it('行0〜249をすきまなく、重ならずに区切る', () => {
    expect(AREAS[0].y0).toBe(0);
    expect(AREAS[AREAS.length - 1].y1).toBe(MAP_H - 1);
    for (let i = 1; i < AREAS.length; i++) expect(AREAS[i].y0).toBe(AREAS[i - 1].y1 + 1);
    expect(new Set(AREAS.map((a) => a.id)).size).toBe(AREAS.length);
  });

  it('集落から鼓膜の間まで、4回の切り替えがある（集落→外耳道1→2→3→鼓膜の間）', () => {
    const ids: string[] = [];
    for (let r = 139; r >= 0; r--) {
      const id = areaAtRow(r).id;
      if (ids[ids.length - 1] !== id) ids.push(id);
    }
    expect(ids).toEqual(['village', 'canal1', 'canal2', 'canal3', 'gate']);
  });

  it('洞窟は3つの画面に分かれる', () => {
    const ids = new Set<string>();
    for (let r = 140; r <= 189; r++) ids.add(areaAtRow(r).id);
    expect([...ids]).toEqual(['cave1', 'cave2', 'cave3']);
  });

  it('上下で隣り合うエリアの境目は、両側とも歩ける行がある（行き来できる）', () => {
    const m = buildMap();
    const walk = (r: number) => m.tiles[r].some((t) => WALKABLE.has(t));
    // 夢回廊はベッドから、鼓室は皮弁の扉から、奥の上鼓室は骨のすき間から、くぼみは小さな穴から入る（地図の上でつながっていない境目は除く）
    const linked = ['gate|canal3', 'canal3|canal2', 'canal2|canal1', 'canal1|village', 'cave1|cave2', 'cave2|cave3', 'attic|tymp', 'attic_deep|pearl_lair'];
    for (let i = 1; i < AREAS.length; i++) {
      const key = `${AREAS[i - 1].id}|${AREAS[i].id}`;
      if (!linked.includes(key)) continue;
      const r = AREAS[i].y0;
      // 境目の上下の行で、同じ列が歩ける（通り抜けられる）
      const cols = [...Array(MAP_W).keys()].filter((x) => WALKABLE.has(m.tiles[r - 1][x]) && WALKABLE.has(m.tiles[r][x]));
      expect(walk(r - 1) && walk(r), key).toBe(true);
      // 上鼓室の門は骨の壁（崩してから通る）。地図の上は通路として開いている
      expect(cols.length, key).toBeGreaterThan(0);
    }
  });

  it('上鼓室の門の骨の壁（行215）は鼓室の側に入る（鼓室から見える）', () => {
    expect(areaAtRow(ATTIC.gate.row).id).toBe('tymp');
    expect(areaAtRow(ATTIC.top).id).toBe('attic');
    expect(areaAtRow(ATTIC.inner.row).id).toBe('attic');
  });

  it('敵の出現エリア（再出現の範囲）は、どれも1つの画面に収まる', () => {
    for (const z of SPAWN_ZONES) expect(areaAtRow(z.top).id, z.id).toBe(areaAtRow(z.bottom).id);
  });

  it('敵の初期位置は、その出現エリアと同じ画面にある', () => {
    const m = buildMap();
    for (const sp of m.spawns) {
      const z = SPAWN_ZONES[sp.zone];
      if (!z) continue;
      expect(areaAtRow(sp.ty).id, `${sp.kind}@${sp.ty}`).toBe(areaAtRow(z.top).id);
    }
  });

  it('範囲外の行は端のエリア', () => {
    expect(areaAtRow(-3).id).toBe('gate');
    expect(areaAtRow(1049).id).toBe('apex_room'); // v0.9.2：地図のいちばん下は蝸牛の頂。v0.9.1：地図のいちばん下は後半規管。v0.8.2：地図のいちばん下は甲状腺。v0.8.1：地図のいちばん下はワルトン管。v0.8.0：地図のいちばん下は耳下腺。v0.7.3：地図のいちばん下は声帯の間。v0.7.2：地図のいちばん下は喉頭の前庭。v0.7.1：地図のいちばん下は扁桃の裏。v0.7.0：地図のいちばん下は右の扁桃の森。v0.6.3：地図のいちばん下は上顎洞。v0.6.2：地図のいちばん下は蝶形骨洞。v0.6.1：地図のいちばん下は共通の出口の前。v0.6.0 は後鼻孔の前室。：地図のいちばん下は鼻腔の後鼻孔の前室（v0.5.1 は上咽頭の陰のくぼみ）
  });

  it('カメラの縦の範囲：画面より低いエリアは真ん中に置く', () => {
    const gate = AREAS[0];
    const c = areaCameraY(gate, 16, 400);
    expect(c.h).toBe(400);
    expect(c.y + c.h / 2).toBe((gate.y0 * 16 + (gate.y1 + 1) * 16) / 2);
    const canal3 = AREAS[1];
    expect(areaCameraY(canal3, 16, 400)).toEqual({ y: 160, h: 640 });
  });

  it('境のそば（上下16px以内）だけを「境のそば」とする。地図の上端・下端は数えない（v0.4.3.2）', () => {
    expect(nearAreaEdge(80 * 16, 16, 16)).toBe(true); // 外耳道1と2の境
    expect(nearAreaEdge(80 * 16 - 16, 16, 16)).toBe(true);
    expect(nearAreaEdge(80 * 16 + 16, 16, 16)).toBe(true);
    expect(nearAreaEdge(80 * 16 + 17, 16, 16)).toBe(false);
    expect(nearAreaEdge(90 * 16, 16, 16)).toBe(false);
    expect(nearAreaEdge(0, 16, 16)).toBe(false); // 地図の上端
    expect(nearAreaEdge(MAP_H * 16, 16, 16)).toBe(false); // 地図の下端
    // 境の余裕（4px）より広く止めるので、立ち止まっても流れで境を越えない
    expect(nearAreaEdge(50 * 16 + 4, 16, 16)).toBe(true);
  });
});
