// 再建と第2章のクリア（v0.4.6：設計レビュー84 SS3〜SS5）
import { describe, expect, it } from 'vitest';
import { BRIDGE_ORDER, bridgeChoices, canCloseFlap, CLEAR_REWARD, isRightPart } from '../src/systems/reconstruction';
import { ATTIC, buildMap, TYMP, WALKABLE } from '../src/data/map';

describe('伝音の架け橋（SS4）', () => {
  it('鼓膜の側から ツチ骨 → キヌタ骨 → アブミ骨（台帳 MED-ME-03）', () => {
    expect([...BRIDGE_ORDER]).toEqual(['ツチ骨', 'キヌタ骨', 'アブミ骨']);
  });

  it('どの問いでも3つの部品が全部選べて、正解の位置は問いごとに変わる', () => {
    const pos: number[] = [];
    for (let step = 0; step < 3; step++) {
      const c = bridgeChoices(step);
      expect([...c].sort()).toEqual([...BRIDGE_ORDER].sort());
      pos.push(c.indexOf(BRIDGE_ORDER[step]));
    }
    expect(new Set(pos).size).toBeGreaterThan(1);
  });

  it('正解だけが正しい', () => {
    expect(isRightPart(0, 'ツチ骨')).toBe(true);
    expect(isRightPart(0, 'アブミ骨')).toBe(false);
    expect(isRightPart(2, 'アブミ骨')).toBe(true);
    expect(isRightPart(1, 'ツチ骨')).toBe(false);
  });
});

describe('皮弁を戻す条件とごほうび（SS3・SS5）', () => {
  it('上鼓室の壁と架け橋の両方が済むまで、皮弁は戻せない', () => {
    expect(canCloseFlap({})).toBe(false);
    expect(canCloseFlap({ atticRebuilt: true })).toBe(false);
    expect(canCloseFlap({ bridgeRebuilt: true })).toBe(false);
    expect(canCloseFlap({ atticRebuilt: true, bridgeRebuilt: true })).toBe(true);
  });

  it('ごほうび（仮）', () => {
    expect(CLEAR_REWARD).toEqual({ title: '右耳の執刀医', money: 1000, exp: 3000 });
  });

  it('架け橋の台（橋のたもとの右）と、上鼓室の門の鼓室側は床の上', () => {
    const m = buildMap();
    const walk = (x: number, y: number) => WALKABLE.has(m.tiles[y]?.[x] ?? -1);
    expect(walk(TYMP.bridge[1] + 1, TYMP.hallTop)).toBe(true);
    for (const x of ATTIC.gate.xs) expect(walk(x, ATTIC.gate.row + 1)).toBe(true);
  });
});
