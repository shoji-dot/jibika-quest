// 素材と交換品（設計レビュー31。数値はすべて仮）。
// 素材の名前は演出で、医学的な事実を表すものではない。交換品の名前は医師の日常をモチーフにした演出で、
// 実際の薬の名前や効能はゲームの効果に使わない（Instruction 6-4）。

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
};

/** 耳垢を取り除いたときに「耳垢のかたまり」が出る確率 */
export const CERUMEN_MAT_CHANCE = 0.5;

/** 交換で得られるもの */
export type ExchangeGain =
  | { kind: 'statPoint' } // 能力値のポイント＋1
  | { kind: 'respec' } // 能力値の振り直し
  | { kind: 'buff'; buff: BuffKind; sec: number } // 時間で切れる効果
  | { kind: 'gear'; id: string } // 装備
  | { kind: 'item'; id: string }; // 道具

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
    id: 'x_onigiri_plus', name: '当直のおにぎり（上）', desc: 'HPを全回復する（道具）',
    cost: { mats: { m_cerumen: 3 }, money: 0 }, gain: { kind: 'item', id: 'i_onigiri_plus' },
  },
];

/** 時間で切れる効果の強さ */
export const BUFF_POWER: Record<BuffKind, number> = { exp: 1.5, speed: 0.25 };
/** 残り時間の上限（秒） */
export const BUFF_MAX_SEC = 1800;
