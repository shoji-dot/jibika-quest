// 終章 蝸牛「渦巻の塔」・ラスボス「内リンパ水腫」・エンディング（v0.9.2：設計レビュー128）
import { describe, expect, it } from 'vitest';
import { areaAtRow } from '../src/data/areas';
import { buildMap, INNER, MAP_H, regionAtRow, SPAWN_ZONES, TYMP_SIGNS, WALKABLE } from '../src/data/map';
import { ENEMIES } from '../src/data/gameData';
import {
  APEX, COCHLEA, cycleSec, dryRadius, fillSecFor, FLOORS, HYDROPS, hydropsDamage, hydropsPhase, hydropsScale,
  hydropsWaveHits, hydropsWaveRadius, inApexTile, inTowerTile, waveGapAngle,
} from '../src/systems/cochlea';
import { recapLines } from '../src/ui/ending';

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

describe('渦巻の塔の地図', () => {
  it('蝸牛は行1049まで（v0.10.0 でその下に左耳）。場所・エリア', () => {
    expect(MAP_H).toBeGreaterThanOrEqual(1050);
    expect(regionAtRow(1000).id).toBe('cochlea');
    expect(regionAtRow(1040).id).toBe('apex');
    expect(areaAtRow(1010).id).toBe('cochlea_room');
    expect(areaAtRow(1040).id).toBe('apex_room');
  });

  it('5つの階（2回転半＝1つの階が半回転）。上の階ほど短い。上り口は上と下の両方の階に入る', () => {
    expect(FLOORS.length).toBe(5);
    for (let i = 1; i < FLOORS.length; i++) {
      expect(FLOORS[i].y1).toBeLessThan(FLOORS[i - 1].y0);
      expect(FLOORS[i].x1 - FLOORS[i].x0).toBeLessThan(FLOORS[i - 1].x1 - FLOORS[i - 1].x0);
    }
    for (let i = 0; i < FLOORS.length - 1; i++) {
      const lo = FLOORS[i];
      const hi = FLOORS[i + 1];
      for (const x of [lo.up.x0, lo.up.x1]) {
        expect(x).toBeGreaterThanOrEqual(Math.max(lo.x0, hi.x0));
        expect(x).toBeLessThanOrEqual(Math.min(lo.x1, hi.x1));
      }
      expect(lo.up.x1 - lo.up.x0).toBe(1); // 2マス幅
    }
    // 上り口は東と西に交互
    expect(FLOORS[0].up.x0).toBeGreaterThan(10);
    expect(FLOORS[1].up.x0).toBeLessThan(10);
  });

  it('下の入口から、すべての階・すべての鈴・てっぺんの扉まで歩いて行ける。階どうしは上り口でしかつながらない', () => {
    const r = reach(COCHLEA.arrive.tx, COCHLEA.arrive.ty);
    expect(has(r, COCHLEA.entry)).toBe(true);
    expect(has(r, COCHLEA.summitDoor)).toBe(true);
    expect(has(r, { tx: COCHLEA.summitDoor.tx, ty: COCHLEA.summitDoor.ty + 1 })).toBe(true);
    for (const f of FLOORS) {
      expect(has(r, f.bell)).toBe(true);
      expect(inTowerTile(f.bell.tx, f.bell.ty)).toBe(true);
    }
    // 1階から2階へ、上り口以外の列ではつながらない
    const f1 = FLOORS[0];
    for (let x = f1.x0; x <= f1.x1; x++) if (x < f1.up.x0 || x > f1.up.x1) expect(walk(x, f1.y0 - 2)).toBe(false);
    // 塔は頂の部屋とはつながっていない（扉で行き来する）
    expect(r.has(`${APEX.cx},${APEX.cy}`)).toBe(false);
  });

  it('入口・てっぺんの扉・頂の扉のくぼみは2行', () => {
    expect(walk(COCHLEA.entry.tx, COCHLEA.entry.ty)).toBe(true);
    expect(walk(COCHLEA.entry.tx, COCHLEA.entry.ty - 1)).toBe(true);
    expect(walk(COCHLEA.summitDoor.tx, COCHLEA.summitDoor.ty + 1)).toBe(true);
    expect(walk(APEX.door.tx, APEX.door.ty)).toBe(true);
    expect(walk(APEX.door.tx, APEX.door.ty + 1)).toBe(true);
    expect(walk(INNER.vest.cochleaDoor.tx, INNER.vest.cochleaDoor.ty + 1)).toBe(true);
    expect(walk(INNER.vest.fromCochlea.tx, INNER.vest.fromCochlea.ty)).toBe(true);
  });

  it('頂の部屋は丸い。扉から部屋のまん中まで歩いて行ける', () => {
    const r = reach(APEX.arrive.tx, APEX.arrive.ty);
    expect(r.has(`${APEX.cx},${APEX.cy}`)).toBe(true);
    expect(has(r, APEX.door)).toBe(true);
    expect(inApexTile(APEX.cx, APEX.cy - APEX.r + 1)).toBe(true);
    expect(inApexTile(2, APEX.y0)).toBe(false); // 角は壁
  });

  it('看板・出現エリア・敵', () => {
    for (const id of ['coch_base', 'coch_back', 'coch_apex', 'coch_summit', 'apex_back']) {
      const sg = TYMP_SIGNS.find((s) => s.id === id)!;
      expect(sg).toBeTruthy();
      expect(walk(sg.tx, sg.ty)).toBe(true);
    }
    const zi = SPAWN_ZONES.findIndex((z) => z.id === 'cochlea');
    expect(zi).toBe(37);
    const sp = m.spawns.filter((s) => s.zone === zi);
    expect(sp.length).toBe(8);
    for (const s of sp) expect(inTowerTile(s.tx, s.ty)).toBe(true);
    expect(ENEMIES.hydrops.hydrops).toBe(true);
    expect(ENEMIES.hydrops.medicalIds).toEqual(['MED-MEN-01']);
  });

  it('鈴の音の高さ：下ほど高い音、上ほど低い音（波の模様も、上ほどゆったり）', () => {
    expect(FLOORS[0].pitch).toContain('高い');
    expect(FLOORS[4].pitch).toContain('低い');
    for (let i = 1; i < FLOORS.length; i++) expect(FLOORS[i].wave).toBeGreaterThan(FLOORS[i - 1].wave);
  });
});

