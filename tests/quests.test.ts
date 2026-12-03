// 依頼（v0.2.9：設計レビュー44）
import { describe, expect, it } from 'vitest';
import {
  accept, acceptBlock, answerQuiz, emptyQuestLog, isComplete, onCerumen, onKill, onVisit, questDef, QUEST_ACTIVE_MAX,
  QUESTS, QUIZZES, report, shuffledOrder,
} from '../src/systems/quests';
import { createNewSave, migrate } from '../src/systems/save';
import { ENEMIES, ITEMS } from '../src/data/gameData';
import { MATERIALS, TRADERS } from '../src/data/materials';

const CTX = { isthmusOpen: true, hasPet: true, level: 10 };
const q = (id: string) => questDef(id)!;

describe('受ける', () => {
  it('同時に3つまで。受けている依頼・終えた1回きりの依頼は受けられない', () => {
    const log = emptyQuestLog();
    expect(accept(log, q('q_hoteri'), CTX)).toBeNull();
    expect(accept(log, q('q_hoteri'), CTX)).toBe('受けている');
    accept(log, q('q_cerumen'), CTX);
    accept(log, q('q_journal'), CTX);
    expect(log.active.length).toBe(QUEST_ACTIVE_MAX);
    expect(acceptBlock(log, q('q_bacteria'), CTX)).toBe('同時に受けられるのは3つまで');
    log.done.q_gift = 1;
    log.active = [];
    expect(acceptBlock(log, q('q_gift'), CTX)).toBe('終えた');
  });
  it('条件：峡部の開通後・仲間ができてから', () => {
    const log = emptyQuestLog();
    expect(acceptBlock(log, q('q_bacteria'), { isthmusOpen: false, hasPet: true })).toBe('峡部の先へ行けるようになってから');
    expect(acceptBlock(log, q('q_petpatrol'), { isthmusOpen: true, hasPet: false })).toBe('仲間ができてから');
    expect(acceptBlock(log, q('q_cave'), { isthmusOpen: true, hasPet: true, level: 4 })).toBe('Lv5 になってから');
    expect(acceptBlock(log, q('q_cave'), { isthmusOpen: true, hasPet: true, level: 5 })).toBeNull();
  });
});

describe('進み具合', () => {
  it('討伐：決まった敵だけ数え、必要数で止まる。達成したときだけ知らせる', () => {
    const log = emptyQuestLog();
    accept(log, q('q_hoteri'), CTX);
    for (let i = 0; i < 9; i++) expect(onKill(log, 'hoteri', false)).toEqual([]);
    onKill(log, 'pneumo', false);
    expect(onKill(log, 'hoteri', false)).toEqual(['q_hoteri']);
    expect(onKill(log, 'hoteri', false)).toEqual([]);
    expect(log.active[0].prog.hoteri).toBe(10);
  });
  it('仲間と見回り：仲間を出しているときだけ数える', () => {
    const log = emptyQuestLog();
    accept(log, q('q_petpatrol'), CTX);
    onKill(log, 'hflu', false);
    onKill(log, 'hflu', true);
    expect(log.active[0].prog.any).toBe(1);
  });
  it('耳垢', () => {
    const log = emptyQuestLog();
    accept(log, q('q_cerumen'), CTX);
    for (let i = 0; i < 7; i++) onCerumen(log);
    expect(onCerumen(log)).toEqual(['q_cerumen']);
  });
  it('届け物：相手に会ったとき、おにぎりを持っていれば渡す', () => {
    const log = emptyQuestLog();
    accept(log, q('q_gift'), CTX);
    let onigiri = 0;
    const have = () => onigiri;
    const take = (_id: string, n: number) => (onigiri -= n);
    expect(onVisit(log, 't_hairwood', have, take)).toEqual([]);
    onigiri = 2;
    expect(onVisit(log, 't_elder', have, take)).toEqual([]);
    expect(onVisit(log, 't_hairwood', have, take)).toEqual(['q_gift']);
    expect(onigiri).toBe(1);
    expect(onVisit(log, 't_hairwood', have, take)).toEqual([]); // 2回は渡さない
  });
});

