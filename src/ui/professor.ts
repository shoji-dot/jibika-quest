// 教授の部屋：転生・クラスチェンジ・昇進試験（v0.3.0：設計レビュー52 AA1 改訂・AA2・AA5 E1、設計レビュー56）
import { CLASS_SKILLS, classSkillOf } from '../systems/classSkills';
import { bus, curClass, derived, ear, gainItem, rebirths, store } from '../game/store';
import { fmtNum } from '../systems/format';
import { expToNext, LEVEL_CAP, pointsPerLevel } from '../systems/progression';
import { QUIZZES, shuffledOrder, type QuizDef } from '../systems/quests';
import { canRebirth, CLASSES, classOf, EXAM_QUESTIONS, nextClass, rebirth, REBIRTH_LEVEL, REBIRTH_POINTS_PER, RESPEC_ITEM, TOP_TITLE, type ClassDef } from '../systems/rebirth';

const esc = (s: string) => s.replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' })[c]!);

// 画面の状態（教授の部屋を閉じると最初に戻る）
let step: 'top' | 'confirm1' | 'confirm2' | 'exam' | 'result' = 'top';
let exam: { qs: QuizDef[]; orders: number[][]; i: number; right: number; picked: number | null; to: ClassDef } | null = null;
let lastResult = '';

export function resetProfessor(): void {
  // 試験の途中で閉じても、クラスは上がっている（お祝いだけ出す）
  if (exam) bus.emit('classChange', { classId: exam.to.id, pop: !!exam.to.pop });
  step = 'top';
  exam = null;
  lastResult = '';
}

function classTable(): string {
  const r = rebirths();
  const skills = Object.values(CLASS_SKILLS).map((k) => `<p class="note">技「${esc(k.name)}」：${esc(k.desc)}（待ち ${k.cooldown} 秒。右下の上のボタン）</p>`).join('');
  return `<div class="card">${CLASSES.map((c) => {
    const sk = classSkillOf(c.id); // クラスの技（v0.3.4）
    const eff = [c.statPct > 0 ? `全能力値＋${Math.round(c.statPct * 100)}%` : 'なし', c.moneyPct ? `研究費＋${Math.round(c.moneyPct * 100)}%` : '', c.movePct ? `足＋${Math.round(c.movePct * 100)}%` : '', sk ? `技「${sk.name}」` : '']
      .filter(Boolean).join('・');
    const now = classOf(r).id === c.id;
    return `<div class="stat ${now ? 'now' : ''}"><span>${now ? '▶ ' : ''}${esc(c.name)}</span><span class="note">転生${c.minRebirths}回　${esc(eff)}</span></div>`;
  }).join('')}${skills}</div>`;
}

