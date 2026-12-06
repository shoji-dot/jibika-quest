// 素材と交換品（設計レビュー31。数値はすべて仮）。
// 素材の名前は演出で、医学的な事実を表すものではない。交換品の名前は医師の日常をモチーフにした演出で、
// 実際の薬の名前や効能はゲームの効果に使わない（Instruction 6-4）。
import type { SpellId } from '../systems/magic';

export interface MaterialDef {
  id: string;
  name: string;
  desc: string;
}

export const MATERIALS: Record<string, MaterialDef> = {
  m_heat: { id: 'm_heat', name: '熱のかけら', desc: 'ホテリが落とす。ほんのり温かい' },
  m_shell: { id: 'm_shell', name: '青い殻のかけら', desc: 'ニューモ兄弟が落とす' },
  m_feather: { id: 'm_feather', name: '小さな羽根', desc: 'ヘモフィが落とす' },
  m_grain: { id: 'm_grain', name: '桃色の粒', desc: 'モラクセ姉妹が落とす' },
  m_cerumen: { id: 'm_cerumen', name: '耳垢のかたまり', desc: '吸引で取り除いた耳垢' },
  m_core: { id: 'm_core', name: '膨隆の核', desc: '膨隆の主を鎮めた記念。使い道は第2章以降' },
  // 耳垢の洞窟（v0.2.10：設計レビュー46）
  m_slime: { id: 'm_slime', name: '緑のぬめり', desc: 'アエルギが落とす（耳垢の洞窟）' },
  m_cluster: { id: 'm_cluster', name: '黄色い粒', desc: 'スタフィ房が落とす（耳垢の洞窟）' },
  m_spore: { id: 'm_spore', name: '黒い胞子', desc: 'ニゲルが落とす（耳垢の洞窟）' },
};

/** 耳垢を取り除いたときに「耳垢のかたまり」が出る確率 */
export const CERUMEN_MAT_CHANCE = 0.5;

/** 交換で得られるもの */
export type ExchangeGain =
  | { kind: 'statPoint' } // 能力値のポイント＋1
  | { kind: 'respec' } // 能力値の振り直し
  | { kind: 'buff'; buff: BuffKind; sec: number } // 時間で切れる効果
  | { kind: 'gear'; id: string } // 装備
  | { kind: 'item'; id: string } // 道具
  | { kind: 'spell'; id: SpellId } // 魔法を覚える（設計レビュー37）
  | { kind: 'bag' }; // 当直カバン：おにぎりの持てる数＋3（v0.2.12 設計レビュー49 X3）

export type BuffKind = 'exp' | 'speed';

export interface ExchangeDef {
  id: string;
  name: string;
  desc: string;
  cost: { mats: Record<string, number>; money: number };
  gain: ExchangeGain;
  limit?: number; // 交換できる回数の上限（第1章）
}

export const EXCHANGES: ExchangeDef[] = [
  {
    id: 'x_notebook', name: '研修の手帳', desc: '能力値のポイント＋1（永久）',
    cost: { mats: { m_heat: 5, m_shell: 5, m_feather: 5, m_grain: 5 }, money: 50 }, gain: { kind: 'statPoint' }, limit: 5,
  },
  {
    id: 'x_review', name: '振り返りノート', desc: '能力値をすべてポイントに戻して振り直す',
    cost: { mats: { m_cerumen: 10 }, money: 30 }, gain: { kind: 'respec' },
  },
  {
    id: 'x_abstracts', name: '学会の抄録集', desc: '10分間、経験値1.5倍',
    cost: { mats: { m_heat: 5, m_shell: 3 }, money: 0 }, gain: { kind: 'buff', buff: 'exp', sec: 600 },
  },
  {
    id: 'x_candy', name: '差し入れのアメ', desc: '3分間、移動速度＋25%',
    cost: { mats: { m_feather: 3 }, money: 0 }, gain: { kind: 'buff', buff: 'speed', sec: 180 },
  },
  {
    id: 'x_shoes', name: '院内シューズ', desc: '移動速度＋10%（アクセサリー）',
    cost: { mats: { m_feather: 10 }, money: 0 }, gain: { kind: 'gear', id: 'g_shoes' }, limit: 1,
  },
  {
    id: 'x_onigiri', name: '当直のおにぎり', desc: 'HPを30回復する（道具）',
    cost: { mats: {}, money: 15 }, gain: { kind: 'item', id: 'i_onigiri' },
  },
  {
    id: 'x_onigiri_plus', name: '当直のおにぎり（上）', desc: 'HPを全回復する（道具）',
    cost: { mats: { m_cerumen: 3 }, money: 0 }, gain: { kind: 'item', id: 'i_onigiri_plus' },
  },
  {
    id: 'x_cushion', name: '待機所のクッション', desc: 'しまっている仲間に入る経験値・能力値が増えるアクセサリー',
    cost: { mats: { m_feather: 8 }, money: 60 }, gain: { kind: 'gear', id: 'g_cushion' }, limit: 1,
  },
  {
    // v0.2.12（設計レビュー49 X3）。素材の数は仮
    id: 'x_bag', name: '当直カバン', desc: 'おにぎり・おにぎり（上）の持てる数が＋3（ずっと）',
    cost: { mats: { m_feather: 6, m_shell: 4 }, money: 80 }, gain: { kind: 'bag' }, limit: 1,
  },
  {
    id: 'x_tech_cautery', name: '技術書：焼灼', desc: '魔法「焼灼」を覚える',
    cost: { mats: { m_heat: 10 }, money: 100 }, gain: { kind: 'spell', id: 'cautery' }, limit: 1,
  },
];

