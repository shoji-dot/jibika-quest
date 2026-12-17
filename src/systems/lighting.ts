// 暗さと明かり（純粋ロジック）
// 外耳道の奥ほど外の光が届かず暗い、という「演出」。医学的事実として説明はしない。

/** [行（タイル単位）, 暗さ 0〜1]。行は上（内側）ほど小さい。間は直線で補間する */
export const DARKNESS_POINTS: readonly [number, number][] = [
  [0, 0.85], // 鼓膜の門
  [6, 0.85],
  [10, 0.8], // 骨部
  [71, 0.8],
  [75, 0.7], // 峡部
  [78, 0.7],
  [82, 0.55], // 軟骨部（入口側は外光が少し届く）
  [116, 0.55],
  [121, 0], // コンカの集落（屋外）
  [139, 0],
  [140, 0.6], // 耳垢の洞窟（v0.2.10）：軟骨部より少し暗い
  [189, 0.6],
  [190, 0.3], // 当直明けの夢回廊（v0.3.1）：ほの暗い夢の中
  [207, 0.3],
  [208, 0.3], // 第2章 鼓室の広間（v0.4.0）：内視鏡の光で照らされた広間
  [299, 0.3], // 奥の上鼓室（v0.4.4）まで同じ
  [300, 0.05], // 耳珠の丘（v0.4.5）：外の光が届く丘
  [349, 0.05],
  [350, 0.35], // 耳管（v0.5.0）：細い管の中
  [399, 0.35],
  [400, 0.2], // 上咽頭（v0.5.1）：耳管より広く、少し明るい（演出）
  [439, 0.2],
  [440, 0.05], // 鼻腔（v0.6.0）：前（鼻の穴）は外の光で明るく、奥ほど暗い（演出）
  [491, 0.3],
  [499, 0.3],
  [500, 0.25], // 共通の出口の前（v0.6.1）
  [519, 0.25],
  [520, 0.25], // 副鼻腔（v0.6.2）：篩骨洞の迷路と蝶形骨洞は暗い（演出）
  [529, 0.25],
  [530, 0.45],
  [549, 0.45],
  [550, 0.3],
  [561, 0.3],
  [562, 0.4],
  [575, 0.4],
  [576, 0.35], // 上顎洞（v0.6.3）：やや暗い（演出）
  [599, 0.35],
  [600, 0.3], // 中咽頭の広間（v0.7.0）
  [619, 0.3],
  [620, 0.4], // 扁桃の森（v0.7.0）：暗め（演出）
  [659, 0.4],
  [660, 0.45], // 扁桃の裏（v0.7.1）：暗い（演出）
  [679, 0.45],
  [680, 0.35], // 下咽頭の広間（v0.7.2）
  [699, 0.35],
  [700, 0.4], // 喉頭の前庭（v0.7.2）
  [719, 0.4],
  [720, 0.4], // 声帯の間（v0.7.3）
  [739, 0.4],
  [740, 0.35], // 副咽頭間隙・耳下腺（v0.8.0）・顎下腺・ワルトン管（v0.8.1）・側頸・甲状腺（v0.8.2）・内耳（v0.9.1）
  [989, 0.35],
  [990, 0.4], // 渦巻の塔（v0.9.2）：上ほど少し暗い（演出）
  [1029, 0.35],
  [1030, 0.42], // 頂の部屋（v0.9.2）
  [1049, 0.42],
];

/** 行（小数可）に対する暗さ */
export function darknessAtRow(row: number): number {
  const pts = DARKNESS_POINTS;
  if (row <= pts[0][0]) return pts[0][1];
  for (let i = 1; i < pts.length; i++) {
    const [r1, d1] = pts[i];
    if (row <= r1) {
      const [r0, d0] = pts[i - 1];
      const t = (row - r0) / (r1 - r0);
      return d0 + (d1 - d0) * t;
    }
  }
  return pts[pts.length - 1][1];
}

export const BASE_LIGHT = 44; // 帽子のヘッドライト（ワールド座標 px）
export const FOCUS_LIGHT_PER_POINT = 2;
export const FOCUS_LIGHT_MAX = 20;

/** 明かりの半径 ＝ 基本 ＋ 集中の補正（上限あり）＋ 装備の補正 */
export function lightRadius(focus: number, equipBonus: number): number {
  const fromFocus = Math.min(FOCUS_LIGHT_MAX, Math.max(0, focus) * FOCUS_LIGHT_PER_POINT);
  return BASE_LIGHT + fromFocus + Math.max(0, equipBonus);
}

/** 装備中の防具・アクセサリーの「明るさ」の合計（定義が無いものは0） */
export function equipmentLight(
  equipment: { armor: string | null; acc1: string | null; acc2: string | null },
  lightOf: (id: string) => number | undefined,
): number {
  let sum = 0;
  for (const id of [equipment.armor, equipment.acc1, equipment.acc2]) {
    if (id) sum += lightOf(id) ?? 0;
  }
  return sum;
}
