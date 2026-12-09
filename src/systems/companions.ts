// 仲間（v0.2.6：設計レビュー39 第2部）。Phaser に依存しない純粋ロジック。数値はすべて仮。
// 病の精が仲間になるのはゲームの演出で、病原体や病気が人の役に立つという意味ではない。

import { expToNext, type StatKey, type Stats } from './progression';
import { addGrowth, ensurePetStats, zeroStats } from './petStats';
import { ENEMIES } from '../data/gameData';
import { BULGE } from './boss';
import { PLUG } from './plug';

export type CompanionKind = 'hoteri' | 'pneumo' | 'hflu' | 'morax' | 'bulge' | 'aeru' | 'staph' | 'niger' | 'plug';

export interface CompanionDef {
  kind: CompanionKind;
  name: string;
  /** 得意の能力値（連れていると主人公のこの能力値が上がる） */
  stat: StatKey;
  /** 仲間になり方の説明 */
  how: string;
}

// 仲間の名前は、敵のときの名前と同じ（v0.4.2.5：2026-12-09 ユーザーの判断。以前は「おだやかな〜」）
export const COMPANIONS: Record<CompanionKind, CompanionDef> = {
  hoteri: { kind: 'hoteri', name: ENEMIES.hoteri.name, stat: 'str', how: 'ホテリを倒すと、まれに仲間になる' },
  pneumo: { kind: 'pneumo', name: ENEMIES.pneumo.name, stat: 'def', how: 'ニューモ兄弟を倒すと、まれに仲間になる' },
  hflu: { kind: 'hflu', name: ENEMIES.hflu.name, stat: 'aspd', how: 'ヘモフィを倒すと、まれに仲間になる' },
  morax: { kind: 'morax', name: ENEMIES.morax.name, stat: 'res', how: 'モラクセ姉妹を倒すと、まれに仲間になる' },
  bulge: { kind: 'bulge', name: BULGE.name, stat: 'vit', how: '膨隆の主を倒すと仲間になる' },
  // 耳垢の洞窟（v0.2.10：設計レビュー46 V3）
  aeru: { kind: 'aeru', name: ENEMIES.aeru.name, stat: 'str', how: '耳垢の洞窟のアエルギを倒すと、まれに仲間になる' },
  staph: { kind: 'staph', name: ENEMIES.staph.name, stat: 'luk', how: '耳垢の洞窟のスタフィ房を倒すと、まれに仲間になる' },
  niger: { kind: 'niger', name: ENEMIES.niger.name, stat: 'mag', how: '耳垢の洞窟のニゲルを倒すと、まれに仲間になる' },
  // 洞窟の最奥の主（v0.2.11：設計レビュー46 V4）
  plug: { kind: 'plug', name: PLUG.name, stat: 'def', how: '固まった大耳垢を初めて倒すと仲間になる' },
};

export const COMPANION_KINDS: readonly CompanionKind[] = ['hoteri', 'pneumo', 'hflu', 'morax', 'bulge', 'aeru', 'staph', 'niger', 'plug'];

export const RECRUIT_CHANCE = 0.02; // 雑魚：倒したときの確率（×落とし物の倍率）
export const PARTY_SIZE = 3; // 連れて歩けるのは3匹まで（J3）
export const SPECIAL_MULT = 1.5; // 同じ得意の仲間を3匹連れたときの倍率（特化）

// ---- 戦い方（v0.2.7：設計レビュー41 R1。数値はすべて仮） ----
export type PetStyle = 'rover' | 'charger' | 'guard' | 'shooter' | 'fixed';

export interface PetBehavior {
  style: PetStyle;
  /** 型の名前（メニューに出す） */
  styleName: string;
  /** 行動範囲の半径。fixed は出した場所が中心、それ以外は主人公が中心 */
  range: number;
  /** 移動の速さ（px/秒）。fixed は0 */
  speed: number;
  /** 攻撃が届く距離（体当たりは近く、射撃・範囲は遠く） */
  reach: number;
  mult: number; // 威力の倍率
  interval: number; // 攻撃の間隔（秒）
  /** 範囲の全員に当てる（不動の圧の波） */
  aoe?: boolean;
  /** 粒を飛ばす（射撃） */
  shot?: boolean;
}

