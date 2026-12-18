/**
 * 画面（エリア）の区切り（v0.4.3.1：設計レビュー79 QQ1）。
 *
 * 1つの出発点から到達点までの間に、何回か画面の切り替えが入るようにする。
 * 例：集落 → 外耳道1 → 外耳道2 → 外耳道3 → 鼓膜の間。
 * カメラはいまいるエリアの中だけを映し、敵は自分のエリアから出ない。
 *
 * 地図（map.ts）の形は変えない。行の範囲で区切るだけ。
 * 「場所（REGIONS）」は解剖の区分（到達の知らせ・解剖学 +1）として今までどおり使い、
 * エリアは画面の区切り（カメラ・敵の行動範囲・画面上の場所の名前）に使う。
 * エリアの区切り方はゲームの演出で、解剖の区分そのものではない。
 */
export interface Area {
  id: string;
  name: string;
  en: string;
  y0: number; // タイル行（含む）
  y1: number;
}

/** 上から順に、行0〜989をすきまなく区切る */
export const AREAS: Area[] = [
  { id: 'gate', name: '鼓膜の間', en: 'Tympanic membrane', y0: 0, y1: 9 },
  { id: 'canal3', name: '外耳道3（骨部の奥）', en: 'Bony part (deep)', y0: 10, y1: 49 },
  { id: 'canal2', name: '外耳道2（骨部の手前・峡部）', en: 'Bony part / Isthmus', y0: 50, y1: 79 },
  { id: 'canal1', name: '外耳道1（軟骨部）', en: 'Cartilaginous part', y0: 80, y1: 119 },
  { id: 'village', name: 'コンカの集落', en: 'Concha village', y0: 120, y1: 139 },
  { id: 'cave1', name: '洞窟・湿った通路', en: 'Cerumen cave 1', y0: 140, y1: 156 },
  { id: 'cave2', name: '洞窟・黒カビの広間', en: 'Cerumen cave 2', y0: 157, y1: 175 },
  { id: 'cave3', name: '洞窟・最奥の大耳垢の間', en: 'Cerumen cave 3', y0: 176, y1: 189 },
  { id: 'dream', name: '当直明けの夢回廊', en: 'Dream corridor', y0: 190, y1: 207 },
  // 門の骨の壁（行215）は鼓室の側に入れる（鼓室から壁が見えるように。上鼓室の中からは、壁はもう崩してある）
  { id: 'attic', name: '上鼓室', en: 'Epitympanum', y0: 208, y1: 214 },
  { id: 'tymp', name: '鼓室', en: 'Tympanic cavity', y0: 215, y1: 249 },
  // 奥の上鼓室（v0.4.4：設計レビュー82 RR1）。地図の上では下に足す（行き来は骨のすき間・小さな穴から）
  // 真珠竜の間の画面は入口の狭い通路（行266〜271）から。戦いの最中に押されて前の画面へ戻らないように（v0.4.4 の試しで見つけた）
  { id: 'attic_deep', name: '奥の上鼓室・通路', en: 'Deep epitympanum', y0: 250, y1: 265 },
  { id: 'pearl_lair', name: '真珠竜の間', en: 'Lair of the pearl dragon', y0: 266, y1: 289 },
  { id: 'attic_nook', name: '上鼓室のくぼみ', en: 'Epitympanic nook', y0: 290, y1: 299 },
  // 耳珠の丘（v0.4.5：設計レビュー84 SS2）。集落の「丘への小道」から（瞬間移動）。ふもと → 斜面 → 頂上、斜面の横に見晴らし台
  { id: 'hill_top', name: '耳珠の丘・頂上', en: 'Tragus hill (top)', y0: 300, y1: 311 },
  { id: 'hill_slope', name: '耳珠の丘・斜面', en: 'Tragus hill (slope)', y0: 312, y1: 329 },
  { id: 'hill_base', name: '耳珠の丘・ふもと', en: 'Tragus hill (foot)', y0: 330, y1: 343 },
  { id: 'hill_view', name: '丘の見晴らし台', en: 'Hill lookout', y0: 344, y1: 349 },
  // 耳管（v0.5.0：設計レビュー87 TT2）。鼓室の「耳管の口」から（瞬間移動）。骨部 → 軟骨部 → 出口
  { id: 'tube_bony', name: '耳管・骨部', en: 'Eustachian tube (bony part)', y0: 350, y1: 369 },
  { id: 'tube_cart', name: '耳管・軟骨部', en: 'Eustachian tube (cartilaginous part)', y0: 370, y1: 389 },
  { id: 'tube_exit', name: '耳管の出口', en: 'Pharyngeal opening', y0: 390, y1: 399 },
  // 上咽頭（v0.5.1：設計レビュー87 TT2）。広場までの画面の切り替えは鼓室の広間から5回、分岐（陰のくぼみ）1つ
  { id: 'np_ridge', name: '耳管隆起の尾根', en: 'Torus tubarius', y0: 400, y1: 409 },
  { id: 'np_plaza', name: '上咽頭の広場', en: 'Nasopharynx', y0: 410, y1: 429 },
  { id: 'np_recess', name: '陰のくぼみ', en: 'Shadow recess', y0: 430, y1: 439 },
  // 鼻腔（v0.6.0：設計レビュー94）。上が前（鼻の穴）、下が後ろ（後鼻孔）
  { id: 'nose_front', name: '鼻の入口', en: 'Nasal vestibule', y0: 440, y1: 445 },
  { id: 'nose_inf', name: '鼻腔・前（下鼻甲介）', en: 'Inferior turbinate', y0: 446, y1: 461 },
  { id: 'nose_mid', name: '鼻腔・中（中鼻甲介）', en: 'Middle turbinate', y0: 462, y1: 477 },
  { id: 'nose_sup', name: '鼻腔・奥（上鼻甲介）', en: 'Superior turbinate', y0: 478, y1: 491 },
  { id: 'nose_choana', name: '後鼻孔の前室', en: 'Choanae', y0: 492, y1: 499 },
  { id: 'nose_omc', name: '共通の出口の前', en: 'Ostiomeatal complex', y0: 500, y1: 519 }, // v0.6.1
  // 副鼻腔（v0.6.2：設計レビュー98）
  { id: 'sinus_hub', name: '篩骨漏斗の分かれ道', en: 'Ethmoid infundibulum', y0: 520, y1: 529 },
  { id: 'ethmoid', name: '篩骨洞の迷路', en: 'Ethmoid sinus', y0: 530, y1: 549 },
  { id: 'frontal', name: '前頭洞', en: 'Frontal sinus', y0: 550, y1: 561 },
  { id: 'sphenoid', name: '蝶形骨洞', en: 'Sphenoid sinus', y0: 562, y1: 575 },
  { id: 'maxillary', name: '上顎洞', en: 'Maxillary sinus', y0: 576, y1: 599 }, // v0.6.3
  // 第3部 第6章 中咽頭（v0.7.0：設計レビュー103）
  { id: 'oro_hub', name: '口峡の広間', en: 'Oropharynx', y0: 600, y1: 619 },
  { id: 'tonsil_l', name: '左の扁桃の森', en: 'Palatine tonsil (left)', y0: 620, y1: 639 },
  { id: 'tonsil_r', name: '右の扁桃の森', en: 'Palatine tonsil (right)', y0: 640, y1: 659 },
  { id: 'tonsil_back', name: '扁桃の裏', en: 'Peritonsillar space', y0: 660, y1: 679 }, // v0.7.1
  // 第7章 下咽頭・喉頭（v0.7.2：設計レビュー107）
  { id: 'hypo_hall', name: '下咽頭の広間', en: 'Hypopharynx', y0: 680, y1: 699 },
  { id: 'larynx_vest', name: '喉頭の前庭', en: 'Laryngeal vestibule', y0: 700, y1: 719 },
  { id: 'folds_room', name: '声帯の間', en: 'Vocal folds', y0: 720, y1: 739 }, // v0.7.3
  // 第4部 第8章 唾液腺（v0.8.0：設計レビュー111）
  { id: 'pps_room', name: '副咽頭間隙', en: 'Parapharyngeal space', y0: 740, y1: 759 },
  { id: 'parotid_room', name: '耳下腺', en: 'Parotid gland', y0: 760, y1: 779 },
  // 第8章の後半（v0.8.1：設計レビュー117）
  { id: 'smg_room', name: '顎下腺', en: 'Submandibular gland', y0: 780, y1: 799 },
  { id: 'duct_room', name: 'ワルトン管', en: "Wharton's duct", y0: 800, y1: 839 },
  // 第9章 首（v0.8.2：設計レビュー120）
  { id: 'latneck_room', name: '側頸', en: 'Lateral neck', y0: 840, y1: 869 },
  { id: 'thyroid_room', name: '甲状腺', en: 'Thyroid gland', y0: 870, y1: 899 },
  // 終章 内耳（v0.9.1：設計レビュー126）
  { id: 'vestibule_room', name: '前庭', en: 'Vestibule', y0: 900, y1: 929 },
  { id: 'latcanal_room', name: '外側半規管', en: 'Lateral semicircular canal', y0: 930, y1: 949 },
  { id: 'antcanal_room', name: '前半規管', en: 'Anterior semicircular canal', y0: 950, y1: 969 },
  { id: 'postcanal_room', name: '後半規管', en: 'Posterior semicircular canal', y0: 970, y1: 989 },
  // 蝸牛（v0.9.2：設計レビュー128）
  { id: 'cochlea_room', name: '渦巻の塔', en: 'Cochlea', y0: 990, y1: 1029 },
  { id: 'apex_room', name: '蝸牛の頂', en: 'Cochlear apex', y0: 1030, y1: 1049 },
  // クリア後の左耳（v0.10.0：設計レビュー132）
  { id: 'ltymp_room', name: '左耳の鼓室', en: 'Tympanic cavity (left)', y0: 1050, y1: 1069 },
  { id: 'mastoid_room', name: '乳突の迷宮', en: 'Mastoid air cells', y0: 1070, y1: 1109 },
  { id: 'mastoid_deep_room', name: '乳突の奥', en: 'Mastoid (deep)', y0: 1110, y1: 1129 }, // v0.10.1
];

