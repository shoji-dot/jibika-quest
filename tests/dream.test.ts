// 当直明けの夢回廊（v0.3.1：設計レビュー58）
import { describe, expect, it } from 'vitest';
import {
  BOSS_ESCORT, bossFirstShards, checkpoints, DREAM, DREAM_KINDS, DREAM_SHARD, dreamBossDef, dreamDef, dreamRecord, dreamStats,
  enemyCount, isBossFloor, reachFloor, WAKE_LINES,
} from '../src/systems/dream';
import { ENEMIES } from '../src/data/gameData';
import { EXCHANGES, MATERIALS, TRADERS } from '../src/data/materials';
import { BED_TILE, BED_WAKE, buildMap, DREAM_CLOCK, DREAM_ROOM, DREAM_STAIRS, DREAM_START, MAP_H, regionAtRow, T, WALKABLE } from '../src/data/map';
import { createNewSave, migrate } from '../src/systems/save';
import { isCompanionKind } from '../src/systems/companions';
import { MATERIAL_ICON_IDS } from '../src/art/materialIcons';

describe('夢回廊の強さ（EE2）', () => {
  it('1階は設計レビュー58の値', () => {
    expect(dreamStats(1)).toEqual({ hp: 60, atk: 10, def: 2, exp: 20, money: 5 });
  });
  it('設計レビュー58の表の目安と合う（10・20・30・50階）', () => {
    expect(dreamStats(10).hp).toBeGreaterThan(250);
    expect(dreamStats(10).hp).toBeLessThan(290);
    expect(dreamStats(20).exp).toBeGreaterThan(1300);
    expect(dreamStats(20).exp).toBeLessThan(1500);
    expect(dreamStats(30).hp).toBeGreaterThan(7000);
    expect(dreamStats(50).exp).toBeGreaterThan(1_000_000);
  });
  it('深い階ほど強く、経験値の伸びは体力の伸びより大きい', () => {
    for (let f = 1; f < 80; f++) {
      const a = dreamStats(f);
      const b = dreamStats(f + 1);
      expect(b.hp).toBeGreaterThanOrEqual(a.hp);
      expect(b.exp).toBeGreaterThan(a.exp);
    }
    expect(DREAM.growth.exp).toBeGreaterThan(DREAM.growth.hp);
  });
  it('攻撃力・防御の伸びはレポート59 FF1 案A（1.07・1.06）。25階の攻撃力は約51', () => {
    expect(DREAM.growth.atk).toBe(1.07);
    expect(DREAM.growth.def).toBe(1.06);
    expect(dreamStats(25).atk).toBeGreaterThan(45);
    expect(dreamStats(25).atk).toBeLessThan(55);
  });
  it('主は普通の幻の何倍か', () => {
    const n = dreamStats(10);
    const b = dreamStats(10, true);
    expect(Math.abs(b.hp - n.hp * DREAM.boss.hp)).toBeLessThanOrEqual(DREAM.boss.hp); // 丸めの差だけ
    expect(b.exp).toBeGreaterThan(n.exp);
  });
  it('深い階でも数が壊れない（100階で有限）', () => {
    const s = dreamStats(100, true);
    for (const v of Object.values(s)) expect(Number.isFinite(v)).toBe(true);
  });
});

