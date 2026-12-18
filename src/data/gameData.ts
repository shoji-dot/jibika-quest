// ゲーム演出データ（武器・敵・アイテム）
// 医学的な事実は data/medical.json に分けて管理し、ここでは medicalIds で参照するだけにする。
// 数値はすべて仮（試遊で調整）。

import type { WeaponType } from '../systems/combat';
import { BULGE } from '../systems/boss';
import { DRAGON } from '../systems/pearlDragon';
import { ADENOID } from '../systems/adenoid';
import { POLYP } from '../systems/polyp';
import { FUNGUS } from '../systems/fungus';
import { ABSCESS } from '../systems/abscess';
import { NODULES } from '../systems/nodules';
import { STONE } from '../systems/sialolith';
import { CYST } from '../systems/cyst';
import { ADULT, ADULTS, type AdultKind } from '../systems/adultDragon';
import { OTOLITH } from '../systems/innerEar';
import { HYDROPS } from '../systems/cochlea';
import { MASTOIDITIS } from '../systems/mastoid';
import { PLUG } from '../systems/plug';

export interface WeaponDef {
  id: string;
  name: string; // ゲーム名称
  type: WeaponType;
  range: number; // 攻撃射程（px）
  cooldown: number; // 通常攻撃の間隔（秒）
  mult: number; // 威力倍率
  sureHit: boolean; // 必中（敵の回避を無視する）
  gameEffect: string; // ゲーム効果の説明
  special: { name: string; cooldown: number; desc: string };
  motif: string; // 医学的背景（一般名）。詳細な医学的説明は v0.2 で台帳から表示
  medicalIds: string[];
}

export const WEAPONS: Record<string, WeaponDef> = {
  w_pick: {
    id: 'w_pick',
    name: '細針の刃',
    type: 'blade',
    range: 24,
    cooldown: 0.42,
    mult: 1.0,
    sureHit: false,
    gameEffect: '近接・速攻。クリティカルが出やすいが、素早い敵には外れることがある。耳垢は取れない',
    special: { name: '三連突き', cooldown: 5, desc: '目の前の敵を素早く3回突く' },
    motif: '耳科用の針（ピック）',
    medicalIds: [],
  },
  w_suction: {
    id: 'w_suction',
    name: '吸引の杖',
    type: 'suction',
    range: 56,
    cooldown: 0.6,
    mult: 0.7,
    sureHit: true,
    gameEffect: '少し離れた敵を吸って攻撃。必ず当たる。耳垢の塊を取り除ける',
    special: { name: '吸い寄せ', cooldown: 4, desc: '周囲の敵を引き寄せ、耳垢をまとめて吸う' },
    motif: '吸引管',
    medicalIds: [],
  },
};

export type EnemyKind =
  | 'hoteri' | 'pneumo' | 'hflu' | 'morax' | 'bulge' | 'aeru' | 'staph' | 'niger' | 'plug'
  // 第2章 鼓室（v0.4.0：設計レビュー63）
  | 'me_pneumo' | 'me_hflu' | 'me_morax' | 'effusion'
  // 上鼓室（v0.4.3：設計レビュー77 PP4）
  | 'pearl'
  // 奥の上鼓室の中盤ボス（v0.4.4：設計レビュー82 RR2）
  | 'pearlking'
  // 耳珠の丘（v0.4.5：設計レビュー84 SS2）
  | 'hill_staph'
  | 'hill_aeru'
  // 耳管（v0.5.0：設計レビュー87 TT4）
  | 'np_pneumo'
  | 'np_hflu'
  | 'np_morax'
  | 'np_staph'
  | 'et_mucus'
  // 上咽頭の番人（v0.5.1：設計レビュー87 TT5）
  | 'adenoid'
  | 'adeno_lobe'
  // 鼻腔（v0.6.0：設計レビュー94）
  | 'pollen'
  | 'mite'
  | 'mite_s'
  | 'rhino'
  // 第4章のボス（v0.6.1：設計レビュー96）
  | 'polyp_root'
  | 'polyp'
  // 副鼻腔（v0.6.2：設計レビュー98）
  | 'spore'
  // 上顎洞のボス（v0.6.3：設計レビュー100）
  | 'fungus'
  | 'fungus_shard'
  // 第3部 第6章 中咽頭（v0.7.0：設計レビュー103）
  | 'grain'
  | 'chain'
  | 'chain_s'
  | 'fishbone'
  // 扁桃の裏のボス（v0.7.1：設計レビュー105）
  | 'abscess'
  // 声帯のボス（v0.7.3：設計レビュー109）
  | 'nodule'
  // 第4部 頭頸部（v0.8.0：設計レビュー111）
  | 'pebble'
  // 第8章のボス（v0.8.1：設計レビュー117）
  | 'sialolith'
  // 第9章（v0.8.2：設計レビュー120）
  | 'cyst'
  | 'coldbug'
  // 真珠竜の成竜3体（v0.9.0：設計レビュー124）
  | 'adult_bone'
  | 'adult_split'
  | 'adult_shell'
  // 終章 内耳（v0.9.1：設計レビュー126）
  | 'otoconia'
  | 'endodrop'
  | 'otolith'
  // 終章 蝸牛のラスボス（v0.9.2：設計レビュー128）
  | 'hydrops'
  // クリア後の左耳「乳突の迷宮」（v0.10.0：設計レビュー132）
  | 'mas_pneumo'
  | 'mas_strep'
  | 'mas_pseudo'
  | 'mastoiditis';

