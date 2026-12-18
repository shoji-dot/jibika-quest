import { inRingTile } from '../systems/innerEar';
import { inApexTile, inTowerTile } from '../systems/cochlea';
import { inArenaTile, inMastoidTile } from '../systems/mastoid';
// A0 コンカの集落 ＋ A1 外耳道回廊（＋鼓膜の門の手前）のマップ生成
//
// 画面の「下＝外側、上＝内側（深部）」。企画書 04 に対応。
// 解剖学的な順序（台帳 MED-EAC-01〜04）：
//   集落（耳甲介）→ 軟骨部（外側1/3）→ 峡部（最狭部）→ 骨部（内側2/3）→ 鼓膜
// 長さの比率・S字の形は演出。スケールは実物と無関係。

import type { EnemyKind } from './gameData';
import type { SpawnZone } from '../systems/spawning';

export const TILE = 16;
export const MAP_W = 20;
export const MAP_H = 1130; // v0.10.1：その下（行1110〜1129）に乳突の奥のボス部屋（設計レビュー134）。v0.10.0：その下（行1050〜1109）にクリア後の左耳の鼓室と乳突の迷宮（設計レビュー132）。v0.9.2：その下（行990〜1049）に蝸牛「渦巻の塔」と頂の部屋（設計レビュー128）。v0.9.1：その下（行900〜989）に内耳の前庭・三半規管（設計レビュー126）。v0.8.2：その下（行840〜899）に側頸・甲状腺（設計レビュー120）。v0.8.1：その下（行780〜839）に顎下腺・ワルトン管（設計レビュー117）。v0.8.0：その下（行740〜779）に副咽頭間隙・耳下腺（設計レビュー111）。v0.7.3：その下（行720〜739）に声帯の間（設計レビュー109）。v0.7.2：その下（行680〜719）に下咽頭・喉頭（設計レビュー107）。v0.7.1：その下（行660〜679）に扁桃の裏（設計レビュー105）。v0.7.0：その下（行600〜659）に中咽頭（設計レビュー103）。v0.6.3：その下（行576〜599）に上顎洞（設計レビュー100）。v0.6.2：その下（行520〜575）に副鼻腔（設計レビュー98）。v0.6.1：その下（行500〜519）に共通の出口の前の部屋（設計レビュー96）。v0.6.0：その下（行440〜499）に鼻腔（設計レビュー94）。v0.5.1：その下（行400〜439）に上咽頭（設計レビュー87 TT2）。v0.5.0：その下（行350〜399）に耳管（設計レビュー87 TT2）。v0.4.5：行300〜349 に耳珠の丘（設計レビュー84 SS2）。v0.4.4：行250〜299 に奥の上鼓室（設計レビュー82 RR1）。v0.2.10：集落の下（行140〜189）に耳垢の洞窟（設計レビュー46）。v0.3.1：その下（行190〜207）に夢回廊の部屋（設計レビュー58）。v0.4.0：その下（行208〜249）に第2章の鼓室（設計レビュー63）
/** 外耳道の最も外側（集落の直前）の行 */
export const CANAL_BOTTOM = 119;

/** タイル番号（art.ts のタイルセットの並びと一致させる） */
export const T = {
  VOID: 0,
  SKIN_WALL: 1,
  BONE_WALL: 2,
  SKIN_FLOOR: 3,
  BONE_FLOOR: 4,
  HAIR: 5,
  VILLAGE_FLOOR: 6,
  HOUSE_WALL: 7,
  ROOF: 8,
  DOOR: 9,
  TM: 10,
  FLOWER: 11,
} as const;

/** 通行できるタイル */
export const WALKABLE: ReadonlySet<number> = new Set([T.SKIN_FLOOR, T.BONE_FLOOR, T.HAIR, T.VILLAGE_FLOOR, T.FLOWER]);

export interface Region {
  id: string;
  name: string;
  en: string;
  y0: number; // タイル行（含む）
  y1: number;
  canal: boolean; // 外耳道内（床が外向きに流れる：MED-EAC-04）
  flow?: number; // 床の流れの速さ px/秒（省略時は外耳道と同じ。v0.6.0：鼻腔は弱め）
}

export const REGIONS: Region[] = [
  { id: 'gate', name: '鼓膜の門', en: 'Tympanic membrane', y0: 0, y1: 9, canal: true }, // 行2〜9は鼓膜の前の広間（設計レビュー21 D3）
  { id: 'bony', name: '外耳道・骨部', en: 'Bony part', y0: 10, y1: 73, canal: true },
  { id: 'isthmus', name: '外耳道・峡部', en: 'Isthmus', y0: 74, y1: 79, canal: true },
  { id: 'cart', name: '外耳道・軟骨部', en: 'Cartilaginous part', y0: 80, y1: 119, canal: true },
  { id: 'village', name: 'コンカの集落', en: 'Concha village', y0: 120, y1: 139, canal: false },
  // 耳垢の洞窟（v0.2.10）。地図の上では集落の下に置くが、行き来は外耳道の軟骨部の入口から（実際の耳に脇道の洞窟はない：演出）
  { id: 'cave', name: '耳垢の洞窟', en: 'Cerumen cave', y0: 140, y1: 189, canal: false },
  // 当直明けの夢回廊（v0.3.1：設計レビュー58）。当直室のベッドで眠って見る夢。地図の上の位置は演出（行き来はベッドから）
  { id: 'dream', name: '当直明けの夢回廊', en: 'Dream corridor', y0: 190, y1: 207, canal: false },
  // 第2章 鼓室の広間（v0.4.0：設計レビュー63 HH4）。行き来は鼓膜の門の「皮弁の扉」から（地図の上の位置は演出）。
  // 右耳を外側（鼓膜の側）から見た図として描く：上＝上鼓室・天蓋、下＝鼓室の床、左＝耳管（前）、右＝乳突洞口（後ろ）
  // v0.4.4：奥の上鼓室（行250〜299）も同じ鼓室の場所に数える（地図の上では下に足すが、行き来は骨のすき間から。位置は演出）
  { id: 'tympanum', name: '鼓室の広間', en: 'Tympanic cavity', y0: 208, y1: 299, canal: false },
  // v0.4.5：耳珠の丘（行300〜349）。集落の「丘への小道」からの瞬間移動でつなぐ（地図で下に足す位置は演出）
  { id: 'tragus', name: '耳珠の丘', en: 'Tragus hill', y0: 300, y1: 349, canal: false },
  // v0.5.0：耳管（行350〜399）。鼓室の「耳管の口」からの瞬間移動でつなぐ。床は上咽頭の向き（画面の下）へ流れる
  // （中耳の分泌物を上咽頭へ運ぶ働き：台帳 MED-ET-02 の演出）。地図で下に足す位置は演出
  { id: 'tube', name: '耳管', en: 'Eustachian tube', y0: 350, y1: 399, canal: true },
  // v0.5.1：上咽頭（行400〜439）。耳管の出口から歩いて下りる。尾根・広場・陰のくぼみ（設計レビュー87 TT2）。位置関係は演出
  { id: 'nasopharynx', name: '上咽頭', en: 'Nasopharynx', y0: 400, y1: 439, canal: false },
  // v0.6.0：鼻腔（行440〜499）。上が前（鼻の穴）、下が後ろ（後鼻孔）。床は上咽頭の向き（下）へ弱く流れる（線毛の演出：MED-NOSE-03。設計レビュー94）
  { id: 'nose', name: '鼻腔', en: 'Nasal cavity', y0: 440, y1: 499, canal: true, flow: 9 },
  // v0.6.1：共通の出口の前（行500〜519）。中鼻道の奥の扉から入る部屋。ボス「鼻茸の房」（設計レビュー96）。床は流れない
  { id: 'omc', name: '共通の出口の前', en: 'Ostiomeatal complex', y0: 500, y1: 519, canal: false },
  // v0.6.2：副鼻腔（設計レビュー98）。分かれ道と篩骨洞の迷路（行520〜549）、前頭洞（550〜561。細い道は下へ流れる）、蝶形骨洞（562〜575）
  { id: 'sinus', name: '篩骨洞', en: 'Ethmoid sinus', y0: 520, y1: 549, canal: false },
  { id: 'frontal', name: '前頭洞', en: 'Frontal sinus', y0: 550, y1: 561, canal: true, flow: 12 },
  { id: 'sphenoid', name: '蝶形骨洞', en: 'Sphenoid sinus', y0: 562, y1: 575, canal: false },
  // v0.6.3：上顎洞（行576〜599）。分かれ道の扉から入る大きな部屋。ボス「真菌の塊」（設計レビュー100）。床は流れない
  { id: 'maxillary', name: '上顎洞', en: 'Maxillary sinus', y0: 576, y1: 599, canal: false },
  // v0.7.0：第3部 第6章 中咽頭（設計レビュー103）。広場の下の門から入る。口峡の広間と、左右の扁桃の森。床は流れない
  { id: 'oro', name: '中咽頭', en: 'Oropharynx', y0: 600, y1: 619, canal: false },
  { id: 'tonsil_l', name: '左の扁桃の森', en: 'Palatine tonsil (left)', y0: 620, y1: 639, canal: false },
  { id: 'tonsil_r', name: '右の扁桃の森', en: 'Palatine tonsil (right)', y0: 640, y1: 659, canal: false },
  // v0.7.1：扁桃の裏（行660〜679）。右の森の奥の扉から入る部屋。ボス「膿の袋」（設計レビュー105）
  { id: 'tonsil_back', name: '扁桃の裏', en: 'Peritonsillar space', y0: 660, y1: 679, canal: false },
  // v0.7.2：第7章 下咽頭・喉頭（設計レビュー107）。口峡の広間の下の扉から。床は流れない（飲みこみの波のときだけ押す）
  { id: 'hypo', name: '下咽頭', en: 'Hypopharynx', y0: 680, y1: 699, canal: false },
  { id: 'larynx', name: '喉頭', en: 'Larynx', y0: 700, y1: 719, canal: false },
  // v0.7.3：声帯の間（行720〜739）。声門の下の扉から入る部屋。ボス「向かい合う二つのこぶ」（設計レビュー109）
  { id: 'folds', name: '声帯', en: 'Vocal folds', y0: 720, y1: 739, canal: false },
  // v0.8.0：第4部 第8章 唾液腺（設計レビュー111）。扁桃の裏の東の「外への扉」から。床は流れない
  { id: 'pps', name: '副咽頭間隙', en: 'Parapharyngeal space', y0: 740, y1: 759, canal: false },
  { id: 'parotid', name: '耳下腺', en: 'Parotid gland', y0: 760, y1: 779, canal: false },
  // v0.8.1：顎下腺・ワルトン管（設計レビュー117）。耳下腺の下のしっぽの扉から。管の中は「食事の合図」のときだけ押す
  { id: 'smg', name: '顎下腺', en: 'Submandibular gland', y0: 780, y1: 799, canal: false },
  { id: 'duct', name: 'ワルトン管', en: "Wharton's duct", y0: 800, y1: 839, canal: false },
  // v0.8.2：第9章 首（設計レビュー120）。顎下腺の深葉の東の扉から。床は流れない
  { id: 'latneck', name: '側頸', en: 'Lateral neck', y0: 840, y1: 869, canal: false },
  { id: 'thyroid', name: '甲状腺', en: 'Thyroid gland', y0: 870, y1: 899, canal: false },
  // v0.9.1：終章 内耳（設計レビュー126）。鼓室の内側の壁の前庭窓の扉から。床は流れない
  { id: 'vestibule', name: '前庭', en: 'Vestibule', y0: 900, y1: 929, canal: false },
  { id: 'latcanal', name: '外側半規管', en: 'Lateral semicircular canal', y0: 930, y1: 949, canal: false },
  { id: 'antcanal', name: '前半規管', en: 'Anterior semicircular canal', y0: 950, y1: 969, canal: false },
  { id: 'postcanal', name: '後半規管', en: 'Posterior semicircular canal', y0: 970, y1: 989, canal: false },
  // v0.9.2：蝸牛「渦巻の塔」と頂の部屋（設計レビュー128）。前庭の西の扉から。床は流れない
  { id: 'cochlea', name: '蝸牛（渦巻の塔）', en: 'Cochlea', y0: 990, y1: 1029, canal: false },
  { id: 'apex', name: '蝸牛の頂', en: 'Cochlear apex', y0: 1030, y1: 1049, canal: false },
  // v0.10.0：クリア後の左耳（設計レビュー132）。上咽頭の広場の西の壁の「左の耳管の口」から
  { id: 'ltymp', name: '左耳の鼓室', en: 'Tympanic cavity (left)', y0: 1050, y1: 1069, canal: false },
  { id: 'mastoid', name: '乳突の迷宮', en: 'Mastoid air cells', y0: 1070, y1: 1109, canal: false },
  { id: 'mastoid_deep', name: '乳突の奥', en: 'Mastoid (deep)', y0: 1110, y1: 1129, canal: false }, // v0.10.1：ボス「乳突炎」
];

/** 鼓室の広間（v0.4.0）の形（タイル） */
export const TYMP = {
  upperTop: 216, // 上の段（上鼓室の手前）
  upperBottom: 219,
  chasmTop: 220, // 耳小骨の橋がかかる谷
  chasmBottom: 222,
  hallTop: 223, // 広間
  hallBottom: 242,
  left: 2,
  right: 17,
  bridge: [9, 10] as const, // 耳小骨の橋の列
  chordaRow: 224, // 鼓索神経（触れてはいけない糸）の行。橋のたもとだけくぐれる
  tubeRows: [236, 238] as const, // 耳管の口（左の壁）
  jugular: { x0: 7, x1: 12, y0: 241, y1: 242 }, // 鼓室の床の下に頸静脈球（危険床：見た目と看板）
} as const;
/** 上鼓室の部屋（v0.4.3：設計レビュー77 PP1）。門の骨の壁（崩せる）と、奥の骨の壁（v0.4.4 まで崩せない） */
export const ATTIC = {
  top: 212,
  bottom: 214,
  left: 4,
  right: 15,
  gate: { row: 215, xs: [9, 10] as const }, // 門の骨の壁の通り道（上の段の真ん中の1行上）
  inner: { row: 211, xs: [9, 10] as const }, // 奥の骨の壁（壁のタイルの上に絵を置くだけ）
} as const;
/**
 * 奥の上鼓室（v0.4.4：設計レビュー82 RR1）。地図の上では鼓室の下（行250〜299）に足し、瞬間移動でつなぐ。
 * 実際の上鼓室は鼓室の下にはない（位置は作りの都合。解剖の位置関係として説明しない）。
 * 「骨のすき間」「上鼓室のくぼみ」はゲームの名前。
 */