describe('幻の定義', () => {
  it('元の敵の動き方はそのまま、数値と名前・素材だけ差し替える', () => {
    const d = dreamDef(ENEMIES.hflu, 5);
    expect(d.kind).toBe('hflu');
    expect(d.speed).toBe(ENEMIES.hflu.speed);
    expect(d.name).toBe('ヘモフィの幻');
    expect(d.hp).toBe(dreamStats(5).hp);
    expect(d.mat?.id).toBe(DREAM_SHARD);
    expect(d.dream).toBe(true);
    expect(d.dreamBoss).toBeUndefined();
  });
  it('元の敵の定義は書き換えない', () => {
    const before = { ...ENEMIES.hoteri };
    dreamDef(ENEMIES.hoteri, 30);
    expect(ENEMIES.hoteri).toEqual(before);
  });
  it('幻の主は洞窟の主の仕組みを使わず、動いて追いかける', () => {
    const b = dreamBossDef(ENEMIES.plug, 10);
    expect(b.miniBoss).toBeFalsy();
    expect(b.dreamBoss).toBe(true);
    expect(b.speed).toBeGreaterThan(0);
    expect(b.hp).toBe(dreamStats(10, true).hp);
    expect(b.size).toBe(48);
    expect(ENEMIES.plug.miniBoss).toBe(true);
  });
  it('幻の種類は外耳道・洞窟の敵で、どれも仲間にできる種類（2026-12-07 ユーザー：幻も仲間になる）', () => {
    for (const k of DREAM_KINDS) {
      expect(ENEMIES[k]).toBeDefined();
      expect(ENEMIES[k].boss).toBeFalsy();
      expect(ENEMIES[k].miniBoss).toBeFalsy();
      expect(isCompanionKind(k)).toBe(true);
    }
  });
});

describe('階・区切り・主', () => {
  it('10階ごとに主', () => {
    expect(isBossFloor(10)).toBe(true);
    expect(isBossFloor(20)).toBe(true);
    expect(isBossFloor(5)).toBe(false);
    expect(isBossFloor(0)).toBe(false);
  });
  it('始められる階：1階と、たどり着いた5の倍数の階', () => {
    expect(checkpoints(0)).toEqual([1]);
    expect(checkpoints(4)).toEqual([1]);
    expect(checkpoints(5)).toEqual([1, 5]);
    expect(checkpoints(17)).toEqual([1, 5, 10, 15]);
  });
  it('1部屋の敵の数は6〜8匹。主の階はお供が少ない', () => {
    expect(enemyCount(() => 0)).toBe(DREAM.enemiesMin);
    expect(enemyCount(() => 0.9999)).toBe(DREAM.enemiesMax);
    expect(BOSS_ESCORT).toBeLessThan(DREAM.enemiesMin);
  });
  it('記録：いちばん深い階を残し、主の初回だけ夢のかけらをまとめてもらえる', () => {
    const e: { dream?: { best: number; bossCleared: number } } = {};
    const rec = dreamRecord(e);
    expect(rec).toEqual({ best: 0, bossCleared: 0 });
    expect(reachFloor(rec, 3)).toBe(true);
    expect(reachFloor(rec, 2)).toBe(false);
    expect(rec.best).toBe(3);
    expect(bossFirstShards(rec, 9)).toBe(0); // 主の階ではない
    expect(bossFirstShards(rec, 10)).toBe(DREAM.bossShards);
    expect(bossFirstShards(rec, 10)).toBe(0); // 2回目
    expect(bossFirstShards(rec, 20)).toBe(DREAM.bossShards);
    expect(rec.bossCleared).toBe(20);
  });
  it('セーブ：新しいセーブに記録があり、古いセーブには補われる', () => {
    const s = createNewSave('テスト', 'p', new Date(0));
    expect(s.apps.ear.dream).toEqual({ best: 0, bossCleared: 0 });
    const old = structuredClone(s) as unknown as { apps: { ear: Record<string, unknown> } };
    delete old.apps.ear.dream;
    expect(migrate(old).apps.ear.dream).toEqual({ best: 0, bossCleared: 0 });
  });
  it('目を覚ましたときのひとことは、休むことを勧める内容', () => {
    expect(WAKE_LINES.length).toBeGreaterThan(0);
    expect(WAKE_LINES.some((l) => l.includes('休'))).toBe(true);
  });
});

describe('夢のかけらと交換（EE3）', () => {
  it('素材と絵がある', () => {
    expect(MATERIALS[DREAM_SHARD]).toBeDefined();
    expect(MATERIAL_ICON_IDS).toContain(DREAM_SHARD);
  });
  it('夢のかけらの交換は、地図に置かない交換屋が扱い、研究費は使わない', () => {
    const t = TRADERS.find((v) => v.id === 't_dream')!;
    expect(t.hidden).toBe(true);
    for (const id of t.stock) {
      const x = EXCHANGES.find((v) => v.id === id)!;
      expect(x.cost.money).toBe(0);
      expect(Object.keys(x.cost.mats)).toEqual([DREAM_SHARD]);
    }
  });
});

