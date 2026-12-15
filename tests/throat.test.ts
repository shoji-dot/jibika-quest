// 第3部 第6章 中咽頭（v0.7.0：設計レビュー103）・扁桃の裏（v0.7.1：設計レビュー105）
import { describe, expect, it } from 'vitest';
import { areaAtRow } from '../src/data/areas';
import { buildMap, NP, regionAtRow, SPAWN_ZONES, THROAT, TONSIL_BACK, WALKABLE } from '../src/data/map';
import { ABSCESS, abscessWaveHits, canSummonChain, CH6_CLEAR_REWARD, inHotFloor, isHot, waveRadius } from '../src/systems/abscess';
import { ENEMIES } from '../src/data/gameData';
import { darknessAtRow } from '../src/systems/lighting';
import { footprint } from '../src/systems/spawning';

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

describe('中咽頭の地図', () => {
  it('行600〜619は口峡の広間、620〜639は左の扁桃の森、640〜659は右の扁桃の森。暗さ', () => {
    expect(regionAtRow(610).id).toBe('oro');
    expect(regionAtRow(630).id).toBe('tonsil_l');
    expect(regionAtRow(650).id).toBe('tonsil_r');
    expect(areaAtRow(610).id).toBe('oro_hub');
    expect(darknessAtRow(610)).toBe(0.3);
    expect(darknessAtRow(630)).toBe(0.4);
  });

  it('広場の下の門のそば・戻る場所は、広場の床で歩いて行ける。門とは十分に離れている', () => {
    const r = reach(NP.plazaDoor.tx, NP.plazaDoor.ty + 1);
    expect(has(r, THROAT.plazaGate)).toBe(true);
    expect(has(r, THROAT.plazaReturn)).toBe(true);
    expect(Math.hypot(THROAT.plazaReturn.tx - THROAT.plazaGate.tx, THROAT.plazaReturn.ty - THROAT.plazaGate.ty) * 16).toBeGreaterThan(28);
  });

  it('広間：着く場所から、戻る扉・左右の森の入口・下の扉へ歩いて行ける。柱は通れない', () => {
    const r = reach(THROAT.arrive.tx, THROAT.arrive.ty);
    for (const t of [THROAT.back, THROAT.doorL, THROAT.doorR, THROAT.hypoDoor, THROAT.hubFromL, THROAT.hubFromR]) expect(has(r, t)).toBe(true);
    for (const [x, y] of THROAT.pillars) expect(walk(x, y)).toBe(false);
    // 戻ってきた場所は入口から十分に離れている（すぐ入口に戻らない）
    expect(Math.abs(THROAT.hubFromL.tx - THROAT.doorL.tx) * 16).toBeGreaterThan(9);
    expect(Math.abs(THROAT.hubFromR.tx - THROAT.doorR.tx) * 16).toBeGreaterThan(9);
    // 森とは歩いてつながらない（扉の瞬間移動だけ）
    expect(has(r, THROAT.left.arrive)).toBe(false);
  });

  it('左の森：着く場所から戻る扉・箱・陰窩の穴すべてへ行ける。リンパの塊は通れない', () => {
    const f = THROAT.left;
    const r = reach(f.arrive.tx, f.arrive.ty);
    expect(has(r, f.back)).toBe(true);
    expect(has(r, f.chest)).toBe(true);
    for (const [x, y] of f.crypts) expect(r.has(`${x},${y}`)).toBe(true);
    for (const [x, y] of f.lumps) expect(walk(x, y) || walk(x + 1, y + 1)).toBe(false);
  });

  it('右の森：骨の切れ目を通らないと奥（扁桃の裏への扉）へ行けない', () => {
    const f = THROAT.right;
    const r = reach(f.arrive.tx, f.arrive.ty);
    expect(has(r, f.back)).toBe(true);
    expect(has(r, f.backDoor)).toBe(true);
    for (const [x, y] of f.crypts) expect(r.has(`${x},${y}`)).toBe(true);
    // 骨の切れ目は x9〜11 の3マスだけ
    for (let x = 0; x < 20; x++) expect(walk(x, f.boneRow)).toBe(x >= 9 && x <= 11);
    const gap = new Set([9, 10, 11].map((x) => `${x},${f.boneRow}`));
    expect(has(reach(f.arrive.tx, f.arrive.ty, gap), f.backDoor)).toBe(false);
  });

  it('陰窩の穴は壁ぎわの床にある', () => {
    for (const f of [THROAT.left, THROAT.right]) {
      for (const [x, y] of f.crypts) {
        expect(walk(x, y)).toBe(true);
        const nearWall = [[1, 0], [-1, 0], [0, 1], [0, -1]].some(([dx, dy]) => !walk(x + dx, y + dy));
        expect(nearWall).toBe(true);
      }
    }
  });

  it('鎖の球菌の配置は森の中で、出現に必要な床の広さがある', () => {
    const chains = m.spawns.filter((s) => s.kind === 'chain');
    expect(chains.length).toBe(7); // v0.7.2：下咽頭・喉頭の3組を足した
    const { halfW, halfH } = footprint(ENEMIES.chain.size);
    for (const c of chains) {
      const z = SPAWN_ZONES[c.zone];
      expect(z.stage).toBe('throat');
      expect(c.ty).toBeGreaterThanOrEqual(z.top);
      expect(c.ty).toBeLessThanOrEqual(z.bottom);
      for (let y = c.ty - halfH; y <= c.ty + halfH; y++) for (let x = c.tx - halfW; x <= c.tx + halfW; x++) expect(walk(x, y)).toBe(true);
    }
    // 白い粒・刺さった骨・短い鎖は地図の配置に入れない
    expect(m.spawns.some((s) => s.kind === 'grain' || s.kind === 'fishbone' || s.kind === 'chain_s')).toBe(false);
  });
});