export const PET_BEHAVIOR: Record<CompanionKind, PetBehavior> = {
  // v0.2.13（設計レビュー51 Z3）：動く／動かない × 近距離／遠距離 を入り組ませる。遠距離は見える弾を飛ばす。数値は仮
  hflu: { style: 'rover', styleName: '遊撃（広く動き回りながら撃つ）', range: 120, speed: 70, reach: 96, mult: 0.5, interval: 0.8, shot: true },
  hoteri: { style: 'charger', styleName: '突撃（近づいて焼く）', range: 80, speed: 55, reach: 9, mult: 0.8, interval: 1.0 },
  pneumo: { style: 'guard', styleName: '護衛（主人公のそばを守る）', range: 40, speed: 45, reach: 9, mult: 1.0, interval: 1.2 },
  morax: { style: 'shooter', styleName: '射撃（少し離れて撃つ）', range: 110, speed: 30, reach: 100, mult: 0.7, interval: 1.4, shot: true },
  bulge: { style: 'fixed', styleName: '不動（出した場所から圧の波）', range: 48, speed: 0, reach: 48, mult: 0.6, interval: 2.5, aoe: true },
  // 耳垢の洞窟の仲間（v0.2.10）
  aeru: { style: 'shooter', styleName: '射撃（ぬめり弾を撃つ）', range: 100, speed: 50, reach: 96, mult: 0.9, interval: 1.1, shot: true },
  staph: { style: 'guard', styleName: '護衛（主人公のそばで素早く打つ）', range: 44, speed: 40, reach: 9, mult: 0.6, interval: 0.8 },
  niger: { style: 'fixed', styleName: '不動（置いた場所から胞子弾）', range: 110, speed: 0, reach: 104, mult: 0.8, interval: 1.6, shot: true },
  // v0.2.11
  plug: { style: 'fixed', styleName: '不動（置いた場所のまわりを押しつぶす）', range: 40, speed: 0, reach: 40, mult: 0.7, interval: 2.2, aoe: true },
};

/** 仲間の強さ：4＋2×仲間のレベル（主人公の能力値とは別） */
export function petPower(level: number): number {
  return 4 + 2 * Math.max(1, level);
}

export const TOGGLE_COOLDOWN = 1; // 出す・しまうのあとに押せない秒数
export const RETURN_DIST = 160; // これより離れて動けないときは主人公のそばへ移る

/** 行動範囲の中で、いちばん近い相手の番号（いなければ -1）。extra は大きい敵のはみ出し分 */
export function pickPetTarget(cx: number, cy: number, range: number, targets: readonly { x: number; y: number; extra: number }[]): number {
  let best = -1;
  let bestD = Infinity;
  targets.forEach((t, i) => {
    const d = Math.hypot(t.x - cx, t.y - cy) - t.extra;
    if (d <= range && d < bestD) {
      best = i;
      bestD = d;
    }
  });
  return best;
}

// ---- しまっている間（設計レビュー41 R4：ユーザー変更。数値は仮） ----
export const STOWED_RATE = 0.5; // しまっている間に入る経験値・能力値の割合
export const STOWED_RATE_MAX = 1;

/** しまっている仲間の割合。待機所のクッションなどで上がる（最大1） */
export function stowedRate(bonus: number): number {
  return Math.min(STOWED_RATE_MAX, STOWED_RATE + Math.max(0, bonus));
}

export interface Companion {
  kind: CompanionKind;
  level: number;
  exp: number;
  stats?: Stats; // 仲間の能力値（v0.2.14 設計レビュー54 BB2。ないときは今のレベルまでの伸びを入れる）
  hp?: number; // 今の体力（v0.2.14 BB1。ないときは全部）
  down?: boolean; // 倒れている（集落か目覚めの鈴で復活）
  research?: number; // 研究数＝この種類が仲間になった回数（1匹目も1。v0.3.2 設計レビュー61 GG1。ないときは1）
  noteReward?: number; // 研究ノートのご褒美を受け取った、いちばん大きい区切り（v0.3.2 GG5）
}

// ---- 仲間の研究とレベルの上限（v0.3.2：設計レビュー61 GG1〜GG3。数値は仮） ----
export const PET_BASE_CAP = 100; // 研究していないときのレベルの上限
export const RESEARCH_MAX = 200; // 研究数の上限（研究数200で Lv200）
export const RESEARCH_DONE_MONEY = 500; // 研究が終わったあとに仲間になった分の研究費
export const PET_EXP_GROWTH = 1.02; // Lv100 から先の必要経験値の伸び（GG2 案b）
/** 研究数を増やせない種類（1回しか倒せないボス。GG1：再戦を作るときに見直す） */
export const NO_RESEARCH: readonly CompanionKind[] = ['bulge'];