export const DEEP = {
  innerHp: 40, // 奥の骨の壁の耐久（門は24。仮）
  gap: { tx: 10, ty: 210 }, // 奥の骨の壁の先の「骨のすき間」：通路へ移る
  passTop: 250,
  passBottom: 265, // 真珠竜の間の画面は、入口の狭い通路から（戦いの最中に、押されて前の画面へ戻らないように）
  arrive: { tx: 10, ty: 252 }, // 通路に着く場所
  back: { tx: 10, ty: 250 }, // 上鼓室へ戻る骨のすき間（通路の上の端）
  atticReturn: { tx: 10, ty: 213 }, // 上鼓室へ戻ったときに立つ場所
  hole: { tx: 2, ty: 259 }, // 通路の左の壁の小さな穴：くぼみへ
  holeReturn: { tx: 4, ty: 259 }, // くぼみから戻ったときに立つ場所
  lairTop: 266,
  lairBottom: 289,
  arenaTop: 272, // 真珠竜の間の広い所
  arenaBottom: 287,
  dragon: { tx: 10, ty: 279 },
  pillars: [
    { tx: 5, ty: 276 },
    { tx: 14, ty: 276 },
    { tx: 5, ty: 284 },
    { tx: 14, ty: 284 },
  ],
  nookTop: 290,
  nookBottom: 299,
  nookArrive: { tx: 10, ty: 295 },
  nookExit: { tx: 10, ty: 297 }, // くぼみの出口：通路へ戻る
  chest: { tx: 10, ty: 292 }, // ご褒美の箱
} as const;
/**
 * 耳珠の丘（v0.4.5：設計レビュー84 SS2）。地図の上では一番下（行300〜349）に足し、集落の「丘への小道」から瞬間移動でつなぐ。
 * 実際の耳珠は外耳道の入口の前にある（台帳 MED-AUR-01）。丘として登る形・位置は演出。
 */
export const HILL = {
  path: { tx: 17, ty: 121 }, // 集落の右上の「丘への小道」
  villageReturn: { tx: 15, ty: 122 }, // 丘から戻ったときに立つ場所（集落）
  baseArrive: { tx: 10, ty: 341 }, // 丘のふもとに着く場所
  baseExit: { tx: 10, ty: 343 }, // ふもとの下の端：集落へ戻る
  hole: { tx: 2, ty: 322 }, // 斜面の左の小さな穴：見晴らし台へ
  holeReturn: { tx: 4, ty: 322 },
  viewArrive: { tx: 10, ty: 346 },
  viewExit: { tx: 10, ty: 348 }, // 見晴らし台の出口：斜面へ戻る
  chest: { tx: 5, ty: 345 }, // 見晴らし台の箱
  crystal: { tx: 10, ty: 304 }, // 頂上の「耳珠の軟骨」の結晶
} as const;
/**
 * 耳管（v0.5.0：設計レビュー87 TT2・TT3）。地図の上では一番下（行350〜399）に足し、鼓室の「耳管の口」から瞬間移動でつなぐ。
 * 外側の3分の1は骨、内側の3分の2は線維軟骨（台帳 MED-ET-01）。画面の分け方・長さの比は演出。
 */
export const TUBE = {
  mouth: { tx: 1, ty: 237 }, // 鼓室の左の壁の「耳管の口」
  tympReturn: { tx: 3, ty: 237 }, // 耳管から鼓室へ戻ったときに立つ場所
  back: { tx: 10, ty: 350 }, // 耳管の上の端：鼓室へ戻る
  arrive: { tx: 10, ty: 352 }, // 耳管に着く場所
  cartTop: 370, // ここから軟骨部
  exitTop: 390, // ここから出口
  door: { row: 394, xs: [9, 10] as const }, // 飲み込むと開く扉
  landing: { tx: 10, ty: 397 }, // 扉の先（v0.5.1 で上咽頭へ）
} as const;
/**
 * 上咽頭（v0.5.1：設計レビュー87 TT2・TT5・TT7）。耳管の出口から歩いて下りる（地図の上では一番下、行400〜439）。
 * 上咽頭は咽頭のいちばん上で、耳管の開口部とアデノイドがある（台帳 MED-NP-01）。開口部の後ろに耳管隆起（MED-NP-02）。
 * 尾根・広場・くぼみの形と位置関係、門の向きは演出。「陰のくぼみ」はゲームの名前（ローゼンミュラー窩の説明には使わない）。
 */
export const NP = {
  ridgeTop: 400, // 耳管隆起の尾根（出口の前の盛り上がり。その裏に分岐）
  ridgeMound: { x0: 7, x1: 12, y0: 403, y1: 404 }, // 尾根の盛り上がり（通れない。左右を回る）
  hole: { tx: 2, ty: 407 }, // 尾根の左の陰の穴：陰のくぼみへ
  holeReturn: { tx: 4, ty: 407 },
  plazaTop: 410, // 上咽頭の広場（番人との戦い。勝つと詰所）
  plazaBottom: 429,
  plazaDoor: { tx: 3, ty: 410 }, // 広場の左上の入口（耳管の出口の側）
  guard: { tx: 11, ty: 413 }, // 番人アデノイド（天井と後ろの壁から垂れ下がる：MED-NP-03）
  recessTop: 430, // 陰のくぼみ（分岐の小部屋）
  recessBottom: 439,
  recessArrive: { tx: 10, ty: 435 },
  recessExit: { tx: 10, ty: 437 }, // くぼみの出口：尾根へ戻る
  chest: { tx: 10, ty: 432 }, // ご褒美の箱
  // 番人を倒したあとの詰所（拠点）
  desk: { tx: 4, ty: 426 }, // セーブの机
  outpost: { tx: 15, ty: 426 }, // 医療材料室の出張所
  pipe: { tx: 8, ty: 427 }, // 集落へ戻る「伝声管の道」
  villagePipe: { tx: 2, ty: 131 }, // 集落の側の伝声管（第3章クリアのあと）
  villageReturn: { tx: 4, ty: 131 }, // 集落に着いたときに立つ場所
  pipeArrive: { tx: 8, ty: 425 }, // 詰所に着いたときに立つ場所
  // 予告の門（閉じている）。前＝鼻の奥（後鼻孔）、下＝中咽頭、上＝頭蓋底。向きは演出
  gates: [
    { id: 'nose', tx: 18, ty: 418, tint: 0xf0b8c8 },
    { id: 'throat', tx: 10, ty: 429, tint: 0xf0c890 },
    { id: 'skull', tx: 15, ty: 410, tint: 0xffffff },
  ],
} as const;
/**
 * 鼻腔（v0.6.0：設計レビュー94）。広場の前の門（後鼻孔）から入る（地図の上では一番下、行440〜499）。
 * 上が前（鼻の穴）、下が後ろ（後鼻孔）。左右の鼻腔は鼻中隔（x9〜10）で分かれ、後鼻孔の前室でだけつながる（MED-NOSE-01）。
 * 鼻甲介は本当は上・中・下に重なるが、上から見た地図では描けないので、奥から上・中・下の段として並べる（演出）。
 */
export const NOSE = {
  top: 440,
  frontBottom: 445, // 鼻の入口（行441〜445）
  // 鼻甲介の段（y0〜y1）。段ごとに：外側の壁ぞいの盛り上がり（鼻甲介）・その外側の行き止まりの通り道（鼻道）・通り道の腫れる場所
  tiers: [
    { id: 'inf', name: '下鼻甲介', y0: 446, y1: 461 },
    { id: 'mid', name: '中鼻甲介', y0: 462, y1: 477 },
    { id: 'sup', name: '上鼻甲介', y0: 478, y1: 491 },
  ],
  sides: [
    { id: 'L', x0: 1, x1: 8, meatus: 1, mound: [2, 3], pass: [4, 8] }, // 左の鼻腔（外側の壁は x0）
    { id: 'R', x0: 11, x1: 18, meatus: 18, mound: [16, 17], pass: [11, 15] }, // 右の鼻腔（鏡写し）
  ],
  choanaTop: 492, // 後鼻孔（行492〜493。左 x4〜5、右 x14〜15。間は骨の仕切り）
  choanaXs: [[4, 5], [14, 15]],
  roomTop: 494, // 後鼻孔の前室（行494〜498）
  arrive: { tx: 10, ty: 496 }, // 広場から来たときに立つ場所
  back: { tx: 10, ty: 498 }, // 上咽頭の広場へ戻る
  plazaReturn: { tx: 15, ty: 418 }, // 広場に戻ったときに立つ場所
  plazaGate: { tx: 17, ty: 418 }, // 広場の前の門のそば（第3章クリアのあと、ここで「進む？」）
  nostrils: [{ tx: 4, ty: 441 }, { tx: 15, ty: 441 }], // 鼻の穴：外（集落）へ
  frontArrive: { tx: 4, ty: 444 }, // 集落から近道で来たときに立つ場所
  villageRoad: { tx: 17, ty: 127 }, // 集落の「鼻の入口への道」（鼻の穴から一度出たあと）
  villageArrive: { tx: 15, ty: 127 }, // 鼻の穴から出て集落に着く場所
  redNet: { x: [9, 10], y0: 441, y1: 444 }, // 鼻中隔の前の赤い網（キーゼルバッハ部位：MED-NOSE-04）
} as const;

/**
 * 共通の出口の前（v0.6.1：設計レビュー96）。中鼻道の奥の扉（左右どちらからでも）から入る1画面の部屋。
 * 上の真ん中が副鼻腔への出口（第5章）で、ボス「鼻茸の房」が垂れ下がってふさいでいる。部屋の形は演出。
 */
export const OMC = {
  top: 500,
  bottom: 519,
  exit: { tx: 10, ty: 502 }, // 副鼻腔への出口（壁。倒したあと開いた見た目）
  root: { tx: 10, ty: 504 }, // 房の根元（天井から垂れ下がる）
  arrive: { tx: 10, ty: 515 },
  back: { tx: 10, ty: 517 }, // 中鼻道へ戻る扉
  doors: [{ tx: 1, ty: 464 }, { tx: 18, ty: 464 }], // 中鼻道の奥の扉の前（左・右）
  returns: [{ tx: 1, ty: 467 }, { tx: 18, ty: 467 }], // 中鼻道へ戻ったときに立つ場所
} as const;

/**
 * 副鼻腔（v0.6.2：設計レビュー98）。共通の出口の前の上の出口（第4章クリアのあと）から入る。部屋どうしは扉（瞬間移動）でつなぐ。
 * 部屋の形・つながり方・向きは演出。篩骨洞は小さな部屋（4×3）が並ぶ迷路で、左の外壁（x0）が眼窩との境の「紙の板」（MED-SIN-05）。
 */
export const SINUS = {
  hubTop: 520,
  hubArrive: { tx: 10, ty: 525 }, // 共通の出口の前から来たときに立つ場所
  hubBack: { tx: 10, ty: 521 }, // 共通の出口の前へ戻る
  omcArrive: { tx: 10, ty: 507 }, // 共通の出口の前に戻ったときに立つ場所
  maxDoor: { tx: 4, ty: 524 }, // 上顎洞への扉（v0.6.3 で開いた）
  // 篩骨洞の迷路（行530〜549）：部屋の列（x）と段（y）
  mazeTop: 530,
  cellCols: [[1, 4], [6, 9], [11, 14], [16, 18]] as readonly (readonly [number, number])[],
  cellRows: [[531, 533], [535, 537], [539, 541], [543, 545], [547, 548]] as readonly (readonly [number, number])[],
  // 部屋の間の1マスの通り道
  doorways: [
    [13, 530], [13, 529], [13, 528], [10, 532], [7, 534], [5, 536], [2, 534], [8, 538], [10, 540], [13, 542], [15, 544], [17, 546],
    [15, 536], [17, 534], [5, 540], [2, 542], [5, 547], [10, 548], [15, 547],
  ] as readonly (readonly [number, number])[],
  // 鋭匙・ドリルで崩せる薄い仕切り（2マス。左端のx と行）
  septa: [
    { id: 'eth_a', tx: 12, ty: 534 },
    { id: 'eth_b', tx: 12, ty: 538 },
    { id: 'eth_c', tx: 2, ty: 546 },
  ],
  septumHp: 6,
  paperX: 0, // 紙の板（眼窩との境）は左の外壁
  frontalDoor: { tx: 2, ty: 531 }, // 前の部屋の上：前頭洞への細い道へ
  sphenoDoor: { tx: 17, ty: 548 }, // 後ろの部屋の下：蝶形骨洞へ
  // 前頭洞（行550〜561）
  frontalArrive: { tx: 10, ty: 558 },
  frontalBack: { tx: 10, ty: 560 },
  frontalReturn: { tx: 2, ty: 533 }, // 迷路に戻ったときに立つ場所
  frontalChest: { tx: 15, ty: 552 },
  // 蝶形骨洞（行562〜575）
  sphenoArrive: { tx: 10, ty: 572 },
  sphenoBack: { tx: 10, ty: 574 },
  sphenoReturn: { tx: 17, ty: 545 },
  pituitaryDoor: { tx: 10, ty: 563 }, // 上の閉じた扉：下垂体（脳神経外科の予告）
  // 削る処置が使えない場所（壁のふくらみ：視神経・内頸動脈）。中心 px と半径 px
  noCarve: [
    { id: 'optic', x: 5.5 * 16, y: 563.5 * 16, r: 52 },
    { id: 'ica', x: 16.5 * 16, y: 568 * 16, r: 52 },
  ],
} as const;

/**
 * 上顎洞（v0.6.3：設計レビュー100）。分かれ道の扉から入る大きな部屋。上の右寄りの「出口の段」に着く
 * （出口が内側の壁の高い所にある：MED-SIN-04 の演出）。下半分は液のたまり（満ち引きは systems/fungus.ts）。
 * 部屋の形・液・奥歯の根の先の飾りは演出。
 */
export const MAXILLA = {
  top: 576,
  roomTop: 579,
  roomBottom: 597,
  arrive: { tx: 15, ty: 580 }, // 分かれ道から来たときに立つ場所
  back: { tx: 15, ty: 578 }, // 分かれ道へ戻る
  hubReturn: { tx: 6, ty: 526 }, // 分かれ道に戻ったときに立つ場所
  core: { tx: 10, ty: 592 }, // 真菌の塊の位置
  roots: [3, 7, 12, 16] as readonly number[], // 底の端にのぞく奥歯の根の先（x。行は roomBottom）
} as const;

