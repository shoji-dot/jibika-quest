// 第7章 下咽頭・喉頭（v0.7.2：設計レビュー107）・声帯の間（v0.7.3：設計レビュー109）
import { describe, expect, it } from 'vitest';
import { areaAtRow } from '../src/data/areas';
import { buildMap, FOLDS, LARYNX, regionAtRow, THROAT, WALKABLE } from '../src/data/map';
import { ENEMIES } from '../src/data/gameData';
import { inPellet, NODULES, onVoiceLine, PART3_CLEAR_REWARD, reviveHp, shouldRevive } from '../src/systems/nodules';
import { darknessAtRow } from '../src/systems/lighting';
import { GLOTTIS, glottisPhase, pushToward, SWALLOW, swallowPhase } from '../src/systems/larynx';

const m = buildMap();
const walk = (x: number, y: number) => WALKABLE.has(m.tiles[y]?.[x] ?? -1);
function reach(sx: number, sy: number, block: Set<string> = new Set()): Set<string> {
  const seen = new Set<string>([`${sx},${sy}`]);
  const q: [number, number][] = [[sx, sy]];
  while (q.length) {
    const [x, y] = q.shift()!;
    for (const [dx, dy] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) {
      const k = `${x + dx},${y + dy}`;
      if (!seen.has(k) && !block.has(k) && walk(x + dx, y + dy)) {
        seen.add(k);
        q.push([x + dx, y + dy]);
      }
    }
  }
  return seen;
}
const has = (r: Set<string>, t: { tx: number; ty: number }) => r.has(`${t.tx},${t.ty}`);
const h = LARYNX.hall;
const v = LARYNX.vest;

describe('下咽頭・喉頭の地図', () => {
  it('行680〜699は下咽頭、700〜719は喉頭。暗さ', () => {
    expect(regionAtRow(690).id).toBe('hypo');
    expect(regionAtRow(710).id).toBe('larynx');
    expect(areaAtRow(690).id).toBe('hypo_hall');
    expect(areaAtRow(710).id).toBe('larynx_vest');
    expect(darknessAtRow(690)).toBe(0.35);
    expect(darknessAtRow(710)).toBe(0.4);
  });

  it('口峡の広間に戻る場所は、下の扉から歩いて行け、十分に離れている', () => {
    const r = reach(THROAT.arrive.tx, THROAT.arrive.ty);
    expect(has(r, LARYNX.hubReturn)).toBe(true);
    expect(Math.abs(LARYNX.hubReturn.ty - THROAT.hypoDoor.ty) * 16).toBeGreaterThan(9);
  });

  it('広間：着く場所から、戻る扉・喉頭蓋の扉・左右のくぼみの食道の口と箱へ行ける', () => {
    const r = reach(h.arrive.tx, h.arrive.ty);
    for (const t of [h.back, h.door, h.fromVest]) expect(has(r, t)).toBe(true);
    for (const pk of LARYNX.pockets) {
      expect(has(r, pk.mouth)).toBe(true);
      expect(has(r, pk.chest)).toBe(true);
    }
    // 喉頭の前庭とは歩いてつながらない（扉の瞬間移動だけ）
    expect(has(r, v.arrive)).toBe(false);
    expect(Math.abs(h.fromVest.ty - h.door.ty) * 16).toBeGreaterThan(10);
  });

  it('くぼみは、披裂喉頭蓋ひだ（壁）で広間と分かれ、上の口だけでつながる', () => {
    for (let y = h.foldTop; y <= h.bottom; y++) {
      expect(walk(h.x0, y)).toBe(false);
      expect(walk(h.x1, y)).toBe(false);
    }
    expect(walk(h.x0, h.foldTop - 1)).toBe(true);
    expect(walk(h.x1, h.foldTop - 1)).toBe(true);
  });

  it('前庭：着く場所から戻る扉・声門へ行ける。声門を通らないと声門の下（箱）へ行けない', () => {
    const r = reach(v.arrive.tx, v.arrive.ty);
    expect(has(r, v.back)).toBe(true);
    expect(has(r, v.pushBack)).toBe(true);
    expect(has(r, v.chest)).toBe(true);
    for (let x = 0; x < 20; x++) expect(walk(x, v.glottisRow)).toBe(x >= v.glottisX0 && x <= v.glottisX1);
    const gate = new Set(Array.from({ length: v.glottisX1 - v.glottisX0 + 1 }, (_, i) => `${v.glottisX0 + i},${v.glottisRow}`));
    expect(has(reach(v.arrive.tx, v.arrive.ty, gate), v.chest)).toBe(false);
    for (const [x, y] of v.falseFolds) expect(walk(x, y)).toBe(false);
  });
});

