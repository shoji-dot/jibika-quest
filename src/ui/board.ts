// 依頼の掲示板と「依頼」タブ（v0.2.9：設計レビュー44 T2〜T5）
import { ENEMIES, ITEMS } from '../data/gameData';
import { MATERIALS, TRADERS } from '../data/materials';
import { addBuff } from '../systems/exchange';
import { fmtNum } from '../systems/format';
import {
  accept, acceptBlock, abandon, answerQuiz, isComplete, progressText, questDef, QUEST_ACTIVE_MAX, QUESTS, QUIZZES,
  report, shuffledOrder, type QuestDef, type QuestReward,
} from '../systems/quests';
import { addItem, bus, ear, gainItem, itemCount, store } from '../game/store';
import { toast } from './hud';

const esc = (s: string) => s.replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c]!);

/** 素材（m_…）と道具（i_…）の数 */
function have(id: string): number {
  const e = ear();
  return id.startsWith('m_') ? e.materials[id] ?? 0 : itemCount(id);
}
function take(id: string, n: number): void {
  const e = ear();
  if (id.startsWith('m_')) e.materials[id] = Math.max(0, (e.materials[id] ?? 0) - n);
  else addItem(id, -n);
}

/** 進み具合に出す名前 */
function nameOf(q: QuestDef) {
  return (k: string): string => {
    if (k === 'any') return q.kind === 'cerumen' ? '耳垢の塊' : '敵（仲間を出したまま）';
    if (k.startsWith('m_')) return MATERIALS[k]?.name ?? k;
    if (k.startsWith('i_')) return ITEMS[k]?.name ?? k;
    return Object.values(ENEMIES).find((d) => d.kind === k)?.name ?? k;
  };
}

function rewardText(r: QuestReward): string {
  const parts: string[] = [];
  if (r.money) parts.push(`研究費${fmtNum(r.money)}`);
  if (r.exp) parts.push(`経験値${fmtNum(r.exp)}`);
  for (const [id, n] of Object.entries(r.items ?? {})) parts.push(`${ITEMS[id]?.name ?? id}×${n}`);
  for (const [id, n] of Object.entries(r.mats ?? {})) parts.push(`${MATERIALS[id]?.name ?? id}×${n}`);
  if (r.buff) parts.push(r.buff.kind === 'exp' ? `${r.buff.sec / 60}分間 経験値1.5倍` : `${r.buff.sec / 60}分間 移動＋25%`);
  if (r.title) parts.push(`称号「${r.title}」`);
  if (r.statPoint) parts.push(`能力値のポイント＋${r.statPoint}`);
  return parts.join('・');
}

/** 報酬を与える。経験値はフィールドでレベルアップの処理をする */
function giveReward(r: QuestReward): void {
  const e = ear();
  if (r.money) e.money += r.money;
  if (r.exp) bus.emit('questExp', { amount: r.exp });
  // 道具は持てる数まで（v0.2.12 設計レビュー49 X3）。持ちきれない分は受け取れない
  for (const [id, n] of Object.entries(r.items ?? {})) {
    if (gainItem(id, n) < n) bus.emit('toast', { text: `${ITEMS[id]?.name ?? id}は持ちきれない分を受け取れなかった`, kind: 'warn' });
  }
  for (const [id, n] of Object.entries(r.mats ?? {})) e.materials[id] = (e.materials[id] ?? 0) + n;
  if (r.buff) addBuff(e.buffs, r.buff.kind, r.buff.sec);
  if (r.title) {
    const titles = store.data!.series.titles;
    if (!titles.includes(r.title)) titles.unshift(r.title);
  }
  if (r.statPoint) e.statPoints += r.statPoint;
  bus.emit('hud');
}

function ctx() {
  const e = ear();
  return { isthmusOpen: !!e.flags.isthmusOpen, hasPet: e.companions.length > 0, level: e.level };
}

// 教授の質問を表示中のとき
let quiz: { id: string; order: number[]; picked?: number } | null = null;

/** 掲示板の中身 */
export function boardBody(): string {
  const e = ear();
  const log = e.questLog;
  if (quiz) return quizBody();
  const active = log.active.map((a) => {
    const q = questDef(a.id);
    if (!q) return '';
    const done = isComplete(a, q, have);
    return `<div class="card ${done ? 'selected' : ''}"><div class="row"><b>${esc(q.name)}</b><span class="spacer"></span>
        ${done ? `<button class="mini" data-report="${q.id}">報告する</button>` : `<button class="mini" data-abandon="${q.id}">やめる</button>`}</div>
      <p>${esc(q.desc)}</p>
      <p>進み具合：${esc(progressText(a, q, nameOf(q), have))}</p>
      <p class="note">報酬：${esc(rewardText(q.reward))}</p></div>`;
  }).join('');
  const open = QUESTS.filter((q) => !log.active.some((a) => a.id === q.id) && !(!q.repeat && (log.done[q.id] ?? 0) > 0)).map((q) => {
    const block = acceptBlock(log, q, ctx());
    return `<div class="card ${block && block !== `同時に受けられるのは${QUEST_ACTIVE_MAX}つまで` ? 'locked' : ''}"><div class="row"><b>${esc(q.name)}</b>
        <span class="note">（${esc(q.from)}・${q.repeat ? '何度でも' : '1回'}）</span><span class="spacer"></span>
        <button class="mini" data-accept="${q.id}" ${block ? 'disabled' : ''}>受ける</button></div>
      <p>${esc(q.desc)}</p>
      <p class="note">報酬：${esc(rewardText(q.reward))}${block ? `　※${esc(block)}` : ''}</p></div>`;
  }).join('');
  const quizzes = QUIZZES.filter((z) => (log.done[z.id] ?? 0) === 0).map((z) =>
    `<div class="card"><div class="row"><b>教授の突然の質問</b><span class="spacer"></span><button class="mini" data-quiz="${z.id}">答える</button></div>
      <p class="note">3択。正解：研究費50・経験値30／不正解：経験値10（1問1回）</p></div>`).join('');
  return `<p>掲示板「集落からの依頼。受けられるのは同時に${QUEST_ACTIVE_MAX}つまで。終わったらここで報告を」</p>
    <h3>受けている依頼（${log.active.length}/${QUEST_ACTIVE_MAX}）</h3>${active || '<div class="card"><p>まだない。</p></div>'}
    <h3>受けられる依頼</h3>${open || '<div class="card"><p>今はない。</p></div>'}
    ${quizzes ? `<h3>教授の突然の質問</h3>${quizzes}` : ''}`;
}