export interface EnemyDef {
  kind: EnemyKind;
  name: string;
  motif: string;
  hp: number;
  atk: number;
  def: number;
  evade: number; // 回避率（0〜1）。刃の命中率から引く
  speed: number; // 追跡時 px/秒
  wander: number; // 徘徊時 px/秒
  sight: number; // 発見距離 px
  exp: number;
  group: number; // 何体1組で出るか
  respawnSec: number; // 組が全滅してから再出現までの基本時間（秒）。ステージの倍率を掛ける（設計レビュー17 R2）
  weak: Partial<Record<WeaponType, number>>; // 相性倍率
  medicalIds: string[];
  size?: number; // 戦いに使う大きさ（ドット）。省略時は16（設計レビュー21 B1）。攻撃の届く距離・出現エリアの決まりに使う
  art?: number; // 絵の大きさ（ドット・正方形）。省略時は16。判定には使わない（v0.4.2：設計レビュー67 JJ2。v0.4.2.3 から標準48・群れ32：設計レビュー73 NN2）
  boss?: boolean; // ボス（再出現しない・押し戻されない・動かない。設計レビュー21 B6）
  miniBoss?: boolean; // 洞窟の主（決まった場所に戻る・動かない・押し戻されない。v0.2.11 設計レビュー46 V4）
  dream?: boolean; // 夢回廊の幻（再出現しない。v0.3.1 設計レビュー58）
  dreamBoss?: boolean; // 夢回廊の幻の主（10階ごと）
  midBoss?: boolean; // 奥の上鼓室の中盤ボス「真珠竜」（v0.4.4：設計レビュー82 RR2。動く・押し戻されない・殻の板）
  mastoiditis?: boolean; // 乳突の奥のボス（v0.10.1：設計レビュー134。小部屋のまん中で動かない・押し戻されない。部屋を移る）
  hydrops?: boolean; // ラスボス「内リンパ水腫」（v0.9.2：設計レビュー128。頂の部屋のまん中で動かない・押し戻されない。満ちる・引く）
  otolith?: boolean; // 中ボス「迷い込んだ耳石」（v0.9.1：設計レビュー126。後半規管の輪を転がる。押されない）
  adult?: AdultKind; // 真珠竜の成竜（v0.9.0：設計レビュー124。動く・押し戻されない。育ち方ごとの仕掛け）
  cyst?: boolean; // 第9章のボス「側頸嚢胞」（v0.8.2：設計レビュー120。動かない・押し戻されない。かぜの粒が届くとふくらむ）
  coldbug?: boolean; // 第9章の敵「かぜの粒」（v0.8.2。主人公を追わず、嚢胞へ向かって進む）
  sialolith?: boolean; // 第8章のボス「唾石」（v0.8.1：設計レビュー117。動かない・押し戻されない。層がはがれる）
  nodule?: boolean; // 声帯のボス「向かい合う二つのこぶ」（v0.7.3：設計レビュー109。動かない・押し戻されない。左右に1つずつ）
  abscess?: boolean; // 扁桃の裏のボス「膿の袋」（v0.7.1：設計レビュー105。動かない・押し戻されない）
  fishbone?: boolean; // 中咽頭の中ボス「刺さった骨」（v0.7.0：設計レビュー103。動かない・押し戻されない）
  fungus?: 'core' | 'shard'; // 上顎洞のボス「真菌の塊」の本体とかけら（v0.6.3：設計レビュー100。本体は動かない・押し戻されない）
  polyp?: 'root' | 'grape'; // 第4章のボス「鼻茸の房」の根元と房（v0.6.1：設計レビュー96。動かない・押し戻されない）
  guard?: 'body' | 'lobe'; // 第3章のボス「番人アデノイド」の本体と左右の張り出し（v0.5.1：設計レビュー87 TT5。動かない・押し戻されない）
  base?: EnemyKind; // 元の種類（第2章の強い仲間など。仲間になるときはこの種類になる：v0.4.0）
  money: number; // 倒すと手に入る研究費（設計レビュー24 F2）
  rare?: { id: string; chance: number }; // まれに落とすアクセサリー（設計レビュー24 F5）
  mat?: { id: string; chance: number }; // 落とす素材（設計レビュー31）
}