export function professorBody(): string {
  const e = ear();
  const r = rebirths();
  const cls = curClass();
  const nx = nextClass(r);
  const head = `<div class="card">
    <div class="stat"><span>クラス</span><span class="v">${esc(cls.name)}</span></div>
    <div class="stat"><span>転生</span><span class="v">${r} 回</span></div>
    <div class="stat"><span>レベル</span><span class="v">${e.level} / ${LEVEL_CAP}</span></div>
    <div class="stat"><span>次のクラス</span><span class="v">${nx ? `${esc(nx.name)}（転生${nx.minRebirths}回）` : 'いちばん上'}</span></div>
  </div>`;
  if (step === 'confirm1') {
    return `<p>教授「本当に、研修をやり直すのか？」</p>
      <div class="card"><p>レベルが1に戻ります（経験値も0）。</p>
      <p>残るもの：振った能力値・残りのポイント・装備・道具・素材・研究費・魔法・仲間・物語の進み</p>
      <p>もらえるもの：能力値のポイント＋${fmtNum(REBIRTH_POINTS_PER * (r + 1))}、「白紙の研修計画書」1枚</p>
      <p>これから：レベルアップのポイントが1レベル ${pointsPerLevel(r + 1)}。必要な経験値は今の3倍（Lv1→2 は ${fmtNum(expToNext(1, r + 1))}）</p></div>
      <div class="row"><button class="mini" data-reb="confirm2">転生する</button><button class="mini" data-reb="top">やめる</button></div>`;
  }
  if (step === 'confirm2') {
    return `<p>教授「……最後にもう一度聞く。後戻りはできないぞ」</p>
      <div class="row"><button class="mini" data-reb="do">はい、転生します</button><button class="mini" data-reb="top">やめる</button></div>`;
  }
  if (step === 'exam' && exam) {
    const q = exam.qs[exam.i];
    const order = exam.orders[exam.i];
    const answered = exam.picked !== null;
    const btns = order.map((ci) => {
      const cls2 = answered ? (ci === 0 ? 'right' : ci === exam!.picked ? 'wrong' : '') : '';
      return `<button class="mini quiz-choice ${cls2}" data-exam="${ci}" ${answered ? 'disabled' : ''}>${esc(q.choices[ci])}</button>`;
    }).join('');
    return `<h3>昇進試験（${exam.i + 1} / ${exam.qs.length}）</h3>
      <p>教授「${esc(exam.to.name)}になる前に、確かめておこう」</p>
      <div class="card"><p><b>${esc(q.question)}</b></p><div class="row wrap">${btns}</div>
      ${answered ? `<p>${exam.picked === 0 ? '正解！' : '惜しい。'}${esc(q.explain)}</p><p class="note">出典：${esc(q.source)}</p>
        <button class="mini" data-exam-next>${exam.i + 1 < exam.qs.length ? '次の問題' : '結果を見る'}</button>` : ''}</div>
      <p class="note">このゲームは医師の監修を受けていません。説明は公開されている資料の要約で、正確さを保証するものではありません。</p>`;
  }
  if (step === 'result') {
    return `${head}<div class="card"><p>${lastResult}</p></div><button class="mini" data-reb="top">戻る</button>`;
  }
  const can = canRebirth(e.level);
  return `${head}
    <p>教授「Lv${REBIRTH_LEVEL} まで来たら、研修を最初からやり直せる。力は残る。やり直すたびに、もっと上へ行ける」</p>
    ${can ? '<button class="mini" data-reb="confirm1">転生する</button>' : `<p class="note">転生は Lv${REBIRTH_LEVEL} から。</p>`}
    <h3>クラス</h3>${classTable()}
    <p class="note">クラスの名前は医師の立場をモチーフにした演出です。</p>`;
}

function finishExam(): void {
  if (!exam) return;
  const all = exam.right === exam.qs.length;
  const s = store.data!.series;
  if (all && !s.titles.includes(TOP_TITLE)) s.titles.unshift(TOP_TITLE);
  lastResult = `${esc(exam.to.name)}に昇進した！（${exam.right} / ${exam.qs.length} 問正解${all ? '。称号「首席」' : ''}）`;
  bus.emit('classChange', { classId: exam.to.id, pop: !!exam.to.pop });
  exam = null;
  step = 'result';
}

export function bindProfessor(el: HTMLElement, rerender: () => void): void {
  el.querySelectorAll<HTMLButtonElement>('[data-reb]').forEach((b) =>
    b.addEventListener('click', () => {
      const v = b.dataset.reb!;
      if (v === 'do') {
        const e = ear();
        const r = rebirths();
        const res = rebirth(e, r);
        if (!res) return;
        store.data!.series.rebirths = res.count;
        gainItem(RESPEC_ITEM, 1);
        e.hp = Math.min(e.hp, derived().maxHp); // レベル1に戻って最大HPが下がる
        bus.emit('rebirth', { count: res.count });
        if (res.promoted) {
          // 昇進試験（等級Aの教授の質問から3問。間違えてもクラスは上がる）
          const qs = [...QUIZZES].sort(() => Math.random() - 0.5).slice(0, EXAM_QUESTIONS);
          exam = { qs, orders: qs.map((q) => shuffledOrder(q.choices.length, Math.random)), i: 0, right: 0, picked: null, to: res.after };
          step = 'exam';
        } else {
          lastResult = `転生した！（${res.count} 回目）能力値のポイント＋${fmtNum(res.points)}、白紙の研修計画書を1枚もらった`;
          step = 'result';
        }
        bus.emit('hud');
      } else {
        step = v as typeof step;
      }
      rerender();
    }),
  );
  el.querySelectorAll<HTMLButtonElement>('[data-exam]').forEach((b) =>
    b.addEventListener('click', () => {
      if (!exam || exam.picked !== null) return;
      exam.picked = Number(b.dataset.exam);
      if (exam.picked === 0) exam.right++;
      rerender();
    }),
  );
  el.querySelector<HTMLButtonElement>('[data-exam-next]')?.addEventListener('click', () => {
    if (!exam) return;
    if (exam.i + 1 < exam.qs.length) {
      exam.i++;
      exam.picked = null;
    } else finishExam();
    rerender();
  });
}
