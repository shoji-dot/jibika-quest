// 魔法（v0.2.5：設計レビュー37）。Phaser に依存しない純粋ロジック。数値はすべて仮（試遊で調整）。
// 魔法の名前・効果はゲームの演出で、実際の器具の性能を表すものではない（台帳 MED-INS-04〜06）。

export type SpellId = 'incision' | 'cautery' | 'curette' | 'drill';

export interface SpellDef {
  id: SpellId;
  name: string;
  /** ボタンに出す短い名前 */
  short: string;
  /** ゲーム上の効果の説明 */
  desc: string;
  /** モチーフの器具（一般名称。商品名・メーカー名は使わない） */
  motif: string;
  /** 医学的な背景（台帳の要約。ゲーム内に出すのは等級Aの項目だけ、出典名を添える：設計レビュー39 P1） */
  medical: string;
  ledger: string;
  cost: number; // 処置ポイント
  cooldown: number; // 待ち時間（秒）
  mult: number; // 魔法の強さに掛ける倍率（焼灼は1回あたり）
  /** 覚え方の説明 */
  learn: string;
}

export const SPELLS: Record<SpellId, SpellDef> = {
  incision: {
    id: 'incision',
    name: '切開線',
    short: '切開',
    desc: '向いている方向の扇形（半径52・120度）を切り払う。当たった敵は5秒間「切開」の状態になり、受けるダメージが25%増える',
    motif: '剪刀（手術用のはさみ）',
    medical: '手術用のはさみは、組織・糸・包帯などを切る器具。まっすぐなものと曲がったものがある。',
    ledger: 'MED-INS-06',
    cost: 6,
    cooldown: 3,
    mult: 1.2,
    learn: 'レベル3になったら、集落の教授に話しかける',
  },
  cautery: {
    id: 'cautery',
    name: '焼灼',
    short: '焼灼',
    desc: '一番近い敵（射程80）の足元に、半径26の円を3秒間出す。円の中の敵に0.5秒ごとにダメージ。円の中の敵は再生が止まる',
    motif: 'バイポーラ（双極の電気メス）',
    medical:
      '電気外科は組織を凝固させたり切ったりする手技。バイポーラは2つの電極を持ち、電流は電極の間にはさんだ組織だけを流れる（後半は教科書・学会資料で確認中）。',
    ledger: 'MED-INS-04・05',
    cost: 10,
    cooldown: 6,
    mult: 0.4,
    learn: '薬剤部の調合師で「技術書：焼灼」と交換する',
  },
  // v0.4.3（設計レビュー77 PP3）：骨を削る2つの魔法。骨の壁を崩せるのはこの2つだけ
  curette: {
    id: 'curette',
    name: '鋭匙',
    short: '鋭匙',
    desc: '向いている方向の近く（半径26・90度）を1回えぐる。敵の防御の半分を無視する（硬い殻の敵に強い）。骨の壁を削れる',
    motif: 'ボーンキュレット（骨を掘る小さなさじ）',
    medical:
      '真珠腫の手術では、上鼓室の外側の骨を少しずつ除いて上鼓室を開くことがある。骨を除くには、ノミと槌、ボーンキュレットを回す操作、ドリル、超音波の機器が使われる。',
    ledger: 'MED-SUR-04',
    cost: 8,
    cooldown: 2.5,
    mult: 2.2,
    learn: '上鼓室の骨の壁に触れたあと、集落の教授に話しかける',
  },
  drill: {
    id: 'drill',
    name: 'ドリル',
    short: 'ドリル',
    desc: '向いている方向へまっすぐ（長さ72・幅14）、1.2秒の間に6回削る。骨の壁をすばやく削れる',
    motif: 'ハイスピードドリル',
    medical:
      '乳突削開には、手術用顕微鏡、ハイスピードドリル（カッティングバー・ダイヤモンドバー）、耳科用の器械が必要。乳突削開術は、乳突蜂巣のあいだの薄い骨の壁を取り除いて、蜂巣を開く手術。',
    ledger: 'MED-INS-01・MED-DRL-01',
    cost: 14,
    cooldown: 6,
    mult: 0.45,
    learn: '薬剤部の調合師で「技術書：ドリル」と交換する',
  },
};

export const SPELL_IDS: readonly SpellId[] = ['incision', 'cautery', 'curette', 'drill'];

// ---- 処置ポイント（設計レビュー37 O1） ----
export const SP_REGEN_BASE = 1; // 毎秒
export const SP_REGEN_PER_MAG = 0.1;

/** 処置ポイントの回復量（毎秒）：1＋0.1×処置力 */
export function spRegen(mag: number): number {
  return SP_REGEN_BASE + SP_REGEN_PER_MAG * Math.max(0, mag);
}

