// 副鼻腔（v0.6.2：設計レビュー98 §3）
import { describe, expect, it } from 'vitest';
import { areaAtRow } from '../src/data/areas';
import { buildMap, inNoCarveZone, OMC, regionAtRow, SINUS, T, WALKABLE } from '../src/data/map';
import { ENEMIES } from '../src/data/gameData';

const m = buildMap();
const walk = (x: number, y: number) => WALKABLE.has(m.tiles[y]?.[x] ?? -1);
function reach(sx: number, sy: number, blocked = new Set<string>()): Set<string> {
  const seen = new Set<string>([`${sx},${sy}`]);
  const q: [number, number][] = [[sx, sy]];
  while (q.length) {
    const [x, y] = q.shift()!;
    for (const [dx, dy] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) {
      const k = `${x + dx},${y + dy}`;
      if (!seen.has(k) && !blocked.has(k) && walk(x + dx, y + dy)) {
        seen.add(k);
        q.push([x + dx, y + dy]);
      }
    }
  }
  return seen;
}
const septa = new Set<string>();
for (const sp of SINUS.septa) for (const dx of [0, 1]) septa.add(`${sp.tx + dx},${sp.ty}`);

describe('副鼻腔の地図', () => {
  it('行520〜575：分かれ道と迷路・前頭洞（床が下へ流れる）・蝶形骨洞', () => {
    expect(regionAtRow(525).id).toBe('sinus');
    expect(regionAtRow(555).id).toBe('frontal');
    expect(regionAtRow(555).canal).toBe(true);
    expect(regionAtRow(570).id).toBe('sphenoid');
    expect([525, 540, 555, 570].map((r) => areaAtRow(r).id)).toEqual(['sinus_hub', 'ethmoid', 'frontal', 'sphenoid']);
  });

  it('仕切りを崩さなくても、分かれ道から前頭洞・蝶形骨洞への扉まで歩いて行ける', () => {
    const r = reach(SINUS.hubArrive.tx, SINUS.hubArrive.ty, septa);
    for (const t of [SINUS.frontalDoor, SINUS.sphenoDoor, SINUS.hubBack, SINUS.frontalReturn, SINUS.sphenoReturn]) expect(r.has(`${t.tx},${t.ty}`), `${t.tx},${t.ty}`).toBe(true);
    // 前頭洞・蝶形骨洞・共通の出口の前へは歩いてはつながらない（扉で行く）
    expect(r.has(`${SINUS.frontalArrive.tx},${SINUS.frontalArrive.ty}`)).toBe(false);
    expect(r.has(`${SINUS.sphenoArrive.tx},${SINUS.sphenoArrive.ty}`)).toBe(false);
    expect(r.has(`${OMC.arrive.tx},${OMC.arrive.ty}`)).toBe(false);
  });

  it('崩せる仕切りは近道：崩すと、遠回りせずに下の部屋へ抜けられる', () => {
    for (const sp of SINUS.septa) {
      expect(walk(sp.tx, sp.ty)).toBe(true);
      expect(walk(sp.tx, sp.ty - 1)).toBe(true); // 上の部屋
      expect(walk(sp.tx, sp.ty + 1)).toBe(true); // 下の部屋
    }
  });

  it('紙の板（左の外壁）は壁。前頭洞の箱・着く場所・戻りは床の上', () => {
    for (let y = 531; y <= 548; y++) expect(m.tiles[y][SINUS.paperX]).not.toBe(T.SKIN_FLOOR);
    const fr = reach(SINUS.frontalArrive.tx, SINUS.frontalArrive.ty);
    expect(fr.has(`${SINUS.frontalChest.tx},${SINUS.frontalChest.ty}`)).toBe(true);
    expect(fr.has(`${SINUS.frontalBack.tx},${SINUS.frontalBack.ty}`)).toBe(true);
    const sp = reach(SINUS.sphenoArrive.tx, SINUS.sphenoArrive.ty);
    expect(sp.has(`${SINUS.sphenoBack.tx},${SINUS.sphenoBack.ty}`)).toBe(true);
    expect(m.tiles[SINUS.pituitaryDoor.ty][SINUS.pituitaryDoor.tx]).toBe(T.SKIN_WALL);
    expect(m.tiles[SINUS.maxDoor.ty][SINUS.maxDoor.tx]).toBe(T.SKIN_FLOOR); // v0.6.3：上顎洞への扉は開いた（v0.6.2 は壁）
  });

  it('着く場所は出口から離れている', () => {
    const d = (a: { tx: number; ty: number }, b: { tx: number; ty: number }) => Math.hypot(a.tx - b.tx, a.ty - b.ty) * 16;
    expect(d(SINUS.hubArrive, SINUS.hubBack)).toBeGreaterThan(9);
    expect(d(SINUS.frontalArrive, SINUS.frontalBack)).toBeGreaterThan(9);
    expect(d(SINUS.sphenoArrive, SINUS.sphenoBack)).toBeGreaterThan(9);
    expect(d(SINUS.frontalReturn, SINUS.frontalDoor)).toBeGreaterThan(9);
    expect(d(SINUS.sphenoReturn, SINUS.sphenoDoor)).toBeGreaterThan(9);
    expect(d(SINUS.omcArrive, { tx: OMC.exit.tx, ty: OMC.exit.ty + 1 })).toBeGreaterThan(10);
  });
});

describe('削る処置が使えない場所（蝶形骨洞の壁のふくらみ）', () => {
  it('ふくらみの近くでは使えず、部屋の真ん中では使える', () => {
    const [opt, ica] = SINUS.noCarve;
    expect(inNoCarveZone(opt.x, opt.y + 20)).toBe('optic');
    expect(inNoCarveZone(ica.x - 20, ica.y)).toBe('ica');
    expect(inNoCarveZone(10 * 16 + 8, 570 * 16)).toBeNull();
    expect(inNoCarveZone(SINUS.sphenoArrive.tx * 16 + 8, SINUS.sphenoArrive.ty * 16 + 8)).toBeNull();
  });
  it('カビの胞子は台帳の項目（真菌の塊）を持つ', () => {
    expect(ENEMIES.spore.medicalIds).toEqual(['MED-RHI-05']);
  });
});