/**
 * 第3部 第6章 中咽頭（v0.7.0：設計レビュー103）。上咽頭の広場の「下の門」から入る（第2部クリアのあと）。
 * 口峡の広間の左右に、2本の柱（口蓋弓：MED-TON-02）にはさまれた扁桃の森の入口がある。
 * 森の壁ぞいの陰窩の穴から「白い粒」（扁桃結石：MED-TON-03）が出てくる。右の森の奥は「刺さった骨」（MED-FB-01）がふさぐ。
 * 地図の形・森・穴の数は演出。左右の森を上下に並べるのは、上から見た地図に収めるため（演出）。
 */
export const THROAT = {
  top: 600,
  plazaGate: { tx: 10, ty: 428 }, // 広場の下の門のそば（第2部クリアのあと、ここで「進む？」）
  plazaReturn: { tx: 12, ty: 426 }, // 広場に戻ったときに立つ場所
  arrive: { tx: 10, ty: 602 }, // 口峡の広間に着いたときに立つ場所
  back: { tx: 10, ty: 600 }, // 広間の上：広場へ戻る
  hubTop: 601,
  hubBottom: 617,
  doorL: { tx: 2, ty: 608 }, // 左の扁桃の森の入口（柱のあいだ）
  doorR: { tx: 17, ty: 608 }, // 右の扁桃の森の入口
  pillars: [
    [3, 606],
    [3, 610],
    [16, 606],
    [16, 610],
  ] as readonly (readonly [number, number])[], // 口蓋弓の柱（通れない）
  hubFromL: { tx: 5, ty: 608 }, // 左の森から戻ったときに立つ場所
  hubFromR: { tx: 14, ty: 608 },
  hypoDoor: { tx: 10, ty: 618 }, // 下咽頭への扉（閉じている：v0.7.2 で開く）
  // 左の扁桃の森（行620〜639）
  left: {
    top: 621,
    bottom: 638,
    back: { tx: 10, ty: 620 },
    arrive: { tx: 10, ty: 622 },
    lumps: [
      [4, 625],
      [9, 628],
      [14, 624],
      [6, 632],
      [12, 633],
      [15, 629],
    ] as readonly (readonly [number, number])[], // リンパの小さな塊（2×2。通れない。演出）
    crypts: [
      [1, 626],
      [18, 623],
      [1, 634],
      [18, 632],
      [17, 638],
    ] as readonly (readonly [number, number])[], // 陰窩の穴（白い粒が出てくる）
    chest: { tx: 3, ty: 637 },
  },
  // 右の扁桃の森（行640〜659）。奥（行652）の切れ目に刺さった骨
  right: {
    top: 641,
    bottom: 651,
    back: { tx: 10, ty: 640 },
    arrive: { tx: 10, ty: 642 },
    lumps: [
      [4, 645],
      [13, 644],
      [8, 648],
      [15, 648],
    ] as readonly (readonly [number, number])[],
    crypts: [
      [1, 643],
      [18, 646],
      [1, 649],
      [18, 642],
      [2, 651],
    ] as readonly (readonly [number, number])[],
    boneRow: 652, // 骨のある切れ目の行（x9〜11だけ床）
    bone: { tx: 10, ty: 652 }, // 刺さった骨
    innerTop: 653,
    innerBottom: 657,
    backDoor: { tx: 10, ty: 658 }, // 扁桃の裏への扉（閉じている：v0.7.1 で開く）
  },
} as const;

/**
 * 扁桃の裏（v0.7.1：設計レビュー105）。右の扁桃の森の奥の扉（刺さった骨を倒すと開く）から入る部屋。
 * ボス「膿の袋」（扁桃周囲膿瘍：MED-TON-05）。部屋の形・壁の色は演出。
 */
export const TONSIL_BACK = {
  top: 660,
  roomTop: 661,
  roomBottom: 677,
  x0: 2,
  x1: 17,
  arrive: { tx: 10, ty: 662 }, // 右の森から来たときに立つ場所
  back: { tx: 10, ty: 660 }, // 右の森へ戻る
  forestReturn: { tx: 10, ty: 656 }, // 右の森（骨の奥）に戻ったときに立つ場所
  core: { tx: 10, ty: 670 }, // 膿の袋の位置
} as const;

/**
 * 第7章 下咽頭・喉頭（v0.7.2：設計レビュー107）。口峡の広間の下の扉（第6章クリアで開く）から入る。
 * 広間の真ん中の下に喉頭蓋の扉（喉頭の入口）、左右の下の端に梨状陥凹（行き止まりのくぼみ：MED-HYP-01）と食道の口。
 * 飲みこみの波（MED-HYP-02）で喉頭蓋の扉が閉じ、床が食道の口へ流れる。喉頭の前庭の下に声門の扉（MED-LAR-02）。
 * 部屋の形・広さ・食道の口の位置は演出。
 */
export const LARYNX = {
  top: 680,
  hubReturn: { tx: 10, ty: 616 }, // 口峡の広間に戻ったときに立つ場所
  hall: {
    back: { tx: 10, ty: 680 },
    arrive: { tx: 10, ty: 682 },
    top: 681,
    bottom: 697,
    x0: 3,
    x1: 16,
    foldTop: 692, // 披裂喉頭蓋ひだ（くぼみと広間を分ける壁）の上の端。x=3・16 の行692〜697が壁
    door: { tx: 10, ty: 698 }, // 喉頭蓋の扉（喉頭の入口）。行698の x9〜11
    fromVest: { tx: 10, ty: 695 }, // 前庭から戻ったときに立つ場所
  },
  pockets: [
    { side: 'L', x0: 1, x1: 2, top: 690, bottom: 697, mouth: { tx: 1, ty: 697 }, chest: { tx: 2, ty: 694 } },
    { side: 'R', x0: 17, x1: 18, top: 690, bottom: 697, mouth: { tx: 18, ty: 697 }, chest: { tx: 17, ty: 694 } },
  ] as const,
  vest: {
    back: { tx: 10, ty: 700 },
    arrive: { tx: 10, ty: 702 },
    top: 701,
    bottom: 714,
    x0: 4,
    x1: 15,
    falseFolds: [
      [4, 708],
      [14, 708],
    ] as readonly (readonly [number, number])[], // 仮声帯のふくらみ（2×4。通れない。演出）
    glottisRow: 715, // 声門（声帯のあいだ）。x8〜11だけ床
    glottisX0: 8,
    glottisX1: 11,
    pushBack: { tx: 10, ty: 713 }, // 声門が閉じたとき、中にいたら戻す場所
    subTop: 716,
    subBottom: 718,
    subX0: 6,
    subX1: 13,
    chest: { tx: 12, ty: 717 },
  },
} as const;

/**
 * 声帯の間（v0.7.3：設計レビュー109）。声門の下の小部屋の下の扉から入る。左右の白い帯（声帯）の中ほどに、
 * ボス「向かい合う二つのこぶ」（声帯結節：MED-LAR-03）が向かい合う。部屋の形・帯の向きは演出。
 */
export const FOLDS = {
  top: 720,
  door: { tx: 10, ty: 719 }, // 声門の下の小部屋の下の端の扉
  subReturn: { tx: 10, ty: 717 }, // 声門の下へ戻ったときに立つ場所
  back: { tx: 10, ty: 721 }, // 部屋の上の真ん中：声門の下へ戻る
  arrive: { tx: 10, ty: 723 },
  roomTop: 722,
  roomBottom: 737,
  x0: 2,
  x1: 17,
  left: { tx: 4, ty: 729 }, // 左のこぶ
  right: { tx: 15, ty: 729 }, // 右のこぶ
} as const;

/**
 * 第4部 第8章 唾液腺の前半（v0.8.0：設計レビュー111）。扁桃の裏の東の壁の「外への扉」（第3部クリアで開く）から、
 * 咽頭の外側の副咽頭間隙（逆さのピラミッド形の脂肪の空間：MED-PPS-01）へ。その下の先から耳下腺の深葉へ。
 * 耳下腺の部屋は、真ん中を縦に走る顔面神経（通れない）が西の深葉と東の浅葉に分ける（MED-PAR-01）。下の端だけ回れる。
 * 部屋の形・つながり方は演出。
 */
export const NECK = {
  top: 740,
  outDoor: { tx: 18, ty: 669 }, // 扁桃の裏の東の壁の外への扉（くぼみは2行）
  tbReturn: { tx: 15, ty: 669 }, // 扁桃の裏に戻ったときに立つ場所
  pps: {
    back: { tx: 10, ty: 740 },
    arrive: { tx: 10, ty: 742 },
    top: 741,
    bottom: 757, // 逆三角：行 y の床は x = 1+k 〜 18-k（k = (y-741) を2で割った数）
    down: { tx: 10, ty: 758 }, // 下の先：耳下腺へ
    fromParotid: { tx: 10, ty: 755 },
  },
  parotid: {
    back: { tx: 4, ty: 760 }, // 上の扉：副咽頭間隙へ戻る
    arrive: { tx: 4, ty: 762 },
    top: 761,
    bottom: 777,
    nerveX0: 9, // 顔面神経（通れない壁）x9〜10、行761〜774。行775〜777（腺の下のしっぽ）だけ回れる
    nerveX1: 10,
    nerveBottom: 774,
    chest: { tx: 17, ty: 763 }, // 浅葉の前の箱
    noCarve: [764, 768, 772].map((ty) => ({ id: 'facial', x: 10 * 16, y: ty * 16 + 8, r: 40 })),
    down: { tx: 14, ty: 778 }, // 下のしっぽの扉：顎下腺へ（くぼみは2行：v0.8.1）
    fromSmg: { tx: 14, ty: 776 }, // 顎下腺から戻ったときに立つ場所
  },
  // 顎下腺（v0.8.1：設計レビュー117。MED-SMG-01・03）
  smg: {
    back: { tx: 4, ty: 780 }, // 上の扉：耳下腺へ戻る
    arrive: { tx: 4, ty: 782 },
    top: 781,
    bottom: 797,
    myloRow0: 791, // 顎舌骨筋の壁（通れない）行791〜792・x1〜15。x16〜18（筋の後ろの部分）だけ回れる
    myloRow1: 792,
    myloX1: 15,
    ductDoor: { tx: 2, ty: 798 }, // 深葉の西の扉：ワルトン管へ（くぼみは2行）
    fromDuct: { tx: 3, ty: 796 },
    eastDoor: { tx: 16, ty: 798 }, // 深葉の東の扉：首の横（側頸）へ。第8章クリアで開く（くぼみは2行：v0.8.2）
    fromLat: { tx: 16, ty: 796 },
  },
  // 側頸（v0.8.2：設計レビュー120。MED-BCC-01）
  lat: {
    back: { tx: 16, ty: 840 }, // 上の扉：顎下腺へ戻る
    arrive: { tx: 16, ty: 842 },
    top: 841,
    bottom: 867,
    // 胸鎖乳突筋の壁（通れない・斜め・2マスの太さ）：行 y の壁は x = scmX(y)〜scmX(y)+1（行846〜867）。上の端（行841〜845）を回って、西の端から後ろの三角へ入る
    scmTop: 846,
    cyst: { tx: 13, ty: 856 }, // ボス「側頸嚢胞」（胸鎖乳突筋の前の縁のそば）
    bugFrom: [{ tx: 14, ty: 843 }, { tx: 17, ty: 845 }], // かぜの粒が出る所（部屋の上の端）
    chest: { tx: 3, ty: 864 }, // 後ろの三角の奥の箱
    down: { tx: 18, ty: 868 }, // 下の扉：甲状腺へ（嚢胞を倒すと開く。くぼみは2行）
    fromThyroid: { tx: 18, ty: 866 },
  },
  // 甲状腺（v0.8.2：設計レビュー120。MED-THY-01・02）
  thyroid: {
    back: { tx: 15, ty: 870 }, // 上の扉：側頸へ戻る（側頸の下の扉の真下にしない）
    arrive: { tx: 15, ty: 872 },
    top: 871,
    bottom: 897,
    leftX0: 2, // 左の葉 x2〜8
    leftX1: 8,
    rightX0: 11, // 右の葉 x11〜17
    rightX1: 17,
    tracheaX0: 9, // 気管（通れない）x9〜10
    tracheaX1: 10,
    isthmusRow0: 880, // 峡部の橋（気管の前を横切る）行880〜881
    isthmusRow1: 881,
    // 副甲状腺（上の極のそばに左右1つずつ・下の極のそばに左右1つずつ。気管の溝のそば）
    parathyroids: [
      { id: 'UL', tx: 8, ty: 875 },
      { id: 'UR', tx: 11, ty: 875 },
      { id: 'LL', tx: 8, ty: 895 },
      { id: 'LR', tx: 11, ty: 895 },
    ],
    // 反回神経（気管の両わきの溝：床の黄色い線）のまわりは削る処置を使えない
    noCarve: [876, 884, 892].flatMap((ty) => [
      { id: 'rln', x: 9 * 16 - 2, y: ty * 16 + 8, r: 28 },
      { id: 'rln', x: 11 * 16 + 2, y: ty * 16 + 8, r: 28 },
    ]),
  },
  // ワルトン管（v0.8.1：設計レビュー117。MED-SMG-02・SIA-03）。下から入り、上へのぼる
  duct: {
    exit: { tx: 10, ty: 800 }, // いちばん上：舌下小丘（第8章クリアのあとだけ、口峡の広間へ出られる）
    arenaTop: 801, // 上の広い所（石が詰まっている）行801〜811・x4〜15
    arenaBottom: 811,
    arenaX0: 4,
    arenaX1: 15,
    tubeTop: 812, // 細い管 行812〜837・x8〜11
    tubeBottom: 837,
    tubeX0: 8,
    tubeX1: 11,
    // よけるくぼみ（食事の合図のとき、ここにいれば押されない）
    pockets: [
      { x0: 6, x1: 7, y0: 829, y1: 830 },
      { x0: 12, x1: 13, y0: 821, y1: 822 },
      { x0: 6, x1: 7, y0: 813, y1: 814 },
    ],
    back: { tx: 10, ty: 838 }, // いちばん下の扉：顎下腺の深葉へ戻る
    arrive: { tx: 10, ty: 836 },
    stone: { tx: 10, ty: 805 }, // ボス「唾石」
    nerve: { x0: 6, y0: 823, x1: 14, y1: 827 }, // 舌神経（床の絵。斜めに交わる）
    noCarve: [{ id: 'lingual', x: 10 * 16, y: 825 * 16 + 8, r: 40 }],
  },
} as const;

