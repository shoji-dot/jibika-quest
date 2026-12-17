// クリア後の門（v0.9.3：設計レビュー130）
import { describe, expect, it } from 'vitest';
import { areaAtRow } from '../src/data/areas';
import { buildMap, LARYNX, NECK_GATE, TYMP_SIGNS, WALKABLE } from '../src/data/map';

const m = buildMap();
const walk = (x: number, y: number) => WALKABLE.has(m.tiles[y]?.[x] ?? -1);

describe('クリア後の門', () => {
  it('頸の門は下咽頭の広間の西の壁。手前のマスは床で、門そのものは壁（くぐれない）', () => {
    const { door, stand } = NECK_GATE;
    expect(areaAtRow(door.ty).id).toBe('hypo_hall');
    expect(walk(door.tx, door.ty)).toBe(false);
    expect(walk(stand.tx, stand.ty)).toBe(true);
    expect(stand.tx).toBe(LARYNX.hall.x0);
    expect(stand.ty).toBeGreaterThanOrEqual(LARYNX.hall.top);
    expect(stand.ty).toBeLessThan(LARYNX.hall.foldTop);
  });

  it('頸の門は看板の配列に入れない（クリア前は出さない）。台帳にある事実だけを書く', () => {
    expect(TYMP_SIGNS.some((s) => s.tx === NECK_GATE.stand.tx && s.ty === NECK_GATE.stand.ty)).toBe(false);
    expect(NECK_GATE.text).toContain('第6頸椎');
    expect(NECK_GATE.text).toContain('準備中');
  });

  it('脳の門は鼓室天蓋の看板（もとからある）', () => {
    const tg = TYMP_SIGNS.find((s) => s.id === 'tegmen')!;
    expect(tg.text).toContain('中頭蓋窩');
    expect(walk(tg.tx, tg.ty)).toBe(true);
  });
});
