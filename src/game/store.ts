// ゲーム全体の状態と、画面（DOM）⇔ゲーム（Phaser）間のイベント
import { CRIT_MAX, derive, EVADE_MAX, type Derived, type ProgressState, type StatKey, type Stats } from '../systems/progression';
import { skillTotals, type SkillTotals } from '../systems/petSkills';
import { setPetModsProvider } from '../systems/petStats';
import { companionBonus, stowedRate } from '../systems/companions';
import type { SaveData, EarAppData } from '../systems/save';
import { GEARS } from '../data/gameData';
import { BUFF_POWER } from '../data/materials';
import { applyEquipment, gearBonus } from '../systems/equipment';
import { addItemCapped, BAG_EXCHANGE, itemCap, itemRoom } from '../systems/items';
import { applyClassStats, classOf, type ClassDef } from '../systems/rebirth';

type Handler<T> = (payload: T) => void;

export interface Events {
  hud: void; // HP・EXP・エリア名などの再描画
  toast: { text: string; kind?: 'info' | 'good' | 'warn' };
  /** 会話。choices があると最後の行で選ぶボタンを出し、選んだ番号を onChoice に渡す（v0.4.6） */
  dialog: { speaker: string; lines: string[]; onClose?: () => void; choices?: string[]; onChoice?: (i: number) => void };
  levelUp: { level: number };
  areaChanged: { name: string; en: string };
  died: void;
  menuOpen: void;
  menuClose: void;
  input: { stickX: number; stickY: number };
  action: 'attack-down' | 'attack-up' | 'special' | 'swap' | 'item' | 'incise';
  /** ボスの表示（設計レビュー21 B7）。show=false で隠す */
  /** メニューから道具を使う（v0.2.3） */
  useItem: { id: string };
  /** 医療材料室・器械の手入れを開く（設計レビュー24） */
  shop: { kind: 'shop' | 'smith' | 'exchange' | 'board' | 'professor' | 'dream'; trader?: string };
  /** 夢回廊（v0.3.1）：ベッドの画面から眠る（floor 階から）・目覚まし時計の画面から目を覚ます */
  dream: { action: 'enter' | 'wake'; floor?: number };
  boss: { show: boolean; name?: string; hp?: number; max?: number; gauge?: number; incise?: boolean; noGauge?: boolean };
  cooldown: { special: number; specialMax: number };
  /** 魔法の枠を使う（設計レビュー37） */
  cast: { slot: number };
  /** クラスの技（v0.3.4：設計レビュー52 E3）を使う／ボタンの表示（cd は残りの割合 0〜1） */
  classSkill: void;
  classSkillUi: { id: string | null; short: string; cd: number; active: boolean };
  /** 仲間を出す・しまう（設計レビュー41 R3） */
  petToggle: { kind: string };
  petHp: Record<string, { r: number; down: number }>;
  rebirth: { count: number }; // 転生した（v0.3.0）
  replayEnding: void; // エンディングをもう一度見る（v0.9.3：設計レビュー130 G4）
  classChange: { classId: string; pop: boolean }; // クラスが上がった（v0.3.0） // 仲間の体力の割合と休みの残り秒（v0.2.13）
  /** 依頼の報酬の経験値（レベルアップの処理はフィールドで：設計レビュー44） */
  questExp: { amount: number };
  /** 処置ポイントと魔法の待ち時間の表示（0.1秒ごと） */
  magic: { sp: number; maxSp: number; cds: number[] };
  respawn: void;
  stateReplaced: void;
}

class Bus {
  private map = new Map<keyof Events, Set<Handler<never>>>();
  on<K extends keyof Events>(k: K, h: Handler<Events[K]>): () => void {
    if (!this.map.has(k)) this.map.set(k, new Set());
    this.map.get(k)!.add(h as Handler<never>);
    return () => this.map.get(k)!.delete(h as Handler<never>);
  }
  emit<K extends keyof Events>(k: K, ...payload: Events[K] extends void ? [] : [Events[K]]): void {
    this.map.get(k)?.forEach((h) => (h as Handler<Events[K]>)(payload[0] as Events[K]));
  }
}

export const bus = new Bus();

/** 現在のセーブデータ（ゲーム中はこれを直接書き換える） */
export const store: { data: SaveData | null; area: { name: string; en: string }; dreamFloor: number } = {
  data: null,
  area: { name: '', en: '' },
  dreamFloor: 0, // 夢回廊の今の階（0＝起きている。保存しない。v0.3.1）
};

/** 読み込み直す直前に true にする。画面が隠れたときの自動保存で、書き換えたデータを上書きしないため（v0.11.0：設計レビュー136） */
export const reloadGuard = { on: false };

export function ear(): EarAppData {
  if (!store.data) throw new Error('セーブデータが未読み込みです');
  return store.data.apps.ear;
}

