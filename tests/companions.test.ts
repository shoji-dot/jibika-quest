// 仲間（v0.2.6：設計レビュー39 第2部）
import { describe, expect, it } from 'vitest';
import {
  COMPANION_KINDS, COMPANIONS, companionBonus, companionPoints, giveCompanionExp, PARTY_SIZE, recruit, recruitChance,
  toggleParty, type Companion, type CompanionKind,
} from '../src/systems/companions';
import { COMPANION_ART_ROWS, petArtSize, petTextureKey } from '../src/art/companionArt';
import { petLayout } from '../src/systems/enemyArt';
import { expToNext, LEVEL_CAP } from '../src/systems/progression';
import { createNewSave, migrate } from '../src/systems/save';
import { ENEMIES } from '../src/data/gameData';

describe('仲間になる', () => {
  it('確率は 2%×落とし物の倍率', () => {
    expect(recruitChance(1)).toBeCloseTo(0.02);
    expect(recruitChance(1.2)).toBeCloseTo(0.024);
  });
  it('同じ種類は1匹だけ。枠が空いていれば連れて歩く（3匹まで）', () => {
    const list: Companion[] = [];
    const party: CompanionKind[] = [];
    expect(recruit(list, party, 'hoteri')).toBe(true);
    expect(recruit(list, party, 'hoteri')).toBe(false);
    recruit(list, party, 'pneumo');
    recruit(list, party, 'hflu');
    recruit(list, party, 'morax');
    expect(list.length).toBe(4);
    expect(party).toEqual(['hoteri', 'pneumo', 'hflu']);
  });
  it('仲間の種類は第1章の敵5種類と一致する', () => {
    for (const k of COMPANION_KINDS) expect(Object.values(ENEMIES).some((d) => d.kind === k)).toBe(true);
  });
});

describe('連れて行く・外す', () => {
  it('3匹で満杯。外すと空く。持っていない仲間は連れて行けない', () => {
    const list: Companion[] = (['hoteri', 'pneumo', 'hflu', 'morax'] as CompanionKind[]).map((kind) => ({ kind, level: 1, exp: 0 }));
    const party: CompanionKind[] = ['hoteri', 'pneumo', 'hflu'];
    expect(toggleParty(list, party, 'morax')).toBe(false);
    expect(toggleParty(list, party, 'pneumo')).toBe(true);
    expect(toggleParty(list, party, 'morax')).toBe(true);
    expect(party).toEqual(['hoteri', 'hflu', 'morax']);
    expect(toggleParty(list, party.slice(0, 1), 'bulge')).toBe(false);
    expect(PARTY_SIZE).toBe(3);
  });
});

describe('経験値とレベル', () => {
  it('連れている仲間だけが、主人公と同じ必要経験値で上がる', () => {
    const list: Companion[] = [{ kind: 'hoteri', level: 1, exp: 0 }, { kind: 'morax', level: 1, exp: 0 }];
    const up = giveCompanionExp(list, ['hoteri'], expToNext(1));
    expect(up).toEqual(['hoteri']);
    expect(list[0].level).toBe(2);
    expect(list[1].level).toBe(1);
  });
  it('上限はレベル10。上限では経験値0', () => {
    const list: Companion[] = [{ kind: 'hflu', level: 1, exp: 0 }];
    giveCompanionExp(list, ['hflu'], 1e9);
    expect(list[0].level).toBe(LEVEL_CAP);
    expect(list[0].exp).toBe(0);
  });
});