/** 研究数（ないときは1） */
export function researchOf(c: Pick<Companion, 'research'>): number {
  return Math.max(1, Math.min(RESEARCH_MAX, c.research ?? 1));
}

/** 仲間のレベルの上限：100＋研究数÷2（切り捨て） */
export function petLevelCap(c: Pick<Companion, 'research' | 'kind'>): number {
  if (NO_RESEARCH.includes(c.kind)) return PET_BASE_CAP;
  return PET_BASE_CAP + Math.floor(researchOf(c) / 2);
}

/** 仲間の必要経験値：Lv100 までは主人公と同じ表（転生の倍率なし）。そこから先は Lv99→100 の量から1.02倍ずつ */
export function petExpToNext(level: number): number {
  if (level >= RESEARCH_MAX) return Infinity;
  if (level < PET_BASE_CAP) return expToNext(level);
  return Math.floor(expToNext(PET_BASE_CAP - 1) * Math.pow(PET_EXP_GROWTH, level - (PET_BASE_CAP - 1)));
}

export type RecruitResult =
  | { kind: 'new' }
  | { kind: 'research'; research: number; cap: number; capUp: boolean }
  | { kind: 'done' } // 研究が終わっている（研究費に変わる）
  | { kind: 'none' }; // 研究できない種類（膨隆の主の2回目など）

/**
 * 仲間になった：初めてなら仲間に加え、2匹目からは研究数を1増やす（GG1）
 */
export function recruitOrResearch(list: Companion[], party: CompanionKind[], kind: CompanionKind, out?: CompanionKind[]): RecruitResult {
  const c = list.find((v) => v.kind === kind);
  if (!c) {
    recruit(list, party, kind, out);
    return { kind: 'new' };
  }
  if (NO_RESEARCH.includes(kind)) return { kind: 'none' };
  const r = researchOf(c);
  if (r >= RESEARCH_MAX) return { kind: 'done' };
  const before = petLevelCap(c);
  c.research = r + 1;
  const cap = petLevelCap(c);
  return { kind: 'research', research: c.research, cap, capUp: cap > before };
}

export function isCompanionKind(k: string): k is CompanionKind {
  return (COMPANION_KINDS as readonly string[]).includes(k);
}

/** 倒したときに仲間になる確率（雑魚だけ。ボスは別に扱う） */
export function recruitChance(dropMul: number): number {
  return Math.min(1, RECRUIT_CHANCE * Math.max(0, dropMul));
}

/**
 * 仲間に加える。同じ種類は1匹だけ（J3）。枠が空いていれば連れて歩く。
 * 新しく仲間になったら true
 */
export function recruit(list: Companion[], party: CompanionKind[], kind: CompanionKind, out?: CompanionKind[]): boolean {
  if (list.some((c) => c.kind === kind)) return false;
  list.push({ kind, level: 1, exp: 0, stats: zeroStats(), research: 1 });
  if (party.length < PARTY_SIZE) {
    party.push(kind);
    if (out && !out.includes(kind)) out.push(kind); // 枠に入ったらすぐ出す
  }
  return true;
}

/** 連れて行く／外す。枠がいっぱいなら何もしない（false） */
export function toggleParty(list: readonly Companion[], party: CompanionKind[], kind: CompanionKind, out?: CompanionKind[]): boolean {
  const i = party.indexOf(kind);
  if (i >= 0) {
    party.splice(i, 1);
    const j = out?.indexOf(kind) ?? -1;
    if (out && j >= 0) out.splice(j, 1);
    return true;
  }
  if (party.length >= PARTY_SIZE || !list.some((c) => c.kind === kind)) return false;
  party.push(kind);
  if (out && !out.includes(kind)) out.push(kind);
  return true;
}

/** 出す・しまうを切り替える（枠に入っている仲間だけ）。出したら true */
export function toggleOut(party: readonly CompanionKind[], out: CompanionKind[], kind: CompanionKind): boolean | null {
  if (!party.includes(kind)) return null;
  const i = out.indexOf(kind);
  if (i >= 0) {
    out.splice(i, 1);
    return false;
  }
  out.push(kind);
  return true;
}

