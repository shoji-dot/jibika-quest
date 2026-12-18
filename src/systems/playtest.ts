// 試遊をしやすくする仕組み（v0.11.0：設計レビュー136）。Phaser に依存しない純粋ロジック。
// 章の始まりへ移るとき：前の章までの記録を「済み」にし、その章から後の記録を消す。推奨の強さ（自動プレイと同じ）にもできる。
// 推奨レベルは、各版の自動プレイで通したレベル（レポート83〜135）。第2章の Lv20 は推論。
import type { EarAppData } from './save';
import { COCHLEA } from './cochlea';
import { MASTOID } from './mastoid';
import { INNER, NOSE, TUBE } from '../data/map';

export interface Chapter {
  id: string;
  label: string;
  /** 移る場所（マス）。null はゲームの始まりの場所 */
  at: { tx: number; ty: number } | null;
  level: number;
  /** この章で立つ記録（この章へ移るときは消し、後の章へ移るときは「済み」にする） */
  flags: string[];
  /** この章で立つ、番号つきの記録の頭の文字（消すだけ。「済み」にはしない） */
  prefixes?: string[];
}

export const CHAPTERS: Chapter[] = [
  {
    id: 'c1', label: '第1章 外耳（集落から）', at: null, level: 1,
    flags: ['intro', 'firstIncise', 'incisionHint', 'knifeGiven', 'isthmusOpen', 'plugSeen', 'plugShellHint', 'plugDefeated', 'firstCerumen', 'caveProfHint', 'bulgeDefeated', 'bulgePetNotice', 'flapOpen'],
    prefixes: ['cerumen_'],
  },
  {
    id: 'c2', label: '第2章 中耳（鼓室の広間）', at: { tx: 6, ty: 217 }, level: 20,
    flags: ['tympanumMemo', 'atticSeen', 'atticGateBroken', 'atticMemo', 'atticInnerBroken', 'pearlMemo', 'dragonSeen', 'dragonPlateHint', 'dragonDefeated', 'pearlScattered', 'tragusCartilage', 'hillMemo', 'hillChest', 'hillAmbush', 'nookChest', 'reconstructTold', 'reconstructMemo', 'atticRebuilt', 'bridgeRebuilt', 'chapter2Clear'],
  },
  {
    id: 'c3', label: '第3章 耳管・上咽頭', at: TUBE.arrive, level: 45,
    flags: ['tubeOpen', 'tubeMemo', 'tubeDoorMemo', 'npMemo', 'npChest', 'adenoidSeen', 'adenoidHardHint', 'lobeHint', 'adenoidDefeated', 'chapter3Clear'],
  },
  {
    // 鼻腔は床が上咽頭の方へ流れていて、立ち止まると広場へ戻される（もとからの動き）。そこで、広場の東の門（鼻の門）の前から始める
    id: 'c4', label: '第4章 鼻腔（上咽頭の広場の東の門から）', at: NOSE.plazaReturn, level: 55,
    flags: ['clogMemo', 'clogHint', 'noseMemo', 'turbinateMemo', 'swellMemo', 'shrinkHint', 'rhinoMemo', 'polypSeen', 'polypOpenHint', 'polypRootHint', 'polypDefeated', 'chapter4Clear', 'noseExit'],
  },
  {
    id: 'c5', label: '第5章 副鼻腔', at: { tx: 10, ty: 525 }, level: 60,
    flags: ['sinusDoorMemo', 'frontalChest', 'sporeMemo', 'fungusSeen', 'fungusShellHint', 'fungusDefeated', 'part2Clear'],
    prefixes: ['eth'],
  },
  {
    id: 'c6', label: '第6章 中咽頭', at: { tx: 10, ty: 602 }, level: 65,
    flags: ['pharynxMemo', 'tonsilMemo', 'grainMemo', 'pillarHint', 'boneDefeated', 'tonsilChest', 'redNetMemo', 'abscessSeen', 'pulseHint', 'abscessDefeated', 'ch6Clear'],
  },
  {
    id: 'c7', label: '第7章 下咽頭・喉頭', at: { tx: 10, ty: 682 }, level: 65,
    flags: ['swallowMemo', 'pyrMemo', 'pyrChest', 'vestMemo', 'glottisMemo', 'chainMemo', 'noduleSeen', 'nodulesDefeated', 'subglotChest', 'part3Clear'],
  },
  {
    id: 'c8', label: '第8章 副咽頭間隙・唾液腺', at: { tx: 10, ty: 742 }, level: 70,
    flags: ['ppsMemo', 'parotidMemo', 'parotidChest', 'pebbleMemo', 'smgMemo', 'ductMemo', 'mealMemo', 'stoneSeen', 'stoneDefeated', 'ch8Clear'],
  },
  {
    id: 'c9', label: '第9章 首', at: { tx: 16, ty: 842 }, level: 74,
    flags: ['latMemo', 'latChest', 'thyroidMemo', 'coldbugMemo', 'cystSeen', 'cystDefeated', 'part4Clear'],
    prefixes: ['parathyroid'],
  },
  {
    id: 'c10', label: '予兆 成竜3体', at: { tx: 12, ty: 426 }, level: 78,
    flags: ['omenTold', 'adultBoneDown', 'adultSplitDown', 'adultShellDown', 'pearlCoresAll'],
  },
  {
    id: 'c11', label: '終章 前庭・三半規管', at: INNER.vest.arrive, level: 80,
    flags: ['innerVestMemo', 'canalMemo', 'latCanalChest', 'otolithSeen', 'otolithDefeated'],
  },
  {
    id: 'c12', label: '終章 蝸牛・ラスボス', at: COCHLEA.arrive, level: 84,
    flags: ['cochleaMemo', 'pitchMemo', 'hydropsSeen', 'hydWaterHint', 'hydHardHint', 'hydropsDefeated', 'gameClear'],
    prefixes: ['cbell'],
  },
  {
    id: 'c13', label: 'クリア後 左耳', at: MASTOID.npReturn, level: 86,
    flags: ['brainGateTold', 'neckGateTold', 'leftEarTold', 'mastoidMemo', 'mastoiditisSeen', 'mastoidDefeated'],
    prefixes: ['mas_', 'masChest'],
  },
];