export const ENEMIES: Record<EnemyKind, EnemyDef> = {
  hoteri: {
    kind: 'hoteri', name: 'ホテリ', motif: '炎症',
    hp: 18, atk: 4, def: 0, evade: 0, speed: 28, wander: 14, sight: 70, exp: 6, group: 1, respawnSec: 20, money: 3, rare: { id: 'g_cotton', chance: 0.03 }, mat: { id: 'm_heat', chance: 0.3 },
    weak: { blade: 1.0, suction: 1.0 }, medicalIds: [], art: 48,
  },
  pneumo: {
    kind: 'pneumo', name: 'ニューモ兄弟', motif: '肺炎球菌',
    hp: 15, atk: 5, def: 0, evade: 0.05, speed: 42, wander: 18, sight: 80, exp: 7, group: 2, respawnSec: 25, money: 3, rare: { id: 'g_otoscope', chance: 0.02 }, mat: { id: 'm_shell', chance: 0.25 },
    weak: { blade: 1.2, suction: 0.8 }, medicalIds: ['MED-AOM-02'], art: 48,
  },
  hflu: {
    kind: 'hflu', name: 'ヘモフィ', motif: 'インフルエンザ菌（無莢膜型）',
    hp: 9, atk: 3, def: 0, evade: 0.15, speed: 60, wander: 30, sight: 90, exp: 4, group: 3, respawnSec: 15, money: 2, rare: { id: 'g_otoscope', chance: 0.02 }, mat: { id: 'm_feather', chance: 0.25 },
    weak: { blade: 0.9, suction: 1.5 }, medicalIds: ['MED-AOM-02'], art: 32,
  },
  morax: {
    kind: 'morax', name: 'モラクセ姉妹', motif: 'モラクセラ・カタラーリス',
    hp: 20, atk: 4, def: 1, evade: 0.05, speed: 36, wander: 16, sight: 80, exp: 7, group: 2, respawnSec: 25, money: 3, rare: { id: 'g_otoscope', chance: 0.02 }, mat: { id: 'm_grain', chance: 0.25 },
    weak: { blade: 1.2, suction: 0.9 }, medicalIds: ['MED-AOM-02'], art: 48,
  },
  // ---- 耳垢の洞窟（v0.2.10：設計レビュー46 V3）。外耳道の約2倍の強さ。数値は仮 ----
  aeru: {
    kind: 'aeru', name: 'アエルギ', motif: '緑膿菌（外耳炎）',
    hp: 40, atk: 8, def: 1, evade: 0.1, speed: 55, wander: 28, sight: 90, exp: 14, group: 2, respawnSec: 20, money: 6, mat: { id: 'm_slime', chance: 0.25 },
    weak: { blade: 1.0, suction: 1.2 }, medicalIds: ['MED-OE-01'], art: 48,
  },
  staph: {
    kind: 'staph', name: 'スタフィ房', motif: '黄色ブドウ球菌（外耳炎）',
    hp: 22, atk: 6, def: 2, evade: 0, speed: 34, wander: 16, sight: 80, exp: 8, group: 4, respawnSec: 25, money: 4, mat: { id: 'm_cluster', chance: 0.2 },
    weak: { blade: 1.2, suction: 0.8 }, medicalIds: ['MED-OE-01'], art: 32,
  },
  // 動かない。胞子を飛ばし、時間で体力が戻る（焼灼の円の中では戻らない）
  niger: {
    kind: 'niger', name: 'ニゲル', motif: 'アスペルギルス（外耳道真菌症）',
    hp: 70, atk: 7, def: 3, evade: 0, speed: 0, wander: 0, sight: 100, exp: 18, group: 1, respawnSec: 30, money: 7, mat: { id: 'm_spore', chance: 0.3 },
    weak: { blade: 0.8, suction: 1.3 }, medicalIds: ['MED-OM-01'], art: 48,
  },
  // 耳垢の洞窟の最奥の主（v0.2.11：設計レビュー46 V4）。数値は systems/plug.ts の PLUG にまとめている
  plug: {
    kind: 'plug', name: PLUG.name, motif: '耳垢栓塞',
    hp: PLUG.hp, atk: PLUG.contactAtk, def: PLUG.def, evade: 0, speed: 0, wander: 0, sight: 0, exp: PLUG.exp, group: 1, respawnSec: PLUG.respawnSec, money: PLUG.money, mat: { id: 'm_cerumen', chance: 1 },
    weak: { blade: 1.0, suction: 1.0 }, medicalIds: ['MED-CER-01', 'MED-CER-02', 'MED-CER-03', 'MED-OE-02'], size: PLUG.size, miniBoss: true,
  },
  // ---- 第2章 鼓室の広間（v0.4.0：設計レビュー63 HH4）。第1章の約3〜4倍の強さ。数値は仮 ----
  // 急性中耳炎の主な起炎菌（台帳 MED-AOM-02）。性格・行動は演出。倒すと元の種類（ニューモ等）として仲間になる
  me_pneumo: {
    kind: 'me_pneumo', name: '中耳のニューモ兄弟', motif: '肺炎球菌（急性中耳炎）', base: 'pneumo',
    hp: 60, atk: 13, def: 3, evade: 0.05, speed: 46, wander: 20, sight: 90, exp: 30, group: 2, respawnSec: 25, money: 10, mat: { id: 'm_shell', chance: 0.3 },
    weak: { blade: 1.2, suction: 0.8 }, medicalIds: ['MED-AOM-02'], art: 48,
  },
  me_hflu: {
    kind: 'me_hflu', name: '中耳のヘモフィ', motif: 'インフルエンザ菌（急性中耳炎）', base: 'hflu',
    hp: 36, atk: 10, def: 2, evade: 0.15, speed: 64, wander: 32, sight: 100, exp: 20, group: 3, respawnSec: 18, money: 7, mat: { id: 'm_feather', chance: 0.3 },
    weak: { blade: 0.9, suction: 1.5 }, medicalIds: ['MED-AOM-02'], art: 32,
  },
  me_morax: {
    kind: 'me_morax', name: '中耳のモラクセ姉妹', motif: 'モラクセラ・カタラーリス（急性中耳炎）', base: 'morax',
    hp: 75, atk: 12, def: 4, evade: 0.05, speed: 40, wander: 18, sight: 90, exp: 32, group: 2, respawnSec: 25, money: 10, mat: { id: 'm_grain', chance: 0.3 },
    weak: { blade: 1.2, suction: 0.9 }, medicalIds: ['MED-AOM-02'], art: 48,
  },
  // 中耳にとどまった分泌物（台帳 MED-AOM-06 の等級Aの部分）をモチーフにした、ゆっくり動く大きなしずく。吸引がよく効く
  effusion: {
    kind: 'effusion', name: '滲出のしずく', motif: '中耳の分泌物（急性中耳炎）',
    hp: 90, atk: 9, def: 5, evade: 0, speed: 18, wander: 10, sight: 80, exp: 28, group: 1, respawnSec: 30, money: 8, mat: { id: 'm_drop', chance: 0.3 },
    weak: { blade: 0.8, suction: 1.5 }, medicalIds: ['MED-AOM-06'], art: 48,
  },
  // 上鼓室の境界の敵（v0.4.3：設計レビュー77 PP4）。真珠腫（台帳 MED-CHO-01・03）をモチーフにした、白い小さな竜。
  // 防御が高い（硬い殻）。魔法「鋭匙」は防御の半分を無視するので、よく効く。数値は仮
  pearl: {
    kind: 'pearl', name: '真珠竜の子', motif: '真珠腫',
    hp: 220, atk: 18, def: 14, evade: 0, speed: 26, wander: 12, sight: 90, exp: 70, group: 1, respawnSec: 45, money: 30, mat: { id: 'm_pearl', chance: 0.25 },
    weak: { blade: 1, suction: 0.8 }, medicalIds: ['MED-CHO-01', 'MED-CHO-03'], art: 32,
  },
  // 耳珠の丘（v0.4.5：設計レビュー84 SS2）。外耳炎の主な原因の菌（台帳 MED-OE-01）の強い仲間。
  // 鼓室の敵と同じくらいの強さ（仮）。耳珠に外耳炎が起こるという意味ではない。倒すと元の種類として仲間になる
  hill_staph: {
    kind: 'hill_staph', name: '丘のスタフィ房', motif: '黄色ブドウ球菌（外耳炎）', base: 'staph',
    hp: 48, atk: 11, def: 3, evade: 0, speed: 38, wander: 16, sight: 90, exp: 22, group: 3, respawnSec: 25, money: 8, mat: { id: 'm_cluster', chance: 0.3 },
    weak: { blade: 1.2, suction: 0.8 }, medicalIds: ['MED-OE-01'], art: 32,
  },
  hill_aeru: {
    kind: 'hill_aeru', name: '丘のアエルギ', motif: '緑膿菌（外耳炎）', base: 'aeru',
    hp: 80, atk: 13, def: 3, evade: 0.1, speed: 52, wander: 26, sight: 95, exp: 32, group: 2, respawnSec: 25, money: 10, mat: { id: 'm_slime', chance: 0.3 },
    weak: { blade: 1.0, suction: 1.2 }, medicalIds: ['MED-OE-01'], art: 48,
  },
  // 耳管（v0.5.0：設計レビュー87 TT4）。アデノイドの病気にかかわる菌として挙げられている菌（台帳 MED-NP-04 の出典 S61）の、上咽頭の色違い。
  // 強さは真珠竜のころより少し上（仮）。倒すと元の種類として仲間になる
  np_pneumo: {
    kind: 'np_pneumo', name: '上咽頭のニューモ', motif: '肺炎球菌', base: 'pneumo',
    hp: 110, atk: 15, def: 5, evade: 0.05, speed: 46, wander: 18, sight: 95, exp: 40, group: 2, respawnSec: 25, money: 12, mat: { id: 'm_drop', chance: 0.25 },
    weak: { blade: 1, suction: 1 }, medicalIds: ['MED-NP-04'], art: 48,
  },
  np_hflu: {
    kind: 'np_hflu', name: '上咽頭のヘモフィ', motif: 'インフルエンザ菌', base: 'hflu',
    hp: 70, atk: 13, def: 4, evade: 0.1, speed: 52, wander: 22, sight: 95, exp: 30, group: 3, respawnSec: 25, money: 10, mat: { id: 'm_drop', chance: 0.25 },
    weak: { blade: 1.1, suction: 0.9 }, medicalIds: ['MED-NP-04'], art: 32,
  },
  np_morax: {
    kind: 'np_morax', name: '上咽頭のモラクセ姉妹', motif: 'モラクセラ・カタラーリス', base: 'morax',
    hp: 95, atk: 15, def: 5, evade: 0.05, speed: 44, wander: 18, sight: 95, exp: 38, group: 2, respawnSec: 25, money: 12, mat: { id: 'm_drop', chance: 0.25 },
    weak: { blade: 1, suction: 1 }, medicalIds: ['MED-NP-04'], art: 48,
  },
  np_staph: {
    kind: 'np_staph', name: '上咽頭のスタフィ房', motif: '黄色ブドウ球菌', base: 'staph',
    hp: 62, atk: 14, def: 4, evade: 0, speed: 40, wander: 16, sight: 90, exp: 30, group: 3, respawnSec: 25, money: 10, mat: { id: 'm_cluster', chance: 0.3 },
    weak: { blade: 1.2, suction: 0.8 }, medicalIds: ['MED-NP-04'], art: 32,
  },
  // 耳管・軟骨部の「しめりの塊」：中耳から上咽頭へ運ばれる分泌物の演出（台帳 MED-ET-02）。分泌物そのものを病気としては説明しない
  et_mucus: {
    kind: 'et_mucus', name: 'しめりの塊', motif: '耳管を運ばれる分泌物（演出）', base: 'effusion',
    hp: 130, atk: 12, def: 7, evade: 0, speed: 20, wander: 10, sight: 80, exp: 42, group: 1, respawnSec: 30, money: 10, mat: { id: 'm_drop', chance: 0.35 },
    weak: { blade: 0.8, suction: 1.5 }, medicalIds: ['MED-ET-02'], art: 48,
  },
  // 奥の上鼓室の中盤ボス（v0.4.4：設計レビュー82 RR2）。数値は systems/pearlDragon.ts の DRAGON にまとめている（仮）
  pearlking: {
    kind: 'pearlking', name: DRAGON.name, motif: '真珠腫',
    hp: DRAGON.hp, atk: DRAGON.contactAtk, def: DRAGON.def, evade: 0, speed: DRAGON.walkSpeed, wander: 0, sight: 400, exp: DRAGON.exp, group: 1, respawnSec: 0, money: DRAGON.money, mat: { id: 'm_pearlcore', chance: 1 },
    weak: { blade: 1, suction: 0.8 }, medicalIds: ['MED-CHO-01', 'MED-CHO-02', 'MED-CHO-05'], size: DRAGON.size, midBoss: true,
  },
  // 第3章のボス「番人アデノイド」（v0.5.1：設計レビュー87 TT5）。数値は systems/adenoid.ts の ADENOID にまとめている（仮）。
  // 敵は組織そのもの。子どもの患者は出さない（Instruction 10）
  adenoid: {
    kind: 'adenoid', name: ADENOID.name, motif: 'アデノイド（肥大）',
    hp: ADENOID.hp, atk: ADENOID.contactAtk, def: ADENOID.def, evade: 0, speed: 0, wander: 0, sight: 0, exp: ADENOID.exp, group: 1, respawnSec: 0, money: ADENOID.money,
    weak: { blade: 1, suction: 1 }, medicalIds: ['MED-NP-03', 'MED-NP-04'], size: ADENOID.size, guard: 'body',
  },
  adeno_lobe: {
    kind: 'adeno_lobe', name: '張り出し', motif: 'アデノイドの、耳管の開口部の近くまで広がった部分（演出）',
    hp: ADENOID.lobeHp, atk: 10, def: ADENOID.lobeDef, evade: 0, speed: 0, wander: 0, sight: 0, exp: 0, group: 1, respawnSec: 0, money: 0,
    weak: { blade: 1, suction: 1 }, medicalIds: ['MED-NP-03'], size: 28, guard: 'lobe',
  },
  // 鼻腔の敵（v0.6.0：設計レビュー94 §3-4）。数値は仮（第3章の菌より少し強い。ハードル高めで良い：2026-12-12）。
  // 姿・強さは演出。アレルゲン（花粉・ダニ）が近くにいると鼻甲介が腫れる（systems/nose.ts）
  pollen: {
    kind: 'pollen', name: '花粉のつぶ', motif: '花粉（アレルゲン）',
    hp: 95, atk: 14, def: 3, evade: 0.1, speed: 40, wander: 34, sight: 90, exp: 45, group: 2, respawnSec: 30, money: 10, mat: { id: 'm_drop', chance: 0.2 },
    weak: { blade: 1, suction: 1.2 }, medicalIds: ['MED-RHI-01', 'MED-RHI-02'], art: 48,
  },
  mite: {
    kind: 'mite', name: 'ダニのかけら', motif: 'ダニ（アレルゲン）',
    hp: 170, atk: 18, def: 6, evade: 0, speed: 32, wander: 16, sight: 80, exp: 55, group: 1, respawnSec: 30, money: 14, mat: { id: 'm_drop', chance: 0.25 },
    weak: { blade: 1.1, suction: 1 }, medicalIds: ['MED-RHI-01', 'MED-RHI-02'], art: 48,
  },
  mite_s: {
    kind: 'mite_s', name: 'ダニのかけら（小）', motif: 'ダニ（アレルゲン）。倒すと2つに分かれた小さい方',
    hp: 55, atk: 12, def: 3, evade: 0.05, speed: 50, wander: 20, sight: 90, exp: 10, group: 1, respawnSec: 0, money: 3,
    weak: { blade: 1, suction: 1 }, medicalIds: ['MED-RHI-02'], art: 32,
  },
  rhino: {
    kind: 'rhino', name: 'ライノ', motif: 'ライノウイルス（かぜ）',
    hp: 135, atk: 22, def: 5, evade: 0.05, speed: 70, wander: 22, sight: 120, exp: 60, group: 1, respawnSec: 25, money: 14, mat: { id: 'm_drop', chance: 0.2 },
    weak: { blade: 1, suction: 1 }, medicalIds: ['MED-RHI-03'], art: 48,
  },
  // 副鼻腔の敵（v0.6.2：設計レビュー98 §3）。倒すと胞子の雲を残す（入ると遅くなる。演出）。真菌の塊（v0.6.3）の予告
  spore: {
    kind: 'spore', name: 'カビの胞子', motif: '真菌（カビ）の胞子',
    hp: 150, atk: 20, def: 6, evade: 0.1, speed: 36, wander: 30, sight: 100, exp: 70, group: 2, respawnSec: 30, money: 16, mat: { id: 'm_drop', chance: 0.25 },
    weak: { blade: 1, suction: 1.2 }, medicalIds: ['MED-RHI-05'], art: 48,
  },
  // 第4章のボス「鼻茸の房」（v0.6.1：設計レビュー96）。数値は systems/polyp.ts の POLYP にまとめている（仮）。
  // 房は吸引に弱く、刃物はやや効きにくい（演出）
  polyp_root: {
    kind: 'polyp_root', name: POLYP.name, motif: '鼻茸（根元）',
    hp: POLYP.rootHp, atk: POLYP.rootAtk, def: POLYP.rootDef, evade: 0, speed: 0, wander: 0, sight: 0, exp: POLYP.exp, group: 1, respawnSec: 0, money: POLYP.money,
    weak: { blade: 1, suction: 1 }, medicalIds: ['MED-RHI-04'], size: 48, polyp: 'root',
  },
  polyp: {
    kind: 'polyp', name: '房', motif: '鼻茸（垂れ下がった粒）',
    hp: POLYP.grapeHp, atk: POLYP.grapeAtk, def: POLYP.grapeDef, evade: 0, speed: 0, wander: 0, sight: 0, exp: 0, group: 1, respawnSec: 0, money: 0,
    weak: { blade: 0.4, suction: 2.0 }, medicalIds: ['MED-RHI-04'], size: 30, polyp: 'grape',
  },
  // 第3部 第6章 中咽頭（v0.7.0：設計レビュー103）。数値はすべて仮
  // 白い粒：扁桃結石。陰窩の穴から出てくる（配置には入れない・再出現しない）。倒すと、においの雲
  grain: {
    kind: 'grain', name: '白い粒', motif: '扁桃結石（tonsillolith）',
    hp: 400, atk: 26, def: 8, evade: 0, speed: 24, wander: 10, sight: 140, exp: 30, group: 1, respawnSec: 0, money: 6, mat: { id: 'm_drop', chance: 0.1 },
    weak: { blade: 1, suction: 1 }, medicalIds: ['MED-TON-03'], art: 32,
  },
  // 鎖の球菌：化膿レンサ球菌。倒すと2つの短い鎖に分かれる（分かれるのは演出）
  chain: {
    kind: 'chain', name: '鎖の球菌', motif: '化膿レンサ球菌（A群レンサ球菌）',
    hp: 1400, atk: 32, def: 12, evade: 0.05, speed: 40, wander: 24, sight: 110, exp: 160, group: 1, respawnSec: 30, money: 30, mat: { id: 'm_drop', chance: 0.3 },
    weak: { blade: 1, suction: 1 }, medicalIds: ['MED-TON-04'], size: 40, art: 48,
  },
  chain_s: {
    kind: 'chain_s', name: '短い鎖', motif: '化膿レンサ球菌。倒すと分かれた短い方',
    hp: 600, atk: 24, def: 8, evade: 0.05, speed: 52, wander: 24, sight: 120, exp: 40, group: 1, respawnSec: 0, money: 8,
    weak: { blade: 1, suction: 1 }, medicalIds: ['MED-TON-04'], art: 32,
  },
  // 中ボス「刺さった骨」：魚の骨の異物。器具の得意・不得意は付けない（器具で取る＝治療の説明にならないように）
  fishbone: {
    kind: 'fishbone', name: '刺さった骨', motif: 'のどに刺さった魚の骨（異物）',
    hp: 24000, atk: 40, def: 18, evade: 0, speed: 0, wander: 0, sight: 0, exp: 1500, group: 1, respawnSec: 0, money: 500,
    weak: { blade: 1, suction: 1 }, medicalIds: ['MED-FB-01'], size: 64, fishbone: true,
  },
  // 第4部 頭頸部（v0.8.0：設計レビュー111）。小さな唾石：固い石。ゆっくり転がって体当たり（動きは演出）
  pebble: {
    kind: 'pebble', name: '小さな唾石', motif: '唾石（sialolith）',
    hp: 2400, atk: 36, def: 22, evade: 0, speed: 30, wander: 20, sight: 110, exp: 260, group: 1, respawnSec: 30, money: 50, mat: { id: 'm_drop', chance: 0.3 },
    weak: { blade: 1, suction: 1 }, medicalIds: ['MED-SIA-01'], art: 32,
  },
  // 終章 内耳の敵（v0.9.1：設計レビュー126）。数値は仮
  otoconia: {
    kind: 'otoconia', name: '耳石のかけら', motif: '耳石（良性発作性頭位めまい症：演出）',
    hp: 3000, atk: 40, def: 24, evade: 0.05, speed: 26, wander: 18, sight: 110, exp: 320, group: 1, respawnSec: 30, money: 60, mat: { id: 'm_drop', chance: 0.3 },
    weak: { blade: 1, suction: 0.9 }, medicalIds: ['MED-BPPV-01'], art: 32,
  },
  endodrop: {
    kind: 'endodrop', name: '内リンパのしずく', motif: '内リンパ水腫（演出）',
    hp: 3600, atk: 40, def: 18, evade: 0.05, speed: 22, wander: 16, sight: 110, exp: 340, group: 1, respawnSec: 30, money: 60, mat: { id: 'm_drop', chance: 0.35 },
    weak: { blade: 1, suction: 1.3 }, medicalIds: ['MED-MEN-01'], art: 32,
  },
  // 中ボス「迷い込んだ耳石」（1つぶん。3つが後半規管の輪を転がる）。数値は systems/innerEar.ts の OTOLITH（仮）
  otolith: {
    kind: 'otolith', name: OTOLITH.name, motif: '良性発作性頭位めまい症（benign paroxysmal positional vertigo）',
    hp: OTOLITH.hp, atk: OTOLITH.atk, def: OTOLITH.def, evade: 0, speed: 0, wander: 0, sight: 0, exp: OTOLITH.exp, group: 1, respawnSec: 0, money: OTOLITH.money,
    weak: { blade: 1, suction: 1 }, medicalIds: ['MED-BPPV-01'], size: 32, art: 48, otolith: true,
  },
  // クリア後の左耳「乳突の迷宮」（v0.10.0：設計レビュー132。MED-MAS-03）。数値は仮
  mas_pneumo: {
    kind: 'mas_pneumo', name: '乳突のニューモ', motif: '肺炎球菌（乳突炎）', base: 'pneumo',
    hp: 3200, atk: 40, def: 20, evade: 0.05, speed: 44, wander: 18, sight: 110, exp: 340, group: 2, respawnSec: 30, money: 64, mat: { id: 'm_shell', chance: 0.3 },
    weak: { blade: 1.1, suction: 0.9 }, medicalIds: ['MED-MAS-03'], art: 48,
  },
  mas_strep: {
    kind: 'mas_strep', name: '連なり菌', motif: '化膿レンサ球菌（乳突炎）',
    hp: 3400, atk: 42, def: 18, evade: 0.08, speed: 58, wander: 26, sight: 120, exp: 360, group: 1, respawnSec: 30, money: 66, mat: { id: 'm_drop', chance: 0.3 },
    weak: { blade: 1.1, suction: 1 }, medicalIds: ['MED-MAS-03'], art: 48,
  },
  mas_pseudo: {
    kind: 'mas_pseudo', name: '緑の棒菌', motif: '緑膿菌（乳突炎）', base: 'aeru',
    hp: 3800, atk: 38, def: 24, evade: 0.04, speed: 30, wander: 16, sight: 100, exp: 380, group: 1, respawnSec: 30, money: 70, mat: { id: 'm_slime', chance: 0.3 },
    weak: { blade: 0.9, suction: 1.2 }, medicalIds: ['MED-MAS-03'], art: 48,
  },
  // 乳突の奥のボス「乳突炎」（v0.10.1：設計レビュー134。MED-MAS-02）。数値は systems/mastoid.ts の MASTOIDITIS（仮）
  mastoiditis: {
    kind: 'mastoiditis', name: MASTOIDITIS.name, motif: '乳突炎（急性融合性乳突炎）',
    hp: MASTOIDITIS.hp, atk: MASTOIDITIS.atk, def: MASTOIDITIS.def, evade: 0, speed: 0, wander: 0, sight: 0, exp: MASTOIDITIS.exp, group: 1, respawnSec: 0, money: MASTOIDITIS.money,
    weak: { blade: 1, suction: 1 }, medicalIds: ['MED-MAS-02'], size: 48, art: 48, mastoiditis: true,
  },
  // ラスボス「内リンパ水腫」（v0.9.2：設計レビュー128）。数値は systems/cochlea.ts の HYDROPS（仮）
  hydrops: {
    kind: 'hydrops', name: HYDROPS.name, motif: '内リンパ水腫（endolymphatic hydrops）',
    hp: HYDROPS.hp, atk: HYDROPS.atk, def: HYDROPS.def, evade: 0, speed: 0, wander: 0, sight: 0, exp: HYDROPS.exp, group: 1, respawnSec: 0, money: HYDROPS.money,
    weak: { blade: 1, suction: 1 }, medicalIds: ['MED-MEN-01'], size: 48, art: 48, hydrops: true,
  },
  // 真珠竜の成竜3体（v0.9.0：設計レビュー124）。第2章の真珠竜から逃げた欠片が、違う育ち方をしたもの（演出）。数値は systems/adultDragon.ts（仮）
  adult_bone: {
    kind: 'adult_bone', name: ADULTS.bone.name, motif: '真珠腫（骨の侵食：演出）',
    hp: ADULT.hp, atk: ADULT.atk, def: ADULT.def, evade: 0, speed: ADULT.walkSpeed, wander: 0, sight: 400, exp: ADULT.exp, group: 1, respawnSec: 0, money: ADULT.money, mat: { id: 'm_pearlcore', chance: 1 },
    weak: { blade: 1, suction: 0.8 }, medicalIds: ['MED-CHO-02'], size: ADULT.size, adult: 'bone',
  },
  adult_split: {
    kind: 'adult_split', name: ADULTS.split.name, motif: '真珠腫（遺残：演出）',
    hp: ADULT.hp, atk: ADULT.atk, def: ADULT.def, evade: 0, speed: ADULT.walkSpeed, wander: 0, sight: 400, exp: ADULT.exp, group: 1, respawnSec: 0, money: ADULT.money, mat: { id: 'm_pearlcore', chance: 1 },
    weak: { blade: 1, suction: 0.8 }, medicalIds: ['MED-CHO-05'], size: ADULT.size, adult: 'split',
  },
  adult_shell: {
    kind: 'adult_shell', name: ADULTS.shell.name, motif: '真珠腫（殻の板：演出）',
    hp: ADULT.hp, atk: ADULT.atk, def: ADULT.def, evade: 0, speed: ADULT.walkSpeed, wander: 0, sight: 400, exp: ADULT.exp, group: 1, respawnSec: 0, money: ADULT.money, mat: { id: 'm_pearlcore', chance: 1 },
    weak: { blade: 1, suction: 0.8 }, medicalIds: ['MED-CHO-01'], size: ADULT.size, adult: 'shell',
  },
  // 第9章のボス「側頸嚢胞」（v0.8.2：設計レビュー120）。数値は systems/cyst.ts の CYST にまとめている（仮）。
  // 器具の得意・不得意は付けない（切る・抜く＝治療に見える仕掛けは作らない）
  cyst: {
    kind: 'cyst', name: CYST.name, motif: '側頸嚢胞（branchial cleft cyst）',
    hp: CYST.hp, atk: CYST.atk, def: CYST.def, evade: 0, speed: 0, wander: 0, sight: 0, exp: CYST.exp, group: 1, respawnSec: 0, money: CYST.money,
    weak: { blade: 1, suction: 1 }, medicalIds: ['MED-BCC-01'], size: 48, cyst: true,
  },
  // 第9章の敵「かぜの粒」（v0.8.2）。上気道の感染の演出（特定の病原体を表すものではない）。嚢胞に届くと嚢胞がふくらむ
  coldbug: {
    kind: 'coldbug', name: 'かぜの粒', motif: '上気道の感染（演出）',
    hp: 600, atk: 30, def: 8, evade: 0, speed: CYST.bugSpeed, wander: 0, sight: 0, exp: 60, group: 1, respawnSec: 0, money: 10,
    weak: { blade: 1, suction: 1 }, medicalIds: ['MED-BCC-01'], art: 24, coldbug: true,
  },
  // 第8章のボス「唾石」（v0.8.1：設計レビュー117）。数値は systems/sialolith.ts の STONE にまとめている（仮）。
  // 器具の得意・不得意は付けない（砕く・取り出す＝治療に見える仕掛けは作らない）
  sialolith: {
    kind: 'sialolith', name: STONE.name, motif: '唾石症（sialolithiasis）',
    hp: STONE.hp, atk: STONE.atk, def: STONE.def, evade: 0, speed: 0, wander: 0, sight: 0, exp: STONE.exp, group: 1, respawnSec: 0, money: STONE.money,
    weak: { blade: 1, suction: 1 }, medicalIds: ['MED-SIA-02', 'MED-SIA-03'], size: 48, sialolith: true,
  },
  // 声帯のボス「向かい合う二つのこぶ」（v0.7.3：設計レビュー109）。1つぶんの数値。systems/nodules.ts の NODULES にまとめている（仮）。
  // 器具の得意・不得意は付けない
  nodule: {
    kind: 'nodule', name: 'こぶ', motif: '声帯結節（vocal fold nodules）',
    hp: NODULES.hp, atk: NODULES.atk, def: NODULES.def, evade: 0, speed: 0, wander: 0, sight: 0, exp: NODULES.exp, group: 1, respawnSec: 0, money: NODULES.money,
    weak: { blade: 1, suction: 1 }, medicalIds: ['MED-LAR-03'], size: 48, nodule: true,
  },
  // 扁桃の裏のボス「膿の袋」（v0.7.1：設計レビュー105）。数値は systems/abscess.ts の ABSCESS にまとめている（仮）。
  // 器具の得意・不得意は付けない（切って膿を出す＝治療に見える仕掛けは作らない）
  abscess: {
    kind: 'abscess', name: ABSCESS.name, motif: '扁桃周囲膿瘍（peritonsillar abscess）',
    hp: ABSCESS.hp, atk: ABSCESS.atk, def: ABSCESS.def, evade: 0, speed: 0, wander: 0, sight: 0, exp: ABSCESS.exp, group: 1, respawnSec: 0, money: ABSCESS.money,
    weak: { blade: 1, suction: 1 }, medicalIds: ['MED-TON-05'], size: 64, abscess: true,
  },
  // 上顎洞のボス「真菌の塊」（v0.6.3：設計レビュー100）。数値は systems/fungus.ts の FUNGUS にまとめている（仮）。
  // 刃物・吸引とも普通（鼻茸とちがい、持ち替えより動き方で戦う）
  fungus: {
    kind: 'fungus', name: FUNGUS.name, motif: '副鼻腔の真菌の塊（fungal ball）',
    hp: FUNGUS.hp, atk: FUNGUS.atk, def: FUNGUS.def, evade: 0, speed: 0, wander: 0, sight: 0, exp: FUNGUS.exp, group: 1, respawnSec: 0, money: FUNGUS.money,
    weak: { blade: 1, suction: 1 }, medicalIds: ['MED-RHI-05', 'MED-SIN-04'], size: 64, art: 64, fungus: 'core',
  },
  fungus_shard: {
    kind: 'fungus_shard', name: 'かけら', motif: '真菌の塊（分かれたかけら）',
    hp: FUNGUS.shardHp, atk: FUNGUS.shardAtk, def: FUNGUS.shardDef, evade: 0, speed: 0, wander: FUNGUS.shardSpeed, sight: 0, exp: 0, group: 1, respawnSec: 0, money: 0,
    weak: { blade: 1, suction: 1 }, medicalIds: ['MED-RHI-05'], size: 30, art: 32, fungus: 'shard',
  },
  // 中ボス（鼓膜の門）。数値は systems/boss.ts の BULGE にまとめている（設計レビュー21）
  bulge: {
    kind: 'bulge', name: BULGE.name, motif: '急性中耳炎（鼓膜の膨隆）',
    hp: BULGE.hp, atk: BULGE.contactAtk, def: BULGE.defBase, evade: 0, speed: 0, wander: 0, sight: 0, exp: BULGE.exp, group: 1, respawnSec: 0, money: 100, mat: { id: 'm_core', chance: 1 },
    weak: { blade: 1.0, suction: 1.0 }, medicalIds: ['MED-AOM-01', 'MED-AOM-03', 'MED-AOM-04'], size: BULGE.size, boss: true,
  },
};

