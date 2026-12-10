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
  m_drop: { id: 'm_drop', name: '濁ったしずく', desc: '鼓室の「滲出のしずく」が落とす。技術書：ドリルの交換に使う（v0.4.3）' },
  m_pearl: { id: 'm_pearl', name: '真珠のうろこ', desc: '上鼓室の「真珠竜の子」が落とす。使い道は第2章の先で増える（v0.4.3）' },
  m_pearlcore: { id: 'm_pearlcore', name: '真珠の核', desc: '真珠竜を鎮めた記念。使い道は第2章の先で（v0.4.4）' },
  // 耳垢の洞窟（v0.2.10：設計レビュー46）
  m_slime: { id: 'm_slime', name: '緑のぬめり', desc: 'アエルギが落とす（耳垢の洞窟）' },
  m_cluster: { id: 'm_cluster', name: '黄色い粒', desc: 'スタフィ房が落とす（耳垢の洞窟）' },
  m_spore: { id: 'm_spore', name: '黒い胞子', desc: 'ニゲルが落とす（耳垢の洞窟）' },
  // 当直明けの夢回廊（v0.3.1：設計レビュー58 EE3）
  m_dream: { id: 'm_dream', name: '夢のかけら', desc: '夢回廊の幻が落とす。目が覚めても消えない' },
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
    // v0.3.0：その場で振り直す代わりに、振り直しの道具「白紙の研修計画書」を1枚もらう（値段は同じ）
    id: 'x_review', name: '振り返りノート', desc: '道具「白紙の研修計画書」（能力値の振り直し）を1枚',
    cost: { mats: { m_cerumen: 10 }, money: 30 }, gain: { kind: 'item', id: 'i_plan' },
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
  // v0.2.14（設計レビュー54 BB2）：仲間の能力値アップの道具
  {
    id: 'x_book_vit', name: '鍛錬の書（体力）', desc: '選んだ仲間の体力＋1（道具。素材の数は仮）',
    cost: { mats: { m_slime: 4, m_heat: 4 }, money: 120 }, gain: { kind: 'item', id: 'i_book_vit' },
  },
  {
    id: 'x_book_str', name: '鍛錬の書（攻撃力）', desc: '選んだ仲間の攻撃力＋1（道具。素材の数は仮）',
    cost: { mats: { m_heat: 6, m_cluster: 3 }, money: 120 }, gain: { kind: 'item', id: 'i_book_str' },
  },
  {
    id: 'x_book_aspd', name: '鍛錬の書（攻撃速度）', desc: '選んだ仲間の攻撃速度＋1（道具。素材の数は仮）',
    cost: { mats: { m_feather: 6, m_cluster: 3 }, money: 120 }, gain: { kind: 'item', id: 'i_book_aspd' },
  },
  {
    id: 'x_book_mag', name: '鍛錬の書（処置力）', desc: '選んだ仲間の処置力＋1（道具。素材の数は仮）',
    cost: { mats: { m_spore: 4, m_grain: 4 }, money: 120 }, gain: { kind: 'item', id: 'i_book_mag' },
  },
  {
    id: 'x_book_def', name: '鍛錬の書（防御）', desc: '選んだ仲間の防御＋1（道具。素材の数は仮）',
    cost: { mats: { m_shell: 6, m_cerumen: 3 }, money: 120 }, gain: { kind: 'item', id: 'i_book_def' },
  },
  {
    id: 'x_book_res', name: '鍛錬の書（抵抗力）', desc: '選んだ仲間の抵抗力＋1（道具。素材の数は仮）',
    cost: { mats: { m_spore: 3, m_shell: 4 }, money: 120 }, gain: { kind: 'item', id: 'i_book_res' },
  },
  {
    id: 'x_book_luk', name: '鍛錬の書（幸運）', desc: '選んだ仲間の幸運＋1（道具。素材の数は仮）',
    cost: { mats: { m_grain: 6, m_feather: 3 }, money: 120 }, gain: { kind: 'item', id: 'i_book_luk' },
  },
  {
    id: 'x_tech_cautery', name: '技術書：焼灼', desc: '魔法「焼灼」を覚える',
    cost: { mats: { m_heat: 10 }, money: 100 }, gain: { kind: 'spell', id: 'cautery' }, limit: 1,
  },
  // v0.4.3（設計レビュー77 PP3）：ドリル。第2章の素材の使い道。数は仮
  {
    id: 'x_tech_drill', name: '技術書：ドリル', desc: '魔法「ドリル」を覚える（骨の壁を削れる）',
    cost: { mats: { m_drop: 12 }, money: 300 }, gain: { kind: 'spell', id: 'drill' }, limit: 1,
  },
  // v0.3.1（設計レビュー58 EE3）：夢のかけらの交換。数は仮
  { id: 'x_dream_snack', name: '仲間のおやつ', desc: '道具', cost: { mats: { m_dream: 3 }, money: 0 }, gain: { kind: 'item', id: 'i_pet_snack' } },
  { id: 'x_dream_bell', name: '目覚めの鈴', desc: '道具（倒れた仲間を1匹復活）', cost: { mats: { m_dream: 30 }, money: 0 }, gain: { kind: 'item', id: 'i_pet_bell' } },
  { id: 'x_dream_plan', name: '白紙の研修計画書', desc: '道具（能力値の振り直し）', cost: { mats: { m_dream: 20 }, money: 0 }, gain: { kind: 'item', id: 'i_plan' } },
  { id: 'x_dream_book_vit', name: '鍛錬の書（体力）', desc: '道具', cost: { mats: { m_dream: 10 }, money: 0 }, gain: { kind: 'item', id: 'i_book_vit' } },
  { id: 'x_dream_book_str', name: '鍛錬の書（攻撃力）', desc: '道具', cost: { mats: { m_dream: 10 }, money: 0 }, gain: { kind: 'item', id: 'i_book_str' } },
  { id: 'x_dream_book_aspd', name: '鍛錬の書（攻撃速度）', desc: '道具', cost: { mats: { m_dream: 10 }, money: 0 }, gain: { kind: 'item', id: 'i_book_aspd' } },
  { id: 'x_dream_book_mag', name: '鍛錬の書（処置力）', desc: '道具', cost: { mats: { m_dream: 10 }, money: 0 }, gain: { kind: 'item', id: 'i_book_mag' } },
  { id: 'x_dream_book_def', name: '鍛錬の書（防御）', desc: '道具', cost: { mats: { m_dream: 10 }, money: 0 }, gain: { kind: 'item', id: 'i_book_def' } },
  { id: 'x_dream_book_res', name: '鍛錬の書（抵抗力）', desc: '道具', cost: { mats: { m_dream: 10 }, money: 0 }, gain: { kind: 'item', id: 'i_book_res' } },
  { id: 'x_dream_book_luk', name: '鍛錬の書（幸運）', desc: '道具', cost: { mats: { m_dream: 10 }, money: 0 }, gain: { kind: 'item', id: 'i_book_luk' } },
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
  /** 地図に置かない（夢回廊のベッドの画面から開く交換。v0.3.1） */
  hidden?: boolean;
  greeting: string;
}

