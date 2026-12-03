// 依頼（クエスト）。v0.2.9：設計レビュー44 第2部（T2〜T5）。Phaser に依存しない純粋ロジック。数値はすべて仮。
// 医師あるあるの依頼はコミカルな演出にとどめ、疲れた状態での診療を肯定する内容は入れない（Instruction 7-3）。
// 教授の質問に使うのは、台帳で等級Aの項目だけ。解説には出典の名前を添える（設計レビュー39 P1）。

export type QuestKind = 'hunt' | 'cerumen' | 'deliver' | 'visit' | 'petHunt';

export interface QuestReward {
  money?: number;
  exp?: number;
  items?: Record<string, number>; // 道具
  mats?: Record<string, number>; // 素材
  buff?: { kind: 'exp' | 'speed'; sec: number };
  title?: string;
  statPoint?: number; // 能力値のポイント
}

export interface QuestDef {
  id: string;
  name: string;
  kind: QuestKind;
  desc: string;
  /** 討伐：敵の種類ごとの数。耳垢・仲間と見回り：{ any: 数 } */
  need: Record<string, number>;
  /** 納品・届け物で渡すもの（素材 m_… と道具 i_…） */
  give?: Record<string, number>;
  /** 届け物の相手（交換 NPC の id） */
  to?: string;
  reward: QuestReward;
  repeat: boolean;
  /** 受けられる条件 */
  req?: 'isthmus' | 'pet' | 'cave';
  /** 依頼主（掲示板に出す名前） */
  from: string;
}

export const QUESTS: QuestDef[] = [
  {
    id: 'q_hoteri', name: '炎症の見回り', kind: 'hunt', from: '集落の見張り',
    desc: '外耳道のホテリを10体鎮めてほしい。', need: { hoteri: 10 },
    reward: { money: 60, exp: 40 }, repeat: true,
  },
  {
    id: 'q_cerumen', name: '耳垢の掃除当番', kind: 'cerumen', from: '峡部の耳垢掃除屋',
    desc: '耳垢の塊を8つ吸い取ってほしい（吸引の杖で）。', need: { any: 8 },
    reward: { money: 40, items: { i_onigiri: 2 } }, repeat: true,
  },
  {
    id: 'q_bacteria', name: '起炎菌の調査', kind: 'hunt', from: '教授',
    desc: 'ニューモ兄弟・ヘモフィ・モラクセ姉妹を5体ずつ鎮めて、様子を調べてきてくれ。',
    need: { pneumo: 5, hflu: 5, morax: 5 },
    reward: { money: 150, buff: { kind: 'exp', sec: 600 } }, repeat: false, req: 'isthmus',
  },
  {
    id: 'q_journal', name: '抄読会の準備', kind: 'deliver', from: '研修医の先輩',
    desc: '抄読会の資料づくりを手伝って！ 熱のかけら3つと青い殻のかけら3つがほしい。',
    need: {}, give: { m_heat: 3, m_shell: 3 },
    reward: { money: 100, exp: 80, title: '抄読会の常連' }, repeat: false,
  },
  {
    id: 'q_gift', name: '毛の林への差し入れ', kind: 'visit', from: '薬剤部の調合師',
    desc: '毛の林の番人に、当直のおにぎりを1つ届けてほしい。', need: {}, give: { i_onigiri: 1 }, to: 't_hairwood',
    reward: { money: 80, mats: { m_feather: 3 } }, repeat: false, req: 'isthmus',
  },
  {
    id: 'q_petpatrol', name: '仲間と見回り', kind: 'petHunt', from: '響きの民の長老',
    desc: '仲間を出したまま、敵を20体鎮めておくれ（仲間が鎮めた敵も数える）。', need: { any: 20 },
    reward: { statPoint: 1 }, repeat: false, req: 'pet',
  },
  // 耳垢の洞窟（v0.2.10：設計レビュー46 6章。数値は仮）
  {
    id: 'q_cave', name: '洞窟の調査', kind: 'hunt', from: '教授',
    desc: '軟骨部の壁の奥に洞窟があるらしい。アエルギ・スタフィ房・ニゲルを5体ずつ鎮めて、様子を見てきてくれ。',
    need: { aeru: 5, staph: 5, niger: 5 },
    reward: { money: 200, exp: 150 }, repeat: false, req: 'cave',
  },
  {
    id: 'q_spores', name: '黒い胞子の採取', kind: 'deliver', from: '薬剤部の調合師',
    desc: '調べものに使うから、黒い胞子を5つ届けてほしい。', need: {}, give: { m_spore: 5 },
    reward: { money: 70, exp: 30 }, repeat: true, req: 'cave',
  },
];

export const QUEST_ACTIVE_MAX = 3; // 同時に受けられる依頼の数

export interface ActiveQuest {
  id: string;
  prog: Record<string, number>;
}