export interface ItemDef {
  id: string;
  name: string;
  desc: string;
  heal?: number; // 回復量（fullHeal なら全回復）
  fullHeal?: boolean;
  price?: number; // 医療材料室での値段（研究費）
  pet?: 'snack' | 'bell' | 'book'; // 仲間に使う道具（v0.2.14）
  special?: 'respec' | 'key' | 'water'; // 特別な道具（v0.3.0：振り直し。v0.4.0：大切な物＝使わずに持っているだけ。v0.5.0：水筒）
}

export const ITEMS: Record<string, ItemDef> = {
  i_onigiri: { id: 'i_onigiri', name: '当直のおにぎり', desc: 'HPを30回復する。当直室の定番', heal: 30, price: 15 },
  i_onigiri_plus: { id: 'i_onigiri_plus', name: '当直のおにぎり（上）', desc: 'HPを全回復する。具だくさん（薬剤部の調合師と交換）', fullHeal: true },
  // v0.5.0（設計レビュー87 TT3）：飲み込むと耳管の出口の扉が開く（演出）。HPは戻らない
  i_water: { id: 'i_water', name: '水筒', desc: '「ごくん」と飲み込む。耳管の出口の扉の近くで飲むと、扉が少し開く', price: 30, special: 'water' },
  // 仲間の道具（v0.2.14 設計レビュー54）。薬と混同しないよう、薬ではない名前にしている
  i_pet_snack: { id: 'i_pet_snack', name: '仲間のおやつ', desc: '連れている仲間（倒れていない）全員の体力が、最大の半分戻る', price: 40, pet: 'snack' },
  i_pet_bell: { id: 'i_pet_bell', name: '目覚めの鈴', desc: '倒れた仲間1匹を復活させる（体力は全部）。とても高価', price: 600, pet: 'bell' },
  i_book_vit: { id: 'i_book_vit', name: '鍛錬の書（体力）', desc: '選んだ仲間の体力＋1（ずっと）', pet: 'book' },
  i_book_str: { id: 'i_book_str', name: '鍛錬の書（攻撃力）', desc: '選んだ仲間の攻撃力＋1（ずっと）', pet: 'book' },
  i_book_aspd: { id: 'i_book_aspd', name: '鍛錬の書（攻撃速度）', desc: '選んだ仲間の攻撃速度＋1（ずっと）', pet: 'book' },
  i_book_mag: { id: 'i_book_mag', name: '鍛錬の書（処置力）', desc: '選んだ仲間の処置力＋1（ずっと。遠距離の仲間の威力が上がる）', pet: 'book' },
  i_book_def: { id: 'i_book_def', name: '鍛錬の書（防御）', desc: '選んだ仲間の防御＋1（ずっと）', pet: 'book' },
  i_book_res: { id: 'i_book_res', name: '鍛錬の書（抵抗力）', desc: '選んだ仲間の抵抗力＋1（ずっと）', pet: 'book' },
  // v0.3.0（設計レビュー52 AA1 改訂）：振り直しの道具。転生のたびに1枚もらえる。振り返りノートの交換でも手に入る
  i_plan: { id: 'i_plan', name: '白紙の研修計画書', desc: '振った能力値をすべてポイントに戻して、最初から振り直せる', special: 'respec' },
  i_book_luk: { id: 'i_book_luk', name: '鍛錬の書（幸運）', desc: '選んだ仲間の幸運＋1（ずっと）', pet: 'book' },
  // v0.4.0（設計レビュー63）：第2章の手術の道具。持っていると皮弁の扉を開けられる（大切な物）
  i_maruto: { id: 'i_maruto', name: '丸刀', desc: '先の丸い小さな刃。皮弁をめくって中耳に入るための手術の道具（大切な物）', special: 'key' },
};