/** 章 index（0から）の始まりの記録にする：前の章までは「済み」、その章から後は消す。一覧に無い記録は変えない */
export function applyChapterFlags(flags: Record<string, boolean>, index: number): void {
  CHAPTERS.forEach((c, i) => {
    if (i < index) {
      for (const f of c.flags) flags[f] = true;
      return;
    }
    for (const f of c.flags) delete flags[f];
    for (const p of c.prefixes ?? []) for (const k of Object.keys(flags)) if (k.startsWith(p)) delete flags[k];
  });
}

/** 推奨の能力の振り方（自動プレイと同じ）：ふり分けられる点 3×(Lv-1) のうち、筋力45%・魔力25%・体力の残り */
export function recommendedStats(level: number): { vit: number; str: number; aspd: number; mag: number; def: number; res: number; luk: number } {
  const pts = 3 * (level - 1);
  const str = Math.floor((pts * 45) / 100);
  const mag = Math.floor((pts * 25) / 100);
  return { vit: pts - str - mag, str, aspd: 0, mag, def: 0, res: 0, luk: 0 };
}

/** 持っている数が n より少なければ、n にする（取り上げない） */
function atLeast(inv: { id: string; n: number }[], id: string, n: number): void {
  const it = inv.find((v) => v.id === id);
  if (!it) inv.push({ id, n });
  else if (it.n < n) it.n = n;
}

/** 章 index の推奨の強さにする（第1章はレベル1にするだけ。装備は変えない）。持ち物は足すだけ */
export function applyRecommended(e: EarAppData, index: number): void {
  const c = CHAPTERS[index];
  e.level = c.level;
  e.exp = 0;
  e.stats = recommendedStats(c.level);
  e.statPoints = 0;
  if (index === 0) return;
  if (!e.ownedWeapons.includes('w_pick')) e.ownedWeapons.push('w_pick');
  for (const g of ['g_scrubs', 'g_gloves']) if (!e.ownedGear.includes(g)) e.ownedGear.push(g);
  e.equipment.weapon = 'w_pick';
  e.equipment.armor = 'g_scrubs';
  e.equipment.acc1 = 'g_gloves';
  e.weaponPlus.w_pick = Math.max(e.weaponPlus.w_pick ?? 0, 3);
  e.armorPlus.g_scrubs = Math.max(e.armorPlus.g_scrubs ?? 0, 3);
  for (const s of ['incision', 'cautery', 'curette', 'drill']) if (!e.skills.includes(s)) e.skills.push(s);
  e.magicSlots = ['curette', 'drill', 'incision'];
  atLeast(e.inventory, 'i_onigiri', 8);
  if (index >= CHAPTERS.findIndex((v) => v.id === 'c10')) atLeast(e.inventory, 'i_onigiri_plus', 2);
}

/** 移る場所の px（null は始まりの場所：-1） */
export function chapterPosition(index: number): { x: number; y: number } {
  const at = CHAPTERS[index].at;
  return at ? { x: at.tx * 16 + 8, y: at.ty * 16 + 8 } : { x: -1, y: -1 };
}

/** 試遊モード・試遊前のデータを覚えておく場所（localStorage） */
export const PLAYTEST_KEY = 'jibika-quest:playtest';
export const PLAYTEST_BACKUP_KEY = 'jibika-quest:playtest-backup';