export interface QuestLog {
  active: ActiveQuest[];
  done: Record<string, number>; // 終えた回数（教授の質問は正解1・不正解2…の区別なく回数）
}

export function emptyQuestLog(): QuestLog {
  return { active: [], done: {} };
}

export function questDef(id: string): QuestDef | undefined {
  return QUESTS.find((q) => q.id === id);
}

export interface QuestCtx {
  isthmusOpen: boolean;
  hasPet: boolean;
  /** 主人公のレベル（洞窟の依頼は Lv5 から） */
  level?: number;
}

/** 洞窟の依頼を受けられるレベル（洞窟に入れるレベルと同じ：設計レビュー46 V2） */
export const QUEST_CAVE_LEVEL = 5;

/** 受けられない理由（受けられるなら null） */
export function acceptBlock(log: QuestLog, q: QuestDef, ctx: QuestCtx): string | null {
  if (log.active.some((a) => a.id === q.id)) return '受けている';
  if (!q.repeat && (log.done[q.id] ?? 0) > 0) return '終えた';
  if (q.req === 'isthmus' && !ctx.isthmusOpen) return '峡部の先へ行けるようになってから';
  if (q.req === 'pet' && !ctx.hasPet) return '仲間ができてから';
  if (q.req === 'cave' && (ctx.level ?? 0) < QUEST_CAVE_LEVEL) return `Lv${QUEST_CAVE_LEVEL} になってから`;
  if (log.active.length >= QUEST_ACTIVE_MAX) return `同時に受けられるのは${QUEST_ACTIVE_MAX}つまで`;
  return null;
}

export function accept(log: QuestLog, q: QuestDef, ctx: QuestCtx): string | null {
  const b = acceptBlock(log, q, ctx);
  if (b) return b;
  log.active.push({ id: q.id, prog: {} });
  return null;
}

export function abandon(log: QuestLog, id: string): void {
  log.active = log.active.filter((a) => a.id !== id);
}

/** 進み具合で終わったか（討伐・耳垢・仲間と見回り）。納品は持ち物で、届け物は届けたかで決まる */
export function isComplete(a: ActiveQuest, q: QuestDef, have?: (id: string) => number): boolean {
  if (q.kind === 'deliver') return Object.entries(q.give ?? {}).every(([id, n]) => (have?.(id) ?? 0) >= n);
  if (q.kind === 'visit') return (a.prog.visited ?? 0) > 0;
  return Object.entries(q.need).every(([k, n]) => (a.prog[k] ?? 0) >= n);
}

/**
 * 敵を倒したときの進み具合。petOut：仲間を出しているか。
 * 新しく達成した依頼の id を返す（お知らせ用）
 */
export function onKill(log: QuestLog, kind: string, petOut: boolean): string[] {
  const done: string[] = [];
  for (const a of log.active) {
    const q = questDef(a.id);
    if (!q) continue;
    const before = isComplete(a, q);
    if (q.kind === 'hunt' && q.need[kind] !== undefined) a.prog[kind] = Math.min(q.need[kind], (a.prog[kind] ?? 0) + 1);
    if (q.kind === 'petHunt' && petOut) a.prog.any = Math.min(q.need.any, (a.prog.any ?? 0) + 1);
    if (!before && (q.kind === 'hunt' || q.kind === 'petHunt') && isComplete(a, q)) done.push(q.id);
  }
  return done;
}

/** 耳垢を吸い取ったときの進み具合 */
export function onCerumen(log: QuestLog): string[] {
  const done: string[] = [];
  for (const a of log.active) {
    const q = questDef(a.id);
    if (!q || q.kind !== 'cerumen') continue;
    const before = isComplete(a, q);
    a.prog.any = Math.min(q.need.any, (a.prog.any ?? 0) + 1);
    if (!before && isComplete(a, q)) done.push(q.id);
  }
  return done;
}

/** 届け物：相手に会ったとき、渡す物を持っていれば渡して達成。達成した依頼の id を返す */
export function onVisit(
  log: QuestLog,
  traderId: string,
  have: (id: string) => number,
  take: (id: string, n: number) => void,
): string[] {
  const done: string[] = [];
  for (const a of log.active) {
    const q = questDef(a.id);
    if (!q || q.kind !== 'visit' || q.to !== traderId || (a.prog.visited ?? 0) > 0) continue;
    if (!Object.entries(q.give ?? {}).every(([id, n]) => have(id) >= n)) continue;
    for (const [id, n] of Object.entries(q.give ?? {})) take(id, n);
    a.prog.visited = 1;
    done.push(q.id);
  }
  return done;
}

