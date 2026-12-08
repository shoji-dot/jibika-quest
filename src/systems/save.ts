// セーブデータの構造・移行・セーブコード（純粋ロジック）
// 保存先（IndexedDB）への読み書きは src/game/storage.ts が担当する。
//
// 構造の方針（企画書 02 §4-2）：
//   series … シリーズ共通（将来の鼻・喉アプリへ引き継ぐ部分）
//   apps.ear … 耳アプリ固有

import { emptyStats, type Stats } from './progression';
import { migrateStats } from './progression';
import { emptySlots, type SpellId } from './magic';
import { recruit, type Companion, type CompanionKind } from './companions';
import type { AccLevel } from './equipment';
import { emptyQuestLog, type QuestLog } from './quests';
import { ensurePetStats } from './petStats';
import type { DreamRecord } from './dream';

export const SCHEMA_VERSION = 1;
export const SAVE_CODE_PREFIX = 'JQ1';

export interface Proficiency {
  anatomy: number; // 解剖学
  disease: number; // 疾患理解
  diagnosis: number; // 診断技術
  surgery: number; // 手術技術
  instrument: number; // 器具操作
  judgement: number; // 判断力
}

export interface EarAppData {
  level: number;
  exp: number;
  statPoints: number;
  stats: Stats;
  hp: number;
  position: { map: string; x: number; y: number };
  equipment: { weapon: string; armor: string | null; acc1: string | null; acc2: string | null };
  ownedWeapons: string[];
  inventory: { id: string; n: number }[];
  money: number; // 研究費（設計レビュー24 F2）
  ownedGear: string[]; // 持っている防具・アクセサリー
  weaponPlus: Record<string, number>; // 武器の強化段階（F3）
  armorPlus: Record<string, number>; // 防具の強化段階（設計レビュー41 R5）
  accLv: Record<string, AccLevel>; // アクセサリーのレベルと経験値（R6）
  questLog: QuestLog; // 依頼（設計レビュー44 T2）
  materials: Record<string, number>; // 素材（設計レビュー31）
  exchangeCount: Record<string, number>; // 交換した回数
  buffs: { exp: number; speed: number }; // 時間で切れる効果の残り秒数
  sp: number; // 処置ポイント（設計レビュー37）
  magicSlots: (SpellId | null)[]; // 魔法の枠（3つ）
  companions: Companion[]; // 仲間（設計レビュー39）
  party: CompanionKind[]; // 連れて歩く仲間（3匹まで）
  petsOut: CompanionKind[]; // 枠のうち、出している仲間（設計レビュー41 R3）
  skills: string[];
  areasVisited: string[];
  areasCleared: string[];
  quests: Record<string, string>;
  bestiary: string[];
  /** 敵の種類ごとの倒した数（v0.3.2 設計レビュー61 GG5。それより前の分は数えていない） */
  kills?: Record<string, number>;
  flags: Record<string, boolean>;
  settings: { controlMode: 'A' | 'C' };
  playTimeSec: number;
  /** 当直明けの夢回廊の記録（v0.3.1。古いセーブには無い） */
  dream?: DreamRecord;
}

/** 診療科（v0.4.0）：耳鼻咽喉科・脳神経外科・整形外科（後の2つは続編） */
export type Dept = 'ent' | 'nsg' | 'ortho';
export const DEPT_NAMES: Record<Dept, string> = { ent: '耳鼻咽喉科', nsg: '脳神経外科', ortho: '整形外科' };

export interface SaveData {
  schemaVersion: number;
  savedAt: string;
  series: {
    playerId: string;
    name: string;
    titles: string[];
    proficiency: Proficiency;
    rebirths: number; // 転生の回数（v0.3.0。クラスはここから決まる。シリーズ共通）
    /** 診療科（v0.4.0 設計レビュー63 HH3。立場（クラス）とは別の軸。エンディングで転科を選ぶ。シリーズ共通） */
    dept: Dept;
    /** これまでの診療科（続編への引き継ぎ用） */
    deptHistory: Dept[];
  };
  apps: {
    ear: EarAppData;
    [app: string]: unknown;
  };
}

