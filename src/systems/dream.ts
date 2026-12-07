// 当直明けの夢回廊（v0.3.1：設計レビュー58 EE1〜EE4）。Phaser に依存しない純粋ロジック。数値はすべて仮。
// 当直室のベッドで眠って見る夢。上限のない階を1部屋ずつ進む。敵は病の精の「幻」（医学メモは出さない）。
// 疲れた状態での診療を肯定しない：夢回廊は「休んでいる間の夢」として描く（Instruction 7-3）。
import type { EnemyDef, EnemyKind } from '../data/gameData';

export const DREAM = {
  minLevel: 15, // 入れるレベル
  checkpointEvery: 5, // 目覚まし時計（ここから始められる）
  bossEvery: 10, // 幻の主
  enemiesMin: 6,
  enemiesMax: 8,
  // 1階の強さと、1階深くなるごとの倍率（設計レビュー58 EE2）
  base: { hp: 60, atk: 10, def: 2, exp: 20, money: 5 },
  // v0.3.2 前の調整（レポート59 FF1 案A、2026-12-07 ユーザー）：攻撃力 1.12→1.07、防御 1.10→1.06。
  // 主人公の強さはレベルに比例して伸びるため、掛け算の伸びが大きいとレベルを上げても深く行けなかった
  growth: { hp: 1.18, atk: 1.07, def: 1.06, exp: 1.25, money: 1.15 },
  // 幻の主（10階ごと）：普通の幻の何倍か
  boss: { hp: 10, atk: 1.5, def: 1.5, exp: 15, money: 15 },
  shardChance: 0.15, // 夢のかけらが落ちる確率
  bossShards: 10, // 主を初めて倒したときにもらう夢のかけら
} as const;

/** 夢回廊に出る幻の種類（外耳道・洞窟の敵） */
export const DREAM_KINDS: EnemyKind[] = ['hoteri', 'pneumo', 'hflu', 'morax', 'aeru', 'staph', 'niger'];

/** 夢のかけら（新しい素材） */
export const DREAM_SHARD = 'm_dream';

/** 主の出る階か */
export function isBossFloor(floor: number): boolean {
  return floor > 0 && floor % DREAM.bossEvery === 0;
}

/** その階の幻の強さ（1匹） */
export function dreamStats(floor: number, boss = false): { hp: number; atk: number; def: number; exp: number; money: number } {
  const n = Math.max(0, floor - 1);
  const b = DREAM.base;
  const g = DREAM.growth;
  const m = boss ? DREAM.boss : { hp: 1, atk: 1, def: 1, exp: 1, money: 1 };
  return {
    hp: Math.round(b.hp * Math.pow(g.hp, n) * m.hp),
    atk: Math.round(b.atk * Math.pow(g.atk, n) * m.atk),
    def: Math.round(b.def * Math.pow(g.def, n) * m.def),
    exp: Math.round(b.exp * Math.pow(g.exp, n) * m.exp),
    money: Math.round(b.money * Math.pow(g.money, n) * m.money),
  };
}

/** 元の敵の定義から、その階の幻の定義を作る（動き方・見た目の種類はそのまま。数値だけ差し替える） */
export function dreamDef(base: EnemyDef, floor: number, boss = false): EnemyDef {
  const s = dreamStats(floor, boss);
  return {
    ...base,
    name: `${base.name}の幻`,
    hp: s.hp,
    atk: s.atk,
    def: s.def,
    exp: s.exp,
    money: s.money,
    mat: { id: DREAM_SHARD, chance: DREAM.shardChance },
    respawnSec: 0,
    dream: true,
    dreamBoss: boss || undefined,
  };
}

/** 次から始められる階（1階と、たどり着いた5の倍数の階） */
export function checkpoints(best: number): number[] {
  const out = [1];
  for (let f = DREAM.checkpointEvery; f <= best; f += DREAM.checkpointEvery) out.push(f);
  return out;
}

/** その階の敵の数（rng は 0〜1）。主の階は主＋お供 bossEscort 匹 */
export function enemyCount(rng: () => number): number {
  return DREAM.enemiesMin + Math.floor(rng() * (DREAM.enemiesMax - DREAM.enemiesMin + 1));
}

/** 主の階のお供の数 */
export const BOSS_ESCORT = 2;

/**
 * 幻の主（10階ごと）の定義：洞窟の主「固まった大耳垢」の幻。
 * 洞窟の主の仕組み（硬い殻・菌の呼び出し・決まった場所に戻る）は使わず、ゆっくり追いかけてくる大きな幻にする
 */
export function dreamBossDef(plugBase: EnemyDef, floor: number): EnemyDef {
  return {
    ...dreamDef(plugBase, floor, true),
    miniBoss: undefined,
    speed: 22,
    wander: 10,
    sight: 200,
    evade: 0,
    group: 1,
    size: plugBase.size ?? 48,
    rare: undefined,
  };
}

/** 夢回廊の記録（セーブする） */
export interface DreamRecord {
  /** いちばん深く来た階 */
  best: number;
  /** 倒したことのある、いちばん深い主の階（初めて倒したときのご褒美に使う） */
  bossCleared: number;
}

/** 記録を取り出す（古いセーブには無いので、その場で作る） */
export function dreamRecord(e: { dream?: DreamRecord }): DreamRecord {
  e.dream ??= { best: 0, bossCleared: 0 };
  return e.dream;
}

/** 階にたどり着いた。新記録なら true */
export function reachFloor(rec: DreamRecord, floor: number): boolean {
  if (floor <= rec.best) return false;
  rec.best = floor;
  return true;
}

/** 主を倒した。初めて倒した階なら、まとめてもらえる夢のかけらの数（2回目からは0） */
export function bossFirstShards(rec: DreamRecord, floor: number): number {
  if (!isBossFloor(floor) || floor <= rec.bossCleared) return 0;
  rec.bossCleared = floor;
  return DREAM.bossShards;
}

/** 目を覚ましたときに、教授（伝声管）が時々言うひとこと（休むことを勧める。疲れたままの診療を良いことのように言わない） */
export const WAKE_LINES: string[] = [
  '当直明けは、しっかり休むように。',
  'よく眠れたか？ 寝不足のまま処置をしてはいかんぞ。',
  '夢の中でまで勉強とは感心だ。だが、起きたら水を飲んで、まずは休みなさい。',
  '夢で見た相手は、本物の病気とは別物だ。混同しないようにな。',
];
/** ひとことを言う確率 */
export const WAKE_LINE_CHANCE = 0.35;
