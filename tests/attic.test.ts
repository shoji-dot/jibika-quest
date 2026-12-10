// 上鼓室の壁（v0.4.3：設計レビュー77）
import { describe, expect, it } from 'vitest';
import { ATTIC, buildMap, T, TILE, TYMP, TYMP_SIGNS, WALKABLE } from '../src/data/map';
import { ENEMIES } from '../src/data/gameData';
import { canCarve, carveWall, GATE_WALL_HP, wallStage } from '../src/systems/boneWall';
import { CURETTE_DEF_IGNORE, DRILL_TICKS, inLine, pierceDef, SPELLS, SPELL_IDS } from '../src/systems/magic';
import { EXCHANGES } from '../src/data/materials';

const m = buildMap();
const walk = (x: number, y: number) => WALKABLE.has(m.tiles[y][x]);

describe('上鼓室の地図（PP1）', () => {
  it('上鼓室の部屋（行212〜214、列4〜15）は全部歩ける', () => {
    for (let y = ATTIC.top; y <= ATTIC.bottom; y++) for (let x = ATTIC.left; x <= ATTIC.right; x++) expect(walk(x, y)).toBe(true);
  });
  it('門の通り道（行215の列9〜10）が、上の段（行216）と上鼓室（行214）をつなぐ', () => {
    for (const x of ATTIC.gate.xs) {
      expect(walk(x, ATTIC.gate.row)).toBe(true);
      expect(walk(x, TYMP.upperTop)).toBe(true);
      expect(walk(x, ATTIC.bottom)).toBe(true);
    }
    // 門の通り道の両わきは壁（門のほかに道はない）
    expect(walk(ATTIC.gate.xs[0] - 1, ATTIC.gate.row)).toBe(false);
    expect(walk(ATTIC.gate.xs[1] + 1, ATTIC.gate.row)).toBe(false);
  });
  it('奥の骨の壁の場所（行211）と骨のすき間（行210）は通り道（v0.4.4 から。崩せる骨の壁を上に置く：設計レビュー82 RR1）', () => {
    for (const x of ATTIC.inner.xs) {
      expect(m.tiles[ATTIC.inner.row][x]).toBe(T.BONE_FLOOR);
      expect(m.tiles[ATTIC.inner.row - 1][x]).toBe(T.BONE_FLOOR);
    }
  });
  it('看板は歩ける場所にある', () => {
    for (const s of TYMP_SIGNS) expect(walk(s.tx, s.ty), s.id).toBe(true);
  });
  it('上鼓室の真珠竜の子は3か所（v0.4.4 から奥の上鼓室にも出る）', () => {
    const ps = m.spawns.filter((s) => s.kind === 'pearl' && s.ty < 250);
    expect(ps.length).toBe(3);
    for (const s of ps) {
      expect(s.ty).toBeGreaterThanOrEqual(ATTIC.top);
      expect(s.ty).toBeLessThanOrEqual(ATTIC.bottom);
      expect(ATTIC.gate.xs as readonly number[]).not.toContain(s.tx); // 門の通り道の真上は避ける
    }
    expect(TILE).toBe(16);
  });
});

describe('骨の壁（PP2）', () => {
  it('削れるのは鋭匙とドリルだけ', () => {
    expect(canCarve('curette')).toBe(true);
    expect(canCarve('drill')).toBe(true);
    expect(canCarve('incision')).toBe(false);
    expect(canCarve('cautery')).toBe(false);
    expect(carveWall(10, 'incision')).toBe(10);
  });
  it('鋭匙だけなら8回、ドリルだけなら4回で崩れる（耐久24）', () => {
    let hp = GATE_WALL_HP;
    let n = 0;
    while (hp > 0) { hp = carveWall(hp, 'curette'); n++; }
    expect(n).toBe(8);
    hp = GATE_WALL_HP;
    n = 0;
    while (hp > 0) { for (let i = 0; i < DRILL_TICKS; i++) hp = carveWall(hp, 'drill'); n++; }
    expect(n).toBe(4);
  });
  it('ひびの段階', () => {
    expect(wallStage(24)).toBe(0);
    expect(wallStage(16)).toBe(1);
    expect(wallStage(8)).toBe(2);
    expect(wallStage(1)).toBe(2);
    expect(wallStage(0)).toBe(3);
  });
});

describe('鋭匙・ドリル（PP3）', () => {
  it('魔法は4つ。セットの枠は3つのまま', () => {
    expect(SPELL_IDS).toEqual(['incision', 'cautery', 'curette', 'drill']);
    expect(SPELLS.curette.ledger).toBe('MED-SUR-04');
    expect(SPELLS.drill.ledger).toContain('MED-DRL-01');
  });
  it('鋭匙は防御の半分を無視', () => {
    expect(CURETTE_DEF_IGNORE).toBe(0.5);
    expect(pierceDef(14, CURETTE_DEF_IGNORE)).toBe(7);
    expect(pierceDef(14, 0)).toBe(14);
    expect(pierceDef(14, 2)).toBe(0);
  });
  it('ドリルの帯（長さ72・幅14）の中か', () => {
    expect(inLine(0, 0, 1, 0, 40, 0, 72, 14)).toBe(true);
    expect(inLine(0, 0, 1, 0, 40, 6, 72, 14)).toBe(true);
    expect(inLine(0, 0, 1, 0, 40, 9, 72, 14)).toBe(false);
    expect(inLine(0, 0, 1, 0, 80, 0, 72, 14)).toBe(false);
    expect(inLine(0, 0, 1, 0, -5, 0, 72, 14)).toBe(false);
    expect(inLine(0, 0, 1, 0, 40, 9, 72, 14, 4)).toBe(true); // 大きい敵のはみ出し
    expect(inLine(0, 0, 0, -1, 0, -30, 72, 14)).toBe(true); // 上向き
  });
  it('ドリルの技術書は、濁ったしずく×12＋研究費300で1回だけ', () => {
    const x = EXCHANGES.find((v) => v.id === 'x_tech_drill')!;
    expect(x.cost).toEqual({ mats: { m_drop: 12 }, money: 300 });
    expect(x.gain).toEqual({ kind: 'spell', id: 'drill' });
    expect(x.limit).toBe(1);
  });
});

describe('真珠竜の子（PP4）', () => {
  it('防御が高く、鋭匙で半分になる。絵は32×32', () => {
    const d = ENEMIES.pearl;
    expect(d.def).toBe(14);
    expect(d.def).toBeGreaterThan(ENEMIES.me_morax.def);
    expect(d.art).toBe(32);
    expect(d.medicalIds).toEqual(['MED-CHO-01', 'MED-CHO-03']);
    expect(d.mat?.id).toBe('m_pearl');
  });
});