export const DEFAULT_NAME = 'ヒビキ';
export const NAME_MAX = 8;

/** 名前の正規化：前後の空白を除き、8文字まで。空ならデフォルト名 */
export function normalizeName(input: string): string {
  const t = input.replace(/[\u0000-\u001f]/g, '').trim();
  const chars = Array.from(t).slice(0, NAME_MAX);
  return chars.length > 0 ? chars.join('') : DEFAULT_NAME;
}

export function createNewSave(name: string, playerId: string, now: Date): SaveData {
  return {
    schemaVersion: SCHEMA_VERSION,
    savedAt: now.toISOString(),
    series: {
      playerId,
      name: normalizeName(name),
      titles: ['新人医師'],
      dept: 'ent',
      deptHistory: ['ent'],
      proficiency: { anatomy: 0, disease: 0, diagnosis: 0, surgery: 0, instrument: 0, judgement: 0 },
      rebirths: 0,
    },
    apps: {
      ear: {
        level: 1,
        exp: 0,
        statPoints: 0,
        stats: emptyStats(),
        hp: 30,
        position: { map: 'ear-a01', x: -1, y: -1 }, // -1 は初期位置
        equipment: { weapon: 'w_pick', armor: null, acc1: null, acc2: null },
        ownedWeapons: ['w_pick', 'w_suction'],
        inventory: [{ id: 'i_onigiri', n: 3 }],
        money: 0,
        ownedGear: [],
        weaponPlus: {},
        armorPlus: {},
        accLv: {},
        questLog: emptyQuestLog(),
        materials: {},
        exchangeCount: {},
        buffs: { exp: 0, speed: 0 },
        sp: 20,
        magicSlots: emptySlots(),
        companions: [],
        party: [],
        petsOut: [],
        skills: [],
        areasVisited: [],
        areasCleared: [],
        quests: {},
        bestiary: [],
        kills: {},
        flags: {},
        settings: { controlMode: 'A' },
        playTimeSec: 0,
        dream: { best: 0, bossCleared: 0 },
      },
    },
  };
}

/** 最低限の形チェック。おかしければ理由を返す */
export function validateSave(d: unknown): string | null {
  if (typeof d !== 'object' || d === null) return 'データが空です';
  const s = d as Partial<SaveData>;
  if (typeof s.schemaVersion !== 'number') return 'バージョン情報がありません';
  if (!s.series || typeof s.series.name !== 'string') return 'キャラクター情報が壊れています';
  const ear = s.apps?.ear as Partial<EarAppData> | undefined;
  if (!ear || typeof ear.level !== 'number' || typeof ear.exp !== 'number') return '耳アプリのデータが壊れています';
  if (!ear.stats || !ear.equipment || !Array.isArray(ear.inventory)) return '耳アプリのデータが壊れています';
  return null;
}

/**
 * 旧バージョンのセーブを現行形式へ移行する。
 * 将来 schemaVersion を上げたらここに変換を追加する。
 * 現行より新しい版は読み込めない（アプリ更新を促す）。
 */