/**
 * 終章 内耳（v0.9.1：設計レビュー126。MED-INE-01・02・BPPV-01）。鼓室の内側の壁の前庭窓の扉から入る。
 * 3つの半規管を別々の輪の部屋として描くのは演出（実際は互いに直角に並ぶ立体）。卵形嚢と球形嚢をつなぐ細い道・部屋の大きさも演出。
 */
export const INNER = {
  oval: { tx: 18, ty: 229 }, // 鼓室の広間の東の壁（内側の壁）の前庭窓の扉（くぼみは2行）。真珠の核が3つそろうと開く
  fromInner: { tx: 16, ty: 229 }, // 前庭から戻ったときに立つ場所
  vest: {
    back: { tx: 10, ty: 900 }, // 上の扉：鼓室へ戻る
    arrive: { tx: 10, ty: 902 },
    utricle: { x0: 2, x1: 17, y0: 901, y1: 911 }, // 卵形嚢
    link: { x0: 9, x1: 10, y0: 912, y1: 915 }, // つなぎの細い道
    saccule: { x0: 4, x1: 15, y0: 916, y1: 926 }, // 球形嚢
    // 東の壁の扉：三半規管へ（上から外側・前・後）。くぼみは2行（1行だと体の下が壁にふれて入れない）
    canalDoors: { lat: { tx: 18, ty: 903 }, ant: { tx: 18, ty: 906 }, post: { tx: 18, ty: 909 } },
    fromCanal: { lat: { tx: 16, ty: 903 }, ant: { tx: 16, ty: 906 }, post: { tx: 16, ty: 909 } },
    cochleaDoor: { tx: 3, ty: 921 }, // 西の扉：蝸牛へ（くぼみは2行）。迷い込んだ耳石を倒すと開く（v0.9.2）
    fromCochlea: { tx: 5, ty: 921 }, // 蝸牛から戻ったときに立つ場所
  },
  // 輪の部屋（中心のマス座標は (10, y0+10)。通路は中心から5〜8マス）
  canals: {
    lat: { y0: 930, arrive: { tx: 10, ty: 946 }, back: { tx: 10, ty: 948 } },
    ant: { y0: 950, arrive: { tx: 10, ty: 966 }, back: { tx: 10, ty: 968 } },
    post: { y0: 970, arrive: { tx: 10, ty: 986 }, back: { tx: 10, ty: 988 } },
  },
  latChest: { tx: 10, ty: 933 }, // 外側半規管の輪のいちばん上の箱
} as const;
/**
 * クリア後の門（v0.9.3：設計レビュー130）。サイドストーリーの入口だけ（門の先はまだ無い）。
 * 頸の門は、下咽頭の広間の西の壁に、クリアしたあとだけ現れる。看板の配列（TYMP_SIGNS）には入れない。
 * 台帳 MED-PHA-01：咽頭の下の端は第6頸椎の高さ。門の位置・形は演出
 */
export const NECK_GATE = {
  door: { tx: 2, ty: 684 }, // 西の壁（広間は x3〜16）
  stand: { tx: 3, ty: 684 }, // 門の手前の床
  text: '頸の門：咽頭の下の端は、第6頸椎の高さにある。この先は 整形外科の領域。門は開いた（サイドストーリー準備中）',
} as const;
export type CanalId = 'lat' | 'ant' | 'post';
export const CANAL_IDS: CanalId[] = ['lat', 'ant', 'post'];

/** 側頸の胸鎖乳突筋の壁の、行 y の西の端の x（v0.8.2：斜め。行846で x3、行867で x16。西の端 x1〜2 は後ろの三角への道） */
export function scmX(y: number): number {
  return 3 + Math.floor((y - NECK.lat.scmTop) * 0.62);
}

/** 削る処置が使えない場所か（蝶形骨洞の壁のふくらみの近く：MED-SIN-07 の演出） */
export function inNoCarveZone(x: number, y: number): string | null {
  for (const z of SINUS.noCarve) if (Math.hypot(x - z.x, y - z.y) <= z.r) return z.id;
  for (const z of NECK.parotid.noCarve) if (Math.hypot(x - z.x, y - z.y) <= z.r) return z.id; // 顔面神経（v0.8.0）
  for (const z of NECK.duct.noCarve) if (Math.hypot(x - z.x, y - z.y) <= z.r) return z.id; // 舌神経（v0.8.1）
  for (const z of NECK.thyroid.noCarve) if (Math.hypot(x - z.x, y - z.y) <= z.r) return z.id; // 反回神経（v0.8.2）
  return null;
}

/** 鼻甲介の段の、通り道の腫れる場所（行）：段のいちばん前（上）から2行目 */
export function swellRow(tier: { y0: number }): number {
  return tier.y0 + 2;
}

/** 皮弁の扉：鼓室に入ったときに立つ場所と、外耳道へ戻る扉 */
export const TYMP_ARRIVE = { tx: 10, ty: 244 } as const;
export const TYMP_DOOR = { tx: 10, ty: 246 } as const;
/** 外耳道へ戻ったときに立つ場所（鼓膜の前の広間の下の方。門の知らせが出ない所） */
export const GATE_RETURN = { tx: 10, ty: 9 } as const;
/** 看板（近づくと説明が出る）。演出 */
export const TYMP_SIGNS: { id: string; tx: number; ty: number; text: string }[] = [
  { id: 'tegmen', tx: 4, ty: 216, text: '天井の薄い骨の板（鼓室天蓋）。この先 中頭蓋窩 ── 脳神経外科の領域。扉は固く閉じている' },
  { id: 'attic', tx: 12, ty: 216, text: '上鼓室への道。骨の壁がふさいでいる。骨を削る器具（鋭匙・ドリル）なら崩せる' },
  { id: 'tymp_oval', tx: 16, ty: 228, text: '内側の壁の前庭窓：アブミ骨の底板がはまる窓。この先は内耳。固く閉じている' }, // v0.9.1（MED-ME-03・06）
  { id: 'attic_inner', tx: 12, ty: 212, text: '奥の骨の壁。奥から大きな気配がする。門の壁より厚い。鋭匙・ドリルで崩せる' },
  // 奥の上鼓室（v0.4.4）
  { id: 'deep_back', tx: 12, ty: 251, text: '上鼓室へ戻る骨のすき間' },
  { id: 'deep_hole', tx: 4, ty: 258, text: '壁に小さな穴。奥に何かある' },
  { id: 'lair_gate', tx: 12, ty: 264, text: 'この先から、とても大きな気配がする' },
  // 耳珠の丘（v0.4.5）
  { id: 'hill_base', tx: 12, ty: 340, text: '耳珠の丘のふもと。頂上に、再建に使う軟骨がある' },
  { id: 'hill_hole', tx: 4, ty: 321, text: '茂みの奥に小さな穴。見晴らしのよい所に出られそうだ' },
  { id: 'hill_top', tx: 13, ty: 308, text: '頂上の結晶：耳珠の軟骨。切開線・鋭匙で切り出せる' },
  // 耳管（v0.5.0）
  { id: 'tube_back', tx: 12, ty: 353, text: '鼓室へ戻る耳管の口' },
  { id: 'tube_cart', tx: 12, ty: 371, text: 'ここから壁が柔らかい（軟骨部）。床の流れが上咽頭の方へ運んでくれる' },
  { id: 'tube_door', tx: 12, ty: 392, text: '耳管の出口の扉。ふだんは閉じている。飲み込む（水筒）か、あくびで開く' },
  { id: 'tube_landing', tx: 11, ty: 396, text: 'この先、上咽頭' },
  // 上咽頭（v0.5.1）
  { id: 'np_ridge', tx: 13, ty: 401, text: '耳管隆起の尾根。耳管の出口のすぐ後ろの盛り上がり' },
  { id: 'np_hole', tx: 4, ty: 406, text: '尾根の裏の陰に、小さなくぼみ。奥に何かある' },
  { id: 'np_plaza', tx: 5, ty: 408, text: 'この先、上咽頭の広場。大きな番人の気配がする' },
  { id: 'np_gate_nose', tx: 16, ty: 418, text: '前の門：鼻の奥（後鼻孔）へ。この先は 第2部 鼻 ── 扉は固く閉じている' },
  { id: 'np_gate_throat', tx: 12, ty: 428, text: '下の門：中咽頭へ。この先は 第3部 咽喉 ── 扉は固く閉じている' },
  { id: 'np_gate_skull', tx: 13, ty: 411, text: '上の門：頭蓋底へ。この先は 脳神経外科の領域 ── 扉は固く閉じている' },
  // 鼻腔（v0.6.0）
  { id: 'nose_choana', tx: 12, ty: 495, text: '後鼻孔の前室。左右2つの後鼻孔から、鼻腔へ' },
  { id: 'nose_back', tx: 7, ty: 497, text: 'この先、上咽頭の広場へ戻る' },
  { id: 'nose_sup_L', tx: 1, ty: 480, text: '上鼻道の奥の扉：後ろの副鼻腔へ（第5章で開く）' },
  { id: 'nose_sup_R', tx: 18, ty: 480, text: '上鼻道の奥の扉：後ろの副鼻腔へ（第5章で開く）' },
  { id: 'nose_omc_L', tx: 2, ty: 476, text: '中鼻道の奥に扉：副鼻腔の共通の出口の前へ' },
  { id: 'nose_omc_R', tx: 17, ty: 476, text: '中鼻道の奥に扉：副鼻腔の共通の出口の前へ' },
  { id: 'omc_room', tx: 13, ty: 515, text: '共通の出口の前。上の出口の先は副鼻腔' },
  { id: 'omc_back', tx: 7, ty: 517, text: 'この先、中鼻道へ戻る' },
  // 副鼻腔（v0.6.2）
  { id: 'sin_hub', tx: 13, ty: 526, text: '篩骨漏斗の分かれ道。上顎洞・前篩骨洞・前頭洞の流れが集まる' },
  { id: 'sin_back', tx: 8, ty: 522, text: 'この先、共通の出口の前へ戻る' },
  { id: 'sin_max', tx: 5, ty: 525, text: '上顎洞への扉：いちばん大きな洞。出口は高い所にある' },
  { id: 'sin_maze', tx: 12, ty: 527, text: 'この先、篩骨洞の迷路。小さな部屋が続く' },
  { id: 'sin_paper', tx: 1, ty: 537, text: '左の壁は、眼窩との境の薄い骨の板。ここは削らない' },
  { id: 'sin_frontal', tx: 3, ty: 532, text: '上へ：前頭洞への細い道' },
  { id: 'sin_spheno', tx: 16, ty: 548, text: '下へ：いちばん奥の蝶形骨洞' },
  { id: 'fr_back', tx: 11, ty: 559, text: 'この先、篩骨洞の迷路へ戻る' },
  { id: 'sp_door', tx: 12, ty: 564, text: '上の扉：トルコ鞍の向こう、下垂体へ。この先は 脳神経外科の領域 ── 扉は固く閉じている' },
  { id: 'sp_optic', tx: 7, ty: 565, text: '壁のふくらみ：視神経。近くでは削る処置を使わない' },
  { id: 'sp_ica', tx: 14, ty: 568, text: '壁のふくらみ：内頸動脈。近くでは削る処置を使わない' },
  { id: 'sp_back', tx: 8, ty: 573, text: 'この先、篩骨洞の迷路へ戻る' },
  // 上顎洞（v0.6.3）
  { id: 'mx_back', tx: 13, ty: 579, text: 'この先、分かれ道へ戻る（上顎洞の出口は、内側の壁の高い所）' },
  { id: 'mx_roof', tx: 4, ty: 579, text: '天井の上は眼窩の床。底は奥歯の根に近い' },
  // 中咽頭（v0.7.0：設計レビュー103）
  { id: 'or_back', tx: 12, ty: 601, text: 'この先、上咽頭の広場へ戻る' },
  { id: 'or_left', tx: 5, ty: 606, text: '左の扁桃の森：2本の柱（口蓋弓）のあいだに口蓋扁桃がある' },
  { id: 'or_right', tx: 14, ty: 606, text: '右の扁桃の森：奥に何かが刺さっているらしい' },
  { id: 'or_hypo', tx: 12, ty: 617, text: '下の扉：下咽頭・喉頭へ（まだ開かない）' },
  { id: 'or_spine', tx: 15, ty: 616, text: '後ろの壁の向こうは頸椎（首の骨）── 整形外科の領域' },
  { id: 'tl_back', tx: 12, ty: 621, text: 'この先、口峡の広間へ戻る' },
  { id: 'tr_back', tx: 12, ty: 641, text: 'この先、口峡の広間へ戻る' },
  { id: 'tr_door', tx: 12, ty: 657, text: '扁桃の裏への扉：奥から嫌な熱気がする（骨が道をふさいでいる）' },
  // 扁桃の裏（v0.7.1）
  { id: 'tb_back', tx: 12, ty: 661, text: 'この先、右の扁桃の森へ戻る' },
  // 下咽頭・喉頭（v0.7.2）
  { id: 'hy_back', tx: 12, ty: 681, text: 'この先、口峡の広間へ戻る' },
  { id: 'hy_epi', tx: 12, ty: 697, text: '喉頭蓋の扉：喉頭の入口。飲みこみの波の間は閉じる' },
  { id: 'hy_pyr_l', tx: 3, ty: 690, text: 'この先は梨状陥凹（行き止まりのくぼみ）。奥に食道の口' },
  { id: 'hy_pyr_r', tx: 16, ty: 690, text: 'この先は梨状陥凹（行き止まりのくぼみ）。奥に食道の口' },
  { id: 'lv_back', tx: 12, ty: 701, text: 'この先、下咽頭の広間へ戻る' },
  { id: 'lv_glottis', tx: 13, ty: 714, text: '声門の扉：声帯が開いている間だけ通れる' },
  { id: 'lv_trachea', tx: 7, ty: 717, text: 'この先は気管 ── 呼吸器の領域' },
  { id: 'lv_folds', tx: 8, ty: 718, text: '下の扉：声帯の間へ。向かい合う声がする……' },
  // 声帯の間（v0.7.3）
  { id: 'fd_back', tx: 12, ty: 722, text: 'この先、声門の下へ戻る' },
  // 第4部 副咽頭間隙・耳下腺（v0.8.0）
  { id: 'tb_out', tx: 16, ty: 667, text: '外への扉：咽頭の外側、副咽頭間隙へ（第3部クリアで開く）' },
  { id: 'pps_back', tx: 12, ty: 741, text: 'この先、扁桃の裏へ戻る' },
  { id: 'pps_down', tx: 11, ty: 754, text: '下の先：耳下腺の深葉へ' },
  { id: 'par_back', tx: 6, ty: 761, text: 'この先、副咽頭間隙へ戻る' },
  { id: 'par_nerve', tx: 7, ty: 766, text: '顔面神経：耳下腺を浅葉と深葉に分ける。ここは通れない・削らない' },
  { id: 'par_duct', tx: 15, ty: 762, text: '耳下腺管（ステノン管）：咬筋の上を走り、前の縁で内側へ曲がって頬筋をつらぬき、口の中に開く' },
  // 顎下腺・ワルトン管（v0.8.1）
  { id: 'par_down', tx: 12, ty: 776, text: '下の扉：顎下腺へ' },
  { id: 'smg_back', tx: 6, ty: 781, text: 'この先、耳下腺へ戻る' },
  { id: 'smg_mylo', tx: 15, ty: 789, text: '顎舌骨筋：顎下腺を上の浅葉と下の深葉に分ける。管はこの筋の後ろの部分を回って進む' },
  { id: 'smg_duct', tx: 4, ty: 797, text: '管の入口：顎下腺の唾液は粘りがあり、よりアルカリ性。管は口へ向かって上へのぼるので、流れがよどむ' },
  { id: 'duct_back', tx: 8, ty: 836, text: 'この先、顎下腺の深葉へ戻る' },
  { id: 'duct_nerve', tx: 8, ty: 827, text: '舌神経：管とは内側で交わる。ここでは削る処置を使わない' },
  { id: 'duct_top', tx: 12, ty: 802, text: '舌下小丘：管の出口。大きな唾石が詰まっている' },
  // 側頸・甲状腺（v0.8.2）
  { id: 'smg_east', tx: 14, ty: 796, text: '東の扉：首の横（側頸）へ（第8章クリアで開く）' },
  { id: 'lat_back', tx: 14, ty: 841, text: 'この先、顎下腺へ戻る' },
  { id: 'lat_scm', tx: 5, ty: 843, text: '胸鎖乳突筋：側頸嚢胞は、この筋の前の縁にそって現れることが多い' },
  { id: 'lat_down', tx: 18, ty: 865, text: '下の扉：甲状腺へ（嚢胞がふさいでいて、まだ通れない）' },
  { id: 'thy_back', tx: 13, ty: 871, text: 'この先、側頸へ戻る' },
  { id: 'thy_trachea', tx: 12, ty: 882, text: '気管：甲状腺の峡部が、第2・第3軟骨輪の高さで気管の前を横切る' },
  { id: 'thy_rln', tx: 12, ty: 888, text: '反回神経：気管と食道の間の溝をのぼって喉頭へ。ここでは削る処置を使わない' },
  // 終章 内耳（v0.9.1）
  { id: 'vest_back', tx: 12, ty: 901, text: 'この先、鼓室へ戻る' },
  { id: 'vest_utricle', tx: 5, ty: 902, text: '卵形嚢：前庭の一部。前庭は頭の直線の動き（加速度）を感じる' },
  { id: 'vest_canals', tx: 16, ty: 911, text: '東の扉：三半規管へ（上から外側・前・後）。半規管は頭の回転を感じる' },
  { id: 'vest_cochlea', tx: 5, ty: 921, text: '西の扉：蝸牛へ。固く閉じている' },
  { id: 'canal_lat', tx: 12, ty: 946, text: '外側半規管：真珠腫が侵食しうる骨の1つ。3つの半規管は互いに直角に並ぶ（ここでは別々の輪の部屋として描いている）' },
  { id: 'canal_ant', tx: 12, ty: 966, text: '前半規管' },
  { id: 'canal_post', tx: 12, ty: 986, text: '後半規管：はがれた耳石がいちばん入り込みやすい半規管' },
  // 蝸牛「渦巻の塔」（v0.9.2：設計レビュー128）
  { id: 'coch_base', tx: 12, ty: 1024, text: '蝸牛の基部：前庭窓の近く。ここの有毛細胞は高い音に応じる。1つの階が半回転、5つの階で2回転半（塔として描くのは演出）' },
  { id: 'coch_back', tx: 8, ty: 1025, text: 'この先、前庭へ戻る' },
  { id: 'coch_apex', tx: 9, ty: 992, text: '蝸牛の頂の近く：ここの有毛細胞は低い音に応じる' },
  { id: 'coch_summit', tx: 13, ty: 995, text: '東の扉：塔のてっぺん（頂の部屋）へ。5つの階の鈴をすべて鳴らすと開く' },
  { id: 'apex_back', tx: 3, ty: 1038, text: 'この先、塔の5階へ戻る' },
  // クリア後の左耳と乳突の迷宮（v0.10.0：設計レビュー132）
  { id: 'lt_hall', tx: 10, ty: 1058, text: '左耳の鼓室。この地図では、右耳と左右を逆にして描いている' },
  { id: 'lt_back', tx: 15, ty: 1062, text: 'この先、上咽頭の広場へ戻る（左の耳管）' },
  { id: 'lt_aditus', tx: 4, ty: 1051, text: '乳突洞口：後ろの壁の上の方にある、乳突洞への口' },
  { id: 'mas_antrum', tx: 13, ty: 1072, text: '乳突洞：ここから下へ、乳突蜂巣が広がる。蜂巣は上ほど大きく、下の先端へ行くほど小さい' },
  { id: 'mas_septa', tx: 6, ty: 1076, text: '床の薄い骨の仕切りは、鋭匙やドリルで崩せる。かすかに赤く光る仕切りの奥から、熱い気配がする' },
  { id: 'mas_deep', tx: 10, ty: 1107, text: 'いちばん深い蜂巣の床に、骨の扉。開いている。奥から熱い気配がする' }, // v0.10.1：開いた
  { id: 'arena_back', tx: 8, ty: 1113, text: 'この先、いちばん深い蜂巣へ戻る' }, // v0.10.1
  { id: 'nose_red_L', tx: 8, ty: 443, text: '鼻中隔の前の赤い網。ここは刺激しないで' },
  { id: 'nose_red_R', tx: 11, ty: 443, text: '鼻中隔の前の赤い網。ここは刺激しないで' },
  { id: 'nose_nostril_L', tx: 6, ty: 442, text: '鼻の穴。外の光が見える' },
  { id: 'nose_nostril_R', tx: 13, ty: 442, text: '鼻の穴。外の光が見える' },
  { id: 'aditus', tx: 16, ty: 217, text: '後ろの上の奥に、乳突洞へ続く口（乳突洞口）。右耳の乳突は、ここからは狭くて通れない' }, // v0.10.0：古い「第4章」を直した
  { id: 'tube', tx: 3, ty: 237, text: '耳管の口。上咽頭へ続く（まだ通れない）' }, // v0.8.1.1：準備中の文を差し替え
  { id: 'jugular', tx: 6, ty: 241, text: '鼓室の床。薄い骨の下には頸静脈球がある。気をつけて歩こう' },
];