function quizBody(): string {
  const z = QUIZZES.find((v) => v.id === quiz!.id)!;
  const answered = quiz!.picked !== undefined;
  const btns = quiz!.order.map((orig) => {
    const mark = answered ? (orig === 0 ? ' ◯' : orig === quiz!.picked ? ' ✕' : '') : '';
    return `<button class="quiz-choice ${answered && orig === 0 ? 'right' : ''}" data-choice="${orig}" ${answered ? 'disabled' : ''}>${esc(z.choices[orig])}${mark}</button>`;
  }).join('');
  const result = answered
    ? `<div class="card"><p><b>${quiz!.picked === 0 ? '正解！' : '残念…'}</b></p>
        <p>${esc(z.explain)}</p><p class="note">出典：${esc(z.source)}</p>
        <p class="note">このゲームは医師の監修を受けていません。診察や治療の判断には使わないでください。</p></div>
       <button class="btn-wide" data-quiz-close>掲示板に戻る</button>`
    : '';
  return `<p>教授「ちょっといいかね。${esc(z.question)}」</p><div class="quiz-choices">${btns}</div>${result}`;
}

/** 掲示板のボタン。rerender で描き直す */
export function bindBoard(el: HTMLElement, rerender: () => void): void {
  const e = ear();
  el.querySelectorAll<HTMLButtonElement>('[data-accept]').forEach((b) =>
    b.addEventListener('click', () => {
      const q = questDef(b.dataset.accept!)!;
      const err = accept(e.questLog, q, ctx());
      toast(err ?? `依頼「${q.name}」を受けた`, err ? 'warn' : 'good');
      rerender();
    }),
  );
  el.querySelectorAll<HTMLButtonElement>('[data-abandon]').forEach((b) =>
    b.addEventListener('click', () => {
      abandon(e.questLog, b.dataset.abandon!);
      rerender();
    }),
  );
  el.querySelectorAll<HTMLButtonElement>('[data-report]').forEach((b) =>
    b.addEventListener('click', () => {
      const id = b.dataset.report!;
      const r = report(e.questLog, id, have, take);
      if (typeof r === 'string') {
        toast(r, 'warn');
      } else {
        giveReward(r);
        toast(`依頼「${questDef(id)!.name}」の報酬：${rewardText(r)}`, 'good');
      }
      rerender();
    }),
  );
  el.querySelectorAll<HTMLButtonElement>('[data-quiz]').forEach((b) =>
    b.addEventListener('click', () => {
      quiz = { id: b.dataset.quiz!, order: shuffledOrder(3, Math.random) };
      rerender();
    }),
  );
  el.querySelectorAll<HTMLButtonElement>('[data-choice]').forEach((b) =>
    b.addEventListener('click', () => {
      if (!quiz || quiz.picked !== undefined) return;
      const pick = Number(b.dataset.choice);
      const r = answerQuiz(e.questLog, quiz.id, pick);
      quiz.picked = pick;
      if (r) giveReward(r.reward);
      rerender();
    }),
  );
  el.querySelector<HTMLButtonElement>('[data-quiz-close]')?.addEventListener('click', () => {
    quiz = null;
    rerender();
  });
}

/** 掲示板を閉じたら、教授の質問の表示は終わり（答える前に閉じたら、もう一度答えられる） */
export function resetBoard(): void {
  quiz = null;
}

/** メニューの「依頼」タブ（見るだけ） */
export function questTabBody(): string {
  const log = ear().questLog;
  const rows = log.active.map((a) => {
    const q = questDef(a.id);
    if (!q) return '';
    const done = isComplete(a, q, have);
    return `<div class="card ${done ? 'selected' : ''}"><div class="row"><b>${esc(q.name)}</b><span class="spacer"></span>
      <span class="note">${done ? '達成！掲示板で報告' : ''}</span></div>
      <p>${esc(q.desc)}</p><p>進み具合：${esc(progressText(a, q, nameOf(q), have))}</p>
      ${q.kind === 'visit' && q.to ? `<p class="note">届け先：${esc(TRADERS.find((t) => t.id === q.to)?.name ?? '')}</p>` : ''}</div>`;
  }).join('');
  const done = Object.entries(log.done).filter(([id]) => questDef(id)).map(([id, n]) => `${esc(questDef(id)!.name)}（${n}回）`).join('、');
  return `<p class="note">依頼は集落の掲示板（集落の真ん中）で受けて、報告します。</p>
    ${rows || '<div class="card"><p>受けている依頼はない。</p></div>'}
    ${done ? `<p class="note">終えた依頼：${done}</p>` : ''}`;
}