export function progress(): ProgressState {
  return ear(); // EarAppData は ProgressState の項目を含む
}

/** 転生の回数（v0.3.0） */
export function rebirths(): number {
  return store.data?.series.rebirths ?? 0;
}

/** 今のクラス（v0.3.0） */
export function curClass(): ClassDef {
  return classOf(rebirths());
}

/** 効いている仲間のスキルの合計（v0.3.3：設計レビュー61 GG4） */
export function petSkills(): SkillTotals {
  const e = ear();
  return skillTotals(e.companions, e.party);
}

// 仲間の攻撃・体力のスキル（スタフィ房）を、仲間の能力値の計算に渡す（データがないときは0）
setPetModsProvider(() => {
  if (!store.data) return { atkPct: 0, hpPct: 0 };
  const t = petSkills();
  return { atkPct: t.petAtkPct, hpPct: t.petHpPct };
});

/** 研究費の倍率（開業医は＋30%：v0.3.0。モラクセのスキル：v0.3.3） */
export function moneyMul(): number {
  return 1 + (curClass().moneyPct ?? 0) + petSkills().moneyPct;
}

export function derived(): Derived {
  const e = ear();
  // 能力値から求めた値に、防具・アクセサリーと武器の強化を足す（設計レビュー24）
  const b = curGearBonus();
  // 差し入れのアメの効果中は移動速度＋25%（設計レビュー31）
  if (e.buffs?.speed > 0) b.move += BUFF_POWER.speed;
  // 開業医は足＋10%（v0.3.0）
  b.move += curClass().movePct ?? 0;
  // 仲間のスキル（v0.3.3）：足・最大HP・攻撃の速さ・会心・回避（上限は今のまま）
  const t = petSkills();
  b.move += t.movePct;
  const d = applyEquipment(derive(e.level, effectiveStats()), b, e.weaponPlus[e.equipment.weapon] ?? 0);
  if (t.maxHpPct) d.maxHp = Math.floor(d.maxHp * (1 + t.maxHpPct));
  if (t.aspdPct) d.aspdMul *= 1 + t.aspdPct;
  if (t.crit) d.crit = Math.min(CRIT_MAX, d.crit + t.crit);
  if (t.evade) d.evade = Math.min(EVADE_MAX, d.evade + t.evade);
  return d;
}

/** 今の装備の効果（アクセサリーのレベル・防具の強化つき：v0.2.8） */
export function curGearBonus() {
  const e = ear();
  return gearBonus(e.equipment, GEARS, e.accLv, e.armorPlus);
}

/** しまっている仲間に入る割合（待機所のクッションで上がる：設計レビュー41 R4） */
export function petStowedRate(): number {
  return stowedRate(curGearBonus().petRest);
}

/** 振り分けた能力値に、連れている仲間の分を足したもの（設計レビュー39 2-3） */
export function effectiveStats(): Stats {
  const e = ear();
  const bonus = companionBonus(e.companions, e.party, e.petsOut, petStowedRate());
  const out = { ...e.stats };
  for (const k of Object.keys(bonus) as StatKey[]) out[k] += bonus[k] ?? 0;
  // 仲間のスキルの点数（v0.3.3）
  const t = petSkills();
  for (const k of Object.keys(t.stat) as StatKey[]) out[k] += t.stat[k] ?? 0;
  // クラスの全能力値アップ（v0.3.0：設計レビュー52 AA2）
  const c = applyClassStats(out, rebirths());
  // 仲間のスキルの割合（v0.3.3）。クラスのあとにかける
  for (const k of Object.keys(t.statPct) as StatKey[]) c[k] = Math.floor(c[k] * (1 + (t.statPct[k] ?? 0)) + 1e-9);
  return c;
}

export function itemCount(id: string): number {
  return ear().inventory.find((i) => i.id === id)?.n ?? 0;
}

/** 当直カバンの数（v0.2.12） */
export function bagCount(): number {
  return ear().exchangeCount[BAG_EXCHANGE] ?? 0;
}

/** 道具の持てる数の上限（上限なしは Infinity。v0.2.12 設計レビュー49 X3） */
export function itemCapOf(id: string): number {
  return itemCap(id, bagCount());
}

/** あと何個持てるか */
export function itemRoomOf(id: string): number {
  return itemRoom(itemCount(id), id, bagCount());
}

/** 上限まで道具を足す。実際に足した数を返す（手に入れるときはこちらを使う） */
export function gainItem(id: string, n: number): number {
  return addItemCapped(ear().inventory, id, n, bagCount());
}

/** 道具の数を増減する（上限を見ない。渡す・使うときに使う） */
export function addItem(id: string, n: number): void {
  const inv = ear().inventory;
  const it = inv.find((i) => i.id === id);
  if (it) it.n = Math.max(0, it.n + n);
  else if (n > 0) inv.push({ id, n });
}