/** 夢回廊の部屋（1階＝この1部屋。階が変わるたびに敵を出し直す）の範囲（タイル） */
export const DREAM_ROOM = { top: 193, bottom: 204, left: 2, right: 17 } as const;
/** 夢回廊で立つ場所・階段・目覚まし時計（目を覚ます）の位置（タイル） */
export const DREAM_START = { tx: 10, ty: 203 } as const;
export const DREAM_STAIRS = { tx: 10, ty: 194 } as const;
export const DREAM_CLOCK = { tx: 6, ty: 203 } as const;
/** 集落の当直室のベッド（ここで眠ると夢回廊へ）と、目を覚ましたときに立つ場所 */
export const BED_TILE = { tx: 17, ty: 136 } as const;
export const BED_WAKE = { tx: 15, ty: 136 } as const;

export function regionAtRow(row: number): Region {
  return REGIONS.find((r) => row >= r.y0 && row <= r.y1) ?? REGIONS[REGIONS.length - 1];
}

/** 峡部を塞ぐ耳垢の行 */
export const ISTHMUS_CERUMEN_ROWS = [76, 78] as const;

export interface Spawn {
  kind: EnemyKind;
  tx: number;
  ty: number;
  /** 所属する出現エリア（SPAWN_ZONES の添字） */
  zone: number;
}

/**
 * 外耳道の出現エリア（設計レビュー17 R2）。
 * 敵の数・初期位置は v0.1.4 と同じ。再出現の位置だけがエリア内に広がる。
 */
export const SPAWN_ZONES: SpawnZone[] = [
  { id: 'cart_outer', label: '軟骨部・入口側', stage: 'cart', top: 104, bottom: 116 },
  { id: 'cart_inner', label: '軟骨部・奥側', stage: 'cart', top: 84, bottom: 103 },
  { id: 'bony_near', label: '骨部・手前', stage: 'bony', top: 50, bottom: 70 },
  { id: 'bony_deep', label: '骨部・奥', stage: 'bony', top: 10, bottom: 49 },
  // 耳垢の洞窟（v0.2.10）
  { id: 'cave_entry', label: '洞窟・湿った通路', stage: 'cave', top: 144, bottom: 150 },
  { id: 'cave_hall', label: '洞窟・黒いカビの広間', stage: 'cave', top: 158, bottom: 169 },
  // 最奥の大耳垢の間（v0.2.11）。主は決まった場所に戻る（このエリアの再出現の候補は使わない）
  { id: 'cave_lair', label: '洞窟・最奥の大耳垢の間', stage: 'cave', top: 176, bottom: 186 },
  // 第2章 鼓室の広間（v0.4.0）
  { id: 'tymp_hall', label: '鼓室・広間', stage: 'tympanum', top: 226, bottom: 240 },
  { id: 'tymp_upper', label: '鼓室・上の段', stage: 'tympanum', top: 216, bottom: 219 },
  // 上鼓室（v0.4.3）
  { id: 'tymp_attic', label: '上鼓室', stage: 'tympanum', top: 212, bottom: 214 },
  // 奥の上鼓室（v0.4.4：設計レビュー82 RR1）
  { id: 'attic_deep', label: '奥の上鼓室・通路', stage: 'tympanum', top: 251, bottom: 264 },
  { id: 'attic_nook', label: '上鼓室のくぼみ', stage: 'tympanum', top: 292, bottom: 296 },
  // 真珠竜の間。真珠竜は一度倒すと戻らない（欠片が散らばる：RR3）
  { id: 'pearl_lair', label: '真珠竜の間', stage: 'tympanum', top: 272, bottom: 287 },
  // 耳珠の丘（v0.4.5：設計レビュー84 SS2）
  { id: 'hill_base', label: '丘のふもと', stage: 'tragus', top: 333, bottom: 340 },
  { id: 'hill_slope', label: '丘の斜面', stage: 'tragus', top: 313, bottom: 328 },
  { id: 'hill_top', label: '丘の頂上', stage: 'tragus', top: 302, bottom: 309 },
  // 耳管（v0.5.0：設計レビュー87 TT2・TT4）
  { id: 'tube_bony', label: '耳管・骨部', stage: 'tube', top: 353, bottom: 368 },
  { id: 'tube_cart', label: '耳管・軟骨部', stage: 'tube', top: 371, bottom: 388 },
  // 上咽頭（v0.5.1：設計レビュー87 TT2）。広場は番人だけ（ほかの敵は出ない）
  { id: 'np_ridge', label: '耳管隆起の尾根', stage: 'nasopharynx', top: 401, bottom: 408 },
  { id: 'np_recess', label: '陰のくぼみ', stage: 'nasopharynx', top: 432, bottom: 437 },
  { id: 'np_plaza', label: '上咽頭の広場', stage: 'nasopharynx', top: 411, bottom: 428 },
  // 鼻腔（v0.6.0：設計レビュー94）。段ごと（下・中・上鼻甲介）
  { id: 'nose_inf', label: '鼻腔・前（下鼻甲介）', stage: 'nose', top: 446, bottom: 461 },
  { id: 'nose_mid', label: '鼻腔・中（中鼻甲介）', stage: 'nose', top: 462, bottom: 477 },
  { id: 'nose_sup', label: '鼻腔・奥（上鼻甲介）', stage: 'nose', top: 478, bottom: 491 },
  { id: 'omc', label: '共通の出口の前', stage: 'nose', top: 503, bottom: 517 }, // v0.6.1：ボスだけ
  // 副鼻腔（v0.6.2：設計レビュー98）
  { id: 'ethmoid', label: '篩骨洞の迷路', stage: 'sinus', top: 531, bottom: 548 },
  { id: 'frontal', label: '前頭洞', stage: 'sinus', top: 551, bottom: 557 },
  { id: 'sphenoid', label: '蝶形骨洞', stage: 'sinus', top: 564, bottom: 571 },
  // 中咽頭（v0.7.0：設計レビュー103）。左右の扁桃の森（白い粒は配置ではなく、陰窩の穴から出す）
  { id: 'tonsil_l', label: '左の扁桃の森', stage: 'throat', top: 621, bottom: 638 },
  { id: 'tonsil_r', label: '右の扁桃の森', stage: 'throat', top: 641, bottom: 651 },
  // 下咽頭・喉頭（v0.7.2：設計レビュー107）
  { id: 'hypo_hall', label: '下咽頭の広間', stage: 'throat', top: 682, bottom: 689 },
  { id: 'larynx_vest', label: '喉頭の前庭', stage: 'throat', top: 702, bottom: 713 },
  // 第4部 副咽頭間隙・耳下腺（v0.8.0：設計レビュー111）
  { id: 'pps', label: '副咽頭間隙', stage: 'neck', top: 742, bottom: 750 },
  { id: 'parotid', label: '耳下腺', stage: 'neck', top: 762, bottom: 777 },
  // 顎下腺（v0.8.1：設計レビュー117）
  { id: 'smg', label: '顎下腺', stage: 'neck', top: 782, bottom: 797 },
  // 内耳（v0.9.1：設計レビュー126）
  { id: 'vestibule', label: '前庭', stage: 'neck', top: 902, bottom: 926 },
  { id: 'antcanal', label: '前半規管', stage: 'neck', top: 952, bottom: 968 },
  // 蝸牛（v0.9.2：設計レビュー128）
  { id: 'cochlea', label: '渦巻の塔', stage: 'neck', top: 992, bottom: 1025 },
  // クリア後の左耳（v0.10.0：設計レビュー132）
  { id: 'ltymp', label: '左耳の鼓室', stage: 'neck', top: 1051, bottom: 1068 },
  { id: 'mastoid', label: '乳突の迷宮', stage: 'neck', top: 1071, bottom: 1108 },
];

