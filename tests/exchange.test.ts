import { describe, expect, it } from 'vitest';
import { BUFF_MAX_SEC, EXCHANGES, MATERIALS, TRADERS, UNSELLABLE } from '../src/data/materials';
import { T } from '../src/data/map';
import { ENEMIES, GEARS, ITEMS } from '../src/data/gameData';
import { addBuff, addMaterial, canRegrow, exchangeBlock, fmtTime, payExchange, tickBuffs } from '../src/systems/exchange';
import { buildMap, ISTHMUS_CERUMEN_ROWS } from '../src/data/map';

const st = () => ({ money: 100, materials: {} as Record<string, number>, exchangeCount: {} as Record<string, number> });
const x = (id: string) => EXCHANGES.find((v) => v.id === id)!;

describe('素材と交換（設計レビュー31）', () => {
  it('素材が足りなければ交換できない、足りれば払える', () => {
    const s = st();
    expect(exchangeBlock(s, x('x_candy'))).toBe('素材が足りない');
    addMaterial(s, 'm_feather', 3);
    expect(exchangeBlock(s, x('x_candy'))).toBeNull();
    payExchange(s, x('x_candy'));
    expect(s.materials.m_feather).toBe(0);
    expect(s.exchangeCount.x_candy).toBe(1);
  });
  it('研究費が足りなければ交換できない', () => {
    const s = st();
    s.money = 10;
    for (const m of ['m_heat', 'm_shell', 'm_feather', 'm_grain']) addMaterial(s, m, 5);
    expect(exchangeBlock(s, x('x_notebook'))).toBe('研究費が足りない');
  });
  it('研修の手帳は5回まで、院内シューズは1回まで', () => {
    const s = st();
    s.money = 9999;
    for (const m of ['m_heat', 'm_shell', 'm_feather', 'm_grain']) addMaterial(s, m, 100);
    for (let i = 0; i < 5; i++) payExchange(s, x('x_notebook'));
    expect(exchangeBlock(s, x('x_notebook'))).toBe('これ以上は交換できない');
    expect(exchangeBlock(s, x('x_shoes'), (g) => g === 'g_shoes')).toBe('もう持っている');
  });
  it('時間で切れる効果：残りに足し、上限30分。時間で減る', () => {
    const b = { exp: 0, speed: 0 };
    addBuff(b, 'exp', 600);
    addBuff(b, 'exp', 600);
    expect(b.exp).toBe(1200);
    addBuff(b, 'exp', 9999);
    expect(b.exp).toBe(BUFF_MAX_SEC);
    tickBuffs(b, 10);
    expect(b.exp).toBe(BUFF_MAX_SEC - 10);
    expect(b.speed).toBe(0);
    expect(fmtTime(125)).toBe('2:05');
  });
  it('データの整合：交換品・落とす素材は実在する', () => {
    for (const v of EXCHANGES) {
      for (const id of Object.keys(v.cost.mats)) expect(MATERIALS[id]).toBeDefined();
      if (v.gain.kind === 'gear') expect(GEARS[v.gain.id]).toBeDefined();
      if (v.gain.kind === 'item') expect(ITEMS[v.gain.id]).toBeDefined();
    }
    for (const d of Object.values(ENEMIES)) if (d.mat) expect(MATERIALS[d.mat.id]).toBeDefined();
    expect(ENEMIES.hoteri.mat?.id).toBe('m_heat');
    expect(ENEMIES.pneumo.mat?.id).toBe('m_shell');
    expect(ENEMIES.hflu.mat?.id).toBe('m_feather');
    expect(ENEMIES.morax.mat?.id).toBe('m_grain');
  });

  it('耳垢は戻るが、峡部は各列で1つは取り除いたままにする（判断 M1）', () => {
    const c = buildMap().cerumen;
    const removed = new Set<number>();
    const isRemoved = (i: number) => removed.has(i);
    const rowIdx = (row: number) => c.map((v, i) => (v.ty === row ? i : -1)).filter((i) => i >= 0);
    const r76 = rowIdx(ISTHMUS_CERUMEN_ROWS[0]);
    // 峡部の列で1つだけ取り除いた → 戻らない
    removed.add(r76[0]);
    expect(canRegrow(r76[0], c, isRemoved, ISTHMUS_CERUMEN_ROWS)).toBe(false);
    // 2つ取り除いた → どちらかは戻れる
    removed.add(r76[1]);
    expect(canRegrow(r76[0], c, isRemoved, ISTHMUS_CERUMEN_ROWS)).toBe(true);
    // 峡部以外は、いつでも戻る
    const other = c.findIndex((v) => !(ISTHMUS_CERUMEN_ROWS as readonly number[]).includes(v.ty));
    expect(canRegrow(other, c, isRemoved, ISTHMUS_CERUMEN_ROWS)).toBe(true);
  });

  it('交換できる NPC（設計レビュー34）：品は実在し、床の上に立ち、耳垢と重ならない', () => {
    const m = buildMap();
    const ce = new Set(m.cerumen.map((c) => `${c.tx},${c.ty}`));
    const floors = [T.SKIN_FLOOR, T.BONE_FLOOR, T.HAIR, T.VILLAGE_FLOOR] as number[];
    // 地図に立つ NPC は5人。夢のかけらの交換（v0.3.1）は地図に置かない
    expect(TRADERS.filter((t) => !t.hidden).length).toBe(5);
    expect(TRADERS.filter((t) => t.hidden).map((t) => t.id)).toEqual(['t_dream']);
    for (const t of TRADERS) {
      for (const id of t.stock) expect(EXCHANGES.find((x) => x.id === id)).toBeDefined();
      if (t.hidden) continue;
      expect(floors).toContain(m.tiles[t.ty][t.tx]);
      expect(ce.has(`${t.tx},${t.ty}`)).toBe(false);
    }
    expect(TRADERS.filter((t) => t.sell).map((t) => t.id)).toEqual(['t_elder']);
    expect(UNSELLABLE).toContain('m_core');
  });
  it('研修の手帳の回数の上限は、どの NPC で交換しても共通', () => {
    const s = st();
    s.money = 9999;
    for (const m of ['m_heat', 'm_shell', 'm_feather', 'm_grain']) addMaterial(s, m, 100);
    // 調合師で3回、見張りで2回 → 合わせて5回で上限
    for (let i = 0; i < 5; i++) payExchange(s, x('x_notebook'));
    expect(exchangeBlock(s, x('x_notebook'))).toBe('これ以上は交換できない');
    expect(TRADERS.filter((t) => t.stock.includes('x_notebook')).length).toBe(2);
  });
});