describe('飲みこみの波・声門の扉', () => {
  it('波：静か6.5秒 → 前触れ1秒 → 波2.5秒（10秒ごと）', () => {
    expect(swallowPhase(0)).toBe('idle');
    expect(swallowPhase(6.4)).toBe('idle');
    expect(swallowPhase(6.6)).toBe('warn');
    expect(swallowPhase(7.6)).toBe('active');
    expect(swallowPhase(9.9)).toBe('active');
    expect(swallowPhase(10.1)).toBe('idle');
    expect(SWALLOW.every).toBe(10);
  });

  it('声門：開く3秒 → 前触れ0.5秒 → 閉じる2秒（5.5秒ごと）', () => {
    expect(glottisPhase(0)).toBe('open');
    expect(glottisPhase(2.9)).toBe('open');
    expect(glottisPhase(3.2)).toBe('warn');
    expect(glottisPhase(3.6)).toBe('closed');
    expect(glottisPhase(5.4)).toBe('closed');
    expect(glottisPhase(5.6)).toBe('open');
    expect(GLOTTIS.open + GLOTTIS.warn + GLOTTIS.closed).toBe(5.5);
  });

  it('床が押す向きは、食道の口の方。重なっていれば0', () => {
    const a = pushToward(0, 0, 30, 40, 70);
    expect(a.vx).toBeCloseTo(42);
    expect(a.vy).toBeCloseTo(56);
    expect(pushToward(5, 5, 5, 5, 70)).toEqual({ vx: 0, vy: 0 });
  });
});

describe('声帯の間', () => {
  it('行720〜739は声帯。声門の下の扉から入り、部屋の中のどこへも行ける。声門の下とは歩いてつながらない', () => {
    expect(regionAtRow(730).id).toBe('folds');
    expect(areaAtRow(730).id).toBe('folds_room');
    expect(darknessAtRow(730)).toBe(0.4);
    // 扉は声門の下の床から行ける。戻る場所は扉から離れている
    const sub = reach(v.chest.tx, v.chest.ty);
    expect(has(sub, FOLDS.door)).toBe(true);
    expect(has(sub, FOLDS.subReturn)).toBe(true);
    expect(Math.abs(FOLDS.subReturn.ty - FOLDS.door.ty) * 16).toBeGreaterThan(9);
    const r = reach(FOLDS.arrive.tx, FOLDS.arrive.ty);
    expect(has(r, FOLDS.back)).toBe(true);
    expect(has(r, FOLDS.left)).toBe(true);
    expect(has(r, FOLDS.right)).toBe(true);
    expect(has(r, FOLDS.door)).toBe(false);
    expect(Math.abs(FOLDS.arrive.ty - FOLDS.back.ty) * 16).toBeGreaterThan(9);
    // こぶは向かい合う（同じ行の左右）
    expect(FOLDS.left.ty).toBe(FOLDS.right.ty);
    // 声の線をよけられる床が、線の上にも下にもある
    const lineY = FOLDS.left.ty * 16 + 8;
    const ys = [...r].map((k) => Number(k.split(',')[1]) * 16 + 8);
    expect(ys.some((y) => y < lineY - NODULES.beamHalf - 8)).toBe(true);
    expect(ys.some((y) => y > lineY + NODULES.beamHalf + 8)).toBe(true);
  });

  it('声の線：上下34px以内で当たる（刃が届く所に立っていても当たる）', () => {
    expect(onVoiceLine(100, 100)).toBe(true);
    expect(onVoiceLine(134, 100)).toBe(true);
    expect(onVoiceLine(135, 100)).toBe(false);
    expect(onVoiceLine(65, 100)).toBe(false);
  });

  it('声のつぶて：輪の半径20pxの中で当たる', () => {
    expect(inPellet(0, 0, 20, 0)).toBe(true);
    expect(inPellet(0, 0, 21, 0)).toBe(false);
    expect(NODULES.pelletWindup).toBeLessThan(NODULES.pelletEvery);
  });

  it('向かい合う：片方を倒して8秒たっても、もう片方が残っていれば、体力半分で戻る', () => {
    expect(shouldRevive(10, 17.9, true)).toBe(false);
    expect(shouldRevive(10, 18, true)).toBe(true);
    expect(shouldRevive(10, 30, false)).toBe(false);
    expect(reviveHp()).toBe(NODULES.hp / 2);
  });

  it('敵の決まり・ご褒美', () => {
    expect(ENEMIES.nodule.nodule).toBe(true);
    expect(ENEMIES.nodule.speed).toBe(0);
    expect(ENEMIES.nodule.medicalIds).toEqual(['MED-LAR-03']);
    expect(ENEMIES.nodule.weak).toEqual({ blade: 1, suction: 1 });
    expect(m.spawns.some((s) => s.kind === 'nodule')).toBe(false);
    expect(PART3_CLEAR_REWARD.title).toBe('咽喉の達人');
  });
});