/** 最奥の大耳垢の間（v0.2.11：設計レビュー46 V4）の行の範囲と、主の位置（タイル） */
export const LAIR_TOP = 176;
export const LAIR_BOTTOM = 186;
export const PLUG_TILE = { tx: 9, ty: 183 } as const;

/** 洞窟の入口（外耳道の軟骨部の壁。設計レビュー46 V2）の行 */
export const CAVE_MOUTH_ROW = 96;
/** 洞窟に入れるレベル */
export const CAVE_MIN_LEVEL = 5;

/** 行が属する出現エリアの添字（どこにも属さなければ -1） */
export function zoneOfRow(row: number): number {
  return SPAWN_ZONES.findIndex((z) => row >= z.top && row <= z.bottom);
}

export interface MapData {
  tiles: number[][];
  spawns: Spawn[];
  cerumen: { tx: number; ty: number }[];
  playerStart: { tx: number; ty: number };
  saveDesk: { tx: number; ty: number };
  professor: { tx: number; ty: number };
  /** 外耳道の壁の洞窟の入口（ここに触れると洞窟へ）。手前は耳垢でふさがれている */
  caveMouth: { tx: number; ty: number };
  /** 洞窟に入ったときに立つ場所 */
  caveEntry: { tx: number; ty: number };
  /** 洞窟の出口（ここに触れると外耳道へ） */
  caveExit: { tx: number; ty: number };
  /** 洞窟から出たときに立つ場所（外耳道） */
  caveReturn: { tx: number; ty: number };
}

