// クラスの技（v0.3.4：設計レビュー52 E3）
import { describe, expect, it } from 'vitest';
import { CLASS_SKILLS, classSkillOf, PARTY_TIME, partySpeedMul, ROUNDS } from '../src/systems/classSkills';
import { CLASSES } from '../src/systems/rebirth';

describe('クラスの技', () => {
  it('教授は総回診、開業医はパーティータイム。ほかのクラスにはない', () => {
    expect(classSkillOf('professor')?.id).toBe('rounds');
    expect(classSkillOf('practitioner')?.id).toBe('party');
    for (const c of CLASSES) if (c.id !== 'professor' && c.id !== 'practitioner') expect(classSkillOf(c.id)).toBeNull();
  });
  it('どちらも長い待ち時間（60秒）', () => {
    for (const k of Object.values(CLASS_SKILLS)) expect(k.cooldown).toBe(60);
  });
  it('パーティータイムの間だけ攻撃が1.5倍の速さ', () => {
    expect(partySpeedMul(0)).toBe(1);
    expect(partySpeedMul(3)).toBe(PARTY_TIME.speedMul);
    expect(PARTY_TIME.sec).toBe(10);
  });
  it('総回診は仲間の体力を半分回復（倒れた仲間は起きない：説明に書く）', () => {
    expect(ROUNDS.petHealPct).toBe(0.5);
    expect(CLASS_SKILLS.rounds.desc).toContain('倒れた仲間は起きない');
  });
});