/** 魔法の強さ：4＋レベル＋2×処置力（攻撃と同じ形） */
export function spellPower(level: number, mag: number): number {
  return 4 + level + 2 * Math.max(0, mag);
}

// ---- 切開線（設計レビュー37 O3） ----
export const INCISION_RADIUS = 52;
export const INCISION_HALF_ANGLE = Math.PI / 3; // 120度の扇形の半分
export const INCISED_SEC = 5;
export const INCISED_MULT = 1.25; // 受けるダメージ＋25%

// ---- 焼灼 ----
export const CAUTERY_RANGE = 80;
export const CAUTERY_RADIUS = 26;
export const CAUTERY_SEC = 3;
export const CAUTERY_TICK = 0.5;

export const SLOT_COUNT = 3; // K2：3つまでセット

/**
 * 扇形の中にいるか。
 * (ox,oy) から (fx,fy) の向きに、半径 r・半分の角度 half の扇形。
 * extra（大きい敵のはみ出し分）は、距離と角度の両方に足す（大きい敵の縁にかかれば当たる）。
 */
export function inCone(
  ox: number,
  oy: number,
  fx: number,
  fy: number,
  tx: number,
  ty: number,
  r: number,
  half: number,
  extra = 0,
): boolean {
  const dx = tx - ox;
  const dy = ty - oy;
  const d = Math.hypot(dx, dy);
  if (d - extra > r) return false;
  if (d <= extra || d < 1) return true; // 重なっている
  const fl = Math.hypot(fx, fy) || 1;
  const cos = (dx * fx + dy * fy) / (d * fl);
  const ang = Math.acos(Math.max(-1, Math.min(1, cos)));
  const widen = extra > 0 ? Math.asin(Math.min(1, extra / d)) : 0;
  return ang <= half + widen;
}

/** 魔法を使えない理由（使えるなら null） */
export function castBlock(sp: number, cd: number, def: SpellDef): string | null {
  if (cd > 0) return 'まだ使えない';
  if (sp < def.cost) return '処置ポイントが足りない';
  return null;
}

/** 空の枠の配列 */
export function emptySlots(): (SpellId | null)[] {
  return Array.from({ length: SLOT_COUNT }, () => null);
}

/**
 * 枠 i に魔法をセットする。同じ魔法がほかの枠にあれば外す（同じ魔法は1つの枠だけ）。
 * すでにその枠にある魔法をもう一度選ぶと外す。
 */
export function setSlot(slots: (SpellId | null)[], i: number, id: SpellId): void {
  if (i < 0 || i >= SLOT_COUNT) return;
  if (slots[i] === id) {
    slots[i] = null;
    return;
  }
  for (let k = 0; k < slots.length; k++) if (slots[k] === id) slots[k] = null;
  slots[i] = id;
}

/** 魔法を覚える。覚えたら空いている最初の枠に入れる。新しく覚えたら true */
export function learnSpell(skills: string[], slots: (SpellId | null)[], id: SpellId): boolean {
  if (skills.includes(id)) return false;
  skills.push(id);
  const free = slots.indexOf(null);
  if (free >= 0 && !slots.includes(id)) slots[free] = id;
  return true;
}

/** 覚えている魔法 */
export function learnedSpells(skills: readonly string[]): SpellId[] {
  return SPELL_IDS.filter((id) => skills.includes(id));
}

/** 切開線を教授から教わる条件 */
export const INCISION_LEVEL = 3;

// ---- 鋭匙・ドリル（v0.4.3：設計レビュー77 PP3。数値は仮） ----
export const CURETTE_RADIUS = 26;
export const CURETTE_HALF_ANGLE = Math.PI / 4; // 90度の扇形の半分
export const CURETTE_DEF_IGNORE = 0.5; // 敵の防御の半分を無視
export const DRILL_LENGTH = 72;
export const DRILL_WIDTH = 14;
export const DRILL_TICKS = 6;
export const DRILL_SEC = 1.2;

/** 防御を一部無視したときの、計算に使う防御 */
export function pierceDef(def: number, ignore: number): number {
  return def * (1 - Math.max(0, Math.min(1, ignore)));
}

/**
 * まっすぐな帯の中にいるか（ドリル）。
 * (ox,oy) から (fx,fy) の向きに、長さ len・幅 w の帯。extra（大きい敵のはみ出し分）は幅と長さに足す。
 */
export function inLine(
  ox: number, oy: number, fx: number, fy: number, tx: number, ty: number, len: number, w: number, extra = 0,
): boolean {
  const fl = Math.hypot(fx, fy) || 1;
  const ux = fx / fl;
  const uy = fy / fl;
  const dx = tx - ox;
  const dy = ty - oy;
  const along = dx * ux + dy * uy;
  const side = Math.abs(-dx * uy + dy * ux);
  return along >= -extra && along <= len + extra && side <= w / 2 + extra;
}