describe('内リンパ水腫', () => {
  it('満ちる → 満ちきる → 引く。体力が減ると満ちるのが速くなる', () => {
    expect(fillSecFor(1)).toBe(7);
    expect(fillSecFor(0.6)).toBe(6);
    expect(fillSecFor(0.3)).toBe(5);
    expect(cycleSec(1)).toBe(14);
    expect(hydropsPhase(0, 1).phase).toBe('fill');
    expect(hydropsPhase(7.5, 1).phase).toBe('full');
    expect(hydropsPhase(10, 1).phase).toBe('ebb');
    expect(hydropsPhase(6.5, 0.3).phase).toBe('full');
  });

  it('乾いた円は満ちるほど小さく、引くと戻る。ボスは満ちるほどふくらむ', () => {
    expect(dryRadius('fill', 0)).toBe(HYDROPS.dryMax);
    expect(dryRadius('fill', 1)).toBe(HYDROPS.dryMin);
    expect(dryRadius('full', 0.5)).toBe(HYDROPS.dryMin);
    expect(dryRadius('ebb', 1)).toBe(HYDROPS.dryMax);
    expect(hydropsScale(HYDROPS.dryMax)).toBe(1);
    expect(hydropsScale(HYDROPS.dryMin)).toBe(HYDROPS.scaleMax);
    expect(HYDROPS.dryMax).toBe(APEX.r * 16);
  });

  it('ダメージ：引く間だけそのまま、満ちている間は0.5倍', () => {
    expect(hydropsDamage(1000, 'ebb')).toBe(1000);
    expect(hydropsDamage(1000, 'fill')).toBe(500);
    expect(hydropsDamage(1000, 'full')).toBe(500);
    expect(hydropsDamage(1, 'full')).toBe(1);
  });

  it('発作の波：輪に重なると当たるが、切れ目（60°）に立てばよけられる。切れ目の向きは毎回変わる', () => {
    const r = hydropsWaveRadius(HYDROPS.waveGrow / 2);
    expect(r).toBeGreaterThan(HYDROPS.waveR0);
    expect(hydropsWaveRadius(99)).toBe(HYDROPS.dryMax);
    const gap = 1.0;
    expect(hydropsWaveHits(r, gap, r, gap)).toBe(false); // 切れ目のまん中
    expect(hydropsWaveHits(r, gap + Math.PI, r, gap)).toBe(true); // 反対側
    expect(hydropsWaveHits(r + 20, gap + Math.PI, r, gap)).toBe(false); // 輪から離れている
    expect(hydropsWaveHits(r, gap + Math.PI * 2 + 0.1, r, gap)).toBe(false); // 角度が1回りしても同じ
    const a = [0, 1, 2, 3].map(waveGapAngle);
    expect(new Set(a.map((x) => x.toFixed(3))).size).toBe(4);
  });
});

describe('エンディング', () => {
  it('ふりかえり：倒したボスのいる部だけ、倒した順に並ぶ', () => {
    const lines = recapLines({ plugDefeated: true, bulgeDefeated: true, hydropsDefeated: true, otolithDefeated: true });
    expect(lines.map((l) => l.part)).toEqual(['第1部 耳', '終章 内耳']);
    expect(lines[1].names).toEqual(['迷い込んだ耳石', '内リンパ水腫']);
    expect(recapLines({})).toEqual([]);
  });
});