/** 連れている仲間に経験値を渡す。レベルが上がった仲間の種類を返す */
export function giveCompanionExp(
  list: Companion[],
  party: readonly CompanionKind[],
  amount: number,
  out: readonly CompanionKind[] = party,
  rate = 1,
): CompanionKind[] {
  const up: CompanionKind[] = [];
  if (amount <= 0) return up;
  for (const c of list) {
    const cap = petLevelCap(c); // 研究で上がる（v0.3.2 GG1）
    if (!party.includes(c.kind) || c.level >= cap) continue;
    // しまっている仲間は割合だけ（切り捨て、最低1）
    c.exp += out.includes(c.kind) ? amount : Math.max(1, Math.floor(amount * rate));
    let gained = false;
    ensurePetStats(c);
    while (c.level < cap && c.exp >= petExpToNext(c.level)) {
      c.exp -= petExpToNext(c.level);
      c.level++;
      addGrowth(c.stats!, c.kind, 1); // レベルごとに自動で3ポイント（v0.2.14。Lv100 から先も同じ：GG3）
      gained = true;
    }
    if (c.level >= cap) c.exp = 0;
    if (gained) up.push(c.kind);
  }
  return up;
}

/** 1匹ぶんの強化の点数：Lv100 まではレベル÷2（切り上げ）。そこから先は5レベルごとに＋1（v0.3.2 GG3） */
export function companionPoints(level: number): number {
  const L = Math.max(0, level);
  if (L <= PET_BASE_CAP) return Math.ceil(L / 2);
  return PET_BASE_CAP / 2 + Math.floor((L - PET_BASE_CAP) / 5);
}

// ---- 研究ノートの区切りのご褒美（v0.3.2 GG5。数値は仮） ----
export interface NoteReward {
  at: number; // 研究数
  money: number;
  books: number; // その仲間の得意の「鍛錬の書」
  title?: boolean; // 称号「○○研究の第一人者」
}
export const NOTE_REWARDS: readonly NoteReward[] = [
  { at: 10, money: 500, books: 0 },
  { at: 50, money: 0, books: 1 },
  { at: 100, money: 5000, books: 2 },
  { at: 200, money: 0, books: 3, title: true },
];

/** 受け取れるご褒美（まだ受け取っていない区切り）を返し、受け取ったことにする */
export function takeNoteRewards(c: Companion): NoteReward[] {
  const r = researchOf(c);
  const got = c.noteReward ?? 0;
  const list = NOTE_REWARDS.filter((v) => v.at > got && v.at <= r);
  if (list.length) c.noteReward = list[list.length - 1].at;
  return list;
}

/** 研究の称号（例：「ホテリ研究の第一人者」） */
/** 称号に使う呼び名（v0.4.2.5：仲間の名前を変えても、称号の言葉は今までと同じにする。セーブ済みの称号と食い違わないため） */
const TITLE_STEM: Record<CompanionKind, string> = {
  hoteri: 'ホテリ', pneumo: 'ニューモ', hflu: 'ヘモフィ', morax: 'モラクセ', bulge: '膨隆の主',
  aeru: 'アエルギ', staph: 'スタフィ', niger: 'ニゲル', plug: '大耳垢',
};
export function researchTitle(kind: CompanionKind): string {
  return `${TITLE_STEM[kind]}研究の第一人者`;
}

/**
 * 連れている仲間による主人公の能力値の上がり方（点数）。
 * 同じ得意の仲間を3匹連れていると、その能力値は1.5倍（切り捨て）
 */
export function companionBonus(
  list: readonly Companion[],
  party: readonly CompanionKind[],
  out: readonly CompanionKind[] = party,
  rate = 1,
): Partial<Record<StatKey, number>> {
  const sum: Partial<Record<StatKey, number>> = {};
  const count: Partial<Record<StatKey, number>> = {};
  for (const kind of party) {
    const c = list.find((v) => v.kind === kind);
    if (!c) continue;
    const st = COMPANIONS[kind].stat;
    // しまっている仲間は割合だけ（R4）
    sum[st] = (sum[st] ?? 0) + companionPoints(c.level) * (out.includes(kind) ? 1 : rate);
    count[st] = (count[st] ?? 0) + 1;
  }
  for (const k of Object.keys(sum) as StatKey[]) {
    const v = (count[k] ?? 0) >= PARTY_SIZE ? sum[k]! * SPECIAL_MULT : sum[k]!;
    sum[k] = Math.floor(v + 1e-9);
    if (sum[k] === 0) delete sum[k];
  }
  return sum;
}