describe('夢回廊の部屋（地図）', () => {
  const m = buildMap();
  it('地図の下の方に部屋があり、場所は「夢回廊」', () => {
    expect(MAP_H).toBeGreaterThan(DREAM_ROOM.bottom);
    expect(regionAtRow(DREAM_ROOM.top).id).toBe('dream');
    expect(regionAtRow(207).id).toBe('dream'); // v0.4.0 から、地図のいちばん下は第2章の鼓室
    expect(regionAtRow(299).id).toBe('tympanum');
    expect(regionAtRow(349).id).toBe('tragus'); // v0.4.5：耳珠の丘
    expect(regionAtRow(399).id).toBe('tube'); // v0.5.0：耳管
    expect(regionAtRow(439).id).toBe('nasopharynx'); // v0.5.1：上咽頭
    expect(regionAtRow(499).id).toBe('nose'); // v0.6.0：鼻腔
    expect(regionAtRow(519).id).toBe('omc'); // v0.6.1：共通の出口の前
    expect(regionAtRow(MAP_H - 1).id).toBe('mastoid_deep'); // v0.10.1：地図のいちばん下は乳突の奥。v0.10.0：乳突の迷宮。v0.9.2：蝸牛の頂。v0.9.1：地図のいちばん下は後半規管。v0.8.2：地図のいちばん下は甲状腺。v0.8.1：地図のいちばん下はワルトン管。v0.8.0：地図のいちばん下は耳下腺。v0.7.3：地図のいちばん下は声帯。v0.7.2：地図のいちばん下は喉頭。v0.7.1：地図のいちばん下は扁桃の裏。v0.7.0：地図のいちばん下は右の扁桃の森。v0.6.3：地図のいちばん下は上顎洞。v0.6.2：地図のいちばん下は蝶形骨洞
    expect(regionAtRow(189).id).toBe('cave');
  });
  it('立つ場所・階段・目覚まし時計は床の上、ベッドは集落の床の上', () => {
    for (const p of [DREAM_START, DREAM_STAIRS, DREAM_CLOCK]) expect(WALKABLE.has(m.tiles[p.ty][p.tx])).toBe(true);
    for (const p of [BED_TILE, BED_WAKE]) {
      expect(regionAtRow(p.ty).id).toBe('village');
      expect([T.VILLAGE_FLOOR, T.FLOWER]).toContain(m.tiles[p.ty][p.tx]);
    }
  });
  it('部屋はほかの場所とつながっていない（行き来はベッドと目覚まし時計だけ）', () => {
    for (let y = 187; y < DREAM_ROOM.top; y++) {
      for (let x = 0; x < m.tiles[y].length; x++) {
        if (y < 190) continue;
        expect(WALKABLE.has(m.tiles[y][x])).toBe(false);
      }
    }
  });
  it('夢回廊を足しても、ほかの場所の形・敵の位置は変わらない（乱数を使わない）', () => {
    // 行0〜189（v0.3.0 までの地図）・敵の位置・耳垢の位置の指紋。値は v0.3.0 の地図から求めたもの
    // （v0.3.0 の map.ts と並べて、タイル・敵・耳垢が完全に一致することも作業中に確認済み）
    // v0.4.0：第2章の敵を後ろに足したので、v0.3.0 までの敵（前の26組）だけを比べる
    const s = JSON.stringify([m.tiles.slice(0, 190), m.spawns.slice(0, 26), m.cerumen]);
    let h = 0x811c9dc5;
    for (let i = 0; i < s.length; i++) {
      h ^= s.charCodeAt(i);
      h = Math.imul(h, 0x01000193) >>> 0;
    }
    expect(h.toString(16)).toBe('1bedfba6');
  });
});