/** 再現性のある乱数（マップを毎回同じにする） */
function mulberry32(seed: number): () => number {
  let a = seed >>> 0;
  return () => {
    a = (a + 0x6d2b79f5) >>> 0;
    let t = a;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

/** 鼓膜の前の広間の最後の行（行2〜9。ボス戦の部屋。設計レビュー21 D3） */
export const ARENA_BOTTOM = 9;

/** 外耳道の中心線（ゆるいS字）。鼓膜の前の広間は長方形にするため、中心を行2と同じにそろえる */
export function canalCenter(row: number): number {
  const r = row <= ARENA_BOTTOM ? 2 : row;
  const t = (CANAL_BOTTOM - r) / (CANAL_BOTTOM - 2);
  return Math.round(10 + 4 * Math.sin(t * Math.PI * 2));
}

/** 外耳道の半幅（行ごと） */
export function canalHalfWidth(row: number): number {
  if (row >= 84) return 4; // 軟骨部
  if (row >= 80) return 3; // 峡部へ向かって細くなる
  if (row >= 74) return 1; // 峡部（最も狭い：MED-EAC-03）
  if (row >= 70) return 2;
  if (row > ARENA_BOTTOM) return 3; // 骨部
  return 6; // 鼓膜の前の広間（横13タイル。v0.1.6 までは行0〜7・横11タイル）
}

export function buildMap(seed = 20261123): MapData {
  const rnd = mulberry32(seed);
  const tiles: number[][] = Array.from({ length: MAP_H }, () => Array<number>(MAP_W).fill(T.VOID));
  const floor = (x: number, y: number, t: number) => {
    if (x >= 0 && x < MAP_W && y >= 0 && y < MAP_H) tiles[y][x] = t;
  };

  // --- 外耳道（行2〜CANAL_BOTTOM）---
  for (let y = 2; y <= CANAL_BOTTOM; y++) {
    const cx = canalCenter(y);
    const hw = canalHalfWidth(y);
    const region = regionAtRow(y);
    for (let x = cx - hw; x <= cx + hw; x++) {
      let t: number = region.id === 'cart' ? T.SKIN_FLOOR : T.BONE_FLOOR;
      // 軟骨部には毛がある（MED-EAC-05）。通行可能な装飾
      if (region.id === 'cart' && rnd() < 0.15) t = T.HAIR;
      floor(x, y, t);
    }
  }

  // --- 鼓膜（行1）---
  {
    const cx = canalCenter(2);
    for (let x = cx - 5; x <= cx + 5; x++) floor(x, 1, T.TM);
  }

  // --- 集落（行120〜139）---
  const V = 120; // 集落の先頭行
  for (let x = 6; x <= 14; x++) floor(x, V, T.VILLAGE_FLOOR);
  for (let y = V + 1; y <= 138; y++) {
    for (let x = 1; x <= 18; x++) floor(x, y, rnd() < 0.06 ? T.FLOWER : T.VILLAGE_FLOOR);
  }
  // 診療所（屋根1行＋壁2行、扉つき）
  for (let x = 2; x <= 7; x++) {
    floor(x, V + 3, T.ROOF);
    floor(x, V + 4, T.HOUSE_WALL);
    floor(x, V + 5, T.HOUSE_WALL);
  }
  floor(4, V + 5, T.DOOR);
  // 器械室（v0.1 は外観のみ）
  for (let x = 12; x <= 16; x++) {
    floor(x, V + 3, T.ROOF);
    floor(x, V + 4, T.HOUSE_WALL);
    floor(x, V + 5, T.HOUSE_WALL);
  }
  floor(14, V + 5, T.DOOR);

  // --- 耳垢の洞窟（行142〜186。設計レビュー46）---
  // 入口の湿った通路 → 細い道 → 黒いカビの広間 → 奥への道 → 最奥の大耳垢の間（v0.2.11）
  const caveFloor = (x: number, y: number) => floor(x, y, T.SKIN_FLOOR);
  for (let y = 142; y <= 150; y++) {
    const j = Math.floor(rnd() * 2);
    for (let x = 5 + j; x <= 14 - Math.floor(rnd() * 2); x++) caveFloor(x, y);
  }
  for (let y = 151; y <= 156; y++) {
    const c = 9 + Math.round(Math.sin(y * 0.9));
    for (let x = c - 1; x <= c + 1; x++) caveFloor(x, y);
  }
  for (let y = 157; y <= 170; y++) {
    const l = 2 + Math.floor(rnd() * 2);
    const r = 17 - Math.floor(rnd() * 2);
    for (let x = l; x <= r; x++) caveFloor(x, y);
  }
  // 広間の柱（通れない岩）
  for (const [px, py] of [[6, 162], [13, 162], [9, 166]] as const) {
    for (let y = py; y <= py + 1; y++) for (let x = px; x <= px + 1; x++) tiles[y][x] = T.VOID;
  }
  for (let y = 171; y <= 174; y++) for (let x = 9; x <= 10; x++) caveFloor(x, y);
  // 最奥の大耳垢の間（v0.2.11）。マップの乱数を使わない（ほかの場所の形・敵の位置を変えないため）
  for (let x = 9; x <= 10; x++) caveFloor(x, 175);
  for (let y = LAIR_TOP; y <= LAIR_BOTTOM; y++) {
    // 角を少し丸める
    const inset = y === LAIR_TOP || y === LAIR_BOTTOM ? 1 : 0;
    for (let x = 2 + inset; x <= 16 - inset; x++) caveFloor(x, y);
  }
  // 外耳道の壁のくぼみ（洞窟の入口）：手前のタイルを耳垢がふさぐ
  const mouthCx = canalCenter(CAVE_MOUTH_ROW);
  const mouthHw = canalHalfWidth(CAVE_MOUTH_ROW);
  floor(mouthCx - mouthHw - 1, CAVE_MOUTH_ROW, T.SKIN_FLOOR);
  floor(mouthCx - mouthHw - 2, CAVE_MOUTH_ROW, T.SKIN_FLOOR);

  // --- 当直明けの夢回廊の部屋（v0.3.1）。マップの乱数を使わない（ほかの場所の形・敵の位置を変えないため）---
  for (let y = DREAM_ROOM.top; y <= DREAM_ROOM.bottom; y++) {
    // 角を少し丸める
    const inset = y === DREAM_ROOM.top || y === DREAM_ROOM.bottom ? 1 : 0;
    for (let x = DREAM_ROOM.left + inset; x <= DREAM_ROOM.right - inset; x++) floor(x, y, T.BONE_FLOOR);
  }

  // --- 第2章 鼓室の広間（v0.4.0）。マップの乱数を使わない（ほかの場所の形・敵の位置を変えないため）---
  for (let y = TYMP.upperTop; y <= TYMP.upperBottom; y++) {
    const inset = y === (TYMP.upperTop as number) ? 1 : 0;
    for (let x = TYMP.left + 1 + inset; x <= TYMP.right - 1 - inset; x++) floor(x, y, T.BONE_FLOOR);
  }
  for (let y = TYMP.chasmTop; y <= TYMP.chasmBottom; y++) for (const x of TYMP.bridge) floor(x, y, T.BONE_FLOOR); // 耳小骨の橋
  for (let y = TYMP.hallTop; y <= TYMP.hallBottom; y++) {
    const inset = y === (TYMP.hallBottom as number) ? 1 : 0;
    for (let x = TYMP.left + inset; x <= TYMP.right - inset; x++) floor(x, y, T.BONE_FLOOR);
  }
  for (let y = TYMP.tubeRows[0]; y <= TYMP.tubeRows[1]; y++) floor(TYMP.left - 1, y, T.BONE_FLOOR); // 耳管の口（くぼみ）
  for (let y = TYMP.hallBottom + 1; y <= TYMP_DOOR.ty; y++) for (let x = 8; x <= 11; x++) floor(x, y, T.BONE_FLOOR); // 皮弁の扉の前
  // 上鼓室の部屋と、門の骨の壁の通り道（v0.4.3：設計レビュー77 PP1）
  for (let y = ATTIC.top; y <= ATTIC.bottom; y++) for (let x = ATTIC.left; x <= ATTIC.right; x++) floor(x, y, T.BONE_FLOOR);
  for (const x of ATTIC.gate.xs) floor(x, ATTIC.gate.row, T.BONE_FLOOR);
  // 奥の上鼓室（v0.4.4：設計レビュー82 RR1）。奥の骨の壁の通り道と、その先の骨のすき間（行210〜211）
  for (const x of ATTIC.inner.xs) for (const y of [ATTIC.inner.row, DEEP.gap.ty]) floor(x, y, T.BONE_FLOOR);
  const rect = (x0: number, x1: number, y0: number, y1: number) => {
    for (let y = y0; y <= y1; y++) for (let x = x0; x <= x1; x++) floor(x, y, T.BONE_FLOOR);
  };
  // 通路：上の小部屋 → 左へ曲がる → 右へ曲がる → 狭い口 → 真珠竜の間
  rect(9, 10, DEEP.back.ty, DEEP.back.ty);
  rect(6, 13, 251, 254);
  rect(3, 9, 255, 262);
  floor(DEEP.hole.tx, DEEP.hole.ty, T.BONE_FLOOR); // 左の壁の小さな穴
  rect(8, 15, 263, 266);
  rect(9, 11, 267, 271);
  // 真珠竜の間（角を少し丸める）
  for (let y = DEEP.arenaTop; y <= DEEP.arenaBottom; y++) {
    const inset = y === DEEP.arenaTop || y === DEEP.arenaBottom ? 1 : 0;
    for (let x = 2 + inset; x <= 17 - inset; x++) floor(x, y, T.BONE_FLOOR);
  }
  // 上鼓室のくぼみ（分岐のご褒美の小部屋）と出口
  rect(6, 13, 292, 296);
  rect(9, 11, DEEP.nookExit.ty, DEEP.nookExit.ty);
  // 耳珠の丘（v0.4.5：設計レビュー84 SS2）。草地の床（花が少し）。床のタイルは皮膚の床（敵の再出現の候補になる）で、絵は草地に描く
  const grass = (x0: number, x1: number, y0: number, y1: number) => {
    // 花の位置は決まった模様（乱数を使うと、そのあとの地図づくりの乱数がずれて第1章の地図が変わるため）
    for (let y = y0; y <= y1; y++) for (let x = x0; x <= x1; x++) floor(x, y, (x * 7 + y * 13) % 17 === 0 ? T.FLOWER : T.SKIN_FLOOR);
  };
  // 頂上（行302〜309）と、斜面へ下りる口
  for (let y = 302; y <= 309; y++) {
    const inset = y === 302 || y === 309 ? 1 : 0;
    grass(4 + inset, 15 - inset, y, y);
  }
  grass(9, 11, 310, 311);
  // 斜面（行312〜329）：くねくね道
  grass(8, 12, 312, 315);
  grass(3, 12, 316, 320);
  grass(3, 7, 321, 324);
  floor(HILL.hole.tx, HILL.hole.ty, T.SKIN_FLOOR); // 左の小さな穴
  grass(5, 15, 325, 329);
  // ふもと（行330〜343）
  grass(11, 15, 330, 332);
  grass(3, 16, 333, 341);
  grass(8, 12, 342, 343);
  // 見晴らし台（行344〜349。分岐の小部屋）
  grass(4, 15, 345, 347);
  grass(9, 11, HILL.viewExit.ty, HILL.viewExit.ty);
  // 耳管（v0.5.0：設計レビュー87 TT2）。骨部は骨の床、軟骨部・出口は皮膚の床（絵は world.ts で耳管として描く）
  const tube = (x0: number, x1: number, y0: number, y1: number) => {
    for (let y = y0; y <= y1; y++) for (let x = x0; x <= x1; x++) floor(x, y, y < TUBE.cartTop ? T.BONE_FLOOR : T.SKIN_FLOOR);
  };
  tube(9, 11, TUBE.back.ty, 351);
  tube(8, 12, 352, 357);
  tube(5, 10, 358, 363);
  tube(7, 11, 364, 369);
  tube(7, 12, 370, 375);
  tube(10, 14, 376, 381);
  tube(6, 11, 382, 389);
  tube(7, 12, 390, 393);
  for (const x of TUBE.door.xs) floor(x, TUBE.door.row, T.SKIN_FLOOR); // 扉の通り道（扉は物として上に置く）
  tube(8, 11, 395, 398);
  // 上咽頭（v0.5.1：設計レビュー87 TT2）。床は湿った粘膜（皮膚の床。絵は world.ts で上咽頭として描く）
  const np = (x0: number, x1: number, y0: number, y1: number) => {
    for (let y = y0; y <= y1; y++) for (let x = x0; x <= x1; x++) floor(x, y, T.SKIN_FLOOR);
  };
  np(9, 10, 399, 400); // 耳管の出口から尾根へ下りる
  np(3, 16, 401, 408); // 尾根
  for (let y = NP.ridgeMound.y0; y <= NP.ridgeMound.y1; y++) for (let x = NP.ridgeMound.x0; x <= NP.ridgeMound.x1; x++) tiles[y][x] = T.VOID; // 盛り上がり（壁になる）
  floor(NP.hole.tx, NP.hole.ty, T.SKIN_FLOOR); // 左の陰の穴
  np(3, 4, 409, NP.plazaTop); // 広場へ（左上の入口）
  np(2, 17, NP.plazaTop + 1, NP.plazaBottom - 1); // 広場
  np(6, 13, NP.recessTop + 2, NP.recessBottom - 2); // 陰のくぼみ
  // 鼻腔（v0.6.0：設計レビュー94 §3-2）。床は湿った粘膜（皮膚の床。絵は world.ts で鼻腔として描く）
  for (const sd of NOSE.sides) np(sd.x0, sd.x1, NOSE.top + 1, NOSE.choanaTop - 1); // 左右の鼻腔（間の x9〜10 は鼻中隔の壁）
  for (const t of NOSE.tiers) {
    for (const sd of NOSE.sides) {
      // 鼻甲介の盛り上がり（通れない）と、鼻道の行き止まり（前の端をふさぐ）
      for (let y = t.y0 + 1; y <= t.y1 - 3; y++) for (const x of sd.mound) tiles[y][x] = T.VOID;
      tiles[t.y0 + 1][sd.meatus] = T.VOID;
    }
  }
  for (const [a, b] of NOSE.choanaXs) np(a, b, NOSE.choanaTop, NOSE.choanaTop + 1); // 後鼻孔（左右2つ）
  np(1, 18, NOSE.roomTop, 498); // 後鼻孔の前室
  np(2, 17, OMC.top + 3, OMC.bottom - 2); // 共通の出口の前（v0.6.1）
  // 副鼻腔（v0.6.2：設計レビュー98 §3）
  np(5, 14, SINUS.hubTop + 2, SINUS.hubTop + 7); // 篩骨漏斗の分かれ道
  floor(SINUS.hubBack.tx, SINUS.hubBack.ty, T.SKIN_FLOOR);
  for (const [x0, x1] of SINUS.cellCols) for (const [y0, y1] of SINUS.cellRows) np(x0, x1, y0, y1); // 篩骨洞の小さな部屋
  for (const [x, y] of SINUS.doorways) floor(x, y, T.SKIN_FLOOR);
  for (const sp of SINUS.septa) np(sp.tx, sp.tx + 1, sp.ty, sp.ty); // 崩せる仕切りの下は床（崩すまでは壁がある）
  // 前頭洞：下から細い道（前頭陥凹）を上り、左右に分かれて仕切りで隔てられた2つの洞へ
  np(9, 11, 557, 560); // 着く所
  np(10, 10, 554, 556); // 細い道
  np(6, 14, 554, 554); // 左右に分かれる
  np(2, 8, 551, 553); // 左の前頭洞
  np(12, 17, 551, 553); // 右の前頭洞（間の x9〜11 は仕切り）
  // 蝶形骨洞
  np(3, 16, 564, 573);
  np(10, 10, 574, 574);
  // 上顎洞（v0.6.3：設計レビュー100）。分かれ道の扉のくぼみ、大きな部屋、底の端の奥歯の根の先（通れない小さな突起）
  floor(SINUS.maxDoor.tx, SINUS.maxDoor.ty, T.SKIN_FLOOR);
  np(1, 18, MAXILLA.roomTop, MAXILLA.roomBottom);
  floor(MAXILLA.back.tx, MAXILLA.back.ty, T.SKIN_FLOOR);
  for (const x of MAXILLA.roots) tiles[MAXILLA.roomBottom][x] = T.VOID;
  // 中咽頭（v0.7.0：設計レビュー103）。口峡の広間・柱・左右の扁桃の森・リンパの塊・骨の切れ目
  np(3, 16, THROAT.hubTop, THROAT.hubBottom);
  for (const t of [THROAT.back, THROAT.doorL, THROAT.doorR, THROAT.hypoDoor]) floor(t.tx, t.ty, T.SKIN_FLOOR);
  // 左右の入口のくぼみは2行の高さにする（1行だと、主人公の当たり判定の下の端が下の壁にふれて入れないことがあった：レポート104）
  for (const t of [THROAT.doorL, THROAT.doorR]) floor(t.tx, t.ty + 1, T.SKIN_FLOOR);
  for (const [x, y] of THROAT.pillars) tiles[y][x] = T.VOID;
  for (const f of [THROAT.left, THROAT.right]) {
    np(1, 18, f.top, f.bottom);
    floor(f.back.tx, f.back.ty, T.SKIN_FLOOR);
    for (const [x, y] of f.lumps) for (let dy = 0; dy < 2; dy++) for (let dx = 0; dx < 2; dx++) tiles[y + dy][x + dx] = T.VOID;
  }
  np(9, 11, THROAT.right.boneRow, THROAT.right.boneRow);
  np(1, 18, THROAT.right.innerTop, THROAT.right.innerBottom);
  floor(THROAT.right.backDoor.tx, THROAT.right.backDoor.ty, T.SKIN_FLOOR);
  // 扁桃の裏（v0.7.1：設計レビュー105）
  np(TONSIL_BACK.x0, TONSIL_BACK.x1, TONSIL_BACK.roomTop, TONSIL_BACK.roomBottom);
  floor(TONSIL_BACK.back.tx, TONSIL_BACK.back.ty, T.SKIN_FLOOR);
  // 下咽頭・喉頭（v0.7.2：設計レビュー107）
  {
    const h = LARYNX.hall;
    np(h.x0, h.x1, h.top, h.bottom);
    floor(h.back.tx, h.back.ty, T.SKIN_FLOOR);
    for (const pk of LARYNX.pockets) np(pk.x0, pk.x1, pk.top, pk.bottom);
    for (let y = h.foldTop; y <= h.bottom; y++) {
      tiles[y][h.x0] = T.VOID;
      tiles[y][h.x1] = T.VOID;
    }
    np(9, 11, h.door.ty, h.door.ty);
    const v = LARYNX.vest;
    np(v.x0, v.x1, v.top, v.bottom);
    floor(v.back.tx, v.back.ty, T.SKIN_FLOOR);
    for (const [x, y] of v.falseFolds) for (let dy = 0; dy < 4; dy++) for (let dx = 0; dx < 2; dx++) tiles[y + dy][x + dx] = T.VOID;
    np(v.glottisX0, v.glottisX1, v.glottisRow, v.glottisRow);
    np(v.subX0, v.subX1, v.subTop, v.subBottom);
  }
  // 声帯の間（v0.7.3：設計レビュー109）
  floor(FOLDS.door.tx, FOLDS.door.ty, T.SKIN_FLOOR);
  floor(FOLDS.back.tx, FOLDS.back.ty, T.SKIN_FLOOR);
  np(FOLDS.x0, FOLDS.x1, FOLDS.roomTop, FOLDS.roomBottom);
  // 第4部 副咽頭間隙・耳下腺（v0.8.0：設計レビュー111）
  floor(NECK.outDoor.tx, NECK.outDoor.ty, T.SKIN_FLOOR);
  floor(NECK.outDoor.tx, NECK.outDoor.ty + 1, T.SKIN_FLOOR);
  {
    const pp = NECK.pps;
    floor(pp.back.tx, pp.back.ty, T.SKIN_FLOOR);
    for (let y = pp.top; y <= pp.bottom; y++) {
      const k = Math.floor((y - pp.top) / 2);
      np(1 + k, 18 - k, y, y);
    }
    floor(pp.down.tx, pp.down.ty, T.SKIN_FLOOR);
    const pa = NECK.parotid;
    floor(pa.back.tx, pa.back.ty, T.SKIN_FLOOR);
    np(1, 18, pa.top, pa.bottom);
    for (let y = pa.top; y <= pa.nerveBottom; y++) for (let x = pa.nerveX0; x <= pa.nerveX1; x++) tiles[y][x] = T.VOID;
    // 顎下腺・ワルトン管（v0.8.1：設計レビュー117）
    floor(pa.down.tx, pa.down.ty, T.SKIN_FLOOR);
    floor(pa.down.tx, pa.down.ty + 1, T.SKIN_FLOOR);
    const sm = NECK.smg;
    floor(sm.back.tx, sm.back.ty, T.SKIN_FLOOR);
    np(1, 18, sm.top, sm.bottom);
    for (let y = sm.myloRow0; y <= sm.myloRow1; y++) for (let x = 1; x <= sm.myloX1; x++) tiles[y][x] = T.VOID;
    floor(sm.ductDoor.tx, sm.ductDoor.ty, T.SKIN_FLOOR);
    floor(sm.ductDoor.tx, sm.ductDoor.ty + 1, T.SKIN_FLOOR);
    const du = NECK.duct;
    floor(du.exit.tx, du.exit.ty, T.SKIN_FLOOR);
    np(du.arenaX0, du.arenaX1, du.arenaTop, du.arenaBottom);
    np(du.tubeX0, du.tubeX1, du.tubeTop, du.tubeBottom);
    for (const q of du.pockets) np(q.x0, q.x1, q.y0, q.y1);
    floor(du.back.tx, du.back.ty, T.SKIN_FLOOR);
    // 側頸・甲状腺（v0.8.2：設計レビュー120）
    floor(sm.eastDoor.tx, sm.eastDoor.ty, T.SKIN_FLOOR);
    floor(sm.eastDoor.tx, sm.eastDoor.ty + 1, T.SKIN_FLOOR);
    const la = NECK.lat;
    floor(la.back.tx, la.back.ty, T.SKIN_FLOOR);
    np(1, 18, la.top, la.bottom);
    for (let y = la.scmTop; y <= la.bottom; y++) for (const x of [scmX(y), scmX(y) + 1]) tiles[y][x] = T.VOID;
    floor(la.down.tx, la.down.ty, T.SKIN_FLOOR);
    floor(la.down.tx, la.down.ty + 1, T.SKIN_FLOOR);
    const th = NECK.thyroid;
    floor(th.back.tx, th.back.ty, T.SKIN_FLOOR);
    np(th.leftX0, th.leftX1, th.top, th.bottom);
    np(th.rightX0, th.rightX1, th.top, th.bottom);
    np(th.tracheaX0, th.tracheaX1, th.isthmusRow0, th.isthmusRow1);
  }
  // 終章 内耳（v0.9.1：設計レビュー126）。骨迷路なので骨の床
  {
    floor(INNER.oval.tx, INNER.oval.ty, T.BONE_FLOOR);
    floor(INNER.oval.tx, INNER.oval.ty + 1, T.BONE_FLOOR);
    const v = INNER.vest;
    const box = (r: { x0: number; x1: number; y0: number; y1: number }) => {
      for (let y = r.y0; y <= r.y1; y++) for (let x = r.x0; x <= r.x1; x++) floor(x, y, T.BONE_FLOOR);
    };
    floor(v.back.tx, v.back.ty, T.BONE_FLOOR);
    box(v.utricle);
    box(v.link);
    box(v.saccule);
    for (const id of CANAL_IDS) for (const dy of [0, 1]) floor(v.canalDoors[id].tx, v.canalDoors[id].ty + dy, T.BONE_FLOOR);
    for (const dy of [0, 1]) floor(v.cochleaDoor.tx, v.cochleaDoor.ty + dy, T.BONE_FLOOR);
    for (const id of CANAL_IDS) {
      const c = INNER.canals[id];
      for (let y = c.y0; y < c.y0 + 20; y++) for (let x = 0; x < 20; x++) if (inRingTile(x, y, 10, c.y0 + 10)) floor(x, y, T.BONE_FLOOR);
      floor(c.back.tx, c.back.ty, T.BONE_FLOOR);
      floor(c.back.tx, c.back.ty + 1, T.BONE_FLOOR);
    }
    // 蝸牛「渦巻の塔」と頂の部屋（v0.9.2：設計レビュー128。MED-INE-02）。折り返しの5階・丸い部屋は演出
    for (let y = 990; y < 1050; y++) for (let x = 0; x < 20; x++) if (inTowerTile(x, y) || inApexTile(x, y)) floor(x, y, T.BONE_FLOOR);
    // クリア後の左耳の鼓室と乳突の迷宮（v0.10.0：設計レビュー132。MED-MAS-01）。部屋の並びは演出
    for (let y = 1050; y < 1110; y++) for (let x = 0; x < 20; x++) if (inMastoidTile(x, y)) floor(x, y, T.BONE_FLOOR);
    // 乳突の奥のボス部屋（v0.10.1：設計レビュー134）：2段×3列の小部屋。形は演出
    for (let y = 1110; y < 1130; y++) for (let x = 0; x < 20; x++) if (inArenaTile(x, y)) floor(x, y, T.BONE_FLOOR);
  }

  // --- 壁：床に隣接する空白を壁にする（外耳道の軟骨部・集落は皮膚、それ以外は骨）---
  const isFloorLike = (x: number, y: number) =>
    x >= 0 && x < MAP_W && y >= 0 && y < MAP_H && tiles[y][x] !== T.VOID;
  const walls: [number, number, number][] = [];
  for (let y = 0; y < MAP_H; y++) {
    for (let x = 0; x < MAP_W; x++) {
      if (tiles[y][x] !== T.VOID) continue;
      let near = false;
      for (let dy = -1; dy <= 1 && !near; dy++) {
        for (let dx = -1; dx <= 1 && !near; dx++) {
          if ((dx || dy) && isFloorLike(x + dx, y + dy)) near = true;
        }
      }
      if (near) {
        const r = regionAtRow(y).id;
        walls.push([x, y, r === 'cart' || r === 'village' || r === 'tragus' || (r === 'tube' && y >= TUBE.cartTop) || r === 'nasopharynx' || r === 'nose' || r === 'omc' || r === 'sinus' || r === 'frontal' || r === 'sphenoid' || r === 'maxillary' || r === 'oro' || r === 'tonsil_l' || r === 'tonsil_r' || r === 'tonsil_back' || r === 'hypo' || r === 'larynx' || r === 'folds' || r === 'pps' || r === 'parotid' || r === 'smg' || r === 'duct' || r === 'latneck' || r === 'thyroid' ? T.SKIN_WALL : T.BONE_WALL]);
      }
    }
  }
  for (const [x, y, t] of walls) tiles[y][x] = t;

  // --- 耳垢の塊：峡部を2列で塞ぐ（MED-EAC-03）＋軟骨部に少し ---
  // 峡部の2列はそれぞれ1つ以上取り除くと通れる（isthmusRows で判定）
  const cerumen: { tx: number; ty: number }[] = [];
  for (const y of ISTHMUS_CERUMEN_ROWS) {
    const cx = canalCenter(y);
    for (let x = cx - 1; x <= cx + 1; x++) cerumen.push({ tx: x, ty: y });
  }
  cerumen.push({ tx: canalCenter(110) - 3, ty: 110 });
  cerumen.push({ tx: canalCenter(100) + 3, ty: 100 });
  // 洞窟の入口をふさぐ耳垢（v0.2.10。番号は既存の耳垢の後ろ）
  cerumen.push({ tx: mouthCx - mouthHw - 1, ty: CAVE_MOUTH_ROW });

  // --- 敵の出現位置 ---
  const spawnAt = (kind: EnemyKind, row: number, dx?: number): Spawn => {
    const cx = canalCenter(row);
    const hw = Math.max(0, canalHalfWidth(row) - 1);
    const tx = dx !== undefined ? cx + dx : cx - hw + Math.floor(rnd() * (hw * 2 + 1));
    return { kind, tx, ty: row, zone: zoneOfRow(row) };
  };
  const spawns: Spawn[] = [
    // 軟骨部
    spawnAt('hoteri', 115), spawnAt('hflu', 108), spawnAt('hoteri', 104), spawnAt('pneumo', 97),
    spawnAt('hflu', 90), spawnAt('hoteri', 85),
    // 骨部
    spawnAt('pneumo', 68), spawnAt('morax', 62), spawnAt('hoteri', 57), spawnAt('hflu', 52),
    spawnAt('pneumo', 47), spawnAt('morax', 42), spawnAt('hoteri', 37), spawnAt('hflu', 31),
    spawnAt('pneumo', 26), spawnAt('morax', 20), spawnAt('hoteri', 15), spawnAt('hflu', 11),
    // v0.2.0：鼓膜の門の守り（4組）はなくした。中ボス「膨隆の主」が起炎菌を呼び出す（設計レビュー21 D3）
    // 耳垢の洞窟（v0.2.10：設計レビュー46 V3）
    { kind: 'aeru', tx: 8, ty: 147, zone: 4 },
    { kind: 'staph', tx: 11, ty: 149, zone: 4 },
    { kind: 'niger', tx: 4, ty: 159, zone: 5 },
    { kind: 'niger', tx: 15, ty: 159, zone: 5 },
    { kind: 'aeru', tx: 11, ty: 164, zone: 5 },
    { kind: 'staph', tx: 6, ty: 168, zone: 5 },
    { kind: 'niger', tx: 13, ty: 168, zone: 5 },
    // 最奥の主（v0.2.11）
    { kind: 'plug', tx: PLUG_TILE.tx, ty: PLUG_TILE.ty, zone: 6 },
    // 第2章 鼓室の広間（v0.4.0）。位置は決め打ち（マップの乱数を使わない）
    { kind: 'me_hflu', tx: 6, ty: 218, zone: 8 },
    { kind: 'me_pneumo', tx: 5, ty: 228, zone: 7 },
    { kind: 'me_hflu', tx: 14, ty: 228, zone: 7 },
    { kind: 'effusion', tx: 9, ty: 231, zone: 7 },
    { kind: 'me_morax', tx: 4, ty: 233, zone: 7 },
    { kind: 'me_pneumo', tx: 14, ty: 234, zone: 7 },
    { kind: 'effusion', tx: 6, ty: 238, zone: 7 },
    { kind: 'me_morax', tx: 13, ty: 238, zone: 7 },
    { kind: 'effusion', tx: 15, ty: 240, zone: 7 },
    // 上鼓室の真珠竜の子（v0.4.3：設計レビュー77 PP4）。門の通り道（列9〜10）の真上は避ける
    { kind: 'pearl', tx: 5, ty: 213, zone: 9 },
    { kind: 'pearl', tx: 14, ty: 213, zone: 9 },
    { kind: 'pearl', tx: 7, ty: 212, zone: 9 },
    // 奥の上鼓室（v0.4.4：設計レビュー82 RR1・RR2）
    { kind: 'pearl', tx: 8, ty: 253, zone: 10 },
    { kind: 'pearl', tx: 5, ty: 257, zone: 10 },
    { kind: 'pearl', tx: 7, ty: 261, zone: 10 },
    { kind: 'pearl', tx: 12, ty: 263, zone: 10 },
    { kind: 'pearl', tx: 7, ty: 294, zone: 11 },
    { kind: 'pearl', tx: 12, ty: 294, zone: 11 },
    { kind: 'pearlking', tx: DEEP.dragon.tx, ty: DEEP.dragon.ty, zone: 12 },
    // 耳珠の丘（v0.4.5：設計レビュー84 SS2）：ふもと3組・斜面4組・頂上2組
    { kind: 'hill_staph', tx: 5, ty: 335, zone: 13 },
    { kind: 'hill_aeru', tx: 13, ty: 337, zone: 13 },
    { kind: 'hill_staph', tx: 8, ty: 339, zone: 13 },
    { kind: 'hill_aeru', tx: 12, ty: 327, zone: 14 },
    { kind: 'hill_staph', tx: 5, ty: 323, zone: 14 },
    { kind: 'hill_aeru', tx: 7, ty: 318, zone: 14 },
    { kind: 'hill_staph', tx: 10, ty: 314, zone: 14 },
    { kind: 'hill_aeru', tx: 6, ty: 306, zone: 15 },
    { kind: 'hill_staph', tx: 14, ty: 305, zone: 15 },
    // 耳管（v0.5.0：設計レビュー87 TT4）：骨部3組・軟骨部4組
    { kind: 'np_pneumo', tx: 10, ty: 355, zone: 16 },
    { kind: 'np_hflu', tx: 7, ty: 360, zone: 16 },
    { kind: 'np_pneumo', tx: 9, ty: 366, zone: 16 },
    { kind: 'np_morax', tx: 9, ty: 373, zone: 17 },
    { kind: 'et_mucus', tx: 12, ty: 378, zone: 17 },
    { kind: 'np_staph', tx: 8, ty: 384, zone: 17 },
    { kind: 'et_mucus', tx: 9, ty: 387, zone: 17 },
    // 上咽頭（v0.5.1：設計レビュー87 TT4・TT5）：尾根3組・くぼみ2組・広場の番人
    { kind: 'np_hflu', tx: 4, ty: 402, zone: 18 },
    { kind: 'np_pneumo', tx: 15, ty: 405, zone: 18 },
    { kind: 'et_mucus', tx: 10, ty: 407, zone: 18 },
    { kind: 'np_staph', tx: 8, ty: 434, zone: 19 },
    { kind: 'np_morax', tx: 12, ty: 434, zone: 19 },
    { kind: 'adenoid', tx: NP.guard.tx, ty: NP.guard.ty, zone: 20 },
    // 鼻腔（v0.6.0：設計レビュー94 §3-4）：段ごと・左右ごとにアレルゲン1組と、ウイルスか菌1組
    { kind: 'pollen', tx: 6, ty: 486, zone: 23 },
    { kind: 'rhino', tx: 5, ty: 482, zone: 23 },
    { kind: 'mite', tx: 13, ty: 486, zone: 23 },
    { kind: 'np_pneumo', tx: 14, ty: 482, zone: 23 },
    { kind: 'mite', tx: 6, ty: 470, zone: 22 },
    { kind: 'np_hflu', tx: 5, ty: 466, zone: 22 },
    { kind: 'pollen', tx: 13, ty: 470, zone: 22 },
    { kind: 'rhino', tx: 14, ty: 466, zone: 22 },
    { kind: 'pollen', tx: 6, ty: 454, zone: 21 },
    { kind: 'np_morax', tx: 5, ty: 450, zone: 21 },
    { kind: 'mite', tx: 13, ty: 454, zone: 21 },
    { kind: 'rhino', tx: 14, ty: 450, zone: 21 },
    // 共通の出口の前（v0.6.1：設計レビュー96）：ボス「鼻茸の房」の根元（房は根元が出るときに作る）
    { kind: 'polyp_root', tx: OMC.root.tx, ty: OMC.root.ty, zone: 24 },
    // 副鼻腔（v0.6.2：設計レビュー98 §3）
    { kind: 'np_hflu', tx: 7, ty: 536, zone: 25 },
    { kind: 'spore', tx: 3, ty: 540, zone: 25 },
    { kind: 'rhino', tx: 12, ty: 544, zone: 25 },
    { kind: 'spore', tx: 17, ty: 536, zone: 25 },
    { kind: 'np_morax', tx: 12, ty: 540, zone: 25 },
    { kind: 'spore', tx: 4, ty: 552, zone: 26 },
    { kind: 'np_pneumo', tx: 13, ty: 552, zone: 26 },
    { kind: 'spore', tx: 6, ty: 568, zone: 27 },
    { kind: 'np_staph', tx: 13, ty: 570, zone: 27 },
    // 中咽頭（v0.7.0：設計レビュー103）：左右の扁桃の森に鎖の球菌を2組ずつ（白い粒は陰窩の穴から、刺さった骨は森に入ったときに出す）
    { kind: 'chain', tx: 4, ty: 629, zone: 28 },
    { kind: 'chain', tx: 15, ty: 636, zone: 28 },
    { kind: 'chain', tx: 4, ty: 649, zone: 29 },
    { kind: 'chain', tx: 12, ty: 647, zone: 29 },
    // 下咽頭・喉頭（v0.7.2：設計レビュー107）：広間に2組、前庭に1組（新しい種類は出さない）
    { kind: 'chain', tx: 6, ty: 686, zone: 30 },
    { kind: 'chain', tx: 13, ty: 688, zone: 30 },
    { kind: 'chain', tx: 10, ty: 706, zone: 31 },
    // 第4部（v0.8.0：設計レビュー111）：副咽頭間隙に2組、耳下腺に3組（深葉2・浅葉1）
    { kind: 'pebble', tx: 6, ty: 745, zone: 32 },
    { kind: 'pebble', tx: 13, ty: 747, zone: 32 },
    { kind: 'pebble', tx: 4, ty: 768, zone: 33 },
    { kind: 'pebble', tx: 5, ty: 774, zone: 33 },
    { kind: 'pebble', tx: 14, ty: 770, zone: 33 },
    // 顎下腺（v0.8.1：設計レビュー117）：浅葉に2組、深葉に1組
    { kind: 'pebble', tx: 6, ty: 785, zone: 34 },
    { kind: 'pebble', tx: 14, ty: 787, zone: 34 },
    { kind: 'pebble', tx: 8, ty: 795, zone: 34 },
    // 内耳（v0.9.1：設計レビュー126）：前庭に内リンパのしずく2組・耳石のかけら1組、前半規管に耳石のかけら2組
    { kind: 'endodrop', tx: 6, ty: 905, zone: 35 },
    { kind: 'endodrop', tx: 13, ty: 908, zone: 35 },
    { kind: 'otoconia', tx: 9, ty: 922, zone: 35 },
    { kind: 'otoconia', tx: 4, ty: 960, zone: 36 },
    { kind: 'otoconia', tx: 16, ty: 960, zone: 36 },
    // 蝸牛「渦巻の塔」（v0.9.2：設計レビュー128）：各階に1〜2組。上の階ほど内リンパのしずくが多い（水の音が近づく演出）
    { kind: 'otoconia', tx: 5, ty: 1022, zone: 37 },
    { kind: 'otoconia', tx: 11, ty: 1015, zone: 37 },
    { kind: 'endodrop', tx: 14, ty: 1014, zone: 37 },
    { kind: 'otoconia', tx: 6, ty: 1008, zone: 37 },
    { kind: 'endodrop', tx: 10, ty: 1007, zone: 37 },
    { kind: 'endodrop', tx: 11, ty: 1001, zone: 37 },
    { kind: 'endodrop', tx: 6, ty: 994, zone: 37 },
    { kind: 'endodrop', tx: 9, ty: 994, zone: 37 },
    // クリア後の左耳（v0.10.0：設計レビュー132。MED-MAS-03）：鼓室に2組、乳突洞に2組、蜂巣の各段に1〜2組
    { kind: 'mas_pneumo', tx: 7, ty: 1056, zone: 38 },
    { kind: 'mas_strep', tx: 11, ty: 1064, zone: 38 },
    { kind: 'mas_pseudo', tx: 6, ty: 1075, zone: 39 },
    { kind: 'mas_pneumo', tx: 13, ty: 1076, zone: 39 },
    { kind: 'mas_strep', tx: 3, ty: 1083, zone: 39 },
    { kind: 'mas_pneumo', tx: 10, ty: 1083, zone: 39 },
    { kind: 'mas_pseudo', tx: 16, ty: 1083, zone: 39 },
    { kind: 'mas_strep', tx: 7, ty: 1091, zone: 39 },
    { kind: 'mas_pseudo', tx: 12, ty: 1091, zone: 39 },
    { kind: 'mas_pneumo', tx: 17, ty: 1091, zone: 39 },
    { kind: 'mas_strep', tx: 11, ty: 1098, zone: 39 },
    { kind: 'mas_pseudo', tx: 6, ty: 1098, zone: 39 },
    { kind: 'mas_pneumo', tx: 10, ty: 1105, zone: 39 },
  ];

  return {
    tiles,
    spawns,
    cerumen,
    playerStart: { tx: 10, ty: 132 },
    saveDesk: { tx: 3, ty: 127 },
    professor: { tx: 6, ty: 127 },
    caveMouth: { tx: mouthCx - mouthHw - 2, ty: CAVE_MOUTH_ROW },
    caveEntry: { tx: 10, ty: 145 },
    caveExit: { tx: 10, ty: 142 },
    caveReturn: { tx: mouthCx - mouthHw + 1, ty: CAVE_MOUTH_ROW },
  };
}