/** 時間で切れる効果の強さ */
export const BUFF_POWER: Record<BuffKind, number> = { exp: 1.5, speed: 0.25 };
/** 残り時間の上限（秒） */
export const BUFF_MAX_SEC = 1800;

// ---------------- 交換できる NPC（設計レビュー34） ----------------

/** 素材を研究費に換えるときの値段（1つあたり）。膨隆の核は換えない */
export const SELL_PRICE = 3;
export const UNSELLABLE = ['m_core'];

export interface TraderDef {
  id: string;
  name: string;
  /** 絵（既存の絵に色をのせて区別する） */
  texture: string;
  tint?: number;
  tx: number;
  ty: number;
  /** 扱う交換品（EXCHANGES の id）。回数の上限は NPC をまたいで共有 */
  stock: string[];
  /** 素材を研究費に換えられる */
  sell?: boolean;
  /** 主人公とぶつかる（集落の調合師だけ。外耳道の NPC は通り抜けられる） */
  solid?: boolean;
  greeting: string;
}

export const TRADERS: TraderDef[] = [
  {
    id: 't_pharmacist', name: '薬剤部の調合師', texture: 'pharmacist', tx: 16, ty: 132, solid: true,
    stock: ['x_notebook', 'x_review', 'x_abstracts', 'x_candy', 'x_shoes', 'x_onigiri_plus', 'x_tech_cautery'],
    greeting: '調合師「素材を持ってきてくれれば、役に立つものと換えてあげるよ」',
  },
  {
    id: 't_elder', name: '響きの民の長老', texture: 'hibiki0', tint: 0xffd27a, tx: 2, ty: 136, solid: true,
    stock: [], sell: true,
    greeting: '長老「余った素材は、わしが研究費に換えてやろう。村の研究のためにな」',
  },
  {
    id: 't_hairwood', name: '毛の林の番人', texture: 'pharmacist', tint: 0xb8e6a0, tx: 17, ty: 103,
    stock: ['x_abstracts', 'x_candy', 'x_onigiri', 'x_cushion', 'x_bag'],
    greeting: '番人「ここまで来て腹が減ったろう。集落まで戻らなくても、ここで換えていけ」',
  },
  {
    id: 't_cleaner', name: '峡部の耳垢掃除屋', texture: 'pharmacist', tint: 0xe8c890, tx: 17, ty: 81,
    stock: ['x_onigiri_plus', 'x_review'],
    greeting: '掃除屋「耳垢のかたまりなら、いい物と換えてやるよ。この先は狭いからね」',
  },
  {
    id: 't_watch', name: '骨部の見張り', texture: 'pharmacist', tint: 0xa8c8f0, tx: 14, ty: 72,
    stock: ['x_notebook', 'x_shoes'],
    greeting: '見張り「この先の骨部は皮膚が薄い。奥へ行く前に、しっかり鍛えていけ」',
  },
];
