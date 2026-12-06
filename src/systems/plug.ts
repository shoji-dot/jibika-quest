// 耳垢の洞窟の最奥の主「固まった大耳垢」（v0.2.11：設計レビュー46 V4）。Phaser に依存しない純粋ロジック。
// 数値はすべて仮（試遊で調整）。
// 医学的な背景：耳垢栓塞（MED-CER-01）、たまった耳垢には菌が住みつきやすい（MED-CER-03）。
// 硬い殻・呼び出し・殻が割れる、はゲームの演出で、実際の耳垢や処置の性質を表すものではない。

export const PLUG = {
  name: '固まった大耳垢',
  hp: 4500, // v0.2.12 の判断 Y1（レポート50）。前は1500
  def: 4,
  contactAtk: 16, // 接触ダメージ。v0.2.12 の判断 Y1（前は12）
  exp: 120,
  money: 60,
  size: 48, // 絵の一辺（ドット）
  shellMult: 0.3, // 殻があるうち、吸引の杖以外のダメージの倍率（v0.2.11.1：0.5→0.3。レポート48 W1 案C）
  crackAt: 0.5, // 体力がこの割合以下になると殻が割れる
  summonEvery: 10, // 呼び出しの間隔（秒）
  maxSummons: 3, // 呼び出した菌の同時最大数（匹）
  summonAtkMult: 2, // 呼び出す菌の攻撃力の倍率。v0.2.12 の判断 Y1（洞窟の普通の菌は変えない）
  respawnSec: 600, // 倒してから戻るまで（秒。ゲームの時間）
  respawnAway: 96, // 主人公がこれより離れているときだけ戻る（px）
} as const;

/** 呼び出す菌の順番（たまった耳垢に住みつく菌の演出：MED-CER-03・MED-OE-01） */
export const PLUG_SUMMONS = ['niger', 'aeru'] as const;

/** 殻が割れているか（体力が半分以下） */
export function shellCracked(hp: number, maxHp: number): boolean {
  return hp <= maxHp * PLUG.crackAt;
}

/**
 * 殻の効き目をかけたダメージ。
 * 殻があるうちは、吸引の杖以外（刃・特殊技の刃・魔法・仲間）のダメージが3割になる。最低1
 */
export function shellDamage(amount: number, hp: number, maxHp: number, suction: boolean): number {
  if (suction || shellCracked(hp, maxHp)) return amount;
  return Math.max(1, Math.round(amount * PLUG.shellMult));
}

/** 呼び出してよいか（生きている呼び出した菌が上限より少ない） */
export function canSummon(aliveSummons: number): boolean {
  return aliveSummons < PLUG.maxSummons;
}