/** 耳垢の塊（敵ではなく除去対象）。耳垢は本来、外耳道を守る生理的なもの */
export const CERUMEN = { hp: 6, suctionDamage: 2 };

/**
 * 防具・アクセサリー（v0.2.1：設計レビュー24 F4）。数値はすべて仮（難しさの計測後に調整）。
 * モチーフは医療器具・材料の一般名。ゲーム上の効果は演出で、実際の性能を表すものではない。
 * 医学的な説明は出典確認後に台帳へ入れる（ゲーム内に出すのは等級Aだけ：設計レビュー39 P1）。
 */
export interface GearDef {
  id: string;
  name: string;
  slot: 'armor' | 'acc';
  motif: string; // モチーフ（一般名）
  desc: string;
  price?: number; // 医療材料室での値段。なければ店では売らない（落とし物・報酬のみ）
  def?: number;
  atk?: number;
  maxHp?: number;
  crit?: number; // クリティカル率への加算（0.05 = 5%）
  light?: number; // 明かりの半径への加算（px）
  bossDmg?: number; // 膨隆の主に与えるダメージの倍率への加算（0.2 = ＋20%）
  move?: number; // 移動速度の上昇分（0.1 = ＋10%）
  petRest?: number; // しまっている仲間に入る割合への加算（0.3 = ＋30%。設計レビュー41 R4）
  drop?: number; // 素材が落ちる確率の倍率への加算（0.1 = ＋10%。v0.2.11 設計レビュー46 V4）
  medicalIds: string[];
}

