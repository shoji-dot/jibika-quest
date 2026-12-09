// 耳垢の洞窟の最奥の主「固まった大耳垢」（v0.2.11：設計レビュー46 V4）
import { describe, expect, it } from 'vitest';
import { buildMap, LAIR_BOTTOM, LAIR_TOP, PLUG_TILE, regionAtRow, SPAWN_ZONES, WALKABLE } from '../src/data/map';
import { ENEMIES, GEARS } from '../src/data/gameData';
import { canSummon, PLUG, PLUG_SUMMONS, shellCracked, shellDamage } from '../src/systems/plug';
import { COMPANIONS, PET_BEHAVIOR } from '../src/systems/companions';
import { COMPANION_ART_ROWS } from '../src/art/companionArt';
import { gearBonus } from '../src/systems/equipment';
import { respawnSeconds } from '../src/systems/spawning';

const m = buildMap();
const walk = (x: number, y: number) => !!m.tiles[y] && WALKABLE.has(m.tiles[y][x]);

describe('最奥の大耳垢の間（地図）', () => {
  it('洞窟の中（行176〜186）にあり、奥への道（行171〜175）でつながっている', () => {
    expect(LAIR_TOP).toBe(176);
    expect(LAIR_BOTTOM).toBe(186);
    for (let y = LAIR_TOP; y <= LAIR_BOTTOM; y++) expect(regionAtRow(y).id).toBe('cave');
    for (let y = 171; y <= LAIR_TOP; y++) expect(walk(9, y) && walk(10, y)).toBe(true);
    // 部屋の下は壁
    expect(walk(9, LAIR_BOTTOM + 1)).toBe(false);
  });
  it('主の場所は部屋の下の方。主の大きさ（3×3タイル）がすべて床', () => {
    expect(PLUG_TILE.ty).toBeGreaterThan(LAIR_TOP + 4);
    for (let dy = -1; dy <= 1; dy++) for (let dx = -1; dx <= 1; dx++) expect(walk(PLUG_TILE.tx + dx, PLUG_TILE.ty + dy)).toBe(true);
    const sp = m.spawns.find((s) => s.kind === 'plug')!;
    expect(sp).toEqual({ kind: 'plug', tx: PLUG_TILE.tx, ty: PLUG_TILE.ty, zone: SPAWN_ZONES.findIndex((z) => z.id === 'cave_lair') });
  });
  it('呼び出しに使う部屋の上の方（行177〜180、列4〜14）に床が十分ある', () => {
    let n = 0;
    for (let y = LAIR_TOP + 1; y <= LAIR_TOP + 4; y++) for (let x = 4; x <= 14; x++) if (walk(x, y)) n++;
    expect(n).toBeGreaterThanOrEqual(40);
  });
});

describe('主の決まり', () => {
  it('ボス（膨隆の主）とは別の扱い。動かない・再出現は10分', () => {
    const d = ENEMIES.plug;
    expect(d.miniBoss).toBe(true);
    expect(d.boss).toBeUndefined();
    expect(d.speed).toBe(0);
    expect(d.size).toBe(48);
    expect(respawnSeconds(d.respawnSec, SPAWN_ZONES.find((z) => z.id === 'cave_lair')!)).toBe(600);
    expect(d.mat).toEqual({ id: 'm_cerumen', chance: 1 });
    // v0.2.12 の判断 Y1
    expect(d.hp).toBe(4500);
    expect(d.atk).toBe(16);
    expect(PLUG.summonAtkMult).toBe(2);
    expect(d.medicalIds).toEqual(['MED-CER-01', 'MED-CER-02', 'MED-CER-03', 'MED-OE-02']);
  });
  it('殻：体力が半分より多いうちは、吸引の杖以外のダメージが3割（最低1。v0.2.11.1 で半分から変更）', () => {
    const max = PLUG.hp;
    expect(PLUG.shellMult).toBe(0.3);
    expect(shellDamage(40, max, max, true)).toBe(40);
    expect(shellDamage(40, max, max, false)).toBe(12);
    expect(shellDamage(1, max, max, false)).toBe(1);
    expect(shellDamage(45, max * 0.51, max, false)).toBe(14);
  });
  it('体力が半分以下で殻が割れ、どの武器でも普通に効く', () => {
    const max = PLUG.hp;
    expect(shellCracked(max * 0.5 + 1, max)).toBe(false);
    expect(shellCracked(max * 0.5, max)).toBe(true);
    expect(shellDamage(40, max * 0.5, max, false)).toBe(40);
  });
  it('呼び出し：ニゲルとアエルギを交互、同時に3匹まで', () => {
    expect(PLUG_SUMMONS).toEqual(['niger', 'aeru']);
    expect(PLUG.summonEvery).toBe(10);
    expect(canSummon(2)).toBe(true);
    expect(canSummon(3)).toBe(false);
  });
});

describe('報酬', () => {
  it('耳垢腺のしずく：素材が落ちる確率＋10%（アクセサリーのレベルで伸びる）', () => {
    const g = GEARS.g_gland;
    expect(g.slot).toBe('acc');
    expect(g.price).toBeUndefined();
    const eq = { weapon: 'w_suction', armor: null, acc1: 'g_gland', acc2: null };
    expect(gearBonus(eq, GEARS).drop).toBeCloseTo(0.1);
    expect(gearBonus(eq, GEARS, { g_gland: { level: 5, exp: 0 } }).drop).toBeCloseTo(0.18);
    expect(gearBonus({ ...eq, acc1: 'g_cushion' }, GEARS).drop).toBe(0);
  });
  it('仲間「やわらいだ大耳垢」：得意は防御、不動で範囲に当てる。絵は12×12', () => {
    expect(COMPANIONS.plug.stat).toBe('def');
    expect(PET_BEHAVIOR.plug.style).toBe('fixed');
    expect(PET_BEHAVIOR.plug.aoe).toBe(true);
    const rows = COMPANION_ART_ROWS.plug;
    expect(rows.length).toBe(48); // ボス由来の仲間は48×48（v0.4.2.4）
    for (const r of rows) expect(r.length).toBe(48);
  });
});
