// 敵の絵の大きさ（v0.4.2：設計レビュー67 JJ2）
import { describe, expect, it } from 'vitest';
import { artLayout, FEET_BELOW } from '../src/systems/enemyArt';
import { ENEMIES } from '../src/data/gameData';

/** 当たり判定の、基準点からの位置（世界の座標で） */
function bodyFromAnchor(art: number) {
  const L = artLayout(art);
  return { x: L.offX - art / 2, y: L.offY - art * L.originY };
}

describe('敵の絵の大きさ', () => {
  it('16×16 は今までと同じ（基準点は真ん中、判定は (3,5)）', () => {
    expect(artLayout(16)).toEqual({ originY: 0.5, offX: 3, offY: 5, lift: 0 });
    expect(artLayout()).toEqual(artLayout(16));
  });
  it('32×32 は足元をそろえ、判定は (11,21)', () => {
    expect(artLayout(32)).toEqual({ originY: 0.75, offX: 11, offY: 21, lift: 16 });
  });
  it('24×24 は判定 (7,13)', () => {
    const L = artLayout(24);
    expect(L.offX).toBe(7);
    expect(L.offY).toBeCloseTo(13);
    expect(L.lift).toBe(8);
  });
  it('どの大きさでも、当たり判定の世界の位置は16×16と同じ（地図の通り方が変わらない）', () => {
    for (const a of [16, 24, 32, 48]) {
      const b = bodyFromAnchor(a);
      expect(b.x).toBeCloseTo(-5);
      expect(b.y).toBeCloseTo(-3);
    }
  });
  it('どの大きさでも、絵の下の縁は基準点から8ドット下', () => {
    for (const a of [16, 24, 32]) expect(a * (1 - artLayout(a).originY)).toBeCloseTo(FEET_BELOW);
  });
  it('普通の敵は主人公（16）以上の大きさ。群れの敵は32、ほかは48（設計レビュー73 NN2）', () => {
    const art = (k: keyof typeof ENEMIES) => ENEMIES[k].art ?? 16;
    for (const k of ['hoteri', 'pneumo', 'morax', 'aeru', 'niger', 'effusion', 'me_pneumo', 'me_morax'] as const) expect(art(k)).toBe(48);
    for (const k of ['hflu', 'staph', 'me_hflu'] as const) expect(art(k)).toBe(32);
    // 戦いに使う大きさ（size）は変えていない
    for (const k of ['hoteri', 'pneumo', 'hflu', 'morax', 'aeru', 'staph', 'niger', 'effusion'] as const) expect(ENEMIES[k].size).toBeUndefined();
  });
});

import { groupGap, groupOffset } from '../src/systems/enemyArt';
describe('群れの間隔（v0.4.2.2）', () => {
  it('16→12px（今までと同じ）、24→14px、32→19px、48→19px（上限：レポート74 §4）', () => {
    expect(groupGap(48)).toBe(19);
    expect(groupGap(16)).toBe(12);
    expect(groupGap()).toBe(12);
    expect(groupGap(24)).toBe(14);
    expect(groupGap(32)).toBe(19);
  });
  it('並び方：中心をはさんで左右に、縦は1匹おきに6px', () => {
    expect(groupOffset(0, 2, 32)).toEqual({ dx: -9.5, dy: 0 });
    expect(groupOffset(1, 2, 32)).toEqual({ dx: 9.5, dy: 6 });
    expect(groupOffset(0, 1, 32)).toEqual({ dx: 0, dy: 0 });
  });
});
