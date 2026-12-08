// クラスの技（v0.3.4：設計レビュー52 E3）。Phaser に依存しない純粋ロジック。数値はすべて仮。
// 技の名前は医師の立場をモチーフにした演出で、実際の回診や診療を表すものではない。
import type { ClassId } from './rebirth';

export type ClassSkillId = 'rounds' | 'party';

export interface ClassSkillDef {
  id: ClassSkillId;
  name: string;
  short: string; // ボタンに出す短い名前
  classId: ClassId; // このクラスのとき使える
  cooldown: number; // 待ち時間（秒）
  desc: string; // ゲーム上の効果
}

export const CLASS_SKILLS: Record<ClassSkillId, ClassSkillDef> = {
  rounds: {
    id: 'rounds', name: '総回診', short: '回診', classId: 'professor', cooldown: 60,
    desc: '画面の中の敵すべてに攻撃し、出している仲間の体力を半分回復する（倒れた仲間は起きない）',
  },
  party: {
    id: 'party', name: 'パーティータイム', short: 'パリピ', classId: 'practitioner', cooldown: 60,
    desc: '10秒の間、主人公と仲間の攻撃が1.5倍の速さになる',
  },
};

/** 総回診の数値（仮） */
export const ROUNDS = { mult: 3, push: 60, petHealPct: 0.5 } as const;
/** パーティータイムの数値（仮） */
export const PARTY_TIME = { sec: 10, speedMul: 1.5 } as const;

/** そのクラスで使える技（研修医〜准教授はない。開業医は回診をしない代わりにパーティータイム） */
export function classSkillOf(classId: ClassId): ClassSkillDef | null {
  return Object.values(CLASS_SKILLS).find((s) => s.classId === classId) ?? null;
}

/** パーティータイムの間の攻撃の速さの倍率 */
export function partySpeedMul(partyT: number): number {
  return partyT > 0 ? PARTY_TIME.speedMul : 1;
}