/** 報告できない理由（できるなら null） */
export function reportBlock(log: QuestLog, id: string, have: (id: string) => number): string | null {
  const a = log.active.find((v) => v.id === id);
  const q = questDef(id);
  if (!a || !q) return '受けていない';
  if (!isComplete(a, q, have)) return q.kind === 'deliver' ? '届ける物が足りない' : 'まだ終わっていない';
  return null;
}

/** 報告する。納品の物は take で渡す。報酬を返す（与えるのは呼び出し側） */
export function report(
  log: QuestLog,
  id: string,
  have: (id: string) => number,
  take: (id: string, n: number) => void,
): QuestReward | string {
  const b = reportBlock(log, id, have);
  if (b) return b;
  const q = questDef(id)!;
  if (q.kind === 'deliver') for (const [k, n] of Object.entries(q.give ?? {})) take(k, n);
  abandon(log, id);
  log.done[id] = (log.done[id] ?? 0) + 1;
  return q.reward;
}

/** 進み具合の文字（例「ホテリ 3/10」） */
export function progressText(a: ActiveQuest, q: QuestDef, names: (k: string) => string, have?: (id: string) => number): string {
  if (q.kind === 'deliver') return Object.entries(q.give ?? {}).map(([id, n]) => `${names(id)} ${Math.min(n, have?.(id) ?? 0)}/${n}`).join('・');
  if (q.kind === 'visit') return (a.prog.visited ?? 0) > 0 ? '届けた' : 'まだ届けていない';
  return Object.entries(q.need).map(([k, n]) => `${names(k)} ${a.prog[k] ?? 0}/${n}`).join('・');
}

// ---------------- 教授の突然の質問（T4・T5） ----------------

export interface QuizDef {
  id: string;
  question: string;
  choices: string[]; // 1つ目が正解（画面では並べ替える）
  explain: string;
  source: string;
  ledger: string;
}

export const QUIZZES: QuizDef[] = [
  {
    id: 'qz_eac', question: '外耳道の外側1/3は？',
    choices: ['軟骨部', '骨部', '膜性部'],
    explain: '外耳道は、外側1/3が軟骨部、内側2/3が骨部とされています（多くの資料による。比率の書き方が異なる資料もあります）。',
    source: 'StatPearls（外耳道の章）、Radiopaedia「External auditory canal」ほか', ledger: 'MED-EAC-01',
  },
  {
    id: 'qz_isthmus', question: '外耳道で最も狭いのは？',
    choices: ['骨部と軟骨部の移行部（峡部）', '外耳孔', '鼓膜の直前'],
    explain: '骨部と軟骨部の移行部（峡部）が最も狭く、耳垢が詰まりやすい場所です。',
    source: 'StatPearls（外耳道の章）', ledger: 'MED-EAC-03',
  },
  {
    id: 'qz_ossicles', question: '耳小骨を鼓膜側から順に並べると？',
    choices: ['ツチ骨→キヌタ骨→アブミ骨', 'キヌタ骨→ツチ骨→アブミ骨', 'アブミ骨→キヌタ骨→ツチ骨'],
    explain: 'ツチ骨は鼓膜に付き、振動をキヌタ骨→アブミ骨へ伝えます。アブミ骨の底板が前庭窓に作用して、内耳の液を動かします。',
    source: 'StatPearls「Ear Ossicles」', ledger: 'MED-ME-03',
  },
  {
    id: 'qz_aom', question: '急性中耳炎の起炎菌で最も多い細菌は？',
    choices: ['肺炎球菌', '黄色ブドウ球菌', '緑膿菌'],
    explain: '細菌では肺炎球菌が最も多く、次いで無莢膜型インフルエンザ菌、モラクセラ・カタラーリスとされています。年齢層で順位が異なるとする資料もあります。',
    source: 'StatPearls「Acute Otitis Media」ほか', ledger: 'MED-AOM-02',
  },
];

export const QUIZ_REWARD_RIGHT: QuestReward = { money: 50, exp: 30 };
export const QUIZ_REWARD_WRONG: QuestReward = { exp: 10 };

/** 答える。1問1回。報酬を返す（答え済みなら null） */
export function answerQuiz(log: QuestLog, quizId: string, choiceIndex: number): { right: boolean; reward: QuestReward } | null {
  if ((log.done[quizId] ?? 0) > 0) return null;
  const right = choiceIndex === 0;
  log.done[quizId] = 1;
  return { right, reward: right ? QUIZ_REWARD_RIGHT : QUIZ_REWARD_WRONG };
}

/** 選択肢の並べ替え（rng は 0〜1）。元の番号を返す（0 が正解） */
export function shuffledOrder(n: number, rng: () => number): number[] {
  const a = Array.from({ length: n }, (_, i) => i);
  for (let i = n - 1; i > 0; i--) {
    const j = Math.floor(rng() * (i + 1));
    [a[i], a[j]] = [a[j], a[i]];
  }
  return a;
}