export const TRADERS: TraderDef[] = [
  {
    id: 't_pharmacist', name: '薬剤部の調合師', texture: 'pharmacist', tx: 16, ty: 132, solid: true,
    stock: ['x_notebook', 'x_review', 'x_abstracts', 'x_candy', 'x_shoes', 'x_onigiri_plus', 'x_tech_cautery', 'x_tech_drill'],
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
    stock: ['x_notebook', 'x_shoes', 'x_book_vit', 'x_book_str', 'x_book_aspd', 'x_book_mag', 'x_book_def', 'x_book_res', 'x_book_luk'],
    greeting: '見張り「この先の骨部は皮膚が薄い。奥へ行く前に、しっかり鍛えていけ。仲間もな」',
  },
  // 夢回廊の夢のかけらの交換（v0.3.1：設計レビュー58 EE3）。当直室のベッドの画面から開く
  {
    id: 't_dream', name: '夢のかけらの交換', texture: 'pharmacist', tx: -99, ty: -99, hidden: true,
    stock: ['x_dream_snack', 'x_dream_bell', 'x_dream_plan', 'x_dream_book_vit', 'x_dream_book_str', 'x_dream_book_aspd', 'x_dream_book_mag', 'x_dream_book_def', 'x_dream_book_res', 'x_dream_book_luk'],
    greeting: '夢のかけらは、目が覚めても手のひらに残っている。不思議な力がこもっているようだ。',
  },
];