/** 行が属するエリア（範囲外は端のエリア） */
export function areaAtRow(row: number): Area {
  if (row < AREAS[0].y0) return AREAS[0];
  return AREAS.find((a) => row >= a.y0 && row <= a.y1) ?? AREAS[AREAS.length - 1];
}

/**
 * カメラの縦の範囲（ピクセル）。エリアが画面より低いときは、エリアが画面の真ん中に来るよう上下に広げる
 * （広げた所は黒い幕で覆う）。
 */
export function areaCameraY(a: Area, tile: number, viewH: number): { y: number; h: number } {
  const top = a.y0 * tile;
  const h = (a.y1 - a.y0 + 1) * tile;
  if (h >= viewH) return { y: top, h };
  return { y: top - (viewH - h) / 2, h: viewH };
}

/**
 * 画面（エリア）の境のそばか（境の上下 margin px 以内）。地図の上端・下端は境に数えない。
 * 外耳道の床の流れを境のそばで止めるのに使う（v0.4.3.2：レポート80 §4 案A。立ち止まると前の画面へ押し戻されないように）
 */
export function nearAreaEdge(py: number, tile: number, margin: number): boolean {
  for (let i = 1; i < AREAS.length; i++) {
    if (Math.abs(py - AREAS[i].y0 * tile) <= margin) return true;
  }
  return false;
}