describe('報告', () => {
  it('納品：持っていれば報告でき、素材を渡す。報酬を返し、1回きりは終えた扱い', () => {
    const log = emptyQuestLog();
    accept(log, q('q_journal'), CTX);
    const mats: Record<string, number> = { m_heat: 3, m_shell: 2 };
    const have = (id: string) => mats[id] ?? 0;
    const take = (id: string, n: number) => (mats[id] -= n);
    expect(report(log, 'q_journal', have, take)).toBe('届ける物が足りない');
    mats.m_shell = 5;
    const r = report(log, 'q_journal', have, take);
    expect(r).toEqual({ money: 100, exp: 80, title: '抄読会の常連' });
    expect(mats).toEqual({ m_heat: 0, m_shell: 2 });
    expect(log.done.q_journal).toBe(1);
    expect(acceptBlock(log, q('q_journal'), CTX)).toBe('終えた');
  });
  it('何度でもの依頼は、報告のあとまた受けられる', () => {
    const log = emptyQuestLog();
    accept(log, q('q_hoteri'), CTX);
    for (let i = 0; i < 10; i++) onKill(log, 'hoteri', false);
    expect(report(log, 'q_hoteri', () => 0, () => {})).toEqual({ money: 60, exp: 40 });
    expect(accept(log, q('q_hoteri'), CTX)).toBeNull();
    expect(isComplete(log.active[0], q('q_hoteri'))).toBe(false);
  });
});

describe('教授の突然の質問', () => {
  it('4問（T4・T5）。1つ目が正解。1問1回', () => {
    expect(QUIZZES.map((z) => z.ledger)).toEqual(['MED-EAC-01', 'MED-EAC-03', 'MED-ME-03', 'MED-AOM-02']);
    const log = emptyQuestLog();
    expect(answerQuiz(log, 'qz_aom', 0)).toEqual({ right: true, reward: { money: 50, exp: 30 } });
    expect(answerQuiz(log, 'qz_aom', 1)).toBeNull();
    expect(answerQuiz(log, 'qz_isthmus', 2)).toEqual({ right: false, reward: { exp: 10 } });
    for (const z of QUIZZES) {
      expect(z.choices.length).toBe(3);
      expect(z.source.length).toBeGreaterThan(0);
    }
  });
  it('並べ替えは 0〜2 をすべて含む', () => {
    let k = 0;
    const seq = [0.9, 0.1, 0.5];
    expect([...shuffledOrder(3, () => seq[k++ % 3])].sort()).toEqual([0, 1, 2]);
  });
});

describe('データとセーブ', () => {
  it('依頼に出てくる敵・素材・道具・届け先は実在する', () => {
    for (const d of QUESTS) {
      for (const k of Object.keys(d.need)) if (k !== 'any') expect(Object.values(ENEMIES).some((v) => v.kind === k)).toBe(true);
      for (const k of Object.keys(d.give ?? {})) expect(k.startsWith('m_') ? MATERIALS[k] : ITEMS[k]).toBeTruthy();
      for (const k of Object.keys(d.reward.items ?? {})) expect(ITEMS[k]).toBeTruthy();
      for (const k of Object.keys(d.reward.mats ?? {})) expect(MATERIALS[k]).toBeTruthy();
      if (d.to) expect(TRADERS.some((t) => t.id === d.to)).toBe(true);
    }
  });
  it('旧いセーブは空の依頼の記録で補う', () => {
    const d = createNewSave('a', 'p', new Date(0)) as unknown as { apps: { ear: Record<string, unknown> } };
    delete d.apps.ear.questLog;
    expect(migrate(d).apps.ear.questLog).toEqual({ active: [], done: {} });
  });
});