export function migrate(raw: unknown): SaveData {
  const err = validateSave(raw);
  if (err) throw new Error(err);
  const d = structuredClone(raw) as SaveData;
  if (d.schemaVersion > SCHEMA_VERSION) {
    throw new Error('新しい版のセーブデータです。ゲームを更新してください');
  }
  // v1 → 現行：欠けている任意項目を補う（前方互換）
  d.series.rebirths ??= 0; // v0.3.0
  d.series.dept ??= 'ent'; // v0.4.0
  d.series.deptHistory ??= [d.series.dept];
  const ear = d.apps.ear;
  ear.ownedWeapons ??= ['w_pick', 'w_suction'];
  ear.areasVisited ??= [];
  ear.areasCleared ??= [];
  ear.quests ??= {};
  ear.bestiary ??= [];
  ear.flags ??= {};
  ear.skills ??= [];
  ear.settings ??= { controlMode: 'A' };
  ear.playTimeSec ??= 0;
  ear.money ??= 0; // v0.2.1 で追加
  // v0.2.2：能力値を7種類に。旧い振り分けはポイントに戻し、案内を出す（設計レビュー29）
  if (migrateStats(ear)) ear.flags.statsReset = true;
  ear.ownedGear ??= [];
  ear.weaponPlus ??= {};
  ear.armorPlus ??= {}; // v0.2.8 で追加
  ear.accLv ??= {};
  ear.questLog ??= emptyQuestLog(); // v0.2.9 で追加
  ear.materials ??= {}; // v0.2.3 で追加
  ear.exchangeCount ??= {};
  ear.buffs ??= { exp: 0, speed: 0 };
  ear.sp ??= 20; // v0.2.5 で追加
  ear.magicSlots ??= emptySlots();
  ear.companions ??= []; // v0.2.6 で追加
  for (const c of ear.companions) ensurePetStats(c); // v0.2.14：仲間の能力値（今のレベルまでの伸びを入れる）
  for (const c of ear.companions) c.research ??= 1; // v0.3.2：研究数（今いる仲間は1から）
  ear.kills ??= {}; // v0.3.2：倒した数
  ear.party ??= [];
  ear.dream ??= { best: 0, bossCleared: 0 }; // v0.3.1 で追加
  ear.petsOut ??= [...ear.party]; // v0.2.7 で追加：これまで連れていた仲間は出している扱い
  // すでに膨隆の主を倒したセーブには、膨隆の主の仲間を加える（設計レビュー39 2-1）
  if (ear.flags.bulgeDefeated && recruit(ear.companions, ear.party, 'bulge', ear.petsOut)) ear.flags.bulgePetNotice = true;
  d.schemaVersion = SCHEMA_VERSION;
  return d;
}

// ---- セーブコード（機種変更・Safari⇔ホーム画面・将来の別アプリ引き継ぎ用） ----

/** FNV-1a 32bit（改ざん・コピー漏れ検出用。暗号的な安全性はない） */
export function fnv1a(text: string): string {
  let h = 0x811c9dc5;
  const bytes = new TextEncoder().encode(text);
  for (const b of bytes) {
    h ^= b;
    h = Math.imul(h, 0x01000193) >>> 0;
  }
  return h.toString(16).padStart(8, '0');
}

function toBase64Url(text: string): string {
  const bytes = new TextEncoder().encode(text);
  let bin = '';
  for (const b of bytes) bin += String.fromCharCode(b);
  return btoa(bin).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '');
}

function fromBase64Url(b64: string): string {
  const norm = b64.replace(/-/g, '+').replace(/_/g, '/');
  const padded = norm + '='.repeat((4 - (norm.length % 4)) % 4);
  const bin = atob(padded);
  const bytes = Uint8Array.from(bin, (c) => c.charCodeAt(0));
  return new TextDecoder('utf-8', { fatal: true }).decode(bytes);
}

/** セーブデータ → 「JQ1.<本体>.<チェックサム>」 */
export function encodeSaveCode(d: SaveData): string {
  const body = toBase64Url(JSON.stringify(d));
  return `${SAVE_CODE_PREFIX}.${body}.${fnv1a(body)}`;
}

/** セーブコード → セーブデータ（不正なら日本語メッセージで例外） */
export function decodeSaveCode(code: string): SaveData {
  const parts = code.replace(/\s+/g, '').split('.');
  if (parts.length !== 3 || parts[0] !== SAVE_CODE_PREFIX) {
    throw new Error('セーブコードの形式が正しくありません');
  }
  const [, body, sum] = parts;
  if (fnv1a(body) !== sum) {
    throw new Error('セーブコードが途中で欠けているか、書き換えられています');
  }
  let parsed: unknown;
  try {
    parsed = JSON.parse(fromBase64Url(body));
  } catch {
    throw new Error('セーブコードを読み取れませんでした');
  }
  return migrate(parsed);
}