describe('中咽頭の敵', () => {
  it('台帳の項目と、再出現しない敵', () => {
    expect(ENEMIES.grain.medicalIds).toEqual(['MED-TON-03']);
    expect(ENEMIES.chain.medicalIds).toEqual(['MED-TON-04']);
    expect(ENEMIES.fishbone.medicalIds).toEqual(['MED-FB-01']);
    expect(ENEMIES.fishbone.fishbone).toBe(true);
    expect(ENEMIES.fishbone.speed).toBe(0);
    expect(ENEMIES.grain.respawnSec).toBe(0);
    expect(ENEMIES.chain_s.respawnSec).toBe(0);
    // 刺さった骨は器具の得意・不得意を付けない
    expect(ENEMIES.fishbone.weak).toEqual({ blade: 1, suction: 1 });
  });
});

// 扁桃の裏とボス「膿の袋」（v0.7.1：設計レビュー105）

describe('扁桃の裏の地図', () => {
  it('行660〜679は扁桃の裏。着く場所から戻る扉・膿の袋の場所へ行ける。右の森とは歩いてつながらない', () => {
    expect(regionAtRow(670).id).toBe('tonsil_back');
    expect(areaAtRow(670).id).toBe('tonsil_back');
    expect(darknessAtRow(670)).toBe(0.45);
    const r = reach(TONSIL_BACK.arrive.tx, TONSIL_BACK.arrive.ty);
    expect(has(r, TONSIL_BACK.back)).toBe(true);
    expect(has(r, TONSIL_BACK.core)).toBe(true);
    expect(has(r, THROAT.right.backDoor)).toBe(false);
    // 右の森に戻る場所は骨の奥の床で、扉から十分に離れている
    expect(has(reach(THROAT.right.backDoor.tx, THROAT.right.backDoor.ty), TONSIL_BACK.forestReturn)).toBe(true);
    expect(Math.abs(TONSIL_BACK.forestReturn.ty - THROAT.right.backDoor.ty) * 16).toBeGreaterThan(9);
    expect(Math.abs(TONSIL_BACK.arrive.ty - TONSIL_BACK.back.ty) * 16).toBeGreaterThan(9);
  });

  it('波が広がり終える半径より外に、立てる床がある（波をよけられる）', () => {
    const cx = TONSIL_BACK.core.tx * 16 + 8;
    const cy = TONSIL_BACK.core.ty * 16 + 14;
    const r = reach(TONSIL_BACK.arrive.tx, TONSIL_BACK.arrive.ty);
    const outside = [...r].some((k) => {
      const [x, y] = k.split(',').map(Number);
      return y >= TONSIL_BACK.roomTop && Math.hypot(x * 16 + 8 - cx, y * 16 + 8 - cy) > ABSCESS.waveMaxR + 8;
    });
    expect(outside).toBe(true);
  });
});

describe('膿の袋の仕掛け', () => {
  it('波：1.2秒で半径0→140px。過ぎたら消える。輪の幅12pxに重なると当たる', () => {
    expect(waveRadius(0)).toBe(0);
    expect(waveRadius(0.6)).toBeCloseTo(70);
    expect(waveRadius(1.2)).toBeCloseTo(140);
    expect(waveRadius(1.3)).toBeNull();
    expect(waveRadius(-0.1)).toBeNull();
    expect(abscessWaveHits(70, 70)).toBe(true);
    expect(abscessWaveHits(76, 70)).toBe(true);
    expect(abscessWaveHits(77, 70)).toBe(false);
    expect(abscessWaveHits(40, 70)).toBe(false);
  });

  it('熱い床：体力が半分を切ったあと、半径56pxの中', () => {
    expect(isHot(ABSCESS.hp * 0.5, ABSCESS.hp)).toBe(false);
    expect(isHot(ABSCESS.hp * 0.49, ABSCESS.hp)).toBe(true);
    expect(isHot(0, ABSCESS.hp)).toBe(false);
    expect(inHotFloor(56)).toBe(true);
    expect(inHotFloor(57)).toBe(false);
  });

  it('鎖の球菌は同時に3つまで。敵の決まり・ご褒美', () => {
    expect(canSummonChain(2)).toBe(true);
    expect(canSummonChain(3)).toBe(false);
    expect(ENEMIES.abscess.abscess).toBe(true);
    expect(ENEMIES.abscess.speed).toBe(0);
    expect(ENEMIES.abscess.medicalIds).toEqual(['MED-TON-05']);
    expect(ENEMIES.abscess.weak).toEqual({ blade: 1, suction: 1 });
    expect(m.spawns.some((s) => s.kind === 'abscess')).toBe(false);
    expect(CH6_CLEAR_REWARD.title).toBe('扁桃の守り人');
  });
});
