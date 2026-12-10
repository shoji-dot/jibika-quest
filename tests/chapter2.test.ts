// 第2章「皮弁の扉」・鼓室の広間（v0.4.0：設計レビュー63 HH3・HH4）
import { describe, expect, it } from 'vitest';
import { buildMap, GATE_RETURN, regionAtRow, T, TYMP, TYMP_ARRIVE, TYMP_DOOR, TYMP_SIGNS, WALKABLE } from '../src/data/map';
import { ENEMIES, ITEMS } from '../src/data/gameData';
import { isCompanionKind } from '../src/systems/companions';
import { createNewSave, DEPT_NAMES, migrate } from '../src/systems/save';
import { ITEM_ICON_IDS } from '../src/art/itemIcons';
import { MATERIAL_ICON_IDS } from '../src/art/materialIcons';
import { MATERIALS } from '../src/data/materials';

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

describe('鼓室の広間の地図', () => {
  it('場所は「鼓室の広間」。外耳道から歩いては行けない（皮弁の扉から）', () => {
    expect(regionAtRow(TYMP_ARRIVE.ty).id).toBe('tympanum');
    expect(reach(m.playerStart.tx, m.playerStart.ty).has(`${TYMP_ARRIVE.tx},${TYMP_ARRIVE.ty}`)).toBe(false);
  });
  it('入口・扉・看板・敵の場所はすべて床で、入口からつながっている', () => {
    const r = reach(TYMP_ARRIVE.tx, TYMP_ARRIVE.ty);
    // 奥の上鼓室（行250〜：v0.4.4）は骨のすき間からの瞬間移動でつながるので除く（tests/deepAttic.test.ts で確かめる）
    for (const p of [TYMP_DOOR, ...TYMP_SIGNS.filter((v) => v.ty < 250)]) expect(r.has(`${p.tx},${p.ty}`)).toBe(true);
    for (const sp of m.spawns.filter((s) => s.ty >= 208 && s.ty < 250)) expect(r.has(`${sp.tx},${sp.ty}`)).toBe(true);
  });
  it('上の段へは耳小骨の橋（2列）だけでつながる', () => {
    for (let y = TYMP.chasmTop; y <= TYMP.chasmBottom; y++) {
      for (let x = 0; x < 20; x++) expect(walk(x, y)).toBe((TYMP.bridge as readonly number[]).includes(x));
    }
  });
  it('外耳道へ戻る場所は鼓膜の前の広間の床（門の知らせが出ない行）', () => {
    expect(walk(GATE_RETURN.tx, GATE_RETURN.ty)).toBe(true);
    expect(GATE_RETURN.ty).toBeGreaterThan(7);
    expect(m.tiles[1][10]).toBe(T.TM);
  });
  it('脳神経外科の予告の看板がある（天蓋：台帳 MED-ME-06）', () => {
    const t = TYMP_SIGNS.find((s) => s.id === 'tegmen')!;
    expect(t.text).toContain('中頭蓋窩');
    expect(t.text).toContain('脳神経外科');
  });
});

describe('第2章の敵', () => {
  it('中耳の菌は元の種類として仲間になる。第1章より強い', () => {
    for (const [k, b] of [['me_pneumo', 'pneumo'], ['me_hflu', 'hflu'], ['me_morax', 'morax']] as const) {
      expect(ENEMIES[k].base).toBe(b);
      expect(isCompanionKind(ENEMIES[k].base!)).toBe(true);
      expect(ENEMIES[k].hp).toBeGreaterThan(ENEMIES[b].hp * 3);
      expect(ENEMIES[k].exp).toBeGreaterThan(ENEMIES[b].exp * 2);
      expect(ENEMIES[k].medicalIds).toContain('MED-AOM-02');
    }
  });
  it('滲出のしずくは仲間にならない。素材「濁ったしずく」と絵がある', () => {
    expect(ENEMIES.effusion.base).toBeUndefined();
    expect(isCompanionKind('effusion')).toBe(false);
    expect(MATERIALS[ENEMIES.effusion.mat!.id]).toBeDefined();
    expect(MATERIAL_ICON_IDS).toContain('m_drop');
  });
});

describe('丸刀と診療科', () => {
  it('丸刀は大切な物（使わない）で、絵がある', () => {
    expect(ITEMS.i_maruto.special).toBe('key');
    expect(ITEM_ICON_IDS).toContain('i_maruto');
  });
  it('診療科：新しいセーブは耳鼻咽喉科。古いセーブにも補う', () => {
    const s = createNewSave('t', 'p', new Date(0));
    expect(s.series.dept).toBe('ent');
    expect(s.series.deptHistory).toEqual(['ent']);
    expect(DEPT_NAMES.ent).toBe('耳鼻咽喉科');
    const old = structuredClone(s) as unknown as { series: Record<string, unknown> };
    delete old.series.dept;
    delete old.series.deptHistory;
    const mm = migrate(old);
    expect(mm.series.dept).toBe('ent');
    expect(mm.series.deptHistory).toEqual(['ent']);
  });
});