describe('主人公の強化', () => {
  it('1匹ぶん：レベル÷2（切り上げ）', () => {
    expect([1, 2, 3, 6, 10].map(companionPoints)).toEqual([1, 1, 2, 3, 5]);
  });
  it('得意の能力値に足す。連れていない仲間は数えない', () => {
    const list: Companion[] = [{ kind: 'hoteri', level: 6, exp: 0 }, { kind: 'bulge', level: 3, exp: 0 }, { kind: 'morax', level: 9, exp: 0 }];
    expect(companionBonus(list, ['hoteri', 'bulge'])).toEqual({ str: 3, vit: 2 });
  });
  it('同じ得意の仲間を3匹連れると1.5倍（切り捨て）。第1章の仲間は得意がすべて違う', () => {
    // 仕組みの確認のため、得意を一時的にそろえる
    const saved = COMPANION_KINDS.map((k) => COMPANIONS[k].stat);
    COMPANIONS.pneumo.stat = 'str';
    COMPANIONS.hflu.stat = 'str';
    const list: Companion[] = (['hoteri', 'pneumo', 'hflu'] as CompanionKind[]).map((kind) => ({ kind, level: 3, exp: 0 }));
    expect(companionBonus(list, ['hoteri', 'pneumo', 'hflu'])).toEqual({ str: 9 });
    COMPANION_KINDS.forEach((k, i) => (COMPANIONS[k].stat = saved[i]));
    // 第1章の外耳道の5種類は得意がすべて違う（耳垢の洞窟の仲間：v0.2.10 からは重なりがある）
    expect(new Set(COMPANION_KINDS.slice(0, 5).map((k) => COMPANIONS[k].stat)).size).toBe(5);
  });
});

describe('絵とセーブ', () => {
  it('仲間の絵は敵と同じ大きさ（正方形）。ボス由来は48×48（v0.4.2.4：設計レビュー73 NN3）', () => {
    for (const [k, rows] of Object.entries(COMPANION_ART_ROWS)) {
      const n = petArtSize(k as CompanionKind);
      expect(n).toBeGreaterThanOrEqual(32);
      expect(rows.length).toBe(n);
      for (const r of rows) expect(r.length).toBe(n);
    }
    expect(petArtSize('plug')).toBe(48);
    expect(petArtSize('bulge')).toBe(48);
    expect(petArtSize('pneumo')).toBe(ENEMIES.pneumo.art);
    expect(petTextureKey('pneumo')).toBe('pneumo');
    expect(petTextureKey('plug')).toBe('petbig_plug');
  });
  it('仲間の名前は敵のときの名前と同じ（v0.4.2.5）', () => {
    for (const k of ['hoteri', 'pneumo', 'hflu', 'morax', 'aeru', 'staph', 'niger'] as const) expect(COMPANIONS[k].name).toBe(ENEMIES[k].name);
    expect(COMPANIONS.bulge.name).toBe('膨隆の主');
    expect(COMPANIONS.plug.name).toBe('固まった大耳垢');
  });
  it('仲間の当たり判定と足元は、12×12 のときと同じ場所（v0.4.2.4）', () => {
    expect(petLayout(12)).toEqual({ dispX: 6, dispY: 9, offX: 2, offY: 6 });
    for (const a of [32, 48]) {
      const L = petLayout(a);
      expect(L.offX - L.dispX).toBe(-4);
      expect(L.offY - L.dispY).toBe(-3);
    }
  });
  it('新しいセーブは仲間なし', () => {
    const d = createNewSave('a', 'p', new Date(0));
    expect(d.apps.ear.companions).toEqual([]);
    expect(d.apps.ear.party).toEqual([]);
  });
  it('旧いセーブ：仲間の一覧を補う。膨隆の主を倒していれば膨隆の主が仲間になり、お知らせを出す', () => {
    const d = createNewSave('a', 'p', new Date(0)) as unknown as { apps: { ear: Record<string, unknown> & { flags: Record<string, boolean> } } };
    delete d.apps.ear.companions;
    delete d.apps.ear.party;
    d.apps.ear.flags.bulgeDefeated = true;
    const m = migrate(d);
    expect(m.apps.ear.companions).toEqual([{ kind: 'bulge', level: 1, exp: 0, stats: { vit: 0, str: 0, aspd: 0, mag: 0, def: 0, res: 0, luk: 0 }, research: 1 }]); // v0.2.14：能力値つき。v0.3.2：研究数1
    expect(m.apps.ear.party).toEqual(['bulge']);
    expect(m.apps.ear.flags.bulgePetNotice).toBe(true);
    // 2回読み込んでも増えない
    const m2 = migrate(m);
    expect(m2.apps.ear.companions.length).toBe(1);
  });
});