export const GEARS: Record<string, GearDef> = {
  g_scrubs: { id: 'g_scrubs', name: '研修医の術衣', slot: 'armor', motif: '手術着', desc: '防御＋2', price: 60, def: 2, medicalIds: [] },
  g_gown: { id: 'g_gown', name: '撥水の手術ガウン', slot: 'armor', motif: '手術用ガウン', desc: '防御＋5', price: 250, def: 5, medicalIds: [] },
  g_gloves: { id: 'g_gloves', name: '手術用手袋', slot: 'acc', motif: '手術用手袋', desc: '攻撃＋2', price: 80, atk: 2, medicalIds: [] },
  g_headlight: { id: 'g_headlight', name: '検査用ヘッドライト', slot: 'acc', motif: 'ヘッドライト', desc: '明かり＋16', price: 100, light: 16, medicalIds: [] },
  g_cotton: { id: 'g_cotton', name: '綿球のお守り', slot: 'acc', motif: '綿球', desc: '最大HP＋15（ホテリがまれに落とす）', maxHp: 15, medicalIds: [] },
  g_otoscope: { id: 'g_otoscope', name: '耳鏡のかけら', slot: 'acc', motif: '耳鏡', desc: 'クリティカル＋5%（起炎菌がまれに落とす）', crit: 0.05, medicalIds: [] },
  g_shoes: { id: 'g_shoes', name: '院内シューズ', slot: 'acc', motif: '院内履き', desc: '移動速度＋10%（薬剤部の調合師と交換）', move: 0.1, medicalIds: [] },
  // 設計レビュー41 R4（ユーザー追加）：しまっている仲間に入る経験値・能力値を増やす
  g_cushion: { id: 'g_cushion', name: '待機所のクッション', slot: 'acc', motif: 'クッション', desc: 'しまっている仲間に入る経験値・能力値 50%→80%（毛の林の番人と交換）', petRest: 0.3, medicalIds: [] },
  // v0.2.11（設計レビュー46 V4）：固まった大耳垢を初めて倒すと手に入る
  g_gland: { id: 'g_gland', name: '耳垢腺のしずく', slot: 'acc', motif: '耳垢腺', desc: '素材が落ちる確率＋10%（固まった大耳垢を初めて倒すと手に入る）', drop: 0.1, medicalIds: [] },
  g_sheath: { id: 'g_sheath', name: '鼓膜切開刀のさや', slot: 'acc', motif: '鼓膜切開刀', desc: '膨隆の主に与えるダメージ＋20%（膨隆の主を倒すと手に入る）', bossDmg: 0.2, medicalIds: ['MED-AOM-04'] },
};

export function gearLight(id: string): number | undefined {
  return GEARS[id]?.light;
}
